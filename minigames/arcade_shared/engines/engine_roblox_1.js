(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. STEAL A BRAINROT (steal_a_brainrot)
  // =========================================================================
  A.register('steal_a_brainrot', () => {
    const sh = A.createShell({
      id: 'steal_a_brainrot', title: 'Steal a Brainrot', genre: 'ROBLOX VIRAL HIT',
      stat1Label: 'CASH', stat2Label: 'BEST', stat3Label: 'PER SEC',
      hint: 'WASD Move • E Buy from Conveyor / Steal from Rival Bases • Space Slap Thief • L Lock Base!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(880, 540);
    const ROSTER = [
      { name: 'Noobini Pizzanini', icon: '🍕', cost: 25, inc: 5, col: '#94a3b8', tier: 'Common' },
      { name: 'Trippi Troppi', icon: '🦐', cost: 75, inc: 16, col: '#38e8ff', tier: 'Rare' },
      { name: 'Cappucino Assassino', icon: '☕', cost: 180, inc: 42, col: '#a855f7', tier: 'Epic' },
      { name: 'Tralalero Tralala', icon: '🦈', cost: 420, inc: 105, col: '#3b82f6', tier: 'Legendary' },
      { name: 'Bombardiro Crocodilo', icon: '🐊', cost: 950, inc: 260, col: '#00e08a', tier: 'Mythic' },
      { name: 'Tung Tung Sahur', icon: '🪵', cost: 2200, inc: 650, col: '#ffd166', tier: 'Brainrot God' },
      { name: 'La Vaca Saturno', icon: '🐄', cost: 5000, inc: 1800, col: '#ff4d94', tier: 'SECRET' },
    ];
    let keys = {}, p, cash, totalCash, mySlots, enemyBases, belt, thieves, lockT, slapT, msg, msgT, spT, thT;

    function reset() {
      p = { x: 145, y: 270, carry: null };
      cash = 60; totalCash = 60;
      mySlots = Array.from({ length: 6 }, (_, i) => ({ x: 64 + (i % 2) * 86, y: 150 + Math.floor(i / 2) * 110, item: null }));
      enemyBases = [
        { name: 'Rival Bob', x: w - 190, y: 60, w: 165, h: 195, slots: [
          { x: w - 135, y: 120, item: ROSTER[2] }, { x: w - 75, y: 120, item: ROSTER[3] }, { x: w - 105, y: 195, item: ROSTER[4] }
        ]},
        { name: 'Rival Timmy', x: w - 190, y: 285, w: 165, h: 195, slots: [
          { x: w - 135, y: 345, item: ROSTER[1] }, { x: w - 75, y: 345, item: ROSTER[5] }, { x: w - 105, y: 420, item: ROSTER[3] }
        ]},
      ];
      belt = [
        { x: w / 2, y: 120, data: ROSTER[0] },
        { x: w / 2, y: 290, data: ROSTER[1] },
      ]; thieves = []; lockT = 18; slapT = 0; spT = 1.4; thT = 9;
      msg = 'Walk to Conveyor & press E to buy, or raid Rival Bases on the right!'; msgT = 5;
      syncHud();
    }
    sh.onRestart = reset;

    function incomePerSec() { return mySlots.reduce((s, sl) => s + (sl.item ? sl.item.inc : 0), 0); }
    function syncHud() {
      sh.updateScore(Math.floor(totalCash));
      sh.setStat1(`$${Math.floor(cash).toLocaleString()}`);
      sh.setStat3(`$${incomePerSec().toLocaleString()}/s`);
    }
    function say(t) { msg = t; msgT = 3.2; }

    function interact() {
      // 1. If carrying a stolen brainrot and inside own base -> deposit!
      if (p.carry && p.x < 215) {
        const empty = mySlots.find(s => !s.item);
        if (empty) {
          empty.item = p.carry; say(`STOLEN ${p.carry.name} secured in base!`); p.carry = null; A.sfx.win(); syncHud(); return;
        } else {
          // Sell if full
          const val = Math.floor(p.carry.cost * 0.8); cash += val; totalCash += val;
          say(`Base full! Sold ${p.carry.name} for $${val}!`); p.carry = null; A.sfx.coin(); syncHud(); return;
        }
      }
      // 2. Buy from Conveyor Belt
      for (let i = belt.length - 1; i >= 0; i--) {
        const b = belt[i];
        if (Math.hypot(p.x - b.x, p.y - b.y) < 58) {
          const empty = mySlots.find(s => !s.item);
          if (!empty) { say('Base full! Wait or let a thief take weak ones, or keep stealing!'); return; }
          if (cash >= b.data.cost) {
            cash -= b.data.cost; empty.item = b.data; belt.splice(i, 1);
            say(`Bought ${b.data.name}! (+$${b.data.inc}/s)`); A.sfx.coin(); syncHud(); return;
          } else { say(`Need $${b.data.cost} for ${b.data.name}!`); A.sfx.lose(); return; }
        }
      }
      // 3. Steal from Rival Base
      if (!p.carry) {
        for (const eb of enemyBases) {
          for (const sl of eb.slots) {
            if (sl.item && Math.hypot(p.x - sl.x, p.y - sl.y) < 48) {
              p.carry = sl.item; sl.item = null;
              say(`STEALING ${p.carry.name}! RUN BACK TO YOUR BASE!`); A.sfx.pop(720);
              setTimeout(() => { if (!sl.item) sl.item = A.pick(ROSTER.slice(1)); }, 11000);
              return;
            }
          }
        }
      }
    }

    function slap() {
      slapT = 0.28; A.sfx.boom();
      for (let i = thieves.length - 1; i >= 0; i--) {
        const t = thieves[i];
        if (Math.hypot(p.x - t.x, p.y - t.y) < 76) {
          if (t.stolen) {
            const em = mySlots.find(s => !s.item);
            if (em) em.item = t.stolen;
          }
          cash += 40; totalCash += 40;
          say('SLAPPED THIEF! +$40 & Saved your Brainrot!');
          thieves.splice(i, 1); A.sfx.win(); syncHud();
        }
      }
    }

    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'KeyE') interact();
      if (e.code === 'Space') { e.preventDefault(); slap(); }
      if (e.code === 'KeyL' && lockT <= 0) { lockT = 22; say('BASE LOCKED FOR 22s!'); A.sfx.coin(); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      if (mx < 190 && my > h - 65 && lockT <= 0) { lockT = 22; say('BASE LOCKED FOR 22s!'); A.sfx.coin(); }
      else if (thieves.some(t => Math.hypot(p.x - t.x, p.y - t.y) < 78)) slap();
      else interact();
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (msgT > 0) msgT -= dt;
      if (slapT > 0) slapT -= dt;
      if (lockT > 0) lockT = Math.max(0, lockT - dt);

      const inc = incomePerSec();
      if (inc > 0) { cash += inc * dt; totalCash += inc * dt; syncHud(); }

      const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
      const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
      const spd = p.carry ? 185 : 265;
      const len = Math.hypot(mx, my) || 1;
      p.x = A.clamp(p.x + (mx / len) * spd * dt, 24, w - 24);
      p.y = A.clamp(p.y + (my / len) * spd * dt, 24, h - 24);

      // Auto-deposit if carrying back to base
      if (p.carry && p.x < 195) interact();

      // Conveyor spawns
      spT -= dt;
      if (spT <= 0) {
        const roll = Math.random();
        const pick = roll < 0.04 ? ROSTER[6] : roll < 0.12 ? ROSTER[5] : roll < 0.25 ? ROSTER[4] : roll < 0.45 ? ROSTER[3] : A.pick(ROSTER.slice(0, 3));
        belt.push({ x: w / 2, y: -30, data: pick });
        spT = 2.6;
      }
      for (let i = belt.length - 1; i >= 0; i--) {
        belt[i].y += 72 * dt;
        if (belt[i].y > h + 40) belt.splice(i, 1);
      }

      // Rival thieves trying to steal from your base when unlocked
      thT -= dt;
      if (thT <= 0 && mySlots.some(s => s.item)) {
        thieves.push({ x: w - 210, y: A.rand(80, h - 80), stolen: null, state: 'in' });
        thT = A.rand(8, 13);
      }
      for (let i = thieves.length - 1; i >= 0; i--) {
        const t = thieves[i];
        if (t.state === 'in') {
          if (lockT > 0 && t.x < 240) { t.x = 240; continue; }
          const tgt = mySlots.find(s => s.item);
          if (!tgt) { t.state = 'out'; continue; }
          const a = Math.atan2(tgt.y - t.y, tgt.x - t.x);
          t.x += Math.cos(a) * 115 * dt; t.y += Math.sin(a) * 115 * dt;
          if (Math.hypot(t.x - tgt.x, t.y - tgt.y) < 22) {
            t.stolen = tgt.item; tgt.item = null; t.state = 'out';
            say(`ALERT! Thief grabbed ${t.stolen.name}! Press SPACE to SLAP!`); A.sfx.lose(); syncHud();
          }
        } else {
          t.x += 125 * dt;
          if (t.x > w - 180) { thieves.splice(i, 1); }
        }
      }

      // Draw Arena
      ctx.fillStyle = '#0e1726'; ctx.fillRect(0, 0, w, h);
      // Red neon conveyor belt in middle
      ctx.fillStyle = '#1f1224'; ctx.fillRect(w / 2 - 58, 0, 116, h);
      ctx.strokeStyle = '#ff4d94'; ctx.lineWidth = 3; ctx.strokeRect(w / 2 - 58, 0, 116, h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('BRAINROT CONVEYOR', w / 2, 22);

      // Player Base (Left)
      ctx.fillStyle = 'rgba(0,224,138,0.1)'; ctx.fillRect(20, 60, 195, 410);
      ctx.strokeStyle = lockT > 0 ? '#38e8ff' : '#00e08a'; ctx.lineWidth = lockT > 0 ? 5 : 3; ctx.strokeRect(20, 60, 195, 410);
      ctx.fillStyle = '#00e08a'; ctx.font = '900 14px system-ui'; ctx.fillText(lockT > 0 ? `YOUR BASE (LOCKED ${Math.ceil(lockT)}s)` : 'YOUR BASE (UNLOCKED!)', 118, 84);

      // Lock button
      ctx.fillStyle = lockT > 0 ? '#334155' : '#38e8ff';
      ctx.beginPath(); ctx.roundRect(28, h - 58, 178, 38, 10); ctx.fill();
      ctx.fillStyle = lockT > 0 ? '#94a3b8' : '#061420'; ctx.font = '900 13px system-ui';
      ctx.fillText(lockT > 0 ? `SHIELD ACTIVE (${Math.ceil(lockT)}s)` : '🔒 LOCK BASE (L)', 117, h - 34);

      // Player pedestals
      mySlots.forEach(s => {
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(s.x - 32, s.y - 32, 64, 64, 12); ctx.fill();
        if (s.item) {
          ctx.strokeStyle = s.item.col; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '28px system-ui'; ctx.fillText(s.item.icon, s.x, s.y + 8);
          ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px system-ui'; ctx.fillText(`+$${s.item.inc}/s`, s.x, s.y + 26);
        }
      });

      // Rival Bases (Right)
      enemyBases.forEach(eb => {
        ctx.fillStyle = 'rgba(255,77,109,0.1)'; ctx.fillRect(eb.x, eb.y, eb.w, eb.h);
        ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 3; ctx.strokeRect(eb.x, eb.y, eb.w, eb.h);
        ctx.fillStyle = '#ff4d6d'; ctx.font = '900 13px system-ui'; ctx.fillText(eb.name.toUpperCase(), eb.x + eb.w / 2, eb.y + 20);
        eb.slots.forEach(s => {
          ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(s.x - 24, s.y - 24, 48, 48, 10); ctx.fill();
          if (s.item) {
            ctx.strokeStyle = s.item.col; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = '24px system-ui'; ctx.fillText(s.item.icon, s.x, s.y + 8);
          }
        });
      });

      // Conveyor items
      belt.forEach(b => {
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = b.data.col; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(b.x - 46, b.y - 28, 92, 56, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '24px system-ui'; ctx.fillText(b.data.icon, b.x, b.y + 2);
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px system-ui'; ctx.fillText(`$${b.data.cost}`, b.x, b.y + 20);
      });

      // Thieves
      thieves.forEach(t => {
        ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(t.x, t.y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.font = '18px system-ui'; ctx.fillText(t.stolen ? t.stolen.icon : '😈', t.x, t.y + 6);
      });

      // Player
      if (slapT > 0) {
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, 58, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#38e8ff'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.roundRect(p.x - 16, p.y - 16, 32, 32, 8); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#061420'; ctx.font = 'bold 14px system-ui'; ctx.fillText('YOU', p.x, p.y + 5);
      if (p.carry) {
        ctx.font = '26px system-ui'; ctx.fillText(p.carry.icon, p.x, p.y - 26);
      }

      if (msgT > 0) {
        ctx.fillStyle = 'rgba(7,12,24,0.86)'; ctx.beginPath(); ctx.roundRect(w / 2 - 260, h - 48, 520, 34, 10); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px system-ui'; ctx.fillText(msg, w / 2, h - 26);
      }
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 2. GROW A GARDEN (grow_a_garden)
  // =========================================================================
  A.register('grow_a_garden', () => {
    const sh = A.createShell({
      id: 'grow_a_garden', title: 'Grow a Garden', genre: 'ROBLOX GARDEN SIM',
      stat1Label: 'SHECKLES', stat2Label: 'BEST', stat3Label: 'WEATHER',
      hint: 'Buy Seeds • Plant in Soil • Weather Mutations (Rain 2x, Thunder 5x, Blood Moon 10x!) multiply harvest value!'
    });
    const root = sh.makeDomStage();
    const SEEDS = [
      { id: 'carrot', name: 'Carrot', icon: '🥕', cost: 10, sell: 24, time: 3 },
      { id: 'straw', name: 'Strawberry', icon: '🍓', cost: 45, sell: 115, time: 5.5 },
      { id: 'bamboo', name: 'Bamboo', icon: '🎍', cost: 150, sell: 420, time: 8 },
      { id: 'mango', name: 'Mango Tree', icon: '🥭', cost: 500, sell: 1550, time: 11 },
      { id: 'candy', name: 'Candy Blossom', icon: '🌸', cost: 2000, sell: 7200, time: 14 },
      { id: 'void', name: 'Moon Melon', icon: '🍈', cost: 7500, sell: 32000, time: 17 },
    ];
    const WEATHERS = [
      { name: 'Sunny ☀️', mut: '', mult: 1, col: '#ffd166' },
      { name: 'Rain 🌧️', mut: 'WET 2x', mult: 2, col: '#38bdf8' },
      { name: 'Thunder ⚡', mut: 'SHOCKED 5x', mult: 5, col: '#a855f7' },
      { name: 'Blood Moon 🩸', mut: 'CELESTIAL 10x', mult: 10, col: '#ff4d6d' },
    ];
    let plots, cash, seed, weather, wTimer, note;

    function reset() {
      plots = Array.from({ length: 12 }, () => ({ seed: null, prog: 0, mut: '', mult: 1 }));
      cash = 40; seed = 'carrot'; weather = WEATHERS[0]; wTimer = 12;
      note = 'Plant seeds & wait for rare Rain / Thunder / Blood Moon mutations!';
      render();
    }
    sh.onRestart = reset;

    function render() {
      sh.updateScore(Math.floor(cash)); sh.setStat1(`¢${Math.floor(cash).toLocaleString()}`); sh.setStat3(weather.name);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:680px;width:100%;text-align:center">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <span style="font-weight:900;color:${weather.col}">Weather: ${weather.name} ${weather.mut ? '(' + weather.mut + ')' : ''}</span>
            <span style="font-size:12px;color:#9eb3cc">${note}</span>
            <button id="harvestAll" class="dom-btn primary">✨ Harvest All Ripe</button>
          </div>
          <div id="ggSeeds" class="dom-row" style="justify-content:center;margin-bottom:12px"></div>
          <div id="ggGrid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px"></div>
        </div>
      `;
      root.querySelector('#harvestAll').onclick = () => {
        let sum = 0;
        plots.forEach(p => {
          if (p.seed && p.prog >= 1) {
            const sc = SEEDS.find(x => x.id === p.seed);
            sum += sc.sell * p.mult; p.seed = null; p.prog = 0; p.mut = ''; p.mult = 1;
          }
        });
        if (sum > 0) { cash += sum; note = `Sold harvest for ¢${sum.toLocaleString()}!`; A.sfx.win(); render(); }
      };
      const sb = root.querySelector('#ggSeeds');
      SEEDS.forEach(s => {
        const b = document.createElement('button');
        b.className = 'dom-btn' + (seed === s.id ? ' primary' : '');
        b.textContent = `${s.icon} ${s.name} ¢${s.cost}`;
        b.onclick = () => { seed = s.id; A.sfx.click(); render(); };
        sb.appendChild(b);
      });
      const gd = root.querySelector('#ggGrid');
      plots.forEach(p => {
        const sc = SEEDS.find(x => x.id === p.seed);
        const ripe = sc && p.prog >= 1;
        const b = document.createElement('button');
        b.style.cssText = `height:86px;border-radius:12px;border:2px solid ${p.mult > 1 ? '#ffd166' : ripe ? '#00e08a' : 'rgba(255,255,255,0.12)'};background:${ripe ? 'rgba(0,224,138,0.18)' : p.seed ? 'rgba(34,197,94,0.12)' : 'rgba(92,58,33,0.42)'};color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px`;
        if (!sc) b.innerHTML = `<span style="font-size:12px;opacity:.6">🌱 PLANT</span>`;
        else if (ripe) b.innerHTML = `<span style="font-size:28px">${sc.icon}</span><span style="font-size:11px;color:#ffd166;font-weight:900">${p.mut || 'RIPE!'} ¢${(sc.sell * p.mult).toLocaleString()}</span>`;
        else b.innerHTML = `<span style="font-size:20px">🌿</span><span style="font-size:11px">${Math.floor(p.prog * 100)}% ${p.mut}</span>`;
        b.onclick = () => {
          if (!p.seed) {
            const pick = SEEDS.find(x => x.id === seed);
            if (cash >= pick.cost) {
              cash -= pick.cost; p.seed = pick.id; p.prog = 0; p.mut = ''; p.mult = 1;
              if (Math.random() < 0.08) { p.mut = 'GOLD 20x'; p.mult = 20; note = '✨ GOLDEN SEED MUTATION (20x)!'; A.sfx.win(); }
              else A.sfx.click();
              render();
            }
          } else if (ripe) {
            const val = sc.sell * p.mult; cash += val;
            note = `Harvested ${p.mut} ${sc.name} for ¢${val.toLocaleString()}!`;
            p.seed = null; p.prog = 0; p.mut = ''; p.mult = 1; A.sfx.coin(); render();
          } else {
            p.prog = Math.min(1, p.prog + 0.22); A.sfx.pop(520); render();
          }
        };
        gd.appendChild(b);
      });
    }

    setInterval(() => {
      wTimer -= 0.3;
      if (wTimer <= 0) {
        const r = Math.random();
        weather = r < 0.14 ? WEATHERS[3] : r < 0.34 ? WEATHERS[2] : r < 0.62 ? WEATHERS[1] : WEATHERS[0];
        wTimer = 11;
        if (weather.mult > 1) { note = `🌩️ ${weather.name} event started! Crops can mutate!`; A.sfx.pop(660); }
      }
      let dirty = false;
      plots.forEach(p => {
        if (p.seed) {
          const sc = SEEDS.find(x => x.id === p.seed);
          if (p.prog < 1) { p.prog = Math.min(1, p.prog + 0.3 / sc.time); dirty = true; }
          if (weather.mult > p.mult && Math.random() < 0.05) { p.mut = weather.mut; p.mult = weather.mult; dirty = true; }
        }
      });
      if (dirty || wTimer > 10.6) render();
    }, 300);
    reset();
  });

  // =========================================================================
  // 3. RUNWAY TO IMPRESS (dress_to_impress)
  // =========================================================================
  A.register('dress_to_impress', () => {
    const sh = A.createShell({
      id: 'dress_to_impress', title: 'Runway To Impress', genre: 'ROBLOX FASHION',
      stat1Label: 'STARS', stat2Label: 'BEST', stat3Label: 'ROUND',
      hint: 'Match the Runway Theme with Hair, Outfit, Accessory & Aura — then Hit WALK RUNWAY for Judge Stars!'
    });
    const root = sh.makeDomStage();
    const THEMES = [
      { name: 'Cyber Neon Future', want: ['cyber','neon','glow'] },
      { name: 'Royal Palace Gala', want: ['royal','gold','crown'] },
      { name: 'Galactic Villain', want: ['dark','cosmic','wings'] },
      { name: 'Sunset Beach Party', want: ['summer','pastel','shades'] },
    ];
    const PARTS = {
      hair: [
        { label: 'Neon Bob', icon: '💇‍♀️', tag: 'cyber', col: '#38e8ff' },
        { label: 'Golden Tiara', icon: '👑', tag: 'royal', col: '#ffd166' },
        { label: 'Cosmic Horns', icon: '😈', tag: 'dark', col: '#a855f7' },
        { label: 'Sun Hat', icon: '👒', tag: 'summer', col: '#fb923c' },
      ],
      outfit: [
        { label: 'Holo Jacket', icon: '🧥', tag: 'neon', col: '#38e8ff' },
        { label: 'Gold Gown', icon: '👗', tag: 'gold', col: '#ffd166' },
        { label: 'Void Cape', icon: '🦹', tag: 'cosmic', col: '#c084fc' },
        { label: 'Pastel Fit', icon: '👚', tag: 'pastel', col: '#ff4d94' },
      ],
      acc: [
        { label: 'Laser Visor', icon: '🥽', tag: 'glow', col: '#00e08a' },
        { label: 'Royal Scepter', icon: '🪄', tag: 'crown', col: '#ffd166' },
        { label: 'Shadow Wings', icon: '🪽', tag: 'wings', col: '#a855f7' },
        { label: 'Cool Shades', icon: '🕶️', tag: 'shades', col: '#38bdf8' },
      ],
    };
    let round, totalStars, theme, sel, result;

    function nextRound() {
      theme = A.pick(THEMES); sel = { hair: 0, outfit: 0, acc: 0 }; result = null;
      sh.setStat3(round); render();
    }
    function reset() { round = 1; totalStars = 0; sh.setStat1(0); nextRound(); }
    sh.onRestart = reset;

    function render() {
      const h = PARTS.hair[sel.hair], o = PARTS.outfit[sel.outfit], a = PARTS.acc[sel.acc];
      root.innerHTML = `
        <div class="dom-panel" style="max-width:700px;width:100%;display:grid;grid-template-columns:240px 1fr;gap:18px;align-items:center">
          <div style="text-align:center;background:radial-gradient(circle at 50% 40%,${o.col}33,#070c1a);border:2px solid ${h.col};border-radius:16px;padding:18px">
            <div style="font-size:11px;letter-spacing:1.4px;color:#ffd166;font-weight:900">THEME</div>
            <div style="font-size:17px;font-weight:900;margin-bottom:14px">${theme.name}</div>
            <div style="font-size:44px;line-height:1">${h.icon}</div>
            <div style="font-size:28px;margin:-4px 0">😊 ${a.icon}</div>
            <div style="font-size:56px;line-height:1">${o.icon}</div>
            <div style="margin-top:12px;font-size:12px;color:#9eb3cc">${h.label} • ${o.label}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${['hair','outfit','acc'].map(k => `
              <div>
                <div style="font-size:11px;text-transform:uppercase;color:#9eb3cc;margin-bottom:6px;font-weight:800">${k}</div>
                <div class="dom-row">${PARTS[k].map((it, idx) => `<button data-k="${k}" data-i="${idx}" class="dom-btn ${sel[k]===idx?'primary':''}">${it.icon} ${it.label}</button>`).join('')}</div>
              </div>
            `).join('')}
            ${result ? `<div style="padding:10px;border-radius:10px;background:rgba(255,209,102,0.16);color:#ffd166;font-weight:800">${result}</div>` : ''}
            <button id="dtiWalk" class="dom-btn primary" style="padding:12px;font-size:15px">${result ? '▶ Next Theme' : '✨ Walk the Runway!'}</button>
          </div>
        </div>
      `;
      root.querySelectorAll('[data-k]').forEach(btn => {
        btn.onclick = () => { sel[btn.dataset.k] = Number(btn.dataset.i); A.sfx.click(); render(); };
      });
      root.querySelector('#dtiWalk').onclick = () => {
        if (result) { round++; nextRound(); return; }
        const tags = [PARTS.hair[sel.hair].tag, PARTS.outfit[sel.outfit].tag, PARTS.acc[sel.acc].tag];
        const hits = tags.filter(t => theme.want.includes(t)).length;
        const stars = Math.min(5, 1 + hits + (hits === 3 ? 1 : 0));
        totalStars += stars; sh.updateScore(totalStars); sh.setStat1(totalStars);
        A.sfx[stars >= 4 ? 'win' : 'coin']();
        result = `${'⭐'.repeat(stars)} (${stars}/5 Stars!) — ${stars === 5 ? '1ST PLACE ON PODIUM!' : stars >= 3 ? 'Great Style Match!' : 'Try matching the theme closer!'}`;
        render();
      };
    }
    reset();
  });

  // =========================================================================
  // 4. DOORS: HOTEL 100 (doors_hotel)
  // =========================================================================
  A.register('doors_hotel', () => {
    const sh = A.createShell({
      id: 'doors_hotel', title: 'DOORS: Hotel 100', genre: 'ROBLOX HORROR',
      stat1Label: 'DOOR', stat2Label: 'BEST', stat3Label: 'GOLD',
      hint: 'Click NEXT DOOR (or W) to Advance • Flickering Lights? Press E/Click CLOSET to HIDE from RUSH • Click SCREECH fast!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 500);
    let door, gold, hiding, flicker, rushT, rushX, screech, msg, over, t = 0;

    function reset() {
      door = 1; gold = 0; hiding = false; flicker = 0; rushT = 0; rushX = -200; screech = null;
      msg = 'Open Door 001... Watch for flickering lights!'; over = false;
      sh.setStat1('001'); sh.setStat3('0');
    }
    sh.onRestart = reset;

    function openDoor() {
      if (over || hiding || rushT > 0) return;
      door++; gold += A.randInt(5, 20);
      sh.updateScore(door); sh.setStat1(String(door).padStart(3, '0')); sh.setStat3(gold); A.sfx.click();
      if (door >= 100) {
        over = true; A.sfx.win();
        sh.showOverlay('ESCAPED DOOR 100!', `You survived the Hotel with ${gold} Gold!`, '▶ Enter Again', reset, 'DOORS');
        return;
      }
      const r = Math.random();
      if (r < 0.24) {
        flicker = 2.4; rushT = 2.4; rushX = -120; msg = '⚠️ LIGHTS FLICKERING! PRESS E OR CLICK WARDROBE TO HIDE!'; A.sfx.lose();
      } else if (r < 0.42) {
        screech = { x: A.rand(180, w - 180), y: A.rand(120, 320), life: 2.0 };
        msg = '👁️ "PSST!" CLICK SCREECH BEFORE IT BITES!'; A.sfx.pop(300);
      } else {
        msg = `Entered Room ${String(door).padStart(3, '0')} — Found gold!`;
      }
    }

    function toggleHide() {
      if (over) return;
      hiding = !hiding; A.sfx.click();
      msg = hiding ? 'Hiding safely inside the Wardrobe...' : 'Stepped out of Wardrobe.';
    }

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') { e.preventDefault(); openDoor(); }
      if (e.code === 'KeyE') toggleHide();
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      if (screech && Math.hypot(mx - screech.x, my - screech.y) < 58) {
        screech = null; gold += 35; sh.setStat3(gold); msg = 'Scared Screech away! +35 Gold!'; A.sfx.coin(); return;
      }
      if (mx < 220 && my > 120) { toggleHide(); return; }
      if (mx > 300 && mx < 520 && my > 95 && my < 400) { openDoor(); }
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      t += dt;
      if (!over) {
        if (flicker > 0) flicker -= dt;
        if (rushT > 0) {
          rushT -= dt;
          if (rushT <= 0.6) rushX += 1550 * dt;
          if (rushT <= 0) {
            if (!hiding) {
              over = true; A.sfx.boom();
              sh.showOverlay('YOU DIED TO RUSH!', `Reached Door ${String(door).padStart(3, '0')} • Always hide when lights flicker!`, '▶ Try Again', reset, 'DOORS');
            } else {
              msg = 'PHEW! Rush passed by! Press E to exit Wardrobe.'; A.sfx.win();
            }
          }
        }
        if (screech) {
          screech.life -= dt;
          if (screech.life <= 0) {
            over = true; A.sfx.boom();
            sh.showOverlay('BITTEN BY SCREECH!', `Reached Door ${String(door).padStart(3, '0')} • Click Screech fast when you hear Psst!`, '▶ Try Again', reset, 'DOORS');
          }
        }
      }

      const dark = (flicker > 0 && Math.sin(t * 45) > 0) || hiding;
      ctx.fillStyle = dark ? '#05060a' : '#1c1512'; ctx.fillRect(0, 0, w, h);
      // Perspective hotel hallway
      ctx.strokeStyle = dark ? '#1f1a18' : '#573d2c'; ctx.lineWidth = 4;
      ctx.strokeRect(240, 75, 340, 340);

      // Wardrobe (left)
      ctx.fillStyle = hiding ? '#00e08a33' : '#3f2718'; ctx.strokeStyle = hiding ? '#00e08a' : '#8c5838'; ctx.lineWidth = 3;
      ctx.fillRect(42, 130, 155, 295); ctx.strokeRect(42, 130, 155, 295);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(hiding ? 'EXIT CLOSET (E)' : 'HIDE CLOSET (E)', 120, 285);

      // Numbered Hotel Door (center)
      ctx.fillStyle = '#4c2d1b'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4;
      ctx.fillRect(320, 115, 180, 280); ctx.strokeRect(320, 115, 180, 280);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(368, 155, 84, 34);
      ctx.fillStyle = '#1c1917'; ctx.font = '900 20px monospace'; ctx.fillText(String(door).padStart(3, '0'), 410, 179);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(476, 265, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.fillText('CLICK / W TO OPEN', 410, 375);

      // Rush monster flying through
      if (rushT > 0 && rushT <= 0.6) {
        ctx.fillStyle = '#09090b'; ctx.shadowColor = '#ff4d6d'; ctx.shadowBlur = 32;
        ctx.beginPath(); ctx.arc(rushX, 250, 74, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui'; ctx.fillText('😱', rushX, 266);
      }
      if (screech) {
        ctx.fillStyle = '#000'; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.arc(screech.x, screech.y, 40, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; ctx.font = '900 32px system-ui'; ctx.fillText('👀', screech.x, screech.y + 12);
      }

      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, h - 42, w, 42);
      ctx.fillStyle = flicker > 0 || screech ? '#ff4d6d' : '#fde68a'; ctx.font = 'bold 14px system-ui';
      ctx.fillText(msg, w / 2, h - 16);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. MURDER MYSTERY X (murder_mystery_x)
  // =========================================================================
  A.register('murder_mystery_x', () => {
    const sh = A.createShell({
      id: 'murder_mystery_x', title: 'Murder Mystery X', genre: 'ROBLOX MM2',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'ROLE',
      hint: 'WASD Move around the Mansion • You are SHERIFF: Watch who flashes the Knife & Click to Snipe the Murderer!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    let keys = {}, p, npcs, bullets, coins, score, round, over;

    function startRound() {
      p = { x: 110, y: h / 2 }; bullets = [];
      const cols = ['#38bdf8','#a855f7','#fb923c','#22c55e','#f472b6','#facc15','#e2e8f0'];
      const murdIdx = A.randInt(0, 6);
      npcs = cols.map((c, i) => ({
        x: A.rand(240, w - 70), y: A.rand(70, h - 70),
        vx: A.rand(-80, 80), vy: A.rand(-80, 80),
        col: c, murd: i === murdIdx, alive: true, knifeT: 0, cd: A.rand(2.2, 4.5)
      }));
      coins = Array.from({ length: 6 }, () => ({ x: A.rand(90, w - 90), y: A.rand(70, h - 70) }));
      over = false; sh.setStat3(`SHERIFF R${round}`);
    }
    function reset() { score = 0; round = 1; sh.setStat1(0); startRound(); }
    sh.onRestart = reset;

    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      const a = Math.atan2(my - p.y, mx - p.x);
      bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680 });
      A.sfx.laser();
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 220 * dt, 24, w - 24); p.y = A.clamp(p.y + my * 220 * dt, 24, h - 24);

        for (let i = coins.length - 1; i >= 0; i--) {
          if (Math.hypot(p.x - coins[i].x, p.y - coins[i].y) < 26) {
            score += 40; sh.updateScore(score); A.sfx.coin(); coins.splice(i, 1);
          }
        }

        npcs.forEach(n => {
          if (!n.alive) return;
          if (n.knifeT > 0) n.knifeT -= dt;
          if (n.murd) {
            n.cd -= dt;
            if (n.cd <= 0) {
              n.knifeT = 1.1; n.cd = A.rand(2.2, 3.8);
              const victim = npcs.find(o => o.alive && !o.murd && Math.hypot(o.x - n.x, o.y - n.y) < 88);
              if (victim) { victim.alive = false; A.sfx.lose(); }
            }
            if (Math.hypot(p.x - n.x, p.y - n.y) < 26 && n.knifeT > 0) {
              over = true; A.sfx.boom();
              sh.showOverlay('ELIMINATED!', `The Murderer got you! Score: ${score}`, '▶ New Round', reset, 'MURDER MYSTERY X');
            }
          }
          n.x += n.vx * dt; n.y += n.vy * dt;
          if (n.x < 30 || n.x > w - 30) n.vx *= -1;
          if (n.y < 30 || n.y > h - 30) n.vy *= -1;
        });

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt;
          let hit = false;
          for (const n of npcs) {
            if (n.alive && Math.hypot(b.x - n.x, b.y - n.y) < 20) {
              hit = true;
              if (n.murd) {
                score += 300 + round * 100; round++; sh.updateScore(score); A.sfx.win();
                over = true;
                sh.showOverlay('MURDERER CAUGHT! 🤠', `Sheriff Victory! Score: ${score}`, '▶ Next Mansion', startRound, 'VICTORY');
              } else {
                over = true; A.sfx.lose();
                sh.showOverlay('WRONG TARGET!', `You shot an Innocent! Wait to see who flashes the 🔪!`, '▶ Retry', reset, 'MURDER MYSTERY X');
              }
              break;
            }
          }
          if (hit || b.x < 0 || b.x > w || b.y < 0 || b.y > h) bullets.splice(i, 1);
        }
      }

      ctx.fillStyle = '#181326'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      for (let x = 0; x < w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      coins.forEach(c => { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill(); });
      npcs.forEach(n => {
        if (!n.alive) { ctx.fillStyle = 'rgba(255,77,109,0.45)'; ctx.font = '18px system-ui'; ctx.fillText('💀', n.x - 9, n.y + 6); return; }
        ctx.fillStyle = n.col; ctx.beginPath(); ctx.arc(n.x, n.y, 16, 0, Math.PI * 2); ctx.fill();
        if (n.knifeT > 0) { ctx.font = '22px system-ui'; ctx.fillText('🔪', n.x + 8, n.y - 8); }
      });
      bullets.forEach(b => { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill(); });

      ctx.fillStyle = '#38e8ff'; ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#061420'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('⭐', p.x, p.y + 4);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. BLADE BALL NEON (blade_ball_neon)
  // =========================================================================
  A.register('blade_ball_neon', () => {
    const sh = A.createShell({
      id: 'blade_ball_neon', title: 'Blade Ball Neon', genre: 'ROBLOX PARRY ARENA',
      stat1Label: 'PARRIES', stat2Label: 'BEST', stat3Label: 'BALL SPD',
      hint: 'WASD Move • When the Ball turns RED (Locked on YOU), Click or Press F / Space right before impact to PARRY!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 520);
    let keys = {}, players, ball, parries, slashT, cd, over;

    function reset() {
      players = [
        { x: w / 2, y: h - 100, col: '#38e8ff', alive: true, you: true },
        { x: 170, y: 120, col: '#ff4d94', alive: true, you: false, skill: 0.82 },
        { x: w - 170, y: 120, col: '#ffd166', alive: true, you: false, skill: 0.86 },
        { x: w / 2, y: 85, col: '#a855f7', alive: true, you: false, skill: 0.9 },
      ];
      ball = { x: w / 2, y: h / 2, spd: 260, tgt: 0 };
      parries = 0; slashT = 0; cd = 0; over = false;
      sh.setStat1(0); sh.setStat3('260');
    }
    sh.onRestart = reset;

    function parry() {
      if (over || cd > 0) return;
      slashT = 0.22; cd = 0.36;
      const p = players[0];
      if (ball.tgt === 0 && Math.hypot(ball.x - p.x, ball.y - p.y) < 115) {
        parries++; ball.spd = Math.min(820, ball.spd + 38);
        const others = players.map((pl, idx) => idx).filter(idx => idx > 0 && players[idx].alive);
        ball.tgt = others.length ? A.pick(others) : 0;
        cd = 0.08; sh.updateScore(parries); sh.setStat3(Math.round(ball.spd)); A.sfx.coin();
      } else { A.sfx.click(); }
    }
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'KeyF' || e.code === 'Space') { e.preventDefault(); parry(); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', parry);

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        if (slashT > 0) slashT -= dt;
        if (cd > 0) cd -= dt;
        const p = players[0];
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 240 * dt, 40, w - 40); p.y = A.clamp(p.y + my * 240 * dt, 40, h - 40);

        // Bots orbit arena
        players.slice(1).forEach((b, i) => {
          if (!b.alive) return;
          const a = now * 0.0008 + i * 2.1;
          b.x = A.clamp(b.x + Math.cos(a) * 90 * dt, 60, w - 60);
          b.y = A.clamp(b.y + Math.sin(a * 1.3) * 70 * dt, 60, h - 60);
        });

        const tgt = players[ball.tgt];
        if (tgt && tgt.alive) {
          const a = Math.atan2(tgt.y - ball.y, tgt.x - ball.x);
          ball.x += Math.cos(a) * ball.spd * dt; ball.y += Math.sin(a) * ball.spd * dt;
          const dist = Math.hypot(ball.x - tgt.x, ball.y - tgt.y);
          if (!tgt.you && dist < 44) {
            if (Math.random() < tgt.skill - (ball.spd - 260) * 0.00055) {
              ball.spd = Math.min(820, ball.spd + 28); sh.setStat3(Math.round(ball.spd)); A.sfx.bounce(520);
              const alive = players.map((_, i) => i).filter(i => i !== ball.tgt && players[i].alive);
              ball.tgt = alive.length ? A.pick(alive) : 0;
            } else {
              tgt.alive = false; A.sfx.boom();
              const alive = players.map((_, i) => i).filter(i => players[i].alive);
              if (alive.length === 1 && alive[0] === 0) {
                over = true; parries += 10; sh.updateScore(parries); A.sfx.win();
                sh.showOverlay('ARENA CHAMPION! ⚔️', `All rivals eliminated! Score: ${parries}`, '▶ Rematch', reset, 'BLADE BALL');
              } else { ball.tgt = 0; ball.spd = 290; }
            }
          } else if (tgt.you && dist < 24) {
            over = true; A.sfx.boom(); sh.updateScore(parries);
            sh.showOverlay('ELIMINATED!', `Parries: ${parries} • Press F / Click right as the Red Ball nears!`, '▶ Fight Again', reset, 'BLADE BALL');
          }
        }
      }

      ctx.fillStyle = '#090b1a'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,232,255,0.16)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 220, 0, Math.PI * 2); ctx.stroke();

      players.forEach((pl, idx) => {
        if (!pl.alive) return;
        ctx.fillStyle = pl.col; ctx.shadowColor = pl.col; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        if (pl.you && slashT > 0) {
          ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(pl.x, pl.y, 88, 0, Math.PI * 2); ctx.stroke();
        }
        if (ball.tgt === idx) {
          ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(pl.x, pl.y, 32, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
      });

      const red = ball.tgt === 0;
      ctx.fillStyle = red ? '#ff3b5c' : '#ffffff'; ctx.shadowColor = red ? '#ff3b5c' : '#38e8ff'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 7. BLOX FRUITS ARENA (blox_fruits_sea)
  // =========================================================================
  A.register('blox_fruits_sea', () => {
    const sh = A.createShell({
      id: 'blox_fruits_sea', title: 'Blox Fruits Arena', genre: 'ROBLOX FRUIT RPG',
      stat1Label: 'BOUNTY', stat2Label: 'BEST', stat3Label: 'FRUIT',
      hint: 'WASD Move • Click / Z Fruit Blast • X Ultimate AoE • G Roll Fruit Gacha ($200) for Mythical Dragon!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(840, 520);
    const FRUITS = [
      { name: 'Flame', col: '#f97316', dmg: 2, rad: 95 },
      { name: 'Ice', col: '#38bdf8', dmg: 2.5, rad: 110 },
      { name: 'Light', col: '#fde047', dmg: 3.5, rad: 115 },
      { name: 'Dough', col: '#f472b6', dmg: 5, rad: 130 },
      { name: 'Dragon', col: '#00e08a', dmg: 8, rad: 165 },
    ];
    let keys = {}, p, fruit, bounty, beli, shots, foes, aoe, spCd, xCd, over;

    function reset() {
      p = { x: w / 2, y: h / 2, hp: 100 }; fruit = FRUITS[0]; bounty = 0; beli = 150;
      shots = []; foes = []; aoe = null; spCd = 0.5; xCd = 0; over = false;
      sh.setStat1(0); sh.setStat3(fruit.name);
    }
    sh.onRestart = reset;

    function blast(tx, ty) {
      if (over) return;
      const a = Math.atan2(ty - p.y, tx - p.x);
      shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, dmg: fruit.dmg, col: fruit.col });
      A.sfx.laser();
    }
    function ult() {
      if (over || xCd > 0) return;
      xCd = 4.0; aoe = { x: p.x, y: p.y, r: 10, max: fruit.rad, col: fruit.col }; A.sfx.boom();
      foes.forEach(f => { if (Math.hypot(f.x - p.x, f.y - p.y) < fruit.rad) f.hp -= fruit.dmg * 2.4; });
    }
    function gacha() {
      if (beli < 200) return;
      beli -= 200;
      const r = Math.random();
      fruit = r < 0.12 ? FRUITS[4] : r < 0.3 ? FRUITS[3] : r < 0.55 ? FRUITS[2] : r < 0.8 ? FRUITS[1] : FRUITS[0];
      sh.setStat3(fruit.name); A.sfx.win();
    }

    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'KeyX') ult();
      if (e.code === 'KeyG') gacha();
      if (e.code === 'KeyZ') { const f = foes[0]; blast(f ? f.x : p.x + 100, f ? f.y : p.y); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      blast((e.clientX - r.left) * (w / r.width), (e.clientY - r.top) * (h / r.height));
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        if (xCd > 0) xCd = Math.max(0, xCd - dt);
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const my = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        p.x = A.clamp(p.x + mx * 240 * dt, 30, w - 30); p.y = A.clamp(p.y + my * 240 * dt, 30, h - 30);

        spCd -= dt;
        if (spCd <= 0) {
          const boss = Math.random() < 0.18;
          foes.push({ x: Math.random() < 0.5 ? 20 : w - 20, y: A.rand(40, h - 40), hp: boss ? 16 : 4, r: boss ? 24 : 15, spd: boss ? 62 : 95, boss });
          spCd = Math.max(0.55, 1.4 - bounty * 0.0001);
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt;
          let hit = false;
          for (const f of foes) {
            if (Math.hypot(s.x - f.x, s.y - f.y) < f.r + 8) { f.hp -= s.dmg; hit = true; break; }
          }
          if (hit || s.x < 0 || s.x > w || s.y < 0 || s.y > h) shots.splice(i, 1);
        }
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.hp <= 0) {
            bounty += f.boss ? 500 : 100; beli += f.boss ? 120 : 35;
            sh.updateScore(bounty); A.sfx.coin(); foes.splice(i, 1); continue;
          }
          const a = Math.atan2(p.y - f.y, p.x - f.x);
          f.x += Math.cos(a) * f.spd * dt; f.y += Math.sin(a) * f.spd * dt;
          if (Math.hypot(f.x - p.x, f.y - p.y) < f.r + 16) {
            p.hp -= 22 * dt;
            if (p.hp <= 0) { over = true; A.sfx.lose(); sh.showOverlay('DEFEATED AT SEA!', `Final Bounty: ${bounty.toLocaleString()}`, '▶ Respawn', reset, 'BLOX FRUITS'); }
          }
        }
        if (aoe) { aoe.r += 480 * dt; if (aoe.r > aoe.max) aoe = null; }
      }

      ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.roundRect(65, 55, w - 130, h - 110, 48); ctx.fill();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 10; ctx.stroke();

      if (aoe) { ctx.strokeStyle = aoe.col; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(aoe.x, aoe.y, aoe.r, 0, Math.PI * 2); ctx.stroke(); }
      shots.forEach(s => { ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, Math.PI * 2); ctx.fill(); });
      foes.forEach(f => { ctx.fillStyle = f.boss ? '#ef4444' : '#f97316'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); });

      ctx.fillStyle = fruit.col; ctx.shadowColor = fruit.col; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(16, 16, 360, 32);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui';
      ctx.fillText(`HP ${Math.ceil(p.hp)} | Beli $${beli} | [G] Roll Fruit ($200) | [X] Ult ${xCd > 0 ? xCd.toFixed(1) + 's' : 'READY'}`, 24, 37);
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 8. BROOKHAVEN CITY LIFE (brookhaven_rp)
  // =========================================================================
  A.register('brookhaven_rp', () => {
    const sh = A.createShell({
      id: 'brookhaven_rp', title: 'Brookhaven City Life', genre: 'ROBLOX ROLEPLAY',
      stat1Label: 'RP STARS', stat2Label: 'BEST', stat3Label: 'JOB',
      hint: 'WASD Drive Supercar around Brookhaven Town • Visit glowing Buildings to Complete RP Missions & Switch Jobs (1–4)!'
    });
    const { ctx, w, h } = sh.makeCanvas(840, 520);
    const JOBS = ['🚗 Citizen', '👮 Police', '🍕 Pizza Chef', '⭐ Pop Star'];
    const SPOTS = [
      { name: 'DREAM MANSION', x: 140, y: 110, col: '#38bdf8' },
      { name: 'CITY BANK', x: 700, y: 110, col: '#ffd166' },
      { name: 'PIZZA PLACE', x: 140, y: 410, col: '#f97316' },
      { name: 'HOSPITAL', x: 700, y: 410, col: '#ff4d6d' },
      { name: 'TOWN FOUNTAIN', x: 420, y: 260, col: '#00e08a' },
    ];
    let keys = {}, car, job, stars, targetIdx, msg;

    function reset() {
      car = { x: 420, y: 360, ang: -Math.PI / 2, spd: 0, col: '#38e8ff' };
      job = 0; stars = 0; targetIdx = 0;
      msg = 'Drive to DREAM MANSION to start your Brookhaven RP!';
      sh.setStat1(0); sh.setStat3(JOBS[0]);
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (['Digit1','Digit2','Digit3','Digit4'].includes(e.code)) {
        job = Number(e.code.slice(-1)) - 1;
        car.col = ['#38e8ff','#3b82f6','#f97316','#f472b6'][job];
        sh.setStat3(JOBS[job]); A.sfx.click();
      }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const gas = ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0) - ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0);
      const steer = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
      car.spd = A.clamp(car.spd + gas * 420 * dt, -140, 290);
      if (!gas) car.spd *= Math.pow(0.08, dt);
      if (Math.abs(car.spd) > 5) car.ang += steer * 3.1 * dt * (car.spd > 0 ? 1 : -1);
      car.x = A.clamp(car.x + Math.cos(car.ang) * car.spd * dt, 26, w - 26);
      car.y = A.clamp(car.y + Math.sin(car.ang) * car.spd * dt, 26, h - 26);

      const tg = SPOTS[targetIdx];
      if (Math.hypot(car.x - tg.x, car.y - tg.y) < 58) {
        stars += 50; sh.updateScore(stars); A.sfx.win();
        targetIdx = (targetIdx + A.randInt(1, SPOTS.length - 1)) % SPOTS.length;
        msg = `RP Event Complete! Next stop: ${SPOTS[targetIdx].name}!`;
      }

      ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, h);
      // Roads
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 228, w, 64); ctx.fillRect(388, 0, 64, h);
      ctx.strokeStyle = '#ffd166'; ctx.setLineDash([14, 14]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 260); ctx.lineTo(w, 260); ctx.moveTo(420, 0); ctx.lineTo(420, h); ctx.stroke(); ctx.setLineDash([]);

      SPOTS.forEach((s, i) => {
        const active = i === targetIdx;
        ctx.fillStyle = s.col + (active ? '55' : '22'); ctx.strokeStyle = s.col; ctx.lineWidth = active ? 4 : 2;
        ctx.beginPath(); ctx.roundRect(s.x - 75, s.y - 42, 150, 84, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(s.name, s.x, s.y + 4);
        if (active) { ctx.fillStyle = '#ffd166'; ctx.fillText('★ MISSION HERE', s.x, s.y - 16); }
      });

      ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.ang);
      ctx.fillStyle = car.col; ctx.shadowColor = car.col; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(-22, -12, 44, 24, 7); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-5, -8, 16, 16);
      ctx.restore();

      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, h - 38, w, 38);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(msg, w / 2, h - 14);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });
})();
