# นโยบายความปลอดภัยและ PDPA (Security & PDPA Reporting Policy)

โปรเจกต์ **MedHistory Assistant** ให้ความสำคัญสูงสุดต่อความปลอดภัยของข้อมูลผู้ป่วย (PDPA) ความมั่นคงปลอดภัยของซอฟต์แวร์ และความปลอดภัยทางคลินิกในการคัดกรองผู้ป่วย

---

## 1. การแจ้งช่องโหว่ความปลอดภัยและบั๊กที่กระทบความปลอดภัยผู้ป่วย (Responsible Disclosure)

**กรุณาอย่าเปิด Public GitHub Issue** สำหรับกรณีต่อไปนี้:
- ช่องโหว่ด้านความปลอดภัยของเซิร์ฟเวอร์ API, ระบบสิทธิ์ (RBAC / Staff PIN), การเข้ารหัส API Key (`AES-256-GCM`) หรือการรั่วไหลของข้อมูล
- พบ Secret, Token หรือ API Key หลุดอยู่ใน Repository
- ข้อผิดพลาดร้ายแรงทางตรรกะ (Clinical Safety Bug) ที่อาจทำให้ Red Flag สำคัญไม่ทำงาน

กรุณารายงานแบบส่วนตัวผ่านช่องทาง **GitHub Private Vulnerability Reporting / Security Advisories** ของโปรเจกต์:
- https://github.com/Moggu-hub/medical-history-taking-assistant/security

---

## 2. กฎเหล็กห้ามเผยแพร่ข้อมูลผู้ป่วยจริงและคีย์ลับ (Strict Zero-PHI & Secret Rule)

ห้ามโพสต์ แนบไฟล์ หรือใส่ข้อมูลต่อไปนี้ลงใน GitHub Issues, Pull Requests, Discussions, Commit Messages หรือ Seed Cases เด็ดขาด:
- ชื่อ-นามสกุลจริง เลขบัตรประชาชน วันเดือนปีเกิด เลข HN/AN หมายเลขโทรศัพท์ หรือภาพหน้าจอที่มีข้อมูลผู้ป่วยจริง (Protected Health Information / Personal Data ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)
- Gemini API Key, OpenAI API Key, Master Key (`data/.ai_master.key`), รหัสผ่านฐานข้อมูล, ไฟล์ `.env` หรือไฟล์ฐานข้อมูล `.sqlite` จริง

*(โปรดใช้เฉพาะข้อมูลจำลองที่แต่งขึ้น 100% เช่น `seedPatients` ในโมดูลเมื่อเขียนตัวอย่างหรือรายงานบั๊ก)*

---

## 3. รายการตรวจสอบความปลอดภัยก่อนนำขึ้นใช้งานจริง (Deployment Security Checklist)

สำหรับโรงพยาบาลหรือผู้ดูแลระบบที่นำซอร์สโค้ดนี้ไปติดตั้งใช้งาน:
1. **เปลี่ยนรหัสผ่านและ PIN เริ่มต้นทุกบัญชี** (`Staff PIN` / `Admin PIN`) ก่อนเปิดใช้งานจริง ไม่ใช้ค่าทดสอบจากคู่มือ
2. **ปกป้องไฟล์ความลับฝั่งเซิร์ฟเวอร์:** ห้ามลบไฟล์ `.gitignore` ที่กัน `.env`, `data/`, `*.sqlite*` และใช้กลไกป้องกันของ `server/api_server.js` ที่บล็อกการเข้าถึง `/server/db.js`, `/.env` และ `/data/.ai_master.key` ด้วย `HTTP 403` อยู่แล้ว (ยืนยันใน `tests/feedback_and_backend_test.js`)
3. **เปิดใช้งานผ่าน HTTPS / TLS เสมอ** (เช่น Reverse Proxy ผ่าน Traefik / Nginx พร้อม Certificate ที่ถูกต้อง) เมื่อรับ-ส่งข้อมูลผู้ป่วยผ่านเครือข่ายโรงพยาบาลหรืออินเทอร์เน็ต
4. **ตั้งค่าระดับสิทธิ์ฐานข้อมูลและนโยบายการลบข้อมูล (Data Retention / Auto-TTL)** ให้สอดคล้องกับมาตรฐานสารสนเทศโรงพยาบาล (HA) และกฎหมาย PDPA ของประเทศไทย
