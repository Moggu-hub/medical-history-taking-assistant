// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 43_pediatric_syncope.js
// อาการนำ: หมดสติวูบ ในเด็กอายุ < 15 ปี (Pediatric Syncope < 15 yrs)
// 3 ช่วงอายุ (<= 1 ปี BRUE, > 1 – <= 5 ปี BHS/Poisoning, > 5 – 15 ปี Vasovagal vs Cardiac)
// + คัดกรองอาการเชิงความรู้สึกตามวัย + สตรี (>= 10 ปี) + กฎ (min, max] + Zero Default Bias
// =========================================================================

const PSYN_INFANT_MAX_MONTHS = 12;
const PSYN_YOUNG_MAX_MONTHS = 60;
const PSYN_TEEN_MIN_MONTHS = 120;

const PSYN_LABELS = {
  ageStage: {
    lt_1y: 'ทารก (≤ 1 ปี)',
    '1y_to_5y': 'เด็กวัยหัดเดิน–อนุบาล (> 1 – ≤ 5 ปี)',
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
  context: {
    infant_feeding: 'ขณะดูดนม / หลังดูดนมไม่นาน',
    infant_sleep: 'ขณะหลับ / นอนนิ่งๆ',
    infant_crying_bhs: 'หลังร้องไห้หนัก / กลั้นหายใจ',
    toddler_crying_bhs: 'ร้องไห้หนัก / โกรธ / เจ็บตัว แล้วกลั้นหายใจจนวูบ',
    exertion_play: 'ขณะวิ่งเล่น / ออกแรง',
    after_standing: 'หลังลุกยืน หรือยืนนาน',
    near_med_chemical: 'พบซึมล้มใกล้ขวดยา / สารเคมีในบ้าน',
    exertion_sport: 'ขณะออกกำลังกาย / วิ่งเล่น / ว่ายน้ำ',
    standing_heat: 'ยืนนาน / เข้าแถว / อากาศร้อน',
    sitting_supine: 'ขณะนั่งเฉยๆ หรือนอนราบอยู่',
    orthostatic_stand: 'หลังลุกขึ้นยืนเร็วๆ',
    needle_blood_pain: 'หลังเห็นเลือด / เจาะเลือด / เจ็บตัว',
    startle_loud_noise: 'หลังตกใจสุดขีด / เสียงดังกะทันหัน'
  },
  prodromeToddler: {
    present: 'มีอาการเตือนที่สังเกตได้ (หน้าซีด เหงื่อออก หรือบอกมึนหัว)',
    absent: 'ไม่มีอาการเตือน (วูบล้มลงทันที)',
    unknown_unable: 'ไม่ทราบ / เด็กยังไม่สามารถบอกได้'
  },
  prodromeOlder: {
    present: 'มีอาการเตือนก่อน (ตาลาย เหงื่อแตก คลื่นไส้ หูอื้อ)',
    absent: 'ไม่มีอาการเตือน (วูบล้มลงกะทันหัน)',
    unknown_unable: 'ไม่ทราบ / ไม่มีคนเห็นตอนเริ่ม'
  },
  duringSign: {
    pale: 'ตัวซีดมาก',
    cyanosis: 'ปาก / หน้า / ตัวเขียวคล้ำ',
    atonic: 'ตัวอ่อนปวกเปียก',
    seizure_jerking: 'เกร็งกระตุก / ตาเหลือก',
    bite_incont: 'กัดลิ้น / ปัสสาวะราดขณะวูบ',
    apnea_choking: 'หยุดหายใจเป็นช่วงๆ / สำลัก'
  },
  locDuration: {
    lt_1m: 'ไม่เกิน 1 นาที',
    '1_to_5m': '1 – 5 นาที',
    gt_5m: 'นานกว่า 5 นาที',
    unsure: 'ไม่แน่ใจ'
  },
  recoveryYoung: {
    immediate_alert: 'ฟื้นรู้ตัวดีทันที ตอบสนองปกติ',
    fatigued_drowsy: 'ฟื้นแล้วแต่ยังอ่อนเพลีย / งอแง',
    unresponsive: 'ยังปลุกไม่ตื่นดี / ซึมมากผิดปกติ'
  },
  recoveryOlder: {
    immediate_alert: 'ฟื้นรู้ตัวดีทันที ตอบสนองปกติ',
    fatigued_drowsy: 'ฟื้นแล้วแต่ยังอ่อนเพลีย / มึนงง',
    unresponsive: 'ยังปลุกไม่ตื่นดี / ซึมมากผิดปกติ'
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

const PSYN_ALLOWED_CONTEXTS = {
  lt_1y: ['infant_feeding', 'infant_sleep', 'infant_crying_bhs'],
  '1y_to_5y': ['toddler_crying_bhs', 'exertion_play', 'after_standing', 'near_med_chemical'],
  '5y_to_15y': ['exertion_sport', 'standing_heat', 'sitting_supine', 'orthostatic_stand', 'needle_blood_pain', 'startle_loud_noise']
};

// --- Age Resolution Helpers ((min, max] Inclusive Upper Bound) ---
function psynConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePsynAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '5y_to_15y';
  if (ageMonths <= PSYN_INFANT_MAX_MONTHS) return 'lt_1y';
  if (ageMonths <= PSYN_YOUNG_MAX_MONTHS) return '1y_to_5y';
  return '5y_to_15y';
}

function getPsynAgeFlags(ageMonths) {
  const stage = resolvePsynAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte1y = valid && ageMonths <= PSYN_INFANT_MAX_MONTHS;
  const is1yTo5y = valid && ageMonths > PSYN_INFANT_MAX_MONTHS && ageMonths <= PSYN_YOUNG_MAX_MONTHS;
  const isLte5y = valid && ageMonths <= PSYN_YOUNG_MAX_MONTHS;
  const isGt1y = !valid || ageMonths > PSYN_INFANT_MAX_MONTHS;
  const isGt5y = !valid || ageMonths > PSYN_YOUNG_MAX_MONTHS;
  const isGte10y = !valid || ageMonths >= PSYN_TEEN_MIN_MONTHS;
  return { stage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y };
}

function getCurrentPsynAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return psynConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePsynBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPsynRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPsynRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPsynCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPsynCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPsynChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (cb) cb.checked = false;
  if (wrapId) togglePsynBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPsynCheckboxGroup(n, []));
  radios.forEach(r => setPsynRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePsynOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePsynBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePsynGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePsynBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPsynCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(r => setPsynRadioVal(r, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePsynItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePsynBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPsynCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(r => setPsynRadioVal(r, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePsynBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePsynTimeUnknown() {
  const unk = Boolean(document.getElementById('psynTimeUnknown')?.checked);
  const tEl = document.getElementById('psynEventTime');
  if (unk && tEl) tEl.value = '';
}

function handlePsynTempNotMeasured() {
  const nm = Boolean(document.getElementById('psynFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('psynFeverTemp');
  if (nm && tEl) tEl.value = '';
}

function handlePsynLmpUnknown() {
  const unk = Boolean(document.getElementById('psynLmpUnknown')?.checked);
  const dEl = document.getElementById('psynLmpDate');
  if (unk && dEl) dEl.value = '';
}

// --- Female Title & Age Guard (C-AP13 Compliant) ---
function isPsynFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  const pfx = typeof document !== 'undefined' ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

function syncPsynFemaleSection(explicitFemale, explicitAgeMonths) {
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPsynFemaleTitle();
  const ageM = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPsynAgeMonths();
  const ageAllows = (ageM === null || isNaN(ageM)) ? true : (ageM >= PSYN_TEEN_MIN_MONTHS);
  const show = isFem && ageAllows;
  togglePsynBranch('psynFemaleSection', show);
  if (!show) {
    clearPsynChk('psyn_fem_pregnant');
    clearPsynChk('psyn_fem_pelvic_bleed');
    clearPsynChk('psyn_fem_menorrhagia');
    clearPsynChk('psynLmpUnknown');
    const lmpEl = document.getElementById('psynLmpDate');
    if (lmpEl) lmpEl.value = '';
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function psynWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPsynOpt(opt) {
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

function renderPsynGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPsynOpt).join('\n')}</div>`;
}

function renderPsynSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = psynWrap('ไม่มีอาการในหมวดนี้')) {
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
function applyPsynAgeAdaptiveUi(ageMonths) {
  const { stage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPsynAgeFlags(ageMonths);

  const badgeText = document.getElementById('psynAgeStageBadgeText');
  const stageDescMap = {
    lt_1y: 'ชุดคำถาม: ทารก (≤ 1 ปี)',
    '1y_to_5y': 'ชุดคำถาม: เด็กวัยหัดเดิน–อนุบาล (> 1 – ≤ 5 ปี)',
    '5y_to_15y': 'ชุดคำถาม: เด็กโต / วัยรุ่น (> 5 – 15 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['5y_to_15y'];

  // 1.2 Context & Location options by 3 stages
  togglePsynBranch('psynCtxInfantWrap', isLte1y);
  togglePsynBranch('psynCtxToddlerWrap', is1yTo5y);
  togglePsynBranch('psynCtxOlderWrap', isGt5y);
  const allowedCtx = getPsynCheckedVals('psynContext').filter(v => (PSYN_ALLOWED_CONTEXTS[stage] || []).includes(v));
  setPsynCheckboxGroup('psynContext', allowedCtx);

  // 1.3 Prodrome (hidden <= 1y, age-appropriate wording for 1-5y vs > 5y)
  togglePsynBranch('psynProdromeSection', isGt1y);
  togglePsynBranch('psyn_card_prodrome_unable', isGt1y);
  if (!isGt1y) {
    setPsynRadioVal('psynProdrome', '');
  } else {
    const pPres = document.getElementById('psynProdromePresentText');
    const pAbs = document.getElementById('psynProdromeAbsentText');
    const pUnk = document.getElementById('psynProdromeUnknownText');
    if (pPres) {
      pPres.innerHTML = is1yTo5y
        ? psynWrap('มีอาการเตือนที่', 'สังเกตได้ (หน้าซีด /', 'เหงื่อออก / มึนหัว)')
        : psynWrap('มีอาการเตือนก่อน', '(ตาลาย เหงื่อแตก', 'คลื่นไส้ หูอื้อ)');
    }
    if (pAbs) {
      pAbs.innerHTML = is1yTo5y
        ? psynWrap('ไม่มีอาการเตือน', '(วูบล้มลงทันที)')
        : psynWrap('ไม่มีอาการเตือน', '(วูบล้มลงกะทันหัน)');
    }
    if (pUnk) {
      pUnk.innerHTML = is1yTo5y
        ? psynWrap('ไม่ทราบ / เด็กยัง', 'ไม่สามารถบอกได้')
        : psynWrap('ไม่ทราบ / ไม่มี', 'คนเห็นตอนเริ่ม');
    }
  }

  // 1.3 Recovery wording
  const recFatEl = document.getElementById('psynRecFatiguedText');
  if (recFatEl) {
    recFatEl.innerHTML = isLte1y
      ? psynWrap('ฟื้นแล้วแต่ยัง', 'อ่อนเพลีย / งอแง')
      : psynWrap('ฟื้นแล้วแต่ยัง', 'อ่อนเพลีย / มึนงง');
  }

  // 2.1 Cardioneuro phrasing & developmental screening (hide chestpain/subjective in <= 1y)
  const palpEl = document.getElementById('psynSxPalpText');
  if (palpEl) {
    palpEl.innerHTML = isLte5y
      ? psynWrap('หัวใจเต้นเร็วมาก', '(คลำอกรู้สึก)')
      : psynWrap('ใจสั่น /', 'หัวใจเต้นเร็วมาก');
  }

  togglePsynBranch('psyn_card_infant_poor_feed', isLte1y);
  togglePsynBranch('psyn_card_neuro_infant_bulge', isLte1y);
  togglePsynBranch('psyn_card_neuro_infant_focal', isLte1y);
  if (!isLte1y) {
    ['psyn_sx_infant_poor_feed', 'psyn_sx_neuro_infant_bulge', 'psyn_sx_neuro_infant_focal'].forEach(id => clearPsynChk(id));
  }

  togglePsynBranch('psyn_card_chestpain_young', is1yTo5y);
  togglePsynBranch('psyn_card_neuro_young_head', is1yTo5y);
  togglePsynBranch('psyn_card_neuro_young_focal', is1yTo5y);
  togglePsynBranch('psyn_card_neuro_young_confuse', is1yTo5y);
  if (!is1yTo5y) {
    ['psyn_sx_chestpain_young', 'psyn_sx_neuro_young_head', 'psyn_sx_neuro_young_focal', 'psyn_sx_neuro_young_confuse'].forEach(id => clearPsynChk(id));
  }

  togglePsynBranch('psyn_card_chestpain_gt5y', isGt5y);
  togglePsynBranch('psyn_card_neuro_older_head', isGt5y);
  togglePsynBranch('psyn_card_neuro_older_focal', isGt5y);
  togglePsynBranch('psyn_card_neuro_older_amnesia', isGt5y);
  if (!isGt5y) {
    ['psyn_sx_chestpain_gt5y', 'psyn_sx_neuro_older_head', 'psyn_sx_neuro_older_focal', 'psyn_sx_neuro_older_amnesia'].forEach(id => clearPsynChk(id));
  }

  // 2.2 Hyperventilation items (split, > 5y only)
  togglePsynBranch('psyn_card_air_hunger', isGt5y);
  togglePsynBranch('psyn_card_carpopedal', isGt5y);
  if (!isGt5y) {
    clearPsynChk('psyn_sx_air_hunger');
    clearPsynChk('psyn_sx_carpopedal');
  }

  // 3.1 Infant perinatal block (<= 1y only)
  togglePsynBranch('psynInfantPeriWrap', isLte1y);
  if (!isLte1y) {
    ['psyn_peri_preterm', 'psyn_peri_nicu', 'psyn_peri_prior_apnea'].forEach(id => clearPsynChk(id));
  }

  // 3.2 Sleep/Diet (> 5y) & Substance (>= 10y)
  togglePsynBranch('psyn_card_sleep_diet', isGt5y);
  if (!isGt5y) clearPsynChk('psyn_risk_sleep_diet');

  togglePsynBranch('psyn_card_substance', isGte10y);
  if (!isGte10y) clearPsynChk('psyn_risk_substance', 'psynSubstanceWrap', ['psyn_substance_text']);

  // 3.3 Female section (female + >= 10y)
  syncPsynFemaleSection(undefined, ageMonths);
}

// --- Red Flag Evaluator (Pediatric Syncope < 15 yrs — 8 Clinical Groups, No Under / No Over) ---
function evaluatePediatricSyncopeRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = psynConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPsynAgeFlags(ageMonths);

  const contexts = Array.isArray(patient.contexts) ? patient.contexts : [];
  const duringSigns = Array.isArray(patient.duringSigns) ? patient.duringSigns : [];
  const isClearBenignVasovagal = (
    !duringSigns.includes('cyanosis') && !duringSigns.includes('seizure_jerking') &&
    !duringSigns.includes('bite_incont') && !duringSigns.includes('apnea_choking') &&
    patient.recoveryStatus === 'immediate_alert' &&
    (
      (isGt5y && patient.prodrome === 'present' && contexts.some(c => ['standing_heat', 'orthostatic_stand', 'needle_blood_pain'].includes(c)) &&
        !contexts.some(c => ['exertion_sport', 'sitting_supine', 'startle_loud_noise'].includes(c))) ||
      (isLte5y && contexts.some(c => ['infant_crying_bhs', 'toddler_crying_bhs'].includes(c)) &&
        !contexts.some(c => ['exertion_play', 'near_med_chemical'].includes(c)))
    )
  );

  // 1. Unrecovered LOC / Prolonged Syncope / Shock Perfusion / Head Trauma with Neuro Signs
  const hasHeadInjuryEvent = Boolean(patient.headTrauma || patient.riskShakenHead);
  const headInjuryComplicated = hasHeadInjuryEvent && (
    (isLte1y && patient.neuroInfantBulge) ||
    (is1yTo5y && (patient.neuroYoungHead || patient.neuroYoungConfuse || patient.neuroYoungFocal)) ||
    (isGt5y && (patient.neuroOlderHead || patient.neuroOlderFocal || patient.neuroOlderAmnesia)) ||
    (patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert')
  );
  const prolongedNonBenign = patient.locDuration === 'gt_5m' || (patient.locDuration === '1_to_5m' && !isClearBenignVasovagal);
  if (patient.recoveryStatus === 'unresponsive' || prolongedNonBenign || patient.poorPerfusion || headInjuryComplicated) {
    const p1 = [];
    if (patient.recoveryStatus === 'unresponsive') p1.push('ยังปลุกไม่ตื่นดีหรือซึมมากผิดปกติ');
    if (patient.locDuration === 'gt_5m') p1.push('หมดสตินานกว่า 5 นาที');
    else if (patient.locDuration === '1_to_5m' && !isClearBenignVasovagal) p1.push('หมดสตินาน 1–5 นาที');
    if (patient.poorPerfusion) p1.push('ผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด');
    if (headInjuryComplicated) p1.push('ล้มกระแทกศีรษะ/ถูกเขย่าตัวร่วมกับอาการทางระบบประสาทหรือซึม');
    flags.push({
      key: 'psyn_rf_unrecovered_prolonged_head_trauma',
      textTh: `ภาวะหมดสติรุนแรง ช็อก หรือบาดเจ็บศีรษะร่วม: ${p1.join(', ')}`,
      risk: 'เสี่ยง Increased ICP, Intracranial Hemorrhage หรือ Circulatory Shock ต้องประเมิน ABCs, GCS, CT Brain และ Monitor ทันที',
      triageLevel: 1
    });
  }

  // 2. High-Risk Infant BRUE / Cyanotic Spell (<= 1 year)
  if (isLte1y) {
    const iParts = [];
    if (duringSigns.includes('apnea_choking')) iParts.push('หยุดหายใจเป็นช่วงๆ/สำลัก');
    if (duringSigns.includes('cyanosis')) iParts.push('ปาก/หน้า/ตัวเขียวคล้ำ');
    if (duringSigns.includes('atonic')) iParts.push('ตัวอ่อนปวกเปียก');
    if (patient.infantPoorFeed) iParts.push('ไม่ยอมดูดนม/กินนมได้น้อยลงมาก');
    if (patient.periPreterm) iParts.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
    if (patient.periNicu) iParts.push('เคยนอน ICU ทารกแรกเกิด');
    if (patient.periPriorApnea) iParts.push('เคยหยุดหายใจ/สำลักซ้ำมาก่อน');
    if (patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert') iParts.push('ทารกยังฟื้นไม่เต็มที่/ซึมงอแงมาก');
    if (iParts.length > 0) {
      flags.push({
        key: 'psyn_rf_infant_brue_high_risk',
        textTh: `ภาวะเหตุการณ์อันตรายฉับพลันในทารก ≤ 1 ปี (High-Risk BRUE/Cyanotic Spell): ${iParts.join(', ')}`,
        risk: 'ทารก ≤ 1 ปีที่มี Apnea/Cyanosis/Hypotonia หรือประวัติเสี่ยงแรกคลอด ต้อง Admit เฝ้าระวัง Monitor ต่อเนื่องและหาสาเหตุฉุกเฉินทันที',
        triageLevel: 1
      });
    }
  }

  // 3. Sudden Cardiac Syncope (Exertion / Supine / Loud Startle / No Prodrome / Recurrent Non-Benign)
  const exertional = contexts.includes('exertion_sport') || contexts.includes('exertion_play');
  const supineSyncope = contexts.includes('sitting_supine');
  const loudStartle = contexts.includes('startle_loud_noise'); // Separated cleanly from needle_blood_pain!
  const noProdrome = isGt1y && patient.prodrome === 'absent';
  const recurrentNonBenign = patient.riskPriorSyncope && !isClearBenignVasovagal;
  if (exertional || supineSyncope || loudStartle || noProdrome || recurrentNonBenign) {
    const cParts = [];
    if (exertional) cParts.push('วูบขณะออกกำลังกาย/วิ่งเล่น/ว่ายน้ำ');
    if (supineSyncope) cParts.push('วูบขณะนั่งเฉยๆ หรือนอนราบอยู่');
    if (loudStartle) cParts.push('วูบหลังตกใจสุดขีดหรือเสียงดังกะทันหัน (สงสัย Long QT/CPVT)');
    if (noProdrome) cParts.push('ไม่มีอาการเตือนล่วงหน้า (วูบล้มกะทันหัน)');
    if (recurrentNonBenign) cParts.push(`เคยเป็นลมวูบลักษณะเดียวกันมาก่อน${patient.priorSyncopeText ? ` (${patient.priorSyncopeText})` : ''}`);
    flags.push({
      key: 'psyn_rf_cardiac_syncope_exertion_supine',
      textTh: `สงสัยหมดสติจากหัวใจเสี่ยงเสียชีวิตกะทันหัน (Cardiac Syncope): ${cParts.join(', ')}`,
      risk: 'เสี่ยง HCM, Long QT Syndrome, CPVT หรือ Brugada ต้องตรวจ EKG 12-lead (วัด QTc), Echo และงดกิจกรรมออกแรงทันที',
      triageLevel: 1
    });
  }

  // 4. Syncope with Chest Pain / Palpitations / Dyspnea
  const anyChestPain = (is1yTo5y && patient.chestpainYoung) || (isGt5y && patient.chestpainGt5y);
  if (anyChestPain || patient.palpitation || patient.dyspnea) {
    const cpParts = [];
    if (anyChestPain) cpParts.push('เจ็บ/แน่นหน้าอกร่วมด้วย');
    if (patient.palpitation) cpParts.push(isLte5y ? 'หัวใจเต้นเร็วมากคลำอกรู้สึก' : 'ใจสั่น/หัวใจเต้นเร็วมาก');
    if (patient.dyspnea) cpParts.push('หายใจหอบเหนื่อย/เสียงวี๊ด');
    flags.push({
      key: 'psyn_rf_chest_pain_palpitation_dyspnea',
      textTh: `หมดสติวูบร่วมกับอาการเตือนระบบหัวใจและทางเดินหายใจ: ${cpParts.join(', ')}`,
      risk: 'เสี่ยง Tachyarrhythmia, Myocarditis, Pericardial Tamponade หรือ Pulmonary Embolism ต้องตรวจ EKG 12-lead และ CXR ทันที',
      triageLevel: 1
    });
  }

  // 5. Suspected Seizure / Acute Neurological Deficit / Post-Ictal Confusion
  const neuroSign = duringSigns.includes('seizure_jerking') || duringSigns.includes('bite_incont');
  const neuroDeficit = (
    (isLte1y && (patient.neuroInfantBulge || patient.neuroInfantFocal)) ||
    (is1yTo5y && (patient.neuroYoungHead || patient.neuroYoungFocal || patient.neuroYoungConfuse)) ||
    (isGt5y && (patient.neuroOlderHead || patient.neuroOlderFocal || patient.neuroOlderAmnesia))
  );
  const febrileSeizureOrLethargy = patient.fever && (duringSigns.includes('seizure_jerking') || (patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert'));
  if (neuroSign || neuroDeficit || febrileSeizureOrLethargy) {
    const nParts = [];
    if (duringSigns.includes('seizure_jerking')) nParts.push('เกร็งกระตุก/ตาเหลือก');
    if (duringSigns.includes('bite_incont')) nParts.push('กัดลิ้น/ปัสสาวะราดขณะวูบ');
    if (neuroDeficit) nParts.push('มีอาการทางระบบประสาทเฉพาะที่ ปวดศีรษะ/อาเจียนพุ่ง หรือสับสนหลังฟื้น');
    if (febrileSeizureOrLethargy) nParts.push('มีไข้ร่วมกับชักหรือซึมหลังฟื้น');
    flags.push({
      key: 'psyn_rf_neuro_seizure_stroke',
      textTh: `สงสัยภาวะชักหรือความผิดปกติทางสมองเฉียบพลัน: ${nParts.join(', ')}`,
      risk: 'แยก Status Epilepticus, CNS Infection หรือ Intracranial Lesion ต้องประเมิน Neuro Sign, Blood Sugar และตรวจเพิ่มเติมตามข้อบ่งชี้',
      triageLevel: 1
    });
  }

  // 6. Known CHD / Family History of SCD < 40y / Prior Epilepsy Prolonged LOC
  const epilepsyProlonged = patient.riskEpilepsy && (duringSigns.includes('seizure_jerking') || patient.locDuration === '1_to_5m' || patient.locDuration === 'gt_5m');
  if (patient.riskChd || patient.riskFamilyScd || epilepsyProlonged) {
    const kParts = [];
    if (patient.riskChd) kParts.push(`มีโรคหัวใจพิการแต่กำเนิด${patient.chdText ? ` (${patient.chdText})` : ''}`);
    if (patient.riskFamilyScd) kParts.push(`ครอบครัวเสียชีวิตกะทันหัน (< 40 ปี)/หัวใจเต้นผิดจังหวะ${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    if (epilepsyProlonged) kParts.push(`โรคลมชักเดิมร่วมกับชักหรือหมดสตินาน${patient.epilepsyText ? ` (${patient.epilepsyText})` : ''}`);
    flags.push({
      key: 'psyn_rf_structural_chd_family_scd',
      textTh: `มีความเสี่ยงโรคหัวใจพิการแต่กำเนิด พันธุกรรมหัวใจ หรือโรคลมชักเดิม: ${kParts.join(', ')}`,
      risk: 'ผู้ป่วยกลุ่มเสี่ยงสูงต่อ Arrhythmia หรือ Tet Spell ต้องทำ EKG 12-lead และพบแพทย์ประเมินอย่างใกล้ชิด',
      triageLevel: 1
    });
  }

  // 7. Poisoning / Adult Drug Ingestion / Gas Inhalation (All Ages < 15y) / Hypoglycemia / Substance
  const drugTox = Boolean(patient.riskDrugIngest || contexts.includes('near_med_chemical'));
  const gasTox = Boolean(patient.riskGasInhale);
  const hypoSymp = Boolean(patient.riskDm || (patient.fastingHypo && patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert'));
  const newMedSymp = Boolean(patient.riskNewMed && !isClearBenignVasovagal);
  const substanceRisk = Boolean(isGte10y && patient.riskSubstance);
  if (drugTox || gasTox || hypoSymp || newMedSymp || substanceRisk) {
    const tParts = [];
    if (drugTox) tParts.push(`สงสัยกินยาผู้ใหญ่/สารพิษในบ้าน${patient.drugIngestText ? ` (${patient.drugIngestText})` : ''}`);
    if (gasTox) tParts.push(`สงสัยสูดดมแก๊สในพื้นที่อับ${patient.gasInhaleText ? ` (${patient.gasInhaleText})` : ''}`);
    if (patient.riskDm) tParts.push(`โรคเบาหวานฉีดอินซูลิน (เสี่ยงน้ำตาลต่ำรุนแรง)${patient.dmText ? ` (${patient.dmText})` : ''}`);
    else if (hypoSymp) tParts.push('อดอาหารมานานร่วมกับเหงื่อออกตัวเย็นสั่นและซึม');
    if (newMedSymp) tParts.push(`ได้รับยาประจำตัวใหม่/ปรับขนาดยา${patient.newMedText ? ` (${patient.newMedText})` : ''}`);
    if (substanceRisk) tParts.push(`ใช้สารเสพติด/สูดดม/แอลกอฮอล์/บุหรี่ไฟฟ้า${patient.substanceText ? ` (${patient.substanceText})` : ''}`);
    flags.push({
      key: 'psyn_rf_toxin_co_hypoglycemia',
      textTh: `สงสัยพิษยา คาร์บอนมอนอกไซด์ น้ำตาลในเลือดต่ำ หรือสารเสพติด: ${tParts.join(', ')}`,
      risk: 'ต้องเจาะ DTX ข้างเตียงทันที, ประเมิน SpO2/Methemoglobin-CO, ตรวจ EKG (QRS/QTc) และจัดการสารพิษเฉพาะทาง',
      triageLevel: (drugTox || gasTox || patient.riskDm) ? 1 : 2
    });
  }

  // 8. OBGYN Ectopic Pregnancy / Heavy Bleeding or Severe Dehydration (Oliguria > 6-8h)
  const isFem = isPsynFemaleTitle(patient.gender === 'หญิง');
  const ectopicRisk = Boolean(isGte10y && isFem && patient.femPregnant && patient.femPelvicBleed);
  const menorrhagiaRisk = Boolean(isGte10y && isFem && patient.femMenorrhagia && (duringSigns.includes('pale') || (patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert')));
  const severeDehy = Boolean(patient.oliguria && (patient.giLoss || (patient.recoveryStatus && patient.recoveryStatus !== 'immediate_alert')));
  if (ectopicRisk || menorrhagiaRisk || severeDehy) {
    const oParts = [];
    if (ectopicRisk) oParts.push('หญิง ≥ 10 ปี ประจำเดือนขาดร่วมกับปวดท้องน้อย/เลือดออกช่องคลอด (สงสัย Ectopic Pregnancy)');
    if (menorrhagiaRisk) oParts.push('ประจำเดือนมามากผิดปกติร่วมกับตัวซีดมาก/อ่อนเพลีย');
    if (severeDehy) oParts.push('ไม่ปัสสาวะเลยเกิน 6–8 ชม. ร่วมกับขาดน้ำหรือซึม');
    flags.push({
      key: 'psyn_rf_obgyn_ectopic_severe_dehydration',
      textTh: `ภาวะฉุกเฉินทางสูตินรีเวชหรือขาดน้ำรุนแรง: ${oParts.join(', ')}`,
      risk: 'ต้องประเมิน Hemodynamic, เจาะ UPT, CBC, Electrolytes และให้สารน้ำ/ปรึกษาสูติฯ ทันทีหากสงสัยตั้งครรภ์นอกมดลูก',
      triageLevel: ectopicRisk ? 1 : 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP15 / C-AP20 / C-AP21) ---
function updatePediatricSyncopeOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricSyncopeRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = psynConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPsynAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PSYN_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PSYN_LABELS.ageStage[subStage] || 'เด็กอายุ < 15 ปี') : 'เด็กอายุ < 15 ปี';

  const unitTh = PSYN_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'นาที';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';
  const timeStr = patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || 'ไม่ได้ระบุ');

  const ctxList = (Array.isArray(patient.contexts) ? patient.contexts : []).map(v => PSYN_LABELS.context[v] || v);
  if (patient.ctxOtherText) ctxList.push(patient.ctxOtherText);
  const ctxStr = ctxList.length > 0 ? ctxList.join(', ') : 'ไม่ได้ระบุ';

  const prodDict = is1yTo5y ? PSYN_LABELS.prodromeToddler : PSYN_LABELS.prodromeOlder;
  const prodStr = isGt1y ? (prodDict[patient.prodrome] || 'ไม่ได้ระบุ') : '';

  const signList = (Array.isArray(patient.duringSigns) ? patient.duringSigns : []).map(v => PSYN_LABELS.duringSign[v] || v);
  if (patient.headTrauma) signList.push(`ล้มกระแทกศีรษะ/มีบาดแผล${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
  const signStr = signList.length > 0 ? signList.join(', ') : 'ไม่ได้ระบุ';

  const locDurStr = PSYN_LABELS.locDuration[patient.locDuration] || 'ไม่ได้ระบุ';
  const recDict = isLte1y ? PSYN_LABELS.recoveryYoung : PSYN_LABELS.recoveryOlder;
  const recStr = recDict[patient.recoveryStatus] || 'ไม่ได้ระบุ';

  const positives = [];
  const negatives = [];

  // Head trauma detail (C-AP15 explicit documentation)
  if (patient.headTrauma) {
    positives.push(`ล้มกระแทกศีรษะ / มีบาดแผล${patient.headTraumaText ? ` (ตำแหน่ง/ลักษณะ: ${patient.headTraumaText})` : ''}`);
  }

  // 2.1 Cardioneuro Associated Symptoms
  const anyCardioNeuro = Boolean(
    patient.dyspnea || patient.poorPerfusion || patient.palpitation ||
    (isLte1y && (patient.infantPoorFeed || patient.neuroInfantBulge || patient.neuroInfantFocal)) ||
    (is1yTo5y && (patient.chestpainYoung || patient.neuroYoungHead || patient.neuroYoungFocal || patient.neuroYoungConfuse)) ||
    (isGt5y && (patient.chestpainGt5y || patient.neuroOlderHead || patient.neuroOlderFocal || patient.neuroOlderAmnesia)) ||
    patient.psynCardioNeuroNone
  );
  if (anyCardioNeuro) {
    if (patient.dyspnea) positives.push('หายใจหอบเหนื่อย / เสียงวี๊ด');
    else negatives.push('ไม่มีหายใจหอบเหนื่อย');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.palpitation) positives.push(isLte5y ? 'หัวใจเต้นเร็วมาก (คลำอกรู้สึก)' : 'ใจสั่น / หัวใจเต้นเร็วมาก');
    else negatives.push('ไม่มีอาการใจสั่นหรือหัวใจเต้นเร็วผิดปกติ');

    if (isLte1y) {
      if (patient.infantPoorFeed) positives.push('ไม่ยอมดูดนม / กินนมได้น้อยลงมาก');
      else negatives.push('ไม่มีปัญหาไม่ยอมดูดนม');
      if (patient.neuroInfantBulge) positives.push('อาเจียนพุ่ง / กระหม่อมหน้าโป่งตึง / ร้องเสียงแหลม');
      if (patient.neuroInfantFocal) positives.push('แขนขาอ่อนแรงข้างเดียว / หน้าเบี้ยว / ตาลอยไม่มองตาม');
      else negatives.push('ไม่มีแขนขาอ่อนแรงหรือหน้าเบี้ยว');
    } else if (is1yTo5y) {
      if (patient.chestpainYoung) positives.push('เด็กชี้เจ็บหน้าอก / กุมหน้าอก');
      else negatives.push('ไม่ชี้เจ็บหน้าอกหรือกุมหน้าอก');
      if (patient.neuroYoungHead) positives.push('อาเจียนพุ่ง / จับศีรษะหรือบอกปวดหัว');
      if (patient.neuroYoungFocal) positives.push('แขนขาอ่อนแรง / หน้าเบี้ยว / เดินเซหรือพูดไม่ชัด');
      else negatives.push('ไม่มีแขนขาอ่อนแรงหรือพูดไม่ชัด');
      if (patient.neuroYoungConfuse) positives.push('ซึมสับสน / ไม่ตอบสนองต่อผู้ปกครองหลังฟื้น');
    } else {
      if (patient.chestpainGt5y) positives.push('เจ็บ / แน่นหน้าอก');
      else negatives.push('ไม่มีเจ็บแน่นหน้าอก');
      if (patient.neuroOlderHead) positives.push('ปวดศีรษะรุนแรง / อาเจียนพุ่ง');
      else negatives.push('ไม่มีปวดศีรษะรุนแรงหรืออาเจียนพุ่ง');
      if (patient.neuroOlderFocal) positives.push('แขนขาอ่อนแรง / หน้าเบี้ยว / พูดไม่ชัด / ตาพร่า');
      else negatives.push('ไม่มีอาการทางระบบประสาทเฉพาะที่');
      if (patient.neuroOlderAmnesia) positives.push('สับสน / จำเหตุการณ์ไม่ได้เป็นพักๆ หลังฟื้น');
    }
  }

  // 2.2 Fever, Dehydration & Metabolic
  const anyMetab = Boolean(
    patient.fever || patient.giLoss || patient.fastingHypo || patient.oliguria ||
    (isGt5y && (patient.airHunger || patient.carpopedalNumb)) ||
    patient.psynMetabNone
  );
  if (anyMetab) {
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

    if (patient.giLoss) positives.push('อาเจียน / ถ่ายเหลว / กินน้ำอาหารได้น้อย');
    else negatives.push('ไม่มีอาเจียนหรือถ่ายเหลวรุนแรง');
    if (patient.fastingHypo) positives.push('อดอาหารมานาน / เหงื่อออกตัวเย็นสั่น');
    if (patient.oliguria) positives.push('ปัสสาวะน้อยลงมาก / ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (isGt5y) {
      if (patient.airHunger) positives.push('หายใจไม่อิ่ม');
      if (patient.carpopedalNumb) positives.push('มือจีบหรือชาปลายมือปลายเท้า');
    }
  }

  // 3.1 Perinatal (<= 1y) & Specific Risk / Family History
  const anyRisk = Boolean(
    (isLte1y && (patient.periPreterm || patient.periNicu || patient.periPriorApnea)) ||
    patient.riskChd || patient.riskDm || patient.riskEpilepsy ||
    patient.riskPriorSyncope || patient.riskFamilyScd || patient.psynRiskNone
  );
  if (anyRisk) {
    if (isLte1y) {
      if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
      if (patient.periNicu) positives.push('เคยนอน ICU ทารกแรกเกิด');
      if (patient.periPriorApnea) positives.push('เคยมีอาการหยุดหายใจ / สำลักซ้ำมาก่อน');
    }
    if (patient.riskChd) positives.push(`มีโรคหัวใจพิการแต่กำเนิด${patient.chdText ? ` (${patient.chdText})` : ''}`);
    if (patient.riskDm) positives.push(`โรคเบาหวาน (ฉีดอินซูลิน)${patient.dmText ? ` (${patient.dmText})` : ''}`);
    if (patient.riskEpilepsy) positives.push(`โรคลมชักเดิม${patient.epilepsyText ? ` (${patient.epilepsyText})` : ''}`);
    if (patient.riskPriorSyncope) positives.push(`เคยเป็นลมวูบลักษณะเดียวกันมาก่อน${patient.priorSyncopeText ? ` (${patient.priorSyncopeText})` : ''}`);
    if (patient.riskFamilyScd) positives.push(`คนในครอบครัวเสียชีวิตกะทันหัน (< 40 ปี)/โรคหัวใจเต้นผิดจังหวะ${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    if (patient.psynRiskNone && !(isLte1y && (patient.periPreterm || patient.periNicu || patient.periPriorApnea)) && !patient.riskChd && !patient.riskDm && !patient.riskEpilepsy && !patient.riskPriorSyncope && !patient.riskFamilyScd) {
      negatives.push('ปฏิเสธโรคหัวใจแต่กำเนิด เบาหวาน โรคลมชัก และประวัติครอบครัวเสียชีวิตกะทันหัน');
    }
  }

  // 3.2 Meds, Toxin, Gas Inhalation & Shaken/Head Trauma
  const anyMed = Boolean(
    patient.riskDrugIngest || patient.riskGasInhale || patient.riskNewMed || patient.riskShakenHead ||
    (isGt5y && patient.riskSleepDiet) || (isGte10y && patient.riskSubstance) || patient.psynMedNone
  );
  if (anyMed) {
    if (patient.riskDrugIngest) positives.push(`สงสัยกินยาผู้ใหญ่/ยาเกินขนาด/สารพิษ${patient.drugIngestText ? ` (${patient.drugIngestText})` : ''}`);
    if (patient.riskGasInhale) positives.push(`สงสัยสูดดมแก๊ส (โดยเฉพาะในพื้นที่อับ)${patient.gasInhaleText ? ` (${patient.gasInhaleText})` : ''}`);
    if (patient.riskNewMed) positives.push(`ได้รับยาประจำตัวใหม่หรือปรับขนาดยา${patient.newMedText ? ` (${patient.newMedText})` : ''}`);
    if (patient.riskShakenHead) positives.push(`ถูกเขย่าตัว/ศีรษะกระแทกมาก่อน${patient.shakenHeadText ? ` (${patient.shakenHeadText})` : ''}`);
    if (isGt5y && patient.riskSleepDiet) positives.push('อดนอน / เครียดรุนแรง / ไดเอตอดอาหาร');
    if (isGte10y && patient.riskSubstance) positives.push(`ใช้สารเสพติด/สูดดม/แอลกอฮอล์/บุหรี่ไฟฟ้า${patient.substanceText ? ` (${patient.substanceText})` : ''}`);
    if (patient.psynMedNone && !patient.riskDrugIngest && !patient.riskGasInhale && !patient.riskNewMed && !patient.riskShakenHead && !(isGt5y && patient.riskSleepDiet) && !(isGte10y && patient.riskSubstance)) {
      negatives.push('ปฏิเสธการกินยาผู้ใหญ่ สูดดมแก๊สในพื้นที่อับ การใช้สารพิษ และประวัติถูกเขย่าตัวหรือศีรษะกระแทก');
    }
  }

  // 3.3 Female (female & >= 10y only)
  const isFem = isPsynFemaleTitle(patient.gender === 'หญิง');
  let femaleLine = '';
  if (isFem && isGte10y) {
    const fBits = [];
    if (patient.femPregnant) fBits.push('ประจำเดือนขาด / สงสัยตั้งครรภ์');
    if (patient.femPelvicBleed) fBits.push('ปวดท้องน้อยหรือเลือดออกช่องคลอดร่วมด้วย');
    if (patient.femMenorrhagia) fBits.push('ประจำเดือนมามากผิดปกติ');
    if (patient.lmpUnknown) fBits.push('LMP: จำไม่ได้ / ยังไม่มีประจำเดือน');
    else if (patient.lmpDate) fBits.push(`LMP: ${patient.lmpDate}`);
    femaleLine = fBits.length > 0 ? fBits.join(' | ') : 'ไม่ได้ระบุ';
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PSYN_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
หมดสติวูบ ในเด็กอายุ < 15 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เกิดขึ้นเมื่อ ${durationText} (เวลาเกิดเหตุล่าสุด: ${timeStr})

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• สถานการณ์และสถานที่ขณะเกิดอาการ: ${ctxStr}
• ลักษณะขณะวูบ / แน่นิ่ง: ${signStr}
• ระยะเวลาหมดสติ: ${locDurStr} | ระดับความรู้สึกตัวขณะนี้: ${recStr}${isGt1y ? `\n• อาการเตือนก่อนหมดสติ (Prodrome): ${prodStr}` : ''}${(isFem && isGte10y) ? `\n• ประวัติสตรี (≥ 10 ปี): ${femaleLine}` : ''}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการหมดสติวูบ/แน่นิ่ง เกิดขึ้นเมื่อ ${durationText} (เวลา ${timeStr}) สถานการณ์ขณะเกิดเหตุ: ${ctxStr} อาการขณะวูบ: ${signStr} หมดสตินาน ${locDurStr} ความรู้สึกตัวขณะนี้: ${recStr}${isGt1y ? ` อาการเตือนก่อนวูบ: ${prodStr}` : ''}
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
      chief_complaint: 'pediatric_syncope',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_syncope_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      event_time: patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || null),
      trigger_contexts: patient.contexts || [],
      prodrome: isGt1y ? (patient.prodrome || null) : null,
      during_signs: patient.duringSigns || [],
      head_trauma: Boolean(patient.headTrauma),
      head_trauma_detail: patient.headTraumaText || null,
      loc_duration: patient.locDuration || null,
      recovery_status: patient.recoveryStatus || null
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

// --- 3-Card Pediatric Syncope Form HTML (Uniform Typography + Zero Default Bias) ---
const PSYN_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="sparkles" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา สถานการณ์ขณะวูบ และลักษณะอาการ</h2>
      <p class="text-xs text-slate-500">เวลาที่เกิดเหตุ สถานที่/เหตุการณ์ขณะเริ่มวูบ อาการขณะวูบ และระดับความรู้สึกตัวหลังฟื้น</p>
    </div>
  </div>

  <div id="psynAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="psynAgeStageBadgeText">ชุดคำถาม: เด็กโต / วัยรุ่น (&gt; 5 – 15 ปี)</span>
  </div>

  <div class="space-y-5">
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์หมดสติวูบหรือแน่นิ่งไปครั้งนี้เกิดขึ้นมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="psynDurationVal" min="1" max="1000" placeholder="เช่น 20" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="psynDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
            <option value="minutes" selected>นาที</option>
            <option value="hours">ชั่วโมง</option>
            <option value="days">วัน</option>
            <option value="weeks">สัปดาห์</option>
            <option value="months">เดือน</option>
            <option value="years">ปี</option>
          </select>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end pt-1">
        <div>
          <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">เวลาที่เกิดเหตุล่าสุด (24 ชม.):</span>
          <input type="text" id="psynEventTime" data-universal-time="true" placeholder="เช่น 08:15" oninput="if(this.value.trim()){var c=document.getElementById('psynTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
        </div>
        <div>
          ${renderPsynOpt({ id: 'psynTimeUnknown', onchange: 'handlePsynTimeUnknown()', title: psynWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>
    </div>

    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 สถานการณ์และสถานที่ขณะเกิดอาการ (เลือกได้มากกว่า 1 ข้อ):</label>

      <div id="psynCtxInfantWrap" class="hidden">
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'psynContext', value: 'infant_feeding', title: psynWrap('ขณะดูดนม /', 'หลังดูดนมไม่นาน') },
          { name: 'psynContext', value: 'infant_sleep', title: psynWrap('ขณะหลับ / นอนนิ่งๆ') },
          { name: 'psynContext', value: 'infant_crying_bhs', title: psynWrap('หลังร้องไห้หนัก /', 'กลั้นหายใจ') }
        ])}
      </div>

      <div id="psynCtxToddlerWrap" class="hidden">
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'psynContext', value: 'toddler_crying_bhs', title: psynWrap('ร้องไห้ / โกรธ /', 'เจ็บตัว แล้วกลั้น', 'หายใจจนวูบ') },
          { name: 'psynContext', value: 'exertion_play', title: psynWrap('ขณะวิ่งเล่น / ออกแรง') },
          { name: 'psynContext', value: 'after_standing', title: psynWrap('หลังลุกยืน', 'หรือยืนนาน') },
          { name: 'psynContext', value: 'near_med_chemical', title: psynWrap('พบซึมล้มใกล้ขวดยา', '/ สารเคมีในบ้าน') }
        ])}
      </div>

      <div id="psynCtxOlderWrap">
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'psynContext', value: 'exertion_sport', title: psynWrap('ขณะออกกำลังกาย /', 'วิ่งเล่น / ว่ายน้ำ') },
          { name: 'psynContext', value: 'standing_heat', title: psynWrap('ขณะยืนนาน /', 'เข้าแถว / อากาศร้อน') },
          { name: 'psynContext', value: 'sitting_supine', title: psynWrap('ขณะนั่งเฉยๆ หรือ', 'นอนราบอยู่') },
          { name: 'psynContext', value: 'orthostatic_stand', title: psynWrap('หลังลุกขึ้นยืนเร็วๆ') },
          { name: 'psynContext', value: 'needle_blood_pain', title: psynWrap('หลังเห็นเลือด /', 'เจาะเลือด / เจ็บตัว') },
          { name: 'psynContext', value: 'startle_loud_noise', title: psynWrap('หลังตกใจสุดขีด /', 'เสียงดังกะทันหัน') }
        ])}
      </div>

      ${renderPsynGrid('grid-cols-1', [
        { id: 'psyn_ctx_other_chk', onchange: "handlePsynOtherChk('psyn_ctx_other_chk','psyn_ctx_other_wrap','psyn_ctx_other_text')", title: psynWrap('อื่นๆ', '(ระบุสถานที่', 'หรือเหตุการณ์)') }
      ])}
      <div id="psyn_ctx_other_wrap" class="hidden mt-2">
        <input type="text" id="psyn_ctx_other_text" placeholder="ระบุสถานที่หรือเหตุการณ์ขณะเกิดอาการวูบ..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="space-y-4">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 อาการก่อนวูบ อาการขณะวูบ ระยะเวลา และระดับสติหลังฟื้นตัว:</label>

      <div id="psynProdromeSection">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการเตือนก่อนหมดสติ:</span>
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'psynProdrome', value: 'present', labelSpanId: 'psynProdromePresentText', title: psynWrap('มีอาการเตือนก่อน', '(ตาลาย เหงื่อแตก', 'คลื่นไส้ หูอื้อ)') },
          { kind: 'radio', name: 'psynProdrome', value: 'absent', labelSpanId: 'psynProdromeAbsentText', title: psynWrap('ไม่มีอาการเตือน', '(วูบล้มลงกะทันหัน)') },
          { wrapId: 'psyn_card_prodrome_unable', kind: 'radio', name: 'psynProdrome', value: 'unknown_unable', labelSpanId: 'psynProdromeUnknownText', title: psynWrap('ไม่ทราบ / ไม่มี', 'คนเห็นตอนเริ่ม') }
        ])}
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการที่สังเกตเห็นขณะวูบ / แน่นิ่งไป (เลือกได้หลายข้อ):</span>
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'psynDuringSigns', value: 'pale', title: psynWrap('ตัวซีดมาก') },
          { name: 'psynDuringSigns', value: 'cyanosis', title: psynWrap('ปาก / หน้า /', 'ตัวเขียวคล้ำ') },
          { name: 'psynDuringSigns', value: 'atonic', title: psynWrap('ตัวอ่อนปวกเปียก') },
          { name: 'psynDuringSigns', value: 'seizure_jerking', title: psynWrap('เกร็งกระตุก /', 'ตาเหลือก') },
          { name: 'psynDuringSigns', value: 'bite_incont', title: psynWrap('กัดลิ้น /', 'ปัสสาวะราดขณะวูบ') },
          { name: 'psynDuringSigns', value: 'apnea_choking', title: psynWrap('หยุดหายใจเป็นช่วงๆ', '/ สำลัก') },
          { id: 'psyn_sign_head_trauma', onchange: "handlePsynOtherChk('psyn_sign_head_trauma','psynHeadTraumaWrap','psyn_head_trauma_text')", title: psynWrap('ล้มกระแทกศีรษะ /', 'มีบาดแผล') }
        ])}
        <div id="psynHeadTraumaWrap" class="hidden mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
          <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุตำแหน่งแผล อาการบวมช้ำ หรือลักษณะการกระแทก:</label>
          <input type="text" id="psyn_head_trauma_text" placeholder="เช่น หน้าผากกระแทกพื้นปูน มีแผลถลอกหรือหัวโน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาที่หมดสติ / แน่นิ่งไป:</span>
        ${renderPsynGrid('grid-cols-2 sm:grid-cols-4', [
          { kind: 'radio', name: 'psynLocDuration', value: 'lt_1m', title: psynWrap('ไม่เกิน 1 นาที') },
          { kind: 'radio', name: 'psynLocDuration', value: '1_to_5m', title: psynWrap('1 – 5 นาที') },
          { kind: 'radio', name: 'psynLocDuration', value: 'gt_5m', title: psynWrap('นานกว่า 5 นาที') },
          { kind: 'radio', name: 'psynLocDuration', value: 'unsure', title: psynWrap('ไม่แน่ใจ') }
        ])}
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระดับความรู้สึกตัวในขณะนี้:</span>
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'psynRecoveryStatus', value: 'immediate_alert', title: psynWrap('ฟื้นรู้ตัวดีทันที', 'ตอบสนองปกติ') },
          { kind: 'radio', name: 'psynRecoveryStatus', value: 'fatigued_drowsy', labelSpanId: 'psynRecFatiguedText', title: psynWrap('ฟื้นแล้วแต่ยัง', 'อ่อนเพลีย / มึนงง') },
          { kind: 'radio', name: 'psynRecoveryStatus', value: 'unresponsive', title: psynWrap('ยังปลุกไม่ตื่นดี /', 'ซึมมากผิดปกติ') }
        ])}
      </div>
    </div>
  </div>
</div>`;

const PSYN_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมก่อนและหลังเหตุการณ์</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับผู้ป่วยในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 ระบบหัวใจ การหายใจ และระบบประสาท -->
  <div class="py-4 border-b border-slate-100">
    ${renderPsynSysHeader('activity', 'text-rose-600', '2.1 ระบบหัวใจ การหายใจ และระบบประสาท', 'psyn_sx_cardioneuro_none', "handlePsynGroupNone('psyn_sx_cardioneuro_none',['psyn_sx_dyspnea','psyn_sx_poor_perfusion','psyn_sx_palpitation','psyn_sx_infant_poor_feed','psyn_sx_neuro_infant_bulge','psyn_sx_neuro_infant_focal','psyn_sx_chestpain_young','psyn_sx_neuro_young_head','psyn_sx_neuro_young_focal','psyn_sx_neuro_young_confuse','psyn_sx_chestpain_gt5y','psyn_sx_neuro_older_head','psyn_sx_neuro_older_focal','psyn_sx_neuro_older_amnesia'])")}
    ${renderPsynGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'psyn_sx_dyspnea', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_dyspnea')", title: psynWrap('หายใจหอบเหนื่อย /', 'เสียงวี๊ด') },
      { id: 'psyn_sx_poor_perfusion', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_poor_perfusion')", title: psynWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'psyn_sx_palpitation', labelSpanId: 'psynSxPalpText', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_palpitation')", title: psynWrap('ใจสั่น /', 'หัวใจเต้นเร็วมาก') },
      { wrapId: 'psyn_card_infant_poor_feed', id: 'psyn_sx_infant_poor_feed', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_infant_poor_feed')", title: psynWrap('ไม่ยอมดูดนม /', 'กินนมได้น้อยลงมาก') },
      { wrapId: 'psyn_card_neuro_infant_bulge', id: 'psyn_sx_neuro_infant_bulge', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_infant_bulge')", title: psynWrap('อาเจียนพุ่ง /', 'กระหม่อมโป่งตึง /', 'ร้องเสียงแหลม') },
      { wrapId: 'psyn_card_neuro_infant_focal', id: 'psyn_sx_neuro_infant_focal', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_infant_focal')", title: psynWrap('แขนขาอ่อนแรง /', 'หน้าเบี้ยว / ตาลอย', 'ไม่มองตาม') },
      { wrapId: 'psyn_card_chestpain_young', id: 'psyn_sx_chestpain_young', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_chestpain_young')", title: psynWrap('เด็กชี้เจ็บหน้าอก /', 'กุมหน้าอก') },
      { wrapId: 'psyn_card_neuro_young_head', id: 'psyn_sx_neuro_young_head', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_young_head')", title: psynWrap('อาเจียนพุ่ง /', 'จับศีรษะบอกปวดหัว') },
      { wrapId: 'psyn_card_neuro_young_focal', id: 'psyn_sx_neuro_young_focal', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_young_focal')", title: psynWrap('แขนขาอ่อนแรง /', 'หน้าเบี้ยว / เดินเซ', 'หรือพูดไม่ชัด') },
      { wrapId: 'psyn_card_neuro_young_confuse', id: 'psyn_sx_neuro_young_confuse', hidden: true, onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_young_confuse')", title: psynWrap('ซึมสับสน /', 'ไม่ตอบสนองหลังฟื้น') },
      { wrapId: 'psyn_card_chestpain_gt5y', id: 'psyn_sx_chestpain_gt5y', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_chestpain_gt5y')", title: psynWrap('เจ็บ / แน่นหน้าอก') },
      { wrapId: 'psyn_card_neuro_older_head', id: 'psyn_sx_neuro_older_head', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_older_head')", title: psynWrap('ปวดศีรษะรุนแรง /', 'อาเจียนพุ่ง') },
      { wrapId: 'psyn_card_neuro_older_focal', id: 'psyn_sx_neuro_older_focal', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_older_focal')", title: psynWrap('แขนขาอ่อนแรง /', 'หน้าเบี้ยว / ตาพร่า', '/ พูดไม่ชัด') },
      { wrapId: 'psyn_card_neuro_older_amnesia', id: 'psyn_sx_neuro_older_amnesia', onchange: "handlePsynItemToggle('psyn_sx_cardioneuro_none','psyn_sx_neuro_older_amnesia')", title: psynWrap('สับสน / จำเหตุการณ์', 'ไม่ได้เป็นพักๆ') }
    ])}
  </div>

  <!-- 2.2 ไข้ ภาวะขาดน้ำ การกิน และระบบเมแทบอลิก -->
  <div class="pt-4">
    ${renderPsynSysHeader('thermometer', 'text-amber-600', '2.2 ไข้ ภาวะขาดน้ำ การกิน และระบบเมแทบอลิก', 'psyn_sx_metab_none', "handlePsynGroupNone('psyn_sx_metab_none',['psyn_sx_fever','psyn_sx_gi_loss','psyn_sx_fasting_hypo','psyn_sx_oliguria','psyn_sx_air_hunger','psyn_sx_carpopedal'],[{wrap:'psynFeverBranch',clearInputs:['psynFeverTemp','psynFeverDays','psyn_antipyretic_text'],clearChecks:['psynFeverTempNotMeasured','psyn_fever_care_none','psyn_fever_sponging','psyn_fever_antipyretic']},{wrap:'psynAntipyreticWrap'}])")}
    ${renderPsynGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'psyn_sx_fever', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_fever','psynFeverBranch',{inputs:['psynFeverTemp','psynFeverDays','psyn_antipyretic_text'],checks:['psynFeverTempNotMeasured','psyn_fever_care_none','psyn_fever_sponging','psyn_fever_antipyretic'],wraps:['psynAntipyreticWrap']})", title: psynWrap('มีไข้ / ตัวร้อน') },
      { id: 'psyn_sx_gi_loss', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_gi_loss')", title: psynWrap('อาเจียน / ถ่ายเหลว', '/ กินน้ำอาหารน้อย') },
      { id: 'psyn_sx_fasting_hypo', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_fasting_hypo')", title: psynWrap('อดอาหารมานาน /', 'เหงื่อออกตัวเย็นสั่น') },
      { id: 'psyn_sx_oliguria', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_oliguria')", title: psynWrap('ปัสสาวะน้อยลงมาก /', 'ไม่ปัสสาวะเกิน', '6–8 ชม.') },
      { wrapId: 'psyn_card_air_hunger', id: 'psyn_sx_air_hunger', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_air_hunger')", title: psynWrap('หายใจไม่อิ่ม') },
      { wrapId: 'psyn_card_carpopedal', id: 'psyn_sx_carpopedal', onchange: "handlePsynItemToggle('psyn_sx_metab_none','psyn_sx_carpopedal')", title: psynWrap('มือจีบหรือชา', 'ปลายมือปลายเท้า') }
    ])}

    <div id="psynFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="psynFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 38.5" oninput="if(this.value.trim()){var c=document.getElementById('psynFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPsynOpt({ id: 'psynFeverTempNotMeasured', onchange: 'handlePsynTempNotMeasured()', title: psynWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">มีไข้มากี่วันแล้ว (วัน):</span>
          <input type="number" id="psynFeverDays" min="1" max="60" placeholder="เช่น 1" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPsynSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'psyn_fever_care_none', "handlePsynGroupNone('psyn_fever_care_none',['psyn_fever_sponging','psyn_fever_antipyretic'],[{wrap:'psynAntipyreticWrap',clearInputs:['psyn_antipyretic_text']}])", psynWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPsynGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'psyn_fever_sponging', onchange: "handlePsynItemToggle('psyn_fever_care_none','psyn_fever_sponging')", title: psynWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'psyn_fever_antipyretic', onchange: "handlePsynItemToggle('psyn_fever_care_none','psyn_fever_antipyretic','psynAntipyreticWrap',{inputs:['psyn_antipyretic_text']})", title: psynWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="psynAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="psyn_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 07:00 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>
</div>`;

const PSYN_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติเสี่ยง ยา/สารพิษ ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติแรกคลอด โรคประจำตัวและครอบครัว ประวัติยา/สารพิษ และรายละเอียดเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ประวัติแรกคลอดและประวัติเฉพาะทางที่เกี่ยวข้อง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPsynSysHeader('shield-alert', 'text-indigo-600', '3.1 ประวัติแรกคลอดและประวัติเฉพาะทางที่เกี่ยวข้อง', 'psyn_sx_risk_none', "handlePsynGroupNone('psyn_sx_risk_none',['psyn_peri_preterm','psyn_peri_nicu','psyn_peri_prior_apnea','psyn_risk_chd','psyn_risk_dm','psyn_risk_epilepsy','psyn_risk_prior_syncope','psyn_risk_family_scd'],[{wrap:'psynChdWrap',clearInputs:['psyn_chd_text']},{wrap:'psynDmWrap',clearInputs:['psyn_dm_text']},{wrap:'psynEpilepsyWrap',clearInputs:['psyn_epilepsy_text']},{wrap:'psynPriorSyncopeWrap',clearInputs:['psyn_prior_syncope_text']},{wrap:'psynFamilyScdWrap',clearInputs:['psyn_family_scd_text']}])", psynWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}

    <div id="psynInfantPeriWrap" class="hidden">
      ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'psyn_peri_preterm', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_peri_preterm')", title: psynWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)') },
        { id: 'psyn_peri_nicu', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_peri_nicu')", title: psynWrap('เคยนอน ICU', 'ทารกแรกเกิด') },
        { id: 'psyn_peri_prior_apnea', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_peri_prior_apnea')", title: psynWrap('เคยมีหยุดหายใจ /', 'สำลักซ้ำมาก่อน') }
      ])}
    </div>

    ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'psyn_risk_chd', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_risk_chd','psynChdWrap',{inputs:['psyn_chd_text']})", title: psynWrap('มีโรคหัวใจพิการ', 'แต่กำเนิด') },
      { id: 'psyn_risk_dm', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_risk_dm','psynDmWrap',{inputs:['psyn_dm_text']})", title: psynWrap('โรคเบาหวาน', '(ฉีดอินซูลิน)') },
      { id: 'psyn_risk_epilepsy', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_risk_epilepsy','psynEpilepsyWrap',{inputs:['psyn_epilepsy_text']})", title: psynWrap('โรคลมชักเดิม') },
      { id: 'psyn_risk_prior_syncope', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_risk_prior_syncope','psynPriorSyncopeWrap',{inputs:['psyn_prior_syncope_text']})", title: psynWrap('เคยเป็นลมวูบ', 'ลักษณะเดียวกันมาก่อน') },
      { id: 'psyn_risk_family_scd', onchange: "handlePsynItemToggle('psyn_sx_risk_none','psyn_risk_family_scd','psynFamilyScdWrap',{inputs:['psyn_family_scd_text']})", title: psynWrap('คนในครอบครัว', 'เสียชีวิตกะทันหัน', '(< 40 ปี) /', 'หัวใจเต้นผิดจังหวะ') }
    ])}

    <div id="psynChdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคหัวใจพิการแต่กำเนิดหรือการรักษาเดิม:</label>
      <input type="text" id="psyn_chd_text" placeholder="เช่น Tetralogy of Fallot เคยผ่าตัดปิดรูรั่ว..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynDmWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดเบาหวานและเวลาฉีดอินซูลินล่าสุด:</label>
      <input type="text" id="psyn_dm_text" placeholder="เช่น เบาหวานชนิดที่ 1 ฉีดอินซูลินตอนเช้าแล้วไม่ค่อยกินข้าว..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynEpilepsyWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุยากันชักที่ใช้และการคุมอาการ:</label>
      <input type="text" id="psyn_epilepsy_text" placeholder="เช่น กินยากันชักสม่ำเสมอ หรือขาดยา 2 วัน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynPriorSyncopeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุจำนวนครั้งและช่วงเวลาที่เคยเป็นมาก่อน:</label>
      <input type="text" id="psyn_prior_syncope_text" placeholder="เช่น เป็น 3 ครั้งใน 2 เดือนที่ผ่านมา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynFamilyScdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุความสัมพันธ์และอายุที่เสียชีวิตหรือโรคหัวใจในครอบครัว:</label>
      <input type="text" id="psyn_family_scd_text" placeholder="เช่น คุณลุงเสียชีวิตกะทันหันขณะนอนหลับอายุ 32 ปี..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ยา สารพิษ และอุบัติเหตุที่เกี่ยวข้อง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPsynSysHeader('pill', 'text-sky-600', '3.2 ยา สารพิษ และอุบัติเหตุที่เกี่ยวข้อง', 'psyn_sx_med_none', "handlePsynGroupNone('psyn_sx_med_none',['psyn_risk_drug_ingest','psyn_risk_gas_inhale','psyn_risk_new_med','psyn_risk_shaken_head','psyn_risk_sleep_diet','psyn_risk_substance'],[{wrap:'psynDrugIngestWrap',clearInputs:['psyn_drug_ingest_text']},{wrap:'psynGasInhaleWrap',clearInputs:['psyn_gas_inhale_text']},{wrap:'psynNewMedWrap',clearInputs:['psyn_new_med_text']},{wrap:'psynShakenHeadWrap',clearInputs:['psyn_shaken_head_text']},{wrap:'psynSubstanceWrap',clearInputs:['psyn_substance_text']}])", psynWrap('ไม่มีประวัติเหล่านี้'))}
    ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'psyn_risk_drug_ingest', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_drug_ingest','psynDrugIngestWrap',{inputs:['psyn_drug_ingest_text']})", title: psynWrap('สงสัยกินยาผู้ใหญ่ /', 'ยาเกินขนาด / สารพิษ') },
      { id: 'psyn_risk_gas_inhale', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_gas_inhale','psynGasInhaleWrap',{inputs:['psyn_gas_inhale_text']})", title: psynWrap('สงสัยสูดดมแก๊ส'), desc: 'โดยเฉพาะในพื้นที่อับ' },
      { id: 'psyn_risk_new_med', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_new_med','psynNewMedWrap',{inputs:['psyn_new_med_text']})", title: psynWrap('ได้รับยาประจำตัว', 'ใหม่หรือปรับขนาดยา') },
      { id: 'psyn_risk_shaken_head', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_shaken_head','psynShakenHeadWrap',{inputs:['psyn_shaken_head_text']})", title: psynWrap('มีประวัติถูกเขย่าตัว', '/ ศีรษะกระแทกมาก่อน') },
      { wrapId: 'psyn_card_sleep_diet', id: 'psyn_risk_sleep_diet', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_sleep_diet')", title: psynWrap('อดนอน / เครียดรุนแรง', '/ ไดเอตอดอาหาร') },
      { wrapId: 'psyn_card_substance', id: 'psyn_risk_substance', onchange: "handlePsynItemToggle('psyn_sx_med_none','psyn_risk_substance','psynSubstanceWrap',{inputs:['psyn_substance_text']})", title: psynWrap('ใช้สารเสพติด /', 'สูดดม / แอลกอฮอล์', '/ บุหรี่ไฟฟ้า') }
    ])}
    <div id="psynDrugIngestWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาผู้ใหญ่ สารเคมี หรือปริมาณที่สงสัย:</label>
      <input type="text" id="psyn_drug_ingest_text" placeholder="เช่น พบซึมล้มข้างขวดยาลดความดันผู้ใหญ่ เม็ดยาหายไป 2 เม็ด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynGasInhaleWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสถานที่ ลักษณะพื้นที่อับ หรือแหล่งกำเนิดแก๊ส/ควัน:</label>
      <input type="text" id="psyn_gas_inhale_text" placeholder="เช่น ห้องน้ำปิดทึบ เครื่องทำน้ำอุ่นแก๊ส ในรถติดเครื่องยนต์..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynNewMedWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาใหม่หรือขนาดยาที่เพิ่งปรับ:</label>
      <input type="text" id="psyn_new_med_text" placeholder="ระบุชื่อยาและวันที่เริ่มใช้..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynShakenHeadWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเวลา ลักษณะเหตุการณ์ และอาการหลังกระแทก:</label>
      <input type="text" id="psyn_shaken_head_text" placeholder="เช่น ตกเตียงหรือศีรษะกระแทกเมื่อวาน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psynSubstanceWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดสารและเวลาที่ใช้ล่าสุด:</label>
      <input type="text" id="psyn_substance_text" placeholder="เช่น บุหรี่ไฟฟ้า กัญชา น้ำกระท่อม แอลกอฮอล์..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 ประวัติสตรี (เฉพาะเพศหญิง >= 10 ปี — C-AP13) -->
  <div id="psynFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="calendar" class="w-4 h-4 text-pink-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.3 ประวัติสตรี (เฉพาะเพศหญิงอายุ ≥ 10 ปี)</h3>
    </div>
    ${renderPsynGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'psyn_fem_pregnant', title: psynWrap('ประจำเดือนขาด /', 'สงสัยตั้งครรภ์') },
      { id: 'psyn_fem_pelvic_bleed', title: psynWrap('ปวดท้องน้อยหรือ', 'เลือดออกช่องคลอด') },
      { id: 'psyn_fem_menorrhagia', title: psynWrap('ประจำเดือนมามาก', 'ผิดปกติ') }
    ])}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">วันที่ประจำเดือนมาครั้งสุดท้าย (LMP):</span>
        <input type="text" id="psynLmpDate" data-universal-date="true" placeholder="dd/mm/yyyy" oninput="if(this.value.trim()){var c=document.getElementById('psynLmpUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPsynOpt({ id: 'psynLmpUnknown', onchange: 'handlePsynLmpUnknown()', title: psynWrap('จำไม่ได้ / ยังไม่มี', 'ประจำเดือน'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.4 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองหรือผู้ป่วยต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="psyn_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PSYN_FORM_HTML = `
<div id="pediatricSyncopeQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_syncope">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>ให้เด็กนอนราบในท่าที่สบาย คลายเสื้อผ้าให้หลวม ดูแลให้หายใจได้สะดวก และห้ามรีบลุกเดินทันที</strong> หากยังไม่ฟื้นดีให้จัดนอนตะแคงและรีบแจ้งเจ้าหน้าที่</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> ยังปลุกไม่ตื่นหรือซึมมาก, หยุดหายใจเป็นช่วงๆ, ปากหรือตัวเขียวคล้ำ, ชักเกร็ง, เจ็บแน่นหน้าอก/ใจสั่นรัว, ศีรษะกระแทกจนอาเจียนหรือซึมลง, หรือสงสัยกินยาผู้ใหญ่/สารพิษ</p>
      </div>
    </div>
  </div>
  ${PSYN_CARD1_HTML}
  ${PSYN_CARD2_HTML}
  ${PSYN_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_syncope',
  recordCc: 'pediatric_syncope',
  titleTh: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
  titleEn: 'Pediatric Syncope (< 15 yrs)',
  icon: 'sparkles',
  sectionDomId: 'pediatricSyncopeQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="sparkles" class="w-3.5 h-3.5 mr-1 text-indigo-600"></i> CC: หมดสติวูบ ในเด็กอายุ < 15 ปี',
  dateFields: ['psynLmpDate'],
  timeFields: ['psynEventTime'],
  branchIds: [
    'psynCtxInfantWrap', 'psynCtxToddlerWrap', 'psynCtxOlderWrap',
    'psyn_ctx_other_wrap', 'psynProdromeSection', 'psynHeadTraumaWrap',
    'psynFeverBranch', 'psynAntipyreticWrap', 'psynInfantPeriWrap',
    'psynChdWrap', 'psynDmWrap', 'psynEpilepsyWrap', 'psynPriorSyncopeWrap', 'psynFamilyScdWrap',
    'psynDrugIngestWrap', 'psynGasInhaleWrap', 'psynNewMedWrap', 'psynShakenHeadWrap', 'psynSubstanceWrap',
    'psynFemaleSection'
  ],
  inputIdsToClear: [
    'psynDurationVal', 'psynEventTime', 'psyn_ctx_other_text', 'psyn_head_trauma_text',
    'psynFeverTemp', 'psynFeverDays', 'psyn_antipyretic_text',
    'psyn_chd_text', 'psyn_dm_text', 'psyn_epilepsy_text', 'psyn_prior_syncope_text', 'psyn_family_scd_text',
    'psyn_drug_ingest_text', 'psyn_gas_inhale_text', 'psyn_new_med_text', 'psyn_shaken_head_text', 'psyn_substance_text',
    'psynLmpDate', 'psyn_other_free'
  ],
  formHtml: PSYN_FORM_HTML,

  algorithm: {
    id: 'pediatric_syncope',
    schemaCode: 'pediatric_syncope',
    titleTh: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
    titleEn: 'Pediatric Syncope (< 15 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Unrecovered/prolonged LOC > 5m, high-risk infant BRUE <= 1y, exertional/supine/loud-startle/no-prodrome cardiac syncope, chest pain/palpitation/dyspnea, seizure/neuro deficit, known CHD/family SCD < 40y, poisoning/CO inhalation/insulin hypoglycemia, ectopic pregnancy' },
      { level: 2, criteria: 'Recurrent unexplained syncope, fasting hypoglycemia/sleep-deprivation risk, menorrhagia with pallor, oliguria > 6-8h with GI fluid loss' },
      { level: 4, criteria: 'Classic vasovagal syncope (standing heat/blood trigger + prodrome + < 1 min LOC + immediate full recovery, 0 Red Flags)' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPsynAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPsynFemaleSection(isPsynFemaleTitle(arg), getCurrentPsynAgeMonths());
  },

  onSelectForm() {
    applyPsynAgeAdaptiveUi(getCurrentPsynAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? psynConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    const effM = m !== null ? m : getCurrentPsynAgeMonths();
    applyPsynAgeAdaptiveUi(effM);
    if (patient) syncPsynFemaleSection(isPsynFemaleTitle(patient.gender === 'หญิง'), effM);
  },

  resetForm() {
    ['psynProdrome', 'psynLocDuration', 'psynRecoveryStatus'].forEach(n => setPsynRadioVal(n, ''));
    ['psynContext', 'psynDuringSigns'].forEach(n => setPsynCheckboxGroup(n, []));
    [
      'psynTimeUnknown', 'psyn_ctx_other_chk', 'psyn_sign_head_trauma',
      'psyn_sx_cardioneuro_none', 'psyn_sx_dyspnea', 'psyn_sx_poor_perfusion', 'psyn_sx_palpitation',
      'psyn_sx_infant_poor_feed', 'psyn_sx_neuro_infant_bulge', 'psyn_sx_neuro_infant_focal',
      'psyn_sx_chestpain_young', 'psyn_sx_neuro_young_head', 'psyn_sx_neuro_young_focal', 'psyn_sx_neuro_young_confuse',
      'psyn_sx_chestpain_gt5y', 'psyn_sx_neuro_older_head', 'psyn_sx_neuro_older_focal', 'psyn_sx_neuro_older_amnesia',
      'psyn_sx_metab_none', 'psyn_sx_fever', 'psynFeverTempNotMeasured', 'psyn_fever_care_none',
      'psyn_fever_sponging', 'psyn_fever_antipyretic', 'psyn_sx_gi_loss', 'psyn_sx_fasting_hypo',
      'psyn_sx_oliguria', 'psyn_sx_air_hunger', 'psyn_sx_carpopedal',
      'psyn_sx_risk_none', 'psyn_peri_preterm', 'psyn_peri_nicu', 'psyn_peri_prior_apnea',
      'psyn_risk_chd', 'psyn_risk_dm', 'psyn_risk_epilepsy', 'psyn_risk_prior_syncope', 'psyn_risk_family_scd',
      'psyn_sx_med_none', 'psyn_risk_drug_ingest', 'psyn_risk_gas_inhale', 'psyn_risk_new_med',
      'psyn_risk_shaken_head', 'psyn_risk_sleep_diet', 'psyn_risk_substance',
      'psyn_fem_pregnant', 'psyn_fem_pelvic_bleed', 'psyn_fem_menorrhagia', 'psynLmpUnknown'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePsynBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('psynDurationUnit');
    if (durUnit) durUnit.value = 'minutes';
    applyPsynAgeAdaptiveUi(null);
    syncPsynFemaleSection(false, null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = psynConvertAgeToMonths(ageVal, ageUnit);
    const { stage, isLte1y, is1yTo5y, isLte5y, isGt1y, isGt5y, isGte10y } = getPsynAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();
    const posInt = id => {
      const n = parseInt(val(id), 10);
      return (!isNaN(n) && n > 0) ? n : null;
    };

    const rawDur = parseFloat(val('psynDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('psynDurationUnit')?.value || 'minutes';
    const timeUnknown = chk('psynTimeUnknown');

    const fever = chk('psyn_sx_fever');
    const feverTempNotMeasured = fever && chk('psynFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('psyn_fever_antipyretic');

    const headTrauma = chk('psyn_sign_head_trauma');
    const riskChd = chk('psyn_risk_chd');
    const riskDm = chk('psyn_risk_dm');
    const riskEpilepsy = chk('psyn_risk_epilepsy');
    const riskPriorSyncope = chk('psyn_risk_prior_syncope');
    const riskFamilyScd = chk('psyn_risk_family_scd');

    const riskDrugIngest = chk('psyn_risk_drug_ingest');
    const riskGasInhale = chk('psyn_risk_gas_inhale');
    const riskNewMed = chk('psyn_risk_new_med');
    const riskShakenHead = chk('psyn_risk_shaken_head');
    const riskSubstance = isGte10y && chk('psyn_risk_substance');

    const isFem = isPsynFemaleTitle(ctx.gender === 'หญิง') && isGte10y;
    const lmpUnknown = isFem && chk('psynLmpUnknown');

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
      chief_complaint: 'pediatric_syncope',
      chief_complaint_title: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      timeUnknown,
      eventTime: timeUnknown ? '' : val('psynEventTime'),
      contexts: getPsynCheckedVals('psynContext').filter(v => (PSYN_ALLOWED_CONTEXTS[stage] || []).includes(v)),
      ctxOtherText: chk('psyn_ctx_other_chk') ? val('psyn_ctx_other_text') : '',
      prodrome: isGt1y ? (getPsynRadioVal('psynProdrome') || '') : '',
      duringSigns: getPsynCheckedVals('psynDuringSigns'),
      headTrauma,
      headTraumaText: headTrauma ? val('psyn_head_trauma_text') : '',
      locDuration: getPsynRadioVal('psynLocDuration') || '',
      recoveryStatus: getPsynRadioVal('psynRecoveryStatus') || '',
      psynCardioNeuroNone: chk('psyn_sx_cardioneuro_none'),
      dyspnea: chk('psyn_sx_dyspnea'),
      poorPerfusion: chk('psyn_sx_poor_perfusion'),
      palpitation: chk('psyn_sx_palpitation'),
      infantPoorFeed: isLte1y && chk('psyn_sx_infant_poor_feed'),
      neuroInfantBulge: isLte1y && chk('psyn_sx_neuro_infant_bulge'),
      neuroInfantFocal: isLte1y && chk('psyn_sx_neuro_infant_focal'),
      chestpainYoung: is1yTo5y && chk('psyn_sx_chestpain_young'),
      neuroYoungHead: is1yTo5y && chk('psyn_sx_neuro_young_head'),
      neuroYoungFocal: is1yTo5y && chk('psyn_sx_neuro_young_focal'),
      neuroYoungConfuse: is1yTo5y && chk('psyn_sx_neuro_young_confuse'),
      chestpainGt5y: isGt5y && chk('psyn_sx_chestpain_gt5y'),
      neuroOlderHead: isGt5y && chk('psyn_sx_neuro_older_head'),
      neuroOlderFocal: isGt5y && chk('psyn_sx_neuro_older_focal'),
      neuroOlderAmnesia: isGt5y && chk('psyn_sx_neuro_older_amnesia'),
      psynMetabNone: chk('psyn_sx_metab_none'),
      fever,
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('psynFeverTemp') : '',
      feverDays: fever ? posInt('psynFeverDays') : null,
      feverCareNone: fever && chk('psyn_fever_care_none'),
      feverSponging: fever && chk('psyn_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('psyn_antipyretic_text') : '',
      giLoss: chk('psyn_sx_gi_loss'),
      fastingHypo: chk('psyn_sx_fasting_hypo'),
      oliguria: chk('psyn_sx_oliguria'),
      airHunger: isGt5y && chk('psyn_sx_air_hunger'),
      carpopedalNumb: isGt5y && chk('psyn_sx_carpopedal'),
      psynRiskNone: chk('psyn_sx_risk_none'),
      periPreterm: isLte1y && chk('psyn_peri_preterm'),
      periNicu: isLte1y && chk('psyn_peri_nicu'),
      periPriorApnea: isLte1y && chk('psyn_peri_prior_apnea'),
      riskChd,
      chdText: riskChd ? val('psyn_chd_text') : '',
      riskDm,
      dmText: riskDm ? val('psyn_dm_text') : '',
      riskEpilepsy,
      epilepsyText: riskEpilepsy ? val('psyn_epilepsy_text') : '',
      riskPriorSyncope,
      priorSyncopeText: riskPriorSyncope ? val('psyn_prior_syncope_text') : '',
      riskFamilyScd,
      familyScdText: riskFamilyScd ? val('psyn_family_scd_text') : '',
      psynMedNone: chk('psyn_sx_med_none'),
      riskDrugIngest,
      drugIngestText: riskDrugIngest ? val('psyn_drug_ingest_text') : '',
      riskGasInhale,
      gasInhaleText: riskGasInhale ? val('psyn_gas_inhale_text') : '',
      riskNewMed,
      newMedText: riskNewMed ? val('psyn_new_med_text') : '',
      riskShakenHead,
      shakenHeadText: riskShakenHead ? val('psyn_shaken_head_text') : '',
      riskSleepDiet: isGt5y && chk('psyn_risk_sleep_diet'),
      riskSubstance,
      substanceText: riskSubstance ? val('psyn_substance_text') : '',
      femPregnant: isFem && chk('psyn_fem_pregnant'),
      femPelvicBleed: isFem && chk('psyn_fem_pelvic_bleed'),
      femMenorrhagia: isFem && chk('psyn_fem_menorrhagia'),
      lmpUnknown,
      lmpDate: (isFem && !lmpUnknown) ? val('psynLmpDate') : '',
      otherSymptomsFree: val('psyn_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricSyncopeOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = psynConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    const { stage, isLte1y, is1yTo5y, isGt1y, isGt5y, isGte10y } = getPsynAgeFlags(ageMonths);
    applyPsynAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePsynBranch(wrapId, Boolean(v));
    };

    setElVal('psynDurationVal', patient.durationVal ?? '');
    setElVal('psynDurationUnit', patient.durationUnit || 'minutes');
    setElChk('psynTimeUnknown', patient.timeUnknown);
    setElVal('psynEventTime', patient.timeUnknown ? '' : (patient.eventTime || ''));

    const allowed = PSYN_ALLOWED_CONTEXTS[stage] || [];
    setPsynCheckboxGroup('psynContext', (Array.isArray(patient.contexts) ? patient.contexts : []).filter(v => allowed.includes(v)));
    setElChk('psyn_ctx_other_chk', Boolean(patient.ctxOtherText), 'psyn_ctx_other_wrap');
    setElVal('psyn_ctx_other_text', patient.ctxOtherText || '');

    if (isGt1y) setPsynRadioVal('psynProdrome', patient.prodrome);
    setPsynCheckboxGroup('psynDuringSigns', patient.duringSigns);
    setElChk('psyn_sign_head_trauma', patient.headTrauma, 'psynHeadTraumaWrap');
    setElVal('psyn_head_trauma_text', patient.headTraumaText || '');
    setPsynRadioVal('psynLocDuration', patient.locDuration);
    setPsynRadioVal('psynRecoveryStatus', patient.recoveryStatus);

    [
      ['psyn_sx_cardioneuro_none', patient.psynCardioNeuroNone], ['psyn_sx_dyspnea', patient.dyspnea],
      ['psyn_sx_poor_perfusion', patient.poorPerfusion], ['psyn_sx_palpitation', patient.palpitation],
      ['psyn_sx_metab_none', patient.psynMetabNone], ['psyn_sx_gi_loss', patient.giLoss],
      ['psyn_sx_fasting_hypo', patient.fastingHypo], ['psyn_sx_oliguria', patient.oliguria],
      ['psyn_sx_risk_none', patient.psynRiskNone], ['psyn_sx_med_none', patient.psynMedNone],
      ['psyn_risk_sleep_diet', patient.riskSleepDiet]
    ].forEach(([id, v]) => setElChk(id, v));

    if (isLte1y) {
      setElChk('psyn_sx_infant_poor_feed', patient.infantPoorFeed);
      setElChk('psyn_sx_neuro_infant_bulge', patient.neuroInfantBulge);
      setElChk('psyn_sx_neuro_infant_focal', patient.neuroInfantFocal);
      setElChk('psyn_peri_preterm', patient.periPreterm);
      setElChk('psyn_peri_nicu', patient.periNicu);
      setElChk('psyn_peri_prior_apnea', patient.periPriorApnea);
    } else if (is1yTo5y) {
      setElChk('psyn_sx_chestpain_young', patient.chestpainYoung);
      setElChk('psyn_sx_neuro_young_head', patient.neuroYoungHead);
      setElChk('psyn_sx_neuro_young_focal', patient.neuroYoungFocal);
      setElChk('psyn_sx_neuro_young_confuse', patient.neuroYoungConfuse);
    } else {
      setElChk('psyn_sx_chestpain_gt5y', patient.chestpainGt5y);
      setElChk('psyn_sx_neuro_older_head', patient.neuroOlderHead);
      setElChk('psyn_sx_neuro_older_focal', patient.neuroOlderFocal);
      setElChk('psyn_sx_neuro_older_amnesia', patient.neuroOlderAmnesia);
      setElChk('psyn_sx_air_hunger', patient.airHunger);
      setElChk('psyn_sx_carpopedal', patient.carpopedalNumb);
    }

    setElChk('psyn_sx_fever', patient.fever, 'psynFeverBranch');
    if (patient.fever) {
      setElChk('psynFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('psynFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElVal('psynFeverDays', patient.feverDays ?? '');
      setElChk('psyn_fever_care_none', patient.feverCareNone);
      setElChk('psyn_fever_sponging', patient.feverSponging);
      setElChk('psyn_fever_antipyretic', patient.feverAntipyretic, 'psynAntipyreticWrap');
      setElVal('psyn_antipyretic_text', patient.antipyreticText || '');
    }

    setElChk('psyn_risk_chd', patient.riskChd, 'psynChdWrap');
    setElVal('psyn_chd_text', patient.chdText || '');
    setElChk('psyn_risk_dm', patient.riskDm, 'psynDmWrap');
    setElVal('psyn_dm_text', patient.dmText || '');
    setElChk('psyn_risk_epilepsy', patient.riskEpilepsy, 'psynEpilepsyWrap');
    setElVal('psyn_epilepsy_text', patient.epilepsyText || '');
    setElChk('psyn_risk_prior_syncope', patient.riskPriorSyncope, 'psynPriorSyncopeWrap');
    setElVal('psyn_prior_syncope_text', patient.priorSyncopeText || '');
    setElChk('psyn_risk_family_scd', patient.riskFamilyScd, 'psynFamilyScdWrap');
    setElVal('psyn_family_scd_text', patient.familyScdText || '');

    setElChk('psyn_risk_drug_ingest', patient.riskDrugIngest, 'psynDrugIngestWrap');
    setElVal('psyn_drug_ingest_text', patient.drugIngestText || '');
    setElChk('psyn_risk_gas_inhale', patient.riskGasInhale, 'psynGasInhaleWrap');
    setElVal('psyn_gas_inhale_text', patient.gasInhaleText || '');
    setElChk('psyn_risk_new_med', patient.riskNewMed, 'psynNewMedWrap');
    setElVal('psyn_new_med_text', patient.newMedText || '');
    setElChk('psyn_risk_shaken_head', patient.riskShakenHead, 'psynShakenHeadWrap');
    setElVal('psyn_shaken_head_text', patient.shakenHeadText || '');

    if (isGte10y) {
      setElChk('psyn_risk_substance', patient.riskSubstance, 'psynSubstanceWrap');
      setElVal('psyn_substance_text', patient.substanceText || '');
    }

    const showFem = isPsynFemaleTitle(patient.gender === 'หญิง') && isGte10y;
    syncPsynFemaleSection(isPsynFemaleTitle(patient.gender === 'หญิง'), ageMonths);
    if (showFem) {
      setElChk('psyn_fem_pregnant', patient.femPregnant);
      setElChk('psyn_fem_pelvic_bleed', patient.femPelvicBleed);
      setElChk('psyn_fem_menorrhagia', patient.femMenorrhagia);
      setElChk('psynLmpUnknown', patient.lmpUnknown);
      setElVal('psynLmpDate', patient.lmpUnknown ? '' : (patient.lmpDate || ''));
    }

    setElVal('psyn_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricSyncopeRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricSyncopeRedFlags,
  updateOutputs: updatePediatricSyncopeOutputs,

  seedPatients: [
    {
      id: 'case-psyn-01',
      queue_number: 'P1-091',
      hn: '6799101',
      name: 'ด.ช.ต้นบุญ ศรีสวัสดิ์',
      age: 5,
      ageUnit: 'months',
      weightKg: 6.4,
      gender: 'ชาย',
      chief_complaint: 'pediatric_syncope',
      chief_complaint_title: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T12:00:00.000Z',
      durationVal: 45,
      durationUnit: 'minutes',
      eventTime: '11:15',
      contexts: ['infant_feeding'],
      duringSigns: ['apnea_choking', 'cyanosis', 'atonic'],
      locDuration: '1_to_5m',
      recoveryStatus: 'fatigued_drowsy',
      psynCardioNeuroNone: false,
      infantPoorFeed: true,
      psynMetabNone: true,
      psynRiskNone: false,
      periPreterm: true,
      periNicu: true,
      psynMedNone: true,
      otherSymptomsFree: 'ดูดนมแล้วสำลักหยุดหายใจเป็นช่วง ปากเขียว ตัวอ่อนปวกเปียก คลอดก่อนกำหนด 33 สัปดาห์ เคยนอน NICU',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-psyn-02',
      queue_number: 'P2-092',
      hn: '6799102',
      name: 'ด.ญ.อัญชัน รัตนกุล',
      age: 3,
      ageUnit: 'years',
      weightKg: 13.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_syncope',
      chief_complaint_title: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T12:15:00.000Z',
      durationVal: 30,
      durationUnit: 'minutes',
      eventTime: '11:45',
      contexts: ['near_med_chemical'],
      prodrome: 'unknown_unable',
      duringSigns: ['pale', 'atonic'],
      locDuration: '1_to_5m',
      recoveryStatus: 'unresponsive',
      psynCardioNeuroNone: false,
      poorPerfusion: true,
      psynMetabNone: true,
      psynRiskNone: true,
      psynMedNone: false,
      riskDrugIngest: true,
      drugIngestText: 'พบซึมล้มข้างขวดยาลดความดันผู้ใหญ่ของยาย เม็ดยาหายไป 3 เม็ด',
      otherSymptomsFree: 'พบล้มซึมใกล้ขวดยาลดความดันในบ้าน ยังปลุกไม่ตื่นดี ปลายมือเท้าเย็นซีด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-psyn-03',
      queue_number: 'P3-093',
      hn: '6799103',
      name: 'ด.ช.ภคิน ชัยมงคล',
      age: 13,
      ageUnit: 'years',
      weightKg: 48.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_syncope',
      chief_complaint_title: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T12:30:00.000Z',
      durationVal: 25,
      durationUnit: 'minutes',
      eventTime: '12:05',
      contexts: ['exertion_sport'],
      prodrome: 'absent',
      duringSigns: ['pale'],
      headTrauma: true,
      headTraumaText: 'หน้าผากกระแทกพื้นสนาม มีแผลถลอกและบวมโน',
      locDuration: '1_to_5m',
      recoveryStatus: 'fatigued_drowsy',
      psynCardioNeuroNone: false,
      palpitation: true,
      psynMetabNone: true,
      psynRiskNone: false,
      riskFamilyScd: true,
      familyScdText: 'คุณลุงเสียชีวิตกะทันหันอายุ 32 ปี',
      psynMedNone: true,
      otherSymptomsFree: 'วิ่งแข่งกีฬาอยู่ดีๆ ก็ล้มวูบลงทันทีโดยไม่มีอาการเตือน หน้าผากกระแทกพื้น มีใจสั่นร่วมด้วย',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-psyn-04',
      queue_number: 'P4-094',
      hn: '6799104',
      name: 'ด.ญ.ณัฐธิดา ปิยะกุล',
      age: 12,
      ageUnit: 'years',
      weightKg: 39.0,
      gender: 'หญิง',
      chief_complaint: 'pediatric_syncope',
      chief_complaint_title: 'หมดสติวูบ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T12:45:00.000Z',
      durationVal: 40,
      durationUnit: 'minutes',
      timeUnknown: true,
      contexts: ['standing_heat'],
      prodrome: 'present',
      duringSigns: ['pale'],
      locDuration: 'lt_1m',
      recoveryStatus: 'immediate_alert',
      psynCardioNeuroNone: true,
      psynMetabNone: true,
      psynRiskNone: true,
      psynMedNone: true,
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
