// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 40_pediatric_gi_bleed.js
// อาการนำ: อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี
// ออกแบบตามหลัก Pediatric GI Bleeding Assessment + 3 ช่วงอายุ (<= 1m, > 1m–1y, > 1–10y)
// + กฎรวมขอบบน (min, max] + Uniform Typography Scaling + Zero Default Bias
// =========================================================================

const PGB_NEONATE_MAX_MONTHS = 1;
const PGB_INFANT_MAX_MONTHS = 12;

const PGB_LABELS = {
  ageStage: {
    lt_1m: 'ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_1y': 'ทารก (> 1 เดือน – ≤ 1 ปี)',
    '1y_to_10y': 'เด็ก (> 1 – 10 ปี)'
  },
  durationUnit: {
    minutes: 'นาที',
    hours: 'ชั่วโมง',
    days: 'วัน',
    weeks: 'สัปดาห์',
    months: 'เดือน',
    years: 'ปี'
  },
  ageUnit: {
    days: 'วัน',
    months: 'เดือน',
    years: 'ปี'
  },
  hematemesisChar: {
    blood_streak: 'ปนเส้นเลือดเล็กน้อยหลังอาเจียนหนัก',
    coffee_ground: 'สีดำคล้ายกากกาแฟ',
    bright_red: 'เลือดสีแดงสด',
    red_clots: 'เลือดสดปนลิ่มเลือด'
  },
  hematemesisAmt: {
    small: 'เล็กน้อย (ติดคราบ / < 1 ช้อนโต๊ะ)',
    moderate: 'ปานกลาง (ประมาณ 1–3 ช้อนโต๊ะ)',
    large: 'มาก (เกินครึ่งแก้ว / พุ่งเต็มพื้น)'
  },
  melenaChar: {
    tarry_black: 'ดำสนิทเหนียวคล้ายยางมะตอย',
    foul_odor: 'กลิ่นเหม็นคาวรุนแรง',
    dark_green_brown: 'สีคล้ำปนเขียวหรือน้ำตาลเข้ม'
  },
  hematocheziaChar: {
    surface_streak: 'เลือดสดเคลือบผิวหรือติดกระดาษชำระ',
    dripping_after: 'เลือดสดหยดตามหลังอุจจาระ',
    currant_mucus: 'มูกปนเลือด / สีแดงคล้ำคล้ายแยม',
    brisk_clots: 'เลือดสดปริมาณมากหรือลิ่มเลือด'
  },
  hematocheziaAmt: {
    small: 'เล็กน้อย (ติดคราบ / หยดเล็กน้อย)',
    moderate: 'ปานกลาง (เปื้อนผ้าอ้อม / โถส้วม)',
    large: 'มาก (ชุ่มผ้าอ้อม / แดงเต็มโถ)'
  },
  alertness: {
    alert: 'รู้สึกตัวดี / ตอบสนองปกติ',
    lethargic_irritable: 'ซึม อ่อนเพลีย / ร้องงอแงมาก',
    unresponsive_syncope: 'ซึมมาก ปลุกตื่นยาก / หน้ามืดเป็นลม'
  },
  intakeInfant: {
    normal: 'ดูดนมได้ใกล้เคียงปกติ',
    decreased: 'ดูดนมได้น้อยลงมาก',
    unable_vomit_all: 'ดูดนมไม่ได้ / อาเจียนออกหมด'
  },
  intakeChild: {
    normal: 'กินดื่มได้ใกล้เคียงปกติ',
    decreased: 'กินดื่มได้น้อยลงมาก',
    unable_vomit_all: 'กินไม่ได้เลย / อาเจียนออกหมด'
  },
  urineStatus: {
    normal: 'ปัสสาวะปกติ',
    decreased_dark: 'ปัสสาวะน้อยลง / สีเข้ม',
    anuria_6_8h: 'ไม่ปัสสาวะเลย เกิน 6–8 ชม.'
  },
  abdLoc: {
    epigastric: 'ลิ้นปี่',
    periumbilical: 'รอบสะดือ',
    lower_abd: 'ท้องน้อย',
    diffuse: 'ทั่วท้อง'
  },
  abdPattern: {
    colicky: 'ปวดบิดเป็นพักๆ',
    constant: 'ปวดตลอดเวลา'
  },
  petechiaeType: {
    pinpoint_body: 'จุดแดงเล็กๆ ตามลำตัว/แขนขา',
    palpable_legs_buttocks: 'จ้ำเลือดนูนที่ขาหรือก้น',
    easy_bruising: 'จ้ำเขียวช้ำง่ายตามตัว'
  },
  pseudoItem: {
    iron_supp: 'ยาธาตุเหล็ก / ยาบำรุงเลือด',
    charcoal: 'ยาผงถ่านแก้ท้องเสีย',
    dragonfruit_beet: 'แก้วมังกรแดง / บีทรูท / ผักใบเขียว',
    red_candy_drink: 'ขนม / น้ำสีแดง / ยาน้ำสีแดง'
  },
  hospStatus: {
    ratchaburi: 'มีประวัติกับ รพ.ราชบุรี ครบถ้วน (ดึงข้อมูลเดิมจากระบบ)',
    complete: 'มีประวัติกับ รพ.ราชบุรี ครบถ้วน (ดึงข้อมูลเดิมจากระบบ)',
    additional: 'มีประวัติกับ รพ.ราชบุรี และขอให้ข้อมูลเพิ่มเติม',
    self: 'ขอให้ข้อมูลด้วยตนเองทั้งหมด',
    incomplete: 'มีประวัติเดิมแต่จำรายละเอียดยาไม่ครบ',
    none: 'ผู้ป่วยใหม่ / ไม่มีประวัติที่นี่',
    unspecified: 'ไม่ได้ระบุ'
  }
};

// --- Age Resolution Helpers ((min, max] Inclusive Upper Bound) ---
function pgbConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePgbAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '1y_to_10y';
  if (ageMonths <= PGB_NEONATE_MAX_MONTHS) return 'lt_1m';
  if (ageMonths <= PGB_INFANT_MAX_MONTHS) return '1m_to_1y';
  return '1y_to_10y';
}

function getPgbAgeFlags(ageMonths) {
  const stage = resolvePgbAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte1m = valid && ageMonths <= PGB_NEONATE_MAX_MONTHS;
  const is1mTo1y = valid && ageMonths > PGB_NEONATE_MAX_MONTHS && ageMonths <= PGB_INFANT_MAX_MONTHS;
  const isLte1y = valid && ageMonths <= PGB_INFANT_MAX_MONTHS;
  const isGt1y = !valid || ageMonths > PGB_INFANT_MAX_MONTHS;
  return { stage, isLte1m, is1mTo1y, isLte1y, isGt1y };
}

function getCurrentPgbAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return pgbConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePgbBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPgbRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPgbRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPgbCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPgbCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPgbChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (cb) cb.checked = false;
  if (wrapId) togglePgbBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPgbCheckboxGroup(n, []));
  radios.forEach(r => setPgbRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePgbOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePgbBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePgbGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePgbBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPgbCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPgbRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePgbItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePgbBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPgbCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPgbRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePgbBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePgbNpoUnknown() {
  const unk = Boolean(document.getElementById('pgbNpoUnknown')?.checked);
  const tEl = document.getElementById('pgbNpoTime');
  if (unk && tEl) tEl.value = '';
}

function handlePgbTempNotMeasured() {
  const nm = Boolean(document.getElementById('pgbFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('pgbFeverTemp');
  if (nm && tEl) tEl.value = '';
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function pgbWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPgbOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}" ` : '';
  const nameAttr = opt.name ? `name="${opt.name}" ` : '';
  const valAttr = opt.value ? `value="${opt.value}" ` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}" ` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}" ` : '';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const spanCls = opt.spanCls ? ` ${opt.spanCls}` : (opt.colSpanFull ? ' col-span-2 sm:col-span-3' : '');
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const alignCls = opt.desc ? 'items-start' : 'items-center';
  const topCls = opt.desc ? 'mt-0.5 ' : '';
  const labelIdAttr = opt.labelSpanId ? `id="${opt.labelSpanId}" ` : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span ${labelIdAttr}class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span ${labelIdAttr}class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPgbGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPgbOpt).join('\n')}</div>`;
}

function renderPgbSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = pgbWrap('ไม่มีอาการในหมวดนี้')) {
  return `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center space-x-2">
        <i data-lucide="${icon}" class="w-4 h-4 ${colorCls} flex-shrink-0"></i>
        <h3 class="text-xs sm:text-sm font-bold text-slate-800">${title}</h3>
      </div>
      <label class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer transition">
        <input type="checkbox" id="${noneId}" onchange="${noneOnchange}" class="h-3.5 w-3.5 text-medical-600 focus:ring-medical-500 rounded flex-shrink-0">
        <span class="ml-2 text-xs font-semibold text-slate-800 leading-snug">${noneLabel}</span>
      </label>
    </div>`;
}

// --- 3-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPgbAgeAdaptiveUi(ageMonths) {
  const { stage, isLte1m, is1mTo1y, isLte1y, isGt1y } = getPgbAgeFlags(ageMonths);

  const badgeText = document.getElementById('pgbAgeStageBadgeText');
  const stageDescMap = {
    lt_1m: 'ชุดคำถาม: ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_1y': 'ชุดคำถาม: ทารก (> 1 เดือน – ≤ 1 ปี)',
    '1y_to_10y': 'ชุดคำถาม: เด็ก (> 1 – 10 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['1y_to_10y'];

  // 1.3 Adaptive Intake & Urine phrasing
  const intakeLabel = document.getElementById('pgbIntakeLabel');
  if (intakeLabel) intakeLabel.textContent = isLte1y ? 'การดูดนมในขณะนี้:' : 'การรับประทานอาหารและน้ำในขณะนี้:';
  const intakeNormal = document.getElementById('pgbIntakeNormalText');
  const intakeDec = document.getElementById('pgbIntakeDecreasedText');
  const intakeUnable = document.getElementById('pgbIntakeUnableText');
  if (intakeNormal) intakeNormal.innerHTML = isLte1y ? pgbWrap('ดูดนมได้', 'ใกล้เคียงปกติ') : pgbWrap('กินดื่มได้', 'ใกล้เคียงปกติ');
  if (intakeDec) intakeDec.innerHTML = isLte1y ? pgbWrap('ดูดนมได้น้อยลงมาก') : pgbWrap('กินดื่มได้', 'น้อยลงมาก');
  if (intakeUnable) intakeUnable.innerHTML = isLte1y ? pgbWrap('ดูดนมไม่ได้ /', 'อาเจียนออกหมด') : pgbWrap('กินไม่ได้เลย /', 'อาเจียนออกหมด');

  // 2.1 GI Age-specific options
  togglePgbBranch('pgb_card_umbilical', isLte1m);
  if (!isLte1m) clearPgbChk('pgb_sx_umbilical');

  togglePgbBranch('pgb_card_legs_up', is1mTo1y);
  togglePgbBranch('pgb_card_cmpa_rash', is1mTo1y);
  if (!is1mTo1y) {
    clearPgbChk('pgb_sx_legs_up');
    clearPgbChk('pgb_sx_cmpa_rash');
  }

  togglePgbBranch('pgb_card_epigastric', isGt1y);
  togglePgbBranch('pgb_card_dysphagia', isGt1y);
  if (!isGt1y) {
    clearPgbChk('pgb_sx_epigastric');
    clearPgbChk('pgb_sx_dysphagia');
  }

  // 2.2 Systemic Age-specific options
  togglePgbBranch('pgb_card_hypothermia', isLte1m);
  togglePgbBranch('pgb_card_apnea_cyanosis', isLte1m);
  if (!isLte1m) {
    clearPgbChk('pgb_sx_hypothermia');
    clearPgbChk('pgb_sx_apnea_cyanosis');
  }

  togglePgbBranch('pgb_card_orthostatic', isGt1y);
  togglePgbBranch('pgb_card_arthralgia', isGt1y);
  if (!isGt1y) {
    clearPgbChk('pgb_sx_orthostatic');
    clearPgbChk('pgb_sx_arthralgia');
  }

  // 3.1 Perinatal & Maternal History (<= 1 year only)
  togglePgbBranch('pgbPerinatalSection', isLte1y);
  togglePgbBranch('pgb_card_no_vitk', isLte1m);
  togglePgbBranch('pgb_card_cracked_nipple', isLte1m);
  if (!isLte1y) {
    ['pgb_peri_none', 'pgb_peri_preterm', 'pgb_peri_lbw', 'pgb_peri_nicu', 'pgb_peri_no_vitk', 'pgb_peri_cracked_nipple'].forEach(id => clearPgbChk(id));
  } else if (!isLte1m) {
    clearPgbChk('pgb_peri_no_vitk');
    clearPgbChk('pgb_peri_cracked_nipple');
  }

  // 3.2 Older-child specific triggers (> 1 – 10 years only)
  togglePgbBranch('pgb_card_retching', isGt1y);
  togglePgbBranch('pgb_card_sick_contact', isGt1y);
  if (!isGt1y) {
    clearPgbChk('pgb_risk_retching');
    clearPgbChk('pgb_risk_sick_contact');
  }
}

// --- Red Flag Evaluator (Pediatric GI Bleeding < 10 yrs — 8 Clinical Groups, No Under / No Over) ---
function evaluatePediatricGiBleedRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = pgbConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte1m, is1mTo1y, isLte1y, isGt1y } = getPgbAgeFlags(ageMonths);

  const hemChars = Array.isArray(patient.hematemesisChars) ? patient.hematemesisChars : [];
  const melChars = Array.isArray(patient.melenaChars) ? patient.melenaChars : [];
  const hezChars = Array.isArray(patient.hematocheziaChars) ? patient.hematocheziaChars : [];
  const petTypes = Array.isArray(patient.petechiaeTypes) ? patient.petechiaeTypes : [];

  const anyRoute = Boolean(patient.routeHematemesis || patient.routeMelena || patient.routeHematochezia);

  // 1. Hemodynamic Shock / Massive Acute GI Bleed
  const massiveHem = Boolean(patient.routeHematemesis && (patient.hematemesisAmt === 'large' || hemChars.includes('red_clots')));
  const massiveHez = Boolean(patient.routeHematochezia && (patient.hematocheziaAmt === 'large' || hezChars.includes('brisk_clots')));
  const pallorDecomp = Boolean(patient.pallor && (patient.tachyDyspnea || (isGt1y && patient.orthostatic)));
  const orthoBleed = Boolean(isGt1y && patient.orthostatic && anyRoute);
  if (patient.alertness === 'unresponsive_syncope' || patient.poorPerfusion || pallorDecomp || orthoBleed || massiveHem || massiveHez) {
    const parts = [];
    if (patient.alertness === 'unresponsive_syncope') parts.push('ซึมมาก ปลุกตื่นยาก หรือหน้ามืดเป็นลม');
    if (patient.poorPerfusion) parts.push('ผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด');
    if (pallorDecomp) parts.push('ตัวซีดลงชัดเจนร่วมกับหอบเหนื่อย/ใจสั่นหรือหน้ามืด');
    else if (orthoBleed) parts.push('เวียนศีรษะ/หน้ามืดเวลาลุกยืนร่วมกับเลือดออกทางเดินอาหาร');
    if (massiveHem) parts.push('อาเจียนเป็นเลือดสดปริมาณมาก/ปนลิ่มเลือด');
    if (massiveHez) parts.push('ถ่ายเป็นเลือดสดปริมาณมาก/ลิ่มเลือด');
    flags.push({
      key: 'pgb_rf_hemodynamic_shock_massive_bleed',
      textTh: `ภาวะช็อกจากการเสียเลือดหรือเลือดออกทางเดินอาหารรุนแรงเฉียบพลัน: ${parts.join(', ')}`,
      risk: 'เสี่ยง Hypovolemic Shock และ Acute Massive GI Hemorrhage ต้องเปิดหลอดเลือดดำใหญ่ 2 เส้น ให้สารน้ำ/จองเลือด (PRC) งดอาหารน้ำ (NPO) และเฝ้าระวังใกล้ชิดทันที',
      triageLevel: 1
    });
  }

  // 2. Upper GI / Suspected Esophageal Varices / Chronic Liver Bleed
  const trueUpperBleed = Boolean(
    patient.routeHematemesis && (
      hemChars.includes('coffee_ground') ||
      hemChars.includes('bright_red') ||
      hemChars.includes('red_clots') ||
      patient.hematemesisAmt === 'moderate' ||
      patient.hematemesisAmt === 'large' ||
      (!hemChars.includes('blood_streak') && !patient.periCrackedNipple)
    )
  );
  const trueMelena = Boolean(
    patient.routeMelena && (
      melChars.includes('tarry_black') ||
      melChars.includes('foul_odor') ||
      (!melChars.includes('dark_green_brown') && !patient.riskPseudoFood)
    )
  );
  const portalLiverRisk = Boolean(anyRoute && (patient.riskLiver || patient.jaundiceAscites));
  if (trueUpperBleed || trueMelena || portalLiverRisk) {
    const uParts = [];
    if (trueUpperBleed) uParts.push('อาเจียนเป็นเลือดแดงสดหรือสีกากกาแฟ');
    if (trueMelena) uParts.push('ถ่ายอุจจาระสีดำสนิทเหนียวคล้ายยางมะตอย/กลิ่นเหม็นคาว');
    if (portalLiverRisk) uParts.push('มีประวัติโรคตับเรื้อรัง/ท่อน้ำดีตีบ หรือตาเหลืองตัวเหลืองท้องมาน');
    flags.push({
      key: 'pgb_rf_upper_gi_variceal_bleed',
      textTh: `เลือดออกทางเดินอาหารส่วนต้นหรือสงสัยหลอดเลือดขอดหลอดอาหารแตก: ${uParts.join(', ')}`,
      risk: 'เสี่ยง Upper GI Bleeding / Esophageal Varices หรือ Peptic Ulcer ต้องงดอาหารและน้ำ (NPO) พิจารณาให้ยา PPI/Octreotide และปรึกษากุมารแพทย์ระบบทางเดินอาหาร',
      triageLevel: (portalLiverRisk || hemChars.includes('bright_red') || hemChars.includes('red_clots') || patient.routeHematemesis && patient.hematemesisAmt === 'large') ? 1 : 2
    });
  }

  // 3. Button Battery / Sharp Object / Caustic Ingestion
  const esophInjury = Boolean(isGt1y && patient.dysphagia && patient.routeHematemesis);
  if (patient.riskFbButton || esophInjury) {
    const fParts = [];
    if (patient.riskFbButton) fParts.push(`สงสัยกลืนถ่านกระดุม/ของมีคม/สารกัดกร่อน${patient.fbButtonText ? ` (${patient.fbButtonText})` : ''}`);
    if (esophInjury) fParts.push('กลืนเจ็บ/กลืนลำบาก/น้ำลายไหลร่วมกับอาเจียนเป็นเลือด');
    flags.push({
      key: 'pgb_rf_button_battery_caustic_fb',
      textTh: `สงสัยกลืนถ่านกระดุม ของมีคม หรือสารกัดกร่อนในทางเดินอาหาร: ${fParts.join(', ')}`,
      risk: 'ถ่านกระดุมหรือสารกัดกร่อนทำให้หลอดอาหารทะลุหรือเกิด Aorto-enteric Fistula รุนแรงถึงชีวิตได้ภายในไม่กี่ชั่วโมง ต้อง NPO ส่งเอกซเรย์และส่องกล้องฉุกเฉินทันที',
      triageLevel: 1
    });
  }

  // 4. Intussusception / Midgut Volvulus / NEC
  const currantStool = Boolean(patient.routeHematochezia && hezChars.includes('currant_mucus'));
  const pretermNecRisk = Boolean(isLte1y && (patient.periPreterm || patient.periNicu) && anyRoute && (patient.abdDistension || patient.biliousVomit || patient.alertness !== 'alert'));
  if ((is1mTo1y && patient.legsUp) || currantStool || patient.biliousVomit || patient.abdDistension || pretermNecRisk) {
    const gParts = [];
    if (is1mTo1y && patient.legsUp) gParts.push('ร้องไห้งอขาเป็นพักๆ สลับซึมลง');
    if (currantStool) gParts.push('ถ่ายเป็นมูกเลือด/สีแดงคล้ำคล้ายแยม');
    if (patient.biliousVomit) gParts.push('อาเจียนพุ่ง/สีเขียวเข้ม');
    if (patient.abdDistension) gParts.push('ท้องอืดตึง/แน่นท้องมาก');
    if (pretermNecRisk) gParts.push('ทารกคลอดก่อนกำหนด/เคยนอน ICU ทารกแรกเกิดที่มีเลือดออกร่วมกับซึมหรือท้องอืด');
    flags.push({
      key: 'pgb_rf_intussusception_volvulus_nec',
      textTh: `สงสัยภาวะฉุกเฉินทางศัลยกรรมช่องท้อง (ลำไส้กลืนกัน/บิดเกลียว/NEC): ${gParts.join(', ')}`,
      risk: 'เสี่ยง Intussusception, Midgut Volvulus หรือ Necrotizing Enterocolitis ต้อง NPO เปิดเส้นให้สารน้ำ และส่งตรวจอัลตราซาวด์/ปรึกษาศัลยแพทย์ทันที',
      triageLevel: 1
    });
  }

  // 5. Neonatal GI Bleeding (<= 1 month) / VKDB / Neonatal Sepsis
  if (isLte1m) {
    const neoDanger = Boolean(
      patient.periNoVitK || patient.umbilicalRed || patient.hypothermia ||
      patient.apneaCyanosis || patient.fever || patient.poorPerfusion ||
      patient.pallor || patient.abdDistension || patient.biliousVomit ||
      (patient.alertness && patient.alertness !== 'alert') ||
      (patient.intakeStatus && patient.intakeStatus !== 'normal')
    );
    const benignMaternalOnly = Boolean(
      patient.periCrackedNipple && !neoDanger &&
      !massiveHem && !massiveHez && !trueMelena &&
      patient.hematemesisAmt !== 'moderate' && patient.hematocheziaAmt !== 'moderate'
    );
    if (neoDanger || (anyRoute && !benignMaternalOnly)) {
      const nParts = [];
      if (patient.periNoVitK) nParts.push('ไม่แน่ใจหรือไม่ได้ฉีดวิตามินเคแรกคลอด');
      if (patient.umbilicalRed) nParts.push('สะดือบวมแดง/เลือดซึมสะดือ');
      if (patient.hypothermia) nParts.push('ตัวเย็นผิดปกติ');
      if (patient.apneaCyanosis) nParts.push('หยุดหายใจเป็นช่วงๆ/ปากเขียวคล้ำ');
      if (patient.fever) nParts.push('ทารกแรกเกิดมีไข้');
      if (patient.alertness && patient.alertness !== 'alert') nParts.push('ซึม/ร้องงอแงผิดปกติ');
      if (patient.intakeStatus && patient.intakeStatus !== 'normal') nParts.push('ดูดนมได้น้อยลงหรือดูดไม่ได้');
      if (anyRoute && !nParts.length) nParts.push('มีอาการเลือดออกทางเดินอาหารในทารก ≤ 1 เดือน');
      flags.push({
        key: 'pgb_rf_neonatal_gi_bleed_vkdb',
        textTh: `ภาวะเลือดออกทางเดินอาหารในทารกแรกเกิด (≤ 1 เดือน) หรือสงสัย VKDB/Sepsis: ${nParts.join(', ')}`,
        risk: 'เสี่ยง Vitamin K Deficiency Bleeding (VKDB), Neonatal Sepsis หรือ NEC ต้องตรวจ Apt test/PT/INR, CBC ให้ Vitamin K ฉีด และเฝ้าระวังใกล้ชิด',
        triageLevel: (patient.periNoVitK || patient.umbilicalRed || patient.hypothermia || patient.apneaCyanosis || patient.fever || patient.poorPerfusion || patient.alertness === 'unresponsive_syncope') ? 1 : 2
      });
    }
  }

  // 6. Coagulopathy / Severe Dengue / Henoch-Schonlein Purpura (HSP)
  const hspOrPurpura = Boolean(
    patient.petechiae && (
      patient.abdPain ||
      (isGt1y && patient.arthralgia) ||
      petTypes.includes('palpable_legs_buttocks') ||
      anyRoute
    )
  );
  const epistaxisOrGum = Boolean(patient.epistaxisGum && (anyRoute || patient.fever || patient.petechiae));
  const febrileBleed = Boolean(patient.fever && (patient.routeHematemesis || trueMelena || patient.petechiae));
  if (patient.riskBleedingDisorder || hspOrPurpura || epistaxisOrGum || febrileBleed) {
    const cParts = [];
    if (patient.riskBleedingDisorder) cParts.push('มีโรคเลือดออกง่ายหยุดยาก');
    if (hspOrPurpura) cParts.push('จุดจ้ำเลือดตามตัว/จ้ำเลือดนูนที่ขาหรือก้นร่วมกับปวดท้องหรือเลือดออก');
    if (epistaxisOrGum) cParts.push('เลือดกำเดาไหล/เลือดออกไรฟันร่วมกับเลือดออกทางเดินอาหารหรือไข้');
    if (febrileBleed && !hspOrPurpura && !epistaxisOrGum) cParts.push('มีไข้ร่วมกับอาเจียนเป็นเลือด/ถ่ายดำ/จุดจ้ำเลือด');
    flags.push({
      key: 'pgb_rf_coagulopathy_dengue_hsp',
      textTh: `ภาวะเลือดออกผิดปกติ ไข้เลือดออกรุนแรง หรือหลอดเลือดอักเสบ (HSP): ${cParts.join(', ')}`,
      risk: 'เสี่ยง Coagulopathy, Dengue Hemorrhagic Shock หรือ HSP กับ GI Bleeding/Intussusception ต้องเจาะ CBC, Coagulogram และติดตาม HCT/V/S',
      triageLevel: (patient.poorPerfusion || patient.pallor || patient.tachyDyspnea) ? 1 : 2
    });
  }

  // 7. Painless Brisk Hematochezia (Meckel's Diverticulum) or Febrile Dysentery
  const meckelPattern = Boolean(
    patient.routeHematochezia &&
    (patient.hematocheziaAmt === 'moderate' || patient.hematocheziaAmt === 'large') &&
    !patient.constipation &&
    !hezChars.includes('surface_streak') &&
    !patient.riskPseudoFood
  );
  const febrileDysentery = Boolean(patient.fever && patient.routeHematochezia && (currantStool || patient.abdPain));
  if (meckelPattern || febrileDysentery) {
    const mParts = [];
    if (meckelPattern) mParts.push('ถ่ายเป็นเลือดสดปริมาณปานกลางถึงมากโดยไม่มีท้องผูก/เบ่งถ่ายแข็ง');
    if (febrileDysentery) mParts.push('มีไข้ร่วมกับถ่ายเป็นเลือด/มูกเลือดและปวดท้อง');
    flags.push({
      key: 'pgb_rf_meckel_brisk_painless_or_dysentery',
      textTh: `สงสัย Meckel's Diverticulum หรือลำไส้อักเสบติดเชื้อรุนแรง: ${mParts.join(', ')}`,
      risk: 'เสี่ยงเสียเลือดต่อเนื่องจาก Meckel\'s Diverticulum, Juvenile Polyp หรือ Invasive Bacterial Enterocolitis ควรเจาะ CBC/Group-Match และประเมินให้สารน้ำ',
      triageLevel: 2
    });
  }

  // 8. Severe Dehydration / Inability to Feed / Anuria
  if (patient.intakeStatus === 'unable_vomit_all' || patient.urineStatus === 'anuria_6_8h') {
    const dParts = [];
    if (patient.intakeStatus === 'unable_vomit_all') dParts.push('ดูดนม/กินดื่มไม่ได้เลยหรืออาเจียนออกหมด');
    if (patient.urineStatus === 'anuria_6_8h') dParts.push('ไม่ปัสสาวะเลยเกิน 6–8 ชั่วโมง');
    flags.push({
      key: 'pgb_rf_severe_dehydration_anuria',
      textTh: `ภาวะขาดน้ำรุนแรงหรือกินไม่ได้เลย: ${dParts.join(', ')}`,
      risk: 'เสี่ยงภาวะขาดน้ำ ขาดสารน้ำ และน้ำตาลในเลือดต่ำร่วมกับการเสียเลือด ต้องให้สารน้ำทางหลอดเลือดดำทันที',
      triageLevel: patient.alertness !== 'alert' ? 1 : 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP20 / C-AP21) ---
function updatePediatricGiBleedOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricGiBleedRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = pgbConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte1m, is1mTo1y, isLte1y, isGt1y } = getPgbAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PGB_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PGB_LABELS.ageStage[subStage] || 'เด็กอายุ < 10 ปี') : 'เด็กอายุ < 10 ปี';

  const unitTh = PGB_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  // Bleeding route details
  const routeSummaries = [];
  if (patient.routeHematemesis) {
    const hChars = (Array.isArray(patient.hematemesisChars) ? patient.hematemesisChars : []).map(v => PGB_LABELS.hematemesisChar[v] || v);
    const hAmt = PGB_LABELS.hematemesisAmt[patient.hematemesisAmt] || '';
    const bits = [];
    if (patient.hematemesisFreq) bits.push(`${patient.hematemesisFreq} ครั้ง`);
    if (hChars.length > 0) bits.push(hChars.join(', '));
    if (hAmt) bits.push(`ปริมาณ${hAmt}`);
    routeSummaries.push(`อาเจียนเป็นเลือด/กากกาแฟ${bits.length ? ` (${bits.join(' | ')})` : ''}`);
  }
  if (patient.routeMelena) {
    const mChars = (Array.isArray(patient.melenaChars) ? patient.melenaChars : []).map(v => PGB_LABELS.melenaChar[v] || v);
    const bits = [];
    if (patient.melenaFreq) bits.push(`${patient.melenaFreq} ครั้ง`);
    if (mChars.length > 0) bits.push(mChars.join(', '));
    routeSummaries.push(`ถ่ายอุจจาระสีดำเหนียว${bits.length ? ` (${bits.join(' | ')})` : ''}`);
  }
  if (patient.routeHematochezia) {
    const zChars = (Array.isArray(patient.hematocheziaChars) ? patient.hematocheziaChars : []).map(v => PGB_LABELS.hematocheziaChar[v] || v);
    const zAmt = PGB_LABELS.hematocheziaAmt[patient.hematocheziaAmt] || '';
    const bits = [];
    if (patient.hematocheziaFreq) bits.push(`${patient.hematocheziaFreq} ครั้ง`);
    if (zChars.length > 0) bits.push(zChars.join(', '));
    if (zAmt) bits.push(`ปริมาณ${zAmt}`);
    routeSummaries.push(`ถ่ายเป็นเลือดสด/มูกเลือด${bits.length ? ` (${bits.join(' | ')})` : ''}`);
  }
  const routeStr = routeSummaries.length > 0 ? routeSummaries.join('; ') : 'ไม่ได้ระบุช่องทางเลือดออก';

  const alertStr = PGB_LABELS.alertness[patient.alertness] || 'ไม่ได้ระบุ';
  const intakeMap = isLte1y ? PGB_LABELS.intakeInfant : PGB_LABELS.intakeChild;
  const intakeStr = intakeMap[patient.intakeStatus] || 'ไม่ได้ระบุ';
  const intakeFieldTitle = isLte1y ? 'การดูดนม' : 'การกินดื่ม';
  const urineStr = PGB_LABELS.urineStatus[patient.urineStatus] || 'ไม่ได้ระบุ';
  const npoStr = patient.npoUnknown
    ? 'จำเวลาอาหาร/น้ำ/นมมื้อสุดท้ายไม่ได้'
    : (patient.npoTime ? `มื้อสุดท้ายเวลา ${patient.npoTime} น.` : 'ไม่ได้ระบุ');

  const positives = [];
  const negatives = [];

  // 2.1 GI & Abdominal Symptoms
  const anyGi = Boolean(
    patient.abdPain || patient.biliousVomit || patient.abdDistension ||
    patient.constipation || patient.jaundiceAscites ||
    (isLte1m && patient.umbilicalRed) ||
    (is1mTo1y && (patient.legsUp || patient.cmpaRash)) ||
    (isGt1y && (patient.epigastricPain || patient.dysphagia))
  );
  if (anyGi || patient.pgbGiNone) {
    if (patient.abdPain) {
      const locs = (Array.isArray(patient.abdLocs) ? patient.abdLocs : []).map(l => PGB_LABELS.abdLoc[l] || l);
      if (patient.abdLocOtherText) locs.push(patient.abdLocOtherText);
      const pat = PGB_LABELS.abdPattern[patient.abdPattern] || '';
      const bits = [];
      if (locs.length > 0) bits.push(`ตำแหน่ง${locs.join(', ')}`);
      if (pat) bits.push(pat);
      positives.push(`ปวดท้อง/ร้องกวนงอขา${bits.length ? ` (${bits.join(' | ')})` : ''}`);
    } else negatives.push('ไม่ปวดท้องและไม่ร้องกวนงอขา');

    if (patient.biliousVomit) positives.push('อาเจียนพุ่ง / สีเขียวเข้ม');
    else negatives.push('ไม่มีอาเจียนพุ่งหรือสีเขียวเข้ม');

    if (patient.abdDistension) positives.push('ท้องอืดตึง / แน่นท้องมาก');
    else negatives.push('ท้องไม่อืดตึง');

    if (patient.constipation) positives.push('ท้องผูก / เบ่งถ่ายก้อนแข็งเจ็บก้น');
    else negatives.push('ไม่มีอาการท้องผูกเบ่งถ่ายก้อนแข็งเจ็บก้น');

    if (patient.jaundiceAscites) positives.push('ตาเหลือง / ตัวเหลือง / ท้องมาน');
    else negatives.push('ไม่มีตาเหลืองตัวเหลืองหรือท้องมาน');

    if (isLte1m) {
      if (patient.umbilicalRed) positives.push('สะดือบวมแดง / เลือดซึมสะดือ');
      else negatives.push('สะดือไม่บวมแดงและไม่มีเลือดซึม');
    }
    if (is1mTo1y) {
      if (patient.legsUp) positives.push('ร้องไห้งอขาเป็นพักๆ สลับซึมลง');
      else negatives.push('ไม่มีอาการร้องไห้งอขาเป็นพักๆ สลับซึมลง');
      if (patient.cmpaRash) positives.push('มีผื่นแพ้ / เพิ่งเปลี่ยนสูตรนม');
    }
    if (isGt1y) {
      if (patient.epigastricPain) positives.push('ปวดแสบลิ้นปี่ / คลื่นไส้บ่อย');
      if (patient.dysphagia) positives.push('กลืนเจ็บ / กลืนลำบาก / น้ำลายไหล');
      else negatives.push('ไม่มีกลืนเจ็บ กลืนลำบาก หรือน้ำลายไหล');
    }
  }

  // 2.2 Systemic Shock, Fever & Other Bleeding
  const anySys = Boolean(
    patient.poorPerfusion || patient.pallor || patient.tachyDyspnea ||
    patient.fever || patient.petechiae || patient.epistaxisGum ||
    (isLte1m && (patient.hypothermia || patient.apneaCyanosis)) ||
    (isGt1y && (patient.orthostatic || patient.arthralgia))
  );
  if (anySys || patient.pgbSysNone) {
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');

    if (patient.pallor) positives.push('ตัวซีดลงชัดเจน / ปากซีด');
    else negatives.push('ไม่มีอาการตัวซีดหรือปากซีดชัดเจน');

    if (patient.tachyDyspnea) positives.push('หายใจเร็ว / หอบเหนื่อย / ใจสั่น');
    else negatives.push('ไม่มีหายใจเร็ว หอบเหนื่อย หรือใจสั่น');

    if (patient.fever) {
      const fDetails = [];
      if (patient.feverTempNotMeasured) fDetails.push('ไม่ได้วัดปรอท');
      else if (patient.feverTemp) fDetails.push(`ไข้สูงสุด ${patient.feverTemp} °C`);
      if (patient.feverDays) fDetails.push(`เป็นมา ${patient.feverDays} วัน`);
      const fCare = [];
      if (patient.feverSponging) fCare.push('เช็ดตัวลดไข้');
      if (patient.feverAntipyretic) fCare.push(`ให้ยาลดไข้แล้ว${patient.antipyreticText ? ` (${patient.antipyreticText})` : ''}`);
      if (patient.feverCareNone && fCare.length === 0) fCare.push('ยังไม่ได้เช็ดตัวหรือให้ยาลดไข้');
      if (fCare.length > 0) fDetails.push(`การลดไข้: ${fCare.join(', ')}`);
      positives.push(`มีไข้/ตัวร้อน${fDetails.length ? ` (${fDetails.join(' | ')})` : ''}`);
    } else negatives.push('ไม่มีไข้');

    if (patient.petechiae) {
      const pList = (Array.isArray(patient.petechiaeTypes) ? patient.petechiaeTypes : []).map(pt => PGB_LABELS.petechiaeType[pt] || pt);
      positives.push(`จุดจ้ำเลือดตามตัว/ขาหรือก้น${pList.length ? ` (${pList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีจุดจ้ำเลือดตามตัว ขา หรือก้น');

    if (patient.epistaxisGum) positives.push('เลือดกำเดาไหล / เลือดออกตามไรฟัน');
    else negatives.push('ไม่มีเลือดกำเดาไหลหรือเลือดออกตามไรฟัน');

    if (isLte1m) {
      if (patient.hypothermia) positives.push('ตัวเย็นผิดปกติ');
      else negatives.push('ไม่มีตัวเย็นผิดปกติ');
      if (patient.apneaCyanosis) positives.push('หยุดหายใจเป็นช่วงๆ / ปากเขียวคล้ำ');
      else negatives.push('ไม่มีหยุดหายใจหรือปากเขียวคล้ำ');
    }
    if (isGt1y) {
      if (patient.orthostatic) positives.push('เวียนศีรษะ / หน้ามืดเวลาลุกยืน');
      else negatives.push('ไม่มีเวียนศีรษะหรือหน้ามืดเวลาลุกยืน');
      if (patient.arthralgia) positives.push('ปวดข้อ / ข้อบวม');
    }
  }

  // 3.1 Perinatal & Maternal History (<= 1 year only)
  const anyPeri = isLte1y && Boolean(
    patient.periPreterm || patient.periLbw || patient.periNicu ||
    (isLte1m && (patient.periNoVitK || patient.periCrackedNipple)) ||
    patient.pgbPeriNone
  );
  if (anyPeri) {
    if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
    if (patient.periLbw) positives.push('น้ำหนักแรกคลอดน้อย (< 2,500 กรัม)');
    if (patient.periNicu) positives.push('เคยนอน ICU ทารกแรกเกิด');
    if (isLte1m && patient.periNoVitK) positives.push('ไม่แน่ใจหรือไม่ได้ฉีดวิตามินเคแรกคลอด');
    if (isLte1m && patient.periCrackedNipple) positives.push('หัวนมมารดาแตกมีเลือดออก');
    if (patient.pgbPeriNone && !patient.periPreterm && !patient.periLbw && !patient.periNicu && !(isLte1m && (patient.periNoVitK || patient.periCrackedNipple))) {
      negatives.push('ปฏิเสธประวัติเสี่ยงแรกคลอด คลอดก่อนกำหนด และไม่ได้ฉีดวิตามินเค');
    }
  }

  // 3.2 Underlying Risks, Meds, FB & Pseudo-GI Bleed
  const anyRisk = Boolean(
    patient.riskLiver || patient.riskBleedingDisorder || patient.riskCongenital ||
    patient.riskNsaidSteroid || patient.riskFbButton || patient.riskPseudoFood ||
    patient.riskPrevGiProc || (isGt1y && (patient.riskRetching || patient.riskSickContact)) ||
    patient.pgbRiskNone
  );
  if (anyRisk) {
    if (patient.riskLiver) positives.push('มีโรคตับเรื้อรัง / ท่อน้ำดีตีบ');
    if (patient.riskBleedingDisorder) positives.push('มีโรคเลือดออกง่ายหยุดยาก');
    if (patient.riskCongenital) positives.push(`มีโรคประจำตัวตั้งแต่เกิด${patient.congenitalText ? ` (${patient.congenitalText})` : ''}`);
    if (patient.riskNsaidSteroid) positives.push(`ทานยาแก้ปวดลดไข้กลุ่มไอบูโพรเฟน/ยาสเตียรอยด์${patient.nsaidText ? ` (${patient.nsaidText})` : ''}`);
    if (patient.riskFbButton) positives.push(`สงสัยกลืนถ่านกระดุม/ของมีคม/สารกัดกร่อน${patient.fbButtonText ? ` (${patient.fbButtonText})` : ''}`);
    if (patient.riskPseudoFood) {
      const psList = (Array.isArray(patient.pseudoItems) ? patient.pseudoItems : []).map(ps => PGB_LABELS.pseudoItem[ps] || ps);
      if (patient.pseudoOtherText) psList.push(patient.pseudoOtherText);
      positives.push(`กินอาหารหรือยาที่ทำให้อุจจาระสีแดง/ดำ${psList.length ? ` (${psList.join(', ')})` : ''}`);
    }
    if (patient.riskPrevGiProc) positives.push(`เคยส่องกล้องหรือผ่าตัดทางเดินอาหารมาก่อน${patient.prevGiProcText ? ` (${patient.prevGiProcText})` : ''}`);
    if (isGt1y && patient.riskRetching) positives.push('อาเจียนรุนแรงหลายครั้งก่อนมีเลือดปน');
    if (isGt1y && patient.riskSickContact) positives.push('คนใกล้ชิดมีอาการท้องเสีย / ถ่ายเป็นมูกเลือด');
    if (
      patient.pgbRiskNone && !patient.riskLiver && !patient.riskBleedingDisorder && !patient.riskCongenital &&
      !patient.riskNsaidSteroid && !patient.riskFbButton && !patient.riskPseudoFood && !patient.riskPrevGiProc &&
      !(isGt1y && (patient.riskRetching || patient.riskSickContact))
    ) {
      negatives.push('ปฏิเสธโรคตับเรื้อรัง โรคเลือดออกง่าย การทานยากลุ่มไอบูโพรเฟน/สเตียรอยด์ และการกลืนถ่านกระดุม/ของมีคม');
    }
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PGB_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
  const docNotes = patient.doctor_notes || {};
  const medsText = (!patient.currentMeds || patient.currentMeds === 'ไม่ได้ระบุ') ? 'ไม่ได้ระบุ' : patient.currentMeds;
  const udArr = Array.isArray(patient.underlying) ? patient.underlying : [];
  const udExplicitDeny = udArr.some(u => u && (u.includes('ปฏิเสธ') || u === 'ไม่มี' || u === 'ไม่มีโรคประจำตัว'));
  const filteredUd = udArr.filter(u => u && !u.includes('ปฏิเสธ') && u !== 'ไม่มี' && u !== 'ไม่มีโรคประจำตัว');
  const udDisplay = filteredUd.length > 0
    ? filteredUd.join(', ')
    : ((patient.hospRecordStatus === 'self' || patient.hospRecordStatus === 'additional' || udExplicitDeny) ? 'ปฏิเสธ' : 'ไม่ได้ระบุ');
  const allergyDisplay = (!patient.drugAllergy || patient.drugAllergy === 'ไม่ได้ระบุ')
    ? 'ไม่ได้ระบุ'
    : ((patient.drugAllergy.includes('ปฏิเสธ') || patient.drugAllergy === 'ไม่มี') ? 'ปฏิเสธ' : patient.drugAllergy);

  const defaultRapid = `[Chief Complaint (CC)]
อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• ช่องทางและลักษณะเลือดออก: ${routeStr}
• ระดับความรู้สึกตัว: ${alertStr}
• ${intakeFieldTitle}: ${intakeStr} | ปัสสาวะ 24 ชม.: ${urineStr}
• เวลางดน้ำ/อาหาร/นม (NPO Time): ${npoStr}

• Pertinent Positives:
${patient.pertinentPositives.map(p => `  - ${p}`).join('\n')}

• Pertinent Negatives:
${patient.pertinentNegatives.map(n => `  - ${n}`).join('\n')}

[Past Medical History & Medications]
• สถานะประวัติ ${typeof getHospitalShortNameTh === 'function' ? getHospitalShortNameTh() : 'รพ.ราชบุรี'}: ${hospLabel}
• โรคประจำตัวเด็ก (Pediatric U/D): ${udDisplay}
• ยาประจำตัว (Current Meds): ${medsText}
• ประวัติแพ้ยา/แพ้อาหาร (Allergies): ${allergyDisplay}

[Emergency Risk Assessment (Red Flags)]
${rfs.length > 0
  ? `🚩 RED FLAGS DETECTED:\n${rfs.map(rf => `  * ${rf.textTh}\n    ความเสี่ยง: ${rf.risk}`).join('\n')}`
  : '✓ ไม่พบสัญญาณเตือนวิกฤตเฉพาะหน้า (Low-Risk)'}
• ESI Triage Level: ESI ${patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4)}

[Doctor's Clinical Addendum & Exam]
• ประวัติเพิ่มเติม/แก้ไขโดยแพทย์: ${docNotes.additional_hpi || '-'}
• สัญญาณชีพและการตรวจร่างกาย: ${docNotes.physical_exam || '-'}
• การวินิจฉัยเบื้องต้น (Impression): ${docNotes.preliminary_dx || '-'}
• แผนการรักษา (Plan/Orders): ${docNotes.plan || '-'}`;

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการ${routeStr} เป็นมา ${durationText} ระดับความรู้สึกตัว: ${alertStr} ${intakeFieldTitle}: ${intakeStr} ปัสสาวะ: ${urineStr} (${npoStr})
อาการสำคัญที่พบ: ${patient.pertinentPositives.join(', ')}
อาการสำคัญที่ปฏิเสธ: ${patient.pertinentNegatives.join(', ')}
ประวัติสุขภาพ: โรคประจำตัวเด็ก ${udDisplay}, ยาประจำตัว ${medsText}, แพ้ยา ${allergyDisplay}${rfs.length > 0 ? `\n[แจ้งเตือนวิกฤตเด็ก]: ${rfs.map(rf => rf.textTh).join('; ')}` : ''}`;

  const jsonPayload = {
    '$schema': 'https://json-schema.org/draft/2020-12/schema',
    encounter: {
      hospital_site: (typeof getHospitalNameEn === 'function' ? getHospitalNameEn() : 'Ratchaburi Hospital'),
      queue_id: patient.queue_number || null,
      hn: patient.hn || null,
      patient_name: patient.name || null,
      age: patient.age !== undefined ? patient.age : null,
      age_unit: ageUnit,
      age_months: ageMonths,
      age_stage: subStage,
      weight_kg: patient.weightKg ?? null,
      gender: patient.gender || null,
      chief_complaint: 'pediatric_gi_bleed',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_gi_bleed_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      hematemesis: Boolean(patient.routeHematemesis),
      hematemesis_freq: patient.hematemesisFreq || null,
      hematemesis_chars: patient.hematemesisChars || [],
      hematemesis_amount: patient.hematemesisAmt || null,
      melena: Boolean(patient.routeMelena),
      melena_freq: patient.melenaFreq || null,
      melena_chars: patient.melenaChars || [],
      hematochezia: Boolean(patient.routeHematochezia),
      hematochezia_freq: patient.hematocheziaFreq || null,
      hematochezia_chars: patient.hematocheziaChars || [],
      hematochezia_amount: patient.hematocheziaAmt || null,
      alertness_level: patient.alertness || null,
      intake_status: patient.intakeStatus || null,
      urine_status: patient.urineStatus || null,
      npo_time: patient.npoUnknown ? 'unknown' : (patient.npoTime || null)
    },
    clinical_symptoms: {
      pertinent_positives: patient.pertinentPositives,
      pertinent_negatives: patient.pertinentNegatives
    },
    red_flags_detected: rfs.map(rf => ({ code: rf.key, label: rf.textTh, clinical_risk: rf.risk })),
    doctor_clinical_addendum: docNotes
  };

  patient.rapidHpi = patient.custom_rapid_note || defaultRapid;
  patient.narrativeHpi = patient.custom_narrative_note || defaultNarrative;
  patient.medicalJson = jsonPayload;

  const rapidBox = typeof document !== 'undefined' ? document.getElementById('rapidTextView') : null;
  if (rapidBox) rapidBox.value = patient.rapidHpi;
  const narrativeBox = typeof document !== 'undefined' ? document.getElementById('narrativeTextView') : null;
  if (narrativeBox) narrativeBox.value = patient.narrativeHpi;
  const jsonBox = typeof document !== 'undefined' ? document.getElementById('jsonViewer') : null;
  if (jsonBox) jsonBox.textContent = JSON.stringify(jsonPayload, null, 2);

  return { rapid: patient.rapidHpi, narrative: patient.narrativeHpi, json: jsonPayload };
}

// --- 3-Card Pediatric GI Bleeding Form HTML (Uniform Typography + Zero Default Bias) ---
const PGB_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="alert-triangle" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ลักษณะเลือดที่ออก ระยะเวลา และสภาพร่างกายเบื้องต้น</h2>
      <p class="text-xs text-slate-500">ช่องทางและปริมาณเลือดที่พบ การตื่นตัว การกินดื่ม และปัสสาวะ</p>
    </div>
  </div>

  <div id="pgbAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="pgbAgeStageBadgeText">ชุดคำถาม: เด็ก (&gt; 1 – 10 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการอาเจียนเป็นเลือด ถ่ายดำ หรือถ่ายเป็นเลือดมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="pgbDurationVal" min="1" max="1000" placeholder="เช่น 4" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="pgbDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
            <option value="minutes">นาที</option>
            <option value="hours" selected>ชั่วโมง</option>
            <option value="days">วัน</option>
            <option value="weeks">สัปดาห์</option>
            <option value="months">เดือน</option>
            <option value="years">ปี</option>
          </select>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 ช่องทางและลักษณะเลือดที่พบ (เลือกได้มากกว่า 1 ข้อ):</label>
      ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pgb_route_hematemesis', onchange: "handlePgbItemToggle(null,'pgb_route_hematemesis','pgbHematemesisBranch',{inputs:['pgbHematemesisFreq'],names:['pgbHematemesisChar'],radios:['pgbHematemesisAmt']})", title: pgbWrap('อาเจียนเป็นเลือด /', 'กากกาแฟ') },
        { id: 'pgb_route_melena', onchange: "handlePgbItemToggle(null,'pgb_route_melena','pgbMelenaBranch',{inputs:['pgbMelenaFreq'],names:['pgbMelenaChar']})", title: pgbWrap('ถ่ายอุจจาระ', 'สีดำเหนียว') },
        { id: 'pgb_route_hematochezia', onchange: "handlePgbItemToggle(null,'pgb_route_hematochezia','pgbHematocheziaBranch',{inputs:['pgbHematocheziaFreq'],names:['pgbHematocheziaChar'],radios:['pgbHematocheziaAmt']})", title: pgbWrap('ถ่ายเป็นเลือดสด /', 'มูกเลือด') }
      ])}

      <div id="pgbHematemesisBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
        <div class="flex items-center space-x-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800">จำนวนครั้งที่อาเจียนเป็นเลือด:</span>
          <input type="number" id="pgbHematemesisFreq" min="1" max="50" placeholder="เช่น 2" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
          <span class="text-xs sm:text-sm text-slate-600">ครั้ง</span>
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-700 mb-1.5">ลักษณะอาเจียนที่พบ:</span>
          ${renderPgbGrid('grid-cols-1 sm:grid-cols-2', [
            { name: 'pgbHematemesisChar', value: 'blood_streak', title: pgbWrap('ปนเส้นเลือดเล็กน้อย', 'หลังอาเจียนหนัก'), compact: true, bgWhite: true },
            { name: 'pgbHematemesisChar', value: 'coffee_ground', title: pgbWrap('สีดำคล้ายกากกาแฟ'), compact: true, bgWhite: true },
            { name: 'pgbHematemesisChar', value: 'bright_red', title: pgbWrap('เลือดสีแดงสด'), compact: true, bgWhite: true },
            { name: 'pgbHematemesisChar', value: 'red_clots', title: pgbWrap('เลือดสดปนลิ่มเลือด'), compact: true, bgWhite: true }
          ])}
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-700 mb-1.5">ปริมาณเลือดโดยประมาณต่อครั้ง:</span>
          ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'pgbHematemesisAmt', value: 'small', title: pgbWrap('เล็กน้อย', '(ติดคราบ /', '< 1 ช้อนโต๊ะ)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pgbHematemesisAmt', value: 'moderate', title: pgbWrap('ปานกลาง', '(1–3 ช้อนโต๊ะ)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pgbHematemesisAmt', value: 'large', title: pgbWrap('มาก (เกินครึ่งแก้ว', '/ พุ่งเต็มพื้น)'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>

      <div id="pgbMelenaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
        <div class="flex items-center space-x-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800">จำนวนครั้งที่ถ่ายดำ:</span>
          <input type="number" id="pgbMelenaFreq" min="1" max="50" placeholder="เช่น 2" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
          <span class="text-xs sm:text-sm text-slate-600">ครั้ง</span>
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-700 mb-1.5">ลักษณะอุจจาระที่พบ:</span>
          ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
            { name: 'pgbMelenaChar', value: 'tarry_black', title: pgbWrap('ดำสนิทเหนียว', 'คล้ายยางมะตอย'), compact: true, bgWhite: true },
            { name: 'pgbMelenaChar', value: 'foul_odor', title: pgbWrap('กลิ่นเหม็นคาวรุนแรง'), compact: true, bgWhite: true },
            { name: 'pgbMelenaChar', value: 'dark_green_brown', title: pgbWrap('สีคล้ำปนเขียว', 'หรือน้ำตาลเข้ม'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>

      <div id="pgbHematocheziaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
        <div class="flex items-center space-x-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800">จำนวนครั้งที่ถ่ายเป็นเลือด:</span>
          <input type="number" id="pgbHematocheziaFreq" min="1" max="50" placeholder="เช่น 2" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
          <span class="text-xs sm:text-sm text-slate-600">ครั้ง</span>
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-700 mb-1.5">ลักษณะเลือดที่พบ:</span>
          ${renderPgbGrid('grid-cols-1 sm:grid-cols-2', [
            { name: 'pgbHematocheziaChar', value: 'surface_streak', title: pgbWrap('เลือดสดเคลือบผิว', '/ ติดกระดาษชำระ'), compact: true, bgWhite: true },
            { name: 'pgbHematocheziaChar', value: 'dripping_after', title: pgbWrap('เลือดสดหยดตามหลัง', 'อุจจาระ'), compact: true, bgWhite: true },
            { name: 'pgbHematocheziaChar', value: 'currant_mucus', title: pgbWrap('มูกปนเลือด /', 'สีแดงคล้ำคล้ายแยม'), compact: true, bgWhite: true },
            { name: 'pgbHematocheziaChar', value: 'brisk_clots', title: pgbWrap('เลือดสดปริมาณมาก', 'หรือลิ่มเลือด'), compact: true, bgWhite: true }
          ])}
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-700 mb-1.5">ปริมาณเลือดโดยประมาณ:</span>
          ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'pgbHematocheziaAmt', value: 'small', title: pgbWrap('เล็กน้อย', '(ติดคราบ /', 'หยดเล็กน้อย)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pgbHematocheziaAmt', value: 'moderate', title: pgbWrap('ปานกลาง', '(เปื้อนผ้าอ้อม /', 'โถส้วม)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pgbHematocheziaAmt', value: 'large', title: pgbWrap('มาก (ชุ่มผ้าอ้อม', '/ แดงเต็มโถ)'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>
    </div>

    <div class="space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ระดับความรู้สึกตัวในขณะนี้:</label>
        ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pgbAlertness', value: 'alert', title: pgbWrap('รู้สึกตัวดี /', 'ตอบสนองปกติ') },
          { kind: 'radio', name: 'pgbAlertness', value: 'lethargic_irritable', title: pgbWrap('ซึม อ่อนเพลีย /', 'ร้องงอแงมาก') },
          { kind: 'radio', name: 'pgbAlertness', value: 'unresponsive_syncope', title: pgbWrap('ซึมมาก ปลุกตื่นยาก', '/ หน้ามืดเป็นลม') }
        ])}
      </div>
      <div>
        <label id="pgbIntakeLabel" class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การรับประทานอาหารและน้ำในขณะนี้:</label>
        ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pgbIntake', value: 'normal', labelSpanId: 'pgbIntakeNormalText', title: pgbWrap('กินดื่มได้', 'ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'pgbIntake', value: 'decreased', labelSpanId: 'pgbIntakeDecreasedText', title: pgbWrap('กินดื่มได้', 'น้อยลงมาก') },
          { kind: 'radio', name: 'pgbIntake', value: 'unable_vomit_all', labelSpanId: 'pgbIntakeUnableText', title: pgbWrap('กินไม่ได้เลย /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ปัสสาวะ / ผ้าอ้อมเปียกใน 24 ชม. ล่าสุด:</label>
        ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pgbUrine', value: 'normal', title: pgbWrap('ปัสสาวะปกติ') },
          { kind: 'radio', name: 'pgbUrine', value: 'decreased_dark', title: pgbWrap('ปัสสาวะน้อยลง /', 'สีเข้ม') },
          { kind: 'radio', name: 'pgbUrine', value: 'anuria_6_8h', title: pgbWrap('ไม่ปัสสาวะเลย', 'เกิน 6–8 ชม.') }
        ])}
      </div>
    </div>
  </div>
</div>`;

const PGB_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับภาวะเลือดออก</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับผู้ป่วยในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 อาการทางเดินอาหารและช่องท้อง -->
  <div class="py-4 border-b border-slate-100">
    ${renderPgbSysHeader('utensils', 'text-amber-600', '2.1 อาการทางเดินอาหารและช่องท้อง', 'pgb_sx_gi_none', "handlePgbGroupNone('pgb_sx_gi_none',['pgb_sx_abd_pain','pgb_sx_bilious_vomit','pgb_sx_distension','pgb_sx_constipation','pgb_sx_jaundice_ascites','pgb_sx_umbilical','pgb_sx_legs_up','pgb_sx_cmpa_rash','pgb_sx_epigastric','pgb_sx_dysphagia'],[{wrap:'pgbAbdPainBranch',clearNames:['pgbAbdLoc'],clearRadios:['pgbAbdPattern'],clearChecks:['pgb_abd_loc_other_chk'],clearInputs:['pgb_abd_loc_other_text']},{wrap:'pgb_abd_loc_other_wrap'}])")}
    ${renderPgbGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pgb_sx_abd_pain', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_abd_pain','pgbAbdPainBranch',{names:['pgbAbdLoc'],radios:['pgbAbdPattern'],checks:['pgb_abd_loc_other_chk'],wraps:['pgb_abd_loc_other_wrap'],inputs:['pgb_abd_loc_other_text']})", title: pgbWrap('ปวดท้อง /', 'ร้องกวนงอขา') },
      { id: 'pgb_sx_bilious_vomit', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_bilious_vomit')", title: pgbWrap('อาเจียนพุ่ง /', 'สีเขียวเข้ม') },
      { id: 'pgb_sx_distension', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_distension')", title: pgbWrap('ท้องอืดตึง /', 'แน่นท้องมาก') },
      { id: 'pgb_sx_constipation', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_constipation')", title: pgbWrap('ท้องผูก / เบ่งถ่าย', 'ก้อนแข็งเจ็บก้น') },
      { id: 'pgb_sx_jaundice_ascites', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_jaundice_ascites')", title: pgbWrap('ตาเหลือง /', 'ตัวเหลือง /', 'ท้องมาน') },
      { wrapId: 'pgb_card_umbilical', id: 'pgb_sx_umbilical', hidden: true, onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_umbilical')", title: pgbWrap('สะดือบวมแดง /', 'เลือดซึมสะดือ') },
      { wrapId: 'pgb_card_legs_up', id: 'pgb_sx_legs_up', hidden: true, onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_legs_up')", title: pgbWrap('ร้องไห้งอขา', 'เป็นพักๆ สลับซึมลง') },
      { wrapId: 'pgb_card_cmpa_rash', id: 'pgb_sx_cmpa_rash', hidden: true, onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_cmpa_rash')", title: pgbWrap('ผื่นแพ้ /', 'เพิ่งเปลี่ยนสูตรนม') },
      { wrapId: 'pgb_card_epigastric', id: 'pgb_sx_epigastric', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_epigastric')", title: pgbWrap('ปวดแสบลิ้นปี่ /', 'คลื่นไส้บ่อย') },
      { wrapId: 'pgb_card_dysphagia', id: 'pgb_sx_dysphagia', onchange: "handlePgbItemToggle('pgb_sx_gi_none','pgb_sx_dysphagia')", title: pgbWrap('กลืนเจ็บ /', 'กลืนลำบาก /', 'น้ำลายไหล') }
    ])}

    <div id="pgbAbdPainBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div>
        <span class="block text-xs font-bold text-slate-700 mb-1.5">ตำแหน่งที่ปวดท้อง:</span>
        ${renderPgbGrid('grid-cols-2 sm:grid-cols-3', [
          { name: 'pgbAbdLoc', value: 'epigastric', title: pgbWrap('ลิ้นปี่'), compact: true, bgWhite: true },
          { name: 'pgbAbdLoc', value: 'periumbilical', title: pgbWrap('รอบสะดือ'), compact: true, bgWhite: true },
          { name: 'pgbAbdLoc', value: 'lower_abd', title: pgbWrap('ท้องน้อย'), compact: true, bgWhite: true },
          { name: 'pgbAbdLoc', value: 'diffuse', title: pgbWrap('ทั่วท้อง'), compact: true, bgWhite: true },
          { id: 'pgb_abd_loc_other_chk', onchange: "handlePgbOtherChk('pgb_abd_loc_other_chk','pgb_abd_loc_other_wrap','pgb_abd_loc_other_text')", title: pgbWrap('อื่นๆ (ระบุตำแหน่ง', 'หรือลักษณะ)'), compact: true, bgWhite: true }
        ])}
        <div id="pgb_abd_loc_other_wrap" class="hidden mt-2">
          <input type="text" id="pgb_abd_loc_other_text" placeholder="ระบุตำแหน่งหรือลักษณะอาการปวดท้อง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        <span class="block text-xs font-bold text-slate-700 mb-1.5">ลักษณะการปวดท้อง:</span>
        ${renderPgbGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'pgbAbdPattern', value: 'colicky', title: pgbWrap('ปวดบิดเป็นพักๆ'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'pgbAbdPattern', value: 'constant', title: pgbWrap('ปวดตลอดเวลา'), compact: true, bgWhite: true }
        ])}
      </div>
    </div>
  </div>

  <!-- 2.2 สัญญาณเสียเลือด ไข้ และเลือดออกระบบอื่น -->
  <div class="pt-4">
    ${renderPgbSysHeader('activity', 'text-rose-600', '2.2 สัญญาณเสียเลือด ไข้ และเลือดออกระบบอื่น', 'pgb_sx_sys_none', "handlePgbGroupNone('pgb_sx_sys_none',['pgb_sx_poor_perfusion','pgb_sx_pallor','pgb_sx_tachy_dyspnea','pgb_sx_fever','pgb_sx_petechiae','pgb_sx_epistaxis_gum','pgb_sx_hypothermia','pgb_sx_apnea_cyanosis','pgb_sx_orthostatic','pgb_sx_arthralgia'],[{wrap:'pgbFeverBranch',clearInputs:['pgbFeverTemp','pgbFeverDays','pgb_antipyretic_text'],clearChecks:['pgbFeverTempNotMeasured','pgb_fever_care_none','pgb_fever_sponging','pgb_fever_antipyretic']},{wrap:'pgbAntipyreticWrap'},{wrap:'pgbPetechiaeBranch',clearNames:['pgbPetechiaeType']}])")}
    ${renderPgbGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pgb_sx_poor_perfusion', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_poor_perfusion')", title: pgbWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pgb_sx_pallor', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_pallor')", title: pgbWrap('ตัวซีดลงชัดเจน /', 'ปากซีด') },
      { id: 'pgb_sx_tachy_dyspnea', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_tachy_dyspnea')", title: pgbWrap('หายใจเร็ว /', 'หอบเหนื่อย / ใจสั่น') },
      { id: 'pgb_sx_fever', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_fever','pgbFeverBranch',{inputs:['pgbFeverTemp','pgbFeverDays','pgb_antipyretic_text'],checks:['pgbFeverTempNotMeasured','pgb_fever_care_none','pgb_fever_sponging','pgb_fever_antipyretic'],wraps:['pgbAntipyreticWrap']})", title: pgbWrap('มีไข้ / ตัวร้อน') },
      { id: 'pgb_sx_petechiae', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_petechiae','pgbPetechiaeBranch',{names:['pgbPetechiaeType']})", title: pgbWrap('จุดจ้ำเลือดตามตัว /', 'ขาหรือก้น') },
      { id: 'pgb_sx_epistaxis_gum', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_epistaxis_gum')", title: pgbWrap('เลือดกำเดาไหล /', 'เลือดออกไรฟัน') },
      { wrapId: 'pgb_card_hypothermia', id: 'pgb_sx_hypothermia', hidden: true, onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_hypothermia')", title: pgbWrap('ตัวเย็นผิดปกติ') },
      { wrapId: 'pgb_card_apnea_cyanosis', id: 'pgb_sx_apnea_cyanosis', hidden: true, onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_apnea_cyanosis')", title: pgbWrap('หยุดหายใจเป็นช่วงๆ', '/ ปากเขียวคล้ำ') },
      { wrapId: 'pgb_card_orthostatic', id: 'pgb_sx_orthostatic', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_orthostatic')", title: pgbWrap('เวียนศีรษะ /', 'หน้ามืดเวลาลุกยืน') },
      { wrapId: 'pgb_card_arthralgia', id: 'pgb_sx_arthralgia', onchange: "handlePgbItemToggle('pgb_sx_sys_none','pgb_sx_arthralgia')", title: pgbWrap('ปวดข้อ / ข้อบวม') }
    ])}

    <div id="pgbFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="pgbFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 38.8" oninput="if(this.value.trim()){var c=document.getElementById('pgbFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPgbOpt({ id: 'pgbFeverTempNotMeasured', onchange: 'handlePgbTempNotMeasured()', title: pgbWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">มีไข้มากี่วันแล้ว (วัน):</span>
          <input type="number" id="pgbFeverDays" min="1" max="60" placeholder="เช่น 2" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPgbSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'pgb_fever_care_none', "handlePgbGroupNone('pgb_fever_care_none',['pgb_fever_sponging','pgb_fever_antipyretic'],[{wrap:'pgbAntipyreticWrap',clearInputs:['pgb_antipyretic_text']}])", pgbWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPgbGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'pgb_fever_sponging', onchange: "handlePgbItemToggle('pgb_fever_care_none','pgb_fever_sponging')", title: pgbWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'pgb_fever_antipyretic', onchange: "handlePgbItemToggle('pgb_fever_care_none','pgb_fever_antipyretic','pgbAntipyreticWrap',{inputs:['pgb_antipyretic_text']})", title: pgbWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="pgbAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="pgb_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 07:00 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>

    <div id="pgbPetechiaeBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2">
      <span class="block text-xs font-bold text-slate-700 mb-1">ลักษณะจุดจ้ำเลือดที่พบ:</span>
      ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pgbPetechiaeType', value: 'pinpoint_body', title: pgbWrap('จุดแดงเล็กๆ', 'ตามลำตัว/แขนขา'), compact: true, bgWhite: true },
        { name: 'pgbPetechiaeType', value: 'palpable_legs_buttocks', title: pgbWrap('จ้ำเลือดนูน', 'ที่ขาหรือก้น'), compact: true, bgWhite: true },
        { name: 'pgbPetechiaeType', value: 'easy_bruising', title: pgbWrap('จ้ำเขียวช้ำง่าย', 'ตามตัว'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>
</div>`;

const PGB_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติเสี่ยง ยา/อาหารที่เกี่ยวข้อง เวลากินมื้อสุดท้าย และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติคลอด โรคประจำตัวเฉพาะทาง ยาที่ได้รับ สิ่งแปลกปลอม และ NPO Time</p>
    </div>
  </div>

  <!-- 3.1 ประวัติแรกคลอดและมารดา (แสดงเฉพาะอายุ <= 1 ปี) -->
  <div id="pgbPerinatalSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    ${renderPgbSysHeader('baby', 'text-sky-600', '3.1 ประวัติแรกคลอดและมารดา (เฉพาะอายุ ≤ 1 ปี)', 'pgb_peri_none', "handlePgbGroupNone('pgb_peri_none',['pgb_peri_preterm','pgb_peri_lbw','pgb_peri_nicu','pgb_peri_no_vitk','pgb_peri_cracked_nipple'])", pgbWrap('ไม่มีประวัติเสี่ยง', 'แรกคลอด'))}
    ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pgb_peri_preterm', onchange: "handlePgbItemToggle('pgb_peri_none','pgb_peri_preterm')", title: pgbWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)') },
      { id: 'pgb_peri_lbw', onchange: "handlePgbItemToggle('pgb_peri_none','pgb_peri_lbw')", title: pgbWrap('น้ำหนักแรกคลอดน้อย', '(< 2,500 กรัม)') },
      { id: 'pgb_peri_nicu', onchange: "handlePgbItemToggle('pgb_peri_none','pgb_peri_nicu')", title: pgbWrap('เคยนอน ICU', 'ทารกแรกเกิด') },
      { wrapId: 'pgb_card_no_vitk', id: 'pgb_peri_no_vitk', hidden: true, onchange: "handlePgbItemToggle('pgb_peri_none','pgb_peri_no_vitk')", title: pgbWrap('ไม่แน่ใจหรือ', 'ไม่ได้ฉีดวิตามินเค', 'แรกคลอด') },
      { wrapId: 'pgb_card_cracked_nipple', id: 'pgb_peri_cracked_nipple', hidden: true, onchange: "handlePgbItemToggle('pgb_peri_none','pgb_peri_cracked_nipple')", title: pgbWrap('หัวนมมารดาแตก', 'มีเลือดออก') }
    ])}
  </div>

  <!-- 3.2 โรคประจำตัวเฉพาะทาง ยา สาร และอาหารที่อาจเกี่ยวข้อง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPgbSysHeader('shield-alert', 'text-indigo-600', '3.2 โรคประจำตัวเฉพาะทาง ยา สาร และอาหารที่อาจเกี่ยวข้อง', 'pgb_sx_risk_none', "handlePgbGroupNone('pgb_sx_risk_none',['pgb_risk_liver','pgb_risk_bleeding_disorder','pgb_risk_congenital','pgb_risk_nsaid_steroid','pgb_risk_fb_button','pgb_risk_pseudo_food','pgb_risk_prev_gi_proc','pgb_risk_retching','pgb_risk_sick_contact'],[{wrap:'pgbCongenitalWrap',clearInputs:['pgb_congenital_text']},{wrap:'pgbNsaidWrap',clearInputs:['pgb_nsaid_text']},{wrap:'pgbFbButtonWrap',clearInputs:['pgb_fb_button_text']},{wrap:'pgbPseudoFoodBranch',clearNames:['pgbPseudoItem'],clearChecks:['pgb_pseudo_other_chk'],clearInputs:['pgb_pseudo_other_text']},{wrap:'pgb_pseudo_other_wrap'},{wrap:'pgbPrevGiProcWrap',clearInputs:['pgb_prev_gi_proc_text']}])", pgbWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
    ${renderPgbGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pgb_risk_liver', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_liver')", title: pgbWrap('โรคตับเรื้อรัง /', 'ท่อน้ำดีตีบ') },
      { id: 'pgb_risk_bleeding_disorder', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_bleeding_disorder')", title: pgbWrap('โรคเลือดออกง่าย', 'หยุดยาก') },
      { id: 'pgb_risk_congenital', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_congenital','pgbCongenitalWrap',{inputs:['pgb_congenital_text']})", title: pgbWrap('โรคประจำตัว', 'ตั้งแต่เกิด') },
      { id: 'pgb_risk_nsaid_steroid', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_nsaid_steroid','pgbNsaidWrap',{inputs:['pgb_nsaid_text']})", title: pgbWrap('ทานยาแก้ปวดลดไข้', 'กลุ่มไอบูโพรเฟน /', 'ยาสเตียรอยด์') },
      { id: 'pgb_risk_fb_button', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_fb_button','pgbFbButtonWrap',{inputs:['pgb_fb_button_text']})", title: pgbWrap('สงสัยกลืนถ่านกระดุม', '/ ของมีคม /', 'สารกัดกร่อน') },
      { id: 'pgb_risk_pseudo_food', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_pseudo_food','pgbPseudoFoodBranch',{names:['pgbPseudoItem'],checks:['pgb_pseudo_other_chk'],wraps:['pgb_pseudo_other_wrap'],inputs:['pgb_pseudo_other_text']})", title: pgbWrap('กินอาหารหรือยาที่ทำ', 'ให้อุจจาระสีแดง/ดำ') },
      { id: 'pgb_risk_prev_gi_proc', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_prev_gi_proc','pgbPrevGiProcWrap',{inputs:['pgb_prev_gi_proc_text']})", title: pgbWrap('เคยส่องกล้อง', 'หรือผ่าตัด', 'ทางเดินอาหาร') },
      { wrapId: 'pgb_card_retching', id: 'pgb_risk_retching', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_retching')", title: pgbWrap('อาเจียนรุนแรง', 'หลายครั้งก่อน', 'มีเลือดปน') },
      { wrapId: 'pgb_card_sick_contact', id: 'pgb_risk_sick_contact', onchange: "handlePgbItemToggle('pgb_sx_risk_none','pgb_risk_sick_contact')", title: pgbWrap('คนใกล้ชิดมีอาการ', 'ท้องเสีย / มูกเลือด') }
    ])}

    <div id="pgbCongenitalWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคประจำตัวตั้งแต่เกิด (ถ้าทราบ):</label>
      <input type="text" id="pgb_congenital_text" placeholder="เช่น โรคหัวใจ ลำไส้ผิดปกติตั้งแต่กำเนิด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pgbNsaidWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาและจำนวนวันที่ได้รับ:</label>
      <input type="text" id="pgb_nsaid_text" placeholder="เช่น ยาลดไข้สูงกลุ่มไอบูโพรเฟน 3 วัน, ยาสเตียรอยด์..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pgbFbButtonWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสิ่งของและเวลาที่สงสัยว่ากลืนเข้าไป:</label>
      <input type="text" id="pgb_fb_button_text" placeholder="เช่น สงสัยกลืนถ่านนาฬิกาเมื่อ 2 ชม. ก่อน, น้ำยาล้างห้องน้ำ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pgbPseudoFoodBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <span class="block text-xs font-bold text-slate-700">ระบุอาหารหรือยาที่ได้รับในช่วง 1–2 วันที่ผ่านมา:</span>
      ${renderPgbGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pgbPseudoItem', value: 'iron_supp', title: pgbWrap('ยาธาตุเหล็ก /', 'ยาบำรุงเลือด'), compact: true, bgWhite: true },
        { name: 'pgbPseudoItem', value: 'charcoal', title: pgbWrap('ยาผงถ่าน', 'แก้ท้องเสีย'), compact: true, bgWhite: true },
        { name: 'pgbPseudoItem', value: 'dragonfruit_beet', title: pgbWrap('แก้วมังกรแดง /', 'บีทรูท / ผักใบเขียว'), compact: true, bgWhite: true },
        { name: 'pgbPseudoItem', value: 'red_candy_drink', title: pgbWrap('ขนม / น้ำสีแดง /', 'ยาน้ำสีแดง'), compact: true, bgWhite: true },
        { id: 'pgb_pseudo_other_chk', onchange: "handlePgbOtherChk('pgb_pseudo_other_chk','pgb_pseudo_other_wrap','pgb_pseudo_other_text')", title: pgbWrap('อื่นๆ (ระบุ)'), compact: true, bgWhite: true }
      ])}
      <div id="pgb_pseudo_other_wrap" class="hidden mt-2">
        <input type="text" id="pgb_pseudo_other_text" placeholder="ระบุอาหารหรือยาที่สงสัย..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
    <div id="pgbPrevGiProcWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุประวัติการส่องกล้องหรือผ่าตัดทางเดินอาหาร:</label>
      <input type="text" id="pgb_prev_gi_proc_text" placeholder="เช่น เคยรัดเส้นเลือดหลอดอาหาร ผ่าตัดลำไส้..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 เวลารับประทานอาหาร น้ำ หรือนมครั้งสุดท้าย (NPO Time) -->
  <div class="pb-4 border-b border-slate-100">
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.3 เวลารับประทานอาหาร น้ำ หรือนมครั้งสุดท้าย (NPO Time):</label>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <input type="text" id="pgbNpoTime" data-universal-time="true" placeholder="เช่น 06:30 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('pgbNpoUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPgbOpt({ id: 'pgbNpoUnknown', onchange: 'handlePgbNpoUnknown()', title: pgbWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.4 อาการอื่นๆ ที่ต้องการแจ้งเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pgb_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PGB_FORM_HTML = `
<div id="pediatricGiBleedQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_gi_bleed">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>แนะนำให้งดอาหาร น้ำ และนมระหว่างรอตรวจ</strong> และหากถ่ายรูปอาเจียน ผ้าอ้อม หรืออุจจาระที่มีเลือดปนเก็บไว้ให้แพทย์ดูได้จะช่วยการประเมินได้ดีขึ้น</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> อาเจียนเป็นเลือดสดปริมาณมาก, ถ่ายเป็นเลือดสดหรือลิ่มเลือดจำนวนมาก, ซึมปลุกไม่ตื่น, หน้ามืดหรือตัวซีดมาก, ผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด, หรือสงสัยกลืนถ่านกระดุม/ของมีคม</p>
      </div>
    </div>
  </div>
  ${PGB_CARD1_HTML}
  ${PGB_CARD2_HTML}
  ${PGB_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_gi_bleed',
  recordCc: 'pediatric_gi_bleed',
  titleTh: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
  titleEn: 'Pediatric GI Bleeding (< 10 yrs)',
  icon: 'alert-triangle',
  sectionDomId: 'pediatricGiBleedQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="alert-triangle" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
  timeFields: ['pgbNpoTime'],
  branchIds: [
    'pgbHematemesisBranch', 'pgbMelenaBranch', 'pgbHematocheziaBranch',
    'pgbAbdPainBranch', 'pgb_abd_loc_other_wrap', 'pgbFeverBranch', 'pgbAntipyreticWrap',
    'pgbPetechiaeBranch', 'pgbPerinatalSection', 'pgbCongenitalWrap', 'pgbNsaidWrap',
    'pgbFbButtonWrap', 'pgbPseudoFoodBranch', 'pgb_pseudo_other_wrap', 'pgbPrevGiProcWrap'
  ],
  inputIdsToClear: [
    'pgbDurationVal', 'pgbHematemesisFreq', 'pgbMelenaFreq', 'pgbHematocheziaFreq',
    'pgb_abd_loc_other_text', 'pgbFeverTemp', 'pgbFeverDays', 'pgb_antipyretic_text',
    'pgb_congenital_text', 'pgb_nsaid_text', 'pgb_fb_button_text', 'pgb_pseudo_other_text',
    'pgb_prev_gi_proc_text', 'pgbNpoTime', 'pgb_other_free'
  ],
  formHtml: PGB_FORM_HTML,

  algorithm: {
    id: 'pediatric_gi_bleed',
    schemaCode: 'pediatric_gi_bleed',
    titleTh: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
    titleEn: 'Pediatric GI Bleeding (< 10 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Hemodynamic shock or massive GI bleed, button battery/caustic ingestion, intussusception/volvulus/NEC, variceal bleed with liver disease, neonatal <=1m VKDB/sepsis' },
      { level: 2, criteria: 'Stable upper GI bleed or melena, painless brisk hematochezia (Meckel), febrile dysentery, coagulopathy/HSP without shock, severe dehydration/anuria' },
      { level: 4, criteria: 'Alert child with small streak of bright red blood on hard stool (anal fissure), normal perfusion/intake/urine, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPgbAgeAdaptiveUi(ageRes.ageMonths);
  },

  onSelectForm() {
    applyPgbAgeAdaptiveUi(getCurrentPgbAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? pgbConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPgbAgeAdaptiveUi(m !== null ? m : getCurrentPgbAgeMonths());
  },

  resetForm() {
    ['pgbHematemesisAmt', 'pgbHematocheziaAmt', 'pgbAlertness', 'pgbIntake', 'pgbUrine', 'pgbAbdPattern'].forEach(n => setPgbRadioVal(n, ''));
    ['pgbHematemesisChar', 'pgbMelenaChar', 'pgbHematocheziaChar', 'pgbAbdLoc', 'pgbPetechiaeType', 'pgbPseudoItem'].forEach(n => setPgbCheckboxGroup(n, []));
    [
      'pgb_route_hematemesis', 'pgb_route_melena', 'pgb_route_hematochezia',
      'pgb_sx_gi_none', 'pgb_sx_abd_pain', 'pgb_abd_loc_other_chk', 'pgb_sx_bilious_vomit',
      'pgb_sx_distension', 'pgb_sx_constipation', 'pgb_sx_jaundice_ascites',
      'pgb_sx_umbilical', 'pgb_sx_legs_up', 'pgb_sx_cmpa_rash', 'pgb_sx_epigastric', 'pgb_sx_dysphagia',
      'pgb_sx_sys_none', 'pgb_sx_poor_perfusion', 'pgb_sx_pallor', 'pgb_sx_tachy_dyspnea',
      'pgb_sx_fever', 'pgbFeverTempNotMeasured', 'pgb_fever_care_none', 'pgb_fever_sponging', 'pgb_fever_antipyretic',
      'pgb_sx_petechiae', 'pgb_sx_epistaxis_gum', 'pgb_sx_hypothermia', 'pgb_sx_apnea_cyanosis',
      'pgb_sx_orthostatic', 'pgb_sx_arthralgia',
      'pgb_peri_none', 'pgb_peri_preterm', 'pgb_peri_lbw', 'pgb_peri_nicu', 'pgb_peri_no_vitk', 'pgb_peri_cracked_nipple',
      'pgb_sx_risk_none', 'pgb_risk_liver', 'pgb_risk_bleeding_disorder', 'pgb_risk_congenital',
      'pgb_risk_nsaid_steroid', 'pgb_risk_fb_button', 'pgb_risk_pseudo_food', 'pgb_pseudo_other_chk',
      'pgb_risk_prev_gi_proc', 'pgb_risk_retching', 'pgb_risk_sick_contact', 'pgbNpoUnknown'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePgbBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('pgbDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPgbAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = pgbConvertAgeToMonths(ageVal, ageUnit);
    const { isLte1m, is1mTo1y, isLte1y, isGt1y } = getPgbAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();
    const posInt = id => {
      const n = parseInt(val(id), 10);
      return (!isNaN(n) && n > 0) ? n : null;
    };

    const rawDur = parseFloat(val('pgbDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('pgbDurationUnit')?.value || 'hours';

    const routeHematemesis = chk('pgb_route_hematemesis');
    const routeMelena = chk('pgb_route_melena');
    const routeHematochezia = chk('pgb_route_hematochezia');
    const abdPain = chk('pgb_sx_abd_pain');
    const fever = chk('pgb_sx_fever');
    const feverTempNotMeasured = fever && chk('pgbFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('pgb_fever_antipyretic');
    const petechiae = chk('pgb_sx_petechiae');
    const npoUnknown = chk('pgbNpoUnknown');

    const riskCongenital = chk('pgb_risk_congenital');
    const riskNsaidSteroid = chk('pgb_risk_nsaid_steroid');
    const riskFbButton = chk('pgb_risk_fb_button');
    const riskPseudoFood = chk('pgb_risk_pseudo_food');
    const riskPrevGiProc = chk('pgb_risk_prev_gi_proc');

    const p = {
      id: ctx.recordId || `case-${Date.now()}`,
      queue_number: ctx.queueNumber || 'ER-NEW',
      hn: ctx.randomHn || '-',
      name: ctx.patientName || 'ไม่ระบุชื่อ',
      age: ageVal,
      ageUnit,
      ageDisplay: ctx.patientAgeDisplay || '',
      weightKg: ctx.weightKg !== undefined ? ctx.weightKg : null,
      gender: ctx.gender || 'ไม่ระบุ',
      chief_complaint: 'pediatric_gi_bleed',
      chief_complaint_title: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      routeHematemesis,
      hematemesisFreq: routeHematemesis ? posInt('pgbHematemesisFreq') : null,
      hematemesisChars: routeHematemesis ? getPgbCheckedVals('pgbHematemesisChar') : [],
      hematemesisAmt: routeHematemesis ? (getPgbRadioVal('pgbHematemesisAmt') || '') : '',
      routeMelena,
      melenaFreq: routeMelena ? posInt('pgbMelenaFreq') : null,
      melenaChars: routeMelena ? getPgbCheckedVals('pgbMelenaChar') : [],
      routeHematochezia,
      hematocheziaFreq: routeHematochezia ? posInt('pgbHematocheziaFreq') : null,
      hematocheziaChars: routeHematochezia ? getPgbCheckedVals('pgbHematocheziaChar') : [],
      hematocheziaAmt: routeHematochezia ? (getPgbRadioVal('pgbHematocheziaAmt') || '') : '',
      alertness: getPgbRadioVal('pgbAlertness') || '',
      intakeStatus: getPgbRadioVal('pgbIntake') || '',
      urineStatus: getPgbRadioVal('pgbUrine') || '',
      pgbGiNone: chk('pgb_sx_gi_none'),
      abdPain,
      abdLocs: abdPain ? getPgbCheckedVals('pgbAbdLoc') : [],
      abdLocOtherText: (abdPain && chk('pgb_abd_loc_other_chk')) ? val('pgb_abd_loc_other_text') : '',
      abdPattern: abdPain ? (getPgbRadioVal('pgbAbdPattern') || '') : '',
      biliousVomit: chk('pgb_sx_bilious_vomit'),
      abdDistension: chk('pgb_sx_distension'),
      constipation: chk('pgb_sx_constipation'),
      jaundiceAscites: chk('pgb_sx_jaundice_ascites'),
      umbilicalRed: isLte1m && chk('pgb_sx_umbilical'),
      legsUp: is1mTo1y && chk('pgb_sx_legs_up'),
      cmpaRash: is1mTo1y && chk('pgb_sx_cmpa_rash'),
      epigastricPain: isGt1y && chk('pgb_sx_epigastric'),
      dysphagia: isGt1y && chk('pgb_sx_dysphagia'),
      pgbSysNone: chk('pgb_sx_sys_none'),
      poorPerfusion: chk('pgb_sx_poor_perfusion'),
      pallor: chk('pgb_sx_pallor'),
      tachyDyspnea: chk('pgb_sx_tachy_dyspnea'),
      fever,
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('pgbFeverTemp') : '',
      feverDays: fever ? posInt('pgbFeverDays') : null,
      feverCareNone: fever && chk('pgb_fever_care_none'),
      feverSponging: fever && chk('pgb_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('pgb_antipyretic_text') : '',
      petechiae,
      petechiaeTypes: petechiae ? getPgbCheckedVals('pgbPetechiaeType') : [],
      epistaxisGum: chk('pgb_sx_epistaxis_gum'),
      hypothermia: isLte1m && chk('pgb_sx_hypothermia'),
      apneaCyanosis: isLte1m && chk('pgb_sx_apnea_cyanosis'),
      orthostatic: isGt1y && chk('pgb_sx_orthostatic'),
      arthralgia: isGt1y && chk('pgb_sx_arthralgia'),
      pgbPeriNone: isLte1y && chk('pgb_peri_none'),
      periPreterm: isLte1y && chk('pgb_peri_preterm'),
      periLbw: isLte1y && chk('pgb_peri_lbw'),
      periNicu: isLte1y && chk('pgb_peri_nicu'),
      periNoVitK: isLte1m && chk('pgb_peri_no_vitk'),
      periCrackedNipple: isLte1m && chk('pgb_peri_cracked_nipple'),
      pgbRiskNone: chk('pgb_sx_risk_none'),
      riskLiver: chk('pgb_risk_liver'),
      riskBleedingDisorder: chk('pgb_risk_bleeding_disorder'),
      riskCongenital,
      congenitalText: riskCongenital ? val('pgb_congenital_text') : '',
      riskNsaidSteroid,
      nsaidText: riskNsaidSteroid ? val('pgb_nsaid_text') : '',
      riskFbButton,
      fbButtonText: riskFbButton ? val('pgb_fb_button_text') : '',
      riskPseudoFood,
      pseudoItems: riskPseudoFood ? getPgbCheckedVals('pgbPseudoItem') : [],
      pseudoOtherText: (riskPseudoFood && chk('pgb_pseudo_other_chk')) ? val('pgb_pseudo_other_text') : '',
      riskPrevGiProc,
      prevGiProcText: riskPrevGiProc ? val('pgb_prev_gi_proc_text') : '',
      riskRetching: isGt1y && chk('pgb_risk_retching'),
      riskSickContact: isGt1y && chk('pgb_risk_sick_contact'),
      npoUnknown,
      npoTime: !npoUnknown ? val('pgbNpoTime') : '',
      otherSymptomsFree: val('pgb_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricGiBleedOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = pgbConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPgbAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePgbBranch(wrapId, Boolean(v));
    };

    setElVal('pgbDurationVal', patient.durationVal ?? '');
    setElVal('pgbDurationUnit', patient.durationUnit || 'hours');

    setElChk('pgb_route_hematemesis', patient.routeHematemesis, 'pgbHematemesisBranch');
    if (patient.routeHematemesis) {
      setElVal('pgbHematemesisFreq', patient.hematemesisFreq ?? '');
      setPgbCheckboxGroup('pgbHematemesisChar', patient.hematemesisChars);
      setPgbRadioVal('pgbHematemesisAmt', patient.hematemesisAmt);
    }

    setElChk('pgb_route_melena', patient.routeMelena, 'pgbMelenaBranch');
    if (patient.routeMelena) {
      setElVal('pgbMelenaFreq', patient.melenaFreq ?? '');
      setPgbCheckboxGroup('pgbMelenaChar', patient.melenaChars);
    }

    setElChk('pgb_route_hematochezia', patient.routeHematochezia, 'pgbHematocheziaBranch');
    if (patient.routeHematochezia) {
      setElVal('pgbHematocheziaFreq', patient.hematocheziaFreq ?? '');
      setPgbCheckboxGroup('pgbHematocheziaChar', patient.hematocheziaChars);
      setPgbRadioVal('pgbHematocheziaAmt', patient.hematocheziaAmt);
    }

    setPgbRadioVal('pgbAlertness', patient.alertness);
    setPgbRadioVal('pgbIntake', patient.intakeStatus);
    setPgbRadioVal('pgbUrine', patient.urineStatus);

    setElChk('pgb_sx_gi_none', patient.pgbGiNone);
    setElChk('pgb_sx_abd_pain', patient.abdPain, 'pgbAbdPainBranch');
    if (patient.abdPain) {
      setPgbCheckboxGroup('pgbAbdLoc', patient.abdLocs);
      setElChk('pgb_abd_loc_other_chk', Boolean(patient.abdLocOtherText), 'pgb_abd_loc_other_wrap');
      setElVal('pgb_abd_loc_other_text', patient.abdLocOtherText || '');
      setPgbRadioVal('pgbAbdPattern', patient.abdPattern);
    }

    setElChk('pgb_sx_sys_none', patient.pgbSysNone);
    setElChk('pgb_sx_fever', patient.fever, 'pgbFeverBranch');
    if (patient.fever) {
      setElChk('pgbFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('pgbFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElVal('pgbFeverDays', patient.feverDays ?? '');
      setElChk('pgb_fever_care_none', patient.feverCareNone);
      setElChk('pgb_fever_sponging', patient.feverSponging);
      setElChk('pgb_fever_antipyretic', patient.feverAntipyretic, 'pgbAntipyreticWrap');
      setElVal('pgb_antipyretic_text', patient.antipyreticText || '');
    }

    setElChk('pgb_sx_petechiae', patient.petechiae, 'pgbPetechiaeBranch');
    if (patient.petechiae) {
      setPgbCheckboxGroup('pgbPetechiaeType', patient.petechiaeTypes);
    }

    [
      ['pgb_sx_bilious_vomit', patient.biliousVomit], ['pgb_sx_distension', patient.abdDistension],
      ['pgb_sx_constipation', patient.constipation], ['pgb_sx_jaundice_ascites', patient.jaundiceAscites],
      ['pgb_sx_umbilical', patient.umbilicalRed], ['pgb_sx_legs_up', patient.legsUp],
      ['pgb_sx_cmpa_rash', patient.cmpaRash], ['pgb_sx_epigastric', patient.epigastricPain],
      ['pgb_sx_dysphagia', patient.dysphagia],
      ['pgb_sx_poor_perfusion', patient.poorPerfusion], ['pgb_sx_pallor', patient.pallor],
      ['pgb_sx_tachy_dyspnea', patient.tachyDyspnea], ['pgb_sx_epistaxis_gum', patient.epistaxisGum],
      ['pgb_sx_hypothermia', patient.hypothermia], ['pgb_sx_apnea_cyanosis', patient.apneaCyanosis],
      ['pgb_sx_orthostatic', patient.orthostatic], ['pgb_sx_arthralgia', patient.arthralgia],
      ['pgb_peri_none', patient.pgbPeriNone], ['pgb_peri_preterm', patient.periPreterm],
      ['pgb_peri_lbw', patient.periLbw], ['pgb_peri_nicu', patient.periNicu],
      ['pgb_peri_no_vitk', patient.periNoVitK], ['pgb_peri_cracked_nipple', patient.periCrackedNipple],
      ['pgb_sx_risk_none', patient.pgbRiskNone], ['pgb_risk_liver', patient.riskLiver],
      ['pgb_risk_bleeding_disorder', patient.riskBleedingDisorder],
      ['pgb_risk_retching', patient.riskRetching], ['pgb_risk_sick_contact', patient.riskSickContact]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('pgb_risk_congenital', patient.riskCongenital, 'pgbCongenitalWrap');
    setElVal('pgb_congenital_text', patient.congenitalText || '');
    setElChk('pgb_risk_nsaid_steroid', patient.riskNsaidSteroid, 'pgbNsaidWrap');
    setElVal('pgb_nsaid_text', patient.nsaidText || '');
    setElChk('pgb_risk_fb_button', patient.riskFbButton, 'pgbFbButtonWrap');
    setElVal('pgb_fb_button_text', patient.fbButtonText || '');

    setElChk('pgb_risk_pseudo_food', patient.riskPseudoFood, 'pgbPseudoFoodBranch');
    if (patient.riskPseudoFood) {
      setPgbCheckboxGroup('pgbPseudoItem', patient.pseudoItems);
      setElChk('pgb_pseudo_other_chk', Boolean(patient.pseudoOtherText), 'pgb_pseudo_other_wrap');
      setElVal('pgb_pseudo_other_text', patient.pseudoOtherText || '');
    }

    setElChk('pgb_risk_prev_gi_proc', patient.riskPrevGiProc, 'pgbPrevGiProcWrap');
    setElVal('pgb_prev_gi_proc_text', patient.prevGiProcText || '');

    setElChk('pgbNpoUnknown', patient.npoUnknown);
    setElVal('pgbNpoTime', patient.npoUnknown ? '' : (patient.npoTime || ''));
    setElVal('pgb_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricGiBleedRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricGiBleedRedFlags,
  updateOutputs: updatePediatricGiBleedOutputs,

  seedPatients: [
    {
      id: 'case-pgb-01',
      queue_number: 'P1-061',
      hn: '6796101',
      name: 'ด.ช.ธีรภัทร แสงจันทร์',
      age: 10,
      ageUnit: 'days',
      weightKg: 3.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_gi_bleed',
      chief_complaint_title: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T09:00:00.000Z',
      durationVal: 3,
      durationUnit: 'hours',
      routeHematemesis: true,
      hematemesisFreq: 2,
      hematemesisChars: ['bright_red'],
      hematemesisAmt: 'moderate',
      alertness: 'lethargic_irritable',
      intakeStatus: 'decreased',
      urineStatus: 'decreased_dark',
      npoTime: '06:30',
      pgbGiNone: false,
      umbilicalRed: true,
      pgbSysNone: false,
      pallor: true,
      pgbPeriNone: false,
      periNoVitK: true,
      pgbRiskNone: true,
      otherSymptomsFree: 'อาเจียนเป็นเลือดสด 2 ครั้ง ร่วมกับมีเลือดซึมที่สายสะดือ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pgb-02',
      queue_number: 'P2-062',
      hn: '6796102',
      name: 'ด.ญ.พิมพ์ชนก มีสุข',
      age: 9,
      ageUnit: 'months',
      weightKg: 8.4,
      gender: 'หญิง',
      chief_complaint: 'pediatric_gi_bleed',
      chief_complaint_title: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T09:15:00.000Z',
      durationVal: 6,
      durationUnit: 'hours',
      routeHematochezia: true,
      hematocheziaFreq: 3,
      hematocheziaChars: ['currant_mucus'],
      hematocheziaAmt: 'moderate',
      alertness: 'lethargic_irritable',
      intakeStatus: 'unable_vomit_all',
      urineStatus: 'anuria_6_8h',
      npoTime: '04:00',
      pgbGiNone: false,
      abdPain: true,
      abdLocs: ['periumbilical'],
      abdPattern: 'colicky',
      biliousVomit: true,
      legsUp: true,
      pgbSysNone: true,
      pgbPeriNone: true,
      pgbRiskNone: true,
      otherSymptomsFree: 'ร้องไห้งอขาเป็นพักๆ สลับซึมลง ถ่ายมูกเลือดคล้ายแยม และอาเจียนสีเขียว',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pgb-03',
      queue_number: 'P3-063',
      hn: '6796103',
      name: 'ด.ช.กฤตภาส สมบูรณ์',
      age: 6,
      ageUnit: 'years',
      weightKg: 19.5,
      gender: 'ชาย',
      chief_complaint: 'pediatric_gi_bleed',
      chief_complaint_title: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T09:30:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      routeHematemesis: true,
      hematemesisFreq: 2,
      hematemesisChars: ['bright_red', 'red_clots'],
      hematemesisAmt: 'large',
      routeMelena: true,
      melenaFreq: 2,
      melenaChars: ['tarry_black', 'foul_odor'],
      alertness: 'lethargic_irritable',
      intakeStatus: 'decreased',
      urineStatus: 'decreased_dark',
      npoTime: '07:00',
      pgbGiNone: false,
      abdPain: true,
      abdLocs: ['epigastric'],
      jaundiceAscites: true,
      pgbSysNone: false,
      poorPerfusion: true,
      pallor: true,
      tachyDyspnea: true,
      orthostatic: true,
      pgbRiskNone: false,
      riskLiver: true,
      otherSymptomsFree: 'อาเจียนเป็นเลือดสดปนลิ่มเลือดพุ่งเต็มชาม ปลายมือเท้าเย็นซีด',
      hospRecordStatus: 'complete',
      underlying: ['โรคตับเรื้อรัง / ท่อน้ำดีตีบ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'วิตามินและยาบำรุงตับตามนัด',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pgb-04',
      queue_number: 'P4-064',
      hn: '6796104',
      name: 'ด.ญ.ใบบัว น่ารัก',
      age: 4,
      ageUnit: 'years',
      weightKg: 16.0,
      gender: 'หญิง',
      chief_complaint: 'pediatric_gi_bleed',
      chief_complaint_title: 'อาเจียนเป็นเลือด / ถ่ายดำ / ถ่ายเป็นเลือดสด ในเด็กอายุ < 10 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T09:45:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      routeHematochezia: true,
      hematocheziaFreq: 1,
      hematocheziaChars: ['surface_streak'],
      hematocheziaAmt: 'small',
      alertness: 'alert',
      intakeStatus: 'normal',
      urineStatus: 'normal',
      npoTime: '08:00',
      pgbGiNone: false,
      constipation: true,
      pgbSysNone: true,
      pgbRiskNone: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
