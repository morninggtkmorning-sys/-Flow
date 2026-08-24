# 02. โครงสร้างฐานข้อมูลและการออกแบบ API (Database Schema & API Specification)
**โครงการ:** ระบบเว็บแอปพลิเคชันจัดการตารางเรียนและจดบันทึกการบ้าน (School Schedule & Homework Tracker)

---

## 1. โครงสร้างฐานข้อมูลบน Google Sheets (Database Schema)
เนื่องจากระบบใช้ Google Sheets เป็นฐานข้อมูลหลักผ่าน Service Account จึงจัดวางโครงสร้างแบ่งเป็น 3 Worksheets (Tabs) ภายในไฟล์สเปรดชีตหลัก โดยทำหน้าที่เหมือนตารางใน Relational Database ดังนี้:

### 1.1 แผ่นงาน: `Users` (ตารางข้อมูลผู้ใช้)
ใช้เก็บข้อมูลการพิสูจน์ตัวตนและสิทธิ์

| ชื่อคอลัมน์ (Header) | ประเภทข้อมูล | คำอธิบาย | ตัวอย่างข้อมูล |
| :--- | :--- | :--- | :--- |
| `user_id` | String (UUID) | รหัสประจำตัวผู้ใช้ (Primary Key) | `usr_b39f1c72` |
| `email` | String | อีเมลของผู้ใช้ (ต้องเป็นค่าไม่ซ้ำ) | `student@school.ac.th` |
| `password_hash` | String | รหัสผ่านที่แฮชแล้ว (เว้นว่างหากใช้ Google OAuth) | `$2b$10$X7...` |
| `auth_provider` | String | ช่องทางการเข้าสู่ระบบ (`local` หรือ `google`) | `google` |
| `role` | String | บทบาทผู้ใช้ (`student` หรือ `admin`) | `student` |
| `created_at` | Timestamp | วันที่และเวลาสมัครสมาชิก (ISO 8601) | `2026-06-15T09:00:00Z` |
| `last_login` | Timestamp | วันที่และเวลาเข้าสู่ระบบล่าสุด | `2026-06-15T09:15:00Z` |

### 1.2 แผ่นงาน: `Schedules` (ตารางข้อมูลตารางเรียน)
ใช้เก็บตารางเรียนรายสัปดาห์ของผู้ใช้แต่ละคน

| ชื่อคอลัมน์ (Header) | ประเภทข้อมูล | คำอธิบาย | ตัวอย่างข้อมูล |
| :--- | :--- | :--- | :--- |
| `schedule_id` | String (UUID) | รหัสตารางเรียน (Primary Key) | `sch_a1b2c3d4` |
| `user_id` | String (UUID) | รหัสผู้ใช้ที่เป็นเจ้าของตาราง (Foreign Key) | `usr_b39f1c72` |
| `subject_name` | String | ชื่อวิชาเรียน | `Advanced Mathematics` |
| `day_of_week` | Integer | วันที่เรียน (1=จันทร์, 2=อังคาร, ..., 7=อาทิตย์) | `1` |
| `start_time` | String | เวลาเริ่มเรียน (ฟอร์แมต HH:MM) | `08:30` |
| `end_time` | String | เวลาสิ้นสุดการเรียน (ฟอร์แมต HH:MM) | `10:30` |
| `location` | String | ห้องเรียน หรืออาคารเรียน | `Room 403, Building 3` |
| `color_code` | String | รหัสสี HEX สำหรับแสดงผลบน UI | `#3B82F6` |

### 1.3 แผ่นงาน: `Homeworks` (ตารางข้อมูลการบ้าน)
ใช้เก็บรายการงานและการบ้านที่บันทึกไว้

| ชื่อคอลัมน์ (Header) | ประเภทข้อมูล | คำอธิบาย | ตัวอย่างข้อมูล |
| :--- | :--- | :--- | :--- |
| `task_id` | String (UUID) | รหัสการบ้าน (Primary Key) | `tsk_9e8d7c6b` |
| `user_id` | String (UUID) | รหัสผู้ใช้ที่เป็นเจ้าของงาน (Foreign Key) | `usr_b39f1c72` |
| `schedule_id` | String (UUID) | เชื่อมโยงกับวิชาเรียน (Foreign Key, ใส่ว่างได้) | `sch_a1b2c3d4` |
| `title` | String | หัวข้อหรือชื่อของการบ้าน | `Exercise 3.2 Page 45` |
| `description` | String | รายละเอียดเพิ่มเติมของการบ้าน | `ส่งผ่านระบบ Google Classroom` |
| `due_date` | Timestamp | วันเวลาที่กำหนดส่ง (ISO 8601) | `2026-06-18T16:30:00Z` |
| `status` | String | สถานะการทำงาน (`pending`, `completed`) | `pending` |
| `created_at` | Timestamp | วันที่บันทึกข้อมูลการบ้าน | `2026-06-15T09:20:00Z` |

---

## 2. ข้อกำหนดทางเทคนิคด้าน API (API Specification)
API ทั้งหมดจะรันอยู่บนระบบ Serverless ของ Cloudflare Workers และสื่อสารด้วยรูปแบบ JSON โดยกำหนด Endpoint สำคัญดังนี้:

### 2.1 กลุ่มการยืนยันตัวตน (Authentication Endpoints)
* `POST /api/auth/register`
  * **คำอธิบาย:** สมัครสมาชิกใหม่ (Traditional)
  * **Request Body:** `{"email": "...", "password": "..."}`
  * **Response (201):** `{"success": true, "message": "User registered successfully"}`
* `POST /api/auth/login`
  * **คำอธิบาย:** เข้าสู่ระบบด้วย Email/Password ตรวจสอบ Hash และออก HttpOnly JWT Cookie
  * **Request Body:** `{"email": "...", "password": "..."}`
  * **Response (200):** `{"success": true, "user": {"email": "...", "role": "student"}}`
* `POST /api/auth/google`
  * **คำอธิบาย:** ส่ง Google ID Token ที่ได้จาก Frontend มาทวนสอบความถูกต้องเพื่อยืนยันตัวตน
  * **Request Body:** `{"id_token": "eyJhbGci..."}`
  * **Response (200/210):** คืนค่า JWT Session กลับไปในรูปแบบ HttpOnly Cookie

### 2.2 กลุ่มการจัดการตารางเรียน (Schedule Endpoints)
* `GET /api/schedules`
  * **คำอธิบาย:** ดึงข้อมูลตารางเรียนทั้งหมดของผู้ใช้ที่ระบุใน JWT Token เท่านั้น
  * **Headers:** ต้องมี Cookie บันทึก JWT
  * **Response (200):** `{"success": true, "data": [{"schedule_id": "...", "subject_name": "..."}, ...]}`
* `POST /api/schedules/bulk`
  * **คำอธิบาย:** นำเข้าข้อมูลตารางเรียนจำนวนมากจากไฟล์ CSV/Excel (ที่แปลงมาเป็น JSON Array จาก Frontend)
  * **Request Body:** `{"data": [{"subject_name": "Math", "day_of_week": 1, ...}, ...]}`
  * **Response (200):** `{"success": true, "imported_rows": 12}`

### 2.3 กลุ่มการจัดการการบ้าน (Homework Endpoints)
* `GET /api/homeworks`
  * **คำอธิบาย:** ดึงข้อมูลการบ้านทั้งหมดของผู้ใช้พร้อมคำนวณสถิติภาพรวมส่งกลับไปด้วย
  * **Response (200):** `{"success": true, "statistics": {"pending": 4, "completed": 10, "due_soon": 1}, "data": [...]}`
* `POST /api/homeworks`
  * **คำอธิบาย:** เพิ่มบันทึกการบ้านใหม่
  * **Request Body:** `{"title": "...", "due_date": "...", "schedule_id": "..."}`
  * **Response (210):** คืนข้อมูลการบ้านที่ถูกสร้างสำเร็จพร้อม ID
* `PUT /api/homeworks/:id`
  * **คำอธิบาย:** อัปเดตสถานะหรือรายละเอียดการบ้าน (เช่น เปลี่ยนจาก pending เป็น completed)
  * **Request Body:** `{"status": "completed"}`
  * **Response (200):** `{"success": true, "message": "Task updated successfully"}`