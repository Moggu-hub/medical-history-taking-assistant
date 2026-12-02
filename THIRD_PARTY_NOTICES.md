# ประกาศลิขสิทธิ์องค์ประกอบภายนอก (Third-Party Software & Asset Notices)

โปรเจกต์ **MedHistory Assistant (Smart Triage & Clinical Intake Assistant)** พัฒนาภายใต้สัญญาอนุญาต **Apache License 2.0** และมีการใช้งานไลบรารี ไอคอน และฟอนต์โอเพนซอร์สภายนอกดังรายการต่อไปนี้ ซึ่งทุกองค์ประกอบมีสัญญาอนุญาตที่เข้ากันได้ (Compatible) กับ Apache License 2.0:

| องค์ประกอบ (Component) | เวอร์ชัน / แหล่งอ้างอิงในโปรเจกต์ | สัญญาอนุญาต (License) | วัตถุประสงค์การใช้งาน |
| :--- | :--- | :--- | :--- |
| **`pg` (`node-postgres`)** | `^8.13.1` (`package.json` `optionalDependencies`) | **MIT License** | ตัวเชื่อมฐานข้อมูล PostgreSQL สำหรับโหมดเซิร์ฟเวอร์ (ตัวเลือกเสริม) |
| **Tailwind CSS** | Play CDN (`https://cdn.tailwindcss.com` ใน `index.html`) | **MIT License** | ระบบตกแต่งส่วนติดต่อผู้ใช้ฝั่งเบราว์เซอร์ (Zero-Build CDN) |
| **Lucide Icons** | `https://unpkg.com/lucide@latest` (ใน `index.html`) | **ISC License** | ชุดไอคอนเวกเตอร์ในหน้าจอคนไข้และแพทย์ |
| **QRCode.js** | `1.0.0` (`https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js` ใน `index.html`) | **MIT License** | การสร้าง QR Code สำหรับคิวคัดกรองและทดสอบผ่าน LAN |
| **Google Fonts: Prompt & JetBrains Mono** | `https://fonts.googleapis.com` (ใน `index.html`) | **SIL Open Font License 1.1 (OFL-1.1)** | ฟอนต์ภาษาไทย/อังกฤษสำหรับส่วนติดต่อผู้ใช้และตัวแสดง JSON/Code |
| **Node.js Runtime & Built-in Modules** | `>=22.5.0` (`node:sqlite`, `http`, `crypto`, `fs`, `path`, `os`, `vm`, `child_process`) | **MIT License** (Node.js License) | เซิร์ฟเวอร์ API, ฐานข้อมูล SQLite ในตัว, การเข้ารหัส AES-256-GCM และชุดทดสอบ |

---

## กฎการดูแลรายการไลบรารีเมื่อพัฒนาต่อในอนาคต (Future Dependency Maintenance Rule)

ทุกครั้งที่มีการเพิ่มไลบรารี npm ใหม่, สคริปต์ CDN, ชุดไอคอน, ฟอนต์ หรือโมเดล/ชุดข้อมูลภายนอกในเวอร์ชันถัดไป:

1. **ตรวจสอบความเข้ากันได้ของ License กับ Apache-2.0 ก่อนใช้งานเสมอ:**
   - **ใช้ได้ (Compatible Permissive Licenses):** `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `CC0-1.0`, `SIL OFL-1.1` (สำหรับฟอนต์เท่านั้น)
   - **หลีกเลี่ยง / ห้ามผสมเข้ากับโปรเจกต์โดยตรง (Incompatible Copyleft Licenses):** `GPL-2.0`, `GPL-3.0`, `AGPL-3.0` (เนื่องจากเงื่อนไข Copyleft จะบังคับให้โค้ดส่วนอื่นต้องเปลี่ยนไปใช้ไลเซนส์แบบเดียวกัน) รวมถึงไลเซนส์ที่ห้ามใช้เชิงพาณิชย์ (`CC BY-NC`) หรือซอร์สที่ไม่มี License ชัดเจน
2. **อัปเดตตารางในไฟล์ `THIRD_PARTY_NOTICES.md` นี้ทันที** พร้อมระบุชื่อแพ็กเกจ เวอร์ชัน สัญญาอนุญาต และที่มาให้ครบถ้วนก่อน release หรือ push ขึ้น GitHub
3. **ห้ามนำไฟล์หรือแบบฟอร์มที่มีลิขสิทธิ์เชิงพาณิชย์/สถาบันมาฝังตรงในโค้ด** หากไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร (เช่น แบบประเมินทางคลินิกที่มีลิขสิทธิ์เฉพาะหรือข้อสอบ/ตำราที่มีลิขสิทธิ์)
