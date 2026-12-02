#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Pittayut Jansutjawan (Moggu-hub) - Licensed under Apache License 2.0 (see LICENSE)
// ============================================================================
// tests/feedback_and_backend_test.js
// Stage 1 (User Feedback System + Admin Table + Safe TTL) &
// Stage 2 (Dual-Engine SQLite/Postgres REST API Server Integration Tests)
// ============================================================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const assert = require('assert');
const { createApiServer } = require('../server/api_server');

const ROOT = path.resolve(__dirname, '..');

function makeDomNode(tag, attrs = {}) {
  const classes = new Set(String(attrs.class || '').split(/\s+/).filter(Boolean));
  let _val = attrs.value !== undefined && attrs.value !== null ? String(attrs.value) : '';
  const el = {
    tagName: tag.toUpperCase(),
    id: attrs.id || '',
    name: attrs.name || '',
    type: attrs.type || '',
    get value() { return _val; },
    set value(v) { _val = (v === null || v === undefined) ? '' : String(v); },
    checked: Boolean(attrs.checked),
    disabled: false,
    dataset: {},
    style: {},
    children: [],
    parentElement: null,
    parentNode: null,
    attributes: { ...attrs },
    _innerHTML: '',
    _textContent: '',
    selectedIndex: 0,
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, f) => {
        const on = f !== undefined ? Boolean(f) : !classes.has(c);
        if (on) classes.add(c); else classes.delete(c);
        return on;
      },
      contains: c => classes.has(c),
      toString: () => Array.from(classes).join(' ')
    },
    get className() { return Array.from(classes).join(' '); },
    set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(x => classes.add(x)); },
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) {
      this._innerHTML = String(v || '');
      // Parse nested inputs/selects/textareas/buttons/trs with data-fb for selector lookups
      el._dynamicNodes = [];
      const tagRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/gi;
      let m;
      while ((m = tagRe.exec(this._innerHTML)) !== null) {
        const subAttrs = {};
        const apRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
        let am;
        while ((am = apRe.exec(m[2])) !== null) {
          subAttrs[am[1]] = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : '');
        }
        const child = makeDomNode(m[1], subAttrs);
        if (subAttrs['data-fb']) child.dataset.fb = subAttrs['data-fb'];
        el._dynamicNodes.push(child);
      }
    },
    get textContent() { return this._textContent; },
    set textContent(v) { this._textContent = String(v ?? ''); },
    getAttribute: k => (k === 'class' ? Array.from(classes).join(' ') : (attrs[k] ?? null)),
    setAttribute: (k, v) => { attrs[k] = String(v); },
    addEventListener: () => {},
    appendChild: child => {
      if (child) {
        child.parentElement = el;
        child.parentNode = el;
        el.children.push(child);
      }
      return child;
    },
    insertBefore: n => el.appendChild(n),
    querySelector: sel => {
      const mFb = sel && sel.match(/^\[data-fb=["']([^"']+)["']\]$/);
      if (mFb && Array.isArray(el._dynamicNodes)) {
        return el._dynamicNodes.find(n => n.dataset && n.dataset.fb === mFb[1]) || null;
      }
      return null;
    },
    querySelectorAll: () => [],
    reset: () => {},
    focus: () => {},
    scrollIntoView: () => {},
    scrollBy: () => {},
    select: () => {},
    click: () => {}
  };
  return el;
}

function runStage1BrowserFeedbackTests() {
  console.log('=== STAGE 1 TESTS: Feedback System (Patient + Doctor) & Safe Auto-TTL ===');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  // 1. index.html check: Feedback button replaces <จำลองสแกน QR ผู้ป่วยรายถัดไป> in #patientStatusView
  const statusStart = indexHtml.indexOf('id="patientStatusView"');
  const statusEnd = indexHtml.indexOf('id="doctorView"');
  const statusHtml = indexHtml.slice(statusStart, statusEnd);
  assert(!statusHtml.includes('จำลองสแกน QR ผู้ป่วยรายถัดไป'), 'Old simulated QR next-patient button must be removed from #patientStatusView');
  assert(statusHtml.includes('id="patientStatusFeedbackBtn"') && statusHtml.includes("openUserFeedbackModal('patient_status')"), '#patientStatusFeedbackBtn must replace it');
  assert(indexHtml.includes('<script src="storage_adapter.js"></script><script src="feedback_module.js"></script>'), 'index.html must load storage_adapter.js and feedback_module.js');
  console.log('✅ PASS 1.1: #patientStatusView feedback button placement verified in index.html');

  const scriptSrcs = [];
  let m;
  const re = /<script\s+src=["']([^"']+)["']\s*><\/script>/gi;
  while ((m = re.exec(indexHtml)) !== null) {
    if (!/^https?:\/\//i.test(m[1]) && m[1] !== 'sync_manager.js') scriptSrcs.push(m[1]);
  }

  const elsById = new Map();
  const allEls = [];
  function parseInto(html) {
    const tagRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/gi;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
      const attrs = {};
      const apRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
      let am;
      while ((am = apRe.exec(tm[2])) !== null) {
        attrs[am[1]] = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : '');
      }
      const el = makeDomNode(tm[1], attrs);
      if (attrs['data-universal-date']) el.dataset.universalDate = attrs['data-universal-date'];
      if (attrs['data-universal-time']) el.dataset.universalTime = attrs['data-universal-time'];
      if (attrs['data-cc-top-banner']) el.dataset.ccTopBanner = attrs['data-cc-top-banner'];
      allEls.push(el);
      if (attrs.id && !elsById.has(attrs.id)) elsById.set(attrs.id, el);
    }
  }
  parseInto(indexHtml);

  const container = elsById.get('ccQuestionnairesContainer');
  container.insertAdjacentHTML = (_, html) => parseInto(html);

  const storage = new Map();
  let domLoadedFn = null;
  const docListeners = new Map();
  const winListeners = new Map();
  const bodyEl = makeDomNode('body');
  const sandbox = {
    console, URLSearchParams, AbortController,
    JSON, Math, Date, Array, Object, String, Number, Boolean, RegExp, Map, Set,
    setTimeout: (fn, ms) => (ms >= 5000 ? 0 : fn()),
    clearTimeout: () => {},
    Event: class { constructor(t) { this.type = t; } },
    HTMLInputElement: function () {},
    localStorage: {
      getItem: k => storage.get(k) || null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    },
    sessionStorage: {
      getItem: k => storage.get(k) || null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    },
    window: null,
    document: {
      body: bodyEl,
      createElement: tag => makeDomNode(tag),
      getElementById: id => elsById.get(id) || null,
      querySelector: sel => {
        if (sel && sel.startsWith('#')) return elsById.get(sel.slice(1)) || null;
        const mc = sel && sel.match(/^input\[name=["']([^"']+)["']\]:checked$/);
        if (mc) return allEls.find(e => e.name === mc[1] && e.checked) || null;
        return null;
      },
      querySelectorAll: sel => {
        if (sel === 'input[data-universal-date="true"]') return allEls.filter(e => e.dataset.universalDate === 'true');
        if (sel === 'input[data-universal-time="true"]') return allEls.filter(e => e.dataset.universalTime === 'true');
        const mc = sel && sel.match(/^input\[name=["']([^"']+)["']\]:checked$/);
        if (mc) return allEls.filter(e => e.name === mc[1] && e.checked);
        const ma = sel && sel.match(/^input\[name=["']([^"']+)["']\]$/);
        if (ma) return allEls.filter(e => e.name === ma[1]);
        return [];
      },
      addEventListener: (ev, fn) => {
        if (ev === 'DOMContentLoaded') domLoadedFn = fn;
        if (!docListeners.has(ev)) docListeners.set(ev, []);
        docListeners.get(ev).push(fn);
      },
      removeEventListener: () => {}
    },
    lucide: { createIcons: () => {} },
    alert: msg => { throw new Error('alert: ' + msg); }
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = (ev, fn) => {
    if (!winListeners.has(ev)) winListeners.set(ev, []);
    winListeners.get(ev).push(fn);
  };
  sandbox.HTMLInputElement.prototype = { value: '' };

  vm.createContext(sandbox);
  for (const s of scriptSrcs) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), sandbox, { filename: s });
  }
  assert(typeof domLoadedFn === 'function', 'core DOMContentLoaded must NOT be overwritten by feedback_module or storage_adapter');
  domLoadedFn();

  // 2. Test Patient Floating Compact Dock (CC Selection + Intake Form + Typing Ergonomics) & patientStatus Submit
  sandbox.switchUserRole('patient', { silent: true });
  const fbRefs = vm.runInContext('fbUiRefs', sandbox);
  assert(fbRefs.dock && !fbRefs.dock.classList.contains('hidden'), 'Compact floating feedback dock must be visible for patient on CC landing screen');
  assert.strictEqual(fbRefs.dock.getAttribute('data-fb-mode'), 'compact');
  assert(fbRefs.dock.classList.contains('right-3'), 'Compact dock must stay anchored bottom-right for thumb ergonomics');
  assert(fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin dock button must stay hidden for patient');

  sandbox.openUserFeedbackModalFromDock();
  assert(!fbRefs.feedbackModal.classList.contains('hidden'), 'Feedback modal should open from landing dock');
  assert.strictEqual(fbRefs.ccSelect.value, 'system_general', 'Landing screen feedback must default to system_general');
  assert.strictEqual(fbRefs.sourceRoleInput.value, 'patient');
  assert.strictEqual(fbRefs.sourceScreenInput.value, 'patient_cc_select');
  sandbox.closeUserFeedbackModal();

  sandbox.selectChiefComplaint('vomiting', true);
  assert(!fbRefs.dock.classList.contains('hidden'), 'Compact floating feedback dock must be visible for patient on Intake Form screen');
  assert.strictEqual(fbRefs.dock.getAttribute('data-fb-mode'), 'compact');
  assert(fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin dock button must stay hidden on Patient Intake Form');

  // Verify mobile typing-suppression ergonomics (hide on text input focus, ignore checkbox, restore on blur)
  const focusInHandlers = docListeners.get('focusin') || [];
  const focusOutHandlers = docListeners.get('focusout') || [];
  assert(focusInHandlers.length > 0 && focusOutHandlers.length > 0, 'Mobile typing ergonomics listeners must be registered');
  focusInHandlers.forEach(fn => fn({ target: { tagName: 'INPUT', type: 'checkbox' } }));
  assert(!fbRefs.dock.classList.contains('opacity-0'), 'Focusing checkbox must NOT suppress floating feedback button');
  focusInHandlers.forEach(fn => fn({ target: { tagName: 'INPUT', type: 'text' } }));
  assert(fbRefs.dock.classList.contains('opacity-0') && fbRefs.dock.classList.contains('pointer-events-none'), 'Focusing text input must hide compact floating feedback button cleanly');
  focusOutHandlers.forEach(fn => fn({}));
  assert(!fbRefs.dock.classList.contains('opacity-0'), 'Leaving text input must restore compact floating feedback button');

  sandbox.openUserFeedbackModalFromDock();
  assert.strictEqual(fbRefs.ccSelect.value, 'vomiting', 'Intake form feedback dock must auto-select active CC vomiting');
  assert.strictEqual(fbRefs.sourceRoleInput.value, 'patient');
  assert.strictEqual(fbRefs.sourceScreenInput.value, 'patient_intake_form');
  sandbox.closeUserFeedbackModal();

  elsById.get('vomitingDurationVal').value = '5';
  sandbox.handlePatientSubmit({ preventDefault: () => {} });

  // Verify floating dock hides on patientStatusView because #patientStatusFeedbackBtn is already inline
  if (fbRefs.dock) assert(fbRefs.dock.classList.contains('hidden'), 'Floating dock must hide on patientStatusView where inline feedback button is shown');

  sandbox.openUserFeedbackModal('patient_status');
  assert(!fbRefs.feedbackModal.classList.contains('hidden'), 'Feedback modal should open');
  assert.strictEqual(fbRefs.ccSelect.value, 'vomiting', 'Patient status feedback must auto-select vomiting CC');
  assert(fbRefs.versionBadge.textContent.includes('v3.00'), 'Version badge must display v3.00');
  fbRefs.categorySelect.value = 'suggestion';
  fbRefs.messageInput.value = 'ข้อความทดสอบจากคนไข้ <script>alert(1)</script>';
  const patFb = sandbox.submitUserFeedbackForm();
  assert(patFb && patFb.cc_id === 'vomiting' && patFb.source_role === 'patient' && patFb.app_version === 'v3.00');
  console.log('✅ PASS 1.2: Patient compact dock (CC Landing + Intake + typing ergonomics) & confirmation feedback verified');

  // 3. Test Doctor Dock (Landing + Intake + Report) + Post-Submit Toast + Admin Review Table + Reset DB Isolation
  sandbox.switchUserRole('doctor', { silent: true });
  sandbox.navigateTo('doctor');
  sandbox.selectPatient('case-046'); // chestpain
  assert(!fbRefs.dock.classList.contains('hidden'), 'Bottom-left feedback dock must be visible on Doctor view');
  assert.strictEqual(fbRefs.dock.getAttribute('data-fb-mode'), 'doctor');
  assert(fbRefs.dock.classList.contains('opacity-80'), 'Doctor dock must use translucent opacity-80 at rest');
  assert(fbRefs.dockSendBtn.classList.contains('bg-slate-900/75') && fbRefs.dockSendBtn.classList.contains('backdrop-blur-md'), 'Doctor feedback button must match translucent frosted-gray styling');

  // Verify scroll dimming on Doctor view (opacity-80 -> opacity-35 while scrolling -> restores opacity-80)
  const scrollHandlers = winListeners.get('scroll') || [];
  assert(scrollHandlers.length > 0, 'Scroll dimming listener must be bound');
  let deferredScrollCb = null;
  const origSetTimeout = sandbox.setTimeout;
  sandbox.setTimeout = (fn) => { deferredScrollCb = fn; return 1; };
  scrollHandlers.forEach(fn => fn({}));
  sandbox.setTimeout = origSetTimeout;
  assert(fbRefs.dock.classList.contains('opacity-35') && !fbRefs.dock.classList.contains('opacity-80'), 'Doctor dock must fade to opacity-35 while scrolling');
  if (typeof deferredScrollCb === 'function') deferredScrollCb();
  assert(fbRefs.dock.classList.contains('opacity-80') && !fbRefs.dock.classList.contains('opacity-35'), 'Doctor dock must restore opacity-80 after scroll stops');

  // Submit form as Doctor (Guided Edit flow navigates to patient intake form cleanly)
  sandbox.startEditPatientHistory('case-046');
  assert(!fbRefs.dock.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'compact', 'Doctor Guided Edit intake form must show compact floating feedback button');
  assert(fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin table button must stay hidden during Guided Edit form');
  const guidedCtx = sandbox.resolveFeedbackContext('auto');
  assert.strictEqual(guidedCtx.sourceRole, 'doctor');
  assert.strictEqual(guidedCtx.sourceScreen, 'doctor_intake_form');
  assert.strictEqual(guidedCtx.ccId, 'chestpain');

  sandbox.handlePatientSubmit({ preventDefault: () => {} });
  assert(!fbRefs.postToast.classList.contains('hidden'), 'Doctor post-submit actionable toast must appear');
  assert(fbRefs.postToastText.textContent.includes('เจ็บแน่นหน้าอก'), 'Doctor post-submit toast must name chestpain CC');

  sandbox.openUserFeedbackModal('doctor_post_submit');
  assert.strictEqual(fbRefs.ccSelect.value, 'chestpain', 'Doctor post-submit feedback must auto-select chestpain CC');
  fbRefs.categorySelect.value = 'bug';
  fbRefs.messageInput.value = 'ปุ่มบันทึกซ้ำเล็กน้อย';
  const docFb = sandbox.submitUserFeedbackForm();
  assert(docFb && docFb.cc_id === 'chestpain' && docFb.source_role === 'doctor');

  // Doctor navigating to Landing & Intake Form (ear_pain) while activePatientId was chestpain must resolve current form CC cleanly
  sandbox.navigateTo('landing');
  assert(!fbRefs.dock.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'compact', 'Doctor on CC landing must show compact feedback dock');
  assert(fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin button must stay hidden on CC landing');
  sandbox.openUserFeedbackModalFromDock();
  assert.strictEqual(fbRefs.ccSelect.value, 'system_general');
  assert.strictEqual(fbRefs.sourceRoleInput.value, 'doctor');
  assert.strictEqual(fbRefs.sourceScreenInput.value, 'doctor_cc_select');
  sandbox.closeUserFeedbackModal();

  sandbox.selectChiefComplaint('ear_pain', true);
  assert(!fbRefs.dock.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'compact');
  const docEarCtx = sandbox.resolveFeedbackContext('auto');
  assert.strictEqual(docEarCtx.ccId, 'ear_pain', 'Doctor intake form dock must capture active form CC ear_pain');
  assert.strictEqual(docEarCtx.ccTitle, 'ปวดหู', 'Doctor intake form dock must NOT inherit stale activePatientId ccTitle');
  assert.strictEqual(docEarCtx.sourceRole, 'doctor');
  assert.strictEqual(docEarCtx.sourceScreen, 'doctor_intake_form');
  sandbox.navigateTo('doctor');

  // Verify executeResetDatabase() wipes patientDatabase back to seeds, NEVER deleting feedback!
  sandbox.executeResetDatabase();
  const afterResetFb = sandbox.loadFeedbackRecords();
  assert.strictEqual(afterResetFb.length, 2, 'Resetting Patient DB must NEVER delete user feedbacks');

  // Verify Doctor role CANNOT view/open Admin Feedback Table, only send button is shown
  assert(fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin table button on dock must stay hidden for Doctor role');
  sandbox.openFeedbackAdminModal();
  assert(fbRefs.adminModal.classList.contains('hidden'), 'Admin Feedback Table modal must stay hidden for Doctor role');
  assert.strictEqual(sandbox.updateFeedbackRecordStatus(docFb.id, 'resolved'), false, 'Doctor role must NOT be allowed to update feedback status');

  // Switch to Admin role -> compact hides Admin button on landing/patient; visible on doctor view!
  sandbox.switchUserRole('admin', { silent: true });
  assert(!fbRefs.dockAdminBtn.classList.contains('hidden'), 'Admin table button on dock must be visible for Admin role');
  assert.strictEqual(fbRefs.dock.getAttribute('data-fb-mode'), 'doctor');

  sandbox.navigateTo('landing');
  assert(fbRefs.dockAdminBtn.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'compact', 'Admin dock button stays hidden on CC landing compact mode');
  sandbox.selectChiefComplaint('vomiting', true);
  assert(fbRefs.dockAdminBtn.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'compact', 'Admin dock button stays hidden on Intake Form compact mode');
  sandbox.navigateTo('doctor');
  assert(!fbRefs.dockAdminBtn.classList.contains('hidden') && fbRefs.dock.getAttribute('data-fb-mode') === 'doctor');
  sandbox.openFeedbackAdminModal();
  assert(!fbRefs.adminModal.classList.contains('hidden'), 'Admin Feedback Table modal must open for Admin role');
  const tbodyHtml = fbRefs.adminTbody.innerHTML;
  assert(tbodyHtml.includes('v3.00'), 'Admin table must show version');
  assert(tbodyHtml.includes('คลื่นไส้ / อาเจียน') && tbodyHtml.includes('เจ็บแน่นหน้าอก'), 'Admin table must show CC titles');
  assert(tbodyHtml.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && !tbodyHtml.includes('<script>alert(1)</script>'), 'Admin table must XSS-escape message');
  assert(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/.test(tbodyHtml), 'Admin table must show dd/mm/yyyy HH:mm 24h timestamp');

  // Status update + CSV export
  sandbox.updateFeedbackRecordStatus(docFb.id, 'resolved');
  const updatedRow = sandbox.loadFeedbackRecords().find(r => r.id === docFb.id);
  assert.strictEqual(updatedRow.status, 'resolved');
  const csvStr = sandbox.exportFeedbackCsv();
  assert(csvStr.startsWith('\uFEFF'), 'CSV export must start with UTF-8 BOM');
  assert(csvStr.includes('วันที่แจ้ง') && csvStr.includes('แก้ไขแล้ว'));
  console.log('✅ PASS 1.3: Doctor dock, post-submit toast, Reset-DB isolation, Admin Table, XSS escaping & CSV verified');

  // 4. Test Safe Auto-TTL helper
  const now = Date.now();
  const ttlSample = [
    { id: 'wait-old', status: 'waiting', timestamp: new Date(now - 30 * 3600e3).toISOString() },
    { id: 'inprog', status: 'in_progress', timestamp: new Date(now - 20 * 3600e3).toISOString() },
    { id: 'comp-fresh', status: 'completed', completed_at: new Date(now - 2 * 3600e3).toISOString() },
    { id: 'comp-expired', status: 'completed', completed_at: new Date(now - 15 * 3600e3).toISOString() }
  ];
  const ttlRes = sandbox.ErStorageAdapter.purgeExpiredCompletedRecords(ttlSample, 12, now);
  assert.strictEqual(ttlRes.expiredCount, 1);
  assert.deepStrictEqual(Array.from(ttlRes.kept.map(x => x.id)), ['wait-old', 'inprog', 'comp-fresh']);
  console.log('✅ PASS 1.4: Safe Auto-TTL keeps waiting, in_progress & fresh completed, purging ONLY >12h completed');
}

async function runStage2BackendIntegrationTests() {
  console.log('\n=== STAGE 2 TESTS: Dual-Engine SQLite REST API + Zero-Disruption TTL ===');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'er-api-test-'));
  const sqliteFile = path.join(tmpDir, 'test.sqlite');
  let srv = null;

  try {
    srv = await createApiServer({
      port: 0,
      dbClient: 'sqlite',
      sqlitePath: sqliteFile,
      completedTtlHours: 12,
      cleanupMode: 'archive',
      cleanupIntervalMin: 0
    });
    const baseUrl = `http://127.0.0.1:${srv.port}`;

    // 1. Health Check
    const hc = await fetch(`${baseUrl}/api/health`).then(r => r.json());
    assert.strictEqual(hc.ok, true);
    assert.strictEqual(hc.db, 'sqlite');
    console.log(`✅ PASS 2.1: GET /api/health -> db=${hc.db}, port=${srv.port}`);

    // 2. Patient persistence & stripping heavy derived blobs
    const now = Date.now();
    const testPatients = [
      { id: 'pt-wait', queue_number: 'E1-01', hn: '1001', name: 'รอตรวจนาน', chief_complaint: 'vomiting', chief_complaint_title: 'คลื่นไส้ / อาเจียน', status: 'waiting', timestamp: new Date(now - 30 * 3600e3).toISOString(), rapidHpi: 'HEAVY_BLOB', narrativeHpi: 'HEAVY_BLOB', medicalJson: { big: true } },
      { id: 'pt-inprog', queue_number: 'E1-02', hn: '1002', name: 'กำลังตรวจ', chief_complaint: 'chestpain', chief_complaint_title: 'เจ็บแน่นหน้าอก', status: 'in_progress', timestamp: new Date(now - 5 * 3600e3).toISOString() },
      { id: 'pt-done-fresh', queue_number: 'E1-03', hn: '1003', name: 'เพิ่งปิดเคส', chief_complaint: 'fever', chief_complaint_title: 'ไข้ / หนาวสั่น', status: 'completed', completed_at: new Date(now - 2 * 3600e3).toISOString() },
      { id: 'pt-done-old', queue_number: 'E1-04', hn: '1004', name: 'ปิดเคสเกิน12ชม', chief_complaint: 'abdpain', chief_complaint_title: 'ปวดท้อง', status: 'completed', completed_at: new Date(now - 15 * 3600e3).toISOString() }
    ];
    for (const pt of testPatients) {
      const r = await fetch(`${baseUrl}/api/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pt)
      });
      assert.strictEqual(r.status, 201);
    }

    const list1 = await fetch(`${baseUrl}/api/patients`).then(r => r.json());
    assert.strictEqual(list1.count, 4);
    const savedWait = list1.patients.find(p => p.id === 'pt-wait');
    assert(!('rapidHpi' in savedWait) && !('narrativeHpi' in savedWait) && !('medicalJson' in savedWait), 'Backend must strip derived blobs');
    console.log('✅ PASS 2.2: POST/GET /api/patients persists records cleanly while stripping derived blobs');

    // 3. Feedback REST CRUD & CSV before and after patient cleanup
    const fbPost = await fetch(`${baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'fb-srv-1',
        app_version: 'v3.00',
        cc_id: 'vomiting',
        cc_title: 'คลื่นไส้ / อาเจียน',
        source_role: 'doctor',
        category: 'suggestion',
        message: 'คำแนะนำทดสอบบน SQLite Server'
      })
    });
    assert.strictEqual(fbPost.status, 201);

    // Trigger Zero-Disruption TTL cleanup
    const cleanRes = await fetch(`${baseUrl}/api/patients/cleanup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttlHours: 12, mode: 'archive', nowMs: now })
    }).then(r => r.json());
    assert.strictEqual(cleanRes.archivedCount, 1, `Expected exactly 1 expired completed archived, got ${cleanRes.archivedCount}`);

    const listAfter = await fetch(`${baseUrl}/api/patients`).then(r => r.json());
    assert.strictEqual(listAfter.count, 3);
    assert.deepStrictEqual(listAfter.patients.map(p => p.id).sort(), ['pt-done-fresh', 'pt-inprog', 'pt-wait']);

    const fbList = await fetch(`${baseUrl}/api/feedback?cc_id=vomiting`).then(r => r.json());
    assert.strictEqual(fbList.count, 1);
    const patchResp = await fetch(`${baseUrl}/api/feedback/fb-srv-1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'acknowledged' })
    }).then(r => r.json());
    assert.strictEqual(patchResp.status, 'acknowledged');

    const csvBuf = Buffer.from(await fetch(`${baseUrl}/api/feedback/export.csv`).then(r => r.arrayBuffer()));
    assert(csvBuf[0] === 0xEF && csvBuf[1] === 0xBB && csvBuf[2] === 0xBF, 'CSV export must start with UTF-8 BOM bytes');
    const csvResp = csvBuf.toString('utf8');
    assert(csvResp.includes('คำแนะนำทดสอบบน SQLite Server') && csvResp.includes('acknowledged'), 'CSV must contain Thai feedback and updated status');
    console.log('✅ PASS 2.3: Auto-TTL archives ONLY expired completed case while Feedback API & CSV remain untouched');

    // 4. Security check: sensitive paths blocked with 403
    const sec1 = await fetch(`${baseUrl}/server/db.js`);
    const sec2 = await fetch(`${baseUrl}/.env`);
    const sec3 = await fetch(`${baseUrl}/data/.ai_master.key`);
    assert.strictEqual(sec1.status, 403);
    assert.strictEqual(sec2.status, 403);
    assert.strictEqual(sec3.status, 403);
    console.log('✅ PASS 2.4: Security guard blocks /server/db.js, /.env and /data/.ai_master.key with HTTP 403');
  } finally {
    if (srv) await srv.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function createSimulatedBrowserDevice(baseUrl) {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scriptSrcs = [];
  let m;
  const re = /<script\s+src=["']([^"']+)["']\s*><\/script>/gi;
  while ((m = re.exec(indexHtml)) !== null) {
    if (!/^https?:\/\//i.test(m[1]) && m[1] !== 'sync_manager.js') scriptSrcs.push(m[1]);
  }

  const elsById = new Map();
  const allEls = [];
  function parseInto(html) {
    const tagRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/gi;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
      const attrs = {};
      const apRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
      let am;
      while ((am = apRe.exec(tm[2])) !== null) {
        attrs[am[1]] = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : '');
      }
      const el = makeDomNode(tm[1], attrs);
      if (attrs['data-universal-date']) el.dataset.universalDate = attrs['data-universal-date'];
      if (attrs['data-universal-time']) el.dataset.universalTime = attrs['data-universal-time'];
      if (attrs['data-cc-top-banner']) el.dataset.ccTopBanner = attrs['data-cc-top-banner'];
      allEls.push(el);
      if (attrs.id && !elsById.has(attrs.id)) elsById.set(attrs.id, el);
    }
  }
  parseInto(indexHtml);

  const container = elsById.get('ccQuestionnairesContainer');
  container.insertAdjacentHTML = (_, html) => parseInto(html);

  const storage = new Map();
  const sessStorage = new Map();
  let domLoadedFn = null;
  const bodyEl = makeDomNode('body');
  const deviceFetch = (url, opts) => {
    const resolved = String(url).startsWith('/') ? `${baseUrl}${url}` : url;
    return fetch(resolved, opts);
  };

  const sandbox = {
    console, URLSearchParams, AbortController,
    JSON, Math, Date, Array, Object, String, Number, Boolean, RegExp, Map, Set, Promise,
    setTimeout, clearTimeout,
    fetch: deviceFetch,
    btoa: s => Buffer.from(String(s), 'utf8').toString('base64'),
    atob: s => Buffer.from(String(s), 'base64').toString('utf8'),
    Event: class { constructor(t) { this.type = t; } },
    HTMLInputElement: function () {},
    location: { protocol: 'http:', origin: baseUrl, href: `${baseUrl}/` },
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    },
    sessionStorage: {
      getItem: k => (sessStorage.has(k) ? sessStorage.get(k) : null),
      setItem: (k, v) => sessStorage.set(k, String(v)),
      removeItem: k => sessStorage.delete(k)
    },
    window: null,
    document: {
      body: bodyEl,
      createElement: tag => makeDomNode(tag),
      getElementById: id => elsById.get(id) || null,
      querySelector: sel => {
        if (sel && sel.startsWith('#')) return elsById.get(sel.slice(1)) || null;
        const mc = sel && sel.match(/^input\[name=["']([^"']+)["']\]:checked$/);
        if (mc) return allEls.find(e => e.name === mc[1] && e.checked) || null;
        return null;
      },
      querySelectorAll: sel => {
        if (sel === 'input[data-universal-date="true"]') return allEls.filter(e => e.dataset.universalDate === 'true');
        if (sel === 'input[data-universal-time="true"]') return allEls.filter(e => e.dataset.universalTime === 'true');
        const mc = sel && sel.match(/^input\[name=["']([^"']+)["']\]:checked$/);
        if (mc) return allEls.filter(e => e.name === mc[1] && e.checked);
        const ma = sel && sel.match(/^input\[name=["']([^"']+)["']\]$/);
        if (ma) return allEls.filter(e => e.name === ma[1]);
        return [];
      },
      addEventListener: (ev, fn) => {
        if (ev === 'DOMContentLoaded') domLoadedFn = fn;
      },
      removeEventListener: () => {}
    },
    lucide: { createIcons: () => {} },
    alert: msg => { throw new Error('alert: ' + msg); }
  };
  sandbox.window = sandbox;
  sandbox.HTMLInputElement.prototype = { value: '' };

  vm.createContext(sandbox);
  for (const s of scriptSrcs) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), sandbox, { filename: s });
  }
  domLoadedFn();
  return { sandbox, elsById, storage };
}

async function runStage3CentralizedAiCrossDeviceTests() {
  console.log('\n=== STAGE 3 TESTS: Centralized AI Key (Admin Once -> Any Doctor Device) ===');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'er-ai-central-test-'));
  const sqliteFile = path.join(tmpDir, 'central_ai.sqlite');
  const SECRET_HOSPITAL_KEY = 'AIzaSyHospitalSecretTestKey987654321';
  let upstreamCalls = [];

  const mockUpstreamFetch = async (url, opts) => {
    const body = opts?.body ? JSON.parse(opts.body) : {};
    upstreamCalls.push({ url, headers: opts?.headers || {}, body });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: '[PROVISIONAL_DDX]\n• 1. Acute Coronary Syndrome (ICD-10: I24.9): Central AI proxy test\n\n[ER_ORDERS]\n2.1 ประวัติ และการตรวจร่างกายเพิ่มเติม ที่ควรทำทันที:\n- [ ] Stat 12-lead EKG within 10 min'
            }]
          }
        }],
        usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 60 }
      })
    };
  };

  let srv = null;
  try {
    srv = await createApiServer({
      port: 0,
      dbClient: 'sqlite',
      sqlitePath: sqliteFile,
      cleanupIntervalMin: 0,
      envApiKey: '',
      aiFetch: mockUpstreamFetch,
      retryDelayScale: 0
    });
    const baseUrl = `http://127.0.0.1:${srv.port}`;

    // 3.1 Fresh server reports no API key and enforces Admin role for config writes
    const initCfg = await fetch(`${baseUrl}/api/ai/config`).then(r => r.json());
    assert.strictEqual(initCfg.hasApiKey, false);
    const nonAdminPut = await fetch(`${baseUrl}/api/ai/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-ER-Role': 'doctor' },
      body: JSON.stringify({ apiKey: SECRET_HOSPITAL_KEY })
    });
    assert.strictEqual(nonAdminPut.status, 403, 'Doctor role must be blocked from updating centralized AI key');
    const noKeyConsult = await fetch(`${baseUrl}/api/ai/consult`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-ER-Role': 'doctor' },
      body: JSON.stringify({ promptText: 'Test clinical summary' })
    });
    assert.strictEqual(noKeyConsult.status, 400);
    const noKeyBody = await noKeyConsult.json();
    assert.strictEqual(noKeyBody.code, 'NO_API_KEY');
    console.log('✅ PASS 3.1: Fresh server rejects unauthorized config writes (403) and returns NO_API_KEY before setup');

    // 3.2 Admin on Device A saves API key & custom prompt templates ONCE
    const deviceA = createSimulatedBrowserDevice(baseUrl);
    await deviceA.sandbox.ErStorageAdapter.detectAndHydrateFromServer();
    deviceA.sandbox.switchUserRole('admin', { silent: true });
    deviceA.sandbox.navigateTo('doctor');
    deviceA.sandbox.selectPatient('case-046');
    await deviceA.sandbox.openAiConsultantModal();

    deviceA.elsById.get('aiProviderSelect').value = 'gemini';
    deviceA.elsById.get('aiApiEndpointInput').value = 'https://generativelanguage.googleapis.com';
    deviceA.elsById.get('aiApiModelInput').value = 'gemini-3.8-flash';
    deviceA.elsById.get('aiApiKeyInput').value = SECRET_HOSPITAL_KEY;
    await deviceA.sandbox.saveAiAdminSettings();

    deviceA.elsById.get('aiPromptSystemInput').value = 'HOSPITAL CENTRAL SYSTEM PROMPT';
    deviceA.elsById.get('aiPromptHeaderInput').value = 'CENTRAL HEADER';
    deviceA.elsById.get('aiPromptFooterInput').value = 'CENTRAL FOOTER';
    await deviceA.sandbox.saveAiPromptTemplates();

    // Verify encrypted at rest & NEVER exposed in GET /api/ai/config or browser localStorage
    const rawRow = await srv.db.getAppSetting('ai_gateway_config');
    assert(!JSON.stringify(rawRow).includes(SECRET_HOSPITAL_KEY), 'API key must be AES-256-GCM encrypted in DB, never plaintext');
    const pubCfg = await fetch(`${baseUrl}/api/ai/config`).then(r => r.json());
    assert.strictEqual(pubCfg.hasApiKey, true);
    assert.strictEqual(pubCfg.keyMasked, 'AIza••••••4321');
    assert(!JSON.stringify(pubCfg).includes(SECRET_HOSPITAL_KEY), 'GET /api/ai/config must NEVER expose plaintext API key');
    assert(!Array.from(deviceA.storage.values()).some(v => v.includes(SECRET_HOSPITAL_KEY)), 'Admin browser localStorage must NOT retain plaintext API key');
    console.log('✅ PASS 3.2: Admin Device A saves key once -> AES-256-GCM encrypted in DB, masked in API, zero browser leakage');

    // 3.3 Doctor on Device B (completely separate device with ZERO AI API key in localStorage) triggers 1-Click AI immediately!
    const deviceB = createSimulatedBrowserDevice(baseUrl);
    assert(!deviceB.storage.has('er_ai_k_obf_v2') && !deviceB.storage.has('medhistory_ai_api_key_v1'), 'Doctor Device B starts with ZERO AI API key in localStorage');
    deviceB.sandbox.switchUserRole('doctor', { silent: true });
    deviceB.sandbox.navigateTo('doctor');
    deviceB.sandbox.selectPatient('case-046');
    await deviceB.sandbox.openAiConsultantModal();

    assert.strictEqual(upstreamCalls.length, 1, 'Doctor Device B must invoke upstream AI via centralized server proxy');
    assert.strictEqual(upstreamCalls[0].headers['x-goog-api-key'], SECRET_HOSPITAL_KEY, 'Server proxy must attach decrypted hospital API key');
    assert.strictEqual(upstreamCalls[0].body.system_instruction.parts[0].text, 'HOSPITAL CENTRAL SYSTEM PROMPT', 'Doctor Device B must automatically use Admin central prompt templates');
    assert(deviceB.elsById.get('aiResultDxBox').value.includes('I24.9'), 'Doctor Device B receives parsed AI Differential Diagnosis');
    assert(deviceB.elsById.get('aiResultOrdersBox').value.includes('Stat 12-lead EKG'), 'Doctor Device B receives parsed AI ER Orders');
    assert(!Array.from(deviceB.storage.values()).some(v => v.includes(SECRET_HOSPITAL_KEY)), 'Doctor Device B localStorage must NEVER contain the API key');
    console.log('✅ PASS 3.3: Doctor on brand-new Device B (empty storage) gets instant 1-Click AI without entering any key');

    // 3.4 Server Restart Persistence + Model Update Without Re-Entering Key + Doctor on Device C
    await srv.stop();
    srv = await createApiServer({
      port: 0,
      dbClient: 'sqlite',
      sqlitePath: sqliteFile,
      cleanupIntervalMin: 0,
      envApiKey: '',
      aiFetch: mockUpstreamFetch,
      retryDelayScale: 0
    });
    const restartedUrl = `http://127.0.0.1:${srv.port}`;

    // Admin updates model while leaving masked key intact -> key must persist!
    const updRes = await fetch(`${restartedUrl}/api/ai/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-ER-Role': 'admin' },
      body: JSON.stringify({ provider: 'gemini', endpoint: 'https://generativelanguage.googleapis.com', model: 'gemini-2.5-flash', apiKey: 'AIza••••••4321' })
    }).then(r => r.json());
    assert.strictEqual(updRes.hasApiKey, true);
    assert.strictEqual(updRes.model, 'gemini-2.5-flash');

    const deviceC = createSimulatedBrowserDevice(restartedUrl);
    deviceC.sandbox.switchUserRole('doctor', { silent: true });
    deviceC.sandbox.navigateTo('doctor');
    deviceC.sandbox.selectPatient('case-046');
    await deviceC.sandbox.openAiConsultantModal();
    assert.strictEqual(upstreamCalls.length, 2);
    assert(upstreamCalls[1].url.includes('gemini-2.5-flash'), 'Device C after server restart uses persisted key and updated model');
    console.log('✅ PASS 3.4: Key & settings survive server restart and model updates; Doctor Device C works immediately');

    // 3.5 Admin clears central key -> Doctor immediately blocked cleanly without Built-in CDS fallback
    const deviceA2 = createSimulatedBrowserDevice(restartedUrl);
    await deviceA2.sandbox.ErStorageAdapter.detectAndHydrateFromServer();
    deviceA2.sandbox.switchUserRole('admin', { silent: true });
    await deviceA2.sandbox.clearAiAdminApiKey();

    await deviceC.sandbox.openAiConsultantModal();
    assert.strictEqual(upstreamCalls.length, 2, 'No upstream call when central key is cleared');
    assert.strictEqual(deviceC.elsById.get('aiResultDxBox').value, '');
    assert(deviceC.elsById.get('aiApiStatusMsg').textContent.includes('ยังไม่ได้ตั้งค่า API Key'));
    console.log('✅ PASS 3.5: Clearing central key revokes access across all devices immediately without Built-in CDS fallback');
  } finally {
    if (srv) await srv.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

(async () => {
  runStage1BrowserFeedbackTests();
  await runStage2BackendIntegrationTests();
  await runStage3CentralizedAiCrossDeviceTests();
  console.log('\n🎉 ALL FEEDBACK, BACKEND & CENTRALIZED AI TESTS PASSED 100%!');
})().catch(err => {
  console.error('❌ Test Failed:', err);
  process.exit(1);
});
