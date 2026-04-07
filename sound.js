// ============================================
// SOUND UTILITY — The Voice of Suffering
// ============================================

const SoundUtils = (() => {
    let errorAudio = null;
    let initialized = false;

    // We pre-load the audio on first interaction to bypass browser autoplay rules
    function init() {
        if (initialized) return;
        
        errorAudio = new Audio('error.mp3');
        errorAudio.load();
        
        // Also a fallback to a public CDN if the local one isn't found
        errorAudio.onerror = () => {
            console.warn("⚠️ Local 'error.mp3' not found! Falling back to CDN buzzer...");
            errorAudio.src = 'https://www.myinstants.com/media/sounds/buzzer.mp3';
        };

        initialized = true;
        console.log("🔊 Sound system initialized!");
    }

    // Add listener for first click to unlock audio
    window.addEventListener('click', init, { once: true });
    window.addEventListener('keydown', init, { once: true });

    return {
        playError: () => {
            if (!errorAudio) init();
            
            // Clone the audio node so we can play overlapping sounds
            const sound = errorAudio.cloneNode();
            sound.volume = 0.6;
            sound.play().catch(e => console.warn("🔈 Audio playback blocked by browser:", e));
        }
    };
})();

// Global wrapper for easier access across files
window.playErrorSound = SoundUtils.playError;
