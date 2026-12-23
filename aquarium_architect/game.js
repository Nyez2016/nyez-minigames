(() => {
  'use strict';

  const STORAGE_KEY = 'reef_sanctuary_save_v1';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Tank interior bounds (smooth crystal rimless aquarium)
  const TANK_W = 8.4;
  const TANK_H = 4.4;
  const TANK_D = 4.2;

  // =========================================================================
  // LIGHTING PRESETS (OVERHEAD LED BAR + WATER TINT + CAUSTICS)
  // =========================================================================
  const LIGHT_MODES = {
    daylight: {
      name: 'Daylight 6500K',
      roomBg: 0x0d1522,
      ledHex: 0xf4fbff,
      mainHex: 0xfff6e8,
      mainInt: 1.55,
      waterHex: 0x0ea5e9,
      causticHex: 0x99f6e4,
      hemiSky: 0x93d5f7,
      hemiGnd: 0x1e3a4c,
      hemiInt: 0.52,
      coralGlow: 0.38,
    },
    sunset: {
      name: 'Golden Reef',
      roomBg: 0x140e1a,
      ledHex: 0xffd29d,
      mainHex: 0xffad66,
      mainInt: 1.5,
      waterHex: 0x0e6b94,
      causticHex: 0xffdfa8,
      hemiSky: 0xffc08a,
      hemiGnd: 0x2c1f36,
      hemiInt: 0.48,
      coralGlow: 0.55,
    },
    actinic: {
      name: 'Coral Actinic Blue',
      roomBg: 0x060b18,
      ledHex: 0x38e8ff,
      mainHex: 0x22a7ff,
      mainInt: 1.45,
      waterHex: 0x073b82,
      causticHex: 0x38e8ff,
      hemiSky: 0x22b8ff,
      hemiGnd: 0x131338,
      hemiInt: 0.46,
      coralGlow: 1.55,
    },
    moonlight: {
      name: 'Moonlight Glow',
      roomBg: 0x04070f,
      ledHex: 0x818cf8,
      mainHex: 0x7baaf7,
      mainInt: 0.95,
      waterHex: 0x081a3d,
      causticHex: 0x818cf8,
      hemiSky: 0x4f46e5,
      hemiGnd: 0x091024,
      hemiInt: 0.38,
      coralGlow: 1.85,
    },
  };

  // =========================================================================
  // CATALOG (FISH SPECIES & REEF DECOR)
  // =========================================================================
  const FISH_CATALOG = [
    { id: 'clown', name: 'Coral Clownfish', icon: '🐠', price: 35, body: 0xff6b2b, stripe: 0xffffff, fin: 0xff8c42, scale: 0.34, speed: 1.05, shape: 'classic', desc: 'Lively orange reef swimmer with bright white bands.' },
    { id: 'tang', name: 'Royal Blue Tang', icon: '🐟', price: 55, body: 0x1d6ff2, stripe: 0x0f172a, fin: 0xfacc15, scale: 0.4, speed: 1.25, shape: 'tall', desc: 'Vibrant sapphire surgeonfish with sunny yellow tail.' },
    { id: 'butterfly', name: 'Golden Butterfly', icon: '✨', price: 70, body: 0xfacc15, stripe: 0x1e293b, fin: 0xfef08a, scale: 0.38, speed: 1.1, shape: 'tall', desc: 'Graceful sunlit butterflyfish that loves coral arches.' },
    { id: 'angel', name: 'Emperor Angelfish', icon: '👑', price: 95, body: 0x7c3aed, stripe: 0x38e8ff, fin: 0xf472b6, scale: 0.46, speed: 0.95, shape: 'angel', desc: 'Majestic flowing fins with glowing cyan reef stripes.' },
    { id: 'koi', name: 'Pearl Gold Koi', icon: '🟠', price: 110, body: 0xf8fafc, stripe: 0xf43f5e, fin: 0xffd166, scale: 0.48, speed: 0.9, shape: 'sleek', desc: 'Silky smooth pearl-and-crimson ornamental swimmer.' },
    { id: 'jelly', name: 'Moon Jellyfish', icon: '🪼', price: 140, body: 0x67e8f9, stripe: 0xc084fc, fin: 0xe879f9, scale: 0.42, speed: 0.48, shape: 'jelly', desc: 'Translucent pulsing bioluminescent drifter.' },
  ];

  const DECOR_CATALOG = [
    { id: 'arch', name: 'Sculpted Coral Arch', icon: '🪨', price: 85, desc: 'Smooth limestone reef arch crowned with glowing polyps.' },
    { id: 'clam', name: 'Giant Pearl Clam', icon: '🐚', price: 110, desc: 'Opalescent scalloped shell housing a luminous white pearl.' },
    { id: 'anemone', name: 'Glowing Sea Anemone', icon: '🪸', price: 95, desc: 'Swaying violet-and-cyan silky tentacles.' },
    { id: 'bubbler', name: 'Brass Airstone Trio', icon: '🫧', price: 75, desc: 'Adds extra silky champagne bubble curtains & boosts mood.' },
  ];

  // =========================================================================
  // PROCEDURAL SOOTHING AQUARIUM AUDIO
  // =========================================================================
  class TankAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.35;
        this.master.connect(this.ctx.destination);
      } catch {}
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime, 0.04);
      }
    }

    playPlop(pitch = 480) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.09);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playChime() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [659.25, 880, 1174.66].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        g.gain.setValueAtTime(0.001, now + i * 0.06);
        g.gain.linearRampToValueAtTime(0.16, now + i * 0.06 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.45);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.48);
      });
    }
  }

  const audio = new TankAudio();

  // =========================================================================
  // SAVE STATE
  // =========================================================================
  const save = {
    coins: 120,
    light: 'daylight',
    clarity: 100,
    mood: 100,
    fish: ['clown', 'clown', 'tang', 'butterfly', 'angel', 'koi'],
    decor: ['arch'],
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) Object.assign(save, JSON.parse(raw));
  } catch {}
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {}
  }

  // =========================================================================
  // THREE.JS REALISTIC GLASS & CAUSTIC AQUARIUM SCENE
  // =========================================================================
  const canvas = document.getElementById('tankCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16202e);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);

  // Bake studio + overhead aquarium LED PMREM reflection cubemap
  const pmrem = new THREE.PMREMGenerator(renderer);
  {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x182536);
    const barLight = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    barLight.position.set(0, 14, 0);
    envScene.add(barLight);
    const sideSoft = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xbae6fd }));
    sideSoft.position.set(16, 6, 12);
    envScene.add(sideSoft);
    const warmSoft = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffedd5 }));
    warmSoft.position.set(-16, 5, 10);
    envScene.add(warmSoft);
    scene.environment = pmrem.fromScene(envScene, 0.03).texture;
  }

  // Lighting
  const hemi = new THREE.HemisphereLight(0xd6f2ff, 0x3e5c6b, 0.95);
  scene.add(hemi);

  const tankLight = new THREE.SpotLight(0xfff8ee, 2.35, 32, Math.PI * 0.44, 0.55, 1.0);
  tankLight.position.set(0, 8.2, 1.2);
  tankLight.target.position.set(0, 1.2, 0);
  tankLight.castShadow = true;
  tankLight.shadow.mapSize.width = 2048;
  tankLight.shadow.mapSize.height = 2048;
  tankLight.shadow.bias = -0.0005;
  scene.add(tankLight);
  scene.add(tankLight.target);

  const underBounce = new THREE.PointLight(0x0ea5e9, 0.55, 14);
  underBounce.position.set(0, 2.6, 0);
  scene.add(underBounce);

  // Procedural Caustics Texture (animated across sandbed & smooth river stones!)
  function makeCausticTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(220, 250, 255, 0.55)';
    g.lineWidth = 3.2;
    for (let i = 0; i < 32; i++) {
      const cx = (i * 53) % 256;
      const cy = (i * 89) % 256;
      const r = 18 + (i % 4) * 12;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.2, 1.8);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#6b472b';
    g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = Math.sin(y * 0.12) * 12 + Math.sin(y * 0.03) * 18;
      g.fillStyle = `rgb(${102 + shade}, ${68 + shade * 0.7}, ${42 + shade * 0.5})`;
      g.fillRect(0, y, 512, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // STUDIO CABINET, RIMLESS GLASS TANK & SMOOTH SANDBED
  // =========================================================================
  const tankGroup = new THREE.Group();
  scene.add(tankGroup);

  // Warm Walnut Oak Cabinet Stand
  const woodMat = new THREE.MeshPhysicalMaterial({ map: makeWoodTexture(), roughness: 0.32, metalness: 0.05, clearcoat: 0.45 });
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(TANK_W + 0.55, 2.4, TANK_D + 0.55), woodMat);
  cabinet.position.y = -1.25;
  cabinet.receiveShadow = true;
  tankGroup.add(cabinet);

  // Sleek Brushed Aluminum Suspended LED Bar above Tank
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.22, metalness: 0.88 });
  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(TANK_W - 0.6, 0.16, 0.55), alumMat);
  ledBar.position.set(0, TANK_H + 1.05, 0);
  tankGroup.add(ledBar);

  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff });
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(TANK_W - 0.85, 0.06, 0.38), ledStripMat);
  ledStrip.position.set(0, TANK_H + 0.95, 0);
  tankGroup.add(ledStrip);

  for (const sx of [-TANK_W * 0.38, TANK_W * 0.38]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3.0, 12), alumMat);
    wire.position.set(sx, TANK_H + 2.5, 0);
    tankGroup.add(wire);
  }

  // Smooth Sculpted White Coral Sandbed
  const sandGeo = new THREE.PlaneGeometry(TANK_W - 0.16, TANK_D - 0.16, 64, 36);
  sandGeo.rotateX(-Math.PI / 2);
  const sPos = sandGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const z = sPos.getZ(i);
    const dune = Math.sin(x * 0.85) * 0.16 + Math.cos(z * 1.15) * 0.12 + (z < 0 ? (-z) * 0.12 : 0);
    sPos.setY(i, 0.32 + dune);
  }
  sandGeo.computeVertexNormals();
  const sandMesh = new THREE.Mesh(
    sandGeo,
    new THREE.MeshStandardMaterial({ color: 0xcab48c, roughness: 0.88, metalness: 0.02 })
  );
  sandMesh.receiveShadow = true;
  tankGroup.add(sandMesh);

  // Shimmering Animated Water Caustics Sheet hovering softly over Sandbed!
  const causticTex = makeCausticTexture();
  const causticMat = new THREE.MeshBasicMaterial({
    map: causticTex,
    color: 0x99f6e4,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const causticMesh = new THREE.Mesh(sandGeo, causticMat);
  causticMesh.position.y = 0.025;
  tankGroup.add(causticMesh);

  // Smooth Polished River Stones
  const stoneMat = new THREE.MeshPhysicalMaterial({ color: 0x3b495c, roughness: 0.22, metalness: 0.14, clearcoat: 0.78 });
  [[-2.8, 0.42, -0.9, 0.75, 0.42, 0.62], [2.7, 0.38, 0.85, 0.68, 0.35, 0.56], [-1.2, 0.35, 1.15, 0.46, 0.26, 0.42], [1.4, 0.45, -1.1, 0.85, 0.48, 0.68]].forEach(([x, y, z, sx, sy, sz]) => {
    const st = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), stoneMat);
    st.position.set(x, y, z);
    st.scale.set(sx, sy, sz);
    st.castShadow = true;
    st.receiveShadow = true;
    tankGroup.add(st);
  });

  // Smooth Organic Sinuous Kelp Stems & Leaves (curved TubeGeometry — zero blocky rectangles!)
  const kelpBlades = [];
  const kelpMat = new THREE.MeshPhysicalMaterial({ color: 0x15803d, roughness: 0.38, clearcoat: 0.35 });
  const leafGeo = new THREE.SphereGeometry(0.16, 16, 12);
  [[-3.4, -1.2], [-3.05, -0.75], [-2.75, -1.35], [3.35, -1.1], [2.95, -1.35], [2.65, -0.95]].forEach(([kx, kz], idx) => {
    const h = 2.2 + (idx % 3) * 0.5;
    const grp = new THREE.Group();
    grp.position.set(kx, 0.35, kz);
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12 * (idx % 2 ? 1 : -1), h * 0.35, 0.06),
      new THREE.Vector3(-0.1 * (idx % 2 ? 1 : -1), h * 0.72, -0.05),
      new THREE.Vector3(0.06, h, 0),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 24, 0.032, 10, false), kelpMat));
    for (let j = 1; j <= 5; j++) {
      const pt = stemCurve.getPoint(j / 5.4);
      const leaf = new THREE.Mesh(leafGeo, kelpMat);
      leaf.position.copy(pt);
      leaf.scale.set(1.5, 0.45, 0.6);
      leaf.rotation.y = j * 1.4;
      leaf.rotation.z = (j % 2 ? 0.35 : -0.35);
      grp.add(leaf);
    }
    tankGroup.add(grp);
    kelpBlades.push({ m: grp, phase: idx * 1.1, baseRotY: idx * 0.7 });
  });

  // Translucent Animated Water Top Rippling Surface
  const waterTopGeo = new THREE.PlaneGeometry(TANK_W - 0.14, TANK_D - 0.14, 36, 20);
  waterTopGeo.rotateX(-Math.PI / 2);
  const waterTopMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.05,
    metalness: 0.14,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const waterTop = new THREE.Mesh(waterTopGeo, waterTopMat);
  waterTop.position.y = TANK_H - 0.25;
  tankGroup.add(waterTop);

  // Rich Deep-Ocean Gradient Back Glass Texture
  const backGradTex = (() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, '#38bdf8');
    gr.addColorStop(0.42, '#0369a1');
    gr.addColorStop(1.0, '#08203e');
    g.fillStyle = gr;
    g.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  })();
  const backPanelMat = new THREE.MeshStandardMaterial({ map: backGradTex, color: 0xffffff, roughness: 0.45, metalness: 0.08 });
  const backPanel = new THREE.Mesh(new THREE.PlaneGeometry(TANK_W, TANK_H), backPanelMat);
  backPanel.position.set(0, TANK_H / 2, -TANK_D / 2 - 0.01);
  tankGroup.add(backPanel);

  // Rimless Crystal Glass Walls + Subtle Greenish-Cyan Edge Highlights
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff8ff,
    roughness: 0.04,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  });
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(TANK_W, TANK_H, TANK_D), glassWallMat);
  glassBox.position.y = TANK_H / 2;
  tankGroup.add(glassBox);

  const edgeLine = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(TANK_W, TANK_H, TANK_D)),
    new THREE.LineBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.45 })
  );
  edgeLine.position.y = TANK_H / 2;
  tankGroup.add(edgeLine);

  // =========================================================================
  // REEF DECOR GROUP (ARCH, PEARL CLAM, GLOWING ANEMONE, BUBBLER)
  // =========================================================================
  const decorGroup = new THREE.Group();
  tankGroup.add(decorGroup);
  const glowingCorals = [];
  const anemoneFronds = [];

  function rebuildDecor() {
    while (decorGroup.children.length) decorGroup.remove(decorGroup.children[0]);
    glowingCorals.length = 0;
    anemoneFronds.length = 0;

    if (save.decor.includes('arch')) {
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.55, 0.3, -0.35),
        new THREE.Vector3(-1.15, 1.85, -0.25),
        new THREE.Vector3(0.0, 2.35, -0.2),
        new THREE.Vector3(1.15, 1.8, -0.3),
        new THREE.Vector3(1.55, 0.3, -0.4),
      ]);
      const archMat = new THREE.MeshStandardMaterial({ color: 0x9b8c78, roughness: 0.75 });
      const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 44, 0.34, 20, false), archMat);
      arch.castShadow = true;
      arch.receiveShadow = true;
      decorGroup.add(arch);

      const polypColors = [0xfb7185, 0x2dd4bf, 0xfacc15, 0xc084fc];
      for (let i = 0; i < 8; i++) {
        const pt = archCurve.getPoint(0.15 + (i / 8) * 0.7);
        const col = polypColors[i % polypColors.length];
        const pMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, roughness: 0.35 });
        glowingCorals.push(pMat);
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), pMat);
        bud.position.copy(pt).add(new THREE.Vector3(0, 0.28, 0.14));
        decorGroup.add(bud);
      }
    }

    if (save.decor.includes('clam')) {
      const shellMat = new THREE.MeshPhysicalMaterial({ color: 0xf1e7f5, roughness: 0.18, metalness: 0.15, clearcoat: 0.9 });
      const botShell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), shellMat);
      botShell.position.set(1.9, 0.72, 0.75);
      botShell.scale.set(1.2, 0.75, 1.0);
      const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), shellMat);
      topShell.position.set(1.9, 0.84, 0.55);
      topShell.rotation.x = -0.68;
      topShell.scale.set(1.2, 0.75, 1.0);
      const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0xbae6fd, emissiveIntensity: 0.45, roughness: 0.04, metalness: 0.2, clearcoat: 1.0 });
      glowingCorals.push(pearlMat);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), pearlMat);
      pearl.position.set(1.9, 0.74, 0.76);
      decorGroup.add(botShell, topShell, pearl);
    }

    if (save.decor.includes('anemone')) {
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.5 }));
      base.scale.set(1.2, 0.6, 1.2);
      base.position.set(-2.0, 0.48, 0.6);
      decorGroup.add(base);
      const tentMat = new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xc026d3, emissiveIntensity: 0.55, roughness: 0.25 });
      glowingCorals.push(tentMat);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = 0.14 + (i % 2) * 0.18;
        const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.52, 8, 12), tentMat);
        t.position.set(-2.0 + Math.cos(a) * r, 0.78, 0.6 + Math.sin(a) * r);
        t.rotation.z = -Math.cos(a) * 0.35;
        t.rotation.x = Math.sin(a) * 0.35;
        decorGroup.add(t);
        anemoneFronds.push({ m: t, a, phase: i * 0.6 });
      }
    }

    if (save.decor.includes('bubbler')) {
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a346, roughness: 0.22, metalness: 0.9 });
      [-3.1, 0, 3.1].forEach((bx) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 24), brassMat);
        st.position.set(bx, 0.42, -1.35);
        decorGroup.add(st);
      });
    }
  }

  // =========================================================================
  // SMOOTH HIGH-POLY 3D TROPICAL FISH & BOIDS SWIMMING
  // =========================================================================
  const fishGroup = new THREE.Group();
  tankGroup.add(fishGroup);
  const fishes = [];

  function createSmoothFishMesh(spec) {
    const grp = new THREE.Group();
    if (spec.shape === 'jelly') {
      const bellMat = new THREE.MeshPhysicalMaterial({
        color: spec.body,
        emissive: spec.body,
        emissiveIntensity: 0.55,
        roughness: 0.08,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.74,
      });
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58), bellMat);
      grp.add(bell);
      const tailGroup = new THREE.Group();
      const tentMat = new THREE.MeshBasicMaterial({ color: spec.fin, transparent: true, opacity: 0.6 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.008, 0.95, 8), tentMat);
        t.position.set(Math.cos(a) * 0.24, -0.45, Math.sin(a) * 0.24);
        tailGroup.add(t);
      }
      grp.add(tailGroup);
      grp.scale.setScalar(spec.scale);
      return { grp, tail: tailGroup, isJelly: true };
    }

    // Procedural striped glossy skin texture
    const tc = document.createElement('canvas');
    tc.width = 128;
    tc.height = 64;
    const tg = tc.getContext('2d');
    tg.fillStyle = '#' + new THREE.Color(spec.body).getHexString();
    tg.fillRect(0, 0, 128, 64);
    tg.fillStyle = '#' + new THREE.Color(spec.stripe).getHexString();
    tg.fillRect(36, 0, 16, 64);
    tg.fillRect(76, 0, 14, 64);
    const skinTex = new THREE.CanvasTexture(tc);
    skinTex.encoding = THREE.sRGBEncoding;

    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: skinTex,
      roughness: 0.16,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const finMat = new THREE.MeshPhysicalMaterial({
      color: spec.fin,
      roughness: 0.22,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    });

    const sx = spec.shape === 'sleek' ? 1.55 : spec.shape === 'tall' || spec.shape === 'angel' ? 1.05 : 1.25;
    const sy = spec.shape === 'angel' ? 1.25 : spec.shape === 'tall' ? 0.95 : 0.72;
    const sz = 0.42;

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 36, 28), bodyMat);
    body.scale.set(sx, sy, sz);
    body.castShadow = true;
    grp.add(body);

    // Smooth Flowing Dorsal Fin
    const dorsal = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), finMat);
    dorsal.scale.set(1.1, spec.shape === 'angel' ? 1.4 : 0.75, 0.12);
    dorsal.position.set(-0.08, sy * 0.55, 0);
    grp.add(dorsal);

    // Glossy Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.05 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), eyeMat);
      eye.position.set(sx * 0.34, sy * 0.14, s * sz * 0.42);
      grp.add(eye);
    }

    // Articulated Wagging Tail Fin
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-sx * 0.48, 0, 0);
    const tailFin = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 16), finMat);
    tailFin.rotation.z = -Math.PI / 2;
    tailFin.scale.set(1, 1, 0.18);
    tailFin.position.x = -0.24;
    tailPivot.add(tailFin);
    grp.add(tailPivot);

    grp.scale.setScalar(spec.scale);
    return { grp, tail: tailPivot, isJelly: false };
  }

  function spawnFishEntity(specId) {
    const spec = FISH_CATALOG.find((f) => f.id === specId) || FISH_CATALOG[0];
    const model = createSmoothFishMesh(spec);
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * (TANK_W - 1.8),
      1.1 + Math.random() * (TANK_H - 2.1),
      (Math.random() - 0.5) * (TANK_D - 1.4)
    );
    model.grp.position.copy(pos);
    fishGroup.add(model.grp);
    fishes.push({
      spec,
      grp: model.grp,
      tail: model.tail,
      isJelly: model.isJelly,
      pos,
      vel: new THREE.Vector3((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.8),
      target: pos.clone(),
      retargetTimer: Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function rebuildFish() {
    while (fishGroup.children.length) fishGroup.remove(fishGroup.children[0]);
    fishes.length = 0;
    save.fish.forEach(spawnFishEntity);
    document.getElementById('fishCount').textContent = `${fishes.length} Fish`;
  }

  // =========================================================================
  // SINKING FOOD PELLETS & RISING SILKY BUBBLES
  // =========================================================================
  const pellets = [];
  const pelletGeo = new THREE.SphereGeometry(0.065, 14, 12);
  const pelletMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35, roughness: 0.4 });

  function dropFood(x, z) {
    audio.init();
    audio.playPlop(520 + Math.random() * 140);
    for (let i = 0; i < 3; i++) {
      if (pellets.length > 32) break;
      const m = new THREE.Mesh(pelletGeo, pelletMat);
      m.position.set(
        clamp(x + (Math.random() - 0.5) * 0.7, -TANK_W / 2 + 0.6, TANK_W / 2 - 0.6),
        TANK_H - 0.32,
        clamp(z + (Math.random() - 0.5) * 0.5, -TANK_D / 2 + 0.6, TANK_D / 2 - 0.6)
      );
      tankGroup.add(m);
      pellets.push({ m, vy: -0.35 - Math.random() * 0.2, life: 14 });
    }
  }

  // Silky Rising Glassy Bubbles
  const bubbles = [];
  const bubbleGeo = new THREE.SphereGeometry(0.045, 12, 10);
  const bubbleMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.55 });

  function spawnBubble() {
    const hasTrio = save.decor.includes('bubbler');
    const sources = hasTrio ? [-3.1, 0, 3.1] : [-3.1, 3.1];
    const sx = sources[Math.floor(Math.random() * sources.length)];
    const m = new THREE.Mesh(bubbleGeo, bubbleMat);
    m.position.set(sx + (Math.random() - 0.5) * 0.35, 0.5, -1.35 + (Math.random() - 0.5) * 0.3);
    m.scale.setScalar(0.55 + Math.random() * 1.15);
    tankGroup.add(m);
    bubbles.push({ m, vy: 0.85 + Math.random() * 0.65, ph: Math.random() * 6 });
  }

  // =========================================================================
  // LIGHTING MODE SWITCHER & HUD
  // =========================================================================
  function applyLightMode(key) {
    const m = LIGHT_MODES[key] || LIGHT_MODES.daylight;
    save.light = key;
    persist();
    scene.background.setHex(m.roomBg);
    ledStripMat.color.setHex(m.ledHex);
    tankLight.color.setHex(m.mainHex);
    tankLight.intensity = m.mainInt;
    underBounce.color.setHex(m.waterHex);
    waterTopMat.color.setHex(m.waterHex);
    causticMat.color.setHex(m.causticHex);
    hemi.color.setHex(m.hemiSky);
    hemi.groundColor.setHex(m.hemiGnd);
    hemi.intensity = m.hemiInt;
    backPanelMat.color.setHex(key === 'daylight' ? 0xdff6ff : key === 'sunset' ? 0xffd7ba : key === 'actinic' ? 0x38bdf8 : 0x4f68a8);
    glowingCorals.forEach((mat) => { mat.emissiveIntensity = m.coralGlow; });
    document.querySelectorAll('.light-btn').forEach((b) => b.classList.toggle('active', b.dataset.light === key));
  }

  const ui = {
    hudTop: document.getElementById('hudTop'),
    hudBottom: document.getElementById('hudBottom'),
    photoHint: document.getElementById('photoHint'),
    coinsVal: document.getElementById('coinsVal'),
    clarityVal: document.getElementById('clarityVal'),
    moodVal: document.getElementById('moodVal'),
    toast: document.getElementById('toast'),
    shopModal: document.getElementById('shopModal'),
    shopEyebrow: document.getElementById('shopEyebrow'),
    shopTitle: document.getElementById('shopTitle'),
    shopGrid: document.getElementById('shopGrid'),
    btnMute: document.getElementById('btnMute'),
  };

  let toastTimer = 0;
  function showToast(msg) {
    ui.toast.textContent = msg;
    ui.toast.classList.remove('hidden');
    toastTimer = 1.6;
  }

  function syncHUD() {
    ui.coinsVal.textContent = String(Math.floor(save.coins));
    ui.clarityVal.textContent = `${Math.round(save.clarity)}%`;
    ui.moodVal.textContent = `${Math.round(save.mood)}%`;
    glassWallMat.opacity = 0.11 + (100 - save.clarity) * 0.0025;
  }

  function openShop(type) {
    ui.shopEyebrow.textContent = type === 'fish' ? 'TROPICAL SPECIES' : 'REEF ARCHITECT';
    ui.shopTitle.textContent = type === 'fish' ? 'Add Fish to Sanctuary' : 'Place Smooth Reef Decor';
    ui.shopGrid.innerHTML = '';

    const items = type === 'fish' ? FISH_CATALOG : DECOR_CATALOG;
    items.forEach((it) => {
      const owned = type === 'decor' && save.decor.includes(it.id);
      const maxed = type === 'fish' && save.fish.length >= 24;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <h3><span>${it.icon}</span> ${it.name}</h3>
        <p>${it.desc}</p>
        <div class="shop-foot">
          <span class="price-tag">🐚 ${it.price}</span>
          <button class="buy-btn" ${owned || maxed || save.coins < it.price ? 'disabled' : ''}>
            ${owned ? 'Placed' : maxed ? 'Tank Full' : 'Add'}
          </button>
        </div>
      `;
      div.querySelector('.buy-btn').addEventListener('click', () => {
        if (save.coins < it.price || owned || maxed) return;
        audio.init();
        save.coins -= it.price;
        if (type === 'fish') {
          save.fish.push(it.id);
          spawnFishEntity(it.id);
          document.getElementById('fishCount').textContent = `${fishes.length} Fish`;
          showToast(`WELCOMED ${it.name.toUpperCase()}!`);
        } else {
          save.decor.push(it.id);
          rebuildDecor();
          applyLightMode(save.light);
          showToast(`PLACED ${it.name.toUpperCase()}!`);
        }
        audio.playChime();
        persist();
        syncHUD();
        openShop(type);
      });
      ui.shopGrid.appendChild(div);
    });
    ui.shopModal.classList.remove('hidden');
  }

  // Orbit Camera & Click-to-Feed
  const orbit = { theta: 0.0, phi: 1.44, dist: 10.2 };
  let dragStart = null;
  let dragged = false;
  let photoMode = false;
  const raycaster = new THREE.Raycaster();

  function setPhotoMode(on) {
    photoMode = on;
    ui.hudTop.classList.toggle('hidden', on);
    ui.hudBottom.classList.toggle('hidden', on);
    ui.photoHint.classList.toggle('hidden', !on);
  }

  canvas.addEventListener('pointerdown', (e) => {
    audio.init();
    dragStart = { x: e.clientX, y: e.clientY };
    dragged = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) dragged = true;
    if (dragged) {
      orbit.theta -= dx * 0.0065;
      orbit.phi = clamp(orbit.phi - dy * 0.005, 0.55, 1.62);
      dragStart = { x: e.clientX, y: e.clientY };
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (dragStart && !dragged && ui.shopModal.classList.contains('hidden')) {
      const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(glassBox);
      if (hits.length > 0) {
        dropFood(hits[0].point.x, hits[0].point.z);
      }
    }
    dragStart = null;
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    orbit.dist = clamp(orbit.dist + e.deltaY * 0.006, 6.2, 16.5);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      dropFood((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 1.5);
    } else if (e.code === 'KeyH') {
      setPhotoMode(!photoMode);
    } else if (e.code === 'KeyM') {
      audio.init();
      audio.setMuted(!audio.muted);
      ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
    } else if (e.code === 'Escape') {
      ui.shopModal.classList.add('hidden');
      if (photoMode) setPhotoMode(false);
    }
  });

  document.getElementById('btnFeed').addEventListener('click', () => dropFood((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 1.2));
  document.getElementById('btnClean').addEventListener('click', () => {
    audio.init();
    save.clarity = 100;
    save.mood = clamp(save.mood + 10, 0, 100);
    audio.playChime();
    persist();
    syncHUD();
    showToast('CRYSTAL GLASS POLISHED TO 100%!');
  });
  document.getElementById('btnFishShop').addEventListener('click', () => openShop('fish'));
  document.getElementById('btnDecorShop').addEventListener('click', () => openShop('decor'));
  document.getElementById('btnCloseShop').addEventListener('click', () => ui.shopModal.classList.add('hidden'));
  document.getElementById('btnPhoto').addEventListener('click', () => setPhotoMode(true));
  ui.photoHint.addEventListener('click', () => setPhotoMode(false));
  ui.btnMute.addEventListener('click', () => {
    audio.init();
    audio.setMuted(!audio.muted);
    ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
  });
  document.querySelectorAll('.light-btn').forEach((b) => {
    b.addEventListener('click', () => {
      applyLightMode(b.dataset.light);
      showToast(`LIGHTING: ${LIGHT_MODES[b.dataset.light].name.toUpperCase()}`);
    });
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  rebuildDecor();
  rebuildFish();
  applyLightMode(save.light);
  syncHUD();

  let lastT = performance.now();
  let t = 0;
  let bubbleAcc = 0;

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    t += dt;

    // Animate rippling water surface & scrolling underwater caustics
    causticTex.offset.x = (t * 0.055) % 1;
    causticTex.offset.y = Math.sin(t * 0.4) * 0.08;
    const wPos = waterTopGeo.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i);
      const wz = wPos.getZ(i);
      wPos.setY(i, Math.sin(wx * 1.4 + t * 2.2) * 0.035 + Math.cos(wz * 1.8 - t * 1.7) * 0.025);
    }
    wPos.needsUpdate = true;
    waterTopGeo.computeVertexNormals();

    // Gently sway kelp & anemone tentacles
    kelpBlades.forEach((k) => {
      k.m.rotation.z = Math.sin(t * 1.4 + k.phase) * 0.14;
      k.m.rotation.y = k.baseRotY + Math.sin(t * 0.8 + k.phase) * 0.12;
    });
    anemoneFronds.forEach((f) => {
      f.m.rotation.z = -Math.cos(f.a) * 0.35 + Math.sin(t * 2.0 + f.phase) * 0.12;
    });

    // Spawn & rise silky bubbles
    bubbleAcc += dt * (save.decor.includes('bubbler') ? 10 : 5);
    while (bubbleAcc >= 1) {
      bubbleAcc -= 1;
      if (bubbles.length < 48) spawnBubble();
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.m.position.y += b.vy * dt;
      b.m.position.x += Math.sin(t * 3 + b.ph) * 0.12 * dt;
      if (b.m.position.y > TANK_H - 0.32) {
        tankGroup.remove(b.m);
        bubbles.splice(i, 1);
      }
    }

    // Update sinking food pellets
    for (let i = pellets.length - 1; i >= 0; i--) {
      const p = pellets[i];
      p.life -= dt;
      p.m.position.y = Math.max(0.55, p.m.position.y + p.vy * dt);
      if (p.life <= 0) {
        tankGroup.remove(p.m);
        pellets.splice(i, 1);
      }
    }

    // Smooth 3D Swimming & Feeding AI for every fish
    const bx = TANK_W / 2 - 0.65;
    const bz = TANK_D / 2 - 0.6;
    for (const f of fishes) {
      f.retargetTimer -= dt;
      let chasingPellet = null;
      let minDist = 3.8;
      if (!f.isJelly) {
        for (const p of pellets) {
          const d = f.pos.distanceTo(p.m.position);
          if (d < minDist) {
            minDist = d;
            chasingPellet = p;
          }
        }
      }

      if (chasingPellet) {
        f.target.copy(chasingPellet.m.position);
        if (minDist < 0.38) {
          const idx = pellets.indexOf(chasingPellet);
          if (idx >= 0) {
            tankGroup.remove(chasingPellet.m);
            pellets.splice(idx, 1);
            save.coins += 12;
            save.mood = clamp(save.mood + 3, 0, 100);
            audio.playPlop(740);
            persist();
            syncHUD();
          }
        }
      } else if (f.retargetTimer <= 0 || f.pos.distanceTo(f.target) < 0.55) {
        f.retargetTimer = 2.4 + Math.random() * 3.5;
        f.target.set(
          (Math.random() - 0.5) * bx * 1.85,
          0.95 + Math.random() * (TANK_H - 1.65),
          (Math.random() - 0.5) * bz * 1.8
        );
      }

      const desired = new THREE.Vector3().subVectors(f.target, f.pos);
      const dist = desired.length() || 0.01;
      const spd = f.spec.speed * (chasingPellet ? 1.75 : 1.0);
      desired.multiplyScalar(spd / dist);
      f.vel.lerp(desired, 1 - Math.exp(-2.4 * dt));
      f.pos.addScaledVector(f.vel, dt);
      f.pos.x = clamp(f.pos.x, -bx, bx);
      f.pos.y = clamp(f.pos.y, 0.78, TANK_H - 0.55);
      f.pos.z = clamp(f.pos.z, -bz, bz);
      f.grp.position.copy(f.pos);

      if (f.isJelly) {
        const pulse = 1 + Math.sin(t * 2.8 + f.phase) * 0.14;
        f.grp.scale.set(f.spec.scale * pulse, f.spec.scale / pulse, f.spec.scale * pulse);
        f.grp.rotation.z = Math.sin(t * 1.2 + f.phase) * 0.15;
      } else {
        const heading = Math.atan2(-f.vel.z, f.vel.x);
        const curY = f.grp.rotation.y;
        let diff = heading - curY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.grp.rotation.y += diff * (1 - Math.exp(-6.5 * dt));
        f.grp.rotation.z = clamp(f.vel.y * 0.25, -0.35, 0.35);
        f.tail.rotation.y = Math.sin(t * (7 + f.vel.length() * 4) + f.phase) * 0.42;
      }
    }

    // Gentle passive sanctuary coin trickle & clarity decay
    save.coins += dt * fishes.length * 0.12;
    save.clarity = clamp(save.clarity - dt * 0.06, 65, 100);
    if (Math.floor(t) !== Math.floor(t - dt)) syncHUD();

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add('hidden');
    }

    // Camera orbit smoothly around tank center
    camera.position.set(
      Math.sin(orbit.theta) * Math.sin(orbit.phi) * orbit.dist,
      2.15 + Math.cos(orbit.phi) * orbit.dist,
      Math.cos(orbit.theta) * Math.sin(orbit.phi) * orbit.dist
    );
    camera.lookAt(0, 2.05, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
