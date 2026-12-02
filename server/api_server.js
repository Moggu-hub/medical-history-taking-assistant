#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// ============================================================================
// server/api_server.js — Static Server + Dual-Engine REST API (Phase 1 VPS & Phase 2 Hospital LAN)
// ============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');
const { createDatabaseAdapter } = require('./db');
const { createAiProxy } = require('./ai_proxy');

const ROOT_DIR = path.resolve(__dirname, '..');
const APP_VERSION = 'v3.00';
const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.json', '.css', '.svg', '.txt', '.md']);
const CSV_TS_FORMATTER_CACHE = new Map();

const DEFAULT_HOSPITAL_CONFIG = Object.freeze({
  nameEn: 'Ratchaburi Hospital',
  nameTh: 'โรงพยาบาลราชบุรี',
  shortNameTh: 'รพ.ราชบุรี',
  departmentTh: 'ห้องฉุกเฉิน'
});

function parseDotEnvContent(rawText) {
  const parsed = {};
  if (!rawText) return parsed;
  for (const rawLine of String(rawText).split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('export ')) line = line.slice(7).trim();
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    if (!key) continue;
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      const quote = val[0];
      val = val.slice(1, -1);
      if (quote === '"') val = val.replace(/\\n/g, '\n').replace(/\\"/g, '"');
    } else {
      const hashIdx = val.indexOf(' #');
      if (hashIdx >= 0) val = val.slice(0, hashIdx).trim();
    }
    parsed[key] = val;
  }
  return parsed;
}

function loadDotEnvFile(envPath = path.join(ROOT_DIR, '.env'), { injectProcessEnv = true } = {}) {
  try {
    if (!envPath || !fs.existsSync(envPath)) return {};
    const parsed = parseDotEnvContent(fs.readFileSync(envPath, 'utf8'));
    if (injectProcessEnv) {
      for (const [k, v] of Object.entries(parsed)) {
        if (process.env[k] === undefined) process.env[k] = v;
      }
    }
    return parsed;
  } catch (_) {
    return {};
  }
}

function resolveHospitalConfig(options = {}, dotEnvMap = {}) {
  const pick = (optVal, envKey, fallback) => {
    const fromOpt = optVal !== undefined && optVal !== null ? String(optVal).trim() : '';
    if (fromOpt) return fromOpt;
    const fromEnv = process.env[envKey] !== undefined ? String(process.env[envKey]).trim() : '';
    if (fromEnv) return fromEnv;
    const fromDotEnv = dotEnvMap[envKey] !== undefined ? String(dotEnvMap[envKey]).trim() : '';
    if (fromDotEnv) return fromDotEnv;
    return fallback;
  };
  return {
    nameEn: pick(options.hospitalNameEn, 'HOSPITAL_NAME_EN', DEFAULT_HOSPITAL_CONFIG.nameEn),
    nameTh: pick(options.hospitalNameTh, 'HOSPITAL_NAME_TH', DEFAULT_HOSPITAL_CONFIG.nameTh),
    shortNameTh: pick(options.hospitalShortNameTh, 'HOSPITAL_SHORT_NAME_TH', DEFAULT_HOSPITAL_CONFIG.shortNameTh),
    departmentTh: pick(options.hospitalDepartmentTh, 'HOSPITAL_DEPARTMENT_TH', DEFAULT_HOSPITAL_CONFIG.departmentTh)
  };
}

function escapeHtmlBasic(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeHospitalConfigScript(hospitalConfig) {
  const safeJson = JSON.stringify(hospitalConfig)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `<script>window.__ER_HOSPITAL_CONFIG__=${safeJson};</script>`;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

const BLOCKED_PREFIXES = ['/server/', '/data/', '/.snapshots/', '/.git/', '/tests/', '/node_modules/', '/scratch/'];
const BLOCKED_EXACT = new Set(['/.env', '/.env.example', '/package.json', '/package-lock.json', '/dockerfile', '/docker-compose.yml']);

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return 'localhost';
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;
    req.on('data', chunk => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (aborted) return;
      const buf = chunks.length === 1 ? chunks[0] : Buffer.concat(chunks);
      const raw = buf.toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error('Invalid JSON payload'));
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
    r.app_version,
    r.cc_id,
    r.cc_title,
    r.source_role,
    r.source_screen,
    r.category,
    r.message,
    r.status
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

function isSensitivePath(reqPath) {
  const lower = reqPath.toLowerCase();
  if (BLOCKED_EXACT.has(lower)) return true;
  if (lower.endsWith('.sqlite') || lower.endsWith('.sqlite-wal') || lower.endsWith('.sqlite-shm') || lower.endsWith('.key')) return true;
  return BLOCKED_PREFIXES.some(prefix => lower.startsWith(prefix) || lower === prefix.slice(0, -1));
}

async function createApiServer(options = {}) {
  const envFilePath = options.envPath || path.join(ROOT_DIR, '.env');
  const dotEnvMap = options.skipDotEnv
    ? {}
    : loadDotEnvFile(envFilePath, { injectProcessEnv: !options.envPath });
  const hospitalConfig = resolveHospitalConfig(options, dotEnvMap);
  const hospitalConfigScript = serializeHospitalConfigScript(hospitalConfig);
  const indexHtmlPath = path.join(ROOT_DIR, 'index.html');
  const staticFileCache = new Map();
  const port = options.port !== undefined ? Number(options.port) : Number(process.env.PORT || 3000);
  const completedTtlHours = Number(options.completedTtlHours ?? process.env.COMPLETED_TTL_HOURS ?? 12);
  const cleanupMode = (options.cleanupMode ?? process.env.CLEANUP_MODE ?? 'archive').toLowerCase();
  const cleanupIntervalMin = Number(options.cleanupIntervalMin ?? process.env.CLEANUP_INTERVAL_MIN ?? 30);
  const logRetentionDays = Number(options.logRetentionDays ?? process.env.LOG_RETENTION_DAYS ?? dotEnvMap.LOG_RETENTION_DAYS ?? 365);
  const logTimeZone = String(options.logTimeZone ?? process.env.LOG_TIMEZONE ?? dotEnvMap.LOG_TIMEZONE ?? 'Asia/Bangkok').trim() || 'Asia/Bangkok';
  const requiredAdminToken = String(options.adminApiToken ?? process.env.ADMIN_API_TOKEN ?? '').trim();

  const db = createDatabaseAdapter(options);
  await db.init();
  const aiProxy = createAiProxy(db, options);

  function isAdminRequest(req) {
    const role = String(req.headers['x-er-role'] || '').toLowerCase();
    if (role !== 'admin') return false;
    if (requiredAdminToken && String(req.headers['x-admin-token'] || '').trim() !== requiredAdminToken) {
      return false;
    }
    return true;
  }

  let cleanupTimer = null;
  if (cleanupIntervalMin > 0) {
    cleanupTimer = setInterval(() => {
      db.cleanupExpiredCompleted({ ttlHours: completedTtlHours, mode: cleanupMode }).catch(() => {});
      if (logRetentionDays > 0) {
        db.cleanupOldSystemLogs({ retentionDays: logRetentionDays }).catch(() => {});
      }
    }, cleanupIntervalMin * 60 * 1000);
    if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();
  }

  const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url || '/', `http://localhost:${port || 3000}`);
    let reqPath = decodeURIComponent(parsedUrl.pathname);

    try {
      // --- REST API ROUTES ---
      if (reqPath === '/api/health' && req.method === 'GET') {
        const hc = await db.healthCheck();
        const aiCfg = await aiProxy.getPublicAiConfig();
        return sendJson(res, 200, {
          ...hc,
          version: APP_VERSION,
          completedTtlHours,
          cleanupMode,
          aiKeyConfigured: aiCfg.hasApiKey,
          hospital: hospitalConfig
        });
      }

      if (reqPath === '/api/config' && req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          version: APP_VERSION,
          hospital: hospitalConfig
        });
      }

      // --- CENTRALIZED AI CONSULTANT CONFIG & SERVER-SIDE PROXY ---
      if (reqPath === '/api/ai/config' && req.method === 'GET') {
        const cfg = await aiProxy.getPublicAiConfig();
        return sendJson(res, 200, cfg);
      }

      if (reqPath === '/api/ai/config' && req.method === 'PUT') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to update AI configuration' });
        }
        const body = await readJsonBody(req);
        const updated = await aiProxy.saveAiConfig(body);
        return sendJson(res, 200, updated);
      }

      if (reqPath === '/api/ai/key' && req.method === 'DELETE') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to clear AI API key' });
        }
        const updated = await aiProxy.clearStoredAiKey();
        return sendJson(res, 200, updated);
      }

      if (reqPath === '/api/ai/templates' && req.method === 'PUT') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to update AI prompt templates' });
        }
        const body = await readJsonBody(req);
        const updated = await aiProxy.saveAiTemplates(body);
        return sendJson(res, 200, updated);
      }

      if (reqPath === '/api/ai/consult' && req.method === 'POST') {
        const body = await readJsonBody(req);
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
          }, { timeZone: logTimeZone }).catch(() => {});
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
          }, { timeZone: logTimeZone }).catch(() => {});
          return sendJson(res, status, {
            ok: false,
            code: aiErr.code || 'AI_UPSTREAM_ERROR',
            error: aiErr.message || 'ไม่สามารถเชื่อมต่อโมเดล AI ได้'
          });
        }
      }

      if (reqPath === '/api/patients' && req.method === 'GET') {
        const includeArchived = parsedUrl.searchParams.get('includeArchived') === 'true';
        const patients = await db.listEncounters({ includeArchived });
        return sendJson(res, 200, { ok: true, count: patients.length, patients });
      }

      if (reqPath === '/api/patients' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const saved = await db.upsertEncounter(body);
        if (!body._isSeed && !body._skipSystemLog) {
          const evType = body._telemetryEvent === 'guided_edit_saved' ? 'guided_edit_saved' : 'intake_submitted';
          const rfKeys = Array.isArray(body.redFlags) ? body.redFlags.map(rf => rf && rf.key).filter(Boolean) : [];
          await db.insertSystemLog({
            role: body._telemetryRole || (evType === 'guided_edit_saved' ? 'doctor' : 'patient'),
            session_id: body._telemetrySessionId || '',
            encounter_id: body.id,
            event_type: evType,
            cc_id: body.chief_complaint || 'system_general',
            cc_title: body.chief_complaint_title || '',
            esi_level: body.esi_level ?? null,
            red_flags_count: rfKeys.length,
            red_flag_keys: rfKeys,
            duration_sec: body._telemetryDurationSec ?? null,
            device_type: body._telemetryDevice || 'unknown',
            entry_source: body._telemetryEntrySource || (evType === 'guided_edit_saved' ? 'guided_doctor' : 'manual')
          }, { timeZone: logTimeZone }).catch(() => {});
        }
        return sendJson(res, 201, { ok: true, encounter: saved });
      }

      const ptPutMatch = reqPath.match(/^\/api\/patients\/([^/]+)$/);
      if (ptPutMatch && req.method === 'PUT') {
        const body = await readJsonBody(req);
        const saved = await db.upsertEncounter({ ...body, id: ptPutMatch[1] });
        if (!body._isSeed && !body._skipSystemLog) {
          const evType = body._telemetryEvent === 'intake_submitted' ? 'intake_submitted' : 'guided_edit_saved';
          const rfKeys = Array.isArray(body.redFlags) ? body.redFlags.map(rf => rf && rf.key).filter(Boolean) : [];
          await db.insertSystemLog({
            role: body._telemetryRole || 'doctor',
            session_id: body._telemetrySessionId || '',
            encounter_id: ptPutMatch[1],
            event_type: evType,
            cc_id: body.chief_complaint || 'system_general',
            cc_title: body.chief_complaint_title || '',
            esi_level: body.esi_level ?? null,
            red_flags_count: rfKeys.length,
            red_flag_keys: rfKeys,
            duration_sec: body._telemetryDurationSec ?? null,
            device_type: body._telemetryDevice || 'desktop',
            entry_source: body._telemetryEntrySource || 'guided_doctor'
          }, { timeZone: logTimeZone }).catch(() => {});
        }
        return sendJson(res, 200, { ok: true, encounter: saved });
      }

      const ptStatusMatch = reqPath.match(/^\/api\/patients\/([^/]+)\/status$/);
      if (ptStatusMatch && req.method === 'PATCH') {
        const body = await readJsonBody(req);
        const updated = await db.patchEncounterStatus(ptStatusMatch[1], body);
        if (!updated) return sendJson(res, 404, { ok: false, error: 'Patient not found' });
        if (updated.status === 'completed' || updated.status === 'waiting') {
          await db.insertSystemLog({
            role: 'doctor',
            encounter_id: ptStatusMatch[1],
            event_type: updated.status === 'completed' ? 'case_completed' : 'case_reopened',
            cc_id: body.cc_id || 'system_general',
            esi_level: body.esi_level ?? null
          }, { timeZone: logTimeZone }).catch(() => {});
        }
        return sendJson(res, 200, { ok: true, encounter: updated });
      }

      if (reqPath === '/api/patients/cleanup' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await db.cleanupExpiredCompleted({
          ttlHours: body.ttlHours ?? completedTtlHours,
          mode: body.mode ?? cleanupMode,
          nowMs: body.nowMs ?? Date.now()
        });
        return sendJson(res, 200, { ok: true, ...result });
      }

      if (reqPath === '/api/feedback' && req.method === 'GET') {
        const feedbacks = await db.listFeedbacks({
          cc_id: parsedUrl.searchParams.get('cc_id') || 'all',
          status: parsedUrl.searchParams.get('status') || 'all',
          app_version: parsedUrl.searchParams.get('app_version') || 'all'
        });
        return sendJson(res, 200, { ok: true, count: feedbacks.length, feedbacks });
      }

      if (reqPath === '/api/feedback' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const saved = await db.insertFeedback(body);
        await db.insertSystemLog({
          role: body.source_role || 'doctor',
          event_type: 'feedback_submitted',
          cc_id: body.cc_id || 'system_general',
          cc_title: body.cc_title || '',
          meta: { category: body.category || 'suggestion', source_screen: body.source_screen || 'doctor_report' }
        }, { timeZone: logTimeZone }).catch(() => {});
        return sendJson(res, 201, { ok: true, feedback: saved });
      }

      if (reqPath === '/api/feedback/export.csv' && req.method === 'GET') {
        const feedbacks = await db.listFeedbacks({});
        const csv = buildFeedbackCsv(feedbacks);
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="er_user_feedback.csv"'
        });
        return res.end(csv);
      }

      const fbPatchMatch = reqPath.match(/^\/api\/feedback\/([^/]+)$/);
      if (fbPatchMatch && req.method === 'PATCH') {
        const body = await readJsonBody(req);
        const ok = await db.updateFeedbackStatus(fbPatchMatch[1], body.status);
        if (!ok) return sendJson(res, 404, { ok: false, error: 'Feedback not found' });
        return sendJson(res, 200, { ok: true, id: fbPatchMatch[1], status: body.status });
      }

      // --- SYSTEM LOGS & ADMIN ANALYTICS API ROUTES (ZERO-PHI) ---
      if (reqPath === '/api/logs' && req.method === 'POST') {
        const body = await readJsonBody(req, 16 * 1024);
        const saved = await db.insertSystemLog(body, { timeZone: logTimeZone });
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

      if (reqPath === '/api/logs' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to access system logs' });
        }
        const filters = readLogFilters();
        if (filters.limit === null || filters.limit === undefined) filters.limit = 200;
        const { total, logs } = await db.listSystemLogs(filters);
        return sendJson(res, 200, { ok: true, total, count: logs.length, logs });
      }

      if (reqPath === '/api/logs/summary' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to access system logs summary' });
        }
        const filters = readLogFilters();
        const summary = await db.getSystemLogsSummary(filters);
        return sendJson(res, 200, { ok: true, timeZone: logTimeZone, retentionDays: logRetentionDays, summary });
      }

      if (reqPath === '/api/logs/export.csv' && req.method === 'GET') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to export system logs' });
        }
        const exportType = (parsedUrl.searchParams.get('type') || 'summary').toLowerCase() === 'raw' ? 'raw' : 'summary';
        const filters = readLogFilters();
        let csv;
        if (exportType === 'summary') {
          const summary = await db.getSystemLogsSummary(filters);
          csv = buildSystemLogsCsv('summary', summary, logTimeZone);
        } else {
          delete filters.limit;
          delete filters.offset;
          const { logs } = await db.listSystemLogs(filters);
          csv = buildSystemLogsCsv('raw', logs, logTimeZone);
        }
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="er_system_logs_${exportType}.csv"`
        });
        return res.end(csv);
      }

      if (reqPath === '/api/logs/cleanup' && req.method === 'POST') {
        if (!isAdminRequest(req)) {
          return sendJson(res, 403, { ok: false, error: 'Admin permission required to run log retention cleanup' });
        }
        const body = await readJsonBody(req);
        const result = await db.cleanupOldSystemLogs({
          retentionDays: body.retentionDays ?? logRetentionDays,
          nowMs: body.nowMs ?? Date.now()
        });
        return sendJson(res, 200, { ok: true, ...result });
      }

      if (reqPath.startsWith('/api/')) {
        return sendJson(res, 404, { ok: false, error: 'API route not found' });
      }

      // --- STATIC FILE SECURITY & SERVING ---
      if (reqPath === '/') reqPath = '/index.html';
      if (isSensitivePath(reqPath)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('403 Forbidden');
      }

      if (reqPath === '/__qr' || reqPath === '/qr') {
        const localUrl = `http://${getLocalIpAddress()}:${server.address().port}`;
        const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(localUrl)}`;
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(`<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8"><title>ER QR Test</title></head><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>${escapeHtmlBasic(hospitalConfig.nameEn)} ER Assistant (${escapeHtmlBasic(db.engine)})</h2><img src="${qrImg}" alt="QR"><p>${localUrl}</p><a href="/">Open App</a></body></html>`);
      }

      const filePath = path.resolve(ROOT_DIR, reqPath.replace(/^\/+/, ''));
      if (!filePath.startsWith(ROOT_DIR + path.sep) && filePath !== indexHtmlPath) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('403 Forbidden');
      }

      const sendCachedStatic = (entry, contentType) => {
        const baseHeaders = {
          'Content-Type': contentType,
          'Cache-Control': 'no-cache',
          'ETag': entry.etag,
          'Vary': 'Accept-Encoding'
        };
        if (req.headers['if-none-match'] === entry.etag) {
          res.writeHead(304, baseHeaders);
          return res.end();
        }
        const acceptsGzip = entry.gzip && /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
        if (acceptsGzip) {
          res.writeHead(200, { ...baseHeaders, 'Content-Encoding': 'gzip' });
          return res.end(entry.gzip);
        }
        res.writeHead(200, baseHeaders);
        res.end(entry.raw);
      };

      fs.stat(filePath, (statErr, stat) => {
        if (statErr || !stat.isFile()) {
          const isNotFound = !statErr || statErr.code === 'ENOENT';
          res.writeHead(isNotFound ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end(isNotFound ? '404 Not Found' : '500 Internal Server Error');
        }
        const ext = path.extname(filePath).toLowerCase();
        const isIndex = filePath === indexHtmlPath;
        const contentType = MIME_TYPES[ext] || (isIndex ? 'text/html; charset=utf-8' : 'application/octet-stream');
        const cached = staticFileCache.get(filePath);
        if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
          return sendCachedStatic(cached, contentType);
        }

        fs.readFile(filePath, (err, data) => {
          if (err) {
            res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end(err.code === 'ENOENT' ? '404 Not Found' : '500 Internal Server Error');
          }
          const rawBuf = isIndex
            ? Buffer.from(data.toString('utf8').replace('</head>', `${hospitalConfigScript}\n</head>`), 'utf8')
            : data;
          const etag = `W/"${rawBuf.length}-${Math.floor(stat.mtimeMs)}"`;
          const gzipBuf = (COMPRESSIBLE_EXTS.has(ext) && rawBuf.length >= 1024)
            ? zlib.gzipSync(rawBuf, { level: 6 })
            : null;
          const entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw: rawBuf, gzip: gzipBuf, etag };
          staticFileCache.set(filePath, entry);
          sendCachedStatic(entry, contentType);
        });
      });
    } catch (err) {
      const code = /Invalid JSON|too large|required|invalid feedback|invalid system log/i.test(err.message) ? 400 : 500;
      return sendJson(res, code, { ok: false, error: err.message });
    }
  });
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '0.0.0.0', resolve);
  });

  async function stop() {
    if (cleanupTimer) {
      clearInterval(cleanupTimer);
      cleanupTimer = null;
    }
    await new Promise(resolve => {
      server.close(resolve);
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    });
    await db.close();
  }

  return { server, db, port: server.address().port, hospitalConfig, stop };
}

if (require.main === module) {
  createApiServer()
    .then(({ port, db, hospitalConfig }) => {
      const ip = getLocalIpAddress();
      console.log('====================================================================');
      console.log(`🏥 ${hospitalConfig.nameEn.toUpperCase()} ER ASSISTANT API SERVER READY (${db.engine.toUpperCase()})`);
      console.log(`• Local:   http://localhost:${port}`);
      console.log(`• LAN/WiFi: http://${ip}:${port}  (QR: http://${ip}:${port}/__qr)`);
      console.log('====================================================================');
    })
    .catch(err => {
      console.error('❌ Failed to start ER API server:', err);
      process.exit(1);
    });
}

module.exports = { createApiServer, loadDotEnvFile, parseDotEnvContent, resolveHospitalConfig, DEFAULT_HOSPITAL_CONFIG };
