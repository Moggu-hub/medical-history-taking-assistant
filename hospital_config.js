// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// =========================================================================
// HOSPITAL / FACILITY BRANDING CONFIG & RUNTIME HOOKS: hospital_config.js
// แยกชื่อโรงพยาบาลเริ่มต้นออกจากข้อความรายงานและ UI เพื่อกำหนดค่าได้จาก .env
// =========================================================================

const DEFAULT_HOSPITAL_CONFIG = Object.freeze({
  nameEn: 'Ratchaburi Hospital',
  nameTh: 'โรงพยาบาลราชบุรี',
  shortNameTh: 'รพ.ราชบุรี',
  departmentTh: 'ห้องฉุกเฉิน'
});

function normalizeHospitalConfig(raw) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const pick = (v, fallback) => {
    const s = (v !== undefined && v !== null) ? String(v).trim() : '';
    return s || fallback;
  };
  return {
    nameEn: pick(src.nameEn ?? src.HOSPITAL_NAME_EN, DEFAULT_HOSPITAL_CONFIG.nameEn),
    nameTh: pick(src.nameTh ?? src.HOSPITAL_NAME_TH, DEFAULT_HOSPITAL_CONFIG.nameTh),
    shortNameTh: pick(src.shortNameTh ?? src.HOSPITAL_SHORT_NAME_TH, DEFAULT_HOSPITAL_CONFIG.shortNameTh),
    departmentTh: pick(src.departmentTh ?? src.HOSPITAL_DEPARTMENT_TH, DEFAULT_HOSPITAL_CONFIG.departmentTh)
  };
}

function readInitialHospitalConfig() {
  const g = typeof window !== 'undefined' ? window : globalThis;
  if (g && g.__ER_HOSPITAL_CONFIG__) {
    return normalizeHospitalConfig(g.__ER_HOSPITAL_CONFIG__);
  }
  if (typeof process !== 'undefined' && process && process.env) {
    return normalizeHospitalConfig(process.env);
  }
  return { ...DEFAULT_HOSPITAL_CONFIG };
}

let activeHospitalConfig = readInitialHospitalConfig();

function getHospitalConfig() {
  const g = typeof window !== 'undefined' ? window : globalThis;
  if (g && g.__ER_HOSPITAL_CONFIG__ && !g.__ER_HOSPITAL_CONFIG__.__syncedFromSetter) {
    activeHospitalConfig = normalizeHospitalConfig(g.__ER_HOSPITAL_CONFIG__);
  }
  return { ...activeHospitalConfig };
}

function setHospitalConfig(nextCfg) {
  activeHospitalConfig = normalizeHospitalConfig({ ...activeHospitalConfig, ...(nextCfg || {}) });
  const g = typeof window !== 'undefined' ? window : globalThis;
  if (g) {
    g.__ER_HOSPITAL_CONFIG__ = { ...activeHospitalConfig, __syncedFromSetter: true };
  }
  return { ...activeHospitalConfig };
}

function getHospitalNameEn() { return getHospitalConfig().nameEn; }
function getHospitalNameTh() { return getHospitalConfig().nameTh; }
function getHospitalShortNameTh() { return getHospitalConfig().shortNameTh; }
function getHospitalDepartmentTh() { return getHospitalConfig().departmentTh; }

function isCustomHospitalConfig() {
  const cfg = getHospitalConfig();
  return cfg.nameEn !== DEFAULT_HOSPITAL_CONFIG.nameEn
    || cfg.nameTh !== DEFAULT_HOSPITAL_CONFIG.nameTh
    || cfg.shortNameTh !== DEFAULT_HOSPITAL_CONFIG.shortNameTh;
}

function applyHospitalNameToText(text) {
  if (typeof text !== 'string' || !text || !isCustomHospitalConfig()) return text;
  const cfg = getHospitalConfig();
  let out = text;
  if (cfg.nameEn !== DEFAULT_HOSPITAL_CONFIG.nameEn) {
    out = out.split(DEFAULT_HOSPITAL_CONFIG.nameEn).join(cfg.nameEn);
  }
  if (cfg.nameTh !== DEFAULT_HOSPITAL_CONFIG.nameTh) {
    out = out.split(DEFAULT_HOSPITAL_CONFIG.nameTh).join(cfg.nameTh);
  }
  if (cfg.shortNameTh !== DEFAULT_HOSPITAL_CONFIG.shortNameTh) {
    out = out.split(DEFAULT_HOSPITAL_CONFIG.shortNameTh).join(cfg.shortNameTh);
  }
  return out;
}

function applyHospitalNameToMedicalJson(obj) {
  if (!obj || typeof obj !== 'object' || !isCustomHospitalConfig()) return obj;
  const cfg = getHospitalConfig();
  if (obj.encounter && typeof obj.encounter === 'object') {
    if (obj.encounter.hospital_site === DEFAULT_HOSPITAL_CONFIG.nameEn) {
      obj.encounter.hospital_site = cfg.nameEn;
    }
    if (obj.encounter.hospital === DEFAULT_HOSPITAL_CONFIG.nameEn) {
      obj.encounter.hospital = cfg.nameEn;
    } else if (obj.encounter.hospital === DEFAULT_HOSPITAL_CONFIG.nameTh) {
      obj.encounter.hospital = cfg.nameTh;
    }
  }
  if (obj.hospital === DEFAULT_HOSPITAL_CONFIG.nameTh) {
    obj.hospital = cfg.nameTh;
  } else if (obj.hospital === DEFAULT_HOSPITAL_CONFIG.nameEn) {
    obj.hospital = cfg.nameEn;
  }
  if (obj.clinical_symptoms && typeof obj.clinical_symptoms === 'object') {
    if (Array.isArray(obj.clinical_symptoms.pertinent_positives)) {
      obj.clinical_symptoms.pertinent_positives = obj.clinical_symptoms.pertinent_positives.map(applyHospitalNameToText);
    }
    if (Array.isArray(obj.clinical_symptoms.pertinent_negatives)) {
      obj.clinical_symptoms.pertinent_negatives = obj.clinical_symptoms.pertinent_negatives.map(applyHospitalNameToText);
    }
  }
  return obj;
}

function wrapCcModuleHospitalBranding(mod) {
  if (!mod || typeof mod !== 'object' || typeof mod.updateOutputs !== 'function') return;
  if (mod.updateOutputs.__hospitalHookWrapped) return;
  const origUpdateOutputs = mod.updateOutputs;
  const wrappedUpdateOutputs = function (patient) {
    const out = origUpdateOutputs.call(this, patient);
    if (!isCustomHospitalConfig()) return out;

    const p = patient || {};
    if (typeof p.rapidHpi === 'string') p.rapidHpi = applyHospitalNameToText(p.rapidHpi);
    if (typeof p.narrativeHpi === 'string') p.narrativeHpi = applyHospitalNameToText(p.narrativeHpi);
    if (Array.isArray(p.pertinentPositives)) p.pertinentPositives = p.pertinentPositives.map(applyHospitalNameToText);
    if (Array.isArray(p.pertinentNegatives)) p.pertinentNegatives = p.pertinentNegatives.map(applyHospitalNameToText);
    if (p.medicalJson && typeof p.medicalJson === 'object') applyHospitalNameToMedicalJson(p.medicalJson);

    if (out && typeof out === 'object') {
      if (typeof out.rapid === 'string') out.rapid = applyHospitalNameToText(out.rapid);
      if (typeof out.narrative === 'string') out.narrative = applyHospitalNameToText(out.narrative);
      if (Array.isArray(out.positives)) out.positives = out.positives.map(applyHospitalNameToText);
      if (Array.isArray(out.negatives)) out.negatives = out.negatives.map(applyHospitalNameToText);
      if (out.json && typeof out.json === 'object') applyHospitalNameToMedicalJson(out.json);
    }

    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      const rapidEl = document.getElementById('rapidTextView');
      const narrEl = document.getElementById('narrativeTextView');
      const jsonEl = document.getElementById('jsonViewer');
      if (rapidEl && typeof rapidEl.value === 'string' && rapidEl.value) {
        rapidEl.value = applyHospitalNameToText(rapidEl.value);
      }
      if (narrEl && typeof narrEl.value === 'string' && narrEl.value) {
        narrEl.value = applyHospitalNameToText(narrEl.value);
      }
      if (jsonEl && typeof jsonEl.textContent === 'string' && jsonEl.textContent) {
        if (p.medicalJson && typeof p.medicalJson === 'object') {
          jsonEl.textContent = JSON.stringify(p.medicalJson, null, 2);
        } else {
          jsonEl.textContent = applyHospitalNameToText(jsonEl.textContent);
        }
      }
    }
    return out;
  };
  wrappedUpdateOutputs.__hospitalHookWrapped = true;
  mod.updateOutputs = wrappedUpdateOutputs;
}

function escapeRegExpForHospital(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripCustomHospitalNamesFromText(text) {
  if (typeof text !== 'string' || !text) return text;
  const cfg = getHospitalConfig();
  let out = text;
  const candidates = [cfg.nameEn, cfg.nameTh, cfg.shortNameTh]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  for (const name of candidates) {
    const re = new RegExp(escapeRegExpForHospital(name), 'gi');
    out = out.replace(re, '');
  }
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

function applyHospitalBrandingToDom(root) {
  if (typeof document === 'undefined' || !isCustomHospitalConfig()) return;
  const targetRoot = root || document.body;
  if (!targetRoot) return;

  if (typeof document.createTreeWalker === 'function') {
    const skipTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);
    const walker = document.createTreeWalker(targetRoot, 4 /* NodeFilter.SHOW_TEXT */);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentNode;
      if (!parent || skipTags.has(parent.nodeName) || parent.id === 'jsonViewer') continue;
      if (node.nodeValue && (
        node.nodeValue.includes(DEFAULT_HOSPITAL_CONFIG.nameEn) ||
        node.nodeValue.includes(DEFAULT_HOSPITAL_CONFIG.nameTh) ||
        node.nodeValue.includes(DEFAULT_HOSPITAL_CONFIG.shortNameTh)
      )) {
        nodes.push(node);
      }
    }
    for (const n of nodes) {
      n.nodeValue = applyHospitalNameToText(n.nodeValue);
    }
  }

  if (typeof targetRoot.querySelectorAll === 'function') {
    targetRoot.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      const ph = el.getAttribute('placeholder');
      if (ph) {
        const updated = applyHospitalNameToText(ph);
        if (updated !== ph) el.setAttribute('placeholder', updated);
      }
    });
  }
}

let hospitalRuntimeHooksInstalled = false;

function installHospitalConfigRuntimeHooks() {
  if (typeof CC_MODULES !== 'undefined' && CC_MODULES && typeof CC_MODULES === 'object') {
    new Set(Object.values(CC_MODULES)).forEach(mod => wrapCcModuleHospitalBranding(mod));
  }

  if (hospitalRuntimeHooksInstalled) return;
  hospitalRuntimeHooksInstalled = true;

  try {
    if (typeof buildFallbackMedicalJson === 'function' && !buildFallbackMedicalJson.__hospitalHookWrapped) {
      const _origFallback = buildFallbackMedicalJson;
      const wrappedFallback = function (patient) {
        const res = _origFallback.apply(this, arguments);
        return applyHospitalNameToMedicalJson(res);
      };
      wrappedFallback.__hospitalHookWrapped = true;
      buildFallbackMedicalJson = wrappedFallback;
    }
  } catch (_) {}

  try {
    if (typeof updateDoctorTextAndJsonOutputs === 'function' && !updateDoctorTextAndJsonOutputs.__hospitalHookWrapped) {
      const _origDocOut = updateDoctorTextAndJsonOutputs;
      const wrappedDocOut = function (patient) {
        const res = _origDocOut.apply(this, arguments);
        if (!isCustomHospitalConfig()) return res;
        if (patient) {
          if (typeof patient.rapidHpi === 'string') patient.rapidHpi = applyHospitalNameToText(patient.rapidHpi);
          if (typeof patient.narrativeHpi === 'string') patient.narrativeHpi = applyHospitalNameToText(patient.narrativeHpi);
          if (patient.medicalJson) applyHospitalNameToMedicalJson(patient.medicalJson);
        }
        if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
          const rapidEl = document.getElementById('rapidTextView');
          const narrEl = document.getElementById('narrativeTextView');
          const jsonEl = document.getElementById('jsonViewer');
          if (rapidEl && rapidEl.value) {
            const nextRapid = applyHospitalNameToText(rapidEl.value);
            if (nextRapid !== rapidEl.value) rapidEl.value = nextRapid;
          }
          if (narrEl && narrEl.value) {
            const nextNarr = applyHospitalNameToText(narrEl.value);
            if (nextNarr !== narrEl.value) narrEl.value = nextNarr;
          }
          if (jsonEl && jsonEl.textContent) {
            const jTxt = jsonEl.textContent;
            if (jTxt.includes(DEFAULT_HOSPITAL_CONFIG.nameEn) || jTxt.includes(DEFAULT_HOSPITAL_CONFIG.nameTh) || jTxt.includes(DEFAULT_HOSPITAL_CONFIG.shortNameTh)) {
              jsonEl.textContent = (patient && patient.medicalJson)
                ? JSON.stringify(patient.medicalJson, null, 2)
                : applyHospitalNameToText(jTxt);
            }
          }
        }
        return res;
      };
      wrappedDocOut.__hospitalHookWrapped = true;
      updateDoctorTextAndJsonOutputs = wrappedDocOut;
    }
  } catch (_) {}

  try {
    if (typeof stripPdpaFromSummary === 'function' && !stripPdpaFromSummary.__hospitalHookWrapped) {
      const _origStrip = stripPdpaFromSummary;
      const wrappedStrip = function (rawSummary, patient) {
        return stripCustomHospitalNamesFromText(_origStrip.apply(this, arguments));
      };
      wrappedStrip.__hospitalHookWrapped = true;
      stripPdpaFromSummary = wrappedStrip;
    }
  } catch (_) {}

  try {
    if (typeof extractPatientClinicalPayload === 'function' && !extractPatientClinicalPayload.__hospitalHookWrapped) {
      const _origExtract = extractPatientClinicalPayload;
      const wrappedExtract = function (patient, clinicalTextSummary) {
        const cleanedSummary = stripCustomHospitalNamesFromText(clinicalTextSummary || '');
        const res = _origExtract.call(this, patient, cleanedSummary);
        return stripCustomHospitalNamesFromText(res);
      };
      wrappedExtract.__hospitalHookWrapped = true;
      extractPatientClinicalPayload = wrappedExtract;
    }
  } catch (_) {}

  try {
    if (typeof auditPdpaStripping === 'function' && !auditPdpaStripping.__hospitalHookWrapped) {
      const _origAudit = auditPdpaStripping;
      const wrappedAudit = function (extractedText, patient) {
        const res = _origAudit.apply(this, arguments);
        if (extractedText) {
          const cfg = getHospitalConfig();
          const hasCustomLeak = [cfg.nameEn, cfg.nameTh, cfg.shortNameTh]
            .filter(Boolean)
            .some(n => new RegExp(escapeRegExpForHospital(n), 'i').test(extractedText));
          if (hasCustomLeak && !res.leaks.includes('ชื่อโรงพยาบาล')) {
            res.leaks.push('ชื่อโรงพยาบาล');
            res.clean = false;
          }
        }
        return res;
      };
      wrappedAudit.__hospitalHookWrapped = true;
      auditPdpaStripping = wrappedAudit;
    }
  } catch (_) {}
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('DOMContentLoaded', () => {
    installHospitalConfigRuntimeHooks();
    applyHospitalBrandingToDom();
  });
}

if (typeof window !== 'undefined') {
  window.DEFAULT_HOSPITAL_CONFIG = DEFAULT_HOSPITAL_CONFIG;
  window.getHospitalConfig = getHospitalConfig;
  window.setHospitalConfig = setHospitalConfig;
  window.getHospitalNameEn = getHospitalNameEn;
  window.getHospitalNameTh = getHospitalNameTh;
  window.getHospitalShortNameTh = getHospitalShortNameTh;
  window.getHospitalDepartmentTh = getHospitalDepartmentTh;
  window.isCustomHospitalConfig = isCustomHospitalConfig;
  window.applyHospitalNameToText = applyHospitalNameToText;
  window.applyHospitalNameToMedicalJson = applyHospitalNameToMedicalJson;
  window.wrapCcModuleHospitalBranding = wrapCcModuleHospitalBranding;
  window.applyHospitalBrandingToDom = applyHospitalBrandingToDom;
  window.installHospitalConfigRuntimeHooks = installHospitalConfigRuntimeHooks;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_HOSPITAL_CONFIG,
    normalizeHospitalConfig,
    getHospitalConfig,
    setHospitalConfig,
    getHospitalNameEn,
    getHospitalNameTh,
    getHospitalShortNameTh,
    getHospitalDepartmentTh,
    isCustomHospitalConfig,
    applyHospitalNameToText,
    applyHospitalNameToMedicalJson,
    wrapCcModuleHospitalBranding,
    applyHospitalBrandingToDom,
    installHospitalConfigRuntimeHooks
  };
}
