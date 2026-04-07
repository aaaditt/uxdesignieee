const confirmBtn = document.getElementById('confirmBtn');
const confirmPassword = document.getElementById('confirmPassword');
const confirmHelper = document.getElementById('confirmHelper');

const original = localStorage.getItem('ragePassword') || '';

// ============================================
// RICKROLL AUDIO — Never Gonna Give You Up
// ============================================
const rickAudio = new Audio('rickroll.mp3');
rickAudio.loop = true;
rickAudio.volume = 0.5;

function startRickRoll() {
    rickAudio.play().catch(err => {
        console.log("🔊 Rickroll autoplay blocked. Waiting for interaction...");
        // Fallback: play on first interaction
        window.addEventListener('click', () => {
            rickAudio.play();
        }, { once: true });
        window.addEventListener('keydown', () => {
            rickAudio.play();
        }, { once: true });
    });
}

// Start the music!
startRickRoll();

confirmBtn.addEventListener('click', () => {
    const typed = confirmPassword.value;
    
    // Shake button on click
    confirmBtn.classList.add('shake');
    setTimeout(() => confirmBtn.classList.remove('shake'), 600);
    
    if (typed === original && original !== '') {
        // Finally, let them proceed
        confirmHelper.innerHTML = "✅ Password Confirmed! Proceeding to the main page...";
        confirmHelper.style.color = "#00ff00";
        setTimeout(() => {
            window.location.href = 'rules.html';
        }, 2000);
    } else {
        if (window.playErrorSound) window.playErrorSound();
        // Punish them for getting it wrong
        confirmHelper.innerHTML = "❌ Passwords do not match! <strong>START OVER!</strong>";
        confirmHelper.style.color = "#ff0000";
        setTimeout(() => {
            window.location.href = 'index.html'; // back to landing
        }, 2500);
    }
});

const skipBtn = document.getElementById('skipBtn');
let isSkipRunning = false;

// Mobile: touchstart acts like mouseover (skip button runs away)
skipBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    triggerSkipRun();
}, { passive: false });

function triggerSkipRun() {
    // Grow legs on first hover/touch
    if (!isSkipRunning) {
        skipBtn.classList.add('running');
        isSkipRunning = true;
        const rect = skipBtn.getBoundingClientRect();
        skipBtn.style.left = rect.left + 'px';
        skipBtn.style.top = rect.top + 'px';
    }

    // Calculate new random position
    const maxX = window.innerWidth - skipBtn.offsetWidth - 20;
    const maxY = window.innerHeight - skipBtn.offsetHeight - 60;

    const randomX = Math.max(20, Math.random() * maxX);
    const randomY = Math.max(20, Math.random() * maxY);

    skipBtn.style.left = randomX + 'px';
    skipBtn.style.top = randomY + 'px';

    if (window.playErrorSound) window.playErrorSound();
}

skipBtn.addEventListener('mouseover', () => {
    triggerSkipRun();
});

// A safety just in case they manage to click it
skipBtn.addEventListener('click', () => {
    if (window.playErrorSound) window.playErrorSound();
    alert("WOW YOU'RE FAST! Too bad, you STILL can't skip. 🤡");
    skipBtn.style.left = '-9999px'; // banished
});
