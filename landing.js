// ============================================
// LANDING PAGE - Evil Scripts
// ============================================

// Fake countdown timer that resets
const timerEl = document.getElementById('fake-timer');
let seconds = 59;
let millis = 99;

setInterval(() => {
    millis -= 3;
    if (millis <= 0) {
        millis = 99;
        seconds--;
    }
    if (seconds <= 0) {
        // Reset to cause panic
        seconds = 59;
    }
    timerEl.textContent = `${seconds.toString().padStart(2, '0')}:${millis.toString().padStart(2, '0')}`;
}, 30);

// ---- CURSOR TRAIL ---- //
const canvas = document.getElementById('cursorCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const trails = [];
const trailColors = ['#ff0000', '#ff7700', '#ffff00', '#00ff00', '#0000ff', '#8b00ff', '#ff00ff'];

document.addEventListener('mousemove', (e) => {
    trails.push({
        x: e.clientX,
        y: e.clientY,
        size: 8 + Math.random() * 8,
        color: trailColors[Math.floor(Math.random() * trailColors.length)],
        life: 1,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3
    });
    
    // Keep trail manageable
    if (trails.length > 80) trails.shift();
});

function animateTrail() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.life -= 0.025;
        t.x += t.vx;
        t.y += t.vy;
        t.size *= 0.97;
        
        if (t.life <= 0) {
            trails.splice(i, 1);
            continue;
        }
        
        ctx.globalAlpha = t.life;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        // Draw stars instead of circles for extra annoyance
        drawStar(ctx, t.x, t.y, 5, t.size, t.size / 2);
        ctx.fill();
    }
    
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateTrail);
}

function drawStar(ctx, x, y, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let step = Math.PI / spikes;
    
    ctx.beginPath();
    ctx.moveTo(x, y - outerRadius);
    
    for (let i = 0; i < spikes; i++) {
        ctx.lineTo(
            x + Math.cos(rot) * outerRadius,
            y + Math.sin(rot) * outerRadius
        );
        rot += step;
        ctx.lineTo(
            x + Math.cos(rot) * innerRadius,
            y + Math.sin(rot) * innerRadius
        );
        rot += step;
    }
    ctx.lineTo(x, y - outerRadius);
    ctx.closePath();
}

// Touch trail support for mobile
document.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    trails.push({
        x: touch.clientX,
        y: touch.clientY,
        size: 8 + Math.random() * 8,
        color: trailColors[Math.floor(Math.random() * trailColors.length)],
        life: 1,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3
    });
    if (trails.length > 80) trails.shift();
});

animateTrail();

// Make the start button dodge the cursor occasionally
const startBtn = document.getElementById('startBtn');
let dodgeCount = 0;

startBtn.addEventListener('click', () => {
    // START THE MISSION TIMER (only if it hasn't started yet)
    if (!localStorage.getItem('missionStartTime')) {
        localStorage.setItem('missionStartTime', Date.now());
    }
});

function dodgeButton() {
    dodgeCount++;
    if (dodgeCount <= 2) {
        const randomX = (Math.random() - 0.5) * 200;
        const randomY = (Math.random() - 0.5) * 100;
        startBtn.style.transition = 'transform 0.3s ease';
        startBtn.style.transform = `translate(${randomX}px, ${randomY}px) rotate(${(Math.random() - 0.5) * 20}deg)`;

        setTimeout(() => {
            startBtn.style.transform = '';
        }, 1500);
    }
}

startBtn.addEventListener('mouseenter', dodgeButton);

// Mobile: dodge on first taps too
startBtn.addEventListener('touchstart', (e) => {
    if (dodgeCount < 2) {
        e.preventDefault();
        dodgeButton();
    }
    // After dodges are used up, let the tap through naturally
}, { passive: false });
