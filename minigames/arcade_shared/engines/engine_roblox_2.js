(() => {
  'use strict';
  const A = window.NyezArcade;
  const R = window.Nyez3D;

  // =========================================================================
  // 1. PET HATCH SIM 99 3D (pet_simulator_99)
  // =========================================================================
  A.register('pet_simulator_99', () => {
    const sh = A.createShell({
      id: 'pet_simulator_99', title: 'Pet Hatch Sim 99 3D', genre: '3D ROBLOX PET SIM',
      stat1Label: 'COINS', stat2Label: 'BEST', stat3Label: 'PETS',
      hint: 'Click 3D Coin Piles & Giant Gold Chests to swarm with 3D Cube Pets • Click Hatch Egg (E) for HUGE & TITANIC Pets!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#e0f2fe', bg: 0x38bdf8, fov: 44 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(36, 26, '#15803d', '#22c55e');
    const banner = ctx3.makeBanner('Click 3D Coin Piles & Chests — Hatch HUGE & TITANIC 3D Cube Pets!');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="psHatch" class="dom-btn primary">🥚 Hatch 3D Egg (50) [E]</button>`;

    const eggPed = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 1.1, 24), R.mat(0x1e293b, 0.25, 0.6));
    eggPed.position.set(10.5, 0.55, -1); scene.add(eggPed);
    const bigEgg = new THREE.Mesh(new THREE.SphereGeometry(2.0, 24, 22), R.neonMat(0x00e08a, 0.6));
    bigEgg.scale.set(1, 1.32, 1); bigEgg.position.set(10.5, 3.2, -1); bigEgg.castShadow = true; scene.add(bigEgg);

    const PET_TYPES = [
      { name: 'Cube Cat', col: 0xffd166, pow: 3, icon: '🐱', sz: 1.2 },
      { name: 'Cyber Dog', col: 0x38e8ff, pow: 9, icon: '🐶', sz: 1.3 },
      { name: 'Dragon', col: 0x00e08a, pow: 28, icon: '🐉', sz: 1.5 },
      { name: 'HUGE Axolotl', col: 0xff4d94, pow: 90, icon: '🦎', sz: 2.1 },
      { name: 'TITANIC Cat', col: 0xc084fc, pow: 320, icon: '👑', sz: 2.7 },
    ];
    const dyn = new THREE.Group(); scene.add(dyn);
    let coins = 50, total = 50, eggCost = 50, pets = [], piles = [], pileMeshes = [];

    function spawnPile(forceChest = false, fx = null, fz = null) {
      const chest = forceChest || Math.random() < 0.28;
      const m = new THREE.Mesh(
        chest ? new THREE.BoxGeometry(2.6, 1.9, 2.0) : new THREE.CylinderGeometry(1.15, 1.25, 0.65, 16),
        R.mat(chest ? 0xf59e0b : 0xffd166, 0.16, 0.85, 0xffd166, 0.28)
      );
      m.position.set(fx !== null ? fx : A.rand(-11, 5), chest ? 0.95 : 0.32, fz !== null ? fz : A.rand(-7.5, 7.5));
      m.castShadow = true; dyn.add(m);
      const obj = { mesh: m, hp: chest ? 60 : 18, val: chest ? 140 : 32, chest };
      m.userData.pile = obj; pileMeshes.push(m); return obj;
    }
    function sync() {
      sh.updateScore(Math.floor(total)); sh.setStat1(Math.floor(coins).toLocaleString()); sh.setStat3(`${pets.length} Pets`);
      bar.querySelector('#psHatch').textContent = `🥚 Hatch 3D Egg (${eggCost.toLocaleString()}) [E]`;
    }
    function hatch() {
      if (coins < eggCost) { banner.textContent = `Need ${eggCost.toLocaleString()} Coins!`; A.sfx.lose(); return; }
      coins -= eggCost; eggCost = Math.floor(eggCost * 1.45);
      const r = Math.random();
      const tp = r < 0.08 ? PET_TYPES[4] : r < 0.22 ? PET_TYPES[3] : r < 0.48 ? PET_TYPES[2] : r < 0.76 ? PET_TYPES[1] : PET_TYPES[0];
      const pm = R.makeCubePet(tp.col, tp.icon, tp.sz, tp.pow >= 90); pm.position.set(8, 0, A.rand(-3, 3)); dyn.add(pm);
      ctx3.burst(10.5, 3, -1, tp.col, 20);
      pets.push({ mesh: pm, tgt: null, type: tp, ph: Math.random() * 6.28 });
      banner.textContent = `🥚 HATCHED ${tp.name.toUpperCase()} (${tp.pow} Power)!`; A.sfx.win(); sync();
    }
    function reset() {
      ctx3.clearGroup(dyn); coins = 50; total = 50; eggCost = 50; pets = []; piles = []; pileMeshes = [];
      if (ctx3.IS_COVER) {
        [4, 3, 2, 1, 0].forEach((ti, i) => {
          const tp = PET_TYPES[ti]; const pm = R.makeCubePet(tp.col, tp.icon, tp.sz, ti >= 3);
          pm.position.set(-5.5 + i * 3.1, 0, 2.5 - (i % 2) * 3.2); pm.rotation.y = 0.4; dyn.add(pm);
          pets.push({ mesh: pm, tgt: null, type: tp, ph: i });
        });
        piles.push(spawnPile(true, -2, -4), spawnPile(true, 3.5, 4.5), spawnPile(false, -6.5, -2));
      } else {
        const pm = R.makeCubePet(PET_TYPES[0].col, PET_TYPES[0].icon, PET_TYPES[0].sz, false);
        pm.position.set(-2, 0, 2); dyn.add(pm); pets.push({ mesh: pm, tgt: null, type: PET_TYPES[0], ph: 0 });
        for (let i = 0; i < 7; i++) piles.push(spawnPile());
      }
      sync();
    }
    sh.onRestart = reset;
    bar.querySelector('#psHatch').onclick = hatch;
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyE') hatch(); });
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      if (ctx3.rayObjects(e, [bigEgg]).length) { hatch(); return; }
      const hits = ctx3.rayObjects(e, pileMeshes);
      if (hits.length) { const pl = hits[0].object.userData.pile; pets.forEach(pt => pt.tgt = pl); pl.hp -= 5; A.sfx.click(); }
    });
    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(1.5, 9.5, 14.5); camera.lookAt(1, 1.8, 0); return; }
      bigEgg.rotation.y = t * 1.1; bigEgg.position.y = 3.2 + Math.sin(t * 2.5) * 0.25;
      pets.forEach(pt => {
        if (!pt.tgt || pt.tgt.hp <= 0) pt.tgt = A.pick(piles);
        const dx = pt.tgt.mesh.position.x - pt.mesh.position.x, dz = pt.tgt.mesh.position.z - pt.mesh.position.z;
        const d = Math.hypot(dx, dz) || 1;
        if (d > 1.8) { pt.mesh.position.x += (dx / d) * 8.5 * dt; pt.mesh.position.z += (dz / d) * 8.5 * dt; pt.mesh.rotation.y = Math.atan2(dx, dz); }
        else { pt.tgt.hp -= pt.type.pow * 2.2 * dt; }
        pt.mesh.position.y = Math.abs(Math.sin(t * 8 + pt.ph)) * 0.7;
      });
      for (let i = piles.length - 1; i >= 0; i--) {
        piles[i].mesh.rotation.y += dt * 1.2;
        if (piles[i].hp <= 0) {
          ctx3.burst(piles[i].mesh.position.x, 1.2, piles[i].mesh.position.z, 0xffd166, 16);
          const v = piles[i].val * Math.max(1, Math.floor(pets.length * 0.65)); coins += v; total += v; A.sfx.coin(); sync();
          dyn.remove(piles[i].mesh); pileMeshes = pileMeshes.filter(m => m !== piles[i].mesh); piles[i] = spawnPile();
        }
      }
      camera.position.set(0, 16.5, 19); camera.lookAt(0, 1, 0);
    });
  });

  // =========================================================================
  // 2. DISASTER ISLAND 3D (natural_disaster)
  // =========================================================================
  A.register('natural_disaster', () => {
    const sh = A.createShell({
      id: 'natural_disaster', title: 'Disaster Island 3D', genre: '3D ROBLOX SURVIVAL',
      stat1Label: 'SURVIVED', stat2Label: 'BEST', stat3Label: 'ALERT',
      hint: 'WASD Move • Space Jump up the 3D Watchtower • Survive 3D Meteors, Tsunami Wave, Funnel Tornado & Acid Rain!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#1e1b4b', skyMid: '#4c1d95', skyBot: '#9a3412', bg: 0x241436, fov: 48 });
    const { scene, camera } = ctx3;
    const banner = ctx3.makeBanner('Climb high for Tsunamis • Take cover under balconies for Acid Rain!');
    const PLATS = [
      { x: 0, y: 0, z: 0, w: 22, d: 18, col: 0x15803d },
      { x: -5.5, y: 2.6, z: 0, w: 6, d: 6, col: 0x475569 }, { x: 5.5, y: 2.6, z: 0, w: 6, d: 6, col: 0x475569 },
      { x: 0, y: 5.2, z: 0, w: 7, d: 6, col: 0x64748b }, { x: 0, y: 7.8, z: -2, w: 5.5, d: 4.5, col: 0x38bdf8 },
    ];
    PLATS.forEach((pl, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pl.w, 0.55, pl.d), i === 0 ? new THREE.MeshStandardMaterial({ map: R.makeStudTex('#15803d', '#22c55e', 10, 8), roughness: 0.45 }) : R.mat(pl.col, 0.45));
      m.position.set(pl.x, pl.y - 0.28, pl.z); m.receiveShadow = true; m.castShadow = true; scene.add(m);
    });
    const tsunami = new THREE.Mesh(new THREE.BoxGeometry(44, 6, 44), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.62, roughness: 0.1 }));
    tsunami.position.y = -6; scene.add(tsunami);
    const tornado = new THREE.Mesh(new THREE.ConeGeometry(3.0, 14, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.68, side: THREE.DoubleSide }));
    tornado.rotation.x = Math.PI; tornado.visible = false; scene.add(tornado);

    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { glow: true }); scene.add(player);
    const hazGrp = new THREE.Group(); scene.add(hazGrp);
    const DIS = ['☄️ 3D METEORS', '🌊 3D TSUNAMI', '🌪️ 3D TORNADO', '☣️ ACID RAIN'];
    let keys = {}, vy = 0, onG = false, disIdx = 0, roundT = 13, survived = 0, hazards = [], spT = 0.3, over = false;

    function nextDis() { ctx3.clearGroup(hazGrp); hazards = []; disIdx = A.randInt(0, 3); roundT = 13; tsunami.position.y = -5; tornado.visible = disIdx === 2; tornado.position.set(-14, 7, 0); sh.setStat3(DIS[disIdx]); }
    function reset() {
      player.position.set(ctx3.IS_COVER ? 0 : 0, ctx3.IS_COVER ? 5.2 : 0.1, ctx3.IS_COVER ? 0 : 4);
      vy = 0; onG = true; survived = 0; over = false; sh.setStat1(0); nextDis();
      if (ctx3.IS_COVER) {
        tornado.visible = true; tornado.position.set(-6.5, 7, -1); tsunami.position.y = -1.8;
        [[5,9,1],[1,11,-2],[7,6,3]].forEach(([x,y,z]) => {
          const hm = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1), R.neonMat(0xf97316, 1.3)); hm.position.set(x, y, z); hazGrp.add(hm);
        });
      }
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault(); if (e.code === 'Space' && onG && !over) { vy = 12.2; onG = false; A.sfx.pop(500); } keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(2, 11, 20); camera.lookAt(0, 4.5, 0); return; }
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 9.5 * dt, -10, 10); player.position.z = A.clamp(player.position.z + (mz / l) * 9.5 * dt, -8, 8); player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        const prevY = player.position.y; vy -= 25 * dt; player.position.y += vy * dt; onG = false;
        for (const pl of PLATS) { if (vy <= 0 && Math.abs(player.position.x - pl.x) < pl.w / 2 + 0.4 && Math.abs(player.position.z - pl.z) < pl.d / 2 + 0.4 && prevY >= pl.y - 0.15 && player.position.y <= pl.y + 0.15) { player.position.y = pl.y; vy = 0; onG = true; } }
        if (player.position.y < -3) { player.position.set(0, 1, 4); vy = 0; }
        roundT -= dt; banner.textContent = `${DIS[disIdx]} — Survive ${Math.ceil(roundT)}s!`;
        if (roundT <= 0) { survived++; sh.updateScore(survived); A.sfx.win(); nextDis(); }
        if (disIdx === 0 || disIdx === 3) {
          spT -= dt; if (spT <= 0) { const acid = disIdx === 3; const hm = new THREE.Mesh(new THREE.DodecahedronGeometry(acid ? 0.35 : 0.9), R.neonMat(acid ? 0x84cc16 : 0xf97316, 1.2)); hm.position.set(A.rand(-10, 10), 16, A.rand(-7, 7)); hazGrp.add(hm); hazards.push({ mesh: hm, spd: acid ? 11 : 13, acid }); spT = acid ? 0.16 : 0.36; }
        } else if (disIdx === 1) {
          tsunami.position.y = Math.min(0.6, tsunami.position.y + 1.6 * dt);
          if (player.position.y < tsunami.position.y + 2.8) { over = true; A.sfx.lose(); sh.showOverlay('SWEPT BY 3D TSUNAMI!', `Survived: ${survived}`, '▶ Survive Again', reset, 'DISASTER ISLAND 3D'); }
        } else if (disIdx === 2) {
          tornado.rotation.y = t * 8; tornado.position.x = Math.sin(t * 0.9) * 9; tornado.position.z = Math.cos(t * 0.7) * 5;
          if (Math.hypot(player.position.x - tornado.position.x, player.position.z - tornado.position.z) < 2.2) { over = true; A.sfx.boom(); sh.showOverlay('CAUGHT IN 3D TORNADO!', `Survived: ${survived}`, '▶ Survive Again', reset, 'DISASTER ISLAND 3D'); }
        }
        for (let i = hazards.length - 1; i >= 0; i--) {
          const h = hazards[i]; h.mesh.position.y -= h.spd * dt;
          if (h.acid && PLATS.slice(1).some(pl => Math.abs(h.mesh.position.x - pl.x) < pl.w / 2 && Math.abs(h.mesh.position.z - pl.z) < pl.d / 2 && h.mesh.position.y <= pl.y + 0.3 && h.mesh.position.y >= pl.y - 0.5)) { hazGrp.remove(h.mesh); hazards.splice(i, 1); continue; }
          if (h.mesh.position.distanceTo(player.position.clone().add(new THREE.Vector3(0, 1.2, 0))) < (h.acid ? 1.0 : 1.45)) { over = true; A.sfx.boom(); sh.showOverlay('HIT BY DISASTER!', `Survived: ${survived}`, '▶ Try Again', reset, 'DISASTER ISLAND 3D'); }
          if (h.mesh.position.y < -1) { hazGrp.remove(h.mesh); hazards.splice(i, 1); }
        }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.4, player.position.y + 10.5, 19), 5 * dt); camera.lookAt(0, 3.5, 0);
    });
  });

  // =========================================================================
  // 3. ADOPT & HATCH ISLAND 3D (adopt_me_pets)
  // =========================================================================
  A.register('adopt_me_pets', () => {
    const sh = A.createShell({
      id: 'adopt_me_pets', title: 'Adopt & Hatch Island 3D', genre: '3D ROBLOX PET CARE',
      stat1Label: 'BUCKS', stat2Label: 'BEST', stat3Label: 'NEONS',
      hint: 'Hatch 3D Royal Eggs • Complete Pet Care Tasks to evolve adorable 3D Pets into glowing 3D NEON Pets!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#7e22ce', skyMid: '#f472b6', skyBot: '#fef08a', bg: 0xf472b6, fov: 42 });
    const { scene, camera } = ctx3;
    const island = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 7.8, 1.6, 32), new THREE.MeshStandardMaterial({ map: R.makeStudTex('#16a34a', '#4ade80', 8, 8), roughness: 0.4 }));
    island.position.y = -0.8; island.receiveShadow = true; scene.add(island);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.35, 28), R.neonMat(0xff4d94, 0.65)); pad.position.y = 0.18; scene.add(pad);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.2, 12, 36, Math.PI), R.neonMat(0x38e8ff, 0.9)); arch.position.set(0, 0, -3.5); scene.add(arch);

    const banner = ctx3.makeBanner('Hatch a 3D Royal Egg ($75) & grow a glowing 3D NEON Pet!');
    const bar = ctx3.makeBottomBar();
    const petGrp = new THREE.Group(); scene.add(petGrp);
    const PETS = [
      { name: 'Golden Puppy', icon: '🐶', col: 0xffd166 }, { name: 'Kitsune Fox', icon: '🦊', col: 0xf97316 },
      { name: 'Unicorn', icon: '🦄', col: 0xff4d94 }, { name: 'Frost Dragon', icon: '🐉', col: 0x38e8ff },
    ];
    const TASKS = [{ id: 'feed', label: '🍔 Feed', pay: 35 }, { id: 'bath', label: '🛁 Bath', pay: 40 }, { id: 'sleep', label: '🛏️ Nap', pay: 35 }, { id: 'park', label: '🎡 Park', pay: 50 }];
    let bucks = 100, neons = 0, active = null, xp = 0, need = TASKS[0];

    function buildPetMesh() {
      ctx3.clearGroup(petGrp);
      if (!active) {
        const egg = new THREE.Mesh(new THREE.SphereGeometry(1.85, 24, 22), R.mat(0xffd166, 0.15, 0.65, 0xffd166, 0.35));
        egg.scale.set(1, 1.32, 1); egg.position.y = 2.5; petGrp.add(egg); return;
      }
      const pm = R.makeCubePet(active.col, active.icon, 2.2, xp >= 75);
      petGrp.add(pm); petGrp.scale.setScalar(0.85 + (xp / 100) * 0.45);
    }
    function renderBar() {
      sh.updateScore(bucks + neons * 500); sh.setStat1(`$${bucks}`); sh.setStat3(neons);
      bar.innerHTML = `<button id="amEgg" class="dom-btn primary">🥚 Hatch Egg ($75)</button>` +
        TASKS.map(t => `<button data-t="${t.id}" class="dom-btn ${active && need.id === t.id ? 'primary' : ''}">${t.label}${active && need.id === t.id ? ' ★' : ''}</button>`).join('');
      bar.querySelector('#amEgg').onclick = () => {
        if (bucks < 75) { banner.textContent = 'Need $75 Bucks!'; return; }
        bucks -= 75; active = A.pick(PETS); xp = 0; need = A.pick(TASKS);
        ctx3.burst(0, 2.5, 0, active.col, 20); banner.textContent = `🎉 Hatched 3D ${active.name}! Needs: ${need.label}`; A.sfx.win(); buildPetMesh(); renderBar();
      };
      bar.querySelectorAll('[data-t]').forEach(b => {
        b.onclick = () => {
          if (!active) return;
          const tk = TASKS.find(x => x.id === b.dataset.t);
          if (tk.id === need.id) {
            bucks += tk.pay; xp += 25; ctx3.burst(0, 2.5, 0, 0xffd166, 14); A.sfx.coin();
            if (xp >= 100) { neons++; bucks += 160; banner.textContent = `🌟 GLOWING 3D NEON ${active.name.toUpperCase()} UNLOCKED! +$160!`; A.sfx.win(); active = null; }
            else { need = A.pick(TASKS); banner.textContent = `Growth ${xp}%! Next Task: ${need.label}`; }
            buildPetMesh(); renderBar();
          } else { banner.textContent = `Your pet wants ${need.label}!`; A.sfx.click(); }
        };
      });
    }
    function reset() {
      bucks = 100; neons = 0; active = ctx3.IS_COVER ? PETS[2] : null; xp = ctx3.IS_COVER ? 100 : 0; need = A.pick(TASKS);
      buildPetMesh(); renderBar();
      if (ctx3.IS_COVER) {
        const egg = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 20), R.mat(0xffd166, 0.15, 0.65, 0xffd166, 0.35));
        egg.scale.set(1, 1.32, 1); egg.position.set(3.8, 1.9, 1); scene.add(egg);
      }
    }
    sh.onRestart = reset; reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { petGrp.rotation.y = 0.45; camera.position.set(1, 5.2, 10.5); camera.lookAt(0.5, 2.2, 0); return; }
      petGrp.rotation.y = t * 0.9; petGrp.position.y = Math.abs(Math.sin(t * 3.5)) * 0.55;
      camera.position.set(0, 6.2, 11.5); camera.lookAt(0, 2, 0);
    });
  });

  // =========================================================================
  // 4. SKY BEDWARS 3D (bedwars_sky)
  // =========================================================================
  A.register('bedwars_sky', () => {
    const sh = A.createShell({
      id: 'bedwars_sky', title: 'Sky BedWars 3D', genre: '3D ROBLOX BEDWARS',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'IRON',
      hint: 'WASD Run across 3D Sky Bridges • Click to Launch 3D Fireballs • U Upgrade Sword • Smash all 3 Red 3D Beds!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0c4a6e', skyMid: '#0284c7', skyBot: '#bae6fd', bg: 0x0284c7, fov: 48 });
    const { scene, camera } = ctx3;
    const banner = ctx3.makeBanner('Defend your 3D Cyan Bed & storm the sky bridges to smash 3 Red Beds!');
    function addBlock(x, z, w, d, col, stud = false) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.3, d), stud ? new THREE.MeshStandardMaterial({ map: R.makeStudTex(col, '#22c55e', 4, 4), roughness: 0.4 }) : R.mat(col, 0.5));
      m.position.set(x, -0.65, z); m.receiveShadow = true; scene.add(m);
    }
    addBlock(-13, 0, 8, 9.5, '#15803d', true); addBlock(0, 0, 20, 3.0, 0x64748b); addBlock(2, 0, 3.0, 17, 0x64748b);
    [-8, 0, 8].forEach(z => { addBlock(13, z, 6.8, 5.8, 0x991b1b); addBlock(7.5, z, 8, 2.5, 0x64748b); });

    const dyn = new THREE.Group(); scene.add(dyn);
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { sword: 0x38e8ff, glow: true }); scene.add(player);
    let keys = {}, iron = 20, swordLv = 1, beds = [], enemies = [], shots = [], score = 0, over = false, genT = 0;

    function makeBed3D(x, z, col) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.7, 1.4), R.neonMat(col, 0.65)); base.position.y = 0.35;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.78, 1.3), R.mat(0xffffff, 0.35)); pil.position.set(-0.7, 0.42, 0);
      g.add(base, pil); g.position.set(x, 0, z); dyn.add(g); return g;
    }
    function reset() {
      ctx3.clearGroup(dyn); player.position.set(ctx3.IS_COVER ? -4 : -11, 0, 0); player.rotation.y = Math.PI / 2;
      iron = 20; swordLv = 1; score = 0; shots = []; over = false;
      beds = [
        { x: -14.5, z: 0, own: true, alive: true, mesh: makeBed3D(-14.5, 0, 0x38e8ff) },
        { x: 14, z: -8, own: false, alive: true, mesh: makeBed3D(14, -8, 0xef4444) },
        { x: 14, z: 0, own: false, alive: true, mesh: makeBed3D(14, 0, 0xef4444) },
        { x: 14, z: 8, own: false, alive: true, mesh: makeBed3D(14, 8, 0xef4444) },
      ];
      enemies = [1, 2, 3].map(bi => {
        const av = R.makeAvatar(0xef4444, 0x1e293b, 0xffe0bd, { sword: 0xff2244, evil: true });
        av.position.set(ctx3.IS_COVER && bi === 2 ? 3.5 : 11.5, 0, beds[bi].z); av.rotation.y = -Math.PI / 2; dyn.add(av);
        return { av, hp: 4, bed: bi };
      });
      if (ctx3.IS_COVER) {
        const fb = new THREE.Mesh(new THREE.SphereGeometry(0.75), R.neonMat(0xf97316, 1.5)); fb.position.set(0, 1.8, 0); dyn.add(fb);
      }
      sh.setStat1(0); sh.setStat3('20 Iron');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyU' && iron >= 30) { iron -= 30; swordLv++; banner.textContent = `⚔️ Upgraded to Diamond Sword Lv.${swordLv}!`; A.sfx.win(); } });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    ctx3.canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const pt = ctx3.rayGround(e, 1); if (!pt) return;
      const a = Math.atan2(pt.x - player.position.x, pt.z - player.position.z);
      const fb = new THREE.Mesh(new THREE.SphereGeometry(0.48), R.neonMat(0xf97316, 1.4)); fb.position.set(player.position.x, 1.6, player.position.z); dyn.add(fb);
      shots.push({ mesh: fb, vx: Math.sin(a) * 26, vz: Math.cos(a) * 26, dmg: swordLv * 1.6 }); A.sfx.laser();
    });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(-1, 11, 16.5); camera.lookAt(1, 1, 0); return; }
      if (!over) {
        genT += dt; if (genT >= 0.8) { genT = 0; iron += 3; sh.setStat3(`${iron} Iron (U=Up)`); }
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 11 * dt, -16, 16); player.position.z = A.clamp(player.position.z + (mz / l) * 11 * dt, -10.5, 10.5); player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        beds.slice(1).forEach(b => { if (b.alive && Math.hypot(player.position.x - b.x, player.position.z - b.z) < 2.6) { b.alive = false; b.mesh.visible = false; ctx3.burst(b.x, 1, b.z, 0xff2244, 22); score += 350; sh.updateScore(score); A.sfx.boom(); } });
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.mesh.position.x += s.vx * dt; s.mesh.position.z += s.vz * dt; let hit = false;
          for (const en of enemies) { if (Math.hypot(s.mesh.position.x - en.av.position.x, s.mesh.position.z - en.av.position.z) < 1.5) { en.hp -= s.dmg; hit = true; break; } }
          if (hit || Math.abs(s.mesh.position.x) > 22) { dyn.remove(s.mesh); shots.splice(i, 1); }
        }
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          if (en.hp <= 0) { ctx3.burst(en.av.position.x, 1.5, en.av.position.z, 0xf97316, 16); score += 120; iron += 12; sh.updateScore(score); A.sfx.coin(); if (beds[en.bed].alive) { en.av.position.set(12, 0, beds[en.bed].z); en.hp = 4; } else { dyn.remove(en.av); enemies.splice(i, 1); } continue; }
          const a = Math.atan2(-14.5 - en.av.position.x, 0 - en.av.position.z);
          en.av.position.x += Math.sin(a) * 3.4 * dt; en.av.position.z += Math.cos(a) * 3.4 * dt; en.av.rotation.y = a; R.animateAvatar(en.av, dt, true, 8);
          if (Math.hypot(en.av.position.x + 14.5, en.av.position.z) < 2.0) { over = true; A.sfx.lose(); sh.showOverlay('YOUR 3D BED WAS SMASHED!', `Score: ${score}`, '▶ Queue Again', reset, 'SKY BEDWARS 3D'); }
        }
        if (enemies.length === 0 && beds.slice(1).every(b => !b.alive)) { over = true; score += 500; sh.updateScore(score); A.sfx.win(); sh.showOverlay('BEDWARS VICTORY! 🛏️', `Score: ${score}`, '▶ Play Again', reset, 'SKY BEDWARS 3D'); }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.4, 18.5, 20), 5 * dt); camera.lookAt(player.position.x * 0.3, 0.5, 0);
    });
  });

  // =========================================================================
  // 5. TOWER OF CHAOS OBBY 3D (tower_of_hell)
  // =========================================================================
  A.register('tower_of_hell', () => {
    const sh = A.createShell({
      id: 'tower_of_hell', title: 'Tower of Chaos Obby 3D', genre: '3D ROBLOX OBBY',
      stat1Label: 'HEIGHT', stat2Label: 'BEST', stat3Label: 'STAGE',
      hint: 'A/D Move • W/Space Jump & Double-Jump up the 3D Neon Obby Tower • Dodge spinning Red Kill-Beams!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#160836', skyMid: '#3b1069', skyBot: '#6b1863', nebula: 'rgba(255,77,148,0.3)', bg: 0x1b0b38, fov: 50 });
    const { scene, camera } = ctx3;
    // Translucent neon cylindrical tower walls behind platforms!
    const towerBg = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 160, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2e1065, transparent: true, opacity: 0.25, side: THREE.BackSide }));
    towerBg.position.y = 70; scene.add(towerBg);
    const dyn = new THREE.Group(); scene.add(dyn);
    const player = R.makeAvatar(0x38e8ff, 0x1e293b, 0xffd166, { glow: true, crown: true }); scene.add(player);

    let keys = {}, vy = 0, jumps = 2, plats = [], maxH = 0, over = false;
    function reset() {
      ctx3.clearGroup(dyn); plats = []; maxH = 0; over = false; vy = 0; jumps = 2;
      player.position.set(0, ctx3.IS_COVER ? 6.5 : 0.2, 0);
      const cols = [0x00e08a, 0x38e8ff, 0xff4d94, 0xffd166, 0xa855f7];
      for (let i = 0; i < 42; i++) {
        const w = i === 0 ? 14 : A.rand(4.0, 6.2);
        const x = i === 0 ? 0 : (ctx3.IS_COVER ? [-4.5, 4.2, 0, -4.8, 4.5][i % 5] : A.rand(-6.5, 6.5));
        const y = i * 3.2;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, 3.2), R.mat(cols[i % cols.length], 0.22, 0.2, cols[i % cols.length], 0.35));
        m.position.set(x, y - 0.31, 0); m.castShadow = true; m.receiveShadow = true; dyn.add(m);
        let laser = null;
        if (i > 0 && i % 3 === 0) {
          laser = new THREE.Mesh(new THREE.SphereGeometry(0.55), R.neonMat(0xff2244, 1.5));
          laser.position.set(x, y + 0.6, 0); dyn.add(laser);
        }
        plats.push({ mesh: m, w, y, mv: i > 0 && i % 3 === 0 ? A.rand(2.5, 4.5) * (i % 2 ? 1 : -1) : 0, laser, ph: A.rand(0, 6.28) });
      }
      sh.setStat1('0m'); sh.setStat3('1');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && !keys[e.code] && !over && jumps > 0) { vy = 13.4; jumps--; A.sfx.pop(520 + (2 - jumps) * 120); }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(3.5, 9.5, 16); camera.lookAt(0, 8, 0); return; }
      if (!over) {
        const dir = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        player.position.x = A.clamp(player.position.x + dir * 10.5 * dt, -9.5, 9.5);
        if (dir) player.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        R.animateAvatar(player, dt, dir !== 0);
        const prevY = player.position.y; vy -= 27 * dt; player.position.y += vy * dt;
        for (const pl of plats) {
          if (pl.mv) { pl.mesh.position.x += pl.mv * dt; if (Math.abs(pl.mesh.position.x) > 7) pl.mv *= -1; }
          if (vy <= 0 && Math.abs(player.position.x - pl.mesh.position.x) < pl.w / 2 + 0.4 && prevY >= pl.y - 0.2 && player.position.y <= pl.y + 0.25) { player.position.y = pl.y; vy = 0; jumps = 2; }
          if (pl.laser) {
            pl.laser.position.x = pl.mesh.position.x + Math.sin(t * 2.5 + pl.ph) * (pl.w * 0.45);
            if (Math.hypot(player.position.x - pl.laser.position.x, player.position.y + 1.0 - pl.laser.position.y) < 1.05) { over = true; A.sfx.boom(); sh.showOverlay('OOF! HIT 3D KILL-LASER!', `Reached ${maxH}m!`, '▶ Retry Tower', reset, 'TOWER OF CHAOS 3D'); }
          }
        }
        const curH = Math.max(0, Math.floor(player.position.y * 2));
        if (curH > maxH) { maxH = curH; sh.updateScore(maxH); sh.setStat1(`${maxH}m`); sh.setStat3(1 + Math.floor(maxH / 25)); }
        if (player.position.y < maxH / 2 - 11) { over = true; A.sfx.lose(); sh.showOverlay('FELL OFF 3D TOWER!', `Peak Height: ${maxH}m`, '▶ Climb Again', reset, 'TOWER OF CHAOS 3D'); }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.35, Math.max(5, player.position.y + 4.5), 17), 6 * dt);
      camera.lookAt(player.position.x * 0.2, Math.max(2, player.position.y + 2), 0);
    });
  });

  // =========================================================================
  // 6. FISCH CAST PRO 3D (fisch_ocean)
  // =========================================================================
  A.register('fisch_ocean', () => {
    const sh = A.createShell({
      id: 'fisch_ocean', title: 'Fisch Cast Pro 3D', genre: '3D ROBLOX FISHING',
      stat1Label: 'C$ CASH', stat2Label: 'BEST', stat3Label: 'ROD',
      hint: 'Hold Mouse / Space to keep the White Bar over the Darting Fish to reel 3D Megalodons out of the ocean!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#fde68a', bg: 0x38bdf8, fov: 46 });
    const { scene, camera } = ctx3;
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), R.mat(0x0284c7, 0.1, 0.65)); sea.rotation.x = -Math.PI / 2; scene.add(sea);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 10), R.mat(0x78350f, 0.65)); pier.position.set(0, 0.55, 8); scene.add(pier);
    const fisher = R.makeAvatar(0x38e8ff, 0x1e293b, 0xffd166, { crown: true }); fisher.position.set(0, 1.1, 5.2); fisher.rotation.y = Math.PI; scene.add(fisher);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 5.0, 8), R.neonMat(0xffd166, 0.6)); rod.position.set(0.65, 3.3, 3.9); rod.rotation.x = -0.65; scene.add(rod);
    const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.5), R.neonMat(0xff4d6d, 1.2)); bobber.position.set(0, 0.25, -2.5); scene.add(bobber);
    const bigFish = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 14), R.neonMat(0xff4d6d, 0.85)); fBody.rotation.x = Math.PI / 2;
    const fFin = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 4), R.neonMat(0x38e8ff, 0.85)); fFin.position.set(0, 1.0, 0);
    bigFish.add(fBody, fFin); bigFish.visible = false; scene.add(bigFish);

    const banner = ctx3.makeBanner('Hold Click / Space to reel 3D Fish!');
    const bar = ctx3.makeBottomBar();
    bar.style.flexDirection = 'column'; bar.style.width = '480px';
    bar.innerHTML = `<div id="fTrack" style="position:relative;width:100%;height:26px;background:#071224;border-radius:10px;border:2px solid #38e8ff;overflow:hidden"><div id="fBar" style="position:absolute;top:2px;height:18px;background:rgba(255,255,255,0.92);border-radius:6px"></div><div id="fDot" style="position:absolute;top:3px;width:16px;height:16px;border-radius:50%;background:#ff4d6d"></div></div><div style="width:100%;height:10px;background:#071224;border-radius:6px;overflow:hidden"><div id="fProg" style="height:100%;background:#00e08a;width:25%"></div></div><button id="fUp" class="dom-btn primary">🎣 Upgrade Rod (250 C$) [U]</button>`;
    const FISH = [{ name: 'Neon Bass', val: 45, spd: 1.5, col: 0x38e8ff }, { name: 'Golden Koi', val: 130, spd: 2.2, col: 0xffd166 }, { name: 'Abyssal Shark', val: 360, spd: 3.0, col: 0xa855f7 }, { name: 'MYTHIC MEGALODON', val: 1200, spd: 3.8, col: 0xff4d6d }];
    let hold = false, barX = 0.5, barV = 0, fishX = 0.5, fishTgt = 0.5, prog = 0.25, cur = FISH[0], cash = 0, rodLv = 1, state = 'reel', jumpT = 0;

    function cast() {
      const r = Math.random(); cur = r < 0.12 + rodLv * 0.04 ? FISH[3] : r < 0.36 ? FISH[2] : r < 0.72 ? FISH[1] : FISH[0];
      barX = 0.5; barV = 0; fishX = 0.5; fishTgt = A.rand(0.15, 0.85); prog = 0.25; state = 'reel'; bigFish.visible = ctx3.IS_COVER;
      banner.textContent = `HOOKED 3D ${cur.name}! Hold Click / Space!`; A.sfx.pop(600);
    }
    function upgrade() { if (cash >= rodLv * 250) { cash -= rodLv * 250; rodLv++; sh.setStat3(`Lv.${rodLv}`); bar.querySelector('#fUp').textContent = `🎣 Upgrade Rod (${rodLv * 250} C$) [U]`; A.sfx.win(); } }
    function reset() { cash = 0; rodLv = 1; sh.setStat1('0'); sh.setStat3('Lv.1'); bar.querySelector('#fUp').textContent = '🎣 Upgrade Rod (250 C$) [U]'; cast(); if (ctx3.IS_COVER) { bigFish.visible = true; bigFish.position.set(0, 2.8, -2.5); bigFish.rotation.y = 0.8; } }
    sh.onRestart = reset;
    bar.querySelector('#fUp').onclick = (e) => { e.stopPropagation(); upgrade(); };
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); hold = true; } if (e.code === 'KeyU') upgrade(); });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') hold = false; });
    ctx3.canvas.addEventListener('pointerdown', () => { hold = true; });
    window.addEventListener('pointerup', () => { hold = false; });

    reset();
    ctx3.startLoop((dt, t) => {
      if (ctx3.IS_COVER) { camera.position.set(4.5, 5.2, 11.5); camera.lookAt(0, 2.0, -1.5); return; }
      bobber.position.y = Math.sin(t * 7) * 0.22;
      if (state === 'reel') {
        barV += (hold ? 1.85 : -1.85) * dt; barV *= Math.pow(0.25, dt); barX = A.clamp(barX + barV * dt, 0.1, 0.9);
        if (Math.abs(fishX - fishTgt) < 0.04 || Math.random() < 0.015) fishTgt = A.rand(0.1, 0.9);
        fishX += Math.sign(fishTgt - fishX) * Math.min(Math.abs(fishTgt - fishX), cur.spd * 0.24 * dt);
        const bw = 0.18 + rodLv * 0.025;
        prog = A.clamp(prog + (Math.abs(fishX - barX) < bw / 2 ? 0.35 : -0.22) * dt, 0, 1);
        bobber.position.x = (fishX - 0.5) * 6;
        bar.querySelector('#fBar').style.cssText = `position:absolute;top:2px;height:18px;background:rgba(255,255,255,0.92);border-radius:6px;left:${(barX - bw / 2) * 100}%;width:${bw * 100}%`;
        bar.querySelector('#fDot').style.left = `calc(${fishX * 100}% - 8px)`;
        bar.querySelector('#fProg').style.width = `${prog * 100}%`;
        if (prog >= 1) {
          cash += cur.val; sh.updateScore(cash); sh.setStat1(cash.toLocaleString()); ctx3.burst(0, 2.2, -2.5, cur.col, 22); A.sfx.win();
          banner.textContent = `🐟 CAUGHT 3D ${cur.name}! +${cur.val} C$!`; state = 'wait'; jumpT = 1.0;
          bigFish.visible = true; fBody.material.color.setHex(cur.col); fBody.material.emissive.setHex(cur.col); setTimeout(cast, 1100);
        } else if (prog <= 0) { A.sfx.lose(); banner.textContent = `The ${cur.name} snapped the line!`; state = 'wait'; setTimeout(cast, 1000); }
      } else if (jumpT > 0) { jumpT -= dt; bigFish.position.set(0, Math.sin(jumpT * Math.PI) * 5, -2.5); bigFish.rotation.z = t * 6; }
      camera.position.set(0, 6.2, 13.5); camera.lookAt(0, 1.4, -1);
    });
  });

  // =========================================================================
  // 7. FLEE THE BEAST 3D (flee_facility)
  // =========================================================================
  A.register('flee_facility', () => {
    const sh = A.createShell({
      id: 'flee_facility', title: 'Flee the Beast 3D', genre: '3D ROBLOX ESCAPE',
      stat1Label: 'ESCAPES', stat2Label: 'BEST', stat3Label: 'COMPUTERS',
      hint: 'WASD Move 3D Survivor • Hold E next to Blue 3D Computers to Hack all 4 • Escape out the Green 3D Door!'
    });
    const ctx3 = R.createScene(sh, { skyTop: '#080b14', skyMid: '#181426', skyBot: '#29101a', bg: 0x0b0f1c, fov: 48 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(36, 24, '#111827', '#1f2937');
    const WALLS = [{ x: -5, z: -3, w: 1.5, d: 8 }, { x: 5, z: 3, w: 1.5, d: 8 }, { x: 0, z: 0, w: 6, d: 1.5 }];
    WALLS.forEach(w => { const m = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.8, w.d), R.mat(0x334155, 0.5)); m.position.set(w.x, 1.9, w.z); m.castShadow = true; scene.add(m); });
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.4, 4.8), R.neonMat(0x00e08a, 0.8)); exitDoor.position.set(16.5, 2.2, 0); scene.add(exitDoor);
    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffe0bd, { glow: true }); scene.add(player);
    const beast = R.makeAvatar(0xef4444, 0x111827, 0x7f1d1d, { evil: true, sword: 0xff2244 }); beast.scale.setScalar(1.38); scene.add(beast);
    const beastLight = new THREE.PointLight(0xff2244, 2.5, 12); beastLight.position.y = 2.5; beast.add(beastLight);
    const banner = ctx3.makeBanner('Hold E next to Blue 3D Computers to hack all 4!');
    let keys = {}, pcs = [], escapes = 0, over = false;
    const pcGrp = new THREE.Group(); scene.add(pcGrp);

    function startMap() {
      ctx3.clearGroup(pcGrp); player.position.set(ctx3.IS_COVER ? -4 : -13, 0, ctx3.IS_COVER ? 3.5 : 0); beast.position.set(ctx3.IS_COVER ? 4.5 : 13, 0, ctx3.IS_COVER ? -1.5 : 0);
      player.rotation.y = 0.8; beast.rotation.y = -1.2; over = false;
      pcs = [[-10,-7],[10,-7],[-10,7],[10,7]].map(([x,z]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 1.5), R.neonMat(0x38bdf8, 0.9)); m.position.set(x, 1.0, z); pcGrp.add(m);
        return { x, z, p: 0, mesh: m };
      });
      if (!ctx3.IS_COVER) { exitDoor.material.color.setHex(0x475569); exitDoor.material.emissive.setHex(0x475569); }
      sh.setStat3('0 / 4');
    }
    function reset() { escapes = 0; sh.setStat1(0); startMap(); }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    function hitW(x, z, r) { if (Math.abs(x) > 16 || Math.abs(z) > 10.8) return true; return WALLS.some(w => Math.abs(x - w.x) < w.w / 2 + r && Math.abs(z - w.z) < w.d / 2 + r); }
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(0, 10, 15.5); camera.lookAt(0, 1.6, 0); return; }
      if (!over) {
        const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
        const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
        if (mx || mz) { const l = Math.hypot(mx, mz); const nx = player.position.x + (mx / l) * 10 * dt, nz = player.position.z + (mz / l) * 10 * dt; if (!hitW(nx, player.position.z, 0.7)) player.position.x = nx; if (!hitW(player.position.x, nz, 0.7)) player.position.z = nz; player.rotation.y = Math.atan2(mx, mz); }
        R.animateAvatar(player, dt, !!(mx || mz));
        let done = 0;
        pcs.forEach(c => { if (c.p < 1 && keys['KeyE'] && Math.hypot(player.position.x - c.x, player.position.z - c.z) < 2.8) { c.p = Math.min(1, c.p + 0.58 * dt); if (c.p >= 1) { c.mesh.material.color.setHex(0x00e08a); c.mesh.material.emissive.setHex(0x00e08a); ctx3.burst(c.x, 1.5, c.z, 0x00e08a, 14); A.sfx.coin(); } } if (c.p >= 1) done++; });
        sh.setStat3(`${done} / 4`);
        if (done === 4) { exitDoor.material.color.setHex(0x00e08a); exitDoor.material.emissive.setHex(0x00e08a); banner.textContent = 'GREEN EXIT GATE UNLOCKED ON THE RIGHT! RUN!'; }
        const a = Math.atan2(player.position.x - beast.position.x, player.position.z - beast.position.z);
        const bx = beast.position.x + Math.sin(a) * (6.0 + escapes * 0.5) * dt, bz = beast.position.z + Math.cos(a) * (6.0 + escapes * 0.5) * dt;
        if (!hitW(bx, beast.position.z, 0.9)) beast.position.x = bx; if (!hitW(beast.position.x, bz, 0.9)) beast.position.z = bz;
        beast.rotation.y = a; R.animateAvatar(beast, dt, true, 10);
        if (beast.position.distanceTo(player.position) < 1.8) { over = true; A.sfx.boom(); sh.showOverlay('CAPTURED BY 3D BEAST!', `Escapes: ${escapes}`, '▶ Try Again', reset, 'FLEE THE BEAST 3D'); }
        if (done === 4 && player.position.x > 14.2 && Math.abs(player.position.z) < 2.6) { escapes++; sh.updateScore(escapes); A.sfx.win(); startMap(); }
      }
      camera.position.lerp(new THREE.Vector3(player.position.x * 0.45, 18, player.position.z * 0.45 + 17), 5 * dt); camera.lookAt(player.position.x * 0.35, 1, player.position.z * 0.35);
    });
  });

  // =========================================================================
  // 8. MEGA TYCOON DROPPER 3D (restaurant_tycoon)
  // =========================================================================
  A.register('restaurant_tycoon', () => {
    const sh = A.createShell({
      id: 'restaurant_tycoon', title: 'Mega Tycoon Dropper 3D', genre: '3D ROBLOX TYCOON',
      stat1Label: 'CASH', stat2Label: 'BEST', stat3Label: 'DROPPERS',
      hint: 'WASD Walk your 3D Avatar onto Glowing Green 3D Buy Pads (or Click them!) to build 3D Droppers & 2x Laser Upgraders!'
    });
    const ctx3 = R.createScene(sh, { day: true, skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#e0f2fe', bg: 0x38bdf8, fov: 46 });
    const { scene, camera } = ctx3;
    ctx3.addStudFloor(38, 26, '#13223d', '#1e345c');
    const conv = new THREE.Mesh(new THREE.BoxGeometry(26, 0.45, 3.4), R.mat(0x1e293b, 0.4)); conv.position.set(-1, 0.22, -4); scene.add(conv);
    const furnace = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 4.4), R.neonMat(0xf97316, 1.0)); furnace.position.set(13, 1.8, -4); scene.add(furnace);
    const padD = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.38, 3.2), R.neonMat(0x00e08a, 0.85)); padD.position.set(-6, 0.2, 5.5); scene.add(padD);
    const padU = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.38, 3.2), R.neonMat(0xff4d94, 0.85)); padU.position.set(6, 0.2, 5.5); scene.add(padU);

    const banner = ctx3.makeBanner('Step onto the glowing Green or Pink 3D Pads to expand your Factory!');
    const bar = ctx3.makeBottomBar();
    bar.innerHTML = `<button id="tyD" class="dom-btn primary">➕ Buy Dropper ($82)</button><button id="tyU" class="dom-btn">⚡ Buy 2x Laser ($120)</button>`;

    const player = R.makeAvatar(0x38e8ff, 0x0f172a, 0xffd166, { glow: true }); scene.add(player);
    const dyn = new THREE.Group(); scene.add(dyn);
    const cubeGrp = new THREE.Group(); scene.add(cubeGrp);
    let keys = {}, cash = 60, total = 60, droppers = 1, upgraders = 0, cubes = [], spT = 0;
    const dCost = () => Math.floor(50 * Math.pow(1.65, droppers));
    const uCost = () => Math.floor(120 * Math.pow(2.1, upgraders));

    function rebuildMachines() {
      ctx3.clearGroup(dyn);
      for (let i = 0; i < droppers; i++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.0, 2.3), R.mat(0x38bdf8, 0.22, 0.55));
        m.position.set(-12 + i * 3.0, 2.3, -4); m.castShadow = true; dyn.add(m);
      }
      for (let i = 0; i < upgraders; i++) {
        const arch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.4, 3.8), new THREE.MeshStandardMaterial({ color: [0xff4d94,0x00e08a,0xffd166,0xa855f7][i%4], emissive: [0xff4d94,0x00e08a,0xffd166,0xa855f7][i%4], emissiveIntensity: 1.0, transparent: true, opacity: 0.6 }));
        arch.position.set(1.5 + i * 2.8, 1.9, -4); dyn.add(arch);
      }
    }
    function sync() {
      sh.updateScore(Math.floor(total)); sh.setStat1(`$${Math.floor(cash).toLocaleString()}`); sh.setStat3(`${droppers}D / ${upgraders}U`);
      bar.querySelector('#tyD').textContent = droppers >= 6 ? 'Dropper MAX' : `➕ Buy Dropper ($${dCost().toLocaleString()})`;
      bar.querySelector('#tyU').textContent = upgraders >= 4 ? 'Laser MAX' : `⚡ Buy 2x Laser ($${uCost().toLocaleString()})`;
    }
    function buyD() { if (droppers < 6 && cash >= dCost()) { cash -= dCost(); droppers++; ctx3.burst(-6, 1.5, 5.5, 0x00e08a, 16); rebuildMachines(); sync(); A.sfx.win(); } }
    function buyU() { if (upgraders < 4 && cash >= uCost()) { cash -= uCost(); upgraders++; ctx3.burst(6, 1.5, 5.5, 0xff4d94, 16); rebuildMachines(); sync(); A.sfx.win(); } }
    function reset() {
      ctx3.clearGroup(cubeGrp); cubes = []; cash = 60; total = 60;
      droppers = ctx3.IS_COVER ? 5 : 1; upgraders = ctx3.IS_COVER ? 3 : 0;
      player.position.set(-2, 0, 5.5); player.rotation.y = 0.6; rebuildMachines(); sync();
      if (ctx3.IS_COVER) {
        [0x38e8ff, 0x00e08a, 0xffd166, 0xff4d94, 0xa855f7].forEach((c, i) => {
          const cm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), R.neonMat(c, 0.85)); cm.position.set(-9 + i * 4.8, 1.1, -4); cubeGrp.add(cm);
        });
      }
    }
    sh.onRestart = reset;
    bar.querySelector('#tyD').onclick = buyD; bar.querySelector('#tyU').onclick = buyU;
    window.addEventListener('keydown', (e) => { keys[e.code] = true; }); window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    reset();
    ctx3.startLoop((dt) => {
      if (ctx3.IS_COVER) { camera.position.set(1, 11.5, 16.5); camera.lookAt(0, 1.6, -1.5); return; }
      const mx = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);
      const mz = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0);
      if (mx || mz) { const l = Math.hypot(mx, mz); player.position.x = A.clamp(player.position.x + (mx / l) * 11 * dt, -15, 15); player.position.z = A.clamp(player.position.z + (mz / l) * 11 * dt, -1, 10); player.rotation.y = Math.atan2(mx, mz); }
      R.animateAvatar(player, dt, !!(mx || mz));
      if (Math.hypot(player.position.x + 6, player.position.z - 5.5) < 2.6) buyD();
      if (Math.hypot(player.position.x - 6, player.position.z - 5.5) < 2.6) buyU();
      spT -= dt;
      if (spT <= 0) { for (let i = 0; i < droppers; i++) { const cm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), R.mat(0x94a3b8, 0.2, 0.65)); cm.position.set(-12 + i * 3.0, 1.1, -4); cubeGrp.add(cm); cubes.push({ mesh: cm, val: 8 * (i + 1), upg: 0 }); } spT = 1.15; }
      for (let i = cubes.length - 1; i >= 0; i--) {
        const c = cubes[i]; c.mesh.position.x += 6.2 * dt; c.mesh.rotation.y += dt * 2;
        const gate = Math.floor((c.mesh.position.x - 1.2) / 2.8);
        if (gate >= 0 && gate < upgraders && c.upg <= gate) { c.upg = gate + 1; c.val *= 2; const col = [0x38e8ff,0x00e08a,0xffd166,0xff4d94][gate%4]; c.mesh.material.color.setHex(col); c.mesh.material.emissive.setHex(col); c.mesh.material.emissiveIntensity = 0.7; }
        if (c.mesh.position.x > 12) { cash += c.val; total += c.val; sync(); A.sfx.pop(580); cubeGrp.remove(c.mesh); cubes.splice(i, 1); }
      }
      camera.position.set(0, 16, 18); camera.lookAt(0, 1, 0);
    });
  });
})();
