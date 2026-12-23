/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Ancient Wars Beta Combat Controls + RDR2 Imperial Focus + Marengo Riding + AI
   ============================================================================ */

window.NapoleonCombat = (function () {
  let scene = null;
  let camera = null;
  let chapter = null;
  let callbacks = {};

  // Entities
  let player = null;
  let marengo = null;
  const allies = [];
  const enemies = [];
  let squadOrder = "FOLLOW"; // FOLLOW | SQUARE | CHARGE

  // Input & Camera state (Ancient Wars Beta Shift-Lock / Over-the-Shoulder style)
  const keys = {};
  let camYaw = 0;
  let camPitch = 0.28;
  let camDist = 6.8;
  let camMode = 0; // 0 = Over-the-Shoulder Combat, 1 = Wide Tactical, 2 = Close Cinematic
  let pointerLocked = false;
  let rightMouseDown = false;
  let leftMouseDown = false;
  let chargeHoldTime = 0;

  // Screen shake & hit-stop
  let shakeTime = 0;
  let shakeIntensity = 0;
  let hitStopTimer = 0;

  // Stats
  const stats = {
    kills: 0,
    parries: 0,
    artilleryCalls: 0,
    totalChaptersCleared: 0
  };

  function init(threeScene, threeCam, cb) {
    scene = threeScene;
    camera = threeCam;
    callbacks = cb || {};
  }

  function clearEntities() {
    if (player && player.mesh) scene.remove(player.mesh);
    if (marengo && marengo.mesh) scene.remove(marengo.mesh);
    allies.forEach(a => scene.remove(a.mesh));
    enemies.forEach(e => scene.remove(e.mesh));
    allies.length = 0;
    enemies.length = 0;
    player = null;
    marengo = null;
  }

  function spawnChapterEntities(ch) {
    clearEntities();
    chapter = ch;
    squadOrder = "FOLLOW";
    camYaw = 0;
    camPitch = 0.26;
    camDist = 6.8;

    // Create Napoleon
    const pMesh = NapoleonModels.createCharacter({
      role: "napoleon",
      look: ch.napoleonLook,
      weapon: ch.biome === "corsica" ? "wood_sword" : (ch.biome === "st_helena" ? "none" : "sabre"),
      coronationMantle: ch.biome === "coronation",
      scale: ch.napoleonLook === "youth" ? 0.78 : 1.0
    });

    const startZ = ch.biome === "st_helena" ? 10 : (ch.biome === "coronation" ? 18 : 22);
    const startY = NapoleonWorld.getTerrainHeight(0, startZ);
    pMesh.position.set(0, startY, startZ);
    scene.add(pMesh);

    player = {
      mesh: pMesh,
      pos: pMesh.position,
      vel: new THREE.Vector3(),
      yaw: Math.PI, // Facing north (-Z)
      hp: 100,
      maxHp: 100,
      stamina: 100,
      maxStamina: 100,
      focus: 100,
      maxFocus: 100,
      focusActive: false,
      weapon: ch.biome === "st_helena" ? 0 : 1, // 1=Sabre, 2=Pistol, 3=Spyglass/Artillery
      ammo: 1,
      reloadTimer: 0,
      artilleryCd: 0,
      attackTimer: 0,
      attackDur: 0,
      attackType: "none", // light1 | light2 | light3 | heavy | kick
      comboStep: 0,
      comboWindow: 0,
      hasHitThisSwing: false,
      blocking: false,
      blockStartTime: 0,
      dodgeTimer: 0,
      dodgeDir: new THREE.Vector3(),
      onGround: true,
      mounted: false,
      walkPhase: 0,
      hoofTimer: 0,
      crowned: false,
      rallied: false,
      memoriesVisited: new Set()
    };

    // Spawn Marengo (Napoleon's white Arabian charger) in open battlefield chapters
    if (ch.hasHorse) {
      const mMesh = NapoleonModels.createMarengo();
      const mx = 4.2, mz = startZ - 1.5;
      mMesh.position.set(mx, NapoleonWorld.getTerrainHeight(mx, mz), mz);
      mMesh.rotation.y = Math.PI;
      scene.add(mMesh);
      marengo = { mesh: mMesh, pos: mMesh.position, yaw: Math.PI, gallopPhase: 0 };
    }

    // Spawn Allied Troops (French Old Guard / Cadets / Boyhood friends)
    for (let i = 0; i < ch.alliesCount; i++) {
      spawnAlly(i, ch.alliesCount, startZ);
    }

    // Spawn Enemies (unless chapter requires an interactive trigger first like Coronation or Elba, or St. Helena epilogue)
    if (ch.objectiveType === "defeat_enemies") {
      spawnEnemyWave(ch.targetCount, -18);
    }
  }

  function spawnAlly(idx, total, startZ) {
    const spread = (idx - (total - 1) / 2) * 3.1;
    const ax = spread + (Math.random() - 0.5) * 1.2;
    const az = startZ - 5 - (idx % 2) * 2.5;
    const role = chapter.biome === "corsica" ? "ally_youth" : "ally_french";
    const mesh = NapoleonModels.createCharacter({
      role,
      weapon: chapter.biome === "corsica" ? "wood_sword" : "bayonet",
      scale: role === "ally_youth" ? 0.78 : 1.0,
      showHpBar: true,
      isAlly: true
    });
    mesh.position.set(ax, NapoleonWorld.getTerrainHeight(ax, az), az);
    mesh.rotation.y = Math.PI;
    scene.add(mesh);

    allies.push({
      mesh,
      pos: mesh.position,
      yaw: Math.PI,
      hp: 95,
      maxHp: 95,
      attackCd: Math.random() * 1.2,
      attackAnim: 0,
      walkPhase: Math.random() * 6,
      offsetX: spread,
      offsetZ: -4.5 - (idx % 2) * 2.6,
      alive: true
    });
  }

  function spawnEnemyWave(count, baseZ) {
    const maxHpMap = {
      corsican_rival: 50,
      cadet: 65,
      redcoat: 80,
      mamluk: 95,
      assassin: 78,
      austrian: 82,
      cossack: 92,
      royalist: 80
    };
    const speedMap = {
      corsican_rival: 4.5,
      cadet: 5.0,
      redcoat: 4.6,
      mamluk: 6.4,
      assassin: 5.9,
      austrian: 4.8,
      cossack: 6.6,
      royalist: 5.2
    };

    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / 6);
      const col = i % 6;
      const ex = (col - 2.5) * 4.8 + (Math.random() - 0.5) * 3.0;
      const ez = baseZ - row * 6.5 + (Math.random() - 0.5) * 3.0;
      const role = chapter.enemyType;
      const mesh = NapoleonModels.createCharacter({
        role,
        weapon: chapter.enemyWeapon,
        scale: role === "corsican_rival" ? 0.84 : 1.0,
        showHpBar: true,
        isAlly: false
      });
      mesh.position.set(ex, NapoleonWorld.getTerrainHeight(ex, ez), ez);
      scene.add(mesh);

      const maxHp = maxHpMap[role] || 75;
      enemies.push({
        mesh,
        pos: mesh.position,
        yaw: 0,
        hp: maxHp,
        maxHp,
        speed: speedMap[role] || 5.0,
        attackCd: 0.6 + Math.random() * 1.4,
        windupTimer: 0,
        swingTimer: 0,
        staggerTimer: 0,
        blocking: false,
        walkPhase: Math.random() * 6,
        alive: true,
        hitFlash: 0
      });
    }
  }

  function addShake(intensity, duration) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTime = Math.max(shakeTime, duration);
  }

  function selectWeapon(slot) {
    if (!player || !chapter || chapter.biome === "st_helena") return;
    if (slot === 2 && !chapter.hasPistol) {
      callbacks.onToast && callbacks.onToast("Flintlock Pistol unlocks in Chapter II (Brienne)!");
      return;
    }
    if (slot === 3 && !chapter.hasArtillery) {
      callbacks.onToast && callbacks.onToast("Artillery Command unlocks at the Siege of Toulon!");
      return;
    }
    player.weapon = slot;
    const rig = player.mesh.userData.rig;
    rig.sabre.visible = slot === 1;
    rig.pistol.visible = slot === 2;
    rig.spyglass.visible = slot === 3;
    const ret = NapoleonWorld.getArtilleryReticle();
    if (ret) ret.visible = slot === 3;
    callbacks.onWeaponChange && callbacks.onWeaponChange(slot);
  }

  function toggleMount() {
    if (!player || !marengo) return;
    if (!player.mounted) {
      const dist = player.pos.distanceTo(marengo.pos);
      if (dist > 7.5) {
        // Whistle Marengo right to Napoleon (like RDR2 horse whistle!)
        NapoleonAudio.playHorseWhinny();
        const dir = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
        marengo.pos.copy(player.pos).addScaledVector(dir, -2.2);
        marengo.pos.y = NapoleonWorld.getTerrainHeight(marengo.pos.x, marengo.pos.z);
        callbacks.onToast && callbacks.onToast("Marengo gallops to your side!");
      } else {
        NapoleonAudio.playHorseWhinny();
      }
      player.mounted = true;
      player.pos.x = marengo.pos.x;
      player.pos.z = marengo.pos.z;
      callbacks.onToast && callbacks.onToast("Mounted Marengo — Charge through enemy lines! (H to Dismount)");
    } else {
      player.mounted = false;
      player.pos.x += 1.6;
      player.pos.y = NapoleonWorld.getTerrainHeight(player.pos.x, player.pos.z);
      callbacks.onToast && callbacks.onToast("Dismounted Marengo");
    }
  }

  function toggleFocus() {
    if (!player || !chapter || chapter.biome === "st_helena") return;
    if (!player.focusActive && player.focus < 18) return;
    player.focusActive = !player.focusActive;
    NapoleonAudio.setSlowMoAudio(player.focusActive);
    callbacks.onFocusChange && callbacks.onFocusChange(player.focusActive);
  }

  function issueSquadOrder(order) {
    if (!chapter || chapter.alliesCount === 0) return;
    squadOrder = order;
    if (order === "CHARGE") {
      NapoleonAudio.playBugle();
      callbacks.onToast && callbacks.onToast("ORDER: EN AVANT! CHARGE! (Vive l'Empereur!)");
      // Small morale heal for allies
      allies.forEach(a => { if (a.alive) a.hp = Math.min(a.maxHp, a.hp + 15); });
    } else if (order === "SQUARE") {
      NapoleonAudio.playParry(false);
      callbacks.onToast && callbacks.onToast("ORDER: FORMEZ LES CARRÉS! (Defensive Square)");
    } else {
      callbacks.onToast && callbacks.onToast("ORDER: FOLLOW THE EMPEROR!");
    }
    callbacks.onOrderChange && callbacks.onOrderChange(order);
  }

  function triggerAttack(isHeavy) {
    if (!player || !chapter || chapter.biome === "st_helena") return;
    if (player.dodgeTimer > 0) return;

    if (player.weapon === 1) {
      // Ancient Wars Beta 3-Hit Sabre Combo + Heavy Guard-Break Cleave
      if (player.attackTimer > 0.08) return;
      const cost = isHeavy ? 22 : 11;
      if (player.stamina < cost) return;
      player.stamina -= cost;

      if (isHeavy) {
        player.attackType = "heavy";
        player.attackDur = 0.52;
        player.comboStep = 0;
      } else {
        player.comboStep = player.comboWindow > 0 ? (player.comboStep % 3) + 1 : 1;
        player.attackType = "light" + player.comboStep;
        player.attackDur = player.comboStep === 3 ? 0.42 : 0.31;
      }
      player.attackTimer = player.attackDur;
      player.comboWindow = 0.85;
      player.hasHitThisSwing = false;
      player.blocking = false;

      // Forward combat lunge
      const fwd = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
      player.vel.addScaledVector(fwd, isHeavy ? 7.5 : 4.2);

      NapoleonAudio.playSabreSwing(isHeavy);
    } else if (player.weapon === 2) {
      // Flintlock Pistol Shot
      if (player.reloadTimer > 0) return;
      firePistol();
    } else if (player.weapon === 3) {
      // French 12-Pounder Artillery Barrage!
      callArtillery();
    }
  }

  function triggerGuardBreakKick() {
    if (!player || !chapter || chapter.biome === "st_helena") return;
    if (player.attackTimer > 0 || player.stamina < 15) return;
    player.stamina -= 15;
    player.attackType = "kick";
    player.attackDur = 0.34;
    player.attackTimer = 0.34;
    player.hasHitThisSwing = false;
    NapoleonAudio.playSabreSwing(false);
  }

  function firePistol() {
    player.reloadTimer = 1.65;
    NapoleonAudio.playPistol();
    addShake(0.22, 0.16);

    const origin = player.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);

    // Muzzle flash & black powder smoke
    const muzzlePos = origin.clone().addScaledVector(camDir, 1.0);
    NapoleonWorld.spawnBlackPowderSmoke(muzzlePos, 5, 1.3);
    NapoleonWorld.spawnSparks(muzzlePos, 0xffd86b, 7);

    // Raycast-style hit detection against enemies with generous RDR2 aim-assist
    let bestEnemy = null;
    let bestDist = 42;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const toE = new THREE.Vector3().subVectors(e.pos.clone().add(new THREE.Vector3(0, 1.25, 0)), origin);
      const dist = toE.length();
      if (dist > bestDist) continue;
      const dot = toE.normalize().dot(camDir);
      if (dot > 0.965) {
        bestDist = dist;
        bestEnemy = e;
      }
    }

    const endPt = bestEnemy
      ? bestEnemy.pos.clone().add(new THREE.Vector3(0, 1.25, 0))
      : origin.clone().addScaledVector(camDir, 38);
    NapoleonWorld.spawnTracerBullet(muzzlePos, endPt);

    if (bestEnemy) {
      damageEnemy(bestEnemy, player.focusActive ? 95 : 68, true, camDir);
      callbacks.onHitMarker && callbacks.onHitMarker(true);
    }
  }

  function getArtilleryTargetPoint() {
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const origin = camera.position.clone();
    if (camDir.y >= -0.05) {
      const flat = new THREE.Vector3(camDir.x, 0, camDir.z).normalize();
      const pt = player.pos.clone().addScaledVector(flat, 22);
      pt.y = NapoleonWorld.getTerrainHeight(pt.x, pt.z);
      return pt;
    }
    const t = Math.min(48, Math.max(8, (player.pos.y - origin.y) / camDir.y));
    const pt = origin.addScaledVector(camDir, t);
    pt.y = NapoleonWorld.getTerrainHeight(pt.x, pt.z);
    return pt;
  }

  function callArtillery() {
    if (player.artilleryCd > 0) {
      callbacks.onToast && callbacks.onToast(`Artillery reloading (${player.artilleryCd.toFixed(1)}s)...`);
      return;
    }
    player.artilleryCd = 7.5;
    stats.artilleryCalls++;
    const target = getArtilleryTargetPoint();
    NapoleonAudio.playBugle();
    callbacks.onToast && callbacks.onToast("ARTILLERY BARRAGE INCOMING! FIRE THE 12-POUNDERS!");

    // Fire 3 staggered cannon shells onto target area!
    for (let s = 0; s < 3; s++) {
      const offset = new THREE.Vector3((Math.random() - 0.5) * 6, 0, (Math.random() - 0.5) * 6);
      const impactPt = target.clone().add(offset);
      impactPt.y = NapoleonWorld.getTerrainHeight(impactPt.x, impactPt.z);

      setTimeout(() => {
        if (!player) return;
        NapoleonWorld.launchArtilleryShell(impactPt, (pt) => {
          addShake(0.62, 0.35);
          enemies.forEach(e => {
            if (!e.alive) return;
            const d = e.pos.distanceTo(pt);
            if (d < 8.5) {
              const push = new THREE.Vector3().subVectors(e.pos, pt).normalize();
              damageEnemy(e, 110 * (1 - d / 10), true, push);
            }
          });
        });
      }, s * 280);
    }
  }

  function triggerDodge() {
    if (!player || player.mounted || player.dodgeTimer > 0 || player.stamina < 18) return;
    player.stamina -= 18;
    player.dodgeTimer = 0.36;
    player.blocking = false;

    const move = getMoveVector();
    if (move.lengthSq() > 0.01) {
      player.dodgeDir.copy(move).normalize();
    } else {
      player.dodgeDir.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    }
    NapoleonAudio.playSabreSwing(false);
  }

  function triggerInteract() {
    if (!player || !chapter) return;

    // 1. Coronation Altar
    if (chapter.biome === "coronation" && !player.crowned) {
      const dist = Math.hypot(player.pos.x - 0, player.pos.z - (-25));
      if (dist < 6.5) {
        player.crowned = true;
        NapoleonAudio.playVictoryFanfare();
        const rig = player.mesh.userData.rig;
        if (rig.headGroup.userData.bicorne) rig.headGroup.userData.bicorne.visible = false;
        if (rig.crownMesh) rig.crownMesh.visible = true;
        const wg = NapoleonWorld.getWorldGroup();
        if (wg.userData.displayCrown) wg.userData.displayCrown.visible = false;
        NapoleonWorld.getBeacons().forEach(b => b.visible = false);

        callbacks.onQuote && callbacks.onQuote(NAPOLEON_DATA.getQuoteById("crown_gutter"));
        callbacks.onToast && callbacks.onToast("HAIL EMPEROR NAPOLEON I! Royalist assassins ambush the cathedral!");
        // Spawn assassins behind player!
        spawnEnemyWave(chapter.targetCount, 12);
        return;
      }
    }

    // 2. Elba / Laffrey 5th Regiment Rally
    if (chapter.biome === "elba" && !player.rallied) {
      const dist = Math.hypot(player.pos.x - 0, player.pos.z - (-14));
      if (dist < 7.5) {
        player.rallied = true;
        NapoleonAudio.playBugle();
        NapoleonAudio.playVictoryFanfare();
        NapoleonWorld.getBeacons().forEach(b => b.visible = false);
        callbacks.onQuote && callbacks.onQuote(NAPOLEON_DATA.getQuoteById("kill_emperor"));
        callbacks.onToast && callbacks.onToast("THE 5TH REGIMENT JOINS YOU! 'VIVE L'EMPEREUR!' Defeat the Royalist Officers!");
        // Spawn 5 newly converted French soldiers!
        for (let i = 0; i < 5; i++) spawnAlly(i + 4, 9, -8);
        spawnEnemyWave(chapter.targetCount, -30);
        return;
      }
    }

    // 3. Saint Helena Memories (Birth to Death Epilogue)
    if (chapter.biome === "st_helena") {
      const beacons = NapoleonWorld.getBeacons();
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        if (!b.visible) continue;
        const dist = Math.hypot(player.pos.x - b.position.x, player.pos.z - b.position.z);
        if (dist < 5.5) {
          b.visible = false;
          const mIdx = b.userData.memoryIndex;
          player.memoriesVisited.add(mIdx);
          const mem = NAPOLEON_DATA.MEMORIES_ST_HELENA[mIdx];
          NapoleonAudio.playQuoteSting();
          NapoleonWorld.spawnSparks(b.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffd266, 22);
          callbacks.onQuote && callbacks.onQuote({
            text: mem.quote,
            source: mem.title,
            tag: mem.tag
          });
          if (player.memoriesVisited.size >= NAPOLEON_DATA.MEMORIES_ST_HELENA.length) {
            setTimeout(() => {
              callbacks.onChapterComplete && callbacks.onChapterComplete();
            }, 4200);
          }
          return;
        }
      }
    }

    // Otherwise E performs a Guard-Break Kick in combat!
    triggerGuardBreakKick();
  }

  function damageEnemy(enemy, amount, heavy, knockDir) {
    if (!enemy.alive) return;

    // Enemy block check (broken by heavy/kick/pistol/artillery)
    if (enemy.blocking && !heavy) {
      NapoleonAudio.playParry(false);
      NapoleonWorld.spawnSparks(enemy.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xffffff, 8);
      enemy.blocking = false;
      return;
    }

    enemy.hp -= amount;
    enemy.hitFlash = 0.16;
    enemy.staggerTimer = heavy ? 0.85 : 0.35;
    enemy.windupTimer = 0;
    enemy.blocking = false;

    if (knockDir) {
      enemy.pos.addScaledVector(knockDir, heavy ? 1.4 : 0.55);
      enemy.pos.y = NapoleonWorld.getTerrainHeight(enemy.pos.x, enemy.pos.z);
    }

    NapoleonAudio.playHit(heavy);
    NapoleonWorld.spawnSparks(enemy.pos.clone().add(new THREE.Vector3(0, 1.25, 0)), heavy ? 0xffaa33 : 0xd9362b, heavy ? 14 : 8);
    player.focus = Math.min(player.maxFocus, player.focus + (heavy ? 12 : 7));

    // Update enemy floating HP bar
    const rig = enemy.mesh.userData.rig;
    if (rig.hpBarGroup && rig.hpBarFill) {
      rig.hpBarGroup.visible = true;
      const ratio = Math.max(0.01, enemy.hp / enemy.maxHp);
      rig.hpBarFill.scale.x = ratio;
      rig.hpBarFill.position.x = -(1 - ratio) * 0.445;
    }

    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.mesh.rotation.x = -Math.PI / 2;
      enemy.mesh.position.y = NapoleonWorld.getTerrainHeight(enemy.pos.x, enemy.pos.z) + 0.18;
      if (rig.hpBarGroup) rig.hpBarGroup.visible = false;
      stats.kills++;
      addShake(0.24, 0.15);
      hitStopTimer = 0.045;
      checkChapterProgress();
    }
  }

  function damagePlayer(amount, attacker) {
    if (!player || player.dodgeTimer > 0) return; // i-frames during dodge roll!

    const now = performance.now() * 0.001;
    if (player.blocking) {
      const parryWindow = now - player.blockStartTime;
      if (parryWindow < 0.28) {
        // PERFECT PARRY! (Ancient Wars Beta signature mechanic!)
        stats.parries++;
        NapoleonAudio.playParry(true);
        hitStopTimer = 0.09;
        addShake(0.28, 0.18);
        player.stamina = Math.min(player.maxStamina, player.stamina + 24);
        player.focus = Math.min(player.maxFocus, player.focus + 22);
        NapoleonWorld.spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 1.35, 0)), 0xffe46b, 24);
        if (attacker) {
          attacker.staggerTimer = 1.6;
          attacker.windupTimer = 0;
        }
        callbacks.onToast && callbacks.onToast("PERFECT PARRY! Counter-Strike Open!");
        return;
      } else if (player.stamina >= 12) {
        // Standard Block
        player.stamina -= 12;
        NapoleonAudio.playParry(false);
        NapoleonWorld.spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xdddddd, 10);
        return;
      }
    }

    player.hp = Math.max(0, player.hp - amount);
    NapoleonAudio.playHit(false);
    addShake(0.35, 0.22);
    callbacks.onDamageFlash && callbacks.onDamageFlash();

    if (player.hp <= 0) {
      callbacks.onPlayerDefeated && callbacks.onPlayerDefeated();
    }
  }

  function checkChapterProgress() {
    if (!chapter || chapter.biome === "st_helena") return;
    if (chapter.biome === "coronation" && !player.crowned) return;
    if (chapter.biome === "elba" && !player.rallied) return;

    const aliveCount = enemies.filter(e => e.alive).length;
    const defeated = enemies.length - aliveCount;

    // Trigger mid-chapter quote halfway through!
    if (defeated === Math.ceil(enemies.length / 2) && chapter.midQuoteId && !chapter._midShown) {
      chapter._midShown = true;
      callbacks.onQuote && callbacks.onQuote(NAPOLEON_DATA.getQuoteById(chapter.midQuoteId));
    }

    if (aliveCount === 0 && enemies.length > 0) {
      stats.totalChaptersCleared++;
      NapoleonAudio.playVictoryFanfare();
      setTimeout(() => {
        callbacks.onChapterComplete && callbacks.onChapterComplete();
      }, 1500);
    }
  }

  function getMoveVector() {
    let f = 0, r = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) f += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) f -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) r += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) r -= 1;
    const v = new THREE.Vector3();
    if (f !== 0 || r !== 0) {
      // Camera-relative movement (Ancient Wars Beta / Roblox style!)
      const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
      const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
      v.addScaledVector(forward, f).addScaledVector(right, r).normalize();
    }
    return v;
  }

  function animateHumanoid(rig, walkPhase, moving, attacking, attackType, attackProg, blocking, mounted) {
    if (mounted) {
      rig.leftLeg.rotation.x = -0.75;
      rig.rightLeg.rotation.x = -0.75;
      rig.leftLeg.rotation.z = 0.35;
      rig.rightLeg.rotation.z = -0.35;
    } else {
      rig.leftLeg.rotation.z = 0;
      rig.rightLeg.rotation.z = 0;
      const stride = moving ? Math.sin(walkPhase) * 0.72 : 0;
      rig.leftLeg.rotation.x = stride;
      rig.rightLeg.rotation.x = -stride;
      rig.body.position.y = moving ? Math.abs(Math.cos(walkPhase)) * 0.08 : 0;
    }

    if (blocking) {
      rig.rightArm.rotation.set(-1.35, -0.55, 0.75);
      rig.leftArm.rotation.set(-0.8, 0.4, 0);
    } else if (attacking) {
      const s = Math.sin(attackProg * Math.PI);
      if (attackType === "light1") {
        rig.rightArm.rotation.set(-1.2, -1.2 + attackProg * 2.5, -0.5);
        rig.torso.rotation.y = -0.4 + attackProg * 0.9;
      } else if (attackType === "light2") {
        rig.rightArm.rotation.set(-1.1, 1.3 - attackProg * 2.6, 0.5);
        rig.torso.rotation.y = 0.5 - attackProg * 0.9;
      } else if (attackType === "light3" || attackType === "heavy") {
        rig.rightArm.rotation.set(-2.4 + attackProg * 2.6, 0, 0);
        rig.torso.rotation.x = s * 0.25;
      } else if (attackType === "kick") {
        rig.rightLeg.rotation.x = -s * 1.4;
      }
    } else {
      rig.torso.rotation.set(0, 0, 0);
      const armSwing = moving && !mounted ? Math.sin(walkPhase) * 0.48 : 0;
      rig.leftArm.rotation.set(-armSwing, 0, 0.06);
      rig.rightArm.rotation.set(armSwing - 0.18, 0, -0.06);
    }
  }

  function update(rawDt, elapsed) {
    if (!player || !chapter) return;

    // Hit-stop micro-freeze for juicy Ancient Wars impact
    if (hitStopTimer > 0) {
      hitStopTimer -= rawDt;
      updateCamera(rawDt);
      return;
    }

    // RDR2 Imperial Focus (Dead Eye) Time Dilation!
    let timeScale = 1.0;
    if (player.focusActive) {
      timeScale = 0.30;
      player.focus -= rawDt * 22;
      if (player.focus <= 0) {
        player.focus = 0;
        player.focusActive = false;
        NapoleonAudio.setSlowMoAudio(false);
        callbacks.onFocusChange && callbacks.onFocusChange(false);
      }
    } else {
      player.focus = Math.min(player.maxFocus, player.focus + rawDt * 2.5);
    }

    const dt = rawDt * timeScale;
    const playerDt = rawDt * (player.focusActive ? 0.58 : 1.0); // Napoleon moves faster than enemies during Imperial Focus!

    // Track charged heavy hold
    if (leftMouseDown && player.weapon === 1 && player.attackTimer <= 0) {
      chargeHoldTime += rawDt;
      if (chargeHoldTime > 0.38) {
        chargeHoldTime = 0;
        leftMouseDown = false;
        triggerAttack(true);
      }
    }

    // Cooldowns & Regen
    if (player.reloadTimer > 0) player.reloadTimer = Math.max(0, player.reloadTimer - playerDt);
    if (player.artilleryCd > 0) player.artilleryCd = Math.max(0, player.artilleryCd - rawDt);
    if (player.comboWindow > 0) player.comboWindow = Math.max(0, player.comboWindow - playerDt);

    // Stamina regen (faster near Russian campfires!)
    let stamRegen = player.blocking ? 4 : 21;
    if (chapter.biome === "russia") {
      const nearFire = NapoleonWorld.getFires().some(f => f.position.distanceTo(player.pos) < 8);
      stamRegen = nearFire ? 32 : 12;
    }
    const sprinting = (keys["ShiftLeft"] || keys["ShiftRight"]) && player.stamina > 2 && !player.blocking;
    if (!sprinting && player.attackTimer <= 0 && player.dodgeTimer <= 0) {
      player.stamina = Math.min(player.maxStamina, player.stamina + stamRegen * rawDt);
    }

    // Player Movement
    const moveVec = getMoveVector();
    let speed = chapter.biome === "st_helena" ? 3.8 : 6.4;
    if (player.mounted) speed = sprinting ? 16.5 : 10.8;
    else if (sprinting && moveVec.lengthSq() > 0.01) {
      speed = 10.2;
      player.stamina = Math.max(0, player.stamina - 16 * rawDt);
    }
    if (player.blocking) speed *= 0.45;

    if (player.dodgeTimer > 0) {
      player.dodgeTimer -= playerDt;
      player.pos.addScaledVector(player.dodgeDir, 13.5 * playerDt);
      player.mesh.userData.rig.body.rotation.x = 0.65;
    } else {
      player.mesh.userData.rig.body.rotation.x = 0;
      if (moveVec.lengthSq() > 0.001) {
        player.pos.addScaledVector(moveVec, speed * playerDt);
        const targetYaw = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetYaw - player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.yaw += diff * Math.min(1, playerDt * 12);
        player.walkPhase += playerDt * (sprinting ? 14 : 9.5);
      } else if (pointerLocked && (player.blocking || player.weapon === 2 || player.weapon === 3)) {
        // Shift-lock aiming faces camera forward!
        player.yaw = camYaw + Math.PI;
      }
    }

    // Apply momentum velocity & gravity
    player.pos.addScaledVector(player.vel, playerDt);
    player.vel.x *= Math.pow(0.08, playerDt);
    player.vel.z *= Math.pow(0.08, playerDt);

    const groundY = NapoleonWorld.getTerrainHeight(player.pos.x, player.pos.z);
    if (!player.onGround || player.vel.y > 0) {
      player.vel.y -= 24 * playerDt;
      player.pos.y += player.vel.y * playerDt;
      if (player.pos.y <= groundY) {
        player.pos.y = groundY;
        player.vel.y = 0;
        player.onGround = true;
      }
    } else {
      player.pos.y = groundY;
    }

    // Arena Bounds
    player.pos.x = Math.max(-72, Math.min(72, player.pos.x));
    player.pos.z = Math.max(-62, Math.min(62, player.pos.z));
    player.mesh.rotation.y = player.yaw;

    // Marengo Mount sync & trample attack!
    if (marengo) {
      if (player.mounted) {
        marengo.pos.set(player.pos.x, groundY, player.pos.z);
        marengo.yaw = player.yaw;
        marengo.mesh.rotation.y = marengo.yaw;
        player.mesh.position.y = groundY + 1.08;

        const moving = moveVec.lengthSq() > 0.01;
        if (moving) {
          marengo.gallopPhase += playerDt * (sprinting ? 18 : 11);
          player.hoofTimer -= playerDt;
          if (player.hoofTimer <= 0) {
            player.hoofTimer = sprinting ? 0.22 : 0.36;
            NapoleonAudio.playHoof();
          }
          // Cavalry trample damage when galloping into enemies!
          if (sprinting) {
            enemies.forEach(e => {
              if (!e.alive || e.staggerTimer > 0) return;
              if (e.pos.distanceTo(player.pos) < 2.15) {
                const push = new THREE.Vector3().subVectors(e.pos, player.pos).normalize();
                damageEnemy(e, 34, true, push);
              }
            });
          }
        }
        const mRig = marengo.mesh.userData.rig;
        const gA = moving ? Math.sin(marengo.gallopPhase) * 0.72 : 0;
        const gB = moving ? Math.sin(marengo.gallopPhase + 1.2) * 0.72 : 0;
        mRig.legs[0].rotation.x = gA;
        mRig.legs[1].rotation.x = gB;
        mRig.legs[2].rotation.x = -gB;
        mRig.legs[3].rotation.x = -gA;
        mRig.neckGroup.rotation.x = moving ? Math.sin(marengo.gallopPhase) * 0.14 : 0;
        mRig.body.position.y = 1.25 + (moving ? Math.abs(Math.sin(marengo.gallopPhase)) * 0.14 : 0);
      } else {
        marengo.mesh.userData.rig.tail.rotation.z = Math.sin(elapsed * 2.2) * 0.12;
      }
    }

    // Player Melee Hit Window
    if (player.attackTimer > 0) {
      player.attackTimer -= playerDt;
      const prog = 1 - Math.max(0, player.attackTimer) / Math.max(0.01, player.attackDur);
      if (!player.hasHitThisSwing && prog > 0.30 && prog < 0.72) {
        player.hasHitThisSwing = true;
        const range = player.mounted ? 3.8 : (player.attackType === "heavy" ? 3.4 : 2.95);
        const fwd = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
        let hitAny = false;
        enemies.forEach(e => {
          if (!e.alive) return;
          const toE = new THREE.Vector3().subVectors(e.pos, player.pos);
          const dist = toE.length();
          if (dist < range) {
            toE.normalize();
            if (toE.dot(fwd) > 0.15 || dist < 1.5) {
              const isHeavy = player.attackType === "heavy" || player.attackType === "light3" || player.attackType === "kick";
              let dmg = player.attackType === "kick" ? 18 : (player.attackType === "heavy" ? 56 : (player.attackType === "light3" ? 42 : 28));
              if (player.mounted) dmg *= 1.25;
              damageEnemy(e, dmg, isHeavy, fwd);
              hitAny = true;
            }
          }
        });
        if (hitAny) callbacks.onHitMarker && callbacks.onHitMarker(player.attackType === "heavy");
      }
    }

    // Animate Napoleon rig
    const pRig = player.mesh.userData.rig;
    const atkProg = player.attackTimer > 0 ? 1 - player.attackTimer / Math.max(0.01, player.attackDur) : 0;
    animateHumanoid(
      pRig,
      player.walkPhase,
      moveVec.lengthSq() > 0.01,
      player.attackTimer > 0,
      player.attackType,
      atkProg,
      player.blocking,
      player.mounted
    );
    if (player.weapon === 2) {
      pRig.rightArm.rotation.set(-1.45, 0, 0);
    } else if (player.weapon === 3) {
      pRig.rightArm.rotation.set(-1.85, 0.25, 0);
    }

    // Update Artillery Reticle
    const ret = NapoleonWorld.getArtilleryReticle();
    if (ret) {
      if (player.weapon === 3) {
        ret.visible = true;
        const pt = getArtilleryTargetPoint();
        ret.position.set(pt.x, pt.y + 0.16, pt.z);
        ret.rotation.z = elapsed * 1.4;
      } else {
        ret.visible = false;
      }
    }

    // Update Allies & Enemies AI
    updateAllies(dt);
    updateEnemies(dt);

    // Check nearby interactive beacons for HUD prompt
    updateInteractPrompt();

    // Update Camera
    updateCamera(rawDt);
  }

  function updateAllies(dt) {
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (!a.alive) continue;
      if (a.attackCd > 0) a.attackCd -= dt;
      if (a.attackAnim > 0) a.attackAnim -= dt;

      // Find nearest alive enemy
      let target = null, bestD = squadOrder === "CHARGE" ? 55 : (squadOrder === "SQUARE" ? 7.5 : 18);
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (!e.alive) continue;
        const d = a.pos.distanceTo(e.pos);
        if (d < bestD) { bestD = d; target = e; }
      }

      let moving = false;
      if (target) {
        const toT = new THREE.Vector3().subVectors(target.pos, a.pos);
        toT.y = 0;
        const dist = toT.length();
        a.yaw = Math.atan2(toT.x, toT.z);
        if (dist > 2.3) {
          toT.normalize();
          a.pos.addScaledVector(toT, 5.1 * dt);
          moving = true;
          a.walkPhase += dt * 9;
        } else if (a.attackCd <= 0) {
          a.attackCd = 1.25 + Math.random() * 0.5;
          a.attackAnim = 0.35;
          damageEnemy(target, squadOrder === "CHARGE" ? 20 : 14, false, toT.normalize());
        }
      } else {
        // Move to formation slot around Napoleon
        const goal = new THREE.Vector3(player.pos.x + a.offsetX, 0, player.pos.z + a.offsetZ);
        const toG = new THREE.Vector3().subVectors(goal, a.pos);
        toG.y = 0;
        if (toG.length() > 1.8) {
          toG.normalize();
          a.pos.addScaledVector(toG, 5.4 * dt);
          a.yaw = Math.atan2(toG.x, toG.z);
          moving = true;
          a.walkPhase += dt * 9;
        }
      }

      a.pos.y = NapoleonWorld.getTerrainHeight(a.pos.x, a.pos.z);
      a.mesh.rotation.y = a.yaw;
      const rig = a.mesh.userData.rig;
      animateHumanoid(rig, a.walkPhase, moving, a.attackAnim > 0, "light1", 1 - Math.max(0, a.attackAnim) / 0.35, squadOrder === "SQUARE", false);
      if (rig.hpBarGroup) rig.hpBarGroup.lookAt(camera.position);
    }
  }

  function updateEnemies(dt) {
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;

      const rig = e.mesh.userData.rig;
      if (rig.hpBarGroup && rig.hpBarGroup.visible) rig.hpBarGroup.lookAt(camera.position);

      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        rig.torso.rotation.x = -0.35;
        continue;
      }
      if (e.attackCd > 0) e.attackCd -= dt;
      if (e.swingTimer > 0) e.swingTimer -= dt;

      // Pick target: nearest alive ally or Napoleon
      let targetObj = player;
      let targetPos = player.pos;
      let bestD = e.pos.distanceTo(player.pos);
      for (let j = 0; j < allies.length; j++) {
        const a = allies[j];
        if (!a.alive) continue;
        const d = e.pos.distanceTo(a.pos);
        if (d < bestD * 0.85) {
          bestD = d;
          targetObj = a;
          targetPos = a.pos;
        }
      }

      const toT = new THREE.Vector3().subVectors(targetPos, e.pos);
      toT.y = 0;
      const dist = toT.length();
      e.yaw = Math.atan2(toT.x, toT.z);
      e.mesh.rotation.y = e.yaw;

      // Separation from sibling enemies so they don't stack
      const sep = new THREE.Vector3();
      for (let k = 0; k < enemies.length; k++) {
        if (k === i || !enemies[k].alive) continue;
        const d = e.pos.distanceTo(enemies[k].pos);
        if (d < 1.8 && d > 0.01) {
          sep.addScaledVector(new THREE.Vector3().subVectors(e.pos, enemies[k].pos).normalize(), (1.8 - d) * 2.5);
        }
      }

      let moving = false;
      if (e.windupTimer > 0) {
        // Telegraphed windup so player can execute crisp Ancient Wars Timed Parries!
        e.windupTimer -= dt;
        rig.rightArm.rotation.set(-2.3, 0, -0.4);
        if (e.windupTimer <= 0) {
          e.swingTimer = 0.34;
          e.attackCd = 1.45 + Math.random() * 0.7;
          NapoleonAudio.playSabreSwing(false);
          if (dist < 3.0) {
            if (targetObj === player) {
              damagePlayer(14, e);
            } else {
              const dmg = squadOrder === "SQUARE" ? 6 : 12;
              targetObj.hp -= dmg;
              if (targetObj.hp <= 0) {
                targetObj.alive = false;
                targetObj.mesh.rotation.x = -Math.PI / 2;
                targetObj.mesh.position.y += 0.15;
              }
            }
          }
        }
      } else if (dist > 2.4) {
        toT.normalize();
        e.pos.addScaledVector(toT, e.speed * dt);
        e.pos.addScaledVector(sep, dt);
        moving = true;
        e.walkPhase += dt * (e.speed * 1.65);
        e.blocking = false;
      } else if (e.attackCd <= 0) {
        e.windupTimer = 0.42; // Crisp parry telegraph!
        e.blocking = false;
      } else if (Math.random() < 0.02) {
        e.blocking = true;
      }

      e.pos.y = NapoleonWorld.getTerrainHeight(e.pos.x, e.pos.z);
      if (e.windupTimer <= 0) {
        animateHumanoid(rig, e.walkPhase, moving, e.swingTimer > 0, "light1", 1 - Math.max(0, e.swingTimer) / 0.34, e.blocking, false);
      }
    }
  }

  function updateInteractPrompt() {
    let promptText = "";
    const beacons = NapoleonWorld.getBeacons();
    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      if (!b.visible) continue;
      if (Math.hypot(player.pos.x - b.position.x, player.pos.z - b.position.z) < 6.5) {
        promptText = chapter.biome === "st_helena"
          ? `Press [E] to relive: ${b.userData.label}`
          : b.userData.label;
        break;
      }
    }
    callbacks.onInteractPrompt && callbacks.onInteractPrompt(promptText);
  }

  function updateCamera(rawDt) {
    if (!player) return;
    const targetDist = camMode === 1 ? 11.5 : (camMode === 2 ? 4.4 : camDist);
    const shoulderOffset = camMode === 0 ? 0.85 : 0;
    const height = player.mounted ? 2.85 : 1.95;

    const lookAt = new THREE.Vector3(
      player.pos.x + Math.cos(camYaw) * shoulderOffset,
      player.pos.y + height,
      player.pos.z - Math.sin(camYaw) * shoulderOffset
    );

    const desired = new THREE.Vector3(
      lookAt.x + Math.sin(camYaw) * Math.cos(camPitch) * targetDist,
      lookAt.y + Math.sin(camPitch) * targetDist,
      lookAt.z + Math.cos(camYaw) * Math.cos(camPitch) * targetDist
    );

    const minGround = NapoleonWorld.getTerrainHeight(desired.x, desired.z) + 0.75;
    if (desired.y < minGround) desired.y = minGround;

    camera.position.lerp(desired, Math.min(1, rawDt * 12));

    // Apply cinematic screen shake
    if (shakeTime > 0) {
      shakeTime -= rawDt;
      const mag = shakeIntensity * Math.max(0, shakeTime * 3);
      camera.position.x += (Math.random() - 0.5) * mag;
      camera.position.y += (Math.random() - 0.5) * mag;
    }

    camera.lookAt(lookAt);
  }

  // -------------------- INPUT BINDINGS --------------------

  function onKeyDown(code) {
    keys[code] = true;
    if (!player) return;

    if (code === "Digit1") selectWeapon(1);
    else if (code === "Digit2") selectWeapon(2);
    else if (code === "Digit3") selectWeapon(3);
    else if (code === "KeyQ") triggerDodge();
    else if (code === "Space") {
      if (player.onGround && !player.mounted) {
        player.vel.y = 8.4;
        player.onGround = false;
      }
    } else if (code === "KeyF") {
      if (!player.blocking) {
        player.blocking = true;
        player.blockStartTime = performance.now() * 0.001;
      }
    } else if (code === "KeyE") triggerInteract();
    else if (code === "KeyH") toggleMount();
    else if (code === "KeyT") toggleFocus();
    else if (code === "KeyZ") issueSquadOrder("FOLLOW");
    else if (code === "KeyX") issueSquadOrder("SQUARE");
    else if (code === "KeyV") issueSquadOrder("CHARGE");
    else if (code === "KeyC") {
      camMode = (camMode + 1) % 3;
      const names = ["Over-the-Shoulder", "Tactical War View", "Cinematic Close"];
      callbacks.onToast && callbacks.onToast("Camera: " + names[camMode]);
    } else if (code === "KeyJ") {
      // Battle Cry / Random Historical or Movie Quote!
      const list = NAPOLEON_DATA.BATTLE_CRIES;
      const pick = list[Math.floor(Math.random() * list.length)];
      NapoleonAudio.playBugle();
      callbacks.onQuote && callbacks.onQuote({ text: pick.text, source: "Napoleon Bonaparte", tag: pick.tag });
    }
  }

  function onKeyUp(code) {
    keys[code] = false;
    if (code === "KeyF" && player) player.blocking = false;
  }

  function onMouseDown(btn) {
    if (!player) return;
    if (btn === 0) {
      leftMouseDown = true;
      chargeHoldTime = 0;
      if (player.weapon !== 1) triggerAttack(false);
    } else if (btn === 2) {
      rightMouseDown = true;
      if (pointerLocked && player.weapon === 1) {
        player.blocking = true;
        player.blockStartTime = performance.now() * 0.001;
      }
    }
  }

  function onMouseUp(btn) {
    if (!player) return;
    if (btn === 0) {
      if (leftMouseDown && player.weapon === 1) {
        triggerAttack(chargeHoldTime > 0.28);
      }
      leftMouseDown = false;
      chargeHoldTime = 0;
    } else if (btn === 2) {
      rightMouseDown = false;
      player.blocking = false;
    }
  }

  function onMouseMove(dx, dy) {
    if (!pointerLocked && !rightMouseDown) return;
    camYaw -= dx * 0.0032;
    camPitch = Math.max(-0.15, Math.min(1.1, camPitch + dy * 0.0028));
  }

  function onWheel(deltaY) {
    camDist = Math.max(3.8, Math.min(13.5, camDist + deltaY * 0.004));
  }

  function setPointerLocked(val) {
    pointerLocked = val;
  }

  return {
    init,
    spawnChapterEntities,
    update,
    onKeyDown,
    onKeyUp,
    onMouseDown,
    onMouseUp,
    onMouseMove,
    onWheel,
    setPointerLocked,
    selectWeapon,
    toggleMount,
    toggleFocus,
    issueSquadOrder,
    getPlayer: () => player,
    getEnemies: () => enemies,
    getAllies: () => allies,
    getStats: () => stats,
    getSquadOrder: () => squadOrder
  };
})();
