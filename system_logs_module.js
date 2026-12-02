// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// SYSTEM LOGS & ADMIN ANALYTICS MODULE: system_logs_module.js
// บันทึกสถิติการใช้งานระดับองค์กรแบบ Zero-PHI 100% (PDPA-Safe)
// รองรับ Dual-Mode (SQLite/PostgreSQL REST API + localStorage Fallback)
// =========================================================================

const SYSTEM_LOG_STORAGE_KEY = 'medhistory_system_logs_v1';
const SYSTEM_LOG_SESSION_KEY = 'medhistory_anon_session_id';
const SYSTEM_LOG_MAX_LOCAL_ROWS = 2000;
const SYSTEM_LOG_TIMEZONE = 'Asia/Bangkok';

const SYSLOG_EVENT_LABELS = {
  session_entered: 'เข้าใช้งานเซสชัน',
  staff_login_success: 'เจ้าหน้าที่เข้าสู่ระบบสำเร็จ',
  staff_login_failed: 'เจ้าหน้าที่เข้าสู่ระบบไม่สำเร็จ',
  intake_started: 'เริ่มกรอกประวัติอาการ',
  intake_submitted: 'ส่งประวัติสำเร็จ',
  intake_abandoned: 'ออกจากแบบฟอร์มก่อนส่ง (Drop-off)',
  adult_to_pediatric_redirect: 'สลับแบบประเมิน ผู้ใหญ่↔เด็ก',
  guided_edit_started: 'เริ่มแก้ไขประวัติ (Guided Edit)',
  guided_edit_saved: 'บันทึกแก้ไขประวัติ (Guided Edit)',
  cc_changed_by_doctor: 'แพทย์เปลี่ยนอาการนำ (Change CC)',
  doctor_guided_new_intake: 'แพทย์ซักประวัติผู้ป่วยใหม่',
  case_completed: 'ปิดเคสเสร็จสิ้น',
  case_reopened: 'เปิดเคสกลับมารอตรวจ',
  ai_consult_succeeded: 'ปรึกษา AI สำเร็จ',
  ai_consult_failed: 'ปรึกษา AI ไม่สำเร็จ',
  feedback_submitted: 'ส่ง Feedback ระบบ'
};

const SYSLOG_SHIFT_LABELS = {
  morning: 'เวรเช้า (08:30–16:30)',
  afternoon: 'เวรบ่าย (16:30–00:30)',
  night: 'เวรดึก (00:30–08:30)'
};

const SYSLOG_ROLE_LABELS = {
  patient: 'ผู้ป่วย',
  doctor: 'แพทย์',
  admin: 'ผู้ดูแลระบบ (Admin)',
  system: 'ระบบ'
};

const SYSLOG_ALLOWED_META_KEYS = new Set([
  'from_cc', 'to_cc', 'fallback_used', 'is_pediatric',
  'reason', 'category', 'source_screen', 'age_bracket', 'note_format'
]);

const syslogUiRefs = {
  mounted: false,
  dock: null,
  dockAdminBtn: null,
  modal: null,
  activeTab: 'overview',
  lastSummary: null,
  lastLogs: [],
  totalRawCount: 0,
  offset: 0,
  limit: 50,
  retentionDays: 365
};

let _syslogInMemorySessionId = '';
let _syslogActiveIntakeSession = null;
let _syslogPendingCcChange = null;
const _syslogSessionRolesRecorded = new Set();
let _syslogNextTelemetryMeta = null;

function syslogEscapeHtml(str) {
  if (typeof escapeHtml === 'function') return escapeHtml(str);
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSystemLogSessionId() {
  if (_syslogInMemorySessionId) return _syslogInMemorySessionId;
  try {
    if (typeof sessionStorage !== 'undefined') {
      let existing = sessionStorage.getItem(SYSTEM_LOG_SESSION_KEY);
      if (!existing) {
        existing = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem(SYSTEM_LOG_SESSION_KEY, existing);
      }
      _syslogInMemorySessionId = existing;
      return existing;
    }
  } catch (_) {}
  _syslogInMemorySessionId = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return _syslogInMemorySessionId;
}

function detectSystemLogDeviceType() {
  if (typeof window === 'undefined') return 'unknown';
  const w = Number(window.innerWidth || 0);
  if (w > 0 && w < 640) return 'mobile';
  if (w >= 640 && w < 1024) return 'tablet';
  if (w >= 1024) return 'desktop';
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  if (/iPhone|Android.*Mobile|Mobile/i.test(ua)) return 'mobile';
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  return 'desktop';
}

function detectSystemLogEntrySource(roleOverride = '') {
  const role = roleOverride || (typeof currentUserRole !== 'undefined' ? currentUserRole : 'patient');
  if (role !== 'patient') return 'guided_doctor';
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get('queue') || qs.get('hn') || qs.get('role') === 'patient') return 'qr';
    }
  } catch (_) {}
  return 'manual';
}

function syslogHashEncounterRef(rawId) {
  const s = (rawId !== undefined && rawId !== null) ? String(rawId).trim() : '';
  if (!s) return null;
  if (/^[a-f0-9]{12}$/i.test(s)) return s.toLowerCase();
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (ch + i);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(4, '0')).slice(0, 12);
}

const SYSLOG_DT_FORMATTER_CACHE = new Map();

function getSyslogDateTimeFormatter(timeZone = SYSTEM_LOG_TIMEZONE) {
  const tz = String(timeZone || SYSTEM_LOG_TIMEZONE).trim() || SYSTEM_LOG_TIMEZONE;
  let fmt = SYSLOG_DT_FORMATTER_CACHE.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    SYSLOG_DT_FORMATTER_CACHE.set(tz, fmt);
  }
  return fmt;
}

function syslogClassifyDateAndShift(isoOrDate, timeZone = SYSTEM_LOG_TIMEZONE) {
  const parsed = isoOrDate ? new Date(isoOrDate) : new Date();
  const d = isNaN(parsed.getTime()) ? new Date() : parsed;
  let parts;
  try {
    parts = getSyslogDateTimeFormatter(timeZone).formatToParts(d);
  } catch (_) {
    const off = new Date(d.getTime() + 7 * 3600 * 1000);
    const yr = off.getUTCFullYear();
    const mo = String(off.getUTCMonth() + 1).padStart(2, '0');
    const dy = String(off.getUTCDate()).padStart(2, '0');
    const hh = off.getUTCHours();
    const mm = off.getUTCMinutes();
    const tot = hh * 60 + mm;
    const sc = (tot >= 510 && tot < 990) ? 'morning' : ((tot >= 990 || tot < 30) ? 'afternoon' : 'night');
    return { localDate: `${yr}-${mo}-${dy}`, shiftCode: sc, hhmm: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` };
  }
  const g = t => parts.find(p => p.type === t)?.value || '00';
  const hhNum = Number(g('hour')) % 24;
  const mmNum = Number(g('minute')) % 60;
  const totalMins = hhNum * 60 + mmNum;
  let shiftCode = 'night';
  if (totalMins >= 510 && totalMins < 990) shiftCode = 'morning';
  else if (totalMins >= 990 || totalMins < 30) shiftCode = 'afternoon';
  return {
    localDate: `${g('year')}-${g('month')}-${g('day')}`,
    shiftCode,
    hhmm: `${String(hhNum).padStart(2, '0')}:${String(mmNum).padStart(2, '0')}`
  };
}

function syslogFormatDateTime24h(isoStr, timeZone = SYSTEM_LOG_TIMEZONE) {
  const d = isoStr ? new Date(isoStr) : new Date();
  if (isNaN(d.getTime())) return '-';
  const info = syslogClassifyDateAndShift(d, timeZone);
  const [y, m, day] = info.localDate.split('-');
  return `${day}/${m}/${y} ${info.hhmm}`;
}

function syslogThaiDateToIso(ddmmyyyy) {
  const s = String(ddmmyyyy || '').trim();
  if (!s) return '';
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return '';
}

function syslogIsoToThaiDate(isoYmd) {
  const m = String(isoYmd || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

function resolveSyslogCcInfo(rawCc) {
  if (!rawCc || rawCc === 'system_general') return { cc_id: 'system_general', cc_title: 'ภาพรวมระบบ / ทั่วไป' };
  if (typeof getCcEntry === 'function') {
    const found = getCcEntry(rawCc);
    if (found) return { cc_id: found.id, cc_title: found.titleTh };
  }
  if (typeof CHIEF_COMPLAINTS !== 'undefined' && Array.isArray(CHIEF_COMPLAINTS)) {
    const found = CHIEF_COMPLAINTS.find(c => c.id === rawCc || c.schemaCode === rawCc);
    if (found) return { cc_id: found.id, cc_title: found.titleTh };
  }
  return { cc_id: String(rawCc).slice(0, 64), cc_title: String(rawCc).slice(0, 120) };
}

function sanitizeSystemLogLocalPayload(input = {}) {
  const eventType = String(input.event_type || '').trim();
  if (!SYSLOG_EVENT_LABELS[eventType]) return null;
  let createdAt = new Date().toISOString();
  if (input.created_at) {
    const pd = new Date(input.created_at);
    if (!isNaN(pd.getTime())) createdAt = pd.toISOString();
  }
  const { localDate, shiftCode } = syslogClassifyDateAndShift(createdAt, SYSTEM_LOG_TIMEZONE);
  const rfKeys = (Array.isArray(input.red_flag_keys) ? input.red_flag_keys : [])
    .map(k => String(k || '').trim())
    .filter(k => /^[a-z0-9_.-]{1,64}$/i.test(k))
    .slice(0, 30);
  const safeMeta = {};
  if (input.meta && typeof input.meta === 'object' && !Array.isArray(input.meta)) {
    for (const k of SYSLOG_ALLOWED_META_KEYS) {
      if (input.meta[k] === undefined || input.meta[k] === null) continue;
      const v = input.meta[k];
      if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) safeMeta[k] = v;
      else if (typeof v === 'string' && v.trim()) safeMeta[k] = v.trim().slice(0, 80);
    }
  }
  const esiRaw = (input.esi_level !== undefined && input.esi_level !== null && input.esi_level !== '') ? Number(input.esi_level) : null;
  const esiLevel = (esiRaw !== null && Number.isInteger(esiRaw) && esiRaw >= 1 && esiRaw <= 5) ? esiRaw : null;
  const ccInfo = resolveSyslogCcInfo(input.cc_id);

  return {
    id: String(input.id || `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).slice(0, 64),
    created_at: createdAt,
    local_date: localDate,
    shift_code: shiftCode,
    app_version: typeof APP_SYSTEM_VERSION !== 'undefined' ? APP_SYSTEM_VERSION : 'v3.00',
    role: ['patient', 'doctor', 'admin', 'system'].includes(input.role) ? input.role : 'system',
    session_id: String(input.session_id || getSystemLogSessionId()).replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64),
    encounter_ref: input.encounter_ref ? syslogHashEncounterRef(input.encounter_ref) : syslogHashEncounterRef(input.encounter_id),
    event_type: eventType,
    cc_id: ccInfo.cc_id,
    cc_title: input.cc_title ? String(input.cc_title).slice(0, 120) : ccInfo.cc_title,
    esi_level: esiLevel,
    red_flags_count: input.red_flags_count !== undefined && input.red_flags_count !== null ? Math.max(0, Number(input.red_flags_count) || 0) : rfKeys.length,
    red_flag_keys: rfKeys,
    duration_sec: (input.duration_sec !== undefined && input.duration_sec !== null && Number.isFinite(Number(input.duration_sec))) ? Math.max(0, Math.floor(Number(input.duration_sec))) : null,
    latency_ms: (input.latency_ms !== undefined && input.latency_ms !== null && Number.isFinite(Number(input.latency_ms))) ? Math.max(0, Math.floor(Number(input.latency_ms))) : null,
    ai_model: input.ai_model ? String(input.ai_model).slice(0, 80) : null,
    ai_attempt_count: (input.ai_attempt_count !== undefined && input.ai_attempt_count !== null && Number.isFinite(Number(input.ai_attempt_count))) ? Math.max(1, Math.floor(Number(input.ai_attempt_count))) : null,
    status: ['ok', 'abandoned', 'error'].includes(input.status) ? input.status : 'ok',
    error_code: input.error_code ? String(input.error_code).replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 64) : null,
    device_type: input.device_type || detectSystemLogDeviceType(),
    entry_source: input.entry_source || detectSystemLogEntrySource(input.role),
    meta: safeMeta
  };
}

function loadSystemLogsLocal() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SYSTEM_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeSystemLogsLocal(records) {
  if (typeof localStorage === 'undefined') return;
  try {
    const trimmed = (Array.isArray(records) ? records : []).slice(0, SYSTEM_LOG_MAX_LOCAL_ROWS);
    localStorage.setItem(SYSTEM_LOG_STORAGE_KEY, JSON.stringify(trimmed));
  } catch (_) {}
}

function saveSystemLogLocal(entry, { preSanitized = false } = {}) {
  const clean = preSanitized ? entry : sanitizeSystemLogLocalPayload(entry);
  if (!clean) return null;
  const list = loadSystemLogsLocal();
  list.unshift(clean);
  writeSystemLogsLocal(list);
  return clean;
}

function isServerLoggingActive() {
  return Boolean(typeof window !== 'undefined' && window.ErStorageAdapter && typeof window.ErStorageAdapter.isServerMode === 'function' && window.ErStorageAdapter.isServerMode());
}

function recordSystemLogEvent(entry, { serverAuthoritative = false, useBeacon = false } = {}) {
  const clean = sanitizeSystemLogLocalPayload(entry);
  if (!clean) return null;
  if (isServerLoggingActive()) {
    if (!serverAuthoritative && window.ErStorageAdapter && typeof window.ErStorageAdapter.postSystemLog === 'function') {
      window.ErStorageAdapter.postSystemLog(clean, { useBeacon });
    }
    return clean;
  }
  saveSystemLogLocal(clean, { preSanitized: true });
  return clean;
}

function filterSystemLogsArray(rows = [], filters = {}) {
  return rows.filter(r => {
    if (!r) return false;
    if (filters.from && r.local_date < filters.from) return false;
    if (filters.to && r.local_date > filters.to) return false;
    if (filters.shift && filters.shift !== 'all' && r.shift_code !== filters.shift) return false;
    if (filters.cc_id && filters.cc_id !== 'all' && r.cc_id !== filters.cc_id) return false;
    if (filters.role && filters.role !== 'all' && r.role !== filters.role) return false;
    if (filters.event_type && filters.event_type !== 'all' && r.event_type !== filters.event_type) return false;
    return true;
  });
}

function computeLocalSystemLogsSummary(rows = []) {
  const roleSets = { patient: new Set(), doctor: new Set(), admin: new Set() };
  const shiftSets = { morning: { p: new Set(), d: new Set() }, afternoon: { p: new Set(), d: new Set() }, night: { p: new Set(), d: new Set() } };
  const shiftMeta = {
    morning: { shiftCode: 'morning', labelTh: SYSLOG_SHIFT_LABELS.morning, totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 },
    afternoon: { shiftCode: 'afternoon', labelTh: SYSLOG_SHIFT_LABELS.afternoon, totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 },
    night: { shiftCode: 'night', labelTh: SYSLOG_SHIFT_LABELS.night, totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 }
  };
  const esiMap = new Map([
    [1, { esiCode: 1, labelTh: 'ESI 1 (วิกฤตทันที)', count: 0, redFlagCases: 0 }],
    [2, { esiCode: 2, labelTh: 'ESI 2 (ฉุกเฉินเร่งด่วน)', count: 0, redFlagCases: 0 }],
    [3, { esiCode: 3, labelTh: 'ESI 3 (เร่งด่วน)', count: 0, redFlagCases: 0 }],
    [4, { esiCode: 4, labelTh: 'ESI 4 (ไม่รุนแรง)', count: 0, redFlagCases: 0 }],
    [5, { esiCode: 5, labelTh: 'ESI 5 (ไม่เร่งด่วน)', count: 0, redFlagCases: 0 }],
    [0, { esiCode: null, labelTh: 'ไม่ระบุ ESI', count: 0, redFlagCases: 0 }]
  ]);
  const ccMap = new Map();
  const ensureCc = (ccId, ccTitle) => {
    if (!ccMap.has(ccId)) {
      ccMap.set(ccId, {
        cc_id: ccId, cc_title: ccTitle || ccId,
        intakesStarted: 0, intakesSubmitted: 0, intakesAbandoned: 0,
        redFlagCases: 0, guidedEditsSaved: 0, aiCalls: 0, durations: [], rfKeyCounts: new Map()
      });
    }
    return ccMap.get(ccId);
  };

  let intakesStarted = 0, intakesSubmitted = 0, intakesAbandoned = 0, redFlagCases = 0;
  let guidedEditsStarted = 0, guidedEditsSaved = 0, ccChanges = 0, doctorGuidedNewIntakes = 0;
  let casesCompleted = 0, casesReopened = 0, staffLoginsSuccess = 0, staffLoginsFailed = 0;
  let feedbackCount = 0, adultToPedRedirects = 0;
  let aiTotal = 0, aiSucceeded = 0, aiFailed = 0, aiFallbackCount = 0;
  const intakeDurations = [], aiLatencies = [];
  const modelMap = new Map(), errMap = new Map(), aiRoleMap = new Map();

  for (const r of rows) {
    const sid = r.session_id || r.id;
    if (r.role === 'patient') roleSets.patient.add(sid);
    else if (r.role === 'doctor') roleSets.doctor.add(sid);
    else if (r.role === 'admin') roleSets.admin.add(sid);

    const sh = shiftMeta[r.shift_code] || shiftMeta.morning;
    sh.totalEvents++;
    if (r.role === 'patient') shiftSets[sh.shiftCode].p.add(sid);
    else if (r.role === 'doctor') shiftSets[sh.shiftCode].d.add(sid);

    const ccB = (r.cc_id && r.cc_id !== 'system_general') ? ensureCc(r.cc_id, r.cc_title) : null;
    if (r.event_type === 'staff_login_success') staffLoginsSuccess++;
    else if (r.event_type === 'staff_login_failed') staffLoginsFailed++;
    else if (r.event_type === 'feedback_submitted') feedbackCount++;
    else if (r.event_type === 'adult_to_pediatric_redirect') adultToPedRedirects++;
    else if (r.event_type === 'doctor_guided_new_intake') doctorGuidedNewIntakes++;
    else if (r.event_type === 'cc_changed_by_doctor') ccChanges++;
    else if (r.event_type === 'guided_edit_started') guidedEditsStarted++;
    else if (r.event_type === 'case_completed') casesCompleted++;
    else if (r.event_type === 'case_reopened') casesReopened++;
    else if (r.event_type === 'intake_started') { intakesStarted++; if (ccB) ccB.intakesStarted++; }
    else if (r.event_type === 'intake_abandoned') { intakesAbandoned++; if (ccB) ccB.intakesAbandoned++; }
    else if (r.event_type === 'intake_submitted') {
      intakesSubmitted++; sh.intakesSubmitted++;
      const hasRf = (r.red_flags_count || 0) > 0 || (Array.isArray(r.red_flag_keys) && r.red_flag_keys.length > 0);
      if (hasRf) { redFlagCases++; sh.redFlagCases++; }
      if (r.duration_sec !== null && r.duration_sec !== undefined) intakeDurations.push(r.duration_sec);
      const eb = esiMap.get((r.esi_level >= 1 && r.esi_level <= 5) ? r.esi_level : 0);
      eb.count++; if (hasRf) eb.redFlagCases++;
      if (ccB) {
        ccB.intakesSubmitted++;
        if (r.duration_sec !== null && r.duration_sec !== undefined) ccB.durations.push(r.duration_sec);
        if (hasRf) ccB.redFlagCases++;
        (r.red_flag_keys || []).forEach(k => ccB.rfKeyCounts.set(k, (ccB.rfKeyCounts.get(k) || 0) + 1));
      }
    } else if (r.event_type === 'guided_edit_saved') {
      guidedEditsSaved++;
      if (ccB) {
        ccB.guidedEditsSaved++;
        (r.red_flag_keys || []).forEach(k => ccB.rfKeyCounts.set(k, (ccB.rfKeyCounts.get(k) || 0) + 1));
      }
    } else if (r.event_type === 'ai_consult_succeeded' || r.event_type === 'ai_consult_failed') {
      aiTotal++; sh.aiTotal++;
      const ok = r.event_type === 'ai_consult_succeeded';
      if (ok) aiSucceeded++; else aiFailed++;
      const fb = Boolean(r.meta?.fallback_used) || (r.ai_attempt_count !== null && r.ai_attempt_count > 1);
      if (ok && fb) aiFallbackCount++;
      if (r.latency_ms !== null && r.latency_ms !== undefined) aiLatencies.push(r.latency_ms);
      if (ccB) ccB.aiCalls++;
      aiRoleMap.set(r.role, (aiRoleMap.get(r.role) || 0) + 1);
      const mdl = r.ai_model || 'unspecified';
      if (!modelMap.has(mdl)) modelMap.set(mdl, { model: mdl, total: 0, succeeded: 0, failed: 0, fallbackCount: 0, latencies: [] });
      const mb = modelMap.get(mdl);
      mb.total++; if (ok) mb.succeeded++; else mb.failed++; if (ok && fb) mb.fallbackCount++;
      if (r.latency_ms !== null && r.latency_ms !== undefined) mb.latencies.push(r.latency_ms);
      if (!ok) {
        const ec = r.error_code || 'UNKNOWN_ERROR';
        errMap.set(ec, (errMap.get(ec) || 0) + 1);
      }
    }
  }

  const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const sortedLat = [...aiLatencies].sort((a, b) => a - b);
  const p95Lat = sortedLat.length ? sortedLat[Math.min(sortedLat.length - 1, Math.floor(sortedLat.length * 0.95))] : 0;
  const dropDenom = Math.max(intakesStarted, intakesSubmitted + intakesAbandoned);

  return {
    totals: {
      totalEvents: rows.length,
      patientSessions: roleSets.patient.size,
      doctorSessions: roleSets.doctor.size,
      adminSessions: roleSets.admin.size,
      intakesStarted, intakesSubmitted, intakesAbandoned,
      dropoffRatePct: dropDenom > 0 ? Math.round((intakesAbandoned / dropDenom) * 1000) / 10 : 0,
      avgIntakeDurationSec: avg(intakeDurations),
      redFlagCases,
      redFlagRatePct: intakesSubmitted > 0 ? Math.round((redFlagCases / intakesSubmitted) * 1000) / 10 : 0,
      guidedEditsStarted, guidedEditsSaved, ccChanges, doctorGuidedNewIntakes,
      casesCompleted, casesReopened, staffLoginsSuccess, staffLoginsFailed,
      feedbackCount, adultToPedRedirects,
      aiTotal, aiSucceeded, aiFailed,
      aiSuccessRatePct: aiTotal > 0 ? Math.round((aiSucceeded / aiTotal) * 1000) / 10 : 0,
      aiFallbackCount,
      aiFallbackRatePct: aiSucceeded > 0 ? Math.round((aiFallbackCount / aiSucceeded) * 1000) / 10 : 0,
      aiAvgLatencyMs: avg(aiLatencies), aiP95LatencyMs: p95Lat
    },
    byShift: ['morning', 'afternoon', 'night'].map(c => ({
      ...shiftMeta[c],
      patientSessions: shiftSets[c].p.size,
      doctorSessions: shiftSets[c].d.size
    })),
    byEsi: [...esiMap.values()].map(e => ({ ...e, pct: intakesSubmitted > 0 ? Math.round((e.count / intakesSubmitted) * 1000) / 10 : 0 })),
    byCc: [...ccMap.values()].map(c => {
      const denom = Math.max(c.intakesStarted, c.intakesSubmitted + c.intakesAbandoned);
      return {
        cc_id: c.cc_id, cc_title: c.cc_title,
        intakesStarted: c.intakesStarted, intakesSubmitted: c.intakesSubmitted, intakesAbandoned: c.intakesAbandoned,
        dropoffRatePct: denom > 0 ? Math.round((c.intakesAbandoned / denom) * 1000) / 10 : 0,
        avgDurationSec: avg(c.durations),
        redFlagCases: c.redFlagCases,
        redFlagRatePct: c.intakesSubmitted > 0 ? Math.round((c.redFlagCases / c.intakesSubmitted) * 1000) / 10 : 0,
        guidedEditsSaved: c.guidedEditsSaved, aiCalls: c.aiCalls,
        topRedFlags: [...c.rfKeyCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([key, count]) => ({ key, count }))
      };
    }).sort((a, b) => (b.intakesSubmitted - a.intakesSubmitted) || (b.intakesStarted - a.intakesStarted)),
    guidedEdit: { started: guidedEditsStarted, saved: guidedEditsSaved, ccChanges, doctorGuidedNewIntakes, casesCompleted, casesReopened },
    aiReliability: {
      total: aiTotal, succeeded: aiSucceeded, failed: aiFailed,
      successRatePct: aiTotal > 0 ? Math.round((aiSucceeded / aiTotal) * 1000) / 10 : 0,
      fallbackCount: aiFallbackCount,
      fallbackRatePct: aiSucceeded > 0 ? Math.round((aiFallbackCount / aiSucceeded) * 1000) / 10 : 0,
      avgLatencyMs: avg(aiLatencies), p95LatencyMs: p95Lat,
      byModel: [...modelMap.values()].map(m => ({ model: m.model, total: m.total, succeeded: m.succeeded, failed: m.failed, fallbackCount: m.fallbackCount, avgLatencyMs: avg(m.latencies) })).sort((a, b) => b.total - a.total),
      byError: [...errMap.entries()].map(([errorCode, count]) => ({ errorCode, count })).sort((a, b) => b.count - a.count),
      byRole: [...aiRoleMap.entries()].map(([role, count]) => ({ role, count })).sort((a, b) => b.count - a.count)
    }
  };
}

function attachSystemLogTelemetryToPatientPayload(patient) {
  if (!patient || typeof patient !== 'object') return patient;
  if (!_syslogNextTelemetryMeta || (_syslogNextTelemetryMeta.patientId && _syslogNextTelemetryMeta.patientId !== patient.id)) {
    return patient;
  }
  const t = _syslogNextTelemetryMeta;
  _syslogNextTelemetryMeta = null;
  return {
    ...patient,
    _telemetryEvent: t.eventType,
    _telemetryDurationSec: t.durationSec,
    _telemetrySessionId: t.sessionId,
    _telemetryRole: t.role,
    _telemetryDevice: t.deviceType,
    _telemetryEntrySource: t.entrySource
  };
}

function emitSessionEnteredIfNeeded(roleOverride) {
  const role = roleOverride || (typeof currentUserRole !== 'undefined' ? currentUserRole : 'patient');
  if (_syslogSessionRolesRecorded.has(role)) return;
  _syslogSessionRolesRecorded.add(role);
  recordSystemLogEvent({
    role,
    session_id: getSystemLogSessionId(),
    event_type: 'session_entered',
    cc_id: 'system_general',
    entry_source: detectSystemLogEntrySource(role),
    device_type: detectSystemLogDeviceType()
  });
}

function flushAbandonedIntakeIfAny(reason = 'switched_cc', useBeacon = false) {
  if (!_syslogActiveIntakeSession || _syslogActiveIntakeSession.submitted) return;
  const s = _syslogActiveIntakeSession;
  _syslogActiveIntakeSession = null;
  const durSec = Math.max(0, Math.round((Date.now() - s.startedAtMs) / 1000));
  recordSystemLogEvent({
    role: s.role,
    session_id: getSystemLogSessionId(),
    encounter_id: s.encounterId || '',
    event_type: 'intake_abandoned',
    cc_id: s.ccId,
    cc_title: s.ccTitle,
    duration_sec: durSec,
    status: 'abandoned',
    entry_source: s.entrySource,
    device_type: detectSystemLogDeviceType(),
    meta: { reason }
  }, { useBeacon });
}

function ensureSystemLogsUiMounted() {
  if (syslogUiRefs.mounted || typeof document === 'undefined' || !document.body) return;
  syslogUiRefs.mounted = true;

  if (typeof ensureFeedbackUiMounted === 'function') ensureFeedbackUiMounted();
  let targetDock = document.querySelector('[data-fb="dockAdminBtn"]')?.parentElement || null;
  if (!targetDock) {
    targetDock = document.createElement('div');
    targetDock.className = 'hidden fixed bottom-4 left-4 z-40 flex items-center space-x-2';
    document.body.appendChild(targetDock);
  }

  const adminBtn = document.createElement('button');
  adminBtn.type = 'button';
  adminBtn.setAttribute('data-syslog', 'dockAdminBtn');
  adminBtn.setAttribute('onclick', 'openSystemLogsAdminModal()');
  adminBtn.className = 'hidden bg-slate-900/95 hover:bg-slate-800 text-white text-[11px] font-semibold px-3 py-2 rounded-full shadow-lg border border-slate-700 flex items-center space-x-1.5 transition cursor-pointer';
  adminBtn.innerHTML = '<span>📊</span><span>System Logs</span>';
  targetDock.appendChild(adminBtn);
  syslogUiRefs.dock = targetDock;
  syslogUiRefs.dockAdminBtn = adminBtn;

  const modal = document.createElement('div');
  modal.className = 'hidden fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
      <div class="flex flex-wrap items-start justify-between gap-2 px-5 py-4 border-b border-slate-100 bg-slate-50">
        <div>
          <div class="flex items-center flex-wrap gap-2">
            <h3 class="text-base sm:text-lg font-bold text-slate-900">📊 ระบบบันทึกข้อมูลการใช้งานและวิเคราะห์ระบบ (System Logs)</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Zero-PHI 100% (PDPA Safe)</span>
            <span data-syslog="retentionBadge" class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">Retention: 365 วัน</span>
          </div>
          <p class="text-[11px] text-slate-500 mt-0.5">แยกอิสระจากตารางผู้ป่วย (ไม่ถูกล้างโดย Auto-TTL 12 ชม.) • แบ่งเวรตามเวลาไทย (เช้า 08:30–16:30 / บ่าย 16:30–00:30 / ดึก 00:30–08:30)</p>
        </div>
        <button type="button" onclick="closeSystemLogsAdminModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold px-2 cursor-pointer">×</button>
      </div>

      <div class="px-5 py-3 bg-white border-b border-slate-100 flex flex-wrap items-end gap-2 text-xs">
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">ช่วงเวลา</label>
          <select data-syslog="preset" onchange="applySyslogDatePreset()" class="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium">
            <option value="all">ทั้งหมด</option>
            <option value="today">วันนี้</option>
            <option value="7d" selected>7 วันล่าสุด</option>
            <option value="30d">30 วันล่าสุด</option>
            <option value="custom">กำหนดเอง</option>
          </select>
        </div>
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">จากวันที่ (dd/mm/yyyy)</label>
          <input type="text" data-syslog="fromDate" data-universal-date="true" placeholder="วว/ดด/ปปปป" onchange="refreshSystemLogsDashboard()" class="w-28 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs">
        </div>
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">ถึงวันที่ (dd/mm/yyyy)</label>
          <input type="text" data-syslog="toDate" data-universal-date="true" placeholder="วว/ดด/ปปปป" onchange="refreshSystemLogsDashboard()" class="w-28 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs">
        </div>
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">เวรราชการ</label>
          <select data-syslog="shiftFilter" onchange="refreshSystemLogsDashboard()" class="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium">
            <option value="all">ทุกเวร</option>
            <option value="morning">เวรเช้า (08:30–16:30)</option>
            <option value="afternoon">เวรบ่าย (16:30–00:30)</option>
            <option value="night">เวรดึก (00:30–08:30)</option>
          </select>
        </div>
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">กลุ่มอาการ (CC)</label>
          <select data-syslog="ccFilter" onchange="refreshSystemLogsDashboard()" class="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium max-w-[180px]"></select>
        </div>
        <div>
          <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">บทบาท</label>
          <select data-syslog="roleFilter" onchange="refreshSystemLogsDashboard()" class="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium">
            <option value="all">ทุกบทบาท</option>
            <option value="patient">ผู้ป่วย</option>
            <option value="doctor">แพทย์</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div class="ml-auto flex flex-wrap items-center gap-1.5">
          <button type="button" onclick="refreshSystemLogsDashboard()" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer">🔄 รีเฟรช</button>
          <button type="button" onclick="exportSystemLogsFile('summary','csv')" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold cursor-pointer">⬇ Summary CSV</button>
          <button type="button" onclick="exportSystemLogsFile('raw','csv')" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold cursor-pointer">⬇ Raw Logs CSV</button>
          <button type="button" onclick="exportSystemLogsFile('all','json')" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold cursor-pointer">⬇ JSON</button>
        </div>
      </div>

      <div class="px-5 pt-2 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1 text-xs font-semibold">
        <button type="button" data-syslog-tab="overview" onclick="switchSystemLogsTab('overview')" class="px-3 py-2 rounded-t-lg border border-b-0 bg-white text-medical-700 border-slate-200 cursor-pointer">1. ภาพรวม, รายเวร &amp; ESI</button>
        <button type="button" data-syslog-tab="cc_redflags" onclick="switchSystemLogsTab('cc_redflags')" class="px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900 cursor-pointer">2. Red Flags &amp; Drop-off ราย CC</button>
        <button type="button" data-syslog-tab="guided_ai" onclick="switchSystemLogsTab('guided_ai')" class="px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900 cursor-pointer">3. Guided Edit &amp; ความเสถียร AI</button>
        <button type="button" data-syslog-tab="raw" onclick="switchSystemLogsTab('raw')" class="px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900 cursor-pointer">4. บันทึกเหตุการณ์ดิบ (Raw Logs)</button>
      </div>

      <div data-syslog="body" class="flex-1 overflow-y-auto p-5 bg-slate-50/40 space-y-5 text-xs"></div>
    </div>
  `;
  document.body.appendChild(modal);
  syslogUiRefs.modal = modal;
  populateSyslogCcFilter();
  applySyslogDatePreset(true);
  if (typeof initUniversalDateTimeInputs === 'function') initUniversalDateTimeInputs();
}

function populateSyslogCcFilter() {
  const sel = syslogUiRefs.modal?.querySelector('[data-syslog="ccFilter"]');
  if (!sel) return;
  const opts = ['<option value="all">ทุกกลุ่มอาการ (All CCs)</option>'];
  if (typeof CHIEF_COMPLAINTS !== 'undefined' && Array.isArray(CHIEF_COMPLAINTS)) {
    CHIEF_COMPLAINTS.forEach(cc => {
      opts.push(`<option value="${syslogEscapeHtml(cc.id)}">${syslogEscapeHtml(cc.titleTh)}</option>`);
    });
  }
  opts.push('<option value="system_general">ภาพรวมระบบ / ทั่วไป</option>');
  sel.innerHTML = opts.join('');
}

function applySyslogDatePreset(skipRefresh = false) {
  if (!syslogUiRefs.modal) return;
  const preset = syslogUiRefs.modal.querySelector('[data-syslog="preset"]')?.value || '7d';
  const fromEl = syslogUiRefs.modal.querySelector('[data-syslog="fromDate"]');
  const toEl = syslogUiRefs.modal.querySelector('[data-syslog="toDate"]');
  const todayInfo = syslogClassifyDateAndShift(new Date(), SYSTEM_LOG_TIMEZONE);
  const shiftDays = days => syslogClassifyDateAndShift(new Date(Date.now() - days * 86400 * 1000), SYSTEM_LOG_TIMEZONE).localDate;

  if (preset === 'today') {
    if (fromEl) fromEl.value = syslogIsoToThaiDate(todayInfo.localDate);
    if (toEl) toEl.value = syslogIsoToThaiDate(todayInfo.localDate);
  } else if (preset === '7d') {
    if (fromEl) fromEl.value = syslogIsoToThaiDate(shiftDays(6));
    if (toEl) toEl.value = syslogIsoToThaiDate(todayInfo.localDate);
  } else if (preset === '30d') {
    if (fromEl) fromEl.value = syslogIsoToThaiDate(shiftDays(29));
    if (toEl) toEl.value = syslogIsoToThaiDate(todayInfo.localDate);
  } else if (preset === 'all') {
    if (fromEl) fromEl.value = '';
    if (toEl) toEl.value = '';
  }
  if (!skipRefresh) refreshSystemLogsDashboard();
}

function getSyslogFiltersFromUi() {
  if (!syslogUiRefs.modal) return { from: '', to: '', shift: 'all', cc_id: 'all', role: 'all' };
  const fromRaw = syslogUiRefs.modal.querySelector('[data-syslog="fromDate"]')?.value || '';
  const toRaw = syslogUiRefs.modal.querySelector('[data-syslog="toDate"]')?.value || '';
  return {
    from: syslogThaiDateToIso(fromRaw),
    to: syslogThaiDateToIso(toRaw),
    shift: syslogUiRefs.modal.querySelector('[data-syslog="shiftFilter"]')?.value || 'all',
    cc_id: syslogUiRefs.modal.querySelector('[data-syslog="ccFilter"]')?.value || 'all',
    role: syslogUiRefs.modal.querySelector('[data-syslog="roleFilter"]')?.value || 'all'
  };
}

function switchSystemLogsTab(tabId) {
  syslogUiRefs.activeTab = tabId || 'overview';
  if (syslogUiRefs.modal) {
    syslogUiRefs.modal.querySelectorAll('[data-syslog-tab]').forEach(btn => {
      const active = btn.getAttribute('data-syslog-tab') === syslogUiRefs.activeTab;
      btn.className = active
        ? 'px-3 py-2 rounded-t-lg border border-b-0 bg-white text-medical-700 border-slate-200 cursor-pointer'
        : 'px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900 cursor-pointer';
    });
  }
  renderSystemLogsActiveTab();
}

function openSystemLogsAdminModal() {
  if (typeof currentUserRole !== 'undefined' && currentUserRole !== 'admin') {
    if (typeof showToast === 'function') showToast('🔒 เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเปิด System Logs ได้');
    return;
  }
  ensureSystemLogsUiMounted();
  if (syslogUiRefs.modal) syslogUiRefs.modal.classList.remove('hidden');
  syslogUiRefs.offset = 0;
  refreshSystemLogsDashboard();
}

function closeSystemLogsAdminModal() {
  if (syslogUiRefs.modal) syslogUiRefs.modal.classList.add('hidden');
}

async function refreshSystemLogsDashboard() {
  if (!syslogUiRefs.modal) return;
  const filters = getSyslogFiltersFromUi();
  const bodyEl = syslogUiRefs.modal.querySelector('[data-syslog="body"]');
  if (bodyEl) bodyEl.innerHTML = '<div class="py-10 text-center text-slate-500">⏳ กำลังโหลดข้อมูล System Logs...</div>';

  if (isServerLoggingActive() && window.ErStorageAdapter) {
    try {
      const [sumRes, rawRes] = await Promise.all([
        window.ErStorageAdapter.fetchSystemLogsSummary(filters),
        window.ErStorageAdapter.fetchSystemLogs({ ...filters, limit: syslogUiRefs.limit, offset: syslogUiRefs.offset })
      ]);
      syslogUiRefs.lastSummary = sumRes?.summary || computeLocalSystemLogsSummary([]);
      syslogUiRefs.lastLogs = Array.isArray(rawRes?.logs) ? rawRes.logs : [];
      syslogUiRefs.totalRawCount = Number(rawRes?.total || syslogUiRefs.lastLogs.length);
      if (sumRes?.retentionDays !== undefined) {
        syslogUiRefs.retentionDays = Number(sumRes.retentionDays);
        const badge = syslogUiRefs.modal.querySelector('[data-syslog="retentionBadge"]');
        if (badge) badge.textContent = syslogUiRefs.retentionDays > 0 ? `Retention: ${syslogUiRefs.retentionDays} วัน` : 'Retention: เก็บถาวร';
      }
      renderSystemLogsActiveTab();
      return;
    } catch (err) {
      if (bodyEl) bodyEl.innerHTML = `<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">⚠️ โหลดข้อมูล System Logs ไม่สำเร็จ: ${syslogEscapeHtml(err.message)}</div>`;
      return;
    }
  }

  const allLocal = loadSystemLogsLocal();
  const filtered = filterSystemLogsArray(allLocal, filters);
  syslogUiRefs.lastSummary = computeLocalSystemLogsSummary(filtered);
  syslogUiRefs.totalRawCount = filtered.length;
  syslogUiRefs.lastLogs = filtered.slice(syslogUiRefs.offset, syslogUiRefs.offset + syslogUiRefs.limit);
  renderSystemLogsActiveTab();
}

function syslogPageLogs(delta) {
  const nextOff = Math.max(0, syslogUiRefs.offset + delta * syslogUiRefs.limit);
  if (nextOff >= syslogUiRefs.totalRawCount && delta > 0) return;
  syslogUiRefs.offset = nextOff;
  refreshSystemLogsDashboard();
}

function renderSystemLogsActiveTab() {
  const bodyEl = syslogUiRefs.modal?.querySelector('[data-syslog="body"]');
  if (!bodyEl) return;
  const s = syslogUiRefs.lastSummary || computeLocalSystemLogsSummary([]);
  const t = s.totals || {};

  if (syslogUiRefs.activeTab === 'overview') {
    const kpis = [
      { label: 'เซสชันผู้ป่วย (คนไข้)', val: t.patientSessions || 0, sub: `เข้าถึงรวม ${t.totalEvents || 0} เหตุการณ์`, color: 'sky' },
      { label: 'เซสชันแพทย์ / Admin', val: `${t.doctorSessions || 0} / ${t.adminSessions || 0}`, sub: `เข้าสู่ระบบสำเร็จ ${t.staffLoginsSuccess || 0} (พลาด ${t.staffLoginsFailed || 0})`, color: 'indigo' },
      { label: 'ส่งประวัติสำเร็จ', val: t.intakesSubmitted || 0, sub: `เฉลี่ย ${t.avgIntakeDurationSec || 0} วินาที/เคส`, color: 'emerald' },
      { label: 'เคสพบ Red Flag', val: `${t.redFlagCases || 0} (${t.redFlagRatePct || 0}%)`, sub: `จากที่ส่งประวัติทั้งหมด ${t.intakesSubmitted || 0}`, color: 'amber' },
      { label: 'ยกเลิกก่อนส่ง (Drop-off)', val: `${t.intakesAbandoned || 0} (${t.dropoffRatePct || 0}%)`, sub: `เริ่มกรอก ${t.intakesStarted || 0} ครั้ง`, color: 'rose' },
      { label: 'AI Consultant & Guided Edit', val: `${t.aiSuccessRatePct || 0}%`, sub: `AI ${t.aiSucceeded || 0}/${t.aiTotal || 0} (${t.aiAvgLatencyMs || 0}ms) | Guided Edit ${t.guidedEditsSaved || 0}`, color: 'violet' }
    ];
    bodyEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${kpis.map(k => `<div class="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div class="text-[11px] font-semibold text-slate-500">${syslogEscapeHtml(k.label)}</div>
          <div class="text-xl font-bold text-slate-900 mt-1">${syslogEscapeHtml(String(k.val))}</div>
          <div class="text-[11px] text-slate-500 mt-1">${syslogEscapeHtml(k.sub)}</div>
        </div>`).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">สรุปสถิติรายเวร (${SYSTEM_LOG_TIMEZONE})</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
                <tr><th class="px-3 py-2">เวร</th><th class="px-3 py-2 text-right">ผู้ป่วย</th><th class="px-3 py-2 text-right">แพทย์</th><th class="px-3 py-2 text-right">ส่งประวัติ</th><th class="px-3 py-2 text-right">Red Flag</th><th class="px-3 py-2 text-right">AI</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${(s.byShift || []).map(sh => `<tr>
                  <td class="px-3 py-2 font-semibold text-slate-800">${syslogEscapeHtml(sh.labelTh)}</td>
                  <td class="px-3 py-2 text-right">${sh.patientSessions}</td>
                  <td class="px-3 py-2 text-right">${sh.doctorSessions}</td>
                  <td class="px-3 py-2 text-right font-semibold">${sh.intakesSubmitted}</td>
                  <td class="px-3 py-2 text-right">${sh.redFlagCases}</td>
                  <td class="px-3 py-2 text-right">${sh.aiTotal}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">การกระจายตัวตามระดับความเร่งด่วน (ESI 1–5)</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
                <tr><th class="px-3 py-2">ระดับ ESI</th><th class="px-3 py-2 text-right">จำนวนเคส</th><th class="px-3 py-2 text-right">สัดส่วน</th><th class="px-3 py-2 text-right">พบ Red Flag</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${(s.byEsi || []).map(e => `<tr>
                  <td class="px-3 py-2 font-semibold text-slate-800">${syslogEscapeHtml(e.labelTh)}</td>
                  <td class="px-3 py-2 text-right font-semibold">${e.count}</td>
                  <td class="px-3 py-2 text-right">${e.pct}%</td>
                  <td class="px-3 py-2 text-right">${e.redFlagCases}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (syslogUiRefs.activeTab === 'cc_redflags') {
    const ccList = s.byCc || [];
    bodyEl.innerHTML = `
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">รายงาน Red Flags และ Drop-off แยกรายกลุ่มอาการ (${ccList.length} อาการนำที่มีบันทึก)</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
              <tr>
                <th class="px-3 py-2">กลุ่มอาการ (CC)</th>
                <th class="px-3 py-2 text-right">เริ่มกรอก</th>
                <th class="px-3 py-2 text-right">ส่งสำเร็จ</th>
                <th class="px-3 py-2 text-right">Drop-off (%)</th>
                <th class="px-3 py-2 text-right">เวลาเฉลี่ย</th>
                <th class="px-3 py-2 text-right">พบ Red Flag (%)</th>
                <th class="px-3 py-2">Top Red Flags</th>
                <th class="px-3 py-2 text-right">AI</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${ccList.length === 0 ? '<tr><td colspan="8" class="px-4 py-8 text-center text-slate-400">ยังไม่มีข้อมูลในช่วงเวลาที่เลือก</td></tr>' : ccList.map(c => `<tr>
                <td class="px-3 py-2 font-semibold text-slate-800">${syslogEscapeHtml(c.cc_title)} <span class="text-[10px] font-mono text-slate-400">(${syslogEscapeHtml(c.cc_id)})</span></td>
                <td class="px-3 py-2 text-right">${c.intakesStarted}</td>
                <td class="px-3 py-2 text-right font-semibold">${c.intakesSubmitted}</td>
                <td class="px-3 py-2 text-right">${c.intakesAbandoned} (${c.dropoffRatePct}%)</td>
                <td class="px-3 py-2 text-right">${c.avgDurationSec} วิ</td>
                <td class="px-3 py-2 text-right font-semibold">${c.redFlagCases} (${c.redFlagRatePct}%)</td>
                <td class="px-3 py-2 text-[11px] font-mono text-slate-600">${c.topRedFlags.length ? c.topRedFlags.map(r => `${syslogEscapeHtml(r.key)} (${r.count})`).join(', ') : '-'}</td>
                <td class="px-3 py-2 text-right">${c.aiCalls}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    return;
  }

  if (syslogUiRefs.activeTab === 'guided_ai') {
    const ge = s.guidedEdit || {};
    const ai = s.aiReliability || {};
    bodyEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">เริ่ม Guided Edit</div><div class="text-lg font-bold text-slate-900">${ge.started || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">บันทึก Guided Edit</div><div class="text-lg font-bold text-slate-900">${ge.saved || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">แพทย์เปลี่ยน CC</div><div class="text-lg font-bold text-slate-900">${ge.ccChanges || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">แพทย์ซักใหม่</div><div class="text-lg font-bold text-slate-900">${ge.doctorGuidedNewIntakes || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">ปิดเคสสำเร็จ</div><div class="text-lg font-bold text-slate-900">${ge.casesCompleted || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">เปิดเคสซ้ำ</div><div class="text-lg font-bold text-slate-900">${ge.casesReopened || 0}</div></div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">AI เรียกทั้งหมด</div><div class="text-lg font-bold text-slate-900">${ai.total || 0}</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">AI สำเร็จ (Success Rate)</div><div class="text-lg font-bold text-emerald-700">${ai.succeeded || 0} (${ai.successRatePct || 0}%)</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">สลับโมเดลสำรอง (Fallback)</div><div class="text-lg font-bold text-amber-700">${ai.fallbackCount || 0} (${ai.fallbackRatePct || 0}%)</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">Latency เฉลี่ย</div><div class="text-lg font-bold text-slate-900">${ai.avgLatencyMs || 0} ms</div></div>
        <div class="p-3 rounded-xl bg-white border border-slate-200"><div class="text-[10px] text-slate-500">P95 Latency</div><div class="text-lg font-bold text-slate-900">${ai.p95LatencyMs || 0} ms</div></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">ความเสถียรแยกรุ่นโมเดล AI (By Model)</div>
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
              <tr><th class="px-3 py-2">Model</th><th class="px-3 py-2 text-right">รวม</th><th class="px-3 py-2 text-right">สำเร็จ</th><th class="px-3 py-2 text-right">ล้มเหลว</th><th class="px-3 py-2 text-right">Fallback</th><th class="px-3 py-2 text-right">Avg (ms)</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${(ai.byModel || []).length === 0 ? '<tr><td colspan="6" class="px-4 py-6 text-center text-slate-400">ยังไม่มีประวัติเรียกใช้ AI</td></tr>' : ai.byModel.map(m => `<tr>
                <td class="px-3 py-2 font-mono font-semibold text-slate-800">${syslogEscapeHtml(m.model)}</td>
                <td class="px-3 py-2 text-right">${m.total}</td>
                <td class="px-3 py-2 text-right text-emerald-700 font-semibold">${m.succeeded}</td>
                <td class="px-3 py-2 text-right text-rose-700">${m.failed}</td>
                <td class="px-3 py-2 text-right">${m.fallbackCount}</td>
                <td class="px-3 py-2 text-right">${m.avgLatencyMs}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">สรุป Error Code ของ AI (Reliability Errors)</div>
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
              <tr><th class="px-3 py-2">Error Code</th><th class="px-3 py-2 text-right">จำนวนครั้ง</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${(ai.byError || []).length === 0 ? '<tr><td colspan="2" class="px-4 py-6 text-center text-slate-400">ไม่พบ Error จาก AI</td></tr>' : ai.byError.map(er => `<tr>
                <td class="px-3 py-2 font-mono text-rose-700 font-semibold">${syslogEscapeHtml(er.errorCode)}</td>
                <td class="px-3 py-2 text-right font-semibold">${er.count}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    return;
  }

  const rawRows = syslogUiRefs.lastLogs || [];
  bodyEl.innerHTML = `
    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
        <span class="font-bold text-slate-800">บันทึกเหตุการณ์ดิบ (ทั้งหมด ${syslogUiRefs.totalRawCount} รายการ — แสดง ${rawRows.length} รายการ)</span>
        <div class="flex items-center space-x-2">
          <button type="button" onclick="syslogPageLogs(-1)" class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer">◀ ก่อนหน้า</button>
          <span class="text-[11px] text-slate-600">Offset ${syslogUiRefs.offset}</span>
          <button type="button" onclick="syslogPageLogs(1)" class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer">ถัดไป ▶</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 text-[11px] text-slate-600 border-b border-slate-200">
            <tr>
              <th class="px-3 py-2">วัน-เวลา</th><th class="px-3 py-2">เวร</th><th class="px-3 py-2">บทบาท</th><th class="px-3 py-2">เหตุการณ์</th>
              <th class="px-3 py-2">กลุ่มอาการ</th><th class="px-3 py-2 text-right">ESI</th><th class="px-3 py-2 text-right">RF</th>
              <th class="px-3 py-2 text-right">เวลา/Latency</th><th class="px-3 py-2">AI Model / Error</th><th class="px-3 py-2">อุปกรณ์</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-[11px]">
            ${rawRows.length === 0 ? '<tr><td colspan="10" class="px-4 py-8 text-center text-slate-400">ไม่พบรายการ Log</td></tr>' : rawRows.map(r => `<tr>
              <td class="px-3 py-2 whitespace-nowrap font-mono">${syslogEscapeHtml(syslogFormatDateTime24h(r.created_at))}</td>
              <td class="px-3 py-2 whitespace-nowrap">${syslogEscapeHtml(r.shift_code)}</td>
              <td class="px-3 py-2 whitespace-nowrap">${syslogEscapeHtml(SYSLOG_ROLE_LABELS[r.role] || r.role)}</td>
              <td class="px-3 py-2">${syslogEscapeHtml(SYSLOG_EVENT_LABELS[r.event_type] || r.event_type)}</td>
              <td class="px-3 py-2">${syslogEscapeHtml(r.cc_title || r.cc_id)}</td>
              <td class="px-3 py-2 text-right">${r.esi_level ?? '-'}</td>
              <td class="px-3 py-2 text-right">${r.red_flags_count || 0}</td>
              <td class="px-3 py-2 text-right font-mono">${r.latency_ms !== null && r.latency_ms !== undefined ? `${r.latency_ms}ms` : (r.duration_sec !== null && r.duration_sec !== undefined ? `${r.duration_sec}s` : '-')}</td>
              <td class="px-3 py-2 font-mono">${syslogEscapeHtml(r.error_code ? `${r.ai_model || ''} [${r.error_code}]` : (r.ai_model || '-'))}</td>
              <td class="px-3 py-2">${syslogEscapeHtml(r.device_type || '-')}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function buildLocalSystemLogsCsv(type, data) {
  const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""')}"`;
  const lines = [];
  if (type === 'summary') {
    const t = data.totals || {};
    lines.push(['หมวดสรุป', 'รายการ', 'ค่า', 'รายละเอียด'].map(esc).join(','));
    lines.push(['ภาพรวม', 'เซสชันผู้ป่วย', t.patientSessions || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวม', 'เซสชันแพทย์', t.doctorSessions || 0, ''].map(esc).join(','));
    lines.push(['ภาพรวม', 'ส่งประวัติสำเร็จ', t.intakesSubmitted || 0, `Drop-off ${t.dropoffRatePct || 0}%`].map(esc).join(','));
    lines.push(['ภาพรวม', 'พบ Red Flag', t.redFlagCases || 0, `${t.redFlagRatePct || 0}%`].map(esc).join(','));
    (data.byCc || []).forEach(c => lines.push(['ราย CC', `${c.cc_id} (${c.cc_title})`, c.intakesSubmitted, `RF ${c.redFlagCases} (${c.redFlagRatePct}%) | Drop-off ${c.dropoffRatePct}%`].map(esc).join(',')));
    return '\uFEFF' + lines.join('\r\n');
  }
  lines.push(['วัน-เวลา', 'เวร', 'Role', 'Event', 'CC ID', 'ESI', 'Red Flags', 'Duration(s)', 'Latency(ms)', 'Model', 'Error'].map(esc).join(','));
  (Array.isArray(data) ? data : []).forEach(r => lines.push([
    syslogFormatDateTime24h(r.created_at), r.shift_code, r.role, r.event_type, r.cc_id,
    r.esi_level ?? '', r.red_flags_count ?? 0, r.duration_sec ?? '', r.latency_ms ?? '', r.ai_model || '', r.error_code || ''
  ].map(esc).join(',')));
  return '\uFEFF' + lines.join('\r\n');
}

async function exportSystemLogsFile(type = 'summary', format = 'csv') {
  if (typeof currentUserRole !== 'undefined' && currentUserRole !== 'admin') return;
  const filters = getSyslogFiltersFromUi();
  let contentStr = '';
  let mime = 'text/csv;charset=utf-8;';
  let ext = 'csv';

  if (format === 'json') {
    mime = 'application/json;charset=utf-8;';
    ext = 'json';
    contentStr = JSON.stringify({
      generatedAt: new Date().toISOString(),
      filters,
      summary: syslogUiRefs.lastSummary,
      logs: syslogUiRefs.lastLogs
    }, null, 2);
  } else if (isServerLoggingActive() && window.ErStorageAdapter) {
    contentStr = await window.ErStorageAdapter.exportSystemLogsCsv({ ...filters, type });
  } else {
    const filtered = filterSystemLogsArray(loadSystemLogsLocal(), filters);
    contentStr = buildLocalSystemLogsCsv(type, type === 'summary' ? computeLocalSystemLogsSummary(filtered) : filtered);
  }

  if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
    const blob = new Blob([contentStr], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `er_system_logs_${type}_${new Date().toISOString().slice(0, 10)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

function syncSystemLogsDockVisibility() {
  if (typeof document === 'undefined') return;
  const view = typeof currentView !== 'undefined' ? currentView : '';
  const role = typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor';
  const showAdmin = view === 'doctor' && role === 'admin';
  if (view === 'doctor' && role !== 'patient') ensureSystemLogsUiMounted();
  if (syslogUiRefs.dockAdminBtn) {
    syslogUiRefs.dockAdminBtn.classList.toggle('hidden', !showAdmin);
  }
}

(function wireSystemLogsModule() {
  const globalObj = typeof window !== 'undefined' ? window : globalThis;
  Object.assign(globalObj, {
    SYSTEM_LOG_STORAGE_KEY,
    getSystemLogSessionId,
    detectSystemLogDeviceType,
    syslogClassifyDateAndShift,
    loadSystemLogsLocal,
    saveSystemLogLocal,
    recordSystemLogEvent,
    computeLocalSystemLogsSummary,
    attachSystemLogTelemetryToPatientPayload,
    ensureSystemLogsUiMounted,
    openSystemLogsAdminModal,
    closeSystemLogsAdminModal,
    refreshSystemLogsDashboard,
    switchSystemLogsTab,
    applySyslogDatePreset,
    syslogPageLogs,
    exportSystemLogsFile,
    syncSystemLogsDockVisibility
  });

  if (typeof document === 'undefined') return;

  const _origNav = typeof navigateTo === 'function' ? navigateTo : null;
  const _origRole = typeof updateRoleUiState === 'function' ? updateRoleUiState : null;
  const _origSelectCc = typeof selectChiefComplaint === 'function' ? selectChiefComplaint : null;
  const _origEditPt = typeof startEditPatientHistory === 'function' ? startEditPatientHistory : null;
  const _origChangeCc = typeof startChangePatientCc === 'function' ? startChangePatientCc : null;
  const _origDocNew = typeof startDoctorGuidedNewIntake === 'function' ? startDoctorGuidedNewIntake : null;
  const _origSubmit = typeof handlePatientSubmit === 'function' ? handlePatientSubmit : null;
  const _origSwitchPed = typeof switchBetweenAdultAndPediatricCc === 'function' ? switchBetweenAdultAndPediatricCc : null;
  const _origStaffLogin = typeof handleStaffLoginSubmit === 'function' ? handleStaffLoginSubmit : null;
  const _origQuickLogin = typeof quickStaffLogin === 'function' ? quickStaffLogin : null;
  const _origSaveFb = typeof saveFeedbackRecord === 'function' ? saveFeedbackRecord : null;
  const _origRunAi = typeof runDirectAiConsultation === 'function' ? runDirectAiConsultation : null;

  if (_origNav) {
    navigateTo = function (view) {
      const res = _origNav(view);
      emitSessionEnteredIfNeeded();
      syncSystemLogsDockVisibility();
      return res;
    };
  }

  if (_origRole) {
    updateRoleUiState = function () {
      const res = _origRole();
      emitSessionEnteredIfNeeded();
      syncSystemLogsDockVisibility();
      return res;
    };
  }

  if (_origSelectCc) {
    selectChiefComplaint = function (id, isActive) {
      if (isActive && _syslogActiveIntakeSession && !_syslogActiveIntakeSession.submitted && _syslogActiveIntakeSession.ccId !== id) {
        flushAbandonedIntakeIfAny('switched_cc');
      }
      const res = _origSelectCc(id, isActive);
      if (isActive) {
        const info = resolveSyslogCcInfo(id);
        const role = typeof currentUserRole !== 'undefined' ? currentUserRole : 'patient';
        if (_syslogPendingCcChange && _syslogPendingCcChange.fromCc !== info.cc_id) {
          recordSystemLogEvent({
            role,
            session_id: getSystemLogSessionId(),
            encounter_id: _syslogPendingCcChange.patientId,
            event_type: 'cc_changed_by_doctor',
            cc_id: info.cc_id,
            cc_title: info.cc_title,
            meta: { from_cc: _syslogPendingCcChange.fromCc, to_cc: info.cc_id }
          });
          _syslogPendingCcChange = null;
        }
        _syslogActiveIntakeSession = {
          ccId: info.cc_id,
          ccTitle: info.cc_title,
          startedAtMs: Date.now(),
          role,
          entrySource: detectSystemLogEntrySource(role),
          isGuidedEdit: Boolean(typeof editingPatientId !== 'undefined' && editingPatientId),
          encounterId: (typeof editingPatientId !== 'undefined' && editingPatientId) ? editingPatientId : '',
          submitted: false
        };
        recordSystemLogEvent({
          role,
          session_id: getSystemLogSessionId(),
          encounter_id: _syslogActiveIntakeSession.encounterId,
          event_type: 'intake_started',
          cc_id: info.cc_id,
          cc_title: info.cc_title,
          entry_source: _syslogActiveIntakeSession.entrySource
        });
      }
      return res;
    };
  }

  if (_origEditPt) {
    startEditPatientHistory = function (patientId) {
      const res = _origEditPt(patientId);
      const targetId = typeof editingPatientId !== 'undefined' && editingPatientId ? editingPatientId : patientId;
      const pt = (typeof patientDatabase !== 'undefined' && Array.isArray(patientDatabase))
        ? patientDatabase.find(p => p.id === targetId)
        : null;
      if (pt) {
        const info = resolveSyslogCcInfo(pt.chief_complaint);
        const role = typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor';
        _syslogActiveIntakeSession = {
          ccId: info.cc_id,
          ccTitle: pt.chief_complaint_title || info.cc_title,
          startedAtMs: Date.now(),
          role,
          entrySource: 'guided_doctor',
          isGuidedEdit: true,
          encounterId: pt.id,
          submitted: false
        };
        recordSystemLogEvent({
          role,
          session_id: getSystemLogSessionId(),
          encounter_id: pt.id,
          event_type: 'guided_edit_started',
          cc_id: info.cc_id,
          cc_title: _syslogActiveIntakeSession.ccTitle,
          entry_source: 'guided_doctor'
        });
      }
      return res;
    };
  }

  if (_origChangeCc) {
    startChangePatientCc = function (patientId) {
      const targetId = patientId || (typeof lastSubmittedPatientId !== 'undefined' ? lastSubmittedPatientId : null) || (typeof activePatientId !== 'undefined' ? activePatientId : null);
      const pt = (typeof patientDatabase !== 'undefined' && Array.isArray(patientDatabase)) ? patientDatabase.find(p => p.id === targetId) : null;
      if (pt) _syslogPendingCcChange = { patientId: pt.id, fromCc: pt.chief_complaint || '' };
      return _origChangeCc(patientId);
    };
  }

  if (_origDocNew) {
    startDoctorGuidedNewIntake = function () {
      _syslogPendingCcChange = null;
      recordSystemLogEvent({
        role: typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor',
        session_id: getSystemLogSessionId(),
        event_type: 'doctor_guided_new_intake',
        cc_id: 'system_general',
        entry_source: 'guided_doctor'
      });
      return _origDocNew();
    };
  }

  if (_origSwitchPed) {
    switchBetweenAdultAndPediatricCc = function () {
      const fromCc = typeof currentPatientFormCC !== 'undefined' ? currentPatientFormCC : '';
      const res = _origSwitchPed();
      const toCc = typeof currentPatientFormCC !== 'undefined' ? currentPatientFormCC : '';
      if (fromCc && toCc && fromCc !== toCc) {
        const info = resolveSyslogCcInfo(toCc);
        recordSystemLogEvent({
          role: typeof currentUserRole !== 'undefined' ? currentUserRole : 'patient',
          session_id: getSystemLogSessionId(),
          event_type: 'adult_to_pediatric_redirect',
          cc_id: info.cc_id,
          cc_title: info.cc_title,
          meta: { from_cc: fromCc, to_cc: toCc, is_pediatric: Boolean(typeof isPediatricCc === 'function' && isPediatricCc(toCc)) }
        });
      }
      return res;
    };
  }

  if (_origStaffLogin) {
    handleStaffLoginSubmit = function (e) {
      const beforeAuth = Boolean(typeof isStaffAuthenticated !== 'undefined' && isStaffAuthenticated);
      const res = _origStaffLogin(e);
      const afterAuth = Boolean(typeof isStaffAuthenticated !== 'undefined' && isStaffAuthenticated);
      const afterRole = typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor';
      recordSystemLogEvent({
        role: afterAuth ? afterRole : 'doctor',
        session_id: getSystemLogSessionId(),
        event_type: (!beforeAuth && afterAuth) || afterAuth ? 'staff_login_success' : 'staff_login_failed',
        cc_id: 'system_general',
        status: afterAuth ? 'ok' : 'error'
      });
      syncSystemLogsDockVisibility();
      return res;
    };
  }

  if (_origQuickLogin) {
    quickStaffLogin = function (role) {
      const res = _origQuickLogin(role);
      recordSystemLogEvent({
        role: role || 'doctor',
        session_id: getSystemLogSessionId(),
        event_type: 'staff_login_success',
        cc_id: 'system_general'
      });
      syncSystemLogsDockVisibility();
      return res;
    };
  }

  if (_origSubmit) {
    handlePatientSubmit = function (e) {
      const roleBefore = typeof currentUserRole !== 'undefined' ? currentUserRole : 'patient';
      const isEditBefore = Boolean(typeof editingPatientId !== 'undefined' && editingPatientId);
      const prevSubId = typeof lastSubmittedPatientId !== 'undefined' ? lastSubmittedPatientId : null;
      const ptList = (typeof patientDatabase !== 'undefined' && Array.isArray(patientDatabase)) ? patientDatabase : [];
      const prevTs = prevSubId ? (ptList.find(p => p.id === prevSubId)?.timestamp || '') : '';
      const durSec = _syslogActiveIntakeSession ? Math.max(0, Math.round((Date.now() - _syslogActiveIntakeSession.startedAtMs) / 1000)) : null;

      if (isServerLoggingActive() && _syslogActiveIntakeSession) {
        const provisionalEvent = isEditBefore ? 'guided_edit_saved' : 'intake_submitted';
        _syslogNextTelemetryMeta = {
          patientId: (typeof editingPatientId !== 'undefined' && editingPatientId) ? editingPatientId : '',
          eventType: provisionalEvent,
          durationSec: durSec,
          sessionId: getSystemLogSessionId(),
          role: roleBefore,
          deviceType: detectSystemLogDeviceType(),
          entrySource: isEditBefore ? 'guided_doctor' : detectSystemLogEntrySource(roleBefore)
        };
      }

      const res = _origSubmit(e);
      _syslogNextTelemetryMeta = null;

      const afterSubId = typeof lastSubmittedPatientId !== 'undefined' ? lastSubmittedPatientId : null;
      const afterPt = afterSubId ? ptList.find(p => p.id === afterSubId) : null;
      const actuallySubmitted = Boolean(afterPt && (afterSubId !== prevSubId || (afterPt.timestamp && afterPt.timestamp !== prevTs) || isEditBefore));
      if (actuallySubmitted) {
        if (_syslogActiveIntakeSession) _syslogActiveIntakeSession.submitted = true;
        const evType = isEditBefore ? 'guided_edit_saved' : 'intake_submitted';
        const info = resolveSyslogCcInfo(afterPt.chief_complaint);
        const rfKeys = Array.isArray(afterPt.redFlags) ? afterPt.redFlags.map(rf => rf && rf.key).filter(Boolean) : [];
        if (_syslogNextTelemetryMeta) _syslogNextTelemetryMeta.patientId = afterPt.id;
        recordSystemLogEvent({
          role: roleBefore,
          session_id: getSystemLogSessionId(),
          encounter_id: afterPt.id,
          event_type: evType,
          cc_id: info.cc_id,
          cc_title: afterPt.chief_complaint_title || info.cc_title,
          esi_level: afterPt.esi_level ?? null,
          red_flags_count: rfKeys.length,
          red_flag_keys: rfKeys,
          duration_sec: durSec,
          entry_source: isEditBefore ? 'guided_doctor' : detectSystemLogEntrySource(roleBefore)
        }, { serverAuthoritative: true });
        _syslogActiveIntakeSession = null;
      }
      return res;
    };
  }

  if (_origSaveFb) {
    saveFeedbackRecord = function (record) {
      const saved = _origSaveFb(record);
      if (saved) {
        recordSystemLogEvent({
          role: saved.source_role || 'doctor',
          session_id: getSystemLogSessionId(),
          event_type: 'feedback_submitted',
          cc_id: saved.cc_id || 'system_general',
          cc_title: saved.cc_title || '',
          meta: { category: saved.category || 'suggestion', source_screen: saved.source_screen || 'doctor_report' }
        }, { serverAuthoritative: true });
      }
      return saved;
    };
  }

  if (_origRunAi) {
    runDirectAiConsultation = async function () {
      const wasServer = isServerLoggingActive();
      const startMs = Date.now();
      const pt = (typeof patientDatabase !== 'undefined' && Array.isArray(patientDatabase))
        ? patientDatabase.find(p => p.id === (typeof activePatientId !== 'undefined' ? activePatientId : null))
        : null;
      const prevAiTs = pt?.aiConsultResult?.timestamp || '';
      try {
        const res = await _origRunAi.apply(this, arguments);
        if (!wasServer && pt) {
          const afterAiTs = pt.aiConsultResult?.timestamp || '';
          const succeeded = Boolean(afterAiTs && afterAiTs !== prevAiTs && pt.aiConsultResult?.rawText);
          recordSystemLogEvent({
            role: typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor',
            session_id: getSystemLogSessionId(),
            encounter_id: pt.id,
            event_type: succeeded ? 'ai_consult_succeeded' : 'ai_consult_failed',
            cc_id: pt.chief_complaint || 'system_general',
            cc_title: pt.chief_complaint_title || '',
            latency_ms: Date.now() - startMs,
            ai_model: pt.aiConsultResult?.model || 'gemini-3.8-flash',
            ai_attempt_count: pt.aiConsultResult?.attemptCount || 1,
            status: succeeded ? 'ok' : 'error',
            error_code: succeeded ? null : 'CLIENT_AI_ERROR',
            meta: succeeded ? { fallback_used: (pt.aiConsultResult?.attemptCount || 1) > 1 } : {}
          }, { serverAuthoritative: false });
        }
        return res;
      } catch (err) {
        if (!wasServer && pt) {
          recordSystemLogEvent({
            role: typeof currentUserRole !== 'undefined' ? currentUserRole : 'doctor',
            session_id: getSystemLogSessionId(),
            encounter_id: pt.id,
            event_type: 'ai_consult_failed',
            cc_id: pt.chief_complaint || 'system_general',
            cc_title: pt.chief_complaint_title || '',
            latency_ms: Date.now() - startMs,
            status: 'error',
            error_code: err?.code || 'CLIENT_AI_ERROR'
          }, { serverAuthoritative: false });
        }
        throw err;
      }
    };
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', () => flushAbandonedIntakeIfAny('tab_closed', true));
  }
  emitSessionEnteredIfNeeded();
  syncSystemLogsDockVisibility();
})();
