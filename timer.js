// ============================================
// PERSISTENT MISSION TIMER
// ============================================

(function() {
    // Only show if mission has started
    const startTime = localStorage.getItem('missionStartTime');
    if (!startTime) return;

    // Create the timer element
    const timerDiv = document.createElement('div');
    timerDiv.id = 'missionTimer';
    timerDiv.className = 'persistent-timer-box';
    
    // Add inner elements
    timerDiv.innerHTML = `
        <div class="timer-label">⏰ MISSION ELAPSED:</div>
        <div id="timerDisplay" class="timer-numbers">00:00.00</div>
        <div id="timerPressure" class="timer-pressure">HURRY UP! 🐢</div>
    `;
    
    document.body.appendChild(timerDiv);

    const display = document.getElementById('timerDisplay');
    const pressure = document.getElementById('timerPressure');

    const PRESSURE_MESSAGES = [
        { time: 0, msg: "HURRY UP! 🐢" },
        { time: 30000, msg: "DO BETTER! 😤" },
        { time: 60000, msg: "ARE YOU EVEN TRYING? 🤡" },
        { time: 120000, msg: "PAINFULLY SLOW... 😴" },
        { time: 180000, msg: "MY GRANDMA IS FASTER 👵" },
        { time: 300000, msg: "FAILURE IS IMMINENT! 💀" }
    ];

    function update() {
        const now = Date.now();
        const elapsed = now - parseInt(startTime);
        
        // Format time
        const mins = Math.floor(elapsed / 60000);
        const secs = Math.floor((elapsed % 60000) / 1000);
        const ms = Math.floor((elapsed % 1000) / 10);
        
        display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;

        // Update pressure message
        const currentMsg = PRESSURE_MESSAGES.slice().reverse().find(m => elapsed >= m.time);
        if (currentMsg && pressure.textContent !== currentMsg.msg) {
            pressure.textContent = currentMsg.msg;
            // Flash on message change
            pressure.style.animation = 'none';
            setTimeout(() => { pressure.style.animation = 'obnoxiousBlink 0.3s infinite'; }, 10);
        }
    }

    // Update every 10ms for smooth millisecond tracking
    setInterval(update, 10);
    update();
})();
