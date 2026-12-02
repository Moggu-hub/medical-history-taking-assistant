// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 47_blurred_vision.js
// อาการนำ: ตาเบลอ / มองไม่เห็น / มองไม่ชัด (Blurred vision / Vision loss)
// คัดกรองภาวะฉุกเฉิน 8 กลุ่ม (CRAO/Code Stroke, Retinal Detachment, GCA,
// Methanol Toxicity, Angle-Closure Glaucoma/Trauma, Preeclampsia, Optic Neuritis)
// ยึด P-AP17 + Golden UX + Zero Default Bias 100% + C-AP1..C-AP22
// =========================================================================

const BV_LABELS = {
  durationUnit: {
    minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน',
    weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี'
  },
  side: {
    left: 'ตาข้างซ้าย', right: 'ตาข้างขวา', both: 'ทั้งสองข้าง'
  },
  onset: {
    sudden: 'เกิดขึ้นทันทีทันใด (เป็นวินาที–นาที)',
    subacute: 'ค่อยๆ มัวลงในไม่กี่ชั่วโมง–วัน',
    chronic: 'ค่อยๆ มัวลงเรื่อยๆ เป็นสัปดาห์–เดือน',
    transient: 'มืดดับหรือมัวชั่วคราวแล้วกลับมาเห็น'
  },
  transientDuration: {
    lt_15m: 'น้อยกว่า 15 นาที',
    '15_to_60m': '15 – 60 นาที',
    gt_1h: 'นานกว่า 1 ชั่วโมง',
    unsure: 'ไม่แน่ใจ'
  },
  visionPattern: {
    complete_loss: 'มองไม่เห็นเลย / มืดดับสนิท',
    overall_blur: 'มองเห็นมัวลง / พร่าเบลอทั้งภาพ',
    curtain_shadow: 'เหมือนมีม่านดำหรือเงามืดบังบางส่วน',
    hemianopia: 'มองไม่เห็นด้านซ้ายหรือขวาครึ่งซีก',
    floaters_moving: 'เห็นจุดดำลอย / หยากไย่ลอยไปมา',
    flashes: 'เห็นแสงวาบคล้ายฟ้าแลบ',
    diplopia: 'เห็นภาพซ้อน',
    halos: 'เห็นแสงสีรุ้งรอบดวงไฟ',
    color_distortion: 'มองเห็นสีซีดจางลง / ภาพบิดเบี้ยว'
  },
  diplopiaCoverTest: {
    resolves_monocular: 'ปิดตาข้างหนึ่งแล้วภาพซ้อนหายไป',
    persists_monocular: 'ปิดตาข้างหนึ่งแล้วยังเห็นภาพซ้อน',
    unsure: 'ไม่แน่ใจ'
  },
  trigger: {
    head_eye_trauma: 'เพิ่งได้รับอุบัติเหตุศีรษะหรือบริเวณตา',
    recent_eye_proc: 'เพิ่งผ่าตัดตา / ฉีดยาเข้าลูกตา',
    methanol_chemical: 'ดื่มสุราเถื่อน / ยาดอง / สัมผัสสารเคมี',
    contact_lens: 'ใส่คอนแทคเลนส์',
    new_eye_drops: 'หยอดยาขยายม่านตา / ยาหยอดตาใหม่'
  },
  procTiming: {
    within_7d: 'ภายใน 7 วัน',
    '1_to_4w': '1 – 4 สัปดาห์',
    over_1m: 'มากกว่า 1 เดือน',
    unknown: 'จำไม่ได้'
  },
  ocularSx: {
    eye_pain: 'ปวดตา / เจ็บตา',
    red_eye: 'ตาแดงมาก',
    photophobia: 'แพ้แสง / สู้แสงไม่ได้',
    ptosis: 'หนังตาตกข้างใดข้างหนึ่ง',
    restricted_move: 'กลอกตาได้จำกัด / ตาเขผิดปกติ',
    proptosis: 'ตาโปนยื่นออกมา'
  },
  painChar: {
    throbbing_orbital: 'ปวดตุบๆ รุนแรงในเบ้าตา',
    worse_eye_move: 'ปวดมากขึ้นเวลากลอกตา',
    gritty_burning: 'เคืองตา / แสบตา'
  },
  neuroSx: {
    facial_droop: 'ปากเบี้ยว / มุมปากตก',
    slurred_speech: 'พูดไม่ชัด / ลิ้นแข็ง',
    limb_weak_numb: 'แขนขาอ่อนแรงหรือชาครึ่งซีก',
    ataxia_vertigo: 'เดินเซ / ทรงตัวไม่ได้ / เวียนศีรษะรุนแรง',
    thunderclap_headache: 'ปวดศีรษะรุนแรงฉับพลัน',
    drowsy_confused: 'ซึมลง / สับสน'
  },
  systemicSx: {
    nausea: 'คลื่นไส้',
    vomiting: 'อาเจียน',
    temple_jaw_pain: 'ปวดขมับหรือปวดกรามเวลาเคี้ยว',
    shoulder_neck_hip_stiff: 'ปวดตึง ไหล่-คอ-สะโพก',
    fever_weight_loss: 'มีไข้ร่วมกับน้ำหนักลด',
    hypoglycemia_sx: 'ใจสั่น / เหงื่อแตก / มือสั่น',
    dyspnea_severe_abd: 'หายใจหอบเหนื่อย / ปวดท้องมาก',
    epigastric_ruq_pain: 'จุกแน่นลิ้นปี่หรือชายโครงขวา'
  },
  medicalHx: {
    dm: 'โรคเบาหวาน',
    ht: 'โรคความดันโลหิตสูง',
    dlp: 'โรคไขมันในเลือดสูง',
    arrhythmia_valve: 'โรคหัวใจเต้นผิดจังหวะ / ลิ้นหัวใจ',
    prior_stroke: 'เคยเป็นอัมพฤกษ์ / อัมพาตมาก่อน',
    glaucoma_rd: 'เคยเป็นต้อหิน / จอประสาทตาลอก',
    other_refractive_past_surg: 'มีปัญหาสายตาอื่นๆ / เคยผ่าตัดตาในอดีต',
    anticoag_antiplatelet: 'ใช้ยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด',
    unsure_meds: 'ไม่แน่ใจชื่อยาประจำตัวที่ใช้'
  },
  priorCare: {
    artificial_tears: 'หยอดน้ำตาเทียม',
    other_eye_drops: 'หยอดยาหยอดตาอื่น'
  },
  pregnancyStatus: {
    not_pregnant: 'ไม่ได้ตั้งครรภ์',
    pregnant: 'กำลังตั้งครรภ์',
    postpartum_6w: 'เพิ่งคลอดบุตรไม่เกิน 6 สัปดาห์',
    suspected_missed: 'ขาดประจำเดือน / สงสัยตั้งครรภ์',
    menopause_hysterectomy: 'วัยหมดประจำเดือน / ผ่าตัดมดลูก',
    unknown: 'ไม่แน่ใจสถานะการตั้งครรภ์'
  }
};

let bvPainScoreTouched = false;

function wrapBvWords(...chunks) {
  const list = (chunks.length === 1 && Array.isArray(chunks[0])) ? chunks[0] : chunks;
  return list.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderBvOption({ kind = 'checkbox', id = '', name = '', value = '', title, desc = '', onchange = '', colSpan = '' }) {
  const alignCls = desc ? 'items-start' : 'items-center';
  const inputTop = desc ? 'mt-0.5 ' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const idAttr = id ? `id="${id}" ` : '';
  const nameAttr = name ? `name="${name}" ` : '';
  const valAttr = value ? `value="${value}" ` : '';
  const chgAttr = onchange ? `onchange="${onchange}" ` : '';
  const spanCls = colSpan ? `${colSpan} ` : '';
  const textHtml = desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${title}</span>`;
  return `<label class="selectable-card ${spanCls}flex ${alignCls} p-3 rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition bg-white"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${inputTop}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${textHtml}</label>`;
}

function renderBvGrid(colsCls, items, shared = {}) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(it => renderBvOption({ ...shared, ...it })).join('\n')}</div>`;
}

function renderBvSysHeader({ icon, iconBg, iconColor, title, noneId = '', noneLabel = 'ไม่มีอาการในหมวดนี้', noneOnchange = '', toggleKind = 'checkbox', toggleName = '', toggleValue = '' }) {
  const nameAttr = toggleName ? `name="${toggleName}" ` : '';
  const valAttr = toggleValue ? `value="${toggleValue}" ` : '';
  const chgAttr = noneOnchange ? `onchange="${noneOnchange}" ` : '';
  const roundCls = toggleKind === 'checkbox' ? 'rounded ' : '';
  const noneHtml = noneId
    ? `<label class="inline-flex items-center px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition select-none flex-shrink-0">
      <input type="${toggleKind}" id="${noneId}" ${nameAttr}${valAttr}${chgAttr}class="${roundCls}text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
      <span class="ml-2 text-xs font-semibold text-slate-800">${noneLabel}</span>
    </label>`
    : '';
  return `<div class="flex flex-wrap items-center justify-between gap-2 pb-1">
    <div class="flex items-center space-x-2">
      <span class="w-6 h-6 rounded-lg ${iconBg} ${iconColor} flex items-center justify-center flex-shrink-0"><i data-lucide="${icon}" class="w-3.5 h-3.5"></i></span>
      <span class="text-xs sm:text-sm font-bold text-slate-800">${title}</span>
    </div>
    ${noneHtml}
  </div>`;
}

const BV_FORM_HTML = `
<div id="blurredVisionQuestionnaireSection" class="cc-questionnaire-section hidden space-y-6">

  <!-- TOP BANNER -->
  <div data-cc-top-banner="blurred_vision" class="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 shadow-2xs space-y-2">
    <div class="flex items-start space-x-3">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5"><i data-lucide="eye-off" class="w-5 h-5"></i></div>
      <div class="flex-1 min-w-0 space-y-1.5 text-xs sm:text-sm text-sky-900">
        <p class="font-bold text-sky-950">คำแนะนำและขอบเขตการใช้แบบประเมิน (สำหรับอาการตาเบลอ / มองไม่เห็น / มองไม่ชัด)</p>
        <p class="leading-relaxed"><span class="font-semibold">1. ขอบเขตการใช้แบบประเมิน:</span> แบบประเมินนี้ใช้สำหรับอาการ <span class="font-semibold">ตาเบลอ มองไม่ชัด หรือมองไม่เห็น</span> หากมีอาการ <span class="font-semibold">ปวดตา/เจ็บตาเป็นหลัก</span> หรือมี <span class="font-semibold">สารเคมี/สิ่งแปลกปลอมเข้าตา</span> กรุณากลับไปเลือกอาการนำ <span class="font-semibold">ปวดตา / เจ็บตา</span> <span class="text-sky-700">(กรณีสารเคมีเข้าตา กรุณาล้างตาด้วยน้ำสะอาดปริมาณมากต่อเนื่อง และแจ้งพยาบาลจุดคัดกรองทันที)</span></p>
        <p class="leading-relaxed"><span class="font-semibold">2. ข้อควรปฏิบัติระหว่างรอตรวจ:</span> กรุณานั่งพักนิ่งๆ หลีกเลี่ยงการเดินตามลำพังหรือขับขี่ยานพาหนะ ห้ามขยี้ตาหรือหยอดยาที่ไม่ทราบชนิด และหากมีอาการมองไม่เห็นเฉียบพลัน ปากเบี้ยว พูดไม่ชัด แขนขาอ่อนแรง ปวดศีรษะรุนแรง หรือปวดตารุนแรงร่วมกับคลื่นไส้อาเจียน กรุณาแจ้งพยาบาลทันที</p>
      </div>
    </div>
  </div>

  <!-- CARD 1 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0"><i data-lucide="eye-off" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">1. ข้างที่เป็น ระยะเวลา รูปแบบการเริ่มต้น และลักษณะการมองเห็น</h2>
        <p class="text-xs text-slate-500">ระบุเวลาสุดท้ายที่ยังมองเห็นปกติและลักษณะภาพที่เปลี่ยนไปตามที่ผู้ป่วยสังเกตได้จริง</p>
      </div>
    </div>

    <!-- 1.1 Side -->
    <div class="space-y-2.5">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 ตาข้างที่มีอาการ</label>
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'left', title: wrapBvWords('ตาข้างซ้าย') },
        { value: 'right', title: wrapBvWords('ตาข้างขวา') },
        { value: 'both', title: wrapBvWords('ทั้งสองข้าง') }
      ], { kind: 'radio', name: 'bvEyeSide' })}
    </div>

    <!-- 1.2 Duration & Last Known Normal -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label for="bvDurationVal" class="block text-xs sm:text-sm font-bold text-slate-800">1.2 อาการตามัว/มองไม่เห็นเป็นมานานเท่าไรแล้ว?</label>
        <div class="flex space-x-2">
          <input type="number" id="bvDurationVal" min="0" step="any" placeholder="เช่น 1" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          <select id="bvDurationUnit" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-medical-500 focus:border-medical-500">
            <option value="minutes">นาที</option>
            <option value="hours" selected>ชั่วโมง</option>
            <option value="days">วัน</option>
            <option value="weeks">สัปดาห์</option>
            <option value="months">เดือน</option>
            <option value="years">ปี</option>
          </select>
        </div>
      </div>
      <div class="space-y-1.5">
        <label class="block text-xs sm:text-sm font-bold text-slate-800">เวลาสุดท้ายที่ยังมองเห็นปกติ <span class="font-normal text-slate-500">(24 ชม.)</span></label>
        <div class="flex flex-wrap items-center gap-3">
          <div id="bvTimeWrap" class="flex-1 min-w-[140px]">
            <input type="text" id="bvLastNormalTime" data-universal-time="true" placeholder="เช่น 09:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          </div>
          <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="bvTimeUnknown" onchange="handleBvTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
            <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 1.3 Onset -->
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 ลักษณะการเริ่มต้นและการดำเนินของอาการ</label>
      ${renderBvGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'sudden', title: wrapBvWords('เกิดขึ้นทันทีทันใด', '(เป็นวินาที–นาที)') },
        { value: 'subacute', title: wrapBvWords('ค่อยๆ มัวลงใน', 'ไม่กี่ชั่วโมง–วัน') },
        { value: 'chronic', title: wrapBvWords('ค่อยๆ มัวลงเรื่อยๆ', 'เป็นสัปดาห์–เดือน') },
        { id: 'bvOnset_transient', value: 'transient', title: wrapBvWords('มืดดับหรือ', 'มัวชั่วคราว', 'แล้วกลับมาเห็น') }
      ], { kind: 'radio', name: 'bvOnsetPattern', onchange: 'handleBvOnsetChange()' })}
      <div id="bvTransientDurWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">ระยะเวลาที่มัวหรือมืดดับแต่ละครั้ง</label>
        ${renderBvGrid('grid-cols-1 sm:grid-cols-4', [
          { value: 'lt_15m', title: wrapBvWords('น้อยกว่า 15 นาที') },
          { value: '15_to_60m', title: wrapBvWords('15 – 60 นาที') },
          { value: 'gt_1h', title: wrapBvWords('นานกว่า 1 ชั่วโมง') },
          { value: 'unsure', title: wrapBvWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'bvTransientDuration' })}
      </div>
    </div>

    <!-- 1.4 Vision Pattern -->
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.4 ลักษณะความผิดปกติของการมองเห็น (เลือกได้มากกว่า 1 ข้อ)</label>
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'complete_loss', title: wrapBvWords('มองไม่เห็นเลย /', 'มืดดับสนิท') },
        { value: 'overall_blur', title: wrapBvWords('มองเห็นมัวลง /', 'พร่าเบลอทั้งภาพ') },
        { value: 'curtain_shadow', title: wrapBvWords('เหมือนมีม่านดำหรือ', 'เงามืดบังบางส่วน') },
        { value: 'hemianopia', title: wrapBvWords('มองไม่เห็นด้านซ้าย', 'หรือขวาครึ่งซีก') },
        { value: 'floaters_moving', title: wrapBvWords('เห็นจุดดำลอย /', 'หยากไย่ลอยไปมา') },
        { value: 'flashes', title: wrapBvWords('เห็นแสงวาบคล้าย', 'ฟ้าแลบ') },
        { id: 'bvVis_diplopia', value: 'diplopia', title: wrapBvWords('เห็นภาพซ้อน') },
        { value: 'halos', title: wrapBvWords('เห็นแสงสีรุ้ง', 'รอบดวงไฟ') },
        { value: 'color_distortion', title: wrapBvWords('มองเห็นสีซีดจางลง /', 'ภาพบิดเบี้ยว') }
      ], { name: 'bvVisionPatterns', onchange: 'handleBvVisionPatternChange()' })}
      <div id="bvDiplopiaWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">เมื่อลองปิดตาทีละข้าง ภาพซ้อนเปลี่ยนแปลงอย่างไร?</label>
        ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'resolves_monocular', title: wrapBvWords('ปิดตาข้างหนึ่งแล้ว', 'ภาพซ้อนหายไป') },
          { value: 'persists_monocular', title: wrapBvWords('ปิดตาข้างหนึ่งแล้ว', 'ยังเห็นภาพซ้อน') },
          { value: 'unsure', title: wrapBvWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'bvDiplopiaCover' })}
      </div>
    </div>

    <!-- 1.5 Triggers -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderBvSysHeader({ icon: 'zap', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '1.5 เหตุการณ์นำก่อนมีอาการ', noneId: 'bvTriggerNone', noneLabel: 'ไม่มีเหตุการณ์นำ / เป็นเอง', noneOnchange: "handleBvNoneToggle(this, 'bvTriggers', syncBvTriggerBranches)" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'bvTrig_trauma', value: 'head_eye_trauma', title: wrapBvWords('เพิ่งได้รับ', 'อุบัติเหตุศีรษะ', 'หรือบริเวณตา') },
        { id: 'bvTrig_proc', value: 'recent_eye_proc', title: wrapBvWords('เพิ่งผ่าตัดตา /', 'ฉีดยาเข้าลูกตา') },
        { id: 'bvTrig_methanol', value: 'methanol_chemical', title: wrapBvWords('ดื่มสุราเถื่อน /', 'ยาดอง /', 'สัมผัสสารเคมี') },
        { value: 'contact_lens', title: wrapBvWords('ใส่คอนแทคเลนส์') },
        { id: 'bvTrig_drops', value: 'new_eye_drops', title: wrapBvWords('หยอดยาขยายม่านตา /', 'ยาหยอดตาใหม่') }
      ], { name: 'bvTriggers', onchange: "handleBvItemChange(this, 'bvTriggerNone'); syncBvTriggerBranches()" })}

      <div id="bvTraumaWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvTraumaText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะอุบัติเหตุศีรษะหรือบริเวณตา</label>
        <input type="text" id="bvTraumaText" placeholder="เช่น หกล้มศีรษะกระแทก หรือลูกขนไก่กระแทกตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="bvProcWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <label class="block text-xs font-semibold text-slate-700">ช่วงเวลาที่ทำหัตถการทางตา</label>
        ${renderBvGrid('grid-cols-1 sm:grid-cols-4', [
          { value: 'within_7d', title: wrapBvWords('ภายใน 7 วัน') },
          { value: '1_to_4w', title: wrapBvWords('1 – 4 สัปดาห์') },
          { value: 'over_1m', title: wrapBvWords('มากกว่า 1 เดือน') },
          { value: 'unknown', title: wrapBvWords('จำไม่ได้') }
        ], { kind: 'radio', name: 'bvProcTiming' })}
        <input type="text" id="bvProcNameText" placeholder="ระบุชื่อหัตถการ (เช่น ลอกต้อกระจก เลสิก ฉีดยาเข้าวุ้นตา)..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="bvMethanolWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvMethanolText" class="block text-xs font-semibold text-slate-700">ระบุชนิดหรือแหล่งที่มาของสุรา/สารเคมี</label>
        <input type="text" id="bvMethanolText" placeholder="เช่น สุราต้มเอง ยาดองสมุนไพร หรือทินเนอร์/น้ำยาเคมี..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="bvNewDropWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvNewDropText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาหยอดตาที่เพิ่งเริ่มใช้</label>
        <input type="text" id="bvNewDropText" placeholder="เช่น ยาขยายม่านตา ยาหยอดตาแก้ปวด หรือจำชื่อไม่ได้..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>
  </div>

  <!-- CARD 2 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0"><i data-lucide="brain" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">2. อาการร่วมทางตา ระบบประสาท และอาการทางร่างกายที่สำคัญ</h2>
        <p class="text-xs text-slate-500">เลือกอาการร่วมที่พบจริง หรือกดปุ่มมุมขวาบนหากไม่มีอาการในหมวดนั้นๆ</p>
      </div>
    </div>

    <!-- 2.1 Ocular Symptoms (with dynamic pain branch) -->
    <div class="space-y-3">
      ${renderBvSysHeader({ icon: 'eye', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '2.1 อาการร่วมบริเวณดวงตาและเปลือกตา', noneId: 'bvOcularSxNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleBvNoneToggle(this, 'bvOcularSx', syncBvPainBranch)" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'bvOcular_pain', value: 'eye_pain', title: wrapBvWords('ปวดตา / เจ็บตา') },
        { value: 'red_eye', title: wrapBvWords('ตาแดงมาก') },
        { value: 'photophobia', title: wrapBvWords('แพ้แสง /', 'สู้แสงไม่ได้') },
        { value: 'ptosis', title: wrapBvWords('หนังตาตก', 'ข้างใดข้างหนึ่ง') },
        { value: 'restricted_move', title: wrapBvWords('กลอกตาได้จำกัด /', 'ตาเขผิดปกติ') },
        { value: 'proptosis', title: wrapBvWords('ตาโปนยื่นออกมา') }
      ], { name: 'bvOcularSx', onchange: "handleBvItemChange(this, 'bvOcularSxNone'); syncBvPainBranch()" })}

      <div id="bvPainBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-slate-700">ลักษณะอาการปวดตา</label>
          ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'throbbing_orbital', title: wrapBvWords('ปวดตุบๆ รุนแรง', 'ในเบ้าตา') },
            { value: 'worse_eye_move', title: wrapBvWords('ปวดมากขึ้น', 'เวลากลอกตา') },
            { value: 'gritty_burning', title: wrapBvWords('เคืองตา / แสบตา') }
          ], { name: 'bvPainChar' })}
        </div>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="text-xs font-semibold text-slate-700">ระดับความปวดตาในขณะนี้ (0–10 คะแนน)</label>
            <div class="flex items-center space-x-2">
              <span id="bvPainScoreBadge" class="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600">⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
              <button type="button" onclick="clearBvPainScore()" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-600 transition">ล้างค่า</button>
            </div>
          </div>
          <div class="grid grid-cols-11 gap-1" id="bvPainButtonsWrap">
            ${[
              [0,'😊'],[1,'🙂'],[2,'🙂'],[3,'😐'],[4,'😐'],[5,'😕'],
              [6,'😟'],[7,'😣'],[8,'😖'],[9,'😫'],[10,'😭']
            ].map(([n, emoji]) => `<button type="button" data-bv-pain="${n}" onclick="setBvPainScore(${n})" class="py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-400 text-center transition cursor-pointer"><div class="text-sm leading-none">${emoji}</div><div class="text-[11px] font-bold text-slate-700 mt-1">${n}</div></button>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- 2.2 Neuro Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderBvSysHeader({ icon: 'brain', iconBg: 'bg-rose-100', iconColor: 'text-rose-600', title: '2.2 อาการทางระบบประสาทและสมอง', noneId: 'bvNeuroNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleBvNoneToggle(this, 'bvNeuroSx')" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'facial_droop', title: wrapBvWords('ปากเบี้ยว / มุมปากตก') },
        { value: 'slurred_speech', title: wrapBvWords('พูดไม่ชัด / ลิ้นแข็ง') },
        { value: 'limb_weak_numb', title: wrapBvWords('แขนขาอ่อนแรงหรือ', 'ชาครึ่งซีก') },
        { value: 'ataxia_vertigo', title: wrapBvWords('เดินเซ /', 'ทรงตัวไม่ได้ /', 'เวียนศีรษะรุนแรง') },
        { value: 'thunderclap_headache', title: wrapBvWords('ปวดศีรษะรุนแรง', 'ฉับพลัน') },
        { value: 'drowsy_confused', title: wrapBvWords('ซึมลง / สับสน') }
      ], { name: 'bvNeuroSx', onchange: "handleBvItemChange(this, 'bvNeuroNone')" })}
    </div>

    <!-- 2.3 Systemic Symptoms (User comment: split shoulder stiffness & fever+weight loss with desc) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderBvSysHeader({ icon: 'activity', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', title: '2.3 อาการทางร่างกายอื่นที่เกี่ยวข้อง', noneId: 'bvSystemicNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleBvNoneToggle(this, 'bvSystemicSx')" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'nausea', title: wrapBvWords('คลื่นไส้') },
        { value: 'vomiting', title: wrapBvWords('อาเจียน') },
        { value: 'temple_jaw_pain', title: wrapBvWords('ปวดขมับ / ปวดกราม', 'เวลาเคี้ยว') },
        { value: 'shoulder_neck_hip_stiff', title: wrapBvWords('ปวดตึง', 'ไหล่-คอ-สะโพก'), desc: 'โดยเฉพาะช่วงเช้า' },
        { value: 'fever_weight_loss', title: wrapBvWords('มีไข้ร่วมกับ', 'น้ำหนักลด'), desc: 'ไข้ต่ำ ไข้เรื้อรัง' },
        { value: 'hypoglycemia_sx', title: wrapBvWords('ใจสั่น / เหงื่อแตก /', 'มือสั่น') },
        { value: 'dyspnea_severe_abd', title: wrapBvWords('หายใจหอบเหนื่อย /', 'ปวดท้องมาก') },
        { value: 'epigastric_ruq_pain', title: wrapBvWords('จุกแน่นลิ้นปี่หรือ', 'ชายโครงขวา') }
      ], { name: 'bvSystemicSx', onchange: "handleBvItemChange(this, 'bvSystemicNone')" })}
    </div>
  </div>

  <!-- CARD 3 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">3. ประวัติโรคตา โรคประจำตัว ประวัติสตรี และข้อมูลเพิ่มเติม</h2>
        <p class="text-xs text-slate-500">ระบุโรคประจำตัว ประวัติทางตา ยาที่ใช้อยู่ และประวัติเพิ่มเติมสำหรับแพทย์</p>
      </div>
    </div>

    <!-- 3.1 Medical & Ocular Hx (User comment: มีปัญหาสายตาอื่นๆ) -->
    <div class="space-y-3">
      ${renderBvSysHeader({ icon: 'file-text', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', title: '3.1 ประวัติโรคตา โรคประจำตัว และยาที่เกี่ยวข้อง', noneId: 'bvHxNone', noneLabel: 'ไม่มีประวัติในหมวดนี้', noneOnchange: "handleBvNoneToggle(this, 'bvMedicalHx', syncBvHxBranches)" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'dm', title: wrapBvWords('โรคเบาหวาน') },
        { value: 'ht', title: wrapBvWords('โรคความดันโลหิตสูง') },
        { value: 'dlp', title: wrapBvWords('โรคไขมันในเลือดสูง') },
        { value: 'arrhythmia_valve', title: wrapBvWords('โรคหัวใจ', 'เต้นผิดจังหวะ /', 'ลิ้นหัวใจ') },
        { value: 'prior_stroke', title: wrapBvWords('เคยเป็นอัมพฤกษ์ /', 'อัมพาตมาก่อน') },
        { value: 'glaucoma_rd', title: wrapBvWords('เคยเป็นต้อหิน /', 'จอประสาทตาลอก') },
        { id: 'bvHx_pastEye', value: 'other_refractive_past_surg', title: wrapBvWords('มีปัญหาสายตาอื่นๆ /', 'เคยผ่าตัดตาในอดีต') },
        { id: 'bvHx_anticoag', value: 'anticoag_antiplatelet', title: wrapBvWords('ใช้ยาต้านการแข็งตัว', 'ของเลือด /', 'ยาต้านเกล็ดเลือด'), desc: 'เช่น Warfarin (วาร์ฟาริน), Aspirin (แอสไพริน), Clopidogrel (Plavix), Rivaroxaban (Xarelto)' },
        { value: 'unsure_meds', title: wrapBvWords('ไม่แน่ใจชื่อยา', 'ประจำตัวที่ใช้') }
      ], { name: 'bvMedicalHx', onchange: "handleBvItemChange(this, 'bvHxNone'); syncBvHxBranches()" })}
      <div id="bvPastEyeWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvPastEyeText" class="block text-xs font-semibold text-slate-700">ระบุปัญหาสายตาเดิมหรือประวัติผ่าตัดตาในอดีต</label>
        <input type="text" id="bvPastEyeText" placeholder="เช่น สายตาสั้น/ยาว/เอียง ต้อกระจก ยิงเลเซอร์จอตา หรือเคยผ่าตัดตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="bvAnticoagWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvAnticoagText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือดที่ใช้</label>
        <input type="text" id="bvAnticoagText" placeholder="เช่น Warfarin 3 mg, Aspirin 81 mg, Plavix..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.2 Prior Care (User comments 5 & 6: การดูแลเบื้องต้น only artificial_tears & other_eye_drops) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderBvSysHeader({ icon: 'pill', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', title: '3.2 การดูแลเบื้องต้น', noneId: 'bvCareNone', noneLabel: 'ยังไม่ได้ใช้ยาหรือรักษาใดๆ', noneOnchange: "handleBvNoneToggle(this, 'bvPriorCare', syncBvCareBranches)" })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'artificial_tears', title: wrapBvWords('หยอดน้ำตาเทียม') },
        { id: 'bvCare_otherDrop', value: 'other_eye_drops', title: wrapBvWords('หยอดยาหยอดตาอื่น') }
      ], { name: 'bvPriorCare', onchange: "handleBvItemChange(this, 'bvCareNone'); syncBvCareBranches()" })}
      <div id="bvOtherDropWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvOtherDropText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาหยอดตาอื่นที่ใช้ (ถ้าทราบ)</label>
        <input type="text" id="bvOtherDropText" placeholder="เช่น ยาหยอดตาต้อหิน ยาฆ่าเชื้อ หรือยาซื้อเองจากร้านยา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.3 Female Pregnancy Section (C-AP13: hidden initially, female only) -->
    <div id="bvFemaleSection" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderBvSysHeader({ icon: 'calendar', iconBg: 'bg-pink-100', iconColor: 'text-pink-600', title: '3.3 ประวัติสตรี', noneId: 'bvPreg_none', noneLabel: 'ไม่ได้ตั้งครรภ์', noneOnchange: 'handleBvPregStatusChange()', toggleKind: 'radio', toggleName: 'bvPregnancyStatus', toggleValue: 'not_pregnant' })}
      ${renderBvGrid('grid-cols-1 sm:grid-cols-2', [
        { id: 'bvPreg_active', value: 'pregnant', title: wrapBvWords('กำลังตั้งครรภ์') },
        { value: 'postpartum_6w', title: wrapBvWords('เพิ่งคลอดบุตร', 'ไม่เกิน 6 สัปดาห์') },
        { value: 'suspected_missed', title: wrapBvWords('ขาดประจำเดือน /', 'สงสัยตั้งครรภ์') },
        { value: 'menopause_hysterectomy', title: wrapBvWords('วัยหมดประจำเดือน /', 'ผ่าตัดมดลูก') },
        { value: 'unknown', title: wrapBvWords('ไม่ทราบ') }
      ], { kind: 'radio', name: 'bvPregnancyStatus', onchange: 'handleBvPregStatusChange()' })}
      <div id="bvPregWeekWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="bvPregWeeksText" class="block text-xs font-semibold text-slate-700">ระบุอายุครรภ์โดยประมาณ (สัปดาห์หรือเดือน)</label>
        <input type="text" id="bvPregWeeksText" placeholder="เช่น 34 สัปดาห์ หรือ 8 เดือน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.4 Additional Notes -->
    <div class="pt-4 border-t border-slate-100 space-y-1.5">
      <label for="bvOtherSymptomsFree" class="block text-xs sm:text-sm font-bold text-slate-800">3.4 ข้อมูลเพิ่มเติมสำหรับแพทย์ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
      <textarea id="bvOtherSymptomsFree" rows="2" placeholder="พิมพ์อาการหรือรายละเอียดอื่นๆ ที่ต้องการแจ้งแพทย์เพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"></textarea>
    </div>
  </div>
</div>`;

function getBvCheckedValues(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value).filter(Boolean);
}

function getBvRadioValue(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function setBvCheckboxValues(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const set = new Set(Array.isArray(vals) ? vals : []);
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = set.has(el.value); });
}

function setBvRadioValue(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = Boolean(val && el.value === val); });
}

function clearBvDomBlock(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(cb => { cb.checked = false; });
  el.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(ti => { ti.value = ''; });
}

function setBvBlockVisible(id, show, clearOnHide = true) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  if (show) el.classList.remove('hidden');
  else {
    el.classList.add('hidden');
    if (clearOnHide) clearBvDomBlock(el);
  }
}

function isBvFemaleTitle(t) {
  if (typeof t === 'boolean') return t;
  const s = (t && typeof t === 'object') ? (t.isFemale !== undefined ? t.isFemale : (t.title || t.gender || '')) : (t || '');
  if (typeof s === 'boolean') return s;
  if (s === 'หญิง' || s === 'female') return true;
  if (s === 'ชาย' || s === 'male') return false;
  const domTitle = (typeof document !== 'undefined') ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(String(s || domTitle));
}

function syncBvFemaleSection(isFem) {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('bvFemaleSection');
  if (!sec) return;
  if (isFem) {
    sec.classList.remove('hidden');
    handleBvPregStatusChange();
  } else {
    sec.classList.add('hidden');
    clearBvDomBlock(sec);
    setBvBlockVisible('bvPregWeekWrap', false);
  }
}

function handleBvTimeUnknownChange() {
  const unk = Boolean(document.getElementById('bvTimeUnknown')?.checked);
  const wrap = document.getElementById('bvTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) { const tm = document.getElementById('bvLastNormalTime'); if (tm) tm.value = ''; }
}

function handleBvOnsetChange() {
  const onset = getBvRadioValue('bvOnsetPattern');
  setBvBlockVisible('bvTransientDurWrap', onset === 'transient');
}

function handleBvVisionPatternChange() {
  const pats = new Set(getBvCheckedValues('bvVisionPatterns'));
  setBvBlockVisible('bvDiplopiaWrap', pats.has('diplopia'));
}

function syncBvTriggerBranches() {
  const trigs = new Set(getBvCheckedValues('bvTriggers'));
  setBvBlockVisible('bvTraumaWrap', trigs.has('head_eye_trauma'));
  setBvBlockVisible('bvProcWrap', trigs.has('recent_eye_proc'));
  setBvBlockVisible('bvMethanolWrap', trigs.has('methanol_chemical'));
  setBvBlockVisible('bvNewDropWrap', trigs.has('new_eye_drops'));
}

function syncBvPainBranch() {
  const sx = new Set(getBvCheckedValues('bvOcularSx'));
  const showPain = sx.has('eye_pain');
  setBvBlockVisible('bvPainBranch', showPain);
  if (!showPain) clearBvPainScore();
}

function syncBvHxBranches() {
  const hx = new Set(getBvCheckedValues('bvMedicalHx'));
  setBvBlockVisible('bvPastEyeWrap', hx.has('other_refractive_past_surg'));
  setBvBlockVisible('bvAnticoagWrap', hx.has('anticoag_antiplatelet'));
}

function syncBvCareBranches() {
  const care = new Set(getBvCheckedValues('bvPriorCare'));
  setBvBlockVisible('bvOtherDropWrap', care.has('other_eye_drops'));
}

function handleBvPregStatusChange() {
  const st = getBvRadioValue('bvPregnancyStatus');
  setBvBlockVisible('bvPregWeekWrap', st === 'pregnant');
}

function setBvPainScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10) return;
  bvPainScoreTouched = true;
  const badge = document.getElementById('bvPainScoreBadge');
  if (badge) {
    badge.textContent = `ระดับความปวดตา: ${num}/10`;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-100 text-xs font-bold text-sky-800';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-bv-pain]').forEach(btn => {
      const active = Number(btn.getAttribute('data-bv-pain')) === num;
      btn.classList.toggle('border-medical-500', active);
      btn.classList.toggle('bg-sky-50', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-medical-300', active);
    });
  }
}

function clearBvPainScore() {
  bvPainScoreTouched = false;
  const badge = document.getElementById('bvPainScoreBadge');
  if (badge) {
    badge.textContent = '⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-bv-pain]').forEach(btn => {
      btn.classList.remove('border-medical-500', 'bg-sky-50', 'ring-2', 'ring-medical-300');
    });
  }
}

function getBvTouchedPainScore() {
  if (!bvPainScoreTouched || typeof document === 'undefined') return null;
  const active = document.querySelector('[data-bv-pain].border-medical-500');
  return active ? Number(active.getAttribute('data-bv-pain')) : null;
}

function handleBvNoneToggle(noneCb, groupName, afterFn) {
  if (noneCb && noneCb.checked && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(cb => { cb.checked = false; });
  }
  if (typeof afterFn === 'function') afterFn();
}

function handleBvItemChange(itemCb, noneId) {
  if (itemCb && itemCb.checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function painScoreBvOrNull(val) {
  return (val !== null && val !== undefined && val !== '') ? Number(val) : null;
}

function calcBvDurationHours(val, unit) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (unit === 'minutes') return num / 60;
  if (unit === 'hours') return num;
  if (unit === 'days') return num * 24;
  if (unit === 'weeks') return num * 24 * 7;
  if (unit === 'months') return num * 24 * 30;
  if (unit === 'years') return num * 24 * 365;
  return null;
}

function resetBvForm() {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('blurredVisionQuestionnaireSection');
  if (sec) clearBvDomBlock(sec);
  const unitEl = document.getElementById('bvDurationUnit');
  if (unitEl) unitEl.value = 'hours';
  const tmWrap = document.getElementById('bvTimeWrap');
  if (tmWrap) tmWrap.classList.remove('hidden');
  clearBvPainScore();
  handleBvOnsetChange();
  handleBvVisionPatternChange();
  syncBvTriggerBranches();
  syncBvPainBranch();
  syncBvHxBranches();
  syncBvCareBranches();
  syncBvFemaleSection(false);
}

function collectBvClinicalData(isFem) {
  const eyeSide = getBvRadioValue('bvEyeSide');
  const durationVal = (document.getElementById('bvDurationVal')?.value || '').trim();
  const durationUnit = document.getElementById('bvDurationUnit')?.value || 'hours';
  const timeUnknown = Boolean(document.getElementById('bvTimeUnknown')?.checked);
  const lastNormalTime = timeUnknown ? '' : (document.getElementById('bvLastNormalTime')?.value || '').trim();

  const onsetPattern = getBvRadioValue('bvOnsetPattern');
  const transientDuration = onsetPattern === 'transient' ? getBvRadioValue('bvTransientDuration') : '';

  const visionPatterns = getBvCheckedValues('bvVisionPatterns');
  const diplopiaCover = visionPatterns.includes('diplopia') ? getBvRadioValue('bvDiplopiaCover') : '';

  const triggerNone = Boolean(document.getElementById('bvTriggerNone')?.checked);
  const triggers = getBvCheckedValues('bvTriggers');
  const traumaText = (document.getElementById('bvTraumaText')?.value || '').trim();
  const procTiming = triggers.includes('recent_eye_proc') ? getBvRadioValue('bvProcTiming') : '';
  const procNameText = (document.getElementById('bvProcNameText')?.value || '').trim();
  const methanolText = (document.getElementById('bvMethanolText')?.value || '').trim();
  const newDropText = (document.getElementById('bvNewDropText')?.value || '').trim();

  const ocularSxNone = Boolean(document.getElementById('bvOcularSxNone')?.checked);
  const ocularSx = getBvCheckedValues('bvOcularSx');
  const painChars = ocularSx.includes('eye_pain') ? getBvCheckedValues('bvPainChar') : [];
  const painScore = ocularSx.includes('eye_pain') ? getBvTouchedPainScore() : null;

  const neuroSxNone = Boolean(document.getElementById('bvNeuroNone')?.checked);
  const neuroSx = getBvCheckedValues('bvNeuroSx');

  const systemicSxNone = Boolean(document.getElementById('bvSystemicNone')?.checked);
  const systemicSx = getBvCheckedValues('bvSystemicSx');

  const medicalHxNone = Boolean(document.getElementById('bvHxNone')?.checked);
  const medicalHx = getBvCheckedValues('bvMedicalHx');
  const pastEyeText = (document.getElementById('bvPastEyeText')?.value || '').trim();
  const anticoagText = (document.getElementById('bvAnticoagText')?.value || '').trim();

  const priorCareNone = Boolean(document.getElementById('bvCareNone')?.checked);
  const priorCare = getBvCheckedValues('bvPriorCare');
  const otherDropText = (document.getElementById('bvOtherDropText')?.value || '').trim();

  const pregnancyStatus = isFem ? getBvRadioValue('bvPregnancyStatus') : '';
  const pregWeeksText = (isFem && pregnancyStatus === 'pregnant') ? (document.getElementById('bvPregWeeksText')?.value || '').trim() : '';
  const otherSymptomsFree = (document.getElementById('bvOtherSymptomsFree')?.value || '').trim();

  return {
    eyeSide, durationVal, durationUnit, timeUnknown, lastNormalTime,
    onsetPattern, transientDuration, visionPatterns, diplopiaCover,
    triggerNone, triggers, traumaText, procTiming, procNameText, methanolText, newDropText,
    ocularSxNone, ocularSx, painChars, painScore,
    neuroSxNone, neuroSx, systemicSxNone, systemicSx,
    medicalHxNone, medicalHx, pastEyeText, anticoagText,
    priorCareNone, priorCare, otherDropText,
    pregnancyStatus, pregWeeksText, otherSymptomsFree
  };
}

function hydrateBvFormFields(p) {
  setBvRadioValue('bvEyeSide', p.eyeSide || '');
  const durEl = document.getElementById('bvDurationVal');
  if (durEl) durEl.value = (p.durationVal !== undefined && p.durationVal !== null && p.durationVal !== '') ? String(p.durationVal) : '';
  const unitEl = document.getElementById('bvDurationUnit');
  if (unitEl) unitEl.value = p.durationUnit || 'hours';
  const tmUnk = document.getElementById('bvTimeUnknown');
  if (tmUnk) tmUnk.checked = Boolean(p.timeUnknown);
  handleBvTimeUnknownChange();
  const tmEl = document.getElementById('bvLastNormalTime');
  if (tmEl && !p.timeUnknown) tmEl.value = p.lastNormalTime || '';

  setBvRadioValue('bvOnsetPattern', p.onsetPattern || '');
  handleBvOnsetChange();
  setBvRadioValue('bvTransientDuration', p.transientDuration || '');

  setBvCheckboxValues('bvVisionPatterns', p.visionPatterns);
  handleBvVisionPatternChange();
  setBvRadioValue('bvDiplopiaCover', p.diplopiaCover || '');

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  const trNone = document.getElementById('bvTriggerNone');
  if (trNone) trNone.checked = Boolean(p.triggerNone);
  setBvCheckboxValues('bvTriggers', p.triggers);
  setVal('bvTraumaText', p.traumaText);
  setBvRadioValue('bvProcTiming', p.procTiming || '');
  setVal('bvProcNameText', p.procNameText);
  setVal('bvMethanolText', p.methanolText);
  setVal('bvNewDropText', p.newDropText);
  syncBvTriggerBranches();

  const ocNone = document.getElementById('bvOcularSxNone');
  if (ocNone) ocNone.checked = Boolean(p.ocularSxNone);
  setBvCheckboxValues('bvOcularSx', p.ocularSx);
  syncBvPainBranch();
  setBvCheckboxValues('bvPainChar', p.painChars);
  if (p.painScore !== undefined && p.painScore !== null && p.painScore !== '') setBvPainScore(p.painScore);
  else clearBvPainScore();

  const nrNone = document.getElementById('bvNeuroNone');
  if (nrNone) nrNone.checked = Boolean(p.neuroSxNone);
  setBvCheckboxValues('bvNeuroSx', p.neuroSx);

  const syNone = document.getElementById('bvSystemicNone');
  if (syNone) syNone.checked = Boolean(p.systemicSxNone);
  setBvCheckboxValues('bvSystemicSx', p.systemicSx);

  const hxNone = document.getElementById('bvHxNone');
  if (hxNone) hxNone.checked = Boolean(p.medicalHxNone);
  setBvCheckboxValues('bvMedicalHx', p.medicalHx);
  setVal('bvPastEyeText', p.pastEyeText);
  setVal('bvAnticoagText', p.anticoagText);
  syncBvHxBranches();

  const careNone = document.getElementById('bvCareNone');
  if (careNone) careNone.checked = Boolean(p.priorCareNone);
  setBvCheckboxValues('bvPriorCare', p.priorCare);
  setVal('bvOtherDropText', p.otherDropText);
  syncBvCareBranches();

  const isFem = isBvFemaleTitle(p.gender === 'หญิง' ? 'หญิง' : p.gender);
  syncBvFemaleSection(isFem);
  if (isFem) {
    setBvRadioValue('bvPregnancyStatus', p.pregnancyStatus || '');
    setVal('bvPregWeeksText', p.pregWeeksText);
    handleBvPregStatusChange();
  }
  setVal('bvOtherSymptomsFree', p.otherSymptomsFree);
}

function evaluateBvRedFlags(p) {
  const rfs = [];
  const vis = new Set(p.visionPatterns || []);
  const trig = new Set(p.triggers || []);
  const ocular = new Set(p.ocularSx || []);
  const painChars = new Set(p.painChars || []);
  const neuro = new Set(p.neuroSx || []);
  const sys = new Set(p.systemicSx || []);
  const painNum = painScoreBvOrNull(p.painScore);
  const ageNum = Number(p.age);
  const durHours = calcBvDurationHours(p.durationVal, p.durationUnit);
  const acuteOnset = p.onsetPattern === 'sudden' || p.onsetPattern === 'subacute' || p.onsetPattern === 'transient' || (durHours !== null && durHours <= 72);
  const within4_5h = durHours !== null && durHours <= 4.5 && (p.onsetPattern === 'sudden' || p.onsetPattern === 'transient');

  // 1. Acute Stroke / Posterior Circulation / CN III Palsy / Pituitary Apoplexy
  const cn3Palsy = ocular.has('ptosis') && (vis.has('diplopia') || ocular.has('restricted_move'));
  const acuteHemianopia = vis.has('hemianopia') && acuteOnset;
  if (neuro.size > 0 || acuteHemianopia || cn3Palsy) {
    const bits = [...neuro].map(k => BV_LABELS.neuroSx[k] || k);
    if (acuteHemianopia) bits.push('มองไม่เห็นครึ่งซีกเฉียบพลัน');
    if (cn3Palsy) bits.push('หนังตาตกร่วมกับภาพซ้อน/กลอกตาจำกัด');
    rfs.push({
      key: 'rf_bv_stroke_cn3_pituitary',
      textTh: `สงสัยหลอดเลือดสมองเฉียบพลัน / CN III Palsy / Pituitary Apoplexy (Code Stroke Watch): ${bits.join(', ')}`,
      risk: 'Critical Emergency (ESI 1-2)',
      triageLevel: 1
    });
  }

  // 2. CRAO / Amaurosis Fugax
  if (vis.has('complete_loss') || p.onsetPattern === 'sudden' || p.onsetPattern === 'transient') {
    const winStr = within4_5h ? ' [Golden Window ≤ 4.5 ชม.]' : '';
    rfs.push({
      key: 'rf_bv_crao_amaurosis_fugax',
      textTh: `สงสัยหลอดเลือดแดงจอประสาทตาอุดตัน / TIA ทางตา (CRAO / Amaurosis Fugax${winStr})`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 3. Retinal Detachment / Vitreous Hemorrhage
  if (vis.has('curtain_shadow') || (vis.has('floaters_moving') && vis.has('flashes'))) {
    rfs.push({
      key: 'rf_bv_retinal_detachment',
      textTh: 'สงสัยจอประสาทตาลอก หรือเลือดออกในน้ำวุ้นตา (Retinal Detachment / Vitreous Hemorrhage)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 4. Giant Cell Arteritis (Age >= 50)
  const gcaSymptoms = sys.has('temple_jaw_pain') || sys.has('shoulder_neck_hip_stiff') || sys.has('fever_weight_loss');
  if (Number.isFinite(ageNum) && ageNum >= 50 && gcaSymptoms && acuteOnset) {
    rfs.push({
      key: 'rf_bv_giant_cell_arteritis',
      textTh: 'สงสัยหลอดเลือดขมับอักเสบ (Giant Cell Arteritis — Urgent ESR/CRP & High-Dose Steroid Consideration)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 5. Methanol / Toxic Optic Neuropathy
  if (trig.has('methanol_chemical')) {
    rfs.push({
      key: 'rf_bv_methanol_toxicity',
      textTh: `สงสัยพิษเมทานอลหรือสารพิษทำลายเส้นประสาทตา (Toxic Optic Neuropathy / Acidosis Watch)${p.methanolText ? `: ${p.methanolText}` : ''}`,
      risk: 'Critical Emergency (ESI 1-2)',
      triageLevel: 1
    });
  }

  // 6. Acute Angle-Closure Glaucoma / Endophthalmitis / Ocular Trauma
  const severeEyePain = (painNum !== null && painNum >= 7) || painChars.has('throbbing_orbital');
  const glaucomaHit = vis.has('halos') && (ocular.has('eye_pain') || ocular.has('red_eye') || sys.has('nausea') || sys.has('vomiting'));
  const postOpHit = trig.has('recent_eye_proc');
  const traumaHit = trig.has('head_eye_trauma');
  if (glaucomaHit || (severeEyePain && (ocular.has('red_eye') || sys.has('nausea') || sys.has('vomiting'))) || postOpHit || traumaHit) {
    const reasons = [];
    if (glaucomaHit || severeEyePain) reasons.push('สงสัยต้อหินมุมปิดเฉียบพลัน');
    if (postOpHit) reasons.push('ตามัวหลังผ่าตัด/ฉีดยาเข้าลูกตา (Endophthalmitis Watch)');
    if (traumaHit) reasons.push('ตามัวหลังอุบัติเหตุศีรษะ/ตา');
    rfs.push({
      key: 'rf_bv_glaucoma_postop_trauma',
      textTh: `ภาวะฉุกเฉินทางตาร่วมกับตามัว: ${reasons.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 7. Preeclampsia with Severe Features
  const isFem = isBvFemaleTitle(p.gender === 'หญิง' ? 'หญิง' : p.gender);
  const pregRiskState = p.pregnancyStatus === 'pregnant' || p.pregnancyStatus === 'postpartum_6w';
  if (isFem && pregRiskState) {
    const severeFeatures = neuro.has('thunderclap_headache') || sys.has('epigastric_ruq_pain') || vis.has('flashes') || vis.has('overall_blur') || vis.has('complete_loss');
    if (severeFeatures) {
      rfs.push({
        key: 'rf_bv_preeclampsia_severe',
        textTh: 'สงสัยภาวะครรภ์เป็นพิษรุนแรงในหญิงตั้งครรภ์/หลังคลอด (Preeclampsia with Severe Features — STAT BP & MgSO4 Watch)',
        risk: 'Critical Emergency (ESI 1-2)',
        triageLevel: 1
      });
    }
  }

  // 8. Optic Neuritis / Binocular Diplopia / Hypoglycemia
  const opticNeuritis = acuteOnset && (painChars.has('worse_eye_move') || (vis.has('color_distortion') && p.onsetPattern !== 'chronic'));
  const binocularDiplopia = vis.has('diplopia') && p.diplopiaCover === 'resolves_monocular';
  const hypoWatch = sys.has('hypoglycemia_sx');
  if (opticNeuritis || binocularDiplopia || hypoWatch) {
    const reasons = [];
    if (opticNeuritis) reasons.push('เส้นประสาทตาอักเสบ (ปวดเวลากลอกตา/สีซีด)');
    if (binocularDiplopia) reasons.push('ภาพซ้อนสองตาเฉียบพลัน (Binocular Diplopia)');
    if (hypoWatch) reasons.push('อาการน้ำตาลในเลือดต่ำร่วมกับตามัว (Stat DTX)');
    rfs.push({
      key: 'rf_bv_neuritis_diplopia_hypo',
      textTh: `ภาวะต้องประเมินเร่งด่วน: ${reasons.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  return rfs;
}

function buildBvClinicalReport(p) {
  const sideTh = BV_LABELS.side[p.eyeSide] || 'ไม่ได้ระบุ';
  const durTh = p.durationVal ? `${p.durationVal} ${BV_LABELS.durationUnit[p.durationUnit] || 'ชั่วโมง'}` : 'ไม่ได้ระบุ';
  const timeTh = p.timeUnknown ? 'จำเวลาไม่ได้' : (p.lastNormalTime || 'ไม่ได้ระบุ');
  let onsetTh = BV_LABELS.onset[p.onsetPattern] || 'ไม่ได้ระบุ';
  if (p.onsetPattern === 'transient' && p.transientDuration) onsetTh += ` (ครั้งละ ${BV_LABELS.transientDuration[p.transientDuration] || p.transientDuration})`;

  const visList = (p.visionPatterns || []).map(k => {
    let lbl = BV_LABELS.visionPattern[k] || k;
    if (k === 'diplopia' && p.diplopiaCover) lbl += ` (${BV_LABELS.diplopiaCoverTest[p.diplopiaCover] || p.diplopiaCover})`;
    return lbl;
  });

  const positives = [];
  const negatives = [];

  if (p.triggerNone) negatives.push('ไม่มีเหตุการณ์นำก่อนมีอาการ (ไม่ได้บาดเจ็บ ไม่ได้เพิ่งผ่าตัดตา ไม่ได้ดื่มสุราเถื่อน)');
  else (p.triggers || []).forEach(k => {
    let lbl = BV_LABELS.trigger[k] || k;
    if (k === 'head_eye_trauma' && p.traumaText) lbl += ` (${p.traumaText})`;
    if (k === 'recent_eye_proc') {
      const ps = [p.procTiming ? BV_LABELS.procTiming[p.procTiming] || p.procTiming : '', p.procNameText].filter(Boolean);
      if (ps.length) lbl += ` (${ps.join(' - ')})`;
    }
    if (k === 'methanol_chemical' && p.methanolText) lbl += ` (${p.methanolText})`;
    if (k === 'new_eye_drops' && p.newDropText) lbl += ` (${p.newDropText})`;
    positives.push(lbl);
  });

  if (p.ocularSxNone) negatives.push('ไม่มีอาการปวดตา ตาแดง แพ้แสง หรือหนังตาตกร่วมด้วย');
  else (p.ocularSx || []).forEach(k => {
    let lbl = BV_LABELS.ocularSx[k] || k;
    if (k === 'eye_pain') {
      const bits = [...(p.painChars || []).map(c => BV_LABELS.painChar[c] || c)];
      if (p.painScore !== null && p.painScore !== undefined && p.painScore !== '') bits.push(`ระดับความปวด ${p.painScore}/10`);
      if (bits.length) lbl += ` (${bits.join(', ')})`;
    }
    positives.push(lbl);
  });

  if (p.neuroSxNone) negatives.push('ไม่มีปากเบี้ยว พูดไม่ชัด แขนขาอ่อนแรง เดินเซ หรือซึมสับสน');
  else (p.neuroSx || []).forEach(k => positives.push(BV_LABELS.neuroSx[k] || k));

  if (p.systemicSxNone) negatives.push('ไม่มีคลื่นไส้ อาเจียน ปวดขมับ ไข้ร่วมกับน้ำหนักลด หรือจุกแน่นลิ้นปี่');
  else (p.systemicSx || []).forEach(k => positives.push(BV_LABELS.systemicSx[k] || k));

  if (p.medicalHxNone) negatives.push('ไม่มีประวัติโรคประจำตัวทางตาหรือใช้ยาละลายลิ่มเลือดในหมวดนี้');
  else (p.medicalHx || []).forEach(k => {
    let lbl = BV_LABELS.medicalHx[k] || k;
    if (k === 'other_refractive_past_surg' && p.pastEyeText) lbl += ` (${p.pastEyeText})`;
    if (k === 'anticoag_antiplatelet' && p.anticoagText) lbl += ` (${p.anticoagText})`;
    positives.push(lbl);
  });

  if (p.priorCareNone) negatives.push('ยังไม่ได้ใช้ยาหยอดตาหรือการรักษาใดๆ มาก่อน');
  else (p.priorCare || []).forEach(k => {
    let lbl = BV_LABELS.priorCare[k] || k;
    if (k === 'other_eye_drops' && p.otherDropText) lbl += ` (${p.otherDropText})`;
    positives.push(lbl);
  });

  const posOut = positives.length ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  const negOut = negatives.length ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const isFem = isBvFemaleTitle(p.gender === 'หญิง' ? 'หญิง' : p.gender);
  let femaleLine = '';
  if (isFem) {
    let pregTh = p.pregnancyStatus ? (BV_LABELS.pregnancyStatus[p.pregnancyStatus] || 'ไม่แน่ใจสถานะการตั้งครรภ์') : 'ไม่ได้ระบุ';
    if (p.pregnancyStatus === 'pregnant' && p.pregWeeksText) pregTh += ` (${p.pregWeeksText})`;
    femaleLine = `\n• ประวัติสตรี: ${pregTh}`;
  }

  const rfs = evaluateBvRedFlags(p);
  const ageDisplay = (p.age !== undefined && p.age !== null && p.age !== '') ? `${p.age} ปี` : 'ไม่ระบุอายุ';
  const hospLabelMap = { self: 'ตอบเอง / ไม่มีประวัติใน รพ.', additional: 'ซักประวัติเพิ่มเติม', hpi_only: 'เพิ่มเฉพาะ HPI', unspecified: 'ไม่ได้ระบุ' };
  const hospLabel = hospLabelMap[p.hospRecordStatus] || 'ไม่ได้ระบุ';
  const docNotes = p.doctor_notes || {};
  const medsText = (!p.currentMeds || p.currentMeds === 'ไม่ได้ระบุ') ? 'ไม่ได้ระบุ' : p.currentMeds;
  const udArr = Array.isArray(p.underlying) ? p.underlying : [];
  const udExplicitDeny = udArr.some(u => u && (u.includes('ปฏิเสธ') || u === 'ไม่มี' || u === 'ไม่มีโรคประจำตัว'));
  const filteredUd = udArr.filter(u => u && !u.includes('ปฏิเสธ') && u !== 'ไม่มี' && u !== 'ไม่มีโรคประจำตัว');
  const udText = filteredUd.length > 0
    ? filteredUd.join(', ')
    : ((p.hospRecordStatus === 'self' || p.hospRecordStatus === 'additional' || udExplicitDeny) ? 'ปฏิเสธ' : 'ไม่ได้ระบุ');
  const allergyText = (!p.drugAllergy || p.drugAllergy === 'ไม่ได้ระบุ')
    ? 'ไม่ได้ระบุ'
    : ((p.drugAllergy.includes('ปฏิเสธ') || p.drugAllergy === 'ไม่มี') ? 'ปฏิเสธ' : p.drugAllergy);
  const calcEsi = p.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4);

  const rapidLines = [
    `[Chief Complaint (CC)]`,
    `ตาเบลอ / มองไม่เห็น / มองไม่ชัด (${ageDisplay}, ${sideTh}) มาด้วยอาการเมื่อ ${durTh} (เวลาปกติล่าสุด: ${timeTh})`,
    ``,
    `[History of Present Illness (HPI)]`,
    `• ข้างที่มีอาการ: ${sideTh} | การเริ่มต้น: ${onsetTh}`,
    `• ลักษณะความผิดปกติของการมองเห็น: ${visList.length ? visList.join(', ') : 'ไม่ได้ระบุ'}${femaleLine}`
  ];
  if (p.otherSymptomsFree) rapidLines.push(`• ข้อมูลเพิ่มเติมจากผู้ป่วย: ${p.otherSymptomsFree}`);
  rapidLines.push(``);
  rapidLines.push(`• Pertinent Positives:\n${posOut.map(x => `  - ${x}`).join('\n')}`);
  rapidLines.push(``);
  rapidLines.push(`• Pertinent Negatives:\n${negOut.map(x => `  - ${x}`).join('\n')}`);
  rapidLines.push(``);
  rapidLines.push(`[Past Medical History & Medications]`);
  rapidLines.push(`• สถานะประวัติ ${typeof getHospitalShortNameTh === 'function' ? getHospitalShortNameTh() : 'รพ.ราชบุรี'}: ${hospLabel}`);
  rapidLines.push(`• โรคประจำตัว (U/D): ${udText}`);
  rapidLines.push(`• ยาประจำตัว (Current Meds): ${medsText}`);
  rapidLines.push(`• ประวัติแพ้ยา/แพ้อาหาร (Allergies): ${allergyText}`);
  rapidLines.push(``);
  rapidLines.push(`[Emergency Risk Assessment (Red Flags)]`);
  rapidLines.push(rfs.length > 0
    ? `🚩 RED FLAGS DETECTED:\n${rfs.map(rf => `  * ${rf.textTh}\n    ความเสี่ยง: ${rf.risk}`).join('\n')}`
    : '✓ ไม่พบสัญญาณเตือนวิกฤตเฉพาะหน้า (Low-Risk)');
  rapidLines.push(`• ESI Triage Level: ESI ${calcEsi}`);
  rapidLines.push(``);
  rapidLines.push(`[Doctor's Clinical Addendum & Exam]`);
  rapidLines.push(`• ประวัติเพิ่มเติม/แก้ไขโดยแพทย์: ${docNotes.additional_hpi || '-'}`);
  rapidLines.push(`• สัญญาณชีพและการตรวจร่างกาย: ${docNotes.physical_exam || '-'}`);
  rapidLines.push(`• การวินิจฉัยเบื้องต้น (Impression): ${docNotes.preliminary_dx || '-'}`);
  rapidLines.push(`• แผนการรักษา (Plan/Orders): ${docNotes.plan || '-'}`);

  const rapid = p.custom_rapid_note || rapidLines.join('\n');

  const narrParts = [
    `ผู้ป่วย ${p.name || 'ไม่ระบุชื่อ'} (${ageDisplay}) มาด้วยอาการสำคัญ ตาเบลอ / มองไม่เห็น / มองไม่ชัด (${sideTh}) เป็นมา ${durTh} (เวลาปกติล่าสุด: ${timeTh})`,
    `รูปแบบการเริ่มต้น: ${onsetTh}`,
    `ลักษณะภาพที่ผิดปกติ: ${visList.length ? visList.join(', ') : 'ไม่ได้ระบุ'}`
  ];
  if (isFem && p.pregnancyStatus) narrParts.push(`ประวัติสตรี: ${BV_LABELS.pregnancyStatus[p.pregnancyStatus] || p.pregnancyStatus}${p.pregWeeksText ? ` (${p.pregWeeksText})` : ''}`);
  if (positives.length) narrParts.push(`อาการและประวัติสำคัญที่พบ: ${positives.join(', ')}`);
  if (negatives.length) narrParts.push(`อาการ/ประวัติที่ปฏิเสธ: ${negatives.join(', ')}`);
  if (p.otherSymptomsFree) narrParts.push(`ข้อมูลเพิ่มเติม: ${p.otherSymptomsFree}`);
  narrParts.push(`โรคประจำตัว: ${udText} | ยาประจำตัว: ${medsText} | ประวัติแพ้ยา: ${allergyText}`);
  if (rfs.length > 0) narrParts.push(`[แจ้งเตือนวิกฤต]: ${rfs.map(rf => rf.textTh).join('; ')}`);
  if (docNotes.additional_hpi) narrParts.push(`Doctor Addendum: ${docNotes.additional_hpi}`);

  const narrative = p.custom_narrative_note || narrParts.join(' — ');

  return {
    rapid,
    narrative,
    positives: posOut,
    negatives: negOut,
    json: {
      '$schema': 'https://json-schema.org/draft/2020-12/schema',
      encounter: {
        hospital_site: (typeof getHospitalNameEn === 'function' ? getHospitalNameEn() : 'Ratchaburi Hospital'),
        queue_id: p.queue_number || null,
        hn: p.hn || null,
        patient_name: p.name || null,
        age: p.age !== undefined && p.age !== '' ? p.age : null,
        gender: p.gender || null,
        chief_complaint: 'blurred_vision',
        triage_urgency_flag: rfs.length > 0,
        calculated_triage_level: calcEsi,
        red_flags_count: rfs.length
      },
      blurred_vision_profile: {
        eye_side: p.eyeSide || 'unspecified',
        duration: durTh,
        last_normal_time: timeTh,
        onset_pattern: p.onsetPattern || 'unspecified',
        vision_patterns: p.visionPatterns || [],
        triggers: p.triggers || []
      },
      clinical_symptoms: {
        pertinent_positives: posOut,
        pertinent_negatives: negOut
      },
      red_flags_detected: rfs.map(rf => ({ code: rf.key, label: rf.textTh, clinical_risk: rf.risk })),
      doctor_clinical_addendum: docNotes
    }
  };
}

registerCcModule({
  id: 'blurred_vision',
  recordCc: 'blurred_vision',
  sectionDomId: 'blurredVisionQuestionnaireSection',
  titleTh: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
  titleEn: 'Blurred vision / Vision loss',
  icon: 'eye-off',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  timeFields: ['bvLastNormalTime'],
  doctorCcBadgeHtml: '<i data-lucide="eye-off" class="w-3.5 h-3.5 mr-1 text-medical-600"></i> CC: ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
  formHtml: BV_FORM_HTML,
  algorithm: {
    id: 'blurred_vision',
    schemaCode: 'blurred_vision',
    titleTh: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
    titleEn: 'Blurred vision / Vision loss',
    triageLevelRules: [
      { level: 1, criteria: 'Acute stroke deficit / hemianopia / CN III palsy, methanol toxicity, or preeclampsia with severe features' },
      { level: 2, criteria: 'Sudden vision loss (CRAO/amaurosis fugax), retinal detachment/vitreous hemorrhage, GCA (>=50y), acute angle-closure glaucoma/post-op/trauma, optic neuritis/binocular diplopia/hypoglycemia' },
      { level: 4, criteria: 'Chronic gradual painless visual blur (e.g., cataract/refractive error) with zero red flags' }
    ]
  },
  branchIds: [
    'bvTransientDurWrap', 'bvDiplopiaWrap', 'bvTraumaWrap', 'bvProcWrap', 'bvMethanolWrap',
    'bvNewDropWrap', 'bvPainBranch', 'bvPastEyeWrap', 'bvAnticoagWrap', 'bvOtherDropWrap',
    'bvFemaleSection', 'bvPregWeekWrap'
  ],
  onTitleChange(arg) { syncBvFemaleSection(isBvFemaleTitle(arg)); },
  onSelectForm() { syncBvFemaleSection(isBvFemaleTitle()); },
  onActivate(patient) { syncBvFemaleSection(patient ? isBvFemaleTitle(patient.gender === 'หญิง' ? 'หญิง' : patient.gender) : isBvFemaleTitle()); },
  resetForm() { resetBvForm(); },
  clearForm() { resetBvForm(); },

  collectIntake(ctx = {}) {
    const name = ctx.patientName || (typeof document !== 'undefined' ? document.getElementById('patientNameInput')?.value.trim() : '') || 'ผู้ป่วยใหม่';
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (typeof document !== 'undefined' ? document.getElementById('patientAgeInput')?.value.trim() : '');
    const titleVal = ctx.patientTitle || (typeof document !== 'undefined' ? document.getElementById('patientTitleSelect')?.value : '') || '';
    let gender = ctx.gender || '';
    if (!gender && titleVal) gender = /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(titleVal) ? 'หญิง' : 'ชาย';
    const isFem = isBvFemaleTitle(gender || titleVal);

    const d = collectBvClinicalData(isFem);
    const existingPmh = (typeof readUniversalPmhData === 'function') ? readUniversalPmhData() : {};
    const p = {
      id: ctx.recordId || ctx.id || `bv-${Date.now()}`,
      queue_number: ctx.queueNumber || ctx.queue_number || 'ER-001',
      hn: ctx.randomHn || ctx.hn || '-',
      name,
      age: ageVal !== '' && ageVal !== undefined ? Number(ageVal) || ageVal : '',
      ageUnit: ctx.patientAgeUnit || ctx.ageUnit || 'years',
      gender: gender || 'ไม่ระบุ',
      chief_complaint: 'blurred_vision',
      chief_complaint_title: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
      status: ctx.recordStatus || ctx.status || 'waiting',
      timestamp: ctx.timestamp || new Date().toISOString(),
      ...d,
      hospRecordStatus: ctx.hospRecordStatus || existingPmh.hospRecordStatus || 'unspecified',
      underlying: ctx.underlying || existingPmh.underlying || [],
      currentMeds: ctx.currentMeds !== undefined ? ctx.currentMeds : (existingPmh.currentMeds || ''),
      drugAllergy: ctx.drugAllergy !== undefined ? ctx.drugAllergy : (existingPmh.drugAllergy || ''),
      doctor_notes: ctx.preservedDoctorNotes || ctx.doctor_notes || { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    };
    this.updateOutputs(p);
    return p;
  },

  hydrateForm(patient) {
    if (!patient) return;
    hydrateBvFormFields(patient);
  },

  populateForm(patient) {
    this.hydrateForm(patient);
  },

  updateOutputs(patient) {
    const p = patient || {};
    const out = buildBvClinicalReport(p);
    p.rapidHpi = out.rapid;
    p.narrativeHpi = out.narrative;
    p.pertinentPositives = out.positives;
    p.pertinentNegatives = out.negatives;
    p.medicalJson = out.json;
    if (typeof document !== 'undefined') {
      const rapidEl = document.getElementById('rapidTextView');
      const narrEl = document.getElementById('narrativeTextView');
      const jsonEl = document.getElementById('jsonViewer');
      if (rapidEl) rapidEl.value = out.rapid;
      if (narrEl) narrEl.value = out.narrative;
      if (jsonEl) jsonEl.textContent = JSON.stringify(out.json, null, 2);
    }
    return out;
  },

  isRedFlag(patient) { return evaluateBvRedFlags(patient || {}).length > 0; },
  evaluateRedFlags(patient) { return evaluateBvRedFlags(patient || {}); },

  seedPatients: [
    {
      id: 'case-bv-01',
      queue_number: 'E1-301',
      hn: '6799401',
      name: 'นายประเสริฐ สุวรรณภูมิ',
      age: 66,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'blurred_vision',
      chief_complaint_title: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
      status: 'waiting',
      timestamp: '2026-12-01T08:30:00.000Z',
      eyeSide: 'right',
      durationVal: 1,
      durationUnit: 'hours',
      lastNormalTime: '07:30',
      onsetPattern: 'sudden',
      visionPatterns: ['complete_loss'],
      triggerNone: true,
      ocularSxNone: true,
      neuroSxNone: true,
      systemicSxNone: true,
      medicalHx: ['ht', 'dlp', 'anticoag_antiplatelet'],
      anticoagText: 'Aspirin 81 mg (ขาดยามา 2 สัปดาห์)',
      priorCareNone: true,
      otherSymptomsFree: 'นั่งดูโทรทัศน์อยู่แล้วตาขวามืดดับสนิททันที ไม่มีอาการปวดตา',
      hospRecordStatus: 'self',
      underlying: ['ความดันโลหิตสูง', 'ไขมันในเลือดสูง'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Amlodipine 10 mg, Simvastatin 20 mg',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-bv-02',
      queue_number: 'E2-302',
      hn: '6799402',
      name: 'นายธนากร มีสุข',
      age: 54,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'blurred_vision',
      chief_complaint_title: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
      status: 'waiting',
      timestamp: '2026-12-01T09:00:00.000Z',
      eyeSide: 'left',
      durationVal: 6,
      durationUnit: 'hours',
      lastNormalTime: '03:00',
      onsetPattern: 'subacute',
      visionPatterns: ['curtain_shadow', 'floaters_moving', 'flashes'],
      triggerNone: true,
      ocularSxNone: true,
      neuroSxNone: true,
      systemicSxNone: true,
      medicalHx: ['other_refractive_past_surg'],
      pastEyeText: 'สายตาสั้นมาก -8.00 และเคยผ่าตัดต้อกระจกตาซ้าย',
      priorCareNone: true,
      otherSymptomsFree: 'เริ่มเห็นหยากไย่ลอยไปมามากขึ้นตั้งแต่เช้ามืด ตามด้วยเงาม่านดำบังด้านล่าง',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-bv-03',
      queue_number: 'E1-303',
      hn: '6799403',
      name: 'น.ส.อรวรรณ แสงทอง',
      age: 28,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'blurred_vision',
      chief_complaint_title: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
      status: 'waiting',
      timestamp: '2026-12-01T09:30:00.000Z',
      eyeSide: 'both',
      durationVal: 2,
      durationUnit: 'hours',
      lastNormalTime: '07:30',
      onsetPattern: 'subacute',
      visionPatterns: ['overall_blur', 'flashes'],
      triggerNone: true,
      ocularSxNone: true,
      neuroSx: ['thunderclap_headache'],
      systemicSx: ['nausea', 'epigastric_ruq_pain'],
      medicalHxNone: true,
      priorCareNone: true,
      pregnancyStatus: 'pregnant',
      pregWeeksText: '34 สัปดาห์',
      otherSymptomsFree: 'ฝากครรภ์ต่อเนื่อง มีอาการตาพร่ามัวร่วมกับปวดหัวมากและจุกแน่นลิ้นปี่',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ยาบำรุงครรภ์',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-bv-04',
      queue_number: 'E4-304',
      hn: '6799404',
      name: 'นายวิชัย วงศ์ดี',
      age: 69,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'blurred_vision',
      chief_complaint_title: 'ตาเบลอ / มองไม่เห็น / มองไม่ชัด',
      status: 'waiting',
      timestamp: '2026-12-01T10:00:00.000Z',
      eyeSide: 'both',
      durationVal: 6,
      durationUnit: 'months',
      timeUnknown: true,
      onsetPattern: 'chronic',
      visionPatterns: ['overall_blur'],
      triggerNone: true,
      ocularSxNone: true,
      neuroSxNone: true,
      systemicSxNone: true,
      medicalHx: ['other_refractive_past_surg'],
      pastEyeText: 'ต้อกระจกทั้งสองข้าง เคยตรวจที่ รพ.สต. บอกให้มารอคิวผ่า',
      priorCare: ['artificial_tears'],
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    }
  ]
});

if (typeof window !== 'undefined') {
  window.handleBvTimeUnknownChange = handleBvTimeUnknownChange;
  window.handleBvOnsetChange = handleBvOnsetChange;
  window.handleBvVisionPatternChange = handleBvVisionPatternChange;
  window.syncBvTriggerBranches = syncBvTriggerBranches;
  window.syncBvPainBranch = syncBvPainBranch;
  window.syncBvHxBranches = syncBvHxBranches;
  window.syncBvCareBranches = syncBvCareBranches;
  window.handleBvPregStatusChange = handleBvPregStatusChange;
  window.setBvPainScore = setBvPainScore;
  window.clearBvPainScore = clearBvPainScore;
  window.handleBvNoneToggle = handleBvNoneToggle;
  window.handleBvItemChange = handleBvItemChange;
}
