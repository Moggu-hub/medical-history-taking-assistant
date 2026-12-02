// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// MODULAR CHIEF COMPLAINT MODULE: 48_foreign_body_throat.js
// อาการนำ: สิ่งแปลกปลอม / ก้างปลาติดคอ (Foreign body / Fishbone in throat)
// คัดกรองภาวะวิกฤต 7 กลุ่ม (Airway Compromise, Button Battery, Complete Obstruction,
// Denture/Blister Pack/Sharp/Multi-Magnet, Perforation/Deep Neck, Bleeding, Delayed)
// ยึด P-AP1–P-AP17 + Golden UX + Zero Default Bias 100% + C-AP1–C-AP22
// =========================================================================

const FB_LABELS = {
  durationUnit: {
    minutes: 'นาที', hours: 'ชั่วโมง', days: 'วัน',
    weeks: 'สัปดาห์', months: 'เดือน', years: 'ปี'
  },
  objectType: {
    fishbone: 'ก้างปลา',
    animal_bone: 'กระดูกสัตว์ (ไก่ / หมู / เป็ด)',
    food_bolus: 'ก้อนอาหาร',
    button_battery: 'ถ่านกระดุม',
    denture: 'ฟันปลอม',
    blister_pack: 'แผงยาที่ยังไม่แกะฟอยล์',
    sharp_object: 'ของมีคม / ปลายแหลม',
    magnet: 'แม่เหล็ก',
    coin_toy_pill: 'เหรียญ / ของเล่น / เม็ดผลไม้ / เม็ดยา',
    other_unknown: 'อื่นๆ / ไม่ทราบชนิดชัดเจน'
  },
  magnetCount: {
    single: '1 ชิ้น',
    multiple_or_metal: 'ตั้งแต่ 2 ชิ้นขึ้นไป หรือร่วมกับโลหะ',
    unsure: 'ไม่แน่ใจจำนวนแม่เหล็ก'
  },
  locationLevel: {
    oral_tonsil: 'ในช่องปาก / ลิ้น / ต่อมทอนซิล',
    upper_neck: 'ลำคอส่วนบน / ระดับลูกกระเดือก',
    lower_neck: 'ลำคอส่วนล่าง / แอ่งไหปลาร้า',
    mid_chest: 'แน่นหรือเจ็บกลางหน้าอก',
    unclear: 'ระบุตำแหน่งไม่ได้ชัดเจน'
  },
  locationSide: {
    left: 'ข้างซ้าย', right: 'ข้างขวา', midline: 'ตรงกลาง', unsure: 'ไม่แน่ใจข้าง'
  },
  swallowAbility: {
    normal: 'กลืนน้ำและอาหารได้ปกติ (แต่ยังรู้สึกเจ็บหรือระคาย)',
    no_solids: 'กลืนอาหารไม่ได้ แต่ยังพอกลืนน้ำได้',
    no_liquids: 'กลืนน้ำไม่ได้เลย (ดื่มแล้วสำลักหรือขย้อนออก)',
    drooling_no_saliva: 'กลืนน้ำลายไม่ได้เลย / น้ำลายไหลยืดตลอด'
  },
  airwaySx: {
    dyspnea: 'หายใจลำบาก / หอบเหนื่อย',
    stridor_wheeze: 'หายใจมีเสียงหวีดหรือเสียงฮืด',
    severe_choking: 'ไอสำลักรุนแรงต่อเนื่อง',
    hoarse_aphonia: 'เสียงแหบมาก / พูดไม่มีเสียง',
    cyanosis: 'หน้าหรือริมฝีปากเขียวคล้ำ'
  },
  painInfectionSx: {
    odontalgia_swallow: 'เจ็บแปล๊บในคอทุกครั้งที่กลืน',
    chest_back_pain: 'เจ็บกลางหน้าอกหรือร้าวไปหลัง',
    neck_stiff_pain: 'ปวดคอมากจนก้มหรือหันคอไม่ได้',
    neck_swelling_tender: 'คอบวมหรือกดเจ็บด้านนอกลำคอ',
    bleeding: 'บ้วนเลือดสด / อาเจียนเป็นเลือด',
    nausea_vomiting: 'คลื่นไส้ / อาเจียนซ้ำๆ',
    fever_chills: 'มีไข้ / ตัวร้อน / หนาวสั่น'
  },
  homeAttempt: {
    swallow_rice_banana: 'ปั้นข้าวสวย / ข้าวเหนียว / กล้วยกลืนทับ (ไม่ควรทำ)',
    drink_water: 'ดื่มน้ำตามปริมาณมาก',
    finger_gag: 'ใช้นิ้วล้วงคอหรือทำให้อาเจียน (ไม่ควรทำ)',
    tweezers_self: 'ใช้แหนบหรืออุปกรณ์คีบออกเอง (ไม่ควรทำ)',
    vinegar_lemon: 'ดื่มน้ำส้มสายชู / น้ำมะนาว (ไม่ควรทำ)',
    force_cough: 'ไอหรือขากแรงๆ เพื่อเอาออก'
  },
  npoDuration: {
    lt_2h: 'น้อยกว่า 2 ชม.', '2_to_6h': '2 – 6 ชม.', gt_6h: 'มากกว่า 6 ชม.'
  },
  esophagealHx: {
    prior_stricture: 'เคยหลอดอาหารตีบ / กลืนลำบากเดิม',
    prior_neck_esoph_surg: 'เคยผ่าตัดลำคอหรือหลอดอาหาร',
    wears_denture: 'ใส่ฟันปลอม',
    gerd_asthma: 'โรคกรดไหลย้อนเรื้อรัง / โรคหอบหืด',
    anticoag_antiplatelet: 'ใช้ยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือด',
    unsure_meds: 'ไม่แน่ใจชื่อยาประจำตัวที่ใช้'
  }
};

let fbPainScoreTouched = false;

function wrapFbWords(...chunks) {
  const list = (chunks.length === 1 && Array.isArray(chunks[0])) ? chunks[0] : chunks;
  return list.map(c => `<span class="inline-block whitespace-nowrap">${c}</span>`).join(' ');
}

function renderFbOption({ kind = 'checkbox', id = '', name = '', value = '', title, desc = '', onchange = '' }) {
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

function renderFbGrid(colsCls, items, shared = {}) {
  return `<div class="grid ${colsCls} gap-2.5">${items.map(it => renderFbOption({ ...shared, ...it })).join('\n')}</div>`;
}

function renderFbSysHeader({ icon, iconBg, iconColor, title, noneId = '', noneLabel = 'ไม่มีอาการในหมวดนี้', noneOnchange = '' }) {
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

const FB_FORM_HTML = `
<div id="foreignBodyThroatQuestionnaireSection" class="cc-questionnaire-section hidden space-y-6">

  <!-- TOP BANNER -->
  <div data-cc-top-banner="foreign_body_throat" class="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 shadow-2xs space-y-2">
    <div class="flex items-start space-x-3">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5"><i data-lucide="alert-circle" class="w-5 h-5"></i></div>
      <div class="flex-1 min-w-0 space-y-1.5 text-xs sm:text-sm text-sky-900">
        <p class="font-bold text-sky-950">คำแนะนำและข้อควรปฏิบัติเบื้องต้น (สำหรับอาการสิ่งแปลกปลอม / ก้างปลาติดคอ)</p>
        <p class="leading-relaxed"><span class="font-semibold">1. กรณีมีอาการฉุกเฉิน:</span> หากมีอาการหายใจลำบาก หายใจมีเสียงหวีด สำลักรุนแรง กลืนน้ำลายไม่ได้ หรือสงสัยว่ากลืนถ่านกระดุม กรุณาแจ้งพยาบาลจุดคัดกรองทันที</p>
        <p class="leading-relaxed"><span class="font-semibold">2. ข้อควรปฏิบัติระหว่างรอตรวจ:</span> กรุณา <span class="font-semibold">งดน้ำ งดอาหาร</span> และ<span class="font-semibold">ห้าม</span>ปั้นข้าว กล้วย หรือกลืนอาหารอื่นทับลงไป รวมถึงห้ามใช้นิ้วล้วงคอหรือพยายามคีบออกเอง เพื่อป้องกันการบาดเจ็บหรือการอุดกั้นทางเดินหายใจเพิ่มเติม</p>
      </div>
    </div>
  </div>

  <!-- CARD 1 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0"><i data-lucide="alert-circle" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">1. ระยะเวลา ชนิดสิ่งแปลกปลอม และตำแหน่งที่รู้สึกติด</h2>
        <p class="text-xs text-slate-500">ระบุเวลาเกิดเหตุ ชนิดสิ่งแปลกปลอมที่ติดหรือกลืนลงไป และตำแหน่งที่รู้สึกติด</p>
      </div>
    </div>

    <!-- 1.1 Duration & Event Time -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label for="fbDurationVal" class="block text-xs sm:text-sm font-bold text-slate-800">1.1 เหตุการณ์สิ่งแปลกปลอมติดคอเกิดขึ้นมานานเท่าไรแล้ว?</label>
        <div class="flex space-x-2">
          <input type="number" id="fbDurationVal" min="0" step="any" placeholder="เช่น 2" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          <select id="fbDurationUnit" class="w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-medical-500 focus:border-medical-500">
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
        <label class="block text-xs sm:text-sm font-bold text-slate-800">เวลาที่เกิดเหตุโดยประมาณ <span class="font-normal text-slate-500">(24 ชม.)</span></label>
        <div class="flex flex-wrap items-center gap-3">
          <div id="fbTimeWrap" class="flex-1 min-w-[140px]">
            <input type="text" id="fbEventTime" data-universal-time="true" placeholder="เช่น 12:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-medical-500 focus:border-medical-500">
          </div>
          <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
            <input type="checkbox" id="fbTimeUnknown" onchange="handleFbTimeUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
            <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 1.2 Object Types (denture & blister_pack split cleanly) -->
    <div class="space-y-3">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">1.2 ชนิดของสิ่งแปลกปลอมที่ติดคอหรือกลืนลงไป (เลือกได้มากกว่า 1 ข้อ)</label>
      ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
        { id: 'fbObj_fishbone', value: 'fishbone', title: wrapFbWords('ก้างปลา') },
        { id: 'fbObj_animalBone', value: 'animal_bone', title: wrapFbWords('กระดูกสัตว์', '(ไก่ / หมู / เป็ด)') },
        { id: 'fbObj_foodBolus', value: 'food_bolus', title: wrapFbWords('ก้อนอาหาร'), desc: 'เช่น เนื้อสัตว์เหนียว ลูกชิ้น ขนมเหนียว' },
        { id: 'fbObj_battery', value: 'button_battery', title: wrapFbWords('ถ่านกระดุม'), desc: 'เช่น ถ่านนาฬิกา รีโมต ของเล่น' },
        { id: 'fbObj_denture', value: 'denture', title: wrapFbWords('ฟันปลอม') },
        { id: 'fbObj_blister', value: 'blister_pack', title: wrapFbWords('แผงยาที่ยังไม่', 'แกะฟอยล์') },
        { id: 'fbObj_sharp', value: 'sharp_object', title: wrapFbWords('ของมีคม /', 'ปลายแหลม'), desc: 'เช่น เศษแก้ว เข็ม ลวด ไม้จิ้มฟัน' },
        { id: 'fbObj_magnet', value: 'magnet', title: wrapFbWords('แม่เหล็ก') },
        { id: 'fbObj_coinToy', value: 'coin_toy_pill', title: wrapFbWords('เหรียญ / ของเล่น /', 'เม็ดผลไม้ / เม็ดยา') },
        { id: 'fbObj_other', value: 'other_unknown', title: wrapFbWords('อื่นๆ / ไม่ทราบ', 'ชนิดชัดเจน') }
      ], { name: 'fbObjects', onchange: 'handleFbObjectChange()' })}

      <div id="fbFishboneWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbFishboneText" class="block text-xs font-semibold text-slate-700">ระบุชนิดปลาหรือขนาดก้างปลา (ถ้าทราบ)</label>
        <input type="text" id="fbFishboneText" placeholder="เช่น ก้างปลานิล ก้างปลาทู หรือก้างขนาดใหญ่/ยาว..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbAnimalBoneWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbAnimalBoneText" class="block text-xs font-semibold text-slate-700">ระบุชนิดและลักษณะกระดูกสัตว์</label>
        <input type="text" id="fbAnimalBoneText" placeholder="เช่น กระดูกไก่ กระดูกซี่โครงหมู ชิ้นเล็กหรือมีปลายแหลม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbFoodBolusWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbFoodBolusText" class="block text-xs font-semibold text-slate-700">ระบุชนิดอาหารที่ติดคอ</label>
        <input type="text" id="fbFoodBolusText" placeholder="เช่น เนื้อวัวชิ้นใหญ่ ลูกชิ้นหมู หมูกรอบ หรือข้าวเหนียว..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbDentureWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbDentureText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดฟันปลอม (เช่น มีตะขอเกี่ยวหรือไม่)</label>
        <input type="text" id="fbDentureText" placeholder="เช่น ฟันปลอมฐานพลาสติก 1 ซี่ มีตะขอลวด..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbBlisterWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbBlisterText" class="block text-xs font-semibold text-slate-700">ระบุรายละเอียดแผงยาที่กลืน (ขนาดหรือชื่อยาถ้าทราบ)</label>
        <input type="text" id="fbBlisterText" placeholder="เช่น แผงยาฟอยล์ตัดมุม 1 เม็ด หรือแผงยาความดัน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbSharpWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbSharpText" class="block text-xs font-semibold text-slate-700">ระบุชนิดของมีคม / ปลายแหลม</label>
        <input type="text" id="fbSharpText" placeholder="เช่น ไม้จิ้มฟัน เศษแก้ว เข็มหมุด หรือลวดเย็บกระดาษ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbMagnetBranch" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label class="block text-xs font-semibold text-slate-700">จำนวนแม่เหล็กที่กลืนเข้าไป</label>
        ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'single', title: wrapFbWords('1 ชิ้น') },
          { value: 'multiple_or_metal', title: wrapFbWords('ตั้งแต่ 2 ชิ้นขึ้นไป', 'หรือร่วมกับโลหะ') },
          { value: 'unsure', title: wrapFbWords('ไม่แน่ใจ') }
        ], { kind: 'radio', name: 'fbMagnetCount' })}
      </div>
      <div id="fbCoinToyWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbCoinToyText" class="block text-xs font-semibold text-slate-700">ระบุชนิดและขนาดของเหรียญ / ของเล่น / เม็ดผลไม้ / เม็ดยา</label>
        <input type="text" id="fbCoinToyText" placeholder="เช่น เหรียญบาท เม็ดกระท้อน หรือเม็ดยาแคปซูล..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbOtherObjWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbOtherObjText" class="block text-xs font-semibold text-slate-700">ระบุสิ่งที่สงสัยหรือเหตุการณ์ที่เกิดขึ้น</label>
        <input type="text" id="fbOtherObjText" placeholder="พิมพ์รายละเอียดสิ่งแปลกปลอมที่ติดคอ..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 1.3 Location Level & Side (separated rows) -->
    <div class="pt-4 border-t border-slate-100 space-y-4">
      <div class="space-y-2">
        <label class="block text-xs sm:text-sm font-bold text-slate-800">1.3 ตำแหน่งและข้างที่รู้สึกว่ามีสิ่งแปลกปลอมติดอยู่</label>
        <span class="block text-xs font-semibold text-slate-600">ระดับตำแหน่งที่รู้สึกติด:</span>
        ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
          { value: 'oral_tonsil', title: wrapFbWords('ในช่องปาก / ลิ้น /', 'ต่อมทอนซิล') },
          { value: 'upper_neck', title: wrapFbWords('ลำคอส่วนบน /', 'ระดับลูกกระเดือก') },
          { value: 'lower_neck', title: wrapFbWords('ลำคอส่วนล่าง /', 'แอ่งไหปลาร้า') },
          { value: 'mid_chest', title: wrapFbWords('แน่นหรือเจ็บ', 'กลางหน้าอก') },
          { value: 'unclear', title: wrapFbWords('ระบุตำแหน่งไม่ได้', 'ชัดเจน') }
        ], { kind: 'radio', name: 'fbLocationLevel' })}
      </div>
      <div class="space-y-2 pt-2 border-t border-slate-100">
        <span class="block text-xs font-semibold text-slate-600">ด้าน / ข้างที่รู้สึกติด:</span>
        ${renderFbGrid('grid-cols-2 sm:grid-cols-4', [
          { value: 'left', title: wrapFbWords('ข้างซ้าย') },
          { value: 'right', title: wrapFbWords('ข้างขวา') },
          { value: 'midline', title: wrapFbWords('ตรงกลาง') },
          { value: 'unsure', title: wrapFbWords('ไม่แน่ใจข้าง') }
        ], { kind: 'radio', name: 'fbLocationSide' })}
      </div>
    </div>
  </div>

  <!-- CARD 2 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0"><i data-lucide="wind" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">2. ความสามารถในการกลืน อาการทางเดินหายใจ และอาการร่วมสำคัญ</h2>
        <p class="text-xs text-slate-500">เลือกอาการที่เกิดขึ้นจริง หรือกดปุ่มมุมขวาบนหากหายใจและพูดได้ปกติ</p>
      </div>
    </div>

    <!-- 2.1 Swallowing Ability -->
    <div class="space-y-2.5">
      <label class="block text-xs sm:text-sm font-bold text-slate-800">2.1 ความสามารถในการกลืนในขณะนี้</label>
      ${renderFbGrid('grid-cols-1 sm:grid-cols-2', [
        { value: 'normal', title: wrapFbWords('กลืนน้ำและอาหาร', 'ได้ปกติ', '(แต่ยังเจ็บหรือ', 'ระคาย)') },
        { value: 'no_solids', title: wrapFbWords('กลืนอาหารไม่ได้', 'แต่ยังพอกลืนน้ำได้') },
        { value: 'no_liquids', title: wrapFbWords('กลืนน้ำไม่ได้เลย', '(ดื่มแล้วสำลัก/', 'ขย้อน)') },
        { value: 'drooling_no_saliva', title: wrapFbWords('กลืนน้ำลายไม่ได้เลย', '/ น้ำลายไหลยืดตลอด') }
      ], { kind: 'radio', name: 'fbSwallowAbility' })}
    </div>

    <!-- 2.2 Airway Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFbSysHeader({ icon: 'wind', iconBg: 'bg-rose-100', iconColor: 'text-rose-600', title: '2.2 อาการทางเดินหายใจและเสียงพูด', noneId: 'fbAirwayNone', noneLabel: 'หายใจและพูดได้ปกติ', noneOnchange: "handleFbNoneToggle(this, 'fbAirwaySx')" })}
      ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'dyspnea', title: wrapFbWords('หายใจลำบาก /', 'หอบเหนื่อย') },
        { value: 'stridor_wheeze', title: wrapFbWords('หายใจมีเสียงหวีด', 'หรือเสียงฮืด') },
        { value: 'severe_choking', title: wrapFbWords('ไอสำลักรุนแรง', 'ต่อเนื่อง') },
        { value: 'hoarse_aphonia', title: wrapFbWords('เสียงแหบมาก /', 'พูดไม่มีเสียง') },
        { value: 'cyanosis', title: wrapFbWords('หน้าหรือริมฝีปาก', 'เขียวคล้ำ') }
      ], { name: 'fbAirwaySx', onchange: "handleFbItemChange(this, 'fbAirwayNone')" })}
    </div>

    <!-- 2.3 Pain / Bleeding / Infection Symptoms -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFbSysHeader({ icon: 'activity', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '2.3 อาการเจ็บปวด เลือดออก และอาการอักเสบติดเชื้อ', noneId: 'fbPainInfNone', noneLabel: 'ไม่มีอาการในหมวดนี้', noneOnchange: "handleFbNoneToggle(this, 'fbPainInfectionSx')" })}
      ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'odontalgia_swallow', title: wrapFbWords('เจ็บแปล๊บในคอ', 'ทุกครั้งที่กลืน') },
        { value: 'chest_back_pain', title: wrapFbWords('เจ็บกลางหน้าอก', 'หรือร้าวไปหลัง') },
        { value: 'neck_stiff_pain', title: wrapFbWords('ปวดคอมากจน', 'ก้มหรือหันคอไม่ได้') },
        { value: 'neck_swelling_tender', title: wrapFbWords('คอบวมหรือกดเจ็บ', 'ด้านนอกลำคอ') },
        { value: 'bleeding', title: wrapFbWords('บ้วนเลือดสด /', 'อาเจียนเป็นเลือด') },
        { value: 'nausea_vomiting', title: wrapFbWords('คลื่นไส้ /', 'อาเจียนซ้ำๆ') },
        { value: 'fever_chills', title: wrapFbWords('มีไข้ / ตัวร้อน /', 'หนาวสั่น') }
      ], { name: 'fbPainInfectionSx', onchange: "handleFbItemChange(this, 'fbPainInfNone')" })}
    </div>

    <!-- 2.4 Emoji Pain Scale 0-10 -->
    <div class="pt-4 border-t border-slate-100 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="text-xs sm:text-sm font-bold text-slate-800">2.4 ระดับความเจ็บปวดในขณะนี้ (0–10 คะแนน)</label>
        <div class="flex items-center space-x-2">
          <span id="fbPainScoreBadge" class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)</span>
          <button type="button" onclick="clearFbPainScore()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 transition">ล้างค่า</button>
        </div>
      </div>
      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div class="grid grid-cols-11 gap-1" id="fbPainButtonsWrap">
          ${[
            [0,'😊'],[1,'🙂'],[2,'🙂'],[3,'😐'],[4,'😐'],[5,'😕'],
            [6,'😟'],[7,'😣'],[8,'😖'],[9,'😫'],[10,'😭']
          ].map(([n, emoji]) => `<button type="button" data-fb-pain="${n}" onclick="setFbPainScore(${n})" class="py-1.5 rounded-lg border border-slate-200 bg-white hover:border-medical-400 text-center transition cursor-pointer"><div class="text-sm leading-none">${emoji}</div><div class="text-[11px] font-bold text-slate-700 mt-1">${n}</div></button>`).join('')}
        </div>
        <div class="flex justify-between text-xs text-slate-500 px-0.5">
          <span>0 = ไม่เจ็บเลย</span><span>5 = เจ็บปวดปานกลาง</span><span>10 = เจ็บปวดมากที่สุด</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CARD 3 -->
  <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-6">
    <div class="flex items-center space-x-3 pb-3 border-b border-slate-100">
      <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0"><i data-lucide="clipboard-list" class="w-5 h-5"></i></div>
      <div>
        <h2 class="text-base sm:text-lg font-bold text-slate-900">3. การแก้ไขเบื้องต้น เวลางดน้ำ-อาหาร ประวัติหลอดอาหาร และข้อมูลเพิ่มเติม</h2>
        <p class="text-xs text-slate-500">ข้อมูลการแก้ไขเบื้องต้นและเวลางดน้ำ-อาหารช่วยแพทย์ประเมินความเสี่ยงและวางแผนรักษาได้ปลอดภัย</p>
      </div>
    </div>

    <!-- 3.1 Prior Self-Management (explicitly labeled as DO NOT DO) -->
    <div class="space-y-3">
      ${renderFbSysHeader({ icon: 'hand', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: '3.1 สิ่งที่ได้ลองทำมาก่อนมาโรงพยาบาล', noneId: 'fbAttemptNone', noneLabel: 'ยังไม่ได้ลองแก้ไขใดๆ', noneOnchange: "handleFbNoneToggle(this, 'fbHomeAttempts')" })}
      <p class="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">หมายเหตุ: รายการต่อไปนี้ใช้เพื่อประเมินความเสี่ยงเท่านั้น — การปั้นข้าว/กล้วยกลืนทับ การล้วงคอ การคีบออกเอง และการดื่มน้ำส้มสายชู <span class="font-semibold text-slate-700">เป็นสิ่งที่ไม่ควรทำ</span> อาจทำให้บาดเจ็บหรือสิ่งแปลกปลอมแทงลึกขึ้น</p>
      ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'swallow_rice_banana', title: wrapFbWords('ปั้นข้าวสวย /', 'ข้าวเหนียว /', 'กล้วยกลืนทับ'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจทำให้แทงลึกขึ้น' },
        { value: 'drink_water', title: wrapFbWords('ดื่มน้ำตาม', 'ปริมาณมาก') },
        { value: 'finger_gag', title: wrapFbWords('ใช้นิ้วล้วงคอหรือ', 'ทำให้อาเจียน'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจทำให้คอถลอกหรือสำลัก' },
        { value: 'tweezers_self', title: wrapFbWords('ใช้แหนบหรืออุปกรณ์', 'คีบออกเอง'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจทำให้บาดเจ็บหรือหลุดลึกขึ้น' },
        { value: 'vinegar_lemon', title: wrapFbWords('ดื่มน้ำส้มสายชู /', 'น้ำมะนาว'), desc: 'เป็นสิ่งที่ไม่ควรทำ อาจระคายเคืองแผลในคอ' },
        { value: 'force_cough', title: wrapFbWords('ไอหรือขากแรงๆ', 'เพื่อเอาออก') }
      ], { name: 'fbHomeAttempts', onchange: "handleFbItemChange(this, 'fbAttemptNone')" })}
    </div>

    <!-- 3.2 NPO Time (Full-width 2 rows) -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFbSysHeader({ icon: 'clock', iconBg: 'bg-sky-100', iconColor: 'text-sky-700', title: '3.2 เวลางดน้ำและอาหารครั้งสุดท้าย (NPO Time)' })}
      <div class="space-y-3">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">เวลาที่รับประทานอาหารหรือดื่มน้ำล่าสุด (24 ชม.)</label>
          <div class="flex flex-wrap items-center gap-3">
            <div id="fbNpoTimeWrap" class="flex-1 min-w-[140px]">
              <input type="text" id="fbNpoTime" data-universal-time="true" placeholder="เช่น 11:30" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm">
            </div>
            <label class="inline-flex items-center px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-medical-300 cursor-pointer transition">
              <input type="checkbox" id="fbNpoTimeUnknown" onchange="handleFbNpoUnknownChange()" class="rounded text-medical-600 focus:ring-medical-500 h-4 w-4 flex-shrink-0">
              <span class="ml-2 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">จำเวลาไม่ได้</span>
            </label>
          </div>
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-slate-700">ระยะเวลาที่งดน้ำ/อาหารโดยประมาณ</label>
          ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
            { value: 'lt_2h', title: wrapFbWords('น้อยกว่า 2 ชม.') },
            { value: '2_to_6h', title: wrapFbWords('2 – 6 ชม.') },
            { value: 'gt_6h', title: wrapFbWords('มากกว่า 6 ชม.') }
          ], { kind: 'radio', name: 'fbNpoDuration' })}
        </div>
      </div>
    </div>

    <!-- 3.3 Esophageal History & Antithrombotics -->
    <div class="pt-4 border-t border-slate-100 space-y-3">
      ${renderFbSysHeader({ icon: 'file-text', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', title: '3.3 ประวัติโรคหลอดอาหาร โรคประจำตัว และยาที่เกี่ยวข้อง', noneId: 'fbHxNone', noneLabel: 'ไม่มีประวัติในหมวดนี้', noneOnchange: "handleFbNoneToggle(this, 'fbEsophagealHx', syncFbHxBranches)" })}
      ${renderFbGrid('grid-cols-1 sm:grid-cols-3', [
        { value: 'prior_stricture', title: wrapFbWords('เคยหลอดอาหารตีบ /', 'กลืนลำบากเดิม') },
        { id: 'fbHx_surg', value: 'prior_neck_esoph_surg', title: wrapFbWords('เคยผ่าตัดลำคอ', 'หรือหลอดอาหาร') },
        { value: 'wears_denture', title: wrapFbWords('ใส่ฟันปลอม') },
        { value: 'gerd_asthma', title: wrapFbWords('โรคกรดไหลย้อน', 'เรื้อรัง /', 'โรคหอบหืด') },
        { id: 'fbHx_anticoag', value: 'anticoag_antiplatelet', title: wrapFbWords('ใช้ยาต้านการแข็งตัว', 'ของเลือด /', 'ยาต้านเกล็ดเลือด'), desc: 'เช่น Warfarin (วาร์ฟาริน), Aspirin (แอสไพริน), Clopidogrel (Plavix), Rivaroxaban (Xarelto)' },
        { value: 'unsure_meds', title: wrapFbWords('ไม่แน่ใจชื่อยา', 'ประจำตัวที่ใช้') }
      ], { name: 'fbEsophagealHx', onchange: "handleFbItemChange(this, 'fbHxNone'); syncFbHxBranches()" })}
      <div id="fbSurgWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbSurgText" class="block text-xs font-semibold text-slate-700">ระบุประวัติการผ่าตัดลำคอหรือหลอดอาหาร</label>
        <input type="text" id="fbSurgText" placeholder="เช่น ผ่าตัดไทรอยด์ หรือขยายหลอดอาหารเมื่อ 1 ปีก่อน..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
      <div id="fbAnticoagWrap" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <label for="fbAnticoagText" class="block text-xs font-semibold text-slate-700">ระบุชื่อยาต้านการแข็งตัวของเลือด / ยาต้านเกล็ดเลือดที่ใช้</label>
        <input type="text" id="fbAnticoagText" placeholder="เช่น Warfarin 3 mg, Aspirin 81 mg, Plavix..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white">
      </div>
    </div>

    <!-- 3.4 Additional Notes -->
    <div class="pt-4 border-t border-slate-100 space-y-1.5">
      <label for="fbOtherSymptomsFree" class="block text-xs sm:text-sm font-bold text-slate-800">3.4 ข้อมูลเพิ่มเติมสำหรับแพทย์ <span class="font-normal text-slate-500">(ไม่บังคับ)</span></label>
      <textarea id="fbOtherSymptomsFree" rows="2" placeholder="พิมพ์อาการหรือรายละเอียดอื่นๆ ที่ต้องการแจ้งแพทย์เพิ่มเติม..." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm"></textarea>
    </div>
  </div>
</div>`;

function getFbCheckedValues(name) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value).filter(Boolean);
}

function getFbRadioValue(name) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function setFbCheckboxValues(name, vals) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const set = new Set(Array.isArray(vals) ? vals : []);
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = set.has(el.value); });
}

function setFbRadioValue(name, val) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = Boolean(val && el.value === val); });
}

function clearFbDomBlock(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(cb => { cb.checked = false; });
  el.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(ti => { ti.value = ''; });
}

function setFbBlockVisible(id, show, clearOnHide = true) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  if (show) el.classList.remove('hidden');
  else {
    el.classList.add('hidden');
    if (clearOnHide) clearFbDomBlock(el);
  }
}

function handleFbTimeUnknownChange() {
  const unk = Boolean(document.getElementById('fbTimeUnknown')?.checked);
  const wrap = document.getElementById('fbTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) { const tm = document.getElementById('fbEventTime'); if (tm) tm.value = ''; }
}

function handleFbNpoUnknownChange() {
  const unk = Boolean(document.getElementById('fbNpoTimeUnknown')?.checked);
  const wrap = document.getElementById('fbNpoTimeWrap');
  if (wrap) wrap.classList.toggle('hidden', unk);
  if (unk) { const tm = document.getElementById('fbNpoTime'); if (tm) tm.value = ''; }
}

function handleFbObjectChange() {
  const objs = new Set(getFbCheckedValues('fbObjects'));
  setFbBlockVisible('fbFishboneWrap', objs.has('fishbone'));
  setFbBlockVisible('fbAnimalBoneWrap', objs.has('animal_bone'));
  setFbBlockVisible('fbFoodBolusWrap', objs.has('food_bolus'));
  setFbBlockVisible('fbDentureWrap', objs.has('denture'));
  setFbBlockVisible('fbBlisterWrap', objs.has('blister_pack'));
  setFbBlockVisible('fbSharpWrap', objs.has('sharp_object'));
  setFbBlockVisible('fbMagnetBranch', objs.has('magnet'));
  setFbBlockVisible('fbCoinToyWrap', objs.has('coin_toy_pill'));
  setFbBlockVisible('fbOtherObjWrap', objs.has('other_unknown'));
}

function syncFbHxBranches() {
  const hx = new Set(getFbCheckedValues('fbEsophagealHx'));
  setFbBlockVisible('fbSurgWrap', hx.has('prior_neck_esoph_surg'));
  setFbBlockVisible('fbAnticoagWrap', hx.has('anticoag_antiplatelet'));
}

function setFbPainScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10) return;
  fbPainScoreTouched = true;
  const badge = document.getElementById('fbPainScoreBadge');
  if (badge) {
    badge.textContent = `ระดับความเจ็บปวด: ${num}/10`;
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-100 text-xs font-bold text-sky-800';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-fb-pain]').forEach(btn => {
      const active = Number(btn.getAttribute('data-fb-pain')) === num;
      btn.classList.toggle('border-medical-500', active);
      btn.classList.toggle('bg-sky-50', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-medical-300', active);
    });
  }
}

function clearFbPainScore() {
  fbPainScoreTouched = false;
  const badge = document.getElementById('fbPainScoreBadge');
  if (badge) {
    badge.textContent = '⚪ ยังไม่ได้ระบุ (แตะแถบเพื่อระบุ)';
    badge.className = 'inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600';
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('[data-fb-pain]').forEach(btn => {
      btn.classList.remove('border-medical-500', 'bg-sky-50', 'ring-2', 'ring-medical-300');
    });
  }
}

function getFbTouchedPainScore() {
  if (!fbPainScoreTouched || typeof document === 'undefined') return null;
  const active = document.querySelector('[data-fb-pain].border-medical-500');
  return active ? Number(active.getAttribute('data-fb-pain')) : null;
}

function handleFbNoneToggle(noneCb, groupName, afterFn) {
  if (noneCb && noneCb.checked && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(cb => { cb.checked = false; });
  }
  if (typeof afterFn === 'function') afterFn();
}

function handleFbItemChange(itemCb, noneId) {
  if (itemCb && itemCb.checked && noneId) {
    const noneEl = document.getElementById(noneId);
    if (noneEl) noneEl.checked = false;
  }
}

function painScoreFbOrNull(val) {
  return (val !== null && val !== undefined && val !== '') ? Number(val) : null;
}

function calcFbDurationHours(val, unit) {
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

function resetFbForm() {
  if (typeof document === 'undefined') return;
  const sec = document.getElementById('foreignBodyThroatQuestionnaireSection');
  if (sec) clearFbDomBlock(sec);
  const unitEl = document.getElementById('fbDurationUnit');
  if (unitEl) unitEl.value = 'hours';
  const tmWrap = document.getElementById('fbTimeWrap');
  if (tmWrap) tmWrap.classList.remove('hidden');
  const npoWrap = document.getElementById('fbNpoTimeWrap');
  if (npoWrap) npoWrap.classList.remove('hidden');
  clearFbPainScore();
  handleFbObjectChange();
  syncFbHxBranches();
}

function collectFbClinicalData() {
  const durationVal = (document.getElementById('fbDurationVal')?.value || '').trim();
  const durationUnit = document.getElementById('fbDurationUnit')?.value || 'hours';
  const timeUnknown = Boolean(document.getElementById('fbTimeUnknown')?.checked);
  const eventTime = timeUnknown ? '' : (document.getElementById('fbEventTime')?.value || '').trim();

  const objects = getFbCheckedValues('fbObjects');
  const getVal = id => (document.getElementById(id)?.value || '').trim();
  const fishboneText = getVal('fbFishboneText');
  const animalBoneText = getVal('fbAnimalBoneText');
  const foodBolusText = getVal('fbFoodBolusText');
  const dentureText = getVal('fbDentureText');
  const blisterText = getVal('fbBlisterText');
  const sharpText = getVal('fbSharpText');
  const magnetCount = objects.includes('magnet') ? getFbRadioValue('fbMagnetCount') : '';
  const coinToyText = getVal('fbCoinToyText');
  const otherObjText = getVal('fbOtherObjText');

  const locationLevel = getFbRadioValue('fbLocationLevel');
  const locationSide = getFbRadioValue('fbLocationSide');
  const swallowAbility = getFbRadioValue('fbSwallowAbility');

  const airwayNone = Boolean(document.getElementById('fbAirwayNone')?.checked);
  const airwaySx = getFbCheckedValues('fbAirwaySx');
  const painInfectionNone = Boolean(document.getElementById('fbPainInfNone')?.checked);
  const painInfectionSx = getFbCheckedValues('fbPainInfectionSx');
  const painScore = getFbTouchedPainScore();

  const homeAttemptNone = Boolean(document.getElementById('fbAttemptNone')?.checked);
  const homeAttempts = getFbCheckedValues('fbHomeAttempts');

  const npoTimeUnknown = Boolean(document.getElementById('fbNpoTimeUnknown')?.checked);
  const npoTime = npoTimeUnknown ? '' : getVal('fbNpoTime');
  const npoDuration = getFbRadioValue('fbNpoDuration');

  const esophagealHxNone = Boolean(document.getElementById('fbHxNone')?.checked);
  const esophagealHx = getFbCheckedValues('fbEsophagealHx');
  const surgText = getVal('fbSurgText');
  const anticoagText = getVal('fbAnticoagText');
  const otherSymptomsFree = getVal('fbOtherSymptomsFree');

  return {
    durationVal, durationUnit, timeUnknown, eventTime,
    objects, fishboneText, animalBoneText, foodBolusText, dentureText, blisterText,
    sharpText, magnetCount, coinToyText, otherObjText,
    locationLevel, locationSide, swallowAbility,
    airwayNone, airwaySx, painInfectionNone, painInfectionSx, painScore,
    homeAttemptNone, homeAttempts,
    npoTimeUnknown, npoTime, npoDuration,
    esophagealHxNone, esophagealHx, surgText, anticoagText, otherSymptomsFree
  };
}

function hydrateFbFormFields(p) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  const durEl = document.getElementById('fbDurationVal');
  if (durEl) durEl.value = (p.durationVal !== undefined && p.durationVal !== null && p.durationVal !== '') ? String(p.durationVal) : '';
  const unitEl = document.getElementById('fbDurationUnit');
  if (unitEl) unitEl.value = p.durationUnit || 'hours';
  const tmUnk = document.getElementById('fbTimeUnknown');
  if (tmUnk) tmUnk.checked = Boolean(p.timeUnknown);
  handleFbTimeUnknownChange();
  if (!p.timeUnknown) setVal('fbEventTime', p.eventTime);

  setFbCheckboxValues('fbObjects', p.objects);
  setVal('fbFishboneText', p.fishboneText);
  setVal('fbAnimalBoneText', p.animalBoneText);
  setVal('fbFoodBolusText', p.foodBolusText);
  setVal('fbDentureText', p.dentureText);
  setVal('fbBlisterText', p.blisterText);
  setVal('fbSharpText', p.sharpText);
  setFbRadioValue('fbMagnetCount', p.magnetCount || '');
  setVal('fbCoinToyText', p.coinToyText);
  setVal('fbOtherObjText', p.otherObjText);
  handleFbObjectChange();

  setFbRadioValue('fbLocationLevel', p.locationLevel || '');
  setFbRadioValue('fbLocationSide', p.locationSide || '');
  setFbRadioValue('fbSwallowAbility', p.swallowAbility || '');

  const awNone = document.getElementById('fbAirwayNone');
  if (awNone) awNone.checked = Boolean(p.airwayNone);
  setFbCheckboxValues('fbAirwaySx', p.airwaySx);

  const piNone = document.getElementById('fbPainInfNone');
  if (piNone) piNone.checked = Boolean(p.painInfectionNone);
  setFbCheckboxValues('fbPainInfectionSx', p.painInfectionSx);

  if (p.painScore !== undefined && p.painScore !== null && p.painScore !== '') setFbPainScore(p.painScore);
  else clearFbPainScore();

  const atNone = document.getElementById('fbAttemptNone');
  if (atNone) atNone.checked = Boolean(p.homeAttemptNone);
  setFbCheckboxValues('fbHomeAttempts', p.homeAttempts);

  const npoUnk = document.getElementById('fbNpoTimeUnknown');
  if (npoUnk) npoUnk.checked = Boolean(p.npoTimeUnknown);
  handleFbNpoUnknownChange();
  if (!p.npoTimeUnknown) setVal('fbNpoTime', p.npoTime);
  setFbRadioValue('fbNpoDuration', p.npoDuration || '');

  const hxNone = document.getElementById('fbHxNone');
  if (hxNone) hxNone.checked = Boolean(p.esophagealHxNone);
  setFbCheckboxValues('fbEsophagealHx', p.esophagealHx);
  setVal('fbSurgText', p.surgText);
  setVal('fbAnticoagText', p.anticoagText);
  syncFbHxBranches();

  setVal('fbOtherSymptomsFree', p.otherSymptomsFree);
}

function evaluateFbRedFlags(p) {
  const rfs = [];
  const objs = new Set(p.objects || []);
  const air = new Set(p.airwaySx || []);
  const painInf = new Set(p.painInfectionSx || []);
  const hx = new Set(p.esophagealHx || []);
  const painNum = painScoreFbOrNull(p.painScore);
  const durHours = calcFbDurationHours(p.durationVal, p.durationUnit);

  // 1. Airway Compromise
  if (air.size > 0) {
    const bits = [...air].map(k => FB_LABELS.airwaySx[k] || k);
    rfs.push({
      key: 'rf_fb_airway_compromise',
      textTh: `ภาวะทางเดินหายใจอุดกั้น / สำลักเข้าหลอดลม (Airway Compromise): ${bits.join(', ')}`,
      risk: 'Critical Emergency (ESI 1)',
      triageLevel: 1
    });
  }

  // 2. Button Battery Ingestion
  if (objs.has('button_battery')) {
    rfs.push({
      key: 'rf_fb_button_battery',
      textTh: 'สงสัยกลืนถ่านกระดุม (Button Battery — STAT X-Ray & Urgent Removal ≤ 2 ชม.)',
      risk: 'Critical Emergency (ESI 1)',
      triageLevel: 1
    });
  }

  // 3. Complete Esophageal Obstruction
  if (p.swallowAbility === 'drooling_no_saliva' || p.swallowAbility === 'no_liquids') {
    rfs.push({
      key: 'rf_fb_complete_obstruction',
      textTh: `หลอดอาหารอุดตันสมบูรณ์ (Complete Obstruction): ${FB_LABELS.swallowAbility[p.swallowAbility]}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 4. High-Risk Objects (Denture, Blister Pack, Sharp, Multi-Magnet, Lower Animal Bone)
  const multiMagnet = objs.has('magnet') && (p.magnetCount === 'multiple_or_metal' || p.magnetCount === 'unsure');
  const lowerAnimalBone = objs.has('animal_bone') && (p.locationLevel === 'lower_neck' || p.locationLevel === 'mid_chest');
  if (objs.has('sharp_object') || objs.has('denture') || objs.has('blister_pack') || multiMagnet || lowerAnimalBone) {
    const bits = [];
    if (objs.has('sharp_object')) bits.push('ของมีคม/ปลายแหลม');
    if (objs.has('denture')) bits.push('ฟันปลอม');
    if (objs.has('blister_pack')) bits.push('แผงยาที่ยังไม่แกะฟอยล์');
    if (multiMagnet) bits.push('แม่เหล็กหลายชิ้น/ร่วมกับโลหะ');
    if (lowerAnimalBone) bits.push('กระดูกสัตว์ติดคอส่วนล่าง/กลางหน้าอก');
    rfs.push({
      key: 'rf_fb_high_risk_object',
      textTh: `สิ่งแปลกปลอมความเสี่ยงสูงต่อผนังหลอดอาหารทะลุ (High-Risk Object): ${bits.join(', ')}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 5. Suspected Esophageal Perforation / Deep Neck Infection
  const perfBits = ['chest_back_pain', 'neck_stiff_pain', 'neck_swelling_tender', 'fever_chills'].filter(k => painInf.has(k));
  if (perfBits.length > 0) {
    rfs.push({
      key: 'rf_fb_perforation_deep_neck',
      textTh: `สงสัยหลอดอาหารทะลุ หรือติดเชื้อช่องคอลึก (Perforation / Deep Neck Infection Watch): ${perfBits.map(k => FB_LABELS.painInfectionSx[k]).join(', ')}`,
      risk: 'Critical Emergency (ESI 1-2)',
      triageLevel: 1
    });
  }

  // 6. Active Bleeding
  if (painInf.has('bleeding')) {
    const antiNote = hx.has('anticoag_antiplatelet') ? ' (ผู้ป่วยใช้ยาละลายลิ่มเลือด/ต้านเกล็ดเลือด)' : '';
    rfs.push({
      key: 'rf_fb_active_bleeding',
      textTh: `มีเลือดออกในลำคอหรือทางเดินอาหารส่วนต้น (Active Bleeding)${antiNote}`,
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  // 7. Delayed > 24h with Severe Symptoms
  if (durHours !== null && durHours > 24 && ((painNum !== null && painNum >= 7) || p.swallowAbility === 'no_solids' || painInf.has('nausea_vomiting'))) {
    rfs.push({
      key: 'rf_fb_delayed_severe_impaction',
      textTh: 'สิ่งแปลกปลอมตกค้างนานเกิน 24 ชั่วโมงร่วมกับกลืนอาหารไม่ได้หรือปวดรุนแรง (Delayed Impaction)',
      risk: 'High Risk (ESI 2)',
      triageLevel: 2
    });
  }

  return rfs;
}

function buildFbClinicalReport(p) {
  const durTh = p.durationVal ? `${p.durationVal} ${FB_LABELS.durationUnit[p.durationUnit] || 'ชั่วโมง'}` : 'ไม่ได้ระบุ';
  const timeTh = p.timeUnknown ? 'จำเวลาไม่ได้' : (p.eventTime || 'ไม่ได้ระบุ');
  const locTh = FB_LABELS.locationLevel[p.locationLevel] || 'ไม่ได้ระบุ';
  const sideTh = FB_LABELS.locationSide[p.locationSide] || 'ไม่ได้ระบุ';
  const swallowTh = FB_LABELS.swallowAbility[p.swallowAbility] || 'ไม่ได้ระบุ';
  const painTh = (p.painScore !== null && p.painScore !== undefined && p.painScore !== '') ? `${p.painScore}/10` : 'ไม่ได้ระบุ';

  const objList = (p.objects || []).map(k => {
    let lbl = FB_LABELS.objectType[k] || k;
    if (k === 'fishbone' && p.fishboneText) lbl += ` (${p.fishboneText})`;
    if (k === 'animal_bone' && p.animalBoneText) lbl += ` (${p.animalBoneText})`;
    if (k === 'food_bolus' && p.foodBolusText) lbl += ` (${p.foodBolusText})`;
    if (k === 'denture' && p.dentureText) lbl += ` (${p.dentureText})`;
    if (k === 'blister_pack' && p.blisterText) lbl += ` (${p.blisterText})`;
    if (k === 'sharp_object' && p.sharpText) lbl += ` (${p.sharpText})`;
    if (k === 'magnet' && p.magnetCount) lbl += ` (${FB_LABELS.magnetCount[p.magnetCount] || p.magnetCount})`;
    if (k === 'coin_toy_pill' && p.coinToyText) lbl += ` (${p.coinToyText})`;
    if (k === 'other_unknown' && p.otherObjText) lbl += ` (${p.otherObjText})`;
    return lbl;
  });

  const positives = [];
  const negatives = [];

  if (p.airwayNone) negatives.push('หายใจและพูดได้ปกติ ไม่มีเสียงหวีดหรือสำลัก');
  else (p.airwaySx || []).forEach(k => positives.push(FB_LABELS.airwaySx[k] || k));

  if (p.painInfectionNone) negatives.push('ไม่มีเจ็บหน้าอกร้าวหลัง ปวดคอหันไม่ได้ คอบวม บ้วนเลือด หรือมีไข้');
  else (p.painInfectionSx || []).forEach(k => positives.push(FB_LABELS.painInfectionSx[k] || k));

  if (p.homeAttemptNone) negatives.push('ยังไม่ได้ลองปั้นข้าวกลืนทับ ล้วงคอ หรือแก้ไขใดๆ มาก่อน');
  else (p.homeAttempts || []).forEach(k => positives.push(`การแก้ไขก่อนมา รพ.: ${FB_LABELS.homeAttempt[k] || k}`));

  if (p.esophagealHxNone) negatives.push('ไม่มีประวัติหลอดอาหารตีบ ผ่าตัดลำคอ หรือใช้ยาละลายลิ่มเลือด');
  else (p.esophagealHx || []).forEach(k => {
    let lbl = FB_LABELS.esophagealHx[k] || k;
    if (k === 'prior_neck_esoph_surg' && p.surgText) lbl += ` (${p.surgText})`;
    if (k === 'anticoag_antiplatelet' && p.anticoagText) lbl += ` (${p.anticoagText})`;
    positives.push(lbl);
  });

  const posOut = positives.length ? positives : ['ผู้ป่วยไม่ได้ระบุอาการร่วมเพิ่มเติม'];
  const negOut = negatives.length ? negatives : ['ผู้ป่วยไม่ได้ระบุคำตอบยืนยันในหมวดอาการร่วม'];

  const npoParts = [];
  if (p.npoTimeUnknown) npoParts.push('จำเวลาไม่ได้');
  else if (p.npoTime) npoParts.push(`${p.npoTime} น.`);
  if (p.npoDuration) npoParts.push(`งดมาแล้ว ${FB_LABELS.npoDuration[p.npoDuration] || p.npoDuration}`);
  const npoTh = npoParts.length ? npoParts.join(' / ') : 'ไม่ได้ระบุ';

  const rfs = evaluateFbRedFlags(p);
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
    `สิ่งแปลกปลอม / ก้างปลาติดคอ (${ageDisplay}) เกิดเหตุเมื่อ ${durTh} (เวลาเกิดเหตุ: ${timeTh})`,
    ``,
    `[History of Present Illness (HPI)]`,
    `• ชนิดสิ่งแปลกปลอม: ${objList.length ? objList.join('; ') : 'ไม่ได้ระบุ'}`,
    `• ตำแหน่งที่รู้สึกติด: ${locTh} | ด้าน: ${sideTh}`,
    `• ความสามารถในการกลืน: ${swallowTh} | ระดับความเจ็บปวด: ${painTh}`,
    `• งดน้ำและอาหารล่าสุด (NPO): ${npoTh}`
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
    `ผู้ป่วย ${p.name || 'ไม่ระบุชื่อ'} (${ageDisplay}) มาด้วยอาการสิ่งแปลกปลอม/ก้างปลาติดคอ เป็นมา ${durTh} (เวลาเกิดเหตุ: ${timeTh})`,
    `สิ่งแปลกปลอม: ${objList.length ? objList.join('; ') : 'ไม่ได้ระบุ'} ตำแหน่ง: ${locTh} (${sideTh})`,
    `การกลืน: ${swallowTh} ความเจ็บปวด ${painTh} NPO ล่าสุด: ${npoTh}`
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
        chief_complaint: 'foreign_body_throat',
        triage_urgency_flag: rfs.length > 0,
        calculated_triage_level: calcEsi,
        red_flags_count: rfs.length
      },
      foreign_body_throat_profile: {
        duration: durTh,
        event_time: timeTh,
        objects: p.objects || [],
        location_level: p.locationLevel || 'unspecified',
        location_side: p.locationSide || 'unspecified',
        swallow_ability: p.swallowAbility || 'unspecified',
        pain_score: painScoreFbOrNull(p.painScore),
        home_attempts: p.homeAttempts || [],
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
  id: 'foreign_body_throat',
  recordCc: 'foreign_body_throat',
  sectionDomId: 'foreignBodyThroatQuestionnaireSection',
  titleTh: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
  titleEn: 'Foreign body / Fishbone in throat',
  icon: 'alert-circle',
  pmhSectionNumber: 4,
  getPmhSectionNumber: () => 4,
  timeFields: ['fbEventTime', 'fbNpoTime'],
  doctorCcBadgeHtml: '<i data-lucide="alert-circle" class="w-3.5 h-3.5 mr-1 text-medical-600"></i> CC: สิ่งแปลกปลอม / ก้างปลาติดคอ',
  formHtml: FB_FORM_HTML,
  algorithm: {
    id: 'foreign_body_throat',
    schemaCode: 'foreign_body_throat',
    titleTh: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
    titleEn: 'Foreign body / Fishbone in throat',
    triageLevelRules: [
      { level: 1, criteria: 'Airway compromise (stridor, dyspnea, cyanosis, aphonia), button battery ingestion, or esophageal perforation / deep neck infection signs' },
      { level: 2, criteria: 'Complete esophageal obstruction (drooling / unable to swallow liquids), high-risk object (denture, blister pack, sharp object, multiple magnets, lower animal bone), active bleeding, or delayed >24h severe impaction' },
      { level: 4, criteria: 'Uncomplicated upper pharyngeal fishbone with intact swallowing of liquids and solids, normal breathing/voice, and zero red flags' }
    ]
  },
  branchIds: [
    'fbFishboneWrap', 'fbAnimalBoneWrap', 'fbFoodBolusWrap', 'fbDentureWrap',
    'fbBlisterWrap', 'fbSharpWrap', 'fbMagnetBranch', 'fbCoinToyWrap',
    'fbOtherObjWrap', 'fbSurgWrap', 'fbAnticoagWrap'
  ],
  onSelectForm() { handleFbObjectChange(); syncFbHxBranches(); },
  onActivate() { handleFbObjectChange(); syncFbHxBranches(); },
  resetForm() { resetFbForm(); },
  clearForm() { resetFbForm(); },

  collectIntake(ctx = {}) {
    const d = collectFbClinicalData();
    const name = ctx.patientName || (typeof document !== 'undefined' ? document.getElementById('patientNameInput')?.value.trim() : '') || 'ผู้ป่วยใหม่';
    const ageVal = ctx.patientAge !== undefined ? ctx.patientAge : (typeof document !== 'undefined' ? document.getElementById('patientAgeInput')?.value.trim() : '');
    const titleVal = ctx.patientTitle || (typeof document !== 'undefined' ? document.getElementById('patientTitleSelect')?.value : '') || '';
    let gender = ctx.gender || '';
    if (!gender && titleVal) gender = /นาง|น\.ส\.|ด\.ญ\.|หญิง|Mrs|Miss|Ms/i.test(titleVal) ? 'หญิง' : 'ชาย';

    const existingPmh = (typeof readUniversalPmhData === 'function') ? readUniversalPmhData() : {};
    const p = {
      id: ctx.recordId || ctx.id || `fb-${Date.now()}`,
      queue_number: ctx.queueNumber || ctx.queue_number || 'ER-001',
      hn: ctx.randomHn || ctx.hn || '-',
      name,
      age: ageVal !== '' && ageVal !== undefined ? Number(ageVal) || ageVal : '',
      ageUnit: ctx.patientAgeUnit || ctx.ageUnit || 'years',
      gender: gender || 'ไม่ระบุ',
      chief_complaint: 'foreign_body_throat',
      chief_complaint_title: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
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
    hydrateFbFormFields(patient);
  },

  populateForm(patient) {
    this.hydrateForm(patient);
  },

  updateOutputs(patient) {
    const p = patient || {};
    const out = buildFbClinicalReport(p);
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

  isRedFlag(patient) { return evaluateFbRedFlags(patient || {}).length > 0; },
  evaluateRedFlags(patient) { return evaluateFbRedFlags(patient || {}); },

  seedPatients: [
    {
      id: 'case-fb-01',
      queue_number: 'E1-401',
      hn: '6799501',
      name: 'นายสมศักดิ์ พูลสุข',
      age: 68,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'foreign_body_throat',
      chief_complaint_title: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
      status: 'waiting',
      timestamp: '2026-12-01T13:00:00.000Z',
      durationVal: 2,
      durationUnit: 'hours',
      eventTime: '11:00',
      objects: ['food_bolus'],
      foodBolusText: 'เนื้อวัวต้มชิ้นใหญ่เหนียว',
      locationLevel: 'mid_chest',
      locationSide: 'midline',
      swallowAbility: 'drooling_no_saliva',
      airwayNone: true,
      painInfectionSx: ['odontalgia_swallow'],
      painScore: 6,
      homeAttemptNone: true,
      npoTime: '11:00',
      npoDuration: '2_to_6h',
      esophagealHx: ['prior_stricture'],
      otherSymptomsFree: 'กลืนน้ำลายไม่ได้เลย น้ำลายไหลตลอดเวลา',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fb-02',
      queue_number: 'E1-402',
      hn: '6799502',
      name: 'นายบุญมี ศรีสวัสดิ์',
      age: 55,
      ageUnit: 'years',
      gender: 'ชาย',
      chief_complaint: 'foreign_body_throat',
      chief_complaint_title: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
      status: 'waiting',
      timestamp: '2026-12-01T13:30:00.000Z',
      durationVal: 2,
      durationUnit: 'days',
      timeUnknown: true,
      objects: ['animal_bone'],
      animalBoneText: 'กระดูกไก่ต้มชิ้นแหลม',
      locationLevel: 'lower_neck',
      locationSide: 'left',
      swallowAbility: 'no_solids',
      airwayNone: true,
      painInfectionSx: ['chest_back_pain', 'neck_stiff_pain', 'fever_chills'],
      painScore: 8,
      homeAttempts: ['swallow_rice_banana'],
      npoTime: '08:00',
      npoDuration: '2_to_6h',
      esophagealHxNone: true,
      otherSymptomsFree: 'หลังปั้นข้าวเหนียวกลืนทับเมื่อวาน วันนี้มีไข้สูง เจ็บอกร้าวหลัง และก้มหันคอไม่ได้',
      hospRecordStatus: 'self',
      underlying: ['ปฏิเสธ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'ไม่มี',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fb-03',
      queue_number: 'E2-403',
      hn: '6799503',
      name: 'นางประไพ แก้วมณี',
      age: 72,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'foreign_body_throat',
      chief_complaint_title: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
      status: 'waiting',
      timestamp: '2026-12-01T14:00:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      eventTime: '13:00',
      objects: ['denture'],
      dentureText: 'ฟันปลอมฐานพลาสติก 1 ซี่ มีตะขอลวดเกี่ยว',
      locationLevel: 'lower_neck',
      locationSide: 'midline',
      swallowAbility: 'no_liquids',
      airwayNone: true,
      painInfectionSx: ['odontalgia_swallow', 'bleeding'],
      painScore: 7,
      homeAttemptNone: true,
      npoTime: '12:30',
      npoDuration: 'lt_2h',
      esophagealHx: ['wears_denture', 'anticoag_antiplatelet'],
      anticoagText: 'Warfarin 3 mg วันละครั้ง',
      otherSymptomsFree: 'กลืนพลาดหลุดลงคอระหว่างดื่มน้ำ บ้วนน้ำลายมีเลือดสดปน',
      hospRecordStatus: 'self',
      underlying: ['หัวใจเต้นผิดจังหวะ'],
      drugAllergy: 'ปฏิเสธ',
      currentMeds: 'Warfarin 3 mg',
      doctor_notes: { additional_hpi: '', physical_exam: '', preliminary_dx: '', plan: '' }
    },
    {
      id: 'case-fb-04',
      queue_number: 'E4-404',
      hn: '6799504',
      name: 'น.ส.สุภาวดี ทองคำ',
      age: 34,
      ageUnit: 'years',
      gender: 'หญิง',
      chief_complaint: 'foreign_body_throat',
      chief_complaint_title: 'สิ่งแปลกปลอม / ก้างปลาติดคอ',
      status: 'waiting',
      timestamp: '2026-12-01T14:30:00.000Z',
      durationVal: 1,
      durationUnit: 'hours',
      eventTime: '13:30',
      objects: ['fishbone'],
      fishboneText: 'ก้างปลาทูขนาดเล็ก',
      locationLevel: 'upper_neck',
      locationSide: 'right',
      swallowAbility: 'normal',
      airwayNone: true,
      painInfectionSx: ['odontalgia_swallow'],
      painScore: 3,
      homeAttempts: ['drink_water'],
      npoTime: '13:15',
      npoDuration: 'lt_2h',
      esophagealHxNone: true,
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
  window.handleFbTimeUnknownChange = handleFbTimeUnknownChange;
  window.handleFbNpoUnknownChange = handleFbNpoUnknownChange;
  window.handleFbObjectChange = handleFbObjectChange;
  window.syncFbHxBranches = syncFbHxBranches;
  window.setFbPainScore = setFbPainScore;
  window.clearFbPainScore = clearFbPainScore;
  window.handleFbNoneToggle = handleFbNoneToggle;
  window.handleFbItemChange = handleFbItemChange;
}
