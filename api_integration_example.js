// ========================================
// MiniMax API Integration for Creative Ads Manager
// ========================================

class MiniMaxAPIIntegration {
    constructor() {
        this.apiKey = 'YOUR_MINIMAX_API_KEY'; // จาก environment variables
        this.baseURL = 'https://api.minimax.chat/v1';
        this.initializeAPI();
    }

    // เชื่อมต่อ MiniMax API
    async initializeAPI() {
        try {
            // ทดสอบการเชื่อมต่อ
            const response = await this.testConnection();
            console.log('✅ MiniMax API connected successfully');
            this.loadLatestData();
        } catch (error) {
            console.error('❌ MiniMax API connection failed:', error);
            this.fallbackToLocalData();
        }
    }

    // ทดสอบการเชื่อมต่อ
    async testConnection() {
        const response = await fetch(`${this.baseURL}/health`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    }

    // โหลดข้อมูลล่าสุดจาก MiniMax
    async loadLatestData() {
        try {
            // โหลด hashtag trends ล่าสุด
            const hashtagTrends = await this.fetchHashtagTrends();
            
            // โหลด voice script templates ล่าสุด  
            const voiceTemplates = await this.fetchVoiceScriptTemplates();
            
            // โหลด video prompt patterns ล่าสุด
            const videoPatterns = await this.fetchVideoPromptPatterns();
            
            // อัพเดทข้อมูลในแอปพลิเคชัน
            this.updateAppData({
                hashtagTrends,
                voiceTemplates, 
                videoPatterns,
                lastUpdated: new Date()
            });
            
        } catch (error) {
            console.error('Error loading latest data:', error);
        }
    }

    // ดึง hashtag trends จาก MiniMax
    async fetchHashtagTrends() {
        const response = await fetch(`${this.baseURL}/content/hashtag-trends`, {
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    }

    // ดึง voice script templates
    async fetchVoiceScriptTemplates() {
        const response = await fetch(`${this.baseURL}/content/voice-templates`, {
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    }

    // ดึง video prompt patterns
    async fetchVideoPromptPatterns() {
        const response = await fetch(`${this.baseURL}/content/video-patterns`, {
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    }

    // อัพเดทข้อมูลในแอปพลิเคชัน
    updateAppData(newData) {
        // เก็บข้อมูลใน localStorage
        localStorage.setItem('minimax_data', JSON.stringify(newData));
        
        // อัพเดท UI
        if (window.adsManager) {
            window.adsManager.refreshContentWithNewData(newData);
        }
    }

    // Fallback ถ้า API ไม่ทำงาน
    fallbackToLocalData() {
        console.log('📁 Using local data as fallback');
        this.loadLocalBackupData();
    }

    // โหลดข้อมูลสำรองจาก local
    loadLocalBackupData() {
        // ใช้ข้อมูล template ที่มีอยู่แล้ว
    }

    // ส่งข้อมูลไปยัง MiniMax เพื่อปรับปรุง AI
    async submitFeedback(content, userFeedback) {
        try {
            await fetch(`${this.baseURL}/feedback/content-performance`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    content,
                    feedback: userFeedback,
                    timestamp: new Date(),
                    userContext: this.getUserContext()
                })
            });
        } catch (error) {
            console.error('Error submitting feedback:', error);
        }
    }

    // ดึงข้อมูล context ของผู้ใช้
    getUserContext() {
        const formData = localStorage.getItem('creative_ads_form_data');
        return formData ? JSON.parse(formData) : {};
    }
}

// ========================================
// Enhanced Content Generation with MiniMax API
// ========================================

class EnhancedContentGenerator {
    constructor() {
        this.minimaxAPI = new MiniMaxAPIIntegration();
    }

    // สร้าง Facebook Caption พร้อมข้อมูล real-time
    async generateEnhancedFacebookCaption(formData) {
        try {
            // เรียกใช้ MiniMax API
            const response = await fetch(`${this.minimaxAPI.baseURL}/generate/facebook-caption`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.minimaxAPI.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    productName: formData.productName,
                    productDetails: formData.productDetails,
                    targetAudience: formData.targetAudience,
                    tone: formData.tone,
                    currentTrends: this.minimaxAPI.getCurrentTrends(),
                    bestPractices: this.minimaxAPI.getBestPractices()
                })
            });

            const result = await response.json();
            return result.content;
        } catch (error) {
            console.error('Error generating enhanced caption:', error);
            return this.generateLocalCaption(formData); // Fallback
        }
    }

    // สร้าง Voice Script ด้วย AI จาก MiniMax
    async generateEnhancedVoiceScript(formData) {
        try {
            const response = await fetch(`${this.minimaxAPI.baseURL}/generate/voice-script`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.minimaxAPI.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...formData,
                    language: 'th',
                    duration: '35-50',
                    naturalness: 'high',
                    context: this.minimaxAPI.getUserContext()
                })
            });

            return await response.json();
        } catch (error) {
            return this.generateLocalVoiceScript(formData);
        }
    }
}

// ========================================
// Auto-Update System
// ========================================

class AutoUpdateSystem {
    constructor() {
        this.checkInterval = 3600000; // ทุก 1 ชั่วโมง
        this.lastUpdate = 0;
        this.initialize();
    }

    initialize() {
        // ตรวจสอบการอัพเดททุกชั่วโมง
        setInterval(() => {
            this.checkForUpdates();
        }, this.checkInterval);
    }

    async checkForUpdates() {
        const currentTime = Date.now();
        if (currentTime - this.lastUpdate < this.checkInterval) {
            return; // ไม่ถึงเวลาอัพเดท
        }

        console.log('🔄 Checking for MiniMax data updates...');
        await window.adsManager.minimaxAPI.loadLatestData();
        this.lastUpdate = currentTime;
    }
}

// ========================================
// Integration Example Usage
// ========================================

// เมื่อโหลดแอปพลิเคชัน
document.addEventListener('DOMContentLoaded', () => {
    // สร้าง API integration
    window.minimaxAPI = new MiniMaxAPIIntegration();
    window.contentGenerator = new EnhancedContentGenerator();
    window.autoUpdate = new AutoUpdateSystem();
    
    console.log('🚀 MiniMax API integration initialized');
});