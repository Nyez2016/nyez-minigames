(() => {
  'use strict';

  const SCALE = 0.05; // 20px = 1 meter in 3D
  const WORLD_W = 1640;
  const WORLD_H = 1080;

  // ============================================================================
  // SHARED REALISTIC 3D TERRAIN HEIGHTFIELD (meters)
  // ============================================================================
  function getTerrainHeight(wx, wy) {
    const x = (wx - WORLD_W / 2) * SCALE; // ~[-41, +41]
    const z = (wy - WORLD_H / 2) * SCALE; // ~[-27, +27]
    const r = Math.hypot(x * 0.85, z * 1.12);

    // Smooth flat ancient altar sanctuary right in the center (r < 9.5m)
    const centerFlatten = Math.min(1, Math.max(0, (r - 8.5) / 10.5));
    const smoothFlat = centerFlatten * centerFlatten * (3 - 2 * centerFlatten);

    // Natural multi-octave rolling hills & terraced coastal ridges
    const hills =
      Math.sin(x * 0.11 + 0.4) * Math.cos(z * 0.13 - 0.3) * 2.3 +
      Math.sin(x * 0.24 - z * 0.19) * 0.95 +
      Math.cos(x * 0.07 + z * 0.09) * 1.35 +
      1.35;

    // Gentle elevated rim terrace near the outer perimeter
    const rimBoost = Math.max(0, (r - 20) * 0.16);
    // Slight drop-off outside playable cliffs into the sea
    const cliffDrop = r > 33 ? -Math.pow(r - 33, 1.55) * 0.55 : 0;

    return Math.max(-5.5, (hills + rimBoost) * smoothFlat + cliffDrop);
  }

  window.getTerrainHeight = getTerrainHeight;

  // ============================================================================
  // PROCEDURAL HIGH-RES PBR TEXTURES (ALBEDO + NORMAL + ROUGHNESS + HDR SKY!)
  // ============================================================================
  function heightCanvasToNormalTexture(srcCanvas, strength = 2.4, repX = 1, repY = 1) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const src = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const outCv = document.createElement('canvas');
    outCv.width = w; outCv.height = h;
    const outCtx = outCv.getContext('2d');
    const outImg = outCtx.createImageData(w, h);
    const dst = outImg.data;

    const sample = (x, y) => {
      const wx = ((x % w) + w) % w;
      const wy = ((y % h) + h) % h;
      return src[(wy * w + wx) * 4] / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sample(x - 1, y - 1), t = sample(x, y - 1), tr = sample(x + 1, y - 1);
        const l = sample(x - 1, y), r = sample(x + 1, y);
        const bl = sample(x - 1, y + 1), b = sample(x, y + 1), br = sample(x + 1, y + 1);
        const dx = ((tr + 2 * r + br) - (tl + 2 * l + bl)) * strength;
        const dy = ((bl + 2 * b + br) - (tl + 2 * t + tr)) * strength;
        const dz = 1.0;
        const inv = 1 / Math.hypot(dx, dy, dz);
        const idx = (y * w + x) * 4;
        dst[idx]     = Math.round((-dx * inv * 0.5 + 0.5) * 255);
        dst[idx + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
        dst[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
        dst[idx + 3] = 255;
      }
    }
    outCtx.putImageData(outImg, 0, 0);
    const tex = new THREE.CanvasTexture(outCv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    return tex;
  }

  function createTerrainPBRMaps() {
    const size = 512;
    const hCv = document.createElement('canvas');
    hCv.width = size; hCv.height = size;
    const hg = hCv.getContext('2d');
    hg.fillStyle = '#808080';
    hg.fillRect(0, 0, size, size);

    // Multi-scale soil, pebble, moss tuft & rock fissure heightfield
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 14 + Math.random() * 44;
      const v = 90 + Math.floor(Math.random() * 90);
      const gr = hg.createRadialGradient(x, y, 2, x, y, rad);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.28)`);
      gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      hg.fillStyle = gr;
      hg.beginPath(); hg.arc(x, y, rad, 0, Math.PI * 2); hg.fill();
    }
    for (let i = 0; i < 9500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const s = 1 + Math.random() * 3.5;
      const v = 45 + Math.floor(Math.random() * 175);
      hg.fillStyle = `rgba(${v},${v},${v},0.34)`;
      hg.fillRect(x, y, s, s);
    }

    // Roughness variation map (damp moss/rock vs dry stone)
    const rCv = document.createElement('canvas');
    rCv.width = size; rCv.height = size;
    const rg = rCv.getContext('2d');
    rg.fillStyle = '#c8c8c8';
    rg.fillRect(0, 0, size, size);
    for (let i = 0; i < 600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 10 + Math.random() * 34;
      const v = 135 + Math.floor(Math.random() * 105);
      rg.fillStyle = `rgba(${v},${v},${v},0.22)`;
      rg.beginPath(); rg.arc(x, y, rad, 0, Math.PI * 2); rg.fill();
    }
    const roughnessMap = new THREE.CanvasTexture(rCv);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(14, 11);

    const normalMap = heightCanvasToNormalTexture(hCv, 2.6, 16, 12);
    return { normalMap, roughnessMap };
  }

  function createStoneBrickMaps() {
    const size = 256;
    const cCv = document.createElement('canvas');
    cCv.width = size; cCv.height = size;
    const c = cCv.getContext('2d');
    const hCv = document.createElement('canvas');
    hCv.width = size; hCv.height = size;
    const h = hCv.getContext('2d');

    c.fillStyle = '#4e5563'; c.fillRect(0, 0, size, size);
    h.fillStyle = '#b0b0b0'; h.fillRect(0, 0, size, size);

    const rows = 8;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const colW = size / cols;
      const off = (r % 2) * (colW * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * colW + off;
        const by = r * rowH;
        const tone = 68 + Math.floor(Math.random() * 34);
        c.fillStyle = `rgb(${tone},${tone + 5},${tone + 14})`;
        c.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
        const ht = 155 + Math.floor(Math.random() * 60);
        h.fillStyle = `rgb(${ht},${ht},${ht})`;
        h.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
      }
    }
    for (let i = 0; i < 2500; i++) {
      const x = Math.random() * size, y = Math.random() * size;
      const v = 40 + Math.floor(Math.random() * 140);
      c.fillStyle = `rgba(${v},${v + 4},${v + 8},0.16)`;
      c.fillRect(x, y, 2, 2);
      h.fillStyle = `rgba(${v},${v},${v},0.2)`;
      h.fillRect(x, y, 2, 2);
    }

    const map = new THREE.CanvasTexture(cCv);
    map.encoding = THREE.sRGBEncoding;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    const normalMap = heightCanvasToNormalTexture(hCv, 2.2, 2, 2);
    return { map, normalMap };
  }

  function createBarkNormalMap() {
    const size = 256;
    const hCv = document.createElement('canvas');
    hCv.width = size; hCv.height = size;
    const g = hCv.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * size;
      const w = 2 + Math.random() * 6;
      const v = 35 + Math.floor(Math.random() * 190);
      g.fillStyle = `rgba(${v},${v},${v},0.45)`;
      g.fillRect(x, 0, w, size);
    }
    for (let i = 0; i < 1800; i++) {
      const v = 50 + Math.floor(Math.random() * 150);
      g.fillStyle = `rgba(${v},${v},${v},0.25)`;
      g.fillRect(Math.random() * size, Math.random() * size, 3, 12);
    }
    return heightCanvasToNormalTexture(hCv, 2.8, 2, 3);
  }

  function createBrushedMetalNormal() {
    const size = 256;
    const hCv = document.createElement('canvas');
    hCv.width = size; hCv.height = size;
    const g = hCv.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      const y = Math.random() * size;
      const v = 100 + Math.floor(Math.random() * 55);
      g.fillStyle = `rgba(${v},${v},${v},0.25)`;
      g.fillRect(0, y, size, 1.2);
    }
    return heightCanvasToNormalTexture(hCv, 0.9, 2, 2);
  }

  function createSkyEnvTexture(mapId = 'east_sea') {
    const w = 1024, h = 512;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');

    const grad = c.createLinearGradient(0, 0, 0, h);
    if (mapId === 'volcano') {
      grad.addColorStop(0.0, '#120509');
      grad.addColorStop(0.32, '#2e0d12');
      grad.addColorStop(0.49, '#7a2514');
      grad.addColorStop(0.55, '#c74c18');
      grad.addColorStop(0.65, '#3b100b');
      grad.addColorStop(1.0, '#120405');
    } else if (mapId === 'glacier') {
      grad.addColorStop(0.0, '#041224');
      grad.addColorStop(0.28, '#0c2c4a');
      grad.addColorStop(0.46, '#1f6e7a');
      grad.addColorStop(0.54, '#60b8c9');
      grad.addColorStop(0.65, '#193b5c');
      grad.addColorStop(1.0, '#091829');
    } else if (mapId === 'desert') {
      grad.addColorStop(0.0, '#122248');
      grad.addColorStop(0.3, '#3c4c78');
      grad.addColorStop(0.48, '#c97b3e');
      grad.addColorStop(0.55, '#f2b866');
      grad.addColorStop(0.66, '#7a5229');
      grad.addColorStop(1.0, '#2b1b0e');
    } else {
      grad.addColorStop(0.0, '#040a1a');
      grad.addColorStop(0.28, '#0b1d3a');
      grad.addColorStop(0.45, '#193b60');
      grad.addColorStop(0.51, '#395a73');
      grad.addColorStop(0.54, '#5e565e');
      grad.addColorStop(0.58, '#1a2f46');
      grad.addColorStop(0.75, '#0b1829');
      grad.addColorStop(1.0, '#050b14');
    }
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Horizon Glow Patch (Lava glow / Aurora / Desert Sun / Twilight Horizon)
    const warm = c.createRadialGradient(w * 0.72, h * 0.49, 10, w * 0.72, h * 0.49, 230);
    if (mapId === 'volcano') {
      warm.addColorStop(0, 'rgba(255, 132, 42, 0.75)');
      warm.addColorStop(0.45, 'rgba(220, 48, 18, 0.32)');
    } else if (mapId === 'glacier') {
      warm.addColorStop(0, 'rgba(92, 255, 208, 0.55)');
      warm.addColorStop(0.45, 'rgba(66, 188, 255, 0.25)');
    } else if (mapId === 'desert') {
      warm.addColorStop(0, 'rgba(255, 244, 175, 0.85)');
      warm.addColorStop(0.45, 'rgba(255, 168, 66, 0.36)');
    } else {
      warm.addColorStop(0, 'rgba(255, 218, 155, 0.55)');
      warm.addColorStop(0.4, 'rgba(255, 148, 86, 0.22)');
    }
    warm.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = warm;
    c.fillRect(0, 0, w, h);

    const moonHalo = c.createRadialGradient(w * 0.28, h * 0.25, 4, w * 0.28, h * 0.25, 130);
    moonHalo.addColorStop(0, mapId === 'volcano' ? 'rgba(255, 185, 110, 0.85)' : 'rgba(255, 252, 240, 0.98)');
    moonHalo.addColorStop(0.22, mapId === 'glacier' ? 'rgba(130, 245, 255, 0.55)' : 'rgba(205, 232, 255, 0.5)');
    moonHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = moonHalo;
    c.fillRect(0, 0, w, h);

    for (let i = 0; i < 65; i++) {
      const cx = Math.random() * w;
      const cy = h * (0.28 + Math.random() * 0.22);
      const rx = 45 + Math.random() * 130;
      const ry = 6 + Math.random() * 16;
      const cloudCol = mapId === 'volcano' ? '255,140,95' : mapId === 'glacier' ? '140,250,235' : mapId === 'desert' ? '255,220,165' : '165,200,235';
      const cg = c.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, `rgba(${cloudCol}, 0.18)`);
      cg.addColorStop(1, `rgba(${cloudCol}, 0)`);
      c.save();
      c.translate(cx, cy);
      c.scale(1, ry / rx);
      c.fillStyle = cg;
      c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCrateredMoonTexture() {
    const size = 256;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(115, 110, 10, 128, 128, 128);
    g.addColorStop(0, '#fffdf5');
    g.addColorStop(0.7, '#e8e2d0');
    g.addColorStop(1, '#c4bdad');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    // Lunar maria (dark seas) & craters
    for (let i = 0; i < 28; i++) {
      const x = Math.random() * size, y = Math.random() * size;
      const r = 8 + Math.random() * 28;
      c.fillStyle = `rgba(110, 116, 130, ${0.12 + Math.random() * 0.18})`;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSoftGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(200,230,255,0.4)') {
    const size = 128;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAltarTexture() {
    const size = 512;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const c = cv.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    // Weathered carved circular stone altar with granite speckle
    const grad = c.createRadialGradient(cx, cy, 20, cx, cy, 250);
    grad.addColorStop(0, '#444e61');
    grad.addColorStop(0.75, '#303847');
    grad.addColorStop(1, '#1e2531');
    c.fillStyle = grad;
    c.beginPath(); c.arc(cx, cy, 252, 0, Math.PI * 2); c.fill();

    for (let i = 0; i < 4500; i++) {
      const v = 35 + Math.floor(Math.random() * 110);
      c.fillStyle = `rgba(${v},${v + 4},${v + 10},0.18)`;
      c.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }

    // Radial stone slabs with mortar lines
    c.strokeStyle = 'rgba(10, 14, 22, 0.65)';
    c.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
      c.lineTo(cx + Math.cos(a) * 250, cy + Math.sin(a) * 250);
      c.stroke();
    }

    // Golden-inlaid Lotus Taiji Medallion
    c.translate(cx, cy);
    c.strokeStyle = 'rgba(235, 194, 108, 0.72)';
    c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 232, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, 165, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, 108, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i * Math.PI) / 4);
      c.beginPath();
      c.moveTo(0, -108);
      c.quadraticCurveTo(32, -138, 0, -165);
      c.quadraticCurveTo(-32, -138, 0, -108);
      c.stroke();
      c.restore();
    }
    c.globalAlpha = 0.24;
    c.fillStyle = '#ff6230';
    c.beginPath(); c.arc(0, 0, 88, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = '#38cfff';
    c.beginPath(); c.arc(0, 0, 88, Math.PI / 2, (Math.PI * 3) / 2); c.fill();

    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWaterNormalTexture() {
    const size = 256;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const g = cv.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, size, size);
    // Layered wind-driven ocean wave crests
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 16 + Math.random() * 48;
      const h = 3 + Math.random() * 8;
      const val = 85 + Math.floor(Math.random() * 140);
      g.fillStyle = `rgba(${val},${val},${val},0.34)`;
      g.beginPath();
      g.ellipse(x, y, w, h, (Math.random() - 0.5) * 0.25, 0, Math.PI * 2);
      g.fill();
    }
    return heightCanvasToNormalTexture(cv, 2.2, 26, 26);
  }

  let SHARED_METAL_NORMAL = null;
  function getMetalNormal() {
    if (!SHARED_METAL_NORMAL) SHARED_METAL_NORMAL = createBrushedMetalNormal();
    return SHARED_METAL_NORMAL;
  }

  let SHARED_CONTACT_SHADOW = null;
  function getContactShadowMat() {
    if (!SHARED_CONTACT_SHADOW) {
      const tex = createSoftGlowTexture('rgba(0,0,0,0.62)', 'rgba(0,0,0,0.24)');
      SHARED_CONTACT_SHADOW = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, depthWrite: false, opacity: 0.78,
      });
    }
    return SHARED_CONTACT_SHADOW;
  }

  function createTaijiTexture() {
    const size = 512;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const c = cv.getContext('2d');
    const r = 210;
    c.translate(size / 2, size / 2);
    const grad = c.createRadialGradient(0, 0, 20, 0, 0, 250);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.45)');
    grad.addColorStop(0.6, 'rgba(255, 86, 38, 0.35)');
    grad.addColorStop(0.85, 'rgba(54, 218, 255, 0.35)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = grad;
    c.beginPath(); c.arc(0, 0, 250, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255, 76, 32, 0.72)';
    c.beginPath(); c.arc(0, 0, r * 0.62, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = 'rgba(56, 220, 255, 0.72)';
    c.beginPath(); c.arc(0, 0, r * 0.62, Math.PI / 2, (Math.PI * 3) / 2); c.fill();
    c.fillStyle = 'rgba(255, 76, 32, 0.88)';
    c.beginPath(); c.arc(0, -r * 0.31, r * 0.31, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(56, 220, 255, 0.88)';
    c.beginPath(); c.arc(0, r * 0.31, r * 0.31, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c4fbff'; c.beginPath(); c.arc(0, -r * 0.31, 18, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, r * 0.31, 18, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i * Math.PI) / 4);
      c.strokeStyle = i % 2 === 0 ? '#ff8547' : '#70f0ff';
      c.fillStyle = i % 2 === 0 ? 'rgba(255,96,42,0.3)' : 'rgba(64,224,255,0.28)';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(0, -r * 0.62);
      c.quadraticCurveTo(56, -r * 0.9, 0, -246);
      c.quadraticCurveTo(-56, -r * 0.9, 0, -r * 0.62);
      c.fill(); c.stroke();
      c.restore();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSnowflakeTexture() {
    const size = 512;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const c = cv.getContext('2d');
    c.translate(size / 2, size / 2);
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 248);
    g.addColorStop(0, 'rgba(220,252,255,0.58)');
    g.addColorStop(0.6, 'rgba(52,210,255,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, 248, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(205, 250, 255, 0.92)';
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      c.lineWidth = 6;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -236); c.stroke();
      c.lineWidth = 4;
      for (const d of [85, 145, 198]) {
        c.beginPath();
        c.moveTo(0, -d); c.lineTo(-34, -d - 28);
        c.moveTo(0, -d); c.lineTo(34, -d - 28);
        c.stroke();
      }
      c.restore();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ============================================================================
  // PBR MATERIAL HELPERS (WITH REALISTIC IBL & BRUSHED METAL NORMALS!)
  // ============================================================================
  const stdMat = (color, roughness = 0.55, metalness = 0.15, extra = {}) => {
    const opts = { color, roughness, metalness, envMapIntensity: metalness > 0.45 ? 1.45 : 0.72, ...extra };
    if (metalness >= 0.5 && !opts.normalMap) {
      opts.normalMap = getMetalNormal();
      opts.normalScale = new THREE.Vector2(0.28, 0.28);
    }
    return new THREE.MeshStandardMaterial(opts);
  };

  const glowMat = (color, intensity = 1.6, extra = {}) =>
    new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: intensity,
      roughness: 0.25, metalness: 0.1, ...extra,
    });

  function enableShadows(obj) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return obj;
  }

  // ============================================================================
  // SHARED UNIFIED WEAPON BUILDER (EXACT SAME WEAPONS & GRIP IN 1P AND 3P!)
  // Local convention: grip at origin (0,0,0), weapon points forward along +Z.
  // ============================================================================
  function buildHeroWeapons(heroId) {
    const right = new THREE.Group();
    const left = new THREE.Group();
    const goldMat = stdMat(0xf5c443, 0.24, 0.88);
    const silverMat = stdMat(0xd6e2f2, 0.2, 0.9);
    let spinPart = null;

    if (heroId === 'nezha') {
      // Fire-Tipped Spear (right) + Spinning Universe Ring (left)
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 2.6, 10), goldMat);
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.65;
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), stdMat(0xe61c1c, 0.5, 0.1));
      tassel.rotation.x = -Math.PI / 2; tassel.position.z = 1.72;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.64, 6), glowMat(0xff9633, 2.0));
      tip.rotation.x = Math.PI / 2; tip.position.z = 2.18;
      right.add(shaft, tassel, tip);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 10, 24), glowMat(0xffe066, 1.5));
      ring.position.set(0, 0.12, 0.28);
      left.add(ring);
      spinPart = ring;
    } else if (heroId === 'aobing') {
      // Sea-Salt Ice Hammer (right) + Frost Dragon Pearl (left)
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, 1.48, 10), stdMat(0x9ceeff, 0.22, 0.65));
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.62;
      const headOrb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), glowMat(0x66eeff, 1.4, { transparent: true, opacity: 0.92 }));
      headOrb.position.z = 1.44;
      right.add(handle, headOrb);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), glowMat(0x7ef4ff, 2.0));
      pearl.position.set(0, 0.12, 0.25);
      left.add(pearl);
      spinPart = headOrb;
    } else if (heroId === 'wukong') {
      // Ruyi Jingu Bang (Crimson Shaft + Glowing Gold Caps)
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.05, 12), stdMat(0xc91e14, 0.3, 0.45));
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.58;
      const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.48, 12), goldMat);
      cap1.rotation.x = Math.PI / 2; cap1.position.z = 2.05;
      const cap2 = cap1.clone(); cap2.position.z = -0.88;
      right.add(shaft, cap1, cap2);
    } else if (heroId === 'yangjian') {
      // Three-Pointed Double-Edged Glaive (right) + Celestial Eye Orb (left)
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 2.75, 10), silverMat);
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.7;
      const centerBlade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 4), glowMat(0x9ceeff, 1.6));
      centerBlade.rotation.x = Math.PI / 2; centerBlade.position.z = 2.3;
      const sideL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.44, 4), goldMat);
      sideL.rotation.x = Math.PI / 2; sideL.rotation.z = -0.35; sideL.position.set(-0.18, 0, 2.0);
      const sideR = sideL.clone(); sideR.rotation.z = 0.35; sideR.position.x = 0.18;
      right.add(shaft, centerBlade, sideL, sideR);
      const eyeOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), glowMat(0xffe066, 2.2));
      eyeOrb.position.set(0, 0.14, 0.28);
      left.add(eyeOrb);
      spinPart = eyeOrb;
    } else if (heroId === 'mulan') {
      // Twin Gleaming Chinese Jian Straight Swords (right + left)
      const makeSword = () => {
        const g = new THREE.Group();
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), goldMat);
        hilt.rotation.x = Math.PI / 2; hilt.position.z = -0.04;
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), goldMat);
        guard.position.z = 0.16;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 1.65), silverMat);
        blade.position.z = 1.0;
        g.add(hilt, guard, blade);
        return g;
      };
      right.add(makeSword());
      left.add(makeSword());
    } else if (heroId === 'thor') {
      // Legendary Norse Hammer MJÖLNIR crackling with cyan lightning!
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.05, 10), stdMat(0x5c3820, 0.72, 0.1));
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.48;
      const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.64), stdMat(0x7c8a9e, 0.25, 0.88, { emissive: 0x26b4ff, emissiveIntensity: 0.7 }));
      mHead.position.z = 1.15;
      const boltGlow = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.026, 6, 18), glowMat(0x7ef4ff, 2.2));
      boltGlow.position.copy(mHead.position);
      right.add(handle, mHead, boltGlow);
      spinPart = boltGlow;
    } else if (heroId === 'arthur') {
      // Radiant Legendary Sword EXCALIBUR!
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.44, 8), stdMat(0x1e4fa8, 0.4, 0.3));
      hilt.rotation.x = Math.PI / 2; hilt.position.z = -0.05;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.11), goldMat);
      guard.position.z = 0.2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.036, 2.08), glowMat(0xffe885, 1.45, { metalness: 0.72, roughness: 0.18 }));
      blade.position.z = 1.28;
      right.add(hilt, guard, blade);
    } else if (heroId === 'zeus') {
      // Crackling Jagged Golden MASTER THUNDERBOLT (right) + Storm Orb (left)!
      const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 5), glowMat(0xffe652, 2.6));
      b1.rotation.x = Math.PI / 2 - 0.14; b1.position.set(0, 0.06, 0.45);
      const b2 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 5), glowMat(0x88f4ff, 2.5));
      b2.rotation.x = Math.PI / 2 + 0.16; b2.position.set(0.04, -0.04, 1.15);
      right.add(b1, b2);
      const stormOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), glowMat(0xffe652, 2.4));
      stormOrb.position.set(0, 0.14, 0.26);
      left.add(stormOrb);
      spinPart = stormOrb;
    } else if (heroId === 'athena') {
      // Golden Celestial Spear (right) + Gleaming Aegis Round Shield (left)!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 2.7, 10), goldMat);
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.72;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.62, 4), glowMat(0xfff1a8, 1.8));
      tip.rotation.x = Math.PI / 2; tip.position.z = 2.25;
      right.add(shaft, tip);
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 22), goldMat);
      shield.rotation.x = Math.PI / 2; shield.position.set(0, 0.04, 0.28);
      const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat(0x88f0ff, 2.0));
      shieldBoss.position.set(0, 0.04, 0.35);
      left.add(shield, shieldBoss);
    } else if (heroId === 'anubis') {
      // Curved Obsidian-Gold Egyptian KHOPESH (right) + Glowing Soul Ankh (left)!
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.04, 0.44, 8), goldMat);
      hilt.rotation.x = Math.PI / 2; hilt.position.z = -0.04;
      const bladeLower = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.034, 0.74), stdMat(0x1b2030, 0.25, 0.85));
      bladeLower.position.z = 0.54;
      const bladeHook = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 8, 18, Math.PI * 0.85), glowMat(0x38f2c8, 1.8));
      bladeHook.rotation.x = Math.PI / 2; bladeHook.rotation.z = -0.55; bladeHook.position.set(-0.2, 0, 1.15);
      right.add(hilt, bladeLower, bladeHook);
      const ankhLoop = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 18), glowMat(0xffe066, 2.0));
      ankhLoop.position.set(0, 0.24, 0.26);
      const ankhStem = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.04), goldMat);
      ankhStem.position.set(0, 0.0, 0.26);
      const ankhBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.04), goldMat);
      ankhBar.position.set(0, 0.09, 0.26);
      left.add(ankhLoop, ankhStem, ankhBar);
      spinPart = ankhLoop;
    } else if (heroId === 'amaterasu') {
      // Blazing Solar Fan Blade (right) + Yata-no-Kagami Sun Mirror (left)!
      const fanCore = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 7), glowMat(0xffae38, 2.0));
      fanCore.rotation.x = Math.PI / 2; fanCore.scale.set(1.2, 1, 0.16); fanCore.position.set(0, 0.05, 0.65);
      const fanEdge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 1.1), glowMat(0xfff2a8, 2.2));
      fanEdge.position.set(0, 0.05, 0.72);
      right.add(fanCore, fanEdge);
      const mirror = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 24), glowMat(0xffe978, 2.3));
      mirror.position.set(0, 0.14, 0.28);
      left.add(mirror);
      spinPart = mirror;
    } else if (heroId === 'guanyu') {
      // Legendary GREEN DRAGON CRESCENT BLADE (青龙偃月刀)!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, 2.9, 10), stdMat(0x284a32, 0.4, 0.55));
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.78;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 10), goldMat);
      collar.rotation.x = Math.PI / 2; collar.position.z = 1.9;
      const crescent = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.042, 1.02), glowMat(0x42f59b, 1.65, { metalness: 0.75, roughness: 0.18 }));
      crescent.position.set(-0.1, 0, 2.42); crescent.rotation.y = 0.14;
      right.add(shaft, collar, crescent);
    }

    return { right, left, spinPart };
  }

  // ============================================================================
  // FIRST-PERSON 3D WEAPON & HANDS VIEWMODEL (IDENTICAL WEAPON HOLD AS 3P!)
  // ============================================================================
  function buildFPViewmodel(heroId) {
    const root = new THREE.Group();
    const rightHand = new THREE.Group();
    const leftHand = new THREE.Group();
    root.add(rightHand, leftHand);

    const skinMat = stdMat(heroId === 'wukong' ? 0xf2c69c : 0xf5cfa9, 0.55, 0.05);
    const goldMat = stdMat(0xf5c443, 0.24, 0.88);
    const silverMat = stdMat(0xd6e2f2, 0.2, 0.9);
    const sleeveColor =
      heroId === 'nezha' ? 0xc81e1e :
      heroId === 'aobing' ? 0xb5f4ff :
      heroId === 'wukong' ? 0xc92c18 :
      heroId === 'yangjian' ? 0x3b6cb8 :
      heroId === 'mulan' ? 0xb82238 :
      heroId === 'thor' ? 0x3a4354 :
      heroId === 'arthur' ? 0x1e4fa8 :
      heroId === 'athena' ? 0xf5efe0 :
      heroId === 'anubis' ? 0x191d28 :
      heroId === 'amaterasu' ? 0xd92638 :
      heroId === 'guanyu' ? 0x186e3b : 0xf2ede4;
    const sleeveMat = stdMat(sleeveColor, 0.45, heroId === 'arthur' || heroId === 'yangjian' || heroId === 'athena' || heroId === 'guanyu' ? 0.65 : 0.15);
    const gloveMat = heroId === 'arthur' || heroId === 'thor' || heroId === 'yangjian' || heroId === 'athena' ? silverMat : heroId === 'anubis' ? stdMat(0x161922, 0.4, 0.3) : skinMat;

    // Realistic First-Person Forearms, Armored Bracers, Gold Cuffs & Articulated Hands!
    const bracerMat = stdMat(
      heroId === 'arthur' || heroId === 'yangjian' ? 0xd6e2f2 : heroId === 'thor' ? 0x4b5568 : 0x3b2a22,
      0.28, 0.72
    );
    const buildFPArm = (sideSign) => {
      const grp = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.105, 0.58, 12), sleeveMat);
      arm.rotation.x = Math.PI / 2 - 0.35; arm.position.set(sideSign * 0.04, -0.1, 0.24);
      const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.098, 0.22, 12), bracerMat);
      bracer.rotation.x = Math.PI / 2 - 0.35; bracer.position.set(sideSign * 0.02, -0.04, 0.1);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.016, 8, 18), goldMat);
      cuff.rotation.x = -0.35; cuff.position.set(sideSign * 0.01, -0.01, 0.03);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.15), gloveMat);
      palm.position.set(0, 0, -0.02);
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.11, 8), gloveMat);
      thumb.position.set(-sideSign * 0.075, 0.03, -0.04); thumb.rotation.z = sideSign * 0.65;
      grp.add(arm, bracer, cuff, palm, thumb);
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 0.1, 7), gloveMat);
        finger.position.set((-0.048 + f * 0.032), 0.045, -0.085);
        finger.rotation.x = Math.PI / 2 + 0.55;
        grp.add(finger);
      }
      return grp;
    };

    rightHand.position.set(0.54, -0.44, -0.82);
    rightHand.add(buildFPArm(1));
    leftHand.position.set(-0.54, -0.48, -0.85);
    leftHand.add(buildFPArm(-1));

    // Attach the EXACT SAME 3P weapon models & horizontal forward grip!
    const weapons = buildHeroWeapons(heroId);
    weapons.right.rotation.y = Math.PI;
    weapons.right.scale.setScalar(0.76);
    weapons.right.position.set(0, 0.02, -0.06);
    rightHand.add(weapons.right);

    weapons.left.rotation.y = Math.PI;
    weapons.left.scale.setScalar(0.76);
    weapons.left.position.set(0, 0.02, -0.06);
    leftHand.add(weapons.left);

    // ===== HERO-SPECIFIC 1ST-PERSON SPECIAL VIEWMODELS (Key 2!) =====
    const fpSpec = new THREE.Group();
    const fpExtras = [];
    let hideHandsInSpecial = false;
    let fpHeightBoost = 0;

    if (heroId === 'guanyu') {
      // GUAN YU 1P: RED HARE WARHORSE HEAD + FIERY MANE + GOLDEN REINS RIGHT IN FRONT OF YOU + TALL MOUNTED HEIGHT!
      fpHeightBoost = 1.48;
      const horseMat = stdMat(0xb81a14, 0.42, 0.22);
      const fireMane = glowMat(0xff6b22, 2.2);
      const horseRig = new THREE.Group();
      horseRig.position.set(0, -0.82, -1.28);
      // Neck arching up from below view
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.82, 10), horseMat);
      neck.position.set(0, -0.05, 0.12); neck.rotation.x = -0.45;
      // Sculpted Crimson Horse Head & Muzzle facing forward (-Z)
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.52), horseMat);
      head.position.set(0, 0.34, -0.14); head.rotation.x = 0.22;
      const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.34), stdMat(0x8f120e, 0.5, 0.15));
      muzzle.position.set(0, 0.24, -0.44); muzzle.rotation.x = 0.3;
      // Alert Pointed Horse Ears
      for (const sx of [-0.11, 0.11]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 6), horseMat);
        ear.position.set(sx, 0.52, -0.02); ear.rotation.z = -sx * 1.4;
        const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), goldMat);
        rein.rotation.x = Math.PI / 2 - 0.18; rein.position.set(sx * 1.5, 0.18, 0.16);
        horseRig.add(ear, rein);
      }
      // Blazing Fiery Red Hare Mane & Golden Forehead Armor Crest!
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.2), fireMane);
      mane.position.set(0, 0.14, 0.24); mane.rotation.x = -0.35;
      const browPlate = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 5), goldMat);
      browPlate.rotation.x = -Math.PI / 2 + 0.2; browPlate.position.set(0, 0.44, -0.28);
      horseRig.add(neck, head, muzzle, mane, browPlate);
      fpSpec.add(horseRig);
      fpExtras.push(horseRig);
    } else if (heroId === 'nezha') {
      // NEZHA 1P: ALL 6 ARMS VISIBLE IN FIRST-PERSON (4 Extra Blazing Arms fanning out with Fire Spears, Rings & Swords!)
      fpHeightBoost = 0.35;
      const extraArmMat = glowMat(0xff6424, 1.45);
      const spearShaft = stdMat(0xd9341a, 0.3, 0.55);
      const goldGlow = glowMat(0xffe066, 2.2);
      const extraConfigs = [
        { x: -0.78, y: 0.18,  z: -0.92, rz: -0.45, wep: 'spear' },
        { x:  0.78, y: 0.18,  z: -0.92, rz:  0.45, wep: 'ring'  },
        { x: -0.84, y: -0.22, z: -0.86, rz: -0.15, wep: 'sword' },
        { x:  0.84, y: -0.22, z: -0.86, rz:  0.15, wep: 'spear' },
      ];
      for (const cf of extraConfigs) {
        const armGrp = new THREE.Group();
        armGrp.position.set(cf.x, cf.y, cf.z);
        armGrp.rotation.z = cf.rz;
        const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.08, 0.56, 10), extraArmMat);
        fore.rotation.x = Math.PI / 2 - 0.15; fore.position.set(0, -0.02, 0.24);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.015, 6, 14), goldMat);
        cuff.position.set(0, 0, 0.04);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), goldGlow);
        armGrp.add(fore, cuff, hand);
        if (cf.wep === 'spear') {
          const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.35, 6), spearShaft);
          sh.rotation.x = Math.PI / 2; sh.position.set(0, 0, -0.35);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.28, 6), goldGlow);
          tip.rotation.x = -Math.PI / 2; tip.position.set(0, 0, -1.08);
          armGrp.add(sh, tip);
        } else if (cf.wep === 'ring') {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.038, 8, 20), goldGlow);
          ring.position.set(0, 0.04, -0.24);
          armGrp.add(ring);
        } else {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.95), goldGlow);
          sw.position.set(0, 0, -0.48);
          armGrp.add(sw);
        }
        fpSpec.add(armGrp);
        fpExtras.push(armGrp);
      }
    } else if (heroId === 'aobing') {
      // AO BING 1P: TRUE AZURE DRAGON SNOUT, GLOWING ICE ANTLERS & WAVING WHISKERS + FLIGHT HEIGHT!
      fpHeightBoost = 1.35;
      hideHandsInSpecial = true;
      const dScale = stdMat(0x28b6f6, 0.25, 0.55, { emissive: 0x0f5e9c, emissiveIntensity: 0.65 });
      const dGlow = glowMat(0x9cf8ff, 2.5);
      const snoutGrp = new THREE.Group();
      snoutGrp.position.set(0, -0.52, -1.08);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.72), dScale);
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), dGlow);
      ridge.position.set(0, 0.16, -0.18); ridge.rotation.x = -0.35;
      snoutGrp.add(snout, ridge);
      // Sweeping Luminous Dragon Whiskers + Branching Ice Horns framing the 1P viewport!
      for (const sx of [-1, 1]) {
        const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.01, 0.95, 6), dGlow);
        whisker.position.set(sx * 0.42, 0.02, -0.2); whisker.rotation.z = sx * 1.15; whisker.rotation.y = -sx * 0.35;
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.65, 6), dGlow);
        horn.position.set(sx * 0.52, 0.68, 0.28); horn.rotation.z = -sx * 0.42; horn.rotation.x = -0.35;
        snoutGrp.add(whisker, horn);
        fpExtras.push(whisker);
      }
      fpSpec.add(snoutGrp);
      fpExtras.push(snoutGrp);
    } else if (heroId === 'yangjian') {
      // YANG JIAN 1P: TOWERING GIANT EYE HEIGHT + GOLDEN THIRD EYE HALO + CELESTIAL HOUND!
      fpHeightBoost = 1.55;
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.024, 8, 28, Math.PI), glowMat(0xffe670, 2.6));
      brow.position.set(0, 0.48, -0.95);
      const hound = new THREE.Group();
      const hMat = glowMat(0xffe066, 1.8);
      const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.36), hMat);
      const hEarL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), hMat); hEarL.position.set(-0.08, 0.14, 0.06);
      const hEarR = hEarL.clone(); hEarR.position.x = 0.08;
      hound.add(hHead, hEarL, hEarR);
      hound.position.set(-0.75, -0.45, -1.25);
      fpSpec.add(brow, hound);
      fpExtras.push(hound, brow);
    } else if (heroId === 'mulan') {
      // HUA MULAN 1P: 6 GLEAMING BLOSSOM SWORDS ORBITING ACROSS YOUR 1P VIEW!
      const swMat = glowMat(0xff7ab8, 2.3);
      const orbit = new THREE.Group();
      orbit.position.set(0, -0.1, -1.25);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.72), swMat);
        sw.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.42, Math.sin(a) * 0.18);
        sw.rotation.z = a;
        orbit.add(sw);
      }
      fpSpec.add(orbit);
      fpExtras.push(orbit);
    } else if (heroId === 'thor') {
      // THOR 1P: CRACKLING ELECTRIC LIGHTNING RINGS AROUND BOTH HANDS & VISOR!
      const lMat = glowMat(0x6ef4ff, 2.8);
      for (const sx of [-0.56, 0.56]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 18), lMat);
        ring.position.set(sx, -0.34, -0.82);
        fpSpec.add(ring);
        fpExtras.push(ring);
      }
    } else if (heroId === 'arthur' || heroId === 'athena') {
      // ARTHUR (Paladin Wings) / ATHENA (Golden Owl Wings + Hex Aegis Shield) IN 1P!
      fpHeightBoost = 0.48;
      const wMat = glowMat(heroId === 'arthur' ? 0xffe066 : 0xfff1a8, 2.2, { transparent: true, opacity: 0.75 });
      for (const sx of [-1, 1]) {
        const wing = new THREE.Group();
        wing.position.set(sx * 0.92, 0.05, -0.95);
        for (let f = 0; f < 3; f++) {
          const fe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.02), wMat);
          fe.position.set(sx * 0.1, 0.24 - f * 0.2, -f * 0.05);
          fe.rotation.z = sx * (0.45 - f * 0.22);
          wing.add(fe);
        }
        fpSpec.add(wing);
        fpExtras.push(wing);
      }
      if (heroId === 'athena') {
        const hexDome = new THREE.Mesh(
          new THREE.RingGeometry(0.68, 0.76, 6),
          new THREE.MeshBasicMaterial({ color: 0xffe488, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
        );
        hexDome.position.set(0, 0, -1.05);
        fpSpec.add(hexDome);
        fpExtras.push(hexDome);
      }
    } else if (heroId === 'zeus') {
      // ZEUS 1P: LEVITATING STORMCLOUD EDGE + FLOATING GOLDEN THUNDERBOLTS!
      fpHeightBoost = 1.45;
      const clMat = stdMat(0x3a4878, 0.85, 0.1, { emissive: 0xffe052, emissiveIntensity: 0.5 });
      const cloud = new THREE.Group();
      cloud.position.set(0, -0.78, -1.05);
      for (const [cx, cz, cr] of [[-0.45, 0, 0.28], [0, -0.1, 0.34], [0.45, 0, 0.28]]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), clMat);
        p.scale.y = 0.5; p.position.set(cx, 0, cz); cloud.add(p);
      }
      const bL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.72, 5), glowMat(0xffe852, 2.8));
      bL.rotation.x = -Math.PI / 2; bL.position.set(-0.72, 0.2, -1.0);
      const bR = bL.clone(); bR.position.x = 0.72;
      fpSpec.add(cloud, bL, bR);
      fpExtras.push(cloud, bL, bR);
    } else if (heroId === 'anubis') {
      // ANUBIS 1P: COLOSSAL GOD HEIGHT (+1.75m!) + SPINNING TURQUOISE & GOLD ANKH SEALS!
      fpHeightBoost = 1.75;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.022, 8, 28), glowMat(0x38f2c8, 2.6, { transparent: true, opacity: 0.65 }));
      r1.position.set(0, -0.18, -1.12);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 6, 24), glowMat(0xffe066, 2.4, { transparent: true, opacity: 0.55 }));
      r2.position.set(0, -0.18, -1.16);
      fpSpec.add(r1, r2);
      fpExtras.push(r1, r2);
    } else if (heroId === 'amaterasu') {
      // AMATERASU 1P: FLOATING SOLAR HEIGHT + 8 BLAZING SUN-RAY CORONA FRAMING VIEW!
      fpHeightBoost = 0.95;
      const halo = new THREE.Group();
      halo.position.set(0, 0.12, -1.15);
      const rayMat = glowMat(0xffc938, 2.6, { transparent: true, opacity: 0.78 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.42, 5), rayMat);
        ray.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.56, 0);
        ray.rotation.z = a - Math.PI / 2;
        halo.add(ray);
      }
      fpSpec.add(halo);
      fpExtras.push(halo);
    }

    fpSpec.visible = false;
    root.add(fpSpec);

    return {
      root, rightHand, leftHand, spinPart: weapons.spinPart,
      specialGrp: fpSpec, specialExtras: fpExtras, hideHandsInSpecial, fpHeightBoost,
    };
  }

  // ============================================================================
  // ARTICULATED REALISTIC 3D HERO BUILDER (ALL 8 LEGENDARY HEROES!)
  // ============================================================================
  function buildHeroMesh(heroId, isPlayer) {
    const root = new THREE.Group();
    const rig = { root, legs: [], arms: [], weapon: null, wheels: [], extraSpin: [], ribbon: null, shield: null };

    const skinMat = stdMat(heroId === 'wukong' ? 0xf2c69c : 0xf5cfa9, 0.62, 0.04);
    const goldMat = stdMat(0xf5c443, 0.26, 0.85);
    const silverMat = stdMat(0xcbd6e8, 0.22, 0.88);

    // Grounded soft contact shadow under hero feet
    const hShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), getContactShadowMat());
    hShadow.rotation.x = -Math.PI / 2; hShadow.position.y = 0.05;
    root.add(hShadow);

    if (!isPlayer) {
      const aRing = new THREE.Mesh(
        new THREE.RingGeometry(1.05, 1.25, 32),
        new THREE.MeshBasicMaterial({ color: 0x6ef0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
      );
      aRing.rotation.x = -Math.PI / 2; aRing.position.y = 0.08; root.add(aRing);
    }

    const body = new THREE.Group();
    root.add(body);
    rig.body = body;

    const legColor =
      heroId === 'nezha' ? 0x991a1a :
      heroId === 'aobing' ? 0xdff8ff :
      heroId === 'wukong' ? 0x702612 :
      heroId === 'yangjian' ? 0x243b6b :
      heroId === 'mulan' ? 0x8f1a2c :
      heroId === 'thor' ? 0x2a3140 :
      heroId === 'arthur' ? 0x8d9db5 :
      heroId === 'athena' ? 0xf5efe2 :
      heroId === 'anubis' ? 0x161924 :
      heroId === 'amaterasu' ? 0xd92638 :
      heroId === 'guanyu' ? 0x155c32 : 0xf2eee6;
    const bootColor =
      heroId === 'aobing' ? 0x1d78b8 :
      heroId === 'wukong' || heroId === 'yangjian' || heroId === 'zeus' || heroId === 'athena' || heroId === 'anubis' ? 0xd9a021 :
      heroId === 'arthur' ? 0x9aa8bd : 0x241d1c;

    const legMat = stdMat(legColor, 0.55, heroId === 'arthur' || heroId === 'guanyu' ? 0.65 : 0.12);
    const bootMat = stdMat(bootColor, 0.4, 0.35);

    for (const side of [-0.26, 0.26]) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side, 0.92, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 10), legMat); thigh.position.y = -0.3;
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.36, 10), bootMat); boot.position.y = -0.74;
      legPivot.add(thigh, boot); body.add(legPivot); rig.legs.push(legPivot);
    }

    const torsoColor =
      heroId === 'nezha' ? 0xc81e1e :
      heroId === 'aobing' ? 0x62d6f5 :
      heroId === 'wukong' ? 0xc92c18 :
      heroId === 'yangjian' ? 0x9fb8db :
      heroId === 'mulan' ? 0xb82238 :
      heroId === 'thor' ? 0x353e52 :
      heroId === 'arthur' ? 0x1d4ea6 :
      heroId === 'athena' ? 0xf4efe4 :
      heroId === 'anubis' ? 0x161a26 :
      heroId === 'amaterasu' ? 0xfaf2e8 :
      heroId === 'guanyu' ? 0x186e3b : 0xf5f2eb;

    const isMetallicArmor = heroId === 'wukong' || heroId === 'yangjian' || heroId === 'arthur' || heroId === 'thor' || heroId === 'athena' || heroId === 'guanyu';
    const torsoMat = stdMat(torsoColor, isMetallicArmor ? 0.3 : 0.55, isMetallicArmor ? 0.68 : 0.12);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.95, 14), torsoMat);
    torso.position.y = 1.4; body.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.18, 14), goldMat);
    belt.position.y = 0.98; body.add(belt);

    // Hero-specific armor, capes & foot-gear
    if (heroId === 'aobing') {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 0.95, 16, 1, true), stdMat(0xcaf8ff, 0.4, 0.15, { side: THREE.DoubleSide }));
      skirt.position.y = 0.55; body.add(skirt);
    } else if (heroId === 'nezha') {
      const collar = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.25, 8), stdMat(0xff5a36, 0.4, 0.2));
      collar.position.y = 1.82; collar.rotation.x = Math.PI; body.add(collar);
      const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 24), goldMat);
      neckRing.rotation.x = Math.PI / 2 + 0.2; neckRing.position.y = 1.88; body.add(neckRing);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.085, 10, 32, Math.PI * 1.45), stdMat(0xd91c18, 0.35, 0.15, { emissive: 0x550808, emissiveIntensity: 0.45 }));
      ribbon.position.set(0, 1.78, -0.32); ribbon.rotation.z = -0.35; body.add(ribbon); rig.ribbon = ribbon;
      for (const side of [-0.36, 0.36]) {
        const wGroup = new THREE.Group(); wGroup.position.set(side, 0.24, 0);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 20), glowMat(0xff8c24, 1.9)); rim.rotation.y = Math.PI / 2;
        const core = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 16), goldMat); core.rotation.y = Math.PI / 2;
        wGroup.add(rim, core); body.add(wGroup); rig.wheels.push(wGroup);
      }
    } else if (heroId === 'wukong') {
      // Black Myth: Wukong — Golden Lock-Mail Armor, Crimson Battle Cape & Tiger-Pelt Waist Sash!
      for (const side of [-0.54, 0.54]) {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), goldMat); pad.position.set(side, 1.76, 0); body.add(pad);
      }
      const tigerSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.55, 12), stdMat(0xd48d28, 0.65, 0.1));
      tigerSkirt.position.y = 0.72; body.add(tigerSkirt);
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.56, 0.08), stdMat(0x9e1612, 0.58, 0.12));
      cape.position.set(0, 1.15, -0.46); cape.rotation.x = 0.28; body.add(cape); rig.ribbon = cape;
      const cloudMat = stdMat(0xffe9a6, 0.75, 0.05, { emissive: 0xffaa22, emissiveIntensity: 0.25 });
      for (const [cx, cz, cr] of [[0, 0, 0.42], [-0.38, -0.1, 0.3], [0.38, -0.1, 0.3]]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), cloudMat); puff.scale.y = 0.48; puff.position.set(cx, 0.14, cz); body.add(puff);
      }
    } else if (heroId === 'yangjian') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.5, 0.08), stdMat(0x1f4b9c, 0.55, 0.15));
      cape.position.set(0, 1.15, -0.46); cape.rotation.x = 0.25; body.add(cape); rig.ribbon = cape;
      for (const side of [-0.54, 0.54]) {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), silverMat); pad.position.set(side, 1.78, 0); body.add(pad);
      }
    } else if (heroId === 'mulan') {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.65, 0.8, 12, 1, true), stdMat(0xe8d8c8, 0.55, 0.1, { side: THREE.DoubleSide }));
      skirt.position.y = 0.6; body.add(skirt);
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.06), stdMat(0xe02c48, 0.5, 0.1));
      sash.position.set(0, 1.0, -0.42); sash.rotation.x = 0.25; body.add(sash); rig.ribbon = sash;
    } else if (heroId === 'thor') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.55, 0.09), stdMat(0xb81a1a, 0.65, 0.08));
      cape.position.set(0, 1.15, -0.48); cape.rotation.x = 0.26; body.add(cape); rig.ribbon = cape;
      for (const side of [-0.22, 0.22]) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), silverMat);
        disc.rotation.x = Math.PI / 2; disc.position.set(side, 1.55, 0.42); body.add(disc);
      }
    } else if (heroId === 'arthur') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.55, 0.08), stdMat(0x164296, 0.55, 0.12));
      cape.position.set(0, 1.15, -0.48); cape.rotation.x = 0.26; body.add(cape); rig.ribbon = cape;
      for (const side of [-0.54, 0.54]) {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), silverMat); pad.position.set(side, 1.78, 0); body.add(pad);
      }
    } else if (heroId === 'zeus') {
      const toga = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.72, 1.15, 16, 1, true), stdMat(0xf7f3e9, 0.6, 0.05, { side: THREE.DoubleSide }));
      toga.position.y = 0.62; body.add(toga);
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 8, 20), goldMat);
      sash.position.y = 1.48; sash.rotation.y = 0.4; sash.rotation.x = 0.65; body.add(sash);
    } else if (heroId === 'athena') {
      const chiton = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.05, 16, 1, true), stdMat(0xf7f2e8, 0.55, 0.08, { side: THREE.DoubleSide }));
      chiton.position.y = 0.6; body.add(chiton);
      const chestPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.42, 0.55, 14), goldMat);
      chestPlate.position.y = 1.5; body.add(chestPlate);
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.45, 0.07), stdMat(0xd93038, 0.55, 0.1));
      cape.position.set(0, 1.15, -0.45); cape.rotation.x = 0.24; body.add(cape); rig.ribbon = cape;
    } else if (heroId === 'anubis') {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.24, 14), goldMat);
      collar.position.y = 1.78; body.add(collar);
      const kilt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.72, 12), stdMat(0xebd8a8, 0.6, 0.15));
      kilt.position.y = 0.68; body.add(kilt);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), glowMat(0x38f2c8, 2.2));
      gem.position.set(0, 1.65, 0.45); body.add(gem);
    } else if (heroId === 'amaterasu') {
      const hakama = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.74, 1.05, 16, 1, true), stdMat(0xd42238, 0.5, 0.08, { side: THREE.DoubleSide }));
      hakama.position.y = 0.58; body.add(hakama);
      // Floating Radiant Golden Sun Mirror (Yata-no-Kagami) spinning behind back!
      const sunMirror = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.09, 10, 28), glowMat(0xffe052, 2.4));
      sunMirror.position.set(0, 1.85, -0.52); body.add(sunMirror); rig.extraSpin.push(sunMirror);
    } else if (heroId === 'guanyu') {
      const warRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.74, 1.08, 14, 1, true), stdMat(0x166838, 0.5, 0.18, { side: THREE.DoubleSide }));
      warRobe.position.y = 0.58; body.add(warRobe);
      for (const side of [-0.55, 0.55]) {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), goldMat); pad.position.set(side, 1.78, 0); body.add(pad);
      }
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.55, 0.08), stdMat(0x124d2a, 0.55, 0.12));
      cape.position.set(0, 1.15, -0.48); cape.rotation.x = 0.25; body.add(cape); rig.ribbon = cape;
    }

    const head = new THREE.Group(); head.position.y = 2.25; body.add(head);
    const headMat =
      heroId === 'wukong' ? stdMat(0x9c5523, 0.72, 0.05) :
      heroId === 'anubis' ? stdMat(0x141722, 0.35, 0.35) :
      heroId === 'guanyu' ? stdMat(0xd45a46, 0.58, 0.05) : skinMat;
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), headMat);
    head.add(headMesh);
    if (heroId === 'wukong') {
      const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), skinMat); faceMask.position.set(0, -0.04, 0.14); head.add(faceMask);
    }

    const eyeMat = stdMat(heroId === 'zeus' || heroId === 'thor' ? 0x66f0ff : heroId === 'aobing' ? 0x1e6ea8 : 0x151218, 0.2, 0.2);
    for (const sx of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat); eye.position.set(sx, 0.02, 0.34); head.add(eye);
    }

    // Hero-specific Headgear, Crowns, Hair & Beards!
    if (heroId === 'nezha') {
      const hairMat = stdMat(0x16141d, 0.55, 0.12);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat); cap.position.y = 0.03; head.add(cap);
      for (const sx of [-0.36, 0.36]) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), hairMat); bun.position.set(sx, 0.32, -0.02);
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), stdMat(0xff2b24, 0.4, 0.1)); tie.position.set(sx * 0.9, 0.26, -0.02);
        head.add(bun, tie);
      }
      const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), glowMat(0xff2b1c, 2.2)); mark.position.set(0, 0.14, 0.37); head.add(mark);
    } else if (heroId === 'aobing') {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), stdMat(0xcaf2ff, 0.4, 0.12)); hair.position.y = 0.02; head.add(hair);
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.46, 8), glowMat(0x3ad8ff, 0.9));
        horn.position.set(sx * 0.22, 0.44, 0.04); horn.rotation.z = -sx * 0.38; horn.rotation.x = 0.2; head.add(horn);
      }
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), glowMat(0x4ae8ff, 2.0)); pearl.position.set(0, 0.14, 0.37); head.add(pearl);
    } else if (heroId === 'wukong') {
      // Iconic Phoenix-Wing Gold Crown + Twin Sweeping Crimson-Gold Pheasant Plumes (凤翅紫金冠双翎)!
      const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.052, 8, 24), goldMat); circlet.rotation.x = Math.PI / 2; circlet.position.y = 0.16; head.add(circlet);
      const crownCrest = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 6), goldMat); crownCrest.position.set(0, 0.42, 0.02); head.add(crownCrest);
      const plumeMat = glowMat(0xff8c28, 1.4);
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skinMat); ear.position.set(sx * 0.39, 0.02, 0); head.add(ear);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.05), goldMat); wing.position.set(sx * 0.38, 0.24, 0); wing.rotation.z = sx * 0.4; head.add(wing);
        // Sweeping two-segment pheasant feather arching gracefully backward!
        const plume1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 1.35, 6), plumeMat);
        plume1.position.set(sx * 0.46, 0.78, -0.45); plume1.rotation.x = -0.68; plume1.rotation.z = -sx * 0.34;
        const plume2 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.95, 6), glowMat(0xffd252, 1.8));
        plume2.position.set(sx * 0.88, 1.15, -1.18); plume2.rotation.x = -1.25; plume2.rotation.z = -sx * 0.42;
        head.add(plume1, plume2);
      }
    } else if (heroId === 'yangjian') {
      // Celestial Topknot Crown + Glowing THIRD EYE on Forehead!
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), stdMat(0x161822, 0.5, 0.1)); hair.position.y = 0.03; head.add(hair);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.35, 8), goldMat); crown.position.y = 0.48; head.add(crown);
      const thirdEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glowMat(0xffe666, 2.8)); thirdEye.scale.set(0.65, 1.35, 0.6); thirdEye.position.set(0, 0.16, 0.37); head.add(thirdEye);
    } else if (heroId === 'mulan') {
      // Sleek Black Hair + High Flowing Ponytail with Crimson Ribbon!
      const hairMat = stdMat(0x14121a, 0.5, 0.15);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat); cap.position.y = 0.02; head.add(cap);
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), hairMat); pony.position.set(0, 0.18, -0.45); pony.rotation.x = -0.65;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), stdMat(0xe62244, 0.4, 0.1)); tie.position.set(0, 0.34, -0.26);
      head.add(pony, tie);
    } else if (heroId === 'thor') {
      // Iconic Winged Norse Helmet + Golden Beard!
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), silverMat); helm.position.y = 0.04; head.add(helm);
      for (const sx of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.06), stdMat(0xf4f7ff, 0.4, 0.2));
        wing.position.set(sx * 0.46, 0.28, 0); wing.rotation.z = sx * 0.45; head.add(wing);
      }
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 8), stdMat(0xd99a36, 0.75, 0.05));
      beard.rotation.x = Math.PI; beard.position.set(0, -0.26, 0.24); head.add(beard);
    } else if (heroId === 'arthur') {
      // Golden Hair + Shining Medieval King's Crown!
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), stdMat(0xe8bd42, 0.55, 0.08)); hair.position.y = 0.02; head.add(hair);
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.2, 8), goldMat); crownBase.position.y = 0.35; head.add(crownBase);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pt = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), goldMat);
        pt.position.set(Math.cos(a) * 0.34, 0.52, Math.sin(a) * 0.34); head.add(pt);
      }
    } else if (heroId === 'zeus') {
      // Silver-White Hair, Flowing Olympian Beard + Golden Laurel Crown!
      const whiteHair = stdMat(0xe8edf5, 0.65, 0.05);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), whiteHair); cap.position.y = 0.03; head.add(cap);
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 8), whiteHair); beard.rotation.x = Math.PI; beard.position.set(0, -0.32, 0.22); head.add(beard);
      const laurel = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 22), goldMat); laurel.rotation.x = Math.PI / 2; laurel.position.y = 0.22; head.add(laurel);
    } else if (heroId === 'athena') {
      // Gleaming Gold Corinthian Helmet + Crimson Horsehair Plume!
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), goldMat); helm.position.y = 0.04; head.add(helm);
      const plume = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.75), stdMat(0xd92638, 0.55, 0.1));
      plume.position.set(0, 0.48, -0.05); head.add(plume);
    } else if (heroId === 'anubis') {
      // Iconic Jackal Snout, Tall Pointed Ears & Egyptian Nemes Gold Headdress!
      const jackalMat = stdMat(0x141722, 0.35, 0.35);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.44), jackalMat); snout.position.set(0, -0.08, 0.38); head.add(snout);
      for (const sx of [-0.18, 0.18]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.58, 6), jackalMat);
        ear.position.set(sx, 0.52, -0.04); ear.rotation.z = -sx * 0.35; head.add(ear);
      }
      const nemes = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 0.42, 8), goldMat); nemes.position.set(0, 0.05, -0.08); head.add(nemes);
    } else if (heroId === 'amaterasu') {
      // Long Flowing Dark Hair + Radiant Golden Sun Crown!
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), stdMat(0x18131d, 0.45, 0.1)); hair.position.y = 0.02; head.add(hair);
      const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), glowMat(0xffe052, 2.4, { side: THREE.DoubleSide }));
      sunDisc.position.set(0, 0.46, 0.12); head.add(sunDisc);
    } else if (heroId === 'guanyu') {
      // Emerald General Headscarf + Iconic Long Flowing Black Beard!
      const scarf = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), stdMat(0x166e3b, 0.55, 0.12)); scarf.position.y = 0.04; head.add(scarf);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.045, 8, 22), goldMat); goldBand.rotation.x = Math.PI / 2; goldBand.position.y = 0.18; head.add(goldBand);
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 8), stdMat(0x121318, 0.65, 0.08));
      beard.rotation.x = Math.PI; beard.position.set(0, -0.52, 0.22); head.add(beard);
    }

    for (let i = 0; i < 2; i++) {
      // Facing +Z: +X is true LEFT arm (rig.arms[0]), -X is true RIGHT weapon arm (rig.arms[1]) — exact match with 1P!
      const side = i === 0 ? 0.58 : -0.58;
      const armPivot = new THREE.Group(); armPivot.position.set(side, 1.72, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.65, 10), torsoMat); arm.position.y = -0.3;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), isMetallicArmor ? silverMat : skinMat); hand.position.y = -0.66;
      armPivot.add(arm, hand); body.add(armPivot); rig.arms.push(armPivot);
    }

    // Attach the EXACT SAME unified weapon models to 3P right & left hands!
    const weaponPivot = new THREE.Group(); weaponPivot.position.set(0, -0.62, 0.15);
    const leftWeaponPivot = new THREE.Group(); leftWeaponPivot.position.set(0, -0.62, 0.15);
    rig.arms[1].add(weaponPivot); rig.weapon = weaponPivot;
    rig.arms[0].add(leftWeaponPivot);

    const weapons3P = buildHeroWeapons(heroId);
    weaponPivot.add(weapons3P.right);
    leftWeaponPivot.add(weapons3P.left);
    if (weapons3P.spinPart) rig.extraSpin.push(weapons3P.spinPart);

    if (isPlayer) {
      const shieldMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.55, 1),
        new THREE.MeshStandardMaterial({ color: 0x6ef2ff, emissive: 0x3ac8ff, emissiveIntensity: 0.75, roughness: 0.15, transparent: true, opacity: 0.24 })
      );
      const shieldWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.58, 1), new THREE.MeshBasicMaterial({ color: 0xbef9ff, wireframe: true, transparent: true, opacity: 0.4 }));
      shieldMesh.add(shieldWire); shieldMesh.position.y = 1.45; shieldMesh.visible = false;
      root.add(shieldMesh); rig.shield = shieldMesh;
    }

    // ===== HERO-SPECIFIC 3D SPECIAL TRANSFORMATION RIGS (Key 2!) =====
    rig.specialGrp = null;
    rig.specialExtras = [];
    rig.hideBodyInSpecial = false;
    rig.mountOffsetY = 0;
    rig.specialScale = 1.0;

    if (heroId === 'nezha') {
      // NEZHA: THREE HEADS & SIX ARMS (三头六臂) — 4 Extra Blazing Arms w/ Weapons + 2 Flanking Spirit Heads!
      const sGrp = new THREE.Group();
      const extraArmMat = glowMat(0xff6b2b, 1.35);
      const spearShaft = stdMat(0xd9341a, 0.3, 0.55);
      const bladeMat = glowMat(0xffe066, 2.0);
      const configs = [
        { sx: 1, y: 1.98, z: -0.18, rz: 0.72, wep: 'spear' },
        { sx: -1, y: 1.98, z: -0.18, rz: -0.72, wep: 'ring' },
        { sx: 1, y: 1.44, z: -0.22, rz: 1.28, wep: 'sword' },
        { sx: -1, y: 1.44, z: -0.22, rz: -1.28, wep: 'spear' },
      ];
      for (const cf of configs) {
        const ap = new THREE.Group();
        ap.position.set(cf.sx * 0.52, cf.y, cf.z);
        ap.rotation.z = cf.rz;
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.78, 8), extraArmMat);
        limb.position.y = -0.35;
        const fist = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), goldMat);
        fist.position.y = -0.76;
        ap.add(limb, fist);
        if (cf.wep === 'spear') {
          const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.95, 6), spearShaft);
          sh.rotation.x = Math.PI / 2; sh.position.set(0, -0.76, 0.55);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 6), bladeMat);
          tip.rotation.x = Math.PI / 2; tip.position.set(0, -0.76, 1.62);
          ap.add(sh, tip);
        } else if (cf.wep === 'ring') {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 8, 20), bladeMat);
          ring.position.set(0, -0.76, 0.32);
          ap.add(ring);
        } else {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.45), bladeMat);
          sw.position.set(0, -0.76, 0.72);
          ap.add(sw);
        }
        sGrp.add(ap);
        rig.specialExtras.push(ap);
      }
      // Two glowing golden-fire Spirit Heads flanking Nezha's head (三头!)
      const spiritHeadMat = glowMat(0xff9c4a, 1.1, { transparent: true, opacity: 0.88 });
      for (const sx of [-0.52, 0.52]) {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), spiritHeadMat);
        sh.position.set(sx, 2.26, -0.05);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), stdMat(0x16141d, 0.5, 0.1));
        bun.position.set(sx * 1.25, 2.5, -0.05);
        sGrp.add(sh, bun);
      }
      const lotusHalo = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 8, 28), glowMat(0xff5224, 2.4));
      lotusHalo.position.set(0, 1.75, -0.55);
      sGrp.add(lotusHalo);
      rig.specialExtras.push(lotusHalo);
      sGrp.visible = false;
      body.add(sGrp);
      rig.specialGrp = sGrp;
    } else if (heroId === 'aobing') {
      // AO BING: TRUE 3D AZURE ICE DRAGON FORM (真龙化形 — Soaring 8-Segment Dragon!)
      const sGrp = new THREE.Group();
      const dScaleMat = stdMat(0x28b6f6, 0.25, 0.52, { emissive: 0x0f5e9c, emissiveIntensity: 0.55 });
      const dIceGlow = glowMat(0x9cf8ff, 2.4);
      // Sculpted Dragon Head + Snout + Branching Ice Antlers + Flowing Whiskers
      const dHead = new THREE.Group();
      dHead.position.set(0, 2.35, 1.85);
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.76, 1.45), dScaleMat);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.95), dScaleMat);
      snout.position.set(0, -0.1, 0.95);
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), dIceGlow);
        eye.position.set(sx * 0.44, 0.16, 0.45);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.15, 6), dIceGlow);
        horn.position.set(sx * 0.34, 0.75, -0.25); horn.rotation.x = -0.65; horn.rotation.z = -sx * 0.35;
        const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 1.35, 5), dIceGlow);
        whisker.position.set(sx * 0.65, -0.12, 1.15); whisker.rotation.z = sx * 1.15; whisker.rotation.y = sx * 0.4;
        dHead.add(eye, horn, whisker);
      }
      dHead.add(skull, snout);
      sGrp.add(dHead);
      rig.specialExtras.push(dHead);
      // 8 Undulating Scaled Dragon Body Segments + Dorsal Ice Fins!
      for (let i = 0; i < 8; i++) {
        const seg = new THREE.Group();
        const r = Math.max(0.24, 0.66 - i * 0.055);
        const core = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), i % 2 === 0 ? dScaleMat : stdMat(0x52dcff, 0.25, 0.45));
        core.scale.set(1, 0.9, 1.35);
        const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, r * 1.4, 5), dIceGlow);
        fin.position.y = r * 1.1; fin.rotation.x = -0.45;
        seg.add(core, fin);
        seg.position.set(0, 2.2 - i * 0.06, 0.75 - i * 0.88);
        sGrp.add(seg);
        rig.specialExtras.push(seg);
      }
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.hideBodyInSpecial = true;
    } else if (heroId === 'guanyu') {
      // GUAN YU: FIERY RED HARE WARHORSE (赤兔马)!
      const sGrp = new THREE.Group();
      const horseMat = stdMat(0xb81a14, 0.42, 0.2);
      const fireMane = glowMat(0xff6b22, 2.0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 2.15, 12), horseMat);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 1.45, 0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 1.05, 10), horseMat);
      neck.position.set(0, 2.05, 0.98); neck.rotation.x = 0.55;
      const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.92), horseMat);
      hHead.position.set(0, 2.48, 1.42); hHead.rotation.x = 0.28;
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.32), fireMane);
      mane.position.set(0, 2.22, 0.82); mane.rotation.x = 0.55;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 6), fireMane);
      tail.position.set(0, 1.42, -1.35); tail.rotation.x = -0.9;
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.95), goldMat);
      saddle.position.set(0, 1.98, -0.05);
      sGrp.add(barrel, neck, hHead, mane, tail, saddle);
      for (const [lx, lz] of [[-0.36, 0.72], [0.36, 0.72], [-0.36, -0.72], [0.36, -0.72]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 1.32, 8), horseMat);
        leg.position.set(lx, 0.68, lz);
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 8), fireMane);
        hoof.position.y = -0.62; leg.add(hoof);
        sGrp.add(leg);
        rig.specialExtras.push(leg);
      }
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.mountOffsetY = 1.15;
    } else if (heroId === 'yangjian') {
      // YANG JIAN: GIANT CELESTIAL AVATAR + CELESTIAL HOUND (哮天犬)!
      const sGrp = new THREE.Group();
      const hound = new THREE.Group();
      const hMat = glowMat(0xffe066, 1.6);
      const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 1.25), hMat);
      hBody.position.y = 0.65;
      const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.56), hMat);
      hHead.position.set(0, 0.88, 0.72);
      hound.add(hBody, hHead);
      hound.position.set(1.6, 0.2, 0.8);
      const eyeHalo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 8, 28), glowMat(0xffe670, 2.5));
      eyeHalo.position.set(0, 2.4, -0.4);
      sGrp.add(hound, eyeHalo);
      rig.specialExtras.push(hound, eyeHalo);
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.specialScale = 1.48;
    } else if (heroId === 'mulan') {
      // HUA MULAN: 6 ORBITING PHANTOM BLOSSOM SWORDS (花影万剑阵)!
      const sGrp = new THREE.Group();
      const swMat = glowMat(0xff7ab8, 2.2);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 1.65), swMat);
        sw.position.set(Math.cos(a) * 1.95, 1.55, Math.sin(a) * 1.95);
        sw.rotation.y = -a;
        sGrp.add(sw);
      }
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.specialExtras.push(sGrp);
    } else if (heroId === 'thor') {
      // THOR: GOD OF THUNDER ELECTRIC OVERDRIVE CLOAK!
      const sGrp = new THREE.Group();
      const boltMat = glowMat(0x6ef4ff, 2.8);
      for (let k = 0; k < 3; k++) {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(1.35 + k * 0.22, 0.055, 6, 20), boltMat);
        arc.position.y = 1.5; arc.rotation.x = k * 0.9; arc.rotation.y = k * 1.1;
        sGrp.add(arc); rig.specialExtras.push(arc);
      }
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
    } else if (heroId === 'arthur' || heroId === 'athena') {
      // KING ARTHUR (Golden Paladin Wings) / ATHENA (Golden Owl Wings + Aegis)!
      const sGrp = new THREE.Group();
      const wingMat = glowMat(heroId === 'arthur' ? 0xffe066 : 0xfff1a8, 2.1, { transparent: true, opacity: 0.88 });
      for (const sx of [-1, 1]) {
        const wing = new THREE.Group();
        wing.position.set(sx * 0.42, 1.78, -0.45);
        for (let f = 0; f < 4; f++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(1.45 - f * 0.18, 0.26, 0.06), wingMat);
          feather.position.set(sx * (0.78 - f * 0.06), 0.38 - f * 0.3, -0.15);
          feather.rotation.z = sx * (0.35 - f * 0.22);
          wing.add(feather);
        }
        sGrp.add(wing); rig.specialExtras.push(wing);
      }
      sGrp.visible = false;
      body.add(sGrp);
      rig.specialGrp = sGrp;
    } else if (heroId === 'zeus') {
      // ZEUS: LEVITATING GOLDEN-VIOLET STORMCLOUD!
      const sGrp = new THREE.Group();
      const clMat = stdMat(0x3a4878, 0.8, 0.1, { emissive: 0xffe052, emissiveIntensity: 0.42 });
      for (const [cx, cz, cr] of [[0, 0, 0.85], [-0.75, 0.2, 0.65], [0.75, 0.2, 0.65], [0, -0.65, 0.68], [0, 0.65, 0.62]]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), clMat);
        puff.scale.y = 0.55; puff.position.set(cx, 0.72, cz); sGrp.add(puff);
      }
      const lRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 8, 24), glowMat(0xffe652, 2.6));
      lRing.rotation.x = Math.PI / 2; lRing.position.y = 1.45;
      sGrp.add(lRing); rig.specialExtras.push(lRing);
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.mountOffsetY = 1.05;
    } else if (heroId === 'anubis') {
      // ANUBIS: JACKAL COLOSSUS OF DUAT (1.55x Giant + Turquoise Ankh Rings)!
      const sGrp = new THREE.Group();
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.08, 8, 28), glowMat(0x38f2c8, 2.6));
      r1.rotation.x = Math.PI / 2; r1.position.y = 0.35;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.07, 8, 24), glowMat(0xffe066, 2.4));
      r2.position.y = 2.6;
      sGrp.add(r1, r2); rig.specialExtras.push(r1, r2);
      sGrp.visible = false;
      root.add(sGrp);
      rig.specialGrp = sGrp;
      rig.specialScale = 1.55;
    } else if (heroId === 'amaterasu') {
      // AMATERASU: 8-RAY RISING SUN GODDESS WINGS!
      const sGrp = new THREE.Group();
      const rayMat = glowMat(0xffc938, 2.5);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.85, 5), rayMat);
        ray.position.set(Math.cos(a) * 1.45, 1.85 + Math.sin(a) * 1.45, -0.52);
        ray.rotation.z = a - Math.PI / 2;
        sGrp.add(ray);
      }
      sGrp.visible = false;
      body.add(sGrp);
      rig.specialGrp = sGrp;
      rig.specialExtras.push(sGrp);
    }

    enableShadows(root);
    return rig;
  }

  // ============================================================================
  // ALL 19 REALISTIC 3D ENEMY BUILDERS
  // ============================================================================
  function buildEnemyMesh(e) {
    const root = new THREE.Group();
    const rig = { root, parts: [], wings: [], segments: [], halo: null, statusRing: null, materials: [] };

    const mainMat = stdMat(e.color, 0.48, 0.22);
    const accentMat = stdMat(e.accent, 0.35, 0.35);
    const goldMat = stdMat(0xf5c443, 0.25, 0.85);
    const steelMat = stdMat(0xc4d0e0, 0.25, 0.85);
    const darkMat = stdMat(0x1b1e29, 0.65, 0.2);
    const eyeGlow = glowMat(0xfff08a, 2.0);
    rig.materials.push(mainMat);

    const v = e.visual || 'yaksha';
    const eShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), getContactShadowMat());
    eShadow.rotation.x = -Math.PI / 2; eShadow.position.y = 0.05;
    root.add(eShadow);
    const body = new THREE.Group();
    root.add(body);
    rig.body = body;

    if (v === 'yaksha') {
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.95, 10), mainMat);
      torso.position.y = 1.05;
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 10), stdMat(0xd62e22, 0.6, 0.05));
      sash.position.y = 0.68;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), mainMat);
      head.position.y = 1.78;
      for (const sx of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 4), accentMat);
        fin.position.set(sx * 0.36, 1.82, 0); fin.rotation.z = -sx * 1.1; body.add(fin);
      }
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 5), stdMat(0xff4a38, 0.5, 0.1));
      crest.position.set(0, 2.18, 0);
      const trid = new THREE.Group(); trid.position.set(0.55, 1.15, 0.45);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8), steelMat);
      pole.rotation.x = Math.PI / 2; pole.position.z = 0.45;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), steelMat);
      cross.position.z = 1.35;
      for (const px of [-0.22, 0, 0.22]) {
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42, 6), steelMat);
        prong.rotation.x = Math.PI / 2; prong.position.set(px, 0, 1.56); trid.add(prong);
      }
      trid.add(pole, cross); body.add(torso, sash, head, crest, trid);
      addEyes3D(body, 1.8, 0.32, 0.12, eyeGlow);
    } else if (v === 'crab') {
      const shellMat = stdMat(0xd93829, 0.26, 0.42); rig.materials.push(shellMat);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), shellMat);
      shell.scale.set(1.2, 0.62, 0.95); shell.position.y = 0.72; body.add(shell);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.95, 6), stdMat(0x9e1f15, 0.4, 0.2));
          leg.position.set(side * 1.15, 0.42, -0.45 + i * 0.45); leg.rotation.z = side * 0.85;
          body.add(leg); rig.parts.push(leg);
        }
        const claw = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), stdMat(0xff5a36, 0.28, 0.3));
        claw.scale.set(0.8, 0.75, 1.35); claw.position.set(side * 0.95, 0.75, 1.05);
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 6), shellMat);
        stalk.position.set(side * 0.35, 1.28, 0.55);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeGlow);
        eye.position.set(side * 0.35, 1.5, 0.55);
        body.add(claw, stalk, eye);
      }
    } else if (v === 'wraith') {
      const ghostMat = new THREE.MeshStandardMaterial({ color: 0x62d9ff, emissive: 0x1a78b8, emissiveIntensity: 0.75, roughness: 0.3, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
      rig.materials.push(ghostMat);
      const shroud = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.85, 14, 1, true), ghostMat);
      shroud.position.y = 1.3;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), ghostMat);
      head.position.y = 2.05; body.add(shroud, head);
      addEyes3D(body, 2.08, 0.36, 0.14, glowMat(0xffffff, 2.5));
    } else if (v === 'coral') {
      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), mainMat);
      torso.position.y = 1.15; body.add(torso);
      const coralMat = stdMat(0xff6da8, 0.55, 0.08, { emissive: 0x450d26, emissiveIntensity: 0.35 });
      for (const sx of [-1, 1]) {
        const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.95, 7), coralMat);
        c1.position.set(sx * 0.65, 2.2, 0); c1.rotation.z = -sx * 0.35;
        const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.55, 6), coralMat);
        c2.position.set(sx * 0.98, 2.42, 0.1); c2.rotation.z = -sx * 0.85;
        const claw = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), accentMat);
        claw.position.set(sx * 1.15, 0.95, 0.75);
        body.add(c1, c2, claw);
      }
      addEyes3D(body, 1.45, 0.98, 0.3, glowMat(0x88ffe8, 2.0));
    } else if (v === 'witch') {
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.65, 14), stdMat(0x412485, 0.65, 0.08));
      robe.position.y = 0.85;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), stdMat(0xdcd0f5, 0.6, 0.05));
      head.position.y = 1.75;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 16), stdMat(0x21104d, 0.6, 0.1));
      brim.position.y = 2.0;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.92, 12), stdMat(0x21104d, 0.6, 0.1));
      cone.position.set(0.04, 2.44, -0.04); cone.rotation.z = -0.15;
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.1, 8), stdMat(0x6e4e35, 0.8, 0.05));
      staff.position.set(0.62, 1.1, 0.3);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), glowMat(0xc780ff, 2.2));
      orb.position.set(0.62, 2.22, 0.3);
      body.add(robe, head, brim, cone, staff, orb);
      addEyes3D(body, 1.78, 0.3, 0.11, glowMat(0xff66e5, 2.0));
    } else if (v === 'imp') {
      const bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mainMat);
      bMesh.position.y = 0.9;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 7), glowMat(0xffae24, 1.9));
      flame.position.y = 1.62; body.add(bMesh, flame);
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 6), darkMat);
        horn.position.set(sx * 0.32, 1.48, 0.05); horn.rotation.z = -sx * 0.45;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 0.06), stdMat(0x7a1010, 0.6, 0.1));
        wing.position.set(sx * 0.72, 1.05, -0.25); wing.rotation.z = sx * 0.35;
        body.add(horn, wing); rig.wings.push({ mesh: wing, side: sx });
      }
      addEyes3D(body, 0.98, 0.52, 0.18, eyeGlow);
    } else if (v === 'pyro') {
      const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.85, 10), stdMat(0x241313, 0.75, 0.15, { emissive: 0x5c1804, emissiveIntensity: 0.45 }));
      cloak.position.y = 1.05;
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.68, 10), stdMat(0x1a0b0b, 0.7, 0.1));
      hood.position.y = 2.08; body.add(cloak, hood);
      const fireRing = new THREE.Group(); fireRing.position.y = 1.25;
      for (const sx of [-0.95, 0.95]) {
        const fb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), glowMat(0xff741c, 2.2));
        fb.position.x = sx; fireRing.add(fb);
      }
      body.add(fireRing); rig.halo = fireRing;
      addEyes3D(body, 1.86, 0.34, 0.12, glowMat(0xffe042, 2.4));
    } else if (v === 'minotaur') {
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 0.95), stdMat(0x6e1818, 0.5, 0.25));
      torso.position.y = 1.35;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), mainMat);
      head.position.set(0, 2.32, 0.1);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.55), stdMat(0x4d1410, 0.6, 0.1));
      snout.position.set(0, 2.15, 0.55);
      const noseRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), goldMat);
      noseRing.position.set(0, 2.05, 0.84);
      body.add(torso, head, snout, noseRing);
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.95, 8), stdMat(0xfff0c8, 0.35, 0.1));
        horn.position.set(sx * 0.68, 2.68, 0.1); horn.rotation.z = -sx * 0.72;
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), stdMat(0xb56d22, 0.3, 0.72));
        pauldron.position.set(sx * 0.85, 1.92, 0); body.add(horn, pauldron);
      }
      const axe = new THREE.Group(); axe.position.set(0.98, 1.35, 0.65);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), stdMat(0x6b3e1a, 0.7, 0.1));
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.08), steelMat);
      blade.position.y = 0.85; axe.add(handle, blade); axe.rotation.x = 0.55; body.add(axe);
      addEyes3D(body, 2.42, 0.58, 0.22, eyeGlow);
    } else if (v === 'tengu') {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 10), mainMat);
      torso.scale.set(0.9, 1.2, 0.85); torso.position.y = 1.25;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mainMat);
      head.position.y = 2.05;
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), goldMat);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.98, 0.45);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.26), stdMat(0xd9243c, 0.5, 0.1));
      cap.position.y = 2.44; body.add(torso, head, beak, cap);
      const wingMat = stdMat(0x1f2268, 0.45, 0.25, { emissive: 0x1a5c9e, emissiveIntensity: 0.45 });
      for (const sx of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 0.08), wingMat);
        wing.position.set(sx * 1.0, 1.55, -0.2); body.add(wing); rig.wings.push({ mesh: wing, side: sx });
      }
      addEyes3D(body, 2.1, 0.32, 0.15, glowMat(0x75f0ff, 2.2));
    } else if (v === 'golem') {
      const ironMat = stdMat(0x232738, 0.3, 0.85); rig.materials.push(ironMat);
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 1.05), ironMat); chest.position.y = 1.35;
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.82), ironMat); helm.position.y = 2.42;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.1), glowMat(0xffb822, 2.4)); visor.position.set(0, 2.42, 0.41);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), glowMat(0xffe066, 2.2)); core.position.set(0, 1.42, 0.55);
      body.add(chest, helm, visor, core);
      for (const sx of [-1.05, 1.05]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 0.5), ironMat);
        arm.position.set(sx, 1.2, 0.15); body.add(arm);
      }
    } else if (v === 'warlock') {
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.75, 12), stdMat(0x3a2080, 0.55, 0.12)); robe.position.y = 0.9;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), stdMat(0xefe4ff, 0.6, 0.05)); head.position.y = 1.85;
      const daoHat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), darkMat); daoHat.position.y = 2.28;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 6), goldMat); pin.rotation.z = Math.PI / 2; pin.position.y = 2.3;
      body.add(robe, head, daoHat, pin);
      const taliGroup = new THREE.Group(); taliGroup.position.y = 1.4;
      const tali = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.05), glowMat(0xffe666, 1.4)); tali.position.set(0.95, 0, 0);
      taliGroup.add(tali); body.add(taliGroup); rig.halo = taliGroup;
      addEyes3D(body, 1.88, 0.3, 0.11, glowMat(0x66f2ff, 2.2));
    } else if (v === 'void_general') {
      const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 1.55, 12), mainMat); armor.position.y = 1.25;
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), stdMat(0x2b0836, 0.3, 0.7)); helm.position.y = 2.35;
      for (const sx of [-1, 1]) {
        const plume = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.35, 6), glowMat(0xff70d9, 1.4));
        plume.position.set(sx * 0.58, 3.1, -0.15); plume.rotation.z = -sx * 0.68;
        const pad = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 6), stdMat(0x420b4d, 0.35, 0.65));
        pad.position.set(sx * 0.88, 1.92, 0); pad.rotation.z = -sx * 1.1; body.add(plume, pad);
      }
      const vHalo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 28), glowMat(0xff70d9, 1.6)); vHalo.position.set(0, 1.95, -0.55);
      const halberd = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.8, 8), steelMat);
      halberd.position.set(0.88, 1.55, 0.55); halberd.rotation.x = 0.65;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.34), glowMat(0xff70d9, 1.5)); blade.position.y = 1.25;
      halberd.add(blade); body.add(armor, helm, vHalo, halberd); rig.halo = vHalo;
      addEyes3D(body, 2.36, 0.43, 0.16, glowMat(0xffffff, 2.4));
    } else if (v === 'guard') {
      const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 1.25, 12), mainMat); armor.position.y = 1.1;
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), stdMat(0x871024, 0.3, 0.72)); helm.position.y = 1.98;
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), goldMat); crest.position.y = 2.45;
      const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.8, 8), goldMat);
      lance.rotation.x = Math.PI / 2; lance.position.set(0.62, 1.15, 1.05); body.add(armor, helm, crest, lance);
      addEyes3D(body, 2.0, 0.35, 0.13, eyeGlow);
    } else if (v === 'priest') {
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.8, 12), mainMat); robe.position.y = 0.92;
      const stole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4, 0.85), goldMat); stole.position.y = 0.95;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), stdMat(0xf5d6c0, 0.6, 0.05)); head.position.y = 1.92;
      const miter = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.78, 4), goldMat); miter.position.y = 2.48;
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 8), goldMat); staff.position.set(-0.68, 1.15, 0.35);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), glowMat(0xff5438, 2.2)); orb.position.set(-0.68, 2.3, 0.35);
      body.add(robe, stole, head, miter, staff, orb);
      addEyes3D(body, 1.94, 0.31, 0.11, glowMat(0xff4d6d, 2.2));
    } else if (v === 'boss_dragon') {
      const dragonHead = new THREE.Group(); dragonHead.position.y = 2.6;
      const skull = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 14), mainMat); skull.scale.set(1.05, 0.9, 1.25);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.35), mainMat); snout.position.set(0, -0.25, 1.3);
      dragonHead.add(skull, snout);
      const fangMat = stdMat(0xffffff, 0.25, 0.1);
      for (const side of [-1, 1]) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 6), fangMat);
        fang.rotation.x = Math.PI; fang.position.set(side * 0.42, -0.78, 1.65);
        const antler = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.95, 8), goldMat);
        antler.position.set(side * 0.85, 1.55, -0.35); antler.rotation.z = -side * 0.42; antler.rotation.x = -0.3;
        const branch = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 6), goldMat);
        branch.position.set(side * 1.35, 1.9, -0.45); branch.rotation.z = -side * 1.05;
        const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 2.4, 6), glowMat(0xffe066, 1.1));
        whisk.position.set(side * 1.55, -0.2, 1.5); whisk.rotation.z = Math.PI / 2 - side * 0.22;
        dragonHead.add(fang, antler, branch, whisk);
      }
      addEyes3D(dragonHead, 0.2, 1.28, 0.58, glowMat(0xffe052, 2.6));
      body.add(dragonHead);
      for (let s = 1; s <= 8; s++) {
        const sr = 1.25 * (1 - s * 0.085);
        const seg = new THREE.Mesh(new THREE.SphereGeometry(sr, 14, 12), s % 2 === 0 ? stdMat(0x8c0f38, 0.35, 0.45) : mainMat);
        seg.position.set(0, 2.1 - s * 0.12, -s * 0.95);
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(sr * 0.25, sr * 0.75, 5), goldMat);
        ridge.position.y = sr * 0.95; seg.add(ridge); body.add(seg); rig.segments.push(seg);
      }
    } else if (v === 'chaos_fiend') {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), mainMat); sphere.position.y = 1.2; body.add(sphere);
      for (const sx of [-1, 1]) {
        const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 6), glowMat(0x6effea, 1.6));
        h1.position.set(sx * 0.42, 1.9, 0); h1.rotation.z = -sx * 0.45;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.07), stdMat(0x280652, 0.5, 0.3));
        wing.position.set(sx * 0.95, 1.35, -0.2); body.add(h1, wing); rig.wings.push({ mesh: wing, side: sx });
      }
      addEyes3D(body, 1.25, 0.62, 0.22, glowMat(0x6effea, 2.4));
    } else if (v === 'chaos_weaver') {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), mainMat); core.position.y = 1.25;
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), stdMat(0xffffff, 0.2, 0.1)); sclera.position.set(0, 1.25, 0.55);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), glowMat(0xff38b8, 2.5)); pupil.position.set(0, 1.25, 0.92);
      body.add(core, sclera, pupil);
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 1.45, 6), glowMat(0xff70e0, 1.2));
          leg.position.set(side * 1.05, 0.72, i * 0.48); leg.rotation.z = side * 0.75; body.add(leg); rig.parts.push(leg);
        }
      }
    } else if (v === 'chaos_titan') {
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.75, 1.15), mainMat); torso.position.y = 1.5;
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), stdMat(0x16042b, 0.4, 0.5)); head.position.y = 2.75;
      const chestCrack = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), glowMat(0xff5c93, 2.2)); chestCrack.position.set(0, 1.55, 0.58);
      body.add(torso, head, chestCrack); addEyes3D(body, 2.78, 0.48, 0.2, glowMat(0xff5c93, 2.4));
    } else {
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 2.2, 14), mainMat); torso.position.y = 1.8;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 14), stdMat(0x22064a, 0.35, 0.6)); head.position.y = 3.45;
      const thirdEye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glowMat(0xffffff, 2.6)); thirdEye.position.set(0, 3.85, 0.78);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 10, 32), glowMat(0x75fffa, 1.9)); halo.position.set(0, 3.2, -0.75);
      for (const side of [-1, 1]) {
        const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.9, 8), glowMat(0xc478ff, 1.3));
        a1.position.set(side * 1.85, 2.6, 0.1); a1.rotation.z = -side * 0.95;
        const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.9, 8), glowMat(0xc478ff, 1.3));
        a2.position.set(side * 1.9, 1.55, 0.2); a2.rotation.z = -side * 1.4;
        body.add(a1, a2);
      }
      body.add(torso, head, thirdEye, halo); rig.halo = halo;
      addEyes3D(body, 3.42, 0.78, 0.32, glowMat(0x75fffa, 2.5));
    }

    const statusRing = new THREE.Mesh(
      new THREE.RingGeometry(e.radius * SCALE + 0.18, e.radius * SCALE + 0.36, 24),
      new THREE.MeshBasicMaterial({ color: 0x7ef4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    statusRing.rotation.x = -Math.PI / 2; statusRing.position.y = 0.14; statusRing.visible = false;
    root.add(statusRing); rig.statusRing = statusRing;

    enableShadows(root);
    return rig;
  }

  function addEyes3D(parent, y, z, xOff, mat) {
    for (const sx of [-xOff, xOff]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mat);
      eye.position.set(sx, y, z);
      parent.add(eye);
    }
  }

  // ============================================================================
  // MAIN 3D ENGINE CLASS (FIRST-PERSON + REALISTIC TERRAIN!)
  // ============================================================================
  class Engine3D {
    constructor() {
      this.container = document.getElementById('canvas3d');
      this.worldW = WORLD_W;
      this.worldH = WORLD_H;
      this.firstPerson = false; // DEFAULT TO BLACK MYTH OVER-THE-SHOULDER 3RD PERSON (V toggles 1P!)
      this.zoom = 1.0;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0b182c);
      this.scene.fog = new THREE.FogExp2(0x102238, 0.0056);

      // Cinematic Action FOV (58° Black Myth 3P Over-the-Shoulder, 72° First-Person)
      this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.12, 420);
      this.camera.rotation.order = 'YXZ';
      this.scene.add(this.camera);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.28;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.container.appendChild(this.renderer.domElement);

      // Bake Procedural HDR Twilight/Moonlit Sky Environment Map for True PBR Reflections!
      this.skyTex = createSkyEnvTexture();
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      pmrem.compileEquirectangularShader();
      this.scene.environment = pmrem.fromEquirectangular(this.skyTex).texture;
      pmrem.dispose();

      this.raycaster = new THREE.Raycaster();
      this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      this.ndc = new THREE.Vector2();

      this.playerRig = null;
      this.playerHeroId = null;
      this.fpView = null;
      this.fpHeroId = null;
      this.allyRig = null;
      this.allyHeroId = null;
      this.teammateRigs = new Map();
      this.pvpBotRigs = new Map();
      this.cloneRigs = new Map();
      this.enemyRigs = new Map();
      this.shrineHalo = null;
      this.currentMapId = 'east_sea';
      this.brazierFlames = [];
      this.brazierLights = [];
      this.oceanMesh = null;
      this.oceanGeo = null;
      this.oceanBasePos = null;
      this.waterNormal = null;
      this.grassMesh = null;
      this.grassBase = [];
      this.fireflies = null;
      this.fireflyBase = [];
      this.cloudGroup = null;
      this.prevAngle = 0;
      this.swayVel = 0;
      this.fpHeightCur = 0;

      this.vfxGroup = new THREE.Group();
      this.scene.add(this.vfxGroup);
      this.ultGroup = new THREE.Group();
      this.scene.add(this.ultGroup);

      this.particlePool = [];
      const ptGeo = new THREE.OctahedronGeometry(0.18, 0);
      for (let i = 0; i < 240; i++) {
        const m = new THREE.Mesh(ptGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        m.visible = false;
        this.scene.add(m);
        this.particlePool.push(m);
      }

      this.taijiTex = createTaijiTexture();
      this.snowTex = createSnowflakeTexture();

      this.buildLights();
      this.buildTerrainAndEnvironment();
      this.buildUltimateMeshes();

      window.addEventListener('resize', () => this.onResize());
      window.addEventListener('wheel', (e) => {
        if (!this.firstPerson) {
          this.zoom = Math.max(0.68, Math.min(1.45, this.zoom + e.deltaY * 0.0006));
        }
      }, { passive: true });
    }

    to3DX(wx) { return (wx - this.worldW / 2) * SCALE; }
    to3DZ(wy) { return (wy - this.worldH / 2) * SCALE; }
    getY(wx, wy) { return getTerrainHeight(wx, wy); }

    setFirstPerson(fp) {
      this.firstPerson = fp;
      this.camera.fov = fp ? 72 : 58;
      this.camera.updateProjectionMatrix();
    }

    screenToWorld2D(screenX, screenY, viewW, viewH) {
      this.ndc.x = (screenX / viewW) * 2 - 1;
      this.ndc.y = -(screenY / viewH) * 2 + 1;
      this.raycaster.setFromCamera(this.ndc, this.camera);
      const hit = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
        return { x: hit.x / SCALE + this.worldW / 2, y: hit.z / SCALE + this.worldH / 2 };
      }
      return null;
    }

    projectToScreen(wx, wy, heightAboveGround, viewW, viewH) {
      const worldPos = new THREE.Vector3(this.to3DX(wx), this.getY(wx, wy) + heightAboveGround, this.to3DZ(wy));
      // Reject points behind the camera in First Person!
      const camToPt = worldPos.clone().sub(this.camera.position);
      const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      if (camToPt.dot(camForward) <= 0.3) return null;

      worldPos.project(this.camera);
      if (worldPos.z > 1 || worldPos.z < -1) return null;
      return {
        x: (worldPos.x * 0.5 + 0.5) * viewW,
        y: (-worldPos.y * 0.5 + 0.5) * viewH,
      };
    }

    buildLights() {
      // Realistic 3-Point Atmospheric Moonlit + Coastal Bounce Lighting!
      const hemi = new THREE.HemisphereLight(0xa4cdf5, 0x26382b, 0.72);
      this.scene.add(hemi);
      this.hemiLight = hemi;

      // Primary crisp moonlight key light casting soft shadows across hills & characters
      const dir = new THREE.DirectionalLight(0xeef5ff, 1.48);
      dir.position.set(36, 62, 26);
      dir.castShadow = true;
      dir.shadow.mapSize.width = 2048;
      dir.shadow.mapSize.height = 2048;
      dir.shadow.camera.near = 8;
      dir.shadow.camera.far = 165;
      const d = 46;
      dir.shadow.camera.left = -d; dir.shadow.camera.right = d;
      dir.shadow.camera.top = d; dir.shadow.camera.bottom = -d;
      dir.shadow.bias = -0.0005;
      dir.shadow.normalBias = 0.04;
      this.scene.add(dir);
      this.scene.add(dir.target);
      this.sunLight = dir;

      // Warm mythic golden-amber rim light separating hero silhouettes dramatically!
      const rim = new THREE.DirectionalLight(0xffb454, 0.88);
      rim.position.set(-42, 22, -36);
      this.scene.add(rim);
      this.rimLight = rim;

      // Cool jade/ocean reflection bounce fill
      const bounce = new THREE.DirectionalLight(0x38d9c8, 0.38);
      bounce.position.set(10, -8, 40);
      this.scene.add(bounce);

      this.heroLight = new THREE.PointLight(0xff8a33, 2.7, 26, 1.45);
      this.scene.add(this.heroLight);
      this.allyLight = new THREE.PointLight(0x52e0ff, 2.0, 18, 1.5);
      this.scene.add(this.allyLight);
      this.ultLight = new THREE.PointLight(0xffffff, 0, 48, 1.3);
      this.scene.add(this.ultLight);
    }

    buildTerrainAndEnvironment() {
      const stoneMaps = createStoneBrickMaps();
      const barkNormal = createBarkNormalMap();

      // 0. FULL 3D ATMOSPHERIC SKY DOME + DRIFTING VOLUMETRIC CLOUDS + CRATERED MOON!
      this.skyDomeMat = new THREE.MeshBasicMaterial({ map: this.skyTex, side: THREE.BackSide, fog: false, depthWrite: false });
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(260, 40, 28),
        this.skyDomeMat
      );
      this.scene.add(skyDome);

      // Realistic Cratered Full Moon + Soft Volumetric Atmospheric Halo!
      const moonGroup = new THREE.Group();
      moonGroup.position.set(52, 74, -145);
      const moonSphere = new THREE.Mesh(
        new THREE.SphereGeometry(10.5, 32, 24),
        new THREE.MeshBasicMaterial({ map: createCrateredMoonTexture(), fog: false })
      );
      const moonHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createSoftGlowTexture('rgba(255,250,232,0.85)', 'rgba(170,215,255,0.28)'),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
        })
      );
      moonHalo.scale.set(68, 68, 1);
      moonGroup.add(moonSphere, moonHalo);
      this.scene.add(moonGroup);

      // Slowly Drifting High-Altitude Cloud Ring
      this.cloudGroup = new THREE.Group();
      const cloudTex = createSoftGlowTexture('rgba(195,220,248,0.26)', 'rgba(130,175,220,0.09)');
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + Math.sin(i * 3.1) * 0.2;
        const rad = 125 + (i % 4) * 24;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.72 }));
        sp.position.set(Math.cos(ang) * rad, 34 + (i % 5) * 7, Math.sin(ang) * rad);
        sp.scale.set(56 + (i % 3) * 20, 14 + (i % 2) * 6, 1);
        this.cloudGroup.add(sp);
      }
      this.scene.add(this.cloudGroup);

      // 1. SCULPTED 3D MULTI-BIOME COASTAL MOUNTAIN TERRAIN (TRUE PBR NORMAL + ROUGHNESS MAPS!)
      const terrainW = 112;
      const terrainD = 88;
      const segX = 124;
      const segZ = 96;
      const tGeo = new THREE.PlaneGeometry(terrainW, terrainD, segX, segZ);
      tGeo.rotateX(-Math.PI / 2);

      const pos = tGeo.attributes.position;
      const colors = [];
      const col = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const wx = vx / SCALE + this.worldW / 2;
        const wy = vz / SCALE + this.worldH / 2;
        const h = getTerrainHeight(wx, wy);
        pos.setY(i, h);

        // Estimate local slope for realistic rock exposure on steep hillsides!
        const hx = getTerrainHeight(wx + 12, wy);
        const hz = getTerrainHeight(wx, wy + 12);
        const slope = Math.hypot(hx - h, hz - h);

        const rCenter = Math.hypot(vx * 0.85, vz * 1.12);
        const n = (Math.sin(vx * 0.55) * Math.cos(vz * 0.55) + Math.sin(vx * 1.3 - vz * 1.1) * 0.5) * 0.032;
        const onPath = Math.abs(vx) < 3.4 && Math.abs(vz) < 23;

        if (rCenter < 10.6 || onPath) {
          // Carved Slate Courtyard & Ceremonial Stone Flagstone Path
          col.setRGB(0.24 + n, 0.27 + n, 0.33 + n);
        } else if (h < -0.6) {
          // Wet Dark Coastal Basalt & Tidepool Sand
          col.setRGB(0.14 + n, 0.16 + n, 0.21 + n);
        } else if (slope > 0.34 || h > 3.5) {
          // Exposed Steep Cliff Stone & Highland Granite
          col.setRGB(0.3 + n, 0.33 + n, 0.38 + n);
        } else if (h > 2.15) {
          // Mossy Highland Turf & Stone Mix
          col.setRGB(0.2 + n, 0.29 + n, 0.23 + n);
        } else {
          // Lush Moonlit Emerald Coastal Meadow!
          col.setRGB(0.13 + n, 0.29 + n, 0.18 + n);
        }
        colors.push(col.r, col.g, col.b);
      }

      tGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      tGeo.computeVertexNormals();

      const tPbr = createTerrainPBRMaps();
      const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        normalMap: tPbr.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: tPbr.roughnessMap,
        roughness: 0.86,
        metalness: 0.06,
        envMapIntensity: 0.55,
      });
      const terrainMesh = new THREE.Mesh(tGeo, terrainMat);
      terrainMesh.receiveShadow = true;
      this.scene.add(terrainMesh);
      this.terrainGeo = tGeo;

      // 1b. 2,200 GPU-INSTANCED SWAYING 3D GRASS BLADES across the Coastal Meadow!
      const bladeGeo = new THREE.ConeGeometry(0.085, 0.72, 3);
      bladeGeo.translate(0, 0.36, 0);
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0x3b784c, roughness: 0.82, metalness: 0.02, envMapIntensity: 0.45,
      });
      this.grassMat = bladeMat;
      const grassCoords = [];
      let seed = 1337;
      const sRand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      for (let i = 0; i < 3200 && grassCoords.length < 2200; i++) {
        const gx = (sRand() - 0.5) * 78;
        const gz = (sRand() - 0.5) * 56;
        const rc = Math.hypot(gx * 0.85, gz * 1.12);
        if (rc < 11.2 || rc > 31.5 || (Math.abs(gx) < 3.8 && Math.abs(gz) < 23)) continue;
        const wx = gx / SCALE + this.worldW / 2;
        const wy = gz / SCALE + this.worldH / 2;
        const gy = getTerrainHeight(wx, wy);
        if (gy < -0.15 || gy > 3.1) continue;
        grassCoords.push({ x: gx, y: gy - 0.06, z: gz, rotY: sRand() * Math.PI * 2, sY: 0.65 + sRand() * 0.95, phase: sRand() * Math.PI * 2 });
      }
      this.grassBase = grassCoords;
      this.grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCoords.length);
      this.grassMesh.receiveShadow = true;
      const dummy = new THREE.Object3D();
      const gCol = new THREE.Color();
      for (let i = 0; i < grassCoords.length; i++) {
        const g = grassCoords[i];
        dummy.position.set(g.x, g.y, g.z);
        dummy.rotation.set(0, g.rotY, 0);
        dummy.scale.set(1, g.sY, 1);
        dummy.updateMatrix();
        this.grassMesh.setMatrixAt(i, dummy.matrix);
        gCol.setHSL(0.36 + (sRand() - 0.5) * 0.06, 0.42, 0.24 + sRand() * 0.14);
        this.grassMesh.setColorAt(i, gCol);
      }
      this.grassMesh.instanceMatrix.needsUpdate = true;
      if (this.grassMesh.instanceColor) this.grassMesh.instanceColor.needsUpdate = true;
      this.scene.add(this.grassMesh);

      // 2. Central Carved Stone Lotus Altar Medallion nestled flush into the Sanctuary!
      const altarDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(9.6, 10.2, 0.34, 48),
        new THREE.MeshStandardMaterial({
          map: createAltarTexture(),
          normalMap: stoneMaps.normalMap,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughness: 0.48,
          metalness: 0.22,
          envMapIntensity: 0.9,
        })
      );
      const centerY = getTerrainHeight(this.worldW / 2, this.worldH / 2);
      altarDisc.position.set(0, centerY - 0.05, 0);
      altarDisc.receiveShadow = true;
      this.scene.add(altarDisc);

      // Carved Stone Steps & Outer Ring Coping around the Altar
      const altarRim = new THREE.Mesh(
        new THREE.TorusGeometry(9.85, 0.22, 10, 48),
        new THREE.MeshStandardMaterial({ map: stoneMaps.map, normalMap: stoneMaps.normalMap, roughness: 0.65, metalness: 0.15 })
      );
      altarRim.rotation.x = Math.PI / 2;
      altarRim.position.set(0, centerY + 0.14, 0);
      altarRim.receiveShadow = true; altarRim.castShadow = true;
      this.scene.add(altarRim);

      // 2b. Black Myth: Wukong Keeper's Shrine (土地庙) with Golden Incense Glow!
      const shrineX = -11.6, shrineZ = -10.8;
      const shrineY = getTerrainHeight(shrineX / SCALE + this.worldW / 2, shrineZ / SCALE + this.worldH / 2);
      const shrineGrp = new THREE.Group();
      shrineGrp.position.set(shrineX, shrineY, shrineZ);
      shrineGrp.rotation.y = 0.78;
      const shBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.8), stdMat(0x3a3e48, 0.78, 0.12));
      shBase.position.y = 0.65;
      const shBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 1.35), stdMat(0x2c303a, 0.75, 0.15));
      shBody.position.y = 2.2;
      const shRoof = new THREE.Mesh(new THREE.ConeGeometry(1.95, 1.1, 4), stdMat(0x1f364a, 0.45, 0.3));
      shRoof.position.y = 3.65; shRoof.rotation.y = Math.PI / 4;
      const shGold = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.16), glowMat(0xffc94d, 2.2));
      shGold.position.set(0, 2.15, 0.68);
      const shBurner = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 12), stdMat(0xb58632, 0.35, 0.75));
      shBurner.position.set(0, 1.48, 0.92);
      const shHalo = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.045, 8, 32), glowMat(0xffd252, 2.4, { transparent: true, opacity: 0.7 }));
      shHalo.rotation.x = Math.PI / 2; shHalo.position.y = 0.25;
      this.shrineHalo = shHalo;
      const shLight = new THREE.PointLight(0xffb838, 3.2, 18, 1.4);
      shLight.position.set(0, 2.6, 1.2);
      shrineGrp.add(shBase, shBody, shRoof, shGold, shBurner, shHalo, shLight);
      this.scene.add(shrineGrp);

      // 3. Detailed Ancient Curved-Eave Chinese Stone Gateways (牌坊) + Hanging Lanterns!
      const gateStoneMat = new THREE.MeshStandardMaterial({
        map: stoneMaps.map, normalMap: stoneMaps.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.68, metalness: 0.12,
      });
      const lacquerMat = stdMat(0x8e1b1b, 0.36, 0.22);
      const tileRoofMat = stdMat(0x1f364a, 0.42, 0.32);
      const goldTrim = stdMat(0xe5b449, 0.24, 0.88);
      const lanternGlow = glowMat(0xffaa44, 2.2);

      for (const gz of [-21, 21]) {
        const gy = getTerrainHeight(this.worldW / 2, gz / SCALE + this.worldH / 2);
        const gate = new THREE.Group();
        gate.position.set(0, gy, gz);
        for (const gx of [-4.4, 4.4]) {
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), gateStoneMat);
          plinth.position.set(gx, 0.55, 0);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 7.4, 14), lacquerMat);
          pillar.position.set(gx, 4.2, 0);
          const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 16), goldTrim);
          collar.rotation.x = Math.PI / 2; collar.position.set(gx, 7.2, 0);
          // Warm glowing hanging paper lantern on each gate pillar!
          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), lanternGlow);
          lantern.scale.set(0.85, 1.18, 0.85);
          lantern.position.set(gx * 0.72, 5.75, 0);
          gate.add(plinth, pillar, collar, lantern);
        }
        const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.65, 0.9), gateStoneMat);
        lowerBeam.position.y = 6.35;
        const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.75, 1.05), lacquerMat);
        upperBeam.position.y = 7.35;
        // Curved multi-tiered pagoda roof eaves!
        const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.48, 2.35), tileRoofMat);
        mainRoof.position.y = 8.0;
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 0.55), goldTrim);
        ridge.position.y = 8.42;
        for (const sx of [-1, 1]) {
          const eave = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 2.45), tileRoofMat);
          eave.position.set(sx * 6.8, 8.32, 0);
          eave.rotation.z = sx * 0.34;
          gate.add(eave);
        }
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 1.25), goldTrim);
        plaque.position.y = 7.05;
        gate.add(lowerBeam, upperBeam, mainRoof, ridge, plaque);
        enableShadows(gate);
        this.scene.add(gate);
      }

      // Stone Path Lantern Posts lining the Sanctuary Approach
      for (const [lx, lz] of [[-4.8, -14], [4.8, -14], [-4.8, 14], [4.8, 14]]) {
        const ly = getTerrainHeight(lx / SCALE + this.worldW / 2, lz / SCALE + this.worldH / 2);
        const post = new THREE.Group();
        post.position.set(lx, ly, lz);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.9, 8), gateStoneMat); base.position.y = 0.95;
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), glowMat(0xffc266, 2.0)); lamp.position.y = 2.15;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 4), gateStoneMat); cap.position.y = 2.6; cap.rotation.y = Math.PI / 4;
        post.add(base, lamp, cap);
        enableShadows(post);
        this.scene.add(post);
      }

      // 4. Realistic Bark-Textured Pine Trees, Cherry-Blossom Spirit Trees & Organic Displaced Boulders!
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x4d3423, normalMap: barkNormal, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.9, metalness: 0.03,
      });
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b4a36, roughness: 0.84, metalness: 0.03, envMapIntensity: 0.55 });
      const pineDarkMat = new THREE.MeshStandardMaterial({ color: 0x123828, roughness: 0.88, metalness: 0.02 });
      const blossomMat = new THREE.MeshStandardMaterial({
        color: 0xeb84b4, roughness: 0.7, metalness: 0.04, emissive: 0x47122a, emissiveIntensity: 0.28,
      });

      const treeSpots = [
        [-28, -17], [-34, -8], [-31, 12], [-25, 20], [-14, 22], [15, 22], [27, 19],
        [33, 9], [35, -6], [29, -18], [16, -22], [-16, -22], [-37, 2], [37, -14],
        [-22, -13], [22, -12], [-23, 13], [24, 14],
      ];
      for (let i = 0; i < treeSpots.length; i++) {
        const [tx, tz] = treeSpots[i];
        const ty = getTerrainHeight(tx / SCALE + this.worldW / 2, tz / SCALE + this.worldH / 2);
        const tree = new THREE.Group();
        tree.position.set(tx, ty - 0.15, tz);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.5, 3.6, 10), trunkMat);
        trunk.position.y = 1.75;
        trunk.rotation.z = Math.sin(i * 2.3) * 0.07;
        tree.add(trunk);

        if (i % 4 === 0) {
          // Multi-Branch Glowing Spirit Cherry-Blossom Tree!
          for (const [bx, bz, ang] of [[-0.5, 0.2, 0.45], [0.55, -0.25, -0.42]]) {
            const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.9, 7), trunkMat);
            branch.position.set(bx, 3.1, bz); branch.rotation.z = ang;
            tree.add(branch);
          }
          for (const [ox, oy, oz, r] of [[0, 4.4, 0, 2.0], [-1.3, 3.7, 0.6, 1.45], [1.3, 3.8, -0.5, 1.5], [0.2, 3.5, 1.2, 1.25]]) {
            const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), blossomMat);
            canopy.scale.set(1.15, 0.72, 1.1);
            canopy.position.set(ox, oy, oz);
            tree.add(canopy);
          }
        } else {
          // Dense 4-Tier Realistic Mountain Pine Tree!
          const tiers = [[2.35, 2.6, 3.0, pineDarkMat], [1.9, 2.3, 4.3, pineMat], [1.4, 2.1, 5.5, pineMat], [0.88, 1.7, 6.5, pineDarkMat]];
          for (const [rad, ht, yy, mat] of tiers) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 10), mat);
            cone.position.y = yy;
            cone.rotation.y = yy;
            tree.add(cone);
          }
        }
        const sc = 0.86 + (i % 3) * 0.24;
        tree.scale.set(sc, sc, sc);
        enableShadows(tree);
        this.scene.add(tree);
      }

      // Organic Noise-Displaced Mossy Coastal Boulders!
      const rockMat = new THREE.MeshStandardMaterial({
        color: 0x3b4454,
        normalMap: tPbr.normalMap,
        normalScale: new THREE.Vector2(1.3, 1.3),
        roughness: 0.88,
        metalness: 0.08,
      });
      this.rockMat = rockMat;
      const rockSpots = [
        [-18, -14, 1.6], [19, -15, 1.8], [-20, 16, 1.7], [21, 15, 1.5],
        [-31, -2, 2.2], [32, 3, 2.1], [-10, -19, 1.4], [11, 19, 1.5],
        [-28, 17, 1.9], [28, -15, 2.0], [-14, 8, 1.1], [15, -7, 1.2],
      ];
      for (const [rx, rz, rr] of rockSpots) {
        const ry = getTerrainHeight(rx / SCALE + this.worldW / 2, rz / SCALE + this.worldH / 2);
        const rGeo = new THREE.IcosahedronGeometry(rr, 2);
        const rp = rGeo.attributes.position;
        for (let vi = 0; vi < rp.count; vi++) {
          const px = rp.getX(vi), py = rp.getY(vi), pz = rp.getZ(vi);
          const disp = 1 + Math.sin(px * 2.4 + rx) * Math.cos(pz * 2.2 + rz) * 0.18 + Math.sin(py * 3.1) * 0.1;
          rp.setXYZ(vi, px * disp * 1.22, py * disp * 0.68, pz * disp * 1.05);
        }
        rGeo.computeVertexNormals();
        const boulder = new THREE.Mesh(rGeo, rockMat);
        boulder.position.set(rx, ry + rr * 0.22, rz);
        boulder.rotation.set(rx * 0.15, rz * 0.4, 0.12);
        boulder.castShadow = true; boulder.receiveShadow = true;
        this.scene.add(boulder);
      }

      // 5. 4 Carved Bronze Elemental Braziers with Volumetric Flame Halos!
      const bronzeMat = stdMat(0x2f2b26, 0.36, 0.78);
      const fireHaloTex = createSoftGlowTexture('rgba(255,220,140,0.9)', 'rgba(255,105,30,0.32)');
      const iceHaloTex = createSoftGlowTexture('rgba(220,252,255,0.9)', 'rgba(55,215,255,0.32)');
      const corners = [
        [-16, -11, true], [16, -11, false], [-16, 11, false], [16, 11, true],
      ];
      for (const [bx, bz, isFire] of corners) {
        const by = getTerrainHeight(bx / SCALE + this.worldW / 2, bz / SCALE + this.worldH / 2);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.5, 12), gateStoneMat);
        ped.position.set(bx, by + 0.25, bz);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.52, 1.15, 14), bronzeMat);
        bowl.position.set(bx, by + 1.05, bz); bowl.castShadow = true;
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.09, 8, 18), goldTrim);
        rimRing.rotation.x = Math.PI / 2; rimRing.position.set(bx, by + 1.62, bz);
        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), glowMat(isFire ? 0xff7b2e : 0x52ebff, 2.6));
        flame.position.set(bx, by + 2.05, bz);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: isFire ? fireHaloTex : iceHaloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        halo.position.set(bx, by + 2.2, bz); halo.scale.set(4.6, 4.6, 1);
        const light = new THREE.PointLight(isFire ? 0xff8033 : 0x52ebff, 3.0, 26, 1.45);
        light.position.set(bx, by + 3.6, bz);
        this.scene.add(ped, bowl, rimRing, flame, halo, light);
        this.brazierFlames.push(flame);
        this.brazierLights.push(light);
      }

      // 6. Vast Physically Glossy Animated Wave Ocean with Moon Reflections & Shoreline Mist!
      this.waterNormal = createWaterNormalTexture();
      this.oceanGeo = new THREE.PlaneGeometry(420, 420, 64, 64);
      this.oceanGeo.rotateX(-Math.PI / 2);
      this.oceanBasePos = new Float32Array(this.oceanGeo.attributes.position.array);
      const oceanMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b2c4a,
        normalMap: this.waterNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.11,
        metalness: 0.35,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.75,
      });
      this.oceanMat = oceanMat;
      this.oceanMesh = new THREE.Mesh(this.oceanGeo, oceanMat);
      this.oceanMesh.position.y = -3.35;
      this.oceanMesh.receiveShadow = true;
      this.scene.add(this.oceanMesh);

      // Subtle White Sea-Foam / Coastal Mist Ring hugging the Island Cliffs!
      this.foamMat = new THREE.MeshBasicMaterial({ color: 0x9edbff, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
      const foamRing = new THREE.Mesh(
        new THREE.RingGeometry(36, 44, 64),
        this.foamMat
      );
      foamRing.rotation.x = -Math.PI / 2;
      foamRing.position.y = -3.15;
      this.scene.add(foamRing);

      // 7. Sculpted Multi-Ridge Distant 3D Mountain Silhouettes on Horizon!
      const mtnMat = new THREE.MeshStandardMaterial({
        color: 0x162942, roughness: 0.92, metalness: 0.05, normalMap: tPbr.normalMap, normalScale: new THREE.Vector2(0.8, 0.8),
      });
      this.mtnMat = mtnMat;
      const peaks = [
        [-88, -72, 28, 52], [-42, -96, 34, 68], [16, -98, 30, 60], [76, -80, 28, 54],
        [-102, 10, 26, 46], [102, 16, 28, 50], [-80, 78, 30, 46], [84, 74, 32, 50],
        [-12, 96, 32, 44], [46, 90, 26, 42],
      ];
      for (const [mx, mz, mr, mh] of peaks) {
        const mGeo = new THREE.ConeGeometry(mr, mh, 14, 6);
        const mp = mGeo.attributes.position;
        for (let vi = 0; vi < mp.count; vi++) {
          const px = mp.getX(vi), py = mp.getY(vi), pz = mp.getZ(vi);
          const ridge = 1 + Math.sin(Math.atan2(pz, px) * 3 + mx) * 0.22 + Math.cos(py * 0.2 + mz) * 0.1;
          mp.setXYZ(vi, px * ridge, py, pz * ridge);
        }
        mGeo.computeVertexNormals();
        const peak = new THREE.Mesh(mGeo, mtnMat);
        peak.position.set(mx, mh * 0.42 - 4.5, mz);
        this.scene.add(peak);
      }

      // 8. Atmospheric Starfield + Drifting 3D Spirit Fireflies & Blossom Petals across the Valley!
      const starVerts = [];
      for (let i = 0; i < 650; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.44;
        const r = 215;
        starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) + 12, r * Math.sin(phi) * Math.sin(theta));
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
      this.scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe8f4ff, size: 1.05, transparent: true, opacity: 0.85, fog: false })));

      const ffVerts = [];
      this.fireflyBase = [];
      for (let i = 0; i < 120; i++) {
        const fx = (Math.random() - 0.5) * 76;
        const fz = (Math.random() - 0.5) * 54;
        const fy = getTerrainHeight(fx / SCALE + this.worldW / 2, fz / SCALE + this.worldH / 2) + 0.8 + Math.random() * 4.5;
        this.fireflyBase.push({ x: fx, y: fy, z: fz, phase: Math.random() * Math.PI * 2, spd: 0.6 + Math.random() * 1.1 });
        ffVerts.push(fx, fy, fz);
      }
      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.Float32BufferAttribute(ffVerts, 3));
      this.fireflies = new THREE.Points(
        ffGeo,
        new THREE.PointsMaterial({
          map: createSoftGlowTexture('rgba(255,245,180,1)', 'rgba(130,240,255,0.45)'),
          size: 0.95, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85,
        })
      );
      this.scene.add(this.fireflies);
    }

    buildUltimateMeshes() {
      this.ultTaiji = new THREE.Group();
      const taijiFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(32, 32),
        new THREE.MeshBasicMaterial({ map: this.taijiTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      taijiFloor.rotation.x = -Math.PI / 2; taijiFloor.position.y = 0.65;
      const fireSpiral = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.25, 10, 48), glowMat(0xff622e, 2.2));
      fireSpiral.rotation.x = Math.PI / 2; fireSpiral.position.y = 2.0;
      const iceSpiral = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.22, 10, 48), glowMat(0x5eeeff, 2.2));
      iceSpiral.rotation.x = Math.PI / 2; iceSpiral.position.y = 2.8;
      this.ultTaiji.add(taijiFloor, fireSpiral, iceSpiral);
      this.ultTaiji.visible = false;
      this.ultGroup.add(this.ultTaiji);

      this.ultFrost = new THREE.Group();
      const snowFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.MeshBasicMaterial({ map: this.snowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      snowFloor.rotation.x = -Math.PI / 2; snowFloor.position.y = 0.65;
      this.ultFrost.add(snowFloor);
      this.frostDragons = [];
      for (let d = 0; d < 2; d++) {
        const segs = [];
        for (let s = 0; s < 16; s++) {
          const rad = s === 0 ? 0.85 : 0.72 * (1 - s / 19);
          const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), glowMat(s % 2 === 0 ? 0x62f0ff : 0x1a9be8, 1.6));
          this.ultFrost.add(m); segs.push(m);
        }
        this.frostDragons.push(segs);
      }
      this.ultFrost.visible = false;
      this.ultGroup.add(this.ultFrost);

      // 3. Yang Jian: THIRD EYE CELESTIAL SKY BEAM!
      this.ultCelestial = new THREE.Group();
      this.celestialHalo = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.18, 10, 36), glowMat(0xffe066, 2.5));
      this.celestialHalo.position.set(0, 2.2, 3.0);
      this.celestialBeam = new THREE.Group();
      const cOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(3.0, 3.0, 44, 18, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x5ceeff, transparent: true, opacity: 0.52, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      cOuter.rotation.x = Math.PI / 2; cOuter.position.z = 24;
      const cCore = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.3, 44, 14),
        new THREE.MeshBasicMaterial({ color: 0xfff8cc, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      cCore.rotation.x = Math.PI / 2; cCore.position.z = 24;
      this.celestialBeam.add(cOuter, cCore); this.celestialBeam.position.y = 2.2;
      this.ultCelestial.add(this.celestialHalo, this.celestialBeam);
      this.ultCelestial.visible = false;
      this.ultGroup.add(this.ultCelestial);

      // 4. King Arthur: EXCALIBUR GOLDEN PILLAR & SWORD-LIGHT CONE!
      this.ultExcalibur = new THREE.Group();
      const exCone = new THREE.Mesh(
        new THREE.ConeGeometry(15, 36, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffe052, transparent: true, opacity: 0.38, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      exCone.rotation.x = -Math.PI / 2; exCone.position.set(0, 2.2, 18);
      const exPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 2.4, 28, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff4b8, transparent: true, opacity: 0.65, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      exPillar.position.set(0, 14, 2.2);
      this.ultExcalibur.add(exCone, exPillar);
      this.excaliburRings = [];
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(4.5, 0.32, 10, 32),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfff5b8 : 0x4ca8ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending })
        );
        ring.position.y = 2.2; this.ultExcalibur.add(ring); this.excaliburRings.push(ring);
      }
      this.ultExcalibur.visible = false;
      this.ultGroup.add(this.ultExcalibur);

      // 5. Sun Wukong: GIANT 22m Spinning Golden Ruyi Jingu Bang!
      this.ultSage = new THREE.Group();
      this.giantStaff = new THREE.Group();
      this.giantStaff.position.y = 2.0;
      const gShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 22, 14), stdMat(0xd92218, 0.3, 0.45, { emissive: 0x660a04, emissiveIntensity: 0.5 }));
      gShaft.rotation.z = Math.PI / 2;
      const gEnd1 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 3.6, 14), glowMat(0xffe052, 1.5));
      gEnd1.rotation.z = Math.PI / 2; gEnd1.position.x = 9.5;
      const gEnd2 = gEnd1.clone(); gEnd2.position.x = -9.5;
      const sweepDisc = new THREE.Mesh(
        new THREE.RingGeometry(8.5, 11.4, 36),
        new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.36, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      sweepDisc.rotation.x = -Math.PI / 2;
      this.giantStaff.add(gShaft, gEnd1, gEnd2, sweepDisc);
      this.ultSage.add(this.giantStaff);
      this.ultSage.visible = false;
      this.ultGroup.add(this.ultSage);

      // 6. Hua Mulan: BLOSSOM SWORD STORM (3 Orbiting 3D Blossom Sword-Wheels!)
      this.ultBlossom = new THREE.Group();
      this.blossomWheels = [];
      for (let k = 0; k < 3; k++) {
        const bw = new THREE.Group();
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.1), glowMat(0xff78a8, 2.2));
        bw.add(core);
        for (let b = 0; b < 4; b++) {
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(3.8, 0.14, 0.72),
            new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0xffa6c9 : 0xfff0f5, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
          );
          blade.rotation.y = (b * Math.PI) / 2;
          blade.position.set(Math.cos((b * Math.PI) / 2) * 1.9, 0, -Math.sin((b * Math.PI) / 2) * 1.9);
          bw.add(blade);
        }
        bw.position.y = 2.1; this.ultBlossom.add(bw); this.blossomWheels.push(bw);
      }
      this.ultBlossom.visible = false;
      this.ultGroup.add(this.ultBlossom);

      // 7. Thor: RAGNAROK THUNDERCLOUD VORTEX OVERHEAD!
      this.ultRagnarok = new THREE.Group();
      this.stormClouds = new THREE.Group();
      this.stormClouds.position.y = 11;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cloud = new THREE.Mesh(
          new THREE.DodecahedronGeometry(3.8, 1),
          stdMat(0x1c2842, 0.85, 0.1, { emissive: 0x1b6699, emissiveIntensity: 0.65 })
        );
        cloud.scale.y = 0.45;
        cloud.position.set(Math.cos(a) * 10, Math.sin(i) * 0.8, Math.sin(a) * 10);
        this.stormClouds.add(cloud);
      }
      const stormRing = new THREE.Mesh(new THREE.TorusGeometry(13, 0.35, 10, 40), glowMat(0x66efff, 2.2));
      stormRing.rotation.x = Math.PI / 2; stormRing.position.y = 1.6;
      this.ultRagnarok.add(this.stormClouds, stormRing);
      this.ultRagnarok.visible = false;
      this.ultGroup.add(this.ultRagnarok);

      // 8. Zeus: WRATH OF OLYMPUS (Twin Golden Thunder-Rings + 8 Radiating Lightning Pillars!)
      this.ultOlympus = new THREE.Group();
      const oRing1 = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.32, 10, 44), glowMat(0xffe652, 2.5));
      oRing1.rotation.x = Math.PI / 2; oRing1.position.y = 2.4;
      const oRing2 = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.25, 10, 36), glowMat(0x88f4ff, 2.4));
      oRing2.rotation.x = Math.PI / 2; oRing2.position.y = 4.2;
      this.ultOlympus.add(oRing1, oRing2);
      this.olympusPillars = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const pil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.42, 22, 6),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe852 : 0x88f4ff, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
        );
        pil.position.set(Math.cos(a) * 11.5, 11, Math.sin(a) * 11.5);
        this.ultOlympus.add(pil);
        this.olympusPillars.push(pil);
      }
      this.ultOlympus.visible = false;
      this.ultGroup.add(this.ultOlympus);

      // 9. Athena: SANCTUARY OF ATHENA (Translucent Golden Geodesic Aegis Dome + 6 Parthenon Light Pillars!)
      this.ultAthena = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(14.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffe485, wireframe: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
      );
      const domeShell = new THREE.Mesh(
        new THREE.SphereGeometry(14.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      this.ultAthena.add(dome, domeShell);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 10, 10), glowMat(0xfff1b0, 1.8, { transparent: true, opacity: 0.72 }));
        col.position.set(Math.cos(a) * 11, 5, Math.sin(a) * 11);
        this.ultAthena.add(col);
      }
      this.ultAthena.visible = false;
      this.ultGroup.add(this.ultAthena);

      // 10. Anubis: PYRAMID OF THE UNDERWORLD (Colossal Golden-Obsidian Pyramid + Turquoise Soul Rings!)
      this.ultAnubis = new THREE.Group();
      const pyrWire = new THREE.Mesh(
        new THREE.ConeGeometry(16, 19, 4),
        new THREE.MeshBasicMaterial({ color: 0xffe066, wireframe: true, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      pyrWire.position.y = 9.5;
      const pyrCore = new THREE.Mesh(
        new THREE.ConeGeometry(15.2, 18.2, 4),
        new THREE.MeshBasicMaterial({ color: 0x168a78, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      pyrCore.position.y = 9.1;
      const soulRing = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.32, 10, 40), glowMat(0x38f2c8, 2.4));
      soulRing.rotation.x = Math.PI / 2; soulRing.position.y = 1.6;
      this.ultAnubis.add(pyrWire, pyrCore, soulRing);
      this.ultAnubis.visible = false;
      this.ultGroup.add(this.ultAnubis);

      // 11. Amaterasu: RISING SUN SUPERNOVA (Blazing Overhead 3D Sun Sphere + Twin Corona Rings!)
      this.ultAmaterasu = new THREE.Group();
      const sunBall = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 18), glowMat(0xffe052, 3.0));
      sunBall.position.y = 11.5;
      const corona1 = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.26, 10, 36), glowMat(0xff8424, 2.5));
      corona1.position.y = 11.5;
      const corona2 = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.22, 10, 40), glowMat(0xfff2a8, 2.4));
      corona2.position.y = 11.5; corona2.rotation.x = Math.PI / 2;
      const sunFloor = new THREE.Mesh(
        new THREE.RingGeometry(2.5, 16, 40),
        new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      sunFloor.rotation.x = -Math.PI / 2; sunFloor.position.y = 0.55;
      this.ultAmaterasu.add(sunBall, corona1, corona2, sunFloor);
      this.amaterasuCoronas = [corona1, corona2];
      this.ultAmaterasu.visible = false;
      this.ultGroup.add(this.ultAmaterasu);

      // 12. Guan Yu: GREEN DRAGON MANIFEST (Colossal Coiling Emerald Jade Dragon + Crescent Slash Disc!)
      this.ultGuanYu = new THREE.Group();
      this.jadeDragonSegs = [];
      for (let s = 0; s < 20; s++) {
        const rad = s === 0 ? 1.15 : 0.92 * (1 - s / 23);
        const seg = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), glowMat(s % 2 === 0 ? 0x38f294 : 0x169c56, 2.0));
        this.ultGuanYu.add(seg);
        this.jadeDragonSegs.push(seg);
      }
      const jadeDisc = new THREE.Mesh(
        new THREE.RingGeometry(8.5, 14.2, 36),
        new THREE.MeshBasicMaterial({ color: 0x42f59b, side: THREE.DoubleSide, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      jadeDisc.rotation.x = -Math.PI / 2; jadeDisc.position.y = 1.8;
      this.ultGuanYu.add(jadeDisc);
      this.ultGuanYu.visible = false;
      this.ultGroup.add(this.ultGuanYu);
    }

    clearGroup(grp) {
      while (grp.children.length > 0) {
        const ch = grp.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) {
          if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
          else ch.material.dispose();
        }
      }
    }

    syncAndRender(game) {
      const time = game.time;

      // 1. Animate Realistic Ocean Swells, Normal Ripples, Clouds, Fireflies & Braziers!
      if (this.waterNormal) {
        this.waterNormal.offset.x = time * 0.036;
        this.waterNormal.offset.y = time * 0.022;
      }
      if (this.oceanGeo && this.oceanBasePos) {
        const posAttr = this.oceanGeo.attributes.position;
        const base = this.oceanBasePos;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = base[i * 3];
          const bz = base[i * 3 + 2];
          const waveY = Math.sin(bx * 0.08 + time * 1.45) * 0.34 + Math.cos(bz * 0.09 - time * 1.15) * 0.28;
          posAttr.setY(i, waveY);
        }
        posAttr.needsUpdate = true;
      }
      if (this.cloudGroup) {
        this.cloudGroup.rotation.y = time * 0.008;
      }
      if (this.fireflies && this.fireflyBase.length > 0) {
        const fPos = this.fireflies.geometry.attributes.position;
        for (let i = 0; i < this.fireflyBase.length; i++) {
          const fb = this.fireflyBase[i];
          fPos.setXYZ(
            i,
            fb.x + Math.sin(time * fb.spd + fb.phase) * 1.2,
            fb.y + Math.sin(time * fb.spd * 1.3 + fb.phase) * 0.55,
            fb.z + Math.cos(time * fb.spd * 0.8 + fb.phase) * 1.2
          );
        }
        fPos.needsUpdate = true;
      }
      for (let i = 0; i < this.brazierFlames.length; i++) {
        const fl = this.brazierFlames[i];
        const pulse = 0.85 + Math.sin(time * 9.5 + i * 2.1) * 0.24;
        fl.scale.set(pulse, pulse * 1.4, pulse);
        fl.rotation.y = time * 3.2 + i;
        this.brazierLights[i].intensity = 2.6 + Math.sin(time * 12 + i) * 0.65;
      }
      // Keep directional moon shadow frustum crisp around the player (or spectated killer)!
      const focusEnt = (game.spectating && game.spectateTarget) ? game.spectateTarget : game.player;
      if (this.sunLight && focusEnt) {
        const px3 = this.to3DX(focusEnt.x);
        const pz3 = this.to3DZ(focusEnt.y);
        this.sunLight.position.set(px3 + 36, 62, pz3 + 26);
        this.sunLight.target.position.set(px3, 0, pz3);
        this.sunLight.target.updateMatrixWorld();
      }

      // 2. Sync Camera: FIRST-PERSON vs BLACK MYTH OVER-THE-SHOULDER 3P vs SPECTATOR vs TITLE ORBIT!
      if (this.shrineHalo) {
        this.shrineHalo.rotation.z = time * 0.9;
        this.shrineHalo.position.y = 0.3 + Math.sin(time * 2.4) * 0.12;
      }
      const inBattle = game.player && game.mode !== 'lang' && game.mode !== 'charselect';
      const camEnt = (game.spectating && game.spectateTarget) ? game.spectateTarget : game.player;
      if (inBattle && this.firstPerson && camEnt) {
        const p = camEnt;
        const px = this.to3DX(p.x);
        const pz = this.to3DZ(p.y);
        const py = this.getY(p.x, p.y) + (p.jumpZ || 0);
        const spd = Math.hypot(p.vx || 0, p.vy || 0);
        const inSpec1P = (p.specialTimer || 0) > 0;
        const targetBoost = (inSpec1P && this.fpView && this.fpHeroId === p.heroId)
          ? (this.fpView.fpHeightBoost || 0)
          : (inSpec1P ? (p.heroId === 'guanyu' ? 1.48 : p.heroId === 'aobing' ? 1.35 : p.heroId === 'yangjian' ? 1.55 : p.heroId === 'anubis' ? 1.75 : p.heroId === 'zeus' ? 1.45 : p.heroId === 'amaterasu' ? 0.95 : 0) : 0);
        this.fpHeightCur += (targetBoost - this.fpHeightCur) * 0.14;
        const gallop = (inSpec1P && p.heroId === 'guanyu' && spd > 25) ? Math.abs(Math.sin(time * 16)) * 0.22 : 0;
        const walkBob = gallop || (spd > 25 ? Math.sin(time * 14) * 0.11 : Math.sin(time * 2.5) * 0.025);
        const shX = game.spectating ? 0 : game.shakeX * 0.022;
        const shY = game.spectating ? 0 : game.shakeY * 0.022;

        // Eye-level First-Person Camera (with real mounted/giant/flying height differences during Specials!)
        this.camera.position.set(px + shX, py + 2.28 + this.fpHeightCur + walkBob + shY, pz);
        this.camera.rotation.y = -Math.PI / 2 - (p.angle || 0);
        this.camera.rotation.x = game.spectating ? -0.06 : (game.fpPitch || 0);
        this.camera.rotation.z = 0;
      } else if (inBattle && camEnt) {
        // BLACK MYTH: WUKONG Cinematic 3rd-Person Action Camera (Dynamic Wide Framing for Specials & Ultimates!)
        const p = camEnt;
        const px = this.to3DX(p.x);
        const pz = this.to3DZ(p.y);
        const py = this.getY(p.x, p.y);
        const ang = p.angle || 0;
        const inSpecial = (p.specialTimer || 0) > 0;
        const inUlt = !game.spectating && game.ultActive > 0;
        const showcase = !game.spectating ? Math.max(0, Math.min(1, (p.specialShowcaseTimer || 0) / 1.35)) : 0;

        // During the first 1.35s of triggering Special (2) or Ult (Q/E), sweep camera to a heroic flank angle so you SEE the full transformation!
        const sweepAngle = ang + Math.sin(showcase * Math.PI) * 0.72;
        const fx = Math.cos(sweepAngle);
        const fz = Math.sin(sweepAngle);
        const rx = -fz; // right-shoulder vector
        const rz = fx;

        const actionPull = inUlt ? 1.52 : (inSpecial || showcase > 0.01) ? 1.38 : ((p.jumpZ || 0) > 0.25 ? 1.26 : 1.0);
        const z = this.zoom * (game.spectating ? 1.15 : actionPull);
        const distBack = 10.6 * z;
        const pitchOff = game.spectating ? 0.14 : Math.max(-0.52, Math.min(0.92, -(game.fpPitch || -0.06) * 2.2));
        const camH = Math.max(2.4, ((inSpecial || inUlt) ? 5.2 : 4.5 + pitchOff * 2.6) * z);
        const shoulderRight = (inSpecial || inUlt || showcase > 0.01) ? 2.15 : 1.15;
        const shX = game.spectating ? 0 : game.shakeX * 0.032;
        const shY = game.spectating ? 0 : game.shakeY * 0.026;

        const targetCamX = px - fx * distBack + rx * shoulderRight + shX;
        const targetCamZ = pz - fz * distBack + rz * shoulderRight;
        const terrainUnderCam = this.getY(targetCamX / SCALE + this.worldW / 2, targetCamZ / SCALE + this.worldH / 2);
        const targetCamY = Math.max(py + camH, terrainUnderCam + 2.0) + shY;

        this.camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.2);
        const lookAhead = (inSpecial || inUlt || showcase > 0.01) ? 1.8 : 4.2;
        const lookH = (inSpecial || inUlt) ? 2.35 : 2.05;
        this.camera.lookAt(
          px + Math.cos(ang) * lookAhead + rx * 0.25,
          py + lookH + (p.jumpZ || 0) * 0.55 - pitchOff * 0.85,
          pz + Math.sin(ang) * lookAhead + rz * 0.25
        );
      } else {
        // Cinematic Orbit over the 3D Moonlit Mountain & Sea Terrain on Title/Hero Select!
        const a = time * 0.14;
        this.camera.position.set(Math.cos(a) * 38, 22, Math.sin(a) * 38);
        this.camera.lookAt(0, 2.5, 0);
      }

      // 3. Sync Player 3D Rig & First-Person Hands/Weapon Viewmodel!
      if (game.player && !game.spectating && game.player.hp > 0) {
        if (!this.playerRig || this.playerHeroId !== game.player.heroId) {
          if (this.playerRig) this.scene.remove(this.playerRig.root);
          this.playerRig = buildHeroMesh(game.player.heroId, true);
          this.playerHeroId = game.player.heroId;
          this.scene.add(this.playerRig.root);
        }
        if (!this.fpView || this.fpHeroId !== game.player.heroId) {
          if (this.fpView) this.camera.remove(this.fpView.root);
          this.fpView = buildFPViewmodel(game.player.heroId);
          this.fpHeroId = game.player.heroId;
          this.camera.add(this.fpView.root);
        }

        if (inBattle && this.firstPerson) {
          this.playerRig.root.visible = false;
          this.fpView.root.visible = true;
          this.animateFPViewmodel(game.player, time);
        } else {
          this.fpView.root.visible = false;
          this.updateHeroRig(this.playerRig, game.player, true, time);
        }

        const py = this.getY(game.player.x, game.player.y);
        this.heroLight.color.set(game.player.color);
        this.heroLight.position.set(this.to3DX(game.player.x), py + 3.4, this.to3DZ(game.player.y));
        this.heroLight.intensity = (game.player.specialTimer > 0 || game.ultActive > 0) ? 4.2 : 2.1;
      } else {
        if (this.playerRig) this.playerRig.root.visible = false;
        if (this.fpView) this.fpView.root.visible = false;
        if (game.spectating && game.spectateTarget) {
          const sy = this.getY(game.spectateTarget.x, game.spectateTarget.y);
          this.heroLight.color.set(game.spectateTarget.color || '#ffe066');
          this.heroLight.position.set(this.to3DX(game.spectateTarget.x), sy + 3.2, this.to3DZ(game.spectateTarget.y));
          this.heroLight.intensity = 2.0;
        } else {
          this.heroLight.intensity = 0;
        }
      }

      // 4. Sync AI Partner 3D Rig on Terrain!
      if (game.ally) {
        if (!this.allyRig || this.allyHeroId !== game.ally.heroId) {
          if (this.allyRig) this.scene.remove(this.allyRig.root);
          this.allyRig = buildHeroMesh(game.ally.heroId, false);
          this.allyHeroId = game.ally.heroId;
          this.scene.add(this.allyRig.root);
        }
        this.updateHeroRig(this.allyRig, game.ally, false, time);
        const ay = this.getY(game.ally.x, game.ally.y);
        this.allyLight.color.set(game.ally.color);
        this.allyLight.position.set(this.to3DX(game.ally.x), ay + 3.0, this.to3DZ(game.ally.y));
        this.allyLight.intensity = 1.6;
      } else if (this.allyRig) {
        this.allyRig.root.visible = false;
        this.allyLight.intensity = 0;
      }

      // 4b. Sync Remote Human Players (FFA Rivals in Free-For-All, Emerald Teammates in Co-op!)
      const activeTeamIds = new Set();
      const specId = (game.spectating && game.spectateTarget) ? game.spectateTarget.id : null;
      if (game.remotePlayers && game.remotePlayers.length > 0 && inBattle) {
        for (const tm of game.remotePlayers) {
          if (!tm || !tm.id || tm.hp <= 0) continue;
          activeTeamIds.add(tm.id);
          const isSpec = specId && specId === tm.id;
          const ringColor = isSpec
            ? 0xffe066
            : (game.gameMode === 'pvp' ? 0xff7b38 : 0x52ffb8);
          let rig = this.teammateRigs.get(tm.id);
          if (!rig || rig.heroId !== tm.heroId || rig.ringColor !== ringColor) {
            if (rig) this.scene.remove(rig.root);
            rig = buildHeroMesh(tm.heroId || 'thor', false);
            rig.heroId = tm.heroId || 'thor';
            rig.ringColor = ringColor;
            const teamRing = new THREE.Mesh(
              new THREE.RingGeometry(0.95, 1.34, 28),
              new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
            );
            teamRing.rotation.x = -Math.PI / 2;
            teamRing.position.y = 0.09;
            rig.root.add(teamRing);
            this.scene.add(rig.root);
            this.teammateRigs.set(tm.id, rig);
          }
          this.updateHeroRig(rig, tm, false, time);
          if (isSpec && this.firstPerson) rig.root.visible = false;
        }
      }
      for (const [tid, trig] of this.teammateRigs.entries()) {
        if (!activeTeamIds.has(tid)) {
          this.scene.remove(trig.root);
          this.teammateRigs.delete(tid);
        }
      }

      // 4c. Sync Free-For-All AI Legendary Warriors in Full 3D!
      const activeBotIds = new Set();
      if (game.pvpBots && game.pvpBots.length > 0 && inBattle) {
        for (const bot of game.pvpBots) {
          if (!bot || bot.hp <= 0) continue;
          activeBotIds.add(bot.id);
          const isSpec = specId && specId === bot.id;
          const bCol = isSpec ? 0xffe066 : 0xff5236;
          let rig = this.pvpBotRigs.get(bot.id);
          if (!rig || rig.heroId !== bot.heroId || rig.ringColor !== bCol) {
            if (rig) this.scene.remove(rig.root);
            rig = buildHeroMesh(bot.heroId || 'nezha', false);
            rig.heroId = bot.heroId || 'nezha';
            rig.ringColor = bCol;
            const bRing = new THREE.Mesh(
              new THREE.RingGeometry(0.92, 1.26, 24),
              new THREE.MeshBasicMaterial({ color: bCol, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
            );
            bRing.rotation.x = -Math.PI / 2;
            bRing.position.y = 0.08;
            rig.root.add(bRing);
            this.scene.add(rig.root);
            this.pvpBotRigs.set(bot.id, rig);
          }
          this.updateHeroRig(rig, bot, false, time);
          if (isSpec && this.firstPerson) rig.root.visible = false;
        }
      }
      for (const [bid, brig] of this.pvpBotRigs.entries()) {
        if (!activeBotIds.has(bid)) {
          this.scene.remove(brig.root);
          this.pvpBotRigs.delete(bid);
        }
      }

      // 4d. Sync Black Myth "A Pluck of Many" (身外身法) Golden Shadow Clones in Full 3D!
      const activeCloneIds = new Set();
      if (game.clones && game.clones.length > 0 && inBattle) {
        for (const cl of game.clones) {
          if (!cl || cl.life <= 0) continue;
          activeCloneIds.add(cl.id);
          const ringHex = cl.ringHex || 0xffd252;
          let rig = this.cloneRigs.get(cl.id);
          if (!rig || rig.heroId !== cl.heroId || rig.ringHex !== ringHex) {
            if (rig) this.scene.remove(rig.root);
            rig = buildHeroMesh(cl.heroId || 'wukong', false);
            rig.heroId = cl.heroId || 'wukong';
            rig.ringHex = ringHex;
            const goldRing = new THREE.Mesh(
              new THREE.RingGeometry(0.75, 1.16, 24),
              new THREE.MeshBasicMaterial({ color: ringHex, transparent: true, opacity: 0.84, side: THREE.DoubleSide })
            );
            goldRing.rotation.x = -Math.PI / 2;
            goldRing.position.y = 0.08;
            rig.root.add(goldRing);
            this.scene.add(rig.root);
            this.cloneRigs.set(cl.id, rig);
          }
          this.updateHeroRig(rig, cl, false, time);
          if (cl.spinAngle) rig.root.rotation.y += cl.spinAngle;
        }
      }
      for (const [cid, crig] of this.cloneRigs.entries()) {
        if (!activeCloneIds.has(cid)) {
          this.scene.remove(crig.root);
          this.cloneRigs.delete(cid);
        }
      }

      // 5. Sync 3D Enemies on Terrain!
      const aliveIds = new Set();
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        aliveIds.add(e.id);
        let rig = this.enemyRigs.get(e.id);
        if (!rig) {
          rig = buildEnemyMesh(e);
          this.scene.add(rig.root);
          this.enemyRigs.set(e.id, rig);
        }
        this.updateEnemyRig(rig, e, game.player, time);
      }
      for (const [id, rig] of this.enemyRigs.entries()) {
        if (!aliveIds.has(id)) {
          this.scene.remove(rig.root);
          this.enemyRigs.delete(id);
        }
      }

      // 6. Dynamic VFX & Particles grounded on Terrain!
      this.renderDynamicVFX(game);
      for (let i = 0; i < this.particlePool.length; i++) {
        const mesh = this.particlePool[i];
        const pt = game.particles[i];
        if (pt && pt.life > 0) {
          const a = Math.max(0.01, pt.life / pt.maxLife);
          const py = this.getY(pt.x, pt.y);
          mesh.visible = true;
          mesh.position.set(this.to3DX(pt.x), py + 0.9 + (1 - a) * 2.2, this.to3DZ(pt.y));
          const s = pt.size * 0.24 * a;
          mesh.scale.set(s, s, s);
          mesh.rotation.x += 0.2; mesh.rotation.y += 0.25;
          mesh.material.color.set(pt.color);
          mesh.material.opacity = a;
        } else {
          mesh.visible = false;
        }
      }

      this.syncUltimates(game);
      this.renderer.render(this.scene, this.camera);
    }

    animateFPViewmodel(p, time) {
      const spd = Math.hypot(p.vx, p.vy);
      // Inertial weapon sway when turning camera for realistic First-Person weight!
      let dAng = p.angle - this.prevAngle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      this.prevAngle = p.angle;
      this.swayVel = this.swayVel * 0.82 + Math.max(-0.14, Math.min(0.14, dAng * 1.6)) * 0.18;

      const bobX = (spd > 25 ? Math.cos(time * 7) * 0.042 : 0) - this.swayVel * 0.65;
      const bobY = (spd > 25 ? Math.abs(Math.sin(time * 7)) * 0.042 : Math.sin(time * 2.2) * 0.011);
      const sw = p.swingAnim > 0 ? Math.sin((p.swingAnim / 0.22) * Math.PI) : 0;
      const dir = p.swingDir || 1;

      this.fpView.root.position.set(bobX, -bobY, 0);
      this.fpView.root.rotation.z = this.swayVel * 0.45;
      // Right hand dramatic melee slash / thrust / punch forward!
      this.fpView.rightHand.position.set(0.52 - sw * 0.34 * dir, -0.44 + sw * 0.17, -0.82 - sw * 0.48);
      this.fpView.rightHand.rotation.set(-sw * 0.68, sw * 0.88 * dir, sw * 0.48 * dir);
      // Left hand counter-balances
      this.fpView.leftHand.position.set(-0.54 + sw * 0.12, -0.48 - sw * 0.05, -0.85 + sw * 0.09);
      if (this.fpView.spinPart) {
        this.fpView.spinPart.rotation.y = time * 6;
        this.fpView.spinPart.rotation.z = time * 4;
      }

      // Animate Hero-Specific 1ST-PERSON Special Viewmodels (Guan Yu Red Hare Head, Nezha 6 Arms, Ao Bing Dragon, etc.!)
      const inSpec = (p.specialTimer || 0) > 0;
      const hideHands = inSpec && this.fpView.hideHandsInSpecial;
      this.fpView.rightHand.visible = !hideHands;
      this.fpView.leftHand.visible = !hideHands;
      if (this.fpView.specialGrp) {
        this.fpView.specialGrp.visible = inSpec;
        if (inSpec) {
          const ex = this.fpView.specialExtras;
          if (p.heroId === 'guanyu' && ex[0]) {
            const gBob = spd > 25 ? Math.sin(time * 16) * 0.08 : Math.sin(time * 3) * 0.02;
            ex[0].position.y = -0.82 + gBob;
            ex[0].rotation.x = spd > 25 ? Math.sin(time * 16) * 0.09 : 0;
            ex[0].rotation.y = -this.swayVel * 1.1;
          } else if (p.heroId === 'nezha') {
            for (let k = 0; k < ex.length; k++) {
              const side = k % 2 === 0 ? -1 : 1;
              const thrust = sw > 0 ? sw * 0.42 : Math.sin(time * 10 + k * 1.6) * 0.1;
              ex[k].position.z = (k < 2 ? -0.92 : -0.86) - thrust;
              ex[k].rotation.x = sw > 0 ? -sw * 0.45 : Math.sin(time * 9 + k) * 0.14;
              ex[k].rotation.y = side * (sw * 0.35);
            }
          } else if (p.heroId === 'aobing') {
            if (ex[0]) ex[0].rotation.z = 1.15 + Math.sin(time * 9) * 0.25;
            if (ex[1]) ex[1].rotation.z = -1.15 - Math.sin(time * 9) * 0.25;
            if (ex[2]) {
              ex[2].position.y = -0.52 + Math.sin(time * 5.5) * 0.05;
              ex[2].rotation.x = sw > 0 ? 0.18 * sw : 0;
            }
          } else if (p.heroId === 'yangjian' && ex[0]) {
            ex[0].position.y = -0.45 + Math.abs(Math.sin(time * 9)) * 0.16;
            ex[0].position.z = -1.25 - Math.sin(time * 4.5) * 0.22;
          } else if (p.heroId === 'mulan' && ex[0]) {
            ex[0].rotation.z = time * 4.6;
          } else if (p.heroId === 'thor') {
            for (let k = 0; k < ex.length; k++) {
              ex[k].rotation.x = time * (8 + k * 3);
              ex[k].rotation.y = -time * (7 + k * 2);
            }
          } else if (p.heroId === 'arthur' || p.heroId === 'athena') {
            for (let k = 0; k < 2 && k < ex.length; k++) {
              ex[k].rotation.y = (k === 0 ? 1 : -1) * (0.18 + Math.sin(time * 6) * 0.14);
            }
            if (ex[2]) ex[2].rotation.z = time * 1.4;
          } else if (p.heroId === 'zeus') {
            if (ex[0]) ex[0].position.y = -0.78 + Math.sin(time * 4) * 0.05;
            if (ex[1]) ex[1].position.y = 0.2 + Math.sin(time * 8) * 0.08;
            if (ex[2]) ex[2].position.y = 0.2 + Math.cos(time * 8) * 0.08;
          } else if (p.heroId === 'anubis') {
            if (ex[0]) ex[0].rotation.z = time * 2.2;
            if (ex[1]) ex[1].rotation.z = -time * 2.8;
          } else if (p.heroId === 'amaterasu' && ex[0]) {
            ex[0].rotation.z = time * 1.4;
          }
        }
      }
    }

    updateHeroRig(rig, ent, isPlayer, time) {
      rig.root.visible = true;
      const gy = this.getY(ent.x, ent.y);
      rig.root.position.set(this.to3DX(ent.x), gy + (ent.jumpZ || 0), this.to3DZ(ent.y));
      rig.root.rotation.y = Math.PI / 2 - ent.angle;
      rig.body.rotation.x = ent.heavyTilt || 0;

      const spd = Math.hypot(ent.vx, ent.vy);
      const stride = spd > 25 ? Math.sin(time * 15) * 0.65 : 0;
      if (rig.legs.length >= 2) {
        rig.legs[0].rotation.x = stride;
        rig.legs[1].rotation.x = -stride;
      }
      const sw = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.24) * Math.PI) : 0;
      if (rig.arms.length >= 2) {
        rig.arms[0].rotation.x = -stride * 0.6;
        rig.arms[1].rotation.x = sw > 0 ? -1.45 * sw : stride * 0.6;
        rig.arms[1].rotation.y = sw > 0 ? (ent.swingDir || 1) * 1.1 * sw : 0;
      }
      rig.body.position.y = Math.abs(Math.sin(ent.bobPhase)) * (spd > 25 ? 0.14 : 0.05);
      for (const w of rig.wheels) w.rotation.x = ent.wheelRot;
      for (const sp of rig.extraSpin) sp.rotation.y = time * 5;
      if (rig.ribbon) rig.ribbon.rotation.x = 0.25 + Math.sin(time * 9) * 0.16 + Math.min(0.45, spd * 0.0012);
      if (isPlayer && rig.shield) {
        rig.shield.visible = ent.shield > 0;
        if (ent.shield > 0) rig.shield.rotation.y = time * 1.4;
      }
      const inSpec = (ent.specialTimer || 0) > 0;
      // Never flicker hero invisible during Special Transformations or Ultimates so you see the full 3D form clearly!
      if (isPlayer) {
        const allowFlicker = !inSpec && ent.iFrames > 0 && ent.iFrames < 0.9;
        rig.body.visible = !(allowFlicker && Math.floor(time * 22) % 2 === 0);
      }

      // Animate Hero-Specific 3D Special Transformation Forms (Key 2: Nezha 6 Arms, Ao Bing Dragon, etc.!)
      if (rig.specialGrp) {
        rig.specialGrp.visible = inSpec;
        if (inSpec) {
          if (rig.hideBodyInSpecial) rig.body.visible = false;
          if (rig.mountOffsetY > 0) rig.body.position.y += rig.mountOffsetY;
          rig.body.scale.setScalar(rig.specialScale || 1.0);
          if (ent.heroId === 'nezha') {
            for (let k = 0; k < 4 && k < rig.specialExtras.length; k++) {
              const swBoost = sw > 0 ? -1.1 * sw : 0;
              rig.specialExtras[k].rotation.x = Math.sin(time * 16 + k * 1.6) * 0.85 - 0.35 + swBoost;
            }
            if (rig.specialExtras[4]) rig.specialExtras[4].rotation.z = time * 4.5;
          } else if (ent.heroId === 'aobing') {
            if (rig.specialExtras[0]) {
              rig.specialExtras[0].position.y = 2.45 + Math.sin(time * 6) * 0.22;
              rig.specialExtras[0].rotation.x = sw > 0 ? 0.35 * sw : 0;
            }
            for (let s = 1; s < rig.specialExtras.length; s++) {
              const seg = rig.specialExtras[s];
              seg.position.x = Math.sin(time * 7.8 - s * 0.65) * (0.38 + s * 0.1);
              seg.position.y = 2.3 + Math.cos(time * 5.4 - s * 0.5) * 0.26;
            }
          } else if (ent.heroId === 'guanyu') {
            for (let l = 0; l < rig.specialExtras.length; l++) {
              rig.specialExtras[l].rotation.x = Math.sin(time * 18 + (l % 2) * Math.PI) * 0.58;
            }
          } else if (ent.heroId === 'mulan') {
            rig.specialGrp.rotation.y = time * 7.5;
          } else if (ent.heroId === 'thor') {
            for (let k = 0; k < rig.specialExtras.length; k++) {
              rig.specialExtras[k].rotation.x = time * (5 + k * 2);
              rig.specialExtras[k].rotation.y = -time * (4 + k * 1.8);
            }
          } else if (ent.heroId === 'yangjian') {
            if (rig.specialExtras[0]) {
              const ha = time * 3.8;
              rig.specialExtras[0].position.set(Math.cos(ha) * 1.9, 0.2 + Math.abs(Math.sin(time * 10)) * 0.45, Math.sin(ha) * 1.9);
              rig.specialExtras[0].rotation.y = -ha;
            }
            if (rig.specialExtras[1]) rig.specialExtras[1].rotation.z = time * 3.2;
          } else if (ent.heroId === 'arthur' || ent.heroId === 'athena') {
            for (let k = 0; k < rig.specialExtras.length; k++) {
              rig.specialExtras[k].rotation.y = (k === 0 ? 1 : -1) * (0.25 + Math.sin(time * 7) * 0.24);
            }
          } else if (ent.heroId === 'zeus' || ent.heroId === 'anubis') {
            for (const ex of rig.specialExtras) ex.rotation.z = time * 3.6;
          } else if (ent.heroId === 'amaterasu') {
            rig.specialGrp.rotation.z = time * 1.6;
          }
        } else {
          rig.body.scale.setScalar(1.0);
        }
      }
    }

    updateEnemyRig(rig, e, player, time) {
      const gy = this.getY(e.x, e.y);
      rig.root.position.set(this.to3DX(e.x), gy, this.to3DZ(e.y));
      if (player) {
        const ang = Math.atan2(player.y - e.y, player.x - e.x);
        rig.root.rotation.y = Math.PI / 2 - ang;
      }
      rig.body.position.y = Math.sin(e.animPhase) * 0.14;
      for (const w of rig.wings) w.mesh.rotation.z = w.side * (0.25 + Math.sin(time * 16 + e.animPhase) * 0.45);
      for (let i = 0; i < rig.parts.length; i++) rig.parts[i].rotation.x = Math.sin(time * 12 + i + e.animPhase) * 0.35;
      for (let s = 0; s < rig.segments.length; s++) rig.segments[s].position.x = Math.sin(time * 5 + s * 0.8) * (0.65 + s * 0.12);
      if (rig.halo) rig.halo.rotation.y = time * 3.2;

      for (const m of rig.materials) {
        if (e.hitFlash > 0) { m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.85; }
        else if (e.frostTimer > 0) { m.emissive.setHex(0x28bfff); m.emissiveIntensity = 0.45; }
        else if (e.burnTimer > 0) { m.emissive.setHex(0xff5214); m.emissiveIntensity = 0.45; }
        else { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; }
      }
      if (rig.statusRing) {
        if (e.frostTimer > 0) { rig.statusRing.visible = true; rig.statusRing.material.color.setHex(0x6ef0ff); }
        else if (e.burnTimer > 0) { rig.statusRing.visible = true; rig.statusRing.material.color.setHex(0xff6a28); }
        else if (e.markTimer > 0) { rig.statusRing.visible = true; rig.statusRing.material.color.setHex(0xd48cff); }
        else rig.statusRing.visible = false;
      }
    }

    renderDynamicVFX(game) {
      this.clearGroup(this.vfxGroup);

      // Black Myth: Wukong — Golden Immobilize Seals (定身法), Perfect Dodge Afterimages (闪身残影) & Focus Halo!
      const sealMat = glowMat(0xffd64d, 2.6, { transparent: true, opacity: 0.85, side: THREE.DoubleSide });
      for (const e of game.enemies) {
        if (e.hp > 0 && e.immobilizeTimer > 0) {
          const ex = this.to3DX(e.x), ez = this.to3DZ(e.y), ey = this.getY(e.x, e.y);
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.085, 8, 28), sealMat);
          ring1.rotation.x = Math.PI / 2; ring1.rotation.z = game.time * 2.5;
          ring1.position.set(ex, ey + 1.65, ez);
          const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 8, 24), sealMat);
          ring2.rotation.y = -game.time * 3.2; ring2.rotation.x = 0.5;
          ring2.position.set(ex, ey + 1.65, ez);
          this.vfxGroup.add(ring1, ring2);
        }
      }
      for (const b of (game.pvpBots || [])) {
        if (b.hp > 0 && b.immobilizeTimer > 0) {
          const bx = this.to3DX(b.x), bz = this.to3DZ(b.y), by = this.getY(b.x, b.y);
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.075, 8, 24), sealMat);
          ring1.rotation.x = Math.PI / 2; ring1.rotation.z = game.time * 2.8;
          ring1.position.set(bx, by + 1.55, bz);
          this.vfxGroup.add(ring1);
        }
      }
      for (const af of (game.afterimages || [])) {
        const a = Math.max(0.04, af.life / af.maxLife);
        const ax = this.to3DX(af.x), az = this.to3DZ(af.y), ay = this.getY(af.x, af.y);
        const ghost = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.52, 2.35, 12),
          new THREE.MeshBasicMaterial({ color: 0xffd24d, transparent: true, opacity: a * 0.52, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ghost.position.set(ax, ay + 1.25, az);
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1.35, 22),
          new THREE.MeshBasicMaterial({ color: 0xffe885, transparent: true, opacity: a * 0.72, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(ax, ay + 0.14, az);
        this.vfxGroup.add(ghost, halo);
      }
      if (game.player && !game.spectating && game.player.hp > 0 && (game.bmw && game.bmw.focusPoints > 0)) {
        const fp = game.bmw.focusPoints;
        const px = this.to3DX(game.player.x), pz = this.to3DZ(game.player.y), py = this.getY(game.player.x, game.player.y);
        const fRing = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.15 + fp * 0.12, 28),
          new THREE.MeshBasicMaterial({ color: fp >= 3 ? 0xfff08a : 0xffbe38, transparent: true, opacity: 0.45 + fp * 0.15, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        fRing.rotation.x = -Math.PI / 2;
        fRing.position.set(px, py + 0.12, pz);
        this.vfxGroup.add(fRing);
      }

      for (const f of game.trails) {
        const a = Math.max(0.05, f.life / f.maxLife);
        const fy = this.getY(f.x, f.y) + 0.18;
        const m = new THREE.Mesh(
          new THREE.CircleGeometry(f.radius * SCALE, 18),
          new THREE.MeshBasicMaterial({ color: f.color, transparent: true, opacity: a * 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set(this.to3DX(f.x), fy, this.to3DZ(f.y));
        this.vfxGroup.add(m);
      }

      for (const e of game.enemies) {
        if (e.windup <= 0 || !e.windupAction) continue;
        const prog = 1 - e.windup / e.windupMax;
        const r3 = e.windupRadius * SCALE;
        const wy = this.getY(e.windupX, e.windupY) + 0.2;
        const outer = new THREE.Mesh(
          new THREE.RingGeometry(r3 - 0.18, r3, 28),
          new THREE.MeshBasicMaterial({ color: 0xff4568, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
        );
        outer.rotation.x = -Math.PI / 2; outer.position.set(this.to3DX(e.windupX), wy, this.to3DZ(e.windupY));
        const fill = new THREE.Mesh(
          new THREE.CircleGeometry(Math.max(0.1, r3 * prog), 24),
          new THREE.MeshBasicMaterial({ color: 0xff2b52, transparent: true, opacity: 0.28, depthWrite: false })
        );
        fill.rotation.x = -Math.PI / 2; fill.position.set(this.to3DX(e.windupX), wy - 0.02, this.to3DZ(e.windupY));
        this.vfxGroup.add(outer, fill);
      }

      for (const s of game.slashes) {
        const a = Math.max(0.05, s.life / s.maxLife);
        const r3 = s.radius * SCALE * 0.88;
        const sy = this.getY(s.x, s.y) + 1.5;
        const arcMesh = new THREE.Mesh(
          new THREE.RingGeometry(r3 * 0.55, r3, 20, 1, -s.arc * 0.5, s.arc),
          new THREE.MeshBasicMaterial({ color: s.isFinisher ? s.accent : s.color, side: THREE.DoubleSide, transparent: true, opacity: a * 0.82, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        arcMesh.rotation.x = -Math.PI / 2; arcMesh.rotation.z = -s.angle;
        arcMesh.position.set(this.to3DX(s.x), sy, this.to3DZ(s.y));
        this.vfxGroup.add(arcMesh);
      }

      for (const r of game.playerProjectiles) {
        let mesh;
        if (r.mode === 'wave_slash' || r.mode === 'dragon_slash') {
          const isDragon = r.mode === 'dragon_slash';
          mesh = new THREE.Mesh(new THREE.TorusGeometry(isDragon ? 1.4 : 1.05, isDragon ? 0.28 : 0.22, 8, 18, Math.PI), glowMat(isDragon ? 0x42f59b : 0xffe066, 2.4));
          mesh.rotation.x = Math.PI / 2; mesh.rotation.z = -r.spin - Math.PI / 2;
        } else if (r.mode === 'solar_fan') {
          mesh = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 5), glowMat(0xffc438, 2.5));
          mesh.rotation.x = Math.PI / 2; mesh.rotation.z = -r.spin + Math.PI / 2;
        } else if (r.mode === 'thunder_blast' || r.mode === 'soul_orb') {
          mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), glowMat(r.mode === 'soul_orb' ? 0x38f2c8 : 0xffe852, 2.6));
          mesh.rotation.y = r.spin;
        } else if (r.heroId === 'athena') {
          // Spinning Golden Aegis Shield!
          mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 22), glowMat(0xffe066, 2.0));
          mesh.rotation.y = r.spin;
        } else if (r.heroId === 'wukong' || r.heroId === 'yangjian') {
          mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 10), glowMat(r.accent, 1.8));
          mesh.rotation.z = Math.PI / 2; mesh.rotation.y = r.spin;
        } else if (r.heroId === 'thor') {
          // Spinning Flying Mjölnir Hammer!
          mesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 1.05), glowMat(0x7ef4ff, 1.9));
          mesh.rotation.y = r.spin;
        } else if (r.heroId === 'mulan') {
          mesh = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.16, 8, 20), glowMat(0xff85b3, 2.2));
          mesh.rotation.x = Math.PI / 2; mesh.rotation.z = r.spin;
        } else if (r.heroId === 'aobing') {
          mesh = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), glowMat(r.color, 2.3));
          mesh.rotation.y = r.spin;
        } else {
          mesh = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.2, 10, 24), glowMat(0xffe066, 2.2));
          mesh.rotation.x = Math.PI / 2; mesh.rotation.z = r.spin;
        }
        mesh.position.set(this.to3DX(r.x), this.getY(r.x, r.y) + 1.6, this.to3DZ(r.y));
        this.vfxGroup.add(mesh);
      }

      for (const pr of game.projectiles) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), glowMat(pr.color, 2.2));
        orb.position.set(this.to3DX(pr.x), this.getY(pr.x, pr.y) + 1.5, this.to3DZ(pr.y));
        this.vfxGroup.add(orb);
      }

      for (const rf of game.ringsFx) {
        const a = Math.max(0.02, rf.life / rf.maxLife);
        const r3 = Math.max(0.2, rf.radius * SCALE);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(Math.max(0.05, r3 - 0.25), r3, 28),
          new THREE.MeshBasicMaterial({ color: rf.color, side: THREE.DoubleSide, transparent: true, opacity: a * 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(this.to3DX(rf.x), this.getY(rf.x, rf.y) + 0.3, this.to3DZ(rf.y));
        this.vfxGroup.add(ring);
      }

      for (const b of game.ultBolts) {
        const ba = Math.max(0.05, b.life / b.maxLife);
        const by = this.getY(b.x, b.y);
        if (b.kind === 'spire') {
          const h3 = (b.h || 48) * SCALE;
          const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.65, h3, 6), glowMat(0x7ef4ff, 1.8, { transparent: true, opacity: ba * 0.88 }));
          crystal.position.set(this.to3DX(b.x), by + h3 * 0.5, this.to3DZ(b.y));
          this.vfxGroup.add(crystal);
        } else if (b.kind === 'lightning') {
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 24, 6), new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: ba, blending: THREE.AdditiveBlending }));
          bolt.position.set(this.to3DX(b.x), by + 12, this.to3DZ(b.y));
          this.vfxGroup.add(bolt);
        }
      }
    }

    syncUltimates(game) {
      this.ultTaiji.visible = false;
      this.ultFrost.visible = false;
      this.ultCelestial.visible = false;
      this.ultExcalibur.visible = false;
      this.ultSage.visible = false;
      this.ultBlossom.visible = false;
      this.ultRagnarok.visible = false;
      this.ultOlympus.visible = false;
      this.ultAthena.visible = false;
      this.ultAnubis.visible = false;
      this.ultAmaterasu.visible = false;
      this.ultGuanYu.visible = false;

      // Collect ALL active ultimates across the entire server (local player + every remote teammate!)
      const activeUlts = [];
      if (game.ultActive > 0 && game.player) {
        activeUlts.push({
          style: game.player.ultStyle,
          x: game.ultCenterX,
          y: game.ultCenterY,
          angle: game.ultAngle,
          elapsed: game.ultElapsed,
          maxDur: game.ultMaxDur,
          color: game.player.color,
        });
      }
      if (Array.isArray(game.remoteUlts)) {
        for (const ru of game.remoteUlts) {
          if (ru && ru.life > 0) {
            activeUlts.push({
              style: ru.ultStyle,
              x: ru.x,
              y: ru.y,
              angle: ru.angle,
              elapsed: ru.elapsed,
              maxDur: ru.maxDur,
              color: ru.color || '#ffe066',
            });
          }
        }
      }

      if (activeUlts.length === 0) {
        this.ultLight.intensity = 0;
        return;
      }

      const time = game.time;
      // Illuminate the arena with the latest/primary active ultimate
      const primary = activeUlts[0];
      const pCx = this.to3DX(primary.x);
      const pCz = this.to3DZ(primary.y);
      const pCy = this.getY(primary.x, primary.y);
      this.ultLight.position.set(pCx, pCy + 6.5, pCz);
      this.ultLight.color.set(primary.color);
      this.ultLight.intensity = 5.5;

      const usedStyles = new Set();
      for (const u of activeUlts) {
        const cx = this.to3DX(u.x);
        const cz = this.to3DZ(u.y);
        const cy = this.getY(u.x, u.y);
        const style = u.style;
        // If two teammates cast the exact same hero ultimate simultaneously, add a glowing aura pillar in vfxGroup for the 2nd!
        if (usedStyles.has(style)) {
          const dupRing = new THREE.Mesh(
            new THREE.TorusGeometry(11.5, 0.35, 10, 36),
            glowMat(u.color || 0xffe066, 2.4)
          );
          dupRing.rotation.x = Math.PI / 2;
          dupRing.position.set(cx, cy + 2.0, cz);
          this.vfxGroup.add(dupRing);
          continue;
        }
        usedStyles.add(style);

        if (style === 'taiji') {
          this.ultTaiji.visible = true; this.ultTaiji.position.set(cx, cy, cz); this.ultTaiji.rotation.y = time * 2.0;
        } else if (style === 'frost') {
          this.ultFrost.visible = true; this.ultFrost.position.set(cx, cy, cz);
          for (let d = 0; d < 2; d++) {
            const baseA = time * 3.4 + d * Math.PI;
            const segs = this.frostDragons[d];
            for (let s = 0; s < segs.length; s++) {
              const a = baseA - s * 0.18;
              const r = 9.2 + Math.sin(time * 5 + s * 0.6) * 1.4;
              segs[s].position.set(Math.cos(a) * r, 2.8 + Math.sin(time * 6 + s * 0.5) * 1.3, Math.sin(a) * r);
            }
          }
        } else if (style === 'celestial_beam') {
          this.ultCelestial.visible = true; this.ultCelestial.position.set(cx, cy, cz); this.ultCelestial.rotation.y = Math.PI / 2 - u.angle;
          this.celestialHalo.rotation.z = time * 5;
          const firing = u.elapsed >= 0.45;
          this.celestialBeam.visible = firing;
          if (firing) {
            const pScale = 1 + Math.sin(time * 26) * 0.12;
            this.celestialBeam.scale.set(pScale, pScale, 1);
          }
        } else if (style === 'excalibur') {
          this.ultExcalibur.visible = true; this.ultExcalibur.position.set(cx, cy, cz); this.ultExcalibur.rotation.y = Math.PI / 2 - u.angle;
          const firing = u.elapsed >= 0.34;
          this.ultExcalibur.children[0].visible = firing;
          const bt = Math.max(0, (u.elapsed - 0.34) / Math.max(0.1, u.maxDur - 0.34));
          for (let i = 0; i < this.excaliburRings.length; i++) {
            const rMesh = this.excaliburRings[i];
            rMesh.visible = firing;
            const prog = (bt * 2.5 + i * 0.25) % 1;
            rMesh.position.z = 3.2 + prog * 34;
            const sc = 0.5 + prog * 2.8;
            rMesh.scale.set(sc, sc, 1);
          }
        } else if (style === 'sage') {
          this.ultSage.visible = true; this.ultSage.position.set(cx, cy, cz); this.giantStaff.rotation.y = time * 16;
        } else if (style === 'blossom_storm') {
          this.ultBlossom.visible = true; this.ultBlossom.position.set(cx, cy, cz);
          const orbitR = 9.5 + Math.sin(u.elapsed * 4) * 2.6;
          for (let k = 0; k < 3; k++) {
            const sa = time * 4.6 + (k * Math.PI * 2) / 3;
            const bw = this.blossomWheels[k];
            bw.position.set(Math.cos(sa) * orbitR, 2.2, Math.sin(sa) * orbitR);
            bw.rotation.y = time * 24;
          }
        } else if (style === 'ragnarok') {
          this.ultRagnarok.visible = true; this.ultRagnarok.position.set(cx, cy, cz);
          this.stormClouds.rotation.y = time * 1.8;
        } else if (style === 'olympus') {
          this.ultOlympus.visible = true; this.ultOlympus.position.set(cx, cy, cz);
          this.ultOlympus.rotation.y = -time * 2.4;
        } else if (style === 'aegis_dome') {
          this.ultAthena.visible = true; this.ultAthena.position.set(cx, cy, cz);
          this.ultAthena.rotation.y = time * 1.2;
        } else if (style === 'pyramid_judgment') {
          this.ultAnubis.visible = true; this.ultAnubis.position.set(cx, cy, cz);
          this.ultAnubis.rotation.y = -time * 1.4;
        } else if (style === 'solar_eclipse') {
          this.ultAmaterasu.visible = true; this.ultAmaterasu.position.set(cx, cy, cz);
          this.amaterasuCoronas[0].rotation.x = time * 2.4;
          this.amaterasuCoronas[0].rotation.y = time * 1.8;
          this.amaterasuCoronas[1].rotation.z = -time * 2.2;
        } else if (style === 'green_dragon') {
          this.ultGuanYu.visible = true; this.ultGuanYu.position.set(cx, cy, cz);
          const baseA = time * 4.2;
          for (let s = 0; s < this.jadeDragonSegs.length; s++) {
            const a = baseA - s * 0.22;
            const r = 10.8 + Math.sin(time * 5 + s * 0.5) * 1.8;
            this.jadeDragonSegs[s].position.set(Math.cos(a) * r, 2.4 + Math.sin(time * 6 + s * 0.4) * 1.6, Math.sin(a) * r);
          }
        }
      }
    }

    setMapTheme(mapId) {
      if (!mapId || this.currentMapId === mapId) return;
      this.currentMapId = mapId;

      // 1. Rebuild Sky Dome + HDR IBL Reflections for the Voted Map!
      const newSky = createSkyEnvTexture(mapId);
      if (this.skyTex) this.skyTex.dispose();
      this.skyTex = newSky;
      if (this.skyDomeMat) {
        this.skyDomeMat.map = newSky;
        this.skyDomeMat.needsUpdate = true;
      }
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      pmrem.compileEquirectangularShader();
      const oldEnv = this.scene.environment;
      this.scene.environment = pmrem.fromEquirectangular(newSky).texture;
      if (oldEnv) oldEnv.dispose();
      pmrem.dispose();

      // 2. Retheme Atmosphere Fog, Ocean/Lava/Ice Sea, Grass, Mountains & Lighting!
      if (mapId === 'volcano') {
        this.scene.background.setHex(0x1e090c);
        this.scene.fog = new THREE.FogExp2(0x2c0f0e, 0.0062);
        if (this.hemiLight) { this.hemiLight.color.setHex(0xff9e68); this.hemiLight.groundColor.setHex(0x3a140c); }
        if (this.sunLight) { this.sunLight.color.setHex(0xffc994); this.sunLight.intensity = 1.55; }
        if (this.rimLight) { this.rimLight.color.setHex(0xff4e1c); this.rimLight.intensity = 0.9; }
        if (this.oceanMat) { this.oceanMat.color.setHex(0xd93a0c); this.oceanMat.emissive.setHex(0xff420a); this.oceanMat.emissiveIntensity = 1.25; this.oceanMat.roughness = 0.25; }
        if (this.foamMat) this.foamMat.color.setHex(0xffaa38);
        if (this.grassMesh) this.grassMesh.visible = false;
        if (this.mtnMat) this.mtnMat.color.setHex(0x2b1718);
        if (this.rockMat) this.rockMat.color.setHex(0x281c1e);
      } else if (mapId === 'glacier') {
        this.scene.background.setHex(0x091f36);
        this.scene.fog = new THREE.FogExp2(0x163852, 0.0052);
        if (this.hemiLight) { this.hemiLight.color.setHex(0xc4f6ff); this.hemiLight.groundColor.setHex(0x284c66); }
        if (this.sunLight) { this.sunLight.color.setHex(0xf2fcff); this.sunLight.intensity = 1.6; }
        if (this.rimLight) { this.rimLight.color.setHex(0x52ffd8); this.rimLight.intensity = 0.72; }
        if (this.oceanMat) { this.oceanMat.color.setHex(0x1c6a9c); this.oceanMat.emissive.setHex(0x0b2a42); this.oceanMat.emissiveIntensity = 0.35; this.oceanMat.roughness = 0.06; }
        if (this.foamMat) this.foamMat.color.setHex(0xe8fcff);
        if (this.grassMesh) { this.grassMesh.visible = true; this.grassMat.color.setHex(0x88d4e8); }
        if (this.mtnMat) this.mtnMat.color.setHex(0x3a6485);
        if (this.rockMat) this.rockMat.color.setHex(0x5a7894);
      } else if (mapId === 'desert') {
        this.scene.background.setHex(0x3a2a1a);
        this.scene.fog = new THREE.FogExp2(0x5e4126, 0.0052);
        if (this.hemiLight) { this.hemiLight.color.setHex(0xffe0a3); this.hemiLight.groundColor.setHex(0x5c3e1e); }
        if (this.sunLight) { this.sunLight.color.setHex(0xfff0c2); this.sunLight.intensity = 1.72; }
        if (this.rimLight) { this.rimLight.color.setHex(0xff9836); this.rimLight.intensity = 0.75; }
        if (this.oceanMat) { this.oceanMat.color.setHex(0x16787e); this.oceanMat.emissive.setHex(0x000000); this.oceanMat.emissiveIntensity = 0; this.oceanMat.roughness = 0.1; }
        if (this.foamMat) this.foamMat.color.setHex(0xffe3a8);
        if (this.grassMesh) { this.grassMesh.visible = true; this.grassMat.color.setHex(0xb89648); }
        if (this.mtnMat) this.mtnMat.color.setHex(0x6e4b28);
        if (this.rockMat) this.rockMat.color.setHex(0x7d5a34);
      } else {
        this.scene.background.setHex(0x0b182c);
        this.scene.fog = new THREE.FogExp2(0x102238, 0.0056);
        if (this.hemiLight) { this.hemiLight.color.setHex(0xa4cdf5); this.hemiLight.groundColor.setHex(0x26382b); }
        if (this.sunLight) { this.sunLight.color.setHex(0xeef5ff); this.sunLight.intensity = 1.48; }
        if (this.rimLight) { this.rimLight.color.setHex(0xffa466); this.rimLight.intensity = 0.58; }
        if (this.oceanMat) { this.oceanMat.color.setHex(0x0b2c4a); this.oceanMat.emissive.setHex(0x000000); this.oceanMat.emissiveIntensity = 0; this.oceanMat.roughness = 0.11; }
        if (this.foamMat) this.foamMat.color.setHex(0x9edbff);
        if (this.grassMesh) { this.grassMesh.visible = true; this.grassMat.color.setHex(0x3b784c); }
        if (this.mtnMat) this.mtnMat.color.setHex(0x162942);
        if (this.rockMat) this.rockMat.color.setHex(0x3b4454);
      }

      // 3. Re-paint Sculpted 3D Terrain Biome Vertex Colors!
      if (this.terrainGeo) {
        const pos = this.terrainGeo.attributes.position;
        const colAttr = this.terrainGeo.attributes.color;
        const col = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), h = pos.getY(i), vz = pos.getZ(i);
          const rCenter = Math.hypot(vx * 0.85, vz * 1.12);
          const n = (Math.sin(vx * 0.55) * Math.cos(vz * 0.55)) * 0.032;
          const onPath = Math.abs(vx) < 3.4 && Math.abs(vz) < 23;

          if (mapId === 'volcano') {
            if (h < -0.5) col.setRGB(0.55 + n, 0.16 + n, 0.05);
            else if (rCenter < 10.6 || onPath) col.setRGB(0.18 + n, 0.15 + n, 0.17 + n);
            else if (h > 2.6) col.setRGB(0.24 + n, 0.14 + n, 0.12 + n);
            else col.setRGB(0.15 + n, 0.12 + n, 0.13 + n);
          } else if (mapId === 'glacier') {
            if (h < -0.5) col.setRGB(0.22 + n, 0.44 + n, 0.62 + n);
            else if (rCenter < 10.6 || onPath) col.setRGB(0.42 + n, 0.54 + n, 0.68 + n);
            else if (h > 2.8) col.setRGB(0.76 + n, 0.86 + n, 0.94 + n);
            else col.setRGB(0.58 + n, 0.72 + n, 0.84 + n);
          } else if (mapId === 'desert') {
            if (h < -0.5) col.setRGB(0.42 + n, 0.34 + n, 0.22 + n);
            else if (rCenter < 10.6 || onPath) col.setRGB(0.52 + n, 0.42 + n, 0.28 + n);
            else if (h > 2.8) col.setRGB(0.62 + n, 0.44 + n, 0.24 + n);
            else col.setRGB(0.76 + n, 0.6 + n, 0.34 + n);
          } else {
            if (rCenter < 10.6 || onPath) col.setRGB(0.24 + n, 0.27 + n, 0.33 + n);
            else if (h < -0.6) col.setRGB(0.14 + n, 0.16 + n, 0.21 + n);
            else if (h > 3.5) col.setRGB(0.3 + n, 0.33 + n, 0.38 + n);
            else if (h > 2.15) col.setRGB(0.2 + n, 0.29 + n, 0.23 + n);
            else col.setRGB(0.13 + n, 0.29 + n, 0.18 + n);
          }
          colAttr.setXYZ(i, col.r, col.g, col.b);
        }
        colAttr.needsUpdate = true;
      }
    }

    onResize() {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  window.Game3D = new Engine3D();
})();
