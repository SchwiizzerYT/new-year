(() => {
  const BOT_WORDS = [
    'apple', 'aurora', 'anchor', 'angel', 'acorn', 'baker', 'bell', 'blizzard', 'blanket', 'branch',
    'candle', 'cabin', 'carol', 'cedar', 'cocoa', 'dance', 'december', 'deer', 'diamond', 'dream',
    'eagle', 'echo', 'ember', 'emerald', 'evening', 'falcon', 'feast', 'fireplace', 'flake', 'frost',
    'garden', 'garland', 'gift', 'glacier', 'glow', 'harbor', 'hearth', 'holiday', 'holly', 'horizon',
    'ice', 'icicle', 'igloo', 'island', 'ivory', 'jacket', 'january', 'jingle', 'joy', 'journey',
    'kettle', 'key', 'king', 'knight', 'knot', 'lantern', 'laughter', 'leaf', 'light', 'lodge',
    'magic', 'maple', 'midnight', 'mitten', 'moon', 'needle', 'night', 'north', 'nutmeg', 'oak',
    'ocean', 'olive', 'oracle', 'ornament', 'owl', 'palace', 'paper', 'party', 'pine', 'polar',
    'queen', 'quest', 'quiet', 'quilt', 'quiver', 'rabbit', 'rain', 'reindeer', 'ribbon', 'river',
    'scarf', 'season', 'silver', 'sled', 'snow', 'snowflake', 'star', 'starlight', 'storm', 'sugar',
    'table', 'tinsel', 'torch', 'tree', 'twilight', 'umbrella', 'unicorn', 'union', 'valley', 'velvet',
    'village', 'violet', 'voyage', 'walnut', 'warmth', 'winter', 'wish', 'wolf', 'wonder', 'wreath',
    'xylophone', 'yacht', 'year', 'yellow', 'yule', 'zeal', 'zenith', 'zephyr', 'zero', 'zodiac'
  ];

  const hubScreen = document.getElementById('hub-screen');
  const wcScreen = document.getElementById('wordchain-screen');
  const wcRoomCode = document.getElementById('wc-room-code');
  const wcStatus = document.getElementById('wc-status');
  const wcScoreLine = document.getElementById('wc-score-line');
  const wcWordInput = document.getElementById('wc-word-input');
  const wcSubmitBtn = document.getElementById('wc-submit-btn');
  const wcError = document.getElementById('wc-error');
  const wcHistory = document.getElementById('wc-history');

  let currentRoom = null;
  let pollTimer = null;
  let turnTimer = null;
  let timeLeft = 15;
  let myLives = 3;
  let gameOver = false;
  let myPlayerId = localStorage.getItem('uno_player_id') || 'wc_' + Date.now();

  async function isRealEnglishWord(word) {
    if (BOT_WORDS.includes(word)) return true;
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      return res.ok;
    } catch {
      return true; // fallback if offline
    }
  }

  function renderState() {
    if (!currentRoom || !currentRoom.game) return;
    const g = currentRoom.game;
    const players = currentRoom.players;
    const currentTurnPlayer = players[g.turnIndex];
    const isMyTurn = currentTurnPlayer && currentTurnPlayer.id === myPlayerId;

    wcRoomCode.textContent = currentRoom.code;
    wcScoreLine.textContent = `Chain Length: ${g.words.length} · Lives: ${myLives}/3 · Time: ${timeLeft}s`;
    wcHistory.innerHTML = g.words
      .map(
        (w, i) =>
          `<span class="player-badge" style="font-size:0.85rem;padding:6px 12px;background:${
            i % 2 === 0 ? 'rgba(29,122,76,0.28)' : 'rgba(244,208,111,0.18)'
          };color:#f5f1e8;">${w}</span>`
      )
      .join('');

    wcWordInput.disabled = !isMyTurn;
    wcSubmitBtn.disabled = !isMyTurn;

    if (isMyTurn) {
      wcStatus.textContent = g.requiredLetter
        ? `Your turn! Start with "${g.requiredLetter.toUpperCase()}".`
        : 'Your turn! Enter any starting English word.';
    } else {
      wcStatus.textContent = `Waiting for ${currentTurnPlayer ? currentTurnPlayer.name : 'opponent'}...`;
    }
  }

  async function saveRoom() {
    if (!currentRoom) return;
    const res = await fetch(`/api/rooms/${currentRoom.code}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: currentRoom }),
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
        if (currentRoom.game) {
          renderState();
        }
      } catch {}
    }, 900);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (turnTimer) {
      clearInterval(turnTimer);
      turnTimer = null;
    }
  }

  function resetTurnTimer() {
    timeLeft = 15;
    if (turnTimer) clearInterval(turnTimer);
    turnTimer = setInterval(async () => {
      if (gameOver || !currentRoom || !currentRoom.game) return;
      const g = currentRoom.game;
      const currentTurnPlayer = currentRoom.players[g.turnIndex];
      if (!currentTurnPlayer || currentTurnPlayer.id !== myPlayerId) return;

      timeLeft--;
      wcScoreLine.textContent = `Chain Length: ${g.words.length} · Lives: ${myLives}/3 · Time: ${timeLeft}s`;
      if (timeLeft <= 0) {
        await loseLife('Time ran out!');
      }
    }, 1000);
  }

  async function loseLife(reason) {
    myLives--;
    wcError.textContent = `${reason} (-1 Life, ${myLives}/3 left)`;
    wcError.classList.remove('hidden');
    if (myLives <= 0) {
      gameOver = true;
      wcWordInput.disabled = true;
      wcSubmitBtn.disabled = true;
      wcStatus.textContent = 'Out of lives! You lost the match.';
      if (typeof window.recordMatchResult === 'function') window.recordMatchResult(false);
      return;
    }
    timeLeft = 15;
    if (currentRoom && currentRoom.players.length > 1) {
      currentRoom.game.turnIndex = (currentRoom.game.turnIndex + 1) % currentRoom.players.length;
      await saveRoom();
    }
    renderState();
  }

  async function submitWord() {
    if (!currentRoom || !currentRoom.game) return;
    const g = currentRoom.game;
    const players = currentRoom.players;
    const currentTurnPlayer = players[g.turnIndex];
    if (!currentTurnPlayer || currentTurnPlayer.id !== myPlayerId) return;

    wcError.classList.add('hidden');
    const raw = wcWordInput.value.trim().toLowerCase().replace(/[^a-z]/g, '');
    if (raw.length < 2) {
      wcError.textContent = 'Enter a valid English word (at least 2 letters).';
      wcError.classList.remove('hidden');
      return;
    }
    if (g.requiredLetter && raw[0] !== g.requiredLetter) {
      wcError.textContent = `Word must start with "${g.requiredLetter.toUpperCase()}".`;
      wcError.classList.remove('hidden');
      return;
    }
    if (g.words.includes(raw)) {
      wcError.textContent = `"${raw}" was already used!`;
      wcError.classList.remove('hidden');
      return;
    }

    wcSubmitBtn.disabled = true;
    const valid = await isRealEnglishWord(raw);
    if (!valid) {
      await loseLife(`"${raw}" is not a real English word!`);
      return;
    }

    g.words.push(raw);
    g.requiredLetter = raw[raw.length - 1];
    wcWordInput.value = '';
    timeLeft = 15;

    if (players.length === 1) {
      // Solo fallback vs Bot
      const botChoice = BOT_WORDS.find((w) => w[0] === g.requiredLetter && !g.words.includes(w));
      if (!botChoice) {
        wcStatus.textContent = `You win! Bot ran out of "${g.requiredLetter.toUpperCase()}" words. (+25 Rating)`;
        if (typeof window.recordMatchResult === 'function') window.recordMatchResult(true);
        await saveRoom();
        renderState();
        return;
      }
      g.words.push(botChoice);
      g.requiredLetter = botChoice[botChoice.length - 1];
    } else {
      g.turnIndex = (g.turnIndex + 1) % players.length;
    }

    await saveRoom();
    renderState();
  }

  wcSubmitBtn.addEventListener('click', submitWord);
  wcWordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitWord();
  });

  async function openWordChainRoom(mode) {
    let room = null;
    if (mode === 'create') {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: myPlayerId, playerName: 'Wordsmith', animal: 'owl' }),
      });
      const data = await res.json();
      room = data.room;
    } else {
      const input = prompt('Enter Word Chain Room Code:');
      if (!input) return;
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: input.trim().toUpperCase(), playerId: myPlayerId, playerName: 'Guest', animal: 'fox' }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Room not found');
        return;
      }
      room = data.room;
    }

    hubScreen.classList.add('hidden');
    window.openSharedLobby(room, 'wordchain', async (startedRoom) => {
      currentRoom = startedRoom;
      currentRoom.gameType = 'wordchain';
      currentRoom.status = 'playing';
      currentRoom.game = {
        words: [],
        requiredLetter: null,
        turnIndex: 0,
      };
      await saveRoom();
      wcWordInput.value = '';
      wcError.classList.add('hidden');
      myLives = 3;
      gameOver = false;
      wcScreen.classList.remove('hidden');
      renderState();
      startPolling();
      resetTurnTimer();
    });
  }

  window.onWordChainStarted = (startedRoom) => {
    currentRoom = startedRoom;
    wcWordInput.value = '';
    wcError.classList.add('hidden');
    myLives = 3;
    gameOver = false;
    wcScreen.classList.remove('hidden');
    renderState();
    startPolling();
    resetTurnTimer();
  };

  document.getElementById('wc-create-open-btn').addEventListener('click', () => openWordChainRoom('create'));
  document.getElementById('wc-join-open-btn').addEventListener('click', () => openWordChainRoom('join'));
  document.getElementById('wc-leave-btn').addEventListener('click', () => {
    stopPolling();
    wcScreen.classList.add('hidden');
    hubScreen.classList.remove('hidden');
  });
})();
