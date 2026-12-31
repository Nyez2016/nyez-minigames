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
  let fpRig = null;
  const allies = [];
  const enemies = [];
  let squadOrder = "FOLLOW"; // FOLLOW | SQUARE | CHARGE

  // Input & Camera state (First-Person Default + Ancient Wars 3rd-Person Toggle via C!)
  const keys = {};
  let camYaw = 0;
  let camPitch = 0.0;
  let camDist = 6.8;
  let camMode = 0; // 0 = First-Person (Default!), 1 = Over-the-Shoulder 3rd Person, 2 = Wide Tactical
  let pointerLocked = false;
  let rightMouseDown = false;
  let leftMouseDown = false;
  let chargeHoldTime = 0;
  let pistolRecoil = 0;
  let orderGestureTimer = 0;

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
    if (fpRig && camera) {
      camera.remove(fpRig);
      fpRig = null;
    }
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
    camPitch = camMode === 0 ? 0.04 : 0.26;
    camDist = 6.8;
    pistolRecoil = 0;
    orderGestureTimer = 0;

    // Build smooth First-Person Arms & Weapons Rig attached to the camera
    fpRig = NapoleonModels.createFirstPersonRig(ch.napoleonLook, ch.biome === "corsica");
    fpRig.visible = false;
    camera.add(fpRig);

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
      warhornCd: 0,
      riposteTimer: 0,
      comboKills: 0,
      comboTimer: 0,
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
      witnessed: false,
      introSwoop: 0,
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

    // Spawn Enemies (unless chapter requires an interactive trigger first like Coronation, Paris Revolution, or Elba)
    if (ch.objectiveType === "defeat_enemies") {
      const baseZ = ch.biome === "austerlitz" ? -10 : -18;
      spawnEnemyWave(ch.targetCount, baseZ);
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
      // Un-simplified 3 distinct enemy classes: Musketeer, Elite Officer, Heavy Grenadier!
      const classCycle = (i % 5 === 0) ? "officer" : ((i % 4 === 3) ? "heavy" : "musketeer");
      const mesh = NapoleonModels.createCharacter({
        role,
        unitClass: classCycle,
        weapon: classCycle === "officer" ? "sabre" : chapter.enemyWeapon,
        scale: role === "corsican_rival" ? 0.84 : (classCycle === "heavy" ? 1.12 : 1.0),
        showHpBar: true,
        isAlly: false
      });
      mesh.position.set(ex, NapoleonWorld.getTerrainHeight(ex, ez), ez);
      scene.add(mesh);

      const baseHp = maxHpMap[role] || 75;
      const maxHp = classCycle === "heavy" ? Math.round(baseHp * 1.45) : (classCycle === "officer" ? Math.round(baseHp * 1.15) : baseHp);
      enemies.push({
        mesh,
        pos: mesh.position,
        yaw: 0,
        hp: maxHp,
        maxHp,
        unitClass: classCycle,
        displayName: classCycle === "officer" ? "Enemy Officer" : (classCycle === "heavy" ? "Heavy Grenadier" : "Line Infantry"),
        speed: (speedMap[role] || 5.0) * (classCycle === "officer" ? 1.16 : (classCycle === "heavy" ? 0.86 : 1.0)),
        attackCd: 0.6 + Math.random() * 1.4,
        shootCd: 2.5 + Math.random() * 3.5,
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
    rig.spyglass.visible = slot === 3 || slot === 4;
    if (fpRig) {
      fpRig.userData.sabre.visible = slot === 1;
      fpRig.userData.pistol.visible = slot === 2;
      fpRig.userData.spyglass.visible = slot === 3;
      if (fpRig.userData.warhorn) fpRig.userData.warhorn.visible = slot === 4;
    }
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
    orderGestureTimer = 0.65;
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

      // Forward combat lunge + 3D Glowing Steel Sabre Slash Arc!
      const fwd = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
      player.vel.addScaledVector(fwd, isHeavy ? 7.5 : 4.2);

      const arcCol = player.riposteTimer > 0 ? 0xffd24c : (isHeavy ? 0xff9442 : 0xfff2d6);
      const tilt = player.attackType === "light1" ? 0.34 : (player.attackType === "light2" ? -0.34 : 0.06);
      NapoleonWorld.spawnSlashArc(
        player.pos.clone().add(new THREE.Vector3(fwd.x * 0.85, player.mounted ? 2.15 : 1.35, fwd.z * 0.85)),
        player.yaw,
        arcCol,
        tilt,
        isHeavy ? 1.25 : 1.0
      );

      NapoleonAudio.playSabreSwing(isHeavy);
    } else if (player.weapon === 2) {
      // Flintlock Pistol Shot
      if (player.reloadTimer > 0) return;
      firePistol();
    } else if (player.weapon === 3) {
      // French 12-Pounder Artillery Barrage!
      callArtillery();
    } else if (player.weapon === 4) {
      // Imperial Warhorn Rally & Field Heal!
      triggerWarhornRally();
    }
  }

  function triggerWarhornRally() {
    if (!player) return;
    if (player.warhornCd > 0) {
      callbacks.onToast && callbacks.onToast(`Warhorn ready in ${player.warhornCd.toFixed(1)}s`);
      return;
    }
    player.warhornCd = 14.0;
    player.hp = Math.min(player.maxHp, player.hp + 38);
    player.stamina = player.maxStamina;
    allies.forEach(a => { if (a.alive) a.hp = Math.min(a.maxHp, a.hp + 35); });
    NapoleonAudio.playBugle();
    NapoleonAudio.playHeroicVoiceSwell && NapoleonAudio.playHeroicVoiceSwell();
    NapoleonWorld.spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffe066, 28);
    callbacks.onToast && callbacks.onToast("IMPERIAL WARHORN! +38 HP & Squad Morale Restored!");
    callbacks.onKillFeed && callbacks.onKillFeed("🎺 Imperial Warhorn rallied the French line (+38 HP)");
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
    pistolRecoil = 1.0;
    NapoleonAudio.playPistol();
    addShake(0.22, 0.16);

    const origin = player.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);

    // Muzzle flash & black powder smoke
    const muzzlePos = origin.clone().addScaledVector(camDir, 1.0);
    NapoleonWorld.spawnBlackPowderSmoke(muzzlePos, 5, 1.3);
    NapoleonWorld.spawnSparks(muzzlePos, 0xffd86b, 7);

    // Raycast-style hit detection with Headshot Precision Bonus!
    let bestEnemy = null;
    let bestDist = 44;
    let isHeadshot = false;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const headPt = e.pos.clone().add(new THREE.Vector3(0, 1.66, 0));
      const bodyPt = e.pos.clone().add(new THREE.Vector3(0, 1.15, 0));
      const toHead = new THREE.Vector3().subVectors(headPt, origin);
      const toBody = new THREE.Vector3().subVectors(bodyPt, origin);
      const dist = toBody.length();
      if (dist > bestDist) continue;
      if (toHead.clone().normalize().dot(camDir) > 0.992) {
        bestDist = dist; bestEnemy = e; isHeadshot = true;
      } else if (toBody.clone().normalize().dot(camDir) > 0.968) {
        bestDist = dist; bestEnemy = e; isHeadshot = false;
      }
    }

    const endPt = bestEnemy
      ? bestEnemy.pos.clone().add(new THREE.Vector3(0, isHeadshot ? 1.66 : 1.22, 0))
      : origin.clone().addScaledVector(camDir, 40);
    NapoleonWorld.spawnTracerBullet(muzzlePos, endPt);

    if (bestEnemy) {
      const baseDmg = player.focusActive ? 95 : 70;
      const finalDmg = isHeadshot ? Math.round(baseDmg * 1.85) : baseDmg;
      damageEnemy(bestEnemy, finalDmg, true, camDir, isHeadshot ? "HEADSHOT" : "Flintlock");
      if (isHeadshot) callbacks.onToast && callbacks.onToast(`🎯 CRITICAL HEADSHOT! -${finalDmg}`);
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
        NapoleonWorld.launchArtilleryShell(impactPt, (pt, iceBroken) => {
          addShake(iceBroken ? 0.85 : 0.62, 0.38);
          if (iceBroken) {
            callbacks.onToast && callbacks.onToast("THE FROZEN POND SHATTERS! Coalition troops plunge into the ice!");
            if (!chapter._iceQuoteShown) {
              chapter._iceQuoteShown = true;
              callbacks.onQuote && callbacks.onQuote(NAPOLEON_DATA.getQuoteById("austerlitz_ice"));
            }
          }
          const blastRadius = iceBroken ? 12.0 : 8.5;
          enemies.forEach(e => {
            if (!e.alive) return;
            const d = e.pos.distanceTo(pt);
            if (d < blastRadius) {
              const push = new THREE.Vector3().subVectors(e.pos, pt).normalize();
              const dmg = (iceBroken ? 165 : 110) * (1 - d / (blastRadius + 2));
              damageEnemy(e, dmg, true, push);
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

    // 0. Place de la Révolution Movie Opening Scene (1793)
    if (chapter.biome === "paris_revolution" && !player.witnessed) {
      const dist = Math.hypot(player.pos.x - 0, player.pos.z - (-10));
      if (dist < 7.5) {
        player.witnessed = true;
        NapoleonAudio.playQuoteSting();
        NapoleonWorld.getBeacons().forEach(b => b.visible = false);
        callbacks.onQuote && callbacks.onQuote(NAPOLEON_DATA.getQuoteById("sword_destiny"));
        callbacks.onToast && callbacks.onToast("THE QUEEN FALLS — Royalist rioters surge across Place de la Révolution!");
        spawnEnemyWave(chapter.targetCount, 12);
        return;
      }
    }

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

  function damageEnemy(enemy, amount, heavy, knockDir, causeLabel = "Sabre") {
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
      NapoleonWorld.resolveCollisions(enemy.pos, 0.55);
      enemy.pos.y = NapoleonWorld.getTerrainHeight(enemy.pos.x, enemy.pos.z);
    }

    NapoleonAudio.playHit(heavy);
    NapoleonWorld.spawnSparks(enemy.pos.clone().add(new THREE.Vector3(0, 1.25, 0)), heavy ? 0xffaa33 : 0xd9362b, heavy ? 14 : 8);
    player.focus = Math.min(player.maxFocus, player.focus + (heavy ? 12 : 7));

    // Floating 3D-to-2D Damage Number & Crit Popup!
    if (callbacks.onDamagePopup) {
      const lbl = causeLabel === "HEADSHOT" ? `🎯 -${Math.round(amount)}` : (causeLabel === "PARRY RIPOSTE" ? `⚡ -${Math.round(amount)}` : `-${Math.round(amount)}`);
      callbacks.onDamagePopup(enemy.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), lbl, heavy || causeLabel === "HEADSHOT" || causeLabel === "PARRY RIPOSTE");
    }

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
      player.comboKills++;
      player.comboTimer = 5.5;
      addShake(0.24, 0.15);
      hitStopTimer = 0.045;
      callbacks.onKillFeed && callbacks.onKillFeed(`⚔️ Defeated ${enemy.displayName || "Enemy"} (${causeLabel})`);
      checkChapterProgress();
    }
  }

  function damagePlayer(amount, attacker) {
    if (!player || player.dodgeTimer > 0) return; // i-frames during dodge roll!

    const now = performance.now() * 0.001;
    if (player.blocking) {
      const parryWindow = now - player.blockStartTime;
      if (parryWindow < 0.28) {
        // PERFECT PARRY! Unlocks 2x Riposte Crit Window!
        stats.parries++;
        player.riposteTimer = 2.4;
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
        callbacks.onToast && callbacks.onToast("⚡ PERFECT PARRY! 2x Riposte Counter Open!");
        callbacks.onKillFeed && callbacks.onKillFeed("🛡️ Perfect Steel Parry! Riposte Ready");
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
    if (chapter.biome === "paris_revolution" && !player.witnessed) return;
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

    // Cooldowns & Combo Timers
    if (player.reloadTimer > 0) player.reloadTimer = Math.max(0, player.reloadTimer - playerDt);
    if (player.artilleryCd > 0) player.artilleryCd = Math.max(0, player.artilleryCd - rawDt);
    if (player.warhornCd > 0) player.warhornCd = Math.max(0, player.warhornCd - rawDt);
    if (player.riposteTimer > 0) player.riposteTimer = Math.max(0, player.riposteTimer - rawDt);
    if (player.comboTimer > 0) {
      player.comboTimer = Math.max(0, player.comboTimer - rawDt);
      if (player.comboTimer === 0) player.comboKills = 0;
    }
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
        if (camMode === 0) {
          // In First-Person, Napoleon faces exactly where you look!
          player.yaw = camYaw + Math.PI;
        } else {
          const targetYaw = Math.atan2(moveVec.x, moveVec.z);
          let diff = targetYaw - player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.yaw += diff * Math.min(1, playerDt * 12);
        }
        player.walkPhase += playerDt * (sprinting ? 14 : 9.5);
      } else if (camMode === 0 || (pointerLocked && (player.blocking || player.weapon === 2 || player.weapon === 3))) {
        // First-Person & Shift-lock aiming face camera forward!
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

    // Arena Bounds + Real Solid Block Collisions (buildings, fort walls, pillars, cannons, trees!)
    player.pos.x = Math.max(-72, Math.min(72, player.pos.x));
    player.pos.z = Math.max(-62, Math.min(62, player.pos.z));
    NapoleonWorld.resolveCollisions(player.pos, player.mounted ? 1.1 : 0.6);
    player.pos.y = player.onGround ? NapoleonWorld.getTerrainHeight(player.pos.x, player.pos.z) : Math.max(player.pos.y, NapoleonWorld.getTerrainHeight(player.pos.x, player.pos.z));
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
            // Kick up real dirt/snow/sand hoof dust clouds behind Marengo!
            const dustCol = chapter.biome === "russia" ? 0xeef5fc : (chapter.biome === "egypt" ? 0xd9ad6a : 0x705c44);
            NapoleonWorld.spawnSparks(marengo.pos.clone().add(new THREE.Vector3(0, 0.25, 0)), dustCol, 4);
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
              const isRiposte = player.riposteTimer > 0;
              let dmg = player.attackType === "kick" ? 18 : (player.attackType === "heavy" ? 56 : (player.attackType === "light3" ? 42 : 28));
              if (player.mounted) dmg *= 1.25;
              if (isRiposte) {
                dmg *= 2.0;
                player.riposteTimer = 0;
                callbacks.onToast && callbacks.onToast(`⚡ RIPOSTE CRIT! -${Math.round(dmg)}`);
              }
              damageEnemy(e, dmg, isHeavy || isRiposte, fwd, isRiposte ? "PARRY RIPOSTE" : (player.mounted ? "Cavalry Sabre" : "Imperial Sabre"));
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

    // Update Camera & First-Person Viewmodel Rig
    if (pistolRecoil > 0) pistolRecoil = Math.max(0, pistolRecoil - rawDt * 4.5);
    if (orderGestureTimer > 0) orderGestureTimer = Math.max(0, orderGestureTimer - rawDt);
    updateCamera(rawDt, elapsed, moveVec.lengthSq() > 0.01, atkProg);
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

      NapoleonWorld.resolveCollisions(a.pos, 0.55);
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
      if (e.shootCd > 0) e.shootCd -= dt;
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
      } else if (e.unitClass === "musketeer" && chapter.enemyWeapon === "bayonet" && dist > 11 && dist < 26 && e.shootCd <= 0) {
        // Real Napoleonic Line Infantry Musket Volley Fire with black-powder smoke & tracer!
        e.shootCd = 4.2 + Math.random() * 2.5;
        const mOrigin = e.pos.clone().add(new THREE.Vector3(0, 1.4, 0));
        const aimPt = targetPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 1.2, (Math.random() - 0.5) * 1.4));
        NapoleonAudio.playPistol();
        NapoleonWorld.spawnBlackPowderSmoke(mOrigin, 3, 1.1);
        NapoleonWorld.spawnTracerBullet(mOrigin, aimPt);
        if (Math.random() < 0.32) {
          if (targetObj === player) damagePlayer(9, e);
          else targetObj.hp -= 8;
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

      NapoleonWorld.resolveCollisions(e.pos, 0.55);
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

  function updateFirstPersonRig(elapsed, moving, atkProg) {
    if (!fpRig || !player) return;
    const isEp = chapter && chapter.biome === "st_helena";
    const { rightArm, leftArm, sabre, pistol, spyglass, warhorn } = fpRig.userData;

    sabre.visible = !isEp && player.weapon === 1;
    pistol.visible = !isEp && player.weapon === 2;
    spyglass.visible = !isEp && player.weapon === 3;
    if (warhorn) warhorn.visible = !isEp && player.weapon === 4;

    // Natural lifelike breathing & walking/galloping weapon sway
    const bobX = moving ? Math.cos(player.walkPhase) * 0.022 : Math.sin(elapsed * 1.6) * 0.005;
    const bobY = moving ? Math.abs(Math.sin(player.walkPhase)) * 0.024 : Math.cos(elapsed * 1.8) * 0.006;

    // Base rest pose
    let rx = 0.30 + bobX, ry = -0.27 - bobY, rz = -0.44;
    let rRotX = 0, rRotY = 0, rRotZ = 0;

    if (player.weapon === 2) {
      // Crisp First-Person Flintlock iron-sight aim + black-powder kickback!
      rx = 0.16 + bobX * 0.4;
      ry = -0.20 - bobY * 0.4 + pistolRecoil * 0.06;
      rz = -0.42 + pistolRecoil * 0.12;
      rRotX = pistolRecoil * 0.48 + (player.reloadTimer > 0.3 ? -0.42 : 0);
    } else if (player.weapon === 3) {
      // Brass Spyglass raised toward eye!
      rx = 0.14 + bobX * 0.3;
      ry = -0.15 - bobY * 0.3;
      rz = -0.36;
      rRotX = 0.12;
    } else if (player.blocking) {
      // Ancient Wars Diagonal Steel Parry Guard across viewport!
      rx = 0.06;
      ry = -0.14;
      rz = -0.38;
      rRotX = 0.38;
      rRotY = 0.58;
      rRotZ = 1.05;
    } else if (player.attackTimer > 0) {
      // Visceral First-Person 3-Hit Sabre Combo + Heavy Cleave arcs!
      const s = Math.sin(atkProg * Math.PI);
      if (player.attackType === "light1") {
        // Right-to-Left diagonal slash
        rx = 0.46 - atkProg * 0.85;
        ry = -0.16 - s * 0.14;
        rz = -0.48 - s * 0.18;
        rRotX = -0.55 * s;
        rRotY = -0.8 + atkProg * 2.1;
        rRotZ = -0.4 + atkProg * 1.4;
      } else if (player.attackType === "light2") {
        // Left-to-Right backhand riposte
        rx = -0.38 + atkProg * 0.88;
        ry = -0.22 + s * 0.12;
        rz = -0.48 - s * 0.18;
        rRotX = -0.45 * s;
        rRotY = 1.1 - atkProg * 2.1;
        rRotZ = 0.9 - atkProg * 1.5;
      } else if (player.attackType === "light3" || player.attackType === "heavy") {
        // Overhead Imperial Cleave!
        rx = 0.14;
        ry = 0.14 - atkProg * 0.52;
        rz = -0.46 - s * 0.24;
        rRotX = 0.95 - atkProg * 2.15;
        rRotZ = 0.15;
      }
    }

    rightArm.position.set(rx, ry, rz);
    rightArm.rotation.set(rRotX, rRotY, rRotZ);

    // Left Arm (holds Marengo's reins when mounted, raises during orders, or balances stance)
    let lx = -0.36 - bobX, ly = -0.34 - bobY, lz = -0.42;
    let lRotX = 0;
    if (orderGestureTimer > 0) {
      lx = -0.16; ly = -0.12; lz = -0.52; lRotX = 0.55;
    } else if (player.mounted) {
      lx = -0.18; ly = -0.28 - bobY * 1.3; lz = -0.46; lRotX = -0.2;
    } else if (player.blocking) {
      lx = -0.14; ly = -0.24; lz = -0.40; lRotX = 0.35;
    }
    leftArm.position.set(lx, ly, lz);
    leftArm.rotation.set(lRotX, 0, 0);
  }

  function updateCamera(rawDt, elapsed = 0, moving = false, atkProg = 0) {
    if (!player) return;

    // GTA-6 Dynamic Cinematic FOV (widens on Marengo gallop / sprint, tightens on Imperial Focus / aim!)
    const sprinting = (keys["ShiftLeft"] || keys["ShiftRight"]) && !player.blocking;
    let targetFov = camMode === 0 ? 74 : 58;
    if (player.focusActive) targetFov = camMode === 0 ? 60 : 50;
    else if (player.mounted && sprinting) targetFov = camMode === 0 ? 84 : 68;
    else if (player.mounted) targetFov = camMode === 0 ? 78 : 63;
    else if (sprinting) targetFov = camMode === 0 ? 80 : 62;
    else if (player.weapon === 2) targetFov = camMode === 0 ? 64 : 52;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, rawDt * 6.5);
      camera.updateProjectionMatrix();
    }

    // Smooth Movie Scene Crane Intro Swoop into Napoleon's eyes!
    if (player.introSwoop > 0) {
      player.introSwoop = Math.max(0, player.introSwoop - rawDt);
      player.mesh.visible = true;
      if (fpRig) fpRig.visible = false;
      const t = player.introSwoop / 2.2;
      const ease = t * t * (3 - 2 * t);
      const swoopPos = new THREE.Vector3(
        player.pos.x + Math.sin(ease * 1.4) * 14,
        player.pos.y + 3.2 + ease * 5.2,
        player.pos.z + 7 + ease * 11
      );
      camera.position.lerp(swoopPos, Math.min(1, rawDt * 5.5));
      camera.lookAt(player.pos.x, player.pos.y + 2.0, player.pos.z - ease * 8);
      return;
    }

    // ==================== FIRST-PERSON MODE (DEFAULT) ====================
    if (camMode === 0) {
      player.mesh.visible = false;
      if (fpRig) {
        fpRig.visible = true;
        updateFirstPersonRig(elapsed, moving, atkProg);
      }

      const eyeH = player.mounted ? 2.66 : (chapter.napoleonLook === "youth" ? 1.38 : 1.72);
      const dodgeDip = player.dodgeTimer > 0 ? -0.52 : 0;
      const strideBob = moving ? Math.abs(Math.sin(player.walkPhase)) * (player.mounted ? 0.14 : 0.075) : 0;

      // In First-Person on Marengo, sit right behind his sculpted white mane & ears!
      const fwdOffset = player.mounted ? 0.12 : 0.08;
      const eyePos = new THREE.Vector3(
        player.pos.x + Math.sin(player.yaw) * fwdOffset,
        player.pos.y + eyeH + dodgeDip + strideBob,
        player.pos.z + Math.cos(player.yaw) * fwdOffset
      );

      camera.position.copy(eyePos);

      // Apply cinematic screen shake
      if (shakeTime > 0) {
        shakeTime -= rawDt;
        const mag = shakeIntensity * Math.max(0, shakeTime * 2.4);
        camera.position.x += (Math.random() - 0.5) * mag;
        camera.position.y += (Math.random() - 0.5) * mag;
      }

      camera.rotation.order = "YXZ";
      camera.rotation.y = camYaw;
      camera.rotation.x = -camPitch;
      camera.rotation.z = player.dodgeTimer > 0 ? 0.16 : 0;
      return;
    }

    // ==================== THIRD-PERSON MODES (C TO TOGGLE) ====================
    player.mesh.visible = true;
    if (fpRig) fpRig.visible = false;

    const targetDist = camMode === 2 ? 11.5 : camDist;
    const shoulderOffset = camMode === 1 ? 0.88 : 0;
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

    camera.position.lerp(desired, Math.min(1, rawDt * 10.5));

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
    else if (code === "Digit4") selectWeapon(4);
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
      toggleCameraMode();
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

  function toggleCameraMode() {
    camMode = (camMode + 1) % 3;
    if (camMode === 0) camPitch = Math.max(-1.1, Math.min(1.1, camPitch));
    else camPitch = Math.max(-0.12, Math.min(1.05, Math.max(0.18, camPitch)));
    const names = ["First-Person", "3rd-Person Combat", "Tactical War View"];
    callbacks.onToast && callbacks.onToast("Camera: " + names[camMode]);
    callbacks.onCameraChange && callbacks.onCameraChange(camMode, names[camMode]);
    return names[camMode];
  }

  function setMenuView() {
    if (player && player.mesh) player.mesh.visible = true;
    if (fpRig) fpRig.visible = false;
  }

  // Cleanly hide/restore ALL gameplay actors & FPS arms during 3D animated movie cutscenes!
  function setGameplayEntitiesVisible(visible) {
    if (player && player.mesh) player.mesh.visible = visible && camMode !== 0;
    if (fpRig) fpRig.visible = visible && camMode === 0;
    if (marengo && marengo.mesh) marengo.mesh.visible = visible;
    allies.forEach(a => { if (a.mesh) a.mesh.visible = visible; });
    enemies.forEach(e => { if (e.mesh) e.mesh.visible = visible; });
  }

  function onMouseMove(dx, dy) {
    if (!pointerLocked && !rightMouseDown) return;
    camYaw -= dx * 0.0030;
    if (camMode === 0) {
      camPitch = Math.max(-1.15, Math.min(1.15, camPitch + dy * 0.0026));
    } else {
      camPitch = Math.max(-0.15, Math.min(1.1, camPitch + dy * 0.0028));
    }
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
    toggleCameraMode,
    setMenuView,
    setGameplayEntitiesVisible,
    issueSquadOrder,
    getPlayer: () => player,
    getEnemies: () => enemies,
    getAllies: () => allies,
    getStats: () => stats,
    getSquadOrder: () => squadOrder,
    getCameraMode: () => camMode,
    getCamYaw: () => camYaw
  };
})();
