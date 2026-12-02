// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 50_fracture_deformity.js
// อาการนำ: กระดูกหัก / ผิดรูป (Fracture / Deformity — Isolated Single-Site)
// คัดกรองภาวะวิกฤต 7 กลุ่ม (Open Fracture, Neurovascular Compromise,
// Compartment Syndrome, Hemorrhage/Hip Fx, Thoracic/Maxillofacial Airway,
// Gross Dislocation/Deformity, Pathologic/Periprosthetic/Anticoagulant Risk)
// ยึด P-AP1–P-AP17 + Golden UX + Zero Default Bias 100% + C-AP1–C-AP22
// =========================================================================

const FX_LABELS = {
  durationUnit: {
    minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน',
    weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี'
  },
  mechs: {
    fall_same_level: 'หกล้ม / ลื่นล้มระดับพื้น',
    fall_height: 'ตกจากที่สูง / ตกบันได',
    crush_hit: 'ถูกของหนักหล่นทับ / ถูกหนีบ / ถูกกระแทก',
    sports_twist: 'อุบัติเหตุกีฬา / บิดพลิกขณะออกกำลังกาย',
    traffic_isolated: 'อุบัติเหตุจราจร (เจ็บเฉพาะตำแหน่งเดียว)',
    work_machine: 'อุบัติเหตุเครื่องจักร / ทำงาน',
    minimal_trauma_spontaneous: 'ปวดหรือหักเองโดยไม่ได้กระแทกรุนแรง',
    other_mech: 'อื่นๆ'
  },
  fallHeight: {
    lt_1m: 'ต่ำกว่า 1 เมตร',
    '1_to_3m': '1 – 3 เมตร',
    gt_3m: 'สูงกว่า 3 เมตร',
    unsure: 'ไม่แน่ใจ'
  },
  region: {
    shoulder_clavicle: 'ไหล่ / กระดูกไหปลาร้า',
    upper_arm_elbow: 'ต้นแขน / ข้อศอก',
    forearm_wrist: 'ปลายแขน / ข้อมือ',
    hand_fingers: 'มือ / นิ้วมือ',
    hip_groin_thigh: 'สะโพก / ขาหนีบ / ต้นขา',
    knee_patella: 'หัวเข่า / ลูกสะบ้า',
    leg_ankle: 'หน้าแข้ง / ข้อเท้า',
    foot_toes: 'เท้า / นิ้วเท้า',
    rib_chest: 'ซี่โครง / หน้าอก',
    face_nose_jaw: 'ใบหน้า / จมูก / ขากรรไกร',
    other_region: 'ตำแหน่งอื่นๆ'
  },
  handDigits: {
    thumb: 'นิ้วโป้ง',
    index: 'นิ้วชี้',
    middle: 'นิ้วกลาง',
    ring: 'นิ้วนาง',
    little: 'นิ้วก้อย',
    palm_dorsum: 'ฝ่ามือ / หลังมือ'
  },
  footDigits: {
    big_toe: 'นิ้วโป้ง',
    second_toe: 'นิ้วชี้',
    third_toe: 'นิ้วกลาง',
    fourth_toe: 'นิ้วนาง',
    little_toe: 'นิ้วก้อย',
    sole_dorsum_heel: 'ฝ่าเท้า / หลังเท้า / ส้นเท้า'
  },
  side: {
    left: 'ข้างซ้าย',
    right: 'ข้างขวา',
    midline_unspecified: 'ตรงกลาง / ไม่ระบุข้าง'
  },
  woundFeatures: {
    gross_deformity: 'เห็นบิดเบี้ยว / คดงอ / ผิดรูปชัดเจน',
    rapid_swelling_bruise: 'บวมมากหรือมีรอยฟกช้ำรวดเร็ว',
    joint_locked_dislocated: 'ขยับข้อต่อไม่ได้ / เหมือนข้อหลุด',
    unable_weight_bear: 'ลงน้ำหนักหรือเดินไม่ได้เลย',
    open_wound_over_fx: 'มีแผลเปิด / ผิวหนังฉีกขาดบริเวณที่หัก',
    bone_protruding: 'เห็นปลายกระดูกโผล่พ้นผิวหนัง',
    heavy_active_bleeding: 'เลือดออกมาก / ยังไหลไม่หยุด',
    heard_felt_snap: 'รู้สึกหรือได้ยินเสียงกระดูกลั่นตอนเกิดเหตุ'
  },
  contamination: {
    soil_mud: 'ปนเปื้อนดิน / ทราย / โคลน',
    dirty_sea_water: 'ปนเปื้อนน้ำคลอง / น้ำขัง / น้ำทะเล',
    grease_rust_debris: 'ปนเปื้อนสิ่งสกปรก / คราบน้ำมัน / สนิม'
  },
  neurovascular: {
    digit_pale_cyanotic: 'ปลายนิ้วมือหรือปลายเท้าซีดขาว / เขียวคล้ำ',
    digit_cold: 'ปลายนิ้วหรือปลายเท้าเย็นกว่าอีกข้างชัดเจน',
    digit_numb_tingling: 'ชาหรือรู้สึกซ่าๆ ที่ปลายนิ้วมือ / ปลายเท้า',
    unable_move_digits: 'ขยับนิ้วมือ / นิ้วเท้า หรือกระดกข้อมือ-ข้อเท้าไม่ได้',
    escalating_tense_pain: 'ปวดตึงแข็งมากผิดปกติ ปวดมากขึ้นเรื่อยๆ',
    severe_stretch_pain: 'ปวดรุนแรงมากขึ้นมากเมื่อเหยียดนิ้วมือหรือนิ้วเท้า'
  },
  generalSpecific: {
    dizziness_diaphoresis: 'หน้ามืด / ใจหวิว / เหงื่อแตกตัวเย็น',
    dyspnea_pleuritic_chest: 'หายใจลำบาก / เจ็บหน้าอกเวลาหายใจลึกๆ',
    leg_shortened_ext_rot: 'ขาสั้นลงหรือปลายเท้าบิดหมุนออกด้านนอก',
    jaw_trismus_malocclusion: 'อ้าปากไม่ได้ / ฟันสบกันไม่ตรงเดิม / เลือดออกในช่องปาก'
  },
  firstAid: {
    splint_sling: 'ดามเฝือกชั่วคราว / ใช้ผ้าคล้องแขนมาก่อน',
    cold_compress: 'ประคบเย็นมาก่อน',
    pressure_dressing: 'กดห้ามเลือด / พันผ้าปิดแผลมาก่อน',
    oral_painkiller: 'รับประทานยาแก้ปวดมาก่อน',
    bone_setting_massage: 'มีการดัดดึง / นวดจับเส้นบริเวณที่บาดเจ็บ (ไม่ควรทำ)'
  },
  npoDuration: {
    lt_2h: 'น้อยกว่า 2 ชม.',
    '2_to_6h': '2 – 6 ชม.',
    gt_6h: 'มากกว่า 6 ชม.'
  },
  tetanus: {
    lt_5y: 'ฉีดกระตุ้นภายใน 5 ปี',
    '5_to_10y': '5–10 ปีก่อน',
    gt_10y_or_never: 'เกิน 10 ปี หรือไม่เคยฉีด',
    unsure: 'ไม่แน่ใจ / จำไม่ได้'
  },
  riskHx: {
    anticoag_antiplatelet: 'ใช้ยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด',
    osteoporosis_fragility: 'โรคกระดูกพรุน / เคยกระดูกหักง่ายมาก่อน',
    malignancy_bone_tumor: 'โรคมะเร็ง / เนื้องอกกระดูกเดิม',
    diabetes_bleeding_disorder: 'โรคเบาหวาน / ภาวะเลือดไหลหยุดยาก',
    prior_implant_prosthesis: 'เคยผ่าตัดใส่เหล็กหรือข้อเทียมบริเวณนี้มาก่อน',
    unsure_meds: 'ไม่แน่ใจชื่อโรคหรือยาประจำตัวที่ใช้'
  },
  pregnancyStatus: {
    not_pregnant: 'ไม่ได้ตั้งครรภ์',
    pregnant: 'กำลังตั้งครรภ์',
    unsure: 'ไม่แน่ใจสถานะการตั้งครรภ์'
  }
};

let fxPainScoreTouched = false;

function wrapFxWords(...chunks) {
  const list = (chunks.length === 1 && Array.isArray(chunks[0])) ? chunks[0] : chunks;
  return list.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderFxOption({ kind = 'checkbox', id = '', name = '', value = '', title, desc = '', onchange = '' }) {
  const alignCls = desc ? 'items-start' : 'items-center';
  const inputTop = desc ? 'mt-0.5 ' : '';
  const roundCls = kind === 'checkbox' ? 'rounded ' : '';
  const idAttr = id ? `id="${id}" ` : '';
  const nameAttr = name ? `name="${name}" ` : '';
  const valAttr = value ? `value="${value}" ` : '';
  const chgAttr = onchange ? `onchange="${onchange}" ` : '';
  const textHtml = desc
    ? `<div class="ml-3 leading-snug"><span class="block text-xs sm:text-sm font-semibold text-slate-800">${title}</span><span class="block text-xs text-slate-500 font-normal mt-0.5">${desc}</span></div>`
    : `<span class="ml-3 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">${title}</span>`;
  return `<label class="selectable-card flex ${alignCls} p-3 rounded-xl border border-slate-200 hover:border-medical-300 cursor-pointer transition bg-white"><input type="${kind}" ${idAttr}${nameAttr}${valAttr}${chgAttr}class="${inputTop}${roundCls}text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">${textHtml}</label>`;
}

function renderFxGrid(colsCls, items, shared = {}) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(it => renderFxOption({ ...shared, ...it })).join('\n')}</div>`;
}

function renderFxSysHeader({ icon, iconBg, iconColor, title, noneId = '', noneLabel = 'ไม่มีอาการในหมวดนี้', noneOnchange = '' }) {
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

const FX_EMOJI_MAP = ['😊', '🙂', '🙂', '😐', '😐', '😕', '😟', '😣', '😖', '😫', '😭'];

const FX_FORM_HTML = `
<div id="fractureDeformityQuestionnaireSection" class="cc-questionnaire-section hidden space-y-6">

  <!-- TOP BANNER -->
  <div data-cc-top-banner="fracture_deformity" class="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 shadow-2xs space-y-2">
    <div class="flex items-start space-x-3">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5"><i data-lucide="bone" class="w-5 h-5"></i></div>
      <div class="flex-1 min-w-0 space-y-1.5 text-xs sm:text-sm text-sky-900">
        <p class="font-bold text-sky-950">คำแนะนำและขอบเขตแบบประเมิน (สำหรับอาการกระดูกหัก / ผิดรูป)</p>
        <p class="leading-relaxed"><span class="font-semibold">1. ขอบเขตการใช้แบบประเมิน:</span> แบบประเมินนี้ใช้เฉพาะกรณี <span class="font-semibold">มีอาการกระดูกหัก / ข้อเคลื่อน / ผิดรูป เพียงตำแหน่งเดียวเท่านั้น</span> หากมีการบาดเจ็บหลายตำแหน่ง หรือบาดเจ็บอื่นร่วมด้วย กรุณากลับไปเลือกอาการนำ <span class="font-semibold">อุบัติเหตุจราจร / พลัดตกหกล้ม / ถูกทำร้ายร่างกาย</span></p>
        <p class="leading-relaxed"><span class="font-semibold">2. ข้อควรปฏิบัติระหว่างรอตรวจ:</span> กรุณาพักนิ่งๆ <span class="font-semibold">ห้าม</span> ดัดดึงหรือนวดบริเวณที่บาดเจ็บ และ <span class="font-semibold">งดน้ำ งดอาหารชั่วคราว</span> จนกว่าแพทย์จะประเมิน หากมีแผลเปิดเห็นกระดูกโผล่ เลือดออกมากไม่หยุด ปลายนิ้วมือหรือปลายเท้าซีดเย็น ชา หรือขยับไม่ได้ กรุณาแจ้งพยาบาลจุดคัดกรองทันที</p>
      </div>
    </div>
  </div>

  <!-- CARD 1 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0"><i data-lucide="bone" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">1. ข้อมูลเหตุการณ์ กลไกการบาดเจ็บ และตำแหน่งเดียวที่สงสัยกระดูกหัก/ผิดรูป</h2>
        <p class="text-xs text-slate-500">ระบุเวลาเกิดเหตุ กลไกการบาดเจ็บ และเลือกตำแหน่งหลักที่ได้รับบาดเจ็บ</p>
      </div>
    </div>

    <!-- 1.1 Duration & Date/Time -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label for="fxDurationVal" class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์เกิดขึ้นมานานเท่าไรแล้ว?</label>
        <div id="fxDurationInputsWrap" class="flex space-x-2">
          <input type="number" id="fxDurationVal" min="0" step="any" placeholder="เช่น 2" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          <select id="fxDurationUnit" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-medical-500 focus:border-medical-500">
            <option value="minutes">นาที</option>
            <option value="hours" selected>ชั่วโมง</option>
            <option value="days">วัน</option>
            <option value="weeks">สัปดาห์</option>
            <option value="months">เดือน</option>
            <option value="years">ปี</option>
          </select>
        </div>
        <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition mt-1">
          <input type="checkbox" id="fxDurationUnknown" onchange="handleFxDurationUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
          <span class="ml-2 text-xs font-semibold text-slate-800">ไม่ทราบเวลาที่แน่นอน / จำไม่ได้</span>
        </label>
      </div>
      <div class="space-y-1.5">
        <label class="block text-xs sm:text-sm font-bold text-slate-800">วันและเวลาที่เกิดเหตุโดยประมาณ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
        <div id="fxDateTimeWrap" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input type="text" id="fxEventDate" data-universal-date="true" placeholder="วว/ดด/ปปปป" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          <input type="text" id="fxEventTime" data-universal-time="true" placeholder="เช่น 13:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
        </div>
        <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition mt-1">
          <input type="checkbox" id="fxEventTimeUnknown" onchange="handleFxTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
          <span class="ml-2 text-xs font-semibold text-slate-800">จำเวลาไม่ได้</span>
        </label>
      </div>
    </div>

    <!-- 1.2 Mechanism of Injury -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 กลไกการบาดเจ็บ (เลือกได้มากกว่า 1 ข้อ)</label>
      ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'fall_same_level', title: wrapFxWords('หกล้ม / ลื่นล้ม', 'ระดับพื้น') },
        { value: 'fall_height', title: wrapFxWords('ตกจากที่สูง /', 'ตกบันได') },
        { value: 'crush_hit', title: wrapFxWords('ถูกของหนักหล่นทับ', '/ ถูกหนีบ /', 'ถูกกระแทก') },
        { value: 'sports_twist', title: wrapFxWords('อุบัติเหตุกีฬา /', 'บิดพลิกขณะ', 'ออกกำลังกาย') },
        { value: 'traffic_isolated', title: wrapFxWords('อุบัติเหตุจราจร', '(เจ็บเฉพาะ', 'ตำแหน่งเดียว)') },
        { value: 'work_machine', title: wrapFxWords('อุบัติเหตุ', 'เครื่องจักร /', 'ทำงาน') },
        { value: 'minimal_trauma_spontaneous', title: wrapFxWords('ปวดหรือหักเอง', 'โดยไม่ได้กระแทก', 'รุนแรง'), desc: 'เช่น ลุกเดินหรือพลิกตัวเบาๆ' },
        { value: 'other_mech', title: wrapFxWords('อื่นๆ (ระบุ', 'เหตุการณ์)') }
      ], { name: 'fxMechs', onchange: 'syncFxMechBranches()' })}

      <div id="fxFallHeightWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">ความสูงโดยประมาณที่ตกลงมา</label>
        ${renderFxGrid('grid-cols-1 sm:grid-cols-4', [
          { value: 'lt_1m', title: wrapFxWords('ต่ำกว่า 1 เมตร') },
          { value: '1_to_3m', title: wrapFxWords('1 – 3 เมตร') },
          { value: 'gt_3m', title: wrapFxWords('สูงกว่า 3 เมตร') },
          { value: 'unsure', title: wrapFxWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'fxFallHeight' })}
      </div>
      <div id="fxCrushWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxCrushText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะของหนักที่ทับ / หนีบ / กระแทก</label>
        <input type="text" id="fxCrushText" placeholder="เช่น เหล็กหล่นทับหน้าแข้ง หรือประตูหนีบนิ้ว..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxSportsWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxSportsText" class="block text-xs font-semibold text-slate-700">ระบุชนิดกีฬาและลักษณะเหตุการณ์</label>
        <input type="text" id="fxSportsText" placeholder="เช่น เล่นฟุตบอลแล้วข้อเท้าพลิก หรือปะทะล้ม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxTrafficWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxTrafficText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะอุบัติเหตุจราจร (เฉพาะตำแหน่งเดียว)</label>
        <input type="text" id="fxTrafficText" placeholder="เช่น รถจักรยานยนต์ล้มกระแทกขาข้างซ้าย..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxWorkWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxWorkText" class="block text-xs font-semibold text-slate-700">ระบุลักษณะอุบัติเหตุเครื่องจักร / ทำงาน</label>
        <input type="text" id="fxWorkText" placeholder="เช่น ถูกสายพานหรือเครื่องจักรกระแทกมือ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxMinimalWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxMinimalText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดเหตุการณ์ที่ปวดหรือหักเอง</label>
        <input type="text" id="fxMinimalText" placeholder="เช่น ก้าวลงบันไดเบาๆ หรือพลิกตัวบนเตียง..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxOtherMechWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxOtherMechText" class="block text-xs font-semibold text-slate-700">ระบุกลไกการบาดเจ็บอื่นๆ</label>
        <input type="text" id="fxOtherMechText" placeholder="พิมพ์รายละเอียดกลไกการบาดเจ็บ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 1.3 Region & Side (C-AP15 separated rows) -->
    <div class="pt-4 border-t border-slate-100 space-y-4">
      <div class="space-y-2.5">
        <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 ตำแหน่งเดียวที่สงสัยกระดูกหัก / ผิดรูป และด้าน/ข้าง</label>
        <span class="block text-xs font-semibold text-slate-600">บริเวณหลักที่บาดเจ็บ (เลือก 1 ตำแหน่งหลัก):</span>
        ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'shoulder_clavicle', title: wrapFxWords('ไหล่ /', 'กระดูกไหปลาร้า') },
          { value: 'upper_arm_elbow', title: wrapFxWords('ต้นแขน / ข้อศอก') },
          { value: 'forearm_wrist', title: wrapFxWords('ปลายแขน / ข้อมือ') },
          { value: 'hand_fingers', title: wrapFxWords('มือ / นิ้วมือ') },
          { value: 'hip_groin_thigh', title: wrapFxWords('สะโพก / ขาหนีบ /', 'ต้นขา') },
          { value: 'knee_patella', title: wrapFxWords('หัวเข่า / ลูกสะบ้า') },
          { value: 'leg_ankle', title: wrapFxWords('หน้าแข้ง / ข้อเท้า') },
          { value: 'foot_toes', title: wrapFxWords('เท้า / นิ้วเท้า') },
          { value: 'rib_chest', title: wrapFxWords('ซี่โครง / หน้าอก') },
          { value: 'face_nose_jaw', title: wrapFxWords('ใบหน้า / จมูก /', 'ขากรรไกร') },
          { value: 'other_region', title: wrapFxWords('ตำแหน่งอื่นๆ', '(ระบุ)') }
        ], { kind: 'radio', name: 'fxRegion', onchange: 'handleFxRegionChange()' })}

        <div id="fxHandDigitsWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">ระบุนิ้วมือหรือส่วนของมือที่บาดเจ็บ (เลือกได้มากกว่า 1 ข้อ)</label>
          ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'thumb', title: wrapFxWords('นิ้วโป้ง') },
            { value: 'index', title: wrapFxWords('นิ้วชี้') },
            { value: 'middle', title: wrapFxWords('นิ้วกลาง') },
            { value: 'ring', title: wrapFxWords('นิ้วนาง') },
            { value: 'little', title: wrapFxWords('นิ้วก้อย') },
            { value: 'palm_dorsum', title: wrapFxWords('ฝ่ามือ / หลังมือ') }
          ], { name: 'fxHandDigits' })}
        </div>

        <div id="fxFootDigitsWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">ระบุนิ้วเท้าหรือส่วนของเท้าที่บาดเจ็บ (เลือกได้มากกว่า 1 ข้อ)</label>
          ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'big_toe', title: wrapFxWords('นิ้วโป้ง') },
            { value: 'second_toe', title: wrapFxWords('นิ้วชี้') },
            { value: 'third_toe', title: wrapFxWords('นิ้วกลาง') },
            { value: 'fourth_toe', title: wrapFxWords('นิ้วนาง') },
            { value: 'little_toe', title: wrapFxWords('นิ้วก้อย') },
            { value: 'sole_dorsum_heel', title: wrapFxWords('ฝ่าเท้า /', 'หลังเท้า / ส้นเท้า') }
          ], { name: 'fxFootDigits' })}
        </div>

        <div id="fxFaceSubWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <label for="fxFaceSubText" class="block text-xs font-semibold text-slate-700">ระบุตำแหน่งย่อยบริเวณใบหน้า / จมูก / ขากรรไกร</label>
          <input type="text" id="fxFaceSubText" placeholder="เช่น ดั้งจมูก โหนกแก้ม หรือขากรรไกรล่าง..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
        <div id="fxOtherRegionWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <label for="fxOtherRegionText" class="block text-xs font-semibold text-slate-700">ระบุตำแหน่งที่บาดเจ็บ</label>
          <input type="text" id="fxOtherRegionText" placeholder="พิมพ์ชื่อตำแหน่งที่สงสัยกระดูกหักหรือผิดรูป..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
      </div>

      <div class="pt-3 border-t border-slate-100 space-y-2">
        <span class="block text-xs font-semibold text-slate-600">ด้าน / ข้างที่บาดเจ็บ:</span>
        ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'left', title: wrapFxWords('ข้างซ้าย') },
          { value: 'right', title: wrapFxWords('ข้างขวา') },
          { value: 'midline_unspecified', title: wrapFxWords('ตรงกลาง /', 'ไม่ระบุข้าง') }
        ], { kind: 'radio', name: 'fxSide' })}
      </div>
    </div>
  </div>

  <!-- CARD 2 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0"><i data-lucide="activity" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">2. ลักษณะความผิดรูป แผลเปิด สัญญาณประสาท-หลอดเลือด และระดับความปวด</h2>
        <p class="text-xs text-slate-500">เลือกอาการที่สังเกตเห็นจริง หรือกดปุ่มมุมขวาบนของแต่ละหมวดหากไม่มีอาการ</p>
      </div>
    </div>

    <!-- 2.1 Deformity, Open Wound & Bleeding -->
    <div class="space-y-3">
      ${renderFxSysHeader({ icon: 'bone', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '2.1 ลักษณะความผิดปกติและบาดแผลบริเวณที่บาดเจ็บ', noneId: 'fxWoundNone', noneLabel: 'ไม่มีลักษณะเหล่านี้', noneOnchange: "handleFxNoneToggle(this, 'fxWoundFeatures', syncFxWoundBranches)" })}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'gross_deformity', title: wrapFxWords('เห็นบิดเบี้ยว /', 'คดงอ /', 'ผิดรูปชัดเจน'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'rapid_swelling_bruise', title: wrapFxWords('บวมมากหรือมีรอย', 'ฟกช้ำรวดเร็ว'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'joint_locked_dislocated', title: wrapFxWords('ขยับข้อต่อไม่ได้ /', 'เหมือนข้อหลุด'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        <div id="fxWeightBearItemWrap">
          ${renderFxOption({ id: 'fxWound_weightBear', name: 'fxWoundFeatures', value: 'unable_weight_bear', title: wrapFxWords('ลงน้ำหนักหรือ', 'เดินไม่ได้เลย'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        </div>
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'open_wound_over_fx', title: wrapFxWords('มีแผลเปิด /', 'ผิวหนังฉีกขาด', 'บริเวณที่หัก'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'bone_protruding', title: wrapFxWords('เห็นปลายกระดูก', 'โผล่พ้นผิวหนัง'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'heavy_active_bleeding', title: wrapFxWords('เลือดออกมาก /', 'ยังไหลไม่หยุด'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
        ${renderFxOption({ name: 'fxWoundFeatures', value: 'heard_felt_snap', title: wrapFxWords('รู้สึกหรือได้ยิน', 'เสียงกระดูกลั่น', 'ตอนเกิดเหตุ'), onchange: "handleFxItemChange(this, 'fxWoundNone'); syncFxWoundBranches()" })}
      </div>

      <div id="fxContamWrap" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        ${renderFxSysHeader({ icon: 'droplets', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: 'การปนเปื้อนของแผลเปิดบริเวณที่หัก', noneId: 'fxContamNone', noneLabel: 'ไม่มีการปนเปื้อนชัดเจน', noneOnchange: "handleFxNoneToggle(this, 'fxContam')" })}
        ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'soil_mud', title: wrapFxWords('ปนเปื้อนดิน /', 'ทราย / โคลน') },
          { value: 'dirty_sea_water', title: wrapFxWords('ปนเปื้อนน้ำคลอง /', 'น้ำขัง / น้ำทะเล') },
          { value: 'grease_rust_debris', title: wrapFxWords('ปนเปื้อน', 'สิ่งสกปรก /', 'คราบน้ำมัน / สนิม') }
        ], { name: 'fxContam', onchange: "handleFxItemChange(this, 'fxContamNone')" })}
      </div>
    </div>

    <!-- 2.2 Neurovascular & Compartment (Patient-observable per P-AP17) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'activity', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '2.2 สัญญาณหลอดเลือด เส้นประสาท และกล้ามเนื้อบวมตึง', noneId: 'fxNvNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleFxNoneToggle(this, 'fxNeurovascular')" })}
      ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'digit_pale_cyanotic', title: wrapFxWords('ปลายนิ้วมือหรือ', 'ปลายเท้าซีดขาว /', 'เขียวคล้ำ') },
        { value: 'digit_cold', title: wrapFxWords('ปลายนิ้วหรือ', 'ปลายเท้าเย็นกว่า', 'อีกข้างชัดเจน') },
        { value: 'digit_numb_tingling', title: wrapFxWords('ชาหรือรู้สึกซ่าๆ', 'ที่ปลายนิ้วมือ /', 'ปลายเท้า') },
        { value: 'unable_move_digits', title: wrapFxWords('ขยับนิ้วมือ /', 'นิ้วเท้า หรือ', 'กระดกข้อมือ-', 'ข้อเท้าไม่ได้') },
        { value: 'escalating_tense_pain', title: wrapFxWords('ปวดตึงแข็ง', 'มากผิดปกติ', 'ปวดมากขึ้นเรื่อยๆ') },
        { value: 'severe_stretch_pain', title: wrapFxWords('ปวดรุนแรงมากขึ้น', 'เมื่อเหยียด', 'นิ้วมือ / นิ้วเท้า') }
      ], { name: 'fxNeurovascular', onchange: "handleFxItemChange(this, 'fxNvNone')" })}
    </div>

    <!-- 2.3 General & Region-Specific Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'heart-pulse', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', title: '2.3 อาการทั่วไปและอาการจำเพาะตามตำแหน่ง', noneId: 'fxGenNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleFxNoneToggle(this, 'fxGeneralSpecific')" })}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${renderFxOption({ name: 'fxGeneralSpecific', value: 'dizziness_diaphoresis', title: wrapFxWords('หน้ามืด / ใจหวิว /', 'เหงื่อแตกตัวเย็น'), onchange: "handleFxItemChange(this, 'fxGenNone')" })}
        ${renderFxOption({ name: 'fxGeneralSpecific', value: 'dyspnea_pleuritic_chest', title: wrapFxWords('หายใจลำบาก /', 'เจ็บหน้าอกเวลา', 'หายใจลึกๆ'), onchange: "handleFxItemChange(this, 'fxGenNone')" })}
        <div id="fxHipShortRotWrap" class="hidden">
          ${renderFxOption({ id: 'fxGen_hipShortRot', name: 'fxGeneralSpecific', value: 'leg_shortened_ext_rot', title: wrapFxWords('ขาสั้นลงหรือ', 'ปลายเท้าบิดหมุน', 'ออกด้านนอก'), onchange: "handleFxItemChange(this, 'fxGenNone')" })}
        </div>
        <div id="fxJawMaloccWrap" class="hidden">
          ${renderFxOption({ id: 'fxGen_jawMalocc', name: 'fxGeneralSpecific', value: 'jaw_trismus_malocclusion', title: wrapFxWords('อ้าปากไม่ได้ /', 'ฟันสบกันไม่ตรง /', 'เลือดออกในช่องปาก'), onchange: "handleFxItemChange(this, 'fxGenNone')" })}
        </div>
      </div>
    </div>

    <!-- 2.4 Emoji Pain Scale 0-10 -->
    <div class="pt-4 border-t border-slate-100 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label for="fxPainScoreRange" class="text-xs sm:text-sm font-bold text-slate-800">2.4 ระดับความเจ็บปวดในขณะนี้ (Emoji Pain Scale 0–10)</label>
        <div class="flex items-center space-x-2">
          <span id="fxPainScoreBadge" class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">⚪ ยังไม่ได้ระบุ (เลื่อนแถบหรือแตะคะแนน)</span>
          <button type="button" onclick="clearFxPainScore()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 transition">ล้างค่า</button>
        </div>
      </div>
      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div class="grid grid-cols-11 gap-1" id="fxPainButtonsWrap">
          ${FX_EMOJI_MAP.map((emoji, n) => `<button type="button" data-fx-pain="${n}" onclick="setFxPainScore(${n})" class="py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-400 text-center transition cursor-pointer"><div class="text-sm leading-none">${emoji}</div><div class="text-xs font-bold text-slate-700 mt-1">${n}</div></button>`).join('')}
        </div>
        <input type="range" id="fxPainScoreRange" min="0" max="10" step="1" oninput="setFxPainScore(this.value)" onchange="setFxPainScore(this.value)" class="w-full accent-medical-600 cursor-pointer">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-0.5">
          <span>0 = ไม่ปวดเลย</span><span>5 = ปวดปานกลาง</span><span>10 = ปวดมากที่สุด</span>
        </div>
        <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-300 cursor-pointer transition">
          <input type="checkbox" id="fxPainCannotAssess" onchange="handleFxPainCannotAssessChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
          <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800">ไม่สามารถประเมินระดับความปวดได้ (เช่น เด็กเล็ก)</span>
        </label>
      </div>
    </div>
  </div>

  <!-- CARD 3 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">3. การปฐมพยาบาลเบื้องต้น NPO วัคซีนบาดทะยัก ความเสี่ยงเฉพาะทาง และประวัติสตรี</h2>
        <p class="text-xs text-slate-500">ข้อมูลการดูแลเบื้องต้น เวลางดน้ำ/อาหาร และความเสี่ยงเฉพาะทางช่วยแพทย์วางแผนรักษาได้อย่างปลอดภัย</p>
      </div>
    </div>

    <!-- 3.1 First Aid & Medications -->
    <div class="space-y-3">
      ${renderFxSysHeader({ icon: 'pill', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', title: '3.1 การปฐมพยาบาลเบื้องต้นหรือยาที่ใช้มาก่อนมาโรงพยาบาล', noneId: 'fxFirstAidNone', noneLabel: 'ยังไม่ได้ปฐมพยาบาลหรือใช้ยาใดๆ', noneOnchange: "handleFxNoneToggle(this, 'fxFirstAid', syncFxFirstAidBranches)" })}
      <p class="text-xs text-slate-500">หากเคยมีการดัดดึงหรือนวดจับเส้นบริเวณที่บาดเจ็บ กรุณาระบุตามจริงเพื่อช่วยแพทย์ประเมิน (การกระทำดังกล่าวเป็นสิ่งที่ไม่ควรทำ)</p>
      ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'splint_sling', title: wrapFxWords('ดามเฝือกชั่วคราว /', 'ใช้ผ้าคล้องแขน', 'มาก่อน') },
        { value: 'cold_compress', title: wrapFxWords('ประคบเย็นมาก่อน') },
        { value: 'pressure_dressing', title: wrapFxWords('กดห้ามเลือด /', 'พันผ้าปิดแผล', 'มาก่อน') },
        { id: 'fxAid_painkiller', value: 'oral_painkiller', title: wrapFxWords('รับประทานยาแก้ปวด', 'มาก่อน') },
        { value: 'bone_setting_massage', title: wrapFxWords('มีการดัดดึง /', 'นวดจับเส้น', 'บริเวณที่บาดเจ็บ'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจทำให้กระดูกเคลื่อนหรือบาดเจ็บต่อเส้นประสาท/หลอดเลือดมากขึ้น' }
      ], { name: 'fxFirstAid', onchange: "handleFxItemChange(this, 'fxFirstAidNone'); syncFxFirstAidBranches()" })}

      <div id="fxPainkillerWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxPainkillerText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาแก้ปวดและเวลาที่รับประทาน (ถ้าทราบ)</label>
        <input type="text" id="fxPainkillerText" placeholder="เช่น พาราเซตามอล 500 mg เมื่อ 1 ชม. ก่อน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.2 NPO Time (Full-width 2 rows) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'clock', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.2 เวลางดน้ำและอาหารครั้งสุดท้าย (NPO Time)' })}
      <div class="space-y-3">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">เวลาที่รับประทานอาหารหรือดื่มน้ำล่าสุด (24 ชม.)</label>
          <div class="flex flex-wrap items-center gap-3">
            <div id="fxNpoTimeWrap" class="flex-1 min-w-[140px]">
              <input type="text" id="fxNpoTime" data-universal-time="true" placeholder="เช่น 11:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
            </div>
            <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
              <input type="checkbox" id="fxNpoTimeUnknown" onchange="handleFxNpoUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
              <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
            </label>
          </div>
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">ระยะเวลาที่งดน้ำ/อาหารโดยประมาณ</label>
          ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'lt_2h', title: wrapFxWords('น้อยกว่า 2 ชม.') },
            { value: '2_to_6h', title: wrapFxWords('2 – 6 ชม.') },
            { value: 'gt_6h', title: wrapFxWords('มากกว่า 6 ชม.') }
          ], { kind: 'radio', name: 'fxNpoDuration' })}
        </div>
      </div>
    </div>

    <!-- 3.3 Tetanus Vaccine (Dynamic: only when open wound / bone protruding / heavy bleeding) -->
    <div id="fxTetanusBlock" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'syringe', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.3 ประวัติวัคซีนป้องกันบาดทะยัก (กรณีมีแผลเปิดหรือเลือดออก)' })}
      ${renderFxGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'lt_5y', title: wrapFxWords('ฉีดกระตุ้น', 'ภายใน 5 ปี') },
        { value: '5_to_10y', title: wrapFxWords('5–10 ปีก่อน') },
        { value: 'gt_10y_or_never', title: wrapFxWords('เกิน 10 ปี หรือ', 'ไม่เคยฉีด') },
        { value: 'unsure', title: wrapFxWords('ไม่แน่ใจ /', 'จำไม่ได้') }
      ], { kind: 'radio', name: 'fxTetanus' })}
    </div>

    <!-- 3.4 Orthopedic & Surgical Risk Factors -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'shield', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.4 ปัจจัยเสี่ยงด้านกระดูกและการผ่าตัด', noneId: 'fxRiskHxNone', noneLabel: 'ไม่มีประวัติความเสี่ยงเหล่านี้', noneOnchange: "handleFxNoneToggle(this, 'fxRiskHx', syncFxRiskHxBranches)" })}
      ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'anticoag_antiplatelet', title: wrapFxWords('ใช้ยาต้านการ', 'แข็งตัวของเลือด /', 'ยาต้านเกล็ดเลือด'), desc: 'เช่น Warfarin, Aspirin, Clopidogrel' },
        { value: 'osteoporosis_fragility', title: wrapFxWords('โรคกระดูกพรุน /', 'เคยกระดูกหักง่าย', 'มาก่อน') },
        { value: 'malignancy_bone_tumor', title: wrapFxWords('โรคมะเร็ง /', 'เนื้องอกกระดูกเดิม') },
        { value: 'diabetes_bleeding_disorder', title: wrapFxWords('โรคเบาหวาน /', 'ภาวะเลือดไหล', 'หยุดยาก') },
        { value: 'prior_implant_prosthesis', title: wrapFxWords('เคยผ่าตัดใส่เหล็ก', 'หรือข้อเทียม', 'บริเวณนี้มาก่อน') },
        { value: 'unsure_meds', title: wrapFxWords('ไม่แน่ใจชื่อโรค', 'หรือยาประจำตัว', 'ที่ใช้') }
      ], { name: 'fxRiskHx', onchange: "handleFxItemChange(this, 'fxRiskHxNone'); syncFxRiskHxBranches()" })}

      <div id="fxAnticoagWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxAnticoagText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด (ถ้าทราบ)</label>
        <input type="text" id="fxAnticoagText" placeholder="เช่น Warfarin 3 mg, Aspirin 81 mg, Clopidogrel..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxCancerWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxCancerText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดโรคมะเร็ง / เนื้องอกกระดูกเดิม (ถ้าทราบ)</label>
        <input type="text" id="fxCancerText" placeholder="เช่น มะเร็งเต้านม หรือเนื้องอกกระดูกขา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxDmBleedWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxDmBleedText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดโรคเบาหวาน / ภาวะเลือดไหลหยุดยาก (ถ้าทราบ)</label>
        <input type="text" id="fxDmBleedText" placeholder="เช่น เบาหวาน 10 ปี หรือภาวะเกล็ดเลือดต่ำ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fxImplantWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxImplantText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดเหล็กดามหรือข้อเทียมเดิม (ถ้าทราบ)</label>
        <input type="text" id="fxImplantText" placeholder="เช่น เคยผ่าตัดเปลี่ยนข้อสะโพกเทียมเมื่อ 3 ปีก่อน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.5 Female Section (C-AP13: hidden by default) -->
    <div id="fxFemaleSection" class="hidden pt-4 border-t border-slate-100 space-y-3">
      ${renderFxSysHeader({ icon: 'user-check', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.5 ประวัติสตรี (เพื่อความปลอดภัยก่อนส่ง X-ray / CT และเลือกยาแก้ปวด)' })}
      ${renderFxGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'not_pregnant', title: wrapFxWords('ไม่ได้ตั้งครรภ์') },
        { value: 'pregnant', title: wrapFxWords('กำลังตั้งครรภ์') },
        { value: 'unsure', title: wrapFxWords('ไม่แน่ใจ') }
      ], { kind: 'radio', name: 'fxPregnancyStatus', onchange: 'handleFxPregStatusChange()' })}
      <div id="fxPregWeekWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fxPregWeeksText" class="block text-xs font-semibold text-slate-700">ระบุอายุครรภ์โดยประมาณ (สัปดาห์ / เดือน)</label>
        <input type="text" id="fxPregWeeksText" placeholder="เช่น 24 สัปดาห์ หรือ 6 เดือน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.6 Additional Notes -->
    <div class="pt-4 border-t border-slate-100 space-y-1.5">
      <label for="fxOtherSymptomsFree" class="block text-xs sm:text-sm font-bold text-slate-800">3.6 ข้อมูลเพิ่มเติมสำหรับแพทย์ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
      <textarea id="fxOtherSymptomsFree" rows="2" placeholder="พิมพ์อาการหรือรายละเอียดอื่นๆ ที่ต้องการแจ้งแพทย์เพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"></textarea>
    </div>
  </div>
</div>`;

const FX_LOWER_LIMB_REGIONS = new Set(['hip_groin_thigh', 'knee_patella', 'leg_ankle', 'foot_toes']);

function getFxCheckedValues(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value).filter(Boolean);
}

function getFxRadioValue(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function setFxCheckboxValues(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const set = new Set(Array.isArray(vals) ? vals : []);
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = set.has(el.value); });
}

function setFxRadioValue(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = Boolean(val && el.value === val); });
}

function clearFxDomBlock(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(cb => { cb.checked = false; });
  el.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(ti => { ti.value = ''; });
}

function setFxBlockVisible(id, show, clearOnHide = true) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  if (show) el.classList.remove('hidden');
  else {
    el.classList.add('hidden');
    if (clearOnHide) clearFxDomBlock(el);
  }
}

function isFxFemaleTitle(t) {
  if (typeof t === 'boolean') return t;
  const s = (t && typeof t === 'object') ? (t.isFemale !== undefined ? t.isFemale : (t.title || t.gender || '')) : (t || '');
  if (typeof s === 'boolean') return s;
  if (s === 'หญิง' || s === 'female') return true;
  if (s === 'ชาย' || s === 'male') return false;
  const domTitle = (typeof document !== 'undefined') ? (document.getElementById('patientTitleSelect')?.value || '') : '';
  return /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(String(s || domTitle));
}

function syncFxFemaleSection(isFem) {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('fxFemaleSection');
  if (!sec) return;
  if (isFem) {
    sec.classList.remove('hidden');
    handleFxPregStatusChange();
  } else {
    sec.classList.add('hidden');
    clearFxDomBlock(sec);
    setFxBlockVisible('fxPregWeekWrap', false);
  }
}

function handleFxPregStatusChange() {
  const st = getFxRadioValue('fxPregnancyStatus');
  setFxBlockVisible('fxPregWeekWrap', st === 'pregnant');
}

function handleFxDurationUnknownChange() {
  const unk = Boolean(document.getElementById('fxDurationUnknown')?.checked);
  const wrap = document.getElementById('fxDurationInputsWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const valEl = document.getElementById('fxDurationVal');
    if (valEl) valEl.value = '';
  }
}

function handleFxTimeUnknownChange() {
  const unk = Boolean(document.getElementById('fxEventTimeUnknown')?.checked);
  const wrap = document.getElementById('fxDateTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const dt = document.getElementById('fxEventDate');
    const tm = document.getElementById('fxEventTime');
    if (dt) dt.value = '';
    if (tm) tm.value = '';
  }
}

function handleFxNpoUnknownChange() {
  const unk = Boolean(document.getElementById('fxNpoTimeUnknown')?.checked);
  const wrap = document.getElementById('fxNpoTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const tm = document.getElementById('fxNpoTime');
    if (tm) tm.value = '';
  }
}

function syncFxMechBranches() {
  const mechs = new Set(getFxCheckedValues('fxMechs'));
  setFxBlockVisible('fxFallHeightWrap', mechs.has('fall_height'));
  setFxBlockVisible('fxCrushWrap', mechs.has('crush_hit'));
  setFxBlockVisible('fxSportsWrap', mechs.has('sports_twist'));
  setFxBlockVisible('fxTrafficWrap', mechs.has('traffic_isolated'));
  setFxBlockVisible('fxWorkWrap', mechs.has('work_machine'));
  setFxBlockVisible('fxMinimalWrap', mechs.has('minimal_trauma_spontaneous'));
  setFxBlockVisible('fxOtherMechWrap', mechs.has('other_mech'));
}

function handleFxRegionChange() {
  const region = getFxRadioValue('fxRegion');
  setFxBlockVisible('fxHandDigitsWrap', region === 'hand_fingers');
  setFxBlockVisible('fxFootDigitsWrap', region === 'foot_toes');
  setFxBlockVisible('fxFaceSubWrap', region === 'face_nose_jaw');
  setFxBlockVisible('fxOtherRegionWrap', region === 'other_region');
  const showWeightBear = !region || FX_LOWER_LIMB_REGIONS.has(region);
  setFxBlockVisible('fxWeightBearItemWrap', showWeightBear);
  setFxBlockVisible('fxHipShortRotWrap', region === 'hip_groin_thigh');
  setFxBlockVisible('fxJawMaloccWrap', region === 'face_nose_jaw');
}

function syncFxWoundBranches() {
  const feats = new Set(getFxCheckedValues('fxWoundFeatures'));
  const showContam = feats.has('open_wound_over_fx') || feats.has('bone_protruding');
  setFxBlockVisible('fxContamWrap', showContam);
  const showTetanus = showContam || feats.has('heavy_active_bleeding');
  setFxBlockVisible('fxTetanusBlock', showTetanus);
}

function syncFxFirstAidBranches() {
  const aid = new Set(getFxCheckedValues('fxFirstAid'));
  setFxBlockVisible('fxPainkillerWrap', aid.has('oral_painkiller'));
}

function syncFxRiskHxBranches() {
  const hx = new Set(getFxCheckedValues('fxRiskHx'));
  setFxBlockVisible('fxAnticoagWrap', hx.has('anticoag_antiplatelet'));
  setFxBlockVisible('fxCancerWrap', hx.has('malignancy_bone_tumor'));
  setFxBlockVisible('fxDmBleedWrap', hx.has('diabetes_bleeding_disorder'));
  setFxBlockVisible('fxImplantWrap', hx.has('prior_implant_prosthesis'));
}

function setFxPainScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10) return;
  fxPainScoreTouched = true;
  const cannotEl = document.getElementById('fxPainCannotAssess');
  if (cannotEl) cannotEl.checked = false;
  const rangeEl = document.getElementById('fxPainScoreRange');
  if (rangeEl) rangeEl.value = String(num);
  const badge = document.getElementById('fxPainScoreBadge');
  if (badge) {
    badge.textContent = `ระดับความเจ็บปวด: ${num}/10`;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-100 text-xs font-bold text-sky-800';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-fx-pain]').forEach(btn => {
      const active = Number(btn.getAttribute('data-fx-pain')) === num;
      btn.classList.toggle('border-medical-500', active);
      btn.classList.toggle('bg-sky-50', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-medical-300', active);
    });
  }
}

function clearFxPainScoreVisuals(msg = '⚪ ยังไม่ได้ระบุ (เลื่อนแถบหรือแตะคะแนน)') {
  fxPainScoreTouched = false;
  const rangeEl = document.getElementById('fxPainScoreRange');
  if (rangeEl) rangeEl.value = '0';
  const badge = document.getElementById('fxPainScoreBadge');
  if (badge) {
    badge.textContent = msg;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-fx-pain]').forEach(btn => {
      btn.classList.remove('border-medical-500', 'bg-sky-50', 'ring-2', 'ring-medical-300');
    });
  }
}

function clearFxPainScore() {
  const cannotEl = document.getElementById('fxPainCannotAssess');
  if (cannotEl) cannotEl.checked = false;
  clearFxPainScoreVisuals();
}

function handleFxPainCannotAssessChange() {
  const cannot = Boolean(document.getElementById('fxPainCannotAssess')?.checked);
  if (cannot) {
    clearFxPainScoreVisuals('ไม่สามารถประเมินระดับความปวดได้');
  } else if (!fxPainScoreTouched) {
    clearFxPainScoreVisuals();
  }
}

function getFxTouchedPainScore() {
  if (!fxPainScoreTouched || typeof document === 'undefined') return null;
  if (document.getElementById('fxPainCannotAssess')?.checked) return null;
  const active = document.querySelector('[data-fx-pain].border-medical-500');
  if (active) return Number(active.getAttribute('data-fx-pain'));
  const rangeEl = document.getElementById('fxPainScoreRange');
  return rangeEl ? Number(rangeEl.value) : null;
}

function handleFxNoneToggle(noneCb, groupName, afterFn) {
  if (noneCb && noneCb.checked && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(cb => { cb.checked = false; });
  }
  if (typeof afterFn === 'function') afterFn();
}

function handleFxItemChange(itemCb, noneId) {
  if (itemCb && itemCb.checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function painScoreFxOrNull(val) {
  return (val !== null && val !== undefined && val !== '') ? Number(val) : null;
}

function resetFxForm() {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('fractureDeformityQuestionnaireSection');
  if (sec) clearFxDomBlock(sec);
  const unitEl = document.getElementById('fxDurationUnit');
  if (unitEl) unitEl.value = 'hours';
  const durWrap = document.getElementById('fxDurationInputsWrap');
  if (durWrap) durWrap.classList.remove('hidden');
  const dtWrap = document.getElementById('fxDateTimeWrap');
  if (dtWrap) dtWrap.classList.remove('hidden');
  const npoWrap = document.getElementById('fxNpoTimeWrap');
  if (npoWrap) npoWrap.classList.remove('hidden');
  clearFxPainScore();
  syncFxMechBranches();
  handleFxRegionChange();
  syncFxWoundBranches();
  syncFxFirstAidBranches();
  syncFxRiskHxBranches();
  syncFxFemaleSection(isFxFemaleTitle());
}

function collectFxClinicalData(isFem) {
  const getVal = id => (document.getElementById(id)?.value || '').trim();
  const durationUnknown = Boolean(document.getElementById('fxDurationUnknown')?.checked);
  const durationVal = durationUnknown ? '' : getVal('fxDurationVal');
  const durationUnit = durationUnknown ? '' : (document.getElementById('fxDurationUnit')?.value || 'hours');
  const eventTimeUnknown = Boolean(document.getElementById('fxEventTimeUnknown')?.checked);
  const eventDate = eventTimeUnknown ? '' : getVal('fxEventDate');
  const eventTime = eventTimeUnknown ? '' : getVal('fxEventTime');

  const mechs = getFxCheckedValues('fxMechs');
  const fallHeight = mechs.includes('fall_height') ? getFxRadioValue('fxFallHeight') : '';
  const crushText = mechs.includes('crush_hit') ? getVal('fxCrushText') : '';
  const sportsText = mechs.includes('sports_twist') ? getVal('fxSportsText') : '';
  const trafficText = mechs.includes('traffic_isolated') ? getVal('fxTrafficText') : '';
  const workText = mechs.includes('work_machine') ? getVal('fxWorkText') : '';
  const minimalText = mechs.includes('minimal_trauma_spontaneous') ? getVal('fxMinimalText') : '';
  const otherMechText = mechs.includes('other_mech') ? getVal('fxOtherMechText') : '';

  const fxRegion = getFxRadioValue('fxRegion');
  const handDigits = fxRegion === 'hand_fingers' ? getFxCheckedValues('fxHandDigits') : [];
  const footDigits = fxRegion === 'foot_toes' ? getFxCheckedValues('fxFootDigits') : [];
  const faceSubText = fxRegion === 'face_nose_jaw' ? getVal('fxFaceSubText') : '';
  const otherRegionText = fxRegion === 'other_region' ? getVal('fxOtherRegionText') : '';
  const fxSide = getFxRadioValue('fxSide');

  const woundNone = Boolean(document.getElementById('fxWoundNone')?.checked);
  const rawWound = getFxCheckedValues('fxWoundFeatures');
  const allowWeightBear = !fxRegion || FX_LOWER_LIMB_REGIONS.has(fxRegion);
  const woundFeatures = allowWeightBear ? rawWound : rawWound.filter(v => v !== 'unable_weight_bear');
  const hasOpenWound = woundFeatures.includes('open_wound_over_fx') || woundFeatures.includes('bone_protruding');
  const contamNone = hasOpenWound ? Boolean(document.getElementById('fxContamNone')?.checked) : false;
  const contamination = hasOpenWound ? getFxCheckedValues('fxContam') : [];

  const nvNone = Boolean(document.getElementById('fxNvNone')?.checked);
  const neurovascular = getFxCheckedValues('fxNeurovascular');

  const genNone = Boolean(document.getElementById('fxGenNone')?.checked);
  const rawGen = getFxCheckedValues('fxGeneralSpecific');
  const generalSpecific = rawGen.filter(v => {
    if (v === 'leg_shortened_ext_rot') return fxRegion === 'hip_groin_thigh';
    if (v === 'jaw_trismus_malocclusion') return fxRegion === 'face_nose_jaw';
    return true;
  });

  const painCannotAssess = Boolean(document.getElementById('fxPainCannotAssess')?.checked);
  const painScore = getFxTouchedPainScore();

  const firstAidNone = Boolean(document.getElementById('fxFirstAidNone')?.checked);
  const firstAid = getFxCheckedValues('fxFirstAid');
  const painkillerText = firstAid.includes('oral_painkiller') ? getVal('fxPainkillerText') : '';

  const npoTimeUnknown = Boolean(document.getElementById('fxNpoTimeUnknown')?.checked);
  const npoTime = npoTimeUnknown ? '' : getVal('fxNpoTime');
  const npoDuration = getFxRadioValue('fxNpoDuration');

  const showTetanus = hasOpenWound || woundFeatures.includes('heavy_active_bleeding');
  const tetanus = showTetanus ? getFxRadioValue('fxTetanus') : '';

  const riskHxNone = Boolean(document.getElementById('fxRiskHxNone')?.checked);
  const riskHx = getFxCheckedValues('fxRiskHx');
  const anticoagText = riskHx.includes('anticoag_antiplatelet') ? getVal('fxAnticoagText') : '';
  const cancerText = riskHx.includes('malignancy_bone_tumor') ? getVal('fxCancerText') : '';
  const dmBleedText = riskHx.includes('diabetes_bleeding_disorder') ? getVal('fxDmBleedText') : '';
  const implantText = riskHx.includes('prior_implant_prosthesis') ? getVal('fxImplantText') : '';

  const pregnancyStatus = isFem ? getFxRadioValue('fxPregnancyStatus') : '';
  const pregWeeksText = (isFem && pregnancyStatus === 'pregnant') ? getVal('fxPregWeeksText') : '';

  const otherSymptomsFree = getVal('fxOtherSymptomsFree');

  return {
    durationUnknown, durationVal, durationUnit,
    eventTimeUnknown, eventDate, eventTime,
    mechs, fallHeight, crushText, sportsText, trafficText, workText, minimalText, otherMechText,
    fxRegion, handDigits, footDigits, faceSubText, otherRegionText, fxSide,
    woundNone, woundFeatures, contamNone, contamination,
    nvNone, neurovascular,
    genNone, generalSpecific,
    painCannotAssess, painScore,
    firstAidNone, firstAid, painkillerText,
    npoTimeUnknown, npoTime, npoDuration,
    tetanus,
    riskHxNone, riskHx, anticoagText, cancerText, dmBleedText, implantText,
    pregnancyStatus, pregWeeksText,
    otherSymptomsFree
  };
}

function hydrateFxFormFields(p) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

  setChk('fxDurationUnknown', p.durationUnknown);
  handleFxDurationUnknownChange();
  if (!p.durationUnknown) {
    const durEl = document.getElementById('fxDurationVal');
    if (durEl) durEl.value = (p.durationVal !== undefined && p.durationVal !== null && p.durationVal !== '') ? String(p.durationVal) : '';
    const unitEl = document.getElementById('fxDurationUnit');
    if (unitEl) unitEl.value = p.durationUnit || 'hours';
  }

  setChk('fxEventTimeUnknown', p.eventTimeUnknown);
  handleFxTimeUnknownChange();
  if (!p.eventTimeUnknown) {
    setVal('fxEventDate', p.eventDate);
    setVal('fxEventTime', p.eventTime);
  }

  setFxCheckboxValues('fxMechs', p.mechs);
  syncFxMechBranches();
  setFxRadioValue('fxFallHeight', p.fallHeight || '');
  setVal('fxCrushText', p.crushText);
  setVal('fxSportsText', p.sportsText);
  setVal('fxTrafficText', p.trafficText);
  setVal('fxWorkText', p.workText);
  setVal('fxMinimalText', p.minimalText);
  setVal('fxOtherMechText', p.otherMechText);

  setFxRadioValue('fxRegion', p.fxRegion || '');
  handleFxRegionChange();
  setFxCheckboxValues('fxHandDigits', p.handDigits);
  setFxCheckboxValues('fxFootDigits', p.footDigits);
  setVal('fxFaceSubText', p.faceSubText);
  setVal('fxOtherRegionText', p.otherRegionText);
  setFxRadioValue('fxSide', p.fxSide || '');

  setChk('fxWoundNone', p.woundNone);
  setFxCheckboxValues('fxWoundFeatures', p.woundFeatures);
  syncFxWoundBranches();
  setChk('fxContamNone', p.contamNone);
  setFxCheckboxValues('fxContam', p.contamination);

  setChk('fxNvNone', p.nvNone);
  setFxCheckboxValues('fxNeurovascular', p.neurovascular);

  setChk('fxGenNone', p.genNone);
  setFxCheckboxValues('fxGeneralSpecific', p.generalSpecific);

  if (p.painCannotAssess) {
    setChk('fxPainCannotAssess', true);
    handleFxPainCannotAssessChange();
  } else if (p.painScore !== undefined && p.painScore !== null && p.painScore !== '') {
    setFxPainScore(p.painScore);
  } else {
    clearFxPainScore();
  }

  setChk('fxFirstAidNone', p.firstAidNone);
  setFxCheckboxValues('fxFirstAid', p.firstAid);
  syncFxFirstAidBranches();
  setVal('fxPainkillerText', p.painkillerText);

  setChk('fxNpoTimeUnknown', p.npoTimeUnknown);
  handleFxNpoUnknownChange();
  if (!p.npoTimeUnknown) setVal('fxNpoTime', p.npoTime);
  setFxRadioValue('fxNpoDuration', p.npoDuration || '');

  setFxRadioValue('fxTetanus', p.tetanus || '');

  setChk('fxRiskHxNone', p.riskHxNone);
  setFxCheckboxValues('fxRiskHx', p.riskHx);
  syncFxRiskHxBranches();
  setVal('fxAnticoagText', p.anticoagText);
  setVal('fxCancerText', p.cancerText);
  setVal('fxDmBleedText', p.dmBleedText);
  setVal('fxImplantText', p.implantText);

  const isFem = isFxFemaleTitle(p.gender === 'หญิง' ? 'หญิง' : (p.gender === 'ชาย' ? 'ชาย' : p.gender));
  syncFxFemaleSection(isFem);
  if (isFem) {
    setFxRadioValue('fxPregnancyStatus', p.pregnancyStatus || '');
    handleFxPregStatusChange();
    setVal('fxPregWeeksText', p.pregWeeksText);
  }

  setVal('fxOtherSymptomsFree', p.otherSymptomsFree);
}

function evaluateFxRedFlags(p) {
  const rfs = [];
  const mechs = new Set(p.mechs || []);
  const wound = new Set(p.woundFeatures || []);
  const contam = new Set(p.contamination || []);
  const nv = new Set(p.neurovascular || []);
  const gen = new Set(p.generalSpecific || []);
  const risk = new Set(p.riskHx || []);
  const painNum = painScoreFxOrNull(p.painScore);

  // 1. Open Fracture
  const boneProtruding = wound.has('bone_protruding');
  const openWithFxSign = wound.has('open_wound_over_fx') && (
    wound.has('gross_deformity') ||
    wound.has('joint_locked_dislocated') ||
    wound.has('unable_weight_bear') ||
    wound.has('heard_felt_snap') ||
    wound.has('heavy_active_bleeding')
  );
  if (boneProtruding || openWithFxSign) {
    const bits = [];
    if (boneProtruding) bits.push(FX_LABELS.woundFeatures.bone_protruding);
    if (wound.has('open_wound_over_fx')) bits.push(FX_LABELS.woundFeatures.open_wound_over_fx);
    const contamBits = [...contam].map(k => FX_LABELS.contamination[k] || k);
    const contamNote = contamBits.length ? ` [แผลปนเปื้อน: ${contamBits.join(', ')}]` : '';
    rfs.push({
      key: 'rf_fx_open_fracture',
      textTh: `สงสัยกระดูกหักแบบมีแผลเปิด (Open Fracture — Urgent IV Antibiotics & Ortho Consult): ${bits.join(', ')}${contamNote}`,
      risk: boneProtruding ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: boneProtruding ? 1 : 2
    });
  }

  // 2. Acute Neurovascular Compromise
  const critNv = ['digit_pale_cyanotic', 'digit_cold', 'unable_move_digits'].filter(k => nv.has(k));
  const sensoryNv = nv.has('digit_numb_tingling');
  if (critNv.length > 0 || sensoryNv) {
    const allNv = [...critNv];
    if (sensoryNv) allNv.push('digit_numb_tingling');
    rfs.push({
      key: 'rf_fx_neurovascular',
      textTh: `สงสัยภาวะขาดเลือดหรือเส้นประสาทบาดเจ็บเฉียบพลัน (Acute Neurovascular Compromise): ${allNv.map(k => FX_LABELS.neurovascular[k]).join(', ')}`,
      risk: critNv.length > 0 ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: critNv.length > 0 ? 1 : 2
    });
  }

  // 3. Acute Compartment Syndrome Watch
  const compBits = ['escalating_tense_pain', 'severe_stretch_pain'].filter(k => nv.has(k));
  if (compBits.length > 0) {
    rfs.push({
      key: 'rf_fx_compartment',
      textTh: `สงสัยภาวะความดันในช่องกล้ามเนื้อสูงเฉียบพลัน (Acute Compartment Syndrome Watch): ${compBits.map(k => FX_LABELS.neurovascular[k]).join(', ')}`,
      risk: 'Critical Emergency (ESI 1)',
      triageLevel: 1
    });
  }

  // 4. Hemodynamic Instability / Proximal Femur-Hip Fracture
  const isHipFx = p.fxRegion === 'hip_groin_thigh' && (wound.has('unable_weight_bear') || gen.has('leg_shortened_ext_rot') || wound.has('gross_deformity'));
  const hasBleedShock = gen.has('dizziness_diaphoresis') || wound.has('heavy_active_bleeding');
  if (hasBleedShock || isHipFx) {
    const bits = [];
    if (gen.has('dizziness_diaphoresis')) bits.push(FX_LABELS.generalSpecific.dizziness_diaphoresis);
    if (wound.has('heavy_active_bleeding')) bits.push(FX_LABELS.woundFeatures.heavy_active_bleeding);
    if (isHipFx) bits.push('บาดเจ็บสะโพก/ต้นขาร่วมกับลงน้ำหนักไม่ได้ ขาสั้นลง หรือผิดรูป');
    rfs.push({
      key: 'rf_fx_hemorrhage_hip',
      textTh: `สงสัยการเสียเลือดรุนแรงหรือกระดูกสะโพก/ต้นขาหัก (Hemodynamic / Proximal Femur–Hip Fx Watch): ${bits.join(', ')}`,
      risk: gen.has('dizziness_diaphoresis') ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: gen.has('dizziness_diaphoresis') ? 1 : 2
    });
  }

  // 5. Thoracic / Maxillofacial Airway Risk
  const maxilloAirway = p.fxRegion === 'face_nose_jaw' && gen.has('jaw_trismus_malocclusion');
  if (gen.has('dyspnea_pleuritic_chest') || maxilloAirway) {
    const bits = [];
    if (gen.has('dyspnea_pleuritic_chest')) bits.push(FX_LABELS.generalSpecific.dyspnea_pleuritic_chest);
    if (maxilloAirway) bits.push(FX_LABELS.generalSpecific.jaw_trismus_malocclusion);
    rfs.push({
      key: 'rf_fx_thoracic_maxillofacial',
      textTh: `สงสัยภาวะแทรกซ้อนทางทรวงอกหรือขากรรไกร-ทางเดินหายใจ (Thoracic / Maxillofacial Risk): ${bits.join(', ')}`,
      risk: gen.has('dyspnea_pleuritic_chest') ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: gen.has('dyspnea_pleuritic_chest') ? 1 : 2
    });
  }

  // 6. Gross Dislocation / Displaced Fracture
  const grossBits = ['gross_deformity', 'joint_locked_dislocated'].filter(k => wound.has(k));
  if (grossBits.length > 0) {
    rfs.push({
      key: 'rf_fx_gross_deformity_dislocation',
      textTh: `กระดูกหักผิดรูปชัดเจนหรือข้อเคลื่อน (Gross Dislocation / Displaced Fracture): ${grossBits.map(k => FX_LABELS.woundFeatures[k]).join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 7. Pathologic / Periprosthetic / Anticoagulant High-Risk
  const pathologic = mechs.has('minimal_trauma_spontaneous') && (risk.has('malignancy_bone_tumor') || risk.has('osteoporosis_fragility'));
  const periprosthetic = risk.has('prior_implant_prosthesis') && (wound.has('gross_deformity') || wound.has('unable_weight_bear') || (painNum !== null && painNum >= 7));
  const anticoagBleed = risk.has('anticoag_antiplatelet') && (wound.has('rapid_swelling_bruise') || wound.has('heavy_active_bleeding'));
  if (pathologic || periprosthetic || anticoagBleed) {
    const bits = [];
    if (pathologic) bits.push('สงสัยกระดูกหักจากพยาธิสภาพเดิม (Pathologic Fracture)');
    if (periprosthetic) bits.push('สงสัยกระดูกหักรอบเหล็กดาม/ข้อเทียม (Periprosthetic Fracture)');
    if (anticoagBleed) bits.push('ใช้ยาต้านการแข็งตัวของเลือด/เกล็ดเลือดร่วมกับบวมช้ำเร็วหรือเลือดออกมาก');
    rfs.push({
      key: 'rf_fx_pathologic_implant_anticoag',
      textTh: `ความเสี่ยงจำเพาะด้านกระดูก/ข้อเทียม/เลือดออก (Pathologic / Periprosthetic / Anticoagulant Risk): ${bits.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  return rfs;
}

function buildFxMechSummary(p) {
  const mechs = Array.isArray(p.mechs) ? p.mechs : [];
  if (!mechs.length) return 'ไม่ได้ระบุ';
  return mechs.map(k => {
    let lbl = FX_LABELS.mechs[k] || k;
    if (k === 'fall_height' && p.fallHeight) lbl += ` (สูง ${FX_LABELS.fallHeight[p.fallHeight] || p.fallHeight})`;
    if (k === 'crush_hit' && p.crushText) lbl += ` (${p.crushText})`;
    if (k === 'sports_twist' && p.sportsText) lbl += ` (${p.sportsText})`;
    if (k === 'traffic_isolated' && p.trafficText) lbl += ` (${p.trafficText})`;
    if (k === 'work_machine' && p.workText) lbl += ` (${p.workText})`;
    if (k === 'minimal_trauma_spontaneous' && p.minimalText) lbl += ` (${p.minimalText})`;
    if (k === 'other_mech' && p.otherMechText) lbl += ` (${p.otherMechText})`;
    return lbl;
  }).join(', ');
}

function buildFxLocationSummary(p) {
  if (!p.fxRegion) return 'ไม่ได้ระบุ';
  let loc = FX_LABELS.region[p.fxRegion] || p.fxRegion;
  if (p.fxRegion === 'hand_fingers' && Array.isArray(p.handDigits) && p.handDigits.length) {
    loc += ` (${p.handDigits.map(d => FX_LABELS.handDigits[d] || d).join(', ')})`;
  } else if (p.fxRegion === 'foot_toes' && Array.isArray(p.footDigits) && p.footDigits.length) {
    loc += ` (${p.footDigits.map(d => FX_LABELS.footDigits[d] || d).join(', ')})`;
  } else if (p.fxRegion === 'face_nose_jaw' && p.faceSubText) {
    loc += ` (${p.faceSubText})`;
  } else if (p.fxRegion === 'other_region' && p.otherRegionText) {
    loc += ` (${p.otherRegionText})`;
  }
  return loc;
}

function buildFxWoundSummary(p) {
  if (p.woundNone) return 'ไม่มีผิดรูปชัดเจน แผลเปิด หรือเลือดออกมาก';
  const feats = Array.isArray(p.woundFeatures) ? p.woundFeatures : [];
  if (!feats.length) return 'ไม่ได้ระบุ';
  const list = feats.map(k => FX_LABELS.woundFeatures[k] || k);
  const hasOpen = feats.includes('open_wound_over_fx') || feats.includes('bone_protruding');
  if (hasOpen) {
    if (p.contamNone) list.push('ไม่มีการปนเปื้อนชัดเจน');
    else if (Array.isArray(p.contamination) && p.contamination.length) {
      list.push(`การปนเปื้อนแผล: ${p.contamination.map(c => FX_LABELS.contamination[c] || c).join(', ')}`);
    }
  }
  return list.join(', ');
}

function buildFxClinicalReport(p) {
  const durTh = p.durationUnknown
    ? 'ไม่ทราบเวลาที่แน่นอน / จำไม่ได้'
    : (p.durationVal ? `${p.durationVal} ${FX_LABELS.durationUnit[p.durationUnit] || 'ชั่วโมง'}` : 'ไม่ได้ระบุ');
  const eventDtParts = [];
  if (p.eventTimeUnknown) eventDtParts.push('จำเวลาไม่ได้');
  else {
    if (p.eventDate) eventDtParts.push(p.eventDate);
    if (p.eventTime) eventDtParts.push(`${p.eventTime} น.`);
  }
  const eventDtTh = eventDtParts.length ? eventDtParts.join(' ') : 'ไม่ได้ระบุ';

  const mechTh = buildFxMechSummary(p);
  const locTh = buildFxLocationSummary(p);
  const sideTh = FX_LABELS.side[p.fxSide] || 'ไม่ได้ระบุ';
  const woundTh = buildFxWoundSummary(p);

  const painNum = painScoreFxOrNull(p.painScore);
  const painTh = p.painCannotAssess ? 'ไม่สามารถประเมินได้' : (painNum !== null ? `${painNum}/10` : 'ไม่ได้ระบุ');

  const npoParts = [];
  if (p.npoTimeUnknown) npoParts.push('จำเวลาไม่ได้');
  else if (p.npoTime) npoParts.push(`${p.npoTime} น.`);
  if (p.npoDuration) npoParts.push(`งดมาแล้ว ${FX_LABELS.npoDuration[p.npoDuration] || p.npoDuration}`);
  const npoTh = npoParts.length ? npoParts.join(' / ') : 'ไม่ได้ระบุ';

  const isFem = isFxFemaleTitle(p.gender === 'หญิง' ? 'หญิง' : (p.gender === 'ชาย' ? 'ชาย' : p.gender));
  let femaleLine = '';
  if (isFem && p.pregnancyStatus) {
    const pregTh = FX_LABELS.pregnancyStatus[p.pregnancyStatus] || p.pregnancyStatus;
    const wkNote = (p.pregnancyStatus === 'pregnant' && p.pregWeeksText) ? ` (${p.pregWeeksText})` : '';
    femaleLine = `\n• ประวัติสตรี: ${pregTh}${wkNote}`;
  }

  const positives = [];
  const negatives = [];

  if (p.nvNone) negatives.push('ไม่มีปลายนิ้วซีดเขียว เย็น ชา ขยับไม่ได้ หรือปวดตึงแข็งรุนแรง');
  else (p.neurovascular || []).forEach(k => positives.push(FX_LABELS.neurovascular[k] || k));

  if (p.genNone) negatives.push('ไม่มีหน้ามืดใจหวิว หายใจลำบาก หรืออาการจำเพาะรุนแรงเพิ่มเติม');
  else (p.generalSpecific || []).forEach(k => positives.push(FX_LABELS.generalSpecific[k] || k));

  if (p.firstAidNone) negatives.push('ยังไม่ได้ปฐมพยาบาล ดามเฝือก หรือรับประทานยาแก้ปวดมาก่อน');
  else (p.firstAid || []).forEach(k => {
    let lbl = FX_LABELS.firstAid[k] || k;
    if (k === 'oral_painkiller' && p.painkillerText) lbl += ` (${p.painkillerText})`;
    positives.push(`การปฐมพยาบาลก่อนมา รพ.: ${lbl}`);
  });

  if (p.tetanus) positives.push(`วัคซีนบาดทะยัก: ${FX_LABELS.tetanus[p.tetanus] || p.tetanus}`);

  if (p.riskHxNone) negatives.push('ปฏิเสธประวัติใช้ยาละลายลิ่มเลือด กระดูกพรุน มะเร็งกระดูก หรือเหล็กดามเดิม');
  else (p.riskHx || []).forEach(k => {
    let lbl = FX_LABELS.riskHx[k] || k;
    if (k === 'anticoag_antiplatelet' && p.anticoagText) lbl += ` (${p.anticoagText})`;
    if (k === 'malignancy_bone_tumor' && p.cancerText) lbl += ` (${p.cancerText})`;
    if (k === 'diabetes_bleeding_disorder' && p.dmBleedText) lbl += ` (${p.dmBleedText})`;
    if (k === 'prior_implant_prosthesis' && p.implantText) lbl += ` (${p.implantText})`;
    positives.push(lbl);
  });

  const posOut = positives.length ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  const negOut = negatives.length ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const rfs = evaluateFxRedFlags(p);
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
    `กระดูกหัก / ผิดรูป ตำแหน่งเดียว (${ageDisplay}) เกิดเหตุเมื่อ ${durTh} (วัน-เวลา: ${eventDtTh})`,
    ``,
    `[History of Present Illness (HPI)]`,
    `• กลไกการบาดเจ็บ: ${mechTh}`,
    `• ตำแหน่งที่สงสัยกระดูกหัก/ผิดรูป: ${locTh} | ด้าน: ${sideTh}`,
    `• ลักษณะความผิดปกติและแผลเปิด: ${woundTh}`,
    `• ระดับความเจ็บปวด: ${painTh} | เวลางดน้ำ/อาหารล่าสุด (NPO): ${npoTh}${femaleLine}`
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
    `ผู้ป่วย ${p.name || 'ไม่ระบุชื่อ'} (${ageDisplay}) มาด้วยอาการสงสัยกระดูกหัก/ผิดรูปตำแหน่งเดียว เป็นมานาน ${durTh} (เกิดเหตุ: ${eventDtTh})`,
    `กลไก: ${mechTh}`,
    `ตำแหน่ง: ${locTh} (${sideTh}) ลักษณะบาดเจ็บ: ${woundTh}`,
    `ระดับความปวด: ${painTh} NPO ล่าสุด: ${npoTh}`
  ];
  if (isFem && p.pregnancyStatus) {
    const pregTh = FX_LABELS.pregnancyStatus[p.pregnancyStatus] || p.pregnancyStatus;
    narrParts.push(`ประวัติสตรี: ${pregTh}${(p.pregnancyStatus === 'pregnant' && p.pregWeeksText) ? ` (${p.pregWeeksText})` : ''}`);
  }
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
        chief_complaint: 'fracture_deformity',
        triage_urgency_flag: rfs.length > 0,
        calculated_triage_level: calcEsi,
        red_flags_count: rfs.length
      },
      fracture_deformity_profile: {
        duration: durTh,
        event_datetime: eventDtTh,
        mechanisms: p.mechs || [],
        region: p.fxRegion || 'unspecified',
        side: p.fxSide || 'unspecified',
        hand_digits: p.handDigits || [],
        foot_digits: p.footDigits || [],
        wound_features: p.woundFeatures || [],
        contamination: p.contamination || [],
        pain_score: p.painCannotAssess ? 'cannot_assess' : painNum,
        npo_time: p.npoTimeUnknown ? 'จำเวลาไม่ได้' : (p.npoTime || null),
        npo_duration: p.npoDuration || null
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
  id: 'fracture_deformity',
  recordCc: 'fracture_deformity',
  sectionDomId: 'fractureDeformityQuestionnaireSection',
  titleTh: 'กระดูกหัก / ผิดรูป',
  titleEn: 'Fracture / Deformity',
  icon: 'bone',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  timeFields: ['fxEventTime', 'fxNpoTime'],
  doctorCcBadgeHtml: '<i data-lucide="bone" class="w-3.5 h-3.5 mr-1 text-medical-600"></i> CC: กระดูกหัก / ผิดรูป',
  formHtml: FX_FORM_HTML,
  algorithm: {
    id: 'fracture_deformity',
    schemaCode: 'fracture_deformity',
    titleTh: 'กระดูกหัก / ผิดรูป',
    titleEn: 'Fracture / Deformity',
    triageLevelRules: [
      { level: 1, criteria: 'Bone protruding through skin, acute vascular compromise (pale/cyanotic, cold, or unable to move digits), acute compartment syndrome signs (escalating tense pain / severe pain on passive stretch), hemodynamic instability, or thoracic dyspnea' },
      { level: 2, criteria: 'Open fracture, sensory neurovascular deficit, hip/proximal femur fracture signs, maxillofacial trismus/malocclusion, gross deformity/dislocation, or pathologic/periprosthetic/anticoagulant high-risk fracture' },
      { level: 4, criteria: 'Isolated minor extremity sprain/contusion without deformity, open wound, neurovascular deficit, compartment signs, or inability to bear weight on hip' }
    ]
  },
  branchIds: [
    'fxFallHeightWrap', 'fxCrushWrap', 'fxSportsWrap', 'fxTrafficWrap', 'fxWorkWrap',
    'fxMinimalWrap', 'fxOtherMechWrap', 'fxHandDigitsWrap', 'fxFootDigitsWrap',
    'fxFaceSubWrap', 'fxOtherRegionWrap', 'fxWeightBearItemWrap', 'fxContamWrap',
    'fxHipShortRotWrap', 'fxJawMaloccWrap', 'fxPainkillerWrap', 'fxTetanusBlock',
    'fxAnticoagWrap', 'fxCancerWrap', 'fxDmBleedWrap', 'fxImplantWrap',
    'fxFemaleSection', 'fxPregWeekWrap'
  ],
  onTitleChange(arg) { syncFxFemaleSection(isFxFemaleTitle(arg)); },
  onSelectForm() {
    syncFxMechBranches();
    handleFxRegionChange();
    syncFxWoundBranches();
    syncFxFirstAidBranches();
    syncFxRiskHxBranches();
    syncFxFemaleSection(isFxFemaleTitle());
  },
  onActivate(patient) {
    syncFxMechBranches();
    handleFxRegionChange();
    syncFxWoundBranches();
    syncFxFirstAidBranches();
    syncFxRiskHxBranches();
    syncFxFemaleSection(patient ? isFxFemaleTitle(patient.gender === 'หญิง' ? 'หญิง' : patient.gender) : isFxFemaleTitle());
  },
  resetForm() { resetFxForm(); },
  clearForm() { resetFxForm(); },

  collectIntake(ctx = {}) {
    const name = ctx.patientName || (typeof document !== 'undefined' ? document.getElementById('patientNameInput')?.value.trim() : '') || 'ผู้ป่วยใหม่';
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (typeof document !== 'undefined' ? document.getElementById('patientAgeInput')?.value.trim() : '');
    const titleVal = ctx.patientTitle || (typeof document !== 'undefined' ? document.getElementById('patientTitleSelect')?.value : '') || '';
    let gender = ctx.gender || '';
    if (!gender && titleVal) gender = /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(titleVal) ? 'หญิง' : 'ชาย';
    const isFem = isFxFemaleTitle(gender || titleVal);

    const d = collectFxClinicalData(isFem);
    const existingPmh = (typeof readUniversalPmhData === 'function') ? readUniversalPmhData() : {};
    const p = {
      id: ctx.recordId || ctx.id || `fx-${Date.now()}`,
      queue_number: ctx.queueNumber || ctx.queue_number || 'ER-001',
      hn: ctx.randomHn || ctx.hn || '-',
      name,
      age: ageVal !== '' && ageVal !== undefined ? Number(ageVal) || ageVal : '',
      ageUnit: ctx.patientAgeUnit || ctx.ageUnit || 'years',
      gender: gender || 'ไม่ระบุ',
      chief_complaint: 'fracture_deformity',
      chief_complaint_title: 'กระดูกหัก / ผิดรูป',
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
    hydrateFxFormFields(patient);
  },

  populateForm(patient) {
    this.hydrateForm(patient);
  },

  updateOutputs(patient) {
    const p = patient || {};
    const out = buildFxClinicalReport(p);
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

  isRedFlag(patient) { return evaluateFxRedFlags(patient || {}).length > 0; },
  evaluateRedFlags(patient) { return evaluateFxRedFlags(patient || {}); },

  seedPatients: [
    {
      id: 'case-fx-01',
      queue_number: 'E1-601',
      hn: '6799701',
      name: 'นายอนุชา ใจกล้า',
      age: 32,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'fracture_deformity',
      chief_complaint_title: 'กระดูกหัก / ผิดรูป',
      status: 'waiting',
      timestamp: '2026-12-01T18:00:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      eventDate: '01/12/2026',
      eventTime: '17:00',
      mechs: ['traffic_isolated'],
      trafficText: 'จักรยานยนต์ล้มไถลกระแทกหน้าแข้งซ้ายตำแหน่งเดียว',
      fxRegion: 'leg_ankle',
      fxSide: 'left',
      woundFeatures: ['gross_deformity', 'open_wound_over_fx', 'bone_protruding', 'unable_weight_bear'],
      contamination: ['soil_mud'],
      neurovascular: ['digit_numb_tingling'],
      genNone: true,
      painScore: 9,
      firstAid: ['pressure_dressing'],
      npoTime: '15:30',
      npoDuration: '2_to_6h',
      tetanus: 'gt_10y_or_never',
      riskHxNone: true,
      otherSymptomsFree: 'หน้าแข้งซ้ายมีแผลเปิดเห็นปลายกระดูกโผล่ปนเปื้อนดินและปลายเท้าซ้ายชา',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fx-02',
      queue_number: 'E2-602',
      hn: '6799702',
      name: 'นางสมพร รัตนวงศ์',
      age: 76,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'fracture_deformity',
      chief_complaint_title: 'กระดูกหัก / ผิดรูป',
      status: 'waiting',
      timestamp: '2026-12-01T18:15:00.000Z',
      durationVal: 3,
      durationUnit: 'hours',
      eventDate: '01/12/2026',
      eventTime: '15:15',
      mechs: ['fall_same_level'],
      fxRegion: 'hip_groin_thigh',
      fxSide: 'right',
      woundFeatures: ['unable_weight_bear', 'rapid_swelling_bruise'],
      nvNone: true,
      generalSpecific: ['leg_shortened_ext_rot'],
      painScore: 8,
      firstAidNone: true,
      npoTime: '13:00',
      npoDuration: '2_to_6h',
      riskHx: ['anticoag_antiplatelet', 'osteoporosis_fragility'],
      anticoagText: 'Warfarin 3 mg วันละครั้ง',
      pregnancyStatus: 'not_pregnant',
      otherSymptomsFree: 'ลื่นล้มในห้องน้ำ เจ็บสะโพกขวามาก ลุกยืนลงน้ำหนักไม่ได้ ขาขวาสั้นลงและปลายเท้าบิดออกด้านนอก',
      hospRecordStatus: 'self',
      underlying: ['ภาวะหัวใจเต้นผิดจังหวะ', 'โรคกระดูกพรุน'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Warfarin 3 mg',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fx-03',
      queue_number: 'E1-603',
      hn: '6799703',
      name: 'นายกิตติพงษ์ ศรีชัย',
      age: 21,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'fracture_deformity',
      chief_complaint_title: 'กระดูกหัก / ผิดรูป',
      status: 'waiting',
      timestamp: '2026-12-01T18:30:00.000Z',
      durationVal: 4,
      durationUnit: 'hours',
      eventDate: '01/12/2026',
      eventTime: '14:30',
      mechs: ['sports_twist'],
      sportsText: 'ปะทะขณะแข่งฟุตบอล ล้มแขนขวากระแทกพื้น',
      fxRegion: 'forearm_wrist',
      fxSide: 'right',
      woundFeatures: ['rapid_swelling_bruise', 'gross_deformity'],
      neurovascular: ['escalating_tense_pain', 'severe_stretch_pain', 'digit_cold'],
      genNone: true,
      painScore: 10,
      firstAid: ['cold_compress'],
      npoTime: '12:00',
      npoDuration: 'gt_6h',
      riskHxNone: true,
      otherSymptomsFree: 'แขนขวาบวมตึงแข็งมาก ปวดมากขึ้นเรื่อยๆ แม้กินยาแก้ปวด และปวดมากเวลาเหยียดนิ้วมือ',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fx-04',
      queue_number: 'E4-604',
      hn: '6799704',
      name: 'น.ส.ณัฐนิชา พิมพ์ทอง',
      age: 28,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'fracture_deformity',
      chief_complaint_title: 'กระดูกหัก / ผิดรูป',
      status: 'waiting',
      timestamp: '2026-12-01T18:45:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      eventDate: '01/12/2026',
      eventTime: '16:45',
      mechs: ['fall_same_level'],
      fxRegion: 'leg_ankle',
      fxSide: 'left',
      woundNone: true,
      nvNone: true,
      genNone: true,
      painScore: 3,
      firstAid: ['cold_compress'],
      npoTime: '16:00',
      npoDuration: '2_to_6h',
      riskHxNone: true,
      pregnancyStatus: 'not_pregnant',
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
  window.handleFxPregStatusChange = handleFxPregStatusChange;
  window.handleFxDurationUnknownChange = handleFxDurationUnknownChange;
  window.handleFxTimeUnknownChange = handleFxTimeUnknownChange;
  window.handleFxNpoUnknownChange = handleFxNpoUnknownChange;
  window.syncFxMechBranches = syncFxMechBranches;
  window.handleFxRegionChange = handleFxRegionChange;
  window.syncFxWoundBranches = syncFxWoundBranches;
  window.syncFxFirstAidBranches = syncFxFirstAidBranches;
  window.syncFxRiskHxBranches = syncFxRiskHxBranches;
  window.setFxPainScore = setFxPainScore;
  window.clearFxPainScore = clearFxPainScore;
  window.handleFxPainCannotAssessChange = handleFxPainCannotAssessChange;
  window.handleFxNoneToggle = handleFxNoneToggle;
  window.handleFxItemChange = handleFxItemChange;
}
