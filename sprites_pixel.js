// High-Detail Procedural Pixel Art Generator (No external sprite-sheet artifacts)
window.PIXEL_SPRITES = { chars: {}, env: {} };

(function buildAllPixelArt() {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function px(ctx, x, y, color, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  // Draw a 32x36 high-detail character frame
  function drawKnight(frame, anim) {
    const c = makeCanvas(32, 36);
    const ctx = c.getContext('2d');
    const bob = anim === 'idle' ? (frame % 2) : (anim === 'run' ? (frame % 2 === 0 ? -1 : 1) : 0);
    const legOff = anim === 'run' ? (frame % 2 === 0 ? 2 : -2) : 0;
    const armOff = anim === 'attack' ? 4 : (anim === 'special' ? 6 : 0);

    // Red festive cape
    px(ctx, 6, 13 + bob, '#991b1b', 5, 14);
    px(ctx, 5, 15 + bob, '#dc2626', 4, 12);
    // Legs
    px(ctx, 11 + legOff, 26, '#475569', 4, 8);
    px(ctx, 17 - legOff, 26, '#334155', 4, 8);
    px(ctx, 11 + legOff, 32, '#1e293b', 5, 3);
    px(ctx, 17 - legOff, 32, '#1e293b', 5, 3);
    // Armor Torso
    px(ctx, 10, 14 + bob, '#64748b', 12, 12);
    px(ctx, 11, 15 + bob, '#94a3b8', 10, 10);
    px(ctx, 13, 16 + bob, '#38bdf8', 6, 4); // Ice crystal chest
    px(ctx, 10, 23 + bob, '#f5c542', 12, 2); // Gold belt
    // Helmet
    px(ctx, 10, 4 + bob, '#94a3b8', 12, 10);
    px(ctx, 11, 5 + bob, '#cbd5e1', 10, 8);
    px(ctx, 13, 8 + bob, '#0f172a', 7, 3); // Visor
    px(ctx, 15, 9 + bob, '#38bdf8', 2, 1); // Glowing eye
    // Red plume
    px(ctx, 12, 1 + bob, '#e11d48', 6, 3);
    px(ctx, 10, 2 + bob, '#f43f5e', 3, 2);
    // Ice-Crystal Sword
    px(ctx, 21 + armOff, 17 + bob, '#f5c542', 3, 2); // Hilt
    px(ctx, 24 + armOff, 11 + bob, '#7dd3fc', 2, 10); // Blade
    px(ctx, 25 + armOff, 11 + bob, '#e0f2fe', 1, 9);
    if (anim === 'special') {
      px(ctx, 26 + armOff, 13 + bob, '#f5c542', 5, 4);
    }
    return c;
  }

  function drawSorceress(frame, anim) {
    const c = makeCanvas(32, 36);
    const ctx = c.getContext('2d');
    const bob = anim === 'idle' ? (frame % 2) : (anim === 'run' ? -1 : 0);
    // Blue robe
    px(ctx, 10, 15 + bob, '#1e3a8a', 12, 18);
    px(ctx, 11, 16 + bob, '#2563eb', 10, 16);
    px(ctx, 9, 31 + bob, '#e2e8f0', 14, 3); // Fur trim
    px(ctx, 13, 16 + bob, '#e2e8f0', 6, 14); // White front
    // Head & Hood
    px(ctx, 10, 4 + bob, '#1d4ed8', 12, 11);
    px(ctx, 12, 6 + bob, '#fed7aa', 8, 8); // Face
    px(ctx, 14, 9 + bob, '#0f172a', 1, 2); // Eyes
    px(ctx, 17, 9 + bob, '#0f172a', 1, 2);
    px(ctx, 11, 4 + bob, '#f8fafc', 10, 2); // Hood fur
    // Magic Staff
    const sx = anim === 'attack' ? 25 : 23;
    px(ctx, sx, 8 + bob, '#78350f', 2, 24);
    px(ctx, sx - 1, 5 + bob, '#f5c542', 4, 4); // Star
    px(ctx, sx, 6 + bob, '#fef08a', 2, 2);
    if (anim === 'special') {
      px(ctx, 4, 10, 'rgba(186,230,253,0.7)', 24, 2);
    }
    return c;
  }

  function drawGoblin(frame, anim) {
    const c = makeCanvas(32, 36);
    const ctx = c.getContext('2d');
    const bob = anim === 'run' ? (frame % 2 === 0 ? -2 : 0) : (frame % 2);
    const legOff = anim === 'run' ? (frame % 2 === 0 ? 2 : -2) : 0;
    // Gift sack on back
    px(ctx, 4, 13 + bob, '#92400e', 8, 11);
    px(ctx, 5, 14 + bob, '#b45309', 6, 9);
    px(ctx, 6, 11 + bob, '#e11d48', 3, 3);
    // Legs
    px(ctx, 12 + legOff, 26, '#15803d', 3, 7);
    px(ctx, 17 - legOff, 26, '#166534', 3, 7);
    // Body
    px(ctx, 11, 16 + bob, '#16a34a', 10, 10);
    px(ctx, 12, 18 + bob, '#78350f', 8, 6); // Vest
    // Head & Ears
    px(ctx, 11, 7 + bob, '#22c55e', 10, 9);
    px(ctx, 7, 9 + bob, '#22c55e', 4, 3); // Left ear
    px(ctx, 21, 9 + bob, '#22c55e', 4, 3); // Right ear
    px(ctx, 14, 10 + bob, '#fef08a', 2, 2); // Eye
    px(ctx, 18, 10 + bob, '#fef08a', 2, 2);
    // Santa Hat
    px(ctx, 10, 6 + bob, '#f8fafc', 12, 2);
    px(ctx, 11, 2 + bob, '#dc2626', 9, 4);
    px(ctx, 9, 3 + bob, '#f8fafc', 2, 2);
    // Candy Cane
    const cx = anim === 'attack' ? 24 : 21;
    px(ctx, cx, 14 + bob, '#f8fafc', 2, 11);
    px(ctx, cx, 15 + bob, '#dc2626', 2, 2);
    px(ctx, cx, 19 + bob, '#dc2626', 2, 2);
    px(ctx, cx + 1, 13 + bob, '#dc2626', 3, 2);
    return c;
  }

  function drawSnowman(frame, anim) {
    const c = makeCanvas(32, 36);
    const ctx = c.getContext('2d');
    const bob = anim === 'run' ? (frame % 2 === 0 ? -1 : 1) : 0;
    // Bottom snowball
    px(ctx, 8, 22 + bob, '#cbd5e1', 16, 12);
    px(ctx, 9, 23 + bob, '#f8fafc', 14, 10);
    // Middle snowball
    px(ctx, 10, 14 + bob, '#cbd5e1', 12, 9);
    px(ctx, 11, 15 + bob, '#f8fafc', 10, 7);
    px(ctx, 15, 17 + bob, '#1e293b', 2, 2); // Coal button
    px(ctx, 15, 20 + bob, '#1e293b', 2, 2);
    // Red scarf
    px(ctx, 10, 12 + bob, '#dc2626', 12, 3);
    px(ctx, 19, 14 + bob, '#b91c1c', 3, 5);
    // Head
    px(ctx, 11, 5 + bob, '#e2e8f0', 10, 8);
    px(ctx, 12, 6 + bob, '#ffffff', 8, 6);
    px(ctx, 14, 8 + bob, '#0f172a', 1, 2); // Eyes
    px(ctx, 17, 8 + bob, '#0f172a', 1, 2);
    px(ctx, 16, 9 + bob, '#f97316', 4, 2); // Carrot nose
    // Bucket Hat
    px(ctx, 12, 1 + bob, '#475569', 8, 4);
    px(ctx, 11, 4 + bob, '#64748b', 10, 1);
    // Branch Arms
    const armLen = anim === 'attack' ? 7 : 4;
    px(ctx, 6, 16 + bob, '#78350f', 4, 2);
    px(ctx, 22, 16 + bob, '#78350f', armLen, 2);
    return c;
  }

  const builders = {
    knight: drawKnight,
    sorceress: drawSorceress,
    goblin: drawGoblin,
    snowman: drawSnowman
  };

  for (const [name, fn] of Object.entries(builders)) {
    window.PIXEL_SPRITES.chars[name] = {
      idle: [fn(0, 'idle'), fn(1, 'idle')],
      run: [fn(0, 'run'), fn(1, 'run'), fn(2, 'run'), fn(3, 'run')],
      attack: [fn(0, 'attack'), fn(1, 'attack')],
      special: [fn(0, 'special'), fn(1, 'special')]
    };
  }

  // Snowy Ground Tile (64x64)
  const g = makeCanvas(64, 64);
  const gctx = g.getContext('2d');
  px(gctx, 0, 0, '#f8fafc', 64, 16);
  px(gctx, 0, 14, '#bae6fd', 64, 4);
  px(gctx, 0, 18, '#78350f', 64, 46);
  px(gctx, 8, 24, '#92400e', 12, 8);
  px(gctx, 36, 34, '#92400e', 16, 10);
  window.PIXEL_SPRITES.env.ground = g;

  // Floating Ice Platform (128x24)
  const p = makeCanvas(128, 24);
  const pctx = p.getContext('2d');
  px(pctx, 0, 0, '#f8fafc', 128, 8);
  px(pctx, 4, 8, '#38bdf8', 120, 8);
  px(pctx, 12, 16, '#0284c7', 104, 6);
  window.PIXEL_SPRITES.env.platform = p;

  // Christmas Tree (48x72)
  const t = makeCanvas(48, 72);
  const tctx = t.getContext('2d');
  px(tctx, 20, 56, '#78350f', 8, 16);
  px(tctx, 4, 42, '#15803d', 40, 14);
  px(tctx, 8, 28, '#16a34a', 32, 14);
  px(tctx, 14, 14, '#22c55e', 20, 14);
  px(tctx, 21, 6, '#f5c542', 6, 6); // Star
  px(tctx, 14, 34, '#e11d48', 4, 4); // Ornaments
  px(tctx, 30, 46, '#38bdf8', 4, 4);
  px(tctx, 20, 22, '#f5c542', 4, 4);
  window.PIXEL_SPRITES.env.tree = t;

  // Street Lantern (24x56)
  const l = makeCanvas(24, 56);
  const lctx = l.getContext('2d');
  px(lctx, 10, 16, '#334155', 4, 40);
  px(lctx, 6, 4, '#475569', 12, 12);
  px(lctx, 8, 6, '#fef08a', 8, 8);
  window.PIXEL_SPRITES.env.lantern = l;
})();
