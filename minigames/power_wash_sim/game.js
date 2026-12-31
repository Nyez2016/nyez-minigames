(() => {
  'use strict';

  const STORAGE_KEY = 'hydro_shine_save_v1';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // =========================================================================
  // WEB AUDIO PRESSURIZED WATER SPRAY & SPARKLE ENGINE
  // =========================================================================
  class WashAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.sprayGain = null;
      this.sprayFilter = null;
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
        this.master.gain.value = this.muted ? 0 : 0.42;
        this.master.connect(this.ctx.destination);

        const len = Math.floor(this.ctx.sampleRate * 2);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        this.sprayFilter = this.ctx.createBiquadFilter();
        this.sprayFilter.type = 'bandpass';
        this.sprayFilter.frequency.value = 1850;
        this.sprayFilter.Q.value = 0.65;

        this.sprayGain = this.ctx.createGain();
        this.sprayGain.gain.value = 0;

        src.connect(this.sprayFilter);
        this.sprayFilter.connect(this.sprayGain);
        this.sprayGain.connect(this.master);
        src.start();
      } catch {}
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
      }
    }

    setSpray(active, nozzleIdx, hitting) {
      if (!this.ctx || !this.sprayGain) return;
      const now = this.ctx.currentTime;
      const freq = [2450, 1750, 1250][nozzleIdx] + (hitting ? 550 : 0);
      this.sprayFilter.frequency.setTargetAtTime(freq, now, 0.04);
      this.sprayGain.gain.setTargetAtTime(active ? (hitting ? 0.28 : 0.16) : 0, now, 0.04);
    }

    playDing(pitch = 880) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [pitch, pitch * 1.25, pitch * 1.5].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.065);
        g.gain.setValueAtTime(0.001, now + i * 0.065);
        g.gain.linearRampToValueAtTime(0.22, now + i * 0.065 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.45);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.5);
      });
    }
  }

  const audio = new WashAudio();

  // =========================================================================
  // SAVE STATE & JOBS
  // =========================================================================
  const JOBS = [
    { id: 'roadster', name: 'Classic GT Roadster', desc: 'Glossy cherry-red clearcoat coupe coated in rally mud.', reward: 250 },
    { id: 'fountain', name: 'Imperial Marble Fountain', desc: 'Smooth multi-tier veined marble fountain covered in moss.', reward: 320 },
    { id: 'capsule', name: 'Orbital Lunar Capsule', desc: 'Re-entry scorched titanium spacecraft with golden visor.', reward: 400 },
    { id: 'scooter', name: 'Retro Coastal Scooter', desc: 'Curved pearl-teal scooter encrusted with beach grime.', reward: 300 },
  ];

  const NOZZLES = [
    { name: '0° Turbo', radius: 18, strength: 1.0, reticlePx: 26, spread: 0.04 },
    { name: '25° Balanced', radius: 34, strength: 0.72, reticlePx: 46, spread: 0.11 },
    { name: '45° Wide Fan', radius: 56, strength: 0.44, reticlePx: 72, spread: 0.21 },
  ];

  const save = { cash: 0, pressureLv: 1, nozzleLv: 1, completed: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) Object.assign(save, JSON.parse(raw));
  } catch {}

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {}
  }

  // =========================================================================
  // THREE.JS PBR REALISTIC COURTYARD SCENE + PMREM STUDIO REFLECTIONS
  // =========================================================================
  const canvas = document.getElementById('washCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6ea8dc);
  scene.fog = new THREE.FogExp2(0x8bc0e8, 0.011);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 140);

  // Bake high-contrast sunlit HDR-style studio reflection environment (makes wet paint & chrome gleam!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  {
    const envScene = new THREE.Scene();
    const skyC = document.createElement('canvas');
    skyC.width = 32;
    skyC.height = 256;
    const sg = skyC.getContext('2d');
    const grad = sg.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#2c6fb8');
    grad.addColorStop(0.45, '#9ed2f7');
    grad.addColorStop(0.55, '#fff0d6');
    grad.addColorStop(0.65, '#8c7a6b');
    grad.addColorStop(1.0, '#3a332e');
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 32, 256);
    const envTex = new THREE.CanvasTexture(skyC);
    envTex.encoding = THREE.sRGBEncoding;
    envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(40, 24, 16),
      new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide })
    ));
    // Bright specular softbox sun panels for glossy clearcoat highlights
    const sunPanel = new THREE.Mesh(new THREE.SphereGeometry(5.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    sunPanel.position.set(18, 22, 16);
    envScene.add(sunPanel);
    const fillPanel = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0xc2e9ff }));
    fillPanel.position.set(-20, 14, -14);
    envScene.add(fillPanel);
    scene.environment = pmrem.fromScene(envScene, 0.03).texture;
  }

  // Rich Golden-Afternoon Courtyard Lights (high-contrast realistic reflections & soft shadows)
  const hemi = new THREE.HemisphereLight(0xaad6fa, 0x5c4b3b, 0.52);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe6c2, 1.55);
  sun.position.set(9.5, 13.5, 8.5);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 42;
  const sd = 8.5;
  sun.shadow.camera.left = -sd;
  sun.shadow.camera.right = sd;
  sun.shadow.camera.top = sd;
  sun.shadow.camera.bottom = -sd;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0x6ec3ff, 0.48);
  rimLight.position.set(-10, 7, -9);
  scene.add(rimLight);

  // Procedural Sunlit Warm Travertine Stone Courtyard Texture
  function makeCourtyardTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#5e554c';
    g.fillRect(0, 0, 512, 512);
    const tile = 64;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const shift = ((y / tile) % 2) * 32;
        const v = 148 + ((x * 7 + y * 13) % 22) - 11;
        g.fillStyle = `rgb(${v},${v - 9},${v - 20})`;
        g.fillRect((x + shift) % 512 + 2, y + 2, tile - 4, tile - 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    return tex;
  }

  function makeMarbleTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#f3f1ec';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(148, 155, 168, 0.25)';
    for (let i = 0; i < 28; i++) {
      g.lineWidth = 1 + (i % 3);
      g.beginPath();
      let x = (i * 47) % 512;
      g.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 32) {
        x += Math.sin(y * 0.02 + i) * 14;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Courtyard Ground, Turntable Plinth & Garden Walls
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.MeshStandardMaterial({ map: makeCourtyardTex(), roughness: 0.62, metalness: 0.05 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(3.85, 4.15, 0.22, 64),
    new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.45, metalness: 0.25 })
  );
  plinth.position.y = 0.11;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const drainRing = new THREE.Mesh(
    new THREE.RingGeometry(3.65, 3.85, 64),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 })
  );
  drainRing.rotation.x = -Math.PI / 2;
  drainRing.position.y = 0.225;
  scene.add(drainRing);

  // Scenic Mediterranean Courtyard Wall & Smooth Cypress Trees
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xeae2d5, roughness: 0.85 });
  const wallRing = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 4.2, 48, 1, true), wallMat);
  wallRing.material.side = THREE.BackSide;
  wallRing.position.y = 2.1;
  scene.add(wallRing);

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x3c7344, roughness: 0.82 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tr = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.6, 20), treeMat);
    tr.position.set(Math.cos(a) * 16.5, 4.2, Math.sin(a) * 16.5);
    scene.add(tr);
  }

  // =========================================================================
  // DYNAMIC UV DIRT LAYER SYSTEM (REAL-TIME POWER WASHING!)
  // =========================================================================
  const jobRoot = new THREE.Group();
  jobRoot.position.y = 0.22;
  scene.add(jobRoot);

  let washableParts = []; // { mesh, dirtCanvas, dirtCtx, dirtTex, dirtMat, grid, totalCells, dirtyCells }
  let activeJobIdx = 0;
  let jobCompletedFlag = false;
  let scanFlash = 0;

  function createDirtCanvas(seed, tint) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');

    // Organic translucent grime coat + mud splatter patches so glossy clearcoat peeks through!
    g.fillStyle = tint === 'moss'
      ? 'rgba(48, 72, 40, 0.72)'
      : tint === 'soot'
      ? 'rgba(32, 30, 34, 0.76)'
      : 'rgba(84, 60, 38, 0.72)';
    g.fillRect(0, 0, size, size);

    let s = seed * 9973 + 17;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    for (let i = 0; i < 280; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const r = 6 + rnd() * 22;
      const shade = Math.floor(rnd() * 32);
      const col = tint === 'moss'
        ? `rgba(${38 + shade}, ${64 + shade}, ${34 + Math.floor(shade * 0.5)}, 0.55)`
        : tint === 'soot'
        ? `rgba(${22 + shade}, ${20 + shade}, ${24 + shade}, 0.58)`
        : `rgba(${64 + shade}, ${44 + shade}, ${26 + Math.floor(shade * 0.6)}, 0.55)`;
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return { c, g, tex };
  }

  function normalizeBoxUVs(geo) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const sz = new THREE.Vector3();
    bb.getSize(sz);
    const pos = geo.attributes.position;
    const nrm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    if (!uv || !nrm) return;
    for (let i = 0; i < pos.count; i++) {
      const x = (pos.getX(i) - bb.min.x) / (sz.x || 1);
      const y = (pos.getY(i) - bb.min.y) / (sz.y || 1);
      const z = (pos.getZ(i) - bb.min.z) / (sz.z || 1);
      const ax = Math.abs(nrm.getX(i));
      const ay = Math.abs(nrm.getY(i));
      const az = Math.abs(nrm.getZ(i));
      if (ay >= ax && ay >= az) uv.setXY(i, x, z);
      else if (ax >= ay && ax >= az) uv.setXY(i, z, y);
      else uv.setXY(i, x, y);
    }
    uv.needsUpdate = true;
  }

  function addWashableMesh(parent, geo, cleanMat, pos, rot, scale, dirtStyle, seed) {
    const cleanMesh = new THREE.Mesh(geo, cleanMat);
    if (pos) cleanMesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) cleanMesh.rotation.set(rot[0], rot[1], rot[2]);
    if (scale) cleanMesh.scale.set(scale[0], scale[1], scale[2]);
    cleanMesh.castShadow = true;
    cleanMesh.receiveShadow = true;
    parent.add(cleanMesh);

    // Matching slight-offset matte dirt shell with live transparent-erasing UV CanvasTexture!
    const { c, g, tex } = createDirtCanvas(seed, dirtStyle);
    const dirtMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      opacity: 0.96,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      depthWrite: false,
    });
    const dirtMesh = new THREE.Mesh(geo, dirtMat);
    dirtMesh.position.copy(cleanMesh.position);
    dirtMesh.rotation.copy(cleanMesh.rotation);
    dirtMesh.scale.copy(cleanMesh.scale).multiplyScalar(1.005);
    parent.add(dirtMesh);

    // 24x24 tracking grid to compute accurate % cleaned super fast
    const gridN = 24;
    const grid = new Uint8Array(gridN * gridN);
    grid.fill(1);
    const part = {
      mesh: dirtMesh,
      dirtCanvas: c,
      dirtCtx: g,
      dirtTex: tex,
      dirtMat,
      grid,
      gridN,
      totalCells: gridN * gridN,
      dirtyCells: gridN * gridN,
    };
    dirtMesh.userData.washPart = part;
    washableParts.push(part);
    return cleanMesh;
  }

  // =========================================================================
  // 4 ULTRA-SMOOTH HIGH-POLY 3D RESTORATION OBJECTS
  // =========================================================================
  function buildJobObject(jobId) {
    while (jobRoot.children.length) jobRoot.remove(jobRoot.children[0]);
    washableParts = [];
    jobCompletedFlag = false;

    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.07, metalness: 0.96 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, roughness: 0.05, metalness: 0.2, clearcoat: 1.0, transparent: true, opacity: 0.85 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.78, metalness: 0.05 });

    if (jobId === 'roadster') {
      const cherryPaint = new THREE.MeshPhysicalMaterial({
        color: 0xd91c3e,
        roughness: 0.14,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      });
      // Smooth Sculpted Main Body (beveled rounded profile)
      const bodyShape = new THREE.Shape();
      bodyShape.moveTo(-2.5, 0.35);
      bodyShape.quadraticCurveTo(-2.7, 0.72, -2.1, 0.92);
      bodyShape.lineTo(-0.95, 1.02);
      bodyShape.quadraticCurveTo(-0.4, 1.62, 0.45, 1.62);
      bodyShape.quadraticCurveTo(1.25, 1.56, 1.65, 1.02);
      bodyShape.lineTo(2.3, 0.95);
      bodyShape.quadraticCurveTo(2.68, 0.82, 2.55, 0.35);
      bodyShape.closePath();
      const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 1.9,
        bevelEnabled: true,
        bevelThickness: 0.26,
        bevelSize: 0.22,
        bevelSegments: 8,
      });
      bodyGeo.translate(0, 0, -0.95);
      normalizeBoxUVs(bodyGeo);
      addWashableMesh(jobRoot, bodyGeo, cherryPaint, [0, 0.22, 0], null, null, 'mud', 1);

      // Smooth Curved Cabin Glass Dome
      addWashableMesh(jobRoot, new THREE.SphereGeometry(0.96, 48, 32), glassMat, [0.05, 1.24, 0], null, [1.28, 0.72, 0.95], 'mud', 2);

      // Smooth Sculpted Fender Bulges + Chrome Bumpers
      addWashableMesh(jobRoot, new THREE.CylinderGeometry(0.22, 0.22, 2.32, 32), chromeMat, [-2.68, 0.62, 0], [Math.PI / 2, 0, 0], [0.7, 1, 0.7], 'mud', 3);
      addWashableMesh(jobRoot, new THREE.CylinderGeometry(0.22, 0.22, 2.32, 32), chromeMat, [2.62, 0.62, 0], [Math.PI / 2, 0, 0], [0.7, 1, 0.7], 'mud', 4);

      // Headlights & Taillights
      const hlMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8db, emissive: 0xffe4a0, emissiveIntensity: 0.55, roughness: 0.08, clearcoat: 1.0 });
      for (const z of [-0.72, 0.72]) {
        const hl = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), hlMat);
        hl.position.set(-2.58, 0.94, z);
        jobRoot.add(hl);
      }

      // 4 Smooth Alloy Wheels + Tires
      const wheelGeo = new THREE.TorusGeometry(0.42, 0.16, 20, 48);
      const hubGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 32);
      [[-1.55, -1.16], [-1.55, 1.16], [1.55, -1.16], [1.55, 1.16]].forEach(([wx, wz], i) => {
        addWashableMesh(jobRoot, wheelGeo, rubberMat, [wx, 0.56, wz], null, null, 'mud', 10 + i);
        const hub = new THREE.Mesh(hubGeo, chromeMat);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(wx, 0.56, wz);
        jobRoot.add(hub);
      });
    } else if (jobId === 'fountain') {
      const marbleMat = new THREE.MeshPhysicalMaterial({
        map: makeMarbleTex(),
        roughness: 0.18,
        metalness: 0.06,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, roughness: 0.14, metalness: 0.92 });

      // Smooth Multi-Tiered Lathe Marble Basin
      const basePts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(2.65, 0),
        new THREE.Vector2(2.8, 0.55),
        new THREE.Vector2(2.55, 0.85),
        new THREE.Vector2(2.35, 0.85),
        new THREE.Vector2(2.2, 0.38),
        new THREE.Vector2(0.75, 0.38),
        new THREE.Vector2(0.62, 1.25),
        new THREE.Vector2(1.65, 1.52),
        new THREE.Vector2(1.78, 1.82),
        new THREE.Vector2(1.58, 1.82),
        new THREE.Vector2(1.42, 1.56),
        new THREE.Vector2(0.45, 1.56),
        new THREE.Vector2(0.38, 2.38),
        new THREE.Vector2(0.95, 2.65),
        new THREE.Vector2(1.05, 2.86),
        new THREE.Vector2(0.86, 2.86),
        new THREE.Vector2(0.32, 2.65),
        new THREE.Vector2(0.22, 3.25),
        new THREE.Vector2(0.01, 3.45),
      ];
      addWashableMesh(jobRoot, new THREE.LatheGeometry(basePts, 64), marbleMat, [0, 0, 0], null, null, 'moss', 21);
      addWashableMesh(jobRoot, new THREE.SphereGeometry(0.34, 36, 28), goldMat, [0, 3.68, 0], null, null, 'moss', 22);

      // Shimmering Water Pool Surface
      const waterMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.06,
        metalness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
      });
      const pool = new THREE.Mesh(new THREE.CircleGeometry(2.32, 48), waterMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.68;
      jobRoot.add(pool);
    } else if (jobId === 'capsule') {
      const titaniumMat = new THREE.MeshPhysicalMaterial({
        color: 0xdbe4ef,
        roughness: 0.22,
        metalness: 0.85,
        clearcoat: 0.7,
        clearcoatRoughness: 0.14,
      });
      const goldVisor = new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        roughness: 0.06,
        metalness: 0.94,
        clearcoat: 1.0,
      });
      const heatShield = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.55 });

      const capPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(2.05, 0.2),
        new THREE.Vector2(2.25, 0.58),
        new THREE.Vector2(1.92, 1.45),
        new THREE.Vector2(1.38, 2.55),
        new THREE.Vector2(0.95, 3.25),
        new THREE.Vector2(0.75, 3.55),
        new THREE.Vector2(0.01, 3.62),
      ];
      addWashableMesh(jobRoot, new THREE.LatheGeometry(capPts, 64), titaniumMat, [0, 0.25, 0], null, null, 'soot', 31);
      addWashableMesh(jobRoot, new THREE.TorusGeometry(2.12, 0.18, 24, 64), heatShield, [0, 0.45, 0], [Math.PI / 2, 0, 0], null, 'soot', 32);
      addWashableMesh(jobRoot, new THREE.SphereGeometry(0.62, 36, 28), goldVisor, [0, 2.02, 1.38], null, [1.0, 0.78, 0.45], 'soot', 33);
      // Thruster Bells
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 28, 1, true), chromeMat);
        bell.position.set(Math.cos(a) * 1.45, 0.3, Math.sin(a) * 1.45);
        jobRoot.add(bell);
      }
    } else {
      // Retro Coastal Scooter
      const tealPaint = new THREE.MeshPhysicalMaterial({
        color: 0x0ea5a4,
        roughness: 0.14,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x8c4f2b, roughness: 0.68, metalness: 0.05 });

      addWashableMesh(jobRoot, new THREE.SphereGeometry(0.92, 48, 36), tealPaint, [0.85, 1.15, 0], null, [1.35, 0.72, 0.86], 'mud', 41);
      addWashableMesh(jobRoot, new THREE.CylinderGeometry(0.45, 0.58, 1.85, 42), tealPaint, [-1.15, 1.35, 0], [0, 0, 0.28], [0.7, 1, 1.15], 'mud', 42);
      addWashableMesh(jobRoot, new THREE.BoxGeometry(1.75, 0.22, 0.92), tealPaint, [-0.15, 0.52, 0], null, null, 'mud', 43);
      addWashableMesh(jobRoot, new THREE.SphereGeometry(0.55, 36, 24), leatherMat, [0.62, 1.72, 0], null, [1.45, 0.42, 0.82], 'mud', 44);
      addWashableMesh(jobRoot, new THREE.TorusGeometry(0.52, 0.16, 20, 48), rubberMat, [-1.25, 0.55, 0], null, null, 'mud', 45);
      addWashableMesh(jobRoot, new THREE.TorusGeometry(0.52, 0.16, 20, 48), rubberMat, [1.15, 0.55, 0], null, null, 'mud', 46);

      // Chrome Handlebar & Headlight
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 20), chromeMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(-1.32, 2.28, 0);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0xfff8dc, emissive: 0xffdf8e, emissiveIntensity: 0.45, roughness: 0.06, clearcoat: 1 }));
      lamp.position.set(-1.52, 2.26, 0);
      jobRoot.add(bar, lamp);
    }

    updateCleanHUD();
  }

  // =========================================================================
  // 3D PRESSURIZED WATER STREAM & MIST DROPLET PARTICLES
  // =========================================================================
  const streamMat = new THREE.MeshBasicMaterial({
    color: 0xe0faff,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const streamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.075, 1, 14, 1, true), streamMat);
  streamMesh.visible = false;
  scene.add(streamMesh);

  // Droplet / Sparkle Particle Pool
  const particles = [];
  const dropGeo = new THREE.SphereGeometry(0.045, 8, 6);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xbaf2ff, transparent: true, opacity: 0.85 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xfff8c5, transparent: true, opacity: 0.95 });

  function spawnSprayDrops(pos, normal, count, isSparkle = false) {
    for (let i = 0; i < count; i++) {
      if (particles.length > 220) break;
      const m = new THREE.Mesh(dropGeo, isSparkle ? sparkleMat : dropMat);
      m.position.copy(pos);
      const v = normal.clone().multiplyScalar(1.8 + Math.random() * 2.8);
      v.x += (Math.random() - 0.5) * 3.2;
      v.y += Math.random() * 2.4;
      v.z += (Math.random() - 0.5) * 3.2;
      m.scale.setScalar(isSparkle ? 1.5 : 0.7 + Math.random() * 0.9);
      scene.add(m);
      particles.push({ m, v, life: isSparkle ? 0.65 : 0.32 + Math.random() * 0.25, grav: isSparkle ? 0.8 : 9.8 });
    }
  }

  // =========================================================================
  // ORBIT CAMERA & RAYCAST WASHING CONTROLS
  // =========================================================================
  const orbit = { theta: 0.65, phi: 1.12, dist: 7.4, targetY: 1.35 };
  let nozzleIdx = 1;
  let spraying = false;
  let orbiting = false;
  let lastMouse = { x: 0, y: 0 };
  const mouseNDC = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const keys = new Set();
  let toastTimer = 0;

  const ui = {
    jobName: document.getElementById('jobName'),
    cleanBar: document.getElementById('cleanBar'),
    cleanPct: document.getElementById('cleanPct'),
    cashVal: document.getElementById('cashVal'),
    reticle: document.getElementById('reticle'),
    reticleRing: document.getElementById('reticleRing'),
    toast: document.getElementById('toast'),
    completeModal: document.getElementById('completeModal'),
    completeSub: document.getElementById('completeSub'),
    rewardAmt: document.getElementById('rewardAmt'),
    jobsModal: document.getElementById('jobsModal'),
    jobsGrid: document.getElementById('jobsGrid'),
    upgradeModal: document.getElementById('upgradeModal'),
    upgradeList: document.getElementById('upgradeList'),
    btnMute: document.getElementById('btnMute'),
  };

  function showToast(msg) {
    ui.toast.textContent = msg;
    ui.toast.classList.remove('hidden');
    toastTimer = 1.6;
  }

  function selectNozzle(idx) {
    nozzleIdx = clamp(idx, 0, NOZZLES.length - 1);
    document.querySelectorAll('.nozzle-btn').forEach((b, i) => b.classList.toggle('active', i === nozzleIdx));
    const px = NOZZLES[nozzleIdx].reticlePx;
    ui.reticleRing.style.width = `${px}px`;
    ui.reticleRing.style.height = `${px}px`;
  }

  function getOverallCleanPct() {
    let total = 0;
    let dirty = 0;
    for (const p of washableParts) {
      total += p.totalCells;
      dirty += p.dirtyCells;
    }
    if (total === 0) return 100;
    const raw = (1 - dirty / total) * 100;
    return raw >= 96.5 ? 100 : Math.floor(raw);
  }

  function updateCleanHUD() {
    const pct = getOverallCleanPct();
    ui.cleanBar.style.width = `${pct}%`;
    ui.cleanPct.textContent = `${pct}%`;
    ui.cashVal.textContent = String(save.cash);

    if (pct >= 100 && !jobCompletedFlag) {
      jobCompletedFlag = true;
      // Clear any remaining microscopic specs so it gleams 100% spotless!
      for (const p of washableParts) {
        p.dirtCtx.clearRect(0, 0, p.dirtCanvas.width, p.dirtCanvas.height);
        p.dirtTex.needsUpdate = true;
        p.dirtyCells = 0;
      }
      const job = JOBS[activeJobIdx];
      save.cash += job.reward;
      save.completed[job.id] = (save.completed[job.id] || 0) + 1;
      persist();
      ui.cashVal.textContent = String(save.cash);
      audio.playDing(784);
      spawnSprayDrops(new THREE.Vector3(0, 2.0, 0), new THREE.Vector3(0, 1, 0), 34, true);
      ui.completeSub.textContent = `The ${job.name} is 100% showroom spotless!`;
      ui.rewardAmt.textContent = `+$${job.reward}`;
      ui.completeModal.classList.remove('hidden');
      spraying = false;
    }
  }

  function loadJob(idx) {
    activeJobIdx = (idx + JOBS.length) % JOBS.length;
    const job = JOBS[activeJobIdx];
    ui.jobName.textContent = job.name;
    ui.completeModal.classList.add('hidden');
    ui.jobsModal.classList.add('hidden');
    buildJobObject(job.id);
    showToast(`NOW WASHING: ${job.name.toUpperCase()}`);
  }

  function washAtHit(hit) {
    const part = hit.object.userData.washPart;
    if (!part || !hit.uv) return;

    const noz = NOZZLES[nozzleIdx];
    const radiusBoost = 1 + (save.nozzleLv - 1) * 0.22;
    const powerBoost = 1 + (save.pressureLv - 1) * 0.28;
    const rPx = noz.radius * radiusBoost;
    const alpha = clamp(noz.strength * powerBoost * 0.42, 0.16, 0.92);

    const cx = hit.uv.x * part.dirtCanvas.width;
    const cy = (1 - hit.uv.y) * part.dirtCanvas.height;

    const ctx = part.dirtCtx;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const grad = ctx.createRadialGradient(cx, cy, rPx * 0.15, cx, cy, rPx);
    grad.addColorStop(0, `rgba(0,0,0,${alpha})`);
    grad.addColorStop(0.7, `rgba(0,0,0,${alpha * 0.65})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    part.dirtTex.needsUpdate = true;

    // Update grid cleanliness counters
    const gN = part.gridN;
    const gx = Math.floor(hit.uv.x * gN);
    const gy = Math.floor((1 - hit.uv.y) * gN);
    const gr = Math.max(1, Math.ceil((rPx / part.dirtCanvas.width) * gN * 0.85));
    let newlyCleaned = 0;
    for (let y = Math.max(0, gy - gr); y <= Math.min(gN - 1, gy + gr); y++) {
      for (let x = Math.max(0, gx - gr); x <= Math.min(gN - 1, gx + gr); x++) {
        if (Math.hypot(x - gx, y - gy) <= gr + 0.35) {
          const i = y * gN + x;
          if (part.grid[i] === 1) {
            part.grid[i] = 0;
            part.dirtyCells--;
            newlyCleaned++;
          }
        }
      }
    }
    if (newlyCleaned > 0) {
      updateCleanHUD();
      if (Math.random() < 0.25) {
        spawnSprayDrops(hit.point, hit.face ? hit.face.normal : new THREE.Vector3(0, 1, 0), 2, true);
      }
    }
  }

  // Modals & UI Helpers
  function openJobsModal() {
    ui.jobsGrid.innerHTML = '';
    JOBS.forEach((j, idx) => {
      const card = document.createElement('button');
      card.className = 'job-card' + (idx === activeJobIdx ? ' active' : '');
      const count = save.completed[j.id] || 0;
      card.innerHTML = `
        <h3>${j.name}</h3>
        <p>${j.desc}</p>
        <div class="job-meta">
          <span>Reward: $${j.reward}</span>
          <span>${count > 0 ? `✓ Washed ×${count}` : 'Ready'}</span>
        </div>
      `;
      card.addEventListener('click', () => loadJob(idx));
      ui.jobsGrid.appendChild(card);
    });
    ui.jobsModal.classList.remove('hidden');
  }

  function openUpgradeModal() {
    const pCost = 180 * save.pressureLv;
    const nCost = 200 * save.nozzleLv;
    ui.upgradeList.innerHTML = `
      <div class="upg-row">
        <div>
          <h4>Turbo Pump Pressure (Lv.${save.pressureLv} / 5)</h4>
          <p>Blasts away stubborn mud &amp; scorch grime 28% faster per level.</p>
        </div>
        <button class="upg-buy" id="buyPressure" ${save.pressureLv >= 5 || save.cash < pCost ? 'disabled' : ''}>
          ${save.pressureLv >= 5 ? 'MAXED' : `$${pCost}`}
        </button>
      </div>
      <div class="upg-row">
        <div>
          <h4>Wide Hydro Jet Head (Lv.${save.nozzleLv} / 5)</h4>
          <p>Expands spray coverage radius by +22% across every nozzle.</p>
        </div>
        <button class="upg-buy" id="buyNozzle" ${save.nozzleLv >= 5 || save.cash < nCost ? 'disabled' : ''}>
          ${save.nozzleLv >= 5 ? 'MAXED' : `$${nCost}`}
        </button>
      </div>
    `;
    document.getElementById('buyPressure').onclick = () => {
      if (save.cash >= pCost && save.pressureLv < 5) {
        save.cash -= pCost;
        save.pressureLv++;
        persist();
        audio.playDing(660);
        updateCleanHUD();
        openUpgradeModal();
      }
    };
    document.getElementById('buyNozzle').onclick = () => {
      if (save.cash >= nCost && save.nozzleLv < 5) {
        save.cash -= nCost;
        save.nozzleLv++;
        persist();
        audio.playDing(740);
        updateCleanHUD();
        openUpgradeModal();
      }
    };
    ui.upgradeModal.classList.remove('hidden');
  }

  // Input Listeners
  canvas.addEventListener('pointerdown', (e) => {
    audio.init();
    if (e.button === 2) {
      orbiting = true;
      lastMouse = { x: e.clientX, y: e.clientY };
    } else if (e.button === 0) {
      spraying = true;
      ui.reticle.classList.add('spraying');
    }
  });

  window.addEventListener('pointermove', (e) => {
    mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    ui.reticle.style.left = `${e.clientX}px`;
    ui.reticle.style.top = `${e.clientY}px`;
    if (orbiting) {
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      lastMouse = { x: e.clientX, y: e.clientY };
      orbit.theta -= dx * 0.008;
      orbit.phi = clamp(orbit.phi - dy * 0.006, 0.32, 1.45);
    }
  });

  window.addEventListener('pointerup', () => {
    spraying = false;
    orbiting = false;
    ui.reticle.classList.remove('spraying');
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    orbit.dist = clamp(orbit.dist + e.deltaY * 0.005, 3.8, 13.5);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code === 'Digit1') selectNozzle(0);
    if (e.code === 'Digit2') selectNozzle(1);
    if (e.code === 'Digit3') selectNozzle(2);
    if (e.code === 'Tab') {
      e.preventDefault();
      scanFlash = 1.6;
      showToast('HIGHLIGHTING REMAINING DIRT...');
    }
    if (e.code === 'KeyM') {
      audio.init();
      audio.setMuted(!audio.muted);
      ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  document.querySelectorAll('.nozzle-btn').forEach((b) => {
    b.addEventListener('click', () => selectNozzle(parseInt(b.dataset.nozzle, 10)));
  });
  document.getElementById('btnScan').addEventListener('click', () => { scanFlash = 1.6; showToast('HIGHLIGHTING REMAINING DIRT...'); });
  document.getElementById('btnJobs').addEventListener('click', openJobsModal);
  document.getElementById('btnCloseJobs').addEventListener('click', () => ui.jobsModal.classList.add('hidden'));
  document.getElementById('btnUpgrade').addEventListener('click', openUpgradeModal);
  document.getElementById('btnCloseUpgrade').addEventListener('click', () => ui.upgradeModal.classList.add('hidden'));
  document.getElementById('btnNextJob').addEventListener('click', () => loadJob(activeJobIdx + 1));
  document.getElementById('btnRewash').addEventListener('click', () => loadJob(activeJobIdx));
  ui.btnMute.addEventListener('click', () => {
    audio.init();
    audio.setMuted(!audio.muted);
    ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  let lastT = performance.now();
  loadJob(0);
  selectNozzle(1);

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;

    // Keyboard smooth orbit
    if (keys.has('KeyA') || keys.has('ArrowLeft')) orbit.theta -= 1.6 * dt;
    if (keys.has('KeyD') || keys.has('ArrowRight')) orbit.theta += 1.6 * dt;
    if (keys.has('KeyW') || keys.has('ArrowUp')) orbit.phi = clamp(orbit.phi - 1.2 * dt, 0.32, 1.45);
    if (keys.has('KeyS') || keys.has('ArrowDown')) orbit.phi = clamp(orbit.phi + 1.2 * dt, 0.32, 1.45);

    // Position camera smoothly around restoration object
    camera.position.set(
      Math.sin(orbit.theta) * Math.sin(orbit.phi) * orbit.dist,
      orbit.targetY + Math.cos(orbit.phi) * orbit.dist,
      Math.cos(orbit.theta) * Math.sin(orbit.phi) * orbit.dist
    );
    camera.lookAt(0, orbit.targetY, 0);

    // Dirt highlight flash decay
    if (scanFlash > 0) {
      scanFlash = Math.max(0, scanFlash - dt);
      const glow = Math.sin(scanFlash * 10) * 0.5 + 0.5;
      for (const p of washableParts) {
        p.dirtMat.emissive.setHex(0xff8c00);
        p.dirtMat.emissiveIntensity = scanFlash > 0 ? glow * 1.4 : 0;
      }
    }

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add('hidden');
    }

    // Active Spraying & Raycast Washing
    let hitting = false;
    if (spraying && ui.jobsModal.classList.contains('hidden') && ui.upgradeModal.classList.contains('hidden') && ui.completeModal.classList.contains('hidden')) {
      raycaster.setFromCamera(mouseNDC, camera);
      const targets = washableParts.map((p) => p.mesh);
      const hits = raycaster.intersectObjects(targets, false);

      // Compute 3D nozzle start slightly below bottom-right of camera view
      const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
      const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const startPos = camera.position.clone().addScaledVector(camRight, 0.65).addScaledVector(camUp, -0.55).addScaledVector(camFwd, 0.8);

      let endPos;
      if (hits.length > 0) {
        hitting = true;
        const h = hits[0];
        endPos = h.point.clone();
        washAtHit(h);
        // Multi-sample slightly for wide fan nozzle
        if (nozzleIdx > 0) {
          const sp = NOZZLES[nozzleIdx].spread * 0.04;
          for (const ox of [-sp, sp]) {
            raycaster.setFromCamera(new THREE.Vector2(mouseNDC.x + ox, mouseNDC.y), camera);
            const h2 = raycaster.intersectObjects(targets, false);
            if (h2.length > 0) washAtHit(h2[0]);
          }
        }
        const nrm = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
        spawnSprayDrops(h.point, nrm, 3, false);
      } else {
        endPos = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 12);
      }

      const len = startPos.distanceTo(endPos);
      streamMesh.visible = true;
      streamMesh.position.copy(startPos).add(endPos).multiplyScalar(0.5);
      streamMesh.scale.set(1 + nozzleIdx * 0.5, len, 1 + nozzleIdx * 0.5);
      streamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endPos.clone().sub(startPos).normalize());
    } else {
      streamMesh.visible = false;
    }

    audio.setSpray(spraying, nozzleIdx, hitting);

    // Update water droplets & sparkles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        scene.remove(pt.m);
        particles.splice(i, 1);
        continue;
      }
      pt.v.y -= pt.grav * dt;
      pt.m.position.addScaledVector(pt.v, dt);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
