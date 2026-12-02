// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 34_pediatric_fever.js
// อาการนำ: ไข้ ในเด็กอายุ < 5 ปี (Pediatric Fever < 5 yrs)
// อิงโครงสร้าง Gold Standard 2-Card UI/UX (04_fever.js) + Age-Adaptive 4 ช่วงอายุย่อย
// + Uniform Typography Scaling + Zero Default Bias + Core Guard TDD 100%
// =========================================================================

// --- Lookup Dictionaries (Zero Raw Enum Leaks: C-AP14) ---
const PF_LABELS = {
  ageStage: {
    lt_28d: 'ทารกแรกเกิด (≤ 28 วัน)',
    '1_to_3m': 'ทารกเล็ก (> 28 วัน – ≤ 3 เดือน)',
    '3_to_12m': 'ทารก (> 3 – ≤ 12 เดือน)',
    '1_to_5y': 'เด็กเล็ก (> 1 – 5 ปี)'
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
  pattern: {
    chills_and_rigor: 'ไข้ ตัวสั่น / มือเท้าเย็น',
    continuous_high: 'ไข้สูงลอย ตลอดทั้งวัน',
    intermittent: 'ไข้เป็นๆ หายๆ',
    low_grade: 'ไข้ต่ำๆ ตัวรุมๆ',
    unspecified: 'ไม่ได้ระบุลักษณะไข้'
  },
  antipyreticTaken: {
    taken: 'ป้อนยาลดไข้แล้ว',
    not_taken: 'ยังไม่ได้ป้อนยา',
    unspecified: 'ไม่ได้ระบุการป้อนยาลดไข้'
  },
  antipyreticResp: {
    temporary_relief: 'ไข้ลดลงชั่วคราว',
    refractory: 'ไข้ไม่ลดลงเลย',
    unspecified: 'ไม่ได้ระบุผลหลังป้อนยา'
  },
  antipyreticType: {
    paracetamol: 'พาราเซตามอล (ยาน้ำ/เม็ด)',
    ibuprofen: 'ยาลดไข้สูง (กลุ่มไอบูโพรเฟน)',
    unknown_med: 'ไม่ทราบชื่อยา'
  },
  tempMeasured: {
    measured: 'ได้วัดไข้ก่อนมา รพ.',
    not_measured: 'ไม่ได้วัดไข้',
    unspecified: 'ไม่ได้ระบุการวัดไข้'
  },
  infantFeeding: {
    normal: 'ดูดนมได้ปกติ',
    decreased: 'ดูดนมลดลงมากกว่าครึ่ง',
    refusing: 'ไม่ยอมดูดนม / ดูดอ่อนแรง',
    unspecified: 'ไม่ได้ระบุการดูดนม'
  },
  childFeeding: {
    normal: 'กินอาหาร/ดื่มนมได้ใกล้เคียงปกติ',
    decreased: 'กินลดลง แต่ยังจิบน้ำหรือนมได้',
    refusing: 'ไม่ยอมกินดื่มเลย / อาเจียนออกหมด',
    unspecified: 'ไม่ได้ระบุการกินอาหาร/ดื่มนม'
  },
  infantUrine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง',
    unspecified: 'ไม่ได้ระบุจำนวนผ้าอ้อมเปียก'
  },
  childUrine: {
    normal: 'ปัสสาวะปกติ',
    decreased: 'ปัสสาวะน้อยลง / สีเข้มมาก',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง',
    unspecified: 'ไม่ได้ระบุการปัสสาวะ'
  },
  infantActivity: {
    alert: 'ตื่นดี ร้องเสียงดังปกติ',
    irritable_lethargic: 'งอแงปลอบไม่หยุด / ร้องเสียงแหลม',
    unresponsive_floppy: 'ซึม ปลุกตื่นยาก / ตัวอ่อนปวกเปียก',
    unspecified: 'ไม่ได้ระบุระดับความรู้สึกตัว'
  },
  childActivity: {
    alert: 'ยังเล่นได้เมื่อไข้ลด',
    irritable_lethargic: 'ซึมลง งอแง ไม่เล่น',
    unresponsive_floppy: 'ซึมมาก ปลุกตื่นยาก / ไม่ตอบสนอง',
    unspecified: 'ไม่ได้ระบุความร่าเริง'
  },
  coughDetail: {
    dry: 'ไอแห้งๆ',
    phlegm: 'ไอมีเสมหะ/ครืดคราด',
    barking: 'ไอเสียงก้องคล้ายสุนัขเห่า',
    paroxysmal: 'ไอเป็นชุดจนหน้าแดง/อาเจียน'
  },
  dyspneaDetail: {
    retractions: 'หายใจแรงอกบุ๋ม / ปีกจมูกบาน',
    wheezing: 'หายใจมีเสียงวี้ด',
    stridor: 'หายใจมีเสียงฮืดตอนหายใจเข้า',
    cyanosis: 'ปากหรือตัวเขียวคล้ำ'
  },
  entEarDetail: {
    sore_throat: 'บอกเจ็บคอ / ไม่ยอมกินของแข็ง',
    drooling: 'กลืนไม่ได้ / น้ำลายไหลย้อยตลอด',
    ear_pulling: 'ดึงหู / ร้องเจ็บหู',
    ear_discharge: 'มีน้ำหรือหนองไหลจากหู'
  },
  vomitContent: {
    milk_food: 'นมหรืออาหาร',
    bilious_green: 'สีเขียวปนเหลือง (น้ำดี)',
    bloody_coffee: 'ปนเลือด / สีดำคล้ายกาแฟ',
    projectile: 'อาเจียนพุ่งแรงทุกครั้งหลังกิน'
  },
  diarrheaStool: {
    watery: 'เหลวเป็นน้ำ',
    loose_mushy: 'เละๆ',
    bloody_mucus: 'มีมูกเลือดปน',
    melena_tarry: 'สีดำหนืด'
  },
  abdpainDetail: {
    intermittent_knees_up: 'ร้องไห้งอขาเป็นพักๆ',
    rlq_bent: 'ปวดท้องน้อยขวา / เดินตัวงอ',
    diffuse_guarding: 'ปวดทั่วท้อง / แตะหน้าท้องไม่ได้'
  },
  seizureDetail: {
    prolonged_gt5m: 'ชักนานเกิน 5–15 นาที',
    recurrent_24h: 'ชักซ้ำเกิน 1 ครั้งใน 24 ชม.',
    focal_unilateral: 'ชักกระตุกเฉพาะข้างใดข้างหนึ่ง',
    postictal_lethargy: 'หลังหยุดชักยังซึมไม่ตื่นดี'
  },
  rashDetail: {
    maculopapular: 'ผื่นแดงจุดเล็กตามตัว/หน้า',
    hfmd_vesicles: 'ตุ่มใสที่มือ เท้า หรือในปาก',
    erythroderma_peeling: 'ผื่นแดงเป็นปื้น/ลอก'
  },
  limbDetail: {
    cellulitis_abscess: 'ผิวหนังบวมแดง ร้อน / มีฝีหนอง',
    refuse_move_limb: 'ไม่ยอมขยับแขนขา / ไม่ยอมเดินลงน้ำหนัก'
  },
  kawasakiDetail: {
    conjunctivitis: 'ตาแดง 2 ข้างไม่มีขี้ตา',
    oral_changes: 'ปากแดงแห้งแตก / ลิ้นแดง',
    extremity_swelling: 'มือเท้าบวมแดง',
    cervical_node: 'ก้อนบวมที่คอ (ต่อมน้ำเหลือง)'
  },
  hostRiskSub: {
    recent_hosp: 'เคยนอน รพ. ใน 3 เดือน',
    immunosuppressed: 'ได้รับยากดภูมิคุ้มกัน',
    indwelling_postop: 'คาสายสวน / เพิ่งผ่าตัด'
  },
  hospStatus: {
    complete: 'มีประวัติกับ รพ.ราชบุรี ครบถ้วน (ดึงข้อมูลเดิมจากระบบ)',
    additional: 'มีประวัติกับ รพ.ราชบุรี และขอให้ข้อมูลเพิ่มเติม',
    self: 'ขอให้ข้อมูลด้วยตนเองทั้งหมด',
    incomplete: 'มีประวัติเดิมแต่จำรายละเอียดยาไม่ครบ',
    none: 'ผู้ป่วยใหม่ / ไม่มีประวัติที่นี่',
    unspecified: 'ไม่ได้ระบุ'
  }
};

// --- Age Resolution & Adaptive Helpers ---
function pfConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

const PF_NEONATAL_MAX_MONTHS = 28 / 30 + 1e-6; // ≤ 28 วัน (29–30 วัน และ 1 เดือน จัดเป็นทารกเล็ก)
const PF_YOUNG_INFANT_MAX_MONTHS = 3;          // ≤ 3 เดือน
const PF_INFANT_MAX_MONTHS = 12;               // ≤ 12 เดือน (≤ 1 ปี)

function resolvePfAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '1_to_5y';
  if (ageMonths <= PF_NEONATAL_MAX_MONTHS) return 'lt_28d';
  if (ageMonths <= PF_YOUNG_INFANT_MAX_MONTHS) return '1_to_3m';
  if (ageMonths <= PF_INFANT_MAX_MONTHS) return '3_to_12m';
  return '1_to_5y';
}

function getPfAgeFlags(ageMonths) {
  const stage = resolvePfAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  return {
    stage,
    isNeonate: valid && ageMonths <= PF_NEONATAL_MAX_MONTHS,
    isLte3m: valid && ageMonths <= PF_YOUNG_INFANT_MAX_MONTHS,
    isLte1y: valid && ageMonths <= PF_INFANT_MAX_MONTHS
  };
}

function getCurrentPfAgeMonths() {
  if (typeof document === 'undefined') return 24;
  const val = document.getElementById('patientAgeInput')?.value;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  const m = pfConvertAgeToMonths(val, unit);
  return m !== null ? m : 24;
}

// --- DOM Helpers (Scoped pf* Handlers — Zero Missing DOM IDs) ---
function togglePfBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPfRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPfRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPfCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPfCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPfNone(noneId) {
  const el = typeof document !== 'undefined' ? document.getElementById(noneId) : null;
  if (el) el.checked = false;
}

function clearPfChk(id, wrapId, textIds = [], names = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePfBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPfCheckboxGroup(n, []));
}

function handlePfOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePfBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePfAntipyreticTakenChange(val) {
  const current = val || getPfRadioVal('pfAntipyreticTaken');
  const isTaken = current === 'taken';
  togglePfBranch('pfAntipyreticBranch', isTaken);
  if (!isTaken) {
    setPfRadioVal('pfAntipyreticResponse', '');
    setPfCheckboxGroup('pfAntipyreticTypes', []);
    const tInp = document.getElementById('pfAntipyreticLastTime');
    const tUnk = document.getElementById('pfAntipyreticTimeUnknown');
    const dInp = document.getElementById('pfAntipyreticDoseText');
    if (tInp) tInp.value = '';
    if (tUnk) tUnk.checked = false;
    if (dInp) dInp.value = '';
  }
}

function handlePfAntipyreticTimeUnknownToggle(el) {
  const inp = document.getElementById('pfAntipyreticLastTime');
  if (el && el.checked && inp) inp.value = '';
}

function handlePfAntipyreticTimeInput() {
  const inp = document.getElementById('pfAntipyreticLastTime');
  const unk = document.getElementById('pfAntipyreticTimeUnknown');
  if (inp && inp.value.trim() && unk) unk.checked = false;
}

function handlePfTempMeasuredChange(val) {
  const current = val || getPfRadioVal('pfTempMeasured');
  const isMeasured = current === 'measured';
  togglePfBranch('pfMaxTempWrap', isMeasured);
  if (!isMeasured) {
    const inp = document.getElementById('pfMaxTempVal');
    const unk = document.getElementById('pfMaxTempUnknown');
    if (inp) inp.value = '';
    if (unk) unk.checked = false;
  }
}

function handlePfMaxTempUnknownToggle(el) {
  const inp = document.getElementById('pfMaxTempVal');
  if (el && el.checked && inp) inp.value = '';
}

function handlePfMaxTempInput() {
  const inp = document.getElementById('pfMaxTempVal');
  const unk = document.getElementById('pfMaxTempUnknown');
  if (inp && inp.value.trim() && unk) unk.checked = false;
}

function handlePfGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePfBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPfCheckboxGroup(n, []));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePfItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) clearPfNone(noneId);
  if (branchId) togglePfBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPfCheckboxGroup(n, []));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePfBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

// --- Age-Adaptive UI Controller (4 Sub-Stages, Auto-Clears Hidden Selections) ---
function applyPfAgeAdaptiveUi(ageMonths) {
  const { stage, isLte3m, isLte1y } = getPfAgeFlags(ageMonths);
  const isGt3mTo5y = !isLte3m;
  const isGt1To5y = !isLte1y;

  const badgeText = document.getElementById('pfAgeStageBadgeText');
  const stageDescMap = {
    lt_28d: 'ชุดคำถาม: ทารกแรกเกิด (≤ 28 วัน)',
    '1_to_3m': 'ชุดคำถาม: ทารกเล็ก (> 28 วัน – ≤ 3 เดือน)',
    '3_to_12m': 'ชุดคำถาม: ทารก (> 3 – ≤ 12 เดือน)',
    '1_to_5y': 'ชุดคำถาม: เด็กเล็ก (> 1 – 5 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['1_to_5y'];

  // Card 1.4 General Status
  togglePfBranch('pfGeneralInfantWrap', isLte3m);
  togglePfBranch('pfGeneralChildWrap', isGt3mTo5y);
  togglePfBranch('pfDiaperHint3to12m', isGt3mTo5y && isLte1y);
  if (!isLte3m) {
    ['pfInfantFeeding', 'pfInfantUrine', 'pfInfantActivity'].forEach(n => setPfRadioVal(n, ''));
  }
  if (!isGt3mTo5y) {
    ['pfChildFeeding', 'pfChildUrine', 'pfChildActivity'].forEach(n => setPfRadioVal(n, ''));
  }

  // Card 2.1 Resp & ENT
  togglePfBranch('pf_card_apnea_grunting', isLte3m);
  togglePfBranch('pf_card_ent_ear', isGt3mTo5y);
  togglePfBranch('pf_card_cough_barking', isGt3mTo5y);
  if (!isLte3m) clearPfChk('pf_sx_apnea_grunting');
  if (!isGt3mTo5y) {
    clearPfChk('pf_sx_ent_ear', 'pfEntEarBranch', [], ['pfEntEarDetail']);
    const barkCb = typeof document.querySelector === 'function' ? document.querySelector('input[name="pfCoughDetail"][value="barking"]') : null;
    if (barkCb) barkCb.checked = false;
  }

  // Card 2.2 GI
  togglePfBranch('pf_card_neo_jaundice_umb', isLte3m);
  togglePfBranch('pf_card_abdpain_child', isGt3mTo5y);
  if (!isLte3m) clearPfChk('pf_sx_neo_jaundice_umb');
  if (!isGt3mTo5y) {
    clearPfChk('pf_sx_abdpain', 'pfAbdpainBranch', ['pf_abdpain_other_text'], ['pfAbdpainDetail']);
    clearPfChk('pf_abdpain_other_chk', 'pf_abdpain_other_wrap');
  }

  // Card 2.3 Neuro (<= 1y vs > 1-5y)
  togglePfBranch('pf_card_fontanelle', isLte1y);
  togglePfBranch('pf_card_high_cry_hypotonia', isLte1y);
  togglePfBranch('pf_card_stiff_neck', isGt1To5y);
  togglePfBranch('pf_card_headache_confusion', isGt1To5y);
  if (!isLte1y) {
    clearPfChk('pf_sx_fontanelle');
    clearPfChk('pf_sx_high_cry_hypotonia');
  }
  if (!isGt1To5y) {
    clearPfChk('pf_sx_stiff_neck');
    clearPfChk('pf_sx_headache_confusion');
  }

  // Card 2.4 Kawasaki card (> 3m-5y; note poor perfusion is visible across ALL <= 5y!)
  togglePfBranch('pf_card_kawasaki', isGt3mTo5y);
  if (!isGt3mTo5y) clearPfChk('pf_sx_kawasaki', 'pfKawasakiBranch', [], ['pfKawasakiDetail']);

  // Card 2.5 Urinary (<= 1y vs > 1-5y)
  togglePfBranch('pfGuInfantWrap', isLte1y);
  togglePfBranch('pfGuChildWrap', isGt1To5y);
  if (!isLte1y) ['pf_sx_gu_foul', 'pf_sx_gu_turbid_infant', 'pf_sx_gu_cry'].forEach(id => clearPfChk(id));
  if (!isGt1To5y) ['pf_sx_gu_dysuria', 'pf_sx_gu_freq', 'pf_sx_gu_turbid_child', 'pf_sx_gu_flank'].forEach(id => clearPfChk(id));

  // Card 2.6 Perinatal block (<= 3m only)
  togglePfBranch('pfPerinatalGroup', isLte3m);
  if (!isLte3m) {
    ['pf_peri_preterm', 'pf_peri_nicu', 'pf_peri_hsv'].forEach(id => clearPfChk(id));
    clearPfChk('pf_peri_complication', 'pfPeriCompWrap', ['pf_peri_comp_text']);
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function pfWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPfOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}"` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}"` : '';
  const nameAttr = opt.name ? `name="${opt.name}"` : '';
  const valAttr = opt.value !== undefined ? `value="${opt.value}"` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}"` : '';
  const spanCls = opt.colSpan2 ? ' sm:col-span-2' : (opt.colSpan4 ? ' col-span-2 sm:col-span-4' : '');
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr} class="selectable-card ${bgCls}flex ${opt.desc ? 'items-start' : 'items-center'} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr} ${nameAttr} ${valAttr} ${chgAttr} class="${opt.desc ? 'mt-0.5 ' : ''}text-medical-600 focus:ring-medical-500 h-4 w-4 rounded flex-shrink-0">${bodyHtml}</label>`;
}

function renderPfGrid(colsCls, opts) {
  return `<div class="grid ${colsCls} gap-2.5">${opts.map(renderPfOpt).join('')}</div>`;
}

function renderPfSysHeader(icon, iconColorCls, title, noneId, noneHandler, noneLabel = 'ไม่มีอาการในหมวดนี้') {
  return `<div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
    <span class="text-xs sm:text-sm font-bold text-slate-800 flex items-center">
      <i data-lucide="${icon}" class="w-4 h-4 mr-1.5 ${iconColorCls}"></i> ${title}
    </span>
    <label class="inline-flex items-center px-2.5 py-1 rounded-lg border border-slate-200 hover:border-medical-300 bg-slate-50 cursor-pointer transition select-none">
      <input type="checkbox" id="${noneId}" onchange="${noneHandler}" class="h-3.5 w-3.5 rounded text-medical-600 focus:ring-medical-500 flex-shrink-0">
      <span class="ml-2 text-xs font-semibold text-slate-800 whitespace-nowrap">${noneLabel}</span>
    </label>
  </div>`;
}

// --- Red Flag Evaluator (Pediatric Fever < 5 yrs) ---
function evaluatePediatricFeverRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = pfConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isNeonate, isLte3m } = getPfAgeFlags(ageMonths);
  const durValNum = parseFloat(patient.durationVal) || 0;
  const durUnit = patient.durationUnit || 'days';
  const durInDays = durUnit === 'years' ? durValNum * 365 : (durUnit === 'months' ? durValNum * 30 : (durUnit === 'weeks' ? durValNum * 7 : (durUnit === 'hours' ? durValNum / 24 : (durUnit === 'minutes' ? durValNum / 1440 : durValNum))));
  const antiTypes = Array.isArray(patient.pfAntipyreticTypes) ? patient.pfAntipyreticTypes : [];
  const dyspneaDetails = Array.isArray(patient.dyspneaDetails) ? patient.dyspneaDetails : [];
  const entEarDetails = Array.isArray(patient.entEarDetails) ? patient.entEarDetails : [];
  const vomitContents = Array.isArray(patient.vomitContents) ? patient.vomitContents : [];
  const diarrheaStools = Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : [];
  const abdpainDetails = Array.isArray(patient.abdpainDetails) ? patient.abdpainDetails : [];
  const seizureDetails = Array.isArray(patient.seizureDetails) ? patient.seizureDetails : [];
  const limbDetails = Array.isArray(patient.limbDetails) ? patient.limbDetails : [];
  const kawasakiDetails = Array.isArray(patient.kawasakiDetails) ? patient.kawasakiDetails : [];
  const hostSubs = Array.isArray(patient.pfHostRiskSubTypes) ? patient.pfHostRiskSubTypes : [];

  // 1. Neonatal Fever <= 28 days (Critical Neonatal Sepsis)
  if (isNeonate) {
    flags.push({
      key: 'pf_rf_neonatal_fever_lt28d',
      textTh: 'ไข้ในทารกแรกเกิดอายุ ≤ 28 วัน (Critical Neonatal Fever / High Sepsis Risk)',
      risk: 'ทารกแรกเกิดมีความเสี่ยงสูงมากต่อภาวะติดเชื้อในกระแสเลือด เยื่อหุ้มสมองอักเสบ และเชื้อเริม ต้องทำ Full Sepsis Workup และให้ IV Antibiotics ทันที',
      triageLevel: 1
    });
  } else if (isLte3m) {
    // 2. Young Infant > 28 days to <= 3 months (AAP SBI Guideline)
    flags.push({
      key: 'pf_rf_young_infant_1_to_3m',
      textTh: 'ไข้ในทารกเล็กอายุ > 28 วัน – ≤ 3 เดือน (Young Infant SBI Risk)',
      risk: 'เสี่ยงติดเชื้อแบคทีเรียรุนแรงในทางเดินปัสสาวะ กระแสเลือด หรือเยื่อหุ้มสมอง ต้องตรวจประเมินเร่งด่วนตามเกณฑ์อายุ ≤ 3 เดือน',
      triageLevel: 2
    });
  }

  // 3. Respiratory Distress / Airway Obstruction
  const hasSevereResp = patient.apneaGrunting ||
    (patient.dyspnea && (dyspneaDetails.includes('retractions') || dyspneaDetails.includes('stridor') || dyspneaDetails.includes('cyanosis') || dyspneaDetails.length === 0)) ||
    (patient.entEar && entEarDetails.includes('drooling'));
  if (hasSevereResp) {
    const rParts = [];
    if (patient.apneaGrunting) rParts.push('หยุดหายใจเป็นพักๆ/หายใจคราง');
    if (dyspneaDetails.includes('cyanosis')) rParts.push('ปากหรือตัวเขียว');
    if (dyspneaDetails.includes('retractions')) rParts.push('อกบุ๋ม/ปีกจมูกบาน');
    if (dyspneaDetails.includes('stridor')) rParts.push('หายใจเสียงฮืด (Stridor)');
    if (entEarDetails.includes('drooling')) rParts.push('กลืนไม่ได้/น้ำลายไหลย้อย');
    if (rParts.length === 0) rParts.push('หายใจเร็ว/หอบเหนื่อย');
    flags.push({
      key: 'pf_rf_respiratory_distress_airway',
      textTh: `ภาวะหายใจลำบากรุนแรงหรือทางเดินหายใจอุดกั้น: ${rParts.join(', ')}`,
      risk: 'เสี่ยง Severe Pneumonia, Croup/Epiglottitis หรือภาวะหายใจล้มเหลว ต้องวัด SpO2 เปิดทางเดินหายใจ และให้ออกซิเจนทันที',
      triageLevel: 1
    });
  }

  // 4. CNS Infection / Altered Level of Consciousness / Seizure
  if (patient.seizure || patient.lethargyNeuro || patient.fontanelleBulging || patient.highCryHypotonia || patient.stiffNeck || patient.headacheConfusion || patient.activityStatus === 'unresponsive_floppy') {
    const cParts = [];
    if (patient.seizure) cParts.push(seizureDetails.length > 0 ? `ชักเกร็ง (${seizureDetails.map(d => PF_LABELS.seizureDetail[d] || d).join(', ')})` : 'ชักเกร็ง/ตาลอย');
    if (patient.lethargyNeuro || patient.activityStatus === 'unresponsive_floppy') cParts.push('ซึมมากปลุกตื่นยาก');
    if (patient.fontanelleBulging) cParts.push('กระหม่อมหน้าโป่งตึง');
    if (patient.highCryHypotonia) cParts.push('ร้องเสียงแหลม/ตัวอ่อนปวกเปียก');
    if (patient.stiffNeck) cParts.push('คอแข็งก้มคอไม่ลง');
    if (patient.headacheConfusion) cParts.push('ปวดศีรษะมาก/สับสนเพ้อ');
    flags.push({
      key: 'pf_rf_cns_meningitis_complex_sz',
      textTh: `สัญญาณอันตรายทางสมอง/ติดเชื้อระบบประสาทส่วนกลาง: ${cParts.join(', ')}`,
      risk: 'เสี่ยง Acute Meningitis, Encephalitis, Complex Febrile Seizure หรือ Status Epilepticus ต้องประเมิน Airway, GCS, DTX ทันที',
      triageLevel: 1
    });
  }

  // 5. Septic Shock / Poor Perfusion / Petechiae / Severe Dehydration / Surgical GI
  const hasGiRed = (patient.vomit && (vomitContents.includes('bilious_green') || vomitContents.includes('bloody_coffee') || vomitContents.includes('projectile'))) ||
    (patient.diarrhea && (diarrheaStools.includes('bloody_mucus') || diarrheaStools.includes('melena_tarry')));
  if (patient.petechiae || patient.poorPerfusion || patient.feedingStatus === 'refusing' || patient.urineStatus === 'anuria' || hasGiRed) {
    const sParts = [];
    if (patient.petechiae) sParts.push('จุดจ้ำเลือดกดไม่จาง');
    if (patient.poorPerfusion) sParts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.feedingStatus === 'refusing') sParts.push('ไม่ยอมดูดนม/กินดื่มไม่ได้เลย');
    if (patient.urineStatus === 'anuria') sParts.push('ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (hasGiRed) sParts.push('อาเจียนน้ำดี/ปนเลือด หรือถ่ายมูกเลือด');
    flags.push({
      key: 'pf_rf_septic_shock_dehydration_petechiae',
      textTh: `สงสัยภาวะช็อกติดเชื้อ ขาดน้ำรุนแรง หรือเลือดออกผิดปกติ: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Septic Shock, Meningococcemia, Severe Dengue, Severe Dehydration หรือภาวะฉุกเฉินลำไส้อุดตัน/กลืนกัน ต้องเปิด IV และประเมินสัญญาณชีพเร่งด่วน',
      triageLevel: 1
    });
  }

  // 6. Dengue GI Warning Signs / Ibuprofen Risk (< 6m or Petechiae or Anuria/Refusing Intake)
  const tookIbuprofen = antiTypes.includes('ibuprofen');
  const ibuprofenRisk = tookIbuprofen && ((ageMonths !== null && ageMonths < 6) || patient.petechiae || patient.urineStatus === 'anuria' || patient.feedingStatus === 'refusing');
  const dengueGiWarn = patient.petechiae && (patient.abdpain || patient.vomit);
  if (dengueGiWarn || ibuprofenRisk) {
    flags.push({
      key: 'pf_rf_dengue_or_ibuprofen_warning',
      textTh: dengueGiWarn
        ? 'จุดจ้ำเลือดร่วมกับปวดท้องหรืออาเจียน (Dengue Warning Signs)'
        : 'ได้รับยาไอบูโพรเฟนในทารก < 6 เดือน หรือร่วมกับภาวะขาดน้ำ/จุดจ้ำเลือด (Ibuprofen Risk)',
      risk: 'เสี่ยงภาวะเกล็ดเลือดต่ำ รั่วซึมของพลาสมา หรือไตบาดเจ็บเฉียบพลันจากกลุ่ม NSAIDs ต้องตรวจ CBC, Dengue NS1 Ag และหยุดยาไอบูโพรเฟนทันที',
      triageLevel: 2
    });
  }

  // 7. Kawasaki Disease (>= 5 days fever + mucocutaneous signs) / Septic Arthritis / Omphalitis / Appendicitis
  const hasKawasakiScreen = durInDays >= 5 && (patient.kawasaki || patient.rash || kawasakiDetails.length >= 2);
  const hasRefuseLimb = patient.limbAbscess && limbDetails.includes('refuse_move_limb');
  const hasSevereAbdChild = patient.abdpain && (abdpainDetails.includes('rlq_bent') || abdpainDetails.includes('diffuse_guarding') || abdpainDetails.includes('intermittent_knees_up'));
  if (hasKawasakiScreen || hasRefuseLimb || patient.neoJaundiceUmb || hasSevereAbdChild) {
    const kParts = [];
    if (hasKawasakiScreen) kParts.push(`ไข้ ≥ 5 วันร่วมกับอาการสงสัยโรคคาวาซากิ/ผื่น`);
    if (patient.neoJaundiceUmb) kParts.push('ทารกตัวเหลือง/สะดือบวมแดง');
    if (hasRefuseLimb) kParts.push('ไม่ยอมขยับแขนขาหรือไม่เดินลงน้ำหนัก');
    if (hasSevereAbdChild) kParts.push('ปวดท้องรุนแรง/ร้องงอตัว/ปวดท้องน้อยขวา');
    flags.push({
      key: 'pf_rf_kawasaki_or_focal_deep_infection',
      textTh: `สงสัยโรคคาวาซากิหรือการติดเชื้อเฉพาะที่รุนแรง: ${kParts.join(', ')}`,
      risk: 'เสี่ยง Kawasaki Disease, Septic Arthritis/Osteomyelitis, Omphalitis หรือภาวะช่องท้องฉุกเฉินในเด็ก ต้องประเมินซ้ำและส่งตรวจเฉพาะทางทันที',
      triageLevel: 2
    });
  }

  // 8. Vulnerable Host / Perinatal Complication Risk
  const hasHighPerinatal = isLte3m && (patient.periComplication || patient.periMaternalHsv || patient.periPreterm || patient.periNicu);
  const hasHighHost = hostSubs.includes('immunosuppressed') || hostSubs.includes('indwelling_postop') || patient.riskHost;
  const incompleteHighFever = patient.riskVaccineIncomplete && patient.feverPattern === 'continuous_high';
  if (hasHighPerinatal || hasHighHost || incompleteHighFever) {
    const hParts = [];
    if (hasHighPerinatal) hParts.push('ปัจจัยเสี่ยงทารกแรกคลอด');
    if (patient.riskHost) hParts.push(hostSubs.length > 0 ? hostSubs.map(s => PF_LABELS.hostRiskSub[s] || s).join(', ') : 'นอน รพ.3เดือน/ยากดภูมิ/สายสวน');
    if (incompleteHighFever) hParts.push('วัคซีนไม่ครบและไข้สูงลอย');
    flags.push({
      key: 'pf_rf_high_risk_host_perinatal',
      textTh: `ผู้ป่วยเด็กกลุ่มเสี่ยงติดเชื้อรุนแรง: ${hParts.join(', ')}`,
      risk: 'เด็กกลุ่มภูมิคุ้มกันต่ำ มีประวัติแรกคลอดเสี่ยง หรือได้รับวัคซีนไม่ครบ มีโอกาสเกิดการติดเชื้อแบคทีเรียลุกลามรวดเร็ว',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (Age Unit + Weight + Zero Default Bias + C-AP5/6/9/12/14) ---
function updatePediatricFeverOutputs(patient) {
  if (!patient) return;

  const rfs = evaluatePediatricFeverRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = pfConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte3m, isLte1y } = getPfAgeFlags(ageMonths);
  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PF_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PF_LABELS.ageStage[subStage] || 'เด็กอายุ < 5 ปี') : 'เด็กอายุ < 5 ปี';

  const unitTh = PF_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'วัน';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';
  const patternStr = PF_LABELS.pattern[patient.feverPattern] || 'ไม่ได้ระบุลักษณะไข้';

  let antipyreticStr = PF_LABELS.antipyreticTaken[patient.pfAntipyreticTaken] || 'ไม่ได้ระบุการป้อนยาลดไข้';
  const antiTypes = Array.isArray(patient.pfAntipyreticTypes) ? patient.pfAntipyreticTypes : [];
  if (patient.pfAntipyreticTaken === 'taken') {
    const respLabel = patient.antipyreticResponse && patient.antipyreticResponse !== 'unspecified' ? PF_LABELS.antipyreticResp[patient.antipyreticResponse] : '';
    const typeLabel = antiTypes.length > 0 ? antiTypes.map(t => PF_LABELS.antipyreticType[t] || t).join(', ') : '';
    const timeLabel = patient.pfAntipyreticTimeUnknown
      ? 'จำเวลาป้อนล่าสุดไม่ได้'
      : (patient.pfAntipyreticLastTime ? `ป้อนล่าสุดเวลา ${patient.pfAntipyreticLastTime} น.` : '');
    const doseLabel = patient.pfAntipyreticDoseText ? `ขนาด ${patient.pfAntipyreticDoseText}` : '';
    const details = [respLabel, typeLabel, doseLabel, timeLabel].filter(Boolean);
    if (details.length > 0) antipyreticStr += ` (${details.join(' | ')})`;
  }

  let tempStr = PF_LABELS.tempMeasured[patient.pfTempMeasured] || 'ไม่ได้ระบุการวัดไข้';
  if (patient.pfTempMeasured === 'measured') {
    if (patient.pfMaxTempUnknown) tempStr = 'ได้วัดไข้ (จำตัวเลขไม่ได้)';
    else if (patient.pfMaxTempVal !== null && patient.pfMaxTempVal !== undefined && patient.pfMaxTempVal !== '') {
      tempStr = `ได้วัดไข้ สูงสุด ${patient.pfMaxTempVal} °C`;
    }
  }

  const feedLabel = (isLte3m ? PF_LABELS.infantFeeding[patient.feedingStatus] : PF_LABELS.childFeeding[patient.feedingStatus]) || 'ไม่ได้ระบุ';
  const urineLabel = (isLte3m ? PF_LABELS.infantUrine[patient.urineStatus] : PF_LABELS.childUrine[patient.urineStatus]) || 'ไม่ได้ระบุ';
  const actLabel = (isLte3m ? PF_LABELS.infantActivity[patient.activityStatus] : PF_LABELS.childActivity[patient.activityStatus]) || 'ไม่ได้ระบุ';

  const positives = [];
  const negatives = [];

  // Feeding, urine, and activity statuses are shown on top HPI bullet '• การกิน...: ... | ปัสสาวะ: ... | อาการทั่วไป: ...'

  // 2.1 Respiratory
  const anyResp = Boolean(patient.cough || patient.rhinorrhea || patient.dyspnea || patient.apneaGrunting || patient.entEar);
  if (anyResp || patient.pfRespNone) {
    if (patient.cough) {
      const cList = (patient.coughDetails || []).map(d => PF_LABELS.coughDetail[d] || d);
      if (patient.pfCoughOtherText) cList.push(patient.pfCoughOtherText);
      positives.push(`มีอาการไอ${cList.length > 0 ? ` (${cList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีอาการไอ');
    if (patient.rhinorrhea) positives.push('มีน้ำมูก/คัดจมูก');
    else negatives.push('ไม่มีน้ำมูก');
    if (patient.dyspnea) {
      const dList = (patient.dyspneaDetails || []).map(d => PF_LABELS.dyspneaDetail[d] || d);
      positives.push(`หายใจเร็ว/หอบ/อกบุ๋ม${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    } else negatives.push('ไม่หายใจเร็วหรือหอบ');
    if (isLte3m) {
      if (patient.apneaGrunting) positives.push('หยุดหายใจเป็นพักๆ / หายใจคราง');
      else negatives.push('ไม่มีหยุดหายใจหรือหายใจคราง');
    } else {
      if (patient.entEar) {
        const eList = (patient.entEarDetails || []).map(d => PF_LABELS.entEarDetail[d] || d);
        positives.push(`เจ็บคอ/ดึงหู/ไม่ยอมกลืน${eList.length > 0 ? ` (${eList.join(', ')})` : ''}`);
      } else negatives.push('ไม่เจ็บคอ ไม่ดึงหู');
    }
  }

  // 2.2 GI
  const anyGi = Boolean(patient.vomit || patient.diarrhea || patient.abdDistension || patient.neoJaundiceUmb || patient.abdpain);
  if (anyGi || patient.pfGiNone) {
    if (patient.vomit) {
      const vList = (patient.vomitContents || []).map(v => PF_LABELS.vomitContent[v] || v);
      positives.push(`อาเจียน/แหวะนมพุ่ง${patient.vomitFreq ? ` ${patient.vomitFreq} ครั้ง/วัน` : ''}${vList.length > 0 ? ` (${vList.join(', ')})` : ''}`);
    } else negatives.push('ไม่อาเจียน');
    if (patient.diarrhea) {
      const sList = (patient.diarrheaStools || []).map(s => PF_LABELS.diarrheaStool[s] || s);
      positives.push(`ถ่ายเหลว/ท้องเสีย${patient.diarrheaFreq ? ` ${patient.diarrheaFreq} ครั้ง/วัน` : ''}${sList.length > 0 ? ` (${sList.join(', ')})` : ''}`);
    } else negatives.push('ไม่ถ่ายเหลว');
    if (patient.abdDistension) positives.push('ท้องอืด/แน่นท้อง');
    if (isLte3m) {
      if (patient.neoJaundiceUmb) positives.push('ตัวเหลืองตาเหลืองหรือสะดือบวมแดง');
      else negatives.push('ไม่มีตัวเหลืองหรือสะดือบวมแดง');
    } else {
      if (patient.abdpain) {
        const aList = (patient.abdpainDetails || []).map(a => PF_LABELS.abdpainDetail[a] || a);
        if (patient.abdpainOtherText) aList.push(patient.abdpainOtherText);
        positives.push(`ปวดท้อง/ร้องงอตัวเป็นพักๆ${aList.length > 0 ? ` (${aList.join(', ')})` : ''}`);
      } else negatives.push('ไม่ปวดท้อง');
    }
  }

  // 2.3 Neuro
  const anyNeuro = Boolean(patient.seizure || patient.lethargyNeuro || patient.fontanelleBulging || patient.highCryHypotonia || patient.stiffNeck || patient.headacheConfusion);
  if (anyNeuro || patient.pfNeuroNone) {
    if (patient.seizure) {
      const szList = (patient.seizureDetails || []).map(s => PF_LABELS.seizureDetail[s] || s);
      positives.push(`ชักเกร็ง/กระตุก/ตาลอย${szList.length > 0 ? ` (${szList.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีอาการชัก');
    if (patient.lethargyNeuro) positives.push('ซึมลงมาก/ปลุกไม่ตื่น');
    else negatives.push('ไม่ซึม');
    if (isLte1y) {
      if (patient.fontanelleBulging) positives.push('กระหม่อมหน้าโป่งตึง');
      else negatives.push('กระหม่อมไม่โป่งตึง');
      if (patient.highCryHypotonia) positives.push('ร้องเสียงแหลม/ตัวอ่อนปวกเปียก');
    } else {
      if (patient.stiffNeck) positives.push('คอแข็ง/ก้มคอไม่ลง');
      else negatives.push('ไม่มีคอแข็ง');
      if (patient.headacheConfusion) positives.push('ปวดศีรษะมาก/สับสนเพ้อ');
    }
  }

  // 2.4 Skin, Eyes, Mouth & Limbs (poorPerfusion covers all < 5y)
  const anySkin = Boolean(patient.rash || patient.petechiae || patient.poorPerfusion || patient.limbAbscess || patient.kawasaki);
  if (anySkin || patient.pfSkinNone) {
    if (patient.rash) {
      const rList = (patient.rashDetails || []).map(r => PF_LABELS.rashDetail[r] || r);
      const rLoc = patient.rashLocText ? ` บริเวณ ${patient.rashLocText}` : '';
      positives.push(`มีผื่น/ตุ่มใส${rList.length > 0 ? ` (${rList.join(', ')})` : ''}${rLoc}`);
    } else negatives.push('ไม่มีผื่น');
    if (patient.petechiae) positives.push('มีจุดจ้ำเลือดกดไม่จาง');
    else negatives.push('ไม่มีจุดจ้ำเลือด');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.limbAbscess) {
      const lList = (patient.limbDetails || []).map(l => PF_LABELS.limbDetail[l] || l);
      const lLoc = patient.limbLocText ? ` บริเวณ ${patient.limbLocText}` : '';
      positives.push(`แผลบวมแดง/ไม่ยอมขยับแขนขา${lList.length > 0 ? ` (${lList.join(', ')})` : ''}${lLoc}`);
    } else negatives.push('ขยับแขนขาได้ปกติ');
    if (!isLte3m && patient.kawasaki) {
      const kList = (patient.kawasakiDetails || []).map(k => PF_LABELS.kawasakiDetail[k] || k);
      positives.push(`ตาแดง/ปากแดงแตก/มือเท้าบวม${kList.length > 0 ? ` (${kList.join(', ')})` : ''}`);
    }
  }

  // 2.5 Urinary
  const anyGu = Boolean(patient.guFoulSmell || patient.guTurbidInfant || patient.guCryVoid || patient.guDysuria || patient.guFreqEnuresis || patient.guTurbidChild || patient.guFlankPain);
  if (anyGu || patient.pfGuNone) {
    if (isLte1y) {
      if (patient.guFoulSmell) positives.push('ปัสสาวะมีกลิ่นฉุนผิดปกติ');
      if (patient.guTurbidInfant) positives.push('ปัสสาวะขุ่น/มีเลือดปนในผ้าอ้อม');
      if (patient.guCryVoid) positives.push('ร้องไห้มากเวลาปัสสาวะ');
      if (!anyGu) negatives.push('ปัสสาวะใส ไม่มีกลิ่นฉุนและไม่ร้องเวลาปัสสาวะ');
    } else {
      if (patient.guDysuria) positives.push('ปัสสาวะแสบขัด/ร้องเจ็บ');
      if (patient.guFreqEnuresis) positives.push('ปัสสาวะบ่อย/ราดผิดปกติ');
      if (patient.guTurbidChild) positives.push('ปัสสาวะขุ่น/มีเลือดปน');
      if (patient.guFlankPain) positives.push('ปวดบั้นเอว/ท้องน้อย');
      if (!anyGu) negatives.push('ไม่มีปัสสาวะแสบขัดหรือปวดบั้นเอว');
    }
  }

  // 2.6 Vaccines, Contacts & Perinatal
  const hostSubs = Array.isArray(patient.pfHostRiskSubTypes) ? patient.pfHostRiskSubTypes : [];
  const anyRisk = Boolean(patient.periPreterm || patient.periNicu || patient.periComplication || patient.periMaternalHsv || patient.riskVaccine48h || patient.riskVaccineIncomplete || patient.riskCloseContact || patient.riskHost);
  if (anyRisk || patient.pfRiskNone) {
    if (isLte3m) {
      if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
      if (patient.periNicu) positives.push('เคยนอนหออภิบาลทารก (NICU)');
      if (patient.periComplication) positives.push(`มีภาวะแทรกซ้อนหลังคลอด${patient.periComplicationText ? ` (${patient.periComplicationText})` : ''}`);
      if (patient.periMaternalHsv) positives.push('มารดามีประวัติเริมที่อวัยวะเพศ');
    }
    if (patient.riskVaccine48h) positives.push(`เพิ่งฉีดวัคซีนภายใน 48 ชม.${patient.riskVaccine48hText ? ` (${patient.riskVaccine48hText})` : ''}`);
    if (patient.riskVaccineIncomplete) positives.push('วัคซีนไม่ครบตามเกณฑ์อายุ');
    if (patient.riskCloseContact) positives.push('คนในบ้าน / คนใกล้ชิดป่วยมีไข้');
    if (patient.riskHost) {
      const hList = hostSubs.map(s => PF_LABELS.hostRiskSub[s] || s);
      if (patient.pfHostRiskText) hList.push(patient.pfHostRiskText);
      positives.push(`ประวัติเสี่ยงภูมิคุ้มกัน/นอน รพ.${hList.length > 0 ? ` (${hList.join(', ')})` : ''}`);
    }
    if (patient.pfRiskNone) negatives.push('ไม่มีประวัติเสี่ยงแรกคลอด สัมผัสโรค วัคซีน 48 ชม. หรือยากดภูมิ');
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PF_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
ไข้ ในเด็กอายุ < 5 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• ลักษณะไข้: ${patternStr}
• ยาลดไข้ก่อนมา รพ.: ${antipyreticStr}
• การวัดไข้: ${tempStr}
• การกิน${isLte3m ? '/ดูดนม' : '/ดื่มนม'}: ${feedLabel} | ปัสสาวะ: ${urineLabel} | อาการทั่วไป: ${actLabel}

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
  : '✓ ไม่พบสัญญาณเตือนวิกฤตเฉพาะหน้าในเด็ก (Low-Risk)'}
• ESI Triage Level: ESI ${patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4)}

[Doctor's Clinical Addendum & Exam]
• ประวัติเพิ่มเติม/แก้ไขโดยแพทย์: ${docNotes.additional_hpi || '-'}
• สัญญาณชีพและการตรวจร่างกาย: ${docNotes.physical_exam || '-'}
• การวินิจฉัยเบื้องต้น (Impression): ${docNotes.preliminary_dx || '-'}
• แผนการรักษา (Plan/Orders): ${docNotes.plan || '-'}`;

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการไข้เป็นมา ${durationText} ลักษณะ${patternStr} ยาลดไข้ก่อนมา รพ.: ${antipyreticStr} การวัดไข้: ${tempStr} การกิน/ดูดนม: ${feedLabel} ปัสสาวะ: ${urineLabel} อาการทั่วไป: ${actLabel}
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
      chief_complaint: 'pediatric_fever',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_fever_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      pattern: patient.feverPattern || null,
      antipyretic_taken: patient.pfAntipyreticTaken || null,
      antipyretic_response: patient.antipyreticResponse || null,
      antipyretic_types: antiTypes,
      antipyretic_dose: patient.pfAntipyreticDoseText || null,
      antipyretic_last_time: patient.pfAntipyreticTimeUnknown ? 'unknown' : (patient.pfAntipyreticLastTime || null),
      max_temp_c: patient.pfMaxTempVal ?? null,
      feeding_status: feedLabel,
      urine_status: urineLabel,
      activity_status: actLabel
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

  const rapidBox = document.getElementById('rapidTextView');
  if (rapidBox) rapidBox.value = patient.rapidHpi;
  const narrativeBox = document.getElementById('narrativeTextView');
  if (narrativeBox) narrativeBox.value = patient.narrativeHpi;
  const jsonBox = document.getElementById('jsonViewer');
  if (jsonBox) jsonBox.textContent = JSON.stringify(jsonPayload, null, 2);

  return { rapid: patient.rapidHpi, narrative: patient.narrativeHpi, json: jsonPayload };
}

// --- 2-Card Pediatric Fever Form HTML (Gold Standard 04_fever + Uniform Typography Scaling) ---
const PF_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-rose-100 text-rose-700 p-2 rounded-xl"><i data-lucide="clock" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ลักษณะไข้ ยาลดไข้ และอาการทั่วไปของเด็ก</h2>
      <p class="text-xs text-slate-500">ข้อมูลอาการไข้ การให้ยาลดไข้ การกินอาหาร/ดื่มนม และการขับถ่าย</p>
    </div>
  </div>

  <div id="pfAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="pfAgeStageBadgeText">ชุดคำถาม: เด็กเล็ก (> 1 – 5 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กมีไข้มานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="pfDurationVal" min="1" max="1000" placeholder="เช่น 2" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="pfDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
            <option value="minutes">นาที</option>
            <option value="hours">ชั่วโมง</option>
            <option value="days" selected>วัน</option>
            <option value="weeks">สัปดาห์</option>
            <option value="months">เดือน</option>
            <option value="years">ปี</option>
          </select>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 ลักษณะอาการไข้ที่เป็นส่วนใหญ่:</label>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'pfPattern', value: 'chills_and_rigor', title: pfWrap('ไข้ ตัวสั่น /', 'มือเท้าเย็น') },
        { kind: 'radio', name: 'pfPattern', value: 'continuous_high', title: pfWrap('ไข้สูงลอย', 'ตลอดทั้งวัน') },
        { kind: 'radio', name: 'pfPattern', value: 'intermittent', title: pfWrap('ไข้เป็นๆ หายๆ') },
        { kind: 'radio', name: 'pfPattern', value: 'low_grade', title: pfWrap('ไข้ต่ำๆ ตัวรุมๆ') }
      ])}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 items-start">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ได้ป้อนยาลดไข้ก่อนมา รพ. แล้วหรือไม่?</label>
        ${renderPfGrid('grid-cols-2', [
          { kind: 'radio', name: 'pfAntipyreticTaken', value: 'taken', onchange: "handlePfAntipyreticTakenChange('taken')", title: pfWrap('ป้อนยาลดไข้', 'แล้ว') },
          { kind: 'radio', name: 'pfAntipyreticTaken', value: 'not_taken', onchange: "handlePfAntipyreticTakenChange('not_taken')", title: pfWrap('ยังไม่ได้', 'ป้อนยา') }
        ])}
        <div id="pfAntipyreticBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
          <div>
            <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">ผลหลังป้อนยาลดไข้:</span>
            ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
              { kind: 'radio', name: 'pfAntipyreticResponse', value: 'temporary_relief', title: pfWrap('ไข้ลดลง', 'ชั่วคราว'), compact: true, bgWhite: true },
              { kind: 'radio', name: 'pfAntipyreticResponse', value: 'refractory', title: pfWrap('ไข้', 'ไม่ลดลงเลย'), compact: true, bgWhite: true }
            ])}
          </div>
          <div>
            <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">ชนิดยาที่ป้อน (เลือกได้หลายข้อ):</span>
            <div class="grid grid-cols-1 gap-2">
              ${renderPfOpt({ name: 'pfAntipyreticTypes', value: 'paracetamol', title: pfWrap('พาราเซตามอล', '(ยาน้ำ / เม็ด)'), compact: true, bgWhite: true })}
              ${renderPfOpt({ name: 'pfAntipyreticTypes', value: 'ibuprofen', title: pfWrap('ยาลดไข้สูง', '(กลุ่มไอบูโพรเฟน)'), compact: true, bgWhite: true })}
              ${renderPfOpt({ name: 'pfAntipyreticTypes', value: 'unknown_med', title: pfWrap('ไม่ทราบชื่อยา'), compact: true, bgWhite: true })}
            </div>
          </div>
          <div>
            <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">เวลาที่ป้อนยาล่าสุด (24 ชม.):</label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
              <input type="text" id="pfAntipyreticLastTime" data-universal-time="true" oninput="handlePfAntipyreticTimeInput()" placeholder="ชช:นน (เช่น 06:30)" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-medical-500">
              ${renderPfOpt({ id: 'pfAntipyreticTimeUnknown', value: 'unknown', onchange: 'handlePfAntipyreticTimeUnknownToggle(this)', title: pfWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
            </div>
          </div>
          <div>
            <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ปริมาณยาที่ป้อนครั้งล่าสุด (ถ้าทราบ):</label>
            <input type="text" id="pfAntipyreticDoseText" placeholder="เช่น 1 ช้อนชา หรือ 5 ซีซี" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-medical-500">
          </div>
        </div>
      </div>

      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ได้วัดไข้เด็กก่อนมา รพ. หรือไม่?</label>
        ${renderPfGrid('grid-cols-2', [
          { kind: 'radio', name: 'pfTempMeasured', value: 'measured', onchange: "handlePfTempMeasuredChange('measured')", title: pfWrap('ได้วัดไข้') },
          { kind: 'radio', name: 'pfTempMeasured', value: 'not_measured', onchange: "handlePfTempMeasuredChange('not_measured')", title: pfWrap('ไม่ได้วัดไข้') }
        ])}
        <div id="pfMaxTempWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2">
          <span class="block text-xs sm:text-sm font-bold text-slate-800">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
            <input type="number" step="0.1" min="34" max="43" id="pfMaxTempVal" oninput="handlePfMaxTempInput()" placeholder="เช่น 38.8" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-medical-500">
            ${renderPfOpt({ id: 'pfMaxTempUnknown', value: 'unknown', onchange: 'handlePfMaxTempUnknownToggle(this)', title: pfWrap('จำตัวเลขไม่ได้'), compact: true, bgWhite: true })}
          </div>
        </div>
      </div>
    </div>

    <!-- 1.4 Age-Adaptive Feeding / Urine / Activity -->
    <div id="pfGeneralInfantWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 การดูดนมของทารก (&le; 3 เดือน):</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfInfantFeeding', value: 'normal', title: pfWrap('ดูดนมได้ปกติ') },
          { kind: 'radio', name: 'pfInfantFeeding', value: 'decreased', title: pfWrap('ดูดนมลดลง', 'มากกว่าครึ่ง') },
          { kind: 'radio', name: 'pfInfantFeeding', value: 'refusing', title: pfWrap('ไม่ยอมดูดนม /', 'ดูดอ่อนแรง') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfInfantUrine', value: 'normal', title: pfWrap('เปียกปกติ', '(≥ 6 ผืน)') },
          { kind: 'radio', name: 'pfInfantUrine', value: 'decreased', title: pfWrap('เปียกน้อยลง', '(< 4 ผืน)') },
          { kind: 'radio', name: 'pfInfantUrine', value: 'anuria', title: pfWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การตื่นและการร้องของทารก:</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfInfantActivity', value: 'alert', title: pfWrap('ตื่นดี ร้อง', 'เสียงดังปกติ') },
          { kind: 'radio', name: 'pfInfantActivity', value: 'irritable_lethargic', title: pfWrap('งอแงปลอบไม่หยุด /', 'ร้องเสียงแหลม') },
          { kind: 'radio', name: 'pfInfantActivity', value: 'unresponsive_floppy', title: pfWrap('ซึม ปลุกตื่นยาก /', 'ตัวอ่อน') }
        ])}
      </div>
    </div>

    <div id="pfGeneralChildWrap" class="pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 การกินอาหาร/ดื่มนม:</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfChildFeeding', value: 'normal', title: pfWrap('กินอาหาร/ดื่มนม', 'ได้ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'pfChildFeeding', value: 'decreased', title: pfWrap('กินลดลง แต่ยังจิบ', 'น้ำหรือนมได้') },
          { kind: 'radio', name: 'pfChildFeeding', value: 'refusing', title: pfWrap('ไม่ยอมกินดื่มเลย /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การปัสสาวะของเด็ก:</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfChildUrine', value: 'normal', title: pfWrap('ปัสสาวะปกติ') },
          { kind: 'radio', name: 'pfChildUrine', value: 'decreased', title: pfWrap('ปัสสาวะน้อยลง /', 'สีเข้มมาก') },
          { kind: 'radio', name: 'pfChildUrine', value: 'anuria', title: pfWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
        <p id="pfDiaperHint3to12m" class="hidden text-xs text-slate-500 mt-1.5">หมายเหตุ (อายุ &gt; 3 – ≤ 12 เดือน): หากผ้าอ้อมเปียกน้อยกว่า 4 ผืน/วัน ให้เลือก "ปัสสาวะน้อยลง / สีเข้มมาก"</p>
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ความร่าเริงและการเล่นของเด็ก:</label>
        ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pfChildActivity', value: 'alert', title: pfWrap('ยังเล่นได้', 'เมื่อไข้ลด') },
          { kind: 'radio', name: 'pfChildActivity', value: 'irritable_lethargic', title: pfWrap('ซึมลง งอแง', 'ไม่เล่น') },
          { kind: 'radio', name: 'pfChildActivity', value: 'unresponsive_floppy', title: pfWrap('ซึมมาก ปลุกตื่นยาก', '/ ไม่ตอบสนอง') }
        ])}
      </div>
    </div>
  </div>
</div>`;

const PF_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบในเด็ก (เลือกอาการที่ตรงกับเด็ก)</h2>
      <p class="text-xs text-slate-500">ระบบจะปรับคำถามตามช่วงอายุ และเปิดกิ่งเจาะลึกเฉพาะข้อที่เลือก</p>
    </div>
  </div>

  <!-- 2.1 ระบบทางเดินหายใจ หู และลำคอ -->
  <div class="py-4 border-b border-slate-100">
    ${renderPfSysHeader('wind', 'text-sky-600', '2.1 ระบบทางเดินหายใจ หู และลำคอ', 'pf_sx_resp_none', "handlePfGroupNone('pf_sx_resp_none',['pf_sx_cough','pf_sx_rhinorrhea','pf_sx_dyspnea','pf_sx_apnea_grunting','pf_sx_ent_ear'],[{wrap:'pfCoughBranch',clearNames:['pfCoughDetail'],clearChecks:['pf_cough_other_chk'],clearInputs:['pf_cough_other_text']},{wrap:'pf_cough_other_wrap'},{wrap:'pfDyspneaBranch',clearNames:['pfDyspneaDetail']},{wrap:'pfEntEarBranch',clearNames:['pfEntEarDetail']}])")}
    ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pf_sx_cough', onchange: "handlePfItemToggle('pf_sx_resp_none','pf_sx_cough','pfCoughBranch',{names:['pfCoughDetail'],checks:['pf_cough_other_chk'],wraps:['pf_cough_other_wrap'],inputs:['pf_cough_other_text']})", title: pfWrap('มีอาการไอ') },
      { id: 'pf_sx_rhinorrhea', onchange: "handlePfItemToggle('pf_sx_resp_none','pf_sx_rhinorrhea')", title: pfWrap('มีน้ำมูก /', 'คัดจมูก') },
      { id: 'pf_sx_dyspnea', onchange: "handlePfItemToggle('pf_sx_resp_none','pf_sx_dyspnea','pfDyspneaBranch',{names:['pfDyspneaDetail']})", title: pfWrap('หายใจเร็ว /', 'หอบ / อกบุ๋ม') },
      { wrapId: 'pf_card_apnea_grunting', id: 'pf_sx_apnea_grunting', hidden: true, onchange: "handlePfItemToggle('pf_sx_resp_none','pf_sx_apnea_grunting')", title: pfWrap('หยุดหายใจเป็นพักๆ', '/ หายใจคราง') },
      { wrapId: 'pf_card_ent_ear', id: 'pf_sx_ent_ear', onchange: "handlePfItemToggle('pf_sx_resp_none','pf_sx_ent_ear','pfEntEarBranch',{names:['pfEntEarDetail']})", title: pfWrap('เจ็บคอ / ดึงหู /', 'ไม่ยอมกลืน') }
    ])}

    <div id="pfCoughBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">เจาะลึกอาการไอ (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pfCoughDetail', value: 'dry', title: pfWrap('ไอแห้งๆ'), compact: true, bgWhite: true },
        { name: 'pfCoughDetail', value: 'phlegm', title: pfWrap('ไอมีเสมหะ /', 'ครืดคราด'), compact: true, bgWhite: true },
        { wrapId: 'pf_card_cough_barking', name: 'pfCoughDetail', value: 'barking', title: pfWrap('ไอเสียงก้อง', 'คล้ายสุนัขเห่า'), compact: true, bgWhite: true },
        { name: 'pfCoughDetail', value: 'paroxysmal', title: pfWrap('ไอเป็นชุด จนหน้าแดง', '/ อาเจียน'), compact: true, bgWhite: true },
        { id: 'pf_cough_other_chk', onchange: "handlePfOtherChk('pf_cough_other_chk','pf_cough_other_wrap','pf_cough_other_text')", title: pfWrap('อื่นๆ (ระบุ)'), compact: true, bgWhite: true }
      ])}
      <div id="pf_cough_other_wrap" class="hidden mt-2">
        <input type="text" id="pf_cough_other_text" placeholder="ระบุลักษณะอาการไอเพิ่มเติม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div id="pfDyspneaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">ลักษณะการหายใจลำบาก (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfDyspneaDetail', value: 'retractions', title: pfWrap('หายใจแรง อกบุ๋ม /', 'ปีกจมูกบาน'), compact: true, bgWhite: true },
        { name: 'pfDyspneaDetail', value: 'wheezing', title: pfWrap('หายใจมีเสียงวี้ด'), compact: true, bgWhite: true },
        { name: 'pfDyspneaDetail', value: 'stridor', title: pfWrap('หายใจมีเสียงฮืด', 'ตอนหายใจเข้า'), compact: true, bgWhite: true },
        { name: 'pfDyspneaDetail', value: 'cyanosis', title: pfWrap('ปากหรือตัว', 'เขียวคล้ำ'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="pfEntEarBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">เจาะลึกอาการเจ็บคอ / หู / การกลืน (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfEntEarDetail', value: 'sore_throat', title: pfWrap('บอกเจ็บคอ /', 'ไม่ยอมกินของแข็ง'), compact: true, bgWhite: true },
        { name: 'pfEntEarDetail', value: 'drooling', title: pfWrap('กลืนไม่ได้ /', 'น้ำลายไหลย้อยตลอด'), compact: true, bgWhite: true },
        { name: 'pfEntEarDetail', value: 'ear_pulling', title: pfWrap('ดึงหู / ร้องเจ็บหู'), compact: true, bgWhite: true },
        { name: 'pfEntEarDetail', value: 'ear_discharge', title: pfWrap('มีน้ำหรือหนอง', 'ไหลจากหู'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.2 ระบบทางเดินอาหารและช่องท้อง -->
  <div class="py-4 border-b border-slate-100">
    ${renderPfSysHeader('utensils', 'text-amber-600', '2.2 ระบบทางเดินอาหารและช่องท้อง', 'pf_sx_gi_none', "handlePfGroupNone('pf_sx_gi_none',['pf_sx_vomit','pf_sx_diarrhea','pf_sx_abd_distension','pf_sx_neo_jaundice_umb','pf_sx_abdpain'],[{wrap:'pfVomitBranch',clearNames:['pfVomitContent'],clearInputs:['pfVomitFreq']},{wrap:'pfDiarrheaBranch',clearNames:['pfDiarrheaStool'],clearInputs:['pfDiarrheaFreq']},{wrap:'pfAbdpainBranch',clearNames:['pfAbdpainDetail'],clearChecks:['pf_abdpain_other_chk'],clearInputs:['pf_abdpain_other_text']},{wrap:'pf_abdpain_other_wrap'}])")}
    ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pf_sx_vomit', onchange: "handlePfItemToggle('pf_sx_gi_none','pf_sx_vomit','pfVomitBranch',{names:['pfVomitContent'],inputs:['pfVomitFreq']})", title: pfWrap('อาเจียน /', 'แหวะนมพุ่ง') },
      { id: 'pf_sx_diarrhea', onchange: "handlePfItemToggle('pf_sx_gi_none','pf_sx_diarrhea','pfDiarrheaBranch',{names:['pfDiarrheaStool'],inputs:['pfDiarrheaFreq']})", title: pfWrap('ถ่ายเหลว /', 'ท้องเสีย') },
      { id: 'pf_sx_abd_distension', onchange: "handlePfItemToggle('pf_sx_gi_none','pf_sx_abd_distension')", title: pfWrap('ท้องอืด /', 'แน่นท้อง') },
      { wrapId: 'pf_card_neo_jaundice_umb', id: 'pf_sx_neo_jaundice_umb', hidden: true, onchange: "handlePfItemToggle('pf_sx_gi_none','pf_sx_neo_jaundice_umb')", title: pfWrap('ตัวเหลือง ตาเหลือง /', 'สะดือบวมแดง') },
      { wrapId: 'pf_card_abdpain_child', id: 'pf_sx_abdpain', onchange: "handlePfItemToggle('pf_sx_gi_none','pf_sx_abdpain','pfAbdpainBranch',{names:['pfAbdpainDetail'],checks:['pf_abdpain_other_chk'],wraps:['pf_abdpain_other_wrap'],inputs:['pf_abdpain_other_text']})", title: pfWrap('ปวดท้อง /', 'ร้องงอตัวเป็นพักๆ') }
    ])}

    <div id="pfVomitBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่อาเจียน:</span>
        <input type="number" id="pfVomitFreq" min="1" max="50" placeholder="เช่น 3" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfVomitContent', value: 'milk_food', title: pfWrap('นมหรืออาหาร'), compact: true, bgWhite: true },
        { name: 'pfVomitContent', value: 'bilious_green', title: pfWrap('สีเขียวปนเหลือง', '(น้ำดี)'), compact: true, bgWhite: true },
        { name: 'pfVomitContent', value: 'bloody_coffee', title: pfWrap('ปนเลือด /', 'สีดำคล้ายกาแฟ'), compact: true, bgWhite: true },
        { name: 'pfVomitContent', value: 'projectile', title: pfWrap('อาเจียนพุ่งแรง', 'ทุกครั้งหลังกิน'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="pfDiarrheaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่ถ่ายเหลว:</span>
        <input type="number" id="pfDiarrheaFreq" min="1" max="50" placeholder="เช่น 4" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfDiarrheaStool', value: 'watery', title: pfWrap('เหลวเป็นน้ำ'), compact: true, bgWhite: true },
        { name: 'pfDiarrheaStool', value: 'loose_mushy', title: pfWrap('เละๆ'), compact: true, bgWhite: true },
        { name: 'pfDiarrheaStool', value: 'bloody_mucus', title: pfWrap('มีมูกเลือดปน'), compact: true, bgWhite: true },
        { name: 'pfDiarrheaStool', value: 'melena_tarry', title: pfWrap('สีดำหนืด'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="pfAbdpainBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">ลักษณะอาการปวดท้อง:</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfAbdpainDetail', value: 'intermittent_knees_up', title: pfWrap('ร้องไห้งอขา', 'เป็นพักๆ'), compact: true, bgWhite: true },
        { name: 'pfAbdpainDetail', value: 'rlq_bent', title: pfWrap('ปวดท้องน้อยขวา /', 'เดินตัวงอ'), compact: true, bgWhite: true },
        { name: 'pfAbdpainDetail', value: 'diffuse_guarding', title: pfWrap('ปวดทั่วท้อง /', 'แตะหน้าท้องไม่ได้'), compact: true, bgWhite: true },
        { id: 'pf_abdpain_other_chk', onchange: "handlePfOtherChk('pf_abdpain_other_chk','pf_abdpain_other_wrap','pf_abdpain_other_text')", title: pfWrap('อื่นๆ (ระบุตำแหน่ง', 'หรือลักษณะ)'), compact: true, bgWhite: true }
      ])}
      <div id="pf_abdpain_other_wrap" class="hidden mt-2">
        <input type="text" id="pf_abdpain_other_text" placeholder="ระบุตำแหน่ง หรือลักษณะอาการปวดท้องเพิ่มเติม (เช่น ปวดรอบสะดือ ปวดจุกลิ้นปี่ ปวดบิด)..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>

  <!-- 2.3 ระบบประสาทและอาการชัก -->
  <div class="py-4 border-b border-slate-100">
    ${renderPfSysHeader('brain', 'text-rose-600', '2.3 ระบบประสาทและอาการชัก', 'pf_sx_neuro_none', "handlePfGroupNone('pf_sx_neuro_none',['pf_sx_seizure','pf_sx_lethargy_neuro','pf_sx_fontanelle','pf_sx_high_cry_hypotonia','pf_sx_stiff_neck','pf_sx_headache_confusion'],[{wrap:'pfSeizureBranch',clearNames:['pfSeizureDetail']}])")}
    ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pf_sx_seizure', onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_seizure','pfSeizureBranch',{names:['pfSeizureDetail']})", title: pfWrap('ชักเกร็ง /', 'กระตุก / ตาลอย') },
      { id: 'pf_sx_lethargy_neuro', onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_lethargy_neuro')", title: pfWrap('ซึมลงมาก /', 'ปลุกไม่ตื่น') },
      { wrapId: 'pf_card_fontanelle', id: 'pf_sx_fontanelle', hidden: true, onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_fontanelle')", title: pfWrap('กระหม่อมหน้า', 'โป่งตึง') },
      { wrapId: 'pf_card_high_cry_hypotonia', id: 'pf_sx_high_cry_hypotonia', hidden: true, onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_high_cry_hypotonia')", title: pfWrap('ร้องเสียงแหลม /', 'ตัวอ่อนปวกเปียก') },
      { wrapId: 'pf_card_stiff_neck', id: 'pf_sx_stiff_neck', onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_stiff_neck')", title: pfWrap('คอแข็ง /', 'ก้มคอไม่ลง') },
      { wrapId: 'pf_card_headache_confusion', id: 'pf_sx_headache_confusion', onchange: "handlePfItemToggle('pf_sx_neuro_none','pf_sx_headache_confusion')", title: pfWrap('ปวดศีรษะมาก /', 'สับสนเพ้อ') }
    ])}
    <div id="pfSeizureBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">รายละเอียดอาการชัก (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfSeizureDetail', value: 'prolonged_gt5m', title: pfWrap('ชักนานเกิน', '5–15 นาที'), compact: true, bgWhite: true },
        { name: 'pfSeizureDetail', value: 'recurrent_24h', title: pfWrap('ชักซ้ำเกิน 1 ครั้ง', 'ใน 24 ชม.'), compact: true, bgWhite: true },
        { name: 'pfSeizureDetail', value: 'focal_unilateral', title: pfWrap('ชักกระตุก', 'เฉพาะข้างใดข้างหนึ่ง'), compact: true, bgWhite: true },
        { name: 'pfSeizureDetail', value: 'postictal_lethargy', title: pfWrap('หลังหยุดชัก', 'ยังซึมไม่ตื่นดี'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.4 ระบบผิวหนัง ปาก ตา และแขนขา -->
  <div class="py-4 border-b border-slate-100">
    ${renderPfSysHeader('sparkles', 'text-orange-600', '2.4 ระบบผิวหนัง ปาก ตา และแขนขา', 'pf_sx_skin_none', "handlePfGroupNone('pf_sx_skin_none',['pf_sx_rash','pf_sx_petechiae','pf_sx_poor_perfusion','pf_sx_limb_abscess','pf_sx_kawasaki'],[{wrap:'pfRashBranch',clearNames:['pfRashDetail'],clearInputs:['pf_rash_loc_text']},{wrap:'pfLimbBranch',clearNames:['pfLimbDetail'],clearInputs:['pf_limb_loc_text']},{wrap:'pfKawasakiBranch',clearNames:['pfKawasakiDetail']}])")}
    ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pf_sx_rash', onchange: "handlePfItemToggle('pf_sx_skin_none','pf_sx_rash','pfRashBranch',{names:['pfRashDetail'],inputs:['pf_rash_loc_text']})", title: pfWrap('มีผื่น /', 'ตุ่มใสตามตัว') },
      { id: 'pf_sx_petechiae', onchange: "handlePfItemToggle('pf_sx_skin_none','pf_sx_petechiae')", title: pfWrap('จุดจ้ำเลือด /', 'กดแล้วไม่จาง') },
      { id: 'pf_sx_poor_perfusion', onchange: "handlePfItemToggle('pf_sx_skin_none','pf_sx_poor_perfusion')", title: pfWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pf_sx_limb_abscess', onchange: "handlePfItemToggle('pf_sx_skin_none','pf_sx_limb_abscess','pfLimbBranch',{names:['pfLimbDetail'],inputs:['pf_limb_loc_text']})", title: pfWrap('แผลบวมแดง /', 'ไม่ยอมขยับแขนขา') },
      { wrapId: 'pf_card_kawasaki', id: 'pf_sx_kawasaki', onchange: "handlePfItemToggle('pf_sx_skin_none','pf_sx_kawasaki','pfKawasakiBranch',{names:['pfKawasakiDetail']})", title: pfWrap('ตาแดง / ปากแดงแตก', '/ มือเท้าบวม') }
    ])}

    <div id="pfRashBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block">ลักษณะของผื่น (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pfRashDetail', value: 'maculopapular', title: pfWrap('ผื่นแดงจุดเล็ก', 'ตามตัว/หน้า'), compact: true, bgWhite: true },
        { name: 'pfRashDetail', value: 'hfmd_vesicles', title: pfWrap('ตุ่มใสที่มือ เท้า', 'หรือในปาก'), compact: true, bgWhite: true },
        { name: 'pfRashDetail', value: 'erythroderma_peeling', title: pfWrap('ผื่นแดงเป็นปื้น', '/ ลอก'), compact: true, bgWhite: true }
      ])}
      <input type="text" id="pf_rash_loc_text" placeholder="ระบุตำแหน่งผื่น (ถ้าทราบ เช่น ลำตัว, มือเท้า, แก้ม...)" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div id="pfLimbBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block">รายละเอียดแผลบวมแดง / แขนขา:</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfLimbDetail', value: 'cellulitis_abscess', title: pfWrap('ผิวหนังบวมแดง ร้อน', '/ มีฝีหนอง'), compact: true, bgWhite: true },
        { name: 'pfLimbDetail', value: 'refuse_move_limb', title: pfWrap('ไม่ยอมขยับแขนขา /', 'ไม่ยอมเดินลงน้ำหนัก'), compact: true, bgWhite: true }
      ])}
      <input type="text" id="pf_limb_loc_text" placeholder="ระบุตำแหน่งที่เป็น (เช่น ขาซ้าย, หัวเข่า, ก้น...)" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div id="pfKawasakiBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block mb-2">อาการร่วมที่ตา ปาก มือเท้า และคอ (เลือกได้หลายข้อ):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'pfKawasakiDetail', value: 'conjunctivitis', title: pfWrap('ตาแดง 2 ข้าง', 'ไม่มีขี้ตา'), compact: true, bgWhite: true },
        { name: 'pfKawasakiDetail', value: 'oral_changes', title: pfWrap('ปากแดงแห้งแตก /', 'ลิ้นแดง'), compact: true, bgWhite: true },
        { name: 'pfKawasakiDetail', value: 'extremity_swelling', title: pfWrap('มือเท้าบวมแดง'), compact: true, bgWhite: true },
        { name: 'pfKawasakiDetail', value: 'cervical_node', title: pfWrap('ก้อนบวมที่คอ', '(ต่อมน้ำเหลือง)'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.5 ระบบทางเดินปัสสาวะ (< 1y vs 1-5y) -->
  <div class="py-4 border-b border-slate-100">
    ${renderPfSysHeader('droplet', 'text-indigo-600', '2.5 ระบบทางเดินปัสสาวะ', 'pf_sx_gu_none', "handlePfGroupNone('pf_sx_gu_none',['pf_sx_gu_foul','pf_sx_gu_turbid_infant','pf_sx_gu_cry','pf_sx_gu_dysuria','pf_sx_gu_freq','pf_sx_gu_turbid_child','pf_sx_gu_flank'])")}
    <div id="pfGuInfantWrap" class="hidden">
      ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pf_sx_gu_foul', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_foul')", title: pfWrap('ปัสสาวะมีกลิ่นฉุน', 'ผิดปกติ') },
        { id: 'pf_sx_gu_turbid_infant', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_turbid_infant')", title: pfWrap('ปัสสาวะขุ่น /', 'มีเลือดปนในผ้าอ้อม') },
        { id: 'pf_sx_gu_cry', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_cry')", title: pfWrap('ร้องไห้มาก', 'เวลาปัสสาวะ') }
      ])}
    </div>
    <div id="pfGuChildWrap">
      ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
        { id: 'pf_sx_gu_dysuria', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_dysuria')", title: pfWrap('ปัสสาวะแสบขัด /', 'ร้องเจ็บ') },
        { id: 'pf_sx_gu_freq', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_freq')", title: pfWrap('ปัสสาวะบ่อย /', 'ราดผิดปกติ') },
        { id: 'pf_sx_gu_turbid_child', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_turbid_child')", title: pfWrap('ปัสสาวะขุ่น /', 'มีเลือดปน') },
        { id: 'pf_sx_gu_flank', onchange: "handlePfItemToggle('pf_sx_gu_none','pf_sx_gu_flank')", title: pfWrap('ปวดบั้นเอว /', 'ท้องน้อย') }
      ])}
    </div>
  </div>

  <!-- 2.6 ประวัติวัคซีน การสัมผัสโรค และประวัติแรกคลอด -->
  <div class="py-4 border-b border-slate-100 space-y-3">
    ${renderPfSysHeader('shield-alert', 'text-emerald-600', '2.6 ประวัติวัคซีน การสัมผัสโรค และประวัติแรกคลอด', 'pf_sx_risk_none', "handlePfGroupNone('pf_sx_risk_none',['pf_peri_preterm','pf_peri_nicu','pf_peri_complication','pf_peri_hsv','pf_risk_vaccine_48h','pf_risk_vaccine_incomplete','pf_risk_close_contact','pf_risk_host'],[{wrap:'pfPeriCompWrap',clearInputs:['pf_peri_comp_text']},{wrap:'pfVaccineWrap',clearInputs:['pf_vaccine_48h_text']},{wrap:'pfHostRiskBranch',clearNames:['pfHostRiskSubTypes'],clearInputs:['pf_host_risk_text']}])", 'ไม่มีประวัติเสี่ยง')}

    <div id="pfPerinatalGroup" class="hidden p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">ประวัติแรกคลอด (เฉพาะทารกอายุ ≤ 3 เดือน):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pf_peri_preterm', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_peri_preterm')", title: pfWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)'), compact: true, bgWhite: true },
        { id: 'pf_peri_nicu', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_peri_nicu')", title: pfWrap('เคยนอนหออภิบาลทารก', '(NICU)'), compact: true, bgWhite: true },
        { id: 'pf_peri_complication', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_peri_complication','pfPeriCompWrap',{inputs:['pf_peri_comp_text']})", title: pfWrap('เด็กมีภาวะแทรกซ้อน', 'หลังคลอด'), compact: true, bgWhite: true },
        { id: 'pf_peri_hsv', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_peri_hsv')", title: pfWrap('มารดามีประวัติเริม', 'ที่อวัยวะเพศ'), compact: true, bgWhite: true }
      ])}
      <div id="pfPeriCompWrap" class="hidden pt-1">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
        <input type="text" id="pf_peri_comp_text" placeholder="เช่น มารดามีไข้, น้ำเดินนาน > 18 ชม., ตัวเหลือง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    ${renderPfGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pf_risk_vaccine_48h', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_risk_vaccine_48h','pfVaccineWrap',{inputs:['pf_vaccine_48h_text']})", title: pfWrap('เพิ่งฉีดวัคซีน', 'ภายใน 48 ชม.') },
      { id: 'pf_risk_vaccine_incomplete', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_risk_vaccine_incomplete')", title: pfWrap('วัคซีนไม่ครบ', 'ตามเกณฑ์อายุ') },
      { id: 'pf_risk_close_contact', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_risk_close_contact')", title: pfWrap('คนในบ้าน /', 'คนใกล้ชิดป่วยมีไข้'), desc: 'เช่น ไข้หวัดใหญ่, โควิด, RSV, มือเท้าปาก, ไข้เลือดออก' },
      { id: 'pf_risk_host', onchange: "handlePfItemToggle('pf_sx_risk_none','pf_risk_host','pfHostRiskBranch',{names:['pfHostRiskSubTypes'],inputs:['pf_host_risk_text']})", title: pfWrap('เคยนอน รพ.', 'ใน 3 เดือน /', 'ได้ยากดภูมิ /', 'คาสายสวน') }
    ])}

    <div id="pfVaccineWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดวัคซีนหรือเข็มที่ฉีด (ถ้าทราบ):</label>
      <input type="text" id="pf_vaccine_48h_text" placeholder="เช่น วัคซีน 2 เดือน, คอตีบ-บาดทะยัก-ไอกรน, ไอพีดี..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div id="pfHostRiskBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <span class="text-xs sm:text-sm font-bold text-slate-800 block">ระบุรายละเอียดประวัติ (เลือกและพิมพ์เพิ่มได้):</span>
      ${renderPfGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pfHostRiskSubTypes', value: 'recent_hosp', title: pfWrap('เคยนอน รพ.', 'ใน 3 เดือน'), compact: true, bgWhite: true },
        { name: 'pfHostRiskSubTypes', value: 'immunosuppressed', title: pfWrap('ได้รับยา', 'กดภูมิคุ้มกัน'), compact: true, bgWhite: true },
        { name: 'pfHostRiskSubTypes', value: 'indwelling_postop', title: pfWrap('คาสายสวน /', 'เพิ่งผ่าตัด'), compact: true, bgWhite: true }
      ])}
      <input type="text" id="pf_host_risk_text" placeholder="ระบุรายละเอียดว่าเป็นอะไร (เช่น นอน รพ. เรื่องปอดอักเสบ, กินยาสเตียรอยด์...)" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 2.7 อาการอื่นๆ ที่ผู้ปกครองต้องการแจ้งเพิ่มเติม -->
  <div class="pt-4">
    <span class="text-xs sm:text-sm font-bold text-slate-800 flex items-center mb-2">
      <i data-lucide="message-square-plus" class="w-4 h-4 mr-1.5 text-slate-500"></i> 2.7 อาการอื่นๆ ที่ผู้ปกครองต้องการแจ้งเพิ่มเติม
    </span>
    <textarea id="pf_other_free" rows="2" placeholder="พิมพ์ระบุอาการอื่นๆ ที่เด็กมีหรือต้องการบอกแพทย์เพิ่มเติม (ถ้ามี)..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PF_FORM_HTML = `
<div id="pediatricFeverQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_fever">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>การเช็ดตัวลดไข้:</strong> เช็ดตัวด้วยผ้าชุบน้ำอุณหภูมิห้องหรือน้ำอุ่นบิดหมาดบริเวณหน้าผาก ซอกคอ รักแร้ และขาหนีบ (ไม่ควรใช้น้ำเย็นจัดหรือแอลกอฮอล์เช็ดตัว)</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> ซึมปลุกไม่ตื่น, ชักเกร็ง, หายใจหอบอกบุ๋ม, ปากหรือตัวเขียวคล้ำ หรือมีจุดจ้ำเลือดตามตัว</p>
      </div>
    </div>
  </div>
  ${PF_CARD1_HTML}
  ${PF_CARD2_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_fever',
  recordCc: 'pediatric_fever',
  titleTh: 'ไข้ ในเด็กอายุ < 5 ปี',
  titleEn: 'Pediatric Fever (< 5 yrs)',
  icon: 'flame',
  sectionDomId: 'pediatricFeverQuestionnaireSection',
  pmhSectionNumber: 3,
  getPmhSectionNumber: () => 3,
  doctorCcBadgeHtml: '<i data-lucide="flame" class="w-3.5 h-3.5 mr-1 text-rose-500"></i> CC: ไข้ ในเด็กอายุ < 5 ปี',
  dateFields: [],
  timeFields: ['pfAntipyreticLastTime'],
  branchIds: [
    'pfAntipyreticBranch', 'pfMaxTempWrap',
    'pfCoughBranch', 'pf_cough_other_wrap', 'pfDyspneaBranch', 'pfEntEarBranch',
    'pfVomitBranch', 'pfDiarrheaBranch', 'pfAbdpainBranch', 'pf_abdpain_other_wrap', 'pfSeizureBranch',
    'pfRashBranch', 'pfLimbBranch', 'pfKawasakiBranch',
    'pfPerinatalGroup', 'pfPeriCompWrap', 'pfVaccineWrap', 'pfHostRiskBranch'
  ],
  inputIdsToClear: [
    'pfDurationVal', 'pfAntipyreticLastTime', 'pfAntipyreticDoseText', 'pfMaxTempVal',
    'pf_cough_other_text', 'pfVomitFreq', 'pfDiarrheaFreq', 'pf_abdpain_other_text', 'pf_rash_loc_text', 'pf_limb_loc_text',
    'pf_peri_comp_text', 'pf_vaccine_48h_text', 'pf_host_risk_text', 'pf_other_free'
  ],
  formHtml: PF_FORM_HTML,

  algorithm: {
    id: 'pediatric_fever',
    schemaCode: 'pediatric_fever',
    titleTh: 'ไข้ ในเด็กอายุ < 5 ปี',
    titleEn: 'Pediatric Fever (< 5 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Neonatal fever <= 28d, airway/respiratory distress, CNS meningitis/seizure, septic shock / poor perfusion / petechiae' },
      { level: 2, criteria: 'Young infant fever 1-3m, Dengue/Ibuprofen risk, Kawasaki/focal deep infection, vulnerable host / perinatal risk' },
      { level: 4, criteria: 'Well-appearing child 3m-5y with mild URI and good oral intake/urine output' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPfAgeAdaptiveUi(ageRes.ageMonths);
  },

  onSelectForm() {
    applyPfAgeAdaptiveUi(getCurrentPfAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? pfConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPfAgeAdaptiveUi(m !== null ? m : getCurrentPfAgeMonths());
    handlePfAntipyreticTakenChange();
    handlePfTempMeasuredChange();
  },

  resetForm() {
    ['pfPattern', 'pfAntipyreticTaken', 'pfAntipyreticResponse', 'pfTempMeasured',
     'pfInfantFeeding', 'pfInfantUrine', 'pfInfantActivity',
     'pfChildFeeding', 'pfChildUrine', 'pfChildActivity'].forEach(n => setPfRadioVal(n, ''));
    ['pfAntipyreticTypes', 'pfCoughDetail', 'pfDyspneaDetail', 'pfEntEarDetail',
     'pfVomitContent', 'pfDiarrheaStool', 'pfAbdpainDetail', 'pfSeizureDetail',
     'pfRashDetail', 'pfLimbDetail', 'pfKawasakiDetail', 'pfHostRiskSubTypes'].forEach(n => setPfCheckboxGroup(n, []));
    [
      'pfAntipyreticTimeUnknown', 'pfMaxTempUnknown',
      'pf_sx_resp_none', 'pf_sx_cough', 'pf_cough_other_chk', 'pf_sx_rhinorrhea', 'pf_sx_dyspnea', 'pf_sx_apnea_grunting', 'pf_sx_ent_ear',
      'pf_sx_gi_none', 'pf_sx_vomit', 'pf_sx_diarrhea', 'pf_sx_abd_distension', 'pf_sx_neo_jaundice_umb', 'pf_sx_abdpain', 'pf_abdpain_other_chk',
      'pf_sx_neuro_none', 'pf_sx_seizure', 'pf_sx_lethargy_neuro', 'pf_sx_fontanelle', 'pf_sx_high_cry_hypotonia', 'pf_sx_stiff_neck', 'pf_sx_headache_confusion',
      'pf_sx_skin_none', 'pf_sx_rash', 'pf_sx_petechiae', 'pf_sx_poor_perfusion', 'pf_sx_limb_abscess', 'pf_sx_kawasaki',
      'pf_sx_gu_none', 'pf_sx_gu_foul', 'pf_sx_gu_turbid_infant', 'pf_sx_gu_cry', 'pf_sx_gu_dysuria', 'pf_sx_gu_freq', 'pf_sx_gu_turbid_child', 'pf_sx_gu_flank',
      'pf_sx_risk_none', 'pf_peri_preterm', 'pf_peri_nicu', 'pf_peri_complication', 'pf_peri_hsv',
      'pf_risk_vaccine_48h', 'pf_risk_vaccine_incomplete', 'pf_risk_close_contact', 'pf_risk_host'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePfBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('pfDurationUnit');
    if (durUnit) durUnit.value = 'days';
    applyPfAgeAdaptiveUi(24);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = pfConvertAgeToMonths(ageVal, ageUnit);
    const { isLte3m, isLte1y } = getPfAgeFlags(ageMonths);

    const rawDur = parseFloat(document.getElementById('pfDurationVal')?.value);
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('pfDurationUnit')?.value || 'days';
    const feverPattern = getPfRadioVal('pfPattern') || '';

    const pfAntipyreticTaken = getPfRadioVal('pfAntipyreticTaken') || '';
    const antipyreticResponse = pfAntipyreticTaken === 'taken' ? (getPfRadioVal('pfAntipyreticResponse') || '') : '';
    const pfAntipyreticTypes = pfAntipyreticTaken === 'taken' ? getPfCheckedVals('pfAntipyreticTypes') : [];
    const pfAntipyreticTimeUnknown = pfAntipyreticTaken === 'taken' && Boolean(document.getElementById('pfAntipyreticTimeUnknown')?.checked);
    const pfAntipyreticLastTime = (pfAntipyreticTaken === 'taken' && !pfAntipyreticTimeUnknown)
      ? (document.getElementById('pfAntipyreticLastTime')?.value?.trim() || '')
      : '';
    const pfAntipyreticDoseText = pfAntipyreticTaken === 'taken'
      ? (document.getElementById('pfAntipyreticDoseText')?.value?.trim() || '')
      : '';

    const pfTempMeasured = getPfRadioVal('pfTempMeasured') || '';
    const pfMaxTempUnknown = pfTempMeasured === 'measured' && Boolean(document.getElementById('pfMaxTempUnknown')?.checked);
    const rawTemp = parseFloat(document.getElementById('pfMaxTempVal')?.value);
    const pfMaxTempVal = (pfTempMeasured === 'measured' && !pfMaxTempUnknown && !isNaN(rawTemp)) ? rawTemp : null;

    const feedingStatus = isLte3m ? getPfRadioVal('pfInfantFeeding') : getPfRadioVal('pfChildFeeding');
    const urineStatus = isLte3m ? getPfRadioVal('pfInfantUrine') : getPfRadioVal('pfChildUrine');
    const activityStatus = isLte3m ? getPfRadioVal('pfInfantActivity') : getPfRadioVal('pfChildActivity');

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => document.getElementById(id)?.value?.trim() || '';

    const cough = chk('pf_sx_cough');
    const dyspnea = chk('pf_sx_dyspnea');
    const entEar = !isLte3m && chk('pf_sx_ent_ear');
    const vomit = chk('pf_sx_vomit');
    const diarrhea = chk('pf_sx_diarrhea');
    const abdpain = !isLte3m && chk('pf_sx_abdpain');
    const seizure = chk('pf_sx_seizure');
    const rash = chk('pf_sx_rash');
    const limbAbscess = chk('pf_sx_limb_abscess');
    const kawasaki = !isLte3m && chk('pf_sx_kawasaki');
    const periComplication = isLte3m && chk('pf_peri_complication');
    const riskVaccine48h = chk('pf_risk_vaccine_48h');
    const riskHost = chk('pf_risk_host');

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
      chief_complaint: 'pediatric_fever',
      chief_complaint_title: 'ไข้ ในเด็กอายุ < 5 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      feverPattern,
      pfAntipyreticTaken,
      antipyreticResponse,
      pfAntipyreticTypes,
      pfAntipyreticTimeUnknown,
      pfAntipyreticLastTime,
      pfAntipyreticDoseText,
      pfTempMeasured,
      pfMaxTempUnknown,
      pfMaxTempVal,
      feedingStatus,
      urineStatus,
      activityStatus,
      pfRespNone: chk('pf_sx_resp_none'),
      cough,
      coughDetails: cough ? getPfCheckedVals('pfCoughDetail') : [],
      pfCoughOtherText: (cough && chk('pf_cough_other_chk')) ? val('pf_cough_other_text') : '',
      rhinorrhea: chk('pf_sx_rhinorrhea'),
      dyspnea,
      dyspneaDetails: dyspnea ? getPfCheckedVals('pfDyspneaDetail') : [],
      apneaGrunting: isLte3m && chk('pf_sx_apnea_grunting'),
      entEar,
      entEarDetails: entEar ? getPfCheckedVals('pfEntEarDetail') : [],
      pfGiNone: chk('pf_sx_gi_none'),
      vomit,
      vomitFreq: vomit ? (parseInt(val('pfVomitFreq'), 10) || 1) : 0,
      vomitContents: vomit ? getPfCheckedVals('pfVomitContent') : [],
      diarrhea,
      diarrheaFreq: diarrhea ? (parseInt(val('pfDiarrheaFreq'), 10) || 1) : 0,
      diarrheaStools: diarrhea ? getPfCheckedVals('pfDiarrheaStool') : [],
      abdDistension: chk('pf_sx_abd_distension'),
      neoJaundiceUmb: isLte3m && chk('pf_sx_neo_jaundice_umb'),
      abdpain,
      abdpainDetails: abdpain ? getPfCheckedVals('pfAbdpainDetail') : [],
      abdpainOtherText: (abdpain && chk('pf_abdpain_other_chk')) ? val('pf_abdpain_other_text') : '',
      pfNeuroNone: chk('pf_sx_neuro_none'),
      seizure,
      seizureDetails: seizure ? getPfCheckedVals('pfSeizureDetail') : [],
      lethargyNeuro: chk('pf_sx_lethargy_neuro'),
      fontanelleBulging: isLte1y && chk('pf_sx_fontanelle'),
      highCryHypotonia: isLte1y && chk('pf_sx_high_cry_hypotonia'),
      stiffNeck: !isLte1y && chk('pf_sx_stiff_neck'),
      headacheConfusion: !isLte1y && chk('pf_sx_headache_confusion'),
      pfSkinNone: chk('pf_sx_skin_none'),
      rash,
      rashDetails: rash ? getPfCheckedVals('pfRashDetail') : [],
      rashLocText: rash ? val('pf_rash_loc_text') : '',
      petechiae: chk('pf_sx_petechiae'),
      poorPerfusion: chk('pf_sx_poor_perfusion'),
      limbAbscess,
      limbDetails: limbAbscess ? getPfCheckedVals('pfLimbDetail') : [],
      limbLocText: limbAbscess ? val('pf_limb_loc_text') : '',
      kawasaki,
      kawasakiDetails: kawasaki ? getPfCheckedVals('pfKawasakiDetail') : [],
      pfGuNone: chk('pf_sx_gu_none'),
      guFoulSmell: isLte1y && chk('pf_sx_gu_foul'),
      guTurbidInfant: isLte1y && chk('pf_sx_gu_turbid_infant'),
      guCryVoid: isLte1y && chk('pf_sx_gu_cry'),
      guDysuria: !isLte1y && chk('pf_sx_gu_dysuria'),
      guFreqEnuresis: !isLte1y && chk('pf_sx_gu_freq'),
      guTurbidChild: !isLte1y && chk('pf_sx_gu_turbid_child'),
      guFlankPain: !isLte1y && chk('pf_sx_gu_flank'),
      pfRiskNone: chk('pf_sx_risk_none'),
      periPreterm: isLte3m && chk('pf_peri_preterm'),
      periNicu: isLte3m && chk('pf_peri_nicu'),
      periComplication,
      periComplicationText: periComplication ? val('pf_peri_comp_text') : '',
      periMaternalHsv: isLte3m && chk('pf_peri_hsv'),
      riskVaccine48h,
      riskVaccine48hText: riskVaccine48h ? val('pf_vaccine_48h_text') : '',
      riskVaccineIncomplete: chk('pf_risk_vaccine_incomplete'),
      riskCloseContact: chk('pf_risk_close_contact'),
      riskHost,
      pfHostRiskSubTypes: riskHost ? getPfCheckedVals('pfHostRiskSubTypes') : [],
      pfHostRiskText: riskHost ? val('pf_host_risk_text') : '',
      otherSymptomsFree: val('pf_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricFeverOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = pfConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    const resolvedMonths = ageMonths !== null ? ageMonths : 24;
    applyPfAgeAdaptiveUi(resolvedMonths);
    const { isLte3m } = getPfAgeFlags(resolvedMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = v ?? ''; };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePfBranch(wrapId, Boolean(v));
    };

    setElVal('pfDurationVal', patient.durationVal ?? '');
    setElVal('pfDurationUnit', patient.durationUnit || 'days');
    setPfRadioVal('pfPattern', patient.feverPattern);

    setPfRadioVal('pfAntipyreticTaken', patient.pfAntipyreticTaken);
    handlePfAntipyreticTakenChange(patient.pfAntipyreticTaken);
    if (patient.pfAntipyreticTaken === 'taken') {
      setPfRadioVal('pfAntipyreticResponse', patient.antipyreticResponse);
      setPfCheckboxGroup('pfAntipyreticTypes', patient.pfAntipyreticTypes);
      setElChk('pfAntipyreticTimeUnknown', patient.pfAntipyreticTimeUnknown);
      setElVal('pfAntipyreticLastTime', patient.pfAntipyreticTimeUnknown ? '' : (patient.pfAntipyreticLastTime || ''));
      setElVal('pfAntipyreticDoseText', patient.pfAntipyreticDoseText || '');
    }

    setPfRadioVal('pfTempMeasured', patient.pfTempMeasured);
    handlePfTempMeasuredChange(patient.pfTempMeasured);
    setElChk('pfMaxTempUnknown', patient.pfMaxTempUnknown);
    setElVal('pfMaxTempVal', patient.pfMaxTempUnknown ? '' : (patient.pfMaxTempVal ?? ''));

    setPfRadioVal(isLte3m ? 'pfInfantFeeding' : 'pfChildFeeding', patient.feedingStatus);
    setPfRadioVal(isLte3m ? 'pfInfantUrine' : 'pfChildUrine', patient.urineStatus);
    setPfRadioVal(isLte3m ? 'pfInfantActivity' : 'pfChildActivity', patient.activityStatus);

    setElChk('pf_sx_resp_none', patient.pfRespNone);
    setElChk('pf_sx_cough', patient.cough, 'pfCoughBranch');
    if (patient.cough) {
      setPfCheckboxGroup('pfCoughDetail', patient.coughDetails);
      setElChk('pf_cough_other_chk', Boolean(patient.pfCoughOtherText), 'pf_cough_other_wrap');
      setElVal('pf_cough_other_text', patient.pfCoughOtherText || '');
    }
    setElChk('pf_sx_rhinorrhea', patient.rhinorrhea);
    setElChk('pf_sx_dyspnea', patient.dyspnea, 'pfDyspneaBranch');
    if (patient.dyspnea) setPfCheckboxGroup('pfDyspneaDetail', patient.dyspneaDetails);
    setElChk('pf_sx_apnea_grunting', patient.apneaGrunting);
    setElChk('pf_sx_ent_ear', patient.entEar, 'pfEntEarBranch');
    if (patient.entEar) setPfCheckboxGroup('pfEntEarDetail', patient.entEarDetails);

    setElChk('pf_sx_gi_none', patient.pfGiNone);
    setElChk('pf_sx_vomit', patient.vomit, 'pfVomitBranch');
    if (patient.vomit) {
      setElVal('pfVomitFreq', patient.vomitFreq || '');
      setPfCheckboxGroup('pfVomitContent', patient.vomitContents);
    }
    setElChk('pf_sx_diarrhea', patient.diarrhea, 'pfDiarrheaBranch');
    if (patient.diarrhea) {
      setElVal('pfDiarrheaFreq', patient.diarrheaFreq || '');
      setPfCheckboxGroup('pfDiarrheaStool', patient.diarrheaStools);
    }
    setElChk('pf_sx_abd_distension', patient.abdDistension);
    setElChk('pf_sx_neo_jaundice_umb', patient.neoJaundiceUmb);
    setElChk('pf_sx_abdpain', patient.abdpain, 'pfAbdpainBranch');
    if (patient.abdpain) {
      setPfCheckboxGroup('pfAbdpainDetail', patient.abdpainDetails);
      setElChk('pf_abdpain_other_chk', Boolean(patient.abdpainOtherText), 'pf_abdpain_other_wrap');
      setElVal('pf_abdpain_other_text', patient.abdpainOtherText || '');
    }

    setElChk('pf_sx_neuro_none', patient.pfNeuroNone);
    setElChk('pf_sx_seizure', patient.seizure, 'pfSeizureBranch');
    if (patient.seizure) setPfCheckboxGroup('pfSeizureDetail', patient.seizureDetails);
    setElChk('pf_sx_lethargy_neuro', patient.lethargyNeuro);
    setElChk('pf_sx_fontanelle', patient.fontanelleBulging);
    setElChk('pf_sx_high_cry_hypotonia', patient.highCryHypotonia);
    setElChk('pf_sx_stiff_neck', patient.stiffNeck);
    setElChk('pf_sx_headache_confusion', patient.headacheConfusion);

    setElChk('pf_sx_skin_none', patient.pfSkinNone);
    setElChk('pf_sx_rash', patient.rash, 'pfRashBranch');
    if (patient.rash) {
      setPfCheckboxGroup('pfRashDetail', patient.rashDetails);
      setElVal('pf_rash_loc_text', patient.rashLocText || '');
    }
    setElChk('pf_sx_petechiae', patient.petechiae);
    setElChk('pf_sx_poor_perfusion', patient.poorPerfusion);
    setElChk('pf_sx_limb_abscess', patient.limbAbscess, 'pfLimbBranch');
    if (patient.limbAbscess) {
      setPfCheckboxGroup('pfLimbDetail', patient.limbDetails);
      setElVal('pf_limb_loc_text', patient.limbLocText || '');
    }
    setElChk('pf_sx_kawasaki', patient.kawasaki, 'pfKawasakiBranch');
    if (patient.kawasaki) setPfCheckboxGroup('pfKawasakiDetail', patient.kawasakiDetails);

    setElChk('pf_sx_gu_none', patient.pfGuNone);
    setElChk('pf_sx_gu_foul', patient.guFoulSmell);
    setElChk('pf_sx_gu_turbid_infant', patient.guTurbidInfant);
    setElChk('pf_sx_gu_cry', patient.guCryVoid);
    setElChk('pf_sx_gu_dysuria', patient.guDysuria);
    setElChk('pf_sx_gu_freq', patient.guFreqEnuresis);
    setElChk('pf_sx_gu_turbid_child', patient.guTurbidChild);
    setElChk('pf_sx_gu_flank', patient.guFlankPain);

    setElChk('pf_sx_risk_none', patient.pfRiskNone);
    setElChk('pf_peri_preterm', patient.periPreterm);
    setElChk('pf_peri_nicu', patient.periNicu);
    setElChk('pf_peri_complication', patient.periComplication, 'pfPeriCompWrap');
    setElVal('pf_peri_comp_text', patient.periComplicationText || '');
    setElChk('pf_peri_hsv', patient.periMaternalHsv);
    setElChk('pf_risk_vaccine_48h', patient.riskVaccine48h, 'pfVaccineWrap');
    setElVal('pf_vaccine_48h_text', patient.riskVaccine48hText || '');
    setElChk('pf_risk_vaccine_incomplete', patient.riskVaccineIncomplete);
    setElChk('pf_risk_close_contact', patient.riskCloseContact);
    setElChk('pf_risk_host', patient.riskHost, 'pfHostRiskBranch');
    if (patient.riskHost) {
      setPfCheckboxGroup('pfHostRiskSubTypes', patient.pfHostRiskSubTypes);
      setElVal('pf_host_risk_text', patient.pfHostRiskText || '');
    }

    setElVal('pf_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricFeverRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricFeverRedFlags,
  updateOutputs: updatePediatricFeverOutputs,

  seedPatients: [
    {
      id: 'case-pf-01',
      queue_number: 'P1-001',
      hn: '6790101',
      name: 'ด.ช.ปภังกร น้อยใจบุญ',
      age: 18,
      ageUnit: 'days',
      weightKg: 3.1,
      gender: 'ชาย',
      chief_complaint: 'pediatric_fever',
      chief_complaint_title: 'ไข้ ในเด็กอายุ < 5 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T01:15:00.000Z',
      durationVal: 6,
      durationUnit: 'hours',
      feverPattern: 'chills_and_rigor',
      pfAntipyreticTaken: 'not_taken',
      antipyreticResponse: '',
      pfAntipyreticTypes: [],
      pfTempMeasured: 'measured',
      pfMaxTempVal: 38.3,
      feedingStatus: 'decreased',
      urineStatus: 'decreased',
      activityStatus: 'irritable_lethargic',
      pfRespNone: true,
      pfGiNone: true,
      pfNeuroNone: true,
      pfSkinNone: true,
      pfGuNone: true,
      pfRiskNone: false,
      periComplication: true,
      periComplicationText: 'มารดามีน้ำเดินนาน 22 ชั่วโมงก่อนคลอด',
      otherSymptomsFree: 'มือเท้าเย็น ดูดนมได้น้อยลงตั้งแต่เช้ามืด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pf-02',
      queue_number: 'P2-002',
      hn: '6790102',
      name: 'ด.ญ.ณัฐนิชา ใจสะอาด',
      age: 2,
      ageUnit: 'months',
      weightKg: 5.2,
      gender: 'หญิง',
      chief_complaint: 'pediatric_fever',
      chief_complaint_title: 'ไข้ ในเด็กอายุ < 5 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T01:30:00.000Z',
      durationVal: 1,
      durationUnit: 'days',
      feverPattern: 'continuous_high',
      pfAntipyreticTaken: 'taken',
      antipyreticResponse: 'temporary_relief',
      pfAntipyreticTypes: ['paracetamol'],
      pfAntipyreticLastTime: '06:00',
      pfAntipyreticDoseText: '2 ซีซี',
      pfTempMeasured: 'measured',
      pfMaxTempVal: 38.6,
      feedingStatus: 'normal',
      urineStatus: 'decreased',
      activityStatus: 'irritable_lethargic',
      pfRespNone: true,
      pfGiNone: true,
      pfNeuroNone: true,
      pfSkinNone: true,
      pfGuNone: false,
      guFoulSmell: true,
      guTurbidInfant: true,
      guCryVoid: true,
      pfRiskNone: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pf-03',
      queue_number: 'P2-003',
      hn: '6790103',
      name: 'ด.ช.ธีรภัทร รุ่งเรือง',
      age: 2,
      ageUnit: 'years',
      weightKg: 12.4,
      gender: 'ชาย',
      chief_complaint: 'pediatric_fever',
      chief_complaint_title: 'ไข้ ในเด็กอายุ < 5 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T01:45:00.000Z',
      durationVal: 5,
      durationUnit: 'days',
      feverPattern: 'continuous_high',
      pfAntipyreticTaken: 'taken',
      antipyreticResponse: 'refractory',
      pfAntipyreticTypes: ['paracetamol', 'ibuprofen'],
      pfAntipyreticTimeUnknown: false,
      pfAntipyreticLastTime: '05:30',
      pfAntipyreticDoseText: '5 ซีซี',
      pfTempMeasured: 'measured',
      pfMaxTempVal: 39.5,
      feedingStatus: 'decreased',
      urineStatus: 'normal',
      activityStatus: 'irritable_lethargic',
      pfRespNone: true,
      pfGiNone: true,
      pfNeuroNone: true,
      pfSkinNone: false,
      rash: true,
      rashDetails: ['maculopapular'],
      rashLocText: 'ลำตัวและขาหนีบ',
      kawasaki: true,
      kawasakiDetails: ['conjunctivitis', 'oral_changes', 'extremity_swelling'],
      pfGuNone: true,
      pfRiskNone: true,
      otherSymptomsFree: 'ไข้ไม่ลดลงมา 5 วัน ตาแดงไม่มีขี้ตา ปากแดงแตก',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pf-04',
      queue_number: 'P4-004',
      hn: '6790104',
      name: 'ด.ญ.พิมพ์ชนก แสนดี',
      age: 3,
      ageUnit: 'years',
      weightKg: 14.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_fever',
      chief_complaint_title: 'ไข้ ในเด็กอายุ < 5 ปี',
      status: 'waiting',
      timestamp: '2026-11-26T02:00:00.000Z',
      durationVal: 1,
      durationUnit: 'days',
      feverPattern: 'low_grade',
      pfAntipyreticTaken: 'taken',
      antipyreticResponse: 'temporary_relief',
      pfAntipyreticTypes: ['paracetamol'],
      pfAntipyreticLastTime: '07:00',
      pfAntipyreticDoseText: '1 ช้อนชา',
      pfTempMeasured: 'measured',
      pfMaxTempVal: 37.9,
      feedingStatus: 'normal',
      urineStatus: 'normal',
      activityStatus: 'alert',
      pfRespNone: false,
      cough: true,
      coughDetails: ['dry'],
      rhinorrhea: true,
      pfGiNone: true,
      pfNeuroNone: true,
      pfSkinNone: true,
      pfGuNone: true,
      pfRiskNone: false,
      riskCloseContact: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
