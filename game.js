(() => {
  const HEROES = [
    {
      id: 'knight',
      name: 'New Year Knight',
      role: 'Vanguard',
      desc: 'Swings a frost-forged blade in wide arcs.',
      color: '#c82333',
      accent: '#f4d06f',
      hp: 140,
      speed: 5.2,
      cooldown: 260,
      imgSrc: 'assets/characters/knight/idle_0.png',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="20" fill="#2a3b47"/><rect x="20" y="20" width="24" height="22" rx="6" fill="#9fb3c8"/><rect x="24" y="27" width="16" height="5" rx="2" fill="#102a43"/><path d="M18 20 Q32 6 46 20 Z" fill="#c82333"/><circle cx="32" cy="10" r="4" fill="#f8f5f0"/><rect x="46" y="18" width="4" height="28" rx="2" fill="#e6edf3"/></svg>`
    },
    {
      id: 'sorceress',
      name: 'Frost Sorceress',
      role: 'Arcanist',
      desc: 'Fires rapid ice bolts from her starlight staff.',
      color: '#38bdf8',
      accent: '#e0f2fe',
      hp: 110,
      speed: 5.6,
      cooldown: 210,
      imgSrc: 'assets/characters/sorceress/idle_0.png',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="20" fill="#1e3a5f"/><circle cx="32" cy="32" r="12" fill="#fde6d8"/><path d="M18 26 Q32 8 46 26 Z" fill="#0284c7"/><circle cx="28" cy="32" r="2.2" fill="#0f172a"/><circle cx="36" cy="32" r="2.2" fill="#0f172a"/><line x1="50" y1="14" x2="50" y2="52" stroke="#bae6fd" stroke-width="3"/><circle cx="50" cy="13" r="4.5" fill="#f4d06f"/></svg>`
    },
    {
      id: 'goblin',
      name: 'Gift Goblin',
      role: 'Tactician',
      desc: 'Tosses festive bombs that burst on impact.',
      color: '#22c55e',
      accent: '#f4d06f',
      hp: 120,
      speed: 5.9,
      cooldown: 320,
      imgSrc: 'assets/characters/goblin/idle_0.png',
      svg: `<svg viewBox="0 0 64 64"><polygon points="10,28 22,24 20,36" fill="#4ade80"/><polygon points="54,28 42,24 44,36" fill="#4ade80"/><circle cx="32" cy="34" r="16" fill="#22c55e"/><circle cx="26" cy="32" r="3" fill="#181818"/><circle cx="38" cy="32" r="3" fill="#181818"/><path d="M22 20 Q32 10 42 20 Z" fill="#c82333"/><rect x="20" y="19" width="24" height="4" rx="2" fill="#f8f5f0"/></svg>`
    },
    {
      id: 'snowman',
      name: 'Snow Golem',
      role: 'Guardian',
      desc: 'Hurls heavy snowballs with strong knockback.',
      color: '#e2e8f0',
      accent: '#f97316',
      hp: 180,
      speed: 4.4,
      cooldown: 360,
      imgSrc: 'assets/characters/snowman/idle_0.png',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="42" r="16" fill="#f1f5f9"/><circle cx="32" cy="23" r="12" fill="#f8fafc"/><circle cx="28" cy="21" r="2.2" fill="#0f172a"/><circle cx="36" cy="21" r="2.2" fill="#0f172a"/><polygon points="32,24 42,26 32,28" fill="#f97316"/><rect x="22" y="9" width="20" height="6" rx="2" fill="#1e293b"/><rect x="25" y="4" width="14" height="6" rx="1" fill="#1e293b"/></svg>`
    }
  ];

  // Preload character sprite images
  const heroImages = {};
  for (const h of HEROES) {
    const img = new Image();
    img.src = h.imgSrc;
    heroImages[h.id] = img;
  }

  const charOverlay = document.getElementById('char-select-overlay');
  const charContainer = document.getElementById('char-cards-container');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const hudWave = document.getElementById('hud-wave-info');
  const hudScore = document.getElementById('hud-score-info');

  const WORLD_WIDTH = 3600;
  const GRAVITY = 0.6;
  let animId = null;
  let state = null;
  const keys = {};

  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (!state || state.gameOver) return;
    if ((e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === ' ') && state.player.jumpsLeft > 0) {
      e.preventDefault();
      state.player.vy = -13.2;
      state.player.grounded = false;
      state.player.jumpsLeft--;
    }
    if (e.key.toLowerCase() === 'z') {
      fireProjectile(state.player.x + state.player.facing * 120, state.player.y + 30);
    }
    if (e.key.toLowerCase() === 'x') {
      fireSpecial();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  function resizeCanvas() {
    canvas.width = canvas.clientWidth || window.innerWidth;
    canvas.height = canvas.clientHeight || (window.innerHeight - 60);
  }

  function renderHeroCards() {
    charContainer.innerHTML = '';
    for (const hero of HEROES) {
      const card = document.createElement('button');
      card.className = 'game-card';
      card.style.textAlign = 'left';
      card.style.padding = '16px';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div style="width:72px;height:72px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;">
          <img src="${hero.imgSrc}" alt="${hero.name}" style="width:68px;height:68px;image-rendering:pixelated;" />
        </div>
        <div style="font-family:'Fraunces',serif;font-size:1.08rem;font-weight:700;color:#f5f1e8;margin-bottom:4px;text-align:center;">${hero.name}</div>
        <div style="font-size:0.75rem;color:#f4d06f;text-transform:uppercase;letter-spacing:0.08em;text-align:center;margin-bottom:8px;">${hero.role}</div>
        <p style="font-size:0.82rem;color:#a9b8bd;text-align:center;margin-bottom:10px;">${hero.desc}</p>
        <div style="font-size:0.76rem;color:#7ee2b0;text-align:center;">HP ${hero.hp} · SPD ${hero.speed}</div>
      `;
      card.addEventListener('click', () => {
        charOverlay.classList.add('hidden');
        startMatch(hero);
      });
      charContainer.appendChild(card);
    }
  }

  function startMatch(hero) {
    resizeCanvas();
    const groundY = canvas.height - 84;
    const platforms = [
      { x: 320, y: groundY - 105, w: 170, h: 20 },
      { x: 580, y: groundY - 180, w: 165, h: 20 },
      { x: 880, y: groundY - 115, w: 190, h: 20 },
      { x: 1240, y: groundY - 135, w: 185, h: 20 },
      { x: 1520, y: groundY - 210, w: 175, h: 20 },
      { x: 1900, y: groundY - 125, w: 200, h: 20 },
      { x: 2280, y: groundY - 145, w: 185, h: 20 },
      { x: 2660, y: groundY - 125, w: 200, h: 20 },
    ];

    const gifts = [400, 650, 960, 1140, 1590, 1980, 2360, 2740, 3050].map((gx, i) => ({
      x: gx,
      y: (i % 2 === 0 ? groundY - 150 : groundY - 42),
      w: 30,
      h: 30,
      collected: false,
      color: i % 2 === 0 ? '#c82333' : '#1d7a4c',
    }));

    const enemies = [
      { type: 'goblin', x: 520, y: groundY - 56, w: 42, h: 56, hp: 45, maxHp: 45, speed: 1.6, dir: -1 },
      { type: 'bat', x: 760, y: groundY - 175, w: 44, h: 36, hp: 35, maxHp: 35, speed: 2.1, dir: -1 },
      { type: 'golem', x: 1120, y: groundY - 76, w: 58, h: 76, hp: 90, maxHp: 90, speed: 1.1, dir: -1 },
      { type: 'goblin', x: 1480, y: groundY - 56, w: 42, h: 56, hp: 50, maxHp: 50, speed: 1.8, dir: -1 },
      { type: 'golem', x: 2040, y: groundY - 76, w: 58, h: 76, hp: 100, maxHp: 100, speed: 1.2, dir: -1 },
      { type: 'bat', x: 2440, y: groundY - 170, w: 44, h: 36, hp: 40, maxHp: 40, speed: 2.2, dir: -1 },
      { type: 'boss', x: 3180, y: groundY - 118, w: 88, h: 118, hp: 320, maxHp: 320, speed: 1.5, dir: -1 },
    ];

    state = {
      hero,
      groundY,
      cameraX: 0,
      player: {
        x: 120,
        y: groundY - 78,
        w: 52,
        h: 78,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        jumpsLeft: 2,
        hp: hero.hp,
        maxHp: hero.hp,
        mana: 100,
        lastShot: 0,
        slashTimer: 0,
      },
      platforms,
      gifts,
      enemies,
      projectiles: [],
      particles: [],
      score: 0,
      wave: 1,
      gameOver: false,
      victory: false,
    };

    hudWave.textContent = `Wave ${state.wave}`;
    hudScore.textContent = `Score: ${state.score}`;

    if (animId) cancelAnimationFrame(animId);
    loop(0);
  }

  function fireProjectile(targetX, targetY) {
    if (!state || state.gameOver) return;
    const now = performance.now();
    if (now - state.player.lastShot < state.hero.cooldown) return;
    state.player.lastShot = now;
    state.player.slashTimer = 12;

    const p = state.player;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h * 0.45;
    const dx = targetX - (cx - state.cameraX);
    const dy = targetY - cy;
    const len = Math.hypot(dx, dy) || 1;
    p.facing = dx >= 0 ? 1 : -1;

    state.projectiles.push({
      x: cx,
      y: cy,
      vx: (dx / len) * 9.5,
      vy: (dy / len) * 9.5,
      r: state.hero.id === 'snowman' ? 9 : 6,
      color: state.hero.accent,
      dmg: 24,
      life: 70,
    });
  }

  function fireSpecial() {
    if (!state || state.gameOver || state.player.mana < 35) return;
    state.player.mana -= 35;
    const p = state.player;
    for (let a = -0.25; a <= 0.25; a += 0.25) {
      state.projectiles.push({
        x: p.x + p.w / 2,
        y: p.y + p.h * 0.45,
        vx: Math.cos(a) * p.facing * 10.5,
        vy: Math.sin(a) * 10.5,
        r: 9,
        color: '#f4d06f',
        dmg: 38,
        life: 75,
      });
    }
  }

  canvas.addEventListener('click', (e) => {
    if (!state || state.gameOver) return;
    const rect = canvas.getBoundingClientRect();
    fireProjectile(e.clientX - rect.left, e.clientY - rect.top);
  });

  function rectOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function update(time) {
    if (!state || state.gameOver) return;
    const p = state.player;
    if (p.slashTimer > 0) p.slashTimer--;
    p.mana = Math.min(100, p.mana + 0.08);

    let mx = 0;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;

    if (mx !== 0) {
      p.vx = mx * state.hero.speed;
      p.facing = mx;
    } else {
      p.vx *= 0.78;
    }

    p.vy += GRAVITY;
    if (p.vy > 15) p.vy = 15;

    p.x = Math.max(20, Math.min(WORLD_WIDTH - p.w - 20, p.x + p.vx));
    const prevBottom = p.y + p.h;
    p.y += p.vy;
    p.grounded = false;

    if (p.y + p.h >= state.groundY) {
      p.y = state.groundY - p.h;
      p.vy = 0;
      p.grounded = true;
      p.jumpsLeft = 2;
    }

    if (p.vy >= 0) {
      for (const plat of state.platforms) {
        if (p.x + p.w * 0.75 > plat.x && p.x + p.w * 0.25 < plat.x + plat.w && prevBottom <= plat.y + 10 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.grounded = true;
          p.jumpsLeft = 2;
        }
      }
    }

    // Collect gifts
    for (const g of state.gifts) {
      if (!g.collected && rectOverlap(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) {
        g.collected = true;
        state.score += 100;
        p.hp = Math.min(p.maxHp, p.hp + 15);
        hudScore.textContent = `Score: ${state.score}`;
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const proj = state.projectiles[i];
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.life--;
      if (proj.life <= 0) state.projectiles.splice(i, 1);
    }

    // Enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const en = state.enemies[i];
      const dist = (p.x + p.w / 2) - (en.x + en.w / 2);
      if (Math.abs(dist) < 420) {
        en.dir = dist >= 0 ? 1 : -1;
        en.x += en.dir * en.speed;
      }
      if (en.type === 'bat') {
        en.y = state.groundY - 165 + Math.sin(time * 0.005 + en.x * 0.02) * 24;
      }

      if (rectOverlap(p.x + 6, p.y + 6, p.w - 12, p.h - 12, en.x, en.y, en.w, en.h)) {
        p.hp -= 0.45;
        if (p.hp <= 0) {
          p.hp = 0;
          state.gameOver = true;
        }
      }

      for (let j = state.projectiles.length - 1; j >= 0; j--) {
        const proj = state.projectiles[j];
        if (rectOverlap(proj.x - proj.r, proj.y - proj.r, proj.r * 2, proj.r * 2, en.x, en.y, en.w, en.h)) {
          en.hp -= proj.dmg;
          state.projectiles.splice(j, 1);
          if (en.hp <= 0) {
            const isBoss = en.type === 'boss';
            state.enemies.splice(i, 1);
            state.score += isBoss ? 500 : 25;
            hudScore.textContent = `Score: ${state.score}`;
            if (isBoss) {
              state.victory = true;
              state.gameOver = true;
            }
            break;
          }
        }
      }
    }

    const targetCam = p.x + p.w / 2 - canvas.width * 0.35;
    state.cameraX += (targetCam - state.cameraX) * 0.12;
    state.cameraX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, state.cameraX));
  }

  function drawBackground(time) {
    const gy = state.groundY;
    const sky = ctx.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#050918');
    sky.addColorStop(0.55, '#0e1d42');
    sky.addColorStop(1, '#1e3a6e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Aurora
    ctx.save();
    const aurora = ctx.createLinearGradient(0, 40, 0, 210);
    aurora.addColorStop(0, 'rgba(16, 185, 129, 0)');
    aurora.addColorStop(0.5, 'rgba(52, 211, 153, 0.16)');
    aurora.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 160);
    for (let x = 0; x <= canvas.width; x += 60) {
      ctx.lineTo(x, 95 + Math.sin(x * 0.004 + time * 0.0012) * 28);
    }
    ctx.lineTo(canvas.width, 240);
    ctx.lineTo(0, 240);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Moon
    const moonX = canvas.width * 0.82 - state.cameraX * 0.03;
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(moonX, 90, 34, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = '#14264c';
    for (let i = -1; i < 12; i++) {
      const mx = i * 420 - (state.cameraX * 0.15) % 420;
      ctx.beginPath();
      ctx.moveTo(mx, gy);
      ctx.lineTo(mx + 210, gy - 210);
      ctx.lineTo(mx + 420, gy);
      ctx.closePath();
      ctx.fill();
    }

    // Cottages & Trees
    for (let i = 0; i < 12; i++) {
      const hx = i * 360 + 80 - state.cameraX * 0.45;
      if (hx < -180 || hx > canvas.width + 180) continue;
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(hx, gy - 82, 96, 82);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(hx - 10, gy - 78);
      ctx.lineTo(hx + 48, gy - 120);
      ctx.lineTo(hx + 106, gy - 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(hx + 18, gy - 58, 20, 22);
      ctx.fillRect(hx + 58, gy - 58, 20, 22);
    }

    // Platforms
    for (const plat of state.platforms) {
      const px = plat.x - state.cameraX;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px, plat.y + 6, plat.w, plat.h - 6);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px - 2, plat.y, plat.w + 4, 8);
    }

    // Ground
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, gy, canvas.width, canvas.height - gy);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, gy, canvas.width, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, gy, canvas.width, 6);
  }

  function drawEnemy(en) {
    const x = en.x - state.cameraX;
    const y = en.y;
    ctx.save();
    ctx.translate(x + en.w / 2, y + en.h);
    ctx.scale(en.dir, 1);

    if (en.type === 'goblin') {
      ctx.fillStyle = '#166534';
      ctx.fillRect(-14, -40, 28, 32);
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(0, -44, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c82333';
      ctx.beginPath();
      ctx.moveTo(-12, -50);
      ctx.lineTo(0, -64);
      ctx.lineTo(12, -50);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(3, -47, 4, 4);
    } else if (en.type === 'golem') {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-22, -52, 44, 48);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-16, -74, 32, 24);
      ctx.fillStyle = '#c82333';
      ctx.fillRect(-18, -54, 36, 8);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(2, -68, 6, 5);
    } else if (en.type === 'bat') {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-22, -20);
      ctx.lineTo(0, -10);
      ctx.lineTo(22, -20);
      ctx.lineTo(0, -30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-5, -22, 4, 4);
      ctx.fillRect(2, -22, 4, 4);
    } else if (en.type === 'boss') {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-32, -84, 64, 80);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-22, -110, 44, 28);
      ctx.fillStyle = '#f4d06f';
      ctx.beginPath();
      ctx.moveTo(-22, -110);
      ctx.lineTo(-14, -126);
      ctx.lineTo(0, -114);
      ctx.lineTo(14, -126);
      ctx.lineTo(22, -110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(4, -102, 8, 6);
    }
    ctx.restore();

    // Enemy HP bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, y - 10, en.w, 5);
    ctx.fillStyle = en.type === 'boss' ? '#38bdf8' : '#ef4444';
    ctx.fillRect(x, y - 10, en.w * Math.max(0, en.hp / en.maxHp), 5);
  }

  function draw() {
    if (!state) return;
    const time = performance.now();
    drawBackground(time);

    // Draw Gifts
    for (const g of state.gifts) {
      if (g.collected) continue;
      const gx = g.x - state.cameraX;
      ctx.fillStyle = g.color;
      ctx.fillRect(gx, g.y, g.w, g.h);
      ctx.fillStyle = '#f4d06f';
      ctx.fillRect(gx + g.w / 2 - 3, g.y, 6, g.h);
      ctx.fillRect(gx, g.y + g.h / 2 - 3, g.w, 6);
    }

    // Draw Enemies
    for (const en of state.enemies) {
      drawEnemy(en);
    }

    // Draw Player Hero Sprite
    const p = state.player;
    const px = p.x - state.cameraX;
    const bob = p.grounded && Math.abs(p.vx) > 0.5 ? Math.sin(time * 0.02) * 3 : 0;
    const img = heroImages[state.hero.id];

    ctx.save();
    ctx.translate(px + p.w / 2, p.y + p.h + bob);
    ctx.scale(p.facing, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, -34, -76, 68, 76);
    } else {
      ctx.fillStyle = state.hero.color;
      ctx.fillRect(-20, -64, 40, 64);
    }
    if (p.slashTimer > 0) {
      ctx.strokeStyle = state.hero.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(20, -38, 28, -0.9, 0.9);
      ctx.stroke();
    }
    ctx.restore();

    // Player HP bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(px, p.y - 14, p.w, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px, p.y - 14, p.w * (p.hp / p.maxHp), 6);

    // Projectiles
    for (const proj of state.projectiles) {
      ctx.beginPath();
      ctx.arc(proj.x - state.cameraX, proj.y, proj.r, 0, Math.PI * 2);
      ctx.fillStyle = proj.color;
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(245, 241, 232, 0.75)';
    ctx.font = '13px Plus Jakarta Sans, sans-serif';
    ctx.fillText('Move: A/D or Arrows · Jump: W/Space (2x) · Attack: Click/Z · Special: X', 18, canvas.height - 18);

    if (state.gameOver) {
      ctx.fillStyle = 'rgba(7, 14, 17, 0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f5f1e8';
      ctx.font = 'bold 34px Fraunces, serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.victory ? 'Victory! Winter Hearth Saved!' : 'Hearth Fallen!', canvas.width / 2, canvas.height / 2 - 14);
      ctx.font = '16px Plus Jakarta Sans, sans-serif';
      ctx.fillStyle = '#f4d06f';
      ctx.fillText(`Final Score: ${state.score}`, canvas.width / 2, canvas.height / 2 + 20);
      ctx.textAlign = 'left';
    }
  }

  function loop(time) {
    update(time);
    draw();
    animId = requestAnimationFrame(loop);
  }

  window.startWinterDefenders = () => {
    renderHeroCards();
    charOverlay.classList.remove('hidden');
  };
})();
