(() => {
  'use strict';
  const A = window.NyezArcade;
  const { clamp, rand, randInt, pick, sfx } = A;

  function cPtr(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  }

  // 60. VELVET 8-BALL POOL
  A.register('pool_8ball', () => {
    const sh = A.createShell({ id: 'pool_8ball', title: 'Velvet 8-Ball Pool', genre: 'SPORTS PHYSICS', stat1Label: 'POCKETED', stat3Label: 'SHOTS', hint: 'Drag back from the White Cue Ball to aim & shoot into the 6 pockets!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(860, 480);
    const M = 38, R = 13;
    const POCKETS = [[M, M], [w / 2, M - 4], [w - M, M], [M, h - M], [w / 2, h - M + 4], [w - M, h - M]];
    let balls, dragging, ptr, pocketed, shots;
    const reset = () => {
      balls = [{ x: 220, y: h / 2, vx: 0, vy: 0, color: '#ffffff', cue: true }];
      const cols = ['#ffd166', '#38e8ff', '#ff5d7a', '#a78bfa', '#ff9f43', '#00e08a', '#e11d48', '#111827', '#fde047', '#60a5fa'];
      let idx = 0;
      for (let col = 0; col < 4; col++) for (let row = 0; row <= col; row++) {
        balls.push({ x: 580 + col * (R * 1.85), y: h / 2 + (row - col / 2) * (R * 2.15), vx: 0, vy: 0, color: cols[idx++ % cols.length], cue: false });
      }
      dragging = false; pocketed = 0; shots = 0; sh.setStat1(0); sh.setStat3(0); sh.hideOverlay();
    };
    sh.onRestart = reset;
    const moving = () => balls.some(b => Math.hypot(b.vx, b.vy) > 4);
    canvas.addEventListener('pointerdown', (e) => { if (!moving()) { dragging = true; ptr = cPtr(canvas, e); } });
    canvas.addEventListener('pointermove', (e) => { if (dragging) ptr = cPtr(canvas, e); });
    window.addEventListener('pointerup', () => {
      if (!dragging) return; dragging = false;
      const cue = balls[0]; const dx = cue.x - ptr.x, dy = cue.y - ptr.y;
      if (Math.hypot(dx, dy) > 10) {
        const sp = Math.min(820, Math.hypot(dx, dy) * 5.2), ang = Math.atan2(dy, dx);
        cue.vx = Math.cos(ang) * sp; cue.vy = Math.sin(ang) * sp; shots++; sh.setStat3(shots); sfx.bounce(420);
      }
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      balls.forEach(b => {
        b.x += b.vx * dt; b.y += b.vy * dt;
        const d = Math.exp(-1.15 * dt); b.vx *= d; b.vy *= d;
        if (Math.hypot(b.vx, b.vy) < 4) { b.vx = 0; b.vy = 0; }
        if (b.x < M + R) { b.x = M + R; b.vx = Math.abs(b.vx) * 0.85; sfx.bounce(280); }
        if (b.x > w - M - R) { b.x = w - M - R; b.vx = -Math.abs(b.vx) * 0.85; sfx.bounce(280); }
        if (b.y < M + R) { b.y = M + R; b.vy = Math.abs(b.vy) * 0.85; sfx.bounce(280); }
        if (b.y > h - M - R) { b.y = h - M - R; b.vy = -Math.abs(b.vy) * 0.85; sfx.bounce(280); }
      });
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < R * 2) {
          const nx = dx / dist, ny = dy / dist, ov = (R * 2 - dist) / 2;
          a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const dv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (dv > 0) { a.vx -= dv * nx * 0.96; a.vy -= dv * ny * 0.96; b.vx += dv * nx * 0.96; b.vy += dv * ny * 0.96; sfx.bounce(520); }
        }
      }
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (POCKETS.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < 24)) {
          if (b.cue) { b.x = 220; b.y = h / 2; b.vx = 0; b.vy = 0; sfx.lose(); }
          else { balls.splice(i, 1); pocketed++; sh.updateScore(pocketed); sfx.coin(); if (balls.length === 1) { sfx.win(); sh.showOverlay('TABLE CLEARED!', `All 10 balls pocketed in ${shots} shots!`, '▶ Rack Again', reset); } }
        }
      }
      ctx.fillStyle = '#5c3317'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0d5e43'; ctx.fillRect(M, M, w - M * 2, h - M * 2);
      ctx.fillStyle = '#060a10'; POCKETS.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.fill(); });
      if (dragging && ptr && balls[0]) {
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(balls[0].x, balls[0].y); ctx.lineTo(balls[0].x + (balls[0].x - ptr.x) * 1.4, balls[0].y + (balls[0].y - ptr.y) * 1.4); ctx.stroke(); ctx.setLineDash([]);
      }
      balls.forEach(b => { ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, Math.PI * 2); ctx.fill(); });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 61. TURBO AIR HOCKEY
  A.register('air_hockey', () => {
    const sh = A.createShell({ id: 'air_hockey', title: 'Turbo Air Hockey', genre: 'SPORTS ARCADE', stat1Label: 'YOU', stat3Label: 'AI', hint: 'Move Mouse to strike the glowing puck into the opponent goal • First to 7!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 500);
    let pl, ai, puck, ps, as, over;
    const serve = (dir) => { puck = { x: w / 2, y: h / 2, vx: dir * 240, vy: rand(-120, 120), r: 16 }; };
    const reset = () => { pl = { x: 120, y: h / 2, vx: 0, vy: 0, r: 28 }; ai = { x: w - 120, y: h / 2, vx: 0, vy: 0, r: 28 }; ps = 0; as = 0; over = false; serve(1); sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => {
      const p = cPtr(canvas, e);
      const nx = clamp(p.x, 34, w / 2 - 30), ny = clamp(p.y, 34, h - 34);
      pl.vx = (nx - pl.x) * 28; pl.vy = (ny - pl.y) * 28; pl.x = nx; pl.y = ny;
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      if (!over) {
        const tx = puck.x > w / 2 ? clamp(puck.x + 25, w / 2 + 34, w - 45) : w - 110;
        const ty = clamp(puck.y, 50, h - 50);
        ai.vx = clamp((tx - ai.x) * 6, -340, 340); ai.vy = clamp((ty - ai.y) * 6, -340, 340);
        ai.x += ai.vx * dt; ai.y += ai.vy * dt;
        puck.x += puck.vx * dt; puck.y += puck.vy * dt;
        puck.vx *= Math.exp(-0.22 * dt); puck.vy *= Math.exp(-0.22 * dt);
        const inGoalY = puck.y > h / 2 - 75 && puck.y < h / 2 + 75;
        if (puck.y < puck.r) { puck.y = puck.r; puck.vy = Math.abs(puck.vy); sfx.bounce(380); }
        if (puck.y > h - puck.r) { puck.y = h - puck.r; puck.vy = -Math.abs(puck.vy); sfx.bounce(380); }
        if (!inGoalY && puck.x < puck.r) { puck.x = puck.r; puck.vx = Math.abs(puck.vx); sfx.bounce(380); }
        if (!inGoalY && puck.x > w - puck.r) { puck.x = w - puck.r; puck.vx = -Math.abs(puck.vx); sfx.bounce(380); }
        [pl, ai].forEach(m => {
          const dx = puck.x - m.x, dy = puck.y - m.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < puck.r + m.r) {
            const nx = dx / d, ny = dy / d;
            puck.x = m.x + nx * (puck.r + m.r); puck.y = m.y + ny * (puck.r + m.r);
            const sp = Math.min(780, Math.hypot(puck.vx, puck.vy) * 0.9 + Math.hypot(m.vx, m.vy) * 0.55 + 220);
            puck.vx = nx * sp; puck.vy = ny * sp; sfx.bounce(560);
          }
        });
        if (puck.x < -10) { as++; sh.setStat3(as); sfx.boom(); if (as >= 7) { over = true; sfx.lose(); sh.showOverlay('AI WINS', `${ps} – ${as}`, '▶ Rematch', reset); } else serve(1); }
        if (puck.x > w + 10) { ps++; sh.updateScore(ps); sfx.coin(); if (ps >= 7) { over = true; sfx.win(); sh.showOverlay('CHAMPION!', `${ps} – ${as}`, '▶ Play Again', reset); } else serve(-1); }
      }
      ctx.fillStyle = '#091426'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,232,255,0.28)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 70, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#38e8ff'; ctx.fillRect(0, h / 2 - 75, 8, 150);
      ctx.fillStyle = '#ff5d7a'; ctx.fillRect(w - 8, h / 2 - 75, 8, 150);
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff5d7a'; ctx.beginPath(); ctx.arc(ai.x, ai.y, ai.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 62. SWISH ARCADE (BASKETBALL)
  A.register('basketball_hoop', () => {
    const sh = A.createShell({ id: 'basketball_hoop', title: 'Swish Arcade', genre: 'SPORTS SKILL', stat3Label: 'STREAK', hint: 'Drag back & release from the ball to arc shots into the hoop!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 520);
    const RX = 650, RY = 210;
    let ball, drag, ptr, score, streak, scoredShot;
    const spawnBall = () => { ball = { x: rand(120, 290), y: rand(310, 420), vx: 0, vy: 0, flying: false, r: 18 }; scoredShot = false; };
    const reset = () => { score = 0; streak = 0; drag = false; spawnBall(); sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => { if (!ball.flying) { drag = true; ptr = cPtr(canvas, e); } });
    canvas.addEventListener('pointermove', (e) => { if (drag) ptr = cPtr(canvas, e); });
    window.addEventListener('pointerup', () => {
      if (!drag) return; drag = false;
      const dx = ball.x - ptr.x, dy = ball.y - ptr.y;
      if (Math.hypot(dx, dy) > 12) { ball.vx = clamp(dx * 5.6, -900, 900); ball.vy = clamp(dy * 5.6, -980, 400); ball.flying = true; sfx.pop(480); }
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      if (ball.flying) {
        ball.vy += 860 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        // Backboard & rim pegs
        if (ball.x + ball.r > RX + 48 && ball.x - ball.r < RX + 60 && ball.y > RY - 75 && ball.y < RY + 20) { ball.vx = -Math.abs(ball.vx) * 0.72; sfx.bounce(320); }
        [[RX - 36, RY], [RX + 36, RY]].forEach(([px, py]) => {
          const dx = ball.x - px, dy = ball.y - py, d = Math.hypot(dx, dy);
          if (d < ball.r + 5) { const nx = dx / d, ny = dy / d; ball.vx = nx * 240; ball.vy = ny * 240; sfx.bounce(440); }
        });
        if (!scoredShot && ball.vy > 0 && Math.abs(ball.x - RX) < 30 && Math.abs(ball.y - RY) < 18) {
          scoredShot = true; streak++; score += 2 + Math.min(3, streak); sh.updateScore(score); sh.setStat3(streak); sfx.coin();
        }
        if (ball.y > h + 40 || ball.x > w + 40 || ball.x < -40) {
          if (!scoredShot) { streak = 0; sh.setStat3(0); }
          spawnBall();
        }
      }
      ctx.fillStyle = '#0d1528'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#3b2416'; ctx.fillRect(0, h - 42, w, 42);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(RX + 48, RY - 75, 10, 95);
      ctx.strokeStyle = '#ff5d7a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(RX - 36, RY); ctx.lineTo(RX + 48, RY); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(RX - 32, RY); ctx.lineTo(RX - 20, RY + 54); ctx.lineTo(RX + 20, RY + 54); ctx.lineTo(RX + 32, RY); ctx.stroke();
      if (drag && ptr) {
        ctx.strokeStyle = '#38e8ff'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(ball.x + (ball.x - ptr.x), ball.y + (ball.y - ptr.y)); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#ff7b29'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 63. STRIKER PENALTY
  A.register('penalty_kick', () => {
    const sh = A.createShell({ id: 'penalty_kick', title: 'Striker Penalty', genre: 'SPORTS SKILL', stat1Label: 'GOALS', stat3Label: 'ROUND', hint: 'Click anywhere inside the goal net to place your penalty kick past the keeper!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 500);
    let ball, keeper, goals, round, phase, timer;
    const resetRound = () => { ball = { x: w / 2, y: h - 76, r: 16, tx: w / 2, ty: h - 76, t: 0 }; keeper = { x: w / 2, tx: w / 2 }; phase = 'aim'; };
    const reset = () => { goals = 0; round = 1; sh.setStat1(0); sh.setStat3('1/5'); sh.hideOverlay(); resetRound(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => {
      if (phase !== 'aim') return;
      const p = cPtr(canvas, e);
      if (p.y > 260) return;
      ball.tx = clamp(p.x, 190, w - 190); ball.ty = clamp(p.y, 85, 245);
      keeper.tx = pick([240, w / 2, w - 240]); phase = 'kick'; sfx.bounce(380);
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (phase === 'kick') {
        ball.t += dt * 2.2;
        ball.x = w / 2 + (ball.tx - w / 2) * Math.min(1, ball.t);
        ball.y = (h - 76) + (ball.ty - (h - 76)) * Math.min(1, ball.t);
        ball.r = 16 - 5 * Math.min(1, ball.t);
        keeper.x += (keeper.tx - keeper.x) * Math.min(1, dt * 7);
        if (ball.t >= 1) {
          phase = 'wait'; timer = 0.85;
          const saved = Math.abs(ball.tx - keeper.tx) < 62;
          if (saved) sfx.boom(); else { goals++; sh.updateScore(goals); sfx.coin(); }
        }
      } else if (phase === 'wait') {
        timer -= dt;
        if (timer <= 0) {
          round++;
          if (round > 5) { phase = 'done'; sfx.win(); sh.showOverlay('SHOOTOUT OVER!', `You scored ${goals} / 5 goals!`, '▶ Shoot Again', reset); }
          else { sh.setStat3(`${round}/5`); resetRound(); }
        }
      }
      ctx.fillStyle = '#0f4c2f'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0c1f38'; ctx.fillRect(0, 0, w, 250);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeRect(170, 72, w - 340, 185);
      // Keeper
      ctx.fillStyle = '#ff5d7a'; ctx.fillRect(keeper.x - 28, 155, 56, 86);
      ctx.fillStyle = '#ffe5c8'; ctx.beginPath(); ctx.arc(keeper.x, 140, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 64. WINDBORNE ARCHERY
  A.register('archery_wind', () => {
    const sh = A.createShell({ id: 'archery_wind', title: 'Windborne Archery', genre: 'PRECISION SKILL', stat3Label: 'ARROWS', hint: 'Hold Mouse to draw bow, aim for the moving bullseye & release!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 500);
    let arrows, flying, tgtY, tgtVy, wind, drawing, drawP, ptr, score;
    const reset = () => { arrows = 10; flying = null; tgtY = h / 2; tgtVy = 110; wind = rand(-90, 90); drawing = false; drawP = 0; ptr = { x: 400, y: 240 }; score = 0; sh.setStat1(0); sh.setStat3(arrows); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => { if (arrows > 0 && !flying) { drawing = true; drawP = 0; ptr = cPtr(canvas, e); } });
    canvas.addEventListener('pointermove', (e) => { ptr = cPtr(canvas, e); });
    window.addEventListener('pointerup', () => {
      if (!drawing) return; drawing = false;
      const ang = Math.atan2(ptr.y - (h - 140), ptr.x - 95);
      const spd = 420 + drawP * 540;
      flying = { x: 95, y: h - 140, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd };
      arrows--; sh.setStat3(arrows); sfx.pop(620);
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      tgtY += tgtVy * dt; if (tgtY < 100 || tgtY > h - 110) tgtVy = -tgtVy;
      if (drawing) drawP = clamp(drawP + dt * 1.15, 0, 1);
      if (flying) {
        flying.vx += wind * dt; flying.vy += 420 * dt;
        flying.x += flying.vx * dt; flying.y += flying.vy * dt;
        if (flying.x >= 740 && flying.x <= 770 && Math.abs(flying.y - tgtY) < 58) {
          const d = Math.abs(flying.y - tgtY);
          const pts = d < 14 ? 50 : d < 32 ? 25 : 10;
          score += pts; sh.updateScore(score); sfx.coin(); flying = null; wind = rand(-110, 110);
          if (arrows === 0) { sfx.win(); sh.showOverlay('ARCHERY COMPLETE!', `Final Score: ${score}`, '▶ Shoot Again', reset); }
        } else if (flying.x > w + 30 || flying.y > h + 30) {
          flying = null; wind = rand(-110, 110);
          if (arrows === 0) { sfx.win(); sh.showOverlay('ARCHERY COMPLETE!', `Final Score: ${score}`, '▶ Shoot Again', reset); }
        }
      }
      ctx.fillStyle = '#0c182c'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#98abc9'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(`WIND: ${wind >= 0 ? '→' : '←'} ${Math.abs(Math.round(wind))}`, 24, 30);
      // Target
      [56, 36, 16].forEach((r, i) => { ctx.fillStyle = ['#ffffff', '#38e8ff', '#ff5d7a'][i]; ctx.beginPath(); ctx.ellipse(750, tgtY, 10, r, 0, 0, Math.PI * 2); ctx.fill(); });
      // Bow
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(95, h - 140, 28, -1.1, 1.1); ctx.stroke();
      if (drawing) { ctx.fillStyle = '#38e8ff'; ctx.fillRect(60, h - 90, 90 * drawP, 8); }
      if (flying) {
        const a = Math.atan2(flying.vy, flying.vx);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(flying.x - Math.cos(a) * 26, flying.y - Math.sin(a) * 26); ctx.lineTo(flying.x, flying.y); ctx.stroke();
      }
      requestAnimationFrame(loop);
    })(lt);
  });

  // 65. NEON STRIKE BOWLING
  A.register('bowling_lanes', () => {
    const sh = A.createShell({ id: 'bowling_lanes', title: 'Neon Strike Bowling', genre: 'SPORTS SKILL', stat1Label: 'PINS', stat3Label: 'FRAME', hint: 'Move Mouse to position ball & Click to roll for a Strike!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(520, 620);
    let pins, ball, frame, total, rolling, timer;
    const setupPins = () => {
      pins = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) {
        pins.push({ x: w / 2 + (c - r / 2) * 34, y: 145 - r * 28, vx: 0, vy: 0, down: false });
      }
    };
    const resetBall = () => { ball = { x: w / 2, y: h - 72, vx: 0, vy: 0, r: 18 }; rolling = false; };
    const reset = () => { frame = 1; total = 0; setupPins(); resetBall(); sh.setStat1(0); sh.setStat3('1/10'); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointermove', (e) => { if (!rolling) ball.x = clamp(cPtr(canvas, e).x, 125, w - 125); });
    canvas.addEventListener('pointerdown', (e) => {
      if (rolling || frame > 10) return;
      const p = cPtr(canvas, e);
      ball.vx = clamp((p.x - ball.x) * 1.4, -140, 140); ball.vy = -560; rolling = true; timer = 1.6; sfx.pop(360);
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      if (rolling) {
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        pins.forEach(p => {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (!p.down && Math.hypot(ball.x - p.x, ball.y - p.y) < ball.r + 12) {
            p.down = true; p.vx = (p.x - ball.x) * 10 + rand(-60, 60); p.vy = -260; sfx.bounce(540);
          }
          pins.forEach(o => {
            if (p.down && !o.down && Math.hypot(p.x - o.x, p.y - o.y) < 22) { o.down = true; o.vx = (o.x - p.x) * 8; o.vy = -210; sfx.bounce(480); }
          });
        });
        timer -= dt;
        if (timer <= 0 || ball.y < -30) {
          const knocked = pins.filter(p => p.down).length;
          total += knocked; sh.updateScore(total); if (knocked === 10) sfx.coin();
          frame++;
          if (frame > 10) { rolling = false; sfx.win(); sh.showOverlay('GAME COMPLETE!', `10-Frame Score: ${total} / 100 pins!`, '▶ Bowl Again', reset); }
          else { sh.setStat3(`${frame}/10`); setupPins(); resetBall(); }
        }
      }
      ctx.fillStyle = '#0a1020'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b07d4b'; ctx.fillRect(100, 30, w - 200, h - 40);
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 4; ctx.strokeRect(100, 30, w - 200, h - 40);
      pins.forEach(p => { ctx.fillStyle = p.down ? 'rgba(255,93,122,0.55)' : '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 66. ALPINE SLALOM (SKIING)
  A.register('ski_slalom', () => {
    const sh = A.createShell({ id: 'ski_slalom', title: 'Alpine Slalom', genre: 'SPORTS ARCADE', stat3Label: 'GATES', hint: 'A/D or Left/Right Carve downhill • Pass through glowing gates & dodge pine trees!' });
    const { ctx, w, h } = sh.makeCanvas(760, 540);
    let sx, svx, trees, gates, score, gateCnt, over;
    const keys = {};
    const reset = () => { sx = w / 2; svx = 0; trees = []; gates = []; score = 0; gateCnt = 0; over = false; sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now(), tT = 0.2, gT = 1.1;
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        const dir = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
        svx += dir * 920 * dt; svx *= Math.exp(-3.5 * dt); sx = clamp(sx + svx * dt, 24, w - 24);
        const spd = 280 + Math.min(260, score * 0.2);
        score += dt * 20; sh.updateScore(Math.floor(score));
        tT -= dt; if (tT <= 0) { trees.push({ x: rand(26, w - 26), y: h + 30 }); tT = rand(0.18, 0.36); }
        gT -= dt; if (gT <= 0) { gates.push({ x: rand(120, w - 120), y: h + 30, got: false }); gT = 1.6; }
        trees.forEach(t => { t.y -= spd * dt; if (Math.hypot(t.x - sx, t.y - 130) < 22) { over = true; sfx.boom(); sh.showOverlay('TREE WIPEOUT!', `Score: ${Math.floor(score)} · Gates: ${gateCnt}`, '▶ Ski Again', reset); } });
        gates.forEach(g => { g.y -= spd * dt; if (!g.got && Math.abs(g.y - 130) < 18 && Math.abs(g.x - sx) < 58) { g.got = true; gateCnt++; score += 50; sh.setStat3(gateCnt); sfx.coin(); } });
        trees = trees.filter(t => t.y > -40); gates = gates.filter(g => g.y > -40);
      }
      ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, w, h);
      gates.forEach(g => { ctx.fillStyle = g.got ? '#00e08a' : '#ff5d7a'; ctx.fillRect(g.x - 56, g.y - 18, 8, 30); ctx.fillRect(g.x + 48, g.y - 18, 8, 30); });
      trees.forEach(t => { ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.moveTo(t.x, t.y - 24); ctx.lineTo(t.x - 16, t.y + 12); ctx.lineTo(t.x + 16, t.y + 12); ctx.closePath(); ctx.fill(); });
      ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(sx, 130, 12, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 67. SKY STACKER (STACK TOWER)
  A.register('stack_tower', () => {
    const sh = A.createShell({ id: 'stack_tower', title: 'Sky Stacker', genre: 'TIMING SKILL', hideStat3: true, hint: 'Click or Press Space at the exact moment to stack blocks higher!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(520, 600);
    let stack, cur, over;
    const drop = () => {
      if (over) return;
      const top = stack[stack.length - 1];
      const left = Math.max(top.x, cur.x), right = Math.min(top.x + top.w, cur.x + cur.w);
      const ov = right - left;
      if (ov <= 4) { over = true; sfx.lose(); sh.showOverlay('TOWER COLLAPSED!', `Stacked ${stack.length - 1} floors!`, '▶ Stack Again', reset); return; }
      const perfect = Math.abs(cur.x - top.x) < 6;
      const nx = perfect ? top.x : left, nw = perfect ? top.w : ov;
      stack.push({ x: nx, w: nw, hue: cur.hue });
      sh.updateScore(stack.length - 1);
      if (perfect) sfx.coin(); else sfx.note(stack.length);
      cur = { x: 40, w: nw, vx: (220 + stack.length * 14) * (stack.length % 2 ? 1 : -1), hue: (cur.hue + 14) % 360 };
    };
    const reset = () => { stack = [{ x: w / 2 - 110, w: 220, hue: 190 }]; cur = { x: 40, w: 220, vx: 230, hue: 204 }; over = false; sh.setStat1(0); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', drop);
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); drop(); } });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) { cur.x += cur.vx * dt; if (cur.x < 10) { cur.x = 10; cur.vx = Math.abs(cur.vx); } if (cur.x + cur.w > w - 10) { cur.x = w - 10 - cur.w; cur.vx = -Math.abs(cur.vx); } }
      ctx.fillStyle = '#090e1c'; ctx.fillRect(0, 0, w, h);
      const bh = 28, camShift = Math.max(0, (stack.length - 12) * bh);
      stack.forEach((s, i) => { ctx.fillStyle = `hsl(${s.hue},85%,54%)`; ctx.fillRect(s.x, h - 40 - i * bh + camShift, s.w, bh - 2); });
      if (!over) { ctx.fillStyle = `hsl(${cur.hue},90%,60%)`; ctx.fillRect(cur.x, h - 40 - stack.length * bh + camShift, cur.w, bh - 2); }
      requestAnimationFrame(loop);
    })(lt);
  });

  // 68. CYBER PINBALL
  A.register('pinball_neon', () => {
    const sh = A.createShell({ id: 'pinball_neon', title: 'Cyber Pinball', genre: 'PHYSICS ARCADE', stat3Label: 'BALLS', hint: 'A / Left Flipper • D / Right Flipper • Space Launch Plunger!' });
    const { ctx, w, h } = sh.makeCanvas(480, 640);
    const BUMPERS = [{ x: 165, y: 185, r: 30, c: '#ff5d7a' }, { x: 315, y: 185, r: 30, c: '#38e8ff' }, { x: 240, y: 280, r: 34, c: '#ffd166' }, { x: 145, y: 340, r: 22, c: '#00e08a' }, { x: 335, y: 340, r: 22, c: '#a78bfa' }];
    let ball, ballsLeft, score, leftUp, rightUp, over;
    const launch = () => { ball = { x: w - 42, y: h - 90, vx: rand(-65, -25), vy: -860, r: 11 }; sfx.pop(540); };
    const reset = () => { ballsLeft = 3; score = 0; leftUp = false; rightUp = false; over = false; launch(); sh.setStat1(0); sh.setStat3(3); sh.hideOverlay(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftUp = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') rightUp = true;
      if (e.code === 'Space' && !over && ball.y > h - 120) { e.preventDefault(); ball.vy = -880; }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftUp = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') rightUp = false;
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.035); lt = now;
      if (!over) {
        ball.vy += 680 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.x < 24) { ball.x = 24; ball.vx = Math.abs(ball.vx) * 0.85; }
        if (ball.x > w - 24) { ball.x = w - 24; ball.vx = -Math.abs(ball.vx) * 0.85; }
        if (ball.y < 24) { ball.y = 24; ball.vy = Math.abs(ball.vy) * 0.85; }
        BUMPERS.forEach(b => {
          const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy);
          if (d < b.r + ball.r) {
            const nx = dx / d, ny = dy / d;
            ball.x = b.x + nx * (b.r + ball.r); ball.y = b.y + ny * (b.r + ball.r);
            ball.vx = nx * 460; ball.vy = ny * 460; score += 50; sh.updateScore(score); sfx.coin();
          }
        });
        // Flipper zones
        if (ball.y > h - 108 && ball.y < h - 55) {
          if (ball.x > 85 && ball.x < 230 && ball.vy > 0) {
            ball.vy = leftUp ? -690 : -260; ball.vx = leftUp ? rand(90, 260) : ball.vx + 80; sfx.bounce(leftUp ? 640 : 340);
          } else if (ball.x > 250 && ball.x < 395 && ball.vy > 0) {
            ball.vy = rightUp ? -690 : -260; ball.vx = rightUp ? rand(-260, -90) : ball.vx - 80; sfx.bounce(rightUp ? 640 : 340);
          }
        }
        if (ball.y > h + 20) {
          ballsLeft--; sh.setStat3(ballsLeft); sfx.boom();
          if (ballsLeft <= 0) { over = true; sfx.lose(); sh.showOverlay('TILT / GAME OVER', `Pinball Score: ${score}`, '▶ Play Again', reset); }
          else launch();
        }
      }
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 5; ctx.strokeRect(12, 12, w - 24, h - 24);
      BUMPERS.forEach(b => { ctx.shadowColor = b.c; ctx.shadowBlur = 16; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.shadowBlur = 0;
      // Flippers
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(95, h - 85); ctx.lineTo(222, leftUp ? h - 115 : h - 55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(385, h - 85); ctx.lineTo(258, rightUp ? h - 115 : h - 55); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 69. NEON PLINKO
  A.register('plinko_drop', () => {
    const sh = A.createShell({ id: 'plinko_drop', title: 'Neon Plinko', genre: 'PHYSICS ARCADE', stat1Label: 'POINTS', stat3Label: 'CHIPS', hint: 'Click anywhere near the top to drop glowing chips through the peg pyramid!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(680, 560);
    const MULTS = [100, 40, 20, 10, 50, 10, 20, 40, 100];
    let pegs = [], chips = [], score, left;
    for (let r = 0; r < 8; r++) for (let c = 0; c <= r + 2; c++) {
      pegs.push({ x: w / 2 + (c - (r + 2) / 2) * 56, y: 90 + r * 48 });
    }
    const reset = () => { chips = []; score = 0; left = 15; sh.setStat1(0); sh.setStat3(left); sh.hideOverlay(); };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', (e) => {
      if (left <= 0) return;
      const p = cPtr(canvas, e);
      chips.push({ x: clamp(p.x, 120, w - 120), y: 34, vx: rand(-20, 20), vy: 0, c: pick(['#38e8ff', '#ff5d7a', '#ffd166', '#00e08a']) });
      left--; sh.setStat3(left); sfx.pop(580);
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i]; c.vy += 680 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.x < 24 || c.x > w - 24) c.vx = -c.vx * 0.7;
        pegs.forEach(p => {
          const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy);
          if (d < 15) { const nx = dx / d, ny = dy / d; c.x = p.x + nx * 15; c.y = p.y + ny * 15; c.vx = nx * 170 + rand(-45, 45); c.vy = Math.min(ny * 170, -60); sfx.bounce(620); }
        });
        if (c.y > h - 42) {
          const slot = clamp(Math.floor((c.x / w) * MULTS.length), 0, MULTS.length - 1);
          score += MULTS[slot]; sh.updateScore(score); sfx.coin(); chips.splice(i, 1);
          if (left === 0 && chips.length === 0) { sfx.win(); sh.showOverlay('ALL CHIPS DROPPED!', `Total Plinko Score: ${score}`, '▶ Drop Again', reset); }
        }
      }
      ctx.fillStyle = '#070c18'; ctx.fillRect(0, 0, w, h);
      const sw = w / MULTS.length;
      MULTS.forEach((m, i) => {
        ctx.fillStyle = m >= 100 ? '#ff5d7a' : m >= 40 ? '#ffd166' : '#1e3a5f';
        ctx.fillRect(i * sw + 2, h - 44, sw - 4, 40);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`+${m}`, i * sw + sw / 2, h - 18);
      });
      ctx.fillStyle = '#e2e8f0'; pegs.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill(); });
      chips.forEach(c => { ctx.fillStyle = c.c; ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, Math.PI * 2); ctx.fill(); });
      requestAnimationFrame(loop);
    })(lt);
  });

  // 70. APOLLO LANDER (LUNAR LANDER)
  A.register('lunar_lander', () => {
    const sh = A.createShell({ id: 'lunar_lander', title: 'Apollo Lander', genre: 'PHYSICS SIM', stat1Label: 'LANDINGS', stat3Label: 'FUEL', hint: 'W / Up Thrust • A/D Rotate • Touch down softly on the glowing green pad!' });
    const { ctx, w, h } = sh.makeCanvas(820, 520);
    let ship, padX, fuel, landings, over;
    const keys = {};
    const nextPad = () => { ship = { x: rand(120, w - 120), y: 70, vx: rand(-45, 45), vy: 0, a: -Math.PI / 2 }; padX = rand(140, w - 140); fuel = 100; over = false; sh.setStat3('100%'); };
    const reset = () => { landings = 0; sh.setStat1(0); sh.hideOverlay(); nextPad(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (keys.ArrowLeft || keys.KeyA) ship.a -= 2.4 * dt;
        if (keys.ArrowRight || keys.KeyD) ship.a += 2.4 * dt;
        const thrusting = (keys.ArrowUp || keys.KeyW || keys.Space) && fuel > 0;
        if (thrusting) { ship.vx += Math.cos(ship.a) * 190 * dt; ship.vy += Math.sin(ship.a) * 190 * dt; fuel = Math.max(0, fuel - 18 * dt); sh.setStat3(`${Math.round(fuel)}%`); }
        ship.vy += 82 * dt; ship.x = clamp(ship.x + ship.vx * dt, 20, w - 20); ship.y += ship.vy * dt;
        if (ship.y >= h - 42) {
          const onPad = Math.abs(ship.x - padX) < 52;
          const soft = Math.hypot(ship.vx, ship.vy) < 95 && Math.abs(ship.a + Math.PI / 2) < 0.45;
          if (onPad && soft) { landings++; sh.updateScore(landings); sfx.win(); nextPad(); }
          else { over = true; sfx.boom(); sh.showOverlay('CRASH LANDING!', `Safe Landings: ${landings} (Keep speed < 95 & upright!)`, '▶ Retry Mission', reset); }
        }
      }
      ctx.fillStyle = '#050811'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#334155'; ctx.fillRect(0, h - 26, w, 26);
      ctx.fillStyle = '#00e08a'; ctx.fillRect(padX - 52, h - 30, 104, 8);
      ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.a + Math.PI / 2);
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-13, 12); ctx.lineTo(13, 12); ctx.closePath(); ctx.fill();
      if ((keys.ArrowUp || keys.KeyW || keys.Space) && fuel > 0 && !over) { ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(0, 28); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      requestAnimationFrame(loop);
    })(lt);
  });

  // 71. GRAPPLE SWING
  A.register('pendulum_swing', () => {
    const sh = A.createShell({ id: 'pendulum_swing', title: 'Grapple Swing', genre: 'MOMENTUM SKILL', hideStat3: true, hint: 'Hold Mouse or Space to grapple onto the nearest glowing ceiling anchor & swing forward!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 480);
    let p, anchors, hooked, ropeLen, camX, score, over;
    const reset = () => {
      p = { x: 100, y: 200, vx: 240, vy: 0 }; anchors = [];
      for (let x = 220; x < 6000; x += 220) anchors.push({ x, y: rand(65, 130) });
      hooked = null; ropeLen = 0; camX = 0; score = 0; over = false; sh.setStat1(0); sh.hideOverlay();
    };
    const grab = () => {
      if (over) return;
      let best = null, bd = 420;
      anchors.forEach(a => { const d = Math.hypot(a.x - p.x, a.y - p.y); if (a.x > p.x - 40 && d < bd) { bd = d; best = a; } });
      if (best) { hooked = best; ropeLen = Math.max(70, bd); sfx.pop(600); }
    };
    sh.onRestart = reset;
    canvas.addEventListener('pointerdown', grab);
    window.addEventListener('pointerup', () => { hooked = null; });
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (!hooked) grab(); } });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') hooked = null; });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.04); lt = now;
      if (!over) {
        p.vy += 760 * dt;
        if (hooked) {
          p.vx += 130 * dt;
          const dx = p.x - hooked.x, dy = p.y - hooked.y, d = Math.hypot(dx, dy) || 1;
          if (d > ropeLen) {
            const nx = dx / d, ny = dy / d;
            p.x = hooked.x + nx * ropeLen; p.y = hooked.y + ny * ropeLen;
            const dot = p.vx * nx + p.vy * ny;
            if (dot > 0) { p.vx -= dot * nx; p.vy -= dot * ny; }
          }
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        camX = Math.max(camX, p.x - 240);
        score = Math.max(score, Math.floor((p.x - 100) / 12)); sh.updateScore(score);
        if (p.y > h + 40) { over = true; sfx.lose(); sh.showOverlay('FELL INTO CHASM', `Swung ${score}m!`, '▶ Swing Again', reset); }
      }
      ctx.fillStyle = '#070d1c'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(-camX, 0);
      anchors.forEach(a => { if (a.x > camX - 40 && a.x < camX + w + 40) { ctx.fillStyle = a === hooked ? '#00e08a' : '#ffd166'; ctx.beginPath(); ctx.arc(a.x, a.y, 9, 0, Math.PI * 2); ctx.fill(); } });
      if (hooked) { ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(hooked.x, hooked.y); ctx.stroke(); }
      ctx.fillStyle = '#ff5d7a'; ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      requestAnimationFrame(loop);
    })(lt);
  });
})();
