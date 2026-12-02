// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 42_pediatric_palpitation.js
// อาการนำ: ใจสั่น ในเด็กอายุ < 15 ปี (Pediatric Palpitations < 15 yrs)
// ออกแบบตามมาตรฐาน 3 ช่วงอายุ (<= 1 ปี Infantile SVT, > 1 – <= 5 ปี, > 5 – 15 ปี)
// + คัดกรองคำถามเชิงความรู้สึกตามวัย + สตรี (>= 10 ปี) + กฎ (min, max] + Zero Default Bias
// =========================================================================

const PPAL_INFANT_MAX_MONTHS = 12;
const PPAL_YOUNG_MAX_MONTHS = 60;
const PPAL_TEEN_MIN_MONTHS = 120;

const PPAL_LABELS = {
  ageStage: {
    lt_1y: 'ทารก (≤ 1 ปี)',
    '1y_to_5y': 'เด็กเล็ก (> 1 – ≤ 5 ปี)',
    '5y_to_15y': 'เด็กโต / วัยรุ่น (> 5 – 15 ปี)'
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
  currentStatus: {
    ongoing: 'ยังใจสั่น / เต้นเร็วอยู่ในขณะนี้',
    resolved: 'อาการหายแล้ว (กลับมาเต้นปกติ)'
  },
  obsYoung: {
    parent_felt_rapid: 'ผู้ปกครองคลำอกรู้สึกหัวใจเต้นรัวเร็วมาก',
    device_high_hr: 'วัดชีพจรจากเครื่องวัดได้สูงผิดปกติ',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  obsOlder: {
    regular_fast: 'รู้สึกหัวใจเต้นเร็วแรงสม่ำเสมอ',
    irregular_skipping: 'รู้สึกหัวใจเต้นสะดุด / ไม่สม่ำเสมอ',
    fast_unsure_rhythm: 'รู้สึกหัวใจเต้นเร็วมากแต่บอกจังหวะไม่ได้',
    device_high_hr: 'วัดชีพจรจากเครื่องวัดได้สูงผิดปกติ',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  onsetPattern: {
    abrupt_switch: 'เริ่มทันทีและหยุดทันที (เหมือนกดสวิตช์)',
    gradual_ramp: 'ค่อยๆ เร็วขึ้นและค่อยๆ ช้าลง',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  episodeDuration: {
    lt_1m: 'ไม่กี่วินาที (< 1 นาที)',
    '1_to_5m': '1 – 5 นาที',
    '5_to_15m': '> 5 – 15 นาที',
    '15_to_60m': '> 15 – 60 นาที',
    gt_1h_continuous: 'มากกว่า 1 ชม. / ต่อเนื่องตลอด',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  alertness: {
    alert: 'รู้สึกตัวดี / ตอบสนองปกติ',
    lethargic_fussy: 'อ่อนเพลีย / ซึม หรือหงุดหงิดงอแงมาก',
    unresponsive_syncope: 'ซึมมาก ปลุกตื่นยาก / หน้ามืดเป็นลมหรือตัวอ่อนปวกเปียก'
  },
  infantFeed: {
    normal: 'ดูดนมได้ใกล้เคียงปกติ',
    tired_feeding: 'ดูดได้นิดเดียวแล้วเหนื่อย / หยุดพักบ่อย',
    refusing: 'ไม่ยอมดูดนมเลย'
  },
  infantUrine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง'
  },
  context: {
    exertion_play: 'ขณะออกกำลังกาย / วิ่งเล่น',
    at_rest: 'ขณะนั่งเฉยๆ หรือนอนพัก',
    after_fever_gi: 'หลังมีไข้ / ป่วย / อาเจียนถ่ายเหลว',
    startle_crying_young: 'หลังตกใจ / ร้องไห้หนัก',
    stress_late_night_older: 'หลังตกใจ / เครียด / นอนดึก',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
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
function ppalConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePpalAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '5y_to_15y';
  if (ageMonths <= PPAL_INFANT_MAX_MONTHS) return 'lt_1y';
  if (ageMonths <= PPAL_YOUNG_MAX_MONTHS) return '1y_to_5y';
  return '5y_to_15y';
}

function getPpalAgeFlags(ageMonths) {
  const stage = resolvePpalAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte1y = valid && ageMonths <= PPAL_INFANT_MAX_MONTHS;
  const is1yTo5y = valid && ageMonths > PPAL_INFANT_MAX_MONTHS && ageMonths <= PPAL_YOUNG_MAX_MONTHS;
  const isLte5y = valid && ageMonths <= PPAL_YOUNG_MAX_MONTHS;
  const isGt1y = !valid || ageMonths > PPAL_INFANT_MAX_MONTHS;
  const isGt5y = !valid || ageMonths > PPAL_YOUNG_MAX_MONTHS;
  const isGte10y = !valid || ageMonths >= PPAL_TEEN_MIN_MONTHS;
  return { stage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y };
}

function getCurrentPpalAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return ppalConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePpalBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPpalRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPpalRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPpalCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPpalCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPpalChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (cb) cb.checked = false;
  if (wrapId) togglePpalBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPpalCheckboxGroup(n, []));
  radios.forEach(r => setPpalRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePpalOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePpalBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePpalGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePpalBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPpalCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPpalRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePpalItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePpalBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPpalCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPpalRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePpalBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePpalDeviceHrToggle() {
  const { isLte5y } = getPpalAgeFlags(getCurrentPpalAgeMonths());
  const vals = getPpalCheckedVals(isLte5y ? 'ppalObsYoung' : 'ppalObsOlder');
  const show = vals.includes('device_high_hr');
  togglePpalBranch('ppalHrMeasuredWrap', show);
  if (!show) {
    const hrInp = document.getElementById('ppalHrMeasured');
    if (hrInp) hrInp.value = '';
  }
}

function handlePpalTempNotMeasured() {
  const nm = Boolean(document.getElementById('ppalFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('ppalFeverTemp');
  if (nm && tEl) tEl.value = '';
}

function handlePpalLmpUnknown() {
  const unk = Boolean(document.getElementById('ppalLmpUnknown')?.checked);
  const dEl = document.getElementById('ppalLmpDate');
  if (unk && dEl) dEl.value = '';
}

// --- Female Title & Age Guard (C-AP13 Compliant) ---
function isPpalFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  const pfx = typeof document !== 'undefined' ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

function syncPpalFemaleSection(explicitFemale, explicitAgeMonths) {
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPpalFemaleTitle();
  const ageM = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPpalAgeMonths();
  const ageAllows = (ageM === null || isNaN(ageM)) ? true : (ageM >= PPAL_TEEN_MIN_MONTHS);
  const show = isFem && ageAllows;
  togglePpalBranch('ppalFemaleSection', show);
  if (!show) {
    clearPpalChk('ppal_fem_menorrhagia');
    clearPpalChk('ppal_fem_pregnant');
    clearPpalChk('ppalLmpUnknown');
    const lmpEl = document.getElementById('ppalLmpDate');
    if (lmpEl) lmpEl.value = '';
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function ppalWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPpalOpt(opt) {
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

function renderPpalGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPpalOpt).join('\n')}</div>`;
}

function renderPpalSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = ppalWrap('ไม่มีอาการในหมวดนี้')) {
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
function applyPpalAgeAdaptiveUi(ageMonths) {
  const { stage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPpalAgeFlags(ageMonths);

  const badgeText = document.getElementById('ppalAgeStageBadgeText');
  const stageDescMap = {
    lt_1y: 'ชุดคำถาม: ทารก (≤ 1 ปี)',
    '1y_to_5y': 'ชุดคำถาม: เด็กเล็ก (> 1 – ≤ 5 ปี)',
    '5y_to_15y': 'ชุดคำถาม: เด็กโต / วัยรุ่น (> 5 – 15 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['5y_to_15y'];

  // 1.2 Characteristics & Onset Pattern
  togglePpalBranch('ppalObsYoungWrap', isLte5y);
  togglePpalBranch('ppalObsOlderWrap', isGt5y);
  togglePpalBranch('ppalOnsetPatternWrap', isGt5y);
  if (!isLte5y) setPpalCheckboxGroup('ppalObsYoung', []);
  if (!isGt5y) {
    setPpalCheckboxGroup('ppalObsOlder', []);
    setPpalRadioVal('ppalOnsetPattern', '');
  }
  handlePpalDeviceHrToggle();

  // 1.3 Alertness, Infant Feeding (<= 1y), Context (> 1y)
  const alertUnrespEl = document.getElementById('ppalAlertUnrespText');
  if (alertUnrespEl) {
    alertUnrespEl.innerHTML = isLte1y
      ? ppalWrap('ซึมมาก ปลุกตื่นยาก', '/ ตัวอ่อนปวกเปียก')
      : ppalWrap('ซึมมาก ปลุกตื่นยาก', '/ หน้ามืดเป็นลม');
  }

  togglePpalBranch('ppalInfantFeedWrap', isLte1y);
  if (!isLte1y) {
    setPpalRadioVal('ppalInfantFeed', '');
    setPpalRadioVal('ppalInfantUrine', '');
  }

  togglePpalBranch('ppalContextGt1yWrap', isGt1y);
  togglePpalBranch('ppal_card_ctx_1_5', is1yTo5y);
  togglePpalBranch('ppal_card_ctx_gt5', isGt5y);
  if (!isGt1y) {
    setPpalCheckboxGroup('ppalContext', []);
    clearPpalChk('ppal_ctx_other_chk', 'ppal_ctx_other_wrap', ['ppal_ctx_other_text']);
  } else {
    const allowedCtx = getPpalCheckedVals('ppalContext').filter(v => (
      (is1yTo5y || v !== 'startle_crying_young') &&
      (isGt5y || v !== 'stress_late_night_older')
    ));
    setPpalCheckboxGroup('ppalContext', allowedCtx);
  }

  // 2.1 Cardiorespiratory phrasing & Chest Pain strictly hidden <= 1y
  const syncEl = document.getElementById('ppalSxSyncText');
  const edemaEl = document.getElementById('ppalSxEdemaText');
  if (syncEl) syncEl.innerHTML = isLte5y ? ppalWrap('เป็นลมวูบ /', 'แน่นิ่งตัวอ่อน') : ppalWrap('หน้ามืด / ตาลาย /', 'หมดสติวูบ');
  if (edemaEl) edemaEl.innerHTML = isLte5y ? ppalWrap('ตาบวม / ขาบวม /', 'หอบเวลานอนราบ') : ppalWrap('ตาบวม / ขาบวม /', 'นอนราบไม่ได้');

  togglePpalBranch('ppal_card_head_sweat', isLte1y);
  if (!isLte1y) clearPpalChk('ppal_sx_head_sweat');

  togglePpalBranch('ppal_card_chestpain_young', is1yTo5y);
  if (!is1yTo5y) clearPpalChk('ppal_sx_chestpain_young');

  togglePpalBranch('ppal_card_chestpain_older', isGt5y);
  if (!isGt5y) clearPpalChk('ppal_sx_chestpain_older');

  // 2.2 Thyroid, Hyperventilation & Orthostatic (> 5y only)
  ['ppal_card_weight_loss', 'ppal_card_heat_tremor', 'ppal_card_exophthalmos', 'ppal_card_air_hunger', 'ppal_card_carpopedal', 'ppal_card_orthostatic'].forEach(w => togglePpalBranch(w, isGt5y));
  if (!isGt5y) {
    ['ppal_sx_weight_loss', 'ppal_sx_heat_tremor', 'ppal_sx_exophthalmos_goiter', 'ppal_sx_air_hunger', 'ppal_sx_carpopedal_numb', 'ppal_sx_orthostatic_fatigue'].forEach(id => clearPpalChk(id));
  }

  // 3.1 Fetal / Neonatal tachycardia (<= 1y only)
  togglePpalBranch('ppal_card_fetal_tachy', isLte1y);
  if (!isLte1y) clearPpalChk('ppal_risk_fetal_tachy', 'ppalFetalTachyWrap', ['ppal_fetal_tachy_text']);

  // 3.2 Older Caffeine/Stress (> 5y) & Teen Vaping/Diet (>= 10y)
  togglePpalBranch('ppal_card_caffeine', isGt5y);
  togglePpalBranch('ppal_card_sleep_stress', isGt5y);
  if (!isGt5y) {
    clearPpalChk('ppal_med_caffeine', 'ppalCaffeineWrap', ['ppal_caffeine_text']);
    clearPpalChk('ppal_risk_sleep_stress');
  }

  togglePpalBranch('ppal_card_vaping', isGte10y);
  togglePpalBranch('ppal_card_diet_supp', isGte10y);
  if (!isGte10y) {
    clearPpalChk('ppal_med_vaping', 'ppalVapingWrap', ['ppal_vaping_text']);
    clearPpalChk('ppal_med_diet_supp', 'ppalDietSuppWrap', ['ppal_diet_supp_text']);
  }

  // 3.3 Female section (female + age >= 10y)
  syncPpalFemaleSection(undefined, ageMonths);
}

// --- Red Flag Evaluator (Pediatric Palpitations < 15 yrs — 8 Clinical Groups, No Under / No Over) ---
function evaluatePediatricPalpitationRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = ppalConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPpalAgeFlags(ageMonths);

  const obsChars = Array.isArray(patient.obsChars) ? patient.obsChars : [];
  const contexts = Array.isArray(patient.contexts) ? patient.contexts : [];
  const hrNum = parseInt(patient.hrMeasured, 10);
  const validHr = !isNaN(hrNum) && hrNum > 0;
  const highHrThreshold = isLte1y ? 200 : (is1yTo5y ? 160 : 140);
  const extremeHr = validHr && hrNum >= highHrThreshold;

  // 1. Unstable Hemodynamics / Syncope / Chest Pain / Cyanosis / Edema
  const anyChestPain = (is1yTo5y && patient.chestpainYoung) || (isGt5y && patient.chestpainOlder);
  if (
    patient.alertness === 'unresponsive_syncope' || patient.syncope || anyChestPain ||
    patient.dyspnea || patient.cyanosis || patient.poorPerfusion ||
    patient.diaphoresis || patient.edemaOrthopnea
  ) {
    const parts = [];
    if (patient.alertness === 'unresponsive_syncope') parts.push('ซึมมาก ปลุกตื่นยาก หรือหน้ามืด/ตัวอ่อนปวกเปียก');
    if (patient.syncope) parts.push(isLte5y ? 'เป็นลมวูบ/แน่นิ่งตัวอ่อน' : 'หน้ามืด/ตาลาย/หมดสติวูบ');
    if (anyChestPain) parts.push('เจ็บแน่นหน้าอกร่วมด้วย');
    if (patient.dyspnea) parts.push('หายใจเร็ว/หอบเหนื่อย');
    if (patient.cyanosis) parts.push('ปาก/เล็บ/ตัวเขียวคล้ำ');
    if (patient.poorPerfusion) parts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.diaphoresis) parts.push('เหงื่อแตกท่วมตัว/ตัวซีดชัดเจน');
    if (patient.edemaOrthopnea) parts.push('ตาบวม/ขาบวม/หอบเวลานอนราบ');
    flags.push({
      key: 'ppal_rf_unstable_hemodynamics_syncope',
      textTh: `ใจสั่นร่วมกับภาวะฉุกเฉินระบบไหลเวียนไม่คงที่: ${parts.join(', ')}`,
      risk: 'เสี่ยง Unstable Tachyarrhythmia หรือ Cardiogenic Shock ต้องติด Monitor EKG 12-lead เปิดหลอดเลือดดำ และเตรียม Cardioversion/Adensine ทันที',
      triageLevel: 1
    });
  }

  // 2. Ongoing Palpitations / Abrupt SVT Pattern / Prolonged Duration / Extreme HR
  const ongoing = patient.currentStatus === 'ongoing';
  const abruptSwitch = isGt5y && patient.onsetPattern === 'abrupt_switch';
  const longEp = patient.episodeDuration === '15_to_60m' || patient.episodeDuration === 'gt_1h_continuous';
  if (ongoing || abruptSwitch || longEp || extremeHr) {
    const sParts = [];
    if (ongoing) sParts.push('ยังใจสั่น/หัวใจเต้นเร็วอยู่ในขณะนี้');
    if (abruptSwitch) sParts.push('เริ่มทันทีและหยุดทันทีเหมือนกดสวิตช์');
    if (longEp) sParts.push('เป็นนานเกิน 15 นาทีหรือต่อเนื่องตลอด');
    if (extremeHr) sParts.push(`วัดอัตราหัวใจได้สูง ${hrNum} ครั้ง/นาที`);
    flags.push({
      key: 'ppal_rf_ongoing_or_svt_pattern',
      textTh: `สงสัยภาวะหัวใจเต้นผิดจังหวะเฉียบพลัน (SVT/VT/WPW): ${sParts.join(', ')}`,
      risk: 'ต้องตรวจวัดสัญญาณชีพและทำ EKG 12-lead ทันทีเพื่อแยก SVT/VT และประเมิน Vagal Maneuver หรือ Adenosine',
      triageLevel: (ongoing || extremeHr) ? 1 : 2
    });
  }

  // 3. Infantile SVT / Heart Failure (<= 1 year)
  const infantFail = isLte1y && (
    patient.infantFeed === 'tired_feeding' || patient.infantFeed === 'refusing' ||
    patient.infantUrine === 'decreased' || patient.infantUrine === 'anuria' ||
    patient.headSweatFeed || patient.riskFetalTachy
  );
  if (infantFail) {
    const iParts = [];
    if (patient.infantFeed === 'tired_feeding') iParts.push('ดูดนมได้นิดเดียวแล้วเหนื่อยหยุดพักบ่อย');
    if (patient.infantFeed === 'refusing') iParts.push('ไม่ยอมดูดนมเลย');
    if (patient.infantUrine === 'decreased' || patient.infantUrine === 'anuria') iParts.push('ผ้าอ้อมเปียกน้อยลงหรือปัสสาวะลดลงชัดเจน');
    if (patient.headSweatFeed) iParts.push('เหงื่อออกมากที่ศีรษะเวลาดูดนม');
    if (patient.riskFetalTachy) iParts.push('ประวัติหัวใจทารกเต้นเร็วในครรภ์/แรกคลอด');
    flags.push({
      key: 'ppal_rf_infantile_svt_heart_failure',
      textTh: `สงสัย Infantile SVT หรือภาวะหัวใจล้มเหลวในทารก ≤ 1 ปี: ${iParts.join(', ')}`,
      risk: 'ทารกเกิด Heart Failure จาก SVT ได้รวดเร็วมาก ต้องติด Monitor EKG ทำ Echo และปรึกษากุมารแพทย์โรคหัวใจทันที',
      triageLevel: 1
    });
  }

  // 4. Exertional Palpitations (> 1 – 15 years)
  if (isGt1y && contexts.includes('exertion_play') && (ongoing || abruptSwitch || longEp || patient.episodeDuration === '5_to_15m' || extremeHr || patient.alertness !== 'alert' || obsChars.includes('irregular_skipping'))) {
    flags.push({
      key: 'ppal_rf_exertional_palpitation',
      textTh: 'ใจสั่นเกิดขึ้นขณะออกกำลังกายหรือวิ่งเล่นร่วมกับลักษณะผิดจังหวะหรือเป็นนาน',
      risk: 'เสี่ยง Catecholaminergic Polymorphic VT (CPVT), ARVC หรือ WPW ต้องทำ EKG และงดออกกำลังกายจนกว่าแพทย์ประเมิน',
      triageLevel: (ongoing || extremeHr) ? 1 : 2
    });
  }

  // 5. Known Structural Heart Disease / Prior SVT-WPW / Family SCD < 40y
  if (patient.riskChdSurg || patient.riskPriorSvt || patient.riskFamilyScd) {
    const kParts = [];
    if (patient.riskChdSurg) kParts.push(`มีโรคหัวใจพิการแต่กำเนิด/ผ่าตัดหัวใจ${patient.chdSurgText ? ` (${patient.chdSurgText})` : ''}`);
    if (patient.riskPriorSvt) kParts.push(`เคยเป็น SVT/WPW มาก่อน${patient.priorSvtText ? ` (${patient.priorSvtText})` : ''}`);
    if (patient.riskFamilyScd) kParts.push(`ครอบครัวเสียชีวิตกะทันหัน < 40 ปี/หัวใจเต้นผิดจังหวะ${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    flags.push({
      key: 'ppal_rf_structural_arrhythmia_family_scd',
      textTh: `ผู้ป่วยมีประวัติเสี่ยงโรคหัวใจหรือพันธุกรรมหัวใจเต้นผิดจังหวะ: ${kParts.join(', ')}`,
      risk: 'เสี่ยงซ้ำซ้อนต่อ Ventricular Arrhythmia หรือ SVT กำเริบ ต้องทำ EKG 12-lead และตรวจประเมินซ้ำโดยแพทย์',
      triageLevel: (ongoing || extremeHr) ? 1 : 2
    });
  }

  // 6. Myocarditis / Post-Viral Heart Involvement
  if (patient.recentViral && (contexts.includes('at_rest') || patient.alertness === 'lethargic_fussy' || ongoing || extremeHr || anyChestPain)) {
    flags.push({
      key: 'ppal_rf_myocarditis_post_viral',
      textTh: 'เพิ่งหายจากไข้หวัด/ท้องเสียใน 1–2 สัปดาห์ร่วมกับใจสั่นขณะพัก อ่อนเพลีย หรือซึม',
      risk: 'เสี่ยง Acute Myocarditis ต้องส่ง EKG, Troponin-I, BNP และ CXR เพื่อประเมินการทำงานของกล้ามเนื้อหัวใจ',
      triageLevel: (ongoing || extremeHr) ? 1 : 2
    });
  }

  // 7. Drug Overdose / Stimulant / Beta-Agonist Toxicity / Thyrotoxicosis
  const thyroidCombo = Boolean(isGt5y && (patient.weightLoss || patient.heatTremor || patient.exophthalmosGoiter || patient.riskThyroid));
  const heavyCaffeineAbuse = Boolean(isGt5y && patient.medCaffeine && (ongoing || extremeHr || longEp || abruptSwitch));
  const activeBronchoTox = Boolean((patient.medBroncho || patient.medAdhdPsych) && (ongoing || extremeHr || patient.alertness !== 'alert'));
  if (patient.medOverdose || (isGte10y && (patient.medVaping || patient.medDietSupp)) || heavyCaffeineAbuse || activeBronchoTox || (thyroidCombo && (ongoing || extremeHr || longEp))) {
    const tParts = [];
    if (patient.medOverdose) tParts.push(`สงสัยกินยาผู้ใหญ่/ยาเกินขนาด/สารพิษ${patient.overdoseText ? ` (${patient.overdoseText})` : ''}`);
    if (isGte10y && patient.medVaping) tParts.push(`ใช้บุหรี่ไฟฟ้า/กัญชา/สารเสพติด${patient.vapingText ? ` (${patient.vapingText})` : ''}`);
    if (isGte10y && patient.medDietSupp) tParts.push(`กินยาลดน้ำหนัก/อาหารเสริม${patient.dietSuppText ? ` (${patient.dietSuppText})` : ''}`);
    if (heavyCaffeineAbuse) tParts.push(`ดื่มเครื่องดื่มชูกำลัง/คาเฟอีนปริมาณมากร่วมกับใจสั่นต่อเนื่อง/ชีพจรสูง${patient.caffeineText ? ` (${patient.caffeineText})` : ''}`);
    if (activeBronchoTox) tParts.push('ได้รับยาขยายหลอดลม/แก้คัดจมูก/สมาธิสั้นร่วมกับใจสั่นต่อเนื่องหรือซึม');
    if (thyroidCombo && (ongoing || extremeHr || longEp)) tParts.push('สงสัยภาวะไทรอยด์เป็นพิษร่วมกับหัวใจเต้นเร็วต่อเนื่อง');
    flags.push({
      key: 'ppal_rf_drug_overdose_stimulant_thyroid',
      textTh: `สงสัยพิษยา สารกระตุ้น หรือไทรอยด์เป็นพิษ: ${tParts.join(', ')}`,
      risk: 'เสี่ยง Sympathomimetic Toxicity, QT Prolongation หรือ Thyroid Storm ต้องตรวจ EKG, Electrolytes และเฝ้าระวังใกล้ชิด',
      triageLevel: (patient.medOverdose || extremeHr) ? 1 : 2
    });
  }

  // 8. Severe Dehydration / Anemia / OBGYN Menorrhagia or Pregnancy
  const dehyAlert = patient.dehydration && (contexts.includes('at_rest') || patient.alertness !== 'alert' || ongoing);
  const anemiaSymp = patient.riskAnemia && (patient.alertness !== 'alert' || patient.orthostaticFatigue || ongoing);
  const obgynRisk = isGte10y && isPpalFemaleTitle(patient.gender === 'หญิง') && (patient.femMenorrhagia || patient.femPregnant) && (patient.orthostaticFatigue || patient.alertness !== 'alert' || ongoing);
  if (dehyAlert || anemiaSymp || obgynRisk) {
    const dParts = [];
    if (dehyAlert) dParts.push('อาเจียน/ถ่ายเหลวมากกินน้ำได้น้อยร่วมกับใจสั่น/อ่อนเพลีย');
    if (anemiaSymp) dParts.push('โรคโลหิตจาง/ธาลัสซีเมียร่วมกับเวียนศีรษะ/อ่อนเพลีย');
    if (obgynRisk) dParts.push(patient.femPregnant ? 'ประจำเดือนขาด/สงสัยตั้งครรภ์ร่วมกับใจสั่นหน้ามืด' : 'ประจำเดือนมามากผิดปกติร่วมกับใจสั่นหน้ามืด');
    flags.push({
      key: 'ppal_rf_severe_dehydration_anemia_obgyn',
      textTh: `ภาวะขาดน้ำรุนแรง โลหิตจาง หรือภาวะทางสูตินรีเวช: ${dParts.join(', ')}`,
      risk: 'ควรประเมิน Hemodynamic, เจาะ CBC/Electrolytes/UPT และให้สารน้ำทดแทนตามข้อบ่งชี้',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP20 / C-AP21) ---
function updatePediatricPalpitationOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricPalpitationRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = ppalConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPpalAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PPAL_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PPAL_LABELS.ageStage[subStage] || 'เด็กอายุ < 15 ปี') : 'เด็กอายุ < 15 ปี';

  const unitTh = PPAL_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  const currStatStr = PPAL_LABELS.currentStatus[patient.currentStatus] || 'ไม่ได้ระบุ';
  const obsDict = isLte5y ? PPAL_LABELS.obsYoung : PPAL_LABELS.obsOlder;
  const obsList = (Array.isArray(patient.obsChars) ? patient.obsChars : []).map(v => obsDict[v] || v);
  const obsStr = obsList.length > 0 ? obsList.join(', ') : 'ไม่ได้ระบุ';
  const hrStr = patient.hrMeasured ? ` (วัดได้ ${patient.hrMeasured} ครั้ง/นาที)` : '';
  const epDurStr = PPAL_LABELS.episodeDuration[patient.episodeDuration] || 'ไม่ได้ระบุ';
  const onsetStr = isGt5y ? (PPAL_LABELS.onsetPattern[patient.onsetPattern] || 'ไม่ได้ระบุ') : '';
  const alertStr = PPAL_LABELS.alertness[patient.alertness] || 'ไม่ได้ระบุ';

  let infantExtraLine = '';
  if (isLte1y) {
    const fStr = PPAL_LABELS.infantFeed[patient.infantFeed] || 'ไม่ได้ระบุ';
    const uStr = PPAL_LABELS.infantUrine[patient.infantUrine] || 'ไม่ได้ระบุ';
    infantExtraLine = `\n• การดูดนม: ${fStr} | ผ้าอ้อมเปียก 24 ชม.: ${uStr}`;
  }
  let ctxLine = '';
  if (isGt1y) {
    const cList = (Array.isArray(patient.contexts) ? patient.contexts : []).map(v => PPAL_LABELS.context[v] || v);
    if (patient.ctxOtherText) cList.push(patient.ctxOtherText);
    ctxLine = `\n• สถานการณ์ขณะเริ่มใจสั่น: ${cList.length > 0 ? cList.join(', ') : 'ไม่ได้ระบุ'}`;
  }

  const positives = [];
  const negatives = [];

  // 2.1 Cardiac Warning Signs
  const anyCardio = Boolean(
    patient.dyspnea || patient.cyanosis || patient.poorPerfusion ||
    patient.diaphoresis || patient.syncope || patient.edemaOrthopnea ||
    (isLte1y && patient.headSweatFeed) || (is1yTo5y && patient.chestpainYoung) ||
    (isGt5y && patient.chestpainOlder) || patient.ppalCardioNone
  );
  if (anyCardio) {
    if (is1yTo5y) {
      if (patient.chestpainYoung) positives.push('เด็กชี้เจ็บหน้าอก / ร้องกวนกุมหน้าอก');
      else negatives.push('ไม่ชี้เจ็บหน้าอกหรือร้องกวนกุมหน้าอก');
    }
    if (isGt5y) {
      if (patient.chestpainOlder) positives.push('เจ็บ / แน่นหน้าอก');
      else negatives.push('ไม่มีเจ็บแน่นหน้าอก');
    }
    if (patient.syncope) positives.push(isLte5y ? 'เป็นลมวูบ / แน่นิ่งตัวอ่อน' : 'หน้ามืด / ตาลาย / หมดสติวูบ');
    else negatives.push('ไม่มีหน้ามืดหรือหมดสติวูบ');
    if (patient.dyspnea) positives.push('หายใจเร็ว / หอบเหนื่อย');
    else negatives.push('ไม่มีหายใจหอบเหนื่อย');
    if (patient.cyanosis) positives.push('ปาก / เล็บ / ตัวเขียวคล้ำ');
    else negatives.push('ไม่มีปากหรือตัวเขียวคล้ำ');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.diaphoresis) positives.push('เหงื่อแตกท่วมตัว / ตัวซีดลงชัดเจน');
    else negatives.push('ไม่มีเหงื่อแตกท่วมตัวหรือตัวซีด');
    if (patient.edemaOrthopnea) positives.push(isLte5y ? 'ตาบวม / ขาบวม / หอบเวลานอนราบ' : 'ตาบวม / ขาบวม / นอนราบไม่ได้');
    if (isLte1y && patient.headSweatFeed) positives.push('เหงื่อออกมากที่ศีรษะเวลาดูดนม');
  }

  // 2.2 Fever, Dehydration & Endocrine/Neuro
  const anyFeverSys = Boolean(
    patient.fever || patient.dehydration || patient.recentViral ||
    (isGt5y && (patient.weightLoss || patient.heatTremor || patient.exophthalmosGoiter || patient.airHunger || patient.carpopedalNumb || patient.orthostaticFatigue)) ||
    patient.ppalFeverSysNone
  );
  if (anyFeverSys) {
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

    if (patient.dehydration) positives.push('อาเจียนหรือถ่ายเหลวมาก / กินน้ำน้อย');
    else negatives.push('ไม่มีอาเจียนหรือถ่ายเหลวรุนแรง');
    if (patient.recentViral) positives.push('เพิ่งหายจากไข้หวัด / ท้องเสีย ใน 1–2 สัปดาห์');

    if (isGt5y) {
      if (patient.weightLoss) positives.push('น้ำหนักลด');
      if (patient.heatTremor) positives.push('ขี้ร้อน / มือสั่น');
      if (patient.exophthalmosGoiter) positives.push('ตาโปน / คอบวม');
      if (patient.airHunger) positives.push('หายใจไม่อิ่ม');
      if (patient.carpopedalNumb) positives.push('มือจีบหรือชาปลายมือปลายเท้า');
      if (patient.orthostaticFatigue) positives.push('อ่อนเพลียมาก / เวียนศีรษะเวลาลุกยืน');
    }
  }

  // 3.1 Specific Heart & Family History
  const anyRisk = Boolean(
    patient.riskChdSurg || patient.riskPriorSvt || patient.riskAnemia ||
    patient.riskThyroid || patient.riskFamilyScd || (isLte1y && patient.riskFetalTachy) ||
    patient.ppalRiskNone
  );
  if (anyRisk) {
    if (patient.riskChdSurg) positives.push(`มีโรคหัวใจพิการแต่กำเนิด/ผ่าตัดหัวใจ${patient.chdSurgText ? ` (${patient.chdSurgText})` : ''}`);
    if (patient.riskPriorSvt) positives.push(`เคยเป็นหัวใจเต้นผิดจังหวะ (SVT/WPW)${patient.priorSvtText ? ` (${patient.priorSvtText})` : ''}`);
    if (patient.riskAnemia) positives.push(`โรคโลหิตจาง/ธาลัสซีเมีย${patient.anemiaText ? ` (${patient.anemiaText})` : ''}`);
    if (patient.riskThyroid) positives.push(`โรคไทรอยด์เดิม${patient.thyroidText ? ` (${patient.thyroidText})` : ''}`);
    if (patient.riskFamilyScd) positives.push(`ครอบครัวเสียชีวิตกะทันหัน (< 40 ปี)/หัวใจเต้นผิดจังหวะ${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    if (isLte1y && patient.riskFetalTachy) positives.push(`เคยตรวจพบหัวใจทารกเต้นเร็วในครรภ์/แรกคลอด${patient.fetalTachyText ? ` (${patient.fetalTachyText})` : ''}`);
    if (patient.ppalRiskNone && !patient.riskChdSurg && !patient.riskPriorSvt && !patient.riskAnemia && !patient.riskThyroid && !patient.riskFamilyScd && !(isLte1y && patient.riskFetalTachy)) {
      negatives.push('ปฏิเสธโรคหัวใจแต่กำเนิด ประวัติ SVT/WPW โรคไทรอยด์ โลหิตจาง และครอบครัวเสียชีวิตกะทันหัน');
    }
  }

  // 3.2 Meds & Stimulants
  const anyMed = Boolean(
    patient.medBroncho || patient.medAdhdPsych || patient.medOverdose ||
    (isGt5y && (patient.medCaffeine || patient.riskSleepStress)) ||
    (isGte10y && (patient.medVaping || patient.medDietSupp)) ||
    patient.ppalMedNone
  );
  if (anyMed) {
    if (patient.medBroncho) positives.push(`ยาแก้คัดจมูก/ขยายหลอดลม${patient.bronchoText ? ` (${patient.bronchoText})` : ''}`);
    if (patient.medAdhdPsych) positives.push(`ยาสมาธิสั้น/ยาจิตเวช${patient.adhdText ? ` (${patient.adhdText})` : ''}`);
    if (patient.medOverdose) positives.push(`สงสัยกินยาผู้ใหญ่/ยาเกินขนาด/สารพิษ${patient.overdoseText ? ` (${patient.overdoseText})` : ''}`);
    if (isGt5y && patient.medCaffeine) positives.push(`ดื่มชานม/กาแฟ/ชาเข้มข้น/เครื่องดื่มชูกำลัง${patient.caffeineText ? ` (${patient.caffeineText})` : ''}`);
    if (isGt5y && patient.riskSleepStress) positives.push('นอนน้อย อดอาหาร หรือเครียดกังวลช่วงนี้');
    if (isGte10y && patient.medVaping) positives.push(`ใช้บุหรี่ไฟฟ้า/กัญชา/สารเสพติด${patient.vapingText ? ` (${patient.vapingText})` : ''}`);
    if (isGte10y && patient.medDietSupp) positives.push(`กินยาลดน้ำหนัก/อาหารเสริม${patient.dietSuppText ? ` (${patient.dietSuppText})` : ''}`);
    if (patient.ppalMedNone && !patient.medBroncho && !patient.medAdhdPsych && !patient.medOverdose && !(isGt5y && (patient.medCaffeine || patient.riskSleepStress)) && !(isGte10y && (patient.medVaping || patient.medDietSupp))) {
      negatives.push('ปฏิเสธการใช้ยาแก้คัดจมูก/ขยายหลอดลม ยาสมาธิสั้น ยาผู้ใหญ่ และสารกระตุ้น');
    }
  }

  // 3.3 Female (female & >= 10y)
  const isFem = isPpalFemaleTitle(patient.gender === 'หญิง');
  let femaleLine = '';
  if (isFem && isGte10y) {
    const fBits = [];
    if (patient.femMenorrhagia) fBits.push('ประจำเดือนมามากผิดปกติหรือนานหลายวัน');
    if (patient.femPregnant) fBits.push('ประจำเดือนขาด/สงสัยตั้งครรภ์');
    if (patient.lmpUnknown) fBits.push('LMP: จำไม่ได้ / ยังไม่มีประจำเดือน');
    else if (patient.lmpDate) fBits.push(`LMP: ${patient.lmpDate}`);
    femaleLine = fBits.length > 0 ? fBits.join(' | ') : 'ไม่ได้ระบุ';
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PPAL_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
ใจสั่น ในเด็กอายุ < 15 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• สถานะอาการขณะนี้: ${currStatStr} | นานที่สุดต่อครั้ง: ${epDurStr}
• ลักษณะการเต้น/ที่สังเกตได้: ${obsStr}${hrStr}${isGt5y ? ` | รูปแบบเริ่ม-หยุด: ${onsetStr}` : ''}
• ระดับความรู้สึกตัว: ${alertStr}${infantExtraLine}${ctxLine}${(isFem && isGte10y) ? `\n• ประวัติสตรี (≥ 10 ปี): ${femaleLine}` : ''}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการใจสั่นเป็นมา ${durationText} สถานะขณะนี้: ${currStatStr} ลักษณะ: ${obsStr}${hrStr} นานที่สุดต่อครั้ง: ${epDurStr} ระดับความรู้สึกตัว: ${alertStr}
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
      chief_complaint: 'pediatric_palpitation',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_palpitation_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      current_status: patient.currentStatus || null,
      observed_characteristics: patient.obsChars || [],
      measured_heart_rate_bpm: patient.hrMeasured || null,
      onset_offset_pattern: isGt5y ? (patient.onsetPattern || null) : null,
      longest_episode_duration: patient.episodeDuration || null,
      alertness_level: patient.alertness || null,
      infant_feeding: isLte1y ? (patient.infantFeed || null) : null,
      infant_urine: isLte1y ? (patient.infantUrine || null) : null,
      trigger_contexts: isGt1y ? (patient.contexts || []) : []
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

// --- 3-Card Pediatric Palpitations Form HTML (Uniform Typography + Zero Default Bias) ---
const PPAL_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="activity" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ลักษณะการเต้นของหัวใจ และสถานะขณะนี้</h2>
      <p class="text-xs text-slate-500">อาการปัจจุบัน ลักษณะที่สังเกตได้ ระยะเวลาต่อครั้ง และสภาพร่างกาย</p>
    </div>
  </div>

  <div id="ppalAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="ppalAgeStageBadgeText">ชุดคำถาม: เด็กโต / วัยรุ่น (&gt; 5 – 15 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการใจสั่นหรือหัวใจเต้นเร็วผิดปกติครั้งนี้มานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="ppalDurationVal" min="1" max="1000" placeholder="เช่น 30" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="ppalDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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

    <div class="space-y-4">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 สถานะขณะนี้ ลักษณะการเต้น และระยะเวลาต่อครั้ง:</label>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการใจสั่นในขณะนี้:</span>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'ppalCurrentStatus', value: 'ongoing', title: ppalWrap('ยังใจสั่น / เต้นเร็ว', 'อยู่ในขณะนี้') },
          { kind: 'radio', name: 'ppalCurrentStatus', value: 'resolved', title: ppalWrap('อาการหายแล้ว', '(กลับมาเต้นปกติ)') }
        ])}
      </div>

      <div id="ppalObsYoungWrap" class="hidden">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ลักษณะอาการที่สังเกตเห็น:</span>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'ppalObsYoung', value: 'parent_felt_rapid', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('ผู้ปกครองคลำอก', 'รู้สึกหัวใจเต้นรัว', 'เร็วมาก') },
          { name: 'ppalObsYoung', value: 'device_high_hr', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('วัดชีพจรจากเครื่อง', 'วัดได้สูงผิดปกติ') },
          { name: 'ppalObsYoung', value: 'unknown_unable', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>

      <div id="ppalObsOlderWrap">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ลักษณะอาการที่สังเกตได้ (เลือกได้หลายข้อ):</span>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'ppalObsOlder', value: 'regular_fast', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('รู้สึกหัวใจเต้นเร็ว', 'แรงสม่ำเสมอ') },
          { name: 'ppalObsOlder', value: 'irregular_skipping', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('หัวใจเต้นสะดุด /', 'ไม่สม่ำเสมอ') },
          { name: 'ppalObsOlder', value: 'fast_unsure_rhythm', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('รู้สึกหัวใจเต้นเร็ว', 'มากแต่บอก', 'จังหวะไม่ได้') },
          { name: 'ppalObsOlder', value: 'device_high_hr', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('วัดชีพจรจากเครื่อง', 'วัดได้สูงผิดปกติ') },
          { name: 'ppalObsOlder', value: 'unknown_unable', onchange: 'handlePpalDeviceHrToggle()', title: ppalWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>

      <div id="ppalHrMeasuredWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <div class="flex items-center space-x-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800">อัตราการเต้นหัวใจที่วัดได้:</span>
          <input type="number" id="ppalHrMeasured" min="40" max="320" placeholder="เช่น 190" class="w-28 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
          <span class="text-xs sm:text-sm text-slate-600">ครั้ง/นาที</span>
        </div>
      </div>

      <div id="ppalOnsetPatternWrap">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">รูปแบบการเริ่มและหยุดอาการ:</span>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'ppalOnsetPattern', value: 'abrupt_switch', title: ppalWrap('เริ่มทันทีและ', 'หยุดทันที (กดสวิตช์)') },
          { kind: 'radio', name: 'ppalOnsetPattern', value: 'gradual_ramp', title: ppalWrap('ค่อยๆ เร็วขึ้นและ', 'ค่อยๆ ช้าลง') },
          { kind: 'radio', name: 'ppalOnsetPattern', value: 'unknown_unable', title: ppalWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาที่เป็นนานที่สุดต่อครั้ง:</span>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'ppalEpisodeDuration', value: 'lt_1m', title: ppalWrap('ไม่กี่วินาที', '(< 1 นาที)') },
          { kind: 'radio', name: 'ppalEpisodeDuration', value: '1_to_5m', title: ppalWrap('1 – 5 นาที') },
          { kind: 'radio', name: 'ppalEpisodeDuration', value: '5_to_15m', title: ppalWrap('> 5 – 15 นาที') },
          { kind: 'radio', name: 'ppalEpisodeDuration', value: '15_to_60m', title: ppalWrap('> 15 – 60 นาที') },
          { kind: 'radio', name: 'ppalEpisodeDuration', value: 'gt_1h_continuous', title: ppalWrap('มากกว่า 1 ชม. /', 'ต่อเนื่องตลอด') },
          { kind: 'radio', name: 'ppalEpisodeDuration', value: 'unknown_unable', title: ppalWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>
    </div>

    <div class="space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ระดับความรู้สึกตัวในขณะนี้:</label>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'ppalAlertness', value: 'alert', title: ppalWrap('รู้สึกตัวดี /', 'ตอบสนองปกติ') },
          { kind: 'radio', name: 'ppalAlertness', value: 'lethargic_fussy', title: ppalWrap('อ่อนเพลีย / ซึม /', 'หงุดหงิดงอแงมาก') },
          { kind: 'radio', name: 'ppalAlertness', value: 'unresponsive_syncope', labelSpanId: 'ppalAlertUnrespText', title: ppalWrap('ซึมมาก ปลุกตื่นยาก', '/ หน้ามืดเป็นลม') }
        ])}
      </div>

      <div id="ppalInfantFeedWrap" class="hidden space-y-4">
        <div>
          <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การดูดนมในขณะนี้ (เฉพาะทารก ≤ 1 ปี):</label>
          ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'ppalInfantFeed', value: 'normal', title: ppalWrap('ดูดนมได้', 'ใกล้เคียงปกติ') },
            { kind: 'radio', name: 'ppalInfantFeed', value: 'tired_feeding', title: ppalWrap('ดูดได้นิดเดียว', 'แล้วเหนื่อย /', 'หยุดพักบ่อย') },
            { kind: 'radio', name: 'ppalInfantFeed', value: 'refusing', title: ppalWrap('ไม่ยอมดูดนมเลย') }
          ])}
        </div>
        <div>
          <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
          ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'ppalInfantUrine', value: 'normal', title: ppalWrap('เปียกปกติ', '(≥ 6 ผืน)') },
            { kind: 'radio', name: 'ppalInfantUrine', value: 'decreased', title: ppalWrap('เปียกน้อยลง', '(< 4 ผืน)') },
            { kind: 'radio', name: 'ppalInfantUrine', value: 'anuria', title: ppalWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
          ])}
        </div>
      </div>

      <div id="ppalContextGt1yWrap">
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">เหตุการณ์ที่เริ่มมีอาการใจสั่น (เลือกได้หลายข้อ):</label>
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'ppalContext', value: 'exertion_play', title: ppalWrap('ขณะออกกำลังกาย /', 'วิ่งเล่น') },
          { name: 'ppalContext', value: 'at_rest', title: ppalWrap('ขณะนั่งเฉยๆ หรือ', 'นอนพัก') },
          { name: 'ppalContext', value: 'after_fever_gi', title: ppalWrap('หลังมีไข้ / ป่วย /', 'อาเจียนถ่ายเหลว') },
          { wrapId: 'ppal_card_ctx_1_5', hidden: true, name: 'ppalContext', value: 'startle_crying_young', title: ppalWrap('หลังตกใจ /', 'ร้องไห้หนัก') },
          { wrapId: 'ppal_card_ctx_gt5', name: 'ppalContext', value: 'stress_late_night_older', title: ppalWrap('หลังตกใจ / เครียด /', 'นอนดึก') },
          { id: 'ppal_ctx_other_chk', onchange: "handlePpalOtherChk('ppal_ctx_other_chk','ppal_ctx_other_wrap','ppal_ctx_other_text')", title: ppalWrap('อื่นๆ', '(ระบุเหตุการณ์)') },
          { name: 'ppalContext', value: 'unknown_unable', title: ppalWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
        <div id="ppal_ctx_other_wrap" class="hidden mt-2">
          <input type="text" id="ppal_ctx_other_text" placeholder="ระบุเหตุการณ์ขณะเริ่มมีอาการใจสั่น..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>
</div>`;

const PPAL_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการใจสั่น</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับผู้ป่วยในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 อาการเตือนทางหัวใจและการไหลเวียน -->
  <div class="py-4 border-b border-slate-100">
    ${renderPpalSysHeader('heart-pulse', 'text-rose-600', '2.1 อาการเตือนทางหัวใจและการไหลเวียน', 'ppal_sx_cardio_none', "handlePpalGroupNone('ppal_sx_cardio_none',['ppal_sx_syncope','ppal_sx_dyspnea','ppal_sx_cyanosis','ppal_sx_poor_perfusion','ppal_sx_diaphoresis','ppal_sx_edema_orthopnea','ppal_sx_head_sweat','ppal_sx_chestpain_young','ppal_sx_chestpain_older'])")}
    ${renderPpalGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'ppal_sx_syncope', labelSpanId: 'ppalSxSyncText', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_syncope')", title: ppalWrap('หน้ามืด / ตาลาย /', 'หมดสติวูบ') },
      { id: 'ppal_sx_dyspnea', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_dyspnea')", title: ppalWrap('หายใจเร็ว /', 'หอบเหนื่อย') },
      { id: 'ppal_sx_cyanosis', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_cyanosis')", title: ppalWrap('ปาก / เล็บ /', 'ตัวเขียวคล้ำ') },
      { id: 'ppal_sx_poor_perfusion', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_poor_perfusion')", title: ppalWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'ppal_sx_diaphoresis', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_diaphoresis')", title: ppalWrap('เหงื่อแตกท่วมตัว /', 'ตัวซีดลงชัดเจน') },
      { id: 'ppal_sx_edema_orthopnea', labelSpanId: 'ppalSxEdemaText', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_edema_orthopnea')", title: ppalWrap('ตาบวม / ขาบวม /', 'นอนราบไม่ได้') },
      { wrapId: 'ppal_card_head_sweat', id: 'ppal_sx_head_sweat', hidden: true, onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_head_sweat')", title: ppalWrap('เหงื่อออกมาก', 'ที่ศีรษะเวลาดูดนม') },
      { wrapId: 'ppal_card_chestpain_young', id: 'ppal_sx_chestpain_young', hidden: true, onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_chestpain_young')", title: ppalWrap('เด็กชี้เจ็บหน้าอก /', 'ร้องกวนกุมหน้าอก') },
      { wrapId: 'ppal_card_chestpain_older', id: 'ppal_sx_chestpain_older', onchange: "handlePpalItemToggle('ppal_sx_cardio_none','ppal_sx_chestpain_older')", title: ppalWrap('เจ็บ / แน่นหน้าอก') }
    ])}
  </div>

  <!-- 2.2 ไข้ การสูญเสียน้ำ และต่อมไร้ท่อ/ประสาท -->
  <div class="pt-4">
    ${renderPpalSysHeader('thermometer', 'text-amber-600', '2.2 ไข้ การสูญเสียน้ำ และระบบต่อมไร้ท่อ/ประสาท', 'ppal_sx_feversys_none', "handlePpalGroupNone('ppal_sx_feversys_none',['ppal_sx_fever','ppal_sx_dehydration','ppal_sx_recent_viral','ppal_sx_weight_loss','ppal_sx_heat_tremor','ppal_sx_exophthalmos_goiter','ppal_sx_air_hunger','ppal_sx_carpopedal_numb','ppal_sx_orthostatic_fatigue'],[{wrap:'ppalFeverBranch',clearInputs:['ppalFeverTemp','ppalFeverDays','ppal_antipyretic_text'],clearChecks:['ppalFeverTempNotMeasured','ppal_fever_care_none','ppal_fever_sponging','ppal_fever_antipyretic']},{wrap:'ppalAntipyreticWrap'}])")}
    ${renderPpalGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'ppal_sx_fever', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_fever','ppalFeverBranch',{inputs:['ppalFeverTemp','ppalFeverDays','ppal_antipyretic_text'],checks:['ppalFeverTempNotMeasured','ppal_fever_care_none','ppal_fever_sponging','ppal_fever_antipyretic'],wraps:['ppalAntipyreticWrap']})", title: ppalWrap('มีไข้ / ตัวร้อน') },
      { id: 'ppal_sx_dehydration', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_dehydration')", title: ppalWrap('อาเจียนหรือถ่ายเหลว', 'มาก / กินน้ำน้อย') },
      { id: 'ppal_sx_recent_viral', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_recent_viral')", title: ppalWrap('เพิ่งหายจากไข้หวัด', '/ ท้องเสีย', '1–2 สัปดาห์') },
      { wrapId: 'ppal_card_weight_loss', id: 'ppal_sx_weight_loss', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_weight_loss')", title: ppalWrap('น้ำหนักลด') },
      { wrapId: 'ppal_card_heat_tremor', id: 'ppal_sx_heat_tremor', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_heat_tremor')", title: ppalWrap('ขี้ร้อน / มือสั่น') },
      { wrapId: 'ppal_card_exophthalmos', id: 'ppal_sx_exophthalmos_goiter', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_exophthalmos_goiter')", title: ppalWrap('ตาโปน / คอบวม') },
      { wrapId: 'ppal_card_air_hunger', id: 'ppal_sx_air_hunger', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_air_hunger')", title: ppalWrap('หายใจไม่อิ่ม') },
      { wrapId: 'ppal_card_carpopedal', id: 'ppal_sx_carpopedal_numb', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_carpopedal_numb')", title: ppalWrap('มือจีบหรือชา', 'ปลายมือปลายเท้า') },
      { wrapId: 'ppal_card_orthostatic', id: 'ppal_sx_orthostatic_fatigue', onchange: "handlePpalItemToggle('ppal_sx_feversys_none','ppal_sx_orthostatic_fatigue')", title: ppalWrap('อ่อนเพลียมาก /', 'เวียนศีรษะ', 'เวลาลุกยืน') }
    ])}

    <div id="ppalFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="ppalFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 38.6" oninput="if(this.value.trim()){var c=document.getElementById('ppalFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPpalOpt({ id: 'ppalFeverTempNotMeasured', onchange: 'handlePpalTempNotMeasured()', title: ppalWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">มีไข้มากี่วันแล้ว (วัน):</span>
          <input type="number" id="ppalFeverDays" min="1" max="60" placeholder="เช่น 2" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPpalSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'ppal_fever_care_none', "handlePpalGroupNone('ppal_fever_care_none',['ppal_fever_sponging','ppal_fever_antipyretic'],[{wrap:'ppalAntipyreticWrap',clearInputs:['ppal_antipyretic_text']}])", ppalWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPpalGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'ppal_fever_sponging', onchange: "handlePpalItemToggle('ppal_fever_care_none','ppal_fever_sponging')", title: ppalWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'ppal_fever_antipyretic', onchange: "handlePpalItemToggle('ppal_fever_care_none','ppal_fever_antipyretic','ppalAntipyreticWrap',{inputs:['ppal_antipyretic_text']})", title: ppalWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="ppalAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="ppal_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 07:30 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>
</div>`;

const PPAL_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติเสี่ยงโรคหัวใจ ยา/สารกระตุ้น ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติเฉพาะทางด้านหัวใจ โรคเลือด ไทรอยด์ ยา คาเฟอีน และรายละเอียดเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ประวัติเฉพาะทางด้านหัวใจ โลหิตจาง ไทรอยด์ และครอบครัวที่เกี่ยวข้อง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPpalSysHeader('shield-alert', 'text-indigo-600', '3.1 ประวัติเฉพาะทางด้านหัวใจ โลหิตจาง ไทรอยด์ และครอบครัวที่เกี่ยวข้อง', 'ppal_sx_risk_none', "handlePpalGroupNone('ppal_sx_risk_none',['ppal_risk_chd_surg','ppal_risk_prior_svt','ppal_risk_anemia','ppal_risk_thyroid','ppal_risk_family_scd','ppal_risk_fetal_tachy'],[{wrap:'ppalChdSurgWrap',clearInputs:['ppal_chd_surg_text']},{wrap:'ppalPriorSvtWrap',clearInputs:['ppal_prior_svt_text']},{wrap:'ppalAnemiaWrap',clearInputs:['ppal_anemia_text']},{wrap:'ppalThyroidWrap',clearInputs:['ppal_thyroid_text']},{wrap:'ppalFamilyScdWrap',clearInputs:['ppal_family_scd_text']},{wrap:'ppalFetalTachyWrap',clearInputs:['ppal_fetal_tachy_text']}])", ppalWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
    ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'ppal_risk_chd_surg', onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_chd_surg','ppalChdSurgWrap',{inputs:['ppal_chd_surg_text']})", title: ppalWrap('มีโรคหัวใจพิการ', 'แต่กำเนิด / ผ่าตัด') },
      { id: 'ppal_risk_prior_svt', onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_prior_svt','ppalPriorSvtWrap',{inputs:['ppal_prior_svt_text']})", title: ppalWrap('เคยเป็นหัวใจเต้น', 'ผิดจังหวะ (SVT/WPW)') },
      { id: 'ppal_risk_anemia', onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_anemia','ppalAnemiaWrap',{inputs:['ppal_anemia_text']})", title: ppalWrap('โรคโลหิตจาง /', 'ธาลัสซีเมีย') },
      { id: 'ppal_risk_thyroid', onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_thyroid','ppalThyroidWrap',{inputs:['ppal_thyroid_text']})", title: ppalWrap('โรคไทรอยด์เดิม') },
      { id: 'ppal_risk_family_scd', onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_family_scd','ppalFamilyScdWrap',{inputs:['ppal_family_scd_text']})", title: ppalWrap('ครอบครัวเสียชีวิต', 'กะทันหัน (< 40 ปี) /', 'หัวใจเต้นผิดจังหวะ') },
      { wrapId: 'ppal_card_fetal_tachy', id: 'ppal_risk_fetal_tachy', hidden: true, onchange: "handlePpalItemToggle('ppal_sx_risk_none','ppal_risk_fetal_tachy','ppalFetalTachyWrap',{inputs:['ppal_fetal_tachy_text']})", title: ppalWrap('ตรวจพบหัวใจทารก', 'เต้นเร็วในครรภ์ /', 'แรกคลอด') }
    ])}
    <div id="ppalChdSurgWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคหัวใจเดิมหรือการผ่าตัดหัวใจ:</label>
      <input type="text" id="ppal_chd_surg_text" placeholder="เช่น ผ่าตัดปิดรูรั่วผนังกั้นหัวใจ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalPriorSvtWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุยาควบคุมจังหวะหัวใจที่ใช้อยู่ (ถ้ามี):</label>
      <input type="text" id="ppal_prior_svt_text" placeholder="เช่น กินยา Propranolol หรือเคยจี้ไฟฟ้าหัวใจ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalAnemiaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดโรคโลหิตจางหรือการรับเลือดที่ผ่านมา:</label>
      <input type="text" id="ppal_anemia_text" placeholder="เช่น ธาลัสซีเมียชนิดพึ่งพาเลือด ขาดธาตุเหล็ก..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalThyroidWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคไทรอยด์เดิมและยาที่รับประทาน:</label>
      <input type="text" id="ppal_thyroid_text" placeholder="เช่น ไทรอยด์เป็นพิษ กินยาต้านไทรอยด์ไม่สม่ำเสมอ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalFamilyScdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุความสัมพันธ์และประวัติของคนในครอบครัว:</label>
      <input type="text" id="ppal_family_scd_text" placeholder="เช่น พี่ชายเสียชีวิตกะทันหันอายุ 25 ปี..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalFetalTachyWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุประวัติการตรวจพบหัวใจทารกเต้นเร็ว:</label>
      <input type="text" id="ppal_fetal_tachy_text" placeholder="เช่น เคยนอน NICU ให้ยาคุมจังหวะหัวใจแรกคลอด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ยา เครื่องดื่ม และสารกระตุ้นที่ได้รับ -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPpalSysHeader('pill', 'text-sky-600', '3.2 ยา เครื่องดื่ม และสารกระตุ้นที่ได้รับ', 'ppal_sx_med_none', "handlePpalGroupNone('ppal_sx_med_none',['ppal_med_broncho','ppal_med_adhd_psych','ppal_med_overdose','ppal_med_caffeine','ppal_risk_sleep_stress','ppal_med_vaping','ppal_med_diet_supp'],[{wrap:'ppalBronchoWrap',clearInputs:['ppal_broncho_text']},{wrap:'ppalAdhdWrap',clearInputs:['ppal_adhd_text']},{wrap:'ppalOverdoseWrap',clearInputs:['ppal_overdose_text']},{wrap:'ppalCaffeineWrap',clearInputs:['ppal_caffeine_text']},{wrap:'ppalVapingWrap',clearInputs:['ppal_vaping_text']},{wrap:'ppalDietSuppWrap',clearInputs:['ppal_diet_supp_text']}])", ppalWrap('ไม่มีประวัติใช้ยา', 'หรือสารเหล่านี้'))}
    ${renderPpalGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'ppal_med_broncho', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_broncho','ppalBronchoWrap',{inputs:['ppal_broncho_text']})", title: ppalWrap('ยาแก้คัดจมูก /', 'ยาขยายหลอดลม') },
      { id: 'ppal_med_adhd_psych', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_adhd_psych','ppalAdhdWrap',{inputs:['ppal_adhd_text']})", title: ppalWrap('ยาสมาธิสั้น /', 'ยาจิตเวช') },
      { id: 'ppal_med_overdose', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_overdose','ppalOverdoseWrap',{inputs:['ppal_overdose_text']})", title: ppalWrap('สงสัยกินยาผู้ใหญ่ /', 'ยาเกินขนาด / สารพิษ') },
      { wrapId: 'ppal_card_caffeine', id: 'ppal_med_caffeine', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_caffeine','ppalCaffeineWrap',{inputs:['ppal_caffeine_text']})", title: ppalWrap('ดื่มชานม / กาแฟ /', 'ชาเข้มข้น / ชูกำลัง') },
      { wrapId: 'ppal_card_sleep_stress', id: 'ppal_risk_sleep_stress', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_risk_sleep_stress')", title: ppalWrap('นอนน้อย อดอาหาร /', 'เครียดกังวลช่วงนี้') },
      { wrapId: 'ppal_card_vaping', id: 'ppal_med_vaping', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_vaping','ppalVapingWrap',{inputs:['ppal_vaping_text']})", title: ppalWrap('ใช้บุหรี่ไฟฟ้า /', 'กัญชา / สารเสพติด') },
      { wrapId: 'ppal_card_diet_supp', id: 'ppal_med_diet_supp', onchange: "handlePpalItemToggle('ppal_sx_med_none','ppal_med_diet_supp','ppalDietSuppWrap',{inputs:['ppal_diet_supp_text']})", title: ppalWrap('กินยาลดน้ำหนัก /', 'อาหารเสริม') }
    ])}
    <div id="ppalBronchoWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาและเวลาที่ได้รับ:</label>
      <input type="text" id="ppal_broncho_text" placeholder="เช่น ยาลดน้ำมูกแก้แพ้ ยาพ่นหอบเหนื่อย..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalAdhdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาสมาธิสั้นหรือยาจิตเวช:</label>
      <input type="text" id="ppal_adhd_text" placeholder="เช่น ยาเพิ่มสมาธิ หรือเพิ่งปรับขนาดยา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalOverdoseWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุยาหรือสารที่สงสัยว่าได้รับ:</label>
      <input type="text" id="ppal_overdose_text" placeholder="เช่น กินยาลดความดันผู้ใหญ่ หรือไม่ทราบชนิดยา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalCaffeineWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดและปริมาณเครื่องดื่มที่ได้รับ:</label>
      <input type="text" id="ppal_caffeine_text" placeholder="เช่น เครื่องดื่มชูกำลัง 2 ขวด กาแฟ 1 แก้ว..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalVapingWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดสารที่ใช้:</label>
      <input type="text" id="ppal_vaping_text" placeholder="เช่น บุหรี่ไฟฟ้า กัญชา น้ำกระท่อม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="ppalDietSuppWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาลดน้ำหนักหรืออาหารเสริม:</label>
      <input type="text" id="ppal_diet_supp_text" placeholder="ระบุชื่อผลิตภัณฑ์..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 ประวัติสตรี (เฉพาะเพศหญิง >= 10 ปี — C-AP13) -->
  <div id="ppalFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="calendar" class="w-4 h-4 text-pink-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.3 ประวัติสตรี (เฉพาะเพศหญิงอายุ ≥ 10 ปี)</h3>
    </div>
    ${renderPpalGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'ppal_fem_menorrhagia', title: ppalWrap('ประจำเดือนมามาก', 'ผิดปกติหรือนาน') },
      { id: 'ppal_fem_pregnant', title: ppalWrap('ประจำเดือนขาด /', 'สงสัยตั้งครรภ์') }
    ])}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">วันที่ประจำเดือนมาครั้งสุดท้าย (LMP):</span>
        <input type="text" id="ppalLmpDate" data-universal-date="true" placeholder="dd/mm/yyyy" oninput="if(this.value.trim()){var c=document.getElementById('ppalLmpUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPpalOpt({ id: 'ppalLmpUnknown', onchange: 'handlePpalLmpUnknown()', title: ppalWrap('จำไม่ได้ / ยังไม่มี', 'ประจำเดือน'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.4 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองหรือผู้ป่วยต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="ppal_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PPAL_FORM_HTML = `
<div id="pediatricPalpitationQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_palpitation">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>ให้เด็กนั่งพักหรือนอนนิ่งๆ ในท่าที่สบาย หลีกเลี่ยงการเดินหรือวิ่งเล่นระหว่างรอตรวจ</strong></p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> ใจสั่นรัวต่อเนื่องร่วมกับหน้ามืดหรือจะเป็นลม, เจ็บแน่นหน้าอก, หายใจหอบเหนื่อย, ปากหรือตัวเขียวคล้ำ, ผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด, หรือทารกซึม/ไม่ยอมดูดนม</p>
      </div>
    </div>
  </div>
  ${PPAL_CARD1_HTML}
  ${PPAL_CARD2_HTML}
  ${PPAL_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_palpitation',
  recordCc: 'pediatric_palpitation',
  titleTh: 'ใจสั่น ในเด็กอายุ < 15 ปี',
  titleEn: 'Pediatric Palpitations (< 15 yrs)',
  icon: 'activity',
  sectionDomId: 'pediatricPalpitationQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="activity" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: ใจสั่น ในเด็กอายุ < 15 ปี',
  dateFields: ['ppalLmpDate'],
  branchIds: [
    'ppalObsYoungWrap', 'ppalObsOlderWrap', 'ppalHrMeasuredWrap', 'ppalOnsetPatternWrap',
    'ppalInfantFeedWrap', 'ppalContextGt1yWrap', 'ppal_ctx_other_wrap',
    'ppalFeverBranch', 'ppalAntipyreticWrap',
    'ppalChdSurgWrap', 'ppalPriorSvtWrap', 'ppalAnemiaWrap', 'ppalThyroidWrap',
    'ppalFamilyScdWrap', 'ppalFetalTachyWrap', 'ppalBronchoWrap', 'ppalAdhdWrap',
    'ppalOverdoseWrap', 'ppalCaffeineWrap', 'ppalVapingWrap', 'ppalDietSuppWrap', 'ppalFemaleSection'
  ],
  inputIdsToClear: [
    'ppalDurationVal', 'ppalHrMeasured', 'ppal_ctx_other_text',
    'ppalFeverTemp', 'ppalFeverDays', 'ppal_antipyretic_text',
    'ppal_chd_surg_text', 'ppal_prior_svt_text', 'ppal_anemia_text', 'ppal_thyroid_text',
    'ppal_family_scd_text', 'ppal_fetal_tachy_text', 'ppal_broncho_text', 'ppal_adhd_text',
    'ppal_overdose_text', 'ppal_caffeine_text', 'ppal_vaping_text', 'ppal_diet_supp_text',
    'ppalLmpDate', 'ppal_other_free'
  ],
  formHtml: PPAL_FORM_HTML,

  algorithm: {
    id: 'pediatric_palpitation',
    schemaCode: 'pediatric_palpitation',
    titleTh: 'ใจสั่น ในเด็กอายุ < 15 ปี',
    titleEn: 'Pediatric Palpitations (< 15 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Syncope/unresponsive/chest pain/dyspnea/cyanosis/poor perfusion, ongoing SVT or abrupt switch pattern or HR extreme for age, infantile SVT heart failure (<= 1y tired feeding/anuria)' },
      { level: 2, criteria: 'Exertional palpitation, known CHD/SVT/WPW/family SCD < 40y, post-viral myocarditis suspicion, drug overdose/stimulant/thyrotoxicosis, severe dehydration/anemia/menorrhagia' },
      { level: 4, criteria: 'Brief self-limited sinus tachycardia < 5 min after mild caffeine/lack of sleep, resolved, alert, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPpalAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPpalFemaleSection(isPpalFemaleTitle(arg), getCurrentPpalAgeMonths());
  },

  onSelectForm() {
    applyPpalAgeAdaptiveUi(getCurrentPpalAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? ppalConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    const effM = m !== null ? m : getCurrentPpalAgeMonths();
    applyPpalAgeAdaptiveUi(effM);
    if (patient) syncPpalFemaleSection(isPpalFemaleTitle(patient.gender === 'หญิง'), effM);
  },

  resetForm() {
    ['ppalCurrentStatus', 'ppalOnsetPattern', 'ppalEpisodeDuration', 'ppalAlertness', 'ppalInfantFeed', 'ppalInfantUrine'].forEach(n => setPpalRadioVal(n, ''));
    ['ppalObsYoung', 'ppalObsOlder', 'ppalContext'].forEach(n => setPpalCheckboxGroup(n, []));
    [
      'ppal_ctx_other_chk', 'ppal_sx_cardio_none', 'ppal_sx_syncope', 'ppal_sx_dyspnea',
      'ppal_sx_cyanosis', 'ppal_sx_poor_perfusion', 'ppal_sx_diaphoresis', 'ppal_sx_edema_orthopnea',
      'ppal_sx_head_sweat', 'ppal_sx_chestpain_young', 'ppal_sx_chestpain_older',
      'ppal_sx_feversys_none', 'ppal_sx_fever', 'ppalFeverTempNotMeasured', 'ppal_fever_care_none',
      'ppal_fever_sponging', 'ppal_fever_antipyretic', 'ppal_sx_dehydration', 'ppal_sx_recent_viral',
      'ppal_sx_weight_loss', 'ppal_sx_heat_tremor', 'ppal_sx_exophthalmos_goiter',
      'ppal_sx_air_hunger', 'ppal_sx_carpopedal_numb', 'ppal_sx_orthostatic_fatigue',
      'ppal_sx_risk_none', 'ppal_risk_chd_surg', 'ppal_risk_prior_svt', 'ppal_risk_anemia',
      'ppal_risk_thyroid', 'ppal_risk_family_scd', 'ppal_risk_fetal_tachy',
      'ppal_sx_med_none', 'ppal_med_broncho', 'ppal_med_adhd_psych', 'ppal_med_overdose',
      'ppal_med_caffeine', 'ppal_risk_sleep_stress', 'ppal_med_vaping', 'ppal_med_diet_supp',
      'ppal_fem_menorrhagia', 'ppal_fem_pregnant', 'ppalLmpUnknown'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePpalBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('ppalDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPpalAgeAdaptiveUi(null);
    syncPpalFemaleSection(false, null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = ppalConvertAgeToMonths(ageVal, ageUnit);
    const { isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPpalAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();
    const posInt = id => {
      const n = parseInt(val(id), 10);
      return (!isNaN(n) && n > 0) ? n : null;
    };

    const rawDur = parseFloat(val('ppalDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('ppalDurationUnit')?.value || 'hours';

    const obsChars = getPpalCheckedVals(isLte5y ? 'ppalObsYoung' : 'ppalObsOlder');
    const fever = chk('ppal_sx_fever');
    const feverTempNotMeasured = fever && chk('ppalFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('ppal_fever_antipyretic');

    const riskChdSurg = chk('ppal_risk_chd_surg');
    const riskPriorSvt = chk('ppal_risk_prior_svt');
    const riskAnemia = chk('ppal_risk_anemia');
    const riskThyroid = chk('ppal_risk_thyroid');
    const riskFamilyScd = chk('ppal_risk_family_scd');
    const riskFetalTachy = isLte1y && chk('ppal_risk_fetal_tachy');

    const medBroncho = chk('ppal_med_broncho');
    const medAdhdPsych = chk('ppal_med_adhd_psych');
    const medOverdose = chk('ppal_med_overdose');
    const medCaffeine = isGt5y && chk('ppal_med_caffeine');
    const medVaping = isGte10y && chk('ppal_med_vaping');
    const medDietSupp = isGte10y && chk('ppal_med_diet_supp');

    const isFem = isPpalFemaleTitle(ctx.gender === 'หญิง') && isGte10y;
    const lmpUnknown = isFem && chk('ppalLmpUnknown');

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
      chief_complaint: 'pediatric_palpitation',
      chief_complaint_title: 'ใจสั่น ในเด็กอายุ < 15 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      currentStatus: getPpalRadioVal('ppalCurrentStatus') || '',
      obsChars,
      hrMeasured: obsChars.includes('device_high_hr') ? val('ppalHrMeasured') : '',
      onsetPattern: isGt5y ? (getPpalRadioVal('ppalOnsetPattern') || '') : '',
      episodeDuration: getPpalRadioVal('ppalEpisodeDuration') || '',
      alertness: getPpalRadioVal('ppalAlertness') || '',
      infantFeed: isLte1y ? (getPpalRadioVal('ppalInfantFeed') || '') : '',
      infantUrine: isLte1y ? (getPpalRadioVal('ppalInfantUrine') || '') : '',
      contexts: isGt1y ? getPpalCheckedVals('ppalContext').filter(v => (is1yTo5y || v !== 'startle_crying_young') && (isGt5y || v !== 'stress_late_night_older')) : [],
      ctxOtherText: (isGt1y && chk('ppal_ctx_other_chk')) ? val('ppal_ctx_other_text') : '',
      ppalCardioNone: chk('ppal_sx_cardio_none'),
      syncope: chk('ppal_sx_syncope'),
      dyspnea: chk('ppal_sx_dyspnea'),
      cyanosis: chk('ppal_sx_cyanosis'),
      poorPerfusion: chk('ppal_sx_poor_perfusion'),
      diaphoresis: chk('ppal_sx_diaphoresis'),
      edemaOrthopnea: chk('ppal_sx_edema_orthopnea'),
      headSweatFeed: isLte1y && chk('ppal_sx_head_sweat'),
      chestpainYoung: is1yTo5y && chk('ppal_sx_chestpain_young'),
      chestpainOlder: isGt5y && chk('ppal_sx_chestpain_older'),
      ppalFeverSysNone: chk('ppal_sx_feversys_none'),
      fever,
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('ppalFeverTemp') : '',
      feverDays: fever ? posInt('ppalFeverDays') : null,
      feverCareNone: fever && chk('ppal_fever_care_none'),
      feverSponging: fever && chk('ppal_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('ppal_antipyretic_text') : '',
      dehydration: chk('ppal_sx_dehydration'),
      recentViral: chk('ppal_sx_recent_viral'),
      weightLoss: isGt5y && chk('ppal_sx_weight_loss'),
      heatTremor: isGt5y && chk('ppal_sx_heat_tremor'),
      exophthalmosGoiter: isGt5y && chk('ppal_sx_exophthalmos_goiter'),
      airHunger: isGt5y && chk('ppal_sx_air_hunger'),
      carpopedalNumb: isGt5y && chk('ppal_sx_carpopedal_numb'),
      orthostaticFatigue: isGt5y && chk('ppal_sx_orthostatic_fatigue'),
      ppalRiskNone: chk('ppal_sx_risk_none'),
      riskChdSurg,
      chdSurgText: riskChdSurg ? val('ppal_chd_surg_text') : '',
      riskPriorSvt,
      priorSvtText: riskPriorSvt ? val('ppal_prior_svt_text') : '',
      riskAnemia,
      anemiaText: riskAnemia ? val('ppal_anemia_text') : '',
      riskThyroid,
      thyroidText: riskThyroid ? val('ppal_thyroid_text') : '',
      riskFamilyScd,
      familyScdText: riskFamilyScd ? val('ppal_family_scd_text') : '',
      riskFetalTachy,
      fetalTachyText: riskFetalTachy ? val('ppal_fetal_tachy_text') : '',
      ppalMedNone: chk('ppal_sx_med_none'),
      medBroncho,
      bronchoText: medBroncho ? val('ppal_broncho_text') : '',
      medAdhdPsych,
      adhdText: medAdhdPsych ? val('ppal_adhd_text') : '',
      medOverdose,
      overdoseText: medOverdose ? val('ppal_overdose_text') : '',
      medCaffeine,
      caffeineText: medCaffeine ? val('ppal_caffeine_text') : '',
      riskSleepStress: isGt5y && chk('ppal_risk_sleep_stress'),
      medVaping,
      vapingText: medVaping ? val('ppal_vaping_text') : '',
      medDietSupp,
      dietSuppText: medDietSupp ? val('ppal_diet_supp_text') : '',
      femMenorrhagia: isFem && chk('ppal_fem_menorrhagia'),
      femPregnant: isFem && chk('ppal_fem_pregnant'),
      lmpUnknown,
      lmpDate: (isFem && !lmpUnknown) ? val('ppalLmpDate') : '',
      otherSymptomsFree: val('ppal_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricPalpitationOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = ppalConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    const { isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPpalAgeFlags(ageMonths);
    applyPpalAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePpalBranch(wrapId, Boolean(v));
    };

    setElVal('ppalDurationVal', patient.durationVal ?? '');
    setElVal('ppalDurationUnit', patient.durationUnit || 'hours');
    setPpalRadioVal('ppalCurrentStatus', patient.currentStatus);

    if (isLte5y) setPpalCheckboxGroup('ppalObsYoung', patient.obsChars);
    else setPpalCheckboxGroup('ppalObsOlder', patient.obsChars);
    handlePpalDeviceHrToggle();
    if (Array.isArray(patient.obsChars) && patient.obsChars.includes('device_high_hr')) {
      togglePpalBranch('ppalHrMeasuredWrap', true);
      setElVal('ppalHrMeasured', patient.hrMeasured || '');
    }

    if (isGt5y) setPpalRadioVal('ppalOnsetPattern', patient.onsetPattern);
    setPpalRadioVal('ppalEpisodeDuration', patient.episodeDuration);
    setPpalRadioVal('ppalAlertness', patient.alertness);

    if (isLte1y) {
      setPpalRadioVal('ppalInfantFeed', patient.infantFeed);
      setPpalRadioVal('ppalInfantUrine', patient.infantUrine);
    }
    if (isGt1y) {
      setPpalCheckboxGroup('ppalContext', patient.contexts);
      setElChk('ppal_ctx_other_chk', Boolean(patient.ctxOtherText), 'ppal_ctx_other_wrap');
      setElVal('ppal_ctx_other_text', patient.ctxOtherText || '');
    }

    [
      ['ppal_sx_cardio_none', patient.ppalCardioNone], ['ppal_sx_syncope', patient.syncope],
      ['ppal_sx_dyspnea', patient.dyspnea], ['ppal_sx_cyanosis', patient.cyanosis],
      ['ppal_sx_poor_perfusion', patient.poorPerfusion], ['ppal_sx_diaphoresis', patient.diaphoresis],
      ['ppal_sx_edema_orthopnea', patient.edemaOrthopnea], ['ppal_sx_head_sweat', patient.headSweatFeed],
      ['ppal_sx_chestpain_young', patient.chestpainYoung], ['ppal_sx_chestpain_older', patient.chestpainOlder],
      ['ppal_sx_feversys_none', patient.ppalFeverSysNone], ['ppal_sx_dehydration', patient.dehydration],
      ['ppal_sx_recent_viral', patient.recentViral], ['ppal_sx_weight_loss', patient.weightLoss],
      ['ppal_sx_heat_tremor', patient.heatTremor], ['ppal_sx_exophthalmos_goiter', patient.exophthalmosGoiter],
      ['ppal_sx_air_hunger', patient.airHunger], ['ppal_sx_carpopedal_numb', patient.carpopedalNumb],
      ['ppal_sx_orthostatic_fatigue', patient.orthostaticFatigue],
      ['ppal_sx_risk_none', patient.ppalRiskNone], ['ppal_sx_med_none', patient.ppalMedNone],
      ['ppal_risk_sleep_stress', patient.riskSleepStress]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('ppal_sx_fever', patient.fever, 'ppalFeverBranch');
    if (patient.fever) {
      setElChk('ppalFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('ppalFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElVal('ppalFeverDays', patient.feverDays ?? '');
      setElChk('ppal_fever_care_none', patient.feverCareNone);
      setElChk('ppal_fever_sponging', patient.feverSponging);
      setElChk('ppal_fever_antipyretic', patient.feverAntipyretic, 'ppalAntipyreticWrap');
      setElVal('ppal_antipyretic_text', patient.antipyreticText || '');
    }

    setElChk('ppal_risk_chd_surg', patient.riskChdSurg, 'ppalChdSurgWrap');
    setElVal('ppal_chd_surg_text', patient.chdSurgText || '');
    setElChk('ppal_risk_prior_svt', patient.riskPriorSvt, 'ppalPriorSvtWrap');
    setElVal('ppal_prior_svt_text', patient.priorSvtText || '');
    setElChk('ppal_risk_anemia', patient.riskAnemia, 'ppalAnemiaWrap');
    setElVal('ppal_anemia_text', patient.anemiaText || '');
    setElChk('ppal_risk_thyroid', patient.riskThyroid, 'ppalThyroidWrap');
    setElVal('ppal_thyroid_text', patient.thyroidText || '');
    setElChk('ppal_risk_family_scd', patient.riskFamilyScd, 'ppalFamilyScdWrap');
    setElVal('ppal_family_scd_text', patient.familyScdText || '');
    if (isLte1y) {
      setElChk('ppal_risk_fetal_tachy', patient.riskFetalTachy, 'ppalFetalTachyWrap');
      setElVal('ppal_fetal_tachy_text', patient.fetalTachyText || '');
    }

    setElChk('ppal_med_broncho', patient.medBroncho, 'ppalBronchoWrap');
    setElVal('ppal_broncho_text', patient.bronchoText || '');
    setElChk('ppal_med_adhd_psych', patient.medAdhdPsych, 'ppalAdhdWrap');
    setElVal('ppal_adhd_text', patient.adhdText || '');
    setElChk('ppal_med_overdose', patient.medOverdose, 'ppalOverdoseWrap');
    setElVal('ppal_overdose_text', patient.overdoseText || '');
    if (isGt5y) {
      setElChk('ppal_med_caffeine', patient.medCaffeine, 'ppalCaffeineWrap');
      setElVal('ppal_caffeine_text', patient.caffeineText || '');
    }
    if (isGte10y) {
      setElChk('ppal_med_vaping', patient.medVaping, 'ppalVapingWrap');
      setElVal('ppal_vaping_text', patient.vapingText || '');
      setElChk('ppal_med_diet_supp', patient.medDietSupp, 'ppalDietSuppWrap');
      setElVal('ppal_diet_supp_text', patient.dietSuppText || '');
    }

    const showFem = isPpalFemaleTitle(patient.gender === 'หญิง') && isGte10y;
    syncPpalFemaleSection(isPpalFemaleTitle(patient.gender === 'หญิง'), ageMonths);
    if (showFem) {
      setElChk('ppal_fem_menorrhagia', patient.femMenorrhagia);
      setElChk('ppal_fem_pregnant', patient.femPregnant);
      setElChk('ppalLmpUnknown', patient.lmpUnknown);
      setElVal('ppalLmpDate', patient.lmpUnknown ? '' : (patient.lmpDate || ''));
    }

    setElVal('ppal_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricPalpitationRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricPalpitationRedFlags,
  updateOutputs: updatePediatricPalpitationOutputs,

  seedPatients: [
    {
      id: 'case-ppal-01',
      queue_number: 'P1-081',
      hn: '6798101',
      name: 'ด.ช.ต้นกล้า จันทร์เพ็ญ',
      age: 4,
      ageUnit: 'months',
      weightKg: 6.2,
      gender: 'ชาย',
      chief_complaint: 'pediatric_palpitation',
      chief_complaint_title: 'ใจสั่น ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T11:00:00.000Z',
      durationVal: 3,
      durationUnit: 'hours',
      currentStatus: 'ongoing',
      obsChars: ['parent_felt_rapid', 'device_high_hr'],
      hrMeasured: '230',
      episodeDuration: 'gt_1h_continuous',
      alertness: 'lethargic_fussy',
      infantFeed: 'tired_feeding',
      infantUrine: 'decreased',
      ppalCardioNone: false,
      dyspnea: true,
      poorPerfusion: true,
      headSweatFeed: true,
      ppalFeverSysNone: true,
      ppalRiskNone: true,
      ppalMedNone: true,
      otherSymptomsFree: 'คลำหน้าอกลูกแล้วหัวใจเต้นรัวเร็วมาก ดูดนมได้นิดเดียวก็เหนื่อย เหงื่อท่วมหัว',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ppal-02',
      queue_number: 'P2-082',
      hn: '6798102',
      name: 'ด.ญ.ขวัญข้าว มณีรัตน์',
      age: 4,
      ageUnit: 'years',
      weightKg: 15.8,
      gender: 'หญิง',
      chief_complaint: 'pediatric_palpitation',
      chief_complaint_title: 'ใจสั่น ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T11:15:00.000Z',
      durationVal: 4,
      durationUnit: 'hours',
      currentStatus: 'ongoing',
      obsChars: ['parent_felt_rapid'],
      episodeDuration: 'gt_1h_continuous',
      alertness: 'lethargic_fussy',
      contexts: ['at_rest'],
      ppalCardioNone: false,
      dyspnea: true,
      diaphoresis: true,
      poorPerfusion: true,
      ppalFeverSysNone: false,
      recentViral: true,
      ppalRiskNone: true,
      ppalMedNone: true,
      otherSymptomsFree: 'เพิ่งหายจากไข้หวัดเมื่อสัปดาห์ก่อน วันนี้นอนซึม เหงื่อแตกและหัวใจเต้นรัวเร็ว',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ppal-03',
      queue_number: 'P3-083',
      hn: '6798103',
      name: 'ด.ช.ธีรดนย์ วัฒนา',
      age: 12,
      ageUnit: 'years',
      weightKg: 42.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_palpitation',
      chief_complaint_title: 'ใจสั่น ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T11:30:00.000Z',
      durationVal: 35,
      durationUnit: 'minutes',
      currentStatus: 'ongoing',
      obsChars: ['regular_fast', 'device_high_hr'],
      hrMeasured: '195',
      onsetPattern: 'abrupt_switch',
      episodeDuration: '15_to_60m',
      alertness: 'lethargic_fussy',
      contexts: ['at_rest'],
      ppalCardioNone: false,
      syncope: true,
      diaphoresis: true,
      ppalFeverSysNone: true,
      ppalRiskNone: true,
      ppalMedNone: true,
      otherSymptomsFree: 'อยู่ดีๆ หัวใจเต้นรัวเร็วเหมือนเปิดสวิตช์ วัดนาฬิกาได้ 195 ครั้ง/นาที ร่วมกับหน้ามืดตาลาย',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ppal-04',
      queue_number: 'P4-084',
      hn: '6798104',
      name: 'ด.ญ.มิลินทร์ ปัญญา',
      age: 10,
      ageUnit: 'years',
      weightKg: 31.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_palpitation',
      chief_complaint_title: 'ใจสั่น ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T11:45:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      currentStatus: 'resolved',
      obsChars: ['fast_unsure_rhythm'],
      onsetPattern: 'gradual_ramp',
      episodeDuration: '1_to_5m',
      alertness: 'alert',
      contexts: ['stress_late_night_older'],
      ppalCardioNone: true,
      ppalFeverSysNone: true,
      ppalRiskNone: true,
      ppalMedNone: false,
      medCaffeine: true,
      caffeineText: 'ชาเขียวเย็น 1 แก้ว',
      riskSleepStress: true,
      lmpUnknown: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
