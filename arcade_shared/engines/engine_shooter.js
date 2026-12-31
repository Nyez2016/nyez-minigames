(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. DEADZONE TOP-DOWN (zombie_arena)
  // =========================================================================
  A.register('zombie_arena', () => {
    const sh = A.createShell({
      id: 'zombie_arena', title: 'Deadzone Top-Down', genre: 'SURVIVAL SHOOTER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'WAVE',
      hint: 'WASD Move • Mouse Aim & Hold Click to Shoot • Grab green Medkits & gold Spread Shots!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(860, 540);
    let keys = {}, mouse = { x: w / 2, y: h / 2, down: false };
    let p, bullets, zombies, drops, sparks, wave, score, fireCd, spawnCd, spreadT, over;

    function reset() {
      p = { x: w / 2, y: h / 2, hp: 100, ang: 0 };
      bullets = []; zombies = []; drops = []; sparks = [];
      wave = 1; score = 0; fireCd = 0; spawnCd = 0.5; spreadT = 0; over = false;
      sh.setStat1(0); sh.setStat3('1');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => { mouse.down = true; });
    window.addEventListener('pointerup', () => { mouse.down = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const len = Math.hypot(mx, my) || 1;
        p.x = A.clamp(p.x + (mx / len) * 230 * dt, 24, w - 24);
        p.y = A.clamp(p.y + (my / len) * 230 * dt, 24, h - 24);
        p.ang = Math.atan2(mouse.y - p.y, mouse.x - p.x);

        if (spreadT > 0) spreadT -= dt;
        fireCd -= dt;
        if (mouse.down && fireCd <= 0) {
          const cnt = spreadT > 0 ? 3 : 1;
          for (let i = 0; i < cnt; i++) {
            const a = p.ang + (i - (cnt - 1) / 2) * 0.16;
            bullets.push({ x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, life: 1.1 });
          }
          fireCd = spreadT > 0 ? 0.13 : 0.16; A.sfx.laser();
        }

        wave = 1 + Math.floor(score / 450); sh.setStat3(wave);
        spawnCd -= dt;
        if (spawnCd <= 0) {
          const edge = A.randInt(0, 3);
          const x = edge === 0 ? -20 : edge === 1 ? w + 20 : A.rand(0, w);
          const y = edge === 2 ? -20 : edge === 3 ? h + 20 : A.rand(0, h);
          const brute = Math.random() < 0.18 + wave * 0.02;
          zombies.push({ x, y, r: brute ? 20 : 14, hp: brute ? 4 + Math.floor(wave / 2) : 2, spd: brute ? 62 : 95 + wave * 6, brute });
          spawnCd = Math.max(0.28, 1.15 - wave * 0.08);
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
          let hit = false;
          for (let j = zombies.length - 1; j >= 0; j--) {
            const z = zombies[j];
            if (Math.hypot(b.x - z.x, b.y - z.y) < z.r + 5) {
              z.hp--; hit = true;
              for (let k = 0; k < 5; k++) sparks.push({ x: b.x, y: b.y, vx: A.rand(-120,120), vy: A.rand(-120,120), life: 0.3, col: '#00e08a' });
              if (z.hp <= 0) {
                score += z.brute ? 60 : 25; sh.updateScore(score); A.sfx.pop(360);
                if (Math.random() < 0.16) drops.push({ x: z.x, y: z.y, type: Math.random() < 0.5 ? 'hp' : 'spread', life: 9 });
                zombies.splice(j, 1);
              }
              break;
            }
          }
          if (hit || b.life <= 0) bullets.splice(i, 1);
        }
        for (const z of zombies) {
          const a = Math.atan2(p.y - z.y, p.x - z.x);
          z.x += Math.cos(a) * z.spd * dt; z.y += Math.sin(a) * z.spd * dt;
          if (Math.hypot(z.x - p.x, z.y - p.y) < z.r + 14) {
            p.hp -= 28 * dt;
            if (p.hp <= 0) {
              over = true; A.sfx.lose(); sh.updateScore(score);
              sh.showOverlay('OVERRUN!', `Reached Wave ${wave} • Score: ${score}`, '▶ Deploy Again', reset, 'DEADZONE');
            }
          }
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i]; d.life -= dt;
          if (Math.hypot(d.x - p.x, d.y - p.y) < 26) {
            if (d.type === 'hp') p.hp = Math.min(100, p.hp + 30); else spreadT = 8;
            A.sfx.coin(); drops.splice(i, 1); continue;
          }
          if (d.life <= 0) drops.splice(i, 1);
        }
        for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].x += sparks[i].vx * dt; sparks[i].y += sparks[i].vy * dt; sparks[i].life -= dt; if (sparks[i].life <= 0) sparks.splice(i, 1); }
      }

      ctx.fillStyle = '#111622'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      drops.forEach(d => {
        ctx.fillStyle = d.type === 'hp' ? '#00e08a' : '#ffd166';
        ctx.beginPath(); ctx.arc(d.x, d.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#09101c'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(d.type === 'hp' ? '+' : '⚡', d.x, d.y + 4);
      });
      zombies.forEach(z => {
        ctx.fillStyle = z.brute ? '#a855f7' : '#22c55e';
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff3b5c'; ctx.fillRect(z.x - 5, z.y - 4, 3, 3); ctx.fillRect(z.x + 2, z.y - 4, 3, 3);
      });
      bullets.forEach(b => { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill(); });
      sparks.forEach(s => { ctx.fillStyle = s.col; ctx.fillRect(s.x - 2, s.y - 2, 4, 4); });

      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2f6ff'; ctx.fillRect(8, -4, 16, 8);
      ctx.restore();

      // HP bar
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(16, 16, 160, 14);
      ctx.fillStyle = p.hp > 35 ? '#00e08a' : '#ff4d6d'; ctx.fillRect(18, 18, (156 * Math.max(0, p.hp)) / 100, 10);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 2. RICOCHET TANKS (tank_duel)
  // =========================================================================
  A.register('tank_duel', () => {
    const sh = A.createShell({
      id: 'tank_duel', title: 'Ricochet Tanks', genre: 'TANK ARENA',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'STAGE',
      hint: 'WASD Move Tank • Mouse Aim & Click to Fire Ricochet Shells (bounce off walls!)'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 520);
    let keys = {}, mouse = { x: 410, y: 260 }, p, enemies, shells, walls, stage, score, over;

    function buildStage(st) {
      stage = st; sh.setStat3(stage);
      p = { x: 90, y: h / 2, ang: 0, hp: 3 };
      shells = []; over = false;
      walls = [
        { x: 260, y: 120, w: 34, h: 150 },
        { x: 520, y: 250, w: 34, h: 150 },
        { x: 360, y: 240, w: 100, h: 34 },
      ];
      enemies = [];
      const cnt = Math.min(5, 1 + stage);
      for (let i = 0; i < cnt; i++) {
        enemies.push({ x: w - 90 - (i % 2) * 90, y: 100 + ((i * 110) % (h - 180)), ang: Math.PI, cd: A.rand(1.0, 2.2), dir: A.rand(0, 6.28) });
      }
    }
    function reset() { score = 0; sh.setStat1(0); buildStage(1); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => {
      if (over) return;
      const a = Math.atan2(mouse.y - p.y, mouse.x - p.x);
      shells.push({ x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, b: 2, own: 'p' });
      A.sfx.laser();
    });

    function hitsWall(x, y, rad) {
      if (x < rad + 12 || x > w - rad - 12 || y < rad + 12 || y > h - rad - 12) return true;
      return walls.some(b => x + rad > b.x && x - rad < b.x + b.w && y + rad > b.y && y - rad < b.y + b.h);
    }

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const nx = p.x + mx * 175 * dt, ny = p.y + my * 175 * dt;
        if (!hitsWall(nx, p.y, 18)) p.x = nx;
        if (!hitsWall(p.x, ny, 18)) p.y = ny;
        p.ang = Math.atan2(mouse.y - p.y, mouse.x - p.x);

        enemies.forEach(e => {
          e.ang = Math.atan2(p.y - e.y, p.x - e.x);
          const ex = e.x + Math.cos(e.dir) * 80 * dt, ey = e.y + Math.sin(e.dir) * 80 * dt;
          if (!hitsWall(ex, ey, 18)) { e.x = ex; e.y = ey; } else e.dir += A.rand(1.2, 2.6);
          e.cd -= dt;
          if (e.cd <= 0) {
            shells.push({ x: e.x + Math.cos(e.ang) * 24, y: e.y + Math.sin(e.ang) * 24, vx: Math.cos(e.ang) * 320, vy: Math.sin(e.ang) * 320, b: 1, own: 'e' });
            e.cd = Math.max(1.1, 2.3 - stage * 0.12);
          }
        });

        for (let i = shells.length - 1; i >= 0; i--) {
          const s = shells[i];
          const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
          if (hitsWall(nx, s.y, 5)) { s.vx *= -1; s.b--; A.sfx.bounce(420); } else s.x = nx;
          if (hitsWall(s.x, ny, 5)) { s.vy *= -1; s.b--; A.sfx.bounce(420); } else s.y = ny;
          if (s.b < 0) { shells.splice(i, 1); continue; }

          if (s.own === 'p') {
            let hit = false;
            for (let j = enemies.length - 1; j >= 0; j--) {
              if (Math.hypot(s.x - enemies[j].x, s.y - enemies[j].y) < 22) {
                enemies.splice(j, 1); hit = true; score += 200; sh.updateScore(score); A.sfx.boom(); break;
              }
            }
            if (hit) { shells.splice(i, 1); continue; }
          } else if (Math.hypot(s.x - p.x, s.y - p.y) < 20) {
            shells.splice(i, 1); p.hp--; A.sfx.boom();
            if (p.hp <= 0) {
              over = true; sh.updateScore(score);
              sh.showOverlay('TANK DESTROYED!', `Stage ${stage} • Score: ${score}`, '▶ Battle Again', reset, 'RICOCHET TANKS');
            }
          }
        }
        if (enemies.length === 0) {
          score += 250 * stage; sh.updateScore(score); A.sfx.win();
          buildStage(stage + 1);
        }
      }

      ctx.fillStyle = '#1c1917'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#78716c'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, w - 12, h - 12);
      walls.forEach(b => { ctx.fillStyle = '#a16207'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h); });
      shells.forEach(s => { ctx.fillStyle = s.own === 'p' ? '#38e8ff' : '#ff4d6d'; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, Math.PI * 2); ctx.fill(); });

      function drawTank(t, col) {
        ctx.save(); ctx.translate(t.x, t.y);
        ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-18, -16, 36, 32, 6); ctx.fill();
        ctx.rotate(t.ang); ctx.fillStyle = '#e2f6ff'; ctx.fillRect(0, -4, 24, 8);
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      enemies.forEach(e => drawTank(e, '#ef4444'));
      drawTank(p, '#00e08a');
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.fillText(`ARMOR: ${'♥'.repeat(Math.max(0, p.hp))}`, 20, 30);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 3. OPTIC RANGE (sniper_range)
  // =========================================================================
  A.register('sniper_range', () => {
    const sh = A.createShell({
      id: 'sniper_range', title: 'Optic Range', genre: 'PRECISION SNIPER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'TIME',
      hint: 'Move Mouse to Aim • Hold Shift to Steady Breath • Click Bullseyes before 45s runs out!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let mouse = { x: w / 2, y: h / 2 }, steady = false, targets, score, timeLeft, streak, flash, over, t = 0;

    function spawnTarget() {
      const gold = Math.random() < 0.22;
      return {
        x: A.rand(90, w - 90), y: A.rand(90, h - 90),
        vx: A.rand(-110, 110), vy: A.rand(-55, 55),
        r: gold ? 22 : 34, gold
      };
    }
    function reset() {
      targets = [spawnTarget(), spawnTarget(), spawnTarget()];
      score = 0; timeLeft = 45; streak = 0; flash = 0; over = false;
      sh.setStat1(0); sh.setStat3('45s');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (e.key === 'Shift') steady = true; });
    window.addEventListener('keyup', (e) => { if (e.key === 'Shift') steady = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => {
      if (over) return;
      const sway = steady ? 3 : 18;
      const ax = mouse.x + Math.sin(t * 2.7) * sway, ay = mouse.y + Math.cos(t * 3.1) * sway;
      flash = 0.14; A.sfx.boom();
      let hit = false;
      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        const d = Math.hypot(ax - tg.x, ay - tg.y);
        if (d <= tg.r) {
          hit = true; streak++;
          const bull = d < tg.r * 0.35;
          const pts = (tg.gold ? 200 : bull ? 150 : 75) + streak * 15;
          score += pts; sh.updateScore(score);
          if (bull) A.sfx.coin(); else A.sfx.pop(600);
          targets.splice(i, 1); targets.push(spawnTarget());
          break;
        }
      }
      if (!hit) streak = 0;
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      t += dt; if (flash > 0) flash -= dt;
      if (!over) {
        timeLeft -= dt; sh.setStat3(`${Math.ceil(Math.max(0, timeLeft))}s`);
        targets.forEach(tg => {
          tg.x += tg.vx * dt; tg.y += tg.vy * dt;
          if (tg.x < 50 || tg.x > w - 50) tg.vx *= -1;
          if (tg.y < 50 || tg.y > h - 50) tg.vy *= -1;
        });
        if (timeLeft <= 0) {
          over = true; sh.updateScore(score); A.sfx.win();
          sh.showOverlay('RANGE COMPLETE!', `Final Score: ${score}`, '▶ Shoot Again', reset, 'OPTIC RANGE');
        }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#132030'); bg.addColorStop(1, '#25384c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      targets.forEach(tg => {
        ctx.fillStyle = tg.gold ? '#ffd166' : '#f8fafc'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = tg.gold ? '#ff9f1c' : '#ef4444'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * 0.16, 0, Math.PI * 2); ctx.fill();
      });

      const sway = steady ? 3 : 18;
      const ax = mouse.x + Math.sin(t * 2.7) * sway, ay = mouse.y + Math.cos(t * 3.1) * sway;
      ctx.strokeStyle = steady ? '#00e08a' : '#38e8ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ax, ay, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax - 60, ay); ctx.lineTo(ax + 60, ay); ctx.moveTo(ax, ay - 60); ctx.lineTo(ax, ay + 60); ctx.stroke();
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 2.5})`; ctx.fillRect(0, 0, w, h); }
      if (streak > 1) { ctx.fillStyle = '#ffd166'; ctx.font = '900 18px system-ui'; ctx.fillText(`STREAK x${streak}`, 18, 30); }
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 4. STAR NOVA SHMUP (bullet_hell)
  // =========================================================================
  A.register('bullet_hell', () => {
    const sh = A.createShell({
      id: 'bullet_hell', title: 'Star Nova Shmup', genre: 'BULLET HELL',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'BOMBS',
      hint: 'WASD / Arrows Move (Auto-Fire Spread) • Space triggers Screen-Clearing Nova Bomb!'
    });
    const { ctx, w, h } = sh.makeCanvas(620, 560);
    let keys = {}, px, py, hp, bombs, score, pBul, eBul, enemies, fireCd, spCd, inv, t, over;

    function reset() {
      px = w / 2; py = h - 80; hp = 3; bombs = 2; score = 0; t = 0; inv = 0;
      pBul = []; eBul = []; enemies = []; fireCd = 0; spCd = 0.5; over = false;
      sh.setStat1(0); sh.setStat3('⚡⚡');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'Space' && !keys['Space'] && !over && bombs > 0) {
        bombs--; eBul = []; enemies.forEach(en => en.hp -= 6); A.sfx.boom();
        sh.setStat3('⚡'.repeat(bombs) || '0');
      }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        t += dt; if (inv > 0) inv -= dt;
        const mx = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        const my = ((keys['ArrowDown'] || keys['KeyS']) ? 1 : 0) - ((keys['ArrowUp'] || keys['KeyW']) ? 1 : 0);
        px = A.clamp(px + mx * 300 * dt, 24, w - 24);
        py = A.clamp(py + my * 300 * dt, 30, h - 24);

        fireCd -= dt;
        if (fireCd <= 0) {
          [-0.14, 0, 0.14].forEach(a => pBul.push({ x: px, y: py - 14, vx: Math.sin(a) * 560, vy: -Math.cos(a) * 560 }));
          fireCd = 0.13;
        }
        spCd -= dt;
        if (spCd <= 0) {
          const boss = Math.random() < 0.16;
          enemies.push({ x: A.rand(60, w - 60), y: -30, hp: boss ? 14 : 3, r: boss ? 26 : 16, boss, cd: 0.9, ph: A.rand(0, 6.28) });
          spCd = Math.max(0.45, 1.3 - t * 0.012);
        }

        for (let i = pBul.length - 1; i >= 0; i--) {
          const b = pBul[i]; b.x += b.vx * dt; b.y += b.vy * dt;
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies[j];
            if (Math.hypot(b.x - en.x, b.y - en.y) < en.r + 5) {
              en.hp--; hit = true;
              if (en.hp <= 0) {
                score += en.boss ? 350 : 75; sh.updateScore(score); A.sfx.pop(500);
                if (en.boss && bombs < 3) { bombs++; sh.setStat3('⚡'.repeat(bombs)); }
                enemies.splice(j, 1);
              }
              break;
            }
          }
          if (hit || b.y < -20) pBul.splice(i, 1);
        }
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.y += (en.boss ? 42 : 78) * dt;
          en.x += Math.sin(t * 2 + en.ph) * 65 * dt;
          en.cd -= dt;
          if (en.cd <= 0) {
            const rays = en.boss ? 10 : 3;
            for (let k = 0; k < rays; k++) {
              const a = en.boss ? (k / rays) * Math.PI * 2 + t : Math.atan2(py - en.y, px - en.x) + (k - 1) * 0.25;
              eBul.push({ x: en.x, y: en.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190 });
            }
            en.cd = en.boss ? 1.05 : 1.55;
          }
          if (en.y > h + 40) enemies.splice(i, 1);
        }
        for (let i = eBul.length - 1; i >= 0; i--) {
          const b = eBul[i]; b.x += b.vx * dt; b.y += b.vy * dt;
          if (inv <= 0 && Math.hypot(b.x - px, b.y - py) < 10) {
            hp--; inv = 1.4; eBul.splice(i, 1); A.sfx.boom();
            if (hp <= 0) { over = true; sh.updateScore(score); sh.showOverlay('SHIP LOST!', `Score: ${score}`, '▶ Sortie Again', reset, 'STAR NOVA'); }
            continue;
          }
          if (b.x < -20 || b.x > w + 20 || b.y < -20 || b.y > h + 20) eBul.splice(i, 1);
        }
      }

      ctx.fillStyle = '#070616'; ctx.fillRect(0, 0, w, h);
      pBul.forEach(b => { ctx.fillStyle = '#38e8ff'; ctx.fillRect(b.x - 2, b.y - 7, 4, 14); });
      eBul.forEach(b => { ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill(); });
      enemies.forEach(en => {
        ctx.fillStyle = en.boss ? '#a855f7' : '#ff9f1c';
        ctx.beginPath(); ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2); ctx.fill();
      });
      if (inv <= 0 || Math.floor(inv * 15) % 2 === 0) {
        ctx.fillStyle = '#00e08a';
        ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px + 15, py + 12); ctx.lineTo(px - 15, py + 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.fillText(`HULL: ${'♥'.repeat(Math.max(0, hp))}`, 14, 26);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. RAMPART BOW (castle_archer)
  // =========================================================================
  A.register('castle_archer', () => {
    const sh = A.createShell({
      id: 'castle_archer', title: 'Rampart Bow', genre: 'CASTLE DEFENSE',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'GATE HP',
      hint: 'Click & Drag Back from the Tower to Aim Parabolic Arrows • Defend the castle gate!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(860, 500);
    const towerX = 110, towerY = 270, groundY = 440;
    let drag = null, arrows, foes, score, gateHp, spCd, over;

    function reset() {
      arrows = []; foes = []; score = 0; gateHp = 100; spCd = 0.6; drag = null; over = false;
      sh.setStat1(0); sh.setStat3('100%');
    }
    sh.onRestart = reset;
    function pt(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) }; }
    canvas.addEventListener('pointerdown', (e) => { if (!over) drag = { s: pt(e), c: pt(e) }; });
    canvas.addEventListener('pointermove', (e) => { if (drag) drag.c = pt(e); });
    window.addEventListener('pointerup', () => {
      if (!drag || over) return;
      const dx = drag.s.x - drag.c.x, dy = drag.s.y - drag.c.y;
      if (Math.hypot(dx, dy) > 12) {
        arrows.push({ x: towerX + 16, y: towerY - 10, vx: A.clamp(dx * 5.2, 60, 760), vy: A.clamp(dy * 5.2, -620, 300) });
        A.sfx.pop(420);
      }
      drag = null;
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        spCd -= dt;
        if (spCd <= 0) {
          const knight = Math.random() < 0.25;
          foes.push({ x: w + 25, y: groundY - 22, hp: knight ? 3 : 1, spd: knight ? 46 : 78 + score * 0.015, knight });
          spCd = Math.max(0.55, 1.8 - score * 0.0005);
        }
        for (let i = arrows.length - 1; i >= 0; i--) {
          const a = arrows[i]; a.vy += 520 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
          let hit = false;
          for (let j = foes.length - 1; j >= 0; j--) {
            const f = foes[j];
            if (Math.abs(a.x - f.x) < 20 && Math.abs(a.y - f.y) < 26) {
              const head = a.y < f.y - 8;
              f.hp -= head ? 2 : 1; hit = true;
              if (f.hp <= 0) { score += (f.knight ? 100 : 50) + (head ? 40 : 0); sh.updateScore(score); A.sfx.coin(); foes.splice(j, 1); }
              else A.sfx.bounce(320);
              break;
            }
          }
          if (hit || a.y > groundY || a.x > w + 30) arrows.splice(i, 1);
        }
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.x > towerX + 46) f.x -= f.spd * dt;
          else {
            gateHp -= 10 * dt; sh.setStat3(`${Math.max(0, Math.ceil(gateHp))}%`);
            if (gateHp <= 0) {
              over = true; A.sfx.lose(); sh.updateScore(score);
              sh.showOverlay('GATE BREACHED!', `Defenders Score: ${score}`, '▶ Defend Again', reset, 'RAMPART BOW');
            }
          }
        }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(1, '#4c1d95');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#14532d'; ctx.fillRect(0, groundY, w, h - groundY);

      // Castle tower
      ctx.fillStyle = '#64748b'; ctx.fillRect(34, towerY, 100, groundY - towerY);
      ctx.fillStyle = '#475569'; ctx.fillRect(28, towerY - 16, 112, 20);
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(towerX, towerY - 26, 11, 0, Math.PI * 2); ctx.fill();

      // Aim trajectory preview
      if (drag) {
        const vx = A.clamp((drag.s.x - drag.c.x) * 5.2, 60, 760), vy = A.clamp((drag.s.y - drag.c.y) * 5.2, -620, 300);
        ctx.fillStyle = 'rgba(255,209,102,0.8)';
        for (let k = 1; k <= 12; k++) {
          const tt = k * 0.08;
          ctx.beginPath(); ctx.arc(towerX + 16 + vx * tt, towerY - 10 + vy * tt + 0.5 * 520 * tt * tt, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      foes.forEach(f => {
        ctx.fillStyle = f.knight ? '#94a3b8' : '#ef4444';
        ctx.fillRect(f.x - 12, f.y - 10, 24, 32);
        ctx.fillStyle = f.knight ? '#cbd5e1' : '#fca5a5';
        ctx.beginPath(); ctx.arc(f.x, f.y - 18, 10, 0, Math.PI * 2); ctx.fill();
      });

      arrows.forEach(a => {
        const ang = Math.atan2(a.vy, a.vx);
        ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(12, 0); ctx.stroke();
        ctx.restore();
      });
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. CORE TURRET 360 (turret_360)
  // =========================================================================
  A.register('turret_360', () => {
    const sh = A.createShell({
      id: 'turret_360', title: 'Core Turret 360', genre: '360° PLASMA SHOOTER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'CORE HP',
      hint: 'Move Mouse to Rotate 360° • Hold Click to Fire Plasma • Space for Shockwave Pulse!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(760, 540);
    const cx = w / 2, cy = h / 2;
    let mouse = { x: cx + 100, y: cy, down: false }, ang = 0, hp, score, pulseCd, shots, foes, fireCd, spCd, ringR, over;

    function reset() {
      hp = 100; score = 0; pulseCd = 0; shots = []; foes = []; fireCd = 0; spCd = 0.5; ringR = 0; over = false;
      sh.setStat1(0); sh.setStat3('100%');
    }
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => { mouse.down = true; });
    window.addEventListener('pointerup', () => { mouse.down = false; });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !over && pulseCd <= 0) {
        e.preventDefault(); pulseCd = 6; ringR = 20; A.sfx.boom();
        foes.forEach(f => { const d = Math.hypot(f.x - cx, f.y - cy); if (d < 220) f.hp -= 3; });
      }
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        ang = Math.atan2(mouse.y - cy, mouse.x - cx);
        if (pulseCd > 0) pulseCd = Math.max(0, pulseCd - dt);
        if (ringR > 0) { ringR += 480 * dt; if (ringR > 240) ringR = 0; }
        fireCd -= dt;
        if (mouse.down && fireCd <= 0) {
          shots.push({ x: cx + Math.cos(ang) * 32, y: cy + Math.sin(ang) * 32, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620 });
          fireCd = 0.11; A.sfx.laser();
        }
        spCd -= dt;
        if (spCd <= 0) {
          const a = A.rand(0, Math.PI * 2), dist = 420;
          const big = Math.random() < 0.22;
          foes.push({ x: cx + Math.cos(a) * dist, y: cy + Math.sin(a) * dist, hp: big ? 4 : 1, r: big ? 20 : 12, spd: big ? 58 : 100 + score * 0.012, col: big ? '#a855f7' : '#ff4d6d' });
          spCd = Math.max(0.24, 0.95 - score * 0.00025);
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt;
          let hit = false;
          for (let j = foes.length - 1; j >= 0; j--) {
            if (Math.hypot(s.x - foes[j].x, s.y - foes[j].y) < foes[j].r + 5) {
              foes[j].hp--; hit = true; break;
            }
          }
          if (hit || s.x < -20 || s.x > w + 20 || s.y < -20 || s.y > h + 20) shots.splice(i, 1);
        }
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.hp <= 0) { score += f.r > 15 ? 80 : 30; sh.updateScore(score); A.sfx.pop(540); foes.splice(i, 1); continue; }
          const a = Math.atan2(cy - f.y, cx - f.x);
          f.x += Math.cos(a) * f.spd * dt; f.y += Math.sin(a) * f.spd * dt;
          if (Math.hypot(f.x - cx, f.y - cy) < f.r + 28) {
            hp -= 15; sh.setStat3(`${Math.max(0, hp)}%`); foes.splice(i, 1); A.sfx.boom();
            if (hp <= 0) { over = true; sh.updateScore(score); sh.showOverlay('CORE OVERLOAD!', `Score: ${score}`, '▶ Reboot Turret', reset, 'CORE TURRET 360'); }
          }
        }
      }

      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,232,255,0.12)'; ctx.lineWidth = 2;
      [90, 170, 250].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
      if (ringR > 0) { ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2); ctx.stroke(); }

      shots.forEach(s => { ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill(); });
      foes.forEach(f => { ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); });

      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.fillStyle = '#00e08a'; ctx.shadowColor = '#00e08a'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2f6ff'; ctx.fillRect(14, -6, 24, 12);
      ctx.restore();
      ctx.fillStyle = pulseCd <= 0 ? '#38e8ff' : '#94a3b8'; ctx.font = 'bold 13px system-ui';
      ctx.fillText(pulseCd <= 0 ? 'SPACE: PULSE READY' : `PULSE: ${pulseCd.toFixed(1)}s`, 16, h - 18);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 7. QUICKDRAW NOON (duel_draw)
  // =========================================================================
  A.register('duel_draw', () => {
    const sh = A.createShell({
      id: 'duel_draw', title: 'Quickdraw Noon', genre: 'REACTION DUEL',
      stat1Label: 'WINS', stat2Label: 'BEST', stat3Label: 'LAST MS',
      hint: 'Wait for "DRAW!" then Click or Press Space instantly • Don\'t fire early!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 480);
    let state, waitT, drawTime, wins, msg, enemyMs, flash;

    function nextDuel() {
      state = 'wait'; waitT = A.rand(1.5, 4.0);
      enemyMs = Math.max(210, 580 - wins * 38);
      msg = 'STEADY...'; flash = 0;
    }
    function reset() { wins = 0; sh.setStat1(0); sh.setStat3('--'); nextDuel(); }
    sh.onRestart = reset;

    function trigger() {
      if (state === 'wait') {
        state = 'over'; A.sfx.lose(); msg = 'FOUL! TOO EARLY!';
        sh.showOverlay('EARLY DRAW!', `You drew before the signal! Wins: ${wins}`, '▶ New Standoff', reset, 'QUICKDRAW');
      } else if (state === 'draw') {
        const ms = Math.round(performance.now() - drawTime);
        sh.setStat3(`${ms} ms`); flash = 0.2;
        if (ms <= enemyMs) {
          wins++; sh.updateScore(wins); A.sfx.win(); state = 'won';
          msg = `BANG! ${ms}ms vs ${enemyMs}ms — YOU WIN!`;
          setTimeout(() => { if (state === 'won') nextDuel(); }, 1250);
        } else {
          state = 'over'; A.sfx.boom();
          sh.showOverlay('OUTDRAWN!', `You: ${ms}ms • Outlaw: ${enemyMs}ms • Wins: ${wins}`, '▶ Rematch', reset, 'QUICKDRAW');
        }
      }
    }
    canvas.addEventListener('pointerdown', trigger);
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); trigger(); } });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (flash > 0) flash -= dt;
      if (state === 'wait') {
        waitT -= dt;
        if (waitT <= 0) { state = 'draw'; drawTime = performance.now(); msg = 'DRAW!!'; A.sfx.coin(); }
      } else if (state === 'draw') {
        if (performance.now() - drawTime > enemyMs + 140) {
          state = 'over'; A.sfx.boom();
          sh.showOverlay('TOO SLOW!', `The outlaw drew in ${enemyMs}ms! Wins: ${wins}`, '▶ Rematch', reset, 'QUICKDRAW');
        }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#431407'); bg.addColorStop(0.55, '#ea580c'); bg.addColorStop(1, '#7c2d12');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(w / 2, 230, 82, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#29150b'; ctx.fillRect(0, 320, w, h - 320);

      // Silhouettes
      function cowboy(x, flip, down) {
        ctx.save(); ctx.translate(x, 320); if (down) ctx.rotate(flip * 1.2);
        ctx.fillStyle = '#0f0a08';
        ctx.fillRect(-14, -74, 28, 44); ctx.fillRect(-14, -30, 10, 30); ctx.fillRect(4, -30, 10, 30);
        ctx.beginPath(); ctx.arc(0, -88, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-24, -100, 48, 6); ctx.fillRect(-13, -112, 26, 12);
        ctx.restore();
      }
      cowboy(190, -1, state === 'over');
      cowboy(w - 190, 1, state === 'won');

      ctx.fillStyle = state === 'draw' ? '#00e08a' : '#fff';
      ctx.font = '900 42px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(msg, w / 2, 95);
      ctx.font = 'bold 15px system-ui'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(`Outlaw #${wins + 1} reaction: ${enemyMs} ms`, w / 2, 132);
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 3})`; ctx.fillRect(0, 0, w, h); }
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 8. SKEET CLAY SHOOT (duck_clay)
  // =========================================================================
  A.register('duck_clay', () => {
    const sh = A.createShell({
      id: 'duck_clay', title: 'Skeet Clay Shoot', genre: 'CLAY TARGET RANGE',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'MISSED',
      hint: 'Move Mouse & Click to Shatter Arcing Orange Clay Discs • Don\'t miss 5 discs!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 500);
    let mouse = { x: w / 2, y: h / 2 }, clays, shards, score, missed, streak, spCd, over;

    function reset() {
      clays = []; shards = []; score = 0; missed = 0; streak = 0; spCd = 0.4; over = false;
      sh.setStat1(0); sh.setStat3('0 / 5');
    }
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => {
      if (over) return;
      A.sfx.boom();
      let hit = false;
      for (let i = clays.length - 1; i >= 0; i--) {
        const c = clays[i];
        if (Math.hypot(mouse.x - c.x, mouse.y - c.y) < c.r + 22) {
          hit = true; streak++; score += (c.bonus ? 150 : 60) + streak * 10; sh.updateScore(score); A.sfx.coin();
          for (let k = 0; k < 12; k++) shards.push({ x: c.x, y: c.y, vx: A.rand(-180,180), vy: A.rand(-180,80), life: 0.5, col: c.bonus ? '#ffd166' : '#fb923c' });
          clays.splice(i, 1);
        }
      }
      if (!hit) streak = 0;
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        spCd -= dt;
        if (spCd <= 0) {
          const left = Math.random() < 0.5;
          const bonus = Math.random() < 0.18;
          clays.push({ x: left ? -20 : w + 20, y: A.rand(260, 400), vx: (left ? 1 : -1) * A.rand(240, 380), vy: A.rand(-430, -310), r: bonus ? 16 : 20, bonus });
          spCd = Math.max(0.55, 1.4 - score * 0.0003);
        }
        for (let i = clays.length - 1; i >= 0; i--) {
          const c = clays[i]; c.vy += 320 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
          if (c.y > h + 30 || c.x < -60 || c.x > w + 60) {
            clays.splice(i, 1); missed++; streak = 0; sh.setStat3(`${missed} / 5`); A.sfx.lose();
            if (missed >= 5) {
              over = true; sh.updateScore(score);
              sh.showOverlay('PULL COMPLETE!', `Final Score: ${score}`, '▶ Shoot Again', reset, 'SKEET RANGE');
            }
          }
        }
        for (let i = shards.length - 1; i >= 0; i--) {
          const s = shards[i]; s.vy += 380 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) shards.splice(i, 1);
        }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0f172a'); bg.addColorStop(0.65, '#3b1d5e'); bg.addColorStop(1, '#9a3412');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#064e3b'; ctx.fillRect(0, h - 65, w, 65);

      clays.forEach(c => {
        ctx.fillStyle = c.bonus ? '#ffd166' : '#fb923c';
        ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      });
      shards.forEach(s => { ctx.fillStyle = s.col; ctx.fillRect(s.x - 3, s.y - 3, 6, 6); });

      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mouse.x - 30, mouse.y); ctx.lineTo(mouse.x + 30, mouse.y); ctx.moveTo(mouse.x, mouse.y - 30); ctx.lineTo(mouse.x, mouse.y + 30); ctx.stroke();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });
})();
