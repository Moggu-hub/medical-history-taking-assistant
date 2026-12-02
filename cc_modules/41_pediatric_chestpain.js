// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 41_pediatric_chestpain.js
// อาการนำ: เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี (Pediatric Chest Pain < 15 yrs)
// ออกแบบตามมาตรฐาน 2 ช่วงอายุ (<= 5 ปี พฤติกรรมที่ผู้ปกครองสังเกตได้, > 5 – 15 ปี Peak/Current Pain Score)
// + คัดกรองสตรี (≥ 10 ปี) + กฎรวมขอบบน (min, max] + Uniform Typography + Zero Default Bias
// =========================================================================

const PCP_YOUNG_MAX_MONTHS = 60;
const PCP_TEEN_MIN_MONTHS = 120;

let pcpPainScoreTouched = false;
let pcpCurrentPainScoreTouched = false;

const PCP_LABELS = {
  ageStage: {
    lt_5y: 'เด็กเล็ก (≤ 5 ปี)',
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
  onset: {
    sudden_peak: 'เจ็บขึ้นมาทันทีทันใด',
    gradual: 'ค่อยๆ เจ็บมากขึ้น',
    intermittent: 'เจ็บเป็นๆ หายๆ',
    chronic_days: 'เจ็บเรื้อรังหลายวัน',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  intermittentBaseline: {
    pain_free: 'ช่วงเว้นหายเจ็บสนิท',
    tight_persistent: 'ช่วงเว้นยังแน่นตื้อๆ อยู่',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  behavSeverity: {
    mild_consolable: 'ยังเล่นหรือปลอบสงบได้',
    moderate_guarding: 'ร้องไห้งอแง ชี้หรือกุมหน้าอก ปลอบยาก',
    severe_inconsolable: 'ร้องกวนรุนแรงมาก กระสับกระส่าย หรือซึมลง'
  },
  behavStatus: {
    not_improved: 'อาการยังไม่ดีขึ้น',
    improved: 'อาการดีขึ้น / สงบลงแล้ว',
    unsure: 'ไม่แน่ใจ'
  },
  currentPainStatus: {
    not_improved: 'ยังไม่ทุเลา',
    improved: 'ทุเลาลงแล้ว (ปวดน้อยลง)'
  },
  episodeDuration: {
    lt_1m: 'ไม่กี่วินาที (< 1 นาที)',
    '1_to_5m': '1 – 5 นาที',
    '5_to_20m': '> 5 – 20 นาที',
    '20_to_60m': '> 20 – 60 นาที',
    gt_1h_continuous: 'มากกว่า 1 ชม. / ต่อเนื่องตลอด',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  loc: {
    central: 'กลางหน้าอก',
    left_chest: 'หน้าอกด้านซ้าย',
    right_chest: 'หน้าอกด้านขวา',
    epigastrium: 'ลิ้นปี่ / อกส่วนล่าง',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  charYoung: {
    pointing_holding_chest: 'เด็กชี้หรือเอามือกุมหน้าอก',
    pain_with_cough_breath: 'ร้องเจ็บมากขึ้นเวลาไอ/หายใจแรง',
    pain_with_touch_lift: 'ร้องเจ็บเวลาอุ้ม/กดหน้าอก/ขยับตัว',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  charOlder: {
    crushing_heavy: 'แน่นอึดอัด / เหมือนมีของหนักทับ',
    sharp_point_tender: 'เจ็บแปล๊บๆ เป็นจุด / กดเจ็บตรงจุด',
    pleuritic_cough: 'เจ็บมากขึ้นเวลาหายใจเข้าลึกๆ / ไอ',
    positional_supine_lean: 'เจ็บมากขึ้นเวลานอนราบ / ดีขึ้นเวลาโน้มตัวมาข้างหน้า',
    msk_movement_arm: 'เจ็บเวลาขยับตัว / บิดตัว / ยกแขน',
    heartburn_meal: 'แสบร้อนกลางอก / หลังมื้ออาหาร',
    exertional_play: 'เจ็บมากขึ้นขณะออกกำลังกาย / วิ่งเล่น',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  radLoc: {
    arm_shoulder: 'ร้าวไปแขน / ไหล่',
    neck_jaw: 'ร้าวขึ้นคอ / กราม',
    back: 'ร้าวไปหลัง',
    abdomen: 'ร้าวลงท้อง',
    none: 'ไม่ร้าวไปที่อื่น',
    unknown_unable: 'ไม่ทราบ / เด็กไม่สามารถบอกได้'
  },
  kawasakiRheum: {
    kawasaki: 'โรคคาวาซากิ',
    rheumatic: 'ไข้รูมาติก',
    unsure: 'ไม่แน่ใจ'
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
function pcpConvertAgeToMonths(ageVal, ageUnit = 'years') {
  if (typeof convertAgeToMonths === 'function') return convertAgeToMonths(ageVal, ageUnit);
  const num = parseFloat(ageVal);
  if (isNaN(num) || num <= 0) return null;
  if (ageUnit === 'days') return num / 30;
  if (ageUnit === 'months') return num;
  return num * 12;
}

function resolvePcpAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined || isNaN(ageMonths)) return '5y_to_15y';
  if (ageMonths <= PCP_YOUNG_MAX_MONTHS) return 'lt_5y';
  return '5y_to_15y';
}

function getPcpAgeFlags(ageMonths) {
  const stage = resolvePcpAgeStage(ageMonths);
  const valid = ageMonths !== null && ageMonths !== undefined && !isNaN(ageMonths);
  const isLte5y = valid && ageMonths <= PCP_YOUNG_MAX_MONTHS;
  const isGt5y = !valid || ageMonths > PCP_YOUNG_MAX_MONTHS;
  const isGte10y = !valid || ageMonths >= PCP_TEEN_MIN_MONTHS;
  return { stage, isLte5y, isGt5y, isGte10y, hasValidAge: valid };
}

function getCurrentPcpAgeMonths() {
  if (typeof document === 'undefined') return null;
  const val = document.getElementById('patientAgeInput')?.value?.trim() || '';
  if (!val) return null;
  const unit = document.getElementById('patientAgeUnitSelect')?.value || 'years';
  return pcpConvertAgeToMonths(val, unit);
}

// --- Pain Slider Helpers (Zero Default Bias Touched State) ---
function clearPcpPainSliderUi(prefix) {
  const slider = document.getElementById(prefix);
  if (slider) slider.value = 0;
  const emojiEl = document.getElementById(`${prefix}Emoji`);
  const textEl = document.getElementById(`${prefix}Text`);
  const badgeEl = document.getElementById(`${prefix}Badge`);
  const clearBtn = document.getElementById(`${prefix}ClearBtn`);
  if (emojiEl) emojiEl.textContent = '⚪';
  if (textEl) textEl.textContent = 'ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
  if (badgeEl) badgeEl.className = 'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all';
  if (clearBtn) clearBtn.classList.add('hidden');
}

function updatePcpPainSliderUi(prefix, val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return;
  const emojiEl = document.getElementById(`${prefix}Emoji`);
  const textEl = document.getElementById(`${prefix}Text`);
  const badgeEl = document.getElementById(`${prefix}Badge`);
  const clearBtn = document.getElementById(`${prefix}ClearBtn`);
  if (clearBtn) clearBtn.classList.remove('hidden');
  if (!emojiEl || !textEl || !badgeEl) return;

  let emoji = '😐', label = 'ปวดปานกลาง', badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
  if (num === 0) { emoji = '😊'; label = 'สบายดี (ไม่ปวดเลย)'; badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300'; }
  else if (num <= 3) { emoji = '🙂'; label = 'ปวดเล็กน้อย (ทนได้)'; badgeClass = 'bg-lime-100 text-lime-800 border-lime-300'; }
  else if (num <= 6) { emoji = '😐'; label = 'ปวดปานกลาง (รบกวนสมาธิ)'; badgeClass = 'bg-amber-100 text-amber-800 border-amber-300'; }
  else if (num <= 9) { emoji = '😣'; label = 'ปวดมาก (ทนแทบไม่ไหว)'; badgeClass = 'bg-rose-100 text-rose-800 border-rose-300'; }
  else { emoji = '😭'; label = 'เจ็บปวดรุนแรงที่สุด'; badgeClass = 'bg-rose-200 text-rose-900 border-rose-400'; }

  emojiEl.textContent = emoji;
  textEl.textContent = `${num} / 10 (${label})`;
  badgeEl.className = `inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border transition ${badgeClass}`;
}

function clearPcpPainScore() {
  pcpPainScoreTouched = false;
  clearPcpPainSliderUi('pcpPainScore');
}

function handlePcpPainScoreChange(val) {
  pcpPainScoreTouched = true;
  updatePcpPainSliderUi('pcpPainScore', val);
}

function setPcpPainScore(score) {
  pcpPainScoreTouched = true;
  const slider = document.getElementById('pcpPainScore');
  if (slider) {
    slider.value = String(score);
    handlePcpPainScoreChange(score);
  }
}

function clearPcpCurrentPainScore() {
  pcpCurrentPainScoreTouched = false;
  clearPcpPainSliderUi('pcpCurrentPainScore');
}

function handlePcpCurrentPainScoreChange(val) {
  pcpCurrentPainScoreTouched = true;
  updatePcpPainSliderUi('pcpCurrentPainScore', val);
}

function setPcpCurrentPainScore(score) {
  pcpCurrentPainScoreTouched = true;
  const slider = document.getElementById('pcpCurrentPainScore');
  if (slider) {
    slider.value = String(score);
    handlePcpCurrentPainScoreChange(score);
  }
}

function handlePcpCurrentPainStatusChange(val) {
  const show = val === 'improved';
  togglePcpBranch('pcp_current_pain_wrap', show);
  if (!show) clearPcpCurrentPainScore();
}

// --- DOM Helpers ---
function togglePcpBranch(id, show) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (el) el.classList.toggle('hidden', !show);
}

function getPcpRadioVal(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setPcpRadioVal(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
    r.checked = Boolean(val && r.value === val);
  });
}

function getPcpCheckedVals(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
}

function setPcpCheckboxGroup(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const list = Array.isArray(vals) ? vals : [];
  document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
    cb.checked = list.includes(cb.value);
  });
}

function clearPcpChk(id, wrapId, textIds = [], names = [], radios = [], checkIds = []) {
  const cb = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (cb) cb.checked = false;
  if (wrapId) togglePcpBranch(wrapId, false);
  textIds.forEach(tId => {
    const t = document.getElementById(tId);
    if (t) t.value = '';
  });
  names.forEach(n => setPcpCheckboxGroup(n, []));
  radios.forEach(r => setPcpRadioVal(r, ''));
  checkIds.forEach(cId => {
    const c = document.getElementById(cId);
    if (c) c.checked = false;
  });
}

function handlePcpOtherChk(chkId, wrapId, textId) {
  const active = Boolean(document.getElementById(chkId)?.checked);
  togglePcpBranch(wrapId, active);
  if (!active) {
    const inp = document.getElementById(textId);
    if (inp) inp.value = '';
  }
}

function handlePcpGroupNone(noneId, itemIds, branchConfigs = []) {
  const noneEl = document.getElementById(noneId);
  if (!noneEl || !noneEl.checked) return;
  itemIds.forEach(id => {
    const cb = document.getElementById(id);
    if (cb) cb.checked = false;
  });
  branchConfigs.forEach(cfg => {
    if (cfg.wrap) togglePcpBranch(cfg.wrap, false);
    (cfg.clearInputs || []).forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    (cfg.clearNames || []).forEach(n => setPcpCheckboxGroup(n, []));
    (cfg.clearRadios || []).forEach(n => setPcpRadioVal(n, ''));
    (cfg.clearChecks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
  });
}

function handlePcpItemToggle(noneId, chkId, branchId, clearOpts = {}) {
  const checked = Boolean(document.getElementById(chkId)?.checked);
  if (checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
  if (branchId) togglePcpBranch(branchId, checked);
  if (!checked) {
    (clearOpts.names || []).forEach(n => setPcpCheckboxGroup(n, []));
    (clearOpts.radios || []).forEach(n => setPcpRadioVal(n, ''));
    (clearOpts.checks || []).forEach(cId => {
      const c = document.getElementById(cId);
      if (c) c.checked = false;
    });
    (clearOpts.wraps || []).forEach(wId => togglePcpBranch(wId, false));
    (clearOpts.inputs || []).forEach(iId => {
      const i = document.getElementById(iId);
      if (i) i.value = '';
    });
  }
}

function handlePcpOnsetChange() {
  const onset = getPcpRadioVal('pcpOnset');
  const { isGt5y } = getPcpAgeFlags(getCurrentPcpAgeMonths());
  const showSub = onset === 'intermittent' && isGt5y;
  togglePcpBranch('pcpIntermittentSubWrap', showSub);
  if (!showSub) setPcpRadioVal('pcpIntermittentBaseline', '');
}

function handlePcpRadLocChange(changedEl) {
  const val = changedEl?.value;
  const checked = Boolean(changedEl?.checked);
  if (checked && (val === 'none' || val === 'unknown_unable')) {
    document.querySelectorAll('input[name="pcpRadLoc"]').forEach(cb => {
      if (cb !== changedEl) cb.checked = false;
    });
    clearPcpChk('pcp_rad_other_chk', 'pcp_rad_other_wrap', ['pcp_rad_other_text']);
  } else if (checked) {
    document.querySelectorAll('input[name="pcpRadLoc"]').forEach(cb => {
      if (cb.value === 'none' || cb.value === 'unknown_unable') cb.checked = false;
    });
  }
}

function handlePcpTempNotMeasured() {
  const nm = Boolean(document.getElementById('pcpFeverTempNotMeasured')?.checked);
  const tEl = document.getElementById('pcpFeverTemp');
  if (nm && tEl) tEl.value = '';
}

function handlePcpLmpUnknown() {
  const unk = Boolean(document.getElementById('pcpLmpUnknown')?.checked);
  const dEl = document.getElementById('pcpLmpDate');
  if (unk && dEl) dEl.value = '';
}

// --- Female Title & Age Guard (C-AP13 Compliant) ---
function isPcpFemaleTitle(arg) {
  if (typeof arg === 'boolean') return arg;
  if (typeof arg === 'object' && arg !== null) {
    if (typeof arg.isFemale === 'boolean') return arg.isFemale;
    if (typeof arg.title === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg.title);
  }
  if (typeof arg === 'string') return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(arg);
  const pfx = typeof document !== 'undefined' ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(pfx);
}

function syncPcpFemaleSection(explicitFemale, explicitAgeMonths) {
  const isFem = explicitFemale !== undefined ? Boolean(explicitFemale) : isPcpFemaleTitle();
  const ageM = explicitAgeMonths !== undefined ? explicitAgeMonths : getCurrentPcpAgeMonths();
  const ageAllows = (ageM === null || isNaN(ageM)) ? true : (ageM >= PCP_TEEN_MIN_MONTHS);
  const show = isFem && ageAllows;
  togglePcpBranch('pcpFemaleSection', show);
  if (!show) {
    clearPcpChk('pcp_fem_ocp');
    clearPcpChk('pcp_fem_pregnant');
    clearPcpChk('pcpLmpUnknown');
    const lmpEl = document.getElementById('pcpLmpDate');
    if (lmpEl) lmpEl.value = '';
  }
}

// --- Uniform Typography UI Builders (C-AP1 / C-AP18 Compliant) ---
function pcpWrap(...chunks) {
  return chunks.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderPcpOpt(opt) {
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

function renderPcpGrid(colsCls, items) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(renderPcpOpt).join('\n')}</div>`;
}

function renderPcpSysHeader(icon, colorCls, title, noneId, noneOnchange, noneLabel = pcpWrap('ไม่มีอาการในหมวดนี้')) {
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

function renderPcpPainSlider(prefix, label, onInputFn, setFn, clearFn) {
  const ticks = [[0, '😊', '0: สบายดี'], [2, '🙂', '1–3: เล็กน้อย'], [5, '😐', '4–6: ปานกลาง'], [8, '😣', '7–9: ปวดมาก'], [10, '😭', '10: ปวดที่สุด']];
  return `<div class="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <label class="block text-xs sm:text-sm font-semibold text-slate-800">${label}</label>
      <div class="flex items-center space-x-2">
        <span id="${prefix}Badge" class="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-300 self-start sm:self-auto transition-all"><span id="${prefix}Emoji" class="text-base">⚪</span><span id="${prefix}Text">ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span></span>
        <button type="button" id="${prefix}ClearBtn" onclick="${clearFn}()" class="text-xs text-slate-400 hover:text-rose-600 underline hidden transition" title="ล้างค่าเพื่อให้เป็นไม่ได้ระบุ">ล้างค่า</button>
      </div>
    </div>
    <div class="px-1 pt-1"><input type="range" id="${prefix}" min="0" max="10" value="0" step="1" oninput="${onInputFn}(this.value)" class="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600 focus:outline-none focus:ring-2 focus:ring-medical-500"></div>
    <div class="grid grid-cols-5 text-center text-xs pt-1 gap-1 text-slate-500 font-medium">${ticks.map(([s, e, t]) => `<div class="cursor-pointer hover:text-medical-600 transition" onclick="${setFn}(${s})"><span class="text-lg sm:text-xl block">${e}</span><span>${t}</span></div>`).join('')}</div>
  </div>`;
}

// --- 2-Stage Age-Adaptive Controller (Auto-Clears Hidden Selections) ---
function applyPcpAgeAdaptiveUi(ageMonths) {
  const { stage, isLte5y, isGt5y, isGte10y } = getPcpAgeFlags(ageMonths);

  const badgeText = document.getElementById('pcpAgeStageBadgeText');
  const stageDescMap = {
    lt_5y: 'ชุดคำถาม: เด็กเล็ก (≤ 5 ปี)',
    '5y_to_15y': 'ชุดคำถาม: เด็กโต / วัยรุ่น (> 5 – 15 ปี)'
  };
  if (badgeText) badgeText.textContent = stageDescMap[stage] || stageDescMap['5y_to_15y'];

  // 1.2 Intermittent sub-branch (> 5y only)
  handlePcpOnsetChange();

  // 1.3 Behavioral (<= 5y) vs Peak/Current Pain Scale (> 5y)
  togglePcpBranch('pcpBehavSeverityWrap', isLte5y);
  togglePcpBranch('pcpPainScoreWrap', isGt5y);
  if (!isLte5y) {
    setPcpRadioVal('pcpBehavSeverity', '');
    setPcpRadioVal('pcpBehavStatus', '');
  }
  if (!isGt5y) {
    clearPcpPainScore();
    setPcpRadioVal('pcpCurrentPainStatus', '');
    togglePcpBranch('pcp_current_pain_wrap', false);
    clearPcpCurrentPainScore();
  }

  // 1.4 Characteristics (young vs older) & Radiation (> 5y only)
  togglePcpBranch('pcpCharsYoungWrap', isLte5y);
  togglePcpBranch('pcpCharsOlderWrap', isGt5y);
  togglePcpBranch('pcpRadiationSection', isGt5y);
  if (!isLte5y) setPcpCheckboxGroup('pcpCharYoung', []);
  if (!isGt5y) {
    setPcpCheckboxGroup('pcpCharOlder', []);
    setPcpCheckboxGroup('pcpRadLoc', []);
    clearPcpChk('pcp_rad_other_chk', 'pcp_rad_other_wrap', ['pcp_rad_other_text']);
  }

  // 2.1 Cardiorespiratory phrasing adaptation & age-specific checkboxes
  const palpEl = document.getElementById('pcpSxPalpText');
  const syncEl = document.getElementById('pcpSxSyncText');
  const vomitEl = document.getElementById('pcpSxVomitText');
  if (palpEl) palpEl.innerHTML = isLte5y ? pcpWrap('คลำอกรู้สึกหัวใจ', 'เต้นเร็วแรง') : pcpWrap('ใจสั่น / หัวใจ', 'เต้นเร็วแรง');
  if (syncEl) syncEl.innerHTML = isLte5y ? pcpWrap('เป็นลมวูบ / ตัวอ่อน') : pcpWrap('หน้ามืด / เป็นลมวูบ');
  if (vomitEl) vomitEl.innerHTML = isLte5y ? pcpWrap('อาเจียน / ขย้อน') : pcpWrap('คลื่นไส้ / อาเจียน');

  togglePcpBranch('pcp_card_tired_feed', isLte5y);
  togglePcpBranch('pcp_card_drool', isLte5y);
  if (!isLte5y) {
    clearPcpChk('pcp_sx_tired_feed');
    clearPcpChk('pcp_sx_drool_dysphagia');
  }

  togglePcpBranch('pcp_card_hypervent', isGt5y);
  if (!isGt5y) clearPcpChk('pcp_sx_hypervent');

  // 3.1 Tall CTD / Marfan (> 5y only)
  togglePcpBranch('pcp_card_tall_ctd', isGt5y);
  if (!isGt5y) clearPcpChk('pcp_risk_tall_ctd');

  // 3.2 Age-gated stimulants (> 5y) and teen substance/diet (>= 10y)
  togglePcpBranch('pcp_card_caffeine', isGt5y);
  togglePcpBranch('pcp_card_stress_sleep', isGt5y);
  if (!isGt5y) {
    clearPcpChk('pcp_med_caffeine');
    clearPcpChk('pcp_risk_stress_sleep');
  }

  togglePcpBranch('pcp_card_vaping', isGte10y);
  togglePcpBranch('pcp_card_diet_supp', isGte10y);
  if (!isGte10y) {
    clearPcpChk('pcp_med_vaping_substances', 'pcpVapingWrap', ['pcp_vaping_text']);
    clearPcpChk('pcp_med_diet_supp', 'pcpDietSuppWrap', ['pcp_diet_supp_text']);
  }

  // 3.3 Female section (female + age >= 10y)
  syncPcpFemaleSection(undefined, ageMonths);
}

// --- Red Flag Evaluator (Pediatric Chest Pain < 15 yrs — 8 Clinical Groups, No Under / No Over) ---
function evaluatePediatricChestpainRedFlags(patient) {
  const flags = [];
  if (!patient) return flags;

  const ageMonths = pcpConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
  const { isLte5y, isGt5y, isGte10y } = getPcpAgeFlags(ageMonths);
  const charOld = Array.isArray(patient.charOlder) ? patient.charOlder : [];
  const radLocs = Array.isArray(patient.radLocs) ? patient.radLocs : [];

  // 1. Shock / Cyanosis / Syncope / Severe Behavioral Distress
  const severeYoungBehav = isLte5y && patient.behavSeverity === 'severe_inconsolable';
  if (patient.cyanosis || patient.poorPerfusion || patient.syncope || patient.diaphoresis || patient.dyspnea || patient.orthopneaEdema || severeYoungBehav) {
    const parts = [];
    if (patient.cyanosis) parts.push('ปาก/เล็บ/ตัวเขียวคล้ำ');
    if (patient.poorPerfusion) parts.push('ผิวลายจ้ำๆ/ปลายมือเท้าเย็นซีด');
    if (patient.syncope) parts.push(isLte5y ? 'เป็นลมวูบ/ตัวอ่อน' : 'หน้ามืด/เป็นลมวูบ');
    if (patient.diaphoresis) parts.push('เหงื่อแตกท่วมตัว');
    if (patient.dyspnea) parts.push('หายใจเร็ว/หอบเหนื่อย/หน้าอกบุ๋ม');
    if (patient.orthopneaEdema) parts.push('ขาบวมตาบวม/หอบเวลานอนราบ');
    if (severeYoungBehav) parts.push('เด็กเล็ก ≤ 5 ปีร้องกวนรุนแรงมาก กระสับกระส่าย หรือซึมลง');
    flags.push({
      key: 'pcp_rf_shock_cyanosis_syncope',
      textTh: `ภาวะฉุกเฉินระบบไหลเวียน การหายใจ หรือซึมรุนแรงร่วมกับเจ็บหน้าอก: ${parts.join(', ')}`,
      risk: 'เสี่ยงภาวะช็อก พร่องออกซิเจน หัวใจล้มเหลว หรือทางเดินหายใจอุดกั้น ต้องประเมิน ABC วัด SpO2 ทำ EKG 12-lead และเปิดเส้นให้สารน้ำทันที',
      triageLevel: 1
    });
  }

  // 2. Exertional or Suspected Ischemic / High-Severity Pain
  const hasCardiacRad = isGt5y && (radLocs.includes('arm_shoulder') || radLocs.includes('neck_jaw') || radLocs.includes('back'));
  const peakHighUnrelieved = isGt5y && patient.painScore !== null && patient.painScore !== undefined && Number(patient.painScore) >= 7 && patient.currentPainStatus !== 'improved';
  const onlyBenignTenderPoint = charOld.length === 1 && charOld[0] === 'sharp_point_tender' && !patient.crushingHeavy && !hasCardiacRad && patient.episodeDuration === 'lt_1m';
  const prolongedHeavyPain = (patient.episodeDuration === '20_to_60m' || patient.episodeDuration === 'gt_1h_continuous') && charOld.includes('crushing_heavy');
  if ((isGt5y && charOld.includes('exertional_play')) || (charOld.includes('crushing_heavy') && (hasCardiacRad || prolongedHeavyPain || peakHighUnrelieved)) || (peakHighUnrelieved && !onlyBenignTenderPoint && !charOld.includes('sharp_point_tender'))) {
    const eParts = [];
    if (isGt5y && charOld.includes('exertional_play')) eParts.push('เจ็บมากขึ้นขณะออกกำลังกาย/วิ่งเล่น');
    if (charOld.includes('crushing_heavy')) eParts.push('แน่นอึดอัดเหมือนมีของหนักทับ');
    if (hasCardiacRad) eParts.push('มีอาการเจ็บร้าวไปแขน/ไหล่/คอ/กราม/หลัง');
    if (prolongedHeavyPain) eParts.push('เจ็บแน่นต่อเนื่องนาน > 20 นาที');
    if (peakHighUnrelieved) eParts.push(`ความเจ็บปวดสูงสุด ${patient.painScore}/10 และยังไม่ทุเลา`);
    flags.push({
      key: 'pcp_rf_exertional_ischemic_pain',
      textTh: `อาการเจ็บแน่นหน้าอกเสี่ยงภาวะหัวใจขาดเลือดหรือความผิดปกติหลอดเลือดหัวใจ: ${eParts.join(', ')}`,
      risk: 'เสี่ยง Anomalous Coronary Artery, HCM, Aortic/Vasospastic Ischemia ต้องทำ EKG 12-lead, Troponin-I และประเมินระบบหัวใจเร่งด่วน',
      triageLevel: 1
    });
  }

  // 3. Myocarditis / Pericarditis / Kawasaki / MIS-C
  const pericarditisSign = isGt5y && charOld.includes('positional_supine_lean');
  const postViralCarditis = (patient.recentViral || patient.fever) && (patient.palpitation || patient.dyspnea || patient.orthopneaEdema || charOld.includes('crushing_heavy') || severeYoungBehav);
  if (pericarditisSign || patient.kawasakiSigns || postViralCarditis) {
    const mParts = [];
    if (pericarditisSign) mParts.push('เจ็บมากขึ้นเวลานอนราบ/ดีขึ้นเวลาโน้มตัวมาข้างหน้า');
    if (patient.kawasakiSigns) mParts.push('ไข้หลายวันร่วมกับตาแดง ปากแดง ลิ้นแดง ผื่นตามตัว');
    if (postViralCarditis) mParts.push('มีไข้หรือเพิ่งหายจากไข้หวัด/ท้องเสียร่วมกับใจสั่น/หอบ/แน่นอก');
    flags.push({
      key: 'pcp_rf_myocarditis_pericarditis_kawasaki',
      textTh: `สงสัยกล้ามเนื้อหัวใจอักเสบ เยื่อหุ้มหัวใจอักเสบ หรือโรคคาวาซากิ/MIS-C: ${mParts.join(', ')}`,
      risk: 'เสี่ยง Myocarditis, Pericarditis/Tamponade หรือ Kawasaki/MIS-C ต้องส่ง EKG, Chest X-ray, Troponin/BNP และตรวจ Echocardiogram',
      triageLevel: (patient.dyspnea || patient.poorPerfusion || patient.orthopneaEdema) ? 1 : 2
    });
  }

  // 4. Spontaneous Pneumothorax / Pulmonary Embolism / Hemoptysis
  const acutePleuriticDyspnea = (patient.onset === 'sudden_peak' && isGt5y && charOld.includes('pleuritic_cough') && (patient.dyspnea || patient.cyanosis));
  const peRisk = patient.calfSwelling || (isGte10y && patient.femOcp && (patient.dyspnea || patient.syncope || (isGt5y && charOld.includes('pleuritic_cough'))));
  if (patient.hemoptysis || acutePleuriticDyspnea || peRisk) {
    const pParts = [];
    if (patient.hemoptysis) pParts.push('ไอเป็นเลือด');
    if (acutePleuriticDyspnea) pParts.push('เจ็บขึ้นมาทันทีทันใดเวลาหายใจเข้าลึกร่วมกับหอบเหนื่อย');
    if (patient.calfSwelling) pParts.push('ขาหรือน่องบวมแดงข้างเดียว');
    if (isGte10y && patient.femOcp) pParts.push('ใช้ยาคุมกำเนิดร่วมกับเจ็บหน้าอก/หอบเหนื่อย');
    flags.push({
      key: 'pcp_rf_pneumothorax_pe_hemoptysis',
      textTh: `สงสัยลมรั่วในเยื่อหุ้มปอด ลิ่มเลือดอุดกั้นปอด หรือเลือดออกทางเดินหายใจ: ${pParts.join(', ')}`,
      risk: 'เสี่ยง Spontaneous Pneumothorax หรือ Pulmonary Embolism ต้องฟังเสียงปอด ตรวจ SpO2 และส่งเอกซเรย์ทรวงอกเร่งด่วน',
      triageLevel: (patient.dyspnea || patient.cyanosis || patient.syncope) ? 1 : 2
    });
  }

  // 5. Foreign Body / Button Battery / Esophageal Perforation
  const droolChild = isLte5y && patient.droolDysphagia;
  const boerhaaveRisk = patient.riskCoughEmesis && (patient.onset === 'sudden_peak' && (patient.dyspnea || patient.fever || patient.cyanosis || patient.painScore >= 7));
  if (patient.riskFbSwallow || droolChild || boerhaaveRisk) {
    const fParts = [];
    if (patient.riskFbSwallow) fParts.push(`สงสัยกลืนถ่านกระดุม/ของมีคม/ก้างติดคอ${patient.fbSwallowText ? ` (${patient.fbSwallowText})` : ''}`);
    if (droolChild) fParts.push('เด็กเล็ก ≤ 5 ปีน้ำลายไหล/กลืนลำบาก/สงสัยติดคอ');
    if (boerhaaveRisk) fParts.push('อาเจียน/ไอหนักรุนแรงนำก่อนเจ็บหน้าอกฉับพลันร่วมกับหอบหรือไข้');
    flags.push({
      key: 'pcp_rf_esophageal_fb_caustic_tear',
      textTh: `ภาวะฉุกเฉินหลอดอาหาร (สิ่งแปลกปลอม/ถ่านกระดุม/หลอดอาหารฉีกขาด): ${fParts.join(', ')}`,
      risk: 'ถ่านกระดุมหรือของมีคมทำให้หลอดอาหารทะลุได้เร็วมาก ต้องงดอาหารและน้ำ (NPO) ส่งเอกซเรย์และปรึกษาส่องกล้องทันที',
      triageLevel: 1
    });
  }

  // 6. Chest Wall / Blunt Thoracic Trauma
  if (patient.riskChestTrauma && (patient.dyspnea || patient.cyanosis || patient.syncope || patient.hemoptysis || (isGt5y && Number(patient.painScore) >= 7) || severeYoungBehav)) {
    flags.push({
      key: 'pcp_rf_chest_trauma_impact',
      textTh: `บาดเจ็บทรวงอกร่วมกับอาการเตือนสำคัญ${patient.chestTraumaText ? ` (${patient.chestTraumaText})` : ''}`,
      risk: 'เสี่ยง Pulmonary Contusion, Pneumothorax, Hemothorax หรือ Commotio Cordis ต้องตรวจ CXR, EKG และ E-FAST ทันที',
      triageLevel: (patient.dyspnea || patient.cyanosis || patient.syncope) ? 1 : 2
    });
  }

  // 7. CHD / Prior Heart Surgery / Kawasaki History / Marfanoid / Family SCD / Infant Heart Failure
  const structuralOrGenetic = Boolean(
    patient.riskChd || patient.riskHeartSurg || patient.riskKawasakiRheumatic ||
    (isGt5y && patient.riskTallCtd) || patient.riskFamilyScd
  );
  const tiredInfantFeed = isLte5y && patient.tiredFeed;
  if (structuralOrGenetic || tiredInfantFeed) {
    const sParts = [];
    if (patient.riskChd) sParts.push(`มีโรคหัวใจพิการแต่กำเนิด/โรคหัวใจเดิม${patient.chdText ? ` (${patient.chdText})` : ''}`);
    if (patient.riskHeartSurg) sParts.push(`เคยผ่าตัด/สวนหัวใจ${patient.heartSurgText ? ` (${patient.heartSurgText})` : ''}`);
    if (patient.riskKawasakiRheumatic) sParts.push('ประวัติโรคคาวาซากิหรือไข้รูมาติกเดิม');
    if (isGt5y && patient.riskTallCtd) sParts.push('รูปร่างสูงผอมผิดปกติ/โรคเนื้อเยื่อเกี่ยวพัน');
    if (patient.riskFamilyScd) sParts.push(`ประวัติครอบครัวเสียชีวิตกะทันหัน < 40 ปี${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    if (tiredInfantFeed) sParts.push('เด็กเล็กดูดนม/กินได้นิดเดียวแล้วเหนื่อย/เหงื่อท่วมหัว');
    flags.push({
      key: 'pcp_rf_chd_family_scd_marfan',
      textTh: `ความเสี่ยงโรคหัวใจโครงสร้าง พันธุกรรม หรือภาวะหัวใจวายเด็กเล็ก: ${sParts.join(', ')}`,
      risk: 'เสี่ยง Aortic Dissection, Coronary Sequelae จาก Kawasaki, Arrhythmia หรือ ALCAPA ต้องทำ EKG, CXR และประเมิน Echo',
      triageLevel: (tiredInfantFeed || patient.dyspnea || patient.syncope) ? 1 : 2
    });
  }

  // 8. Vaping / Stimulant / Beta-Agonist Toxicity
  const substanceTrigger = (isGte10y && (patient.medVaping || patient.medDietSupp)) || patient.medBronchodilator || (isGt5y && patient.medCaffeine);
  const activeToxinSyndrome = Boolean(
    (isGte10y && patient.medVaping && (patient.dyspnea || patient.coughSputum || patient.fever || charOld.includes('crushing_heavy') || patient.palpitation)) ||
    ((isGte10y && patient.medDietSupp || patient.medBronchodilator || (isGt5y && patient.medCaffeine)) && (patient.palpitation || patient.syncope || patient.diaphoresis || charOld.includes('crushing_heavy')))
  );
  if (substanceTrigger && activeToxinSyndrome) {
    const tParts = [];
    if (isGte10y && patient.medVaping) tParts.push(`บุหรี่ไฟฟ้า/สารเสพติด${patient.vapingText ? ` (${patient.vapingText})` : ''}`);
    if (isGte10y && patient.medDietSupp) tParts.push(`ยาลดน้ำหนัก/อาหารเสริม${patient.dietSuppText ? ` (${patient.dietSuppText})` : ''}`);
    if (patient.medBronchodilator) tParts.push(`ยาขยายหลอดลม/แก้คัดจมูก/สมาธิสั้น${patient.bronchodilatorText ? ` (${patient.bronchodilatorText})` : ''}`);
    if (isGt5y && patient.medCaffeine) tParts.push('เครื่องดื่มชูกำลัง/กาแฟเข้มข้น');
    flags.push({
      key: 'pcp_rf_vaping_stimulant_toxicity',
      textTh: `สงสัยพิษจากสารกระตุ้น ยา หรือบุหรี่ไฟฟ้าร่วมกับอาการทางหัวใจ/ปอด: ${tParts.join(', ')}`,
      risk: 'เสี่ยง EVALI, Coronary Vasospasm หรือ Sympathomimetic Toxicity ต้องตรวจ Vital Signs, EKG 12-lead และประเมิน CXR',
      triageLevel: (patient.dyspnea || patient.syncope) ? 1 : 2
    });
  }

  return flags;
}

// --- Outputs Updater (C-AP5 / C-AP6 / C-AP9 / C-AP12 / C-AP14 / C-AP20 / C-AP21) ---
function updatePediatricChestpainOutputs(patient) {
  if (!patient) return { rapid: '', narrative: '', json: {} };

  const rfs = evaluatePediatricChestpainRedFlags(patient);
  const ageVal = patient.age;
  const ageUnit = patient.ageUnit || 'years';
  const ageMonths = pcpConvertAgeToMonths(ageVal, ageUnit);
  const { stage: subStage, isLte5y, isGt5y, isGte10y } = getPcpAgeFlags(ageMonths);

  const ageDisplay = (typeof formatAgeWithUnit === 'function')
    ? formatAgeWithUnit(ageVal, ageUnit)
    : ((ageVal && ageVal !== 'ไม่ระบุ') ? `${ageVal} ${PCP_LABELS.ageUnit[ageUnit] || 'ปี'}` : 'ไม่ได้ระบุ');
  const weightDisplay = (patient.weightKg !== null && patient.weightKg !== undefined && patient.weightKg !== '')
    ? `${patient.weightKg} กก.`
    : 'ไม่ได้ระบุ';
  const stageLabel = ageMonths !== null ? (PCP_LABELS.ageStage[subStage] || 'เด็กอายุ < 15 ปี') : 'เด็กอายุ < 15 ปี';

  const unitTh = PCP_LABELS.durationUnit[patient.durationUnit] || patient.durationUnit || 'ชั่วโมง';
  const durationText = patient.durationVal ? `${patient.durationVal} ${unitTh}` : 'ไม่ได้ระบุระยะเวลา';

  let onsetStr = PCP_LABELS.onset[patient.onset] || 'ไม่ได้ระบุ';
  if (isGt5y && patient.onset === 'intermittent' && patient.intermittentBaseline) {
    onsetStr += ` (${PCP_LABELS.intermittentBaseline[patient.intermittentBaseline] || patient.intermittentBaseline})`;
  }

  let severityLine = 'ไม่ได้ระบุ';
  if (isLte5y) {
    const bSev = PCP_LABELS.behavSeverity[patient.behavSeverity] || 'ไม่ได้ระบุ';
    const bStat = PCP_LABELS.behavStatus[patient.behavStatus] || '';
    severityLine = `ประเมินจากพฤติกรรมเด็กเล็ก: ${bSev}${bStat ? ` | แนวโน้มปัจจุบัน: ${bStat}` : ''}`;
  } else {
    const peakStr = (patient.painScore !== null && patient.painScore !== undefined) ? `${patient.painScore}/10` : 'ไม่ได้ระบุ';
    const currStatusStr = PCP_LABELS.currentPainStatus[patient.currentPainStatus] || 'ไม่ได้ระบุ';
    const currScoreStr = (patient.currentPainStatus === 'improved' && patient.currentPainScore !== null && patient.currentPainScore !== undefined)
      ? ` (ขณะนี้ ${patient.currentPainScore}/10)`
      : '';
    severityLine = `ระดับปวดรุนแรงที่สุด: ${peakStr} | อาการปัจจุบัน: ${currStatusStr}${currScoreStr}`;
  }

  const epDurStr = PCP_LABELS.episodeDuration[patient.episodeDuration] || 'ไม่ได้ระบุ';

  const locs = (Array.isArray(patient.locs) ? patient.locs : []).map(v => PCP_LABELS.loc[v] || v);
  if (patient.locOtherText) locs.push(patient.locOtherText);
  const locStr = locs.length > 0 ? locs.join(', ') : 'ไม่ได้ระบุ';

  const charDict = isLte5y ? PCP_LABELS.charYoung : PCP_LABELS.charOlder;
  const charList = isLte5y ? (patient.charYoung || []) : (patient.charOlder || []);
  const chars = (Array.isArray(charList) ? charList : []).map(v => charDict[v] || v);
  const charStr = chars.length > 0 ? chars.join(', ') : 'ไม่ได้ระบุ';

  let radStr = '';
  if (isGt5y) {
    const rads = (Array.isArray(patient.radLocs) ? patient.radLocs : []).map(v => PCP_LABELS.radLoc[v] || v);
    if (patient.radOtherText) rads.push(patient.radOtherText);
    radStr = rads.length > 0 ? rads.join(', ') : 'ไม่ได้ระบุ';
  }

  const positives = [];
  const negatives = [];

  // 2.1 Cardiorespiratory
  const anyCardio = Boolean(
    patient.dyspnea || patient.wheezing || patient.cyanosis || patient.poorPerfusion ||
    patient.palpitation || patient.syncope || patient.diaphoresis || patient.coughSputum ||
    patient.hemoptysis || patient.orthopneaEdema ||
    (isLte5y && (patient.tiredFeed || patient.droolDysphagia)) ||
    (isGt5y && patient.hypervent) ||
    patient.pcpCardioNone
  );
  if (anyCardio) {
    if (patient.dyspnea) positives.push('หายใจเร็ว / หอบเหนื่อย / หน้าอกบุ๋ม');
    else negatives.push('ไม่มีหายใจหอบเหนื่อยหรือหน้าอกบุ๋ม');
    if (patient.wheezing) positives.push('หายใจมีเสียงวี๊ด');
    else negatives.push('ไม่มีหายใจเสียงวี๊ด');
    if (patient.cyanosis) positives.push('ปาก / เล็บ / ตัวเขียวคล้ำ');
    else negatives.push('ไม่มีปากหรือตัวเขียวคล้ำ');
    if (patient.poorPerfusion) positives.push('ผิวลายจ้ำๆ / ปลายมือเท้าเย็นซีด');
    else negatives.push('ไม่มีผิวลายจ้ำหรือปลายมือเท้าเย็นซีด');
    if (patient.palpitation) positives.push(isLte5y ? 'คลำอกรู้สึกหัวใจเต้นเร็วแรง' : 'ใจสั่น / หัวใจเต้นเร็วแรง');
    else negatives.push('ไม่มีอาการใจสั่น');
    if (patient.syncope) positives.push(isLte5y ? 'เป็นลมวูบ / ตัวอ่อน' : 'หน้ามืด / เป็นลมวูบ');
    else negatives.push('ไม่มีหน้ามืดหรือเป็นลมวูบ');
    if (patient.diaphoresis) positives.push('เหงื่อแตกท่วมตัว');
    else negatives.push('ไม่มีเหงื่อแตกท่วมตัว');
    if (patient.coughSputum) positives.push('ไอเรื้อรัง / ไอมีเสมหะ');
    if (patient.hemoptysis) positives.push('ไอเป็นเลือด');
    else negatives.push('ไม่มีไอเป็นเลือด');
    if (patient.orthopneaEdema) positives.push('ขาบวมตาบวม / หอบเวลานอนราบ');
    else negatives.push('ไม่มีขาบวมหรือหอบเวลานอนราบ');
    if (isLte5y) {
      if (patient.tiredFeed) positives.push('ดูดนมหรือกินได้นิดเดียวแล้วเหนื่อย / เหงื่อท่วมหัว');
      if (patient.droolDysphagia) positives.push('น้ำลายไหล / กลืนลำบาก / สงสัยติดคอ');
    }
    if (isGt5y && patient.hypervent) positives.push('หายใจไม่อิ่ม / มือจีบหรือชาปลายมือปลายเท้า');
  }

  // 2.2 Fever & Systemic
  const anyFeverSys = Boolean(
    patient.fever || patient.recentViral || patient.kawasakiSigns ||
    patient.vomiting || patient.abdPain || patient.calfSwelling ||
    patient.pcpFeverSysNone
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

    if (patient.recentViral) positives.push('เพิ่งหายจากไข้หวัด / ท้องเสีย ใน 1–2 สัปดาห์');
    if (patient.kawasakiSigns) positives.push('ตาแดง ปากแดง ลิ้นแดง ผื่นตามตัว (ไข้หลายวัน)');
    if (patient.vomiting) positives.push(isLte5y ? 'อาเจียน / ขย้อน' : 'คลื่นไส้ / อาเจียน');
    else negatives.push('ไม่มีคลื่นไส้อาเจียน');
    if (patient.abdPain) positives.push(`ปวดท้อง/ร้องกวนงอขา${patient.abdPainLocText ? ` (${patient.abdPainLocText})` : ''}`);
    else negatives.push('ไม่มีปวดท้อง');
    if (patient.calfSwelling) positives.push('ขาหรือน่องบวมแดงข้างเดียว');
    else negatives.push('ไม่มีขาหรือน่องบวมแดงข้างเดียว');
  }

  // 3.1 Cardiac, Trauma & Family Risks
  const anyRisk = Boolean(
    patient.riskChd || patient.riskHeartSurg || patient.riskKawasakiRheumatic ||
    patient.riskFamilyScd || patient.riskChestTrauma || patient.riskFbSwallow ||
    patient.riskCoughEmesis || (isGt5y && patient.riskTallCtd) || patient.pcpRiskNone
  );
  if (anyRisk) {
    if (patient.riskChd) positives.push(`มีโรคหัวใจพิการแต่กำเนิด/โรคเดิม${patient.chdText ? ` (${patient.chdText})` : ''}`);
    if (patient.riskHeartSurg) positives.push(`เคยผ่าตัด/สวนหัวใจ${patient.heartSurgText ? ` (${patient.heartSurgText})` : ''}`);
    if (patient.riskKawasakiRheumatic) {
      const kList = (Array.isArray(patient.kawasakiRheumTypes) ? patient.kawasakiRheumTypes : []).map(k => PCP_LABELS.kawasakiRheum[k] || k);
      if (patient.kawasakiRheumText) kList.push(patient.kawasakiRheumText);
      positives.push(`ประวัติโรคคาวาซากิ/ไข้รูมาติก${kList.length ? ` (${kList.join(', ')})` : ''}`);
    }
    if (isGt5y && patient.riskTallCtd) positives.push('รูปร่างสูงผอมผิดปกติ / โรคเนื้อเยื่อเกี่ยวพัน');
    if (patient.riskFamilyScd) positives.push(`ครอบครัวเสียชีวิตกะทันหัน (< 40 ปี)${patient.familyScdText ? ` (${patient.familyScdText})` : ''}`);
    if (patient.riskChestTrauma) positives.push(`มีประวัติกระแทกหน้าอก/ล้มกระแทก${patient.chestTraumaText ? ` (${patient.chestTraumaText})` : ''}`);
    if (patient.riskFbSwallow) positives.push(`สงสัยกลืนถ่านกระดุม/ของมีคม/ก้างติดคอ${patient.fbSwallowText ? ` (${patient.fbSwallowText})` : ''}`);
    if (patient.riskCoughEmesis) positives.push('เพิ่งไอหนักหรืออาเจียนรุนแรงมาก่อนเจ็บอก');
    if (
      patient.pcpRiskNone && !patient.riskChd && !patient.riskHeartSurg && !patient.riskKawasakiRheumatic &&
      !patient.riskFamilyScd && !patient.riskChestTrauma && !patient.riskFbSwallow && !patient.riskCoughEmesis &&
      !(isGt5y && patient.riskTallCtd)
    ) {
      negatives.push('ปฏิเสธโรคหัวใจเดิม ผ่าตัดหัวใจ โรคคาวาซากิ อุบัติเหตุกระแทกอก และครอบครัวเสียชีวิตกะทันหัน');
    }
  }

  // 3.2 Meds & Stimulants
  const anyMed = Boolean(
    patient.medBronchodilator || (isGt5y && (patient.medCaffeine || patient.riskStressSleep)) ||
    (isGte10y && (patient.medVaping || patient.medDietSupp)) || patient.pcpMedNone
  );
  if (anyMed) {
    if (patient.medBronchodilator) positives.push(`ใช้ยาขยายหลอดลม/แก้คัดจมูก/สมาธิสั้น${patient.bronchodilatorText ? ` (${patient.bronchodilatorText})` : ''}`);
    if (isGt5y && patient.medCaffeine) positives.push('ดื่มเครื่องดื่มชูกำลัง / กาแฟเข้มข้น');
    if (isGt5y && patient.riskStressSleep) positives.push('เครียด กังวล นอนน้อย');
    if (isGte10y && patient.medVaping) positives.push(`สูบบุหรี่ไฟฟ้า/บุหรี่/กัญชา/สารเสพติด${patient.vapingText ? ` (${patient.vapingText})` : ''}`);
    if (isGte10y && patient.medDietSupp) positives.push(`กินยาลดน้ำหนัก/อาหารเสริม${patient.dietSuppText ? ` (${patient.dietSuppText})` : ''}`);
    if (patient.pcpMedNone && !patient.medBronchodilator && !(isGt5y && (patient.medCaffeine || patient.riskStressSleep)) && !(isGte10y && (patient.medVaping || patient.medDietSupp))) {
      negatives.push('ปฏิเสธการใช้ยาขยายหลอดลม/คัดจมูก/สมาธิสั้น สารกระตุ้น และบุหรี่ไฟฟ้า');
    }
  }

  // 3.3 Female (female & >= 10y)
  const isFem = isPcpFemaleTitle(patient.gender === 'หญิง');
  let femaleLine = '';
  if (isFem && isGte10y) {
    const fBits = [];
    if (patient.femOcp) fBits.push('ใช้ยาคุมกำเนิด');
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

  const hospLabel = PCP_LABELS.hospStatus[patient.hospRecordStatus] || 'ไม่ได้ระบุ';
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
เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี (อายุ ${ageDisplay}, น้ำหนัก ${weightDisplay}) เป็นมา ${durationText}

[History of Present Illness (HPI)]
• ช่วงอายุประเมิน: ${stageLabel}
• ลักษณะเริ่มต้น: ${onsetStr} | ระลอกที่เจ็บนานที่สุด: ${epDurStr}
• ${severityLine}
• ตำแหน่งที่เจ็บ: ${locStr}
• ลักษณะและปัจจัยกระตุ้น: ${charStr}${isGt5y ? `\n• การเจ็บร้าว: ${radStr}` : ''}${(isFem && isGte10y) ? `\n• ประวัติสตรี (≥ 10 ปี): ${femaleLine}` : ''}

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

  const defaultNarrative = `ผู้ป่วยเด็ก [${patient.name || 'ไม่ระบุชื่อ'}] อายุ ${ageDisplay} น้ำหนัก ${weightDisplay} เพศ ${patient.gender || 'ไม่ระบุ'} (${stageLabel}) มารับการตรวจด้วยอาการเจ็บแน่นหน้าอกเป็นมา ${durationText} (${onsetStr}) ${severityLine} ระลอกนานที่สุด: ${epDurStr} ตำแหน่ง: ${locStr} ลักษณะ: ${charStr}${isGt5y ? ` ร้าวไป: ${radStr}` : ''}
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
      chief_complaint: 'pediatric_chestpain',
      triage_urgency_flag: rfs.length > 0,
      calculated_triage_level: patient.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4),
      red_flags_count: rfs.length
    },
    pediatric_chestpain_profile: {
      duration_value: patient.durationVal || null,
      duration_unit: patient.durationUnit || null,
      onset: patient.onset || null,
      behavioral_severity_lte5y: isLte5y ? (patient.behavSeverity || null) : null,
      peak_pain_score_gt5y: isGt5y ? (patient.painScore ?? null) : null,
      current_pain_status_gt5y: isGt5y ? (patient.currentPainStatus || null) : null,
      current_pain_score_gt5y: isGt5y ? (patient.currentPainScore ?? null) : null,
      longest_episode_duration: patient.episodeDuration || null,
      locations: patient.locs || [],
      characteristics: isLte5y ? (patient.charYoung || []) : (patient.charOlder || []),
      radiation: isGt5y ? (patient.radLocs || []) : []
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

// --- 3-Card Pediatric Chest Pain Form HTML (Uniform Typography + Zero Default Bias) ---
const PCP_CARD1_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
    <div class="bg-amber-100 text-amber-700 p-2 rounded-xl"><i data-lucide="heart" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">1. ระยะเวลา ความรุนแรง และลักษณะอาการเจ็บหน้าอก</h2>
      <p class="text-xs text-slate-500">จุดเริ่มต้น ระดับอาการ ระยะเวลาแต่ละระลอก ตำแหน่ง และลักษณะการปวด</p>
    </div>
  </div>

  <div id="pcpAgeStageBanner" class="mb-4 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 font-semibold flex items-center space-x-2">
    <i data-lucide="baby" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
    <span id="pcpAgeStageBadgeText">ชุดคำถาม: เด็กโต / วัยรุ่น (&gt; 5 – 15 ปี)</span>
  </div>

  <div class="space-y-5">
    <div>
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.1 เด็กเริ่มมีอาการเจ็บหรือแน่นหน้าอกมานานเท่าไรแล้ว? <span class="text-rose-500">*</span></label>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="col-span-1 sm:col-span-2">
          <input type="number" id="pcpDurationVal" min="1" max="1000" placeholder="เช่น 2" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal">
        </div>
        <div class="col-span-1">
          <select id="pcpDurationUnit" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-xs sm:text-sm">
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
      <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">1.2 ลักษณะการเริ่มต้นของอาการเจ็บครั้งนี้:</label>
      ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
        { kind: 'radio', name: 'pcpOnset', value: 'sudden_peak', onchange: 'handlePcpOnsetChange()', title: pcpWrap('เจ็บขึ้นมา', 'ทันทีทันใด') },
        { kind: 'radio', name: 'pcpOnset', value: 'gradual', onchange: 'handlePcpOnsetChange()', title: pcpWrap('ค่อยๆ เจ็บมากขึ้น') },
        { kind: 'radio', name: 'pcpOnset', value: 'intermittent', onchange: 'handlePcpOnsetChange()', title: pcpWrap('เจ็บเป็นๆ หายๆ') },
        { kind: 'radio', name: 'pcpOnset', value: 'chronic_days', onchange: 'handlePcpOnsetChange()', title: pcpWrap('เจ็บเรื้อรังหลายวัน') },
        { kind: 'radio', name: 'pcpOnset', value: 'unknown_unable', onchange: 'handlePcpOnsetChange()', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
      ])}
      <div id="pcpIntermittentSubWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5">
        <span class="block text-xs font-bold text-slate-700 mb-2">อาการในช่วงที่เว้นระยะพัก:</span>
        ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pcpIntermittentBaseline', value: 'pain_free', title: pcpWrap('ช่วงเว้นหายเจ็บสนิท'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'pcpIntermittentBaseline', value: 'tight_persistent', title: pcpWrap('ช่วงเว้นยัง', 'แน่นตื้อๆ อยู่'), compact: true, bgWhite: true },
          { kind: 'radio', name: 'pcpIntermittentBaseline', value: 'unknown_unable', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้'), compact: true, bgWhite: true }
        ])}
      </div>
    </div>

    <div class="space-y-4">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 ระดับความรุนแรงของอาการและระยะเวลาระลอกที่เจ็บนานที่สุด:</label>

      <!-- <= 5y Behavioral Assessment -->
      <div id="pcpBehavSeverityWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">ระดับอาการที่สังเกตเห็นขณะรุนแรงที่สุด:</span>
          ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'pcpBehavSeverity', value: 'mild_consolable', title: pcpWrap('ยังเล่นหรือ', 'ปลอบสงบได้'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pcpBehavSeverity', value: 'moderate_guarding', title: pcpWrap('ร้องไห้งอแง ชี้หรือ', 'กุมหน้าอก ปลอบยาก'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pcpBehavSeverity', value: 'severe_inconsolable', title: pcpWrap('ร้องกวนรุนแรงมาก', 'กระสับกระส่าย /', 'ซึมลง'), compact: true, bgWhite: true }
          ])}
        </div>
        <div class="pt-2 border-t border-slate-200">
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">อาการ ณ ปัจจุบันดีขึ้นหรือไม่:</span>
          ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
            { kind: 'radio', name: 'pcpBehavStatus', value: 'not_improved', title: pcpWrap('อาการยังไม่ดีขึ้น'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pcpBehavStatus', value: 'improved', title: pcpWrap('อาการดีขึ้น /', 'สงบลงแล้ว'), compact: true, bgWhite: true },
            { kind: 'radio', name: 'pcpBehavStatus', value: 'unsure', title: pcpWrap('ไม่แน่ใจ'), compact: true, bgWhite: true }
          ])}
        </div>
      </div>

      <!-- > 5 - 15y Peak / Current Pain Score -->
      <div id="pcpPainScoreWrap" class="space-y-3">
        ${renderPcpPainSlider('pcpPainScore', 'ระดับความเจ็บปวดในขณะที่รุนแรงที่สุด (0–10):', 'handlePcpPainScoreChange', 'setPcpPainScore', 'clearPcpPainScore')}
        <div>
          <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการเจ็บปวด ณ ปัจจุบัน ทุเลาลงหรือไม่?</span>
          ${renderPcpGrid('grid-cols-1 sm:grid-cols-2', [
            { kind: 'radio', name: 'pcpCurrentPainStatus', value: 'not_improved', onchange: "handlePcpCurrentPainStatusChange('not_improved')", title: pcpWrap('ยังไม่ทุเลา') },
            { kind: 'radio', name: 'pcpCurrentPainStatus', value: 'improved', onchange: "handlePcpCurrentPainStatusChange('improved')", title: pcpWrap('ทุเลาลงแล้ว', '(ปวดน้อยลง)') }
          ])}
        </div>
        <div id="pcp_current_pain_wrap" class="hidden">
          ${renderPcpPainSlider('pcpCurrentPainScore', 'ระดับความเจ็บปวดในขณะนี้ (0–10):', 'handlePcpCurrentPainScoreChange', 'setPcpCurrentPainScore', 'clearPcpCurrentPainScore')}
        </div>
      </div>

      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ระยะเวลาระลอกที่เจ็บปวดนานที่สุด:</span>
        ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
          { kind: 'radio', name: 'pcpEpisodeDuration', value: 'lt_1m', title: pcpWrap('ไม่กี่วินาที', '(< 1 นาที)') },
          { kind: 'radio', name: 'pcpEpisodeDuration', value: '1_to_5m', title: pcpWrap('1 – 5 นาที') },
          { kind: 'radio', name: 'pcpEpisodeDuration', value: '5_to_20m', title: pcpWrap('> 5 – 20 นาที') },
          { kind: 'radio', name: 'pcpEpisodeDuration', value: '20_to_60m', title: pcpWrap('> 20 – 60 นาที') },
          { kind: 'radio', name: 'pcpEpisodeDuration', value: 'gt_1h_continuous', title: pcpWrap('มากกว่า 1 ชม. /', 'ต่อเนื่องตลอด') },
          { kind: 'radio', name: 'pcpEpisodeDuration', value: 'unknown_unable', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>
    </div>

    <div class="space-y-4">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.4 ตำแหน่ง ลักษณะอาการ และอาการเจ็บร้าว (เลือกได้หลายข้อ):</label>
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ตำแหน่งที่เจ็บ:</span>
        ${renderPcpGrid('grid-cols-2 sm:grid-cols-3', [
          { name: 'pcpLoc', value: 'central', title: pcpWrap('กลางหน้าอก') },
          { name: 'pcpLoc', value: 'left_chest', title: pcpWrap('หน้าอกด้านซ้าย') },
          { name: 'pcpLoc', value: 'right_chest', title: pcpWrap('หน้าอกด้านขวา') },
          { name: 'pcpLoc', value: 'epigastrium', title: pcpWrap('ลิ้นปี่ /', 'อกส่วนล่าง') },
          { id: 'pcp_loc_other_chk', onchange: "handlePcpOtherChk('pcp_loc_other_chk','pcp_loc_other_wrap','pcp_loc_other_text')", title: pcpWrap('อื่นๆ (ระบุตำแหน่ง)') },
          { name: 'pcpLoc', value: 'unknown_unable', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
        <div id="pcp_loc_other_wrap" class="hidden mt-2">
          <input type="text" id="pcp_loc_other_text" placeholder="ระบุตำแหน่งที่เจ็บบนหน้าอก..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>

      <div id="pcpCharsYoungWrap" class="hidden">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการแสดงที่ผู้ปกครองสังเกตเห็น:</span>
        ${renderPcpGrid('grid-cols-1 sm:grid-cols-2', [
          { name: 'pcpCharYoung', value: 'pointing_holding_chest', title: pcpWrap('เด็กชี้หรือ', 'เอามือกุมหน้าอก') },
          { name: 'pcpCharYoung', value: 'pain_with_cough_breath', title: pcpWrap('ร้องเจ็บมากขึ้น', 'เวลาไอ / หายใจแรง') },
          { name: 'pcpCharYoung', value: 'pain_with_touch_lift', title: pcpWrap('ร้องเจ็บเวลาอุ้ม /', 'กดหน้าอก / ขยับตัว') },
          { name: 'pcpCharYoung', value: 'unknown_unable', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>

      <div id="pcpCharsOlderWrap">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">ลักษณะความเจ็บและปัจจัยกระตุ้น:</span>
        ${renderPcpGrid('grid-cols-1 sm:grid-cols-2', [
          { name: 'pcpCharOlder', value: 'crushing_heavy', title: pcpWrap('แน่นอึดอัด / เหมือน', 'มีของหนักทับ') },
          { name: 'pcpCharOlder', value: 'sharp_point_tender', title: pcpWrap('เจ็บแปล๊บๆ เป็นจุด', '/ กดเจ็บตรงจุด') },
          { name: 'pcpCharOlder', value: 'pleuritic_cough', title: pcpWrap('เจ็บมากขึ้นเวลา', 'หายใจเข้าลึกๆ / ไอ') },
          { name: 'pcpCharOlder', value: 'positional_supine_lean', title: pcpWrap('เจ็บมากขึ้นเวลานอน', 'ดีขึ้นเวลาโน้มตัว') },
          { name: 'pcpCharOlder', value: 'msk_movement_arm', title: pcpWrap('เจ็บเวลาขยับตัว /', 'บิดตัว / ยกแขน') },
          { name: 'pcpCharOlder', value: 'heartburn_meal', title: pcpWrap('แสบร้อนกลางอก /', 'หลังมื้ออาหาร') },
          { name: 'pcpCharOlder', value: 'exertional_play', title: pcpWrap('เจ็บมากขึ้นขณะ', 'ออกกำลังกาย /', 'วิ่งเล่น') },
          { name: 'pcpCharOlder', value: 'unknown_unable', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
      </div>

      <div id="pcpRadiationSection">
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">อาการเจ็บร้าวไปตำแหน่งอื่น:</span>
        ${renderPcpGrid('grid-cols-2 sm:grid-cols-3', [
          { name: 'pcpRadLoc', value: 'arm_shoulder', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ร้าวไปแขน / ไหล่') },
          { name: 'pcpRadLoc', value: 'neck_jaw', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ร้าวขึ้นคอ / กราม') },
          { name: 'pcpRadLoc', value: 'back', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ร้าวไปหลัง') },
          { name: 'pcpRadLoc', value: 'abdomen', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ร้าวลงท้อง') },
          { id: 'pcp_rad_other_chk', onchange: "handlePcpOtherChk('pcp_rad_other_chk','pcp_rad_other_wrap','pcp_rad_other_text')", title: pcpWrap('อื่นๆ (ระบุตำแหน่ง)') },
          { name: 'pcpRadLoc', value: 'none', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ไม่ร้าวไปที่อื่น') },
          { name: 'pcpRadLoc', value: 'unknown_unable', onchange: 'handlePcpRadLocChange(this)', title: pcpWrap('ไม่ทราบ /', 'เด็กไม่สามารถบอกได้') }
        ])}
        <div id="pcp_rad_other_wrap" class="hidden mt-2">
          <input type="text" id="pcp_rad_other_text" placeholder="ระบุตำแหน่งที่เจ็บร้าวเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>
</div>`;

const PCP_CARD2_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
  <div class="flex items-center space-x-3 mb-2 pb-3 border-b border-slate-100">
    <div class="bg-blue-100 text-blue-700 p-2 rounded-xl"><i data-lucide="check-square" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">2. อาการร่วมที่พบร่วมกับอาการเจ็บหน้าอก</h2>
      <p class="text-xs text-slate-500">เลือกอาการที่ตรงกับผู้ป่วยในแต่ละหมวด หรือกด "ไม่มีอาการในหมวดนี้"</p>
    </div>
  </div>

  <!-- 2.1 ระบบหัวใจและการหายใจ -->
  <div class="py-4 border-b border-slate-100">
    ${renderPcpSysHeader('activity', 'text-rose-600', '2.1 ระบบหัวใจและการหายใจ', 'pcp_sx_cardio_none', "handlePcpGroupNone('pcp_sx_cardio_none',['pcp_sx_dyspnea','pcp_sx_wheezing','pcp_sx_cyanosis','pcp_sx_poor_perfusion','pcp_sx_palpitation','pcp_sx_syncope','pcp_sx_diaphoresis','pcp_sx_cough_sputum','pcp_sx_hemoptysis','pcp_sx_orthopnea_edema','pcp_sx_tired_feed','pcp_sx_drool_dysphagia','pcp_sx_hypervent'])")}
    ${renderPcpGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pcp_sx_dyspnea', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_dyspnea')", title: pcpWrap('หายใจเร็ว / หอบ /', 'หน้าอกบุ๋ม') },
      { id: 'pcp_sx_wheezing', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_wheezing')", title: pcpWrap('หายใจมีเสียงวี๊ด') },
      { id: 'pcp_sx_cyanosis', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_cyanosis')", title: pcpWrap('ปาก / เล็บ /', 'ตัวเขียวคล้ำ') },
      { id: 'pcp_sx_poor_perfusion', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_poor_perfusion')", title: pcpWrap('ผิวลายจ้ำๆ /', 'ปลายมือเท้าเย็นซีด') },
      { id: 'pcp_sx_palpitation', labelSpanId: 'pcpSxPalpText', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_palpitation')", title: pcpWrap('ใจสั่น / หัวใจ', 'เต้นเร็วแรง') },
      { id: 'pcp_sx_syncope', labelSpanId: 'pcpSxSyncText', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_syncope')", title: pcpWrap('หน้ามืด / เป็นลมวูบ') },
      { id: 'pcp_sx_diaphoresis', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_diaphoresis')", title: pcpWrap('เหงื่อแตกท่วมตัว') },
      { id: 'pcp_sx_cough_sputum', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_cough_sputum')", title: pcpWrap('ไอเรื้อรัง /', 'ไอมีเสมหะ') },
      { id: 'pcp_sx_hemoptysis', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_hemoptysis')", title: pcpWrap('ไอเป็นเลือด') },
      { id: 'pcp_sx_orthopnea_edema', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_orthopnea_edema')", title: pcpWrap('ขาบวมตาบวม /', 'หอบเวลานอนราบ') },
      { wrapId: 'pcp_card_tired_feed', id: 'pcp_sx_tired_feed', hidden: true, onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_tired_feed')", title: pcpWrap('ดูดนมหรือกินได้', 'นิดเดียวแล้วเหนื่อย', '/ เหงื่อท่วมหัว') },
      { wrapId: 'pcp_card_drool', id: 'pcp_sx_drool_dysphagia', hidden: true, onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_drool_dysphagia')", title: pcpWrap('น้ำลายไหล /', 'กลืนลำบาก /', 'สงสัยติดคอ') },
      { wrapId: 'pcp_card_hypervent', id: 'pcp_sx_hypervent', onchange: "handlePcpItemToggle('pcp_sx_cardio_none','pcp_sx_hypervent')", title: pcpWrap('หายใจไม่อิ่ม /', 'มือจีบหรือชา', 'ปลายมือปลายเท้า') }
    ])}
  </div>

  <!-- 2.2 ไข้ การติดเชื้อ และอาการระบบอื่น -->
  <div class="pt-4">
    ${renderPcpSysHeader('thermometer', 'text-amber-600', '2.2 อาการไข้ การติดเชื้อ และอาการระบบอื่น', 'pcp_sx_feversys_none', "handlePcpGroupNone('pcp_sx_feversys_none',['pcp_sx_fever','pcp_sx_recent_viral','pcp_sx_kawasaki_signs','pcp_sx_vomiting','pcp_sx_abdpain','pcp_sx_calf_swelling'],[{wrap:'pcpFeverBranch',clearInputs:['pcpFeverTemp','pcpFeverDays','pcp_antipyretic_text'],clearChecks:['pcpFeverTempNotMeasured','pcp_fever_care_none','pcp_fever_sponging','pcp_fever_antipyretic']},{wrap:'pcpAntipyreticWrap'},{wrap:'pcpAbdPainLocWrap',clearInputs:['pcp_abdpain_loc_text']}])")}
    ${renderPcpGrid('grid-cols-2 sm:grid-cols-4', [
      { id: 'pcp_sx_fever', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_fever','pcpFeverBranch',{inputs:['pcpFeverTemp','pcpFeverDays','pcp_antipyretic_text'],checks:['pcpFeverTempNotMeasured','pcp_fever_care_none','pcp_fever_sponging','pcp_fever_antipyretic'],wraps:['pcpAntipyreticWrap']})", title: pcpWrap('มีไข้ / ตัวร้อน') },
      { id: 'pcp_sx_recent_viral', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_recent_viral')", title: pcpWrap('เพิ่งหายจากไข้หวัด', '/ ท้องเสีย', '1–2 สัปดาห์') },
      { id: 'pcp_sx_kawasaki_signs', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_kawasaki_signs')", title: pcpWrap('ตาแดง ปากแดง', 'ลิ้นแดง ผื่นตามตัว') },
      { id: 'pcp_sx_vomiting', labelSpanId: 'pcpSxVomitText', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_vomiting')", title: pcpWrap('คลื่นไส้ / อาเจียน') },
      { id: 'pcp_sx_abdpain', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_abdpain','pcpAbdPainLocWrap',{inputs:['pcp_abdpain_loc_text']})", title: pcpWrap('ปวดท้อง /', 'ร้องกวนงอขา') },
      { id: 'pcp_sx_calf_swelling', onchange: "handlePcpItemToggle('pcp_sx_feversys_none','pcp_sx_calf_swelling')", title: pcpWrap('ขาหรือน่องบวมแดง', 'ข้างเดียว') }
    ])}

    <div id="pcpAbdPainLocWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-2.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุตำแหน่งที่ปวดท้อง (ถ้าทราบ):</label>
      <input type="text" id="pcp_abdpain_loc_text" placeholder="เช่น ลิ้นปี่ รอบสะดือ ท้องน้อย..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>

    <div id="pcpFeverBranch" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2.5 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">อุณหภูมิสูงสุดที่วัดได้ (°C):</span>
          <input type="number" id="pcpFeverTemp" step="0.1" min="35" max="43" placeholder="เช่น 38.5" oninput="if(this.value.trim()){var c=document.getElementById('pcpFeverTempNotMeasured');if(c)c.checked=false;}" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
        <div>
          ${renderPcpOpt({ id: 'pcpFeverTempNotMeasured', onchange: 'handlePcpTempNotMeasured()', title: pcpWrap('ไม่ได้วัดปรอท'), compact: true, bgWhite: true })}
        </div>
        <div>
          <span class="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">มีไข้มากี่วันแล้ว (วัน):</span>
          <input type="number" id="pcpFeverDays" min="1" max="60" placeholder="เช่น 3" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 font-semibold">
        </div>
      </div>
      <div class="pt-2 border-t border-slate-200">
        ${renderPcpSysHeader('pill', 'text-sky-600', 'การดูแลลดไข้ก่อนมาโรงพยาบาล', 'pcp_fever_care_none', "handlePcpGroupNone('pcp_fever_care_none',['pcp_fever_sponging','pcp_fever_antipyretic'],[{wrap:'pcpAntipyreticWrap',clearInputs:['pcp_antipyretic_text']}])", pcpWrap('ยังไม่ได้เช็ดตัว', 'หรือให้ยาลดไข้'))}
        ${renderPcpGrid('grid-cols-1 sm:grid-cols-2', [
          { id: 'pcp_fever_sponging', onchange: "handlePcpItemToggle('pcp_fever_care_none','pcp_fever_sponging')", title: pcpWrap('เช็ดตัวลดไข้'), compact: true, bgWhite: true },
          { id: 'pcp_fever_antipyretic', onchange: "handlePcpItemToggle('pcp_fever_care_none','pcp_fever_antipyretic','pcpAntipyreticWrap',{inputs:['pcp_antipyretic_text']})", title: pcpWrap('ให้ยาลดไข้แล้ว'), compact: true, bgWhite: true }
        ])}
        <div id="pcpAntipyreticWrap" class="hidden mt-2">
          <input type="text" id="pcp_antipyretic_text" placeholder="ระบุชื่อยาลดไข้และเวลาที่ให้ เช่น พาราเซตามอล เวลา 07:30 น." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
        </div>
      </div>
    </div>
  </div>
</div>`;

const PCP_CARD3_HTML = `
<div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
  <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
    <div class="bg-indigo-100 text-indigo-700 p-2 rounded-xl"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
    <div>
      <h2 class="text-base font-bold text-slate-900">3. ประวัติเสี่ยง ยา/สารกระตุ้น ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
      <p class="text-xs text-slate-500">ประวัติเฉพาะทางด้านหัวใจ อุบัติเหตุ สารกระตุ้น และรายละเอียดเพิ่มเติม</p>
    </div>
  </div>

  <!-- 3.1 ประวัติเฉพาะทางด้านหัวใจ อุบัติเหตุ และครอบครัวที่เกี่ยวข้อง -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPcpSysHeader('heart-pulse', 'text-indigo-600', '3.1 ประวัติเฉพาะทางด้านหัวใจ อุบัติเหตุ และครอบครัวที่เกี่ยวข้อง', 'pcp_sx_risk_none', "handlePcpGroupNone('pcp_sx_risk_none',['pcp_risk_chd','pcp_risk_heart_surg','pcp_risk_kawasaki_rheumatic','pcp_risk_tall_ctd','pcp_risk_family_scd','pcp_risk_chest_trauma','pcp_risk_fb_swallow','pcp_risk_cough_emesis'],[{wrap:'pcpChdWrap',clearInputs:['pcp_chd_text']},{wrap:'pcpHeartSurgWrap',clearInputs:['pcp_heart_surg_text']},{wrap:'pcpKawasakiRheumWrap',clearNames:['pcpKawasakiRheumType'],clearInputs:['pcp_kawasaki_rheum_text']},{wrap:'pcpFamilyScdWrap',clearInputs:['pcp_family_scd_text']},{wrap:'pcpChestTraumaWrap',clearInputs:['pcp_chest_trauma_text']},{wrap:'pcpFbSwallowWrap',clearInputs:['pcp_fb_swallow_text']}])", pcpWrap('ไม่มีประวัติเสี่ยง', 'เหล่านี้'))}
    ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pcp_risk_chd', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_chd','pcpChdWrap',{inputs:['pcp_chd_text']})", title: pcpWrap('มีโรคหัวใจพิการ', 'แต่กำเนิด / โรคเดิม') },
      { id: 'pcp_risk_heart_surg', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_heart_surg','pcpHeartSurgWrap',{inputs:['pcp_heart_surg_text']})", title: pcpWrap('เคยผ่าตัดหัวใจ', 'หรือสวนหัวใจ') },
      { id: 'pcp_risk_kawasaki_rheumatic', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_kawasaki_rheumatic','pcpKawasakiRheumWrap',{names:['pcpKawasakiRheumType'],inputs:['pcp_kawasaki_rheum_text']})", title: pcpWrap('เคยเป็นโรคคาวาซากิ', '/ ไข้รูมาติก') },
      { wrapId: 'pcp_card_tall_ctd', id: 'pcp_risk_tall_ctd', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_tall_ctd')", title: pcpWrap('รูปร่างสูงผอม', 'ผิดปกติ / โรค', 'เนื้อเยื่อเกี่ยวพัน') },
      { id: 'pcp_risk_family_scd', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_family_scd','pcpFamilyScdWrap',{inputs:['pcp_family_scd_text']})", title: pcpWrap('ครอบครัวเสียชีวิต', 'กะทันหัน (< 40 ปี)') },
      { id: 'pcp_risk_chest_trauma', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_chest_trauma','pcpChestTraumaWrap',{inputs:['pcp_chest_trauma_text']})", title: pcpWrap('ประวัติกระแทกหน้าอก', '/ ล้มกระแทก / ปะทะ') },
      { id: 'pcp_risk_fb_swallow', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_fb_swallow','pcpFbSwallowWrap',{inputs:['pcp_fb_swallow_text']})", title: pcpWrap('สงสัยกลืนถ่านกระดุม', '/ ของมีคม / ก้าง') },
      { id: 'pcp_risk_cough_emesis', onchange: "handlePcpItemToggle('pcp_sx_risk_none','pcp_risk_cough_emesis')", title: pcpWrap('เพิ่งไอหนักหรือ', 'อาเจียนรุนแรงมาก่อน') }
    ])}

    <div id="pcpChdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุโรคหัวใจเดิมหรือภาวะที่เคยตรวจพบ:</label>
      <input type="text" id="pcp_chd_text" placeholder="เช่น ผนังกั้นหัวใจรั่ว ลิ้นหัวใจตีบ กล้ามเนื้อหัวใจหนา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpHeartSurgWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุประวัติการผ่าตัดหรือสวนหัวใจ (และปี พ.ศ.):</label>
      <input type="text" id="pcp_heart_surg_text" placeholder="เช่น ผ่าตัดปิดรูรั่วหัวใจเมื่อ 3 ปีก่อน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpKawasakiRheumWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <span class="block text-xs font-bold text-slate-700">ระบุชนิดของโรคที่เคยเป็น:</span>
      ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
        { name: 'pcpKawasakiRheumType', value: 'kawasaki', title: pcpWrap('โรคคาวาซากิ'), compact: true, bgWhite: true },
        { name: 'pcpKawasakiRheumType', value: 'rheumatic', title: pcpWrap('ไข้รูมาติก'), compact: true, bgWhite: true },
        { name: 'pcpKawasakiRheumType', value: 'unsure', title: pcpWrap('ไม่แน่ใจ'), compact: true, bgWhite: true }
      ])}
      <input type="text" id="pcp_kawasaki_rheum_text" placeholder="ระบุรายละเอียดเพิ่มเติม เช่น อายุที่เป็น หรือยังต้องกินยาละลายลิ่มเลือด..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpFamilyScdWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุความสัมพันธ์และอายุของญาติที่เสียชีวิตกะทันหัน:</label>
      <input type="text" id="pcp_family_scd_text" placeholder="เช่น พี่ชายเสียชีวิตกะทันหันอายุ 24 ปี..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpChestTraumaWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุเหตุการณ์และเวลาที่กระแทกหน้าอก:</label>
      <input type="text" id="pcp_chest_trauma_text" placeholder="เช่น ถูกบอลอัดหน้าอกขณะเล่นกีฬาเมื่อ 1 ชม. ก่อน..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpFbSwallowWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุสิ่งของที่สงสัยว่ากลืนและเวลาที่เกิดเหตุ:</label>
      <input type="text" id="pcp_fb_swallow_text" placeholder="เช่น สงสัยกลืนถ่านกระดุม เหรียญ หรือก้างปลา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.2 ยา สารกระตุ้น และปัจจัยเฉพาะวัย -->
  <div class="pb-4 border-b border-slate-100 space-y-3">
    ${renderPcpSysHeader('pill', 'text-sky-600', '3.2 ยา สารกระตุ้น และปัจจัยเฉพาะวัย', 'pcp_sx_med_none', "handlePcpGroupNone('pcp_sx_med_none',['pcp_med_bronchodilator','pcp_med_caffeine','pcp_risk_stress_sleep','pcp_med_vaping_substances','pcp_med_diet_supp'],[{wrap:'pcpBronchodilatorWrap',clearInputs:['pcp_bronchodilator_text']},{wrap:'pcpVapingWrap',clearInputs:['pcp_vaping_text']},{wrap:'pcpDietSuppWrap',clearInputs:['pcp_diet_supp_text']}])", pcpWrap('ไม่มีประวัติใช้ยา', 'หรือสารเหล่านี้'))}
    ${renderPcpGrid('grid-cols-1 sm:grid-cols-3', [
      { id: 'pcp_med_bronchodilator', onchange: "handlePcpItemToggle('pcp_sx_med_none','pcp_med_bronchodilator','pcpBronchodilatorWrap',{inputs:['pcp_bronchodilator_text']})", title: pcpWrap('พ่นยาขยายหลอดลม', '/ ยาแก้คัดจมูก /', 'ยาสมาธิสั้น') },
      { wrapId: 'pcp_card_caffeine', id: 'pcp_med_caffeine', onchange: "handlePcpItemToggle('pcp_sx_med_none','pcp_med_caffeine')", title: pcpWrap('เครื่องดื่มชูกำลัง', '/ กาแฟเข้มข้น') },
      { wrapId: 'pcp_card_stress_sleep', id: 'pcp_risk_stress_sleep', onchange: "handlePcpItemToggle('pcp_sx_med_none','pcp_risk_stress_sleep')", title: pcpWrap('เครียด กังวล นอนน้อย') },
      { wrapId: 'pcp_card_vaping', id: 'pcp_med_vaping_substances', onchange: "handlePcpItemToggle('pcp_sx_med_none','pcp_med_vaping_substances','pcpVapingWrap',{inputs:['pcp_vaping_text']})", title: pcpWrap('สูบบุหรี่ไฟฟ้า /', 'บุหรี่ / กัญชา /', 'สารเสพติด') },
      { wrapId: 'pcp_card_diet_supp', id: 'pcp_med_diet_supp', onchange: "handlePcpItemToggle('pcp_sx_med_none','pcp_med_diet_supp','pcpDietSuppWrap',{inputs:['pcp_diet_supp_text']})", title: pcpWrap('กินยาลดน้ำหนัก /', 'อาหารเสริม') }
    ])}
    <div id="pcpBronchodilatorWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาพ่นหรือยาที่เพิ่งได้รับ:</label>
      <input type="text" id="pcp_bronchodilator_text" placeholder="เช่น ยาพ่นขยายหลอดลม ยาลดน้ำมูก ยาสมาธิสั้น..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpVapingWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชนิดและระยะเวลาที่สูบหรือใช้สาร:</label>
      <input type="text" id="pcp_vaping_text" placeholder="เช่น บุหรี่ไฟฟ้า น้ำกระท่อม กัญชา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
    <div id="pcpDietSuppWrap" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <label class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">ระบุชื่อยาลดน้ำหนักหรืออาหารเสริม:</label>
      <input type="text" id="pcp_diet_supp_text" placeholder="ระบุชื่อผลิตภัณฑ์หรือยา..." class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800">
    </div>
  </div>

  <!-- 3.3 ประวัติสตรี (เฉพาะเพศหญิง >= 10 ปี — C-AP13) -->
  <div id="pcpFemaleSection" class="hidden pb-4 border-b border-slate-100 space-y-3">
    <div class="flex items-center space-x-2">
      <i data-lucide="calendar" class="w-4 h-4 text-pink-600 flex-shrink-0"></i>
      <h3 class="text-xs sm:text-sm font-bold text-slate-800">3.3 ประวัติสตรี (เฉพาะเพศหญิงอายุ ≥ 10 ปี)</h3>
    </div>
    ${renderPcpGrid('grid-cols-1 sm:grid-cols-2', [
      { id: 'pcp_fem_ocp', title: pcpWrap('ใช้ยาคุมกำเนิด') },
      { id: 'pcp_fem_pregnant', title: pcpWrap('ประจำเดือนขาด /', 'สงสัยตั้งครรภ์') }
    ])}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <span class="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">วันที่ประจำเดือนมาครั้งสุดท้าย (LMP):</span>
        <input type="text" id="pcpLmpDate" data-universal-date="true" placeholder="dd/mm/yyyy" oninput="if(this.value.trim()){var c=document.getElementById('pcpLmpUnknown');if(c)c.checked=false;}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-semibold text-xs sm:text-sm">
      </div>
      <div>
        ${renderPcpOpt({ id: 'pcpLmpUnknown', onchange: 'handlePcpLmpUnknown()', title: pcpWrap('จำไม่ได้ / ยังไม่มี', 'ประจำเดือน'), compact: true, bgWhite: true })}
      </div>
    </div>
  </div>

  <!-- 3.4 อาการเพิ่มเติม -->
  <div>
    <label class="block text-xs sm:text-sm font-bold text-slate-800 mb-2">3.4 อาการอื่นๆ ที่ผู้ปกครองหรือผู้ป่วยต้องการแจ้งเพิ่มเติม:</label>
    <textarea id="pcp_other_free" rows="2" placeholder="ระบุอาการผิดปกติอื่นๆ หรือรายละเอียดเพิ่มเติม..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"></textarea>
  </div>
</div>`;

const PCP_FORM_HTML = `
<div id="pediatricChestpainQuestionnaireSection" class="space-y-6 hidden">
  <div data-cc-top-banner="pediatric_chestpain">
    <div class="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
      <i data-lucide="info" class="w-5 h-5 text-medical-600 mt-0.5 flex-shrink-0"></i>
      <div class="space-y-1">
        <p class="font-bold text-slate-900">คำแนะนำการดูแลเด็กระหว่างรอตรวจ:</p>
        <p>1. <strong>ให้เด็กนั่งพักหรือนอนราบในท่าที่สบาย หลีกเลี่ยงการวิ่งเล่น เดินมาก หรือออกแรงระหว่างรอตรวจ</strong></p>
        <p>2. <strong>อาการที่ต้องรีบแจ้งพยาบาลทันที:</strong> เจ็บแน่นหน้าอกรุนแรงหรือร้าวไปแขน/กราม, หายใจหอบเหนื่อยมาก, ปากหรือตัวเขียวคล้ำ, หน้ามืดหรือจะเป็นลม, ผิวลายจ้ำๆ ปลายมือเท้าเย็นซีด, หรือน้ำลายไหลสงสัยกลืนถ่านกระดุม/ของมีคม</p>
      </div>
    </div>
  </div>
  ${PCP_CARD1_HTML}
  ${PCP_CARD2_HTML}
  ${PCP_CARD3_HTML}
</div>`;

// --- Module Registration ---
registerCcModule({
  id: 'pediatric_chestpain',
  recordCc: 'pediatric_chestpain',
  titleTh: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
  titleEn: 'Pediatric Chest Pain (< 15 yrs)',
  icon: 'heart',
  sectionDomId: 'pediatricChestpainQuestionnaireSection',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  doctorCcBadgeHtml: '<i data-lucide="heart" class="w-3.5 h-3.5 mr-1 text-rose-600"></i> CC: เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
  dateFields: ['pcpLmpDate'],
  branchIds: [
    'pcpIntermittentSubWrap', 'pcpBehavSeverityWrap', 'pcpPainScoreWrap', 'pcp_current_pain_wrap',
    'pcp_loc_other_wrap', 'pcpCharsYoungWrap', 'pcpCharsOlderWrap', 'pcpRadiationSection',
    'pcp_rad_other_wrap', 'pcpAbdPainLocWrap', 'pcpFeverBranch', 'pcpAntipyreticWrap',
    'pcpChdWrap', 'pcpHeartSurgWrap', 'pcpKawasakiRheumWrap', 'pcpFamilyScdWrap',
    'pcpChestTraumaWrap', 'pcpFbSwallowWrap', 'pcpBronchodilatorWrap',
    'pcpVapingWrap', 'pcpDietSuppWrap', 'pcpFemaleSection'
  ],
  inputIdsToClear: [
    'pcpDurationVal', 'pcp_loc_other_text', 'pcp_rad_other_text', 'pcp_abdpain_loc_text',
    'pcpFeverTemp', 'pcpFeverDays', 'pcp_antipyretic_text', 'pcp_chd_text',
    'pcp_heart_surg_text', 'pcp_kawasaki_rheum_text', 'pcp_family_scd_text',
    'pcp_chest_trauma_text', 'pcp_fb_swallow_text', 'pcp_bronchodilator_text',
    'pcp_vaping_text', 'pcp_diet_supp_text', 'pcpLmpDate', 'pcp_other_free'
  ],
  formHtml: PCP_FORM_HTML,

  algorithm: {
    id: 'pediatric_chestpain',
    schemaCode: 'pediatric_chestpain',
    titleTh: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
    titleEn: 'Pediatric Chest Pain (< 15 yrs)',
    triageLevelRules: [
      { level: 1, criteria: 'Cyanosis/poor perfusion/syncope/diaphoresis/severe dyspnea, severe inconsolable <=5y behavior, exertional or high-severity crushing ischemic chest pain, button battery/esophageal FB' },
      { level: 2, criteria: 'Myocarditis/pericarditis/Kawasaki signs, spontaneous pneumothorax/PE/hemoptysis, chest trauma with warnings, CHD/family SCD < 40y, vaping/stimulant toxicity' },
      { level: 4, criteria: 'Localized sharp point-tender chest pain < 1 min with normal cardiorespiratory exam, no exertional trigger, zero red flags' }
    ]
  },

  onPediatricAgeChange(ageRes) {
    if (!ageRes || ageRes.status !== 'valid') return;
    applyPcpAgeAdaptiveUi(ageRes.ageMonths);
  },

  onTitleChange(arg) {
    syncPcpFemaleSection(isPcpFemaleTitle(arg), getCurrentPcpAgeMonths());
  },

  onSelectForm() {
    applyPcpAgeAdaptiveUi(getCurrentPcpAgeMonths());
  },

  onActivate(patient) {
    const m = patient ? pcpConvertAgeToMonths(patient.age, patient.ageUnit || 'years') : null;
    const effM = m !== null ? m : getCurrentPcpAgeMonths();
    applyPcpAgeAdaptiveUi(effM);
    if (patient) syncPcpFemaleSection(isPcpFemaleTitle(patient.gender === 'หญิง'), effM);
  },

  resetForm() {
    ['pcpOnset', 'pcpIntermittentBaseline', 'pcpBehavSeverity', 'pcpBehavStatus', 'pcpCurrentPainStatus', 'pcpEpisodeDuration'].forEach(n => setPcpRadioVal(n, ''));
    ['pcpLoc', 'pcpCharYoung', 'pcpCharOlder', 'pcpRadLoc', 'pcpKawasakiRheumType'].forEach(n => setPcpCheckboxGroup(n, []));
    [
      'pcp_loc_other_chk', 'pcp_rad_other_chk', 'pcp_sx_cardio_none', 'pcp_sx_dyspnea',
      'pcp_sx_wheezing', 'pcp_sx_cyanosis', 'pcp_sx_poor_perfusion', 'pcp_sx_palpitation',
      'pcp_sx_syncope', 'pcp_sx_diaphoresis', 'pcp_sx_cough_sputum', 'pcp_sx_hemoptysis',
      'pcp_sx_orthopnea_edema', 'pcp_sx_tired_feed', 'pcp_sx_drool_dysphagia', 'pcp_sx_hypervent',
      'pcp_sx_feversys_none', 'pcp_sx_fever', 'pcpFeverTempNotMeasured', 'pcp_fever_care_none',
      'pcp_fever_sponging', 'pcp_fever_antipyretic', 'pcp_sx_recent_viral', 'pcp_sx_kawasaki_signs',
      'pcp_sx_vomiting', 'pcp_sx_abdpain', 'pcp_sx_calf_swelling',
      'pcp_sx_risk_none', 'pcp_risk_chd', 'pcp_risk_heart_surg', 'pcp_risk_kawasaki_rheumatic',
      'pcp_risk_tall_ctd', 'pcp_risk_family_scd', 'pcp_risk_chest_trauma', 'pcp_risk_fb_swallow',
      'pcp_risk_cough_emesis', 'pcp_sx_med_none', 'pcp_med_bronchodilator', 'pcp_med_caffeine',
      'pcp_risk_stress_sleep', 'pcp_med_vaping_substances', 'pcp_med_diet_supp',
      'pcp_fem_ocp', 'pcp_fem_pregnant', 'pcpLmpUnknown'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    clearPcpPainScore();
    clearPcpCurrentPainScore();
    this.branchIds.forEach(bId => togglePcpBranch(bId, false));
    this.inputIdsToClear.forEach(iId => {
      const inp = document.getElementById(iId);
      if (inp) inp.value = '';
    });
    const durUnit = document.getElementById('pcpDurationUnit');
    if (durUnit) durUnit.value = 'hours';
    applyPcpAgeAdaptiveUi(null);
    syncPcpFemaleSection(false, null);
  },

  collectIntake(ctx) {
    ctx = ctx || {};
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (document.getElementById('patientAgeInput')?.value?.trim() || 'ไม่ระบุ');
    const ageUnit = ctx.patientAgeUnit || (document.getElementById('patientAgeUnitSelect')?.value || 'years');
    const ageMonths = pcpConvertAgeToMonths(ageVal, ageUnit);
    const { isLte5y, isGt5y, isGte10y } = getPcpAgeFlags(ageMonths);

    const chk = id => Boolean(document.getElementById(id)?.checked);
    const val = id => String(document.getElementById(id)?.value ?? '').trim();
    const posInt = id => {
      const n = parseInt(val(id), 10);
      return (!isNaN(n) && n > 0) ? n : null;
    };

    const rawDur = parseFloat(val('pcpDurationVal'));
    const durationVal = (!isNaN(rawDur) && rawDur > 0) ? rawDur : null;
    const durationUnit = document.getElementById('pcpDurationUnit')?.value || 'hours';

    const onset = getPcpRadioVal('pcpOnset') || '';
    const currentPainStatus = isGt5y ? (getPcpRadioVal('pcpCurrentPainStatus') || '') : '';
    const painScore = (isGt5y && pcpPainScoreTouched) ? parseInt(document.getElementById('pcpPainScore')?.value ?? '0', 10) : null;
    const currentPainScore = (isGt5y && currentPainStatus === 'improved' && pcpCurrentPainScoreTouched) ? parseInt(document.getElementById('pcpCurrentPainScore')?.value ?? '0', 10) : null;

    const fever = chk('pcp_sx_fever');
    const feverTempNotMeasured = fever && chk('pcpFeverTempNotMeasured');
    const feverAntipyretic = fever && chk('pcp_fever_antipyretic');
    const abdPain = chk('pcp_sx_abdpain');

    const riskChd = chk('pcp_risk_chd');
    const riskHeartSurg = chk('pcp_risk_heart_surg');
    const riskKawasakiRheumatic = chk('pcp_risk_kawasaki_rheumatic');
    const riskFamilyScd = chk('pcp_risk_family_scd');
    const riskChestTrauma = chk('pcp_risk_chest_trauma');
    const riskFbSwallow = chk('pcp_risk_fb_swallow');

    const medBronchodilator = chk('pcp_med_bronchodilator');
    const medVaping = isGte10y && chk('pcp_med_vaping_substances');
    const medDietSupp = isGte10y && chk('pcp_med_diet_supp');

    const isFem = isPcpFemaleTitle(ctx.gender === 'หญิง') && isGte10y;
    const lmpUnknown = isFem && chk('pcpLmpUnknown');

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
      chief_complaint: 'pediatric_chestpain',
      chief_complaint_title: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
      status: ctx.recordStatus || 'waiting',
      timestamp: new Date().toISOString(),
      durationVal,
      durationUnit,
      onset,
      intermittentBaseline: (isGt5y && onset === 'intermittent') ? (getPcpRadioVal('pcpIntermittentBaseline') || '') : '',
      behavSeverity: isLte5y ? (getPcpRadioVal('pcpBehavSeverity') || '') : '',
      behavStatus: isLte5y ? (getPcpRadioVal('pcpBehavStatus') || '') : '',
      painScore,
      currentPainStatus,
      currentPainScore,
      episodeDuration: getPcpRadioVal('pcpEpisodeDuration') || '',
      locs: getPcpCheckedVals('pcpLoc'),
      locOtherText: chk('pcp_loc_other_chk') ? val('pcp_loc_other_text') : '',
      charYoung: isLte5y ? getPcpCheckedVals('pcpCharYoung') : [],
      charOlder: isGt5y ? getPcpCheckedVals('pcpCharOlder') : [],
      radLocs: isGt5y ? getPcpCheckedVals('pcpRadLoc') : [],
      radOtherText: (isGt5y && chk('pcp_rad_other_chk')) ? val('pcp_rad_other_text') : '',
      pcpCardioNone: chk('pcp_sx_cardio_none'),
      dyspnea: chk('pcp_sx_dyspnea'),
      wheezing: chk('pcp_sx_wheezing'),
      cyanosis: chk('pcp_sx_cyanosis'),
      poorPerfusion: chk('pcp_sx_poor_perfusion'),
      palpitation: chk('pcp_sx_palpitation'),
      syncope: chk('pcp_sx_syncope'),
      diaphoresis: chk('pcp_sx_diaphoresis'),
      coughSputum: chk('pcp_sx_cough_sputum'),
      hemoptysis: chk('pcp_sx_hemoptysis'),
      orthopneaEdema: chk('pcp_sx_orthopnea_edema'),
      tiredFeed: isLte5y && chk('pcp_sx_tired_feed'),
      droolDysphagia: isLte5y && chk('pcp_sx_drool_dysphagia'),
      hypervent: isGt5y && chk('pcp_sx_hypervent'),
      pcpFeverSysNone: chk('pcp_sx_feversys_none'),
      fever,
      feverTempNotMeasured,
      feverTemp: (fever && !feverTempNotMeasured) ? val('pcpFeverTemp') : '',
      feverDays: fever ? posInt('pcpFeverDays') : null,
      feverCareNone: fever && chk('pcp_fever_care_none'),
      feverSponging: fever && chk('pcp_fever_sponging'),
      feverAntipyretic,
      antipyreticText: feverAntipyretic ? val('pcp_antipyretic_text') : '',
      recentViral: chk('pcp_sx_recent_viral'),
      kawasakiSigns: chk('pcp_sx_kawasaki_signs'),
      vomiting: chk('pcp_sx_vomiting'),
      abdPain,
      abdPainLocText: abdPain ? val('pcp_abdpain_loc_text') : '',
      calfSwelling: chk('pcp_sx_calf_swelling'),
      pcpRiskNone: chk('pcp_sx_risk_none'),
      riskChd,
      chdText: riskChd ? val('pcp_chd_text') : '',
      riskHeartSurg,
      heartSurgText: riskHeartSurg ? val('pcp_heart_surg_text') : '',
      riskKawasakiRheumatic,
      kawasakiRheumTypes: riskKawasakiRheumatic ? getPcpCheckedVals('pcpKawasakiRheumType') : [],
      kawasakiRheumText: riskKawasakiRheumatic ? val('pcp_kawasaki_rheum_text') : '',
      riskTallCtd: isGt5y && chk('pcp_risk_tall_ctd'),
      riskFamilyScd,
      familyScdText: riskFamilyScd ? val('pcp_family_scd_text') : '',
      riskChestTrauma,
      chestTraumaText: riskChestTrauma ? val('pcp_chest_trauma_text') : '',
      riskFbSwallow,
      fbSwallowText: riskFbSwallow ? val('pcp_fb_swallow_text') : '',
      riskCoughEmesis: chk('pcp_risk_cough_emesis'),
      pcpMedNone: chk('pcp_sx_med_none'),
      medBronchodilator,
      bronchodilatorText: medBronchodilator ? val('pcp_bronchodilator_text') : '',
      medCaffeine: isGt5y && chk('pcp_med_caffeine'),
      riskStressSleep: isGt5y && chk('pcp_risk_stress_sleep'),
      medVaping,
      vapingText: medVaping ? val('pcp_vaping_text') : '',
      medDietSupp,
      dietSuppText: medDietSupp ? val('pcp_diet_supp_text') : '',
      femOcp: isFem && chk('pcp_fem_ocp'),
      femPregnant: isFem && chk('pcp_fem_pregnant'),
      lmpUnknown,
      lmpDate: (isFem && !lmpUnknown) ? val('pcpLmpDate') : '',
      otherSymptomsFree: val('pcp_other_free') || ctx.otherSymptomsFree || '',
      hospRecordStatus: ctx.hospRecordStatus || '',
      underlying: (Array.isArray(ctx.underlying) && ctx.underlying.length > 0) ? ctx.underlying : ((ctx.hospRecordStatus === 'self' || ctx.hospRecordStatus === 'additional') ? ['ปฏิเสธ'] : []),
      drugAllergy: ctx.drugAllergy || 'ไม่ได้ระบุ',
      currentMeds: ctx.currentMeds || 'ไม่ได้ระบุ',
      doctor_notes: ctx.preservedDoctorNotes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };

    updatePediatricChestpainOutputs(p);
    return p;
  },

  populateForm(patient) {
    if (!patient) return;
    this.resetForm();

    const ageMonths = pcpConvertAgeToMonths(patient.age, patient.ageUnit || 'years');
    const { isLte5y, isGt5y, isGte10y } = getPcpAgeFlags(ageMonths);
    applyPcpAgeAdaptiveUi(ageMonths);

    const setElVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = (v === null || v === undefined) ? '' : String(v); };
    const setElChk = (id, v, wrapId) => {
      const e = document.getElementById(id);
      if (e) e.checked = Boolean(v);
      if (wrapId) togglePcpBranch(wrapId, Boolean(v));
    };

    setElVal('pcpDurationVal', patient.durationVal ?? '');
    setElVal('pcpDurationUnit', patient.durationUnit || 'hours');
    setPcpRadioVal('pcpOnset', patient.onset);
    handlePcpOnsetChange();
    if (isGt5y && patient.onset === 'intermittent') {
      setPcpRadioVal('pcpIntermittentBaseline', patient.intermittentBaseline);
    }

    if (isLte5y) {
      setPcpRadioVal('pcpBehavSeverity', patient.behavSeverity);
      setPcpRadioVal('pcpBehavStatus', patient.behavStatus);
    } else {
      if (patient.painScore !== null && patient.painScore !== undefined) setPcpPainScore(patient.painScore);
      setPcpRadioVal('pcpCurrentPainStatus', patient.currentPainStatus);
      handlePcpCurrentPainStatusChange(patient.currentPainStatus);
      if (patient.currentPainStatus === 'improved' && patient.currentPainScore !== null && patient.currentPainScore !== undefined) {
        setPcpCurrentPainScore(patient.currentPainScore);
      }
    }

    setPcpRadioVal('pcpEpisodeDuration', patient.episodeDuration);
    setPcpCheckboxGroup('pcpLoc', patient.locs);
    setElChk('pcp_loc_other_chk', Boolean(patient.locOtherText), 'pcp_loc_other_wrap');
    setElVal('pcp_loc_other_text', patient.locOtherText || '');

    if (isLte5y) setPcpCheckboxGroup('pcpCharYoung', patient.charYoung);
    else {
      setPcpCheckboxGroup('pcpCharOlder', patient.charOlder);
      setPcpCheckboxGroup('pcpRadLoc', patient.radLocs);
      setElChk('pcp_rad_other_chk', Boolean(patient.radOtherText), 'pcp_rad_other_wrap');
      setElVal('pcp_rad_other_text', patient.radOtherText || '');
    }

    [
      ['pcp_sx_cardio_none', patient.pcpCardioNone], ['pcp_sx_dyspnea', patient.dyspnea],
      ['pcp_sx_wheezing', patient.wheezing], ['pcp_sx_cyanosis', patient.cyanosis],
      ['pcp_sx_poor_perfusion', patient.poorPerfusion], ['pcp_sx_palpitation', patient.palpitation],
      ['pcp_sx_syncope', patient.syncope], ['pcp_sx_diaphoresis', patient.diaphoresis],
      ['pcp_sx_cough_sputum', patient.coughSputum], ['pcp_sx_hemoptysis', patient.hemoptysis],
      ['pcp_sx_orthopnea_edema', patient.orthopneaEdema], ['pcp_sx_tired_feed', patient.tiredFeed],
      ['pcp_sx_drool_dysphagia', patient.droolDysphagia], ['pcp_sx_hypervent', patient.hypervent],
      ['pcp_sx_feversys_none', patient.pcpFeverSysNone], ['pcp_sx_recent_viral', patient.recentViral],
      ['pcp_sx_kawasaki_signs', patient.kawasakiSigns], ['pcp_sx_vomiting', patient.vomiting],
      ['pcp_sx_calf_swelling', patient.calfSwelling],
      ['pcp_sx_risk_none', patient.pcpRiskNone], ['pcp_risk_tall_ctd', patient.riskTallCtd],
      ['pcp_risk_cough_emesis', patient.riskCoughEmesis],
      ['pcp_sx_med_none', patient.pcpMedNone], ['pcp_med_caffeine', patient.medCaffeine],
      ['pcp_risk_stress_sleep', patient.riskStressSleep]
    ].forEach(([id, v]) => setElChk(id, v));

    setElChk('pcp_sx_abdpain', patient.abdPain, 'pcpAbdPainLocWrap');
    setElVal('pcp_abdpain_loc_text', patient.abdPainLocText || '');

    setElChk('pcp_sx_fever', patient.fever, 'pcpFeverBranch');
    if (patient.fever) {
      setElChk('pcpFeverTempNotMeasured', patient.feverTempNotMeasured);
      setElVal('pcpFeverTemp', patient.feverTempNotMeasured ? '' : (patient.feverTemp || ''));
      setElVal('pcpFeverDays', patient.feverDays ?? '');
      setElChk('pcp_fever_care_none', patient.feverCareNone);
      setElChk('pcp_fever_sponging', patient.feverSponging);
      setElChk('pcp_fever_antipyretic', patient.feverAntipyretic, 'pcpAntipyreticWrap');
      setElVal('pcp_antipyretic_text', patient.antipyreticText || '');
    }

    setElChk('pcp_risk_chd', patient.riskChd, 'pcpChdWrap');
    setElVal('pcp_chd_text', patient.chdText || '');
    setElChk('pcp_risk_heart_surg', patient.riskHeartSurg, 'pcpHeartSurgWrap');
    setElVal('pcp_heart_surg_text', patient.heartSurgText || '');
    setElChk('pcp_risk_kawasaki_rheumatic', patient.riskKawasakiRheumatic, 'pcpKawasakiRheumWrap');
    if (patient.riskKawasakiRheumatic) {
      setPcpCheckboxGroup('pcpKawasakiRheumType', patient.kawasakiRheumTypes);
      setElVal('pcp_kawasaki_rheum_text', patient.kawasakiRheumText || '');
    }
    setElChk('pcp_risk_family_scd', patient.riskFamilyScd, 'pcpFamilyScdWrap');
    setElVal('pcp_family_scd_text', patient.familyScdText || '');
    setElChk('pcp_risk_chest_trauma', patient.riskChestTrauma, 'pcpChestTraumaWrap');
    setElVal('pcp_chest_trauma_text', patient.chestTraumaText || '');
    setElChk('pcp_risk_fb_swallow', patient.riskFbSwallow, 'pcpFbSwallowWrap');
    setElVal('pcp_fb_swallow_text', patient.fbSwallowText || '');

    setElChk('pcp_med_bronchodilator', patient.medBronchodilator, 'pcpBronchodilatorWrap');
    setElVal('pcp_bronchodilator_text', patient.bronchodilatorText || '');
    if (isGte10y) {
      setElChk('pcp_med_vaping_substances', patient.medVaping, 'pcpVapingWrap');
      setElVal('pcp_vaping_text', patient.vapingText || '');
      setElChk('pcp_med_diet_supp', patient.medDietSupp, 'pcpDietSuppWrap');
      setElVal('pcp_diet_supp_text', patient.dietSuppText || '');
    }

    const showFem = isPcpFemaleTitle(patient.gender === 'หญิง') && isGte10y;
    syncPcpFemaleSection(isPcpFemaleTitle(patient.gender === 'หญิง'), ageMonths);
    if (showFem) {
      setElChk('pcp_fem_ocp', patient.femOcp);
      setElChk('pcp_fem_pregnant', patient.femPregnant);
      setElChk('pcpLmpUnknown', patient.lmpUnknown);
      setElVal('pcpLmpDate', patient.lmpUnknown ? '' : (patient.lmpDate || ''));
    }

    setElVal('pcp_other_free', patient.otherSymptomsFree || '');
  },

  hydrateForm(patient) {
    this.populateForm(patient);
  },

  isRedFlag(patient) {
    return evaluatePediatricChestpainRedFlags(patient).length > 0;
  },

  evaluateRedFlags: evaluatePediatricChestpainRedFlags,
  updateOutputs: updatePediatricChestpainOutputs,

  seedPatients: [
    {
      id: 'case-pcp-01',
      queue_number: 'P1-071',
      hn: '6797101',
      name: 'ด.ช.ปภาวิน ดวงดี',
      age: 3,
      ageUnit: 'years',
      weightKg: 14.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_chestpain',
      chief_complaint_title: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T10:00:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      onset: 'sudden_peak',
      behavSeverity: 'severe_inconsolable',
      behavStatus: 'not_improved',
      episodeDuration: 'gt_1h_continuous',
      locs: ['central'],
      charYoung: ['pointing_holding_chest', 'pain_with_cough_breath'],
      pcpCardioNone: false,
      tiredFeed: true,
      droolDysphagia: true,
      pcpFeverSysNone: true,
      pcpRiskNone: false,
      riskFbSwallow: true,
      fbSwallowText: 'สงสัยกลืนถ่านกระดุมจากของเล่นเมื่อ 1 ชม. ก่อน',
      pcpMedNone: true,
      otherSymptomsFree: 'ร้องไห้กุมอก น้ำลายไหล กลืนอาหารและน้ำไม่ได้',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pcp-02',
      queue_number: 'P2-072',
      hn: '6797102',
      name: 'ด.ช.ธนกฤต มั่นคง',
      age: 14,
      ageUnit: 'years',
      weightKg: 48.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_chestpain',
      chief_complaint_title: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T10:15:00.000Z',
      durationVal: 45,
      durationUnit: 'minutes',
      onset: 'sudden_peak',
      painScore: 8,
      currentPainStatus: 'not_improved',
      currentPainScore: null,
      episodeDuration: '20_to_60m',
      locs: ['right_chest'],
      charOlder: ['pleuritic_cough'],
      radLocs: ['arm_shoulder'],
      pcpCardioNone: false,
      dyspnea: true,
      poorPerfusion: true,
      pcpFeverSysNone: true,
      pcpRiskNone: false,
      riskTallCtd: true,
      pcpMedNone: true,
      otherSymptomsFree: 'เจ็บแปล๊บหน้าอกขวาฉับพลัน หอบเหนื่อย ปลายมือเท้าเย็นซีด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pcp-03',
      queue_number: 'P3-073',
      hn: '6797103',
      name: 'ด.ญ.นลินี ศรีสุข',
      age: 12,
      ageUnit: 'years',
      weightKg: 40.5,
      gender: 'หญิง',
      chief_complaint: 'pediatric_chestpain',
      chief_complaint_title: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T10:30:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      onset: 'sudden_peak',
      painScore: 8,
      currentPainStatus: 'not_improved',
      currentPainScore: null,
      episodeDuration: '20_to_60m',
      locs: ['central', 'left_chest'],
      charOlder: ['crushing_heavy', 'exertional_play'],
      radLocs: ['neck_jaw'],
      pcpCardioNone: false,
      syncope: true,
      diaphoresis: true,
      pcpFeverSysNone: true,
      pcpRiskNone: true,
      pcpMedNone: true,
      lmpUnknown: false,
      lmpDate: '12/11/2026',
      otherSymptomsFree: 'เจ็บแน่นกลางอกร้าวขึ้นกรามขณะวิ่งซ้อมกีฬา ร่วมกับหน้ามืดเกือบวูบ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-pcp-04',
      queue_number: 'P4-074',
      hn: '6797104',
      name: 'ด.ช.กิตติศักดิ์ ใจใส',
      age: 11,
      ageUnit: 'years',
      weightKg: 35.0,
      gender: 'ชาย',
      chief_complaint: 'pediatric_chestpain',
      chief_complaint_title: 'เจ็บแน่นหน้าอก ในเด็กอายุ < 15 ปี',
      status: 'waiting',
      timestamp: '2026-11-29T10:45:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      onset: 'intermittent',
      intermittentBaseline: 'pain_free',
      painScore: 4,
      currentPainStatus: 'improved',
      currentPainScore: 1,
      episodeDuration: 'lt_1m',
      locs: ['left_chest'],
      charOlder: ['sharp_point_tender', 'msk_movement_arm'],
      radLocs: ['none'],
      pcpCardioNone: true,
      pcpFeverSysNone: true,
      pcpRiskNone: true,
      pcpMedNone: true,
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});
