// ============================================
// LOGIN PAGE - Maximum Suffering Engine
// ============================================

// ---- STATE ----
let fallenCount = 0;
const FALL_THRESHOLD = 20; // First 20 chars fall off
let revealedRequirements = 0;
let attempts = 0;

// The 10 password requirements (revealed one by one)
const PASSWORD_REQUIREMENTS = [
    {
        text: "Must be at least 12 characters long",
        check: (pw) => pw.length >= 12,
        emoji: "📏"
    },
    {
        text: "Must contain at least one UPPERCASE letter",
        check: (pw) => /[A-Z]/.test(pw),
        emoji: "🔠"
    },
    {
        text: "Must contain at least one number",
        check: (pw) => /[0-9]/.test(pw),
        emoji: "🔢"
    },
    {
        text: "Must contain a special character (!@#$%^&*)",
        check: (pw) => /[!@#$%^&*]/.test(pw),
        emoji: "✨"
    },
    {
        text: "Must NOT contain the letter 'e' (it's overused)",
        check: (pw) => !/[eE]/.test(pw),
        emoji: "🚫"
    },
    {
        text: "Must contain at least one emoji 😊",
        check: (pw) => /\p{Emoji_Presentation}/u.test(pw),
        emoji: "😊"
    },
    {
        text: "The 3rd character must be a number",
        check: (pw) => pw.length >= 3 && /[0-9]/.test(pw[2]),
        emoji: "3️⃣"
    },
    {
        text: "Must contain a Roman numeral (I, V, X, L, C, D, M)",
        check: (pw) => /[IVXLCDM]/.test(pw),
        emoji: "🏛️"
    },
    {
        text: "Must end with the word \"now\"",
        check: (pw) => pw.toLowerCase().endsWith('now'),
        emoji: "🔥"
    }
];


// ============================================
// USERNAME - FALLING LETTERS
// ============================================

const usernameInput = document.getElementById('username');
const usernameWrapper = document.getElementById('usernameWrapper');
const letterGraveyard = document.getElementById('letterGraveyard');
const usernameHelper = document.getElementById('usernameHelper');

// Track actual username value (since we're intercepting input)
let actualUsername = '';

usernameInput.addEventListener('keydown', (e) => {
    // Allow control keys
    if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) {
        if (e.key === 'Backspace' && fallenCount > 0 && actualUsername.length === 0) {
            // Can't delete fallen letters lol
            e.preventDefault();
            shakeInput(usernameInput);
        }
        return;
    }
    
    // Only process printable characters
    if (e.key.length !== 1) return;
    
    if (fallenCount < FALL_THRESHOLD) {
        // EVIL: Prevent the character from actually entering the input
        e.preventDefault();
        
        // Create the falling letter
        createFallingLetter(e.key);
        fallenCount++;
        
        // Update helper text with increasing frustration
        updateUsernameHelper();
    }
    // After 20 falls, the input works normally
});

function createFallingLetter(char) {
    if (window.playErrorSound) window.playErrorSound();
    const letter = document.createElement('span');
    letter.className = 'fallen-letter';
    letter.textContent = char;
    
    // Random horizontal position within the input
    const inputRect = usernameInput.getBoundingClientRect();
    const graveyardRect = letterGraveyard.getBoundingClientRect();
    
    // Start position relative to the graveyard
    const startX = Math.random() * (inputRect.width - 20);
    const finalRotation = (Math.random() - 0.5) * 60;
    
    letter.style.left = startX + 'px';
    letter.style.top = '-50px';
    letter.style.setProperty('--final-rotation', finalRotation + 'deg');
    
    // Random color for each letter
    const colors = ['#ff0000', '#ff6600', '#ffff00', '#00ff00', '#00ffff', '#ff00ff', '#ff69b4'];
    letter.style.color = colors[Math.floor(Math.random() * colors.length)];
    
    letterGraveyard.appendChild(letter);
    
    // After animation, convert to "dead" letter sitting at bottom
    setTimeout(() => {
        letter.style.animation = 'none';
        letter.style.opacity = '0.5';
        letter.style.top = (80 + Math.random() * 40) + 'px';
        letter.style.left = (Math.random() * (inputRect.width - 15)) + 'px';
        letter.style.transform = `rotate(${(Math.random() - 0.5) * 90}deg)`;
    }, 1200);
}

function updateUsernameHelper() {
    const remaining = FALL_THRESHOLD - fallenCount;
    const messages = [
        `Oops! That letter slipped! (${remaining} more will slip)`,
        `Butterfingers! 🧈 (${remaining} left)`,
        `The letters are... falling? Weird! (${remaining} left)`,
        `Maybe try typing harder? (${remaining} left)`,
        `Don't worry, this is totally normal (${remaining} left)`,
        `Almost there! Keep typing! (${remaining} left)`,
        `The letters are just... shy (${remaining} left)`,
        `Have you tried turning it off and on again? (${remaining} left)`,
        `Pro tip: the letters will stick... eventually (${remaining} left)`,
        `🎵 Let the letters hit the floor 🎵 (${remaining} left)`,
    ];
    
    if (remaining <= 0) {
        usernameHelper.textContent = '✅ OK the letters should stick now. You\'re welcome.';
        usernameHelper.style.color = '#00ff00';
    } else {
        usernameHelper.textContent = messages[Math.min(fallenCount - 1, messages.length - 1)];
        usernameHelper.style.color = '#ff6666';
    }
}

function shakeInput(input) {
    if (window.playErrorSound) window.playErrorSound();
    input.classList.add('shake-input');
    input.style.animation = 'buttonReject 0.4s ease';
    setTimeout(() => {
        input.style.animation = '';
    }, 400);
}


// ============================================
// DATE OF BIRTH - EARLIER/LATER NIGHTMARE
// ============================================

const dobDisplay = document.getElementById('dobDisplay');
const dobEarlier = document.getElementById('dobEarlier');
const dobLater = document.getElementById('dobLater');
const dobHelper = document.getElementById('dobHelper');

// Start with a totally random date
let currentDob = new Date(
    1900 + Math.floor(Math.random() * 124),  // 1900-2024
    Math.floor(Math.random() * 12),
    1 + Math.floor(Math.random() * 28)
);
let dobClicks = 0;
let dobConfirmed = false;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

function formatDob(date) {
    return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function updateDobDisplay() {
    dobDisplay.textContent = formatDob(currentDob);
}

updateDobDisplay();

// Each click changes the date by a random amount — sometimes huge, sometimes tiny
// It NEVER converges smoothly
dobEarlier.addEventListener('click', () => {
    dobClicks++;
    // Random jump: sometimes 1 day, sometimes 20 years
    const jumps = [1, 3, 7, 14, 30, 90, 180, 365, 730, 1825, 3650, 7300];
    const jump = jumps[Math.floor(Math.random() * jumps.length)];
    currentDob.setDate(currentDob.getDate() - jump);
    updateDobDisplay();
    updateDobHelper();
});

dobLater.addEventListener('click', () => {
    dobClicks++;
    const jumps = [1, 2, 5, 11, 23, 67, 150, 400, 800, 2000, 4000, 8000];
    const jump = jumps[Math.floor(Math.random() * jumps.length)];
    currentDob.setDate(currentDob.getDate() + jump);
    updateDobDisplay();
    updateDobHelper();
});

function updateDobHelper() {
    const messages = [
        "Keep going, you'll find your birthday eventually!",
        "Getting warmer... or colder. Who knows? 🤷",
        "Fun fact: there are only ~36,500 possible dates. You got this!",
        "Maybe try the other button?",
        "This is like finding a needle in a haystack, but the haystack is time itself.",
        "Are you sure you were even born?",
        "At this rate, you'll find it by your NEXT birthday.",
        "The buttons change by random amounts btw. Did we mention that? 😈",
        "Hint: there is no hint.",
        "You've clicked " + dobClicks + " times. Impressive dedication.",
        "Some say the perfect date of birth is still out there, waiting...",
        "Just keep clicking. It builds character.",
    ];
    dobHelper.textContent = messages[Math.min(Math.floor(dobClicks / 3), messages.length - 1)];
    dobHelper.style.color = dobClicks > 15 ? '#ff4444' : '#ff8800';

    // After 20 clicks, just accept whatever date it is
    if (dobClicks >= 20 && !dobConfirmed) {
        dobConfirmed = true;
        dobHelper.textContent = "✅ You know what, close enough. We'll take it.";
        dobHelper.style.color = '#00ff00';
        dobDisplay.style.borderColor = '#00ff00';
        dobDisplay.style.color = '#00ff00';
    }
}


// ============================================
// PASSWORD - PROGRESSIVE REQUIREMENT REVEAL
// ============================================

const passwordInput = document.getElementById('password');
const passwordHelper = document.getElementById('passwordHelper');
const requirementsBox = document.getElementById('requirementsBox');
const requirementsList = document.getElementById('requirementsList');
const submitBtn = document.getElementById('submitBtn');
const attemptCounter = document.getElementById('attemptCounter');

submitBtn.addEventListener('click', handleSubmit);

function handleSubmit() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    // Check username first
    if (username.length === 0) {
        shakeInput(usernameInput);
        usernameHelper.textContent = '⚠️ You need a username, genius.';
        usernameHelper.style.color = '#ff0000';
        return;
    }
    
    // Check DOB
    if (!dobConfirmed) {
        shakeInput(dobDisplay);
        dobHelper.textContent = '⚠️ You haven\'t selected your date of birth yet! Keep clicking!';
        dobHelper.style.color = '#ff0000';
        return;
    }

    // Check password
    if (password.length === 0) {
        shakeInput(passwordInput);
        passwordHelper.textContent = '⚠️ A password would be nice.';
        passwordHelper.style.color = '#ff0000';
        return;
    }
    
    attempts++;
    updateAttemptCounter();
    
    // First attempt - show the requirements box and first requirement
    if (revealedRequirements === 0) {
        requirementsBox.classList.remove('hidden');
        revealNextRequirement();
        rejectSubmit('❌ Hmm, your password doesn\'t meet our requirements...');
        return;
    }
    
    // Check all revealed requirements
    let allMet = true;
    const revealedReqs = PASSWORD_REQUIREMENTS.slice(0, revealedRequirements);
    
    revealedReqs.forEach((req, index) => {
        const li = requirementsList.children[index];
        if (req.check(password)) {
            li.className = 'requirement-met';
            li.innerHTML = `${req.emoji} <s>${req.text}</s> ✅`;
        } else {
            li.className = 'requirement-unmet';
            li.innerHTML = `${req.emoji} ${req.text} ❌`;
            allMet = false;
        }
    });
    
    if (allMet && revealedRequirements < PASSWORD_REQUIREMENTS.length) {
        // Met all current requirements - reveal the NEXT one! MWAHAHA
        revealNextRequirement();
        rejectSubmit('❌ Oh wait, there\'s one more thing...');
    } else if (allMet && revealedRequirements >= PASSWORD_REQUIREMENTS.length) {
        // ALL requirements met - they actually did it
        handleSuccess();
    } else {
        // Not all met
        const unmet = revealedReqs.filter(r => !r.check(password)).length;
        const messages = [
            `❌ ${unmet} requirement(s) not met. Try again!`,
            `❌ Still ${unmet} to go. You can do this! (probably)`,
            `❌ ${unmet} requirement(s) failed. Are you even trying?`,
            `❌ Nope. ${unmet} still wrong. Maybe use a password manager? 😂`,
            `❌ ${unmet} STILL not met. This is painful to watch.`,
        ];
        rejectSubmit(messages[Math.min(attempts - 1, messages.length - 1)]);
    }
}

function revealNextRequirement() {
    if (revealedRequirements >= PASSWORD_REQUIREMENTS.length) return;
    
    const req = PASSWORD_REQUIREMENTS[revealedRequirements];
    const li = document.createElement('li');
    li.className = 'requirement-unmet requirement-new';
    li.innerHTML = `${req.emoji} ${req.text} ❌`;
    requirementsList.appendChild(li);
    
    revealedRequirements++;
    
    // Flash the requirements box
    requirementsBox.style.background = 'rgba(255, 0, 0, 0.4)';
    setTimeout(() => {
        requirementsBox.style.background = 'rgba(255, 0, 0, 0.15)';
    }, 500);
    
    // Update helper with count
    passwordHelper.textContent = `📋 Requirements revealed: ${revealedRequirements}/${PASSWORD_REQUIREMENTS.length}`;
    passwordHelper.style.color = '#ff8800';
}

function rejectSubmit(message) {
    if (window.playErrorSound) window.playErrorSound();
    // Shake the button
    submitBtn.classList.add('shake');
    setTimeout(() => submitBtn.classList.remove('shake'), 600);
    
    // Flash the form red
    const form = document.getElementById('loginForm');
    form.style.boxShadow = '0 0 30px #ff0000, 0 0 60px #ff0000';
    setTimeout(() => {
        form.style.boxShadow = '';
    }, 500);
    
    // Show rejection message
    passwordHelper.textContent = message;
    passwordHelper.style.color = '#ff4444';
}

function updateAttemptCounter() {
    const messages = [
        `Attempt #${attempts}`,
        `Attempt #${attempts} — keep going!`,
        `Attempt #${attempts} — this is getting embarrassing`,
        `Attempt #${attempts} — maybe try a different career?`,
        `Attempt #${attempts} — I've seen better work from a cat walking on a keyboard`,
    ];
    attemptCounter.textContent = messages[Math.min(Math.floor((attempts - 1) / 2), messages.length - 1)];
}

function handleSuccess() {
    // Save password temporarily so confirm can check it
    localStorage.setItem('ragePassword', passwordInput.value);
    
    // Redirect to the external confirm page
    window.location.href = 'confirm.html';
}

// Add confetti animation dynamically
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
    }
`;
document.head.appendChild(confettiStyle);
