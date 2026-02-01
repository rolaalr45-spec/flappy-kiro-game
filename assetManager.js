// Asset Manager for Flappy Kiro - إدارة الأصول
class AssetManager {
    constructor() {
        this.assets = {
            sunflowerStalk: null,
            sunflowerHead: null,
            beeBuzzAudio: null,
            beeSadAudio: null
        };
        
        this.loadingPromises = [];
        this.fallbackMode = false;
    }
    
    async loadAllAssets() {
        console.log('Loading new assets for sunflower obstacles and bee sounds...');
        
        try {
            // Load sunflower images (if available)
            await this.loadSunflowerAssets();
            
            // Load bee audio assets
            await this.loadBeeAudioAssets();
            
            console.log('All assets loaded successfully!');
            return true;
        } catch (error) {
            console.warn('Some assets failed to load, falling back to defaults:', error);
            this.fallbackMode = true;
            return false;
        }
    }
    
    async loadSunflowerAssets() {
        // For now, we'll use Canvas drawing instead of images
        // This ensures the game works without external image files
        this.assets.sunflowerStalk = 'canvas-drawn';
        this.assets.sunflowerHead = 'canvas-drawn';
        
        console.log('Sunflower assets ready for high-quality canvas rendering');
    }
    
    async loadBeeAudioAssets() {
        try {
            // Create bee buzz sound using Web Audio API
            this.assets.beeBuzzAudio = await this.createBeeBuzzSound();
            
            // Create bee sad sound using Web Audio API
            this.assets.beeSadAudio = await this.createBeeSadSound();
            
        } catch (error) {
            console.warn('Failed to create bee sounds, will use fallback:', error);
            // Fallback to original sounds
            this.assets.beeBuzzAudio = new Audio('assets/jump.wav');
            this.assets.beeSadAudio = new Audio('assets/game_over.wav');
        }
    }
    
    async createBeeBuzzSound() {
        // Create a more realistic and faster bee buzzing sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.2; // 200ms - shorter and faster for more realistic buzz
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        
        const audioBuffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = audioBuffer.getChannelData(0);
        
        // Generate realistic bee buzz sound with multiple frequency components
        for (let i = 0; i < frameCount; i++) {
            const t = i / sampleRate;
            const progress = t / duration;
            
            // Main buzz frequencies (bees buzz around 280-320 Hz) - higher and faster
            const mainBuzz = Math.sin(2 * Math.PI * 300 * t) * 0.5;
            
            // Wing beat harmonics (higher frequencies) - more intense
            const harmonic1 = Math.sin(2 * Math.PI * 600 * t) * 0.3;
            const harmonic2 = Math.sin(2 * Math.PI * 900 * t) * 0.2;
            const harmonic3 = Math.sin(2 * Math.PI * 1200 * t) * 0.15;
            
            // Lower frequency for body vibration - more pronounced
            const bodyVibration = Math.sin(2 * Math.PI * 150 * t) * 0.25;
            
            // Add realistic buzz modulation (amplitude variation) - faster modulation
            const buzzModulation = 1 + 0.4 * Math.sin(2 * Math.PI * 25 * t);
            
            // Add more pronounced frequency modulation for realism
            const freqModulation = 1 + 0.08 * Math.sin(2 * Math.PI * 12 * t);
            
            // Combine all components
            let sample = (mainBuzz + harmonic1 + harmonic2 + harmonic3 + bodyVibration) * buzzModulation * freqModulation;
            
            // Add more wing flutter effect for realism
            const wingFlutter = (Math.random() - 0.5) * 0.08;
            sample += wingFlutter;
            
            // Envelope: very quick attack, sustain, quick release - more punchy
            let envelope;
            if (progress < 0.05) {
                // Very quick attack
                envelope = progress / 0.05;
            } else if (progress < 0.85) {
                // Sustain
                envelope = 1.0;
            } else {
                // Quick release
                envelope = (1.0 - progress) / 0.15;
            }
            
            // Apply envelope and final volume - slightly louder
            channelData[i] = sample * envelope * 0.7;
        }
        
        return audioBuffer;
    }
    
    async createBeeSadSound() {
        // Create a sad bee sound (descending tone)
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.8; // 800ms
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        
        const audioBuffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = audioBuffer.getChannelData(0);
        
        // Generate sad descending sound
        for (let i = 0; i < frameCount; i++) {
            const t = i / sampleRate;
            const progress = t / duration;
            
            // Descending frequency from 300Hz to 150Hz
            const frequency = 300 - (150 * progress);
            const tone = Math.sin(2 * Math.PI * frequency * t);
            
            // Add some tremolo for sadness
            const tremolo = 1 + 0.3 * Math.sin(2 * Math.PI * 5 * t);
            
            // Envelope that fades out
            const envelope = Math.max(0, 1 - progress * 1.2);
            
            channelData[i] = tone * tremolo * envelope * 0.3;
        }
        
        return audioBuffer;
    }
    
    isAllAssetsLoaded() {
        return Object.values(this.assets).every(asset => asset !== null);
    }
    
    getAsset(assetName) {
        return this.assets[assetName];
    }
    
    isFallbackMode() {
        return this.fallbackMode;
    }
}