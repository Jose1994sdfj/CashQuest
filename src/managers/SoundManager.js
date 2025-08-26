export class SoundManager {
    constructor() {
        this.sounds = new Map();
        this.musicTracks = new Map();
        this.currentMusic = null;
        
        this.soundEnabled = true;
        this.musicEnabled = true;
        this.masterVolume = 0.7;
        this.soundVolume = 0.8;
        this.musicVolume = 0.5;
        
        this.audioContext = null;
        this.storageKey = 'cosmicDefender_audio';
    }

    async init() {
        this.loadSettings();
        await this.initAudioContext();
        this.createSounds();
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem(this.storageKey);
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                this.soundEnabled = settings.soundEnabled !== false;
                this.musicEnabled = settings.musicEnabled !== false;
                this.masterVolume = settings.masterVolume || 0.7;
                this.soundVolume = settings.soundVolume || 0.8;
                this.musicVolume = settings.musicVolume || 0.5;
            }
        } catch (error) {
            console.error('Failed to load audio settings:', error);
        }
    }

    saveSettings() {
        try {
            const settings = {
                soundEnabled: this.soundEnabled,
                musicEnabled: this.musicEnabled,
                masterVolume: this.masterVolume,
                soundVolume: this.soundVolume,
                musicVolume: this.musicVolume
            };
            localStorage.setItem(this.storageKey, JSON.stringify(settings));
        } catch (error) {
            console.error('Failed to save audio settings:', error);
        }
    }

    async initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume context on user interaction (required by browsers)
            document.addEventListener('click', () => {
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }, { once: true });
            
        } catch (error) {
            console.error('Failed to initialize audio context:', error);
        }
    }

    createSounds() {
        // Create procedural sounds using Web Audio API
        this.createShootSound();
        this.createExplosionSound();
        this.createCoinSound();
        this.createGemSound();
        this.createPowerUpSound();
        this.createPlayerHitSound();
        this.createButtonSound();
    }

    createShootSound() {
        this.sounds.set('shoot', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        });
    }

    createExplosionSound() {
        this.sounds.set('explosion', () => {
            if (!this.shouldPlaySound()) return;
            
            // Create noise buffer
            const bufferSize = this.audioContext.sampleRate * 0.3;
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const source = this.audioContext.createBufferSource();
            const filter = this.audioContext.createBiquadFilter();
            const gainNode = this.audioContext.createGain();
            
            source.buffer = buffer;
            source.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, this.audioContext.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.5, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            source.start(this.audioContext.currentTime);
        });
    }

    createCoinSound() {
        this.sounds.set('coin', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator1 = this.audioContext.createOscillator();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator1.connect(gainNode);
            oscillator2.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator1.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator1.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.1);
            
            oscillator2.frequency.setValueAtTime(1200, this.audioContext.currentTime);
            oscillator2.frequency.setValueAtTime(1400, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
            
            oscillator1.start(this.audioContext.currentTime);
            oscillator2.start(this.audioContext.currentTime);
            oscillator1.stop(this.audioContext.currentTime + 0.2);
            oscillator2.stop(this.audioContext.currentTime + 0.2);
        });
    }

    createGemSound() {
        this.sounds.set('gem', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Crystal-like ascending tone
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1600, this.audioContext.currentTime + 0.4);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.4);
        });
    }

    createPowerUpSound() {
        this.sounds.set('powerup', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.5);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.5);
        });
    }

    createPlayerHitSound() {
        this.sounds.set('playerHit', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.6);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.6, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.6);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.6);
        });
    }

    createButtonSound() {
        this.sounds.set('button', () => {
            if (!this.shouldPlaySound()) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.05);
            
            gainNode.gain.setValueAtTime(this.getEffectiveVolume() * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        });
    }

    play(soundName) {
        if (!this.shouldPlaySound() || !this.audioContext) return;
        
        const soundFunction = this.sounds.get(soundName);
        if (soundFunction) {
            try {
                soundFunction();
            } catch (error) {
                console.error(`Failed to play sound ${soundName}:`, error);
            }
        }
    }

    playMusic(trackName) {
        if (!this.musicEnabled || !this.audioContext) return;
        
        // Stop current music
        this.stopMusic();
        
        // In a real implementation, you would load and play music files
        // For now, we'll create a simple ambient background tone
        this.createBackgroundMusic();
    }

    createBackgroundMusic() {
        if (!this.shouldPlayMusic()) return;
        
        // Create a simple ambient drone
        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator1.connect(filter);
        oscillator2.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator1.type = 'sine';
        oscillator2.type = 'sine';
        oscillator1.frequency.value = 80;
        oscillator2.frequency.value = 120;
        
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        
        gainNode.gain.setValueAtTime(this.getEffectiveMusicVolume() * 0.1, this.audioContext.currentTime);
        
        oscillator1.start();
        oscillator2.start();
        
        this.currentMusic = {
            oscillators: [oscillator1, oscillator2],
            gainNode: gainNode
        };
    }

    stopMusic() {
        if (this.currentMusic) {
            this.currentMusic.oscillators.forEach(osc => {
                try {
                    osc.stop();
                } catch (error) {
                    // Oscillator might already be stopped
                }
            });
            this.currentMusic = null;
        }
    }

    shouldPlaySound() {
        return this.soundEnabled && this.audioContext && this.audioContext.state === 'running';
    }

    shouldPlayMusic() {
        return this.musicEnabled && this.audioContext && this.audioContext.state === 'running';
    }

    getEffectiveVolume() {
        return this.masterVolume * this.soundVolume;
    }

    getEffectiveMusicVolume() {
        return this.masterVolume * this.musicVolume;
    }

    // Settings methods
    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
        this.saveSettings();
    }

    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            this.stopMusic();
        } else {
            this.playMusic('background');
        }
        this.saveSettings();
    }

    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        this.updateMusicVolume();
        this.saveSettings();
    }

    setSoundVolume(volume) {
        this.soundVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        this.updateMusicVolume();
        this.saveSettings();
    }

    updateMusicVolume() {
        if (this.currentMusic && this.currentMusic.gainNode) {
            this.currentMusic.gainNode.gain.setValueAtTime(
                this.getEffectiveMusicVolume() * 0.1,
                this.audioContext.currentTime
            );
        }
    }
}
