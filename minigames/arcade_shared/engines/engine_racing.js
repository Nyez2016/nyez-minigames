(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. MIDNIGHT HIGHWAY (highway_rush)
  // =========================================================================
  A.register('highway_rush', () => {
    const sh = A.createShell({
      id: 'highway_rush', title: 'Midnight Highway', genre: 'HIGHWAY RACER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'SPEED',
      hint: 'A/D or ←/→ Steer Lanes • W/↑/Space Nitro Boost • Dodge traffic & grab coins!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(760, 560);
    const roadX = 160, roadW = 440, lanes = 4, laneW = roadW / lanes;
    let keys = {}, px, targetLane, speed, nitro, score, dist, cars, coins, sparks, roadOff, over, combo, comboT;

    function reset() {
      targetLane = 1; px = roadX + laneW * 1.5;
      speed = 360; nitro = 100; score = 0; dist = 0;
      cars = []; coins = []; sparks = []; roadOff = 0;
      over = false; combo = 0; comboT = 0;
      sh.setStat1(0); sh.setStat3('120 km/h');
    }
    sh.onRestart = reset;

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) e.preventDefault();
      if (!keys[e.code] && !over) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { targetLane = A.clamp(targetLane - 1, 0, lanes - 1); A.sfx.click(); }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') { targetLane = A.clamp(targetLane + 1, 0, lanes - 1); A.sfx.click(); }
      }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width);
      const ln = A.clamp(Math.floor((mx - roadX) / laneW), 0, lanes - 1);
      targetLane = ln; A.sfx.click();
    });

    let spawnT = 0, coinT = 0, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const boosting = (keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && nitro > 2;
        if (boosting) nitro = Math.max(0, nitro - 38 * dt);
        else nitro = Math.min(100, nitro + 14 * dt);

        const baseSpd = 350 + Math.min(340, dist * 0.045);
        const curSpd = boosting ? baseSpd * 1.55 : baseSpd;
        speed = A.lerp(speed, curSpd, 8 * dt);
        dist += speed * dt * 0.25;
        roadOff = (roadOff + speed * dt) % 64;
        score += Math.floor((boosting ? 2.2 : 1) * speed * dt * 0.08);
        if (comboT > 0) comboT -= dt; else combo = 0;

        const tx = roadX + (targetLane + 0.5) * laneW;
        px = A.lerp(px, tx, 14 * dt);

        spawnT -= dt;
        if (spawnT <= 0) {
          const ln = A.randInt(0, lanes - 1);
          const clear = !cars.some(c => c.lane === ln && c.y < 140);
          if (clear) {
            const colors = ['#ff4d6d','#ff9f1c','#a855f7','#3b82f6','#10b981'];
            cars.push({ lane: ln, x: roadX + (ln + 0.5) * laneW, y: -90, w: 50, h: 86, spd: A.rand(120, 220), col: A.pick(colors), passed: false });
          }
          spawnT = Math.max(0.32, 0.92 - dist * 0.00012);
        }
        coinT -= dt;
        if (coinT <= 0) {
          const ln = A.randInt(0, lanes - 1);
          coins.push({ x: roadX + (ln + 0.5) * laneW, y: -30, r: 14 });
          coinT = A.rand(0.65, 1.3);
        }

        const py = h - 105;
        for (let i = cars.length - 1; i >= 0; i--) {
          const c = cars[i];
          c.y += (speed - c.spd) * dt;
          if (!c.passed && c.y > py + 20) {
            c.passed = true;
            if (Math.abs(c.x - px) < laneW * 1.15) {
              combo++; comboT = 2.5; score += 45 * combo; A.sfx.pop(540 + combo * 40);
              for (let k = 0; k < 8; k++) sparks.push({ x: px, y: py, vx: A.rand(-120,120), vy: A.rand(-120,60), life: 0.4, col: '#38e8ff' });
            }
          }
          if (Math.abs(c.x - px) < 42 && Math.abs(c.y - py) < 72) {
            over = true; A.sfx.boom();
            sh.updateScore(score);
            sh.showOverlay('WRECKED!', `Distance: ${Math.floor(dist)}m • Score: ${score}`, '▶ Race Again', reset, 'MIDNIGHT HIGHWAY');
          }
          if (c.y > h + 120) cars.splice(i, 1);
        }
        for (let i = coins.length - 1; i >= 0; i--) {
          const c = coins[i]; c.y += speed * dt;
          if (Math.hypot(c.x - px, c.y - py) < 38) {
            score += 100; nitro = Math.min(100, nitro + 18); A.sfx.coin();
            for (let k = 0; k < 10; k++) sparks.push({ x: c.x, y: c.y, vx: A.rand(-150,150), vy: A.rand(-150,150), life: 0.45, col: '#ffd166' });
            coins.splice(i, 1); continue;
          }
          if (c.y > h + 40) coins.splice(i, 1);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) sparks.splice(i, 1);
        }
        sh.updateScore(score);
        sh.setStat3(`${Math.floor(speed * 0.45)} km/h`);
      }

      // Draw
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#070b1e'); bg.addColorStop(1, '#120826');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Synthwave side neon strips
      for (let y = (roadOff % 64) - 64; y < h; y += 64) {
        ctx.fillStyle = 'rgba(255,46,147,0.22)';
        ctx.fillRect(28, y, 100, 6);
        ctx.fillRect(w - 128, y, 100, 6);
      }

      // Road
      ctx.fillStyle = '#141a2b'; ctx.fillRect(roadX, 0, roadW, h);
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(roadX, 0); ctx.lineTo(roadX, h); ctx.moveTo(roadX + roadW, 0); ctx.lineTo(roadX + roadW, h); ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.setLineDash([28, 36]); ctx.lineDashOffset = -roadOff;
      for (let i = 1; i < lanes; i++) {
        ctx.beginPath(); ctx.moveTo(roadX + i * laneW, 0); ctx.lineTo(roadX + i * laneW, h); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Coins
      coins.forEach(c => {
        ctx.save(); ctx.translate(c.x, c.y);
        ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff5cc'; ctx.beginPath(); ctx.arc(-3, -3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Traffic cars
      cars.forEach(c => {
        ctx.save(); ctx.translate(c.x, c.y);
        ctx.fillStyle = c.col; ctx.shadowColor = c.col; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.roundRect(-24, -42, 48, 84, 10); ctx.fill();
        ctx.fillStyle = 'rgba(10,16,30,0.85)'; ctx.fillRect(-18, -18, 36, 32);
        ctx.fillStyle = '#ff3b5c'; ctx.fillRect(-20, 34, 12, 6); ctx.fillRect(8, 34, 12, 6);
        ctx.restore();
      });

      // Player car + headlights
      const py = h - 105;
      ctx.save(); ctx.translate(px, py);
      const beam = ctx.createLinearGradient(0, -40, 0, -210);
      beam.addColorStop(0, 'rgba(56,232,255,0.34)'); beam.addColorStop(1, 'rgba(56,232,255,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(-18, -40); ctx.lineTo(-55, -210); ctx.lineTo(55, -210); ctx.lineTo(18, -40); ctx.fill();
      ctx.fillStyle = '#00e08a'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.roundRect(-24, -44, 48, 88, 12); ctx.fill();
      ctx.fillStyle = '#071426'; ctx.beginPath(); ctx.roundRect(-17, -18, 34, 34, 6); ctx.fill();
      ctx.fillStyle = '#38e8ff'; ctx.fillRect(-18, -42, 12, 6); ctx.fillRect(6, -42, 12, 6);
      ctx.restore();

      sparks.forEach(s => { ctx.fillStyle = s.col; ctx.globalAlpha = Math.max(0, s.life * 2); ctx.fillRect(s.x - 3, s.y - 3, 6, 6); });
      ctx.globalAlpha = 1;

      // Nitro gauge
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(24, h - 42, 120, 18);
      ctx.fillStyle = '#38e8ff'; ctx.fillRect(26, h - 40, (116 * nitro) / 100, 14);
      ctx.fillStyle = '#e2f6ff'; ctx.font = 'bold 11px system-ui'; ctx.fillText('NITRO', 26, h - 48);
      if (combo > 1) {
        ctx.fillStyle = '#ffd166'; ctx.font = '900 20px system-ui'; ctx.fillText(`NEAR MISS x${combo}!`, roadX + 12, 38);
      }
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 2. DUST RALLY (rally_cross)
  // =========================================================================
  A.register('rally_cross', () => {
    const sh = A.createShell({
      id: 'rally_cross', title: 'Dust Rally', genre: 'TOP-DOWN RALLY',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'LAP',
      hint: 'WASD / Arrows Drive & Drift • Complete 3 Laps ahead of 3 Rally Rivals!'
    });
    const { ctx, w, h } = sh.makeCanvas(860, 540);
    const cx = w / 2, cy = h / 2, rx = 340, ry = 195;
    let keys = {}, p, rivals, dust, lap, checkHalf, raceT, over;

    function reset() {
      p = { x: cx, y: cy + ry, vx: 0, vy: 0, ang: 0 };
      rivals = [
        { ang: 0.08, lane: -34, spd: 0.68, col: '#ff5d73', lap: 1 },
        { ang: -0.08, lane: 28, spd: 0.63, col: '#38e8ff', lap: 1 },
        { ang: -0.18, lane: -6, spd: 0.72, col: '#a855f7', lap: 1 },
      ];
      dust = []; lap = 1; checkHalf = false; raceT = 0; over = false;
      sh.setStat1(0); sh.setStat3('1 / 3');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        raceT += dt;
        const accel = (keys['ArrowUp'] || keys['KeyW']) ? 460 : (keys['ArrowDown'] || keys['KeyS']) ? -260 : 0;
        const steer = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        const spd = Math.hypot(p.vx, p.vy);
        p.ang += steer * (2.9 + Math.min(1.2, spd * 0.004)) * dt;
        p.vx += Math.cos(p.ang) * accel * dt;
        p.vy += Math.sin(p.ang) * accel * dt;

        // Lateral drift grip
        const fx = Math.cos(p.ang), fy = Math.sin(p.ang);
        const fwd = p.vx * fx + p.vy * fy;
        const lat = -p.vx * fy + p.vy * fx;
        const nLat = lat * Math.pow(0.06, dt);
        p.vx = fx * fwd - fy * nLat;
        p.vy = fy * fwd + fx * nLat;

        // Check off-track friction
        const normD = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry);
        const onTrack = normD > 0.64 && normD < 1.24;
        const drag = onTrack ? 0.52 : 0.14;
        p.vx *= Math.pow(drag, dt); p.vy *= Math.pow(drag, dt);
        p.x = A.clamp(p.x + p.vx * dt, 26, w - 26);
        p.y = A.clamp(p.y + p.vy * dt, 26, h - 26);

        if (spd > 85 && Math.random() < 0.7) {
          dust.push({ x: p.x - fx * 16, y: p.y - fy * 16, r: A.rand(4, 9), life: 0.45 });
        }

        // Lap detection (clockwise or counter-clockwise around oval)
        const angPos = Math.atan2((p.y - cy) / ry, (p.x - cx) / rx);
        if (angPos < -0.5 && angPos > -2.5) checkHalf = true;
        if (checkHalf && angPos > 1.2 && angPos < 1.9 && p.y > cy) {
          checkHalf = false; lap++; A.sfx.coin();
          if (lap > 3) {
            over = true;
            const behind = rivals.filter(r => r.lap <= 3).length;
            const place = 4 - behind;
            const pts = Math.max(200, Math.round(3500 - raceT * 35 + (4 - place) * 500));
            sh.updateScore(pts); A.sfx.win();
            sh.showOverlay(`FINISH #${place}!`, `Time: ${raceT.toFixed(1)}s • Score: ${pts}`, '▶ Race Again', reset, 'DUST RALLY');
          } else {
            sh.setStat3(`${lap} / 3`);
          }
        }

        rivals.forEach(r => {
          const prev = r.ang;
          r.ang -= r.spd * dt;
          if (Math.floor(-r.ang / (Math.PI * 2)) > Math.floor(-prev / (Math.PI * 2))) r.lap++;
        });
        for (let i = dust.length - 1; i >= 0; i--) { dust[i].life -= dt; dust[i].r += 10 * dt; if (dust[i].life <= 0) dust.splice(i, 1); }
        sh.setStat1(Math.max(0, Math.round(lap * 400 - raceT * 5)));
      }

      // Grass + Dirt track
      ctx.fillStyle = '#1b3b24'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = '#9b6b43'; ctx.lineWidth = 104;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#c48f5a'; ctx.lineWidth = 84;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.setLineDash([14, 18]);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      // Start/finish checkered line
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#fff' : '#111';
        ctx.fillRect(-6, ry - 48 + i * 12, 12, 12);
      }
      ctx.restore();

      dust.forEach(d => {
        ctx.fillStyle = `rgba(218,179,134,${d.life * 0.9})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      });

      // Rivals
      rivals.forEach(r => {
        const x = cx + Math.cos(r.ang + Math.PI / 2) * (rx + r.lane);
        const y = cy + Math.sin(r.ang + Math.PI / 2) * (ry + r.lane * 0.6);
        const dir = Math.atan2(-Math.cos(r.ang + Math.PI / 2) * ry, Math.sin(r.ang + Math.PI / 2) * rx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(dir + Math.PI);
        ctx.fillStyle = r.col; ctx.beginPath(); ctx.roundRect(-16, -10, 32, 20, 5); ctx.fill();
        ctx.fillStyle = '#0e1726'; ctx.fillRect(-4, -7, 10, 14);
        ctx.restore();
      });

      // Player
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.roundRect(-18, -11, 36, 22, 6); ctx.fill();
      ctx.fillStyle = '#101828'; ctx.fillRect(-4, -8, 12, 16);
      ctx.fillStyle = '#ff4d6d'; ctx.fillRect(-18, -8, 5, 16);
      ctx.restore();

      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.fillText(`TIME ${raceT.toFixed(1)}s`, 18, 28);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 3. JET SKI RUSH (boat_slalom)
  // =========================================================================
  A.register('boat_slalom', () => {
    const sh = A.createShell({
      id: 'boat_slalom', title: 'Jet Ski Rush', genre: 'WATER SLALOM',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'STREAK',
      hint: 'A/D or ←/→ or Mouse Steer • Pass between glowing Red & Green buoys & hit wave ramps!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(780, 540);
    let keys = {}, bx, vx, jumpZ, jumpV, score, streak, gates, ramps, foam, waveT, over, mouseX = null;

    function reset() {
      bx = w / 2; vx = 0; jumpZ = 0; jumpV = 0;
      score = 0; streak = 0; gates = []; ramps = []; foam = []; waveT = 0; over = false;
      sh.setStat1(0); sh.setStat3('0x');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouseX = (e.clientX - r.left) * (w / r.width);
    });
    canvas.addEventListener('pointerleave', () => { mouseX = null; });

    let gateT = 0.4, rampT = 2.5, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      waveT += dt;
      if (!over) {
        const spd = 250 + Math.min(260, score * 0.12);
        const dir = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        if (dir !== 0) vx += dir * 1350 * dt;
        else if (mouseX !== null) vx += A.clamp((mouseX - bx) * 9, -650, 650) * dt * 2.4;
        vx *= Math.pow(0.08, dt);
        bx = A.clamp(bx + vx * dt, 50, w - 50);

        if (jumpZ > 0 || jumpV !== 0) {
          jumpZ += jumpV * dt; jumpV -= 950 * dt;
          if (jumpZ <= 0) { jumpZ = 0; jumpV = 0; A.sfx.bounce(280); }
        }

        const by = h - 110;
        if (jumpZ === 0) foam.push({ x: bx + A.rand(-8, 8), y: by + 26, r: 7, life: 0.65 });

        gateT -= dt;
        if (gateT <= 0) {
          const gapW = Math.max(125, 195 - streak * 2);
          const gx = A.rand(80 + gapW / 2, w - 80 - gapW / 2);
          gates.push({ x: gx, gap: gapW, y: -30, checked: false });
          gateT = Math.max(0.75, 1.45 - score * 0.00025);
        }
        rampT -= dt;
        if (rampT <= 0) {
          ramps.push({ x: A.rand(120, w - 120), y: -40, hit: false });
          rampT = A.rand(2.6, 4.5);
        }

        for (let i = gates.length - 1; i >= 0; i--) {
          const g = gates[i]; g.y += spd * dt;
          if (!g.checked && g.y >= by) {
            g.checked = true;
            if (Math.abs(bx - g.x) <= g.gap / 2 + 8) {
              streak++; score += 50 + streak * 15; A.sfx.coin();
              sh.updateScore(score); sh.setStat3(`${streak}x`);
            } else if (jumpZ < 12) {
              over = true; A.sfx.lose(); sh.updateScore(score);
              sh.showOverlay('MISSED GATE!', `Streak: ${streak} • Score: ${score}`, '▶ Ride Again', reset, 'JET SKI RUSH');
            }
          }
          if (g.y > h + 40) gates.splice(i, 1);
        }
        for (let i = ramps.length - 1; i >= 0; i--) {
          const r = ramps[i]; r.y += spd * dt;
          if (!r.hit && Math.abs(bx - r.x) < 34 && Math.abs(by - r.y) < 30 && jumpZ < 8) {
            r.hit = true; jumpV = 360; score += 120; A.sfx.pop(740); sh.updateScore(score);
          }
          if (r.y > h + 50) ramps.splice(i, 1);
        }
        for (let i = foam.length - 1; i >= 0; i--) { foam[i].y += spd * dt * 0.7; foam[i].r += 16 * dt; foam[i].life -= dt; if (foam[i].life <= 0) foam.splice(i, 1); }
      }

      // Ocean waves
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#04395e'); bg.addColorStop(1, '#086788');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(130,240,255,0.16)'; ctx.lineWidth = 2;
      for (let y = ((waveT * 180) % 48) - 48; y < h; y += 48) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.03 + waveT * 4) * 5);
        ctx.stroke();
      }

      foam.forEach(f => {
        ctx.fillStyle = `rgba(220,250,255,${f.life * 0.55})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });

      ramps.forEach(r => {
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(r.x - 28, r.y - 18, 56, 36, 6); ctx.fill();
        ctx.fillStyle = '#081426'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('▲▲', r.x, r.y + 4);
      });

      gates.forEach(g => {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(g.x - g.gap / 2, g.y); ctx.lineTo(g.x + g.gap / 2, g.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(g.x - g.gap / 2, g.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00e08a'; ctx.beginPath(); ctx.arc(g.x + g.gap / 2, g.y, 12, 0, Math.PI * 2); ctx.fill();
      });

      // Jet Ski
      const by = h - 110;
      const sc = 1 + jumpZ * 0.008;
      ctx.save(); ctx.translate(bx, by - jumpZ * 0.45); ctx.scale(sc, sc); ctx.rotate(vx * 0.0005);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 14 + jumpZ * 0.35, 16, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(18, 16); ctx.lineTo(10, 30); ctx.lineTo(-10, 30); ctx.lineTo(-18, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.roundRect(-8, -6, 16, 24, 6); ctx.fill();
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(0, 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 4. VORTEX TUNNEL 3D (tunnel_rush)
  // =========================================================================
  A.register('tunnel_rush', () => {
    const sh = A.createShell({
      id: 'tunnel_rush', title: 'Vortex Tunnel 3D', genre: '3D NEON TUNNEL',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'SPEED',
      hint: 'A/D or ←/→ Rotate around the 3D neon tunnel • Dodge spinning red barriers!'
    });
    const { ctx, w, h } = sh.makeCanvas(820, 540);
    const sides = 8;
    let keys = {}, pAng, score, spd, rings, t, over;

    function reset() {
      pAng = Math.PI / 2; score = 0; spd = 2.6; t = 0; over = false; rings = [];
      for (let i = 1; i <= 14; i++) {
        rings.push({ z: i * 1.1, blocked: i > 3 ? makeBarrier() : [], spin: (i % 3 === 0 ? A.pick([-0.6, 0.6]) : 0), rot: 0, passed: false });
      }
      sh.setStat1(0); sh.setStat3('1.0x');
    }
    function makeBarrier() {
      const cnt = A.randInt(2, 4), start = A.randInt(0, sides - 1), arr = [];
      for (let i = 0; i < cnt; i++) arr.push((start + i) % sides);
      return arr;
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        t += dt;
        spd = 2.8 + Math.min(4.5, score * 0.0025);
        const turn = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        pAng += turn * 3.6 * dt;
        score += Math.floor(spd * dt * 28);
        sh.updateScore(score); sh.setStat3(`${(spd / 2.8).toFixed(1)}x`);

        rings.forEach(r => {
          r.z -= spd * dt;
          r.rot += r.spin * dt;
          if (!r.passed && r.z <= 0.85) {
            r.passed = true;
            // Check player sector (bottom = PI/2 in world, rotated by pAng)
            const rel = ((((Math.PI / 2 - pAng - r.rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
            const sec = Math.floor((rel / (Math.PI * 2)) * sides) % sides;
            if (r.blocked.includes(sec)) {
              over = true; A.sfx.boom(); sh.updateScore(score);
              sh.showOverlay('COLLISION!', `Final Score: ${score}`, '▶ Dive Again', reset, 'VORTEX TUNNEL 3D');
            } else if (r.blocked.length > 0) {
              score += 60; A.sfx.pop(560);
            }
          }
          if (r.z < 0.2) {
            r.z += 15.4; r.blocked = makeBarrier(); r.rot = 0; r.passed = false;
            r.spin = Math.random() < 0.4 ? A.rand(-0.9, 0.9) : 0;
          }
        });
      }

      ctx.fillStyle = '#050712'; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, fov = 440;
      const sorted = [...rings].sort((a, b) => b.z - a.z);

      sorted.forEach(r => {
        const rad = fov / Math.max(0.25, r.z);
        const alpha = A.clamp(1.2 - r.z * 0.08, 0.08, 0.95);
        const hue = (185 + r.z * 14 + t * 30) % 360;
        ctx.strokeStyle = `hsla(${hue},95%,60%,${alpha * 0.7})`;
        ctx.lineWidth = Math.max(1.2, 4 / r.z);
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = (i / sides) * Math.PI * 2 + pAng + r.rot;
          const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Blocked sectors
        r.blocked.forEach(s => {
          const a1 = (s / sides) * Math.PI * 2 + pAng + r.rot;
          const a2 = ((s + 1) / sides) * Math.PI * 2 + pAng + r.rot;
          const rIn = rad * 0.62;
          ctx.fillStyle = `rgba(255,46,99,${alpha * 0.85})`;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad);
          ctx.lineTo(cx + Math.cos(a2) * rad, cy + Math.sin(a2) * rad);
          ctx.lineTo(cx + Math.cos(a2) * rIn, cy + Math.sin(a2) * rIn);
          ctx.lineTo(cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn);
          ctx.closePath(); ctx.fill();
        });
      });

      // Player ship at bottom of tunnel
      ctx.save(); ctx.translate(cx, cy + 188);
      ctx.fillStyle = '#38e8ff'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(18, 12); ctx.lineTo(0, 6); ctx.lineTo(-18, 12); ctx.closePath(); ctx.fill();
      ctx.restore();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. TURBO WHEELIE (bike_trials)
  // =========================================================================
  A.register('bike_trials', () => {
    const sh = A.createShell({
      id: 'bike_trials', title: 'Turbo Wheelie', genre: 'STUNT BIKE',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'FLIPS',
      hint: 'W/↑ Gas • S/↓ Brake • A/D or ←/→ Lean & Flip • Land on your wheels!'
    });
    const { ctx, w, h } = sh.makeCanvas(860, 520);
    let keys = {}, bx, by, vx, vy, ang, angV, flips, flipAcc, score, airT, over, stars;

    function hillY(x) {
      return 360 + Math.sin(x * 0.0055) * 62 + Math.sin(x * 0.013) * 32 + Math.cos(x * 0.0024) * 45;
    }
    function hillSlope(x) { return (hillY(x + 6) - hillY(x - 6)) / 12; }

    function reset() {
      bx = 100; by = hillY(100) - 24; vx = 0; vy = 0; ang = 0; angV = 0;
      flips = 0; flipAcc = 0; score = 0; airT = 0; over = false;
      stars = Array.from({ length: 40 }, (_, i) => ({ x: 400 + i * 320, got: false }));
      sh.setStat1(0); sh.setStat3(0);
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const gas = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        const brk = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        const lean = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);

        const gY = hillY(bx) - 22;
        const onGround = by >= gY - 3 && vy >= -10;
        if (onGround) {
          by = gY;
          const sl = Math.atan(hillSlope(bx));
          // Check crash if landed upside down
          const normA = Math.atan2(Math.sin(ang - sl), Math.cos(ang - sl));
          if (Math.abs(normA) > 1.85 && airT > 0.15) {
            over = true; A.sfx.boom(); sh.updateScore(score);
            sh.showOverlay('WIPEOUT!', `Flips: ${flips} • Score: ${score}`, '▶ Ride Again', reset, 'TURBO WHEELIE');
          } else {
            if (airT > 0.25 && Math.abs(flipAcc) >= 5.2) {
              const n = Math.floor(Math.abs(flipAcc) / 5.2);
              flips += n; score += n * 350; A.sfx.win(); sh.setStat3(flips);
            }
            airT = 0; flipAcc = 0;
            vx += (gas * 540 - brk * 360) * dt + Math.sin(sl) * 280 * dt;
            vx = A.clamp(vx * Math.pow(0.84, dt), -160, 620);
            vy = Math.tan(sl) * vx;
            ang = A.lerp(ang, sl + lean * 0.45, 10 * dt);
            angV = lean * 2.5;
          }
        } else {
          airT += dt;
          vy += 680 * dt;
          angV = A.clamp(angV + lean * 13 * dt, -7.2, 7.2);
          ang += angV * dt;
          flipAcc += angV * dt;
        }
        bx += vx * dt; by += vy * dt;
        if (by > hillY(bx) - 22) by = hillY(bx) - 22;

        score = Math.max(score, Math.floor((bx - 100) * 0.35) + flips * 350);
        stars.forEach(s => {
          const sy = hillY(s.x) - 60;
          if (!s.got && Math.hypot(bx - s.x, by - sy) < 42) {
            s.got = true; score += 150; A.sfx.coin();
          }
        });
        sh.updateScore(score);
      }

      const camX = bx - 220;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#170f38'); bg.addColorStop(1, '#3b1d5e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Sun
      ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.arc(w - 140, 110, 52, 0, Math.PI * 2); ctx.fill();

      // Terrain
      ctx.fillStyle = '#1d2d44';
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let sx = 0; sx <= w + 10; sx += 10) ctx.lineTo(sx, hillY(camX + sx));
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#00e08a'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (let sx = 0; sx <= w + 10; sx += 10) {
        const y = hillY(camX + sx);
        if (sx === 0) ctx.moveTo(sx, y); else ctx.lineTo(sx, y);
      }
      ctx.stroke();

      // Stars
      stars.forEach(s => {
        if (s.got) return;
        const sx = s.x - camX, sy = hillY(s.x) - 60;
        if (sx < -30 || sx > w + 30) return;
        ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      });

      // Motorcycle
      ctx.save(); ctx.translate(bx - camX, by); ctx.rotate(ang);
      ctx.strokeStyle = '#e2f6ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-20, 14, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(22, 14, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.roundRect(-22, -6, 44, 14, 5); ctx.fill();
      // Rider
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(-4, -22, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(-10, -2); ctx.lineTo(10, -6); ctx.stroke();
      ctx.restore();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. VALET PRO (parking_master)
  // =========================================================================
  A.register('parking_master', () => {
    const sh = A.createShell({
      id: 'parking_master', title: 'Valet Pro', genre: 'PRECISION PARKING',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'LEVEL',
      hint: 'W/S Gas & Reverse • A/D Steer • Park cleanly inside the glowing green bay!'
    });
    const { ctx, w, h } = sh.makeCanvas(820, 520);
    const LEVELS = [
      { start: [120, 260, 0], bay: [640, 260, 0], obs: [[380, 160, 90, 48], [380, 360, 90, 48]] },
      { start: [110, 420, -Math.PI/2], bay: [660, 120, 0], obs: [[280, 260, 180, 46], [520, 260, 46, 170]] },
      { start: [120, 120, 0], bay: [660, 390, Math.PI/2], obs: [[360, 120, 90, 46], [420, 290, 170, 46], [240, 380, 90, 46]] },
      { start: [700, 420, Math.PI], bay: [140, 120, 0], obs: [[400, 260, 260, 48], [160, 320, 90, 46], [620, 180, 90, 46]] },
      { start: [110, 260, 0], bay: [410, 110, -Math.PI/2], obs: [[290, 110, 82, 46], [530, 110, 82, 46], [410, 330, 280, 48]] },
      { start: [120, 420, 0], bay: [680, 260, 0], obs: [[310, 200, 48, 220], [500, 310, 48, 220]] },
    ];
    let keys = {}, lv, car, score, holdT, over;

    function loadLevel(i) {
      lv = i % LEVELS.length;
      const L = LEVELS[lv];
      car = { x: L.start[0], y: L.start[1], ang: L.start[2], spd: 0 };
      holdT = 0; over = false;
      sh.setStat3(`${lv + 1} / ${LEVELS.length}`);
    }
    function reset() { score = 0; sh.setStat1(0); loadLevel(0); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const L = LEVELS[lv];
      if (!over) {
        const gas = ((keys['ArrowUp'] || keys['KeyW']) ? 1 : 0) - ((keys['ArrowDown'] || keys['KeyS']) ? 1 : 0);
        const steer = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        car.spd = A.clamp(car.spd + gas * 320 * dt, -140, 210);
        if (gas === 0) car.spd *= Math.pow(0.05, dt);
        if (Math.abs(car.spd) > 4) car.ang += steer * (car.spd > 0 ? 2.4 : -2.4) * dt * Math.min(1, Math.abs(car.spd) / 60);
        car.x += Math.cos(car.ang) * car.spd * dt;
        car.y += Math.sin(car.ang) * car.spd * dt;

        // Wall or obstacle hit
        let hit = car.x < 34 || car.x > w - 34 || car.y < 34 || car.y > h - 34;
        for (const o of L.obs) {
          if (Math.abs(car.x - o[0]) < o[2] / 2 + 18 && Math.abs(car.y - o[1]) < o[3] / 2 + 18) hit = true;
        }
        if (hit) {
          over = true; A.sfx.boom();
          sh.showOverlay('SCRATCHED BUMPER!', 'Watch the parked cars and curbs!', '▶ Retry Bay', () => loadLevel(lv), 'VALET PRO');
        }

        // Check parked inside bay
        const d = Math.hypot(car.x - L.bay[0], car.y - L.bay[1]);
        if (d < 26 && Math.abs(car.spd) < 22) {
          holdT += dt;
          if (holdT >= 0.7) {
            score += 300 + lv * 100; sh.updateScore(score); A.sfx.win();
            if (lv + 1 >= LEVELS.length) {
              over = true;
              sh.showOverlay('MASTER VALET!', `All ${LEVELS.length} lots cleared! Score: ${score}`, '▶ Play Again', reset, 'VICTORY');
            } else {
              loadLevel(lv + 1);
            }
          }
        } else holdT = 0;
      }

      ctx.fillStyle = '#1e2636'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#384660'; ctx.lineWidth = 6; ctx.strokeRect(12, 12, w - 24, h - 24);

      // Target bay
      ctx.save(); ctx.translate(L.bay[0], L.bay[1]); ctx.rotate(L.bay[2]);
      ctx.fillStyle = holdT > 0 ? 'rgba(0,224,138,0.34)' : 'rgba(0,224,138,0.14)';
      ctx.strokeStyle = '#00e08a'; ctx.lineWidth = 3;
      ctx.fillRect(-38, -22, 76, 44); ctx.strokeRect(-38, -22, 76, 44);
      ctx.fillStyle = '#00e08a'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText('P', 0, 6);
      ctx.restore();

      // Obstacles (parked cars / walls)
      L.obs.forEach(o => {
        ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.roundRect(o[0] - o[2] / 2, o[1] - o[3] / 2, o[2], o[3], 8); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
      });

      // Player car
      ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.ang);
      ctx.fillStyle = '#38e8ff'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.roundRect(-28, -14, 56, 28, 7); ctx.fill();
      ctx.fillStyle = '#0c182c'; ctx.fillRect(-8, -10, 22, 20);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(23, -11, 5, 6); ctx.fillRect(23, 5, 5, 6);
      ctx.restore();
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 7. STARSHIP EVADE (meteor_dodge)
  // =========================================================================
  A.register('meteor_dodge', () => {
    const sh = A.createShell({
      id: 'meteor_dodge', title: 'Starship Evade', genre: 'SPACE DODGER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'SHIELD',
      hint: 'Mouse or WASD Steer Starfighter • Dodge meteors & sweeping laser beams, collect cyan shards!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 540);
    let keys = {}, px, py, hp, inv, score, meteors, lasers, shards, stars, t, over, targetM = null;

    function reset() {
      px = w / 2; py = h / 2; hp = 3; inv = 0; score = 0; t = 0; over = false;
      meteors = []; lasers = []; shards = [];
      stars = Array.from({ length: 70 }, () => ({ x: A.rand(0, w), y: A.rand(0, h), r: A.rand(0.8, 2.2) }));
      sh.setStat1(0); sh.setStat3('♥♥♥');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      targetM = { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
    });
    canvas.addEventListener('pointerleave', () => { targetM = null; });

    let mT = 0.4, lT = 3.2, sT = 1.1, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        t += dt; if (inv > 0) inv -= dt;
        const kx = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        const ky = ((keys['ArrowDown'] || keys['KeyS']) ? 1 : 0) - ((keys['ArrowUp'] || keys['KeyW']) ? 1 : 0);
        if (kx || ky) { px += kx * 340 * dt; py += ky * 340 * dt; }
        else if (targetM) { px = A.lerp(px, targetM.x, 12 * dt); py = A.lerp(py, targetM.y, 12 * dt); }
        px = A.clamp(px, 22, w - 22); py = A.clamp(py, 22, h - 22);

        score += Math.floor(dt * 30);
        mT -= dt;
        if (mT <= 0) {
          const edge = A.randInt(0, 3);
          const x = edge === 0 ? -20 : edge === 1 ? w + 20 : A.rand(0, w);
          const y = edge === 2 ? -20 : edge === 3 ? h + 20 : A.rand(0, h);
          const a = Math.atan2(py - y, px - x) + A.rand(-0.4, 0.4);
          const s = A.rand(150, 270) + t * 2.2;
          meteors.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: A.rand(11, 22) });
          mT = Math.max(0.2, 0.72 - t * 0.008);
        }
        lT -= dt;
        if (lT <= 0) {
          const horiz = Math.random() < 0.5;
          lasers.push({ horiz, pos: horiz ? A.rand(60, h - 60) : A.rand(60, w - 60), warn: 1.0, active: 0.45 });
          lT = Math.max(1.8, 3.6 - t * 0.03);
        }
        sT -= dt;
        if (sT <= 0) { shards.push({ x: A.rand(60, w - 60), y: A.rand(60, h - 60), life: 8 }); sT = 2.1; }

        function damage() {
          if (inv > 0) return;
          hp--; inv = 1.4; A.sfx.boom();
          sh.setStat3('♥'.repeat(Math.max(0, hp)));
          if (hp <= 0) {
            over = true; sh.updateScore(score);
            sh.showOverlay('HULL BREACHED!', `Survived ${t.toFixed(1)}s • Score: ${score}`, '▶ Launch Again', reset, 'STARSHIP EVADE');
          }
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]; m.x += m.vx * dt; m.y += m.vy * dt;
          if (Math.hypot(m.x - px, m.y - py) < m.r + 12) damage();
          if (m.x < -80 || m.x > w + 80 || m.y < -80 || m.y > h + 80) meteors.splice(i, 1);
        }
        for (let i = lasers.length - 1; i >= 0; i--) {
          const l = lasers[i];
          if (l.warn > 0) l.warn -= dt;
          else {
            l.active -= dt;
            const d = l.horiz ? Math.abs(py - l.pos) : Math.abs(px - l.pos);
            if (d < 18) damage();
            if (l.active <= 0) lasers.splice(i, 1);
          }
        }
        for (let i = shards.length - 1; i >= 0; i--) {
          const s = shards[i]; s.life -= dt;
          if (Math.hypot(s.x - px, s.y - py) < 26) { score += 150; A.sfx.coin(); shards.splice(i, 1); continue; }
          if (s.life <= 0) shards.splice(i, 1);
        }
        sh.updateScore(score);
      }

      ctx.fillStyle = '#060a18'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      stars.forEach(s => ctx.fillRect(s.x, s.y, s.r, s.r));

      lasers.forEach(l => {
        if (l.warn > 0) {
          ctx.strokeStyle = `rgba(255,77,109,${0.35 + Math.sin(t * 25) * 0.25})`; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
          ctx.beginPath();
          if (l.horiz) { ctx.moveTo(0, l.pos); ctx.lineTo(w, l.pos); } else { ctx.moveTo(l.pos, 0); ctx.lineTo(l.pos, h); }
          ctx.stroke(); ctx.setLineDash([]);
        } else {
          ctx.fillStyle = '#ff3b5c'; ctx.shadowColor = '#ff3b5c'; ctx.shadowBlur = 18;
          if (l.horiz) ctx.fillRect(0, l.pos - 10, w, 20); else ctx.fillRect(l.pos - 10, 0, 20, h);
          ctx.shadowBlur = 0;
        }
      });

      shards.forEach(s => {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(t * 3);
        ctx.fillStyle = '#38e8ff'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 12;
        ctx.fillRect(-8, -8, 16, 16); ctx.restore();
      });

      meteors.forEach(m => {
        ctx.fillStyle = '#ff8c42'; ctx.shadowColor = '#ff5d22'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(m.x - m.r * 0.25, m.y - m.r * 0.25, m.r * 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      });

      if (inv <= 0 || Math.floor(inv * 15) % 2 === 0) {
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = '#00e08a'; ctx.shadowColor = '#00e08a'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(14, 12); ctx.lineTo(0, 6); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 8. GRID RUNNER (laser_grid) — Tron Light-Cycle Arena
  // =========================================================================
  A.register('laser_grid', () => {
    const sh = A.createShell({
      id: 'laser_grid', title: 'Grid Runner', genre: 'LIGHT-CYCLE ARENA',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'ROUND',
      hint: 'WASD / Arrow Keys Steer your Cyan Light-Cycle • Cut off 3 AI rivals without hitting any trail!'
    });
    const { ctx, w, h } = sh.makeCanvas(760, 520);
    const cell = 10, cols = w / cell, rows = h / cell;
    const DIRS = [[1,0],[0,1],[-1,0],[0,-1]];
    let grid, cycles, score, round, over, tickAcc;

    function startRound() {
      grid = new Uint8Array(cols * rows);
      cycles = [
        { x: 14, y: Math.floor(rows / 2), dir: 0, nextDir: 0, col: '#38e8ff', alive: true, player: true },
        { x: cols - 15, y: Math.floor(rows / 2), dir: 2, nextDir: 2, col: '#ff4d6d', alive: true, player: false },
        { x: Math.floor(cols / 2), y: 10, dir: 1, nextDir: 1, col: '#ffd166', alive: true, player: false },
        { x: Math.floor(cols / 2), y: rows - 11, dir: 3, nextDir: 3, col: '#a855f7', alive: true, player: false },
      ];
      cycles.forEach((c, idx) => { grid[c.y * cols + c.x] = idx + 1; });
      over = false; tickAcc = 0;
      sh.setStat3(round);
    }
    function reset() { score = 0; round = 1; sh.setStat1(0); startRound(); }
    sh.onRestart = reset;

    window.addEventListener('keydown', (e) => {
      const p = cycles && cycles[0]; if (!p) return;
      const map = { ArrowRight: 0, KeyD: 0, ArrowDown: 1, KeyS: 1, ArrowLeft: 2, KeyA: 2, ArrowUp: 3, KeyW: 3 };
      if (map[e.code] !== undefined) {
        e.preventDefault();
        const nd = map[e.code];
        if ((nd + 2) % 4 !== p.dir) p.nextDir = nd;
      }
    });

    function isFree(x, y) { return x >= 0 && x < cols && y >= 0 && y < rows && grid[y * cols + x] === 0; }
    function aiPick(c) {
      const opts = [c.dir, (c.dir + 1) % 4, (c.dir + 3) % 4];
      let bestD = c.dir, bestS = -1;
      for (const d of opts) {
        let sc = 0, nx = c.x, ny = c.y;
        for (let k = 1; k <= 8; k++) {
          nx += DIRS[d][0]; ny += DIRS[d][1];
          if (!isFree(nx, ny)) break;
          sc++;
        }
        sc += (d === c.dir ? 0.5 : 0) + Math.random() * 0.4;
        if (sc > bestS) { bestS = sc; bestD = d; }
      }
      c.nextDir = bestD;
    }

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        tickAcc += dt;
        const step = Math.max(0.036, 0.062 - round * 0.003);
        while (tickAcc >= step && !over) {
          tickAcc -= step;
          cycles.forEach((c, idx) => {
            if (!c.alive) return;
            if (!c.player) aiPick(c);
            c.dir = c.nextDir;
            c.x += DIRS[c.dir][0]; c.y += DIRS[c.dir][1];
            if (!isFree(c.x, c.y)) {
              c.alive = false; A.sfx.boom();
            } else {
              grid[c.y * cols + c.x] = idx + 1;
            }
          });
          score += 5; sh.updateScore(score);
          const aiAlive = cycles.slice(1).filter(c => c.alive).length;
          if (!cycles[0].alive) {
            over = true; sh.updateScore(score);
            sh.showOverlay('DEREZZED!', `Reached Round ${round} • Score: ${score}`, '▶ Enter Grid', reset, 'GRID RUNNER');
          } else if (aiAlive === 0) {
            over = true; score += 350 * round; round++; sh.updateScore(score); A.sfx.win();
            sh.showOverlay('SECTOR CLEARED!', `Score: ${score} • Ready for Round ${round}?`, '▶ Next Round', startRound, 'VICTORY');
          }
        }
      }

      ctx.fillStyle = '#060a16'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,232,255,0.06)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      const colsMap = ['', '#38e8ff', '#ff4d6d', '#ffd166', '#a855f7'];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = grid[y * cols + x];
          if (v) { ctx.fillStyle = colsMap[v]; ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2); }
        }
      }
      cycles.forEach(c => {
        if (!c.alive) return;
        ctx.fillStyle = '#fff'; ctx.shadowColor = c.col; ctx.shadowBlur = 12;
        ctx.fillRect(c.x * cell - 1, c.y * cell - 1, cell + 2, cell + 2); ctx.shadowBlur = 0;
      });
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });
})();
