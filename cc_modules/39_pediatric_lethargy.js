// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 39_pediatric_lethargy.js
// อาการนำ: ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี (Infant Lethargy / Poor Feeding < 1 yr)
// ออกแบบตามหลัก THE MISFITS + มาตรฐาน 2 ช่วงอายุเด็ก (<= 1 เดือน, > 1 – 12 เดือน)
// + กฎรวมขอบบน (min, max] + Uniform Typography Scaling + Zero Default Bias
// =========================================================================

const PL_NEONATE_MAX_MONTHS = 1;

const PL_LABELS = {
  ageStage: {
    lt_1m: 'ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_12m': 'ทารก (> 1 – 12 เดือน)'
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
  alertness: {
    alert_consolable: 'ยังตื่นลืมตา ยิ้ม หรือปลอบได้บ้าง',
    lethargic_weak: 'ซึม หลับมาก ปลุกตื่นยาก หรือร้องเสียงแผ่ว',
    unresponsive_floppy: 'ปลุกไม่ตื่นเลย / ตัวอ่อนปวกเปียก'
  },
  feeding: {
    normal: 'ดูดนมได้ใกล้เคียงปกติ',
    decreased: 'ดูดนมลดลงมากกว่าครึ่ง',
    tired_feeding: 'ดูดได้นิดเดียวแล้วเหนื่อย/หยุดพักบ่อย',
    refusing: 'ไม่ยอมดูดนมเลย/อาเจียนออกหมด'
  },
  urine: {
    normal: 'ผ้าอ้อมเปียกปกติ (≥ 6 ผืน/วัน)',
    decreased: 'ผ้าอ้อมเปียกน้อยลง (< 4 ผืน/วัน)',
    anuria: 'ไม่ปัสสาวะเกิน 6–8 ชั่วโมง'
  },
  eventContext: {
    long_sleep: 'นอนหลับนานผิดปกติ ปลุกไม่ตื่นมากินนม',
    after_fever: 'ซึมลงหลังมีไข้/ป่วย',
    after_gi: 'ซึมลงหลังอาเจียนหรือถ่ายเหลว',
    legs_up_lethargic: 'ร้องไห้งอขาเป็นพักๆ สลับซึมลง'
  },
  vomitChar: {
    milk_food: 'นมหรือเศษอาหาร',
    bilious_green: 'สีเขียวเข้ม/เหลืองปนเขียว',
    bloody_coffee: 'ปนเลือดสด/สีดำคล้ายกากกาแฟ',
    projectile: 'อาเจียนพุ่งแรงทุกครั้งหลังดูดนม'
  },
  diarrheaStool: {
    watery: 'เหลวเป็นน้ำ',
    loose_mushy: 'เละๆ',
    bloody_mucus: 'มีมูกเลือดปน',
    melena_tarry: 'สีดำเหนียว'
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
function plConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePlAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '1m_to_12m';
  if (ageMonths <= PL_NEONATE_MAX_MONTHS) return 'lt_1m';
  return '1m_to_12m';
}

function getPlAgeFlags(ageMonths) {
  const stage = resolvePlAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte1m = valid && ageMonths <= PL_NEONATE_MAX_MONTHS;
  const isGt1m = !valid || ageMonths > PL_NEONATE_MAX_MONTHS;
  return { stage, isLte1m, isGt1m };
}

function getCurrentPlAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return plConvertAgeToMonths(val, unit);
}

// --- DOM Helpers ---
function togglePlBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPlRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPlRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPlCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPlCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPlChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = document.getElementById(id);
  if (cb) cb.checked = false;
  if (wrapId) togglePlBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPlCheckboxGroup(n, []));
  radios.forEach(r => setPlRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePlOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePlBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePlGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePlBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPlCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPlRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePlItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePlBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPlCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPlRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePlBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePlLastFeedUnknown() {
  const unk = Boolean(document.getElementById('plLastFeedUnknown')?.checked);
  const tEl = document.getElementById('plLastFeedTime');
  if (unk && tEl) tEl.value = '';
}

function handlePlTempNotMeasured() {
  const nm = Boolean(document.getElementById('plFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('plFeverTemp');
  if (nm && tEl) tEl.value = '';
}

// --- 2-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPlAgeAdaptiveUi(ageMonths) {
  const { stage, isLte1m, isGt1m } = getPlAgeFlags(ageMonths);

  const badgeText = document.getElementById('plAgeStageBadgeText');
  const stageDescMap = {
    lt_1m: 'ชุดคำถาม: ทารกแรกเกิด (≤ 1 เดือน)',
    '1m_to_12m': 'ชุดคำถาม: ทารก (> 1 – 12 เดือน)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['1m_to_12m'];

  // 1.4 Intussusception crying context (> 1m only)
  togglePlBranch('pl_card_ctx_legs_up', isGt1m);
  if (!isGt1m) {
    setPlCheckboxGroup('plEventContext', getPlCheckedVals('plEventContext').filter(v => v !== 'legs_up_lethargic'));
  }

  // 2.2 Umbilical infection (<= 1m only)
  togglePlBranch('pl_card_umbilical', isLte1m);
  if (!isLte1m) clearPlChk('pl_sx_umbilical');

  // 2.3 Neonatal subtle seizure (<= 1m only)
  togglePlBranch('pl_card_neonate_subtle', isLte1m);
  if (!isLte1m) clearPlChk('pl_sx_neonate_subtle');

  // 3.1 Neonate maternal/vitK/comp (<= 1m only)
  togglePlBranch('pl_card_maternal_prom', isLte1m);
  togglePlBranch('pl_card_vitk', isLte1m);
  togglePlBranch('pl_card_peri_comp', isLte1m);
  if (!isLte1m) {
    clearPlChk('pl_peri_maternal_prom');
    clearPlChk('pl_peri_no_vitk');
    clearPlChk('pl_peri_comp', 'plPeriCompWrap', ['pl_peri_comp_text']);
  }

  // 3.2 Honey / herbal / adult meds (> 1m only)
  togglePlBranch('pl_card_honey_toxin', isGt1m);
  if (!isGt1m) {
    clearPlChk('pl_risk_honey_toxin', 'plHoneyToxinWrap', ['pl_honey_toxin_text']);
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function plWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPlOpt(opt) {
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

function renderPlGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPlOpt).join('\n')}</div>`;
}

function renderPlSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = plWrap('ไม่มีอาการในหมวดนี้')) {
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

// --- Red Flag Evaluator (Pediatric Lethargy / Poor Feeding < 1 yr — 8 Clinical Groups) ---
function evaluatePediatricLethargyRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = plConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte1m, isGt1m } = getPlAgeFlags(ageMonths);
  const eventContexts = Array.isArray(patient.eventContexts) ? patient.eventContexts : [];
  const vomitChars = Array.isArray(patient.vomitChars) ? patient.vomitChars : [];
  const diarrheaStools = Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : [];

  // 1. Unresponsive / Apnea / Cyanosis / Shock
  if (patient.alertness === 'unresponsive_floppy' || patient.apneaCyanosis || patient.dyspnea || patient.poorPerfusion) {
    const parts = [];
    if (patient.alertness === 'unresponsive_floppy') parts.push('ปลุกไม่ตื่นเลย/ตัวอ่อนปวกเปียก');
    if (patient.apneaCyanosis) parts.push('หยุดหายใจเป็นช่วงๆ/ปากเขียวคล้ำ');
    if (patient.dyspnea) parts.push('หายใจเร็ว/หอบ/หน้าอกบุ๋ม');
    if (patient.poorPerfusion) parts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    flags.push({
      key: 'pl_rf_unresponsive_apnea_shock',
      textTh: `ภาวะฉุกเฉินทางเดินหายใจ ระบบประสาท หรือช็อกในทารก: ${parts.join(', ')}`,
      risk: 'เสี่ยงภาวะช็อก หยุดหายใจ หรือภาวะสมองขาดออกซิเจน ต้องประเมิน ABC เจาะ DTX ให้ออกซิเจน และกู้ชีพทันที',
      triageLevel: 1
    });
  }

  // 2. Neonatal Sepsis / Hypothermia / Meningitis
  const neonateInfection = isLte1m && (patient.fever || patient.umbilicalRed || patient.periMaternalProm);
  if (patient.hypothermia || neonateInfection || patient.fontanelleBulging || patient.highPitchedCry || patient.petechiae) {
    const sParts = [];
    if (patient.hypothermia) sParts.push('ตัวเย็นผิดปกติ');
    if (isLte1m && patient.fever) sParts.push('ทารก ≤ 1 เดือนมีไข้');
    if (isLte1m && patient.umbilicalRed) sParts.push('สะดือบวมแดง/มีหนอง');
    if (isLte1m && patient.periMaternalProm) sParts.push('มารดามีไข้หรือน้ำเดินนานก่อนคลอด');
    if (patient.fontanelleBulging) sParts.push('กระหม่อมหน้าโป่งตึง');
    if (patient.highPitchedCry) sParts.push('ร้องเสียงแหลมตลอด/หลังแอ่น');
    if (patient.petechiae) sParts.push('ผื่นจุดจ้ำเลือดตามตัว');
    flags.push({
      key: 'pl_rf_neonatal_sepsis_hypothermia',
      textTh: `สงสัยติดเชื้อรุนแรงในกระแสเลือดหรือเยื่อหุ้มสมองทารก: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Neonatal Sepsis, Bacterial Meningitis หรือ Meningococcemia ต้องเปิดเส้นเลือดเจาะ Lab เพาะเชื้อและให้ยาปฏิชีวนะทันที',
      triageLevel: 1
    });
  }

  // 3. Severe Dehydration / Poor Feeding / Hypoglycemia Risk
  const severeDehy = patient.feedingStatus === 'refusing' ||
    patient.urineStatus === 'anuria' ||
    patient.fontanelleSunken ||
    (patient.alertness === 'lethargic_weak' && (patient.feedingStatus === 'decreased' || patient.diarrhea || patient.urineStatus === 'decreased'));
  if (severeDehy) {
    const dParts = [];
    if (patient.feedingStatus === 'refusing') dParts.push('ไม่ยอมดูดนมเลย/อาเจียนออกหมด');
    if (patient.urineStatus === 'anuria') dParts.push('ไม่ปัสสาวะเกิน 6–8 ชม.');
    if (patient.fontanelleSunken) dParts.push('กระหม่อมหน้าบุ๋ม/ตาโหล/ร้องไม่มีน้ำตา');
    if (patient.alertness === 'lethargic_weak' && !dParts.length) dParts.push('ซึมหลับปลุกตื่นยากร่วมกับดูดนมลดลง/ถ่ายเหลว/ปัสสาวะน้อย');
    flags.push({
      key: 'pl_rf_severe_dehydration_hypoglycemia',
      textTh: `ภาวะขาดน้ำรุนแรงหรือเสี่ยงน้ำตาลในเลือดต่ำในทารก: ${dParts.join(', ')}`,
      risk: 'ทารก < 1 ปีมีโอกาสเกิด Hypoglycemia และ Shock ได้รวดเร็ว ต้องเจาะ DTX และให้สารน้ำทางหลอดเลือดดำทันที',
      triageLevel: 1
    });
  }

  // 4. Congenital Heart Disease / Infant Heart Failure
  const tiredChdPattern = patient.feedingStatus === 'tired_feeding' && (patient.headSweatFeed || patient.dyspnea || patient.apneaCyanosis);
  const knownChdDecomp = patient.periChd && (patient.alertness === 'lethargic_weak' || patient.alertness === 'unresponsive_floppy' || patient.feedingStatus === 'tired_feeding' || patient.feedingStatus === 'refusing' || patient.dyspnea || patient.apneaCyanosis || patient.headSweatFeed);
  if (tiredChdPattern || knownChdDecomp) {
    const cParts = [];
    if (patient.periChd) cParts.push('มีโรคหัวใจพิการแต่กำเนิด');
    if (patient.feedingStatus === 'tired_feeding') cParts.push('ดูดได้นิดเดียวแล้วเหนื่อย/หยุดพักบ่อย');
    if (patient.headSweatFeed) cParts.push('เหงื่อออกมากที่ศีรษะเวลาดูดนม');
    flags.push({
      key: 'pl_rf_cardiac_chd_heart_failure',
      textTh: `สงสัยภาวะหัวใจวายหรือโรคหัวใจพิการแต่กำเนิดในทารก: ${cParts.join(', ')}`,
      risk: 'เสี่ยง Duct-dependent Congenital Heart Disease หรือ Congestive Heart Failure / SVT ต้องตรวจ SpO2 4 รยางค์ ฟังหัวใจ และส่งเอกซเรย์/คลื่นไฟฟ้าหัวใจ',
      triageLevel: (patient.apneaCyanosis || patient.dyspnea || patient.poorPerfusion) ? 1 : 2
    });
  }

  // 5. Surgical GI / Volvulus / Intussusception / Incarcerated Hernia
  const biliousOrBloodyVomit = patient.vomit && (vomitChars.includes('bilious_green') || vomitChars.includes('bloody_coffee'));
  const bloodyDiarrhea = patient.diarrhea && (diarrheaStools.includes('bloody_mucus') || diarrheaStools.includes('melena_tarry'));
  const intussCry = isGt1m && eventContexts.includes('legs_up_lethargic');
  if (biliousOrBloodyVomit || bloodyDiarrhea || patient.abdDistension || patient.obstipation || patient.groinLump || intussCry) {
    const gParts = [];
    if (patient.vomit && vomitChars.includes('bilious_green')) gParts.push('อาเจียนสีเขียวเข้ม/เหลืองปนเขียว');
    if (patient.vomit && vomitChars.includes('bloody_coffee')) gParts.push('อาเจียนปนเลือด/กากกาแฟ');
    if (bloodyDiarrhea) gParts.push('ถ่ายเป็นมูกเลือด/สีดำเหนียว');
    if (patient.abdDistension) gParts.push('ท้องอืดตึง/แน่นท้องมาก');
    if (patient.obstipation) gParts.push('ไม่ถ่ายอุจจาระและไม่ผายลมเลย');
    if (patient.groinLump) gParts.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    if (intussCry) gParts.push('ร้องไห้งอขาเป็นพักๆ สลับซึมลง');
    flags.push({
      key: 'pl_rf_surgical_gi_intussusception',
      textTh: `สงสัยภาวะฉุกเฉินทางศัลยกรรมช่องท้องในทารก: ${gParts.join(', ')}`,
      risk: 'เสี่ยง Midgut Volvulus, Intussusception, NEC หรือ Incarcerated Hernia ต้องงดน้ำ/นม (NPO) และปรึกษาศัลยแพทย์ทันที',
      triageLevel: 1
    });
  }

  // 6. Seizure / Abusive Head Trauma / ICH (Vitamin K Deficiency)
  const neonateSeiz = isLte1m && patient.neonateSubtle;
  const vitKRisk = isLte1m && patient.periNoVitK && (patient.alertness !== 'alert_consolable' || patient.fontanelleBulging);
  if (patient.seizure || neonateSeiz || patient.riskHeadTrauma || vitKRisk) {
    const nParts = [];
    if (patient.seizure) nParts.push('เกร็งกระตุก/ชัก');
    if (neonateSeiz) nParts.push('อาการชักทารกแรกเกิด (ดูดปาก/เคี้ยวปาก/ขาเหมือนปั่นจักรยาน)');
    if (patient.riskHeadTrauma) nParts.push(`ตกเตียง/ศีรษะกระแทก/ถูกเขย่าตัว${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (vitKRisk) nParts.push('ไม่แน่ใจหรือไม่ได้ฉีดวิตามินเคแรกคลอดร่วมกับซึม');
    flags.push({
      key: 'pl_rf_seizure_head_trauma_ich',
      textTh: `ชักเกร็ง บาดเจ็บศีรษะ หรือสงสัยเลือดออกในสมองทารก: ${nParts.join(', ')}`,
      risk: 'เสี่ยง Intracranial Hemorrhage, Abusive Head Trauma หรือ VKDB ต้องประเมินทางเดินหายใจ รูม่านตา และพิจารณาส่ง CT Brain',
      triageLevel: 1
    });
  }

  // 7. Formula Dilution (Hyponatremia) / Concentrated Formula / Infant Botulism or Toxin
  const hypernatremiaRisk = patient.riskConcentratedMilk && (patient.alertness !== 'alert_consolable' || patient.urineStatus === 'decreased' || patient.urineStatus === 'anuria');
  const toxinRisk = isGt1m && patient.riskHoneyToxin;
  if (patient.riskDiluteMilk || hypernatremiaRisk || toxinRisk) {
    const mParts = [];
    if (patient.riskDiluteMilk) mParts.push('ชงนมเจือจาง/ป้อนน้ำเปล่าปริมาณมาก');
    if (hypernatremiaRisk) mParts.push('ชงนมข้นเกินไปร่วมกับซึมหรือปัสสาวะน้อย');
    if (toxinRisk) mParts.push(`ป้อนน้ำผึ้ง/ยากวาด/สมุนไพร/ยาผู้ใหญ่${patient.honeyToxinText ? ` (${patient.honeyToxinText})` : ''}`);
    flags.push({
      key: 'pl_rf_metabolic_electrolyte_toxin',
      textTh: `สงสัยภาวะเกลือแร่ผิดปกติ สารพิษ หรือ Infant Botulism: ${mParts.join(', ')}`,
      risk: 'เสี่ยง Hyponatremia, Hypernatremic Dehydration, Toxin หรือ Infant Botulism ต้องเจาะ Electrolytes, DTX และเฝ้าระวังระบบหายใจ',
      triageLevel: toxinRisk ? 1 : 2
    });
  }

  // 8. Kernicterus Risk / Pyloric Stenosis / Failure to Thrive with Lethargy
  const kernicterusRisk = isLte1m && patient.jaundice && (patient.alertness === 'lethargic_weak' || patient.alertness === 'unresponsive_floppy' || patient.feedingStatus === 'refusing' || patient.highPitchedCry);
  const pyloricRisk = patient.vomit && vomitChars.includes('projectile');
  const fttRisk = patient.weightLoss && patient.alertness !== 'alert_consolable';
  if (kernicterusRisk || pyloricRisk || fttRisk) {
    const kParts = [];
    if (kernicterusRisk) kParts.push('ทารก ≤ 1 เดือนตาเหลืองตัวเหลืองร่วมกับซึม/ไม่ดูดนม');
    if (pyloricRisk) kParts.push('อาเจียนพุ่งแรงทุกครั้งหลังดูดนม');
    if (fttRisk) kParts.push('น้ำหนักไม่ขึ้น/ตัวผอมลงชัดเจนร่วมกับซึม');
    flags.push({
      key: 'pl_rf_kernicterus_pyloric_ftt',
      textTh: `สงสัยตัวเหลืองรุนแรง กระเพาะปลายตีบ หรือเลี้ยงไม่โต: ${kParts.join(', ')}`,
      risk: 'ควรตรวจระดับบิลิรูบิน อิเล็กโทรไลต์ และประเมินภาวะขาดสารอาหาร/IEM ในทารกอย่างเร่งด่วน',
      triageLevel: 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP20 / C-AP21) ---
function updatePediatricLethargyOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricLethargyRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = plConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte1m, isGt1m } = getPlAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PL_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PL_LABELS.ageStage[subStage] || 'เด็กอายุ < 1 ปี') : 'เด็กอายุ < 1 ปี';

  const unitTh = PL_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  const alertStr = PL_LABELS.alertness[patient.alertness] || 'ไม่ได้ระบุ';
  const feedStr = PL_LABELS.feeding[patient.feedingStatus] || 'ไม่ได้ระบุ';
  const urineStr = PL_LABELS.urine[patient.urineStatus] || 'ไม่ได้ระบุ';
  const lastFeedStr = patient.lastFeedUnknown
    ? 'จำเวลาดูดนมครั้งสุดท้ายไม่ได้'
    : (patient.lastFeedTime ? `ดูดนมล่าสุดเวลา ${patient.lastFeedTime} น.` : 'ไม่ได้ระบุ');

  const ctxList = (Array.isArray(patient.eventContexts) ? patient.eventContexts : []).map(c => PL_LABELS.eventContext[c] || c);
  if (patient.ctxOtherText) ctxList.push(patient.ctxOtherText);
  const ctxStr = ctxList.length > 0 ? ctxList.join(', ') : 'ไม่ได้ระบุ';

  const positives = [];
  const negatives = [];

  // 2.1 Temp (+ fever care only when fever selected), Breathing & Circulation
  const anyVital = Boolean(patient.fever || patient.hypothermia || patient.dyspnea || patient.apneaCyanosis || patient.poorPerfusion || patient.headSweatFeed || patient.petechiae);
  if (anyVital || patient.plVitalNone) {
    if (patient.fever) {
      const fDetails = [];
      if (patient.feverTempNotMeasured) fDetails.push('ไม่ได้วัดปรอท');
      else if (patient.feverTemp) fDetails.push(`ไข้สูงสุด ${patient.feverTemp} °C`);
      const fCare = [];
      if (patient.feverSponging) fCare.push('เช็ดตัวลดไข้');
      if (patient.feverAntipyretic) fCare.push(`ให้ยาลดไข้แล้ว${patient.antipyreticText ? ` (${patient.antipyreticText})` : ''}`);
      if (patient.feverCareNone && fCare.length === 0) fCare.push('ยังไม่ได้เช็ดตัวหรือให้ยาลดไข้');
      if (fCare.length > 0) fDetails.push(`การลดไข้: ${fCare.join(', ')}`);
      positives.push(`มีไข้/ตัวร้อน${fDetails.length > 0 ? ` (${fDetails.join(' | ')})` : ''}`);
    } else negatives.push('ไม่มีไข้');

    if (patient.hypothermia) positives.push('ตัวเย็นผิดปกติ');
    else negatives.push('ไม่มีตัวเย็นผิดปกติ');
    if (patient.dyspnea) positives.push('หายใจเร็ว/หอบ/หน้าอกบุ๋ม');
    else negatives.push('ไม่มีหายใจหอบหรือหน้าอกบุ๋ม');
    if (patient.apneaCyanosis) positives.push('หยุดหายใจเป็นช่วงๆ / ปากเขียวคล้ำ');
    else negatives.push('ไม่มีหยุดหายใจหรือปากเขียวคล้ำ');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.headSweatFeed) positives.push('เหงื่อออกมากที่ศีรษะเวลาดูดนม');
    if (patient.petechiae) positives.push('ผื่นจุดจ้ำเลือดตามตัว');
    else negatives.push('ไม่มีผื่นจุดจ้ำเลือดตามตัว');
  }

  // 2.2 GI & Bowel
  const anyGi = Boolean(patient.vomit || patient.diarrhea || patient.abdDistension || patient.obstipation || patient.jaundice || (isLte1m && patient.umbilicalRed));
  if (anyGi || patient.plGiNone) {
    if (patient.vomit) {
      const vList = (Array.isArray(patient.vomitChars) ? patient.vomitChars : []).map(v => PL_LABELS.vomitChar[v] || v);
      positives.push(`อาเจียน/แหวะนมพุ่ง${patient.vomitFreq ? ` ${patient.vomitFreq} ครั้ง/วัน` : ''}${vList.length > 0 ? ` (${vList.join(', ')})` : ''}`);
    } else negatives.push('ไม่อาเจียน');
    if (patient.diarrhea) {
      const dList = (Array.isArray(patient.diarrheaStools) ? patient.diarrheaStools : []).map(d => PL_LABELS.diarrheaStool[d] || d);
      positives.push(`ถ่ายเหลว/ท้องเสีย${patient.diarrheaFreq ? ` ${patient.diarrheaFreq} ครั้ง/วัน` : ''}${dList.length > 0 ? ` (${dList.join(', ')})` : ''}`);
    } else negatives.push('ไม่ถ่ายเหลว');
    if (patient.abdDistension) positives.push('ท้องอืดตึง/แน่นท้องมาก');
    else negatives.push('ท้องไม่อืดตึง');
    if (patient.obstipation) positives.push('ไม่ถ่ายอุจจาระและไม่ผายลมเลย');
    else negatives.push('ยังถ่ายและผายลมได้ปกติ');
    if (patient.jaundice) positives.push('ตาเหลือง/ตัวเหลือง');
    else negatives.push('ไม่มีตาเหลืองตัวเหลือง');
    if (isLte1m) {
      if (patient.umbilicalRed) positives.push('สะดือบวมแดง/มีหนอง');
      else negatives.push('สะดือไม่บวมแดงไม่มีหนอง');
    }
  }

  // 2.3 Neuro & Other Warnings
  const anyNeuro = Boolean(patient.fontanelleBulging || patient.fontanelleSunken || patient.highPitchedCry || patient.seizure || patient.groinLump || patient.weightLoss || (isLte1m && patient.neonateSubtle));
  if (anyNeuro || patient.plNeuroNone) {
    if (patient.fontanelleBulging) positives.push('กระหม่อมหน้าโป่งตึง');
    else negatives.push('กระหม่อมหน้าไม่โป่งตึง');
    if (patient.fontanelleSunken) positives.push('กระหม่อมหน้าบุ๋ม/ตาโหล/ร้องไม่มีน้ำตา');
    else negatives.push('กระหม่อมหน้าไม่บุ๋ม');
    if (patient.highPitchedCry) positives.push('ร้องเสียงแหลมตลอด/หลังแอ่น');
    else negatives.push('ไม่ร้องเสียงแหลมหรือหลังแอ่น');
    if (patient.seizure) positives.push('เกร็งกระตุก/ชัก');
    else negatives.push('ไม่มีอาการชักเกร็ง');
    if (patient.groinLump) positives.push('มีก้อนบวมแข็งขาหนีบ/ถุงอัณฑะ');
    else negatives.push('ไม่มีก้อนบวมขาหนีบหรือถุงอัณฑะ');
    if (patient.weightLoss) positives.push('น้ำหนักไม่ขึ้น/ตัวผอมลงชัดเจน');
    if (isLte1m && patient.neonateSubtle) positives.push('ดูดปาก/เคี้ยวปาก/กะพริบตาถี่/ขาเหมือนปั่นจักรยาน');
  }

  // 3.1 Perinatal & Maternal History
  const anyPeri = Boolean(patient.periPreterm || patient.periLbw || patient.periNicu || patient.periChd || patient.periCongenital || (isLte1m && (patient.periMaternalProm || patient.periNoVitK || patient.periComp)) || patient.plPeriNone);
  if (anyPeri) {
    if (patient.periPreterm) positives.push('คลอดก่อนกำหนด (< 37 สัปดาห์)');
    if (patient.periLbw) positives.push('น้ำหนักแรกคลอดน้อย (< 2,500 กรัม)');
    if (patient.periNicu) positives.push('เคยนอน ICU ทารกแรกเกิด');
    if (patient.periChd) positives.push('มีโรคหัวใจพิการแต่กำเนิด');
    if (patient.periCongenital) positives.push(`มีโรคประจำตัวตั้งแต่เกิด${patient.periCongenitalText ? ` (${patient.periCongenitalText})` : ''}`);
    if (isLte1m && patient.periMaternalProm) positives.push('มารดามีไข้หรือน้ำเดินนาน (> 18 ชม.) ก่อนคลอด');
    if (isLte1m && patient.periNoVitK) positives.push('ไม่แน่ใจหรือไม่ได้ฉีดวิตามินเคแรกคลอด');
    if (isLte1m && patient.periComp) positives.push(`ตัวเหลืองส่องไฟ/ภาวะแทรกซ้อนหลังคลอด${patient.periCompText ? ` (${patient.periCompText})` : ''}`);
    if (patient.plPeriNone && !patient.periPreterm && !patient.periLbw && !patient.periNicu && !patient.periChd && !patient.periCongenital && !patient.periMaternalProm && !patient.periNoVitK && !patient.periComp) {
      negatives.push('ปฏิเสธประวัติเสี่ยงแรกคลอด โรคหัวใจ และโรคประจำตัวตั้งแต่เกิด');
    }
  }

  // 3.2 Formula, Preceding Events & Risks
  const anyRisk = Boolean(patient.riskHeadTrauma || patient.riskDiluteMilk || patient.riskConcentratedMilk || (isGt1m && patient.riskHoneyToxin) || patient.riskVaccine || patient.riskSickContact || patient.plRiskNone);
  if (anyRisk) {
    if (patient.riskHeadTrauma) positives.push(`ตกเตียง/ศีรษะกระแทก/ถูกเขย่าตัว${patient.headTraumaText ? ` (${patient.headTraumaText})` : ''}`);
    if (patient.riskDiluteMilk) positives.push('ชงนมเจือจาง/ป้อนน้ำเปล่าปริมาณมาก');
    if (patient.riskConcentratedMilk) positives.push('ชงนมข้นเกินไป/กินนมได้น้อยหลายวัน');
    if (isGt1m && patient.riskHoneyToxin) positives.push(`ป้อนน้ำผึ้ง/ยากวาด/ยาสมุนไพร/ยาผู้ใหญ่${patient.honeyToxinText ? ` (${patient.honeyToxinText})` : ''}`);
    if (patient.riskVaccine) positives.push(`เพิ่งได้รับวัคซีนภายใน 48–72 ชม.${patient.vaccineText ? ` (${patient.vaccineText})` : ''}`);
    if (patient.riskSickContact) positives.push('คนในบ้านกำลังป่วยไข้หวัด/ติดเชื้อทางเดินหายใจ');
    if (patient.plRiskNone && !patient.riskHeadTrauma && !patient.riskDiluteMilk && !patient.riskConcentratedMilk && !patient.riskHoneyToxin && !patient.riskVaccine && !patient.riskSickContact) {
      negatives.push('ปฏิเสธประวัติตกเตียง ศีรษะกระแทก ชงนมผิดสัดส่วน และได้รับสารพิษ/น้ำผึ้ง');
    }
  }

  if (patient.otherSymptomsFree && String(patient.otherSymptomsFree).trim()) {
    positives.push(String(patient.otherSymptomsFree).trim());
  }

  patient.pertinentPositives = positives.length > 0 ? positives : ['ผู้ปกครองไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  patient.pertinentNegatives = negatives.length > 0 ? negatives : ['ผู้ปกครองไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const hospLabel = PL_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• ระดับความรู้สึกตัว: ${alertStr}
• การดูดนม: ${feedStr} | ผ้าอ้อมเปียกใน 24 ชม.: ${urineStr}
• เวลาที่ดูดนมครั้งสุดท้าย: ${lastFeedStr}
• บริบทที่สังเกตพบอาการซึม: ${ctxStr}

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

  const defaultNarrative = `ทารก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการซึมลง/ไม่ดูดนมเป็นมา ${durationText} ระดับความรู้สึกตัว: ${alertStr} การดูดนม: ${feedStr} ปัสสาวะ: ${urineStr} (${lastFeedStr}) บริบท: ${ctxStr}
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
      chief_complaint: 'pediatric_lethargy',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_lethargy_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      alertness_level: patient.alertness || null,
      feeding_status: patient.feedingStatus || null,
      urine_status: patient.urineStatus || null,
      last_feed_time: patient.lastFeedUnknown ? 'unknown' : (patient.lastFeedTime || null),
      event_contexts: patient.eventContexts || []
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

// --- 3-Card Pediatric Lethargy Form HTML (Uniform Typography + Zero Default Bias) ---
const PL_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="battery-low" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ระดับความรู้สึกตัว การดูดนม และปัสสาวะ</h2>
      <p class="text-xs text-slate-500">การตื่นตัว การดูดนม จำนวนผ้าอ้อมเปียก และบริบทที่สังเกตพบ</p>
    </div>
  </div>

  <div id="plAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="plAgeStageBadgeText">ชุดคำถาม: ทารก (&gt; 1 – 12 เดือน)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 ทารกเริ่มมีอาการซึมลง ไม่ดูดนม หรืออ่อนเพลียมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="plDurationVal" min="1" max="1000" placeholder="เช่น 5" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="plDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 ระดับความรู้สึกตัวและการตื่นในขณะนี้:</label>
      ${renderPlGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'plAlertness', value: 'alert_consolable', title: plWrap('ยังตื่นลืมตา ยิ้ม', 'หรือปลอบได้บ้าง') },
        { kind: 'radio', name: 'plAlertness', value: 'lethargic_weak', title: plWrap('ซึม หลับมาก', 'ปลุกตื่นยาก /', 'ร้องเสียงแผ่ว') },
        { kind: 'radio', name: 'plAlertness', value: 'unresponsive_floppy', title: plWrap('ปลุกไม่ตื่นเลย /', 'ตัวอ่อนปวกเปียก') }
      ])}
    </div>

    <div class="space-y-4">
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.3 การดูดนมของทารก:</label>
        ${renderPlGrid('grid-cols-1 sm:grid-cols-2', [
          { kind: 'radio', name: 'plFeeding', value: 'normal', title: plWrap('ดูดนมได้', 'ใกล้เคียงปกติ') },
          { kind: 'radio', name: 'plFeeding', value: 'decreased', title: plWrap('ดูดนมลดลง', 'มากกว่าครึ่ง') },
          { kind: 'radio', name: 'plFeeding', value: 'tired_feeding', title: plWrap('ดูดได้นิดเดียว', 'แล้วเหนื่อย /', 'หยุดพักบ่อย') },
          { kind: 'radio', name: 'plFeeding', value: 'refusing', title: plWrap('ไม่ยอมดูดนมเลย /', 'อาเจียนออกหมด') }
        ])}
      </div>
      <div>
        <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ผ้าอ้อมเปียกใน 24 ชม. ที่ผ่านมา:</label>
        ${renderPlGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'plUrine', value: 'normal', title: plWrap('เปียกปกติ', '(≥ 6 ผืน)') },
          { kind: 'radio', name: 'plUrine', value: 'decreased', title: plWrap('เปียกน้อยลง', '(< 4 ผืน)') },
          { kind: 'radio', name: 'plUrine', value: 'anuria', title: plWrap('ไม่ปัสสาวะ', 'เกิน 6–8 ชม.') }
        ])}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">เวลาที่ดูดนมครั้งสุดท้าย:</span>
          <input type="text" id="plLastFeedTime" data-universal-time="true" placeholder="เช่น 06:30 (24 ชม.)" oninput="if(this.value.trim()){var c=document.getElementById('plLastFeedUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
        </div>
        <div>
          ${renderPlOpt({ id: 'plLastFeedUnknown', onchange: 'handlePlLastFeedUnknown()', title: plWrap('จำเวลาไม่ได้'), compact: true, bgWhite: true })}
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.4 เหตุการณ์และลักษณะที่สังเกตพบอาการซึม (เลือกได้หลายข้อ):</label>
      ${renderPlGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'plEventContext', value: 'long_sleep', title: plWrap('นอนหลับนานผิดปกติ', 'ปลุกไม่ตื่นมากินนม') },
        { name: 'plEventContext', value: 'after_fever', title: plWrap('ซึมลงหลังมีไข้ /', 'ป่วย') },
        { name: 'plEventContext', value: 'after_gi', title: plWrap('ซึมลงหลังอาเจียน', 'หรือถ่ายเหลว') },
        { wrapId: 'pl_card_ctx_legs_up', name: 'plEventContext', value: 'legs_up_lethargic', title: plWrap('ร้องไห้งอขา', 'เป็นพักๆ สลับซึมลง') },
        { id: 'pl_ctx_other_chk', onchange: "handlePlOtherChk('pl_ctx_other_chk','pl_ctx_other_wrap','pl_ctx_other_text')", title: plWrap('อื่นๆ (ระบุสถานที่', 'หรือเหตุการณ์)') }
      ])}
      <div id="pl_ctx_other_wrap" class="hidden mt-2">
        <input type="text" id="pl_ctx_other_text" placeholder="ระบุสถานที่หรือเหตุการณ์ที่พบอาการซึม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
      </div>
    </div>
  </div>
</div>`;

const PL_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการซึมหรือไม่ดูดนม</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับทารกในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 อุณหภูมิร่างกาย การหายใจ และระบบไหลเวียน -->
  <div class="py-4 border-b border-slate-100">
    ${renderPlSysHeader('activity', 'text-rose-600', '2.1 อุณหภูมิร่างกาย การหายใจ และระบบไหลเวียน', 'pl_sx_vital_none', "handlePlGroupNone('pl_sx_vital_none',['pl_sx_fever','pl_sx_hypothermia','pl_sx_dyspnea','pl_sx_apnea_cyanosis','pl_sx_poor_perfusion','pl_sx_head_sweat','pl_sx_petechiae'],[{wrap:'plFeverBranch',clearInputs:['plFeverTemp','pl_antipyretic_text'],clearChecks:['plFeverTempNotMeasured','pl_fever_care_none','pl_fever_sponging','pl_fever_antipyretic']},{wrap:'plAntipyreticWrap'}])")}
    ${renderPlGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pl_sx_fever', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_fever','plFeverBranch',{inputs:['plFeverTemp','pl_antipyretic_text'],checks:['plFeverTempNotMeasured','pl_fever_care_none','pl_fever_sponging','pl_fever_antipyretic'],wraps:['plAntipyreticWrap']})", title: plWrap('มีไข้ / ตัวร้อน') },
      { id: 'pl_sx_hypothermia', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_hypothermia')", title: plWrap('ตัวเย็นผิดปกติ') },
      { id: 'pl_sx_dyspnea', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_dyspnea')", title: plWrap('หายใจเร็ว / หอบ /', 'หน้าอกบุ๋ม') },
      { id: 'pl_sx_apnea_cyanosis', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_apnea_cyanosis')", title: plWrap('หยุดหายใจเป็นช่วงๆ', '/ ปากเขียวคล้ำ') },
      { id: 'pl_sx_poor_perfusion', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_poor_perfusion')", title: plWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pl_sx_head_sweat', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_head_sweat')", title: plWrap('เหงื่อออกมาก', 'ที่ศีรษะเวลาดูดนม') },
      { id: 'pl_sx_petechiae', onchange: "handlePlItemToggle('pl_sx_vital_none','pl_sx_petechiae')", title: plWrap('ผื่นจุดจ้ำเลือด', 'ตามตัว') }
    ])}

    <div id="plFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="plFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 38.5" oninput="if(this.value.trim()){var c=document.getElementById('plFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPlOpt({ id: 'plFeverTempNotMeasured', onchange: 'handlePlTempNotMeasured()', title: plWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPlSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'pl_fever_care_none', "handlePlGroupNone('pl_fever_care_none',['pl_fever_sponging','pl_fever_antipyretic'],[{wrap:'plAntipyreticWrap',clearInputs:['pl_antipyretic_text']}])", plWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPlGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'pl_fever_sponging', onchange: "handlePlItemToggle('pl_fever_care_none','pl_fever_sponging')", title: plWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'pl_fever_antipyretic', onchange: "handlePlItemToggle('pl_fever_care_none','pl_fever_antipyretic','plAntipyreticWrap',{inputs:['pl_antipyretic_text']})", title: plWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="plAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="pl_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 06:30 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>

  <!-- 2.2 ระบบทางเดินอาหารและการขับถ่าย -->
  <div class="py-4 border-b border-slate-100">
    ${renderPlSysHeader('utensils', 'text-amber-600', '2.2 ระบบทางเดินอาหารและการขับถ่าย', 'pl_sx_gi_none', "handlePlGroupNone('pl_sx_gi_none',['pl_sx_vomit','pl_sx_diarrhea','pl_sx_distension','pl_sx_obstipation','pl_sx_jaundice','pl_sx_umbilical'],[{wrap:'plVomitBranch',clearNames:['plVomitChar'],clearInputs:['plVomitFreq']},{wrap:'plDiarrheaBranch',clearNames:['plDiarrheaStool'],clearInputs:['plDiarrheaFreq']}])")}
    ${renderPlGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pl_sx_vomit', onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_vomit','plVomitBranch',{names:['plVomitChar'],inputs:['plVomitFreq']})", title: plWrap('อาเจียน /', 'แหวะนมพุ่ง') },
      { id: 'pl_sx_diarrhea', onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_diarrhea','plDiarrheaBranch',{names:['plDiarrheaStool'],inputs:['plDiarrheaFreq']})", title: plWrap('ถ่ายเหลว / ท้องเสีย') },
      { id: 'pl_sx_distension', onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_distension')", title: plWrap('ท้องอืดตึง /', 'แน่นท้องมาก') },
      { id: 'pl_sx_obstipation', onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_obstipation')", title: plWrap('ไม่ถ่ายอุจจาระและ', 'ไม่ผายลมเลย') },
      { id: 'pl_sx_jaundice', onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_jaundice')", title: plWrap('ตาเหลือง /', 'ตัวเหลือง') },
      { wrapId: 'pl_card_umbilical', id: 'pl_sx_umbilical', hidden: true, onchange: "handlePlItemToggle('pl_sx_gi_none','pl_sx_umbilical')", title: plWrap('สะดือบวมแดง /', 'มีหนอง') }
    ])}

    <div id="plVomitBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่อาเจียน:</span>
        <input type="number" id="plVomitFreq" min="1" max="50" placeholder="เช่น 3" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPlGrid('grid-cols-1 sm:grid-cols-2', [
        { name: 'plVomitChar', value: 'milk_food', title: plWrap('นมหรือเศษอาหาร'), compact: true, bgWhite: true },
        { name: 'plVomitChar', value: 'bilious_green', title: plWrap('สีเขียวเข้ม /', 'เหลืองปนเขียว'), compact: true, bgWhite: true },
        { name: 'plVomitChar', value: 'bloody_coffee', title: plWrap('ปนเลือดสด /', 'สีดำคล้ายกากกาแฟ'), compact: true, bgWhite: true },
        { name: 'plVomitChar', value: 'projectile', title: plWrap('อาเจียนพุ่งแรง', 'ทุกครั้งหลังดูดนม'), compact: true, bgWhite: true }
      ])}
    </div>

    <div id="plDiarrheaBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-3">
      <div class="flex items-center space-x-2">
        <span class="text-xs sm:text-sm font-bold text-slate-800">ความถี่ถ่ายเหลว:</span>
        <input type="number" id="plDiarrheaFreq" min="1" max="50" placeholder="เช่น 5" class="w-24 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 font-semibold">
        <span class="text-xs sm:text-sm text-slate-600">ครั้ง/วัน</span>
      </div>
      ${renderPlGrid('grid-cols-2 sm:grid-cols-4', [
        { name: 'plDiarrheaStool', value: 'watery', title: plWrap('เหลวเป็นน้ำ'), compact: true, bgWhite: true },
        { name: 'plDiarrheaStool', value: 'loose_mushy', title: plWrap('เละๆ'), compact: true, bgWhite: true },
        { name: 'plDiarrheaStool', value: 'bloody_mucus', title: plWrap('มีมูกเลือดปน'), compact: true, bgWhite: true },
        { name: 'plDiarrheaStool', value: 'melena_tarry', title: plWrap('สีดำเหนียว'), compact: true, bgWhite: true }
      ])}
    </div>
  </div>

  <!-- 2.3 ระบบประสาทและอาการเตือนอื่นๆ -->
  <div class="pt-4">
    ${renderPlSysHeader('zap', 'text-indigo-600', '2.3 ระบบประสาทและอาการเตือนอื่นๆ', 'pl_sx_neuro_none', "handlePlGroupNone('pl_sx_neuro_none',['pl_sx_fontanelle_bulging','pl_sx_fontanelle_sunken','pl_sx_high_cry','pl_sx_seizure','pl_sx_groin_lump','pl_sx_weight_loss','pl_sx_neonate_subtle'])")}
    ${renderPlGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pl_sx_fontanelle_bulging', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_fontanelle_bulging')", title: plWrap('กระหม่อมหน้าโป่งตึง') },
      { id: 'pl_sx_fontanelle_sunken', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_fontanelle_sunken')", title: plWrap('กระหม่อมหน้าบุ๋ม /', 'ตาโหล /', 'ร้องไม่มีน้ำตา') },
      { id: 'pl_sx_high_cry', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_high_cry')", title: plWrap('ร้องเสียงแหลมตลอด', '/ หลังแอ่น') },
      { id: 'pl_sx_seizure', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_seizure')", title: plWrap('เกร็งกระตุก / ชัก') },
      { id: 'pl_sx_groin_lump', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_groin_lump')", title: plWrap('มีก้อนบวมแข็ง', 'ขาหนีบ / ถุงอัณฑะ') },
      { id: 'pl_sx_weight_loss', onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_weight_loss')", title: plWrap('น้ำหนักไม่ขึ้น /', 'ตัวผอมลงชัดเจน') },
      { wrapId: 'pl_card_neonate_subtle', id: 'pl_sx_neonate_subtle', hidden: true, onchange: "handlePlItemToggle('pl_sx_neuro_none','pl_sx_neonate_subtle')", title: plWrap('ดูดปาก / เคี้ยวปาก /', 'กะพริบตาถี่ /', 'ขาเหมือนปั่นจักรยาน') }
    ])}
  </div>
</div>`;

const PL_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติแรกคลอด การชงนม ปัจจัยเสี่ยง และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติคลอด โรคประจำตัว การชงนม อุบัติเหตุ และรายละเอียดเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ประวัติแรกคลอดและสุขภาพมารดา -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPlSysHeader('baby', 'text-sky-600', '3.1 ประวัติแรกคลอดและสุขภาพมารดา', 'pl_peri_none', "handlePlGroupNone('pl_peri_none',['pl_peri_preterm','pl_peri_lbw','pl_peri_nicu','pl_peri_chd','pl_peri_congenital','pl_peri_maternal_prom','pl_peri_no_vitk','pl_peri_comp'],[{wrap:'plPeriCongenitalWrap',clearInputs:['pl_peri_congenital_text']},{wrap:'plPeriCompWrap',clearInputs:['pl_peri_comp_text']}])", plWrap('ไม่มีประวัติเสี่ยง', 'แรกคลอด'))}
    ${renderPlGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pl_peri_preterm', onchange: "handlePlItemToggle('pl_peri_none','pl_peri_preterm')", title: plWrap('คลอดก่อนกำหนด', '(< 37 สัปดาห์)') },
      { id: 'pl_peri_lbw', onchange: "handlePlItemToggle('pl_peri_none','pl_peri_lbw')", title: plWrap('น้ำหนักแรกคลอดน้อย', '(< 2,500 กรัม)') },
      { id: 'pl_peri_nicu', onchange: "handlePlItemToggle('pl_peri_none','pl_peri_nicu')", title: plWrap('เคยนอน ICU', 'ทารกแรกเกิด') },
      { id: 'pl_peri_chd', onchange: "handlePlItemToggle('pl_peri_none','pl_peri_chd')", title: plWrap('มีโรคหัวใจพิการ', 'แต่กำเนิด') },
      { id: 'pl_peri_congenital', onchange: "handlePlItemToggle('pl_peri_none','pl_peri_congenital','plPeriCongenitalWrap',{inputs:['pl_peri_congenital_text']})", title: plWrap('โรคประจำตัว', 'ตั้งแต่เกิด') },
      { wrapId: 'pl_card_maternal_prom', id: 'pl_peri_maternal_prom', hidden: true, onchange: "handlePlItemToggle('pl_peri_none','pl_peri_maternal_prom')", title: plWrap('มารดามีไข้ /', 'น้ำเดินนาน', '(> 18 ชม.) ก่อนคลอด') },
      { wrapId: 'pl_card_vitk', id: 'pl_peri_no_vitk', hidden: true, onchange: "handlePlItemToggle('pl_peri_none','pl_peri_no_vitk')", title: plWrap('ไม่แน่ใจหรือ', 'ไม่ได้ฉีดวิตามินเค', 'แรกคลอด') },
      { wrapId: 'pl_card_peri_comp', id: 'pl_peri_comp', hidden: true, onchange: "handlePlItemToggle('pl_peri_none','pl_peri_comp','plPeriCompWrap',{inputs:['pl_peri_comp_text']})", title: plWrap('ตัวเหลืองส่องไฟ /', 'ภาวะแทรกซ้อน', 'หลังคลอด') }
    ])}
    <div id="plPeriCongenitalWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคประจำตัวตั้งแต่เกิด (ถ้าทราบ):</label>
      <input type="text" id="pl_peri_congenital_text" placeholder="เช่น โรคเลือด โรคปอดเรื้อรัง ลำไส้อุดตัน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="plPeriCompWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุภาวะแทรกซ้อนหลังคลอด (ถ้าทราบ):</label>
      <input type="text" id="pl_peri_comp_text" placeholder="เช่น ตัวเหลืองส่องไฟ ติดเชื้อหลังคลอด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 การชงนม เหตุการณ์นำ และปัจจัยเสี่ยง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPlSysHeader('shield-alert', 'text-indigo-600', '3.2 การชงนม เหตุการณ์นำ และปัจจัยเสี่ยง', 'pl_sx_risk_none', "handlePlGroupNone('pl_sx_risk_none',['pl_risk_head_trauma','pl_risk_dilute_milk','pl_risk_concentrated_milk','pl_risk_honey_toxin','pl_risk_vaccine','pl_risk_sick_contact'],[{wrap:'plHeadTraumaWrap',clearInputs:['pl_head_trauma_text']},{wrap:'plHoneyToxinWrap',clearInputs:['pl_honey_toxin_text']},{wrap:'plVaccineWrap',clearInputs:['pl_vaccine_text']}])", plWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
    ${renderPlGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pl_risk_head_trauma', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_head_trauma','plHeadTraumaWrap',{inputs:['pl_head_trauma_text']})", title: plWrap('ตกเตียง /', 'ศีรษะกระแทก /', 'ถูกเขย่าตัว') },
      { id: 'pl_risk_dilute_milk', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_dilute_milk')", title: plWrap('ชงนมเจือจาง /', 'ป้อนน้ำเปล่า', 'ปริมาณมาก') },
      { id: 'pl_risk_concentrated_milk', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_concentrated_milk')", title: plWrap('ชงนมข้นเกินไป /', 'กินนมได้น้อยหลายวัน') },
      { wrapId: 'pl_card_honey_toxin', id: 'pl_risk_honey_toxin', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_honey_toxin','plHoneyToxinWrap',{inputs:['pl_honey_toxin_text']})", title: plWrap('ป้อนน้ำผึ้ง /', 'ยากวาด / สมุนไพร /', 'ยาผู้ใหญ่') },
      { id: 'pl_risk_vaccine', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_vaccine','plVaccineWrap',{inputs:['pl_vaccine_text']})", title: plWrap('เพิ่งได้รับวัคซีน', 'ภายใน 48–72 ชม.') },
      { id: 'pl_risk_sick_contact', onchange: "handlePlItemToggle('pl_sx_risk_none','pl_risk_sick_contact')", title: plWrap('คนในบ้านกำลังป่วย', 'ไข้หวัด / ติดเชื้อ', 'ทางเดินหายใจ') }
    ])}
    <div id="plHeadTraumaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเวลาและเหตุการณ์ที่ตกเตียงหรือศีรษะกระแทก:</label>
      <input type="text" id="pl_head_trauma_text" placeholder="เช่น ตกเตียงเมื่อ 3 ชม. ก่อน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="plHoneyToxinWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสิ่งที่ได้รับ (น้ำผึ้ง ยากวาด ยาสมุนไพร หรือยาผู้ใหญ่):</label>
      <input type="text" id="pl_honey_toxin_text" placeholder="เช่น น้ำผึ้ง ยากวาดลิ้น ยาแก้หวัดผู้ใหญ่..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="plVaccineWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดวัคซีนที่เพิ่งได้รับ (ถ้าทราบ):</label>
      <input type="text" id="pl_vaccine_text" placeholder="เช่น วัคซีน DTP-HB-Hib, IPV..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.3 อาการอื่นๆ ที่ผู้ปกครองต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pl_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PL_FORM_HTML = `
<div id="pediatricLethargyQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_lethargy">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลทารกระหว่างรอตรวจ:</p>
        <p>1. <strong>หากทารกซึมปลุกไม่ตื่น ตัวอ่อนปวกเปียก หรือหยุดหายใจเป็นช่วงๆ ให้รีบแจ้งพยาบาลทันที</strong> และงดป้อนนมหรือน้ำทางปากระหว่างรอตรวจเพื่อป้องกันการสำลัก</p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> ซึมปลุกไม่ตื่น, ปากหรือตัวเขียวคล้ำ, หายใจหอบแรงหรือหน้าอกบุ๋ม, หยุดหายใจเป็นพักๆ, ตัวเย็นหรือผิวลายจ้ำๆ, ชักเกร็ง, หรืออาเจียนสีเขียวเข้ม/ปนเลือด</p>
      </div>
    </div>
  </div>
  ${PL_CARD1_HTML}
  ${PL_CARD2_HTML}
  ${PL_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_lethargy',
  recordCc: 'pediatric_lethargy',
  titleTh: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
  titleEn: 'Infant Lethargy / Poor Feeding (< 1 yr)',
  icon: 'battery-low',
  sectionDomId: 'pediatricLethargyQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="battery-low" class="w-3.5 h-3.5 mr-1 text-amber-600"></i> CC: ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
  timeFields: ['plLastFeedTime'],
  branchIds: [
    'pl_ctx_other_wrap', 'plFeverBranch', 'plAntipyreticWrap', 'plVomitBranch',
    'plDiarrheaBranch', 'plPeriCongenitalWrap', 'plPeriCompWrap',
    'plHeadTraumaWrap', 'plHoneyToxinWrap', 'plVaccineWrap'
  ],
  inputIdsToClear: [
    'plDurationVal', 'plLastFeedTime', 'pl_ctx_other_text', 'plFeverTemp',
    'pl_antipyretic_text', 'plVomitFreq', 'plDiarrheaFreq',
    'pl_peri_congenital_text', 'pl_peri_comp_text', 'pl_head_trauma_text',
    'pl_honey_toxin_text', 'pl_vaccine_text', 'pl_other_free'
  ],
  formHtml: PL_FORM_HTML,

  algorithm: {
    id: 'pediatric_lethargy',
    schemaCode: 'pediatric_lethargy',
    titleTh: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
    titleEn: 'Infant Lethargy / Poor Feeding (< 1 yr)',
    triageLevelRules: [
      { level: 1, criteria: 'Unresponsive/floppy, apnea/cyanosis/poor perfusion, hypothermia or neonatal <=1m fever/omphalitis, refusing feeds/anuria, surgical GI/intussusception, seizure/head trauma/ICH, honey/toxin' },
      { level: 2, criteria: 'CHD heart failure without respiratory arrest, formula dilution/hypernatremia, kernicterus/pyloric stenosis/FTT with lethargy' },
      { level: 4, criteria: 'Alert consolable infant with normal feeds and wet diapers >= 6/day, mild post-vaccination malaise, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPlAgeAdaptiveUi(ageRes.ageMonths);
  },

  onSelectForm() {
    applyPlAgeAdaptiveUi(getCurrentPlAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? plConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    applyPlAgeAdaptiveUi(m !== null ? m : getCurrentPlAgeMonths());
  },

  resetForm() {
    ['plAlertness', 'plFeeding', 'plUrine'].forEach(n => setPlRadioVal(n, ''));
    ['plEventContext', 'plVomitChar', 'plDiarrheaStool'].forEach(n => setPlCheckboxGroup(n, []));
    [
      'plLastFeedUnknown', 'pl_ctx_other_chk',
      'pl_sx_vital_none', 'pl_sx_fever', 'plFeverTempNotMeasured', 'pl_fever_care_none',
      'pl_fever_sponging', 'pl_fever_antipyretic', 'pl_sx_hypothermia', 'pl_sx_dyspnea',
      'pl_sx_apnea_cyanosis', 'pl_sx_poor_perfusion', 'pl_sx_head_sweat', 'pl_sx_petechiae',
      'pl_sx_gi_none', 'pl_sx_vomit', 'pl_sx_diarrhea', 'pl_sx_distension',
      'pl_sx_obstipation', 'pl_sx_jaundice', 'pl_sx_umbilical',
      'pl_sx_neuro_none', 'pl_sx_fontanelle_bulging', 'pl_sx_fontanelle_sunken',
      'pl_sx_high_cry', 'pl_sx_seizure', 'pl_sx_groin_lump', 'pl_sx_weight_loss', 'pl_sx_neonate_subtle',
      'pl_peri_none', 'pl_peri_preterm', 'pl_peri_lbw', 'pl_peri_nicu',
      'pl_peri_chd', 'pl_peri_congenital', 'pl_peri_maternal_prom', 'pl_peri_no_vitk', 'pl_peri_comp',
      'pl_sx_risk_none', 'pl_risk_head_trauma', 'pl_risk_dilute_milk', 'pl_risk_concentrated_milk',
      'pl_risk_honey_toxin', 'pl_risk_vaccine', 'pl_risk_sick_contact'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    this.branchIds.forEach(bId => togglePlBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('plDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPlAgeAdaptiveUi(null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = plConvertAgeToMonths(ageVal, ageUnit);
    const { isLte1m, isGt1m } = getPlAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();

    const rawDur = parseFloat(val('plDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('plDurationUnit')?.value || 'hours';
    const lastFeedUnknown = chk('plLastFeedUnknown');

    const fever = chk('pl_sx_fever');
    const feverTempNotMeasured = fever && chk('plFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('pl_fever_antipyretic');
    const vomit = chk('pl_sx_vomit');
    const diarrhea = chk('pl_sx_diarrhea');
    const periCongenital = chk('pl_peri_congenital');
    const periComp = isLte1m && chk('pl_peri_comp');
    const riskHeadTrauma = chk('pl_risk_head_trauma');
    const riskHoneyToxin = isGt1m && chk('pl_risk_honey_toxin');
    const riskVaccine = chk('pl_risk_vaccine');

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
      chief_complaint: 'pediatric_lethargy',
      chief_complaint_title: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      alertness: getPlRadioVal('plAlertness') || '',
      feedingStatus: getPlRadioVal('plFeeding') || '',
      urineStatus: getPlRadioVal('plUrine') || '',
      lastFeedUnknown,
      lastFeedTime: !lastFeedUnknown ? val('plLastFeedTime') : '',
      eventContexts: getPlCheckedVals('plEventContext').filter(c => isGt1m || c !== 'legs_up_lethargic'),
      ctxOtherText: chk('pl_ctx_other_chk') ? val('pl_ctx_other_text') : '',
      plVitalNone: chk('pl_sx_vital_none'),
      fever,
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('plFeverTemp') : '',
      feverCareNone: fever && chk('pl_fever_care_none'),
      feverSponging: fever && chk('pl_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('pl_antipyretic_text') : '',
      hypothermia: chk('pl_sx_hypothermia'),
      dyspnea: chk('pl_sx_dyspnea'),
      apneaCyanosis: chk('pl_sx_apnea_cyanosis'),
      poorPerfusion: chk('pl_sx_poor_perfusion'),
      headSweatFeed: chk('pl_sx_head_sweat'),
      petechiae: chk('pl_sx_petechiae'),
      plGiNone: chk('pl_sx_gi_none'),
      vomit,
      vomitFreq: vomit ? (parseInt(val('plVomitFreq'), 10) || 1) : 0,
      vomitChars: vomit ? getPlCheckedVals('plVomitChar') : [],
      diarrhea,
      diarrheaFreq: diarrhea ? (parseInt(val('plDiarrheaFreq'), 10) || 1) : 0,
      diarrheaStools: diarrhea ? getPlCheckedVals('plDiarrheaStool') : [],
      abdDistension: chk('pl_sx_distension'),
      obstipation: chk('pl_sx_obstipation'),
      jaundice: chk('pl_sx_jaundice'),
      umbilicalRed: isLte1m && chk('pl_sx_umbilical'),
      plNeuroNone: chk('pl_sx_neuro_none'),
      fontanelleBulging: chk('pl_sx_fontanelle_bulging'),
      fontanelleSunken: chk('pl_sx_fontanelle_sunken'),
      highPitchedCry: chk('pl_sx_high_cry'),
      seizure: chk('pl_sx_seizure'),
      groinLump: chk('pl_sx_groin_lump'),
      weightLoss: chk('pl_sx_weight_loss'),
      neonateSubtle: isLte1m && chk('pl_sx_neonate_subtle'),
      plPeriNone: chk('pl_peri_none'),
      periPreterm: chk('pl_peri_preterm'),
      periLbw: chk('pl_peri_lbw'),
      periNicu: chk('pl_peri_nicu'),
      periChd: chk('pl_peri_chd'),
      periCongenital,
      periCongenitalText: periCongenital ? val('pl_peri_congenital_text') : '',
      periMaternalProm: isLte1m && chk('pl_peri_maternal_prom'),
      periNoVitK: isLte1m && chk('pl_peri_no_vitk'),
      periComp,
      periCompText: periComp ? val('pl_peri_comp_text') : '',
      plRiskNone: chk('pl_sx_risk_none'),
      riskHeadTrauma,
      headTraumaText: riskHeadTrauma ? val('pl_head_trauma_text') : '',
      riskDiluteMilk: chk('pl_risk_dilute_milk'),
      riskConcentratedMilk: chk('pl_risk_concentrated_milk'),
      riskHoneyToxin,
      honeyToxinText: riskHoneyToxin ? val('pl_honey_toxin_text') : '',
      riskVaccine,
      vaccineText: riskVaccine ? val('pl_vaccine_text') : '',
      riskSickContact: chk('pl_risk_sick_contact'),
      otherSymptomsFree: val('pl_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricLethargyOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = plConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    applyPlAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePlBranch(wrapId, Boolean(v));
    };

    setElVal('plDurationVal', patient.durationVal ?? '');
    setElVal('plDurationUnit', patient.durationUnit || 'hours');
    setPlRadioVal('plAlertness', patient.alertness);
    setPlRadioVal('plFeeding', patient.feedingStatus);
    setPlRadioVal('plUrine', patient.urineStatus);
    setElChk('plLastFeedUnknown', patient.lastFeedUnknown);
    setElVal('plLastFeedTime', patient.lastFeedUnknown ? '' : (patient.lastFeedTime || ''));

    setPlCheckboxGroup('plEventContext', patient.eventContexts);
    setElChk('pl_ctx_other_chk', Boolean(patient.ctxOtherText), 'pl_ctx_other_wrap');
    setElVal('pl_ctx_other_text', patient.ctxOtherText || '');

    setElChk('pl_sx_vital_none', patient.plVitalNone);
    setElChk('pl_sx_fever', patient.fever, 'plFeverBranch');
    if (patient.fever) {
      setElChk('plFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('plFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElChk('pl_fever_care_none', patient.feverCareNone);
      setElChk('pl_fever_sponging', patient.feverSponging);
      setElChk('pl_fever_antipyretic', patient.feverAntipyretic, 'plAntipyreticWrap');
      setElVal('pl_antipyretic_text', patient.antipyreticText || '');
    }

    setElChk('pl_sx_gi_none', patient.plGiNone);
    setElChk('pl_sx_vomit', patient.vomit, 'plVomitBranch');
    if (patient.vomit) {
      setElVal('plVomitFreq', patient.vomitFreq || '');
      setPlCheckboxGroup('plVomitChar', patient.vomitChars);
    }
    setElChk('pl_sx_diarrhea', patient.diarrhea, 'plDiarrheaBranch');
    if (patient.diarrhea) {
      setElVal('plDiarrheaFreq', patient.diarrheaFreq || '');
      setPlCheckboxGroup('plDiarrheaStool', patient.diarrheaStools);
    }

    [
      ['pl_sx_hypothermia', patient.hypothermia], ['pl_sx_dyspnea', patient.dyspnea],
      ['pl_sx_apnea_cyanosis', patient.apneaCyanosis], ['pl_sx_poor_perfusion', patient.poorPerfusion],
      ['pl_sx_head_sweat', patient.headSweatFeed], ['pl_sx_petechiae', patient.petechiae],
      ['pl_sx_distension', patient.abdDistension], ['pl_sx_obstipation', patient.obstipation],
      ['pl_sx_jaundice', patient.jaundice], ['pl_sx_umbilical', patient.umbilicalRed],
      ['pl_sx_neuro_none', patient.plNeuroNone], ['pl_sx_fontanelle_bulging', patient.fontanelleBulging],
      ['pl_sx_fontanelle_sunken', patient.fontanelleSunken], ['pl_sx_high_cry', patient.highPitchedCry],
      ['pl_sx_seizure', patient.seizure], ['pl_sx_groin_lump', patient.groinLump],
      ['pl_sx_weight_loss', patient.weightLoss], ['pl_sx_neonate_subtle', patient.neonateSubtle],
      ['pl_peri_none', patient.plPeriNone], ['pl_peri_preterm', patient.periPreterm],
      ['pl_peri_lbw', patient.periLbw], ['pl_peri_nicu', patient.periNicu],
      ['pl_peri_chd', patient.periChd], ['pl_peri_maternal_prom', patient.periMaternalProm],
      ['pl_peri_no_vitk', patient.periNoVitK],
      ['pl_sx_risk_none', patient.plRiskNone], ['pl_risk_dilute_milk', patient.riskDiluteMilk],
      ['pl_risk_concentrated_milk', patient.riskConcentratedMilk], ['pl_risk_sick_contact', patient.riskSickContact]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('pl_peri_congenital', patient.periCongenital, 'plPeriCongenitalWrap');
    setElVal('pl_peri_congenital_text', patient.periCongenitalText || '');
    setElChk('pl_peri_comp', patient.periComp, 'plPeriCompWrap');
    setElVal('pl_peri_comp_text', patient.periCompText || '');
    setElChk('pl_risk_head_trauma', patient.riskHeadTrauma, 'plHeadTraumaWrap');
    setElVal('pl_head_trauma_text', patient.headTraumaText || '');
    setElChk('pl_risk_honey_toxin', patient.riskHoneyToxin, 'plHoneyToxinWrap');
    setElVal('pl_honey_toxin_text', patient.honeyToxinText || '');
    setElChk('pl_risk_vaccine', patient.riskVaccine, 'plVaccineWrap');
    setElVal('pl_vaccine_text', patient.vaccineText || '');

    setElVal('pl_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricLethargyRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricLethargyRedFlags,
  updateOutputs: updatePediatricLethargyOutputs,

  seedPatients: [
    {
      id: 'case-pl-01',
      queue_number: 'P1-051',
      hn: '6795101',
      name: 'ด.ช.ต้นกล้า นาครักษ์',
      age: 12,
      ageUnit: 'days',
      weightKg: 3.1,
      gender: 'ชาย',
      chief_complaint: 'pediatric_lethargy',
      chief_complaint_title: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T08:00:00.000Z',
      durationVal: 4,
      durationUnit: 'hours',
      alertness: 'lethargic_weak',
      feedingStatus: 'refusing',
      urineStatus: 'decreased',
      lastFeedTime: '04:00',
      eventContexts: ['long_sleep'],
      plVitalNone: false,
      hypothermia: true,
      poorPerfusion: true,
      plGiNone: false,
      umbilicalRed: true,
      plNeuroNone: true,
      plPeriNone: false,
      periMaternalProm: true,
      plRiskNone: true,
      otherSymptomsFree: 'ปลุกไม่ค่อยตื่น ไม่ยอมดูดนม ตัวเย็นและผิวลายจ้ำๆ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pl-02',
      queue_number: 'P2-052',
      hn: '6795102',
      name: 'ด.ญ.ปิ่นแก้ว ใจบุญ',
      age: 21,
      ageUnit: 'days',
      weightKg: 3.3,
      gender: 'หญิง',
      chief_complaint: 'pediatric_lethargy',
      chief_complaint_title: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T08:15:00.000Z',
      durationVal: 6,
      durationUnit: 'hours',
      alertness: 'lethargic_weak',
      feedingStatus: 'tired_feeding',
      urineStatus: 'decreased',
      lastFeedTime: '06:00',
      eventContexts: ['long_sleep'],
      plVitalNone: false,
      dyspnea: true,
      apneaCyanosis: true,
      headSweatFeed: true,
      plGiNone: true,
      plNeuroNone: true,
      plPeriNone: false,
      periChd: true,
      plRiskNone: true,
      otherSymptomsFree: 'ดูดนมได้แค่นิดเดียวต้องหยุดพัก เหงื่อท่วมหัวและปากเขียวคล้ำ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pl-03',
      queue_number: 'P3-053',
      hn: '6795103',
      name: 'ด.ช.ภคิน ทองคำ',
      age: 8,
      ageUnit: 'months',
      weightKg: 8.2,
      gender: 'ชาย',
      chief_complaint: 'pediatric_lethargy',
      chief_complaint_title: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T08:30:00.000Z',
      durationVal: 8,
      durationUnit: 'hours',
      alertness: 'lethargic_weak',
      feedingStatus: 'refusing',
      urineStatus: 'anuria',
      lastFeedTime: '02:00',
      eventContexts: ['legs_up_lethargic', 'after_gi'],
      plVitalNone: true,
      plGiNone: false,
      vomit: true,
      vomitFreq: 4,
      vomitChars: ['bilious_green'],
      diarrhea: true,
      diarrheaFreq: 2,
      diarrheaStools: ['bloody_mucus'],
      abdDistension: true,
      plNeuroNone: false,
      fontanelleSunken: true,
      plPeriNone: true,
      plRiskNone: true,
      otherSymptomsFree: 'ร้องงอขาเป็นพักๆ สลับซึม อาเจียนสีเขียว ถ่ายมูกเลือด และไม่ฉี่',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pl-04',
      queue_number: 'P4-054',
      hn: '6795104',
      name: 'ด.ญ.ณัฐนิชา พูลผล',
      age: 7,
      ageUnit: 'months',
      weightKg: 7.9,
      gender: 'หญิง',
      chief_complaint: 'pediatric_lethargy',
      chief_complaint_title: 'ซึมลง / ไม่ดูดนม / อ่อนเพลีย ในเด็กอายุ < 1 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T08:45:00.000Z',
      durationVal: 12,
      durationUnit: 'hours',
      alertness: 'alert_consolable',
      feedingStatus: 'normal',
      urineStatus: 'normal',
      lastFeedTime: '07:45',
      eventContexts: ['after_fever'],
      plVitalNone: false,
      fever: true,
      feverTemp: '37.9',
      feverSponging: true,
      plGiNone: true,
      plNeuroNone: true,
      plPeriNone: true,
      plRiskNone: false,
      riskVaccine: true,
      vaccineText: 'วัคซีนรวมเมื่อวานตอนบ่าย',
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
