(() => {
  const snowCanvas = document.getElementById('snow-canvas');
  const ctx = snowCanvas.getContext('2d');
  const bgOverlay = document.getElementById('bg-overlay');

  let snowEnabled = true;
  let snowCount = 100;
  let flakes = [];

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }

  function createFlake() {
    return {
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 2.8 + 1.1,
      speedY: Math.random() * 1.1 + 0.5,
      speedX: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.55 + 0.3,
    };
  }

  function syncFlakes() {
    while (flakes.length < snowCount) flakes.push(createFlake());
    if (flakes.length > snowCount) flakes.length = snowCount;
  }

  function animateSnow() {
    ctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    if (snowEnabled) {
      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > snowCanvas.height + 5) {
          f.y = -5;
          f.x = Math.random() * snowCanvas.width;
        }
        if (f.x > snowCanvas.width + 5) f.x = -5;
        if (f.x < -5) f.x = snowCanvas.width + 5;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 241, 232, ${f.alpha})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(animateSnow);
  }

  window.addEventListener('resize', resizeSnow);
  resizeSnow();
  syncFlakes();
  animateSnow();

  // Settings Modal
  const settingsModal = document.getElementById('settings-modal');
  const openSettingsBtn = document.getElementById('open-settings-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const bgPreset = document.getElementById('bg-preset');
  const bgFile = document.getElementById('bg-file');
  const darknessSlider = document.getElementById('darkness-slider');
  const darknessVal = document.getElementById('darkness-val');
  const snowToggle = document.getElementById('snow-toggle');
  const snowIntensitySlider = document.getElementById('snow-intensity-slider');
  const snowIntensityVal = document.getElementById('snow-intensity-val');

  openSettingsBtn.addEventListener('click', () => settingsModal.classList.remove('hidden'));
  closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));

  bgPreset.addEventListener('change', () => {
    const val = bgPreset.value;
    if (val === 'none') {
      bgOverlay.style.backgroundImage = 'none';
    } else if (val === 'aurora') {
      bgOverlay.style.backgroundImage = 'linear-gradient(135deg, rgba(16,66,58,0.65), rgba(13,27,48,0.8))';
    } else if (val === 'castle') {
      bgOverlay.style.backgroundImage = 'linear-gradient(135deg, rgba(44,20,28,0.65), rgba(12,24,36,0.85))';
    }
  });

  bgFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      bgOverlay.style.backgroundImage = `url(${ev.target.result})`;
    };
    reader.readAsDataURL(file);
  });

  darknessSlider.addEventListener('input', () => {
    const pct = darknessSlider.value;
    darknessVal.textContent = `${pct}%`;
    bgOverlay.style.backgroundColor = `rgba(7, 14, 17, ${pct / 100})`;
  });

  snowToggle.addEventListener('change', () => {
    snowEnabled = snowToggle.checked;
  });

  snowIntensitySlider.addEventListener('input', () => {
    snowCount = Number(snowIntensitySlider.value);
    snowIntensityVal.textContent = String(snowCount);
    syncFlakes();
  });

  // Animated Loading Screen -> Winter Defenders 2027
  const hubScreen = document.getElementById('hub-screen');
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBarFill = document.getElementById('loading-bar-fill');
  const loadingPercent = document.getElementById('loading-percent');
  const loadingStatusText = document.getElementById('loading-status-text');
  const gameScreen = document.getElementById('game-screen');
  const playGameBtn = document.getElementById('play-game-btn');
  const backToHubBtn = document.getElementById('back-to-hub-btn');
  const closeGameSelectBtn = document.getElementById('close-game-select-btn');

  const loadingMessages = [
    'Polishing shields and gathering snow...',
    'Lighting the winter hearth...',
    'Summoning frostbound heroes...',
    'Ready for battle!'
  ];

  playGameBtn.addEventListener('click', () => {
    hubScreen.classList.add('hidden');
    loadingScreen.classList.remove('hidden');
    let progress = 0;
    loadingBarFill.style.width = '0%';
    loadingPercent.textContent = '0%';
    loadingStatusText.textContent = loadingMessages[0];

    const timer = setInterval(() => {
      progress += Math.floor(Math.random() * 14) + 8;
      if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        loadingBarFill.style.width = '100%';
        loadingPercent.textContent = '100%';
        loadingStatusText.textContent = loadingMessages[3];

        setTimeout(() => {
          loadingScreen.classList.add('hidden');
          gameScreen.classList.remove('hidden');
          if (typeof window.startWinterDefenders === 'function') {
            window.startWinterDefenders();
          }
        }, 350);
      } else {
        loadingBarFill.style.width = `${progress}%`;
        loadingPercent.textContent = `${progress}%`;
        const msgIdx = Math.min(2, Math.floor(progress / 34));
        loadingStatusText.textContent = loadingMessages[msgIdx];
      }
    }, 160);
  });

  function returnHome() {
    gameScreen.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    document.getElementById('uno-lobby-screen').classList.add('hidden');
    document.getElementById('uno-game-screen').classList.add('hidden');
    hubScreen.classList.remove('hidden');
  }

  backToHubBtn.addEventListener('click', returnHome);
  closeGameSelectBtn.addEventListener('click', returnHome);
  document.getElementById('home-brand-btn').addEventListener('click', returnHome);
})();
