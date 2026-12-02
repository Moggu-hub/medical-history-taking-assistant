// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 45_pediatric_head_injury.js
// อาการนำ: บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี (Pediatric Head Injury < 15 yrs)
// 2 ช่วงอายุหลักตามเกณฑ์ PECARN (<= 2 ปี และ > 2 – 15 ปี) + คัดกรอง Subjective (<= 2y / <= 5y)
// + สุรา/สารเสพติดและสตรี (>= 10 ปี) + จับคู่สองทิศทางกับ head_injury + Zero Default Bias
// =========================================================================

const PHI_INFANT_3M_MONTHS = 3;
const PHI_INFANT_MAX_MONTHS = 24;
const PHI_YOUNG_MAX_MONTHS = 60;
const PHI_TEEN_MIN_MONTHS = 120;

const PHI_LABELS = {
  ageStage: { lt_2y: 'เด็กเล็ก (≤ 2 ปี)', '2y_to_15y': 'เด็กโต / วัยรุ่น (> 2 – 15 ปี)' },
  durationUnit: { minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน', weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี' },
  ageUnit: { days: 'วัน', months: 'เดือน', years: 'ปี' },
  mechanism: {
    fall_same_level: 'หกล้มศีรษะกระแทกพื้น (ระดับเดียวกัน)',
    fall_height: 'ตกจากที่สูง / ตกเตียง / ตกบันได',
    dropped_caregiver: 'หลุดจากอ้อมแขนผู้ดูแล / รถเข็นเด็ก',
    blunt_object: 'วัตถุแข็งกระแทก / ชนของแข็ง',
    sports_play: 'อุบัติเหตุกีฬา / วิ่งเล่น / เครื่องเล่น',
    fall_after_syncope_seizure: 'ล้มกระแทกหลังวูบ / ชักมาก่อน',
    traffic_isolated: 'อุบัติเหตุจราจร / จักรยาน (เจ็บเฉพาะศีรษะ)',
    assault_shaken: 'ถูกทำร้ายร่างกาย / ถูกเขย่าตัว (เจ็บเฉพาะศีรษะ)'
  },
  fallHeightYoung: {
    lt_09m: 'ต่ำกว่า 0.9 เมตร (เช่น โซฟาเตี้ย / ฟูก)',
    '09_to_15m': '0.9 – 1.5 เมตร (เช่น เตียงผู้ใหญ่ / โต๊ะ / เก้าอี้สูง)',
    gt_15m: 'สูงกว่า 1.5 เมตร (หรือตกบันได / รถหัดเดิน)',
    unsure: 'ไม่แน่ใจระดับความสูง'
  },
  fallHeightOlder: {
    lt_15m: 'ต่ำกว่า 1.5 เมตร (< 5 ขั้นบันได)',
    '15_to_3m': '1.5 – 3 เมตร (ตกบันได ≥ 5 ขั้น)',
    gt_3m: 'สูงกว่า 3 เมตร',
    unsure: 'ไม่แน่ใจระดับความสูง'
  },
  helmetStatus: { worn: 'สวมหมวกกันน็อก / หมวกนิรภัย', not_worn: 'ไม่ได้สวมหมวกกันน็อก / หมวกนิรภัย', not_applicable: 'ไม่เกี่ยวข้อง' },
  prodrome: { none: 'ไม่มีอาการนำก่อนเกิดเหตุ', present: 'มีอาการนำก่อนเกิดเหตุ', unknown_unable: 'ไม่ทราบ / เด็กยังไม่สามารถบอกได้' },
  locYoung: { none: 'ไม่หมดสติเลย', lt_5s: 'หมดสติชั่วครู่ (< 5 วินาที)', gte_5s: 'หมดสติ (≥ 5 วินาที)', unsure: 'ไม่แน่ใจ / ไม่มีคนเห็น' },
  locOlder: { none: 'ไม่หมดสติเลย', lt_5m: 'หมดสติชั่วครู่ (< 5 นาที)', gte_5m: 'หมดสตินาน (≥ 5 นาที)', unsure: 'ไม่แน่ใจ / ไม่มีคนเห็น' },
  amnesia: {
    complete: 'จำเหตุการณ์ได้ครบถ้วน',
    retrograde: 'จำช่วงก่อนเกิดเหตุไม่ได้',
    anterograde: 'จำขณะหรือหลังกระแทกไม่ได้',
    repetitive_confused: 'ถามซ้ำๆ / สับสนจำไม่ได้',
    unknown_unable: 'ไม่ทราบ / เด็กยังไม่สามารถบอกได้'
  },
  alertnessYoung: {
    normal: 'ร่าเริง เล่น ยิ้ม ตอบสนองปกติเหมือนเดิม',
    acting_abnormal: 'พฤติกรรมเปลี่ยนจากเดิม (ซึม งอแงผิดปกติ ไม่ค่อยเล่น)',
    drowsy_unresponsive: 'ซึมมาก ปลุกตื่นยาก / ไม่ตอบสนอง'
  },
  alertnessOlder: {
    normal: 'รู้สึกตัวดี พูดคุยโต้ตอบปกติเหมือนเดิม',
    acting_abnormal: 'มึนงง สับสน ตอบสนองช้า หรือพฤติกรรมเปลี่ยนจากเดิม',
    drowsy_unresponsive: 'ซึมลงเรื่อยๆ / ปลุกตื่นยาก'
  },
  location: { forehead: 'หน้าผาก', temple: 'ขมับ', crown: 'กลางศีรษะ', occiput: 'ท้ายทอย', face_ear_nose_mouth: 'ใบหน้า / หู / จมูก / ปาก' },
  side: { left: 'ข้างซ้าย', right: 'ข้างขวา', midline: 'ตรงกลาง', bilateral: 'ทั้งสองข้าง' },
  woundType: {
    swelling_bruise: 'บวมโน / ฟกช้ำ',
    abrasion: 'แผลถลอก',
    laceration: 'แผลฉีกขาด / แผลแตก',
    active_bleeding: 'เลือดยังไหลไม่หยุด',
    depressed_open_fb: 'คลำได้รอยยุบ / กะโหลกนิ่มยวบ / สิ่งปักคา'
  },
  vomitCount: { once: 'อาเจียน 1 ครั้ง', gte_2: 'อาเจียนตั้งแต่ 2 ครั้งขึ้นไป' },
  tetanusHx: {
    within_5_years: 'ฉีดครบตามนัดตามวัย / ฉีดกระตุ้นภายใน 5 ปี',
    '5_to_10_years': 'เคยฉีดในช่วง 5–10 ปีที่ผ่านมา',
    more_than_10_years: 'เคยฉีดครบ แต่เกิน 10 ปีแล้ว',
    never_or_unsure: 'ยังไม่ครบ 3 เข็ม / ไม่เคยฉีด / ไม่แน่ใจ'
  },
  npoDuration: { lt_2h: 'น้อยกว่า 2 ชั่วโมง', '2_to_6h': '2 – 6 ชั่วโมง', gt_6h: 'มากกว่า 6 ชั่วโมง' },
  pregnancyStatus: {
    not_pregnant: 'ไม่ได้ตั้งครรภ์ / ประจำเดือนมาปกติ',
    suspected_or_missed: 'ขาดประจำเดือน / สงสัยอาจตั้งครรภ์',
    confirmed_pregnant: 'ยืนยันกำลังตั้งครรภ์',
    premenarche: 'ยังไม่มีประจำเดือน',
    unknown: 'ไม่แน่ใจสถานะการตั้งครรภ์'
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

const PHI_OPEN_WOUND_VALUES = ['abrasion', 'laceration', 'active_bleeding', 'depressed_open_fb'];
const PHI_NON_FRONTAL_LOCS = ['temple', 'crown', 'occiput'];
const PHI_PAIN_EMOJIS = ['😊', '🙂', '🙂', '🙂', '😐', '😐', '😐', '😣', '😣', '😣', '😭'];

let phiPainScoreTouched = false;

// --- Age Resolution Helpers ((min, max] Inclusive Upper Bound) ---
function phiConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePhiAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '2y_to_15y';
  return ageMonths <= PHI_INFANT_MAX_MONTHS ? 'lt_2y' : '2y_to_15y';
}

function getPhiAgeFlags(ageMonths) {
  const stage = resolvePhiAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLt3m = valid && ageMonths < PHI_INFANT_3M_MONTHS;
  const isLte2y = valid && ageMonths <= PHI_INFANT_MAX_MONTHS;
  const is2yTo5y = valid && ageMonths > PHI_INFANT_MAX_MONTHS && ageMonths <= PHI_YOUNG_MAX_MONTHS;
  const isLte5y = valid && ageMonths <= PHI_YOUNG_MAX_MONTHS;
  const isGt2y = !valid || ageMonths > PHI_INFANT_MAX_MONTHS;
  const isGt5y = !valid || ageMonths > PHI_YOUNG_MAX_MONTHS;
  const isGte10y = !valid || ageMonths >= PHI_TEEN_MIN_MONTHS;
  return { stage, isLt3m, isLte2y, is2yTo5y, isLte5y, isGt2y, isGt5y, isGte10y };
}

function getCurrentPhiAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return phiConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePhiBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPhiRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPhiRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPhiCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPhiCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPhiInputs(ids = []) {
  ids.forEach(iId => {
    const el = typeof document !== 'undefined' ? document.getElementById(iId) : null;
    if (el) el.value = '';
  });
}

function clearPhiChecks(ids = []) {
  ids.forEach(cId => {
    const el = typeof document !== 'undefined' ? document.getElementById(cId) : null;
    if (el) el.checked = false;
  });
}

function handlePhiSimpleOtherToggle(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePhiBranch(wrapId, active);
  if (!active) clearPhiInputs([textId]);
}

function handlePhiMechanismChange() {
  const mechs = getPhiCheckedVals('phiMechanisms');
  const { isLte2y } = getPhiAgeFlags(getCurrentPhiAgeMonths());

  const showHeight = mechs.includes('fall_height');
  togglePhiBranch('phiMechHeightWrap', showHeight);
  togglePhiBranch('phiHeightYoungGrid', showHeight && isLte2y);
  togglePhiBranch('phiHeightOlderGrid', showHeight && !isLte2y);
  if (!showHeight) {
    setPhiRadioVal('phiFallHeightYoung', '');
    setPhiRadioVal('phiFallHeightOlder', '');
    clearPhiInputs(['phi_mech_height_text']);
  } else {
    if (isLte2y) setPhiRadioVal('phiFallHeightOlder', '');
    else setPhiRadioVal('phiFallHeightYoung', '');
  }

  const map = [
    { key: 'dropped_caregiver', wrap: 'phiMechDroppedWrap', inputs: ['phi_mech_dropped_text'] },
    { key: 'blunt_object', wrap: 'phiMechBluntWrap', inputs: ['phi_mech_blunt_text'] },
    { key: 'sports_play', wrap: 'phiMechSportsWrap', inputs: ['phi_mech_sports_text'] },
    { key: 'fall_after_syncope_seizure', wrap: 'phiMechSyncopeWrap', inputs: ['phi_mech_syncope_text'] },
    { key: 'traffic_isolated', wrap: 'phiMechTrafficWrap', inputs: ['phi_mech_traffic_text'] },
    { key: 'assault_shaken', wrap: 'phiMechAssaultWrap', inputs: ['phi_mech_assault_text'] }
  ];
  map.forEach(cfg => {
    const on = mechs.includes(cfg.key);
    togglePhiBranch(cfg.wrap, on);
    if (!on) clearPhiInputs(cfg.inputs || []);
  });

  const isTraffic = mechs.includes('traffic_isolated');
  togglePhiBranch('phiHelmetWrap', isTraffic);
  if (!isTraffic) setPhiRadioVal('phiHelmetStatus', '');
}

function handlePhiProdromeChange() {
  const show = getPhiRadioVal('phiProdrome') === 'present';
  togglePhiBranch('phiProdromeDetailWrap', show);
  if (!show) clearPhiInputs(['phi_prodrome_text']);
}

function syncPhiWoundTetanusState() {
  const wounds = getPhiCheckedVals('phiWoundType');
  const hasAnyWound = wounds.length > 0;
  togglePhiBranch('phiWoundDetailWrap', hasAnyWound);
  if (!hasAnyWound) clearPhiInputs(['phi_wound_detail_text']);

  const needsTetanus = wounds.some(w => PHI_OPEN_WOUND_VALUES.includes(w));
  togglePhiBranch('phiTetanusSection', needsTetanus);
  if (!needsTetanus) setPhiRadioVal('phiTetanusHx', '');
}

function handlePhiWoundNoneChange() {
  if (document.getElementById('phi_wound_none')?.checked) setPhiCheckboxGroup('phiWoundType', []);
  syncPhiWoundTetanusState();
}

function handlePhiWoundItemChange() {
  if (getPhiCheckedVals('phiWoundType').length > 0) {
    const noneEl = document.getElementById('phi_wound_none');
    if (noneEl) noneEl.checked = false;
  }
  syncPhiWoundTetanusState();
}

function handlePhiGroupNone(noneId, itemIds, branchConfigs = []) {
  if (!document.getElementById(noneId)?.checked) return;
  clearPhiChecks(itemIds);
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePhiBranch(cfg.wrap, false);
    clearPhiInputs(cfg.clearInputs || []);
    (cfg.clearRadios || []).forEach(r => setPhiRadioVal(r, ''));
    clearPhiChecks(cfg.clearChecks || []);
  });
}

function handlePhiItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePhiBranch(branchId, checked);
  if (!checked) {
    (clearOpts.radios || []).forEach(r => setPhiRadioVal(r, ''));
    clearPhiChecks(clearOpts.checks || []);
    (clearOpts.wraps || []).forEach(wId => togglePhiBranch(wId, false));
    clearPhiInputs(clearOpts.inputs || []);
  }
}

function handlePhiTimeUnknown(chkId, inputId) {
  if (document.getElementById(chkId)?.checked) clearPhiInputs([inputId]);
}

function handlePhiLmpUnknown() {
  if (document.getElementById('phiLmpUnknown')?.checked) clearPhiInputs(['phiLmpDate']);
}

// --- Emoji Pain Scale Helpers (> 5 – 15 yrs only, Zero Default Bias) ---
function handlePhiPainScoreChange(val) {
  const num = parseInt(val, 10);
  if (isNaN(num) || num < 0 || num > 10) return;
  phiPainScoreTouched = true;
  const emojiEl = document.getElementById('phiPainScoreEmoji');
  const txtEl = document.getElementById('phiPainScoreText');
  const badgeEl = document.getElementById('phiPainScoreBadge');
  const clearBtn = document.getElementById('phiPainScoreClearBtn');
  if (emojiEl) emojiEl.textContent = PHI_PAIN_EMOJIS[num] || '😐';
  const lvlText = num === 0 ? 'สบายดี' : (num <= 3 ? 'ปวดเล็กน้อย' : (num <= 6 ? 'ปวดปานกลาง' : (num <= 9 ? 'ปวดมาก' : 'ปวดรุนแรงที่สุด')));
  if (txtEl) txtEl.textContent = `${num}/10 (${lvlText})`;
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-medical-50 text-medical-800 border border-medical-200 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.remove('hidden');
}

function setPhiPainScore(num) {
  const sl = document.getElementById('phiPainScore');
  if (sl) sl.value = String(num);
  handlePhiPainScoreChange(num);
}

function clearPhiPainScore() {
  phiPainScoreTouched = false;
  const sl = document.getElementById('phiPainScore');
  if (sl) sl.value = '0';
  const emojiEl = document.getElementById('phiPainScoreEmoji');
  const txtEl = document.getElementById('phiPainScoreText');
  const badgeEl = document.getElementById('phiPainScoreBadge');
  const clearBtn = document.getElementById('phiPainScoreClearBtn');
  if (emojiEl) emojiEl.textContent = '⚪';
  if (txtEl) txtEl.textContent = 'ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.add('hidden');
}

// --- Female Title & Age Guard (C-AP13 Compliant: Female AND >= 10 yrs when age present) ---
function isPhiFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  const pfx = typeof document !== 'undefined' ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

function syncPhiFemaleSection(explicitFemale, explicitAgeMonths) {
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPhiFemaleTitle();
  const ageM = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPhiAgeMonths();
  const ageAllows = (ageM === null || isNaN(ageM)) ? true : (ageM >= PHI_TEEN_MIN_MONTHS);
  const show = isFem && ageAllows;
  togglePhiBranch('phiFemaleSection', show);
  if (!show) {
    setPhiRadioVal('phiPregnancyStatus', '');
    clearPhiChecks(['phiLmpUnknown']);
    clearPhiInputs(['phiLmpDate']);
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function phiWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPhiOpt(opt) {
  const kind = opt.kind || 'checkbox';
  const idAttr = opt.id ? `id="${opt.id}" ` : '';
  const nameAttr = opt.name ? `name="${opt.name}" ` : '';
  const valAttr = opt.value ? `value="${opt.value}" ` : '';
  const chgAttr = opt.onchange ? `onchange="${opt.onchange}" ` : '';
  const wrapIdAttr = opt.wrapId ? `id="${opt.wrapId}" ` : '';
  const bgCls = opt.bgWhite ? 'bg-white ' : '';
  const padCls = opt.compact ? 'p-2.5' : 'p-3';
  const spanCls = opt.spanCls ? ` ${opt.spanCls}` : '';
  const hiddenCls = opt.hidden ? ' hidden' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const alignCls = opt.desc ? 'items-start' : 'items-center';
  const topCls = opt.desc ? 'mt-0.5 ' : '';
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPhiGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPhiOpt).join('\n')}</div>`;
}

function renderPhiSysHeader(icon, colorCls, title, toggleOpts) {
  const tKind = toggleOpts.kind || 'checkbox';
  const tRound = tKind === 'checkbox' ? 'rounded ' : '';
  const tNameAttr = toggleOpts.name ? `name="${toggleOpts.name}" ` : '';
  const tValAttr = toggleOpts.value ? `value="${toggleOpts.value}" ` : '';
  return `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center space-x-2">
        <i data-lucide="${icon}" class="w-4 h-4 ${colorCls} flex-shrink-0"></i>
        <h3 class="text-xs sm:text-sm font-bold text-slate-800">${title}</h3>
      </div>
      <label class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer transition">
        <input type="${tKind}" id="${toggleOpts.id}" ${tNameAttr}${tValAttr}onchange="${toggleOpts.onchange}" class="h-3.5 w-3.5 text-medical-600 focus:ring-medical-500 ${tRound}flex-shrink-0">
        <span class="ml-2 text-xs font-semibold text-slate-800 leading-snug">${toggleOpts.label}</span>
      </label>
    </div>`;
}

// --- PECARN 2-Stage + Developmental Subjective Screening Controller ---
function applyPhiAgeAdaptiveUi(ageMonths) {
  const { stage, isLte2y, is2yTo5y, isGt2y, isGt5y, isGte10y } = getPhiAgeFlags(ageMonths);

  const badgeText = document.getElementById('phiAgeStageBadgeText');
  const stageDescMap = {
    lt_2y: 'ชุดคำถาม: เด็กเล็ก (≤ 2 ปี)',
    '2y_to_15y': 'ชุดคำถาม: เด็กโต / วัยรุ่น (> 2 – 15 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['2y_to_15y'];

  // 1.2 Mechanisms by stage
  togglePhiBranch('phi_card_mech_dropped', isLte2y);
  togglePhiBranch('phi_card_mech_sports', isGt2y);
  const filteredMechs = getPhiCheckedVals('phiMechanisms').filter(m => (isLte2y || m !== 'dropped_caregiver') && (isGt2y || m !== 'sports_play'));
  setPhiCheckboxGroup('phiMechanisms', filteredMechs);
  handlePhiMechanismChange();

  // 1.3 Prodrome (> 2y only)
  togglePhiBranch('phiProdromeSection', isGt2y);
  if (!isGt2y) {
    setPhiRadioVal('phiProdrome', '');
    togglePhiBranch('phiProdromeDetailWrap', false);
    clearPhiInputs(['phi_prodrome_text']);
  }

  // 1.4 LOC (<= 2y uses >= 5s; > 2y uses >= 5m), Amnesia (> 2y only), Alertness (<= 2y vs > 2y)
  togglePhiBranch('phiLocYoungWrap', isLte2y);
  togglePhiBranch('phiLocOlderWrap', isGt2y);
  if (isLte2y) setPhiRadioVal('phiLocOlder', '');
  else setPhiRadioVal('phiLocYoung', '');

  togglePhiBranch('phiAmnesiaSection', isGt2y);
  if (!isGt2y) setPhiRadioVal('phiAmnesia', '');

  togglePhiBranch('phiAlertYoungWrap', isLte2y);
  togglePhiBranch('phiAlertOlderWrap', isGt2y);
  if (isLte2y) setPhiRadioVal('phiAlertOlder', '');
  else setPhiRadioVal('phiAlertYoung', '');

  // 2.2 Neuro symptoms by developmental stage (<= 2y vs > 2 - <= 5y vs > 5 - 15y)
  ['phi_card_fontanelle', 'phi_card_high_cry', 'phi_card_poor_feed', 'phi_card_infant_focal'].forEach(w => togglePhiBranch(w, isLte2y));
  if (!isLte2y) clearPhiChecks(['phi_sx_fontanelle', 'phi_sx_high_cry', 'phi_sx_poor_feed', 'phi_sx_infant_focal']);

  ['phi_card_young_headache', 'phi_card_young_focal', 'phi_card_young_confuse'].forEach(w => togglePhiBranch(w, is2yTo5y));
  if (!is2yTo5y) clearPhiChecks(['phi_sx_young_headache', 'phi_sx_young_focal', 'phi_sx_young_confuse']);

  togglePhiBranch('phi_card_nausea', isGt2y);
  if (!isGt2y) clearPhiChecks(['phi_sx_nausea']);

  ['phi_card_older_headache', 'phi_card_older_weakness', 'phi_card_older_speech', 'phi_card_older_vision', 'phi_card_older_vertigo'].forEach(w => togglePhiBranch(w, isGt5y));
  if (!isGt5y) clearPhiChecks(['phi_sx_older_headache', 'phi_sx_older_weakness', 'phi_sx_older_speech', 'phi_sx_older_vision', 'phi_sx_older_vertigo']);

  // 2.3 C-Spine & TEN-4 bruises by stage
  ['phi_card_neck_stiff_young', 'phi_card_ten4_bruise'].forEach(w => togglePhiBranch(w, isLte2y));
  if (!isLte2y) clearPhiChecks(['phi_sx_neck_stiff_young', 'phi_sx_ten4_bruise']);

  ['phi_card_neck_pain_older', 'phi_card_radiculopathy'].forEach(w => togglePhiBranch(w, isGt2y));
  if (!isGt2y) clearPhiChecks(['phi_sx_neck_pain_older', 'phi_sx_radiculopathy']);

  // 2.4 Pain Scale 0-10 (> 5 - 15y only)
  togglePhiBranch('phiPainScaleSection', isGt5y);
  if (!isGt5y) clearPhiPainScore();

  // 3.1 Adolescent Alcohol / Sedative Substance (>= 10y only)
  ['phi_card_alcohol', 'phi_card_sedative'].forEach(w => togglePhiBranch(w, isGte10y));
  if (!isGte10y) {
    clearPhiChecks(['phi_risk_alcohol', 'phi_risk_sedative_substance']);
    togglePhiBranch('phiSedativeWrap', false);
    clearPhiInputs(['phi_sedative_text']);
  }

  // 3.4 Female section (female + >= 10y)
  syncPhiFemaleSection(undefined, ageMonths);
}

// --- Red Flag Evaluator (8 PECARN & ATLS Pediatric Groups — No Under / No Over) ---
function evaluatePediatricHeadInjuryRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = phiConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLt3m, isLte2y, is2yTo5y, isGt2y, isGt5y, isGte10y } = getPhiAgeFlags(ageMonths);

  const mechs = Array.isArray(patient.mechanisms) ? patient.mechanisms : [];
  const locs = Array.isArray(patient.locations) ? patient.locations : [];
  const wounds = Array.isArray(patient.woundTypes) ? patient.woundTypes : [];

  // 1. Altered Mental Status / Acting Abnormally Per Parent (PECARN High-Risk)
  if (patient.alertness === 'drowsy_unresponsive' || patient.alertness === 'acting_abnormal') {
    flags.push({
      key: 'phi_rf_altered_mental_gcs',
      textTh: `ระดับความรู้สึกตัวหรือพฤติกรรมเปลี่ยนแปลงผิดปกติ: ${isLte2y ? PHI_LABELS.alertnessYoung[patient.alertness] : PHI_LABELS.alertnessOlder[patient.alertness]}`,
      risk: 'เข้าเกณฑ์ PECARN High-Risk ciTBI (Altered Mental Status) ต้องประเมิน Pediatric GCS, Airway และพิจารณา CT Brain ทันที',
      triageLevel: patient.alertness === 'drowsy_unresponsive' ? 1 : 2
    });
  }

  // 2. Palpable / Depressed / Open Skull Fracture, Bulging Fontanelle, or Basilar Skull Signs (PECARN High-Risk)
  const bulgingFont = isLte2y && patient.fontanelleBulge;
  if (wounds.includes('depressed_open_fb') || bulgingFont || patient.earFluid || patient.noseFluid || patient.raccoonEyes || patient.battleSign) {
    const p2 = [];
    if (wounds.includes('depressed_open_fb')) p2.push('คลำได้รอยยุบ / กะโหลกนิ่มยวบ / สิ่งปักคา');
    if (bulgingFont) p2.push('กระหม่อมหน้าโป่งตึง');
    if (patient.earFluid) p2.push('เลือดหรือน้ำใสไหลออกจากหู');
    if (patient.noseFluid) p2.push('เลือดหรือน้ำใสไหลออกจากจมูก');
    if (patient.raccoonEyes) p2.push('รอยช้ำรอบดวงตาสองข้าง (Raccoon Eyes)');
    if (patient.battleSign) p2.push('รอยช้ำหลังใบหู (Battle\'s Sign)');
    flags.push({
      key: 'phi_rf_skull_fracture_basilar',
      textTh: `สงสัยกะโหลกศีรษะแตกยุบ เปิด กระหม่อมโป่งตึง หรือกะโหลกฐานสมองแตก: ${p2.join(', ')}`,
      risk: 'เข้าเกณฑ์ PECARN High-Risk (Skull / Basilar Skull Fracture) ห้ามกดแผลยุบหรือใส่ NG Tube ทางจมูก ต้องทำ CT Brain + Consult Neurosurgery ทันที',
      triageLevel: 1
    });
  }

  // 3. PECARN < 2 Years Specific Risk Factors (Age < 3m, Non-Frontal Scalp Hematoma, LOC >= 5s, Fall >= 0.9m, Poor Feed / High-Pitched Cry)
  if (isLte2y) {
    const nonFrontalHematoma = wounds.includes('swelling_bruise') && locs.some(l => PHI_NON_FRONTAL_LOCS.includes(l));
    const highFallLt2y = mechs.includes('fall_height') && (patient.fallHeight === '09_to_15m' || patient.fallHeight === 'gt_15m');
    const locGte5s = patient.locDuration === 'gte_5s';
    const hasInfantInput = Boolean(mechs.length || locs.length || wounds.length || patient.locDuration || patient.alertness || patient.vomiting || patient.seizurePostTrauma || patient.poorFeed || patient.highPitchedCry);
    const youngInfantTrauma = isLt3m && hasInfantInput;
    const p3 = [];
    if (youngInfantTrauma) p3.push('ทารกอายุน้อยกว่า 3 เดือนที่มีบาดเจ็บศีรษะ');
    if (nonFrontalHematoma) p3.push('ก้อนบวมโนนอกบริเวณหน้าผาก (ขมับ/กลางศีรษะ/ท้ายทอย — Non-Frontal Scalp Hematoma)');
    if (locGte5s) p3.push('หมดสติ ≥ 5 วินาที');
    if (highFallLt2y) p3.push(`ตกจากที่สูง ≥ 0.9 เมตร (${PHI_LABELS.fallHeightYoung[patient.fallHeight] || ''})`);
    if (patient.poorFeed) p3.push('ไม่ยอมดูดนม / กินนมได้น้อยลงมาก');
    if (patient.highPitchedCry) p3.push('ร้องไห้เสียงแหลม / ปลอบไม่หยุด');
    if (p3.length > 0) {
      flags.push({
        key: 'phi_rf_pecarn_infant_lt2y_risk',
        textTh: `เข้าเกณฑ์เสี่ยงเลือดออกในสมองในเด็กเล็ก ≤ 2 ปี (PECARN < 2y): ${p3.join(', ')}`,
        risk: 'เด็กเล็ก ≤ 2 ปีมีโอกาสเกิด Skull Fracture / ICH ซ่อนเร้นสูง ต้องเฝ้าสังเกตอาการใกล้ชิดหรือพิจารณา CT Brain ตาม PECARN Algorithm',
        triageLevel: (youngInfantTrauma || nonFrontalHematoma || patient.poorFeed) ? 1 : 2
      });
    }
  }

  // 4. Neurological Deficit, Post-Traumatic Seizure, Vomiting, or Severe Headache
  const focalNeuro = Boolean(
    (isLte2y && patient.infantFocal) ||
    (is2yTo5y && (patient.youngFocal || patient.youngConfuse)) ||
    (isGt5y && (patient.olderWeakness || patient.olderSpeech || patient.olderVision || patient.olderVertigo))
  );
  const severeHeadache = Boolean((is2yTo5y && patient.youngHeadache) || (isGt5y && patient.olderHeadache));
  const vomitRisk = Boolean(patient.vomiting && (isGt2y || patient.vomitCount === 'gte_2' || patient.vomitProjectile));
  if (patient.seizurePostTrauma || focalNeuro || vomitRisk || severeHeadache) {
    const p4 = [];
    if (patient.seizurePostTrauma) p4.push('ชักเกร็งหลังศีรษะกระแทก');
    if (focalNeuro) p4.push('มีอาการทางระบบประสาทเฉพาะที่ / หน้าเบี้ยว / ตาลอย / อ่อนแรง / เดินเซ');
    if (vomitRisk) p4.push(patient.vomitProjectile ? 'อาเจียนพุ่งรุนแรง' : (patient.vomitCount === 'gte_2' ? 'อาเจียนตั้งแต่ 2 ครั้งขึ้นไป' : 'อาเจียนหลังศีรษะกระแทก'));
    if (severeHeadache) p4.push('ปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
    flags.push({
      key: 'phi_rf_neuro_seizure_vomit_headache',
      textTh: `อาการทางระบบประสาท ชัก อาเจียน หรือปวดศีรษะรุนแรง: ${p4.join(', ')}`,
      risk: 'เสี่ยง Acute ICH / Elevated ICP ต้องประเมิน Neuro Sign ต่อเนื่องและพิจารณา CT Brain ตามเกณฑ์ PECARN',
      triageLevel: (patient.seizurePostTrauma || focalNeuro || patient.vomitProjectile) ? 1 : 2
    });
  }

  // 5. Severe Mechanism (> 2y Fall >= 1.5m / Traffic), LOC (> 2y), Amnesia, or C-Spine Signs
  const highFallGt2y = isGt2y && mechs.includes('fall_height') && (patient.fallHeight === '15_to_3m' || patient.fallHeight === 'gt_3m');
  const trafficMech = mechs.includes('traffic_isolated');
  const locGt2y = isGt2y && (patient.locDuration === 'lt_5m' || patient.locDuration === 'gte_5m');
  const amnesiaRisk = isGt2y && (patient.amnesia === 'retrograde' || patient.amnesia === 'anterograde' || patient.amnesia === 'repetitive_confused');
  const cSpineRisk = Boolean((isLte2y && patient.neckStiffYoung) || (isGt2y && (patient.neckPainOlder || patient.limbRadiculopathy)));
  if (highFallGt2y || trafficMech || locGt2y || amnesiaRisk || cSpineRisk) {
    const p5 = [];
    if (highFallGt2y) p5.push(`ตกจากที่สูง ≥ 1.5 เมตร (${PHI_LABELS.fallHeightOlder[patient.fallHeight] || ''})`);
    if (trafficMech) p5.push(`อุบัติเหตุจราจร / จักรยาน${patient.helmetStatus === 'not_worn' ? ' (ไม่สวมหมวกกันน็อก)' : ''}`);
    if (locGt2y) p5.push(PHI_LABELS.locOlder[patient.locDuration] || 'หมดสติ');
    if (amnesiaRisk) p5.push(PHI_LABELS.amnesia[patient.amnesia] || 'ความจำผิดปกติ');
    if (cSpineRisk) p5.push(isLte2y ? 'คอแข็งเกร็ง/ไม่ยอมหันคอ/ร้องเจ็บเมื่อจับคอ' : 'ปวดต้นคอ/กดเจ็บกระดูกคอ/ชาปวดร้าวลงแขนขา');
    flags.push({
      key: 'phi_rf_severe_mechanism_loc_amnesia_cspine',
      textTh: `กลไกบาดเจ็บรุนแรง หมดสติ ความจำผิดปกติ หรือสงสัยบาดเจ็บกระดูกคอร่วม: ${p5.join(', ')}`,
      risk: 'ต้องเฝ้าระวัง Pediatric C-Spine Precautions และประเมิน CT Brain / Observation ตามเกณฑ์ PECARN',
      triageLevel: (patient.locDuration === 'gte_5m' || cSpineRisk) ? 1 : 2
    });
  }

  // 6. Coagulopathy / VP Shunt / Anticoagulant-Antiplatelet / Active Scalp Bleeding
  if (patient.riskCoag || patient.riskBrainSurg || patient.riskAnticoag || patient.riskAntiplatelet || wounds.includes('active_bleeding')) {
    const p6 = [];
    if (patient.riskCoag) p6.push(`โรคเลือดหยุดยาก/เกล็ดเลือดต่ำ/ฮีโมฟีเลีย${patient.coagText ? ` (${patient.coagText})` : ''}`);
    if (patient.riskBrainSurg) p6.push(`เคยผ่าตัดสมอง/VP Shunt${patient.brainSurgText ? ` (${patient.brainSurgText})` : ''}`);
    if (patient.riskAnticoag) p6.push(`ใช้ยาต้านการแข็งตัวของเลือด${patient.anticoagText ? ` (${patient.anticoagText})` : ''}`);
    if (patient.riskAntiplatelet) p6.push(`ใช้ยาต้านเกล็ดเลือด${patient.antiplateletText ? ` (${patient.antiplateletText})` : ''}`);
    if (wounds.includes('active_bleeding')) p6.push('แผลหนังศีรษะเลือดยังไหลไม่หยุด');
    flags.push({
      key: 'phi_rf_coagulopathy_vp_shunt_bleed',
      textTh: `ภาวะเสี่ยงเลือดออกในสมองหรือเสียเลือดรุนแรงจากหนังศีรษะ: ${p6.join(', ')}`,
      risk: 'เด็กเล็กเสียเลือดจากหนังศีรษะจนช็อกได้เร็ว และกลุ่มโรคเลือด/VP Shunt เสี่ยง ICH สูงมาก ต้องห้ามเลือดและปรึกษาแพทย์/ส่ง CT Brain ทันที',
      triageLevel: (patient.riskCoag || patient.riskBrainSurg || wounds.includes('active_bleeding')) ? 1 : 2
    });
  }

  // 7. Suspected Non-Accidental Trauma (NAT / Shaken Baby / TEN-4 Bruises) OR Syncope/Seizure Prodrome
  const natRisk = Boolean(mechs.includes('assault_shaken') || patient.riskShakenRepeat || (isLte2y && patient.ten4Bruise));
  const syncopeTrigger = Boolean(mechs.includes('fall_after_syncope_seizure') || (isGt2y && patient.prodrome === 'present'));
  if (natRisk || syncopeTrigger) {
    const p7 = [];
    if (natRisk) p7.push('ประวัติถูกทำร้าย/ถูกเขย่าตัว/บาดเจ็บซ้ำ หรือมีรอยฟกช้ำบริเวณใบหู ลำคอ หรือลำตัว');
    if (syncopeTrigger) p7.push(`มีอาการนำ/วูบ/ชักก่อนเกิดเหตุ${patient.prodromeText ? ` (${patient.prodromeText})` : ''}`);
    flags.push({
      key: 'phi_rf_suspected_nat_or_syncope_trigger',
      textTh: `ต้องคัดกรองภาวะบาดเจ็บไม่บังเอิญ (NAT) หรือเหตุทางอายุรกรรมนำก่อนเกิดเหตุ: ${p7.join(', ')}`,
      risk: 'กรณีสงสัย Abusive Head Trauma ต้องประเมิน Skeletal Survey / Fundus Exam / ทีม OSCC และกรณีมีอาการวูบนำต้องตรวจ EKG / DTX ร่วมด้วย',
      triageLevel: natRisk ? 1 : 2
    });
  }

  // 8. Adolescent Intoxication / Sedative Substance OR Female >= 10y Pregnancy
  const isFem = isPhiFemaleTitle(patient.gender === 'หญิง');
  const pregRisk = isGte10y && isFem && (patient.pregnancyStatus === 'confirmed_pregnant' || patient.pregnancyStatus === 'suspected_or_missed');
  const intoxRisk = isGte10y && (patient.riskAlcohol || patient.riskSedativeSubstance);
  if (intoxRisk || pregRisk) {
    const p8 = [];
    if (isGte10y && patient.riskAlcohol) p8.push('ดื่มสุรา / แอลกอฮอล์ก่อนเกิดเหตุ');
    if (isGte10y && patient.riskSedativeSubstance) p8.push(`ใช้ยา / สาร / สิ่งเสพติดที่อาจทำให้ง่วงซึม${patient.sedativeText ? ` (${patient.sedativeText})` : ''}`);
    if (pregRisk) p8.push(PHI_LABELS.pregnancyStatus[patient.pregnancyStatus]);
    flags.push({
      key: 'phi_rf_adolescent_intox_or_pregnancy',
      textTh: `ปัจจัยเฝ้าระวังพิเศษในวัยรุ่น ≥ 10 ปี: ${p8.join(', ')}`,
      risk: 'แอลกอฮอล์/สารเสพติดบดบังอาการทางสมอง ส่วนผู้ป่วยหญิงตั้งครรภ์ต้องประเมินความปลอดภัยและบังรังสีหากจำเป็นต้องส่ง CT',
      triageLevel: intoxRisk ? 2 : 3
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP13 / C-AP14 / C-AP15 / C-AP19 / C-AP20 / C-AP21) ---
function updatePediatricHeadInjuryOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricHeadInjuryRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = phiConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte2y, is2yTo5y, isGt2y, isGt5y, isGte10y } = getPhiAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PHI_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PHI_LABELS.ageStage[subStage] || 'เด็กอายุ < 15 ปี') : 'เด็กอายุ < 15 ปี';

  const unitTh = PHI_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';
  const eventTimeStr = patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || 'ไม่ได้ระบุ');

  const hDict = isLte2y ? PHI_LABELS.fallHeightYoung : PHI_LABELS.fallHeightOlder;
  const mechList = (Array.isArray(patient.mechanisms) ? patient.mechanisms : []).map(mKey => {
    const label = PHI_LABELS.mechanism[mKey] || mKey;
    if (mKey === 'fall_height') {
      const hLbl = patient.fallHeight ? (hDict[patient.fallHeight] || patient.fallHeight) : '';
      const hDet = patient.mechHeightText ? patient.mechHeightText.trim() : '';
      return `${label}${hLbl || hDet ? ` (${[hLbl, hDet].filter(Boolean).join(', ')})` : ''}`;
    }
    const detailMap = {
      dropped_caregiver: patient.mechDroppedText,
      blunt_object: patient.mechBluntText,
      sports_play: patient.mechSportsText,
      fall_after_syncope_seizure: patient.mechSyncopeText,
      traffic_isolated: patient.mechTrafficText,
      assault_shaken: patient.mechAssaultText
    };
    const det = detailMap[mKey];
    return det ? `${label} (${det})` : label;
  });
  if (patient.mechOtherText) mechList.push(patient.mechOtherText);
  const mechStr = mechList.length > 0 ? mechList.join(', ') : 'ไม่ได้ระบุ';

  const isTraffic = Array.isArray(patient.mechanisms) && patient.mechanisms.includes('traffic_isolated');
  const helmetLine = isTraffic
    ? `\n• อุปกรณ์ป้องกันศีรษะ: ${PHI_LABELS.helmetStatus[patient.helmetStatus] || 'ไม่ได้ระบุ'}`
    : '';

  const prodLabel = PHI_LABELS.prodrome[patient.prodrome] || 'ไม่ได้ระบุ';
  const prodLine = isGt2y
    ? `\n• อาการนำก่อนเกิดเหตุ: ${(patient.prodrome === 'present' && patient.prodromeText) ? `${prodLabel} (${patient.prodromeText})` : prodLabel}`
    : '';

  const locDict = isLte2y ? PHI_LABELS.locYoung : PHI_LABELS.locOlder;
  const locStr = locDict[patient.locDuration] || 'ไม่ได้ระบุ';
  const amnesiaStr = isGt2y ? (PHI_LABELS.amnesia[patient.amnesia] || 'ไม่ได้ระบุ') : '';
  const alertDict = isLte2y ? PHI_LABELS.alertnessYoung : PHI_LABELS.alertnessOlder;
  const alertStr = alertDict[patient.alertness] || 'ไม่ได้ระบุ';

  // 2.1 Location / Side / Wound serialization (C-AP15)
  const locList = (Array.isArray(patient.locations) ? patient.locations : []).map(l => PHI_LABELS.location[l] || l);
  if (patient.locOtherText) locList.push(patient.locOtherText);
  const sideList = (Array.isArray(patient.sides) ? patient.sides : []).map(s => PHI_LABELS.side[s] || s);
  const woundList = (Array.isArray(patient.woundTypes) ? patient.woundTypes : []).map(w => PHI_LABELS.woundType[w] || w);
  const locStrFull = locList.length > 0 ? locList.join(', ') : 'ไม่ได้ระบุ';
  const sideStrFull = sideList.length > 0 ? sideList.join(', ') : 'ไม่ได้ระบุ';
  let woundStrFull = 'ไม่ได้ระบุ';
  if (patient.woundNone) woundStrFull = 'ไม่มีแผลภายนอก';
  else if (woundList.length > 0) woundStrFull = `${woundList.join(', ')}${patient.woundDetailText ? ` (${patient.woundDetailText})` : ''}`;

  const painLine = isGt5y
    ? `\n• ระดับความปวดศีรษะ (> 5 ปี): ${(patient.painScore !== null && patient.painScore !== undefined && !isNaN(patient.painScore)) ? `${patient.painScore}/10` : 'ไม่ได้ระบุ'}`
    : '';

  const positives = [];
  const negatives = [];

  // 2.2 Neuro / Brain Symptoms
  const anyNeuro = Boolean(
    patient.vomiting || patient.seizurePostTrauma ||
    (isLte2y && (patient.fontanelleBulge || patient.highPitchedCry || patient.poorFeed || patient.infantFocal)) ||
    (is2yTo5y && (patient.youngHeadache || patient.nausea || patient.youngFocal || patient.youngConfuse)) ||
    (isGt5y && (patient.olderHeadache || patient.nausea || patient.olderWeakness || patient.olderSpeech || patient.olderVision || patient.olderVertigo)) ||
    patient.phiNeuroNone
  );
  if (anyNeuro) {
    if (patient.vomiting) {
      const vBits = [];
      if (patient.vomitCount) vBits.push(PHI_LABELS.vomitCount[patient.vomitCount] || patient.vomitCount);
      if (patient.vomitProjectile) vBits.push('อาเจียนพุ่งรุนแรง');
      positives.push(`อาเจียน${vBits.length ? ` (${vBits.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีอาเจียน');
    if (patient.seizurePostTrauma) positives.push('ชักเกร็งหลังกระแทก');
    else negatives.push('ไม่มีชักเกร็งหลังกระแทก');

    if (isLte2y) {
      if (patient.fontanelleBulge) positives.push('กระหม่อมหน้าโป่งตึง');
      else negatives.push('ไม่มีกระหม่อมหน้าโป่งตึง');
      if (patient.highPitchedCry) positives.push('ร้องไห้เสียงแหลม / ปลอบไม่หยุด');
      if (patient.poorFeed) positives.push('ไม่ยอมดูดนม / กินนมได้น้อยลงมาก');
      else negatives.push('ไม่มีปัญหาไม่ยอมดูดนม');
      if (patient.infantFocal) positives.push('ขยับแขนขาข้างเดียวน้อยลง / หน้าเบี้ยว / ตาลอย');
      else negatives.push('ไม่มีแขนขาอ่อนแรงหรือหน้าเบี้ยว');
    } else if (is2yTo5y) {
      if (patient.youngHeadache) positives.push('จับศีรษะหรือบอกปวดหัวมาก / ร้องกวนผิดปกติ');
      else negatives.push('ไม่จับศีรษะหรือบอกปวดหัวรุนแรง');
      if (patient.nausea) positives.push('คลื่นไส้');
      if (patient.youngFocal) positives.push('แขนขาอ่อนแรง / หน้าเบี้ยว / เดินเซพูดไม่ชัด');
      else negatives.push('ไม่มีแขนขาอ่อนแรงหรือเดินเซ');
      if (patient.youngConfuse) positives.push('ซึมสับสน / ไม่ตอบสนองผู้ปกครอง');
    } else {
      if (patient.olderHeadache) positives.push('ปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
      else negatives.push('ไม่มีปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
      if (patient.nausea) positives.push('คลื่นไส้');
      if (patient.olderWeakness) positives.push('แขนขาอ่อนแรงหรือชาข้างเดียว');
      else negatives.push('ไม่มีแขนขาอ่อนแรงหรือชาครึ่งซีก');
      if (patient.olderSpeech) positives.push('พูดไม่ชัด / ลิ้นแข็ง / พูดสับสน');
      if (patient.olderVision) positives.push('ตามัว / มองเห็นภาพซ้อน');
      if (patient.olderVertigo) positives.push('เวียนศีรษะ / เดินเซทรงตัวไม่ได้');
    }
  }

  // 2.3 Basilar Skull & C-Spine & TEN-4
  const anyBasilar = Boolean(
    patient.earFluid || patient.noseFluid || patient.raccoonEyes || patient.battleSign ||
    (isLte2y && (patient.neckStiffYoung || patient.ten4Bruise)) ||
    (isGt2y && (patient.neckPainOlder || patient.limbRadiculopathy)) ||
    patient.phiBasilarNone
  );
  if (anyBasilar) {
    if (patient.earFluid) positives.push('เลือดหรือน้ำใสไหลออกจากหู');
    else negatives.push('ไม่มีเลือดหรือน้ำใสออกจากหู');
    if (patient.noseFluid) positives.push('เลือดหรือน้ำใสไหลออกจากจมูก');
    else negatives.push('ไม่มีเลือดหรือน้ำใสออกจากจมูก');
    if (patient.raccoonEyes) positives.push('รอยช้ำรอบดวงตาทั้งสองข้าง');
    else negatives.push('ไม่มีรอยช้ำรอบดวงตาสองข้าง');
    if (patient.battleSign) positives.push('รอยช้ำหลังใบหู');
    else negatives.push('ไม่มีรอยช้ำหลังใบหู');
    if (isLte2y) {
      if (patient.neckStiffYoung) positives.push('คอแข็งเกร็ง / ไม่ยอมหันคอ / ร้องเจ็บเมื่อจับคอ');
      else negatives.push('ไม่มีคอแข็งเกร็งหรือไม่ยอมหันคอ');
      if (patient.ten4Bruise) positives.push('มีรอยฟกช้ำบริเวณใบหู ลำคอ หรือลำตัวร่วมด้วย');
    } else {
      if (patient.neckPainOlder) positives.push('ปวดต้นคอ / กดเจ็บกระดูกคอ');
      else negatives.push('ไม่มีปวดต้นคอหรือกดเจ็บกระดูกคอ');
      if (patient.limbRadiculopathy) positives.push('ชาหรือปวดร้าวลงแขนขา');
    }
  }

  // 3.1 Coagulopathy / VP Shunt / Antithrombotics / Shaken / Adolescent Intox
  const anyRisk = Boolean(
    patient.riskCoag || patient.riskBrainSurg || patient.riskAnticoag || patient.riskAntiplatelet ||
    patient.riskShakenRepeat || (isGte10y && (patient.riskAlcohol || patient.riskSedativeSubstance)) ||
    patient.phiRiskNone
  );
  if (anyRisk) {
    if (patient.riskCoag) positives.push(`โรคเลือดหยุดยาก / เกล็ดเลือดต่ำ / ฮีโมฟีเลีย${patient.coagText ? ` (${patient.coagText})` : ''}`);
    if (patient.riskBrainSurg) positives.push(`เคยผ่าตัดสมอง / ใส่สายระบายน้ำในสมอง (VP Shunt)${patient.brainSurgText ? ` (${patient.brainSurgText})` : ''}`);
    if (patient.riskAnticoag) positives.push(`ใช้ยาต้านการแข็งตัวของเลือด${patient.anticoagText ? ` (${patient.anticoagText})` : ''}`);
    if (patient.riskAntiplatelet) positives.push(`ใช้ยาต้านเกล็ดเลือด${patient.antiplateletText ? ` (${patient.antiplateletText})` : ''}`);
    if (patient.riskShakenRepeat) positives.push(`มีประวัติถูกเขย่าตัวหรือบาดเจ็บศีรษะซ้ำมาก่อน${patient.shakenRepeatText ? ` (${patient.shakenRepeatText})` : ''}`);
    if (isGte10y && patient.riskAlcohol) positives.push('ดื่มสุรา / แอลกอฮอล์ก่อนเกิดเหตุ');
    if (isGte10y && patient.riskSedativeSubstance) positives.push(`ใช้ยา / สาร / สิ่งเสพติดที่อาจทำให้ง่วงซึม${patient.sedativeText ? ` (${patient.sedativeText})` : ''}`);
    if (patient.phiRiskNone && !patient.riskCoag && !patient.riskBrainSurg && !patient.riskAnticoag && !patient.riskAntiplatelet && !patient.riskShakenRepeat && !(isGte10y && (patient.riskAlcohol || patient.riskSedativeSubstance))) {
      negatives.push('ปฏิเสธโรคเลือดออกง่าย ประวัติผ่าตัดสมอง/VP Shunt ยาละลายลิ่มเลือด และประวัติถูกเขย่าตัวหรือบาดเจ็บศีรษะซ้ำ');
    }
  }

  // 3.2 Tetanus (when open wound selected)
  const hasOpenWound = Array.isArray(patient.woundTypes) && patient.woundTypes.some(w => PHI_OPEN_WOUND_VALUES.includes(w));
  const tetLine = hasOpenWound ? `\n• ประวัติวัคซีนบาดทะยัก: ${PHI_LABELS.tetanusHx[patient.tetanusHx] || 'ไม่ได้ระบุ'}` : '';

  // 3.3 NPO
  const npoTimeStr = patient.npoTimeUnknown ? 'จำเวลาไม่ได้' : (patient.npoTime || 'ไม่ได้ระบุ');
  const npoDurStr = PHI_LABELS.npoDuration[patient.npoDuration] || 'ไม่ได้ระบุ';

  // 3.4 Female (only female & >= 10y, C-AP13 & C-AP19)
  const isFem = isPhiFemaleTitle(patient.gender === 'หญิง');
  let femaleLine = '';
  if (isFem && isGte10y) {
    const fBits = [];
    if (patient.pregnancyStatus) fBits.push(PHI_LABELS.pregnancyStatus[patient.pregnancyStatus] || 'ไม่แน่ใจสถานะการตั้งครรภ์');
    if (patient.lmpUnknown) fBits.push('LMP: จำไม่ได้ / ยังไม่มีประจำเดือน');
    else if (patient.lmpDate) fBits.push(`LMP: ${patient.lmpDate}`);
    femaleLine = `\n• ประวัติสตรี (≥ 10 ปี): ${fBits.length > 0 ? fBits.join(' | ') : 'ไม่ได้ระบุ'}`;
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ป่วย/ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PHI_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เกิดเหตุเมื่อ ${durationText} (เวลาเกิดเหตุ: ${eventTimeStr})

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน (PECARN): ${stageLabel}
• กลไกและเหตุการณ์: ${mechStr}${helmetLine}${prodLine}
• การหมดสติ (LOC): ${locStr}${isGt2y ? ` | ความทรงจำเหตุการณ์: ${amnesiaStr}` : ''} | ความรู้สึกตัว/พฤติกรรมขณะนี้: ${alertStr}
• ตำแหน่งบาดเจ็บ: ${locStrFull} | ด้าน: ${sideStrFull} | ลักษณะบาดแผล: ${woundStrFull}${painLine}${tetLine}
• งดนม น้ำ และอาหารล่าสุด (NPO): ${npoTimeStr} (ระยะเวลางด: ${npoDurStr})${femaleLine}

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
  : '✓ ไม่พบสัญญาณเตือนวิกฤตเฉพาะหน้า (PECARN Low-Risk)'}
• ESI Triage Level: ESI ${patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4)}

[Doctor's Clinical Addendum & Exam]
• ประวัติเพิ่มเติม/แก้ไขโดยแพทย์: ${docNotes.additional_hpi || '-'}
• สัญญาณชีพและการตรวจร่างกาย: ${docNotes.physical_exam || '-'}
• การวินิจฉัยเบื้องต้น (Impression): ${docNotes.preliminary_dx || '-'}
• แผนการรักษา (Plan/Orders): ${docNotes.plan || '-'}`;

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการบาดเจ็บศีรษะเพียงตำแหน่งเดียว เกิดเหตุเมื่อ ${durationText} (เวลา ${eventTimeStr}) กลไก: ${mechStr} การหมดสติ: ${locStr}${isGt2y ? ` ความจำ: ${amnesiaStr}` : ''} ความรู้สึกตัว/พฤติกรรม: ${alertStr} ตำแหน่ง: ${locStrFull} ด้าน: ${sideStrFull} ลักษณะบาดแผล: ${woundStrFull} NPO ล่าสุด: ${npoTimeStr} (${npoDurStr})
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
      chief_complaint: 'pediatric_head_injury',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_head_injury_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      event_time: patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || null),
      mechanisms: patient.mechanisms || [],
      fall_height: patient.fallHeight || null,
      helmet_status: isTraffic ? (patient.helmetStatus || null) : null,
      prodrome: isGt2y ? (patient.prodrome || null) : null,
      loc_duration: patient.locDuration || null,
      amnesia: isGt2y ? (patient.amnesia || null) : null,
      alertness: patient.alertness || null,
      locations: patient.locations || [],
      sides: patient.sides || [],
      wound_types: patient.woundTypes || [],
      wound_none: Boolean(patient.woundNone),
      pain_score: isGt5y ? (patient.painScore ?? null) : null,
      tetanus_history: hasOpenWound ? (patient.tetanusHx || null) : null,
      npo_time: patient.npoTimeUnknown ? 'จำเวลาไม่ได้' : (patient.npoTime || null),
      npo_duration: patient.npoDuration || null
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

// --- 3-Card Pediatric Head Injury Form HTML (Uniform Typography + Zero Default Bias) ---
const PHI_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-sky-100 text-sky-700 p-2 rounded-xl"><i data-lucide="baby" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ข้อมูลเหตุการณ์ กลไกการบาดเจ็บ การหมดสติ และระดับความรู้สึกตัว</h2>
      <p class="text-xs text-slate-500">เวลาที่เกิดเหตุ ลักษณะเหตุการณ์ตามช่วงวัย การหมดสติ และพฤติกรรมขณะนี้</p>
    </div>
  </div>

  <div id="phiAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="phiAgeStageBadgeText">ชุดคำถาม: เด็กโต / วัยรุ่น (&gt; 2 – 15 ปี)</span>
  </div>

  <div class="space-y-5">
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์บาดเจ็บศีรษะเกิดขึ้นมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="phiDurationVal" min="1" max="1000" placeholder="เช่น 2" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="phiDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
            <option value="minutes">นาที</option>
            <option value="hours" selected>ชั่วโมง</option>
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
          <input type="text" id="phiEventTime" data-universal-time="true" placeholder="เช่น 14:30" oninput="if(this.value.trim()){var c=document.getElementById('phiTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
        </div>
        <div>
          ${renderPhiOpt({ id: 'phiTimeUnknown', onchange: "handlePhiTimeUnknown('phiTimeUnknown','phiEventTime')", title: phiWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>
    </div>

    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 กลไกและสถานที่ขณะเกิดเหตุ (เลือกได้มากกว่า 1 ข้อ):</label>
      ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'phiMechanisms', value: 'fall_same_level', onchange: 'handlePhiMechanismChange()', title: phiWrap('หกล้มศีรษะ', 'กระแทกพื้น'), desc: 'ล้มระดับเดียวกัน' },
        { name: 'phiMechanisms', value: 'fall_height', onchange: 'handlePhiMechanismChange()', title: phiWrap('ตกจากที่สูง /', 'ตกเตียง / ตกบันได') },
        { wrapId: 'phi_card_mech_dropped', hidden: true, name: 'phiMechanisms', value: 'dropped_caregiver', onchange: 'handlePhiMechanismChange()', title: phiWrap('หลุดจากอ้อมแขน', 'ผู้ดูแล /', 'รถเข็นเด็ก') },
        { name: 'phiMechanisms', value: 'blunt_object', onchange: 'handlePhiMechanismChange()', title: phiWrap('วัตถุแข็งกระแทก /', 'ชนของแข็ง'), desc: 'เช่น ขอบโต๊ะ ประตู ของตกใส่' },
        { wrapId: 'phi_card_mech_sports', name: 'phiMechanisms', value: 'sports_play', onchange: 'handlePhiMechanismChange()', title: phiWrap('อุบัติเหตุกีฬา /', 'วิ่งเล่น /', 'เครื่องเล่น') },
        { name: 'phiMechanisms', value: 'fall_after_syncope_seizure', onchange: 'handlePhiMechanismChange()', title: phiWrap('ล้มกระแทกหลังวูบ /', 'ชักมาก่อน') },
        { name: 'phiMechanisms', value: 'traffic_isolated', onchange: 'handlePhiMechanismChange()', title: phiWrap('อุบัติเหตุจราจร /', 'จักรยาน', '(เจ็บเฉพาะศีรษะ)') },
        { name: 'phiMechanisms', value: 'assault_shaken', onchange: 'handlePhiMechanismChange()', title: phiWrap('ถูกทำร้าย /', 'ถูกเขย่าตัว', '(เจ็บเฉพาะศีรษะ)') },
        { id: 'phi_mech_other_chk', onchange: "handlePhiSimpleOtherToggle('phi_mech_other_chk','phiMechOtherWrap','phi_mech_other_text')", title: phiWrap('อื่นๆ', '(ระบุสถานที่', 'หรือเหตุการณ์)') }
      ])}

      <div id="phiMechHeightWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
        <span class="block text-xs sm:text-sm font-bold text-slate-800">ระดับความสูงโดยประมาณ (ตกจากที่สูง / ตกเตียง / ตกบันได):</span>
        <div id="phiHeightYoungGrid" class="hidden">
          ${renderPhiGrid('grid-cols-1 sm:grid-cols-2', [
            { kind: 'radio', name: 'phiFallHeightYoung', value: 'lt_09m', title: phiWrap('ต่ำกว่า 0.9 เมตร', '(โซฟาเตี้ย / ฟูก)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightYoung', value: '09_to_15m', title: phiWrap('0.9 – 1.5 เมตร', '(เตียงผู้ใหญ่ /', 'โต๊ะ / เก้าอี้สูง)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightYoung', value: 'gt_15m', title: phiWrap('สูงกว่า 1.5 เมตร', '(ตกบันได /', 'รถหัดเดิน)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightYoung', value: 'unsure', title: phiWrap('ไม่แน่ใจ'), compact: true, bgWhite: true }
          ])}
        </div>
        <div id="phiHeightOlderGrid">
          ${renderPhiGrid('grid-cols-1 sm:grid-cols-2', [
            { kind: 'radio', name: 'phiFallHeightOlder', value: 'lt_15m', title: phiWrap('ต่ำกว่า 1.5 เมตร', '(< 5 ขั้นบันได)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightOlder', value: '15_to_3m', title: phiWrap('1.5 – 3 เมตร', '(ตกบันได ≥ 5 ขั้น)'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightOlder', value: 'gt_3m', title: phiWrap('สูงกว่า 3 เมตร'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'phiFallHeightOlder', value: 'unsure', title: phiWrap('ไม่แน่ใจ'), compact: true, bgWhite: true }
          ])}
        </div>
        <input type="text" id="phi_mech_height_text" placeholder="ระบุลักษณะเหตุการณ์เพิ่มเติม เช่น ตกเตียงผู้ใหญ่ศีรษะกระแทกพื้นกระเบื้อง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>

      <div id="phiMechDroppedWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (หลุดจากอ้อมแขนผู้ดูแล / รถเข็นเด็ก):</label>
        <input type="text" id="phi_mech_dropped_text" placeholder="เช่น หลุดจากอ้อมแขนขณะอุ้มหรือรถเข็นคว่ำ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiMechBluntWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (วัตถุแข็งกระแทก / ชนของแข็ง):</label>
        <input type="text" id="phi_mech_blunt_text" placeholder="เช่น เดินชนขอบโต๊ะ ของแข็งตกใส่ศีรษะ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiMechSportsWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (อุบัติเหตุกีฬา / วิ่งเล่น / เครื่องเล่น):</label>
        <input type="text" id="phi_mech_sports_text" placeholder="เช่น วิ่งชนเพื่อน ตกชิงช้า ล้มขณะเล่นสเกต..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiMechSyncopeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (ล้มกระแทกหลังวูบ / ชักมาก่อน):</label>
        <input type="text" id="phi_mech_syncope_text" placeholder="เช่น ยืนเข้าแถวแล้วหน้ามืดวูบล้มกระแทกพื้น..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiMechTrafficWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (อุบัติเหตุจราจร / จักรยาน):</label>
        <input type="text" id="phi_mech_traffic_text" placeholder="เช่น ขี่จักรยานล้มเองศีรษะกระแทกพื้นถนน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiHelmetWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700">การสวมอุปกรณ์ป้องกันศีรษะขณะเกิดอุบัติเหตุจราจร / จักรยาน:</span>
        ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'phiHelmetStatus', value: 'worn', title: phiWrap('สวมหมวกกันน็อก /', 'หมวกนิรภัย'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'phiHelmetStatus', value: 'not_worn', title: phiWrap('ไม่ได้สวม'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'phiHelmetStatus', value: 'not_applicable', title: phiWrap('ไม่เกี่ยวข้อง'), compact: true, bgWhite: true }
        ])}
      </div>
      <div id="phiMechAssaultWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (ถูกทำร้ายร่างกาย / ถูกเขย่าตัว):</label>
        <input type="text" id="phi_mech_assault_text" placeholder="ระบุลักษณะการกระทบกระเทือน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="phiMechOtherWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <input type="text" id="phi_mech_other_text" placeholder="ระบุสถานที่หรือเหตุการณ์ขณะศีรษะกระแทก..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div id="phiProdromeSection" class="space-y-2.5">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 อาการผิดปกตินำก่อนเกิดเหตุ:</label>
      ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'phiProdrome', value: 'none', onchange: 'handlePhiProdromeChange()', title: phiWrap('ไม่มีอาการนำ', 'ก่อนเกิดเหตุ') },
        { kind: 'radio', name: 'phiProdrome', value: 'present', onchange: 'handlePhiProdromeChange()', title: phiWrap('มีอาการนำ', 'ก่อนเกิดเหตุ', '(หน้ามืด ใจสั่น', 'อ่อนแรง ชัก)') },
        { kind: 'radio', name: 'phiProdrome', value: 'unknown_unable', onchange: 'handlePhiProdromeChange()', title: phiWrap('ไม่ทราบ / เด็กยัง', 'ไม่สามารถบอกได้') }
      ])}
      <div id="phiProdromeDetailWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุอาการผิดปกติก่อนเกิดเหตุ:</label>
        <input type="text" id="phi_prodrome_text" placeholder="เช่น หน้ามืดตาลาย ใจสั่น อ่อนแรง หรือชักเกร็งก่อนล้ม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="space-y-4">
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 การหมดสติหลังศีรษะกระแทก:</span>
        <div id="phiLocYoungWrap" class="hidden">
          ${renderPhiGrid('grid-cols-2 sm:grid-cols-4', [
            { kind: 'radio', name: 'phiLocYoung', value: 'none', title: phiWrap('ไม่หมดสติเลย') },
            { kind: 'radio', name: 'phiLocYoung', value: 'lt_5s', title: phiWrap('หมดสติชั่วครู่', '(< 5 วินาที)') },
            { kind: 'radio', name: 'phiLocYoung', value: 'gte_5s', title: phiWrap('หมดสติ', '(≥ 5 วินาที)') },
            { kind: 'radio', name: 'phiLocYoung', value: 'unsure', title: phiWrap('ไม่แน่ใจ /', 'ไม่มีคนเห็น') }
          ])}
        </div>
        <div id="phiLocOlderWrap">
          ${renderPhiGrid('grid-cols-2 sm:grid-cols-4', [
            { kind: 'radio', name: 'phiLocOlder', value: 'none', title: phiWrap('ไม่หมดสติเลย') },
            { kind: 'radio', name: 'phiLocOlder', value: 'lt_5m', title: phiWrap('หมดสติชั่วครู่', '(< 5 นาที)') },
            { kind: 'radio', name: 'phiLocOlder', value: 'gte_5m', title: phiWrap('หมดสตินาน', '(≥ 5 นาที)') },
            { kind: 'radio', name: 'phiLocOlder', value: 'unsure', title: phiWrap('ไม่แน่ใจ /', 'ไม่มีคนเห็น') }
          ])}
        </div>
      </div>

      <div id="phiAmnesiaSection">
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ความทรงจำเกี่ยวกับเหตุการณ์:</span>
        ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'phiAmnesia', value: 'complete', title: phiWrap('จำเหตุการณ์', 'ได้ครบถ้วน') },
          { kind: 'radio', name: 'phiAmnesia', value: 'retrograde', title: phiWrap('จำช่วงก่อน', 'เกิดเหตุไม่ได้') },
          { kind: 'radio', name: 'phiAmnesia', value: 'anterograde', title: phiWrap('จำขณะหรือหลัง', 'กระแทกไม่ได้') },
          { kind: 'radio', name: 'phiAmnesia', value: 'repetitive_confused', title: phiWrap('ถามซ้ำๆ /', 'สับสนจำไม่ได้') },
          { kind: 'radio', name: 'phiAmnesia', value: 'unknown_unable', title: phiWrap('ไม่ทราบ / เด็กยัง', 'ไม่สามารถบอกได้') }
        ])}
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ระดับความรู้สึกตัวและพฤติกรรมในขณะนี้:</span>
        <div id="phiAlertYoungWrap" class="hidden">
          ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'phiAlertYoung', value: 'normal', title: phiWrap('ร่าเริง เล่น ยิ้ม', 'ตอบสนองปกติ', 'เหมือนเดิม') },
            { kind: 'radio', name: 'phiAlertYoung', value: 'acting_abnormal', title: phiWrap('พฤติกรรมเปลี่ยน', 'จากเดิม (ซึม งอแง', 'ไม่ค่อยเล่น)') },
            { kind: 'radio', name: 'phiAlertYoung', value: 'drowsy_unresponsive', title: phiWrap('ซึมมาก ปลุกตื่นยาก', '/ ไม่ตอบสนอง') }
          ])}
        </div>
        <div id="phiAlertOlderWrap">
          ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'phiAlertOlder', value: 'normal', title: phiWrap('รู้สึกตัวดี', 'พูดคุยโต้ตอบปกติ') },
            { kind: 'radio', name: 'phiAlertOlder', value: 'acting_abnormal', title: phiWrap('มึนงง สับสน /', 'พฤติกรรมเปลี่ยน', 'จากเดิม') },
            { kind: 'radio', name: 'phiAlertOlder', value: 'drowsy_unresponsive', title: phiWrap('ซึมลงเรื่อยๆ /', 'ปลุกตื่นยาก') }
          ])}
        </div>
      </div>
    </div>
  </div>
</div>`;

const PHI_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="brain" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. ตำแหน่งบาดแผล อาการทางระบบประสาท-ลำคอ และระดับความปวด</h2>
      <p class="text-xs text-slate-500">ตำแหน่ง ด้าน ลักษณะบาดแผล สัญญาณทางสมองและกะโหลกศีรษะ</p>
    </div>
  </div>

  <!-- 2.1 ตำแหน่ง ด้าน และลักษณะบาดแผลบริเวณศีรษะ (C-AP15 แยกแถวชัดเจน) -->
  <div class="space-y-4 pb-4 border-b border-slate-100">
    <div class="flex items-center space-x-2">
      <i data-lucide="map-pin" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">2.1 ตำแหน่ง ด้าน และลักษณะบาดแผลบริเวณศีรษะ</h3>
    </div>

    <div>
      <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ตำแหน่งที่ได้รับบาดเจ็บ (เลือกได้หลายตำแหน่ง):</span>
      ${renderPhiGrid('grid-cols-2 sm:grid-cols-3', [
        { name: 'phiLocation', value: 'forehead', title: phiWrap('หน้าผาก') },
        { name: 'phiLocation', value: 'temple', title: phiWrap('ขมับ') },
        { name: 'phiLocation', value: 'crown', title: phiWrap('กลางศีรษะ') },
        { name: 'phiLocation', value: 'occiput', title: phiWrap('ท้ายทอย') },
        { name: 'phiLocation', value: 'face_ear_nose_mouth', title: phiWrap('ใบหน้า / หู /', 'จมูก / ปาก') },
        { id: 'phi_loc_other_chk', onchange: "handlePhiSimpleOtherToggle('phi_loc_other_chk','phiLocOtherWrap','phi_loc_other_text')", title: phiWrap('ตำแหน่งอื่นๆ', 'บริเวณศีรษะ') }
      ])}
      <div id="phiLocOtherWrap" class="hidden mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <input type="text" id="phi_loc_other_text" placeholder="ระบุตำแหน่งอื่นๆ บนศีรษะ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="pt-3 border-t border-slate-100">
      <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ด้าน / ข้าง:</span>
      ${renderPhiGrid('grid-cols-2 sm:grid-cols-4', [
        { name: 'phiSide', value: 'left', title: phiWrap('ข้างซ้าย') },
        { name: 'phiSide', value: 'right', title: phiWrap('ข้างขวา') },
        { name: 'phiSide', value: 'midline', title: phiWrap('ตรงกลาง') },
        { name: 'phiSide', value: 'bilateral', title: phiWrap('ทั้งสองข้าง') }
      ])}
    </div>

    <div class="pt-3 border-t border-slate-100 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs sm:text-sm font-semibold text-slate-700">ลักษณะบาดแผลและเลือดออก:</span>
        <label class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer transition">
          <input type="checkbox" id="phi_wound_none" onchange="handlePhiWoundNoneChange()" class="h-3.5 w-3.5 text-medical-600 focus:ring-medical-500 rounded flex-shrink-0">
          <span class="ml-2 text-xs font-semibold text-slate-800 leading-snug">${phiWrap('ไม่มีแผลภายนอก')}</span>
        </label>
      </div>
      ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'phiWoundType', value: 'swelling_bruise', onchange: 'handlePhiWoundItemChange()', title: phiWrap('บวมโน / ฟกช้ำ') },
        { name: 'phiWoundType', value: 'abrasion', onchange: 'handlePhiWoundItemChange()', title: phiWrap('แผลถลอก') },
        { name: 'phiWoundType', value: 'laceration', onchange: 'handlePhiWoundItemChange()', title: phiWrap('แผลฉีกขาด / แผลแตก') },
        { name: 'phiWoundType', value: 'active_bleeding', onchange: 'handlePhiWoundItemChange()', title: phiWrap('เลือดยังไหลไม่หยุด') },
        { name: 'phiWoundType', value: 'depressed_open_fb', onchange: 'handlePhiWoundItemChange()', title: phiWrap('คลำได้รอยยุบ /', 'กะโหลกนิ่มยวบ /', 'สิ่งปักคา') }
      ])}
      <div id="phiWoundDetailWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุรายละเอียดแผล ขนาดก้อนบวม หรือสิ่งปักคา (ถ้ามี):</label>
        <input type="text" id="phi_wound_detail_text" placeholder="เช่น ก้อนบวมโนขนาดเท่าไข่ไก่ที่ขมับซ้าย หรือแผลแตกยาว 2 ซม...." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>

  <!-- 2.2 อาการทางสมองและระบบประสาท -->
  <div class="pb-4 border-b border-slate-100">
    ${renderPhiSysHeader('brain', 'text-rose-600', '2.2 อาการทางสมองและระบบประสาท', {
      id: 'phi_sx_neuro_none',
      label: phiWrap('ไม่มีอาการในหมวดนี้'),
      onchange: "handlePhiGroupNone('phi_sx_neuro_none',['phi_sx_vomiting','phi_sx_seizure','phi_sx_fontanelle','phi_sx_high_cry','phi_sx_poor_feed','phi_sx_infant_focal','phi_sx_young_headache','phi_sx_young_focal','phi_sx_young_confuse','phi_sx_nausea','phi_sx_older_headache','phi_sx_older_weakness','phi_sx_older_speech','phi_sx_older_vision','phi_sx_older_vertigo'],[{wrap:'phiVomitBranch',clearRadios:['phiVomitCount'],clearChecks:['phi_vomit_projectile']}])"
    })}
    ${renderPhiGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'phi_sx_vomiting', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_vomiting','phiVomitBranch',{radios:['phiVomitCount'],checks:['phi_vomit_projectile']})", title: phiWrap('อาเจียน') },
      { id: 'phi_sx_seizure', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_seizure')", title: phiWrap('ชักเกร็งหลังกระแทก') },
      { wrapId: 'phi_card_fontanelle', hidden: true, id: 'phi_sx_fontanelle', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_fontanelle')", title: phiWrap('กระหม่อมหน้าโป่งตึง') },
      { wrapId: 'phi_card_high_cry', hidden: true, id: 'phi_sx_high_cry', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_high_cry')", title: phiWrap('ร้องไห้เสียงแหลม /', 'ปลอบไม่หยุด') },
      { wrapId: 'phi_card_poor_feed', hidden: true, id: 'phi_sx_poor_feed', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_poor_feed')", title: phiWrap('ไม่ยอมดูดนม /', 'กินนมได้น้อยลงมาก') },
      { wrapId: 'phi_card_infant_focal', hidden: true, id: 'phi_sx_infant_focal', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_infant_focal')", title: phiWrap('ขยับแขนขาข้างเดียว', 'น้อยลง / หน้าเบี้ยว', '/ ตาลอย') },
      { wrapId: 'phi_card_young_headache', hidden: true, id: 'phi_sx_young_headache', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_young_headache')", title: phiWrap('จับศีรษะหรือบอก', 'ปวดหัวมาก / ร้องกวน') },
      { wrapId: 'phi_card_young_focal', hidden: true, id: 'phi_sx_young_focal', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_young_focal')", title: phiWrap('แขนขาอ่อนแรง /', 'หน้าเบี้ยว / เดินเซ', 'พูดไม่ชัด') },
      { wrapId: 'phi_card_young_confuse', hidden: true, id: 'phi_sx_young_confuse', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_young_confuse')", title: phiWrap('ซึมสับสน /', 'ไม่ตอบสนองผู้ปกครอง') },
      { wrapId: 'phi_card_nausea', id: 'phi_sx_nausea', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_nausea')", title: phiWrap('คลื่นไส้') },
      { wrapId: 'phi_card_older_headache', id: 'phi_sx_older_headache', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_older_headache')", title: phiWrap('ปวดศีรษะมากหรือ', 'ปวดเพิ่มขึ้นเรื่อยๆ') },
      { wrapId: 'phi_card_older_weakness', id: 'phi_sx_older_weakness', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_older_weakness')", title: phiWrap('แขนขาอ่อนแรง', 'หรือชาข้างเดียว') },
      { wrapId: 'phi_card_older_speech', id: 'phi_sx_older_speech', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_older_speech')", title: phiWrap('พูดไม่ชัด /', 'ลิ้นแข็ง / พูดสับสน') },
      { wrapId: 'phi_card_older_vision', id: 'phi_sx_older_vision', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_older_vision')", title: phiWrap('ตามัว /', 'มองเห็นภาพซ้อน') },
      { wrapId: 'phi_card_older_vertigo', id: 'phi_sx_older_vertigo', onchange: "handlePhiItemToggle('phi_sx_neuro_none','phi_sx_older_vertigo')", title: phiWrap('เวียนศีรษะ /', 'เดินเซทรงตัวไม่ได้') }
    ])}

    <div id="phiVomitBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">รายละเอียดการอาเจียนหลังเกิดเหตุ:</span>
      ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'phiVomitCount', value: 'once', title: phiWrap('อาเจียน 1 ครั้ง'), compact: true, bgWhite: true },
        { kind: 'radio', name: 'phiVomitCount', value: 'gte_2', title: phiWrap('อาเจียนตั้งแต่', '2 ครั้งขึ้นไป'), compact: true, bgWhite: true },
        { id: 'phi_vomit_projectile', title: phiWrap('อาเจียนพุ่งรุนแรง'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.3 สัญญาณบริเวณหู จมูก เบ้าตา และลำคอ -->
  <div class="pb-4 border-b border-slate-100">
    ${renderPhiSysHeader('shield-alert', 'text-amber-600', '2.3 สัญญาณบริเวณหู จมูก เบ้าตา และลำคอ', {
      id: 'phi_sx_basilar_none',
      label: phiWrap('ไม่มีอาการในหมวดนี้'),
      onchange: "handlePhiGroupNone('phi_sx_basilar_none',['phi_sx_ear_fluid','phi_sx_nose_fluid','phi_sx_raccoon_eyes','phi_sx_battle_sign','phi_sx_neck_stiff_young','phi_sx_ten4_bruise','phi_sx_neck_pain_older','phi_sx_radiculopathy'])"
    })}
    ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'phi_sx_ear_fluid', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_ear_fluid')", title: phiWrap('เลือดหรือน้ำใส', 'ไหลออกจากหู') },
      { id: 'phi_sx_nose_fluid', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_nose_fluid')", title: phiWrap('เลือดหรือน้ำใส', 'ไหลออกจากจมูก') },
      { id: 'phi_sx_raccoon_eyes', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_raccoon_eyes')", title: phiWrap('รอยช้ำรอบดวงตา', 'ทั้งสองข้าง') },
      { id: 'phi_sx_battle_sign', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_battle_sign')", title: phiWrap('รอยช้ำหลังใบหู') },
      { wrapId: 'phi_card_neck_stiff_young', hidden: true, id: 'phi_sx_neck_stiff_young', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_neck_stiff_young')", title: phiWrap('คอแข็งเกร็ง /', 'ไม่ยอมหันคอ /', 'ร้องเจ็บเมื่อจับคอ') },
      { wrapId: 'phi_card_ten4_bruise', hidden: true, id: 'phi_sx_ten4_bruise', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_ten4_bruise')", title: phiWrap('มีรอยฟกช้ำบริเวณ', 'ใบหู ลำคอ หรือลำตัว') },
      { wrapId: 'phi_card_neck_pain_older', id: 'phi_sx_neck_pain_older', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_neck_pain_older')", title: phiWrap('ปวดต้นคอ /', 'กดเจ็บกระดูกคอ') },
      { wrapId: 'phi_card_radiculopathy', id: 'phi_sx_radiculopathy', onchange: "handlePhiItemToggle('phi_sx_basilar_none','phi_sx_radiculopathy')", title: phiWrap('ชาหรือปวดร้าว', 'ลงแขนขา') }
    ])}
  </div>

  <!-- 2.4 ระดับความปวดศีรษะ 0-10 (เฉพาะ > 5 – 15 ปี, Zero Default Bias) -->
  <div id="phiPainScaleSection" class="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">2.4 ระดับความปวดศีรษะในขณะนี้ (0 – 10):</label>
      <div class="flex items-center space-x-2">
        <span id="phiPainScoreBadge" class="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all">
          <span id="phiPainScoreEmoji" class="text-base">⚪</span>
          <span id="phiPainScoreText">ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
        </span>
        <button type="button" id="phiPainScoreClearBtn" onclick="clearPhiPainScore()" class="text-xs text-slate-500 hover:text-medical-700 underline hidden transition">ล้างค่า</button>
      </div>
    </div>
    <div class="px-1 pt-1">
      <input type="range" id="phiPainScore" min="0" max="10" value="0" step="1" oninput="handlePhiPainScoreChange(this.value)" class="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600 focus:outline-none focus:ring-2 focus:ring-medical-500">
    </div>
    <div class="grid grid-cols-5 text-center text-xs pt-1 gap-1 text-slate-500 font-medium">
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPhiPainScore(0)"><span class="text-lg sm:text-xl block">😊</span><span>0: สบายดี</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPhiPainScore(2)"><span class="text-lg sm:text-xl block">🙂</span><span>1–3: เล็กน้อย</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPhiPainScore(5)"><span class="text-lg sm:text-xl block">😐</span><span>4–6: ปานกลาง</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPhiPainScore(8)"><span class="text-lg sm:text-xl block">😣</span><span>7–9: ปวดมาก</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setPhiPainScore(10)"><span class="text-lg sm:text-xl block">😭</span><span>10: ปวดที่สุด</span></div>
    </div>
  </div>
</div>`;

const PHI_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติเสี่ยงเลือดออก วัคซีนบาดทะยัก การงดนม/อาหาร ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">โรคเลือด ผ่าตัดสมอง ยาละลายลิ่มเลือด วัคซีน เวลางดอาหาร และอาการเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ประวัติโรคเลือดออกง่าย ผ่าตัดสมอง ยาละลายลิ่มเลือด และสารที่อาจทำให้ง่วงซึม -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPhiSysHeader('pill', 'text-indigo-600', '3.1 โรคเลือดออกง่าย ประวัติผ่าตัดสมอง ยาละลายลิ่มเลือด และสารที่อาจทำให้ง่วงซึม', {
      id: 'phi_risk_none',
      label: phiWrap('ไม่มีประวัติ', 'ในหมวดนี้'),
      onchange: "handlePhiGroupNone('phi_risk_none',['phi_risk_coag','phi_risk_brain_surg','phi_risk_anticoag','phi_risk_antiplatelet','phi_risk_shaken_repeat','phi_risk_alcohol','phi_risk_sedative_substance'],[{wrap:'phiCoagWrap',clearInputs:['phi_coag_text']},{wrap:'phiBrainSurgWrap',clearInputs:['phi_brain_surg_text']},{wrap:'phiAnticoagWrap',clearInputs:['phi_anticoag_text']},{wrap:'phiAntiplateletWrap',clearInputs:['phi_antiplatelet_text']},{wrap:'phiShakenRepeatWrap',clearInputs:['phi_shaken_repeat_text']},{wrap:'phiSedativeWrap',clearInputs:['phi_sedative_text']}])"
    })}
    ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'phi_risk_coag', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_coag','phiCoagWrap',{inputs:['phi_coag_text']})", title: phiWrap('โรคเลือดหยุดยาก /', 'เกล็ดเลือดต่ำ /', 'ฮีโมฟีเลีย') },
      { id: 'phi_risk_brain_surg', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_brain_surg','phiBrainSurgWrap',{inputs:['phi_brain_surg_text']})", title: phiWrap('เคยผ่าตัดสมอง /', 'ใส่สายระบายน้ำ', 'ในสมอง') },
      { id: 'phi_risk_anticoag', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_anticoag','phiAnticoagWrap',{inputs:['phi_anticoag_text']})", title: phiWrap('ใช้ยาต้านการแข็งตัว', 'ของเลือด'), desc: 'เช่น Warfarin (วาร์ฟาริน), Rivaroxaban (Xarelto), Apixaban (Eliquis), Dabigatran (Pradaxa)' },
      { id: 'phi_risk_antiplatelet', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_antiplatelet','phiAntiplateletWrap',{inputs:['phi_antiplatelet_text']})", title: phiWrap('ใช้ยาต้านเกล็ดเลือด'), desc: 'เช่น Aspirin (แอสไพริน), Clopidogrel (Plavix)' },
      { id: 'phi_risk_shaken_repeat', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_shaken_repeat','phiShakenRepeatWrap',{inputs:['phi_shaken_repeat_text']})", title: phiWrap('มีประวัติถูกเขย่า', 'หรือศีรษะกระแทกซ้ำ') },
      { wrapId: 'phi_card_alcohol', id: 'phi_risk_alcohol', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_alcohol')", title: phiWrap('ดื่มสุรา /', 'แอลกอฮอล์', 'ก่อนเกิดเหตุ') },
      { wrapId: 'phi_card_sedative', id: 'phi_risk_sedative_substance', onchange: "handlePhiItemToggle('phi_risk_none','phi_risk_sedative_substance','phiSedativeWrap',{inputs:['phi_sedative_text']})", title: phiWrap('ใช้ยา / สาร /', 'สิ่งเสพติดที่อาจ', 'ทำให้ง่วงซึม') }
    ])}
    <div id="phiCoagWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคเลือดหยุดยากหรือการรักษาเดิม:</label>
      <input type="text" id="phi_coag_text" placeholder="เช่น ฮีโมฟีเลีย A เกล็ดเลือดต่ำ (ITP)..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="phiBrainSurgWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุประวัติผ่าตัดสมองหรือสายระบายน้ำ (VP Shunt):</label>
      <input type="text" id="phi_brain_surg_text" placeholder="เช่น ใส่ VP Shunt ตั้งแต่อายุ 1 ปี..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="phiAnticoagWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาต้านการแข็งตัวของเลือด:</label>
      <input type="text" id="phi_anticoag_text" placeholder="เช่น Warfarin..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="phiAntiplateletWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาต้านเกล็ดเลือด:</label>
      <input type="text" id="phi_antiplatelet_text" placeholder="เช่น Aspirin หลังผ่าตัดหัวใจหรือโรคคาวาซากิ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="phiShakenRepeatWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุรายละเอียดประวัติการถูกเขย่าหรือศีรษะกระแทกซ้ำ:</label>
      <input type="text" id="phi_shaken_repeat_text" placeholder="ระบุช่วงเวลาและเหตุการณ์..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="phiSedativeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยา สาร หรือสิ่งเสพติดที่ได้รับ:</label>
      <input type="text" id="phi_sedative_text" placeholder="เช่น ยาแก้แพ้ชนิดง่วง ยานอนหลับ บุหรี่ไฟฟ้า กัญชา น้ำกระท่อม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ประวัติวัคซีนป้องกันบาดทะยัก (แสดงเฉพาะเมื่อเลือกมีแผลเปิดหรือเลือดออกในข้อ 2.1) -->
  <div id="phiTetanusSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="syringe" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.2 ประวัติวัคซีนป้องกันบาดทะยัก (เนื่องจากมีแผลเปิดหรือเลือดออก)</h3>
    </div>
    ${renderPhiGrid('grid-cols-1 sm:grid-cols-2', [
      { kind: 'radio', name: 'phiTetanusHx', value: 'within_5_years', title: phiWrap('ฉีดครบตามวัย /', 'กระตุ้นภายใน 5 ปี'), desc: 'ได้รับวัคซีนครบตามสมุดสีชมพูหรือเข็มสุดท้ายไม่เกิน 5 ปี', compact: true },
      { kind: 'radio', name: 'phiTetanusHx', value: '5_to_10_years', title: phiWrap('ฉีดล่าสุด', '5–10 ปีก่อน'), desc: 'เคยฉีดครบ 3 เข็มขึ้นไป และเข็มสุดท้ายอยู่ในช่วง 5–10 ปี', compact: true },
      { kind: 'radio', name: 'phiTetanusHx', value: 'more_than_10_years', title: phiWrap('ฉีดครบ', 'เกิน 10 ปีแล้ว'), desc: 'เคยฉีดครบ 3 เข็มขึ้นไป แต่เข็มสุดท้ายเกิน 10 ปีแล้ว', compact: true },
      { kind: 'radio', name: 'phiTetanusHx', value: 'never_or_unsure', title: phiWrap('ยังไม่ครบ 3 เข็ม /', 'ไม่เคยฉีด /', 'ไม่แน่ใจ'), desc: 'อายุน้อยยังฉีดไม่ครบ 3 เข็ม หรือจำประวัติการฉีดไม่ได้', compact: true }
    ])}
  </div>

  <!-- 3.3 เวลางดนม น้ำ และอาหารครั้งสุดท้าย (NPO Time) -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="clock" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.3 เวลางดนม น้ำ และอาหารครั้งสุดท้าย (NPO Time)</h3>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">เวลาที่ดื่มนม น้ำ หรือรับประทานอาหารล่าสุด (24 ชม.):</span>
        <input type="text" id="phiNpoTime" data-universal-time="true" placeholder="เช่น 12:00" oninput="if(this.value.trim()){var c=document.getElementById('phiNpoTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPhiOpt({ id: 'phiNpoTimeUnknown', onchange: "handlePhiTimeUnknown('phiNpoTimeUnknown','phiNpoTime')", title: phiWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
    <div>
      <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาที่งดโดยประมาณ:</span>
      ${renderPhiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'phiNpoDuration', value: 'lt_2h', title: phiWrap('น้อยกว่า 2 ชม.'), compact: true },
        { kind: 'radio', name: 'phiNpoDuration', value: '2_to_6h', title: phiWrap('2 – 6 ชม.'), compact: true },
        { kind: 'radio', name: 'phiNpoDuration', value: 'gt_6h', title: phiWrap('มากกว่า 6 ชม.'), compact: true }
      ])}
    </div>
  </div>

  <!-- 3.4 ประวัติสตรี (เฉพาะเพศหญิง >= 10 ปี — C-AP13) -->
  <div id="phiFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    ${renderPhiSysHeader('calendar', 'text-pink-600', '3.4 ประวัติสตรี (เฉพาะเพศหญิงอายุ ≥ 10 ปี)', {
      kind: 'radio',
      id: 'phi_preg_none',
      name: 'phiPregnancyStatus',
      value: 'not_pregnant',
      label: phiWrap('ไม่ได้ตั้งครรภ์'),
      onchange: ''
    })}
    ${renderPhiGrid('grid-cols-1 sm:grid-cols-2', [
      { kind: 'radio', name: 'phiPregnancyStatus', value: 'suspected_or_missed', title: phiWrap('ขาดประจำเดือน /', 'สงสัยตั้งครรภ์'), compact: true },
      { kind: 'radio', name: 'phiPregnancyStatus', value: 'confirmed_pregnant', title: phiWrap('ยืนยันกำลังตั้งครรภ์'), compact: true },
      { kind: 'radio', name: 'phiPregnancyStatus', value: 'premenarche', title: phiWrap('ยังไม่มีประจำเดือน'), compact: true },
      { kind: 'radio', name: 'phiPregnancyStatus', value: 'unknown', title: phiWrap('ไม่ทราบ'), compact: true }
    ])}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">วันที่ประจำเดือนมาครั้งสุดท้าย (LMP):</span>
        <input type="text" id="phiLmpDate" data-universal-date="true" placeholder="dd/mm/yyyy" oninput="if(this.value.trim()){var c=document.getElementById('phiLmpUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPhiOpt({ id: 'phiLmpUnknown', onchange: 'handlePhiLmpUnknown()', title: phiWrap('จำไม่ได้ / ยังไม่มี', 'ประจำเดือน'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.5 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.5 อาการอื่นๆ ที่ผู้ปกครองหรือผู้ป่วยต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="phi_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเหตุการณ์เพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PHI_FORM_HTML = `
<div id="pediatricHeadInjuryQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_head_injury">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำและขอบเขตการใช้แบบประเมิน:</p>
        <p>1. <strong>ขอบเขตการใช้แบบประเมิน:</strong> แบบประเมินนี้ใช้เฉพาะกรณี <strong>บาดเจ็บที่ศีรษะเพียงตำแหน่งเดียวในเด็กอายุ &lt; 15 ปี</strong> เท่านั้น หากมีการบาดเจ็บร่วมในส่วนอื่นของร่างกาย กรุณากลับไปเลือกอาการนำ <strong>อุบัติเหตุจราจร / พลัดตกหกล้ม / ถูกทำร้ายร่างกาย</strong></p>
        <p>2. <strong>ข้อควรปฏิบัติระหว่างรอตรวจ:</strong> กรุณาให้เด็กพักนิ่งๆ หลีกเลี่ยงการเคลื่อนไหวศีรษะและลำคอ งดนม น้ำ และอาหารชั่วคราวจนกว่าแพทย์จะประเมิน หากมีเลือดออกให้ใช้ผ้าสะอาดกดเบาๆ โดยไม่กดแรงบริเวณที่สงสัยกระดูกยุบหรือกระหม่อม และหากเด็กซึมลง ปลุกตื่นยาก ชัก หรือแขนขาอ่อนแรง กรุณาแจ้งพยาบาลทันที</p>
      </div>
    </div>
  </div>
  ${PHI_CARD1_HTML}
  ${PHI_CARD2_HTML}
  ${PHI_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_head_injury',
  recordCc: 'pediatric_head_injury',
  titleTh: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
  titleEn: 'Pediatric Head Injury (< 15 yrs)',
  icon: 'baby',
  sectionDomId: 'pediatricHeadInjuryQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="baby" class="w-3.5 h-3.5 mr-1 text-sky-600"></i> CC: บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
  dateFields: ['phiLmpDate'],
  timeFields: ['phiEventTime', 'phiNpoTime'],
  branchIds: [
    'phiMechHeightWrap', 'phiHeightYoungGrid', 'phiHeightOlderGrid',
    'phiMechDroppedWrap', 'phiMechBluntWrap', 'phiMechSportsWrap', 'phiMechSyncopeWrap',
    'phiMechTrafficWrap', 'phiHelmetWrap', 'phiMechAssaultWrap', 'phiMechOtherWrap',
    'phiProdromeSection', 'phiProdromeDetailWrap',
    'phiLocYoungWrap', 'phiLocOlderWrap', 'phiAmnesiaSection', 'phiAlertYoungWrap', 'phiAlertOlderWrap',
    'phiLocOtherWrap', 'phiWoundDetailWrap', 'phiVomitBranch', 'phiPainScaleSection',
    'phiCoagWrap', 'phiBrainSurgWrap', 'phiAnticoagWrap', 'phiAntiplateletWrap', 'phiShakenRepeatWrap', 'phiSedativeWrap',
    'phiTetanusSection', 'phiFemaleSection'
  ],
  inputIdsToClear: [
    'phiDurationVal', 'phiEventTime', 'phi_mech_height_text', 'phi_mech_dropped_text',
    'phi_mech_blunt_text', 'phi_mech_sports_text', 'phi_mech_syncope_text', 'phi_mech_traffic_text',
    'phi_mech_assault_text', 'phi_mech_other_text', 'phi_prodrome_text', 'phi_loc_other_text',
    'phi_wound_detail_text', 'phi_coag_text', 'phi_brain_surg_text', 'phi_anticoag_text',
    'phi_antiplatelet_text', 'phi_shaken_repeat_text', 'phi_sedative_text',
    'phiNpoTime', 'phiLmpDate', 'phi_other_free'
  ],
  formHtml: PHI_FORM_HTML,

  algorithm: {
    id: 'pediatric_head_injury',
    schemaCode: 'pediatric_head_injury',
    titleTh: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
    titleEn: 'Pediatric Head Injury (< 15 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'PECARN High-Risk: altered mental status/drowsy/acting abnormally, palpable/depressed/basilar skull fracture signs, bulging fontanelle, infant < 3m or non-frontal hematoma <= 2y, seizure/focal neuro deficit, coagulopathy/VP shunt/active scalp bleed, suspected NAT' },
      { level: 2, criteria: 'PECARN Intermediate-Risk: fall >= 0.9m (<= 2y) or >= 1.5m (> 2y), LOC >= 5s (<= 2y) or any LOC (> 2y), traffic/bicycle mechanism, vomiting, severe headache, amnesia, C-spine concern, adolescent intoxication' },
      { level: 4, criteria: 'PECARN Very Low Risk: isolated low-energy frontal bump, no open wound, alert and acting normally, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPhiAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPhiFemaleSection(isPhiFemaleTitle(arg), getCurrentPhiAgeMonths());
  },

  onSelectForm() {
    applyPhiAgeAdaptiveUi(getCurrentPhiAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? phiConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    const effM = m !== null ? m : getCurrentPhiAgeMonths();
    applyPhiAgeAdaptiveUi(effM);
    if (patient) syncPhiFemaleSection(isPhiFemaleTitle(patient.gender === 'หญิง'), effM);
  },

  resetForm() {
    [
      'phiFallHeightYoung', 'phiFallHeightOlder', 'phiHelmetStatus', 'phiProdrome',
      'phiLocYoung', 'phiLocOlder', 'phiAmnesia', 'phiAlertYoung', 'phiAlertOlder',
      'phiVomitCount', 'phiTetanusHx', 'phiNpoDuration', 'phiPregnancyStatus'
    ].forEach(n => setPhiRadioVal(n, ''));
    ['phiMechanisms', 'phiLocation', 'phiSide', 'phiWoundType'].forEach(n => setPhiCheckboxGroup(n, []));
    clearPhiChecks([
      'phiTimeUnknown', 'phi_mech_other_chk', 'phi_loc_other_chk', 'phi_wound_none',
      'phi_sx_neuro_none', 'phi_sx_vomiting', 'phi_vomit_projectile', 'phi_sx_seizure',
      'phi_sx_fontanelle', 'phi_sx_high_cry', 'phi_sx_poor_feed', 'phi_sx_infant_focal',
      'phi_sx_young_headache', 'phi_sx_young_focal', 'phi_sx_young_confuse',
      'phi_sx_nausea', 'phi_sx_older_headache', 'phi_sx_older_weakness', 'phi_sx_older_speech',
      'phi_sx_older_vision', 'phi_sx_older_vertigo',
      'phi_sx_basilar_none', 'phi_sx_ear_fluid', 'phi_sx_nose_fluid', 'phi_sx_raccoon_eyes',
      'phi_sx_battle_sign', 'phi_sx_neck_stiff_young', 'phi_sx_ten4_bruise',
      'phi_sx_neck_pain_older', 'phi_sx_radiculopathy',
      'phi_risk_none', 'phi_risk_coag', 'phi_risk_brain_surg', 'phi_risk_anticoag',
      'phi_risk_antiplatelet', 'phi_risk_shaken_repeat', 'phi_risk_alcohol', 'phi_risk_sedative_substance',
      'phiNpoTimeUnknown', 'phiLmpUnknown'
    ]);
    this.branchIds.forEach(bId => togglePhiBranch(bId, false));
    clearPhiInputs(this.inputIdsToClear);
    const durUnit = document.getElementById('phiDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    clearPhiPainScore();
    applyPhiAgeAdaptiveUi(null);
    syncPhiFemaleSection(false, null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = phiConvertAgeToMonths(ageVal, ageUnit);
    const { isLte2y, is2yTo5y, isGt2y, isGt5y, isGte10y } = getPhiAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const rawDur = parseFloat(val('phiDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('phiDurationUnit')?.value || 'hours';
    const timeUnknown = chk('phiTimeUnknown');

    const mechanisms = getPhiCheckedVals('phiMechanisms').filter(m => (isLte2y || m !== 'dropped_caregiver') && (isGt2y || m !== 'sports_play'));
    const isTraffic = mechanisms.includes('traffic_isolated');
    const prodrome = isGt2y ? (getPhiRadioVal('phiProdrome') || '') : '';

    const woundNone = chk('phi_wound_none');
    const woundTypes = woundNone ? [] : getPhiCheckedVals('phiWoundType');
    const hasOpenWound = woundTypes.some(w => PHI_OPEN_WOUND_VALUES.includes(w));

    const vomiting = chk('phi_sx_vomiting');
    const riskCoag = chk('phi_risk_coag');
    const riskBrainSurg = chk('phi_risk_brain_surg');
    const riskAnticoag = chk('phi_risk_anticoag');
    const riskAntiplatelet = chk('phi_risk_antiplatelet');
    const riskShakenRepeat = chk('phi_risk_shaken_repeat');
    const riskSedativeSubstance = isGte10y && chk('phi_risk_sedative_substance');

    const npoTimeUnknown = chk('phiNpoTimeUnknown');
    const isFem = isPhiFemaleTitle(ctx.gender === 'หญิง') && isGte10y;
    const lmpUnknown = isFem && chk('phiLmpUnknown');

    const painRaw = parseInt(document.getElementById('phiPainScore')?.value || '0', 10);
    const painScore = (isGt5y && phiPainScoreTouched && !isNaN(painRaw)) ? painRaw : null;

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
      chief_complaint: 'pediatric_head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      timeUnknown,
      eventTime: timeUnknown ? '' : val('phiEventTime'),
      mechanisms,
      fallHeight: mechanisms.includes('fall_height') ? (getPhiRadioVal(isLte2y ? 'phiFallHeightYoung' : 'phiFallHeightOlder') || '') : '',
      mechHeightText: mechanisms.includes('fall_height') ? val('phi_mech_height_text') : '',
      mechDroppedText: (isLte2y && mechanisms.includes('dropped_caregiver')) ? val('phi_mech_dropped_text') : '',
      mechBluntText: mechanisms.includes('blunt_object') ? val('phi_mech_blunt_text') : '',
      mechSportsText: (isGt2y && mechanisms.includes('sports_play')) ? val('phi_mech_sports_text') : '',
      mechSyncopeText: mechanisms.includes('fall_after_syncope_seizure') ? val('phi_mech_syncope_text') : '',
      mechTrafficText: isTraffic ? val('phi_mech_traffic_text') : '',
      helmetStatus: isTraffic ? (getPhiRadioVal('phiHelmetStatus') || '') : '',
      mechAssaultText: mechanisms.includes('assault_shaken') ? val('phi_mech_assault_text') : '',
      mechOtherText: chk('phi_mech_other_chk') ? val('phi_mech_other_text') : '',
      prodrome,
      prodromeText: (isGt2y && prodrome === 'present') ? val('phi_prodrome_text') : '',
      locDuration: getPhiRadioVal(isLte2y ? 'phiLocYoung' : 'phiLocOlder') || '',
      amnesia: isGt2y ? (getPhiRadioVal('phiAmnesia') || '') : '',
      alertness: getPhiRadioVal(isLte2y ? 'phiAlertYoung' : 'phiAlertOlder') || '',
      locations: getPhiCheckedVals('phiLocation'),
      locOtherText: chk('phi_loc_other_chk') ? val('phi_loc_other_text') : '',
      sides: getPhiCheckedVals('phiSide'),
      woundNone,
      woundTypes,
      woundDetailText: woundTypes.length > 0 ? val('phi_wound_detail_text') : '',
      phiNeuroNone: chk('phi_sx_neuro_none'),
      vomiting,
      vomitCount: vomiting ? (getPhiRadioVal('phiVomitCount') || '') : '',
      vomitProjectile: vomiting && chk('phi_vomit_projectile'),
      seizurePostTrauma: chk('phi_sx_seizure'),
      fontanelleBulge: isLte2y && chk('phi_sx_fontanelle'),
      highPitchedCry: isLte2y && chk('phi_sx_high_cry'),
      poorFeed: isLte2y && chk('phi_sx_poor_feed'),
      infantFocal: isLte2y && chk('phi_sx_infant_focal'),
      youngHeadache: is2yTo5y && chk('phi_sx_young_headache'),
      youngFocal: is2yTo5y && chk('phi_sx_young_focal'),
      youngConfuse: is2yTo5y && chk('phi_sx_young_confuse'),
      nausea: isGt2y && chk('phi_sx_nausea'),
      olderHeadache: isGt5y && chk('phi_sx_older_headache'),
      olderWeakness: isGt5y && chk('phi_sx_older_weakness'),
      olderSpeech: isGt5y && chk('phi_sx_older_speech'),
      olderVision: isGt5y && chk('phi_sx_older_vision'),
      olderVertigo: isGt5y && chk('phi_sx_older_vertigo'),
      phiBasilarNone: chk('phi_sx_basilar_none'),
      earFluid: chk('phi_sx_ear_fluid'),
      noseFluid: chk('phi_sx_nose_fluid'),
      raccoonEyes: chk('phi_sx_raccoon_eyes'),
      battleSign: chk('phi_sx_battle_sign'),
      neckStiffYoung: isLte2y && chk('phi_sx_neck_stiff_young'),
      ten4Bruise: isLte2y && chk('phi_sx_ten4_bruise'),
      neckPainOlder: isGt2y && chk('phi_sx_neck_pain_older'),
      limbRadiculopathy: isGt2y && chk('phi_sx_radiculopathy'),
      painScore,
      phiRiskNone: chk('phi_risk_none'),
      riskCoag,
      coagText: riskCoag ? val('phi_coag_text') : '',
      riskBrainSurg,
      brainSurgText: riskBrainSurg ? val('phi_brain_surg_text') : '',
      riskAnticoag,
      anticoagText: riskAnticoag ? val('phi_anticoag_text') : '',
      riskAntiplatelet,
      antiplateletText: riskAntiplatelet ? val('phi_antiplatelet_text') : '',
      riskShakenRepeat,
      shakenRepeatText: riskShakenRepeat ? val('phi_shaken_repeat_text') : '',
      riskAlcohol: isGte10y && chk('phi_risk_alcohol'),
      riskSedativeSubstance,
      sedativeText: riskSedativeSubstance ? val('phi_sedative_text') : '',
      tetanusHx: hasOpenWound ? (getPhiRadioVal('phiTetanusHx') || '') : '',
      npoTimeUnknown,
      npoTime: npoTimeUnknown ? '' : val('phiNpoTime'),
      npoDuration: getPhiRadioVal('phiNpoDuration') || '',
      pregnancyStatus: isFem ? (getPhiRadioVal('phiPregnancyStatus') || '') : '',
      lmpUnknown,
      lmpDate: (isFem && !lmpUnknown) ? val('phiLmpDate') : '',
      otherSymptomsFree: val('phi_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricHeadInjuryOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = phiConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    const { isLte2y, is2yTo5y, isGt2y, isGt5y, isGte10y } = getPhiAgeFlags(ageMonths);
    applyPhiAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePhiBranch(wrapId, Boolean(v));
    };

    setElVal('phiDurationVal', patient.durationVal ?? '');
    setElVal('phiDurationUnit', patient.durationUnit || 'hours');
    setElChk('phiTimeUnknown', patient.timeUnknown);
    setElVal('phiEventTime', patient.timeUnknown ? '' : (patient.eventTime || ''));

    setPhiCheckboxGroup('phiMechanisms', patient.mechanisms);
    handlePhiMechanismChange();
    if (isLte2y) setPhiRadioVal('phiFallHeightYoung', patient.fallHeight);
    else setPhiRadioVal('phiFallHeightOlder', patient.fallHeight);
    setElVal('phi_mech_height_text', patient.mechHeightText || '');
    setElVal('phi_mech_dropped_text', patient.mechDroppedText || '');
    setElVal('phi_mech_blunt_text', patient.mechBluntText || '');
    setElVal('phi_mech_sports_text', patient.mechSportsText || '');
    setElVal('phi_mech_syncope_text', patient.mechSyncopeText || '');
    setElVal('phi_mech_traffic_text', patient.mechTrafficText || '');
    setPhiRadioVal('phiHelmetStatus', patient.helmetStatus);
    setElVal('phi_mech_assault_text', patient.mechAssaultText || '');
    setElChk('phi_mech_other_chk', Boolean(patient.mechOtherText), 'phiMechOtherWrap');
    setElVal('phi_mech_other_text', patient.mechOtherText || '');

    if (isGt2y) {
      setPhiRadioVal('phiProdrome', patient.prodrome);
      handlePhiProdromeChange();
      setElVal('phi_prodrome_text', patient.prodromeText || '');
      setPhiRadioVal('phiLocOlder', patient.locDuration);
      setPhiRadioVal('phiAmnesia', patient.amnesia);
      setPhiRadioVal('phiAlertOlder', patient.alertness);
    } else {
      setPhiRadioVal('phiLocYoung', patient.locDuration);
      setPhiRadioVal('phiAlertYoung', patient.alertness);
    }

    setPhiCheckboxGroup('phiLocation', patient.locations);
    setElChk('phi_loc_other_chk', Boolean(patient.locOtherText), 'phiLocOtherWrap');
    setElVal('phi_loc_other_text', patient.locOtherText || '');
    setPhiCheckboxGroup('phiSide', patient.sides);
    setElChk('phi_wound_none', patient.woundNone);
    setPhiCheckboxGroup('phiWoundType', patient.woundNone ? [] : patient.woundTypes);
    syncPhiWoundTetanusState();
    setElVal('phi_wound_detail_text', patient.woundDetailText || '');

    [
      ['phi_sx_neuro_none', patient.phiNeuroNone], ['phi_sx_seizure', patient.seizurePostTrauma],
      ['phi_sx_basilar_none', patient.phiBasilarNone], ['phi_sx_ear_fluid', patient.earFluid],
      ['phi_sx_nose_fluid', patient.noseFluid], ['phi_sx_raccoon_eyes', patient.raccoonEyes],
      ['phi_sx_battle_sign', patient.battleSign], ['phi_risk_none', patient.phiRiskNone]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('phi_sx_vomiting', patient.vomiting, 'phiVomitBranch');
    if (patient.vomiting) {
      setPhiRadioVal('phiVomitCount', patient.vomitCount);
      setElChk('phi_vomit_projectile', patient.vomitProjectile);
    }

    if (isLte2y) {
      setElChk('phi_sx_fontanelle', patient.fontanelleBulge);
      setElChk('phi_sx_high_cry', patient.highPitchedCry);
      setElChk('phi_sx_poor_feed', patient.poorFeed);
      setElChk('phi_sx_infant_focal', patient.infantFocal);
      setElChk('phi_sx_neck_stiff_young', patient.neckStiffYoung);
      setElChk('phi_sx_ten4_bruise', patient.ten4Bruise);
    } else {
      setElChk('phi_sx_nausea', patient.nausea);
      setElChk('phi_sx_neck_pain_older', patient.neckPainOlder);
      setElChk('phi_sx_radiculopathy', patient.limbRadiculopathy);
      if (is2yTo5y) {
        setElChk('phi_sx_young_headache', patient.youngHeadache);
        setElChk('phi_sx_young_focal', patient.youngFocal);
        setElChk('phi_sx_young_confuse', patient.youngConfuse);
      } else {
        setElChk('phi_sx_older_headache', patient.olderHeadache);
        setElChk('phi_sx_older_weakness', patient.olderWeakness);
        setElChk('phi_sx_older_speech', patient.olderSpeech);
        setElChk('phi_sx_older_vision', patient.olderVision);
        setElChk('phi_sx_older_vertigo', patient.olderVertigo);
      }
    }

    if (isGt5y && patient.painScore !== null && patient.painScore !== undefined && !isNaN(patient.painScore)) {
      setPhiPainScore(patient.painScore);
    } else {
      clearPhiPainScore();
    }

    setElChk('phi_risk_coag', patient.riskCoag, 'phiCoagWrap');
    setElVal('phi_coag_text', patient.coagText || '');
    setElChk('phi_risk_brain_surg', patient.riskBrainSurg, 'phiBrainSurgWrap');
    setElVal('phi_brain_surg_text', patient.brainSurgText || '');
    setElChk('phi_risk_anticoag', patient.riskAnticoag, 'phiAnticoagWrap');
    setElVal('phi_anticoag_text', patient.anticoagText || '');
    setElChk('phi_risk_antiplatelet', patient.riskAntiplatelet, 'phiAntiplateletWrap');
    setElVal('phi_antiplatelet_text', patient.antiplateletText || '');
    setElChk('phi_risk_shaken_repeat', patient.riskShakenRepeat, 'phiShakenRepeatWrap');
    setElVal('phi_shaken_repeat_text', patient.shakenRepeatText || '');

    if (isGte10y) {
      setElChk('phi_risk_alcohol', patient.riskAlcohol);
      setElChk('phi_risk_sedative_substance', patient.riskSedativeSubstance, 'phiSedativeWrap');
      setElVal('phi_sedative_text', patient.sedativeText || '');
    }

    const hasOpenWound = Array.isArray(patient.woundTypes) && patient.woundTypes.some(w => PHI_OPEN_WOUND_VALUES.includes(w));
    if (hasOpenWound) setPhiRadioVal('phiTetanusHx', patient.tetanusHx);

    setElChk('phiNpoTimeUnknown', patient.npoTimeUnknown);
    setElVal('phiNpoTime', patient.npoTimeUnknown ? '' : (patient.npoTime || ''));
    setPhiRadioVal('phiNpoDuration', patient.npoDuration);

    const showFem = isPhiFemaleTitle(patient.gender === 'หญิง') && isGte10y;
    syncPhiFemaleSection(isPhiFemaleTitle(patient.gender === 'หญิง'), ageMonths);
    if (showFem) {
      setPhiRadioVal('phiPregnancyStatus', patient.pregnancyStatus);
      setElChk('phiLmpUnknown', patient.lmpUnknown);
      setElVal('phiLmpDate', patient.lmpUnknown ? '' : (patient.lmpDate || ''));
    }

    setElVal('phi_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricHeadInjuryRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricHeadInjuryRedFlags,
  updateOutputs: updatePediatricHeadInjuryOutputs,

  seedPatients: [
    {
      id: 'case-phi-01',
      queue_number: 'P1-111',
      hn: '6799301',
      name: 'ด.ช.ต้นน้ำ วงศ์สุวรรณ',
      age: 8,
      ageUnit: 'months',
      weightKg: 8.5,
      gender: 'ชาย',
      chief_complaint: 'pediatric_head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-30T08:00:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      eventTime: '07:10',
      mechanisms: ['fall_height'],
      fallHeight: '09_to_15m',
      mechHeightText: 'ตกเตียงผู้ใหญ่สูงประมาณ 1 เมตร ศีรษะขมับซ้ายกระแทกพื้นกระเบื้อง',
      locDuration: 'gte_5s',
      alertness: 'acting_abnormal',
      locations: ['temple'],
      sides: ['left'],
      woundTypes: ['swelling_bruise'],
      woundDetailText: 'ก้อนบวมโนนิ่มขนาดประมาณ 4 ซม. ที่ขมับซ้าย',
      phiNeuroNone: false,
      vomiting: true,
      vomitCount: 'gte_2',
      vomitProjectile: true,
      fontanelleBulge: true,
      poorFeed: true,
      phiBasilarNone: true,
      phiRiskNone: true,
      npoTime: '06:00',
      npoDuration: '2_to_6h',
      otherSymptomsFree: 'ตกเตียงผู้ใหญ่ ขมับซ้ายบวมโน กระหม่อมตึง อาเจียนพุ่ง 2 ครั้ง ไม่ยอมดูดนมและซึมไม่ค่อยเล่น',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-phi-02',
      queue_number: 'P1-112',
      hn: '6799302',
      name: 'ด.ช.ปวริศร์ อินทรโชติ',
      age: 9,
      ageUnit: 'years',
      weightKg: 29.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-30T08:15:00.000Z',
      durationVal: 45,
      durationUnit: 'minutes',
      eventTime: '07:30',
      mechanisms: ['traffic_isolated'],
      mechTrafficText: 'ขี่จักรยานล้มศีรษะท้ายทอยกระแทกถนนหน้าบ้าน',
      helmetStatus: 'not_worn',
      prodrome: 'none',
      locDuration: 'lt_5m',
      amnesia: 'retrograde',
      alertness: 'acting_abnormal',
      locations: ['occiput'],
      sides: ['midline'],
      woundTypes: ['swelling_bruise', 'abrasion'],
      woundDetailText: 'ท้ายทอยบวมและมีรอยถลอก',
      phiNeuroNone: false,
      vomiting: true,
      vomitCount: 'gte_2',
      olderHeadache: true,
      phiBasilarNone: false,
      neckPainOlder: true,
      painScore: 7,
      phiRiskNone: true,
      tetanusHx: 'within_5_years',
      npoTime: '06:30',
      npoDuration: 'lt_2h',
      otherSymptomsFree: 'ขี่จักรยานล้มไม่สวมหมวกกันน็อก หมดสติ 3 นาที จำช่วงก่อนเกิดเหตุไม่ได้ ปวดต้นคอและอาเจียน 2 ครั้ง',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-phi-03',
      queue_number: 'P1-113',
      hn: '6799303',
      name: 'ด.ช.ภูริพัฒน์ ชัยศรี',
      age: 4,
      ageUnit: 'years',
      weightKg: 16.5,
      gender: 'ชาย',
      chief_complaint: 'pediatric_head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-30T08:30:00.000Z',
      durationVal: 30,
      durationUnit: 'minutes',
      eventTime: '08:00',
      mechanisms: ['fall_same_level'],
      prodrome: 'none',
      locDuration: 'none',
      amnesia: 'unknown_unable',
      alertness: 'normal',
      locations: ['forehead'],
      sides: ['midline'],
      woundTypes: ['laceration', 'active_bleeding'],
      woundDetailText: 'แผลแตกหน้าผากยาว 2 ซม. เลือดยังไหลซึมไม่หยุด',
      phiNeuroNone: true,
      phiBasilarNone: true,
      phiRiskNone: false,
      riskCoag: true,
      coagText: 'โรคฮีโมฟีเลีย A',
      tetanusHx: 'within_5_years',
      npoTime: '07:00',
      npoDuration: 'lt_2h',
      otherSymptomsFree: 'เป็นโรคฮีโมฟีเลีย ล้มหน้าผากแตกเลือดยังไม่หยุดไหล',
      hospRecordStatus: 'self',
      underlying: ['ฮีโมฟีเลีย A'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Factor VIII ตามนัด',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-phi-04',
      queue_number: 'P4-114',
      hn: '6799304',
      name: 'ด.ญ.ณิชาภัทร รุ่งเรือง',
      age: 6,
      ageUnit: 'years',
      weightKg: 21.0,
      gender: 'หญิง',
      chief_complaint: 'pediatric_head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-30T08:45:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      eventTime: '06:45',
      mechanisms: ['fall_same_level'],
      prodrome: 'none',
      locDuration: 'none',
      amnesia: 'complete',
      alertness: 'normal',
      locations: ['forehead'],
      sides: ['right'],
      woundTypes: ['swelling_bruise'],
      woundDetailText: 'บวมโนเล็กน้อยที่หน้าผากขวา ไม่มีแผลเปิด',
      phiNeuroNone: true,
      phiBasilarNone: true,
      painScore: 2,
      phiRiskNone: true,
      npoTime: '06:30',
      npoDuration: '2_to_6h',
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
