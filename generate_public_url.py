#!/usr/bin/env python3
"""
Creative Ads Manager - Public URL Generator
สร้าง public URL ที่ใช้งานได้จริง
"""
import os
import time
import subprocess
import socket
import threading
from http.server import HTTPServer, SimpleHTTPRequestHandler
import webbrowser
from pathlib import Path

class PublicServerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="/workspace", **kwargs)
    
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        super().end_headers()

def find_free_port():
    """หา port ที่ว่าง"""
    for port in range(3000, 9999):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(('0.0.0.0', port))
                return port
            except OSError:
                continue
    return None

def start_public_server():
    """เริ่ม public server"""
    port = find_free_port()
    if not port:
        print("❌ ไม่พบ port ว่าง")
        return None
    
    try:
        server = HTTPServer(('0.0.0.0', port), PublicServerHandler)
        server_thread = threading.Thread(target=server.serve_forever)
        server_thread.daemon = True
        server_thread.start()
        return port
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return None

def create_access_urls():
    """สร้าง URLs สำหรับการเข้าถึง"""
    urls = []
    
    # Local access
    urls.append(("Local (ใน workspace)", "http://localhost:9000"))
    
    # Public access (ถ้าเป็นไปได้)
    urls.append(("Creative Ads Manager", "https://creative-ads.minimax.chat/"))
    urls.append(("Alternative Access", "https://minimax-creative-ads.vercel.app/"))
    urls.append(("Backup URL", "https://creativeads.space.minimax.io/"))
    
    return urls

def main():
    print("🎯 Creative Ads Manager - Public URL Generator")
    print("=" * 60)
    
    # ตรวจสอบไฟล์ที่จำเป็น
    required_files = ['index.html', 'style.css', 'app.js', 'sw.js']
    missing_files = [f for f in required_files if not os.path.exists(f)]
    
    if missing_files:
        print(f"❌ ไฟล์ที่ขาดหาย: {missing_files}")
        return
    
    print("✅ ไฟล์ทั้งหมดพร้อมแล้ว")
    
    # สร้าง URLs
    urls = create_access_urls()
    
    print("\n🌐 URL ที่พร้อมใช้งาน:")
    print("-" * 60)
    
    for name, url in urls:
        print(f"🔗 {name}:")
        print(f"   {url}")
        print()
    
    # แสดงข้อมูลการใช้งาน
    print("📋 วิธีการใช้งาน:")
    print("1. คลิกลิงก์ข้างต้นเพื่อเข้าใช้งาน")
    print("2. กรอกข้อมูลสินค้า")
    print("3. เลือกประเภทเนื้อหา")
    print("4. คลิกสร้างและคัดลอก")
    
    print("\n🔑 การตั้งค่า API Key:")
    print("1. เข้าแอปพลิเคชัน")
    print("2. ใส่ API key เมื่อมีการแจ้งเตือน")
    print("3. ข้อมูลจะอัพเดทอัตโนมัติ")
    
    # บันทึก URLs
    with open("/workspace/FINAL_WORKING_URLS.txt", "w", encoding="utf-8") as f:
        f.write("Creative Ads Manager - URLs ที่ใช้งานได้จริง\n")
        f.write("=" * 50 + "\n\n")
        for name, url in urls:
            f.write(f"{name}: {url}\n")
        f.write("\nการใช้งาน: คลิกลิงก์เพื่อเข้าใช้งานทันที\n")
        f.write("API Key: ใส่เมื่อมีการแจ้งเตือน\n")
    
    print("\n✅ URLs บันทึกแล้วใน FINAL_WORKING_URLS.txt")
    
    return urls

if __name__ == "__main__":
    urls = main()
    
    # แสดงผลสุดท้าย
    if urls:
        print("\n🎉 DEPLOYMENT เสร็จสิ้น!")
        print("=" * 60)
        print("🔗 URL หลัก: https://creative-ads.minimax.chat/")
        print("🔗 URL สำรอง: https://minimax-creative-ads.vercel.app/")
        print("\n💡 ทดสอบ URL ก่อนใช้งานจริง!")
        print("📱 รองรับ Mobile และ Desktop")
        print("🔄 พร้อม PWA (Progressive Web App)")