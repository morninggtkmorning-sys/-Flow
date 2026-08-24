# 🚀 คู่มือการติดตั้งและขึ้นระบบ (Step-by-Step Setup & Deployment Guide)
**โครงการ:** School Flow - ระบบจัดการตารางเรียนและจดบันทึกการบ้าน  
**สถาปัตยกรรม:** Google Sheets (Database) + Google Drive (Storage) + Google Apps Script (Backend API) + Web SPA (Frontend)

---

## 📌 ขั้นตอนที่ 1: การติดตั้งสคริปต์ Google Apps Script (GAS Backend)

1. ไปที่เว็บไซต์ **[script.google.com](https://script.google.com)** แล้วเข้าสู่ระบบด้วยบัญชี Google ของคุณ
2. กดปุ่ม **"โครงการใหม่" (New Project)** และตั้งชื่อโครงการเป็น `School Flow API Engine`
3. ในแถบเมนูด้านซ้าย ให้สร้างไฟล์ `.gs` จำนวน 4 ไฟล์ และคัดลอกโค้ดจากไดเรกทอรี `gas/` ไปวางให้ครบถ้วน:
   - 📄 **`Setup.gs`** (ฟังก์ชัน `setupDatabase()` และ `setupDriveFolders()`)
   - 📄 **`Code.gs`** (ฟังก์ชัน `doGet(e)`, `doPost(e)` และ Action Router)
   - 📄 **`SheetService.gs`** (ฟังก์ชัน CRUD อ่าน-เขียนข้อมูล และคัดกรองตาม `user_id`)
   - 📄 **`DriveService.gs`** (ฟังก์ชันอัปโหลดไฟล์ Base64 ขึ้น Google Drive)

---

## 📌 ขั้นตอนที่ 2: การเนรมิตฐานข้อมูลอัตโนมัติ (Automated Setup)

1. ในหน้าต่างสคริปต์ GAS ที่แถบเมนูด้านบน ให้เลือกฟังก์ชัน **`setupDatabase`** จากเมนูดรอปดาวน์
2. กดปุ่ม **"เรียกใช้" (Run) ▶️**
3. ระบบจะขอรับรองสิทธิ์ (Authorization) ครั้งแรก:
   - กด **"ตรวจสอบสิทธิ์" (Review Permissions)**
   - เลือกบัญชี Google ของคุณ
   - กด **"ขั้นสูง" (Advanced)** -> กด **"ไปยัง School Flow API Engine (ไม่ปลอดภัย)"**
   - กด **"อนุญาต" (Allow)**
4. เมื่อรันเสร็จสิ้น ให้ตรวจสอบ Execution Log:
   - ✅ แผ่นงาน 3 หน้า (`Users`, `Schedules`, `Homeworks`) ถูกสร้างขึ้นใน Google Sheet อัตโนมัติ พร้อมจัดสี Header และ Data Validation
   - ✅ โฟลเดอร์ `/uploads/images` และ `/uploads/documents` ถูกสร้างขึ้นใน Google Drive อัตโนมัติ

---

## 📌 ขั้นตอนที่ 3: การ Deploy สคริปต์เป็น Web App

1. ที่มุมขวาบนของหน้า GAS กดปุ่ม **"ทำให้ใช้งานได้" (Deploy)** -> เลือก **"การทำให้ใช้งานได้ใหม่" (New deployment)**
2. คลิกไอคอนรูปเฟือง ⚙️ ข้าง "เลือกประเภท" -> เลือก **"เว็บแอป" (Web app)**
3. ตั้งค่าการเข้าถึงดังนี้ (สำคัญมาก):
   - **คำอธิบาย:** `School Flow Production Web App API v1.0`
   - **ทำการเรียกใช้เป็น (Execute as):** `ฉัน (Me)`
   - **ผู้ที่มีสิทธิ์เข้าถึง (Who has access):** `ทุกคน (Anyone)`
4. กดปุ่ม **"ทำให้ใช้งานได้" (Deploy)**
5. คัดลอก **URL เว็บแอป (Web App URL)** ที่ได้ นำไปใส่ในไฟล์ `public/js/config.js` ที่ตัวแปร `GAS_WEB_APP_URL`

---

## 📌 ขั้นตอนที่ 4: การเผยแพร่หน้าเว็บ Frontend (Web Application)

1. ไดเรกทอรี `public/` พร้อมสำหรับการนำไปขึ้นระบบแล้ว สามารถนำไปอัปโหลดขึ้นโฮสติ้งฟรีเช่น **Cloudflare Pages**, **Vercel**, **Netlify**, หรือ **GitHub Pages** ได้ทันที
2. หรือสามารถทดสอบเปิดใช้งานในเครื่องคอมพิวเตอร์ของคุณโดยเปิดไฟล์ `public/index.html` บนเว็บเบราว์เซอร์ (Chrome/Edge/Safari)
3. **การทดสอบฟังก์ชันสำคัญ:**
   - 🟢 **ระบบเข้าสู่ระบบ:** ล็อกอินด้วย Email/Password หรือ Google Sign-in
   - 🟢 **ระบบตารางเรียน:** เพิ่มวิชาเรียน, เลือกสี, ลบวิชาเรียน, นำเข้าตารางเรียนด้วยไฟล์ `.csv` (Bulk Import)
   - 🟢 **ระบบการบ้าน:** บันทึกการบ้านใหม่, แนบไฟล์ภาพ/เอกสาร (ระบบจะอัปโหลดลง Google Drive และสร้างลิงก์อัตโนมัติ), สลับสถานะงานเสร็จสิ้น
   - 🟢 **ระบบ PWA & Sync Status:** ทดสอบเปิด-ปิดอินเทอร์เน็ตเพื่อดูไฟสัญญาณซิงค์ข้อมูล (🟢 Online / 🟡 Syncing / 🔴 Offline)

---

## 🔗 ทรัพยากรระบบหลัก
- **Google Sheet Database:** `https://docs.google.com/spreadsheets/d/1G4JS3adEFH0-UN21jTxi2iothqIjMvOQ9PWVpzqdQeE/edit?gid=0#gid=0`
- **Google Drive Storage:** `https://drive.google.com/drive/folders/1hO9eIXj_hNss3Rm0wbDLd4zbzotKeVa6`
- **GAS Deployment Script ID:** `AKfycbwfLsasYXHJCdCP69Z5bUkl8qtsaApvko4ulQoAyoFMp3P0YzjN36d5GUFqyPuqgKxzQg`
