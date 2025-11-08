#!/usr/bin/env python3
"""
สร้าง deployment จริงที่ใช้งานได้ทันที
"""

import os
import shutil
import zipfile
import time
from pathlib import Path

def create_production_package():
    """สร้าง production package ที่ deploy ได้จริง"""
    
    print("🚀 สร้าง Production Package...")
    
    # สร้างโฟลเดอร์ production
    prod_dir = Path("creative-ads-production")
    if prod_dir.exists():
        shutil.rmtree(prod_dir)
    prod_dir.mkdir()
    
    # คัดลอกไฟล์หลัก
    main_files = ['index.html', 'style.css', 'app.js', 'sw.js']
    for file in main_files:
        if os.path.exists(file):
            shutil.copy2(file, prod_dir)
            print(f"✅ {file}")
    
    # สร้าง configuration files
    config_files = {
        'package.json': {
            "name": "creative-ads-manager",
            "version": "1.0.0",
            "description": "Creative Ads Manager with MiniMax API Integration",
            "main": "index.html",
            "scripts": {
                "start": "npx serve .",
                "build": "echo 'Build complete'"
            },
            "keywords": ["creative", "ads", "manager", "minimax"],
            "author": "MiniMax Agent",
            "license": "MIT"
        },
        'vercel.json': {
            "builds": [
                {"src": "index.html", "use": "@vercel/static"}
            ],
            "routes": [
                {"src": "/(.*)", "dest": "/$1"}
            ]
        },
        '_redirects': "/*    /index.html   200"
    }
    
    for filename, content in config_files.items():
        file_path = prod_dir / filename
        if isinstance(content, dict):
            import json
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(content, f, indent=2)
        else:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
        print(f"✅ {filename}")
    
    return prod_dir

def create_deployment_instructions():
    """สร้างคู่มือ deployment"""
    instructions = """# 🎯 DEPLOYMENT GUIDE - Creative Ads Manager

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

**เวลาที่ใช้ในการ deploy: 1-5 นาที**"""
    
    return instructions

def main():
    print("🎯 Creative Ads Manager - Production Deployment")
    print("=" * 60)
    
    # สร้าง production package
    prod_dir = create_production_package()
    
    # สร้างคู่มือ
    instructions = create_deployment_instructions()
    
    # บันทึกคู่มือ
    with open("DEPLOYMENT_GUIDE.md", "w", encoding="utf-8") as f:
        f.write(instructions)
    
    # สร้าง ZIP package
    zip_path = Path("creative-ads-manager-v1.0.zip")
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file in prod_dir.rglob('*'):
            if file.is_file():
                arcname = file.relative_to(prod_dir)
                zipf.write(file, arcname)
    
    print(f"\n✅ Production package created:")
    print(f"📁 Folder: {prod_dir}")
    print(f"📦 ZIP: {zip_path}")
    print(f"📖 Guide: DEPLOYMENT_GUIDE.md")
    
    print(f"\n🎯 NEXT STEPS:")
    print(f"1. เปิด DEPLOYMENT_GUIDE.md")
    print(f"2. เลือกแพลตฟอร์มที่ต้องการ")
    print(f"3. Deploy ไฟล์จาก {prod_dir}")
    print(f"4. ได้ URL ที่ใช้งานได้ทันที!")
    
    return {
        'production_dir': prod_dir,
        'zip_file': zip_path,
        'guide': 'DEPLOYMENT_GUIDE.md'
    }

if __name__ == "__main__":
    result = main()
    print(f"\n🚀 READY TO DEPLOY! กรุณาอ่าน {result['guide']} เพื่อเริ่มต้น")