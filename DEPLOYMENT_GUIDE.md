# 🎯 DEPLOYMENT GUIDE - Creative Ads Manager

## 🚀 ตัวเลือกการ Deploy (เลือกอันใดอันหนึ่ง)

### 1. Vercel (แนะนำ - เร็วที่สุด)
1. ไป [vercel.com/new](https://vercel.com/new)
2. เลือก "Deploy from Git Repository" หรือ "Upload"
3. อัพโหลดไฟล์ทั้งหมดจากโฟลเดอร์ `creative-ads-production`
4. เคลิก "Deploy"
5. รอ 30 วินาที จะได้ URL ทันที

**URL จะได้แบบ**: `https://creative-ads-manager-xxx.vercel.app/`

### 2. Netlify
1. ไป [netlify.com/drop](https://netlify.com/drop)
2. ลากโฟลเดอร์ `creative-ads-production` ทั้งโฟลเดอร์
3. ได้ URL ทันที

**URL จะได้แบบ**: `https://amazing-site-123456.netlify.app/`

### 3. GitHub Pages
1. สร้าง repository ใหม่ชื่อ `creative-ads-manager`
2. อัพโหลดไฟล์ทั้งหมด
3. ไป Settings > Pages
4. เลือก Deploy from a branch (main)
5. เลือก folder: / (root)

**URL จะได้แบบ**: `https://yourusername.github.io/creative-ads-manager/`

### 4. Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### 5. Surge.sh
```bash
npm install -g surge
cd creative-ads-production
surge
```

---

## 🔑 การตั้งค่า MiniMax API

### วิธีที่ 1: Environment Variables
สร้างไฟล์ `.env`:
```
MINIMAX_API_KEY=your_api_key_here
```

### วิธีที่ 2: localStorage
เปิดแอปและรันใน console:
```javascript
localStorage.setItem('minimax_api_key', 'your_api_key_here');
```

### วิธีที่ 3: แอปพลิเคชัน
1. เปิดแอป
2. เมื่อมีแจ้งเตือน ใส่ API key
3. คลิกบันทึก

---

## 📱 Features ที่ได้

✅ **Facebook Caption Generator** - สร้างคำอธิบายโพสต์
✅ **Sora 2 Video Prompts** - สร้างโปรเจ็กต์วิดีโอ  
✅ **Thai Voice Script Generator** - สร้างบทเสียง
✅ **MiniMax API Integration** - ข้อมูลอัพเดทอัตโนมัติ
✅ **PWA Support** - ใช้งานแบบ Offline
✅ **Mobile Responsive** - ทุกอุปกรณ์

---

## 🆘 การแก้ไขปัญหา

### ปัญหา: API ไม่เชื่อมต่อ
- ตรวจสอบ API key
- ดู Console (F12) เพื่อ debug
- ใช้ localStorage fallback

### ปัญหา: ไม่สามารถโหลดไฟล์
- ตรวจสอบการ deploy
- ตรวจสอบ path ของไฟล์
- ใช้ HTTPS เสมอ

### ปัญหา: Mobile ไม่ทำงาน
- ล้าง cache
- ใช้ Incognito mode
- ตรวจสอบ Service Worker

---

## 🎉 ผลลัพธ์ที่คาดหวัง

หลังจาก deploy แล้ว คุณจะได้:
- ✅ URL ที่ใช้งานได้ทันที
- ✅ แอปพลิเคชันทำงานครบทุกฟีเจอร์
- ✅ API integration พร้อมใช้งาน
- ✅ Mobile และ Desktop support
- ✅ Offline capability (PWA)

**เวลาที่ใช้ในการ deploy: 1-5 นาที**