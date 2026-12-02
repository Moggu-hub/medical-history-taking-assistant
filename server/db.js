// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// ============================================================================
// server/db.js — Dual-Engine Database Layer (SQLite built-in + PostgreSQL)
// Phase 1 (Zero-install SQLite / VPS) & Phase 2 (Hospital On-Premise PostgreSQL)
// ============================================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_APP_VERSION = 'v3.00';

const ALLOWED_SYSTEM_LOG_EVENTS = new Set([
  'session_entered',
  'staff_login_success',
  'staff_login_failed',
  'intake_started',
  'intake_submitted',
  'intake_abandoned',
  'adult_to_pediatric_redirect',
  'guided_edit_started',
  'guided_edit_saved',
  'cc_changed_by_doctor',
  'doctor_guided_new_intake',
  'case_completed',
  'case_reopened',
  'ai_consult_succeeded',
  'ai_consult_failed',
  'feedback_submitted'
]);

const ALLOWED_LOG_ROLES = new Set(['patient', 'doctor', 'admin', 'system']);
const ALLOWED_LOG_STATUSES = new Set(['ok', 'abandoned', 'error']);
const ALLOWED_LOG_DEVICES = new Set(['mobile', 'tablet', 'desktop', 'server', 'unknown']);
const ALLOWED_LOG_ENTRY_SOURCES = new Set(['qr', 'manual', 'guided_doctor', 'server_proxy', 'direct']);
const ALLOWED_LOG_META_KEYS = new Set([
  'from_cc', 'to_cc', 'fallback_used', 'is_pediatric',
  'reason', 'category', 'source_screen', 'age_bracket', 'note_format'
]);

function hashEncounterRef(rawId) {
  const s = (rawId !== undefined && rawId !== null) ? String(rawId).trim() : '';
  if (!s) return null;
  if (/^[a-f0-9]{12}$/i.test(s)) return s.toLowerCase();
  return crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
}

const SHIFT_FORMATTER_CACHE = new Map();

function getShiftDateTimeFormatter(timeZone = 'Asia/Bangkok') {
  const tz = String(timeZone || 'Asia/Bangkok').trim() || 'Asia/Bangkok';
  let fmt = SHIFT_FORMATTER_CACHE.get(tz);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      });
      SHIFT_FORMATTER_CACHE.set(tz, fmt);
    } catch (_) {
      return tz === 'Asia/Bangkok' ? null : getShiftDateTimeFormatter('Asia/Bangkok');
    }
  }
  return fmt;
}

function classifyLocalDateAndShift(isoOrDate, timeZone = 'Asia/Bangkok') {
  const parsed = isoOrDate ? new Date(isoOrDate) : new Date();
  const d = isNaN(parsed.getTime()) ? new Date() : parsed;
  const fmt = getShiftDateTimeFormatter(timeZone) || getShiftDateTimeFormatter('Asia/Bangkok');
  const parts = fmt.formatToParts(d);
  const getPart = t => parts.find(p => p.type === t)?.value || '00';
  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  const hourNum = Number(getPart('hour')) % 24;
  const minNum = Number(getPart('minute')) % 60;
  const totalMins = hourNum * 60 + minNum;

  // เวรเช้า 08:30-16:29 | เวรบ่าย 16:30-00:29 | เวรดึก 00:30-08:29
  let shiftCode = 'night';
  if (totalMins >= 510 && totalMins < 990) shiftCode = 'morning';
  else if (totalMins >= 990 || totalMins < 30) shiftCode = 'afternoon';

  return {
    localDate: `${year}-${month}-${day}`,
    shiftCode,
    hhmm: `${String(hourNum).padStart(2, '0')}:${String(minNum).padStart(2, '0')}`
  };
}

function sanitizeSystemLogPayload(input = {}, { timeZone = 'Asia/Bangkok' } = {}) {
  const src = (input && typeof input === 'object') ? input : {};
  const eventType = String(src.event_type || '').trim();
  if (!ALLOWED_SYSTEM_LOG_EVENTS.has(eventType)) {
    throw new Error('invalid system log event_type');
  }

  let createdAt = new Date().toISOString();
  if (src.created_at) {
    const parsedDate = new Date(src.created_at);
    if (!isNaN(parsedDate.getTime())) createdAt = parsedDate.toISOString();
  }
  const { localDate, shiftCode } = classifyLocalDateAndShift(createdAt, timeZone);

  const rawRole = String(src.role || 'system').trim().toLowerCase();
  const role = ALLOWED_LOG_ROLES.has(rawRole) ? rawRole : 'system';
  const rawStatus = String(src.status || 'ok').trim().toLowerCase();
  const status = ALLOWED_LOG_STATUSES.has(rawStatus) ? rawStatus : 'ok';
  const rawDev = String(src.device_type || 'unknown').trim().toLowerCase();
  const deviceType = ALLOWED_LOG_DEVICES.has(rawDev) ? rawDev : 'unknown';
  const rawEntry = String(src.entry_source || 'direct').trim().toLowerCase();
  const entrySource = ALLOWED_LOG_ENTRY_SOURCES.has(rawEntry) ? rawEntry : 'direct';

  const rfKeysSrc = Array.isArray(src.red_flag_keys)
    ? src.red_flag_keys
    : (Array.isArray(src.red_flag_keys_json) ? src.red_flag_keys_json : []);
  const rfKeys = rfKeysSrc
    .map(k => String(k || '').trim())
    .filter(k => /^[a-z0-9_.-]{1,64}$/i.test(k))
    .slice(0, 30);

  const rawEsi = src.esi_level !== undefined && src.esi_level !== null && src.esi_level !== '' ? Number(src.esi_level) : null;
  const esiLevel = (rawEsi !== null && Number.isInteger(rawEsi) && rawEsi >= 1 && rawEsi <= 5) ? rawEsi : null;

  const rawRfCount = src.red_flags_count !== undefined && src.red_flags_count !== null && src.red_flags_count !== ''
    ? Math.max(0, Math.floor(Number(src.red_flags_count) || 0))
    : rfKeys.length;

  const rawDur = src.duration_sec !== undefined && src.duration_sec !== null && src.duration_sec !== ''
    ? Math.floor(Number(src.duration_sec))
    : null;
  const durationSec = (rawDur !== null && Number.isFinite(rawDur) && rawDur >= 0 && rawDur <= 86400) ? rawDur : null;

  const rawLat = src.latency_ms !== undefined && src.latency_ms !== null && src.latency_ms !== ''
    ? Math.floor(Number(src.latency_ms))
    : null;
  const latencyMs = (rawLat !== null && Number.isFinite(rawLat) && rawLat >= 0 && rawLat <= 600000) ? rawLat : null;

  const rawAttempt = src.ai_attempt_count !== undefined && src.ai_attempt_count !== null && src.ai_attempt_count !== ''
    ? Math.floor(Number(src.ai_attempt_count))
    : null;
  const aiAttemptCount = (rawAttempt !== null && Number.isFinite(rawAttempt) && rawAttempt >= 1 && rawAttempt <= 20) ? rawAttempt : null;

  const metaInput = (src.meta && typeof src.meta === 'object' && !Array.isArray(src.meta))
    ? src.meta
    : ((src.meta_json && typeof src.meta_json === 'object' && !Array.isArray(src.meta_json)) ? src.meta_json : {});
  const safeMeta = {};
  for (const key of ALLOWED_LOG_META_KEYS) {
    if (metaInput[key] === undefined || metaInput[key] === null) continue;
    const v = metaInput[key];
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) safeMeta[key] = v;
    else if (typeof v === 'string') {
      const cleanStr = v.trim().slice(0, 80);
      if (cleanStr) safeMeta[key] = cleanStr;
    }
  }

  const aiModelRaw = src.ai_model !== undefined && src.ai_model !== null ? String(src.ai_model).trim().slice(0, 80) : '';
  const errCodeRaw = src.error_code !== undefined && src.error_code !== null ? String(src.error_code).trim().replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 64) : '';
  const encRef = src.encounter_ref ? hashEncounterRef(src.encounter_ref) : hashEncounterRef(src.encounter_id);

  return {
    id: String(src.id || `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`).slice(0, 64),
    created_at: createdAt,
    local_date: localDate,
    shift_code: shiftCode,
    app_version: String(src.app_version || DEFAULT_APP_VERSION).trim().slice(0, 24) || DEFAULT_APP_VERSION,
    role,
    session_id: String(src.session_id || '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64),
    encounter_ref: encRef,
    event_type: eventType,
    cc_id: String(src.cc_id || 'system_general').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64) || 'system_general',
    cc_title: String(src.cc_title || '').trim().slice(0, 120),
    esi_level: esiLevel,
    red_flags_count: rawRfCount,
    red_flag_keys: rfKeys,
    red_flag_keys_json: JSON.stringify(rfKeys),
    duration_sec: durationSec,
    latency_ms: latencyMs,
    ai_model: aiModelRaw || null,
    ai_attempt_count: aiAttemptCount,
    status,
    error_code: errCodeRaw || null,
    device_type: deviceType,
    entry_source: entrySource,
    meta: safeMeta,
    meta_json: JSON.stringify(safeMeta)
  };
}

function parseJsonSafe(raw, fallback) {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try { return JSON.parse(raw); } catch (_) { return fallback; }
}

function normalizeDbLogRow(row) {
  if (!row) return null;
  const red_flag_keys = parseJsonSafe(row.red_flag_keys_json, []);
  const meta = parseJsonSafe(row.meta_json, {});
  return {
    id: row.id,
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    local_date: row.local_date,
    shift_code: row.shift_code,
    app_version: row.app_version,
    role: row.role,
    session_id: row.session_id || '',
    encounter_ref: row.encounter_ref || null,
    event_type: row.event_type,
    cc_id: row.cc_id || 'system_general',
    cc_title: row.cc_title || '',
    esi_level: row.esi_level !== null && row.esi_level !== undefined ? Number(row.esi_level) : null,
    red_flags_count: Number(row.red_flags_count || 0),
    red_flag_keys: Array.isArray(red_flag_keys) ? red_flag_keys : [],
    duration_sec: row.duration_sec !== null && row.duration_sec !== undefined ? Number(row.duration_sec) : null,
    latency_ms: row.latency_ms !== null && row.latency_ms !== undefined ? Number(row.latency_ms) : null,
    ai_model: row.ai_model || null,
    ai_attempt_count: row.ai_attempt_count !== null && row.ai_attempt_count !== undefined ? Number(row.ai_attempt_count) : null,
    status: row.status || 'ok',
    error_code: row.error_code || null,
    device_type: row.device_type || 'unknown',
    entry_source: row.entry_source || 'direct',
    meta: (meta && typeof meta === 'object') ? meta : {}
  };
}

function resolveLogRfKeys(r) {
  if (Array.isArray(r.red_flag_keys)) return r.red_flag_keys;
  if (!r.red_flag_keys_json || r.red_flag_keys_json === '[]') return [];
  const parsed = parseJsonSafe(r.red_flag_keys_json, []);
  return Array.isArray(parsed) ? parsed : [];
}

function resolveLogMeta(r) {
  if (r.meta && typeof r.meta === 'object') return r.meta;
  if (!r.meta_json || r.meta_json === '{}') return {};
  const parsed = parseJsonSafe(r.meta_json, {});
  return (parsed && typeof parsed === 'object') ? parsed : {};
}

function computeSystemLogsSummary(rawRows = []) {
  const roleSessionSets = { patient: new Set(), doctor: new Set(), admin: new Set() };
  const shiftSessionSets = { morning: { p: new Set(), d: new Set() }, afternoon: { p: new Set(), d: new Set() }, night: { p: new Set(), d: new Set() } };
  const shiftMeta = {
    morning: { shiftCode: 'morning', labelTh: 'เวรเช้า (08:30–16:30)', totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 },
    afternoon: { shiftCode: 'afternoon', labelTh: 'เวรบ่าย (16:30–00:30)', totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 },
    night: { shiftCode: 'night', labelTh: 'เวรดึก (00:30–08:30)', totalEvents: 0, intakesSubmitted: 0, redFlagCases: 0, aiTotal: 0 }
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
    const id = ccId || 'system_general';
    if (!ccMap.has(id)) {
      ccMap.set(id, {
        cc_id: id,
        cc_title: ccTitle || id,
        intakesStarted: 0,
        intakesSubmitted: 0,
        intakesAbandoned: 0,
        redFlagCases: 0,
        guidedEditsSaved: 0,
        aiCalls: 0,
        durations: [],
        rfKeyCounts: new Map()
      });
    }
    const item = ccMap.get(id);
    if (ccTitle && (!item.cc_title || item.cc_title === item.cc_id)) item.cc_title = ccTitle;
    return item;
  };

  let totalEvents = 0, intakesStarted = 0, intakesSubmitted = 0, intakesAbandoned = 0, redFlagCases = 0;
  let guidedEditsStarted = 0, guidedEditsSaved = 0, ccChanges = 0, doctorGuidedNewIntakes = 0;
  let casesCompleted = 0, casesReopened = 0, staffLoginsSuccess = 0, staffLoginsFailed = 0;
  let feedbackCount = 0, adultToPedRedirects = 0;
  let aiTotal = 0, aiSucceeded = 0, aiFailed = 0, aiFallbackCount = 0;
  const intakeDurations = [], aiLatencies = [];
  const modelMap = new Map(), errMap = new Map(), aiRoleMap = new Map();

  for (const r of rawRows) {
    if (!r) continue;
    totalEvents++;
    const role = r.role || 'system';
    const sid = r.session_id || r.id;
    if (role === 'patient') roleSessionSets.patient.add(sid);
    else if (role === 'doctor') roleSessionSets.doctor.add(sid);
    else if (role === 'admin') roleSessionSets.admin.add(sid);

    const sh = shiftMeta[r.shift_code] || shiftMeta.morning;
    sh.totalEvents++;
    const shSets = shiftSessionSets[sh.shiftCode];
    if (role === 'patient') shSets.p.add(sid);
    else if (role === 'doctor') shSets.d.add(sid);

    const ccId = r.cc_id || 'system_general';
    const isCcScoped = ccId !== 'system_general';
    const ccBucket = isCcScoped ? ensureCc(ccId, r.cc_title || '') : null;

    switch (r.event_type) {
      case 'staff_login_success': staffLoginsSuccess++; break;
      case 'staff_login_failed': staffLoginsFailed++; break;
      case 'feedback_submitted': feedbackCount++; break;
      case 'adult_to_pediatric_redirect': adultToPedRedirects++; break;
      case 'doctor_guided_new_intake': doctorGuidedNewIntakes++; break;
      case 'cc_changed_by_doctor': ccChanges++; break;
      case 'guided_edit_started': guidedEditsStarted++; break;
      case 'case_completed': casesCompleted++; break;
      case 'case_reopened': casesReopened++; break;
      case 'intake_started':
        intakesStarted++;
        if (ccBucket) ccBucket.intakesStarted++;
        break;
      case 'intake_abandoned':
        intakesAbandoned++;
        if (ccBucket) ccBucket.intakesAbandoned++;
        break;
      case 'intake_submitted': {
        intakesSubmitted++;
        sh.intakesSubmitted++;
        const rfKeys = resolveLogRfKeys(r);
        const rfCount = Number(r.red_flags_count || 0);
        const hasRf = rfCount > 0 || rfKeys.length > 0;
        if (hasRf) { redFlagCases++; sh.redFlagCases++; }
        const dur = (r.duration_sec !== null && r.duration_sec !== undefined) ? Number(r.duration_sec) : null;
        if (dur !== null) intakeDurations.push(dur);
        const esi = (r.esi_level !== null && r.esi_level !== undefined) ? Number(r.esi_level) : null;
        const esiKey = (esi >= 1 && esi <= 5) ? esi : 0;
        const eb = esiMap.get(esiKey);
        eb.count++;
        if (hasRf) eb.redFlagCases++;
        if (ccBucket) {
          ccBucket.intakesSubmitted++;
          if (dur !== null) ccBucket.durations.push(dur);
          if (hasRf) ccBucket.redFlagCases++;
          for (let i = 0; i < rfKeys.length; i++) {
            const k = rfKeys[i];
            ccBucket.rfKeyCounts.set(k, (ccBucket.rfKeyCounts.get(k) || 0) + 1);
          }
        }
        break;
      }
      case 'guided_edit_saved': {
        guidedEditsSaved++;
        if (ccBucket) {
          ccBucket.guidedEditsSaved++;
          const rfKeys = resolveLogRfKeys(r);
          for (let i = 0; i < rfKeys.length; i++) {
            const k = rfKeys[i];
            ccBucket.rfKeyCounts.set(k, (ccBucket.rfKeyCounts.get(k) || 0) + 1);
          }
        }
        break;
      }
      case 'ai_consult_succeeded':
      case 'ai_consult_failed': {
        aiTotal++;
        sh.aiTotal++;
        const ok = r.event_type === 'ai_consult_succeeded';
        if (ok) aiSucceeded++; else aiFailed++;
        const attCount = (r.ai_attempt_count !== null && r.ai_attempt_count !== undefined) ? Number(r.ai_attempt_count) : null;
        const usedFallback = (attCount !== null && attCount > 1) || Boolean(resolveLogMeta(r).fallback_used);
        if (ok && usedFallback) aiFallbackCount++;
        const lat = (r.latency_ms !== null && r.latency_ms !== undefined) ? Number(r.latency_ms) : null;
        if (lat !== null) aiLatencies.push(lat);
        if (ccBucket) ccBucket.aiCalls++;
        aiRoleMap.set(role, (aiRoleMap.get(role) || 0) + 1);
        const mdl = r.ai_model || 'unspecified';
        if (!modelMap.has(mdl)) modelMap.set(mdl, { model: mdl, total: 0, succeeded: 0, failed: 0, fallbackCount: 0, latencies: [] });
        const mb = modelMap.get(mdl);
        mb.total++;
        if (ok) mb.succeeded++; else mb.failed++;
        if (ok && usedFallback) mb.fallbackCount++;
        if (lat !== null) mb.latencies.push(lat);
        if (!ok) {
          const ec = r.error_code || 'UNKNOWN_ERROR';
          errMap.set(ec, (errMap.get(ec) || 0) + 1);
        }
        break;
      }
    }
  }

  const dropDenom = Math.max(intakesStarted, intakesSubmitted + intakesAbandoned);
  const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const sortedLat = [...aiLatencies].sort((a, b) => a - b);
  const p95Lat = sortedLat.length ? sortedLat[Math.min(sortedLat.length - 1, Math.floor(sortedLat.length * 0.95))] : 0;

  const byShift = ['morning', 'afternoon', 'night'].map(code => ({
    ...shiftMeta[code],
    patientSessions: shiftSessionSets[code].p.size,
    doctorSessions: shiftSessionSets[code].d.size
  }));

  const byEsi = [...esiMap.values()].map(eb => ({
    ...eb,
    pct: intakesSubmitted > 0 ? Math.round((eb.count / intakesSubmitted) * 1000) / 10 : 0
  }));

  const byCc = [...ccMap.values()]
    .map(c => {
      const denom = Math.max(c.intakesStarted, c.intakesSubmitted + c.intakesAbandoned);
      const topRedFlags = [...c.rfKeyCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([key, count]) => ({ key, count }));
      return {
        cc_id: c.cc_id,
        cc_title: c.cc_title,
        intakesStarted: c.intakesStarted,
        intakesSubmitted: c.intakesSubmitted,
        intakesAbandoned: c.intakesAbandoned,
        dropoffRatePct: denom > 0 ? Math.round((c.intakesAbandoned / denom) * 1000) / 10 : 0,
        avgDurationSec: avg(c.durations),
        redFlagCases: c.redFlagCases,
        redFlagRatePct: c.intakesSubmitted > 0 ? Math.round((c.redFlagCases / c.intakesSubmitted) * 1000) / 10 : 0,
        guidedEditsSaved: c.guidedEditsSaved,
        aiCalls: c.aiCalls,
        topRedFlags
      };
    })
    .sort((a, b) => (b.intakesSubmitted - a.intakesSubmitted) || (b.intakesStarted - a.intakesStarted));

  return {
    totals: {
      totalEvents,
      patientSessions: roleSessionSets.patient.size,
      doctorSessions: roleSessionSets.doctor.size,
      adminSessions: roleSessionSets.admin.size,
      intakesStarted,
      intakesSubmitted,
      intakesAbandoned,
      dropoffRatePct: dropDenom > 0 ? Math.round((intakesAbandoned / dropDenom) * 1000) / 10 : 0,
      avgIntakeDurationSec: avg(intakeDurations),
      redFlagCases,
      redFlagRatePct: intakesSubmitted > 0 ? Math.round((redFlagCases / intakesSubmitted) * 1000) / 10 : 0,
      guidedEditsStarted,
      guidedEditsSaved,
      ccChanges,
      doctorGuidedNewIntakes,
      casesCompleted,
      casesReopened,
      staffLoginsSuccess,
      staffLoginsFailed,
      feedbackCount,
      adultToPedRedirects,
      aiTotal,
      aiSucceeded,
      aiFailed,
      aiSuccessRatePct: aiTotal > 0 ? Math.round((aiSucceeded / aiTotal) * 1000) / 10 : 0,
      aiFallbackCount,
      aiFallbackRatePct: aiSucceeded > 0 ? Math.round((aiFallbackCount / aiSucceeded) * 1000) / 10 : 0,
      aiAvgLatencyMs: avg(aiLatencies),
      aiP95LatencyMs: p95Lat
    },
    byShift,
    byEsi,
    byCc,
    guidedEdit: {
      started: guidedEditsStarted,
      saved: guidedEditsSaved,
      ccChanges,
      doctorGuidedNewIntakes,
      casesCompleted,
      casesReopened
    },
    aiReliability: {
      total: aiTotal,
      succeeded: aiSucceeded,
      failed: aiFailed,
      successRatePct: aiTotal > 0 ? Math.round((aiSucceeded / aiTotal) * 1000) / 10 : 0,
      fallbackCount: aiFallbackCount,
      fallbackRatePct: aiSucceeded > 0 ? Math.round((aiFallbackCount / aiSucceeded) * 1000) / 10 : 0,
      avgLatencyMs: avg(aiLatencies),
      p95LatencyMs: p95Lat,
      byModel: [...modelMap.values()].map(m => ({
        model: m.model,
        total: m.total,
        succeeded: m.succeeded,
        failed: m.failed,
        fallbackCount: m.fallbackCount,
        avgLatencyMs: avg(m.latencies)
      })).sort((a, b) => b.total - a.total),
      byError: [...errMap.entries()].map(([errorCode, count]) => ({ errorCode, count })).sort((a, b) => b.count - a.count),
      byRole: [...aiRoleMap.entries()].map(([role, count]) => ({ role, count })).sort((a, b) => b.count - a.count)
    }
  };
}

function stripDerivedPatientBlobs(patient) {
  if (!patient || typeof patient !== 'object') return {};
  const clone = { ...patient };
  delete clone.rapidHpi;
  delete clone.narrativeHpi;
  delete clone.medicalJson;
  delete clone._telemetryEvent;
  delete clone._telemetryDurationSec;
  delete clone._telemetrySessionId;
  delete clone._telemetryRole;
  delete clone._telemetryDevice;
  delete clone._telemetryEntrySource;
  delete clone._isSeed;
  delete clone._skipSystemLog;
  return clone;
}

function createDatabaseAdapter(options = {}) {
  const envUrl = options.databaseUrl ?? process.env.DATABASE_URL ?? '';
  const requestedClient = (options.dbClient ?? process.env.DB_CLIENT ?? '').toLowerCase();
  const usePostgres = requestedClient === 'postgres' || requestedClient === 'postgresql' || /^postgres(?:ql)?:\/\//i.test(envUrl);
  const sqlitePath = options.sqlitePath || process.env.SQLITE_PATH || path.resolve(process.cwd(), 'data', 'er_assistant.sqlite');

  let sqliteDb = null;
  let pgPool = null;
  const sqliteStmtCache = new Map();

  function prepareSqlite(sql) {
    let stmt = sqliteStmtCache.get(sql);
    if (!stmt) {
      stmt = sqliteDb.prepare(sql);
      sqliteStmtCache.set(sql, stmt);
    }
    return stmt;
  }

  async function init() {
    if (usePostgres) {
      const { Pool } = require('pg');
      pgPool = new Pool({ connectionString: envUrl });
      await pgPool.query(`
        CREATE TABLE IF NOT EXISTS er_encounters (
          id TEXT PRIMARY KEY,
          queue_number TEXT NOT NULL DEFAULT '',
          hn TEXT NOT NULL DEFAULT '',
          patient_name TEXT NOT NULL DEFAULT '',
          chief_complaint TEXT NOT NULL,
          chief_complaint_title TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'waiting',
          red_flags_count INTEGER NOT NULL DEFAULT 0,
          intake_json JSONB NOT NULL,
          locked_by TEXT DEFAULT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          completed_at TIMESTAMPTZ DEFAULT NULL,
          archived_at TIMESTAMPTZ DEFAULT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_er_encounters_status_completed ON er_encounters (status, archived_at, completed_at);
        CREATE INDEX IF NOT EXISTS idx_er_encounters_cc ON er_encounters (chief_complaint);
        CREATE INDEX IF NOT EXISTS idx_er_encounters_archived_updated ON er_encounters (archived_at, updated_at DESC);

        CREATE TABLE IF NOT EXISTS user_feedbacks (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          app_version TEXT NOT NULL,
          cc_id TEXT NOT NULL DEFAULT 'system_general',
          cc_title TEXT NOT NULL DEFAULT 'ภาพรวมระบบ / ทั่วไป',
          source_role TEXT NOT NULL DEFAULT 'doctor',
          source_screen TEXT NOT NULL DEFAULT 'doctor_report',
          category TEXT NOT NULL DEFAULT 'suggestion',
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_user_feedbacks_cc_status ON user_feedbacks (cc_id, status, created_at);

        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY,
          value_json TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS system_logs (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          local_date TEXT NOT NULL,
          shift_code TEXT NOT NULL,
          app_version TEXT NOT NULL DEFAULT '${DEFAULT_APP_VERSION}',
          role TEXT NOT NULL DEFAULT 'system',
          session_id TEXT NOT NULL DEFAULT '',
          encounter_ref TEXT DEFAULT NULL,
          event_type TEXT NOT NULL,
          cc_id TEXT NOT NULL DEFAULT 'system_general',
          cc_title TEXT NOT NULL DEFAULT '',
          esi_level INTEGER DEFAULT NULL,
          red_flags_count INTEGER NOT NULL DEFAULT 0,
          red_flag_keys_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          duration_sec INTEGER DEFAULT NULL,
          latency_ms INTEGER DEFAULT NULL,
          ai_model TEXT DEFAULT NULL,
          ai_attempt_count INTEGER DEFAULT NULL,
          status TEXT NOT NULL DEFAULT 'ok',
          error_code TEXT DEFAULT NULL,
          device_type TEXT NOT NULL DEFAULT 'unknown',
          entry_source TEXT NOT NULL DEFAULT 'direct',
          meta_json JSONB NOT NULL DEFAULT '{}'::jsonb
        );
        CREATE INDEX IF NOT EXISTS idx_system_logs_date_event ON system_logs (local_date, event_type);
        CREATE INDEX IF NOT EXISTS idx_system_logs_cc_event ON system_logs (cc_id, event_type);
        CREATE INDEX IF NOT EXISTS idx_system_logs_shift_date ON system_logs (shift_code, local_date);
        CREATE INDEX IF NOT EXISTS idx_system_logs_role_created ON system_logs (role, created_at);
        CREATE INDEX IF NOT EXISTS idx_system_logs_created ON system_logs (created_at DESC);
      `);
      return;
    }

    const { DatabaseSync } = require('node:sqlite');
    if (sqlitePath !== ':memory:') {
      fs.mkdirSync(path.dirname(path.resolve(sqlitePath)), { recursive: true });
    }
    sqliteDb = new DatabaseSync(sqlitePath);
    sqliteDb.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA busy_timeout = 5000;
      PRAGMA temp_store = MEMORY;
      PRAGMA cache_size = -16000;
    `);
    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS er_encounters (
        id TEXT PRIMARY KEY,
        queue_number TEXT NOT NULL DEFAULT '',
        hn TEXT NOT NULL DEFAULT '',
        patient_name TEXT NOT NULL DEFAULT '',
        chief_complaint TEXT NOT NULL,
        chief_complaint_title TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'waiting',
        red_flags_count INTEGER NOT NULL DEFAULT 0,
        intake_json TEXT NOT NULL,
        locked_by TEXT DEFAULT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        completed_at TEXT DEFAULT NULL,
        archived_at TEXT DEFAULT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_er_encounters_status_completed ON er_encounters (status, archived_at, completed_at);
      CREATE INDEX IF NOT EXISTS idx_er_encounters_cc ON er_encounters (chief_complaint);
      CREATE INDEX IF NOT EXISTS idx_er_encounters_archived_updated ON er_encounters (archived_at, updated_at DESC);

      CREATE TABLE IF NOT EXISTS user_feedbacks (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        app_version TEXT NOT NULL,
        cc_id TEXT NOT NULL DEFAULT 'system_general',
        cc_title TEXT NOT NULL DEFAULT 'ภาพรวมระบบ / ทั่วไป',
        source_role TEXT NOT NULL DEFAULT 'doctor',
        source_screen TEXT NOT NULL DEFAULT 'doctor_report',
        category TEXT NOT NULL DEFAULT 'suggestion',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_user_feedbacks_cc_status ON user_feedbacks (cc_id, status, created_at);

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS system_logs (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        local_date TEXT NOT NULL,
        shift_code TEXT NOT NULL,
        app_version TEXT NOT NULL DEFAULT '${DEFAULT_APP_VERSION}',
        role TEXT NOT NULL DEFAULT 'system',
        session_id TEXT NOT NULL DEFAULT '',
        encounter_ref TEXT DEFAULT NULL,
        event_type TEXT NOT NULL,
        cc_id TEXT NOT NULL DEFAULT 'system_general',
        cc_title TEXT NOT NULL DEFAULT '',
        esi_level INTEGER DEFAULT NULL,
        red_flags_count INTEGER NOT NULL DEFAULT 0,
        red_flag_keys_json TEXT NOT NULL DEFAULT '[]',
        duration_sec INTEGER DEFAULT NULL,
        latency_ms INTEGER DEFAULT NULL,
        ai_model TEXT DEFAULT NULL,
        ai_attempt_count INTEGER DEFAULT NULL,
        status TEXT NOT NULL DEFAULT 'ok',
        error_code TEXT DEFAULT NULL,
        device_type TEXT NOT NULL DEFAULT 'unknown',
        entry_source TEXT NOT NULL DEFAULT 'direct',
        meta_json TEXT NOT NULL DEFAULT '{}'
      );
      CREATE INDEX IF NOT EXISTS idx_system_logs_date_event ON system_logs (local_date, event_type);
      CREATE INDEX IF NOT EXISTS idx_system_logs_cc_event ON system_logs (cc_id, event_type);
      CREATE INDEX IF NOT EXISTS idx_system_logs_shift_date ON system_logs (shift_code, local_date);
      CREATE INDEX IF NOT EXISTS idx_system_logs_role_created ON system_logs (role, created_at);
      CREATE INDEX IF NOT EXISTS idx_system_logs_created ON system_logs (created_at DESC);
    `);
  }

  async function close() {
    sqliteStmtCache.clear();
    if (pgPool) {
      await pgPool.end();
      pgPool = null;
    }
    if (sqliteDb) {
      sqliteDb.close();
      sqliteDb = null;
    }
  }

  async function healthCheck() {
    if (usePostgres) {
      await pgPool.query('SELECT 1');
      return { ok: true, db: 'postgres' };
    }
    prepareSqlite('SELECT 1').get();
    return { ok: true, db: 'sqlite' };
  }

  async function listEncounters({ includeArchived = false } = {}) {
    const whereClause = includeArchived ? '' : 'WHERE archived_at IS NULL';
    const sql = `SELECT id, status, completed_at, archived_at, locked_by, intake_json FROM er_encounters ${whereClause} ORDER BY updated_at DESC`;
    const rows = usePostgres
      ? (await pgPool.query(sql)).rows
      : prepareSqlite(sql).all();

    return rows.map(row => {
      const parsed = typeof row.intake_json === 'string' ? JSON.parse(row.intake_json) : row.intake_json;
      return {
        ...parsed,
        id: row.id,
        status: row.status,
        completed_at: row.completed_at || parsed.completed_at || null,
        archived_at: row.archived_at || null,
        locked_by: row.locked_by || null
      };
    });
  }

  async function upsertEncounter(patient) {
    if (!patient || !patient.id) throw new Error('patient.id is required');
    const nowIso = new Date().toISOString();
    const cleaned = stripDerivedPatientBlobs(patient);
    const id = String(cleaned.id);
    const queueNumber = String(cleaned.queue_number || '');
    const hn = String(cleaned.hn || '');
    const patientName = String(cleaned.name || '');
    const cc = String(cleaned.chief_complaint || 'fever');
    const ccTitle = String(cleaned.chief_complaint_title || '');
    const status = String(cleaned.status || 'waiting');
    const rfCount = Array.isArray(cleaned.redFlags) ? cleaned.redFlags.length : 0;
    const lockedBy = cleaned.locked_by ? String(cleaned.locked_by) : null;
    const createdAt = cleaned.timestamp || nowIso;
    const completedAt = status === 'completed' ? (cleaned.completed_at || nowIso) : null;
    const jsonStr = JSON.stringify(cleaned);

    if (usePostgres) {
      await pgPool.query(`
        INSERT INTO er_encounters (
          id, queue_number, hn, patient_name, chief_complaint, chief_complaint_title,
          status, red_flags_count, intake_json, locked_by, created_at, updated_at, completed_at, archived_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,NULL)
        ON CONFLICT (id) DO UPDATE SET
          queue_number = EXCLUDED.queue_number,
          hn = EXCLUDED.hn,
          patient_name = EXCLUDED.patient_name,
          chief_complaint = EXCLUDED.chief_complaint,
          chief_complaint_title = EXCLUDED.chief_complaint_title,
          status = EXCLUDED.status,
          red_flags_count = EXCLUDED.red_flags_count,
          intake_json = EXCLUDED.intake_json,
          locked_by = EXCLUDED.locked_by,
          updated_at = EXCLUDED.updated_at,
          completed_at = EXCLUDED.completed_at,
          archived_at = NULL
      `, [id, queueNumber, hn, patientName, cc, ccTitle, status, rfCount, jsonStr, lockedBy, createdAt, nowIso, completedAt]);
      return { id, status, updated_at: nowIso };
    }

    prepareSqlite(`
      INSERT INTO er_encounters (
        id, queue_number, hn, patient_name, chief_complaint, chief_complaint_title,
        status, red_flags_count, intake_json, locked_by, created_at, updated_at, completed_at, archived_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)
      ON CONFLICT(id) DO UPDATE SET
        queue_number = excluded.queue_number,
        hn = excluded.hn,
        patient_name = excluded.patient_name,
        chief_complaint = excluded.chief_complaint,
        chief_complaint_title = excluded.chief_complaint_title,
        status = excluded.status,
        red_flags_count = excluded.red_flags_count,
        intake_json = excluded.intake_json,
        locked_by = excluded.locked_by,
        updated_at = excluded.updated_at,
        completed_at = excluded.completed_at,
        archived_at = NULL
    `).run(id, queueNumber, hn, patientName, cc, ccTitle, status, rfCount, jsonStr, lockedBy, createdAt, nowIso, completedAt);
    return { id, status, updated_at: nowIso };
  }

  async function patchEncounterStatus(id, patch = {}) {
    const nowIso = new Date().toISOString();
    const row = usePostgres
      ? (await pgPool.query('SELECT id, status, intake_json, completed_at, locked_by FROM er_encounters WHERE id = $1', [id])).rows[0]
      : prepareSqlite('SELECT id, status, intake_json, completed_at, locked_by FROM er_encounters WHERE id = ?').get(id);
    if (!row) return null;

    const currentJson = typeof row.intake_json === 'string' ? JSON.parse(row.intake_json) : row.intake_json;
    const nextStatus = patch.status || row.status;
    const nextCompletedAt = patch.completed_at !== undefined
      ? patch.completed_at
      : (nextStatus === 'completed' ? (row.completed_at || nowIso) : null);
    const nextLockedBy = patch.locked_by !== undefined ? patch.locked_by : row.locked_by;

    const updatedJson = {
      ...currentJson,
      status: nextStatus,
      completed_at: nextCompletedAt,
      locked_by: nextLockedBy
    };
    const jsonStr = JSON.stringify(stripDerivedPatientBlobs(updatedJson));

    if (usePostgres) {
      await pgPool.query(
        'UPDATE er_encounters SET status = $1, completed_at = $2, locked_by = $3, intake_json = $4::jsonb, updated_at = $5 WHERE id = $6',
        [nextStatus, nextCompletedAt, nextLockedBy, jsonStr, nowIso, id]
      );
    } else {
      prepareSqlite(
        'UPDATE er_encounters SET status = ?, completed_at = ?, locked_by = ?, intake_json = ?, updated_at = ? WHERE id = ?'
      ).run(nextStatus, nextCompletedAt, nextLockedBy, jsonStr, nowIso, id);
    }
    return { id, status: nextStatus, completed_at: nextCompletedAt, updated_at: nowIso };
  }

  // Zero-Disruption TTL Cleanup: touches ONLY completed cases older than ttlHours; NEVER waiting or in_progress
  async function cleanupExpiredCompleted({ ttlHours = 12, mode = 'archive', nowMs = Date.now() } = {}) {
    const safeHours = Math.max(1, Number(ttlHours) || 12);
    const cutoffIso = new Date(nowMs - safeHours * 3600 * 1000).toISOString();
    const nowIso = new Date(nowMs).toISOString();

    if (mode === 'purge') {
      if (usePostgres) {
        const res = await pgPool.query(
          "DELETE FROM er_encounters WHERE status = 'completed' AND completed_at IS NOT NULL AND completed_at < $1",
          [cutoffIso]
        );
        return { mode: 'purge', affectedCount: res.rowCount || 0, archivedCount: 0, purgedCount: res.rowCount || 0, cutoffIso };
      }
      const res = prepareSqlite(
        "DELETE FROM er_encounters WHERE status = 'completed' AND completed_at IS NOT NULL AND completed_at < ?"
      ).run(cutoffIso);
      const count = Number(res?.changes || 0);
      return { mode: 'purge', affectedCount: count, archivedCount: 0, purgedCount: count, cutoffIso };
    }

    if (usePostgres) {
      const res = await pgPool.query(
        "UPDATE er_encounters SET archived_at = $1, updated_at = $1 WHERE status = 'completed' AND archived_at IS NULL AND completed_at IS NOT NULL AND completed_at < $2",
        [nowIso, cutoffIso]
      );
      return { mode: 'archive', affectedCount: res.rowCount || 0, archivedCount: res.rowCount || 0, purgedCount: 0, cutoffIso };
    }
    const res = prepareSqlite(
      "UPDATE er_encounters SET archived_at = ?, updated_at = ? WHERE status = 'completed' AND archived_at IS NULL AND completed_at IS NOT NULL AND completed_at < ?"
    ).run(nowIso, nowIso, cutoffIso);
    const count = Number(res?.changes || 0);
    return { mode: 'archive', affectedCount: count, archivedCount: count, purgedCount: 0, cutoffIso };
  }

  async function listFeedbacks(filters = {}) {
    const conditions = [];
    const params = [];
    const addParam = (col, val) => {
      params.push(val);
      conditions.push(`${col} = ${usePostgres ? `$${params.length}` : '?'}`);
    };
    if (filters.cc_id && filters.cc_id !== 'all') addParam('cc_id', filters.cc_id);
    if (filters.status && filters.status !== 'all') addParam('status', filters.status);
    if (filters.app_version && filters.app_version !== 'all') addParam('app_version', filters.app_version);

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT id, created_at, app_version, cc_id, cc_title, source_role, source_screen, category, message, status, updated_at FROM user_feedbacks ${where} ORDER BY created_at DESC`;
    return usePostgres ? (await pgPool.query(sql, params)).rows : sqliteDb.prepare(sql).all(...params);
  }

  async function insertFeedback(rec) {
    if (!rec || !String(rec.message || '').trim()) throw new Error('feedback message is required');
    const nowIso = new Date().toISOString();
    const row = {
      id: String(rec.id || `fb-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`),
      created_at: rec.created_at || nowIso,
      app_version: String(rec.app_version || DEFAULT_APP_VERSION),
      cc_id: String(rec.cc_id || 'system_general'),
      cc_title: String(rec.cc_title || 'ภาพรวมระบบ / ทั่วไป'),
      source_role: String(rec.source_role || 'doctor'),
      source_screen: String(rec.source_screen || 'doctor_report'),
      category: String(rec.category || 'suggestion'),
      message: String(rec.message).trim(),
      status: String(rec.status || 'new'),
      updated_at: nowIso
    };

    if (usePostgres) {
      await pgPool.query(`
        INSERT INTO user_feedbacks (
          id, created_at, app_version, cc_id, cc_title, source_role, source_screen, category, message, status, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, updated_at = EXCLUDED.updated_at
      `, [row.id, row.created_at, row.app_version, row.cc_id, row.cc_title, row.source_role, row.source_screen, row.category, row.message, row.status, row.updated_at]);
      return row;
    }

    prepareSqlite(`
      INSERT INTO user_feedbacks (
        id, created_at, app_version, cc_id, cc_title, source_role, source_screen, category, message, status, updated_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at
    `).run(row.id, row.created_at, row.app_version, row.cc_id, row.cc_title, row.source_role, row.source_screen, row.category, row.message, row.status, row.updated_at);
    return row;
  }

  async function updateFeedbackStatus(id, status) {
    const allowed = new Set(['new', 'acknowledged', 'resolved']);
    if (!allowed.has(status)) throw new Error('invalid feedback status');
    const nowIso = new Date().toISOString();
    if (usePostgres) {
      const res = await pgPool.query('UPDATE user_feedbacks SET status = $1, updated_at = $2 WHERE id = $3', [status, nowIso, id]);
      return (res.rowCount || 0) > 0;
    }
    const res = prepareSqlite('UPDATE user_feedbacks SET status = ?, updated_at = ? WHERE id = ?').run(status, nowIso, id);
    return Number(res?.changes || 0) > 0;
  }

  async function getAppSetting(key) {
    if (!key) return null;
    const row = usePostgres
      ? (await pgPool.query('SELECT key, value_json, updated_at FROM app_settings WHERE key = $1', [String(key)])).rows[0]
      : prepareSqlite('SELECT key, value_json, updated_at FROM app_settings WHERE key = ?').get(String(key));
    if (!row) return null;
    try {
      const value = typeof row.value_json === 'string' ? JSON.parse(row.value_json) : row.value_json;
      return { key: row.key, value, updated_at: row.updated_at };
    } catch (_) {
      return null;
    }
  }

  async function setAppSetting(key, valueObj) {
    if (!key) throw new Error('setting key is required');
    const nowIso = new Date().toISOString();
    const jsonStr = JSON.stringify(valueObj ?? {});
    if (usePostgres) {
      await pgPool.query(`
        INSERT INTO app_settings (key, value_json, updated_at)
        VALUES ($1, $2, $3)
        ON CONFLICT (key) DO UPDATE SET
          value_json = EXCLUDED.value_json,
          updated_at = EXCLUDED.updated_at
      `, [String(key), jsonStr, nowIso]);
      return { key: String(key), updated_at: nowIso };
    }
    prepareSqlite(`
      INSERT INTO app_settings (key, value_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value_json = excluded.value_json,
        updated_at = excluded.updated_at
    `).run(String(key), jsonStr, nowIso);
    return { key: String(key), updated_at: nowIso };
  }

  async function deleteAppSetting(key) {
    if (!key) return false;
    if (usePostgres) {
      const res = await pgPool.query('DELETE FROM app_settings WHERE key = $1', [String(key)]);
      return (res.rowCount || 0) > 0;
    }
    const res = prepareSqlite('DELETE FROM app_settings WHERE key = ?').run(String(key));
    return Number(res?.changes || 0) > 0;
  }

  function buildSystemLogWhereClause(filters = {}) {
    const conditions = [];
    const params = [];
    const add = (col, op, val) => {
      params.push(val);
      conditions.push(`${col} ${op} ${usePostgres ? `$${params.length}` : '?'}`);
    };
    if (filters.from) add('local_date', '>=', String(filters.from).slice(0, 10));
    if (filters.to) add('local_date', '<=', String(filters.to).slice(0, 10));
    if (filters.shift && filters.shift !== 'all') add('shift_code', '=', String(filters.shift));
    if (filters.cc_id && filters.cc_id !== 'all') add('cc_id', '=', String(filters.cc_id));
    if (filters.role && filters.role !== 'all') add('role', '=', String(filters.role));
    if (filters.event_type && filters.event_type !== 'all') add('event_type', '=', String(filters.event_type));
    return {
      where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
      params
    };
  }

  async function insertSystemLog(input, opts = {}) {
    const row = sanitizeSystemLogPayload(input, opts);
    if (usePostgres) {
      await pgPool.query(`
        INSERT INTO system_logs (
          id, created_at, local_date, shift_code, app_version, role, session_id, encounter_ref,
          event_type, cc_id, cc_title, esi_level, red_flags_count, red_flag_keys_json,
          duration_sec, latency_ms, ai_model, ai_attempt_count, status, error_code,
          device_type, entry_source, meta_json
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21,$22,$23::jsonb)
        ON CONFLICT (id) DO NOTHING
      `, [
        row.id, row.created_at, row.local_date, row.shift_code, row.app_version, row.role, row.session_id, row.encounter_ref,
        row.event_type, row.cc_id, row.cc_title, row.esi_level, row.red_flags_count, row.red_flag_keys_json,
        row.duration_sec, row.latency_ms, row.ai_model, row.ai_attempt_count, row.status, row.error_code,
        row.device_type, row.entry_source, row.meta_json
      ]);
      return row;
    }
    prepareSqlite(`
      INSERT OR IGNORE INTO system_logs (
        id, created_at, local_date, shift_code, app_version, role, session_id, encounter_ref,
        event_type, cc_id, cc_title, esi_level, red_flags_count, red_flag_keys_json,
        duration_sec, latency_ms, ai_model, ai_attempt_count, status, error_code,
        device_type, entry_source, meta_json
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      row.id, row.created_at, row.local_date, row.shift_code, row.app_version, row.role, row.session_id, row.encounter_ref,
      row.event_type, row.cc_id, row.cc_title, row.esi_level, row.red_flags_count, row.red_flag_keys_json,
      row.duration_sec, row.latency_ms, row.ai_model, row.ai_attempt_count, row.status, row.error_code,
      row.device_type, row.entry_source, row.meta_json
    );
    return row;
  }

  async function listSystemLogs(filters = {}) {
    const { where, params } = buildSystemLogWhereClause(filters);
    const countSql = `SELECT COUNT(*) AS cnt FROM system_logs ${where}`;
    const totalRow = usePostgres
      ? (await pgPool.query(countSql, params)).rows[0]
      : sqliteDb.prepare(countSql).get(...params);
    const total = Number(totalRow?.cnt || 0);

    const hasPaging = filters.limit !== undefined || filters.offset !== undefined;
    const limit = Math.min(2000, Math.max(1, Number(filters.limit || 200)));
    const offset = Math.max(0, Number(filters.offset || 0));
    const pageSql = hasPaging
      ? (usePostgres ? ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}` : ' LIMIT ? OFFSET ?')
      : '';
    const queryParams = hasPaging ? [...params, limit, offset] : params;

    const sql = `SELECT * FROM system_logs ${where} ORDER BY created_at DESC${pageSql}`;
    const rawRows = usePostgres
      ? (await pgPool.query(sql, queryParams)).rows
      : sqliteDb.prepare(sql).all(...queryParams);
    return { total, logs: rawRows.map(normalizeDbLogRow) };
  }

  async function getSystemLogsSummary(filters = {}) {
    const { where, params } = buildSystemLogWhereClause(filters);
    const sql = `SELECT id, shift_code, role, session_id, event_type, cc_id, cc_title, esi_level, red_flags_count, red_flag_keys_json, duration_sec, latency_ms, ai_model, ai_attempt_count, error_code, meta_json FROM system_logs ${where}`;
    const rawRows = usePostgres
      ? (await pgPool.query(sql, params)).rows
      : sqliteDb.prepare(sql).all(...params);
    return computeSystemLogsSummary(rawRows);
  }

  async function cleanupOldSystemLogs({ retentionDays = 365, nowMs = Date.now() } = {}) {
    const days = Number(retentionDays);
    if (!Number.isFinite(days) || days <= 0) {
      return { skipped: true, reason: 'permanent_retention', retentionDays: 0, purgedCount: 0 };
    }
    const cutoffIso = new Date(nowMs - days * 86400 * 1000).toISOString();
    if (usePostgres) {
      const res = await pgPool.query('DELETE FROM system_logs WHERE created_at < $1', [cutoffIso]);
      return { skipped: false, retentionDays: days, purgedCount: res.rowCount || 0, cutoffIso };
    }
    const res = prepareSqlite('DELETE FROM system_logs WHERE created_at < ?').run(cutoffIso);
    return { skipped: false, retentionDays: days, purgedCount: Number(res?.changes || 0), cutoffIso };
  }

  return {
    engine: usePostgres ? 'postgres' : 'sqlite',
    sqlitePath,
    init,
    close,
    healthCheck,
    listEncounters,
    upsertEncounter,
    patchEncounterStatus,
    cleanupExpiredCompleted,
    listFeedbacks,
    insertFeedback,
    updateFeedbackStatus,
    getAppSetting,
    setAppSetting,
    deleteAppSetting,
    insertSystemLog,
    listSystemLogs,
    getSystemLogsSummary,
    cleanupOldSystemLogs,
    stripDerivedPatientBlobs
  };
}

module.exports = {
  createDatabaseAdapter,
  stripDerivedPatientBlobs,
  ALLOWED_SYSTEM_LOG_EVENTS,
  hashEncounterRef,
  classifyLocalDateAndShift,
  sanitizeSystemLogPayload,
  computeSystemLogsSummary
};
