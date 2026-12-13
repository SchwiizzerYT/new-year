const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = __dirname;
const ROOMS_FILE = path.join(ROOT, 'rooms.json');
const USERS_FILE = path.join(ROOT, 'users.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function readRooms() {
  try {
    if (!fs.existsSync(ROOMS_FILE)) {
      fs.writeFileSync(ROOMS_FILE, JSON.stringify({}, null, 2), 'utf8');
      return {};
    }
    const raw = fs.readFileSync(ROOMS_FILE, 'utf8');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeRooms(rooms) {
  fs.writeFileSync(ROOMS_FILE, JSON.stringify(rooms, null, 2), 'utf8');
}

function readUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify({}, null, 2), 'utf8');
      return {};
    }
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

function generateRoomCode(existing) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (existing[code]);
  return code;
}

const server = http.createServer(async (req, res) => {
  const urlPath = req.url.split('?')[0];

  // API: Register
  if (urlPath === '/api/auth/register' && req.method === 'POST') {
    try {
      const { username, password } = await parseBody(req);
      const clean = String(username || '').trim();
      if (clean.length < 2 || !password) {
        return sendJson(res, 400, { error: 'Username (min 2 chars) and password are required.' });
      }
      const key = clean.toLowerCase();
      const users = readUsers();
      if (users[key]) {
        return sendJson(res, 400, { error: 'Username already exists.' });
      }
      users[key] = {
        username: clean,
        password: String(password),
        rating: 1000,
        wins: 0,
        losses: 0,
      };
      writeUsers(users);
      return sendJson(res, 200, {
        user: { username: clean, rating: 1000, wins: 0, losses: 0 },
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Login
  if (urlPath === '/api/auth/login' && req.method === 'POST') {
    try {
      const { username, password } = await parseBody(req);
      const key = String(username || '').trim().toLowerCase();
      const users = readUsers();
      const user = users[key];
      if (!user || user.password !== String(password)) {
        return sendJson(res, 401, { error: 'Invalid username or password.' });
      }
      return sendJson(res, 200, {
        user: { username: user.username, rating: user.rating, wins: user.wins, losses: user.losses },
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Leaderboard
  if (urlPath === '/api/leaderboard' && req.method === 'GET') {
    const users = readUsers();
    const list = Object.values(users)
      .map((u) => ({ username: u.username, rating: u.rating, wins: u.wins, losses: u.losses }))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 20);
    return sendJson(res, 200, { leaderboard: list });
  }

  // API: Update Rating
  if (urlPath === '/api/rating' && req.method === 'POST') {
    try {
      const { username, won, delta } = await parseBody(req);
      const key = String(username || '').trim().toLowerCase();
      const users = readUsers();
      const user = users[key];
      if (!user) return sendJson(res, 404, { error: 'User not found' });
      const change = typeof delta === 'number' ? delta : (won ? 25 : -15);
      user.rating = Math.max(100, user.rating + change);
      if (won) user.wins += 1;
      else user.losses += 1;
      writeUsers(users);
      return sendJson(res, 200, {
        user: { username: user.username, rating: user.rating, wins: user.wins, losses: user.losses },
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Create Room
  if (urlPath === '/api/rooms/create' && req.method === 'POST') {
    try {
      const { playerId, playerName, animal } = await parseBody(req);
      const rooms = readRooms();
      const code = generateRoomCode(rooms);
      rooms[code] = {
        code,
        hostId: playerId,
        status: 'lobby', // 'lobby' | 'playing' | 'finished'
        createdAt: Date.now(),
        players: [
          {
            id: playerId,
            name: playerName || 'Host',
            animal: animal || 'fox',
            isBot: false,
            hand: [],
            saidUno: false,
          },
        ],
        game: null,
      };
      writeRooms(rooms);
      return sendJson(res, 200, { room: rooms[code] });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Join Room
  if (urlPath === '/api/rooms/join' && req.method === 'POST') {
    try {
      const { code, playerId, playerName, animal } = await parseBody(req);
      const upperCode = String(code || '').trim().toUpperCase();
      const rooms = readRooms();
      const room = rooms[upperCode];
      if (!room) {
        return sendJson(res, 404, { error: 'Room not found. Check the code and try again.' });
      }
      if (room.status !== 'lobby') {
        const existing = room.players.find((p) => p.id === playerId);
        if (!existing) {
          return sendJson(res, 400, { error: 'This game has already started.' });
        }
      }
      const existing = room.players.find((p) => p.id === playerId);
      if (existing) {
        if (playerName) existing.name = playerName;
        if (animal) existing.animal = animal;
      } else {
        if (room.players.length >= 8) {
          return sendJson(res, 400, { error: 'Room is full (max 8 players).' });
        }
        room.players.push({
          id: playerId,
          name: playerName || `Player ${room.players.length + 1}`,
          animal: animal || 'owl',
          isBot: false,
          hand: [],
          saidUno: false,
        });
      }
      writeRooms(rooms);
      return sendJson(res, 200, { room });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Get Room State
  if (urlPath.startsWith('/api/rooms/') && req.method === 'GET') {
    const code = urlPath.replace('/api/rooms/', '').trim().toUpperCase();
    const rooms = readRooms();
    const room = rooms[code];
    if (!room) return sendJson(res, 404, { error: 'Room not found' });
    return sendJson(res, 200, { room });
  }

  // API: Update Room State (animal select, add bot, start game, play card, etc.)
  if (urlPath.startsWith('/api/rooms/') && req.method === 'PUT') {
    try {
      const code = urlPath.replace('/api/rooms/', '').trim().toUpperCase();
      const body = await parseBody(req);
      const rooms = readRooms();
      const room = rooms[code];
      if (!room) return sendJson(res, 404, { error: 'Room not found' });

      if (body.room) {
        rooms[code] = body.room;
        writeRooms(rooms);
        return sendJson(res, 200, { room: rooms[code] });
      }
      return sendJson(res, 400, { error: 'Missing room payload' });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Static files
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`New Year 2027 server running at http://localhost:${PORT}`);
});
