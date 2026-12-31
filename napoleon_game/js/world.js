/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Properly Proportioned Solid Biomes, Real AABB/Cylinder Solid Block Collisions,
   Animated GLSL Ocean, Wet Reflections & Shattering Austerlitz Ice Pond!
   ============================================================================ */

window.NapoleonWorld = (function () {
  let scene = null;
  let rendererRef = null;
  let worldGroup = null;
  let skyMesh = null;
  let sunLight = null;
  let hemiLight = null;
  let envMapTex = null;
  let currentChapter = null;

  const animatedFlags = [];
  const animatedFires = [];
  const animatedBeacons = [];
  const animatedShips = [];
  const solidColliders = []; // { type: 'box'|'cyl', x, z, hw, hd, r }
  let weatherPoints = null;
  let weatherVelocities = null;
  let waterMesh = null;
  let artilleryReticle = null;
  let frozenPondCenter = null;
  let frozenPondRadius = 0;
  let lightningTimer = 6;
  let lightningFlash = 0;

  // VFX Pools
  const particles = [];
  const smokeMatCache = {};
  const cannonballs = [];
  const bullets = [];
  const shockwaves = [];
  const slashArcs = [];

  function init(threeScene, threeRenderer) {
    scene = threeScene;
    rendererRef = threeRenderer;
    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    hemiLight = new THREE.HemisphereLight(0xffeedd, 0x3b332b, 0.78);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xffd599, 1.9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 230;
    const d = 58;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const ringGeo = new THREE.RingGeometry(3.4, 4.1, 36);
    ringGeo.rotateX(-Math.PI / 2);
    artilleryReticle = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xff5233, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    artilleryReticle.visible = false;
    scene.add(artilleryReticle);
  }

  // ==================== SOLID BLOCK COLLISION SYSTEM ====================
  function addSolidBox(x, z, w, d) {
    solidColliders.push({ type: "box", x, z, hw: w * 0.5, hd: d * 0.5 });
  }
  function addSolidCylinder(x, z, r) {
    solidColliders.push({ type: "cyl", x, z, r });
  }

  // Smoothly push entities out of all solid walls, buildings, pillars, cannons & trees!
  function resolveCollisions(pos, radius = 0.6) {
    for (let i = 0; i < solidColliders.length; i++) {
      const c = solidColliders[i];
      if (c.type === "box") {
        const minX = c.x - c.hw - radius;
        const maxX = c.x + c.hw + radius;
        const minZ = c.z - c.hd - radius;
        const maxZ = c.z + c.hd + radius;
        if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
          const dl = pos.x - minX;
          const dr = maxX - pos.x;
          const dt = pos.z - minZ;
          const db = maxZ - pos.z;
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) pos.x = minX;
          else if (m === dr) pos.x = maxX;
          else if (m === dt) pos.z = minZ;
          else pos.z = maxZ;
        }
      } else {
        const dx = pos.x - c.x;
        const dz = pos.z - c.z;
        const distSq = dx * dx + dz * dz;
        const minDist = c.r + radius;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          pos.x = c.x + (dx / dist) * minDist;
          pos.z = c.z + (dz / dist) * minDist;
        }
      }
    }
  }

  function getTerrainHeight(x, z) {
    if (!currentChapter) return 0;
    const b = currentChapter.biome;
    if (b === "coronation" || b === "brienne" || b === "paris_revolution" || b === "paris_grapeshot") return 0;
    if (b === "st_helena") {
      let h = Math.sin(x * 0.036) * 0.8 + Math.cos(z * 0.042) * 0.7;
      if (z < -48) h -= Math.pow((-48 - z) * 0.16, 1.55) * 2.4;
      return h;
    }
    if (b === "egypt") {
      return Math.sin(x * 0.032) * Math.cos(z * 0.032) * 1.8 + Math.sin((x + z) * 0.065) * 0.4;
    }
    if (b === "austerlitz") {
      const dPond = Math.hypot(x - 0, z - (-14));
      if (dPond < 24) return 0;
      const blend = Math.min(1, (dPond - 24) / 14);
      const ridge = Math.max(0, -(z + 18) * 0.08) * 2.0;
      return blend * (Math.sin(x * 0.038) * 1.0 + Math.cos(z * 0.038) * 0.8 + Math.min(ridge, 5.6));
    }
    if (b === "waterloo") {
      const ridge = Math.max(0, -z * 0.06) * 1.5;
      return Math.sin(x * 0.036) * 1.0 + Math.cos(z * 0.036) * 0.8 + Math.min(ridge, 5.2);
    }
    if (b === "elba") {
      const valley = Math.pow(Math.abs(x) * 0.024, 2) * 3.4;
      return Math.sin(z * 0.045) * 0.65 + Math.min(valley, 8.0);
    }
    return Math.sin(x * 0.04) * 0.9 + Math.cos(z * 0.04) * 0.8;
  }

  function clearWorld() {
    while (worldGroup.children.length > 0) {
      worldGroup.remove(worldGroup.children.pop());
    }
    if (skyMesh) { scene.remove(skyMesh); skyMesh = null; }
    if (envMapTex) { envMapTex.dispose(); envMapTex = null; }
    animatedFlags.length = 0;
    animatedFires.length = 0;
    animatedBeacons.length = 0;
    animatedShips.length = 0;
    solidColliders.length = 0;
    weatherPoints = null;
    waterMesh = null;
    frozenPondCenter = null;
    frozenPondRadius = 0;

    particles.forEach(p => scene.remove(p.mesh)); particles.length = 0;
    cannonballs.forEach(c => scene.remove(c.mesh)); cannonballs.length = 0;
    bullets.forEach(b => scene.remove(b.mesh)); bullets.length = 0;
    shockwaves.forEach(s => scene.remove(s.mesh)); shockwaves.length = 0;
    slashArcs.forEach(a => scene.remove(a.mesh)); slashArcs.length = 0;
    worldGroup.userData.staticBlade = null;
    worldGroup.userData.staticJosephine = null;
    worldGroup.userData.displayCrown = null;
  }

  // Properly Shaped Solid Trees with Solid Trunk Colliders
  function addTree(x, z, style) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);

    const trunkMat = NapoleonModels.stdMat(style === "birch" ? 0xdcd7cd : 0x523722, 0.85, 0.04);
    const trunkH = style === "cypress" ? 3.2 : (style === "palm" ? 6.6 : 4.0);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.34, trunkH, 10), trunkMat);
    trunk.position.y = trunkH * 0.5;
    trunk.castShadow = true;
    g.add(trunk);

    if (style === "cypress") {
      // Classic tall tapered Mediterranean cypress tree
      const fol = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6.8, 12), NapoleonModels.stdMat(0x284725, 0.84));
      fol.position.y = 4.8; fol.castShadow = true;
      g.add(fol);
    } else if (style === "palm") {
      const leafMat = NapoleonModels.stdMat(0x3a6e29, 0.74, 0.05);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 3.2), leafMat);
        frond.position.set(Math.cos(a) * 1.35, trunkH - 0.15, Math.sin(a) * 1.35);
        frond.rotation.y = -a + Math.PI / 2;
        frond.rotation.x = 0.34;
        frond.castShadow = true;
        g.add(frond);
      }
    } else if (style === "snow_pine") {
      const pineMat = NapoleonModels.stdMat(0x23382b, 0.88);
      const snowMat = NapoleonModels.stdMat(0xeef5fc, 0.78);
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3 - i * 0.45, 2.8, 12), pineMat);
        cone.position.y = 3.2 + i * 1.7; cone.castShadow = true;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.65 - i * 0.35, 1.0, 12), snowMat);
        cap.position.y = 4.15 + i * 1.7;
        g.add(cone, cap);
      }
    } else {
      const col = style === "autumn" ? 0xa65c28 : (style === "olive" ? 0x5c7342 : 0x335228);
      const fMat = NapoleonModels.stdMat(col, 0.82);
      const mainCrown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 12), fMat);
      mainCrown.position.y = trunkH + 1.1; mainCrown.scale.set(1.15, 0.85, 1.15); mainCrown.castShadow = true;
      g.add(mainCrown);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const sub = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 10), fMat);
        sub.position.set(Math.cos(ang) * 1.25, trunkH + 0.55, Math.sin(ang) * 1.25);
        sub.castShadow = true;
        g.add(sub);
      }
    }

    worldGroup.add(g);
    addSolidCylinder(x, z, 0.55); // Solid tree trunk!
  }

  // Properly Proportioned Solid European Building (Exact-Fit Pitched Gable Roof + Solid AABB Collider!)
  function addBuilding(x, z, w, h, d, wallCol, roofCol, rotY = 0, addLantern = false) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const stoneSet = NapoleonTextures.createStoneSet();
    const wallMat = new THREE.MeshStandardMaterial({
      color: wallCol,
      map: stoneSet.map,
      bumpMap: stoneSet.bumpMap,
      bumpScale: 0.14,
      roughness: 0.8
    });
    const roofMat = NapoleonModels.stdMat(roofCol, 0.68, 0.1);
    const trimMat = NapoleonModels.stdMat(0x4a3d33, 0.78);

    // Solid masonry walls block
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    wall.position.y = h * 0.5;
    wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);

    // Stone roof cornice ledge
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.35, d + 0.5), trimMat);
    cornice.position.y = h + 0.12;
    g.add(cornice);

    // Exact-Fit Solid Pitched Gable Roof (matches w and d perfectly — NEVER oversized!)
    const roofH = Math.min(3.8, Math.max(1.8, Math.min(w, d) * 0.34));
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-d * 0.52, 0);
    roofShape.lineTo(0, roofH);
    roofShape.lineTo(d * 0.52, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: w + 0.4, bevelEnabled: false });
    roofGeo.rotateY(Math.PI / 2);
    roofGeo.translate(-(w + 0.4) * 0.5, h + 0.25, 0);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.castShadow = true;
    g.add(roof);

    // Solid Chimney
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.95), wallMat);
    chim.position.set(w * 0.28, h + roofH * 0.75, -d * 0.18);
    g.add(chim);

    // Solid Wooden Front Door + Warm Glowing Windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.15), NapoleonModels.stdMat(0x472d1b, 0.75));
    door.position.set(0, 1.3, d * 0.5 + 0.04);
    g.add(door);

    const winMat = new THREE.MeshBasicMaterial({ color: 0xffc770 });
    const cols = Math.max(2, Math.floor(w / 4));
    for (let i = 0; i < cols; i++) {
      const wx = ((i + 0.5) / cols - 0.5) * (w - 2.2);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.45, 0.12), winMat);
      win.position.set(wx, h * 0.62, d * 0.5 + 0.04);
      g.add(win);
    }

    if (addLantern) {
      const l = new THREE.PointLight(0xffb454, 1.8, 22, 1.6);
      l.position.set(0, 3.6, d * 0.5 + 1.8);
      g.add(l);
    }

    worldGroup.add(g);

    // Register solid AABB collision matching the building footprint (accounting for rotY)
    const cos = Math.abs(Math.cos(rotY)), sin = Math.abs(Math.sin(rotY));
    addSolidBox(x, z, w * cos + d * sin, d * cos + w * sin);
    return g;
  }

  // Solid Thick Stone Fort Wall Block with Crenellations (Battlements)
  function addSolidFortWall(x, z, w, h, d) {
    const stoneSet = NapoleonTextures.createStoneSet();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7b746a,
      map: stoneSet.map,
      bumpMap: stoneSet.bumpMap,
      bumpScale: 0.16,
      roughness: 0.88
    });
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const main = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    main.position.y = h * 0.5;
    main.castShadow = true; main.receiveShadow = true;
    g.add(main);

    // Battlement merlons along top
    const merlons = Math.max(2, Math.floor(w / 2.2));
    for (let i = 0; i < merlons; i++) {
      const mx = ((i + 0.5) / merlons - 0.5) * (w - 0.8);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, d + 0.1), mat);
      m.position.set(mx, h + 0.35, 0);
      m.castShadow = true;
      g.add(m);
    }

    worldGroup.add(g);
    addSolidBox(x, z, w, d);
  }

  // Distant 3D Mountain Range / Horizon Silhouettes so every world feels vast & real!
  function addHorizonMountains(chapter) {
    if (chapter.biome === "coronation") return;
    const isDesert = chapter.biome === "egypt";
    const isSnow = chapter.biome === "russia" || chapter.biome === "austerlitz" || chapter.biome === "elba";
    const col = isDesert ? 0xb88b52 : (isSnow ? 0x6f7c8c : 0x3a4742);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.94, metalness: 0.02 });
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      // Leave ocean open to the north (-Z) on coastal maps
      if ((chapter.biome === "corsica" || chapter.biome === "toulon" || chapter.biome === "st_helena") && Math.sin(a) < -0.35) continue;
      const dist = 148 + (i % 3) * 18;
      const h = isDesert ? 16 + (i % 4) * 7 : 26 + (i % 5) * 11;
      const r = 28 + (i % 3) * 12;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
      peak.position.set(Math.cos(a) * dist, h * 0.42 - 4, Math.sin(a) * dist);
      peak.rotation.y = i * 0.8;
      worldGroup.add(peak);
    }
  }

  function addSolidBarricade(x, z, rotY = 0) {
    const b = NapoleonModels.createBarricade();
    b.position.set(x, getTerrainHeight(x, z), z);
    b.rotation.y = rotY;
    worldGroup.add(b);
    const cos = Math.abs(Math.cos(rotY)), sin = Math.abs(Math.sin(rotY));
    addSolidBox(x, z, 4.4 * cos + 1.4 * sin, 1.4 * cos + 4.4 * sin);
  }

  function addSolidSupplies(x, z) {
    const s = NapoleonModels.createSupplyCluster();
    s.position.set(x, getTerrainHeight(x, z), z);
    worldGroup.add(s);
    addSolidBox(x, z, 2.4, 1.6);
  }

  function addSolidLantern(x, z, rotY = 0) {
    const l = NapoleonModels.createStreetLantern();
    l.position.set(x, getTerrainHeight(x, z), z);
    l.rotation.y = rotY;
    worldGroup.add(l);
    addSolidCylinder(x, z, 0.35);
  }

  function addSolidFountain(x, z) {
    const f = NapoleonModels.createStoneFountain();
    f.position.set(x, getTerrainHeight(x, z), z);
    worldGroup.add(f);
    addSolidCylinder(x, z, 3.7);
  }

  function addSolidRock(x, z, scale = 1.4) {
    const r = new THREE.Mesh(
      new THREE.DodecahedronGeometry(scale, 1),
      NapoleonModels.stdMat(0x635d55, 0.92, 0.04)
    );
    r.scale.set(1.2, 0.72, 1.0);
    r.position.set(x, getTerrainHeight(x, z) + scale * 0.35, z);
    r.castShadow = true; r.receiveShadow = true;
    worldGroup.add(r);
    addSolidCylinder(x, z, scale * 1.05);
  }

  function addSolidCannon(x, z, rotY = Math.PI) {
    const c = NapoleonModels.createCannon();
    c.position.set(x, getTerrainHeight(x, z), z);
    c.rotation.y = rotY;
    worldGroup.add(c);
    addSolidCylinder(x, z, 1.15);
    return c;
  }

  function addInstancedGrass(chapter) {
    if (["coronation", "egypt", "brienne", "paris_revolution", "paris_grapeshot"].includes(chapter.biome)) return;
    const count = chapter.biome === "russia" ? 360 : 780;
    const geo = new THREE.ConeGeometry(0.11, 0.78, 5);
    geo.translate(0, 0.38, 0);
    const col = chapter.biome === "russia" ? 0x9aa39e : (chapter.biome === "waterloo" ? 0x4b5732 : 0x566e34);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 124;
      const z = (Math.random() - 0.5) * 124;
      if (chapter.biome === "austerlitz" && Math.hypot(x, z + 14) < 23) continue;
      const y = getTerrainHeight(x, z);
      dummy.position.set(x, y, z);
      dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI, (Math.random() - 0.5) * 0.25);
      const s = 0.72 + Math.random() * 1.1;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    worldGroup.add(inst);
  }

  function buildWeather(weatherType) {
    if (!weatherType || weatherType === "none") return;
    const count = weatherType === "rain" ? 1200 : (weatherType === "snow" ? 1100 : 480);
    const positions = new Float32Array(count * 3);
    weatherVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 112;
      positions[i * 3 + 1] = Math.random() * 34;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 112;

      if (weatherType === "rain") {
        weatherVelocities[i * 3] = -2.4; weatherVelocities[i * 3 + 1] = -28 - Math.random() * 8; weatherVelocities[i * 3 + 2] = -1.5;
      } else if (weatherType === "snow") {
        weatherVelocities[i * 3] = -5.8 - Math.random() * 3; weatherVelocities[i * 3 + 1] = -4.2 - Math.random() * 2; weatherVelocities[i * 3 + 2] = 2.2;
      } else if (weatherType === "sand") {
        weatherVelocities[i * 3] = 9.5 + Math.random() * 5; weatherVelocities[i * 3 + 1] = -0.35; weatherVelocities[i * 3 + 2] = 2.5;
      } else if (weatherType === "embers") {
        weatherVelocities[i * 3] = (Math.random() - 0.5) * 1.4; weatherVelocities[i * 3 + 1] = 1.7 + Math.random() * 1.5; weatherVelocities[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      } else {
        weatherVelocities[i * 3] = 1.3; weatherVelocities[i * 3 + 1] = -1.1 - Math.random(); weatherVelocities[i * 3 + 2] = 0.6;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    let col = 0xfff2d6, size = 0.24, opacity = 0.58;
    if (weatherType === "rain") { col = 0xb8d0e6; size = 0.28; opacity = 0.54; }
    else if (weatherType === "snow") { col = 0xffffff; size = 0.36; opacity = 0.88; }
    else if (weatherType === "sand") { col = 0xf0c27d; size = 0.30; opacity = 0.44; }
    else if (weatherType === "embers") { col = 0xffa647; size = 0.28; opacity = 0.88; }
    else if (weatherType === "leaves") { col = 0xd17128; size = 0.34; opacity = 0.8; }

    const mat = new THREE.PointsMaterial({ color: col, size, transparent: true, opacity, depthWrite: false });
    weatherPoints = new THREE.Points(geo, mat);
    weatherPoints.userData.type = weatherType;
    worldGroup.add(weatherPoints);
  }

  function createBeacon(x, z, label, color = 0xffcc4d) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.95, 14, 20, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 7;
    g.add(beam);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.08, 10, 32),
      new THREE.MeshBasicMaterial({ color })
    );
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.25;
    g.add(ring);

    const light = new THREE.PointLight(color, 2.4, 18);
    light.position.y = 2.2;
    g.add(light);

    g.userData = { label, beam, ring, active: true };
    worldGroup.add(g);
    animatedBeacons.push(g);
    return g;
  }

  function buildBiomeLandmarks(chapter) {
    const b = chapter.biome;
    const stoneSet = NapoleonTextures.createStoneSet();

    if (b === "corsica") {
      addBuilding(-22, -26, 12, 7.5, 9, 0xdfc8a2, 0xb05034, 0.25, true);
      addBuilding(26, -20, 10, 6.0, 8, 0xd9c098, 0xa3482f, -0.3, true);

      // Solid thick stone Corsican fort walls with battlements + supply crates & boulders!
      addSolidFortWall(-9, 10, 10, 2.4, 1.8);
      addSolidFortWall(9, 10, 10, 2.4, 1.8);
      addSolidSupplies(-6, 13);
      addSolidSupplies(6, 13);
      addSolidRock(-18, -4, 2.1);
      addSolidRock(19, 2, 1.8);
      addSolidBarricade(-14, 0, 0.3);
      addSolidBarricade(14, -4, -0.3);

      waterMesh = NapoleonTextures.createRealisticWater(560, 240, chapter.sky, 0x0b4366, 0x228ba8);
      waterMesh.position.set(0, -1.6, -135);
      worldGroup.add(waterMesh);

      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = 26 + Math.random() * 32;
        addTree(Math.cos(a) * r, Math.sin(a) * r, i % 2 === 0 ? "cypress" : "olive");
      }
    } else if (b === "brienne") {
      addBuilding(0, -34, 34, 10, 10, 0xa39887, 0x3b4554, 0, true);
      addBuilding(-30, -8, 10, 8, 28, 0x998e7e, 0x3b4554, 0, true);
      addBuilding(30, -8, 10, 8, 28, 0x998e7e, 0x3b4554, 0, true);
      const flag = NapoleonModels.createFlag(0x1f438c, 0xf2f2f2, 0xc72424);
      flag.position.set(0, 0, -24);
      worldGroup.add(flag); animatedFlags.push(flag);
      addSolidFountain(0, -8);
      [-14, 14].forEach(lx => { addSolidLantern(lx, -16, lx < 0 ? 0 : Math.PI); addSolidLantern(lx, 4, lx < 0 ? 0 : Math.PI); });
      addSolidSupplies(-12, 12); addSolidSupplies(12, 12);
      for (let i = 0; i < 12; i++) {
        addTree((i % 2 === 0 ? -1 : 1) * (19 + Math.random() * 4), -20 + i * 3.8, "autumn");
      }
    } else if (b === "paris_revolution") {
      const scaffold = NapoleonModels.createRevolutionScaffold();
      scaffold.position.set(0, 0, -18);
      worldGroup.add(scaffold);
      worldGroup.userData.staticBlade = scaffold.userData.blade || null;
      addSolidBox(0, -18, 9.4, 7.8); // Solid scaffold block!

      addBuilding(-28, -24, 14, 12, 12, 0x91887c, 0x2c333d, 0, true);
      addBuilding(28, -24, 14, 12, 12, 0x91887c, 0x2c333d, 0, true);
      addBuilding(-32, 8, 12, 11, 18, 0x877e73, 0x2c333d, 0, true);
      addBuilding(32, 8, 12, 11, 18, 0x877e73, 0x2c333d, 0, true);

      [-11, 11].forEach(fx => {
        const fl = NapoleonModels.createFlag(0x1a3e8c, 0xf5f5f5, 0xc42323);
        fl.position.set(fx, 0, -16); worldGroup.add(fl); animatedFlags.push(fl);
      });
      [-10, 10, -14, 14].forEach((fx, i) => {
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, 0, -10 + i * 8); worldGroup.add(cf); animatedFires.push(cf);
      });
      [-16, 16].forEach(lx => { addSolidLantern(lx, -18, lx < 0 ? 0 : Math.PI); addSolidLantern(lx, 2, lx < 0 ? 0 : Math.PI); });
      addSolidBarricade(-14, -6, 0.4); addSolidBarricade(14, -6, -0.4);
      addSolidSupplies(-18, 12); addSolidSupplies(18, 12);

      createBeacon(0, -10, "PRESS [E] TO WITNESS PLACE DE LA RÉVOLUTION", 0xffc65c);
    } else if (b === "paris_grapeshot") {
      for (let z = -34; z <= 22; z += 18) {
        addBuilding(-22, z, 12, 12, 14, 0xaba091, 0x333b47, 0, true);
        addBuilding(22, z, 12, 12, 14, 0xaba091, 0x333b47, 0, true);
      }
      [-7.5, -2.5, 2.5, 7.5].forEach(cx => addSolidCannon(cx, 14, Math.PI));
      [-13, 13].forEach(lx => { addSolidLantern(lx, -16, lx < 0 ? 0 : Math.PI); addSolidLantern(lx, 0, lx < 0 ? 0 : Math.PI); addSolidLantern(lx, 14, lx < 0 ? 0 : Math.PI); });
      addSolidBarricade(-10, 4, 0.25); addSolidBarricade(10, 4, -0.25);
      addSolidSupplies(-11, 17);

      const josephine = NapoleonModels.createJosephine();
      josephine.position.set(11.5, 0, 17); josephine.rotation.y = -0.8;
      worldGroup.add(josephine);
      worldGroup.userData.staticJosephine = josephine;
      addSolidCylinder(11.5, 17, 0.7);
      const jLight = new THREE.PointLight(0xffd27a, 2.2, 14);
      jLight.position.set(11.5, 3.2, 17); worldGroup.add(jLight);

      [-10, 10].forEach(fx => {
        const fl = NapoleonModels.createFlag(0x1a3e8c, 0xf5f5f5, 0xc42323);
        fl.position.set(fx, 0, 16); worldGroup.add(fl); animatedFlags.push(fl);
      });
    } else if (b === "toulon") {
      // Solid Stone Fort Mulgrave Ramparts with Battlements!
      addSolidFortWall(-18, -22, 14, 3.8, 3.2);
      addSolidFortWall(18, -22, 14, 3.8, 3.2);
      addSolidFortWall(0, -30, 16, 4.2, 3.2);

      [-12, 0, 12].forEach(cx => addSolidCannon(cx, 12, Math.PI));
      addSolidBarricade(-10, -8, 0.15); addSolidBarricade(10, -8, -0.15);
      addSolidSupplies(-15, 10); addSolidSupplies(15, 10);
      addSolidRock(-24, 4, 2.3); addSolidRock(24, -4, 2.2);
      [-14, 15, -6, 9].forEach((fx, i) => {
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, getTerrainHeight(fx, -14 + i * 6), -14 + i * 6);
        worldGroup.add(cf); animatedFires.push(cf);
      });

      waterMesh = NapoleonTextures.createRealisticWater(520, 220, chapter.sky, 0x07121f, 0x162b3d);
      waterMesh.position.set(0, -1.8, -115);
      worldGroup.add(waterMesh);
      [-34, 8, 44].forEach((sx, i) => {
        const ship = NapoleonModels.createWarship(true);
        ship.position.set(sx, -1.2, -70 - i * 8);
        ship.rotation.y = 0.25 - i * 0.2;
        worldGroup.add(ship); animatedShips.push(ship);
        if (ship.userData.fire) animatedFires.push(ship.userData.fire);
      });
    } else if (b === "egypt") {
      const pyrMat = NapoleonModels.stdMat(0xdab26c, 0.84);
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(44, 40, 4), pyrMat);
      p1.position.set(-48, 18, -115); p1.rotation.y = Math.PI / 4;
      const p2 = new THREE.Mesh(new THREE.ConeGeometry(56, 52, 4), pyrMat);
      p2.position.set(22, 23, -135); p2.rotation.y = Math.PI / 4;
      const p3 = new THREE.Mesh(new THREE.ConeGeometry(30, 27, 4), pyrMat);
      p3.position.set(82, 12, -108); p3.rotation.y = Math.PI / 4;
      worldGroup.add(p1, p2, p3);

      [-12, 0, 12].forEach(cx => addSolidCannon(cx, 16, Math.PI));

      const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 16, 4), NapoleonModels.stdMat(0xcfa563, 0.78));
      ob.position.set(-22, getTerrainHeight(-22, -18) + 8, -18); ob.castShadow = true;
      worldGroup.add(ob);
      addSolidBox(-22, -18, 3.0, 3.0);
      // Ruined Egyptian sandstone temple pillars & supply camp
      [18, 24].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.95, 7.5, 12), NapoleonModels.stdMat(0xc9a060, 0.85));
        col.position.set(px, getTerrainHeight(px, -16) + 3.75, -16); col.castShadow = true;
        worldGroup.add(col); addSolidCylinder(px, -16, 1.0);
      });
      addSolidSupplies(-14, 15); addSolidSupplies(14, 15);
      addSolidBarricade(-10, 4, 0.2); addSolidBarricade(10, 4, -0.2);

      for (let i = 0; i < 18; i++) {
        const px = (i % 2 === 0 ? -1 : 1) * (24 + Math.random() * 26);
        addTree(px, -32 + Math.random() * 68, "palm");
      }
      [-10, 10].forEach(bx => {
        const f = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
        f.position.set(bx, getTerrainHeight(bx, 14), 14); worldGroup.add(f); animatedFlags.push(f);
      });
    } else if (b === "coronation") {
      const carpet = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.06, 64), NapoleonModels.stdMat(0x8f121c, 0.76));
      carpet.position.set(0, 0.03, -6); carpet.receiveShadow = true;
      worldGroup.add(carpet);

      const goldBorderL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 64), NapoleonModels.stdMat(0xe6be46, 0.24, 0.92));
      goldBorderL.position.set(-3.15, 0.035, -6);
      const goldBorderR = goldBorderL.clone(); goldBorderR.position.x = 3.15;
      worldGroup.add(goldBorderL, goldBorderR);

      const colMat = new THREE.MeshStandardMaterial({ map: stoneSet.map, bumpMap: stoneSet.bumpMap, bumpScale: 0.08, color: 0xe0d6c8, roughness: 0.52 });
      for (let z = -34; z <= 22; z += 9) {
        [-12, 12].forEach(x => {
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.1, 2.5), colMat);
          plinth.position.set(x, 0.55, z);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 18, 16), colMat);
          pillar.position.set(x, 9.5, z); pillar.castShadow = true;
          worldGroup.add(plinth, pillar);
          addSolidBox(x, z, 2.5, 2.5); // Solid cathedral pillars!
          const torch = new THREE.PointLight(0xffbb5c, 1.6, 20);
          torch.position.set(x * 0.8, 4.5, z);
          worldGroup.add(torch);
        });
        const arch = new THREE.Mesh(new THREE.TorusGeometry(12, 0.65, 10, 24, Math.PI), colMat);
        arch.position.set(0, 14, z);
        worldGroup.add(arch);
        if (z % 18 === -16 || z === 2) {
          const chand = NapoleonModels.createChandelier();
          chand.position.set(0, 10.5, z);
          worldGroup.add(chand);
        }
      }
      // Grand Glowing Stained-Glass Rose Window behind the Altar!
      const rose = new THREE.Mesh(
        new THREE.CircleGeometry(5.5, 24),
        new THREE.MeshBasicMaterial({ color: 0xffc663, transparent: true, opacity: 0.72 })
      );
      rose.position.set(0, 12, -38);
      worldGroup.add(rose);

      // Solid Stepped Marble Altar
      const altar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.4, 3.6), NapoleonModels.stdMat(0xdfd2be, 0.4, 0.1));
      altar.position.set(0, 0.7, -28); altar.castShadow = true; altar.receiveShadow = true;
      worldGroup.add(altar);
      addSolidBox(0, -28, 7.2, 3.6);

      const josephine = NapoleonModels.createJosephine();
      josephine.position.set(2.4, 0, -25.5); josephine.rotation.y = -0.45;
      worldGroup.add(josephine);
      worldGroup.userData.staticJosephine = josephine;
      addSolidCylinder(2.4, -25.5, 0.65);

      const displayCrown = NapoleonModels.makeLaurelCrown();
      displayCrown.scale.setScalar(2.4);
      displayCrown.position.set(0, 2.35, -28);
      worldGroup.add(displayCrown);
      worldGroup.userData.displayCrown = displayCrown;

      createBeacon(0, -25, "PRESS [E] TO CROWN YOURSELF & JOSÉPHINE", 0xffd659);
    } else if (b === "austerlitz") {
      frozenPondCenter = new THREE.Vector3(0, 0.09, -14);
      frozenPondRadius = 22;

      const ice = new THREE.Mesh(
        new THREE.CircleGeometry(frozenPondRadius, 48),
        new THREE.MeshStandardMaterial({ color: 0x9ec4d9, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.5 })
      );
      ice.rotation.x = -Math.PI / 2;
      ice.position.copy(frozenPondCenter); ice.receiveShadow = true;
      worldGroup.add(ice);

      addBuilding(0, -52, 12, 8, 14, 0xd8d3c9, 0x54362a, 0, true);
      [-14, -4, 6, 16].forEach(cx => addSolidCannon(cx, 18, Math.PI));
      addSolidBarricade(-16, 6, 0.35); addSolidBarricade(16, 6, -0.35);
      addSolidSupplies(-18, 16); addSolidSupplies(18, 16);
      addSolidRock(-26, -12, 2.2); addSolidRock(26, -18, 2.4);

      for (let i = 0; i < 22; i++) {
        const tx = (i % 2 === 0 ? -1 : 1) * (28 + Math.random() * 28);
        addTree(tx, -45 + Math.random() * 85, "snow_pine");
      }
      [-8, 8].forEach(fx => {
        const fl = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
        fl.position.set(fx, getTerrainHeight(fx, 14), 14); worldGroup.add(fl); animatedFlags.push(fl);
      });
    } else if (b === "russia") {
      const cath1 = NapoleonModels.createMoscowCathedral();
      cath1.position.set(-22, getTerrainHeight(-22, -32), -32);
      addSolidBox(-22, -32, 15.2, 15.2);
      const cath2 = NapoleonModels.createMoscowCathedral();
      cath2.scale.setScalar(0.75);
      cath2.position.set(26, getTerrainHeight(26, -28), -28);
      addSolidBox(26, -28, 11.5, 11.5);
      worldGroup.add(cath1, cath2);

      [-18, 22, 0, -14, 15, -24].forEach((fx, i) => {
        const fz = 12 - i * 8;
        const cf = NapoleonModels.createCampfire();
        cf.scale.setScalar(i > 3 ? 2.2 : 1.2);
        cf.position.set(fx, getTerrainHeight(fx, fz), fz);
        worldGroup.add(cf); animatedFires.push(cf);
      });
      for (let i = 0; i < 26; i++) {
        const tx = (Math.random() - 0.5) * 95;
        const tz = (Math.random() - 0.5) * 95;
        if (Math.hypot(tx, tz) > 20) addTree(tx, tz, "snow_pine");
      }
    } else if (b === "elba") {
      for (let i = 0; i < 32; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        addTree(side * (16 + Math.random() * 26), -50 + i * 3.4, "snow_pine");
      }
      const banner = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
      banner.position.set(0, getTerrainHeight(0, -16), -16);
      worldGroup.add(banner); animatedFlags.push(banner);
      createBeacon(0, -14, "PRESS [E] TO RALLY THE 5TH REGIMENT ('HERE I AM!')", 0x61b2ff);
    } else if (b === "waterloo") {
      addBuilding(-18, -28, 14, 6.5, 10, 0x9c8b78, 0x593026, 0, true);
      addBuilding(26, -34, 12, 6.0, 9, 0x8f806f, 0x4f2b22, 0, true);
      [-18, -6, 6, 18].forEach(cx => addSolidCannon(cx, 20, Math.PI));
      addSolidBarricade(-12, 2, 0.2); addSolidBarricade(12, 2, -0.2);
      addSolidBarricade(-16, -14, -0.25); addSolidBarricade(16, -14, 0.25);
      addSolidSupplies(-14, 18); addSolidSupplies(14, 18);
      addSolidRock(-24, 6, 1.9); addSolidRock(24, -6, 2.0);

      [-15, 14, -4, 22].forEach((fx, i) => {
        const fz = -20 + i * 7;
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, getTerrainHeight(fx, fz), fz);
        worldGroup.add(cf); animatedFires.push(cf);
      });
      const flFr = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
      flFr.position.set(0, getTerrainHeight(0, 16), 16); worldGroup.add(flFr); animatedFlags.push(flFr);
      const flUk = NapoleonModels.createFlag(0xb52020, 0xf5f5f5, 0x1a3e8c);
      flUk.position.set(0, getTerrainHeight(0, -34), -34); worldGroup.add(flUk); animatedFlags.push(flUk);
    } else if (b === "st_helena") {
      addBuilding(0, 18, 18, 5.5, 9, 0xc9beaa, 0x3b4248, 0, true);
      addSolidLantern(-8, 12, 0); addSolidLantern(8, 12, Math.PI);
      addSolidRock(-18, -36, 2.6); addSolidRock(18, -38, 2.8); addSolidRock(12, -46, 2.0);

      waterMesh = NapoleonTextures.createRealisticWater(640, 340, chapter.sky, 0x122238, 0x2b4b6b);
      waterMesh.position.set(0, -5.8, -210);
      worldGroup.add(waterMesh);

      const bellerophon = NapoleonModels.createWarship(false);
      bellerophon.position.set(28, -5.2, -108);
      bellerophon.rotation.y = -0.55;
      worldGroup.add(bellerophon); animatedShips.push(bellerophon);

      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        addTree(side * (20 + Math.random() * 18), 10 - i * 4.2, "cypress");
      }

      NAPOLEON_DATA.MEMORIES_ST_HELENA.forEach((m, idx) => {
        const bcn = createBeacon(m.pos[0], m.pos[2], m.title, 0xffc663);
        bcn.userData.memoryIndex = idx;
      });
    }
  }

  function loadChapter(chapter) {
    currentChapter = chapter;
    clearWorld();

    skyMesh = NapoleonTextures.createSkyDome(chapter.sky);
    scene.add(skyMesh);
    scene.fog = new THREE.FogExp2(chapter.sky.fog, chapter.sky.fogDensity);

    if (rendererRef) {
      envMapTex = NapoleonTextures.createEnvironmentMap(rendererRef, chapter.sky);
      scene.environment = envMapTex;
    }

    hemiLight.color.setHex(chapter.sky.sun);
    hemiLight.groundColor.setHex(chapter.sky.ambient);
    sunLight.color.setHex(chapter.sky.dirColor);
    sunLight.intensity = chapter.sky.dirIntensity;
    sunLight.position.set(...chapter.sky.sunPos);

    const segs = 96;
    const geo = new THREE.PlaneGeometry(250, 250, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, getTerrainHeight(pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();

    const gSet = NapoleonTextures.createGroundMaterialSet(
      chapter.biome,
      chapter.groundColor,
      chapter.groundAccent,
      !!chapter.isWet
    );
    const ground = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: gSet.map,
        bumpMap: gSet.bumpMap,
        bumpScale: chapter.biome === "coronation" ? 0.04 : 0.24,
        roughnessMap: gSet.roughnessMap,
        roughness: chapter.isWet ? 0.85 : (chapter.biome === "coronation" ? 0.45 : 0.94),
        metalness: chapter.isWet ? 0.18 : 0.05,
        envMapIntensity: chapter.isWet ? 1.45 : 0.85
      })
    );
    ground.receiveShadow = true;
    worldGroup.add(ground);

    buildBiomeLandmarks(chapter);
    addHorizonMountains(chapter);
    addInstancedGrass(chapter);
    buildWeather(chapter.weather);
  }

  function spawnParticle(pos, vel, color, size, life, gravity = -9.8, isSmoke = false) {
    if (isSmoke) {
      const k = "sm_" + color;
      if (!smokeMatCache[k]) {
        smokeMatCache[k] = new THREE.SpriteMaterial({
          map: NapoleonTextures.createSmokeTexture(),
          color,
          transparent: true,
          opacity: 0.72,
          depthWrite: false
        });
      }
      const sp = new THREE.Sprite(smokeMatCache[k].clone());
      sp.position.copy(pos); sp.scale.setScalar(size);
      scene.add(sp);
      particles.push({ mesh: sp, vel: vel.clone(), life, maxLife: life, gravity, isSmoke: true, startSize: size });
      return;
    }

    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({ mesh, vel: vel.clone(), life, maxLife: life, gravity, isSmoke: false, startSize: size });
  }

  function spawnSparks(pos, color = 0xffd257, count = 14) {
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 9, 2.5 + Math.random() * 6, (Math.random() - 0.5) * 9);
      spawnParticle(pos, v, color, 0.1 + Math.random() * 0.08, 0.35 + Math.random() * 0.25, -14, false);
    }
  }

  function spawnBlackPowderSmoke(pos, count = 6, scale = 1.6) {
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 2.4, 1.1 + Math.random() * 1.6, (Math.random() - 0.5) * 2.4);
      spawnParticle(pos, v, 0xddd7cf, scale * (0.7 + Math.random() * 0.6), 1.4 + Math.random() * 1.2, 0.4, true);
    }
  }

  function checkAndShatterIce(pos) {
    if (!frozenPondCenter) return false;
    const dist = Math.hypot(pos.x - frozenPondCenter.x, pos.z - frozenPondCenter.z);
    if (dist > frozenPondRadius) return false;

    const hole = new THREE.Mesh(
      new THREE.CircleGeometry(3.8 + Math.random() * 1.4, 18),
      new THREE.MeshStandardMaterial({ color: 0x0b2236, roughness: 0.08, metalness: 0.45 })
    );
    hole.rotation.x = -Math.PI / 2; hole.position.set(pos.x, 0.14, pos.z);
    worldGroup.add(hole);

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(3.6, 4.9, 16),
      new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    rim.rotation.x = -Math.PI / 2; rim.position.set(pos.x, 0.15, pos.z);
    worldGroup.add(rim);

    for (let i = 0; i < 34; i++) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 7, 7 + Math.random() * 11, (Math.random() - 0.5) * 7);
      spawnParticle(pos, v, i % 2 === 0 ? 0xd8f3ff : 0x4ca6d9, 0.24 + Math.random() * 0.18, 0.9 + Math.random() * 0.5, -16, false);
    }
    return true;
  }

  function spawnExplosion(pos, radius = 6.5) {
    NapoleonAudio.playCannon();
    const shatteredIce = checkAndShatterIce(pos);
    spawnSparks(pos, shatteredIce ? 0x9be2ff : 0xff8c2b, 26);
    spawnBlackPowderSmoke(pos, 14, 3.8);

    const ringGeo = new THREE.RingGeometry(0.5, 1.2, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: shatteredIce ? 0x9be2ff : 0xffa447, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.position.set(pos.x, pos.y + 0.18, pos.z);
    scene.add(ring);
    shockwaves.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxScale: radius * 1.3 });
    return shatteredIce;
  }

  function launchArtilleryShell(targetPos, onImpact) {
    const startPos = new THREE.Vector3(targetPos.x + (Math.random() - 0.5) * 16, 36, targetPos.z + 32);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0x222222 }));
    ball.position.copy(startPos);
    scene.add(ball);
    cannonballs.push({ mesh: ball, start: startPos, target: targetPos.clone(), t: 0, dur: 0.95 + Math.random() * 0.35, onImpact });
  }

  function spawnSlashArc(pos, yaw, color = 0xfff0c2, tilt = 0.28, scale = 1.0) {
    const geo = new THREE.RingGeometry(1.05 * scale, 1.48 * scale, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.rotation.y = yaw + Math.PI / 2;
    mesh.rotation.z = tilt;
    scene.add(mesh);
    slashArcs.push({ mesh, life: 0.22, maxLife: 0.22 });
  }

  function spawnTracerBullet(from, to) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = Math.min(dir.length(), 45);
    const geo = new THREE.CylinderGeometry(0.03, 0.03, len, 6);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.92 }));
    mesh.position.copy(from).addScaledVector(dir.normalize(), len * 0.5);
    mesh.lookAt(to);
    scene.add(mesh);
    bullets.push({ mesh, life: 0.14, maxLife: 0.14 });
  }

  function update(dt, elapsed, playerPos) {
    if (sunLight && currentChapter && playerPos) {
      const sp = currentChapter.sky.sunPos;
      sunLight.position.set(playerPos.x + sp[0] * 0.85, Math.max(18, sp[1] * 1.25), playerPos.z + sp[2] * 0.85);
      sunLight.target.position.copy(playerPos);
      sunLight.target.updateMatrixWorld();

      if (currentChapter.biome === "waterloo" || currentChapter.biome === "toulon") {
        lightningTimer -= dt;
        if (lightningTimer <= 0) { lightningFlash = 1.0; lightningTimer = 7 + Math.random() * 9; }
        if (lightningFlash > 0) {
          lightningFlash = Math.max(0, lightningFlash - dt * 3.2);
          sunLight.intensity = currentChapter.sky.dirIntensity + lightningFlash * 2.2;
        } else sunLight.intensity = currentChapter.sky.dirIntensity;
      }
    }

    if (skyMesh) {
      skyMesh.material.uniforms.uTime.value = elapsed;
      skyMesh.material.uniforms.uLightning.value = lightningFlash;
      if (playerPos) skyMesh.position.set(playerPos.x, 0, playerPos.z);
    }

    if (waterMesh && waterMesh.material.uniforms) {
      waterMesh.material.uniforms.uTime.value = elapsed;
    }
    for (let i = 0; i < animatedShips.length; i++) {
      animatedShips[i].rotation.z = Math.sin(elapsed * 1.1 + i * 2) * 0.04;
      animatedShips[i].rotation.x = Math.cos(elapsed * 0.8 + i) * 0.02;
    }

    for (let i = 0; i < animatedFlags.length; i++) {
      const cloth = animatedFlags[i].userData.cloth;
      if (cloth) cloth.rotation.y = Math.sin(elapsed * 4.5 + i) * 0.24;
    }

    for (let i = 0; i < animatedFires.length; i++) {
      const cf = animatedFires[i];
      const flick = 0.85 + Math.sin(elapsed * 18 + i * 3) * 0.18 + Math.random() * 0.08;
      cf.userData.flame.scale.set(flick, flick * 1.15, flick);
      cf.userData.light.intensity = 2.2 * flick;
    }

    for (let i = 0; i < animatedBeacons.length; i++) {
      const b = animatedBeacons[i];
      if (!b.visible) continue;
      b.userData.ring.rotation.z = elapsed * 1.6;
      b.userData.ring.scale.setScalar(1 + Math.sin(elapsed * 3.5 + i) * 0.12);
    }
    if (worldGroup.userData.displayCrown) {
      worldGroup.userData.displayCrown.rotation.y = elapsed * 1.4;
      worldGroup.userData.displayCrown.position.y = 2.35 + Math.sin(elapsed * 2.5) * 0.16;
    }

    if (weatherPoints && weatherVelocities && playerPos) {
      const posArr = weatherPoints.geometry.attributes.position.array;
      const count = posArr.length / 3;
      const type = weatherPoints.userData.type;
      for (let i = 0; i < count; i++) {
        let px = posArr[i * 3] + weatherVelocities[i * 3] * dt;
        let py = posArr[i * 3 + 1] + weatherVelocities[i * 3 + 1] * dt;
        let pz = posArr[i * 3 + 2] + weatherVelocities[i * 3 + 2] * dt;
        if (type === "embers") { if (py > 26) py = 0.5; }
        else { if (py < 0) py = 32; }
        if (px - playerPos.x > 56) px -= 112;
        if (px - playerPos.x < -56) px += 112;
        if (pz - playerPos.z > 56) pz -= 112;
        if (pz - playerPos.z < -56) pz += 112;
        posArr[i * 3] = px; posArr[i * 3 + 1] = py; posArr[i * 3 + 2] = pz;
      }
      weatherPoints.geometry.attributes.position.needsUpdate = true;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); continue; }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const ratio = p.life / p.maxLife;
      if (p.isSmoke) {
        p.mesh.material.opacity = ratio * 0.62;
        p.mesh.scale.setScalar(p.startSize * (1 + (1 - ratio) * 1.9));
      } else p.mesh.material.opacity = ratio;
    }

    for (let i = cannonballs.length - 1; i >= 0; i--) {
      const c = cannonballs[i];
      c.t += dt / c.dur;
      if (c.t >= 1) {
        scene.remove(c.mesh);
        const iceBroken = spawnExplosion(c.target, 7.8);
        if (c.onImpact) c.onImpact(c.target, iceBroken);
        cannonballs.splice(i, 1);
        continue;
      }
      c.mesh.position.lerpVectors(c.start, c.target, c.t);
      c.mesh.position.y += Math.sin(c.t * Math.PI) * 10;
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.life -= dt;
      if (b.life <= 0) { scene.remove(b.mesh); bullets.splice(i, 1); }
      else b.mesh.material.opacity = b.life / b.maxLife;
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) { scene.remove(s.mesh); shockwaves.splice(i, 1); }
      else {
        const prog = 1 - s.life / s.maxLife;
        s.mesh.scale.setScalar(1 + prog * s.maxScale);
        s.mesh.material.opacity = (1 - prog) * 0.85;
      }
    }

    for (let i = slashArcs.length - 1; i >= 0; i--) {
      const a = slashArcs[i];
      a.life -= dt;
      if (a.life <= 0) { scene.remove(a.mesh); slashArcs.splice(i, 1); }
      else {
        const prog = 1 - a.life / a.maxLife;
        a.mesh.scale.setScalar(1 + prog * 0.45);
        a.mesh.material.opacity = (1 - prog) * 0.85;
      }
    }
  }

  return {
    init,
    loadChapter,
    getTerrainHeight,
    resolveCollisions,
    update,
    spawnSparks,
    spawnBlackPowderSmoke,
    spawnExplosion,
    launchArtilleryShell,
    spawnTracerBullet,
    spawnSlashArc,
    getBeacons: () => animatedBeacons,
    getFires: () => animatedFires,
    getArtilleryReticle: () => artilleryReticle,
    getWorldGroup: () => worldGroup
  };
})();
