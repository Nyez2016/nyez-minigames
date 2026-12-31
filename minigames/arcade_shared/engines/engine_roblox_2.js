(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. PET HATCH SIM 99 (pet_simulator_99)
  // =========================================================================
  A.register('pet_simulator_99', () => {
    const sh = A.createShell({
      id: 'pet_simulator_99', title: 'Pet Hatch Sim 99', genre: 'ROBLOX PET SIM',
      stat1Label: 'COINS', stat2Label: 'BEST', stat3Label: 'PETS',
      hint: 'Click Giant Coin Piles & Chests to send your Blocky Pets • Press E or Click Hatch Egg for HUGE Rainbow Pets!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    const PET_TYPES = [
      { name: 'Cube Cat', col: '#ffd166', pow: 3, icon: '🐱' },
      { name: 'Cyber Dog', col: '#38e8ff', pow: 9, icon: '🐶' },
      { name: 'Dragon', col: '#00e08a', pow: 28, icon: '🐉' },
      { name: 'HUGE Axolotl', col: '#ff4d94', pow: 90, icon: '🦎' },
      { name: 'TITANIC Cat', col: '#c084fc', pow: 320, icon: '👑' },
    ];
    let coins, totalCoins, pets, piles, eggCost, msg, msgT;

    function spawnPile() {
      const chest = Math.random() < 0.22;
      return { x: A.rand(120, 560), y: A.rand(90, h - 90), hp: chest ? 60 : 18, maxHp: chest ? 60 : 18, val: chest ? 140 : 32, chest };
    }
    function reset() {
      coins = 50; totalCoins = 50; eggCost = 50; msg = 'Click Coin Piles to send Pets • Hatch Eggs on the right!'; msgT = 4;
      pets = [{ x: 300, y: 260, tgt: null, type: PET_TYPES[0] }];
      piles = Array.from({ length: 7 }, spawnPile);
      syncHud();
    }
    sh.onRestart = reset;
    function syncHud() {
      sh.updateScore(Math.floor(totalCoins));
      sh.setStat1(Math.floor(coins).toLocaleString());
      sh.setStat3(`${pets.length} Pets`);
    }

    function hatch() {
      if (coins < eggCost) { msg = `Need ${eggCost} Coins to hatch!`; msgT = 2; A.sfx.lose(); return; }
      coins -= eggCost; eggCost = Math.floor(eggCost * 1.45);
      const r = Math.random();
      const type = r < 0.06 ? PET_TYPES[4] : r < 0.2 ? PET_TYPES[3] : r < 0.45 ? PET_TYPES[2] : r < 0.75 ? PET_TYPES[1] : PET_TYPES[0];
      pets.push({ x: w - 150, y: 240, tgt: null, type });
      msg = `🥚 HATCHED ${type.name.toUpperCase()} (${type.pow} Power)!`; msgT = 3.5;
      A.sfx.win(); syncHud();
    }

    window.addEventListener('keydown', (e) => { if (e.code === 'KeyE') hatch(); });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      if (mx > 610) { hatch(); return; }
      const hit = piles.find(p => Math.hypot(p.x - mx, p.y - my) < 42);
      if (hit) {
        pets.forEach(pt => pt.tgt = hit);
        hit.hp -= 4; A.sfx.click();
      }
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (msgT > 0) msgT -= dt;

      pets.forEach(pt => {
        if (!pt.tgt || pt.tgt.hp <= 0) pt.tgt = A.pick(piles);
        const a = Math.atan2(pt.tgt.y - pt.y, pt.tgt.x - pt.x);
        const d = Math.hypot(pt.tgt.x - pt.x, pt.tgt.y - pt.y);
        if (d > 26) { pt.x += Math.cos(a) * 190 * dt; pt.y += Math.sin(a) * 190 * dt; }
        else { pt.tgt.hp -= pt.type.pow * 2.2 * dt; }
      });

      for (let i = piles.length - 1; i >= 0; i--) {
        if (piles[i].hp <= 0) {
          const v = piles[i].val * Math.max(1, Math.floor(pets.length * 0.6));
          coins += v; totalCoins += v; A.sfx.coin(); syncHud();
          piles[i] = spawnPile();
        }
      }

      ctx.fillStyle = '#0e1d36'; ctx.fillRect(0, 0, w, h);
      piles.forEach(p => {
        ctx.fillStyle = p.chest ? '#f59e0b' : '#ffd166';
        ctx.beginPath(); ctx.roundRect(p.x - (p.chest ? 28 : 18), p.y - (p.chest ? 22 : 16), p.chest ? 56 : 36, p.chest ? 44 : 32, 8); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(p.x - 24, p.y - 30, 48, 6);
        ctx.fillStyle = '#00e08a'; ctx.fillRect(p.x - 24, p.y - 30, 48 * Math.max(0, p.hp / p.maxHp), 6);
      });
      pets.forEach(pt => {
        const big = pt.type.pow >= 90;
        const sz = big ? 36 : 26;
        ctx.fillStyle = pt.type.col; ctx.shadowColor = pt.type.col; ctx.shadowBlur = big ? 16 : 6;
        ctx.beginPath(); ctx.roundRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.font = `${big ? 22 : 16}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(pt.type.icon, pt.x, pt.y + 6);
      });

      // Egg Dispenser on Right
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(620, 40, 195, 440, 18); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🥚 PET EGG SHOP', 718, 84);
      ctx.fillStyle = coins >= eggCost ? '#00e08a' : '#334155';
      ctx.beginPath(); ctx.ellipse(718, 220, 56, 72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = '48px system-ui'; ctx.fillText('🥚', 718, 236);
      ctx.fillStyle = '#fff'; ctx.font = '900 16px system-ui'; ctx.fillText(`HATCH (${eggCost.toLocaleString()})`, 718, 336);
      ctx.fillStyle = '#9eb3cc'; ctx.font = '12px system-ui'; ctx.fillText('Click Egg or Press E', 718, 362);

      if (msgT > 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(20, h - 44, 580, 32);
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px system-ui'; ctx.fillText(msg, 310, h - 23);
      }
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 2. DISASTER ISLAND (natural_disaster)
  // =========================================================================
  A.register('natural_disaster', () => {
    const sh = A.createShell({
      id: 'natural_disaster', title: 'Disaster Island', genre: 'ROBLOX SURVIVAL',
      stat1Label: 'SURVIVED', stat2Label: 'BEST', stat3Label: 'ALERT',
      hint: 'A/D Move • W/Space Jump onto High Towers • Survive Meteors, Tsunamis, Tornados & Acid Rain!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 500);
    const DIS = ['☄️ METEOR SHOWER', '🌊 MEGA TSUNAMI', '🌪️ TORNADO', '☣️ ACID RAIN'];
    let keys = {}, p, platforms, hazards, disIdx, roundT, survived, waterY, tornX, over;

    function nextDisaster() {
      disIdx = A.randInt(0, DIS.length - 1); roundT = 14; hazards = []; waterY = h + 20; tornX = -60;
      sh.setStat3(DIS[disIdx]);
    }
    function reset() {
      p = { x: w / 2, y: 380, vx: 0, vy: 0, onG: false };
      platforms = [
        { x: 40, y: 440, w: w - 80, h: 30 },
        { x: 120, y: 340, w: 180, h: 18 }, { x: 540, y: 340, w: 180, h: 18 },
        { x: 310, y: 240, w: 220, h: 18 }, { x: 160, y: 150, w: 140, h: 16 }, { x: 540, y: 150, w: 140, h: 16 },
      ];
      survived = 0; over = false; sh.setStat1(0); nextDisaster();
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && p && p.onG && !over) { p.vy = -520; p.onG = false; A.sfx.pop(480); }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let spT = 0.3, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const dir = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        p.vx = dir * 280; p.vy += 1120 * dt;
        p.x = A.clamp(p.x + p.vx * dt, 48, w - 48);
        const prevY = p.y; p.y += p.vy * dt; p.onG = false;
        for (const pl of platforms) {
          if (p.vy >= 0 && p.x + 12 > pl.x && p.x - 12 < pl.x + pl.w && prevY + 18 <= pl.y + 8 && p.y + 18 >= pl.y) {
            p.y = pl.y - 18; p.vy = 0; p.onG = true;
          }
        }

        roundT -= dt;
        if (roundT <= 0) {
          survived++; sh.updateScore(survived); A.sfx.win(); nextDisaster();
        }
        // Disaster logic
        if (disIdx === 0 || disIdx === 3) {
          spT -= dt;
          if (spT <= 0) {
            hazards.push({ x: A.rand(60, w - 60), y: -20, vy: disIdx === 0 ? 340 : 260, r: disIdx === 0 ? 18 : 8, acid: disIdx === 3 });
            spT = disIdx === 0 ? 0.32 : 0.14;
          }
        } else if (disIdx === 1) {
          waterY = Math.max(295, waterY - 46 * dt);
          if (p.y > waterY) { over = true; A.sfx.lose(); sh.showOverlay('SWEPT BY TSUNAMI!', `Climb high! Disasters Survived: ${survived}`, '▶ Survive Again', reset, 'DISASTER ISLAND'); }
        } else if (disIdx === 2) {
          tornX += 115 * dt; if (tornX > w + 80) tornX = -80;
          if (Math.abs(p.x - tornX) < 42 && p.y > 190) { over = true; A.sfx.boom(); sh.showOverlay('CAUGHT IN TORNADO!', `Disasters Survived: ${survived}`, '▶ Survive Again', reset, 'DISASTER ISLAND'); }
        }

        for (let i = hazards.length - 1; i >= 0; i--) {
          const hz = hazards[i]; hz.y += hz.vy * dt;
          // Shelter under overhead platforms for Acid Rain!
          if (hz.acid && platforms.some(pl => hz.x > pl.x && hz.x < pl.x + pl.w && hz.y > pl.y && hz.y < pl.y + 18)) { hazards.splice(i, 1); continue; }
          if (Math.hypot(hz.x - p.x, hz.y - p.y) < hz.r + 14) {
            over = true; A.sfx.boom(); sh.showOverlay('DISASTER HIT!', `Survived ${survived} disasters!`, '▶ Survive Again', reset, 'DISASTER ISLAND');
          }
          if (hz.y > h) hazards.splice(i, 1);
        }
      }

      ctx.fillStyle = disIdx === 3 ? '#1a2e05' : '#0f172a'; ctx.fillRect(0, 0, w, h);
      platforms.forEach(pl => { ctx.fillStyle = '#475569'; ctx.fillRect(pl.x, pl.y, pl.w, pl.h); ctx.fillStyle = '#94a3b8'; ctx.fillRect(pl.x, pl.y, pl.w, 4); });
      if (disIdx === 1) { ctx.fillStyle = 'rgba(14,165,233,0.58)'; ctx.fillRect(0, waterY, w, h - waterY); }
      if (disIdx === 2) {
        ctx.fillStyle = 'rgba(203,213,225,0.45)';
        ctx.beginPath(); ctx.moveTo(tornX - 55, 60); ctx.lineTo(tornX + 55, 60); ctx.lineTo(tornX + 18, 440); ctx.lineTo(tornX - 18, 440); ctx.closePath(); ctx.fill();
      }
      hazards.forEach(hz => {
        ctx.fillStyle = hz.acid ? '#84cc16' : '#f97316';
        ctx.beginPath(); ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.roundRect(p.x - 13, p.y - 18, 26, 36, 6); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.font = '900 16px system-ui'; ctx.fillText(`${DIS[disIdx]} — ${Math.ceil(roundT)}s left`, 18, 30);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 3. ADOPT & HATCH ISLAND (adopt_me_pets)
  // =========================================================================
  A.register('adopt_me_pets', () => {
    const sh = A.createShell({
      id: 'adopt_me_pets', title: 'Adopt & Hatch Island', genre: 'ROBLOX PET CARE',
      stat1Label: 'BUCKS', stat2Label: 'BEST', stat3Label: 'NEONS',
      hint: 'Complete Pet Care Tasks (Feed, Sleep, Shower, Park) to Hatch Eggs & Grow Legendary NEON Pets!'
    });
    const root = sh.makeDomStage();
    const PETS = [
      { name: 'Golden Puppy', icon: '🐶', rarity: 'Common', col: '#ffd166' },
      { name: 'Kitsune Fox', icon: '🦊', rarity: 'Ultra-Rare', col: '#f97316' },
      { name: 'Unicorn', icon: '🦄', rarity: 'LEGENDARY', col: '#ff4d94' },
      { name: 'Frost Dragon', icon: '🐉', rarity: 'LEGENDARY', col: '#38e8ff' },
    ];
    const TASKS = [
      { id: 'feed', label: '🍔 Feed Pet', pay: 35 },
      { id: 'bath', label: '🛁 Bubble Bath', pay: 40 },
      { id: 'sleep', label: '🛏️ Nap Time', pay: 35 },
      { id: 'park', label: '🎡 Playground', pay: 50 },
    ];
    let bucks, neons, active, xp, need, collection, msg;

    function reset() {
      bucks = 100; neons = 0; active = null; xp = 0; collection = [];
      need = A.pick(TASKS); msg = 'Buy a Royal Egg to adopt your first pet!'; render();
    }
    sh.onRestart = reset;

    function render() {
      sh.updateScore(bucks + neons * 500); sh.setStat1(`$${bucks}`); sh.setStat3(neons);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:660px;width:100%;text-align:center">
          <div style="font-size:14px;color:#ffd166;font-weight:800;margin-bottom:10px">${msg}</div>
          <div style="padding:20px;border-radius:16px;background:rgba(255,255,255,0.05);border:2px solid ${active ? active.col : '#38e8ff'};margin-bottom:14px">
            <div style="font-size:66px">${active ? active.icon : '🥚'}</div>
            <div style="font-size:20px;font-weight:900">${active ? (xp >= 100 ? '✨ NEON ' : '') + active.name : 'No Active Pet'}</div>
            <div style="font-size:13px;color:#9eb3cc">${active ? `${active.rarity} • Growth: ${xp}%` : 'Click Adopt Egg ($75) below!'}</div>
          </div>
          <div class="dom-row" style="justify-content:center;margin-bottom:12px">
            ${TASKS.map(t => `<button data-t="${t.id}" class="dom-btn ${active && need.id === t.id ? 'primary' : ''}">${t.label} ${active && need.id === t.id ? '(WANTED!)' : ''}</button>`).join('')}
          </div>
          <div class="dom-row" style="justify-content:center">
            <button id="buyEgg" class="dom-btn primary">🥚 Hatch Royal Egg ($75)</button>
          </div>
          <div style="margin-top:12px;font-size:12px;color:#9eb3cc">Collection (${collection.length}): ${collection.join(' ')}</div>
        </div>
      `;
      root.querySelector('#buyEgg').onclick = () => {
        if (bucks < 75) { msg = 'Complete care tasks to earn $75 Bucks!'; render(); return; }
        bucks -= 75; active = A.pick(PETS); xp = 0; need = A.pick(TASKS);
        msg = `🎉 Hatched ${active.rarity} ${active.name}!`; A.sfx.win(); render();
      };
      root.querySelectorAll('[data-t]').forEach(b => {
        b.onclick = () => {
          if (!active) return;
          const tk = TASKS.find(x => x.id === b.dataset.t);
          if (tk.id === need.id) {
            bucks += tk.pay; xp += 25; A.sfx.coin();
            if (xp >= 100) {
              neons++; bucks += 150; collection.push('✨' + active.icon);
              msg = `🌟 YOUR ${active.name.toUpperCase()} BECAME A GLOWING NEON PET! +$150!`;
              A.sfx.win(); active = null;
            } else {
              need = A.pick(TASKS); msg = `Happy Pet! +$${tk.pay} Bucks! Next task: ${need.label}`;
            }
          } else { msg = `Your pet wants ${need.label} right now!`; A.sfx.click(); }
          render();
        };
      });
    }
    reset();
  });

  // =========================================================================
  // 4. SKY BEDWARS (bedwars_sky)
  // =========================================================================
  A.register('bedwars_sky', () => {
    const sh = A.createShell({
      id: 'bedwars_sky', title: 'Sky BedWars', genre: 'ROBLOX BEDWARS',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'IRON',
      hint: 'WASD Move across Bridges • Click Fireball/Slash Enemies • Destroy all 3 Red Beds while protecting your Cyan Bed!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, iron, swordLv, beds, enemies, shots, score, over;

    function reset() {
      p = { x: 110, y: 260, hp: 100 }; iron = 20; swordLv = 1; score = 0; shots = []; over = false;
      beds = [
        { x: 68, y: 260, own: true, alive: true },
        { x: 760, y: 110, own: false, alive: true },
        { x: 760, y: 260, own: false, alive: true },
        { x: 760, y: 410, own: false, alive: true },
      ];
      enemies = [
        { x: 710, y: 110, hp: 4, bed: 1 }, { x: 710, y: 260, hp: 4, bed: 2 }, { x: 710, y: 410, hp: 4, bed: 3 }
      ];
      sh.setStat1(0); sh.setStat3('20 Iron');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'KeyU' && iron >= 30) { iron -= 30; swordLv++; A.sfx.win(); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      const a = Math.atan2(my - p.y, mx - p.x);
      shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, dmg: swordLv * 1.6 });
      A.sfx.laser();
    });

    let genT = 0, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        genT += dt; if (genT >= 0.8) { genT = 0; iron += 3; sh.setStat3(`${iron} Iron (U=Up)`); }
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 235 * dt, 30, w - 30); p.y = A.clamp(p.y + my * 235 * dt, 30, h - 30);

        // Smash enemy beds up close
        beds.slice(1).forEach(b => {
          if (b.alive && Math.hypot(p.x - b.x, p.y - b.y) < 36) {
            b.alive = false; score += 350; sh.updateScore(score); A.sfx.boom();
          }
        });

        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt;
          let hit = false;
          for (const e of enemies) {
            if (Math.hypot(s.x - e.x, s.y - e.y) < 20) { e.hp -= s.dmg; hit = true; break; }
          }
          if (hit || s.x < 0 || s.x > w || s.y < 0 || s.y > h) shots.splice(i, 1);
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          if (e.hp <= 0) {
            score += 120; iron += 12; sh.updateScore(score); A.sfx.coin();
            if (beds[e.bed].alive) { e.x = beds[e.bed].x - 30; e.y = beds[e.bed].y; e.hp = 4; }
            else enemies.splice(i, 1);
            continue;
          }
          const a = Math.atan2(beds[0].y - e.y, beds[0].x - e.x);
          e.x += Math.cos(a) * 68 * dt; e.y += Math.sin(a) * 68 * dt;
          if (Math.hypot(e.x - beds[0].x, e.y - beds[0].y) < 26) {
            beds[0].alive = false; over = true; A.sfx.lose();
            sh.showOverlay('YOUR BED WAS DESTROYED!', `Final Score: ${score}`, '▶ Queue Again', reset, 'SKY BEDWARS');
          }
        }
        if (enemies.length === 0 && beds.slice(1).every(b => !b.alive)) {
          over = true; score += 500; sh.updateScore(score); A.sfx.win();
          sh.showOverlay('VICTORY ROYALE! 🛏️', `All 3 Enemy Beds Smashed! Score: ${score}`, '▶ Play Again', reset, 'SKY BEDWARS');
        }
      }

      ctx.fillStyle = '#09142b'; ctx.fillRect(0, 0, w, h);
      // Islands & bridges
      ctx.fillStyle = '#334155';
      ctx.fillRect(150, 240, 560, 40); ctx.fillRect(390, 90, 40, 340); ctx.fillRect(410, 90, 300, 36); ctx.fillRect(410, 392, 300, 36);
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.roundRect(32, 185, 130, 150, 18); ctx.fill();
      [110, 260, 410].forEach(y => { ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.roundRect(695, y - 48, 115, 96, 16); ctx.fill(); });

      beds.forEach(b => {
        if (!b.alive) return;
        ctx.fillStyle = b.own ? '#38e8ff' : '#ef4444'; ctx.fillRect(b.x - 16, b.y - 10, 32, 20);
        ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 16, b.y - 10, 10, 20);
      });
      shots.forEach(s => { ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, Math.PI * 2); ctx.fill(); });
      enemies.forEach(e => { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(e.x, e.y, 15, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px system-ui'; ctx.fillText(`Sword Lv.${swordLv} (Press U for 30 Iron)`, 18, 28);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. TOWER OF CHAOS OBBY (tower_of_hell)
  // =========================================================================
  A.register('tower_of_hell', () => {
    const sh = A.createShell({
      id: 'tower_of_hell', title: 'Tower of Chaos Obby', genre: 'ROBLOX OBBY',
      stat1Label: 'HEIGHT', stat2Label: 'BEST', stat3Label: 'STAGE',
      hint: 'A/D Move • W/Space Jump (Double-Jump!) • Climb past moving neon blocks & red kill-lasers to the Halo Crown!'
    });
    const { ctx, w, h } = sh.makeCanvas(720, 560);
    let keys = {}, p, plats, camY, maxH, over, t = 0;

    function reset() {
      p = { x: w / 2, y: 480, vx: 0, vy: 0, jumps: 2 };
      plats = [{ x: 140, y: 520, w: 440, h: 20, col: '#00e08a', mv: 0, laser: false }];
      const cols = ['#38e8ff','#ff4d94','#ffd166','#a855f7','#00e08a'];
      for (let i = 1; i <= 45; i++) {
        const y = 520 - i * 88;
        plats.push({
          x: A.rand(80, w - 220), y, w: A.rand(105, 165), h: 16,
          col: cols[i % cols.length],
          mv: i % 3 === 0 ? A.rand(60, 120) * (i % 2 ? 1 : -1) : 0,
          laser: i % 4 === 0, ph: A.rand(0, 6.28)
        });
      }
      camY = 0; maxH = 0; over = false;
      sh.setStat1('0m'); sh.setStat3('1');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && !keys[e.code] && !over && p.jumps > 0) {
        p.vy = -510; p.jumps--; A.sfx.pop(520 + (2 - p.jumps) * 120);
      }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      t += dt;
      if (!over) {
        const dir = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        p.vx = dir * 280; p.vy += 1120 * dt;
        p.x = A.clamp(p.x + p.vx * dt, 24, w - 24);
        const prevY = p.y; p.y += p.vy * dt;

        for (const pl of plats) {
          if (pl.mv) { pl.x += pl.mv * dt; if (pl.x < 40 || pl.x + pl.w > w - 40) pl.mv *= -1; }
          if (p.vy >= 0 && p.x + 12 > pl.x && p.x - 12 < pl.x + pl.w && prevY + 16 <= pl.y + 8 && p.y + 16 >= pl.y) {
            p.y = pl.y - 16; p.vy = 0; p.jumps = 2;
          }
          if (pl.laser) {
            const lx = pl.x + ((Math.sin(t * 2.4 + pl.ph) + 1) / 2) * pl.w;
            if (Math.hypot(p.x - lx, p.y - (pl.y - 12)) < 18) {
              over = true; A.sfx.boom();
              sh.showOverlay('OOF! HIT KILL-LASER!', `Reached ${maxH}m!`, '▶ Retry Tower', reset, 'TOWER OF CHAOS');
            }
          }
        }
        const curH = Math.max(0, Math.floor((500 - p.y) / 10));
        if (curH > maxH) { maxH = curH; sh.updateScore(maxH); sh.setStat1(`${maxH}m`); sh.setStat3(1 + Math.floor(maxH / 40)); }
        camY = A.lerp(camY, Math.min(0, p.y - 310), 8 * dt);
        if (p.y - camY > h + 60) {
          over = true; A.sfx.lose();
          sh.showOverlay('FELL OFF TOWER!', `Peak Height: ${maxH}m`, '▶ Climb Again', reset, 'TOWER OF CHAOS');
        }
      }

      ctx.fillStyle = '#0c1026'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(0, -camY);
      plats.forEach(pl => {
        ctx.fillStyle = pl.col; ctx.beginPath(); ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 6); ctx.fill();
        if (pl.laser) {
          const lx = pl.x + ((Math.sin(t * 2.4 + pl.ph) + 1) / 2) * pl.w;
          ctx.fillStyle = '#ff3b5c'; ctx.shadowColor = '#ff3b5c'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(lx, pl.y - 12, 9, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        }
      });
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(p.x - 13, p.y - 16, 26, 32, 7); ctx.fill();
      ctx.fillStyle = '#38e8ff'; ctx.fillRect(p.x - 8, p.y - 10, 16, 8);
      ctx.restore();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. FISCH CAST PRO (fisch_ocean)
  // =========================================================================
  A.register('fisch_ocean', () => {
    const sh = A.createShell({
      id: 'fisch_ocean', title: 'Fisch Cast Pro', genre: 'ROBLOX FISHING',
      stat1Label: 'C$ CASH', stat2Label: 'BEST', stat3Label: 'ROD',
      hint: 'Hold Mouse / Space to keep the White Bar over the Darting Fish until Catch Meter hits 100%!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 480);
    const FISH = [
      { name: 'Neon Bass', val: 45, spd: 1.6, col: '#38e8ff' },
      { name: 'Golden Koi', val: 130, spd: 2.3, col: '#ffd166' },
      { name: 'Abyssal Shark', val: 360, spd: 3.1, col: '#a855f7' },
      { name: 'MYTHIC MEGALODON', val: 1200, spd: 3.9, col: '#ff4d6d' },
    ];
    let hold = false, barX, barV, fishX, fishTgt, prog, curFish, cash, rodLv, msg, state;

    function cast() {
      const r = Math.random();
      curFish = r < 0.1 + rodLv * 0.04 ? FISH[3] : r < 0.35 ? FISH[2] : r < 0.7 ? FISH[1] : FISH[0];
      barX = 0.5; barV = 0; fishX = 0.5; fishTgt = A.rand(0.15, 0.85); prog = 0.25; state = 'reel';
      msg = `HOOKED: ${curFish.name}! Hold Click/Space to push bar right!`; A.sfx.pop(600);
    }
    function reset() {
      cash = 0; rodLv = 1; sh.setStat1('0'); sh.setStat3('Lv.1'); cast();
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') { e.preventDefault(); hold = true; }
      if (e.code === 'KeyU' && cash >= rodLv * 250) { cash -= rodLv * 250; rodLv++; sh.setStat3(`Lv.${rodLv}`); A.sfx.win(); }
    });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') hold = false; });
    canvas.addEventListener('pointerdown', () => { hold = true; });
    window.addEventListener('pointerup', () => { hold = false; });

    let t = 0, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      t += dt;
      if (state === 'reel') {
        barV += (hold ? 1.85 : -1.85) * dt;
        barV *= Math.pow(0.25, dt);
        barX = A.clamp(barX + barV * dt, 0.1, 0.9);
        if (Math.abs(fishX - fishTgt) < 0.04 || Math.random() < 0.015) fishTgt = A.rand(0.1, 0.9);
        fishX += Math.sign(fishTgt - fishX) * Math.min(Math.abs(fishTgt - fishX), curFish.spd * 0.24 * dt);

        const barW = 0.16 + rodLv * 0.025;
        const on = Math.abs(fishX - barX) < barW / 2;
        prog = A.clamp(prog + (on ? 0.34 : -0.22) * dt, 0, 1);
        if (prog >= 1) {
          cash += curFish.val; sh.updateScore(cash); sh.setStat1(cash.toLocaleString()); A.sfx.win();
          msg = `🐟 CAUGHT ${curFish.name}! +${curFish.val} C$!`; state = 'wait';
          setTimeout(cast, 1100);
        } else if (prog <= 0) {
          A.sfx.lose(); msg = `The ${curFish.name} snapped the line! Casting again...`; state = 'wait';
          setTimeout(cast, 1000);
        }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#072a45'); bg.addColorStop(1, '#0b527a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Reeling Minigame Track
      const tx = 110, ty = 230, tw = 600, th = 46;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 14); ctx.fill();
      const bw = (0.16 + rodLv * 0.025) * tw;
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(tx + barX * tw - bw / 2, ty + 4, bw, th - 8, 10); ctx.fill();
      ctx.fillStyle = curFish.col; ctx.shadowColor = curFish.col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(tx + fishX * tw, ty + th / 2, 16, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;

      // Progress bar
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(tx, ty + 70, tw, 18);
      ctx.fillStyle = '#00e08a'; ctx.fillRect(tx, ty + 70, tw * prog, 18);

      ctx.fillStyle = '#fff'; ctx.font = '900 20px system-ui'; ctx.textAlign = 'center'; ctx.fillText(msg, w / 2, 140);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px system-ui'; ctx.fillText(`Press U to Upgrade Rod (${rodLv * 250} C$ — wider bar & rarer fish!)`, w / 2, h - 32);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 7. FLEE THE BEAST (flee_facility)
  // =========================================================================
  A.register('flee_facility', () => {
    const sh = A.createShell({
      id: 'flee_facility', title: 'Flee the Beast', genre: 'ROBLOX ESCAPE',
      stat1Label: 'ESCAPES', stat2Label: 'BEST', stat3Label: 'COMPUTERS',
      hint: 'WASD Move • Stand by Blue Computers & hold E to Hack all 4 • Escape through the Green Exit Door while dodging the Red Beast!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, beast, pcs, walls, escapes, over;

    function startMap() {
      p = { x: 80, y: 260 }; beast = { x: w - 90, y: 260 };
      walls = [{ x: 260, y: 120, w: 30, h: 150 }, { x: 540, y: 240, w: 30, h: 150 }, { x: 360, y: 230, w: 120, h: 30 }];
      pcs = [{ x: 180, y: 90, p: 0 }, { x: 660, y: 90, p: 0 }, { x: 180, y: 430, p: 0 }, { x: 660, y: 430, p: 0 }];
      over = false; sh.setStat3('0 / 4');
    }
    function reset() { escapes = 0; sh.setStat1(0); startMap(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    function hitW(x, y, r) {
      if (x < r + 14 || x > w - r - 14 || y < r + 14 || y > h - r - 14) return true;
      return walls.some(b => x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h);
    }

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const nx = p.x + mx * 215 * dt, ny = p.y + my * 215 * dt;
        if (!hitW(nx, p.y, 14)) p.x = nx; if (!hitW(p.x, ny, 14)) p.y = ny;

        // Hack nearby PC
        let done = 0;
        pcs.forEach(c => {
          if (c.p < 1 && keys['KeyE'] && Math.hypot(p.x - c.x, p.y - c.y) < 48) {
            c.p = Math.min(1, c.p + 0.55 * dt);
            if (c.p >= 1) A.sfx.coin();
          }
          if (c.p >= 1) done++;
        });
        sh.setStat3(`${done} / 4`);

        // Beast chases
        const a = Math.atan2(p.y - beast.y, p.x - beast.x);
        const bSpd = 128 + escapes * 10;
        const bx = beast.x + Math.cos(a) * bSpd * dt, by = beast.y + Math.sin(a) * bSpd * dt;
        if (!hitW(bx, beast.y, 18)) beast.x = bx;
        if (!hitW(beast.x, by, 18)) beast.y = by;

        if (Math.hypot(p.x - beast.x, p.y - beast.y) < 30) {
          over = true; A.sfx.boom();
          sh.showOverlay('CAPTURED BY BEAST!', `Escapes: ${escapes}`, '▶ Try Again', reset, 'FLEE THE BEAST');
        }
        if (done === 4 && p.x > w - 58 && Math.abs(p.y - h / 2) < 55) {
          escapes++; sh.updateScore(escapes); A.sfx.win(); startMap();
        }
      }

      ctx.fillStyle = '#0c111d'; ctx.fillRect(0, 0, w, h);
      walls.forEach(b => { ctx.fillStyle = '#334155'; ctx.fillRect(b.x, b.y, b.w, b.h); });

      const exitOpen = pcs.every(c => c.p >= 1);
      ctx.fillStyle = exitOpen ? '#00e08a' : '#475569'; ctx.fillRect(w - 28, h / 2 - 48, 22, 96);

      pcs.forEach(c => {
        ctx.fillStyle = c.p >= 1 ? '#00e08a' : '#38bdf8';
        ctx.fillRect(c.x - 16, c.y - 14, 32, 28);
        ctx.fillStyle = '#000'; ctx.fillRect(c.x - 20, c.y - 24, 40, 6);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(c.x - 20, c.y - 24, 40 * c.p, 6);
      });

      ctx.fillStyle = '#ef4444'; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(beast.x, beast.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill();
      if (exitOpen) { ctx.fillStyle = '#00e08a'; ctx.font = '900 16px system-ui'; ctx.fillText('EXIT DOOR UNLOCKED ON THE RIGHT →', 20, 32); }
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 8. MEGA TYCOON DROPPER (restaurant_tycoon)
  // =========================================================================
  A.register('restaurant_tycoon', () => {
    const sh = A.createShell({
      id: 'restaurant_tycoon', title: 'Mega Tycoon Dropper', genre: 'ROBLOX TYCOON',
      stat1Label: 'CASH', stat2Label: 'BEST', stat3Label: 'DROPPERS',
      hint: 'WASD Walk onto Glowing Green Buy Pads (or Click them!) to build Droppers & Neon Upgraders!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, cash, total, droppers, upgraders, cubes, spawnT;

    function reset() {
      p = { x: 420, y: 420 }; cash = 60; total = 60; droppers = 1; upgraders = 0; cubes = []; spawnT = 0;
      sync();
    }
    sh.onRestart = reset;
    function dCost() { return Math.floor(50 * Math.pow(1.65, droppers)); }
    function uCost() { return Math.floor(120 * Math.pow(2.1, upgraders)); }
    function sync() { sh.updateScore(Math.floor(total)); sh.setStat1(`$${Math.floor(cash).toLocaleString()}`); sh.setStat3(`${droppers}D / ${upgraders}U`); }

    function tryBuy(which) {
      if (which === 'd' && droppers < 6 && cash >= dCost()) { cash -= dCost(); droppers++; A.sfx.win(); sync(); }
      if (which === 'u' && upgraders < 4 && cash >= uCost()) { cash -= uCost(); upgraders++; A.sfx.win(); sync(); }
    }
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      if (Math.hypot(mx - 240, my - 390) < 60) tryBuy('d');
      if (Math.hypot(mx - 600, my - 390) < 60) tryBuy('u');
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
      const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
      p.x = A.clamp(p.x + mx * 240 * dt, 30, w - 30); p.y = A.clamp(p.y + my * 240 * dt, 30, h - 30);

      if (Math.hypot(p.x - 240, p.y - 390) < 42) tryBuy('d');
      if (Math.hypot(p.x - 600, p.y - 390) < 42) tryBuy('u');

      spawnT -= dt;
      if (spawnT <= 0) {
        for (let i = 0; i < droppers; i++) {
          cubes.push({ x: 90 + i * 75, y: 170, val: 8 * (i + 1), upg: 0, col: '#94a3b8' });
        }
        spawnT = 1.1;
      }
      for (let i = cubes.length - 1; i >= 0; i--) {
        const c = cubes[i]; c.x += 135 * dt;
        const gate = Math.floor((c.x - 420) / 70);
        if (gate >= 0 && gate < upgraders && c.upg <= gate) {
          c.upg = gate + 1; c.val *= 2; c.col = ['#38e8ff','#00e08a','#ffd166','#ff4d94'][gate % 4];
        }
        if (c.x > 740) {
          cash += c.val; total += c.val; sync(); A.sfx.pop(580); cubes.splice(i, 1);
        }
      }

      ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 0, w, h);
      // Conveyor
      ctx.fillStyle = '#1e293b'; ctx.fillRect(50, 145, 720, 56);
      // Droppers
      for (let i = 0; i < droppers; i++) {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(72 + i * 75, 90, 36, 55);
      }
      // Laser Upgrader Gates
      for (let i = 0; i < upgraders; i++) {
        ctx.fillStyle = 'rgba(255,77,148,0.45)'; ctx.fillRect(420 + i * 70, 138, 12, 70);
      }
      // Furnace
      ctx.fillStyle = '#f97316'; ctx.shadowColor = '#f97316'; ctx.shadowBlur = 18;
      ctx.fillRect(735, 130, 56, 86); ctx.shadowBlur = 0;

      cubes.forEach(c => { ctx.fillStyle = c.col; ctx.fillRect(c.x - 10, c.y - 10, 20, 20); });

      // Glowing Green Buy Pads
      function pad(x, y, label, cost, maxed) {
        const can = !maxed && cash >= cost;
        ctx.fillStyle = can ? '#00e08a' : '#334155';
        ctx.beginPath(); ctx.roundRect(x - 95, y - 30, 190, 60, 14); ctx.fill();
        ctx.fillStyle = can ? '#061420' : '#94a3b8'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(maxed ? `${label} MAX` : `${label} — $${cost.toLocaleString()}`, x, y + 5);
      }
      pad(240, 390, 'BUY DROPPER', dCost(), droppers >= 6);
      pad(600, 390, 'BUY 2x LASER', uCost(), upgraders >= 4);

      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.roundRect(p.x - 14, p.y - 14, 28, 28, 7); ctx.fill();
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });
})();
