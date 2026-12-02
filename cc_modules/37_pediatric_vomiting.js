// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 37_pediatric_vomiting.js
// อาการนำ: คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี (Pediatric Vomiting < 12 yrs)
// อิงหลักการซักประวัติจาก 11_vomiting.js + มาตรฐาน 3 ช่วงอายุเด็ก (<= 3m, >3m-3y, >3-12y)
// + กฎรวมขอบบน (min, max] + Uniform Typography Scaling + Zero Default Bias
// =========================================================================

const PV_INFANT_MAX_MONTHS = 3;
const PV_TODDLER_MAX_MONTHS = 36;
const PV_FEMALE_MIN_MONTHS = 120;

const PV_LABELS = {
  ageStage: {
    lt_3m: 'ทารกเล็ก (≤ 3 เดือน)',
    '3m_to_3y': 'เด็กเล็ก (> 3 เดือน – ≤ 3 ปี)',
    '3y_to_12y': 'เด็กโต (> 3 – 12 ปี)'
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
  vomitFreq: {
    nausea_only: 'คลื่นไส้อย่างเดียว ยังไม่อาเจียน',
    '1_to_2': '1–2 ครั้ง',
    '3_to_5': '3–5 ครั้ง',
    gt_6: '6 ครั้งขึ้นไป / อาเจียนตลอด'
  },
  vomitPattern: {
    nausea_first: 'มีคลื่นไส้หรือขย้อนนำก่อนอาเจียน',
    projectile: 'อาเจียนพุ่งแรงทันที แทบไม่คลื่นไส้นำ'
  },
  vomitTiming: {
    postprandial_immediate: 'ทันทีหลังกินนม/อาหาร',
    postprandial_1_3h: 'หลังกินไปแล้ว 1–3 ชม.',
    morning_waking: 'ช่วงเช้าหลังตื่นนอน',
    constant_fasting: 'อาเจียนตลอด แม้ไม่ได้กิน'
  },
  vomitChar: {
    milk_food: 'นมหรือเศษอาหาร',
    clear_fluid: 'น้ำใส/น้ำลาย/ฟอง',
    bilious_green: 'สีเขียวเข้ม/เหลืองปนเขียว',
    blood_red: 'ปนเลือดสด',
    coffee_ground: 'สีดำคล้ายกากกาแฟ',
    feculent: 'กลิ่นเหม็นคล้ายอุจจาระ'
  },
  infantFeeding: {
    normal: 'ดูดนมได้ปกติ',
    hungry_after_vomit: 'อาเจียนพุ่งแล้วร้องหิวอยากดูดนมต่อ',
    decreased: 'ดูดนมลดลงมากกว่าครึ่ง',
    refusing: 'ไม่ยอมดูดนม/อาเจียนออกหมด'
  },
  infantUrine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง'
  },
  infantDehy: {
    dry_no_tears: 'ปากแห้งมาก/ร้องไม่มีน้ำตา',
    lethargic_floppy: 'ซึมลง/ปลุกตื่นยาก/ตัวอ่อน',
    bulging_fontanelle: 'กระหม่อมหน้าโป่งตึง',
    high_pitched_cry: 'ร้องเสียงแหลมปลอบไม่หยุด'
  },
  toddlerFeeding: {
    normal: 'กินดื่มได้ใกล้เคียงปกติ',
    decreased: 'กินลดลง แต่ยังจิบน้ำ/เกลือแร่ได้',
    refusing: 'กินดื่มไม่ได้เลย อาเจียนออกหมด'
  },
  toddlerUrine: {
    normal: 'ปัสสาวะ/ผ้าอ้อมปกติ',
    decreased: 'ปัสสาวะน้อยลง/สีเข้มมาก',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง'
  },
  toddlerDehy: {
    dry_mouth_thirst: 'ปากแห้งมาก/กระหายน้ำจัด',
    no_tears_sunken: 'ร้องไห้ไม่มีน้ำตา/ตาโหล',
    legs_up_lethargic: 'ร้องไห้งอขาเป็นพักๆ สลับซึม',
    lethargic: 'ซึมลงมาก/ปลุกตื่นยาก'
  },
  olderFeeding: {
    normal: 'กินดื่มได้ใกล้เคียงปกติ',
    decreased: 'กินลดลง แต่ยังจิบน้ำ/เกลือแร่ได้',
    refusing: 'ดื่มไม่ได้เลย อาเจียนออกหมด'
  },
  olderUrine: {
    normal: 'ปัสสาวะปกติ',
    decreased: 'ปัสสาวะน้อยลง/สีเข้มมาก',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง'
  },
  olderDehy: {
    dry_mouth_thirst: 'ปากแห้งมาก/กระหายน้ำจัด',
    sunken_no_tears: 'ตาโหล/ร้องไม่มีน้ำตา',
    postural_dizzy: 'ลุกยืนแล้วหน้ามืด/อ่อนเพลียมาก',
    lethargic_confused: 'ซึมลงมาก/สับสน'
  },
  abdYoungLoc: {
    diffuse: 'ทั่วทั้งท้อง',
    periumbilical: 'รอบสะดือ',
    rlq: 'ท้องน้อยขวา',
    cannot_localize: 'ยังบอกตำแหน่งไม่ได้'
  },
  abdOlderLoc: {
    epigastrium: 'ใต้ลิ้นปี่',
    periumbilical: 'รอบสะดือ',
    rlq: 'ท้องน้อยขวา',
    llq: 'ท้องน้อยซ้าย',
    ruq: 'ชายโครงขวา',
    diffuse: 'ทั่วทั้งท้อง'
  },
  abdOlderChar: {
    rlq_migration: 'ปวดย้ายลงท้องน้อยขวา',
    jarring_pain: 'เดินหรือขยับแล้วเจ็บสะท้าน',
    colicky: 'ปวดบิดเป็นพักๆ',
    constant_severe: 'ปวดรุนแรงตลอดเวลา'
  },
  diarrheaStool: {
    watery: 'เหลวเป็นน้ำ',
    loose_mushy: 'เละๆ',
    bloody_mucus: 'มีมูกเลือดปน',
    melena_tarry: 'สีดำเหนียว'
  },
  obstipationType: {
    no_stool_no_gas: 'ไม่ถ่ายอุจจาระและไม่ผายลมเลย',
    constipation_with_gas: 'ท้องผูกหลายวัน แต่ยังผายลมได้'
  },
  dkaDetail: {
    polydipsia: 'หิวน้ำบ่อย/กระหายน้ำมาก',
    polyuria: 'ปัสสาวะบ่อย/ฉี่มากขึ้น',
    weight_loss: 'น้ำหนักลดลงชัดเจน'
  },
  foodSub: {
    co_eaters: 'มีคนร่วมทานป่วยเหมือนกัน',
    stale_raw: 'อาหารค้างคืน/ของดิบ',
    natural_toxin: 'พืชหรือสัตว์มีพิษ เช่น เห็ดป่า'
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
function pvConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePvAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '3y_to_12y';
  if (ageMonths <= PV_INFANT_MAX_MONTHS) return 'lt_3m';
  if (ageMonths <= PV_TODDLER_MAX_MONTHS) return '3m_to_3y';
  return '3y_to_12y';
}

function getPvAgeFlags(ageMonths) {
  const stage = resolvePvAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte3m = valid && ageMonths <= PV_INFANT_MAX_MONTHS;
  const isGt3m = !valid || ageMonths > PV_INFANT_MAX_MONTHS;
  const isGt3mTo3y = valid && ageMonths > PV_INFANT_MAX_MONTHS && ageMonths <= PV_TODDLER_MAX_MONTHS;
  const isLte3y = valid && ageMonths <= PV_TODDLER_MAX_MONTHS;
  const isGt3y = !valid || ageMonths > PV_TODDLER_MAX_MONTHS;
  return { stage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y };
}

function getCurrentPvAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return pvConvertAgeToMonths(val, unit);
}

function isPvFemaleTitle(arg) {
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
function togglePvBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPvRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPvRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPvCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPvCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPvChk(id, wrapId, textIds = [], names = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePvBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPvCheckboxGroup(n, []));
}

function handlePvOtherChk(chkId, wrapId, textId, clearNoneId = '') {
  const active = Boolean(document.getElementById(chkId)?.checked);
  if (active && clearNoneId) {
    const n = document.getElementById(clearNoneId);
    if (n) n.checked = false;
  }
  togglePvBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePvGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePvBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPvCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPvRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePvGroupChoice(noneId, groupName) {
  if (getPvCheckedVals(groupName).length > 0) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function handlePvItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePvBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPvCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPvRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePvBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePvNpoTimeUnknown() {
  const unk = Boolean(document.getElementById('pvNpoTimeUnknown')?.checked);
  const tEl = document.getElementById('pvNpoLastTime');
  if (unk && tEl) tEl.value = '';
}

function handlePvPregnancyChange(val) {
  const v = val || getPvRadioVal('pvPregnancyStatus');
  const showWeeks = v === 'pregnant';
  togglePvBranch('pvPregnancyWeeksWrap', showWeeks);
  if (!showWeeks) {
    const wEl = document.getElementById('pvPregnancyWeeks');
    if (wEl) wEl.value = '';
  }
}

function syncPvFemaleSection(explicitFemale, explicitAgeMonths) {
  if (typeof document === 'undefined') return;
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPvFemaleTitle();
  const ageMonths = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPvAgeMonths();
  const ageAllowsFemale = ageMonths === null || ageMonths === undefined || isNaN(ageMonths) || ageMonths >= PV_FEMALE_MIN_MONTHS;
  const show = isFem && ageAllowsFemale;
  togglePvBranch('pvFemaleSection', show);
  if (!show) {
    setPvRadioVal('pvPregnancyStatus', '');
    togglePvBranch('pvPregnancyWeeksWrap', false);
    const wEl = document.getElementById('pvPregnancyWeeks');
    if (wEl) wEl.value = '';
    const lmpEl = document.getElementById('pvLmpDate');
    if (lmpEl) lmpEl.value = '';
  }
}

// --- 3-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPvAgeAdaptiveUi(ageMonths) {
  const { stage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPvAgeFlags(ageMonths);

  const badgeText = document.getElementById('pvAgeStageBadgeText');
  const stageDescMap = {
    lt_3m: 'ชุดคำถาม: ทารกเล็ก (≤ 3 เดือน)',
    '3m_to_3y': 'ชุดคำถาม: เด็กเล็ก (> 3 เดือน – ≤ 3 ปี)',
    '3y_to_12y': 'ชุดคำถาม: เด็กโต (> 3 – 12 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['3y_to_12y'];

  // 1.3 Intake, Urine & Dehydration
  togglePvBranch('pvInfantWrap', isLte3m);
  togglePvBranch('pvToddlerWrap', isGt3mTo3y);
  togglePvBranch('pvOlderWrap', isGt3y);
  if (!isLte3m) {
    ['pvInfantFeeding', 'pvInfantUrine'].forEach(n => setPvRadioVal(n, ''));
    clearPvChk('pv_infant_dehy_none', null, [], ['pvInfantDehy']);
  }
  if (!isGt3mTo3y) {
    ['pvToddlerFeeding', 'pvToddlerUrine'].forEach(n => setPvRadioVal(n, ''));
    clearPvChk('pv_toddler_dehy_none', null, [], ['pvToddlerDehy']);
  }
  if (!isGt3y) {
    ['pvOlderFeeding', 'pvOlderUrine'].forEach(n => setPvRadioVal(n, ''));
    clearPvChk('pv_older_dehy_none', null, [], ['pvOlderDehy']);
  }

  // 2.1 Umbilical (<= 3m) & Abdpain Sub-Branch (<= 3y vs > 3y)
  togglePvBranch('pv_card_umbilical', isLte3m);
  if (!isLte3m) clearPvChk('pv_sx_umbilical');

  togglePvBranch('pvAbdYoungWrap', isLte3y);
  togglePvBranch('pvAbdOlderWrap', isGt3y);
  if (!isLte3y) {
    setPvCheckboxGroup('pvAbdYoungLoc', []);
    clearPvChk('pv_abd_young_other_chk', 'pv_abd_young_other_wrap', ['pv_abd_young_other_text']);
  }
  if (!isGt3y) {
    setPvCheckboxGroup('pvAbdOlderLoc', []);
    clearPvChk('pv_abd_older_other_chk', 'pv_abd_older_other_wrap', ['pv_abd_older_other_text']);
    setPvCheckboxGroup('pvAbdOlderChar', []);
  }

  // 2.2 Petechiae (> 3m) & Neuro Headache/StiffNeck/VisionAtaxia (> 3y)
  togglePvBranch('pv_card_petechiae', isGt3m);
  if (!isGt3m) clearPvChk('pv_sx_petechiae');
  ['pv_card_headache', 'pv_card_stiff_neck', 'pv_card_vision_ataxia'].forEach(w => togglePvBranch(w, isGt3y));
  if (!isGt3y) {
    ['pv_sx_headache', 'pv_sx_stiff_neck', 'pv_sx_vision_ataxia'].forEach(id => clearPvChk(id));
  }

  // 2.3 Infant Weight Loss (<= 3m), GU (<= 3y vs > 3y), DKA (> 3m + Sub-Branch)
  togglePvBranch('pv_card_weight_loss_infant', isLte3m);
  if (!isLte3m) clearPvChk('pv_sx_weight_loss_infant');

  togglePvBranch('pvGuYoungWrap', isLte3y);
  togglePvBranch('pvGuOlderWrap', isGt3y);
  if (!isLte3y) ['pv_sx_gu_foul', 'pv_sx_gu_turbid'].forEach(id => clearPvChk(id));
  if (!isGt3y) ['pv_sx_gu_dysuria', 'pv_sx_gu_flank'].forEach(id => clearPvChk(id));

  togglePvBranch('pv_card_dka', isGt3m);
  if (!isGt3m) {
    clearPvChk('pv_sx_dka', 'pvDkaSubBranch', ['pv_dka_other_text'], ['pvDkaDetails']);
    clearPvChk('pv_dka_other_chk', 'pv_dka_other_wrap', ['pv_dka_other_text']);
  }

  // 3.1 Perinatal Section (<= 3m only)
  togglePvBranch('pvPerinatalSection', isLte3m);
  if (!isLte3m) {
    ['pv_peri_none', 'pv_peri_preterm', 'pv_peri_nicu'].forEach(id => clearPvChk(id));
    clearPvChk('pv_peri_gi_surg', 'pvPeriGiSurgWrap', ['pv_peri_gi_surg_text']);
    clearPvChk('pv_peri_comp', 'pvPeriCompWrap', ['pv_peri_comp_text']);
  }

  syncPvFemaleSection(undefined, ageMonths);
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function pvWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPvOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}" ` : '';
  const nameAttr = opt.name ? `name="${opt.name}" ` : '';
  const valAttr = opt.value ? `value="${opt.value}" ` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}" ` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}" ` : '';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const spanCls = opt.spanCls ? ` ${opt.spanCls}` : (opt.colSpanFull ? ' col-span-2 sm:col-span-4' : '');
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const alignCls = opt.desc ? 'items-start' : 'items-center';
  const topCls = opt.desc ? 'mt-0.5 ' : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPvGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPvOpt).join('\n')}</div>`;
}

function renderPvSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = pvWrap('ไม่มีอาการในหมวดนี้')) {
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

// --- Red Flag Evaluator (Pediatric Vomiting < 12 yrs — 8 Clinical Groups) ---
function evaluatePediatricVomitingRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = pvConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte3m, isGt3mTo3y, isGt3y } = getPvAgeFlags(ageMonths);
  const vomitChars = Array.isArray(patient.vomitChars) ? patient.vomitChars : [];
  const vomitTimings = Array.isArray(patient.vomitTimings) ? patient.vomitTimings : [];
  const dehySigns = Array.isArray(patient.dehySigns) ? patient.dehySigns : [];
  const diarrheaStools = Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : [];
  const abdYoungLocs = Array.isArray(patient.abdYoungLocs) ? patient.abdYoungLocs : [];
  const abdOlderLocs = Array.isArray(patient.abdOlderLocs) ? patient.abdOlderLocs : [];
  const abdOlderChars = Array.isArray(patient.abdOlderChars) ? patient.abdOlderChars : [];
  const foodSubs = Array.isArray(patient.foodSubs) ? patient.foodSubs : [];

  // 1. Bilious Vomiting / Feculent / Malrotation Volvulus / Bowel Obstruction
  const hasBilious = vomitChars.includes('bilious_green');
  const hasFeculent = vomitChars.includes('feculent');
  const hasObstipation = Boolean(patient.constipation && patient.obstipationType === 'no_stool_no_gas');
  if (hasBilious || hasFeculent || patient.abdDistension || hasObstipation) {
    const parts = [];
    if (hasBilious) parts.push('อาเจียนสีเขียวเข้ม/เหลืองปนเขียว (Bilious)');
    if (hasFeculent) parts.push('อาเจียนกลิ่นเหม็นคล้ายอุจจาระ');
    if (patient.abdDistension) parts.push('ท้องอืดตึง/แน่นท้องมาก');
    if (hasObstipation) parts.push('ไม่ถ่ายอุจจาระและไม่ผายลมเลย');
    flags.push({
      key: 'pv_rf_bilious_obstruction_volvulus',
      textTh: `สงสัยลำไส้บิดขั้วหรือลำไส้อุดตัน: ${parts.join(', ')}`,
      risk: 'เสี่ยง Malrotation with Midgut Volvulus หรือ Bowel Obstruction ต้องงดน้ำ/อาหาร (NPO) ให้สารน้ำทางหลอดเลือดดำ และปรึกษาศัลยแพทย์ทันที',
      triageLevel: 1
    });
  }

  // 2. Pyloric Stenosis (Infant <= 3m projectile post-feed + hungry after vomit / weight loss)
  const isProjectile = patient.vomitPattern === 'projectile';
  const hungryAfter = isLte3m && patient.feedingStatus === 'hungry_after_vomit';
  const infantPyloric = isLte3m && (
    hungryAfter ||
    (isProjectile && (patient.weightLossInfant || vomitTimings.includes('postprandial_immediate')))
  );
  if (infantPyloric) {
    const pParts = [];
    if (isProjectile) pParts.push('อาเจียนพุ่งแรงทันที');
    if (hungryAfter) pParts.push('พุ่งแล้วร้องหิวอยากดูดนมต่อ');
    if (patient.weightLossInfant) pParts.push('น้ำหนักไม่ขึ้น/ตัวผอมลงชัดเจน');
    flags.push({
      key: 'pv_rf_pyloric_stenosis',
      textTh: `สงสัยภาวะกระเพาะอาหารส่วนปลายตีบ (Pyloric Stenosis): ${pParts.join(', ')}`,
      risk: 'ทารกอาเจียนพุ่งเรื้อรังเสี่ยง Hypochloremic Hypokalemic Metabolic Alkalosis และขาดน้ำรุนแรง ต้อง NPO ตรวจอิเล็กโทรไลต์และอัลตราซาวด์',
      triageLevel: 2
    });
  }

  // 3. Increased ICP / Head Trauma / Meningitis
  const bulgingFont = isLte3m && dehySigns.includes('bulging_fontanelle');
  const morningProjectile = isProjectile && vomitTimings.includes('morning_waking');
  const hasNeuroSx = Boolean(patient.seizure || bulgingFont || (isGt3y && (patient.severeHeadache || patient.stiffNeck || patient.visionAtaxia)));
  if (patient.riskHeadTrauma || hasNeuroSx || morningProjectile) {
    const nParts = [];
    if (patient.riskHeadTrauma) nParts.push(`ประวัติศีรษะกระแทก/ตกจากที่สูง${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (bulgingFont) nParts.push('กระหม่อมหน้าโป่งตึง');
    if (patient.seizure) nParts.push('ชัก/เกร็งกระตุก');
    if (isGt3y && patient.severeHeadache) nParts.push('ปวดศีรษะรุนแรง');
    if (isGt3y && patient.stiffNeck) nParts.push('คอแข็งก้มคอไม่ได้');
    if (isGt3y && patient.visionAtaxia) nParts.push('เห็นภาพซ้อน/ตามัว/เดินเซ');
    if (morningProjectile) nParts.push('อาเจียนพุ่งแรงช่วงเช้าโดยไม่คลื่นไส้นำ');
    flags.push({
      key: 'pv_rf_icp_cns_head_trauma',
      textTh: `สงสัยความดันในกะโหลกศีรษะสูง บาดเจ็บศีรษะ หรือเยื่อหุ้มสมองอักเสบ: ${nParts.join(', ')}`,
      risk: 'เสี่ยง Intracranial Hemorrhage, Raised ICP หรือ CNS Infection ต้องประเมิน GCS/Pupils ดูแลทางเดินหายใจ และพิจารณา CT Brain ทันที',
      triageLevel: 1
    });
  }

  // 4. GI Bleeding / Intussusception
  const hasUpperGiBleed = vomitChars.includes('blood_red') || vomitChars.includes('coffee_ground');
  const hasLowerGiBleed = Boolean(patient.diarrhea && (diarrheaStools.includes('bloody_mucus') || diarrheaStools.includes('melena_tarry')));
  const hasIntussusceptionCry = isGt3mTo3y && dehySigns.includes('legs_up_lethargic');
  if (hasUpperGiBleed || hasLowerGiBleed || hasIntussusceptionCry) {
    const gParts = [];
    if (vomitChars.includes('blood_red')) gParts.push('อาเจียนปนเลือดสด');
    if (vomitChars.includes('coffee_ground')) gParts.push('อาเจียนสีดำคล้ายกากกาแฟ');
    if (hasLowerGiBleed) gParts.push('ถ่ายเป็นมูกเลือด/สีดำเหนียว');
    if (hasIntussusceptionCry) gParts.push('ร้องไห้งอขาเป็นพักๆ สลับซึม');
    flags.push({
      key: 'pv_rf_gi_bleed_intussusception',
      textTh: `สงสัยเลือดออกทางเดินอาหารหรือลำไส้กลืนกัน: ${gParts.join(', ')}`,
      risk: 'เสี่ยง Upper GI Bleeding หรือ Intussusception ในเด็ก ต้อง NPO เปิดหลอดเลือดดำ และเตรียมอัลตราซาวด์/ปรึกษาศัลยแพทย์เร่งด่วน',
      triageLevel: 1
    });
  }

  // 5. Severe Dehydration / Shock / Sepsis / Infant <= 3m Fever or Omphalitis
  const hasLethargyDehy = dehySigns.some(d => ['lethargic_floppy', 'high_pitched_cry', 'lethargic', 'lethargic_confused'].includes(d));
  const oralIntolerant = patient.feedingStatus === 'refusing';
  const anuria = patient.urineStatus === 'anuria';
  const hasOtherDehySigns = dehySigns.some(d => ['dry_no_tears', 'dry_mouth_thirst', 'no_tears_sunken', 'sunken_no_tears', 'postural_dizzy'].includes(d));
  const infantSepsis = isLte3m && (patient.fever || patient.umbilicalRed);
  if (patient.poorPerfusion || hasLethargyDehy || anuria || (oralIntolerant && (hasOtherDehySigns || patient.vomitFreq === 'gt_6')) || infantSepsis) {
    const sParts = [];
    if (patient.poorPerfusion) sParts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (hasLethargyDehy) sParts.push('ซึมลงมาก/ปลุกตื่นยาก/ร้องเสียงแหลม');
    if (anuria) sParts.push('ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (oralIntolerant) sParts.push('กินดื่มไม่ได้เลย อาเจียนออกหมด');
    if (infantSepsis) sParts.push('ทารก ≤ 3 เดือนมีไข้หรือสะดือบวมแดง');
    flags.push({
      key: 'pv_rf_severe_dehydration_shock',
      textTh: `ภาวะขาดน้ำรุนแรง ช็อก หรือสงสัยติดเชื้อรุนแรงในเด็ก: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Hypovolemic/Septic Shock และ Hypoglycemia ต้องเจาะ DTX ทันที เปิดเส้นเลือดให้สารน้ำและประเมินติดเชื้อในทารกอย่างเร่งด่วน',
      triageLevel: 1
    });
  }

  // 6. Surgical Abdomen / Appendicitis / Incarcerated Hernia / Testicular Torsion
  const hasRlqAppendicitis = Boolean(
    patient.abdpain &&
    (abdYoungLocs.includes('rlq') || abdOlderLocs.includes('rlq') || abdOlderChars.includes('rlq_migration') || abdOlderChars.includes('jarring_pain'))
  );
  const postOpObstruct = Boolean(patient.riskSurgery && (patient.abdDistension || hasObstipation));
  if (patient.groinLump || patient.scrotalPain || hasRlqAppendicitis || postOpObstruct) {
    const qParts = [];
    if (patient.groinLump) qParts.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    if (patient.scrotalPain) qParts.push('ปวดมาก/บวมแดงที่ถุงอัณฑะ');
    if (hasRlqAppendicitis) qParts.push('ปวดท้องน้อยขวา/ย้ายลงขวา/เจ็บสะท้านเวลาเดิน');
    if (postOpObstruct) qParts.push('เคยผ่าตัดช่องท้องร่วมกับท้องอืด/ไม่ผายลม');
    flags.push({
      key: 'pv_rf_surgical_abdomen_torsion',
      textTh: `สงสัยภาวะฉุกเฉินทางศัลยกรรมช่องท้องหรือขั้วอัณฑะบิด: ${qParts.join(', ')}`,
      risk: 'เสี่ยง Incarcerated Hernia, Testicular Torsion, Acute Appendicitis หรือ Adhesion Obstruction ต้อง NPO และปรึกษาศัลยแพทย์ด่วน',
      triageLevel: (patient.groinLump || patient.scrotalPain) ? 1 : 2
    });
  }

  // 7. Pediatric DKA / Severe Dengue
  const dkaDetails = Array.isArray(patient.dkaDetails) ? patient.dkaDetails : [];
  const dkaSuspected = Boolean(patient.dkaScreen && (patient.tachypnea || hasLethargyDehy || patient.vomitFreq === '3_to_5' || patient.vomitFreq === 'gt_6' || dkaDetails.length > 0));
  const dengueWarning = Boolean(patient.petechiaeBleeding && (patient.fever || patient.abdpain || patient.vomitFreq === '3_to_5' || patient.vomitFreq === 'gt_6'));
  if (dkaSuspected || dengueWarning) {
    const mParts = [];
    if (dkaSuspected) mParts.push('หิวน้ำบ่อย/ปัสสาวะบ่อย/น้ำหนักลดร่วมกับอาเจียน');
    if (dengueWarning) mParts.push('อาเจียนต่อเนื่องร่วมกับจุดจ้ำเลือด/เลือดออกผิดปกติ');
    flags.push({
      key: 'pv_rf_dka_dengue_metabolic',
      textTh: `สงสัยภาวะ DKA หรือไข้เลือดออกมีสัญญาณเตือน: ${mParts.join(', ')}`,
      risk: 'เสี่ยง Diabetic Ketoacidosis หรือ Dengue Shock/Warning Signs ควรเจาะ DTX, Electrolytes, VBG และ CBC ทันที',
      triageLevel: 2
    });
  }

  // 8. Toxin / Foreign Body / Natural Toxin / Adolescent Pregnancy Vomiting
  const hasNaturalToxin = Boolean(patient.riskFood && foodSubs.includes('natural_toxin'));
  const adolPregnancy = Boolean(patient.gender === 'หญิง' && patient.pregnancyStatus === 'pregnant');
  if (patient.riskToxinFb || hasNaturalToxin || adolPregnancy) {
    const tParts = [];
    if (patient.riskToxinFb) tParts.push(`สงสัยกินยา/สารเคมี/กลืนของชิ้นเล็ก${patient.toxinFbText ? ` (${patient.toxinFbText})` : ''}`);
    if (hasNaturalToxin) tParts.push('ทานพืชหรือสัตว์มีพิษ (เช่น เห็ดป่า)');
    if (adolPregnancy) tParts.push('เด็กหญิงวัยแรกรุ่นกำลังตั้งครรภ์ร่วมกับอาเจียน');
    flags.push({
      key: 'pv_rf_toxin_foreign_body_obgyn',
      textTh: `สงสัยพิษ สิ่งแปลกปลอม หรือภาวะแทรกซ้อนการตั้งครรภ์: ${tParts.join(', ')}`,
      risk: 'อาจเกิดพิษรุนแรง การอุดกั้น/ทะลุทางเดินอาหาร หรือ Hyperemesis/Ectopic pregnancy ต้องประเมินเฉพาะทางเร่งด่วน',
      triageLevel: (patient.riskToxinFb || hasNaturalToxin) ? 1 : 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP13 / C-AP14 / C-AP19 / C-AP20 / C-AP21) ---
function updatePediatricVomitingOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricVomitingRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = pvConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPvAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PV_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PV_LABELS.ageStage[subStage] || 'เด็กอายุ < 12 ปี') : 'เด็กอายุ < 12 ปี';

  const unitTh = PV_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  const freqStr = PV_LABELS.vomitFreq[patient.vomitFreq] || 'ไม่ได้ระบุความถี่';
  const patStr = PV_LABELS.vomitPattern[patient.vomitPattern] || 'ไม่ได้ระบุรูปแบบ';
  const timingList = (Array.isArray(patient.vomitTimings) ? patient.vomitTimings : []).map(t => PV_LABELS.vomitTiming[t] || t);
  const timingStr = timingList.length > 0 ? timingList.join(', ') : 'ไม่ได้ระบุ';

  const charList = (Array.isArray(patient.vomitChars) ? patient.vomitChars : []).map(c => PV_LABELS.vomitChar[c] || c);
  if (patient.vomitCharOtherText) charList.push(patient.vomitCharOtherText);
  const charStr = charList.length > 0 ? charList.join(', ') : 'ไม่ได้ระบุ';

  let stageHpiLines = '';
  const dehyArr = Array.isArray(patient.dehySigns) ? patient.dehySigns : [];
  if (isLte3m) {
    const feedStr = PV_LABELS.infantFeeding[patient.feedingStatus] || 'ไม่ได้ระบุ';
    const urineStr = PV_LABELS.infantUrine[patient.urineStatus] || 'ไม่ได้ระบุ';
    const dLabels = dehyArr.map(d => PV_LABELS.infantDehy[d] || d);
    const dehyStr = dLabels.length > 0 ? dLabels.join(', ') : (patient.dehyNone ? 'ไม่มีสัญญาณเตือน/ขาดน้ำรุนแรง' : 'ไม่ได้ระบุ');
    stageHpiLines = `• การดูดนม: ${feedStr} | ผ้าอ้อมเปียก: ${urineStr}\n• สัญญาณขาดน้ำ/เตือนในทารก: ${dehyStr}`;
  } else if (isGt3mTo3y) {
    const feedStr = PV_LABELS.toddlerFeeding[patient.feedingStatus] || 'ไม่ได้ระบุ';
    const urineStr = PV_LABELS.toddlerUrine[patient.urineStatus] || 'ไม่ได้ระบุ';
    const dLabels = dehyArr.map(d => PV_LABELS.toddlerDehy[d] || d);
    const dehyStr = dLabels.length > 0 ? dLabels.join(', ') : (patient.dehyNone ? 'ไม่มีสัญญาณขาดน้ำหรือซึม' : 'ไม่ได้ระบุ');
    stageHpiLines = `• การกินดื่ม/เกลือแร่: ${feedStr} | ปัสสาวะ/ผ้าอ้อม: ${urineStr}\n• สัญญาณขาดน้ำ/พฤติกรรม: ${dehyStr}`;
  } else {
    const feedStr = PV_LABELS.olderFeeding[patient.feedingStatus] || 'ไม่ได้ระบุ';
    const urineStr = PV_LABELS.olderUrine[patient.urineStatus] || 'ไม่ได้ระบุ';
    const dLabels = dehyArr.map(d => PV_LABELS.olderDehy[d] || d);
    const dehyStr = dLabels.length > 0 ? dLabels.join(', ') : (patient.dehyNone ? 'ไม่มีสัญญาณขาดน้ำหรือซึม' : 'ไม่ได้ระบุ');
    stageHpiLines = `• การดื่มน้ำและอาหาร: ${feedStr} | ปัสสาวะ: ${urineStr}\n• สัญญาณขาดน้ำ: ${dehyStr}`;
  }

  const precareParts = [];
  if (patient.precareOrs) precareParts.push('จิบผงน้ำตาลเกลือแร่ (ORS)');
  if (patient.precareAntiemetic) precareParts.push('ให้ยาแก้อาเจียนแล้ว');
  if (patient.precareOtherMed) precareParts.push(`ให้ยาลดไข้หรือยาอื่นแล้ว${patient.precareMedText ? ` (${patient.precareMedText})` : ''}`);
  const precareStr = precareParts.length > 0
    ? precareParts.join(', ')
    : (patient.precareNone ? 'ยังไม่ได้ให้ยาหรือเกลือแร่ก่อนมา รพ.' : 'ไม่ได้ระบุ');

  const npoText = patient.npoTimeUnknown
    ? 'จำเวลาดื่มนม/ทานอาหารล่าสุดไม่ได้'
    : (patient.npoLastTime ? `ดื่มนม/ทานอาหารล่าสุดเวลา ${patient.npoLastTime} น.` : 'ไม่ได้ระบุ');

  const positives = [];
  const negatives = [];

  // 2.1 GI & Bowel
  const anyGi = Boolean(patient.abdpain || patient.diarrhea || patient.abdDistension || patient.constipation || patient.jaundice || (isLte3m && patient.umbilicalRed));
  if (anyGi || patient.pvGiNone) {
    if (patient.abdpain) {
      if (isLte3y) {
        const yLocs = (Array.isArray(patient.abdYoungLocs) ? patient.abdYoungLocs : []).map(l => PV_LABELS.abdYoungLoc[l] || l);
        if (patient.abdYoungOtherText) yLocs.push(patient.abdYoungOtherText);
        positives.push(`ปวดท้อง/ร้องกวนงอขา${yLocs.length > 0 ? ` (${yLocs.join(', ')})` : ''}`);
      } else {
        const oLocs = (Array.isArray(patient.abdOlderLocs) ? patient.abdOlderLocs : []).map(l => PV_LABELS.abdOlderLoc[l] || l);
        if (patient.abdOlderOtherText) oLocs.push(patient.abdOlderOtherText);
        const oChars = (Array.isArray(patient.abdOlderChars) ? patient.abdOlderChars : []).map(c => PV_LABELS.abdOlderChar[c] || c);
        const detail = [...oLocs, ...oChars];
        positives.push(`ปวดท้อง${detail.length > 0 ? ` (${detail.join(', ')})` : ''}`);
      }
    } else negatives.push('ไม่ปวดท้อง');

    if (patient.diarrhea) {
      const dList = (Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : []).map(s => PV_LABELS.diarrheaStool[s] || s);
      positives.push(`ถ่ายเหลว/ท้องเสีย${patient.diarrheaFreq ? ` ${patient.diarrheaFreq} ครั้ง/วัน` : ''}${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    } else negatives.push('ไม่ถ่ายเหลว');

    if (patient.abdDistension) positives.push('ท้องอืดตึง/แน่นท้องมาก');
    else negatives.push('ท้องไม่อืดตึง');

    if (patient.constipation) {
      const cType = PV_LABELS.obstipationType[patient.obstipationType] || '';
      positives.push(`ท้องผูก/ไม่ผายลม${patient.constipationDays ? ` ${patient.constipationDays} วัน` : ''}${cType ? ` (${cType})` : ''}`);
    } else negatives.push('ไม่มีท้องผูกหรือถ่ายลำบาก');

    if (patient.jaundice) positives.push('ตาเหลือง/ตัวเหลือง');
    else negatives.push('ไม่มีตาเหลืองตัวเหลือง');

    if (isLte3m) {
      if (patient.umbilicalRed) positives.push('สะดือบวมแดง');
      else negatives.push('สะดือไม่บวมแดง');
    }
  }

  // 2.2 Neuro, Fever & Circulatory
  const anyNeuro = Boolean(patient.fever || patient.seizure || patient.poorPerfusion || patient.tachypnea || (isGt3m && patient.petechiaeBleeding) || (isGt3y && (patient.severeHeadache || patient.stiffNeck || patient.visionAtaxia)));
  if (anyNeuro || patient.pvNeuroNone) {
    if (patient.fever) positives.push('มีไข้/ตัวร้อน');
    else negatives.push('ไม่มีไข้');
    if (patient.seizure) positives.push('ชัก/เกร็งกระตุก');
    else negatives.push('ไม่มีอาการชักหรือเกร็งกระตุก');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.tachypnea) positives.push('หายใจเร็ว/หอบเหนื่อย');
    else negatives.push('ไม่หายใจเร็วหรือหอบเหนื่อย');
    if (isGt3m) {
      if (patient.petechiaeBleeding) positives.push('จุดจ้ำเลือด/เลือดออกตามไรฟันหรือกำเดา');
      else negatives.push('ไม่มีจุดจ้ำเลือดหรือเลือดออกผิดปกติ');
    }
    if (isGt3y) {
      if (patient.severeHeadache) positives.push('ปวดศีรษะรุนแรง');
      else negatives.push('ไม่ปวดศีรษะรุนแรง');
      if (patient.stiffNeck) positives.push('คอแข็งก้มคอไม่ได้');
      else negatives.push('ไม่มีคอแข็ง');
      if (patient.visionAtaxia) positives.push('เห็นภาพซ้อน/ตามัว/เดินเซ');
      else negatives.push('ไม่มีเห็นภาพซ้อน ตามัว หรือเดินเซ');
    }
  }

  // 2.3 Groin, Scrotum, Urinary & Metabolic (incl. DKA sub-branch)
  const anyGu = Boolean(patient.groinLump || patient.scrotalPain || (isLte3m && patient.weightLossInfant) || (isLte3y && (patient.guFoulSmell || patient.guTurbidInfant)) || (isGt3y && (patient.guDysuria || patient.guFlankPain)) || (isGt3m && patient.dkaScreen));
  if (anyGu || patient.pvGuNone) {
    if (patient.groinLump) positives.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    else negatives.push('ไม่มีก้อนบวมขาหนีบหรือถุงอัณฑะ');
    if (patient.scrotalPain) positives.push('ปวดมาก/บวมแดงที่ถุงอัณฑะ');
    else negatives.push('ไม่ปวดหรือบวมถุงอัณฑะ');
    if (isLte3m) {
      if (patient.weightLossInfant) positives.push('น้ำหนักไม่ขึ้น/ตัวผอมลงชัดเจน');
      else negatives.push('ไม่มีน้ำหนักลดหรือตัวผอมลงผิดปกติ');
    }
    if (isLte3y) {
      if (patient.guFoulSmell) positives.push('ปัสสาวะมีกลิ่นฉุนผิดปกติ');
      if (patient.guTurbidInfant) positives.push('ปัสสาวะขุ่น/มีเลือดปน');
      if (!patient.guFoulSmell && !patient.guTurbidInfant) negatives.push('ปัสสาวะใส ไม่มีกลิ่นฉุนและไม่มีเลือดปน');
    } else {
      if (patient.guDysuria) positives.push('ปัสสาวะแสบขัด/ปัสสาวะบ่อย');
      if (patient.guFlankPain) positives.push('ปวดบั้นเอว/หลังช่วงล่าง');
      if (!patient.guDysuria && !patient.guFlankPain) negatives.push('ไม่มีปัสสาวะแสบขัดหรือปวดบั้นเอว');
    }
    if (isGt3m) {
      if (patient.dkaScreen) {
        const dkaSubs = (Array.isArray(patient.dkaDetails) ? patient.dkaDetails : []).map(d => PV_LABELS.dkaDetail[d] || d);
        if (patient.dkaOtherText) dkaSubs.push(patient.dkaOtherText);
        positives.push(`อาการเมตาบอลิซึมผิดปกติ (หิวน้ำบ่อย/ปัสสาวะบ่อย/น้ำหนักลด)${dkaSubs.length > 0 ? `: ${dkaSubs.join(', ')}` : ''}`);
      } else negatives.push('ไม่มีอาการหิวน้ำบ่อย ปัสสาวะบ่อย หรือน้ำหนักลด');
    }
  }

  // 3.1 Perinatal (<= 3m)
  const anyPeri = isLte3m && Boolean(patient.periPreterm || patient.periNicu || patient.periGiSurg || patient.periComp || patient.pvPeriNone);
  if (anyPeri) {
    if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
    if (patient.periNicu) positives.push('เคยนอนหออภิบาลทารก (NICU)');
    if (patient.periGiSurg) positives.push(`เคยผ่าตัดทางเดินอาหาร/ผิดปกติแต่กำเนิด${patient.periGiSurgText ? ` (${patient.periGiSurgText})` : ''}`);
    if (patient.periComp) positives.push(`มีภาวะแทรกซ้อนหลังคลอด${patient.periCompText ? ` (${patient.periCompText})` : ''}`);
    if (patient.pvPeriNone && !patient.periPreterm && !patient.periNicu && !patient.periGiSurg && !patient.periComp) {
      negatives.push('ปฏิเสธประวัติเสี่ยงแรกคลอด (คลอดครบกำหนด ไม่ได้เข้า NICU)');
    }
  }

  // 3.2 Preceding events & risks
  const anyRisk = Boolean(patient.riskHeadTrauma || patient.riskToxinFb || patient.riskFood || patient.riskSurgery || patient.riskMedChange || patient.pvRiskNone);
  if (anyRisk) {
    if (patient.riskHeadTrauma) positives.push(`ศีรษะกระแทก/ตกจากที่สูง${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (patient.riskToxinFb) positives.push(`สงสัยกินยา/สารเคมี/กลืนของชิ้นเล็ก${patient.toxinFbText ? ` (${patient.toxinFbText})` : ''}`);
    if (patient.riskFood) {
      const fSubs = (Array.isArray(patient.foodSubs) ? patient.foodSubs : []).map(f => PV_LABELS.foodSub[f] || f);
      positives.push(`ทานอาหารสงสัยปนเปื้อน/คนใกล้ชิดป่วยคล้ายกัน${fSubs.length > 0 ? ` (${fSubs.join(', ')})` : ''}`);
    }
    if (patient.riskSurgery) positives.push(`เคยผ่าตัดในช่องท้องมาก่อน${patient.surgeryText ? ` (${patient.surgeryText})` : ''}`);
    if (patient.riskMedChange) positives.push(`เพิ่งเริ่มยาใหม่/ขาดยาประจำตัว${patient.medChangeText ? ` (${patient.medChangeText})` : ''}`);
    if (patient.pvRiskNone && !patient.riskHeadTrauma && !patient.riskToxinFb && !patient.riskFood && !patient.riskSurgery && !patient.riskMedChange) {
      negatives.push('ปฏิเสธประวัติศีรษะกระแทก กินสารพิษ/กลืนสิ่งแปลกปลอม ผ่าตัดช่องท้อง และอาหารเป็นพิษ');
    }
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const isFemale = patient.gender === 'หญิง';
  let femaleLine = '';
  let femaleStr = '';
  if (isFemale && ((patient.pregnancyStatus && patient.pregnancyStatus !== 'not_applicable' && PV_LABELS.pregnancy[patient.pregnancyStatus]) || patient.lmpDate)) {
    const fParts = [];
    if (patient.pregnancyStatus && PV_LABELS.pregnancy[patient.pregnancyStatus]) {
      let ps = PV_LABELS.pregnancy[patient.pregnancyStatus];
      if (patient.pregnancyStatus === 'pregnant' && patient.pregnancyWeeks) ps += ` (GA ${patient.pregnancyWeeks})`;
      fParts.push(ps);
    }
    if (patient.lmpDate) fParts.push(`LMP ${patient.lmpDate}`);
    femaleStr = fParts.join(', ');
    if (femaleStr) femaleLine = `\n• ประวัติสตรี: ${femaleStr}`;
  }

  const hospLabel = PV_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• ความถี่และรูปแบบ: ${freqStr} | ${patStr}
• ช่วงเวลาที่มักอาเจียน: ${timingStr}
• ลักษณะ/สีอาเจียน: ${charStr}
${stageHpiLines}
• การดูแลเบื้องต้นก่อนมา รพ.: ${precareStr}
• งดน้ำและอาหาร (NPO Time): ${npoText}${femaleLine}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการคลื่นไส้/อาเจียนเป็นมา ${durationText} ความถี่ ${freqStr} (${patStr}) ลักษณะอาเจียน: ${charStr} เวลาอาหารล่าสุด (NPO): ${npoText}${femaleStr ? ` ประวัติสตรี: ${femaleStr}` : ''}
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
      chief_complaint: 'pediatric_vomiting',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_vomiting_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      vomit_frequency: patient.vomitFreq || null,
      vomit_pattern: patient.vomitPattern || null,
      vomit_timings: patient.vomitTimings || [],
      vomit_characteristics: patient.vomitChars || [],
      feeding_status: patient.feedingStatus || null,
      urine_status: patient.urineStatus || null,
      dehydration_signs: dehyArr,
      npo_last_time: patient.npoTimeUnknown ? 'unknown' : (patient.npoLastTime || null)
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

// --- 3-Card Pediatric Vomiting Form HTML (Uniform Typography + Zero Default Bias) ---
const PV_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="clock" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ลักษณะการอาเจียน และการกินน้ำ/นม</h2>
      <p class="text-xs text-slate-500">รายละเอียดการอาเจียน การดื่มน้ำ/นม ปัสสาวะ และภาวะขาดน้ำตามช่วงอายุ</p>
    </div>
  </div>

  <div id="pvAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="pvAgeStageBadgeText">ชุดคำถาม: เด็กโต (&gt; 3 – 12 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการคลื่นไส้หรืออาเจียนมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="pvDurationVal" min="1" max="1000" placeholder="เช่น 6" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="pvDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 จำนวนครั้ง รูปแบบ และลักษณะของอาเจียน (ในช่วง 24 ชม. ล่าสุด):</label>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ความถี่การอาเจียน:</span>
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { kind: 'radio', name: 'pvVomitFreq', value: 'nausea_only', title: pvWrap('คลื่นไส้อย่างเดียว', 'ยังไม่อาเจียน') },
          { kind: 'radio', name: 'pvVomitFreq', value: '1_to_2', title: pvWrap('1–2 ครั้ง') },
          { kind: 'radio', name: 'pvVomitFreq', value: '3_to_5', title: pvWrap('3–5 ครั้ง') },
          { kind: 'radio', name: 'pvVomitFreq', value: 'gt_6', title: pvWrap('6 ครั้งขึ้นไป /', 'อาเจียนตลอด') }
        ])}
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">รูปแบบการอาเจียน:</span>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'pvVomitPattern', value: 'nausea_first', title: pvWrap('มีคลื่นไส้ / ขย้อน', 'นำก่อนอาเจียน') },
          { kind: 'radio', name: 'pvVomitPattern', value: 'projectile', title: pvWrap('อาเจียนพุ่งแรงทันที', 'แทบไม่คลื่นไส้นำ') }
        ])}
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ช่วงเวลาที่มักอาเจียน (เลือกได้หลายข้อ):</span>
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvVomitTiming', value: 'postprandial_immediate', title: pvWrap('ทันทีหลังกินนม /', 'อาหาร') },
          { name: 'pvVomitTiming', value: 'postprandial_1_3h', title: pvWrap('หลังกินไปแล้ว', '1–3 ชม.') },
          { name: 'pvVomitTiming', value: 'morning_waking', title: pvWrap('ช่วงเช้าหลังตื่นนอน') },
          { name: 'pvVomitTiming', value: 'constant_fasting', title: pvWrap('อาเจียนตลอด', 'แม้ไม่ได้กิน') }
        ])}
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ลักษณะและสีของอาเจียน (เลือกได้หลายข้อ):</span>
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvVomitChar', value: 'milk_food', title: pvWrap('นมหรือเศษอาหาร') },
          { name: 'pvVomitChar', value: 'clear_fluid', title: pvWrap('น้ำใส / น้ำลาย /', 'ฟอง') },
          { name: 'pvVomitChar', value: 'bilious_green', title: pvWrap('สีเขียวเข้ม /', 'เหลืองปนเขียว') },
          { name: 'pvVomitChar', value: 'blood_red', title: pvWrap('ปนเลือดสด') },
          { name: 'pvVomitChar', value: 'coffee_ground', title: pvWrap('สีดำคล้ายกากกาแฟ') },
          { name: 'pvVomitChar', value: 'feculent', title: pvWrap('กลิ่นเหม็นคล้าย', 'อุจจาระ') },
          { id: 'pv_vomit_char_other_chk', onchange: "handlePvOtherChk('pv_vomit_char_other_chk','pv_vomit_char_other_wrap','pv_vomit_char_other_text')", title: pvWrap('อื่นๆ (ระบุลักษณะ', 'หรือสี)'), spanCls: 'col-span-2' }
        ])}
        <div id="pv_vomit_char_other_wrap" class="hidden mt-2">
          <input type="text" id="pv_vomit_char_other_text" placeholder="ระบุลักษณะหรือสีของอาเจียนเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>

    <!-- 1.3 Infant (<= 3m) -->
    <div id="pvInfantWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 การดูดนมของทารก (&le; 3 เดือน):</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'pvInfantFeeding', value: 'normal', title: pvWrap('ดูดนมได้ปกติ') },
          { kind: 'radio', name: 'pvInfantFeeding', value: 'hungry_after_vomit', title: pvWrap('อาเจียนพุ่งแล้ว', 'ร้องหิวอยากดูดนมต่อ') },
          { kind: 'radio', name: 'pvInfantFeeding', value: 'decreased', title: pvWrap('ดูดนมลดลง', 'มากกว่าครึ่ง') },
          { kind: 'radio', name: 'pvInfantFeeding', value: 'refusing', title: pvWrap('ไม่ยอมดูดนม /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pvInfantUrine', value: 'normal', title: pvWrap('เปียกปกติ', '(≥ 6 ผืน)') },
          { kind: 'radio', name: 'pvInfantUrine', value: 'decreased', title: pvWrap('เปียกน้อยลง', '(< 4 ผืน)') },
          { kind: 'radio', name: 'pvInfantUrine', value: 'anuria', title: pvWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
      <div>
        ${renderPvSysHeader('alert-circle', 'text-sky-600', 'สัญญาณเตือนและภาวะขาดน้ำในทารก', 'pv_infant_dehy_none', "handlePvGroupNone('pv_infant_dehy_none',[], [{clearNames:['pvInfantDehy']}])", 'ไม่มีอาการเหล่านี้')}
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvInfantDehy', value: 'dry_no_tears', onchange: "handlePvGroupChoice('pv_infant_dehy_none','pvInfantDehy')", title: pvWrap('ปากแห้งมาก /', 'ร้องไม่มีน้ำตา') },
          { name: 'pvInfantDehy', value: 'lethargic_floppy', onchange: "handlePvGroupChoice('pv_infant_dehy_none','pvInfantDehy')", title: pvWrap('ซึมลง / ปลุกตื่นยาก', '/ ตัวอ่อน') },
          { name: 'pvInfantDehy', value: 'bulging_fontanelle', onchange: "handlePvGroupChoice('pv_infant_dehy_none','pvInfantDehy')", title: pvWrap('กระหม่อมหน้าโป่งตึง') },
          { name: 'pvInfantDehy', value: 'high_pitched_cry', onchange: "handlePvGroupChoice('pv_infant_dehy_none','pvInfantDehy')", title: pvWrap('ร้องเสียงแหลม', 'ปลอบไม่หยุด') }
        ])}
      </div>
    </div>

    <!-- 1.3 Toddler (> 3m - <= 3y) -->
    <div id="pvToddlerWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 การกินอาหาร ดื่มนม หรือจิบเกลือแร่ (&gt; 3 เดือน – &le; 3 ปี):</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pvToddlerFeeding', value: 'normal', title: pvWrap('กินดื่มได้', 'ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'pvToddlerFeeding', value: 'decreased', title: pvWrap('กินลดลง แต่ยังจิบ', 'น้ำ/เกลือแร่ได้') },
          { kind: 'radio', name: 'pvToddlerFeeding', value: 'refusing', title: pvWrap('กินดื่มไม่ได้เลย', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียก / การปัสสาวะ:</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pvToddlerUrine', value: 'normal', title: pvWrap('ปัสสาวะ /', 'ผ้าอ้อมปกติ') },
          { kind: 'radio', name: 'pvToddlerUrine', value: 'decreased', title: pvWrap('ปัสสาวะน้อยลง /', 'สีเข้มมาก') },
          { kind: 'radio', name: 'pvToddlerUrine', value: 'anuria', title: pvWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
      <div>
        ${renderPvSysHeader('alert-circle', 'text-sky-600', 'สัญญาณขาดน้ำและพฤติกรรมเด็กเล็ก', 'pv_toddler_dehy_none', "handlePvGroupNone('pv_toddler_dehy_none',[], [{clearNames:['pvToddlerDehy']}])", 'ไม่มีอาการเหล่านี้')}
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvToddlerDehy', value: 'dry_mouth_thirst', onchange: "handlePvGroupChoice('pv_toddler_dehy_none','pvToddlerDehy')", title: pvWrap('ปากแห้งมาก /', 'กระหายน้ำจัด') },
          { name: 'pvToddlerDehy', value: 'no_tears_sunken', onchange: "handlePvGroupChoice('pv_toddler_dehy_none','pvToddlerDehy')", title: pvWrap('ร้องไห้ไม่มีน้ำตา', '/ ตาโหล') },
          { name: 'pvToddlerDehy', value: 'legs_up_lethargic', onchange: "handlePvGroupChoice('pv_toddler_dehy_none','pvToddlerDehy')", title: pvWrap('ร้องไห้งอขา', 'เป็นพักๆ สลับซึม') },
          { name: 'pvToddlerDehy', value: 'lethargic', onchange: "handlePvGroupChoice('pv_toddler_dehy_none','pvToddlerDehy')", title: pvWrap('ซึมลงมาก /', 'ปลุกตื่นยาก') }
        ])}
      </div>
    </div>

    <!-- 1.3 Older Child (> 3 - 12y) -->
    <div id="pvOlderWrap" class="pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 การดื่มน้ำและรับประทานอาหาร (&gt; 3 – 12 ปี):</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pvOlderFeeding', value: 'normal', title: pvWrap('กินดื่มได้', 'ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'pvOlderFeeding', value: 'decreased', title: pvWrap('กินลดลง แต่ยังจิบ', 'น้ำ/เกลือแร่ได้') },
          { kind: 'radio', name: 'pvOlderFeeding', value: 'refusing', title: pvWrap('ดื่มไม่ได้เลย', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การปัสสาวะ:</label>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pvOlderUrine', value: 'normal', title: pvWrap('ปัสสาวะปกติ') },
          { kind: 'radio', name: 'pvOlderUrine', value: 'decreased', title: pvWrap('ปัสสาวะน้อยลง /', 'สีเข้มมาก') },
          { kind: 'radio', name: 'pvOlderUrine', value: 'anuria', title: pvWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
      <div>
        ${renderPvSysHeader('alert-circle', 'text-sky-600', 'สัญญาณขาดน้ำในเด็กโต', 'pv_older_dehy_none', "handlePvGroupNone('pv_older_dehy_none',[], [{clearNames:['pvOlderDehy']}])", 'ไม่มีอาการเหล่านี้')}
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvOlderDehy', value: 'dry_mouth_thirst', onchange: "handlePvGroupChoice('pv_older_dehy_none','pvOlderDehy')", title: pvWrap('ปากแห้งมาก /', 'กระหายน้ำจัด') },
          { name: 'pvOlderDehy', value: 'sunken_no_tears', onchange: "handlePvGroupChoice('pv_older_dehy_none','pvOlderDehy')", title: pvWrap('ตาโหล /', 'ร้องไม่มีน้ำตา') },
          { name: 'pvOlderDehy', value: 'postural_dizzy', onchange: "handlePvGroupChoice('pv_older_dehy_none','pvOlderDehy')", title: pvWrap('ลุกยืนแล้วหน้ามืด /', 'อ่อนเพลียมาก') },
          { name: 'pvOlderDehy', value: 'lethargic_confused', onchange: "handlePvGroupChoice('pv_older_dehy_none','pvOlderDehy')", title: pvWrap('ซึมลงมาก / สับสน') }
        ])}
      </div>
    </div>
  </div>
</div>`;

const PV_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการคลื่นไส้ / อาเจียน</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับเด็กในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 ระบบทางเดินอาหารและการขับถ่าย -->
  <div class="py-4 border-b border-slate-100">
    ${renderPvSysHeader('utensils', 'text-amber-600', '2.1 ระบบทางเดินอาหารและการขับถ่าย', 'pv_sx_gi_none', "handlePvGroupNone('pv_sx_gi_none',['pv_sx_abdpain','pv_sx_diarrhea','pv_sx_distension','pv_sx_constipation','pv_sx_jaundice','pv_sx_umbilical'],[{wrap:'pvAbdpainBranch',clearNames:['pvAbdYoungLoc','pvAbdOlderLoc','pvAbdOlderChar'],clearChecks:['pv_abd_young_other_chk','pv_abd_older_other_chk'],clearInputs:['pv_abd_young_other_text','pv_abd_older_other_text']},{wrap:'pv_abd_young_other_wrap'},{wrap:'pv_abd_older_other_wrap'},{wrap:'pvDiarrheaBranch',clearNames:['pvDiarrheaStool'],clearInputs:['pvDiarrheaFreq']},{wrap:'pvConstipationBranch',clearRadios:['pvObstipationType'],clearInputs:['pvConstipationDays']}])")}
    ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pv_sx_abdpain', onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_abdpain','pvAbdpainBranch',{names:['pvAbdYoungLoc','pvAbdOlderLoc','pvAbdOlderChar'],checks:['pv_abd_young_other_chk','pv_abd_older_other_chk'],wraps:['pv_abd_young_other_wrap','pv_abd_older_other_wrap'],inputs:['pv_abd_young_other_text','pv_abd_older_other_text']})", title: pvWrap('ปวดท้อง /', 'ร้องกวนงอขา') },
      { id: 'pv_sx_diarrhea', onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_diarrhea','pvDiarrheaBranch',{names:['pvDiarrheaStool'],inputs:['pvDiarrheaFreq']})", title: pvWrap('ถ่ายเหลว / ท้องเสีย') },
      { id: 'pv_sx_distension', onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_distension')", title: pvWrap('ท้องอืดตึง /', 'แน่นท้องมาก') },
      { id: 'pv_sx_constipation', onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_constipation','pvConstipationBranch',{radios:['pvObstipationType'],inputs:['pvConstipationDays']})", title: pvWrap('ท้องผูก /', 'ไม่ผายลม') },
      { id: 'pv_sx_jaundice', onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_jaundice')", title: pvWrap('ตาเหลือง /', 'ตัวเหลือง') },
      { wrapId: 'pv_card_umbilical', id: 'pv_sx_umbilical', hidden: true, onchange: "handlePvItemToggle('pv_sx_gi_none','pv_sx_umbilical')", title: pvWrap('สะดือบวมแดง') }
    ])}

    <div id="pvAbdpainBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div id="pvAbdYoungWrap" class="hidden space-y-2.5">
        <span class="block text-xs sm:text-sm font-bold text-slate-800">ตำแหน่งที่ดูเจ็บหรือปวด (เด็กอายุ &le; 3 ปี):</span>
        ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'pvAbdYoungLoc', value: 'diffuse', title: pvWrap('ทั่วทั้งท้อง'), compact: true, bgWhite: true },
          { name: 'pvAbdYoungLoc', value: 'periumbilical', title: pvWrap('รอบสะดือ'), compact: true, bgWhite: true },
          { name: 'pvAbdYoungLoc', value: 'rlq', title: pvWrap('ท้องน้อยขวา'), compact: true, bgWhite: true },
          { name: 'pvAbdYoungLoc', value: 'cannot_localize', title: pvWrap('ยังบอกตำแหน่ง', 'ไม่ได้'), compact: true, bgWhite: true },
          { id: 'pv_abd_young_other_chk', onchange: "handlePvOtherChk('pv_abd_young_other_chk','pv_abd_young_other_wrap','pv_abd_young_other_text')", title: pvWrap('อื่นๆ (ระบุตำแหน่ง', 'หรือลักษณะ)'), colSpanFull: true, compact: true, bgWhite: true }
        ])}
        <div id="pv_abd_young_other_wrap" class="hidden">
          <input type="text" id="pv_abd_young_other_text" placeholder="ระบุตำแหน่งหรือลักษณะการปวดท้อง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>

      <div id="pvAbdOlderWrap" class="space-y-3">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ตำแหน่งที่ปวด (เด็กโต &gt; 3 – 12 ปี):</span>
          ${renderPvGrid('grid-cols-2 sm:grid-cols-3', [
            { name: 'pvAbdOlderLoc', value: 'epigastrium', title: pvWrap('ใต้ลิ้นปี่'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderLoc', value: 'periumbilical', title: pvWrap('รอบสะดือ'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderLoc', value: 'rlq', title: pvWrap('ท้องน้อยขวา'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderLoc', value: 'llq', title: pvWrap('ท้องน้อยซ้าย'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderLoc', value: 'ruq', title: pvWrap('ชายโครงขวา'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderLoc', value: 'diffuse', title: pvWrap('ทั่วทั้งท้อง'), compact: true, bgWhite: true },
            { id: 'pv_abd_older_other_chk', onchange: "handlePvOtherChk('pv_abd_older_other_chk','pv_abd_older_other_wrap','pv_abd_older_other_text')", title: pvWrap('อื่นๆ (ระบุตำแหน่ง', 'หรือลักษณะ)'), spanCls: 'col-span-2 sm:col-span-3', compact: true, bgWhite: true }
          ])}
          <div id="pv_abd_older_other_wrap" class="hidden mt-2">
            <input type="text" id="pv_abd_older_other_text" placeholder="ระบุตำแหน่งหรือลักษณะการปวดท้อง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
          </div>
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ลักษณะการปวดร่วมด้วย:</span>
          ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
            { name: 'pvAbdOlderChar', value: 'rlq_migration', title: pvWrap('ปวดย้ายลง', 'ท้องน้อยขวา'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderChar', value: 'jarring_pain', title: pvWrap('เดินหรือขยับแล้ว', 'เจ็บสะท้าน'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderChar', value: 'colicky', title: pvWrap('ปวดบิดเป็นพักๆ'), compact: true, bgWhite: true },
            { name: 'pvAbdOlderChar', value: 'constant_severe', title: pvWrap('ปวดรุนแรงตลอดเวลา'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>
    </div>

    <div id="pvDiarrheaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่ถ่ายเหลว:</span>
        <input type="number" id="pvDiarrheaFreq" min="1" max="50" placeholder="เช่น 4" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
        { name: 'pvDiarrheaStool', value: 'watery', title: pvWrap('เหลวเป็นน้ำ'), compact: true, bgWhite: true },
        { name: 'pvDiarrheaStool', value: 'loose_mushy', title: pvWrap('เละๆ'), compact: true, bgWhite: true },
        { name: 'pvDiarrheaStool', value: 'bloody_mucus', title: pvWrap('มีมูกเลือดปน'), compact: true, bgWhite: true },
        { name: 'pvDiarrheaStool', value: 'melena_tarry', title: pvWrap('สีดำเหนียว'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="pvConstipationBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ไม่ถ่ายอุจจาระมากี่วัน:</span>
        <input type="number" id="pvConstipationDays" min="1" max="60" placeholder="เช่น 3" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">วัน</span>
      </div>
      ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'pvObstipationType', value: 'no_stool_no_gas', title: pvWrap('ไม่ถ่ายอุจจาระและ', 'ไม่ผายลมเลย'), compact: true, bgWhite: true },
        { kind: 'radio', name: 'pvObstipationType', value: 'constipation_with_gas', title: pvWrap('ท้องผูกหลายวัน', 'แต่ยังผายลมได้'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.2 ระบบประสาท ศีรษะ ไข้ และระบบไหลเวียน -->
  <div class="py-4 border-b border-slate-100">
    ${renderPvSysHeader('activity', 'text-rose-600', '2.2 ระบบประสาท ศีรษะ ไข้ และระบบไหลเวียน', 'pv_sx_neuro_none', "handlePvGroupNone('pv_sx_neuro_none',['pv_sx_fever','pv_sx_seizure','pv_sx_poor_perfusion','pv_sx_tachypnea','pv_sx_petechiae','pv_sx_headache','pv_sx_stiff_neck','pv_sx_vision_ataxia'])")}
    ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pv_sx_fever', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_fever')", title: pvWrap('มีไข้ / ตัวร้อน') },
      { id: 'pv_sx_seizure', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_seizure')", title: pvWrap('ชัก / เกร็งกระตุก') },
      { id: 'pv_sx_poor_perfusion', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_poor_perfusion')", title: pvWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pv_sx_tachypnea', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_tachypnea')", title: pvWrap('หายใจเร็ว /', 'หอบเหนื่อย') },
      { wrapId: 'pv_card_petechiae', id: 'pv_sx_petechiae', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_petechiae')", title: pvWrap('จุดจ้ำเลือด /', 'เลือดออกตามไรฟัน', 'หรือกำเดา') },
      { wrapId: 'pv_card_headache', id: 'pv_sx_headache', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_headache')", title: pvWrap('ปวดศีรษะรุนแรง') },
      { wrapId: 'pv_card_stiff_neck', id: 'pv_sx_stiff_neck', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_stiff_neck')", title: pvWrap('คอแข็ง', 'ก้มคอไม่ได้') },
      { wrapId: 'pv_card_vision_ataxia', id: 'pv_sx_vision_ataxia', onchange: "handlePvItemToggle('pv_sx_neuro_none','pv_sx_vision_ataxia')", title: pvWrap('เห็นภาพซ้อน / ตามัว', '/ เดินเซ') }
    ])}
  </div>

  <!-- 2.3 ขาหนีบ ถุงอัณฑะ ปัสสาวะ และอาการเมตาบอลิซึม -->
  <div class="pt-4 space-y-3">
    ${renderPvSysHeader('droplet', 'text-sky-600', '2.3 ขาหนีบ ถุงอัณฑะ ปัสสาวะ และอาการเมตาบอลิซึม', 'pv_sx_gu_none', "handlePvGroupNone('pv_sx_gu_none',['pv_sx_groin_lump','pv_sx_scrotal_pain','pv_sx_weight_loss_infant','pv_sx_gu_foul','pv_sx_gu_turbid','pv_sx_gu_dysuria','pv_sx_gu_flank','pv_sx_dka'],[{wrap:'pvDkaSubBranch',clearNames:['pvDkaDetails'],clearChecks:['pv_dka_other_chk'],clearInputs:['pv_dka_other_text']},{wrap:'pv_dka_other_wrap'}])")}
    ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pv_sx_groin_lump', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_groin_lump')", title: pvWrap('มีก้อนบวมแข็ง', 'ขาหนีบ / ถุงอัณฑะ') },
      { id: 'pv_sx_scrotal_pain', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_scrotal_pain')", title: pvWrap('ปวดมาก / บวมแดง', 'ที่ถุงอัณฑะ') },
      { wrapId: 'pv_card_weight_loss_infant', id: 'pv_sx_weight_loss_infant', hidden: true, onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_weight_loss_infant')", title: pvWrap('น้ำหนักไม่ขึ้น /', 'ตัวผอมลงชัดเจน') },
      { wrapId: 'pv_card_dka', id: 'pv_sx_dka', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_dka','pvDkaSubBranch',{names:['pvDkaDetails'],checks:['pv_dka_other_chk'],wraps:['pv_dka_other_wrap'],inputs:['pv_dka_other_text']})", title: pvWrap('หิวน้ำบ่อย /', 'ปัสสาวะบ่อย /', 'น้ำหนักลด') }
    ])}
    <div id="pvGuYoungWrap" class="hidden">
      ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pv_sx_gu_foul', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_gu_foul')", title: pvWrap('ปัสสาวะมีกลิ่นฉุน', 'ผิดปกติ') },
        { id: 'pv_sx_gu_turbid', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_gu_turbid')", title: pvWrap('ปัสสาวะขุ่น /', 'มีเลือดปน') }
      ])}
    </div>
    <div id="pvGuOlderWrap">
      ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pv_sx_gu_dysuria', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_gu_dysuria')", title: pvWrap('ปัสสาวะแสบขัด /', 'ปัสสาวะบ่อย') },
        { id: 'pv_sx_gu_flank', onchange: "handlePvItemToggle('pv_sx_gu_none','pv_sx_gu_flank')", title: pvWrap('ปวดบั้นเอว /', 'หลังช่วงล่าง') }
      ])}
    </div>

    <!-- กิ่งย่อยระบุ สำหรับ หิวน้ำบ่อย / ปัสสาวะบ่อย / น้ำหนักลด -->
    <div id="pvDkaSubBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">ระบุอาการที่พบ (เลือกได้หลายข้อ):</span>
      ${renderPvGrid('grid-cols-2 sm:grid-cols-4', [
        { name: 'pvDkaDetails', value: 'polydipsia', title: pvWrap('หิวน้ำบ่อย /', 'กระหายน้ำมาก'), compact: true, bgWhite: true },
        { name: 'pvDkaDetails', value: 'polyuria', title: pvWrap('ปัสสาวะบ่อย /', 'ฉี่มากขึ้น'), compact: true, bgWhite: true },
        { name: 'pvDkaDetails', value: 'weight_loss', title: pvWrap('น้ำหนักลดลงชัดเจน'), compact: true, bgWhite: true },
        { id: 'pv_dka_other_chk', onchange: "handlePvOtherChk('pv_dka_other_chk','pv_dka_other_wrap','pv_dka_other_text')", title: pvWrap('อื่นๆ', '(ระบุเพิ่มเติม)'), compact: true, bgWhite: true }
      ])}
      <div id="pv_dka_other_wrap" class="hidden">
        <input type="text" id="pv_dka_other_text" placeholder="ระบุอาการเพิ่มเติม เช่น หายใจหอบกลิ่นคล้ายผลไม้..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>
</div>`;

const PV_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. เหตุการณ์นำ ประวัติเสี่ยง การดูแลเบื้องต้น และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">อุบัติเหตุ สารเคมี/อาหาร การดูแลก่อนมา รพ. เวลาอาหารล่าสุด (NPO Time) และอาการอื่น</p>
    </div>
  </div>

  <!-- 3.1 ประวัติแรกคลอด (<= 3 เดือน) -->
  <div id="pvPerinatalSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    ${renderPvSysHeader('baby', 'text-sky-600', '3.1 ประวัติแรกคลอด (เฉพาะทารกอายุ ≤ 3 เดือน)', 'pv_peri_none', "handlePvGroupNone('pv_peri_none',['pv_peri_preterm','pv_peri_nicu','pv_peri_gi_surg','pv_peri_comp'],[{wrap:'pvPeriGiSurgWrap',clearInputs:['pv_peri_gi_surg_text']},{wrap:'pvPeriCompWrap',clearInputs:['pv_peri_comp_text']}])", pvWrap('ไม่มีประวัติเสี่ยง', 'แรกคลอด'))}
    ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pv_peri_preterm', onchange: "handlePvItemToggle('pv_peri_none','pv_peri_preterm')", title: pvWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)') },
      { id: 'pv_peri_nicu', onchange: "handlePvItemToggle('pv_peri_none','pv_peri_nicu')", title: pvWrap('เคยนอนหออภิบาลทารก', '(NICU)') },
      { id: 'pv_peri_gi_surg', onchange: "handlePvItemToggle('pv_peri_none','pv_peri_gi_surg','pvPeriGiSurgWrap',{inputs:['pv_peri_gi_surg_text']})", title: pvWrap('เคยผ่าตัดทางเดิน', 'อาหาร / มีความ', 'ผิดปกติแต่กำเนิด') },
      { id: 'pv_peri_comp', onchange: "handlePvItemToggle('pv_peri_none','pv_peri_comp','pvPeriCompWrap',{inputs:['pv_peri_comp_text']})", title: pvWrap('มีภาวะแทรกซ้อน', 'หลังคลอดอื่นๆ') }
    ])}
    <div id="pvPeriGiSurgWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุรายละเอียดการผ่าตัดหรือความผิดปกติแต่กำเนิด (ถ้าทราบ):</label>
      <input type="text" id="pv_peri_gi_surg_text" placeholder="เช่น ผ่าตัดลำไส้ตีบตันแต่กำเนิด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pvPeriCompWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
      <input type="text" id="pv_peri_comp_text" placeholder="เช่น สำลักขี้เทา ตัวเหลือง ติดเชื้อหลังคลอด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 เหตุการณ์นำ ประวัติเสี่ยง การดูแลเบื้องต้น และ NPO Time -->
  <div class="pb-4 border-b border-slate-100 space-y-4">
    <div>
      ${renderPvSysHeader('shield-alert', 'text-indigo-600', '3.2 เหตุการณ์นำ ประวัติเสี่ยง และการดูแลเบื้องต้น', 'pv_sx_risk_none', "handlePvGroupNone('pv_sx_risk_none',['pv_risk_head_trauma','pv_risk_toxin_fb','pv_risk_food','pv_risk_surgery','pv_risk_med_change'],[{wrap:'pvHeadTraumaWrap',clearInputs:['pv_head_trauma_text']},{wrap:'pvToxinFbWrap',clearInputs:['pv_toxin_fb_text']},{wrap:'pvFoodWrap',clearNames:['pvFoodSub']},{wrap:'pvSurgeryWrap',clearInputs:['pv_surgery_text']},{wrap:'pvMedChangeWrap',clearInputs:['pv_med_change_text']}])", pvWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
      ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pv_risk_head_trauma', onchange: "handlePvItemToggle('pv_sx_risk_none','pv_risk_head_trauma','pvHeadTraumaWrap',{inputs:['pv_head_trauma_text']})", title: pvWrap('ศีรษะกระแทก /', 'ตกจากที่สูง') },
        { id: 'pv_risk_toxin_fb', onchange: "handlePvItemToggle('pv_sx_risk_none','pv_risk_toxin_fb','pvToxinFbWrap',{inputs:['pv_toxin_fb_text']})", title: pvWrap('สงสัยกินยา /', 'สารเคมี /', 'กลืนของชิ้นเล็ก') },
        { id: 'pv_risk_food', onchange: "handlePvItemToggle('pv_sx_risk_none','pv_risk_food','pvFoodWrap',{names:['pvFoodSub']})", title: pvWrap('ทานอาหารสงสัย', 'ปนเปื้อน / คนใกล้ชิด', 'ป่วยคล้ายกัน') },
        { id: 'pv_risk_surgery', onchange: "handlePvItemToggle('pv_sx_risk_none','pv_risk_surgery','pvSurgeryWrap',{inputs:['pv_surgery_text']})", title: pvWrap('เคยผ่าตัดในช่องท้อง', 'มาก่อน') },
        { id: 'pv_risk_med_change', onchange: "handlePvItemToggle('pv_sx_risk_none','pv_risk_med_change','pvMedChangeWrap',{inputs:['pv_med_change_text']})", title: pvWrap('เพิ่งเริ่มยาใหม่ /', 'ขาดยาประจำตัว') }
      ])}

      <div id="pvHeadTraumaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเวลาและเหตุการณ์ศีรษะกระแทก (ถ้าทราบ):</label>
        <input type="text" id="pv_head_trauma_text" placeholder="เช่น ตกเตียงหรือล้มกระแทกเมื่อ 2 ชม. ก่อน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="pvToxinFbWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยา สารเคมี หรือสิ่งที่สงสัย (ถ้าทราบ):</label>
        <input type="text" id="pv_toxin_fb_text" placeholder="เช่น ยาผู้ใหญ่ น้ำยาล้างห้องน้ำ เหรียญ ถ่านกระดุม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="pvFoodWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5 space-y-2">
        <span class="block text-xs sm:text-sm font-bold text-slate-800">รายละเอียดอาหารที่สงสัย:</span>
        ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
          { name: 'pvFoodSub', value: 'co_eaters', title: pvWrap('มีคนร่วมทาน', 'ป่วยเหมือนกัน'), compact: true, bgWhite: true },
          { name: 'pvFoodSub', value: 'stale_raw', title: pvWrap('อาหารค้างคืน /', 'ของดิบ'), compact: true, bgWhite: true },
          { name: 'pvFoodSub', value: 'natural_toxin', title: pvWrap('พืชหรือสัตว์มีพิษ', 'เช่น เห็ดป่า'), compact: true, bgWhite: true }
        ])}
      </div>
      <div id="pvSurgeryWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดการผ่าตัดในช่องท้อง (ถ้าทราบ):</label>
        <input type="text" id="pv_surgery_text" placeholder="เช่น ผ่าตัดไส้ติ่ง ผ่าตัดลำไส้..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="pvMedChangeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาใหม่หรือยาประจำตัวที่ขาด (เช่น ยาเบาหวาน):</label>
        <input type="text" id="pv_med_change_text" placeholder="เช่น ยาฆ่าเชื้อ ยาเบาหวาน อินซูลิน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div>
      ${renderPvSysHeader('pill', 'text-sky-600', 'การดูแลเบื้องต้นก่อนมาโรงพยาบาล', 'pv_precare_none', "handlePvGroupNone('pv_precare_none',['pv_precare_ors','pv_precare_antiemetic','pv_precare_other_med'],[{wrap:'pvPrecareMedWrap',clearInputs:['pv_precare_med_text']}])", pvWrap('ยังไม่ได้ให้ยา', 'หรือเกลือแร่'))}
      ${renderPvGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pv_precare_ors', onchange: "handlePvItemToggle('pv_precare_none','pv_precare_ors')", title: pvWrap('จิบผงน้ำตาล', 'เกลือแร่ (ORS)') },
        { id: 'pv_precare_antiemetic', onchange: "handlePvItemToggle('pv_precare_none','pv_precare_antiemetic')", title: pvWrap('ให้ยาแก้อาเจียนแล้ว') },
        { id: 'pv_precare_other_med', onchange: "handlePvItemToggle('pv_precare_none','pv_precare_other_med','pvPrecareMedWrap',{inputs:['pv_precare_med_text']})", title: pvWrap('ให้ยาลดไข้หรือ', 'ยาอื่นแล้ว') }
      ])}
      <div id="pvPrecareMedWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาและเวลาที่ให้:</label>
        <input type="text" id="pv_precare_med_text" placeholder="เช่น พาราเซตามอล เวลา 07:00 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">เวลาที่ดื่มนมหรือทานอาหารครั้งสุดท้าย (NPO Time):</label>
        <input type="text" id="pvNpoLastTime" data-universal-time="true" placeholder="เช่น 07:30 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('pvNpoTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPvOpt({ id: 'pvNpoTimeUnknown', onchange: 'handlePvNpoTimeUnknown()', title: pvWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.3 เฉพาะเด็กหญิงอายุ 10-12 ปี -->
  <div id="pvFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="p-3 bg-pink-50 border border-pink-200 rounded-xl text-xs text-slate-800">
      <strong>3.3 เฉพาะเด็กหญิง (อายุ 10–12 ปี):</strong> ข้อมูลประจำเดือนและการตั้งครรภ์ช่วยให้แพทย์เลือกตรวจและให้ยาได้อย่างปลอดภัย
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">สถานะประจำเดือนหรือการตั้งครรภ์:</label>
      ${renderPvGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'pvPregnancyStatus', value: 'premenarche', onchange: "handlePvPregnancyChange('premenarche')", title: pvWrap('ยังไม่เคยมี', 'ประจำเดือน'), compact: true },
        { kind: 'radio', name: 'pvPregnancyStatus', value: 'not_pregnant', onchange: "handlePvPregnancyChange('not_pregnant')", title: pvWrap('มีประจำเดือนปกติ', 'ไม่ได้ตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'pvPregnancyStatus', value: 'pregnant', onchange: "handlePvPregnancyChange('pregnant')", title: pvWrap('กำลังตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'pvPregnancyStatus', value: 'unsure', onchange: "handlePvPregnancyChange('unsure')", title: pvWrap('ไม่แน่ใจ'), compact: true }
      ])}
      <div id="pvPregnancyWeeksWrap" class="hidden mt-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <label class="block text-xs font-semibold text-slate-700 mb-1">อายุครรภ์โดยประมาณ:</label>
        <input type="text" id="pvPregnancyWeeks" placeholder="เช่น 8 สัปดาห์" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">วันแรกของประจำเดือนครั้งสุดท้าย (LMP):</label>
      <input type="text" id="pvLmpDate" data-universal-date="true" placeholder="วว/ดด/ปปปป (dd/mm/yyyy)" class="w-full sm:w-72 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white">
    </div>
  </div>

  <!-- 3.4 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองหรือเด็กต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pv_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PV_FORM_HTML = `
<div id="pediatricVomitingQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_vomiting">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>งดป้อนนมหรืออาหารมื้อใหญ่ระหว่างรอตรวจ:</strong> หากเด็กยังรู้ตัวดีสามารถจิบน้ำหรือผงน้ำตาลเกลือแร่ทีละน้อยได้ แต่หากอาเจียนพุ่งตลอด ปวดท้องมาก หรือซึมให้งดน้ำและอาหารทันที</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> อาเจียนปนเลือดหรือสีเขียวเข้ม, ซึมปลุกไม่ตื่น, ชัก, หายใจหอบแรง, ปากแห้งมากไม่ปัสสาวะหลายชั่วโมง, หรือผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด</p>
      </div>
    </div>
  </div>
  ${PV_CARD1_HTML}
  ${PV_CARD2_HTML}
  ${PV_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_vomiting',
  recordCc: 'pediatric_vomiting',
  titleTh: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
  titleEn: 'Pediatric Vomiting (< 12 yrs)',
  icon: 'frown',
  sectionDomId: 'pediatricVomitingQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="frown" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
  dateFields: ['pvLmpDate'],
  timeFields: ['pvNpoLastTime'],
  branchIds: [
    'pv_vomit_char_other_wrap', 'pvAbdpainBranch', 'pv_abd_young_other_wrap',
    'pv_abd_older_other_wrap', 'pvDiarrheaBranch', 'pvConstipationBranch',
    'pvDkaSubBranch', 'pv_dka_other_wrap', 'pvPerinatalSection',
    'pvPeriGiSurgWrap', 'pvPeriCompWrap', 'pvHeadTraumaWrap', 'pvToxinFbWrap',
    'pvFoodWrap', 'pvSurgeryWrap', 'pvMedChangeWrap', 'pvPrecareMedWrap',
    'pvFemaleSection', 'pvPregnancyWeeksWrap'
  ],
  inputIdsToClear: [
    'pvDurationVal', 'pv_vomit_char_other_text', 'pv_abd_young_other_text',
    'pv_abd_older_other_text', 'pvDiarrheaFreq', 'pvConstipationDays',
    'pv_dka_other_text', 'pv_peri_gi_surg_text', 'pv_peri_comp_text',
    'pv_head_trauma_text', 'pv_toxin_fb_text', 'pv_surgery_text',
    'pv_med_change_text', 'pv_precare_med_text', 'pvNpoLastTime',
    'pvPregnancyWeeks', 'pvLmpDate', 'pv_other_free'
  ],
  formHtml: PV_FORM_HTML,

  algorithm: {
    id: 'pediatric_vomiting',
    schemaCode: 'pediatric_vomiting',
    titleTh: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
    titleEn: 'Pediatric Vomiting (< 12 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Bilious/feculent vomiting, GI bleeding/intussusception, bulging fontanelle/head trauma/seizure/ICP signs, severe dehydration/shock, incarcerated hernia/torsion' },
      { level: 2, criteria: 'Pyloric stenosis in infant <= 3m, RLQ appendicitis, Pediatric DKA / Dengue warning signs, adolescent pregnancy vomiting' },
      { level: 4, criteria: 'Mild acute gastroenteritis or nausea/vomiting with good oral intake, normal urination, and zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPvAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPvFemaleSection(isPvFemaleTitle(arg));
  },

  onSelectForm() {
    applyPvAgeAdaptiveUi(getCurrentPvAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? pvConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPvAgeAdaptiveUi(m !== null ? m : getCurrentPvAgeMonths());
    const isFem = patient && (patient.gender === 'หญิง' || patient.gender === 'ชาย') ? patient.gender === 'หญิง' : undefined;
    syncPvFemaleSection(isFem, m !== null ? m : getCurrentPvAgeMonths());
  },

  resetForm() {
    [
      'pvVomitFreq', 'pvVomitPattern', 'pvInfantFeeding', 'pvInfantUrine',
      'pvToddlerFeeding', 'pvToddlerUrine', 'pvOlderFeeding', 'pvOlderUrine',
      'pvObstipationType', 'pvPregnancyStatus'
    ].forEach(n => setPvRadioVal(n, ''));
    [
      'pvVomitTiming', 'pvVomitChar', 'pvInfantDehy', 'pvToddlerDehy', 'pvOlderDehy',
      'pvAbdYoungLoc', 'pvAbdOlderLoc', 'pvAbdOlderChar', 'pvDiarrheaStool',
      'pvDkaDetails', 'pvFoodSub'
    ].forEach(n => setPvCheckboxGroup(n, []));
    [
      'pv_vomit_char_other_chk', 'pv_infant_dehy_none', 'pv_toddler_dehy_none', 'pv_older_dehy_none',
      'pv_sx_gi_none', 'pv_sx_abdpain', 'pv_abd_young_other_chk', 'pv_abd_older_other_chk',
      'pv_sx_diarrhea', 'pv_sx_distension', 'pv_sx_constipation', 'pv_sx_jaundice', 'pv_sx_umbilical',
      'pv_sx_neuro_none', 'pv_sx_fever', 'pv_sx_seizure', 'pv_sx_poor_perfusion',
      'pv_sx_tachypnea', 'pv_sx_petechiae', 'pv_sx_headache', 'pv_sx_stiff_neck', 'pv_sx_vision_ataxia',
      'pv_sx_gu_none', 'pv_sx_groin_lump', 'pv_sx_scrotal_pain', 'pv_sx_weight_loss_infant',
      'pv_sx_gu_foul', 'pv_sx_gu_turbid', 'pv_sx_gu_dysuria', 'pv_sx_gu_flank',
      'pv_sx_dka', 'pv_dka_other_chk',
      'pv_peri_none', 'pv_peri_preterm', 'pv_peri_nicu', 'pv_peri_gi_surg', 'pv_peri_comp',
      'pv_sx_risk_none', 'pv_risk_head_trauma', 'pv_risk_toxin_fb', 'pv_risk_food',
      'pv_risk_surgery', 'pv_risk_med_change',
      'pv_precare_none', 'pv_precare_ors', 'pv_precare_antiemetic', 'pv_precare_other_med',
      'pvNpoTimeUnknown'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePvBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('pvDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPvAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = pvConvertAgeToMonths(ageVal, ageUnit);
    const { isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPvAgeFlags(ageMonths);
    const isFemale = (ctx.gender === 'หญิง') || (!ctx.gender && isPvFemaleTitle(ctx.patientTitle));

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const rawDur = parseFloat(val('pvDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('pvDurationUnit')?.value || 'hours';

    const feedName = isLte3m ? 'pvInfantFeeding' : (isGt3mTo3y ? 'pvToddlerFeeding' : 'pvOlderFeeding');
    const urineName = isLte3m ? 'pvInfantUrine' : (isGt3mTo3y ? 'pvToddlerUrine' : 'pvOlderUrine');
    const dehyName = isLte3m ? 'pvInfantDehy' : (isGt3mTo3y ? 'pvToddlerDehy' : 'pvOlderDehy');
    const dehyNoneId = isLte3m ? 'pv_infant_dehy_none' : (isGt3mTo3y ? 'pv_toddler_dehy_none' : 'pv_older_dehy_none');

    const abdpain = chk('pv_sx_abdpain');
    const diarrhea = chk('pv_sx_diarrhea');
    const constipation = chk('pv_sx_constipation');
    const dkaScreen = isGt3m && chk('pv_sx_dka');
    const periGiSurg = isLte3m && chk('pv_peri_gi_surg');
    const periComp = isLte3m && chk('pv_peri_comp');
    const riskHeadTrauma = chk('pv_risk_head_trauma');
    const riskToxinFb = chk('pv_risk_toxin_fb');
    const riskFood = chk('pv_risk_food');
    const riskSurgery = chk('pv_risk_surgery');
    const riskMedChange = chk('pv_risk_med_change');
    const precareOtherMed = chk('pv_precare_other_med');
    const npoTimeUnknown = chk('pvNpoTimeUnknown');

    const allowFemaleData = isFemale && (ageMonths === null || ageMonths >= PV_FEMALE_MIN_MONTHS);
    const pregnancyStatus = allowFemaleData ? (getPvRadioVal('pvPregnancyStatus') || '') : 'not_applicable';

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
      chief_complaint: 'pediatric_vomiting',
      chief_complaint_title: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      vomitFreq: getPvRadioVal('pvVomitFreq') || '',
      vomitPattern: getPvRadioVal('pvVomitPattern') || '',
      vomitTimings: getPvCheckedVals('pvVomitTiming'),
      vomitChars: getPvCheckedVals('pvVomitChar'),
      vomitCharOtherText: chk('pv_vomit_char_other_chk') ? val('pv_vomit_char_other_text') : '',
      feedingStatus: getPvRadioVal(feedName) || '',
      urineStatus: getPvRadioVal(urineName) || '',
      dehyNone: chk(dehyNoneId),
      dehySigns: getPvCheckedVals(dehyName),
      pvGiNone: chk('pv_sx_gi_none'),
      abdpain,
      abdYoungLocs: (abdpain && isLte3y) ? getPvCheckedVals('pvAbdYoungLoc') : [],
      abdYoungOtherText: (abdpain && isLte3y && chk('pv_abd_young_other_chk')) ? val('pv_abd_young_other_text') : '',
      abdOlderLocs: (abdpain && isGt3y) ? getPvCheckedVals('pvAbdOlderLoc') : [],
      abdOlderOtherText: (abdpain && isGt3y && chk('pv_abd_older_other_chk')) ? val('pv_abd_older_other_text') : '',
      abdOlderChars: (abdpain && isGt3y) ? getPvCheckedVals('pvAbdOlderChar') : [],
      diarrhea,
      diarrheaFreq: diarrhea ? (parseInt(val('pvDiarrheaFreq'), 10) || 1) : 0,
      diarrheaStools: diarrhea ? getPvCheckedVals('pvDiarrheaStool') : [],
      abdDistension: chk('pv_sx_distension'),
      constipation,
      constipationDays: constipation ? (parseInt(val('pvConstipationDays'), 10) || null) : null,
      obstipationType: constipation ? (getPvRadioVal('pvObstipationType') || '') : '',
      jaundice: chk('pv_sx_jaundice'),
      umbilicalRed: isLte3m && chk('pv_sx_umbilical'),
      pvNeuroNone: chk('pv_sx_neuro_none'),
      fever: chk('pv_sx_fever'),
      seizure: chk('pv_sx_seizure'),
      poorPerfusion: chk('pv_sx_poor_perfusion'),
      tachypnea: chk('pv_sx_tachypnea'),
      petechiaeBleeding: isGt3m && chk('pv_sx_petechiae'),
      severeHeadache: isGt3y && chk('pv_sx_headache'),
      stiffNeck: isGt3y && chk('pv_sx_stiff_neck'),
      visionAtaxia: isGt3y && chk('pv_sx_vision_ataxia'),
      pvGuNone: chk('pv_sx_gu_none'),
      groinLump: chk('pv_sx_groin_lump'),
      scrotalPain: chk('pv_sx_scrotal_pain'),
      weightLossInfant: isLte3m && chk('pv_sx_weight_loss_infant'),
      guFoulSmell: isLte3y && chk('pv_sx_gu_foul'),
      guTurbidInfant: isLte3y && chk('pv_sx_gu_turbid'),
      guDysuria: isGt3y && chk('pv_sx_gu_dysuria'),
      guFlankPain: isGt3y && chk('pv_sx_gu_flank'),
      dkaScreen,
      dkaDetails: dkaScreen ? getPvCheckedVals('pvDkaDetails') : [],
      dkaOtherText: (dkaScreen && chk('pv_dka_other_chk')) ? val('pv_dka_other_text') : '',
      pvPeriNone: isLte3m && chk('pv_peri_none'),
      periPreterm: isLte3m && chk('pv_peri_preterm'),
      periNicu: isLte3m && chk('pv_peri_nicu'),
      periGiSurg,
      periGiSurgText: periGiSurg ? val('pv_peri_gi_surg_text') : '',
      periComp,
      periCompText: periComp ? val('pv_peri_comp_text') : '',
      pvRiskNone: chk('pv_sx_risk_none'),
      riskHeadTrauma,
      headTraumaText: riskHeadTrauma ? val('pv_head_trauma_text') : '',
      riskToxinFb,
      toxinFbText: riskToxinFb ? val('pv_toxin_fb_text') : '',
      riskFood,
      foodSubs: riskFood ? getPvCheckedVals('pvFoodSub') : [],
      riskSurgery,
      surgeryText: riskSurgery ? val('pv_surgery_text') : '',
      riskMedChange,
      medChangeText: riskMedChange ? val('pv_med_change_text') : '',
      precareNone: chk('pv_precare_none'),
      precareOrs: chk('pv_precare_ors'),
      precareAntiemetic: chk('pv_precare_antiemetic'),
      precareOtherMed,
      precareMedText: precareOtherMed ? val('pv_precare_med_text') : '',
      npoTimeUnknown,
      npoLastTime: !npoTimeUnknown ? val('pvNpoLastTime') : '',
      pregnancyStatus,
      pregnancyWeeks: (allowFemaleData && pregnancyStatus === 'pregnant') ? val('pvPregnancyWeeks') : '',
      lmpDate: allowFemaleData ? val('pvLmpDate') : '',
      otherSymptomsFree: val('pv_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricVomitingOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = pvConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPvAgeAdaptiveUi(ageMonths);
    const { isLte3m, isGt3mTo3y } = getPvAgeFlags(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePvBranch(wrapId, Boolean(v));
    };

    setElVal('pvDurationVal', patient.durationVal ?? '');
    setElVal('pvDurationUnit', patient.durationUnit || 'hours');
    setPvRadioVal('pvVomitFreq', patient.vomitFreq);
    setPvRadioVal('pvVomitPattern', patient.vomitPattern);
    setPvCheckboxGroup('pvVomitTiming', patient.vomitTimings);
    setPvCheckboxGroup('pvVomitChar', patient.vomitChars);
    setElChk('pv_vomit_char_other_chk', Boolean(patient.vomitCharOtherText), 'pv_vomit_char_other_wrap');
    setElVal('pv_vomit_char_other_text', patient.vomitCharOtherText || '');

    const feedName = isLte3m ? 'pvInfantFeeding' : (isGt3mTo3y ? 'pvToddlerFeeding' : 'pvOlderFeeding');
    const urineName = isLte3m ? 'pvInfantUrine' : (isGt3mTo3y ? 'pvToddlerUrine' : 'pvOlderUrine');
    const dehyName = isLte3m ? 'pvInfantDehy' : (isGt3mTo3y ? 'pvToddlerDehy' : 'pvOlderDehy');
    const dehyNoneId = isLte3m ? 'pv_infant_dehy_none' : (isGt3mTo3y ? 'pv_toddler_dehy_none' : 'pv_older_dehy_none');
    setPvRadioVal(feedName, patient.feedingStatus);
    setPvRadioVal(urineName, patient.urineStatus);
    setElChk(dehyNoneId, patient.dehyNone);
    setPvCheckboxGroup(dehyName, patient.dehySigns);

    setElChk('pv_sx_gi_none', patient.pvGiNone);
    setElChk('pv_sx_abdpain', patient.abdpain, 'pvAbdpainBranch');
    if (patient.abdpain) {
      setPvCheckboxGroup('pvAbdYoungLoc', patient.abdYoungLocs);
      setElChk('pv_abd_young_other_chk', Boolean(patient.abdYoungOtherText), 'pv_abd_young_other_wrap');
      setElVal('pv_abd_young_other_text', patient.abdYoungOtherText || '');
      setPvCheckboxGroup('pvAbdOlderLoc', patient.abdOlderLocs);
      setElChk('pv_abd_older_other_chk', Boolean(patient.abdOlderOtherText), 'pv_abd_older_other_wrap');
      setElVal('pv_abd_older_other_text', patient.abdOlderOtherText || '');
      setPvCheckboxGroup('pvAbdOlderChar', patient.abdOlderChars);
    }
    setElChk('pv_sx_diarrhea', patient.diarrhea, 'pvDiarrheaBranch');
    if (patient.diarrhea) {
      setElVal('pvDiarrheaFreq', patient.diarrheaFreq || '');
      setPvCheckboxGroup('pvDiarrheaStool', patient.diarrheaStools);
    }
    setElChk('pv_sx_distension', patient.abdDistension);
    setElChk('pv_sx_constipation', patient.constipation, 'pvConstipationBranch');
    if (patient.constipation) {
      setElVal('pvConstipationDays', patient.constipationDays ?? '');
      setPvRadioVal('pvObstipationType', patient.obstipationType);
    }
    setElChk('pv_sx_jaundice', patient.jaundice);
    setElChk('pv_sx_umbilical', patient.umbilicalRed);

    [
      ['pv_sx_neuro_none', patient.pvNeuroNone], ['pv_sx_fever', patient.fever], ['pv_sx_seizure', patient.seizure],
      ['pv_sx_poor_perfusion', patient.poorPerfusion], ['pv_sx_tachypnea', patient.tachypnea],
      ['pv_sx_petechiae', patient.petechiaeBleeding], ['pv_sx_headache', patient.severeHeadache],
      ['pv_sx_stiff_neck', patient.stiffNeck], ['pv_sx_vision_ataxia', patient.visionAtaxia],
      ['pv_sx_gu_none', patient.pvGuNone], ['pv_sx_groin_lump', patient.groinLump], ['pv_sx_scrotal_pain', patient.scrotalPain],
      ['pv_sx_weight_loss_infant', patient.weightLossInfant], ['pv_sx_gu_foul', patient.guFoulSmell],
      ['pv_sx_gu_turbid', patient.guTurbidInfant], ['pv_sx_gu_dysuria', patient.guDysuria], ['pv_sx_gu_flank', patient.guFlankPain],
      ['pv_peri_none', patient.pvPeriNone], ['pv_peri_preterm', patient.periPreterm], ['pv_peri_nicu', patient.periNicu],
      ['pv_sx_risk_none', patient.pvRiskNone], ['pv_precare_none', patient.precareNone],
      ['pv_precare_ors', patient.precareOrs], ['pv_precare_antiemetic', patient.precareAntiemetic]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('pv_sx_dka', patient.dkaScreen, 'pvDkaSubBranch');
    if (patient.dkaScreen) {
      setPvCheckboxGroup('pvDkaDetails', patient.dkaDetails);
      setElChk('pv_dka_other_chk', Boolean(patient.dkaOtherText), 'pv_dka_other_wrap');
      setElVal('pv_dka_other_text', patient.dkaOtherText || '');
    }

    setElChk('pv_peri_gi_surg', patient.periGiSurg, 'pvPeriGiSurgWrap');
    setElVal('pv_peri_gi_surg_text', patient.periGiSurgText || '');
    setElChk('pv_peri_comp', patient.periComp, 'pvPeriCompWrap');
    setElVal('pv_peri_comp_text', patient.periCompText || '');

    setElChk('pv_risk_head_trauma', patient.riskHeadTrauma, 'pvHeadTraumaWrap');
    setElVal('pv_head_trauma_text', patient.headTraumaText || '');
    setElChk('pv_risk_toxin_fb', patient.riskToxinFb, 'pvToxinFbWrap');
    setElVal('pv_toxin_fb_text', patient.toxinFbText || '');
    setElChk('pv_risk_food', patient.riskFood, 'pvFoodWrap');
    setPvCheckboxGroup('pvFoodSub', patient.foodSubs);
    setElChk('pv_risk_surgery', patient.riskSurgery, 'pvSurgeryWrap');
    setElVal('pv_surgery_text', patient.surgeryText || '');
    setElChk('pv_risk_med_change', patient.riskMedChange, 'pvMedChangeWrap');
    setElVal('pv_med_change_text', patient.medChangeText || '');
    setElChk('pv_precare_other_med', patient.precareOtherMed, 'pvPrecareMedWrap');
    setElVal('pv_precare_med_text', patient.precareMedText || '');

    setElChk('pvNpoTimeUnknown', patient.npoTimeUnknown);
    setElVal('pvNpoLastTime', patient.npoTimeUnknown ? '' : (patient.npoLastTime || ''));

    const isFem = patient.gender === 'หญิง';
    syncPvFemaleSection(isFem, ageMonths);
    if (isFem && (ageMonths === null || ageMonths >= PV_FEMALE_MIN_MONTHS)) {
      setPvRadioVal('pvPregnancyStatus', patient.pregnancyStatus);
      handlePvPregnancyChange(patient.pregnancyStatus);
      setElVal('pvPregnancyWeeks', patient.pregnancyWeeks || '');
      setElVal('pvLmpDate', patient.lmpDate || '');
    }

    setElVal('pv_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricVomitingRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricVomitingRedFlags,
  updateOutputs: updatePediatricVomitingOutputs,

  seedPatients: [
    {
      id: 'case-pv-01',
      queue_number: 'P1-031',
      hn: '6793101',
      name: 'ด.ช.ต้นกล้า รักษ์ไทย',
      age: 1,
      ageUnit: 'months',
      weightKg: 3.9,
      gender: 'ชาย',
      chief_complaint: 'pediatric_vomiting',
      chief_complaint_title: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T06:00:00.000Z',
      durationVal: 3,
      durationUnit: 'days',
      vomitFreq: 'gt_6',
      vomitPattern: 'projectile',
      vomitTimings: ['postprandial_immediate'],
      vomitChars: ['milk_food'],
      feedingStatus: 'hungry_after_vomit',
      urineStatus: 'decreased',
      dehyNone: false,
      dehySigns: ['dry_no_tears'],
      pvGiNone: true,
      pvNeuroNone: true,
      pvGuNone: false,
      weightLossInfant: true,
      pvPeriNone: true,
      pvRiskNone: true,
      precareNone: true,
      npoLastTime: '05:30',
      otherSymptomsFree: 'อาเจียนพุ่งแรงหลังดูดนมทันทีทุกมื้อ เสร็จแล้วร้องหิวอยากดูดนมต่อ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pv-02',
      queue_number: 'P2-032',
      hn: '6793102',
      name: 'ด.ญ.กานดา ใจเย็น',
      age: 11,
      ageUnit: 'months',
      weightKg: 8.8,
      gender: 'หญิง',
      chief_complaint: 'pediatric_vomiting',
      chief_complaint_title: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T06:15:00.000Z',
      durationVal: 7,
      durationUnit: 'hours',
      vomitFreq: '3_to_5',
      vomitPattern: 'nausea_first',
      vomitTimings: ['constant_fasting'],
      vomitChars: ['bilious_green'],
      feedingStatus: 'refusing',
      urineStatus: 'anuria',
      dehyNone: false,
      dehySigns: ['legs_up_lethargic', 'lethargic'],
      pvGiNone: false,
      abdpain: true,
      abdYoungLocs: ['cannot_localize'],
      abdDistension: true,
      pvNeuroNone: true,
      pvGuNone: true,
      pvRiskNone: true,
      precareNone: true,
      npoLastTime: '04:00',
      otherSymptomsFree: 'อาเจียนเป็นสีเขียวเข้ม ร้องไห้งอขาสลับซึมลงมาก ไม่ปัสสาวะตั้งแต่เมื่อคืน',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pv-03',
      queue_number: 'P3-033',
      hn: '6793103',
      name: 'ด.ช.กฤติน สุขสันต์',
      age: 8,
      ageUnit: 'years',
      weightKg: 26,
      gender: 'ชาย',
      chief_complaint: 'pediatric_vomiting',
      chief_complaint_title: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T06:30:00.000Z',
      durationVal: 12,
      durationUnit: 'hours',
      vomitFreq: '3_to_5',
      vomitPattern: 'projectile',
      vomitTimings: ['morning_waking'],
      vomitChars: ['clear_fluid', 'milk_food'],
      feedingStatus: 'decreased',
      urineStatus: 'normal',
      dehyNone: true,
      pvGiNone: true,
      pvNeuroNone: false,
      severeHeadache: true,
      visionAtaxia: true,
      pvGuNone: true,
      pvRiskNone: false,
      riskHeadTrauma: true,
      headTraumaText: 'ตกจากจักรยานศีรษะกระแทกพื้นเมื่อเย็นวาน',
      precareNone: true,
      npoLastTime: '06:00',
      otherSymptomsFree: 'ตื่นเช้าปวดหัวมาก เดินเซ แล้วอาเจียนพุ่ง',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pv-04',
      queue_number: 'P4-034',
      hn: '6793104',
      name: 'ด.ญ.ณิชาภา พูลสุข',
      age: 5,
      ageUnit: 'years',
      weightKg: 18.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_vomiting',
      chief_complaint_title: 'คลื่นไส้ / อาเจียน ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T06:45:00.000Z',
      durationVal: 6,
      durationUnit: 'hours',
      vomitFreq: '1_to_2',
      vomitPattern: 'nausea_first',
      vomitTimings: ['postprandial_1_3h'],
      vomitChars: ['milk_food'],
      feedingStatus: 'decreased',
      urineStatus: 'normal',
      dehyNone: true,
      pvGiNone: false,
      diarrhea: true,
      diarrheaFreq: 2,
      diarrheaStools: ['loose_mushy'],
      pvNeuroNone: true,
      pvGuNone: true,
      pvRiskNone: true,
      precareOrs: true,
      npoLastTime: '06:10',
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
