// Enhanced Audio System for Flappy Kiro - نظام الأصوات المحسن
class EnhancedAudioSystem {
    constructor() {
        this.audioContext = null;
        this.beeBuzzBuffer = null;
        this.beeSadBuffer = null;
        this.fallbackAudio = {
            jump: null,
            gameOver: null
        };
        
        // Audio settings
        this.volume = 0.7;
        this.isEnabled = true;
        this.activeSources = new Set();
        
        this.initializeAudioContext();
        this.loadFallbackAudio();
    }
    
    async initializeAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('Audio context initialized successfully');
        } catch (error) {
            console.warn('Failed to initialize audio context:', error);
            this.audioContext = null;
        }
    }
    
    loadFallbackAudio() {
        // Load original audio files as fallback
        try {
            this.fallbackAudio.jump = new Audio('assets/jump.wav');
            this.fallbackAudio.gameOver = new Audio('assets/game_over.wav');
            
            // Set volume for fallback audio
            this.fallbackAudio.jump.volume = this.volume;
            this.fallbackAudio.gameOver.volume = this.volume;
        } catch (error) {
            console.warn('Failed to load fallback audio:', error);
        }
    }
    
    async loadBeeAudioAssets(assetManager) {
        if (!this.audioContext || !assetManager) {
            console.warn('Audio context or asset manager not available');
            return false;
        }
        
        try {
            this.beeBuzzBuffer = assetManager.getAsset('beeBuzzAudio');
            this.beeSadBuffer = assetManager.getAsset('beeSadAudio');
            
            console.log('Bee audio assets loaded successfully');
            return true;
        } catch (error) {
            console.warn('Failed to load bee audio assets:', error);
            return false;
        }
    }
    
    async playBeeBuzz() {
        if (!this.isEnabled) return;
        
        try {
            // Resume audio context if suspended (required by some browsers)
            if (this.audioContext && this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            if (this.audioContext && this.beeBuzzBuffer) {
                // Use Web Audio API for realistic bee buzz
                const source = this.audioContext.createBufferSource();
                const gainNode = this.audioContext.createGain();
                
                // Add a slight low-pass filter for more natural sound
                const filter = this.audioContext.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 2000; // Cut off harsh high frequencies
                filter.Q.value = 1;
                
                source.buffer = this.beeBuzzBuffer;
                gainNode.gain.value = this.volume * 0.9; // Slightly louder for better clarity
                
                // Connect: source -> filter -> gain -> destination
                source.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                // Track active sources for cleanup
                this.activeSources.add(source);
                source.onended = () => {
                    this.activeSources.delete(source);
                };
                
                source.start();
                
                // Add slight pitch variation for realism (bees don't buzz at exactly the same pitch)
                source.playbackRate.value = 0.9 + (Math.random() * 0.2); // 0.9 to 1.1 - wider range for more variation
                
            } else {
                // Fallback to original jump sound
                this.playFallbackSound('jump');
            }
        } catch (error) {
            console.warn('Failed to play bee buzz sound:', error);
            this.playFallbackSound('jump');
        }
    }
    
    async playBeeSadSound() {
        if (!this.isEnabled) return;
        
        try {
            // Resume audio context if suspended
            if (this.audioContext && this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            if (this.audioContext && this.beeSadBuffer) {
                // Use Web Audio API for bee sad sound
                const source = this.audioContext.createBufferSource();
                const gainNode = this.audioContext.createGain();
                
                source.buffer = this.beeSadBuffer;
                gainNode.gain.value = this.volume * 0.8; // Slightly quieter for sad sound
                
                source.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                // Track active sources
                this.activeSources.add(source);
                source.onended = () => {
                    this.activeSources.delete(source);
                };
                
                source.start();
                
            } else {
                // Fallback to original game over sound
                this.playFallbackSound('gameOver');
            }
        } catch (error) {
            console.warn('Failed to play bee sad sound:', error);
            this.playFallbackSound('gameOver');
        }
    }
    
    playFallbackSound(soundType) {
        try {
            const audio = this.fallbackAudio[soundType];
            if (audio) {
                // Reset audio to beginning and play
                audio.currentTime = 0;
                const playPromise = audio.play();
                
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.warn(`Failed to play fallback ${soundType} sound:`, error);
                    });
                }
            }
        } catch (error) {
            console.warn(`Error playing fallback ${soundType} sound:`, error);
        }
    }
    
    // Handle overlapping sounds for rapid jumps
    stopAllBeeBuzzSounds() {
        for (const source of this.activeSources) {
            try {
                source.stop();
            } catch (error) {
                // Source might already be stopped
            }
        }
        this.activeSources.clear();
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        
        // Update fallback audio volume
        if (this.fallbackAudio.jump) {
            this.fallbackAudio.jump.volume = this.volume;
        }
        if (this.fallbackAudio.gameOver) {
            this.fallbackAudio.gameOver.volume = this.volume;
        }
    }
    
    setEnabled(enabled) {
        this.isEnabled = enabled;
        if (!enabled) {
            this.stopAllBeeBuzzSounds();
        }
    }
    
    // Clean up resources
    dispose() {
        this.stopAllBeeBuzzSounds();
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        // Clean up fallback audio
        for (const audio of Object.values(this.fallbackAudio)) {
            if (audio) {
                audio.pause();
                audio.src = '';
            }
        }
    }
}