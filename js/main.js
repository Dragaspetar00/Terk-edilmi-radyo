// Advanced Radio Player with Sequential Playback and Story Elements

class RadioPlayer {
    constructor() {
        this.tracks = [
            { file: 'audio/song1.mp3', name: 'Son Yayın - DJ Rüzgar\'ın Vedası' },
            { file: 'audio/song2.mp3', name: 'Kayıp Frekans - Karanlık Günler' },
            { file: 'audio/song3.mp3', name: '█████ - [VERİ BOZUK]' }
        ];
        this.currentTrackIndex = 0;
        this.audio = new Audio();
        this.isPlaying = false;
        this.staticSound = document.getElementById('staticSound');
        this.playlistMode = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initStaticSound();
        this.checkTimeBasedEvents();
        this.loadVisitorCount();
        this.showRandomGlitch();
        this.initStoryElements();
    }

    setupEventListeners() {
        const startBtn = document.getElementById('startBroadcast');
        const stopBtn = document.getElementById('stopBroadcast');
        
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startPlaylist());
        }
        
        if (stopBtn) {
            stopBtn.addEventListener('click', () => this.stopPlaylist());
        }

        // Track end event - play next song
        this.audio.addEventListener('ended', () => {
            this.playNext();
        });

        // Track items hover effect
        document.querySelectorAll('.track-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                if (Math.random() > 0.7) {
                    item.style.animation = 'glitch 0.3s';
                    setTimeout(() => {
                        item.style.animation = '';
                    }, 300);
                }
            });
        });
    }

    startPlaylist() {
        const startBtn = document.getElementById('startBroadcast');
        const stopBtn = document.getElementById('stopBroadcast');
        const liveIndicator = document.getElementById('liveIndicator');
        const nowPlaying = document.getElementById('nowPlaying');
        const statusText = document.querySelector('.status');
        
        // Show loading state
        startBtn.disabled = true;
        startBtn.innerHTML = '<span class="btn-text">SİSTEM BAŞLATILIYOR...</span>';
        
        // Create connection effect
        this.createConnectionEffect();
        
        setTimeout(() => {
            // Update UI
            statusText.textContent = 'YAYIN BAŞLADI';
            statusText.style.color = '#00ff00';
            liveIndicator.classList.add('active');
            nowPlaying.classList.remove('hidden');
            
            // Start playing from first track
            this.currentTrackIndex = 0;
            this.playlistMode = true;
            this.playCurrentTrack();
            
            // Update buttons
            startBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');
            
            // Show story message
            this.showStoryMessage();
            
            // Animate visualizer bars
            this.animateVisualizer(true);
            
        }, 2000);
    }

    stopPlaylist() {
        const startBtn = document.getElementById('startBroadcast');
        const stopBtn = document.getElementById('stopBroadcast');
        const liveIndicator = document.getElementById('liveIndicator');
        const nowPlaying = document.getElementById('nowPlaying');
        const statusText = document.querySelector('.status');
        
        // Stop audio
        this.audio.pause();
        this.playlistMode = false;
        this.isPlaying = false;
        
        // Update UI
        statusText.textContent = 'YAYIN KESİLDİ';
        statusText.style.color = '#ff0000';
        liveIndicator.classList.remove('active');
        nowPlaying.classList.add('hidden');
        
        // Update buttons
        startBtn.classList.remove('hidden');
        startBtn.disabled = false;
        startBtn.innerHTML = '<span class="btn-text">YAYINI YENİDEN BAŞLAT</span>';
        stopBtn.classList.add('hidden');
        
        // Stop visualizer
        this.animateVisualizer(false);
        
        // Show disconnection message
        this.showDisconnectionMessage();
    }

    playCurrentTrack() {
        if (!this.playlistMode) return;
        
        const track = this.tracks[this.currentTrackIndex];
        const nowPlaying = document.querySelector('.song-title');
        const trackItems = document.querySelectorAll('.track-item');
        
        // Update now playing display
        nowPlaying.textContent = `Çalıyor: ${track.name}`;
        
        // Highlight current track
        trackItems.forEach((item, index) => {
            item.classList.remove('active');
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
                item.style.color = '#00ff00';
            } else {
                item.style.color = '';
            }
        });
        
        // Load and play audio
        this.audio.src = track.file;
        this.audio.volume = 0.5;
        this.audio.play().then(() => {
            this.isPlaying = true;
            console.log(`Now playing: ${track.name}`);
            
            // Add track-specific effects
            this.addTrackEffects(this.currentTrackIndex);
            
        }).catch(error => {
            console.error('Playback error:', error);
            this.showError('Ses dosyası hasarlı veya kayıp');
            this.playNext(); // Try next track
        });
    }

    playNext() {
        if (!this.playlistMode) return;
        
        this.currentTrackIndex++;
        
        if (this.currentTrackIndex >= this.tracks.length) {
            // Playlist ended, loop back to start
            this.currentTrackIndex = 0;
            
            // Show loop message
            this.showMessage('Yayın döngüsü tamamlandı. Başa dönülüyor...');
        }
        
        // Small delay between tracks
        setTimeout(() => {
            this.playCurrentTrack();
        }, 2000);
    }

    addTrackEffects(trackIndex) {
        // Add specific effects based on track
        switch(trackIndex) {
            case 0: // First song - nostalgic
                this.showMessage('"Bu son yayınım olabilir..." - DJ_Rüzgar, 13 Mart 2013');
                document.body.style.filter = 'sepia(0.2)';
                setTimeout(() => {
                    document.body.style.filter = '';
                }, 5000);
                break;
                
            case 1: // Second song - dark period
                this.showMessage('DarkFM saldırı başlattı. Sunucular yanıt vermiyor...');
                this.createGlitchEffect();
                // Show attack remnants
                const attackMsg = document.createElement('div');
                attackMsg.className = 'attack-alert';
                attackMsg.innerHTML = '⚠️ DDoS ATTACK DETECTED';
                attackMsg.style.cssText = `
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    color: red;
                    font-size: 24px;
                    animation: blink 0.5s 5;
                    z-index: 9999;
                `;
                document.body.appendChild(attackMsg);
                setTimeout(() => attackMsg.remove(), 3000);
                break;
                
            case 2: // Third song - corrupted
                this.showMessage('V̸e̷r̶i̵ ̸b̷o̶z̵u̸k̴.̷ ̶S̸i̷s̵t̶e̴m̷ ̸h̵a̶t̷a̴s̵ı̸.̴');
                this.createCorruptionEffect();
                // Random glitches during this track
                this.randomGlitchInterval = setInterval(() => {
                    if (Math.random() > 0.5) {
                        this.createGlitchEffect();
                    }
                }, 5000);
                break;
        }
    }

    initStaticSound() {
        if (this.staticSound) {
            this.staticSound.volume = 0.02;
            document.addEventListener('click', () => {
                if (this.staticSound.paused) {
                    this.staticSound.play().catch(() => {});
                }
            }, { once: true });
        }
    }

    checkTimeBasedEvents() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        
        // Special event at 03:33
        if (hours === 3 && minutes === 33) {
            this.trigger333Event();
        }
        
        // Check every minute
        setInterval(() => {
            const currentTime = new Date();
            if (currentTime.getHours() === 3 && currentTime.getMinutes() === 33) {
                this.trigger333Event();
            }
        }, 60000);
    }

    trigger333Event() {
        console.log('03:33 - Özel olay tetiklendi');
        document.body.classList.add('event-333');
        
        // Show secret message
        const secretMsg = document.createElement('div');
        secretMsg.className = 'secret-333';
        secretMsg.innerHTML = `
            <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                 background: black; color: red; padding: 20px; z-index: 10000;
                 border: 2px solid red; font-family: monospace;">
                <h2>03:33</h2>
                <p>Sistem kendini yeniden başlatıyor...</p>
                <p>DJ_Rüzgar geri dönüyor...</p>
            </div>
        `;
        document.body.appendChild(secretMsg);
        
        setTimeout(() => {
            secretMsg.remove();
            document.body.classList.remove('event-333');
        }, 13000);
    }

    initStoryElements() {
        // Randomly show story elements
        const storyFragments = [
            'Echo: "Param yok, herkes beni terk etti..."',
            'NightOwl: "Bu radyo bir zamanlar her şeyimizdi"',
            'DarkFM: "Kazanan biz olduk"',
            'ModeratorKemal: "Echo hepimizi sattı"',
            '[SYSTEM]: Database connection lost',
            'Anonymous: "13 Mart\'ı asla unutmayacağız"'
        ];
        
        setInterval(() => {
            if (Math.random() > 0.9) {
                const fragment = storyFragments[Math.floor(Math.random() * storyFragments.length)];
                this.showFloatingMessage(fragment);
            }
        }, 30000);
    }

    showFloatingMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'floating-message';
        msg.textContent = text;
        msg.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: -300px;
            background: rgba(0,0,0,0.8);
            color: #888;
            padding: 10px;
            font-size: 12px;
            border-left: 2px solid #8b4513;
            transition: right 1s;
            z-index: 1000;
        `;
        document.body.appendChild(msg);
        
        setTimeout(() => {
            msg.style.right = '20px';
        }, 100);
        
        setTimeout(() => {
            msg.style.right = '-300px';
            setTimeout(() => msg.remove(), 1000);
        }, 5000);
    }

    loadVisitorCount() {
        const visitorCount = document.getElementById('visitorCount');
        if (visitorCount) {
            // Fake decreasing visitor count (showing decline)
            let count = parseInt(localStorage.getItem('last_visitor_count') || '000127');
            count = Math.max(0, count - Math.floor(Math.random() * 3));
            visitorCount.textContent = String(count).padStart(6, '0');
            localStorage.setItem('last_visitor_count', count);
        }
    }

    showRandomGlitch() {
        setInterval(() => {
            if (Math.random() > 0.95) {
                this.createGlitchEffect();
            }
        }, 10000);
    }

    createConnectionEffect() {
        const overlay = document.createElement('div');
        overlay.className = 'connection-overlay';
        overlay.innerHTML = `
            <div style="color: #00ff00; font-family: monospace;">
                Sunucuya bağlanılıyor...<br>
                IP: 192.168.?.? [GİZLİ]<br>
                Port: 8084<br>
                Durum: BAŞARILI
            </div>
        `;
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeOut 2s forwards;
        `;
        document.body.appendChild(overlay);
        
        setTimeout(() => overlay.remove(), 2000);
    }

    createGlitchEffect() {
        document.body.style.animation = 'glitch-body 0.3s';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 300);
    }

    createCorruptionEffect() {
        const elements = document.querySelectorAll('p, span, div');
        elements.forEach((el, i) => {
            if (Math.random() > 0.8 && i < 20) {
                const originalText = el.textContent;
                el.style.animation = 'corrupt-text 0.5s';
                el.textContent = this.corruptText(originalText);
                setTimeout(() => {
                    el.textContent = originalText;
                    el.style.animation = '';
                }, 500);
            }
        });
    }

    corruptText(text) {
        const chars = '█▓▒░╬═║╔╗╚╝';
        return text.split('').map(char => 
            Math.random() > 0.7 ? chars[Math.floor(Math.random() * chars.length)] : char
        ).join('');
    }

    animateVisualizer(start) {
        const bars = document.querySelectorAll('.bar:not(.broken)');
        bars.forEach((bar, i) => {
            if (start) {
                bar.style.animation = `pulse-bar ${0.5 + i * 0.1}s ease-in-out infinite`;
            } else {
                bar.style.animation = '';
            }
        });
    }

    showStoryMessage() {
        const messages = [
            'Bağlantı kuruldu... Ama kimse yok...',
            'Forum kullanıcıları: 0 (Bir zamanlar 5000+)',
            'Son mesaj: "Elveda" - Echo_Admin',
            'DarkFM kazandı. Biz kaybettik.',
            'Sunucu faturası: 3 aydır ödenmemiş'
        ];
        
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        this.showMessage(randomMsg);
    }

    showDisconnectionMessage() {
        const messages = [
            'Bağlantı kesildi. Tekrar yalnızım...',
            'Kimse dinlemiyor artık...',
            'Sessizlik geri döndü...',
            'Belki de sonsuza dek böyle kalacak...'
        ];
        
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        this.showMessage(randomMsg);
    }

    showMessage(text) {
        const visitorMsg = document.querySelector('.visitor-message');
        if (visitorMsg) {
            visitorMsg.textContent = text;
            visitorMsg.classList.remove('hidden');
            visitorMsg.style.opacity = '1';
            
            setTimeout(() => {
                visitorMsg.style.opacity = '0';
            }, 5000);
        }
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-popup';
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(139, 69, 19, 0.9);
            color: white;
            padding: 20px;
            border: 2px solid red;
            z-index: 10000;
            animation: shake 0.5s;
        `;
        errorDiv.textContent = `HATA: ${message}`;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => errorDiv.remove(), 3000);
    }
}

// Initialize when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    const radio = new RadioPlayer();
    
    // Console warnings about the abandoned site
    console.log('%c⚠️ UYARI: Bu site 2017\'den beri terk edilmiş durumda.', 
                'color: #ff0040; font-size: 16px; font-weight: bold;');
    console.log('%cDJ_Rüzgar: "DarkFM kazandı sanıyorlar. Ama ben hala buradayım."', 
                'color: #4a6b8a; font-style: italic;');
    console.log('%cEcho: "Özür dilerim. Her şeyi mahvettim."', 
                'color: #8b4513; font-style: italic;');
    console.log('%cNightOwl: "Bir gün geri döneceğiz."', 
                'color: #666; font-style: italic;');
    console.log('Last login: Echo_Admin - 23/08/2017 14:33:21');
    console.log('Server shutdown in: NaN days');
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    @keyframes glitch-body {
        0%, 100% { transform: translateX(0); filter: hue-rotate(0deg); }
        20% { transform: translateX(-2px); filter: hue-rotate(90deg); }
        40% { transform: translateX(2px); filter: hue-rotate(180deg); }
        60% { transform: translateX(-1px); filter: hue-rotate(270deg); }
        80% { transform: translateX(1px); filter: hue-rotate(360deg); }
    }
    
    @keyframes shake {
        0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
        25% { transform: translate(-48%, -50%) rotate(-1deg); }
        50% { transform: translate(-52%, -50%) rotate(1deg); }
        75% { transform: translate(-48%, -50%) rotate(-1deg); }
    }
    
    @keyframes blink {
        0%, 50%, 100% { opacity: 1; }
        25%, 75% { opacity: 0; }
    }
    
    .track-item.active {
        position: relative;
        font-weight: bold;
    }
    
    .track-item.active::before {
        content: "▶ ";
        position: absolute;
        left: -15px;
        animation: blink 1s infinite;
    }
    
    .system-errors {
        margin-top: 10px;
        padding: 10px;
        background: rgba(0,0,0,0.5);
        border: 1px solid #8b4513;
        border-radius: 3px;
    }
    
    .error-log {
        font-family: monospace;
        font-size: 10px;
        color: #ff6b6b;
        line-height: 1.5;
    }
    
    .old-chat-remnant {
        position: absolute;
        bottom: 5px;
        right: 5px;
        max-width: 200px;
        opacity: 0.3;
    }
    
    .header-warning {
        background: #ff0000;
        color: white;
        text-align: center;
        padding: 5px;
        font-size: 12px;
        animation: blink 3s infinite;
    }
    
    .graffiti-text {
        font-family: 'Permanent Marker', cursive;
        user-select: none;
        pointer-events: none;
    }
    
    .strike {
        text-decoration: line-through;
        opacity: 0.5;
    }
    
    .admin-notice {
        position: absolute;
        top: -20px;
        left: 10px;
        font-size: 11px;
    }
    
    .track-info {
        margin-top: 15px;
        padding: 10px;
        background: rgba(0,0,0,0.3);
        border: 1px dashed #666;
    }
    
    .track-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    
    .track-item {
        cursor: pointer;
        font-size: 12px;
        color: #888;
        transition: color 0.3s;
    }
    
    .track-item:hover {
        color: #4a6b8a;
    }
`;
document.head.appendChild(style);

// Add to existing main.js file

// Check if user discovered the truth
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('testimony_read')) {
        // Change some elements if truth is known
        const statusElements = document.querySelectorAll('.status');
        statusElements.forEach(el => {
            if (el.textContent === 'Belirsiz') {
                el.textContent = 'Rüzgar İzliyor...';
                el.style.color = '#4a6b8a';
            }
        });

        // Add hidden messages
        console.log('%c[MURAT]: Artık gerçeği biliyorsun.', 'color: #4a6b8a; font-style: italic;');
        console.log('%c[RÜZGAR]: 11.03.2032 - Yakında görüşeceğiz.', 'color: #00ffff; font-weight: bold;');
        console.log('%c[ECHO]: ...', 'color: red; text-decoration: line-through;');
        
        // Randomly show truth reminders
        setInterval(() => {
            if (Math.random() > 0.98) {
                const reminder = document.createElement('div');
                reminder.style.cssText = `
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    background: rgba(74, 107, 138, 0.1);
                    color: #4a6b8a;
                    padding: 10px;
                    font-size: 11px;
                    border: 1px solid #4a6b8a;
                    animation: fadeIn 0.5s;
                    z-index: 100;
                `;
                reminder.textContent = 'Echo bir hain. Rüzgar geri dönecek.';
                document.body.appendChild(reminder);
                
                setTimeout(() => reminder.remove(), 3000);
            }
        }, 10000);
    }
});

// Special message at 03:33
function check333Truth() {
    const now = new Date();
    if (now.getHours() === 3 && now.getMinutes() === 33) {
        if (localStorage.getItem('testimony_read')) {
            // Special message for those who know the truth
            const truthMsg = document.createElement('div');
            truthMsg.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: black;
                color: #4a6b8a;
                padding: 30px;
                border: 2px solid #4a6b8a;
                z-index: 10000;
                text-align: center;
            `;
            truthMsg.innerHTML = `
                <h2>03:33</h2>
                <p>Murat haklıydı.</p>
                <p>Ben DJ Rüzgar.</p>
                <p>Geri döndüm.</p>
                <p style="color: red;">Echo, seni bulacağım.</p>
            `;
            document.body.appendChild(truthMsg);
            
            setTimeout(() => truthMsg.remove(), 10000);
        }
    }
}

// Check every minute
setInterval(check333Truth, 60000);

// Immediately check on load
check333Truth();