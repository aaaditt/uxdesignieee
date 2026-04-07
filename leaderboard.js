// ============================================
// LEADERBOARD PAGE - Hall of Suffering
// ============================================

const leaderboardBody = document.getElementById('leaderboardBody');
const noScoresMsg = document.getElementById('noScoresMsg');
const clearBtn = document.getElementById('clearScores');

async function loadLeaderboard() {
    let leaderboard = [];

    try {
        // FETCH FROM SUPABASE
        const { data, error } = await window.supabase
            .from('leaderboard')
            .select('*')
            .order('time', { ascending: true })
            .limit(10);

        if (error) throw error;
        
        // Map created_at to a readable date
        leaderboard = data.map(entry => ({
            ...entry,
            date: new Date(entry.created_at).toLocaleDateString()
        }));
    } catch (err) {
        console.error("Supabase fetch failed:", err);
        // Fallback to local storage if DB fails
        leaderboard = JSON.parse(localStorage.getItem('rageLeaderboard')) || [];
    }
    
    // Add fake "pro" scores if it's STILL totally empty
    if (leaderboard.length === 0) {
        leaderboard = [
            { name: "BOT_9000", time: 100, date: "01/01/2026", rank: "🤖" },
            { name: "THE_MAZE_GOD", time: 4200, date: "07/04/2026", rank: "🐐" },
            { name: "S_JOBS", time: 8888, date: "10/10/2025", rank: "" }
        ];
    }

    // Ensure sorted ascending by time
    leaderboard.sort((a, b) => a.time - b.time);

    leaderboardBody.innerHTML = '';
    
    leaderboard.forEach((entry, index) => {
        const row = document.createElement('tr');
        row.className = 'leaderboard-row';
        
        // Color coding for rank
        let rankText = entry.rank || (index + 1);
        let rankColor = '#fff';
        if (index === 0) { rankColor = '#ffd700'; } // Gold
        else if (index === 1) { rankColor = '#c0c0c0'; } // Silver
        else if (index === 2) { rankColor = '#cd7f32'; } // Bronze

        // Format time (MM:SS:MS)
        const totalMs = entry.time;
        const mins = Math.floor(totalMs / 60000);
        const secs = Math.floor((totalMs % 60000) / 1000);
        const ms = Math.floor((totalMs % 1000) / 10);
        
        const timeDisplay = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;

        row.innerHTML = `
            <td style="color: ${rankColor}; font-weight: bold;">${rankText}</td>
            <td class="player-name">${entry.name}</td>
            <td class="player-time">${timeDisplay}</td>
            <td class="player-date" style="font-size: 0.7rem;">${entry.date}</td>
        `;
        
        // Add annoying hover effect
        row.addEventListener('mouseover', () => {
            row.style.background = 'rgba(255, 255, 255, 0.1)';
            row.style.transform = `scale(1.02) rotate(${(Math.random() - 0.5) * 2}deg)`;
        });
        row.addEventListener('mouseout', () => {
            row.style.background = 'transparent';
            row.style.transform = 'scale(1)';
        });

        leaderboardBody.appendChild(row);
    });
}

clearBtn.addEventListener('click', () => {
    if (confirm("🚨 WARNING!!! 🚨\n\nAre you sure you want to WIPE THE SLATE and destroy all evidence of suffering?")) {
        localStorage.removeItem('rageLeaderboard');
        loadLeaderboard();
    }
});

// Initial load
loadLeaderboard();
