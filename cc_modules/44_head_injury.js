// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 44_head_injury.js
// อาการนำ: บาดเจ็บศีรษะ (Head injury / Head trauma - ผู้ใหญ่ / บาดเจ็บศีรษะเพียงตำแหน่งเดียว)
// จับคู่สองทิศทางกับ pediatric_head_injury (< 15 ปี)
// อ้างอิงเกณฑ์ Canadian CT Head Rule / NOC / ATLS + Uniform Typography + Zero Default Bias
// =========================================================================

const HI_LABELS = {
  durationUnit: {
    minutes: 'นาที',
    hours: 'ชั่วโมง',
    days: 'วัน',
    weeks: 'สัปดาห์',
    months: 'เดือน',
    years: 'ปี'
  },
  mechanism: {
    fall_same_level: 'หกล้มศีรษะกระแทกพื้น (ระดับเดียวกัน)',
    fall_height: 'ตกจากที่สูง / ตกบันได',
    blunt_object: 'วัตถุแข็งกระแทก / ชนของแข็ง',
    sports_exercise: 'อุบัติเหตุกีฬา / ออกกำลังกาย',
    fall_after_syncope_seizure: 'ล้มกระแทกหลังวูบ / ชักมาก่อน',
    traffic_isolated: 'อุบัติเหตุจราจร (เจ็บเฉพาะศีรษะ)',
    assault_isolated: 'ถูกทำร้ายร่างกาย (เจ็บเฉพาะศีรษะ)'
  },
  fallHeight: {
    lt_1m: 'ต่ำกว่า 1 เมตร (หรือ < 5 ขั้นบันได)',
    '1_to_3m': '1 – 3 เมตร (หรือตกบันได ≥ 5 ขั้น)',
    gt_3m: 'สูงกว่า 3 เมตร',
    unsure: 'ไม่แน่ใจระดับความสูง'
  },
  helmetStatus: {
    worn: 'สวมหมวกกันน็อก / หมวกนิรภัย',
    not_worn: 'ไม่ได้สวมหมวกกันน็อก / หมวกนิรภัย',
    not_applicable: 'ไม่เกี่ยวข้อง (ไม่ได้ขับขี่หรือซ้อนท้าย)'
  },
  prodrome: {
    none: 'ไม่มีอาการนำก่อนเกิดเหตุ',
    present: 'มีอาการนำก่อนเกิดเหตุ',
    unknown: 'จำไม่ได้ / ไม่ทราบ'
  },
  loc: {
    none: 'ไม่หมดสติเลย',
    lt_5m: 'หมดสติชั่วครู่ (< 5 นาที)',
    gte_5m: 'หมดสตินาน (≥ 5 นาที)',
    unsure: 'ไม่แน่ใจ / ไม่มีคนเห็น'
  },
  amnesia: {
    complete: 'จำเหตุการณ์ได้ครบถ้วน',
    retrograde: 'จำช่วงก่อนเกิดเหตุไม่ได้',
    anterograde: 'จำขณะหรือหลังกระแทกไม่ได้',
    repetitive_confused: 'ถามซ้ำๆ / สับสนจำไม่ได้'
  },
  alertness: {
    alert: 'รู้สึกตัวดี พูดคุยโต้ตอบปกติ',
    confused_slow: 'มึนงง สับสน หรือตอบสนองช้าลง',
    drowsy_unresponsive: 'ซึมลงเรื่อยๆ / ปลุกตื่นยาก'
  },
  location: {
    forehead: 'หน้าผาก',
    temple: 'ขมับ',
    crown: 'กลางศีรษะ',
    occiput: 'ท้ายทอย',
    face_ear_nose_mouth: 'ใบหน้า / หู / จมูก / ปาก'
  },
  side: {
    left: 'ข้างซ้าย',
    right: 'ข้างขวา',
    midline: 'ตรงกลาง',
    bilateral: 'ทั้งสองข้าง'
  },
  woundType: {
    swelling_bruise: 'บวมโน / ฟกช้ำ',
    abrasion: 'แผลถลอก',
    laceration: 'แผลฉีกขาด / แผลแตก',
    active_bleeding: 'เลือดยังไหลไม่หยุด',
    depressed_open_fb: 'คลำได้รอยยุบ / กระดูกโผล่ / สิ่งปักคา'
  },
  vomitCount: {
    once: 'อาเจียน 1 ครั้ง',
    gte_2: 'อาเจียนตั้งแต่ 2 ครั้งขึ้นไป'
  },
  tetanusHx: {
    within_5_years: 'เคยฉีดเข็มกระตุ้นภายใน 5 ปีที่ผ่านมา',
    '5_to_10_years': 'เคยฉีดในช่วง 5–10 ปีที่ผ่านมา',
    more_than_10_years: 'เคยฉีดครบ แต่เกิน 10 ปีแล้ว',
    never_or_unsure: 'ไม่เคยฉีด หรือจำประวัติไม่ได้'
  },
  npoDuration: {
    lt_2h: 'น้อยกว่า 2 ชั่วโมง',
    '2_to_6h': '2 – 6 ชั่วโมง',
    gt_6h: 'มากกว่า 6 ชั่วโมง'
  },
  pregnancyStatus: {
    not_pregnant: 'ไม่ได้ตั้งครรภ์ / ประจำเดือนมาปกติ',
    suspected_or_missed: 'ขาดประจำเดือน / สงสัยอาจตั้งครรภ์',
    confirmed_pregnant: 'ยืนยันกำลังตั้งครรภ์',
    menopause_or_hysterectomy: 'วัยหมดประจำเดือน / ผ่าตัดมดลูกแล้ว',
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

const HI_OPEN_WOUND_VALUES = ['abrasion', 'laceration', 'active_bleeding', 'depressed_open_fb'];
const HI_PAIN_EMOJIS = ['😊', '🙂', '🙂', '🙂', '😐', '😐', '😐', '😣', '😣', '😣', '😭'];

let hiPainScoreTouched = false;

// --- DOM Helpers ---
function toggleHiBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getHiRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setHiRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getHiCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setHiCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearHiInputs(ids = []) {
  ids.forEach(iId => {
    const el = typeof document !== 'undefined' ? document.getElementById(iId) : null;
    if (el) el.value = '';
  });
}

function clearHiChecks(ids = []) {
  ids.forEach(cId => {
    const el = typeof document !== 'undefined' ? document.getElementById(cId) : null;
    if (el) el.checked = false;
  });
}

function handleHiSimpleOtherToggle(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  toggleHiBranch(wrapId, active);
  if (!active) clearHiInputs([textId]);
}

function handleHiMechanismChange() {
  const mechs = getHiCheckedVals('hiMechanisms');
  const map = [
    { key: 'fall_height', wrap: 'hiMechHeightWrap', radios: ['hiFallHeight'], inputs: ['hi_mech_height_text'] },
    { key: 'blunt_object', wrap: 'hiMechBluntWrap', inputs: ['hi_mech_blunt_text'] },
    { key: 'sports_exercise', wrap: 'hiMechSportsWrap', inputs: ['hi_mech_sports_text'] },
    { key: 'fall_after_syncope_seizure', wrap: 'hiMechSyncopeWrap', inputs: ['hi_mech_syncope_text'] },
    { key: 'traffic_isolated', wrap: 'hiMechTrafficWrap', inputs: ['hi_mech_traffic_text'] },
    { key: 'assault_isolated', wrap: 'hiMechAssaultWrap', inputs: ['hi_mech_assault_text'] }
  ];
  map.forEach(cfg => {
    const on = mechs.includes(cfg.key);
    toggleHiBranch(cfg.wrap, on);
    if (!on) {
      (cfg.radios || []).forEach(r => setHiRadioVal(r, ''));
      clearHiInputs(cfg.inputs || []);
    }
  });
  const isTraffic = mechs.includes('traffic_isolated');
  toggleHiBranch('hiHelmetWrap', isTraffic);
  if (!isTraffic) setHiRadioVal('hiHelmetStatus', '');
}

function handleHiProdromeChange() {
  const v = getHiRadioVal('hiProdrome');
  const show = v === 'present';
  toggleHiBranch('hiProdromeDetailWrap', show);
  if (!show) clearHiInputs(['hi_prodrome_text']);
}

function syncHiWoundTetanusState() {
  const wounds = getHiCheckedVals('hiWoundType');
  const hasAnyWound = wounds.length > 0;
  toggleHiBranch('hiWoundDetailWrap', hasAnyWound);
  if (!hasAnyWound) clearHiInputs(['hi_wound_detail_text']);

  const needsTetanus = wounds.some(w => HI_OPEN_WOUND_VALUES.includes(w));
  toggleHiBranch('hiTetanusSection', needsTetanus);
  if (!needsTetanus) setHiRadioVal('hiTetanusHx', '');
}

function handleHiWoundNoneChange() {
  const noneEl = document.getElementById('hi_wound_none');
  if (noneEl && noneEl.checked) {
    setHiCheckboxGroup('hiWoundType', []);
  }
  syncHiWoundTetanusState();
}

function handleHiWoundItemChange() {
  const wounds = getHiCheckedVals('hiWoundType');
  if (wounds.length > 0) {
    const noneEl = document.getElementById('hi_wound_none');
    if (noneEl) noneEl.checked = false;
  }
  syncHiWoundTetanusState();
}

function handleHiGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  clearHiChecks(itemIds);
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) toggleHiBranch(cfg.wrap, false);
    clearHiInputs(cfg.clearInputs || []);
    (cfg.clearRadios || []).forEach(r => setHiRadioVal(r, ''));
    clearHiChecks(cfg.clearChecks || []);
  });
}

function handleHiItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) toggleHiBranch(branchId, checked);
  if (!checked) {
    (clearOpts.radios || []).forEach(r => setHiRadioVal(r, ''));
    clearHiChecks(clearOpts.checks || []);
    (clearOpts.wraps || []).forEach(wId => toggleHiBranch(wId, false));
    clearHiInputs(clearOpts.inputs || []);
  }
}

function handleHiTimeUnknown(chkId, inputId) {
  if (document.getElementById(chkId)?.checked) clearHiInputs([inputId]);
}

function handleHiLmpUnknown() {
  if (document.getElementById('hiLmpUnknown')?.checked) clearHiInputs(['hiLmpDate']);
}

// --- Emoji Pain Scale Helpers (Zero Default Bias) ---
function handleHiPainScoreChange(val) {
  const num = parseInt(val, 10);
  if (isNaN(num) || num < 0 || num > 10) return;
  hiPainScoreTouched = true;
  const emojiEl = document.getElementById('hiPainScoreEmoji');
  const txtEl = document.getElementById('hiPainScoreText');
  const badgeEl = document.getElementById('hiPainScoreBadge');
  const clearBtn = document.getElementById('hiPainScoreClearBtn');
  if (emojiEl) emojiEl.textContent = HI_PAIN_EMOJIS[num] || '😐';
  const lvlText = num === 0 ? 'สบายดี' : (num <= 3 ? 'ปวดเล็กน้อย' : (num <= 6 ? 'ปวดปานกลาง' : (num <= 9 ? 'ปวดมาก' : 'ปวดรุนแรงที่สุด')));
  if (txtEl) txtEl.textContent = `${num}/10 (${lvlText})`;
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-medical-50 text-medical-800 border border-medical-200 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.remove('hidden');
}

function setHiPainScore(num) {
  const sl = document.getElementById('hiPainScore');
  if (sl) sl.value = String(num);
  handleHiPainScoreChange(num);
}

function clearHiPainScore() {
  hiPainScoreTouched = false;
  const sl = document.getElementById('hiPainScore');
  if (sl) sl.value = '0';
  const emojiEl = document.getElementById('hiPainScoreEmoji');
  const txtEl = document.getElementById('hiPainScoreText');
  const badgeEl = document.getElementById('hiPainScoreBadge');
  const clearBtn = document.getElementById('hiPainScoreClearBtn');
  if (emojiEl) emojiEl.textContent = '⚪';
  if (txtEl) txtEl.textContent = 'ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.add('hidden');
}

// --- Female Title Guard (C-AP13 Compliant) ---
function isHiFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  const pfx = typeof document !== 'undefined' ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

function syncHiFemaleSection(explicitFemale) {
  const show = explicitFemale !== undefined ? Boolean(explicitFemale) : isHiFemaleTitle();
  toggleHiBranch('hiFemaleSection', show);
  if (!show) {
    setHiRadioVal('hiPregnancyStatus', '');
    clearHiChecks(['hiLmpUnknown']);
    clearHiInputs(['hiLmpDate']);
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function hiWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderHiOpt(opt) {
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

function renderHiGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderHiOpt).join('\n')}</div>`;
}

function renderHiSysHeader(icon, colorCls, title, toggleOpts) {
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

// --- Red Flag Evaluator (7 Clinical Groups — Canadian CT Head Rule / NOC / ATLS) ---
function evaluateHeadInjuryRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const mechs = Array.isArray(patient.mechanisms) ? patient.mechanisms : [];
  const wounds = Array.isArray(patient.woundTypes) ? patient.woundTypes : [];
  const ageNum = parseFloat(patient.age);
  const ageUnit = patient.ageUnit || 'years';
  const ageYears = isNaN(ageNum) ? null : (ageUnit === 'months' ? ageNum / 12 : (ageUnit === 'days' ? ageNum / 365 : ageNum));
  const isElderly65 = ageYears !== null && ageYears >= 65;

  // 1. Altered Level of Consciousness / Prolonged LOC >= 5 min
  if (patient.alertness === 'drowsy_unresponsive' || patient.alertness === 'confused_slow' || patient.locDuration === 'gte_5m') {
    const p1 = [];
    if (patient.alertness === 'drowsy_unresponsive') p1.push('ซึมลงเรื่อยๆ / ปลุกตื่นยาก');
    else if (patient.alertness === 'confused_slow') p1.push('มึนงง สับสน หรือตอบสนองช้าลง');
    if (patient.locDuration === 'gte_5m') p1.push('หมดสตินาน ≥ 5 นาที');
    flags.push({
      key: 'hi_rf_altered_loc_drowsy_gcs',
      textTh: `ระดับความรู้สึกตัวเปลี่ยนแปลงหรือหมดสตินาน: ${p1.join(', ')}`,
      risk: 'เสี่ยง Increased ICP / Acute Intracranial Hemorrhage ต้องประเมิน GCS, Pupils, ควบคุม Airway และส่ง CT Brain ทันที',
      triageLevel: patient.alertness === 'drowsy_unresponsive' ? 1 : 2
    });
  }

  // 2. Open / Depressed Skull Fracture or Basilar Skull Fracture Signs
  if (wounds.includes('depressed_open_fb') || patient.earFluid || patient.noseFluid || patient.raccoonEyes || patient.battleSign) {
    const p2 = [];
    if (wounds.includes('depressed_open_fb')) p2.push('คลำได้รอยยุบ / กระดูกโผล่ / สิ่งปักคา');
    if (patient.earFluid) p2.push('เลือดหรือน้ำใสไหลออกจากหู');
    if (patient.noseFluid) p2.push('เลือดหรือน้ำใสไหลออกจากจมูก');
    if (patient.raccoonEyes) p2.push('รอยช้ำรอบดวงตาสองข้าง (Raccoon Eyes)');
    if (patient.battleSign) p2.push('รอยช้ำหลังใบหู (Battle\'s Sign)');
    flags.push({
      key: 'hi_rf_open_depressed_basilar_skull',
      textTh: `สงสัยกะโหลกศีรษะแตกยุบ เปิด หรือกะโหลกฐานสมองแตก: ${p2.join(', ')}`,
      risk: 'เสี่ยง Depressed/Basilar Skull Fracture และ CSF Leak (ห้ามใส่ NG Tube ทางจมูก, ห้ามกดแผลยุบ, ส่ง CT Brain + Consult Neurosurgery)',
      triageLevel: 1
    });
  }

  // 3. Focal Neurological Deficit, Post-Traumatic Seizure, Vomiting >= 2 / Projectile, or Worsening Headache
  const highRiskVomit = patient.vomiting && (patient.vomitCount === 'gte_2' || patient.vomitProjectile);
  if (patient.seizurePostTrauma || patient.weaknessNumbness || patient.slurredSpeech || patient.blurredDoubleVision || patient.vertigoAtaxia || highRiskVomit || patient.worseningHeadache) {
    const p3 = [];
    if (patient.seizurePostTrauma) p3.push('ชักเกร็งหลังศีรษะกระแทก');
    if (patient.weaknessNumbness) p3.push('แขนขาอ่อนแรงหรือชาข้างเดียว');
    if (patient.slurredSpeech) p3.push('พูดไม่ชัด / ลิ้นแข็ง / พูดสับสน');
    if (patient.blurredDoubleVision) p3.push('ตามัว / มองเห็นภาพซ้อน');
    if (patient.vertigoAtaxia) p3.push('เวียนศีรษะ / เดินเซทรงตัวไม่ได้');
    if (highRiskVomit) p3.push(patient.vomitProjectile ? 'อาเจียนพุ่งรุนแรง' : 'อาเจียนตั้งแต่ 2 ครั้งขึ้นไป');
    if (patient.worseningHeadache) p3.push('ปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
    flags.push({
      key: 'hi_rf_neuro_deficit_seizure_vomit',
      textTh: `อาการทางระบบประสาทเฉียบพลัน ชัก หรืออาเจียนตามเกณฑ์เสี่ยงเลือดออกในสมอง: ${p3.join(', ')}`,
      risk: 'เข้าเกณฑ์ Canadian CT Head Rule / NOC High-Risk ICH ต้องตรวจ CT Brain non-contrast ด่วน',
      triageLevel: (patient.seizurePostTrauma || patient.weaknessNumbness || patient.slurredSpeech) ? 1 : 2
    });
  }

  // 4. Anticoagulant / Coagulopathy / VP Shunt / Age >= 65 with Risk Symptoms
  const hasAnySympOrLoc = Boolean(
    (patient.locDuration && patient.locDuration !== 'none') ||
    (patient.amnesia && patient.amnesia !== 'complete') ||
    patient.worseningHeadache || patient.nausea || patient.vomiting ||
    patient.vertigoAtaxia || patient.riskAntiplatelet
  );
  if (patient.riskAnticoag || patient.riskCoagLiver || patient.riskBrainSurg || (isElderly65 && hasAnySympOrLoc)) {
    const p4 = [];
    if (patient.riskAnticoag) p4.push(`ใช้ยาต้านการแข็งตัวของเลือด${patient.anticoagText ? ` (${patient.anticoagText})` : ''}`);
    if (patient.riskCoagLiver) p4.push(`โรคเลือดหยุดยาก/ตับแข็ง${patient.coagLiverText ? ` (${patient.coagLiverText})` : ''}`);
    if (patient.riskBrainSurg) p4.push(`เคยผ่าตัดสมอง/สายระบายน้ำในสมอง${patient.brainSurgText ? ` (${patient.brainSurgText})` : ''}`);
    if (isElderly65 && hasAnySympOrLoc) p4.push(`ผู้สูงอายุ (${ageYears} ปี) ร่วมกับอาการ/ใช้ยาต้านเกล็ดเลือด`);
    flags.push({
      key: 'hi_rf_anticoagulant_coagulopathy_elderly',
      textTh: `กลุ่มเสี่ยงสูงต่อเลือดออกในสมองเฉียบพลันหรือล่าช้า: ${p4.join(', ')}`,
      risk: 'เสี่ยง Delayed Intracranial Hemorrhage / Subdural Hematoma สูงมาก ควรส่ง CT Brain ทันทีและตรวจ Coagulogram / Reversal หากจำเป็น',
      triageLevel: 2
    });
  }

  // 5. Dangerous Mechanism / Amnesia / C-Spine Injury Signs
  const dangerousFall = mechs.includes('fall_height') && (patient.fallHeight === '1_to_3m' || patient.fallHeight === 'gt_3m');
  const highImpactMech = mechs.includes('traffic_isolated') || mechs.includes('assault_isolated');
  const significantAmnesia = patient.amnesia === 'retrograde' || patient.amnesia === 'anterograde' || patient.amnesia === 'repetitive_confused';
  const cSpineConcern = Boolean(patient.neckPain || patient.limbRadiculopathy);
  if (dangerousFall || highImpactMech || significantAmnesia || cSpineConcern) {
    const p5 = [];
    if (dangerousFall) p5.push(`ตกจากที่สูง (${HI_LABELS.fallHeight[patient.fallHeight] || ''})`);
    if (mechs.includes('traffic_isolated')) p5.push(`อุบัติเหตุจราจรที่ศีรษะ${patient.helmetStatus === 'not_worn' ? ' (ไม่สวมหมวกนิรภัย)' : ''}`);
    if (mechs.includes('assault_isolated')) p5.push('ถูกทำร้ายร่างกายบริเวณศีรษะ');
    if (significantAmnesia) p5.push(HI_LABELS.amnesia[patient.amnesia] || 'ความจำเสื่อม');
    if (cSpineConcern) p5.push(patient.limbRadiculopathy ? 'ปวดต้นคอ/ชาหรือปวดร้าวลงแขนขา' : 'ปวดต้นคอ/กดเจ็บกระดูกคอ');
    flags.push({
      key: 'hi_rf_dangerous_mech_amnesia_cspine',
      textTh: `กลไกบาดเจ็บรุนแรง ความจำผิดปกติ หรือสงสัยบาดเจ็บกระดูกคอร่วม: ${p5.join(', ')}`,
      risk: 'ต้องเฝ้าระวัง C-Spine Precautions (Hard Collar จนกว่าจะ Clear) และพิจารณา CT Brain/CT C-Spine ตามเกณฑ์ Canadian CT Head & C-Spine Rule',
      triageLevel: 2
    });
  }

  // 6. Active Uncontrolled Scalp Bleeding / Syncope or Seizure Prodrome Before Fall
  const syncopeTrigger = mechs.includes('fall_after_syncope_seizure') || patient.prodrome === 'present';
  if (wounds.includes('active_bleeding') || syncopeTrigger) {
    const p6 = [];
    if (wounds.includes('active_bleeding')) p6.push('แผลหนังศีรษะเลือดยังไหลไม่หยุด');
    if (syncopeTrigger) p6.push(`มีอาการนำ/วูบ/ชักก่อนล้มกระแทก${patient.prodromeText ? ` (${patient.prodromeText})` : ''}`);
    flags.push({
      key: 'hi_rf_active_scalp_bleed_syncope_trigger',
      textTh: `เลือดออกหนังศีรษะต่อเนื่องหรือมีเหตุทางอายุรกรรมนำก่อนล้ม: ${p6.join(', ')}`,
      risk: 'ต้องรีบห้ามเลือด/ประเมิน Hemodynamic และตรวจ EKG / DTX / Echo เพื่อหาสาเหตุของอาการวูบหรือชักร่วมด้วย',
      triageLevel: 2
    });
  }

  // 7. Alcohol / Sedative Intoxication Masking Neuro Exam OR Pregnancy
  const isFem = isHiFemaleTitle(patient.gender === 'หญิง');
  const pregRisk = isFem && (patient.pregnancyStatus === 'confirmed_pregnant' || patient.pregnancyStatus === 'suspected_or_missed');
  if (patient.riskAlcohol || patient.riskSedativeSubstance || pregRisk) {
    const p7 = [];
    if (patient.riskAlcohol) p7.push('ดื่มสุรา / แอลกอฮอล์ก่อนเกิดเหตุ (บดบังอาการทางสมอง)');
    if (patient.riskSedativeSubstance) p7.push(`ใช้ยา / สาร / สิ่งเสพติดที่อาจทำให้ง่วงซึม${patient.sedativeText ? ` (${patient.sedativeText})` : ''}`);
    if (pregRisk) p7.push(HI_LABELS.pregnancyStatus[patient.pregnancyStatus]);
    flags.push({
      key: 'hi_rf_intoxication_or_pregnancy',
      textTh: `ปัจจัยเฝ้าระวังพิเศษในการประเมินอาการทางสมอง: ${p7.join(', ')}`,
      risk: 'แอลกอฮอล์/สารเสพติดบดบังการตรวจ Neuro Sign (ต้องตรวจซ้ำถี่หรือพิจารณา CT Brain) ส่วนผู้ป่วยตั้งครรภ์ต้องระวังความปลอดภัยทารกและการบังรังสี',
      triageLevel: (patient.riskAlcohol || patient.riskSedativeSubstance) ? 2 : 3
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP13 / C-AP14 / C-AP15 / C-AP19 / C-AP20 / C-AP21) ---
function updateHeadInjuryOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluateHeadInjuryRedFlags(patient);
  const ageDisplay = (patient.age && patient.age !== 'ไม่ระบุ') ? `${patient.age} ปี` : 'ไม่ระบุอายุ';
  const unitTh = HI_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';
  const eventTimeStr = patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || 'ไม่ได้ระบุ');

  const mechList = (Array.isArray(patient.mechanisms) ? patient.mechanisms : []).map(mKey => {
    const label = HI_LABELS.mechanism[mKey] || mKey;
    if (mKey === 'fall_height') {
      const hLbl = patient.fallHeight ? (HI_LABELS.fallHeight[patient.fallHeight] || patient.fallHeight) : '';
      const hDet = patient.mechHeightText ? ` ${patient.mechHeightText}` : '';
      return `${label}${hLbl || hDet ? ` (${[hLbl, hDet.trim()].filter(Boolean).join(', ')})` : ''}`;
    }
    const detailMap = {
      blunt_object: patient.mechBluntText,
      sports_exercise: patient.mechSportsText,
      fall_after_syncope_seizure: patient.mechSyncopeText,
      traffic_isolated: patient.mechTrafficText,
      assault_isolated: patient.mechAssaultText
    };
    const det = detailMap[mKey];
    return det ? `${label} (${det})` : label;
  });
  if (patient.mechOtherText) mechList.push(patient.mechOtherText);
  const mechStr = mechList.length > 0 ? mechList.join(', ') : 'ไม่ได้ระบุ';

  const isTraffic = Array.isArray(patient.mechanisms) && patient.mechanisms.includes('traffic_isolated');
  const helmetLine = isTraffic
    ? `\n• อุปกรณ์ป้องกันศีรษะ: ${HI_LABELS.helmetStatus[patient.helmetStatus] || 'ไม่ได้ระบุ'}`
    : '';

  const prodLabel = HI_LABELS.prodrome[patient.prodrome] || 'ไม่ได้ระบุ';
  const prodStr = (patient.prodrome === 'present' && patient.prodromeText) ? `${prodLabel} (${patient.prodromeText})` : prodLabel;
  const locStr = HI_LABELS.loc[patient.locDuration] || 'ไม่ได้ระบุ';
  const amnesiaStr = HI_LABELS.amnesia[patient.amnesia] || 'ไม่ได้ระบุ';
  const alertStr = HI_LABELS.alertness[patient.alertness] || 'ไม่ได้ระบุ';

  // 2.1 Location / Side / Wound serialization (C-AP15)
  const locList = (Array.isArray(patient.locations) ? patient.locations : []).map(l => HI_LABELS.location[l] || l);
  if (patient.locOtherText) locList.push(patient.locOtherText);
  const sideList = (Array.isArray(patient.sides) ? patient.sides : []).map(s => HI_LABELS.side[s] || s);
  const woundList = (Array.isArray(patient.woundTypes) ? patient.woundTypes : []).map(w => HI_LABELS.woundType[w] || w);
  const locStrFull = locList.length > 0 ? locList.join(', ') : 'ไม่ได้ระบุ';
  const sideStrFull = sideList.length > 0 ? sideList.join(', ') : 'ไม่ได้ระบุ';
  let woundStrFull = 'ไม่ได้ระบุ';
  if (patient.woundNone) woundStrFull = 'ไม่มีแผลภายนอก';
  else if (woundList.length > 0) woundStrFull = `${woundList.join(', ')}${patient.woundDetailText ? ` (${patient.woundDetailText})` : ''}`;

  const painStr = (patient.painScore !== null && patient.painScore !== undefined && !isNaN(patient.painScore))
    ? `${patient.painScore}/10`
    : 'ไม่ได้ระบุ';

  const positives = [];
  const negatives = [];

  // 2.2 Brain / Neuro Symptoms
  const anyNeuro = Boolean(
    patient.worseningHeadache || patient.nausea || patient.vomiting || patient.seizurePostTrauma ||
    patient.weaknessNumbness || patient.slurredSpeech || patient.blurredDoubleVision || patient.vertigoAtaxia ||
    patient.hiNeuroNone
  );
  if (anyNeuro) {
    if (patient.worseningHeadache) positives.push('ปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
    else negatives.push('ไม่มีปวดศีรษะมากหรือปวดเพิ่มขึ้นเรื่อยๆ');
    if (patient.nausea) positives.push('คลื่นไส้');
    else negatives.push('ไม่มีคลื่นไส้');
    if (patient.vomiting) {
      const vBits = [];
      if (patient.vomitCount) vBits.push(HI_LABELS.vomitCount[patient.vomitCount] || patient.vomitCount);
      if (patient.vomitProjectile) vBits.push('อาเจียนพุ่งรุนแรง');
      positives.push(`อาเจียน${vBits.length ? ` (${vBits.join(', ')})` : ''}`);
    } else negatives.push('ไม่มีอาเจียน');
    if (patient.seizurePostTrauma) positives.push('ชักเกร็งหลังกระแทก');
    else negatives.push('ไม่มีชักเกร็งหลังกระแทก');
    if (patient.weaknessNumbness) positives.push('แขนขาอ่อนแรงหรือชาข้างเดียว');
    else negatives.push('ไม่มีแขนขาอ่อนแรงหรือชาครึ่งซีก');
    if (patient.slurredSpeech) positives.push('พูดไม่ชัด / ลิ้นแข็ง / พูดสับสน');
    else negatives.push('ไม่มีพูดไม่ชัดหรือลิ้นแข็ง');
    if (patient.blurredDoubleVision) positives.push('ตามัว / มองเห็นภาพซ้อน');
    else negatives.push('ไม่มีตามัวหรือเห็นภาพซ้อน');
    if (patient.vertigoAtaxia) positives.push('เวียนศีรษะ / เดินเซทรงตัวไม่ได้');
    else negatives.push('ไม่มีเวียนศีรษะหรือเดินเซ');
  }

  // 2.3 Basilar Skull & C-Spine
  const anyBasilar = Boolean(
    patient.earFluid || patient.noseFluid || patient.raccoonEyes || patient.battleSign ||
    patient.neckPain || patient.limbRadiculopathy || patient.hiBasilarNone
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
    if (patient.neckPain) positives.push('ปวดต้นคอ / กดเจ็บกระดูกคอ');
    else negatives.push('ไม่มีปวดต้นคอหรือกดเจ็บกระดูกคอ');
    if (patient.limbRadiculopathy) positives.push('ชาหรือปวดร้าวลงแขนขา');
    else negatives.push('ไม่มีชาหรือปวดร้าวลงแขนขา');
  }

  // 3.1 Antithrombotics / Brain Surgery / Alcohol / Sedative
  const anyRisk = Boolean(
    patient.riskAnticoag || patient.riskAntiplatelet || patient.riskCoagLiver ||
    patient.riskBrainSurg || patient.riskAlcohol || patient.riskSedativeSubstance ||
    patient.riskUnsureMeds || patient.hiRiskNone
  );
  if (anyRisk) {
    if (patient.riskAnticoag) positives.push(`ใช้ยาต้านการแข็งตัวของเลือด${patient.anticoagText ? ` (${patient.anticoagText})` : ''}`);
    if (patient.riskAntiplatelet) positives.push(`ใช้ยาต้านเกล็ดเลือด${patient.antiplateletText ? ` (${patient.antiplateletText})` : ''}`);
    if (patient.riskCoagLiver) positives.push(`โรคเลือดหยุดยาก / โรคตับแข็ง${patient.coagLiverText ? ` (${patient.coagLiverText})` : ''}`);
    if (patient.riskBrainSurg) positives.push(`เคยผ่าตัดสมอง / ใส่สายระบายน้ำในสมอง${patient.brainSurgText ? ` (${patient.brainSurgText})` : ''}`);
    if (patient.riskAlcohol) positives.push('ดื่มสุรา / แอลกอฮอล์ก่อนเกิดเหตุ');
    if (patient.riskSedativeSubstance) positives.push(`ใช้ยา / สาร / สิ่งเสพติดที่อาจทำให้ง่วงซึม${patient.sedativeText ? ` (${patient.sedativeText})` : ''}`);
    if (patient.riskUnsureMeds) positives.push('ไม่แน่ใจชื่อยาประจำตัวที่ใช้');
    if (patient.hiRiskNone && !patient.riskAnticoag && !patient.riskAntiplatelet && !patient.riskCoagLiver && !patient.riskBrainSurg && !patient.riskAlcohol && !patient.riskSedativeSubstance && !patient.riskUnsureMeds) {
      negatives.push('ปฏิเสธยาละลายลิ่มเลือด โรคเลือดออกง่าย ประวัติผ่าตัดสมอง และการดื่มสุรา/สารเสพติด');
    }
  }

  // 3.2 Tetanus (when open wound selected)
  const hasOpenWound = Array.isArray(patient.woundTypes) && patient.woundTypes.some(w => HI_OPEN_WOUND_VALUES.includes(w));
  const tetLine = hasOpenWound ? `\n• ประวัติวัคซีนบาดทะยัก: ${HI_LABELS.tetanusHx[patient.tetanusHx] || 'ไม่ได้ระบุ'}` : '';

  // 3.3 NPO
  const npoTimeStr = patient.npoTimeUnknown ? 'จำเวลาไม่ได้' : (patient.npoTime || 'ไม่ได้ระบุ');
  const npoDurStr = HI_LABELS.npoDuration[patient.npoDuration] || 'ไม่ได้ระบุ';

  // 3.4 Female (only female, C-AP13 & C-AP19)
  const isFem = isHiFemaleTitle(patient.gender === 'หญิง');
  let femaleLine = '';
  if (isFem) {
    const fBits = [];
    if (patient.pregnancyStatus) fBits.push(HI_LABELS.pregnancyStatus[patient.pregnancyStatus] || 'ไม่แน่ใจสถานะการตั้งครรภ์');
    if (patient.lmpUnknown) fBits.push('LMP: จำไม่ได้');
    else if (patient.lmpDate) fBits.push(`LMP: ${patient.lmpDate}`);
    femaleLine = `\n• ประวัติสตรี: ${fBits.length > 0 ? fBits.join(' | ') : 'ไม่ได้ระบุ'}`;
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = HI_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
บาดเจ็บศีรษะ (${ageDisplay}) เกิดเหตุเมื่อ ${durationText} (เวลาเกิดเหตุ: ${eventTimeStr})

[History of Present Illness (HPI)]
• กลไกและเหตุการณ์: ${mechStr}${helmetLine}
• อาการนำก่อนเกิดเหตุ: ${prodStr}
• การหมดสติ (LOC): ${locStr} | ความทรงจำเหตุการณ์: ${amnesiaStr} | ความรู้สึกตัวขณะนี้: ${alertStr}
• ตำแหน่งบาดเจ็บ: ${locStrFull} | ด้าน: ${sideStrFull} | ลักษณะบาดแผล: ${woundStrFull}
• ระดับความปวดศีรษะ: ${painStr}${tetLine}
• งดน้ำและอาหารล่าสุด (NPO): ${npoTimeStr} (ระยะเวลางด: ${npoDurStr})${femaleLine}

• Pertinent Positives:
${patient.pertinentPositives.map(p => `  - ${p}`).join('\n')}

• Pertinent Negatives:
${patient.pertinentNegatives.map(n => `  - ${n}`).join('\n')}

[Past Medical History & Medications]
• สถานะประวัติ ${typeof getHospitalShortNameTh === 'function' ? getHospitalShortNameTh() : 'รพ.ราชบุรี'}: ${hospLabel}
• โรคประจำตัว (U/D): ${udDisplay}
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

  const defaultNarrative = `ผู้ป่วย [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} มาตรวจด้วยอาการบาดเจ็บศีรษะเพียงตำแหน่งเดียว เกิดเหตุเมื่อ ${durationText} (เวลา ${eventTimeStr}) กลไก: ${mechStr} อาการนำ: ${prodStr} การหมดสติ: ${locStr} ความจำ: ${amnesiaStr} ความรู้สึกตัว: ${alertStr} ตำแหน่ง: ${locStrFull} ด้าน: ${sideStrFull} ลักษณะบาดแผล: ${woundStrFull} ความปวด ${painStr} NPO ล่าสุด: ${npoTimeStr} (${npoDurStr})
อาการสำคัญที่พบ: ${patient.pertinentPositives.join(', ')}
อาการสำคัญที่ปฏิเสธ: ${patient.pertinentNegatives.join(', ')}
ประวัติสุขภาพ: โรคประจำตัว ${udDisplay}, ยาประจำตัว ${medsText}, แพ้ยา ${allergyDisplay}${rfs.length > 0 ? `\n[แจ้งเตือนวิกฤต]: ${rfs.map(rf => rf.textTh).join('; ')}` : ''}`;

  const jsonPayload = {
    '$schema': 'https://json-schema.org/draft/2020-12/schema',
    encounter: {
      hospital_site: (typeof getHospitalNameEn === 'function' ? getHospitalNameEn() : 'Ratchaburi Hospital'),
      queue_id: patient.queue_number || null,
      hn: patient.hn || null,
      patient_name: patient.name || null,
      age: patient.age !== undefined ? patient.age : null,
      gender: patient.gender || null,
      chief_complaint: 'head_injury',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    head_injury_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      event_time: patient.timeUnknown ? 'จำเวลาไม่ได้' : (patient.eventTime || null),
      mechanisms: patient.mechanisms || [],
      fall_height: patient.fallHeight || null,
      helmet_status: isTraffic ? (patient.helmetStatus || null) : null,
      prodrome: patient.prodrome || null,
      loc_duration: patient.locDuration || null,
      amnesia: patient.amnesia || null,
      alertness: patient.alertness || null,
      locations: patient.locations || [],
      sides: patient.sides || [],
      wound_types: patient.woundTypes || [],
      wound_none: Boolean(patient.woundNone),
      pain_score: patient.painScore !== undefined ? patient.painScore : null,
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

// --- 3-Card Head Injury Form HTML (Uniform Typography + Zero Default Bias) ---
const HI_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-sky-100 text-sky-700 p-2 rounded-xl"><i data-lucide="bandage" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ข้อมูลเหตุการณ์ กลไกการบาดเจ็บ การหมดสติ และระดับความรู้สึกตัว</h2>
      <p class="text-xs text-slate-500">เวลาที่เกิดเหตุ ลักษณะเหตุการณ์ อาการนำ การหมดสติ และความทรงจำ</p>
    </div>
  </div>

  <div class="space-y-5">
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์บาดเจ็บศีรษะเกิดขึ้นมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="hiDurationVal" min="1" max="1000" placeholder="เช่น 2" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="hiDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
          <input type="text" id="hiEventTime" data-universal-time="true" placeholder="เช่น 14:30" oninput="if(this.value.trim()){var c=document.getElementById('hiTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
        </div>
        <div>
          ${renderHiOpt({ id: 'hiTimeUnknown', onchange: "handleHiTimeUnknown('hiTimeUnknown','hiEventTime')", title: hiWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>
    </div>

    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 กลไกและสถานที่ขณะเกิดเหตุ (เลือกได้มากกว่า 1 ข้อ):</label>
      ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'hiMechanisms', value: 'fall_same_level', onchange: 'handleHiMechanismChange()', title: hiWrap('หกล้มศีรษะ', 'กระแทกพื้น'), desc: 'ล้มระดับเดียวกัน' },
        { name: 'hiMechanisms', value: 'fall_height', onchange: 'handleHiMechanismChange()', title: hiWrap('ตกจากที่สูง /', 'ตกบันได') },
        { name: 'hiMechanisms', value: 'blunt_object', onchange: 'handleHiMechanismChange()', title: hiWrap('วัตถุแข็งกระแทก /', 'ชนของแข็ง'), desc: 'เช่น ขอบโต๊ะ ประตู ของตกใส่' },
        { name: 'hiMechanisms', value: 'sports_exercise', onchange: 'handleHiMechanismChange()', title: hiWrap('อุบัติเหตุกีฬา /', 'ออกกำลังกาย') },
        { name: 'hiMechanisms', value: 'fall_after_syncope_seizure', onchange: 'handleHiMechanismChange()', title: hiWrap('ล้มกระแทกหลังวูบ /', 'ชักมาก่อน') },
        { name: 'hiMechanisms', value: 'traffic_isolated', onchange: 'handleHiMechanismChange()', title: hiWrap('อุบัติเหตุจราจร', '(เจ็บเฉพาะศีรษะ)') },
        { name: 'hiMechanisms', value: 'assault_isolated', onchange: 'handleHiMechanismChange()', title: hiWrap('ถูกทำร้ายร่างกาย', '(เจ็บเฉพาะศีรษะ)') },
        { id: 'hi_mech_other_chk', onchange: "handleHiSimpleOtherToggle('hi_mech_other_chk','hiMechOtherWrap','hi_mech_other_text')", title: hiWrap('อื่นๆ', '(ระบุสถานที่', 'หรือเหตุการณ์)') }
      ])}

      <div id="hiMechHeightWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
        <span class="block text-xs sm:text-sm font-bold text-slate-800">ระดับความสูงโดยประมาณ (ตกจากที่สูง / ตกบันได):</span>
        ${renderHiGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'hiFallHeight', value: 'lt_1m', title: hiWrap('ต่ำกว่า 1 เมตร', '(< 5 ขั้นบันได)'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'hiFallHeight', value: '1_to_3m', title: hiWrap('1 – 3 เมตร', '(ตกบันได ≥ 5 ขั้น)'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'hiFallHeight', value: 'gt_3m', title: hiWrap('สูงกว่า 3 เมตร'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'hiFallHeight', value: 'unsure', title: hiWrap('ไม่แน่ใจ'), compact: true, bgWhite: true }
        ])}
        <input type="text" id="hi_mech_height_text" placeholder="ระบุลักษณะเหตุการณ์เพิ่มเติม เช่น ตกบันไดบ้าน 6 ขั้น..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>

      <div id="hiMechBluntWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (วัตถุแข็งกระแทก / ชนของแข็ง):</label>
        <input type="text" id="hi_mech_blunt_text" placeholder="เช่น เดินชนขอบตู้ ล้มฟาดขอบโต๊ะ เหล็กตกใส่..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="hiMechSportsWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (อุบัติเหตุกีฬา / ออกกำลังกาย):</label>
        <input type="text" id="hi_mech_sports_text" placeholder="เช่น ศีรษะชนกันขณะเล่นฟุตบอล ล้มขณะปั่นจักรยาน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="hiMechSyncopeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (ล้มกระแทกหลังวูบ / ชักมาก่อน):</label>
        <input type="text" id="hi_mech_syncope_text" placeholder="เช่น หน้ามืดยืนอยู่ในห้องน้ำแล้วล้มฟาดพื้น..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="hiMechTrafficWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (อุบัติเหตุจราจร):</label>
        <input type="text" id="hi_mech_traffic_text" placeholder="เช่น รถจักรยานยนต์ล้มเอง ความเร็วต่ำ กระแทกเฉพาะศีรษะ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="hiHelmetWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700">การสวมอุปกรณ์ป้องกันศีรษะขณะเกิดอุบัติเหตุจราจร:</span>
        ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'hiHelmetStatus', value: 'worn', title: hiWrap('สวมหมวกกันน็อก /', 'หมวกนิรภัย'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'hiHelmetStatus', value: 'not_worn', title: hiWrap('ไม่ได้สวม'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'hiHelmetStatus', value: 'not_applicable', title: hiWrap('ไม่เกี่ยวข้อง'), compact: true, bgWhite: true }
        ])}
      </div>
      <div id="hiMechAssaultWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุลักษณะเหตุการณ์ (ถูกทำร้ายร่างกาย):</label>
        <input type="text" id="hi_mech_assault_text" placeholder="เช่น ถูกตีด้วยของแข็งบริเวณขมับซ้าย..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="hiMechOtherWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <input type="text" id="hi_mech_other_text" placeholder="ระบุสถานที่หรือเหตุการณ์ขณะศีรษะกระแทก..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="space-y-2.5">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 อาการผิดปกตินำก่อนเกิดเหตุ:</label>
      ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'hiProdrome', value: 'none', onchange: 'handleHiProdromeChange()', title: hiWrap('ไม่มีอาการนำ', 'ก่อนเกิดเหตุ') },
        { kind: 'radio', name: 'hiProdrome', value: 'present', onchange: 'handleHiProdromeChange()', title: hiWrap('มีอาการนำ', 'ก่อนเกิดเหตุ', '(หน้ามืด ใจสั่น', 'อ่อนแรง ชัก)') },
        { kind: 'radio', name: 'hiProdrome', value: 'unknown', onchange: 'handleHiProdromeChange()', title: hiWrap('จำไม่ได้ / ไม่ทราบ') }
      ])}
      <div id="hiProdromeDetailWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุอาการผิดปกติก่อนล้ม:</label>
        <input type="text" id="hi_prodrome_text" placeholder="เช่น รู้สึกหน้ามืดตาลาย ใจสั่น แขนขาอ่อนแรง หรือชักเกร็งก่อนล้ม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="space-y-4">
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 การหมดสติหลังศีรษะกระแทก:</span>
        ${renderHiGrid('grid-cols-2 sm:grid-cols-4', [
          { kind: 'radio', name: 'hiLoc', value: 'none', title: hiWrap('ไม่หมดสติเลย') },
          { kind: 'radio', name: 'hiLoc', value: 'lt_5m', title: hiWrap('หมดสติชั่วครู่', '(< 5 นาที)') },
          { kind: 'radio', name: 'hiLoc', value: 'gte_5m', title: hiWrap('หมดสตินาน', '(≥ 5 นาที)') },
          { kind: 'radio', name: 'hiLoc', value: 'unsure', title: hiWrap('ไม่แน่ใจ /', 'ไม่มีคนเห็น') }
        ])}
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ความทรงจำเกี่ยวกับเหตุการณ์:</span>
        ${renderHiGrid('grid-cols-2 sm:grid-cols-4', [
          { kind: 'radio', name: 'hiAmnesia', value: 'complete', title: hiWrap('จำเหตุการณ์', 'ได้ครบถ้วน') },
          { kind: 'radio', name: 'hiAmnesia', value: 'retrograde', title: hiWrap('จำช่วงก่อน', 'เกิดเหตุไม่ได้') },
          { kind: 'radio', name: 'hiAmnesia', value: 'anterograde', title: hiWrap('จำขณะหรือหลัง', 'กระแทกไม่ได้') },
          { kind: 'radio', name: 'hiAmnesia', value: 'repetitive_confused', title: hiWrap('ถามซ้ำๆ /', 'สับสนจำไม่ได้') }
        ])}
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ระดับความรู้สึกตัวในขณะนี้:</span>
        ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'hiAlertness', value: 'alert', title: hiWrap('รู้สึกตัวดี', 'พูดคุยโต้ตอบปกติ') },
          { kind: 'radio', name: 'hiAlertness', value: 'confused_slow', title: hiWrap('มึนงง สับสน /', 'ตอบสนองช้าลง') },
          { kind: 'radio', name: 'hiAlertness', value: 'drowsy_unresponsive', title: hiWrap('ซึมลงเรื่อยๆ /', 'ปลุกตื่นยาก') }
        ])}
      </div>
    </div>
  </div>
</div>`;

const HI_CARD2_HTML = `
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
      ${renderHiGrid('grid-cols-2 sm:grid-cols-3', [
        { name: 'hiLocation', value: 'forehead', title: hiWrap('หน้าผาก') },
        { name: 'hiLocation', value: 'temple', title: hiWrap('ขมับ') },
        { name: 'hiLocation', value: 'crown', title: hiWrap('กลางศีรษะ') },
        { name: 'hiLocation', value: 'occiput', title: hiWrap('ท้ายทอย') },
        { name: 'hiLocation', value: 'face_ear_nose_mouth', title: hiWrap('ใบหน้า / หู /', 'จมูก / ปาก') },
        { id: 'hi_loc_other_chk', onchange: "handleHiSimpleOtherToggle('hi_loc_other_chk','hiLocOtherWrap','hi_loc_other_text')", title: hiWrap('ตำแหน่งอื่นๆ', 'บริเวณศีรษะ') }
      ])}
      <div id="hiLocOtherWrap" class="hidden mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <input type="text" id="hi_loc_other_text" placeholder="ระบุตำแหน่งอื่นๆ บนศีรษะ..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>

    <div class="pt-3 border-t border-slate-100">
      <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ด้าน / ข้าง:</span>
      ${renderHiGrid('grid-cols-2 sm:grid-cols-4', [
        { name: 'hiSide', value: 'left', title: hiWrap('ข้างซ้าย') },
        { name: 'hiSide', value: 'right', title: hiWrap('ข้างขวา') },
        { name: 'hiSide', value: 'midline', title: hiWrap('ตรงกลาง') },
        { name: 'hiSide', value: 'bilateral', title: hiWrap('ทั้งสองข้าง') }
      ])}
    </div>

    <div class="pt-3 border-t border-slate-100 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs sm:text-sm font-semibold text-slate-700">ลักษณะบาดแผลและเลือดออก:</span>
        <label class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer transition">
          <input type="checkbox" id="hi_wound_none" onchange="handleHiWoundNoneChange()" class="h-3.5 w-3.5 text-medical-600 focus:ring-medical-500 rounded flex-shrink-0">
          <span class="ml-2 text-xs font-semibold text-slate-800 leading-snug">${hiWrap('ไม่มีแผลภายนอก')}</span>
        </label>
      </div>
      ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'hiWoundType', value: 'swelling_bruise', onchange: 'handleHiWoundItemChange()', title: hiWrap('บวมโน / ฟกช้ำ') },
        { name: 'hiWoundType', value: 'abrasion', onchange: 'handleHiWoundItemChange()', title: hiWrap('แผลถลอก') },
        { name: 'hiWoundType', value: 'laceration', onchange: 'handleHiWoundItemChange()', title: hiWrap('แผลฉีกขาด / แผลแตก') },
        { name: 'hiWoundType', value: 'active_bleeding', onchange: 'handleHiWoundItemChange()', title: hiWrap('เลือดยังไหลไม่หยุด') },
        { name: 'hiWoundType', value: 'depressed_open_fb', onchange: 'handleHiWoundItemChange()', title: hiWrap('คลำได้รอยยุบ /', 'กระดูกโผล่ /', 'สิ่งปักคา') }
      ])}
      <div id="hiWoundDetailWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุรายละเอียดบาดแผล ขนาด ความลึก หรือสิ่งปักคา (ถ้ามี):</label>
        <input type="text" id="hi_wound_detail_text" placeholder="เช่น แผลแตกยาวประมาณ 4 ซม. ยังมีเลือดซึม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>

  <!-- 2.2 อาการทางสมองและระบบประสาท -->
  <div class="pb-4 border-b border-slate-100">
    ${renderHiSysHeader('brain', 'text-rose-600', '2.2 อาการทางสมองและระบบประสาท', {
      id: 'hi_sx_neuro_none',
      label: hiWrap('ไม่มีอาการในหมวดนี้'),
      onchange: "handleHiGroupNone('hi_sx_neuro_none',['hi_sx_worsening_headache','hi_sx_nausea','hi_sx_vomiting','hi_sx_seizure','hi_sx_weakness_numbness','hi_sx_slurred_speech','hi_sx_blurred_double_vision','hi_sx_vertigo_ataxia'],[{wrap:'hiVomitBranch',clearRadios:['hiVomitCount'],clearChecks:['hi_vomit_projectile']}])"
    })}
    ${renderHiGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'hi_sx_worsening_headache', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_worsening_headache')", title: hiWrap('ปวดศีรษะมากหรือ', 'ปวดเพิ่มขึ้นเรื่อยๆ') },
      { id: 'hi_sx_nausea', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_nausea')", title: hiWrap('คลื่นไส้') },
      { id: 'hi_sx_vomiting', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_vomiting','hiVomitBranch',{radios:['hiVomitCount'],checks:['hi_vomit_projectile']})", title: hiWrap('อาเจียน') },
      { id: 'hi_sx_seizure', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_seizure')", title: hiWrap('ชักเกร็งหลังกระแทก') },
      { id: 'hi_sx_weakness_numbness', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_weakness_numbness')", title: hiWrap('แขนขาอ่อนแรง', 'หรือชาข้างเดียว') },
      { id: 'hi_sx_slurred_speech', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_slurred_speech')", title: hiWrap('พูดไม่ชัด /', 'ลิ้นแข็ง / พูดสับสน') },
      { id: 'hi_sx_blurred_double_vision', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_blurred_double_vision')", title: hiWrap('ตามัว /', 'มองเห็นภาพซ้อน') },
      { id: 'hi_sx_vertigo_ataxia', onchange: "handleHiItemToggle('hi_sx_neuro_none','hi_sx_vertigo_ataxia')", title: hiWrap('เวียนศีรษะ /', 'เดินเซทรงตัวไม่ได้') }
    ])}

    <div id="hiVomitBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <span class="block text-xs sm:text-sm font-bold text-slate-800">รายละเอียดการอาเจียนหลังเกิดเหตุ:</span>
      ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'hiVomitCount', value: 'once', title: hiWrap('อาเจียน 1 ครั้ง'), compact: true, bgWhite: true },
        { kind: 'radio', name: 'hiVomitCount', value: 'gte_2', title: hiWrap('อาเจียนตั้งแต่', '2 ครั้งขึ้นไป'), compact: true, bgWhite: true },
        { id: 'hi_vomit_projectile', title: hiWrap('อาเจียนพุ่งรุนแรง'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.3 สัญญาณบริเวณหู จมูก เบ้าตา และลำคอ -->
  <div class="pb-4 border-b border-slate-100">
    ${renderHiSysHeader('shield-alert', 'text-amber-600', '2.3 สัญญาณบริเวณหู จมูก เบ้าตา และลำคอ', {
      id: 'hi_sx_basilar_none',
      label: hiWrap('ไม่มีอาการในหมวดนี้'),
      onchange: "handleHiGroupNone('hi_sx_basilar_none',['hi_sx_ear_fluid','hi_sx_nose_fluid','hi_sx_raccoon_eyes','hi_sx_battle_sign','hi_sx_neck_pain','hi_sx_limb_radiculopathy'])"
    })}
    ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'hi_sx_ear_fluid', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_ear_fluid')", title: hiWrap('เลือดหรือน้ำใส', 'ไหลออกจากหู') },
      { id: 'hi_sx_nose_fluid', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_nose_fluid')", title: hiWrap('เลือดหรือน้ำใส', 'ไหลออกจากจมูก') },
      { id: 'hi_sx_raccoon_eyes', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_raccoon_eyes')", title: hiWrap('รอยช้ำรอบดวงตา', 'ทั้งสองข้าง') },
      { id: 'hi_sx_battle_sign', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_battle_sign')", title: hiWrap('รอยช้ำหลังใบหู') },
      { id: 'hi_sx_neck_pain', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_neck_pain')", title: hiWrap('ปวดต้นคอ /', 'กดเจ็บกระดูกคอ') },
      { id: 'hi_sx_limb_radiculopathy', onchange: "handleHiItemToggle('hi_sx_basilar_none','hi_sx_limb_radiculopathy')", title: hiWrap('ชาหรือปวดร้าว', 'ลงแขนขา') }
    ])}
  </div>

  <!-- 2.4 ระดับความปวดศีรษะ 0-10 (Zero Default Bias) -->
  <div class="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">2.4 ระดับความปวดศีรษะในขณะนี้ (0 – 10):</label>
      <div class="flex items-center space-x-2">
        <span id="hiPainScoreBadge" class="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all">
          <span id="hiPainScoreEmoji" class="text-base">⚪</span>
          <span id="hiPainScoreText">ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
        </span>
        <button type="button" id="hiPainScoreClearBtn" onclick="clearHiPainScore()" class="text-xs text-slate-500 hover:text-medical-700 underline hidden transition">ล้างค่า</button>
      </div>
    </div>
    <div class="px-1 pt-1">
      <input type="range" id="hiPainScore" min="0" max="10" value="0" step="1" oninput="handleHiPainScoreChange(this.value)" class="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600 focus:outline-none focus:ring-2 focus:ring-medical-500">
    </div>
    <div class="grid grid-cols-5 text-center text-xs pt-1 gap-1 text-slate-500 font-medium">
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setHiPainScore(0)"><span class="text-lg sm:text-xl block">😊</span><span>0: สบายดี</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setHiPainScore(2)"><span class="text-lg sm:text-xl block">🙂</span><span>1–3: เล็กน้อย</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setHiPainScore(5)"><span class="text-lg sm:text-xl block">😐</span><span>4–6: ปานกลาง</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setHiPainScore(8)"><span class="text-lg sm:text-xl block">😣</span><span>7–9: ปวดมาก</span></div>
      <div class="cursor-pointer hover:text-medical-600 transition" onclick="setHiPainScore(10)"><span class="text-lg sm:text-xl block">😭</span><span>10: ปวดที่สุด</span></div>
    </div>
  </div>
</div>`;

const HI_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติยาละลายลิ่มเลือด วัคซีนบาดทะยัก การงดน้ำอาหาร ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ยาที่มีผลต่อการแข็งตัวของเลือด แอลกอฮอล์ วัคซีน เวลางดอาหาร และอาการเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ยาละลายลิ่มเลือด โรคเลือดออกง่าย ประวัติผ่าตัดสมอง และแอลกอฮอล์/สารที่อาจทำให้ง่วงซึม -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderHiSysHeader('pill', 'text-indigo-600', '3.1 ยาละลายลิ่มเลือด โรคเลือดออกง่าย ประวัติผ่าตัดสมอง และแอลกอฮอล์/สารที่อาจทำให้ง่วงซึม', {
      id: 'hi_risk_none',
      label: hiWrap('ไม่มีประวัติ', 'ในหมวดนี้'),
      onchange: "handleHiGroupNone('hi_risk_none',['hi_risk_anticoag','hi_risk_antiplatelet','hi_risk_coag_liver','hi_risk_brain_surg','hi_risk_alcohol','hi_risk_sedative_substance','hi_risk_unsure_meds'],[{wrap:'hiAnticoagWrap',clearInputs:['hi_anticoag_text']},{wrap:'hiAntiplateletWrap',clearInputs:['hi_antiplatelet_text']},{wrap:'hiCoagLiverWrap',clearInputs:['hi_coag_liver_text']},{wrap:'hiBrainSurgWrap',clearInputs:['hi_brain_surg_text']},{wrap:'hiSedativeWrap',clearInputs:['hi_sedative_text']}])"
    })}
    ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'hi_risk_anticoag', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_anticoag','hiAnticoagWrap',{inputs:['hi_anticoag_text']})", title: hiWrap('ใช้ยาต้านการแข็งตัว', 'ของเลือด'), desc: 'เช่น Warfarin (วาร์ฟาริน), Rivaroxaban (Xarelto), Apixaban (Eliquis), Dabigatran (Pradaxa)' },
      { id: 'hi_risk_antiplatelet', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_antiplatelet','hiAntiplateletWrap',{inputs:['hi_antiplatelet_text']})", title: hiWrap('ใช้ยาต้านเกล็ดเลือด'), desc: 'เช่น Aspirin (แอสไพริน), Clopidogrel (Plavix), Ticagrelor (Brilinta)' },
      { id: 'hi_risk_coag_liver', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_coag_liver','hiCoagLiverWrap',{inputs:['hi_coag_liver_text']})", title: hiWrap('โรคเลือดหยุดยาก /', 'โรคตับแข็ง') },
      { id: 'hi_risk_brain_surg', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_brain_surg','hiBrainSurgWrap',{inputs:['hi_brain_surg_text']})", title: hiWrap('เคยผ่าตัดสมอง /', 'ใส่สายระบายน้ำ', 'ในสมอง') },
      { id: 'hi_risk_alcohol', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_alcohol')", title: hiWrap('ดื่มสุรา /', 'แอลกอฮอล์', 'ก่อนเกิดเหตุ') },
      { id: 'hi_risk_sedative_substance', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_sedative_substance','hiSedativeWrap',{inputs:['hi_sedative_text']})", title: hiWrap('ใช้ยา / สาร /', 'สิ่งเสพติดที่อาจ', 'ทำให้ง่วงซึม') },
      { id: 'hi_risk_unsure_meds', onchange: "handleHiItemToggle('hi_risk_none','hi_risk_unsure_meds')", title: hiWrap('ไม่แน่ใจชื่อยา', 'ประจำตัวที่ใช้') }
    ])}
    <div id="hiAnticoagWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาต้านการแข็งตัวของเลือดที่รับประทานอยู่:</label>
      <input type="text" id="hi_anticoag_text" placeholder="เช่น Warfarin 3 mg, Rivaroxaban..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="hiAntiplateletWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาต้านเกล็ดเลือดที่รับประทานอยู่:</label>
      <input type="text" id="hi_antiplatelet_text" placeholder="เช่น Aspirin 81 mg, Clopidogrel..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="hiCoagLiverWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคเลือดหยุดยากหรือโรคตับที่เป็นอยู่:</label>
      <input type="text" id="hi_coag_liver_text" placeholder="เช่น เกล็ดเลือดต่ำ โรคตับแข็ง ฮีโมฟีเลีย..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="hiBrainSurgWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุประวัติการผ่าตัดสมองหรืออุปกรณ์ที่ใส่:</label>
      <input type="text" id="hi_brain_surg_text" placeholder="เช่น เคยผ่าตัดเลือดคั่งในสมอง ใส่สายระบายน้ำ (VP Shunt)..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="hiSedativeWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยา สาร หรือสิ่งเสพติดที่ได้รับ:</label>
      <input type="text" id="hi_sedative_text" placeholder="เช่น ยานอนหลับ ยาแก้แพ้ชนิดง่วง ยาคลายกล้ามเนื้อ กัญชา น้ำกระท่อม..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ประวัติวัคซีนป้องกันบาดทะยัก (แสดงเฉพาะเมื่อเลือกมีแผลเปิดหรือเลือดออกในข้อ 2.1) -->
  <div id="hiTetanusSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="syringe" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.2 ประวัติวัคซีนป้องกันบาดทะยัก (เนื่องจากมีแผลเปิดหรือเลือดออก)</h3>
    </div>
    ${renderHiGrid('grid-cols-1 sm:grid-cols-2', [
      { kind: 'radio', name: 'hiTetanusHx', value: 'within_5_years', title: hiWrap('ฉีดกระตุ้น', 'ภายใน 5 ปี'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน และเข็มสุดท้ายหรือกระตุ้นไม่เกิน 5 ปี', compact: true },
      { kind: 'radio', name: 'hiTetanusHx', value: '5_to_10_years', title: hiWrap('ฉีดล่าสุด', '5–10 ปีก่อน'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน และเข็มสุดท้ายหรือกระตุ้นอยู่ในช่วง 5–10 ปี', compact: true },
      { kind: 'radio', name: 'hiTetanusHx', value: 'more_than_10_years', title: hiWrap('ฉีดครบ', 'เกิน 10 ปีแล้ว'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน แต่เข็มสุดท้ายหรือกระตุ้นเกิน 10 ปีแล้ว', compact: true },
      { kind: 'radio', name: 'hiTetanusHx', value: 'never_or_unsure', title: hiWrap('ไม่เคยฉีด /', 'ไม่แน่ใจ'), desc: 'ไม่เคยฉีดครบ 3 เข็ม หรือจำประวัติการฉีดไม่ได้', compact: true }
    ])}
  </div>

  <!-- 3.3 เวลางดน้ำและอาหารครั้งสุดท้าย (NPO Time) -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="clock" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.3 เวลางดน้ำและอาหารครั้งสุดท้าย (NPO Time)</h3>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">เวลาที่รับประทานอาหารหรือดื่มน้ำล่าสุด (24 ชม.):</span>
        <input type="text" id="hiNpoTime" data-universal-time="true" placeholder="เช่น 12:00" oninput="if(this.value.trim()){var c=document.getElementById('hiNpoTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderHiOpt({ id: 'hiNpoTimeUnknown', onchange: "handleHiTimeUnknown('hiNpoTimeUnknown','hiNpoTime')", title: hiWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
    <div>
      <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาที่งดน้ำ/อาหารโดยประมาณ:</span>
      ${renderHiGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'hiNpoDuration', value: 'lt_2h', title: hiWrap('น้อยกว่า 2 ชม.'), compact: true },
        { kind: 'radio', name: 'hiNpoDuration', value: '2_to_6h', title: hiWrap('2 – 6 ชม.'), compact: true },
        { kind: 'radio', name: 'hiNpoDuration', value: 'gt_6h', title: hiWrap('มากกว่า 6 ชม.'), compact: true }
      ])}
    </div>
  </div>

  <!-- 3.4 ประวัติสตรี (C-AP13) -->
  <div id="hiFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    ${renderHiSysHeader('calendar', 'text-pink-600', '3.4 ประวัติสตรี', {
      kind: 'radio',
      id: 'hi_preg_none',
      name: 'hiPregnancyStatus',
      value: 'not_pregnant',
      label: hiWrap('ไม่ได้ตั้งครรภ์'),
      onchange: ''
    })}
    ${renderHiGrid('grid-cols-1 sm:grid-cols-2', [
      { kind: 'radio', name: 'hiPregnancyStatus', value: 'suspected_or_missed', title: hiWrap('ขาดประจำเดือน /', 'สงสัยตั้งครรภ์'), compact: true },
      { kind: 'radio', name: 'hiPregnancyStatus', value: 'confirmed_pregnant', title: hiWrap('ยืนยันกำลังตั้งครรภ์'), compact: true },
      { kind: 'radio', name: 'hiPregnancyStatus', value: 'menopause_or_hysterectomy', title: hiWrap('วัยหมดประจำเดือน', '/ ผ่าตัดมดลูก'), compact: true },
      { kind: 'radio', name: 'hiPregnancyStatus', value: 'unknown', title: hiWrap('ไม่ทราบ'), compact: true }
    ])}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">วันที่ประจำเดือนมาครั้งสุดท้าย (LMP):</span>
        <input type="text" id="hiLmpDate" data-universal-date="true" placeholder="dd/mm/yyyy" oninput="if(this.value.trim()){var c=document.getElementById('hiLmpUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderHiOpt({ id: 'hiLmpUnknown', onchange: 'handleHiLmpUnknown()', title: hiWrap('จำไม่ได้'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.5 อาการอื่นๆ ที่ต้องการแจ้งเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.5 อาการอื่นๆ ที่ผู้ป่วยหรือญาติต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="hi_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเหตุการณ์เพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const HI_FORM_HTML = `
<div id="headInjuryQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="head_injury">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำและขอบเขตการใช้แบบประเมิน:</p>
        <p>1. <strong>ขอบเขตการใช้แบบประเมิน:</strong> แบบประเมินนี้ใช้เฉพาะกรณี <strong>บาดเจ็บที่ศีรษะเพียงตำแหน่งเดียว</strong> เท่านั้น หากมีการบาดเจ็บร่วมในส่วนอื่นของร่างกาย กรุณากลับไปเลือกอาการนำ <strong>อุบัติเหตุจราจร / พลัดตกหกล้ม / ถูกทำร้ายร่างกาย</strong></p>
        <p>2. <strong>ข้อควรปฏิบัติระหว่างรอตรวจ:</strong> กรุณาพักนิ่งๆ หลีกเลี่ยงการเคลื่อนไหวศีรษะและลำคอ งดน้ำและอาหารชั่วคราวจนกว่าแพทย์จะประเมิน หากมีเลือดออกให้ใช้ผ้าสะอาดกดเบาๆ โดยไม่กดแรงบริเวณที่สงสัยกระดูกยุบ และหากมีอาการซึมลง อาเจียน ปวดศีรษะรุนแรงขึ้น ชัก หรือแขนขาอ่อนแรง กรุณาแจ้งพยาบาลทันที</p>
      </div>
    </div>
  </div>
  ${HI_CARD1_HTML}
  ${HI_CARD2_HTML}
  ${HI_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'head_injury',
  recordCc: 'head_injury',
  titleTh: 'บาดเจ็บศีรษะ',
  titleEn: 'Head injury / Head trauma',
  icon: 'bandage',
  sectionDomId: 'headInjuryQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="bandage" class="w-3.5 h-3.5 mr-1 text-sky-600"></i> CC: บาดเจ็บศีรษะ',
  dateFields: ['hiLmpDate'],
  timeFields: ['hiEventTime', 'hiNpoTime'],
  branchIds: [
    'hiMechHeightWrap', 'hiMechBluntWrap', 'hiMechSportsWrap', 'hiMechSyncopeWrap',
    'hiMechTrafficWrap', 'hiHelmetWrap', 'hiMechAssaultWrap', 'hiMechOtherWrap',
    'hiProdromeDetailWrap', 'hiLocOtherWrap', 'hiWoundDetailWrap', 'hiVomitBranch',
    'hiAnticoagWrap', 'hiAntiplateletWrap', 'hiCoagLiverWrap', 'hiBrainSurgWrap', 'hiSedativeWrap',
    'hiTetanusSection', 'hiFemaleSection'
  ],
  inputIdsToClear: [
    'hiDurationVal', 'hiEventTime', 'hi_mech_height_text', 'hi_mech_blunt_text',
    'hi_mech_sports_text', 'hi_mech_syncope_text', 'hi_mech_traffic_text', 'hi_mech_assault_text',
    'hi_mech_other_text', 'hi_prodrome_text', 'hi_loc_other_text', 'hi_wound_detail_text',
    'hi_anticoag_text', 'hi_antiplatelet_text', 'hi_coag_liver_text', 'hi_brain_surg_text',
    'hi_sedative_text', 'hiNpoTime', 'hiLmpDate', 'hi_other_free'
  ],
  formHtml: HI_FORM_HTML,

  algorithm: {
    id: 'head_injury',
    schemaCode: 'head_injury',
    titleTh: 'บาดเจ็บศีรษะ',
    titleEn: 'Head injury / Head trauma',
    triageLevelRules: [
      { level: 1, criteria: 'Drowsy/unresponsive or depressed/open/basilar skull fracture signs (CSF/blood ear or nose, Raccoon eyes, Battle sign) or post-traumatic seizure/focal neuro deficit' },
      { level: 2, criteria: 'LOC >= 5m or confused/slow, vomiting >= 2/projectile, worsening headache, anticoagulant/coagulopathy/VP shunt/elderly >= 65 with symptoms, dangerous fall >= 1m/traffic/assault/amnesia/C-spine tenderness, active scalp bleed or syncope prodrome, alcohol/sedative intoxication' },
      { level: 4, criteria: 'Isolated minor head bump, no open wound/LOC/amnesia/neuro signs/anticoagulants, alert, zero red flags' }
    ]
  },

  onTitleChange(arg) {
    syncHiFemaleSection(isHiFemaleTitle(arg));
  },

  onSelectForm() {
    syncHiFemaleSection(isHiFemaleTitle());
  },

  onActivate(patient) {
    syncHiFemaleSection(patient ? isHiFemaleTitle(patient.gender === 'หญิง') : isHiFemaleTitle());
  },

  resetForm() {
    ['hiFallHeight', 'hiHelmetStatus', 'hiProdrome', 'hiLoc', 'hiAmnesia', 'hiAlertness', 'hiVomitCount', 'hiTetanusHx', 'hiNpoDuration', 'hiPregnancyStatus'].forEach(n => setHiRadioVal(n, ''));
    ['hiMechanisms', 'hiLocation', 'hiSide', 'hiWoundType'].forEach(n => setHiCheckboxGroup(n, []));
    clearHiChecks([
      'hiTimeUnknown', 'hi_mech_other_chk', 'hi_loc_other_chk', 'hi_wound_none',
      'hi_sx_neuro_none', 'hi_sx_worsening_headache', 'hi_sx_nausea', 'hi_sx_vomiting',
      'hi_vomit_projectile', 'hi_sx_seizure', 'hi_sx_weakness_numbness', 'hi_sx_slurred_speech',
      'hi_sx_blurred_double_vision', 'hi_sx_vertigo_ataxia',
      'hi_sx_basilar_none', 'hi_sx_ear_fluid', 'hi_sx_nose_fluid', 'hi_sx_raccoon_eyes',
      'hi_sx_battle_sign', 'hi_sx_neck_pain', 'hi_sx_limb_radiculopathy',
      'hi_risk_none', 'hi_risk_anticoag', 'hi_risk_antiplatelet', 'hi_risk_coag_liver',
      'hi_risk_brain_surg', 'hi_risk_alcohol', 'hi_risk_sedative_substance', 'hi_risk_unsure_meds',
      'hiNpoTimeUnknown', 'hiLmpUnknown'
    ]);
    this.branchIds.forEach(bId => toggleHiBranch(bId, false));
    clearHiInputs(this.inputIdsToClear);
    const durUnit = document.getElementById('hiDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    clearHiPainScore();
    syncHiFemaleSection(false);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const rawDur = parseFloat(val('hiDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('hiDurationUnit')?.value || 'hours';
    const timeUnknown = chk('hiTimeUnknown');

    const mechanisms = getHiCheckedVals('hiMechanisms');
    const isTraffic = mechanisms.includes('traffic_isolated');
    const prodrome = getHiRadioVal('hiProdrome') || '';

    const woundNone = chk('hi_wound_none');
    const woundTypes = woundNone ? [] : getHiCheckedVals('hiWoundType');
    const hasOpenWound = woundTypes.some(w => HI_OPEN_WOUND_VALUES.includes(w));

    const vomiting = chk('hi_sx_vomiting');
    const riskAnticoag = chk('hi_risk_anticoag');
    const riskAntiplatelet = chk('hi_risk_antiplatelet');
    const riskCoagLiver = chk('hi_risk_coag_liver');
    const riskBrainSurg = chk('hi_risk_brain_surg');
    const riskSedativeSubstance = chk('hi_risk_sedative_substance');

    const npoTimeUnknown = chk('hiNpoTimeUnknown');
    const isFem = isHiFemaleTitle(ctx.gender === 'หญิง');
    const lmpUnknown = isFem && chk('hiLmpUnknown');

    const painRaw = parseInt(document.getElementById('hiPainScore')?.value || '0', 10);
    const painScore = (hiPainScoreTouched && !isNaN(painRaw)) ? painRaw : null;

    const p = {
      id: ctx.recordId || `case-${Date.now()}`,
      queue_number: ctx.queueNumber || 'ER-NEW',
      hn: ctx.randomHn || '-',
      name: ctx.patientName || 'ไม่ระบุชื่อ',
      age: ageVal,
      ageUnit,
      weightKg: ctx.weightKg !== undefined ? ctx.weightKg : null,
      gender: ctx.gender || 'ไม่ระบุ',
      chief_complaint: 'head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      timeUnknown,
      eventTime: timeUnknown ? '' : val('hiEventTime'),
      mechanisms,
      fallHeight: mechanisms.includes('fall_height') ? (getHiRadioVal('hiFallHeight') || '') : '',
      mechHeightText: mechanisms.includes('fall_height') ? val('hi_mech_height_text') : '',
      mechBluntText: mechanisms.includes('blunt_object') ? val('hi_mech_blunt_text') : '',
      mechSportsText: mechanisms.includes('sports_exercise') ? val('hi_mech_sports_text') : '',
      mechSyncopeText: mechanisms.includes('fall_after_syncope_seizure') ? val('hi_mech_syncope_text') : '',
      mechTrafficText: isTraffic ? val('hi_mech_traffic_text') : '',
      helmetStatus: isTraffic ? (getHiRadioVal('hiHelmetStatus') || '') : '',
      mechAssaultText: mechanisms.includes('assault_isolated') ? val('hi_mech_assault_text') : '',
      mechOtherText: chk('hi_mech_other_chk') ? val('hi_mech_other_text') : '',
      prodrome,
      prodromeText: prodrome === 'present' ? val('hi_prodrome_text') : '',
      locDuration: getHiRadioVal('hiLoc') || '',
      amnesia: getHiRadioVal('hiAmnesia') || '',
      alertness: getHiRadioVal('hiAlertness') || '',
      locations: getHiCheckedVals('hiLocation'),
      locOtherText: chk('hi_loc_other_chk') ? val('hi_loc_other_text') : '',
      sides: getHiCheckedVals('hiSide'),
      woundNone,
      woundTypes,
      woundDetailText: woundTypes.length > 0 ? val('hi_wound_detail_text') : '',
      hiNeuroNone: chk('hi_sx_neuro_none'),
      worseningHeadache: chk('hi_sx_worsening_headache'),
      nausea: chk('hi_sx_nausea'),
      vomiting,
      vomitCount: vomiting ? (getHiRadioVal('hiVomitCount') || '') : '',
      vomitProjectile: vomiting && chk('hi_vomit_projectile'),
      seizurePostTrauma: chk('hi_sx_seizure'),
      weaknessNumbness: chk('hi_sx_weakness_numbness'),
      slurredSpeech: chk('hi_sx_slurred_speech'),
      blurredDoubleVision: chk('hi_sx_blurred_double_vision'),
      vertigoAtaxia: chk('hi_sx_vertigo_ataxia'),
      hiBasilarNone: chk('hi_sx_basilar_none'),
      earFluid: chk('hi_sx_ear_fluid'),
      noseFluid: chk('hi_sx_nose_fluid'),
      raccoonEyes: chk('hi_sx_raccoon_eyes'),
      battleSign: chk('hi_sx_battle_sign'),
      neckPain: chk('hi_sx_neck_pain'),
      limbRadiculopathy: chk('hi_sx_limb_radiculopathy'),
      painScore,
      hiRiskNone: chk('hi_risk_none'),
      riskAnticoag,
      anticoagText: riskAnticoag ? val('hi_anticoag_text') : '',
      riskAntiplatelet,
      antiplateletText: riskAntiplatelet ? val('hi_antiplatelet_text') : '',
      riskCoagLiver,
      coagLiverText: riskCoagLiver ? val('hi_coag_liver_text') : '',
      riskBrainSurg,
      brainSurgText: riskBrainSurg ? val('hi_brain_surg_text') : '',
      riskAlcohol: chk('hi_risk_alcohol'),
      riskSedativeSubstance,
      sedativeText: riskSedativeSubstance ? val('hi_sedative_text') : '',
      riskUnsureMeds: chk('hi_risk_unsure_meds'),
      tetanusHx: hasOpenWound ? (getHiRadioVal('hiTetanusHx') || '') : '',
      npoTimeUnknown,
      npoTime: npoTimeUnknown ? '' : val('hiNpoTime'),
      npoDuration: getHiRadioVal('hiNpoDuration') || '',
      pregnancyStatus: isFem ? (getHiRadioVal('hiPregnancyStatus') || '') : '',
      lmpUnknown,
      lmpDate: (isFem && !lmpUnknown) ? val('hiLmpDate') : '',
      otherSymptomsFree: val('hi_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updateHeadInjuryOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) toggleHiBranch(wrapId, Boolean(v));
    };

    setElVal('hiDurationVal', patient.durationVal ?? '');
    setElVal('hiDurationUnit', patient.durationUnit || 'hours');
    setElChk('hiTimeUnknown', patient.timeUnknown);
    setElVal('hiEventTime', patient.timeUnknown ? '' : (patient.eventTime || ''));

    setHiCheckboxGroup('hiMechanisms', patient.mechanisms);
    handleHiMechanismChange();
    setHiRadioVal('hiFallHeight', patient.fallHeight);
    setElVal('hi_mech_height_text', patient.mechHeightText || '');
    setElVal('hi_mech_blunt_text', patient.mechBluntText || '');
    setElVal('hi_mech_sports_text', patient.mechSportsText || '');
    setElVal('hi_mech_syncope_text', patient.mechSyncopeText || '');
    setElVal('hi_mech_traffic_text', patient.mechTrafficText || '');
    setHiRadioVal('hiHelmetStatus', patient.helmetStatus);
    setElVal('hi_mech_assault_text', patient.mechAssaultText || '');
    setElChk('hi_mech_other_chk', Boolean(patient.mechOtherText), 'hiMechOtherWrap');
    setElVal('hi_mech_other_text', patient.mechOtherText || '');

    setHiRadioVal('hiProdrome', patient.prodrome);
    handleHiProdromeChange();
    setElVal('hi_prodrome_text', patient.prodromeText || '');

    setHiRadioVal('hiLoc', patient.locDuration);
    setHiRadioVal('hiAmnesia', patient.amnesia);
    setHiRadioVal('hiAlertness', patient.alertness);

    setHiCheckboxGroup('hiLocation', patient.locations);
    setElChk('hi_loc_other_chk', Boolean(patient.locOtherText), 'hiLocOtherWrap');
    setElVal('hi_loc_other_text', patient.locOtherText || '');
    setHiCheckboxGroup('hiSide', patient.sides);
    setElChk('hi_wound_none', patient.woundNone);
    setHiCheckboxGroup('hiWoundType', patient.woundNone ? [] : patient.woundTypes);
    syncHiWoundTetanusState();
    setElVal('hi_wound_detail_text', patient.woundDetailText || '');

    clearHiChecks([]);
    [
      ['hi_sx_neuro_none', patient.hiNeuroNone], ['hi_sx_worsening_headache', patient.worseningHeadache],
      ['hi_sx_nausea', patient.nausea], ['hi_sx_seizure', patient.seizurePostTrauma],
      ['hi_sx_weakness_numbness', patient.weaknessNumbness], ['hi_sx_slurred_speech', patient.slurredSpeech],
      ['hi_sx_blurred_double_vision', patient.blurredDoubleVision], ['hi_sx_vertigo_ataxia', patient.vertigoAtaxia],
      ['hi_sx_basilar_none', patient.hiBasilarNone], ['hi_sx_ear_fluid', patient.earFluid],
      ['hi_sx_nose_fluid', patient.noseFluid], ['hi_sx_raccoon_eyes', patient.raccoonEyes],
      ['hi_sx_battle_sign', patient.battleSign], ['hi_sx_neck_pain', patient.neckPain],
      ['hi_sx_limb_radiculopathy', patient.limbRadiculopathy],
      ['hi_risk_none', patient.hiRiskNone], ['hi_risk_alcohol', patient.riskAlcohol],
      ['hi_risk_unsure_meds', patient.riskUnsureMeds]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('hi_sx_vomiting', patient.vomiting, 'hiVomitBranch');
    if (patient.vomiting) {
      setHiRadioVal('hiVomitCount', patient.vomitCount);
      setElChk('hi_vomit_projectile', patient.vomitProjectile);
    }

    if (patient.painScore !== null && patient.painScore !== undefined && !isNaN(patient.painScore)) {
      setHiPainScore(patient.painScore);
    } else {
      clearHiPainScore();
    }

    setElChk('hi_risk_anticoag', patient.riskAnticoag, 'hiAnticoagWrap');
    setElVal('hi_anticoag_text', patient.anticoagText || '');
    setElChk('hi_risk_antiplatelet', patient.riskAntiplatelet, 'hiAntiplateletWrap');
    setElVal('hi_antiplatelet_text', patient.antiplateletText || '');
    setElChk('hi_risk_coag_liver', patient.riskCoagLiver, 'hiCoagLiverWrap');
    setElVal('hi_coag_liver_text', patient.coagLiverText || '');
    setElChk('hi_risk_brain_surg', patient.riskBrainSurg, 'hiBrainSurgWrap');
    setElVal('hi_brain_surg_text', patient.brainSurgText || '');
    setElChk('hi_risk_sedative_substance', patient.riskSedativeSubstance, 'hiSedativeWrap');
    setElVal('hi_sedative_text', patient.sedativeText || '');

    const hasOpenWound = Array.isArray(patient.woundTypes) && patient.woundTypes.some(w => HI_OPEN_WOUND_VALUES.includes(w));
    if (hasOpenWound) setHiRadioVal('hiTetanusHx', patient.tetanusHx);

    setElChk('hiNpoTimeUnknown', patient.npoTimeUnknown);
    setElVal('hiNpoTime', patient.npoTimeUnknown ? '' : (patient.npoTime || ''));
    setHiRadioVal('hiNpoDuration', patient.npoDuration);

    const isFem = isHiFemaleTitle(patient.gender === 'หญิง');
    syncHiFemaleSection(isFem);
    if (isFem) {
      setHiRadioVal('hiPregnancyStatus', patient.pregnancyStatus);
      setElChk('hiLmpUnknown', patient.lmpUnknown);
      setElVal('hiLmpDate', patient.lmpUnknown ? '' : (patient.lmpDate || ''));
    }

    setElVal('hi_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluateHeadInjuryRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluateHeadInjuryRedFlags,
  updateOutputs: updateHeadInjuryOutputs,

  seedPatients: [
    {
      id: 'case-hi-01',
      queue_number: 'E1-101',
      hn: '6799201',
      name: 'นายประเสริฐ วัฒนชัย',
      age: 68,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ',
      status: 'waiting',
      timestamp: '2026-11-29T14:00:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      eventTime: '13:10',
      mechanisms: ['fall_height'],
      fallHeight: '1_to_3m',
      mechHeightText: 'ตกบันไดบ้าน 6 ขั้น ศีรษะท้ายทอยกระแทกพื้นปูน',
      prodrome: 'none',
      locDuration: 'gte_5m',
      amnesia: 'anterograde',
      alertness: 'confused_slow',
      locations: ['occiput'],
      sides: ['midline'],
      woundTypes: ['swelling_bruise', 'laceration'],
      woundDetailText: 'แผลแตกยาว 3 ซม. ท้ายทอย',
      hiNeuroNone: false,
      worseningHeadache: true,
      nausea: true,
      vomiting: true,
      vomitCount: 'gte_2',
      vomitProjectile: true,
      hiBasilarNone: true,
      painScore: 8,
      hiRiskNone: false,
      riskAnticoag: true,
      anticoagText: 'Warfarin 3 mg วันละครั้ง',
      tetanusHx: 'more_than_10_years',
      npoTime: '12:00',
      npoDuration: 'lt_2h',
      otherSymptomsFree: 'ตกบันได 6 ขั้น หมดสติประมาณ 6 นาที ตื่นขึ้นมาอาเจียนพุ่ง 2 ครั้ง กินยา Warfarin ประจำ',
      hospRecordStatus: 'self',
      underlying: ['ภาวะหัวใจเต้นผิดจังหวะ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Warfarin 3 mg',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-hi-02',
      queue_number: 'E1-102',
      hn: '6799202',
      name: 'นายธนากร สุขใจ',
      age: 42,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ',
      status: 'waiting',
      timestamp: '2026-11-29T14:15:00.000Z',
      durationVal: 45,
      durationUnit: 'minutes',
      eventTime: '13:30',
      mechanisms: ['blunt_object'],
      mechBluntText: 'ท่อเหล็กหล่นกระแทกขมับซ้ายในไซต์งานก่อสร้าง',
      prodrome: 'none',
      locDuration: 'lt_5m',
      amnesia: 'retrograde',
      alertness: 'confused_slow',
      locations: ['temple', 'face_ear_nose_mouth'],
      sides: ['left'],
      woundTypes: ['swelling_bruise', 'abrasion'],
      woundDetailText: 'บวมช้ำขมับซ้ายและรอยถลอก',
      hiNeuroNone: false,
      worseningHeadache: true,
      vertigoAtaxia: true,
      hiBasilarNone: false,
      earFluid: true,
      battleSign: true,
      neckPain: true,
      painScore: 7,
      hiRiskNone: true,
      tetanusHx: 'within_5_years',
      npoTime: '11:30',
      npoDuration: '2_to_6h',
      otherSymptomsFree: 'ถูกท่อเหล็กหล่นกระแทกขมับซ้าย มีเลือดซึมจากหูซ้าย ช้ำหลังใบหู ปวดต้นคอ จำช่วงก่อนเกิดเหตุไม่ได้',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-hi-03',
      queue_number: 'E2-103',
      hn: '6799203',
      name: 'น.ส.พิมลรัตน์ กาญจนโชติ',
      age: 29,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ',
      status: 'waiting',
      timestamp: '2026-11-29T14:30:00.000Z',
      durationVal: 30,
      durationUnit: 'minutes',
      eventTime: '14:00',
      mechanisms: ['fall_after_syncope_seizure'],
      mechSyncopeText: 'ยืนรอรถแล้วหน้ามืดวูบล้มศีรษะหน้าผากกระแทกพื้น',
      prodrome: 'present',
      prodromeText: 'หน้ามืดตาลาย เหงื่อแตกก่อนล้ม',
      locDuration: 'lt_5m',
      amnesia: 'complete',
      alertness: 'alert',
      locations: ['forehead'],
      sides: ['midline'],
      woundTypes: ['laceration', 'active_bleeding'],
      woundDetailText: 'แผลแตกกลางหน้าผาก เลือดยังไหลซึมต่อเนื่อง',
      hiNeuroNone: true,
      hiBasilarNone: true,
      painScore: 5,
      hiRiskNone: true,
      tetanusHx: 'within_5_years',
      npoTime: '12:30',
      npoDuration: '2_to_6h',
      pregnancyStatus: 'confirmed_pregnant',
      lmpUnknown: true,
      otherSymptomsFree: 'ตั้งครรภ์ 24 สัปดาห์ หน้ามืดวูบล้มหน้าผากแตกเลือดยังไม่หยุด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'วิตามินบำรุงครรภ์',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-hi-04',
      queue_number: 'E4-104',
      hn: '6799204',
      name: 'นายกิตติพงศ์ ใจดี',
      age: 32,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'head_injury',
      chief_complaint_title: 'บาดเจ็บศีรษะ',
      status: 'waiting',
      timestamp: '2026-11-29T14:45:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      eventTime: '12:45',
      mechanisms: ['blunt_object'],
      mechBluntText: 'ก้มเก็บของแล้วเงยหน้าชนขอบตู้ไม้ที่บ้าน',
      prodrome: 'none',
      locDuration: 'none',
      amnesia: 'complete',
      alertness: 'alert',
      locations: ['forehead'],
      sides: ['right'],
      woundTypes: ['swelling_bruise'],
      woundDetailText: 'บวมโนเล็กน้อยขนาดเท่าเหรียญสิบ ไม่มีแผลถลอกหรือฉีกขาด',
      hiNeuroNone: true,
      hiBasilarNone: true,
      painScore: 2,
      hiRiskNone: true,
      npoTime: '12:00',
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
