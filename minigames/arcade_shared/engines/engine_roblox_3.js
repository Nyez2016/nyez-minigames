(() => {
  'use strict';
  const A = window.NyezArcade;
  const R = window.Nyez3D;

  // =========================================================================
  // 1. AURA RNG ROLL 3D (sols_rng)
  // =========================================================================
  A.register('sols_rng', () => {
    const sh = A.createShell({
      id: 'sols_rng', title: 'Aura RNG Roll 3D', genre: '3D ROBLOX RNG',
      stat1Label: 'RAREST', stat2Label: 'BEST', stat3Label: 'ROLLS',
      hint: 'Click ROLL (or Auto-Roll!) to summon dazzling 3D Rotating Cosmic Auras around your 3D Avatar up to 1-in-1,000,000!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#060318', skyMid: '#180c42', skyBot: '#311159', nebula: 'rgba(192,132,252,0.38)', bg: 0x0b0624, fov: 44 });
    const { scene, camera } = ctx3;
    const shrine = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 7.2, 1.0, 32), new THREE.MeshStandardMaterial({ map: R.makeStudTex('#1e163d', '#312363', 6, 6), roughness: 0.25, metalness: 0.4 }));
    shrine.position.y = -0.5; shrine.receiveShadow = true; scene.add(shrine);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 5.2, 0.85), R.mat(0x281e52, 0.3, 0.4, 0x38e8ff, 0.2));
      pil.position.set(Math.cos(a) * 6.5, 2.2, Math.sin(a) * 6.5); scene.add(pil);
    }

    const avatar = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { glow: true, crown: true }); scene.add(avatar);
    const auraGrp = new THREE.Group(); scene.add(auraGrp);
    const auraLight = new THREE.PointLight(0xffd166, 3.8, 22); auraLight.position.set(0, 3, 0); scene.add(auraLight);
    const banner = ctx3.makeBanner('Common Spark — 1 in 2');
    const bar = ctx3.makeBottomBar();

    const AURAS = [
      { name: 'Common Spark', odds: 2, col: 0x94a3b8, rings: 1, shards: 4 },
      { name: 'Emerald Wind', odds: 8, col: 0x00e08a, rings: 1, shards: 6 },
      { name: 'Solar Flare', odds: 32, col: 0xfb923c, rings: 2, shards: 8 },
      { name: 'Lunar Eclipse', odds: 128, col: 0x38bdf8, rings: 2, shards: 10 },
      { name: 'Chromatic Pulse', odds: 512, col: 0xff4d94, rings: 3, shards: 12 },
      { name: 'Arcane Void', odds: 2500, col: 0xa855f7, rings: 3, shards: 16 },
      { name: 'STARSCOURGE', odds: 15000, col: 0xffd166, rings: 4, shards: 20 },
      { name: 'ARCHANGEL', odds: 100000, col: 0xfde047, rings: 4, shards: 24 },
      { name: 'GLITCHED SOVEREIGN', odds: 1000000, col: 0x38e8ff, rings: 5, shards: 30 },
    ];
    let st = A.store.load('sols_rng', { rolls: 0, luck: 1, rarest: 2, cur: 0, found: [0] });
    if (ctx3.IS_COVER) st.cur = 6; // Showcase STARSCOURGE golden cosmic aura on cover!
    let auto = false, autoInt = null, auraRings = [], auraShards = [];

    function buildAura3D() {
      ctx3.clearGroup(auraGrp); auraRings = []; auraShards = [];
      const a = AURAS[st.cur]; auraLight.color.setHex(a.col);
      avatar.userData.torso.material.color.setHex(a.col); avatar.userData.torso.material.emissive.setHex(a.col);
      for (let i = 0; i < a.rings; i++) {
        const rg = new THREE.Mesh(new THREE.TorusGeometry(2.0 + i * 0.72, 0.1 + i * 0.02, 12, 36), R.neonMat(a.col, 1.3));
        rg.position.y = 1.9; rg.rotation.set(0.6 * i, 0.9 * i, 0); auraGrp.add(rg); auraRings.push(rg);
      }
      for (let i = 0; i < a.shards; i++) {
        const shM = new THREE.Mesh(new THREE.OctahedronGeometry(0.32 + (st.cur >= 5 ? 0.14 : 0)), R.neonMat(a.col, 1.35));
        const ang = (i / a.shards) * Math.PI * 2, rad = 2.4 + (i % 3) * 0.95, y = 0.9 + (i % 4) * 0.85;
        shM.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
        auraGrp.add(shM); auraShards.push({ m: shM, ang, rad, y });
      }
      if (st.cur >= 4) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.5, 16, 20, 1, true), new THREE.MeshStandardMaterial({ color: a.col, emissive: a.col, emissiveIntensity: 0.95, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
        pillar.position.y = 7; auraGrp.add(pillar);
      }
    }
    function renderBar() {
      const a = AURAS[st.cur];
      sh.updateScore(st.rarest); sh.setStat1(`1/${st.rarest.toLocaleString()}`); sh.setStat3(st.rolls);
      banner.textContent = `✨ ${a.name.toUpperCase()} — 1 in ${a.odds.toLocaleString()} • Index ${st.found.length}/${AURAS.length}`;
      bar.innerHTML = `<button id="rRoll" class="dom-btn primary">🎲 ROLL 3D AURA</button><button id="rAuto" class="dom-btn ${auto ? 'primary' : ''}">⚡ Auto: ${auto ? 'ON' : 'OFF'}</button><button id="rLuck" class="dom-btn">🧪 Luck ${st.luck}x (${st.luck * 20} Rolls)</button>`;
      bar.querySelector('#rRoll').onclick = doRoll;
      bar.querySelector('#rAuto').onclick = () => { auto = !auto; clearInterval(autoInt); if (auto) autoInt = setInterval(doRoll, 340); renderBar(); };
      bar.querySelector('#rLuck').onclick = () => { if (st.rolls >= st.luck * 20) { st.luck = Math.min(25, st.luck + 2); A.sfx.win(); A.store.save('sols_rng', st); renderBar(); } };
    }
    function doRoll() {
      st.rolls++; const r = Math.random() / st.luck; let pick = 0;
      for (let i = AURAS.length - 1; i >= 0; i--) { if (r <= 1 / AURAS[i].odds) { pick = i; break; } }
      st.cur = pick; if (!st.found.includes(pick)) st.found.push(pick); if (AURAS[pick].odds > st.rarest) st.rarest = AURAS[pick].odds;
      ctx3.burst(0, 2.2, 0, AURAS[pick].col, pick >= 4 ? 26 : 10);
      if (pick >= 5) A.sfx.win(); else if (pick >= 3) A.sfx.coin(); else A.sfx.pop(420 + pick * 65);
      A.store.save('sols_rng', st); buildAura3D(); renderBar();
    }
    sh.onRestart = () => { clearInterval(autoInt); auto = false; st = { rolls: 0, luck: 1, rarest: 2, cur: 0, found: [0] }; A.store.save('sols_rng', st); buildAura3D(); renderBar(); };

    buildAura3D(); renderBar();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { avatar.position.y = 0.85; avatar.rotation.y = 0.4; camera.position.set(1.5, 4.4, 9.2); camera.lookAt(0, 2.2, 0); return; }
      avatar.position.y = 0.55 + Math.sin(t * 2.5) * 0.35; avatar.rotation.y = t * 0.6;
      auraRings.forEach((rg, i) => { rg.rotation.x = t * (0.9 + i * 0.35); rg.rotation.y = t * (0.7 - i * 0.25); });
      auraShards.forEach((s, i) => { const a = s.ang + t * (1.2 + (i % 2) * 0.6); s.m.position.set(Math.cos(a) * s.rad, s.y + Math.sin(t * 3 + i) * 0.4, Math.sin(a) * s.rad); s.m.rotation.y = t * 3; });
      camera.position.set(Math.sin(t * 0.25) * 2.5, 5.2, 10.5); camera.lookAt(0, 2.2, 0);
    });
  });

  // =========================================================================
  // 2. TOON FLOOR ESCAPE 3D (dandys_world)
  // =========================================================================
  A.register('dandys_world', () => {
    const sh = A.createShell({
      id: 'dandys_world', title: 'Toon Floor Escape 3D', genre: '3D ROBLOX HORROR',
      stat1Label: 'FLOOR', stat2Label: 'BEST', stat3Label: 'ICHOR',
      hint: 'WASD Move 3D Toon • Hold E next to Pink 3D Ichor Machines • Evade Twisted Toons & enter the Glowing Elevator!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#0d071c', skyMid: '#24103b', skyBot: '#3b1547', nebula: 'rgba(244,114,182,0.3)', bg: 0x160c29, fov: 48 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(34, 24, '#1b142e', '#281d42');
    const elev = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.6, 4.8), R.neonMat(0x00e08a, 0.85)); elev.position.set(-16, 2.3, 0); scene.add(elev);
    const player = R.makeAvatar(0xffd166, 0x3b82f6, 0xffe0bd, { glow: true }); scene.add(player);
    const dyn = new THREE.Group(); scene.add(dyn);
    const banner = ctx3.makeBanner('Hold E at all 3 Pink 3D Ichor Machines, then escape via Left Elevator!');
    let keys = {}, machines = [], twisteds = [], floor = 1, ichor = 0, hp = 3, inv = 0, over = false;

    function startFloor() {
      ctx3.clearGroup(dyn); player.position.set(ctx3.IS_COVER ? -4.5 : -12, 0, ctx3.IS_COVER ? 2.5 : 0); player.rotation.y = 0.7; hp = 3; over = false;
      if (!ctx3.IS_COVER) { elev.material.color.setHex(0x475569); elev.material.emissive.setHex(0x475569); }
      machines = [[-3,-5],[6,-5],[2,5]].map(([x,z]) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 2.7, 16), R.neonMat(0xf472b6, 0.9)); m.position.set(x, 1.35, z); dyn.add(m);
        return { x, z, p: 0, mesh: m };
      });
      twisteds = Array.from({ length: ctx3.IS_COVER ? 2 : Math.min(4, 1 + Math.floor(floor / 2)) }, (_, i) => {
        const av = R.makeAvatar(0x111827, 0x09090b, 0x1f2937, { evil: true }); av.scale.setScalar(1.35);
        av.position.set(ctx3.IS_COVER ? 3.5 + i * 4 : 8 + i * 2.5, 0, -2 + i * 4); av.rotation.y = -1.2; dyn.add(av);
        return { av, vx: A.rand(-4, 4), vz: A.rand(-4, 4) };
      });
      sh.setStat1(floor); banner.textContent = `Floor ${floor} • Hearts: ♥♥♥ • Hold E at Pink Machines!`;
    }
    function reset() { floor = 1; ichor = 0; sh.setStat3(0); startFloor(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(-1, 9.5, 14.5); camera.lookAt(0, 1.6, 0); return; }
      if (!over) {
        if (inv > 0) inv -= dt;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 10.5 * dt, -15, 15); player.position.z = A.clamp(player.position.z + (mz / l) * 10.5 * dt, -10.5, 10.5); player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        machines.forEach(m => { if (m.p < 1 && keys['KeyE'] && Math.hypot(player.position.x - m.x, player.position.z - m.z) < 2.8) { m.p = Math.min(1, m.p + 0.6 * dt); if (m.p >= 1) { ichor += 25; sh.setStat3(ichor); m.mesh.material.color.setHex(0x00e08a); m.mesh.material.emissive.setHex(0x00e08a); ctx3.burst(m.x, 2, m.z, 0x00e08a, 14); A.sfx.coin(); } } });
        const open = machines.every(m => m.p >= 1);
        if (open) { elev.material.color.setHex(0x00e08a); elev.material.emissive.setHex(0x00e08a); banner.textContent = 'ELEVATOR OPEN ON LEFT! SPRINT IN!'; }
        twisteds.forEach(tw => {
          const d = tw.av.position.distanceTo(player.position);
          if (d < 9.5) { const a = Math.atan2(player.position.x - tw.av.position.x, player.position.z - tw.av.position.z); tw.av.position.x += Math.sin(a) * (5.6 + floor * 0.4) * dt; tw.av.position.z += Math.cos(a) * (5.6 + floor * 0.4) * dt; tw.av.rotation.y = a; }
          else { tw.av.position.x += tw.vx * dt; tw.av.position.z += tw.vz * dt; if (Math.abs(tw.av.position.x) > 14) tw.vx *= -1; if (Math.abs(tw.av.position.z) > 10) tw.vz *= -1; tw.av.rotation.y = Math.atan2(tw.vx, tw.vz); }
          R.animateAvatar(tw.av, dt, true, 9);
          if (inv <= 0 && d < 1.65) { hp--; inv = 1.3; A.sfx.boom(); banner.textContent = `Hearts: ${'♥'.repeat(Math.max(0, hp))}`; if (hp <= 0) { over = true; sh.showOverlay('CAUGHT BY 3D TWISTED!', `Reached Floor ${floor}`, '▶ Descend Again', reset, 'TOON ESCAPE 3D'); } }
        });
        if (open && player.position.x < -13.6 && Math.abs(player.position.z) < 2.6) { floor++; sh.updateScore(floor); A.sfx.win(); startFloor(); }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.45, 18, player.position.z * 0.45 + 16), 5 * dt); camera.lookAt(player.position.x * 0.35, 1, player.position.z * 0.35);
    });
  });

  // =========================================================================
  // 3. SLAP BATTLES ARENA 3D (slap_battles)
  // =========================================================================
  A.register('slap_battles', () => {
    const sh = A.createShell({
      id: 'slap_battles', title: 'Slap Battles Arena 3D', genre: '3D ROBLOX BRAWLER',
      stat1Label: 'SLAPS', stat2Label: 'BEST', stat3Label: 'GLOVE',
      hint: 'WASD Move on Floating 3D Island • Click / Space SLAP rivals off the cliff! Unlock OVERKILL & GODS HAND Gloves!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#e0f2fe', bg: 0x38bdf8, fov: 46 });
    const { scene, camera } = ctx3;
    const island = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 10.6, 2.4, 36), new THREE.MeshStandardMaterial({ map: R.makeStudTex('#16a34a', '#22c55e', 10, 10), roughness: 0.4 }));
    island.position.y = -1.2; island.receiveShadow = true; scene.add(island);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(13.2, 0.28, 12, 44), R.neonMat(0x4ade80, 0.8)); rim.rotation.x = Math.PI / 2; scene.add(rim);
    [[-8,-6],[8,-5]].forEach(([x,z]) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 4.5, 8), R.mat(0x78350f, 0.8)); tr.position.set(x, 2.2, z); scene.add(tr);
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0), R.mat(0x15803d, 0.5)); lf.position.set(x, 4.8, z); scene.add(lf);
    });

    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { glow: true }); scene.add(player);
    const gloveMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.55), R.neonMat(0xffd166, 1.1)); gloveMesh.position.set(1.1, 1.5, 0.75); player.add(gloveMesh);
    const slapWave = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.18, 10, 28), R.neonMat(0xffd166, 1.4)); slapWave.rotation.x = Math.PI / 2; slapWave.visible = false; scene.add(slapWave);

    const dyn = new THREE.Group(); scene.add(dyn);
    let keys = {}, pvx = 0, pvz = 0, bots = [], slaps = 0, slapT = 0, glove = 'Default', over = false;
    function spawnBot(fx = null, fz = null) {
      const a = A.rand(0, 6.28);
      const av = R.makeAvatar(A.pick([0xff4d6d, 0xffd166, 0xa855f7, 0xf97316]), 0x1e293b, 0xffe0bd);
      av.position.set(fx !== null ? fx : Math.cos(a) * 7, 0, fz !== null ? fz : Math.sin(a) * 7); dyn.add(av);
      return { av, vx: 0, vz: 0, cd: A.rand(0.7, 1.5) };
    }
    function reset() {
      ctx3.clearGroup(dyn); player.position.set(0, 0, 2); player.rotation.y = 0.6; pvx = 0; pvz = 0; slaps = 0; slapT = 0; glove = 'Default'; over = false;
      bots = ctx3.IS_COVER ? [spawnBot(3.6, 0), spawnBot(-4.5, 1), spawnBot(1, -5)] : [spawnBot(), spawnBot(), spawnBot()];
      slapWave.visible = ctx3.IS_COVER; if (ctx3.IS_COVER) { slapWave.position.set(0, 1.4, 2); }
      sh.setStat1(0); sh.setStat3('Default');
    }
    sh.onRestart = reset;
    function doSlap() {
      if (over || slapT > 0) return;
      slapT = 0.28; slapWave.visible = true; slapWave.position.set(player.position.x, 1.2, player.position.z); A.sfx.boom();
      const pow = slaps >= 15 ? 36 : slaps >= 6 ? 26 : 19, rng = slaps >= 15 ? 5.2 : 4.0;
      bots.forEach(b => {
        if (b.av.position.distanceTo(player.position) < rng) {
          const a = Math.atan2(b.av.position.x - player.position.x, b.av.position.z - player.position.z);
          b.vx += Math.sin(a) * pow; b.vz += Math.cos(a) * pow; ctx3.burst(b.av.position.x, 1.6, b.av.position.z, 0xffd166, 14);
          slaps++; sh.updateScore(slaps); A.sfx.coin();
          glove = slaps >= 15 ? "GOD'S HAND" : slaps >= 6 ? 'OVERKILL' : 'Default';
          gloveMesh.material.color.setHex(slaps >= 15 ? 0x38e8ff : slaps >= 6 ? 0xff2244 : 0xffd166); sh.setStat3(glove);
        }
      });
    }
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); doSlap(); } });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; }); ctx3.canvas.addEventListener('pointerdown', doSlap);
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(3.5, 9.5, 14.5); camera.lookAt(0, 1.5, 0); return; }
      if (!over) {
        if (slapT > 0) { slapT -= dt; slapWave.scale.setScalar(1 + (0.28 - slapT) * 2.4); if (slapT <= 0) slapWave.visible = false; }
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        pvx += mx * 36 * dt; pvz += mz * 36 * dt; pvx *= Math.pow(0.05, dt); pvz *= Math.pow(0.05, dt);
        player.position.x += pvx * dt; player.position.z += pvz * dt; if (mx || mz) player.rotation.y = Math.atan2(mx, mz);
        R.animateAvatar(player, dt, Math.hypot(pvx, pvz) > 0.8);
        if (Math.hypot(player.position.x, player.position.z) > 13.4) { over = true; A.sfx.lose(); sh.showOverlay('SLAPPED INTO 3D VOID! 👋', `Total Slaps: ${slaps}`, '▶ Drop In', reset, 'SLAP BATTLES 3D'); }
        bots.forEach((b, i) => {
          const a = Math.atan2(player.position.x - b.av.position.x, player.position.z - b.av.position.z);
          b.vx += Math.sin(a) * 14 * dt; b.vz += Math.cos(a) * 14 * dt; b.vx *= Math.pow(0.08, dt); b.vz *= Math.pow(0.08, dt);
          b.av.position.x += b.vx * dt; b.av.position.z += b.vz * dt; b.av.rotation.y = a; R.animateAvatar(b.av, dt, true, 9);
          b.cd -= dt; if (b.cd <= 0 && b.av.position.distanceTo(player.position) < 2.2) { b.cd = 1.15; pvx += Math.sin(a) * 16; pvz += Math.cos(a) * 16; A.sfx.pop(300); }
          if (Math.hypot(b.av.position.x, b.av.position.z) > 13.6) { slaps += 2; sh.updateScore(slaps); A.sfx.win(); dyn.remove(b.av); bots[i] = spawnBot(); }
        });
      }
      camera.position.set(0, 17, 19); camera.lookAt(0, 0.5, 0);
    });
  });

  // =========================================================================
  // 4. ARSENAL GUN RUSH 3D (arsenal_gungame)
  // =========================================================================
  A.register('arsenal_gungame', () => {
    const sh = A.createShell({
      id: 'arsenal_gungame', title: 'Arsenal Gun Rush 3D', genre: '3D ROBLOX GUN GAME',
      stat1Label: 'TIER', stat2Label: 'BEST', stat3Label: 'WEAPON',
      hint: 'WASD Move 3D Fighter • Mouse Aim & Click Shoot • Upgrade through 11 Weapons to win with the 3D GOLDEN KNIFE!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#1e3a8a', skyMid: '#60a5fa', skyBot: '#fef3c7', bg: 0x3b82f6, fov: 46 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(38, 28, '#334155', '#475569');
    [[-7,-4],[7,4],[-7,5],[7,-5]].forEach(([x,z]) => { const cr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 2.6), R.mat(0xd97706, 0.55)); cr.position.set(x, 1.2, z); cr.castShadow = true; scene.add(cr); });
    const GUNS = [
      { name: 'Pistol', p: 1, s: 28, c: 0x38e8ff }, { name: 'SMG', p: 1, s: 32, c: 0x00e08a }, { name: 'Shotgun', p: 4, s: 26, c: 0xfb923c },
      { name: 'Burst Rifle', p: 2, s: 35, c: 0x38bdf8 }, { name: 'Plasma Bow', p: 1, s: 38, c: 0xa855f7 }, { name: 'Minigun', p: 2, s: 34, c: 0xffd166 },
      { name: 'Railgun', p: 1, s: 44, c: 0xff4d94 }, { name: 'Rocket', p: 3, s: 24, c: 0xef4444 }, { name: 'Laser Cannon', p: 2, s: 40, c: 0x38e8ff },
      { name: 'Golden Gun', p: 1, s: 44, c: 0xfde047 }, { name: 'GOLDEN KNIFE', p: 5, s: 22, c: 0xffd166 },
    ];
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { sword: 0xffd166, glow: true }); scene.add(player);
    const dyn = new THREE.Group(); scene.add(dyn);
    let keys = {}, tier = 0, bots = [], bullets = [], over = false, t0 = 0;

    function reset() {
      ctx3.clearGroup(dyn); player.position.set(ctx3.IS_COVER ? -4 : 0, 0, ctx3.IS_COVER ? 2.5 : 0); player.rotation.y = 1.2;
      tier = 0; bullets = []; t0 = performance.now(); over = false;
      bots = Array.from({ length: 5 }, (_, i) => {
        const av = R.makeAvatar(0xef4444, 0x1e293b, 0xffe0bd, { evil: true, sword: 0xff4d6d });
        av.position.set(ctx3.IS_COVER ? 2 + i * 2.5 : A.rand(-13, 13), 0, ctx3.IS_COVER ? -3 + (i % 3) * 3 : A.rand(-9, 9)); av.rotation.y = -1.2; dyn.add(av);
        return { av, vx: A.rand(-5, 5), vz: A.rand(-5, 5), hp: 2 };
      });
      if (ctx3.IS_COVER) {
        [-1, 1.5, 4].forEach((x, i) => { const bm = new THREE.Mesh(new THREE.SphereGeometry(0.45), R.neonMat([0xffd166,0x38e8ff,0xff4d94][i], 1.5)); bm.position.set(x, 1.8, 1 - i); dyn.add(bm); });
      }
      sh.setStat1('1 / 11'); sh.setStat3(GUNS[0].name);
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      if (over) return; const pt = ctx3.rayGround(e, 1.2); if (!pt) return;
      const g = GUNS[tier], baseA = Math.atan2(pt.x - player.position.x, pt.z - player.position.z); player.rotation.y = baseA;
      for (let i = 0; i < g.p; i++) {
        const a = baseA + (i - (g.p - 1) / 2) * 0.14;
        const bm = new THREE.Mesh(new THREE.SphereGeometry(0.3), R.neonMat(g.c, 1.4)); bm.position.set(player.position.x, 1.6, player.position.z); dyn.add(bm);
        bullets.push({ mesh: bm, vx: Math.sin(a) * g.s, vz: Math.cos(a) * g.s, life: tier === 10 ? 0.28 : 1.0 });
      }
      A.sfx.laser();
    });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(0, 9, 14.5); camera.lookAt(1, 1.5, 0); return; }
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 12 * dt, -16, 16); player.position.z = A.clamp(player.position.z + (mz / l) * 12 * dt, -11, 11); }
        R.animateAvatar(player, dt, !!(mx || mz));
        bots.forEach(b => { b.av.position.x += b.vx * dt; b.av.position.z += b.vz * dt; if (Math.abs(b.av.position.x) > 15) b.vx *= -1; if (Math.abs(b.av.position.z) > 10) b.vz *= -1; b.av.rotation.y = Math.atan2(b.vx, b.vz); R.animateAvatar(b.av, dt, true, 9); });
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.mesh.position.x += b.vx * dt; b.mesh.position.z += b.vz * dt; b.life -= dt; let hit = false;
          for (const en of bots) {
            if (Math.hypot(b.mesh.position.x - en.av.position.x, b.mesh.position.z - en.av.position.z) < 1.4) {
              en.hp--; hit = true;
              if (en.hp <= 0) {
                ctx3.burst(en.av.position.x, 1.6, en.av.position.z, 0xffd166, 16); tier++; A.sfx.coin(); en.av.position.set(A.rand(-13, 13), 0, A.rand(-9, 9)); en.hp = 2;
                if (tier >= GUNS.length) { over = true; const sec = (performance.now() - t0) / 1000; const pts = Math.max(200, Math.round(5000 - sec * 60)); sh.updateScore(pts); A.sfx.win(); sh.showOverlay('3D GOLDEN KNIFE WIN! 🔪', `Cleared 11 tiers in ${sec.toFixed(1)}s • Score: ${pts}`, '▶ Rematch', reset, 'ARSENAL 3D'); }
                else { sh.setStat1(`${tier + 1} / ${GUNS.length}`); sh.setStat3(GUNS[tier].name); }
              }
              break;
            }
          }
          if (hit || b.life <= 0) { dyn.remove(b.mesh); bullets.splice(i, 1); }
        }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.45, 19, player.position.z * 0.45 + 17), 5 * dt); camera.lookAt(player.position.x * 0.3, 1, player.position.z * 0.3);
    });
  });

  // =========================================================================
  // 5. RED LIGHT GLASS OBBY 3D (squid_glass_rlgl)
  // =========================================================================
  A.register('squid_glass_rlgl', () => {
    const sh = A.createShell({
      id: 'squid_glass_rlgl', title: 'Red Light Glass Obby 3D', genre: '3D ROBLOX SQUID OBBY',
      stat1Label: 'WINS', stat2Label: 'BEST', stat3Label: 'LIGHT',
      hint: 'Hold W / Up / Space / Click to Sprint toward the Giant 3D Doll on GREEN — FREEZE instantly when her 3D head turns RED!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0284c7', skyMid: '#7dd3fc', skyBot: '#fef3c7', bg: 0x7dd3fc, fov: 50 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(28, 48, '#d4a373', '#c29263');
    const finLine = new THREE.Mesh(new THREE.BoxGeometry(28, 0.18, 0.8), R.neonMat(0xef4444, 1.0)); finLine.position.set(0, 0.09, -13); scene.add(finLine);
    [-13.5, 13.5].forEach(x => { const wM = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5, 48), R.mat(0xf5d0a9, 0.7)); wM.position.set(x, 2.5, 0); scene.add(wM); });

    const doll = new THREE.Group(); doll.position.set(0, 0, -17);
    const dress = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.6, 16), R.mat(0xf97316, 0.4)); dress.position.y = 2.8; dress.castShadow = true;
    const headGrp = new THREE.Group(); headGrp.position.y = 6.6;
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(1.75, 20, 20), R.mat(0xffe0bd, 0.35));
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.3), R.neonMat(0xff2244, 1.5)); eyeL.position.set(-0.55, 0.2, 1.52);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.55;
    headGrp.add(dHead, eyeL, eyeR); doll.add(dress, headGrp); scene.add(doll);

    const player = R.makeAvatar(0x00e08a, 0x065f46, 0xffe0bd, { glow: true }); scene.add(player);
    // Rival 3D Runners on the field!
    [[-5, 6], [5, 2], [-3, -4], [4.5, 9]].forEach(([x, z]) => {
      const rAv = R.makeAvatar(0x10b981, 0x064e3b, 0xffe0bd); rAv.position.set(x, 0, z); rAv.rotation.y = Math.PI; scene.add(rAv);
    });
    const banner = ctx3.makeBanner('🟢 GREEN LIGHT — HOLD W / CLICK TO SPRINT!');
    let keys = {}, holding = false, light = 'GREEN', lightT = 2.2, wins = 0, over = false;

    function startRun() { player.position.set(0, 0, ctx3.IS_COVER ? 3 : 16); player.rotation.y = Math.PI; light = ctx3.IS_COVER ? 'RED' : 'GREEN'; lightT = A.rand(1.6, 3.0); over = false; sh.setStat3('🟢 GREEN'); }
    function reset() { wins = 0; sh.setStat1(0); startRun(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', () => { holding = true; }); window.addEventListener('pointerup', () => { holding = false; });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { headGrp.rotation.y = 0; camera.position.set(3.5, 5.5, 11.5); camera.lookAt(0, 3.6, -15); return; }
      if (!over) {
        lightT -= dt;
        if (lightT <= 0) {
          if (light === 'GREEN') { light = 'YELLOW'; lightT = 0.48; sh.setStat3('🟡 FREEZE!'); banner.textContent = '🟡 STOP NOW...'; A.sfx.click(); }
          else if (light === 'YELLOW') { light = 'RED'; lightT = A.rand(1.2, 2.3); sh.setStat3('🔴 RED LIGHT'); banner.textContent = '🔴 RED LIGHT — DO NOT MOVE!'; A.sfx.lose(); }
          else { light = 'GREEN'; lightT = A.rand(1.4, 2.8); sh.setStat3('🟢 GREEN'); banner.textContent = '🟢 GREEN LIGHT — RUN!'; A.sfx.coin(); }
        }
        headGrp.rotation.y = A.lerp(headGrp.rotation.y, light === 'RED' ? 0 : Math.PI, 12 * dt);
        const ec = light === 'RED' ? 0xff2244 : 0x00e08a; eyeL.material.color.setHex(ec); eyeL.material.emissive.setHex(ec); eyeR.material.color.setHex(ec); eyeR.material.emissive.setHex(ec);
        const moving = keys['KeyW'] || keys['ArrowUp'] || keys['Space'] || holding;
        R.animateAvatar(player, dt, moving, 14);
        if (moving) {
          if (light === 'RED') { over = true; A.sfx.boom(); sh.showOverlay('ELIMINATED! 🔴', `The 3D Giant Doll caught you moving! Wins: ${wins}`, '▶ Try Again', reset, 'RED LIGHT 3D'); }
          else { player.position.z -= (6.5 + wins * 0.7) * dt; if (player.position.z <= -13) { wins++; sh.updateScore(wins); ctx3.burst(0, 2, -13, 0x00e08a, 22); A.sfx.win(); startRun(); } }
        }
      }
      camera.position.lerp(new THREE.Vector3(0, 5.5, player.position.z + 9.5), 6 * dt); camera.lookAt(0, 3, -16);
    });
  });

  // =========================================================================
  // 6. ANIME BATTLEGROUNDS 3D (tsb_battlegrounds)
  // =========================================================================
  A.register('tsb_battlegrounds', () => {
    const sh = A.createShell({
      id: 'tsb_battlegrounds', title: 'Anime Battlegrounds 3D', genre: '3D ROBLOX BATTLEGROUNDS',
      stat1Label: 'KOs', stat2Label: 'BEST', stat3Label: 'ULT',
      hint: 'WASD Move 3D Anime Fighter • Click/1 Punch • 2 Uppercut • 3 Shockwave Slam • 4 SERIOUS PUNCH (100% Ult)!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#1c0826', skyMid: '#4c144a', skyBot: '#852938', nebula: 'rgba(255,209,102,0.3)', bg: 0x240e2e, fov: 46 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(38, 28, '#27272a', '#3f3f46');
    const banner = ctx3.makeBanner('[1] Punch • [2] Uppercut • [3] Slam • [4] SERIOUS PUNCH (100% Ult!)');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="a1" class="dom-btn primary">👊 1 Punch</button><button id="a2" class="dom-btn">⬆️ 2 Uppercut</button><button id="a3" class="dom-btn">💥 3 Slam</button><button id="a4" class="dom-btn">🌟 4 SERIOUS PUNCH</button>`;
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffe0bd, { glow: true, crown: true }); scene.add(player);
    const dyn = new THREE.Group(); scene.add(dyn);
    let keys = {}, hp = 100, foes = [], fx = [], kos = 0, ult = 0, cd = 0, shake = 0, over = false;

    function spawnFoe(fx0 = null, fz0 = null) {
      const av = R.makeAvatar(0xef4444, 0x18181b, 0xffe0bd, { evil: true });
      av.position.set(fx0 !== null ? fx0 : (Math.random() < 0.5 ? -14 : 14), 0, fz0 !== null ? fz0 : A.rand(-9, 9)); dyn.add(av);
      return { av, vx: 0, vz: 0, hp: 6 };
    }
    function reset() {
      ctx3.clearGroup(dyn); player.position.set(0, 0, 0); hp = 100; fx = []; kos = 0; ult = 0; cd = 0; shake = 0; over = false;
      foes = ctx3.IS_COVER ? [spawnFoe(4.2, -1), spawnFoe(-4.8, 2), spawnFoe(1, -5)] : [spawnFoe(), spawnFoe()];
      if (ctx3.IS_COVER) {
        [3.2, 5.8].forEach((r, i) => { const rg = new THREE.Mesh(new THREE.TorusGeometry(r, 0.25, 10, 32), R.neonMat(i ? 0xff4d94 : 0xffd166, 1.5)); rg.rotation.x = Math.PI / 2; rg.position.y = 1.4; dyn.add(rg); });
      }
      sh.setStat1(0); sh.setStat3('0%');
    }
    sh.onRestart = reset;
    function attack(kind) {
      if (over || cd > 0 || (kind === 4 && ult < 100)) return;
      cd = kind === 1 ? 0.2 : 0.45; const rng = kind === 4 ? 14 : kind === 3 ? 6.5 : 4.2, dmg = kind === 4 ? 22 : kind === 3 ? 4 : 2, kb = kind === 4 ? 38 : 18;
      if (kind === 4) { ult = 0; shake = 0.42; }
      const col = kind === 4 ? 0xffd166 : kind === 3 ? 0xff4d94 : 0x38e8ff;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.24, 10, 28), R.neonMat(col, 1.5)); ring.rotation.x = Math.PI / 2; ring.position.set(player.position.x, 1.2, player.position.z); dyn.add(ring);
      fx.push({ m: ring, r: 1, max: rng }); ctx3.burst(player.position.x, 1.6, player.position.z, col, kind === 4 ? 28 : 10); A.sfx[kind >= 3 ? 'boom' : 'pop'](420);
      foes.forEach(f => { if (f.av.position.distanceTo(player.position) < rng) { f.hp -= dmg; ult = Math.min(100, ult + 14); const a = Math.atan2(f.av.position.x - player.position.x, f.av.position.z - player.position.z); f.vx += Math.sin(a) * kb; f.vz += Math.cos(a) * kb; } });
      sh.setStat3(`${Math.floor(ult)}%`);
    }
    bar.querySelector('#a1').onclick = () => attack(1); bar.querySelector('#a2').onclick = () => attack(2); bar.querySelector('#a3').onclick = () => attack(3); bar.querySelector('#a4').onclick = () => attack(4);
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'Digit1' || e.code === 'Space') attack(1); if (e.code === 'Digit2') attack(2); if (e.code === 'Digit3') attack(3); if (e.code === 'Digit4') attack(4); });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; }); ctx3.canvas.addEventListener('pointerdown', () => attack(1));
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(3, 8.5, 13.5); camera.lookAt(0, 1.5, 0); return; }
      if (!over) {
        if (cd > 0) cd -= dt; if (shake > 0) shake -= dt;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 12 * dt, -16, 16); player.position.z = A.clamp(player.position.z + (mz / l) * 12 * dt, -11, 11); player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.hp <= 0) { kos++; sh.updateScore(kos); ctx3.burst(f.av.position.x, 1.8, f.av.position.z, 0xffd166, 18); A.sfx.coin(); dyn.remove(f.av); foes[i] = spawnFoe(); if (foes.length < 5 && kos % 3 === 0) foes.push(spawnFoe()); continue; }
          const a = Math.atan2(player.position.x - f.av.position.x, player.position.z - f.av.position.z);
          f.vx += Math.sin(a) * 14 * dt; f.vz += Math.cos(a) * 14 * dt; f.vx *= Math.pow(0.08, dt); f.vz *= Math.pow(0.08, dt);
          f.av.position.x = A.clamp(f.av.position.x + f.vx * dt, -16, 16); f.av.position.z = A.clamp(f.av.position.z + f.vz * dt, -11, 11); f.av.rotation.y = a; R.animateAvatar(f.av, dt, true, 10);
          if (f.av.position.distanceTo(player.position) < 1.7) { hp -= 18 * dt; if (hp <= 0) { over = true; A.sfx.lose(); sh.showOverlay('KNOCKED OUT!', `Total 3D KOs: ${kos}`, '▶ Fight Again', reset, 'BATTLEGROUNDS 3D'); } }
        }
        for (let i = fx.length - 1; i >= 0; i--) { fx[i].r += 28 * dt; fx[i].m.scale.setScalar(fx[i].r); if (fx[i].r > fx[i].max) { dyn.remove(fx[i].m); fx.splice(i, 1); } }
        banner.textContent = `HP ${Math.ceil(hp)} • Ult: ${ult >= 100 ? '🌟 READY! PRESS 4!' : Math.floor(ult) + '%'}`;
      }
      const sx = shake > 0 ? A.rand(-0.8, 0.8) : 0, sy = shake > 0 ? A.rand(-0.8, 0.8) : 0;
      camera.position.set(player.position.x * 0.4 + sx, 16.5 + sy, player.position.z * 0.4 + 17); camera.lookAt(player.position.x * 0.3, 1, player.position.z * 0.3);
    });
  });

  // =========================================================================
  // 7. JAILBREAK HEIST 3D (brook_jailbreak)
  // =========================================================================
  A.register('brook_jailbreak', () => {
    const sh = A.createShell({
      id: 'brook_jailbreak', title: 'Jailbreak Heist 3D', genre: '3D ROBLOX HEIST',
      stat1Label: 'LOOT', stat2Label: 'BEST', stat3Label: 'BAG',
      hint: 'WASD Drive 3D Getaway Supercar • Space Nitro Boost • Rob the Gold 3D Vault, outrun flashing SWAT Cars & bank at Green Base!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#060a18', skyMid: '#111d3b', skyBot: '#291538', nebula: 'rgba(59,130,246,0.35)', bg: 0x0b1224, fov: 48 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(48, 36, '#182033', '#232f4a');
    const bankBld = R.makeBuilding(8, 7, 6.5, 0x334155, 0xffd166); bankBld.position.set(16, 0, -10); scene.add(bankBld);
    const baseZone = new THREE.Mesh(new THREE.BoxGeometry(7, 0.32, 9), R.neonMat(0x00e08a, 0.6)); baseZone.position.set(-16, 0.16, 0); scene.add(baseZone);
    const vault = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 3.2), R.neonMat(0xffd166, 0.95)); vault.position.set(10, 1.6, -6); scene.add(vault);

    const car = R.makeCar(0xffd166, false); scene.add(car);
    const copGrp = new THREE.Group(); scene.add(copGrp);
    const banner = ctx3.makeBanner('Drive into the Gold 3D Bank Vault, then deliver Loot to the Green Criminal Base!');
    let keys = {}, vx = 0, vz = 0, cops = [], bag = 0, loot = 0, over = false;
    function addCop(x, z, rot = 0) { const c = R.makeCar(0x1e293b, true); c.position.set(x, 0, z); c.rotation.y = rot; copGrp.add(c); cops.push(c); }
    function reset() {
      ctx3.clearGroup(copGrp); cops = []; car.position.set(ctx3.IS_COVER ? -2 : -14, 0, ctx3.IS_COVER ? 2 : 0); car.rotation.y = 1.2;
      vx = 0; vz = 0; bag = 0; loot = 0; over = false; vault.position.set(ctx3.IS_COVER ? 7 : 10, 1.6, -5);
      addCop(ctx3.IS_COVER ? -7 : 4, ctx3.IS_COVER ? 4.5 : -9, 1.1); addCop(ctx3.IS_COVER ? 2.5 : 4, ctx3.IS_COVER ? 6.5 : 9, -0.7);
      sh.setStat1('$0'); sh.setStat3('EMPTY');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    ctx3.startLoop((dt, t) => {
      vault.rotation.y = t * 1.4;
      if (ctx3.IS_COVER) { camera.position.set(-1, 9.5, 16.5); camera.lookAt(1, 1.5, -1); return; }
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const nit = keys['Space'] ? 1.45 : 1;
        vx = A.lerp(vx, mx * 13.5 * nit, 7 * dt); vz = A.lerp(vz, mz * 13.5 * nit, 7 * dt);
        car.position.x = A.clamp(car.position.x + vx * dt, -20.5, 20.5); car.position.z = A.clamp(car.position.z + vz * dt, -14.5, 14.5);
        if (Math.hypot(vx, vz) > 0.6) car.rotation.y = Math.atan2(vx, vz);
        if (bag === 0 && Math.hypot(car.position.x - vault.position.x, car.position.z - vault.position.z) < 3.4) { bag = 2500; ctx3.burst(vault.position.x, 2, vault.position.z, 0xffd166, 20); sh.setStat3('$2,500 FULL!'); banner.textContent = '💰 VAULT ROBBED! DELIVER LOOT TO GREEN BASE ON LEFT!'; A.sfx.coin(); }
        if (bag > 0 && car.position.x < -12 && Math.abs(car.position.z) < 5) { loot += bag; bag = 0; ctx3.burst(-15, 2, 0, 0x00e08a, 22); sh.updateScore(loot); sh.setStat1(`$${loot.toLocaleString()}`); sh.setStat3('BANKED!'); vault.position.set(A.rand(4, 17), 1.6, A.rand(-11, 11)); banner.textContent = 'HEIST COMPLETE! Rob the next Gold Vault!'; A.sfx.win(); if (cops.length < 4) addCop(0, 0); }
        const flip = Math.floor(t * 8) % 2 === 0;
        cops.forEach(c => {
          const a = Math.atan2(car.position.x - c.position.x, car.position.z - c.position.z);
          c.position.x += Math.sin(a) * (6.8 + loot * 0.0002) * dt; c.position.z += Math.cos(a) * (6.8 + loot * 0.0002) * dt; c.rotation.y = a;
          if (c.userData.siren) { c.userData.siren[0].material.emissiveIntensity = flip ? 1.8 : 0.2; c.userData.siren[1].material.emissiveIntensity = flip ? 0.2 : 1.8; }
          if (c.position.distanceTo(car.position) < 2.2) { over = true; A.sfx.boom(); sh.showOverlay('BUSTED BY 3D SWAT! 🚔', `Total Loot: $${loot.toLocaleString()}`, '▶ Break Out Again', reset, 'JAILBREAK 3D'); }
        });
      }
      camera.position.lerp(new THREE.Vector3(car.position.x * 0.45, 20, car.position.z * 0.45 + 19), 5 * dt); camera.lookAt(car.position.x * 0.35, 0.5, car.position.z * 0.35);
    });
  });

  // =========================================================================
  // 8. NEXTBOT EVADE RUN 3D (evade_nextbot)
  // =========================================================================
  A.register('evade_nextbot', () => {
    const sh = A.createShell({
      id: 'evade_nextbot', title: 'Nextbot Evade Run 3D', genre: '3D ROBLOX CHASE',
      stat1Label: 'SURVIVED', stat2Label: 'BEST', stat3Label: 'STAMINA',
      hint: 'WASD Sprint around Glowing 3D Pillars • Hold Shift / Space to Turbo Bunny-Hop • Outrun 3D Nextbots!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#060712', skyMid: '#180c24', skyBot: '#300b1e', nebula: 'rgba(255,59,92,0.34)', bg: 0x0b0916, fogDensity: 0.022, fov: 52 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(38, 28, '#111624', '#1b243b');
    const PILLARS = [[-8,-5],[8,-5],[-8,5],[8,5]];
    PILLARS.forEach(([x,z]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 7.5, 18), R.mat(0x1e293b, 0.32, 0.4, 0x38e8ff, 0.22)); m.position.set(x, 3.75, z); m.castShadow = true; scene.add(m);
      const rg = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.14, 10, 28), R.neonMat(0x38e8ff, 1.2)); rg.rotation.x = Math.PI / 2; rg.position.set(x, 0.22, z); scene.add(rg);
    });
    const player = R.makeAvatar(0x00e08a, 0x0f172a, 0xffd166, { glow: true }); scene.add(player);
    const botGrp = new THREE.Group(); scene.add(botGrp);
    let keys = {}, stam = 100, bots = [], sec = 0, over = false;
    function addBot(x, z, emoji, name, spd) {
      const sp = R.makeSprite(emoji, 3.6, '#111111', '#ff3b5c'); sp.position.set(x, 2.2, z); botGrp.add(sp);
      bots.push({ sp, name, spd });
    }
    function reset() {
      ctx3.clearGroup(botGrp); bots = []; player.position.set(ctx3.IS_COVER ? 2 : 0, 0, ctx3.IS_COVER ? 3 : 0); player.rotation.y = 0.4;
      stam = 100; sec = 0; over = false;
      addBot(ctx3.IS_COVER ? -3.5 : -15, ctx3.IS_COVER ? -1.5 : -10, '😳', 'OBUNGA', 7.8);
      addBot(ctx3.IS_COVER ? 5.5 : 15, ctx3.IS_COVER ? -3.5 : 10, '😡', 'MUNCI', 7.1);
      sh.setStat1('0s'); sh.setStat3('100%');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(1, 7.5, 13.5); camera.lookAt(0, 2, -1); return; }
      if (!over) {
        sec += dt; sh.updateScore(Math.floor(sec)); sh.setStat1(`${Math.floor(sec)}s`);
        if (sec > 15 && bots.length < 3) addBot(15, -10, '⚡', 'SANIC', 9.0);
        const sprint = (keys['ShiftLeft'] || keys['ShiftRight'] || keys['Space']) && stam > 2;
        if (sprint) stam = Math.max(0, stam - 36 * dt); else stam = Math.min(100, stam + 20 * dt);
        sh.setStat3(`${Math.floor(stam)}%`);
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        const spd = sprint ? 15.5 : 10.2;
        if (mx || mz) {
          const l = Math.hypot(mx, mz); const nx = A.clamp(player.position.x + (mx / l) * spd * dt, -17, 17), nz = A.clamp(player.position.z + (mz / l) * spd * dt, -12, 12);
          if (!PILLARS.some(([px, pz]) => Math.hypot(nx - px, nz - pz) < 2.5)) { player.position.x = nx; player.position.z = nz; }
          player.rotation.y = Math.atan2(mx, mz);
        }
        player.position.y = sprint && (mx || mz) ? Math.abs(Math.sin(t * 14)) * 0.75 : 0;
        R.animateAvatar(player, dt, !!(mx || mz), sprint ? 16 : 10);
        bots.forEach(b => {
          const a = Math.atan2(player.position.x - b.sp.position.x, player.position.z - b.sp.position.z);
          b.sp.position.x += Math.sin(a) * (b.spd + sec * 0.08) * dt; b.sp.position.z += Math.cos(a) * (b.spd + sec * 0.08) * dt;
          if (Math.hypot(player.position.x - b.sp.position.x, player.position.z - b.sp.position.z) < 1.9) { over = true; A.sfx.boom(); sh.showOverlay(`CAUGHT BY 3D ${b.name}!`, `Survived ${sec.toFixed(1)}s!`, '▶ Evade Again', reset, 'NEXTBOT EVADE 3D'); }
        });
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.5, 16, player.position.z * 0.5 + 16), 6 * dt); camera.lookAt(player.position.x * 0.4, 1.5, player.position.z * 0.4);
    });
  });
})();
