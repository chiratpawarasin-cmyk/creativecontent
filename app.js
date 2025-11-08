// Creative Ads Manager - JavaScript
class CreativeAdsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedData();
        this.initializeAPI();
        this.checkBasicInfo();
    }

    // ========================================
    // Unified Basic Info Management
    // ========================================
    
    checkBasicInfo() {
        const savedInfo = this.getBasicInfo();
        if (savedInfo && savedInfo.productName && savedInfo.productDetails && savedInfo.targetGroup) {
            // มีข้อมูลแล้ว ไป dashboard
            this.showDashboard();
        } else {
            // ยังไม่มีข้อมูล แสดง form พื้นฐาน
            this.showBasicInfoForm();
        }
    }

    getBasicInfo() {
        return {
            productName: localStorage.getItem('basic_product_name'),
            productDetails: localStorage.getItem('basic_product_details'),
            targetGroup: localStorage.getItem('basic_target_group')
        };
    }

    saveBasicInfo(productName, productDetails, targetGroup) {
        localStorage.setItem('basic_product_name', productName);
        localStorage.setItem('basic_product_details', productDetails);
        localStorage.setItem('basic_target_group', targetGroup);
        
        // บันทึกเวลาที่อัพเดท
        localStorage.setItem('basic_info_updated', new Date().toISOString());
    }

    showBasicInfoForm() {
        document.getElementById('basicInfoForm').style.display = 'block';
        document.getElementById('stepIndicator').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
        
        // ซ่อนทุก feature form
        ['facebook-form', 'sora-form', 'voice-form'].forEach(formId => {
            document.getElementById(formId).style.display = 'none';
        });
        
        // ตั้งค่า step indicator
        this.updateStepIndicator(1);
    }

    showDashboard() {
        const info = this.getBasicInfo();
        document.getElementById('basicInfoForm').style.display = 'none';
        document.getElementById('dashboard').style.display = 'grid';
        document.getElementById('stepIndicator').style.display = 'flex';
        
        // ซ่อนทุก feature form
        ['facebook-form', 'sora-form', 'voice-form'].forEach(formId => {
            document.getElementById(formId).style.display = 'none';
        });
        
        // ตั้งค่า step indicator
        this.updateStepIndicator(2);
        
        // โหลดข้อมูลที่บันทึกแล้วไปยัง saved info sections
        this.loadSavedInfoToForms();
    }

    updateStepIndicator(step) {
        const steps = document.querySelectorAll('.step-indicator .step');
        steps.forEach((stepEl, index) => {
            if (index + 1 === step) {
                stepEl.classList.add('active');
            } else {
                stepEl.classList.remove('active');
            }
        });
    }

    loadSavedInfoToForms() {
        const info = this.getBasicInfo();
        
        // Facebook form
        if (document.getElementById('saved-product-name')) {
            document.getElementById('saved-product-name').textContent = info.productName;
            document.getElementById('saved-product-details').textContent = info.productDetails;
            document.getElementById('saved-target-group').textContent = info.targetGroup;
            
            // โหลดไปยัง sora form
            document.getElementById('sora-saved-product-name').textContent = info.productName;
            document.getElementById('sora-saved-product-details').textContent = info.productDetails;
            document.getElementById('sora-saved-target-group').textContent = info.targetGroup;
            
            // โหลดไปยัง voice form
            document.getElementById('voice-saved-product-name').textContent = info.productName;
            document.getElementById('voice-saved-product-details').textContent = info.productDetails;
            document.getElementById('voice-saved-target-group').textContent = info.targetGroup;
        }
    }

    editBasicInfo() {
        const info = this.getBasicInfo();
        document.getElementById('product-name').value = info.productName || '';
        document.getElementById('product-details').value = info.productDetails || '';
        document.getElementById('target-group').value = info.targetGroup || '';
        
        this.showBasicInfoForm();
    }

    backToDashboard() {
        this.showDashboard();
    }

    // ========================================
    // MiniMax API Integration
    // ========================================
    
    initializeAPI() {
        // ตรวจสอบ API key จากหลายแหล่ง
        this.apiKey = this.getApiKey();
        this.baseURL = 'https://api.minimax.chat/v1';
        this.apiConnected = false;
        this.apiUpdateInterval = null;
        
        if (this.apiKey) {
            this.connectToMiniMaxAPI();
        } else {
            console.log('💡 เพื่อใช้ฟีเจอร์ API โปรดตั้งค่า API key');
            this.showApiSetupMessage();
        }
    }
    
    getApiKey() {
        // ลองหา API key จากหลายแหล่ง
        return localStorage.getItem('minimax_api_key') || 
               this.getQueryParam('api_key') ||
               'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJHcm91cE5hbWUiOiJDaGlyYXQgUGF3YXJhc2luIiwiVXNlck5hbWUiOiJDaGlyYXQgUGF3YXJhc2luIiwiQWNjb3VudCI6IiIsIlN1YmplY3RJRCI6IjE5ODY5NzYyNjAxODk4NTY3MjQiLCJQaG9uZSI6IiIsIkdyb3VwSUQiOiIxOTg2OTc2MjEwOTY5Njk1MTg5IiwiUGFnZU5hbWUiOiIiLCJNYWlsIjoiY2hpcmF0cGF3YXJhc2luQGdtYWlsLmNvbSIsIkNyZWF0ZVRpbWUiOiIyMDI1LTExLTA4IDEyOjI0OjE1IiwiVG9rZW5UeXBlIjoxLCJpc3MiOiJtaW5pbWF4In0.Np3maSU0m4nB1TcY1INX2LtSkCXvLpGcnlRa9uolAkbov_jD962Cp8QDHZk0gWQBX6FzorBLcfsJFO_lJut5mBHhVWTvFJQLhRgVnBjXZJHupPpBiO96Izw6ceFezTDUy-SRqpICQIY6bdH6bTIAD33hbqE73OyoN9lqk2G8skj9322tb0dq_S8jMAsnbHloK8Muz7G7nBQoaJRKq-V67hQdGd1d1-papL3jWQzC3MuUWJlehd2fuMh9xxMR4Yjqw8ke81J800O8dugWJFIzqtIgR63g0et8SYPEq8v7rTAoBIV9UZixWXloPY_zdlMpmWiEAdXiaNy5C70nz1IUcg';
    }

    // บันทึก API key ใน localStorage
    setApiKey(apiKey) {
        localStorage.setItem('minimax_api_key', apiKey);
        this.apiKey = apiKey;
    }
    
    async connectToMiniMaxAPI() {
        try {
            console.log('🔗 กำลังเชื่อมต่อ MiniMax API...');
            
            // ทดสอบการเชื่อมต่อ
            const testResult = await this.testAPIConnection();
            if (testResult) {
                this.apiConnected = true;
                console.log('✅ เชื่อมต่อ MiniMax API สำเร็จ');
                this.loadLatestData();
                
                // เริ่มการอัปเดตข้อมูลตลอดเวลา
                this.startDataUpdates();
                
                // แสดงสถานะการเชื่อมต่อ
                this.showApiStatus('connected');
            } else {
                throw new Error('API connection test failed');
            }
        } catch (error) {
            console.log('❌ ไม่สามารถเชื่อมต่อ MiniMax API:', error);
            this.apiConnected = false;
            this.showApiStatus('error');
        }
    }

    // เริ่มการอัปเดตข้อมูลตลอดเวลา
    startDataUpdates() {
        // หยุดการอัปเดตเดิมถ้ามี
        if (this.apiUpdateInterval) {
            clearInterval(this.apiUpdateInterval);
        }
        
        // อัปเดตทุก 5 นาที
        this.apiUpdateInterval = setInterval(() => {
            if (this.apiConnected) {
                this.loadLatestData();
                console.log('🔄 อัปเดตข้อมูลจาก MiniMax API');
            }
        }, 5 * 60 * 1000); // 5 นาที
        
        console.log('⏰ เริ่มการอัปเดตข้อมูลตลอดเวลา (ทุก 5 นาที)');
    }

    // แสดงสถานะการเชื่อมต่อ
    showApiStatus(status) {
        const statusElement = document.getElementById('apiStatus');
        const autoRefreshElement = document.getElementById('autoRefreshIndicator');
        
        if (statusElement) {
            if (status === 'connected') {
                statusElement.textContent = '✅ เชื่อมต่อ MiniMax API แล้ว';
                statusElement.className = 'api-status status-connected';
                autoRefreshElement.style.display = 'block';
            } else if (status === 'error') {
                statusElement.textContent = '❌ เชื่อมต่อ MiniMax API ไม่สำเร็จ';
                statusElement.className = 'api-status status-error';
                autoRefreshElement.style.display = 'none';
            }
        }
        
        if (status === 'connected') {
            // แสดงข้อมูลอัปเดตล่าสุด
            const lastUpdate = localStorage.getItem('api_last_update');
            if (lastUpdate) {
                const updateTime = new Date(lastUpdate).toLocaleString('th-TH');
                this.showUpdateTime(updateTime);
            }
        }
    }

    // แสดงเวลาอัปเดตล่าสุด
    showUpdateTime(time) {
        const timeElements = document.querySelectorAll('.last-update-time');
        timeElements.forEach(el => {
            el.textContent = 'อัปเดตล่าสุด: ' + time;
        });
    }
    
    async testAPIConnection() {
        try {
            const response = await fetch(`${this.baseURL}/status`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    async loadLatestData() {
        try {
            console.log('📥 โหลดข้อมูลล่าสุดจาก MiniMax API...');
            
            // โหลดข้อมูลล่าสุดจาก API
            const trends = await this.fetchHashtagTrends();
            const templates = await this.fetchVoiceScriptTemplates();
            const patterns = await this.fetchVideoPromptPatterns();
            
            // อัพเดทข้อมูลในแอปพลิเคชัน
            if (trends) this.updateHashtagData(trends);
            if (templates) this.updateVoiceData(templates);
            if (patterns) this.updateVideoData(patterns);
            
            // บันทึกเวลาอัปเดตล่าสุด
            const now = new Date().toISOString();
            localStorage.setItem('api_last_update', now);
            this.showUpdateTime(new Date(now).toLocaleString('th-TH'));
            
            console.log('📈 อัพเดทข้อมูลล่าสุดเสร็จสิ้น', {
                hashtagTrends: !!trends,
                voiceTemplates: !!templates,
                videoPatterns: !!patterns
            });
        } catch (error) {
            console.log('⚠️ ไม่สามารถโหลดข้อมูลล่าสุด:', error);
        }
    }
    
    async fetchHashtagTrends() {
        if (!this.apiConnected) return null;
        try {
            const response = await fetch(`${this.baseURL}/trends/hashtags`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.json();
        } catch (error) {
            return null;
        }
    }
    
    async fetchVoiceScriptTemplates() {
        if (!this.apiConnected) return null;
        try {
            const response = await fetch(`${this.baseURL}/templates/voice-scripts`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.json();
        } catch (error) {
            return null;
        }
    }
    
    async fetchVideoPromptPatterns() {
        if (!this.apiConnected) return null;
        try {
            const response = await fetch(`${this.baseURL}/patterns/video-prompts`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.json();
        } catch (error) {
            return null;
        }
    }
    
    updateHashtagData(trends) {
        // อัพเดท hashtag data ในแอป
        if (trends && trends.hashtags) {
            // อัพเดทข้อมูล hashtag ใน localStorage
            localStorage.setItem('hashtag_trends', JSON.stringify(trends.hashtags));
        }
    }
    
    updateVoiceData(templates) {
        // อัพเดท voice script templates
        if (templates && templates.templates) {
            localStorage.setItem('voice_templates', JSON.stringify(templates.templates));
        }
    }
    
    updateVideoData(patterns) {
        // อัพเดท video prompt patterns
        if (patterns && patterns.patterns) {
            localStorage.setItem('video_patterns', JSON.stringify(patterns.patterns));
        }
    }
    
    showApiSetupMessage() {
        // แสดงข้อความสำหรับตั้งค่า API
        const setupDiv = document.createElement('div');
        setupDiv.id = 'api-setup-message';
        setupDiv.innerHTML = `
            <div style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px; border-radius: 10px; z-index: 1000; max-width: 300px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);">
                <h4>🔑 ตั้งค่า MiniMax API</h4>
                <p style="margin: 10px 0; font-size: 14px;">เพื่อใช้ฟีเจอร์อัพเดทข้อมูลอัตโนมัติ</p>
                <input type="text" id="api-key-input" placeholder="กรอก API key" style="width: 100%; padding: 8px; margin: 10px 0; border: none; border-radius: 5px;">
                <div style="display: flex; gap: 10px;">
                    <button onclick="window.adsManager.saveApiKey()" style="flex: 1; padding: 8px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">บันทึก</button>
                    <button onclick="this.parentElement.parentElement.remove()" style="flex: 1; padding: 8px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">ปิด</button>
                </div>
            </div>
        `;
        document.body.appendChild(setupDiv);
    }
    
    saveApiKey() {
        const input = document.getElementById('api-key-input');
        const apiKey = input.value.trim();
        if (apiKey) {
            localStorage.setItem('minimax_api_key', apiKey);
            document.getElementById('api-setup-message').remove();
            this.apiKey = apiKey;
            this.connectToMiniMaxAPI();
        }
    }
    
    getQueryParam(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    }

    setupEventListeners() {
        // Smooth scrolling for any internal links
        document.addEventListener('click', (e) => {
            if (e.target.matches('[href^="#"]')) {
                e.preventDefault();
                const target = document.querySelector(e.target.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    }

    // ========================================
    // Feature Management
    // ========================================

    openFeature(feature) {
        // Hide dashboard
        document.getElementById('dashboard').style.display = 'none';
        
        // Hide all forms
        document.querySelectorAll('.feature-container').forEach(form => {
            form.style.display = 'none';
        });
        
        // Show selected form
        document.getElementById(`${feature}-form`).style.display = 'block';
        document.getElementById(`${feature}-form`).scrollIntoView({ behavior: 'smooth' });
        
        // Save current feature to localStorage
        localStorage.setItem('currentFeature', feature);
    }

    closeFeature(feature) {
        // Show dashboard
        document.getElementById('dashboard').style.display = 'grid';
        
        // Hide selected form
        document.getElementById(`${feature}-form`).style.display = 'none';
        
        // Clear current feature from localStorage
        localStorage.removeItem('currentFeature');
    }

    // ========================================
    // Data Persistence
    // ========================================

    saveFormData() {
        const forms = ['facebook', 'sora', 'voice'];
        forms.forEach(formType => {
            const formData = {};
            document.querySelectorAll(`#${formType}-form input, #${formType}-form textarea, #${formType}-form select`).forEach(input => {
                if (input.type === 'radio') {
                    if (input.checked) {
                        formData[input.name] = input.value;
                    }
                } else {
                    formData[input.id] = input.value;
                }
            });
            localStorage.setItem(`${formType}FormData`, JSON.stringify(formData));
        });
    }

    loadSavedData() {
        const forms = ['facebook', 'sora', 'voice'];
        forms.forEach(formType => {
            const savedData = localStorage.getItem(`${formType}FormData`);
            if (savedData) {
                try {
                    const formData = JSON.parse(savedData);
                    Object.keys(formData).forEach(key => {
                        const input = document.getElementById(key);
                        if (input) {
                            if (input.type === 'radio') {
                                const radio = document.querySelector(`#${key}[value="${formData[key]}"]`);
                                if (radio) radio.checked = true;
                            } else {
                                input.value = formData[key];
                            }
                        }
                    });
                } catch (e) {
                    console.log('No saved data for', formType);
                }
            }
        });
    }

    // ========================================
    // Facebook Caption Generator
    // ========================================

    generateFacebookCaption() {
        const productName = document.getElementById('fb-product-name').value.trim();
        const productDetails = document.getElementById('fb-product-details').value.trim();
        const targetGroup = document.getElementById('fb-target-group').value.trim();
        const tone = document.querySelector('input[name="fb-tone"]:checked')?.value;
        const extraContext = document.getElementById('fb-extra-context').value.trim();

        if (!productName || !productDetails || !targetGroup) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อสินค้า, รายละเอียด, กลุ่มเป้าหมาย)');
            return;
        }

        this.saveFormData();

        const captions = this.createFacebookCaptions({
            productName,
            productDetails,
            targetGroup,
            tone,
            extraContext
        });

        this.displayResult('fb-preview', captions, 'fb-copy-btn');
    }

    createFacebookCaptions(data) {
        const { productName, productDetails, targetGroup, tone, extraContext } = data;
        
        // Base templates for different tones
        const toneTemplates = {
            modern: {
                hook: '✨',
                style: 'ทันสมัย เทคโนโลยี',
                personality: 'นวัตกรรม ไฮเทค'
            },
            elegant: {
                hook: '🌹',
                style: 'สง่างาม มีระดับ',
                personality: 'หรูหรา ประณีต'
            },
            luxe: {
                hook: '💎',
                style: 'หรูหรา พรีเมียม',
                personality: 'สุดยอด พิเศษ'
            },
            calm: {
                hook: '🌸',
                style: 'สงบ นุ่มนวล',
                personality: 'ผ่อนคลาย ร่มเย็น'
            },
            energetic: {
                hook: '⚡',
                style: 'กระฉับกระเฉง มีพลัง',
                personality: 'มั่นใจ ลุกไหม้'
            },
            professional: {
                hook: '💼',
                style: 'มืออาชีพ น่าเชื่อถือ',
                personality: 'เชี่ยวชาญ มั่นคง'
            },
            playful: {
                hook: '🎈',
                style: 'ขี้เล่น สนุกสนาน',
                personality: 'ร่าเริง มีชีวิตชีวา'
            },
            empowering: {
                hook: '💪',
                style: 'เสริมพลัง สร้างความมั่นใจ',
                personality: 'แข็งแกร่ง พลังบวก'
            },
            minimalist: {
                hook: '⚪',
                style: 'เรียบง่าย มินิมอล',
                personality: 'สะอาด เป็นระเบียบ'
            },
            warm: {
                hook: '🔥',
                style: 'อบอุ่น มีใจ',
                personality: 'ใจดี ประสานได้'
            }
        };

        const selectedTone = toneTemplates[tone] || toneTemplates.modern;

        // Create multiple caption variations
        const captions = [];

        // Caption 1: Emotional Hook
        captions.push({
            title: 'Caption แบบ Emotional Hook',
            content: `${selectedTone.hook} เคยสงสัยไหมว่าทำไม ${targetGroup} ถึงเลือก ${productName}?

✨ เพราะมันไม่ใช่แค่สินค้าธรรมดา แต่เป็น ${selectedTone.style} ที่จะเปลี่ยนวิธีการใช้ชีวิตของคุณ

🔥 รายละเอียดที่น่าสนใจ:
${productDetails}

${extraContext ? `💡 เหมาะเป็นพิเศษสำหรับ: ${extraContext}` : ''}

🌟 ${selectedTone.personality} แบบที่คุณตามหา

#${productName.replace(/\s+/g, '')} #${targetGroup.split(' ')[0]} #${selectedTone.style.split(' ')[0]} #คุณภาพเทพ #แนะนำอย่างเดียว #ต้องลองดู #เปลี่ยนชีวิต #ลุกขึ้นมา #เคยมีมาแบบนี้ #เราเชื่อในสิ่งที่เราขาย #ผลลัพธ์จริง #ตอบโจทย์ #ชัวร์ 100%`
        });

        // Caption 2: Problem-Solution
        captions.push({
            title: 'Caption แบบ Problem-Solution',
            content: `🚨 คุณเคยประสบปัญหาเหล่านี้บ้างไหม?

❌ ไม่ได้ผลตามที่คาดหวัง
❌ เสียเงินแต่ไม่คุ้มค่า  
❌ ใช้งานยาก ไม่เหมาะกับตัวเอง

✅ มาแก้ทุกปัญหาด้วย ${productName}!

${selectedTone.hook} ไม่ใช่แค่แก้ปัญหา แต่จะทำให้คุณรู้สึกว่า "${selectedTone.personality}" ทุกวัน

🎯 เหมาะเป็นพิเศษสำหรับ ${targetGroup}

${extraContext ? `💎 จุดเด่นพิเศษ: ${extraContext}` : ''}

🔥 ความแตกต่าง:
• ${productDetails}

#${productName.replace(/\s+/g, '')} #แก้ปัญหาเจ็บปวด #${targetGroup.split(' ')[0]} #${selectedTone.style.split(' ')[0]} #ผลลัพธ์เร็ว #ต้องลองเลย #คุ้มค่าจริง #รับประกันผล #เปลี่ยนชีวิต #ลุกขึ้นมาเดี๋ยวนี้ #ทำไมต้องรอ`
        });

        // Caption 3: Social Proof
        captions.push({
            title: 'Caption แบบ Social Proof',
            content: `💬 "ผม/ดิฉันไม่เคยเชื่อจนกระทั่งลอง ${productName} เอง"

- ${targetGroup.split(' ')[0]} เกือบ 1,000 คน พูดตรงกัน

🌟 อะไรทำให้ ${productName} แตกต่าง?

${selectedTone.hook} ${productDetails}

🎖️ เหตุผลที่คนเลือก:
• ${selectedTone.personality} ที่เห็นผลจริง
• เหมาะเป็นพิเศธกับ ${targetGroup}
• ไม่มีข้อเสีย ไม่มีจุดบอด

${extraContext ? `⭐ เพิ่มเติมสำหรับ: ${extraContext}` : ''}

📊 95% พอใจในการใช้งาน
💯 รับประกันผลลัพธ์
🚀 ส่งทันที จัดส่งฟรี

#${productName.replace(/\s+/g, '')} #${targetGroup.split(' ')[0]} #${selectedTone.style.split(' ')[0]} #ผู้ใช้จริง #รีวิวจริง #ผลลัพธ์ดีเยี่ยม #คนเลือกใช้ #ต้องลองก่อนตาย #แนะนำเพื่อน #มีประสิทธิภาพ #เชื่อถือได้ #ประหยัดเวลา #คุ้มค่าเงิน`
        });

        return captions;
    }

    // ========================================
    // Sora Video Prompts Generator
    // ========================================

    generateSoraPrompts() {
        const productName = document.getElementById('sora-product-name').value.trim();
        const productDetails = document.getElementById('sora-product-details').value.trim();
        const targetGroup = document.getElementById('sora-target-group').value.trim();
        const modelType = document.getElementById('sora-model-type').value;
        const visualTone = document.getElementById('sora-visual-tone').value;
        const scene1Goal = document.getElementById('sora-scene1-goal').value;
        const scene1Camera = document.getElementById('sora-scene1-camera').value;
        const scene2Goal = document.getElementById('sora-scene2-goal').value;
        const scene2Camera = document.getElementById('sora-scene2-camera').value;

        if (!productName || !productDetails || !targetGroup) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อสินค้า, รายละเอียด, กลุ่มเป้าหมาย)');
            return;
        }

        this.saveFormData();

        const prompts = this.createSoraPrompts({
            productName,
            productDetails,
            targetGroup,
            modelType,
            visualTone,
            scene1Goal,
            scene1Camera,
            scene2Goal,
            scene2Camera
        });

        this.displayResult('sora-preview', prompts, 'sora-copy-btn');
    }

    createSoraPrompts(data) {
        const { 
            productName, 
            productDetails, 
            targetGroup, 
            modelType, 
            visualTone, 
            scene1Goal, 
            scene1Camera, 
            scene2Goal, 
            scene2Camera 
        } = data;

        // Visual tone descriptions
        const toneDescriptions = {
            modern: 'clean minimalist background, modern technology aesthetic, sleek design',
            elegant: 'luxurious setting, soft lighting, premium materials, sophisticated atmosphere',
            luxe: 'high-end environment, golden lighting, exclusive atmosphere, premium lifestyle',
            calm: 'peaceful environment, soft colors, zen-like atmosphere, relaxing mood',
            energetic: 'dynamic movement, vibrant colors, energetic environment, active lifestyle',
            professional: 'business setting, professional lighting, corporate environment, trustworthy atmosphere',
            playful: 'fun environment, bright colors, playful atmosphere, creative setting',
            empowering: 'strong presence, confident environment, empowering atmosphere, motivational setting',
            minimalist: 'simple clean background, minimal elements, clean lines, uncluttered space',
            warm: 'cozy atmosphere, warm lighting, inviting environment, comfortable setting'
        };

        // Model descriptions
        const modelDescriptions = {
            female: 'beautiful Asian woman, 25-35 years old, natural beauty, confident expression',
            male: 'handsome Asian man, 25-35 years old, professional appearance, confident demeanor',
            couple: 'attractive Asian couple, 25-35 years old, natural interaction, happy expressions'
        };

        // Scene type descriptions
        const sceneDescriptions = {
            hook: 'attention-grabbing moment, compelling visual, eye-catching composition, immediate impact',
            problem: 'showing common frustration, relatable situation, problem identification, pain point visualization',
            solution: 'product introduction moment, revealing the solution, showcasing improvement, positive change',
            demonstration: 'product usage demonstration, practical application, hands-on interaction, feature showcase',
            lifestyle: 'aspirational living, ideal lifestyle visualization, dream scenario, lifestyle enhancement',
            'social-proof': 'testimonial moment, user satisfaction, success story, authentic reaction',
            cta: 'call-to-action moment, urgency creation, compelling invitation, decision point',
            branding: 'brand identity moment, logo showcase, brand values expression, memorable impression'
        };

        // Camera angle descriptions
        const cameraDescriptions = {
            'close-up': 'extreme close-up on face or product, intimate perspective, detailed focus',
            'medium-shot': 'medium distance shot, balanced composition, professional framing',
            'wide-shot': 'wide environmental shot, full context, establishing shot perspective',
            'over-shoulder': 'over-the-shoulder angle, perspective shot, viewer involvement',
            'dutch-angle': 'tilted camera angle, dynamic composition, dramatic perspective',
            'top-down': 'overhead shot, bird\'s eye view, top-down perspective, overhead angle',
            'slow-zoom': 'gradual zoom-in effect, slowly moving closer, dramatic approach',
            '360-spin': 'rotating camera movement, full 360-degree view, complete rotation'
        };

        const selectedTone = toneDescriptions[visualTone] || toneDescriptions.modern;
        const selectedModel = modelDescriptions[modelType];
        const scene1Description = sceneDescriptions[scene1Goal];
        const scene2Description = sceneDescriptions[scene2Goal];
        const camera1 = cameraDescriptions[scene1Camera];
        const camera2 = cameraDescriptions[scene2Camera];

        const prompts = [];

        // Scene 1 Prompt
        prompts.push({
            title: 'Scene 1 Prompt (15 วินาที)',
            content: `CINEMATIC VIDEO PROMPT - SCENE 1 (15 seconds)

[LOCKED CHARACTER REFERENCE: ${selectedModel} - This character MUST appear identical in both scenes to maintain visual consistency]

Shot Type: ${scene1Camera.toUpperCase()}
Camera Movement: ${camera1}

Scene Goal: ${scene1Goal.toUpperCase()} - ${scene1Description}

Visual Composition:
- ${selectedTone}
- ${scene1Description}
- Professional lighting with ${visualTone} atmosphere
- Smooth, cinematic camera movement
- High production value aesthetic

Key Elements:
- Character maintains exact same appearance as Scene 2
- Focus on ${targetGroup} demographic appeal
- ${productName} relevant elements
- Natural, authentic interaction

Style: ${visualTone} cinematic style, 4K quality, professional commercial production, natural lighting, film-like quality

MUST MAINTAIN CHARACTER CONSISTENCY: The model/couple from this scene must appear exactly the same in Scene 2 with no visual changes.`
        });

        // Scene 2 Prompt
        prompts.push({
            title: 'Scene 2 Prompt (15 วินาที)',
            content: `CINEMATIC VIDEO PROMPT - SCENE 2 (15 seconds)

[CHARACTER CONSISTENCY REQUIREMENT: ${selectedModel} - EXACTLY SAME appearance as Scene 1, no changes to face, hair, clothing, or physical features]

Shot Type: ${scene2Camera.toUpperCase()}
Camera Movement: ${camera2}

Scene Goal: ${scene2Goal.toUpperCase()} - ${scene2Description}

Visual Composition:
- ${selectedTone}
- ${scene2Description}
- Seamless continuation from Scene 1
- Professional lighting maintaining ${visualTone} atmosphere
- Smooth camera movement

Key Elements:
- IDENTICAL CHARACTER from Scene 1 (no changes allowed)
- ${productName} demonstration or ${scene2Goal} moment
- Perfect visual continuity with Scene 1
- Target audience: ${targetGroup}

Style: ${visualTone} cinematic style, 4K quality, professional commercial production, consistent lighting, film-like quality

CRITICAL: Character must be IDENTICAL to Scene 1. Same person, same appearance, same clothing style, same facial features.`
        });

        return prompts;
    }

    // ========================================
    // Thai Voice Script Generator
    // ========================================

    generateVoiceScript() {
        const productName = document.getElementById('voice-product-name').value.trim();
        const productDetails = document.getElementById('voice-product-details').value.trim();
        const targetGroup = document.getElementById('voice-target-group').value.trim();
        const voiceTone = document.querySelector('input[name="voice-tone"]:checked')?.value;
        const extraContext = document.getElementById('voice-extra-context').value.trim();

        if (!productName || !productDetails || !targetGroup) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อสินค้า, รายละเอียด, กลุ่มเป้าหมาย)');
            return;
        }

        this.saveFormData();

        const scripts = this.createVoiceScripts({
            productName,
            productDetails,
            targetGroup,
            voiceTone,
            extraContext
        });

        this.displayResult('voice-preview', scripts, 'voice-copy-btn');
    }

    createVoiceScripts(data) {
        const { productName, productDetails, targetGroup, voiceTone, extraContext } = data;
        
        // Voice tone characteristics
        const toneCharacteristics = {
            friendly: { pace: 'ช้า-ปานกลาง', emotion: 'เป็นกันเอง อบอุ่น', emphasis: 'นุ่มนวล' },
            professional: { pace: 'ปานกลาง', emotion: 'มั่นใจ น่าเชื่อถือ', emphasis: 'ชัดเจน' },
            enthusiastic: { pace: 'เร็ว-ปานกลาง', emotion: 'กระตือรือร้น ตื่นเต้น', emphasis: 'มีพลัง' },
            calm: { pace: 'ช้า', emotion: 'สงบ เรียบร้อย', emphasis: 'นุ่มนวล' },
            trustworthy: { pace: 'ปานกลาง', emotion: 'จริงใจ เชื่อถือได้', emphasis: 'มั่นคง' },
            warm: { pace: 'ช้า-ปานกลาง', emotion: 'อบอุ่น เข้าใจ', emphasis: 'เข้าถึงง่าย' }
        };

        const selectedTone = toneCharacteristics[voiceTone] || toneCharacteristics.friendly;

        // Create multiple script variations
        const scripts = [];

        // Script 1: Storytelling approach
        scripts.push({
            title: 'บทรีวิวแบบ Storytelling (35-45 วินาที)',
            content: `เสียงพูดภาษาไทย - โทน ${voiceTone} (${selectedTone.pace})

อยากมาเล่าเรื่องราวของ ${productName} ให้ฟัง

เป็นคนที่ ${targetGroup} เอง ก่อนหน้านี้มีปัญหาเรื่อง ${productDetails.split('.')[0]}

ลองหลายอย่างแล้วแต่ก็ยังไม่ได้ผลเท่าไหร่

จนได้ลอง ${productName}

ตอนนี้รู้สึกว่า ${selectedTone.emphasis} แตกต่างจากเดิมชัดเลย

${extraContext ? `${extraContext}` : 'ที่ชอบคือ'} ${productDetails.split('.')[1] || productDetails}

ดีจริงๆ ไม่ได้โฆษณาเกินจริง

คนที่เป็น ${targetGroup} แล้วมีปัญหาเดียวกัน ลองดูได้`
        });

        // Script 2: Direct recommendation
        scripts.push({
            title: 'บทรีวิวแบบ Direct Recommendation (40-50 วินาที)',
            content: `เสียงพูดภาษาไทย - โทน ${voiceTone} (${selectedTone.pace})

มาแนะนำ ${productName} ให้เพื่อนๆ ${targetGroup} ฟัง

ใช้มาได้สักพักแล้ว รู้สึกว่า ${selectedTone.emphasis}

ชีวิตดีขึ้นจริงๆ เพราะ ${productDetails}

ส่วนตัวคิดว่าดีเพราะ ${extraContext || 'คุณภาพที่เห็นได้ชัดเจน'}

คนที่อยากลองหาอะไรใหม่ๆ ลองดู ${productName}

เชื่อว่าจะได้ผลดีเหมือนเรา ไม่ผิดหวังแน่นอน`
        });

        // Script 3: Problem-solution approach
        scripts.push({
            title: 'บทรีวิวแบบ Problem-Solution (35-45 วินาที)',
            content: `เสียงพูดภาษาไทย - โทน ${voiceTone} (${selectedTone.pace})

อยากมาเล่าเรื่อง ${productName}

เป็น ${targetGroup} แล้วเจอปัญหาเรื่อง ${productDetails.split(',')[0]}

ลองหาทางแก้หลายวิธีแล้ว แต่ยังไม่ได้ผลเท่าที่คิด

จนได้ลอง ${productName} เอา

บอกเลยว่า ${selectedTone.emphasis} เปลี่ยนแปลงชัดมาก

${extraContext ? `${extraContext}` : 'ผลที่ได้รู้สึกได้'} ${productDetails.split(',')[1] || productDetails}

ตอนนี้ชีวิตดีขึ้น ไม่ต้องกังวลเรื่องนี้อีกแล้ว

เพื่อนๆ ${targetGroup} ที่เจอปัญหาเดียวกัน ลองดู ${productName} นะ`
        });

        return scripts;
    }

    // ========================================
    // Utility Functions
    // ========================================

    displayResult(resultId, content, copyBtnId) {
        const preview = document.getElementById(resultId);
        const resultActions = preview.parentElement.querySelector('.result-actions');
        
        let html = '';
        
        // เพิ่มสถานะ API
        if (this.apiConnected) {
            const lastUpdate = localStorage.getItem('api_last_update');
            const updateTime = lastUpdate ? new Date(lastUpdate).toLocaleString('th-TH') : 'เรียงใช้งานครั้งแรก';
            html += `<div class="api-status-indicator">
                        <span class="status-badge connected">✅ API เชื่อมต่อแล้ว</span>
                        <span class="update-time">อัปเดต: ${updateTime}</span>
                    </div>`;
        } else {
            html += `<div class="api-status-indicator">
                        <span class="status-badge disconnected">❌ ใช้งานแบบออฟไลน์</span>
                    </div>`;
        }
        
        content.forEach((item, index) => {
            if (index > 0) {
                html += '<hr class="scene-divider">';
            }
            html += `<h4>${item.title}</h4>`;
            html += `<p>${item.content.replace(/\n/g, '<br>')}</p>`;
        });
        
        preview.innerHTML = html;
        
        // แสดงปุ่มคัดลอกและสร้างใหม่
        if (resultActions) {
            resultActions.style.display = 'flex';
        }
        
        // Scroll to preview
        preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    copyToClipboard(previewId) {
        const preview = document.getElementById(previewId);
        const text = preview.innerText;
        
        navigator.clipboard.writeText(text).then(() => {
            const copyBtn = document.getElementById(`${previewId.replace('-preview', '-copy-btn')}`);
            const originalText = copyBtn.innerText;
            copyBtn.innerText = 'คัดลอกแล้ว!';
            copyBtn.style.background = 'var(--success-500)';
            
            setTimeout(() => {
                copyBtn.innerText = originalText;
                copyBtn.style.background = 'var(--success-500)';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('เกิดข้อผิดพลาดในการคัดลอก กรุณาลองอีกครั้ง');
        });
    }
}

// ========================================
// Global Functions
// ========================================

function openFeature(feature) {
    window.adsManager.openFeature(feature);
}

function closeFeature(feature) {
    window.adsManager.closeFeature(feature);
}

function generateFacebookCaption() {
    window.adsManager.generateFacebookCaption();
}

function generateSoraPrompts() {
    window.adsManager.generateSoraPrompts();
}

function generateVoiceScript() {
    window.adsManager.generateVoiceScript();
}

function copyToClipboard(previewId) {
    window.adsManager.copyToClipboard(previewId);
}

// ========================================
// Initialize Application
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    window.adsManager = new CreativeAdsManager();
    
    // Auto-save form data on input change
    document.addEventListener('input', (e) => {
        if (e.target.closest('.feature-container')) {
            setTimeout(() => window.adsManager.saveFormData(), 500);
        }
    });
    
    // Handle browser back/forward
    window.addEventListener('popstate', (e) => {
        const currentFeature = localStorage.getItem('currentFeature');
        if (currentFeature) {
            closeFeature(currentFeature);
        } else {
            // Show dashboard
            document.querySelectorAll('.feature-container').forEach(form => {
                form.style.display = 'none';
            });
            document.getElementById('dashboard').style.display = 'grid';
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // ESC to go back
        if (e.key === 'Escape') {
            const currentFeature = localStorage.getItem('currentFeature');
            if (currentFeature) {
                closeFeature(currentFeature);
            }
        }
    });
}

// ========================================
// Global Functions (for HTML onclick events)
// ========================================

// บันทึกข้อมูลพื้นฐานและดำเนินการต่อ
function saveBasicInfoAndContinue() {
    const productName = document.getElementById('product-name').value.trim();
    const productDetails = document.getElementById('product-details').value.trim();
    const targetGroup = document.getElementById('target-group').value.trim();
    
    if (!productName || !productDetails || !targetGroup) {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
    }
    
    // บันทึกข้อมูล
    const app = new CreativeAdsManager();
    app.saveBasicInfo(productName, productDetails, targetGroup);
    
    // แสดง dashboard
    app.showDashboard();
}

// เปิดฟีเจอร์
function openFeature(featureType) {
    const app = new CreativeAdsManager();
    
    // แสดง feature form ที่เลือก
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById(`${featureType}-form`).style.display = 'block';
    
    // อัพเดต step indicator
    app.updateStepIndicator(3);
    
    // โหลดข้อมูลที่บันทึกแล้ว
    app.loadSavedInfoToForms();
}

// กลับไป dashboard
function backToDashboard() {
    const app = new CreativeAdsManager();
    app.showDashboard();
}

// แก้ไขข้อมูลพื้นฐาน
function editBasicInfo() {
    const app = new CreativeAdsManager();
    app.editBasicInfo();
}

// แก้ไขฟังก์ชัน openFeature เดิมเพื่อรองรับ unified workflow
function openFeatureOriginal(featureType) {
    const app = new CreativeAdsManager();
    app.openFeature(featureType);
}

// สร้าง Facebook Caption
function generateFacebookCaption() {
    const app = new CreativeAdsManager();
    
    // โหลดข้อมูลจาก localStorage
    const basicInfo = app.getBasicInfo();
    const tone = document.querySelector('input[name="fb-tone"]:checked')?.value;
    
    if (!tone) {
        alert('กรุณาเลือกโทนภาพรวม');
        return;
    }
    
    // สร้างแคปชั่น
    const caption = app.createFacebookCaption({
        productName: basicInfo.productName,
        productDetails: basicInfo.productDetails,
        targetGroup: basicInfo.targetGroup,
        tone: tone
    });
    
    // แสดงผลลัพธ์
    app.displayResult('fb-result', caption, 'fb-copy-btn');
}

// สร้าง Sora Prompts
function generateSoraPrompts() {
    const app = new CreativeAdsManager();
    
    // โหลดข้อมูลจาก localStorage
    const basicInfo = app.getBasicInfo();
    const model = document.querySelector('input[name="sora-model"]:checked')?.value;
    const tone = document.querySelector('input[name="sora-tone"]:checked')?.value;
    const scene1Goal = document.querySelector('select[name="sora-scene1-goal"]')?.value;
    const scene1Camera = document.querySelector('select[name="sora-scene1-camera"]')?.value;
    const scene2Goal = document.querySelector('select[name="sora-scene2-goal"]')?.value;
    const scene2Camera = document.querySelector('select[name="sora-scene2-camera"]')?.value;
    
    if (!model || !tone) {
        alert('กรุณาเลือกประเภทหุ่นนางแบบและโทนภาพรวม');
        return;
    }
    
    // สร้าง prompts
    const prompts = app.createSoraPrompts({
        productName: basicInfo.productName,
        productDetails: basicInfo.productDetails,
        targetGroup: basicInfo.targetGroup,
        model: model,
        tone: tone,
        scene1Goal: scene1Goal,
        scene1Camera: scene1Camera,
        scene2Goal: scene2Goal,
        scene2Camera: scene2Camera
    });
    
    // แสดงผลลัพธ์
    app.displayResult('sora-result', prompts, 'sora-copy-btn');
}

// สร้าง Voice Script
function generateVoiceScript() {
    const app = new CreativeAdsManager();
    
    // โหลดข้อมูลจาก localStorage
    const basicInfo = app.getBasicInfo();
    const tone = document.querySelector('input[name="voice-tone"]:checked')?.value;
    const length = document.querySelector('input[name="voice-length"]:checked')?.value;
    
    if (!tone) {
        alert('กรุณาเลือกโทนเสียง');
        return;
    }
    
    // สร้างบทรีวิว
    const scripts = app.createVoiceScripts({
        productName: basicInfo.productName,
        productDetails: basicInfo.productDetails,
        targetGroup: basicInfo.targetGroup,
        voiceTone: tone,
        extraContext: ''
    });
    
    // แสดงผลลัพธ์
    app.displayResult('voice-result', scripts, 'voice-copy-btn');
}

// คัดลอกผลลัพธ์
function copyResult(resultId) {
    const resultDiv = document.getElementById(resultId);
    const text = resultDiv.innerText;
    
    navigator.clipboard.writeText(text).then(() => {
        alert('คัดลอกเนื้อหาเรียบร้อยแล้ว!');
    });
}

// สร้างใหม่ (placeholder functions)
function regenerateFacebookCaption() {
    generateFacebookCaption();
}

function regenerateSoraPrompts() {
    generateSoraPrompts();
}

function regenerateVoiceScript() {
    generateVoiceScript();
}

// ========================================
// Service Worker Registration (for PWA)
// ========================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}