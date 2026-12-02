// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 46_eye_pain.js
// อาการนำ: ปวดตา / เจ็บตา (Eye pain / Ocular pain — Adaptive 2-Track Screening)
// ปรับชุดคำถามอัตโนมัติตั้งแต่ข้อ 1.1 (Trauma / Non-Trauma / Unsure)
// อ้างอิง Golden UI/UX, Zero Default Bias & Ocular Emergency Red Flags (8 กลุ่ม)
// =========================================================================

const EP_LABELS = {
  durationUnit: {
    minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน',
    weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี'
  },
  causeTrack: {
    trauma: 'มีอุบัติเหตุ / สิ่งแปลกปลอม / สารเคมีเข้าตา',
    non_trauma: 'เกิดขึ้นเอง (ไม่มีอุบัติเหตุหรือสิ่งเข้าตา)',
    unsure: 'ไม่แน่ใจสาเหตุ (ซักประวัติครอบคลุมทั้ง 2 กลุ่ม)'
  },
  trackBadge: {
    trauma: 'ชุดคำถาม: อุบัติเหตุ / สิ่งแปลกปลอม / สารเคมีเข้าตา',
    non_trauma: 'ชุดคำถาม: ปวดตาที่เกิดขึ้นเอง',
    unsure: 'ชุดคำถาม: ไม่แน่ใจสาเหตุ (แบบครอบคลุมทั้งสองกลุ่ม)'
  },
  side: {
    left: 'ตาข้างซ้าย', right: 'ตาข้างขวา', both: 'ทั้งสองข้าง'
  },
  traumaMech: {
    chemical: 'สารเคมีหรือของเหลวเข้าตา',
    blunt: 'ถูกกระแทกด้วยของแข็ง',
    sharp_penetrating: 'ถูกวัตถุมีคมบาดหรือทิ่มแทง',
    retained_fb: 'มีวัตถุปักคาอยู่ในตาหรือเปลือกตา',
    metal_chip: 'เศษโลหะ / เศษเหล็กจากการเจียรหรือตอก',
    plant_soil: 'เศษใบไม้ / กิ่งไม้ / ดิน / หญ้าเข้าตา',
    dust_insect: 'เศษฝุ่น / ทราย / แมลงเข้าตา',
    welding_uv: 'สัมผัสแสงจ้าจากการเชื่อมโลหะ / แสงยูวี',
    other_trauma: 'อุบัติเหตุอื่นๆ บริเวณตา'
  },
  chemicalType: {
    alkali: 'สารด่าง / ปูนขาว / น้ำยาล้างท่อ',
    acid: 'กรด / น้ำยาล้างห้องน้ำ',
    pesticide: 'ยาฆ่าแมลง / สารเคมีเกษตร',
    solvent_oil_glue: 'น้ำมัน / กาว / ตัวทำละลาย',
    other_unknown: 'อื่นๆ / ไม่ทราบชนิดสารเคมี'
  },
  washStatus: {
    washed: 'ล้างตาด้วยน้ำสะอาดแล้ว',
    not_washed: 'ยังไม่ได้ล้างตา',
    unsure: 'ไม่แน่ใจว่าล้างแล้วหรือไม่'
  },
  eyeProtection: {
    worn: 'สวมแว่นตา / อุปกรณ์ป้องกัน',
    not_worn: 'ไม่ได้สวมอุปกรณ์ป้องกัน',
    not_applicable: 'ไม่เกี่ยวข้อง / จำไม่ได้'
  },
  onset: {
    sudden: 'เกิดขึ้นทันทีทันใด',
    gradual: 'ค่อยๆ เป็นมากขึ้น',
    intermittent: 'เป็นๆ หายๆ'
  },
  painChar: {
    deep_orbital: 'ปวดลึกในกระบอกตา',
    throbbing_severe: 'ปวดตุบๆ รุนแรง',
    burning_stinging: 'ปวดแสบตา / ร้อนตา',
    gritty_fb: 'เคืองตาเหมือนมีทราย',
    itching: 'คันตา',
    eyelid_only: 'เจ็บเฉพาะขอบเปลือกตา',
    radiating_head: 'ปวดร้าวไปศีรษะ / ขมับ',
    worse_eye_move: 'ปวดมากขึ้นเวลากลอกตา',
    worse_light: 'ปวดมากขึ้นเมื่อมองแสงจ้า'
  },
  nonTraumaRisk: {
    contact_lens: 'ใส่คอนแทคเลนส์',
    recent_procedure: 'เพิ่งผ่าตัดตา / ฉีดยาเข้าลูกตา',
    screen_sleep_deprived: 'ใช้สายตาจ้องจอนาน / อดนอน'
  },
  clHabit: {
    overnight: 'ใส่นอนข้ามคืน',
    water_swim: 'ใส่เล่นน้ำ / อาบน้ำ',
    overwear_expired: 'ใส่นานเกินเวลา / หมดอายุ',
    removed: 'ถอดคอนแทคเลนส์ออกแล้ว',
    still_in: 'ยังใส่คอนแทคเลนส์อยู่ขณะนี้'
  },
  procTiming: {
    within_7d: 'ภายใน 7 วัน',
    '1_to_4w': '1 – 4 สัปดาห์',
    over_1m: 'มากกว่า 1 เดือน',
    unknown: 'จำเวลาทำหัตถการไม่ได้'
  },
  vision: {
    acute_blur: 'ตามัวลงเฉียบพลัน / มองไม่ชัด',
    vision_loss: 'มองไม่เห็นเลย / มืดดับ',
    photophobia: 'แพ้แสง / สู้แสงไม่ได้',
    diplopia: 'เห็นภาพซ้อน',
    floaters_flashes_curtain: 'เห็นจุดดำลอย / แสงวาบ / ม่านบังตา',
    halos: 'เห็นแสงสีรุ้งรอบดวงไฟ'
  },
  visionBaseline: {
    worse: 'แย่ลงชัดเจนกว่าปกติ',
    unchanged_old: 'มัวเดิมอยู่แล้วไม่เปลี่ยนแปลง',
    unsure: 'ไม่แน่ใจเทียบกับสายตาเดิม'
  },
  appShared: {
    redness: 'ตาแดงมาก',
    tearing: 'น้ำตาไหลมากผิดปกติ',
    subconj_hyphema: 'เห็นเลือดออกในลูกตาหรือตาขาว',
    restricted_move: 'กลอกตาได้จำกัด / ปวดเวลากลอกตา'
  },
  appTrauma: {
    lid_laceration: 'แผลฉีกขาดเปลือกตาหรือรอบตา',
    periorbital_bruise: 'เปลือกตาบวมช้ำรอบเบ้าตา',
    retained_grit: 'เคืองตาเหมือนมีเศษค้างอยู่',
    cheek_numbness: 'ชาบริเวณแก้มหรือรอบเบ้าตา'
  },
  appNonTrauma: {
    purulent_discharge: 'ขี้ตาเหลืองเขียว / เป็นหนอง',
    lid_red_hot: 'เปลือกตาบวมแดงร้อน',
    lid_margin_nodule: 'ตุ่มบวมกดเจ็บขอบเปลือกตา',
    corneal_white_spot: 'เห็นจุดขาวขุ่นบนตาดำ',
    proptosis: 'ตาโปนยื่นออกมา'
  },
  assoc: {
    nausea: 'คลื่นไส้',
    vomiting: 'อาเจียน',
    ipsilateral_headache: 'ปวดศีรษะรุนแรงข้างเดียวกัน',
    fever: 'มีไข้ / ตัวร้อน',
    zoster_rash: 'ผื่นตุ่มน้ำใสหน้าผาก / เปลือกตา / ปลายจมูก',
    sinus_symptoms: 'คัดจมูก / น้ำมูกข้น / ปวดโหนกแก้ม',
    temple_jaw_pain: 'ปวดขมับหรือปวดกรามเวลาเคี้ยว',
    neuro_deficit: 'ชาหรืออ่อนแรงใบหน้า / แขนขา'
  },
  ocularHx: {
    glaucoma: 'เคยเป็นต้อหิน',
    cataract_pterygium: 'เคยเป็นต้อกระจก / ต้อเนื้อ',
    ocular_hsv_hzv: 'เคยเป็นเริมหรืองูสวัดที่ตา',
    uveitis_ulcer: 'เคยม่านตาอักเสบ / แผลกระจกตา',
    dm_ht: 'โรคเบาหวาน / ความดันโลหิตสูง',
    autoimmune_thyroid: 'โรคแพ้ภูมิตัวเอง / รูมาตอยด์ / ไทรอยด์',
    past_eye_surgery: 'เคยผ่าตัดตามาก่อนในอดีต',
    anticoag_antiplatelet: 'ใช้ยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด',
    unsure_meds: 'ไม่แน่ใจชื่อยาประจำตัวที่ใช้'
  },
  priorCare: {
    saline_water_wash: 'ล้างตาด้วยน้ำเกลือ / น้ำสะอาด',
    artificial_tears: 'หยอดน้ำตาเทียม',
    antibiotic_drops: 'หยอดยาฆ่าเชื้อ / ยาแก้ตาแดง',
    steroid_unknown_drops: 'หยอดยาสเตียรอยด์ / ยาไม่ทราบชนิด',
    herbal_folk_wash: 'หยอดยาสมุนไพร / น้ำล้างตาพื้นบ้าน',
    oral_painkiller: 'รับประทานยาแก้ปวด'
  },
  tetanus: {
    within_5_years: 'ฉีดกระตุ้นภายใน 5 ปี',
    '5_to_10_years': 'ฉีดล่าสุด 5–10 ปีก่อน',
    over_10_years: 'ฉีดครบเกิน 10 ปีแล้ว',
    never_or_unknown: 'ไม่เคยฉีด / ไม่แน่ใจ'
  },
  npoDuration: {
    lt_2h: 'น้อยกว่า 2 ชม.', '2_to_6h': '2 – 6 ชม.', gt_6h: 'มากกว่า 6 ชม.'
  }
};

let epPainScoreTouched = false;

function wrapEpWords(...chunks) {
  const list = (chunks.length === 1 && Array.isArray(chunks[0])) ? chunks[0] : chunks;
  return list.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderEpOption({ kind = 'checkbox', id = '', name = '', value = '', title, desc = '', onchange = '', colSpan = '' }) {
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

function renderEpGrid(colsCls, items, shared = {}) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(it => renderEpOption({ ...shared, ...it })).join('\n')}</div>`;
}

function renderEpSysHeader({ icon, iconBg, iconColor, title, noneId = '', noneLabel = 'ไม่มีอาการในหมวดนี้', noneOnchange = '' }) {
  const noneHtml = noneId
    ? `<label class="inline-flex items-center px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition select-none flex-shrink-0">
      <input type="checkbox" id="${noneId}" onchange="${noneOnchange}" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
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

const EP_FORM_HTML = `
<div id="eyePainQuestionnaireSection" class="cc-questionnaire-section hidden space-y-6">

  <!-- TOP BANNER (ย้ายไป #ccTopBannersInner ด้านบนสุดอัตโนมัติ) -->
  <div data-cc-top-banner="eye_pain" class="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 shadow-2xs space-y-2">
    <div class="flex items-start space-x-3">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5"><i data-lucide="eye" class="w-5 h-5"></i></div>
      <div class="flex-1 min-w-0 space-y-1.5 text-xs sm:text-sm text-sky-900">
        <p class="font-bold text-sky-950">คำแนะนำและข้อควรปฏิบัติเบื้องต้น (สำหรับอาการปวดตา / เจ็บตา)</p>
        <p class="leading-relaxed"><span class="font-semibold">1. กรณีสารเคมีเข้าตา:</span> กรุณาล้างตาด้วยน้ำสะอาดปริมาณมากต่อเนื่อง และแจ้งพยาบาลจุดคัดกรองทันที</p>
        <p class="leading-relaxed"><span class="font-semibold">2. ข้อควรปฏิบัติระหว่างรอตรวจ:</span> กรุณาหลีกเลี่ยงการขยี้ตา การกดทับลูกตา และห้ามดึงวัตถุแปลกปลอมที่ปักคาออกเอง หากใส่คอนแทคเลนส์ให้ถอดออกทันที <span class="text-sky-700">(ยกเว้นกรณีสงสัยบาดแผลทะลุลูกตาหรือมีวัตถุปักคา)</span> และหากมีอาการตามัวลงอย่างรวดเร็ว ปวดตารุนแรงร่วมกับคลื่นไส้อาเจียน หรือมองไม่เห็น กรุณาแจ้งพยาบาลทันที</p>
      </div>
    </div>
  </div>

  <!-- CARD 1 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0"><i data-lucide="eye" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">1. สาเหตุนำเบื้องต้น ข้างที่มีอาการ ระยะเวลา และข้อมูลเฉพาะกลุ่ม</h2>
        <p class="text-xs text-slate-500">เลือกสาเหตุนำข้อ 1.1 เพื่อให้ระบบเปิดชุดคำถามที่ตรงกับอาการโดยอัตโนมัติ</p>
      </div>
    </div>

    <!-- 1.1 Question-1 Adaptive Track -->
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 อาการปวดตา/เจ็บตาครั้งนี้เกิดขึ้นจากสาเหตุใด? <span class="font-normal text-slate-500">(กรุณาเลือก 1 ข้อ เพื่อแสดงชุดคำถามที่เหมาะสมอัตโนมัติ)</span></label>
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'epTrackTrauma', value: 'trauma', title: wrapEpWords('มีอุบัติเหตุ /', 'สิ่งแปลกปลอม /', 'สารเคมีเข้าตา') },
        { id: 'epTrackNonTrauma', value: 'non_trauma', title: wrapEpWords('เกิดขึ้นเอง', '(ไม่มีอุบัติเหตุ', 'หรือสิ่งเข้าตา)') },
        { id: 'epTrackUnsure', value: 'unsure', title: wrapEpWords('ไม่แน่ใจ') }
      ], { kind: 'radio', name: 'epCauseTrack', onchange: 'handleEpTrackChange(this.value)' })}
      <div id="epTrackPromptHint" class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center space-x-2">
        <i data-lucide="info" class="w-4 h-4 text-sky-600 flex-shrink-0"></i>
        <span>กรุณาเลือกสาเหตุในข้อ 1.1 ด้านบน เพื่อแสดงชุดคำถามเฉพาะทางที่ตรงกับอาการของผู้ป่วย</span>
      </div>
      <div id="epActiveTrackBadge" class="hidden inline-flex items-center px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800"></div>
    </div>

    <!-- 1.2 Laterality -->
    <div class="space-y-2.5">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 ตาข้างที่มีอาการ</label>
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'left', title: wrapEpWords('ตาข้างซ้าย') },
        { value: 'right', title: wrapEpWords('ตาข้างขวา') },
        { value: 'both', title: wrapEpWords('ทั้งสองข้าง') }
      ], { kind: 'radio', name: 'epEyeSide' })}
    </div>

    <!-- 1.3 Duration & Start Time -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label for="epDurationVal" class="block text-xs sm:text-sm font-bold text-slate-800">1.3 อาการปวดตา/เจ็บตาเป็นมานานเท่าไรแล้ว?</label>
        <div class="flex space-x-2">
          <input type="number" id="epDurationVal" min="0" step="any" placeholder="เช่น 2" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          <select id="epDurationUnit" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-medical-500 focus:border-medical-500">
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
        <label class="block text-xs sm:text-sm font-bold text-slate-800">เวลาที่เริ่มมีอาการหรือเกิดเหตุ <span class="font-normal text-slate-500">(24 ชม.)</span></label>
        <div class="flex flex-wrap items-center gap-3">
          <div id="epEventTimeWrap" class="flex-1 min-w-[140px]">
            <input type="text" id="epEventTime" data-universal-time="true" placeholder="เช่น 13:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          </div>
          <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="epEventTimeUnknown" onchange="handleEpTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
            <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 1.4 Emoji Pain Scale 0-10 -->
    <div class="space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="text-xs sm:text-sm font-bold text-slate-800">1.4 ระดับความปวดตาในขณะนี้ (0–10 คะแนน)</label>
        <div class="flex items-center space-x-2">
          <span id="epPainScoreBadge" class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
          <button type="button" onclick="clearEpPainScore()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 transition">ล้างค่า</button>
        </div>
      </div>
      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div class="grid grid-cols-11 gap-1" id="epPainButtonsWrap">
          ${[
            [0,'😊'],[1,'🙂'],[2,'🙂'],[3,'😐'],[4,'😐'],[5,'😕'],
            [6,'😟'],[7,'😣'],[8,'😖'],[9,'😫'],[10,'😭']
          ].map(([n, emoji]) => `<button type="button" data-ep-pain="${n}" onclick="setEpPainScore(${n})" class="py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-400 text-center transition cursor-pointer"><div class="text-sm leading-none">${emoji}</div><div class="text-[11px] font-bold text-slate-700 mt-1">${n}</div></button>`).join('')}
        </div>
        <div class="flex justify-between text-xs text-slate-500 px-0.5">
          <span>0 = ไม่ปวดเลย</span><span>5 = ปวดปานกลาง</span><span>10 = ปวดมากที่สุด</span>
        </div>
      </div>
    </div>

    <!-- 1.5T Trauma Mechanism (shown for trauma / unsure) -->
    <div id="epTraumaCard1Block" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'shield-alert', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '1.5T กลไกการบาดเจ็บ สิ่งแปลกปลอม หรือสารเคมีเข้าตา (เลือกได้มากกว่า 1 ข้อ)' })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'epMech_chemical', value: 'chemical', title: wrapEpWords('สารเคมีหรือของเหลว', 'เข้าตา'), desc: 'เช่น น้ำยาล้างห้องน้ำ ปูนขาว กรด/ด่าง ยาฆ่าแมลง' },
        { id: 'epMech_blunt', value: 'blunt', title: wrapEpWords('ถูกกระแทก', 'ด้วยของแข็ง'), desc: 'เช่น หมัด ลูกบอล ขอบโต๊ะ กระแทก' },
        { id: 'epMech_sharp_penetrating', value: 'sharp_penetrating', title: wrapEpWords('ถูกวัตถุมีคมบาด', 'หรือทิ่มแทง') },
        { id: 'epMech_retained_fb', value: 'retained_fb', title: wrapEpWords('มีวัตถุปักคาอยู่ในตา', 'หรือเปลือกตา') },
        { id: 'epMech_metal_chip', value: 'metal_chip', title: wrapEpWords('เศษโลหะ / เศษเหล็ก', 'จากการเจียรหรือตอก') },
        { id: 'epMech_plant_soil', value: 'plant_soil', title: wrapEpWords('เศษใบไม้ / กิ่งไม้ /', 'ดิน / หญ้าเข้าตา') },
        { id: 'epMech_dust_insect', value: 'dust_insect', title: wrapEpWords('เศษฝุ่น / ทราย /', 'แมลงเข้าตา') },
        { id: 'epMech_welding_uv', value: 'welding_uv', title: wrapEpWords('สัมผัสแสงจ้าจาก', 'การเชื่อมโลหะ / ยูวี') },
        { id: 'epMech_other_trauma', value: 'other_trauma', title: wrapEpWords('อุบัติเหตุอื่นๆ', 'บริเวณตา') }
      ], { name: 'epTraumaMech', onchange: 'handleEpTraumaMechChange()' })}

      <!-- Branch: Chemical -->
      <div id="epChemBranch" class="hidden p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
        <p class="text-xs sm:text-sm font-bold text-slate-800">รายละเอียดสารเคมีและน้ำยาที่เข้าตา</p>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">ชนิดของสารที่เข้าตา</label>
          ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'alkali', title: wrapEpWords('สารด่าง / ปูนขาว /', 'น้ำยาล้างท่อ') },
            { value: 'acid', title: wrapEpWords('กรด /', 'น้ำยาล้างห้องน้ำ') },
            { value: 'pesticide', title: wrapEpWords('ยาฆ่าแมลง /', 'สารเคมีเกษตร') },
            { value: 'solvent_oil_glue', title: wrapEpWords('น้ำมัน / กาว /', 'ตัวทำละลาย') },
            { value: 'other_unknown', title: wrapEpWords('อื่นๆ / ไม่ทราบชนิด') }
          ], { kind: 'radio', name: 'epChemicalType' })}
        </div>
        <input type="text" id="epChemicalNameText" placeholder="ระบุชื่อสารเคมี ยี่ห้อ หรือน้ำยาที่เข้าตา (ถ้าทราบ)..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">การล้างตาเบื้องต้น</label>
          ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
            { id: 'epWashDone', value: 'washed', title: wrapEpWords('ล้างตาด้วยน้ำสะอาด', 'แล้ว') },
            { value: 'not_washed', title: wrapEpWords('ยังไม่ได้ล้างตา') },
            { value: 'unsure', title: wrapEpWords('ไม่แน่ใจ') }
          ], { kind: 'radio', name: 'epWashStatus', onchange: 'handleEpWashStatusChange()' })}
        </div>
        <div id="epWashDurWrap" class="hidden">
          <input type="text" id="epWashDurationText" placeholder="ระบุระยะเวลาที่ล้างตาโดยประมาณ (เช่น ล้างต่อเนื่อง 15 นาที)..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
      </div>

      <!-- Mechanism Detail Free-Texts under Grid -->
      <div id="epMechBluntWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechBluntText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะเหตุการณ์ถูกกระแทกด้วยของแข็ง</label>
        <input type="text" id="epMechBluntText" placeholder="เช่น ถูกหมัดต่อย ลูกขนไก่กระแทกตา หรือล้มชนขอบโต๊ะ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechSharpWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechSharpText" class="block text-xs font-semibold text-slate-700">ระบุวัตถุมีคมและลักษณะเหตุการณ์</label>
        <input type="text" id="epMechSharpText" placeholder="เช่น มีด ปลายกรรไกร เศษแก้ว หรือลวดกระเด็นบาดตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechRetainedWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechRetainedText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะวัตถุที่ปักคาอยู่ในตาหรือเปลือกตา</label>
        <input type="text" id="epMechRetainedText" placeholder="เช่น ก้างปลา ไม้เสียบลูกชิ้น เศษแก้ว หรือลวดปักคา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechMetalWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechMetalText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดเศษโลหะ / เศษเหล็กจากการเจียรหรือตอก</label>
        <input type="text" id="epMechMetalText" placeholder="เช่น กำลังเจียรเหล็ก ตอกตะปู หรือตัดเหล็กแล้วเศษกระเด็นเข้าตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechPlantWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechPlantText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดเพิ่มเติม (เศษใบไม้ / กิ่งไม้ / ดิน / หญ้า)</label>
        <input type="text" id="epMechPlantText" placeholder="เช่น ตัดหญ้า กิ่งไม้ดีดโดนตา ใบข้าวบาด หรือดินกระเด็นเข้าตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechDustWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechDustText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดเพิ่มเติม (เศษฝุ่น / ทราย / แมลง)</label>
        <input type="text" id="epMechDustText" placeholder="เช่น ขับรถแล้วฝุ่น/แมลงเข้าตา ลมพัดทราย หรือผงปูนเข้าตา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epMechOtherTraumaWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epMechOtherTraumaText" class="block text-xs font-semibold text-slate-700">ระบุอุบัติเหตุอื่นๆ บริเวณตา</label>
        <input type="text" id="epMechOtherTraumaText" placeholder="พิมพ์รายละเอียดเหตุการณ์ที่เกิดขึ้น..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>

      <div class="space-y-2 pt-1">
        <label class="block text-xs sm:text-sm font-semibold text-slate-800">การสวมแว่นตาหรืออุปกรณ์ป้องกันขณะเกิดเหตุ</label>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'worn', title: wrapEpWords('สวมแว่นตา /', 'อุปกรณ์ป้องกัน') },
          { value: 'not_worn', title: wrapEpWords('ไม่ได้สวม') },
          { value: 'not_applicable', title: wrapEpWords('ไม่เกี่ยวข้อง /', 'จำไม่ได้') }
        ], { kind: 'radio', name: 'epEyeProtection' })}
      </div>
    </div>

    <!-- 1.5N Non-Trauma Pain Characteristics & Risk Factors (shown for non_trauma / unsure) -->
    <div id="epNonTraumaCard1Block" class="hidden pt-4 border-t border-slate-100 space-y-5">
      <div class="space-y-2.5">
        ${renderEpSysHeader({ icon: 'zap', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '1.5N รูปแบบการเริ่ม ลักษณะความปวด และประวัติเสี่ยงก่อนมีอาการ' })}
        <label class="block text-xs font-semibold text-slate-700">ลักษณะการเริ่มต้นของอาการ</label>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'sudden', title: wrapEpWords('เกิดขึ้นทันทีทันใด') },
          { value: 'gradual', title: wrapEpWords('ค่อยๆ เป็นมากขึ้น') },
          { value: 'intermittent', title: wrapEpWords('เป็นๆ หายๆ') }
        ], { kind: 'radio', name: 'epOnsetPattern' })}
      </div>

      <div class="space-y-2">
        <label class="block text-xs font-semibold text-slate-700">ลักษณะอาการปวดตา (เลือกได้มากกว่า 1 ข้อ)</label>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'deep_orbital', title: wrapEpWords('ปวดลึกในกระบอกตา') },
          { value: 'throbbing_severe', title: wrapEpWords('ปวดตุบๆ รุนแรง') },
          { value: 'burning_stinging', title: wrapEpWords('ปวดแสบตา / ร้อนตา') },
          { value: 'gritty_fb', title: wrapEpWords('เคืองตาเหมือนมีทราย') },
          { value: 'itching', title: wrapEpWords('คันตา') },
          { value: 'eyelid_only', title: wrapEpWords('เจ็บเฉพาะขอบเปลือกตา') },
          { value: 'radiating_head', title: wrapEpWords('ปวดร้าวไปศีรษะ /', 'ขมับ') },
          { value: 'worse_eye_move', title: wrapEpWords('ปวดมากขึ้น', 'เวลากลอกตา') },
          { value: 'worse_light', title: wrapEpWords('ปวดมากขึ้น', 'เมื่อมองแสงจ้า') }
        ], { name: 'epPainChar' })}
      </div>

      <div class="space-y-2.5">
        ${renderEpSysHeader({ icon: 'glasses', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', title: 'ประวัติเสี่ยงก่อนมีอาการ', noneId: 'epRiskNone', noneLabel: 'ไม่มีประวัติเสี่ยงเหล่านี้', noneOnchange: "handleEpNoneToggle(this, 'epNonTraumaRisk', syncEpNonTraumaRiskBranches)" })}
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { id: 'epRisk_cl', value: 'contact_lens', title: wrapEpWords('ใส่คอนแทคเลนส์') },
          { id: 'epRisk_proc', value: 'recent_procedure', title: wrapEpWords('เพิ่งผ่าตัดตา /', 'ฉีดยาเข้าลูกตา') },
          { id: 'epRisk_screen', value: 'screen_sleep_deprived', title: wrapEpWords('ใช้สายตาจ้องจอนาน /', 'อดนอน') }
        ], { name: 'epNonTraumaRisk', onchange: "handleEpItemChange(this, 'epRiskNone'); syncEpNonTraumaRiskBranches()" })}

        <div id="epClBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">พฤติกรรมและสถานะการใช้คอนแทคเลนส์</label>
          ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'overnight', title: wrapEpWords('ใส่นอนข้ามคืน') },
            { value: 'water_swim', title: wrapEpWords('ใส่เล่นน้ำ / อาบน้ำ') },
            { value: 'overwear_expired', title: wrapEpWords('ใส่นานเกินเวลา /', 'หมดอายุ') },
            { value: 'removed', title: wrapEpWords('ถอดออกแล้ว') },
            { value: 'still_in', title: wrapEpWords('ยังใส่อยู่ขณะนี้') }
          ], { name: 'epClHabits' })}
        </div>

        <div id="epProcBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <label class="block text-xs font-semibold text-slate-700">ช่วงเวลาที่ทำหัตถการทางตา</label>
          ${renderEpGrid('grid-cols-1 sm:grid-cols-4', [
            { value: 'within_7d', title: wrapEpWords('ภายใน 7 วัน') },
            { value: '1_to_4w', title: wrapEpWords('1 – 4 สัปดาห์') },
            { value: 'over_1m', title: wrapEpWords('มากกว่า 1 เดือน') },
            { value: 'unknown', title: wrapEpWords('จำไม่ได้') }
          ], { kind: 'radio', name: 'epProcTiming' })}
          <input type="text" id="epProcNameText" placeholder="ระบุชื่อหัตถการ (เช่น ลอกต้อกระจก เลสิก ฉีดยาเข้าวุ้นตา)..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
      </div>
    </div>
  </div>

  <!-- CARD 2 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0"><i data-lucide="eye-off" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">2. การมองเห็น ลักษณะตาภายนอก และอาการร่วมสำคัญ</h2>
        <p class="text-xs text-slate-500">เลือกอาการที่สังเกตเห็นจริง หรือกดปุ่มมุมขวาบนของแต่ละหมวดหากปกติ</p>
      </div>
    </div>

    <!-- 2.1 Vision Changes (Shared + Halos for non_trauma/unsure) -->
    <div class="space-y-3">
      ${renderEpSysHeader({ icon: 'eye-off', iconBg: 'bg-rose-100', iconColor: 'text-rose-600', title: '2.1 การเปลี่ยนแปลงของการมองเห็น', noneId: 'epVisionNone', noneLabel: 'มองเห็นชัดเจนปกติ', noneOnchange: "handleEpNoneToggle(this, 'epVisionChanges', syncEpVisionBranch)" })}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${renderEpOption({ id: 'epVis_blur', name: 'epVisionChanges', value: 'acute_blur', title: wrapEpWords('ตามัวลงเฉียบพลัน /', 'มองไม่ชัด'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        ${renderEpOption({ id: 'epVis_loss', name: 'epVisionChanges', value: 'vision_loss', title: wrapEpWords('มองไม่เห็นเลย /', 'มืดดับ'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        ${renderEpOption({ name: 'epVisionChanges', value: 'photophobia', title: wrapEpWords('แพ้แสง /', 'สู้แสงไม่ได้'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        ${renderEpOption({ name: 'epVisionChanges', value: 'diplopia', title: wrapEpWords('เห็นภาพซ้อน'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        ${renderEpOption({ name: 'epVisionChanges', value: 'floaters_flashes_curtain', title: wrapEpWords('เห็นจุดดำลอย /', 'แสงวาบ / ม่านบังตา'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        <div id="epHaloVisionCardWrap" class="hidden">
          ${renderEpOption({ id: 'epVis_halos', name: 'epVisionChanges', value: 'halos', title: wrapEpWords('เห็นแสงสีรุ้ง', 'รอบดวงไฟ'), onchange: "handleEpItemChange(this, 'epVisionNone'); syncEpVisionBranch()" })}
        </div>
      </div>
      <div id="epVisionBaselineBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">เปรียบเทียบกับระดับสายตาเดิมของท่าน</label>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'worse', title: wrapEpWords('แย่ลงชัดเจนกว่าปกติ') },
          { value: 'unchanged_old', title: wrapEpWords('มัวเดิมอยู่แล้ว', 'ไม่เปลี่ยนแปลง') },
          { value: 'unsure', title: wrapEpWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'epVisionBaseline', onchange: 'syncEyePainDynamicContext()' })}
      </div>
    </div>

    <!-- 2.2 External Eye Appearance (Shared + Track-specific, deduplicated) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'eye', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '2.2 ลักษณะความผิดปกติของดวงตาและเปลือกตา', noneId: 'epAppNone', noneLabel: 'ไม่มีลักษณะผิดปกติภายนอก', noneOnchange: 'handleEpAppNoneChange()' })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'redness', title: wrapEpWords('ตาแดงมาก') },
        { value: 'tearing', title: wrapEpWords('น้ำตาไหลมากผิดปกติ') },
        { id: 'epApp_bleed', value: 'subconj_hyphema', title: wrapEpWords('เห็นเลือดออกในลูกตา', 'หรือตาขาว') },
        { value: 'restricted_move', title: wrapEpWords('กลอกตาได้จำกัด /', 'ปวดเวลากลอกตา') }
      ], { name: 'epAppShared', onchange: 'handleEpAppItemChange(this)' })}

      <div id="epTraumaAppBlock" class="hidden space-y-2 pt-2">
        <p class="text-xs font-semibold text-slate-600">ลักษณะบาดเจ็บเพิ่มเติมบริเวณตาและรอบเบ้าตา:</p>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { id: 'epAppT_lid_laceration', value: 'lid_laceration', title: wrapEpWords('แผลฉีกขาดเปลือกตา', 'หรือรอบตา') },
          { value: 'periorbital_bruise', title: wrapEpWords('เปลือกตาบวมช้ำ', 'รอบเบ้าตา') },
          { value: 'retained_grit', title: wrapEpWords('เคืองตาเหมือนมี', 'เศษค้างอยู่') },
          { value: 'cheek_numbness', title: wrapEpWords('ชาบริเวณแก้มหรือ', 'รอบเบ้าตา') }
        ], { name: 'epAppTrauma', onchange: 'handleEpAppItemChange(this)' })}
      </div>

      <div id="epNonTraumaAppBlock" class="hidden space-y-2 pt-2">
        <p class="text-xs font-semibold text-slate-600">ลักษณะผิดปกติเฉพาะกลุ่มอาการอักเสบหรือติดเชื้อ:</p>
        ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'purulent_discharge', title: wrapEpWords('ขี้ตาเหลืองเขียว /', 'เป็นหนอง') },
          { value: 'lid_red_hot', title: wrapEpWords('เปลือกตาบวมแดงร้อน') },
          { value: 'lid_margin_nodule', title: wrapEpWords('ตุ่มบวมกดเจ็บ', 'ขอบเปลือกตา') },
          { value: 'corneal_white_spot', title: wrapEpWords('เห็นจุดขาวขุ่น', 'บนตาดำ') },
          { value: 'proptosis', title: wrapEpWords('ตาโปนยื่นออกมา') }
        ], { name: 'epAppNonTrauma', onchange: 'handleEpAppItemChange(this)' })}
      </div>
    </div>

    <!-- 2.3N Associated Symptoms (non_trauma / unsure) -->
    <div id="epNonTraumaAssocBlock" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'activity', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', title: '2.3N อาการร่วมรอบดวงตาและทางร่างกาย', noneId: 'epAssocNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleEpNoneToggle(this, 'epAssocSymptoms', syncEyePainDynamicContext)" })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'nausea', title: wrapEpWords('คลื่นไส้') },
        { value: 'vomiting', title: wrapEpWords('อาเจียน') },
        { value: 'ipsilateral_headache', title: wrapEpWords('ปวดศีรษะรุนแรง', 'ข้างเดียวกัน') },
        { value: 'fever', title: wrapEpWords('มีไข้ / ตัวร้อน') },
        { value: 'zoster_rash', title: wrapEpWords('ผื่นตุ่มน้ำใส', 'หน้าผาก / เปลือกตา /', 'ปลายจมูก') },
        { value: 'sinus_symptoms', title: wrapEpWords('คัดจมูก /', 'น้ำมูกข้น /', 'ปวดโหนกแก้ม') },
        { value: 'temple_jaw_pain', title: wrapEpWords('ปวดขมับ / ปวดกราม', 'เวลาเคี้ยว') },
        { value: 'neuro_deficit', title: wrapEpWords('ชาหรืออ่อนแรง', 'ใบหน้า / แขนขา') }
      ], { name: 'epAssocSymptoms', onchange: "handleEpItemChange(this, 'epAssocNone'); syncEyePainDynamicContext()" })}
    </div>
  </div>

  <!-- CARD 3 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">3. ประวัติโรคตา การดูแลเบื้องต้น วัคซีนบาดทะยัก และข้อมูลเพิ่มเติม</h2>
        <p class="text-xs text-slate-500">ระบุประวัติโรคตาเดิม ยาหยอดตาที่ใช้มาก่อน และข้อมูลจำเป็นเพิ่มเติม</p>
      </div>
    </div>

    <!-- 3.1 Ocular History -->
    <div class="space-y-3">
      ${renderEpSysHeader({ icon: 'file-text', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', title: '3.1 ประวัติโรคตาและโรคประจำตัวที่เกี่ยวข้อง', noneId: 'epHxNone', noneLabel: 'ไม่มีประวัติในหมวดนี้', noneOnchange: "handleEpNoneToggle(this, 'epOcularHx', syncEpHxBranches)" })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'glaucoma', title: wrapEpWords('เคยเป็นต้อหิน') },
        { value: 'cataract_pterygium', title: wrapEpWords('เคยเป็นต้อกระจก /', 'ต้อเนื้อ') },
        { value: 'ocular_hsv_hzv', title: wrapEpWords('เคยเป็นเริมหรือ', 'งูสวัดที่ตา') },
        { value: 'uveitis_ulcer', title: wrapEpWords('เคยม่านตาอักเสบ /', 'แผลกระจกตา') },
        { id: 'epHx_dmHt', value: 'dm_ht', title: wrapEpWords('โรคเบาหวาน /', 'ความดันโลหิตสูง') },
        { id: 'epHx_autoimmune', value: 'autoimmune_thyroid', title: wrapEpWords('โรคแพ้ภูมิตัวเอง /', 'รูมาตอยด์ / ไทรอยด์') },
        { id: 'epHx_pastSurg', value: 'past_eye_surgery', title: wrapEpWords('เคยผ่าตัดตามาก่อน', 'ในอดีต') },
        { id: 'epHx_anticoag', value: 'anticoag_antiplatelet', title: wrapEpWords('ใช้ยาต้านการแข็งตัว', 'ของเลือด /', 'ยาต้านเกล็ดเลือด'), desc: 'เช่น Warfarin (วาร์ฟาริน), Aspirin (แอสไพริน), Clopidogrel (Plavix), Rivaroxaban (Xarelto)' },
        { value: 'unsure_meds', title: wrapEpWords('ไม่แน่ใจชื่อยา', 'ประจำตัวที่ใช้') }
      ], { name: 'epOcularHx', onchange: "handleEpItemChange(this, 'epHxNone'); syncEpHxBranches()" })}
      <div id="epDmHtWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epDmHtText" class="block text-xs font-semibold text-slate-700">ระบุโรคเบาหวาน / ความดันโลหิตสูงที่เป็นอยู่</label>
        <input type="text" id="epDmHtText" placeholder="เช่น เบาหวานชนิดที่ 2 กินยาต่อเนื่อง, ความดันโลหิตสูง..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epAutoimmuneWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epAutoimmuneText" class="block text-xs font-semibold text-slate-700">ระบุโรคแพ้ภูมิตัวเอง / รูมาตอยด์ / ไทรอยด์</label>
        <input type="text" id="epAutoimmuneText" placeholder="เช่น SLE, รูมาตอยด์, ไทรอยด์เป็นพิษ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epPastSurgWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epPastSurgText" class="block text-xs font-semibold text-slate-700">ระบุประวัติการผ่าตัดตาในอดีต</label>
        <input type="text" id="epPastSurgText" placeholder="เช่น ผ่าตัดต้อกระจกเมื่อ 2 ปีก่อน หรือลอกต้อเนื้อ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epAnticoagWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epAnticoagText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือดที่ใช้</label>
        <input type="text" id="epAnticoagText" placeholder="เช่น Warfarin 3 mg, Aspirin 81 mg, Plavix..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.2 Prior Eye Drops / Self-Care -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'pill', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', title: '3.2 การดูแลเบื้องต้นหรือยาหยอดตาที่ใช้มาก่อน', noneId: 'epCareNone', noneLabel: 'ยังไม่ได้ใช้ยาหรือรักษาใดๆ', noneOnchange: "handleEpNoneToggle(this, 'epPriorCare', syncEpCareBranches)" })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'saline_water_wash', title: wrapEpWords('ล้างตาด้วยน้ำเกลือ /', 'น้ำสะอาด') },
        { value: 'artificial_tears', title: wrapEpWords('หยอดน้ำตาเทียม') },
        { id: 'epCare_abx', value: 'antibiotic_drops', title: wrapEpWords('หยอดยาฆ่าเชื้อ /', 'ยาแก้ตาแดง') },
        { id: 'epCare_steroid', value: 'steroid_unknown_drops', title: wrapEpWords('หยอดยาสเตียรอยด์ /', 'ยาไม่ทราบชนิด') },
        { value: 'herbal_folk_wash', title: wrapEpWords('หยอดยาสมุนไพร /', 'น้ำล้างตาพื้นบ้าน') },
        { id: 'epCare_painkiller', value: 'oral_painkiller', title: wrapEpWords('รับประทานยาแก้ปวด') }
      ], { name: 'epPriorCare', onchange: "handleEpItemChange(this, 'epCareNone'); syncEpCareBranches()" })}
      <div id="epAbxDropWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epAbxDropText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาฆ่าเชื้อ / ยาแก้ตาแดง (ถ้าทราบ)</label>
        <input type="text" id="epAbxDropText" placeholder="เช่น Poly-Oph, Cravit, Tobrex..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epSteroidDropWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epSteroidDropText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาสเตียรอยด์หรือแหล่งที่มาของยาหยอดตา</label>
        <input type="text" id="epSteroidDropText" placeholder="เช่น ยาหยอดซื้อเองจากร้านขายยา หรือจำชื่อไม่ได้..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="epPainkillerWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="epPainkillerText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาแก้ปวดที่รับประทาน</label>
        <input type="text" id="epPainkillerText" placeholder="เช่น พาราเซตามอล 500 mg, ไอบูโพรเฟน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.3T Tetanus Vaccine (Dynamic: only when trauma/unsure has penetrating/blunt/metal/plant/lid laceration) -->
    <div id="epTetanusBlock" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'syringe', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.3T ประวัติวัคซีนป้องกันบาดทะยัก' })}
      ${renderEpGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'within_5_years', title: wrapEpWords('ฉีดกระตุ้นภายใน 5 ปี'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน และเข็มสุดท้ายหรือกระตุ้นไม่เกิน 5 ปี' },
        { value: '5_to_10_years', title: wrapEpWords('ฉีดล่าสุด', '5–10 ปีก่อน'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน และเข็มสุดท้ายหรือกระตุ้นอยู่ในช่วง 5–10 ปี' },
        { value: 'over_10_years', title: wrapEpWords('ฉีดครบเกิน 10 ปีแล้ว'), desc: 'เคยฉีดครบ (3 เข็ม) มาก่อน แต่เข็มสุดท้ายหรือกระตุ้นเกิน 10 ปีแล้ว' },
        { value: 'never_or_unknown', title: wrapEpWords('ไม่เคยฉีด / ไม่แน่ใจ'), desc: 'ไม่เคยฉีดครบ 3 เข็ม หรือจำประวัติการฉีดไม่ได้' }
      ], { kind: 'radio', name: 'epTetanusHx' })}
    </div>

    <!-- 3.4 NPO Time (Dynamic) -->
    <div id="epNpoBlock" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderEpSysHeader({ icon: 'clock', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.4 เวลางดน้ำและอาหารครั้งสุดท้าย (NPO Time)' })}
      <div class="space-y-3">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">เวลาที่รับประทานอาหารหรือดื่มน้ำล่าสุด (24 ชม.)</label>
          <div class="flex flex-wrap items-center gap-3">
            <div id="epNpoTimeWrap" class="flex-1 min-w-[140px]">
              <input type="text" id="epNpoTime" data-universal-time="true" placeholder="เช่น 11:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
            </div>
            <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
              <input type="checkbox" id="epNpoTimeUnknown" onchange="handleEpNpoUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
              <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
            </label>
          </div>
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">ระยะเวลาที่งดน้ำ/อาหารโดยประมาณ</label>
          ${renderEpGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'lt_2h', title: wrapEpWords('น้อยกว่า 2 ชม.') },
            { value: '2_to_6h', title: wrapEpWords('2 – 6 ชม.') },
            { value: 'gt_6h', title: wrapEpWords('มากกว่า 6 ชม.') }
          ], { kind: 'radio', name: 'epNpoDuration' })}
        </div>
      </div>
    </div>

    <!-- 3.5 Additional Notes -->
    <div class="pt-4 border-t border-slate-100 space-y-1.5">
      <label for="epOtherSymptomsFree" class="block text-xs sm:text-sm font-bold text-slate-800">3.5 ข้อมูลเพิ่มเติมสำหรับแพทย์ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
      <textarea id="epOtherSymptomsFree" rows="2" placeholder="พิมพ์อาการหรือรายละเอียดอื่นๆ ที่ต้องการแจ้งแพทย์เพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"></textarea>
    </div>
  </div>
</div>`;

function getEpCheckedValues(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value).filter(Boolean);
}

function getEpRadioValue(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function setEpCheckboxValues(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const set = new Set(Array.isArray(vals) ? vals : []);
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = set.has(el.value); });
}

function setEpRadioValue(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = Boolean(val && el.value === val); });
}

function clearEpDomBlock(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(cb => { cb.checked = false; });
  el.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(ti => { ti.value = ''; });
}

function setEpBlockVisible(id, show, clearOnHide = true) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  if (show) {
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
    if (clearOnHide) clearEpDomBlock(el);
  }
}

function handleEpTimeUnknownChange() {
  const unk = Boolean(document.getElementById('epEventTimeUnknown')?.checked);
  const wrap = document.getElementById('epEventTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) { const tm = document.getElementById('epEventTime'); if (tm) tm.value = ''; }
}

function handleEpNpoUnknownChange() {
  const unk = Boolean(document.getElementById('epNpoTimeUnknown')?.checked);
  const wrap = document.getElementById('epNpoTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) { const tm = document.getElementById('epNpoTime'); if (tm) tm.value = ''; }
}

function setEpPainScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10) return;
  epPainScoreTouched = true;
  const badge = document.getElementById('epPainScoreBadge');
  if (badge) {
    badge.textContent = `ระดับความปวดตา: ${num}/10`;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-100 text-xs font-bold text-sky-800';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-ep-pain]').forEach(btn => {
      const active = Number(btn.getAttribute('data-ep-pain')) === num;
      btn.classList.toggle('border-medical-500', active);
      btn.classList.toggle('bg-sky-50', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-medical-300', active);
    });
  }
}

function clearEpPainScore() {
  epPainScoreTouched = false;
  const badge = document.getElementById('epPainScoreBadge');
  if (badge) {
    badge.textContent = '⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-ep-pain]').forEach(btn => {
      btn.classList.remove('border-medical-500', 'bg-sky-50', 'ring-2', 'ring-medical-300');
    });
  }
}

function handleEpNoneToggle(noneCb, groupName, afterFn) {
  if (noneCb && noneCb.checked && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(cb => { cb.checked = false; });
  }
  if (typeof afterFn === 'function') afterFn();
}

function handleEpItemChange(itemCb, noneId) {
  if (itemCb && itemCb.checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function handleEpAppNoneChange() {
  if (document.getElementById('epAppNone')?.checked) {
    setEpCheckboxValues('epAppShared', []);
    setEpCheckboxValues('epAppTrauma', []);
    setEpCheckboxValues('epAppNonTrauma', []);
  }
  syncEyePainDynamicContext();
}

function handleEpAppItemChange(itemCb) {
  handleEpItemChange(itemCb, 'epAppNone');
  syncEyePainDynamicContext();
}

function handleEpWashStatusChange() {
  const washed = Boolean(document.getElementById('epWashDone')?.checked);
  setEpBlockVisible('epWashDurWrap', washed);
}

function handleEpTraumaMechChange() {
  const mechs = new Set(getEpCheckedValues('epTraumaMech'));
  setEpBlockVisible('epChemBranch', mechs.has('chemical'));
  if (!mechs.has('chemical')) setEpBlockVisible('epWashDurWrap', false);
  else handleEpWashStatusChange();
  setEpBlockVisible('epMechBluntWrap', mechs.has('blunt'));
  setEpBlockVisible('epMechSharpWrap', mechs.has('sharp_penetrating'));
  setEpBlockVisible('epMechRetainedWrap', mechs.has('retained_fb'));
  setEpBlockVisible('epMechMetalWrap', mechs.has('metal_chip'));
  setEpBlockVisible('epMechPlantWrap', mechs.has('plant_soil'));
  setEpBlockVisible('epMechDustWrap', mechs.has('dust_insect'));
  setEpBlockVisible('epMechOtherTraumaWrap', mechs.has('other_trauma'));
  syncEyePainDynamicContext();
}

function syncEpNonTraumaRiskBranches() {
  const risks = new Set(getEpCheckedValues('epNonTraumaRisk'));
  setEpBlockVisible('epClBranch', risks.has('contact_lens'));
  setEpBlockVisible('epProcBranch', risks.has('recent_procedure'));
  syncEyePainDynamicContext();
}

function syncEpVisionBranch() {
  const vis = new Set(getEpCheckedValues('epVisionChanges'));
  setEpBlockVisible('epVisionBaselineBranch', vis.has('acute_blur') || vis.has('vision_loss'));
  syncEyePainDynamicContext();
}

function syncEpHxBranches() {
  const hx = new Set(getEpCheckedValues('epOcularHx'));
  setEpBlockVisible('epDmHtWrap', hx.has('dm_ht'));
  setEpBlockVisible('epAutoimmuneWrap', hx.has('autoimmune_thyroid'));
  setEpBlockVisible('epPastSurgWrap', hx.has('past_eye_surgery'));
  setEpBlockVisible('epAnticoagWrap', hx.has('anticoag_antiplatelet'));
}

function syncEpCareBranches() {
  const care = new Set(getEpCheckedValues('epPriorCare'));
  setEpBlockVisible('epAbxDropWrap', care.has('antibiotic_drops'));
  setEpBlockVisible('epSteroidDropWrap', care.has('steroid_unknown_drops'));
  setEpBlockVisible('epPainkillerWrap', care.has('oral_painkiller'));
}

function syncEyePainDynamicContext() {
  if (typeof document === 'undefined') return;
  const track = getEpRadioValue('epCauseTrack');
  const allowTrauma = track === 'trauma' || track === 'unsure';
  const mechs = new Set(getEpCheckedValues('epTraumaMech'));
  const appTrauma = new Set(getEpCheckedValues('epAppTrauma'));
  const appShared = new Set(getEpCheckedValues('epAppShared'));
  const appNon = new Set(getEpCheckedValues('epAppNonTrauma'));
  const risks = new Set(getEpCheckedValues('epNonTraumaRisk'));
  const vis = new Set(getEpCheckedValues('epVisionChanges'));
  const visBaseline = getEpRadioValue('epVisionBaseline');
  const assoc = new Set(getEpCheckedValues('epAssocSymptoms'));

  const showTetanus = allowTrauma && (
    mechs.has('blunt') || mechs.has('sharp_penetrating') || mechs.has('retained_fb') ||
    mechs.has('metal_chip') || mechs.has('plant_soil') || mechs.has('other_trauma') || appTrauma.has('lid_laceration')
  );
  setEpBlockVisible('epTetanusBlock', showTetanus);

  const highRiskTrauma = mechs.has('chemical') || mechs.has('blunt') || mechs.has('sharp_penetrating') ||
    mechs.has('retained_fb') || mechs.has('metal_chip') || mechs.has('plant_soil') || mechs.has('other_trauma');
  const acuteBlurWorse = (vis.has('acute_blur') || vis.has('vision_loss')) && visBaseline !== 'unchanged_old';
  const emergencySurgicalSign = appShared.has('subconj_hyphema') || appTrauma.has('lid_laceration') ||
    appNon.has('corneal_white_spot') || appNon.has('proptosis') || risks.has('recent_procedure') ||
    vis.has('vision_loss') || vis.has('floaters_flashes_curtain') || vis.has('halos') ||
    (acuteBlurWorse && (assoc.has('nausea') || assoc.has('vomiting') || assoc.has('neuro_deficit')));

  const showNpo = Boolean(track) && ((track === 'trauma' && (highRiskTrauma || emergencySurgicalSign)) || emergencySurgicalSign);
  setEpBlockVisible('epNpoBlock', showNpo);
  if (showNpo) handleEpNpoUnknownChange();
}

function applyEyePainTrackUi(trackVal) {
  if (typeof document === 'undefined') return;
  const track = trackVal || getEpRadioValue('epCauseTrack');
  const showTrauma = track === 'trauma' || track === 'unsure';
  const showNonTrauma = track === 'non_trauma' || track === 'unsure';

  const hint = document.getElementById('epTrackPromptHint');
  if (hint) hint.classList.toggle('hidden', Boolean(track));

  const badge = document.getElementById('epActiveTrackBadge');
  if (badge) {
    if (track && EP_LABELS.trackBadge[track]) {
      badge.textContent = EP_LABELS.trackBadge[track];
      badge.classList.remove('hidden');
    } else {
      badge.textContent = '';
      badge.classList.add('hidden');
    }
  }

  setEpBlockVisible('epTraumaCard1Block', showTrauma);
  setEpBlockVisible('epTraumaAppBlock', showTrauma);
  if (!showTrauma) {
    ['epChemBranch', 'epWashDurWrap', 'epMechBluntWrap', 'epMechSharpWrap', 'epMechRetainedWrap',
     'epMechMetalWrap', 'epMechPlantWrap', 'epMechDustWrap', 'epMechOtherTraumaWrap'].forEach(id => setEpBlockVisible(id, false));
  } else {
    handleEpTraumaMechChange();
  }

  setEpBlockVisible('epNonTraumaCard1Block', showNonTrauma);
  setEpBlockVisible('epNonTraumaAppBlock', showNonTrauma);
  setEpBlockVisible('epHaloVisionCardWrap', showNonTrauma);
  setEpBlockVisible('epNonTraumaAssocBlock', showNonTrauma);
  if (!showNonTrauma) {
    setEpBlockVisible('epClBranch', false);
    setEpBlockVisible('epProcBranch', false);
  } else {
    syncEpNonTraumaRiskBranches();
  }

  syncEyePainDynamicContext();
  if (typeof scheduleLucideRefresh === 'function') scheduleLucideRefresh();
}

function handleEpTrackChange(val) {
  applyEyePainTrackUi(val);
}

function getEpTouchedPainScore() {
  if (!epPainScoreTouched || typeof document === 'undefined') return null;
  const active = document.querySelector('[data-ep-pain].border-medical-500');
  return active ? Number(active.getAttribute('data-ep-pain')) : null;
}

function collectEpClinicalData() {
  const causeTrack = getEpRadioValue('epCauseTrack');
  const eyeSide = getEpRadioValue('epEyeSide');
  const durationVal = (document.getElementById('epDurationVal')?.value || '').trim();
  const durationUnit = document.getElementById('epDurationUnit')?.value || 'hours';
  const eventTimeUnknown = Boolean(document.getElementById('epEventTimeUnknown')?.checked);
  const eventTime = eventTimeUnknown ? '' : (document.getElementById('epEventTime')?.value || '').trim();
  const painScore = getEpTouchedPainScore();

  const traumaMechanisms = getEpCheckedValues('epTraumaMech');
  const chemicalType = getEpRadioValue('epChemicalType');
  const chemicalNameText = (document.getElementById('epChemicalNameText')?.value || '').trim();
  const washStatus = getEpRadioValue('epWashStatus');
  const washDurationText = (document.getElementById('epWashDurationText')?.value || '').trim();
  const mechBluntText = (document.getElementById('epMechBluntText')?.value || '').trim();
  const mechSharpText = (document.getElementById('epMechSharpText')?.value || '').trim();
  const mechRetainedText = (document.getElementById('epMechRetainedText')?.value || '').trim();
  const mechMetalText = (document.getElementById('epMechMetalText')?.value || '').trim();
  const mechPlantText = (document.getElementById('epMechPlantText')?.value || '').trim();
  const mechDustText = (document.getElementById('epMechDustText')?.value || '').trim();
  const mechOtherTraumaText = (document.getElementById('epMechOtherTraumaText')?.value || '').trim();
  const eyeProtection = getEpRadioValue('epEyeProtection');

  const onsetPattern = getEpRadioValue('epOnsetPattern');
  const painCharacteristics = getEpCheckedValues('epPainChar');
  const nonTraumaRiskNone = Boolean(document.getElementById('epRiskNone')?.checked);
  const nonTraumaRisks = getEpCheckedValues('epNonTraumaRisk');
  const clHabits = getEpCheckedValues('epClHabits');
  const procTiming = getEpRadioValue('epProcTiming');
  const procNameText = (document.getElementById('epProcNameText')?.value || '').trim();

  const visionNone = Boolean(document.getElementById('epVisionNone')?.checked);
  const visionChanges = getEpCheckedValues('epVisionChanges');
  const visionBaseline = getEpRadioValue('epVisionBaseline');

  const appearanceNone = Boolean(document.getElementById('epAppNone')?.checked);
  const appShared = getEpCheckedValues('epAppShared');
  const appTrauma = getEpCheckedValues('epAppTrauma');
  const appNonTrauma = getEpCheckedValues('epAppNonTrauma');

  const assocNone = Boolean(document.getElementById('epAssocNone')?.checked);
  const assocSymptoms = getEpCheckedValues('epAssocSymptoms');

  const hxNone = Boolean(document.getElementById('epHxNone')?.checked);
  const ocularHx = getEpCheckedValues('epOcularHx');
  const dmHtText = (document.getElementById('epDmHtText')?.value || '').trim();
  const autoimmuneText = (document.getElementById('epAutoimmuneText')?.value || '').trim();
  const pastSurgText = (document.getElementById('epPastSurgText')?.value || '').trim();
  const anticoagText = (document.getElementById('epAnticoagText')?.value || '').trim();

  const priorCareNone = Boolean(document.getElementById('epCareNone')?.checked);
  const priorCare = getEpCheckedValues('epPriorCare');
  const abxDropText = (document.getElementById('epAbxDropText')?.value || '').trim();
  const steroidDropText = (document.getElementById('epSteroidDropText')?.value || '').trim();
  const painkillerText = (document.getElementById('epPainkillerText')?.value || '').trim();

  const tetanusHx = getEpRadioValue('epTetanusHx');
  const npoTimeUnknown = Boolean(document.getElementById('epNpoTimeUnknown')?.checked);
  const npoTime = npoTimeUnknown ? '' : (document.getElementById('epNpoTime')?.value || '').trim();
  const npoDuration = getEpRadioValue('epNpoDuration');
  const otherSymptomsFree = (document.getElementById('epOtherSymptomsFree')?.value || '').trim();

  return {
    causeTrack, eyeSide, durationVal, durationUnit, eventTimeUnknown, eventTime, painScore,
    traumaMechanisms, chemicalType, chemicalNameText, washStatus, washDurationText,
    mechBluntText, mechSharpText, mechRetainedText, mechMetalText, mechPlantText, mechDustText, mechOtherTraumaText,
    eyeProtection, onsetPattern, painCharacteristics, nonTraumaRiskNone, nonTraumaRisks, clHabits, procTiming, procNameText,
    visionNone, visionChanges, visionBaseline, appearanceNone, appShared, appTrauma, appNonTrauma,
    assocNone, assocSymptoms, hxNone, ocularHx, dmHtText, autoimmuneText, pastSurgText, anticoagText,
    priorCareNone, priorCare, abxDropText, steroidDropText, painkillerText,
    tetanusHx, npoTimeUnknown, npoTime, npoDuration, otherSymptomsFree
  };
}

function hydrateEpFormFields(p) {
  setEpRadioValue('epCauseTrack', p.causeTrack || '');
  applyEyePainTrackUi(p.causeTrack || '');
  setEpRadioValue('epEyeSide', p.eyeSide || '');
  const durEl = document.getElementById('epDurationVal');
  if (durEl) durEl.value = (p.durationVal !== undefined && p.durationVal !== null && p.durationVal !== '') ? String(p.durationVal) : '';
  const unitEl = document.getElementById('epDurationUnit');
  if (unitEl) unitEl.value = p.durationUnit || 'hours';
  const tmUnkEl = document.getElementById('epEventTimeUnknown');
  if (tmUnkEl) tmUnkEl.checked = Boolean(p.eventTimeUnknown);
  handleEpTimeUnknownChange();
  const tmEl = document.getElementById('epEventTime');
  if (tmEl && !p.eventTimeUnknown) tmEl.value = p.eventTime || '';
  if (p.painScore !== undefined && p.painScore !== null && p.painScore !== '') setEpPainScore(p.painScore);
  else clearEpPainScore();

  setEpCheckboxValues('epTraumaMech', p.traumaMechanisms);
  setEpRadioValue('epChemicalType', p.chemicalType || '');
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('epChemicalNameText', p.chemicalNameText);
  setEpRadioValue('epWashStatus', p.washStatus || '');
  handleEpWashStatusChange();
  setVal('epWashDurationText', p.washDurationText);
  setVal('epMechBluntText', p.mechBluntText);
  setVal('epMechSharpText', p.mechSharpText);
  setVal('epMechRetainedText', p.mechRetainedText);
  setVal('epMechMetalText', p.mechMetalText);
  setVal('epMechPlantText', p.mechPlantText);
  setVal('epMechDustText', p.mechDustText);
  setVal('epMechOtherTraumaText', p.mechOtherTraumaText);
  handleEpTraumaMechChange();
  setEpRadioValue('epEyeProtection', p.eyeProtection || '');

  setEpRadioValue('epOnsetPattern', p.onsetPattern || '');
  setEpCheckboxValues('epPainChar', p.painCharacteristics);
  const rkNone = document.getElementById('epRiskNone');
  if (rkNone) rkNone.checked = Boolean(p.nonTraumaRiskNone);
  setEpCheckboxValues('epNonTraumaRisk', p.nonTraumaRisks);
  setEpCheckboxValues('epClHabits', p.clHabits);
  setEpRadioValue('epProcTiming', p.procTiming || '');
  setVal('epProcNameText', p.procNameText);
  syncEpNonTraumaRiskBranches();

  const visNone = document.getElementById('epVisionNone');
  if (visNone) visNone.checked = Boolean(p.visionNone);
  setEpCheckboxValues('epVisionChanges', p.visionChanges);
  setEpRadioValue('epVisionBaseline', p.visionBaseline || '');
  syncEpVisionBranch();

  const appNone = document.getElementById('epAppNone');
  if (appNone) appNone.checked = Boolean(p.appearanceNone);
  setEpCheckboxValues('epAppShared', p.appShared);
  setEpCheckboxValues('epAppTrauma', p.appTrauma);
  setEpCheckboxValues('epAppNonTrauma', p.appNonTrauma);

  const assocNone = document.getElementById('epAssocNone');
  if (assocNone) assocNone.checked = Boolean(p.assocNone);
  setEpCheckboxValues('epAssocSymptoms', p.assocSymptoms);

  const hxNone = document.getElementById('epHxNone');
  if (hxNone) hxNone.checked = Boolean(p.hxNone);
  setEpCheckboxValues('epOcularHx', p.ocularHx);
  setVal('epDmHtText', p.dmHtText);
  setVal('epAutoimmuneText', p.autoimmuneText);
  setVal('epPastSurgText', p.pastSurgText);
  setVal('epAnticoagText', p.anticoagText);
  syncEpHxBranches();

  const careNone = document.getElementById('epCareNone');
  if (careNone) careNone.checked = Boolean(p.priorCareNone);
  setEpCheckboxValues('epPriorCare', p.priorCare);
  setVal('epAbxDropText', p.abxDropText);
  setVal('epSteroidDropText', p.steroidDropText);
  setVal('epPainkillerText', p.painkillerText);
  syncEpCareBranches();

  syncEyePainDynamicContext();
  setEpRadioValue('epTetanusHx', p.tetanusHx || '');
  const npoUnk = document.getElementById('epNpoTimeUnknown');
  if (npoUnk) npoUnk.checked = Boolean(p.npoTimeUnknown);
  handleEpNpoUnknownChange();
  const npoEl = document.getElementById('epNpoTime');
  if (npoEl && !p.npoTimeUnknown) npoEl.value = p.npoTime || '';
  setEpRadioValue('epNpoDuration', p.npoDuration || '');
  setVal('epOtherSymptomsFree', p.otherSymptomsFree);
}

function resetEpForm() {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('eyePainQuestionnaireSection');
  if (sec) clearEpDomBlock(sec);
  const unitEl = document.getElementById('epDurationUnit');
  if (unitEl) unitEl.value = 'hours';
  const evWrap = document.getElementById('epEventTimeWrap');
  if (evWrap) evWrap.classList.remove('hidden');
  const npoWrap = document.getElementById('epNpoTimeWrap');
  if (npoWrap) npoWrap.classList.remove('hidden');
  clearEpPainScore();
  syncEpVisionBranch();
  syncEpHxBranches();
  syncEpCareBranches();
  applyEyePainTrackUi('');
}

function buildEpClinicalReport(p) {
  const track = p.causeTrack || '';
  const trackTh = EP_LABELS.causeTrack[track] || 'ไม่ได้ระบุ';
  const sideTh = EP_LABELS.side[p.eyeSide] || 'ไม่ได้ระบุ';
  const durTh = p.durationVal ? `${p.durationVal} ${EP_LABELS.durationUnit[p.durationUnit] || 'ชั่วโมง'}` : 'ไม่ได้ระบุ';
  const timeTh = p.eventTimeUnknown ? 'จำเวลาไม่ได้' : (p.eventTime || 'ไม่ได้ระบุ');
  const painTh = (p.painScore !== null && p.painScore !== undefined && p.painScore !== '') ? `${p.painScore}/10` : 'ไม่ได้ระบุ';

  const mechList = (p.traumaMechanisms || []).map(k => {
    let lbl = EP_LABELS.traumaMech[k] || k;
    if (k === 'chemical') {
      const subs = [];
      if (p.chemicalType) subs.push(EP_LABELS.chemicalType[p.chemicalType] || p.chemicalType);
      if (p.chemicalNameText) subs.push(p.chemicalNameText);
      if (p.washStatus) {
        const w = EP_LABELS.washStatus[p.washStatus] || p.washStatus;
        subs.push(p.washStatus === 'washed' && p.washDurationText ? `${w} (${p.washDurationText})` : w);
      }
      if (subs.length) lbl += ` [${subs.join('; ')}]`;
    } else if (k === 'blunt' && p.mechBluntText) lbl += ` (${p.mechBluntText})`;
    else if (k === 'sharp_penetrating' && p.mechSharpText) lbl += ` (${p.mechSharpText})`;
    else if (k === 'retained_fb' && p.mechRetainedText) lbl += ` (${p.mechRetainedText})`;
    else if (k === 'metal_chip' && p.mechMetalText) lbl += ` (${p.mechMetalText})`;
    else if (k === 'plant_soil' && p.mechPlantText) lbl += ` (${p.mechPlantText})`;
    else if (k === 'dust_insect' && p.mechDustText) lbl += ` (${p.mechDustText})`;
    else if (k === 'other_trauma' && p.mechOtherTraumaText) lbl += ` (${p.mechOtherTraumaText})`;
    return lbl;
  });

  const positives = [];
  const negatives = [];

  if (p.eyeProtection && (track === 'trauma' || track === 'unsure')) {
    if (p.eyeProtection === 'not_worn') positives.push('ไม่ได้สวมแว่นตาหรืออุปกรณ์ป้องกันขณะเกิดเหตุ');
    else if (p.eyeProtection === 'worn') positives.push('สวมแว่นตาหรืออุปกรณ์ป้องกันขณะเกิดเหตุ');
  }
  if (track === 'non_trauma' || track === 'unsure') {
    if (p.onsetPattern) positives.push(`การเริ่มต้นอาการ: ${EP_LABELS.onset[p.onsetPattern] || p.onsetPattern}`);
    (p.painCharacteristics || []).forEach(k => positives.push(EP_LABELS.painChar[k] || k));
    if (p.nonTraumaRiskNone) negatives.push('ไม่มีประวัติเสี่ยงก่อนมีอาการ (ไม่ได้ใส่คอนแทคเลนส์ / ไม่ได้เพิ่งผ่าตัดตา)');
    else (p.nonTraumaRisks || []).forEach(k => {
      let lbl = EP_LABELS.nonTraumaRisk[k] || k;
      if (k === 'contact_lens' && p.clHabits?.length) lbl += ` (${p.clHabits.map(c => EP_LABELS.clHabit[c] || c).join(', ')})`;
      if (k === 'recent_procedure') {
        const ps = [];
        if (p.procTiming) ps.push(EP_LABELS.procTiming[p.procTiming] || p.procTiming);
        if (p.procNameText) ps.push(p.procNameText);
        if (ps.length) lbl += ` (${ps.join(' - ')})`;
      }
      positives.push(lbl);
    });
  }

  if (p.visionNone) {
    negatives.push('มองเห็นชัดเจนปกติ (ไม่มีตามัวหรือภาพซ้อน)');
  } else if (p.visionChanges?.length) {
    p.visionChanges.forEach(k => {
      let lbl = EP_LABELS.vision[k] || k;
      if ((k === 'acute_blur' || k === 'vision_loss') && p.visionBaseline) lbl += ` (${EP_LABELS.visionBaseline[p.visionBaseline] || p.visionBaseline})`;
      positives.push(lbl);
    });
  }

  const allApp = [
    ...(p.appShared || []).map(k => EP_LABELS.appShared[k] || k),
    ...(p.appTrauma || []).map(k => EP_LABELS.appTrauma[k] || k),
    ...(p.appNonTrauma || []).map(k => EP_LABELS.appNonTrauma[k] || k)
  ];
  if (p.appearanceNone) negatives.push('ไม่มีลักษณะผิดปกติภายนอกของดวงตาและเปลือกตา');
  else allApp.forEach(t => positives.push(t));

  if (track === 'non_trauma' || track === 'unsure') {
    if (p.assocNone) negatives.push('ไม่มีอาการคลื่นไส้ อาเจียน ปวดศีรษะรุนแรง หรือไข้ร่วมด้วย');
    else (p.assocSymptoms || []).forEach(k => positives.push(EP_LABELS.assoc[k] || k));
  }

  if (p.hxNone) {
    negatives.push('ไม่มีประวัติโรคตาเดิมหรือใช้ยาละลายลิ่มเลือด');
  } else if (p.ocularHx?.length) {
    p.ocularHx.forEach(k => {
      let lbl = EP_LABELS.ocularHx[k] || k;
      if (k === 'dm_ht' && p.dmHtText) lbl += ` (${p.dmHtText})`;
      if (k === 'autoimmune_thyroid' && p.autoimmuneText) lbl += ` (${p.autoimmuneText})`;
      if (k === 'past_eye_surgery' && p.pastSurgText) lbl += ` (${p.pastSurgText})`;
      if (k === 'anticoag_antiplatelet' && p.anticoagText) lbl += ` (${p.anticoagText})`;
      positives.push(lbl);
    });
  }

  if (p.priorCareNone) {
    negatives.push('ยังไม่ได้ใช้ยาหยอดตาหรือการรักษาใดๆ มาก่อน');
  } else if (p.priorCare?.length) {
    p.priorCare.forEach(k => {
      let lbl = EP_LABELS.priorCare[k] || k;
      if (k === 'antibiotic_drops' && p.abxDropText) lbl += ` (${p.abxDropText})`;
      if (k === 'steroid_unknown_drops' && p.steroidDropText) lbl += ` (${p.steroidDropText})`;
      if (k === 'oral_painkiller' && p.painkillerText) lbl += ` (${p.painkillerText})`;
      positives.push(lbl);
    });
  }

  const posOut = positives.length ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  const negOut = negatives.length ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const tetanusTh = p.tetanusHx ? (EP_LABELS.tetanus[p.tetanusHx] || p.tetanusHx) : '';
  const npoHasInfo = p.npoTimeUnknown || p.npoTime || p.npoDuration;
  const npoParts = [];
  if (p.npoTimeUnknown) npoParts.push('จำเวลาไม่ได้');
  else if (p.npoTime) npoParts.push(`${p.npoTime} น.`);
  if (p.npoDuration) npoParts.push(`งดมาแล้ว ${EP_LABELS.npoDuration[p.npoDuration] || p.npoDuration}`);
  const npoTh = npoParts.join(' / ');

  const rfs = evaluateEpRedFlags(p);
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

  const rapidLines = [
    `[Chief Complaint (CC)]`,
    `ปวดตา / เจ็บตา (${ageDisplay}, ${sideTh}) มาด้วยอาการเมื่อ ${durTh} (เวลาเริ่ม/เกิดเหตุ: ${timeTh})`,
    ``,
    `[History of Present Illness (HPI)]`,
    `• ข้างที่มีอาการ: ${sideTh} | ลักษณะสาเหตุนำ: ${trackTh}`
  ];
  if (mechList.length) rapidLines.push(`• กลไก / สิ่งเข้าตา: ${mechList.join('; ')}`);
  rapidLines.push(`• ระดับความปวดตา: ${painTh}`);
  if (tetanusTh) rapidLines.push(`• ประวัติวัคซีนป้องกันบาดทะยัก: ${tetanusTh}`);
  if (npoHasInfo) rapidLines.push(`• งดน้ำและอาหารล่าสุด (NPO): ${npoTh}`);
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
  const calcEsi = p.esi_level || (rfs.length > 0 ? Math.min(...rfs.map(r => r.triageLevel || 2)) : 4);
  rapidLines.push(`• ESI Triage Level: ESI ${calcEsi}`);
  rapidLines.push(``);
  rapidLines.push(`[Doctor's Clinical Addendum & Exam]`);
  rapidLines.push(`• ประวัติเพิ่มเติม/แก้ไขโดยแพทย์: ${docNotes.additional_hpi || '-'}`);
  rapidLines.push(`• สัญญาณชีพและการตรวจร่างกาย: ${docNotes.physical_exam || '-'}`);
  rapidLines.push(`• การวินิจฉัยเบื้องต้น (Impression): ${docNotes.preliminary_dx || '-'}`);
  rapidLines.push(`• แผนการรักษา (Plan/Orders): ${docNotes.plan || '-'}`);

  const rapid = p.custom_rapid_note || rapidLines.join('\n');

  const narrParts = [
    `ผู้ป่วย ${p.name || 'ไม่ระบุชื่อ'} (${ageDisplay}) มาด้วยอาการสำคัญ ปวดตา/เจ็บตา (${sideTh}) เป็นมา ${durTh} (เวลาเริ่ม/เกิดเหตุ: ${timeTh})`,
    `ลักษณะสาเหตุนำ: ${trackTh}` + (mechList.length ? ` โดยพบกลไก/สิ่งเข้าตา: ${mechList.join('; ')}` : ''),
    `ระดับความปวด ${painTh}`
  ];
  if (positives.length) narrParts.push(`อาการและประวัติสำคัญที่พบ: ${positives.join(', ')}`);
  if (negatives.length) narrParts.push(`อาการ/ประวัติที่ปฏิเสธ: ${negatives.join(', ')}`);
  if (tetanusTh) narrParts.push(`ประวัติวัคซีนบาดทะยัก: ${tetanusTh}`);
  if (npoHasInfo) narrParts.push(`เวลางดน้ำและอาหาร: ${npoTh}`);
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
        chief_complaint: 'eye_pain',
        triage_urgency_flag: rfs.length > 0,
        calculated_triage_level: calcEsi,
        red_flags_count: rfs.length
      },
      eye_pain_profile: {
        cause_track: track || 'unspecified',
        eye_side: p.eyeSide || 'unspecified',
        duration: durTh,
        pain_score: painScoreThOrNull(p.painScore),
        trauma_mechanisms: p.traumaMechanisms || [],
        vision_changes: p.visionChanges || []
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

function painScoreThOrNull(val) {
  return (val !== null && val !== undefined && val !== '') ? Number(val) : null;
}

function evaluateEpRedFlags(p) {
  const rfs = [];
  const mechs = new Set(p.traumaMechanisms || []);
  const vis = new Set(p.visionChanges || []);
  const appShared = new Set(p.appShared || []);
  const appNon = new Set(p.appNonTrauma || []);
  const painChars = new Set(p.painCharacteristics || []);
  const risks = new Set(p.nonTraumaRisks || []);
  const assoc = new Set(p.assocSymptoms || []);
  const prior = new Set(p.priorCare || []);
  const painNum = painScoreThOrNull(p.painScore);
  const acuteBlurWorse = vis.has('acute_blur') && p.visionBaseline !== 'unchanged_old';
  const acuteLossWorse = vis.has('vision_loss') && p.visionBaseline !== 'unchanged_old';
  const hasAnyEyeAnomaly = acuteBlurWorse || acuteLossWorse || vis.has('photophobia') ||
    appShared.size > 0 || appNon.size > 0 || (painNum !== null && painNum >= 4);

  // 1. Chemical Burn
  if (mechs.has('chemical')) {
    const typeLbl = EP_LABELS.chemicalType[p.chemicalType] || '';
    const detail = [typeLbl, p.chemicalNameText, EP_LABELS.washStatus[p.washStatus]].filter(Boolean).join(', ');
    rfs.push({
      key: 'rf_ep_chemical_burn',
      textTh: `สารเคมีเข้าตา (Chemical Ocular Burn — Irrigation STAT)${detail ? `: ${detail}` : ''}`,
      risk: 'Critical Emergency (ESI 1-2)',
      triageLevel: 1
    });
  }

  // 2. Open Globe / Penetrating Trauma / IOFB (excluding pupil shape / aqueous leak per user comment)
  const iofbMetalRisk = mechs.has('metal_chip') && (appShared.has('subconj_hyphema') || acuteBlurWorse || acuteLossWorse || (painNum !== null && painNum >= 4));
  const bluntHyphemaRisk = mechs.has('blunt') && (appShared.has('subconj_hyphema') || acuteBlurWorse || acuteLossWorse);
  if (mechs.has('sharp_penetrating') || mechs.has('retained_fb') || iofbMetalRisk || bluntHyphemaRisk) {
    const reasons = [];
    if (mechs.has('sharp_penetrating')) reasons.push('วัตถุมีคมบาด/ทิ่มแทง');
    if (mechs.has('retained_fb')) reasons.push('มีวัตถุปักคาในตา');
    if (iofbMetalRisk) reasons.push('เศษโลหะเจียร/ตอกความเร็วสูง');
    if (bluntHyphemaRisk) reasons.push('กระแทกของแข็งร่วมกับเลือดออกในตา/ตามัวลงชัดเจน');
    rfs.push({
      key: 'rf_ep_open_globe_iofb',
      textTh: `สงสัยลูกตาแตก / ทะลุ หรือสิ่งแปลกปลอมในลูกตา (Open Globe / IOFB Shield & NPO): ${reasons.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 3. Acute Angle-Closure Glaucoma
  const severePain = (painNum !== null && painNum >= 7) || painChars.has('throbbing_severe') || painChars.has('deep_orbital');
  const systemicGlaucoma = assoc.has('nausea') || assoc.has('vomiting') || assoc.has('ipsilateral_headache');
  const haloWithSymptom = vis.has('halos') && (appShared.has('redness') || acuteBlurWorse || (painNum !== null && painNum >= 3) || painChars.size > 0);
  if (haloWithSymptom || (severePain && (acuteBlurWorse || acuteLossWorse || systemicGlaucoma))) {
    rfs.push({
      key: 'rf_ep_angle_closure_glaucoma',
      textTh: 'สงสัยต้อหินมุมปิดเฉียบพลัน (Acute Angle-Closure Glaucoma — STAT IOP Check)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 4. Acute Endophthalmitis
  if (risks.has('recent_procedure') && (acuteBlurWorse || acuteLossWorse || appShared.has('redness') || appNon.has('purulent_discharge') || (painNum !== null && painNum >= 3))) {
    const timing = EP_LABELS.procTiming[p.procTiming] || 'เพิ่งทำหัตถการ';
    rfs.push({
      key: 'rf_ep_endophthalmitis',
      textTh: `สงสัยติดเชื้อในลูกตาหลังหัตถการ (Acute Endophthalmitis Risk: ${timing})`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 5. Orbital Cellulitis
  if (appNon.has('lid_red_hot') && (appNon.has('proptosis') || appShared.has('restricted_move') || painChars.has('worse_eye_move') || vis.has('diplopia') || acuteBlurWorse || acuteLossWorse || assoc.has('fever'))) {
    rfs.push({
      key: 'rf_ep_orbital_cellulitis',
      textTh: 'สงสัยเนื้อเยื่อรอบเบ้าตาอักเสบ (Orbital Cellulitis — Urgent CT Orbit / IV Abx)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 6. Infectious Keratitis / Corneal Ulcer
  const keratitisVector = risks.has('contact_lens') || mechs.has('plant_soil') || prior.has('herbal_folk_wash');
  const keratitisSeverity = acuteBlurWorse || acuteLossWorse || vis.has('photophobia') || appNon.has('purulent_discharge') || (painNum !== null && painNum >= 7);
  if (appNon.has('corneal_white_spot') || (keratitisVector && keratitisSeverity)) {
    rfs.push({
      key: 'rf_ep_corneal_ulcer',
      textTh: 'สงสัยแผลติดเชื้อที่กระจกตา (Infectious Keratitis / Corneal Ulcer)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 7. Herpes Zoster Ophthalmicus
  if (assoc.has('zoster_rash')) {
    rfs.push({
      key: 'rf_ep_herpes_zoster_ophthalmicus',
      textTh: 'สงสัยงูสวัดขึ้นตา (Herpes Zoster Ophthalmicus — Early Antiviral & Corneal Exam)',
      risk: 'High Risk (ESI 2-3)',
      triageLevel: 2
    });
  }

  // 8. Acute Vision Loss / Retinal Detachment / Optic Neuritis / GCA / Neuro
  const ageNum = Number(p.age);
  const gcaSuspicion = Number.isFinite(ageNum) && ageNum >= 50 && assoc.has('temple_jaw_pain') && hasAnyEyeAnomaly;
  const opticNeuritis = (acuteBlurWorse || acuteLossWorse) && (painChars.has('worse_eye_move') || appShared.has('restricted_move'));
  if (acuteLossWorse || vis.has('floaters_flashes_curtain') || assoc.has('neuro_deficit') || opticNeuritis || gcaSuspicion) {
    rfs.push({
      key: 'rf_ep_acute_vision_neuro_gca',
      textTh: 'ภาวะสูญเสียการมองเห็นเฉียบพลัน / เส้นประสาทตา / จอประสาทตา หรือระบบประสาท (Urgent Ophthalmic/Neuro Eval)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  return rfs;
}

registerCcModule({
  id: 'eye_pain',
  recordCc: 'eye_pain',
  sectionDomId: 'eyePainQuestionnaireSection',
  titleTh: 'ปวดตา / เจ็บตา',
  titleEn: 'Eye pain / Ocular pain',
  icon: 'eye',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  timeFields: ['epEventTime', 'epNpoTime'],
  doctorCcBadgeHtml: '<i data-lucide="eye" class="w-3.5 h-3.5 mr-1 text-medical-600"></i> CC: ปวดตา / เจ็บตา',
  formHtml: EP_FORM_HTML,
  algorithm: {
    id: 'eye_pain',
    schemaCode: 'eye_pain',
    titleTh: 'ปวดตา / เจ็บตา',
    titleEn: 'Eye pain / Ocular pain',
    triageLevelRules: [
      { level: 1, criteria: 'Chemical ocular burn requiring immediate continuous irrigation' },
      { level: 2, criteria: 'Open globe / IOFB risk, acute angle-closure glaucoma, acute endophthalmitis, orbital cellulitis, infectious keratitis / corneal ulcer, herpes zoster ophthalmicus, or acute vision loss / optic neuritis / GCA' },
      { level: 4, criteria: 'Uncomplicated superficial irritation or allergic conjunctivitis with preserved vision and zero red flags' }
    ]
  },
  branchIds: [
    'epActiveTrackBadge', 'epTraumaCard1Block', 'epNonTraumaCard1Block', 'epTraumaAppBlock',
    'epNonTraumaAppBlock', 'epHaloVisionCardWrap', 'epNonTraumaAssocBlock', 'epChemBranch',
    'epWashDurWrap', 'epMechBluntWrap', 'epMechSharpWrap', 'epMechRetainedWrap',
    'epMechMetalWrap', 'epMechPlantWrap', 'epMechDustWrap', 'epMechOtherTraumaWrap',
    'epClBranch', 'epProcBranch', 'epVisionBaselineBranch', 'epDmHtWrap', 'epAutoimmuneWrap',
    'epPastSurgWrap', 'epAnticoagWrap', 'epAbxDropWrap', 'epSteroidDropWrap', 'epPainkillerWrap',
    'epTetanusBlock', 'epNpoBlock'
  ],
  onSelectForm() { applyEyePainTrackUi(getEpRadioValue('epCauseTrack')); },
  onActivate() { applyEyePainTrackUi(getEpRadioValue('epCauseTrack')); },
  resetForm() { resetEpForm(); },
  clearForm() { resetEpForm(); },

  collectIntake(ctx = {}) {
    const d = collectEpClinicalData();
    const name = ctx.patientName || (typeof document !== 'undefined' ? document.getElementById('patientNameInput')?.value.trim() : '') || 'ผู้ป่วยใหม่';
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (typeof document !== 'undefined' ? document.getElementById('patientAgeInput')?.value.trim() : '');
    const titleVal = ctx.patientTitle || (typeof document !== 'undefined' ? document.getElementById('patientTitleSelect')?.value : '') || '';
    let gender = ctx.gender || '';
    if (!gender && titleVal) gender = /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(titleVal) ? 'หญิง' : 'ชาย';

    const existingPmh = (typeof readUniversalPmhData === 'function') ? readUniversalPmhData() : {};
    const p = {
      id: ctx.recordId || ctx.id || `ep-${Date.now()}`,
      queue_number: ctx.queueNumber || ctx.queue_number || 'ER-001',
      hn: ctx.randomHn || ctx.hn || '-',
      name,
      age: ageVal !== '' && ageVal !== undefined ? Number(ageVal) || ageVal : '',
      ageUnit: ctx.patientAgeUnit || ctx.ageUnit || 'years',
      gender: gender || 'ไม่ระบุ',
      chief_complaint: 'eye_pain',
      chief_complaint_title: 'ปวดตา / เจ็บตา',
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

  populateForm(patient) {
    this.hydrateForm(patient);
  },

  hydrateForm(patient) {
    if (!patient) return;
    hydrateEpFormFields(patient);
  },

  updateOutputs(patient) {
    const p = patient || {};
    const out = buildEpClinicalReport(p);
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

  isRedFlag(patient) { return evaluateEpRedFlags(patient || {}).length > 0; },
  evaluateRedFlags(patient) { return evaluateEpRedFlags(patient || {}); },

  seedPatients: [
    {
      id: 'case-eye-01',
      queue_number: 'E1-201',
      hn: '6799301',
      name: 'นายสมชาย แซ่ตั้ง',
      age: 38,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'eye_pain',
      chief_complaint_title: 'ปวดตา / เจ็บตา',
      status: 'waiting',
      timestamp: '2026-11-30T10:15:00.000Z',
      causeTrack: 'trauma',
      eyeSide: 'right',
      durationVal: 20,
      durationUnit: 'minutes',
      eventTime: '09:55',
      painScore: 9,
      traumaMechanisms: ['chemical'],
      chemicalType: 'alkali',
      chemicalNameText: 'น้ำยาล้างท่ออุดตันโซดาไฟ',
      washStatus: 'washed',
      washDurationText: 'ล้างน้ำประปาต่อเนื่อง 10 นาทีระหว่างทางมา รพ.',
      eyeProtection: 'not_worn',
      visionChanges: ['acute_blur', 'photophobia'],
      visionBaseline: 'worse',
      appShared: ['redness', 'tearing'],
      appTrauma: ['retained_grit'],
      hxNone: true,
      priorCare: ['saline_water_wash'],
      npoTime: '08:00',
      npoDuration: '2_to_6h',
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-eye-02',
      queue_number: 'E2-202',
      hn: '6799302',
      name: 'นางสมหญิง วัฒนากูล',
      age: 64,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'eye_pain',
      chief_complaint_title: 'ปวดตา / เจ็บตา',
      status: 'waiting',
      timestamp: '2026-11-30T10:30:00.000Z',
      causeTrack: 'non_trauma',
      eyeSide: 'left',
      durationVal: 3,
      durationUnit: 'hours',
      eventTime: '07:30',
      painScore: 9,
      onsetPattern: 'sudden',
      painCharacteristics: ['deep_orbital', 'throbbing_severe', 'radiating_head'],
      nonTraumaRiskNone: true,
      visionChanges: ['acute_blur', 'halos'],
      visionBaseline: 'worse',
      appShared: ['redness', 'tearing'],
      assocSymptoms: ['nausea', 'vomiting', 'ipsilateral_headache'],
      ocularHx: ['dm_ht'],
      priorCare: ['oral_painkiller'],
      painkillerText: 'พาราเซตามอล 500 mg ไม่ทุเลา',
      npoTime: '07:00',
      npoDuration: '2_to_6h',
      otherSymptomsFree: 'ปวดเบ้าตาซ้ายมากจนอาเจียน 2 ครั้ง',
      hospRecordStatus: 'self',
      underlying: ['ความดันโลหิตสูง'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Amlodipine 5 mg',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-eye-03',
      queue_number: 'E2-203',
      hn: '6799303',
      name: 'น.ส.ณัฐธิดา ศิริพร',
      age: 23,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'eye_pain',
      chief_complaint_title: 'ปวดตา / เจ็บตา',
      status: 'waiting',
      timestamp: '2026-11-30T11:00:00.000Z',
      causeTrack: 'unsure',
      eyeSide: 'right',
      durationVal: 2,
      durationUnit: 'days',
      eventTimeUnknown: true,
      painScore: 7,
      traumaMechanisms: ['dust_insect'],
      mechDustText: 'ไม่แน่ใจว่ามีฝุ่นกระเด็นเข้าตาเมื่อ 2 วันก่อนร่วมด้วยหรือไม่',
      eyeProtection: 'not_worn',
      onsetPattern: 'gradual',
      painCharacteristics: ['gritty_fb', 'worse_light'],
      nonTraumaRisks: ['contact_lens'],
      clHabits: ['overnight', 'removed'],
      visionChanges: ['acute_blur', 'photophobia'],
      visionBaseline: 'worse',
      appShared: ['redness', 'tearing'],
      appNonTrauma: ['purulent_discharge', 'corneal_white_spot'],
      assocNone: true,
      hxNone: true,
      priorCare: ['artificial_tears'],
      npoTime: '08:30',
      npoDuration: '2_to_6h',
      otherSymptomsFree: '',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-eye-04',
      queue_number: 'E4-204',
      hn: '6799304',
      name: 'นายประวิทย์ จันทร์สุวรรณ',
      age: 31,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'eye_pain',
      chief_complaint_title: 'ปวดตา / เจ็บตา',
      status: 'waiting',
      timestamp: '2026-11-30T11:15:00.000Z',
      causeTrack: 'non_trauma',
      eyeSide: 'both',
      durationVal: 1,
      durationUnit: 'days',
      eventTime: '09:00',
      painScore: 2,
      onsetPattern: 'gradual',
      painCharacteristics: ['itching', 'gritty_fb'],
      nonTraumaRisks: ['screen_sleep_deprived'],
      visionNone: true,
      appShared: ['redness', 'tearing'],
      assocNone: true,
      hxNone: true,
      priorCareNone: true,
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
  window.handleEpTrackChange = handleEpTrackChange;
  window.applyEyePainTrackUi = applyEyePainTrackUi;
  window.handleEpTimeUnknownChange = handleEpTimeUnknownChange;
  window.handleEpNpoUnknownChange = handleEpNpoUnknownChange;
  window.setEpPainScore = setEpPainScore;
  window.clearEpPainScore = clearEpPainScore;
  window.handleEpNoneToggle = handleEpNoneToggle;
  window.handleEpItemChange = handleEpItemChange;
  window.handleEpAppNoneChange = handleEpAppNoneChange;
  window.handleEpAppItemChange = handleEpAppItemChange;
  window.handleEpWashStatusChange = handleEpWashStatusChange;
  window.handleEpTraumaMechChange = handleEpTraumaMechChange;
  window.syncEpNonTraumaRiskBranches = syncEpNonTraumaRiskBranches;
  window.syncEpVisionBranch = syncEpVisionBranch;
  window.syncEpHxBranches = syncEpHxBranches;
  window.syncEpCareBranches = syncEpCareBranches;
  window.syncEyePainDynamicContext = syncEyePainDynamicContext;
}
