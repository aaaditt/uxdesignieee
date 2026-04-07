const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('mazeStatus');

// Maze configuration
const COLS = 15;
const ROWS = 15;
const CELL_SIZE = 40;
canvas.width = COLS * CELL_SIZE;
canvas.height = ROWS * CELL_SIZE;

let grid = [];
let stack = [];
let current;
let player = { x: 0, y: 0 };
let goal = { x: COLS - 1, y: ROWS - 1 };
let frozen = false;

// ---- PRANK STATE ----
let moveCount = 0;
let pranksTriggered = {};
let controlsInverted = false;
let invertMovesLeft = 0;
let lightsOut = false;
let lightsOutMovesLeft = 0;
let exitRunCount = 0;       // how many times exit has run away
let dragonActive = false;
let dragonPos = { x: 7, y: 7 };
let dragonTarget = null;
let dragonInterval = null;
let blackHoles = [];         // teleport traps
let canvasMessage = null;    // text drawn on canvas
let canvasMessageTimer = null;
let shakeFrames = 0;
let memeImage = new Image();
memeImage.src = 'meme.jpg';
let showMeme = false;
let memeTimer = null;

// ============================================
// MAZE GENERATION
// ============================================

class Cell {
    constructor(i, j) {
        this.i = i;
        this.j = j;
        this.walls = [true, true, true, true]; // top, right, bottom, left
        this.visited = false;
    }

    checkNeighbors() {
        let neighbors = [];
        let top = grid[index(this.i, this.j - 1)];
        let right = grid[index(this.i + 1, this.j)];
        let bottom = grid[index(this.i, this.j + 1)];
        let left = grid[index(this.i - 1, this.j)];
        if (top && !top.visited) neighbors.push(top);
        if (right && !right.visited) neighbors.push(right);
        if (bottom && !bottom.visited) neighbors.push(bottom);
        if (left && !left.visited) neighbors.push(left);
        if (neighbors.length > 0) {
            return neighbors[Math.floor(Math.random() * neighbors.length)];
        }
        return undefined;
    }

    show() {
        let x = this.i * CELL_SIZE;
        let y = this.j * CELL_SIZE;
        ctx.strokeStyle = "#0ff";
        ctx.lineWidth = 2;
        if (this.walls[0]) line(x, y, x + CELL_SIZE, y);
        if (this.walls[1]) line(x + CELL_SIZE, y, x + CELL_SIZE, y + CELL_SIZE);
        if (this.walls[2]) line(x + CELL_SIZE, y + CELL_SIZE, x, y + CELL_SIZE);
        if (this.walls[3]) line(x, y + CELL_SIZE, x, y);
    }
}

function index(i, j) {
    if (i < 0 || j < 0 || i > COLS - 1 || j > ROWS - 1) return -1;
    return i + j * COLS;
}

function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function setupMaze() {
    grid = [];
    stack = [];
    for (let j = 0; j < ROWS; j++) {
        for (let i = 0; i < COLS; i++) {
            grid.push(new Cell(i, j));
        }
    }
    current = grid[0];
}

function removeWalls(a, b) {
    let x = a.i - b.i;
    if (x === 1)  { a.walls[3] = false; b.walls[1] = false; }
    if (x === -1) { a.walls[1] = false; b.walls[3] = false; }
    let y = a.j - b.j;
    if (y === 1)  { a.walls[0] = false; b.walls[2] = false; }
    if (y === -1) { a.walls[2] = false; b.walls[0] = false; }
}

function generateMaze() {
    setupMaze();
    let done = false;
    while (!done) {
        current.visited = true;
        let next = current.checkNeighbors();
        if (next) {
            next.visited = true;
            stack.push(current);
            removeWalls(current, next);
            current = next;
        } else if (stack.length > 0) {
            current = stack.pop();
        } else {
            done = true;
        }
    }
}

// Ensure a cell has at least one opening
function ensureCellHasOpening(cx, cy) {
    const cell = grid[index(cx, cy)];
    if (!cell.walls.every(w => w)) return;
    const options = [];
    if (cy > 0) options.push(0);
    if (cx < COLS - 1) options.push(1);
    if (cy < ROWS - 1) options.push(2);
    if (cx > 0) options.push(3);
    const pick = options[Math.floor(Math.random() * options.length)];
    cell.walls[pick] = false;
    const neighborDirs = [
        { di: 0, dj: -1, nw: 2 },
        { di: 1, dj: 0, nw: 3 },
        { di: 0, dj: 1, nw: 0 },
        { di: -1, dj: 0, nw: 1 }
    ];
    const n = neighborDirs[pick];
    const ni = index(cx + n.di, cy + n.dj);
    if (ni >= 0) grid[ni].walls[n.nw] = false;
}

function isDeadEnd(i, j) {
    if ((i === 0 && j === 0) || (i === goal.x && j === goal.y)) return false;
    let cell = grid[index(i, j)];
    return cell.walls.filter(w => w).length >= 3;
}


// ============================================
// DRAWING — everything on canvas, no overlays
// ============================================

function draw() {
    ctx.save();

    // Screen shake
    if (shakeFrames > 0) {
        shakeFrames--;
        ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    }

    ctx.fillStyle = "#000";
    ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

    // Draw cells (with fog of war if lights out)
    for (let i = 0; i < grid.length; i++) {
        if (lightsOut) {
            const cell = grid[i];
            const dist = Math.abs(cell.i - player.x) + Math.abs(cell.j - player.y);
            if (dist > 2) continue;
        }
        grid[i].show();
    }

    // Fog of war darkness
    if (lightsOut) {
        for (let j = 0; j < ROWS; j++) {
            for (let i = 0; i < COLS; i++) {
                const dist = Math.abs(i - player.x) + Math.abs(j - player.y);
                if (dist > 2) {
                    ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
                    ctx.fillRect(i * CELL_SIZE, j * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                } else if (dist === 2) {
                    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
                    ctx.fillRect(i * CELL_SIZE, j * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                }
            }
        }
    }

    // Draw black holes (teleport traps)
    blackHoles.forEach(bh => {
        ctx.font = `${CELL_SIZE - 6}px serif`;
        ctx.fillText("🕳️", bh.x * CELL_SIZE + 3, bh.y * CELL_SIZE + CELL_SIZE - 6);
    });

    // Draw dragon
    if (dragonActive) {
        ctx.font = `${CELL_SIZE - 4}px serif`;
        ctx.fillText("🐉", dragonPos.x * CELL_SIZE + 2, dragonPos.y * CELL_SIZE + CELL_SIZE - 4);
    }

    // Draw goal
    ctx.fillStyle = "#0f0";
    ctx.font = "bold 16px Courier";
    ctx.fillText("EXIT", goal.x * CELL_SIZE + 2, goal.y * CELL_SIZE + CELL_SIZE - 12);
    // Pulsing green glow on goal cell
    ctx.fillStyle = `rgba(0, 255, 0, ${0.1 + 0.1 * Math.sin(Date.now() / 200)})`;
    ctx.fillRect(goal.x * CELL_SIZE + 1, goal.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);

    // Draw player
    ctx.fillStyle = controlsInverted ? "#ff00ff" : "#f00";
    ctx.fillRect(player.x * CELL_SIZE + 5, player.y * CELL_SIZE + 5, CELL_SIZE - 10, CELL_SIZE - 10);

    if (controlsInverted) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px monospace";
        ctx.fillText("?!", player.x * CELL_SIZE + 11, player.y * CELL_SIZE + CELL_SIZE / 2 + 4);
    }

    // Draw meme image flash (BEFORE text so text renders on top)
    if (showMeme && memeImage.complete) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const memeSize = Math.min(canvas.width, canvas.height) * 0.45;
        const mx = (canvas.width - memeSize) / 2;
        const my = (canvas.height - memeSize) / 2 + 40;
        ctx.drawImage(memeImage, mx, my, memeSize, memeSize);
        // Red flashing border
        ctx.strokeStyle = Date.now() % 200 < 100 ? '#ff0000' : '#ff00ff';
        ctx.lineWidth = 6;
        ctx.strokeRect(mx - 3, my - 3, memeSize + 6, memeSize + 6);
    }

    // Draw canvas message (ON TOP of meme so text is always visible)
    if (canvasMessage) {
        // Darken if no meme already darkened
        if (!showMeme) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font = "bold 36px 'Press Start 2P', monospace";
        ctx.fillStyle = canvasMessage.color || "#ff0000";
        // Draw text with black outline for readability over meme
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 5;
        ctx.strokeText(canvasMessage.line1, canvas.width / 2, canvas.height / 2 - 50);
        ctx.fillText(canvasMessage.line1, canvas.width / 2, canvas.height / 2 - 50);

        if (canvasMessage.line2) {
            ctx.font = "bold 14px 'Press Start 2P', monospace";
            ctx.fillStyle = canvasMessage.color2 || "#fff";
            ctx.lineWidth = 3;
            ctx.strokeText(canvasMessage.line2, canvas.width / 2, canvas.height / 2 + 5);
            ctx.fillText(canvasMessage.line2, canvas.width / 2, canvas.height / 2 + 5);
        }

        ctx.textAlign = "start";
        ctx.textBaseline = "alphabetic";
    }

    ctx.restore();
    requestAnimationFrame(draw);
}


// ============================================
// CANVAS MESSAGE SYSTEM (replaces overlays)
// ============================================

function showCanvasMessage(line1, line2, emoji, color, color2, duration) {
    frozen = true;
    canvasMessage = { line1, line2, emoji, color: color || '#ff0000', color2: color2 || '#fff' };
    if (canvasMessageTimer) clearTimeout(canvasMessageTimer);
    canvasMessageTimer = setTimeout(() => {
        canvasMessage = null;
        frozen = false;
    }, duration || 2500);
}

function setStatus(msg) {
    statusEl.textContent = msg;
}

function flashMeme(duration) {
    showMeme = true;
    if (memeTimer) clearTimeout(memeTimer);
    memeTimer = setTimeout(() => {
        showMeme = false;
    }, duration || 1200);
}


// ============================================
// PRANK SYSTEM — all in-maze
// ============================================

function distToGoal() {
    return Math.abs(player.x - goal.x) + Math.abs(player.y - goal.y);
}

function checkPranks() {
    // PRANK 1: Exit runs away (first time reaching within 1 cell of goal)
    if (distToGoal() <= 1 && exitRunCount < 3) {
        triggerExitRunsAway();
    }

    // PRANK 2: Dragon attack at 5 moves
    if (moveCount === 5 && !pranksTriggered.dragon) {
        pranksTriggered.dragon = true;
        triggerDragon();
    }

    // PRANK 3: Controls inversion at 12 moves
    if (moveCount === 12 && !pranksTriggered.invert) {
        pranksTriggered.invert = true;
        triggerControlsInversion();
    }

    // PRANK 4: Black holes spawn at 20 moves
    if (moveCount === 20 && !pranksTriggered.blackholes) {
        pranksTriggered.blackholes = true;
        triggerBlackHoles();
    }

    // PRANK 5: Lights out at 30 moves
    if (moveCount === 30 && !pranksTriggered.lightsout) {
        pranksTriggered.lightsout = true;
        triggerLightsOut();
    }

    // PRANK 6: Earthquake wall shuffle at 42 moves
    if (moveCount === 42 && !pranksTriggered.earthquake) {
        pranksTriggered.earthquake = true;
        triggerEarthquake();
    }

    // Check black hole collision
    checkBlackHoleCollision();

    // Check dragon collision
    if (dragonActive && dragonPos.x === player.x && dragonPos.y === player.y) {
        dragonEatsPlayer();
    }
}


// ---- PRANK 1: EXIT RUNS AWAY ----
function triggerExitRunsAway() {
    exitRunCount++;
    shakeFrames = 15;

    const messages = [
        ["SIKE! 🤡", "The exit relocated!", "🏃", "#ff0", "#ff8800"],
        ["NOPE!", "Did you really think\nit'd be that easy?", "😈", "#ff0000", "#ff0"],
        ["LOL BYE!", "Exit has left the chat", "✌️", "#ff00ff", "#0ff"],
    ];

    const msg = messages[Math.min(exitRunCount - 1, messages.length - 1)];

    // Move goal to a random valid cell far from player
    let newX, newY;
    do {
        newX = Math.floor(Math.random() * COLS);
        newY = Math.floor(Math.random() * ROWS);
    } while (
        (Math.abs(newX - player.x) + Math.abs(newY - player.y)) < 8 ||
        (newX === player.x && newY === player.y)
    );

    goal.x = newX;
    goal.y = newY;
    ensureCellHasOpening(goal.x, goal.y);

    // Ensure there's always a path to the new goal
    if (!hasPath(player.x, player.y, goal.x, goal.y)) {
        carvePath(player.x, player.y, goal.x, goal.y);
    }

    showCanvasMessage(msg[0], msg[1], msg[2], msg[3], msg[4], 2000);
    flashMeme(2000);
    setStatus(`🏃 The exit ran away! (${exitRunCount}/3 — it'll stay after 3)`);

    // After 3 times, the exit stays put
    if (exitRunCount >= 3) {
        setStatus("🏃 The exit has given up running. It'll stay now. Maybe.");
    }
}


// ---- PRANK 2: DRAGON ATTACK ----
function triggerDragon() {
    dragonActive = true;
    // Place dragon away from player
    dragonPos = { x: COLS - 1, y: 0 };
    setStatus("🐉 A DRAGON HAS ENTERED THE MAZE! It's hunting you!");

    showCanvasMessage("🐉", "A dragon appeared!", "🐉", "#ff6600", "#ff0", 1500);

    // Dragon moves toward the player every 600ms, ignoring walls (it flies!)
    dragonInterval = setInterval(() => {
        if (frozen) return;
        // Move one step toward player (Manhattan)
        if (dragonPos.x < player.x) dragonPos.x++;
        else if (dragonPos.x > player.x) dragonPos.x--;
        else if (dragonPos.y < player.y) dragonPos.y++;
        else if (dragonPos.y > player.y) dragonPos.y--;

        // Check if dragon caught player
        if (dragonPos.x === player.x && dragonPos.y === player.y) {
            dragonEatsPlayer();
        }
    }, 600);
}

function dragonEatsPlayer() {
    if (window.playErrorSound) window.playErrorSound();
    clearInterval(dragonInterval);
    dragonActive = false;
    shakeFrames = 30;

    showCanvasMessage("CHOMP!", "The dragon ate you!\nBack to start!", "🐉", "#ff0000", "#ff6600", 2500);
    flashMeme(2500);
    setStatus("🐉 You got eaten! Respawning...");

    setTimeout(() => {
        player.x = 0;
        player.y = 0;
        // Ensure path exists from start to goal
        if (!hasPath(0, 0, goal.x, goal.y)) {
            carvePath(0, 0, goal.x, goal.y);
        }
    }, 500);

    // Dragon may return later
    setTimeout(() => {
        pranksTriggered.dragon = false;
    }, 5000);
}


// ---- PRANK 3: CONTROLS INVERSION ----
function triggerControlsInversion() {
    controlsInverted = true;
    invertMovesLeft = 20;
    shakeFrames = 10;
    showCanvasMessage("🔀 INVERTED!", "Your controls are\nbackwards now!", "🙃", "#ff00ff", "#0ff", 2000);
    setStatus("🔀 Controls inverted! (20 moves remaining)");
}


// ---- PRANK 4: BLACK HOLES (teleport traps) ----
function triggerBlackHoles() {
    blackHoles = [];
    // Spawn 5 black holes at random positions (not on player or goal)
    for (let i = 0; i < 5; i++) {
        let bx, by;
        do {
            bx = Math.floor(Math.random() * COLS);
            by = Math.floor(Math.random() * ROWS);
        } while (
            (bx === player.x && by === player.y) ||
            (bx === goal.x && by === goal.y) ||
            blackHoles.some(b => b.x === bx && b.y === by)
        );
        blackHoles.push({ x: bx, y: by });
    }

    showCanvasMessage("🕳️ UH OH", "Black holes appeared!\nDon't step in them!", "🕳️", "#8800ff", "#ff0", 2000);
    setStatus("🕳️ Black holes spawned! They'll teleport you to a random spot!");
}

function checkBlackHoleCollision() {
    for (let i = 0; i < blackHoles.length; i++) {
        const bh = blackHoles[i];
        if (player.x === bh.x && player.y === bh.y) {
            // Teleport to random position
            let nx, ny;
            do {
                nx = Math.floor(Math.random() * COLS);
                ny = Math.floor(Math.random() * ROWS);
            } while (
                (nx === goal.x && ny === goal.y) ||
                blackHoles.some(b => b.x === nx && b.y === ny)
            );
            player.x = nx;
            player.y = ny;

            // Ensure path from new position to goal
            if (!hasPath(player.x, player.y, goal.x, goal.y)) {
                carvePath(player.x, player.y, goal.x, goal.y);
            }

            // Remove the used black hole and spawn a new one elsewhere
            blackHoles.splice(i, 1);
            let nbx, nby;
            do {
                nbx = Math.floor(Math.random() * COLS);
                nby = Math.floor(Math.random() * ROWS);
            } while (
                (nbx === player.x && nby === player.y) ||
                (nbx === goal.x && nby === goal.y) ||
                blackHoles.some(b => b.x === nbx && b.y === nby)
            );
            blackHoles.push({ x: nbx, y: nby });

            shakeFrames = 10;
            if (window.playErrorSound) window.playErrorSound();
            setStatus("🕳️ WHOOOOSH! You fell in a black hole and got teleported!");
            showCanvasMessage("WHOOSH!", "Teleported!", "🌀", "#8800ff", "#fff", 1200);
            flashMeme(1200);
            break;
        }
    }
}


// ---- PRANK 5: LIGHTS OUT ----
function triggerLightsOut() {
    lightsOut = true;
    lightsOutMovesLeft = 30;
    shakeFrames = 8;

    // Flicker effect before going dark
    let flickers = 0;
    const flickerInterval = setInterval(() => {
        lightsOut = !lightsOut;
        flickers++;
        if (flickers >= 6) {
            clearInterval(flickerInterval);
            lightsOut = true;
            showCanvasMessage("LIGHTS OUT!", "Navigate blind!\n30 moves left!", "🔦", "#ffff00", "#888", 2000);
        }
    }, 120);
    setStatus("🔦 Lights out! You can only see 2 cells around you. (30 moves)");
}


// ---- PRANK 6: EARTHQUAKE + WALL SHUFFLE ----
function triggerEarthquake() {
    frozen = true;
    shakeFrames = 60; // 1 second of shaking

    showCanvasMessage("EARTHQUAKE!", "The walls are\nshifting!", "🌋", "#ff6600", "#ff0", 2500);
    setStatus("🌋 EARTHQUAKE! The maze is being rearranged...");

    setTimeout(() => {
        shuffleWallsNearPlayer();
        frozen = false;
        setStatus("🧱 Walls have shifted. Your old path may be gone.");
    }, 2500);
}

function shuffleWallsNearPlayer() {
    const neighborDirs = [
        { di: 0, dj: -1, nw: 2 },
        { di: 1, dj: 0, nw: 3 },
        { di: 0, dj: 1, nw: 0 },
        { di: -1, dj: 0, nw: 1 }
    ];

    for (let j = 0; j < ROWS; j++) {
        for (let i = 0; i < COLS; i++) {
            const dist = Math.abs(i - player.x) + Math.abs(j - player.y);
            if (dist > 1 && dist <= 5) {
                const cell = grid[index(i, j)];
                for (let w = 0; w < 4; w++) {
                    if (Math.random() < 0.25) {
                        cell.walls[w] = !cell.walls[w];
                        const n = neighborDirs[w];
                        const ni = index(i + n.di, j + n.dj);
                        if (ni >= 0 && ni < grid.length) {
                            grid[ni].walls[n.nw] = cell.walls[w];
                        }
                    }
                }
            }
        }
    }

    ensureCellHasOpening(player.x, player.y);
    ensureCellHasOpening(goal.x, goal.y);

    // CRITICAL: ensure a valid path still exists from player to goal
    if (!hasPath(player.x, player.y, goal.x, goal.y)) {
        carvePath(player.x, player.y, goal.x, goal.y);
    }
}

// BFS to check if a path exists between two cells
function hasPath(sx, sy, gx, gy) {
    const visited = new Set();
    const queue = [{ x: sx, y: sy }];
    visited.add(`${sx},${sy}`);

    while (queue.length > 0) {
        const { x, y } = queue.shift();
        if (x === gx && y === gy) return true;

        const cell = grid[index(x, y)];
        // top, right, bottom, left
        const dirs = [
            { dx: 0, dy: -1, wall: 0 },
            { dx: 1, dy: 0, wall: 1 },
            { dx: 0, dy: 1, wall: 2 },
            { dx: -1, dy: 0, wall: 3 }
        ];

        for (const d of dirs) {
            if (!cell.walls[d.wall]) {
                const nx = x + d.dx;
                const ny = y + d.dy;
                const key = `${nx},${ny}`;
                if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !visited.has(key)) {
                    visited.add(key);
                    queue.push({ x: nx, y: ny });
                }
            }
        }
    }
    return false;
}

// Carve a path by removing walls along a simple route from start to goal
function carvePath(sx, sy, gx, gy) {
    let cx = sx;
    let cy = sy;

    const neighborDirs = [
        { di: 0, dj: -1, nw: 2 },  // top: neighbor's bottom
        { di: 1, dj: 0, nw: 3 },   // right: neighbor's left
        { di: 0, dj: 1, nw: 0 },   // bottom: neighbor's top
        { di: -1, dj: 0, nw: 1 }   // left: neighbor's right
    ];

    while (cx !== gx || cy !== gy) {
        let wallIdx, nx, ny;

        // Move toward goal: prefer horizontal first, then vertical
        if (cx < gx) {
            wallIdx = 1; nx = cx + 1; ny = cy;       // right
        } else if (cx > gx) {
            wallIdx = 3; nx = cx - 1; ny = cy;       // left
        } else if (cy < gy) {
            wallIdx = 2; nx = cx; ny = cy + 1;       // down
        } else {
            wallIdx = 0; nx = cx; ny = cy - 1;       // up
        }

        // Remove wall between current and next
        const cellA = grid[index(cx, cy)];
        cellA.walls[wallIdx] = false;

        const n = neighborDirs[wallIdx];
        const ni = index(cx + n.di, cy + n.dj);
        if (ni >= 0 && ni < grid.length) {
            grid[ni].walls[n.nw] = false;
        }

        cx = nx;
        cy = ny;
    }
}


// ============================================
// INPUT HANDLING
// ============================================

window.addEventListener('keydown', e => {
    // Prevent arrow keys from scrolling the page
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    if (frozen) return;

    let moveX = 0;
    let moveY = 0;

    const key = e.key.toLowerCase();
    if (key === 'arrowup' || key === 'w') moveY = -1;
    if (key === 'arrowdown' || key === 's') moveY = 1;
    if (key === 'arrowleft' || key === 'a') moveX = -1;
    if (key === 'arrowright' || key === 'd') moveX = 1;

    if (moveX === 0 && moveY === 0) return;

    // Inverted controls
    if (controlsInverted) {
        moveX = -moveX;
        moveY = -moveY;
    }

    let currentCell = grid[index(player.x, player.y)];
    let canMove = false;

    if (moveY === -1 && !currentCell.walls[0]) canMove = true;
    if (moveX === 1 && !currentCell.walls[1]) canMove = true;
    if (moveY === 1 && !currentCell.walls[2]) canMove = true;
    if (moveX === -1 && !currentCell.walls[3]) canMove = true;

    if (canMove) {
        player.x += moveX;
        player.y += moveY;
        moveCount++;

        // Decrement inversion
        if (controlsInverted) {
            invertMovesLeft--;
            if (invertMovesLeft <= 0) {
                controlsInverted = false;
                setStatus("🔀 Controls restored to normal... for now.");
            } else {
                setStatus(`🔀 Controls inverted! (${invertMovesLeft} moves left)`);
            }
        }

        // Decrement lights out
        if (lightsOut) {
            lightsOutMovesLeft--;
            if (lightsOutMovesLeft <= 0) {
                lightsOut = false;
                setStatus("💡 Lights are back! You survived the darkness.");
            } else {
                setStatus(`🔦 Lights out! (${lightsOutMovesLeft} moves left)`);
            }
        }

        // Check pranks (including exit-runs-away, dragon, black holes, etc.)
        checkPranks();

        // Dead end meme flash + taunt
        if (isDeadEnd(player.x, player.y)) {
            if (window.playErrorSound) window.playErrorSound();
            const taunts = ["DEAD END LOL 🤡", "WRONG WAY 😂", "NOPE! 💀", "TRY AGAIN 🫠", "LMAOOO 😭"];
            showCanvasMessage(taunts[Math.floor(Math.random() * taunts.length)], "", "", "#ff4444", "", 800);
            flashMeme(800);
        }

        // Win condition — only works after exit has run away 3 times
        if (player.x === goal.x && player.y === goal.y && exitRunCount >= 3) {
            // Save time so plinko/leaderboard can use it
            const endTime = Date.now();
            const startTime = parseInt(localStorage.getItem('missionStartTime')) || endTime;
            localStorage.setItem('mazeTotalTime', endTime - startTime);
            window.location.href = 'plinko.html';
        }
    }
});


// ============================================
// MOBILE: SWIPE CONTROLS
// ============================================

let touchStartX = null;
let touchStartY = null;
const SWIPE_THRESHOLD = 30;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault(); // prevent page scroll
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (touchStartX === null || touchStartY === null) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    touchStartX = null;
    touchStartY = null;

    if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) return;

    // Determine swipe direction
    let key;
    if (Math.abs(dx) > Math.abs(dy)) {
        key = dx > 0 ? 'arrowright' : 'arrowleft';
    } else {
        key = dy > 0 ? 'arrowdown' : 'arrowup';
    }

    // Fire the same keydown handler
    window.dispatchEvent(new KeyboardEvent('keydown', { key: key }));
}, { passive: false });


// ============================================
// MOBILE: ON-SCREEN D-PAD
// ============================================

function createDpad() {
    // Only show on touch devices
    if (!('ontouchstart' in window)) return;

    const dpad = document.createElement('div');
    dpad.className = 'dpad-container';
    dpad.innerHTML = `
        <button class="dpad-btn dpad-up" data-dir="arrowup">▲</button>
        <div class="dpad-mid-row">
            <button class="dpad-btn dpad-left" data-dir="arrowleft">◀</button>
            <button class="dpad-btn dpad-center">•</button>
            <button class="dpad-btn dpad-right" data-dir="arrowright">▶</button>
        </div>
        <button class="dpad-btn dpad-down" data-dir="arrowdown">▼</button>
    `;
    document.body.appendChild(dpad);

    // Handle taps on D-pad buttons
    dpad.querySelectorAll('[data-dir]').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.dispatchEvent(new KeyboardEvent('keydown', { key: btn.dataset.dir }));
        }, { passive: false });
    });
}

createDpad();


// ============================================
// MOBILE: RESPONSIVE CANVAS
// ============================================

function resizeCanvas() {
    const maxW = Math.min(window.innerWidth - 40, 600);
    const scale = maxW / canvas.width;
    if (scale < 1) {
        canvas.style.width = maxW + 'px';
        canvas.style.height = (canvas.height * scale) + 'px';
    }
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);


// ============================================
// INIT
// ============================================

generateMaze();
draw();
