(() => {
  'use strict';
  const A = window.NyezArcade;
  const R = window.Nyez3D;

  // =========================================================================
  // 1. STEAL A BRAINROT 3D (steal_a_brainrot)
  // =========================================================================
  A.register('steal_a_brainrot', () => {
    const sh = A.createShell({
      id: 'steal_a_brainrot', title: 'Steal a Brainrot 3D', genre: '3D ROBLOX VIRAL HIT',
      stat1Label: 'CASH', stat2Label: 'BEST', stat3Label: 'PER SEC',
      hint: 'WASD Move 3D Avatar • E Buy from 3D Conveyor / Steal from Rival Bases • Space Slap Thief • L Lock Base!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#0b0824', skyMid: '#1d1245', skyBot: '#3b1557', nebula: 'rgba(255,77,148,0.28)', bg: 0x160d30, fov: 46 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(44, 28, '#131d36', '#1e2f54');
    const banner = ctx3.makeBanner('Walk to the 3D Neon Conveyor & press E to buy, or raid Rival Bases on the right!');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="sbLock" class="dom-btn primary">🔒 Lock Base (L)</button><button id="sbAct" class="dom-btn">🤚 Buy / Steal (E)</button><button id="sbSlap" class="dom-btn">👋 Slap Thief (Space)</button>`;

    const ROSTER = [
      { name: 'Noobini Pizzanini', key: 'pizza', icon: '🍕', cost: 25, inc: 5, col: 0xf59e0b },
      { name: 'Trippi Troppi', key: 'shrimp', icon: '🦐', cost: 75, inc: 16, col: 0x38e8ff },
      { name: 'Cappucino Assassino', key: 'coffee', icon: '☕', cost: 180, inc: 42, col: 0xa855f7 },
      { name: 'Tralalero Tralala', key: 'shark', icon: '🦈', cost: 420, inc: 105, col: 0x3b82f6 },
      { name: 'Bombardiro Crocodilo', key: 'croc', icon: '🐊', cost: 950, inc: 260, col: 0x00e08a },
      { name: 'Tung Tung Sahur', key: 'tung', icon: '🪵', cost: 2200, inc: 650, col: 0xffd166 },
      { name: 'La Vaca Saturno', key: 'cow', icon: '🐄', cost: 5000, inc: 1800, col: 0xff4d94 },
    ];

    // 3D Neon Conveyor Belt + Overhead Arches
    const beltMesh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.36, 26), R.mat(0x1f112b, 0.35, 0.25));
    beltMesh.position.set(0, 0.18, 0); beltMesh.receiveShadow = true; scene.add(beltMesh);
    [-2.45, 2.45].forEach(x => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 26), R.neonMat(0xff4d94, 1.0));
      rail.position.set(x, 0.32, 0); scene.add(rail);
    });
    [-8, 0, 8].forEach(z => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.14, 10, 28, Math.PI), R.neonMat(0x38e8ff, 0.9));
      arch.position.set(0, 0.4, z); scene.add(arch);
    });

    // Player Base (Left) + Forcefield Shield
    const myFloor = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.28, 18.5), R.mat(0x093d2b, 0.35, 0.15));
    myFloor.position.set(-12.5, 0.14, 0); myFloor.receiveShadow = true; scene.add(myFloor);
    const shieldWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 18.5), new THREE.MeshStandardMaterial({ color: 0x38e8ff, emissive: 0x38e8ff, emissiveIntensity: 0.85, transparent: true, opacity: 0.3 }));
    shieldWall.position.set(-7.6, 2.7, 0); scene.add(shieldWall);

    [-5.6, 5.6].forEach(z => {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.28, 9.2), R.mat(0x4a1224, 0.35, 0.15));
      rf.position.set(12.5, 0.14, z); rf.receiveShadow = true; scene.add(rf);
    });

    const dyn = new THREE.Group(); scene.add(dyn);
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { glow: true, crown: true }); scene.add(player);
    const carryGroup = new THREE.Group(); carryGroup.position.set(0, 3.3, 0); player.add(carryGroup);
    const slapRing = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.16, 10, 28), R.neonMat(0xffd166, 1.3));
    slapRing.rotation.x = Math.PI / 2; slapRing.visible = false; scene.add(slapRing);

    let keys = {}, cash, totalCash, mySlots, rivalSlots, beltItems, thieves, carryItem, lockT, slapT, spT, thT;
    function incPerSec() { return mySlots.reduce((s, sl) => s + (sl.item ? sl.item.inc : 0), 0); }
    function syncHud() {
      sh.updateScore(Math.floor(totalCash));
      sh.setStat1(`$${Math.floor(cash).toLocaleString()}`);
      sh.setStat3(`$${incPerSec().toLocaleString()}/s`);
      const lb = bar.querySelector('#sbLock');
      if (lb) lb.textContent = lockT > 0 ? `🛡️ Shield (${Math.ceil(lockT)}s)` : '🔒 Lock Base (L)';
    }
    function placeSlotMesh(sl) {
      if (sl.mesh) { dyn.remove(sl.mesh); sl.mesh = null; }
      if (sl.item) { sl.mesh = R.makeBrainrot3D(sl.item); sl.mesh.position.set(sl.x, 0.28, sl.z); dyn.add(sl.mesh); }
    }

    function reset() {
      ctx3.clearGroup(dyn); ctx3.clearGroup(carryGroup);
      player.position.set(ctx3.IS_COVER ? -4.8 : -10.5, 0, ctx3.IS_COVER ? 3.5 : 0);
      player.rotation.y = ctx3.IS_COVER ? 0.8 : 0;
      carryItem = null; cash = 65; totalCash = 65; lockT = 20; slapT = 0; spT = 1.4; thT = 9;
      mySlots = [];
      for (let i = 0; i < 6; i++) {
        const x = -14.8 + (i % 2) * 4.2, z = -5.5 + Math.floor(i / 2) * 5.5;
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.32, 18), R.mat(0x1e293b, 0.25, 0.55));
        pad.position.set(x, 0.22, z); dyn.add(pad);
        const sl = { x, z, item: ctx3.IS_COVER && i < 3 ? ROSTER[3 + i] : null, mesh: null };
        mySlots.push(sl); placeSlotMesh(sl);
      }
      rivalSlots = [
        { x: 10.6, z: -7.2, item: ROSTER[2], mesh: null }, { x: 14.4, z: -7.2, item: ROSTER[3], mesh: null },
        { x: 12.5, z: -3.4, item: ROSTER[4], mesh: null }, { x: 10.6, z: 3.8, item: ROSTER[6], mesh: null },
        { x: 14.4, z: 3.8, item: ROSTER[5], mesh: null }, { x: 12.5, z: 7.4, item: ROSTER[3], mesh: null },
      ];
      rivalSlots.forEach(s => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.32, 18), R.mat(0x521728, 0.25, 0.55));
        pad.position.set(s.x, 0.22, s.z); dyn.add(pad); placeSlotMesh(s);
      });
      beltItems = [];
      [ROSTER[3], ROSTER[4], ROSTER[6]].forEach((it, idx) => {
        const m = R.makeBrainrot3D(it); m.position.set(0, 0.38, -7.5 + idx * 6.5); dyn.add(m);
        beltItems.push({ data: it, mesh: m });
      });
      thieves = [];
      if (ctx3.IS_COVER) { carryGroup.add(R.makeBrainrot3D(ROSTER[5])); }
      banner.textContent = 'Walk to Conveyor (E) to buy 3D Brainrots, or steal rare Mythics from Rival Bases!';
      syncHud();
    }
    sh.onRestart = reset;

    function interact() {
      if (carryItem && player.position.x < -7.5) {
        const em = mySlots.find(s => !s.item);
        if (em) { em.item = carryItem; placeSlotMesh(em); ctx3.burst(em.x, 1.5, em.z, carryItem.col, 16); banner.textContent = `STOLEN ${carryItem.name} secured! (+$${carryItem.inc}/s)`; A.sfx.win(); }
        else { const val = Math.floor(carryItem.cost * 0.85); cash += val; totalCash += val; banner.textContent = `Sold ${carryItem.name} for $${val}!`; A.sfx.coin(); }
        carryItem = null; ctx3.clearGroup(carryGroup); syncHud(); return;
      }
      for (let i = beltItems.length - 1; i >= 0; i--) {
        const b = beltItems[i];
        if (player.position.distanceTo(b.mesh.position) < 3.8) {
          const em = mySlots.find(s => !s.item); if (!em) { banner.textContent = 'All 6 pedestals full!'; return; }
          if (cash >= b.data.cost) {
            cash -= b.data.cost; em.item = b.data; placeSlotMesh(em); ctx3.burst(em.x, 1.5, em.z, b.data.col, 14);
            dyn.remove(b.mesh); beltItems.splice(i, 1); banner.textContent = `Bought ${b.data.name}! (+$${b.data.inc}/s)`; A.sfx.coin(); syncHud(); return;
          } else { banner.textContent = `Need $${b.data.cost} for ${b.data.name}!`; A.sfx.lose(); return; }
        }
      }
      if (!carryItem) {
        for (const sl of rivalSlots) {
          if (sl.item && Math.hypot(player.position.x - sl.x, player.position.z - sl.z) < 3.3) {
            carryItem = sl.item; sl.item = null; placeSlotMesh(sl); carryGroup.add(R.makeBrainrot3D(carryItem));
            ctx3.burst(sl.x, 1.5, sl.z, 0xffd166, 14);
            banner.textContent = `STEALING ${carryItem.name}! RUN BACK TO YOUR GREEN BASE!`; A.sfx.pop(740);
            setTimeout(() => { if (!sl.item) { sl.item = A.pick(ROSTER.slice(1)); placeSlotMesh(sl); } }, 11000);
            return;
          }
        }
      }
    }
    function slap() {
      slapT = 0.28; slapRing.visible = true; slapRing.position.set(player.position.x, 1.2, player.position.z); A.sfx.boom();
      for (let i = thieves.length - 1; i >= 0; i--) {
        const t = thieves[i];
        if (player.position.distanceTo(t.mesh.position) < 4.6) {
          if (t.stolen) { const em = mySlots.find(s => !s.item); if (em) { em.item = t.stolen; placeSlotMesh(em); } }
          ctx3.burst(t.mesh.position.x, 1.5, t.mesh.position.z, 0xff4d6d, 18);
          cash += 50; totalCash += 50; dyn.remove(t.mesh); thieves.splice(i, 1);
          banner.textContent = 'SLAPPED 3D THIEF! +$50!'; A.sfx.win(); syncHud();
        }
      }
    }
    function lockBase() { if (lockT <= 0) { lockT = 22; banner.textContent = 'BASE FORCEFIELD LOCKED FOR 22s!'; A.sfx.coin(); syncHud(); } }
    bar.querySelector('#sbLock').onclick = lockBase; bar.querySelector('#sbAct').onclick = interact; bar.querySelector('#sbSlap').onclick = slap;
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'KeyE') interact();
      if (e.code === 'Space') { e.preventDefault(); slap(); }
      if (e.code === 'KeyL') lockBase();
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) {
        camera.position.set(-4, 11.5, 15.5); camera.lookAt(0, 1.5, 0);
        mySlots.forEach(s => { if (s.mesh) s.mesh.rotation.y = 0.5; });
        beltItems.forEach(b => b.mesh.rotation.y = 0.4);
        return;
      }
      if (lockT > 0) lockT = Math.max(0, lockT - dt);
      shieldWall.visible = lockT > 0;
      if (slapT > 0) { slapT -= dt; slapRing.scale.setScalar(1 + (0.28 - slapT) * 3.5); if (slapT <= 0) slapRing.visible = false; }
      const inc = incPerSec(); if (inc > 0) { cash += inc * dt; totalCash += inc * dt; syncHud(); }
      const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
      const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
      const spd = carryItem ? 9.5 : 13.5;
      if (mx || mz) {
        const l = Math.hypot(mx, mz);
        player.position.x = A.clamp(player.position.x + (mx / l) * spd * dt, -18, 18);
        player.position.z = A.clamp(player.position.z + (mz / l) * spd * dt, -11.5, 11.5);
        player.rotation.y = Math.atan2(mx, mz);
      }
      R.animateAvatar(player, dt, !!(mx || mz), 11);
      if (carryItem && player.position.x < -8.2) interact();

      spT -= dt;
      if (spT <= 0) {
        const r = Math.random();
        const pick = r < 0.06 ? ROSTER[6] : r < 0.16 ? ROSTER[5] : r < 0.3 ? ROSTER[4] : r < 0.52 ? ROSTER[3] : A.pick(ROSTER.slice(0, 3));
        const m = R.makeBrainrot3D(pick); m.position.set(0, 0.38, -12.5); dyn.add(m);
        beltItems.push({ data: pick, mesh: m }); spT = 2.6;
      }
      for (let i = beltItems.length - 1; i >= 0; i--) {
        const b = beltItems[i]; b.mesh.position.z += 3.2 * dt; b.mesh.rotation.y += dt * 1.4;
        if (b.mesh.position.z > 13) { dyn.remove(b.mesh); beltItems.splice(i, 1); }
      }
      mySlots.forEach(s => { if (s.mesh) s.mesh.rotation.y = t * 1.2; });
      rivalSlots.forEach(s => { if (s.mesh) s.mesh.rotation.y = -t * 1.1; });
      thT -= dt;
      if (thT <= 0 && mySlots.some(s => s.item)) {
        const tm = R.makeAvatar(0xff3b5c, 0x111827, 0xffd166, { evil: true }); tm.position.set(9, 0, A.rand(-8, 8)); dyn.add(tm);
        thieves.push({ mesh: tm, stolen: null, state: 'in' }); thT = A.rand(9, 14);
      }
      for (let i = thieves.length - 1; i >= 0; i--) {
        const th = thieves[i]; R.animateAvatar(th.mesh, dt, true, 12);
        if (th.state === 'in') {
          if (lockT > 0 && th.mesh.position.x < -6.4) { th.mesh.position.x = -6.4; continue; }
          const tg = mySlots.find(s => s.item); if (!tg) { th.state = 'out'; continue; }
          const a = Math.atan2(tg.x - th.mesh.position.x, tg.z - th.mesh.position.z);
          th.mesh.position.x += Math.sin(a) * 5.8 * dt; th.mesh.position.z += Math.cos(a) * 5.8 * dt; th.mesh.rotation.y = a;
          if (Math.hypot(th.mesh.position.x - tg.x, th.mesh.position.z - tg.z) < 1.3) {
            th.stolen = tg.item; tg.item = null; placeSlotMesh(tg); th.state = 'out';
            banner.textContent = `⚠️ THIEF STOLE ${th.stolen.name}! PRESS SPACE TO SLAP!`; A.sfx.lose(); syncHud();
          }
        } else {
          th.mesh.position.x += 6.5 * dt; th.mesh.rotation.y = Math.PI / 2;
          if (th.mesh.position.x > 11) { dyn.remove(th.mesh); thieves.splice(i, 1); }
        }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.45, 18.5, player.position.z * 0.4 + 20), 5 * dt);
      camera.lookAt(player.position.x * 0.35, 1.2, player.position.z * 0.25);
    });
  });

  // =========================================================================
  // 2. GROW A GARDEN 3D (grow_a_garden)
  // =========================================================================
  A.register('grow_a_garden', () => {
    const sh = A.createShell({
      id: 'grow_a_garden', title: 'Grow a Garden 3D', genre: '3D ROBLOX GARDEN SIM',
      stat1Label: 'SHECKLES', stat2Label: 'BEST', stat3Label: 'WEATHER',
      hint: 'Pick a Seed below & Click 3D Soil Plots to Plant • Catch 3D Rain (2x), Thunder (5x) & Blood Moon (10x) Mutations!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#e0f2fe', bg: 0x38bdf8, fov: 44 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(32, 24, '#15803d', '#22c55e');
    // Charming White Wooden Picket Fence around Garden!
    const fM = R.mat(0xfef3c7, 0.55);
    for (let x = -11; x <= 11; x += 2.2) {
      [-9.5, 9.5].forEach(z => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.6, 0.32), fM); post.position.set(x, 0.8, z); post.castShadow = true; scene.add(post); });
    }
    const shopBooth = R.makeBuilding(4.5, 3.6, 3.4, 0xd97706, 0xffd166); shopBooth.position.set(-12.5, 0, -7); scene.add(shopBooth);
    const gardener = R.makeAvatar(0x22c55e, 0x1d4ed8, 0xffd166, { crown: true }); gardener.position.set(-10.2, 0, 2); gardener.rotation.y = 1.2; scene.add(gardener);

    const banner = ctx3.makeBanner('Click any 3D soil bed to Plant, Water, or Harvest giant mutated crops!');
    const bar = ctx3.makeBottomBar();

    const SEEDS = [
      { id: 'carrot', name: 'Carrot', icon: '🥕', cost: 10, sell: 24, time: 3, col: 0xf97316, h: 2.0 },
      { id: 'straw', name: 'Strawberry', icon: '🍓', cost: 45, sell: 115, time: 5.5, col: 0xff4d6d, h: 2.4 },
      { id: 'bamboo', name: 'Bamboo', icon: '🎍', cost: 150, sell: 420, time: 8, col: 0x4ade80, h: 4.8 },
      { id: 'mango', name: 'Mango Tree', icon: '🥭', cost: 500, sell: 1550, time: 11, col: 0xfacc15, h: 5.2 },
      { id: 'candy', name: 'Candy Blossom', icon: '🌸', cost: 2000, sell: 7200, time: 14, col: 0xf472b6, h: 5.8 },
      { id: 'void', name: 'Moon Melon', icon: '🍈', cost: 7500, sell: 32000, time: 17, col: 0x38e8ff, h: 4.5 },
    ];
    const WEATHERS = [
      { name: 'Sunny ☀️', mut: '', mult: 1 }, { name: 'Rain 🌧️', mut: 'WET 2x', mult: 2 },
      { name: 'Thunder ⚡', mut: 'SHOCKED 5x', mult: 5 }, { name: 'Blood Moon 🩸', mut: 'CELESTIAL 10x', mult: 10 },
    ];
    const rainGrp = new THREE.Group(); scene.add(rainGrp);
    const drops = Array.from({ length: 45 }, () => {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), R.neonMat(0x38bdf8, 1.0));
      d.position.set(A.rand(-12, 12), A.rand(2, 16), A.rand(-9, 9)); rainGrp.add(d); return d;
    });

    let plots = [], plotMeshes = [], cash = 45, curSeed = 'carrot', weather = WEATHERS[0], wTimer = 11;
    function buildCrop3D(sc, mutMult) {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, sc.h * 0.65, 10), R.mat(sc.id === 'mango' || sc.id === 'candy' ? 0x78350f : 0x22c55e, 0.5));
      stem.position.y = sc.h * 0.32; stem.castShadow = true;
      const top = new THREE.Mesh(new THREE.DodecahedronGeometry(sc.h * 0.34, 1), R.mat(sc.col, 0.22, 0.15, mutMult > 1 ? 0xffd166 : sc.col, mutMult > 1 ? 0.7 : 0.25));
      top.position.y = sc.h * 0.74; top.castShadow = true;
      g.add(stem, top);
      // Hanging glowing fruit orbs on tree crops!
      if (sc.h >= 4.2) {
        [[-0.8, 0], [0.8, 0.3], [0, -0.8]].forEach(([ox, oz]) => {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42), R.neonMat(mutMult > 1 ? 0xffd166 : sc.col, 0.85));
          orb.position.set(ox, sc.h * 0.58, oz); g.add(orb);
        });
      }
      if (mutMult > 1) {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 10, 28), R.neonMat(0xffd166, 1.2));
        halo.rotation.x = Math.PI / 2; halo.position.y = sc.h * 0.7; g.add(halo);
      }
      return g;
    }

    for (let i = 0; i < 12; i++) {
      const x = -6.2 + (i % 4) * 4.4, z = -4.2 + Math.floor(i / 4) * 4.2;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.45, 3.5), R.mat(0x78350f, 0.7));
      frame.position.set(x, 0.22, z); scene.add(frame);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.52, 3.1), R.mat(0x452713, 0.88));
      bed.position.set(x, 0.24, z); bed.receiveShadow = true; bed.userData.plotIdx = i;
      scene.add(bed); plotMeshes.push(bed);
      plots.push({ x, z, seed: null, prog: 0, mult: 1, mut: '', mesh: null });
    }
    function syncCrop(p) {
      if (p.mesh) { scene.remove(p.mesh); p.mesh = null; }
      if (p.seed) {
        const sc = SEEDS.find(s => s.id === p.seed);
        p.mesh = buildCrop3D(sc, p.mult); p.mesh.position.set(p.x, 0.5, p.z);
        const s = 0.25 + p.prog * 0.85; p.mesh.scale.set(s, s, s); scene.add(p.mesh);
      }
    }
    function renderBar() {
      sh.updateScore(Math.floor(cash)); sh.setStat1(`¢${Math.floor(cash).toLocaleString()}`); sh.setStat3(weather.name);
      bar.innerHTML = SEEDS.map(s => `<button data-s="${s.id}" class="dom-btn ${curSeed === s.id ? 'primary' : ''}">${s.icon} ${s.name} ¢${s.cost}</button>`).join('') + `<button id="ggHarv" class="dom-btn primary">✨ Harvest All</button>`;
      bar.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { curSeed = b.dataset.s; A.sfx.click(); renderBar(); }; });
      bar.querySelector('#ggHarv').onclick = () => {
        let sum = 0;
        plots.forEach(p => { if (p.seed && p.prog >= 1) { const sc = SEEDS.find(s => s.id === p.seed); sum += sc.sell * p.mult; ctx3.burst(p.x, 2, p.z, sc.col, 10); p.seed = null; p.prog = 0; p.mult = 1; p.mut = ''; syncCrop(p); } });
        if (sum > 0) { cash += sum; banner.textContent = `Harvested giant 3D crops for ¢${sum.toLocaleString()}!`; A.sfx.win(); renderBar(); }
      };
    }
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      const hits = ctx3.rayObjects(e, plotMeshes); if (!hits.length) return;
      const p = plots[hits[0].object.userData.plotIdx];
      if (!p.seed) {
        const sc = SEEDS.find(s => s.id === curSeed);
        if (cash >= sc.cost) {
          cash -= sc.cost; p.seed = sc.id; p.prog = 0.08; p.mult = 1; p.mut = '';
          if (Math.random() < 0.09) { p.mult = 20; p.mut = 'GOLD 20x'; banner.textContent = '✨ GOLDEN 20x SEED MUTATION!'; A.sfx.win(); } else A.sfx.click();
          syncCrop(p); renderBar();
        } else { banner.textContent = `Need ¢${sc.cost} for ${sc.name}!`; A.sfx.lose(); }
      } else if (p.prog >= 1) {
        const sc = SEEDS.find(s => s.id === p.seed); const val = sc.sell * p.mult; cash += val;
        ctx3.burst(p.x, 2.2, p.z, 0xffd166, 16); banner.textContent = `Harvested ${p.mut} ${sc.name} for ¢${val.toLocaleString()}!`;
        p.seed = null; p.prog = 0; p.mult = 1; p.mut = ''; syncCrop(p); A.sfx.coin(); renderBar();
      } else { p.prog = Math.min(1, p.prog + 0.25); A.sfx.pop(540); }
    });
    function reset() {
      cash = 45; curSeed = 'carrot'; weather = WEATHERS[0]; wTimer = 11;
      plots.forEach((p, i) => {
        if (ctx3.IS_COVER) {
          const sc = SEEDS[(i + 2) % SEEDS.length];
          p.seed = sc.id; p.prog = 1; p.mult = i % 3 === 0 ? 10 : 1; p.mut = i % 3 === 0 ? 'CELESTIAL' : '';
        } else { p.seed = null; p.prog = 0; p.mult = 1; p.mut = ''; }
        syncCrop(p);
      });
      renderBar();
    }
    sh.onRestart = reset; reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(2, 10.5, 14.5); camera.lookAt(-1, 2.2, 0); return; }
      wTimer -= dt;
      if (wTimer <= 0) {
        const r = Math.random(); weather = r < 0.16 ? WEATHERS[3] : r < 0.38 ? WEATHERS[2] : r < 0.68 ? WEATHERS[1] : WEATHERS[0]; wTimer = 12;
        if (weather.mult > 1) { banner.textContent = `🌩️ ${weather.name} Event! Your 3D crops can mutate (${weather.mut})!`; A.sfx.pop(680); }
        renderBar();
      }
      rainGrp.visible = weather.mult >= 2;
      if (rainGrp.visible) drops.forEach(d => { d.position.y -= 18 * dt; if (d.position.y < 0) d.position.y = 15; });
      plots.forEach(p => {
        if (p.seed) {
          const sc = SEEDS.find(s => s.id === p.seed);
          if (p.prog < 1) p.prog = Math.min(1, p.prog + dt / sc.time);
          if (weather.mult > p.mult && Math.random() < 0.08 * dt) { p.mult = weather.mult; p.mut = weather.mut; syncCrop(p); }
          if (p.mesh) { const s = 0.25 + p.prog * 0.85; p.mesh.scale.set(s, s, s); if (p.prog >= 1) p.mesh.rotation.y = t * 1.2; }
        }
      });
      camera.position.set(Math.sin(t * 0.15) * 3.5, 15.5, 17); camera.lookAt(-0.5, 1.5, 0);
    });
  });

  // =========================================================================
  // 3. RUNWAY TO IMPRESS 3D (dress_to_impress)
  // =========================================================================
  A.register('dress_to_impress', () => {
    const sh = A.createShell({
      id: 'dress_to_impress', title: 'Runway To Impress 3D', genre: '3D ROBLOX FASHION',
      stat1Label: 'STARS', stat2Label: 'BEST', stat3Label: 'ROUND',
      hint: 'Style your 3D Runway Model with Hat, Outfit & 3D Wings to match the Theme, then hit WALK RUNWAY!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#1c0529', skyMid: '#430f59', skyBot: '#6b1852', nebula: 'rgba(255,77,148,0.35)', bg: 0x260936, fov: 42 });
    const { scene, camera } = ctx3;
    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.5, 24), R.mat(0x28103d, 0.1, 0.7));
    catwalk.position.set(0, -0.25, 0); catwalk.receiveShadow = true; scene.add(catwalk);
    [-3.0, 3.0].forEach(x => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 24), R.neonMat(0xff4d94, 1.2));
      strip.position.set(x, -0.2, 0); scene.add(strip);
    });
    [-8, -3, 2].forEach(z => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.18, 12, 36, Math.PI), R.neonMat(z === -8 ? 0xffd166 : 0xff4d94, 1.0));
      arch.position.set(0, 0, z); scene.add(arch);
    });
    // Cheering 3D Judge Audience along sides
    [-5.4, 5.4].forEach(x => {
      [-3, 1, 5].forEach((z, idx) => {
        const j = R.makeAvatar([0x38e8ff, 0xffd166, 0xa855f7][idx], 0x1e1b4b, 0xffe0bd);
        j.position.set(x, -0.3, z); j.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(j);
      });
    });

    const banner = ctx3.makeBanner('Match the Theme!'); const bar = ctx3.makeBottomBar();
    const THEMES = [
      { name: 'Cyber Neon Future', want: ['cyber','neon','glow'] },
      { name: 'Royal Palace Gala', want: ['royal','gold','crown'] },
      { name: 'Galactic Villain', want: ['dark','cosmic','wings'] },
      { name: 'Sunset Beach Party', want: ['summer','pastel','shades'] },
    ];
    const HATS = [{ label: 'Neon Visor', col: 0x38e8ff, tag: 'cyber' }, { label: 'Gold Crown', col: 0xffd166, tag: 'royal' }, { label: 'Dark Horns', col: 0xa855f7, tag: 'dark' }, { label: 'Sun Hat', col: 0xfb923c, tag: 'summer' }];
    const OUTFITS = [{ label: 'Holo Suit', col: 0x38e8ff, tag: 'neon' }, { label: 'Royal Gold', col: 0xffd166, tag: 'gold' }, { label: 'Void Armor', col: 0x7e22ce, tag: 'cosmic' }, { label: 'Pink Pastel', col: 0xff4d94, tag: 'pastel' }];
    const ACCS = [{ label: 'Cyber Halo', col: 0x00e08a, tag: 'glow' }, { label: 'Royal Cape', col: 0xffd166, tag: 'crown' }, { label: 'Shadow Wings', col: 0xc084fc, tag: 'wings' }, { label: 'Star Aura', col: 0x38bdf8, tag: 'shades' }];

    const modelGrp = new THREE.Group(); scene.add(modelGrp);
    let round = 1, starsTotal = 0, theme = THEMES[0], sel = { h: 1, o: 3, a: 1 }, walking = false, walkZ = 0, rated = false;

    function rebuildModel() {
      ctx3.clearGroup(modelGrp);
      const o = OUTFITS[sel.o], h = HATS[sel.h], a = ACCS[sel.a];
      const av = R.makeAvatar(o.col, 0x1e1b4b, 0xffe0bd, { glow: true, crown: sel.h === 1 });
      if (sel.h !== 1) {
        const hatM = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.35, 8), R.neonMat(h.col, 0.85));
        hatM.position.set(0, 3.0, 0); av.add(hatM);
      }
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 0.14), R.neonMat(a.col, 0.9));
      wingL.position.set(-1.05, 1.7, -0.4); wingL.rotation.y = 0.4;
      const wingR = wingL.clone(); wingR.position.x = 1.05; wingR.rotation.y = -0.4;
      av.add(wingL, wingR); modelGrp.add(av); modelGrp.userData.av = av;
    }
    function renderBar() {
      banner.textContent = `THEME: ${theme.name.toUpperCase()} • Style your 3D Model!`;
      bar.innerHTML = `<button id="bH" class="dom-btn">👑 Hat: ${HATS[sel.h].label}</button><button id="bO" class="dom-btn">👗 Fit: ${OUTFITS[sel.o].label}</button><button id="bA" class="dom-btn">🪽 Wings: ${ACCS[sel.a].label}</button><button id="bW" class="dom-btn primary">${rated ? '▶ Next Theme' : '✨ Walk 3D Runway!'}</button>`;
      bar.querySelector('#bH').onclick = () => { sel.h = (sel.h + 1) % 4; A.sfx.click(); rebuildModel(); renderBar(); };
      bar.querySelector('#bO').onclick = () => { sel.o = (sel.o + 1) % 4; A.sfx.click(); rebuildModel(); renderBar(); };
      bar.querySelector('#bA').onclick = () => { sel.a = (sel.a + 1) % 4; A.sfx.click(); rebuildModel(); renderBar(); };
      bar.querySelector('#bW').onclick = () => {
        if (rated) { round++; nextRound(); return; }
        walking = true; walkZ = -5; rated = true;
        const tags = [HATS[sel.h].tag, OUTFITS[sel.o].tag, ACCS[sel.a].tag];
        const hits = tags.filter(t => theme.want.includes(t)).length;
        const st = Math.min(5, 1 + hits + (hits === 3 ? 1 : 0));
        starsTotal += st; sh.updateScore(starsTotal); sh.setStat1(starsTotal);
        ctx3.burst(0, 2.5, 4, 0xffd166, 22); A.sfx[st >= 4 ? 'win' : 'coin']();
        banner.textContent = `${'⭐'.repeat(st)} (${st}/5 STARS!) — ${st === 5 ? '1ST PLACE RUNWAY ICON!' : 'Fabulous 3D Walk!'}`;
        renderBar();
      };
    }
    function nextRound() { theme = A.pick(THEMES); sel = { h: 1, o: 3, a: 1 }; walking = false; rated = false; walkZ = 0; sh.setStat3(round); rebuildModel(); renderBar(); }
    function reset() { round = 1; starsTotal = 0; sh.setStat1(0); nextRound(); }
    sh.onRestart = reset; reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { modelGrp.position.set(0, 0, 2.5); modelGrp.rotation.y = 0.35; camera.position.set(2.4, 3.6, 8.8); camera.lookAt(0, 1.8, 1.5); return; }
      if (walking) { walkZ = Math.min(5.5, walkZ + 4.5 * dt); modelGrp.position.z = walkZ; modelGrp.rotation.y = walkZ >= 5.4 ? Math.sin(t * 2) * 0.6 : 0; R.animateAvatar(modelGrp.userData.av, dt, walkZ < 5.4, 9); }
      else { modelGrp.position.z = 0; modelGrp.rotation.y = t * 0.9; R.animateAvatar(modelGrp.userData.av, dt, false); }
      camera.position.set(0, 3.8, 10.5); camera.lookAt(0, 1.6, modelGrp.position.z * 0.4);
    });
  });

  // =========================================================================
  // 4. DOORS: HOTEL 100 3D (doors_hotel)
  // =========================================================================
  A.register('doors_hotel', () => {
    const sh = A.createShell({
      id: 'doors_hotel', title: 'DOORS: Hotel 100 3D', genre: '3D ROBLOX HORROR',
      stat1Label: 'DOOR', stat2Label: 'BEST', stat3Label: 'GOLD',
      hint: 'Click the 3D Door (or W/Space) to Advance • Lights Flicker? Press E to HIDE in 3D Wardrobe • Click 3D Screech fast!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#090605', skyMid: '#180f0c', skyBot: '#120a08', bg: 0x0d0806, fogDensity: 0.04, fov: 56, hemiInt: 0.5, sunInt: 0.65 });
    const { scene, camera } = ctx3;
    const banner = ctx3.makeBanner('Open Door 001... Watch for flickering hotel lights!');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="dOpen" class="dom-btn primary">🚪 Open Next Door (W)</button><button id="dHide" class="dom-btn">🪵 Hide Wardrobe (E)</button>`;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 24), R.mat(0x4a161b, 0.55)); floor.position.set(0, -0.2, -4); floor.receiveShadow = true; scene.add(floor);
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 22), R.mat(0x991b1b, 0.7)); runner.position.set(0, 0.02, -4); scene.add(runner);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 24), R.mat(0x1f1612, 0.8)); ceil.position.set(0, 6.2, -4); scene.add(ceil);
    [-5, 5].forEach(x => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.4, 24), R.mat(0x3a241b, 0.7)); wall.position.set(x, 3, -4); scene.add(wall);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 24), R.mat(0x854d0e, 0.4, 0.4)); trim.position.set(x, 2.2, -4); scene.add(trim);
    });
    const lamp = new THREE.PointLight(0xffb86c, 2.8, 24); lamp.position.set(0, 5.2, -3); scene.add(lamp);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.4), R.neonMat(0xffd166, 1.4)); lampBulb.position.set(0, 5.6, -3); scene.add(lampBulb);

    // Detailed 3D Panel Door with live Number Plaque
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.0, 0.34), R.mat(0x63361e, 0.4)); doorMesh.position.set(0, 2.5, -10); scene.add(doorMesh);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.9, 5.3, 0.22), R.mat(0x2e180c, 0.5)); frame.position.set(0, 2.65, -10.1); scene.add(frame);
    const plaqueMat = new THREE.MeshStandardMaterial({ map: R.makeTextPlaqueTex('001'), roughness: 0.25, metalness: 0.6 });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.66, 0.38), plaqueMat); plaque.position.set(0, 3.7, -9.96); scene.add(plaque);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.2), R.mat(0xfde047, 0.15, 0.95)); knob.position.set(1.15, 2.2, -9.76); scene.add(knob);

    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.7, 2.7), R.mat(0x4a2715, 0.5)); wardrobe.position.set(-3.9, 2.35, -1.8); scene.add(wardrobe);
    const rushMesh = new THREE.Group();
    const rCore = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8), R.mat(0x09090b, 0.2, 0.3, 0xff2244, 0.9));
    rushMesh.add(rCore, R.makeSprite('😱', 3.5)); rushMesh.visible = false; scene.add(rushMesh);
    const screechMesh = new THREE.Group();
    screechMesh.add(new THREE.Mesh(new THREE.SphereGeometry(0.95), R.mat(0x09090b, 0.3, 0.2, 0xa855f7, 0.8)), R.makeSprite('👀', 2.2));
    screechMesh.visible = false; scene.add(screechMesh);

    let door = 1, gold = 0, hiding = false, flicker = 0, rushT = 0, screechT = 0, walkAnim = 0, over = false;
    function setPlaque(n) { plaqueMat.map = R.makeTextPlaqueTex(String(n).padStart(3, '0')); plaqueMat.needsUpdate = true; }
    function reset() {
      door = ctx3.IS_COVER ? 50 : 1; gold = 0; hiding = false; flicker = 0; rushT = 0; screechT = 0; walkAnim = 0; over = false;
      setPlaque(door);
      rushMesh.visible = ctx3.IS_COVER; rushMesh.position.set(1.6, 2.6, -5.8);
      screechMesh.visible = false; sh.setStat1(String(door).padStart(3, '0')); sh.setStat3('0');
      banner.textContent = 'Open Door 001... Watch for flickering lights!';
    }
    sh.onRestart = reset;
    function openDoor() {
      if (over || hiding || rushT > 0) return;
      door++; gold += A.randInt(5, 22); walkAnim = 0.4; setPlaque(door);
      sh.updateScore(door); sh.setStat1(String(door).padStart(3, '0')); sh.setStat3(gold); A.sfx.click();
      if (door >= 100) { over = true; A.sfx.win(); sh.showOverlay('ESCAPED DOOR 100!', `Survived the 3D Hotel with ${gold} Gold!`, '▶ Enter Again', reset, 'DOORS 3D'); return; }
      const r = Math.random();
      if (r < 0.25) { flicker = 2.4; rushT = 2.4; rushMesh.visible = true; rushMesh.position.set(0, 2.5, -24); banner.textContent = '⚠️ LIGHTS FLICKERING! PRESS E TO HIDE IN WARDROBE!'; A.sfx.lose(); }
      else if (r < 0.45) { screechT = 2.2; screechMesh.visible = true; screechMesh.position.set(A.rand(-2.2, 2.2), A.rand(1.8, 3.8), -4.5); banner.textContent = '👁️ "PSST!" CLICK 3D SCREECH BEFORE IT BITES!'; A.sfx.pop(300); }
      else { banner.textContent = `Entered 3D Room ${String(door).padStart(3, '0')} — Found Gold!`; }
    }
    function toggleHide() { if (over) return; hiding = !hiding; A.sfx.click(); banner.textContent = hiding ? 'Hiding safely inside the 3D Wardrobe...' : 'Stepped back into the hallway.'; }
    bar.querySelector('#dOpen').onclick = openDoor; bar.querySelector('#dHide').onclick = toggleHide;
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') { e.preventDefault(); openDoor(); } if (e.code === 'KeyE') toggleHide(); });
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      if (screechT > 0 && ctx3.rayObjects(e, [screechMesh]).length) { screechT = 0; screechMesh.visible = false; gold += 35; sh.setStat3(gold); banner.textContent = 'Scared Screech away! +35 Gold!'; A.sfx.coin(); return; }
      if (ctx3.rayObjects(e, [wardrobe]).length) { toggleHide(); return; }
      if (ctx3.rayObjects(e, [doorMesh]).length) { openDoor(); }
    });
    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(-0.6, 2.7, 2.0); camera.lookAt(0.2, 2.6, -10); return; }
      if (!over) {
        if (walkAnim > 0) walkAnim = Math.max(0, walkAnim - dt);
        if (flicker > 0) flicker -= dt;
        lamp.intensity = (flicker > 0 && Math.sin(t * 48) > 0) ? 0.12 : 2.8;
        if (rushT > 0) {
          rushT -= dt; if (rushT < 0.7) rushMesh.position.z += 42 * dt;
          if (rushT <= 0) { rushMesh.visible = false; if (!hiding) { over = true; A.sfx.boom(); sh.showOverlay('DIED TO RUSH!', `Reached Door ${String(door).padStart(3, '0')}`, '▶ Retry', reset, 'DOORS 3D'); } else { banner.textContent = 'PHEW! Rush zoomed past! Press E to exit Wardrobe.'; A.sfx.win(); } }
        }
        if (screechT > 0) { screechT -= dt; screechMesh.rotation.y = t * 5; if (screechT <= 0) { screechMesh.visible = false; over = true; A.sfx.boom(); sh.showOverlay('BITTEN BY SCREECH!', `Reached Door ${String(door).padStart(3, '0')}`, '▶ Retry', reset, 'DOORS 3D'); } }
      }
      const tp = hiding ? new THREE.Vector3(-3.3, 2.5, -1.8) : new THREE.Vector3(0, 2.6 + Math.sin(walkAnim * 16) * 0.14, 2.2 - walkAnim * 5);
      camera.position.lerp(tp, 10 * dt); camera.lookAt(hiding ? 2 : 0, 2.4, hiding ? -3 : -10);
    });
  });

  // =========================================================================
  // 5. MURDER MYSTERY X 3D (murder_mystery_x)
  // =========================================================================
  A.register('murder_mystery_x', () => {
    const sh = A.createShell({
      id: 'murder_mystery_x', title: 'Murder Mystery X 3D', genre: '3D ROBLOX MM2',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'ROLE',
      hint: 'WASD Move 3D Sheriff • Watch which 3D Suspect pulls a glowing Red Knife & Click them to Fire!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#0d061f', skyMid: '#241047', skyBot: '#381540', bg: 0x160c29, fov: 46 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(36, 26, '#23163b', '#322052');
    [[-13,-9],[13,-9],[-13,9],[13,9]].forEach(([x,z]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 7, 14), R.mat(0x475569, 0.3, 0.3));
      col.position.set(x, 3.5, z); col.castShadow = true; scene.add(col);
    });
    const banner = ctx3.makeBanner('Spot which 3D suspect flashes the glowing Red Knife & click to snipe them!');
    const dyn = new THREE.Group(); scene.add(dyn);
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { crown: true, glow: true }); scene.add(player);

    let keys = {}, npcs = [], coins = [], bullets = [], score = 0, round = 1, over = false;
    function startRound() {
      ctx3.clearGroup(dyn); bullets = []; npcs = []; coins = []; over = false;
      player.position.set(ctx3.IS_COVER ? -4.5 : -10, 0, ctx3.IS_COVER ? 2 : 0); player.rotation.y = 1.1;
      sh.setStat3(`SHERIFF R${round}`);
      const cols = [0x38bdf8, 0xa855f7, 0xfb923c, 0x22c55e, 0xf472b6, 0xfacc15, 0xe2e8f0];
      const murd = ctx3.IS_COVER ? 1 : A.randInt(0, cols.length - 1);
      cols.forEach((c, i) => {
        const av = R.makeAvatar(c, 0x1e293b, 0xffe0bd, { evil: i === murd && ctx3.IS_COVER });
        const knife = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 0.28), R.neonMat(0xff2244, 1.4));
        knife.position.set(0.85, 1.6, 0.7); knife.rotation.x = Math.PI * 0.4; knife.visible = ctx3.IS_COVER && i === murd; av.add(knife);
        av.position.set(ctx3.IS_COVER ? (i === murd ? 3.5 : -8 + i * 3) : A.rand(-6, 13), 0, ctx3.IS_COVER ? (i === murd ? -1 : -5 + (i % 3) * 4.5) : A.rand(-9, 9));
        av.rotation.y = -0.8; dyn.add(av);
        npcs.push({ av, knife, vx: A.rand(-4, 4), vz: A.rand(-4, 4), murd: i === murd, alive: true, knifeT: 0, cd: A.rand(2.0, 4.2) });
      });
      for (let i = 0; i < 6; i++) {
        const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.18, 16), R.neonMat(0xffd166, 0.9));
        cm.rotation.x = Math.PI / 2; cm.position.set(A.rand(-11, 11), 0.95, A.rand(-8, 8)); dyn.add(cm); coins.push(cm);
      }
    }
    function reset() { score = 0; round = 1; sh.setStat1(0); startRound(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const pt = ctx3.rayGround(e, 1.2); if (!pt) return;
      const a = Math.atan2(pt.x - player.position.x, pt.z - player.position.z);
      const bm = new THREE.Mesh(new THREE.SphereGeometry(0.32), R.neonMat(0xffd166, 1.4));
      bm.position.set(player.position.x, 1.5, player.position.z); dyn.add(bm);
      bullets.push({ mesh: bm, vx: Math.sin(a) * 34, vz: Math.cos(a) * 34 }); A.sfx.laser();
    });
    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(-1, 8.5, 13.5); camera.lookAt(0, 1.4, -1); return; }
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 11.5 * dt, -15.5, 15.5); player.position.z = A.clamp(player.position.z + (mz / l) * 11.5 * dt, -11.5, 11.5); player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        for (let i = coins.length - 1; i >= 0; i--) {
          coins[i].rotation.z = t * 3;
          if (Math.hypot(player.position.x - coins[i].position.x, player.position.z - coins[i].position.z) < 1.8) {
            ctx3.burst(coins[i].position.x, 1, coins[i].position.z, 0xffd166, 10); score += 40; sh.updateScore(score); A.sfx.coin(); dyn.remove(coins[i]); coins.splice(i, 1);
          }
        }
        npcs.forEach(n => {
          if (!n.alive) return;
          if (n.knifeT > 0) { n.knifeT -= dt; n.knife.visible = n.knifeT > 0; }
          if (n.murd) {
            n.cd -= dt;
            if (n.cd <= 0) { n.knifeT = 1.3; n.knife.visible = true; n.cd = A.rand(2.0, 3.6); const v = npcs.find(o => o.alive && !o.murd && o.av.position.distanceTo(n.av.position) < 4.5); if (v) { v.alive = false; v.av.rotation.z = Math.PI / 2; v.av.position.y = 0.4; A.sfx.lose(); } }
            if (n.knifeT > 0 && n.av.position.distanceTo(player.position) < 1.8) { over = true; A.sfx.boom(); sh.showOverlay('ELIMINATED!', `Score: ${score}`, '▶ New Round', reset, 'MM2 3D'); }
          }
          n.av.position.x += n.vx * dt; n.av.position.z += n.vz * dt;
          if (Math.abs(n.av.position.x) > 14) n.vx *= -1; if (Math.abs(n.av.position.z) > 10) n.vz *= -1;
          n.av.rotation.y = Math.atan2(n.vx, n.vz); R.animateAvatar(n.av, dt, true, 8);
        });
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i]; b.mesh.position.x += b.vx * dt; b.mesh.position.z += b.vz * dt;
          let hit = false;
          for (const n of npcs) {
            if (n.alive && Math.hypot(b.mesh.position.x - n.av.position.x, b.mesh.position.z - n.av.position.z) < 1.4) {
              hit = true;
              if (n.murd) { ctx3.burst(n.av.position.x, 1.8, n.av.position.z, 0x00e08a, 20); score += 300 + round * 100; round++; sh.updateScore(score); A.sfx.win(); over = true; sh.showOverlay('MURDERER CAUGHT! 🤠', `3D Sheriff Victory! Score: ${score}`, '▶ Next Mansion', startRound, 'VICTORY'); }
              else { over = true; A.sfx.lose(); sh.showOverlay('WRONG SUSPECT!', 'Wait to see who pulls the glowing Red Knife!', '▶ Retry', reset, 'MM2 3D'); }
              break;
            }
          }
          if (hit || Math.abs(b.mesh.position.x) > 18 || Math.abs(b.mesh.position.z) > 14) { dyn.remove(b.mesh); bullets.splice(i, 1); }
        }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.45, 19, player.position.z * 0.45 + 17), 5 * dt);
      camera.lookAt(player.position.x * 0.35, 1, player.position.z * 0.35);
    });
  });

  // =========================================================================
  // 6. BLADE BALL NEON 3D (blade_ball_neon)
  // =========================================================================
  A.register('blade_ball_neon', () => {
    const sh = A.createShell({
      id: 'blade_ball_neon', title: 'Blade Ball Neon 3D', genre: '3D ROBLOX PARRY ARENA',
      stat1Label: 'PARRIES', stat2Label: 'BEST', stat3Label: 'BALL SPD',
      hint: 'WASD Move 3D Cyber Fighter • When the 3D Plasma Ball turns RED, Press F / Space / Click right before impact to PARRY!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#040514', skyMid: '#130b36', skyBot: '#290d4a', nebula: 'rgba(255,59,92,0.32)', bg: 0x09081f, fov: 46 });
    const { scene, camera } = ctx3;
    const arena = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.8, 0.9, 44), new THREE.MeshStandardMaterial({ map: R.makeStudTex('#0f162e', '#1a274d', 12, 12), roughness: 0.22, metalness: 0.45 }));
    arena.position.y = -0.45; arena.receiveShadow = true; scene.add(arena);
    const edgeRing = new THREE.Mesh(new THREE.TorusGeometry(14.6, 0.26, 12, 48), R.neonMat(0x38e8ff, 1.3));
    edgeRing.rotation.x = Math.PI / 2; edgeRing.position.y = 0.06; scene.add(edgeRing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.5, 1.1), R.mat(0x1e293b, 0.3, 0.5, 0x38e8ff, 0.25));
      pil.position.set(Math.cos(a) * 15.4, 2.8, Math.sin(a) * 15.4); scene.add(pil);
    }

    const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 22), R.neonMat(0xff2244, 1.5));
    ballMesh.position.set(0, 1.9, 0); scene.add(ballMesh);
    const ballLight = new THREE.PointLight(0xff2244, 3.2, 16); ballMesh.add(ballLight);
    const slashArc = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.18, 10, 28), R.neonMat(0x38e8ff, 1.5));
    slashArc.rotation.x = Math.PI / 2; slashArc.visible = false; scene.add(slashArc);
    const lockHalo = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.12, 8, 28), R.neonMat(0xff2244, 1.5));
    lockHalo.rotation.x = Math.PI / 2; scene.add(lockHalo);

    const fighterGrp = new THREE.Group(); scene.add(fighterGrp);
    let keys = {}, players = [], ball = { spd: 14, tgt: 0 }, parries = 0, slashT = 0, cd = 0, over = false;
    function reset() {
      ctx3.clearGroup(fighterGrp);
      const defs = [
        { x: 0, z: 7.5, col: 0x38e8ff, you: true, skill: 1 },
        { x: -7.5, z: -4.5, col: 0xff4d94, you: false, skill: 0.82 },
        { x: 7.5, z: -4.5, col: 0xffd166, you: false, skill: 0.86 },
        { x: 0, z: -8.5, col: 0xa855f7, you: false, skill: 0.9 },
      ];
      players = defs.map(d => {
        const av = R.makeAvatar(d.col, 0x0f172a, 0xffe0bd, { sword: d.col, glow: true });
        av.position.set(d.x, 0, d.z); av.rotation.y = Math.atan2(-d.x, -d.z); fighterGrp.add(av);
        return { av, alive: true, you: d.you, skill: d.skill };
      });
      ballMesh.position.set(0, 1.9, ctx3.IS_COVER ? 3.2 : 0); ball = { spd: 13.5, tgt: 0 };
      slashArc.visible = ctx3.IS_COVER; if (ctx3.IS_COVER) slashArc.position.set(0, 1.7, 7.5);
      lockHalo.position.set(0, 0.18, 7.5);
      parries = 0; slashT = 0; cd = 0; over = false; sh.setStat1(0); sh.setStat3('260');
    }
    sh.onRestart = reset;

    function parry() {
      if (over || cd > 0) return;
      slashT = 0.22; cd = 0.36; slashArc.visible = true;
      const p = players[0].av; slashArc.position.set(p.position.x, 1.6, p.position.z);
      if (ball.tgt === 0 && Math.hypot(ballMesh.position.x - p.position.x, ballMesh.position.z - p.position.z) < 5.8) {
        parries++; ball.spd = Math.min(44, ball.spd + 2.2); ctx3.burst(ballMesh.position.x, 1.9, ballMesh.position.z, 0x38e8ff, 18);
        const others = players.map((_, i) => i).filter(i => i > 0 && players[i].alive);
        ball.tgt = others.length ? A.pick(others) : 0; cd = 0.08;
        sh.updateScore(parries); sh.setStat3(Math.round(ball.spd * 20)); A.sfx.coin();
      } else { A.sfx.click(); }
    }
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyF' || e.code === 'Space') { e.preventDefault(); parry(); } });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', parry);

    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(5.5, 9.5, 16.5); camera.lookAt(0, 1.8, 1); return; }
      if (!over) {
        if (slashT > 0) { slashT -= dt; slashArc.scale.setScalar(1 + (0.22 - slashT) * 2.5); if (slashT <= 0) slashArc.visible = false; }
        if (cd > 0) cd -= dt;
        const p = players[0].av;
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) {
          const l = Math.hypot(mx, mz); p.position.x += (mx / l) * 12 * dt; p.position.z += (mz / l) * 12 * dt;
          const d = Math.hypot(p.position.x, p.position.z); if (d > 13) { p.position.x *= 13 / d; p.position.z *= 13 / d; }
          p.rotation.y = Math.atan2(mx, mz);
        }
        R.animateAvatar(p, dt, !!(mx || mz));
        players.slice(1).forEach((b, i) => {
          if (!b.alive) return;
          const ang = t * 0.7 + i * 2.1; b.av.position.x += Math.cos(ang) * 4.2 * dt; b.av.position.z += Math.sin(ang * 1.2) * 3.8 * dt;
          const d = Math.hypot(b.av.position.x, b.av.position.z); if (d > 12) { b.av.position.x *= 12 / d; b.av.position.z *= 12 / d; }
          b.av.rotation.y = Math.atan2(ballMesh.position.x - b.av.position.x, ballMesh.position.z - b.av.position.z); R.animateAvatar(b.av, dt, true, 8);
        });
        const tgt = players[ball.tgt];
        if (tgt && tgt.alive) {
          lockHalo.position.set(tgt.av.position.x, 0.2, tgt.av.position.z);
          const red = ball.tgt === 0;
          ballMesh.material.color.setHex(red ? 0xff2244 : 0xffffff); ballMesh.material.emissive.setHex(red ? 0xff2244 : 0x38e8ff); ballLight.color.setHex(red ? 0xff2244 : 0x38e8ff);
          const dx = tgt.av.position.x - ballMesh.position.x, dz = tgt.av.position.z - ballMesh.position.z;
          const dist = Math.hypot(dx, dz) || 1;
          ballMesh.position.x += (dx / dist) * ball.spd * dt; ballMesh.position.z += (dz / dist) * ball.spd * dt;
          if (!tgt.you && dist < 2.1) {
            if (Math.random() < tgt.skill - (ball.spd - 13.5) * 0.012) {
              ball.spd = Math.min(44, ball.spd + 1.6); ctx3.burst(ballMesh.position.x, 1.9, ballMesh.position.z, 0xffd166, 12);
              sh.setStat3(Math.round(ball.spd * 20)); A.sfx.bounce(540);
              const al = players.map((_, i) => i).filter(i => i !== ball.tgt && players[i].alive); ball.tgt = al.length ? A.pick(al) : 0;
            } else {
              tgt.alive = false; tgt.av.visible = false; ctx3.burst(tgt.av.position.x, 1.5, tgt.av.position.z, 0xff3b5c, 22); A.sfx.boom();
              const al = players.map((_, i) => i).filter(i => players[i].alive);
              if (al.length === 1 && al[0] === 0) { over = true; parries += 10; sh.updateScore(parries); A.sfx.win(); sh.showOverlay('3D ARENA CHAMPION! ⚔️', `Score: ${parries}`, '▶ Rematch', reset, 'BLADE BALL 3D'); }
              else { ball.tgt = 0; ball.spd = 14.5; }
            }
          } else if (tgt.you && dist < 1.35) { over = true; A.sfx.boom(); sh.updateScore(parries); sh.showOverlay('ELIMINATED!', `Parries: ${parries}`, '▶ Retry', reset, 'BLADE BALL 3D'); }
        }
      }
      camera.position.set(0, 16.5, 19.5); camera.lookAt(0, 1, 0);
    });
  });

  // =========================================================================
  // 7. BLOX FRUITS ARENA 3D (blox_fruits_sea)
  // =========================================================================
  A.register('blox_fruits_sea', () => {
    const sh = A.createShell({
      id: 'blox_fruits_sea', title: 'Blox Fruits Arena 3D', genre: '3D ROBLOX FRUIT RPG',
      stat1Label: 'BOUNTY', stat2Label: 'BEST', stat3Label: 'FRUIT',
      hint: 'WASD Move on 3D Pirate Island • Click / Z Fruit Blast • X 3D AoE Ultimate • G Roll Fruit Gacha ($200)!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0284c7', skyMid: '#38bdf8', skyBot: '#fef08a', bg: 0x38bdf8, fov: 46 });
    const { scene, camera } = ctx3;
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), R.mat(0x0284c7, 0.14, 0.55));
    ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.8; scene.add(ocean);
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(16, 17.8, 1.3, 36), R.mat(0xfde68a, 0.78)); sand.position.y = -0.45; sand.receiveShadow = true; scene.add(sand);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 14.3, 0.45, 36), new THREE.MeshStandardMaterial({ map: R.makeStudTex('#16a34a', '#22c55e', 10, 10), roughness: 0.4 }));
    grass.position.y = 0.25; grass.receiveShadow = true; scene.add(grass);
    [[-9.5,-8],[9.5,-8],[-9.5,8],[9.5,8]].forEach(([x,z]) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 5.2, 8), R.mat(0x78350f, 0.75)); tr.position.set(x, 2.7, z); tr.castShadow = true; scene.add(tr);
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), R.mat(0x15803d, 0.5)); lf.position.set(x, 5.3, z); scene.add(lf);
    });

    const banner = ctx3.makeBanner('Defeat 3D Bandits & Sea Bosses • Press G to Roll Mythical Dragon Fruit!');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="bfUlt" class="dom-btn primary">💥 Fruit Ultimate (X)</button><button id="bfRoll" class="dom-btn">🍎 Roll Fruit Gacha ($200) [G]</button>`;

    const FRUITS = [
      { name: 'Flame', col: 0xf97316, dmg: 2, rad: 6.5 }, { name: 'Ice', col: 0x38bdf8, dmg: 2.5, rad: 7.5 },
      { name: 'Light', col: 0xfde047, dmg: 3.5, rad: 8 }, { name: 'Dough', col: 0xf472b6, dmg: 5, rad: 9 },
      { name: 'Dragon', col: 0x00e08a, dmg: 8, rad: 11 },
    ];
    const dyn = new THREE.Group(); scene.add(dyn);
    const player = R.makeAvatar(0xf97316, 0x0f172a, 0xffe0bd, { glow: true, sword: 0xf97316 }); scene.add(player);
    const aoeMesh = new THREE.Mesh(new THREE.TorusGeometry(1, 0.25, 10, 32), R.neonMat(0xf97316, 1.4));
    aoeMesh.rotation.x = Math.PI / 2; aoeMesh.visible = false; scene.add(aoeMesh);

    let keys = {}, hp = 100, fruit = FRUITS[0], bounty = 0, beli = 180, shots = [], foes = [], aoeR = 0, spCd = 0.6, xCd = 0, over = false;
    function reset() {
      ctx3.clearGroup(dyn); shots = []; foes = []; hp = 100; fruit = ctx3.IS_COVER ? FRUITS[4] : FRUITS[0]; bounty = 0; beli = 180;
      player.position.set(ctx3.IS_COVER ? -3.5 : 0, 0.45, ctx3.IS_COVER ? 2.5 : 0); player.rotation.y = 1.2;
      aoeMesh.visible = ctx3.IS_COVER; if (ctx3.IS_COVER) { aoeMesh.position.set(-3.5, 1.2, 2.5); aoeMesh.scale.setScalar(4.8); aoeMesh.material.color.setHex(0x00e08a); aoeMesh.material.emissive.setHex(0x00e08a); }
      aoeR = 0; spCd = 0.6; xCd = 0; over = false; sh.setStat1(0); sh.setStat3(fruit.name);
      if (ctx3.IS_COVER) {
        const boss = R.makeAvatar(0xef4444, 0x1e293b, 0xffe0bd, { evil: true, crown: true, sword: 0xff2244 });
        boss.scale.setScalar(1.65); boss.position.set(4.5, 0.45, -2.5); boss.rotation.y = -1.1; dyn.add(boss);
        const fb = new THREE.Mesh(new THREE.SphereGeometry(0.85), R.neonMat(0xf97316, 1.4)); fb.position.set(0.6, 2.2, 0); dyn.add(fb);
      }
    }
    sh.onRestart = reset;
    function blast(tx, tz) {
      if (over) return;
      const a = Math.atan2(tx - player.position.x, tz - player.position.z);
      const bm = new THREE.Mesh(new THREE.SphereGeometry(0.5), R.neonMat(fruit.col, 1.3));
      bm.position.set(player.position.x, 1.8, player.position.z); dyn.add(bm);
      shots.push({ mesh: bm, vx: Math.sin(a) * 28, vz: Math.cos(a) * 28, dmg: fruit.dmg }); A.sfx.laser();
    }
    function ult() {
      if (over || xCd > 0) return;
      xCd = 4; aoeR = 1; aoeMesh.visible = true; aoeMesh.material.color.setHex(fruit.col); aoeMesh.material.emissive.setHex(fruit.col);
      aoeMesh.position.set(player.position.x, 1.1, player.position.z); ctx3.burst(player.position.x, 1.6, player.position.z, fruit.col, 22); A.sfx.boom();
      foes.forEach(f => { if (f.av.position.distanceTo(player.position) < fruit.rad) f.hp -= fruit.dmg * 2.6; });
    }
    function rollFruit() {
      if (beli < 200) { banner.textContent = `Need $200 Beli (have $${beli})!`; A.sfx.lose(); return; }
      beli -= 200; const r = Math.random();
      fruit = r < 0.15 ? FRUITS[4] : r < 0.35 ? FRUITS[3] : r < 0.6 ? FRUITS[2] : r < 0.82 ? FRUITS[1] : FRUITS[0];
      player.userData.torso.material.color.setHex(fruit.col); player.userData.torso.material.emissive.setHex(fruit.col);
      ctx3.burst(player.position.x, 2, player.position.z, fruit.col, 20);
      sh.setStat3(fruit.name); banner.textContent = `🍎 ATE ${fruit.name.toUpperCase()} FRUIT!`; A.sfx.win();
    }
    bar.querySelector('#bfUlt').onclick = ult; bar.querySelector('#bfRoll').onclick = rollFruit;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyX') ult(); if (e.code === 'KeyG') rollFruit(); if (e.code === 'KeyZ') { const f = foes[0]; blast(f ? f.av.position.x : 0, f ? f.av.position.z : -8); } });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', (e) => { const p = ctx3.rayGround(e, 0.5); if (p) blast(p.x, p.z); });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(1, 8.5, 14.5); camera.lookAt(0.5, 1.8, -0.5); return; }
      if (!over) {
        if (xCd > 0) xCd = Math.max(0, xCd - dt);
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x += (mx / l) * 11 * dt; player.position.z += (mz / l) * 11 * dt; const d = Math.hypot(player.position.x, player.position.z); if (d > 13.5) { player.position.x *= 13.5 / d; player.position.z *= 13.5 / d; } player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        spCd -= dt;
        if (spCd <= 0) {
          const boss = Math.random() < 0.2, ang = A.rand(0, 6.28);
          const av = R.makeAvatar(boss ? 0xef4444 : 0xf97316, 0x1e293b, 0xffe0bd, { evil: true, crown: boss });
          if (boss) av.scale.setScalar(1.45); av.position.set(Math.cos(ang) * 13, 0.45, Math.sin(ang) * 13); dyn.add(av);
          foes.push({ av, hp: boss ? 15 : 4, spd: boss ? 3.5 : 5.4, boss }); spCd = Math.max(0.65, 1.6 - bounty * 0.0001);
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.mesh.position.x += s.vx * dt; s.mesh.position.z += s.vz * dt;
          let hit = false;
          for (const f of foes) { if (Math.hypot(s.mesh.position.x - f.av.position.x, s.mesh.position.z - f.av.position.z) < (f.boss ? 2.0 : 1.35)) { f.hp -= s.dmg; hit = true; break; } }
          if (hit || Math.hypot(s.mesh.position.x, s.mesh.position.z) > 22) { dyn.remove(s.mesh); shots.splice(i, 1); }
        }
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i];
          if (f.hp <= 0) { ctx3.burst(f.av.position.x, 1.8, f.av.position.z, fruit.col, 16); bounty += f.boss ? 500 : 100; beli += f.boss ? 120 : 40; sh.updateScore(bounty); A.sfx.coin(); dyn.remove(f.av); foes.splice(i, 1); banner.textContent = `HP ${Math.ceil(hp)} | Beli $${beli} | Fruit: ${fruit.name} | [G] Roll ($200)`; continue; }
          const a = Math.atan2(player.position.x - f.av.position.x, player.position.z - f.av.position.z);
          f.av.position.x += Math.sin(a) * f.spd * dt; f.av.position.z += Math.cos(a) * f.spd * dt; f.av.rotation.y = a; R.animateAvatar(f.av, dt, true, 8);
          if (f.av.position.distanceTo(player.position) < 1.8) { hp -= 20 * dt; if (hp <= 0) { over = true; A.sfx.lose(); sh.showOverlay('DEFEATED AT SEA!', `Final Bounty: ${bounty.toLocaleString()}`, '▶ Respawn', reset, 'BLOX FRUITS 3D'); } }
        }
        if (aoeR > 0) { aoeR += 24 * dt; aoeMesh.scale.setScalar(aoeR); if (aoeR > fruit.rad) { aoeR = 0; aoeMesh.visible = false; } }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.5, 16.5, player.position.z * 0.5 + 17), 5 * dt);
      camera.lookAt(player.position.x * 0.4, 1, player.position.z * 0.4);
    });
  });

  // =========================================================================
  // 8. BROOKHAVEN CITY LIFE 3D (brookhaven_rp)
  // =========================================================================
  A.register('brookhaven_rp', () => {
    const sh = A.createShell({
      id: 'brookhaven_rp', title: 'Brookhaven City Life 3D', genre: '3D ROBLOX ROLEPLAY',
      stat1Label: 'RP STARS', stat2Label: 'BEST', stat3Label: 'JOB',
      hint: 'WASD Drive 3D Supercar around Brookhaven Town • Press 1–4 Switch Jobs • Drive into the Glowing Mission Beacon!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0284c7', skyMid: '#38bdf8', skyBot: '#e0f2fe', bg: 0x38bdf8, fov: 48 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(60, 60, '#16a34a', '#22c55e');
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(60, 0.16, 8), R.mat(0x1e293b, 0.55)); r1.position.y = 0.08; scene.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.16, 60), R.mat(0x1e293b, 0.55)); r2.position.y = 0.08; scene.add(r2);

    const SPOTS = [
      { name: 'DREAM MANSION', x: -14, z: -13, col: 0x38bdf8, acc: 0xffffff },
      { name: 'CITY BANK', x: 14, z: -13, col: 0xf59e0b, acc: 0xffd166 },
      { name: 'PIZZA PLACE', x: -14, z: 13, col: 0xf97316, acc: 0xff4d6d },
      { name: 'HOSPITAL', x: 14, z: 13, col: 0xf8fafc, acc: 0xff3b5c },
    ];
    SPOTS.forEach(s => { const b = R.makeBuilding(9.5, 6.2, 7.5, s.col, s.acc); b.position.set(s.x, 0, s.z); scene.add(b); });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 1.0, transparent: true, opacity: 0.32, side: THREE.DoubleSide }));
    scene.add(beacon);

    const banner = ctx3.makeBanner('Drive your 3D Supercar to DREAM MANSION!');
    const JOBS = ['🚗 Citizen', '👮 Police', '🍕 Pizza Chef', '⭐ Pop Star'];
    const JOB_COLS = [0x38e8ff, 0x2563eb, 0xf97316, 0xf472b6];
    let car = R.makeCar(JOB_COLS[0], false); scene.add(car);
    let keys = {}, spd = 0, job = 0, stars = 0, tgtIdx = 0;

    function setJob(i) {
      job = i; scene.remove(car); const pos = car.position.clone(), rot = car.rotation.y;
      car = R.makeCar(JOB_COLS[job], job === 1); car.position.copy(pos); car.rotation.y = rot; scene.add(car);
      sh.setStat3(JOBS[job]); A.sfx.click();
    }
    function syncBeacon() { const s = SPOTS[tgtIdx]; beacon.position.set(s.x * 0.65, 5.5, s.z * 0.65); banner.textContent = `Drive to glowing ${s.name} Beacon! (Keys 1–4 switch Jobs)`; }
    function reset() { car.position.set(0, 0, 5); car.rotation.y = ctx3.IS_COVER ? 2.5 : Math.PI; spd = 0; stars = 0; tgtIdx = 0; sh.setStat1(0); setJob(0); syncBeacon(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (['Digit1','Digit2','Digit3','Digit4'].includes(e.code)) setJob(Number(e.code.slice(-1)) - 1); });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(8.5, 6.2, 13.5); camera.lookAt(-2, 2.2, -3); return; }
      const gas = ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0) - ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0);
      const steer = ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0) - ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0);
      spd = A.clamp(spd + gas * 24 * dt, -9, 19); if (!gas) spd *= Math.pow(0.08, dt);
      if (Math.abs(spd) > 0.4) car.rotation.y += steer * 2.6 * dt * (spd > 0 ? 1 : -1);
      car.position.x = A.clamp(car.position.x + Math.sin(car.rotation.y) * spd * dt, -26, 26);
      car.position.z = A.clamp(car.position.z + Math.cos(car.rotation.y) * spd * dt, -26, 26);
      if (car.userData.siren) { const flip = Math.floor(t * 7) % 2 === 0; car.userData.siren[0].material.emissiveIntensity = flip ? 1.8 : 0.2; car.userData.siren[1].material.emissiveIntensity = flip ? 0.2 : 1.8; }
      beacon.rotation.y = t * 1.5;
      if (Math.hypot(car.position.x - beacon.position.x, car.position.z - beacon.position.z) < 3.6) {
        ctx3.burst(car.position.x, 1.8, car.position.z, 0xffd166, 18); stars += 50; sh.updateScore(stars); A.sfx.win();
        tgtIdx = (tgtIdx + A.randInt(1, 3)) % SPOTS.length; syncBeacon();
      }
      const camOff = new THREE.Vector3(-Math.sin(car.rotation.y) * 12, 8.2, -Math.cos(car.rotation.y) * 12);
      camera.position.lerp(car.position.clone().add(camOff), 6 * dt); camera.lookAt(car.position.x, 1.4, car.position.z);
    });
  });
})();
