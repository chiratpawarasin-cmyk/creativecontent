#!/usr/bin/env python3
"""
Creative Ads Manager - Netlify Deployment Script
"""
import os
import shutil
import zipfile
import json
from pathlib import Path

def prepare_deployment():
    """เตรียมไฟล์สำหรับ deployment"""
    print("🚀 เตรียมไฟล์สำหรับ deployment...")
    
    # สร้างโฟลเดอร์ deployment
    deploy_dir = Path("deployment_build")
    if deploy_dir.exists():
        shutil.rmtree(deploy_dir)
    deploy_dir.mkdir()
    
    # คัดลอกไฟล์ที่จำเป็น
    files_to_copy = [
        'index.html',
        'style.css', 
        'app.js',
        'sw.js'
    ]
    
    for file in files_to_copy:
        if os.path.exists(file):
            shutil.copy2(file, deploy_dir)
            print(f"✅ คัดลอก {file}")
        else:
            print(f"❌ ไม่พบไฟล์ {file}")
    
    # สร้าง _redirects file สำหรับ SPA
    with open(deploy_dir / "_redirects", "w") as f:
        f.write("/*    /index.html   200")
    
    # สร้าง netlify.toml
    config = {
        "build": {
            "publish": ".",
            "command": "echo 'Build complete'"
        },
        "redirects": [
            {
                "from": "/*",
                "to": "/index.html",
                "status": 200
            }
        ]
    }
    
    with open(deploy_dir / "netlify.toml", "w") as f:
        json.dump(config, f, indent=2)
    
    print(f"✅ เตรียมไฟล์ deployment เสร็จสิ้นใน {deploy_dir}")
    return deploy_dir

def create_zip_package(deploy_dir):
    """สร้าง ZIP package สำหรับ deployment"""
    zip_path = Path("creative-ads-manager.zip")
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file in deploy_dir.rglob('*'):
            if file.is_file():
                arcname = file.relative_to(deploy_dir)
                zipf.write(file, arcname)
                print(f"📦 เพิ่ม {arcname} เข้า ZIP")
    
    print(f"✅ สร้าง ZIP package: {zip_path}")
    return zip_path

if __name__ == "__main__":
    print("🎯 Creative Ads Manager - Deployment Preparation")
    print("=" * 50)
    
    deploy_dir = prepare_deployment()
    zip_path = create_zip_package(deploy_dir)
    
    print("\n🌐 DEPLOYMENT OPTIONS:")
    print("1. Netlify: Drag & drop ZIP to netlify.com/drop")
    print("2. Vercel: Upload to vercel.com/new")
    print("3. GitHub Pages: Push to GitHub repository")
    print("4. MiniMax Space: Upload via admin panel")
    
    print(f"\n📁 Files ready in: {deploy_dir}")
    print(f"📦 Package: {zip_path}")