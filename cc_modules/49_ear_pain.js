// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 49_ear_pain.js
// อาการนำ: ปวดหู (Ear pain / Otalgia)
// คัดกรองภาวะวิกฤต 7 กลุ่ม (Mastoiditis/Intracranial, Malignant OE,
// CN VII Palsy/Ramsay Hunt/Labyrinthitis, Basilar Skull Fx/Auricular Hematoma,
// Button Battery/Live Insect, Deep Neck/Airway, Sudden SNHL/Perichondritis)
// ยึด P-AP1–P-AP17 + Golden UX + Zero Default Bias 100% + C-AP1–C-AP22
// =========================================================================

const EAR_LABELS = {
  durationUnit: {
    minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน',
    weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี'
  },
  causeTrack: {
    spontaneous: 'เกิดขึ้นเอง / ไม่มีอุบัติเหตุหรือสิ่งแปลกปลอมเข้าหู',
    foreign_body: 'มีแมลงหรือสิ่งแปลกปลอมเข้าหู',
    trauma_pressure: 'มีอุบัติเหตุ / ถูกกระแทก / เสียงดัง / เปลี่ยนความดัน',
    unsure: 'ไม่แน่ใจสาเหตุ'
  },
  spontaneousTriggers: {
    swim_water: 'ว่ายน้ำ / น้ำเข้าหู',
    ear_picking: 'แคะหู / ปั่นหูบ่อย',
    recent_uri: 'เพิ่งเป็นหวัด / เจ็บคอ / คัดจมูก',
    earphones_plugs: 'ใส่หูฟัง / ที่อุดหูเป็นเวลานาน',
    unknown_trigger: 'ไม่ทราบปัจจัยกระตุ้น'
  },
  fbTypes: {
    live_insect: 'แมลงมีชีวิต (ยังขยับ / มีเสียงดิ้น)',
    dead_insect: 'แมลงไม่ขยับแล้ว',
    button_battery: 'ถ่านกระดุม',
    cotton_bud: 'สำลี / ปลายไม้ปั่นหู',
    seed_bead_toy: 'เมล็ดพืช / ลูกปัด / ชิ้นส่วนของเล่น',
    other: 'อื่นๆ'
  },
  traumaMechs: {
    head_trauma: 'ศีรษะกระแทก / อุบัติเหตุ',
    slap_blunt: 'ถูกตบ / กระแทกบริเวณหู',
    qtip_deep_poke: 'ไม้แคะหูหรือของแข็งกระแทกลึก',
    loud_blast: 'เสียงดังมาก / เสียงระเบิดใกล้หู',
    barotrauma: 'ดำน้ำ / ขึ้นเครื่องบิน / เปลี่ยนความดัน',
    laceration_bite: 'บาดแผลฉีกขาด / ถูกกัดบริเวณใบหู'
  },
  tetanus: {
    lt_5y: 'ฉีดกระตุ้นภายใน 5 ปี',
    '5_to_10y': 'ฉีดครั้งล่าสุด 5–10 ปี',
    gt_10y_or_never: 'เกิน 10 ปี หรือไม่เคยฉีด',
    unsure: 'ไม่แน่ใจ / จำไม่ได้'
  },
  unsureFactors: {
    swim_water: 'ว่ายน้ำ / น้ำเข้าหู',
    ear_picking: 'แคะหู / ปั่นหูบ่อย',
    recent_uri: 'เพิ่งเป็นหวัด / เจ็บคอ / คัดจมูก',
    suspect_fb: 'สงสัยแมลงหรือสิ่งแปลกปลอมเข้าหู',
    suspect_trauma: 'สงสัยถูกกระแทก / อุบัติเหตุ',
    other: 'อื่นๆ'
  },
  side: {
    right: 'หูข้างขวา',
    left: 'หูข้างซ้าย',
    both: 'ทั้งสองข้าง'
  },
  course: {
    sudden: 'เริ่มปวดทันทีทันใด',
    gradual: 'ค่อยๆ ปวดมากขึ้นเรื่อยๆ',
    intermittent: 'เป็นๆ หายๆ มานานแล้ว'
  },
  painChars: {
    throbbing_pulse: 'ปวดตุบๆ ตามจังหวะชีพจร',
    sharp_stabbing: 'ปวดจี๊ด / ปวดแหลมแปลบๆ',
    dull_fullness: 'ปวดตื้อๆ แน่นในรูหู',
    deep_night_pain: 'ปวดลึกมากตอนกลางคืน / นอนไม่หลับ',
    worse_pinna_tragus: 'เจ็บมากขึ้นเมื่อจับใบหูหรือกดหน้าหู',
    worse_chewing: 'ปวดมากขึ้นเวลาเคี้ยวอาหารหรืออ้าปาก',
    worse_swallowing: 'ปวดมากขึ้นเวลากลืนน้ำลาย',
    severe_itching: 'คันในรูหูมาก'
  },
  appearance: {
    purulent_discharge: 'มีหนอง / น้ำขุ่นมีกลิ่นไหลจากรูหู',
    ear_bleeding: 'มีเลือดไหลออกจากรูหู',
    clear_otorrhea: 'มีน้ำใสไหลออกจากรูหู',
    pinna_red_swollen: 'ใบหูบวมแดงร้อน / กดเจ็บ',
    auricular_hematoma: 'ใบหูบวมเป่งคล้ายก้อนเลือด',
    postauricular_swelling: 'หลังใบหูบวมแดง / กดเจ็บ / ใบหูกางยื่น',
    ear_vesicles: 'มีตุ่มน้ำใสขึ้นที่ใบหูหรือรอบใบหู',
    postauricular_periorbital_bruise: 'มีรอยช้ำหลังใบหูหรือรอบดวงตา'
  },
  hearingBalance: {
    sudden_hearing_loss: 'การได้ยินลดลงเฉียบพลัน / หูดับ',
    muffled_blocked: 'หูอื้อ / เหมือนมีอะไรอุดในหู',
    tinnitus: 'มีเสียงวิ้งๆ / เสียงหึ่งในหู',
    vertigo_ataxia: 'เวียนศีรษะบ้านหมุน / เดินเซ',
    nausea_vomiting: 'คลื่นไส้ / อาเจียน'
  },
  hearingDur: {
    lte_72h: 'เพิ่งลดลงภายใน 72 ชั่วโมง',
    gt_3d: 'ค่อยๆ ลดลงนานกว่า 3 วัน',
    unsure: 'ไม่แน่ใจระยะเวลาที่การได้ยินลดลง'
  },
  neuroGeneral: {
    fever_chills: 'มีไข้ / ตัวร้อน / หนาวสั่น',
    severe_headache: 'ปวดศีรษะรุนแรง',
    neck_stiffness: 'คอแข็ง / ก้มคอลำบาก',
    altered_mental: 'ซึมลง / สับสน',
    facial_palsy: 'ปากเบี้ยว / หลับตาไม่สนิทข้างเดียว',
    focal_weakness_slurred: 'แขนขาอ่อนแรง / พูดไม่ชัด'
  },
  referred: {
    sore_throat_dysphagia: 'เจ็บคอมาก / กลืนลำบาก',
    drooling_no_saliva: 'กลืนน้ำลายไม่ได้ / น้ำลายไหล',
    trismus_tmj: 'อ้าปากไม่ขึ้น / ปวดข้อขากรรไกร',
    voice_change: 'เสียงเปลี่ยน / เสียงอู้อี้',
    neck_swelling_mass: 'คอบวมหรือคลำพบก้อนกดเจ็บที่คอ',
    dental_gum_pain: 'ปวดฟัน / เหงือกบวม / ฟันคุด',
    sinus_nasal: 'คัดจมูก / น้ำมูกขุ่น / ปวดโหนกแก้ม'
  },
  selfCare: {
    painkiller: 'รับประทานยาแก้ปวด / ลดไข้',
    oral_abx: 'รับประทานยาปฏิชีวนะ / ยาฆ่าเชื้อ',
    ear_drops: 'หยอดยาหยอดหูมาก่อน',
    ear_liquid_home: 'หยอดน้ำ / น้ำมัน / แอลกอฮอล์เข้าหู (ไม่ควรทำ)',
    self_pick_tweezer: 'พยายามแคะ / ใช้แหนบคีบ / ไม้ปั่นหูเขี่ยเอง (ไม่ควรทำ)',
    prior_clinic: 'เคยตรวจที่คลินิกหรือโรงพยาบาลอื่นแล้ว แต่อาการไม่ดีขึ้น'
  },
  riskHx: {
    diabetes: 'โรคเบาหวาน',
    immunocompromised: 'ภูมิคุ้มกันต่ำ / ใช้ยากดภูมิ / เคมีบำบัด',
    prior_om_perf: 'เคยเป็นหูน้ำหนวก / แก้วหูทะลุมาก่อน',
    prior_ear_surgery: 'เคยผ่าตัดหู หรือใส่ท่อระบายในแก้วหู',
    anticoag_antiplatelet: 'ใช้ยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด',
    recurrent_otitis: 'มีประวัติปวดหูหรือหูอักเสบเป็นซ้ำบ่อยๆ',
    unsure_meds: 'ไม่แน่ใจชื่อโรคหรือยาประจำตัวที่ใช้'
  }
};

let earPainScoreTouched = false;

function wrapEarWords(...chunks) {
  const list = (chunks.length === 1 && Array.isArray(chunks[0])) ? chunks[0] : chunks;
  return list.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderEarOption({ kind = 'checkbox', id = '', name = '', value = '', title, desc = '', onchange = '' }) {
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

function renderEarGrid(colsCls, items, shared = {}) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(it => renderEarOption({ ...shared, ...it })).join('\n')}</div>`;
}

function renderEarSysHeader({ icon, iconBg, iconColor, title, noneId = '', noneLabel = 'ไม่มีอาการในหมวดนี้', noneOnchange = '' }) {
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

const EAR_EMOJI_MAP = ['😊', '🙂', '🙂', '😐', '😐', '😕', '😟', '😣', '😖', '😫', '😭'];

const EAR_FORM_HTML = `
<div id="earPainQuestionnaireSection" class="cc-questionnaire-section hidden space-y-6">

  <!-- TOP BANNER -->
  <div data-cc-top-banner="ear_pain" class="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 shadow-2xs space-y-2">
    <div class="flex items-start space-x-3">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5"><i data-lucide="ear" class="w-5 h-5"></i></div>
      <div class="flex-1 min-w-0 space-y-1.5 text-xs sm:text-sm text-sky-900">
        <p class="font-bold text-sky-950">คำแนะนำและข้อควรปฏิบัติเบื้องต้น (สำหรับอาการปวดหู)</p>
        <p class="leading-relaxed"><span class="font-semibold">1. แจ้งพยาบาลจุดคัดกรองทันที หากมีอาการ:</span> ปวดหูรุนแรงร่วมกับไข้สูง คอแข็ง ซึมลง ปากเบี้ยว หรือเวียนศีรษะบ้านหมุนรุนแรง, มีถ่านกระดุมเข้าหู, หรือมีเลือด / น้ำใสไหลออกจากรูหูหลังศีรษะกระแทก</p>
        <p class="leading-relaxed"><span class="font-semibold">2. ข้อควรปฏิบัติระหว่างรอตรวจ:</span> กรุณา <span class="font-semibold">ห้าม</span> ใช้นิ้ว แหนบ หรือไม้ปั่นหูแคะเขี่ยเพิ่มเติม และ <span class="font-semibold">เลี่ยงการ</span> หยอดยาหยอดหู น้ำมัน หรือน้ำเข้าหูเองก่อนแพทย์ตรวจ</p>
      </div>
    </div>
  </div>

  <!-- CARD 1 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0"><i data-lucide="ear" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">1. เหตุการณ์นำ ตำแหน่ง ระยะเวลา และลักษณะความปวดหู</h2>
        <p class="text-xs text-slate-500">เลือกสาเหตุที่สงสัย ข้างที่มีอาการ ระยะเวลา และลักษณะอาการปวดเพื่อคัดกรองคำถามเฉพาะจุด</p>
      </div>
    </div>

    <!-- 1.1 Cause Track (Dynamic Context Filtering: 4 paths) -->
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์นำหรือสาเหตุที่สงสัยก่อนเริ่มปวดหู</label>
      ${renderEarGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'spontaneous', title: wrapEarWords('เกิดขึ้นเอง /', 'ไม่มีอุบัติเหตุหรือ', 'สิ่งแปลกปลอมเข้าหู') },
        { value: 'foreign_body', title: wrapEarWords('มีแมลงหรือ', 'สิ่งแปลกปลอมเข้าหู') },
        { value: 'trauma_pressure', title: wrapEarWords('มีอุบัติเหตุ /', 'ถูกกระแทก /', 'เสียงดัง /', 'เปลี่ยนความดัน') },
        { value: 'unsure', title: wrapEarWords('ไม่แน่ใจสาเหตุ') }
      ], { kind: 'radio', name: 'earCauseTrack', onchange: 'handleEarCauseTrackChange()' })}

      <!-- Branch A: Spontaneous -->
      <div id="earCauseBranchA" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <label class="block text-xs font-semibold text-slate-700">กิ่ง A — ปัจจัยกระตุ้นก่อนปวดหู (เลือกได้มากกว่า 1 ข้อ)</label>
        ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'swim_water', title: wrapEarWords('ว่ายน้ำ /', 'น้ำเข้าหู') },
          { value: 'ear_picking', title: wrapEarWords('แคะหู /', 'ปั่นหูบ่อย') },
          { value: 'recent_uri', title: wrapEarWords('เพิ่งเป็นหวัด /', 'เจ็บคอ / คัดจมูก') },
          { value: 'earphones_plugs', title: wrapEarWords('ใส่หูฟัง /', 'ที่อุดหูเป็นเวลานาน') },
          { value: 'unknown_trigger', title: wrapEarWords('ไม่ทราบ', 'ปัจจัยกระตุ้น') }
        ], { name: 'earSpontaneousTriggers' })}
      </div>

      <!-- Branch B: Foreign Body / Insect -->
      <div id="earCauseBranchB" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-slate-700">กิ่ง B — ชนิดแมลงหรือสิ่งแปลกปลอมที่เข้าหู (เลือกได้มากกว่า 1 ข้อ)</label>
          ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'live_insect', title: wrapEarWords('แมลงมีชีวิต', '(ยังขยับ /', 'มีเสียงดิ้น)') },
            { value: 'dead_insect', title: wrapEarWords('แมลงไม่ขยับแล้ว') },
            { value: 'button_battery', title: wrapEarWords('ถ่านกระดุม'), desc: 'เช่น ถ่านนาฬิกา รีโมต ของเล่น' },
            { value: 'cotton_bud', title: wrapEarWords('สำลี /', 'ปลายไม้ปั่นหู') },
            { value: 'seed_bead_toy', title: wrapEarWords('เมล็ดพืช /', 'ลูกปัด /', 'ชิ้นส่วนของเล่น') },
            { value: 'other', title: wrapEarWords('อื่นๆ (ระบุ)') }
          ], { name: 'earFbTypes', onchange: 'syncEarFbBranches()' })}
        </div>
        <div id="earFbOtherWrap" class="hidden space-y-1.5">
          <label for="earFbOtherText" class="block text-xs font-semibold text-slate-700">ระบุชนิดสิ่งแปลกปลอมที่เข้าหู</label>
          <input type="text" id="earFbOtherText" placeholder="พิมพ์ชนิดสิ่งแปลกปลอมที่เข้าหู..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
        <div class="pt-3 border-t border-slate-200/80 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">เวลาที่สิ่งแปลกปลอมเข้าหู <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="earFbDateTimeWrap">
            <input type="text" id="earFbDate" data-universal-date="true" placeholder="วว/ดด/ปปปป (เช่น 01/12/2026)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
            <input type="text" id="earFbTime" data-universal-time="true" placeholder="เวลา 24 ชม. (เช่น 14:30)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
          </div>
          <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="earFbTimeUnknown" onchange="handleEarFbTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
            <span class="ml-2 text-xs font-semibold text-slate-800">ไม่ทราบเวลาที่แน่นอน / จำไม่ได้</span>
          </label>
        </div>
      </div>

      <!-- Branch C: Trauma / Pressure / Acoustic -->
      <div id="earCauseBranchC" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-slate-700">กิ่ง C — กลไกการบาดเจ็บหรือแรงดัน (เลือกได้มากกว่า 1 ข้อ)</label>
          ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'head_trauma', title: wrapEarWords('ศีรษะกระแทก /', 'อุบัติเหตุ') },
            { value: 'slap_blunt', title: wrapEarWords('ถูกตบ / กระแทก', 'บริเวณหู') },
            { value: 'qtip_deep_poke', title: wrapEarWords('ไม้แคะหูหรือ', 'ของแข็งกระแทกลึก') },
            { value: 'loud_blast', title: wrapEarWords('เสียงดังมาก /', 'เสียงระเบิดใกล้หู') },
            { value: 'barotrauma', title: wrapEarWords('ดำน้ำ /', 'ขึ้นเครื่องบิน /', 'เปลี่ยนความดัน') },
            { value: 'laceration_bite', title: wrapEarWords('บาดแผลฉีกขาด /', 'ถูกกัดบริเวณใบหู') }
          ], { name: 'earTraumaMechs', onchange: 'syncEarTraumaBranches()' })}
        </div>
        <div class="pt-3 border-t border-slate-200/80 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">เวลาที่เกิดเหตุ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="earTraumaDateTimeWrap">
            <input type="text" id="earTraumaDate" data-universal-date="true" placeholder="วว/ดด/ปปปป (เช่น 01/12/2026)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
            <input type="text" id="earTraumaTime" data-universal-time="true" placeholder="เวลา 24 ชม. (เช่น 14:30)" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
          </div>
          <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="earTraumaTimeUnknown" onchange="handleEarTraumaTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
            <span class="ml-2 text-xs font-semibold text-slate-800">ไม่ทราบเวลาที่แน่นอน / จำไม่ได้</span>
          </label>
        </div>
        <div id="earTraumaTetanusWrap" class="hidden pt-3 border-t border-slate-200/80 space-y-2">
          <label class="block text-xs font-semibold text-slate-700">ประวัติฉีดวัคซีนบาดทะยักเข็มล่าสุด</label>
          ${renderEarGrid('grid-cols-1 sm:grid-cols-2', [
            { value: 'lt_5y', title: wrapEarWords('ภายใน 5 ปี') },
            { value: '5_to_10y', title: wrapEarWords('5–10 ปี') },
            { value: 'gt_10y_or_never', title: wrapEarWords('เกิน 10 ปี หรือ', 'ไม่เคยฉีด') },
            { value: 'unsure', title: wrapEarWords('ไม่แน่ใจ /', 'จำไม่ได้') }
          ], { kind: 'radio', name: 'earTetanus' })}
        </div>
      </div>

      <!-- Branch D: Unsure -->
      <div id="earCauseBranchD" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-slate-700">กิ่ง D — ปัจจัยที่อาจเกี่ยวข้อง (เลือกได้มากกว่า 1 ข้อ)</label>
          ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'swim_water', title: wrapEarWords('ว่ายน้ำ /', 'น้ำเข้าหู') },
            { value: 'ear_picking', title: wrapEarWords('แคะหู /', 'ปั่นหูบ่อย') },
            { value: 'recent_uri', title: wrapEarWords('เพิ่งเป็นหวัด /', 'เจ็บคอ / คัดจมูก') },
            { value: 'suspect_fb', title: wrapEarWords('สงสัยแมลงหรือ', 'สิ่งแปลกปลอมเข้าหู') },
            { value: 'suspect_trauma', title: wrapEarWords('สงสัยถูกกระแทก /', 'อุบัติเหตุ') },
            { value: 'other', title: wrapEarWords('อื่นๆ (ระบุ)') }
          ], { name: 'earUnsureFactors', onchange: 'syncEarUnsureBranches()' })}
        </div>
        <div id="earUnsureOtherWrap" class="hidden space-y-1.5">
          <label for="earUnsureOtherText" class="block text-xs font-semibold text-slate-700">ระบุปัจจัยหรือเหตุการณ์เพิ่มเติม</label>
          <input type="text" id="earUnsureOtherText" placeholder="พิมพ์รายละเอียดเพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
        </div>
      </div>
    </div>

    <!-- 1.2 Side, Duration & Course -->
    <div class="pt-4 border-t border-slate-100 space-y-4">
      <div class="space-y-2">
        <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 ข้างที่มีอาการ ระยะเวลา และการดำเนินโรค</label>
        <span class="block text-xs font-semibold text-slate-600">ข้างที่มีอาการ:</span>
        ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'right', title: wrapEarWords('หูข้างขวา') },
          { value: 'left', title: wrapEarWords('หูข้างซ้าย') },
          { value: 'both', title: wrapEarWords('ทั้งสองข้าง') }
        ], { kind: 'radio', name: 'earSide' })}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label for="earDurationVal" class="block text-xs font-semibold text-slate-700">ระยะเวลาที่เริ่มปวดหู</label>
          <div id="earDurationInputsWrap" class="flex space-x-2">
            <input type="number" id="earDurationVal" min="0" step="any" placeholder="เช่น 2" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
            <select id="earDurationUnit" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-medical-500 focus:border-medical-500">
              <option value="minutes">นาที</option>
              <option value="hours" selected>ชั่วโมง</option>
              <option value="days">วัน</option>
              <option value="weeks">สัปดาห์</option>
              <option value="months">เดือน</option>
              <option value="years">ปี</option>
            </select>
          </div>
          <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition mt-1">
            <input type="checkbox" id="earDurationUnknown" onchange="handleEarDurationUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-3.5 w-3.5 flex-shrink-0">
            <span class="ml-2 text-xs font-semibold text-slate-800">ไม่ทราบเวลาที่แน่นอน / จำไม่ได้</span>
          </label>
        </div>
        <div class="space-y-1.5">
          <span class="block text-xs font-semibold text-slate-700">การเริ่มต้นและการดำเนินโรค</span>
          ${renderEarGrid('grid-cols-1', [
            { value: 'sudden', title: wrapEarWords('เริ่มปวดทันทีทันใด') },
            { value: 'gradual', title: wrapEarWords('ค่อยๆ ปวดมากขึ้น', 'เรื่อยๆ') },
            { value: 'intermittent', title: wrapEarWords('เป็นๆ หายๆ', 'มานานแล้ว') }
          ], { kind: 'radio', name: 'earCourse' })}
        </div>
      </div>
    </div>

    <!-- 1.3 Pain Characteristics & Emoji Pain Scale 0-10 -->
    <div class="pt-4 border-t border-slate-100 space-y-4">
      <div class="space-y-3">
        ${renderEarSysHeader({ icon: 'zap', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '1.3 ลักษณะและสิ่งที่กระตุ้นความปวด', noneId: 'earPainCharNone', noneLabel: 'ไม่มีลักษณะพิเศษเหล่านี้', noneOnchange: "handleEarNoneToggle(this, 'earPainChars')" })}
        ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'throbbing_pulse', title: wrapEarWords('ปวดตุบๆ ตามจังหวะ', 'ชีพจร') },
          { value: 'sharp_stabbing', title: wrapEarWords('ปวดจี๊ด / ปวดแหลม', 'แปลบๆ') },
          { value: 'dull_fullness', title: wrapEarWords('ปวดตื้อๆ แน่น', 'ในรูหู') },
          { value: 'deep_night_pain', title: wrapEarWords('ปวดลึกมาก', 'ตอนกลางคืน /', 'นอนไม่หลับ') },
          { value: 'worse_pinna_tragus', title: wrapEarWords('เจ็บมากขึ้นเมื่อ', 'จับใบหูหรือ', 'กดหน้าหู') },
          { value: 'worse_chewing', title: wrapEarWords('ปวดมากขึ้นเวลา', 'เคี้ยวอาหารหรือ', 'อ้าปาก') },
          { value: 'worse_swallowing', title: wrapEarWords('ปวดมากขึ้นเวลา', 'กลืนน้ำลาย') },
          { value: 'severe_itching', title: wrapEarWords('คันในรูหูมาก') }
        ], { name: 'earPainChars', onchange: "handleEarItemChange(this, 'earPainCharNone')" })}
      </div>

      <!-- Emoji Pain Scale 0-10 -->
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label for="earPainScoreRange" class="text-xs sm:text-sm font-bold text-slate-800">ระดับความเจ็บปวด (Emoji Pain Scale 0–10)</label>
          <div class="flex items-center space-x-2">
            <span id="earPainScoreBadge" class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">⚪ ยังไม่ได้ระบุ (เลื่อนแถบหรือแตะคะแนน)</span>
            <button type="button" onclick="clearEarPainScore()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 transition">ล้างค่า</button>
          </div>
        </div>
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div class="grid grid-cols-11 gap-1" id="earPainButtonsWrap">
            ${EAR_EMOJI_MAP.map((emoji, n) => `<button type="button" data-ear-pain="${n}" onclick="setEarPainScore(${n})" class="py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-400 text-center transition cursor-pointer"><div class="text-sm leading-none">${emoji}</div><div class="text-xs font-bold text-slate-700 mt-1">${n}</div></button>`).join('')}
          </div>
          <input type="range" id="earPainScoreRange" min="0" max="10" step="1" oninput="setEarPainScore(this.value)" onchange="setEarPainScore(this.value)" class="w-full accent-medical-600 cursor-pointer">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-0.5">
            <span>0 = ไม่ปวดเลย</span><span>5 = ปวดปานกลาง</span><span>10 = ปวดมากที่สุด</span>
          </div>
          <label class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="earPainCannotAssess" onchange="handleEarPainCannotAssessChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
            <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800">ไม่สามารถประเมินระดับความปวดได้ (เช่น เด็กเล็ก)</span>
          </label>
        </div>
      </div>
    </div>
  </div>

  <!-- CARD 2 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0"><i data-lucide="activity" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">2. อาการทางหู สัญญาณระบบประสาท และอาการอวัยวะใกล้เคียง</h2>
        <p class="text-xs text-slate-500">เลือกอาการที่พบจริง หรือกดปุ่ม "ไม่มีอาการในหมวดนี้" ที่มุมขวาบน</p>
      </div>
    </div>

    <!-- 2.1 Ear Discharge & External Appearance -->
    <div class="space-y-3">
      ${renderEarSysHeader({ icon: 'droplets', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '2.1 สิ่งคัดหลั่งและลักษณะภายนอกของหู', noneId: 'earAppearanceNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleEarNoneToggle(this, 'earAppearance')" })}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${renderEarOption({ name: 'earAppearance', value: 'purulent_discharge', title: wrapEarWords('มีหนอง / น้ำขุ่น', 'มีกลิ่นไหลจากรูหู'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'ear_bleeding', title: wrapEarWords('มีเลือดไหลออกจาก', 'รูหู'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'clear_otorrhea', title: wrapEarWords('มีน้ำใสไหลออกจาก', 'รูหู'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'pinna_red_swollen', title: wrapEarWords('ใบหูบวมแดงร้อน /', 'กดเจ็บ'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'auricular_hematoma', title: wrapEarWords('ใบหูบวมเป่งคล้าย', 'ก้อนเลือด'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'postauricular_swelling', title: wrapEarWords('หลังใบหูบวมแดง /', 'กดเจ็บ /', 'ใบหูกางยื่น'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        ${renderEarOption({ name: 'earAppearance', value: 'ear_vesicles', title: wrapEarWords('มีตุ่มน้ำใสขึ้นที่', 'ใบหูหรือรอบใบหู'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        <div id="earBruiseItemWrap" class="hidden">
          ${renderEarOption({ id: 'earApp_bruise', name: 'earAppearance', value: 'postauricular_periorbital_bruise', title: wrapEarWords('มีรอยช้ำหลังใบหู', 'หรือรอบดวงตา'), onchange: "handleEarItemChange(this, 'earAppearanceNone')" })}
        </div>
      </div>
    </div>

    <!-- 2.2 Hearing & Balance -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEarSysHeader({ icon: 'volume-2', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', title: '2.2 การได้ยินและการทรงตัว', noneId: 'earHearingNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleEarNoneToggle(this, 'earHearingBalance', syncEarHearingBranch)" })}
      ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'earHear_sudden', value: 'sudden_hearing_loss', title: wrapEarWords('การได้ยินลดลง', 'เฉียบพลัน / หูดับ') },
        { value: 'muffled_blocked', title: wrapEarWords('หูอื้อ / เหมือนมี', 'อะไรอุดในหู') },
        { value: 'tinnitus', title: wrapEarWords('มีเสียงวิ้งๆ /', 'เสียงหึ่งในหู') },
        { value: 'vertigo_ataxia', title: wrapEarWords('เวียนศีรษะบ้านหมุน', '/ เดินเซ') },
        { value: 'nausea_vomiting', title: wrapEarWords('คลื่นไส้ /', 'อาเจียน') }
      ], { name: 'earHearingBalance', onchange: "handleEarItemChange(this, 'earHearingNone'); syncEarHearingBranch()" })}
      <div id="earHearingDurBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">ระยะเวลาที่การได้ยินลดลง</label>
        ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'lte_72h', title: wrapEarWords('เพิ่งลดลงภายใน', '72 ชั่วโมง') },
          { value: 'gt_3d', title: wrapEarWords('ค่อยๆ ลดลงนานกว่า', '3 วัน') },
          { value: 'unsure', title: wrapEarWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'earHearingDur' })}
      </div>
    </div>

    <!-- 2.3 Neurological & Systemic Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEarSysHeader({ icon: 'activity', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '2.3 อาการระบบประสาทและอาการทั่วร่างกาย', noneId: 'earNeuroNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleEarNoneToggle(this, 'earNeuroGeneral')" })}
      ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'fever_chills', title: wrapEarWords('มีไข้ / ตัวร้อน /', 'หนาวสั่น') },
        { value: 'severe_headache', title: wrapEarWords('ปวดศีรษะรุนแรง') },
        { value: 'neck_stiffness', title: wrapEarWords('คอแข็ง /', 'ก้มคอลำบาก') },
        { value: 'altered_mental', title: wrapEarWords('ซึมลง / สับสน') },
        { value: 'facial_palsy', title: wrapEarWords('ปากเบี้ยว /', 'หลับตาไม่สนิท', 'ข้างเดียว') },
        { value: 'focal_weakness_slurred', title: wrapEarWords('แขนขาอ่อนแรง /', 'พูดไม่ชัด') }
      ], { name: 'earNeuroGeneral', onchange: "handleEarItemChange(this, 'earNeuroNone')" })}
    </div>

    <!-- 2.4 Throat, Jaw, Dental & Sinus Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEarSysHeader({ icon: 'stethoscope', iconBg: 'bg-teal-100', iconColor: 'text-teal-700', title: '2.4 อาการบริเวณคอ ฟัน ขากรรไกร และโพรงจมูก', noneId: 'earReferredNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleEarNoneToggle(this, 'earReferred')" })}
      ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'sore_throat_dysphagia', title: wrapEarWords('เจ็บคอมาก /', 'กลืนลำบาก') },
        { value: 'drooling_no_saliva', title: wrapEarWords('กลืนน้ำลายไม่ได้ /', 'น้ำลายไหล') },
        { value: 'trismus_tmj', title: wrapEarWords('อ้าปากไม่ขึ้น /', 'ปวดข้อขากรรไกร') },
        { value: 'voice_change', title: wrapEarWords('เสียงเปลี่ยน /', 'เสียงอู้อี้') },
        { value: 'neck_swelling_mass', title: wrapEarWords('คอบวมหรือคลำพบ', 'ก้อนกดเจ็บที่คอ') },
        { value: 'dental_gum_pain', title: wrapEarWords('ปวดฟัน / เหงือกบวม', '/ ฟันคุด') },
        { value: 'sinus_nasal', title: wrapEarWords('คัดจมูก /', 'น้ำมูกขุ่น /', 'ปวดโหนกแก้ม') }
      ], { name: 'earReferred', onchange: "handleEarItemChange(this, 'earReferredNone')" })}
    </div>
  </div>

  <!-- CARD 3 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">3. การดูแลเบื้องต้น และประวัติโรคหู/ความเสี่ยงสำคัญ</h2>
        <p class="text-xs text-slate-500">ข้อมูลการรักษาเบื้องต้นและโรคประจำตัวช่วยแพทย์ประเมินความเสี่ยงภาวะแทรกซ้อนได้แม่นยำ</p>
      </div>
    </div>

    <!-- 3.1 Prior Self-Care & Medications -->
    <div class="space-y-3">
      ${renderEarSysHeader({ icon: 'pill', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', title: '3.1 การดูแลเบื้องต้นหรือยาที่ใช้มาก่อนมาโรงพยาบาล', noneId: 'earSelfCareNone', noneLabel: 'ยังไม่ได้ใช้ยาหรือลองแก้ไขใดๆ', noneOnchange: "handleEarNoneToggle(this, 'earSelfCare', syncEarSelfCareBranches)" })}
      <p class="text-xs text-slate-500">หากเคยแคะเขี่ยเองหรือหยอดน้ำ/น้ำมัน/แอลกอฮอล์เข้าหู กรุณาระบุตามจริงเพื่อช่วยแพทย์ประเมิน (การกระทำดังกล่าวเป็นสิ่งที่ไม่ควรทำ)</p>
      ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'earCare_painkiller', value: 'painkiller', title: wrapEarWords('รับประทานยาแก้ปวด', '/ ลดไข้') },
        { id: 'earCare_abx', value: 'oral_abx', title: wrapEarWords('รับประทาน', 'ยาปฏิชีวนะ /', 'ยาฆ่าเชื้อ') },
        { id: 'earCare_drops', value: 'ear_drops', title: wrapEarWords('หยอดยาหยอดหู', 'มาก่อน') },
        { value: 'ear_liquid_home', title: wrapEarWords('หยอดน้ำ / น้ำมัน /', 'แอลกอฮอล์เข้าหู'), desc: 'เป็นสิ่งที่ไม่ควรทำหากไม่ทราบสภาพแก้วหู' },
        { value: 'self_pick_tweezer', title: wrapEarWords('พยายามแคะ /', 'ใช้แหนบคีบ /', 'ไม้ปั่นหูเขี่ยเอง'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจทำให้ช่องหูบาดเจ็บหรือดันลึกขึ้น' },
        { id: 'earCare_clinic', value: 'prior_clinic', title: wrapEarWords('เคยตรวจที่คลินิก', 'หรือ รพ. อื่นแล้ว', 'แต่อาการไม่ดีขึ้น') }
      ], { name: 'earSelfCare', onchange: "handleEarItemChange(this, 'earSelfCareNone'); syncEarSelfCareBranches()" })}

      <div id="earPainkillerWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earPainkillerText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาแก้ปวด / ลดไข้ และเวลาที่รับประทาน (ถ้าทราบ)</label>
        <input type="text" id="earPainkillerText" placeholder="เช่น พาราเซตามอล 500 mg เมื่อ 2 ชม. ก่อน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earAbxWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earAbxText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาปฏิชีวนะ / ยาฆ่าเชื้อ (ถ้าทราบ)</label>
        <input type="text" id="earAbxText" placeholder="เช่น Amoxicillin หรือจำชื่อยาไม่ได้..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earDropsWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earDropsText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาหยอดหูที่ใช้ (ถ้าทราบ)</label>
        <input type="text" id="earDropsText" placeholder="เช่น Ofloxacin ear drops หรือยาหยอดซื้อจากร้านยา..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earClinicWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earClinicText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดการรักษาเดิมที่ผ่านมา</label>
        <input type="text" id="earClinicText" placeholder="เช่น รักษาที่คลินิกมา 5 วันแล้วอาการปวดยังไม่ลดลง..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.2 Prior Ear History & Key Risk Factors -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderEarSysHeader({ icon: 'shield', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.2 ประวัติโรคหูเดิมและปัจจัยเสี่ยงสำคัญ', noneId: 'earRiskHxNone', noneLabel: 'ไม่มีประวัติความเสี่ยงเหล่านี้', noneOnchange: "handleEarNoneToggle(this, 'earRiskHx', syncEarRiskHxBranches)" })}
      ${renderEarGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'earRisk_dm', value: 'diabetes', title: wrapEarWords('โรคเบาหวาน') },
        { id: 'earRisk_immuno', value: 'immunocompromised', title: wrapEarWords('ภูมิคุ้มกันต่ำ /', 'ใช้ยากดภูมิ /', 'เคมีบำบัด') },
        { value: 'prior_om_perf', title: wrapEarWords('เคยเป็นหูน้ำหนวก /', 'แก้วหูทะลุมาก่อน') },
        { id: 'earRisk_surg', value: 'prior_ear_surgery', title: wrapEarWords('เคยผ่าตัดหู หรือ', 'ใส่ท่อระบาย', 'ในแก้วหู') },
        { id: 'earRisk_anticoag', value: 'anticoag_antiplatelet', title: wrapEarWords('ใช้ยาต้านการ', 'แข็งตัวของเลือด /', 'ยาต้านเกล็ดเลือด'), desc: 'เช่น Warfarin, Aspirin, Clopidogrel' },
        { value: 'recurrent_otitis', title: wrapEarWords('มีประวัติปวดหู', 'หรือหูอักเสบ', 'เป็นซ้ำบ่อยๆ') },
        { value: 'unsure_meds', title: wrapEarWords('ไม่แน่ใจชื่อโรค', 'หรือยาประจำตัว', 'ที่ใช้') }
      ], { name: 'earRiskHx', onchange: "handleEarItemChange(this, 'earRiskHxNone'); syncEarRiskHxBranches()" })}

      <div id="earDmWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earDmText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดโรคเบาหวาน (ถ้าทราบ)</label>
        <input type="text" id="earDmText" placeholder="เช่น เป็นเบาหวานมานาน 10 ปี คุมน้ำตาลไม่ค่อยดี..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earImmunoWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earImmunoText" class="block text-xs font-semibold text-slate-700">ระบุภาวะภูมิคุ้มกันต่ำ / ยากดภูมิ / เคมีบำบัด (ถ้าทราบ)</label>
        <input type="text" id="earImmunoText" placeholder="เช่น กำลังได้รับยากดภูมิหลังปลูกถ่ายอวัยวะ หรือเคมีบำบัด..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earSurgWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earSurgText" class="block text-xs font-semibold text-slate-700">ระบุประวัติการผ่าตัดหูหรือท่อระบาย (ถ้าทราบ)</label>
        <input type="text" id="earSurgText" placeholder="เช่น เคยผ่าตัดปะแก้วหูข้างซ้ายเมื่อ 2 ปีก่อน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="earAnticoagWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="earAnticoagText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด (ถ้าทราบ)</label>
        <input type="text" id="earAnticoagText" placeholder="เช่น Warfarin 3 mg, Aspirin 81 mg, Clopidogrel..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.3 Additional Notes -->
    <div class="pt-4 border-t border-slate-100 space-y-1.5">
      <label for="earOtherSymptomsFree" class="block text-xs sm:text-sm font-bold text-slate-800">3.3 ข้อมูลเพิ่มเติมสำหรับแพทย์ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
      <textarea id="earOtherSymptomsFree" rows="2" placeholder="พิมพ์อาการหรือรายละเอียดอื่นๆ ที่ต้องการแจ้งแพทย์เพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"></textarea>
    </div>
  </div>
</div>`;

function getEarCheckedValues(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value).filter(Boolean);
}

function getEarRadioValue(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function setEarCheckboxValues(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const set = new Set(Array.isArray(vals) ? vals : []);
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = set.has(el.value); });
}

function setEarRadioValue(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = Boolean(val && el.value === val); });
}

function clearEarDomBlock(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(cb => { cb.checked = false; });
  el.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(ti => { ti.value = ''; });
}

function setEarBlockVisible(id, show, clearOnHide = true) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  if (show) el.classList.remove('hidden');
  else {
    el.classList.add('hidden');
    if (clearOnHide) clearEarDomBlock(el);
  }
}

function syncEarFbBranches() {
  const fb = new Set(getEarCheckedValues('earFbTypes'));
  setEarBlockVisible('earFbOtherWrap', fb.has('other'));
}

function syncEarTraumaBranches() {
  const tr = new Set(getEarCheckedValues('earTraumaMechs'));
  setEarBlockVisible('earTraumaTetanusWrap', tr.has('laceration_bite') || tr.has('head_trauma'));
}

function syncEarUnsureBranches() {
  const un = new Set(getEarCheckedValues('earUnsureFactors'));
  setEarBlockVisible('earUnsureOtherWrap', un.has('other'));
}

function handleEarFbTimeUnknownChange() {
  const unk = Boolean(document.getElementById('earFbTimeUnknown')?.checked);
  const wrap = document.getElementById('earFbDateTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const dt = document.getElementById('earFbDate');
    const tm = document.getElementById('earFbTime');
    if (dt) dt.value = '';
    if (tm) tm.value = '';
  }
}

function handleEarTraumaTimeUnknownChange() {
  const unk = Boolean(document.getElementById('earTraumaTimeUnknown')?.checked);
  const wrap = document.getElementById('earTraumaDateTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const dt = document.getElementById('earTraumaDate');
    const tm = document.getElementById('earTraumaTime');
    if (dt) dt.value = '';
    if (tm) tm.value = '';
  }
}

function handleEarDurationUnknownChange() {
  const unk = Boolean(document.getElementById('earDurationUnknown')?.checked);
  const wrap = document.getElementById('earDurationInputsWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) {
    const valEl = document.getElementById('earDurationVal');
    if (valEl) valEl.value = '';
  }
}

function handleEarCauseTrackChange() {
  const track = getEarRadioValue('earCauseTrack');
  setEarBlockVisible('earCauseBranchA', track === 'spontaneous');
  setEarBlockVisible('earCauseBranchB', track === 'foreign_body');
  setEarBlockVisible('earCauseBranchC', track === 'trauma_pressure');
  setEarBlockVisible('earCauseBranchD', track === 'unsure');
  if (track !== 'foreign_body') {
    const fbWrap = document.getElementById('earFbDateTimeWrap');
    if (fbWrap) fbWrap.classList.remove('hidden');
  }
  if (track !== 'trauma_pressure') {
    const trWrap = document.getElementById('earTraumaDateTimeWrap');
    if (trWrap) trWrap.classList.remove('hidden');
  }
  syncEarFbBranches();
  syncEarTraumaBranches();
  syncEarUnsureBranches();
  handleEarFbTimeUnknownChange();
  handleEarTraumaTimeUnknownChange();
  setEarBlockVisible('earBruiseItemWrap', track === 'trauma_pressure' || track === 'unsure');
}

function syncEarHearingBranch() {
  const hb = new Set(getEarCheckedValues('earHearingBalance'));
  setEarBlockVisible('earHearingDurBranch', hb.has('sudden_hearing_loss'));
}

function syncEarSelfCareBranches() {
  const care = new Set(getEarCheckedValues('earSelfCare'));
  setEarBlockVisible('earPainkillerWrap', care.has('painkiller'));
  setEarBlockVisible('earAbxWrap', care.has('oral_abx'));
  setEarBlockVisible('earDropsWrap', care.has('ear_drops'));
  setEarBlockVisible('earClinicWrap', care.has('prior_clinic'));
}

function syncEarRiskHxBranches() {
  const hx = new Set(getEarCheckedValues('earRiskHx'));
  setEarBlockVisible('earDmWrap', hx.has('diabetes'));
  setEarBlockVisible('earImmunoWrap', hx.has('immunocompromised'));
  setEarBlockVisible('earSurgWrap', hx.has('prior_ear_surgery'));
  setEarBlockVisible('earAnticoagWrap', hx.has('anticoag_antiplatelet'));
}

function setEarPainScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10) return;
  earPainScoreTouched = true;
  const cannotEl = document.getElementById('earPainCannotAssess');
  if (cannotEl) cannotEl.checked = false;
  const rangeEl = document.getElementById('earPainScoreRange');
  if (rangeEl) rangeEl.value = String(num);
  const badge = document.getElementById('earPainScoreBadge');
  if (badge) {
    badge.textContent = `ระดับความเจ็บปวด: ${num}/10`;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-100 text-xs font-bold text-sky-800';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-ear-pain]').forEach(btn => {
      const active = Number(btn.getAttribute('data-ear-pain')) === num;
      btn.classList.toggle('border-medical-500', active);
      btn.classList.toggle('bg-sky-50', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-medical-300', active);
    });
  }
}

function clearEarPainScoreVisuals(msg = '⚪ ยังไม่ได้ระบุ (เลื่อนแถบหรือแตะคะแนน)') {
  earPainScoreTouched = false;
  const rangeEl = document.getElementById('earPainScoreRange');
  if (rangeEl) rangeEl.value = '0';
  const badge = document.getElementById('earPainScoreBadge');
  if (badge) {
    badge.textContent = msg;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-ear-pain]').forEach(btn => {
      btn.classList.remove('border-medical-500', 'bg-sky-50', 'ring-2', 'ring-medical-300');
    });
  }
}

function clearEarPainScore() {
  const cannotEl = document.getElementById('earPainCannotAssess');
  if (cannotEl) cannotEl.checked = false;
  clearEarPainScoreVisuals();
}

function handleEarPainCannotAssessChange() {
  const cannot = Boolean(document.getElementById('earPainCannotAssess')?.checked);
  if (cannot) {
    clearEarPainScoreVisuals('ไม่สามารถประเมินระดับความปวดได้');
  } else if (!earPainScoreTouched) {
    clearEarPainScoreVisuals();
  }
}

function getEarTouchedPainScore() {
  if (!earPainScoreTouched || typeof document === 'undefined') return null;
  if (document.getElementById('earPainCannotAssess')?.checked) return null;
  const active = document.querySelector('[data-ear-pain].border-medical-500');
  if (active) return Number(active.getAttribute('data-ear-pain'));
  const rangeEl = document.getElementById('earPainScoreRange');
  return rangeEl ? Number(rangeEl.value) : null;
}

function handleEarNoneToggle(noneCb, groupName, afterFn) {
  if (noneCb && noneCb.checked && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(cb => { cb.checked = false; });
  }
  if (typeof afterFn === 'function') afterFn();
}

function handleEarItemChange(itemCb, noneId) {
  if (itemCb && itemCb.checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function painScoreEarOrNull(val) {
  return (val !== null && val !== undefined && val !== '') ? Number(val) : null;
}

function resetEarForm() {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('earPainQuestionnaireSection');
  if (sec) clearEarDomBlock(sec);
  const unitEl = document.getElementById('earDurationUnit');
  if (unitEl) unitEl.value = 'hours';
  const durWrap = document.getElementById('earDurationInputsWrap');
  if (durWrap) durWrap.classList.remove('hidden');
  clearEarPainScore();
  handleEarCauseTrackChange();
  syncEarHearingBranch();
  syncEarSelfCareBranches();
  syncEarRiskHxBranches();
}

function collectEarClinicalData() {
  const getVal = id => (document.getElementById(id)?.value || '').trim();
  const causeTrack = getEarRadioValue('earCauseTrack');
  const spontaneousTriggers = causeTrack === 'spontaneous' ? getEarCheckedValues('earSpontaneousTriggers') : [];
  const fbTypes = causeTrack === 'foreign_body' ? getEarCheckedValues('earFbTypes') : [];
  const fbOtherText = (causeTrack === 'foreign_body' && fbTypes.includes('other')) ? getVal('earFbOtherText') : '';
  const fbTimeUnknown = causeTrack === 'foreign_body' ? Boolean(document.getElementById('earFbTimeUnknown')?.checked) : false;
  const fbDate = (causeTrack === 'foreign_body' && !fbTimeUnknown) ? getVal('earFbDate') : '';
  const fbTime = (causeTrack === 'foreign_body' && !fbTimeUnknown) ? getVal('earFbTime') : '';

  const traumaMechs = causeTrack === 'trauma_pressure' ? getEarCheckedValues('earTraumaMechs') : [];
  const traumaTimeUnknown = causeTrack === 'trauma_pressure' ? Boolean(document.getElementById('earTraumaTimeUnknown')?.checked) : false;
  const traumaDate = (causeTrack === 'trauma_pressure' && !traumaTimeUnknown) ? getVal('earTraumaDate') : '';
  const traumaTime = (causeTrack === 'trauma_pressure' && !traumaTimeUnknown) ? getVal('earTraumaTime') : '';
  const traumaTetanus = (causeTrack === 'trauma_pressure' && (traumaMechs.includes('laceration_bite') || traumaMechs.includes('head_trauma')))
    ? getEarRadioValue('earTetanus')
    : '';

  const unsureFactors = causeTrack === 'unsure' ? getEarCheckedValues('earUnsureFactors') : [];
  const unsureOtherText = (causeTrack === 'unsure' && unsureFactors.includes('other')) ? getVal('earUnsureOtherText') : '';

  const earSide = getEarRadioValue('earSide');
  const durationUnknown = Boolean(document.getElementById('earDurationUnknown')?.checked);
  const durationVal = durationUnknown ? '' : getVal('earDurationVal');
  const durationUnit = durationUnknown ? '' : (document.getElementById('earDurationUnit')?.value || 'hours');
  const earCourse = getEarRadioValue('earCourse');

  const painCharNone = Boolean(document.getElementById('earPainCharNone')?.checked);
  const painChars = getEarCheckedValues('earPainChars');
  const painCannotAssess = Boolean(document.getElementById('earPainCannotAssess')?.checked);
  const painScore = getEarTouchedPainScore();

  const appearanceNone = Boolean(document.getElementById('earAppearanceNone')?.checked);
  const rawAppearance = getEarCheckedValues('earAppearance');
  const appearance = (causeTrack === 'trauma_pressure' || causeTrack === 'unsure')
    ? rawAppearance
    : rawAppearance.filter(v => v !== 'postauricular_periorbital_bruise');

  const hearingNone = Boolean(document.getElementById('earHearingNone')?.checked);
  const hearingBalance = getEarCheckedValues('earHearingBalance');
  const hearingDur = hearingBalance.includes('sudden_hearing_loss') ? getEarRadioValue('earHearingDur') : '';

  const neuroNone = Boolean(document.getElementById('earNeuroNone')?.checked);
  const neuroGeneral = getEarCheckedValues('earNeuroGeneral');

  const referredNone = Boolean(document.getElementById('earReferredNone')?.checked);
  const referred = getEarCheckedValues('earReferred');

  const selfCareNone = Boolean(document.getElementById('earSelfCareNone')?.checked);
  const selfCare = getEarCheckedValues('earSelfCare');
  const painkillerText = selfCare.includes('painkiller') ? getVal('earPainkillerText') : '';
  const abxText = selfCare.includes('oral_abx') ? getVal('earAbxText') : '';
  const dropsText = selfCare.includes('ear_drops') ? getVal('earDropsText') : '';
  const clinicText = selfCare.includes('prior_clinic') ? getVal('earClinicText') : '';

  const riskHxNone = Boolean(document.getElementById('earRiskHxNone')?.checked);
  const riskHx = getEarCheckedValues('earRiskHx');
  const dmText = riskHx.includes('diabetes') ? getVal('earDmText') : '';
  const immunoText = riskHx.includes('immunocompromised') ? getVal('earImmunoText') : '';
  const surgText = riskHx.includes('prior_ear_surgery') ? getVal('earSurgText') : '';
  const anticoagText = riskHx.includes('anticoag_antiplatelet') ? getVal('earAnticoagText') : '';

  const otherSymptomsFree = getVal('earOtherSymptomsFree');

  return {
    causeTrack, spontaneousTriggers,
    fbTypes, fbOtherText, fbTimeUnknown, fbDate, fbTime,
    traumaMechs, traumaTimeUnknown, traumaDate, traumaTime, traumaTetanus,
    unsureFactors, unsureOtherText,
    earSide, durationUnknown, durationVal, durationUnit, earCourse,
    painCharNone, painChars, painCannotAssess, painScore,
    appearanceNone, appearance,
    hearingNone, hearingBalance, hearingDur,
    neuroNone, neuroGeneral,
    referredNone, referred,
    selfCareNone, selfCare, painkillerText, abxText, dropsText, clinicText,
    riskHxNone, riskHx, dmText, immunoText, surgText, anticoagText,
    otherSymptomsFree
  };
}

function hydrateEarFormFields(p) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

  setEarRadioValue('earCauseTrack', p.causeTrack || '');
  handleEarCauseTrackChange();

  if (p.causeTrack === 'spontaneous') {
    setEarCheckboxValues('earSpontaneousTriggers', p.spontaneousTriggers);
  } else if (p.causeTrack === 'foreign_body') {
    setEarCheckboxValues('earFbTypes', p.fbTypes);
    syncEarFbBranches();
    setVal('earFbOtherText', p.fbOtherText);
    setChk('earFbTimeUnknown', p.fbTimeUnknown);
    handleEarFbTimeUnknownChange();
    if (!p.fbTimeUnknown) {
      setVal('earFbDate', p.fbDate);
      setVal('earFbTime', p.fbTime);
    }
  } else if (p.causeTrack === 'trauma_pressure') {
    setEarCheckboxValues('earTraumaMechs', p.traumaMechs);
    syncEarTraumaBranches();
    setChk('earTraumaTimeUnknown', p.traumaTimeUnknown);
    handleEarTraumaTimeUnknownChange();
    if (!p.traumaTimeUnknown) {
      setVal('earTraumaDate', p.traumaDate);
      setVal('earTraumaTime', p.traumaTime);
    }
    setEarRadioValue('earTetanus', p.traumaTetanus || '');
  } else if (p.causeTrack === 'unsure') {
    setEarCheckboxValues('earUnsureFactors', p.unsureFactors);
    syncEarUnsureBranches();
    setVal('earUnsureOtherText', p.unsureOtherText);
  }

  setEarRadioValue('earSide', p.earSide || '');
  setChk('earDurationUnknown', p.durationUnknown);
  handleEarDurationUnknownChange();
  if (!p.durationUnknown) {
    const durEl = document.getElementById('earDurationVal');
    if (durEl) durEl.value = (p.durationVal !== undefined && p.durationVal !== null && p.durationVal !== '') ? String(p.durationVal) : '';
    const unitEl = document.getElementById('earDurationUnit');
    if (unitEl) unitEl.value = p.durationUnit || 'hours';
  }
  setEarRadioValue('earCourse', p.earCourse || '');

  setChk('earPainCharNone', p.painCharNone);
  setEarCheckboxValues('earPainChars', p.painChars);
  if (p.painCannotAssess) {
    setChk('earPainCannotAssess', true);
    handleEarPainCannotAssessChange();
  } else if (p.painScore !== undefined && p.painScore !== null && p.painScore !== '') {
    setEarPainScore(p.painScore);
  } else {
    clearEarPainScore();
  }

  setChk('earAppearanceNone', p.appearanceNone);
  setEarCheckboxValues('earAppearance', p.appearance);

  setChk('earHearingNone', p.hearingNone);
  setEarCheckboxValues('earHearingBalance', p.hearingBalance);
  syncEarHearingBranch();
  setEarRadioValue('earHearingDur', p.hearingDur || '');

  setChk('earNeuroNone', p.neuroNone);
  setEarCheckboxValues('earNeuroGeneral', p.neuroGeneral);

  setChk('earReferredNone', p.referredNone);
  setEarCheckboxValues('earReferred', p.referred);

  setChk('earSelfCareNone', p.selfCareNone);
  setEarCheckboxValues('earSelfCare', p.selfCare);
  syncEarSelfCareBranches();
  setVal('earPainkillerText', p.painkillerText);
  setVal('earAbxText', p.abxText);
  setVal('earDropsText', p.dropsText);
  setVal('earClinicText', p.clinicText);

  setChk('earRiskHxNone', p.riskHxNone);
  setEarCheckboxValues('earRiskHx', p.riskHx);
  syncEarRiskHxBranches();
  setVal('earDmText', p.dmText);
  setVal('earImmunoText', p.immunoText);
  setVal('earSurgText', p.surgText);
  setVal('earAnticoagText', p.anticoagText);

  setVal('earOtherSymptomsFree', p.otherSymptomsFree);
}

function evaluateEarRedFlags(p) {
  const rfs = [];
  const pain = new Set(p.painChars || []);
  const app = new Set(p.appearance || []);
  const hear = new Set(p.hearingBalance || []);
  const neuro = new Set(p.neuroGeneral || []);
  const ref = new Set(p.referred || []);
  const care = new Set(p.selfCare || []);
  const risk = new Set(p.riskHx || []);
  const fb = new Set(p.fbTypes || []);
  const trauma = new Set(p.traumaMechs || []);
  const unsure = new Set(p.unsureFactors || []);
  const ageNum = (p.age !== '' && p.age !== null && p.age !== undefined && Number.isFinite(Number(p.age))) ? Number(p.age) : null;

  // 1. Acute Mastoiditis / Intracranial Complication
  const mastoidSwelling = app.has('postauricular_swelling');
  const neuroWithFever = neuro.has('fever_chills') && ['severe_headache', 'neck_stiffness', 'altered_mental', 'focal_weakness_slurred'].some(k => neuro.has(k));
  if (mastoidSwelling || neuroWithFever) {
    const bits = [];
    if (mastoidSwelling) bits.push(EAR_LABELS.appearance.postauricular_swelling);
    if (neuroWithFever) {
      ['fever_chills', 'severe_headache', 'neck_stiffness', 'altered_mental', 'focal_weakness_slurred']
        .filter(k => neuro.has(k)).forEach(k => bits.push(EAR_LABELS.neuroGeneral[k]));
    }
    rfs.push({
      key: 'rf_ear_mastoiditis_intracranial',
      textTh: `สงสัยกระดูกโพรงหลังหูอักเสบเฉียบพลันหรือภาวะแทรกซ้อนในกะโหลกศีรษะ (Acute Mastoiditis / Intracranial Watch): ${bits.join(', ')}`,
      risk: neuroWithFever ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: neuroWithFever ? 1 : 2
    });
  }

  // 2. Malignant / Necrotizing Otitis Externa (MOE)
  const moeHost = risk.has('diabetes') || risk.has('immunocompromised') || (ageNum !== null && ageNum >= 65);
  const moeSeverity = pain.has('deep_night_pain') || app.has('purulent_discharge') || care.has('prior_clinic') || neuro.has('facial_palsy');
  if (moeHost && moeSeverity) {
    const hostBits = [];
    if (risk.has('diabetes')) hostBits.push('โรคเบาหวาน');
    if (risk.has('immunocompromised')) hostBits.push('ภูมิคุ้มกันต่ำ');
    if (ageNum !== null && ageNum >= 65) hostBits.push(`อายุ ${ageNum} ปี`);
    const sevBits = [];
    if (pain.has('deep_night_pain')) sevBits.push(EAR_LABELS.painChars.deep_night_pain);
    if (app.has('purulent_discharge')) sevBits.push(EAR_LABELS.appearance.purulent_discharge);
    if (care.has('prior_clinic')) sevBits.push('รักษามาก่อนอาการไม่ดีขึ้น');
    if (neuro.has('facial_palsy')) sevBits.push(EAR_LABELS.neuroGeneral.facial_palsy);
    rfs.push({
      key: 'rf_ear_malignant_oe',
      textTh: `สงสัยหูชั้นนอกอักเสบชนิดลุกลามรุนแรง (Malignant Otitis Externa Watch): กลุ่มเสี่ยง (${hostBits.join(', ')}) ร่วมกับ ${sevBits.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 3. CN VII Palsy / Ramsay Hunt Syndrome / Acute Labyrinthitis
  const labyVertigo = hear.has('vertigo_ataxia') && (hear.has('nausea_vomiting') || hear.has('sudden_hearing_loss'));
  if (neuro.has('facial_palsy') || app.has('ear_vesicles') || labyVertigo) {
    const bits = [];
    if (neuro.has('facial_palsy')) bits.push(EAR_LABELS.neuroGeneral.facial_palsy);
    if (app.has('ear_vesicles')) bits.push(EAR_LABELS.appearance.ear_vesicles);
    if (labyVertigo) bits.push('เวียนศีรษะบ้านหมุนรุนแรงร่วมกับอาเจียนหรือหูดับ');
    rfs.push({
      key: 'rf_ear_cn7_ramsay_labyrinthitis',
      textTh: `สงสัยเส้นประสาทใบหน้าอักเสบ / งูสวัดเข้าหู / หูชั้นในอักเสบรุนแรง (CN VII Palsy / Ramsay Hunt / Labyrinthitis): ${bits.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 4. Basilar Skull Fracture / Auricular Hematoma
  const traumaTrigger = trauma.has('head_trauma') || trauma.has('slap_blunt') || trauma.has('qtip_deep_poke') || unsure.has('suspect_trauma');
  const skullFxSign = ['ear_bleeding', 'clear_otorrhea', 'postauricular_periorbital_bruise'].filter(k => app.has(k));
  const hasSkullFx = traumaTrigger && skullFxSign.length > 0;
  const hasHematoma = app.has('auricular_hematoma');
  if (hasSkullFx || hasHematoma) {
    const bits = [];
    if (hasSkullFx) bits.push(`หลังบาดเจ็บศีรษะ/หูร่วมกับ ${skullFxSign.map(k => EAR_LABELS.appearance[k]).join(', ')}`);
    if (hasHematoma) bits.push(EAR_LABELS.appearance.auricular_hematoma);
    rfs.push({
      key: 'rf_ear_skull_fx_hematoma',
      textTh: `สงสัยกระดูกฐานกะโหลกแตกหรือก้อนเลือดในใบหู (Basilar Skull Fx / Auricular Hematoma Watch): ${bits.join('; ')}`,
      risk: hasSkullFx ? 'Critical Emergency (ESI 1-2)' : 'High Risk (ESI 2)',
      triageLevel: hasSkullFx ? 1 : 2
    });
  }

  // 5. High-Risk Ear Foreign Body (Button Battery / Live Insect)
  if (fb.has('button_battery') || fb.has('live_insect')) {
    const isBattery = fb.has('button_battery');
    const bits = [];
    if (isBattery) bits.push('ถ่านกระดุมในรูหู (Button Battery — เสี่ยงเคมีไหม้ทะลุ)');
    if (fb.has('live_insect')) bits.push('แมลงมีชีวิตในรูหู');
    rfs.push({
      key: 'rf_ear_high_risk_fb',
      textTh: `สิ่งแปลกปลอมในรูหูความเสี่ยงสูง (High-Risk Ear FB): ${bits.join(', ')}`,
      risk: isBattery ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: isBattery ? 1 : 2
    });
  }

  // 6. Deep Neck Infection / Peritonsillar Abscess / Airway Threat
  const airwaySign = ref.has('drooling_no_saliva') || ref.has('voice_change');
  const deepNeckSign = ref.has('sore_throat_dysphagia') && (ref.has('trismus_tmj') || ref.has('neck_swelling_mass') || neuro.has('fever_chills'));
  if (airwaySign || deepNeckSign) {
    const bits = [];
    if (ref.has('drooling_no_saliva')) bits.push(EAR_LABELS.referred.drooling_no_saliva);
    if (ref.has('voice_change')) bits.push(EAR_LABELS.referred.voice_change);
    if (deepNeckSign) bits.push('เจ็บคอมาก/กลืนลำบากร่วมกับอ้าปากไม่ขึ้น/คอบวม/มีไข้');
    rfs.push({
      key: 'rf_ear_deep_neck_airway',
      textTh: `สงสัยการติดเชื้อลำคอลึกหรือทางเดินหายใจอุดกั้นที่ปวดร้าวมาที่หู (Deep Neck Infection / Airway Watch): ${bits.join(', ')}`,
      risk: airwaySign ? 'Critical Emergency (ESI 1)' : 'High Risk (ESI 2)',
      triageLevel: airwaySign ? 1 : 2
    });
  }

  // 7. Sudden Sensorineural Hearing Loss / Auricular Perichondritis
  const suddenSnhl = hear.has('sudden_hearing_loss') && p.hearingDur !== 'gt_3d';
  const perichondritis = app.has('pinna_red_swollen') && (neuro.has('fever_chills') || trauma.has('laceration_bite'));
  if (suddenSnhl || perichondritis) {
    const bits = [];
    if (suddenSnhl) {
      const durNote = p.hearingDur ? ` (${EAR_LABELS.hearingDur[p.hearingDur] || p.hearingDur})` : '';
      bits.push(`การได้ยินลดลงเฉียบพลัน${durNote}`);
    }
    if (perichondritis) bits.push('ใบหูบวมแดงร้อน/กดเจ็บร่วมกับไข้หรือแผลฉีกขาด (เสี่ยงกระดูกอ่อนใบหูอักเสบ)');
    rfs.push({
      key: 'rf_ear_ssnhl_perichondritis',
      textTh: `สงสัยประสาทหูเสื่อมเฉียบพลันหรือเยื่อหุ้มกระดูกอ่อนใบหูอักเสบ (Sudden SNHL / Perichondritis): ${bits.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  return rfs;
}

function buildEarCauseSummary(p) {
  if (!p.causeTrack) return 'ไม่ได้ระบุ';
  const base = EAR_LABELS.causeTrack[p.causeTrack] || p.causeTrack;
  const parts = [base];
  if (p.causeTrack === 'spontaneous' && Array.isArray(p.spontaneousTriggers) && p.spontaneousTriggers.length) {
    parts.push(`ปัจจัยกระตุ้น: ${p.spontaneousTriggers.map(k => EAR_LABELS.spontaneousTriggers[k] || k).join(', ')}`);
  } else if (p.causeTrack === 'foreign_body') {
    if (Array.isArray(p.fbTypes) && p.fbTypes.length) {
      const fbLbls = p.fbTypes.map(k => (k === 'other' && p.fbOtherText) ? `อื่นๆ (${p.fbOtherText})` : (EAR_LABELS.fbTypes[k] || k));
      parts.push(`ชนิด: ${fbLbls.join(', ')}`);
    }
    if (p.fbTimeUnknown) parts.push('เวลาเข้าหู: จำไม่ได้');
    else if (p.fbDate || p.fbTime) parts.push(`เวลาเข้าหู: ${[p.fbDate, p.fbTime ? `${p.fbTime} น.` : ''].filter(Boolean).join(' ')}`);
  } else if (p.causeTrack === 'trauma_pressure') {
    if (Array.isArray(p.traumaMechs) && p.traumaMechs.length) {
      parts.push(`กลไก: ${p.traumaMechs.map(k => EAR_LABELS.traumaMechs[k] || k).join(', ')}`);
    }
    if (p.traumaTimeUnknown) parts.push('เวลาเกิดเหตุ: จำไม่ได้');
    else if (p.traumaDate || p.traumaTime) parts.push(`เวลาเกิดเหตุ: ${[p.traumaDate, p.traumaTime ? `${p.traumaTime} น.` : ''].filter(Boolean).join(' ')}`);
    if (p.traumaTetanus) parts.push(`วัคซีนบาดทะยัก: ${EAR_LABELS.tetanus[p.traumaTetanus] || p.traumaTetanus}`);
  } else if (p.causeTrack === 'unsure') {
    if (Array.isArray(p.unsureFactors) && p.unsureFactors.length) {
      const unLbls = p.unsureFactors.map(k => (k === 'other' && p.unsureOtherText) ? `อื่นๆ (${p.unsureOtherText})` : (EAR_LABELS.unsureFactors[k] || k));
      parts.push(`ปัจจัยที่อาจเกี่ยวข้อง: ${unLbls.join(', ')}`);
    }
  }
  return parts.join(' — ');
}

function buildEarClinicalReport(p) {
  const durTh = p.durationUnknown
    ? 'ไม่ทราบเวลาที่แน่นอน / จำไม่ได้'
    : (p.durationVal ? `${p.durationVal} ${EAR_LABELS.durationUnit[p.durationUnit] || 'ชั่วโมง'}` : 'ไม่ได้ระบุ');
  const causeTh = buildEarCauseSummary(p);
  const sideTh = EAR_LABELS.side[p.earSide] || 'ไม่ได้ระบุ';
  const courseTh = EAR_LABELS.course[p.earCourse] || 'ไม่ได้ระบุ';
  const painNum = painScoreEarOrNull(p.painScore);
  const painTh = p.painCannotAssess ? 'ไม่สามารถประเมินได้' : (painNum !== null ? `${painNum}/10` : 'ไม่ได้ระบุ');
  const painCharTh = p.painCharNone
    ? 'ไม่มีลักษณะพิเศษเพิ่มเติม'
    : ((Array.isArray(p.painChars) && p.painChars.length) ? p.painChars.map(k => EAR_LABELS.painChars[k] || k).join(', ') : 'ไม่ได้ระบุ');

  const positives = [];
  const negatives = [];

  if (p.appearanceNone) negatives.push('ไม่มีหนอง เลือด น้ำใสไหลจากรูหู ใบหู/หลังใบหูบวมแดง หรือตุ่มน้ำใส');
  else (p.appearance || []).forEach(k => positives.push(EAR_LABELS.appearance[k] || k));

  if (p.hearingNone) negatives.push('การได้ยินและการทรงตัวปกติ ไม่มีหูอื้อ เสียงในหู หรือเวียนศีรษะบ้านหมุน');
  else (p.hearingBalance || []).forEach(k => {
    let lbl = EAR_LABELS.hearingBalance[k] || k;
    if (k === 'sudden_hearing_loss' && p.hearingDur) lbl += ` (${EAR_LABELS.hearingDur[p.hearingDur] || p.hearingDur})`;
    positives.push(lbl);
  });

  if (p.neuroNone) negatives.push('ไม่มีไข้ ปวดศีรษะรุนแรง คอแข็ง ซึม ปากเบี้ยว หรือแขนขาอ่อนแรง');
  else (p.neuroGeneral || []).forEach(k => positives.push(EAR_LABELS.neuroGeneral[k] || k));

  if (p.referredNone) negatives.push('ไม่มีเจ็บคอร้าวหู กลืนลำบาก อ้าปากไม่ขึ้น คอบวม ปวดฟัน หรือคัดจมูก');
  else (p.referred || []).forEach(k => positives.push(EAR_LABELS.referred[k] || k));

  if (p.selfCareNone) negatives.push('ยังไม่ได้ใช้ยา แก้ปวด ยาหยอดหู หรือแคะเขี่ยรักษามาก่อน');
  else (p.selfCare || []).forEach(k => {
    let lbl = EAR_LABELS.selfCare[k] || k;
    if (k === 'painkiller' && p.painkillerText) lbl += ` (${p.painkillerText})`;
    if (k === 'oral_abx' && p.abxText) lbl += ` (${p.abxText})`;
    if (k === 'ear_drops' && p.dropsText) lbl += ` (${p.dropsText})`;
    if (k === 'prior_clinic' && p.clinicText) lbl += ` (${p.clinicText})`;
    positives.push(`การดูแลก่อนมา รพ.: ${lbl}`);
  });

  if (p.riskHxNone) negatives.push('ปฏิเสธประวัติเบาหวาน ภูมิคุ้มกันต่ำ หูน้ำหนวก ผ่าตัดหู หรือยาละลายลิ่มเลือด');
  else (p.riskHx || []).forEach(k => {
    let lbl = EAR_LABELS.riskHx[k] || k;
    if (k === 'diabetes' && p.dmText) lbl += ` (${p.dmText})`;
    if (k === 'immunocompromised' && p.immunoText) lbl += ` (${p.immunoText})`;
    if (k === 'prior_ear_surgery' && p.surgText) lbl += ` (${p.surgText})`;
    if (k === 'anticoag_antiplatelet' && p.anticoagText) lbl += ` (${p.anticoagText})`;
    positives.push(lbl);
  });

  const posOut = positives.length ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  const negOut = negatives.length ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const rfs = evaluateEarRedFlags(p);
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
    `ปวดหู (${ageDisplay}) — ${sideTh} เป็นมานาน ${durTh}`,
    ``,
    `[History of Present Illness (HPI)]`,
    `• เหตุการณ์นำ / สาเหตุที่สงสัย: ${causeTh}`,
    `• การดำเนินโรค: ${courseTh} | ระดับความเจ็บปวด: ${painTh}`,
    `• ลักษณะและสิ่งที่กระตุ้นความปวด: ${painCharTh}`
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
    `ผู้ป่วย ${p.name || 'ไม่ระบุชื่อ'} (${ageDisplay}) มาด้วยอาการปวดหู (${sideTh}) เป็นมานาน ${durTh}`,
    `เหตุการณ์นำ: ${causeTh}`,
    `การดำเนินโรค: ${courseTh} ความเจ็บปวด ${painTh} ลักษณะความปวด: ${painCharTh}`
  ];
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
        chief_complaint: 'ear_pain',
        triage_urgency_flag: rfs.length > 0,
        calculated_triage_level: calcEsi,
        red_flags_count: rfs.length
      },
      ear_pain_profile: {
        cause_track: p.causeTrack || 'unspecified',
        side: p.earSide || 'unspecified',
        duration: durTh,
        course: p.earCourse || 'unspecified',
        pain_score: p.painCannotAssess ? 'cannot_assess' : painNum,
        pain_characteristics: p.painChars || [],
        foreign_body_types: p.fbTypes || [],
        trauma_mechanisms: p.traumaMechs || []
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
  id: 'ear_pain',
  recordCc: 'ear_pain',
  sectionDomId: 'earPainQuestionnaireSection',
  titleTh: 'ปวดหู',
  titleEn: 'Ear pain / Otalgia',
  icon: 'ear',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  timeFields: ['earFbTime', 'earTraumaTime'],
  doctorCcBadgeHtml: '<i data-lucide="ear" class="w-3.5 h-3.5 mr-1 text-medical-600"></i> CC: ปวดหู',
  formHtml: EAR_FORM_HTML,
  algorithm: {
    id: 'ear_pain',
    schemaCode: 'ear_pain',
    titleTh: 'ปวดหู',
    titleEn: 'Ear pain / Otalgia',
    triageLevelRules: [
      { level: 1, criteria: 'Button battery in ear canal, intracranial complication (fever with neck stiffness / severe headache / altered mental status / focal deficit), basilar skull fracture signs after trauma, or deep neck infection with airway signs (drooling / voice change)' },
      { level: 2, criteria: 'Acute mastoiditis, malignant otitis externa (diabetes/immunosuppressed/elderly >=65 with deep night pain, purulent discharge, treatment failure, or facial palsy), Ramsay Hunt / CN VII palsy / acute labyrinthitis, auricular hematoma, live insect in ear, sudden SNHL <=72h, or auricular perichondritis' },
      { level: 4, criteria: 'Uncomplicated otitis externa / otalgia after swimming with normal hearing/neurological status and zero red flags' }
    ]
  },
  branchIds: [
    'earCauseBranchA', 'earCauseBranchB', 'earCauseBranchC', 'earCauseBranchD',
    'earFbOtherWrap', 'earTraumaTetanusWrap', 'earUnsureOtherWrap', 'earBruiseItemWrap',
    'earHearingDurBranch', 'earPainkillerWrap', 'earAbxWrap', 'earDropsWrap',
    'earClinicWrap', 'earDmWrap', 'earImmunoWrap', 'earSurgWrap', 'earAnticoagWrap'
  ],
  onSelectForm() {
    handleEarCauseTrackChange();
    syncEarHearingBranch();
    syncEarSelfCareBranches();
    syncEarRiskHxBranches();
  },
  onActivate() {
    handleEarCauseTrackChange();
    syncEarHearingBranch();
    syncEarSelfCareBranches();
    syncEarRiskHxBranches();
  },
  resetForm() { resetEarForm(); },
  clearForm() { resetEarForm(); },

  collectIntake(ctx = {}) {
    const d = collectEarClinicalData();
    const name = ctx.patientName || (typeof document !== 'undefined' ? document.getElementById('patientNameInput')?.value.trim() : '') || 'ผู้ป่วยใหม่';
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (typeof document !== 'undefined' ? document.getElementById('patientAgeInput')?.value.trim() : '');
    const titleVal = ctx.patientTitle || (typeof document !== 'undefined' ? document.getElementById('patientTitleSelect')?.value : '') || '';
    let gender = ctx.gender || '';
    if (!gender && titleVal) gender = /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(titleVal) ? 'หญิง' : 'ชาย';

    const existingPmh = (typeof readUniversalPmhData === 'function') ? readUniversalPmhData() : {};
    const p = {
      id: ctx.recordId || ctx.id || `ear-${Date.now()}`,
      queue_number: ctx.queueNumber || ctx.queue_number || 'ER-001',
      hn: ctx.randomHn || ctx.hn || '-',
      name,
      age: ageVal !== '' && ageVal !== undefined ? Number(ageVal) || ageVal : '',
      ageUnit: ctx.patientAgeUnit || ctx.ageUnit || 'years',
      gender: gender || 'ไม่ระบุ',
      chief_complaint: 'ear_pain',
      chief_complaint_title: 'ปวดหู',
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
    hydrateEarFormFields(patient);
  },

  populateForm(patient) {
    this.hydrateForm(patient);
  },

  updateOutputs(patient) {
    const p = patient || {};
    const out = buildEarClinicalReport(p);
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

  isRedFlag(patient) { return evaluateEarRedFlags(patient || {}).length > 0; },
  evaluateRedFlags(patient) { return evaluateEarRedFlags(patient || {}); },

  seedPatients: [
    {
      id: 'case-ear-01',
      queue_number: 'E2-501',
      hn: '6799601',
      name: 'นายประเสริฐ มีสุข',
      age: 68,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'ear_pain',
      chief_complaint_title: 'ปวดหู',
      status: 'waiting',
      timestamp: '2026-12-01T15:00:00.000Z',
      causeTrack: 'spontaneous',
      spontaneousTriggers: ['ear_picking'],
      earSide: 'right',
      durationVal: 2,
      durationUnit: 'weeks',
      earCourse: 'gradual',
      painChars: ['deep_night_pain', 'throbbing_pulse'],
      painScore: 8,
      appearance: ['purulent_discharge'],
      hearingBalance: ['muffled_blocked'],
      neuroGeneral: ['facial_palsy'],
      referredNone: true,
      selfCare: ['prior_clinic', 'ear_drops'],
      clinicText: 'รักษาที่คลินิกด้วยยาหยอดหูมา 10 วันแต่อาการไม่ดีขึ้น',
      dropsText: 'ยาหยอดหูฆ่าเชื้อ',
      riskHx: ['diabetes'],
      dmText: 'เบาหวานชนิดที่ 2 เป็นมา 12 ปี คุมระดับน้ำตาลไม่ค่อยดี',
      otherSymptomsFree: 'ปวดลึกในหูขวามากตอนกลางคืนจนนอนไม่หลับ วันนี้เริ่มมุมปากเบี้ยวและหลับตาขวาไม่สนิท',
      hospRecordStatus: 'self',
      underlying: ['เบาหวาน'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Metformin, Glipizide',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ear-02',
      queue_number: 'E2-502',
      hn: '6799602',
      name: 'ด.ช.ธีรภัทร ใจดี',
      age: 6,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'ear_pain',
      chief_complaint_title: 'ปวดหู',
      status: 'waiting',
      timestamp: '2026-12-01T15:15:00.000Z',
      causeTrack: 'spontaneous',
      spontaneousTriggers: ['recent_uri'],
      earSide: 'left',
      durationVal: 3,
      durationUnit: 'days',
      earCourse: 'gradual',
      painChars: ['throbbing_pulse'],
      painCannotAssess: true,
      appearance: ['postauricular_swelling'],
      hearingNone: true,
      neuroGeneral: ['fever_chills'],
      referredNone: true,
      selfCare: ['painkiller'],
      painkillerText: 'พาราเซตามอลน้ำเชื่อมเมื่อ 4 ชม. ก่อน',
      riskHxNone: true,
      otherSymptomsFree: 'มีไข้สูง 39 องศา วันนี้หลังใบหูซ้ายบวมแดงและใบหูกางยื่นออกมา จับแล้วร้องไห้มาก',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ear-03',
      queue_number: 'E2-503',
      hn: '6799603',
      name: 'น.ส.วิภาวี รัตนะ',
      age: 29,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'ear_pain',
      chief_complaint_title: 'ปวดหู',
      status: 'waiting',
      timestamp: '2026-12-01T15:30:00.000Z',
      causeTrack: 'foreign_body',
      fbTypes: ['live_insect'],
      fbDate: '01/12/2026',
      fbTime: '15:00',
      earSide: 'right',
      durationVal: 30,
      durationUnit: 'minutes',
      earCourse: 'sudden',
      painChars: ['sharp_stabbing'],
      painScore: 7,
      appearanceNone: true,
      hearingBalance: ['tinnitus'],
      neuroNone: true,
      referredNone: true,
      selfCareNone: true,
      riskHxNone: true,
      otherSymptomsFree: 'แมลงบินเข้าหูขวาขณะขับรถ ยังได้ยินเสียงขยับดิ้นและปวดจี๊ดตลอด',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-ear-04',
      queue_number: 'E4-504',
      hn: '6799604',
      name: 'นายธนกฤต สุวรรณ',
      age: 24,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'ear_pain',
      chief_complaint_title: 'ปวดหู',
      status: 'waiting',
      timestamp: '2026-12-01T15:45:00.000Z',
      causeTrack: 'spontaneous',
      spontaneousTriggers: ['swim_water'],
      earSide: 'right',
      durationVal: 2,
      durationUnit: 'days',
      earCourse: 'gradual',
      painChars: ['worse_pinna_tragus', 'severe_itching'],
      painScore: 3,
      appearanceNone: true,
      hearingNone: true,
      neuroNone: true,
      referredNone: true,
      selfCare: ['painkiller'],
      painkillerText: 'พาราเซตามอล 500 mg เมื่อเช้า',
      riskHxNone: true,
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
  window.handleEarCauseTrackChange = handleEarCauseTrackChange;
  window.syncEarFbBranches = syncEarFbBranches;
  window.syncEarTraumaBranches = syncEarTraumaBranches;
  window.syncEarUnsureBranches = syncEarUnsureBranches;
  window.handleEarFbTimeUnknownChange = handleEarFbTimeUnknownChange;
  window.handleEarTraumaTimeUnknownChange = handleEarTraumaTimeUnknownChange;
  window.handleEarDurationUnknownChange = handleEarDurationUnknownChange;
  window.syncEarHearingBranch = syncEarHearingBranch;
  window.syncEarSelfCareBranches = syncEarSelfCareBranches;
  window.syncEarRiskHxBranches = syncEarRiskHxBranches;
  window.setEarPainScore = setEarPainScore;
  window.clearEarPainScore = clearEarPainScore;
  window.handleEarPainCannotAssessChange = handleEarPainCannotAssessChange;
  window.handleEarNoneToggle = handleEarNoneToggle;
  window.handleEarItemChange = handleEarItemChange;
}
