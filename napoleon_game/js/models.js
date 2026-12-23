/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Articulated 3D Character, Marengo Warhorse, Cannon & Landmark Models
   ============================================================================ */

window.NapoleonModels = (function () {
  function stdMat(color, roughness = 0.72, metalness = 0.08, extra = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      roughness,
      metalness
    }, extra));
  }

  function makeSabre(isWood) {
    const g = new THREE.Group();
    const hiltMat = stdMat(isWood ? 0x6b4728 : 0xd4af37, 0.32, isWood ? 0.05 : 0.85);
    const bladeMat = isWood
      ? stdMat(0xa37b4f, 0.82, 0.0)
      : stdMat(0xe8eef5, 0.18, 0.92);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 8), stdMat(0x2a1b12, 0.8));
    g.add(grip);

    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 6, 12, Math.PI * 1.2), hiltMat);
    guard.position.set(0, 0.06, 0.04);
    guard.rotation.y = Math.PI / 2;
    g.add(guard);

    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.16), hiltMat);
    cross.position.set(0, 0.11, 0);
    g.add(cross);

    // Gently curved cavalry sabre blade built from 2 angled segments
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.62, 0.055), bladeMat);
    blade1.position.set(0, 0.42, 0.01);
    blade1.castShadow = true;
    g.add(blade1);

    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.42, 0.045), bladeMat);
    blade2.position.set(0, 0.88, 0.055);
    blade2.rotation.x = 0.18;
    blade2.castShadow = true;
    g.add(blade2);

    return g;
  }

  function makeFlintlockPistol() {
    const g = new THREE.Group();
    const wood = stdMat(0x5c361a, 0.72, 0.05);
    const steel = stdMat(0x4b525c, 0.35, 0.85);
    const brass = stdMat(0xcfa43c, 0.32, 0.82);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.32), wood);
    stock.position.set(0, 0, 0.12);
    g.add(stock);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.07), wood);
    grip.position.set(0, -0.07, -0.02);
    grip.rotation.x = 0.45;
    g.add(grip);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 8), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.05, 0.22);
    g.add(barrel);

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 8), brass);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.05, 0.41);
    g.add(tip);

    return g;
  }

  function makeMusket() {
    const g = new THREE.Group();
    const wood = stdMat(0x5a381e, 0.75);
    const steel = stdMat(0x5e6570, 0.3, 0.85);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1.05), wood);
    stock.position.set(0, 0, 0.45);
    g.add(stock);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.15, 8), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.05, 0.65);
    g.add(barrel);

    // Bayonet
    const bayo = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.42, 5), stdMat(0xdce2ea, 0.2, 0.92));
    bayo.rotation.x = Math.PI / 2;
    bayo.position.set(0, 0.05, 1.38);
    g.add(bayo);

    return g;
  }

  function makeSpyglass() {
    const g = new THREE.Group();
    const brass = stdMat(0xd4a938, 0.28, 0.88);
    const leather = stdMat(0x4a2a14, 0.8);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.38, 10), leather);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.16;
    g.add(body);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.08, 10), brass);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.36;
    g.add(lens);
    return g;
  }

  function makeBicorneHat(isYouth) {
    const hat = new THREE.Group();
    const felt = stdMat(0x14151a, 0.88, 0.04);
    const gold = stdMat(0xd9b343, 0.35, 0.8);

    // Classic Napoleon bicorne worn sideways ("en bataille")
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), felt);
    crown.scale.set(1.05, 0.85, 0.95);
    hat.add(crown);

    const brimFront = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.06), felt);
    brimFront.position.set(0, 0.09, 0.14);
    brimFront.rotation.x = -0.18;
    hat.add(brimFront);

    const brimBack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.06), felt);
    brimBack.position.set(0, 0.10, -0.14);
    brimBack.rotation.x = 0.18;
    hat.add(brimBack);

    // Tricolor Cockade (blue / white / red)
    if (!isYouth) {
      const cBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), stdMat(0x1a3e8c, 0.5));
      cBlue.rotation.x = Math.PI / 2;
      cBlue.position.set(0.08, 0.12, 0.18);
      hat.add(cBlue);
      const cWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 12), stdMat(0xf5f5f5, 0.5));
      cWhite.rotation.x = Math.PI / 2;
      cWhite.position.set(0.08, 0.12, 0.182);
      hat.add(cWhite);
      const cRed = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.028, 12), stdMat(0xc42323, 0.5));
      cRed.rotation.x = Math.PI / 2;
      cRed.position.set(0.08, 0.12, 0.184);
      hat.add(cRed);

      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), gold);
      strap.position.set(0.08, 0.06, 0.175);
      hat.add(strap);
    }
    return hat;
  }

  function makeLaurelCrown() {
    const g = new THREE.Group();
    const gold = stdMat(0xffd24c, 0.22, 0.94, { emissive: 0x4a3200, emissiveIntensity: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.026, 8, 20), gold);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 5), gold);
      leaf.position.set(Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22);
      leaf.rotation.z = Math.cos(a) * 0.5;
      leaf.rotation.x = -Math.sin(a) * 0.5;
      g.add(leaf);
    }
    return g;
  }

  function createCharacter(opts) {
    const role = opts.role || "napoleon";
    const look = opts.look || "emperor";
    const scale = opts.scale || 1.0;

    const root = new THREE.Group();
    root.scale.setScalar(scale);

    // Palette per role
    let coatCol = 0x162442;     // Imperial French Navy
    let lapelCol = 0xf0ece0;    // White lapels
    let pantsCol = 0xf2efe6;
    let bootCol = 0x171412;
    let skinCol = 0xe8be9e;
    let hatStyle = "bicorne";
    let hasEpaulettes = true;
    let hasGreatcoat = false;
    let hasMantle = false;

    if (role === "napoleon") {
      if (look === "youth") {
        coatCol = 0x6b4f3a; lapelCol = 0xdccbb2; pantsCol = 0x4a3c2f;
        hatStyle = "hair"; hasEpaulettes = false;
      } else if (look === "cadet") {
        coatCol = 0x203866; lapelCol = 0xc93b3b; pantsCol = 0xeae6da;
        hatStyle = "bicorne";
      } else if (look === "general") {
        coatCol = 0x16284c; lapelCol = 0xd4af37; pantsCol = 0xf2efe6;
        hatStyle = "bicorne";
      } else if (look === "emperor") {
        coatCol = 0x14223d; lapelCol = 0xf5f2e8; pantsCol = 0xf7f5ee;
        hatStyle = "bicorne";
        hasMantle = !!opts.coronationMantle;
      } else if (look === "greatcoat") {
        coatCol = 0x70757c; lapelCol = 0x182540; pantsCol = 0xf2efe6;
        hatStyle = "bicorne"; hasGreatcoat = true;
      } else if (look === "exile") {
        coatCol = 0x52575e; lapelCol = 0x2d3238; pantsCol = 0xddd7c8;
        hatStyle = "exile_hat"; hasGreatcoat = true; hasEpaulettes = false;
      }
    } else if (role === "ally_french") {
      coatCol = 0x1b3366; lapelCol = 0xf0ede4; pantsCol = 0xf0ede4;
      hatStyle = "bearskin";
    } else if (role === "ally_youth") {
      coatCol = 0x7c6348; lapelCol = 0xd9c8ae; pantsCol = 0x4e4236;
      hatStyle = "hair"; hasEpaulettes = false;
    } else if (role === "corsican_rival") {
      coatCol = 0x7a342c; lapelCol = 0xcab89c; pantsCol = 0x3b3026;
      hatStyle = "hair"; hasEpaulettes = false;
    } else if (role === "cadet") {
      coatCol = 0x8c2828; lapelCol = 0xd4b054; pantsCol = 0xe8e2d3;
      hatStyle = "shako";
    } else if (role === "redcoat") {
      coatCol = 0xb52020; lapelCol = 0xf5f2eb; pantsCol = 0xe8e4d8;
      hatStyle = "shako";
    } else if (role === "mamluk") {
      coatCol = 0x9c2c24; lapelCol = 0xd9a838; pantsCol = 0xc79244;
      skinCol = 0xc78f65; hatStyle = "turban"; hasEpaulettes = false;
    } else if (role === "assassin" || role === "royalist") {
      coatCol = 0x23242b; lapelCol = 0x8c1f28; pantsCol = 0x2d2e36;
      hatStyle = "bicorne";
    } else if (role === "austrian") {
      coatCol = 0xe6e1d3; lapelCol = 0x9e2a2a; pantsCol = 0xd9d4c7;
      hatStyle = "shako";
    } else if (role === "cossack") {
      coatCol = 0x22382b; lapelCol = 0x91302b; pantsCol = 0x262930;
      hatStyle = "fur_hat"; hasGreatcoat = true;
    }

    const coatMat = stdMat(coatCol, 0.78, 0.06);
    const lapelMat = stdMat(lapelCol, 0.7, 0.08);
    const pantsMat = stdMat(pantsCol, 0.8);
    const bootMat = stdMat(bootCol, 0.48, 0.14);
    const skinMat = stdMat(skinCol, 0.65);
    const goldMat = stdMat(0xdcb442, 0.28, 0.88);

    // Body pivot (for bobbing/leaning/riding)
    const body = new THREE.Group();
    root.add(body);

    // Legs
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.15, 0.88, 0);
    const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.46, 8), pantsMat);
    lThigh.position.y = -0.22; lThigh.castShadow = true;
    const lBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.44, 8), bootMat);
    lBoot.position.y = -0.66; lBoot.castShadow = true;
    leftLeg.add(lThigh, lBoot);
    body.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.15, 0.88, 0);
    const rThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.46, 8), pantsMat);
    rThigh.position.y = -0.22; rThigh.castShadow = true;
    const rBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.44, 8), bootMat);
    rBoot.position.y = -0.66; rBoot.castShadow = true;
    rightLeg.add(rThigh, rBoot);
    body.add(rightLeg);

    // Torso
    const torso = new THREE.Group();
    torso.position.y = 0.88;
    body.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.30), coatMat);
    chest.position.y = 0.35;
    chest.castShadow = true;
    chest.receiveShadow = true;
    torso.add(chest);

    // Lapels / Crossbelt
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.32), lapelMat);
    lapel.position.y = 0.35;
    torso.add(lapel);

    // Red/Gold Sash for Napoleon
    if (role === "napoleon" && look !== "youth" && look !== "exile") {
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 0.32), stdMat(0xb81d24, 0.55));
      sash.position.y = 0.08;
      torso.add(sash);
    }

    // Coattails / Greatcoat skirt
    const skirtH = hasGreatcoat ? 0.62 : 0.36;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.27, hasGreatcoat ? 0.39 : 0.33, skirtH, 10, 1, false), coatMat);
    skirt.position.y = -skirtH * 0.5 + 0.08;
    skirt.castShadow = true;
    torso.add(skirt);

    // Imperial Crimson Coronation Cape (toggleable)
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.18, 0.06),
      stdMat(0x8c121b, 0.72, 0.08)
    );
    cape.position.set(0, 0.08, -0.18);
    cape.rotation.x = 0.12;
    cape.visible = hasMantle;
    cape.castShadow = true;
    torso.add(cape);

    // Gold Epaulettes
    if (hasEpaulettes) {
      const epL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.14), goldMat);
      epL.position.set(-0.32, 0.66, 0);
      const epR = epL.clone();
      epR.position.x = 0.32;
      torso.add(epL, epR);
    }

    // Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.84;
    torso.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // Dark hair
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), stdMat(look === "exile" ? 0x5c5855 : 0x241d18, 0.85));
    hair.position.y = 0.03;
    headGroup.add(hair);

    // Headgear
    let crownMesh = null;
    if (hatStyle === "bicorne") {
      const bicorne = makeBicorneHat(false);
      bicorne.position.y = 0.14;
      headGroup.add(bicorne);
      crownMesh = makeLaurelCrown();
      crownMesh.position.y = 0.16;
      crownMesh.visible = false;
      headGroup.add(crownMesh);
      headGroup.userData.bicorne = bicorne;
    } else if (hatStyle === "bearskin") {
      const bskin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.44, 10), stdMat(0x161414, 0.95));
      bskin.position.y = 0.28;
      bskin.castShadow = true;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.04), goldMat);
      plate.position.set(0, 0.22, 0.18);
      headGroup.add(bskin, plate);
    } else if (hatStyle === "shako") {
      const shako = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.28, 10), stdMat(0x1a1b20, 0.85));
      shako.position.y = 0.22;
      const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.015, 0.18, 6), stdMat(0xd93030, 0.7));
      plume.position.set(0, 0.38, 0.08);
      headGroup.add(shako, plume);
    } else if (hatStyle === "turban") {
      const turb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), stdMat(0xebe3d1, 0.85));
      turb.scale.set(1.15, 0.85, 1.15);
      turb.position.y = 0.14;
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), stdMat(0xd92525, 0.2, 0.6));
      gem.position.set(0, 0.18, 0.25);
      headGroup.add(turb, gem);
    } else if (hatStyle === "fur_hat") {
      const fur = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.24, 10), stdMat(0x33271e, 0.95));
      fur.position.y = 0.18;
      headGroup.add(fur);
    } else if (hatStyle === "exile_hat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.04, 16), stdMat(0xc7aa72, 0.9));
      brim.position.y = 0.12;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.14, 12), stdMat(0xc7aa72, 0.9));
      top.position.y = 0.19;
      headGroup.add(brim, top);
    }

    // Left Arm
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.33, 0.60, 0);
    const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.56, 8), coatMat);
    lArmMesh.position.y = -0.26; lArmMesh.castShadow = true;
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
    lHand.position.y = -0.56;
    leftArm.add(lArmMesh, lHand);
    torso.add(leftArm);

    // Right Arm (Weapon Hand)
    const rightArm = new THREE.Group();
    rightArm.position.set(0.33, 0.60, 0);
    const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.56, 8), coatMat);
    rArmMesh.position.y = -0.26; rArmMesh.castShadow = true;
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
    rHand.position.y = -0.56;
    rightArm.add(rArmMesh, rHand);

    const weaponSocket = new THREE.Group();
    weaponSocket.position.set(0, -0.55, 0.06);
    weaponSocket.rotation.x = Math.PI * 0.45;
    rightArm.add(weaponSocket);

    const sabre = makeSabre(opts.weapon === "wood_sword" || look === "youth");
    const pistol = makeFlintlockPistol();
    const spyglass = makeSpyglass();
    const musket = makeMusket();

    pistol.visible = false;
    spyglass.visible = false;
    musket.visible = false;

    if (opts.weapon === "bayonet") {
      sabre.visible = false;
      musket.visible = true;
    } else if (opts.weapon === "none") {
      sabre.visible = false;
    }

    weaponSocket.add(sabre, pistol, spyglass, musket);
    torso.add(rightArm);

    // Subtle floating health bar for enemies
    let hpBarFill = null;
    let hpBarGroup = null;
    if (opts.showHpBar) {
      hpBarGroup = new THREE.Group();
      hpBarGroup.position.y = 2.25;
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.11), new THREE.MeshBasicMaterial({ color: 0x1a1412, side: THREE.DoubleSide }));
      hpBarFill = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.07), new THREE.MeshBasicMaterial({ color: opts.isAlly ? 0x4ca6e8 : 0xc92c2c, side: THREE.DoubleSide }));
      hpBarFill.position.z = 0.005;
      hpBarGroup.add(bg, hpBarFill);
      hpBarGroup.visible = false;
      root.add(hpBarGroup);
    }

    root.userData.rig = {
      body, torso, headGroup, leftLeg, rightLeg, leftArm, rightArm,
      weaponSocket, sabre, pistol, spyglass, musket, cape, crownMesh,
      hpBarGroup, hpBarFill
    };

    return root;
  }

  function createMarengo() {
    // Napoleon's iconic white Arabian warhorse, Marengo!
    const horse = new THREE.Group();
    const coat = stdMat(0xeef0f2, 0.65, 0.06);
    const mane = stdMat(0xd4d7db, 0.85);
    const hoof = stdMat(0x221f1c, 0.55);
    const saddleMat = stdMat(0x8c1620, 0.68);
    const goldMat = stdMat(0xdcb442, 0.3, 0.88);
    const leather = stdMat(0x3a2212, 0.72);

    const body = new THREE.Group();
    body.position.y = 1.25;
    horse.add(body);

    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 1.55), coat);
    barrel.castShadow = true; barrel.receiveShadow = true;
    body.add(barrel);

    // Crimson & gold imperial saddlecloth
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.44, 0.86), saddleMat);
    cloth.position.set(0, 0.14, -0.05);
    body.add(cloth);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.88), goldMat);
    trim.position.set(0, -0.05, -0.05);
    body.add(trim);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.58), leather);
    saddle.position.set(0, 0.38, -0.05);
    body.add(saddle);

    // Neck & Head
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0, 0.25, 0.68);
    body.add(neckGroup);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.38), coat);
    neck.position.set(0, 0.28, 0.14);
    neck.rotation.x = 0.45;
    neck.castShadow = true;
    neckGroup.add(neck);

    const maneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.68, 0.16), mane);
    maneMesh.position.set(0, 0.36, 0.02);
    maneMesh.rotation.x = 0.45;
    neckGroup.add(maneMesh);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.56), coat);
    head.position.set(0, 0.58, 0.42);
    head.rotation.x = 0.32;
    head.castShadow = true;
    neckGroup.add(head);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), coat);
    earL.position.set(-0.09, 0.76, 0.28);
    const earR = earL.clone(); earR.position.x = 0.09;
    neckGroup.add(earL, earR);

    // Tail
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), mane);
    tail.position.set(0, -0.1, -0.84);
    tail.rotation.x = -0.32;
    body.add(tail);

    // 4 Articulated Legs
    function makeLeg(x, z) {
      const leg = new THREE.Group();
      leg.position.set(x, -0.22, z);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.56, 8), coat);
      upper.position.y = -0.28; upper.castShadow = true;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.48, 8), coat);
      lower.position.y = -0.76; lower.castShadow = true;
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.1, 8), hoof);
      h.position.y = -1.0;
      leg.add(upper, lower, h);
      body.add(leg);
      return leg;
    }

    const legs = [
      makeLeg(-0.24, 0.55),
      makeLeg(0.24, 0.55),
      makeLeg(-0.24, -0.58),
      makeLeg(0.24, -0.58)
    ];

    horse.userData.rig = { body, neckGroup, tail, legs };
    return horse;
  }

  function createCannon() {
    const g = new THREE.Group();
    const wood = stdMat(0x5b3d24, 0.8);
    const bronze = stdMat(0xb88b3a, 0.34, 0.84);
    const iron = stdMat(0x282a2e, 0.45, 0.82);

    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 2.0), wood);
    carriage.position.set(0, 0.58, -0.3);
    carriage.castShadow = true;
    g.add(carriage);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 1.95, 12), bronze);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.92, 0.25);
    barrel.castShadow = true;
    g.add(barrel);

    // Wheels
    [-0.48, 0.48].forEach(x => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 16), wood);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(x, 0.55, 0.2);
      wheel.castShadow = true;
      g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 8), iron);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, 0.55, 0.2);
      g.add(hub);
    });

    g.userData.barrel = barrel;
    return g;
  }

  function createFlag(color1, color2, color3) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.4, 8), stdMat(0x4a3119, 0.78));
    pole.position.y = 2.2;
    pole.castShadow = true;
    g.add(pole);

    // Imperial Golden Eagle Finial
    const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 6), stdMat(0xe6be46, 0.25, 0.92));
    eagle.position.y = 4.55;
    g.add(eagle);

    const clothGroup = new THREE.Group();
    clothGroup.position.set(0.05, 3.7, 0);
    const cols = [color1, color2, color3];
    cols.forEach((c, idx) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.04), stdMat(c, 0.75));
      seg.position.x = 0.32 + idx * 0.62;
      clothGroup.add(seg);
    });
    g.add(clothGroup);
    g.userData.cloth = clothGroup;
    return g;
  }

  function createCampfire() {
    const g = new THREE.Group();
    const wood = stdMat(0x3a2414, 0.9);
    for (let i = 0; i < 5; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 6), wood);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 5) * Math.PI;
      log.position.y = 0.1;
      g.add(log);
    }
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 1.1, 7),
      new THREE.MeshBasicMaterial({ color: 0xff7b29 })
    );
    flame.position.y = 0.55;
    g.add(flame);

    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.7, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe484 })
    );
    inner.position.y = 0.42;
    g.add(inner);

    const light = new THREE.PointLight(0xff8433, 2.2, 16, 1.6);
    light.position.y = 1.1;
    g.add(light);

    g.userData.flame = flame;
    g.userData.light = light;
    return g;
  }

  return {
    stdMat,
    createCharacter,
    createMarengo,
    createCannon,
    createFlag,
    createCampfire,
    makeLaurelCrown
  };
})();
