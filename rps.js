(() => {
  const hubScreen = document.getElementById('hub-screen');
  const rpsScreen = document.getElementById('rps-screen');
  const rpsRoomCode = document.getElementById('rps-room-code');
  const rpsStatus = document.getElementById('rps-status');
  const rpsScoreLine = document.getElementById('rps-score-line');
  const rpsRoundLog = document.getElementById('rps-round-log');

  let roomCode = null;
  let myScore = 0;
  let oppScore = 0;

  async function openRpsRoom(mode) {
    const pid = localStorage.getItem('uno_player_id') || 'rps_' + Date.now();
    let room = null;
    if (mode === 'create') {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: pid, playerName: 'Duelist', animal: 'fox' }),
      });
      const data = await res.json();
      room = data.room;
    } else {
      const input = prompt('Enter Rock Paper Scissors Room Code:');
      if (!input) return;
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: input.trim().toUpperCase(), playerId: pid, playerName: 'Guest', animal: 'owl' }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error || 'Room not found'); return; }
      room = data.room;
    }

    hubScreen.classList.add('hidden');
    window.openSharedLobby(room, 'rps', (startedRoom) => {
      roomCode = startedRoom.code;
      myScore = 0;
      oppScore = 0;
      rpsRoomCode.textContent = roomCode;
      rpsStatus.textContent = 'Choose your move!';
      rpsScoreLine.textContent = 'You: 0 · Opponent: 0';
      rpsRoundLog.textContent = '';
      rpsScreen.classList.remove('hidden');
    });
  }

  document.getElementById('rps-create-open-btn').addEventListener('click', () => openRpsRoom('create'));
  document.getElementById('rps-join-open-btn').addEventListener('click', () => openRpsRoom('join'));
  document.getElementById('rps-leave-btn').addEventListener('click', () => {
    rpsScreen.classList.add('hidden');
    hubScreen.classList.remove('hidden');
  });

  const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  const moves = ['rock', 'paper', 'scissors'];

  document.querySelectorAll('.rps-move-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const myMove = btn.dataset.move;
      const oppMove = moves[Math.floor(Math.random() * moves.length)];

      if (myMove === oppMove) {
        rpsStatus.textContent = `Draw! Both chose ${myMove}.`;
      } else if (beats[myMove] === oppMove) {
        myScore++;
        rpsStatus.textContent = `You win the round! ${myMove} beats ${oppMove}.`;
      } else {
        oppScore++;
        rpsStatus.textContent = `Opponent wins the round! ${oppMove} beats ${myMove}.`;
      }

      rpsScoreLine.textContent = `You: ${myScore} · Opponent: ${oppScore}`;
      rpsRoundLog.textContent = `Last round: You (${myMove}) vs Opponent (${oppMove})`;

      if (myScore >= 3 || oppScore >= 3) {
        const won = myScore >= 3;
        rpsStatus.textContent = won ? 'Match Won! (+25 Rating)' : 'Match Lost! (-15 Rating)';
        if (typeof window.recordMatchResult === 'function') {
          window.recordMatchResult(won);
        }
        myScore = 0;
        oppScore = 0;
      }
    });
  });
})();
