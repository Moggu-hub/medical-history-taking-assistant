// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 35_pediatric_dyspnea.js
// อาการนำ: เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี (Pediatric Dyspnea < 15 yrs)
// อิงโครงสร้างคลินิก 03_dyspnea.js + มาตรฐาน UX/Age-Adaptive (34_pediatric_fever.js)
// + จุดตัดช่วงอายุ (min, max] (<= 6 เดือน, > 6 เดือน – <= 5 ปี, > 5 – 15 ปี)
// + Uniform Typography Scaling + Zero Default Bias + Core Guard TDD 100%
// =========================================================================

const PD_INFANT_MAX_MONTHS = 6;
const PD_TODDLER_MAX_MONTHS = 60;
const PD_FEMALE_MIN_MONTHS = 120;

const PD_LABELS = {
  ageStage: {
    lt_6m: 'ทารกเล็ก (≤ 6 เดือน)',
    '6m_to_5y': 'เด็กเล็ก (> 6 เดือน – ≤ 5 ปี)',
    '5y_to_15y': 'เด็กโต/วัยรุ่น (> 5 – 15 ปี)'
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
  onset: {
    sudden: 'เกิดขึ้นฉับพลันทันที',
    gradual: 'ค่อยๆ เหนื่อยมากขึ้น',
    chronic: 'เหนื่อยเป็นๆ หายๆ มานาน',
    unspecified: 'ไม่ได้ระบุรูปแบบการเริ่ม'
  },
  infantSeverity: {
    normal_feed: 'หายใจเร็ว แต่ยังดูดนมได้ปกติ',
    sweat_tiring: 'ดูดนมเหนื่อย ต้องพักบ่อย / เหงื่อออกศีรษะ',
    refusing_feed: 'หอบมาก ไม่ยอมดูดนม / ดูดไม่ไหว',
    unspecified: 'ไม่ได้ระบุความสามารถในการดูดนม'
  },
  infantUrine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง',
    unspecified: 'ไม่ได้ระบุจำนวนผ้าอ้อมเปียก'
  },
  childSeverity: {
    play_exertion: 'เหนื่อยเมื่อวิ่งเล่น ยังพูดหรือกินได้ปกติ',
    rest_poor_po: 'หอบขณะนั่งพัก / กินอาหารหรือดื่มนมลดลง',
    unable_speak_drink: 'หอบมาก ร้องไม่มีเสียง / ไม่ยอมกินดื่มเลย',
    unspecified: 'ไม่ได้ระบุระดับความเหนื่อย'
  },
  olderSeverity: {
    exertion: 'เหนื่อยเฉพาะเวลาออกแรง / เล่นกีฬา',
    walking: 'เหนื่อยเวลาเดิน / ทำกิจวัตรทั่วไป',
    at_rest: 'เหนื่อยตลอดเวลา แม้นั่งพักเฉยๆ',
    speaks_in_words: 'เหนื่อยมาก จนพูดได้ทีละคำ',
    unspecified: 'ไม่ได้ระบุระดับความเหนื่อย'
  },
    coughDetail: {
    dry: 'ไอแห้งๆ',
    phlegm: 'ไอมีเสมหะ/ครืดคราด',
    barking: 'ไอเสียงก้องคล้ายสุนัขเห่า',
    paroxysmal: 'ไอเป็นชุดจนหน้าแดง/อาเจียน',
    hemoptysis: 'ไอมีเลือดสดปน'
  },
  soreThroatDetail: {
    voice_muffled: 'เสียงเปลี่ยน/เสียงอู้อี้',
    trismus: 'อ้าปากได้น้อย/เจ็บเวลาอ้าปาก',
    neck_swelling_stiff: 'คอบวม/ก้มหรือหันคอเจ็บ',
    tonsils_exudate: 'คอแดงมาก/มีจุดขาวในคอ'
  },
  dysphagiaDetail: {
    drooling: 'น้ำลายไหลย้อยตลอดเวลา',
    cannot_swallow_liquid: 'กลืนน้ำหรือนมไม่ได้เลย',
    stuck_sensation: 'รู้สึกเหมือนมีอะไรติดคอ',
    tripod_lean_forward: 'ต้องนั่งโน้มตัวหรือเงยคอช่วย'
  },
  allergyTrigger: {
    food_med: 'หลังทานอาหารหรือยาใหม่ 1–2 ชม.',
    insect: 'หลังถูกแมลง/สัตว์กัดต่อย'
  },
  abdpainDetail: {
    rlq_bent: 'ปวดท้องน้อยขวา / เดินตัวงอ',
    diffuse: 'ปวดทั่วท้อง'
  },
  inhalerFreq: {
    none: 'ไม่ได้ใช้ยาพ่นขยายหลอดลมฉุกเฉินใน 24 ชม.',
    '1_to_2': 'พ่นยาขยายหลอดลมไปแล้ว 1–2 ครั้งใน 24 ชม.',
    gte_3: 'พ่นยาขยายหลอดลมไปแล้ว ≥ 3 ครั้งใน 24 ชม.',
    unspecified: 'ไม่ได้ระบุการใช้ยาพ่น'
  },
  inhalerRelief: {
    good: 'อาการเหนื่อยดีขึ้นมากหลังพ่นยา',
    partial: 'ดีขึ้นชั่วคราวแล้วกลับมาหอบซ้ำ',
    poor: 'ไม่ดีขึ้นเลยหรือหอบมากขึ้นหลังพ่นยา',
    unspecified: 'ไม่ได้ระบุผลหลังพ่นยา'
  },
  pregnancy: {
    premenarche: 'ยังไม่เคยมีประจำเดือน',
    not_pregnant: 'มีประจำเดือนปกติ ไม่ได้ตั้งครรภ์',
    pregnant: 'กำลังตั้งครรภ์',
    unsure: 'ไม่แน่ใจสถานะการตั้งครรภ์',
    not_applicable: ''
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

// --- Age Resolution & Gender Helpers ---
function pdConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePdAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '5y_to_15y';
  if (ageMonths <= PD_INFANT_MAX_MONTHS) return 'lt_6m';
  if (ageMonths <= PD_TODDLER_MAX_MONTHS) return '6m_to_5y';
  return '5y_to_15y';
}

function getPdAgeFlags(ageMonths) {
  const stage = resolvePdAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte6m = valid && ageMonths <= PD_INFANT_MAX_MONTHS;
  const isGt6m = !valid || ageMonths > PD_INFANT_MAX_MONTHS;
  const isGt6mTo5y = valid && ageMonths > PD_INFANT_MAX_MONTHS && ageMonths <= PD_TODDLER_MAX_MONTHS;
  const isGt5y = !valid || ageMonths > PD_TODDLER_MAX_MONTHS;
  return { stage, isLte6m, isGt6m, isGt6mTo5y, isGt5y };
}

function getCurrentPdAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return pdConvertAgeToMonths(val, unit);
}

function isPdFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  if (typeof document === 'undefined') return false;
  const pfx = document.getElementById('patientTitleSelect')?.value || '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

// --- DOM Helpers ---
function togglePdBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPdRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPdRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPdCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPdCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPdChk(id, wrapId, textIds = [], names = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePdBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPdCheckboxGroup(n, []));
}

function handlePdOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePdBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePdGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePdBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPdCheckboxGroup(n, []));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePdItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePdBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPdCheckboxGroup(n, []));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePdBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePdPosNone(checked) {
  if (!checked) return;
  clearPdChk('pd_pos_orthopnea');
  clearPdChk('pd_pos_pnd');
}

function handlePdPosItem(el) {
  if (el && el.checked) {
    const noneEl = document.getElementById('pd_pos_none');
    if (noneEl) noneEl.checked = false;
  }
}

function handlePdInhalerFreqChange(val) {
  const current = val || getPdRadioVal('pdInhalerFreq');
  const hasUsed = current === '1_to_2' || current === 'gte_3';
  togglePdBranch('pdInhalerSubWrap', hasUsed);
  if (!hasUsed) {
    setPdRadioVal('pdInhalerRelief', '');
    clearPdChk('pdInhalerTimeUnknown');
    clearPdChk('pdInhalerPriorIcu');
    const tEl = document.getElementById('pdInhalerLastTime');
    if (tEl) tEl.value = '';
  }
}

function handlePdInhalerTimeUnknown() {
  const unk = Boolean(document.getElementById('pdInhalerTimeUnknown')?.checked);
  const tEl = document.getElementById('pdInhalerLastTime');
  if (unk && tEl) tEl.value = '';
}

function handlePdPregnancyChange(val) {
  const v = val || getPdRadioVal('pdPregnancyStatus');
  const showWeeks = v === 'pregnant';
  togglePdBranch('pdPregnancyWeeksWrap', showWeeks);
  if (!showWeeks) {
    const wEl = document.getElementById('pdPregnancyWeeks');
    if (wEl) wEl.value = '';
  }
}

function syncPdFemaleSection(explicitFemale, explicitAgeMonths) {
  if (typeof document === 'undefined') return;
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPdFemaleTitle();
  const ageMonths = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPdAgeMonths();
  // When age is empty (e.g. C-AP13 title-only guard test), follow title; when age is entered, require >= 10 yrs (120m)
  const ageAllowsFemale = ageMonths === null || ageMonths === undefined || isNaN(ageMonths) || ageMonths >= PD_FEMALE_MIN_MONTHS;
  const show = isFem && ageAllowsFemale;
  togglePdBranch('pdFemaleSection', show);
  if (!show) {
    setPdRadioVal('pdPregnancyStatus', '');
    togglePdBranch('pdPregnancyWeeksWrap', false);
    const wEl = document.getElementById('pdPregnancyWeeks');
    if (wEl) wEl.value = '';
    const lmpEl = document.getElementById('pdLmpDate');
    if (lmpEl) lmpEl.value = '';
  }
}

// --- 3-Stage Age-Adaptive Controller (Auto-Clears Hidden Controls) ---
function applyPdAgeAdaptiveUi(ageMonths) {
  const { stage, isLte6m, isGt6m, isGt6mTo5y, isGt5y } = getPdAgeFlags(ageMonths);

  const badgeText = document.getElementById('pdAgeStageBadgeText');
  const stageDescMap = {
    lt_6m: 'ชุดคำถาม: ทารกเล็ก (≤ 6 เดือน)',
    '6m_to_5y': 'ชุดคำถาม: เด็กเล็ก (> 6 เดือน – ≤ 5 ปี)',
    '5y_to_15y': 'ชุดคำถาม: เด็กโต/วัยรุ่น (> 5 – 15 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['5y_to_15y'];

  // 1.3 Severity & Intake Wraps
  togglePdBranch('pdSevInfantWrap', isLte6m);
  togglePdBranch('pdSevChildWrap', isGt6mTo5y);
  togglePdBranch('pdSevOlderWrap', isGt5y);
  if (!isLte6m) ['pdInfantSeverity', 'pdInfantUrine'].forEach(n => setPdRadioVal(n, ''));
  if (!isGt6mTo5y) setPdRadioVal('pdChildSeverity', '');
  if (!isGt5y) {
    setPdRadioVal('pdOlderSeverity', '');
    clearPdChk('pd_pos_none');
    clearPdChk('pd_pos_orthopnea');
    clearPdChk('pd_pos_pnd');
  }

  // 1.4 Breathing patterns
  togglePdBranch('pd_card_apnea', isLte6m);
  togglePdBranch('pd_card_chest_tight', isGt5y);
  if (!isLte6m) clearPdChk('pd_char_apnea');
  if (!isGt5y) clearPdChk('pd_char_chest_tight');

  // 2.1 Circulatory / Syncope (> 6m)
  togglePdBranch('pd_card_syncope', isGt6m);
  if (!isGt6m) clearPdChk('pd_sx_syncope');

  // 2.2 Resp / ENT / Cough / Pleuritic
  togglePdBranch('pd_card_sore_throat', isGt6m);
  togglePdBranch('pd_card_pleuritic', isGt5y);
  togglePdBranch('pd_card_cough_barking', isGt6m);
  togglePdBranch('pd_card_cough_hemoptysis', isGt5y);
  if (!isGt6m) {
    clearPdChk('pd_sx_sore_throat', 'pdSoreThroatBranch', [], ['pdSoreThroatDetail']);
    const bCb = typeof document.querySelector === 'function' ? document.querySelector('input[name="pdCoughDetail"][value="barking"]') : null;
    if (bCb) bCb.checked = false;
  }
  if (!isGt5y) {
    clearPdChk('pd_sx_pleuritic');
    const hCb = typeof document.querySelector === 'function' ? document.querySelector('input[name="pdCoughDetail"][value="hemoptysis"]') : null;
    if (hCb) hCb.checked = false;
  }

  // 2.3 Cardiac / Tingling (> 5y)
  togglePdBranch('pd_card_chestpain', isGt5y);
  togglePdBranch('pd_card_palpitation', isGt5y);
  togglePdBranch('pd_card_tingling', isGt5y);
  if (!isGt5y) {
    clearPdChk('pd_sx_chestpain');
    clearPdChk('pd_sx_palpitation');
    clearPdChk('pd_sx_tingling');
  }

  // 3.2 Perinatal Box (<= 6m)
  togglePdBranch('pdPerinatalGroup', isLte6m);
  if (!isLte6m) {
    ['pd_peri_preterm', 'pd_peri_nicu', 'pd_peri_bpd'].forEach(id => clearPdChk(id));
    clearPdChk('pd_peri_complication', 'pdPeriCompWrap', ['pd_peri_comp_text']);
  }

  syncPdFemaleSection(undefined, ageMonths);
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function pdWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPdOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}" ` : '';
  const nameAttr = opt.name ? `name="${opt.name}" ` : '';
  const valAttr = opt.value ? `value="${opt.value}" ` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}" ` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}" ` : '';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const spanCls = opt.colSpan2 ? ' sm:col-span-2' : '';
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const alignCls = opt.desc ? 'items-start' : 'items-center';
  const topCls = opt.desc ? 'mt-0.5 ' : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPdGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPdOpt).join('\n')}</div>`;
}

function renderPdSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = 'ไม่มีอาการในหมวดนี้') {
  return `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center space-x-2">
        <i data-lucide="${icon}" class="w-4 h-4 ${colorCls} flex-shrink-0"></i>
        <h3 class="text-xs sm:text-sm font-bold text-slate-800">${title}</h3>
      </div>
      <label class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer transition">
        <input type="checkbox" id="${noneId}" onchange="${noneOnchange}" class="h-3.5 w-3.5 text-medical-600 focus:ring-medical-500 rounded flex-shrink-0">
        <span class="ml-2 text-xs font-semibold text-slate-800 whitespace-nowrap">${noneLabel}</span>
      </label>
    </div>`;
}

// --- Red Flag Evaluator (Pediatric Dyspnea < 15 yrs — 8 Clinical Groups) ---
function evaluatePediatricDyspneaRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = pdConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte6m } = getPdAgeFlags(ageMonths);
  const breathChars = Array.isArray(patient.breathChars) ? patient.breathChars : [];
  const coughDetails = Array.isArray(patient.coughDetails) ? patient.coughDetails : [];
  const soreThroatDetails = Array.isArray(patient.soreThroatDetails) ? patient.soreThroatDetails : [];
  const dysphagiaDetails = Array.isArray(patient.dysphagiaDetails) ? patient.dysphagiaDetails : [];
  const allergyTriggers = Array.isArray(patient.allergyTriggers) ? patient.allergyTriggers : [];
  const abdpainDetails = Array.isArray(patient.abdpainDetails) ? patient.abdpainDetails : [];

  // 1. Imminent Respiratory Failure / Upper Airway Obstruction
  const hasDeepNeckSoreThroat = Boolean(
    patient.soreThroat &&
    (soreThroatDetails.includes('voice_muffled') ||
      soreThroatDetails.includes('trismus') ||
      soreThroatDetails.includes('neck_swelling_stiff'))
  );
  const hasAirwayFail = Boolean(
    patient.apneaGrunting ||
    patient.olderSeverity === 'speaks_in_words' ||
    patient.childSeverity === 'unable_speak_drink' ||
    breathChars.includes('stridor') ||
    breathChars.includes('retractions') ||
    patient.dysphagia ||
    hasDeepNeckSoreThroat
  );
  if (hasAirwayFail) {
    const parts = [];
    if (patient.apneaGrunting) parts.push('หยุดหายใจเป็นพักๆ/หายใจคราง');
    if (patient.olderSeverity === 'speaks_in_words' || patient.childSeverity === 'unable_speak_drink') parts.push('หอบมากพูดทีละคำ/ร้องไม่มีเสียง');
    if (breathChars.includes('stridor')) parts.push('หายใจเข้ามีเสียงฮืด (Stridor)');
    if (breathChars.includes('retractions')) parts.push('อกบุ๋ม/ปีกจมูกบาน');
    if (patient.dysphagia) {
      const dList = dysphagiaDetails.map(d => PD_LABELS.dysphagiaDetail[d] || d);
      parts.push(`กลืนลำบาก/กลืนไม่ได้${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    }
    if (hasDeepNeckSoreThroat) {
      const sList = soreThroatDetails.filter(d => d !== 'tonsils_exudate').map(d => PD_LABELS.soreThroatDetail[d] || d);
      parts.push(`เจ็บคอเสี่ยงทางเดินหายใจอุดกั้น (${sList.join(', ')})`);
    }
    flags.push({
      key: 'pd_rf_imminent_resp_failure_airway',
      textTh: `ภาวะหายใจล้มเหลวหรือทางเดินหายใจอุดกั้น: ${parts.join(', ')}`,
      risk: 'เสี่ยง Severe Croup, Epiglottitis, Retropharyngeal Abscess หรือภาวะหายใจล้มเหลว ต้องวัด SpO2 เปิดทางเดินหายใจ และให้ออกซิเจนทันที',
      triageLevel: 1
    });
  }

  // 2. Severe Hypoxia / Shock / CNS Hypoperfusion
  if (patient.cyanosis || patient.lethargy || patient.poorPerfusion || patient.syncope) {
    const hParts = [];
    if (patient.cyanosis) hParts.push('ปาก/ลิ้น/ปลายมือเขียวคล้ำ');
    if (patient.lethargy) hParts.push('ซึมปลุกตื่นยาก');
    if (patient.poorPerfusion) hParts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.syncope) hParts.push('หน้ามืดวูบเป็นลม');
    flags.push({
      key: 'pd_rf_hypoxia_shock_cns',
      textTh: `ภาวะขาดออกซิเจนรุนแรง ช็อก หรือสมองขาดออกซิเจน: ${hParts.join(', ')}`,
      risk: 'บ่งชี้ภาวะขาดออกซิเจนขั้นรุนแรง CO2 คั่ง หรือช็อก ต้องให้ออกซิเจนความเข้มข้นสูง เปิดหลอดเลือดดำ และเตรียมกู้ชีพทันที',
      triageLevel: 1
    });
  }

  // 3. Suspected Foreign Body Aspiration
  if (patient.riskChoking) {
    flags.push({
      key: 'pd_rf_foreign_body_aspiration',
      textTh: `ประวัติสำลักอาหาร นม หรือสิ่งแปลกปลอมก่อนเริ่มหอบ${patient.chokingText ? ` (${patient.chokingText})` : ''}`,
      risk: 'เสี่ยงสิ่งแปลกปลอมอุดกั้นหลอดลม (Foreign Body Aspiration) โดยเฉพาะเมื่อหอบฉับพลันหรือมี Stridor/เสียงหวีดข้างเดียว ห้ามล้วงคอและเตรียมประเมิน Airway/Bronchoscopy',
      triageLevel: 1
    });
  }

  // 4. Suspected Anaphylaxis
  if (patient.hasAllergy) {
    const tList = allergyTriggers.map(t => PD_LABELS.allergyTrigger[t] || t);
    if (patient.allergyTriggerText) tList.push(patient.allergyTriggerText);
    flags.push({
      key: 'pd_rf_anaphylaxis',
      textTh: `หอบเหนื่อยร่วมกับผื่นลมพิษ ปากบวมตาบวม หรือแน่นคอ${tList.length > 0 ? ` (${tList.join(', ')})` : ''} (Suspected Anaphylaxis)`,
      risk: 'เสี่ยงภาวะภูมิแพ้รุนแรงทางเดินหายใจบวมอุดกั้น เตรียมประเมิน Airway และฉีด Adrenaline IM ทันที',
      triageLevel: 1
    });
  }

  // 5. Severe / Refractory Asthma Exacerbation
  if (patient.inhalerFreq === 'gte_3' || patient.inhalerRelief === 'poor' || patient.inhalerPriorIcu) {
    const aParts = [];
    if (patient.inhalerFreq === 'gte_3') aParts.push('พ่นยา ≥ 3 ครั้งใน 24 ชม.');
    if (patient.inhalerRelief === 'poor') aParts.push('ไม่ตอบสนองต่อยาพ่น');
    if (patient.inhalerPriorIcu) aParts.push('เคยใส่ท่อช่วยหายใจ/นอน ICU');
    flags.push({
      key: 'pd_rf_severe_asthma_refractory',
      textTh: `หอบหืดกำเริบรุนแรงหรือไม่ตอบสนองยาพ่น: ${aParts.join(', ')}`,
      risk: 'เสี่ยง Status Asthmaticus ต้องพ่น SABA + Ipratropium ต่อเนื่องและให้ Systemic Corticosteroid ทันที',
      triageLevel: 2
    });
  }

  // 6. Infant <= 6m Severe Bronchiolitis / CHD / Dehydration
  const hasInfantRisk = isLte6m && (
    patient.infantSeverity === 'sweat_tiring' ||
    patient.infantSeverity === 'refusing_feed' ||
    patient.infantUrine === 'anuria' ||
    patient.periPreterm ||
    patient.periNicu ||
    patient.periBpd ||
    patient.periComplication
  );
  if (hasInfantRisk) {
    const iParts = [];
    if (patient.infantSeverity === 'refusing_feed') iParts.push('ไม่ยอมดูดนม/ดูดไม่ไหว');
    else if (patient.infantSeverity === 'sweat_tiring') iParts.push('ดูดนมเหนื่อย/เหงื่อออกศีรษะ');
    if (patient.infantUrine === 'anuria') iParts.push('ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (patient.periPreterm || patient.periNicu || patient.periBpd || patient.periComplication) iParts.push('มีประวัติคลอดก่อนกำหนด/NICU/โรคปอดทารก');
    flags.push({
      key: 'pd_rf_infant_bronchiolitis_chd_dehydration',
      textTh: `ทารกอายุ ≤ 6 เดือนหอบเหนื่อยเสี่ยงรุนแรง: ${iParts.join(', ')}`,
      risk: 'เสี่ยง Severe Bronchiolitis (RSV), ภาวะหัวใจวายจากโรคหัวใจแต่กำเนิด หรือขาดน้ำรุนแรงในทารกเล็ก ต้องประเมิน SpO2 และสารน้ำเร่งด่วน',
      triageLevel: 2
    });
  }

  // 7. Cardiac / Pneumothorax / Hemoptysis / Smoke Inhalation
  const hasCardioPneumoSmoke = Boolean(
    patient.riskChestTraumaPneumo ||
    patient.riskSmokeInhalation ||
    patient.chestPain ||
    patient.palpitation ||
    patient.orthopnea ||
    patient.pnd ||
    patient.hasEdema ||
    coughDetails.includes('hemoptysis') ||
    (patient.pleuriticPain && patient.onsetMode === 'sudden')
  );
  if (hasCardioPneumoSmoke) {
    const cpParts = [];
    if (patient.riskChestTraumaPneumo) cpParts.push('ถูกกระแทกหน้าอก/เคยปอดรั่ว');
    if (patient.riskSmokeInhalation) cpParts.push('สูดดมควันไฟ/สารเคมี');
    if (patient.chestPain || patient.palpitation) cpParts.push('เจ็บแน่นหน้าอก/ใจสั่น');
    if (patient.orthopnea || patient.pnd || patient.hasEdema) cpParts.push('นอนราบไม่ได้/สะดุ้งตื่นหอบ/บวม');
    if (coughDetails.includes('hemoptysis')) cpParts.push('ไอเป็นเลือดสด');
    if (patient.pleuriticPain && patient.onsetMode === 'sudden') cpParts.push('หอบฉับพลันร่วมกับเจ็บแปล๊บหน้าอก');
    flags.push({
      key: 'pd_rf_cardiac_pneumothorax_inhalation',
      textTh: `สงสัยภาวะปอดรั่ว กล้ามเนื้อหัวใจอักเสบ หรือสูดดมควันพิษ: ${cpParts.join(', ')}`,
      risk: 'เสี่ยง Pneumothorax, Myocarditis/Arrhythmia, Pulmonary Edema หรือ Inhalation Injury ควรประเมิน CXR, EKG และ SpO2/COHb ทันที',
      triageLevel: 2
    });
  }

  // 8. Pediatric DKA Screen
  const hasDka = Boolean(
    patient.dkaPolydipsiaPolyuria &&
    (breathChars.includes('tachypnea') || patient.severeVomit || patient.abdpain || abdpainDetails.includes('diffuse') || patient.lethargy)
  );
  if (hasDka) {
    flags.push({
      key: 'pd_rf_pediatric_dka_acidosis',
      textTh: 'หอบเร็วร่วมกับหิวน้ำบ่อย ปัสสาวะบ่อย น้ำหนักลด ปวดท้อง หรืออาเจียน (Suspected Pediatric DKA)',
      risk: 'เสี่ยงภาวะเลือดเป็นกรดจากคีโตนคั่งในเบาหวานเด็ก (Kussmaul breathing) เจาะ DTX และส่ง Venous Blood Gas ทันที',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP13 / C-AP14 / C-AP20) ---
function updatePediatricDyspneaOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricDyspneaRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = pdConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte6m, isGt6m, isGt6mTo5y, isGt5y } = getPdAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PD_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PD_LABELS.ageStage[subStage] || 'เด็กอายุ < 15 ปี') : 'เด็กอายุ < 15 ปี';

  const unitTh = PD_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';
  const onsetStr = PD_LABELS.onset[patient.onsetMode] || 'ไม่ได้ระบุรูปแบบการเริ่ม';

  let severityText = 'ไม่ได้ระบุ';
  let extraGeneralLines = '';
  if (isLte6m) {
    const sLabel = PD_LABELS.infantSeverity[patient.infantSeverity] || 'ไม่ได้ระบุ';
    const uLabel = PD_LABELS.infantUrine[patient.infantUrine] || 'ไม่ได้ระบุ';
    severityText = sLabel;
    extraGeneralLines = `\n• ผ้าอ้อมเปียกใน 24 ชม.: ${uLabel}`;
  } else if (isGt6mTo5y) {
    severityText = PD_LABELS.childSeverity[patient.childSeverity] || 'ไม่ได้ระบุ';
  } else {
    severityText = PD_LABELS.olderSeverity[patient.olderSeverity] || 'ไม่ได้ระบุ';
    const posList = [];
    if (patient.orthopnea) posList.push('นอนราบไม่ได้ ต้องหนุนหมอนสูง');
    if (patient.pnd) posList.push('สะดุ้งตื่นมาหอบกลางดึก');
    const posText = posList.length > 0 ? posList.join(', ') : (patient.posNone ? 'เหนื่อยพอๆ กันทุกท่า' : 'ไม่ได้ระบุ');
    extraGeneralLines = `\n• ท่านอน: ${posText}`;
  }

  const charLabels = [];
  const bc = Array.isArray(patient.breathChars) ? patient.breathChars : [];
  if (bc.includes('retractions')) charLabels.push('หายใจแรงอกบุ๋ม / ปีกจมูกบาน');
  if (bc.includes('tachypnea')) charLabels.push('หายใจเร็วถี่กว่าปกติ');
  if (bc.includes('wheezing')) charLabels.push('หายใจมีเสียงวี้ดในอก');
  if (bc.includes('stridor')) charLabels.push('หายใจเข้ามีเสียงฮืดที่ลำคอ');
  if (isLte6m && patient.apneaGrunting) charLabels.push('หยุดหายใจเป็นพักๆ / หายใจคราง');
  if (isGt5y && patient.chestTightness) charLabels.push('แน่นอึดอัดในหน้าอก / หายใจไม่อิ่ม');
  if (patient.charOtherText) charLabels.push(patient.charOtherText);
  const breathText = charLabels.length > 0 ? charLabels.join(', ') : 'ไม่ได้ระบุลักษณะการหายใจ';

  let inhalerStr = PD_LABELS.inhalerFreq[patient.inhalerFreq] || 'ไม่ได้ระบุ';
  if (patient.inhalerFreq === '1_to_2' || patient.inhalerFreq === 'gte_3') {
    const reliefLabel = (patient.inhalerRelief && patient.inhalerRelief !== 'unspecified') ? PD_LABELS.inhalerRelief[patient.inhalerRelief] : '';
    const timeLabel = patient.inhalerTimeUnknown
      ? 'จำเวลาพ่นล่าสุดไม่ได้'
      : (patient.inhalerLastTime ? `พ่นล่าสุดเวลา ${patient.inhalerLastTime} น.` : '');
    const icuLabel = patient.inhalerPriorIcu ? 'เคยนอน ICU/ใส่ท่อช่วยหายใจ' : '';
    const subParts = [reliefLabel, timeLabel, icuLabel].filter(Boolean);
    if (subParts.length > 0) inhalerStr += ` (${subParts.join(' | ')})`;
  }

  const positives = [];
  const negatives = [];

  // Dyspnea severity & infant diaper status are rendered in top HPI lines '• ระดับความเหนื่อย:' / '• ผ้าอ้อมเปียกใน 24 ชม.:'
  if (isGt5y) {
    if (patient.orthopnea) positives.push('นอนราบไม่ได้ต้องหนุนหมอนสูง');
    if (patient.pnd) positives.push('สะดุ้งตื่นมาหอบกลางดึก');
    if (patient.posNone && !patient.orthopnea && !patient.pnd) negatives.push('ไม่มีอาการหอบเวลานอนราบหรือหอบกลางดึก');
  }

  // 2.1 Oxygen / Circulation
  const anyCirc = Boolean(patient.cyanosis || patient.lethargy || patient.poorPerfusion || (isGt6m && patient.syncope));
  if (anyCirc || patient.pdCircNone) {
    if (patient.cyanosis) positives.push('ปาก ลิ้น หรือปลายมือเขียวคล้ำ');
    else negatives.push('ไม่มีปากหรือปลายมือเขียวคล้ำ');
    if (patient.lethargy) positives.push('ซึมลงมาก/ปลุกตื่นยาก');
    else negatives.push('รู้สึกตัวดี ไม่ซึม');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (isGt6m) {
      if (patient.syncope) positives.push('หน้ามืดวูบ/เป็นลม');
      else negatives.push('ไม่มีหน้ามืดวูบ');
    }
  }

  // 2.2 Resp / ENT / Fever
  const coughDetails = Array.isArray(patient.coughDetails) ? patient.coughDetails : [];
  const soreThroatDetails = Array.isArray(patient.soreThroatDetails) ? patient.soreThroatDetails : [];
  const dysphagiaDetails = Array.isArray(patient.dysphagiaDetails) ? patient.dysphagiaDetails : [];
  const anyResp = Boolean(patient.fever || patient.rhinorrhea || patient.cough || (isGt6m && patient.soreThroat) || patient.dysphagia || (isGt5y && patient.pleuriticPain));
  if (anyResp || patient.pdRespNone) {
    if (patient.fever) positives.push('มีไข้/ตัวร้อน');
    else negatives.push('ไม่มีไข้');
    if (patient.rhinorrhea) positives.push('มีน้ำมูก/คัดจมูก');
    else negatives.push('ไม่มีน้ำมูก');
    if (patient.cough) {
      const cList = coughDetails.map(d => PD_LABELS.coughDetail[d] || d);
      if (patient.coughOtherText) cList.push(patient.coughOtherText);
      positives.push(`มีอาการไอ${cList.length > 0 ? ` (${cList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีอาการไอ');
    if (isGt6m) {
      if (patient.soreThroat) {
        const sList = soreThroatDetails.map(d => PD_LABELS.soreThroatDetail[d] || d);
        positives.push(`เจ็บคอ${sList.length > 0 ? ` (${sList.join(', ')})` : ''}`);
      } else negatives.push('ไม่เจ็บคอ');
    }
    if (patient.dysphagia) {
      const dList = dysphagiaDetails.map(d => PD_LABELS.dysphagiaDetail[d] || d);
      positives.push(`กลืนลำบาก/กลืนไม่ได้${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีกลืนลำบากหรือน้ำลายไหลย้อย');
    if (isGt5y) {
      if (patient.pleuriticPain) positives.push('เจ็บแปล๊บหน้าอกเวลาหายใจเข้าลึก');
      else negatives.push('ไม่มีเจ็บแปล๊บหน้าอกเวลาหายใจลึก');
    }
  }

  // 2.3 Cardiac / Allergy / Edema
  const allergyTriggers = Array.isArray(patient.allergyTriggers) ? patient.allergyTriggers : [];
  const anyCardio = Boolean(patient.hasAllergy || patient.hasEdema || (isGt5y && (patient.chestPain || patient.palpitation || patient.tingling)));
  if (anyCardio || patient.pdCardioNone) {
    if (patient.hasAllergy) {
      const tList = allergyTriggers.map(t => PD_LABELS.allergyTrigger[t] || t);
      if (patient.allergyTriggerText) tList.push(patient.allergyTriggerText);
      positives.push(`ผื่นลมพิษ/ปากบวมตาบวม/แน่นคอ${tList.length > 0 ? ` (${tList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีผื่นลมพิษหรือปากบวมตาบวม');
    if (patient.hasEdema) positives.push('ตาบวม/หน้าบวม/ขาบวมหรือตัวบวม');
    else negatives.push('ไม่มีอาการบวมตามใบหน้าหรือแขนขา');
    if (isGt5y) {
      if (patient.chestPain) positives.push('เจ็บแน่นหน้าอกร่วมด้วย');
      else negatives.push('ไม่มีเจ็บแน่นหน้าอก');
      if (patient.palpitation) positives.push('ใจสั่น/หัวใจเต้นเร็วมาก');
      else negatives.push('ไม่มีอาการใจสั่น');
      if (patient.tingling) positives.push('ชารอบปาก/ปลายมือหรือมือจีบเกร็ง');
    }
  }

  // 2.4 GI / Metabolic
  const abdpainDetails = Array.isArray(patient.abdpainDetails) ? patient.abdpainDetails : [];
  const anyGi = Boolean(patient.severeVomit || patient.abdpain || patient.dkaPolydipsiaPolyuria);
  if (anyGi || patient.pdGiNone) {
    if (patient.severeVomit) positives.push('อาเจียนมาก/กินดื่มไม่ได้');
    else negatives.push('ไม่อาเจียนรุนแรง');
    if (patient.abdpain) {
      const aList = abdpainDetails.map(a => PD_LABELS.abdpainDetail[a] || a);
      if (patient.abdpainOtherText) aList.push(patient.abdpainOtherText);
      positives.push(`ปวดท้องร่วมด้วย${aList.length > 0 ? ` (${aList.join(', ')})` : ''}`);
    } else negatives.push('ไม่ปวดท้อง');
    if (patient.dkaPolydipsiaPolyuria) positives.push('หิวน้ำบ่อย/ปัสสาวะบ่อย/น้ำหนักลด');
    else negatives.push('ไม่มีหิวน้ำบ่อยหรือปัสสาวะบ่อยผิดปกติ');
  }

  // 3.2 Risks & Perinatal
  const anyRisk = Boolean(patient.periPreterm || patient.periNicu || patient.periBpd || patient.periComplication || patient.riskChoking || patient.riskSmokeInhalation || patient.riskChestTraumaPneumo || patient.riskCloseContact);
  if (anyRisk || patient.pdRiskNone) {
    if (isLte6m) {
      if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
      if (patient.periNicu) positives.push('เคยนอนหออภิบาลทารก (NICU)');
      if (patient.periBpd) positives.push('เคยใส่ท่อช่วยหายใจ/มีโรคปอดทารกแรกเกิด');
      if (patient.periComplication) positives.push(`มีภาวะแทรกซ้อนหลังคลอด${patient.periComplicationText ? ` (${patient.periComplicationText})` : ''}`);
    }
    if (patient.riskChoking) positives.push(`สำลักอาหาร นม หรือของชิ้นเล็ก${patient.chokingText ? ` (${patient.chokingText})` : ''}`);
    else if (patient.pdRiskNone) negatives.push('ไม่มีประวัติสำลักอาหารหรือสิ่งแปลกปลอม');
    if (patient.riskSmokeInhalation) positives.push('สูดดมควันไฟ/ควันพิษ/สารเคมี');
    if (patient.riskChestTraumaPneumo) positives.push('ถูกกระแทกหน้าอก/เคยมีภาวะปอดรั่ว');
    if (patient.riskCloseContact) positives.push('คนในบ้าน / คนใกล้ชิดป่วยมีไข้ไอ');
    if (patient.pdRiskNone) negatives.push('ปฏิเสธสูดดมควันพิษ บาดเจ็บหน้าอก และสัมผัสผู้ป่วยติดเชื้อในบ้าน');
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const isFemale = patient.gender === 'หญิง';
  let femaleLine = '';
  let femaleStr = '';
  if (isFemale && ((patient.pregnancyStatus && patient.pregnancyStatus !== 'not_applicable' && PD_LABELS.pregnancy[patient.pregnancyStatus]) || patient.lmpDate)) {
    const pregText = PD_LABELS.pregnancy[patient.pregnancyStatus] || 'ไม่ได้ระบุสถานะการตั้งครรภ์';
    const gaText = (patient.pregnancyStatus === 'pregnant' && patient.pregnancyWeeks) ? ` (GA ${patient.pregnancyWeeks})` : '';
    const lmpText = patient.lmpDate ? `, LMP ${patient.lmpDate}` : '';
    femaleStr = `${pregText}${gaText}${lmpText}`;
    femaleLine = `\n• ประวัติสตรี: ${femaleStr}`;
  }

  const hospLabel = PD_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• รูปแบบการเริ่ม: ${onsetStr}
• ระดับความเหนื่อย: ${severityText}${extraGeneralLines}
• ลักษณะการหายใจ: ${breathText}
• ยาพ่นขยายหลอดลม 24 ชม.: ${inhalerStr}${femaleLine}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการเหนื่อย/หายใจหอบเป็นมา ${durationText} (${onsetStr}) ระดับความเหนื่อย: ${severityText} ลักษณะการหายใจ: ${breathText} การใช้ยาพ่นขยายหลอดลม 24 ชม.: ${inhalerStr}${femaleStr ? ` ประวัติสตรี: ${femaleStr}` : ''}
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
      chief_complaint: 'pediatric_dyspnea',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_dyspnea_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      onset_mode: patient.onsetMode || null,
      severity_label: severityText,
      breathing_characteristics: breathText,
      inhaler_freq_24h: patient.inhalerFreq || null,
      inhaler_relief: patient.inhalerRelief || null,
      inhaler_prior_icu: Boolean(patient.inhalerPriorIcu)
    },
    female_reproductive_history: isFemale ? {
      pregnancy_status: patient.pregnancyStatus || 'not_applicable',
      gestational_age_weeks: patient.pregnancyWeeks || '',
      lmp_date: patient.lmpDate || ''
    } : null,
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

// --- 3-Card Pediatric Dyspnea Form HTML (Uniform Typography + Zero Default Bias) ---
const PD_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-sky-100 text-sky-700 p-2 rounded-xl"><i data-lucide="clock" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา รูปแบบการเริ่ม ระดับความเหนื่อย และลักษณะการหายใจ</h2>
      <p class="text-xs text-slate-500">ข้อมูลอาการหอบเหนื่อยและการสังเกตการหายใจของเด็ก</p>
    </div>
  </div>

  <div id="pdAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="pdAgeStageBadgeText">ชุดคำถาม: เด็กโต/วัยรุ่น (&gt; 5 – 15 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการเหนื่อย / หายใจหอบมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="pdDurationVal" min="1" max="1000" placeholder="เช่น 2 หรือ 6" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="pdDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 รูปแบบการเริ่มมีอาการเหนื่อย:</label>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'pdOnsetMode', value: 'sudden', title: pdWrap('เกิดขึ้น', 'ฉับพลันทันที'), desc: 'เป็นทันทีในไม่กี่นาที' },
        { kind: 'radio', name: 'pdOnsetMode', value: 'gradual', title: pdWrap('ค่อยๆ เหนื่อย', 'มากขึ้นเรื่อยๆ'), desc: 'ค่อยๆ หอบเพิ่มเป็นชั่วโมงหรือหลายวัน' },
        { kind: 'radio', name: 'pdOnsetMode', value: 'chronic', title: pdWrap('เหนื่อยเป็นๆ หายๆ', 'มานาน'), desc: 'เป็นซ้ำบ่อยและครั้งนี้หอบมากขึ้น' }
      ])}
    </div>

    <!-- 1.3 Adaptive Severity / Feeding / Posture -->
    <div id="pdSevInfantWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ระดับความเหนื่อยและการดูดนมของทารก (&le; 6 เดือน):</label>
        ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pdInfantSeverity', value: 'normal_feed', title: pdWrap('หายใจเร็ว แต่ยัง', 'ดูดนมได้ปกติ') },
          { kind: 'radio', name: 'pdInfantSeverity', value: 'sweat_tiring', title: pdWrap('ดูดนมเหนื่อย พักบ่อย', '/ เหงื่อออกหัว') },
          { kind: 'radio', name: 'pdInfantSeverity', value: 'refusing_feed', title: pdWrap('หอบมาก ไม่ยอมดูดนม', '/ ดูดไม่ไหว') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
        ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pdInfantUrine', value: 'normal', title: pdWrap('เปียกปกติ', '(≥ 6 ผืน)') },
          { kind: 'radio', name: 'pdInfantUrine', value: 'decreased', title: pdWrap('เปียกน้อยลง', '(< 4 ผืน)') },
          { kind: 'radio', name: 'pdInfantUrine', value: 'anuria', title: pdWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
    </div>

    <div id="pdSevChildWrap" class="hidden pt-3 border-t border-slate-100">
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ระดับความเหนื่อยและการเล่น/กินของเด็ก (&gt; 6 เดือน – &le; 5 ปี):</label>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'pdChildSeverity', value: 'play_exertion', title: pdWrap('เหนื่อยเมื่อวิ่งเล่น', 'ยังพูด/กินได้') },
        { kind: 'radio', name: 'pdChildSeverity', value: 'rest_poor_po', title: pdWrap('หอบขณะนั่งพัก /', 'กินดื่มลดลง') },
        { kind: 'radio', name: 'pdChildSeverity', value: 'unable_speak_drink', title: pdWrap('หอบมาก', 'ร้องไม่มีเสียง /', 'ไม่ยอมกินดื่ม') }
      ])}
    </div>

    <div id="pdSevOlderWrap" class="pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ระดับความเหนื่อยในขณะนี้ (&gt; 5 – 15 ปี):</label>
        ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'pdOlderSeverity', value: 'exertion', title: pdWrap('เหนื่อยเฉพาะเวลา', 'ออกแรง / เล่นกีฬา') },
          { kind: 'radio', name: 'pdOlderSeverity', value: 'walking', title: pdWrap('เหนื่อยเวลาเดิน /', 'ทำกิจวัตรทั่วไป') },
          { kind: 'radio', name: 'pdOlderSeverity', value: 'at_rest', title: pdWrap('เหนื่อยตลอดเวลา', 'แม้นั่งพักเฉยๆ') },
          { kind: 'radio', name: 'pdOlderSeverity', value: 'speaks_in_words', title: pdWrap('เหนื่อยมาก จนพูดได้', 'ทีละคำ') }
        ])}
      </div>
      <div>
        ${renderPdSysHeader('compass', 'text-indigo-600', 'ความสัมพันธ์กับท่านอน', 'pd_pos_none', 'handlePdPosNone(this.checked)', 'เหนื่อยพอๆ กันทุกท่า')}
        ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'pd_pos_orthopnea', onchange: 'handlePdPosItem(this)', title: pdWrap('นอนราบไม่ได้', 'ต้องหนุนหมอนสูง') },
          { id: 'pd_pos_pnd', onchange: 'handlePdPosItem(this)', title: pdWrap('สะดุ้งตื่นมา', 'หอบกลางดึก') }
        ])}
      </div>
    </div>

    <div class="pt-3 border-t border-slate-100">
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 ลักษณะการหายใจและเสียงที่สังเกตพบ (เลือกได้หลายข้อ):</label>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pdBreathChar', value: 'retractions', title: pdWrap('หายใจแรง อกบุ๋ม /', 'ปีกจมูกบาน') },
        { name: 'pdBreathChar', value: 'tachypnea', title: pdWrap('หายใจเร็วถี่', 'กว่าปกติ') },
        { name: 'pdBreathChar', value: 'wheezing', title: pdWrap('หายใจมีเสียงวี้ด', 'ในอก') },
        { name: 'pdBreathChar', value: 'stridor', title: pdWrap('หายใจเข้า มีเสียง', 'ฮืดที่ลำคอ') },
        { wrapId: 'pd_card_apnea', id: 'pd_char_apnea', hidden: true, title: pdWrap('หยุดหายใจเป็นพักๆ', '/ หายใจคราง') },
        { wrapId: 'pd_card_chest_tight', id: 'pd_char_chest_tight', title: pdWrap('แน่นอึดอัดในหน้าอก', '/ หายใจไม่อิ่ม') },
        { id: 'pd_char_other_chk', onchange: "handlePdOtherChk('pd_char_other_chk','pd_char_other_wrap','pd_char_other_text')", title: pdWrap('อื่นๆ (ระบุลักษณะ)') }
      ])}
      <div id="pd_char_other_wrap" class="hidden mt-2.5">
        <input type="text" id="pd_char_other_text" placeholder="ระบุลักษณะการหายใจเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white">
      </div>
    </div>
  </div>
</div>`;

const PD_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการหอบเหนื่อย</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับผู้ป่วยในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 สีผิว ความรู้สึกตัว และการไหลเวียน -->
  <div class="py-4 border-b border-slate-100">
    ${renderPdSysHeader('alert-octagon', 'text-rose-600', '2.1 อาการเตือนทางสีผิว ความรู้สึกตัว และการไหลเวียน', 'pd_sx_circ_none', "handlePdGroupNone('pd_sx_circ_none',['pd_sx_cyanosis','pd_sx_lethargy','pd_sx_poor_perfusion','pd_sx_syncope'])")}
    ${renderPdGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pd_sx_cyanosis', onchange: "handlePdItemToggle('pd_sx_circ_none','pd_sx_cyanosis')", title: pdWrap('ปาก ลิ้น หรือ', 'ปลายมือเขียวคล้ำ') },
      { id: 'pd_sx_lethargy', onchange: "handlePdItemToggle('pd_sx_circ_none','pd_sx_lethargy')", title: pdWrap('ซึมลงมาก /', 'ปลุกตื่นยาก') },
      { id: 'pd_sx_poor_perfusion', onchange: "handlePdItemToggle('pd_sx_circ_none','pd_sx_poor_perfusion')", title: pdWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { wrapId: 'pd_card_syncope', id: 'pd_sx_syncope', onchange: "handlePdItemToggle('pd_sx_circ_none','pd_sx_syncope')", title: pdWrap('หน้ามืด วูบ /', 'เป็นลม') }
    ])}
  </div>

  <!-- 2.2 ระบบทางเดินหายใจ ลำคอ และไข้ -->
  <div class="py-4 border-b border-slate-100">
    ${renderPdSysHeader('wind', 'text-sky-600', '2.2 ระบบทางเดินหายใจ ลำคอ และไข้', 'pd_sx_resp_none', "handlePdGroupNone('pd_sx_resp_none',['pd_sx_fever','pd_sx_rhinorrhea','pd_sx_cough','pd_sx_sore_throat','pd_sx_dysphagia','pd_sx_pleuritic'],[{wrap:'pdCoughBranch',clearNames:['pdCoughDetail'],clearChecks:['pd_cough_other_chk'],clearInputs:['pd_cough_other_text']},{wrap:'pd_cough_other_wrap'},{wrap:'pdSoreThroatBranch',clearNames:['pdSoreThroatDetail']},{wrap:'pdDysphagiaBranch',clearNames:['pdDysphagiaDetail']}])")}
    ${renderPdGrid('grid-cols-2 sm:grid-cols-3', [
      { id: 'pd_sx_fever', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_fever')", title: pdWrap('มีไข้ / ตัวร้อน') },
      { id: 'pd_sx_rhinorrhea', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_rhinorrhea')", title: pdWrap('มีน้ำมูก /', 'คัดจมูก') },
      { id: 'pd_sx_cough', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_cough','pdCoughBranch',{names:['pdCoughDetail'],checks:['pd_cough_other_chk'],wraps:['pd_cough_other_wrap'],inputs:['pd_cough_other_text']})", title: pdWrap('มีอาการไอ') },
      { wrapId: 'pd_card_sore_throat', id: 'pd_sx_sore_throat', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_sore_throat','pdSoreThroatBranch',{names:['pdSoreThroatDetail']})", title: pdWrap('เจ็บคอ') },
      { wrapId: 'pd_card_dysphagia', id: 'pd_sx_dysphagia', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_dysphagia','pdDysphagiaBranch',{names:['pdDysphagiaDetail']})", title: pdWrap('กลืนลำบาก /', 'กลืนไม่ได้') },
      { wrapId: 'pd_card_pleuritic', id: 'pd_sx_pleuritic', onchange: "handlePdItemToggle('pd_sx_resp_none','pd_sx_pleuritic')", title: pdWrap('เจ็บแปล๊บหน้าอก', 'เวลาหายใจเข้าลึก') }
    ])}
    <div id="pdCoughBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">เจาะลึกอาการไอ (เลือกได้หลายข้อ):</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pdCoughDetail', value: 'dry', title: pdWrap('ไอแห้งๆ'), compact: true, bgWhite: true },
        { name: 'pdCoughDetail', value: 'phlegm', title: pdWrap('ไอมีเสมหะ /', 'ครืดคราด'), compact: true, bgWhite: true },
        { wrapId: 'pd_card_cough_barking', name: 'pdCoughDetail', value: 'barking', title: pdWrap('ไอเสียงก้อง คล้าย', 'สุนัขเห่า'), compact: true, bgWhite: true },
        { name: 'pdCoughDetail', value: 'paroxysmal', title: pdWrap('ไอเป็นชุด', 'จนหน้าแดง / อาเจียน'), compact: true, bgWhite: true },
        { wrapId: 'pd_card_cough_hemoptysis', name: 'pdCoughDetail', value: 'hemoptysis', title: pdWrap('ไอมีเลือดสดปน'), compact: true, bgWhite: true },
        { id: 'pd_cough_other_chk', onchange: "handlePdOtherChk('pd_cough_other_chk','pd_cough_other_wrap','pd_cough_other_text')", title: pdWrap('อื่นๆ (ระบุ)'), compact: true, bgWhite: true }
      ])}
      <div id="pd_cough_other_wrap" class="hidden mt-2">
        <input type="text" id="pd_cough_other_text" placeholder="ระบุลักษณะอาการไอเพิ่มเติม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
    <div id="pdSoreThroatBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">อาการร่วมที่คอ (เลือกได้หลายข้อ):</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pdSoreThroatDetail', value: 'voice_muffled', title: pdWrap('เสียงเปลี่ยน /', 'เสียงอู้อี้'), compact: true, bgWhite: true },
        { name: 'pdSoreThroatDetail', value: 'trismus', title: pdWrap('อ้าปากได้น้อย /', 'เจ็บเวลาอ้าปาก'), compact: true, bgWhite: true },
        { name: 'pdSoreThroatDetail', value: 'neck_swelling_stiff', title: pdWrap('คอบวม /', 'ก้มหรือหันคอเจ็บ'), compact: true, bgWhite: true },
        { name: 'pdSoreThroatDetail', value: 'tonsils_exudate', title: pdWrap('คอแดงมาก /', 'มีจุดขาวในคอ'), compact: true, bgWhite: true }
      ])}
    </div>
    <div id="pdDysphagiaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">ลักษณะอาการกลืนลำบาก / กลืนไม่ได้ (เลือกได้หลายข้อ):</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pdDysphagiaDetail', value: 'drooling', title: pdWrap('น้ำลายไหลย้อย', 'ตลอดเวลา'), compact: true, bgWhite: true },
        { name: 'pdDysphagiaDetail', value: 'cannot_swallow_liquid', title: pdWrap('กลืนน้ำหรือนม', 'ไม่ได้เลย'), compact: true, bgWhite: true },
        { name: 'pdDysphagiaDetail', value: 'stuck_sensation', title: pdWrap('รู้สึกเหมือนมี', 'อะไรติดคอ'), compact: true, bgWhite: true },
        { name: 'pdDysphagiaDetail', value: 'tripod_lean_forward', title: pdWrap('ต้องนั่งโน้มตัว', 'หรือเงยคอช่วย'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.3 ระบบหัวใจ อาการบวม และภูมิแพ้เฉียบพลัน -->
  <div class="py-4 border-b border-slate-100">
    ${renderPdSysHeader('heart-pulse', 'text-amber-600', '2.3 ระบบหัวใจ อาการบวม และภูมิแพ้เฉียบพลัน', 'pd_sx_cardio_none', "handlePdGroupNone('pd_sx_cardio_none',['pd_sx_allergy','pd_sx_edema','pd_sx_chestpain','pd_sx_palpitation','pd_sx_tingling'],[{wrap:'pdAllergyBranch',clearNames:['pdAllergyTrigger'],clearInputs:['pd_allergy_trigger_text']}])")}
    ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pd_sx_allergy', onchange: "handlePdItemToggle('pd_sx_cardio_none','pd_sx_allergy','pdAllergyBranch',{names:['pdAllergyTrigger'],inputs:['pd_allergy_trigger_text']})", title: pdWrap('ผื่นลมพิษ /', 'ปากบวมตาบวม /', 'แน่นคอ') },
      { id: 'pd_sx_edema', onchange: "handlePdItemToggle('pd_sx_cardio_none','pd_sx_edema')", title: pdWrap('ตาบวม / หน้าบวม /', 'ขาบวมหรือตัวบวม') },
      { wrapId: 'pd_card_chestpain', id: 'pd_sx_chestpain', onchange: "handlePdItemToggle('pd_sx_cardio_none','pd_sx_chestpain')", title: pdWrap('เจ็บแน่นหน้าอก', 'ร่วมด้วย') },
      { wrapId: 'pd_card_palpitation', id: 'pd_sx_palpitation', onchange: "handlePdItemToggle('pd_sx_cardio_none','pd_sx_palpitation')", title: pdWrap('ใจสั่น /', 'หัวใจเต้นเร็วมาก') },
      { wrapId: 'pd_card_tingling', id: 'pd_sx_tingling', onchange: "handlePdItemToggle('pd_sx_cardio_none','pd_sx_tingling')", title: pdWrap('ชารอบปาก /', 'ชาปลายมือ /', 'มือจีบเกร็ง') }
    ])}
    <div id="pdAllergyBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block">สิ่งที่สัมผัสก่อนเกิดอาการแพ้:</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pdAllergyTrigger', value: 'food_med', title: pdWrap('หลังทานอาหาร หรือ', 'ยาใหม่ 1–2 ชม.'), compact: true, bgWhite: true },
        { name: 'pdAllergyTrigger', value: 'insect', title: pdWrap('หลังถูกแมลง', 'สัตว์กัดต่อย'), compact: true, bgWhite: true }
      ])}
      <input type="text" id="pd_allergy_trigger_text" placeholder="ระบุชื่ออาหาร ยา หรือแมลงที่สงสัย (ถ้าทราบ)..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 2.4 ระบบทางเดินอาหารและอาการร่วมอื่น -->
  <div class="pt-4">
    ${renderPdSysHeader('utensils', 'text-indigo-600', '2.4 ระบบทางเดินอาหารและอาการร่วมอื่น', 'pd_sx_gi_none', "handlePdGroupNone('pd_sx_gi_none',['pd_sx_vomit','pd_sx_abdpain','pd_sx_dka'],[{wrap:'pdAbdpainBranch',clearNames:['pdAbdpainDetail'],clearChecks:['pd_abdpain_other_chk'],clearInputs:['pd_abdpain_other_text']},{wrap:'pd_abdpain_other_wrap'}])")}
    ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pd_sx_vomit', onchange: "handlePdItemToggle('pd_sx_gi_none','pd_sx_vomit')", title: pdWrap('อาเจียนมาก /', 'กินดื่มไม่ได้') },
      { id: 'pd_sx_abdpain', onchange: "handlePdItemToggle('pd_sx_gi_none','pd_sx_abdpain','pdAbdpainBranch',{names:['pdAbdpainDetail'],checks:['pd_abdpain_other_chk'],wraps:['pd_abdpain_other_wrap'],inputs:['pd_abdpain_other_text']})", title: pdWrap('ปวดท้องร่วมด้วย') },
      { id: 'pd_sx_dka', onchange: "handlePdItemToggle('pd_sx_gi_none','pd_sx_dka')", title: pdWrap('หิวน้ำบ่อย /', 'ปัสสาวะบ่อย /', 'น้ำหนักลด') }
    ])}
    <div id="pdAbdpainBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">ลักษณะอาการปวดท้อง:</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pdAbdpainDetail', value: 'rlq_bent', title: pdWrap('ปวดท้องน้อยขวา /', 'เดินตัวงอ'), compact: true, bgWhite: true },
        { name: 'pdAbdpainDetail', value: 'diffuse', title: pdWrap('ปวดทั่วท้อง'), compact: true, bgWhite: true },
        { id: 'pd_abdpain_other_chk', onchange: "handlePdOtherChk('pd_abdpain_other_chk','pd_abdpain_other_wrap','pd_abdpain_other_text')", title: pdWrap('อื่นๆ (ระบุตำแหน่ง', 'หรือลักษณะ)'), compact: true, bgWhite: true }
      ])}
      <div id="pd_abdpain_other_wrap" class="hidden mt-2">
        <input type="text" id="pd_abdpain_other_text" placeholder="ระบุตำแหน่ง หรือลักษณะอาการปวดท้องเพิ่มเติม (เช่น ปวดจุกลิ้นปี่ ปวดรอบสะดือ)..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>
</div>`;

const PD_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-emerald-100 text-emerald-700 p-2 rounded-xl"><i data-lucide="shield-alert" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. การพ่นยาขยายหลอดลม เหตุการณ์นำ และปัจจัยเสี่ยงจำเพาะ</h2>
      <p class="text-xs text-slate-500">ข้อมูลการใช้ยาพ่นฉุกเฉิน ประวัติแรกคลอด เหตุการณ์นำ และอาการเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 การใช้ยาพ่นขยายหลอดลม 24 ชม. -->
  <div class="pb-4 border-b border-slate-100">
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.1 การใช้ยาพ่นขยายหลอดลมฉุกเฉินใน 24 ชั่วโมงที่ผ่านมา:</label>
    ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
      { kind: 'radio', name: 'pdInhalerFreq', value: 'none', onchange: "handlePdInhalerFreqChange('none')", title: pdWrap('ไม่ได้ใช้ยาพ่น') },
      { kind: 'radio', name: 'pdInhalerFreq', value: '1_to_2', onchange: "handlePdInhalerFreqChange('1_to_2')", title: pdWrap('พ่นยาไปแล้ว', '1–2 ครั้ง') },
      { kind: 'radio', name: 'pdInhalerFreq', value: 'gte_3', onchange: "handlePdInhalerFreqChange('gte_3')", title: pdWrap('พ่นยาไปแล้ว', '3 ครั้งขึ้นไป') }
    ])}
    <div id="pdInhalerSubWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">ผลหลังพ่นยา:</span>
        ${renderPdGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pdInhalerRelief', value: 'good', title: pdWrap('อาการเหนื่อย', 'ดีขึ้นมาก'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'pdInhalerRelief', value: 'partial', title: pdWrap('ดีขึ้นชั่วคราว', 'แล้วกลับมาหอบ'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'pdInhalerRelief', value: 'poor', title: pdWrap('ไม่ดีขึ้นเลย /', 'หอบมากขึ้น'), compact: true, bgWhite: true }
        ])}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">เวลาที่พ่นยาล่าสุด:</span>
          <input type="text" id="pdInhalerLastTime" data-universal-time="true" placeholder="เช่น 14:30 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('pdInhalerTimeUnknown');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800">
        </div>
        <div>
          ${renderPdOpt({ id: 'pdInhalerTimeUnknown', onchange: 'handlePdInhalerTimeUnknown()', title: pdWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>
      ${renderPdOpt({ id: 'pdInhalerPriorIcu', title: pdWrap('เคยนอน ICU หรือ', 'ใส่ท่อช่วยหายใจ'), compact: true, bgWhite: true })}
    </div>
  </div>

  <!-- 3.2 เหตุการณ์นำและปัจจัยเสี่ยงจำเพาะ -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPdSysHeader('clipboard-check', 'text-emerald-600', '3.2 เหตุการณ์นำและปัจจัยเสี่ยงจำเพาะ', 'pd_sx_risk_none', "handlePdGroupNone('pd_sx_risk_none',['pd_peri_preterm','pd_peri_nicu','pd_peri_bpd','pd_peri_complication','pd_risk_choking','pd_risk_smoke','pd_risk_chest_trauma','pd_risk_close_contact'],[{wrap:'pdPeriCompWrap',clearInputs:['pd_peri_comp_text']},{wrap:'pdChokingWrap',clearInputs:['pd_choking_text']}])", 'ไม่มีปัจจัยเสี่ยง')}

    <div id="pdPerinatalGroup" class="hidden p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">ประวัติแรกคลอด (เฉพาะทารกอายุ ≤ 6 เดือน):</span>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pd_peri_preterm', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_peri_preterm')", title: pdWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)'), compact: true, bgWhite: true },
        { id: 'pd_peri_nicu', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_peri_nicu')", title: pdWrap('เคยนอนหออภิบาลทารก', '(NICU)'), compact: true, bgWhite: true },
        { id: 'pd_peri_bpd', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_peri_bpd')", title: pdWrap('เคยใส่ท่อ', 'ช่วยหายใจ /', 'โรคปอดแรกเกิด'), compact: true, bgWhite: true },
        { id: 'pd_peri_complication', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_peri_complication','pdPeriCompWrap',{inputs:['pd_peri_comp_text']})", title: pdWrap('เด็กมีภาวะแทรกซ้อน', 'หลังคลอด'), compact: true, bgWhite: true }
      ])}
      <div id="pdPeriCompWrap" class="hidden pt-1">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
        <input type="text" id="pd_peri_comp_text" placeholder="เช่น สำลักขี้เทา ตัวเหลือง หัวใจแต่กำเนิด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    ${renderPdGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pd_risk_choking', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_risk_choking','pdChokingWrap',{inputs:['pd_choking_text']})", title: pdWrap('สำลักอาหาร นม', 'หรือของชิ้นเล็ก') },
      { id: 'pd_risk_smoke', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_risk_smoke')", title: pdWrap('สูดดมควันไฟ /', 'ควันพิษ / สารเคมี') },
      { id: 'pd_risk_chest_trauma', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_risk_chest_trauma')", title: pdWrap('ถูกกระแทกหน้าอก /', 'เคยมีภาวะปอดรั่ว') },
      { id: 'pd_risk_close_contact', onchange: "handlePdItemToggle('pd_sx_risk_none','pd_risk_close_contact')", title: pdWrap('คนในบ้าน /', 'คนใกล้ชิด', 'ป่วยมีไข้ไอ'), desc: 'เช่น RSV, ไข้หวัดใหญ่, โควิด' }
    ])}
    <div id="pdChokingWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสิ่งที่สำลัก (ถ้าทราบ):</label>
      <input type="text" id="pd_choking_text" placeholder="เช่น ถั่ว ขนม ชิ้นส่วนของเล่น นม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 เฉพาะเด็กหญิงอายุ >= 10 ปี -->
  <div id="pdFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="p-3 bg-pink-50 border border-pink-200 rounded-xl text-xs text-slate-800">
      <strong>3.3 เฉพาะเด็กหญิง (อายุ 10–15 ปี):</strong> ข้อมูลประจำเดือนและการตั้งครรภ์ช่วยแพทย์ประเมินความปลอดภัยก่อนตรวจเพิ่มเติม
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">สถานะประจำเดือนหรือการตั้งครรภ์:</label>
      ${renderPdGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'pdPregnancyStatus', value: 'premenarche', onchange: "handlePdPregnancyChange('premenarche')", title: pdWrap('ยังไม่เคยมี', 'ประจำเดือน'), compact: true },
        { kind: 'radio', name: 'pdPregnancyStatus', value: 'not_pregnant', onchange: "handlePdPregnancyChange('not_pregnant')", title: pdWrap('มีประจำเดือนปกติ', 'ไม่ได้ตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'pdPregnancyStatus', value: 'pregnant', onchange: "handlePdPregnancyChange('pregnant')", title: pdWrap('กำลังตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'pdPregnancyStatus', value: 'unsure', onchange: "handlePdPregnancyChange('unsure')", title: pdWrap('ไม่แน่ใจ'), compact: true }
      ])}
      <div id="pdPregnancyWeeksWrap" class="hidden mt-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <label class="block text-xs font-semibold text-slate-700 mb-1">อายุครรภ์โดยประมาณ:</label>
        <input type="text" id="pdPregnancyWeeks" placeholder="เช่น 12 สัปดาห์" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">วันแรกของประจำเดือนครั้งสุดท้าย (LMP):</label>
      <input type="text" id="pdLmpDate" data-universal-date="true" placeholder="วว/ดด/ปปปป (dd/mm/yyyy)" class="w-full sm:w-72 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white">
    </div>
  </div>

  <!-- 3.4 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองหรือเด็กต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pd_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือประวัติที่อยากแจ้งแพทย์หรือพยาบาล..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PD_FORM_HTML = `
<div id="pediatricDyspneaQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_dyspnea">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>การจัดท่าช่วยให้หายใจสะดวก:</strong> ให้เด็กนั่งหรืออุ้มพาดบ่าในท่าที่หายใจสบายที่สุด ไม่บังคับให้นอนราบ และคลายเสื้อผ้าที่รัดแน่นบริเวณคอและหน้าอก</p>
        <p>2. <strong>งดป้อนน้ำ นม หรืออาหารขณะหอบเหนื่อย:</strong> เพื่อป้องกันการสำลักเข้าปอดระหว่างรอแพทย์ประเมิน</p>
        <p>3. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> ปากหรือตัวเขียวคล้ำ, หยุดหายใจเป็นพักๆ, หายใจแรงอกบุ๋มมาก, หายใจเข้ามีเสียงฮืดที่ลำคอ, ซึมปลุกไม่ตื่น, หรือสำลักอาหาร/ของชิ้นเล็กแล้วหอบทันที</p>
      </div>
    </div>
  </div>
  ${PD_CARD1_HTML}
  ${PD_CARD2_HTML}
  ${PD_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_dyspnea',
  recordCc: 'pediatric_dyspnea',
  titleTh: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
  titleEn: 'Pediatric Dyspnea (< 15 yrs)',
  icon: 'wind',
  sectionDomId: 'pediatricDyspneaQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="wind" class="w-3.5 h-3.5 mr-1 text-sky-600"></i> CC: เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
  dateFields: ['pdLmpDate'],
  timeFields: ['pdInhalerLastTime'],
  branchIds: [
    'pd_char_other_wrap', 'pdCoughBranch', 'pd_cough_other_wrap',
    'pdSoreThroatBranch', 'pdDysphagiaBranch',
    'pdAllergyBranch', 'pdAbdpainBranch', 'pd_abdpain_other_wrap',
    'pdInhalerSubWrap', 'pdPerinatalGroup', 'pdPeriCompWrap', 'pdChokingWrap',
    'pdFemaleSection', 'pdPregnancyWeeksWrap'
  ],
  inputIdsToClear: [
    'pdDurationVal', 'pd_char_other_text', 'pd_cough_other_text',
    'pd_allergy_trigger_text', 'pd_abdpain_other_text',
    'pdInhalerLastTime', 'pd_peri_comp_text', 'pd_choking_text',
    'pdPregnancyWeeks', 'pdLmpDate', 'pd_other_free'
  ],
  formHtml: PD_FORM_HTML,

  algorithm: {
    id: 'pediatric_dyspnea',
    schemaCode: 'pediatric_dyspnea',
    titleTh: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
    titleEn: 'Pediatric Dyspnea (< 15 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Airway/respiratory failure (apnea/grunting, stridor, retractions, drooling, speaks in words), Cyanosis/shock/lethargy, Foreign body aspiration, Suspected anaphylaxis' },
      { level: 2, criteria: 'Refractory asthma (>=3 puffs or poor relief or prior ICU), Infant <=6m poor feeding/CHD/preterm, Pneumothorax/myocarditis/smoke inhalation, Pediatric DKA' },
      { level: 4, criteria: 'Mild exertional dyspnea with good oral intake, alert mental status, and zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPdAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPdFemaleSection(isPdFemaleTitle(arg));
  },

  onSelectForm() {
    applyPdAgeAdaptiveUi(getCurrentPdAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? pdConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPdAgeAdaptiveUi(m !== null ? m : getCurrentPdAgeMonths());
    const isFem = patient && (patient.gender === 'หญิง' || patient.gender === 'ชาย') ? patient.gender === 'หญิง' : undefined;
    syncPdFemaleSection(isFem, m !== null ? m : getCurrentPdAgeMonths());
    handlePdInhalerFreqChange();
  },

  resetForm() {
    ['pdOnsetMode', 'pdInfantSeverity', 'pdInfantUrine', 'pdChildSeverity', 'pdOlderSeverity',
     'pdInhalerFreq', 'pdInhalerRelief', 'pdPregnancyStatus'].forEach(n => setPdRadioVal(n, ''));
    ['pdBreathChar', 'pdCoughDetail', 'pdSoreThroatDetail', 'pdDysphagiaDetail', 'pdAllergyTrigger', 'pdAbdpainDetail'].forEach(n => setPdCheckboxGroup(n, []));
    [
      'pd_pos_none', 'pd_pos_orthopnea', 'pd_pos_pnd', 'pd_char_apnea', 'pd_char_chest_tight', 'pd_char_other_chk',
      'pd_sx_circ_none', 'pd_sx_cyanosis', 'pd_sx_lethargy', 'pd_sx_poor_perfusion', 'pd_sx_syncope',
      'pd_sx_resp_none', 'pd_sx_fever', 'pd_sx_rhinorrhea', 'pd_sx_cough', 'pd_cough_other_chk', 'pd_sx_sore_throat', 'pd_sx_dysphagia', 'pd_sx_pleuritic',
      'pd_sx_cardio_none', 'pd_sx_allergy', 'pd_sx_edema', 'pd_sx_chestpain', 'pd_sx_palpitation', 'pd_sx_tingling',
      'pd_sx_gi_none', 'pd_sx_vomit', 'pd_sx_abdpain', 'pd_abdpain_other_chk', 'pd_sx_dka',
      'pdInhalerTimeUnknown', 'pdInhalerPriorIcu',
      'pd_sx_risk_none', 'pd_peri_preterm', 'pd_peri_nicu', 'pd_peri_bpd', 'pd_peri_complication',
      'pd_risk_choking', 'pd_risk_smoke', 'pd_risk_chest_trauma', 'pd_risk_close_contact'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePdBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('pdDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPdAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = pdConvertAgeToMonths(ageVal, ageUnit);
    const { isLte6m, isGt6m, isGt6mTo5y, isGt5y } = getPdAgeFlags(ageMonths);
    const isFemale = (ctx.gender === 'หญิง') || (!ctx.gender && isPdFemaleTitle(ctx.patientTitle));

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => document.getElementById(id)?.value?.trim() || '';

    const rawDur = parseFloat(val('pdDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('pdDurationUnit')?.value || 'hours';
    const onsetMode = getPdRadioVal('pdOnsetMode') || '';

    const infantSeverity = isLte6m ? (getPdRadioVal('pdInfantSeverity') || '') : '';
    const infantUrine = isLte6m ? (getPdRadioVal('pdInfantUrine') || '') : '';
    const childSeverity = isGt6mTo5y ? (getPdRadioVal('pdChildSeverity') || '') : '';
    const olderSeverity = isGt5y ? (getPdRadioVal('pdOlderSeverity') || '') : '';

    const cough = chk('pd_sx_cough');
    const soreThroat = isGt6m && chk('pd_sx_sore_throat');
    const dysphagia = chk('pd_sx_dysphagia');
    const hasAllergy = chk('pd_sx_allergy');
    const abdpain = chk('pd_sx_abdpain');
    const periComplication = isLte6m && chk('pd_peri_complication');
    const riskChoking = chk('pd_risk_choking');

    const inhalerFreq = getPdRadioVal('pdInhalerFreq') || '';
    const usedInhaler = inhalerFreq === '1_to_2' || inhalerFreq === 'gte_3';
    const inhalerTimeUnknown = usedInhaler && chk('pdInhalerTimeUnknown');

    const allowFemaleData = isFemale && (ageMonths === null || ageMonths >= PD_FEMALE_MIN_MONTHS);
    const pregnancyStatus = allowFemaleData ? (getPdRadioVal('pdPregnancyStatus') || '') : 'not_applicable';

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
      chief_complaint: 'pediatric_dyspnea',
      chief_complaint_title: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      onsetMode,
      infantSeverity,
      infantUrine,
      childSeverity,
      olderSeverity,
      posNone: isGt5y && chk('pd_pos_none'),
      orthopnea: isGt5y && chk('pd_pos_orthopnea'),
      pnd: isGt5y && chk('pd_pos_pnd'),
      breathChars: getPdCheckedVals('pdBreathChar'),
      apneaGrunting: isLte6m && chk('pd_char_apnea'),
      chestTightness: isGt5y && chk('pd_char_chest_tight'),
      charOtherText: chk('pd_char_other_chk') ? val('pd_char_other_text') : '',
      pdCircNone: chk('pd_sx_circ_none'),
      cyanosis: chk('pd_sx_cyanosis'),
      lethargy: chk('pd_sx_lethargy'),
      poorPerfusion: chk('pd_sx_poor_perfusion'),
      syncope: isGt6m && chk('pd_sx_syncope'),
      pdRespNone: chk('pd_sx_resp_none'),
      fever: chk('pd_sx_fever'),
      rhinorrhea: chk('pd_sx_rhinorrhea'),
      cough,
      coughDetails: cough ? getPdCheckedVals('pdCoughDetail') : [],
      coughOtherText: (cough && chk('pd_cough_other_chk')) ? val('pd_cough_other_text') : '',
      soreThroat,
      soreThroatDetails: soreThroat ? getPdCheckedVals('pdSoreThroatDetail') : [],
      dysphagia,
      dysphagiaDetails: dysphagia ? getPdCheckedVals('pdDysphagiaDetail') : [],
      pleuriticPain: isGt5y && chk('pd_sx_pleuritic'),
      pdCardioNone: chk('pd_sx_cardio_none'),
      hasAllergy,
      allergyTriggers: hasAllergy ? getPdCheckedVals('pdAllergyTrigger') : [],
      allergyTriggerText: hasAllergy ? val('pd_allergy_trigger_text') : '',
      hasEdema: chk('pd_sx_edema'),
      chestPain: isGt5y && chk('pd_sx_chestpain'),
      palpitation: isGt5y && chk('pd_sx_palpitation'),
      tingling: isGt5y && chk('pd_sx_tingling'),
      pdGiNone: chk('pd_sx_gi_none'),
      severeVomit: chk('pd_sx_vomit'),
      abdpain,
      abdpainDetails: abdpain ? getPdCheckedVals('pdAbdpainDetail') : [],
      abdpainOtherText: (abdpain && chk('pd_abdpain_other_chk')) ? val('pd_abdpain_other_text') : '',
      dkaPolydipsiaPolyuria: chk('pd_sx_dka'),
      inhalerFreq,
      inhalerRelief: usedInhaler ? (getPdRadioVal('pdInhalerRelief') || '') : '',
      inhalerTimeUnknown,
      inhalerLastTime: (usedInhaler && !inhalerTimeUnknown) ? val('pdInhalerLastTime') : '',
      inhalerPriorIcu: usedInhaler && chk('pdInhalerPriorIcu'),
      pdRiskNone: chk('pd_sx_risk_none'),
      periPreterm: isLte6m && chk('pd_peri_preterm'),
      periNicu: isLte6m && chk('pd_peri_nicu'),
      periBpd: isLte6m && chk('pd_peri_bpd'),
      periComplication,
      periComplicationText: periComplication ? val('pd_peri_comp_text') : '',
      riskChoking,
      chokingText: riskChoking ? val('pd_choking_text') : '',
      riskSmokeInhalation: chk('pd_risk_smoke'),
      riskChestTraumaPneumo: chk('pd_risk_chest_trauma'),
      riskCloseContact: chk('pd_risk_close_contact'),
      pregnancyStatus,
      pregnancyWeeks: (allowFemaleData && pregnancyStatus === 'pregnant') ? val('pdPregnancyWeeks') : '',
      lmpDate: allowFemaleData ? val('pdLmpDate') : '',
      otherSymptomsFree: val('pd_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricDyspneaOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = pdConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPdAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = v ?? ''; };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePdBranch(wrapId, Boolean(v));
    };

    setElVal('pdDurationVal', patient.durationVal ?? '');
    setElVal('pdDurationUnit', patient.durationUnit || 'hours');
    setPdRadioVal('pdOnsetMode', patient.onsetMode);

    setPdRadioVal('pdInfantSeverity', patient.infantSeverity);
    setPdRadioVal('pdInfantUrine', patient.infantUrine);
    setPdRadioVal('pdChildSeverity', patient.childSeverity);
    setPdRadioVal('pdOlderSeverity', patient.olderSeverity);
    setElChk('pd_pos_none', patient.posNone);
    setElChk('pd_pos_orthopnea', patient.orthopnea);
    setElChk('pd_pos_pnd', patient.pnd);

    setPdCheckboxGroup('pdBreathChar', patient.breathChars);
    setElChk('pd_char_apnea', patient.apneaGrunting);
    setElChk('pd_char_chest_tight', patient.chestTightness);
    setElChk('pd_char_other_chk', Boolean(patient.charOtherText), 'pd_char_other_wrap');
    setElVal('pd_char_other_text', patient.charOtherText || '');

    setElChk('pd_sx_circ_none', patient.pdCircNone);
    setElChk('pd_sx_cyanosis', patient.cyanosis);
    setElChk('pd_sx_lethargy', patient.lethargy);
    setElChk('pd_sx_poor_perfusion', patient.poorPerfusion);
    setElChk('pd_sx_syncope', patient.syncope);

    setElChk('pd_sx_resp_none', patient.pdRespNone);
    setElChk('pd_sx_fever', patient.fever);
    setElChk('pd_sx_rhinorrhea', patient.rhinorrhea);
    setElChk('pd_sx_cough', patient.cough, 'pdCoughBranch');
    if (patient.cough) {
      setPdCheckboxGroup('pdCoughDetail', patient.coughDetails);
      setElChk('pd_cough_other_chk', Boolean(patient.coughOtherText), 'pd_cough_other_wrap');
      setElVal('pd_cough_other_text', patient.coughOtherText || '');
    }
    setElChk('pd_sx_sore_throat', patient.soreThroat, 'pdSoreThroatBranch');
    if (patient.soreThroat) setPdCheckboxGroup('pdSoreThroatDetail', patient.soreThroatDetails);
    setElChk('pd_sx_dysphagia', patient.dysphagia, 'pdDysphagiaBranch');
    if (patient.dysphagia) setPdCheckboxGroup('pdDysphagiaDetail', patient.dysphagiaDetails);
    setElChk('pd_sx_pleuritic', patient.pleuriticPain);

    setElChk('pd_sx_cardio_none', patient.pdCardioNone);
    setElChk('pd_sx_allergy', patient.hasAllergy, 'pdAllergyBranch');
    if (patient.hasAllergy) {
      setPdCheckboxGroup('pdAllergyTrigger', patient.allergyTriggers);
      setElVal('pd_allergy_trigger_text', patient.allergyTriggerText || '');
    }
    setElChk('pd_sx_edema', patient.hasEdema);
    setElChk('pd_sx_chestpain', patient.chestPain);
    setElChk('pd_sx_palpitation', patient.palpitation);
    setElChk('pd_sx_tingling', patient.tingling);

    setElChk('pd_sx_gi_none', patient.pdGiNone);
    setElChk('pd_sx_vomit', patient.severeVomit);
    setElChk('pd_sx_abdpain', patient.abdpain, 'pdAbdpainBranch');
    if (patient.abdpain) {
      setPdCheckboxGroup('pdAbdpainDetail', patient.abdpainDetails);
      setElChk('pd_abdpain_other_chk', Boolean(patient.abdpainOtherText), 'pd_abdpain_other_wrap');
      setElVal('pd_abdpain_other_text', patient.abdpainOtherText || '');
    }
    setElChk('pd_sx_dka', patient.dkaPolydipsiaPolyuria);

    setPdRadioVal('pdInhalerFreq', patient.inhalerFreq);
    handlePdInhalerFreqChange(patient.inhalerFreq);
    if (patient.inhalerFreq === '1_to_2' || patient.inhalerFreq === 'gte_3') {
      setPdRadioVal('pdInhalerRelief', patient.inhalerRelief);
      setElChk('pdInhalerTimeUnknown', patient.inhalerTimeUnknown);
      setElVal('pdInhalerLastTime', patient.inhalerTimeUnknown ? '' : (patient.inhalerLastTime || ''));
      setElChk('pdInhalerPriorIcu', patient.inhalerPriorIcu);
    }

    setElChk('pd_sx_risk_none', patient.pdRiskNone);
    setElChk('pd_peri_preterm', patient.periPreterm);
    setElChk('pd_peri_nicu', patient.periNicu);
    setElChk('pd_peri_bpd', patient.periBpd);
    setElChk('pd_peri_complication', patient.periComplication, 'pdPeriCompWrap');
    setElVal('pd_peri_comp_text', patient.periComplicationText || '');
    setElChk('pd_risk_choking', patient.riskChoking, 'pdChokingWrap');
    setElVal('pd_choking_text', patient.chokingText || '');
    setElChk('pd_risk_smoke', patient.riskSmokeInhalation);
    setElChk('pd_risk_chest_trauma', patient.riskChestTraumaPneumo);
    setElChk('pd_risk_close_contact', patient.riskCloseContact);

    const isFem = patient.gender === 'หญิง';
    syncPdFemaleSection(isFem, ageMonths);
    if (isFem && (ageMonths === null || ageMonths >= PD_FEMALE_MIN_MONTHS)) {
      setPdRadioVal('pdPregnancyStatus', patient.pregnancyStatus);
      handlePdPregnancyChange(patient.pregnancyStatus);
      setElVal('pdPregnancyWeeks', patient.pregnancyWeeks || '');
      setElVal('pdLmpDate', patient.lmpDate || '');
    }

    setElVal('pd_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricDyspneaRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricDyspneaRedFlags,
  updateOutputs: updatePediatricDyspneaOutputs,

  seedPatients: [
    {
      id: 'case-pd-01',
      queue_number: 'P1-011',
      hn: '6791101',
      name: 'ด.ช.ต้นกล้า รักษ์สุข',
      age: 3,
      ageUnit: 'months',
      weightKg: 5.1,
      gender: 'ชาย',
      chief_complaint: 'pediatric_dyspnea',
      chief_complaint_title: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T04:00:00.000Z',
      durationVal: 6,
      durationUnit: 'hours',
      onsetMode: 'gradual',
      infantSeverity: 'sweat_tiring',
      infantUrine: 'decreased',
      breathChars: ['retractions', 'wheezing'],
      apneaGrunting: true,
      pdCircNone: true,
      pdRespNone: false,
      fever: true,
      rhinorrhea: true,
      cough: true,
      coughDetails: ['phlegm'],
      pdCardioNone: true,
      pdGiNone: true,
      inhalerFreq: 'none',
      pdRiskNone: false,
      periPreterm: true,
      periNicu: true,
      riskCloseContact: true,
      otherSymptomsFree: 'หายใจอกบุ๋ม ดูดนมได้น้อยลง',
      hospRecordStatus: 'self',
      underlying: ['คลอดก่อนกำหนด / น้ำหนักแรกเกิดน้อย'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pd-02',
      queue_number: 'P2-012',
      hn: '6791102',
      name: 'ด.ญ.ใบบัว สายลม',
      age: 2,
      ageUnit: 'years',
      weightKg: 11.8,
      gender: 'หญิง',
      chief_complaint: 'pediatric_dyspnea',
      chief_complaint_title: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T04:15:00.000Z',
      durationVal: 4,
      durationUnit: 'hours',
      onsetMode: 'sudden',
      childSeverity: 'rest_poor_po',
      breathChars: ['stridor', 'retractions'],
      pdCircNone: true,
      pdRespNone: false,
      fever: true,
      rhinorrhea: true,
      cough: true,
      coughDetails: ['barking'],
      pdCardioNone: true,
      pdGiNone: true,
      inhalerFreq: 'none',
      pdRiskNone: true,
      otherSymptomsFree: 'ไอเสียงก้องคล้ายสุนัขเห่า หายใจเสียงดังตอนกลางคืน',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pd-03',
      queue_number: 'P3-013',
      hn: '6791103',
      name: 'ด.ช.กฤติน ชื่นใจ',
      age: 11,
      ageUnit: 'years',
      weightKg: 36,
      gender: 'ชาย',
      chief_complaint: 'pediatric_dyspnea',
      chief_complaint_title: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T04:30:00.000Z',
      durationVal: 3,
      durationUnit: 'hours',
      onsetMode: 'gradual',
      olderSeverity: 'speaks_in_words',
      orthopnea: true,
      breathChars: ['wheezing', 'retractions', 'tachypnea'],
      chestTightness: true,
      pdCircNone: true,
      pdRespNone: false,
      cough: true,
      coughDetails: ['dry'],
      pdCardioNone: true,
      pdGiNone: true,
      inhalerFreq: 'gte_3',
      inhalerRelief: 'poor',
      inhalerLastTime: '08:45',
      inhalerPriorIcu: true,
      pdRiskNone: true,
      otherSymptomsFree: 'พ่นยาขยายหลอดลมไปแล้ว 4 ครั้งอาการไม่ดีขึ้น',
      hospRecordStatus: 'additional',
      underlying: ['หอบหืด / ภูมิแพ้ทางเดินหายใจ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Salbutamol MDI, Budesonide',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pd-04',
      queue_number: 'P4-014',
      hn: '6791104',
      name: 'ด.ญ.นลินี อารีย์',
      age: 8,
      ageUnit: 'years',
      weightKg: 25.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_dyspnea',
      chief_complaint_title: 'เหนื่อย / หายใจหอบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T04:45:00.000Z',
      durationVal: 2,
      durationUnit: 'days',
      onsetMode: 'gradual',
      olderSeverity: 'exertion',
      posNone: true,
      breathChars: ['tachypnea'],
      pdCircNone: true,
      pdRespNone: false,
      fever: true,
      rhinorrhea: true,
      cough: true,
      coughDetails: ['dry'],
      pdCardioNone: true,
      pdGiNone: true,
      inhalerFreq: 'none',
      pdRiskNone: false,
      riskCloseContact: true,
      pregnancyStatus: 'not_applicable',
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
