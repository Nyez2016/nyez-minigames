(() => {
  'use strict';
  const A = window.NyezArcade;
  const { clamp, rand, randInt, pick, sfx } = A;

  function canvasPtr(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  }

  // 18. NEON SNAKE DX
  A.register('neon_snake', () => {
    const sh = A.createShell({ id: 'neon_snake', title: 'Neon Snake DX', genre: 'ARCADE', stat3Label: 'LENGTH', hint: 'WASD / Arrows Move • Space Turbo Dash • Eat neon apples & golden orbs!' });
    const { ctx, w, h } = sh.makeCanvas(720, 540);
    const CS = 24, COLS = w / CS, ROWS = h / CS;
    let snake, dir, nextDir, food, gold, score, dead, acc, boost = false;
    const spawnFood = () => {
      let p;
      do { p = { x: randInt(1, COLS - 2), y: randInt(1, ROWS - 2) }; } while (snake.some(s => s.x === p.x && s.y === p.y));
      return p;
    };
    const reset = () => {
      snake = [{ x: 10, y: 11 }, { x: 9, y: 11 }, { x: 8, y: 11 }, { x: 7, y: 11 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      food = spawnFood(); gold = null; score = 0; dead = false; acc = 0;
      sh.setStat1(0); sh.setStat3(snake.length); sh.hideOverlay();
    };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if ((e.code === 'KeyW' || e.code === 'ArrowUp') && dir.y !== 1) nextDir = { x: 0, y: -1 };
      if ((e.code === 'KeyS' || e.code === 'ArrowDown') && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if ((e.code === 'KeyA' || e.code === 'ArrowLeft') && dir.x !== 1) nextDir = { x: -1, y: 0 };
      if ((e.code === 'KeyD' || e.code === 'ArrowRight') && dir.x !== -1) nextDir = { x: 1, y: 0 };
      if (e.code === 'Space') boost = true;
    });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') boost = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!dead) {
        acc += dt;
        const step = boost ? 0.055 : Math.max(0.065, 0.12 - score * 0.0004);
        while (acc >= step && !dead) {
          acc -= step; dir = nextDir;
          const nh = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS };
          if (snake.some(s => s.x === nh.x && s.y === nh.y)) {
            dead = true; sfx.lose();
            sh.showOverlay('GAME OVER', `Final Score: ${score} · Length: ${snake.length}`, '▶ Slither Again', reset);
            break;
          }
          snake.unshift(nh);
          if (nh.x === food.x && nh.y === food.y) {
            score += 10; sfx.pop(560); food = spawnFood();
            if (!gold && Math.random() < 0.28) gold = { ...spawnFood(), t: 6 };
            sh.updateScore(score); sh.setStat3(snake.length);
          } else if (gold && nh.x === gold.x && nh.y === gold.y) {
            score += 40; sfx.coin(); gold = null; sh.updateScore(score); sh.setStat3(snake.length);
          } else snake.pop();
        }
        if (gold) { gold.t -= dt; if (gold.t <= 0) gold = null; }
      }
      ctx.fillStyle = '#070c18'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,232,255,0.06)'; ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += CS) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += CS) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      // Food
      ctx.shadowColor = '#ff5d7a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff5d7a';
      ctx.beginPath(); ctx.arc(food.x * CS + CS / 2, food.y * CS + CS / 2, 8, 0, Math.PI * 2); ctx.fill();
      if (gold) {
        ctx.shadowColor = '#ffd166'; ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(gold.x * CS + CS / 2, gold.y * CS + CS / 2, 9, 0, Math.PI * 2); ctx.fill();
      }
      // Snake
      snake.forEach((s, i) => {
        const f = 1 - i / Math.max(1, snake.length);
        ctx.shadowColor = i === 0 ? '#38e8ff' : '#00e08a'; ctx.shadowBlur = i === 0 ? 16 : 6;
        ctx.fillStyle = i === 0 ? '#7df9ff' : `hsl(${155 + f * 35}, 92%, ${42 + f * 18}%)`;
        ctx.fillRect(s.x * CS + 2, s.y * CS + 2, CS - 4, CS - 4);
      });
      ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    })(lt);
  });

  // 19. PRISM BREAKER (BREAKOUT / ARKANOID)
  A.register('brick_breaker', () => {
    const sh = A.createShell({ id: 'brick_breaker', title: 'Prism Breaker', genre: 'ARCADE', stat3Label: 'LIVES', hint: 'Mouse or A/D Move Paddle • Catch Multi-Ball & Wide powerups!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 560);
    let pad, balls, bricks, drops, score, lives, level, over;
    const keys = {};
    const buildLevel = (lv) => {
      bricks = [];
      const cols = 10, rows = 5 + (lv % 3), bw = 72, bh = 24;
      const colsPal = ['#ff5d7a', '#ff9f43', '#ffd166', '#00e08a', '#38e8ff', '#a78bfa'];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (lv % 2 === 0 && (r + c) % 4 === 0) continue;
        bricks.push({ x: 46 + c * (bw + 4), y: 54 + r * (bh + 6), w: bw, h: bh, hp: r === 0 ? 2 : 1, color: colsPal[r % colsPal.length] });
      }
    };
    const spawnBall = () => [{ x: pad.x + pad.w / 2, y: pad.y - 12, vx: rand(-220, 220) || 180, vy: -360, r: 8 }];
    const reset = () => {
      pad = { x: w / 2 - 62, y: h - 36, w: 124, h: 14, wideT: 0 };
      score = 0; lives = 3; level = 1; over = false; drops = [];
      buildLevel(level); balls = spawnBall();
      sh.setStat1(0); sh.setStat3(lives); sh.hideOverlay();
    };
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => { const p = canvasPtr(canvas, e); pad.x = clamp(p.x - pad.w / 2, 10, w - pad.w - 10); });
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (keys.ArrowLeft || keys.KeyA) pad.x -= 520 * dt;
        if (keys.ArrowRight || keys.KeyD) pad.x += 520 * dt;
        if (pad.wideT > 0) { pad.wideT -= dt; pad.w = pad.wideT > 0 ? 185 : 124; }
        pad.x = clamp(pad.x, 10, w - pad.w - 10);
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); sfx.bounce(320); }
          if (b.x > w - b.r) { b.x = w - b.r; b.vx = -Math.abs(b.vx); sfx.bounce(320); }
          if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); sfx.bounce(380); }
          if (b.vy > 0 && b.y + b.r >= pad.y && b.y - b.r <= pad.y + pad.h && b.x >= pad.x && b.x <= pad.x + pad.w) {
            const hit = (b.x - (pad.x + pad.w / 2)) / (pad.w / 2);
            const spd = Math.min(620, Math.hypot(b.vx, b.vy) + 12);
            const ang = -Math.PI / 2 + hit * 1.05;
            b.vx = Math.cos(ang) * spd; b.vy = Math.sin(ang) * spd; sfx.bounce(480);
          }
          for (let j = bricks.length - 1; j >= 0; j--) {
            const br = bricks[j];
            if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
              b.vy = -b.vy; br.hp--; sfx.pop(620);
              if (br.hp <= 0) {
                score += 20; sh.updateScore(score);
                if (Math.random() < 0.16) drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: Math.random() < 0.5 ? 'multi' : 'wide' });
                bricks.splice(j, 1);
              }
              break;
            }
          }
          if (b.y > h + 20) balls.splice(i, 1);
        }
        if (balls.length === 0) {
          lives--; sh.setStat3(lives);
          if (lives <= 0) { over = true; sfx.lose(); sh.showOverlay('GAME OVER', `Score: ${score} · Stage ${level}`, '▶ Play Again', reset); }
          else { sfx.boom(); balls = spawnBall(); }
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i]; d.y += 190 * dt;
          if (d.y >= pad.y && d.y <= pad.y + 20 && d.x >= pad.x && d.x <= pad.x + pad.w) {
            sfx.coin();
            if (d.kind === 'wide') { pad.wideT = 10; pad.w = 185; }
            else if (balls[0]) balls.push({ ...balls[0], vx: -balls[0].vx }, { ...balls[0], vx: balls[0].vx * 0.65, vy: -Math.abs(balls[0].vy) });
            drops.splice(i, 1);
          } else if (d.y > h) drops.splice(i, 1);
        }
        if (bricks.length === 0) { level++; sfx.win(); buildLevel(level); balls = spawnBall(); }
      }
      ctx.fillStyle = '#070b15'; ctx.fillRect(0, 0, w, h);
      bricks.forEach(br => {
        ctx.fillStyle = br.color; ctx.fillRect(br.x, br.y, br.w, br.h);
        if (br.hp > 1) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(br.x + 2, br.y + 2, br.w - 4, br.h - 4); }
      });
      drops.forEach(d => {
        ctx.fillStyle = d.kind === 'multi' ? '#38e8ff' : '#ffd166';
        ctx.beginPath(); ctx.arc(d.x, d.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05101a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(d.kind === 'multi' ? '×3' : 'W', d.x, d.y + 4);
      });
      ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 14; ctx.fillStyle = '#38e8ff';
      ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
      ctx.fillStyle = '#ffffff';
      balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    })(lt);
  });

  // 20. GALACTIC ARMADA (SPACE INVADERS)
  A.register('space_invaders', () => {
    const sh = A.createShell({ id: 'space_invaders', title: 'Galactic Armada', genre: 'ARCADE SHOOTER', stat3Label: 'WAVE', hint: 'A/D or Arrows Move • Space Fire • Clear alien waves before they land!' });
    const { ctx, w, h } = sh.makeCanvas(800, 560);
    let px, bullets, eBullets, aliens, dir, wave, score, lives, cd, eCd, over;
    const keys = {};
    const spawnWave = (wv) => {
      aliens = [];
      const cols = 10, rows = 4;
      const colors = ['#ff5d7a', '#ff9f43', '#38e8ff', '#00e08a'];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        aliens.push({ x: 90 + c * 62, y: 65 + r * 44, w: 34, h: 24, color: colors[r], pts: (4 - r) * 15 });
      }
      dir = 1;
    };
    const reset = () => {
      px = w / 2; bullets = []; eBullets = []; wave = 1; score = 0; lives = 3; cd = 0; eCd = 0.8; over = false;
      spawnWave(wave); sh.setStat1(0); sh.setStat3(wave); sh.hideOverlay();
    };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['Space', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (keys.ArrowLeft || keys.KeyA) px -= 380 * dt;
        if (keys.ArrowRight || keys.KeyD) px += 380 * dt;
        px = clamp(px, 32, w - 32);
        cd -= dt;
        if ((keys.Space || keys.ArrowUp || keys.KeyW) && cd <= 0) { bullets.push({ x: px, y: h - 54 }); cd = 0.22; sfx.laser(); }
        const spd = (55 + wave * 16) * (1 + (40 - aliens.length) * 0.03);
        let hitEdge = false;
        aliens.forEach(a => { a.x += dir * spd * dt; if (a.x < 28 || a.x + a.w > w - 28) hitEdge = true; });
        if (hitEdge) { dir = -dir; aliens.forEach(a => { a.y += 22; if (a.y + a.h >= h - 66) { over = true; sfx.lose(); sh.showOverlay('INVASION!', `Final Score: ${score} · Wave ${wave}`, '▶ Defend Again', reset); } }); }
        eCd -= dt;
        if (eCd <= 0 && aliens.length > 0) {
          const shooter = pick(aliens);
          eBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h });
          eCd = Math.max(0.28, 0.95 - wave * 0.08);
        }
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.y -= 560 * dt;
          if (b.y < 0) { bullets.splice(i, 1); continue; }
          for (let j = aliens.length - 1; j >= 0; j--) {
            const a = aliens[j];
            if (b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h) {
              score += a.pts; sh.updateScore(score); aliens.splice(j, 1); bullets.splice(i, 1); sfx.pop(480); break;
            }
          }
        }
        for (let i = eBullets.length - 1; i >= 0; i--) {
          const eb = eBullets[i]; eb.y += 280 * dt;
          if (eb.y > h) { eBullets.splice(i, 1); continue; }
          if (Math.abs(eb.x - px) < 22 && Math.abs(eb.y - (h - 38)) < 16) {
            eBullets.splice(i, 1); lives--; sfx.boom();
            if (lives <= 0) { over = true; sfx.lose(); sh.showOverlay('SHIP DESTROYED', `Score: ${score} · Wave ${wave}`, '▶ Play Again', reset); }
          }
        }
        if (aliens.length === 0) { wave++; sh.setStat3(wave); sfx.win(); spawnWave(wave); }
      }
      ctx.fillStyle = '#060a14'; ctx.fillRect(0, 0, w, h);
      aliens.forEach(a => {
        ctx.fillStyle = a.color; ctx.fillRect(a.x, a.y, a.w, a.h);
        ctx.fillStyle = '#060a14'; ctx.fillRect(a.x + 7, a.y + 7, 6, 6); ctx.fillRect(a.x + a.w - 13, a.y + 7, 6, 6);
      });
      ctx.fillStyle = '#38e8ff';
      ctx.beginPath(); ctx.moveTo(px, h - 54); ctx.lineTo(px - 22, h - 26); ctx.lineTo(px + 22, h - 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; bullets.forEach(b => ctx.fillRect(b.x - 2, b.y - 10, 4, 14));
      ctx.fillStyle = '#ff5d7a'; eBullets.forEach(b => ctx.fillRect(b.x - 2.5, b.y, 5, 12));
      ctx.fillStyle = '#98abc9'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(`LIVES: ${'♥ '.repeat(Math.max(0, lives))}`, 18, h - 10);
      requestAnimationFrame(loop);
    })(lt);
  });

  // 21. HYPER ASTEROIDS
  A.register('asteroid_blaster', () => {
    const sh = A.createShell({ id: 'asteroid_blaster', title: 'Hyper Asteroids', genre: 'SPACE ARCADE', stat3Label: 'WAVE', hint: 'A/D Rotate • W Thrust • Space Fire • Split glowing space boulders!' });
    const { ctx, w, h } = sh.makeCanvas(820, 560);
    let ship, rocks, bullets, wave, score, inv, cd, over;
    const keys = {};
    const spawnRocks = (n) => {
      rocks = [];
      for (let i = 0; i < n; i++) {
        let rx, ry;
        do { rx = rand(0, w); ry = rand(0, h); } while (Math.hypot(rx - ship.x, ry - ship.y) < 150);
        const a = rand(0, Math.PI * 2), spd = rand(45, 95);
        rocks.push({ x: rx, y: ry, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 34, tier: 3 });
      }
    };
    const reset = () => {
      ship = { x: w / 2, y: h / 2, vx: 0, vy: 0, a: -Math.PI / 2 };
      bullets = []; wave = 1; score = 0; inv = 1.5; cd = 0; over = false;
      spawnRocks(5); sh.setStat1(0); sh.setStat3(1); sh.hideOverlay();
    };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (keys.ArrowLeft || keys.KeyA) ship.a -= 3.8 * dt;
        if (keys.ArrowRight || keys.KeyD) ship.a += 3.8 * dt;
        if (keys.ArrowUp || keys.KeyW) { ship.vx += Math.cos(ship.a) * 320 * dt; ship.vy += Math.sin(ship.a) * 320 * dt; }
        ship.vx *= Math.exp(-0.55 * dt); ship.vy *= Math.exp(-0.55 * dt);
        ship.x = (ship.x + ship.vx * dt + w) % w; ship.y = (ship.y + ship.vy * dt + h) % h;
        cd -= dt; inv = Math.max(0, inv - dt);
        if (keys.Space && cd <= 0) {
          bullets.push({ x: ship.x + Math.cos(ship.a) * 16, y: ship.y + Math.sin(ship.a) * 16, vx: Math.cos(ship.a) * 520 + ship.vx * 0.3, vy: Math.sin(ship.a) * 520 + ship.vy * 0.3, life: 1.1 });
          cd = 0.2; sfx.laser();
        }
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.x = (b.x + b.vx * dt + w) % w; b.y = (b.y + b.vy * dt + h) % h; b.life -= dt;
          if (b.life <= 0) { bullets.splice(i, 1); continue; }
          for (let j = rocks.length - 1; j >= 0; j--) {
            const r = rocks[j];
            if (Math.hypot(b.x - r.x, b.y - r.y) < r.r) {
              score += (4 - r.tier) * 25; sh.updateScore(score); sfx.boom();
              if (r.tier > 1) {
                for (let k = 0; k < 2; k++) {
                  const ang = rand(0, Math.PI * 2), sp = rand(75, 145);
                  rocks.push({ x: r.x, y: r.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: r.r * 0.62, tier: r.tier - 1 });
                }
              }
              rocks.splice(j, 1); bullets.splice(i, 1); break;
            }
          }
        }
        rocks.forEach(r => {
          r.x = (r.x + r.vx * dt + w) % w; r.y = (r.y + r.vy * dt + h) % h;
          if (inv <= 0 && Math.hypot(ship.x - r.x, ship.y - r.y) < r.r + 10) {
            over = true; sfx.lose(); sh.showOverlay('HULL BREACHED', `Score: ${score} · Wave ${wave}`, '▶ Launch Again', reset);
          }
        });
        if (rocks.length === 0) { wave++; sh.setStat3(wave); inv = 1.2; sfx.win(); spawnRocks(4 + wave); }
      }
      ctx.fillStyle = '#050812'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2.2;
      rocks.forEach(r => { ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = '#ffd166'; bullets.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill(); });
      ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.a);
      ctx.strokeStyle = inv > 0 ? '#ffd166' : '#38e8ff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -10); ctx.lineTo(-7, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.stroke();
      ctx.restore();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 22. CYBER FLAPPY
  A.register('flappy_cyber', () => {
    const sh = A.createShell({ id: 'flappy_cyber', title: 'Cyber Flappy', genre: 'REFLEX ARCADE', hideStat3: true, hint: 'Click or Space to Boost Drone through neon laser gates!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(760, 520);
    let y, vy, pipes, score, started, over;
    const reset = () => { y = h / 2; vy = 0; pipes = []; score = 0; started = false; over = false; sh.setStat1(0); sh.hideOverlay(); };
    const flap = () => { if (over) return; started = true; vy = -335; sfx.pop(580); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', flap);
    window.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); flap(); } });
    reset();
    let lt = performance.now(), spawnT = 0;
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (started && !over) {
        vy += 940 * dt; y += vy * dt;
        spawnT -= dt;
        if (spawnT <= 0) { spawnT = 1.45; pipes.push({ x: w + 40, gapY: rand(120, h - 120), gap: 136, scored: false }); }
        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i]; p.x -= 235 * dt;
          if (!p.scored && p.x + 28 < 180) { p.scored = true; score++; sh.updateScore(score); sfx.coin(); }
          if (Math.abs(180 - p.x) < 38 && (y - 14 < p.gapY - p.gap / 2 || y + 14 > p.gapY + p.gap / 2)) {
            over = true; sfx.lose(); sh.showOverlay('CRASHED!', `Gates Cleared: ${score}`, '▶ Fly Again', reset);
          }
          if (p.x < -60) pipes.splice(i, 1);
        }
        if (y < 14 || y > h - 14) { over = true; sfx.lose(); sh.showOverlay('CRASHED!', `Gates Cleared: ${score}`, '▶ Fly Again', reset); }
      }
      ctx.fillStyle = '#071122'; ctx.fillRect(0, 0, w, h);
      pipes.forEach(p => {
        ctx.fillStyle = '#ff2a85';
        ctx.fillRect(p.x - 28, 0, 56, p.gapY - p.gap / 2);
        ctx.fillRect(p.x - 28, p.gapY + p.gap / 2, 56, h);
      });
      ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 16; ctx.fillStyle = '#38e8ff';
      ctx.beginPath(); ctx.arc(180, y, 15, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      if (!started) { ctx.fillStyle = '#e6f5ff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', w / 2, h / 2 - 50); }
      requestAnimationFrame(loop);
    })(lt);
  });

  // 23. LASER REX RUN (ENDLESS RUNNER)
  A.register('dino_runner', () => {
    const sh = A.createShell({ id: 'dino_runner', title: 'Laser Rex Run', genre: 'ENDLESS RUNNER', stat3Label: 'SPEED', hint: 'Space / W / Up Jump • S / Down Duck • Dodge cacti & drones!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 400);
    const GY = 320;
    let py, pvy, duck, obs, dist, spd, spawnT, over;
    const keys = {};
    const reset = () => { py = GY; pvy = 0; duck = false; obs = []; dist = 0; spd = 340; spawnT = 1.0; over = false; sh.setStat1(0); sh.setStat3('1.0×'); sh.hideOverlay(); };
    const jump = () => { if (!over && py >= GY - 1) { pvy = -590; sfx.pop(520); } };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', jump);
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) e.preventDefault();
      keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') jump();
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        duck = Boolean(keys.ArrowDown || keys.KeyS);
        pvy += (duck ? 2600 : 1650) * dt; py = Math.min(GY, py + pvy * dt);
        if (py >= GY) pvy = 0;
        spd = Math.min(760, spd + 14 * dt); dist += spd * dt * 0.05;
        sh.updateScore(Math.floor(dist)); sh.setStat3(`${(spd / 340).toFixed(1)}×`);
        spawnT -= dt;
        if (spawnT <= 0) {
          const fly = dist > 80 && Math.random() < 0.35;
          obs.push({ x: w + 30, y: fly ? GY - 56 : GY, w: fly ? 42 : randInt(24, 38), h: fly ? 24 : randInt(38, 56), fly });
          spawnT = rand(0.75, 1.45) * (340 / spd);
        }
        const ph = duck ? 26 : 48;
        for (let i = obs.length - 1; i >= 0; i--) {
          const o = obs[i]; o.x -= spd * dt;
          if (120 + 18 > o.x && 120 - 16 < o.x + o.w && py > o.y - o.h && py - ph < o.y) {
            over = true; sfx.lose(); sh.showOverlay('WIPEOUT!', `Distance: ${Math.floor(dist)}m`, '▶ Run Again', reset);
          }
          if (o.x < -60) obs.splice(i, 1);
        }
      }
      ctx.fillStyle = '#090e1b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GY); ctx.lineTo(w, GY); ctx.stroke();
      const ph = duck ? 26 : 48;
      ctx.fillStyle = '#00e08a'; ctx.fillRect(104, py - ph, 34, ph);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(126, py - ph + 8, 6, 6);
      obs.forEach(o => { ctx.fillStyle = o.fly ? '#ffd166' : '#ff5d7a'; ctx.fillRect(o.x, o.y - o.h, o.w, o.h); });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 24. VOLT CHOMP (PAC-MAZE)
  A.register('pac_maze', () => {
    const sh = A.createShell({ id: 'pac_maze', title: 'Volt Chomp', genre: 'MAZE ARCADE', stat3Label: 'PELLETS', hint: 'WASD / Arrows Navigate • Grab Cyan Power Orbs to chomp ghosts!' });
    const { ctx, w, h } = sh.makeCanvas(624, 576);
    const MAP = [
      '###################',
      '#o.......#.......o#',
      '#.##.###.#.###.##.#',
      '#.................#',
      '#.##.#.#####.#.##.#',
      '#....#...#...#....#',
      '####.### # ###.####',
      '   #.#       #.#   ',
      '####.# ## ## #.####',
      '    .  #   #  .    ',
      '####.# ##### #.####',
      '   #.#       #.#   ',
      '####.# ##### #.####',
      '#........#........#',
      '#.##.###.#.###.##.#',
      '#o.#.....P.....#.o#',
      '##.#.#.#####.#.#.##',
      '#....#...#...#....#',
      '###################',
    ];
    const T = 32, ROWS = MAP.length, COLS = MAP[0].length;
    let grid, pl, ghosts, score, powerT, over, pelletsLeft;
    const isWall = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r][c] === '#';
    const reset = () => {
      grid = MAP.map(r => r.split('')); pelletsLeft = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '.' || grid[r][c] === 'o') pelletsLeft++;
        if (grid[r][c] === 'P') { pl = { x: c, y: r, dx: 0, dy: 0, ndx: 1, ndy: 0 }; grid[r][c] = ' '; }
      }
      ghosts = [
        { x: 9, y: 8, dx: 1, dy: 0, color: '#ff5d7a' },
        { x: 8, y: 9, dx: 0, dy: -1, color: '#38e8ff' },
        { x: 10, y: 9, dx: 0, dy: -1, color: '#ffd166' },
        { x: 9, y: 7, dx: -1, dy: 0, color: '#c084fc' },
      ];
      score = 0; powerT = 0; over = false; sh.setStat1(0); sh.setStat3(pelletsLeft); sh.hideOverlay();
    };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { pl.ndx = 0; pl.ndy = -1; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { pl.ndx = 0; pl.ndy = 1; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { pl.ndx = -1; pl.ndy = 0; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { pl.ndx = 1; pl.ndy = 0; }
    });
    reset();
    let lt = performance.now(), acc = 0, gAcc = 0;
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (powerT > 0) powerT = Math.max(0, powerT - dt);
        acc += dt; gAcc += dt;
        if (acc >= 0.14) {
          acc -= 0.14;
          const nc = (pl.x + pl.ndx + COLS) % COLS, nr = pl.y + pl.ndy;
          if (!isWall(nc, nr)) { pl.dx = pl.ndx; pl.dy = pl.ndy; }
          const tx = (pl.x + pl.dx + COLS) % COLS, ty = pl.y + pl.dy;
          if (!isWall(tx, ty)) { pl.x = tx; pl.y = ty; }
          const cell = grid[pl.y][pl.x];
          if (cell === '.' || cell === 'o') {
            grid[pl.y][pl.x] = ' '; pelletsLeft--; score += cell === 'o' ? 50 : 10;
            if (cell === 'o') { powerT = 7; sfx.coin(); } else sfx.pop(480);
            sh.updateScore(score); sh.setStat3(pelletsLeft);
            if (pelletsLeft <= 0) { over = true; sfx.win(); sh.showOverlay('MAZE CLEARED!', `Score: ${score}`, '▶ Play Again', reset); }
          }
        }
        if (gAcc >= 0.19) {
          gAcc -= 0.19;
          ghosts.forEach(g => {
            const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }].filter(d => !isWall((g.x + d.x + COLS) % COLS, g.y + d.y) && !(d.x === -g.dx && d.y === -g.dy));
            const pickD = dirs.length ? pick(dirs) : { x: -g.dx, y: -g.dy };
            g.dx = pickD.x; g.dy = pickD.y; g.x = (g.x + g.dx + COLS) % COLS; g.y = clamp(g.y + g.dy, 1, ROWS - 2);
          });
        }
        ghosts.forEach(g => {
          if (g.x === pl.x && g.y === pl.y) {
            if (powerT > 0) { score += 150; sh.updateScore(score); sfx.coin(); g.x = 9; g.y = 9; }
            else { over = true; sfx.lose(); sh.showOverlay('ZAPPED!', `Score: ${score}`, '▶ Retry Maze', reset); }
          }
        });
      }
      ctx.fillStyle = '#060a14'; ctx.fillRect(0, 0, w, h);
      const ox = (w - COLS * T) / 2, oy = (h - ROWS * T) / 2;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const ch = grid[r][c], x = ox + c * T, y = oy + r * T;
        if (ch === '#') { ctx.fillStyle = '#1b3568'; ctx.fillRect(x + 2, y + 2, T - 4, T - 4); }
        else if (ch === '.') { ctx.fillStyle = '#ffe599'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2, 3.2, 0, Math.PI * 2); ctx.fill(); }
        else if (ch === 'o') { ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(x + T / 2, y + T / 2, 7.5, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(ox + pl.x * T + T / 2, oy + pl.y * T + T / 2, 12, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(ox + pl.x * T + T / 2, oy + pl.y * T + T / 2); ctx.fill();
      ghosts.forEach(g => {
        ctx.fillStyle = powerT > 0 ? '#2563eb' : g.color;
        ctx.beginPath(); ctx.arc(ox + g.x * T + T / 2, oy + g.y * T + T / 2, 12, 0, Math.PI * 2); ctx.fill();
      });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 25. NEON HOPPER (FROGGER)
  A.register('frogger_highway', () => {
    const sh = A.createShell({ id: 'frogger_highway', title: 'Neon Hopper', genre: 'ARCADE CLASSIC', stat3Label: 'STAGE', hint: 'WASD / Arrows Hop • Dodge neon traffic, ride river logs & reach top!' });
    const { ctx, w, h } = sh.makeCanvas(720, 560);
    const ROWS = 10, RH = h / ROWS;
    let fx, fy, lanes, score, stage, over;
    const makeLanes = (st) => {
      lanes = [];
      for (let r = 1; r <= 8; r++) {
        const isRiver = r <= 4;
        const dir = r % 2 === 0 ? 1 : -1;
        const spd = (75 + r * 14 + st * 18) * dir;
        const items = [];
        const cnt = isRiver ? 3 : 3 + (r % 2);
        for (let i = 0; i < cnt; i++) items.push({ x: (w / cnt) * i + rand(0, 40), w: isRiver ? 130 : 72 });
        lanes.push({ r, isRiver, spd, items, color: isRiver ? '#92400e' : pick(['#ff5d7a', '#ffd166', '#38e8ff', '#a78bfa']) });
      }
    };
    const reset = () => { fx = w / 2; fy = 9; score = 0; stage = 1; over = false; makeLanes(stage); sh.setStat1(0); sh.setStat3(stage); sh.hideOverlay(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (over) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { fy = Math.max(0, fy - 1); score += 10; sh.updateScore(score); sfx.pop(560); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { fy = Math.min(9, fy + 1); sfx.pop(420); }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { fx = clamp(fx - 56, 24, w - 24); sfx.pop(480); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { fx = clamp(fx + 56, 24, w - 24); sfx.pop(480); }
      if (fy === 0) { score += 120; stage++; sh.updateScore(score); sh.setStat3(stage); sfx.win(); fy = 9; fx = w / 2; makeLanes(stage); }
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        let onLog = false;
        lanes.forEach(l => {
          l.items.forEach(it => {
            it.x += l.spd * dt;
            if (l.spd > 0 && it.x > w + 20) it.x = -it.w - 20;
            if (l.spd < 0 && it.x + it.w < -20) it.x = w + 20;
            if (fy === l.r && fx + 12 > it.x && fx - 12 < it.x + it.w) {
              if (l.isRiver) { onLog = true; fx = clamp(fx + l.spd * dt, 16, w - 16); }
              else { over = true; sfx.lose(); sh.showOverlay('SPLAT!', `Score: ${score} · Stage ${stage}`, '▶ Hop Again', reset); }
            }
          });
        });
        if (fy >= 1 && fy <= 4 && !onLog) { over = true; sfx.lose(); sh.showOverlay('SPLASH!', `Score: ${score} · Stage ${stage}`, '▶ Hop Again', reset); }
      }
      ctx.fillStyle = '#0c1f17'; ctx.fillRect(0, 0, w, RH);
      ctx.fillStyle = '#092242'; ctx.fillRect(0, RH, w, RH * 4);
      ctx.fillStyle = '#141a2b'; ctx.fillRect(0, RH * 5, w, RH * 4);
      ctx.fillStyle = '#0c1f17'; ctx.fillRect(0, RH * 9, w, RH);
      lanes.forEach(l => {
        ctx.fillStyle = l.color;
        l.items.forEach(it => ctx.fillRect(it.x, l.r * RH + 8, it.w, RH - 16));
      });
      ctx.fillStyle = '#00e08a'; ctx.shadowColor = '#00e08a'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(fx, fy * RH + RH / 2, 16, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    })(lt);
  });

  // 26. HYPER PONG
  A.register('pong_cyber', () => {
    const sh = A.createShell({ id: 'pong_cyber', title: 'Hyper Pong', genre: 'SPORTS ARCADE', stat1Label: 'YOU', stat2Label: 'BEST WINS', stat3Label: 'AI', hint: 'Mouse or W/S Move Paddle • First to 7 points wins!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let py, ay, ball, pScore, aScore, wins = sh.store.getBest('pong_cyber', 0), over;
    const keys = {};
    const serve = (dir) => { ball = { x: w / 2, y: h / 2, vx: dir * 390, vy: rand(-180, 180) }; };
    const reset = () => { py = h / 2 - 48; ay = h / 2 - 48; pScore = 0; aScore = 0; over = false; serve(1); sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => { py = clamp(canvasPtr(canvas, e).y - 48, 12, h - 108); });
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (keys.KeyW || keys.ArrowUp) py = clamp(py - 460 * dt, 12, h - 108);
        if (keys.KeyS || keys.ArrowDown) py = clamp(py + 460 * dt, 12, h - 108);
        const target = ball.y - 48;
        ay = clamp(ay + clamp(target - ay, -330 * dt, 330 * dt), 12, h - 108);
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.y < 10 || ball.y > h - 10) { ball.vy = -ball.vy; ball.y = clamp(ball.y, 10, h - 10); sfx.bounce(360); }
        if (ball.vx < 0 && ball.x < 42 && ball.x > 22 && ball.y > py && ball.y < py + 96) {
          const hit = (ball.y - (py + 48)) / 48; ball.vx = Math.min(720, Math.abs(ball.vx) * 1.07); ball.vy = hit * 420; sfx.bounce(540);
        }
        if (ball.vx > 0 && ball.x > w - 42 && ball.x < w - 22 && ball.y > ay && ball.y < ay + 96) {
          const hit = (ball.y - (ay + 48)) / 48; ball.vx = -Math.min(720, Math.abs(ball.vx) * 1.06); ball.vy = hit * 390; sfx.bounce(440);
        }
        if (ball.x < 0) { aScore++; sh.setStat3(aScore); sfx.boom(); if (aScore >= 7) { over = true; sfx.lose(); sh.showOverlay('AI WINS', `${pScore} – ${aScore}`, '▶ Rematch', reset); } else serve(1); }
        if (ball.x > w) { pScore++; sh.setStat1(pScore); sfx.coin(); if (pScore >= 7) { over = true; wins++; sh.store.setBest('pong_cyber', wins); sh.setStat2(wins); sfx.win(); sh.showOverlay('VICTORY!', `${pScore} – ${aScore}`, '▶ Play Again', reset); } else serve(-1); }
      }
      ctx.fillStyle = '#070c18'; ctx.fillRect(0, 0, w, h);
      ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.shadowBlur = 14; ctx.shadowColor = '#38e8ff'; ctx.fillStyle = '#38e8ff'; ctx.fillRect(24, py, 14, 96);
      ctx.shadowColor = '#ff5d7a'; ctx.fillStyle = '#ff5d7a'; ctx.fillRect(w - 38, ay, 14, 96);
      ctx.shadowColor = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    })(lt);
  });

  // 27. SKY DOME DEFENSE (MISSILE COMMAND)
  A.register('missile_shield', () => {
    const sh = A.createShell({ id: 'missile_shield', title: 'Sky Dome Defense', genre: 'DEFENSE ARCADE', stat3Label: 'CITIES', hint: 'Click anywhere in the sky to fire interceptor flak bursts!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 540);
    let cities, meteors, shots, blasts, score, spawnT, over;
    const reset = () => {
      cities = [110, 230, 350, 490, 610, 730].map(x => ({ x, alive: true }));
      meteors = []; shots = []; blasts = []; score = 0; spawnT = 0.6; over = false;
      sh.setStat1(0); sh.setStat3(6); sh.hideOverlay();
    };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const p = canvasPtr(canvas, e);
      shots.push({ sx: w / 2, sy: h - 22, x: w / 2, y: h - 22, tx: p.x, ty: p.y, t: 0 });
      sfx.laser();
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        spawnT -= dt;
        if (spawnT <= 0) {
          const alive = cities.filter(c => c.alive);
          const tgt = alive.length ? pick(alive).x : w / 2;
          const sx = rand(40, w - 40);
          meteors.push({ sx, sy: 0, x: sx, y: 0, tx: tgt, ty: h - 24, t: 0, spd: rand(0.14, 0.24) + score * 0.00015 });
          spawnT = Math.max(0.42, 1.35 - score * 0.0012);
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.t += dt * 2.6;
          s.x = s.sx + (s.tx - s.sx) * Math.min(1, s.t); s.y = s.sy + (s.ty - s.sy) * Math.min(1, s.t);
          if (s.t >= 1) { blasts.push({ x: s.tx, y: s.ty, r: 8, maxR: 56, t: 0 }); sfx.boom(); shots.splice(i, 1); }
        }
        for (let i = blasts.length - 1; i >= 0; i--) {
          const b = blasts[i]; b.t += dt * 1.9; b.r = Math.sin(Math.min(1, b.t) * Math.PI) * b.maxR;
          if (b.t >= 1) blasts.splice(i, 1);
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]; m.t += dt * m.spd;
          m.x = m.sx + (m.tx - m.sx) * m.t; m.y = m.sy + (m.ty - m.sy) * m.t;
          if (blasts.some(b => Math.hypot(b.x - m.x, b.y - m.y) < b.r + 6)) {
            score += 25; sh.updateScore(score); blasts.push({ x: m.x, y: m.y, r: 6, maxR: 36, t: 0 }); meteors.splice(i, 1); sfx.pop(660); continue;
          }
          if (m.t >= 1) {
            const hitCity = cities.find(c => c.alive && Math.abs(c.x - m.tx) < 35);
            if (hitCity) hitCity.alive = false;
            blasts.push({ x: m.x, y: m.y, r: 10, maxR: 48, t: 0 }); sfx.boom(); meteors.splice(i, 1);
            const left = cities.filter(c => c.alive).length; sh.setStat3(left);
            if (left === 0) { over = true; sfx.lose(); sh.showOverlay('CITIES LOST', `Intercept Score: ${score}`, '▶ Defend Again', reset); }
          }
        }
      }
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#18253d'; ctx.fillRect(0, h - 24, w, 24);
      cities.forEach(c => { if (c.alive) { ctx.fillStyle = '#38e8ff'; ctx.fillRect(c.x - 18, h - 44, 36, 20); ctx.fillRect(c.x - 8, h - 54, 16, 10); } });
      ctx.strokeStyle = '#ff5d7a'; ctx.lineWidth = 2;
      meteors.forEach(m => { ctx.beginPath(); ctx.moveTo(m.sx, m.sy); ctx.lineTo(m.x, m.y); ctx.stroke(); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = '#00e08a';
      shots.forEach(s => { ctx.beginPath(); ctx.moveTo(s.sx, s.sy); ctx.lineTo(s.x, s.y); ctx.stroke(); });
      blasts.forEach(b => { ctx.fillStyle = 'rgba(255,209,102,0.55)'; ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(0, b.r), 0, Math.PI * 2); ctx.fill(); });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 28. BOT BOPPER (WHACK-A-MOLE)
  A.register('whack_a_bot', () => {
    const sh = A.createShell({ id: 'whack_a_bot', title: 'Bot Bopper', genre: 'REFLEX ARCADE', stat3Label: 'TIME', hint: 'Click popping Cyber Bots fast • Golden bots = +30 • Avoid Red Bombs!' });
    const dom = sh.makeDomStage();
    let score, timeLeft, cells = [], timers = [], loopId = null;
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,120px);gap:14px;';
    for (let i = 0; i < 9; i++) {
      const btn = document.createElement('button');
      btn.style.cssText = 'height:110px;border-radius:18px;border:2px solid rgba(130,185,255,0.25);background:#121a2d;font-size:2.4rem;cursor:pointer;transition:transform 0.1s,background 0.12s;';
      btn.dataset.kind = '';
      btn.onclick = () => {
        const k = btn.dataset.kind;
        if (!k || timeLeft <= 0) return;
        btn.dataset.kind = ''; btn.textContent = ''; btn.style.background = '#121a2d';
        if (k === 'bot') { score += 10; sfx.pop(620); }
        else if (k === 'gold') { score += 30; sfx.coin(); }
        else { score = Math.max(0, score - 25); sfx.boom(); }
        sh.updateScore(score);
      };
      cells.push(btn); grid.appendChild(btn);
    }
    dom.appendChild(grid);
    const reset = () => {
      if (loopId) clearInterval(loopId);
      score = 0; timeLeft = 35; sh.setStat1(0); sh.setStat3('35s'); sh.hideOverlay();
      cells.forEach(c => { c.dataset.kind = ''; c.textContent = ''; c.style.background = '#121a2d'; });
      loopId = setInterval(() => {
        timeLeft--; sh.setStat3(`${timeLeft}s`);
        if (timeLeft <= 0) { clearInterval(loopId); sfx.win(); sh.showOverlay("TIME'S UP!", `Total Bop Score: ${score}`, '▶ Bop Again', reset); return; }
        const empty = cells.filter(c => !c.dataset.kind);
        if (empty.length) {
          const c = pick(empty);
          const r = Math.random();
          const k = r < 0.16 ? 'bomb' : r < 0.34 ? 'gold' : 'bot';
          c.dataset.kind = k;
          c.textContent = k === 'gold' ? '🤖✨' : k === 'bomb' ? '💣' : '🤖';
          c.style.background = k === 'gold' ? '#4a3a10' : k === 'bomb' ? '#451220' : '#10374c';
          setTimeout(() => { if (c.dataset.kind === k) { c.dataset.kind = ''; c.textContent = ''; c.style.background = '#121a2d'; } }, 850);
        }
      }, 650);
    };
    sh.onRestart = reset;
    reset();
  });

  // 29. KATANA SLICE (FRUIT NINJA)
  A.register('fruit_slicer', () => {
    const sh = A.createShell({ id: 'fruit_slicer', title: 'Katana Slice', genre: 'ACTION ARCADE', stat3Label: 'LIVES', hint: 'Hold & Swipe Mouse across flying fruit • Never slice Red Bombs!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 540);
    let items, trail, score, lives, slicing, spawnT, over;
    const reset = () => { items = []; trail = []; score = 0; lives = 3; slicing = false; spawnT = 0.5; over = false; sh.setStat1(0); sh.setStat3(3); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => { slicing = true; trail = [canvasPtr(canvas, e)]; });
    canvas.addEventListener('pointermove', (e) => { if (slicing) { trail.push(canvasPtr(canvas, e)); if (trail.length > 14) trail.shift(); } });
    window.addEventListener('pointerup', () => { slicing = false; trail = []; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        spawnT -= dt;
        if (spawnT <= 0) {
          const n = randInt(1, 3);
          for (let i = 0; i < n; i++) {
            const bomb = Math.random() < 0.16;
            items.push({ x: rand(120, w - 120), y: h + 20, vx: rand(-140, 140), vy: rand(-680, -540), r: 26, bomb, color: bomb ? '#1e293b' : pick(['#ff5d7a', '#00e08a', '#ffd166', '#ff9f43', '#c084fc']) });
          }
          spawnT = rand(0.9, 1.5);
        }
        const tip = trail[trail.length - 1];
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i]; it.vy += 680 * dt; it.x += it.vx * dt; it.y += it.vy * dt;
          if (slicing && tip && Math.hypot(tip.x - it.x, tip.y - it.y) < it.r + 12) {
            if (it.bomb) { over = true; sfx.boom(); sh.showOverlay('BOMB SLICED!', `Score: ${score}`, '▶ Slice Again', reset); break; }
            score += 15; sh.updateScore(score); sfx.pop(720); items.splice(i, 1); continue;
          }
          if (it.y > h + 50 && it.vy > 0) {
            if (!it.bomb) { lives--; sh.setStat3(lives); if (lives <= 0) { over = true; sfx.lose(); sh.showOverlay('OUT OF LIVES', `Score: ${score}`, '▶ Slice Again', reset); } }
            items.splice(i, 1);
          }
        }
      }
      ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, w, h);
      items.forEach(it => {
        ctx.fillStyle = it.color; ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fill();
        if (it.bomb) { ctx.strokeStyle = '#ff5d7a'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#ff5d7a'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💣', it.x, it.y + 6); }
      });
      if (trail.length > 1) {
        ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
        trail.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
      }
      requestAnimationFrame(loop);
    })(lt);
  });

  // 30. SIEGE CANNON (ANGRY PHYSICS ARTILLERY)
  A.register('cannon_blaster', () => {
    const sh = A.createShell({ id: 'cannon_blaster', title: 'Siege Cannon', genre: 'PHYSICS ARCADE', stat3Label: 'SHOTS', hint: 'Drag back from the cannon to aim & fire shells at the fortress targets!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(860, 520);
    const CX = 110, CY = h - 74;
    let targets, shells, shotsLeft, level, score, dragging, curPtr;
    const buildFort = (lv) => {
      targets = [];
      const cols = 2 + (lv % 3);
      for (let c = 0; c < cols; c++) for (let r = 0; r < 3; r++) {
        targets.push({ x: 540 + c * 68, y: h - 62 - r * 52, w: 46, h: 46, alive: true, core: r === 2 });
      }
      shotsLeft = 5; shells = []; sh.setStat3(shotsLeft);
    };
    const reset = () => { level = 1; score = 0; dragging = false; buildFort(level); sh.setStat1(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => { if (shotsLeft > 0) { dragging = true; curPtr = canvasPtr(canvas, e); } });
    canvas.addEventListener('pointermove', (e) => { if (dragging) curPtr = canvasPtr(canvas, e); });
    window.addEventListener('pointerup', () => {
      if (!dragging) return; dragging = false;
      const dx = CX - curPtr.x, dy = CY - curPtr.y;
      if (Math.hypot(dx, dy) > 15) {
        shells.push({ x: CX, y: CY, vx: clamp(dx * 5.2, -720, 720), vy: clamp(dy * 5.2, -720, 720), r: 11 });
        shotsLeft--; sh.setStat3(shotsLeft); sfx.boom();
      }
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i]; s.vy += 560 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        targets.forEach(t => {
          if (t.alive && s.x + s.r > t.x && s.x - s.r < t.x + t.w && s.y + s.r > t.y && s.y - s.r < t.y + t.h) {
            t.alive = false; score += t.core ? 50 : 25; sh.updateScore(score); sfx.pop(520);
            s.vx *= 0.72; s.vy *= 0.72;
          }
        });
        if (s.y > h - 20 || s.x > w + 40) shells.splice(i, 1);
      }
      if (targets.every(t => !t.alive)) { level++; sfx.win(); buildFort(level); }
      else if (shotsLeft === 0 && shells.length === 0) {
        sfx.lose(); sh.showOverlay('OUT OF SHELLS', `Fortress Score: ${score} · Level ${level}`, '▶ Siege Again', reset);
        shotsLeft = -1;
      }
      ctx.fillStyle = '#0c162b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1f3b2c'; ctx.fillRect(0, h - 30, w, 30);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(CX, CY, 18, 0, Math.PI * 2); ctx.fill();
      if (dragging && curPtr) {
        ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(curPtr.x, curPtr.y); ctx.stroke();
      }
      targets.forEach(t => { if (t.alive) { ctx.fillStyle = t.core ? '#ff5d7a' : '#94a3b8'; ctx.fillRect(t.x, t.y, t.w, t.h); } });
      ctx.fillStyle = '#ffffff'; shells.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 31. BUBBLE POP NOVA (BUBBLE SHOOTER)
  A.register('bubble_shooter', () => {
    const sh = A.createShell({ id: 'bubble_shooter', title: 'Bubble Pop Nova', genre: 'PUZZLE ARCADE', stat3Label: 'LEFT', hint: 'Aim with Mouse & Click to launch bubbles • Match 3+ of the same color!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(640, 560);
    const COLORS = ['#ff5d7a', '#38e8ff', '#00e08a', '#ffd166', '#c084fc'];
    const R = 18;
    let bubbles, shot, nextCol, aimAng, score, over;
    const reset = () => {
      bubbles = [];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
        bubbles.push({ x: 52 + c * (R * 2 + 2) + (r % 2) * R, y: 42 + r * (R * 1.85), color: pick(COLORS) });
      }
      shot = null; nextCol = pick(COLORS); aimAng = -Math.PI / 2; score = 0; over = false;
      sh.setStat1(0); sh.setStat3(bubbles.length); sh.hideOverlay();
    };
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => {
      const p = canvasPtr(canvas, e);
      aimAng = clamp(Math.atan2(p.y - (h - 36), p.x - w / 2), -Math.PI + 0.18, -0.18);
    });
    canvas.addEventListener('pointerdown', () => {
      if (over || shot) return;
      shot = { x: w / 2, y: h - 36, vx: Math.cos(aimAng) * 620, vy: Math.sin(aimAng) * 620, color: nextCol };
      nextCol = pick(COLORS); sfx.pop(540);
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (shot && !over) {
        shot.x += shot.vx * dt; shot.y += shot.vy * dt;
        if (shot.x < R || shot.x > w - R) { shot.vx = -shot.vx; sfx.bounce(380); }
        const hit = shot.y <= R + 12 || bubbles.some(b => Math.hypot(b.x - shot.x, b.y - shot.y) < R * 1.9);
        if (hit) {
          const placed = { x: shot.x, y: shot.y, color: shot.color };
          bubbles.push(placed); shot = null;
          // BFS match-3+
          const visited = new Set([placed]), q = [placed];
          while (q.length) {
            const cur = q.pop();
            bubbles.forEach(nb => {
              if (!visited.has(nb) && nb.color === placed.color && Math.hypot(nb.x - cur.x, nb.y - cur.y) < R * 2.45) {
                visited.add(nb); q.push(nb);
              }
            });
          }
          if (visited.size >= 3) {
            bubbles = bubbles.filter(b => !visited.has(b));
            score += visited.size * 20; sh.updateScore(score); sfx.coin();
          }
          sh.setStat3(bubbles.length);
          if (bubbles.length === 0) { over = true; sfx.win(); sh.showOverlay('BOARD CLEARED!', `Score: ${score}`, '▶ Pop Again', reset); }
          else if (bubbles.some(b => b.y > h - 90)) { over = true; sfx.lose(); sh.showOverlay('OVERFLOW!', `Score: ${score}`, '▶ Try Again', reset); }
        }
      }
      ctx.fillStyle = '#080e1e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(w / 2, h - 36); ctx.lineTo(w / 2 + Math.cos(aimAng) * 140, h - 36 + Math.sin(aimAng) * 140); ctx.stroke(); ctx.setLineDash([]);
      bubbles.forEach(b => { ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, R - 1, 0, Math.PI * 2); ctx.fill(); });
      if (shot) { ctx.fillStyle = shot.color; ctx.beginPath(); ctx.arc(shot.x, shot.y, R - 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = nextCol; ctx.beginPath(); ctx.arc(w / 2, h - 36, R, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 32. CAVE CHOPPER (HELICOPTER TUNNEL)
  A.register('helicopter_cave', () => {
    const sh = A.createShell({ id: 'helicopter_cave', title: 'Cave Chopper', genre: 'SKILL ARCADE', hideStat3: true, hint: 'Hold Mouse or Space to Rise • Release to Dive through crystal tunnels!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 480);
    let y, vy, cols, pillars, holding, score, over;
    const reset = () => {
      y = h / 2; vy = 0; holding = false; score = 0; over = false; pillars = []; cols = [];
      for (let x = 0; x <= w + 60; x += 24) cols.push({ x, top: 60, gap: 310 });
      sh.setStat1(0); sh.hideOverlay();
    };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', () => { holding = true; });
    window.addEventListener('pointerup', () => { holding = false; });
    window.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); holding = true; } });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') holding = false; });
    reset();
    let lt = performance.now(), pT = 1.2;
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        vy += (holding ? -760 : 720) * dt; vy = clamp(vy, -360, 360); y += vy * dt;
        const spd = 240 + Math.min(220, score * 0.25);
        score += dt * 40; sh.updateScore(Math.floor(score));
        cols.forEach(c => { c.x -= spd * dt; });
        while (cols[0].x < -30) {
          cols.shift();
          const last = cols[cols.length - 1];
          const gap = Math.max(175, 310 - score * 0.08);
          const top = clamp(last.top + rand(-26, 26), 28, h - gap - 28);
          cols.push({ x: last.x + 24, top, gap });
        }
        pT -= dt;
        if (pT <= 0) { const c = cols[cols.length - 1]; pillars.push({ x: w + 30, y: rand(c.top + 30, c.top + c.gap - 90), w: 28, h: 72 }); pT = rand(1.1, 1.9); }
        pillars.forEach(p => { p.x -= spd * dt; });
        pillars = pillars.filter(p => p.x > -40);
        const cur = cols.find(c => Math.abs(c.x - 190) < 20);
        const hitWall = cur && (y - 12 < cur.top || y + 12 > cur.top + cur.gap);
        const hitPil = pillars.some(p => 190 + 18 > p.x && 190 - 16 < p.x + p.w && y + 10 > p.y && y - 10 < p.y + p.h);
        if (hitWall || hitPil) { over = true; sfx.boom(); sh.showOverlay('CHOPPER DOWN!', `Distance: ${Math.floor(score)}m`, '▶ Fly Again', reset); }
      }
      ctx.fillStyle = '#07111e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#192a4a';
      cols.forEach(c => { ctx.fillRect(c.x, 0, 26, c.top); ctx.fillRect(c.x, c.top + c.gap, 26, h); });
      ctx.fillStyle = '#ff5d7a'; pillars.forEach(p => ctx.fillRect(p.x, p.y, p.w, p.h));
      ctx.fillStyle = '#38e8ff'; ctx.fillRect(172, y - 10, 34, 20);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(166, y - 16, 46, 4);
      requestAnimationFrame(loop);
    })(lt);
  });
})();
