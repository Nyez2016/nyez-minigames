(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. AURA RNG ROLL (sols_rng)
  // =========================================================================
  A.register('sols_rng', () => {
    const sh = A.createShell({
      id: 'sols_rng', title: 'Aura RNG Roll', genre: 'ROBLOX RNG',
      stat1Label: 'RAREST', stat2Label: 'BEST', stat3Label: 'ROLLS',
      hint: 'Click ROLL (or toggle Auto-Roll!) to spin Cosmic Auras up to 1-in-1,000,000 GLITCHED • Craft Luck Potions!'
    });
    const root = sh.makeDomStage();
    const AURAS = [
      { name: 'Common Spark', odds: 2, col: '#94a3b8', icon: '✨' },
      { name: 'Emerald Wind', odds: 8, col: '#00e08a', icon: '🍃' },
      { name: 'Solar Flare', odds: 32, col: '#fb923c', icon: '☀️' },
      { name: 'Lunar Eclipse', odds: 128, col: '#38bdf8', icon: '🌙' },
      { name: 'Chromatic Pulse', odds: 512, col: '#ff4d94', icon: '🌈' },
      { name: 'Arcane Void', odds: 2500, col: '#a855f7', icon: '🔮' },
      { name: 'STARSCOURGE', odds: 15000, col: '#ffd166', icon: '🌟' },
      { name: 'ARCHANGEL', odds: 100000, col: '#fde047', icon: '🪽' },
      { name: 'GLITCHED SOVEREIGN', odds: 1000000, col: '#38e8ff', icon: '⚡' },
    ];
    let st = A.store.load('sols_rng', { rolls: 0, luck: 1, rarest: 2, cur: 0, found: [0] });
    let auto = false, autoInt = null;

    function doRoll() {
      st.rolls++;
      const r = Math.random() / st.luck;
      let pick = 0;
      for (let i = AURAS.length - 1; i >= 0; i--) {
        if (r <= 1 / AURAS[i].odds) { pick = i; break; }
      }
      st.cur = pick;
      if (!st.found.includes(pick)) st.found.push(pick);
      if (AURAS[pick].odds > st.rarest) st.rarest = AURAS[pick].odds;
      if (pick >= 5) A.sfx.win(); else if (pick >= 3) A.sfx.coin(); else A.sfx.pop(420 + pick * 60);
      A.store.save('sols_rng', st); render();
    }

    function render() {
      const a = AURAS[st.cur];
      sh.updateScore(st.rarest); sh.setStat1(`1/${st.rarest.toLocaleString()}`); sh.setStat3(st.rolls);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:660px;width:100%;text-align:center">
          <div style="padding:26px;border-radius:18px;border:3px solid ${a.col};background:radial-gradient(circle,${a.col}38,#060a16);box-shadow:0 0 36px ${a.col}44;margin-bottom:14px">
            <div style="font-size:64px">${a.icon}</div>
            <div style="font-size:28px;font-weight:900;color:${a.col}">${a.name}</div>
            <div style="font-size:15px;color:#fff;font-weight:800">1 in ${a.odds.toLocaleString()}</div>
          </div>
          <div class="dom-row" style="justify-content:center;margin-bottom:12px">
            <button id="rngRoll" class="dom-btn primary" style="padding:12px 26px;font-size:16px">🎲 ROLL AURA</button>
            <button id="rngAuto" class="dom-btn ${auto ? 'primary' : ''}">⚡ Auto-Roll: ${auto ? 'ON' : 'OFF'}</button>
            <button id="rngLuck" class="dom-btn">🧪 Upgrade Luck (${st.luck}x) — ${st.luck * 20} Rolls</button>
          </div>
          <div style="font-size:12px;color:#9eb3cc">Index (${st.found.length}/${AURAS.length}): ${st.found.sort((x,y)=>x-y).map(i => `<span style="color:${AURAS[i].col};font-weight:800">${AURAS[i].icon} ${AURAS[i].name}</span>`).join(' • ')}</div>
        </div>
      `;
      root.querySelector('#rngRoll').onclick = doRoll;
      root.querySelector('#rngAuto').onclick = () => {
        auto = !auto;
        clearInterval(autoInt);
        if (auto) autoInt = setInterval(doRoll, 320);
        render();
      };
      root.querySelector('#rngLuck').onclick = () => {
        if (st.rolls >= st.luck * 20) { st.luck = Math.min(25, st.luck + 2); A.sfx.win(); A.store.save('sols_rng', st); render(); }
      };
    }
    sh.onRestart = () => { clearInterval(autoInt); auto = false; st = { rolls: 0, luck: 1, rarest: 2, cur: 0, found: [0] }; A.store.save('sols_rng', st); render(); };
    render();
  });

  // =========================================================================
  // 2. TOON FLOOR ESCAPE (dandys_world)
  // =========================================================================
  A.register('dandys_world', () => {
    const sh = A.createShell({
      id: 'dandys_world', title: 'Toon Floor Escape', genre: 'ROBLOX CO-OP HORROR',
      stat1Label: 'FLOOR', stat2Label: 'BEST', stat3Label: 'ICHOR',
      hint: 'WASD Move • Hold E by Glowing Machines to Extract Ichor • Dodge Twisted Toons & sprint to the Open Elevator!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, machines, twisteds, floor, ichor, over;

    function startFloor() {
      p = { x: 90, y: 260, hp: 3 };
      machines = [
        { x: 240, y: 110, p: 0 }, { x: 600, y: 110, p: 0 }, { x: 420, y: 410, p: 0 }
      ];
      twisteds = Array.from({ length: Math.min(4, 1 + Math.floor(floor / 2)) }, (_, i) => ({
        x: 520 + i * 70, y: 220 + i * 60, vx: A.rand(-95, 95), vy: A.rand(-95, 95)
      }));
      over = false; sh.setStat1(floor);
    }
    function reset() { floor = 1; ichor = 0; sh.setStat3(0); startFloor(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let inv = 0, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        if (inv > 0) inv -= dt;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 225 * dt, 24, w - 24); p.y = A.clamp(p.y + my * 225 * dt, 24, h - 24);

        machines.forEach(m => {
          if (m.p < 1 && keys['KeyE'] && Math.hypot(p.x - m.x, p.y - m.y) < 52) {
            m.p = Math.min(1, m.p + 0.58 * dt);
            if (m.p >= 1) { ichor += 25; sh.setStat3(ichor); A.sfx.coin(); }
          }
        });

        twisteds.forEach(tw => {
          const d = Math.hypot(p.x - tw.x, p.y - tw.y);
          if (d < 210) {
            const a = Math.atan2(p.y - tw.y, p.x - tw.x);
            tw.x += Math.cos(a) * (120 + floor * 6) * dt; tw.y += Math.sin(a) * (120 + floor * 6) * dt;
          } else {
            tw.x += tw.vx * dt; tw.y += tw.vy * dt;
            if (tw.x < 30 || tw.x > w - 30) tw.vx *= -1;
            if (tw.y < 30 || tw.y > h - 30) tw.vy *= -1;
          }
          if (inv <= 0 && d < 28) {
            p.hp--; inv = 1.3; A.sfx.boom();
            if (p.hp <= 0) { over = true; sh.showOverlay('CAUGHT BY TWISTED!', `Reached Floor ${floor} • Ichor: ${ichor}`, '▶ Descend Again', reset, 'TOON FLOOR ESCAPE'); }
          }
        });

        if (machines.every(m => m.p >= 1) && p.x < 55 && Math.abs(p.y - 260) < 60) {
          floor++; sh.updateScore(floor); A.sfx.win(); startFloor();
        }
      }

      ctx.fillStyle = '#141222'; ctx.fillRect(0, 0, w, h);
      const open = machines.every(m => m.p >= 1);
      ctx.fillStyle = open ? '#00e08a' : '#334155'; ctx.fillRect(8, 210, 28, 100);

      machines.forEach(m => {
        ctx.fillStyle = m.p >= 1 ? '#00e08a' : '#f472b6';
        ctx.beginPath(); ctx.roundRect(m.x - 18, m.y - 22, 36, 44, 8); ctx.fill();
        ctx.fillStyle = '#000'; ctx.fillRect(m.x - 22, m.y - 32, 44, 6);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(m.x - 22, m.y - 32, 44 * m.p, 6);
      });
      twisteds.forEach(tw => {
        ctx.fillStyle = '#111'; ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(tw.x, tw.y, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff3b5c'; ctx.fillRect(tw.x - 6, tw.y - 4, 4, 4); ctx.fillRect(tw.x + 2, tw.y - 4, 4, 4);
      });
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui';
      ctx.fillText(`HEARTS: ${'♥'.repeat(Math.max(0, p.hp))}  ${open ? '• ELEVATOR OPEN ON LEFT!' : '• Hold E at pink machines!'}`, 20, 28);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 3. SLAP BATTLES ARENA (slap_battles)
  // =========================================================================
  A.register('slap_battles', () => {
    const sh = A.createShell({
      id: 'slap_battles', title: 'Slap Battles Arena', genre: 'ROBLOX BRAWLER',
      stat1Label: 'SLAPS', stat2Label: 'BEST', stat3Label: 'GLOVE',
      hint: 'WASD Move on the Floating Island • Click / Space SLAP rivals off the edge! Unlock God\'s Hand Glove!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 520);
    const cx = w / 2, cy = h / 2, rad = 215;
    let keys = {}, p, bots, slaps, slapT, glove, over;

    function spawnBot() {
      const a = A.rand(0, 6.28);
      return { x: cx + Math.cos(a) * 120, y: cy + Math.sin(a) * 120, vx: 0, vy: 0, cd: A.rand(0.6, 1.4), col: A.pick(['#ff4d6d','#ffd166','#a855f7','#f97316']) };
    }
    function reset() {
      p = { x: cx, y: cy, vx: 0, vy: 0 };
      bots = [spawnBot(), spawnBot(), spawnBot()];
      slaps = 0; slapT = 0; glove = 'Default'; over = false;
      sh.setStat1(0); sh.setStat3('Default');
    }
    sh.onRestart = reset;

    function doSlap() {
      if (over || slapT > 0) return;
      slapT = 0.28; A.sfx.boom();
      const pow = slaps >= 15 ? 780 : slaps >= 6 ? 560 : 420;
      const rng = slaps >= 15 ? 95 : 74;
      bots.forEach(b => {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < rng) {
          const a = Math.atan2(b.y - p.y, b.x - p.x);
          b.vx += Math.cos(a) * pow; b.vy += Math.sin(a) * pow;
          slaps++; sh.updateScore(slaps); A.sfx.coin();
          glove = slaps >= 15 ? "GOD'S HAND" : slaps >= 6 ? 'OVERKILL' : 'Default';
          sh.setStat3(glove);
        }
      });
    }
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'Space') { e.preventDefault(); doSlap(); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', doSlap);

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        if (slapT > 0) slapT -= dt;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.vx += mx * 900 * dt; p.vy += my * 900 * dt;
        p.vx *= Math.pow(0.04, dt); p.vy *= Math.pow(0.04, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (Math.hypot(p.x - cx, p.y - cy) > rad + 10) {
          over = true; A.sfx.lose();
          sh.showOverlay('SLAPPED INTO VOID! 👋', `Total Slaps: ${slaps} • Glove: ${glove}`, '▶ Drop Back In', reset, 'SLAP BATTLES');
        }
        bots.forEach((b, i) => {
          const a = Math.atan2(p.y - b.y, p.x - b.x);
          b.vx += Math.cos(a) * 340 * dt; b.vy += Math.sin(a) * 340 * dt;
          b.vx *= Math.pow(0.08, dt); b.vy *= Math.pow(0.08, dt);
          b.x += b.vx * dt; b.y += b.vy * dt;
          b.cd -= dt;
          if (b.cd <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 42) {
            b.cd = 1.1; p.vx += Math.cos(a) * 380; p.vy += Math.sin(a) * 380; A.sfx.pop(300);
          }
          if (Math.hypot(b.x - cx, b.y - cy) > rad + 15) {
            slaps += 2; sh.updateScore(slaps); A.sfx.win(); bots[i] = spawnBot();
          }
        });
      }

      ctx.fillStyle = '#07142b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#166534'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      bots.forEach(b => { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, 17, 0, Math.PI * 2); ctx.fill(); });
      if (slapT > 0) {
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y, slaps >= 15 ? 92 : 70, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👋', p.x, p.y + 7);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 4. ARSENAL GUN RUSH (arsenal_gungame)
  // =========================================================================
  A.register('arsenal_gungame', () => {
    const sh = A.createShell({
      id: 'arsenal_gungame', title: 'Arsenal Gun Rush', genre: 'ROBLOX GUN GAME',
      stat1Label: 'TIER', stat2Label: 'BEST', stat3Label: 'WEAPON',
      hint: 'WASD Move • Mouse Aim & Click Shoot • Every Elimination upgrades your weapon — Reach the GOLDEN KNIFE (Tier 12)!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    const GUNS = [
      { name: 'Pistol', pellets: 1, spd: 620, col: '#38e8ff' },
      { name: 'SMG', pellets: 1, spd: 700, col: '#00e08a' },
      { name: 'Shotgun', pellets: 4, spd: 560, col: '#fb923c' },
      { name: 'Burst Rifle', pellets: 2, spd: 760, col: '#38bdf8' },
      { name: 'Plasma Bow', pellets: 1, spd: 860, col: '#a855f7' },
      { name: 'Minigun', pellets: 2, spd: 740, col: '#ffd166' },
      { name: 'Railgun', pellets: 1, spd: 980, col: '#ff4d94' },
      { name: 'Rocket', pellets: 3, spd: 500, col: '#ef4444' },
      { name: 'Laser Cannon', pellets: 2, spd: 900, col: '#38e8ff' },
      { name: 'Golden Gun', pellets: 1, spd: 960, col: '#fde047' },
      { name: 'GOLDEN KNIFE', pellets: 5, spd: 460, col: '#ffd166' },
    ];
    let keys = {}, mouse = { x: 420, y: 260 }, p, tier, bullets, bots, over, tStart;

    function reset() {
      p = { x: w / 2, y: h / 2 }; tier = 0; bullets = []; tStart = performance.now(); over = false;
      bots = Array.from({ length: 5 }, () => ({ x: A.rand(60, w - 60), y: A.rand(60, h - 60), vx: A.rand(-110, 110), vy: A.rand(-110, 110), hp: 2 }));
      sh.setStat1('1 / 11'); sh.setStat3(GUNS[0].name);
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (w / r.width); mouse.y = (e.clientY - r.top) * (h / r.height);
    });
    canvas.addEventListener('pointerdown', () => {
      if (over) return;
      const g = GUNS[tier];
      const baseA = Math.atan2(mouse.y - p.y, mouse.x - p.x);
      for (let i = 0; i < g.pellets; i++) {
        const a = baseA + (i - (g.pellets - 1) / 2) * 0.14;
        bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * g.spd, vy: Math.sin(a) * g.spd, col: g.col, life: tier === 10 ? 0.22 : 1.0 });
      }
      A.sfx.laser();
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 260 * dt, 24, w - 24); p.y = A.clamp(p.y + my * 260 * dt, 24, h - 24);
        bots.forEach(b => {
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < 30 || b.x > w - 30) b.vx *= -1;
          if (b.y < 30 || b.y > h - 30) b.vy *= -1;
        });
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
          let hit = false;
          for (const en of bots) {
            if (Math.hypot(b.x - en.x, b.y - en.y) < 20) {
              en.hp--; hit = true;
              if (en.hp <= 0) {
                tier++; A.sfx.coin();
                en.x = A.rand(60, w - 60); en.y = A.rand(60, h - 60); en.hp = 2;
                if (tier >= GUNS.length) {
                  over = true;
                  const sec = (performance.now() - tStart) / 1000;
                  const pts = Math.max(200, Math.round(5000 - sec * 60));
                  sh.updateScore(pts); A.sfx.win();
                  sh.showOverlay('GOLDEN KNIFE WIN! 🔪', `Cleared all 11 weapons in ${sec.toFixed(1)}s • Score: ${pts}`, '▶ New Match', reset, 'ARSENAL');
                } else {
                  sh.setStat1(`${tier + 1} / ${GUNS.length}`); sh.setStat3(GUNS[tier].name);
                }
              }
              break;
            }
          }
          if (hit || b.life <= 0) bullets.splice(i, 1);
        }
      }

      ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, w, h);
      bots.forEach(b => { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(b.x, b.y, 16, 0, Math.PI * 2); ctx.fill(); });
      bullets.forEach(b => { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. RED LIGHT GLASS OBBY (squid_glass_rlgl)
  // =========================================================================
  A.register('squid_glass_rlgl', () => {
    const sh = A.createShell({
      id: 'squid_glass_rlgl', title: 'Red Light Glass Obby', genre: 'ROBLOX SQUID OBBY',
      stat1Label: 'WINS', stat2Label: 'BEST', stat3Label: 'LIGHT',
      hint: 'Hold D / Right / Mouse to Sprint on GREEN LIGHT — STOP INSTANTLY when RED LIGHT flashes!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 480);
    let keys = {}, holding = false, px, light, lightT, wins, over;

    function startRun() {
      px = 60; light = 'GREEN'; lightT = A.rand(1.6, 3.0); over = false;
      sh.setStat3('🟢 GREEN');
    }
    function reset() { wins = 0; sh.setStat1(0); startRun(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', () => { holding = true; });
    window.addEventListener('pointerup', () => { holding = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        lightT -= dt;
        if (lightT <= 0) {
          if (light === 'GREEN') { light = 'YELLOW'; lightT = 0.45; sh.setStat3('🟡 FREEZE!'); A.sfx.click(); }
          else if (light === 'YELLOW') { light = 'RED'; lightT = A.rand(1.2, 2.4); sh.setStat3('🔴 RED LIGHT'); A.sfx.lose(); }
          else { light = 'GREEN'; lightT = A.rand(1.4, 2.8); sh.setStat3('🟢 GREEN'); A.sfx.coin(); }
        }
        const moving = keys['KeyD'] || keys['ArrowRight'] || keys['Space'] || holding;
        if (moving) {
          if (light === 'RED') {
            over = true; A.sfx.boom();
            sh.showOverlay('ELIMINATED! 🔴', `You moved during RED LIGHT! Wins: ${wins}`, '▶ Try Again', reset, 'RED LIGHT GREEN LIGHT');
          } else {
            px += (155 + wins * 18) * dt;
            if (px >= w - 95) {
              wins++; sh.updateScore(wins); A.sfx.win(); startRun();
            }
          }
        }
      }

      ctx.fillStyle = '#d4a373'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(w - 105, 0, 8, h);
      ctx.fillStyle = '#15803d'; ctx.fillRect(w - 97, 0, 97, h);

      // Doll at finish
      ctx.fillStyle = light === 'RED' ? '#ff3b5c' : '#00e08a';
      ctx.beginPath(); ctx.arc(w - 48, h / 2, 34, 0, Math.PI * 2); ctx.fill();
      ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText(light === 'RED' ? '😡' : '🤖', w - 48, h / 2 + 12);

      // Player
      ctx.fillStyle = '#00e08a'; ctx.beginPath(); ctx.roundRect(px - 16, h / 2 - 22, 32, 44, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.fillText('456', px, h / 2 + 4);

      ctx.fillStyle = light === 'RED' ? '#ff3b5c' : light === 'YELLOW' ? '#ffd166' : '#00e08a';
      ctx.font = '900 36px system-ui'; ctx.fillText(light === 'RED' ? '🔴 RED LIGHT — FREEZE!' : light === 'YELLOW' ? '🟡 STOP NOW...' : '🟢 GREEN LIGHT — RUN!', w / 2, 74);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. ANIME BATTLEGROUNDS (tsb_battlegrounds)
  // =========================================================================
  A.register('tsb_battlegrounds', () => {
    const sh = A.createShell({
      id: 'tsb_battlegrounds', title: 'Anime Battlegrounds', genre: 'ROBLOX BATTLEGROUNDS',
      stat1Label: 'KOs', stat2Label: 'BEST', stat3Label: 'ULT',
      hint: 'WASD Move • Click / 1 Punch Combo • 2 Dash Uppercut • 3 Shockwave Slam • 4 SERIOUS PUNCH (100% Ult)!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, foes, fx, kos, ult, cd, shake, over;

    function spawnFoe() { return { x: Math.random() < 0.5 ? 40 : w - 40, y: A.rand(60, h - 60), vx: 0, vy: 0, hp: 6 }; }
    function reset() {
      p = { x: w / 2, y: h / 2, hp: 100 }; foes = [spawnFoe(), spawnFoe()]; fx = [];
      kos = 0; ult = 0; cd = 0; shake = 0; over = false;
      sh.setStat1(0); sh.setStat3('0%');
    }
    sh.onRestart = reset;

    function attack(kind) {
      if (over || cd > 0) return;
      if (kind === 4 && ult < 100) return;
      cd = kind === 1 ? 0.2 : 0.45;
      const rng = kind === 4 ? 320 : kind === 3 ? 140 : 88;
      const dmg = kind === 4 ? 20 : kind === 3 ? 4 : 2;
      const kb = kind === 4 ? 850 : 380;
      if (kind === 4) { ult = 0; shake = 0.4; }
      fx.push({ x: p.x, y: p.y, r: 16, max: rng, col: kind === 4 ? '#ffd166' : kind === 3 ? '#ff4d94' : '#38e8ff' });
      A.sfx[kind >= 3 ? 'boom' : 'pop'](420);
      foes.forEach(f => {
        const d = Math.hypot(f.x - p.x, f.y - p.y);
        if (d < rng) {
          f.hp -= dmg; ult = Math.min(100, ult + 12);
          const a = Math.atan2(f.y - p.y, f.x - p.x);
          f.vx += Math.cos(a) * kb; f.vy += Math.sin(a) * kb;
        }
      });
      sh.setStat3(`${Math.floor(ult)}%`);
    }
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'Digit1' || e.code === 'Space') attack(1);
      if (e.code === 'Digit2') attack(2);
      if (e.code === 'Digit3') attack(3);
      if (e.code === 'Digit4') attack(4);
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', () => attack(1));

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        if (cd > 0) cd -= dt; if (shake > 0) shake -= dt;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 270 * dt, 28, w - 28); p.y = A.clamp(p.y + my * 270 * dt, 28, h - 28);

        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.hp <= 0) { kos++; sh.updateScore(kos); A.sfx.coin(); foes[i] = spawnFoe(); if (foes.length < 5 && kos % 3 === 0) foes.push(spawnFoe()); continue; }
          const a = Math.atan2(p.y - f.y, p.x - f.x);
          f.vx += Math.cos(a) * 320 * dt; f.vy += Math.sin(a) * 320 * dt;
          f.vx *= Math.pow(0.08, dt); f.vy *= Math.pow(0.08, dt);
          f.x = A.clamp(f.x + f.vx * dt, 20, w - 20); f.y = A.clamp(f.y + f.vy * dt, 20, h - 20);
          if (Math.hypot(p.x - f.x, p.y - f.y) < 30) {
            p.hp -= 18 * dt;
            if (p.hp <= 0) { over = true; A.sfx.lose(); sh.showOverlay('KNOCKED OUT!', `Total KOs: ${kos}`, '▶ Fight Again', reset, 'ANIME BATTLEGROUNDS'); }
          }
        }
        for (let i = fx.length - 1; i >= 0; i--) { fx[i].r += 620 * dt; if (fx[i].r > fx[i].max) fx.splice(i, 1); }
      }

      ctx.save();
      if (shake > 0) ctx.translate(A.rand(-8, 8), A.rand(-8, 8));
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, w, h);
      fx.forEach(e => { ctx.strokeStyle = e.col; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.stroke(); });
      foes.forEach(f => { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(f.x, f.y, 17, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui';
      ctx.fillText(`HP ${Math.ceil(p.hp)} • [1] Punch [2] Uppercut [3] Slam [4] SERIOUS PUNCH (${ult >= 100 ? 'READY!' : Math.floor(ult) + '%'})`, 18, 28);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 7. JAILBREAK HEIST (brook_jailbreak)
  // =========================================================================
  A.register('brook_jailbreak', () => {
    const sh = A.createShell({
      id: 'brook_jailbreak', title: 'Jailbreak Heist', genre: 'ROBLOX HEIST',
      stat1Label: 'LOOT', stat2Label: 'BEST', stat3Label: 'BAG',
      hint: 'WASD Drive Getaway Supercar • Rob Gold Bank/Jewelry Vaults, dodge Police Cruisers & deliver to Criminal Base!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, car, cops, bag, loot, vault, over;

    function reset() {
      car = { x: 110, y: 260, vx: 0, vy: 0 }; bag = 0; loot = 0; over = false;
      vault = { x: 700, y: 120 };
      cops = [{ x: 450, y: 100 }, { x: 450, y: 420 }];
      sh.setStat1('$0'); sh.setStat3('EMPTY');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const nitro = keys['Space'] ? 1.45 : 1;
        car.vx = A.lerp(car.vx, mx * 265 * nitro, 7 * dt); car.vy = A.lerp(car.vy, my * 265 * nitro, 7 * dt);
        car.x = A.clamp(car.x + car.vx * dt, 24, w - 24); car.y = A.clamp(car.y + car.vy * dt, 24, h - 24);

        if (bag === 0 && Math.hypot(car.x - vault.x, car.y - vault.y) < 46) {
          bag = 2500; sh.setStat3('$2,500 FULL!'); A.sfx.coin();
        }
        if (bag > 0 && car.x < 140 && Math.abs(car.y - 260) < 70) {
          loot += bag; bag = 0; sh.updateScore(loot); sh.setStat1(`$${loot.toLocaleString()}`); sh.setStat3('DELIVERED!');
          vault = { x: A.rand(480, 760), y: A.rand(80, h - 80) }; A.sfx.win();
          if (cops.length < 4) cops.push({ x: 420, y: 260 });
        }
        cops.forEach(c => {
          const a = Math.atan2(car.y - c.y, car.x - c.x);
          c.x += Math.cos(a) * (135 + loot * 0.004) * dt; c.y += Math.sin(a) * (135 + loot * 0.004) * dt;
          if (Math.hypot(car.x - c.x, car.y - c.y) < 28) {
            over = true; A.sfx.boom();
            sh.showOverlay('BUSTED BY SWAT! 🚔', `Total Stolen Loot: $${loot.toLocaleString()}`, '▶ Break Out Again', reset, 'JAILBREAK HEIST');
          }
        });
      }

      ctx.fillStyle = '#141b2d'; ctx.fillRect(0, 0, w, h);
      // Criminal Base
      ctx.fillStyle = 'rgba(0,224,138,0.18)'; ctx.strokeStyle = '#00e08a'; ctx.lineWidth = 3;
      ctx.fillRect(22, 190, 120, 140); ctx.strokeRect(22, 190, 120, 140);
      ctx.fillStyle = '#00e08a'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('CRIMINAL BASE', 82, 264);

      // Vault
      ctx.fillStyle = 'rgba(255,209,102,0.22)'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(vault.x, vault.y, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.font = '24px system-ui'; ctx.fillText('💰', vault.x, vault.y + 8);

      // Cops with flashing sirens
      const red = Math.floor(now / 150) % 2 === 0;
      cops.forEach(c => {
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = red ? '#ef4444' : '#3b82f6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(c.x, c.y, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      ctx.fillStyle = bag > 0 ? '#ffd166' : '#38e8ff'; ctx.beginPath(); ctx.roundRect(car.x - 18, car.y - 12, 36, 24, 6); ctx.fill();
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 8. NEXTBOT EVADE RUN (evade_nextbot)
  // =========================================================================
  A.register('evade_nextbot', () => {
    const sh = A.createShell({
      id: 'evade_nextbot', title: 'Nextbot Evade Run', genre: 'ROBLOX CHASE',
      stat1Label: 'SURVIVED', stat2Label: 'BEST', stat3Label: 'STAMINA',
      hint: 'WASD Sprint around Pillars • Hold Shift to Turbo Bunny-Hop • Outrun screaming Nextbots!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 520);
    const PILLARS = [{ x: 240, y: 160, r: 42 }, { x: 600, y: 160, r: 42 }, { x: 240, y: 360, r: 42 }, { x: 600, y: 360, r: 42 }];
    let keys = {}, p, stam, bots, sec, over;

    function reset() {
      p = { x: w / 2, y: h / 2 }; stam = 100; sec = 0; over = false;
      bots = [
        { x: 60, y: 60, icon: '😳', name: 'OBUNGA', spd: 162 },
        { x: w - 60, y: h - 60, icon: '😡', name: 'MUNCI', spd: 148 },
      ];
      sh.setStat1('0s'); sh.setStat3('100%');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        sec += dt; sh.updateScore(Math.floor(sec)); sh.setStat1(`${Math.floor(sec)}s`);
        if (sec > 15 && bots.length < 3) bots.push({ x: w - 60, y: 60, icon: '⚡', name: 'SANIC', spd: 185 });

        const sprint = (keys['ShiftLeft'] || keys['ShiftRight'] || keys['Space']) && stam > 2;
        if (sprint) stam = Math.max(0, stam - 36 * dt); else stam = Math.min(100, stam + 20 * dt);
        sh.setStat3(`${Math.floor(stam)}%`);

        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const spd = sprint ? 320 : 205;
        let nx = A.clamp(p.x + mx * spd * dt, 20, w - 20), ny = A.clamp(p.y + my * spd * dt, 20, h - 20);
        if (!PILLARS.some(pl => Math.hypot(nx - pl.x, ny - pl.y) < pl.r + 14)) { p.x = nx; p.y = ny; }

        bots.forEach(b => {
          const a = Math.atan2(p.y - b.y, p.x - b.x);
          b.x += Math.cos(a) * (b.spd + sec * 1.4) * dt; b.y += Math.sin(a) * (b.spd + sec * 1.4) * dt;
          if (Math.hypot(p.x - b.x, p.y - b.y) < 34) {
            over = true; A.sfx.boom();
            sh.showOverlay(`CAUGHT BY ${b.name}!`, `Survived ${sec.toFixed(1)}s!`, '▶ Evade Again', reset, 'NEXTBOT EVADE');
          }
        });
      }

      ctx.fillStyle = '#0a0e18'; ctx.fillRect(0, 0, w, h);
      PILLARS.forEach(pl => { ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });

      bots.forEach(b => {
        ctx.fillStyle = '#111'; ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 3;
        ctx.fillRect(b.x - 22, b.y - 22, 44, 44); ctx.strokeRect(b.x - 22, b.y - 22, 44, 44);
        ctx.font = '28px system-ui'; ctx.textAlign = 'center'; ctx.fillText(b.icon, b.x, b.y + 10);
      });
      ctx.fillStyle = '#00e08a'; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });
})();
