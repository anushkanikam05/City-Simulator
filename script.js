// INITIAL STATE
let state = {
    budget: 10000,
    traffic: 40,
    pollution: 20,
    employment: 50,
    happiness: 60,
    isMuted: true,
    isGameOver: false
};

const UI = {
    budget: document.getElementById('stat-budget'),
    traffic: document.getElementById('bar-traffic'),
    pollution: document.getElementById('bar-pollution'),
    employment: document.getElementById('stat-employment'),
    happiness: document.getElementById('bar-happiness'),
    cityVisual: document.getElementById('city-visual'),
    pollutionOverlay: document.getElementById('pollution-overlay'),
    eventPopup: document.getElementById('event-popup'),
    overlay: document.getElementById('screen-overlay')
};

// ACTIONS LOGIC
const actions = {
    road: { cost: 500, mod: { traffic: -10, budget: -500 } },
    transport: { cost: 1200, mod: { traffic: -15, pollution: -10, happiness: 5 } },
    factory: { cost: 0, mod: { employment: 15, pollution: 20, happiness: -10, budget: 2000 } },
    park: { cost: 800, mod: { happiness: 15, pollution: -15, budget: -800 } },
    health: { cost: 1500, mod: { happiness: 10, budget: -1500 } },
    jobs: { cost: 1000, mod: { employment: 20, happiness: 5, budget: -1000 } }
};

function handleAction(type) {
    if (state.isGameOver) return;
    const action = actions[type];
    
    if (state.budget + (action.mod.budget || 0) < 0 && action.mod.budget < 0) {
        showNotification("Not enough funds!", "danger");
        return;
    }

    playSFX('sfx-click');
    applyStats(action.mod);
}

function applyStats(mods) {
    for (let key in mods) {
        state[key] += mods[key];
        state[key] = Math.min(Math.max(state[key], 0), 100);
    }
    // Budget is special (no max)
    if (mods.budget) state.budget = Math.max(state.budget, -1);
    updateUI();
}

// SIMULATION LOOP
setInterval(() => {
    if (state.isGameOver) return;

    // Gradual changes
    state.traffic += 1;
    state.pollution += (state.employment / 50);
    state.happiness -= (state.pollution / 20) + (state.traffic / 30);
    
    // Revenue from employment
    state.budget += Math.floor(state.employment * 2);

    checkConditions();
    updateUI();
}, 2000);

// RANDOM EVENTS
setInterval(() => {
    if (state.isGameOver) return;
    const roll = Math.random();
    if (roll > 0.8) triggerEvent();
}, 8000);

function triggerEvent() {
    const events = [
        { title: "🌊 Flood Alert!", desc: "Repair costs are high.", mod: { budget: -2000, happiness: -10 } },
        { title: "📈 Tech Boom!", desc: "Jobs are surging.", mod: { employment: 15, budget: 1000 } },
        { title: "😷 Smog Crisis", desc: "Citizens can't breathe.", mod: { pollution: 20, happiness: -15 } }
    ];
    const e = events[Math.floor(Math.random() * events.length)];
    
    UI.eventPopup.querySelector('#event-title').innerText = e.title;
    UI.eventPopup.querySelector('#event-desc').innerText = e.desc;
    UI.eventPopup.classList.remove('hidden');
    
    applyStats(e.mod);
    
    setTimeout(() => UI.eventPopup.classList.add('hidden'), 4000);
}

function updateUI() {
    UI.budget.innerText = `$${state.budget.toLocaleString()}`;
    UI.traffic.style.width = `${state.traffic}%`;
    UI.pollution.style.width = `${state.pollution}%`;
    UI.employment.innerText = `${Math.floor(state.employment)}%`;
    UI.happiness.style.width = `${state.happiness}%`;

    // Visual Effects
    UI.pollutionOverlay.style.background = `rgba(80, 80, 80, ${state.pollution / 100})`;
    UI.pollutionOverlay.style.backdropFilter = `blur(${state.pollution / 20}px)`;
    
    const brightness = 50 + (state.happiness / 2);
    UI.cityVisual.style.filter = `brightness(${brightness}%)`;

    document.body.classList.toggle('budget-low', state.budget < 1000);
}

function checkConditions() {
    if (state.budget <= 0 || state.pollution >= 95 || state.happiness <= 10) {
        endGame(false);
    } else if (state.happiness >= 80 && state.pollution <= 25 && state.budget > 5000) {
        endGame(true);
    }
}

function endGame(win) {
    state.isGameOver = true;
    UI.overlay.classList.remove('hidden');
    document.getElementById('result-title').innerText = win ? "🏆 City Saved!" : "💀 City Collapsed";
    document.getElementById('result-message').innerText = win ? "You are the greatest Mayor ever!" : "The citizens have revolted.";
    document.getElementById('final-score').innerText = Math.floor(state.budget / 100 + state.happiness);
}

function resetGame() {
    state = { budget: 10000, traffic: 40, pollution: 20, employment: 50, happiness: 60, isGameOver: false };
    UI.overlay.classList.add('hidden');
    updateUI();
}

function toggleMute() {
    const music = document.getElementById('bg-music');
    state.isMuted = !state.isMuted;
    if (!state.isMuted) {
        music.play().catch(() => console.log("User interaction needed"));
        document.getElementById('mute-btn').innerText = "🔇 Mute";
    } else {
        music.pause();
        document.getElementById('mute-btn').innerText = "🔊 Sound On";
    }
}

function playSFX(id) {
    if (state.isMuted) return;
    const sfx = document.getElementById(id);
    sfx.currentTime = 0;
    sfx.play();
}