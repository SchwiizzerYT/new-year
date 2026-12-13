(() => {
  const accountModal = document.getElementById('account-modal');
  const openAccountBtn = document.getElementById('open-account-btn');
  const closeAccountBtn = document.getElementById('close-account-btn');
  const authForm = document.getElementById('account-auth-form');
  const profileView = document.getElementById('account-profile-view');
  const authUsername = document.getElementById('auth-username');
  const authPassword = document.getElementById('auth-password');
  const authError = document.getElementById('auth-error');

  const leaderboardModal = document.getElementById('leaderboard-modal');
  const openLeaderboardBtn = document.getElementById('open-leaderboard-btn');
  const closeLeaderboardBtn = document.getElementById('close-leaderboard-btn');
  const leaderboardList = document.getElementById('leaderboard-list');

  let currentUser = null;
  try {
    const saved = localStorage.getItem('wh_current_user');
    if (saved) currentUser = JSON.parse(saved);
  } catch {}

  function syncAccountUI() {
    if (currentUser) {
      openAccountBtn.textContent = `${currentUser.username} (${currentUser.rating})`;
      authForm.classList.add('hidden');
      profileView.classList.remove('hidden');
      document.getElementById('profile-username').textContent = currentUser.username;
      document.getElementById('profile-rating').textContent = String(currentUser.rating);
      document.getElementById('profile-wins').textContent = String(currentUser.wins);
      document.getElementById('profile-losses').textContent = String(currentUser.losses);
    } else {
      openAccountBtn.textContent = 'Sign In';
      authForm.classList.remove('hidden');
      profileView.classList.add('hidden');
    }
  }

  openAccountBtn.addEventListener('click', () => {
    authError.classList.add('hidden');
    syncAccountUI();
    accountModal.classList.remove('hidden');
  });
  closeAccountBtn.addEventListener('click', () => accountModal.classList.add('hidden'));

  async function submitAuth(endpoint) {
    authError.classList.add('hidden');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authUsername.value.trim(),
          password: authPassword.value,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      currentUser = data.user;
      localStorage.setItem('wh_current_user', JSON.stringify(currentUser));
      syncAccountUI();
    } catch (err) {
      authError.textContent = err.message;
      authError.classList.remove('hidden');
    }
  }

  document.getElementById('auth-login-btn').addEventListener('click', () => submitAuth('/api/auth/login'));
  document.getElementById('auth-register-btn').addEventListener('click', () => submitAuth('/api/auth/register'));
  document.getElementById('auth-logout-btn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('wh_current_user');
    syncAccountUI();
  });

  openLeaderboardBtn.addEventListener('click', async () => {
    leaderboardModal.classList.remove('hidden');
    leaderboardList.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Loading ratings...</p>';
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      const rows = data.leaderboard || [];
      if (rows.length === 0) {
        leaderboardList.innerHTML = '<p style="color:var(--text-muted);text-align:center;">No ranked players yet. Create an account to appear here.</p>';
        return;
      }
      leaderboardList.innerHTML = rows
        .map(
          (u, idx) => `
          <div class="lobby-player-item" style="margin-bottom:8px;">
            <div class="lobby-player-left">
              <span class="player-badge">#${idx + 1}</span>
              <strong>${u.username}</strong>
            </div>
            <div style="font-size:0.86rem;color:var(--accent-gold);font-weight:700;">
              ${u.rating} pts <span style="color:var(--text-muted);font-weight:400;">(${u.wins}W / ${u.losses}L)</span>
            </div>
          </div>`
        )
        .join('');
    } catch {
      leaderboardList.innerHTML = '<p class="form-error">Could not load leaderboard.</p>';
    }
  });

  closeLeaderboardBtn.addEventListener('click', () => leaderboardModal.classList.add('hidden'));

  window.recordMatchResult = async (won) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUser.username, won }),
      });
      if (res.ok) {
        const data = await res.json();
        currentUser = data.user;
        localStorage.setItem('wh_current_user', JSON.stringify(currentUser));
        syncAccountUI();
      }
    } catch {}
  };

  syncAccountUI();
})();
