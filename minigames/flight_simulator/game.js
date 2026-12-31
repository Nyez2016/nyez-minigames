(() => {
  'use strict';

  const STORAGE_BEST = 'skyline_flight_best_v1';
  const STORAGE_MUTE = 'skyline_flight_mute_v1';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00.0';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec * 10) % 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
  }

  // =========================================================================
  // TIME-OF-DAY REALISTIC LIGHTING PRESETS
  // =========================================================================
  const TOD_PRESETS = {
    golden: {
      name: 'Golden Hour',
      skyTop: 0x1a4c8a,
      skyMid: 0x5c96c9,
      skyHorizon: 0xffb36b,
      sunColor: 0xffd296,
      sunIntensity: 2.35,
      sunPos: new THREE.Vector3(240, 72, -310),
      hemiSky: 0x9ecbff,
      hemiGround: 0x4b5c47,
      hemiInt: 0.85,
      fogColor: 0xdba988,
      fogDensity: 0.00085,
      oceanColor: 0x0b4c6f,
      oceanSpec: 0xffd8a8,
      exposure: 1.18,
      nightGlow: 0.25,
    },
    noon: {
      name: 'Clear Noon',
      skyTop: 0x0d5bb8,
      skyMid: 0x4da6f2,
      skyHorizon: 0xbde4ff,
      sunColor: 0xfff8e8,
      sunIntensity: 2.4,
      sunPos: new THREE.Vector3(160, 290, -180),
      hemiSky: 0xbfe2ff,
      hemiGround: 0x3b6355,
      hemiInt: 0.95,
      fogColor: 0xaedbff,
      fogDensity: 0.00072,
      oceanColor: 0x06648c,
      oceanSpec: 0xffffff,
      exposure: 1.12,
      nightGlow: 0.0,
    },
    sunset: {
      name: 'Crimson Sunset',
      skyTop: 0x14173c,
      skyMid: 0x7c3460,
      skyHorizon: 0xff6e52,
      sunColor: 0xff8a57,
      sunIntensity: 2.2,
      sunPos: new THREE.Vector3(-280, 38, -280),
      hemiSky: 0xff9b7d,
      hemiGround: 0x2f253c,
      hemiInt: 0.72,
      fogColor: 0xc2615c,
      fogDensity: 0.00095,
      oceanColor: 0x122645,
      oceanSpec: 0xff9966,
      exposure: 1.2,
      nightGlow: 0.7,
    },
    night: {
      name: 'Moonlit Night',
      skyTop: 0x040817,
      skyMid: 0x0d1b38,
      skyHorizon: 0x1b345c,
      sunColor: 0x9ecaff,
      sunIntensity: 1.25,
      sunPos: new THREE.Vector3(-180, 170, -240),
      hemiSky: 0x4a6fa5,
      hemiGround: 0x0b1322,
      hemiInt: 0.55,
      fogColor: 0x0d1a33,
      fogDensity: 0.00105,
      oceanColor: 0x061529,
      oceanSpec: 0x8cc2ff,
      exposure: 1.15,
      nightGlow: 1.85,
    },
  };

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  class FlightAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try { this.muted = localStorage.getItem(STORAGE_MUTE) === '1'; } catch {}
      this.engOsc = null;
      this.engOsc2 = null;
      this.engGain = null;
      this.windGain = null;
      this.windFilter = null;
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

        // Smooth dual-oscillator aircraft engine hum
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        this.engGain = this.ctx.createGain();
        this.engGain.gain.value = 0;

        this.engOsc = this.ctx.createOscillator();
        this.engOsc.type = 'sawtooth';
        this.engOsc.frequency.value = 72;

        this.engOsc2 = this.ctx.createOscillator();
        this.engOsc2.type = 'triangle';
        this.engOsc2.frequency.value = 144;

        this.engOsc.connect(filter);
        this.engOsc2.connect(filter);
        filter.connect(this.engGain);
        this.engGain.connect(this.master);
        this.engOsc.start();
        this.engOsc2.start();

        // Rushing air/wind noise
        const bufLen = Math.floor(this.ctx.sampleRate * 1.5);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        this.windFilter = this.ctx.createBiquadFilter();
        this.windFilter.type = 'bandpass';
        this.windFilter.frequency.value = 500;
        this.windFilter.Q.value = 0.7;

        this.windGain = this.ctx.createGain();
        this.windGain.gain.value = 0;
        src.connect(this.windFilter);
        this.windFilter.connect(this.windGain);
        this.windGain.connect(this.master);
        src.start();
      } catch {}
    }

    setMuted(m) {
      this.muted = !!m;
      try { localStorage.setItem(STORAGE_MUTE, this.muted ? '1' : '0'); } catch {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime, 0.04);
      }
    }

    updateContinuous(active, throttle, speedRatio, boosting) {
      if (!this.ctx || !this.engGain) return;
      const now = this.ctx.currentTime;
      if (!active) {
        this.engGain.gain.setTargetAtTime(0, now, 0.08);
        this.windGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const f = 58 + throttle * 65 + speedRatio * 34 + (boosting ? 30 : 0);
      this.engOsc.frequency.setTargetAtTime(f, now, 0.06);
      this.engOsc2.frequency.setTargetAtTime(f * 2.01, now, 0.06);
      this.engGain.gain.setTargetAtTime(0.08 + throttle * 0.1 + (boosting ? 0.07 : 0), now, 0.06);
      this.windFilter.frequency.setTargetAtTime(340 + speedRatio * 900, now, 0.08);
      this.windGain.gain.setTargetAtTime(speedRatio * 0.11 + (boosting ? 0.06 : 0), now, 0.08);
    }

    playRing(idx) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const base = 523.25 * Math.pow(1.05946, idx % 12);
      [base, base * 1.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(0.001, now + i * 0.055);
        g.gain.linearRampToValueAtTime(0.24, now + i * 0.055 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.42);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.45);
      });
    }

    playFanfare() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.22, now + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.55);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.6);
      });
    }
  }

  // =========================================================================
  // PROCEDURAL TEXTURES FOR SMOOTH PBR REALISM
  // =========================================================================
  function makeSkyTexture(topHex, midHex, botHex) {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 512;
    const g = c.getContext('2d');
    const top = '#' + new THREE.Color(topHex).getHexString();
    const mid = '#' + new THREE.Color(midHex).getHexString();
    const bot = '#' + new THREE.Color(botHex).getHexString();
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, top);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(0.56, bot);
    grad.addColorStop(1.0, bot);
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWaterBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const rx = 8 + Math.random() * 26;
      const ry = 2 + Math.random() * 5;
      const grad = g.createRadialGradient(x, y, 0.5, x, y, rx);
      const bright = i % 2 === 0 ? 'rgba(225,225,225,0.22)' : 'rgba(35,35,35,0.22)';
      grad.addColorStop(0, bright);
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = grad;
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(42, 42);
    return tex;
  }

  function makeRunwayTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 1024;
    const g = c.getContext('2d');
    g.fillStyle = '#242933';
    g.fillRect(0, 0, 256, 1024);
    // Subtle asphalt grain
    for (let i = 0; i < 1800; i++) {
      const v = 30 + Math.floor(Math.random() * 18);
      g.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      g.fillRect(Math.random() * 256, Math.random() * 1024, 3, 3);
    }
    // White edge lines
    g.fillStyle = '#eef4ff';
    g.fillRect(14, 0, 6, 1024);
    g.fillRect(236, 0, 6, 1024);
    // Center dashed stripe
    for (let y = 90; y < 940; y += 64) {
      g.fillRect(123, y, 10, 34);
    }
    // Piano keys thresholds
    for (let x = 28; x < 228; x += 22) {
      g.fillRect(x, 18, 12, 48);
      g.fillRect(x, 958, 12, 48);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeGlowSpriteTex(col1, col2) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    rg.addColorStop(0, col1);
    rg.addColorStop(0.4, col2);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // SMOOTH ARCHIPELAGO HEIGHT FUNCTION (CONTINUOUS C∞ SMOOTH HILLS)
  // =========================================================================
  const ISLANDS = [
    { x: 0, z: 0, r: 165, h: 10, flatTop: true },         // Main Airport Island
    { x: 260, z: -240, r: 155, h: 78, flatTop: false },   // Emerald Peak
    { x: -240, z: -280, r: 140, h: 52, flatTop: false },  // Lighthouse Isle
    { x: 310, z: 220, r: 160, h: 92, flatTop: false },    // Twin Ridge
    { x: -290, z: 190, r: 135, h: 48, flatTop: false },   // Sunset Cove
    { x: 40, z: -480, r: 175, h: 112, flatTop: false },   // Grand Summit
  ];

  function terrainHeight(x, z) {
    let h = -8;
    for (const isl of ISLANDS) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < isl.r) {
        const t = 1 - d / isl.r;
        const smooth = t * t * (3 - 2 * t);
        let ih = smooth * isl.h;
        if (isl.flatTop) {
          ih = Math.min(ih, 5.2);
        } else {
          const ridge = Math.sin(x * 0.025) * Math.cos(z * 0.025) * 9 * smooth;
          ih += ridge;
        }
        h = Math.max(h, ih);
      }
    }
    return h;
  }

  // =========================================================================
  // MAIN SIMULATOR
  // =========================================================================
  const canvas = document.getElementById('flightCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.25, 2200);
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const audio = new FlightAudio();

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0x9ecbff, 0x4b5c47, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffd296, 2.35);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 900;
  const sd = 240;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Sky Dome & Sun Orb
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(1450, 48, 32),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false })
  );
  scene.add(skyDome);

  const sunHaloTex = makeGlowSpriteTex('rgba(255,252,235,0.95)', 'rgba(255,195,120,0.36)');
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(22, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff8e6, fog: false })
  );
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: sunHaloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  sunHalo.scale.set(165, 165, 1);
  sunOrb.add(sunHalo);
  scene.add(sunOrb);

  // Realistic PBR Ocean with animated specular wave bump
  const waterBump = makeWaterBumpTexture();
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b4c6f,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    bumpMap: waterBump,
    bumpScale: 0.55,
    reflectivity: 0.95,
  });
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600, 1, 1), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = 0;
  ocean.receiveShadow = true;
  scene.add(ocean);

  // Smooth High-Resolution Islands Mesh (smooth normals & vertex-shaded biome gradient)
  function buildArchipelago() {
    const size = 1280;
    const segs = 140;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cSand = new THREE.Color(0xe6d2a4);
    const cGrass = new THREE.Color(0x3f8448);
    const cForest = new THREE.Color(0x285c38);
    const cRock = new THREE.Color(0x6d757f);
    const cSnow = new THREE.Color(0xeff5ff);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);

      if (h < 3.2) tmp.copy(cSand);
      else if (h < 22) tmp.copy(cSand).lerp(cGrass, clamp((h - 3.2) / 10, 0, 1));
      else if (h < 58) tmp.copy(cGrass).lerp(cForest, clamp((h - 22) / 28, 0, 1));
      else if (h < 92) tmp.copy(cForest).lerp(cRock, clamp((h - 58) / 26, 0, 1));
      else tmp.copy(cRock).lerp(cSnow, clamp((h - 92) / 16, 0, 1));

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrain = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.84,
        metalness: 0.04,
      })
    );
    terrain.receiveShadow = true;
    terrain.castShadow = true;
    scene.add(terrain);

    // Smooth Airport Runway on Main Island
    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.35, 195),
      new THREE.MeshStandardMaterial({ map: makeRunwayTexture(), roughness: 0.68, metalness: 0.08 })
    );
    runway.position.set(0, 5.25, 0);
    runway.receiveShadow = true;
    scene.add(runway);

    // Glowing Runway Edge Beacons
    const beaconMats = [];
    const bGeo = new THREE.SphereGeometry(0.45, 14, 12);
    for (let z = -90; z <= 90; z += 18) {
      for (const side of [-12.2, 12.2]) {
        const isEnd = Math.abs(z) === 90;
        const bMat = new THREE.MeshStandardMaterial({
          color: isEnd ? 0x22e58b : 0xffd166,
          emissive: isEnd ? 0x22e58b : 0xffb703,
          emissiveIntensity: 1.0,
        });
        beaconMats.push(bMat);
        const m = new THREE.Mesh(bGeo, bMat);
        m.position.set(side, 5.7, z);
        scene.add(m);
      }
    }

    // Smooth Modern Control Tower + Curved Hangar
    const towerMat = new THREE.MeshPhysicalMaterial({ color: 0xeef3fa, roughness: 0.28, metalness: 0.12, clearcoat: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x2a6f97, roughness: 0.06, metalness: 0.35, clearcoat: 1.0, transparent: true, opacity: 0.82 });
    const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.3, 18, 36), towerMat);
    towerShaft.position.set(28, 14, -22);
    towerShaft.castShadow = true;
    const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.4, 4.2, 36), glassMat);
    towerCab.position.set(28, 24.5, -22);
    const towerRoof = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.7, 36), towerMat);
    towerRoof.position.set(28, 26.8, -22);
    scene.add(towerShaft, towerCab, towerRoof);

    // Smooth Curved Barrel-Vault Hangar
    const hangar = new THREE.Mesh(
      new THREE.CylinderGeometry(9.5, 9.5, 24, 36, 1, false, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: 0xd7e2ef, roughness: 0.35, metalness: 0.35, clearcoat: 0.4 })
    );
    hangar.rotation.z = Math.PI / 2;
    hangar.rotation.y = Math.PI / 2;
    hangar.position.set(34, 5.2, 22);
    hangar.castShadow = true;
    hangar.receiveShadow = true;
    scene.add(hangar);

    // Smooth Lathe Lighthouse on Western Isle (-240, -280)
    const lhPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(5.2, 0),
      new THREE.Vector2(4.4, 6),
      new THREE.Vector2(3.5, 18),
      new THREE.Vector2(3.0, 26),
      new THREE.Vector2(4.2, 26.8),
      new THREE.Vector2(3.1, 30.5),
      new THREE.Vector2(0, 33.5),
    ];
    const lhY = terrainHeight(-240, -280);
    const lhMesh = new THREE.Mesh(
      new THREE.LatheGeometry(lhPts, 42),
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.35, clearcoat: 0.5 })
    );
    lhMesh.position.set(-240, lhY - 1, -280);
    lhMesh.castShadow = true;
    scene.add(lhMesh);

    const lhBand = new THREE.Mesh(
      new THREE.CylinderGeometry(3.45, 3.85, 6.2, 36),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    lhBand.position.set(-240, lhY + 13, -280);
    scene.add(lhBand);

    const lhBeamGroup = new THREE.Group();
    lhBeamGroup.position.set(-240, lhY + 28.5, -280);
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(16, 130, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe8a3,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 65;
    lhBeamGroup.add(beamCone);
    scene.add(lhBeamGroup);

    // Smooth Soft Puffy Clouds
    const clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0, transparent: true, opacity: 0.9 });
    const puffGeo = new THREE.SphereGeometry(1, 20, 16);
    for (let i = 0; i < 28; i++) {
      const grp = new THREE.Group();
      const ang = (i / 28) * Math.PI * 2 + (i % 3) * 0.25;
      const dist = 160 + (i % 5) * 145;
      const puffs = 4 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(puffGeo, cloudMat);
        m.scale.set(16 + (p % 3) * 8, 8 + (p % 2) * 5, 13 + (p % 3) * 6);
        m.position.set((p - puffs * 0.5) * 14, (p % 2) * 4, ((p * 7) % 3 - 1) * 8);
        grp.add(m);
      }
      grp.position.set(Math.cos(ang) * dist, 125 + (i % 4) * 32, Math.sin(ang) * dist);
      scene.add(grp);
      clouds.push({ grp, speed: 1.5 + (i % 4) * 0.7 });
    }

    return { beaconMats, lhBeamGroup, clouds, cloudMat };
  }

  const world = buildArchipelago();

  // =========================================================================
  // ULTRA-SMOOTH SCULPTED 3D SPORT AIRCRAFT (LATHE + CLEARCOAT PBR)
  // =========================================================================
  function buildAircraft() {
    const plane = new THREE.Group();

    const bodyPaint = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const redAccent = new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      roughness: 0.18,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.08,
      metalness: 0.96,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x164e63,
      roughness: 0.04,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.86,
    });

    // Smooth Lathe Fuselage (nose at -Z, tail at +Z)
    const fusePts = [
      new THREE.Vector2(0.01, -4.6),
      new THREE.Vector2(0.42, -4.3),
      new THREE.Vector2(0.76, -3.2),
      new THREE.Vector2(0.92, -1.4),
      new THREE.Vector2(0.90, 0.6),
      new THREE.Vector2(0.66, 2.5),
      new THREE.Vector2(0.36, 4.4),
      new THREE.Vector2(0.14, 5.2),
      new THREE.Vector2(0.01, 5.35),
    ];
    const fuseGeo = new THREE.LatheGeometry(fusePts, 48);
    fuseGeo.rotateX(Math.PI / 2);
    const fuselage = new THREE.Mesh(fuseGeo, bodyPaint);
    fuselage.castShadow = true;
    plane.add(fuselage);

    // Smooth Racing Stripe Ring around nose cowling
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.84, 1.25, 48), redAccent);
    cowl.rotation.x = Math.PI / 2;
    cowl.position.z = -3.45;
    cowl.castShadow = true;
    plane.add(cowl);

    // Smooth Chrome Propeller Spinner & Spinning Disc
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 36), chromeMat);
    spinner.rotation.x = -Math.PI / 2;
    spinner.position.z = -4.95;
    plane.add(spinner);

    const propGroup = new THREE.Group();
    propGroup.position.z = -4.68;
    const bladeGeo = new THREE.BoxGeometry(2.55, 0.16, 0.04);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.7 });
    const b1 = new THREE.Mesh(bladeGeo, bladeMat);
    const b2 = new THREE.Mesh(bladeGeo, bladeMat);
    b2.rotation.z = Math.PI / 2;
    const blurDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1.3, 36),
      new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
    );
    propGroup.add(b1, b2, blurDisc);
    plane.add(propGroup);

    // Smooth Bubble Glass Canopy
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.76, 36, 24), canopyMat);
    canopy.scale.set(0.88, 0.78, 2.35);
    canopy.position.set(0, 0.54, -0.35);
    plane.add(canopy);

    // Smooth Swept Main Wings (extruded rounded airfoil shape)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(-6.4, 0.35);
    wingShape.quadraticCurveTo(-6.6, 0.0, -6.2, -0.45);
    wingShape.lineTo(-0.7, -1.25);
    wingShape.lineTo(0.7, -1.25);
    wingShape.lineTo(6.2, -0.45);
    wingShape.quadraticCurveTo(6.6, 0.0, 6.4, 0.35);
    wingShape.lineTo(0.7, 0.95);
    wingShape.lineTo(-0.7, 0.95);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 5,
    });
    wingGeo.rotateX(Math.PI / 2);
    const wings = new THREE.Mesh(wingGeo, bodyPaint);
    wings.position.set(0, -0.05, -0.5);
    wings.castShadow = true;
    plane.add(wings);

    // Red Wingtip Caps & Glowing Navigation Strobe Lights
    const tipGeo = new THREE.SphereGeometry(0.24, 20, 16);
    const tipL = new THREE.Mesh(tipGeo, redAccent);
    tipL.scale.set(1.6, 0.6, 2.4);
    tipL.position.set(-6.35, -0.08, -0.45);
    const tipR = tipL.clone();
    tipR.position.x = 6.35;
    plane.add(tipL, tipR);

    const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff3b5c }));
    navRed.position.set(-6.55, -0.05, -0.55);
    const navGreen = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: 0x22ff88 }));
    navGreen.position.set(6.55, -0.05, -0.55);
    plane.add(navRed, navGreen);

    // Smooth Horizontal Stabilizer & Vertical Tail Fin
    const hTailShape = new THREE.Shape();
    hTailShape.moveTo(-2.3, 0.25);
    hTailShape.lineTo(-0.35, -0.5);
    hTailShape.lineTo(0.35, -0.5);
    hTailShape.lineTo(2.3, 0.25);
    hTailShape.lineTo(0.35, 0.62);
    hTailShape.lineTo(-0.35, 0.62);
    hTailShape.closePath();
    const hTailGeo = new THREE.ExtrudeGeometry(hTailShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4 });
    hTailGeo.rotateX(Math.PI / 2);
    const hTail = new THREE.Mesh(hTailGeo, bodyPaint);
    hTail.position.set(0, 0.14, 4.35);
    hTail.castShadow = true;
    plane.add(hTail);

    const vTailShape = new THREE.Shape();
    vTailShape.moveTo(0, 0);
    vTailShape.lineTo(1.75, 0);
    vTailShape.lineTo(2.05, 1.85);
    vTailShape.quadraticCurveTo(1.7, 2.05, 1.25, 1.85);
    vTailShape.closePath();
    const vTailGeo = new THREE.ExtrudeGeometry(vTailShape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4 });
    vTailGeo.rotateY(-Math.PI / 2);
    const vTail = new THREE.Mesh(vTailGeo, redAccent);
    vTail.position.set(0.045, 0.18, 3.35);
    vTail.castShadow = true;
    plane.add(vTail);

    // Glowing Afterburner Boost Halo
    const boostGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowSpriteTex('rgba(255,255,255,0.95)', 'rgba(56,232,255,0.6)'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    boostGlow.position.set(0, 0, 5.6);
    boostGlow.scale.set(2.4, 2.4, 1);
    plane.add(boostGlow);

    scene.add(plane);
    return { plane, propGroup, boostGlow };
  }

  const aircraft = buildAircraft();

  // =========================================================================
  // 12 SMOOTH GLOWING AERIAL RINGS
  // =========================================================================
  const RING_WAYPOINTS = [
    { x: 0, y: 26, z: -130 },
    { x: -95, y: 42, z: -210 },
    { x: -215, y: 58, z: -255 },
    { x: -160, y: 74, z: -380 },
    { x: 10, y: 98, z: -435 },
    { x: 175, y: 88, z: -355 },
    { x: 265, y: 72, z: -185 },
    { x: 295, y: 66, z: 30 },
    { x: 260, y: 84, z: 205 },
    { x: 80, y: 56, z: 255 },
    { x: -155, y: 46, z: 185 },
    { x: 0, y: 24, z: 105 },
  ];

  const ringsGroup = new THREE.Group();
  scene.add(ringsGroup);
  const ringObjs = [];

  function buildRings() {
    while (ringsGroup.children.length) ringsGroup.remove(ringsGroup.children[0]);
    ringObjs.length = 0;
    const torusGeo = new THREE.TorusGeometry(13.5, 0.82, 24, 64);
    const innerGeo = new THREE.TorusGeometry(12.2, 0.25, 16, 48);

    RING_WAYPOINTS.forEach((wp, i) => {
      const next = RING_WAYPOINTS[(i + 1) % RING_WAYPOINTS.length];
      const grp = new THREE.Group();
      grp.position.set(wp.x, wp.y, wp.z);
      grp.lookAt(next.x, next.y, next.z);

      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffd166,
        emissive: 0xffa600,
        emissiveIntensity: 0.65,
        roughness: 0.15,
        metalness: 0.65,
        clearcoat: 1.0,
      });
      const innerMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.7 });
      const outer = new THREE.Mesh(torusGeo, mat);
      const inner = new THREE.Mesh(innerGeo, innerMat);
      grp.add(outer, inner);
      ringsGroup.add(grp);
      ringObjs.push({ grp, mat, innerMat, cleared: false, pos: new THREE.Vector3(wp.x, wp.y, wp.z) });
    });
  }

  // =========================================================================
  // ENVIRONMENT CUBEMAP & TIME-OF-DAY SWITCHER (TRUE PBR REFLECTIONS!)
  // =========================================================================
  let envRT = null;
  let activeTod = 'golden';

  function applyTimeOfDay(key) {
    const p = TOD_PRESETS[key] || TOD_PRESETS.golden;
    activeTod = key;

    const skyTex = makeSkyTexture(p.skyTop, p.skyMid, p.skyHorizon);
    if (skyDome.material.map) skyDome.material.map.dispose();
    skyDome.material.map = skyTex;
    skyDome.material.needsUpdate = true;

    scene.fog = new THREE.FogExp2(p.fogColor, p.fogDensity);
    renderer.toneMappingExposure = p.exposure;

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    sunOrb.position.copy(p.sunPos).normalize().multiplyScalar(1180);
    sunOrb.material.color.setHex(p.sunColor);

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiInt;

    oceanMat.color.setHex(p.oceanColor);
    world.cloudMat.color.setHex(key === 'night' ? 0x334766 : key === 'sunset' ? 0xffc8b0 : 0xffffff);
    world.beaconMats.forEach((m) => { m.emissiveIntensity = 0.65 + p.nightGlow; });

    // Bake realistic PBR reflection cubemap from miniature sky+sun env scene
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(
      new THREE.SphereGeometry(50, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    envScene.add(envSky);
    const envSun = new THREE.Mesh(
      new THREE.SphereGeometry(4.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: p.sunColor })
    );
    envSun.position.copy(p.sunPos).normalize().multiplyScalar(38);
    envScene.add(envSun);

    const newRT = pmrem.fromScene(envScene, 0.04);
    if (envRT) envRT.dispose();
    envRT = newRT;
    scene.environment = envRT.texture;

    document.querySelectorAll('.tod-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tod === key);
    });
  }

  // =========================================================================
  // FLIGHT STATE & SMOOTH AERODYNAMICS
  // =========================================================================
  const flight = {
    mode: 'title', // title | rings | free | complete
    pos: new THREE.Vector3(0, 28, 70),
    yaw: 0,
    pitch: 0.04,
    roll: 0,
    speed: 62,
    throttle: 0.72,
    boost: 0,
    camMode: 0, // 0 Chase | 1 Hood | 2 Orbit
    ringIdx: 0,
    elapsed: 0,
    bestTime: null,
  };
  try {
    const saved = parseFloat(localStorage.getItem(STORAGE_BEST));
    if (Number.isFinite(saved) && saved > 0) flight.bestTime = saved;
  } catch {}

  const keys = new Set();
  const camPos = new THREE.Vector3(0, 35, 95);
  const camTarget = new THREE.Vector3(0, 28, 50);
  let toastTimer = 0;

  // UI Refs
  const ui = {
    hudTop: document.getElementById('hudTop'),
    hudBottom: document.getElementById('hudBottom'),
    avionics: document.getElementById('avionicsCenter'),
    titleOverlay: document.getElementById('titleOverlay'),
    completeOverlay: document.getElementById('completeOverlay'),
    modeLabel: document.getElementById('hudModeLabel'),
    heading: document.getElementById('hudHeading'),
    rings: document.getElementById('hudRings'),
    timer: document.getElementById('hudTimer'),
    speed: document.getElementById('hudSpeed'),
    throttle: document.getElementById('hudThrottle'),
    alt: document.getElementById('hudAlt'),
    barSpeed: document.getElementById('barSpeed'),
    barThrottle: document.getElementById('barThrottle'),
    barAlt: document.getElementById('barAlt'),
    horizonLine: document.getElementById('horizonLine'),
    ringPointer: document.getElementById('ringPointer'),
    ringArrow: document.getElementById('ringArrow'),
    ringDist: document.getElementById('ringDist'),
    toast: document.getElementById('toast'),
    bestTimeText: document.getElementById('bestTimeText'),
    finalTime: document.getElementById('finalTime'),
    finalBest: document.getElementById('finalBest'),
    btnCam: document.getElementById('btnCam'),
    btnMute: document.getElementById('btnMute'),
  };

  function showToast(msg, dur = 1.8) {
    ui.toast.textContent = msg;
    ui.toast.classList.remove('hidden');
    toastTimer = dur;
  }

  function syncBestUI() {
    ui.bestTimeText.textContent = flight.bestTime ? formatTime(flight.bestTime) : '--:--.-';
  }

  function resetAircraft() {
    flight.pos.set(0, 28, 70);
    flight.yaw = 0;
    flight.pitch = 0.03;
    flight.roll = 0;
    flight.speed = 64;
    flight.throttle = 0.72;
    flight.ringIdx = 0;
    flight.elapsed = 0;
    buildRings();
    ringObjs.forEach((r, idx) => {
      r.cleared = false;
      r.grp.visible = flight.mode === 'rings';
      r.mat.emissiveIntensity = idx === 0 ? 1.45 : 0.35;
      r.mat.color.setHex(idx === 0 ? 0x38e8ff : 0xffd166);
    });
  }

  function startMode(mode) {
    audio.init();
    flight.mode = mode;
    resetAircraft();
    ui.modeLabel.textContent = mode === 'rings' ? 'SKY RINGS' : 'FREE FLIGHT';
    ui.titleOverlay.classList.add('hidden');
    ui.completeOverlay.classList.add('hidden');
    ui.hudTop.classList.remove('hidden');
    ui.hudBottom.classList.remove('hidden');
    ui.avionics.classList.remove('hidden');
    ui.ringPointer.classList.toggle('hidden', mode !== 'rings');
    showToast(mode === 'rings' ? 'FLY THROUGH ALL 12 GLOWING RINGS!' : 'FREE COASTAL FLIGHT — ENJOY THE SKY!');
  }

  // Events
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    const fresh = !keys.has(e.code);
    keys.add(e.code);
    if (!fresh) return;
    if (e.code === 'KeyC' && flight.mode !== 'title') {
      flight.camMode = (flight.camMode + 1) % 3;
      ui.btnCam.textContent = ['🎥 Chase', '🎥 Hood', '🎥 Orbit'][flight.camMode];
    } else if (e.code === 'KeyT') {
      const order = ['golden', 'noon', 'sunset', 'night'];
      applyTimeOfDay(order[(order.indexOf(activeTod) + 1) % order.length]);
      showToast(`SKY: ${TOD_PRESETS[activeTod].name.toUpperCase()}`, 1.3);
    } else if (e.code === 'KeyR' && flight.mode !== 'title') {
      resetAircraft();
      showToast('FLIGHT RESET');
    } else if (e.code === 'KeyM') {
      audio.init();
      audio.setMuted(!audio.muted);
      ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
    }
  });

  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  document.getElementById('btnStartRings').addEventListener('click', () => startMode('rings'));
  document.getElementById('btnStartFree').addEventListener('click', () => startMode('free'));
  document.getElementById('btnReplayRings').addEventListener('click', () => startMode('rings'));
  document.getElementById('btnSwitchFree').addEventListener('click', () => startMode('free'));
  document.getElementById('btnReset').addEventListener('click', () => { resetAircraft(); showToast('FLIGHT RESET'); });
  ui.btnCam.addEventListener('click', () => {
    flight.camMode = (flight.camMode + 1) % 3;
    ui.btnCam.textContent = ['🎥 Chase', '🎥 Hood', '🎥 Orbit'][flight.camMode];
  });
  ui.btnMute.addEventListener('click', () => {
    audio.init();
    audio.setMuted(!audio.muted);
    ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';
  });
  document.querySelectorAll('.tod-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyTimeOfDay(btn.dataset.tod));
  });

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  let lastT = performance.now();
  let totalT = 0;

  applyTimeOfDay('golden');
  buildRings();
  syncBestUI();
  ui.btnMute.textContent = audio.muted ? '🔇' : '🔊';

  function loop(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    totalT += dt;

    // Animate ocean wave shimmer, lighthouse beam & clouds
    waterBump.offset.x = (totalT * 0.032) % 1;
    waterBump.offset.y = (totalT * 0.022) % 1;
    world.lhBeamGroup.rotation.y = totalT * 0.75;
    world.clouds.forEach((c) => {
      c.grp.position.x += c.speed * dt;
      if (c.grp.position.x > 650) c.grp.position.x = -650;
    });

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add('hidden');
    }

    if (flight.mode === 'title' || flight.mode === 'complete') {
      // Smooth scenic demo orbit flight behind title screen
      const a = totalT * 0.22;
      flight.pos.set(Math.cos(a) * 145, 58 + Math.sin(totalT * 0.6) * 8, Math.sin(a) * 145);
      flight.yaw = -a;
      flight.pitch = Math.cos(totalT * 0.6) * 0.08;
      flight.roll = 0.28;
      aircraft.plane.position.copy(flight.pos);
      aircraft.plane.rotation.set(flight.pitch, flight.yaw, flight.roll, 'YXZ');
      aircraft.propGroup.rotation.z += dt * 42;

      // Snap camera smoothly to scenic golden-hour orbit (no startup delay from origin)
      const desiredCam = new THREE.Vector3(
        flight.pos.x + Math.sin(flight.yaw) * 16 + Math.cos(flight.yaw) * 9,
        flight.pos.y + 4.8,
        flight.pos.z + Math.cos(flight.yaw) * 16 - Math.sin(flight.yaw) * 9
      );
      camera.position.copy(desiredCam);
      camera.lookAt(flight.pos);
      const sunDir = TOD_PRESETS[activeTod].sunPos.clone().normalize();
      sunLight.position.copy(flight.pos).addScaledVector(sunDir, 280);
      sunLight.target.position.copy(flight.pos);
      audio.updateContinuous(false, 0, 0, false);
    } else {
      // Active Flight Controls
      const pitchIn = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      const rollIn = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      const thrUp = keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyE');
      const thrDn = keys.has('ControlLeft') || keys.has('ControlRight') || keys.has('KeyQ');
      const boosting = keys.has('Space');

      if (thrUp) flight.throttle = clamp(flight.throttle + 0.55 * dt, 0.15, 1.0);
      if (thrDn) flight.throttle = clamp(flight.throttle - 0.55 * dt, 0.15, 1.0);

      // Smooth damped pitch & roll aerodynamics
      const targetPitch = clamp(flight.pitch + pitchIn * 1.15 * dt, -0.78, 0.78);
      flight.pitch = pitchIn !== 0 ? targetPitch : lerp(flight.pitch, 0, 1 - Math.exp(-0.45 * dt));

      const targetRoll = rollIn !== 0 ? clamp(flight.roll + rollIn * 2.1 * dt, -1.05, 1.05) : lerp(flight.roll, 0, 1 - Math.exp(-2.6 * dt));
      flight.roll = targetRoll;

      // Coordinated banking smoothly turns yaw
      flight.yaw += Math.sin(flight.roll) * 1.18 * dt;

      // Smooth airspeed response (climbing slows slightly, diving accelerates)
      const targetSpd = 32 + flight.throttle * 74 + (boosting ? 36 : 0) - Math.sin(flight.pitch) * 24;
      flight.speed = lerp(flight.speed, clamp(targetSpd, 26, 155), 1 - Math.exp(-1.9 * dt));

      // Forward vector from YXZ Euler
      const euler = new THREE.Euler(flight.pitch, flight.yaw, flight.roll, 'YXZ');
      const fwd = new THREE.Vector3(0, 0, -1).applyEuler(euler);
      flight.pos.addScaledVector(fwd, flight.speed * dt);

      // Soft world boundary gentle turnback & terrain/water safety cushion
      const distFromOrigin = Math.hypot(flight.pos.x, flight.pos.z);
      if (distFromOrigin > 640) {
        const backYaw = Math.atan2(-flight.pos.x, -flight.pos.z);
        flight.yaw = lerp(flight.yaw, backYaw, dt * 1.5);
      }
      flight.pos.y = clamp(flight.pos.y, 4.5, 340);

      const groundY = Math.max(0, terrainHeight(flight.pos.x, flight.pos.z));
      if (flight.pos.y < groundY + 2.2) {
        flight.pos.y = groundY + 2.2;
        if (flight.pitch < 0.05) flight.pitch = 0.08;
        if (groundY > 4.5 && Math.abs(flight.pos.x) < 14 && Math.abs(flight.pos.z) < 96) {
          showToast('SMOOTH RUNWAY TOUCH & GO!', 1.2);
        }
      }

      aircraft.plane.position.copy(flight.pos);
      aircraft.plane.rotation.copy(euler);
      aircraft.propGroup.rotation.z += dt * (28 + flight.throttle * 48 + (boosting ? 30 : 0));
      aircraft.boostGlow.material.opacity = lerp(aircraft.boostGlow.material.opacity, boosting ? 0.92 : 0, 1 - Math.exp(-10 * dt));

      // Keep shadow frustum centered near aircraft for crisp shadows everywhere
      const sunDir = TOD_PRESETS[activeTod].sunPos.clone().normalize();
      sunLight.position.copy(flight.pos).addScaledVector(sunDir, 280);
      sunLight.target.position.copy(flight.pos);

      // Sky Rings progression
      if (flight.mode === 'rings') {
        flight.elapsed += dt;
        const activeRing = ringObjs[flight.ringIdx];
        if (activeRing) {
          activeRing.grp.rotation.z += dt * 1.4;
          const dist = flight.pos.distanceTo(activeRing.pos);
          if (dist < 16.5) {
            activeRing.cleared = true;
            activeRing.grp.visible = false;
            audio.playRing(flight.ringIdx);
            flight.ringIdx++;
            if (flight.ringIdx >= ringObjs.length) {
              flight.mode = 'complete';
              audio.playFanfare();
              if (!flight.bestTime || flight.elapsed < flight.bestTime) {
                flight.bestTime = flight.elapsed;
                try { localStorage.setItem(STORAGE_BEST, String(flight.bestTime)); } catch {}
              }
              syncBestUI();
              ui.finalTime.textContent = formatTime(flight.elapsed);
              ui.finalBest.textContent = formatTime(flight.bestTime);
              ui.completeOverlay.classList.remove('hidden');
            } else {
              ringObjs[flight.ringIdx].mat.color.setHex(0x38e8ff);
              ringObjs[flight.ringIdx].mat.emissiveIntensity = 1.45;
              showToast(`RING ${flight.ringIdx} / ${ringObjs.length}`, 1.0);
            }
          }

          // Update ring pointer HUD
          if (flight.mode === 'rings' && ringObjs[flight.ringIdx]) {
            const nextPos = ringObjs[flight.ringIdx].pos;
            const d = Math.round(flight.pos.distanceTo(nextPos));
            ui.ringDist.textContent = `${d}m`;
            const toRing = new THREE.Vector3().subVectors(nextPos, flight.pos).normalize();
            const right = new THREE.Vector3(1, 0, 0).applyEuler(euler);
            const up = new THREE.Vector3(0, 1, 0).applyEuler(euler);
            const ang = Math.atan2(toRing.dot(right), toRing.dot(up));
            ui.ringArrow.style.transform = `rotate(${(ang * 180) / Math.PI}deg)`;
          }
        }
      }

      // Smooth Camera Modes
      const upVec = new THREE.Vector3(0, 1, 0).applyEuler(euler);
      if (flight.camMode === 0) {
        const desiredPos = flight.pos.clone().addScaledVector(fwd, -17.5).add(new THREE.Vector3(0, 5.2, 0));
        camPos.lerp(desiredPos, 1 - Math.exp(-6.5 * dt));
        const desiredLook = flight.pos.clone().addScaledVector(fwd, 28);
        camTarget.lerp(desiredLook, 1 - Math.exp(-9 * dt));
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
      } else if (flight.camMode === 1) {
        const hoodPos = flight.pos.clone().addScaledVector(upVec, 1.35).addScaledVector(fwd, 0.2);
        camera.position.copy(hoodPos);
        camera.lookAt(flight.pos.clone().addScaledVector(fwd, 60));
      } else {
        const oa = totalT * 0.5;
        camera.position.set(flight.pos.x + Math.cos(oa) * 20, flight.pos.y + 6, flight.pos.z + Math.sin(oa) * 20);
        camera.lookAt(flight.pos);
      }

      // Update Avionics HUD
      const kts = Math.round(flight.speed * 1.9);
      const altFt = Math.round(flight.pos.y * 10);
      const hdg = (Math.round(((-flight.yaw * 180) / Math.PI) % 360) + 360) % 360;
      ui.speed.textContent = String(kts);
      ui.throttle.textContent = String(Math.round(flight.throttle * 100));
      ui.alt.textContent = String(altFt);
      ui.heading.textContent = `${String(hdg).padStart(3, '0')}°`;
      ui.rings.textContent = `${flight.ringIdx} / ${ringObjs.length}`;
      ui.timer.textContent = formatTime(flight.elapsed);
      ui.barSpeed.style.width = `${clamp((kts / 280) * 100, 5, 100)}%`;
      ui.barThrottle.style.width = `${flight.throttle * 100}%`;
      ui.barAlt.style.width = `${clamp((altFt / 2600) * 100, 3, 100)}%`;
      ui.horizonLine.style.transform = `translateY(${flight.pitch * 68}px) rotate(${flight.roll}rad)`;

      audio.updateContinuous(true, flight.throttle, clamp((flight.speed - 26) / 120, 0, 1), boosting);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
