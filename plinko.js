// ============================================
// PLINKO - FATE DECIDES YOUR FUTURE
// ============================================

const questionPhase = document.getElementById('questionPhase');
const plinkoPhase = document.getElementById('plinkoPhase');
const resultPhase = document.getElementById('resultPhase');
const canvas = document.getElementById('plinkoCanvas');
const ctx = canvas.getContext('2d');

// Canvas sizing
const WIDTH = 400;
const HEIGHT = 500;
canvas.width = WIDTH;
canvas.height = HEIGHT;

// Plinko board config
const PEG_ROWS = 8;
const PEG_COLS = 7;
const PEG_RADIUS = 6;
const PEG_SPACING_X = WIDTH / (PEG_COLS + 1);
const PEG_SPACING_Y = (HEIGHT - 80) / (PEG_ROWS + 1);
const PEG_START_Y = 60;

// Ball (the checkmark)
let ball = null;
let pegs = [];
let animating = false;
let landed = false;
let landedSide = null; // 'yes' or 'no'

// Build peg grid
for (let row = 0; row < PEG_ROWS; row++) {
    const cols = row % 2 === 0 ? PEG_COLS : PEG_COLS - 1;
    const offsetX = row % 2 === 0 ? PEG_SPACING_X : PEG_SPACING_X * 1.5;
    for (let col = 0; col < cols; col++) {
        pegs.push({
            x: offsetX + col * PEG_SPACING_X,
            y: PEG_START_Y + row * PEG_SPACING_Y
        });
    }
}

// Slot boundaries
const SLOT_Y = HEIGHT - 20;
const SLOT_DIVIDER = WIDTH / 2;


// ============================================
// PHASE 1: QUESTION (with pre-checked No)
// ============================================

document.getElementById('choiceYes').addEventListener('click', startPlinko);
document.getElementById('choiceNo').addEventListener('click', startPlinko);

// Responsive canvas for all screen sizes
function resizePlinkoCanvas() {
    const maxW = Math.min(window.innerWidth - 40, 400);
    // Limit height so canvas + slots + title fit in viewport
    const maxH = window.innerHeight * 0.6;
    const scaleW = maxW / WIDTH;
    const scaleH = maxH / HEIGHT;
    const scale = Math.min(scaleW, scaleH, 1); // never scale up

    const displayW = WIDTH * scale;
    const displayH = HEIGHT * scale;
    canvas.style.width = displayW + 'px';
    canvas.style.height = displayH + 'px';

    const slots = document.querySelector('.plinko-slots');
    if (slots) slots.style.width = displayW + 'px';
}
resizePlinkoCanvas();
window.addEventListener('resize', resizePlinkoCanvas);

function startPlinko() {
    // No matter what they pick, the plinko decides
    questionPhase.style.transition = 'opacity 0.5s, transform 0.5s';
    questionPhase.style.opacity = '0';
    questionPhase.style.transform = 'scale(0.8)';

    setTimeout(() => {
        questionPhase.classList.add('hidden');
        plinkoPhase.classList.remove('hidden');
        plinkoPhase.style.animation = 'fadeSlideIn 0.5s ease-out';
        launchBall();
    }, 500);
}


// ============================================
// PHASE 2: PLINKO PHYSICS
// ============================================

function launchBall() {
    ball = {
        x: WIDTH / 2 + (Math.random() - 0.5) * 40,
        y: 10,
        vx: (Math.random() - 0.5) * 2,
        vy: 0,
        radius: 14,
        rotation: 0,
        rotationSpeed: 0
    };
    animating = true;
    landed = false;
    requestAnimationFrame(update);
}

function update() {
    if (!animating) return;

    // Gravity
    ball.vy += 0.25;

    // Friction
    ball.vx *= 0.995;

    // Move
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Rotation based on horizontal velocity
    ball.rotationSpeed = ball.vx * 0.1;
    ball.rotation += ball.rotationSpeed;

    // Bounce off walls
    if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx) * 0.7;
    }
    if (ball.x + ball.radius > WIDTH) {
        ball.x = WIDTH - ball.radius;
        ball.vx = -Math.abs(ball.vx) * 0.7;
    }

    // Peg collisions
    for (const peg of pegs) {
        const dx = ball.x - peg.x;
        const dy = ball.y - peg.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = ball.radius + PEG_RADIUS;

        if (dist < minDist) {
            // Bounce off peg
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            // Push ball out
            ball.x += nx * overlap;
            ball.y += ny * overlap;

            // Reflect velocity
            const dot = ball.vx * nx + ball.vy * ny;
            ball.vx -= 1.8 * dot * nx;
            ball.vy -= 1.8 * dot * ny;

            // Add randomness on each bounce (this is what makes plinko fun)
            ball.vx += (Math.random() - 0.5) * 2.5;

            // Dampen
            ball.vx *= 0.75;
            ball.vy *= 0.75;

            // Spin on hit
            ball.rotationSpeed = (Math.random() - 0.5) * 0.5;
        }
    }

    // Check if ball reached the bottom
    if (ball.y >= SLOT_Y) {
        ball.y = SLOT_Y;
        ball.vy = 0;
        ball.vx = 0;
        animating = false;
        landed = true;
        landedSide = ball.x < SLOT_DIVIDER ? 'yes' : 'no';

        // Brief pause then show result
        setTimeout(() => showResult(), 1500);
    }

    drawPlinko();
    if (animating) requestAnimationFrame(update);
}

function drawPlinko() {
    // Background
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Draw border
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, WIDTH - 2, HEIGHT - 2);

    // Draw pegs
    for (const peg of pegs) {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, PEG_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // Draw slot divider
    ctx.strokeStyle = '#ff0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SLOT_DIVIDER, HEIGHT - 60);
    ctx.lineTo(SLOT_DIVIDER, HEIGHT);
    ctx.stroke();

    // Draw walls going into slots (funnel shape)
    ctx.strokeStyle = '#ff0';
    ctx.lineWidth = 2;
    // Left wall
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT - 60);
    ctx.lineTo(0, HEIGHT);
    ctx.stroke();
    // Right wall
    ctx.beginPath();
    ctx.moveTo(WIDTH, HEIGHT - 60);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.stroke();

    // Slot labels
    ctx.font = "bold 20px 'Press Start 2P', monospace";
    ctx.textAlign = 'center';

    // Yes slot (left) — green
    ctx.fillStyle = landed && landedSide === 'yes' ? '#00ff00' : '#00aa00';
    ctx.fillRect(0, HEIGHT - 20, SLOT_DIVIDER - 1, 20);
    ctx.fillStyle = '#000';
    ctx.fillText('YES', SLOT_DIVIDER / 2, HEIGHT - 3);

    // No slot (right) — red
    ctx.fillStyle = landed && landedSide === 'no' ? '#ff0000' : '#aa0000';
    ctx.fillRect(SLOT_DIVIDER + 1, HEIGHT - 20, SLOT_DIVIDER - 1, 20);
    ctx.fillStyle = '#fff';
    ctx.fillText('NO', SLOT_DIVIDER + SLOT_DIVIDER / 2, HEIGHT - 3);

    // Draw ball (checkmark in a circle)
    if (ball) {
        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.rotate(ball.rotation);

        // Circle background
        ctx.beginPath();
        ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Checkmark
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-1, 5);
        ctx.lineTo(6, -5);
        ctx.stroke();

        ctx.restore();
    }

    // If landed, flash the winning slot
    if (landed) {
        const flashOn = Math.floor(Date.now() / 150) % 2 === 0;
        if (flashOn) {
            if (landedSide === 'yes') {
                ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
                ctx.fillRect(0, 0, SLOT_DIVIDER, HEIGHT);
            } else {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                ctx.fillRect(SLOT_DIVIDER, 0, SLOT_DIVIDER, HEIGHT);
            }
        }
        requestAnimationFrame(() => drawPlinko()); // keep flashing
    }

    ctx.textAlign = 'start';
}


// ============================================
// PHASE 3: RESULT
// ============================================

function showResult() {
    plinkoPhase.style.transition = 'opacity 0.5s';
    plinkoPhase.style.opacity = '0.3';

    resultPhase.classList.remove('hidden');
    resultPhase.style.animation = 'fadeSlideIn 0.6s ease-out';

    const title = document.getElementById('resultTitle');
    const text = document.getElementById('resultText');

    if (landedSide === 'yes') {
        // They get to proceed!
        title.innerHTML = '🎉 YES! 🎉';
        title.style.color = '#00ff00';
        text.innerHTML = 'Fate has smiled upon you! You may proceed to the leaderboard.';
        text.style.color = '#fff';

        // Show name entry
        document.getElementById('nameEntry').classList.remove('hidden');

        document.getElementById('submitName').addEventListener('click', async () => {
            const name = document.getElementById('playerNameInput').value.trim() || 'Anonymous Coward';
            const totalTime = parseInt(localStorage.getItem('mazeTotalTime')) || 0;

            document.getElementById('submitName').disabled = true;
            document.getElementById('submitName').textContent = 'SUBMITTING...';

            try {
                // INSERT INTO SUPABASE
                const { error } = await window.supabase
                    .from('leaderboard')
                    .insert([{ name, time: totalTime }]);

                if (error) throw error;

                // CLEAR SESSION TIMER AFTER SUCCESSFUL CLOUD SUBMISSION
                localStorage.removeItem('missionStartTime');

                // Also save locally as a backup/quick load
                const localLeaderboard = JSON.parse(localStorage.getItem('rageLeaderboard')) || [];
                localLeaderboard.push({ name, time: totalTime, date: new Date().toLocaleDateString() });
                localLeaderboard.sort((a, b) => a.time - b.time);
                localStorage.setItem('rageLeaderboard', JSON.stringify(localLeaderboard.slice(0, 10)));

                window.location.href = 'leaderboard.html';
            } catch (err) {
                console.error("Error submitting to Supabase:", err);
                alert("Cloud submission failed! Saving locally instead...");
                window.location.href = 'leaderboard.html';
            }
        });
    } else {
        // Back to the maze lol
        if (window.playErrorSound) window.playErrorSound();
        title.innerHTML = '🤡 NOPE! 🤡';
        title.style.color = '#ff0000';
        text.innerHTML = 'Fate says NO. Back to the maze you go!<br><br><span style="font-size:0.8rem; color:#888;">Redirecting in 3 seconds...</span>';
        text.style.color = '#ff4444';

        let countdown = 3;
        const interval = setInterval(() => {
            countdown--;
            if (countdown <= 0) {
                clearInterval(interval);
                window.location.href = 'maze.html';
            } else {
                text.innerHTML = `Fate says NO. Back to the maze you go!<br><br><span style="font-size:0.8rem; color:#888;">Redirecting in ${countdown} seconds...</span>`;
            }
        }, 1000);
    }
}
