# 🏥 ระบบผู้ช่วยซักประวัติอัจฉริยะสำหรับห้องฉุกเฉิน (Smart Triage & Clinical Intake Assistant)

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

**หน่วยงานเป้าหมาย:** ห้องฉุกเฉิน โรงพยาบาลราชบุรี (Ratchaburi Hospital Emergency Room) และโรงพยาบาลศูนย์/โรงพยาบาลทั่วไปในประเทศไทย  
**เวอร์ชันปัจจุบัน:** `v3.00` (**50 Active Chief Complaints:** ผู้ใหญ่ 39 + เด็ก 11 | **200 Seed Cases** | **RBAC** | **1-Click Centralized AI Consultant** | **Zero-PHI System Logs** | **Dual-Mode SQLite/PostgreSQL Backend**)

---

## 📌 ภาพรวมของระบบ (System Overview)

ระบบทำงานคู่ขนาน **2 ฝั่ง (Dual-Interface System)** ภายใต้ระบบจำกัดสิทธิ์ตามบทบาทผู้ใช้งาน (**Role-Based Access Control: Patient / Doctor / Admin**):

1. **📱 ฝั่งคนไข้ (Patient Mobile / Kiosk Intake via Triage QR Code):**
   - รองรับการสแกน QR Code จากบัตรคิวคัดกรอง (`Option 2 Minimal URL Payload`: `?role=patient&queue=...&hn=...&esi=...&bt=...`) และการกรอกข้อมูลผู้ป่วยเบื้องต้น (**Card 0**) พร้อมหน่วยอายุ `ปี / เดือน / วัน` และน้ำหนัก (กก.)
   - **Dynamic Age Gate & 12 Adult ↔ Pediatric Redirects:** ตรวจจับอายุผู้ป่วยอัตโนมัติ (เช่น `age < 15`) เพื่อแนะนำสลับไปยังแบบประเมินเด็กเฉพาะวัย และจำกัดขอบเขตอายุใน CC เด็กตามเกณฑ์ `(min, max]` พร้อมตัดคำถามความรู้สึกภายในที่เด็กเล็กสื่อสารไม่ได้ออกตามช่วงวัย
   - **Zero Default Bias & Patient Safety 100%:** ไม่มีการตั้งค่าเริ่มต้นบน Radio/Checkbox/Pain Scale, ห้ามแสดงธงแดง `🚩` สีแดงข่มขู่ หรือ `(สงสัย...)` บนหน้าคนไข้, ใช้ Universal Date (`dd/mm/yyyy`) และเวลา 24 ชั่วโมง (`HH:mm`), พร้อมแถบแจ้งเตือนข้อปฏิบัติเบื้องต้นส่วนต้น (`data-cc-top-banner`)
   - เมื่อบันทึกเสร็จ ผู้ป่วยเข้าสู่หน้าสถานะคิว (`#patientStatusView`) สามารถแก้ไขข้อมูลย้อนหลังและส่งข้อเสนอแนะได้โดยไม่เห็นข้อมูลผู้ป่วยรายอื่น

2. **👨‍⚕️ ฝั่งแพทย์และผู้ดูแลระบบ (Doctor Dashboard, Guided Intake & Admin Workbench):**
   - เข้าสู่ระบบผ่าน **Staff Login Modal** (PIN) พร้อมจัดลำดับคิวผู้ป่วยที่มี `🚩 Red Flag` และ ESI วิกฤตขึ้นด้านบนอัตโนมัติ
   - แปลงคำตอบคนไข้เป็น **Rapid Bullet Note**, **Narrative Paragraph**, และ **Dextor HIS Intermediate JSON Schema** พร้อมโหมด **แก้ไขในฟอร์ม UI (`Guided Edit`)** และ **Doctor Clinical Addendum**
   - **🤖 ระบบปรึกษา AI แพทย์ฉุกเฉิน (`1-Click Medical AI Consultant`):** แพทย์กดปรึกษาได้ทันทีจากทุกอุปกรณ์ผ่าน **Centralized AI Proxy** (`/api/ai/consult`) ที่เข้ารหัส API Key ฝั่งเซิร์ฟเวอร์ด้วย **AES-256-GCM** (Admin ตั้งค่าครั้งเดียวใช้ได้ทุกเครื่อง โดยไม่ส่งคีย์จริงกลับเบราว์เซอร์) และรองรับ Direct API + PDPA Audit ในโหมด `file:///`
   - **📊 ตารางข้อเสนอแนะสำหรับผู้ดูแลระบบ (Admin-Only Feedback Table):** แยกตารางจากข้อมูลผู้ป่วย ส่งออกเป็นไฟล์ CSV ได้ และมี **Zero-Disruption Auto-TTL** จัดการเฉพาะเคส `completed` เกิน `12` ชม.

---

## 🗂️ สถาปัตยกรรมไฟล์ของโปรเจกต์ (Zero-Build & Dual-Mode Architecture)

| ไฟล์ / โฟลเดอร์ | หน้าที่และความรับผิดชอบ | โควตา / หมายเหตุ |
| :--- | :--- | :--- |
| [`index.html`](index.html) | โครงสร้าง UI Shell หลัก (Landing, Card 0, Modals, Doctor/Admin Views, Script Loader) | `≤ 2,100` บรรทัด (ไม่เขียน Logic ใน HTML) |
| [`clinical_knowledge_core.js`](clinical_knowledge_core.js) | บัญชี 50 อาการนำ (`CHIEF_COMPLAINTS`), คู่ Adult↔Pediatric 12 คู่, Age Brackets, Universal Date/Time Interceptor, Dextor HIS Payloads | `≤ 1,200` บรรทัด |
| [`core_engine.js`](core_engine.js) | State Machine, Routing/QR Decode, RBAC, Queue, Guided Edit, Note Rendering | **Core System Freeze** (`≤ 3,200` บรรทัด) |
| [`ai_consultant_core.js`](ai_consultant_core.js) | `1-Click AI Consultant`, PDPA Sanitization, Admin 3-Zone Workbench & Centralized AI Gateway Client | **Core System Freeze** (`≤ 1,100` บรรทัด) |
| [`cc_modules/`](cc_modules) | โมดูลอาการนำอิสระ `01_abdpain.js` – `50_fracture_deformity.js` (HTML + Branching + Red Flags + 4 Seeds/โมดูล) | แต่ละไฟล์ `≤ 2,000` บรรทัด |
| [`hospital_config.js`](hospital_config.js) | กำหนดชื่อโรงพยาบาล/หน่วยงานจาก `.env` แบบ Zero-Hardcode พร้อม Sync DOM, JSON และ Strip PDPA ชื่อหน่วยงาน | Environment-driven Branding |
| [`pmh_controls.js`](pmh_controls.js) | ตัวควบคุมประวัติโรคประจำตัว ยาประจำตัว และการแพ้ยา (รองรับทั้งผู้ใหญ่และเด็ก) | แยกจาก Core Engine |
| [`storage_adapter.js`](storage_adapter.js) | ตัวเชื่อมข้อมูลอัตโนมัติ 2 โหมด (`file:///` `localStorage` vs REST API `/api/*` + Sync ในกิ่ง `pilot-vps`) | Auto-detect environment |
| [`feedback_module.js`](feedback_module.js) | ระบบรับข้อเสนอแนะจากคนไข้/แพทย์ (รวม Compact Mobile Dock หน้าเลือก CC & กรอกประวัติ), ตาราง Admin และ Export CSV | แยกอิสระจากเวชระเบียน |
| [`system_logs_module.js`](system_logs_module.js) | ระบบบันทึกสถิติการใช้งาน Zero-PHI (PDPA-Safe), แบ่งเวร เช้า/บ่าย/ดึก, Dashboard 4 แท็บสำหรับ Admin และ CSV/JSON Export | แยกอิสระจากตารางผู้ป่วย |
| [`server/`](server) | Node.js API Server พร้อม Gzip + Weak ETag (`api_server.js`), SQLite/PostgreSQL Adapter (`db.js`, `schema.sql`), AES-256-GCM AI Proxy (`ai_proxy.js`) | กิ่ง `pilot-vps` เพิ่ม [`server.js`](server.js) & Docker |
| [`scripts/`](scripts) | `verify_cc.js` (ตรวจโมดูลรายตัว), `audit.js` (ตรวจสถาปัตยกรรม + SPDX + สร้าง `AUDIT_REPORT.md`), `serve.js` (LAN + `/__qr`), `checkpoint.js` | Quality Gates & Tooling |
| [`tests/`](tests) | `core_guard_test.js` (4 มิติ 200 เคส), `responsive_guard_test.js` (23 จุด), `triage_qr_bridge_test.js` (80 จุด), `feedback_and_backend_test.js`, `system_logs_test.js` | ครบทุก Quality Gate |

---

## 🩺 อาการสำคัญที่เปิดใช้งานแล้ว (50 Active CCs & 200 Seed Cases)

ดูรายละเอียดเกณฑ์ Red Flag และตรรกะทางคลินิกครบทุกข้อใน [`docs/CC_MODULES_CATALOG.md`](docs/CC_MODULES_CATALOG.md)

### กลุ่มผู้ใหญ่ (39 Active Modules)
- **อายุรกรรม & ศัลยกรรมช่องท้อง (01–19):** `abdpain` (ปวดท้อง), `chestpain` (เจ็บแน่นหน้าอก), `dyspnea` (เหนื่อย/หายใจลำบาก), `fever` (ไข้/หนาวสั่น), `dizziness` (เวียนศีรษะ/บ้านหมุน), `headache` (ปวดศีรษะ), `stroke_deficit` (ปากเบี้ยว อ่อนแรง พูดไม่ชัด — Fast Track), `seizure` (ชัก), `syncope` (หมดสติ/วูบ), `altered_mental` (ซึมลง/สับสน), `vomiting` (คลื่นไส้/อาเจียน), `diarrhea` (ท้องเสีย), `gi_bleed` (อาเจียนเป็นเลือด/ถ่ายดำ/ถ่ายเป็นเลือด), `palpitation` (ใจสั่น), `weakness` (อ่อนเพลีย/กินไม่ได้), `allergy` (ผื่นแพ้เฉียบพลัน/Anaphylaxis), `urinary_retention` (ปัสสาวะไม่ออก), `dysuria` (ปัสสาวะแสบขัด), `hematuria` (ปัสสาวะเป็นเลือด)
- **กระดูก ทรวงอก หู-คอ-จมูก จักษุ ความดัน & จิตเวช (20–25, 46–50):** `back_pain` (ปวดหลัง), `neck_shoulder_pain` (ปวดต้นคอ/บ่า/หลังช่วงบน), `hemoptysis` (ไอเป็นเลือด), `epistaxis` (เลือดกำเดาไหล), `hypertension` (ตรวจพบความดันโลหิตสูง), `psychiatric_emergency` (เอะอะโวยวาย/จิตเวช), `eye_pain` (ปวดตา / เจ็บตา), `blurred_vision` (ตาเบลอ / ตามัวเฉียบพลัน), `foreign_body_throat` (สิ่งแปลกปลอม / ก้างปลาติดคอ), `ear_pain` (ปวดหู), `fracture_deformity` (กระดูกหัก / ข้อเคลื่อน / ผิดรูป)
- **อุบัติเหตุ สัตว์กัด สารพิษ & ทำร้ายตนเอง (26–33, 44):** `laceration_bleeding` (บาดแผลฉีกขาด/เลือดออก), `fall_trauma` (พลัดตกหกล้ม), `animal_bite` (สุนัข/แมว/สัตว์เลี้ยงลูกด้วยนมกัด), `venomous_bite` (แมลง/งู/สัตว์มีพิษกัดต่อย), `physical_assault` (ถูกทำร้ายร่างกาย), `traffic_accident` (อุบัติเหตุจราจร), `poisoning` (ได้รับสารพิษ/กินยาเกินขนาด), `self_harm` (ทำร้ายตนเอง/พยายามฆ่าตัวตาย), `head_injury` (บาดเจ็บศีรษะ — Isolated Head Injury + Canadian CT Head Rule)

### กลุ่มผู้ป่วยเด็กเฉพาะช่วงวัย (11 Active Pediatric Modules)
- **34 `pediatric_fever`** (ไข้ < 5 ปี: `≤ 28 วัน` / `> 28 วัน – ≤ 3 เดือน` / `> 3 – ≤ 12 เดือน` / `> 1 – 5 ปี`)
- **35 `pediatric_dyspnea`** (เหนื่อย/หายใจหอบ < 15 ปี: `≤ 6 เดือน` / `> 6 เดือน – ≤ 5 ปี` / `> 5 – 15 ปี`)
- **36 `pediatric_abdpain`** (ปวดท้อง < 12 ปี: `≤ 3 เดือน` / `> 3 เดือน – ≤ 3 ปี` / `> 3 – 12 ปี`)
- **37 `pediatric_vomiting`** (คลื่นไส้/อาเจียน < 12 ปี: `≤ 3 เดือน` / `> 3 เดือน – ≤ 3 ปี` / `> 3 – 12 ปี`)
- **38 `pediatric_seizure`** (ชัก/เกร็งกระตุก < 6 ปี: `≤ 1 เดือน` / `> 1 – ≤ 6 เดือน` / `> 6 เดือน – 6 ปี`)
- **39 `pediatric_lethargy`** (ซึมลง/ไม่ดูดนม < 1 ปี: `≤ 1 เดือน` / `> 1 – 12 เดือน`)
- **40 `pediatric_gi_bleed`** (เลือดออกทางเดินอาหาร < 10 ปี: `≤ 1 เดือน` / `> 1 เดือน – ≤ 1 ปี` / `> 1 – 10 ปี`)
- **41 `pediatric_chestpain`** (เจ็บแน่นหน้าอก < 15 ปี: `≤ 5 ปี` / `> 5 – 15 ปี`)
- **42 `pediatric_palpitation`** (ใจสั่น < 15 ปี: `≤ 1 ปี` / `> 1 – ≤ 5 ปี` / `> 5 – 15 ปี`)
- **43 `pediatric_syncope`** (หมดสติวูบ < 15 ปี: `≤ 1 ปี` / `> 1 – ≤ 5 ปี` / `> 5 – 15 ปี`)
- **45 `pediatric_head_injury`** (บาดเจ็บศีรษะ < 15 ปี — PECARN 2 ช่วงวัย: `≤ 2 ปี` / `> 2 – 15 ปี`)

---

## 🚀 วิธีเปิดใช้งาน การทดสอบ และ Deployment

1. **โหมดเปิดไฟล์ตรง (`file:///` — Zero-Build Demo / Standalone Intranet):**
   - ดับเบิลคลิกไฟล์ [`index.html`](index.html) เพื่อเปิดใช้งานใน Chrome, Edge หรือ Safari ได้ทันที
   - ทดสอบ QR Code ได้โดยต่อท้าย URL เช่น `?role=patient&queue=E3-054&hn=6788412&esi=3`
2. **โหมด Local Backend (Node.js >= 22.5 + Built-in SQLite + Centralized AI Proxy):**
   ```bash
   node server/api_server.js     # ค่าเริ่มต้นพอร์ต 3000 (/api/health, /__qr สำหรับสแกนทดสอบผ่าน Wi-Fi)
   ```
3. **โหมด Pilot VPS (`pilot-vps` branch + Docker Compose + Traefik HTTPS):**
   - ดูคู่มือฉบับเต็มที่ [`server/README_DEPLOYMENT.md`](server/README_DEPLOYMENT.md)
   - กิ่ง `pilot-vps` รวม [`server.js`](server.js) + `sync_manager.js` + `docker-compose.yml` สำหรับรัน container `er-assistant` พอร์ต `3001` พร้อม Persistent Volume `er_patient_data:/app/data`
4. **ชุดคำสั่งตรวจสอบคุณภาพบังคับ (Quality Gates):**
   ```bash
   node scripts/verify_cc.js --cc <cc_id>     # ตรวจโมดูลรายตัว 27 จุด (Quote, Core Freeze, UI & Seeds)
   node scripts/audit.js                      # ตรวจสถาปัตยกรรม + โควตาไฟล์ + สร้าง AUDIT_REPORT.md
   node tests/core_guard_test.js              # ตรวจ Core Guard 4 มิติ ครบทั้ง 50 โมดูล & 200 เคส
   node tests/responsive_guard_test.js        # ตรวจ Responsive UI & Mobile Safe Area 23 จุด
   node tests/triage_qr_bridge_test.js       # ตรวจ Triage Simulator, QR Hydration & Bridge 80 จุด
   node tests/feedback_and_backend_test.js    # ตรวจ Feedback, SQLite REST API, TTL & AI Proxy (Stage 1-3)
   node tests/system_logs_test.js             # ตรวจ Zero-PHI System Logs, RBAC, Shift & AI Telemetry
   ```

---

## ⚖️ สัญญาอนุญาตและข้อจำกัดความรับผิดชอบทางการแพทย์ (License, Attribution & Medical Disclaimer)

- **สัญญาอนุญาตหลัก (Open Source License):** โปรเจกต์นี้ (รวมถึงซอร์สโค้ด โมดูลอาการนำ และเอกสารทางคลินิก) เผยแพร่ภายใต้สัญญาอนุญาต **[Apache License 2.0](LICENSE)** โดย `Copyright 2026 Pittayut Jansutjawan (Moggu-hub)` — สามารถนำไปใช้งาน ดัดแปลง และต่อยอดในโรงพยาบาลหรือระบบ HIS ได้อย่างเสรีตามเงื่อนไขของไลเซนส์ (เมื่อนำไปแจกจ่ายหรือต่อยอด กรุณาแนบ [`LICENSE`](LICENSE) และ [`NOTICE`](NOTICE) ไว้ด้วยเสมอ)
- **สถานะชื่อหน่วยงาน (Non-Endorsement Notice — Apache-2.0 Section 6):** การอ้างอิงชื่อ *"โรงพยาบาลราชบุรี"* หรือ *"ห้องฉุกเฉิน โรงพยาบาลราชบุรี"* ในเอกสารและต้นแบบเป็นการระบุบริบททางการแพทย์ขณะออกแบบเท่านั้น ไม่ได้ให้สิทธิ์การใช้เครื่องหมายการค้า ชื่อหน่วยงาน หรือถือเป็นการรับรองอย่างเป็นทางการจากโรงพยาบาลราชบุรีหรือกระทรวงสาธารณสุข โปรดดูรายละเอียดเพิ่มเติมใน [`NOTICE`](NOTICE)
- **ข้อจำกัดความรับผิดชอบทางการแพทย์และ PDPA (Medical & PDPA Disclaimer):**
  - ระบบนี้พัฒนาขึ้นเพื่อเป็น **เครื่องมือช่วยซักประวัติและเรียบเรียงเอกสารทางคลินิก (Clinical Intake & Documentation Aid)** เท่านั้น **ไม่ใช่เครื่องมือแพทย์รับรอง (Not a Certified Medical Device / SaMD)**
  - ตัวแจ้งเตือน `Red Flag`, ระดับ ESI และการสรุปผลโดย AI เป็นเพียงข้อมูลประกอบ **ห้ามใช้ทดแทน** การซักประวัติ-ตรวจร่างกายจริงและการตัดสินใจทางคลินิกของแพทย์และพยาบาลวิชาชีพ
  - โรงพยาบาลหรือผู้ที่นำระบบไปติดตั้งใช้งานต้องรับผิดชอบการตรวจสอบความถูกต้องทางคลินิก การอนุมัติใช้งานในองค์กร และการปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) ด้วยตนเองทั้งหมด
- **เอกสารกำกับ Open Source เพิ่มเติม:** [`LICENSE`](LICENSE) | [`NOTICE`](NOTICE) | [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) | [`CONTRIBUTING.md`](CONTRIBUTING.md) | [`SECURITY.md`](SECURITY.md)
