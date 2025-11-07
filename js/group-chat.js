// Group Chat System - Evidence Hunt - FIXED VERSION
class GroupChat {
    constructor() {
        this.messagesArea = document.getElementById('messagesArea');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.messageSound = document.getElementById('messageSound');
        this.progressFill = document.getElementById('progressFill');
        this.progressCount = document.getElementById('progressCount');
        this.missionList = document.getElementById('missionList');
        this.participantCount = document.getElementById('participantCount');
        this.muratParticipant = document.getElementById('muratParticipant');
        
        this.evidenceFound = [];
        this.currentStage = 0;
        this.talkedToMurat = localStorage.getItem('murat_testimony_read') === 'true';
        this.muratAdded = false;
        
        // Evidence pages with hints
        this.evidencePages = [
            { 
                file: 'kullanici_Ruzgar.html', 
                title: 'Rüzgar\'ın Profili',
                hint: 'DJ_Rüzgar... Sanırım onun profil sayfasını hatırlıyorum...',
                found: false
            },
            { 
                file: 'arsiv-1357.html', 
                title: '13 Mart Arşivi',
                hint: '1357... 1337 gibi bir şey miydi? O günün arşivi...',
                found: false
            },
            { 
                file: 'backup_2016_09.html', 
                title: 'Forum Backup',
                hint: '2016 Eylül... Forum hack\'inden önce yaptığım backup...',
                found: false
            },
            { 
                file: 'system_logs_old.html', 
                title: 'Sistem Logları',
                hint: 'Eski log dosyaları... sistem_logs_old diye bir şey vardı...',
                found: false
            }
        ];

        // Fake pages
        this.fakePages = [
            'kullanici_Efe.html',
            'kullanici_Kemal.html', 
            'arsiv-2847.html',
            'backup_2015_03.html',
            'admin_panel.html',
            'old_forum_data.html'
        ];
        
        this.init();
    }

    init() {
        this.checkPendingScreenshots();
        this.startConversation();
        
        // Listen for screenshot events from child windows
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.startsWith('screenshot_')) {
                this.handlePendingScreenshot(e.key);
            }
        });
    }

    checkPendingScreenshots() {
        // Check if there are pending screenshots to share
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('screenshot_')) {
                const filename = key.replace('screenshot_', '');
                const data = JSON.parse(localStorage.getItem(key));
                
                if (!this.evidenceFound.includes(filename)) {
                    // Show share button for this screenshot
                    setTimeout(() => {
                        this.showShareButton(filename, data);
                    }, 2000);
                }
            }
        }
    }

    handlePendingScreenshot(storageKey) {
        const filename = storageKey.replace('screenshot_', '');
        const data = JSON.parse(localStorage.getItem(storageKey));
        
        if (!this.evidenceFound.includes(filename)) {
            this.showShareButton(filename, data);
        }
    }

    showShareButton(filename, data) {
        const msg = this.addMessage('system', `📸 ${data.title} - Ekran görüntüsü hazır!`);
        
        const btnDiv = document.createElement('div');
        btnDiv.className = 'action-buttons';
        btnDiv.style.justifyContent = 'center';
        btnDiv.innerHTML = `
            <button class="action-btn primary" onclick="groupChat.shareScreenshot('${filename}')">
                📤 Ekran Görüntüsünü Paylaş
            </button>
        `;
        msg.appendChild(btnDiv);
    }

    async shareScreenshot(filename) {
        // Remove all share buttons
        document.querySelectorAll('.action-buttons').forEach(el => el.remove());
        
        await this.wait(500);
        
        // Get the screenshot data
        const data = JSON.parse(localStorage.getItem(`screenshot_${filename}`));
        
        await this.sendMessage('you', `📸 Ekran görüntüsünü paylaşıyorum...`, 500);
        
        const msg = await this.sendMessage('you', '', 1000);
        const screenshotDiv = document.createElement('div');
        screenshotDiv.className = 'screenshot-preview';
        screenshotDiv.innerHTML = `
            <div style="padding: 10px; background: rgba(0,255,0,0.1); border-bottom: 1px solid #00ff00;">
                <strong style="color: #00ff00;">📄 ${data.title}</strong>
            </div>
            <div class="screenshot-content">${data.content}</div>
        `;
        msg.querySelector('.message-content').appendChild(screenshotDiv);
        
        // Mark as found
        if (!this.evidenceFound.includes(filename)) {
            this.evidenceFound.push(filename);
            
            // Update evidence page status
            const evidencePage = this.evidencePages.find(p => p.file === filename);
            if (evidencePage) {
                evidencePage.found = true;
            }
            
            // Update progress
            this.updateProgress();
            
            // Update missions
            this.updateMissions();
            
            // Remove from localStorage
            localStorage.removeItem(`screenshot_${filename}`);
            
            await this.wait(2000);
            
            await this.sendMessage('hacker', 'MÜKEMMEL KANIT!', 1500);
            
            if (this.muratAdded) {
                await this.sendMessage('murat', 'Evet! İşte gerçek!', 1500);
            }
            
            if (this.evidenceFound.length >= 4) {
                await this.wait(2000);
                await this.revealFinalTruth();
            } else {
                await this.wait(1500);
                await this.sendMessage('hacker', `${4 - this.evidenceFound.length} kanıt daha lazım. Devam edelim!`, 2000);
            }
        }
    }

    scrollToBottom() {
        this.messagesArea.scrollTop = this.messagesArea.scrollHeight;
    }

    showTyping() {
        this.typingIndicator.classList.add('active');
        this.scrollToBottom();
    }

    hideTyping() {
        this.typingIndicator.classList.remove('active');
    }

    playSound() {
        this.messageSound.currentTime = 0;
        this.messageSound.play().catch(() => {});
    }

    addMessage(sender, content) {
        this.hideTyping();
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        if (sender === 'system') {
            messageDiv.textContent = content;
        } else {
            messageDiv.innerHTML = `
                <div class="message-header">
                    <span class="message-sender">${this.getSenderName(sender)}</span>
                    <span class="message-time">${this.getCurrentTime()}</span>
                </div>
                <div class="message-content">${content}</div>
            `;
        }
        
        this.messagesArea.appendChild(messageDiv);
        this.scrollToBottom();
        this.playSound();
        
        return messageDiv;
    }

    getSenderName(sender) {
        const names = {
            'hacker': 'CodeBreaker_31',
            'murat': 'TechAdmin_Murat',
            'you': 'Siz'
        };
        return names[sender] || sender;
    }

    getCurrentTime() {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    async sendMessage(sender, content, delay = 2000) {
        this.showTyping();
        await this.wait(delay);
        return this.addMessage(sender, content);
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    updateMissions() {
        this.missionList.innerHTML = '';
        
        this.evidencePages.forEach((page, index) => {
            const missionDiv = document.createElement('div');
            missionDiv.className = `mission-item ${page.found ? 'completed' : ''}`;
            missionDiv.innerHTML = `
                <div class="mission-name">${page.title}</div>
                <div class="mission-hint">${page.hint}</div>
            `;
            
            if (!page.found) {
                missionDiv.onclick = () => {
                    window.open(page.file, '_blank');
                };
            }
            
            this.missionList.appendChild(missionDiv);
        });
    }

    updateProgress() {
        const percentage = (this.evidenceFound.length / 4) * 100;
        this.progressFill.style.width = percentage + '%';
        this.progressCount.textContent = this.evidenceFound.length;
    }

    async startConversation() {
        await this.sendMessage('system', '🔒 Grup sohbeti başlatıldı', 500);
        await this.sendMessage('system', '⚠️ Şifreli kanal aktif', 800);
        
        await this.wait(1000);
        
        await this.sendMessage('hacker', 'Selam! Ben CodeBreaker.', 1500);
        await this.sendMessage('hacker', 'Radyo FM 98.4 hakkında 3 yıldır araştırma yapıyorum.', 2000);
        await this.sendMessage('hacker', 'Ve bazı şeyler buldum... Çok karanlık şeyler.', 2500);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'Bu site 2017\'de kapandı değil mi? Ama hala ayakta.', 2500);
        await this.sendMessage('hacker', 'Hosting ücreti nasıl ödeniyor biliyor musun?', 2000);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'Kripto para. Otomatik ödemeler. 2032 yılına kadar ödenmiş.', 3000);
        await this.sendMessage('hacker', 'Kim ödüyor bu parayı dersin?', 2000);
        
        await this.wait(2500);
        
        await this.sendMessage('hacker', 'Bekle bir saniye...', 1500);
        await this.sendMessage('hacker', 'Sen buraya gelmeden önce başka bir sayfayı mı ziyaret ettin?', 2500);
        await this.sendMessage('hacker', 'Logda başka bir IP bağlantısı görüyorum...', 2000);
        
        await this.wait(1500);
        
        // ASK QUESTION
        await this.askAboutMurat();
    }

    async askAboutMurat() {
        const msg = this.addMessage('hacker', 'Buraya gelmeden önce biriyle mi konuştun?');
        
        const buttons = document.createElement('div');
        buttons.className = 'action-buttons';
        buttons.innerHTML = `
            <button class="action-btn primary" onclick="groupChat.answerYes()">Evet, TechAdmin_Murat ile konuştum</button>
            <button class="action-btn danger" onclick="groupChat.answerNo()">Hayır, kimseyle konuşmadım</button>
        `;
        msg.querySelector('.message-content').appendChild(buttons);
    }

    async answerYes() {
        document.querySelectorAll('.action-buttons').forEach(el => el.remove());
        
        await this.sendMessage('you', 'Evet, TechAdmin_Murat ile konuştum.', 500);
        
        await this.wait(1500);
        
        await this.sendMessage('hacker', '...', 1000);
        await this.sendMessage('hacker', 'MURAT?!', 1500);
        await this.sendMessage('hacker', 'TechAdmin_Murat mi dedin??', 2000);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'O eski sistem yöneticisi! 2009-2016 arası çalışmış!', 2500);
        await this.sendMessage('hacker', 'Ben onu 2 yıldır arıyorum!', 2000);
        await this.sendMessage('hacker', 'O HER ŞEYİ BİLİYOR!', 1500);
        
        await this.wait(2000);
        
        const msg = await this.sendMessage('hacker', 'O kişiyi bu sohbete ekler misin? LÜTFEN!', 2500);
        
        const addBtn = document.createElement('div');
        addBtn.className = 'action-buttons';
        addBtn.innerHTML = `
            <button class="action-btn primary" onclick="groupChat.addMurat()">
                ➕ TechAdmin_Murat'ı Sohbete Ekle
            </button>
        `;
        msg.querySelector('.message-content').appendChild(addBtn);
    }

    async answerNo() {
        document.querySelectorAll('.action-buttons').forEach(el => el.remove());
        
        await this.sendMessage('you', 'Hayır, kimseyle konuşmadım.', 500);
        
        await this.wait(1500);
        
        await this.sendMessage('hacker', 'Hmm... Garip. Neyse, devam edelim.', 2000);
        await this.sendMessage('hacker', 'Ben yine de kanıt arıyorum. Yardım eder misin?', 2000);
        
        await this.wait(1500);
        
        await this.startHuntWithoutMurat();
    }

    async addMurat() {
        document.querySelectorAll('.action-buttons').forEach(el => el.remove());
        
        await this.sendMessage('you', 'Murat\'ı ekliyorum...', 500);
        
        await this.wait(2000);
        
        await this.sendMessage('system', '🔄 TechAdmin_Murat çağrılıyor...', 500);
        
        await this.wait(2500);
        
        // Update sidebar
        this.muratParticipant.classList.add('active');
        this.muratParticipant.querySelector('.status-dot').style.background = '#00ff00';
        this.muratParticipant.querySelector('.status-dot').style.boxShadow = '0 0 5px #00ff00';
        this.muratParticipant.querySelector('.participant-role').textContent = 'Eski Yönetici';
        this.participantCount.textContent = '3';
        
        this.muratAdded = true;
        
        await this.sendMessage('system', '✅ TechAdmin_Murat sohbete katıldı', 500);
        
        await this.wait(1500);
        
        await this.sendMessage('murat', 'Merhaba.', 1500);
        await this.sendMessage('murat', 'CodeBreaker, seni duydum. Gerçeği arıyormuşsun.', 2000);
        
        await this.wait(1000);
        
        await this.sendMessage('hacker', 'Evet! Murat, sen her şeyi gördün!', 1500);
        await this.sendMessage('hacker', 'Kanıtlar nerede?', 1500);
        
        await this.wait(2000);
        
        await this.sendMessage('murat', '7 yıl önceydi... Hatırlamaya çalışıyorum...', 2500);
        await this.sendMessage('murat', 'Kanıtları bu siteye gizledim. Sayfaların içine.', 3000);
        await this.sendMessage('murat', 'Echo\'nun dikkatini çekmemek için normal sayfa isimleri kullandım.', 3500);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'Hangi sayfalar?', 1500);
        
        await this.wait(1500);
        
        await this.sendMessage('murat', 'Tam hatırlamıyorum... Ama görünce hatırlarım!', 2500);
        await this.sendMessage('murat', 'Profil sayfaları, arşiv numaraları, backup dosyaları...', 3000);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'Tamam, ben sitenin tüm sayfalarını taradım.', 2000);
        await this.sendMessage('hacker', 'Şüpheli dosyalar buldum. Hepsini deneyelim!', 2000);
        
        await this.wait(1500);
        
        await this.startHuntWithMurat();
    }

    async startHuntWithMurat() {
        await this.sendMessage('hacker', 'İşte şüpheli sayfalar:', 2000);
        await this.sendMessage('hacker', 'Her birini aç, kanıt varsa ekran görüntüsü al!', 2500);
        
        await this.wait(1000);
        
        // Update missions in sidebar
        this.updateMissions();
        
        await this.sendMessage('system', '🎯 Görevler sol panelde güncellendi', 1000);
        
        await this.wait(1500);
        
        await this.sendMessage('murat', 'Sayfayı görünce hatırlayacağım. Denemeye başla!', 2000);
    }

    async startHuntWithoutMurat() {
        await this.sendMessage('hacker', 'Sitede bazı şüpheli sayfalar buldum.', 2000);
        await this.sendMessage('hacker', 'Her birini kontrol edelim!', 1500);
        
        this.updateMissions();
        
        await this.sendMessage('system', '🎯 Görevler sol panelde güncellendi', 1000);
    }

    async revealFinalTruth() {
        await this.sendMessage('system', '🔥 TÜM KANITLAR TOPLANDI!', 500);
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'ARTIK HER ŞEYİ BİLİYORUZ!', 1500);
        
        if (this.muratAdded) {
            await this.sendMessage('murat', 'Tüm gerçek ortaya çıktı!', 1500);
        }
        
        await this.wait(2000);
        
        const finalMsg = await this.sendMessage('hacker', '📊 İşte TAM GERÇEK:', 2000);
        
        const truthDiv = document.createElement('div');
        truthDiv.style.cssText = `
            background: rgba(255, 0, 0, 0.1);
            border: 2px solid red;
            padding: 20px;
            margin: 15px 0;
            border-radius: 8px;
            color: #ff6b6b;
            line-height: 1.8;
        `;
        truthDiv.innerHTML = `
            <strong style="font-size: 16px; display: block; margin-bottom: 15px; color: #ff0000;">
                🔥 RADYO FM 98.4 - TAM İFŞA
            </strong>
            
            <div style="margin: 10px 0;">
                ✅ <strong>Echo, DarkFM'in kurucu ortağıydı</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ %40 hisse ile gizli ortak</span>
            </div>
            
            <div style="margin: 10px 0;">
                ✅ <strong>13 Mart "saldırısı" sahteydi</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ 50.000$ karşılığında anlaştılar</span>
            </div>
            
            <div style="margin: 10px 0;">
                ✅ <strong>Rüzgar gerçeği öğrendi ve ifşa edecekti</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ Echo onu saldırı başlamadan banladı</span>
            </div>
            
            <div style="margin: 10px 0;">
                ✅ <strong>Forum hack'i Echo'nun işiydi</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ 10.247 kullanıcıyı 75.000$'a sattı</span>
            </div>
            
            <div style="margin: 10px 0;">
                ✅ <strong>Tüm para kumara ve uyuşturucuya gitti</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ 405.000$ kazandı, 410.000$ harcadı</span>
            </div>
            
            <div style="margin: 10px 0;">
                ✅ <strong>Rüzgar HALA HAYATTA</strong><br>
                <span style="color: #aaa; font-size: 11px;">→ Gece 03:33'te gizli yayınlar yapıyor</span>
            </div>
            
            <div style="margin: 20px 0 10px 0; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.2);">
                <strong style="color: #00ff00;">📅 11 MART 2032</strong><br>
                <span style="color: #aaa; font-size: 12px;">
                Rüzgar'ın intikam günü. Her şey herkese açıklanacak.
                </span>
            </div>
        `;
        finalMsg.querySelector('.message-content').appendChild(truthDiv);
        
        await this.wait(3000);
        
        if (this.muratAdded) {
            await this.sendMessage('murat', 'İşte gerçek. 7 yıldır sakladığım sır.', 2500);
            await this.sendMessage('murat', 'Echo bir hain, bir yalancı.', 2000);
        }
        
        await this.wait(2000);
        
        await this.sendMessage('hacker', 'Ve site neden hala ayakta biliyor musun?', 2000);
        await this.sendMessage('hacker', 'Rüzgar kripto para ile 2032\'ye kadar otomatik ödeme kurmuş.', 3000);
        await this.sendMessage('hacker', 'Kimse durduramaz.', 1500);
        
        await this.wait(2000);
        
        if (this.muratAdded) {
            await this.sendMessage('murat', '11.03.2032\'de buluşacağız.', 2000);
        }
        await this.sendMessage('hacker', 'Rüzgar intikamını alacak.', 2000);
        
        await this.wait(3000);
        
        await this.sendMessage('system', '⚠️ BAĞLANTI KESİLİYOR...', 1500);
        await this.sendMessage('system', '🔒 Birisi bizi izliyor...', 1500);
        
        await this.wait(2000);
        
        if (this.muratAdded) {
            await this.sendMessage('murat', 'GİTMELİYİZ!', 1000);
        }
        await this.sendMessage('hacker', '11.03.2032!', 1000);
        
        await this.wait(1500);
        
        await this.sendMessage('system', '🔴 BAĞLANTI KESİLDİ', 1000);
        
        // Save completion
        localStorage.setItem('full_truth_discovered', 'true');
        localStorage.setItem('all_evidence_found', 'true');
        localStorage.setItem('evidence_count', '4');
        
        await this.wait(3000);
        
        this.addMessage('system', '📊 Operasyon tamamlandı. 5 saniye sonra ana sayfaya dönülecek...');
        
        await this.wait(5000);
        window.location.href = 'index.html';
    }
}

// Initialize
let groupChat;
window.addEventListener('DOMContentLoaded', () => {
    groupChat = new GroupChat();
});

console.log('%c🔓 GRUP SOHBETİ AKTİF', 'color: #00ff00; font-size: 16px; font-weight: bold;');
console.log('%cCodeBreaker + Murat: "Birlikte gerçeği bulacağız."', 'color: #4a6b8a; font-style: italic;');