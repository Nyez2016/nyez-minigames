(() => {
  'use strict';

  const IS_COVER = /(?:^|[?&])cover=1(?:&|$)/.test(location.search);

  // Glossy Roblox Stud Baseplate Texture with subtle specular bevels
  function makeStudTex(baseHex = '#1e293b', studHex = '#334155', repX = 16, repY = 16) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 128, 128);
    bg.addColorStop(0, baseHex); bg.addColorStop(1, studHex);
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,0.09)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126);
    for (let y = 32; y < 128; y += 64) {
      for (let x = 32; x < 128; x += 64) {
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(x + 2, y + 3, 16, 0, Math.PI * 2); g.fill();
        const sg = g.createRadialGradient(x - 5, y - 5, 2, x, y, 16);
        sg.addColorStop(0, 'rgba(255,255,255,0.34)');
        sg.addColorStop(0.45, studHex);
        sg.addColorStop(1, baseHex);
        g.fillStyle = sg; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 4;
    return tex;
  }

  // Crisp Painted Roblox Face Texture (eyes, highlights, expression)
  function makeFaceTex(skinHex = '#ffd166', evil = false, smile = true) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = skinHex; g.fillRect(0, 0, 128, 128);
    // Cheeks
    if (!evil) {
      g.fillStyle = 'rgba(255,105,135,0.24)';
      g.beginPath(); g.ellipse(26, 76, 12, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(102, 76, 12, 7, 0, 0, Math.PI * 2); g.fill();
    }
    // Eyes
    g.fillStyle = evil ? '#ff1e42' : '#0b1020';
    g.beginPath(); g.ellipse(42, 54, 10, 14, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(86, 54, 10, 14, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(39, 48, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(83, 48, 4, 0, Math.PI * 2); g.fill();
    if (evil) {
      g.strokeStyle = '#0b1020'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(26, 36); g.lineTo(56, 46); g.moveTo(102, 36); g.lineTo(72, 46); g.stroke();
      g.beginPath(); g.moveTo(42, 92); g.quadraticCurveTo(64, 78, 86, 92); g.stroke();
    } else if (smile) {
      g.strokeStyle = '#1e1b2e'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.arc(64, 72, 20, 0.2, Math.PI - 0.2); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeTextPlaqueTex(text, bg = '#fbbf24', fg = '#1c1917') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 112;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 112);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 100);
    g.fillStyle = fg; g.font = '900 62px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 128, 60);
    const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true; return tex;
  }

  function makeEmojiTex(emoji, bg = null, border = null, size = 128) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, size - 8, size - 8, 20); g.fill(); }
    if (border) { g.strokeStyle = border; g.lineWidth = 7; g.beginPath(); g.roundRect(6, 6, size - 12, size - 12, 18); g.stroke(); }
    g.fillStyle = '#ffffff';
    g.font = `bold ${Math.floor(size * 0.62)}px "Segoe UI Emoji","Apple Color Emoji",system-ui`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emoji, size / 2, size / 2 + 4);
    const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true; return tex;
  }

  function makeSprite(emoji, scale = 1.6, bg = null, border = null) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeEmojiTex(emoji, bg, border), transparent: true }));
    sp.scale.set(scale, scale, 1); return sp;
  }

  function mat(col, rough = 0.28, metal = 0.16, emissive = 0x000000, eInt = 0) {
    return new THREE.MeshStandardMaterial({
      color: col, roughness: rough, metalness: metal,
      emissive: emissive, emissiveIntensity: eInt
    });
  }

  function neonMat(col, eInt = 0.95) {
    return new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: eInt, roughness: 0.15, metalness: 0.25
    });
  }

  // Procedural Sky Dome + PMREM Environment Map for realistic PBR reflections!
  function buildSkyAndEnv(renderer, scene, opts = {}) {
    const topHex = opts.skyTop || (opts.day ? '#0284c7' : '#05081a');
    const midHex = opts.skyMid || (opts.day ? '#38bdf8' : '#141838');
    const botHex = opts.skyBot || (opts.day ? '#bae6fd' : '#1f1038');

    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, topHex); gr.addColorStop(0.52, midHex); gr.addColorStop(1, botHex);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 128);

    if (opts.day) {
      const sunG = g.createRadialGradient(190, 32, 2, 190, 32, 30);
      sunG.addColorStop(0, '#fffef0'); sunG.addColorStop(0.3, 'rgba(255,244,180,0.85)'); sunG.addColorStop(1, 'rgba(255,244,180,0)');
      g.fillStyle = sunG; g.fillRect(150, 0, 80, 70);
    } else {
      for (let i = 0; i < 160; i++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.7})`;
        const r = Math.random() < 0.16 ? 1.8 : 1.0;
        g.fillRect(Math.random() * 256, Math.random() * 75, r, r);
      }
      const neb = g.createRadialGradient(128, 60, 8, 128, 60, 90);
      neb.addColorStop(0, opts.nebula || 'rgba(56,232,255,0.24)');
      neb.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = neb; g.fillRect(0, 0, 256, 128);
    }

    const skyTex = new THREE.CanvasTexture(c);
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = skyTex;

    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      scene.environment = pmrem.fromEquirectangular(skyTex).texture;
      pmrem.dispose();
    } catch {}

    // Fluffy 3D clouds for daytime outdoor worlds
    if (opts.day) {
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
      for (let i = 0; i < 8; i++) {
        const cg = new THREE.Group();
        const ang = (i / 8) * Math.PI * 2;
        cg.position.set(Math.cos(ang) * (28 + (i % 2) * 8), 16 + (i % 3) * 3, Math.sin(ang) * (28 + (i % 2) * 8));
        [[0,0,0,2.2],[-1.7,-0.2,0.3,1.5],[1.7,-0.2,-0.2,1.6]].forEach(([x,y,z,r]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
          puff.position.set(x, y, z); puff.scale.set(1.2, 0.72, 0.95); cg.add(puff);
        });
        scene.add(cg);
      }
    }
  }

  // Detailed 3D Roblox Avatar with painted face, hair/cap, sneakers, belt & glowing aura!
  function makeAvatar(shirt = 0x38e8ff, pants = 0x1e293b, head = 0xffd166, opts = {}) {
    const g = new THREE.Group();
    const sMat = mat(shirt, 0.24, 0.22, opts.glow ? shirt : 0, opts.glow ? 0.35 : 0);
    const pMat = mat(pants, 0.42, 0.12);
    const shoeMat = mat(0xffffff, 0.25, 0.15);
    const headHex = '#' + new THREE.Color(head).getHexString();
    const hPlain = mat(head, 0.3, 0.08);
    const faceMat = new THREE.MeshStandardMaterial({ map: makeFaceTex(headHex, !!opts.evil, true), roughness: 0.28, metalness: 0.06 });

    function makeLeg(x) {
      const lg = new THREE.Group(); lg.position.set(x, 0.92, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.74, 0.44), pMat);
      upper.position.y = -0.37; upper.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.54), shoeMat);
      shoe.position.set(0, -0.82, 0.05); shoe.castShadow = true;
      lg.add(upper, shoe); return lg;
    }
    const legL = makeLeg(-0.24), legR = makeLeg(0.24);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.04, 0.56), sMat);
    torso.position.set(0, 1.44, 0); torso.castShadow = true;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.14, 0.6), mat(0x0f172a, 0.3, 0.5));
    belt.position.set(0, 0.98, 0);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.59), neonMat(opts.trim || 0xffffff, 0.35));
    trim.position.set(0, 1.52, 0);

    function makeArm(x) {
      const ag = new THREE.Group(); ag.position.set(x, 1.88, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.66, 0.42), sMat);
      sleeve.position.y = -0.33; sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.36), hPlain);
      hand.position.y = -0.78; hand.castShadow = true;
      ag.add(sleeve, hand); return ag;
    }
    const armL = makeArm(-0.72), armR = makeArm(0.72);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 0.78), [hPlain, hPlain, hPlain, hPlain, faceMat, hPlain]);
    headMesh.position.set(0, 2.38, 0); headMesh.castShadow = true;

    // Stylized 3D Hair / Spiky Top (unless crown replaces it)
    const hairCol = opts.hair !== undefined ? opts.hair : (opts.evil ? 0x111827 : 0x2c1b12);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.84), mat(hairCol, 0.45, 0.1));
    hair.position.set(0, 2.82, -0.02); hair.castShadow = true;

    g.add(legL, legR, torso, belt, trim, armL, armR, headMesh, hair);

    if (opts.sword) {
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.18), mat(0xffd166, 0.25, 0.8));
      hilt.position.set(0, -0.82, 0.3);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 0.22), neonMat(opts.sword, 1.15));
      blade.position.set(0, -0.82, 1.25); blade.rotation.x = Math.PI / 2;
      armR.add(hilt, blade);
    }
    if (opts.crown) {
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.34, 6), neonMat(0xffd166, 0.75));
      cr.position.set(0, 3.04, 0); g.add(cr);
    }
    g.userData = { legL, legR, armL, armR, torso, headMesh, phase: Math.random() * 6.28 };
    return g;
  }

  function animateAvatar(av, dt, moving = true, spd = 10) {
    const u = av.userData;
    if (!u || !u.legL) return;
    if (moving) {
      u.phase += dt * spd;
      const s = Math.sin(u.phase) * 0.72;
      u.legL.rotation.x = s; u.legR.rotation.x = -s;
      u.armL.rotation.x = -s * 0.85; u.armR.rotation.x = s * 0.85;
    } else {
      u.legL.rotation.x *= 0.84; u.legR.rotation.x *= 0.84;
      u.armL.rotation.x *= 0.84; u.armR.rotation.x *= 0.84;
    }
  }

  // Sculpted 3D Brainrot Characters for Steal a Brainrot 3D!
  function makeBrainrot3D(item) {
    const g = new THREE.Group();
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 10, 28), neonMat(item.col, 1.0));
    glowRing.rotation.x = Math.PI / 2; glowRing.position.y = 0.12;
    g.add(glowRing);

    const k = item.key || 'box';
    if (k === 'shark') {
      // Tralalero Tralala: 3D Blue Shark wearing glowing cyan sneakers!
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 2.0, 12), mat(0x2563eb, 0.22, 0.25));
      body.rotation.x = Math.PI / 2; body.position.set(0, 1.15, 0); body.castShadow = true;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.75, 4), mat(0x1d4ed8, 0.25));
      fin.position.set(0, 1.75, -0.1);
      const belly = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 1.5), mat(0xe0f2fe, 0.4));
      belly.position.set(0, 0.78, 0.1);
      [-0.38, 0.38].forEach(x => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 8), mat(0x1d4ed8)); leg.position.set(x, 0.5, 0.2);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.62), neonMat(0x38e8ff, 0.6)); shoe.position.set(x, 0.22, 0.32);
        g.add(leg, shoe);
      });
      g.add(body, fin, belly);
    } else if (k === 'croc') {
      // Bombardiro Crocodilo: 3D Green Crocodile + Airplane Wings & Spinning Nose Prop!
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.3), mat(0x16a34a, 0.3, 0.2));
      body.position.set(0, 1.05, 0); body.castShadow = true;
      const wings = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.75), mat(0x94a3b8, 0.2, 0.7));
      wings.position.set(0, 1.18, 0.1); wings.castShadow = true;
      const prop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.08), neonMat(0xffd166, 0.8));
      prop.position.set(0, 1.08, 1.24);
      g.add(body, wings, prop);
    } else if (k === 'tung') {
      // Tung Tung Sahur: Tall 3D Wood Cylinder Totem with Face & Bat!
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 2.1, 14), mat(0xb45309, 0.55, 0.1));
      log.position.set(0, 1.25, 0); log.castShadow = true;
      const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.07, 1.45, 8), mat(0xfde68a, 0.4));
      bat.position.set(0.68, 1.25, 0.35); bat.rotation.z = -0.35;
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.1), mat(0xffffff)); eL.position.set(-0.16, 1.72, 0.42);
      const eR = eL.clone(); eR.position.x = 0.16;
      g.add(log, bat, eL, eR);
    } else if (k === 'coffee') {
      // Cappucino Assassino: 3D Coffee Cup Ninja with Dual Katanas!
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 1.35, 14), mat(0xf8fafc, 0.22, 0.1));
      cup.position.set(0, 1.05, 0); cup.castShadow = true;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.58, 0.22, 14), neonMat(0xa855f7, 0.7));
      band.position.set(0, 1.45, 0);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 14), mat(0x78350f, 0.4));
      lid.position.set(0, 1.78, 0);
      [-0.72, 0.72].forEach(x => {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 0.12), neonMat(0x38e8ff, 0.9));
        sw.position.set(x, 1.25, 0.25); sw.rotation.z = x > 0 ? -0.3 : 0.3; g.add(sw);
      });
      g.add(cup, band, lid);
    } else if (k === 'cow') {
      // La Vaca Saturno: 3D Spotted Cosmic Cow inside Golden Saturn Rings!
      const planet = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 16), mat(0xffffff, 0.25, 0.15));
      planet.position.set(0, 1.35, 0); planet.castShadow = true;
      const satRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.16, 8, 32), neonMat(0xff4d94, 0.95));
      satRing.rotation.set(1.25, 0.3, 0); satRing.position.set(0, 1.35, 0);
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.28), mat(0x111827)); spot.position.set(0.45, 1.5, 0.45);
      g.add(planet, satRing, spot);
    } else {
      // Pizza / Shrimp stylized 3D character
      const body = new THREE.Mesh(k === 'pizza' ? new THREE.ConeGeometry(0.75, 1.45, 3) : new THREE.TorusGeometry(0.55, 0.26, 10, 18, Math.PI * 1.4), mat(item.col, 0.25, 0.2, item.col, 0.3));
      body.position.set(0, 1.15, 0); body.castShadow = true;
      g.add(body);
    }
    const sp = makeSprite(item.icon, 1.25); sp.position.y = 2.65;
    g.add(sp);
    return g;
  }

  // Adorable 3D Blocky Pet (with ears, snout, painted eyes & tail!)
  function makeCubePet(col = 0xffd166, icon = '🐱', sz = 1.2, glow = false) {
    const g = new THREE.Group();
    const m = mat(col, 0.2, 0.22, glow ? col : 0, glow ? 0.55 : 0.12);
    const body = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.92, sz * 1.05), m);
    body.position.y = sz * 0.52; body.castShadow = true;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.22, sz * 0.42, 4), m);
    earL.position.set(-sz * 0.32, sz * 1.12, sz * 0.15);
    const earR = earL.clone(); earR.position.x = sz * 0.32;
    const eyeM = mat(0x0b1020, 0.1, 0.2);
    const eL = new THREE.Mesh(new THREE.SphereGeometry(sz * 0.1), eyeM); eL.position.set(-sz * 0.22, sz * 0.62, sz * 0.53);
    const eR = eL.clone(); eR.position.x = sz * 0.22;
    const nose = new THREE.Mesh(new THREE.BoxGeometry(sz * 0.22, sz * 0.14, sz * 0.14), mat(0xff4d94, 0.3));
    nose.position.set(0, sz * 0.48, sz * 0.56);
    const sp = makeSprite(icon, sz * 0.9); sp.position.y = sz * 1.7;
    g.add(body, earL, earR, eL, eR, nose, sp);
    if (glow) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(sz * 0.78, 0.08, 8, 24), neonMat(col, 1.1));
      h.rotation.x = Math.PI / 2; h.position.y = 0.12; g.add(h);
    }
    return g;
  }

  // Glossy Sport Supercar with Spoiler, Underglow & Flashing Siren Option
  function makeCar(bodyCol = 0x38e8ff, police = false) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 3.6), mat(bodyCol, 0.12, 0.7));
    body.position.y = 0.52; body.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 1.3), mat(bodyCol, 0.12, 0.7));
    hood.position.set(0, 0.76, 0.9); hood.rotation.x = 0.16;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 1.7), mat(0x0b1224, 0.06, 0.9));
    cabin.position.set(0, 1.02, -0.2); cabin.castShadow = true;
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.35), neonMat(police ? 0xffffff : 0x0f172a, 0.2));
    spoiler.position.set(0, 1.12, -1.55);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.4), neonMat(police ? 0x3b82f6 : bodyCol, 1.0));
    under.rotation.x = -Math.PI / 2; under.position.y = 0.12;
    const wM = mat(0x111827, 0.75, 0.15), rimM = mat(0xe2e8f0, 0.15, 0.9);
    [[-0.92,0.36,1.12],[0.92,0.36,1.12],[-0.92,0.36,-1.12],[0.92,0.36,-1.12]].forEach(([x,y,z]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16), wM);
      wh.rotation.z = Math.PI / 2; wh.position.set(x, y, z);
      const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 12), rimM);
      rm.rotation.z = Math.PI / 2; rm.position.set(x, y, z);
      g.add(wh, rm);
    });
    const hlM = neonMat(0xfff5cc, 1.4), tlM = neonMat(0xff2244, 1.3);
    [-0.58, 0.58].forEach(x => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), hlM); hl.position.set(x, 0.56, 1.81);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), tlM); tl.position.set(x, 0.58, -1.81);
      g.add(hl, tl);
    });
    g.add(body, hood, cabin, spoiler, under);
    if (police) {
      const rL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.26), neonMat(0xff2244, 1.6)); rL.position.set(-0.32, 1.38, -0.15);
      const bL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.26), neonMat(0x3b82f6, 1.6)); bL.position.set(0.32, 1.38, -0.15);
      g.add(rL, bL); g.userData.siren = [rL, bL];
    }
    return g;
  }

  // Rich 3D Stylized Building with Glowing Windows & Roof Trim
  function makeBuilding(w, h, d, col, accent = 0x38e8ff) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col, 0.35, 0.2));
    b.position.y = h / 2; b.castShadow = true; b.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), neonMat(accent, 0.55));
    roof.position.y = h + 0.2;
    const winM = neonMat(0xfff4c2, 0.75);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.14), winM);
        win.position.set(c * (w * 0.28), 1.7 + r * 2.0, d / 2 + 0.04);
        const winB = win.clone(); winB.position.z = -d / 2 - 0.04;
        g.add(win, winB);
      }
    }
    g.add(b, roof); return g;
  }

  function createScene(sh, opts = {}) {
    if (IS_COVER) {
      const top = document.querySelector('.arc-top');
      const hint = document.querySelector('.arc-hint-bar');
      if (top) top.style.display = 'none';
      if (hint) hint.style.display = 'none';
      sh.stage.style.padding = '0';
    }
    const stage = sh.stage;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;';
    stage.insertBefore(wrap, sh.overlay);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: IS_COVER });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.2;
    renderer.domElement.style.cssText = IS_COVER
      ? 'display:block;width:100%;height:100%;'
      : 'display:block;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.14);cursor:crosshair;';
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    buildSkyAndEnv(renderer, scene, opts);
    if (opts.fog !== false) {
      scene.fog = new THREE.FogExp2(opts.bg !== undefined ? opts.bg : (opts.day ? 0x38bdf8 : 0x0b1224), opts.fogDensity || 0.009);
    }

    const camera = new THREE.PerspectiveCamera(opts.fov || 50, 16 / 10, 0.1, 320);
    camera.position.set(0, 18, 22); camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(opts.skyLight || (opts.day ? 0xffffff : 0xcceeff), opts.groundLight || 0x1e293b, opts.hemiInt || 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(opts.sunColor || 0xfff8eb, opts.sunInt || 1.5);
    sun.position.set(18, 34, 22); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 2; sun.shadow.camera.far = 95;
    const sExt = opts.shadowExt || 30;
    sun.shadow.camera.left = -sExt; sun.shadow.camera.right = sExt; sun.shadow.camera.top = sExt; sun.shadow.camera.bottom = -sExt;
    sun.shadow.bias = -0.0005; scene.add(sun);

    const rim = new THREE.DirectionalLight(opts.rimColor || 0x38e8ff, opts.rimInt || 0.65);
    rim.position.set(-20, 15, -18); scene.add(rim);

    // 3D Sparkle Particle Burst System
    const particles = [];
    const pGeo = new THREE.OctahedronGeometry(0.24);
    function burst(x, y, z, col = 0xffd166, count = 14) {
      const m = neonMat(col, 1.3);
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(pGeo, m);
        mesh.position.set(x, y, z); scene.add(mesh);
        particles.push({ mesh, vx: (Math.random() - 0.5) * 14, vy: 4 + Math.random() * 9, vz: (Math.random() - 0.5) * 14, life: 0.65 });
      }
    }

    function resize() {
      if (IS_COVER) {
        const rw = stage.clientWidth || 640, rh = stage.clientHeight || 360;
        renderer.setSize(rw, rh, false);
        camera.aspect = rw / rh; camera.updateProjectionMatrix();
        return;
      }
      const pw = Math.max(320, stage.clientWidth - 20), ph = Math.max(240, stage.clientHeight - 20);
      let rw = pw, rh = Math.floor(pw / 1.6);
      if (rh > ph) { rh = ph; rw = Math.floor(ph * 1.6); }
      renderer.setSize(rw, rh, false);
      renderer.domElement.style.width = rw + 'px'; renderer.domElement.style.height = rh + 'px';
      camera.aspect = rw / rh; camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    const hud = document.createElement('div');
    hud.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:14px;z-index:5;' + (IS_COVER ? 'display:none;' : '');
    wrap.appendChild(hud);

    const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    function getNdc(e) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      return ndc;
    }
    function rayGround(e, y = 0) {
      planeY.constant = -y; raycaster.setFromCamera(getNdc(e), camera);
      const out = new THREE.Vector3(); return raycaster.ray.intersectPlane(planeY, out) ? out : null;
    }
    function rayObjects(e, objs) { raycaster.setFromCamera(getNdc(e), camera); return raycaster.intersectObjects(objs, true); }

    function addStudFloor(w = 44, d = 32, base = '#182438', stud = '#243552') {
      const tex = makeStudTex(base, stud, Math.round(w / 2), Math.round(d / 2));
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.14 }));
      m.position.y = -0.6; m.receiveShadow = true; scene.add(m); return m;
    }

    function makeBanner(text = '') {
      const el = document.createElement('div');
      el.style.cssText = 'align-self:center;background:rgba(7,12,24,0.82);backdrop-filter:blur(8px);border:1px solid rgba(56,232,255,0.38);color:#ffd166;font:800 13px system-ui,sans-serif;padding:7px 16px;border-radius:999px;text-align:center;max-width:90%;box-shadow:0 8px 24px rgba(0,0,0,0.45);';
      el.textContent = text; hud.appendChild(el); return el;
    }

    function makeBottomBar() {
      const el = document.createElement('div');
      el.style.cssText = 'align-self:center;pointer-events:auto;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;background:rgba(7,12,24,0.84);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.16);padding:10px 14px;border-radius:14px;max-width:94%;';
      hud.appendChild(el); return el;
    }

    function startLoop(fn) {
      let last = performance.now();
      function frame(now) {
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i]; pt.vy -= 22 * dt;
          pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt;
          pt.mesh.rotation.y += 8 * dt; pt.life -= dt;
          pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.5));
          if (pt.life <= 0) { scene.remove(pt.mesh); particles.splice(i, 1); }
        }
        fn(dt, now / 1000);
        renderer.render(scene, camera);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    return {
      IS_COVER, scene, camera, renderer, canvas: renderer.domElement, hud, sun, hemi,
      rayGround, rayObjects, addStudFloor, makeBanner, makeBottomBar, startLoop, burst,
      clearGroup(grp) { while (grp.children.length) grp.remove(grp.children[0]); }
    };
  }

  window.Nyez3D = {
    IS_COVER, makeStudTex, makeFaceTex, makeTextPlaqueTex, makeEmojiTex, makeSprite,
    mat, neonMat, makeAvatar, animateAvatar, makeBrainrot3D, makeCubePet, makeCar, makeBuilding, createScene
  };
})();
