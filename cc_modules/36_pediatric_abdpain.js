// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 36_pediatric_abdpain.js
// อาการนำ: ปวดท้อง ในเด็กอายุ < 12 ปี (Pediatric Abdominal Pain < 12 yrs)
// อิงแม่แบบ OPQRST + Emoji Pain Scale จาก 01_abdpain.js
// + จุดตัดช่วงอายุ (min, max] (<= 3 เดือน, > 3 เดือน – <= 3 ปี, > 3 – 12 ปี)
// + Uniform Typography Scaling + Zero Default Bias + Core Guard TDD 100%
// =========================================================================

const PA_INFANT_MAX_MONTHS = 3;
const PA_TODDLER_MAX_MONTHS = 36;
const PA_FEMALE_MIN_MONTHS = 120;

let paPainScoreTouched = false;

const PA_LABELS = {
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
  onset: {
    sudden_severe: 'ปวดรุนแรงเฉียบพลันทันที',
    gradual_worsening: 'ค่อยๆ ปวดมากขึ้นเรื่อยๆ',
    intermittent_cramps: 'ปวดเป็นพักๆ เป็นๆ หายๆ',
    unspecified: 'ไม่ได้ระบุรูปแบบการเริ่ม'
  },
  intermittentBaseline: {
    pain_free: 'ช่วงเว้นหายสนิท เล่นหรือหลับได้ปกติ',
    persistent: 'ช่วงเว้นยังซึมลงหรือยังปวดอยู่ตลอด'
  },
  infantCry: {
    consolable: 'ร้องกวนบ้าง ยังปลอบให้หยุดได้',
    intermittent_legs_up: 'ร้องไห้งอขาเป็นพักๆ ปลอบยาก',
    constant_lethargic: 'ร้องเสียงแหลมตลอด / ซึมตัวอ่อน',
    unspecified: 'ไม่ได้ระบุอาการร้องกวน'
  },
  infantFeeding: {
    normal: 'ดูดนมได้ปกติ',
    decreased: 'ดูดนมลดลงมากกว่าครึ่ง',
    refusing: 'ไม่ยอมดูดนม / อาเจียนออกหมด',
    unspecified: 'ไม่ได้ระบุการดูดนม'
  },
  infantUrine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง',
    unspecified: 'ไม่ได้ระบุจำนวนผ้าอ้อมเปียก'
  },
  toddlerCry: {
    playful: 'ยังเดินเล่นได้เป็นช่วงๆ',
    legs_up_lethargic: 'ร้องไห้งอขาเป็นพักๆ สลับซึม',
    inconsolable_lethargic: 'งอแงปลอบไม่หยุด / ซึมมาก',
    unspecified: 'ไม่ได้ระบุท่าทางและอาการร้อง'
  },
  childFeeding: {
    normal: 'กินอาหาร/ดื่มนมได้ใกล้เคียงปกติ',
    decreased: 'กินลดลง แต่ยังจิบน้ำหรือนมได้',
    refusing: 'ไม่ยอมกินดื่มเลย / อาเจียนออกหมด',
    unspecified: 'ไม่ได้ระบุการกินอาหาร/ดื่มนม'
  },
  childUrine: {
    normal: 'ปัสสาวะ/ผ้าอ้อมปกติ',
    decreased: 'ปัสสาวะน้อยลง / สีเข้มมาก',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง',
    unspecified: 'ไม่ได้ระบุการปัสสาวะ'
  },
  toddlerLoc: {
    diffuse: 'ทั่วทั้งท้อง',
    periumbilical: 'รอบสะดือ',
    rlq: 'ท้องน้อยขวา',
    cannot_localize: 'ยังบอกตำแหน่งไม่ได้'
  },
  olderLoc: {
    epigastrium: 'ใต้ลิ้นปี่',
    ruq: 'ชายโครงขวา',
    luq: 'ชายโครงซ้าย',
    periumbilical: 'รอบสะดือ',
    rlq: 'ท้องน้อยขวา',
    llq: 'ท้องน้อยซ้าย',
    suprapubic: 'ท้องน้อยตรงกลาง/หัวหน่าว',
    diffuse: 'ทั่วทั้งท้อง'
  },
  painChar: {
    colicky: 'บิดเกร็งเป็นพักๆ',
    burning: 'แสบร้อน / จุกแสบ',
    dull: 'ตื้อๆ แน่นๆ หน่วงๆ',
    sharp: 'เสียดแทงรุนแรง'
  },
  radiation: {
    back_mid: 'ร้าวทะลุกลางหลัง',
    back_right: 'ร้าวไปหลังขวา/สะบักขวา',
    flank_groin: 'ร้าวไปบั้นเอว/ขาหนีบ'
  },
  factor: {
    jarring_movement: 'ขยับตัว/ไอ/เดินสะเทือนแล้วเจ็บสะท้าน',
    postprandial_worse: 'ปวดมากขึ้นหลังทานอาหาร',
    empty_stomach_worse: 'ปวดมากขึ้นตอนท้องว่าง',
    defecation_relief: 'ถ่ายอุจจาระหรือผายลมแล้วดีขึ้น'
  },
  vomitContent: {
    milk_food: 'นมหรือเศษอาหาร',
    bilious_green: 'น้ำดีสีเขียว',
    bloody_coffee: 'ปนเลือดสด/สีดำคล้ายกากกาแฟ',
    projectile: 'อาเจียนพุ่งแรงทุกครั้งหลังกิน'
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
  pregnancy: {
    premenarche: 'ยังไม่เคยมีประจำเดือน',
    not_pregnant: 'มีประจำเดือนปกติ ไม่ได้ตั้งครรภ์',
    missed_period: 'ขาดประจำเดือน / สงสัยตั้งครรภ์',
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
function paConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePaAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '3y_to_12y';
  if (ageMonths <= PA_INFANT_MAX_MONTHS) return 'lt_3m';
  if (ageMonths <= PA_TODDLER_MAX_MONTHS) return '3m_to_3y';
  return '3y_to_12y';
}

function getPaAgeFlags(ageMonths) {
  const stage = resolvePaAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte3m = valid && ageMonths <= PA_INFANT_MAX_MONTHS;
  const isGt3m = !valid || ageMonths > PA_INFANT_MAX_MONTHS;
  const isGt3mTo3y = valid && ageMonths > PA_INFANT_MAX_MONTHS && ageMonths <= PA_TODDLER_MAX_MONTHS;
  const isLte3y = valid && ageMonths <= PA_TODDLER_MAX_MONTHS;
  const isGt3y = !valid || ageMonths > PA_TODDLER_MAX_MONTHS;
  return { stage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y };
}

function getCurrentPaAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return paConvertAgeToMonths(val, unit);
}

function isPaFemaleTitle(arg) {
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

// --- Emoji Pain Scale Helpers (Touched State -> Null on Empty Submit) ---
function clearPaPainScore() {
  paPainScoreTouched = false;
  if (typeof document === 'undefined') return;
  const slider = document.getElementById('paPainScore');
  if (slider) slider.value = 0;
  const emojiEl = document.getElementById('paPainScoreEmoji');
  const textEl = document.getElementById('paPainScoreText');
  const badgeEl = document.getElementById('paPainScoreBadge');
  const clearBtn = document.getElementById('paPainScoreClearBtn');
  if (emojiEl) emojiEl.textContent = '⚪';
  if (textEl) textEl.textContent = 'ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.add('hidden');
}

function handlePaPainScoreChange(val) {
  paPainScoreTouched = true;
  const num = parseInt(val, 10);
  if (isNaN(num) || typeof document === 'undefined') return;
  const emojiEl = document.getElementById('paPainScoreEmoji');
  const textEl = document.getElementById('paPainScoreText');
  const badgeEl = document.getElementById('paPainScoreBadge');
  const clearBtn = document.getElementById('paPainScoreClearBtn');
  if (clearBtn) clearBtn.classList.remove('hidden');

  let emoji = '😐';
  let label = 'ปวดปานกลาง';
  let badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
  if (num === 0) {
    emoji = '😊';
    label = 'สบายดี (ไม่ปวดเลย)';
    badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
  } else if (num <= 3) {
    emoji = '🙂';
    label = 'ปวดเล็กน้อย';
    badgeClass = 'bg-lime-100 text-lime-800 border-lime-300';
  } else if (num <= 6) {
    emoji = '😐';
    label = 'ปวดปานกลาง';
    badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
  } else if (num <= 9) {
    emoji = '😣';
    label = 'ปวดมาก';
    badgeClass = 'bg-rose-100 text-rose-800 border-rose-300';
  } else {
    emoji = '😭';
    label = 'ปวดรุนแรงที่สุด';
    badgeClass = 'bg-red-200 text-red-900 border-red-400';
  }

  if (emojiEl) emojiEl.textContent = emoji;
  if (textEl) textEl.textContent = `${num} / 10 (${label})`;
  if (badgeEl) badgeEl.className = `inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border transition ${badgeClass}`;
}

function setPaPainScore(score) {
  if (score === null || score === undefined || score === '') {
    clearPaPainScore();
    return;
  }
  paPainScoreTouched = true;
  if (typeof document !== 'undefined') {
    const slider = document.getElementById('paPainScore');
    if (slider) slider.value = String(score);
  }
  handlePaPainScoreChange(score);
}

// --- DOM Helpers ---
function togglePaBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPaRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPaRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPaCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPaCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPaChk(id, wrapId, textIds = [], names = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePaBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPaCheckboxGroup(n, []));
}

function handlePaOtherChk(chkId, wrapId, textId, clearNoneId = '') {
  const active = Boolean(document.getElementById(chkId)?.checked);
  if (active && clearNoneId) {
    const n = document.getElementById(clearNoneId);
    if (n) n.checked = false;
  }
  togglePaBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePaOnsetChange() {
  const val = getPaRadioVal('paOnsetMode');
  const isIntermittent = val === 'intermittent_cramps';
  togglePaBranch('paOnsetIntermittentBranch', isIntermittent);
  if (!isIntermittent) setPaRadioVal('paIntermittentBaseline', '');
}

function handlePaOlderLocChange() {
  const locs = getPaCheckedVals('paOlderLoc');
  const hasRlq = locs.includes('rlq');
  togglePaBranch('paRlqBranch', hasRlq);
  if (!hasRlq) {
    clearPaChk('pa_rlq_migration');
    clearPaChk('pa_rlq_jarring');
  }
}

function handlePaGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePaBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPaCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPaRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePaGroupRadioNone(noneId, groupNames = [], checkIds = [], wrapIds = [], textIds = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  groupNames.forEach(n => setPaCheckboxGroup(n, []));
  checkIds.forEach(id => { const c = document.getElementById(id); if (c) c.checked = false; });
  wrapIds.forEach(w => togglePaBranch(w, false));
  textIds.forEach(t => { const inp = document.getElementById(t); if (inp) inp.value = ''; });
}

function handlePaGroupChoice(noneId, groupName) {
  if (getPaCheckedVals(groupName).length > 0) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function handlePaItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePaBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPaCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPaRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePaBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePaVomitNauseaToggle(checked) {
  togglePaBranch('paVomitCharWrap', !checked);
  const vf = document.getElementById('paVomitFreq');
  if (vf) {
    vf.disabled = Boolean(checked);
    if (checked) vf.value = '';
  }
  if (checked) setPaCheckboxGroup('paVomitContent', []);
}

function handlePaNpoTimeUnknown() {
  const unk = Boolean(document.getElementById('paNpoTimeUnknown')?.checked);
  const tEl = document.getElementById('paNpoLastTime');
  if (unk && tEl) tEl.value = '';
}

function handlePaPregnancyChange(val) {
  const v = val || getPaRadioVal('paPregnancyStatus');
  const showWeeks = v === 'pregnant';
  togglePaBranch('paPregnancyWeeksWrap', showWeeks);
  if (!showWeeks) {
    const wEl = document.getElementById('paPregnancyWeeks');
    if (wEl) wEl.value = '';
  }
}

function syncPaFemaleSection(explicitFemale, explicitAgeMonths) {
  if (typeof document === 'undefined') return;
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPaFemaleTitle();
  const ageMonths = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPaAgeMonths();
  const ageAllowsFemale = ageMonths === null || ageMonths === undefined || isNaN(ageMonths) || ageMonths >= PA_FEMALE_MIN_MONTHS;
  const show = isFem && ageAllowsFemale;
  togglePaBranch('paFemaleSection', show);
  if (!show) {
    setPaRadioVal('paPregnancyStatus', '');
    togglePaBranch('paPregnancyWeeksWrap', false);
    const wEl = document.getElementById('paPregnancyWeeks');
    if (wEl) wEl.value = '';
    const lmpEl = document.getElementById('paLmpDate');
    if (lmpEl) lmpEl.value = '';
    ['pa_gyn_none', 'pa_gyn_bleeding', 'pa_gyn_discharge'].forEach(id => clearPaChk(id));
  }
}

// --- 3-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPaAgeAdaptiveUi(ageMonths) {
  const { stage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPaAgeFlags(ageMonths);

  const badgeText = document.getElementById('paAgeStageBadgeText');
  const stageDescMap = {
    lt_3m: 'ชุดคำถาม: ทารกเล็ก (≤ 3 เดือน)',
    '3m_to_3y': 'ชุดคำถาม: เด็กเล็ก (> 3 เดือน – ≤ 3 ปี)',
    '3y_to_12y': 'ชุดคำถาม: เด็กโต (> 3 – 12 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['3y_to_12y'];

  // 1.3 Adaptive Sections
  togglePaBranch('paInfantWrap', isLte3m);
  togglePaBranch('paToddlerWrap', isGt3mTo3y);
  togglePaBranch('paOlderWrap', isGt3y);
  if (!isLte3m) ['paInfantCry', 'paInfantFeeding', 'paInfantUrine'].forEach(n => setPaRadioVal(n, ''));
  if (!isGt3mTo3y) {
    ['paToddlerCry', 'paChildFeeding', 'paChildUrine'].forEach(n => setPaRadioVal(n, ''));
    setPaCheckboxGroup('paToddlerLoc', []);
    clearPaChk('pa_toddler_loc_other_chk', 'pa_toddler_loc_other_wrap', ['pa_toddler_loc_other_text']);
  }
  if (!isGt3y) {
    setPaCheckboxGroup('paOlderLoc', []);
    clearPaChk('pa_older_loc_other_chk', 'pa_older_loc_other_wrap', ['pa_older_loc_other_text']);
    togglePaBranch('paRlqBranch', false);
    clearPaChk('pa_rlq_migration');
    clearPaChk('pa_rlq_jarring');
    setPaCheckboxGroup('paPainChar', []);
    clearPaChk('pa_rad_none');
    setPaCheckboxGroup('paPainRad', []);
    clearPaChk('pa_rad_other_chk', 'pa_rad_other_wrap', ['pa_rad_other_text']);
    clearPaChk('pa_factor_none');
    setPaCheckboxGroup('paPainFactor', []);
    clearPaPainScore();
  }

  // 2.1 Neonatal umbilical/jaundice badge vs child jaundice
  togglePaBranch('pa_card_umbilical', isLte3m);
  if (!isLte3m) clearPaChk('pa_sx_umbilical');

  // 2.2 GU (<= 3y vs > 3y)
  togglePaBranch('paGuYoungWrap', isLte3y);
  togglePaBranch('paGuOlderWrap', isGt3y);
  if (!isLte3y) ['pa_sx_gu_foul', 'pa_sx_gu_turbid', 'pa_sx_gu_cry'].forEach(id => clearPaChk(id));
  if (!isGt3y) ['pa_sx_gu_dysuria', 'pa_sx_gu_hematuria', 'pa_sx_gu_flank'].forEach(id => clearPaChk(id));

  // 2.3 Systemic (> 3m only: DKA & HSP purpura)
  togglePaBranch('pa_card_dka', isGt3m);
  togglePaBranch('pa_card_hsp', isGt3m);
  if (!isGt3m) {
    clearPaChk('pa_sx_dka');
    clearPaChk('pa_sx_hsp');
  }

  // 3.1 Perinatal Box (<= 3m only)
  togglePaBranch('paPerinatalGroup', isLte3m);
  if (!isLte3m) {
    ['pa_peri_preterm', 'pa_peri_nicu'].forEach(id => clearPaChk(id));
    clearPaChk('pa_peri_complication', 'paPeriCompWrap', ['pa_peri_comp_text']);
  }

  syncPaFemaleSection(undefined, ageMonths);
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function paWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPaOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}" ` : '';
  const nameAttr = opt.name ? `name="${opt.name}" ` : '';
  const valAttr = opt.value ? `value="${opt.value}" ` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}" ` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}" ` : '';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const spanCls = opt.colSpanFull ? ' col-span-2 sm:col-span-4' : '';
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const alignCls = opt.desc ? 'items-start' : 'items-center';
  const topCls = opt.desc ? 'mt-0.5 ' : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPaGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPaOpt).join('\n')}</div>`;
}

function renderPaSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = 'ไม่มีอาการในหมวดนี้') {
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

// --- Red Flag Evaluator (Pediatric Abdominal Pain < 12 yrs — 8 Clinical Groups) ---
function evaluatePediatricAbdpainRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = paConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte3m, isLte3y } = getPaAgeFlags(ageMonths);
  const vomitContents = Array.isArray(patient.vomitContents) ? patient.vomitContents : [];
  const diarrheaStools = Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : [];
  const olderLocs = Array.isArray(patient.olderLocs) ? patient.olderLocs : [];

  // 1. Bilious Vomiting / Malrotation Volvulus / Bowel Obstruction / Pyloric Stenosis
  const hasBilious = patient.vomit && vomitContents.includes('bilious_green');
  const hasProjectile = patient.vomit && vomitContents.includes('projectile');
  const hasObstipation = patient.constipation && patient.obstipationType === 'no_stool_no_gas';
  if (hasBilious || hasProjectile || hasObstipation || patient.abdDistension) {
    const bParts = [];
    if (hasBilious) bParts.push('อาเจียนน้ำดีสีเขียว');
    if (hasProjectile) bParts.push('อาเจียนพุ่งแรงทุกครั้งหลังกิน');
    if (hasObstipation) bParts.push('ไม่ถ่ายอุจจาระและไม่ผายลมเลย');
    if (patient.abdDistension) bParts.push('ท้องอืดตึง/แน่นท้องมาก');
    flags.push({
      key: 'pa_rf_bilious_volvulus_obstruction',
      textTh: `สงสัยภาวะลำไส้บิดขั้วหรือลำไส้อุดตัน: ${bParts.join(', ')}`,
      risk: 'เสี่ยง Malrotation with Midgut Volvulus, Intussusception, Pyloric Stenosis หรือ Bowel Obstruction ต้องงดน้ำ/อาหาร (NPO) ให้สารน้ำทางหลอดเลือดดำ และปรึกษาศัลยแพทย์ทันที',
      triageLevel: 1
    });
  }

  // 2. Intussusception / GI Bleeding
  const hasGiBleed = (patient.vomit && vomitContents.includes('bloody_coffee')) ||
    (patient.diarrhea && (diarrheaStools.includes('bloody_mucus') || diarrheaStools.includes('melena_tarry')));
  const hasIntussusCry = (isLte3m && patient.infantCry === 'intermittent_legs_up') ||
    (!isLte3m && isLte3y && (patient.toddlerCry === 'legs_up_lethargic' || patient.toddlerCry === 'inconsolable_lethargic'));
  if (hasGiBleed || (hasIntussusCry && (patient.vomit || patient.onsetMode === 'intermittent_cramps'))) {
    const gParts = [];
    if (patient.vomit && vomitContents.includes('bloody_coffee')) gParts.push('อาเจียนปนเลือด/สีกากกาแฟ');
    if (patient.diarrhea && diarrheaStools.includes('bloody_mucus')) gParts.push('ถ่ายเป็นมูกเลือด');
    if (patient.diarrhea && diarrheaStools.includes('melena_tarry')) gParts.push('ถ่ายดำเหนียว');
    if (hasIntussusCry) gParts.push('ร้องไห้งอขาเป็นพักๆ/สลับซึม');
    flags.push({
      key: 'pa_rf_intussusception_gi_bleed',
      textTh: `สงสัยลำไส้กลืนกันหรือเลือดออกทางเดินอาหาร: ${gParts.join(', ')}`,
      risk: 'เสี่ยง Intussusception หรือ Upper/Lower GI Bleeding ในเด็ก ต้องประเมินสัญญาณชีพ NPO และส่งอัลตราซาวด์ช่องท้องเร่งด่วน',
      triageLevel: 1
    });
  }

  // 3. Incarcerated Hernia / Testicular Torsion
  if (patient.groinLump || patient.scrotalPain) {
    const hParts = [];
    if (patient.groinLump) hParts.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    if (patient.scrotalPain) hParts.push('ปวดมาก/บวมแดงที่ถุงอัณฑะ');
    flags.push({
      key: 'pa_rf_hernia_testicular_torsion',
      textTh: `สงสัยไส้เลื่อนติดคาหรือขั้วอัณฑะบิด: ${hParts.join(', ')}`,
      risk: 'ภาวะฉุกเฉินทางศัลยกรรม (Incarcerated Hernia / Testicular Torsion) เสี่ยงลำไส้หรืออัณฑะขาดเลือด ต้องตรวจคลำและปรึกษาศัลยแพทย์ทันที',
      triageLevel: 1
    });
  }

  // 4. Shock / Sepsis / Severe Dehydration / Infant <= 3m Fever or Omphalitis
  const infantRefuseOrLethargy = patient.feedingStatus === 'refusing' ||
    patient.urineStatus === 'anuria' ||
    patient.infantCry === 'constant_lethargic';
  const infantFeverOrUmb = isLte3m && (patient.fever || patient.umbilicalRed);
  if (patient.poorPerfusion || patient.lethargy || infantRefuseOrLethargy || infantFeverOrUmb) {
    const sParts = [];
    if (patient.poorPerfusion) sParts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.lethargy || patient.infantCry === 'constant_lethargic') sParts.push('ซึมปลุกตื่นยาก/ร้องเสียงแหลมตัวอ่อน');
    if (patient.feedingStatus === 'refusing') sParts.push('ไม่ยอมดูดนม/กินดื่มไม่ได้เลย');
    if (patient.urineStatus === 'anuria') sParts.push('ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (infantFeverOrUmb) sParts.push('ทารก ≤ 3 เดือนมีไข้หรือสะดือบวมแดง');
    flags.push({
      key: 'pa_rf_shock_sepsis_dehydration',
      textTh: `ภาวะช็อก ติดเชื้อรุนแรง หรือขาดน้ำรุนแรงในเด็ก: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Septic Shock, Severe Dehydration หรือ NEC ในทารก ต้องเปิดหลอดเลือดดำให้สารน้ำและประเมินติดเชื้อทันที',
      triageLevel: 1
    });
  }

  // 5. Appendicitis / Peritonitis
  const hasRlqSigns = olderLocs.includes('rlq') && (patient.rlqMigration || patient.rlqJarring || patient.fever || (patient.painScore !== null && patient.painScore >= 7));
  const hasPeritonitis = (olderLocs.includes('diffuse') && patient.painScore !== null && patient.painScore >= 7) ||
    (Array.isArray(patient.painFactors) && patient.painFactors.includes('jarring_movement') && patient.fever);
  if (hasRlqSigns || hasPeritonitis) {
    const aParts = [];
    if (olderLocs.includes('rlq')) aParts.push('ปวดท้องน้อยขวา (RLQ)');
    if (patient.rlqMigration) aParts.push('ย้ายปวดจากรอบสะดือ');
    if (patient.rlqJarring || (Array.isArray(patient.painFactors) && patient.painFactors.includes('jarring_movement'))) aParts.push('เจ็บสะท้านเวลาเดิน/ไอ');
    if (patient.fever) aParts.push('มีไข้ร่วมด้วย');
    if (patient.painScore !== null && patient.painScore >= 7) aParts.push(`ปวดรุนแรง ${patient.painScore}/10`);
    flags.push({
      key: 'pa_rf_appendicitis_peritonitis',
      textTh: `สงสัยไส้ติ่งอักเสบหรือเยื่อบุช่องท้องอักเสบ: ${aParts.join(', ')}`,
      risk: 'เสี่ยง Acute Appendicitis หรือ Ruptured Appendicitis ต้อง NPO ให้สารน้ำและปรึกษาศัลยแพทย์',
      triageLevel: 2
    });
  }

  // 6. Foreign Body Ingestion / Blunt Abdominal Trauma / Prior Abdominal Surgery Obstruction
  const postOpObstruct = patient.riskSurgery && (patient.vomit || patient.abdDistension || hasObstipation);
  if (patient.riskForeignBody || patient.riskTrauma || postOpObstruct) {
    const fParts = [];
    if (patient.riskForeignBody) fParts.push(`สงสัยกลืนของชิ้นเล็ก/ถ่านกระดุม/แม่เหล็ก${patient.fbText ? ` (${patient.fbText})` : ''}`);
    if (patient.riskTrauma) fParts.push(`ถูกกระแทกท้อง/หกล้มกระแทก${patient.traumaText ? ` (${patient.traumaText})` : ''}`);
    if (postOpObstruct) fParts.push('เคยผ่าตัดช่องท้องร่วมกับอาเจียน/ท้องอืด');
    flags.push({
      key: 'pa_rf_foreign_body_trauma',
      textTh: `สงสัยสิ่งแปลกปลอมทางเดินอาหาร บาดเจ็บช่องท้อง หรือพังผืดอุดตัน: ${fParts.join(', ')}`,
      risk: 'ถ่านกระดุม/แม่เหล็กเสี่ยงทะลุในไม่กี่ชั่วโมง ส่วนการกระแทกท้องเสี่ยงอวัยวะภายในฉีกขาด ต้องส่งเอกซเรย์/อัลตราซาวด์ด่วน',
      triageLevel: 1
    });
  }

  // 7. Pediatric DKA / HSP / Dengue Screen
  const hasDka = Boolean(patient.dkaPolydipsiaPolyuria && (patient.tachypnea || patient.vomit || patient.lethargy));
  if (hasDka || patient.hspPurpura) {
    const dParts = [];
    if (hasDka) dParts.push('หิวน้ำบ่อย/ปัสสาวะบ่อย/น้ำหนักลดร่วมกับหอบ/อาเจียน');
    if (patient.hspPurpura) dParts.push('ผื่นจุดจ้ำเลือดที่ขาหรือก้น/ปวดข้อ');
    flags.push({
      key: 'pa_rf_pediatric_dka_hsp',
      textTh: `สงสัยภาวะ DKA หรือโรคหลอดเลือด/เกร็ดเลือดผิดปกติในเด็ก: ${dParts.join(', ')}`,
      risk: 'เสี่ยง Diabetic Ketoacidosis, Henoch-Schönlein Purpura หรือ Dengue ควรเจาะ DTX, CBC และประเมินกรด-ด่าง',
      triageLevel: 2
    });
  }

  // 8. Adolescent Female 10-12y Urgent GYN Screen
  const hasAdolObgyn = patient.gender === 'หญิง' &&
    (patient.pregnancyStatus === 'pregnant' || patient.pregnancyStatus === 'missed_period' || patient.gynBleeding);
  if (hasAdolObgyn) {
    flags.push({
      key: 'pa_rf_adolescent_obgyn_urgent',
      textTh: 'ปวดท้องในเด็กหญิงวัยแรกรุ่นร่วมกับขาดประจำเดือน ตั้งครรภ์ หรือเลือดออกผิดปกติ',
      risk: 'ควรประเมิน Urine Pregnancy Test และภาวะฉุกเฉินทางนรีเวช (เช่น Ovarian Torsion / Ectopic Pregnancy) ก่อนส่งถ่ายภาพรังสี',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP13 / C-AP14 / C-AP20) ---
function updatePediatricAbdpainOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricAbdpainRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = paConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPaAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PA_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PA_LABELS.ageStage[subStage] || 'เด็กอายุ < 12 ปี') : 'เด็กอายุ < 12 ปี';

  const unitTh = PA_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  let onsetStr = PA_LABELS.onset[patient.onsetMode] || 'ไม่ได้ระบุรูปแบบการเริ่ม';
  if (patient.onsetMode === 'intermittent_cramps' && patient.intermittentBaseline && PA_LABELS.intermittentBaseline[patient.intermittentBaseline]) {
    onsetStr += ` (${PA_LABELS.intermittentBaseline[patient.intermittentBaseline]})`;
  }

  const painScoreText = (isGt3y && patient.painScore !== null && patient.painScore !== undefined)
    ? `${patient.painScore} / 10`
    : 'ไม่ได้ระบุ';

  let stageHpiLines = '';
  if (isLte3m) {
    const cryLabel = PA_LABELS.infantCry[patient.infantCry] || 'ไม่ได้ระบุ';
    const feedLabel = PA_LABELS.infantFeeding[patient.infantFeeding] || 'ไม่ได้ระบุ';
    const urineLabel = PA_LABELS.infantUrine[patient.infantUrine] || 'ไม่ได้ระบุ';
    stageHpiLines = `• อาการร้องกวน/ท่าทาง: ${cryLabel}\n• การดูดนม: ${feedLabel} | ผ้าอ้อมเปียก: ${urineLabel}`;
  } else if (isGt3mTo3y) {
    const cryLabel = PA_LABELS.toddlerCry[patient.toddlerCry] || 'ไม่ได้ระบุ';
    const locList = (patient.toddlerLocs || []).map(l => PA_LABELS.toddlerLoc[l] || l);
    if (patient.toddlerLocOtherText) locList.push(patient.toddlerLocOtherText);
    const locLabel = locList.length > 0 ? locList.join(', ') : 'ไม่ได้ระบุ';
    const feedLabel = PA_LABELS.childFeeding[patient.feedingStatus] || 'ไม่ได้ระบุ';
    const urineLabel = PA_LABELS.childUrine[patient.urineStatus] || 'ไม่ได้ระบุ';
    stageHpiLines = `• อาการร้องกวน/ท่าทาง: ${cryLabel} | ตำแหน่งที่ดูเจ็บ: ${locLabel}\n• การกินอาหาร/ดื่มนม: ${feedLabel} | ปัสสาวะ: ${urineLabel}`;
  } else {
    const olderLocList = (patient.olderLocs || []).map(l => PA_LABELS.olderLoc[l] || l);
    if (patient.olderLocOtherText) olderLocList.push(patient.olderLocOtherText);
    if (patient.olderLocs?.includes('rlq')) {
      const rlqSub = [];
      if (patient.rlqMigration) rlqSub.push('ย้ายปวดจากรอบสะดือ');
      if (patient.rlqJarring) rlqSub.push('เดิน/ไอแล้วเจ็บสะท้านที่ RLQ');
      if (rlqSub.length > 0) olderLocList.push(`รายละเอียด RLQ (${rlqSub.join(', ')})`);
    }
    const locLabel = olderLocList.length > 0 ? olderLocList.join(', ') : 'ไม่ได้ระบุ';
    const charList = (patient.painChars || []).map(c => PA_LABELS.painChar[c] || c);
    const charLabel = charList.length > 0 ? charList.join(', ') : 'ไม่ได้ระบุ';
    const radList = (patient.painRads || []).map(r => PA_LABELS.radiation[r] || r);
    if (patient.radOtherText) radList.push(patient.radOtherText);
    const radLabel = radList.length > 0 ? radList.join(', ') : (patient.radNone ? 'ไม่ร้าวไปที่อื่น' : 'ไม่ได้ระบุ');
    const facList = (patient.painFactors || []).map(f => PA_LABELS.factor[f] || f);
    const facLabel = facList.length > 0 ? facList.join(', ') : (patient.factorNone ? 'ไม่มีปัจจัยชัดเจน' : 'ไม่ได้ระบุ');
    stageHpiLines = `• ตำแหน่งที่ปวด: ${locLabel}\n• ลักษณะปวด: ${charLabel} | ระดับความเจ็บปวด (Pain Score): ${painScoreText}\n• การปวดร้าว: ${radLabel}\n• ปัจจัยกระตุ้น/ทุเลา: ${facLabel}`;
  }

  const npoText = patient.npoTimeUnknown
    ? 'จำเวลาทานอาหาร/ดื่มนมล่าสุดไม่ได้'
    : (patient.npoLastTime ? `ทานอาหาร/ดื่มนมล่าสุดเวลา ${patient.npoLastTime} น.` : 'ไม่ได้ระบุ');

  const positives = [];
  const negatives = [];

  // Age-specific cry/feeding/urine statuses are shown in top HPI lines above Pertinent Positives

  // 2.1 GI & Bowel
  const vomitContents = Array.isArray(patient.vomitContents) ? patient.vomitContents : [];
  const diarrheaStools = Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : [];
  const anyGi = Boolean(patient.vomit || patient.diarrhea || patient.constipation || patient.abdDistension || patient.anorexia || patient.jaundice || (isLte3m && patient.umbilicalRed));
  if (anyGi || patient.paGiNone) {
    if (patient.vomit) {
      if (patient.vomitNauseaOnly) {
        positives.push('คลื่นไส้อย่างเดียว ยังไม่อาเจียน');
      } else {
        const vList = vomitContents.map(v => PA_LABELS.vomitContent[v] || v);
        positives.push(`อาเจียน/แหวะนมพุ่ง${patient.vomitFreq ? ` ${patient.vomitFreq} ครั้ง/วัน` : ''}${vList.length > 0 ? ` (${vList.join(', ')})` : ''}`);
      }
    } else negatives.push('ไม่อาเจียน');
    if (patient.diarrhea) {
      const dList = diarrheaStools.map(d => PA_LABELS.diarrheaStool[d] || d);
      positives.push(`ถ่ายเหลว/ท้องเสีย${patient.diarrheaFreq ? ` ${patient.diarrheaFreq} ครั้ง/วัน` : ''}${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    } else negatives.push('ไม่ถ่ายเหลว');
    if (patient.constipation) {
      const cType = PA_LABELS.obstipationType[patient.obstipationType] || '';
      positives.push(`ท้องผูก/ไม่ผายลม${patient.constipationDays ? ` ${patient.constipationDays} วัน` : ''}${cType ? ` (${cType})` : ''}`);
    } else negatives.push('ไม่มีท้องผูกหรือถ่ายลำบาก');
    if (patient.abdDistension) positives.push('ท้องอืดตึง/แน่นท้องมาก');
    else negatives.push('ท้องไม่อืดตึง');
    if (patient.anorexia) positives.push('เบื่ออาหาร/ไม่ยอมกิน');
    if (patient.jaundice) positives.push('ตาเหลือง/ตัวเหลือง');
    else negatives.push('ไม่มีตาเหลืองตัวเหลือง');
    if (isLte3m) {
      if (patient.umbilicalRed) positives.push('สะดือบวมแดง');
      else negatives.push('สะดือไม่บวมแดง');
    }
  }

  // 2.2 Groin, Scrotum & Urinary
  const anyGu = Boolean(patient.groinLump || patient.scrotalPain || patient.guFoulSmell || patient.guTurbidInfant || patient.guCryVoid || patient.guDysuria || patient.guHematuria || patient.guFlankPain);
  if (anyGu || patient.paGuNone) {
    if (patient.groinLump) positives.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    else negatives.push('ไม่มีก้อนบวมขาหนีบหรือถุงอัณฑะ');
    if (patient.scrotalPain) positives.push('ปวดมาก/บวมแดงที่ถุงอัณฑะ');
    else negatives.push('ไม่ปวดหรือบวมถุงอัณฑะ');
    if (isLte3y) {
      if (patient.guFoulSmell) positives.push('ปัสสาวะมีกลิ่นฉุนผิดปกติ');
      if (patient.guTurbidInfant) positives.push('ปัสสาวะขุ่น/มีเลือดปนในผ้าอ้อม');
      if (patient.guCryVoid) positives.push('ร้องไห้มากเวลาปัสสาวะ');
      if (!patient.guFoulSmell && !patient.guTurbidInfant && !patient.guCryVoid) negatives.push('ปัสสาวะใส ไม่มีกลิ่นฉุนและไม่ร้องเวลาปัสสาวะ');
    } else {
      if (patient.guDysuria) positives.push('ปัสสาวะแสบขัด/ปัสสาวะบ่อย');
      if (patient.guHematuria) positives.push('ปัสสาวะสีแดง/มีเลือดปน');
      if (patient.guFlankPain) positives.push('ปวดบั้นเอว/หลังช่วงล่าง');
      if (!patient.guDysuria && !patient.guHematuria && !patient.guFlankPain) negatives.push('ไม่มีปัสสาวะแสบขัด ปัสสาวะเป็นเลือด หรือปวดบั้นเอว');
    }
  }

  // 2.3 Circulatory, Fever & Systemic
  const anySys = Boolean(patient.fever || patient.lethargy || patient.poorPerfusion || patient.tachypnea || (isGt3m && (patient.dkaPolydipsiaPolyuria || patient.hspPurpura)));
  if (anySys || patient.paSysNone) {
    if (patient.fever) positives.push('มีไข้/ตัวร้อน');
    else negatives.push('ไม่มีไข้');
    if (patient.lethargy) positives.push('ซึมลงมาก/ปลุกตื่นยาก');
    else negatives.push('รู้สึกตัวดี ไม่ซึม');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.tachypnea) positives.push('หายใจเร็ว/หอบเหนื่อย');
    if (isGt3m) {
      if (patient.dkaPolydipsiaPolyuria) positives.push('หิวน้ำบ่อย/ปัสสาวะบ่อย/น้ำหนักลด');
      if (patient.hspPurpura) positives.push('ผื่นจุดจ้ำเลือดที่ขาหรือก้น/ปวดข้อ');
    }
  }

  // 3.1 Risks & Perinatal
  const anyRisk = Boolean(patient.periPreterm || patient.periNicu || patient.periComplication || patient.riskSurgery || patient.riskTrauma || patient.riskForeignBody || patient.riskContaminatedFood || patient.riskIbuprofen);
  if (anyRisk || patient.paRiskNone) {
    if (isLte3m) {
      if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
      if (patient.periNicu) positives.push('เคยนอนหออภิบาลทารก (NICU)');
      if (patient.periComplication) positives.push(`มีภาวะแทรกซ้อนหลังคลอด${patient.periComplicationText ? ` (${patient.periComplicationText})` : ''}`);
    }
    if (patient.riskSurgery) positives.push(`เคยผ่าตัดในช่องท้อง${patient.surgeryText ? ` (${patient.surgeryText})` : ''}`);
    if (patient.riskTrauma) positives.push(`ถูกกระแทกท้อง/หกล้มกระแทก${patient.traumaText ? ` (${patient.traumaText})` : ''}`);
    if (patient.riskForeignBody) positives.push(`สงสัยกลืนของชิ้นเล็ก/ถ่านกระดุม/แม่เหล็ก${patient.fbText ? ` (${patient.fbText})` : ''}`);
    if (patient.riskContaminatedFood) positives.push('ทานอาหารสงสัยปนเปื้อน/คนใกล้ชิดท้องเสีย');
    if (patient.riskIbuprofen) positives.push('ได้รับยาลดไข้สูง/แก้ปวดกลุ่มไอบูโพรเฟน');
    if (patient.paRiskNone) negatives.push('ปฏิเสธประวัติผ่าตัดช่องท้อง กระแทกท้อง กลืนสิ่งแปลกปลอม และยาไอบูโพรเฟน');
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const isFemale = patient.gender === 'หญิง';
  let femaleLine = '';
  let femaleStr = '';
  if (isFemale && ((patient.pregnancyStatus && patient.pregnancyStatus !== 'not_applicable' && PA_LABELS.pregnancy[patient.pregnancyStatus]) || patient.lmpDate || patient.gynBleeding || patient.gynDischarge || patient.gynNone)) {
    const fParts = [];
    if (patient.pregnancyStatus && PA_LABELS.pregnancy[patient.pregnancyStatus]) {
      let ps = PA_LABELS.pregnancy[patient.pregnancyStatus];
      if (patient.pregnancyStatus === 'pregnant' && patient.pregnancyWeeks) ps += ` (GA ${patient.pregnancyWeeks})`;
      fParts.push(ps);
    }
    if (patient.lmpDate) fParts.push(`LMP ${patient.lmpDate}`);
    if (patient.gynBleeding) fParts.push('มีเลือดออกผิดปกติทางช่องคลอด');
    if (patient.gynDischarge) fParts.push('มีตกขาวผิดปกติ/กลิ่นเหม็น');
    if (patient.gynNone && !patient.gynBleeding && !patient.gynDischarge) fParts.push('ไม่มีอาการทางนรีเวช');
    femaleStr = fParts.join(', ');
    if (femaleStr) femaleLine = `\n• ประวัติสตรี: ${femaleStr}`;
  }

  const hospLabel = PA_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
ปวดท้อง ในเด็กอายุ < 12 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• รูปแบบการเริ่ม: ${onsetStr}
${stageHpiLines}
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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการปวดท้องเป็นมา ${durationText} (${onsetStr}) ${isGt3y ? `Pain Score: ${painScoreText} ` : ''}เวลาอาหารล่าสุด (NPO): ${npoText}${femaleStr ? ` ประวัติสตรี: ${femaleStr}` : ''}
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
      chief_complaint: 'pediatric_abdpain',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_abdpain_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      onset_mode: patient.onsetMode || null,
      pain_score: isGt3y ? (patient.painScore ?? null) : null,
      npo_last_time: patient.npoTimeUnknown ? 'unknown' : (patient.npoLastTime || null)
    },
    female_reproductive_history: isFemale ? {
      pregnancy_status: patient.pregnancyStatus || 'not_applicable',
      gestational_age_weeks: patient.pregnancyWeeks || '',
      lmp_date: patient.lmpDate || '',
      gyn_bleeding: Boolean(patient.gynBleeding),
      gyn_discharge: Boolean(patient.gynDischarge)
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

// --- 3-Card Pediatric Abdpain Form HTML (Uniform Typography + Zero Default Bias) ---
const PA_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="clock" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ลักษณะการปวด และอาการเฉพาะช่วงอายุ</h2>
      <p class="text-xs text-slate-500">ข้อมูลอาการปวดท้องหรืออาการร้องกวนของเด็ก</p>
    </div>
  </div>

  <div id="paAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="paAgeStageBadgeText">ชุดคำถาม: เด็กโต (&gt; 3 – 12 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการปวดท้องหรือร้องงอแงผิดปกติมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="paDurationVal" min="1" max="1000" placeholder="เช่น 4" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="paDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 ลักษณะการเริ่มต้นของอาการ:</label>
      ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'paOnsetMode', value: 'sudden_severe', onchange: 'handlePaOnsetChange()', title: paWrap('ปวดรุนแรง', 'เฉียบพลันทันที') },
        { kind: 'radio', name: 'paOnsetMode', value: 'gradual_worsening', onchange: 'handlePaOnsetChange()', title: paWrap('ค่อยๆ ปวดมากขึ้น', 'เรื่อยๆ') },
        { kind: 'radio', name: 'paOnsetMode', value: 'intermittent_cramps', onchange: 'handlePaOnsetChange()', title: paWrap('ปวดเป็นพักๆ', 'เป็นๆ หายๆ') }
      ])}
      <div id="paOnsetIntermittentBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5 space-y-2">
        <span class="block text-xs sm:text-sm font-bold text-slate-800">ช่วงเว้นจากอาการปวดเป็นอย่างไร?</span>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'paIntermittentBaseline', value: 'pain_free', title: paWrap('ช่วงเว้นหายสนิท', 'เล่น/หลับได้ปกติ'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'paIntermittentBaseline', value: 'persistent', title: paWrap('ช่วงเว้นยังซึมลง /', 'ยังปวดอยู่ตลอด'), compact: true, bgWhite: true }
        ])}
      </div>
    </div>

    <!-- 1.3 Infant (<= 3m) -->
    <div id="paInfantWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 อาการร้องกวนและท่าทางของทารก (&le; 3 เดือน):</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paInfantCry', value: 'consolable', title: paWrap('ร้องกวนบ้าง', 'ยังปลอบให้หยุดได้') },
          { kind: 'radio', name: 'paInfantCry', value: 'intermittent_legs_up', title: paWrap('ร้องไห้งอขา', 'เป็นพักๆ ปลอบยาก') },
          { kind: 'radio', name: 'paInfantCry', value: 'constant_lethargic', title: paWrap('ร้องเสียงแหลมตลอด', '/ ซึมตัวอ่อน') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การดูดนมของทารก:</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paInfantFeeding', value: 'normal', title: paWrap('ดูดนมได้ปกติ') },
          { kind: 'radio', name: 'paInfantFeeding', value: 'decreased', title: paWrap('ดูดนมลดลง', 'มากกว่าครึ่ง') },
          { kind: 'radio', name: 'paInfantFeeding', value: 'refusing', title: paWrap('ไม่ยอมดูดนม /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paInfantUrine', value: 'normal', title: paWrap('เปียกปกติ', '(≥ 6 ผืน)') },
          { kind: 'radio', name: 'paInfantUrine', value: 'decreased', title: paWrap('เปียกน้อยลง', '(< 4 ผืน)') },
          { kind: 'radio', name: 'paInfantUrine', value: 'anuria', title: paWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
    </div>

    <!-- 1.3 Toddler (> 3m - <= 3y) -->
    <div id="paToddlerWrap" class="hidden pt-3 border-t border-slate-100 space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 อาการร้องกวนและท่าทางของเด็ก (&gt; 3 เดือน – &le; 3 ปี):</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paToddlerCry', value: 'playful', title: paWrap('ยังเดินเล่นได้', 'เป็นช่วงๆ') },
          { kind: 'radio', name: 'paToddlerCry', value: 'legs_up_lethargic', title: paWrap('ร้องไห้งอขาเป็นพักๆ', 'สลับซึม') },
          { kind: 'radio', name: 'paToddlerCry', value: 'inconsolable_lethargic', title: paWrap('งอแงปลอบไม่หยุด', '/ ซึมมาก') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ตำแหน่งที่เด็กดูเจ็บหรือชี้บอกมากที่สุด (เลือกได้หลายข้อ):</label>
        ${renderPaGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'paToddlerLoc', value: 'diffuse', title: paWrap('ทั่วทั้งท้อง') },
          { name: 'paToddlerLoc', value: 'periumbilical', title: paWrap('รอบสะดือ') },
          { name: 'paToddlerLoc', value: 'rlq', title: paWrap('ท้องน้อยขวา') },
          { name: 'paToddlerLoc', value: 'cannot_localize', title: paWrap('ยังบอกตำแหน่ง', 'ไม่ได้') },
          { id: 'pa_toddler_loc_other_chk', onchange: "handlePaOtherChk('pa_toddler_loc_other_chk','pa_toddler_loc_other_wrap','pa_toddler_loc_other_text')", title: paWrap('ตำแหน่งอื่นๆ', '(ระบุตำแหน่ง', 'หรือลักษณะ)'), colSpanFull: true }
        ])}
        <div id="pa_toddler_loc_other_wrap" class="hidden mt-2">
          <input type="text" id="pa_toddler_loc_other_text" placeholder="ระบุตำแหน่งหรือลักษณะที่เด็กเจ็บ..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การกินอาหารและน้ำ/นม:</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paChildFeeding', value: 'normal', title: paWrap('กินอาหาร/ดื่มนม', 'ได้ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'paChildFeeding', value: 'decreased', title: paWrap('กินลดลง แต่ยังจิบ', 'น้ำหรือนมได้') },
          { kind: 'radio', name: 'paChildFeeding', value: 'refusing', title: paWrap('ไม่ยอมกินดื่มเลย /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">การปัสสาวะ / ผ้าอ้อมเปียก:</label>
        ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'paChildUrine', value: 'normal', title: paWrap('ปัสสาวะ/', 'ผ้าอ้อมปกติ') },
          { kind: 'radio', name: 'paChildUrine', value: 'decreased', title: paWrap('ปัสสาวะน้อยลง /', 'สีเข้มมาก') },
          { kind: 'radio', name: 'paChildUrine', value: 'anuria', title: paWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
    </div>

    <!-- 1.3 Older Child (> 3 - 12y) — Full OPQRST + Emoji Pain Scale -->
    <div id="paOlderWrap" class="pt-3 border-t border-slate-100 space-y-5">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ตำแหน่งที่ปวดชัดเจนที่สุดในขณะนี้ (เลือกได้หลายจุด):</label>
        ${renderPaGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'paOlderLoc', value: 'epigastrium', onchange: 'handlePaOlderLocChange()', title: paWrap('ใต้ลิ้นปี่') },
          { name: 'paOlderLoc', value: 'ruq', onchange: 'handlePaOlderLocChange()', title: paWrap('ชายโครงขวา') },
          { name: 'paOlderLoc', value: 'luq', onchange: 'handlePaOlderLocChange()', title: paWrap('ชายโครงซ้าย') },
          { name: 'paOlderLoc', value: 'periumbilical', onchange: 'handlePaOlderLocChange()', title: paWrap('รอบสะดือ') },
          { name: 'paOlderLoc', value: 'rlq', onchange: 'handlePaOlderLocChange()', title: paWrap('ท้องน้อยขวา') },
          { name: 'paOlderLoc', value: 'llq', onchange: 'handlePaOlderLocChange()', title: paWrap('ท้องน้อยซ้าย') },
          { name: 'paOlderLoc', value: 'suprapubic', onchange: 'handlePaOlderLocChange()', title: paWrap('ท้องน้อยตรงกลาง /', 'หัวหน่าว') },
          { name: 'paOlderLoc', value: 'diffuse', onchange: 'handlePaOlderLocChange()', title: paWrap('ทั่วทั้งท้อง') },
          { id: 'pa_older_loc_other_chk', onchange: "handlePaOtherChk('pa_older_loc_other_chk','pa_older_loc_other_wrap','pa_older_loc_other_text')", title: paWrap('ตำแหน่งอื่นๆ', '(ระบุตำแหน่ง', 'หรือลักษณะ)'), colSpanFull: true }
        ])}
        <div id="pa_older_loc_other_wrap" class="hidden mt-2">
          <input type="text" id="pa_older_loc_other_text" placeholder="ระบุตำแหน่งหรือลักษณะการปวดท้องเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
        <div id="paRlqBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-2.5">
          <div class="text-xs sm:text-sm font-bold text-slate-800">คำถามเจาะลึกอาการปวดท้องน้อยขวา:</div>
          ${renderPaGrid('grid-cols-1', [
            { id: 'pa_rlq_migration', title: paWrap('เริ่มปวดรอบสะดือ/', 'ลิ้นปี่ แล้วย้ายลงมา', 'ท้องน้อยขวา'), compact: true, bgWhite: true },
            { id: 'pa_rlq_jarring', title: paWrap('เดินลงส้นเท้า ไอ', 'หรือขยับตัวแล้ว', 'เจ็บสะท้าน'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>

      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ลักษณะอาการปวด (เลือกได้หลายข้อ):</label>
        ${renderPaGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'paPainChar', value: 'colicky', title: paWrap('บิดเกร็ง', 'เป็นพักๆ') },
          { name: 'paPainChar', value: 'burning', title: paWrap('แสบร้อน /', 'จุกแสบ') },
          { name: 'paPainChar', value: 'dull', title: paWrap('ตื้อๆ แน่นๆ', 'หน่วงๆ') },
          { name: 'paPainChar', value: 'sharp', title: paWrap('เสียดแทง', 'รุนแรง') }
        ])}
      </div>

      <div>
        ${renderPaSysHeader('navigation', 'text-sky-600', 'อาการปวดร้าวไปตำแหน่งอื่น', 'pa_rad_none', "handlePaGroupRadioNone('pa_rad_none',['paPainRad'],['pa_rad_other_chk'],['pa_rad_other_wrap'],['pa_rad_other_text'])", 'ไม่ร้าวไปที่อื่น')}
        ${renderPaGrid('grid-cols-2 sm:grid-cols-4', [
          { name: 'paPainRad', value: 'back_mid', onchange: "handlePaGroupChoice('pa_rad_none','paPainRad')", title: paWrap('ร้าวทะลุ', 'กลางหลัง') },
          { name: 'paPainRad', value: 'back_right', onchange: "handlePaGroupChoice('pa_rad_none','paPainRad')", title: paWrap('ร้าวไปหลังขวา /', 'สะบักขวา') },
          { name: 'paPainRad', value: 'flank_groin', onchange: "handlePaGroupChoice('pa_rad_none','paPainRad')", title: paWrap('ร้าวไปบั้นเอว /', 'ขาหนีบ') },
          { id: 'pa_rad_other_chk', onchange: "handlePaOtherChk('pa_rad_other_chk','pa_rad_other_wrap','pa_rad_other_text','pa_rad_none')", title: paWrap('ร้าวไปที่อื่น', '(ระบุ)') }
        ])}
        <div id="pa_rad_other_wrap" class="hidden mt-2">
          <input type="text" id="pa_rad_other_text" placeholder="ระบุตำแหน่งที่ปวดร้าวไปเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>

      <div>
        ${renderPaSysHeader('sliders', 'text-indigo-600', 'สิ่งที่ทำให้ปวดมากขึ้นหรือทุเลาลง', 'pa_factor_none', "handlePaGroupRadioNone('pa_factor_none',['paPainFactor'])", 'ไม่มีปัจจัยชัดเจน')}
        ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
          { name: 'paPainFactor', value: 'jarring_movement', onchange: "handlePaGroupChoice('pa_factor_none','paPainFactor')", title: paWrap('ขยับตัว / ไอ /', 'เดินสะเทือน', 'แล้วเจ็บสะท้าน') },
          { name: 'paPainFactor', value: 'postprandial_worse', onchange: "handlePaGroupChoice('pa_factor_none','paPainFactor')", title: paWrap('ปวดมากขึ้น', 'หลังทานอาหาร') },
          { name: 'paPainFactor', value: 'empty_stomach_worse', onchange: "handlePaGroupChoice('pa_factor_none','paPainFactor')", title: paWrap('ปวดมากขึ้น', 'ตอนท้องว่าง') },
          { name: 'paPainFactor', value: 'defecation_relief', onchange: "handlePaGroupChoice('pa_factor_none','paPainFactor')", title: paWrap('ถ่ายอุจจาระหรือ', 'ผายลมแล้วดีขึ้น') }
        ])}
      </div>

      <div class="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label class="block text-xs sm:text-sm font-bold text-slate-800">ระดับความเจ็บปวดในขณะนี้ (Pain Score: 0 – 10)</label>
          <div class="flex items-center space-x-2">
            <span id="paPainScoreBadge" class="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all">
              <span id="paPainScoreEmoji" class="text-base">⚪</span>
              <span id="paPainScoreText">ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
            </span>
            <button type="button" id="paPainScoreClearBtn" onclick="clearPaPainScore()" class="text-xs text-slate-500 hover:text-rose-600 underline hidden transition">ล้างค่า</button>
          </div>
        </div>
        <div class="px-1 pt-1">
          <input type="range" id="paPainScore" min="0" max="10" value="0" step="1" oninput="handlePaPainScoreChange(this.value)" class="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600 focus:outline-none focus:ring-2 focus:ring-medical-500">
        </div>
        <div class="grid grid-cols-5 text-center text-xs pt-1 gap-1 text-slate-600 font-medium">
          <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPaPainScore(0)"><span class="text-lg sm:text-xl block">😊</span><span>0: สบายดี</span></div>
          <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPaPainScore(2)"><span class="text-lg sm:text-xl block">🙂</span><span>1–3: น้อย</span></div>
          <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPaPainScore(5)"><span class="text-lg sm:text-xl block">😐</span><span>4–6: กลาง</span></div>
          <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPaPainScore(8)"><span class="text-lg sm:text-xl block">😣</span><span>7–9: มาก</span></div>
          <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPaPainScore(10)"><span class="text-lg sm:text-xl block">😭</span><span>10: สุดขีด</span></div>
        </div>
      </div>
    </div>
  </div>
</div>`;

const PA_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการปวดท้อง</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับเด็กในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 ระบบทางเดินอาหารและการขับถ่าย -->
  <div class="py-4 border-b border-slate-100">
    ${renderPaSysHeader('utensils', 'text-amber-600', '2.1 ระบบทางเดินอาหารและการขับถ่าย', 'pa_sx_gi_none', "handlePaGroupNone('pa_sx_gi_none',['pa_sx_vomit','pa_sx_diarrhea','pa_sx_constipation','pa_sx_distension','pa_sx_anorexia','pa_sx_jaundice','pa_sx_umbilical'],[{wrap:'paVomitBranch',clearNames:['paVomitContent'],clearInputs:['paVomitFreq'],clearChecks:['pa_vomit_nausea_only']},{wrap:'paDiarrheaBranch',clearNames:['paDiarrheaStool'],clearInputs:['paDiarrheaFreq']},{wrap:'paConstipationBranch',clearRadios:['paObstipationType'],clearInputs:['paConstipationDays']}])")}
    ${renderPaGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pa_sx_vomit', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_vomit','paVomitBranch',{names:['paVomitContent'],inputs:['paVomitFreq'],checks:['pa_vomit_nausea_only']})", title: paWrap('อาเจียน /', 'แหวะนมพุ่ง') },
      { id: 'pa_sx_diarrhea', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_diarrhea','paDiarrheaBranch',{names:['paDiarrheaStool'],inputs:['paDiarrheaFreq']})", title: paWrap('ถ่ายเหลว /', 'ท้องเสีย') },
      { id: 'pa_sx_constipation', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_constipation','paConstipationBranch',{radios:['paObstipationType'],inputs:['paConstipationDays']})", title: paWrap('ท้องผูก /', 'ไม่ผายลม') },
      { id: 'pa_sx_distension', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_distension')", title: paWrap('ท้องอืดตึง /', 'แน่นท้องมาก') },
      { id: 'pa_sx_anorexia', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_anorexia')", title: paWrap('เบื่ออาหาร /', 'ไม่ยอมกิน') },
      { id: 'pa_sx_jaundice', onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_jaundice')", title: paWrap('ตาเหลือง /', 'ตัวเหลือง') },
      { wrapId: 'pa_card_umbilical', id: 'pa_sx_umbilical', hidden: true, onchange: "handlePaItemToggle('pa_sx_gi_none','pa_sx_umbilical')", title: paWrap('สะดือบวมแดง') }
    ])}

    <div id="paVomitBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center space-x-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่อาเจียน:</span>
          <input type="number" id="paVomitFreq" min="1" max="50" placeholder="เช่น 3" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
          <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
        </div>
        ${renderPaOpt({ id: 'pa_vomit_nausea_only', onchange: 'handlePaVomitNauseaToggle(this.checked)', title: paWrap('คลื่นไส้อย่างเดียว', 'ยังไม่อาเจียน'), compact: true, bgWhite: true })}
      </div>
      <div id="paVomitCharWrap">
        ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
          { name: 'paVomitContent', value: 'milk_food', title: paWrap('นมหรือเศษอาหาร'), compact: true, bgWhite: true },
          { name: 'paVomitContent', value: 'bilious_green', title: paWrap('น้ำดีสีเขียว'), compact: true, bgWhite: true },
          { name: 'paVomitContent', value: 'bloody_coffee', title: paWrap('ปนเลือดสด /', 'สีดำคล้ายกากกาแฟ'), compact: true, bgWhite: true },
          { name: 'paVomitContent', value: 'projectile', title: paWrap('อาเจียนพุ่งแรง', 'ทุกครั้งหลังกิน'), compact: true, bgWhite: true }
        ])}
      </div>
    </div>

    <div id="paDiarrheaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่ถ่ายเหลว:</span>
        <input type="number" id="paDiarrheaFreq" min="1" max="50" placeholder="เช่น 4" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'paDiarrheaStool', value: 'watery', title: paWrap('เหลวเป็นน้ำ'), compact: true, bgWhite: true },
        { name: 'paDiarrheaStool', value: 'loose_mushy', title: paWrap('เละๆ'), compact: true, bgWhite: true },
        { name: 'paDiarrheaStool', value: 'bloody_mucus', title: paWrap('มีมูกเลือดปน'), compact: true, bgWhite: true },
        { name: 'paDiarrheaStool', value: 'melena_tarry', title: paWrap('สีดำเหนียว'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="paConstipationBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ไม่ถ่ายอุจจาระมากี่วัน:</span>
        <input type="number" id="paConstipationDays" min="1" max="60" placeholder="เช่น 3" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">วัน</span>
      </div>
      ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'paObstipationType', value: 'no_stool_no_gas', title: paWrap('ไม่ถ่ายอุจจาระและ', 'ไม่ผายลมเลย'), compact: true, bgWhite: true },
        { kind: 'radio', name: 'paObstipationType', value: 'constipation_with_gas', title: paWrap('ท้องผูกหลายวัน', 'แต่ยังผายลมได้'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.2 ขาหนีบ ถุงอัณฑะ และระบบทางเดินปัสสาวะ -->
  <div class="py-4 border-b border-slate-100 space-y-3">
    ${renderPaSysHeader('droplet', 'text-sky-600', '2.2 ขาหนีบ ถุงอัณฑะ และระบบทางเดินปัสสาวะ', 'pa_sx_gu_none', "handlePaGroupNone('pa_sx_gu_none',['pa_sx_groin_lump','pa_sx_scrotal_pain','pa_sx_gu_foul','pa_sx_gu_turbid','pa_sx_gu_cry','pa_sx_gu_dysuria','pa_sx_gu_hematuria','pa_sx_gu_flank'])")}
    ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pa_sx_groin_lump', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_groin_lump')", title: paWrap('มีก้อนบวมแข็ง', 'ขาหนีบ / ถุงอัณฑะ') },
      { id: 'pa_sx_scrotal_pain', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_scrotal_pain')", title: paWrap('ปวดมาก / บวมแดง', 'ที่ถุงอัณฑะ') }
    ])}
    <div id="paGuYoungWrap" class="hidden">
      ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pa_sx_gu_foul', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_foul')", title: paWrap('ปัสสาวะมีกลิ่นฉุน', 'ผิดปกติ') },
        { id: 'pa_sx_gu_turbid', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_turbid')", title: paWrap('ปัสสาวะขุ่น /', 'มีเลือดปนในผ้าอ้อม') },
        { id: 'pa_sx_gu_cry', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_cry')", title: paWrap('ร้องไห้มาก', 'เวลาปัสสาวะ') }
      ])}
    </div>
    <div id="paGuOlderWrap">
      ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pa_sx_gu_dysuria', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_dysuria')", title: paWrap('ปัสสาวะแสบขัด /', 'ปัสสาวะบ่อย') },
        { id: 'pa_sx_gu_hematuria', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_hematuria')", title: paWrap('ปัสสาวะสีแดง /', 'มีเลือดปน') },
        { id: 'pa_sx_gu_flank', onchange: "handlePaItemToggle('pa_sx_gu_none','pa_sx_gu_flank')", title: paWrap('ปวดบั้นเอว /', 'หลังช่วงล่าง') }
      ])}
    </div>
  </div>

  <!-- 2.3 อาการเตือนทางระบบไหลเวียน ไข้ และอาการร่วมอื่น -->
  <div class="pt-4">
    ${renderPaSysHeader('activity', 'text-rose-600', '2.3 อาการเตือนทางระบบไหลเวียน ไข้ และอาการร่วมอื่น', 'pa_sx_sys_none', "handlePaGroupNone('pa_sx_sys_none',['pa_sx_fever','pa_sx_lethargy','pa_sx_poor_perfusion','pa_sx_tachypnea','pa_sx_dka','pa_sx_hsp'])")}
    ${renderPaGrid('grid-cols-2 sm:grid-cols-3', [
      { id: 'pa_sx_fever', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_fever')", title: paWrap('มีไข้ / ตัวร้อน') },
      { id: 'pa_sx_lethargy', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_lethargy')", title: paWrap('ซึมลงมาก /', 'ปลุกตื่นยาก') },
      { id: 'pa_sx_poor_perfusion', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_poor_perfusion')", title: paWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pa_sx_tachypnea', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_tachypnea')", title: paWrap('หายใจเร็ว /', 'หอบเหนื่อย') },
      { wrapId: 'pa_card_dka', id: 'pa_sx_dka', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_dka')", title: paWrap('หิวน้ำบ่อย /', 'ปัสสาวะบ่อย /', 'น้ำหนักลด') },
      { wrapId: 'pa_card_hsp', id: 'pa_sx_hsp', onchange: "handlePaItemToggle('pa_sx_sys_none','pa_sx_hsp')", title: paWrap('ผื่นจุดจ้ำเลือด', 'ที่ขาหรือก้น /', 'ปวดข้อ') }
    ])}
  </div>
</div>`;

const PA_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. เหตุการณ์นำ ประวัติเสี่ยงเฉพาะเด็ก และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติผ่าตัด อุบัติเหตุ เวลาอาหารล่าสุด (NPO Time) และอาการเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 เหตุการณ์นำ ประวัติเสี่ยง และ NPO Time -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPaSysHeader('scissors', 'text-indigo-600', '3.1 เหตุการณ์นำ ประวัติผ่าตัด และประวัติแรกคลอด', 'pa_sx_risk_none', "handlePaGroupNone('pa_sx_risk_none',['pa_peri_preterm','pa_peri_nicu','pa_peri_complication','pa_risk_surgery','pa_risk_trauma','pa_risk_fb','pa_risk_food','pa_risk_ibuprofen'],[{wrap:'paPeriCompWrap',clearInputs:['pa_peri_comp_text']},{wrap:'paSurgeryWrap',clearInputs:['pa_surgery_text']},{wrap:'paTraumaWrap',clearInputs:['pa_trauma_text']},{wrap:'paFbWrap',clearInputs:['pa_fb_text']}])", 'ไม่มีประวัติเสี่ยง')}

    <div id="paPerinatalGroup" class="hidden p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">ประวัติแรกคลอด (เฉพาะทารกอายุ ≤ 3 เดือน):</span>
      ${renderPaGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'pa_peri_preterm', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_peri_preterm')", title: paWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)'), compact: true, bgWhite: true },
        { id: 'pa_peri_nicu', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_peri_nicu')", title: paWrap('เคยนอนหออภิบาลทารก', '(NICU)'), compact: true, bgWhite: true },
        { id: 'pa_peri_complication', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_peri_complication','paPeriCompWrap',{inputs:['pa_peri_comp_text']})", title: paWrap('เด็กมีภาวะแทรกซ้อน', 'หลังคลอด'), compact: true, bgWhite: true }
      ])}
      <div id="paPeriCompWrap" class="hidden pt-1">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
        <input type="text" id="pa_peri_comp_text" placeholder="เช่น สำลักขี้เทา ตัวเหลือง ติดเชื้อหลังคลอด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pa_risk_surgery', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_risk_surgery','paSurgeryWrap',{inputs:['pa_surgery_text']})", title: paWrap('เคยผ่าตัดในช่องท้อง') },
      { id: 'pa_risk_trauma', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_risk_trauma','paTraumaWrap',{inputs:['pa_trauma_text']})", title: paWrap('ถูกกระแทกท้อง /', 'หกล้มกระแทก') },
      { id: 'pa_risk_fb', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_risk_fb','paFbWrap',{inputs:['pa_fb_text']})", title: paWrap('สงสัยกลืนของชิ้นเล็ก', '/ ถ่านกระดุม /', 'แม่เหล็ก') },
      { id: 'pa_risk_food', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_risk_food')", title: paWrap('ทานอาหารสงสัย', 'ปนเปื้อน / คนใกล้ชิด', 'ท้องเสีย') },
      { id: 'pa_risk_ibuprofen', onchange: "handlePaItemToggle('pa_sx_risk_none','pa_risk_ibuprofen')", title: paWrap('ได้รับยาลดไข้สูง /', 'แก้ปวด', '(กลุ่มไอบูโพรเฟน)') }
    ])}

    <div id="paSurgeryWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดการผ่าตัด (ถ้าทราบ):</label>
      <input type="text" id="pa_surgery_text" placeholder="เช่น เคยผ่าตัดไส้ติ่ง ผ่าตัดลำไส้..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="paTraumaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเหตุการณ์ที่ถูกกระแทก (ถ้าทราบ):</label>
      <input type="text" id="pa_trauma_text" placeholder="เช่น ล้มกระแทกแฮนด์จักรยาน ตกจากที่สูง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="paFbWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสิ่งที่สงสัยว่ากลืน (ถ้าทราบ):</label>
      <input type="text" id="pa_fb_text" placeholder="เช่น เหรียญ ถ่านกระดุม แม่เหล็ก ชิ้นส่วนของเล่น..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div class="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">เวลาที่ทานอาหารหรือดื่มนมครั้งสุดท้าย (NPO Time):</label>
        <input type="text" id="paNpoLastTime" data-universal-time="true" placeholder="เช่น 07:30 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('paNpoTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPaOpt({ id: 'paNpoTimeUnknown', onchange: 'handlePaNpoTimeUnknown()', title: paWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.2 เฉพาะเด็กหญิงอายุ 10-12 ปี -->
  <div id="paFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="p-3 bg-pink-50 border border-pink-200 rounded-xl text-xs text-slate-800">
      <strong>3.2 เฉพาะเด็กหญิง (อายุ 10–12 ปี):</strong> ข้อมูลประจำเดือนและการตั้งครรภ์ช่วยแพทย์ประเมินสาเหตุปวดท้องน้อยและวางแผนตรวจอย่างปลอดภัย
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">สถานะประจำเดือนหรือการตั้งครรภ์:</label>
      ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
        { kind: 'radio', name: 'paPregnancyStatus', value: 'premenarche', onchange: "handlePaPregnancyChange('premenarche')", title: paWrap('ยังไม่เคยมี', 'ประจำเดือน'), compact: true },
        { kind: 'radio', name: 'paPregnancyStatus', value: 'not_pregnant', onchange: "handlePaPregnancyChange('not_pregnant')", title: paWrap('มีประจำเดือนปกติ', 'ไม่ได้ตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'paPregnancyStatus', value: 'missed_period', onchange: "handlePaPregnancyChange('missed_period')", title: paWrap('ขาดประจำเดือน /', 'สงสัยตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'paPregnancyStatus', value: 'pregnant', onchange: "handlePaPregnancyChange('pregnant')", title: paWrap('กำลังตั้งครรภ์'), compact: true },
        { kind: 'radio', name: 'paPregnancyStatus', value: 'unsure', onchange: "handlePaPregnancyChange('unsure')", title: paWrap('ไม่แน่ใจ'), compact: true }
      ])}
      <div id="paPregnancyWeeksWrap" class="hidden mt-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <label class="block text-xs font-semibold text-slate-700 mb-1">อายุครรภ์โดยประมาณ:</label>
        <input type="text" id="paPregnancyWeeks" placeholder="เช่น 10 สัปดาห์" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">วันแรกของประจำเดือนครั้งสุดท้าย (LMP):</label>
      <input type="text" id="paLmpDate" data-universal-date="true" placeholder="วว/ดด/ปปปป (dd/mm/yyyy)" class="w-full sm:w-72 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white">
    </div>
    <div>
      ${renderPaSysHeader('heart-pulse', 'text-pink-600', 'อาการทางนรีเวชร่วมด้วย', 'pa_gyn_none', "handlePaGroupNone('pa_gyn_none',['pa_gyn_bleeding','pa_gyn_discharge'])", 'ไม่มีอาการนรีเวช')}
      ${renderPaGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'pa_gyn_bleeding', onchange: "handlePaItemToggle('pa_gyn_none','pa_gyn_bleeding')", title: paWrap('มีเลือดออกผิดปกติ', 'ทางช่องคลอด'), compact: true },
        { id: 'pa_gyn_discharge', onchange: "handlePaItemToggle('pa_gyn_none','pa_gyn_discharge')", title: paWrap('มีตกขาวผิดปกติ', '/ กลิ่นเหม็น'), compact: true }
      ])}
    </div>
  </div>

  <!-- 3.3 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.3 อาการอื่นๆ ที่ผู้ปกครองหรือเด็กต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pa_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PA_FORM_HTML = `
<div id="pediatricAbdpainQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_abdpain">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>งดอาหาร น้ำ และนมไว้ก่อนระหว่างรอตรวจ:</strong> โดยเฉพาะหากมีอาการปวดท้องมาก หรืออาเจียนพุ่ง</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> อาเจียนปนเลือด, ถ่ายเป็นมูกเลือด, ท้องอืดแข็งตึงมาก, มีก้อนบวมแข็งหรือปวดบวมที่ขาหนีบ/ถุงอัณฑะ, ซึมปลุกไม่ตื่น, หรือผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด</p>
      </div>
    </div>
  </div>
  ${PA_CARD1_HTML}
  ${PA_CARD2_HTML}
  ${PA_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_abdpain',
  recordCc: 'pediatric_abdpain',
  titleTh: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
  titleEn: 'Pediatric Abdominal Pain (< 12 yrs)',
  icon: 'utensils',
  sectionDomId: 'pediatricAbdpainQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="utensils" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: ปวดท้อง ในเด็กอายุ < 12 ปี',
  dateFields: ['paLmpDate'],
  timeFields: ['paNpoLastTime'],
  branchIds: [
    'paOnsetIntermittentBranch', 'pa_toddler_loc_other_wrap', 'pa_older_loc_other_wrap',
    'paRlqBranch', 'pa_rad_other_wrap', 'paVomitBranch', 'paDiarrheaBranch',
    'paConstipationBranch', 'paPerinatalGroup', 'paPeriCompWrap',
    'paSurgeryWrap', 'paTraumaWrap', 'paFbWrap', 'paFemaleSection', 'paPregnancyWeeksWrap'
  ],
  inputIdsToClear: [
    'paDurationVal', 'pa_toddler_loc_other_text', 'pa_older_loc_other_text', 'pa_rad_other_text',
    'paVomitFreq', 'paDiarrheaFreq', 'paConstipationDays', 'pa_peri_comp_text',
    'pa_surgery_text', 'pa_trauma_text', 'pa_fb_text', 'paNpoLastTime',
    'paPregnancyWeeks', 'paLmpDate', 'pa_other_free'
  ],
  formHtml: PA_FORM_HTML,

  algorithm: {
    id: 'pediatric_abdpain',
    schemaCode: 'pediatric_abdpain',
    titleTh: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
    titleEn: 'Pediatric Abdominal Pain (< 12 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Bilious/projectile vomiting, bowel obstruction, GI bleed/intussusception, incarcerated hernia/testicular torsion, shock/sepsis, dangerous FB ingestion/blunt trauma' },
      { level: 2, criteria: 'Acute appendicitis/peritonitis (RLQ migration/jarring or high fever + severe pain), Pediatric DKA/HSP, Adolescent pregnancy/GYN bleeding' },
      { level: 4, criteria: 'Mild functional constipation or mild crampy pain with normal hydration, passing gas, and zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPaAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPaFemaleSection(isPaFemaleTitle(arg));
  },

  onSelectForm() {
    applyPaAgeAdaptiveUi(getCurrentPaAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? paConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPaAgeAdaptiveUi(m !== null ? m : getCurrentPaAgeMonths());
    const isFem = patient && (patient.gender === 'หญิง' || patient.gender === 'ชาย') ? patient.gender === 'หญิง' : undefined;
    syncPaFemaleSection(isFem, m !== null ? m : getCurrentPaAgeMonths());
  },

  resetForm() {
    ['paOnsetMode', 'paIntermittentBaseline', 'paInfantCry', 'paInfantFeeding', 'paInfantUrine',
     'paToddlerCry', 'paChildFeeding', 'paChildUrine', 'paObstipationType', 'paPregnancyStatus'].forEach(n => setPaRadioVal(n, ''));
    ['paToddlerLoc', 'paOlderLoc', 'paPainChar', 'paPainRad', 'paPainFactor',
     'paVomitContent', 'paDiarrheaStool'].forEach(n => setPaCheckboxGroup(n, []));
    [
      'pa_toddler_loc_other_chk', 'pa_older_loc_other_chk', 'pa_rlq_migration', 'pa_rlq_jarring',
      'pa_rad_none', 'pa_rad_other_chk', 'pa_factor_none',
      'pa_sx_gi_none', 'pa_sx_vomit', 'pa_vomit_nausea_only', 'pa_sx_diarrhea', 'pa_sx_constipation',
      'pa_sx_distension', 'pa_sx_anorexia', 'pa_sx_jaundice', 'pa_sx_umbilical',
      'pa_sx_gu_none', 'pa_sx_groin_lump', 'pa_sx_scrotal_pain',
      'pa_sx_gu_foul', 'pa_sx_gu_turbid', 'pa_sx_gu_cry',
      'pa_sx_gu_dysuria', 'pa_sx_gu_hematuria', 'pa_sx_gu_flank',
      'pa_sx_sys_none', 'pa_sx_fever', 'pa_sx_lethargy', 'pa_sx_poor_perfusion',
      'pa_sx_tachypnea', 'pa_sx_dka', 'pa_sx_hsp',
      'pa_sx_risk_none', 'pa_peri_preterm', 'pa_peri_nicu', 'pa_peri_complication',
      'pa_risk_surgery', 'pa_risk_trauma', 'pa_risk_fb', 'pa_risk_food', 'pa_risk_ibuprofen',
      'paNpoTimeUnknown', 'pa_gyn_none', 'pa_gyn_bleeding', 'pa_gyn_discharge'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePaBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const vf = document.getElementById('paVomitFreq');
    if (vf) vf.disabled = false;
    togglePaBranch('paVomitCharWrap', true);
    const durUnit = document.getElementById('paDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    clearPaPainScore();
    applyPaAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = paConvertAgeToMonths(ageVal, ageUnit);
    const { isLte3m, isGt3m, isGt3mTo3y, isLte3y, isGt3y } = getPaAgeFlags(ageMonths);
    const isFemale = (ctx.gender === 'หญิง') || (!ctx.gender && isPaFemaleTitle(ctx.patientTitle));

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const rawDur = parseFloat(val('paDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('paDurationUnit')?.value || 'hours';
    const onsetMode = getPaRadioVal('paOnsetMode') || '';
    const intermittentBaseline = onsetMode === 'intermittent_cramps' ? (getPaRadioVal('paIntermittentBaseline') || '') : '';

    const olderLocs = isGt3y ? getPaCheckedVals('paOlderLoc') : [];
    const vomit = chk('pa_sx_vomit');
    const vomitNauseaOnly = vomit && chk('pa_vomit_nausea_only');
    const diarrhea = chk('pa_sx_diarrhea');
    const constipation = chk('pa_sx_constipation');
    const periComplication = isLte3m && chk('pa_peri_complication');
    const riskSurgery = chk('pa_risk_surgery');
    const riskTrauma = chk('pa_risk_trauma');
    const riskForeignBody = chk('pa_risk_fb');
    const npoTimeUnknown = chk('paNpoTimeUnknown');

    const painRaw = parseInt(document.getElementById('paPainScore')?.value, 10);
    const painScore = (isGt3y && paPainScoreTouched && !isNaN(painRaw)) ? painRaw : null;

    const allowFemaleData = isFemale && (ageMonths === null || ageMonths >= PA_FEMALE_MIN_MONTHS);
    const pregnancyStatus = allowFemaleData ? (getPaRadioVal('paPregnancyStatus') || '') : 'not_applicable';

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
      chief_complaint: 'pediatric_abdpain',
      chief_complaint_title: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      onsetMode,
      intermittentBaseline,
      infantCry: isLte3m ? (getPaRadioVal('paInfantCry') || '') : '',
      infantFeeding: isLte3m ? (getPaRadioVal('paInfantFeeding') || '') : '',
      infantUrine: isLte3m ? (getPaRadioVal('paInfantUrine') || '') : '',
      toddlerCry: isGt3mTo3y ? (getPaRadioVal('paToddlerCry') || '') : '',
      toddlerLocs: isGt3mTo3y ? getPaCheckedVals('paToddlerLoc') : [],
      toddlerLocOtherText: (isGt3mTo3y && chk('pa_toddler_loc_other_chk')) ? val('pa_toddler_loc_other_text') : '',
      feedingStatus: isGt3mTo3y ? (getPaRadioVal('paChildFeeding') || '') : (isLte3m ? (getPaRadioVal('paInfantFeeding') || '') : ''),
      urineStatus: isGt3mTo3y ? (getPaRadioVal('paChildUrine') || '') : (isLte3m ? (getPaRadioVal('paInfantUrine') || '') : ''),
      olderLocs,
      olderLocOtherText: (isGt3y && chk('pa_older_loc_other_chk')) ? val('pa_older_loc_other_text') : '',
      rlqMigration: isGt3y && olderLocs.includes('rlq') && chk('pa_rlq_migration'),
      rlqJarring: isGt3y && olderLocs.includes('rlq') && chk('pa_rlq_jarring'),
      painChars: isGt3y ? getPaCheckedVals('paPainChar') : [],
      radNone: isGt3y && chk('pa_rad_none'),
      painRads: isGt3y ? getPaCheckedVals('paPainRad') : [],
      radOtherText: (isGt3y && chk('pa_rad_other_chk')) ? val('pa_rad_other_text') : '',
      factorNone: isGt3y && chk('pa_factor_none'),
      painFactors: isGt3y ? getPaCheckedVals('paPainFactor') : [],
      painScore,
      paGiNone: chk('pa_sx_gi_none'),
      vomit,
      vomitNauseaOnly,
      vomitFreq: (vomit && !vomitNauseaOnly) ? (parseInt(val('paVomitFreq'), 10) || 1) : 0,
      vomitContents: (vomit && !vomitNauseaOnly) ? getPaCheckedVals('paVomitContent') : [],
      diarrhea,
      diarrheaFreq: diarrhea ? (parseInt(val('paDiarrheaFreq'), 10) || 1) : 0,
      diarrheaStools: diarrhea ? getPaCheckedVals('paDiarrheaStool') : [],
      constipation,
      constipationDays: constipation ? (parseInt(val('paConstipationDays'), 10) || null) : null,
      obstipationType: constipation ? (getPaRadioVal('paObstipationType') || '') : '',
      abdDistension: chk('pa_sx_distension'),
      anorexia: chk('pa_sx_anorexia'),
      jaundice: chk('pa_sx_jaundice'),
      umbilicalRed: isLte3m && chk('pa_sx_umbilical'),
      paGuNone: chk('pa_sx_gu_none'),
      groinLump: chk('pa_sx_groin_lump'),
      scrotalPain: chk('pa_sx_scrotal_pain'),
      guFoulSmell: isLte3y && chk('pa_sx_gu_foul'),
      guTurbidInfant: isLte3y && chk('pa_sx_gu_turbid'),
      guCryVoid: isLte3y && chk('pa_sx_gu_cry'),
      guDysuria: isGt3y && chk('pa_sx_gu_dysuria'),
      guHematuria: isGt3y && chk('pa_sx_gu_hematuria'),
      guFlankPain: isGt3y && chk('pa_sx_gu_flank'),
      paSysNone: chk('pa_sx_sys_none'),
      fever: chk('pa_sx_fever'),
      lethargy: chk('pa_sx_lethargy'),
      poorPerfusion: chk('pa_sx_poor_perfusion'),
      tachypnea: chk('pa_sx_tachypnea'),
      dkaPolydipsiaPolyuria: isGt3m && chk('pa_sx_dka'),
      hspPurpura: isGt3m && chk('pa_sx_hsp'),
      paRiskNone: chk('pa_sx_risk_none'),
      periPreterm: isLte3m && chk('pa_peri_preterm'),
      periNicu: isLte3m && chk('pa_peri_nicu'),
      periComplication,
      periComplicationText: periComplication ? val('pa_peri_comp_text') : '',
      riskSurgery,
      surgeryText: riskSurgery ? val('pa_surgery_text') : '',
      riskTrauma,
      traumaText: riskTrauma ? val('pa_trauma_text') : '',
      riskForeignBody,
      fbText: riskForeignBody ? val('pa_fb_text') : '',
      riskContaminatedFood: chk('pa_risk_food'),
      riskIbuprofen: chk('pa_risk_ibuprofen'),
      npoTimeUnknown,
      npoLastTime: !npoTimeUnknown ? val('paNpoLastTime') : '',
      pregnancyStatus,
      pregnancyWeeks: (allowFemaleData && pregnancyStatus === 'pregnant') ? val('paPregnancyWeeks') : '',
      lmpDate: allowFemaleData ? val('paLmpDate') : '',
      gynNone: allowFemaleData && chk('pa_gyn_none'),
      gynBleeding: allowFemaleData && chk('pa_gyn_bleeding'),
      gynDischarge: allowFemaleData && chk('pa_gyn_discharge'),
      otherSymptomsFree: val('pa_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricAbdpainOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = paConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPaAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePaBranch(wrapId, Boolean(v));
    };

    setElVal('paDurationVal', patient.durationVal ?? '');
    setElVal('paDurationUnit', patient.durationUnit || 'hours');
    setPaRadioVal('paOnsetMode', patient.onsetMode);
    handlePaOnsetChange();
    setPaRadioVal('paIntermittentBaseline', patient.intermittentBaseline);

    setPaRadioVal('paInfantCry', patient.infantCry);
    setPaRadioVal('paInfantFeeding', patient.infantFeeding);
    setPaRadioVal('paInfantUrine', patient.infantUrine);

    setPaRadioVal('paToddlerCry', patient.toddlerCry);
    setPaCheckboxGroup('paToddlerLoc', patient.toddlerLocs);
    setElChk('pa_toddler_loc_other_chk', Boolean(patient.toddlerLocOtherText), 'pa_toddler_loc_other_wrap');
    setElVal('pa_toddler_loc_other_text', patient.toddlerLocOtherText || '');
    setPaRadioVal('paChildFeeding', patient.feedingStatus);
    setPaRadioVal('paChildUrine', patient.urineStatus);

    setPaCheckboxGroup('paOlderLoc', patient.olderLocs);
    handlePaOlderLocChange();
    setElChk('pa_older_loc_other_chk', Boolean(patient.olderLocOtherText), 'pa_older_loc_other_wrap');
    setElVal('pa_older_loc_other_text', patient.olderLocOtherText || '');
    setElChk('pa_rlq_migration', patient.rlqMigration);
    setElChk('pa_rlq_jarring', patient.rlqJarring);

    setPaCheckboxGroup('paPainChar', patient.painChars);
    setElChk('pa_rad_none', patient.radNone);
    setPaCheckboxGroup('paPainRad', patient.painRads);
    setElChk('pa_rad_other_chk', Boolean(patient.radOtherText), 'pa_rad_other_wrap');
    setElVal('pa_rad_other_text', patient.radOtherText || '');
    setElChk('pa_factor_none', patient.factorNone);
    setPaCheckboxGroup('paPainFactor', patient.painFactors);

    if (patient.painScore !== undefined && patient.painScore !== null && ageMonths !== null && ageMonths > PA_TODDLER_MAX_MONTHS) {
      setPaPainScore(patient.painScore);
    } else {
      clearPaPainScore();
    }

    setElChk('pa_sx_gi_none', patient.paGiNone);
    setElChk('pa_sx_vomit', patient.vomit, 'paVomitBranch');
    if (patient.vomit) {
      setElChk('pa_vomit_nausea_only', patient.vomitNauseaOnly);
      handlePaVomitNauseaToggle(Boolean(patient.vomitNauseaOnly));
      if (!patient.vomitNauseaOnly) {
        setElVal('paVomitFreq', patient.vomitFreq || '');
        setPaCheckboxGroup('paVomitContent', patient.vomitContents);
      }
    }
    setElChk('pa_sx_diarrhea', patient.diarrhea, 'paDiarrheaBranch');
    if (patient.diarrhea) {
      setElVal('paDiarrheaFreq', patient.diarrheaFreq || '');
      setPaCheckboxGroup('paDiarrheaStool', patient.diarrheaStools);
    }
    setElChk('pa_sx_constipation', patient.constipation, 'paConstipationBranch');
    if (patient.constipation) {
      setElVal('paConstipationDays', patient.constipationDays ?? '');
      setPaRadioVal('paObstipationType', patient.obstipationType);
    }
    setElChk('pa_sx_distension', patient.abdDistension);
    setElChk('pa_sx_anorexia', patient.anorexia);
    setElChk('pa_sx_jaundice', patient.jaundice);
    setElChk('pa_sx_umbilical', patient.umbilicalRed);

    setElChk('pa_sx_gu_none', patient.paGuNone);
    setElChk('pa_sx_groin_lump', patient.groinLump);
    setElChk('pa_sx_scrotal_pain', patient.scrotalPain);
    setElChk('pa_sx_gu_foul', patient.guFoulSmell);
    setElChk('pa_sx_gu_turbid', patient.guTurbidInfant);
    setElChk('pa_sx_gu_cry', patient.guCryVoid);
    setElChk('pa_sx_gu_dysuria', patient.guDysuria);
    setElChk('pa_sx_gu_hematuria', patient.guHematuria);
    setElChk('pa_sx_gu_flank', patient.guFlankPain);

    setElChk('pa_sx_sys_none', patient.paSysNone);
    setElChk('pa_sx_fever', patient.fever);
    setElChk('pa_sx_lethargy', patient.lethargy);
    setElChk('pa_sx_poor_perfusion', patient.poorPerfusion);
    setElChk('pa_sx_tachypnea', patient.tachypnea);
    setElChk('pa_sx_dka', patient.dkaPolydipsiaPolyuria);
    setElChk('pa_sx_hsp', patient.hspPurpura);

    setElChk('pa_sx_risk_none', patient.paRiskNone);
    setElChk('pa_peri_preterm', patient.periPreterm);
    setElChk('pa_peri_nicu', patient.periNicu);
    setElChk('pa_peri_complication', patient.periComplication, 'paPeriCompWrap');
    setElVal('pa_peri_comp_text', patient.periComplicationText || '');
    setElChk('pa_risk_surgery', patient.riskSurgery, 'paSurgeryWrap');
    setElVal('pa_surgery_text', patient.surgeryText || '');
    setElChk('pa_risk_trauma', patient.riskTrauma, 'paTraumaWrap');
    setElVal('pa_trauma_text', patient.traumaText || '');
    setElChk('pa_risk_fb', patient.riskForeignBody, 'paFbWrap');
    setElVal('pa_fb_text', patient.fbText || '');
    setElChk('pa_risk_food', patient.riskContaminatedFood);
    setElChk('pa_risk_ibuprofen', patient.riskIbuprofen);
    setElChk('paNpoTimeUnknown', patient.npoTimeUnknown);
    setElVal('paNpoLastTime', patient.npoTimeUnknown ? '' : (patient.npoLastTime || ''));

    const isFem = patient.gender === 'หญิง';
    syncPaFemaleSection(isFem, ageMonths);
    if (isFem && (ageMonths === null || ageMonths >= PA_FEMALE_MIN_MONTHS)) {
      setPaRadioVal('paPregnancyStatus', patient.pregnancyStatus);
      handlePaPregnancyChange(patient.pregnancyStatus);
      setElVal('paPregnancyWeeks', patient.pregnancyWeeks || '');
      setElVal('paLmpDate', patient.lmpDate || '');
      setElChk('pa_gyn_none', patient.gynNone);
      setElChk('pa_gyn_bleeding', patient.gynBleeding);
      setElChk('pa_gyn_discharge', patient.gynDischarge);
    }

    setElVal('pa_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricAbdpainRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricAbdpainRedFlags,
  updateOutputs: updatePediatricAbdpainOutputs,

  seedPatients: [
    {
      id: 'case-pa-01',
      queue_number: 'P1-021',
      hn: '6792101',
      name: 'ด.ช.ก้องภพ ใจดี',
      age: 1,
      ageUnit: 'months',
      weightKg: 4.1,
      gender: 'ชาย',
      chief_complaint: 'pediatric_abdpain',
      chief_complaint_title: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-27T01:00:00.000Z',
      durationVal: 5,
      durationUnit: 'hours',
      onsetMode: 'sudden_severe',
      infantCry: 'constant_lethargic',
      infantFeeding: 'refusing',
      infantUrine: 'decreased',
      paGiNone: false,
      vomit: true,
      vomitFreq: 4,
      vomitContents: ['bilious_green'],
      abdDistension: true,
      paGuNone: true,
      paSysNone: true,
      paRiskNone: true,
      npoLastTime: '04:30',
      otherSymptomsFree: 'อาเจียนเป็นน้ำดีสีเขียวและท้องอืดตึง',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pa-02',
      queue_number: 'P2-022',
      hn: '6792102',
      name: 'ด.ญ.นับดาว สายธาร',
      age: 10,
      ageUnit: 'months',
      weightKg: 8.6,
      gender: 'หญิง',
      chief_complaint: 'pediatric_abdpain',
      chief_complaint_title: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-27T01:15:00.000Z',
      durationVal: 8,
      durationUnit: 'hours',
      onsetMode: 'intermittent_cramps',
      intermittentBaseline: 'persistent',
      toddlerCry: 'legs_up_lethargic',
      toddlerLocs: ['cannot_localize'],
      feedingStatus: 'decreased',
      urineStatus: 'normal',
      paGiNone: false,
      vomit: true,
      vomitFreq: 3,
      vomitContents: ['milk_food'],
      diarrhea: true,
      diarrheaFreq: 2,
      diarrheaStools: ['bloody_mucus'],
      paGuNone: true,
      paSysNone: false,
      lethargy: true,
      paRiskNone: true,
      npoLastTime: '05:00',
      otherSymptomsFree: 'ร้องไห้งอขาเป็นพักๆ สลับซึมลง ถ่ายมูกเลือด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pa-03',
      queue_number: 'P3-023',
      hn: '6792103',
      name: 'ด.ช.ธีรภัทร มั่นคง',
      age: 9,
      ageUnit: 'years',
      weightKg: 28,
      gender: 'ชาย',
      chief_complaint: 'pediatric_abdpain',
      chief_complaint_title: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-27T01:30:00.000Z',
      durationVal: 14,
      durationUnit: 'hours',
      onsetMode: 'gradual_worsening',
      olderLocs: ['rlq'],
      rlqMigration: true,
      rlqJarring: true,
      painChars: ['dull'],
      radNone: true,
      painFactors: ['jarring_movement'],
      painScore: 8,
      paGiNone: false,
      vomit: true,
      vomitFreq: 2,
      vomitContents: ['milk_food'],
      anorexia: true,
      paGuNone: true,
      paSysNone: false,
      fever: true,
      paRiskNone: true,
      npoLastTime: '20:00',
      otherSymptomsFree: 'ปวดย้ายมาจากรอบสะดือมาท้องน้อยขวา เดินแล้วเจ็บมาก',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pa-04',
      queue_number: 'P4-024',
      hn: '6792104',
      name: 'ด.ญ.ปริมลดา สดใส',
      age: 6,
      ageUnit: 'years',
      weightKg: 20,
      gender: 'หญิง',
      chief_complaint: 'pediatric_abdpain',
      chief_complaint_title: 'ปวดท้อง ในเด็กอายุ < 12 ปี',
      status: 'waiting',
      timestamp: '2026-11-27T01:45:00.000Z',
      durationVal: 2,
      durationUnit: 'days',
      onsetMode: 'intermittent_cramps',
      intermittentBaseline: 'pain_free',
      olderLocs: ['llq'],
      painChars: ['colicky'],
      radNone: true,
      painFactors: ['defecation_relief'],
      painScore: 3,
      paGiNone: false,
      constipation: true,
      constipationDays: 3,
      obstipationType: 'constipation_with_gas',
      paGuNone: true,
      paSysNone: true,
      paRiskNone: true,
      npoLastTime: '07:15',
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
