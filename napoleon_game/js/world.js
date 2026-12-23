/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   10 Historical 3D Biomes, Weather, Landmarks, VFX & Interactive Beacons
   ============================================================================ */

window.NapoleonWorld = (function () {
  let scene = null;
  let worldGroup = null;
  let skyMesh = null;
  let sunLight = null;
  let hemiLight = null;
  let currentChapter = null;

  const animatedFlags = [];
  const animatedFires = [];
  const animatedBeacons = [];
  let weatherPoints = null;
  let weatherVelocities = null;
  let waterMesh = null;
  let artilleryReticle = null;

  // VFX Pools
  const particles = [];
  const smokeMatCache = {};
  const cannonballs = [];
  const bullets = [];
  const shockwaves = [];

  function init(threeScene) {
    scene = threeScene;
    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    hemiLight = new THREE.HemisphereLight(0xffeedd, 0x3b332b, 0.72);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xffd599, 1.8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 220;
    const d = 56;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Artillery targeting reticle
    const ringGeo = new THREE.RingGeometry(3.4, 4.1, 32);
    ringGeo.rotateX(-Math.PI / 2);
    artilleryReticle = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xe64a2e, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
    );
    artilleryReticle.visible = false;
    scene.add(artilleryReticle);
  }

  function getTerrainHeight(x, z) {
    if (!currentChapter) return 0;
    const b = currentChapter.biome;
    if (b === "coronation" || b === "brienne") return 0;
    if (b === "st_helena") {
      // Gentle coastal plateau dropping toward the sea beyond z < -54
      let h = Math.sin(x * 0.04) * 0.7 + Math.cos(z * 0.05) * 0.6;
      if (z < -50) h -= (-50 - z) * 0.55;
      return h;
    }
    if (b === "egypt") {
      return Math.sin(x * 0.035) * Math.cos(z * 0.035) * 1.45 + Math.sin((x + z) * 0.07) * 0.35;
    }
    if (b === "austerlitz" || b === "waterloo") {
      // Subtle rolling ridge (Pratzen Heights / Mont-Saint-Jean)
      const ridge = Math.max(0, -z * 0.065) * 1.4;
      return Math.sin(x * 0.04) * 0.9 + Math.cos(z * 0.04) * 0.7 + Math.min(ridge, 5.2);
    }
    if (b === "elba") {
      // Mountain pass valley
      const valley = Math.pow(Math.abs(x) * 0.025, 2) * 3.2;
      return Math.sin(z * 0.05) * 0.6 + Math.min(valley, 8.0);
    }
    return Math.sin(x * 0.045) * 0.85 + Math.cos(z * 0.045) * 0.75;
  }

  function clearWorld() {
    while (worldGroup.children.length > 0) {
      const obj = worldGroup.children.pop();
      worldGroup.remove(obj);
    }
    if (skyMesh) {
      scene.remove(skyMesh);
      skyMesh = null;
    }
    animatedFlags.length = 0;
    animatedFires.length = 0;
    animatedBeacons.length = 0;
    weatherPoints = null;
    waterMesh = null;

    // Clear active VFX
    particles.forEach(p => scene.remove(p.mesh));
    particles.length = 0;
    cannonballs.forEach(c => scene.remove(c.mesh));
    cannonballs.length = 0;
    bullets.forEach(b => scene.remove(b.mesh));
    bullets.length = 0;
    shockwaves.forEach(s => scene.remove(s.mesh));
    shockwaves.length = 0;
  }

  function addTree(x, z, style) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);

    const trunkMat = NapoleonModels.stdMat(style === "birch" ? 0xd9d4ca : 0x4f3622, 0.9);
    const trunkH = style === "cypress" ? 3.2 : (style === "palm" ? 6.2 : 4.2);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, trunkH, 7), trunkMat);
    trunk.position.y = trunkH * 0.5;
    trunk.castShadow = true;
    g.add(trunk);

    if (style === "cypress") {
      const fol = new THREE.Mesh(new THREE.ConeGeometry(1.15, 6.8, 8), NapoleonModels.stdMat(0x2d4728, 0.88));
      fol.position.y = 4.6; fol.castShadow = true;
      g.add(fol);
    } else if (style === "palm") {
      const leafMat = NapoleonModels.stdMat(0x3f6b2d, 0.82);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 3.1), leafMat);
        frond.position.set(Math.cos(a) * 1.3, trunkH - 0.1, Math.sin(a) * 1.3);
        frond.rotation.y = -a + Math.PI / 2;
        frond.rotation.x = 0.38;
        g.add(frond);
      }
    } else if (style === "snow_pine") {
      const pineMat = NapoleonModels.stdMat(0x25382c, 0.9);
      const snowMat = NapoleonModels.stdMat(0xe6eef5, 0.85);
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3 - i * 0.5, 2.7, 7), pineMat);
        cone.position.y = 3.2 + i * 1.7; cone.castShadow = true;
        g.add(cone);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.8 - i * 0.4, 0.8, 7), snowMat);
        cap.position.y = 4.2 + i * 1.7;
        g.add(cap);
      }
    } else {
      // Lush deciduous / olive / autumn tree
      const col = style === "autumn" ? 0x9c5727 : (style === "olive" ? 0x5c6e44 : 0x354f2b);
      const fMat = NapoleonModels.stdMat(col, 0.88);
      for (let i = 0; i < 3; i++) {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6 + (i === 0 ? 0.5 : 0), 0), fMat);
        crown.position.set((i - 1) * 0.85, trunkH + 0.6 + (i % 2) * 0.6, (i % 2 - 0.5) * 0.7);
        crown.castShadow = true;
        g.add(crown);
      }
    }
    worldGroup.add(g);
  }

  function addBuilding(x, z, w, h, d, wallCol, roofCol, rotY = 0) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const stoneTex = NapoleonTextures.createStoneTexture();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: wallCol, map: stoneTex, roughness: 0.86 })
    );
    wall.position.y = h * 0.5;
    wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.76, h * 0.45, 4),
      NapoleonModels.stdMat(roofCol, 0.82)
    );
    roof.position.y = h + h * 0.22;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    // Warm lit windows (RDR2 golden interior glow)
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffc46b });
    for (let i = -1; i <= 1; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), winMat);
      win.position.set(i * (w * 0.28), h * 0.55, d * 0.5 + 0.03);
      g.add(win);
    }

    worldGroup.add(g);
    return g;
  }

  function addInstancedGrass(chapter) {
    if (chapter.biome === "coronation" || chapter.biome === "egypt" || chapter.biome === "brienne") return;
    const count = chapter.biome === "russia" ? 320 : 650;
    const geo = new THREE.ConeGeometry(0.12, 0.75, 4);
    geo.translate(0, 0.35, 0);
    const col = chapter.biome === "russia" ? 0x9aa39e : (chapter.biome === "waterloo" ? 0x4c5433 : 0x5c6b3a);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 120;
      const z = (Math.random() - 0.5) * 120;
      const y = getTerrainHeight(x, z);
      dummy.position.set(x, y, z);
      dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI, (Math.random() - 0.5) * 0.25);
      const s = 0.7 + Math.random() * 1.1;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    worldGroup.add(inst);
  }

  function buildWeather(weatherType) {
    if (!weatherType || weatherType === "none") return;
    const count = weatherType === "rain" ? 1100 : (weatherType === "snow" ? 1000 : 420);
    const positions = new Float32Array(count * 3);
    weatherVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 110;
      positions[i * 3 + 1] = Math.random() * 34;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 110;

      if (weatherType === "rain") {
        weatherVelocities[i * 3] = -2.2;
        weatherVelocities[i * 3 + 1] = -26 - Math.random() * 8;
        weatherVelocities[i * 3 + 2] = -1.5;
      } else if (weatherType === "snow") {
        weatherVelocities[i * 3] = -5.5 - Math.random() * 3;
        weatherVelocities[i * 3 + 1] = -4.2 - Math.random() * 2;
        weatherVelocities[i * 3 + 2] = 2.0;
      } else if (weatherType === "sand") {
        weatherVelocities[i * 3] = 9.0 + Math.random() * 5;
        weatherVelocities[i * 3 + 1] = -0.4;
        weatherVelocities[i * 3 + 2] = 2.5;
      } else if (weatherType === "embers") {
        weatherVelocities[i * 3] = (Math.random() - 0.5) * 1.4;
        weatherVelocities[i * 3 + 1] = 1.6 + Math.random() * 1.5;
        weatherVelocities[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      } else {
        weatherVelocities[i * 3] = 1.2;
        weatherVelocities[i * 3 + 1] = -1.2 - Math.random();
        weatherVelocities[i * 3 + 2] = 0.6;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    let col = 0xfff0d4, size = 0.24, opacity = 0.55;
    if (weatherType === "rain") { col = 0xaec4d9; size = 0.28; opacity = 0.52; }
    else if (weatherType === "snow") { col = 0xffffff; size = 0.36; opacity = 0.85; }
    else if (weatherType === "sand") { col = 0xe8bc7a; size = 0.32; opacity = 0.45; }
    else if (weatherType === "embers") { col = 0xffa042; size = 0.28; opacity = 0.85; }
    else if (weatherType === "leaves") { col = 0xc96d28; size = 0.34; opacity = 0.78; }

    const mat = new THREE.PointsMaterial({
      color: col,
      size,
      transparent: true,
      opacity,
      depthWrite: false
    });
    weatherPoints = new THREE.Points(geo, mat);
    weatherPoints.userData.type = weatherType;
    worldGroup.add(weatherPoints);
  }

  function createBeacon(x, z, label, color = 0xffcc4d) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    g.position.set(x, y, z);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.9, 14, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.position.y = 7;
    g.add(beam);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(ring);

    const light = new THREE.PointLight(color, 2.2, 16);
    light.position.y = 2.2;
    g.add(light);

    g.userData = { label, beam, ring, active: true };
    worldGroup.add(g);
    animatedBeacons.push(g);
    return g;
  }

  function buildBiomeLandmarks(chapter) {
    const b = chapter.biome;
    const stoneTex = NapoleonTextures.createStoneTexture();
    const woodTex = NapoleonTextures.createWoodTexture();

    if (b === "corsica") {
      // Maison Bonaparte villa & Mediterranean sea + olive groves + stone fort
      addBuilding(-22, -26, 12, 7.5, 9, 0xd9c29c, 0xa84d32, 0.3);
      addBuilding(26, -20, 9, 5.5, 7, 0xd4bb94, 0x9c462e, -0.4);
      // Boyhood wooden/stone fort wall
      const fort = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 1.4), new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 }));
      fort.position.set(0, getTerrainHeight(0, 10) + 1.1, 10);
      fort.castShadow = true; fort.receiveShadow = true;
      worldGroup.add(fort);

      // Mediterranean Ocean in the distance
      waterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(500, 200),
        new THREE.MeshStandardMaterial({ color: 0x1d5f82, roughness: 0.22, metalness: 0.35 })
      );
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(0, -1.6, -130);
      worldGroup.add(waterMesh);

      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r = 24 + Math.random() * 34;
        addTree(Math.cos(a) * r, Math.sin(a) * r, i % 2 === 0 ? "cypress" : "olive");
      }
    } else if (b === "brienne") {
      // Brienne Royal Military Academy stone courtyard
      addBuilding(0, -34, 34, 11, 10, 0x9c9282, 0x3b4452, 0);
      addBuilding(-30, -8, 10, 8, 28, 0x948a7a, 0x3b4452, 0);
      addBuilding(30, -8, 10, 8, 28, 0x948a7a, 0x3b4452, 0);
      const flag = NapoleonModels.createFlag(0x1f438c, 0xf2f2f2, 0xc72424);
      flag.position.set(0, 0, -24);
      worldGroup.add(flag);
      animatedFlags.push(flag);
      for (let i = 0; i < 14; i++) {
        addTree((i % 2 === 0 ? -1 : 1) * (18 + Math.random() * 8), -20 + i * 3.5, "autumn");
      }
    } else if (b === "toulon") {
      // Fort Mulgrave stone ramparts, French coastal cannons & burning British harbor ships
      for (let x = -22; x <= 22; x += 11) {
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(9.5, 3.6, 3.2),
          new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x6b6761, roughness: 0.92 })
        );
        wall.position.set(x, getTerrainHeight(x, -22) + 1.8, -22);
        wall.castShadow = true; wall.receiveShadow = true;
        worldGroup.add(wall);
      }
      // Coastal cannons
      [-12, 0, 12].forEach(cx => {
        const c = NapoleonModels.createCannon();
        c.position.set(cx, getTerrainHeight(cx, 12), 12);
        c.rotation.y = Math.PI;
        worldGroup.add(c);
      });
      // Campfires / burning rubble
      [-14, 15, -6, 9].forEach((fx, i) => {
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, getTerrainHeight(fx, -14 + i * 6), -14 + i * 6);
        worldGroup.add(cf);
        animatedFires.push(cf);
      });
      // Harbor water & burning British ships silhouette
      waterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(450, 200),
        new THREE.MeshStandardMaterial({ color: 0x101c29, roughness: 0.25, metalness: 0.45 })
      );
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(0, -1.8, -110);
      worldGroup.add(waterMesh);
      [-30, 10, 42].forEach(sx => {
        const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 4.5), new THREE.MeshStandardMaterial({ map: woodTex, color: 0x422d1b }));
        hull.position.set(sx, 0, -68);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 16, 6), NapoleonModels.stdMat(0x3a2818));
        mast.position.set(sx, 8, -68);
        worldGroup.add(hull, mast);
      });
    } else if (b === "egypt") {
      // Towering Great Pyramids of Giza on the golden horizon!
      const pyrMat = NapoleonModels.stdMat(0xd4ad6a, 0.88);
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(42, 38, 4), pyrMat);
      p1.position.set(-48, 17, -115); p1.rotation.y = Math.PI / 4;
      const p2 = new THREE.Mesh(new THREE.ConeGeometry(54, 49, 4), pyrMat);
      p2.position.set(22, 22, -135); p2.rotation.y = Math.PI / 4;
      const p3 = new THREE.Mesh(new THREE.ConeGeometry(28, 25, 4), pyrMat);
      p3.position.set(82, 11, -108); p3.rotation.y = Math.PI / 4;
      worldGroup.add(p1, p2, p3);

      // Stone Obelisk
      const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 15, 4), NapoleonModels.stdMat(0xc79e5e, 0.82));
      ob.position.set(-22, getTerrainHeight(-22, -18) + 7.5, -18);
      ob.castShadow = true;
      worldGroup.add(ob);

      // Palm oasis
      for (let i = 0; i < 16; i++) {
        const px = (i % 2 === 0 ? -1 : 1) * (24 + Math.random() * 24);
        const pz = -30 + Math.random() * 65;
        addTree(px, pz, "palm");
      }
      // French Tricolor Banners
      [-10, 10].forEach(bx => {
        const f = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
        f.position.set(bx, getTerrainHeight(bx, 14), 14);
        worldGroup.add(f);
        animatedFlags.push(f);
      });
    } else if (b === "coronation") {
      // Grand Notre-Dame Cathedral colonnade, crimson velvet carpet & Golden Imperial Altar
      const carpet = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 0.08, 62),
        NapoleonModels.stdMat(0x8c141d, 0.82)
      );
      carpet.position.set(0, 0.04, -6);
      carpet.receiveShadow = true;
      worldGroup.add(carpet);

      const goldBorderL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 62), NapoleonModels.stdMat(0xdcb442, 0.35, 0.8));
      goldBorderL.position.set(-3.1, 0.045, -6);
      const goldBorderR = goldBorderL.clone(); goldBorderR.position.x = 3.1;
      worldGroup.add(goldBorderL, goldBorderR);

      // Towering Gothic marble pillars & golden torches
      const colMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xd9cfc1, roughness: 0.65 });
      for (let z = -34; z <= 22; z += 9) {
        [-12, 12].forEach(x => {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 18, 12), colMat);
          pillar.position.set(x, 9, z);
          pillar.castShadow = true;
          worldGroup.add(pillar);

          const torch = new THREE.PointLight(0xffb454, 1.5, 18);
          torch.position.set(x * 0.82, 4.2, z);
          worldGroup.add(torch);
        });
      }

      // Golden Altar & floating Laurel Crown
      const altar = new THREE.Mesh(new THREE.BoxGeometry(7, 1.4, 3.6), NapoleonModels.stdMat(0xd8cbb8, 0.5));
      altar.position.set(0, 0.7, -28);
      altar.castShadow = true; altar.receiveShadow = true;
      worldGroup.add(altar);

      const displayCrown = NapoleonModels.makeLaurelCrown();
      displayCrown.scale.setScalar(2.4);
      displayCrown.position.set(0, 2.3, -28);
      worldGroup.add(displayCrown);
      worldGroup.userData.displayCrown = displayCrown;

      createBeacon(0, -25, "PRESS [E] TO CLAIM THE IMPERIAL CROWN", 0xffd24c);
    } else if (b === "austerlitz") {
      // Frozen Satschan Pond + Pratzen Heights ridge + cannons & battle flags
      const ice = new THREE.Mesh(
        new THREE.CircleGeometry(24, 32),
        new THREE.MeshStandardMaterial({ color: 0x8ea8b8, roughness: 0.18, metalness: 0.25 })
      );
      ice.rotation.x = -Math.PI / 2;
      ice.position.set(28, 0.08, -12);
      worldGroup.add(ice);

      // Pratzen hilltop chapel
      addBuilding(0, -48, 11, 8, 14, 0xd4cfc5, 0x54362a, 0);

      // French artillery battery
      [-14, -4, 6, 16].forEach(cx => {
        const c = NapoleonModels.createCannon();
        c.position.set(cx, getTerrainHeight(cx, 18), 18);
        c.rotation.y = Math.PI;
        worldGroup.add(c);
      });

      for (let i = 0; i < 20; i++) {
        const tx = (i % 2 === 0 ? -1 : 1) * (28 + Math.random() * 28);
        addTree(tx, -45 + Math.random() * 85, "snow_pine");
      }
      [-8, 8].forEach(fx => {
        const fl = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
        fl.position.set(fx, getTerrainHeight(fx, 14), 14);
        worldGroup.add(fl);
        animatedFlags.push(fl);
      });
    } else if (b === "russia") {
      // Burning wooden village ruins, snowdrifts, warming campfires & snow pines
      addBuilding(-22, -16, 9, 5, 7, 0x453528, 0x261d17, 0.4);
      addBuilding(24, -22, 10, 5.5, 8, 0x3d2e22, 0x211914, -0.35);
      [-12, 12, 0, -18, 18].forEach((fx, i) => {
        const fz = 12 - i * 9;
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, getTerrainHeight(fx, fz), fz);
        worldGroup.add(cf);
        animatedFires.push(cf);
      });
      for (let i = 0; i < 28; i++) {
        const tx = (Math.random() - 0.5) * 95;
        const tz = (Math.random() - 0.5) * 95;
        if (Math.hypot(tx, tz) > 18) addTree(tx, tz, "snow_pine");
      }
    } else if (b === "elba") {
      // Route Napoleon Alpine Pass + 5th Regiment rally beacon
      for (let i = 0; i < 32; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        addTree(side * (16 + Math.random() * 26), -50 + i * 3.4, "snow_pine");
      }
      const banner = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
      banner.position.set(0, getTerrainHeight(0, -16), -16);
      worldGroup.add(banner);
      animatedFlags.push(banner);

      createBeacon(0, -14, "PRESS [E] TO RALLY THE 5TH REGIMENT", 0x61b2ff);
    } else if (b === "waterloo") {
      // La Haye Sainte burning farmhouse, muddy ridge, artillery & war banners
      addBuilding(-18, -28, 14, 6.5, 10, 0x9c8b78, 0x593026, 0.2);
      addBuilding(26, -34, 12, 6, 9, 0x8f806f, 0x4f2b22, -0.25);

      [-18, -6, 6, 18].forEach(cx => {
        const c = NapoleonModels.createCannon();
        c.position.set(cx, getTerrainHeight(cx, 20), 20);
        c.rotation.y = Math.PI;
        worldGroup.add(c);
      });
      [-15, 14, -4, 22].forEach((fx, i) => {
        const fz = -20 + i * 7;
        const cf = NapoleonModels.createCampfire();
        cf.position.set(fx, getTerrainHeight(fx, fz), fz);
        worldGroup.add(cf);
        animatedFires.push(cf);
      });
      const flFr = NapoleonModels.createFlag(0x1a3e8c, 0xf2f2f2, 0xc42323);
      flFr.position.set(0, getTerrainHeight(0, 16), 16);
      worldGroup.add(flFr);
      animatedFlags.push(flFr);
      const flUk = NapoleonModels.createFlag(0xb52020, 0xf5f5f5, 0x1a3e8c);
      flUk.position.set(0, getTerrainHeight(0, -34), -34);
      worldGroup.add(flUk);
      animatedFlags.push(flUk);
    } else if (b === "st_helena") {
      // Longwood House veranda, volcanic Atlantic ocean, twilight sunset & 4 Memory Echoes
      addBuilding(0, 18, 18, 5.5, 9, 0xc4b9a3, 0x3b4248, 0);

      waterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(600, 320),
        new THREE.MeshStandardMaterial({ color: 0x1e2c42, roughness: 0.2, metalness: 0.45 })
      );
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(0, -5.5, -200);
      worldGroup.add(waterMesh);

      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        addTree(side * (20 + Math.random() * 18), 10 - i * 4.2, "cypress");
      }

      // 4 Glowing Golden Memories of Napoleon's Life
      NAPOLEON_DATA.MEMORIES_ST_HELENA.forEach((m, idx) => {
        const bcn = createBeacon(m.pos[0], m.pos[2], m.title, 0xffc663);
        bcn.userData.memoryIndex = idx;
      });
    }
  }

  function loadChapter(chapter) {
    currentChapter = chapter;
    clearWorld();

    // Sky & Fog (RDR2 atmosphere)
    skyMesh = NapoleonTextures.createSkyDome(chapter.sky);
    scene.add(skyMesh);
    scene.fog = new THREE.FogExp2(chapter.sky.fog, chapter.sky.fogDensity);

    // Lighting
    hemiLight.color.setHex(chapter.sky.sun);
    hemiLight.groundColor.setHex(chapter.sky.ambient);
    sunLight.color.setHex(chapter.sky.dirColor);
    sunLight.intensity = chapter.sky.dirIntensity;
    sunLight.position.set(...chapter.sky.sunPos);

    // Sculpted Terrain Mesh
    const segs = 72;
    const geo = new THREE.PlaneGeometry(240, 240, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getTerrainHeight(vx, vz));
    }
    geo.computeVertexNormals();

    const gTex = NapoleonTextures.createGroundTexture(chapter.biome, chapter.groundColor, chapter.groundAccent);
    const ground = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: gTex,
        roughness: chapter.biome === "coronation" ? 0.35 : 0.92,
        metalness: 0.04
      })
    );
    ground.receiveShadow = true;
    worldGroup.add(ground);

    buildBiomeLandmarks(chapter);
    addInstancedGrass(chapter);
    buildWeather(chapter.weather);
  }

  // -------------------- VFX SPAWNERS --------------------

  function spawnParticle(pos, vel, color, size, life, gravity = -9.8, isSmoke = false) {
    let mat;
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
      sp.position.copy(pos);
      sp.scale.setScalar(size);
      scene.add(sp);
      particles.push({ mesh: sp, vel: vel.clone(), life, maxLife: life, gravity, isSmoke: true, startSize: size });
      return;
    }

    mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({ mesh, vel: vel.clone(), life, maxLife: life, gravity, isSmoke: false, startSize: size });
  }

  function spawnSparks(pos, color = 0xffd257, count = 14) {
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        2.5 + Math.random() * 6,
        (Math.random() - 0.5) * 9
      );
      spawnParticle(pos, v, color, 0.09 + Math.random() * 0.08, 0.35 + Math.random() * 0.25, -14, false);
    }
  }

  function spawnBlackPowderSmoke(pos, count = 6, scale = 1.6) {
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 2.4,
        1.1 + Math.random() * 1.6,
        (Math.random() - 0.5) * 2.4
      );
      spawnParticle(pos, v, 0xd9d4cc, scale * (0.7 + Math.random() * 0.6), 1.4 + Math.random() * 1.2, 0.4, true);
    }
  }

  function spawnExplosion(pos, radius = 6.5) {
    NapoleonAudio.playCannon();
    spawnSparks(pos, 0xff8c2b, 26);
    spawnBlackPowderSmoke(pos, 14, 3.8);

    // Expanding ground shockwave ring
    const ringGeo = new THREE.RingGeometry(0.5, 1.2, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xffa447, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.position.set(pos.x, pos.y + 0.18, pos.z);
    scene.add(ring);
    shockwaves.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxScale: radius * 1.25 });
  }

  function launchArtilleryShell(targetPos, onImpact) {
    const startPos = new THREE.Vector3(targetPos.x + (Math.random() - 0.5) * 16, 36, targetPos.z + 32);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x222222 })
    );
    ball.position.copy(startPos);
    scene.add(ball);
    cannonballs.push({
      mesh: ball,
      start: startPos,
      target: targetPos.clone(),
      t: 0,
      dur: 0.95 + Math.random() * 0.35,
      onImpact
    });
  }

  function spawnTracerBullet(from, to) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = Math.min(dir.length(), 45);
    const geo = new THREE.CylinderGeometry(0.03, 0.03, len, 5);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.9 }));
    mesh.position.copy(from).addScaledVector(dir.normalize(), len * 0.5);
    mesh.lookAt(to);
    scene.add(mesh);
    bullets.push({ mesh, life: 0.14, maxLife: 0.14 });
  }

  function update(dt, elapsed, playerPos) {
    // Keep shadows centered on Napoleon for crisp RDR2 shadow quality
    if (sunLight && currentChapter && playerPos) {
      const sp = currentChapter.sky.sunPos;
      sunLight.position.set(playerPos.x + sp[0] * 0.85, Math.max(18, sp[1] * 1.25), playerPos.z + sp[2] * 0.85);
      sunLight.target.position.copy(playerPos);
      sunLight.target.updateMatrixWorld();
    }

    if (skyMesh) {
      skyMesh.material.uniforms.uTime.value = elapsed;
      if (playerPos) skyMesh.position.set(playerPos.x, 0, playerPos.z);
    }

    // Animate flags in the wind
    for (let i = 0; i < animatedFlags.length; i++) {
      const cloth = animatedFlags[i].userData.cloth;
      if (cloth) cloth.rotation.y = Math.sin(elapsed * 4.5 + i) * 0.24;
    }

    // Flicker campfires
    for (let i = 0; i < animatedFires.length; i++) {
      const cf = animatedFires[i];
      const flick = 0.85 + Math.sin(elapsed * 18 + i * 3) * 0.18 + Math.random() * 0.08;
      cf.userData.flame.scale.set(flick, flick * 1.1, flick);
      cf.userData.light.intensity = 2.0 * flick;
    }

    // Animate golden beacons & coronation crown
    for (let i = 0; i < animatedBeacons.length; i++) {
      const b = animatedBeacons[i];
      if (!b.visible) continue;
      b.userData.ring.rotation.z = elapsed * 1.6;
      const pulse = 1 + Math.sin(elapsed * 3.5 + i) * 0.12;
      b.userData.ring.scale.setScalar(pulse);
    }
    if (worldGroup.userData.displayCrown) {
      worldGroup.userData.displayCrown.rotation.y = elapsed * 1.4;
      worldGroup.userData.displayCrown.position.y = 2.3 + Math.sin(elapsed * 2.5) * 0.16;
    }

    // Weather particles wrapped around player
    if (weatherPoints && weatherVelocities && playerPos) {
      const posArr = weatherPoints.geometry.attributes.position.array;
      const count = posArr.length / 3;
      const type = weatherPoints.userData.type;
      for (let i = 0; i < count; i++) {
        let px = posArr[i * 3] + weatherVelocities[i * 3] * dt;
        let py = posArr[i * 3 + 1] + weatherVelocities[i * 3 + 1] * dt;
        let pz = posArr[i * 3 + 2] + weatherVelocities[i * 3 + 2] * dt;

        if (type === "embers") {
          if (py > 26) py = 0.5;
        } else {
          if (py < 0) py = 32;
        }
        if (px - playerPos.x > 55) px -= 110;
        if (px - playerPos.x < -55) px += 110;
        if (pz - playerPos.z > 55) pz -= 110;
        if (pz - playerPos.z < -55) pz += 110;

        posArr[i * 3] = px;
        posArr[i * 3 + 1] = py;
        posArr[i * 3 + 2] = pz;
      }
      weatherPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const ratio = p.life / p.maxLife;
      if (p.isSmoke) {
        p.mesh.material.opacity = ratio * 0.62;
        p.mesh.scale.setScalar(p.startSize * (1 + (1 - ratio) * 1.9));
      } else {
        p.mesh.material.opacity = ratio;
      }
    }

    // Update cannonballs
    for (let i = cannonballs.length - 1; i >= 0; i--) {
      const c = cannonballs[i];
      c.t += dt / c.dur;
      if (c.t >= 1) {
        scene.remove(c.mesh);
        spawnExplosion(c.target, 7.5);
        if (c.onImpact) c.onImpact(c.target);
        cannonballs.splice(i, 1);
        continue;
      }
      c.mesh.position.lerpVectors(c.start, c.target, c.t);
      c.mesh.position.y += Math.sin(c.t * Math.PI) * 10;
    }

    // Update bullet tracers
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
      } else {
        b.mesh.material.opacity = b.life / b.maxLife;
      }
    }

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        scene.remove(s.mesh);
        shockwaves.splice(i, 1);
      } else {
        const prog = 1 - s.life / s.maxLife;
        s.mesh.scale.setScalar(1 + prog * s.maxScale);
        s.mesh.material.opacity = (1 - prog) * 0.85;
      }
    }
  }

  return {
    init,
    loadChapter,
    getTerrainHeight,
    update,
    spawnSparks,
    spawnBlackPowderSmoke,
    spawnExplosion,
    launchArtilleryShell,
    spawnTracerBullet,
    getBeacons: () => animatedBeacons,
    getFires: () => animatedFires,
    getArtilleryReticle: () => artilleryReticle,
    getWorldGroup: () => worldGroup
  };
})();
