// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
/**
 * ============================================================================
 * server.js — Pilot VPS & Dual-Engine SQLite/PostgreSQL Unified Server
 * ============================================================================
 * รองรับทั้ง:
 * - Pilot Sync Routes (/api/health, /api/config, /api/verify-pin, /api/intake, /api/cases, /api/cases/update, /api/clear-cases)
 * - Feedback, System Logs (Zero-PHI) & REST Routes (/api/feedback*, /api/logs*, /api/patients/cleanup)
 * - Dual-Engine SQLite (built-in node:sqlite) / PostgreSQL (pg) + One-time patients.json migration
 * - Zero-Disruption Auto-TTL (archiving ONLY completed cases > 12h) & Hospital .env Config
 * ============================================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { createDatabaseAdapter } = require('./server/db');
const { createAiProxy } = require('./server/ai_proxy');
const { loadDotEnvFile, resolveHospitalConfig } = require('./server/api_server');

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const LEGACY_CASES_FILE = path.join(DATA_DIR, 'patients.json');
const CSV_TS_FORMATTER_CACHE = new Map();

const dotEnvMap = loadDotEnvFile(path.join(ROOT_DIR, '.env'));
const hospitalConfig = resolveHospitalConfig({}, dotEnvMap);
const hospitalConfigScript = `<script>window.__ER_HOSPITAL_CONFIG__=${JSON.stringify(hospitalConfig)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029')};</script>`;

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DOCTOR_PIN = process.env.DOCTOR_PIN || '1234';
const COMPLETED_TTL_HOURS = Number(process.env.COMPLETED_TTL_HOURS || 12);
const CLEANUP_MODE = (process.env.CLEANUP_MODE || 'archive').toLowerCase();
const CLEANUP_INTERVAL_MIN = Number(process.env.CLEANUP_INTERVAL_MIN || 30);
const LOG_RETENTION_DAYS = Number(process.env.LOG_RETENTION_DAYS ?? dotEnvMap.LOG_RETENTION_DAYS ?? 365);
const LOG_TIMEZONE = String(process.env.LOG_TIMEZONE ?? dotEnvMap.LOG_TIMEZONE ?? 'Asia/Bangkok').trim() || 'Asia/Bangkok';
const SQLITE_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'er_assistant.sqlite');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const BLOCKED_PREFIXES = ['/server/', '/data/', '/.snapshots/', '/.git/', '/tests/', '/node_modules/', '/scratch/'];
const BLOCKED_EXACT = new Set(['/.env', '/.env.example', '/package.json', '/package-lock.json', '/dockerfile', '/docker-compose.yml']);

function isSensitivePath(reqPath) {
  const lower = reqPath.toLowerCase();
  if (BLOCKED_EXACT.has(lower)) return true;
  if (lower.endsWith('.sqlite') || lower.endsWith('.sqlite-wal') || lower.endsWith('.sqlite-shm') || lower.endsWith('.key')) return true;
  return BLOCKED_PREFIXES.some(p => lower.startsWith(p) || lower === p.slice(0, -1));
}

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-doctor-pin, x-er-role, x-admin-token',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  });
  res.end(payload);
}

function parseJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = '';
    let aborted = false;
    req.on('data', chunk => {
      if (aborted) return;
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > maxBytes) {
        aborted = true;
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (aborted) return;
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (_) {
        reject(new Error('Invalid JSON format'));
      }
    });
    req.on('error', err => {
      if (!aborted) reject(err);
    });
  });
}

function formatDateDdMmYyyyHhMm(isoStr) {
  const d = isoStr ? new Date(isoStr) : new Date();
  if (isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function buildFeedbackCsv(records) {
  const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""')}"`;
  const header = ['วันที่แจ้ง', 'Version ระบบ', 'รหัส CC', 'ชื่อ CC', 'บทบาทผู้แจ้ง', 'จุดแจ้ง', 'หมวดหมู่', 'ปัญหาหรือคำแนะนำที่พบ', 'สถานะ'];
  const rows = records.map(r => [
    formatDateDdMmYyyyHhMm(r.created_at),
    r.app_version, r.cc_id, r.cc_title, r.source_role, r.source_screen, r.category, r.message, r.status
  ]);
  return '\uFEFF' + [header, ...rows].map(row => row.map(esc).join(',')).join('\r\n');
}

function buildSystemLogsCsv(type, data, timeZone = 'Asia/Bangkok') {
  const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""')}"`;
  const lines = [];
  if (type === 'summary' && data && typeof data === 'object' && !Array.isArray(data)) {
    const t = data.totals || {};
    lines.push(['หมวดสรุป (Section)', 'รายการ (Metric / Group)', 'ค่า (Value)', 'รายละเอียดเพิ่มเติม (Detail)'].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'เซสชันผู้ป่วย (Patient Sessions)', t.patientSessions || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'เซสชันแพทย์ (Doctor Sessions)', t.doctorSessions || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'เซสชันแอดมิน (Admin Sessions)', t.adminSessions || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'เริ่มกรอกประวัติ (Intake Started)', t.intakesStarted || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'ส่งประวัติสำเร็จ (Intake Submitted)', t.intakesSubmitted || 0, `เวลากรอกเฉลี่ย ${t.avgIntakeDurationSec || 0} วินาที`].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'ยกเลิกกลางคัน (Drop-off)', t.intakesAbandoned || 0, `${t.dropoffRatePct || 0}%`].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'เคสพบ Red Flag', t.redFlagCases || 0, `${t.redFlagRatePct || 0}%`].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'Guided Edit (เริ่ม/บันทึก)', `${t.guidedEditsStarted || 0}/${t.guidedEditsSaved || 0}`, `เปลี่ยน CC ${t.ccChanges || 0} | ซักใหม่โดยแพทย์ ${t.doctorGuidedNewIntakes || 0}`].map(esc).join(','));
    lines.push(['ภาพรวมระบบ', 'AI Consultant (สำเร็จ/ทั้งหมด)', `${t.aiSucceeded || 0}/${t.aiTotal || 0}`, `Success ${t.aiSuccessRatePct || 0}% | Fallback ${t.aiFallbackRatePct || 0}% | Avg ${t.aiAvgLatencyMs || 0}ms | P95 ${t.aiP95LatencyMs || 0}ms`].map(esc).join(','));
    for (const sh of (data.byShift || [])) {
      lines.push(['รายเวร', sh.labelTh, sh.intakesSubmitted, `Events ${sh.totalEvents} | Patient ${sh.patientSessions} | Doctor ${sh.doctorSessions} | RF ${sh.redFlagCases} | AI ${sh.aiTotal}`].map(esc).join(','));
    }
    for (const eb of (data.byEsi || [])) {
      lines.push(['ระดับ ESI', eb.labelTh, eb.count, `${eb.pct}% | Red Flags ${eb.redFlagCases}`].map(esc).join(','));
    }
    for (const cc of (data.byCc || [])) {
      const rfTop = (cc.topRedFlags || []).map(x => `${x.key}(${x.count})`).join('; ');
      lines.push(['รายอาการนำ (CC)', `${cc.cc_id} (${cc.cc_title})`, cc.intakesSubmitted, `Started ${cc.intakesStarted} | Drop-off ${cc.dropoffRatePct}% | Avg ${cc.avgDurationSec}s | RF ${cc.redFlagCases} (${cc.redFlagRatePct}%) | AI ${cc.aiCalls} | Top RF: ${rfTop}`].map(esc).join(','));
    }
    const ai = data.aiReliability || {};
    for (const m of (ai.byModel || [])) {
      lines.push(['AI Model', m.model, m.total, `OK ${m.succeeded} | Fail ${m.failed} | Fallback ${m.fallbackCount} | Avg ${m.avgLatencyMs}ms`].map(esc).join(','));
    }
    for (const e of (ai.byError || [])) {
      lines.push(['AI Error', e.errorCode, e.count, ''].map(esc).join(','));
    }
    return '\uFEFF' + lines.join('\r\n');
  }

  const rows = Array.isArray(data) ? data : [];
  const tzKey = String(timeZone || 'Asia/Bangkok').trim() || 'Asia/Bangkok';
  let tsFmt = CSV_TS_FORMATTER_CACHE.get(tzKey);
  if (!tsFmt) {
    try {
      tsFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: tzKey, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      });
      CSV_TS_FORMATTER_CACHE.set(tzKey, tsFmt);
    } catch (_) {
      tsFmt = null;
    }
  }
  const header = ['วัน-เวลา (Local)', 'Local Date', 'เวร (Shift)', 'Version', 'Role', 'Session ID', 'Encounter Ref (SHA256-12)', 'Event Type', 'CC ID', 'CC Title', 'ESI', 'Red Flags Count', 'Red Flag Keys', 'Duration (s)', 'AI Model', 'AI Attempts', 'Latency (ms)', 'Status', 'Error Code', 'Device', 'Entry Source', 'Meta'];
  lines.push(header.map(esc).join(','));
  for (const r of rows) {
    let localTs = r.created_at;
    if (tsFmt) {
      try {
        const d = new Date(r.created_at);
        if (!isNaN(d.getTime())) {
          const parts = tsFmt.formatToParts(d);
          const g = t => parts.find(p => p.type === t)?.value || '00';
          localTs = `${g('day')}/${g('month')}/${g('year')} ${g('hour')}:${g('minute')}`;
        }
      } catch (_) {}
    }
    lines.push([
      localTs, r.local_date, r.shift_code, r.app_version, r.role, r.session_id, r.encounter_ref || '',
      r.event_type, r.cc_id, r.cc_title, r.esi_level ?? '', r.red_flags_count ?? 0,
      Array.isArray(r.red_flag_keys) ? r.red_flag_keys.join('|') : '',
      r.duration_sec ?? '', r.ai_model || '', r.ai_attempt_count ?? '', r.latency_ms ?? '',
      r.status, r.error_code || '', r.device_type, r.entry_source,
      r.meta ? JSON.stringify(r.meta) : '{}'
    ].map(esc).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}

function checkDoctorPin(req, parsedUrl) {
  const pin = req.headers['x-doctor-pin'] || parsedUrl.searchParams.get('pin') || '';
  return String(pin).trim() === DOCTOR_PIN;
}

async function migrateLegacyPatientsJson(db) {
  try {
    if (!fs.existsSync(LEGACY_CASES_FILE)) return;
    const existing = await db.listEncounters({ includeArchived: true });
    if (existing.length > 0) return;
    const legacy = JSON.parse(fs.readFileSync(LEGACY_CASES_FILE, 'utf8'));
    if (Array.isArray(legacy) && legacy.length > 0) {
      for (const pt of legacy) {
        if (pt && pt.id) await db.upsertEncounter(pt);
      }
      console.log(`[Server] Migrated ${legacy.length} legacy cases from patients.json to ${db.engine}`);
    }
  } catch (err) {
    console.warn('[Server] Legacy migration skipped:', err.message);
  }
}

async function startPilotServer() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = createDatabaseAdapter({ sqlitePath: SQLITE_PATH });
  await db.init();
  await migrateLegacyPatientsJson(db);
  const aiProxy = createAiProxy(db, { sqlitePath: SQLITE_PATH });
  const requiredAdminToken = String(process.env.ADMIN_API_TOKEN || '').trim();

  function isAdminRequest(req) {
    const role = String(req.headers['x-er-role'] || '').toLowerCase();
    if (role !== 'admin') return false;
    if (requiredAdminToken && String(req.headers['x-admin-token'] || '').trim() !== requiredAdminToken) {
      return false;
    }
    return true;
  }

  if (CLEANUP_INTERVAL_MIN > 0) {
    const timer = setInterval(() => {
      db.cleanupExpiredCompleted({ ttlHours: COMPLETED_TTL_HOURS, mode: CLEANUP_MODE }).catch(() => {});
      if (LOG_RETENTION_DAYS > 0) {
        db.cleanupOldSystemLogs({ retentionDays: LOG_RETENTION_DAYS }).catch(() => {});
      }
    }, CLEANUP_INTERVAL_MIN * 60 * 1000);
    if (typeof timer.unref === 'function') timer.unref();
  }

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, x-doctor-pin, x-er-role, x-admin-token',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
      });
      return res.end();
    }

    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    try {
      // 1. Health Check (compatible with both sync_manager & storage_adapter)
      if (pathname === '/api/health' && req.method === 'GET') {
        const hc = await db.healthCheck();
        const aiCfg = await aiProxy.getPublicAiConfig();
        return sendJson(res, 200, {
          ok: true,
          status: 'ok',
          service: 'er-intake-sync-server',
          version: 'v3.00-pilot',
          db: hc.db,
          aiKeyConfigured: aiCfg.hasApiKey,
          hospital: hospitalConfig,
          time: new Date().toISOString()
        });
      }

      if (pathname === '/api/config' && req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          version: 'v3.00-pilot',
          hospital: hospitalConfig
        });
      }

      // 1b. Centralized AI Consultant Config & Server-Side Proxy
      if (pathname === '/api/ai/config' && req.method === 'GET') {
        const cfg = await aiProxy.getPublicAiConfig();
        return sendJson(res, 200, cfg);
      }

      if (pathname === '/api/ai/config' && req.method === 'PUT') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to update AI configuration' });
        }
        const body = await parseJsonBody(req);
        const updated = await aiProxy.saveAiConfig(body);
        return sendJson(res, 200, updated);
      }

      if (pathname === '/api/ai/key' && req.method === 'DELETE') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to clear AI API key' });
        }
        const updated = await aiProxy.clearStoredAiKey();
        return sendJson(res, 200, updated);
      }

      if (pathname === '/api/ai/templates' && req.method === 'PUT') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to update AI prompt templates' });
        }
        const body = await parseJsonBody(req);
        const updated = await aiProxy.saveAiTemplates(body);
        return sendJson(res, 200, updated);
      }

      if (pathname === '/api/ai/consult' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const startedAtMs = Date.now();
        const aiReqRole = isAdminRequest(req) ? 'admin' : 'doctor';
        try {
          const result = await aiProxy.executeServerAiConsult(body, { isAdminRequest: isAdminRequest(req) });
          await db.insertSystemLog({
            role: aiReqRole,
            session_id: body.session_id || '',
            encounter_id: body.encounter_id || '',
            event_type: 'ai_consult_succeeded',
            cc_id: body.cc_id || 'system_general',
            cc_title: body.cc_title || '',
            latency_ms: Date.now() - startedAtMs,
            ai_model: result.modelUsed || body.model || '',
            ai_attempt_count: result.attemptCount || 1,
            status: 'ok',
            entry_source: 'server_proxy',
            device_type: body.device_type || 'desktop',
            meta: { fallback_used: (result.attemptCount || 1) > 1 }
          }, { timeZone: LOG_TIMEZONE }).catch(() => {});
          return sendJson(res, 200, result);
        } catch (aiErr) {
          const status = aiErr.statusCode && aiErr.statusCode >= 400 && aiErr.statusCode < 600 ? aiErr.statusCode : 502;
          const errCode = aiErr.code || (aiErr.statusCode ? `HTTP_${aiErr.statusCode}` : 'NETWORK_ERROR');
          await db.insertSystemLog({
            role: aiReqRole,
            session_id: body.session_id || '',
            encounter_id: body.encounter_id || '',
            event_type: 'ai_consult_failed',
            cc_id: body.cc_id || 'system_general',
            cc_title: body.cc_title || '',
            latency_ms: Date.now() - startedAtMs,
            ai_model: aiErr.aiModel || body.model || '',
            ai_attempt_count: aiErr.attemptCount || 1,
            status: 'error',
            error_code: errCode,
            entry_source: 'server_proxy',
            device_type: body.device_type || 'desktop'
          }, { timeZone: LOG_TIMEZONE }).catch(() => {});
          return sendJson(res, status, {
            ok: false,
            code: aiErr.code || 'AI_UPSTREAM_ERROR',
            error: aiErr.message || 'ไม่สามารถเชื่อมต่อโมเดล AI ได้'
          });
        }
      }

      // 2. PIN Verification
      if (pathname === '/api/verify-pin' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        if (String(body.pin || '').trim() === DOCTOR_PIN) {
          return sendJson(res, 200, { valid: true, message: 'PIN verified' });
        }
        return sendJson(res, 401, { valid: false, error: 'รหัส PIN ไม่ถูกต้อง' });
      }

      // 3. Submit Patient Intake from Mobile (/api/intake & /api/patients POST)
      if ((pathname === '/api/intake' || pathname === '/api/patients') && req.method === 'POST') {
        const patient = await parseJsonBody(req);
        if (!patient || (!patient.id && !patient.chief_complaint)) {
          return sendJson(res, 400, { error: 'Invalid patient record structure' });
        }
        patient.server_received_at = new Date().toISOString();
        if (!patient.id) patient.id = 'case_' + Date.now();

        const currentList = await db.listEncounters({ includeArchived: true });
        const prev = currentList.find(c => c.id === patient.id);
        if (prev) {
          const hasPrevDocNotes = prev.doctor_notes && Object.values(prev.doctor_notes).some(v => v && String(v).trim());
          const hasIncomingDocNotes = patient.doctor_notes && Object.values(patient.doctor_notes).some(v => v && String(v).trim());
          if (hasPrevDocNotes && !hasIncomingDocNotes) patient.doctor_notes = prev.doctor_notes;
          if (prev.custom_rapid_note !== undefined && patient.custom_rapid_note === undefined) patient.custom_rapid_note = prev.custom_rapid_note;
          if (prev.custom_narrative_note !== undefined && patient.custom_narrative_note === undefined) patient.custom_narrative_note = prev.custom_narrative_note;
          if (prev.aiConsultResult && !patient.aiConsultResult) patient.aiConsultResult = prev.aiConsultResult;
          if (prev.status === 'completed' && !patient.doctor_updated_at) {
            patient.status = prev.status;
            if (prev.completed_at) patient.completed_at = prev.completed_at;
          }
          if (prev.doctor_updated_at && !patient.doctor_updated_at) patient.doctor_updated_at = prev.doctor_updated_at;
        }

        await db.upsertEncounter(patient);
        if (!patient._isSeed && !patient._skipSystemLog && (!prev || patient._telemetryEvent === 'guided_edit_saved')) {
          const evType = patient._telemetryEvent === 'guided_edit_saved' ? 'guided_edit_saved' : 'intake_submitted';
          const rfKeys = Array.isArray(patient.redFlags) ? patient.redFlags.map(rf => rf && rf.key).filter(Boolean) : [];
          await db.insertSystemLog({
            role: patient._telemetryRole || (evType === 'guided_edit_saved' ? 'doctor' : 'patient'),
            session_id: patient._telemetrySessionId || '',
            encounter_id: patient.id,
            event_type: evType,
            cc_id: patient.chief_complaint || 'system_general',
            cc_title: patient.chief_complaint_title || '',
            esi_level: patient.esi_level ?? null,
            red_flags_count: rfKeys.length,
            red_flag_keys: rfKeys,
            duration_sec: patient._telemetryDurationSec ?? null,
            device_type: patient._telemetryDevice || 'unknown',
            entry_source: patient._telemetryEntrySource || (evType === 'guided_edit_saved' ? 'guided_doctor' : 'manual')
          }, { timeZone: LOG_TIMEZONE }).catch(() => {});
        }
        return sendJson(res, 200, {
          ok: true,
          success: true,
          id: patient.id,
          queue_number: patient.queue_number || null,
          message: 'Patient intake synced successfully'
        });
      }

      // 4. Get Cases (Protected by PIN)
      if ((pathname === '/api/cases' || pathname === '/api/patients') && req.method === 'GET') {
        if (!checkDoctorPin(req, parsedUrl)) {
          return sendJson(res, 401, { error: 'Unauthorized: Doctor PIN required' });
        }
        const includeArchived = parsedUrl.searchParams.get('includeArchived') === 'true';
        const cases = await db.listEncounters({ includeArchived });
        return sendJson(res, 200, { ok: true, success: true, count: cases.length, cases, patients: cases });
      }

      // 5. Doctor Update Case (Protected by PIN)
      if (pathname === '/api/cases/update' && req.method === 'POST') {
        if (!checkDoctorPin(req, parsedUrl)) {
          return sendJson(res, 401, { error: 'Unauthorized: Doctor PIN required' });
        }
        const body = await parseJsonBody(req);
        if (!body || !body.id) return sendJson(res, 400, { error: 'Missing case id' });

        const cases = await db.listEncounters({ includeArchived: true });
        let target = cases.find(c => c.id === body.id);
        const doctorUpdatedAt = new Date().toISOString();

        if (!target) {
          if (body.fallbackPatient && body.fallbackPatient.chief_complaint) {
            target = { ...body.fallbackPatient, id: body.id };
          } else {
            return sendJson(res, 404, { error: 'Case not found' });
          }
        }

        if ('doctor_notes' in body && body.doctor_notes && typeof body.doctor_notes === 'object') target.doctor_notes = body.doctor_notes;
        if ('custom_rapid_note' in body) {
          if (body.custom_rapid_note === null) delete target.custom_rapid_note;
          else target.custom_rapid_note = String(body.custom_rapid_note);
        }
        if ('custom_narrative_note' in body) {
          if (body.custom_narrative_note === null) delete target.custom_narrative_note;
          else target.custom_narrative_note = String(body.custom_narrative_note);
        }
        if ('aiConsultResult' in body && body.aiConsultResult) target.aiConsultResult = body.aiConsultResult;
        if ('status' in body && (body.status === 'waiting' || body.status === 'completed' || body.status === 'in_progress')) target.status = body.status;
        if ('completed_at' in body) {
          if (body.completed_at) target.completed_at = body.completed_at;
          else delete target.completed_at;
        }
        target.doctor_updated_at = doctorUpdatedAt;

        await db.upsertEncounter(target);
        if ('status' in body && (target.status === 'completed' || target.status === 'waiting')) {
          await db.insertSystemLog({
            role: 'doctor',
            encounter_id: target.id,
            event_type: target.status === 'completed' ? 'case_completed' : 'case_reopened',
            cc_id: target.chief_complaint || 'system_general',
            esi_level: target.esi_level ?? null
          }, { timeZone: LOG_TIMEZONE }).catch(() => {});
        }
        return sendJson(res, 200, { success: true, id: target.id, doctor_updated_at: doctorUpdatedAt, case: target });
      }

      // 6. Auto-TTL Cleanup (Protected by PIN)
      if (pathname === '/api/patients/cleanup' && req.method === 'POST') {
        if (!checkDoctorPin(req, parsedUrl)) {
          return sendJson(res, 401, { error: 'Unauthorized: Doctor PIN required' });
        }
        const body = await parseJsonBody(req);
        const resClean = await db.cleanupExpiredCompleted({
          ttlHours: body.ttlHours ?? COMPLETED_TTL_HOURS,
          mode: body.mode ?? CLEANUP_MODE,
          nowMs: body.nowMs ?? Date.now()
        });
        return sendJson(res, 200, { ok: true, ...resClean });
      }

      // 7. Clear Cases (Reset for testing - Protected by PIN; NEVER deletes user_feedbacks!)
      if (pathname === '/api/clear-cases' && req.method === 'POST') {
        if (!checkDoctorPin(req, parsedUrl)) {
          return sendJson(res, 401, { error: 'Unauthorized: Doctor PIN required' });
        }
        await db.cleanupExpiredCompleted({ ttlHours: 0, mode: 'purge', nowMs: Date.now() + 86400000 });
        const allPts = await db.listEncounters({ includeArchived: true });
        for (const p of allPts) {
          await db.patchEncounterStatus(p.id, { status: 'completed', completed_at: new Date(Date.now() - 100000).toISOString() });
        }
        await db.cleanupExpiredCompleted({ ttlHours: 0.001, mode: 'purge', nowMs: Date.now() });
        if (fs.existsSync(LEGACY_CASES_FILE)) fs.writeFileSync(LEGACY_CASES_FILE, '[]', 'utf8');
        return sendJson(res, 200, { success: true, message: 'All cases cleared' });
      }

      // 8. Feedback API (Submit open for patient & doctor; Admin-read/update via PIN)
      if (pathname === '/api/feedback' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const saved = await db.insertFeedback(body);
        await db.insertSystemLog({
          role: body.source_role || 'doctor',
          event_type: 'feedback_submitted',
          cc_id: body.cc_id || 'system_general',
          cc_title: body.cc_title || '',
          meta: { category: body.category || 'suggestion', source_screen: body.source_screen || 'doctor_report' }
        }, { timeZone: LOG_TIMEZONE }).catch(() => {});
        return sendJson(res, 201, { ok: true, feedback: saved });
      }

      if (pathname === '/api/feedback' && req.method === 'GET') {
        const feedbacks = await db.listFeedbacks({
          cc_id: parsedUrl.searchParams.get('cc_id') || 'all',
          status: parsedUrl.searchParams.get('status') || 'all',
          app_version: parsedUrl.searchParams.get('app_version') || 'all'
        });
        return sendJson(res, 200, { ok: true, count: feedbacks.length, feedbacks });
      }

      if (pathname === '/api/feedback/export.csv' && req.method === 'GET') {
        const feedbacks = await db.listFeedbacks({});
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="er_user_feedback.csv"'
        });
        return res.end(buildFeedbackCsv(feedbacks));
      }

      const fbPatchMatch = pathname.match(/^\/api\/feedback\/([^/]+)$/);
      if (fbPatchMatch && req.method === 'PATCH') {
        const body = await parseJsonBody(req);
        const ok = await db.updateFeedbackStatus(fbPatchMatch[1], body.status);
        if (!ok) return sendJson(res, 404, { ok: false, error: 'Feedback not found' });
        return sendJson(res, 200, { ok: true, id: fbPatchMatch[1], status: body.status });
      }

      // 8b. System Logs & Admin Analytics API Routes (Zero-PHI)
      if (pathname === '/api/logs' && req.method === 'POST') {
        const body = await parseJsonBody(req, 16 * 1024);
        const saved = await db.insertSystemLog(body, { timeZone: LOG_TIMEZONE });
        return sendJson(res, 201, { ok: true, log: saved });
      }

      const readLogFilters = () => ({
        from: parsedUrl.searchParams.get('from') || '',
        to: parsedUrl.searchParams.get('to') || '',
        shift: parsedUrl.searchParams.get('shift') || 'all',
        cc_id: parsedUrl.searchParams.get('cc_id') || 'all',
        role: parsedUrl.searchParams.get('role') || 'all',
        event_type: parsedUrl.searchParams.get('event_type') || 'all',
        limit: parsedUrl.searchParams.get('limit'),
        offset: parsedUrl.searchParams.get('offset')
      });

      if (pathname === '/api/logs' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to access system logs' });
        }
        const filters = readLogFilters();
        if (filters.limit === null || filters.limit === undefined) filters.limit = 200;
        const { total, logs } = await db.listSystemLogs(filters);
        return sendJson(res, 200, { ok: true, total, count: logs.length, logs });
      }

      if (pathname === '/api/logs/summary' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to access system logs summary' });
        }
        const filters = readLogFilters();
        const summary = await db.getSystemLogsSummary(filters);
        return sendJson(res, 200, { ok: true, timeZone: LOG_TIMEZONE, retentionDays: LOG_RETENTION_DAYS, summary });
      }

      if (pathname === '/api/logs/export.csv' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to export system logs' });
        }
        const exportType = (parsedUrl.searchParams.get('type') || 'summary').toLowerCase() === 'raw' ? 'raw' : 'summary';
        const filters = readLogFilters();
        let csv;
        if (exportType === 'summary') {
          const summary = await db.getSystemLogsSummary(filters);
          csv = buildSystemLogsCsv('summary', summary, LOG_TIMEZONE);
        } else {
          delete filters.limit;
          delete filters.offset;
          const { logs } = await db.listSystemLogs(filters);
          csv = buildSystemLogsCsv('raw', logs, LOG_TIMEZONE);
        }
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="er_system_logs_${exportType}.csv"`
        });
        return res.end(csv);
      }

      if (pathname === '/api/logs/cleanup' && req.method === 'POST') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to run log retention cleanup' });
        }
        const body = await parseJsonBody(req);
        const result = await db.cleanupOldSystemLogs({
          retentionDays: body.retentionDays ?? LOG_RETENTION_DAYS,
          nowMs: body.nowMs ?? Date.now()
        });
        return sendJson(res, 200, { ok: true, ...result });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found' });
      }

      // 9. Static File Serving with Cache-Control no-cache, Hospital Config Injection & Sensitive Path Guard
      if (req.method === 'GET' || req.method === 'HEAD') {
        let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
        if (safePath === '/' || safePath === '\\') safePath = '/index.html';
        const urlPathNormalized = safePath.replace(/\\/g, '/');
        if (isSensitivePath(urlPathNormalized)) {
          res.writeHead(403, { 'Content-Type': 'text/plain' });
          return res.end('403 Forbidden');
        }

        const filePath = path.join(ROOT_DIR, safePath);
        if (!filePath.startsWith(ROOT_DIR)) {
          res.writeHead(403, { 'Content-Type': 'text/plain' });
          return res.end('403 Forbidden');
        }

        fs.stat(filePath, (err, stats) => {
          if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('404 Not Found');
          }
          const ext = path.extname(filePath).toLowerCase();
          if (filePath === path.join(ROOT_DIR, 'index.html')) {
            return fs.readFile(filePath, 'utf8', (readErr, html) => {
              if (readErr) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                return res.end('500 Internal Server Error');
              }
              const injected = Buffer.from(html.replace('</head>', `${hospitalConfigScript}\n</head>`), 'utf8');
              res.writeHead(200, {
                'Content-Type': MIME_TYPES['.html'],
                'Content-Length': injected.length,
                'Cache-Control': 'no-cache'
              });
              if (req.method === 'HEAD') return res.end();
              res.end(injected);
            });
          }
          res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
            'Content-Length': stats.size,
            'Cache-Control': (ext === '.html' || ext === '.js') ? 'no-cache' : 'public, max-age=3600'
          });
          if (req.method === 'HEAD') return res.end();
          fs.createReadStream(filePath).pipe(res);
        });
        return;
      }

      res.writeHead(405, { 'Content-Type': 'text/plain' });
      res.end('405 Method Not Allowed');
    } catch (err) {
      return sendJson(res, /Invalid|required|too large|invalid feedback|invalid system log/i.test(err.message) ? 400 : 500, { ok: false, error: err.message });
    }
  });

  server.listen(PORT, HOST, () => {
    console.log('====================================================================');
    console.log(`🚀 ${hospitalConfig.nameEn} ER Pilot Server v3.00-pilot (${db.engine}) running at http://${HOST}:${PORT}`);
    console.log(`🔒 Doctor Access PIN: ${DOCTOR_PIN} | TTL: ${COMPLETED_TTL_HOURS}h (${CLEANUP_MODE}) | Logs Retention: ${LOG_RETENTION_DAYS}d`);
    console.log('====================================================================');
  });
}

startPilotServer().catch(err => {
  console.error('❌ Server startup failed:', err);
  process.exit(1);
});
