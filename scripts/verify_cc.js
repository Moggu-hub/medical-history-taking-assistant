#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
/**
 * ============================================================================
 * scripts/verify_cc.js — AUTOMATED CC QUALITY, ANTI-PATTERN & REGRESSION GATE
 * ============================================================================
 * วิธีเรียกใช้งาน:
 *   node scripts/verify_cc.js                 (ตรวจสอบทุก CC ที่เปิดใช้งาน)
 *   node scripts/verify_cc.js --cc <cc_id>    (ตรวจสอบเชิงลึกเฉพาะ CC ที่ระบุ + รันระบบหลัก)
 *
 * ครอบคลุม 5 ด่านตรวจอัตโนมัติ (ตาม SKILL_PLAN_CC.md และ SKILL_CODE_CC.md):
 *   ด่านที่ 1: โครงสร้างโมดูล, การลงทะเบียน และโควตาขนาดไฟล์ (Core System Freeze & File Quota)
 *   ด่านที่ 2: ด่านตรวจจับ Anti-Patterns ใน UI คนไข้, สีตัวอักษร, ระยะห่าง ml-3 และอักษรแปลกปลอม
 *   ด่านที่ 3: ด่านทดสอบ Seed Cases, Red Flags Coverage และการตัดความซ้ำซ้อนใน Rapid Note
 *   ด่านที่ 4: ด่านทดสอบ Round-Trip Hydration, Dynamic Repeaters & Save Persistence
 *   ด่านที่ 5: ด่านทดสอบระบบหลักครบ 4 มิติและออกรายงาน Audit (audit.js + core_guard_test.js)
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CC_MODULES_DIR = path.join(ROOT, 'cc_modules');
const SNAPSHOTS_DIR = path.join(ROOT, '.snapshots');

const args = process.argv.slice(2);
const ccArgIdx = args.indexOf('--cc');
const targetCcId = ccArgIdx !== -1 ? args[ccArgIdx + 1] : null;

let failures = 0;
let passes = 0;

function pass(msg) {
  passes++;
  console.log(`✅ [PASS] ${msg}`);
}

function fail(msg) {
  failures++;
  console.error(`❌ [FAIL] ${msg}`);
}

function countLines(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  return fs.readFileSync(filePath, 'utf8').split(/\r?\n/).length;
}

function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(content).digest('hex');
}

console.log('====================================================================');
console.log(`🛡️  RATCHABURI ER — AUTOMATED CC VERIFICATION GATE (${targetCcId ? `Target: ${targetCcId}` : 'All Active CCs'})`);
console.log('====================================================================\n');

// ---------------------------------------------------------------------------
// GATE 1: FILE QUOTA, CORE SYSTEM FREEZE & REGISTRATION CONTRACT
// ---------------------------------------------------------------------------
console.log('=== ด่านที่ 1: โครงสร้างโมดูล, การลงทะเบียน และโควตาขนาดไฟล์ (File Quota & Core Freeze) ===');

const indexHtmlPath = path.join(ROOT, 'index.html');
const coreKnowledgePath = path.join(ROOT, 'clinical_knowledge_core.js');
const aiCorePath = path.join(ROOT, 'ai_consultant_core.js');
const coreEnginePath = path.join(ROOT, 'core_engine.js');

const indexLines = countLines(indexHtmlPath);
const knowledgeLines = countLines(coreKnowledgePath);
const aiCoreLines = countLines(aiCorePath);
const engineLines = countLines(coreEnginePath);

if (indexLines <= 2100) pass(`index.html: ${indexLines}/2100 บรรทัด`);
else fail(`index.html มี ${indexLines} บรรทัด (เกินเพดาน 2100 บรรทัด — C-AP2)`);

if (knowledgeLines <= 1200) pass(`clinical_knowledge_core.js: ${knowledgeLines}/1200 บรรทัด`);
else fail(`clinical_knowledge_core.js มี ${knowledgeLines} บรรทัด (เกินเพดาน 1200 บรรทัด — C-AP2)`);

if (fs.existsSync(aiCorePath)) {
  if (aiCoreLines <= 1100) pass(`ai_consultant_core.js: ${aiCoreLines}/1100 บรรทัด`);
  else fail(`ai_consultant_core.js มี ${aiCoreLines} บรรทัด (เกินเพดาน 1100 บรรทัด)`);
}

if (engineLines <= 3200) pass(`core_engine.js: ${engineLines}/3200 บรรทัด`);
else fail(`core_engine.js มี ${engineLines} บรรทัด (เกินเพดาน 3200 บรรทัด)`);

if (fs.existsSync(SNAPSHOTS_DIR)) {
  const parseSnapVer = (name) => {
    const m = String(name || '').match(/^v(\d+)\.(\d+)(?:\.(\d+))?/);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
  };
  const versionSnaps = fs.readdirSync(SNAPSHOTS_DIR)
    .filter(d => parseSnapVer(d) && fs.existsSync(path.join(SNAPSHOTS_DIR, d, 'core_engine.js')))
    .sort((a, b) => {
      const va = parseSnapVer(a), vb = parseSnapVer(b);
      return (va[0] - vb[0]) || (va[1] - vb[1]) || (va[2] - vb[2]) || a.localeCompare(b);
    });
  if (versionSnaps.length > 0) {
    const latestSnap = versionSnaps[versionSnaps.length - 1];
    const snapHash = sha256File(path.join(SNAPSHOTS_DIR, latestSnap, 'core_engine.js'));
    const currHash = sha256File(coreEnginePath);
    if (snapHash === currHash) {
      pass(`Core System Freeze: core_engine.js ไม่ถูกแตะต้อง 100% (ตรงกับจุดเซฟ ${latestSnap})`);
    } else {
      fail(`Core System Freeze Violation: ตรวจพบการแก้ไขใน core_engine.js เมื่อเทียบกับ ${latestSnap}`);
    }
    const aiSnapFile = path.join(SNAPSHOTS_DIR, latestSnap, 'ai_consultant_core.js');
    if (fs.existsSync(aiSnapFile) && fs.existsSync(aiCorePath)) {
      if (sha256File(aiSnapFile) === sha256File(aiCorePath)) {
        pass(`Core System Freeze: ai_consultant_core.js ไม่ถูกแตะต้อง 100% (ตรงกับจุดเซฟ ${latestSnap})`);
      } else {
        fail(`Core System Freeze Violation: ตรวจพบการแก้ไขใน ai_consultant_core.js เมื่อเทียบกับ ${latestSnap}`);
      }
    }
  }
}

const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
const scriptSrcs = [];
const scriptTagRegex = /<script\s+src=["']([^"']+)["']\s*><\/script>/gi;
let sm;
while ((sm = scriptTagRegex.exec(indexHtml)) !== null) {
  if (!/^https?:\/\//i.test(sm[1])) {
    scriptSrcs.push(sm[1]);
  }
}

const allJsContents = scriptSrcs.map(rel => ({
  rel,
  fullPath: path.join(ROOT, rel),
  code: fs.readFileSync(path.join(ROOT, rel), 'utf8')
}));

const preSandbox = { console };
vm.createContext(preSandbox);
for (const item of allJsContents) {
  if (item.rel !== 'core_engine.js') {
    vm.runInContext(item.code, preSandbox, { filename: item.rel });
  }
}
vm.runInContext('this._ccMods = CC_MODULES; this._ccList = CHIEF_COMPLAINTS;', preSandbox);

const registeredMods = Object.values(preSandbox._ccMods).filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
const chiefComplaintsRegistry = preSandbox._ccList || [];

const modsToInspect = targetCcId
  ? registeredMods.filter(m => m.id === targetCcId || m.recordCc === targetCcId)
  : registeredMods;

if (targetCcId && modsToInspect.length === 0) {
  fail(`ไม่พบโมดูล '${targetCcId}' ที่ลงทะเบียนใน CC_MODULES (ตรวจสอบว่าโหลดสคริปต์ใน index.html และเรียก registerCcModule แล้วหรือยัง)`);
  process.exit(1);
}

for (const mod of modsToInspect) {
  const regEntry = chiefComplaintsRegistry.find(c => c.id === mod.id || c.schemaCode === mod.id || c.id === mod.recordCc);
  if (!regEntry) {
    fail(`โมดูล '${mod.id}' ไม่ได้อยู่ใน CHIEF_COMPLAINTS ของ clinical_knowledge_core.js`);
  } else if (!regEntry.active) {
    fail(`โมดูล '${mod.id}' ยังมีสถานะ active: false ใน clinical_knowledge_core.js (C-AP2)`);
  } else {
    pass(`โมดูล '${mod.id}' (${mod.titleTh}) เปิดใช้งาน active: true ใน clinical_knowledge_core.js เรียบร้อย`);
  }

  if (regEntry && regEntry.isPediatric && typeof preSandbox.resolvePediatricAgeBracket === 'function') {
    const maxAge = regEntry.maxAgeYears || 15;
    const atMax = preSandbox.resolvePediatricAgeBracket(mod.id, maxAge, 'years');
    const overMax = preSandbox.resolvePediatricAgeBracket(mod.id, maxAge + 1, 'years');
    if (atMax?.status !== 'valid' || overMax?.status !== 'over_age') {
      fail(`โมดูลเด็ก '${mod.id}': เกณฑ์อายุสูงสุด (${maxAge} ปี) ไม่รองรับ < หรือ = maxAgeYears (atMax=${atMax?.status}, overMax=${overMax?.status})`);
    } else {
      pass(`โมดูลเด็ก '${mod.id}': รองรับการกรอกข้อมูลที่อายุ <= ${maxAge} ปี (age=${maxAge} -> valid, age=${maxAge + 1} -> over_age) ถูกต้อง 100%`);
    }
    const brackets = Array.isArray(regEntry.ageBrackets) ? regEntry.ageBrackets : [];
    if (brackets.length >= 2) {
      const cutM = brackets[0].maxMonths;
      const atCut = preSandbox.resolvePediatricAgeBracket(mod.id, cutM, 'months');
      const overCut = preSandbox.resolvePediatricAgeBracket(mod.id, cutM + 1, 'months');
      if (atCut?.bracket?.id !== brackets[0].id || overCut?.bracket?.id !== brackets[1].id) {
        fail(`โมดูลเด็ก '${mod.id}': จุดตัดรอยต่อที่ ${cutM} เดือนไม่ถูกต้อง (at=${atCut?.bracket?.id} ควรเป็น '${brackets[0].id}', next=${overCut?.bracket?.id} ควรเป็น '${brackets[1].id}')`);
      } else {
        pass(`โมดูลเด็ก '${mod.id}': จุดตัดรอยต่อช่วงอายุ (≤ ${cutM} เดือน -> '${brackets[0].id}', > ${cutM} เดือน -> '${brackets[1].id}') ถูกต้อง 100%`);
      }
    }
  }

  const requiredFnProps = ['collectIntake', 'hydrateForm', 'isRedFlag', 'evaluateRedFlags', 'updateOutputs'];
  const missingFns = requiredFnProps.filter(fn => typeof mod[fn] !== 'function');
  if (missingFns.length > 0) {
    fail(`โมดูล '${mod.id}' ขาดฟังก์ชันบังคับ: ${missingFns.join(', ')}`);
  }
    if (typeof mod.doctorCcBadgeHtml !== 'string' || !mod.doctorCcBadgeHtml.trim()) {
    fail(`โมดูล '${mod.id}' ขาด doctorCcBadgeHtml (C-AP6)`);
  }

  // Check C-AP9: Doctor Output DOM Binding Contract
  const modScriptItem = allJsContents.find(item => item.rel.startsWith('cc_modules/') && item.code.includes(`'${mod.id}'`));
  if (modScriptItem) {
    const hasRapidDom = modScriptItem.code.includes('rapidTextView');
    const hasNarrDom = modScriptItem.code.includes('narrativeTextView');
    if (!hasRapidDom || !hasNarrDom) {
      fail(`โมดูล '${mod.id}': ขาดการเขียนค่าลง DOM (#rapidTextView, #narrativeTextView) ใน updateOutputs (C-AP9)`);
    } else {
      pass(`โมดูล '${mod.id}': มีการผูกค่าลง DOM (#rapidTextView, #narrativeTextView) สำหรับแพทย์เรียบร้อย (C-AP9)`);
    }

    // Check C-AP10: Dynamic Universal Date/Time inputs must invoke initUniversalDateTimeInputs
    const hasDynamicUniversalDt = /data-universal-(?:date|time)[\s\S]{1,300}createElement|createElement[\s\S]{1,500}data-universal-(?:date|time)/.test(modScriptItem.code);
    if (hasDynamicUniversalDt) {
      if (!modScriptItem.code.includes('initUniversalDateTimeInputs')) {
        fail(`โมดูล '${mod.id}': มีการสร้าง Dynamic Date/Time input แต่ไม่ได้เรียก initUniversalDateTimeInputs() (C-AP10)`);
      } else {
        pass(`โมดูล '${mod.id}': มีการเรียก initUniversalDateTimeInputs() รองรับ Dynamic Date/Time Picker ครบถ้วน (C-AP10)`);
      }
    }

    // Check C-AP12: Standard [Chief Complaint (CC)] header, CC: badge, and ctx CDS lists
    if (!modScriptItem.code.includes('[Chief Complaint (CC)]')) {
      fail(`โมดูล '${mod.id}': ขาดหัวข้อ '[Chief Complaint (CC)]' ใน Rapid Note สำหรับแพทย์ (C-AP12)`);
    } else {
      pass(`โมดูล '${mod.id}': มีหัวข้อ '[Chief Complaint (CC)]' ในรายงานแพทย์ครบถ้วน (C-AP12)`);
    }
    if (targetCcId && mod.id === targetCcId) {
      if (!mod.doctorCcBadgeHtml.includes('CC:')) {
        fail(`โมดูล '${mod.id}': doctorCcBadgeHtml ขาดข้อความ 'CC:' ตามมาตรฐานแบนเนอร์แพทย์ (C-AP12)`);
      } else {
        pass(`โมดูล '${mod.id}': doctorCcBadgeHtml รองรับมาตรฐานแบนเนอร์แพทย์ (C-AP12)`);
      }
    }

    // Check C-AP13: Female LMP/Pregnancy section must start hidden and implement lifecycle hooks
    const fHtmlCheck = mod.formHtml || '';
    if (/FemaleSection|LmpWrapper/i.test(fHtmlCheck)) {
      const hiddenStartRegex = /<[a-z]+[^>]*id=["'][^"']*(?:Female|Lmp)(?:Section|Wrapper)[^"']*["'][^>]*class=["'][^"']*\bhidden\b|<[a-z]+[^>]*class=["'][^"']*\bhidden\b[^>]*id=["'][^"']*(?:Female|Lmp)(?:Section|Wrapper)/i;
      if (!hiddenStartRegex.test(fHtmlCheck)) {
        fail(`โมดูล '${mod.id}': Section คำถาม LMP/สตรี ไม่ได้ใส่คลาส hidden ตั้งแต่ต้นใน formHtml (C-AP13)`);
      } else {
        pass(`โมดูล '${mod.id}': Section คำถาม LMP/สตรี เริ่มต้นด้วย hidden ถูกต้อง (C-AP13)`);
      }
      if (targetCcId && mod.id === targetCcId) {
        const missingLifecycle = ['onTitleChange', 'onSelectForm', 'onActivate', 'resetForm'].filter(fn => typeof mod[fn] !== 'function');
        if (missingLifecycle.length > 0) {
          fail(`โมดูล '${mod.id}': ขาด Lifecycle Hooks สำหรับสลับคำถามสตรี/รีเซ็ตฟอร์ม: ${missingLifecycle.join(', ')} (C-AP13)`);
        } else {
          pass(`โมดูล '${mod.id}': มี Lifecycle Hooks ครบ (${['onTitleChange', 'onSelectForm', 'onActivate', 'resetForm'].join(', ')}) (C-AP13)`);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// GATE 2: PATIENT UI, CSS UNIFORMITY & LANGUAGE ANTI-PATTERN SCANNER
// ---------------------------------------------------------------------------
console.log('\n=== ด่านที่ 2: ตรวจจับ Anti-Patterns ใน UI คนไข้, สีตัวอักษร, ระยะห่าง ml-3 และอักษรแปลกปลอม ===');

// Foreign script regex: Devanagari, Cyrillic, Arabic, Hebrew, Hangul, CJK
const foreignScriptRegex = /[\u0900-\u097F\u0400-\u04FF\u0600-\u06FF\u0590-\u05FF\uAC00-\uD7AF\u4E00-\u9FFF]/;

for (const mod of modsToInspect) {
  const modScriptItem = allJsContents.find(item => item.rel.startsWith('cc_modules/') && item.code.includes(`'${mod.id}'`));
  const modLines = modScriptItem ? countLines(modScriptItem.fullPath) : 0;
  if (modScriptItem && modLines > 2000) {
    fail(`${modScriptItem.rel} มี ${modLines} บรรทัด (เกินเพดาน 2000 บรรทัด)`);
  } else if (modScriptItem) {
    pass(`${modScriptItem.rel}: ${modLines}/2000 บรรทัด`);
  }

  if (modScriptItem) {
    const head5 = modScriptItem.code.split(/\r?\n/).slice(0, 5).join('\n');
    if (head5.includes('SPDX-License-Identifier: Apache-2.0')) {
      pass(`${modScriptItem.rel}: มี Apache-2.0 SPDX License Header ครบถ้วน`);
    } else {
      fail(`${modScriptItem.rel}: ยังไม่พบ 'SPDX-License-Identifier: Apache-2.0' ใน 5 บรรทัดแรก`);
    }
  }

  // Check foreign script characters in module source code (P-AP8)
  if (modScriptItem && foreignScriptRegex.test(modScriptItem.code)) {
    const match = modScriptItem.code.match(foreignScriptRegex);
    fail(`${modScriptItem.rel}: พบอักษรภาษาต่างประเทศแปลกปลอม '${match[0]}' ปะปนในโค้ด (P-AP8)`);
  } else if (modScriptItem) {
    pass(`${modScriptItem.rel}: ไม่พบอักษรภาษาต่างประเทศแปลกปลอม (P-AP8)`);
  }

  const fHtml = mod.formHtml || '';
  if (fHtml.includes('🚩')) fail(`โมดูล '${mod.id}': พบ 🚩 ใน formHtml ฝั่งคนไข้`);
  if (/\(สงสัย[^)]+\)/.test(fHtml)) fail(`โมดูล '${mod.id}': พบ '(สงสัย...)' ใน formHtml ฝั่งคนไข้ (P-AP2)`);
  if (/type\s*=\s*["'](?:date|time)["']/i.test(fHtml)) fail(`โมดูล '${mod.id}': พบ <input type="date|time"> ใน formHtml`);

  // C-AP16: Check balanced <div> nesting inside formHtml so sibling boxes/cards never trap subsequent sections
  const cleanedDivHtml = fHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/="[^"]*"/g, '=""')
    .replace(/='[^']*'/g, "=''");
  const divTokens = cleanedDivHtml.match(/<\/?div\b[^>]*>/gi) || [];
  let divDepth = 0;
  let minDivDepth = 0;
  for (const dt of divTokens) {
    if (dt.startsWith('</')) divDepth--;
    else divDepth++;
    if (divDepth < minDivDepth) minDivDepth = divDepth;
  }
  if (divDepth !== 0 || minDivDepth < 0) {
    fail(`โมดูล '${mod.id}': พบแท็ก <div> / </div> ใน formHtml ไม่สมดุล (endDepth=${divDepth}, minDepth=${minDivDepth}) เสี่ยงกล่องคำถามซ้อนกันผิดชั้น (C-AP16)`);
  } else {
    pass(`โมดูล '${mod.id}': โครงสร้าง <div> / </div> ใน formHtml สมดุลครบถ้วน 100% (C-AP16)`);
  }

  // Strict UI Uniformity Check on selectable-card labels (C-AP1) when verifying specific target CC
  if (targetCcId && mod.id === targetCcId) {
    const labelBlocks = fHtml.match(/<label\b[^>]*selectable-card[\s\S]*?<\/label>/gi) || [];
    if (labelBlocks.length === 0) {
      fail(`โมดูล '${mod.id}': ไม่พบ <label class="selectable-card ..."> ใน formHtml`);
    } else {
      let colorViolations = 0;
      let spacingViolations = 0;
      const forbiddenOptionColors = /\btext-(?:rose|red|amber|emerald|orange)-[56789]00\b/;

      for (const lb of labelBlocks) {
        if (forbiddenOptionColors.test(lb)) {
          colorViolations++;
          console.error(`   ↳ พบสีต้องห้ามในตัวเลือกคนไข้ (ต้องใช้ text-slate-800/500 เท่านั้น): ${lb.slice(0, 120)}...`);
        }
        if (!/\bml-(?:2|2\.5|3)\b|\bgap-(?:2|2\.5|3)\b|\bspace-x-(?:2|2\.5|3)\b/.test(lb)) {
          spacingViolations++;
          console.error(`   ↳ ขาดระยะห่าง ml-3 ระหว่าง input กับข้อความตัวเลือก: ${lb.slice(0, 120)}...`);
        }
      }

      if (colorViolations === 0) {
        pass(`โมดูล '${mod.id}': ตัวเลือกคำตอบทั้ง ${labelBlocks.length} ข้อ ใช้สีมาตรฐานเดียวกัน (ไม่มีสีแดง/เขียว/ส้มปะปน — C-AP1)`);
      } else {
        fail(`โมดูล '${mod.id}': พบตัวเลือกคำตอบใช้สีผิดมาตรฐาน ${colorViolations} จุด (C-AP1)`);
      }

      if (spacingViolations === 0) {
        pass(`โมดูล '${mod.id}': ตัวเลือกคำตอบทั้ง ${labelBlocks.length} ข้อ มีระยะห่าง ml-3 สบายตาครบถ้วน (C-AP1)`);
      } else {
        fail(`โมดูล '${mod.id}': พบตัวเลือกคำตอบขาดระยะห่าง ml-3 จำนวน ${spacingViolations} จุด (C-AP1)`);
      }
    }
  }

  // C-AP22: Pain radiation sub-panels must separate distinct body cavities (chest vs abdomen) and offer "อื่นๆ" escape hatch
  if (/id=["'][^"']*RadiationSub["']/i.test(fHtml) || /name=["'][^"']*(?:RadLoc|PainRad)[^"']*["']/i.test(fHtml)) {
    const radStartIdx = fHtml.search(/id=["'][^"']*RadiationSub["']|ระบุบริเวณที่ปวดร้าว|อาการปวดร้าว|ร้าวไปตำแหน่งอื่น/i);
    const cardEndRel = radStartIdx >= 0 ? fHtml.slice(radStartIdx).search(/<!--\s*CARD/i) : -1;
    const radSliceLen = cardEndRel > 0 ? Math.min(8000, cardEndRel) : 8000;
    const radBlock = radStartIdx >= 0 ? fHtml.slice(radStartIdx, radStartIdx + radSliceLen) : '';
    const radBundled = /หน้าอก[^<"]{0,35}หน้าท้อง|หน้าท้อง[^<"]{0,35}หน้าอก/.test(radBlock);
    const radHasOther = /rad_other|ร้าวไปอื่นๆ|อื่นๆ/.test(radBlock);
    if (radBundled) {
      fail(`โมดูล '${mod.id}': ตัวเลือกปวดร้าวมัดรวมหน้าอกและหน้าท้องไว้ในข้อเดียวกัน (ควรแยกคนละข้อตาม C-AP22)`);
    } else if (!radHasOther) {
      fail(`โมดูล '${mod.id}': หมวดปวดร้าวขาดตัวเลือก "อื่นๆ" สำหรับระบุตำแหน่งเพิ่มเติม (C-AP22)`);
    } else {
      pass(`โมดูล '${mod.id}': หมวดปวดร้าวแยกตำแหน่งชัดเจนและมีตัวเลือก 'อื่นๆ' (C-AP22)`);
    }
  }
}

// ---------------------------------------------------------------------------
// GATE 3 & GATE 4: SEED CASES, RED FLAGS & FULL ROUND-TRIP HYDRATION
// ---------------------------------------------------------------------------
console.log('\n=== ด่านที่ 3 & 4: ทดสอบ Seed Cases, Red Flags Coverage และ Full Round-Trip Save/Hydrate ===');

for (const mod of modsToInspect) {
  const seeds = Array.isArray(mod.seedPatients) ? mod.seedPatients : [];
  const minSeeds = targetCcId ? 4 : 3;
  if (seeds.length < minSeeds) {
    fail(`โมดูล '${mod.id}': มีเคสจำลองเพียง ${seeds.length} เคส (ต้องมีอย่างน้อย ${minSeeds} เคส)`);
    continue;
  }

  let redFlagPositiveCases = 0;
  let redFlagNegativeCases = 0;
  let badRedFlagShape = 0;

  for (const sp of seeds) {
    const rfs = mod.evaluateRedFlags(sp) || [];
    if (rfs.length > 0) redFlagPositiveCases++;
    else redFlagNegativeCases++;

    for (const rf of rfs) {
      if (!rf.key || !rf.textTh || !rf.risk) {
        badRedFlagShape++;
      }
    }
  }

  if (redFlagPositiveCases > 0) {
    pass(`โมดูล '${mod.id}': มีเคสจำลองที่กระตุ้น Red Flags จำนวน ${redFlagPositiveCases}/${seeds.length} เคส (Low-risk: ${redFlagNegativeCases} เคส)`);
  } else {
    fail(`โมดูล '${mod.id}': ไม่มีเคสจำลองใดกระตุ้น Red Flag เลย`);
  }

  if (badRedFlagShape > 0) {
    fail(`โมดูล '${mod.id}': พบ Red Flag ที่มี key, textTh หรือ risk ว่างเปล่า จำนวน ${badRedFlagShape} รายการ`);
  }

  if (targetCcId && mod.id === targetCcId) {
    const domEls = {};
    const makeEl = () => {
      const classes = new Set(['hidden']);
      return {
        value: '', textContent: '', innerHTML: '',
        classList: {
          toggle: (c, f) => (typeof f === 'boolean' ? (f ? classes.add(c) : classes.delete(c)) : (classes.has(c) ? classes.delete(c) : classes.add(c))),
          add: (...cs) => cs.forEach(c => classes.add(c)),
          remove: (...cs) => cs.forEach(c => classes.delete(c)),
          contains: c => classes.has(c)
        }
      };
    };
    const prevDoc = preSandbox.document;
    preSandbox.document = {
      getElementById: id => (domEls[id] || (domEls[id] = makeEl())),
      querySelector: () => null,
      querySelectorAll: () => []
    };
    try {
      const sampleMale = seeds.find(s => s.gender === 'ชาย') || Object.assign({}, seeds[0], { gender: 'ชาย' });
      const sampleClone = JSON.parse(JSON.stringify(sampleMale));
      const outRes = mod.updateOutputs(sampleClone);
      const rapidVal = domEls.rapidTextView?.value || outRes?.rapid || '';
      if (!rapidVal.startsWith('[Chief Complaint (CC)]')) {
        fail(`โมดูล '${mod.id}': ผลลัพธ์จาก updateOutputs() ไม่ได้ขึ้นต้นด้วย '[Chief Complaint (CC)]' (C-AP12)`);
      } else if (rapidVal.includes('• ประวัติสตรี:')) {
        fail(`โมดูล '${mod.id}': Rapid Note ของผู้ป่วยชายยังมีบรรทัด '• ประวัติสตรี:' แสดงออกมา (C-AP13)`);
      } else {
        pass(`โมดูล '${mod.id}': updateOutputs() สร้าง [Chief Complaint (CC)] และกรองเพศชายถูกต้อง 100% (C-AP12/C-AP13)`);
      }

      // C-AP14 & C-AP15: Validate all seed patients of targetCcId for raw English enum leaks & missing anatomical injury output
      const rawEnumLeaks = [];
      const missingLocationCases = [];
      const skippedRawKeys = new Set([
        'id', 'queue_number', 'hn', 'name', 'chief_complaint', 'chief_complaint_title',
        'timestamp', 'durationUnit', 'status', 'hospRecordStatus', 'otherSymptomsFree',
        'drugAllergy', 'currentMeds', 'underlying', 'gender', 'preservedDoctorNotes',
        'rapidHpi', 'narrativeHpi', 'medicalJson'
      ]);
      const freeTextKeySuffixRe = /(?:Text|Detail|Device|Height|Surface|Place|Source|Duration|Date|Time|Meds|Allergy|Note|Notes|Name|Age|Val|Year|Month|Day)$/i;
      const isEnumVal = v => typeof v === 'string' && /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(v) && v.length >= 2 && !['na', 'er', 'iv', 'im', 'po', 'ng', 'ct', 'ekg', 'ecg', 'cpr', 'gcs', 'lmp', 'npo', 'esi'].includes(v);

      for (const sp of seeds) {
        if (domEls.rapidTextView) domEls.rapidTextView.value = '';
        if (domEls.narrativeTextView) domEls.narrativeTextView.value = '';
        const spClone = JSON.parse(JSON.stringify(sp));
        const spRes = mod.updateOutputs(spClone);
        const spRapid = domEls.rapidTextView?.value || spRes?.rapid || '';
        const spNarr = domEls.narrativeTextView?.value || spRes?.narrative || '';
        const hpiBlock = spRapid.split('[Past Medical History')[0] || spRapid;

        // C-AP14: Check snake_case & lowercase enum keys on choice fields not printed raw in HPI/Narrative
        const enumVals = new Set();
        for (const [k, val] of Object.entries(sp)) {
          if (skippedRawKeys.has(k) || freeTextKeySuffixRe.test(k)) continue;
          const arr = Array.isArray(val) ? val : [val];
          for (const item of arr) {
            if (isEnumVal(item)) enumVals.add(item);
          }
        }
        for (const ev of enumVals) {
          const isSnake = ev.includes('_');
          const tokenRe = isSnake
            ? new RegExp(`(?:^|[^a-zA-Z0-9_])${ev}(?:$|[^a-zA-Z0-9_])`)
            : new RegExp(`(?:^|:\\s*|คือ\\s*|,\\s*|\\(\\s*)${ev}(?:\\s*$|\\s*,|\\s*\\)|\\s*\\n)`);
          if (tokenRe.test(hpiBlock) || tokenRe.test(spNarr)) {
            rawEnumLeaks.push(`${sp.id}:${ev}`);
          }
        }

        // C-AP15: If any Trauma parent anatomy flag is true, rapid/narrative must display location & not fallback to empty injury
        const hasParentLoc = Object.entries(sp).some(([k, v]) => v === true && /Parent(?:HeadFace|Neck|Chest|Abdomen|UpperExtremity|LowerExtremity|Other)$/.test(k));
        if (hasParentLoc) {
          const hasFallbackEmpty = /ไม่มีบาดแผลภายนอกชัดเจน|ไม่ได้ระบุตำแหน่ง/.test(hpiBlock) || /ไม่มีบาดแผลภายนอกชัดเจน|ไม่ได้ระบุตำแหน่ง/.test(spNarr);
          const hasLocLine = /ตำแหน่งบาดเจ็บ(?:และชนิดการบาดเจ็บ)?:\s*\S+/.test(hpiBlock) || /ตรวจพบตำแหน่งบาดเจ็บ/.test(spNarr);
          if (hasFallbackEmpty || !hasLocLine) {
            missingLocationCases.push(sp.id);
          }
        }
      }

      if (rawEnumLeaks.length > 0) {
        fail(`โมดูล '${mod.id}': พบค่าตัวแปรภาษาอังกฤษแบบระบบหลุดลงรายงานแพทย์ (${rawEnumLeaks.join(', ')}) (C-AP14)`);
      } else {
        pass(`โมดูล '${mod.id}': รายงานแพทย์แปลงค่าตัวเลือกทุกข้อเป็นภาษาไทยกระชับ ไม่มี enum ดิบหลุด (C-AP14)`);
      }

      if (missingLocationCases.length > 0) {
        fail(`โมดูล '${mod.id}': เคสที่มีการเลือกตำแหน่งบาดเจ็บ (${missingLocationCases.join(', ')}) ไม่แสดงตำแหน่ง/ชนิดบาดเจ็บในรายงานแพทย์ (C-AP15)`);
      } else {
        pass(`โมดูล '${mod.id}': ตำแหน่งบาดเจ็บและลักษณะบาดเจ็บแสดงผลครบถ้วนในรายงานแพทย์ (C-AP15)`);
      }

      const htmlStr = mod.formHtml || '';
      if (htmlStr.includes('ด้าน / ข้าง') && htmlStr.includes('ลักษณะบาดเจ็บ')) {
        const crunchedInline = /ด้าน\s*\/\s*ข้าง[\s\S]{0,600}\|\s*<\/span>[\s\S]{0,120}ลักษณะบาดเจ็บ/.test(htmlStr);
        if (crunchedInline) {
          fail(`โมดูล '${mod.id}': ช่อง 'ด้าน / ข้าง' และ 'ลักษณะบาดเจ็บ' วางชิดกันในแถวเดียวเกินไป (ควรแยกบรรทัด/เว้นระยะตาม C-AP15)`);
        } else {
          pass(`โมดูล '${mod.id}': แยกแถว 'ด้าน / ข้าง' ออกจาก 'ลักษณะบาดเจ็บ' ชัดเจน (C-AP15)`);
        }
      }

      const evalRfs = mod.evaluateRedFlags(seeds[0]);
      if (!Array.isArray(evalRfs)) {
        fail(`โมดูล '${mod.id}': evaluateRedFlags(patient) ไม่ได้คืนค่าเป็น Array`);
      } else {
        pass(`โมดูล '${mod.id}': evaluateRedFlags(seeds[0]) ประเมินสัญญาณเตือนวิกฤตได้ถูกต้อง (${evalRfs.length} รายการ)`);
      }

      if (typeof mod.onTitleChange === 'function' && /FemaleSection|LmpWrapper/i.test(mod.formHtml || '')) {
        const femaleMatch = (mod.formHtml || '').match(/id=["']([^"']*(?:Female|Lmp)(?:Section|Wrapper))["']/i);
        const femaleSecId = femaleMatch ? femaleMatch[1] : null;
        if (femaleSecId) {
          mod.onTitleChange({ title: 'นาง (Mrs.)', isFemale: true });
          const shownForFemale = !preSandbox.document.getElementById(femaleSecId).classList.contains('hidden');
          mod.onTitleChange({ title: 'นาย (Mr.)', isFemale: false });
          const hiddenForMale = preSandbox.document.getElementById(femaleSecId).classList.contains('hidden');
          if (!shownForFemale || !hiddenForMale) {
            fail(`โมดูล '${mod.id}': onTitleChange() สลับการซ่อน/แสดง #${femaleSecId} ไม่ถูกต้อง (หญิง=${shownForFemale}, ชาย=${hiddenForMale}) (C-AP13)`);
          } else {
            pass(`โมดูล '${mod.id}': ทดสอบ Runtime onTitleChange('นาย' vs 'นาง') ซ่อน/แสดง #${femaleSecId} ถูกต้อง 100% (C-AP13)`);
          }
        }
      }
    } finally {
      preSandbox.document = prevDoc;
    }
  }

  // C-AP21: Pertinent Positives / Negatives must be multi-line sub-bullets, non-duplicated with top HPI, and unambiguously negated
  const prevC21Doc = preSandbox.document;
  const c21DomEls = {};
  const makeC21El = () => ({
    value: '', textContent: '', innerHTML: '',
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } }
  });
  preSandbox.document = {
    getElementById: id => (c21DomEls[id] || (c21DomEls[id] = makeC21El())),
    querySelector: () => null,
    querySelectorAll: () => []
  };
  try {
    const cap21Violations = [];
    for (const sp of seeds) {
      if (c21DomEls.rapidTextView) c21DomEls.rapidTextView.value = '';
      const spClone = JSON.parse(JSON.stringify(sp));
      const spRes = mod.updateOutputs(spClone);
      const spRapid = c21DomEls.rapidTextView?.value || spRes?.rapid || spClone.rapidHpi || '';
      const hpiText = (spRapid.match(/\[History of Present Illness[\s\S]*?(?=\n\[|$)/) || [spRapid])[0];
      if (/• Pertinent (?:Positives|Negatives):[^\n]*\S/.test(hpiText)) {
        cap21Violations.push(`${sp.id}: Pertinent Positives/Negatives ไม่อยู่ในรูป bullet แยกบรรทัด`);
      }
      const topHpi = (hpiText.match(/^([\s\S]*?)(?=\n• Pertinent Positives:|$)/) || [''])[0];
      const freeTxt = String(sp.otherSymptomsFree || '').trim();
      for (const blockRe of [/• Pertinent Positives:\s*\n([\s\S]*?)(?=\n• Pertinent Negatives:|$)/, /• Pertinent Negatives:\s*\n([\s\S]*?)$/]) {
        const m = hpiText.match(blockRe);
        if (!m) continue;
        const items = m[1].split('\n').map(l => l.replace(/^\s*[-*]\s*/, '').trim()).filter(Boolean);
        for (const item of items) {
          if (item.length >= 10 && !item.includes('ไม่ได้ระบุ') && item !== freeTxt && topHpi.includes(item)) {
            cap21Violations.push(`${sp.id}: ข้อมูลซ้ำซ้อนกับส่วนต้น HPI ("${item.slice(0, 45)}")`);
          }
        }
      }
      const negBlock = hpiText.match(/• Pertinent Negatives:\s*\n([\s\S]*?)$/);
      if (negBlock) {
        const negItems = negBlock[1].split('\n').map(l => l.replace(/^\s*[-*]\s*/, '').trim()).filter(Boolean);
        for (const nItem of negItems) {
          if (!nItem.includes('ไม่ได้ระบุ') && /^(?:มี|แขนขาอ่อนแรง|กลืนลำบาก|ปวด|อาเจียน|ถ่าย|เสียงวิ้ง|การได้ยินลดลง)/.test(nItem) && !/(?:ไม่|ปฏิเสธ|ปกติ)/.test(nItem)) {
            cap21Violations.push(`${sp.id}: ข้อความปฏิเสธขาดคำปฏิเสธชัดเจน ("${nItem.slice(0, 45)}")`);
          }
        }
      }
    }
    if (cap21Violations.length > 0) {
      fail(`โมดูล '${mod.id}': รายงานแพทย์ละเมิดมาตรฐานความสะอาด/bullet/การปฏิเสธ (${cap21Violations.slice(0, 3).join('; ')}) (C-AP21)`);
    } else {
      pass(`โมดูล '${mod.id}': รายงานแพทย์จัด bullet แยกบรรทัด ไม่มีข้อความซ้ำซ้อน HPI และปฏิเสธชัดเจน (C-AP21)`);
    }
  } finally {
    preSandbox.document = prevC21Doc;
  }
}

// ---------------------------------------------------------------------------
// GATE 5: MANDATORY 4-DIMENSION CORE GUARD TDD & READ-ONLY AUDIT
// ---------------------------------------------------------------------------
console.log('\n=== ด่านที่ 5: รันชุดทดสอบระบบหลักครบ 4 มิติและออกรายงาน Audit (scripts/audit.js) ===');

try {
  const auditOutput = execSync('node scripts/audit.js', { cwd: ROOT, encoding: 'utf8' });
  console.log(auditOutput.trim());
  pass('ผ่านด่านตรวจระบบหลัก 4 มิติ (tests/core_guard_test.js) และ Read-Only Audit (scripts/audit.js) สมบูรณ์ 100%!');
} catch (err) {
  console.error((err.stdout || '') + '\n' + (err.stderr || err.message || ''));
  fail('การรัน node scripts/audit.js ไม่ผ่าน!');
}

console.log('\n====================================================================');
if (failures === 0) {
  console.log(`🎉 VERIFICATION GATE PASSED 100% (PASS: ${passes} | FAIL: 0)`);
  process.exit(0);
} else {
  console.error(`🚨 VERIFICATION GATE FAILED (PASS: ${passes} | FAIL: ${failures})`);
  process.exit(1);
}
