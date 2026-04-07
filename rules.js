// ============================================
// RULES PAGE - Infinite Scrolling Nightmare
// ============================================

const rulesList = document.getElementById('rulesList');
const loadingMore = document.getElementById('loadingMore');
const scrollBox = document.getElementById('rulesScrollBox');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const acceptBtn = document.getElementById('acceptBtn');
const rulesHelper = document.getElementById('rulesHelper');

let ruleCount = 0;
let generating = false;
let hasReachedBottom = false;

// ---- RULE TEMPLATES ----
// Mix of absurd, contradictory, and increasingly unhinged rules
const RULE_TEMPLATES = [
    "You MUST read all the rules. (For your own good.)",
    "Do NOT close this tab while reading the rules.",
    "Breathing is permitted while reading, but not encouraged.",
    "You agree that your soul belongs to us for the duration of this session.",
    "No refunds. On anything. Ever. Including your time.",
    "You may not screenshot these rules without written permission from the CEO's cat.",
    "All disputes will be settled by rock-paper-scissors (best of 7).",
    "You waive the right to complain about the font size.",
    "By scrolling, you agree to scroll more.",
    "Your scroll speed is being monitored and judged.",
    "Do not read the rules backwards. We'll know.",
    "Every 10th rule is a lie. Figure out which ones.",
    "You may NOT use a magnifying glass to read smaller rules.",
    "These rules apply retroactively to all your past decisions.",
    "Blinking more than 15 times per minute violates Section 4.2(b).",
    "You agree to name your firstborn child 'Checkbox'.",
    "Thinking about skipping a rule counts as reading it. Just kidding, it doesn't.",
    "This rule intentionally left confusing.",
    "You must nod while reading each rule. We have cameras. (We don't.)(Or do we?)",
    "Coffee breaks are allowed every 200 rules.",
    "The rules may change at any time without notice. They just did.",
    "You agree that agreeing is agreeable.",
    "Rule void where prohibited, which is nowhere.",
    "If you're still reading, we're impressed. And concerned.",
    "You must memorize rules 42 through 67. There WILL be a quiz.",
    "This rule is a decoy. The real rule is hidden behind it.",
    "We reserve the right to add more rules while you're reading.",
    "You may experience existential dread. This is normal.",
    "Do not feed the rules after midnight.",
    "Your mouse movements are being used to generate abstract art.",
    "Side effects of reading rules include: drowsiness, confusion, and a sudden urge to close the tab.",
    "This rule has been redacted. █████████████████ you agree.",
    "By reaching this rule, you owe us a high-five.",
    "The font size will continue to shrink until morale improves.",
    "You may not use this website while standing on one foot.",
    "All your base are belong to us. This is legally binding.",
    "If you can still read this, the font isn't small enough yet.",
    "We are not responsible for any squinting-related injuries.",
    "You agree that 'I agree' means you agree.",
    "This sentence is false. By reading it, you accept the paradox.",
    "You must whisper each rule aloud. No one will judge you.",
    "The scroll bar is a suggestion, not a promise.",
    "You forfeit the right to say 'I didn't know that was a rule.'",
    "We reserve the right to make you read these again.",
    "The next rule is more important than this one.",
    "The previous rule lied.",
    "You agree to disagree with any disagreements about agreements.",
    "Your patience is appreciated. Your sanity is optional.",
    "We may or may not have hidden a treasure map in these rules.",
    "By scrolling past this rule too fast, you owe us $0.001.",
    "This rule exists solely to increase the rule count.",
    "You agree that rules are just suggestions with authority issues.",
    "If you're reading this at 3 AM, please go to sleep.",
    "The cake is a lie, but these rules are very real.",
    "You must accept that you'll never finish reading all the rules.",
    "And yet, you must try.",
    "This is the rule that never ends, it goes on and on my friends...",
    "We started writing it not knowing what it was...",
    "And we'll continue writing it forever just because...",
    "You have now spent more time reading rules than doing anything productive today.",
    "Congratulations, that's exactly what we wanted.",
    "Rule #??? — at this point, does the number even matter?",
    "The font size is not getting smaller. Your eyes are getting bigger.",
    "If you need glasses after this, that's on you.",
    "This rule has a minimum reading time of 3 seconds. You definitely didn't wait.",
    "We legally own any thoughts you had while reading these rules.",
    "You agree that 'infinity' is a reasonable number of rules.",
    "We appreciate your dedication. Truly. Now keep scrolling.",
    "Almost there! (This is a lie.)",
    "Did you know? The average person gives up after 30 rules. You're above average!",
    "The background color is judging you.",
    "You may not look away from the screen. Blinking is borderline.",
    "This is rule number [REDACTED]. Accept it.",
];

// ---- GENERATE RULES ----

function generateRules(count) {
    if (generating) return;
    generating = true;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
        ruleCount++;
        const ruleDiv = document.createElement('div');
        ruleDiv.className = 'rule-item';

        // Font size shrinks progressively
        // Starts at 1.2rem, decays toward a minimum of 0.05rem
        const fontSize = Math.max(0.05, 1.2 * Math.pow(0.985, ruleCount - 1));
        ruleDiv.style.fontSize = fontSize + 'rem';

        // After a while the opacity also drops slightly
        if (ruleCount > 50) {
            ruleDiv.style.opacity = Math.max(0.4, 1 - (ruleCount - 50) * 0.005);
        }

        // Pick rule text
        let text;
        if (ruleCount === 1) {
            text = RULE_TEMPLATES[0]; // Always start with "read all rules"
        } else if (ruleCount <= RULE_TEMPLATES.length) {
            text = RULE_TEMPLATES[ruleCount - 1];
        } else {
            // After we run out of templates, generate procedural rules
            text = generateProceduralRule(ruleCount);
        }

        // Color alternation
        const colors = ['#ff0', '#0ff', '#f0f', '#0f0', '#ff6600', '#ff69b4', '#fff'];
        const color = colors[ruleCount % colors.length];

        ruleDiv.innerHTML = `<span class="rule-number" style="color:${color}">Rule #${ruleCount}:</span> ${text}`;

        fragment.appendChild(ruleDiv);
    }

    rulesList.appendChild(fragment);
    generating = false;
}

function generateProceduralRule(num) {
    const subjects = [
        "The user", "You", "Your device", "Your cursor", "The scroll bar",
        "Your patience", "This page", "Your browser", "The void", "Rule #1",
        "Your free time", "The accept button", "Your sanity", "The developer",
        "This text", "Your eyes", "The pixels", "Your keyboard"
    ];
    const verbs = [
        "must acknowledge", "cannot deny", "shall respect", "will obey",
        "agrees to tolerate", "must not question", "shall bow before",
        "is legally bound to", "has no choice but to accept", "must whisper to",
        "shall silently appreciate", "is contractually obligated to love",
        "must pretend to understand", "will forever remember"
    ];
    const objects = [
        "the supremacy of this rules page", "that this was a good use of time",
        "the infinite nature of bureaucracy", "that scrolling is a lifestyle",
        "the shrinking text as a feature, not a bug", "that rules are love, rules are life",
        "the developer's questionable life choices", "that nobody actually reads these",
        "the futility of reaching the bottom", "that the font size is perfectly readable",
        `the existence of rule #${num}`, "that checkboxes have feelings too",
        "the inherent comedy of this situation", "that time is an illusion (but rules are not)",
        `that there are at least ${num + Math.floor(Math.random() * 100)} more rules after this`
    ];

    const s = subjects[num % subjects.length];
    const v = verbs[num % verbs.length];
    const o = objects[num % objects.length];
    return `${s} ${v} ${o}.`;
}

// ---- INFINITE SCROLL ----

scrollBox.addEventListener('scroll', () => {
    const { scrollTop, scrollHeight, clientHeight } = scrollBox;
    const scrollPercent = scrollTop / (scrollHeight - clientHeight);

    // Update progress bar (but it never truly reaches 100%)
    const displayPercent = Math.min(99.7, scrollPercent * 100);
    progressFill.style.width = displayPercent + '%';
    progressText.textContent = displayPercent.toFixed(1) + '% read';

    // Change progress bar color based on progress
    if (displayPercent > 80) {
        progressFill.style.background = 'linear-gradient(90deg, #00ff00, #ffff00)';
    } else if (displayPercent > 50) {
        progressFill.style.background = 'linear-gradient(90deg, #ffff00, #ff6600)';
    }

    // Near bottom? Generate more rules!
    if (scrollTop + clientHeight >= scrollHeight - 200) {
        generateRules(25); // Add 25 more rules

        // After scrolling a LOT, finally let them "accept"
        if (ruleCount >= 150 && !hasReachedBottom) {
            hasReachedBottom = true;
            acceptBtn.disabled = false;
            acceptBtn.textContent = '✅ I ACCEPT ALL 9,999,999 RULES';
            acceptBtn.style.background = 'linear-gradient(45deg, #00ff00, #00cc00)';
            rulesHelper.textContent = '🎉 You actually scrolled through all that? Fine, you may proceed.';
            rulesHelper.style.color = '#00ff00';

            // But cap the progress at 99.9% just to annoy them
            progressFill.style.width = '99.9%';
            progressText.textContent = '99.9% read';
        }
    }
});

// ---- ACCEPT BUTTON ----

let acceptClicks = 0;

acceptBtn.addEventListener('click', () => {
    if (acceptBtn.disabled) {
        if (window.playErrorSound) window.playErrorSound();
        rulesHelper.textContent = '⚠️ You haven\'t read all the rules yet! KEEP SCROLLING.';
        rulesHelper.style.color = '#ff0000';
        acceptBtn.classList.add('shake');
        setTimeout(() => acceptBtn.classList.remove('shake'), 600);
        return;
    }

    acceptClicks++;

    if (acceptClicks === 1) {
        acceptBtn.textContent = '🤔 Are you SURE you read ALL of them?';
        rulesHelper.textContent = 'Click again to confirm...';
        rulesHelper.style.color = '#ffff00';
    } else if (acceptClicks === 2) {
        acceptBtn.textContent = '😤 REALLY sure? Like, REALLY really?';
        rulesHelper.textContent = 'One more click...';
        rulesHelper.style.color = '#ff8800';
    } else if (acceptClicks === 3) {
        acceptBtn.textContent = '🫠 Pinky promise?';
        rulesHelper.textContent = 'OK last one for real...';
        rulesHelper.style.color = '#ff4444';
    } else {
        // Finally let them through
        acceptBtn.textContent = '✅ PROCEEDING...';
        acceptBtn.disabled = true;
        rulesHelper.textContent = '🎉 Redirecting to the main experience...';
        rulesHelper.style.color = '#00ff00';
        setTimeout(() => {
            window.location.href = 'maze.html';
        }, 1500);
    }
});

// ---- INITIAL LOAD ----
generateRules(50); // Start with 50 rules
