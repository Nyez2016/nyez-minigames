(() => {
  'use strict';

  // =========================================================================
  // 1. CANVAS & WEB AUDIO SYNTH
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const mmCanvas = document.getElementById('minimapCanvas');
  const mmCtx = mmCanvas.getContext('2d');

  let W = window.innerWidth, H = window.innerHeight;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const sfx = (() => {
    let ac = null, muted = false;
    function init() {
      if (!ac) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) ac = new Ctx();
      }
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    }
    function tone(freq, dur, type = 'sine', vol = 0.08, endFreq = null) {
      if (muted || !ac) return;
      const now = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(now); o.stop(now + dur);
    }
    return {
      init,
      toggleMute() { muted = !muted; return muted; },
      eat(big = false) { tone(big ? 540 : 660 + Math.random() * 140, big ? 0.11 : 0.06, 'sine', big ? 0.10 : 0.045, big ? 980 : 920); },
      powerup() { tone(520, 0.12, 'triangle', 0.12, 880); setTimeout(() => tone(880, 0.16, 'triangle', 0.11, 1320), 75); },
      kill() { tone(360, 0.14, 'sawtooth', 0.10, 720); setTimeout(() => tone(720, 0.22, 'triangle', 0.11, 1080), 95); },
      die() { tone(280, 0.35, 'sawtooth', 0.13, 68); },
      shieldBreak() { tone(900, 0.22, 'triangle', 0.13, 240); },
    };
  })();

  // =========================================================================
  // 2. SKINS & BOT ROSTER (ENGLISH MAIN)
  // =========================================================================
  const SKINS = [
    { id: 'emerald', name: 'Emerald Dragon', colors: ['#10b981', '#34d399', '#059669', '#6ee7b7'], pattern: 'stripe', cheek: '#fca5a5' },
    { id: 'rainbow', name: 'Rainbow Candy',  colors: ['#f43f5e', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'], pattern: 'rainbow', cheek: '#fde047' },
    { id: 'gold',    name: 'Golden King',    colors: ['#f59e0b', '#fde047', '#d97706', '#fef08a'], pattern: 'stripe', cheek: '#fb7185' },
    { id: 'sakura',  name: 'Sakura Pink',    colors: ['#f472b6', '#fbcfe8', '#ec4899', '#fdf2f8'], pattern: 'dots', cheek: '#fb7185' },
    { id: 'cyber',   name: 'Cyber Neon',     colors: ['#06b6d4', '#818cf8', '#22d3ee', '#c084fc'], pattern: 'stripe', cheek: '#67e8f9' },
    { id: 'panda',   name: 'Panda Roll',     colors: ['#f8fafc', '#f8fafc', '#1e293b', '#f8fafc'], pattern: 'stripe', cheek: '#fda4af' },
    { id: 'magma',   name: 'Lava Blaze',     colors: ['#dc2626', '#f97316', '#fbbf24', '#991b1b'], pattern: 'stripe', cheek: '#fde047' },
    { id: 'galaxy',  name: 'Star Galaxy',    colors: ['#312e81', '#6366f1', '#a855f7', '#ec4899'], pattern: 'dots', cheek: '#f0abfc' },
  ];

  const BOT_NAMES = [
    'ViperKing', 'TurboByte', 'NoodlePro', 'DragonTail', 'PixelFang', 'NeonSlither',
    'CandyCrush', 'MegaCoil', 'ShadowFang', 'MochiRoll', 'HyperDash', 'StarViper',
    'FrostBite', 'LavaTail', 'GigaWorm', 'Speedster', 'GoldSerpent', 'SkyChaser',
    'BlazeCoil', 'OrbitSnake', 'CobraAce', 'EmeraldRex'
  ];

  let selectedSkinIdx = 0;
  let selectedMode = 'endless'; // 'endless' | 'timed' | 'classic'
  let bestLen = 0, bestKills = 0;
  try {
    bestLen = Number(localStorage.getItem('nyez_tanchishe_best_len') || 0);
    bestKills = Number(localStorage.getItem('nyez_tanchishe_best_kills') || 0);
  } catch {}

  // Build Skin Picker UI
  const elSkinGrid = document.getElementById('skinGrid');
  SKINS.forEach((sk, idx) => {
    const btn = document.createElement('button');
    btn.className = 'skin-btn' + (idx === 0 ? ' active' : '');
    const grad = `linear-gradient(90deg, ${sk.colors.join(', ')})`;
    btn.innerHTML = `<span class="skin-swatch" style="background:${grad}"></span><span>${sk.name}</span>`;
    btn.addEventListener('click', () => {
      selectedSkinIdx = idx;
      elSkinGrid.querySelectorAll('.skin-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
    });
    elSkinGrid.appendChild(btn);
  });

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedMode = btn.dataset.mode;
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('bestLenText').textContent = String(bestLen);
  document.getElementById('bestKillsText').textContent = String(bestKills);

  // =========================================================================
  // 3. GAME STATE — ARENA MODE (贪吃蛇大作战) & CLASSIC GRID MODE
  // =========================================================================
  const ARENA_R = 2150;
  const TARGET_BOTS = 18;
  const TARGET_FOOD = 560;
  const MAX_POWERUPS = 10;
  const FOOD_COLORS = ['#34d399', '#38bdf8', '#fbbf24', '#fb7185', '#c084fc', '#4ade80', '#f97316', '#fde047'];

  let gameState = 'menu'; // 'menu' | 'playing' | 'over'
  let snakes = [];
  let foods = [];
  let powerups = [];
  let particles = [];
  let playerSnake = null;
  let cam = { x: 0, y: 0, zoom: 1 };
  let matchTimer = 120;
  let bestRankThisMatch = 99;
  let killStreak = 0, killStreakT = 0;
  let toastTimer = 0;

  // Classic Grid Mode state
  const GRID_COLS = 28, GRID_ROWS = 20;
  let gridSnake = [], gridDir = { x: 1, y: 0 }, gridNextDir = { x: 1, y: 0 };
  let gridFoods = [], gridStepAcc = 0, gridScore = 0, gridSpeed = 0.115;

  // Input state
  const keys = {};
  let pointerWorldActive = false;
  let mouseX = W * 0.5, mouseY = H * 0.5;
  let mouseDown = false;

  // DOM
  const elHud = document.getElementById('hud');
  const elTitle = document.getElementById('titleOverlay');
  const elOver = document.getElementById('overOverlay');
  const elHudLen = document.getElementById('hudLen');
  const elHudKills = document.getElementById('hudKills');
  const elTimerPill = document.getElementById('timerPill');
  const elHudTimer = document.getElementById('hudTimer');
  const elBuffBar = document.getElementById('buffBar');
  const elToast = document.getElementById('toastBanner');
  const elToastMain = document.getElementById('toastMain');
  const elToastSub = document.getElementById('toastSub');
  const elLbList = document.getElementById('lbList');
  const elLbBox = document.getElementById('leaderboardBox');
  const elMmBox = document.getElementById('minimapBox');
  const elBoostWrap = document.getElementById('boostWrap');
  const elBoostBar = document.getElementById('boostBar');
  const elCtrlHint = document.getElementById('ctrlHint');

  function showToast(main, sub, sec = 2.4) {
    elToastMain.textContent = main;
    elToastSub.textContent = sub;
    elToast.classList.remove('hidden');
    elToast.style.animation = 'none';
    void elToast.offsetWidth;
    elToast.style.animation = '';
    toastTimer = sec;
  }

  function spawnParticles(x, y, col, count = 12, spd = 160) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.3 + Math.random() * 0.7) * spd;
      particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: 2.5 + Math.random() * 4.5, col, life: 0.45 + Math.random() * 0.35, maxLife: 0.8
      });
    }
  }

  function spawnFood(x, y, value = 1, color = null, isLoot = false) {
    if (x === undefined) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (ARENA_R - 70);
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    }
    foods.push({
      x, y,
      val: value,
      r: isLoot ? Math.min(13, 6.5 + value * 1.1) : (4.2 + Math.random() * 3.0),
      col: color || FOOD_COLORS[Math.floor(Math.random() * FOOD_COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      isLoot,
    });
  }

  function spawnPowerup() {
    const types = [
      { kind: 'magnet', label: '🧲 MAGNET',  col: '#38bdf8', icon: '🧲' },
      { kind: 'double', label: '⚡ 2X MASS', col: '#fbbf24', icon: '⚡' },
      { kind: 'shield', label: '🛡️ SHIELD',  col: '#34d399', icon: '🛡️' },
    ];
    const t = types[Math.floor(Math.random() * types.length)];
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * (ARENA_R - 220);
    powerups.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      r: 20,
      phase: Math.random() * Math.PI * 2,
      ...t,
    });
  }

  function createSnake(opts) {
    const isPlayer = !!opts.isPlayer;
    const skin = SKINS[opts.skinIdx % SKINS.length];
    const startMass = opts.startMass || 30;
    const angle = opts.angle ?? Math.random() * Math.PI * 2;
    const segCount = Math.max(12, Math.floor(startMass * 0.45));
    const spacing = 8.5;
    const pts = [];
    for (let i = 0; i < segCount; i++) {
      pts.push({
        x: opts.x - Math.cos(angle) * i * spacing,
        y: opts.y - Math.sin(angle) * i * spacing,
      });
    }
    return {
      id: Math.random().toString(36).slice(2),
      name: opts.name,
      isPlayer,
      skin,
      x: opts.x,
      y: opts.y,
      angle,
      targetAngle: angle,
      mass: startMass,
      radius: 13.5,
      boosting: false,
      boostDropAcc: 0,
      kills: 0,
      alive: true,
      invulnT: isPlayer ? 2.2 : 1.5,
      buffs: { magnet: 0, double: 0, shield: 0 },
      pts,
      // AI Brain
      aiState: 'forage',
      aiTimer: 0.4 + Math.random() * 1.2,
      aiPersonality: Math.random(), // >0.65 aggressive hunter
      wanderAngle: angle,
    };
  }

  function spawnBot(bigChance = 0.25) {
    const a = Math.random() * Math.PI * 2;
    const r = 300 + Math.random() * (ARENA_R - 480);
    const bx = Math.cos(a) * r, by = Math.sin(a) * r;
    const name = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    const startMass = Math.random() < bigChance ? (80 + Math.random() * 180) : (28 + Math.random() * 55);
    const bot = createSnake({
      x: bx, y: by,
      name,
      isPlayer: false,
      skinIdx: Math.floor(Math.random() * SKINS.length),
      startMass,
    });
    snakes.push(bot);
  }

  function initArenaWorld(forMenuBg = false) {
    snakes = [];
    foods = [];
    powerups = [];
    particles = [];
    killStreak = 0; killStreakT = 0;
    bestRankThisMatch = 99;
    matchTimer = 120;

    for (let i = 0; i < TARGET_FOOD; i++) spawnFood();
    for (let i = 0; i < MAX_POWERUPS; i++) spawnPowerup();
    for (let i = 0; i < TARGET_BOTS; i++) spawnBot(0.32);

    if (!forMenuBg) {
      const pName = (document.getElementById('playerNameInput').value || 'SnakeKing').trim() || 'SnakeKing';
      playerSnake = createSnake({
        x: (Math.random() - 0.5) * 400,
        y: (Math.random() - 0.5) * 400,
        name: pName,
        isPlayer: true,
        skinIdx: selectedSkinIdx,
        startMass: 32,
      });
      snakes.push(playerSnake);
      cam.x = playerSnake.x;
      cam.y = playerSnake.y;
      cam.zoom = 1.0;
    } else {
      playerSnake = null;
      cam.x = 0; cam.y = 0; cam.zoom = 0.78;
    }
  }

  function initClassicGrid() {
    gridSnake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    gridDir = { x: 1, y: 0 };
    gridNextDir = { x: 1, y: 0 };
    gridScore = 4;
    gridSpeed = 0.115;
    gridStepAcc = 0;
    gridFoods = [];
    particles = [];
    for (let i = 0; i < 4; i++) spawnClassicFood();
  }

  function spawnClassicFood() {
    for (let tries = 0; tries < 80; tries++) {
      const fx = Math.floor(Math.random() * GRID_COLS);
      const fy = Math.floor(Math.random() * GRID_ROWS);
      if (!gridSnake.some(s => s.x === fx && s.y === fy) && !gridFoods.some(f => f.x === fx && f.y === fy)) {
        const golden = Math.random() < 0.18;
        gridFoods.push({ x: fx, y: fy, golden, col: golden ? '#fde047' : FOOD_COLORS[Math.floor(Math.random() * FOOD_COLORS.length)], phase: Math.random() * 6 });
        return;
      }
    }
  }

  function startGame() {
    sfx.init();
    elTitle.classList.add('hidden');
    elOver.classList.add('hidden');
    elHud.classList.remove('hidden');
    gameState = 'playing';

    if (selectedMode === 'classic') {
      elLbBox.classList.add('hidden');
      elMmBox.classList.add('hidden');
      elBoostWrap.classList.add('hidden');
      elTimerPill.classList.add('hidden');
      elCtrlHint.textContent = 'WASD / Arrow Keys to Turn • Golden Apples give +3 Length • Avoid walls & your own tail!';
      initClassicGrid();
    } else {
      elLbBox.classList.remove('hidden');
      elMmBox.classList.remove('hidden');
      elBoostWrap.classList.remove('hidden');
      elTimerPill.classList.toggle('hidden', selectedMode !== 'timed');
      elCtrlHint.textContent = 'Mouse / WASD to Steer • Hold Left-Click or Space to Boost & Cut Off Rivals!';
      initArenaWorld(false);
    }
  }

  function endMatch(title, reason, isVictory = false) {
    gameState = 'over';
    const finalLen = selectedMode === 'classic' ? gridScore * 10 : Math.floor(playerSnake ? playerSnake.mass : 0);
    const finalKills = selectedMode === 'classic' ? 0 : (playerSnake ? playerSnake.kills : 0);
    if (finalLen > bestLen) { bestLen = finalLen; try { localStorage.setItem('nyez_tanchishe_best_len', String(bestLen)); } catch {} }
    if (finalKills > bestKills) { bestKills = finalKills; try { localStorage.setItem('nyez_tanchishe_best_kills', String(bestKills)); } catch {} }
    document.getElementById('bestLenText').textContent = String(bestLen);
    document.getElementById('bestKillsText').textContent = String(bestKills);

    document.getElementById('overBadge').textContent = isVictory ? '🏆 VICTORY' : 'GAME OVER';
    document.getElementById('overBadge').className = 'badge-pill' + (isVictory ? '' : ' danger');
    document.getElementById('overTitle').textContent = title;
    document.getElementById('overReason').textContent = reason;
    document.getElementById('resLen').textContent = String(finalLen);
    document.getElementById('resKills').textContent = String(finalKills);
    document.getElementById('resRank').textContent = selectedMode === 'classic' ? '-' : `#${Math.min(bestRankThisMatch, snakes.length + 1)}`;
    document.getElementById('resBest').textContent = String(bestLen);
    elOver.classList.remove('hidden');
  }

  // =========================================================================
  // 4. ARENA PHYSICS, AI & COLLISION
  // =========================================================================
  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function killSnake(victim, killer) {
    if (!victim.alive) return;
    victim.alive = false;
    // Turn the entire snake body into juicy giant glowing loot orbs!
    const step = Math.max(1, Math.floor(victim.pts.length / 42));
    const perOrbVal = Math.max(2.2, Math.min(9, victim.mass / 30));
    for (let i = 0; i < victim.pts.length; i += step) {
      const p = victim.pts[i];
      const col = victim.skin.colors[i % victim.skin.colors.length];
      spawnFood(p.x + (Math.random() - 0.5) * 18, p.y + (Math.random() - 0.5) * 18, perOrbVal, col, true);
    }
    spawnParticles(victim.x, victim.y, victim.skin.colors[0], 26, 260);

    if (killer && killer.alive && killer !== victim) {
      killer.kills++;
      if (killer.isPlayer) {
        sfx.kill();
        killStreak++;
        killStreakT = 7.0;
        const streakLabel = killStreak >= 4 ? `🔥 GODLIKE ${killStreak}x STREAK!!`
          : (killStreak === 3 ? '⚡ TRIPLE KILL!'
          : (killStreak === 2 ? '💥 DOUBLE KILL!' : `🐍 ELIMINATED ${victim.name}!`));
        showToast(streakLabel, `Rush in and feast on the giant glowing orbs! (+${Math.round(victim.mass * 0.6)} loot)`, 2.8);
      }
    }

    if (victim.isPlayer) {
      sfx.die();
      const killerMsg = killer ? `You crashed into ${killer.name}!` : 'You hit the arena boundary wall!';
      endMatch('Eliminated!', killerMsg, false);
    }
  }

  function updateBotAI(s, dt) {
    s.aiTimer -= dt;
    s.boosting = false;

    // 1. Arena wall avoidance (highest priority)
    const distCenter = Math.hypot(s.x, s.y);
    if (distCenter > ARENA_R - 230) {
      s.targetAngle = Math.atan2(-s.y, -s.x);
      return;
    }

    // 2. Danger detection: avoid crashing head-first into other snakes' bodies!
    let dangerX = 0, dangerY = 0, dangerCount = 0;
    const lookAhead = 130 + s.radius * 3;
    const aheadX = s.x + Math.cos(s.angle) * lookAhead * 0.55;
    const aheadY = s.y + Math.sin(s.angle) * lookAhead * 0.55;

    for (let oi = 0; oi < snakes.length; oi++) {
      const other = snakes[oi];
      if (!other.alive || other === s) continue;
      const step = Math.max(1, Math.floor(other.pts.length / 26));
      for (let pi = 0; pi < other.pts.length; pi += step) {
        const pt = other.pts[pi];
        const dx = aheadX - pt.x, dy = aheadY - pt.y;
        const d2 = dx * dx + dy * dy;
        const safeR = 95 + other.radius + s.radius;
        if (d2 < safeR * safeR && d2 > 0.1) {
          const inv = 1 / Math.sqrt(d2);
          dangerX += dx * inv;
          dangerY += dy * inv;
          dangerCount++;
        }
      }
    }
    if (dangerCount > 0) {
      s.targetAngle = Math.atan2(dangerY, dangerX);
      if (dangerCount > 2 && s.mass > 42) s.boosting = true;
      return;
    }

    // 3. Aggressive intercept: if a smaller/nearby rival head is ahead, boost to cut them off!
    if (s.aiPersonality > 0.58 && s.mass > 50) {
      for (let oi = 0; oi < snakes.length; oi++) {
        const other = snakes[oi];
        if (!other.alive || other === s) continue;
        const d = Math.hypot(other.x - s.x, other.y - s.y);
        if (d < 260 && d > 95) {
          const leadX = other.x + Math.cos(other.angle) * 115;
          const leadY = other.y + Math.sin(other.angle) * 115;
          s.targetAngle = Math.atan2(leadY - s.y, leadX - s.x);
          s.boosting = true;
          return;
        }
      }
    }

    // 4. Seek nearest juicy loot orb or powerup!
    if (s.aiTimer <= 0) {
      s.aiTimer = 0.25 + Math.random() * 0.45;
      let bestTarget = null, bestScore = -1;
      for (let fi = 0; fi < foods.length; fi += 2) {
        const f = foods[fi];
        const d = Math.hypot(f.x - s.x, f.y - s.y);
        if (d > 420) continue;
        const sc = (f.isLoot ? f.val * 6 : f.val) / (d + 35);
        if (sc > bestScore) { bestScore = sc; bestTarget = f; }
      }
      if (bestTarget) {
        s.wanderAngle = Math.atan2(bestTarget.y - s.y, bestTarget.x - s.x);
        if (bestTarget.isLoot && s.mass > 45) s.boosting = true;
      } else {
        s.wanderAngle += (Math.random() - 0.5) * 1.4;
      }
    }
    s.targetAngle = s.wanderAngle;
  }

  function updateArena(dt, elapsed) {
    if (gameState === 'playing' && selectedMode === 'timed') {
      matchTimer = Math.max(0, matchTimer - dt);
      const mins = Math.floor(matchTimer / 60);
      const secs = Math.floor(matchTimer % 60);
      elHudTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      if (matchTimer <= 0 && playerSnake && playerSnake.alive) {
        const sorted = [...snakes].filter(s => s.alive).sort((a, b) => b.mass - a.mass);
        const rank = sorted.indexOf(playerSnake) + 1;
        endMatch(rank === 1 ? '🏆 TIMED BATTLE CHAMPION!' : `Time's Up — Ranked #${rank}!`, `You grew to ${Math.floor(playerSnake.mass)} length with ${playerSnake.kills} kills in 2 minutes!`, rank <= 3);
        return;
      }
    }

    if (killStreakT > 0) { killStreakT -= dt; if (killStreakT <= 0) killStreak = 0; }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) elToast.classList.add('hidden'); }

    // Maintain food & powerup population
    while (foods.length < TARGET_FOOD) spawnFood();
    while (powerups.length < MAX_POWERUPS) spawnPowerup();

    // Update snakes
    for (let si = 0; si < snakes.length; si++) {
      const s = snakes[si];
      if (!s.alive) continue;
      if (s.invulnT > 0) s.invulnT -= dt;
      if (s.buffs.magnet > 0) s.buffs.magnet -= dt;
      if (s.buffs.double > 0) s.buffs.double -= dt;
      if (s.buffs.shield > 0) s.buffs.shield -= dt;

      // Steering
      if (s.isPlayer) {
        let kx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
        let ky = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
        if (kx !== 0 || ky !== 0) {
          pointerWorldActive = false;
          s.targetAngle = Math.atan2(ky, kx);
        } else if (pointerWorldActive) {
          const wx = cam.x + (mouseX - W * 0.5) / cam.zoom;
          const wy = cam.y + (mouseY - H * 0.5) / cam.zoom;
          if (Math.hypot(wx - s.x, wy - s.y) > 10) s.targetAngle = Math.atan2(wy - s.y, wx - s.x);
        }
        const wantBoost = mouseDown || keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight'];
        s.boosting = wantBoost && s.mass > 22;
      } else {
        updateBotAI(s, dt);
      }

      // Smooth angular turn speed (scales slightly with size)
      const turnRate = Math.max(3.6, 6.2 - Math.sqrt(s.mass) * 0.06);
      const diff = normAngle(s.targetAngle - s.angle);
      const maxTurn = turnRate * dt;
      s.angle = normAngle(s.angle + Math.max(-maxTurn, Math.min(maxTurn, diff)));

      // Move forward
      const baseSpeed = 195;
      const speed = s.boosting ? 350 : baseSpeed;
      s.x += Math.cos(s.angle) * speed * dt;
      s.y += Math.sin(s.angle) * speed * dt;

      // Boosting sheds tiny glowing orbs behind tail
      if (s.boosting) {
        const loss = 8.5 * dt;
        s.mass = Math.max(20, s.mass - loss);
        s.boostDropAcc += loss;
        if (s.boostDropAcc >= 1.5) {
          s.boostDropAcc = 0;
          const tail = s.pts[s.pts.length - 1];
          spawnFood(tail.x + (Math.random() - 0.5) * 8, tail.y + (Math.random() - 0.5) * 8, 1.1, s.skin.colors[0], false);
        }
        if (Math.random() < 0.45) {
          const tail = s.pts[s.pts.length - 1];
          spawnParticles(tail.x, tail.y, s.skin.colors[1] || '#fde047', 1, 60);
        }
      }

      // Radius & target segment count scale smoothly with mass
      s.radius = Math.min(34, 12.2 + Math.pow(s.mass, 0.36) * 1.45);
      const targetSegs = Math.min(260, Math.max(10, Math.floor(8 + Math.pow(s.mass, 0.78) * 1.15)));
      const segSpacing = Math.max(7.2, s.radius * 0.54);

      // Update spine path smoothly
      s.pts[0].x = s.x;
      s.pts[0].y = s.y;
      for (let i = 1; i < s.pts.length; i++) {
        const prev = s.pts[i - 1], cur = s.pts[i];
        const dx = cur.x - prev.x, dy = cur.y - prev.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d > segSpacing) {
          cur.x = prev.x + (dx / d) * segSpacing;
          cur.y = prev.y + (dy / d) * segSpacing;
        }
      }
      while (s.pts.length < targetSegs) {
        const last = s.pts[s.pts.length - 1];
        s.pts.push({ x: last.x, y: last.y });
      }
      while (s.pts.length > targetSegs) s.pts.pop();

      // Arena circular boundary collision
      if (Math.hypot(s.x, s.y) > ARENA_R - s.radius * 0.5) {
        if (s.buffs.shield > 0) {
          s.buffs.shield = 0;
          s.angle = Math.atan2(-s.y, -s.x);
          const d = Math.hypot(s.x, s.y) || 1;
          s.x = (s.x / d) * (ARENA_R - s.radius - 20);
          s.y = (s.y / d) * (ARENA_R - s.radius - 20);
          if (s.isPlayer) { sfx.shieldBreak(); showToast('🛡️ SHIELD BLOCKED THE WALL!', 'Safely bounced back into the arena!', 2.0); }
        } else {
          killSnake(s, null);
          continue;
        }
      }

      // Eat nearby food orbs (with Magnet pull!)
      const eatR = s.radius + 14;
      const magR = s.buffs.magnet > 0 ? (s.radius + 185) : (s.radius + 44);
      const mult = s.buffs.double > 0 ? 2 : 1;
      for (let fi = foods.length - 1; fi >= 0; fi--) {
        const f = foods[fi];
        const dx = s.x - f.x, dy = s.y - f.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < eatR * eatR) {
          s.mass += f.val * mult;
          if (s.isPlayer) sfx.eat(f.isLoot);
          foods.splice(fi, 1);
        } else if (d2 < magR * magR) {
          const pull = s.buffs.magnet > 0 ? 480 : 180;
          const d = Math.sqrt(d2) || 1;
          f.x += (dx / d) * pull * dt;
          f.y += (dy / d) * pull * dt;
        }
      }

      // Collect Power-Ups
      for (let pi = powerups.length - 1; pi >= 0; pi--) {
        const pu = powerups[pi];
        if (Math.hypot(s.x - pu.x, s.y - pu.y) < s.radius + pu.r + 6) {
          s.buffs[pu.kind] = pu.kind === 'shield' ? 14 : 10;
          spawnParticles(pu.x, pu.y, pu.col, 18, 190);
          if (s.isPlayer) { sfx.powerup(); showToast(`${pu.label} ACTIVATED!`, pu.kind === 'magnet' ? 'Pulling all nearby orbs straight to you!' : (pu.kind === 'double' ? 'Double length gained from every orb!' : 'Survive 1 fatal collision safely!'), 2.4); }
          powerups.splice(pi, 1);
        }
      }
    }

    // Head-to-body collision check between all living snakes!
    for (let i = 0; i < snakes.length; i++) {
      const s = snakes[i];
      if (!s.alive || s.invulnT > 0) continue;
      for (let j = 0; j < snakes.length; j++) {
        if (i === j) continue;
        const other = snakes[j];
        if (!other.alive) continue;
        const hitR = s.radius * 0.68 + other.radius * 0.82;
        const hitR2 = hitR * hitR;
        // Skip first 1 point if head-to-head (larger mass wins!)
        let crashed = false;
        for (let k = 0; k < other.pts.length; k++) {
          const pt = other.pts[k];
          const dx = s.x - pt.x, dy = s.y - pt.y;
          if (dx * dx + dy * dy < hitR2) {
            if (k === 0 && s.mass > other.mass * 1.05) continue;
            crashed = true;
            break;
          }
        }
        if (crashed) {
          if (s.buffs.shield > 0) {
            s.buffs.shield = 0;
            s.invulnT = 1.4;
            spawnParticles(s.x, s.y, '#34d399', 22, 220);
            if (s.isPlayer) { sfx.shieldBreak(); showToast('🛡️ SHIELD SAVED YOU!', 'Brief invincibility triggered — steer clear!', 2.0); }
          } else {
            killSnake(s, other);
          }
          break;
        }
      }
    }

    // Cleanup dead snakes & keep arena bustling with bots
    snakes = snakes.filter(s => s.alive);
    const botCount = snakes.filter(s => !s.isPlayer).length;
    if (botCount < TARGET_BOTS) spawnBot(0.22);

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.94; p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Smooth camera tracking & dynamic zoom-out as player grows huge!
    if (playerSnake && playerSnake.alive) {
      cam.x += (playerSnake.x - cam.x) * Math.min(1, dt * 8.5);
      cam.y += (playerSnake.y - cam.y) * Math.min(1, dt * 8.5);
      const targetZoom = Math.max(0.46, Math.min(1.05, 1.12 - Math.pow(playerSnake.mass, 0.28) * 0.085));
      cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 3.0);

      // Update HUD
      elHudLen.textContent = String(Math.floor(playerSnake.mass));
      elHudKills.textContent = String(playerSnake.kills);
      const boostPct = Math.min(100, Math.max(0, ((playerSnake.mass - 20) / 60) * 100));
      elBoostBar.style.width = `${boostPct}%`;

      // Active buffs UI
      const chips = [];
      if (playerSnake.buffs.magnet > 0) chips.push(`<div class="buff-chip">🧲 Magnet ${Math.ceil(playerSnake.buffs.magnet)}s</div>`);
      if (playerSnake.buffs.double > 0) chips.push(`<div class="buff-chip" style="border-color:#fbbf24;color:#fef08a">⚡ 2x Mass ${Math.ceil(playerSnake.buffs.double)}s</div>`);
      if (playerSnake.buffs.shield > 0) chips.push(`<div class="buff-chip" style="border-color:#34d399;color:#a7f3d0">🛡️ Shield ${Math.ceil(playerSnake.buffs.shield)}s</div>`);
      elBuffBar.innerHTML = chips.join('');
    } else if (gameState === 'menu') {
      cam.x = Math.cos(elapsed * 0.14) * 520;
      cam.y = Math.sin(elapsed * 0.11) * 420;
    }

    // Update Live Top-8 Leaderboard
    if (gameState === 'playing') {
      const sorted = [...snakes].sort((a, b) => b.mass - a.mass);
      const myRank = playerSnake ? sorted.indexOf(playerSnake) + 1 : 99;
      if (myRank > 0 && myRank < bestRankThisMatch) bestRankThisMatch = myRank;
      elLbList.innerHTML = sorted.slice(0, 8).map((sk, idx) => {
        const crown = idx === 0 ? '👑 ' : `${idx + 1}. `;
        return `<li class="lb-row${sk.isPlayer ? ' me' : ''}"><span class="lb-name">${crown}${sk.name}</span><span class="lb-score">${Math.floor(sk.mass)}</span></li>`;
      }).join('');
    }
  }

  // =========================================================================
  // 5. CLASSIC GRID 贪吃蛇 UPDATE & RENDER
  // =========================================================================
  function updateClassic(dt) {
    gridStepAcc += dt;
    const stepTime = Math.max(0.058, gridSpeed - (gridScore - 4) * 0.0012);
    if (gridStepAcc < stepTime) return;
    gridStepAcc = 0;

    gridDir = { ...gridNextDir };
    const head = { x: gridSnake[0].x + gridDir.x, y: gridSnake[0].y + gridDir.y };

    if (head.x < 0 || head.x >= GRID_COLS || head.y < 0 || head.y >= GRID_ROWS || gridSnake.some(s => s.x === head.x && s.y === head.y)) {
      sfx.die();
      endMatch('Classic Snake Over!', head.x < 0 || head.x >= GRID_COLS || head.y < 0 || head.y >= GRID_ROWS ? 'You crashed into the wall!' : 'You ran into your own tail!', false);
      return;
    }

    gridSnake.unshift(head);
    const fIdx = gridFoods.findIndex(f => f.x === head.x && f.y === head.y);
    if (fIdx >= 0) {
      const f = gridFoods[fIdx];
      gridFoods.splice(fIdx, 1);
      sfx.eat(f.golden);
      const gain = f.golden ? 3 : 1;
      gridScore += gain;
      for (let g = 1; g < gain; g++) gridSnake.push({ ...gridSnake[gridSnake.length - 1] });
      spawnClassicFood();
    } else {
      gridSnake.pop();
    }

    elHudLen.textContent = String(gridScore * 10);
    elHudKills.textContent = '0';
  }

  function renderClassic(elapsed) {
    ctx.fillStyle = '#090f1d';
    ctx.fillRect(0, 0, W, H);

    const padX = 48, padY = 90;
    const cell = Math.floor(Math.min((W - padX * 2) / GRID_COLS, (H - padY * 2) / GRID_ROWS));
    const boardW = cell * GRID_COLS, boardH = cell * GRID_ROWS;
    const ox = Math.floor((W - boardW) * 0.5), oy = Math.floor((H - boardH) * 0.5 + 10);

    // Board glow & subtle checkerboard
    ctx.save();
    ctx.shadowColor = 'rgba(52, 211, 153, 0.25)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ox - 4, oy - 4, boardW + 8, boardH + 8);
    ctx.restore();

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#111c33' : '#0e172a';
        ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
      }
    }
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(ox, oy, boardW, boardH);

    // Draw fruits
    gridFoods.forEach(f => {
      const fx = ox + (f.x + 0.5) * cell, fy = oy + (f.y + 0.5) * cell;
      const pulse = 1 + Math.sin(elapsed * 6 + f.phase) * 0.14;
      ctx.save();
      ctx.shadowColor = f.col; ctx.shadowBlur = f.golden ? 18 : 10;
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.arc(fx, fy, cell * (f.golden ? 0.42 : 0.34) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw smooth rounded classic snake with selected skin & cute eyes!
    const skin = SKINS[selectedSkinIdx];
    for (let i = gridSnake.length - 1; i >= 0; i--) {
      const seg = gridSnake[i];
      const sx = ox + (seg.x + 0.5) * cell, sy = oy + (seg.y + 0.5) * cell;
      const r = cell * (i === 0 ? 0.48 : Math.max(0.32, 0.44 - (i / gridSnake.length) * 0.1));
      ctx.fillStyle = skin.colors[i % skin.colors.length];
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      if (i === 0) {
        const ang = Math.atan2(gridDir.y, gridDir.x);
        drawSnakeFace(sx, sy, r, ang, skin.cheek, false);
      }
    }
  }

  // =========================================================================
  // 6. ARENA RENDERING (SILKY GLOWING 贪吃蛇大作战 GRAPHICS!)
  // =========================================================================
  function drawSnakeFace(x, y, r, angle, cheekCol, isKing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Cute rosy cheeks
    ctx.fillStyle = cheekCol || '#fda4af';
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(r * 0.18, -r * 0.52, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.18, r * 0.52, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Big expressive white eyes + pupils looking forward!
    [-1, 1].forEach(side => {
      const ex = r * 0.32, ey = side * r * 0.42;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex, ey, r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(ex + r * 0.11, ey, r * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex + r * 0.15, ey - r * 0.06, r * 0.06, 0, Math.PI * 2); ctx.fill();
    });

    // Golden Crown on the #1 Snake King!
    if (isKing) {
      ctx.rotate(-angle);
      ctx.font = `${Math.round(r * 1.15)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('👑', 0, -r * 0.85);
    }
    ctx.restore();
  }

  function renderArena(elapsed) {
    // Rich deep cosmic-navy background
    ctx.fillStyle = '#080e1c';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Arena floor fill
    ctx.fillStyle = '#0e172a';
    ctx.beginPath(); ctx.arc(0, 0, ARENA_R, 0, Math.PI * 2); ctx.fill();

    // Crisp hex-inspired subtle grid inside viewport
    const viewW = W / cam.zoom, viewH = H / cam.zoom;
    const minX = Math.floor((cam.x - viewW * 0.55) / 80) * 80;
    const maxX = Math.ceil((cam.x + viewW * 0.55) / 80) * 80;
    const minY = Math.floor((cam.y - viewH * 0.55) / 80) * 80;
    const maxY = Math.ceil((cam.y + viewH * 0.55) / 80) * 80;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let gx = minX; gx <= maxX; gx += 80) { ctx.moveTo(gx, minY); ctx.lineTo(gx, maxY); }
    for (let gy = minY; gy <= maxY; gy += 80) { ctx.moveTo(minX, gy); ctx.lineTo(maxX, gy); }
    ctx.stroke();

    // Glowing red danger boundary ring
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 14;
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 32;
    ctx.beginPath(); ctx.arc(0, 0, ARENA_R, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Render glowing Food Orbs (culled to viewport for 60 FPS!)
    for (let i = 0; i < foods.length; i++) {
      const f = foods[i];
      if (f.x < minX - 30 || f.x > maxX + 30 || f.y < minY - 30 || f.y > maxY + 30) continue;
      const pulse = 1 + Math.sin(elapsed * 4.5 + f.phase) * 0.14;
      const r = f.r * pulse;
      ctx.fillStyle = f.col;
      if (f.isLoot) {
        ctx.globalAlpha = 0.30;
        ctx.beginPath(); ctx.arc(f.x, f.y, r * 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.arc(f.x - r * 0.28, f.y - r * 0.28, r * 0.32, 0, Math.PI * 2); ctx.fill();
    }

    // Render Power-Ups
    for (let i = 0; i < powerups.length; i++) {
      const pu = powerups[i];
      if (pu.x < minX - 40 || pu.x > maxX + 40 || pu.y < minY - 40 || pu.y > maxY + 40) continue;
      const pulse = 1 + Math.sin(elapsed * 5 + pu.phase) * 0.12;
      ctx.save();
      ctx.fillStyle = pu.col;
      ctx.globalAlpha = 0.24;
      ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.r * 1.55 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = pu.col; ctx.lineWidth = 3;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.r * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pu.icon, pu.x, pu.y + 1);
      ctx.restore();
    }

    // Identify #1 King Snake
    let kingSnake = null;
    for (const sk of snakes) { if (!kingSnake || sk.mass > kingSnake.mass) kingSnake = sk; }

    // Render all Snakes (tail -> head so head overlaps cleanly!)
    for (let si = 0; si < snakes.length; si++) {
      const s = snakes[si];
      if (!s.alive) continue;

      const invBlink = s.invulnT > 0 && Math.floor(elapsed * 14) % 2 === 0;
      ctx.save();
      if (invBlink) ctx.globalAlpha = 0.58;

      // Boost outer aura glow
      if (s.boosting) {
        ctx.strokeStyle = s.skin.colors[0];
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = s.radius * 2.55;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let k = 0; k < s.pts.length; k += 2) {
          if (k === 0) ctx.moveTo(s.pts[k].x, s.pts[k].y);
          else ctx.lineTo(s.pts[k].x, s.pts[k].y);
        }
        ctx.stroke();
        ctx.globalAlpha = invBlink ? 0.58 : 1;
      }

      // Draw glossy body segments tail-to-head
      for (let k = s.pts.length - 1; k >= 0; k--) {
        const pt = s.pts[k];
        if (pt.x < minX - 60 || pt.x > maxX + 60 || pt.y < minY - 60 || pt.y > maxY + 60) continue;
        const taper = k > s.pts.length - 6 ? (0.62 + ((s.pts.length - k) / 6) * 0.38) : 1;
        const r = s.radius * taper;
        const colIdx = Math.floor(k / (s.skin.pattern === 'rainbow' ? 2 : 3)) % s.skin.colors.length;
        ctx.fillStyle = s.skin.colors[colIdx];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle 3D glossy top highlight on every 2nd segment
        if (k % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.beginPath();
          ctx.arc(pt.x - r * 0.22, pt.y - r * 0.26, r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shield bubble around head
      if (s.buffs.shield > 0) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius + 9, 0, Math.PI * 2); ctx.stroke();
      }
      // Magnet aura ring around head
      if (s.buffs.magnet > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius + 45 + Math.sin(elapsed * 8) * 6, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw expressive face & #1 crown
      drawSnakeFace(s.x, s.y, s.radius * 1.04, s.angle, s.skin.cheek, s === kingSnake);

      // Name label above snake head
      ctx.font = `800 ${Math.max(12, Math.round(s.radius * 0.72))}px "Segoe UI", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillText(s.name, s.x + 1, s.y - s.radius - 10);
      ctx.fillStyle = s.isPlayer ? '#fde047' : '#f1f5f9';
      ctx.fillText(s.name, s.x, s.y - s.radius - 11);

      ctx.restore();
    }

    // Render explosion / boost particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Render Minimap Radar
    if (gameState === 'playing') {
      const mw = mmCanvas.width, mh = mmCanvas.height, mcx = mw * 0.5, mcy = mh * 0.5;
      const msc = (mw * 0.46) / ARENA_R;
      mmCtx.clearRect(0, 0, mw, mh);
      mmCtx.fillStyle = '#091326';
      mmCtx.beginPath(); mmCtx.arc(mcx, mcy, mw * 0.49, 0, Math.PI * 2); mmCtx.fill();

      // Big loot orbs in amber
      mmCtx.fillStyle = 'rgba(251, 191, 36, 0.7)';
      for (let i = 0; i < foods.length; i += 3) {
        if (!foods[i].isLoot) continue;
        mmCtx.fillRect(mcx + foods[i].x * msc - 1, mcy + foods[i].y * msc - 1, 2, 2);
      }
      // Enemy snakes
      for (const s of snakes) {
        if (!s.alive || s.isPlayer) continue;
        mmCtx.fillStyle = s === kingSnake ? '#fbbf24' : 'rgba(248, 113, 113, 0.85)';
        mmCtx.beginPath(); mmCtx.arc(mcx + s.x * msc, mcy + s.y * msc, s === kingSnake ? 3.5 : 2.1, 0, Math.PI * 2); mmCtx.fill();
      }
      // Player dot
      if (playerSnake && playerSnake.alive) {
        mmCtx.fillStyle = '#34d399';
        mmCtx.beginPath(); mmCtx.arc(mcx + playerSnake.x * msc, mcy + playerSnake.y * msc, 3.8, 0, Math.PI * 2); mmCtx.fill();
        mmCtx.strokeStyle = '#ffffff'; mmCtx.lineWidth = 1.4; mmCtx.stroke();
      }
    }
  }

  // =========================================================================
  // 7. INPUT & MAIN LOOP
  // =========================================================================
  window.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    pointerWorldActive = true;
  });
  window.addEventListener('mousedown', e => { if (e.button === 0) mouseDown = true; });
  window.addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; });
  window.addEventListener('touchstart', e => {
    if (e.touches[0]) { mouseX = e.touches[0].clientX; mouseY = e.touches[0].clientY; pointerWorldActive = true; }
    if (e.touches.length >= 2) mouseDown = true;
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (e.touches[0]) { mouseX = e.touches[0].clientX; mouseY = e.touches[0].clientY; pointerWorldActive = true; }
  }, { passive: true });
  window.addEventListener('touchend', e => { if (e.touches.length < 2) mouseDown = false; });

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (gameState === 'playing' && selectedMode === 'classic') {
      if ((e.code === 'ArrowUp' || e.code === 'KeyW') && gridDir.y !== 1) gridNextDir = { x: 0, y: -1 };
      if ((e.code === 'ArrowDown' || e.code === 'KeyS') && gridDir.y !== -1) gridNextDir = { x: 0, y: 1 };
      if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && gridDir.x !== 1) gridNextDir = { x: -1, y: 0 };
      if ((e.code === 'ArrowRight' || e.code === 'KeyD') && gridDir.x !== -1) gridNextDir = { x: 1, y: 0 };
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  document.getElementById('btnPlay').addEventListener('click', startGame);
  document.getElementById('btnRetry').addEventListener('click', startGame);
  document.getElementById('btnMenu').addEventListener('click', () => {
    elOver.classList.add('hidden');
    elHud.classList.add('hidden');
    elTitle.classList.remove('hidden');
    gameState = 'menu';
    initArenaWorld(true);
  });
  document.getElementById('btnMute').addEventListener('click', () => {
    document.getElementById('btnMute').textContent = sfx.toggleMute() ? '🔇' : '🔊';
  });

  // Boot animated background demo!
  initArenaWorld(true);

  // Clean cover-art capture hook (?cover=1)
  if (new URLSearchParams(window.location.search).get('cover') === '1') {
    selectedSkinIdx = 1; // Rainbow skin for vibrant cover art!
    startGame();
    if (playerSnake) {
      playerSnake.mass = 155;
      for (let k = 0; k < 20; k++) updateArena(0.03, k * 0.03);
    }
  }

  let lastT = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    const elapsed = now * 0.001;

    if (selectedMode === 'classic' && gameState === 'playing') {
      updateClassic(dt);
      renderClassic(elapsed);
    } else {
      if (gameState !== 'over') updateArena(dt, elapsed);
      renderArena(elapsed);
    }
  }
  requestAnimationFrame(loop);
})();
