#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// ============================================================================
// tests/system_logs_test.js
// Verifies Zero-PHI Guard, Asia/Bangkok Shifts, Red Flags & Drop-off Metrics,
// Guided Edit & AI Reliability Analytics, Admin-Only RBAC, 365d Retention
// Isolation from 12h Auto-TTL, CSV Export (UTF-8 BOM) & Client localStorage UI.
// ============================================================================

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { createApiServer } = require('../server/api_server');
const { classifyLocalDateAndShift } = require('../server/db');

const ROOT = path.resolve(__dirname, '..');

function httpRequest(url, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers: {
        ...(body !== null ? { 'Content-Type': 'application/json' } : {}),
        ...headers
      }
    }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body !== null) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('====================================================================');
  console.log('📊  RATCHABURI ER — SYSTEM LOGS & ADMIN ANALYTICS TEST SUITE');
  console.log('====================================================================');

  // 1. Shift classification exact boundary checks (Asia/Bangkok UTC+7)
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T01:29:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-02', shiftCode: 'night', hhmm: '08:29' }
  );
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T01:30:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-02', shiftCode: 'morning', hhmm: '08:30' }
  );
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T09:29:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-02', shiftCode: 'morning', hhmm: '16:29' }
  );
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T09:30:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-02', shiftCode: 'afternoon', hhmm: '16:30' }
  );
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T17:29:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-03', shiftCode: 'afternoon', hhmm: '00:29' }
  );
  assert.deepStrictEqual(
    classifyLocalDateAndShift('2026-12-02T17:30:00.000Z', 'Asia/Bangkok'),
    { localDate: '2026-12-03', shiftCode: 'night', hhmm: '00:30' }
  );
  console.log('✅ PASS 1: Shift boundaries (08:30-16:30 / 16:30-00:30 / 00:30-08:30 Asia/Bangkok) verified');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'er-syslogs-'));
  const sqlitePath = path.join(tmpDir, 'test_syslogs.sqlite');

  // Mock Gemini fetch to simulate Primary success, Fallback recovery, and 401 failure
  let aiScenario = 'primary_ok';
  let attemptTracker = 0;
  const mockFetch = async (url) => {
    attemptTracker++;
    const makeResp = (status, dataObj) => ({
      ok: status >= 200 && status < 300,
      status,
      clone() { return this; },
      json: async () => dataObj,
      text: async () => JSON.stringify(dataObj)
    });
    if (aiScenario === 'primary_ok') {
      return makeResp(200, { candidates: [{ content: { parts: [{ text: 'AI Dx OK' }] } }] });
    }
    if (aiScenario === 'fallback_ok') {
      if (attemptTracker <= 2) return makeResp(503, { error: { message: 'overloaded' } });
      return makeResp(200, { candidates: [{ content: { parts: [{ text: 'Fallback AI Dx OK' }] } }] });
    }
    return makeResp(401, { error: { message: 'invalid api key' } });
  };

  const srv = await createApiServer({
    port: 0,
    skipDotEnv: true,
    dbClient: 'sqlite',
    sqlitePath,
    aiFetch: mockFetch,
    retryDelayScale: 0.001,
    logRetentionDays: 365,
    logTimeZone: 'Asia/Bangkok'
  });

  try {
    const base = `http://127.0.0.1:${srv.port}`;

    // 2. Zero-PHI Guard & Allow-List validation
    const badEv = await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { event_type: 'arbitrary_unknown_event' }
    });
    assert.strictEqual(badEv.status, 400, 'Disallowed event_type must fail with 400');

    const phiAttack = await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: {
        role: 'patient',
        session_id: 'sess-phi-1',
        encounter_id: 'enc-secret-hn-9988776',
        patient_name: 'นายสมชาย ลับสุดยอด',
        hn: '9988776',
        rapidHpi: 'คนไข้ลับ 081-234-5678',
        message: 'ข้อความลับคนไข้',
        event_type: 'intake_started',
        cc_id: 'chestpain',
        cc_title: 'เจ็บแน่นหน้าอก',
        red_flag_keys: ['rf_cp_acs', 'invalid key with spaces'],
        meta: { from_cc: 'chestpain', hn: '9988776', patient_name: 'นายสมชาย ลับสุดยอด' }
      }
    });
    assert.strictEqual(phiAttack.status, 201);
    assert(/^[a-f0-9]{12}$/.test(phiAttack.json.log.encounter_ref), 'encounter_id hashed to 12-char hex');
    assert.strictEqual(phiAttack.json.log.red_flag_keys.length, 1);
    assert.strictEqual(phiAttack.json.log.meta.hn, undefined, 'Disallowed meta.hn stripped');

    // 3. RBAC enforcement (403 for non-admin on GET/export/cleanup)
    for (const roleHdr of [{}, { 'X-ER-Role': 'doctor' }, { 'X-ER-Role': 'patient' }]) {
      const r1 = await httpRequest(`${base}/api/logs`, { headers: roleHdr });
      const r2 = await httpRequest(`${base}/api/logs/summary`, { headers: roleHdr });
      const r3 = await httpRequest(`${base}/api/logs/export.csv`, { headers: roleHdr });
      const r4 = await httpRequest(`${base}/api/logs/cleanup`, { method: 'POST', headers: roleHdr, body: {} });
      assert.strictEqual(r1.status, 403);
      assert.strictEqual(r2.status, 403);
      assert.strictEqual(r3.status, 403);
      assert.strictEqual(r4.status, 403);
    }
    console.log('✅ PASS 2 & 3: Zero-PHI stripping and Admin-only RBAC (403) verified');

    // Verify stored row + CSV contain zero leaked PHI
    const logsCheck = await httpRequest(`${base}/api/logs`, { headers: { 'X-ER-Role': 'admin' } });
    assert.strictEqual(logsCheck.status, 200);
    const dumped = JSON.stringify(logsCheck.json);
    assert(!/สมชาย|9988776|081-234-5678|คนไข้ลับ|enc-secret-hn/.test(dumped), 'No PHI leaked in stored logs');

    // 4. Real activity capture: sessions, Drop-off, _isSeed ignore, Red Flags, ESI, Guided Edit, Case close, Feedback
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { role: 'patient', session_id: 'sess-p1', event_type: 'session_entered', cc_id: 'system_general', device_type: 'mobile', entry_source: 'qr' }
    });
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { role: 'patient', session_id: 'sess-p2', event_type: 'session_entered', cc_id: 'system_general', device_type: 'mobile', entry_source: 'manual' }
    });
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { role: 'patient', session_id: 'sess-p2', event_type: 'intake_started', cc_id: 'ear_pain', cc_title: 'ปวดหู' }
    });
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { role: 'patient', session_id: 'sess-p2', event_type: 'intake_abandoned', cc_id: 'ear_pain', cc_title: 'ปวดหู', duration_sec: 45, status: 'abandoned', meta: { reason: 'tab_closed' } }
    });

    // Seed patient must NOT be counted as real patient intake!
    await httpRequest(`${base}/api/patients`, {
      method: 'POST',
      body: { id: 'seed-ignored-1', chief_complaint: 'chestpain', esi_level: 1, _isSeed: true }
    });

    // Real patient intakes (1 high-risk ESI 1, 1 low-risk ESI 4)
    await httpRequest(`${base}/api/patients`, {
      method: 'POST',
      body: {
        id: 'pt-real-1', name: 'คนไข้ทดสอบ', hn: '6700011', chief_complaint: 'chestpain', chief_complaint_title: 'เจ็บแน่นหน้าอก',
        esi_level: 1, status: 'completed', completed_at: '2026-11-30T00:00:00.000Z',
        redFlags: [{ key: 'rf_cp_acs', textTh: 'ACS' }, { key: 'rf_cp_hemodynamic', textTh: 'Shock' }],
        _telemetryDurationSec: 120, _telemetrySessionId: 'sess-p1', _telemetryRole: 'patient', _telemetryDevice: 'mobile', _telemetryEntrySource: 'qr'
      }
    });
    await httpRequest(`${base}/api/patients`, {
      method: 'POST',
      body: {
        id: 'pt-real-2', name: 'คนไข้สอง', hn: '6700012', chief_complaint: 'ear_pain', chief_complaint_title: 'ปวดหู',
        esi_level: 4, status: 'waiting', redFlags: [],
        _telemetryDurationSec: 90, _telemetrySessionId: 'sess-p2', _telemetryRole: 'patient', _telemetryDevice: 'desktop', _telemetryEntrySource: 'manual'
      }
    });

    // Guided Edit
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { role: 'doctor', session_id: 'sess-doc1', encounter_id: 'pt-real-2', event_type: 'guided_edit_started', cc_id: 'ear_pain', cc_title: 'ปวดหู' }
    });
    await httpRequest(`${base}/api/patients`, {
      method: 'POST',
      body: {
        id: 'pt-real-2', chief_complaint: 'ear_pain', chief_complaint_title: 'ปวดหู', esi_level: 3, redFlags: [],
        _telemetryEvent: 'guided_edit_saved', _telemetryDurationSec: 35, _telemetrySessionId: 'sess-doc1', _telemetryRole: 'doctor'
      }
    });
    await httpRequest(`${base}/api/patients/pt-real-2/status`, {
      method: 'PATCH',
      body: { status: 'completed', cc_id: 'ear_pain', esi_level: 3 }
    });
    await httpRequest(`${base}/api/feedback`, {
      method: 'POST',
      body: { cc_id: 'ear_pain', source_role: 'doctor', source_screen: 'doctor_report', category: 'suggestion', message: 'ดีมาก' }
    });

    // 5. AI Reliability server-side logs (1 Primary OK, 1 Fallback OK, 1 HTTP 401 Fail)
    await httpRequest(`${base}/api/ai/config`, {
      method: 'PUT',
      headers: { 'X-ER-Role': 'admin' },
      body: { provider: 'gemini', model: 'gemini-3.8-flash', apiKey: 'AIzaSyTestDummyKeyForLogs12345' }
    });
    aiScenario = 'primary_ok'; attemptTracker = 0;
    assert.strictEqual((await httpRequest(`${base}/api/ai/consult`, { method: 'POST', body: { promptText: 'case 1', cc_id: 'chestpain', encounter_id: 'pt-real-1' } })).status, 200);
    aiScenario = 'fallback_ok'; attemptTracker = 0;
    assert.strictEqual((await httpRequest(`${base}/api/ai/consult`, { method: 'POST', body: { promptText: 'case 2', cc_id: 'ear_pain', encounter_id: 'pt-real-2' } })).status, 200);
    aiScenario = 'fail_401'; attemptTracker = 0;
    assert.strictEqual((await httpRequest(`${base}/api/ai/consult`, { method: 'POST', body: { promptText: 'case 3', cc_id: 'ear_pain', encounter_id: 'pt-real-2' } })).status, 401);

    const sumRes = await httpRequest(`${base}/api/logs/summary`, { headers: { 'X-ER-Role': 'admin' } });
    assert.strictEqual(sumRes.status, 200);
    const sum = sumRes.json.summary;
    assert.strictEqual(sum.totals.intakesSubmitted, 2, 'Seed patient excluded; 2 real intakes counted');
    assert.strictEqual(sum.totals.intakesAbandoned, 1);
    assert.strictEqual(sum.totals.redFlagCases, 1);
    assert.strictEqual(sum.totals.guidedEditsStarted, 1);
    assert.strictEqual(sum.totals.guidedEditsSaved, 1);
    assert.strictEqual(sum.totals.casesCompleted, 1);
    assert.strictEqual(sum.totals.feedbackCount, 1);
    assert.strictEqual(sum.aiReliability.total, 3);
    assert.strictEqual(sum.aiReliability.succeeded, 2);
    assert.strictEqual(sum.aiReliability.failed, 1);
    assert.strictEqual(sum.aiReliability.fallbackCount, 1);
    assert.strictEqual(sum.aiReliability.byError[0].errorCode, 'HTTP_401');

    const cpCc = sum.byCc.find(c => c.cc_id === 'chestpain');
    assert(cpCc && cpCc.redFlagCases === 1 && cpCc.topRedFlags.some(r => r.key === 'rf_cp_acs'));

    const csvSum = await httpRequest(`${base}/api/logs/export.csv?type=summary`, { headers: { 'X-ER-Role': 'admin' } });
    const csvRaw = await httpRequest(`${base}/api/logs/export.csv?type=raw`, { headers: { 'X-ER-Role': 'admin' } });
    assert.strictEqual(csvSum.status, 200);
    assert.strictEqual(csvRaw.status, 200);
    assert(csvSum.text.startsWith('\uFEFF'), 'Summary CSV has UTF-8 BOM');
    assert(csvRaw.text.startsWith('\uFEFF'), 'Raw CSV has UTF-8 BOM');
    assert(csvSum.text.includes('chestpain'), 'Summary CSV includes chestpain stats');
    assert(!/คนไข้ทดสอบ|6700011|คนไข้สอง|6700012|AIzaSyTestDummyKey/.test(csvRaw.text), 'CSV export free of PHI and secrets');
    console.log('✅ PASS 4 & 5: Aggregation (Red Flags, Drop-off, ESI, Guided Edit, AI Reliability) & CSV verified');

    // 6. Retention isolation (12h Auto-TTL must NEVER delete system_logs; 365d retention cleans ONLY >365d logs)
    await httpRequest(`${base}/api/logs`, {
      method: 'POST',
      body: { created_at: '2025-01-01T02:00:00.000Z', role: 'patient', event_type: 'session_entered', session_id: 'old-sess-400d' }
    });
    const beforeTtlCount = (await httpRequest(`${base}/api/logs`, { headers: { 'X-ER-Role': 'admin' } })).json.total;

    const ttlRes = await httpRequest(`${base}/api/patients/cleanup`, {
      method: 'POST',
      body: { ttlHours: 12, mode: 'purge', nowMs: new Date('2026-12-02T12:00:00.000Z').getTime() }
    });
    assert.strictEqual(ttlRes.status, 200);
    const afterTtlCount = (await httpRequest(`${base}/api/logs`, { headers: { 'X-ER-Role': 'admin' } })).json.total;
    assert.strictEqual(afterTtlCount, beforeTtlCount, '12h Patient Auto-TTL must NEVER touch system_logs');

    const skipRet = await httpRequest(`${base}/api/logs/cleanup`, {
      method: 'POST',
      headers: { 'X-ER-Role': 'admin' },
      body: { retentionDays: 0 }
    });
    assert.strictEqual(skipRet.json.skipped, true);
    assert.strictEqual(skipRet.json.purgedCount, 0);

    const runRet = await httpRequest(`${base}/api/logs/cleanup`, {
      method: 'POST',
      headers: { 'X-ER-Role': 'admin' },
      body: { retentionDays: 365, nowMs: new Date('2026-12-02T12:00:00.000Z').getTime() }
    });
    assert.strictEqual(runRet.json.purgedCount, 1, '365-day retention deletes ONLY the >365d log');
    console.log('✅ PASS 6: 365d Retention & Isolation from 12h Patient Auto-TTL verified');

    // 7. Client-side localStorage fallback & Admin-Only UI Visibility
    const store = new Map();
    const madeEls = [];
    const mkEl = (tag = 'DIV') => {
      const cls = new Set();
      const attrs = {};
      const el = {
        tagName: tag,
        children: [],
        parentElement: null,
        _innerHTML: '',
        value: '',
        textContent: '',
        classList: {
          add: (...c) => c.forEach(x => cls.add(x)),
          remove: (...c) => c.forEach(x => cls.delete(x)),
          toggle: (c, f) => { const on = f !== undefined ? Boolean(f) : !cls.has(c); if (on) cls.add(c); else cls.delete(c); return on; },
          contains: c => cls.has(c)
        },
        get className() { return [...cls].join(' '); },
        set className(v) { cls.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(x => cls.add(x)); },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: k => attrs[k] ?? null,
        appendChild: ch => { ch.parentElement = el; el.children.push(ch); return ch; },
        removeChild: ch => {},
        querySelectorAll: sel => {
          const out = [];
          const walk = n => {
            for (const c of n.children || []) {
              const mTab = sel.match(/^\[data-syslog-tab\]$/);
              if (mTab && c.getAttribute('data-syslog-tab')) out.push(c);
              walk(c);
            }
          };
          walk(el);
          return out;
        },
        querySelector: sel => {
          const attrM = sel.match(/^\[([a-z-]+)="([^"]+)"\]$/);
          if (!attrM) return null;
          const find = n => {
            for (const c of n.children || []) {
              if (c.getAttribute(attrM[1]) === attrM[2]) return c;
              const sub = find(c);
              if (sub) return sub;
            }
            return null;
          };
          return find(el);
        }
      };
      madeEls.push(el);
      return el;
    };
    const bodyEl = mkEl('BODY');
    const vmCtx = vm.createContext({
      window: null,
      document: {
        body: bodyEl,
        createElement: t => mkEl(t.toUpperCase()),
        querySelector: sel => bodyEl.querySelector(sel),
        querySelectorAll: () => []
      },
      localStorage: {
        getItem: k => store.has(k) ? store.get(k) : null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: k => store.delete(k)
      },
      sessionStorage: {
        getItem: k => store.has('ss_' + k) ? store.get('ss_' + k) : null,
        setItem: (k, v) => store.set('ss_' + k, String(v))
      },
      currentView: 'landing',
      currentUserRole: 'patient',
      CHIEF_COMPLAINTS: [{ id: 'fever', titleTh: 'ไข้ / หนาวสั่น' }],
      showToast: () => {},
      console, Date, Math, JSON, Object, Array, String, Number, Boolean, Set, Map, RegExp, URLSearchParams
    });
    vmCtx.window = vmCtx;
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'feedback_module.js'), 'utf8'), vmCtx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'system_logs_module.js'), 'utf8'), vmCtx);

    vmCtx.currentView = 'doctor';
    vmCtx.currentUserRole = 'doctor';
    vmCtx.syncSystemLogsDockVisibility();
    const adminBtn = bodyEl.querySelector('[data-syslog="dockAdminBtn"]');
    assert(adminBtn && adminBtn.classList.contains('hidden'), 'System Logs Admin button MUST be hidden for doctor role');

    vmCtx.currentUserRole = 'admin';
    vmCtx.syncSystemLogsDockVisibility();
    assert(!adminBtn.classList.contains('hidden'), 'System Logs Admin button visible ONLY for admin role');

    vmCtx.recordSystemLogEvent({ role: 'patient', event_type: 'intake_submitted', cc_id: 'fever', cc_title: 'ไข้ / หนาวสั่น', esi_level: 2, red_flag_keys: ['rf_fever_sepsis'] });
    const localSaved = vmCtx.loadSystemLogsLocal();
    assert(localSaved.length >= 1, 'localStorage fallback stores events cleanly');
    const localSum = vmCtx.computeLocalSystemLogsSummary(localSaved);
    assert.strictEqual(localSum.totals.redFlagCases, 1);
    console.log('✅ PASS 7: Client localStorage fallback & Admin-Only visibility verified');
    console.log('\n🎉 ALL SYSTEM LOGS & ADMIN ANALYTICS TESTS PASSED 100%!');
  } finally {
    await srv.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runTests().catch(err => {
  console.error('❌ SYSTEM LOGS TEST FAILED:', err);
  process.exit(1);
});
