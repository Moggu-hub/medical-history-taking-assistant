// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 38_pediatric_seizure.js
// อาการนำ: ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี (Pediatric Seizure < 6 yrs)
// อิงหลักการซักประวัติจาก 08_seizure.js + มาตรฐาน 3 ช่วงอายุเด็ก (<= 1m, >1-<=6m, >6m-6y)
// + กฎรวมขอบบน (min, max] + Uniform Typography Scaling + Zero Default Bias
// =========================================================================

const PS_NEONATE_MAX_MONTHS = 1;
const PS_YOUNG_INFANT_MAX_MONTHS = 6;

const PS_LABELS = {
  ageStage: {
    lt_1m: 'ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_6m': 'ทารกเล็ก (> 1 – ≤ 6 เดือน)',
    '6m_to_6y': 'เด็กเล็ก (> 6 เดือน – 6 ปี)'
  },
  ageUnit: {
    days: 'วัน',
    months: 'เดือน',
    years: 'ปี'
  },
  currentState: {
    stopped_awake: 'หยุดชักแล้ว รู้สึกตัวดี เล่น/ร้องได้ปกติ',
    stopped_lethargic: 'หยุดชักแล้ว แต่ยังซึม หลับ หรือปลุกตื่นยาก',
    active_seizure: 'กำลังชักอยู่'
  },
  duration: {
    lt_1m: 'น้อยกว่า 1 นาที',
    '1_to_5m': '1 – 5 นาที',
    '5_to_14m': 'มากกว่า 5 – 14 นาที',
    gte_15m: '15 นาทีขึ้นไป',
    unsure: 'ไม่แน่ใจระยะเวลา'
  },
  episodeCount: {
    single: 'ชักเพียง 1 ครั้ง',
    multiple: 'ชักซ้ำ 2 ครั้งขึ้นไป',
    continuous: 'ชักต่อเนื่องไม่หยุด'
  },
  betweenEpisodes: {
    awake_between: 'ตื่นรู้ตัวดีระหว่างรอบ',
    lethargic_between: 'ไม่ตื่น ซึมตลอดระหว่างรอบ'
  },
  semiology: {
    generalized: 'เกร็งกระตุกทั้งตัว แขนขาทั้งสองข้าง',
    focal: 'กระตุกหรือเกร็งเฉพาะส่วน/ข้างเดียว',
    eye_rolling: 'ตาเหลือก/ตาลอยค้าง',
    staring_atonic: 'เหม่อนิ่งเรียกไม่ตอบ/ตัวอ่อนปวกเปียก',
    cyanosis_apnea: 'ปากเขียวคล้ำ/หยุดหายใจช่วงสั้นๆ',
    neonate_subtle: 'ดูดปาก/เคี้ยวปาก/กะพริบตาถี่/ขาเหมือนปั่นจักรยาน',
    infantile_spasms: 'ผวาพับตัว/ก้มหัวเป็นชุดๆ'
  },
  focalSide: {
    left: 'ข้างซ้าย',
    right: 'ข้างขวา',
    unsure: 'ไม่แน่ใจข้าง'
  },
  focalPart: {
    face: 'ใบหน้า/มุมปาก',
    arm: 'แขน',
    leg: 'ขา'
  },
  eventContext: {
    during_fever: 'ขณะมีไข้ตัวร้อน',
    during_sleep: 'ขณะนอนหลับ',
    awake_playing: 'ขณะตื่นหรือกำลังเล่น',
    in_water: 'ขณะอาบน้ำ/อยู่ในน้ำ',
    breath_holding: 'หลังร้องไห้กลั้นหายใจจนหน้าเขียว'
  },
  feverTiming: {
    lt_24h: 'มีไข้ไม่เกิน 24 ชม. ก่อนชัก',
    gt_24h: 'มีไข้เกิน 24 ชม. ก่อนชัก',
    after_seizure: 'เพิ่งตัวร้อนหลังชัก'
  },
  epilepsyAdherence: {
    regular: 'กินยาครบสม่ำเสมอ',
    missed: 'ลืมกินยาหรือขาดยา',
    dose_changed: 'เพิ่งปรับขนาดยา'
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
function psConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePsAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '6m_to_6y';
  if (ageMonths <= PS_NEONATE_MAX_MONTHS) return 'lt_1m';
  if (ageMonths <= PS_YOUNG_INFANT_MAX_MONTHS) return '1m_to_6m';
  return '6m_to_6y';
}

function getPsAgeFlags(ageMonths) {
  const stage = resolvePsAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte1m = valid && ageMonths <= PS_NEONATE_MAX_MONTHS;
  const isGt1mTo6m = valid && ageMonths > PS_NEONATE_MAX_MONTHS && ageMonths <= PS_YOUNG_INFANT_MAX_MONTHS;
  const isLte6m = valid && ageMonths <= PS_YOUNG_INFANT_MAX_MONTHS;
  const isGt6m = !valid || ageMonths > PS_YOUNG_INFANT_MAX_MONTHS;
  return { stage, isLte1m, isGt1mTo6m, isLte6m, isGt6m };
}

function getCurrentPsAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return psConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePsBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPsRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPsRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPsCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPsCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPsChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePsBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPsCheckboxGroup(n, []));
  radios.forEach(r => setPsRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePsOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePsBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePsGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePsBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPsCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPsRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePsItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePsBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPsCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPsRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePsBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePsStartTimeUnknown() {
  const unk = Boolean(document.getElementById('psStartTimeUnknown')?.checked);
  const tEl = document.getElementById('psStartTime');
  if (unk && tEl) tEl.value = '';
}

function handlePsTempNotMeasured() {
  const nm = Boolean(document.getElementById('psFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('psFeverTemp');
  if (nm && tEl) tEl.value = '';
}

function handlePsEpisodeCountChange() {
  const val = getPsRadioVal('psEpisodeCount');
  const isMult = val === 'multiple';
  togglePsBranch('psMultipleWrap', isMult);
  if (!isMult) {
    const cnt = document.getElementById('psEpisodeCountNum');
    if (cnt) cnt.value = '';
    setPsRadioVal('psBetweenEpisodes', '');
  }
}

function handlePsSemiologyChange() {
  const vals = getPsCheckedVals('psSemiology');
  const isFocal = vals.includes('focal');
  togglePsBranch('psFocalWrap', isFocal);
  if (!isFocal) {
    setPsRadioVal('psFocalSide', '');
    setPsCheckboxGroup('psFocalPart', []);
    clearPsChk('ps_focal_other_chk', 'ps_focal_other_wrap', ['ps_focal_other_text']);
  }
}

// --- 3-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPsAgeAdaptiveUi(ageMonths) {
  const { stage, isLte1m, isGt1mTo6m, isLte6m, isGt6m } = getPsAgeFlags(ageMonths);

  const badgeText = document.getElementById('psAgeStageBadgeText');
  const stageDescMap = {
    lt_1m: 'ชุดคำถาม: ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_6m': 'ชุดคำถาม: ทารกเล็ก (> 1 – ≤ 6 เดือน)',
    '6m_to_6y': 'ชุดคำถาม: เด็กเล็ก (> 6 เดือน – 6 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['6m_to_6y'];

  // 1.3 Age-specific semiology
  togglePsBranch('ps_card_neonate_subtle', isLte1m);
  togglePsBranch('ps_card_infantile_spasms', isGt1mTo6m);
  if (!isLte1m || !isGt1mTo6m) {
    const currSem = getPsCheckedVals('psSemiology').filter(v =>
      (isLte1m || v !== 'neonate_subtle') && (isGt1mTo6m || v !== 'infantile_spasms')
    );
    setPsCheckboxGroup('psSemiology', currSem);
  }

  // 2.1 Neonatal umbilical & jaundice (<= 1m only)
  togglePsBranch('ps_card_umbilical', isLte1m);
  togglePsBranch('ps_card_jaundice', isLte1m);
  if (!isLte1m) ['ps_sx_umbilical', 'ps_sx_jaundice'].forEach(id => clearPsChk(id));

  // 2.2 Neuro signs: fontanelle/high cry (<= 6m) vs headache/stiff neck/ataxia (> 6m)
  togglePsBranch('ps_card_fontanelle', isLte6m);
  togglePsBranch('ps_card_high_cry', isLte6m);
  if (!isLte6m) ['ps_sx_fontanelle', 'ps_sx_high_cry'].forEach(id => clearPsChk(id));

  ['ps_card_headache', 'ps_card_stiff_neck', 'ps_card_ataxia'].forEach(w => togglePsBranch(w, isGt6m));
  if (!isGt6m) ['ps_sx_headache', 'ps_sx_stiff_neck', 'ps_sx_ataxia'].forEach(id => clearPsChk(id));

  // 3.1 Perinatal & Infant Feeding (<= 6m)
  togglePsBranch('psPerinatalSection', isLte6m);
  togglePsBranch('ps_card_vitk', isLte1m);
  togglePsBranch('ps_card_peri_comp', isLte1m);
  togglePsBranch('ps_card_dilute_milk', isGt1mTo6m);
  if (!isLte6m) {
    ['ps_peri_none', 'ps_peri_preterm', 'ps_peri_asphyxia_nicu'].forEach(id => clearPsChk(id));
  }
  if (!isLte1m) {
    clearPsChk('ps_peri_no_vitk');
    clearPsChk('ps_peri_comp', 'psPeriCompWrap', ['ps_peri_comp_text']);
  }
  if (!isGt1mTo6m) {
    clearPsChk('ps_peri_dilute_milk');
  }

  // 3.2 Adult Med / Toxin Ingestion (> 6m only)
  togglePsBranch('ps_card_risk_toxin', isGt6m);
  if (!isGt6m) {
    clearPsChk('ps_risk_toxin', 'psToxinWrap', ['ps_toxin_text']);
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function psWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPsOpt(opt) {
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
  const bodyHtml = opt.desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${opt.title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${opt.desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${opt.title}</span>`;
  return `<label ${wrapIdAttr}class="selectable-card ${bgCls}flex ${alignCls} ${padCls} rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition${spanCls}${hiddenCls}"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${topCls}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${bodyHtml}</label>`;
}

function renderPsGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPsOpt).join('\n')}</div>`;
}

function renderPsSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = psWrap('ไม่มีอาการในหมวดนี้')) {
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

// --- Red Flag Evaluator (Pediatric Seizure < 6 yrs — 8 Clinical Groups) ---
function evaluatePediatricSeizureRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = psConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte1m, isGt1mTo6m, isLte6m, isGt6m } = getPsAgeFlags(ageMonths);
  const semiologies = Array.isArray(patient.semiologies) ? patient.semiologies : [];
  const eventContexts = Array.isArray(patient.eventContexts) ? patient.eventContexts : [];

  // 1. Active Seizure / Status Epilepticus / Apnea
  const isProlongedSe = patient.duration === '5_to_14m' || patient.duration === 'gte_15m';
  const isContinuous = patient.episodeCount === 'continuous';
  const lethargicCluster = patient.episodeCount === 'multiple' && patient.betweenEpisodes === 'lethargic_between';
  const hasCyanosisApnea = semiologies.includes('cyanosis_apnea');
  if (patient.currentState === 'active_seizure' || isProlongedSe || isContinuous || lethargicCluster || hasCyanosisApnea) {
    const parts = [];
    if (patient.currentState === 'active_seizure') parts.push('กำลังชักอยู่ขณะนี้');
    if (isContinuous) parts.push('ชักต่อเนื่องไม่หยุด');
    if (isProlongedSe) parts.push(`ชักนาน ${PS_LABELS.duration[patient.duration]}`);
    if (lethargicCluster) parts.push('ชักซ้ำหลายรอบและไม่ตื่นระหว่างรอบ');
    if (hasCyanosisApnea) parts.push('ปากเขียวคล้ำ/หยุดหายใจ');
    flags.push({
      key: 'ps_rf_active_status_epilepticus',
      textTh: `ภาวะชักต่อเนื่องหรือความเสี่ยง Status Epilepticus: ${parts.join(', ')}`,
      risk: 'เสี่ยงภาวะสมองขาดออกซิเจนและสมองบวมจาก Status Epilepticus ต้องจัดท่าเปิดทางเดินหายใจ ให้ออกซิเจน ตรวจ DTX และให้ยาหยุดชักทันที',
      triageLevel: 1
    });
  }

  // 2. Seizure in Young Infant <= 6 Months
  if (isLte6m) {
    flags.push({
      key: 'ps_rf_neonatal_young_infant',
      textTh: `อาการชักในทารกอายุน้อย (${isLte1m ? 'แรกเกิด ≤ 1 เดือน' : 'ทารกเล็ก > 1 – ≤ 6 เดือน'})`,
      risk: 'ทารก ≤ 6 เดือนอยู่นอกเกณฑ์ Simple Febrile Seizure เสี่ยง Neonatal Sepsis/Meningitis, HIE, IVH, Hypoglycemia หรือ IEM ต้องประเมินเต็มระบบทันที',
      triageLevel: 1
    });
  }

  // 3. CNS Infection / Meningitis / Meningococcemia
  const infantFeverOrUmb = isLte1m && (patient.fever || patient.umbilicalRed);
  const cnsSigns = Boolean((isLte6m && (patient.fontanelleBulging || patient.highPitchedCry)) || (isGt6m && (patient.stiffNeck || patient.severeHeadache)) || patient.petechiae || infantFeverOrUmb);
  if (cnsSigns) {
    const cParts = [];
    if (isLte6m && patient.fontanelleBulging) cParts.push('กระหม่อมหน้าโป่งตึง');
    if (isGt6m && patient.stiffNeck) cParts.push('คอแข็งก้มคอไม่ได้');
    if (patient.petechiae) cParts.push('ผื่นจุดจ้ำเลือดตามตัว');
    if (isGt6m && patient.severeHeadache) cParts.push('ปวดศีรษะรุนแรง');
    if (isLte6m && patient.highPitchedCry) cParts.push('ร้องเสียงแหลม/ตัวอ่อนปวกเปียก');
    if (infantFeverOrUmb) cParts.push('ทารก ≤ 1 เดือนมีไข้หรือสะดือบวมแดง');
    flags.push({
      key: 'ps_rf_cns_infection_meningitis',
      textTh: `สงสัยเยื่อหุ้มสมองอักเสบหรือติดเชื้อในระบบประสาท: ${cParts.join(', ')}`,
      risk: 'เสี่ยง Bacterial Meningitis, Encephalitis หรือ Meningococcemia ต้องแยกตรวจประเมินและเริ่มยาปฏิชีวนะอย่างเร่งด่วน',
      triageLevel: 1
    });
  }

  // 4. Focal Seizure / Persistent Post-ictal Lethargy / Focal Deficit
  const hasFocal = semiologies.includes('focal');
  const hasNeuroDeficit = Boolean(patient.limbWeakness || patient.faceEyeAsym || (isGt6m && patient.ataxia));
  const postIctalLethargy = patient.currentState === 'stopped_lethargic';
  if (hasFocal || hasNeuroDeficit || postIctalLethargy) {
    const nParts = [];
    if (hasFocal) nParts.push('ชักกระตุกเฉพาะส่วน/ข้างเดียว (Focal)');
    if (patient.limbWeakness) nParts.push('แขนขาอ่อนแรงข้างใดข้างหนึ่ง');
    if (patient.faceEyeAsym) nParts.push('ปากเบี้ยว/ตาเขเฉียบพลัน');
    if (isGt6m && patient.ataxia) nParts.push('เดินเซ/ทรงตัวไม่ได้');
    if (postIctalLethargy) nParts.push('หยุดชักแล้วยังซึมหรือปลุกตื่นยาก');
    flags.push({
      key: 'ps_rf_focal_neuro_persistent_lethargy',
      textTh: `ชักเฉพาะที่หรือพบความผิดปกติทางระบบประสาทหลังชัก: ${nParts.join(', ')}`,
      risk: 'เสี่ยงรอยโรคในสมอง (Structural Lesion, Intracranial Bleed) หรือ Todd\'s Paralysis ต้องประเมิน GCS และส่งเอกซเรย์คอมพิวเตอร์สมองตามข้อบ่งชี้',
      triageLevel: (postIctalLethargy || patient.limbWeakness) ? 1 : 2
    });
  }

  // 5. Complex Febrile Seizure or Afebrile Seizure (> 6m - 6y)
  const hasComplexFeat = patient.episodeCount === 'multiple' || patient.duration === 'gte_15m' || hasFocal;
  const hasFeverCtx = Boolean(patient.fever || eventContexts.includes('during_fever'));
  const hasUnprovokedAfebrile = isGt6m && !hasFeverCtx && Boolean(patient.currentState || patient.duration || semiologies.length > 0) && !eventContexts.includes('breath_holding') && !patient.riskPrevFs;
  const afebrileExplicit = isGt6m && !hasFeverCtx && patient.psInfNone === true && !eventContexts.includes('breath_holding');
  if (hasComplexFeat || afebrileExplicit || (hasUnprovokedAfebrile && eventContexts.length > 0)) {
    const fParts = [];
    if (patient.episodeCount === 'multiple') fParts.push('ชักซ้ำ ≥ 2 ครั้งใน 24 ชม.');
    if (patient.duration === 'gte_15m') fParts.push('ชักนาน ≥ 15 นาที');
    if (hasFocal) fParts.push('ชักเฉพาะส่วน');
    if (afebrileExplicit || (hasUnprovokedAfebrile && eventContexts.length > 0)) fParts.push('ชักโดยไม่มีไข้ร่วมด้วย');
    if (fParts.length > 0) {
      flags.push({
        key: 'ps_rf_complex_febrile_or_afebrile',
        textTh: `ชักแบบซับซ้อน (Complex Febrile) หรือชักโดยไม่มีไข้: ${fParts.join(', ')}`,
        risk: 'อยู่นอกเกณฑ์ Simple Febrile Seizure ต้องหาสาเหตุทางระบบประสาท เกลือแร่ หรือโรคลมชักเพิ่มเติม',
        triageLevel: 2
      });
    }
  }

  // 6. Head Trauma / Submersion / Toxin / Dilute Milk Hyponatremia
  const inWater = eventContexts.includes('in_water');
  const hasToxin = isGt6m && patient.riskToxin;
  const hasDiluteMilk = isGt1mTo6m && patient.periDiluteMilk;
  if (patient.riskHeadTrauma || inWater || hasToxin || hasDiluteMilk) {
    const hParts = [];
    if (patient.riskHeadTrauma) hParts.push(`ศีรษะกระแทก/ตกจากที่สูง${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (inWater) hParts.push('ชักขณะอาบน้ำ/อยู่ในน้ำ');
    if (hasToxin) hParts.push(`สงสัยกินยาผู้ใหญ่/สารเคมี${patient.toxinText ? ` (${patient.toxinText})` : ''}`);
    if (hasDiluteMilk) hParts.push('ชงนมเจือจาง/ป้อนน้ำเปล่าปริมาณมาก (เสี่ยง Hyponatremia)');
    flags.push({
      key: 'ps_rf_head_trauma_drowning_toxin',
      textTh: `ชักร่วมกับปัจจัยเสี่ยงวิกฤต (บาดเจ็บ/จมน้ำ/สารพิษ/เกลือแร่ต่ำ): ${hParts.join(', ')}`,
      risk: 'เสี่ยงเลือดออกในสมอง ภาวะสำลักน้ำขาดออกซิเจน สารพิษ หรือโซเดียมต่ำรุนแรง ต้องตรวจ DTX, Electrolytes และเฝ้าระวังใกล้ชิด',
      triageLevel: 1
    });
  }

  // 7. Shock / Severe Dehydration / Hypoglycemia
  const giWithLethargy = Boolean((patient.vomit || patient.diarrhea) && patient.currentState === 'stopped_lethargic');
  if (patient.poorPerfusion || patient.poorFeeding || giWithLethargy) {
    const sParts = [];
    if (patient.poorPerfusion) sParts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.poorFeeding) sParts.push('ไม่ยอมดูดนม/กินดื่มไม่ได้เลย');
    if (giWithLethargy) sParts.push('อาเจียนหรือถ่ายเหลวร่วมกับอาการซึม');
    flags.push({
      key: 'ps_rf_shock_dehydration_hypoglycemia',
      textTh: `สงสัยภาวะช็อก ขาดน้ำ หรือน้ำตาลในเลือดต่ำ: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Hypoglycemia หรือ Hypovolemic/Septic Shock ต้องเจาะ DTX ทันทีและเปิดหลอดเลือดดำให้สารน้ำ',
      triageLevel: 1
    });
  }

  // 8. Infantile Spasms or Epilepsy Missed Dose
  const hasSpasms = isGt1mTo6m && semiologies.includes('infantile_spasms');
  const missedMed = Boolean(patient.riskEpilepsy && patient.epilepsyAdherence === 'missed');
  if (hasSpasms || missedMed) {
    const eParts = [];
    if (hasSpasms) eParts.push('ทารกผวาพับตัว/ก้มหัวเป็นชุดๆ (สงสัย Infantile Spasms)');
    if (missedMed) eParts.push('โรคลมชักเดิมลืมกินยา/ขาดยากันชัก');
    flags.push({
      key: 'ps_rf_infantile_spasms_epilepsy_missed',
      textTh: `ภาวะชักกลุ่มเฉพาะหรือขาดยากันชัก: ${eParts.join(', ')}`,
      risk: 'ควรประเมินระดับยากันชัก/EEG และปรึกษากุมารแพทย์ระบบประสาทเพื่อปรับการรักษา',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP20 / C-AP21) ---
function updatePediatricSeizureOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricSeizureRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = psConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte1m, isGt1mTo6m, isLte6m, isGt6m } = getPsAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PS_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PS_LABELS.ageStage[subStage] || 'เด็กอายุ < 6 ปี') : 'เด็กอายุ < 6 ปี';

  const currentStateStr = PS_LABELS.currentState[patient.currentState] || 'ไม่ได้ระบุ';
  const startTimeStr = patient.startTimeUnknown
    ? 'จำเวลาไม่ได้'
    : (patient.startTime ? `เวลา ${patient.startTime} น.` : 'ไม่ได้ระบุ');
  const durStr = PS_LABELS.duration[patient.duration] || 'ไม่ได้ระบุ';

  let epStr = PS_LABELS.episodeCount[patient.episodeCount] || 'ไม่ได้ระบุ';
  if (patient.episodeCount === 'multiple') {
    const cntNote = patient.episodeCountNum ? `${patient.episodeCountNum} ครั้ง` : '';
    const betNote = PS_LABELS.betweenEpisodes[patient.betweenEpisodes] || '';
    const extra = [cntNote, betNote].filter(Boolean).join(', ');
    if (extra) epStr += ` (${extra})`;
  }

  const semiList = (Array.isArray(patient.semiologies) ? patient.semiologies : []).map(s => {
    if (s === 'focal') {
      const sideStr = PS_LABELS.focalSide[patient.focalSide] || '';
      const partList = (Array.isArray(patient.focalParts) ? patient.focalParts : []).map(p => PS_LABELS.focalPart[p] || p);
      if (patient.focalOtherText) partList.push(patient.focalOtherText);
      const sub = [sideStr, partList.join(', ')].filter(Boolean).join(' — ');
      return sub ? `${PS_LABELS.semiology.focal} (${sub})` : PS_LABELS.semiology.focal;
    }
    return PS_LABELS.semiology[s] || s;
  });
  if (patient.semiOtherText) semiList.push(patient.semiOtherText);
  const semiStr = semiList.length > 0 ? semiList.join(', ') : 'ไม่ได้ระบุ';

  const ctxList = (Array.isArray(patient.eventContexts) ? patient.eventContexts : []).map(c => PS_LABELS.eventContext[c] || c);
  if (patient.ctxOtherText) ctxList.push(patient.ctxOtherText);
  const ctxStr = ctxList.length > 0 ? ctxList.join(', ') : 'ไม่ได้ระบุ';

  const positives = [];
  const negatives = [];

  // 2.1 Fever (+ fever-only antipyretic care) & Infection
  const anyInf = Boolean(patient.fever || patient.uri || patient.dyspnea || patient.vomit || patient.diarrhea || patient.urinary || (isLte1m && (patient.umbilicalRed || patient.jaundice)));
  if (anyInf || patient.psInfNone) {
    if (patient.fever) {
      const fDetails = [];
      if (patient.feverTiming && PS_LABELS.feverTiming[patient.feverTiming]) fDetails.push(PS_LABELS.feverTiming[patient.feverTiming]);
      if (patient.feverTempNotMeasured) fDetails.push('ไม่ได้วัดปรอท');
      else if (patient.feverTemp) fDetails.push(`ไข้สูงสุด ${patient.feverTemp} °C`);
      const fCare = [];
      if (patient.feverSponging) fCare.push('เช็ดตัวลดไข้');
      if (patient.feverAntipyretic) fCare.push(`ให้ยาลดไข้แล้ว${patient.antipyreticText ? ` (${patient.antipyreticText})` : ''}`);
      if (patient.feverCareNone && fCare.length === 0) fCare.push('ยังไม่ได้เช็ดตัวหรือให้ยาลดไข้');
      if (fCare.length > 0) fDetails.push(`การลดไข้: ${fCare.join(', ')}`);
      positives.push(`มีไข้/ตัวร้อน${fDetails.length > 0 ? ` (${fDetails.join(' | ')})` : ''}`);
    } else negatives.push('ไม่มีไข้');

    if (patient.uri) positives.push('น้ำมูก/ไอ/เจ็บคอ');
    else negatives.push('ไม่มีน้ำมูก ไอ หรือเจ็บคอ');
    if (patient.dyspnea) positives.push('หายใจหอบเหนื่อย/หน้าอกบุ๋ม');
    else negatives.push('ไม่มีหายใจหอบเหนื่อยหรือหน้าอกบุ๋ม');
    if (patient.vomit) positives.push('อาเจียน');
    else negatives.push('ไม่อาเจียน');
    if (patient.diarrhea) positives.push('ถ่ายเหลว/ท้องเสีย');
    else negatives.push('ไม่ถ่ายเหลว');
    if (patient.urinary) positives.push('ปัสสาวะกลิ่นฉุน/ขุ่น/แสบขัด');
    else negatives.push('ไม่มีปัสสาวะกลิ่นฉุน ขุ่น หรือแสบขัด');
    if (isLte1m) {
      if (patient.umbilicalRed) positives.push('สะดือบวมแดง/มีหนอง');
      else negatives.push('สะดือไม่บวมแดงไม่มีหนอง');
      if (patient.jaundice) positives.push('ตาเหลือง/ตัวเหลือง');
      else negatives.push('ไม่มีตาเหลืองตัวเหลือง');
    }
  }

  // 2.2 Neuro & Circulatory
  const anyNeuro = Boolean(patient.limbWeakness || patient.faceEyeAsym || patient.petechiae || patient.poorPerfusion || patient.poorFeeding || (isLte6m && (patient.fontanelleBulging || patient.highPitchedCry)) || (isGt6m && (patient.severeHeadache || patient.stiffNeck || patient.ataxia)));
  if (anyNeuro || patient.psNeuroNone) {
    if (patient.limbWeakness) positives.push('แขนขาอ่อนแรงข้างใดข้างหนึ่ง');
    else negatives.push('ไม่มีแขนขาอ่อนแรง');
    if (patient.faceEyeAsym) positives.push('ปากเบี้ยว/ตาเขเฉียบพลัน');
    else negatives.push('ไม่มีปากเบี้ยวหรือตาเข');
    if (patient.petechiae) positives.push('ผื่นจุดจ้ำเลือดตามตัว');
    else negatives.push('ไม่มีผื่นจุดจ้ำเลือดตามตัว');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.poorFeeding) positives.push('ไม่ยอมดูดนม/กินดื่มไม่ได้เลย');
    else negatives.push('ยังดูดนมหรือรับประทานได้');
    if (isLte6m) {
      if (patient.fontanelleBulging) positives.push('กระหม่อมหน้าโป่งตึง');
      else negatives.push('กระหม่อมหน้าไม่โป่งตึง');
      if (patient.highPitchedCry) positives.push('ร้องเสียงแหลม/ตัวอ่อนปวกเปียก');
      else negatives.push('ไม่ร้องเสียงแหลมหรือตัวอ่อน');
    }
    if (isGt6m) {
      if (patient.severeHeadache) positives.push('ปวดศีรษะรุนแรง');
      else negatives.push('ไม่ปวดศีรษะรุนแรง');
      if (patient.stiffNeck) positives.push('คอแข็งก้มคอไม่ได้');
      else negatives.push('ไม่มีคอแข็ง');
      if (patient.ataxia) positives.push('เดินเซ/ทรงตัวไม่ได้');
      else negatives.push('ไม่มีเดินเซหรือเสียการทรงตัว');
    }
  }

  // 3.1 Perinatal & Infant Feeding (<= 6m)
  const anyPeri = isLte6m && Boolean(patient.periPreterm || patient.periAsphyxiaNicu || (isLte1m && (patient.periNoVitK || patient.periComp)) || (isGt1mTo6m && patient.periDiluteMilk) || patient.psPeriNone);
  if (anyPeri) {
    if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
    if (patient.periAsphyxiaNicu) positives.push('ขาดออกซิเจนแรกคลอด/เคยนอน NICU');
    if (isLte1m && patient.periNoVitK) positives.push('ไม่แน่ใจหรือไม่ได้ฉีดวิตามินเคแรกคลอด');
    if (isLte1m && patient.periComp) positives.push(`มีภาวะแทรกซ้อนหลังคลอด${patient.periCompText ? ` (${patient.periCompText})` : ''}`);
    if (isGt1mTo6m && patient.periDiluteMilk) positives.push('ชงนมเจือจาง/ป้อนน้ำเปล่าปริมาณมาก');
    if (patient.psPeriNone && !patient.periPreterm && !patient.periAsphyxiaNicu && !patient.periNoVitK && !patient.periComp && !patient.periDiluteMilk) {
      negatives.push('ปฏิเสธประวัติเสี่ยงแรกคลอดและโภชนาการทารกผิดปกติ');
    }
  }

  // 3.2 Prior Seizure, Family History & Triggers
  const anyRisk = Boolean(patient.riskPrevFs || patient.riskEpilepsy || patient.riskFamEpilepsy || patient.riskHeadTrauma || (isGt6m && patient.riskToxin) || patient.riskVaccine || patient.riskDevDelay || patient.psRiskNone);
  if (anyRisk) {
    if (patient.riskPrevFs) positives.push(`เคยมีประวัติชักจากไข้สูงมาก่อน${patient.prevFsText ? ` (${patient.prevFsText})` : ''}`);
    if (patient.riskEpilepsy) {
      const eDetails = [patient.epilepsyMedText, PS_LABELS.epilepsyAdherence[patient.epilepsyAdherence]].filter(Boolean);
      positives.push(`เป็นโรคลมชักเดิม/กินยากันชักประจำ${eDetails.length > 0 ? ` (${eDetails.join(', ')})` : ''}`);
    }
    if (patient.riskFamEpilepsy) positives.push('พ่อแม่หรือพี่น้องเคยเป็นลมชัก');
    if (patient.riskHeadTrauma) positives.push(`ศีรษะกระแทก/ตกจากที่สูง${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (isGt6m && patient.riskToxin) positives.push(`สงสัยกินยาของผู้ใหญ่/สารเคมี/ของมีพิษ${patient.toxinText ? ` (${patient.toxinText})` : ''}`);
    if (patient.riskVaccine) positives.push(`เพิ่งได้รับวัคซีนภายใน 72 ชม.${patient.vaccineText ? ` (${patient.vaccineText})` : ''}`);
    if (patient.riskDevDelay) positives.push(`มีพัฒนาการล่าช้าหรือโรคทางสมองเดิม${patient.devDelayText ? ` (${patient.devDelayText})` : ''}`);
    if (patient.psRiskNone && !patient.riskPrevFs && !patient.riskEpilepsy && !patient.riskFamEpilepsy && !patient.riskHeadTrauma && !patient.riskToxin && !patient.riskVaccine && !patient.riskDevDelay) {
      negatives.push('ปฏิเสธประวัติชักเดิม โรคลมชักในครอบครัว ศีรษะกระแทก และสารพิษ');
    }
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PS_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay})

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• สถานะปัจจุบัน: ${currentStateStr}
• เวลาที่เริ่มชักล่าสุด: ${startTimeStr} | ระยะเวลาชักนานที่สุด: ${durStr}
• จำนวนครั้งใน 24 ชม.: ${epStr}
• ลักษณะอาการชัก: ${semiStr}
• เหตุการณ์/สถานที่ขณะชัก: ${ctxStr}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการชัก/เกร็งกระตุก สถานะปัจจุบัน: ${currentStateStr} เริ่มชักล่าสุด ${startTimeStr} ระยะเวลา ${durStr} (${epStr}) ลักษณะ: ${semiStr} บริบท: ${ctxStr}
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
      chief_complaint: 'pediatric_seizure',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_seizure_profile: {
      current_state: patient.currentState || null,
      start_time: patient.startTimeUnknown ? 'unknown' : (patient.startTime || null),
      longest_duration: patient.duration || null,
      episode_count_24h: patient.episodeCount || null,
      between_episodes_state: patient.betweenEpisodes || null,
      semiologies: patient.semiologies || [],
      event_contexts: patient.eventContexts || [],
      fever_present: Boolean(patient.fever)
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

// --- 3-Card Pediatric Seizure Form HTML (Uniform Typography + Zero Default Bias) ---
const PS_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="zap" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. สถานะปัจจุบัน เวลา ระยะเวลา และลักษณะการชัก</h2>
      <p class="text-xs text-slate-500">สถานะอาการขณะนี้ เวลาที่ชัก ระยะเวลา ลักษณะอาการ และเหตุการณ์ขณะเกิด</p>
    </div>
  </div>

  <div id="psAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="psAgeStageBadgeText">ชุดคำถาม: เด็กเล็ก (&gt; 6 เดือน – 6 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 สถานะของเด็กในขณะนี้: <span class="text-rose-500">*</span></label>
      ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'psCurrentState', value: 'stopped_awake', title: psWrap('หยุดชักแล้ว', 'รู้สึกตัวดี', 'เล่น/ร้องได้ปกติ') },
        { kind: 'radio', name: 'psCurrentState', value: 'stopped_lethargic', title: psWrap('หยุดชักแล้ว', 'แต่ยังซึม หลับ', 'หรือปลุกตื่นยาก') },
        { kind: 'radio', name: 'psCurrentState', value: 'active_seizure', title: psWrap('กำลังชักอยู่') }
      ])}
    </div>

    <div class="space-y-4">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 เวลาที่เริ่มชัก ระยะเวลาที่ชัก และจำนวนครั้ง:</label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">เวลาที่เริ่มชักล่าสุด:</span>
          <input type="text" id="psStartTime" data-universal-time="true" placeholder="เช่น 08:15 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('psStartTimeUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
        </div>
        <div>
          ${renderPsOpt({ id: 'psStartTimeUnknown', onchange: 'handlePsStartTimeUnknown()', title: psWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาที่ชักนานที่สุดต่อครั้ง:</span>
        ${renderPsGrid('grid-cols-2 sm:grid-cols-3', [
          { kind: 'radio', name: 'psDuration', value: 'lt_1m', title: psWrap('น้อยกว่า 1 นาที') },
          { kind: 'radio', name: 'psDuration', value: '1_to_5m', title: psWrap('1 – 5 นาที') },
          { kind: 'radio', name: 'psDuration', value: '5_to_14m', title: psWrap('มากกว่า 5 – 14 นาที') },
          { kind: 'radio', name: 'psDuration', value: 'gte_15m', title: psWrap('15 นาทีขึ้นไป') },
          { kind: 'radio', name: 'psDuration', value: 'unsure', title: psWrap('ไม่แน่ใจระยะเวลา') }
        ])}
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">จำนวนครั้งที่ชักภายใน 24 ชม. ล่าสุด:</span>
        ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'psEpisodeCount', value: 'single', onchange: 'handlePsEpisodeCountChange()', title: psWrap('ชักเพียง 1 ครั้ง') },
          { kind: 'radio', name: 'psEpisodeCount', value: 'multiple', onchange: 'handlePsEpisodeCountChange()', title: psWrap('ชักซ้ำ', '2 ครั้งขึ้นไป') },
          { kind: 'radio', name: 'psEpisodeCount', value: 'continuous', onchange: 'handlePsEpisodeCountChange()', title: psWrap('ชักต่อเนื่องไม่หยุด') }
        ])}
        <div id="psMultipleWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
          <div class="flex items-center space-x-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800">จำนวนครั้งโดยประมาณ:</span>
            <input type="number" id="psEpisodeCountNum" min="2" max="50" placeholder="เช่น 2" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
            <span class="text-xs sm:text-sm text-slate-600">ครั้ง</span>
          </div>
          <div>
            <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการระหว่างแต่ละรอบที่หยุดชัก:</span>
            ${renderPsGrid('grid-cols-1 sm:grid-cols-2', [
              { kind: 'radio', name: 'psBetweenEpisodes', value: 'awake_between', title: psWrap('ตื่นรู้ตัวดี', 'ระหว่างรอบ'), compact: true, bgWhite: true },
              { kind: 'radio', name: 'psBetweenEpisodes', value: 'lethargic_between', title: psWrap('ไม่ตื่น ซึมตลอด', 'ระหว่างรอบ'), compact: true, bgWhite: true }
            ])}
          </div>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 ลักษณะอาการชักที่สังเกตเห็น (เลือกได้หลายข้อ):</label>
      ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'psSemiology', value: 'generalized', onchange: 'handlePsSemiologyChange()', title: psWrap('เกร็งกระตุกทั้งตัว', 'แขนขาทั้งสองข้าง') },
        { name: 'psSemiology', value: 'focal', onchange: 'handlePsSemiologyChange()', title: psWrap('กระตุกหรือเกร็ง', 'เฉพาะส่วน /', 'ข้างเดียว') },
        { name: 'psSemiology', value: 'eye_rolling', onchange: 'handlePsSemiologyChange()', title: psWrap('ตาเหลือก /', 'ตาลอยค้าง') },
        { name: 'psSemiology', value: 'staring_atonic', onchange: 'handlePsSemiologyChange()', title: psWrap('เหม่อนิ่ง', 'เรียกไม่ตอบ /', 'ตัวอ่อนปวกเปียก') },
        { name: 'psSemiology', value: 'cyanosis_apnea', onchange: 'handlePsSemiologyChange()', title: psWrap('ปากเขียวคล้ำ /', 'หยุดหายใจช่วงสั้นๆ') },
        { wrapId: 'ps_card_neonate_subtle', hidden: true, name: 'psSemiology', value: 'neonate_subtle', onchange: 'handlePsSemiologyChange()', title: psWrap('ดูดปาก / เคี้ยวปาก /', 'กะพริบตาถี่ /', 'ขาเหมือนปั่นจักรยาน') },
        { wrapId: 'ps_card_infantile_spasms', hidden: true, name: 'psSemiology', value: 'infantile_spasms', onchange: 'handlePsSemiologyChange()', title: psWrap('ผวาพับตัว /', 'ก้มหัวเป็นชุดๆ') },
        { id: 'ps_semi_other_chk', onchange: "handlePsOtherChk('ps_semi_other_chk','ps_semi_other_wrap','ps_semi_other_text')", title: psWrap('อื่นๆ (ระบุลักษณะ', 'อาการ)') }
      ])}
      <div id="ps_semi_other_wrap" class="hidden mt-2">
        <input type="text" id="ps_semi_other_text" placeholder="ระบุลักษณะอาการชักหรืออาการผิดปกติที่สังเกตเห็น..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div id="psFocalWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">กระตุกหรือเกร็งด้านใด:</span>
          ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'psFocalSide', value: 'left', title: psWrap('ข้างซ้าย'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'psFocalSide', value: 'right', title: psWrap('ข้างขวา'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'psFocalSide', value: 'unsure', title: psWrap('ไม่แน่ใจข้าง'), compact: true, bgWhite: true }
          ])}
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ส่วนร่างกายที่กระตุก:</span>
          ${renderPsGrid('grid-cols-2 sm:grid-cols-4', [
            { name: 'psFocalPart', value: 'face', title: psWrap('ใบหน้า / มุมปาก'), compact: true, bgWhite: true },
            { name: 'psFocalPart', value: 'arm', title: psWrap('แขน'), compact: true, bgWhite: true },
            { name: 'psFocalPart', value: 'leg', title: psWrap('ขา'), compact: true, bgWhite: true },
            { id: 'ps_focal_other_chk', onchange: "handlePsOtherChk('ps_focal_other_chk','ps_focal_other_wrap','ps_focal_other_text')", title: psWrap('อื่นๆ (ระบุ)'), compact: true, bgWhite: true }
          ])}
          <div id="ps_focal_other_wrap" class="hidden mt-2">
            <input type="text" id="ps_focal_other_text" placeholder="ระบุส่วนร่างกายที่กระตุก..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
          </div>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 เหตุการณ์และสถานที่ขณะเกิดอาการชัก (เลือกได้หลายข้อ):</label>
      ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'psEventContext', value: 'during_fever', title: psWrap('ขณะมีไข้ตัวร้อน') },
        { name: 'psEventContext', value: 'during_sleep', title: psWrap('ขณะนอนหลับ') },
        { name: 'psEventContext', value: 'awake_playing', title: psWrap('ขณะตื่นหรือ', 'กำลังเล่น') },
        { name: 'psEventContext', value: 'in_water', title: psWrap('ขณะอาบน้ำ /', 'อยู่ในน้ำ') },
        { name: 'psEventContext', value: 'breath_holding', title: psWrap('หลังร้องไห้กลั้น', 'หายใจจนหน้าเขียว') },
        { id: 'ps_ctx_other_chk', onchange: "handlePsOtherChk('ps_ctx_other_chk','ps_ctx_other_wrap','ps_ctx_other_text')", title: psWrap('อื่นๆ (ระบุสถานที่', 'หรือเหตุการณ์)') }
      ])}
      <div id="ps_ctx_other_wrap" class="hidden mt-2">
        <input type="text" id="ps_ctx_other_text" placeholder="ระบุสถานที่หรือเหตุการณ์ขณะเกิดอาการ..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>
</div>`;

const PS_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการไข้ และอาการร่วมที่พบร่วมกับอาการชัก</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับเด็กในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 อาการไข้และการติดเชื้อร่วมด้วย -->
  <div class="py-4 border-b border-slate-100">
    ${renderPsSysHeader('flame', 'text-amber-600', '2.1 อาการไข้และการติดเชื้อร่วมด้วย', 'ps_sx_inf_none', "handlePsGroupNone('ps_sx_inf_none',['ps_sx_fever','ps_sx_uri','ps_sx_dyspnea','ps_sx_vomit','ps_sx_diarrhea','ps_sx_urinary','ps_sx_umbilical','ps_sx_jaundice'],[{wrap:'psFeverBranch',clearRadios:['psFeverTiming'],clearInputs:['psFeverTemp','ps_antipyretic_text'],clearChecks:['psFeverTempNotMeasured','ps_fever_care_none','ps_fever_sponging','ps_fever_antipyretic']},{wrap:'psAntipyreticWrap'}])")}
    ${renderPsGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'ps_sx_fever', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_fever','psFeverBranch',{radios:['psFeverTiming'],inputs:['psFeverTemp','ps_antipyretic_text'],checks:['psFeverTempNotMeasured','ps_fever_care_none','ps_fever_sponging','ps_fever_antipyretic'],wraps:['psAntipyreticWrap']})", title: psWrap('มีไข้ / ตัวร้อน') },
      { id: 'ps_sx_uri', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_uri')", title: psWrap('น้ำมูก / ไอ /', 'เจ็บคอ') },
      { id: 'ps_sx_dyspnea', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_dyspnea')", title: psWrap('หายใจหอบเหนื่อย /', 'หน้าอกบุ๋ม') },
      { id: 'ps_sx_vomit', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_vomit')", title: psWrap('อาเจียน') },
      { id: 'ps_sx_diarrhea', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_diarrhea')", title: psWrap('ถ่ายเหลว / ท้องเสีย') },
      { id: 'ps_sx_urinary', onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_urinary')", title: psWrap('ปัสสาวะกลิ่นฉุน /', 'ขุ่น / แสบขัด') },
      { wrapId: 'ps_card_umbilical', id: 'ps_sx_umbilical', hidden: true, onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_umbilical')", title: psWrap('สะดือบวมแดง /', 'มีหนอง') },
      { wrapId: 'ps_card_jaundice', id: 'ps_sx_jaundice', hidden: true, onchange: "handlePsItemToggle('ps_sx_inf_none','ps_sx_jaundice')", title: psWrap('ตาเหลือง /', 'ตัวเหลือง') }
    ])}

    <!-- กิ่งย่อยเมื่อเลือก มีไข้ / ตัวร้อน (รวมเช็ดตัวและยาลดไข้เฉพาะเมื่อมีไข้) -->
    <div id="psFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div>
        <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ระยะเวลาที่มีไข้ก่อนชัก:</span>
        ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'psFeverTiming', value: 'lt_24h', title: psWrap('มีไข้ไม่เกิน', '24 ชม. ก่อนชัก'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'psFeverTiming', value: 'gt_24h', title: psWrap('มีไข้เกิน', '24 ชม. ก่อนชัก'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'psFeverTiming', value: 'after_seizure', title: psWrap('เพิ่งตัวร้อนหลังชัก'), compact: true, bgWhite: true }
        ])}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="psFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 39.2" oninput="if(this.value.trim()){var c=document.getElementById('psFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPsOpt({ id: 'psFeverTempNotMeasured', onchange: 'handlePsTempNotMeasured()', title: psWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPsSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'ps_fever_care_none', "handlePsGroupNone('ps_fever_care_none',['ps_fever_sponging','ps_fever_antipyretic'],[{wrap:'psAntipyreticWrap',clearInputs:['ps_antipyretic_text']}])", psWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPsGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'ps_fever_sponging', onchange: "handlePsItemToggle('ps_fever_care_none','ps_fever_sponging')", title: psWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'ps_fever_antipyretic', onchange: "handlePsItemToggle('ps_fever_care_none','ps_fever_antipyretic','psAntipyreticWrap',{inputs:['ps_antipyretic_text']})", title: psWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="psAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="ps_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 07:30 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>

  <!-- 2.2 อาการเตือนทางระบบประสาทและระบบไหลเวียน -->
  <div class="pt-4">
    ${renderPsSysHeader('activity', 'text-rose-600', '2.2 อาการเตือนทางระบบประสาทและระบบไหลเวียน', 'ps_sx_neuro_none', "handlePsGroupNone('ps_sx_neuro_none',['ps_sx_limb_weak','ps_sx_face_eye_asym','ps_sx_petechiae','ps_sx_poor_perfusion','ps_sx_poor_feeding','ps_sx_fontanelle','ps_sx_high_cry','ps_sx_headache','ps_sx_stiff_neck','ps_sx_ataxia'])")}
    ${renderPsGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'ps_sx_limb_weak', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_limb_weak')", title: psWrap('แขนขาอ่อนแรง', 'ข้างใดข้างหนึ่ง') },
      { id: 'ps_sx_face_eye_asym', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_face_eye_asym')", title: psWrap('ปากเบี้ยว /', 'ตาเขเฉียบพลัน') },
      { id: 'ps_sx_petechiae', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_petechiae')", title: psWrap('ผื่นจุดจ้ำเลือด', 'ตามตัว') },
      { id: 'ps_sx_poor_perfusion', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_poor_perfusion')", title: psWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'ps_sx_poor_feeding', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_poor_feeding')", title: psWrap('ไม่ยอมดูดนม /', 'กินดื่มไม่ได้เลย') },
      { wrapId: 'ps_card_fontanelle', id: 'ps_sx_fontanelle', hidden: true, onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_fontanelle')", title: psWrap('กระหม่อมหน้าโป่งตึง') },
      { wrapId: 'ps_card_high_cry', id: 'ps_sx_high_cry', hidden: true, onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_high_cry')", title: psWrap('ร้องเสียงแหลม /', 'ตัวอ่อนปวกเปียก') },
      { wrapId: 'ps_card_headache', id: 'ps_sx_headache', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_headache')", title: psWrap('ปวดศีรษะรุนแรง') },
      { wrapId: 'ps_card_stiff_neck', id: 'ps_sx_stiff_neck', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_stiff_neck')", title: psWrap('คอแข็ง', 'ก้มคอไม่ได้') },
      { wrapId: 'ps_card_ataxia', id: 'ps_sx_ataxia', onchange: "handlePsItemToggle('ps_sx_neuro_none','ps_sx_ataxia')", title: psWrap('เดินเซ /', 'ทรงตัวไม่ได้') }
    ])}
  </div>
</div>`;

const PS_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติแรกคลอด ประวัติชักเดิม ปัจจัยกระตุ้น และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติชักเดิม ยากันชัก อุบัติเหตุ วัคซีน และอาการอื่นๆ ที่ต้องการแจ้งแพทย์</p>
    </div>
  </div>

  <!-- 3.1 ประวัติแรกคลอดและโภชนาการทารก (<= 6 เดือน) -->
  <div id="psPerinatalSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    ${renderPsSysHeader('baby', 'text-sky-600', '3.1 ประวัติแรกคลอดและโภชนาการทารก (≤ 6 เดือน)', 'ps_peri_none', "handlePsGroupNone('ps_peri_none',['ps_peri_preterm','ps_peri_asphyxia_nicu','ps_peri_no_vitk','ps_peri_comp','ps_peri_dilute_milk'],[{wrap:'psPeriCompWrap',clearInputs:['ps_peri_comp_text']}])", psWrap('ไม่มีประวัติเสี่ยง', 'แรกคลอด'))}
    ${renderPsGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'ps_peri_preterm', onchange: "handlePsItemToggle('ps_peri_none','ps_peri_preterm')", title: psWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)') },
      { id: 'ps_peri_asphyxia_nicu', onchange: "handlePsItemToggle('ps_peri_none','ps_peri_asphyxia_nicu')", title: psWrap('ขาดออกซิเจนแรกคลอด', '/ เคยนอน NICU') },
      { wrapId: 'ps_card_vitk', id: 'ps_peri_no_vitk', hidden: true, onchange: "handlePsItemToggle('ps_peri_none','ps_peri_no_vitk')", title: psWrap('ไม่แน่ใจหรือ', 'ไม่ได้ฉีดวิตามินเค', 'แรกคลอด') },
      { wrapId: 'ps_card_peri_comp', id: 'ps_peri_comp', hidden: true, onchange: "handlePsItemToggle('ps_peri_none','ps_peri_comp','psPeriCompWrap',{inputs:['ps_peri_comp_text']})", title: psWrap('ภาวะแทรกซ้อน', 'หลังคลอด /', 'ตัวเหลืองส่องไฟ') },
      { wrapId: 'ps_card_dilute_milk', id: 'ps_peri_dilute_milk', hidden: true, onchange: "handlePsItemToggle('ps_peri_none','ps_peri_dilute_milk')", title: psWrap('ชงนมเจือจาง /', 'ป้อนน้ำเปล่า', 'ปริมาณมาก') }
    ])}
    <div id="psPeriCompWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
      <input type="text" id="ps_peri_comp_text" placeholder="เช่น ตัวเหลืองส่องไฟ สำลักขี้เทา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ประวัติชักเดิม ประวัติครอบครัว และปัจจัยกระตุ้น -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPsSysHeader('shield-alert', 'text-indigo-600', '3.2 ประวัติชักเดิม ประวัติครอบครัว และปัจจัยกระตุ้น', 'ps_sx_risk_none', "handlePsGroupNone('ps_sx_risk_none',['ps_risk_prev_fs','ps_risk_epilepsy','ps_risk_fam_epilepsy','ps_risk_head_trauma','ps_risk_toxin','ps_risk_vaccine','ps_risk_dev_delay'],[{wrap:'psPrevFsWrap',clearInputs:['ps_prev_fs_text']},{wrap:'psEpilepsyWrap',clearInputs:['ps_epilepsy_med_text'],clearRadios:['psEpilepsyAdherence']},{wrap:'psHeadTraumaWrap',clearInputs:['ps_head_trauma_text']},{wrap:'psToxinWrap',clearInputs:['ps_toxin_text']},{wrap:'psVaccineWrap',clearInputs:['ps_vaccine_text']},{wrap:'psDevDelayWrap',clearInputs:['ps_dev_delay_text']}])", psWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
    ${renderPsGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'ps_risk_prev_fs', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_prev_fs','psPrevFsWrap',{inputs:['ps_prev_fs_text']})", title: psWrap('เคยมีประวัติชัก', 'จากไข้สูงมาก่อน') },
      { id: 'ps_risk_epilepsy', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_epilepsy','psEpilepsyWrap',{inputs:['ps_epilepsy_med_text'],radios:['psEpilepsyAdherence']})", title: psWrap('เป็นโรคลมชักเดิม /', 'กินยากันชักประจำ') },
      { id: 'ps_risk_fam_epilepsy', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_fam_epilepsy')", title: psWrap('พ่อแม่หรือพี่น้อง', 'เคยเป็นลมชัก') },
      { id: 'ps_risk_head_trauma', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_head_trauma','psHeadTraumaWrap',{inputs:['ps_head_trauma_text']})", title: psWrap('ศีรษะกระแทก /', 'ตกจากที่สูง') },
      { wrapId: 'ps_card_risk_toxin', id: 'ps_risk_toxin', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_toxin','psToxinWrap',{inputs:['ps_toxin_text']})", title: psWrap('สงสัยกินยาของ', 'ผู้ใหญ่ / สารเคมี', '/ ของมีพิษ') },
      { id: 'ps_risk_vaccine', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_vaccine','psVaccineWrap',{inputs:['ps_vaccine_text']})", title: psWrap('เพิ่งได้รับวัคซีน', 'ภายใน 72 ชม.') },
      { id: 'ps_risk_dev_delay', onchange: "handlePsItemToggle('ps_sx_risk_none','ps_risk_dev_delay','psDevDelayWrap',{inputs:['ps_dev_delay_text']})", title: psWrap('มีพัฒนาการล่าช้า', 'หรือโรคทางสมองเดิม') }
    ])}

    <div id="psPrevFsWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุอายุที่ชักครั้งแรก หรือจำนวนครั้งที่เคยชัก:</label>
      <input type="text" id="ps_prev_fs_text" placeholder="เช่น เคยชักครั้งแรกตอนอายุ 1 ขวบ รวม 2 ครั้ง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div id="psEpilepsyWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
      <div>
        <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ชื่อยากันชักที่กินประจำ (ถ้าทราบ):</label>
        <input type="text" id="ps_epilepsy_med_text" placeholder="เช่น Keppra, Depakine, Phenobarbital..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
      </div>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">ความสม่ำเสมอในการกินยา:</span>
        ${renderPsGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'psEpilepsyAdherence', value: 'regular', title: psWrap('กินยาครบสม่ำเสมอ'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'psEpilepsyAdherence', value: 'missed', title: psWrap('ลืมกินยาหรือขาดยา'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'psEpilepsyAdherence', value: 'dose_changed', title: psWrap('เพิ่งปรับขนาดยา'), compact: true, bgWhite: true }
        ])}
      </div>
    </div>

    <div id="psHeadTraumaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเวลาและเหตุการณ์ศีรษะกระแทก:</label>
      <input type="text" id="ps_head_trauma_text" placeholder="เช่น ตกเตียงหรือล้มหัวกระแทกเมื่อ 2 ชม. ก่อน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psToxinWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยา สารเคมี หรือของมีพิษที่สงสัย:</label>
      <input type="text" id="ps_toxin_text" placeholder="เช่น ยาลดน้ำตาล ยาความดัน ลูกเหม็น ยาฆ่าแมลง..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psVaccineWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดวัคซีนที่เพิ่งได้รับ (ถ้าทราบ):</label>
      <input type="text" id="ps_vaccine_text" placeholder="เช่น วัคซีนรวม DTP / ไข้หวัดใหญ่..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="psDevDelayWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคทางสมองเดิมหรือพัฒนาการล่าช้า:</label>
      <input type="text" id="ps_dev_delay_text" placeholder="เช่น ภาวะสมองพิการ (CP) พัฒนาการช้า..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.3 อาการอื่นๆ ที่ผู้ปกครองต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="ps_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PS_FORM_HTML = `
<div id="pediatricSeizureQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_seizure">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>หากเด็กกำลังชักอยู่ในขณะนี้ ให้รีบแจ้งพยาบาลทันที</strong> จัดท่าเด็กนอนตะแคง ห้ามงัดปากหรือสอดสิ่งของเข้าปาก</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> กำลังชักหรือชักนานเกิน 5 นาที, ชักซ้ำหลายรอบ, หยุดชักแล้วไม่ตื่นหรือซึมลงมาก, หายใจลำบากหรือปากเขียวคล้ำ, แขนขาอ่อนแรงข้างใดข้างหนึ่ง, หรือมีผื่นจุดจ้ำเลือดตามตัว</p>
      </div>
    </div>
  </div>
  ${PS_CARD1_HTML}
  ${PS_CARD2_HTML}
  ${PS_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_seizure',
  recordCc: 'pediatric_seizure',
  titleTh: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
  titleEn: 'Pediatric Seizure (< 6 yrs)',
  icon: 'zap',
  sectionDomId: 'pediatricSeizureQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="zap" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
  timeFields: ['psStartTime'],
  branchIds: [
    'psMultipleWrap', 'ps_semi_other_wrap', 'psFocalWrap', 'ps_focal_other_wrap',
    'ps_ctx_other_wrap', 'psFeverBranch', 'psAntipyreticWrap', 'psPerinatalSection',
    'psPeriCompWrap', 'psPrevFsWrap', 'psEpilepsyWrap', 'psHeadTraumaWrap',
    'psToxinWrap', 'psVaccineWrap', 'psDevDelayWrap'
  ],
  inputIdsToClear: [
    'psStartTime', 'psEpisodeCountNum', 'ps_semi_other_text', 'ps_focal_other_text',
    'ps_ctx_other_text', 'psFeverTemp', 'ps_antipyretic_text', 'ps_peri_comp_text',
    'ps_prev_fs_text', 'ps_epilepsy_med_text', 'ps_head_trauma_text', 'ps_toxin_text',
    'ps_vaccine_text', 'ps_dev_delay_text', 'ps_other_free'
  ],
  formHtml: PS_FORM_HTML,

  algorithm: {
    id: 'pediatric_seizure',
    schemaCode: 'pediatric_seizure',
    titleTh: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
    titleEn: 'Pediatric Seizure (< 6 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Active seizure / status epilepticus (>5m or continuous or lethargic between), seizure <= 6m infant, CNS infection/meningitis, focal deficit/lethargy, head trauma/submersion/toxin/hyponatremia, shock/hypoglycemia' },
      { level: 2, criteria: 'Complex febrile seizure (>=15m, >=2 episodes, or focal without deficit), first afebrile seizure, infantile spasms, missed antiepileptic dose' },
      { level: 4, criteria: 'Simple febrile seizure (>6m-6y): single generalized seizure <= 5m with fever, alert baseline, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPsAgeAdaptiveUi(ageRes.ageMonths);
  },

  onSelectForm() {
    applyPsAgeAdaptiveUi(getCurrentPsAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? psConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPsAgeAdaptiveUi(m !== null ? m : getCurrentPsAgeMonths());
  },

  resetForm() {
    [
      'psCurrentState', 'psDuration', 'psEpisodeCount', 'psBetweenEpisodes',
      'psFocalSide', 'psFeverTiming', 'psEpilepsyAdherence'
    ].forEach(n => setPsRadioVal(n, ''));
    ['psSemiology', 'psFocalPart', 'psEventContext'].forEach(n => setPsCheckboxGroup(n, []));
    [
      'psStartTimeUnknown', 'ps_semi_other_chk', 'ps_focal_other_chk', 'ps_ctx_other_chk',
      'ps_sx_inf_none', 'ps_sx_fever', 'psFeverTempNotMeasured', 'ps_fever_care_none',
      'ps_fever_sponging', 'ps_fever_antipyretic', 'ps_sx_uri', 'ps_sx_dyspnea',
      'ps_sx_vomit', 'ps_sx_diarrhea', 'ps_sx_urinary', 'ps_sx_umbilical', 'ps_sx_jaundice',
      'ps_sx_neuro_none', 'ps_sx_limb_weak', 'ps_sx_face_eye_asym', 'ps_sx_petechiae',
      'ps_sx_poor_perfusion', 'ps_sx_poor_feeding', 'ps_sx_fontanelle', 'ps_sx_high_cry',
      'ps_sx_headache', 'ps_sx_stiff_neck', 'ps_sx_ataxia',
      'ps_peri_none', 'ps_peri_preterm', 'ps_peri_asphyxia_nicu', 'ps_peri_no_vitk',
      'ps_peri_comp', 'ps_peri_dilute_milk',
      'ps_sx_risk_none', 'ps_risk_prev_fs', 'ps_risk_epilepsy', 'ps_risk_fam_epilepsy',
      'ps_risk_head_trauma', 'ps_risk_toxin', 'ps_risk_vaccine', 'ps_risk_dev_delay'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePsBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    applyPsAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = psConvertAgeToMonths(ageVal, ageUnit);
    const { isLte1m, isGt1mTo6m, isLte6m, isGt6m } = getPsAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const startTimeUnknown = chk('psStartTimeUnknown');
    const episodeCount = getPsRadioVal('psEpisodeCount') || '';
    const rawSemi = getPsCheckedVals('psSemiology').filter(s =>
      (isLte1m || s !== 'neonate_subtle') && (isGt1mTo6m || s !== 'infantile_spasms')
    );
    const isFocal = rawSemi.includes('focal');

    const fever = chk('ps_sx_fever');
    const feverTempNotMeasured = fever && chk('psFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('ps_fever_antipyretic');

    const periComp = isLte1m && chk('ps_peri_comp');
    const riskPrevFs = chk('ps_risk_prev_fs');
    const riskEpilepsy = chk('ps_risk_epilepsy');
    const riskHeadTrauma = chk('ps_risk_head_trauma');
    const riskToxin = isGt6m && chk('ps_risk_toxin');
    const riskVaccine = chk('ps_risk_vaccine');
    const riskDevDelay = chk('ps_risk_dev_delay');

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
      chief_complaint: 'pediatric_seizure',
      chief_complaint_title: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      currentState: getPsRadioVal('psCurrentState') || '',
      startTimeUnknown,
      startTime: !startTimeUnknown ? val('psStartTime') : '',
      duration: getPsRadioVal('psDuration') || '',
      episodeCount,
      episodeCountNum: episodeCount === 'multiple' ? (parseInt(val('psEpisodeCountNum'), 10) || null) : null,
      betweenEpisodes: episodeCount === 'multiple' ? (getPsRadioVal('psBetweenEpisodes') || '') : '',
      semiologies: rawSemi,
      semiOtherText: chk('ps_semi_other_chk') ? val('ps_semi_other_text') : '',
      focalSide: isFocal ? (getPsRadioVal('psFocalSide') || '') : '',
      focalParts: isFocal ? getPsCheckedVals('psFocalPart') : [],
      focalOtherText: (isFocal && chk('ps_focal_other_chk')) ? val('ps_focal_other_text') : '',
      eventContexts: getPsCheckedVals('psEventContext'),
      ctxOtherText: chk('ps_ctx_other_chk') ? val('ps_ctx_other_text') : '',
      psInfNone: chk('ps_sx_inf_none'),
      fever,
      feverTiming: fever ? (getPsRadioVal('psFeverTiming') || '') : '',
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('psFeverTemp') : '',
      feverCareNone: fever && chk('ps_fever_care_none'),
      feverSponging: fever && chk('ps_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('ps_antipyretic_text') : '',
      uri: chk('ps_sx_uri'),
      dyspnea: chk('ps_sx_dyspnea'),
      vomit: chk('ps_sx_vomit'),
      diarrhea: chk('ps_sx_diarrhea'),
      urinary: chk('ps_sx_urinary'),
      umbilicalRed: isLte1m && chk('ps_sx_umbilical'),
      jaundice: isLte1m && chk('ps_sx_jaundice'),
      psNeuroNone: chk('ps_sx_neuro_none'),
      limbWeakness: chk('ps_sx_limb_weak'),
      faceEyeAsym: chk('ps_sx_face_eye_asym'),
      petechiae: chk('ps_sx_petechiae'),
      poorPerfusion: chk('ps_sx_poor_perfusion'),
      poorFeeding: chk('ps_sx_poor_feeding'),
      fontanelleBulging: isLte6m && chk('ps_sx_fontanelle'),
      highPitchedCry: isLte6m && chk('ps_sx_high_cry'),
      severeHeadache: isGt6m && chk('ps_sx_headache'),
      stiffNeck: isGt6m && chk('ps_sx_stiff_neck'),
      ataxia: isGt6m && chk('ps_sx_ataxia'),
      psPeriNone: isLte6m && chk('ps_peri_none'),
      periPreterm: isLte6m && chk('ps_peri_preterm'),
      periAsphyxiaNicu: isLte6m && chk('ps_peri_asphyxia_nicu'),
      periNoVitK: isLte1m && chk('ps_peri_no_vitk'),
      periComp,
      periCompText: periComp ? val('ps_peri_comp_text') : '',
      periDiluteMilk: isGt1mTo6m && chk('ps_peri_dilute_milk'),
      psRiskNone: chk('ps_sx_risk_none'),
      riskPrevFs,
      prevFsText: riskPrevFs ? val('ps_prev_fs_text') : '',
      riskEpilepsy,
      epilepsyMedText: riskEpilepsy ? val('ps_epilepsy_med_text') : '',
      epilepsyAdherence: riskEpilepsy ? (getPsRadioVal('psEpilepsyAdherence') || '') : '',
      riskFamEpilepsy: chk('ps_risk_fam_epilepsy'),
      riskHeadTrauma,
      headTraumaText: riskHeadTrauma ? val('ps_head_trauma_text') : '',
      riskToxin,
      toxinText: riskToxin ? val('ps_toxin_text') : '',
      riskVaccine,
      vaccineText: riskVaccine ? val('ps_vaccine_text') : '',
      riskDevDelay,
      devDelayText: riskDevDelay ? val('ps_dev_delay_text') : '',
      otherSymptomsFree: val('ps_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricSeizureOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = psConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPsAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePsBranch(wrapId, Boolean(v));
    };

    setPsRadioVal('psCurrentState', patient.currentState);
    setElChk('psStartTimeUnknown', patient.startTimeUnknown);
    setElVal('psStartTime', patient.startTimeUnknown ? '' : (patient.startTime || ''));
    setPsRadioVal('psDuration', patient.duration);
    setPsRadioVal('psEpisodeCount', patient.episodeCount);
    handlePsEpisodeCountChange();
    if (patient.episodeCount === 'multiple') {
      setElVal('psEpisodeCountNum', patient.episodeCountNum ?? '');
      setPsRadioVal('psBetweenEpisodes', patient.betweenEpisodes);
    }

    setPsCheckboxGroup('psSemiology', patient.semiologies);
    handlePsSemiologyChange();
    setElChk('ps_semi_other_chk', Boolean(patient.semiOtherText), 'ps_semi_other_wrap');
    setElVal('ps_semi_other_text', patient.semiOtherText || '');
    if (Array.isArray(patient.semiologies) && patient.semiologies.includes('focal')) {
      setPsRadioVal('psFocalSide', patient.focalSide);
      setPsCheckboxGroup('psFocalPart', patient.focalParts);
      setElChk('ps_focal_other_chk', Boolean(patient.focalOtherText), 'ps_focal_other_wrap');
      setElVal('ps_focal_other_text', patient.focalOtherText || '');
    }

    setPsCheckboxGroup('psEventContext', patient.eventContexts);
    setElChk('ps_ctx_other_chk', Boolean(patient.ctxOtherText), 'ps_ctx_other_wrap');
    setElVal('ps_ctx_other_text', patient.ctxOtherText || '');

    setElChk('ps_sx_inf_none', patient.psInfNone);
    setElChk('ps_sx_fever', patient.fever, 'psFeverBranch');
    if (patient.fever) {
      setPsRadioVal('psFeverTiming', patient.feverTiming);
      setElChk('psFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('psFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElChk('ps_fever_care_none', patient.feverCareNone);
      setElChk('ps_fever_sponging', patient.feverSponging);
      setElChk('ps_fever_antipyretic', patient.feverAntipyretic, 'psAntipyreticWrap');
      setElVal('ps_antipyretic_text', patient.antipyreticText || '');
    }

    [
      ['ps_sx_uri', patient.uri], ['ps_sx_dyspnea', patient.dyspnea], ['ps_sx_vomit', patient.vomit],
      ['ps_sx_diarrhea', patient.diarrhea], ['ps_sx_urinary', patient.urinary],
      ['ps_sx_umbilical', patient.umbilicalRed], ['ps_sx_jaundice', patient.jaundice],
      ['ps_sx_neuro_none', patient.psNeuroNone], ['ps_sx_limb_weak', patient.limbWeakness],
      ['ps_sx_face_eye_asym', patient.faceEyeAsym], ['ps_sx_petechiae', patient.petechiae],
      ['ps_sx_poor_perfusion', patient.poorPerfusion], ['ps_sx_poor_feeding', patient.poorFeeding],
      ['ps_sx_fontanelle', patient.fontanelleBulging], ['ps_sx_high_cry', patient.highPitchedCry],
      ['ps_sx_headache', patient.severeHeadache], ['ps_sx_stiff_neck', patient.stiffNeck], ['ps_sx_ataxia', patient.ataxia],
      ['ps_peri_none', patient.psPeriNone], ['ps_peri_preterm', patient.periPreterm],
      ['ps_peri_asphyxia_nicu', patient.periAsphyxiaNicu], ['ps_peri_no_vitk', patient.periNoVitK],
      ['ps_peri_dilute_milk', patient.periDiluteMilk],
      ['ps_sx_risk_none', patient.psRiskNone], ['ps_risk_fam_epilepsy', patient.riskFamEpilepsy]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('ps_peri_comp', patient.periComp, 'psPeriCompWrap');
    setElVal('ps_peri_comp_text', patient.periCompText || '');
    setElChk('ps_risk_prev_fs', patient.riskPrevFs, 'psPrevFsWrap');
    setElVal('ps_prev_fs_text', patient.prevFsText || '');
    setElChk('ps_risk_epilepsy', patient.riskEpilepsy, 'psEpilepsyWrap');
    setElVal('ps_epilepsy_med_text', patient.epilepsyMedText || '');
    setPsRadioVal('psEpilepsyAdherence', patient.epilepsyAdherence);
    setElChk('ps_risk_head_trauma', patient.riskHeadTrauma, 'psHeadTraumaWrap');
    setElVal('ps_head_trauma_text', patient.headTraumaText || '');
    setElChk('ps_risk_toxin', patient.riskToxin, 'psToxinWrap');
    setElVal('ps_toxin_text', patient.toxinText || '');
    setElChk('ps_risk_vaccine', patient.riskVaccine, 'psVaccineWrap');
    setElVal('ps_vaccine_text', patient.vaccineText || '');
    setElChk('ps_risk_dev_delay', patient.riskDevDelay, 'psDevDelayWrap');
    setElVal('ps_dev_delay_text', patient.devDelayText || '');

    setElVal('ps_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricSeizureRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricSeizureRedFlags,
  updateOutputs: updatePediatricSeizureOutputs,

  seedPatients: [
    {
      id: 'case-ps-01',
      queue_number: 'P1-041',
      hn: '6794101',
      name: 'ด.ช.ต้นบุญ สุขสวัสดิ์',
      age: 14,
      ageUnit: 'days',
      weightKg: 3.4,
      gender: 'ชาย',
      chief_complaint: 'pediatric_seizure',
      chief_complaint_title: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T07:00:00.000Z',
      currentState: 'stopped_lethargic',
      startTime: '06:35',
      duration: '1_to_5m',
      episodeCount: 'single',
      semiologies: ['neonate_subtle', 'focal'],
      focalSide: 'right',
      focalParts: ['arm'],
      eventContexts: ['during_fever'],
      psInfNone: false,
      fever: true,
      feverTiming: 'lt_24h',
      feverTemp: '38.6',
      feverCareNone: true,
      psNeuroNone: false,
      poorFeeding: true,
      fontanelleBulging: true,
      psPeriNone: true,
      psRiskNone: true,
      otherSymptomsFree: 'ดูดปากสลับขาเหมือนปั่นจักรยานและกระตุกแขนขวา ไม่ยอมดูดนม',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ps-02',
      queue_number: 'P2-042',
      hn: '6794102',
      name: 'ด.ญ.ใบบัว ทองดี',
      age: 4,
      ageUnit: 'months',
      weightKg: 6.1,
      gender: 'หญิง',
      chief_complaint: 'pediatric_seizure',
      chief_complaint_title: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T07:10:00.000Z',
      currentState: 'stopped_lethargic',
      startTime: '06:45',
      duration: '5_to_14m',
      episodeCount: 'single',
      semiologies: ['generalized', 'eye_rolling'],
      eventContexts: ['awake_playing'],
      psInfNone: true,
      psNeuroNone: true,
      psPeriNone: false,
      periDiluteMilk: true,
      psRiskNone: true,
      otherSymptomsFree: 'ชักเกร็งทั้งตัวนานประมาณ 6 นาที หลังชงนมเจือจางและป้อนน้ำเปล่า',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ps-03',
      queue_number: 'P3-043',
      hn: '6794103',
      name: 'ด.ช.กฤตยชญ์ พงษ์เพชร',
      age: 3,
      ageUnit: 'years',
      weightKg: 14.5,
      gender: 'ชาย',
      chief_complaint: 'pediatric_seizure',
      chief_complaint_title: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T07:20:00.000Z',
      currentState: 'stopped_lethargic',
      startTime: '06:50',
      duration: 'gte_15m',
      episodeCount: 'single',
      semiologies: ['focal'],
      focalSide: 'left',
      focalParts: ['arm', 'leg'],
      eventContexts: ['during_fever'],
      psInfNone: false,
      fever: true,
      feverTiming: 'lt_24h',
      feverTemp: '39.6',
      feverAntipyretic: true,
      antipyreticText: 'พาราเซตามอล 06:00 น.',
      psNeuroNone: false,
      limbWeakness: true,
      psRiskNone: true,
      otherSymptomsFree: 'ชักกระตุกซีกซ้ายนาน 18 นาที หยุดชักแล้วแขนขาซ้ายยังอ่อนแรงและซึม',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ps-04',
      queue_number: 'P4-044',
      hn: '6794104',
      name: 'ด.ญ.ชมพูนุท วงศ์ษา',
      age: 2,
      ageUnit: 'years',
      weightKg: 12.2,
      gender: 'หญิง',
      chief_complaint: 'pediatric_seizure',
      chief_complaint_title: 'ชัก / เกร็งกระตุก ในเด็กอายุ < 6 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T07:35:00.000Z',
      currentState: 'stopped_awake',
      startTime: '07:10',
      duration: '1_to_5m',
      episodeCount: 'single',
      semiologies: ['generalized', 'eye_rolling'],
      eventContexts: ['during_fever'],
      psInfNone: false,
      fever: true,
      feverTiming: 'lt_24h',
      feverTemp: '39.2',
      feverSponging: true,
      feverAntipyretic: true,
      antipyreticText: 'พาราเซตามอล 07:15 น.',
      uri: true,
      psNeuroNone: true,
      psRiskNone: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
