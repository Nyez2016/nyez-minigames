/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Properly Proportioned, Solid, Realistic 3D Models
   Humanoids, First-Person Arms, Joséphine, Marengo Horse, Cannons & Landmarks
   ============================================================================ */

window.NapoleonModels = (function () {
  function stdMat(color, roughness = 0.65, metalness = 0.1, extra = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color,
      roughness,
      metalness,
      envMapIntensity: 1.0
    }, extra));
  }

  function makeSabre(isWood) {
    const g = new THREE.Group();
    const hiltMat = stdMat(isWood ? 0x6b4728 : 0xe0ba4c, 0.24, isWood ? 0.08 : 0.92);
    const bladeMat = isWood
      ? stdMat(0xa37b4f, 0.78, 0.04)
      : stdMat(0xf0f5fa, 0.14, 0.95);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.20, 10), stdMat(0x281910, 0.72));
    g.add(grip);

    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), hiltMat);
    pommel.position.y = -0.10;
    g.add(pommel);

    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.022, 0.16), hiltMat);
    cross.position.set(0, 0.10, 0);
    g.add(cross);

    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16, Math.PI), hiltMat);
    guard.position.set(0, 0.01, 0.04);
    guard.rotation.y = Math.PI / 2;
    g.add(guard);

    // Clean sleek slightly curved cavalry sabre blade along +Y
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.11, 0),
      new THREE.Vector3(0, 0.45, 0.015),
      new THREE.Vector3(0, 0.78, 0.048),
      new THREE.Vector3(0, 1.06, 0.095)
    ]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.022, 6, false), bladeMat);
    blade.scale.set(0.28, 1, 1.45);
    blade.castShadow = true;
    g.add(blade);

    return g;
  }

  function makeFlintlockPistol() {
    const g = new THREE.Group();
    const wood = stdMat(0x5c3418, 0.56, 0.06);
    const steel = stdMat(0x565e69, 0.24, 0.9);
    const brass = stdMat(0xdcb442, 0.22, 0.9);

    // Barrel points along +Z
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.07, 0.30), wood);
    stock.position.set(0, 0.01, 0.14);
    g.add(stock);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.16, 10), wood);
    grip.position.set(0, -0.055, -0.02);
    grip.rotation.x = 0.48;
    g.add(grip);

    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), brass);
    pommel.position.set(0, -0.125, -0.055);
    g.add(pommel);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.023, 0.38, 12), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.048, 0.20);
    g.add(barrel);

    const muzzleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.035, 12), brass);
    muzzleRing.rotation.x = Math.PI / 2;
    muzzleRing.position.set(0, 0.048, 0.38);
    g.add(muzzleRing);

    return g;
  }

  function makeMusket() {
    const g = new THREE.Group();
    const wood = stdMat(0x5a361b, 0.62, 0.05);
    const steel = stdMat(0x636b78, 0.24, 0.9);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 1.02), wood);
    stock.position.set(0, 0, 0.44);
    g.add(stock);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.16, 10), steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.046, 0.62);
    g.add(barrel);

    const bayo = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.42, 6), stdMat(0xe6ecf2, 0.14, 0.95));
    bayo.rotation.x = Math.PI / 2;
    bayo.position.set(0, 0.046, 1.36);
    g.add(bayo);

    return g;
  }

  function makeWarhorn() {
    const g = new THREE.Group();
    const brass = stdMat(0xe6be46, 0.2, 0.94);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 18), brass);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 12, 1, true), brass);
    bell.position.set(0.08, -0.02, 0.12);
    bell.rotation.x = Math.PI / 2;
    g.add(coil, bell);
    return g;
  }

  function makeSpyglass() {
    const g = new THREE.Group();
    const brass = stdMat(0xe0b540, 0.2, 0.94);
    const leather = stdMat(0x4a2812, 0.68);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.36, 14), leather);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.16;
    g.add(body);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.040, 0.08, 14), brass);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.35;
    g.add(lens);
    return g;
  }

  // Properly shaped classic Napoleon Bicorne Hat
  function makeBicorneHat(isYouth) {
    const hat = new THREE.Group();
    const felt = stdMat(0x16171c, 0.84, 0.05);
    const gold = stdMat(0xe0ba4c, 0.24, 0.92);

    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 12), felt);
    crown.scale.set(1.02, 0.78, 0.96);
    hat.add(crown);

    const shape = new THREE.Shape();
    shape.moveTo(-0.36, 0.0);
    shape.quadraticCurveTo(0, 0.30, 0.36, 0.0);
    shape.lineTo(-0.36, 0.0);
    const brimGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
    brimGeo.center();

    const brimF = new THREE.Mesh(brimGeo, felt);
    brimF.position.set(0, 0.10, 0.12);
    brimF.rotation.x = -0.14;
    brimF.castShadow = true;
    hat.add(brimF);

    const brimB = new THREE.Mesh(brimGeo, felt);
    brimB.position.set(0, 0.11, -0.12);
    brimB.rotation.x = 0.14;
    hat.add(brimB);

    if (!isYouth) {
      const cBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 16), stdMat(0x1a3e8c, 0.45));
      cBlue.rotation.x = Math.PI / 2; cBlue.position.set(0.06, 0.10, 0.155);
      const cWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16), stdMat(0xf8f8f8, 0.45));
      cWhite.rotation.x = Math.PI / 2; cWhite.position.set(0.06, 0.10, 0.158);
      const cRed = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.026, 16), stdMat(0xc92222, 0.45));
      cRed.rotation.x = Math.PI / 2; cRed.position.set(0.06, 0.10, 0.161);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.015), gold);
      strap.position.set(0.06, 0.04, 0.15);
      hat.add(cBlue, cWhite, cRed, strap);
    }
    return hat;
  }

  function makeLaurelCrown() {
    const g = new THREE.Group();
    const gold = stdMat(0xffd659, 0.18, 0.94, { emissive: 0x543800, emissiveIntensity: 0.3 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.022, 10, 24), gold);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 6), gold);
      leaf.position.set(Math.cos(a) * 0.20, 0.045, Math.sin(a) * 0.20);
      leaf.rotation.z = Math.cos(a) * 0.4;
      leaf.rotation.x = -Math.sin(a) * 0.4;
      g.add(leaf);
    }
    return g;
  }

  function makeLimb(rTop, rBot, len, mat) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 12), mat);
    cyl.position.y = -len * 0.5;
    cyl.castShadow = true;
    const joint = new THREE.Mesh(new THREE.SphereGeometry(rTop, 10, 8), mat);
    g.add(cyl, joint);
    return g;
  }

  // Sculpted 3D Face Builder (Eyes, Irises, Eyebrows, Nose, Ears, Animated Lips & Mustaches!)
  function addDetailed3DFace(headGroup, opts) {
    const skinMat = opts.skinMat;
    const hairCol = opts.hairCol || 0x221a15;
    const isFemale = !!opts.isFemale;
    const hasMustache = !!opts.hasMustache;
    const eyeCol = opts.eyeCol || (isFemale ? 0x5c3c22 : 0x456880); // Napoleon's iconic piercing steel-blue eyes!

    const browMat = stdMat(hairCol, 0.78);
    const whiteMat = stdMat(0xf7f5f0, 0.22, 0.05);
    const irisMat = stdMat(eyeCol, 0.16, 0.25);
    const pupilMat = stdMat(0x0b0b0d, 0.08, 0.5);
    const lipMat = stdMat(isFemale ? 0xb54b52 : 0xb87a68, 0.45, 0.08);

    // 3D Recessed Eyes (Sclera + Iris + Pupil)
    [-0.062, 0.062].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), whiteMat);
      eye.position.set(ex, 0.024, 0.148);
      eye.scale.set(1.05, 0.88, 0.65);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), irisMat);
      iris.position.set(ex, 0.024, 0.161);
      iris.scale.set(1.0, 1.0, 0.45);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), pupilMat);
      pupil.position.set(ex, 0.024, 0.166);
      pupil.scale.set(1.0, 1.0, 0.4);

      headGroup.add(eye, iris, pupil);

      // Sculpted 3D Eyebrow
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.056, isFemale ? 0.011 : 0.017, 0.018), browMat);
      brow.position.set(ex, 0.058, 0.156);
      // Determined heroic brow angle for Napoleon & soldiers, graceful arch for Joséphine
      brow.rotation.z = isFemale ? (ex < 0 ? 0.14 : -0.14) : (ex < 0 ? -0.14 : 0.14);
      headGroup.add(brow);
    });

    // Subtle Natural Sculpted 3D Nose (Bridge + Rounded Tip)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.052, 0.032), skinMat);
    bridge.position.set(0, 0.002, 0.168);
    bridge.rotation.x = -0.18;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), skinMat);
    tip.position.set(0, -0.022, 0.182);
    tip.scale.set(1.1, 0.85, 0.9);
    headGroup.add(bridge, tip);

    // Sculpted 3D Mouth / Lips (animates when talking in movie scenes!)
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.068, 0.162);
    const upperLip = new THREE.Mesh(new THREE.BoxGeometry(isFemale ? 0.056 : 0.064, 0.013, 0.018), lipMat);
    upperLip.position.y = 0.006;
    const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(isFemale ? 0.052 : 0.058, 0.014, 0.018), lipMat);
    lowerLip.position.y = -0.007;
    mouthGroup.add(upperLip, lowerLip);
    headGroup.add(mouthGroup);
    headGroup.userData.mouth = mouthGroup;

    // Optional 3D Military Mustache (Old Guard Grenadiers & Cossacks!)
    if (hasMustache) {
      [-0.026, 0.026].forEach(mx => {
        const stache = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.022), browMat);
        stache.position.set(mx, -0.048, 0.172);
        stache.rotation.z = mx < 0 ? 0.18 : -0.18;
        headGroup.add(stache);
      });
    }

    // 3D Sculpted Ears
    [-0.162, 0.162].forEach(rx => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), skinMat);
      ear.scale.set(0.45, 1.25, 0.8);
      ear.position.set(rx, -0.005, 0.0);
      headGroup.add(ear);
    });
  }

  // Properly Proportioned Solid Humanoid Character (Feet planted at y=0, clean silhouette!)
  function createCharacter(opts) {
    const role = opts.role || "napoleon";
    const look = opts.look || "emperor";
    const scale = opts.scale || 1.0;

    const root = new THREE.Group();
    root.scale.setScalar(scale);

    let coatCol = 0x162442, lapelCol = 0xf2eee2, pantsCol = 0xf5f1e6, bootCol = 0x1a1513, skinCol = 0xe8be9c;
    let hatStyle = "bicorne", hasEpaulettes = true, hasGreatcoat = false, hasMantle = false;

    if (role === "napoleon") {
      if (look === "youth") { coatCol = 0x6b4f3a; lapelCol = 0xdccbb2; pantsCol = 0x4a3c2f; hatStyle = "hair"; hasEpaulettes = false; }
      else if (look === "cadet") { coatCol = 0x203866; lapelCol = 0xc93b3b; pantsCol = 0xeae6da; hatStyle = "bicorne"; }
      else if (look === "general") { coatCol = 0x16284c; lapelCol = 0xd9b343; pantsCol = 0xf2efe6; hatStyle = "bicorne"; }
      else if (look === "emperor") { coatCol = 0x14223d; lapelCol = 0xf7f4ea; pantsCol = 0xf8f6ef; hatStyle = "bicorne"; hasMantle = !!opts.coronationMantle; }
      else if (look === "greatcoat") { coatCol = 0x727880; lapelCol = 0x182540; pantsCol = 0xf2efe6; hatStyle = "bicorne"; hasGreatcoat = true; }
      else if (look === "exile") { coatCol = 0x52575e; lapelCol = 0x2d3238; pantsCol = 0xddd7c8; hatStyle = "exile_hat"; hasGreatcoat = true; hasEpaulettes = false; }
    } else if (role === "ally_french") { coatCol = 0x1b3366; lapelCol = 0xf2efe6; pantsCol = 0xf2efe6; hatStyle = "bearskin"; }
    else if (role === "ally_youth") { coatCol = 0x7c6348; lapelCol = 0xd9c8ae; pantsCol = 0x4e4236; hatStyle = "hair"; hasEpaulettes = false; }
    else if (role === "corsican_rival") { coatCol = 0x7a342c; lapelCol = 0xcab89c; pantsCol = 0x3b3026; hatStyle = "hair"; hasEpaulettes = false; }
    else if (role === "cadet") { coatCol = 0x8c2828; lapelCol = 0xd4b054; pantsCol = 0xe8e2d3; hatStyle = "shako"; }
    else if (role === "redcoat") { coatCol = 0xb81f22; lapelCol = 0xf7f4ed; pantsCol = 0xebe7dc; hatStyle = "shako"; }
    else if (role === "mamluk") { coatCol = 0x9e2c24; lapelCol = 0xe0ae38; pantsCol = 0xc79244; skinCol = 0xc48b60; hatStyle = "turban"; hasEpaulettes = false; }
    else if (role === "assassin" || role === "royalist") { coatCol = 0x23242b; lapelCol = 0x8c1f28; pantsCol = 0x2d2e36; hatStyle = "bicorne"; }
    else if (role === "austrian") { coatCol = 0xebe6d8; lapelCol = 0x9e2a2a; pantsCol = 0xdcd7ca; hatStyle = "shako"; }
    else if (role === "cossack") { coatCol = 0x21382b; lapelCol = 0x91302b; pantsCol = 0x262930; hatStyle = "fur_hat"; hasGreatcoat = true; }

    const coatMat = stdMat(coatCol, 0.72, 0.06);
    const lapelMat = stdMat(lapelCol, 0.68, 0.06);
    const pantsMat = stdMat(pantsCol, 0.76, 0.04);
    const bootMat = stdMat(bootCol, 0.36, 0.18);
    const skinMat = stdMat(skinCol, 0.58, 0.04);
    const goldMat = stdMat(0xe6be46, 0.22, 0.92);

    const body = new THREE.Group();
    root.add(body);

    // Legs (hip at y=0.88, boot sole flat at y=0.0)
    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.88, 0);
      const thigh = makeLimb(0.105, 0.088, 0.42, pantsMat);
      const boot = makeLimb(0.088, 0.072, 0.40, bootMat);
      boot.position.y = -0.42;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.22), bootMat);
      shoe.position.set(0, -0.845, 0.04);
      shoe.castShadow = true;
      leg.add(thigh, boot, shoe);
      body.add(leg);
      return leg;
    }
    const leftLeg = makeLeg(-0.14);
    const rightLeg = makeLeg(0.14);

    // Tailored Solid Torso
    const torso = new THREE.Group();
    torso.position.y = 0.88;
    body.add(torso);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.64, 14), coatMat);
    chest.scale.set(1.12, 1.0, 0.68);
    chest.position.y = 0.32;
    chest.castShadow = true; chest.receiveShadow = true;
    torso.add(chest);

    // Clean Fitted Front Waistcoat/Lapel Panel + Brass Buttons & Crossed Infantry Bandoliers!
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.04), lapelMat);
    lapel.position.set(0, 0.33, 0.155);
    torso.add(lapel);

    // Double-breasted brass uniform buttons
    for (let bi = 0; bi < 4; bi++) {
      [-0.065, 0.065].forEach(bx => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), goldMat);
        btn.position.set(bx, 0.18 + bi * 0.11, 0.178);
        torso.add(btn);
      });
    }

    // Gold officer collar + crossed white infantry crossbelts + field backpack for soldiers!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 12), role === "napoleon" ? goldMat : coatMat);
    collar.position.y = 0.66;
    torso.add(collar);

    if (role !== "napoleon" && role !== "ally_youth" && role !== "corsican_rival") {
      const strapMat = stdMat(0xf4f0e4, 0.72);
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.32), strapMat);
      s1.position.y = 0.34; s1.rotation.z = 0.52;
      const s2 = s1.clone(); s2.rotation.z = -0.52;
      torso.add(s1, s2);

      // Infantry leather field pack & rolled blanket on back
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.16), stdMat(0x4a3423, 0.82));
      pack.position.set(0, 0.36, -0.22); pack.castShadow = true;
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.38, 10), stdMat(0x9a9488, 0.85));
      roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.58, -0.22);
      torso.add(pack, roll);
    } else if (role === "napoleon") {
      // Gold Imperial Legion of Honor medal & hip sabre scabbard!
      const medal = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), goldMat);
      medal.position.set(-0.11, 0.45, 0.18);
      const scabbard = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.82, 8), stdMat(0x282624, 0.35, 0.78));
      scabbard.position.set(-0.24, -0.18, -0.06);
      scabbard.rotation.x = 0.42; scabbard.rotation.z = 0.18;
      torso.add(medal, scabbard);
    }

    // Elite Enemy Officer / Heavy Grenadier Visual Distinction
    if (opts.unitClass === "officer") {
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.28, 8), goldMat);
      plume.position.set(0, 0.48, 0.06);
      torso.userData.officerPlume = plume;
    } else if (opts.unitClass === "heavy") {
      [-0.30, 0.30].forEach(px => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), stdMat(0x525864, 0.3, 0.86));
        pauldron.position.set(px, 0.62, 0);
        torso.add(pauldron);
      });
    }

    // Waist Belt / Sash
    const beltMat = (role === "napoleon" && look !== "youth" && look !== "exile") ? stdMat(0xc41e26, 0.5) : stdMat(0x281e18, 0.6);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 14), beltMat);
    belt.scale.set(1.12, 1.0, 0.72);
    belt.position.y = 0.05;
    torso.add(belt);

    // Tailored Coat Skirt
    const skirtH = hasGreatcoat ? 0.62 : 0.36;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.20, hasGreatcoat ? 0.33 : 0.27, skirtH, 14), coatMat);
    skirt.scale.set(1.08, 1.0, 0.78);
    skirt.position.y = -skirtH * 0.5 + 0.04;
    skirt.castShadow = true;
    torso.add(skirt);

    // Clean Royal Coronation Mantle
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.04), stdMat(0x8c101a, 0.66, 0.08));
    cape.position.set(0, 0.06, -0.19);
    cape.rotation.x = 0.10;
    cape.visible = hasMantle;
    cape.castShadow = true;
    torso.add(cape);

    // Gold Epaulettes
    if (hasEpaulettes) {
      [-0.27, 0.27].forEach(ex => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.11), goldMat);
        ep.position.set(ex, 0.63, 0);
        torso.add(ep);
      });
    }

    // Neck & Properly Proportioned Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.81;
    torso.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 12), skinMat);
    neck.position.y = -0.12;
    headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), skinMat);
    head.scale.set(0.92, 1.06, 0.96);
    head.castShadow = true;
    headGroup.add(head);

    const hairColorHex = look === "exile" ? 0x5c5855 : 0x221a15;
    addDetailed3DFace(headGroup, {
      skinMat,
      hairCol: hairColorHex,
      isFemale: false,
      hasMustache: role === "ally_french" || role === "cossack",
      eyeCol: role === "napoleon" ? 0x4b7491 : 0x3b2d22
    });

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.184, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      stdMat(hairColorHex, 0.82)
    );
    hair.scale.set(0.94, 1.04, 0.98);
    hair.position.y = 0.02;
    headGroup.add(hair);

    let crownMesh = null;
    if (hatStyle === "bicorne") {
      const bicorne = makeBicorneHat(false);
      bicorne.position.y = 0.13;
      headGroup.add(bicorne);
      crownMesh = makeLaurelCrown();
      crownMesh.position.y = 0.15;
      crownMesh.visible = false;
      headGroup.add(crownMesh);
      headGroup.userData.bicorne = bicorne;
    } else if (hatStyle === "bearskin") {
      const bskin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.155, 0.40, 14), stdMat(0x161414, 0.92));
      bskin.position.y = 0.27; bskin.castShadow = true;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.03), goldMat);
      plate.position.set(0, 0.21, 0.165);
      headGroup.add(bskin, plate);
    } else if (hatStyle === "shako") {
      const shako = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.16, 0.26, 14), stdMat(0x1a1b20, 0.8));
      shako.position.y = 0.22;
      const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.014, 0.18, 8), stdMat(0xd92b2b, 0.7));
      plume.position.set(0, 0.39, 0.07);
      headGroup.add(shako, plume);
    } else if (hatStyle === "turban") {
      const turb = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.085, 10, 18), stdMat(0xf0e7d5, 0.82));
      turb.rotation.x = Math.PI / 2; turb.position.y = 0.13;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), stdMat(0x9e2520, 0.72));
      cap.position.y = 0.15;
      headGroup.add(turb, cap);
    } else if (hatStyle === "fur_hat") {
      const fur = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.185, 0.24, 14), stdMat(0x36281e, 0.92));
      fur.position.y = 0.18;
      headGroup.add(fur);
    } else if (hatStyle === "exile_hat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.035, 18), stdMat(0xc9ab70, 0.86));
      brim.position.y = 0.11;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.13, 14), stdMat(0xc9ab70, 0.86));
      top.position.y = 0.18;
      headGroup.add(brim, top);
    }

    // Arms & Hands
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.29, 0.59, 0);
    leftArm.add(makeLimb(0.075, 0.06, 0.52, coatMat));
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
    lHand.position.y = -0.54;
    leftArm.add(lHand);
    torso.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.29, 0.59, 0);
    rightArm.add(makeLimb(0.075, 0.06, 0.52, coatMat));
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
    rHand.position.y = -0.54;
    rightArm.add(rHand);

    const weaponSocket = new THREE.Group();
    weaponSocket.position.set(0, -0.54, 0.05);
    weaponSocket.rotation.x = Math.PI * 0.45;
    rightArm.add(weaponSocket);

    const sabre = makeSabre(opts.weapon === "wood_sword" || look === "youth");
    const pistol = makeFlintlockPistol();
    const spyglass = makeSpyglass();
    const musket = makeMusket();

    pistol.visible = false;
    spyglass.visible = false;
    musket.visible = false;
    if (opts.weapon === "bayonet") { sabre.visible = false; musket.visible = true; }
    else if (opts.weapon === "none") { sabre.visible = false; }

    weaponSocket.add(sabre, pistol, spyglass, musket);
    torso.add(rightArm);

    let hpBarFill = null, hpBarGroup = null;
    if (opts.showHpBar) {
      hpBarGroup = new THREE.Group();
      hpBarGroup.position.y = 2.25;
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.11), new THREE.MeshBasicMaterial({ color: 0x1a1412, side: THREE.DoubleSide }));
      hpBarFill = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.07), new THREE.MeshBasicMaterial({ color: opts.isAlly ? 0x4ca6e8 : 0xd62d36, side: THREE.DoubleSide }));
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

  // Properly Aligned First-Person Viewmodel Arms & Weapons
  function createFirstPersonRig(look, isWood) {
    const root = new THREE.Group();

    let coatCol = 0x14223d;
    if (look === "youth") coatCol = 0x6b4f3a;
    else if (look === "cadet") coatCol = 0x203866;
    else if (look === "greatcoat") coatCol = 0x727880;
    else if (look === "exile") coatCol = 0x52575e;

    const coatMat = stdMat(coatCol, 0.72, 0.06);
    const cuffMat = stdMat(look === "youth" ? 0xdccbb2 : 0xb81d24, 0.62, 0.08);
    const goldMat = stdMat(0xe6be46, 0.2, 0.94);
    const skinMat = stdMat(0xe8be9c, 0.56, 0.04);

    function makeArmModel() {
      const arm = new THREE.Group();
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.50, 12), coatMat);
      sleeve.rotation.x = Math.PI / 2;
      sleeve.position.set(0, -0.02, 0.24);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 0.085, 12), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.02, 0.02);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.008, 8, 16), goldMat);
      trim.position.set(0, -0.02, 0.06);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), skinMat);
      hand.scale.set(0.92, 0.85, 1.2);
      hand.position.set(0, -0.02, -0.05);
      arm.add(sleeve, cuff, trim, hand);
      return arm;
    }

    const rightArm = new THREE.Group();
    rightArm.position.set(0.30, -0.27, -0.44);
    rightArm.add(makeArmModel());

    // Sabre angled cleanly forward-left across First-Person view
    const sabre = makeSabre(isWood);
    sabre.position.set(-0.02, 0.02, -0.06);
    sabre.rotation.set(-0.78, 0.22, 0.24);
    sabre.scale.setScalar(0.88);

    // Flintlock Pistol aimed cleanly straight downrange (-Z)
    const pistol = makeFlintlockPistol();
    pistol.position.set(0, 0.03, -0.06);
    pistol.rotation.set(0, Math.PI, 0);
    pistol.visible = false;

    // Brass Spyglass aimed cleanly downrange (-Z)
    const spyglass = makeSpyglass();
    spyglass.position.set(0, 0.02, -0.06);
    spyglass.rotation.set(0, Math.PI, 0);
    spyglass.visible = false;

    // Brass Imperial Warhorn (Slot 4!)
    const warhorn = makeWarhorn();
    warhorn.position.set(-0.04, 0.04, -0.08);
    warhorn.rotation.set(0, Math.PI, 0);
    warhorn.visible = false;

    rightArm.add(sabre, pistol, spyglass, warhorn);
    root.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.36, -0.34, -0.42);
    leftArm.add(makeArmModel());
    root.add(leftArm);

    root.userData = { rightArm, leftArm, sabre, pistol, spyglass, warhorn };
    return root;
  }

  // Properly Proportioned Empress Joséphine Bonaparte
  function createJosephine() {
    const g = new THREE.Group();
    const silk = stdMat(0xf7efe0, 0.48, 0.08);
    const gold = stdMat(0xe8c052, 0.2, 0.94);
    const velvet = stdMat(0x941521, 0.65, 0.08);
    const skin = stdMat(0xf0c7a8, 0.54, 0.04);
    const hairMat = stdMat(0x3b2316, 0.72);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.48, 1.15, 20), silk);
    skirt.position.y = 0.575; skirt.castShadow = true; skirt.receiveShadow = true;
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.34, 16), silk);
    bodice.position.y = 1.32; bodice.castShadow = true;
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.026, 8, 20), gold);
    sash.rotation.x = Math.PI / 2; sash.position.y = 1.16;
    const train = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.25, 0.04), velvet);
    train.position.set(0, 0.66, -0.26); train.rotation.x = 0.22;
    g.add(skirt, bodice, sash, train);

    [-0.20, 0.20].forEach(ax => {
      const arm = makeLimb(0.052, 0.04, 0.46, skin);
      arm.position.set(ax, 1.40, 0.02);
      arm.rotation.x = -0.25;
      arm.rotation.z = ax < 0 ? 0.15 : -0.15;
      g.add(arm);
    });

    const jHeadGroup = new THREE.Group();
    jHeadGroup.position.y = 1.65;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), skin);
    head.scale.set(0.92, 1.05, 0.96); head.castShadow = true;
    jHeadGroup.add(head);
    addDetailed3DFace(jHeadGroup, {
      skinMat: skin,
      hairCol: 0x3b2316,
      isFemale: true,
      hasMustache: false,
      eyeCol: 0x5a3d24
    });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.172, 14, 12), hairMat);
    hair.position.set(0, 0.04, -0.04);
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 18, Math.PI), gold);
    tiara.position.set(0, 0.10, 0.04); tiara.rotation.x = -0.28;
    jHeadGroup.add(hair, tiara);
    g.add(jHeadGroup);
    g.userData.headGroup = jHeadGroup;
    return g;
  }

  // Properly Proportioned Solid Marengo Warhorse (No inverted saddlecloth, hooves grounded at y=0!)
  function createMarengo() {
    const horse = new THREE.Group();
    const coat = stdMat(0xf4f5f7, 0.5, 0.06);
    const maneMat = stdMat(0xdce0e6, 0.8);
    const hoofMat = stdMat(0x221e1b, 0.36, 0.18);
    const saddleMat = stdMat(0x941420, 0.64, 0.08);
    const goldMat = stdMat(0xe6be46, 0.22, 0.92);
    const leather = stdMat(0x3d2211, 0.5, 0.1);

    const body = new THREE.Group();
    body.position.y = 1.24;
    horse.add(body);

    // Solid seamless torso barrel + chest + hindquarters
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.15, 16), coat);
    barrel.rotation.x = Math.PI / 2;
    barrel.scale.set(0.92, 1.0, 1.02);
    barrel.castShadow = true; barrel.receiveShadow = true;
    body.add(barrel);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.365, 14, 12), coat);
    chest.position.set(0, 0.02, 0.54); chest.scale.set(0.92, 1.02, 1.0); chest.castShadow = true;
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.375, 14, 12), coat);
    haunch.position.set(0, 0.01, -0.54); haunch.scale.set(0.92, 1.02, 1.02); haunch.castShadow = true;
    body.add(chest, haunch);

    // Properly Fitted Imperial Crimson & Gold Saddlecloth (solid cap over back & sides!)
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, 0.82), saddleMat);
    cloth.position.set(0, 0.16, -0.02);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.055, 0.84), goldMat);
    trim.position.set(0, -0.04, -0.02);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), leather);
    saddle.position.set(0, 0.40, -0.02);
    body.add(cloth, trim, saddle);

    // Neck & Proper Sculpted Arabian Head
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0, 0.22, 0.66);
    body.add(neckGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.78, 12), coat);
    neck.position.set(0, 0.30, 0.14);
    neck.rotation.x = 0.42;
    neck.castShadow = true;
    neckGroup.add(neck);

    const maneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.70, 0.15), maneMat);
    maneMesh.position.set(0, 0.38, 0.01);
    maneMesh.rotation.x = 0.42;
    neckGroup.add(maneMesh);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.54), coat);
    head.position.set(0, 0.62, 0.42);
    head.rotation.x = 0.34;
    head.castShadow = true;
    neckGroup.add(head);

    // Bridle, golden bit, eyes & leather breastplate medallion!
    const eyeMat = stdMat(0x111010, 0.1, 0.5);
    [-0.125, 0.125].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
      eye.position.set(ex, 0.67, 0.44);
      neckGroup.add(eye);
    });
    const bridle = new THREE.Mesh(new THREE.BoxGeometry(0.265, 0.05, 0.06), leather);
    bridle.position.set(0, 0.54, 0.58);
    const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), goldMat);
    bit.rotation.z = Math.PI / 2; bit.position.set(0, 0.52, 0.58);
    const breastStrap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.08), leather);
    breastStrap.position.set(0, 0.05, 0.88);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 12), goldMat);
    medallion.rotation.x = Math.PI / 2; medallion.position.set(0, 0.05, 0.93);
    neckGroup.add(bridle, bit);
    body.add(breastStrap, medallion);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.16, 8), coat);
    earL.position.set(-0.08, 0.80, 0.28);
    const earR = earL.clone(); earR.position.x = 0.08;
    neckGroup.add(earL, earR);

    // Tail
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.78, 10), maneMat);
    tail.position.set(0, -0.14, -0.92);
    tail.rotation.x = -0.28;
    body.add(tail);

    // 4 Grounded Legs (hooves touch y=0!)
    function makeHorseLeg(x, z) {
      const leg = new THREE.Group();
      leg.position.set(x, -0.16, z);
      const upper = makeLimb(0.10, 0.072, 0.50, coat);
      const lower = makeLimb(0.068, 0.055, 0.46, coat);
      lower.position.y = -0.50;
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.12, 10), hoofMat);
      hoof.position.y = -1.02;
      leg.add(upper, lower, hoof);
      body.add(leg);
      return leg;
    }

    const legs = [
      makeHorseLeg(-0.22, 0.52),
      makeHorseLeg(0.22, 0.52),
      makeHorseLeg(-0.22, -0.54),
      makeHorseLeg(0.22, -0.54)
    ];

    horse.userData.rig = { body, neckGroup, tail, legs };
    return horse;
  }

  // Solid Cast-Bronze 12-Pounder Cannon with Proper Carriage & Spoked Wheels
  function createCannon() {
    const g = new THREE.Group();
    const wood = stdMat(0x5c3c22, 0.74, 0.05);
    const bronze = stdMat(0xc4943e, 0.24, 0.92);
    const iron = stdMat(0x282b30, 0.36, 0.88);

    const bPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.12, 0.04),
      new THREE.Vector2(0.21, 0.14),
      new THREE.Vector2(0.19, 0.75),
      new THREE.Vector2(0.145, 1.55),
      new THREE.Vector2(0.165, 1.92),
      new THREE.Vector2(0.13, 2.0)
    ];
    const barrel = new THREE.Mesh(new THREE.LatheGeometry(bPts, 16), bronze);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.94, -0.72);
    barrel.castShadow = true;
    g.add(barrel);

    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 2.05), wood);
    carriage.position.set(0, 0.56, -0.32);
    carriage.castShadow = true;
    g.add(carriage);

    [-0.48, 0.48].forEach(x => {
      const wGrp = new THREE.Group();
      wGrp.position.set(x, 0.56, 0.2);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.06, 10, 20), wood);
      rim.rotation.y = Math.PI / 2; rim.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.18, 10), iron);
      hub.rotation.z = Math.PI / 2;
      wGrp.add(rim, hub);
      for (let s = 0; s < 6; s++) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.06, 6), wood);
        sp.rotation.x = (s / 6) * Math.PI;
        wGrp.add(sp);
      }
      g.add(wGrp);
    });

    g.userData.barrel = barrel;
    return g;
  }

  function createFlag(color1, color2, color3) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 4.5, 10), stdMat(0x4a3018, 0.68));
    pole.position.y = 2.25; pole.castShadow = true;
    g.add(pole);

    const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 8), stdMat(0xebc44b, 0.2, 0.94));
    eagle.position.y = 4.65;
    g.add(eagle);

    const clothGroup = new THREE.Group();
    clothGroup.position.set(0.05, 3.72, 0);
    [color1, color2, color3].forEach((c, idx) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.18, 0.03), stdMat(c, 0.72));
      seg.position.x = 0.32 + idx * 0.63;
      clothGroup.add(seg);
    });
    g.add(clothGroup);
    g.userData.cloth = clothGroup;
    return g;
  }

  // Properly Shaped 18th-Century Wooden Warship (Solid Hull, Deck, Quarterdeck, Bowsprit & Sails!)
  function createWarship(burning) {
    const g = new THREE.Group();
    const wood = stdMat(0x4a311e, 0.76);
    const deckMat = stdMat(0x735235, 0.8);
    const sailMat = stdMat(0xeee6d5, 0.84, 0.02, { side: THREE.DoubleSide });

    // Solid ship hull + tapered bow + raised stern quarterdeck
    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 5.2), wood);
    mainHull.position.set(0, 1.6, 0);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.6, 6.2, 4), wood);
    bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4;
    bow.scale.set(0.82, 1.0, 1.0);
    bow.position.set(11.0, 1.8, 0);
    const stern = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 5.0), wood);
    stern.position.set(-6.0, 4.4, 0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.3, 4.8), deckMat);
    deck.position.set(0, 3.7, 0);
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 7.5, 8), wood);
    bowsprit.rotation.z = -1.18;
    bowsprit.position.set(13.2, 4.5, 0);
    g.add(mainHull, bow, stern, deck, bowsprit);

    // 3 Tall Masts + Horizontal Yardarms + Sails
    [-4.5, 0.5, 5.2].forEach((mx, i) => {
      const mh = i === 1 ? 16.5 : 13.0;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, mh, 10), wood);
      mast.position.set(mx, 3.5 + mh * 0.5, 0);
      const yard1 = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 6.2, 8), wood);
      yard1.rotation.x = Math.PI / 2; yard1.position.set(mx, 3.5 + mh * 0.58, 0);
      const sail1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, mh * 0.36, 5.6), sailMat);
      sail1.position.set(mx + 0.3, 3.5 + mh * 0.42, 0);
      g.add(mast, yard1, sail1);
    });

    if (burning) {
      const fire = createCampfire();
      fire.scale.setScalar(3.0);
      fire.position.set(0, 3.8, 0);
      g.add(fire);
      g.userData.fire = fire;
    }
    return g;
  }

  // Solid Rectangular Timber Scaffold & Guillotine (Place de la Révolution 1793!)
  function createRevolutionScaffold() {
    const g = new THREE.Group();
    const timber = stdMat(0x4a311e, 0.84);
    const steel = stdMat(0xdce2e8, 0.16, 0.94);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.8, 7.6), timber);
    platform.position.y = 0.9; platform.castShadow = true; platform.receiveShadow = true;
    g.add(platform);

    // Front wooden steps
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.65), timber);
      step.position.set(0, 0.22 + s * 0.42, 4.1 + (3 - s) * 0.55);
      g.add(step);
    }

    // Guillotine uprights & crossbeam
    [-1.05, 1.05].forEach(px => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 6.2, 0.26), timber);
      post.position.set(px, 4.9, 0); post.castShadow = true;
      g.add(post);
    });
    const cross = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.30, 0.30), timber);
    cross.position.set(0, 7.9, 0);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.45, 0.08), steel);
    blade.position.set(0, 6.8, 0); blade.rotation.z = 0.24;
    g.add(cross, blade);
    g.userData.blade = blade;

    return g;
  }

  // Properly Proportioned Solid Moscow Cathedral with Gilded Onion Domes!
  function createMoscowCathedral() {
    const g = new THREE.Group();
    const wallMat = stdMat(0xd8cbb8, 0.74);
    const trimMat = stdMat(0x9e2420, 0.55);
    const domeGold = stdMat(0xe8bd48, 0.18, 0.94);

    // Solid square cathedral base + cornice
    const base = new THREE.Mesh(new THREE.BoxGeometry(15, 11, 15), wallMat);
    base.position.y = 5.5; base.castShadow = true; base.receiveShadow = true;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.9, 15.6), trimMat);
    cornice.position.y = 11.2;
    g.add(base, cornice);

    const onionPts = [
      new THREE.Vector2(1.7, 0.0),
      new THREE.Vector2(2.8, 1.5),
      new THREE.Vector2(2.3, 3.2),
      new THREE.Vector2(1.0, 4.6),
      new THREE.Vector2(0.18, 6.0),
      new THREE.Vector2(0.0, 7.0)
    ];
    const onionGeo = new THREE.LatheGeometry(onionPts, 18);

    const mainTower = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 8.5, 16), wallMat);
    mainTower.position.y = 15.2;
    const mainDome = new THREE.Mesh(onionGeo, domeGold);
    mainDome.position.y = 19.2;
    g.add(mainTower, mainDome);

    [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]].forEach(([tx, tz], i) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 6.5, 14), wallMat);
      t.position.set(tx, 14.0, tz);
      const d = new THREE.Mesh(onionGeo, i % 2 === 0 ? trimMat : domeGold);
      d.scale.setScalar(0.55);
      d.position.set(tx, 17.0, tz);
      g.add(t, d);
    });
    return g;
  }

  function createCampfire() {
    const g = new THREE.Group();
    const wood = stdMat(0x3a2414, 0.88);
    for (let i = 0; i < 5; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 8), wood);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 5) * Math.PI;
      log.position.y = 0.1;
      g.add(log);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 8), new THREE.MeshBasicMaterial({ color: 0xff7b29 }));
    flame.position.y = 0.58;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xffe891 }));
    inner.position.y = 0.42;
    const light = new THREE.PointLight(0xff8433, 2.4, 20, 1.5);
    light.position.y = 1.2;
    g.add(flame, inner, light);

    g.userData.flame = flame;
    g.userData.light = light;
    return g;
  }

  // ==================== DETAILED BATTLEFIELD & ARCHITECTURAL PROPS ====================
  function createBarricade() {
    const g = new THREE.Group();
    const wood = stdMat(0x5b3d24, 0.84);
    const iron = stdMat(0x3a3d42, 0.4, 0.85);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.4, 10), wood);
    beam.rotation.z = Math.PI / 2; beam.position.y = 1.05; beam.castShadow = true;
    g.add(beam);
    for (let x = -1.6; x <= 1.6; x += 0.8) {
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.3, 6), wood);
      s1.position.set(x, 1.05, 0); s1.rotation.x = 0.68; s1.castShadow = true;
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.3, 6), wood);
      s2.position.set(x, 1.05, 0); s2.rotation.x = -0.68; s2.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), iron);
      tip.position.set(x, 1.9, 0.72); tip.rotation.x = 0.68;
      g.add(s1, s2, tip);
    }
    return g;
  }

  function createSupplyCluster() {
    const g = new THREE.Group();
    const wood = stdMat(0x6e4a2b, 0.82);
    const darkWood = stdMat(0x4d311a, 0.85);
    const iron = stdMat(0x282a2e, 0.4, 0.82);

    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.3), wood);
    crate1.position.set(-0.6, 0.55, 0); crate1.castShadow = true; crate1.receiveShadow = true;
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), darkWood);
    crate2.position.set(-0.55, 1.52, -0.05); crate2.rotation.y = 0.35; crate2.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 1.15, 12), darkWood);
    barrel.position.set(0.65, 0.575, 0.25); barrel.castShadow = true;
    const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 16), iron);
    hoop1.rotation.x = Math.PI / 2; hoop1.position.set(0.65, 0.85, 0.25);
    const hoop2 = hoop1.clone(); hoop2.position.y = 0.3;
    g.add(crate1, crate2, barrel, hoop1, hoop2);
    return g;
  }

  function createStreetLantern() {
    const g = new THREE.Group();
    const iron = stdMat(0x1f2126, 0.35, 0.86);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 4.2, 10), iron);
    post.position.y = 2.1; post.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), iron);
    arm.position.set(0.32, 4.05, 0);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.34), new THREE.MeshBasicMaterial({ color: 0xffd580 }));
    lamp.position.set(0.62, 3.78, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 4), iron);
    cap.position.set(0.62, 4.12, 0); cap.rotation.y = Math.PI / 4;
    const light = new THREE.PointLight(0xffb859, 1.5, 18, 1.6);
    light.position.set(0.62, 3.6, 0);
    g.add(post, arm, lamp, cap, light);
    return g;
  }

  function createStoneFountain() {
    const g = new THREE.Group();
    const stone = stdMat(0xa89f92, 0.68, 0.06);
    const water = stdMat(0x3a7ca5, 0.12, 0.35);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 0.95, 20), stone);
    basin.position.y = 0.475; basin.castShadow = true; basin.receiveShadow = true;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.0, 20), water);
    pool.rotation.x = -Math.PI / 2; pool.position.y = 0.88;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.4, 14), stone);
    pedestal.position.y = 1.6;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.45, 0.45, 16), stone);
    bowl.position.y = 2.7;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), stdMat(0xdcb442, 0.25, 0.88));
    finial.position.y = 3.25;
    g.add(basin, pool, pedestal, bowl, finial);
    return g;
  }

  function createChandelier() {
    const g = new THREE.Group();
    const gold = stdMat(0xe6be46, 0.2, 0.94);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5.5, 6), gold);
    chain.position.y = 2.75;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 8, 22), gold);
    ring.rotation.x = Math.PI / 2;
    g.add(chain, ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe28a }));
      flame.position.set(Math.cos(a) * 1.5, 0.2, Math.sin(a) * 1.5);
      g.add(flame);
    }
    const light = new THREE.PointLight(0xffcb70, 2.1, 26, 1.4);
    light.position.y = -0.5;
    g.add(light);
    return g;
  }

  return {
    stdMat,
    createCharacter,
    createFirstPersonRig,
    createJosephine,
    createMarengo,
    createCannon,
    createFlag,
    createWarship,
    createRevolutionScaffold,
    createMoscowCathedral,
    createCampfire,
    createBarricade,
    createSupplyCluster,
    createStreetLantern,
    createStoneFountain,
    createChandelier,
    makeLaurelCrown
  };
})();
