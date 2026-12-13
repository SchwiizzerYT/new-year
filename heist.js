(() => {
  const hubScreen = document.getElementById('hub-screen');
  const heistScreen = document.getElementById('heist-screen');
  const heistRoomCode = document.getElementById('heist-room-code');
  const heistRoleLabel = document.getElementById('heist-role-label');
  const heistTimerLabel = document.getElementById('heist-timer-label');
  const heistCashLabel = document.getElementById('heist-cash-label');
  const canvas = document.getElementById('heist-canvas');
  const ctx = canvas.getContext('2d');

  const WALLS = [
    { x: 160, y: 110, w: 140, h: 28 },
    { x: 540, y: 110, w: 140, h: 28 },
    { x: 160, y: 380, w: 140, h: 28 },
    { x: 540, y: 380, w: 140, h: 28 },
    { x: 380, y: 200, w: 80, h: 120 },
  ];

  let animId = null;
  let myRole = 'policeman'; // 'policeman' | 'robber'
  let state = null;
  const keys = {};
  let mouseX = 420;
  let mouseY = 260;

  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
  });

  function collidesWall(x, y, r) {
    if (x - r < 12 || x + r > canvas.width - 12 || y - r < 12 || y + r > canvas.height - 12) return true;
    for (const w of WALLS) {
      const cx = Math.max(w.x, Math.min(x, w.x + w.w));
      const cy = Math.max(w.y, Math.min(y, w.y + w.h));
      if (Math.hypot(x - cx, y - cy) < r) return true;
    }
    return false;
  }

  function moveEntity(ent, dx, dy) {
    if (!collidesWall(ent.x + dx, ent.y, ent.r)) ent.x += dx;
    if (!collidesWall(ent.x, ent.y + dy, ent.r)) ent.y += dy;
  }

  function initHeistMatch() {
    const cashSpots = [
      { x: 80, y: 70 }, { x: 420, y: 65 }, { x: 760, y: 70 },
      { x: 80, y: 260 }, { x: 760, y: 260 },
      { x: 80, y: 450 }, { x: 420, y: 455 }, { x: 760, y: 450 },
    ].map((c) => ({ ...c, collected: false }));

    state = {
      cop: { x: 90, y: 260, r: 15, angle: 0, speed: 3.3 },
      robber: { x: 750, y: 260, r: 14, angle: Math.PI, speed: 3.5 },
      cash: cashSpots,
      cashCollected: 0,
      catchMeter: 0,
      timeLeft: 60,
      lastTick: performance.now(),
      over: false,
      winner: null,
    };

    heistRoleLabel.textContent = myRole === 'policeman' ? 'Policeman' : 'Robber';
    heistTimerLabel.textContent = 'Time: 60s';
    heistCashLabel.textContent = 'Cash: 0/8';

    if (animId) cancelAnimationFrame(animId);
    loop();
  }

  function isPointInBeam(originX, originY, beamAngle, targetX, targetY) {
    const dx = targetX - originX;
    const dy = targetY - originY;
    const dist = Math.hypot(dx, dy);
    if (dist > 250) return false;
    let diff = Math.atan2(dy, dx) - beamAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) < 0.44;
  }

  function update(now) {
    if (!state || state.over) return;

    if (now - state.lastTick >= 1000) {
      state.lastTick = now;
      state.timeLeft--;
      heistTimerLabel.textContent = `Time: ${state.timeLeft}s`;
      if (state.timeLeft <= 0) {
        finishMatch('robber', 'Time ran out! Robber escaped.');
        return;
      }
    }

    const me = myRole === 'policeman' ? state.cop : state.robber;
    const bot = myRole === 'policeman' ? state.robber : state.cop;

    let mx = 0, my = 0;
    if (keys['w'] || keys['arrowup']) my -= 1;
    if (keys['s'] || keys['arrowdown']) my += 1;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      moveEntity(me, (mx / len) * me.speed, (my / len) * me.speed);
    }
    me.angle = Math.atan2(mouseY - me.y, mouseX - me.x);

    // Bot AI
    if (myRole === 'policeman') {
      // Bot is Robber: seek nearest cash
      const target = state.cash.find((c) => !c.collected) || { x: 420, y: 260 };
      const dx = target.x - bot.x;
      const dy = target.y - bot.y;
      const len = Math.hypot(dx, dy) || 1;
      moveEntity(bot, (dx / len) * (bot.speed * 0.78), (dy / len) * (bot.speed * 0.78));
      bot.angle = Math.atan2(dy, dx);
    } else {
      // Bot is Policeman: patrol toward robber
      const dx = state.robber.x - bot.x;
      const dy = state.robber.y - bot.y;
      const len = Math.hypot(dx, dy) || 1;
      moveEntity(bot, (dx / len) * (bot.speed * 0.75), (dy / len) * (bot.speed * 0.75));
      bot.angle = Math.atan2(dy, dx);
    }

    // Robber collects cash
    for (const c of state.cash) {
      if (!c.collected && Math.hypot(state.robber.x - c.x, state.robber.y - c.y) < state.robber.r + 12) {
        c.collected = true;
        state.cashCollected++;
        heistCashLabel.textContent = `Cash: ${state.cashCollected}/8`;
        if (state.cashCollected >= 8) {
          finishMatch('robber', 'All cash stolen! Robber wins.');
          return;
        }
      }
    }

    // Check if Policeman's flashlight is on Robber
    if (isPointInBeam(state.cop.x, state.cop.y, state.cop.angle, state.robber.x, state.robber.y)) {
      state.catchMeter = Math.min(100, state.catchMeter + 1.4);
      if (state.catchMeter >= 100) {
        finishMatch('policeman', 'Robber caught in the flashlight beam!');
        return;
      }
    } else {
      state.catchMeter = Math.max(0, state.catchMeter - 0.35);
    }
  }

  function finishMatch(winner, msg) {
    state.over = true;
    state.winner = msg;
    const won = winner === myRole;
    if (typeof window.recordMatchResult === 'function') {
      window.recordMatchResult(won);
    }
  }

  function drawTopDownPerson(ent, isCop) {
    ctx.save();
    ctx.translate(ent.x, ent.y);
    ctx.rotate(ent.angle);

    // Shoulders
    ctx.fillStyle = isCop ? '#1d5fa7' : '#1f2937';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flashlight in hand
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(8, 7, 10, 5);

    // Head / Cap
    ctx.fillStyle = isCop ? '#0f294a' : '#111827';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    if (isCop) {
      ctx.fillStyle = '#f4d06f';
      ctx.fillRect(4, -3, 5, 6);
    }
    ctx.restore();
  }

  function draw() {
    if (!state) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Floor tiles
    ctx.fillStyle = '#131d29';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Walls
    ctx.fillStyle = '#2b3a4a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    for (const w of WALLS) {
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // Cash stacks
    for (const c of state.cash) {
      if (c.collected) continue;
      ctx.fillStyle = '#1d7a4c';
      ctx.fillRect(c.x - 11, c.y - 7, 22, 14);
      ctx.strokeStyle = '#7ee2b0';
      ctx.strokeRect(c.x - 11, c.y - 7, 22, 14);
    }

    // Draw characters
    drawTopDownPerson(state.cop, true);
    drawTopDownPerson(state.robber, false);

    // Fog of war: only show what's inside MY flashlight cone + small personal aura
    const me = myRole === 'policeman' ? state.cop : state.robber;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    // Cut out personal aura
    ctx.arc(me.x, me.y, 48, 0, Math.PI * 2, true);
    // Cut out flashlight cone
    ctx.moveTo(me.x, me.y);
    ctx.arc(me.x, me.y, 260, me.angle - 0.44, me.angle + 0.44, false);
    ctx.closePath();
    ctx.fillStyle = 'rgba(4, 7, 12, 0.94)';
    ctx.fill('evenodd');
    ctx.restore();

    // Catch Meter HUD
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(canvas.width / 2 - 110, 14, 220, 14);
    ctx.fillStyle = '#c82333';
    ctx.fillRect(canvas.width / 2 - 110, 14, 220 * (state.catchMeter / 100), 14);
    ctx.strokeStyle = '#f4d06f';
    ctx.strokeRect(canvas.width / 2 - 110, 14, 220, 14);

    if (state.over) {
      ctx.fillStyle = 'rgba(5, 8, 12, 0.84)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f4d06f';
      ctx.font = 'bold 28px Fraunces, serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.winner, canvas.width / 2, canvas.height / 2);
      ctx.textAlign = 'left';
    }
  }

  function loop() {
    update(performance.now());
    draw();
    animId = requestAnimationFrame(loop);
  }

  async function openHeistRoom(mode) {
    const pid = localStorage.getItem('uno_player_id') || 'heist_' + Date.now();
    let room = null;
    if (mode === 'create') {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: pid, playerName: 'Agent', animal: 'wolf' }),
      });
      const data = await res.json();
      room = data.room;
    } else {
      const input = prompt('Enter Midnight Heist Room Code:');
      if (!input) return;
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: input.trim().toUpperCase(), playerId: pid, playerName: 'Robber', animal: 'fox' }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error || 'Room not found'); return; }
      room = data.room;
    }

    hubScreen.classList.add('hidden');
    window.openSharedLobby(room, 'heist', (startedRoom) => {
      myRole = startedRoom.hostId === pid ? 'policeman' : 'robber';
      heistRoomCode.textContent = startedRoom.code;
      heistScreen.classList.remove('hidden');
      initHeistMatch();
    });
  }

  document.getElementById('heist-create-open-btn').addEventListener('click', () => openHeistRoom('create'));
  document.getElementById('heist-join-open-btn').addEventListener('click', () => openHeistRoom('join'));
  document.getElementById('heist-restart-btn').addEventListener('click', initHeistMatch);
  document.getElementById('heist-leave-btn').addEventListener('click', () => {
    if (animId) cancelAnimationFrame(animId);
    heistScreen.classList.add('hidden');
    hubScreen.classList.remove('hidden');
  });
})();
