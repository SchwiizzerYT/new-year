(() => {
  const ANIMALS = [
    {
      id: 'fox',
      name: 'Arctic Fox',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="#e87a3d"/><polygon points="14,26 18,8 28,20" fill="#e87a3d"/><polygon points="50,26 46,8 36,20" fill="#e87a3d"/><path d="M14,38 Q32,54 50,38 Q32,46 14,38 Z" fill="#f7efe5"/><circle cx="24" cy="31" r="3" fill="#181818"/><circle cx="40" cy="31" r="3" fill="#181818"/><circle cx="32" cy="39" r="3.5" fill="#181818"/></svg>`
    },
    {
      id: 'owl',
      name: 'Snowy Owl',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="#ece8e1"/><circle cx="24" cy="30" r="7" fill="#fff" stroke="#b8b0a4" stroke-width="2"/><circle cx="40" cy="30" r="7" fill="#fff" stroke="#b8b0a4" stroke-width="2"/><circle cx="24" cy="30" r="3" fill="#181818"/><circle cx="40" cy="30" r="3" fill="#181818"/><polygon points="29,36 35,36 32,43" fill="#d98a2b"/></svg>`
    },
    {
      id: 'bear',
      name: 'Polar Bear',
      svg: `<svg viewBox="0 0 64 64"><circle cx="16" cy="18" r="7" fill="#f2efe9"/><circle cx="48" cy="18" r="7" fill="#f2efe9"/><circle cx="32" cy="35" r="21" fill="#f2efe9"/><ellipse cx="32" cy="40" rx="9" ry="7" fill="#dcd6cc"/><circle cx="24" cy="31" r="2.8" fill="#181818"/><circle cx="40" cy="31" r="2.8" fill="#181818"/><circle cx="32" cy="37" r="3.5" fill="#181818"/></svg>`
    },
    {
      id: 'penguin',
      name: 'Penguin',
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="#23303d"/><path d="M18,36 Q32,54 46,36 Q42,24 32,26 Q22,24 18,36 Z" fill="#f5f3ef"/><circle cx="25" cy="30" r="2.8" fill="#181818"/><circle cx="39" cy="30" r="2.8" fill="#181818"/><polygon points="28,35 36,35 32,42" fill="#e08b2c"/></svg>`
    },
    {
      id: 'reindeer',
      name: 'Reindeer',
      svg: `<svg viewBox="0 0 64 64"><path d="M18,20 L12,8 M15,14 L20,10 M46,20 L52,8 M49,14 L44,10" stroke="#c7a97b" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="36" r="20" fill="#9a6842"/><circle cx="24" cy="32" r="2.8" fill="#181818"/><circle cx="40" cy="32" r="2.8" fill="#181818"/><circle cx="32" cy="40" r="4.5" fill="#c82333"/></svg>`
    },
    {
      id: 'hare',
      name: 'Snow Hare',
      svg: `<svg viewBox="0 0 64 64"><ellipse cx="23" cy="17" rx="5" ry="13" fill="#f0ece4"/><ellipse cx="41" cy="17" rx="5" ry="13" fill="#f0ece4"/><circle cx="32" cy="38" r="19" fill="#f0ece4"/><circle cx="25" cy="35" r="2.8" fill="#181818"/><circle cx="39" cy="35" r="2.8" fill="#181818"/><polygon points="30,40 34,40 32,43" fill="#d97a8b"/></svg>`
    },
    {
      id: 'wolf',
      name: 'Timber Wolf',
      svg: `<svg viewBox="0 0 64 64"><polygon points="14,28 18,10 29,22" fill="#6b7785"/><polygon points="50,28 46,10 35,22" fill="#6b7785"/><circle cx="32" cy="36" r="20" fill="#6b7785"/><path d="M18,40 Q32,54 46,40 Q32,45 18,40 Z" fill="#cfd6de"/><circle cx="24" cy="33" r="2.8" fill="#f4d06f"/><circle cx="40" cy="33" r="2.8" fill="#f4d06f"/><circle cx="32" cy="41" r="3.5" fill="#181818"/></svg>`
    },
    {
      id: 'lynx',
      name: 'Winter Lynx',
      svg: `<svg viewBox="0 0 64 64"><polygon points="14,27 17,9 28,22" fill="#b58d63"/><polygon points="50,27 47,9 36,22" fill="#b58d63"/><circle cx="32" cy="36" r="20" fill="#c9a277"/><circle cx="24" cy="33" r="2.8" fill="#181818"/><circle cx="40" cy="33" r="2.8" fill="#181818"/><polygon points="29,39 35,39 32,43" fill="#8f4b4b"/></svg>`
    }
  ];

  const COLORS = ['red', 'blue', 'green', 'yellow'];

  function getAnimalSvg(id) {
    return (ANIMALS.find((a) => a.id === id) || ANIMALS[0]).svg;
  }

  let playerId = localStorage.getItem('uno_player_id');
  if (!playerId) {
    playerId = 'p_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('uno_player_id', playerId);
  }

  let currentRoom = null;
  let pollTimer = null;
  let entryMode = 'create'; // 'create' | 'join'
  let pendingWildCardIndex = null;
  let sharedLobbyCallback = null;
  let sharedGameType = 'uno';

  // DOM Elements
  const hubScreen = document.getElementById('hub-screen');
  const unoEntryModal = document.getElementById('uno-entry-modal');
  const unoModalTitle = document.getElementById('uno-modal-title');
  const unoPlayerNameInput = document.getElementById('uno-player-name');
  const unoJoinCodeRow = document.getElementById('uno-join-code-row');
  const unoRoomCodeInput = document.getElementById('uno-room-code-input');
  const unoEntryError = document.getElementById('uno-entry-error');
  const unoConfirmEntryBtn = document.getElementById('uno-confirm-entry-btn');

  const unoLobbyScreen = document.getElementById('uno-lobby-screen');
  const lobbyRoomCode = document.getElementById('lobby-room-code');
  const animalPickerGrid = document.getElementById('animal-picker-grid');
  const lobbyPlayerCount = document.getElementById('lobby-player-count');
  const lobbyPlayersList = document.getElementById('lobby-players-list');
  const lobbyAddBotBtn = document.getElementById('lobby-add-bot-btn');
  const lobbyHostControls = document.getElementById('lobby-host-controls');
  const lobbyGuestWait = document.getElementById('lobby-guest-wait');
  const lobbyStartGameBtn = document.getElementById('lobby-start-game-btn');

  const unoGameScreen = document.getElementById('uno-game-screen');
  const gameRoomCode = document.getElementById('game-room-code');
  const gameDirectionLabel = document.getElementById('game-direction-label');
  const unoOpponentsRow = document.getElementById('uno-opponents-row');
  const unoDrawPile = document.getElementById('uno-draw-pile');
  const unoDeckCount = document.getElementById('uno-deck-count');
  const unoDiscardPile = document.getElementById('uno-discard-pile');
  const unoActiveColorDot = document.getElementById('uno-active-color-dot');
  const unoTurnBanner = document.getElementById('uno-turn-banner');
  const unoPlayerHand = document.getElementById('uno-player-hand');
  const unoShoutBtn = document.getElementById('uno-shout-btn');
  const wildColorModal = document.getElementById('wild-color-modal');
  const unoWinnerModal = document.getElementById('uno-winner-modal');

  // Open Create / Join Modal
  document.getElementById('uno-create-open-btn').addEventListener('click', () => {
    entryMode = 'create';
    unoModalTitle.textContent = 'Create UNO Room';
    unoJoinCodeRow.classList.add('hidden');
    unoEntryError.classList.add('hidden');
    unoEntryModal.classList.remove('hidden');
  });

  document.getElementById('uno-join-open-btn').addEventListener('click', () => {
    entryMode = 'join';
    unoModalTitle.textContent = 'Join UNO Room';
    unoJoinCodeRow.classList.remove('hidden');
    unoEntryError.classList.add('hidden');
    unoEntryModal.classList.remove('hidden');
  });

  document.getElementById('close-uno-entry-btn').addEventListener('click', () => {
    unoEntryModal.classList.add('hidden');
  });

  unoConfirmEntryBtn.addEventListener('click', async () => {
    const name = unoPlayerNameInput.value.trim() || 'Player';
    unoEntryError.classList.add('hidden');

    try {
      if (entryMode === 'create') {
        const res = await fetch('/api/rooms/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId, playerName: name, animal: 'fox' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create room');
        currentRoom = data.room;
      } else {
        const code = unoRoomCodeInput.value.trim().toUpperCase();
        if (code.length < 4) throw new Error('Please enter a valid room code.');
        const res = await fetch('/api/rooms/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, playerId, playerName: name, animal: 'owl' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to join room');
        currentRoom = data.room;
      }

      unoEntryModal.classList.add('hidden');
      hubScreen.classList.add('hidden');
      enterLobby();
    } catch (err) {
      unoEntryError.textContent = err.message;
      unoEntryError.classList.remove('hidden');
    }
  });

  async function saveRoom(room) {
    const res = await fetch(`/api/rooms/${room.code}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room }),
    });
    if (res.ok) {
      const data = await res.json();
      currentRoom = data.room;
    }
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(async () => {
      if (!currentRoom) return;
      try {
        const res = await fetch(`/api/rooms/${currentRoom.code}`);
        if (!res.ok) return;
        const data = await res.json();
        currentRoom = data.room;
        if (currentRoom.status === 'lobby') {
          renderLobby();
        } else if (currentRoom.status === 'playing' || currentRoom.status === 'finished') {
          const gType = currentRoom.gameType || sharedGameType || 'uno';
          if (gType === 'wordchain') {
            stopPolling();
            unoLobbyScreen.classList.add('hidden');
            if (typeof window.onWordChainStarted === 'function') window.onWordChainStarted(currentRoom);
            return;
          }
          if (gType === 'uno') {
            if (unoGameScreen.classList.contains('hidden')) {
              unoLobbyScreen.classList.add('hidden');
              unoGameScreen.classList.remove('hidden');
            }
            renderGame();
          }
        }
      } catch {
        // ignore transient network errors
      }
    }, 1000);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function enterLobby() {
    unoGameScreen.classList.add('hidden');
    unoWinnerModal.classList.add('hidden');
    unoLobbyScreen.classList.remove('hidden');
    renderAnimalGrid();
    renderLobby();
    startPolling();
  }

  function renderAnimalGrid() {
    animalPickerGrid.innerHTML = '';
    const me = currentRoom.players.find((p) => p.id === playerId);
    const myAnimal = me ? me.animal : 'fox';

    for (const animal of ANIMALS) {
      const btn = document.createElement('button');
      btn.className = 'animal-tile' + (animal.id === myAnimal ? ' selected' : '');
      btn.innerHTML = `${animal.svg}<span>${animal.name}</span>`;
      btn.addEventListener('click', async () => {
        const self = currentRoom.players.find((p) => p.id === playerId);
        if (self) {
          self.animal = animal.id;
          renderAnimalGrid();
          renderLobby();
          await saveRoom(currentRoom);
        }
      });
      animalPickerGrid.appendChild(btn);
    }
  }

  function renderLobby() {
    lobbyRoomCode.textContent = currentRoom.code;
    lobbyPlayerCount.textContent = String(currentRoom.players.length);
    const isHost = currentRoom.hostId === playerId;

    lobbyAddBotBtn.classList.toggle('hidden', !isHost || currentRoom.players.length >= 8);
    lobbyHostControls.classList.toggle('hidden', !isHost);
    lobbyGuestWait.classList.toggle('hidden', isHost);

    lobbyPlayersList.innerHTML = '';
    for (const p of currentRoom.players) {
      const li = document.createElement('li');
      li.className = 'lobby-player-item';
      const roleLabel = p.id === currentRoom.hostId ? 'Host' : p.isBot ? 'Bot' : 'Player';
      li.innerHTML = `
        <div class="lobby-player-left">
          <div class="lobby-player-avatar">${getAnimalSvg(p.animal)}</div>
          <span>${p.name}</span>
        </div>
        <span class="player-badge">${roleLabel}</span>
      `;
      lobbyPlayersList.appendChild(li);
    }
  }

  lobbyAddBotBtn.addEventListener('click', async () => {
    if (!currentRoom || currentRoom.players.length >= 8) return;
    const usedAnimals = new Set(currentRoom.players.map((p) => p.animal));
    const available = ANIMALS.find((a) => !usedAnimals.has(a.id)) || ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    currentRoom.players.push({
      id: 'bot_' + Math.random().toString(36).slice(2, 8),
      name: `${available.name} Bot`,
      animal: available.id,
      isBot: true,
      hand: [],
      saidUno: false,
    });
    renderLobby();
    await saveRoom(currentRoom);
  });

  document.getElementById('lobby-copy-code-btn').addEventListener('click', () => {
    if (currentRoom) {
      navigator.clipboard?.writeText(currentRoom.code);
    }
  });

  function leaveUno() {
    stopPolling();
    currentRoom = null;
    unoLobbyScreen.classList.add('hidden');
    unoGameScreen.classList.add('hidden');
    unoWinnerModal.classList.add('hidden');
    hubScreen.classList.remove('hidden');
  }

  document.getElementById('lobby-leave-btn').addEventListener('click', leaveUno);
  document.getElementById('game-leave-btn').addEventListener('click', leaveUno);

  // UNO Deck & Rules
  function buildDeck() {
    const deck = [];
    for (const color of COLORS) {
      deck.push({ color, value: '0' });
      for (let i = 1; i <= 9; i++) {
        deck.push({ color, value: String(i) });
        deck.push({ color, value: String(i) });
      }
      for (const action of ['Skip', 'Rev', '+2']) {
        deck.push({ color, value: action });
        deck.push({ color, value: action });
      }
    }
    for (let i = 0; i < 4; i++) {
      deck.push({ color: 'wild', value: 'Wild' });
      deck.push({ color: 'wild', value: '+4' });
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  lobbyStartGameBtn.addEventListener('click', async () => {
    if (!currentRoom || currentRoom.hostId !== playerId) return;
    if (sharedLobbyCallback && sharedGameType !== 'uno') {
      stopPolling();
      unoLobbyScreen.classList.add('hidden');
      const cb = sharedLobbyCallback;
      sharedLobbyCallback = null;
      cb(currentRoom);
      return;
    }
    // Auto-add a bot if solo so the host can play immediately
    if (currentRoom.players.length < 2) {
      const botAnimal = ANIMALS.find((a) => a.id !== currentRoom.players[0].animal) || ANIMALS[1];
      currentRoom.players.push({
        id: 'bot_' + Math.random().toString(36).slice(2, 8),
        name: `${botAnimal.name} Bot`,
        animal: botAnimal.id,
        isBot: true,
        hand: [],
        saidUno: false,
      });
    }

    const deck = buildDeck();
    for (const p of currentRoom.players) {
      p.hand = deck.splice(0, 7);
      p.saidUno = false;
    }

    let firstCard = deck.pop();
    while (firstCard.color === 'wild') {
      deck.unshift(firstCard);
      firstCard = deck.pop();
    }

    currentRoom.status = 'playing';
    currentRoom.game = {
      deck,
      discard: [firstCard],
      activeColor: firstCard.color,
      turnIndex: 0,
      direction: 1,
      winnerId: null,
      lastAction: 'Match started! Play a matching card.',
    };

    unoLobbyScreen.classList.add('hidden');
    unoGameScreen.classList.remove('hidden');
    await saveRoom(currentRoom);
    renderGame();
  });

  function isPlayable(card, topCard, activeColor) {
    if (card.color === 'wild') return true;
    return card.color === activeColor || card.value === topCard.value;
  }

  function nextIndex(idx, dir, len) {
    return (idx + dir + len) % len;
  }

  function drawCards(game, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (game.deck.length === 0 && game.discard.length > 1) {
        const top = game.discard.pop();
        game.deck = game.discard.sort(() => Math.random() - 0.5);
        game.discard = [top];
      }
      if (game.deck.length > 0) drawn.push(game.deck.pop());
    }
    return drawn;
  }

  async function applyCardPlay(playerIdx, cardIdx, chosenColor) {
    const g = currentRoom.game;
    const players = currentRoom.players;
    const player = players[playerIdx];
    const [card] = player.hand.splice(cardIdx, 1);

    g.discard.push(card);
    g.activeColor = card.color === 'wild' ? chosenColor : card.color;

    if (player.hand.length === 0) {
      currentRoom.status = 'finished';
      g.winnerId = player.id;
      g.lastAction = `${player.name} won the match!`;
      await saveRoom(currentRoom);
      renderGame();
      return;
    }

    let step = 1;
    if (card.value === 'Rev') {
      if (players.length === 2) {
        step = 2;
      } else {
        g.direction *= -1;
      }
      g.lastAction = `${player.name} reversed direction!`;
    } else if (card.value === 'Skip') {
      step = 2;
      g.lastAction = `${player.name} skipped the next player!`;
    } else if (card.value === '+2') {
      const targetIdx = nextIndex(playerIdx, g.direction, players.length);
      players[targetIdx].hand.push(...drawCards(g, 2));
      step = 2;
      g.lastAction = `${player.name} played +2!`;
    } else if (card.value === '+4') {
      const targetIdx = nextIndex(playerIdx, g.direction, players.length);
      players[targetIdx].hand.push(...drawCards(g, 4));
      step = 2;
      g.lastAction = `${player.name} played Wild +4 (${g.activeColor})!`;
    } else {
      g.lastAction = `${player.name} played ${card.color === 'wild' ? g.activeColor : card.color} ${card.value}.`;
    }

    g.turnIndex = nextIndex(playerIdx, g.direction * step, players.length);
    await saveRoom(currentRoom);
    renderGame();
  }

  function renderCardEl(card) {
    const cls = card.color === 'wild' ? 'card-wild' : `card-${card.color}`;
    return { cls, label: card.value };
  }

  function renderGame() {
    if (!currentRoom || !currentRoom.game) return;
    const g = currentRoom.game;
    const players = currentRoom.players;
    const topCard = g.discard[g.discard.length - 1];
    const currentTurnPlayer = players[g.turnIndex];
    const isMyTurn = currentTurnPlayer.id === playerId && currentRoom.status === 'playing';

    gameRoomCode.textContent = currentRoom.code;
    gameDirectionLabel.textContent = `Direction: ${g.direction === 1 ? 'Clockwise' : 'Counter-Clockwise'}`;
    unoDeckCount.textContent = String(g.deck.length);

    const colorMap = { red: '#c82333', blue: '#1d5fa7', green: '#1d7a4c', yellow: '#d49b27' };
    unoActiveColorDot.style.background = colorMap[g.activeColor] || '#fff';

    const topInfo = renderCardEl(topCard);
    unoDiscardPile.className = `uno-card ${topInfo.cls}`;
    unoDiscardPile.textContent = topInfo.label;

    // Opponents
    unoOpponentsRow.innerHTML = '';
    players.forEach((p, idx) => {
      if (p.id === playerId) return;
      const div = document.createElement('div');
      div.className = 'opponent-pill' + (idx === g.turnIndex ? ' active-turn' : '');
      div.innerHTML = `
        ${getAnimalSvg(p.animal)}
        <div class="opponent-meta">
          <span class="opponent-name">${p.name}</span>
          <span class="opponent-cards">${p.hand.length} cards</span>
        </div>
      `;
      unoOpponentsRow.appendChild(div);
    });

    unoTurnBanner.textContent = isMyTurn
      ? 'Your turn! Play a matching card or draw from the pile.'
      : `${currentTurnPlayer.name}'s turn — ${g.lastAction}`;

    // My Hand
    const me = players.find((p) => p.id === playerId);
    unoShoutBtn.disabled = !(me && me.hand.length <= 2 && currentRoom.status === 'playing');
    unoPlayerHand.innerHTML = '';
    if (me) {
      me.hand.forEach((card, idx) => {
        const canPlay = isMyTurn && isPlayable(card, topCard, g.activeColor);
        const info = renderCardEl(card);
        const btn = document.createElement('button');
        btn.className = `uno-card ${info.cls} ${canPlay ? 'playable' : 'disabled-card'}`;
        btn.textContent = info.label;
        if (canPlay) {
          btn.addEventListener('click', () => {
            if (card.color === 'wild') {
              pendingWildCardIndex = idx;
              wildColorModal.classList.remove('hidden');
            } else {
              applyCardPlay(g.turnIndex, idx, card.color);
            }
          });
        }
        unoPlayerHand.appendChild(btn);
      });
    }

    // Winner
    if (currentRoom.status === 'finished' && g.winnerId) {
      const winner = players.find((p) => p.id === g.winnerId);
      if (winner) {
        document.getElementById('uno-winner-avatar').innerHTML = getAnimalSvg(winner.animal);
        document.getElementById('uno-winner-title').textContent = `${winner.name} Wins!`;
        document.getElementById('uno-winner-sub').textContent = 'Congratulations on winning the Winter Table UNO match.';
        unoWinnerModal.classList.remove('hidden');
      }
    }

    // Trigger Bot turn if host and current turn is a bot
    if (currentRoom.status === 'playing' && currentTurnPlayer.isBot && currentRoom.hostId === playerId) {
      setTimeout(() => runBotTurn(), 900);
    }
  }

  async function runBotTurn() {
    if (!currentRoom || currentRoom.status !== 'playing') return;
    const g = currentRoom.game;
    const botIdx = g.turnIndex;
    const bot = currentRoom.players[botIdx];
    if (!bot || !bot.isBot) return;

    const topCard = g.discard[g.discard.length - 1];
    const playableIdx = bot.hand.findIndex((c) => isPlayable(c, topCard, g.activeColor));
    if (playableIdx !== -1) {
      const card = bot.hand[playableIdx];
      const chosenColor = card.color === 'wild' ? COLORS[Math.floor(Math.random() * COLORS.length)] : card.color;
      await applyCardPlay(botIdx, playableIdx, chosenColor);
    } else {
      bot.hand.push(...drawCards(g, 1));
      g.lastAction = `${bot.name} drew a card.`;
      g.turnIndex = nextIndex(botIdx, g.direction, currentRoom.players.length);
      await saveRoom(currentRoom);
      renderGame();
    }
  }

  unoDrawPile.addEventListener('click', async () => {
    if (!currentRoom || currentRoom.status !== 'playing') return;
    const g = currentRoom.game;
    const currentTurnPlayer = currentRoom.players[g.turnIndex];
    if (currentTurnPlayer.id !== playerId) return;

    currentTurnPlayer.hand.push(...drawCards(g, 1));
    g.lastAction = `${currentTurnPlayer.name} drew a card.`;
    g.turnIndex = nextIndex(g.turnIndex, g.direction, currentRoom.players.length);
    await saveRoom(currentRoom);
    renderGame();
  });

  document.querySelectorAll('.wild-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const color = btn.dataset.color;
      wildColorModal.classList.add('hidden');
      if (pendingWildCardIndex !== null && currentRoom) {
        const idx = pendingWildCardIndex;
        pendingWildCardIndex = null;
        await applyCardPlay(currentRoom.game.turnIndex, idx, color);
      }
    });
  });

  unoShoutBtn.addEventListener('click', () => {
    unoTurnBanner.textContent = 'UNO! One card remaining!';
  });

  document.getElementById('uno-back-lobby-btn').addEventListener('click', async () => {
    if (!currentRoom) return;
    currentRoom.status = 'lobby';
    currentRoom.game = null;
    await saveRoom(currentRoom);
    enterLobby();
  });

  window.openSharedLobby = (room, gameType, onStart) => {
    currentRoom = room;
    sharedGameType = gameType || 'uno';
    currentRoom.gameType = sharedGameType;
    sharedLobbyCallback = onStart || null;
    lobbyStartGameBtn.textContent = sharedGameType === 'uno' ? 'Start UNO Match' : 'Start Match';
    enterLobby();
  };
})();
