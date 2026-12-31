(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. COSMIC COOKIE CO. (cookie_bakery)
  // =========================================================================
  A.register('cookie_bakery', () => {
    const sh = A.createShell({
      id: 'cookie_bakery', title: 'Cosmic Cookie Co.', genre: 'IDLE CLICKER',
      stat1Label: 'COOKIES', stat2Label: 'BEST', stat3Label: 'PER SEC',
      hint: 'Click the Giant Star-Cookie • Catch Golden Comets • Buy auto-bakers (progress auto-saves!)'
    });
    const root = sh.makeDomStage();
    const ITEMS = [
      { id: 'whisk', name: 'Auto-Whisk', base: 15, cps: 1, icon: '🥄' },
      { id: 'bot', name: 'Baker Bot', base: 100, cps: 6, icon: '🤖' },
      { id: 'drone', name: 'Oven Drone', base: 650, cps: 28, icon: '🛸' },
      { id: 'factory', name: 'Star Factory', base: 3200, cps: 120, icon: '🏭' },
      { id: 'portal', name: 'Portal Kitchen', base: 18000, cps: 580, icon: '🌀' },
      { id: 'nebula', name: 'Nebula Bakery', base: 95000, cps: 2600, icon: '🌌' },
    ];
    let st = A.store.load('cookie_bakery', { cookies: 0, total: 0, clickPow: 1, owned: {} });
    function cps() { return ITEMS.reduce((s, it) => s + (st.owned[it.id] || 0) * it.cps, 0); }
    function cost(it) { return Math.floor(it.base * Math.pow(1.18, st.owned[it.id] || 0)); }

    root.innerHTML = `
      <div class="dom-panel" style="display:grid;grid-template-columns:1fr 1.15fr;gap:18px;max-width:780px;width:100%;align-items:center">
        <div style="text-align:center">
          <div id="ckCount" style="font-size:34px;font-weight:900;color:#ffd166">0</div>
          <div id="ckCps" style="font-size:13px;color:#9eb3cc;margin-bottom:14px">0 / sec</div>
          <button id="ckBig" style="width:190px;height:190px;border-radius:50%;border:4px solid #ffd166;background:radial-gradient(circle at 35% 35%,#f59e0b,#92400e);font-size:76px;cursor:pointer;box-shadow:0 0 36px rgba(255,209,102,0.45);transition:transform 0.06s">🍪</button>
          <div style="margin-top:14px">
            <button id="ckClickUp" class="dom-btn primary">Upgrade Click (+1) — 25 🍪</button>
          </div>
          <button id="ckComet" class="dom-btn" style="display:none;margin-top:10px;background:#ffd166;color:#08101c;font-weight:900">☄ GOLDEN COMET! CLICK!</button>
        </div>
        <div id="ckShop" style="display:flex;flex-direction:column;gap:8px;max-height:380px;overflow:auto"></div>
      </div>
    `;

    const ckBig = root.querySelector('#ckBig');
    const ckShop = root.querySelector('#ckShop');
    const ckClickUp = root.querySelector('#ckClickUp');
    const ckComet = root.querySelector('#ckComet');

    function clickUpCost() { return Math.floor(25 * Math.pow(1.9, st.clickPow - 1)); }
    function render() {
      const c = Math.floor(st.cookies), r = cps();
      root.querySelector('#ckCount').textContent = c.toLocaleString();
      root.querySelector('#ckCps').textContent = `${r.toLocaleString()} cookies / sec • +${st.clickPow} / click`;
      sh.updateScore(Math.floor(st.total));
      sh.setStat1(c.toLocaleString()); sh.setStat3(`${r}/s`);
      ckClickUp.textContent = `Upgrade Click (+1) — ${clickUpCost().toLocaleString()} 🍪`;
      ckClickUp.disabled = st.cookies < clickUpCost();
      ckShop.innerHTML = '';
      ITEMS.forEach(it => {
        const cnt = st.owned[it.id] || 0, pr = cost(it);
        const btn = document.createElement('button');
        btn.className = 'dom-btn';
        btn.style.cssText = 'display:flex;justify-content:space-between;align-items:center;text-align:left;padding:10px 12px';
        btn.disabled = st.cookies < pr;
        btn.innerHTML = `<span>${it.icon} <strong>${it.name}</strong> <small style="opacity:.7">(${cnt}) +${it.cps}/s</small></span><strong style="color:#ffd166">${pr.toLocaleString()}</strong>`;
        btn.onclick = () => {
          if (st.cookies < pr) return;
          st.cookies -= pr; st.owned[it.id] = cnt + 1; A.sfx.coin();
          A.store.save('cookie_bakery', st); render();
        };
        ckShop.appendChild(btn);
      });
    }

    ckBig.onclick = () => {
      st.cookies += st.clickPow; st.total += st.clickPow; A.sfx.pop(520 + Math.random() * 140);
      ckBig.style.transform = 'scale(0.93)'; setTimeout(() => ckBig.style.transform = '', 70);
      render();
    };
    ckClickUp.onclick = () => {
      const pr = clickUpCost(); if (st.cookies < pr) return;
      st.cookies -= pr; st.clickPow++; A.sfx.win(); A.store.save('cookie_bakery', st); render();
    };
    ckComet.onclick = () => {
      const bonus = Math.max(50, cps() * 12 + st.clickPow * 25);
      st.cookies += bonus; st.total += bonus; ckComet.style.display = 'none'; A.sfx.win(); render();
    };

    sh.onRestart = () => { st = { cookies: 0, total: 0, clickPow: 1, owned: {} }; A.store.save('cookie_bakery', st); render(); };
    setInterval(() => {
      const add = cps() * 0.2;
      if (add > 0) { st.cookies += add; st.total += add; A.store.save('cookie_bakery', st); render(); }
      if (Math.random() < 0.015 && ckComet.style.display === 'none') {
        ckComet.style.display = 'inline-block';
        setTimeout(() => { ckComet.style.display = 'none'; }, 5000);
      }
    }, 200);
    render();
  });

  // =========================================================================
  // 2. SUNNY LEMONADE TYCOON (lemonade_stand)
  // =========================================================================
  A.register('lemonade_stand', () => {
    const sh = A.createShell({
      id: 'lemonade_stand', title: 'Sunny Lemonade Tycoon', genre: 'BUSINESS SIM',
      stat1Label: 'CASH', stat2Label: 'BEST', stat3Label: 'DAY',
      hint: 'Check the weather, buy supplies & set your cup price across a 14-day summer run!'
    });
    const root = sh.makeDomStage();
    const WEATHERS = [
      { name: 'Scorching Sun ☀️', mult: 1.45, ideal: 2.5 },
      { name: 'Sunny Breeze 🌤️', mult: 1.15, ideal: 2.0 },
      { name: 'Partly Cloudy ⛅', mult: 0.85, ideal: 1.6 },
      { name: 'Rainy Afternoon 🌧️', mult: 0.5, ideal: 1.2 },
    ];
    let day, cash, cups, price, signs, weather, log;

    function reset() {
      day = 1; cash = 30; cups = 0; price = 2.0; signs = 0;
      weather = A.pick(WEATHERS); log = 'Welcome! Stock up on cups & set a smart price for the weather.';
      render();
    }
    sh.onRestart = reset;

    function render() {
      sh.setStat1(`$${cash.toFixed(0)}`); sh.setStat3(`${day} / 14`);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:620px;width:100%">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div><strong style="font-size:20px;color:#ffd166">🍋 Day ${day} of 14</strong><div style="color:#9eb3cc;font-size:13px">Forecast: ${weather.name}</div></div>
            <div style="text-align:right"><div style="font-size:24px;font-weight:900;color:#00e08a">$${cash.toFixed(2)}</div><div style="font-size:12px;color:#9eb3cc">Stock: ${cups} cups • Signs: ${signs}</div></div>
          </div>
          <div style="background:rgba(255,255,255,0.05);padding:12px;border-radius:10px;margin-bottom:12px;font-size:14px">${log}</div>
          <div class="dom-row" style="margin-bottom:10px">
            <button id="b10" class="dom-btn">Buy 10 Cups ($6)</button>
            <button id="b25" class="dom-btn">Buy 25 Cups ($13)</button>
            <button id="bSign" class="dom-btn">Buy Street Sign ($8)</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0">
            <span>Cup Price: <strong style="color:#38e8ff">$${price.toFixed(2)}</strong></span>
            <input id="prRange" type="range" min="0.75" max="4.00" step="0.25" value="${price}" style="flex:1" />
          </div>
          <button id="openDay" class="dom-btn primary" style="width:100%;padding:12px;font-size:16px">▶ Open Stand for Day ${day}</button>
        </div>
      `;
      root.querySelector('#b10').onclick = () => { if (cash >= 6) { cash -= 6; cups += 10; A.sfx.click(); render(); } };
      root.querySelector('#b25').onclick = () => { if (cash >= 13) { cash -= 13; cups += 25; A.sfx.click(); render(); } };
      root.querySelector('#bSign').onclick = () => { if (cash >= 8) { cash -= 8; signs++; A.sfx.click(); render(); } };
      root.querySelector('#prRange').oninput = (e) => { price = Number(e.target.value); render(); };
      root.querySelector('#openDay').onclick = () => {
        const demand = Math.max(0, Math.round((22 + signs * 7) * weather.mult * (weather.ideal / price) * A.rand(0.82, 1.18)));
        const sold = Math.min(cups, demand);
        const rev = sold * price;
        cash += rev; cups -= sold;
        log = `Day ${day}: Sold ${sold} of ${demand} thirsty customers for $${rev.toFixed(2)}!`;
        A.sfx.coin();
        if (day >= 14) {
          sh.updateScore(Math.round(cash)); A.sfx.win();
          sh.showOverlay('SUMMER COMPLETE!', `Final Cash: $${cash.toFixed(2)}!`, '▶ New Summer', reset, 'LEMONADE TYCOON');
        } else {
          day++; weather = A.pick(WEATHERS); render();
        }
      };
    }
    reset();
  });

  // =========================================================================
  // 3. ASTRO MINER IDLE (space_miner)
  // =========================================================================
  A.register('space_miner', () => {
    const sh = A.createShell({
      id: 'space_miner', title: 'Astro Miner Idle', genre: 'SPACE MINING IDLE',
      stat1Label: 'CREDITS', stat2Label: 'BEST', stat3Label: 'PLANET',
      hint: 'Click the Glowing Asteroid to Fire Mining Lasers • Buy Drones & Warp to Richer Worlds!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(820, 500);
    const PLANETS = [
      { name: 'Moon Rock', col: '#94a3b8', mult: 1, unlock: 0 },
      { name: 'Mars Iron', col: '#f97316', mult: 3, unlock: 400 },
      { name: 'Europa Ice', col: '#38e8ff', mult: 9, unlock: 2500 },
      { name: 'Nebula Core', col: '#c084fc', mult: 25, unlock: 14000 },
    ];
    let st = A.store.load('space_miner', { credits: 0, total: 0, drones: 0, laserLv: 1, planet: 0 });
    let beams = [], chips = [], rot = 0;

    function droneCost() { return Math.floor(30 * Math.pow(1.35, st.drones)); }
    function laserCost() { return Math.floor(50 * Math.pow(1.7, st.laserLv - 1)); }
    function syncHud() {
      sh.updateScore(Math.floor(st.total));
      sh.setStat1(Math.floor(st.credits).toLocaleString());
      sh.setStat3(PLANETS[st.planet].name);
    }

    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width), my = (e.clientY - r.top) * (h / r.height);
      // Shop buttons on right
      if (mx > 520) {
        if (my > 90 && my < 160 && st.credits >= droneCost()) {
          st.credits -= droneCost(); st.drones++; A.sfx.coin();
        } else if (my > 180 && my < 250 && st.credits >= laserCost()) {
          st.credits -= laserCost(); st.laserLv++; A.sfx.coin();
        } else if (my > 270 && my < 340 && st.planet < PLANETS.length - 1 && st.credits >= PLANETS[st.planet + 1].unlock) {
          st.credits -= PLANETS[st.planet + 1].unlock; st.planet++; A.sfx.win();
        }
        A.store.save('space_miner', st); syncHud(); return;
      }
      // Mine asteroid
      if (Math.hypot(mx - 260, my - 255) < 125) {
        const gain = st.laserLv * 4 * PLANETS[st.planet].mult;
        st.credits += gain; st.total += gain; A.sfx.laser();
        beams.push({ x1: 260, y1: h - 30, x2: mx, y2: my, life: 0.14 });
        for (let k = 0; k < 6; k++) chips.push({ x: mx, y: my, vx: A.rand(-120,120), vy: A.rand(-120,120), life: 0.45 });
        syncHud();
      }
    });

    sh.onRestart = () => { st = { credits: 0, total: 0, drones: 0, laserLv: 1, planet: 0 }; A.store.save('space_miner', st); syncHud(); };

    let saveT = 0, last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      rot += 0.45 * dt;
      const dps = st.drones * 3 * PLANETS[st.planet].mult;
      if (dps > 0) { st.credits += dps * dt; st.total += dps * dt; }
      saveT += dt; if (saveT > 2) { saveT = 0; A.store.save('space_miner', st); syncHud(); }
      else sh.setStat1(Math.floor(st.credits).toLocaleString());

      for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
      for (let i = chips.length - 1; i >= 0; i--) { chips[i].x += chips[i].vx * dt; chips[i].y += chips[i].vy * dt; chips[i].life -= dt; if (chips[i].life <= 0) chips.splice(i, 1); }

      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, w, h);
      const P = PLANETS[st.planet];
      // Asteroid
      ctx.save(); ctx.translate(260, 255); ctx.rotate(rot);
      ctx.fillStyle = P.col; ctx.shadowColor = P.col; ctx.shadowBlur = 24;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, rad = 98 + (i % 2 ? 12 : -8);
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();

      // Orbiting drones
      for (let i = 0; i < Math.min(12, st.drones); i++) {
        const a = rot * 2.2 + (i / Math.min(12, st.drones)) * Math.PI * 2;
        const dx = 260 + Math.cos(a) * 150, dy = 255 + Math.sin(a) * 150;
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.fill();
      }
      beams.forEach(b => { ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); });
      chips.forEach(c => { ctx.fillStyle = '#ffd166'; ctx.fillRect(c.x - 3, c.y - 3, 6, 6); });

      // Right-hand upgrade cards
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(510, 24, 286, 452, 16); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 18px system-ui'; ctx.fillText('MINING RIG SHOP', 532, 62);
      function btn(y, title, sub, can) {
        ctx.fillStyle = can ? 'rgba(0,224,138,0.18)' : 'rgba(255,255,255,0.04)';
        ctx.strokeStyle = can ? '#00e08a' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(528, y, 250, 68, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui'; ctx.fillText(title, 542, y + 28);
        ctx.fillStyle = '#ffd166'; ctx.font = '13px system-ui'; ctx.fillText(sub, 542, y + 50);
      }
      btn(90, `Mining Drone (${st.drones})`, `Cost: ${droneCost().toLocaleString()} • +${3 * P.mult}/s`, st.credits >= droneCost());
      btn(180, `Plasma Laser Lv.${st.laserLv}`, `Cost: ${laserCost().toLocaleString()} • +${4 * P.mult}/click`, st.credits >= laserCost());
      if (st.planet < PLANETS.length - 1) {
        const nxt = PLANETS[st.planet + 1];
        btn(270, `Warp: ${nxt.name} (${nxt.mult}x)`, `Unlock: ${nxt.unlock.toLocaleString()}`, st.credits >= nxt.unlock);
      } else {
        btn(270, 'MAX PLANET REACHED!', 'Nebula Core 25x Bonus Active', true);
      }
      ctx.fillStyle = '#9eb3cc'; ctx.font = '13px system-ui';
      ctx.fillText(`Auto Income: ${dps.toLocaleString()} cr/sec`, 532, 385);
      ctx.fillText(`Click Power: ${(st.laserLv * 4 * P.mult).toLocaleString()} cr`, 532, 410);
      requestAnimationFrame(loop);
    }
    syncHud(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 4. PULSE MARKET SIM (stock_trader)
  // =========================================================================
  A.register('stock_trader', () => {
    const sh = A.createShell({
      id: 'stock_trader', title: 'Pulse Market Sim', genre: 'STOCK TRADER',
      stat1Label: 'NET WORTH', stat2Label: 'BEST', stat3Label: 'CASH',
      hint: 'Watch live animated stock curves • Buy Low & Sell High across 4 tech tickers!'
    });
    const root = sh.makeDomStage();
    const STOCKS = [
      { sym: 'NYEZ', col: '#38e8ff', p: 42, hist: [], shares: 0, drift: 0 },
      { sym: 'AERO', col: '#00e08a', p: 78, hist: [], shares: 0, drift: 0 },
      { sym: 'VOLT', col: '#ffd166', p: 115, hist: [], shares: 0, drift: 0 },
      { sym: 'QBIT', col: '#c084fc', p: 64, hist: [], shares: 0, drift: 0 },
    ];
    let cash = 1000, sel = 0, news = 'Market Open! Pick a stock and ride the momentum.';

    function reset() {
      cash = 1000; sel = 0;
      STOCKS.forEach((s, i) => { s.p = [42, 78, 115, 64][i]; s.shares = 0; s.hist = Array(40).fill(s.p); s.drift = 0; });
      news = 'Fresh $1,000 trading account funded!'; renderUI();
    }
    sh.onRestart = reset;

    root.innerHTML = `
      <div class="dom-panel" style="max-width:780px;width:100%">
        <div id="mkNews" style="font-size:13px;color:#ffd166;margin-bottom:10px"></div>
        <canvas id="mkCanvas" width="730" height="220" style="width:100%;border-radius:10px;background:#070c18;display:block;margin-bottom:12px"></canvas>
        <div id="mkTabs" class="dom-row" style="margin-bottom:12px"></div>
        <div class="dom-row" style="justify-content:space-between;align-items:center">
          <div id="mkInfo" style="font-size:15px"></div>
          <div class="dom-row">
            <button id="buy1" class="dom-btn primary">Buy 1</button>
            <button id="buyMax" class="dom-btn primary">Buy Max</button>
            <button id="sell1" class="dom-btn">Sell 1</button>
            <button id="sellAll" class="dom-btn">Sell All</button>
          </div>
        </div>
      </div>
    `;
    const c = root.querySelector('#mkCanvas'), ctx = c.getContext('2d');

    function netWorth() { return cash + STOCKS.reduce((s, st) => s + st.shares * st.p, 0); }
    function drawChart() {
      ctx.fillStyle = '#070c18'; ctx.fillRect(0, 0, c.width, c.height);
      const st = STOCKS[sel];
      const mn = Math.min(...st.hist) * 0.92, mx = Math.max(...st.hist) * 1.08;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, i * 55); ctx.lineTo(c.width, i * 55); ctx.stroke(); }
      ctx.strokeStyle = st.col; ctx.lineWidth = 3; ctx.beginPath();
      st.hist.forEach((v, idx) => {
        const x = (idx / (st.hist.length - 1)) * (c.width - 20) + 10;
        const y = c.height - 16 - ((v - mn) / Math.max(1, mx - mn)) * (c.height - 32);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.fillStyle = st.col; ctx.font = 'bold 16px system-ui'; ctx.fillText(`${st.sym}  $${st.p.toFixed(2)}`, 16, 26);
    }

    function renderUI() {
      const nw = Math.round(netWorth());
      sh.updateScore(nw); sh.setStat1(`$${nw.toLocaleString()}`); sh.setStat3(`$${Math.round(cash).toLocaleString()}`);
      root.querySelector('#mkNews').textContent = `📰 ${news}`;
      const tabs = root.querySelector('#mkTabs'); tabs.innerHTML = '';
      STOCKS.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = 'dom-btn' + (i === sel ? ' primary' : '');
        b.textContent = `${s.sym} $${s.p.toFixed(1)} (${s.shares})`;
        b.onclick = () => { sel = i; A.sfx.click(); renderUI(); };
        tabs.appendChild(b);
      });
      const st = STOCKS[sel];
      root.querySelector('#mkInfo').innerHTML = `Owned <strong>${st.shares}</strong> ${st.sym} • Value: <strong>$${(st.shares * st.p).toFixed(0)}</strong>`;
      drawChart();
    }

    root.querySelector('#buy1').onclick = () => { const s = STOCKS[sel]; if (cash >= s.p) { cash -= s.p; s.shares++; A.sfx.click(); renderUI(); } };
    root.querySelector('#buyMax').onclick = () => { const s = STOCKS[sel]; const n = Math.floor(cash / s.p); if (n > 0) { cash -= n * s.p; s.shares += n; A.sfx.coin(); renderUI(); } };
    root.querySelector('#sell1').onclick = () => { const s = STOCKS[sel]; if (s.shares > 0) { cash += s.p; s.shares--; A.sfx.click(); renderUI(); } };
    root.querySelector('#sellAll').onclick = () => { const s = STOCKS[sel]; if (s.shares > 0) { cash += s.shares * s.p; s.shares = 0; A.sfx.coin(); renderUI(); } };

    setInterval(() => {
      if (Math.random() < 0.14) {
        const t = A.pick(STOCKS); const up = Math.random() < 0.55;
        t.drift = up ? 1.8 : -1.5;
        news = up ? `${t.sym} announces breakthrough AI chip! Demand surging!` : `${t.sym} reports supply hiccup — dip opportunity?`;
      }
      STOCKS.forEach(s => {
        s.p = A.clamp(s.p + A.rand(-3.8, 4.1) + s.drift, 8, 500);
        s.drift *= 0.82;
        s.hist.push(s.p); if (s.hist.length > 44) s.hist.shift();
      });
      renderUI();
    }, 650);
    reset();
  });

  // =========================================================================
  // 5. POCKET METRO (city_builder)
  // =========================================================================
  A.register('city_builder', () => {
    const sh = A.createShell({
      id: 'city_builder', title: 'Pocket Metro', genre: 'CITY BUILDER',
      stat1Label: 'POP', stat2Label: 'BEST', stat3Label: 'GOLD',
      hint: 'Pick a building & click grid tiles • Parks boost nearby Houses, Power Plants boost Shops!'
    });
    const root = sh.makeDomStage();
    const N = 7;
    const TOOLS = [
      { id: 'house', icon: '🏠', name: 'House', cost: 20, col: '#38bdf8' },
      { id: 'park', icon: '🌳', name: 'Park', cost: 15, col: '#22c55e' },
      { id: 'shop', icon: '🏬', name: 'Shop', cost: 35, col: '#f59e0b' },
      { id: 'power', icon: '⚡', name: 'Power', cost: 50, col: '#a855f7' },
      { id: 'clear', icon: '🧹', name: 'Clear', cost: 0, col: '#475569' },
    ];
    let grid, gold, pop, tool;

    function reset() {
      grid = Array(N * N).fill(''); gold = 140; pop = 0; tool = 'house';
      recalc(); render();
    }
    sh.onRestart = reset;

    function neighbors(idx) {
      const r = Math.floor(idx / N), c = idx % N, out = [];
      [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(grid[nr * N + nc]);
      });
      return out;
    }
    function recalc() {
      pop = 0;
      grid.forEach((v, i) => {
        const nb = neighbors(i);
        if (v === 'house') pop += 12 + nb.filter(x => x === 'park').length * 10 + nb.filter(x => x === 'shop').length * 6;
        if (v === 'shop') pop += 6 + nb.filter(x => x === 'power').length * 14;
      });
      sh.updateScore(pop); sh.setStat1(pop); sh.setStat3(`$${gold}`);
    }

    function render() {
      root.innerHTML = `
        <div class="dom-panel" style="max-width:560px;width:100%;text-align:center">
          <div id="ctTools" class="dom-row" style="justify-content:center;margin-bottom:12px"></div>
          <div id="ctGrid" style="display:grid;grid-template-columns:repeat(${N},54px);gap:6px;justify-content:center"></div>
        </div>
      `;
      const tb = root.querySelector('#ctTools');
      TOOLS.forEach(t => {
        const b = document.createElement('button');
        b.className = 'dom-btn' + (tool === t.id ? ' primary' : '');
        b.textContent = `${t.icon} ${t.name}${t.cost ? ` $${t.cost}` : ''}`;
        b.onclick = () => { tool = t.id; A.sfx.click(); render(); };
        tb.appendChild(b);
      });
      const gd = root.querySelector('#ctGrid');
      grid.forEach((v, i) => {
        const t = TOOLS.find(x => x.id === v);
        const cell = document.createElement('button');
        cell.style.cssText = `width:54px;height:54px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:${t ? t.col + '33' : 'rgba(255,255,255,0.05)'};font-size:26px;cursor:pointer`;
        cell.textContent = t ? t.icon : '';
        cell.onclick = () => {
          const cur = TOOLS.find(x => x.id === tool);
          if (tool === 'clear') { if (grid[i]) { grid[i] = ''; gold += 8; A.sfx.click(); } }
          else if (!grid[i] && gold >= cur.cost) { grid[i] = tool; gold -= cur.cost; A.sfx.pop(540); }
          recalc(); render();
        };
        gd.appendChild(cell);
      });
    }
    setInterval(() => {
      const tax = Math.floor(pop * 0.14) + grid.filter(x => x === 'shop').length * 3;
      if (tax > 0) { gold += tax; sh.setStat3(`$${gold}`); }
    }, 1500);
    reset();
  });

  // =========================================================================
  // 6. GOLDEN ACRE FARM (farm_harvest)
  // =========================================================================
  A.register('farm_harvest', () => {
    const sh = A.createShell({
      id: 'farm_harvest', title: 'Golden Acre Farm', genre: 'FARMING SIM',
      stat1Label: 'GOLD', stat2Label: 'BEST', stat3Label: 'HARVESTS',
      hint: 'Pick a Seed & Click Empty Soil to Plant • Click Ripe Glowing Crops to Harvest for Profit!'
    });
    const root = sh.makeDomStage();
    const CROPS = [
      { id: 'wheat', name: 'Wheat', icon: '🌾', cost: 5, sell: 14, time: 3.5 },
      { id: 'berry', name: 'Berries', icon: '🍓', cost: 16, sell: 42, time: 6.5 },
      { id: 'corn', name: 'Gold Corn', icon: '🌽', cost: 40, sell: 105, time: 10 },
      { id: 'pumpkin', name: 'Pumpkin', icon: '🎃', cost: 95, sell: 260, time: 15 },
    ];
    let plots, gold, harvests, seed;

    function reset() {
      plots = Array.from({ length: 16 }, () => ({ crop: null, prog: 0 }));
      gold = 30; harvests = 0; seed = 'wheat'; render();
    }
    sh.onRestart = reset;

    function render() {
      sh.updateScore(gold); sh.setStat1(`$${gold}`); sh.setStat3(harvests);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:560px;width:100%;text-align:center">
          <div id="fmSeeds" class="dom-row" style="justify-content:center;margin-bottom:12px"></div>
          <div id="fmGrid" style="display:grid;grid-template-columns:repeat(4,86px);gap:10px;justify-content:center"></div>
        </div>
      `;
      const sb = root.querySelector('#fmSeeds');
      CROPS.forEach(c => {
        const b = document.createElement('button');
        b.className = 'dom-btn' + (seed === c.id ? ' primary' : '');
        b.textContent = `${c.icon} ${c.name} ($${c.cost}→$${c.sell})`;
        b.onclick = () => { seed = c.id; A.sfx.click(); render(); };
        sb.appendChild(b);
      });
      const gd = root.querySelector('#fmGrid');
      plots.forEach((p) => {
        const c = CROPS.find(x => x.id === p.crop);
        const ripe = c && p.prog >= 1;
        const cell = document.createElement('button');
        cell.style.cssText = `height:78px;border-radius:12px;border:2px solid ${ripe ? '#ffd166' : 'rgba(255,255,255,0.12)'};background:${ripe ? 'rgba(255,209,102,0.22)' : p.crop ? 'rgba(34,197,94,0.18)' : 'rgba(120,72,38,0.38)'};cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff`;
        if (!c) cell.innerHTML = `<span style="opacity:.5;font-size:12px">PLANT</span>`;
        else if (ripe) cell.innerHTML = `<span style="font-size:30px">${c.icon}</span><span style="font-size:11px;color:#ffd166;font-weight:800">HARVEST!</span>`;
        else cell.innerHTML = `<span style="font-size:22px">🌱</span><span style="font-size:11px">${Math.floor(p.prog * 100)}%</span>`;
        cell.onclick = () => {
          if (!p.crop) {
            const sc = CROPS.find(x => x.id === seed);
            if (gold >= sc.cost) { gold -= sc.cost; p.crop = sc.id; p.prog = 0; A.sfx.click(); render(); }
          } else if (ripe) {
            gold += c.sell; harvests++; p.crop = null; p.prog = 0; A.sfx.coin(); render();
          } else {
            p.prog = Math.min(1, p.prog + 0.18); A.sfx.pop(480); render();
          }
        };
        gd.appendChild(cell);
      });
    }
    setInterval(() => {
      let changed = false;
      plots.forEach(p => {
        if (p.crop && p.prog < 1) {
          const c = CROPS.find(x => x.id === p.crop);
          p.prog = Math.min(1, p.prog + 0.25 / c.time);
          changed = true;
        }
      });
      if (changed) render();
    }, 250);
    reset();
  });

  // =========================================================================
  // 7. ELEMENT FORGE (alchemy_lab)
  // =========================================================================
  A.register('alchemy_lab', () => {
    const sh = A.createShell({
      id: 'alchemy_lab', title: 'Element Forge', genre: 'ALCHEMY PUZZLE',
      stat1Label: 'FOUND', stat2Label: 'BEST', stat3Label: 'TOTAL',
      hint: 'Click any TWO Elements to combine them and discover 30+ cosmic creations!'
    });
    const root = sh.makeDomStage();
    const ICONS = {
      Fire:'🔥', Water:'💧', Earth:'🪨', Air:'💨', Steam:'♨️', Lava:'🌋', Mud:'🟤', Dust:'🌫️',
      Cloud:'☁️', Rain:'🌧️', Stone:'🗿', Plant:'🌿', Metal:'⚙️', Glass:'🔮', Storm:'⛈️',
      Lightning:'⚡', Sand:'🏖️', Ocean:'🌊', Swamp:'🐊', Energy:'✨', Tree:'🌳', Wood:'🪵',
      Blade:'🗡️', Sun:'☀️', Star:'⭐', Crystal:'💎', Robot:'🤖', Dragon:'🐉', Forest:'🌲',
      Galaxy:'🌌', Life:'🧬', Phoenix:'🐦‍🔥',
    };
    const RECIPES = [
      ['Fire','Water','Steam'], ['Fire','Earth','Lava'], ['Water','Earth','Mud'], ['Earth','Air','Dust'],
      ['Air','Steam','Cloud'], ['Water','Cloud','Rain'], ['Water','Lava','Stone'], ['Earth','Rain','Plant'],
      ['Fire','Stone','Metal'], ['Fire','Sand','Glass'], ['Air','Cloud','Storm'], ['Fire','Storm','Lightning'],
      ['Air','Stone','Sand'], ['Water','Water','Ocean'], ['Mud','Plant','Swamp'], ['Fire','Lightning','Energy'],
      ['Plant','Plant','Tree'], ['Tree','Metal','Wood'], ['Metal','Fire','Blade'], ['Fire','Energy','Sun'],
      ['Sun','Energy','Star'], ['Glass','Energy','Crystal'], ['Metal','Lightning','Robot'], ['Fire','Swamp','Dragon'],
      ['Tree','Tree','Forest'], ['Star','Star','Galaxy'], ['Swamp','Energy','Life'], ['Fire','Life','Phoenix'],
    ];
    const TOTAL = Object.keys(ICONS).length;
    let found, first, msg;

    function reset() {
      found = ['Fire', 'Water', 'Earth', 'Air']; first = null;
      msg = 'Pick two elements to fuse them together!';
      sh.setStat3(TOTAL); render();
    }
    sh.onRestart = reset;

    function combine(a, b) {
      const r = RECIPES.find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a));
      if (!r) { msg = `No reaction between ${a} + ${b}. Try another pair!`; A.sfx.click(); return; }
      const out = r[2];
      if (!found.includes(out)) {
        found.push(out); msg = `✨ NEW DISCOVERY: ${ICONS[out]} ${out} (${a} + ${b})!`; A.sfx.win();
      } else {
        msg = `Already discovered ${ICONS[out]} ${out}!`; A.sfx.pop(560);
      }
      sh.updateScore(found.length);
    }

    function render() {
      sh.setStat1(found.length);
      root.innerHTML = `
        <div class="dom-panel" style="max-width:700px;width:100%">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <div style="font-size:15px;color:#ffd166;font-weight:700">${msg}</div>
            <button id="alHint" class="dom-btn">💡 Hint</button>
          </div>
          <div style="margin-bottom:12px;font-size:13px;color:#9eb3cc">Selected: <strong style="color:#38e8ff">${first ? ICONS[first] + ' ' + first : 'None'}</strong></div>
          <div id="alGrid" style="display:flex;flex-wrap:wrap;gap:8px;max-height:330px;overflow:auto"></div>
        </div>
      `;
      root.querySelector('#alHint').onclick = () => {
        const next = RECIPES.find(r => found.includes(r[0]) && found.includes(r[1]) && !found.includes(r[2]));
        msg = next ? `💡 Hint: Try combining ${ICONS[next[0]]} ${next[0]} + ${ICONS[next[1]]} ${next[1]}!` : '🎉 You discovered every single element!';
        A.sfx.click(); render();
      };
      const gd = root.querySelector('#alGrid');
      found.forEach(el => {
        const b = document.createElement('button');
        b.className = 'dom-btn' + (first === el ? ' primary' : '');
        b.textContent = `${ICONS[el]} ${el}`;
        b.onclick = () => {
          if (!first) { first = el; A.sfx.click(); }
          else { combine(first, el); first = null; }
          render();
        };
        gd.appendChild(b);
      });
    }
    reset();
  });
})();
