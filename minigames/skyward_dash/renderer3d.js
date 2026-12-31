(() => {
  "use strict";

  const TILE = 30;
  const COLS = 32;
  const ROWS = 18;
  const HALF_W = COLS / 2; // 16
  const HALF_H = ROWS / 2; // 9

  function toWX(px) {
    return px / TILE - HALF_W;
  }

  function toWY(py) {
    return HALF_H - py / TILE;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Deterministic pseudo-random helper for consistent handcrafted stone/icicle placement
  function hash2(a, b) {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  // Parse CSS color string (including rgba(...)) into THREE.Color
  function parseColorToThree(css, target) {
    const out = target || new THREE.Color();
    if (!css || typeof css !== "string") {
      out.setHex(0xffffff);
      return out;
    }
    if (css.startsWith("rgba(") || css.startsWith("rgb(")) {
      const m = css.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
      if (m) {
        out.setRGB(
          clamp(parseFloat(m[1]) / 255, 0, 1),
          clamp(parseFloat(m[2]) / 255, 0, 1),
          clamp(parseFloat(m[3]) / 255, 0, 1)
        );
        return out;
      }
    }
    try {
      out.set(css);
    } catch (_) {
      out.setHex(0xffffff);
    }
    return out;
  }

  // =========================================================================
  // PROCEDURAL TEXTURE GENERATORS (100% offline, zero external URLs)
  // =========================================================================

  // Soft radial glow dot for stars, snow, halos, and snow puffs
  function createSoftDotTexture(size = 64) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.28, "rgba(245,252,255,0.88)");
    g.addColorStop(0.62, "rgba(180,235,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Crisp 4-point crystalline star-flare sprite texture (crystals, stars, hero sky glints)
  function createStarFlareTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    // Soft radial aura core
    const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    rad.addColorStop(0, "rgba(255,255,255,1)");
    rad.addColorStop(0.14, "rgba(235,252,255,0.88)");
    rad.addColorStop(0.36, "rgba(155,235,255,0.28)");
    rad.addColorStop(1, "rgba(120,210,255,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, size, size);

    // Helper to draw a sharp tapered star ray
    const drawRay = (angle, len, thick, alpha) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(-len, 0, len, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.42, `rgba(215,248,255,${alpha * 0.45})`);
      grad.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(0.58, `rgba(215,248,255,${alpha * 0.45})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.quadraticCurveTo(0, -thick, len, 0);
      ctx.quadraticCurveTo(0, thick, -len, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // Primary horizontal & vertical flares
    drawRay(0, cx * 0.96, size * 0.048, 0.98);
    drawRay(Math.PI / 2, cy * 0.96, size * 0.048, 0.98);
    // Secondary diagonal crystalline rays
    drawRay(Math.PI / 4, cx * 0.54, size * 0.026, 0.55);
    drawRay(-Math.PI / 4, cx * 0.54, size * 0.026, 0.55);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Swirling luminous spiral vortex texture for Goal Portals
  function createPortalVortexTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    const bg = ctx.createRadialGradient(cx, cy, 2, cx, cy, cx);
    bg.addColorStop(0, "rgba(255,255,255,0.95)");
    bg.addColorStop(0.24, "rgba(130,245,255,0.68)");
    bg.addColorStop(0.58, "rgba(148,96,255,0.38)");
    bg.addColorStop(1, "rgba(80,40,180,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Draw 5 curved luminous spiral arms
    ctx.lineCap = "round";
    for (let arm = 0; arm < 5; arm++) {
      const baseA = (arm * Math.PI * 2) / 5;
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const r = 4 + t * (cx * 0.88);
        const a = baseA + t * 2.9;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = arm % 2 === 0 ? "rgba(145,250,255,0.52)" : "rgba(218,162,255,0.48)";
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Sweeping luminous vertical-ray Aurora Borealis curtain texture (emerald -> cyan -> violet!)
  function createAuroraCurtainTexture(w = 512, h = 256, variant = 0) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    // Draw overlapping feathered vertical aurora shafts
    const rayCount = 86;
    for (let i = 0; i < rayCount; i++) {
      const u = (i + 0.5) / rayCount;
      // Smooth envelope so left/right curtain ends fade softly to 0
      const edgeFade = Math.sin(u * Math.PI);
      const envelope = Math.pow(Math.max(0, edgeFade), 0.72);
      const waveHeight =
        0.55 +
        0.28 * Math.sin(u * Math.PI * (3.2 + variant * 1.1) + variant * 1.9) +
        0.17 * Math.cos(u * Math.PI * 7.5 + i * 0.37);
      const x = u * w + Math.sin(i * 2.13 + variant) * 4;
      const rw = (w / rayCount) * (2.2 + (i % 4) * 0.75);
      const topY = h * clamp(1 - waveHeight * 0.96, 0.02, 0.55);
      const botY = h * (0.86 + Math.sin(u * Math.PI * 4 + variant) * 0.06);

      const alphaPeak = (0.18 + 0.24 * hash2(i + variant * 19, 3.1)) * envelope;
      const g = ctx.createLinearGradient(0, botY, 0, topY);
      g.addColorStop(0.0, "rgba(40, 255, 200, 0)");
      if (variant === 0) {
        g.addColorStop(0.11, `rgba(68, 255, 210, ${alphaPeak * 1.35})`);
        g.addColorStop(0.26, `rgba(48, 240, 235, ${alphaPeak * 1.1})`);
        g.addColorStop(0.55, `rgba(128, 118, 255, ${alphaPeak * 0.78})`);
        g.addColorStop(0.82, `rgba(195, 92, 255, ${alphaPeak * 0.36})`);
      } else if (variant === 1) {
        g.addColorStop(0.12, `rgba(54, 255, 178, ${alphaPeak * 1.4})`);
        g.addColorStop(0.30, `rgba(62, 224, 255, ${alphaPeak * 1.05})`);
        g.addColorStop(0.60, `rgba(155, 102, 255, ${alphaPeak * 0.75})`);
        g.addColorStop(0.85, `rgba(225, 105, 235, ${alphaPeak * 0.3})`);
      } else {
        g.addColorStop(0.12, `rgba(88, 246, 255, ${alphaPeak * 1.25})`);
        g.addColorStop(0.35, `rgba(92, 255, 212, ${alphaPeak * 0.95})`);
        g.addColorStop(0.65, `rgba(165, 112, 255, ${alphaPeak * 0.65})`);
        g.addColorStop(0.88, `rgba(210, 98, 255, ${alphaPeak * 0.24})`);
      }
      g.addColorStop(1.0, "rgba(160, 80, 255, 0)");

      ctx.fillStyle = g;
      ctx.fillRect(x - rw / 2, topY, rw, botY - topY);
    }

    // Add a soft bright bottom ribbon glow along the lower curtain edge
    const band = ctx.createLinearGradient(0, h, 0, h * 0.56);
    band.addColorStop(0.0, "rgba(70, 255, 210, 0)");
    band.addColorStop(0.28, "rgba(88, 255, 218, 0.26)");
    band.addColorStop(0.58, "rgba(82, 230, 255, 0.14)");
    band.addColorStop(1.0, "rgba(130, 110, 255, 0)");
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = band;
    ctx.fillRect(0, h * 0.54, w, h * 0.46);
    ctx.globalCompositeOperation = "source-over";

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Translucent misty horizon haze band for alpine chasm depth
  function createHorizonMistTexture(w = 256, h = 128) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.45, "rgba(225,240,255,0.48)");
    g.addColorStop(0.75, "rgba(200,225,255,0.72)");
    g.addColorStop(1, "rgba(180,205,245,0.05)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Soft cloud wisps inside the mist
    for (let i = 0; i < 18; i++) {
      const wx = hash2(i, 7.2) * w;
      const wy = h * (0.45 + hash2(i, 12.9) * 0.35);
      const wr = 26 + hash2(i, 4.1) * 44;
      const wg = ctx.createRadialGradient(wx, wy, 2, wx, wy, wr);
      wg.addColorStop(0, "rgba(255,255,255,0.22)");
      wg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = wg;
      ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Procedural crisp alpine dark-slate stone cliff texture + bump map
  function createStoneRockTextures(size = 256) {
    const diffCanvas = document.createElement("canvas");
    diffCanvas.width = size;
    diffCanvas.height = size;
    const ctx = diffCanvas.getContext("2d");

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");

    // Neutral slate base (tinted per stage by instance colors!)
    ctx.fillStyle = "#b8c4d8";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);

    // Layered chiseled alpine stone strata polygons
    for (let i = 0; i < 56; i++) {
      const px = hash2(i, 1.3) * size;
      const py = hash2(i, 2.7) * size;
      const rx = 20 + hash2(i, 4.9) * 52;
      const ry = 12 + hash2(i, 8.3) * 32;
      const bright = hash2(i, 5.5);

      const v = Math.floor(132 + bright * 90);
      const bv = Math.floor(95 + bright * 115);

      const drawFacet = (ox, oy) => {
        ctx.beginPath();
        bctx.beginPath();
        const sides = 5 + (i % 3);
        for (let s = 0; s < sides; s++) {
          const ang = (s / sides) * Math.PI * 2 + hash2(i, s * 3.1) * 0.45;
          const radScale = 0.72 + hash2(i * 2, s * 7.7) * 0.35;
          const x = px + ox + Math.cos(ang) * rx * radScale;
          const y = py + oy + Math.sin(ang) * ry * radScale;
          if (s === 0) {
            ctx.moveTo(x, y);
            bctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
            bctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        bctx.closePath();
        ctx.fillStyle = `rgb(${Math.max(0, v - 12)}, ${v}, ${Math.min(255, v + 18)})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(20, 28, 52, 0.36)";
        ctx.lineWidth = 2;
        ctx.stroke();

        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fill();
        bctx.strokeStyle = "rgb(35,35,35)";
        bctx.lineWidth = 2.5;
        bctx.stroke();
      };

      drawFacet(0, 0);
      if (px < rx) drawFacet(size, 0);
      if (px > size - rx) drawFacet(-size, 0);
      if (py < ry) drawFacet(0, size);
      if (py > size - ry) drawFacet(0, -size);
    }

    // Crisp jagged rock fracture crevices & icy-blue edge bevel glints
    for (let i = 0; i < 18; i++) {
      let x = hash2(i, 11.1) * size;
      let y = hash2(i, 14.7) * size;
      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(x, y);
      bctx.moveTo(x, y);
      for (let seg = 0; seg < 4; seg++) {
        x += (hash2(i * 5 + seg, 19.3) - 0.5) * 44;
        y += 8 + hash2(i * 5 + seg, 23.1) * 26;
        ctx.lineTo(x, y);
        bctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(15, 22, 42, 0.52)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      bctx.strokeStyle = "rgb(20,20,20)";
      bctx.lineWidth = 3;
      bctx.stroke();

      // Subtle frosted highlight next to crack
      ctx.strokeStyle = "rgba(210, 242, 255, 0.24)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Subtle frosted granite speckles
    for (let i = 0; i < 160; i++) {
      const sx = hash2(i, 31.4) * size;
      const sy = hash2(i, 41.8) * size;
      const sr = 1 + hash2(i, 51.2) * 2.2;
      ctx.fillStyle = i % 3 === 0 ? "rgba(215, 246, 255, 0.28)" : "rgba(28, 36, 62, 0.22)";
      ctx.fillRect(sx, sy, sr, sr);
    }

    // Crisp outer bevel border so individual cliff tiles read cleanly
    ctx.strokeStyle = "rgba(180, 228, 255, 0.16)";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    const diffTex = new THREE.CanvasTexture(diffCanvas);
    diffTex.encoding = THREE.sRGBEncoding;
    diffTex.wrapS = THREE.RepeatWrapping;
    diffTex.wrapT = THREE.RepeatWrapping;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;

    return { diffTex, bumpTex };
  }

  // Powdery alpine snowdrift texture with crystalline micro-sparkles
  function createSnowTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.62, "#e8f6ff");
    g.addColorStop(1, "#c7e7ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Gentle wind-sculpted snow ripples
    for (let i = 0; i < 22; i++) {
      const x = hash2(i, 2.3) * size;
      const y = hash2(i, 5.7) * size;
      const w = 18 + hash2(i, 9.1) * 38;
      const h = 5 + hash2(i, 12.4) * 10;
      const rg = ctx.createRadialGradient(x, y, 1, x, y, w * 0.5);
      rg.addColorStop(0, i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(150,208,248,0.22)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(x - w / 2, y - h, w, h * 2);
    }

    // Tiny glittering snow crystals
    for (let i = 0; i < 85; i++) {
      const sx = hash2(i, 61.1) * size;
      const sy = hash2(i, 71.7) * size;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillRect(sx, sy, 1.8, 1.8);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Brittle cracked cliff texture for crumbling ledges
  function createCrumbleTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#b07452";
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 26; i++) {
      const x = hash2(i, 3.3) * size;
      const y = hash2(i, 7.7) * size;
      const w = 14 + hash2(i, 9.9) * 28;
      const h = 10 + hash2(i, 13.1) * 22;
      ctx.fillStyle = i % 2 === 0 ? "rgba(235,175,120,0.26)" : "rgba(62,28,16,0.28)";
      ctx.fillRect(x, y, w, h);
    }
    // Deep cracks
    ctx.strokeStyle = "rgba(32,12,6,0.75)";
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      let x = (i + 0.5) * (size / 6);
      let y = 0;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x += (hash2(i * 7 + s, 2.2) - 0.5) * 22;
        y += size / 4;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Deep alpine twilight sky texture matched to each stage palette + aurora/horizon radiance
  function createSkyTexture(pal) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0.0, pal.top);
    sky.addColorStop(0.36, pal.mid);
    sky.addColorStop(0.68, pal.horizon);
    sky.addColorStop(0.86, pal.horizon);
    sky.addColorStop(1.0, pal.top);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle teal/violet high-altitude aurora sky wash behind curtains
    const wash1 = ctx.createRadialGradient(170, 125, 10, 170, 125, 220);
    wash1.addColorStop(0, "rgba(48, 220, 210, 0.22)");
    wash1.addColorStop(0.5, "rgba(110, 92, 230, 0.14)");
    wash1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wash1;
    ctx.fillRect(0, 0, 512, 512);

    const wash2 = ctx.createRadialGradient(380, 150, 10, 380, 150, 210);
    wash2.addColorStop(0, "rgba(130, 110, 255, 0.22)");
    wash2.addColorStop(0.55, "rgba(60, 195, 240, 0.10)");
    wash2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wash2;
    ctx.fillRect(0, 0, 512, 512);

    // Luminous atmospheric horizon glow
    const glow = ctx.createRadialGradient(256, 405, 16, 256, 405, 360);
    glow.addColorStop(0, pal.glow + "88");
    glow.addColorStop(0.45, pal.glow + "33");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // PROCEDURAL 3D GEOMETRY GENERATORS
  // =========================================================================

  // Sculpted plush overhanging snowdrift cap for top of stone ledges
  function createSnowCapGeometry() {
    const shape = new THREE.Shape();
    const hw = 0.525;
    const h = 0.22;
    // Rounded pillowy snow cap profile in XY (extruded along Z)
    shape.moveTo(-hw, -0.05);
    shape.quadraticCurveTo(-hw - 0.03, h * 0.45, -hw + 0.14, h * 0.92);
    shape.quadraticCurveTo(0, h * 1.15, hw - 0.14, h * 0.92);
    shape.quadraticCurveTo(hw + 0.03, h * 0.45, hw, -0.05);
    shape.quadraticCurveTo(0, -0.08, -hw, -0.05);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.045,
      bevelSegments: 2,
    });
    geom.center();
    return geom;
  }

  // Multifaceted elongated diamond bipyramid crystal (matching cover art hero gem!)
  function createDiamondCrystalGeometry(r = 0.36, halfH = 0.56) {
    const sides = 6;
    const positions = [];

    const pushTri = (a, b, c) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    };

    const topTip = [0, halfH, 0];
    const botTip = [0, -halfH, 0];
    const upperRing = [];
    const midRing = [];
    const lowerRing = [];

    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const aMid = ((i + 0.5) / sides) * Math.PI * 2;
      upperRing.push([Math.cos(a0) * r * 0.72, halfH * 0.38, Math.sin(a0) * r * 0.72]);
      midRing.push([Math.cos(aMid) * r, 0, Math.sin(aMid) * r]);
      lowerRing.push([Math.cos(a0) * r * 0.72, -halfH * 0.38, Math.sin(a0) * r * 0.72]);
    }

    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      // Upper crown facets (tip -> upperRing)
      pushTri(topTip, upperRing[next], upperRing[i]);
      // Upper girdle facets (upperRing <-> midRing)
      pushTri(upperRing[i], upperRing[next], midRing[i]);
      pushTri(upperRing[next], midRing[next], midRing[i]);
      // Lower girdle facets (midRing <-> lowerRing)
      pushTri(midRing[i], lowerRing[next], lowerRing[i]);
      pushTri(midRing[i], midRing[next], lowerRing[next]);
      // Lower pavilion facets (lowerRing -> botTip)
      pushTri(lowerRing[i], lowerRing[next], botTip);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    return geom;
  }

  // Beveled 3D 5-pointed star geometry
  function createStarGeometry(outerR = 0.44, innerR = 0.2, depth = 0.14) {
    const shape = new THREE.Shape();
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI * i) / spikes + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geom.center();
    return geom;
  }

  // 3D helical spring coil geometry of unit height [0..1]
  function createSpringCoilGeometry() {
    const pts = [];
    const turns = 3.2;
    const steps = 44;
    const rad = 0.26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * Math.PI * 2 * turns;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, t, Math.sin(ang) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 48, 0.042, 6, false);
  }

  // Dramatic sharp snow-capped faceted alpine mountain range with moonlight rim highlights!
  function createMountainRangeMesh(width, height, depth, seed, peakCount, baseColor, snowColor, rimColor) {
    const segsX = peakCount * 6;
    const segsZ = 6;
    const geom = new THREE.PlaneGeometry(width, depth, segsX, segsZ);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const tx = (vx + width / 2) / width;
      const tz = 1 - Math.abs(vz) / (depth * 0.5); // 1 along spine, 0 at front/back edges

      // Sharp dramatic alpine triangular peaks + jagged secondary crags
      const primary = Math.pow(Math.abs(Math.sin(tx * Math.PI * peakCount + seed)), 1.55);
      const secondary = Math.pow(Math.abs(Math.cos(tx * Math.PI * (peakCount * 1.85) + seed * 1.7)), 1.7) * 0.42;
      const crag = Math.sin(vx * 1.15 + vz * 1.35 + seed * 2.3) * 0.1;
      const valley = Math.pow(clamp(tz, 0, 1), 0.78);
      const h = Math.max(0, (primary * 0.72 + secondary + crag) * height * valley);
      pos.setY(i, h);
    }

    geom.computeVertexNormals();

    // Slope-aware & moonlight-rim vertex coloring for dramatic alpine snow contrast!
    const norm = geom.attributes.normal;
    const colors = [];
    const cBase = new THREE.Color(baseColor);
    const cShadow = cBase.clone().multiplyScalar(0.68);
    const cMid = cBase.clone().lerp(new THREE.Color(snowColor), 0.38);
    const cSnow = new THREE.Color(snowColor);
    const cRim = new THREE.Color(rimColor);
    const tmp = new THREE.Color();
    const moonDir = new THREE.Vector3(0.58, 0.68, 0.44).normalize();

    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i);
      const hNorm = clamp(h / Math.max(0.01, height * 0.88), 0, 1);
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);
      const moonDot = clamp(nx * moonDir.x + ny * moonDir.y + nz * moonDir.z, 0, 1);

      // Snow clings higher and brighter on moonlit faces, dark dramatic slate in shadows!
      const snowThreshold = 0.56 - moonDot * 0.24;
      if (hNorm > snowThreshold) {
        const s = clamp((hNorm - snowThreshold) / Math.max(0.14, 1 - snowThreshold), 0, 1);
        tmp.copy(cMid).lerp(cSnow, Math.pow(s, 0.75));
        // Crisp moonlight rim sheen on high moon-facing ridges
        if (moonDot > 0.45 && hNorm > 0.42) {
          tmp.lerp(cRim, clamp((moonDot - 0.45) * 0.95 * hNorm, 0, 0.65));
        }
      } else {
        tmp.copy(cShadow).lerp(cBase, clamp(hNorm / Math.max(0.05, snowThreshold), 0, 1));
        if (moonDot > 0.55) {
          tmp.lerp(cMid, (moonDot - 0.55) * 0.5);
        }
      }
      colors.push(tmp.r, tmp.g, tmp.b);
    }

    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.82,
      metalness: 0.1,
    });
    return new THREE.Mesh(geom, mat);
  }

  // =========================================================================
  // SKYWARD 3D RENDERER
  // =========================================================================
  class SkywardRenderer3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.setClearColor(0x090d1f, 1);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x141b3d, 0.0105);

      this.camera = new THREE.PerspectiveCamera(34, this.viewW / Math.max(1, this.viewH), 0.5, 160);
      this.camOffsetX = 0;
      this.camOffsetY = 0;
      this.camBaseZ = 31;

      // Scratch objects (zero per-frame GC churn)
      this._dummy = new THREE.Object3D();
      this._tmpColor = new THREE.Color();
      this._tmpVec3 = new THREE.Vector3();
      this._tmpDir = new THREE.Vector3();
      this._upAxis = new THREE.Vector3(0, 1, 0);

      // Shared procedural textures
      this.softDotTex = createSoftDotTexture(64);
      this.starFlareTex = createStarFlareTexture(128);
      this.portalVortexTex = createPortalVortexTexture(128);
      this.horizonMistTex = createHorizonMistTexture(256, 128);
      const stoneMaps = createStoneRockTextures(256);
      this.stoneTex = stoneMaps.diffTex;
      this.stoneBumpTex = stoneMaps.bumpTex;
      this.snowTex = createSnowTexture(128);
      this.crumbleTex = createCrumbleTexture(128);
      this.auroraTextures = [
        createAuroraCurtainTexture(512, 256, 0),
        createAuroraCurtainTexture(512, 256, 1),
        createAuroraCurtainTexture(512, 256, 2),
      ];

      // Shared geometries
      const diamondGeom = createDiamondCrystalGeometry(0.36, 0.56);
      this.sharedGeoms = {
        stoneBody: new THREE.BoxGeometry(0.988, 0.988, 1.56),
        stoneBack: new THREE.BoxGeometry(1.01, 1.01, 0.92),
        snowCap: createSnowCapGeometry(),
        snowMound: new THREE.IcosahedronGeometry(0.24, 1),
        edgeRim: new THREE.BoxGeometry(0.055, 0.94, 0.09),
        icicle: new THREE.ConeGeometry(0.068, 1.0, 5),
        spikePyramid: new THREE.ConeGeometry(0.165, 0.54, 4),
        spikeBase: new THREE.BoxGeometry(0.94, 0.11, 0.72),
        springCoil: createSpringCoilGeometry(),
        springPad: new THREE.BoxGeometry(0.86, 0.17, 0.88),
        springBase: new THREE.BoxGeometry(0.82, 0.1, 0.84),
        crumbleMain: new THREE.BoxGeometry(0.95, 0.52, 1.24),
        crumbleCrust: new THREE.BoxGeometry(0.99, 0.13, 1.3),
        crumbleGhost: new THREE.EdgesGeometry(new THREE.BoxGeometry(0.92, 0.48, 1.16)),
        crystalCore: diamondGeom,
        crystalInner: createDiamondCrystalGeometry(0.19, 0.31),
        crystalShard: new THREE.OctahedronGeometry(0.095, 0),
        crystalWire: new THREE.EdgesGeometry(diamondGeom, 12),
        crystalRing: new THREE.TorusGeometry(0.54, 0.02, 8, 32),
        star: createStarGeometry(0.45, 0.19, 0.14),
        starRing: new THREE.TorusGeometry(0.58, 0.022, 8, 32),
        portalOuter: new THREE.TorusGeometry(0.64, 0.082, 12, 36),
        portalInner: new THREE.TorusGeometry(0.42, 0.052, 10, 28),
        portalCore: new THREE.IcosahedronGeometry(0.24, 1),
        portalHalo: new THREE.RingGeometry(0.64, 1.02, 32),
        portalVortexDisc: new THREE.PlaneGeometry(1.45, 1.45),
        moverRune: new THREE.OctahedronGeometry(0.16, 0),
        particleCube: new THREE.OctahedronGeometry(1, 0),
        ringTorus: new THREE.TorusGeometry(1, 0.062, 8, 36),
        debrisCube: new THREE.BoxGeometry(0.22, 0.22, 0.22),
        windStreak: new THREE.ConeGeometry(0.055, 1.15, 4),
      };
      // Point icicle cone tip downward along -Y
      this.sharedGeoms.icicle.rotateX(Math.PI);

      // Stage container groups
      this.envGroup = new THREE.Group();
      this.stageGroup = new THREE.Group();
      this.fxGroup = new THREE.Group();
      this.scene.add(this.envGroup);
      this.scene.add(this.stageGroup);
      this.scene.add(this.fxGroup);

      // Per-stage dynamic refs
      this.stageDisposable = [];
      this.crumbleEntries = [];
      this.springEntries = [];
      this.crystalEntries = [];
      this.moverEntries = [];
      this.starEntry = null;
      this.goalEntry = null;
      this.debrisList = [];
      this.crystalDebrisList = [];
      this.auroraCurtains = [];
      this.skyMesh = null;
      this.skyTexture = null;
      this.mountainMeshes = [];
      this.mistPlanes = [];
      this.cloudEntries = [];
      this.starLayers = [];

      // Setup permanent systems
      this._setupLights();
      this._setupBackdropAndEnvironment();
      this._setupSnow3D();
      this._setupPlayer3D();
      this._setupFXPools();

      this.resize(this.viewW, this.viewH);
    }

    // -----------------------------------------------------------------------
    // LIGHTING
    // -----------------------------------------------------------------------
    _setupLights() {
      this.hemiLight = new THREE.HemisphereLight(0x9bd2ff, 0x241642, 0.66);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xeef6ff, 1.05);
      this.keyLight.position.set(11, 19, 22);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 1024;
      this.keyLight.shadow.mapSize.height = 1024;
      this.keyLight.shadow.camera.near = 4;
      this.keyLight.shadow.camera.far = 55;
      this.keyLight.shadow.camera.left = -20;
      this.keyLight.shadow.camera.right = 20;
      this.keyLight.shadow.camera.top = 13;
      this.keyLight.shadow.camera.bottom = -13;
      this.keyLight.shadow.bias = -0.0015;
      this.scene.add(this.keyLight);

      // Warm twilight horizon rim light
      this.rimLight = new THREE.DirectionalLight(0xff8c7a, 0.58);
      this.rimLight.position.set(-14, -4, -14);
      this.scene.add(this.rimLight);

      // Crisp aurora cyan-emerald top-side fill light
      this.fillLight = new THREE.DirectionalLight(0x52f2ff, 0.46);
      this.fillLight.position.set(-15, 14, 12);
      this.scene.add(this.fillLight);
    }

    // -----------------------------------------------------------------------
    // SKY, CRESCENT MOON, TWINKLING STARS, LAYERED AURORA, MOUNTAINS & MIST
    // -----------------------------------------------------------------------
    _setupBackdropAndEnvironment() {
      // Deep twilight sky plane far behind mountains
      const skyGeom = new THREE.PlaneGeometry(165, 98);
      const skyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, depthWrite: false });
      this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
      this.skyMesh.position.set(0, 1, -47);
      this.envGroup.add(this.skyMesh);

      // True geometric glowing crescent moon (bright icy-silver arc, zero occluder artifact!)
      this.moonGroup = new THREE.Group();
      this.moonGroup.position.set(17.5, 13.8, -40);

      const moonShape = new THREE.Shape();
      const outerR = 2.15;
      const innerR = 1.82;
      const offsetX = 0.78;
      const cosA = clamp(
        (outerR * outerR + offsetX * offsetX - innerR * innerR) / (2 * outerR * offsetX),
        -0.95,
        0.95
      );
      const aOuter = Math.acos(cosA);
      moonShape.absarc(0, 0, outerR, aOuter, Math.PI * 2 - aOuter, false);
      const ix = Math.cos(Math.PI * 2 - aOuter) * outerR - offsetX;
      const iy = Math.sin(Math.PI * 2 - aOuter) * outerR;
      const aInnerStart = Math.atan2(iy, ix);
      const aInnerEnd = Math.atan2(-iy, ix);
      moonShape.absarc(offsetX, 0, innerR, aInnerStart, aInnerEnd, true);

      const moonGeom = new THREE.ShapeGeometry(moonShape, 44);
      const moonMat = new THREE.MeshBasicMaterial({ color: 0xf7fbff, fog: false });
      const moonMesh = new THREE.Mesh(moonGeom, moonMat);
      moonMesh.rotation.z = -0.35;
      this.moonGroup.add(moonMesh);

      // Inner tight luminous crescent glow
      const moonInnerHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.softDotTex,
          color: 0xd8f0ff,
          transparent: true,
          opacity: 0.56,
          blending: THREE.AdditiveBlending,
          fog: false,
          depthWrite: false,
        })
      );
      moonInnerHalo.scale.set(7.6, 7.6, 1);
      moonInnerHalo.position.z = -0.1;
      this.moonGroup.add(moonInnerHalo);

      // Wide atmospheric moonlight bloom
      const moonOuterHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.softDotTex,
          color: 0x8cc8ff,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          fog: false,
          depthWrite: false,
        })
      );
      moonOuterHalo.scale.set(17.5, 17.5, 1);
      moonOuterHalo.position.z = -0.2;
      this.moonGroup.add(moonOuterHalo);
      this.envGroup.add(this.moonGroup);

      // Multi-sized twinkling 3D Starfield (3 distinct sparkle layers!)
      const starSpecs = [
        { count: 210, size: 0.44, map: this.softDotTex, baseOpacity: 0.82, speed: 1.5, phase: 0.0 },
        { count: 95, size: 0.84, map: this.softDotTex, baseOpacity: 0.9, speed: 2.3, phase: 2.1 },
        { count: 28, size: 1.65, map: this.starFlareTex, baseOpacity: 0.85, speed: 3.1, phase: 4.0 },
      ];
      const starPalette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0xc8ecff),
        new THREE.Color(0xdcc8ff),
        new THREE.Color(0x9ef7ff),
        new THREE.Color(0xfff0d4),
      ];

      for (const spec of starSpecs) {
        const pos = new Float32Array(spec.count * 3);
        const col = new Float32Array(spec.count * 3);
        for (let i = 0; i < spec.count; i++) {
          pos[i * 3] = (Math.random() - 0.5) * 116;
          pos[i * 3 + 1] = -4 + Math.random() * 34;
          pos[i * 3 + 2] = -44 + Math.random() * 10;
          const sc = starPalette[i % starPalette.length];
          const b = 0.72 + Math.random() * 0.28;
          col[i * 3] = sc.r * b;
          col[i * 3 + 1] = sc.g * b;
          col[i * 3 + 2] = sc.b * b;
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(col, 3));
        const mat = new THREE.PointsMaterial({
          size: spec.size,
          map: spec.map,
          vertexColors: true,
          transparent: true,
          opacity: spec.baseOpacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        });
        const pts = new THREE.Points(geom, mat);
        this.envGroup.add(pts);
        this.starLayers.push({
          points: pts,
          mat,
          baseOpacity: spec.baseOpacity,
          speed: spec.speed,
          phase: spec.phase,
        });
      }

      // 3 Layered Rippling Luminous Aurora Borealis Curtains (emerald-turquoise -> violet!)
      const curtainDefs = [
        {
          w: 94, h: 17.5, x: -4, y: 12.6, z: -38.5, rotX: 0.14, rotZ: -0.06,
          ampY: 1.55, ampZ: 2.8, freq: 0.11, speed: 0.62, baseOpacity: 0.54, texIdx: 0,
        },
        {
          w: 80, h: 15.0, x: 3, y: 11.4, z: -33.5, rotX: 0.22, rotZ: 0.05,
          ampY: 1.35, ampZ: 2.4, freq: 0.14, speed: 0.84, baseOpacity: 0.64, texIdx: 1,
        },
        {
          w: 66, h: 12.0, x: -8, y: 13.4, z: -29.0, rotX: 0.28, rotZ: -0.09,
          ampY: 1.05, ampZ: 1.9, freq: 0.18, speed: 1.06, baseOpacity: 0.44, texIdx: 2,
        },
      ];

      for (let idx = 0; idx < curtainDefs.length; idx++) {
        const d = curtainDefs[idx];
        const geom = new THREE.PlaneGeometry(d.w, d.h, 42, 6);
        const basePos = new Float32Array(geom.attributes.position.array);
        const mat = new THREE.MeshBasicMaterial({
          map: this.auroraTextures[d.texIdx],
          color: 0xffffff,
          transparent: true,
          opacity: d.baseOpacity,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(d.x, d.y, d.z);
        mesh.rotation.set(d.rotX, 0, d.rotZ);
        this.envGroup.add(mesh);
        this.auroraCurtains.push({
          mesh,
          mat,
          basePos,
          ampY: d.ampY,
          ampZ: d.ampZ,
          freq: d.freq,
          speed: d.speed,
          baseOpacity: d.baseOpacity,
          phase: idx * 2.1,
        });
      }

      // Atmospheric misty chasm haze planes (layered between mountain ranges)
      const mistSpecs = [
        { w: 120, h: 15, y: -7.5, z: -24.5, baseOpacity: 0.34 },
        { w: 96, h: 12, y: -8.6, z: -15.5, baseOpacity: 0.24 },
      ];
      for (const ms of mistSpecs) {
        const mat = new THREE.MeshBasicMaterial({
          map: this.horizonMistTex,
          color: 0x9ecaff,
          transparent: true,
          opacity: ms.baseOpacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), mat);
        mesh.position.set(0, ms.y, ms.z);
        this.envGroup.add(mesh);
        this.mistPlanes.push({ mesh, mat, baseOpacity: ms.baseOpacity });
      }

      // Drifting 3D Puffy Alpine Clouds
      const puffGeom = new THREE.IcosahedronGeometry(1, 1);
      this.cloudMat = new THREE.MeshStandardMaterial({
        color: 0xd6e9ff,
        emissive: 0x263864,
        emissiveIntensity: 0.38,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: true,
        transparent: true,
        opacity: 0.24,
      });

      for (let i = 0; i < 10; i++) {
        const grp = new THREE.Group();
        const puffs = 3 + (i % 3);
        for (let p = 0; p < puffs; p++) {
          const m = new THREE.Mesh(puffGeom, this.cloudMat);
          const s = 0.72 + Math.random() * 0.85;
          m.scale.set(s * 1.55, s * 0.5, s * 0.78);
          m.position.set(
            (p - (puffs - 1) / 2) * 1.45,
            (Math.random() - 0.5) * 0.42,
            (Math.random() - 0.5) * 0.48
          );
          grp.add(m);
        }
        const z = -10 - Math.random() * 15;
        grp.position.set((Math.random() - 0.5) * 62, 1.5 + Math.random() * 11, z);
        const scale = 0.82 + Math.random() * 0.75;
        grp.scale.setScalar(scale);
        this.envGroup.add(grp);
        this.cloudEntries.push({
          group: grp,
          speed: 0.42 + Math.random() * 0.7,
          bobPhase: Math.random() * Math.PI * 2,
          baseY: grp.position.y,
        });
      }
    }

    _rebuildMountains(pal) {
      for (const m of this.mountainMeshes) {
        this.envGroup.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      }
      this.mountainMeshes = [];

      const cTop = new THREE.Color(pal.top);
      const cMid = new THREE.Color(pal.mid);
      const cHorizon = new THREE.Color(pal.horizon);
      const cTrim = new THREE.Color(pal.trim);
      const cGlow = new THREE.Color(pal.glow);
      const snowWhite = new THREE.Color(0xeef8ff);

      const layers = [
        {
          w: 102, h: 19.5, d: 15, seed: 1.05, peaks: 5, z: -30.5, y: -15.6,
          base: cMid.clone().multiplyScalar(0.54),
          snow: cHorizon.clone().lerp(snowWhite, 0.52),
          rim: cGlow.clone().lerp(snowWhite, 0.55),
        },
        {
          w: 84, h: 15.2, d: 12, seed: 2.75, peaks: 6, z: -21.0, y: -14.4,
          base: cTop.clone().lerp(cMid, 0.52).multiplyScalar(0.76),
          snow: cTrim.clone().lerp(snowWhite, 0.62),
          rim: snowWhite.clone(),
        },
        {
          w: 68, h: 10.6, d: 9.5, seed: 4.4, peaks: 7, z: -12.8, y: -13.1,
          base: cTop.clone().multiplyScalar(0.8),
          snow: cTrim.clone().lerp(snowWhite, 0.52),
          rim: cTrim.clone().lerp(snowWhite, 0.72),
        },
      ];

      for (const L of layers) {
        const mesh = createMountainRangeMesh(L.w, L.h, L.d, L.seed, L.peaks, L.base, L.snow, L.rim);
        mesh.position.set(0, L.y, L.z);
        this.envGroup.add(mesh);
        this.mountainMeshes.push(mesh);
      }

      // Tint chasm mist bands to match stage horizon glow + icy cyan twilight
      for (let i = 0; i < this.mistPlanes.length; i++) {
        const mp = this.mistPlanes[i];
        mp.mat.color.copy(cHorizon).lerp(cGlow, 0.35).lerp(cTrim, 0.38);
      }
    }

    // -----------------------------------------------------------------------
    // 3D DRIFTING SNOW & GLITTERING DIAMOND DUST
    // -----------------------------------------------------------------------
    _setupSnow3D() {
      // Layer 1: Soft falling alpine snow
      const count = 250;
      const positions = new Float32Array(count * 3);
      this.snowData = [];
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 46;
        const y = (Math.random() - 0.5) * 27;
        const z = -10 + Math.random() * 17;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        this.snowData.push({
          vx: -1.15 - Math.random() * 1.45,
          vy: -0.95 - Math.random() * 1.35,
          wobble: Math.random() * Math.PI * 2,
        });
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.25,
        map: this.softDotTex,
        color: 0xeaf7ff,
        transparent: true,
        opacity: 0.76,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.snowPoints = new THREE.Points(geom, mat);
      this.scene.add(this.snowPoints);

      // Layer 2: Sparkling diamond dust motes catching aurora & crystal light
      const dCount = 58;
      const dPos = new Float32Array(dCount * 3);
      this.diamondDustData = [];
      for (let i = 0; i < dCount; i++) {
        dPos[i * 3] = (Math.random() - 0.5) * 40;
        dPos[i * 3 + 1] = (Math.random() - 0.5) * 22;
        dPos[i * 3 + 2] = -3 + Math.random() * 8;
        this.diamondDustData.push({
          vx: -0.6 - Math.random() * 0.9,
          vy: -0.25 - Math.random() * 0.65,
          wobble: Math.random() * Math.PI * 2,
        });
      }
      const dGeom = new THREE.BufferGeometry();
      dGeom.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
      this.diamondDustMat = new THREE.PointsMaterial({
        size: 0.52,
        map: this.starFlareTex,
        color: 0x9ef8ff,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.diamondDustPoints = new THREE.Points(dGeom, this.diamondDustMat);
      this.scene.add(this.diamondDustPoints);
    }

    // -----------------------------------------------------------------------
    // HEROIC 3D ALPINE CLIMBER, SILKY FLOWING RIBBON SCARF & AFTERIMAGES
    // -----------------------------------------------------------------------
    _setupPlayer3D() {
      this.playerRoot = new THREE.Group();
      this.playerScaleGroup = new THREE.Group(); // bottom-center pivot for squash & stretch
      this.playerTurnGroup = new THREE.Group();  // smooth Y rotation toward facing direction
      this.playerScaleGroup.add(this.playerTurnGroup);
      this.playerRoot.add(this.playerScaleGroup);

      // Materials (scarf/beanie accent updates dynamically with dash state!)
      this.playerHairMat = new THREE.MeshStandardMaterial({
        color: 0xff425c,
        emissive: 0xd91c42,
        emissiveIntensity: 0.5,
        roughness: 0.36,
        metalness: 0.08,
      });
      this.scarfRibbonMat = new THREE.MeshStandardMaterial({
        color: 0xff4a64,
        emissive: 0xe62044,
        emissiveIntensity: 0.62,
        roughness: 0.32,
        metalness: 0.06,
        side: THREE.DoubleSide,
      });
      this.scarfGlowMat = new THREE.MeshBasicMaterial({
        color: 0xff6b7a,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const jacketMat = new THREE.MeshStandardMaterial({
        color: 0x384b6e,
        emissive: 0x0e1830,
        roughness: 0.62,
        metalness: 0.14,
      });
      const jacketTrimMat = new THREE.MeshStandardMaterial({
        color: 0x627aa6,
        roughness: 0.52,
        metalness: 0.2,
      });
      const packMat = new THREE.MeshStandardMaterial({
        color: 0x26324d,
        roughness: 0.72,
        metalness: 0.15,
      });
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xffd5c0,
        roughness: 0.58,
        metalness: 0.02,
      });
      const bootMat = new THREE.MeshStandardMaterial({
        color: 0x1a2036,
        roughness: 0.65,
        metalness: 0.18,
      });
      const goggleFrameMat = new THREE.MeshStandardMaterial({
        color: 0xdbe6f5,
        roughness: 0.28,
        metalness: 0.55,
      });
      const goggleLensMat = new THREE.MeshStandardMaterial({
        color: 0x7ef6ff,
        emissive: 0x36c8ff,
        emissiveIntensity: 0.58,
        roughness: 0.12,
        metalness: 0.78,
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x11152b });
      const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      // Sturdy alpine boots (height 0.14)
      const bootGeom = new THREE.BoxGeometry(0.145, 0.14, 0.22);
      this.leftBoot = new THREE.Mesh(bootGeom, bootMat);
      this.leftBoot.position.set(-0.11, 0.07, 0);
      this.leftBoot.castShadow = true;
      this.rightBoot = new THREE.Mesh(bootGeom, bootMat);
      this.rightBoot.position.set(0.11, 0.07, 0);
      this.rightBoot.castShadow = true;
      this.playerTurnGroup.add(this.leftBoot, this.rightBoot);

      // Stylized quilted alpine puffer jacket torso
      const jacketGeom = new THREE.CylinderGeometry(0.19, 0.26, 0.39, 10);
      const jacket = new THREE.Mesh(jacketGeom, jacketMat);
      jacket.position.set(0, 0.29, 0);
      jacket.castShadow = true;
      this.playerTurnGroup.add(jacket);

      // Subtle puffer jacket quilting ridges
      const quiltGeom = new THREE.TorusGeometry(0.22, 0.024, 6, 14);
      quiltGeom.rotateX(Math.PI / 2);
      const q1 = new THREE.Mesh(quiltGeom, jacketTrimMat);
      q1.position.set(0, 0.24, 0);
      const q2 = new THREE.Mesh(quiltGeom, jacketTrimMat);
      q2.position.set(0, 0.35, 0);
      q2.scale.setScalar(0.92);
      this.playerTurnGroup.add(q1, q2);

      // Compact climber backpack
      const packGeom = new THREE.BoxGeometry(0.25, 0.27, 0.14);
      const pack = new THREE.Mesh(packGeom, packMat);
      pack.position.set(0, 0.31, -0.21);
      pack.castShadow = true;
      this.playerTurnGroup.add(pack);

      // Plush wrapped glowing scarf collar
      const collarGeom = new THREE.TorusGeometry(0.21, 0.075, 8, 16);
      collarGeom.rotateX(Math.PI / 2);
      const collar = new THREE.Mesh(collarGeom, this.playerHairMat);
      collar.position.set(0, 0.47, 0);
      this.playerTurnGroup.add(collar);

      // Head
      const headGeom = new THREE.SphereGeometry(0.245, 14, 12);
      const head = new THREE.Mesh(headGeom, skinMat);
      head.scale.set(1.06, 0.96, 0.96);
      head.position.set(0, 0.65, 0);
      head.castShadow = true;
      this.playerTurnGroup.add(head);

      // Knit alpine beanie + fluffy back hair tuft
      const crownGeom = new THREE.SphereGeometry(0.268, 14, 10);
      const crown = new THREE.Mesh(crownGeom, this.playerHairMat);
      crown.scale.set(1.1, 0.76, 1.08);
      crown.position.set(0, 0.78, -0.02);
      crown.castShadow = true;
      this.playerTurnGroup.add(crown);

      const beanieRimGeom = new THREE.TorusGeometry(0.242, 0.042, 8, 16);
      beanieRimGeom.rotateX(Math.PI / 2);
      const beanieRim = new THREE.Mesh(beanieRimGeom, this.playerHairMat);
      beanieRim.position.set(0, 0.74, -0.01);
      this.playerTurnGroup.add(beanieRim);

      // Signature alpine snow goggles resting on forehead (inspired by cover art!)
      const gogglesGroup = new THREE.Group();
      gogglesGroup.position.set(0, 0.76, 0.21);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.07), goggleFrameMat);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.072, 0.082), goggleLensMat);
      gogglesGroup.add(frame, lens);
      this.playerTurnGroup.add(gogglesGroup);

      const tuftGeom = new THREE.DodecahedronGeometry(0.145, 0);
      this.hairTuft = new THREE.Mesh(tuftGeom, this.playerHairMat);
      this.hairTuft.position.set(-0.2, 0.67, -0.04);
      this.playerTurnGroup.add(this.hairTuft);

      // Expressive eyes group
      this.eyesGroup = new THREE.Group();
      this.eyesGroup.position.set(0, 0.62, 0.21);
      const eyeGeom = new THREE.BoxGeometry(0.062, 0.092, 0.04);
      this.leftEye = new THREE.Mesh(eyeGeom, eyeMat);
      this.leftEye.position.set(-0.08, 0, 0);
      this.rightEye = new THREE.Mesh(eyeGeom, eyeMat);
      this.rightEye.position.set(0.08, 0, 0);

      const glintGeom = new THREE.BoxGeometry(0.024, 0.024, 0.045);
      const glintL = new THREE.Mesh(glintGeom, catchlightMat);
      glintL.position.set(0.014, 0.024, 0.005);
      this.leftEye.add(glintL);
      const glintR = new THREE.Mesh(glintGeom, catchlightMat);
      glintR.position.set(0.014, 0.024, 0.005);
      this.rightEye.add(glintR);

      this.eyesGroup.add(this.leftEye, this.rightEye);
      this.playerTurnGroup.add(this.eyesGroup);

      // Dynamic glow light attached to player
      this.playerLight = new THREE.PointLight(0xff5d73, 1.35, 6.5, 1.7);
      this.playerLight.position.set(0, 0.55, 0.68);
      this.playerRoot.add(this.playerLight);

      this.scene.add(this.playerRoot);
      this.playerFacingYaw = 0.28;

      // Long silky connected 3D flowing scarf ribbon (8 smooth trail nodes!)
      this.scarfNodeCount = 8;
      this.scarfRibbonGeom = this._createRibbonGeometry(this.scarfNodeCount);
      this.scarfRibbonMesh = new THREE.Mesh(this.scarfRibbonGeom, this.scarfRibbonMat);
      this.scarfRibbonMesh.frustumCulled = false;
      this.scene.add(this.scarfRibbonMesh);

      // Soft luminous energy aura ribbon trailing the scarf (pops during dashes & 2x DASH!)
      this.scarfGlowGeom = this._createRibbonGeometry(this.scarfNodeCount);
      this.scarfGlowMesh = new THREE.Mesh(this.scarfGlowGeom, this.scarfGlowMat);
      this.scarfGlowMesh.frustumCulled = false;
      this.scene.add(this.scarfGlowMesh);

      // Translucent 3D dash afterimage ghost pool
      this.afterimagePool = [];
      const ghostGeom = new THREE.CylinderGeometry(0.24, 0.28, 0.78, 8);
      for (let i = 0; i < 16; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x4ef2ff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const m = new THREE.Mesh(ghostGeom, mat);
        m.visible = false;
        this.fxGroup.add(m);
        this.afterimagePool.push(m);
      }
    }

    _createRibbonGeometry(nodeCount) {
      const geom = new THREE.BufferGeometry();
      const positions = new Float32Array(nodeCount * 2 * 3);
      const indices = [];
      for (let i = 0; i < nodeCount - 1; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
      geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geom.setIndex(indices);
      return geom;
    }

    // -----------------------------------------------------------------------
    // 3D PARTICLE, RING, WIND STREAK, SNOW PUFF & DEBRIS POOLS
    // -----------------------------------------------------------------------
    _setupFXPools() {
      // Instanced 3D particles (syncs directly with game.particles)
      this.maxParticles = 340;
      const pMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.94,
      });
      this.particleInstanced = new THREE.InstancedMesh(
        this.sharedGeoms.particleCube,
        pMat,
        this.maxParticles
      );
      this.particleInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.particleInstanced.frustumCulled = false;
      this.particleInstanced.count = 0;
      this.fxGroup.add(this.particleInstanced);

      // Pooled 3D expanding shockwave rings
      this.ringPool = [];
      for (let i = 0; i < 20; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x4ef2ff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const m = new THREE.Mesh(this.sharedGeoms.ringTorus, mat);
        m.visible = false;
        this.fxGroup.add(m);
        this.ringPool.push(m);
      }

      // Pooled 3D shattering crumble debris cubes
      this.maxDebris = 96;
      const dMat = new THREE.MeshStandardMaterial({
        color: 0xc98b63,
        roughness: 0.78,
        metalness: 0.08,
        flatShading: true,
      });
      this.debrisInstanced = new THREE.InstancedMesh(
        this.sharedGeoms.debrisCube,
        dMat,
        this.maxDebris
      );
      this.debrisInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.debrisInstanced.frustumCulled = false;
      this.debrisInstanced.count = 0;
      this.fxGroup.add(this.debrisInstanced);

      // Pooled 3D gleaming translucent cyan crystal shatter shards!
      this.maxCrystalDebris = 64;
      const cDebrisMat = new THREE.MeshStandardMaterial({
        color: 0x8efaff,
        emissive: 0x24e6ff,
        emissiveIntensity: 0.95,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.9,
        flatShading: true,
      });
      this.crystalDebrisInstanced = new THREE.InstancedMesh(
        this.sharedGeoms.crystalShard,
        cDebrisMat,
        this.maxCrystalDebris
      );
      this.crystalDebrisInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.crystalDebrisInstanced.frustumCulled = false;
      this.crystalDebrisInstanced.count = 0;
      this.fxGroup.add(this.crystalDebrisInstanced);

      // Crisp icy wind-streak blades triggered on dash!
      this.windStreakPool = [];
      this.windStreaks = [];
      for (let i = 0; i < 18; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x9ef9ff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const m = new THREE.Mesh(this.sharedGeoms.windStreak, mat);
        m.visible = false;
        this.fxGroup.add(m);
        this.windStreakPool.push(m);
      }

      // Glowing landing / jump / wall-kick snow puff sprites!
      this.snowPuffPool = [];
      this.snowPuffs = [];
      for (let i = 0; i < 28; i++) {
        const mat = new THREE.SpriteMaterial({
          map: this.softDotTex,
          color: 0xe6f8ff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(mat);
        sp.visible = false;
        this.fxGroup.add(sp);
        this.snowPuffPool.push(sp);
      }

      // Vivid crystal-shatter / dash dynamic flash point light + star-flare burst sprite!
      this.flashLight = new THREE.PointLight(0x5ef8ff, 0, 10.5, 1.5);
      this.fxGroup.add(this.flashLight);
      this.flashFlare = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.starFlareTex,
          color: 0xc8fcff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.flashFlare.visible = false;
      this.fxGroup.add(this.flashFlare);
      this.flashState = { life: 0, maxLife: 0.28, baseIntensity: 4.5, maxScale: 4.4 };
    }

    // -----------------------------------------------------------------------
    // ACTION FX HOOKS (Called cleanly by game.js on dash, crystal shatter, landing)
    // -----------------------------------------------------------------------
    onDashBurst(px, py, dirX, dirY, isBoosted) {
      const wx = toWX(px);
      const wy = toWY(py);
      const dVecX = dirX;
      const dVecY = -dirY; // screen Y down -> world Y up

      // Spawn crisp icy wind-streaks shooting along the dash vector
      for (let i = 0; i < 9; i++) {
        if (this.windStreaks.length >= this.windStreakPool.length) {
          this.windStreaks.shift();
        }
        const spreadX = (Math.random() - 0.5) * 1.1;
        const spreadY = (Math.random() - 0.5) * 1.1;
        const spd = 9.5 + Math.random() * 8.5;
        this.windStreaks.push({
          x: wx + spreadX * 0.45 - dVecX * (0.2 + Math.random() * 0.5),
          y: wy + spreadY * 0.45 - dVecY * (0.2 + Math.random() * 0.5),
          z: 0.15 + (Math.random() - 0.5) * 0.7,
          vx: dVecX * spd + spreadX * 1.2,
          vy: dVecY * spd + spreadY * 1.2,
          dirX: dVecX,
          dirY: dVecY,
          len: 0.85 + Math.random() * 1.15,
          life: 0.18 + Math.random() * 0.1,
          maxLife: 0.28,
          color: i % 3 === 0 ? (isBoosted ? 0x62fbff : 0xff7b6b) : 0xbcfbff,
        });
      }

      // Trigger crisp dash energy light flash
      this.flashLight.position.set(wx, wy, 0.8);
      this.flashLight.color.setHex(isBoosted ? 0x4ef6ff : 0xff7d8a);
      this.flashFlare.position.set(wx, wy, 0.65);
      this.flashFlare.material.color.setHex(isBoosted ? 0xbefcff : 0xffc6b8);
      this.flashState.life = 0.2;
      this.flashState.maxLife = 0.2;
      this.flashState.baseIntensity = 3.2;
      this.flashState.maxScale = 3.4;
    }

    onCrystalShatter(px, py, isDoubleDash) {
      const wx = toWX(px);
      const wy = toWY(py);

      // Blazing cyan crystal-shatter light flash + star-flare burst!
      this.flashLight.position.set(wx, wy, 0.85);
      this.flashLight.color.setHex(isDoubleDash ? 0x38f8ff : 0x68faff);
      this.flashFlare.position.set(wx, wy, 0.7);
      this.flashFlare.material.color.setHex(0xd8feff);
      this.flashState.life = 0.3;
      this.flashState.maxLife = 0.3;
      this.flashState.baseIntensity = isDoubleDash ? 5.6 : 4.4;
      this.flashState.maxScale = isDoubleDash ? 5.2 : 4.2;

      // Exploding 3D faceted cyan crystal shards!
      for (let i = 0; i < 12; i++) {
        if (this.crystalDebrisList.length >= this.maxCrystalDebris) {
          this.crystalDebrisList.shift();
        }
        const ang = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.35;
        const spd = 2.8 + Math.random() * 4.2;
        this.crystalDebrisList.push({
          x: wx,
          y: wy,
          z: (Math.random() - 0.5) * 0.3,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 1.4,
          vz: (Math.random() - 0.5) * 3.2,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          vrx: (Math.random() - 0.5) * 14,
          vry: (Math.random() - 0.5) * 14,
          scale: 0.75 + Math.random() * 0.85,
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85,
        });
      }
    }

    onSnowPuff(px, py, count = 7, intensity = 1.0) {
      const wx = toWX(px);
      const wy = toWY(py);
      const n = Math.min(count, 10);
      for (let i = 0; i < n; i++) {
        if (this.snowPuffs.length >= this.snowPuffPool.length) {
          this.snowPuffs.shift();
        }
        const side = i % 2 === 0 ? 1 : -1;
        this.snowPuffs.push({
          x: wx + (Math.random() - 0.5) * 0.45,
          y: wy + 0.08 + Math.random() * 0.14,
          z: 0.25 + (Math.random() - 0.5) * 0.45,
          vx: side * (0.9 + Math.random() * 2.2) * intensity,
          vy: (0.45 + Math.random() * 1.15) * intensity,
          size: (0.42 + Math.random() * 0.42) * clamp(intensity, 0.75, 1.35),
          life: 0.32 + Math.random() * 0.18,
          maxLife: 0.5,
        });
      }
    }

    // -----------------------------------------------------------------------
    // STAGE BUILDER (Called whenever a stage loads)
    // -----------------------------------------------------------------------
    buildStage(game, stageDef, stageIdx) {
      // Clear previous stage meshes & dispose stage-specific assets
      while (this.stageGroup.children.length > 0) {
        this.stageGroup.remove(this.stageGroup.children[0]);
      }
      for (const item of this.stageDisposable) {
        if (item && typeof item.dispose === "function") item.dispose();
      }
      this.stageDisposable = [];
      this.crumbleEntries = [];
      this.springEntries = [];
      this.crystalEntries = [];
      this.moverEntries = [];
      this.starEntry = null;
      this.goalEntry = null;
      this.debrisList = [];
      this.crystalDebrisList = [];
      this.windStreaks = [];
      this.snowPuffs = [];

      const pal = stageDef.palette;

      // Update sky, fog, lights, aurora & mountains to stage palette
      if (this.skyTexture) this.skyTexture.dispose();
      this.skyTexture = createSkyTexture(pal);
      this.skyMesh.material.map = this.skyTexture;
      this.skyMesh.material.needsUpdate = true;

      this.scene.fog.color.set(pal.mid).lerp(new THREE.Color(pal.top), 0.35);
      this.renderer.setClearColor(new THREE.Color(pal.top), 1);

      this.hemiLight.color.set(pal.trim).lerp(new THREE.Color(0xdcf4ff), 0.42);
      this.hemiLight.groundColor.set(pal.horizon);
      this.rimLight.color.set(pal.glow);
      this.fillLight.color.set(pal.trim).lerp(new THREE.Color(0x52f8ff), 0.35);

      // Keep gorgeous vibrant aurora visible on EVERY stage, intensifying toward the summit!
      const auroraBoost = 0.88 + stageIdx * 0.045;
      for (const ac of this.auroraCurtains) {
        ac.stageScale = clamp(auroraBoost, 0.85, 1.3);
        ac.mat.opacity = clamp(ac.baseOpacity * ac.stageScale, 0.25, 0.82);
      }

      this.cloudMat.emissive.set(pal.top);
      this.cloudMat.opacity = 0.22;

      this._rebuildMountains(pal);

      // 1. HANDCRAFTED SNOWY CLIFF DIORAMA (Textured stone + puffy snowcaps + cyan icicles + frosted edges)
      this._buildSolids(game, pal);

      // 2. SPIKES (Sharp gleaming 3D crimson metallic pyramids)
      this._buildSpikes(game);

      // 3. YELLOW SPRINGS (3D coiled launch pads)
      this._buildSprings(game);

      // 4. CRUMBLING PLATFORMS (Textured cracked ledges + respawn wireframe)
      this._buildCrumbles(game);

      // 5. MOVING PLATFORMS & GLOWING 3D RAILS
      this._buildMovers(game);

      // 6. BLAZING CYAN DASH CRYSTALS (Multifaceted diamond + prism shell + star-flare + orbiting shards)
      this._buildCrystals(game);

      // 7. GLEAMING GOLDEN STAR (Beveled 3D star + golden star-flare halo)
      this._buildStar(game);

      // 8. SHIMMERING VORTEX GOAL PORTAL (Double torus + swirling vortex disc + vortex particles)
      this._buildGoal(game);
    }

    _track(resource) {
      this.stageDisposable.push(resource);
      return resource;
    }

    _buildSolids(game, pal) {
      const solids = game.solids;
      if (solids.length === 0) return;

      const stoneBase = new THREE.Color(pal.stone).multiplyScalar(0.84);
      const trimCol = new THREE.Color(pal.trim);
      const snowTopCol = trimCol.clone().lerp(new THREE.Color(0xf6fcff), 0.72);
      const iceRimCol = trimCol.clone().lerp(new THREE.Color(0xb8f7ff), 0.55);

      // Build hazard occupancy lookup so decorative icicles NEVER overlap spikes or springs!
      const hazardCells = new Set();
      for (const sp of game.spikes) {
        hazardCells.add(`${sp.r},${sp.c}`);
      }
      for (const s of game.springs) {
        const sr = Math.floor(s.y / TILE);
        const sc = Math.floor((s.x + s.w / 2) / TILE);
        hazardCells.add(`${sr},${sc}`);
      }

      // 1. Textured alpine dark-slate stone blocks
      const bodyMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.stoneTex,
          bumpMap: this.stoneBumpTex,
          bumpScale: 0.045,
          roughness: 0.76,
          metalness: 0.14,
        })
      );
      const bodyInst = new THREE.InstancedMesh(this.sharedGeoms.stoneBody, bodyMat, solids.length);
      bodyInst.castShadow = true;
      bodyInst.receiveShadow = true;

      // 2. Deep recessed dark rock backing for dramatic cliff diorama thickness
      const backMat = this._track(
        new THREE.MeshStandardMaterial({
          color: stoneBase.clone().multiplyScalar(0.5),
          roughness: 0.92,
          metalness: 0.06,
        })
      );
      const backInst = new THREE.InstancedMesh(this.sharedGeoms.stoneBack, backMat, solids.length);
      backInst.receiveShadow = true;

      const topTiles = [];
      const rimEdges = [];
      const iciclePlacements = [];
      const dummy = this._dummy;
      const cTmp = this._tmpColor;

      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        const wx = toWX(s.x + s.w / 2);
        const wy = toWY(s.y + s.h / 2);
        const hVal = hash2(s.c, s.r);
        const zJitter = (hVal - 0.5) * 0.06;

        dummy.position.set(wx, wy, zJitter);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(i, dummy.matrix);

        // Handcrafted slate tone shift per cliff block
        const shade = 0.84 + hVal * 0.28;
        cTmp.copy(stoneBase).multiplyScalar(shade);
        bodyInst.setColorAt(i, cTmp);

        // Deep cliff backing
        dummy.position.set(wx, wy, -1.06);
        dummy.updateMatrix();
        backInst.setMatrixAt(i, dummy.matrix);

        const upEmpty = s.r > 0 && !game.solidGrid[s.r - 1][s.c];
        const downEmpty = s.r < ROWS - 1 && !game.solidGrid[s.r + 1][s.c];
        const leftEmpty = s.c > 0 && !game.solidGrid[s.r][s.c - 1];
        const rightEmpty = s.c < COLS - 1 && !game.solidGrid[s.r][s.c + 1];

        if (upEmpty) {
          topTiles.push({ wx, wy, hVal, leftEmpty, rightEmpty });
        }

        // Frosted edge rim highlights on exposed vertical walls for razor-sharp gap readability!
        if (leftEmpty && s.r > 0 && s.r < ROWS - 1) {
          rimEdges.push({ x: wx - 0.49, y: wy, z: 0.78 });
        }
        if (rightEmpty && s.r > 0 && s.r < ROWS - 1) {
          rimEdges.push({ x: wx + 0.49, y: wy, z: 0.78 });
        }

        // Gleaming translucent cyan icicles hanging under overhanging stone blocks!
        // Skip outer top ceiling border (r === 0) occasionally for organic clustering, and NEVER hang above spikes/springs!
        if (downEmpty && !hazardCells.has(`${s.r + 1},${s.c}`)) {
          const isOverhang = s.r > 0;
          if (isOverhang || hVal > 0.42) {
            const count = isOverhang ? 2 + (hVal > 0.55 ? 1 : 0) : 1 + (hVal > 0.75 ? 1 : 0);
            for (let k = 0; k < count; k++) {
              const hk = hash2(s.c * 3 + k, s.r * 5 + k);
              const offX = ((k + 0.5) / count - 0.5) * 0.72 + (hk - 0.5) * 0.14;
              const len = 0.20 + hk * 0.25;
              const radScale = 0.7 + hk * 0.55;
              iciclePlacements.push({
                x: wx + offX,
                y: wy - 0.49 - len * 0.46,
                z: 0.62 + (hk - 0.5) * 0.16,
                len,
                radScale,
                rotY: hk * Math.PI * 2,
              });
            }
          }
        }
      }

      bodyInst.instanceMatrix.needsUpdate = true;
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      backInst.instanceMatrix.needsUpdate = true;
      this.stageGroup.add(bodyInst, backInst);

      // 3. Lush puffy overhanging snowdrifts on top of exposed stone ledges!
      if (topTiles.length > 0) {
        const snowCapMat = this._track(
          new THREE.MeshStandardMaterial({
            color: snowTopCol,
            map: this.snowTex,
            emissive: trimCol,
            emissiveIntensity: 0.22,
            roughness: 0.34,
            metalness: 0.06,
          })
        );
        const capInst = new THREE.InstancedMesh(this.sharedGeoms.snowCap, snowCapMat, topTiles.length);
        capInst.receiveShadow = true;
        capInst.castShadow = true;

        // Sculpted overhanging snowdrift pillows along the front ledge rim
        const moundMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0xf4fbff,
            emissive: trimCol,
            emissiveIntensity: 0.18,
            roughness: 0.32,
            metalness: 0.04,
            flatShading: true,
          })
        );
        const moundInst = new THREE.InstancedMesh(
          this.sharedGeoms.snowMound,
          moundMat,
          topTiles.length * 2
        );
        moundInst.receiveShadow = true;

        let mIdx = 0;
        for (let i = 0; i < topTiles.length; i++) {
          const t = topTiles[i];
          const sx = t.leftEmpty || t.rightEmpty ? 1.03 : 1.01;
          dummy.position.set(t.wx, t.wy + 0.48, 0.04);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(sx, 0.92 + t.hVal * 0.18, 1.0);
          dummy.updateMatrix();
          capInst.setMatrixAt(i, dummy.matrix);

          // Two organic snowdrift pillows hugging the front-top cliff overhang
          for (let p = 0; p < 2; p++) {
            const hp = hash2(i * 2 + p, t.wx);
            const ox = (p === 0 ? -0.26 : 0.26) + (hp - 0.5) * 0.14;
            dummy.position.set(t.wx + ox, t.wy + 0.45 + hp * 0.04, 0.72 + hp * 0.08);
            dummy.rotation.set(0.1, hp * Math.PI, (hp - 0.5) * 0.2);
            dummy.scale.set(1.25 + hp * 0.45, 0.45 + hp * 0.2, 0.62 + hp * 0.25);
            dummy.updateMatrix();
            moundInst.setMatrixAt(mIdx++, dummy.matrix);
          }
        }
        capInst.instanceMatrix.needsUpdate = true;
        moundInst.instanceMatrix.needsUpdate = true;
        this.stageGroup.add(capInst, moundInst);
      }

      // 4. Subtle frosted vertical cliff rim highlights
      if (rimEdges.length > 0) {
        const rimMat = this._track(
          new THREE.MeshBasicMaterial({
            color: iceRimCol,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const rimInst = new THREE.InstancedMesh(this.sharedGeoms.edgeRim, rimMat, rimEdges.length);
        for (let i = 0; i < rimEdges.length; i++) {
          const e = rimEdges[i];
          dummy.position.set(e.x, e.y, e.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rimInst.setMatrixAt(i, dummy.matrix);
        }
        rimInst.instanceMatrix.needsUpdate = true;
        this.stageGroup.add(rimInst);
      }

      // 5. Gleaming translucent cyan icicles hanging underneath overhanging cliffs!
      if (iciclePlacements.length > 0) {
        const icicleMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0xbafaff,
            emissive: 0x26d4ff,
            emissiveIntensity: 0.44,
            roughness: 0.08,
            metalness: 0.18,
            transparent: true,
            opacity: 0.82,
            flatShading: true,
          })
        );
        const icicleInst = new THREE.InstancedMesh(
          this.sharedGeoms.icicle,
          icicleMat,
          iciclePlacements.length
        );
        for (let i = 0; i < iciclePlacements.length; i++) {
          const ic = iciclePlacements[i];
          dummy.position.set(ic.x, ic.y, ic.z);
          dummy.rotation.set(0, ic.rotY, 0);
          dummy.scale.set(ic.radScale, ic.len, ic.radScale);
          dummy.updateMatrix();
          icicleInst.setMatrixAt(i, dummy.matrix);
        }
        icicleInst.instanceMatrix.needsUpdate = true;
        this.stageGroup.add(icicleInst);
      }
    }

    _buildSpikes(game) {
      if (game.spikes.length === 0) return;

      const spikeMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xff2b4e,
          emissive: 0x8a0a22,
          emissiveIntensity: 0.72,
          roughness: 0.2,
          metalness: 0.65,
          flatShading: true,
        })
      );
      const baseMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x2a1f36,
          roughness: 0.52,
          metalness: 0.68,
        })
      );

      const perTile = 3;
      const totalCones = game.spikes.length * perTile * 2;
      const coneInst = new THREE.InstancedMesh(this.sharedGeoms.spikePyramid, spikeMat, totalCones);
      const baseInst = new THREE.InstancedMesh(this.sharedGeoms.spikeBase, baseMat, game.spikes.length);
      coneInst.castShadow = true;

      const dummy = this._dummy;
      let coneIdx = 0;

      for (let i = 0; i < game.spikes.length; i++) {
        const sp = game.spikes[i];
        const wx = toWX(sp.x + TILE / 2);
        const wy = toWY(sp.y + TILE / 2);

        let rotZ = 0;
        let baseOffX = 0;
        let baseOffY = -0.45;
        if (sp.dir === "^") {
          rotZ = 0;
          baseOffY = -0.45;
        } else if (sp.dir === "v") {
          rotZ = Math.PI;
          baseOffY = 0.45;
        } else if (sp.dir === "<") {
          rotZ = Math.PI / 2;
          baseOffX = 0.45;
          baseOffY = 0;
        } else if (sp.dir === ">") {
          rotZ = -Math.PI / 2;
          baseOffX = -0.45;
          baseOffY = 0;
        }

        dummy.position.set(wx + baseOffX, wy + baseOffY, 0);
        dummy.rotation.set(0, 0, rotZ);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        baseInst.setMatrixAt(i, dummy.matrix);

        for (let k = 0; k < perTile; k++) {
          const offsetAlong = (k - 1) * 0.31;
          for (const zRow of [-0.18, 0.18]) {
            let cx = wx;
            let cy = wy;
            if (sp.dir === "^") {
              cx = wx + offsetAlong;
              cy = wy - 0.18;
            } else if (sp.dir === "v") {
              cx = wx + offsetAlong;
              cy = wy + 0.18;
            } else if (sp.dir === "<") {
              cx = wx + 0.18;
              cy = wy + offsetAlong;
            } else if (sp.dir === ">") {
              cx = wx - 0.18;
              cy = wy + offsetAlong;
            }
            dummy.position.set(cx, cy, zRow);
            dummy.rotation.set(0, Math.PI / 4, rotZ);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            coneInst.setMatrixAt(coneIdx++, dummy.matrix);
          }
        }
      }

      coneInst.instanceMatrix.needsUpdate = true;
      baseInst.instanceMatrix.needsUpdate = true;
      this.stageGroup.add(coneInst, baseInst);
    }

    _buildSprings(game) {
      if (game.springs.length === 0) return;

      const baseMat = this._track(
        new THREE.MeshStandardMaterial({ color: 0x524572, roughness: 0.45, metalness: 0.65 })
      );
      const coilMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffe07d,
          emissive: 0x5a3e00,
          emissiveIntensity: 0.38,
          roughness: 0.25,
          metalness: 0.82,
        })
      );
      const padMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffaa1a,
          emissiveIntensity: 0.6,
          roughness: 0.22,
          metalness: 0.32,
        })
      );

      for (const s of game.springs) {
        const grp = new THREE.Group();
        const wx = toWX(s.x + s.w / 2);
        const baseY = toWY(s.y + s.h);
        grp.position.set(wx, baseY, 0);

        const base = new THREE.Mesh(this.sharedGeoms.springBase, baseMat);
        base.position.y = 0.05;
        grp.add(base);

        const coil = new THREE.Mesh(this.sharedGeoms.springCoil, coilMat);
        coil.position.y = 0.08;
        coil.scale.y = 0.28;
        grp.add(coil);

        const pad = new THREE.Mesh(this.sharedGeoms.springPad, padMat);
        pad.position.y = 0.38;
        pad.castShadow = true;
        grp.add(pad);

        this.stageGroup.add(grp);
        this.springEntries.push({ data: s, group: grp, coil, pad });
      }
    }

    _buildCrumbles(game) {
      if (game.crumbles.length === 0) return;

      const crackMat = this._track(new THREE.MeshBasicMaterial({ color: 0x2a1410 }));
      const crackGeom = this._track(new THREE.BoxGeometry(0.055, 0.38, 1.28));

      for (const c of game.crumbles) {
        const grp = new THREE.Group();
        const wx = toWX(c.x + c.w / 2);
        const wy = toWY(c.y + c.h / 2);
        grp.position.set(wx, wy, 0);

        const bodyMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0xb67b56,
            map: this.crumbleTex,
            emissive: 0x290c03,
            emissiveIntensity: 0.24,
            roughness: 0.82,
            metalness: 0.06,
            flatShading: true,
          })
        );
        const crustMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0xe8b982,
            map: this.snowTex,
            emissive: 0x3b1a06,
            emissiveIntensity: 0.22,
            roughness: 0.58,
          })
        );

        const solidGroup = new THREE.Group();
        const main = new THREE.Mesh(this.sharedGeoms.crumbleMain, bodyMat);
        main.castShadow = true;
        main.receiveShadow = true;
        solidGroup.add(main);

        const crust = new THREE.Mesh(this.sharedGeoms.crumbleCrust, crustMat);
        crust.position.y = 0.24;
        crust.receiveShadow = true;
        solidGroup.add(crust);

        const crack1 = new THREE.Mesh(crackGeom, crackMat);
        crack1.position.set(-0.18, -0.02, 0.02);
        crack1.rotation.z = 0.22;
        const crack2 = new THREE.Mesh(crackGeom, crackMat);
        crack2.position.set(0.2, -0.04, 0.02);
        crack2.rotation.z = -0.28;
        solidGroup.add(crack1, crack2);

        const ghostMat = this._track(
          new THREE.LineBasicMaterial({
            color: 0xffd7a0,
            transparent: true,
            opacity: 0.4,
          })
        );
        const ghost = new THREE.LineSegments(this.sharedGeoms.crumbleGhost, ghostMat);
        ghost.visible = false;

        grp.add(solidGroup, ghost);
        this.stageGroup.add(grp);

        this.crumbleEntries.push({
          data: c,
          group: grp,
          solidGroup,
          ghost,
          bodyMat,
          crustMat,
          ghostMat,
          baseX: wx,
          baseY: wy,
        });
      }
    }

    _buildMovers(game) {
      if (game.movers.length === 0) return;

      const railMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0x4ef2ff,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
        })
      );
      const pylonMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x76e6ff,
          emissive: 0x2db8e6,
          emissiveIntensity: 0.72,
          roughness: 0.28,
          metalness: 0.6,
        })
      );
      const deckMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x2d4570,
          map: this.stoneTex,
          emissive: 0x0d1b38,
          roughness: 0.42,
          metalness: 0.52,
        })
      );
      const rimMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xbaf8ff,
          map: this.snowTex,
          emissive: 0x4ef2ff,
          emissiveIntensity: 0.58,
          roughness: 0.22,
          metalness: 0.25,
        })
      );
      const runeMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffaa22,
          emissiveIntensity: 0.85,
          roughness: 0.18,
          metalness: 0.72,
        })
      );

      for (const m of game.movers) {
        const p1 = new THREE.Vector3(toWX(m.x1 + m.w / 2), toWY(m.y1 + m.h / 2), -0.58);
        const p2 = new THREE.Vector3(toWX(m.x2 + m.w / 2), toWY(m.y2 + m.h / 2), -0.58);
        const dist = p1.distanceTo(p2);
        if (dist > 0.05) {
          const railGeom = this._track(new THREE.CylinderGeometry(0.055, 0.055, dist, 8));
          const rail = new THREE.Mesh(railGeom, railMat);
          rail.position.copy(p1).add(p2).multiplyScalar(0.5);
          const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
          rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          this.stageGroup.add(rail);
        }

        const nodeGeom = this._track(new THREE.OctahedronGeometry(0.16, 0));
        const n1 = new THREE.Mesh(nodeGeom, pylonMat);
        n1.position.copy(p1);
        const n2 = new THREE.Mesh(nodeGeom, pylonMat);
        n2.position.copy(p2);
        this.stageGroup.add(n1, n2);

        const wUnits = m.w / TILE;
        const hUnits = m.h / TILE;
        const grp = new THREE.Group();

        const deckGeom = this._track(new THREE.BoxGeometry(wUnits, hUnits, 1.38));
        const deck = new THREE.Mesh(deckGeom, deckMat);
        deck.castShadow = true;
        deck.receiveShadow = true;
        grp.add(deck);

        const topStripGeom = this._track(new THREE.BoxGeometry(wUnits + 0.05, 0.11, 1.46));
        const topStrip = new THREE.Mesh(topStripGeom, rimMat);
        topStrip.position.y = hUnits / 2 - 0.015;
        grp.add(topStrip);

        const rune = new THREE.Mesh(this.sharedGeoms.moverRune, runeMat);
        rune.position.set(0, 0, 0.73);
        grp.add(rune);

        this.stageGroup.add(grp);
        this.moverEntries.push({ data: m, group: grp, rune });
      }
    }

    // BLAZING MULTIFACETED CYAN DASH CRYSTALS (Cover Art Hero Focal Point!)
    _buildCrystals(game) {
      if (game.crystals.length === 0) return;

      const coreMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x3ef8ff,
          emissive: 0x00dcff,
          emissiveIntensity: 1.25,
          roughness: 0.08,
          metalness: 0.28,
          transparent: true,
          opacity: 0.92,
          flatShading: true,
        })
      );
      const outerShellMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x9efaff,
          emissive: 0x6280ff, // subtle icy violet-cyan prism tint like the cover art!
          emissiveIntensity: 0.72,
          roughness: 0.05,
          metalness: 0.18,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          flatShading: true,
        })
      );
      const innerMat = this._track(new THREE.MeshBasicMaterial({ color: 0xf0ffff }));
      const edgeGlintMat = this._track(
        new THREE.LineBasicMaterial({
          color: 0xd8feff,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
        })
      );
      const shardMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0x8ef9ff,
          transparent: true,
          opacity: 0.92,
        })
      );
      const ringMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0x3ef6ff,
          transparent: true,
          opacity: 0.58,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const auraSpriteMat = this._track(
        new THREE.SpriteMaterial({
          map: this.softDotTex,
          color: 0x26ecff,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const flareSpriteMat = this._track(
        new THREE.SpriteMaterial({
          map: this.starFlareTex,
          color: 0xc8fdff,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );

      for (const d of game.crystals) {
        const grp = new THREE.Group();
        const wx = toWX(d.x);
        const wy = toWY(d.y);
        grp.position.set(wx, wy, 0);

        const activeGroup = new THREE.Group();

        // Layer 1: Multifaceted glowing cyan crystal body + crisp white-cyan facet edges
        const bodyGroup = new THREE.Group();
        const core = new THREE.Mesh(this.sharedGeoms.crystalCore, coreMat);
        bodyGroup.add(core);

        const edges = new THREE.LineSegments(this.sharedGeoms.crystalWire, edgeGlintMat);
        edges.scale.setScalar(1.015);
        bodyGroup.add(edges);

        // Layer 2: Translucent prism outer crystal shell
        const outerShell = new THREE.Mesh(this.sharedGeoms.crystalCore, outerShellMat);
        outerShell.scale.setScalar(1.18);
        bodyGroup.add(outerShell);

        // Layer 3: Blazing icy-white inner diamond heart (counter-rotates for shimmer!)
        const inner = new THREE.Mesh(this.sharedGeoms.crystalInner, innerMat);
        activeGroup.add(bodyGroup, inner);

        // Layer 4: Orbiting luminous energy halo ring
        const ring = new THREE.Mesh(this.sharedGeoms.crystalRing, ringMat);
        ring.rotation.x = Math.PI * 0.36;
        activeGroup.add(ring);

        // Layer 5: Soft radial cyan aura + crisp 4-point star-flare halo sprite!
        const aura = new THREE.Sprite(auraSpriteMat);
        aura.scale.set(2.6, 2.6, 1);
        activeGroup.add(aura);

        const flare = new THREE.Sprite(flareSpriteMat);
        flare.scale.set(2.35, 2.35, 1);
        flare.position.z = 0.24;
        activeGroup.add(flare);

        // Layer 6: 4 orbiting glowing ice shards
        const shards = [];
        for (let k = 0; k < 4; k++) {
          const sh = new THREE.Mesh(this.sharedGeoms.crystalShard, shardMat);
          activeGroup.add(sh);
          shards.push({
            mesh: sh,
            angleOffset: (k * Math.PI * 2) / 4,
            tilt: 0.4 + k * 0.36,
            radius: 0.56 + (k % 2) * 0.14,
          });
        }

        // Pulsing cyan PointLight illuminating surrounding snowdrifts & cliffs!
        const light = new THREE.PointLight(0x3af4ff, 1.75, 6.8, 1.65);
        light.position.set(0, 0, 0.58);
        grp.add(light);

        // Wireframe silhouette when on cooldown
        const wireMat = this._track(
          new THREE.LineBasicMaterial({
            color: 0x4ef2ff,
            transparent: true,
            opacity: 0.42,
          })
        );
        const wire = new THREE.LineSegments(this.sharedGeoms.crystalWire, wireMat);
        wire.visible = false;

        grp.add(activeGroup, wire);
        this.stageGroup.add(grp);

        this.crystalEntries.push({
          data: d,
          group: grp,
          activeGroup,
          bodyGroup,
          inner,
          ring,
          aura,
          flare,
          shards,
          wire,
          wireMat,
          light,
          baseY: wy,
        });
      }
    }

    // GLEAMING GOLDEN STAR WITH GOLDEN STAR-FLARE SPRITE
    _buildStar(game) {
      const st = game.starEntity;
      if (!st) return;

      const grp = new THREE.Group();
      const wx = toWX(st.x);
      const wy = toWY(st.y);
      grp.position.set(wx, wy, 0);

      const owned = st.previouslyOwned;
      const starMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd85c,
          emissive: 0xffa814,
          emissiveIntensity: owned ? 0.5 : 0.92,
          roughness: 0.14,
          metalness: 0.85,
          transparent: owned,
          opacity: owned ? 0.74 : 1.0,
        })
      );
      const mesh = new THREE.Mesh(this.sharedGeoms.star, starMat);
      mesh.castShadow = true;
      grp.add(mesh);

      const ringMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xffe98a,
          transparent: true,
          opacity: owned ? 0.28 : 0.58,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const ring = new THREE.Mesh(this.sharedGeoms.starRing, ringMat);
      grp.add(ring);

      const auraSprite = new THREE.Sprite(
        this._track(
          new THREE.SpriteMaterial({
            map: this.softDotTex,
            color: 0xffc844,
            transparent: true,
            opacity: owned ? 0.28 : 0.52,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      auraSprite.scale.set(2.3, 2.3, 1);
      grp.add(auraSprite);

      const flareSprite = new THREE.Sprite(
        this._track(
          new THREE.SpriteMaterial({
            map: this.starFlareTex,
            color: 0xfff0a0,
            transparent: true,
            opacity: owned ? 0.45 : 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      flareSprite.scale.set(2.2, 2.2, 1);
      flareSprite.position.z = 0.24;
      grp.add(flareSprite);

      const light = new THREE.PointLight(0xffd454, owned ? 0.7 : 1.55, 6.2, 1.7);
      light.position.z = 0.55;
      grp.add(light);

      this.stageGroup.add(grp);
      this.starEntry = {
        data: st,
        group: grp,
        mesh,
        ring,
        flareSprite,
        light,
        baseY: wy,
      };
    }

    // SHIMMERING GOAL PORTAL WITH SWIRLING VORTEX PARTICLES
    _buildGoal(game) {
      const g = game.goal;
      if (!g) return;

      const grp = new THREE.Group();
      const wx = toWX(g.x);
      const wy = toWY(g.y);
      grp.position.set(wx, wy, 0);

      const outerMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x6ff8ff,
          emissive: 0x42f0ff,
          emissiveIntensity: 0.98,
          roughness: 0.16,
          metalness: 0.58,
        })
      );
      const outerTorus = new THREE.Mesh(this.sharedGeoms.portalOuter, outerMat);
      grp.add(outerTorus);

      const innerMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd85e,
          emissive: 0xffb833,
          emissiveIntensity: 0.92,
          roughness: 0.18,
          metalness: 0.72,
        })
      );
      const innerTorus = new THREE.Mesh(this.sharedGeoms.portalInner, innerMat);
      grp.add(innerTorus);

      const coreMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xf4ecff,
          transparent: true,
          opacity: 0.95,
        })
      );
      const core = new THREE.Mesh(this.sharedGeoms.portalCore, coreMat);
      grp.add(core);

      // Swirling spiral vortex disc inside the portal
      const vortexMat = this._track(
        new THREE.MeshBasicMaterial({
          map: this.portalVortexTex,
          color: 0xc8b4ff,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const vortexDisc = new THREE.Mesh(this.sharedGeoms.portalVortexDisc, vortexMat);
      vortexDisc.position.z = -0.05;
      grp.add(vortexDisc);

      const haloMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xa77dff,
          transparent: true,
          opacity: 0.44,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const halo = new THREE.Mesh(this.sharedGeoms.portalHalo, haloMat);
      grp.add(halo);

      const glowSprite = new THREE.Sprite(
        this._track(
          new THREE.SpriteMaterial({
            map: this.softDotTex,
            color: 0x8e6bff,
            transparent: true,
            opacity: 0.68,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      glowSprite.scale.set(3.4, 3.4, 1);
      grp.add(glowSprite);

      const coreFlare = new THREE.Sprite(
        this._track(
          new THREE.SpriteMaterial({
            map: this.starFlareTex,
            color: 0xd8f8ff,
            transparent: true,
            opacity: 0.82,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      coreFlare.scale.set(2.2, 2.2, 1);
      coreFlare.position.z = 0.25;
      grp.add(coreFlare);

      // 28 Swirling 3D vortex particles spiraling into the portal!
      const vCount = 28;
      const vPos = new Float32Array(vCount * 3);
      const vCol = new Float32Array(vCount * 3);
      const vortexParticles = [];
      const cCyan = new THREE.Color(0x66fbff);
      const cViolet = new THREE.Color(0xc28cff);
      const cGold = new THREE.Color(0xffe07d);

      for (let i = 0; i < vCount; i++) {
        const phase = Math.random();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.55 + Math.random() * 0.55;
        const zAmp = (Math.random() - 0.5) * 0.65;
        vortexParticles.push({ phase, angle, speed, zAmp });
        const vc = i % 3 === 0 ? cCyan : i % 3 === 1 ? cViolet : cGold;
        vCol[i * 3] = vc.r;
        vCol[i * 3 + 1] = vc.g;
        vCol[i * 3 + 2] = vc.b;
      }
      const vGeom = this._track(new THREE.BufferGeometry());
      vGeom.setAttribute("position", new THREE.BufferAttribute(vPos, 3));
      vGeom.setAttribute("color", new THREE.BufferAttribute(vCol, 3));
      const vPtsMat = this._track(
        new THREE.PointsMaterial({
          size: 0.26,
          map: this.starFlareTex,
          vertexColors: true,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const vortexPoints = new THREE.Points(vGeom, vPtsMat);
      grp.add(vortexPoints);

      const light = new THREE.PointLight(0x9a84ff, 2.2, 8.0, 1.55);
      light.position.z = 0.72;
      grp.add(light);

      this.stageGroup.add(grp);
      this.goalEntry = {
        group: grp,
        outerTorus,
        innerTorus,
        core,
        vortexDisc,
        halo,
        glowSprite,
        coreFlare,
        vortexPoints,
        vortexParticles,
      };
    }

    // -----------------------------------------------------------------------
    // 3D SHATTERING CRUMBLE DEBRIS
    // -----------------------------------------------------------------------
    spawnCrumbleDebris(crumbleTile) {
      const cx = toWX(crumbleTile.x + crumbleTile.w / 2);
      const cy = toWY(crumbleTile.y + crumbleTile.h / 2);
      for (let i = 0; i < 7; i++) {
        if (this.debrisList.length >= this.maxDebris) this.debrisList.shift();
        this.debrisList.push({
          x: cx + (Math.random() - 0.5) * 0.75,
          y: cy + (Math.random() - 0.5) * 0.3,
          z: (Math.random() - 0.5) * 0.8,
          vx: (Math.random() - 0.5) * 3.2,
          vy: 0.5 + Math.random() * 2.2,
          vz: (Math.random() - 0.5) * 2.8,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          vrx: (Math.random() - 0.5) * 9,
          vry: (Math.random() - 0.5) * 9,
          scale: 0.55 + Math.random() * 0.7,
          life: 1.05 + Math.random() * 0.35,
          maxLife: 1.4,
        });
      }
    }

    // -----------------------------------------------------------------------
    // RESIZE & SCREEN PROJECTION
    // -----------------------------------------------------------------------
    resize(w, h) {
      this.viewW = Math.max(1, w);
      this.viewH = Math.max(1, h);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(this.viewW, this.viewH, false);

      const aspect = this.viewW / this.viewH;
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();

      // Compute exact perspective distance so entire 32x18 stage fits comfortably with breathing room
      const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
      const tanHalf = Math.tan(vFovRad / 2);
      const padH = 18.8;
      const padW = 33.2;
      const distY = padH / 2 / tanHalf;
      const distX = padW / 2 / (tanHalf * aspect);
      this.camBaseZ = Math.max(distY, distX) + 1.0;
    }

    // Project a 2D game-pixel coordinate (px, py) at depth z onto CSS viewport pixels
    projectPixelToScreen(px, py, z = 0.85) {
      this._tmpVec3.set(toWX(px), toWY(py), z);
      this._tmpVec3.project(this.camera);
      return {
        x: (this._tmpVec3.x * 0.5 + 0.5) * this.viewW,
        y: (-this._tmpVec3.y * 0.5 + 0.5) * this.viewH,
      };
    }

    // -----------------------------------------------------------------------
    // PER-FRAME SYNC & RENDER
    // -----------------------------------------------------------------------
    render(game, dt = 1 / 60) {
      const t = game.time;
      const safeDt = Math.min(0.05, Math.max(0.001, dt));

      // 1. Update dynamic perspective camera (subtle parallax shift toward player + screen shake)
      let targetX = 0;
      let targetY = 0;
      if (game.player) {
        const pwx = toWX(game.player.x + game.player.w / 2);
        const pwy = toWY(game.player.y + game.player.h / 2);
        targetX = clamp(pwx * 0.08, -1.25, 1.25);
        targetY = clamp(pwy * 0.06, -0.5, 0.5);
      }
      this.camOffsetX = lerp(this.camOffsetX, targetX, Math.min(1, safeDt * 6));
      this.camOffsetY = lerp(this.camOffsetY, targetY, Math.min(1, safeDt * 6));

      let shakeX = 0;
      let shakeY = 0;
      if (game.shakeTime > 0) {
        const mag = (game.shakeMag / TILE) * (game.shakeTime / 0.22);
        shakeX = (Math.random() - 0.5) * 2 * mag;
        shakeY = (Math.random() - 0.5) * 2 * mag;
      }

      this.camera.position.set(
        this.camOffsetX + shakeX,
        this.camOffsetY + 0.35 + shakeY,
        this.camBaseZ
      );
      this.camera.lookAt(this.camOffsetX * 0.35, this.camOffsetY * 0.32, 0);
      this.camera.updateMatrixWorld();

      // 2. Animate environment (3 aurora curtains, twinkling stars, clouds, snow & diamond dust)
      this._updateEnvironment(t, safeDt);

      // 3. Animate stage objects (crystals, stars, vortex portal, movers, springs, crumbles)
      this._updateStageObjects(game, t, safeDt);

      // 4. Sync 3D heroic climber & silky flowing scarf ribbon
      this._updatePlayer3D(game, t, safeDt);

      // 5. Sync 3D particles, rings, wind streaks, snow puffs, crystal shards & flash light
      this._updateFX(game, t, safeDt);

      // 6. Render WebGL frame
      this.renderer.render(this.scene, this.camera);
    }

    _updateEnvironment(t, dt) {
      // Animate 3 layered rippling aurora borealis curtains
      for (const ac of this.auroraCurtains) {
        const pos = ac.mesh.geometry.attributes.position;
        const bp = ac.basePos;
        for (let i = 0; i < pos.count; i++) {
          const bx = bp[i * 3];
          const by = bp[i * 3 + 1];
          const waveY =
            Math.sin(t * ac.speed + bx * ac.freq + ac.phase) * ac.ampY +
            Math.cos(t * ac.speed * 0.62 + bx * ac.freq * 0.55) * (ac.ampY * 0.45);
          const waveZ =
            Math.sin(t * ac.speed * 0.8 + bx * (ac.freq * 0.85) + ac.phase) * ac.ampZ +
            Math.cos(t * ac.speed * 0.45 + by * 0.22) * 0.65;
          pos.setY(i, by + waveY);
          pos.setZ(i, waveZ);
        }
        pos.needsUpdate = true;
        // Subtle shimmering brightness breath
        const shimmer = 0.88 + Math.sin(t * 0.9 + ac.phase) * 0.12;
        ac.mat.opacity = clamp(ac.baseOpacity * (ac.stageScale || 1) * shimmer, 0.2, 0.85);
      }

      // Twinkling star layers
      for (const sl of this.starLayers) {
        sl.mat.opacity = sl.baseOpacity * (0.78 + Math.sin(t * sl.speed + sl.phase) * 0.22);
      }

      // Drifting 3D clouds
      for (const c of this.cloudEntries) {
        c.group.position.x += c.speed * dt;
        if (c.group.position.x > 36) c.group.position.x = -36;
        c.group.position.y = c.baseY + Math.sin(t * 0.55 + c.bobPhase) * 0.32;
      }

      // 3D drifting snow
      const snowPos = this.snowPoints.geometry.attributes.position;
      for (let i = 0; i < this.snowData.length; i++) {
        const sd = this.snowData[i];
        let x = snowPos.getX(i) + (sd.vx + Math.sin(t * 1.3 + sd.wobble) * 0.45) * dt;
        let y = snowPos.getY(i) + sd.vy * dt;
        if (x < -23.5) x = 23.5;
        if (y < -13.5) {
          y = 13.5;
          x = (Math.random() - 0.5) * 46;
        }
        snowPos.setX(i, x);
        snowPos.setY(i, y);
      }
      snowPos.needsUpdate = true;

      // Swirling glittering diamond dust
      const dustPos = this.diamondDustPoints.geometry.attributes.position;
      for (let i = 0; i < this.diamondDustData.length; i++) {
        const dd = this.diamondDustData[i];
        let x = dustPos.getX(i) + (dd.vx + Math.sin(t * 1.8 + dd.wobble) * 0.55) * dt;
        let y = dustPos.getY(i) + (dd.vy + Math.cos(t * 1.4 + dd.wobble) * 0.22) * dt;
        if (x < -21) x = 21;
        if (y < -11.5) {
          y = 11.5;
          x = (Math.random() - 0.5) * 40;
        }
        dustPos.setX(i, x);
        dustPos.setY(i, y);
      }
      dustPos.needsUpdate = true;
      this.diamondDustMat.opacity = 0.48 + Math.sin(t * 2.8) * 0.16;
    }

    _updateStageObjects(game, t, dt) {
      // Moving platforms
      for (const me of this.moverEntries) {
        const m = me.data;
        me.group.position.set(toWX(m.x + m.w / 2), toWY(m.y + m.h / 2), 0);
        me.rune.rotation.y = t * 2.6;
        me.rune.rotation.z = t * 1.4;
      }

      // Yellow springs
      for (const se of this.springEntries) {
        const stretch = Math.sin(se.data.anim * Math.PI) * 0.36;
        const coilH = 0.28 + stretch;
        se.coil.scale.y = coilH;
        se.pad.position.y = 0.08 + coilH + 0.06;
      }

      // Crumbling platforms
      for (const ce of this.crumbleEntries) {
        const c = ce.data;
        if (c.state === "broken") {
          ce.solidGroup.visible = false;
          ce.ghost.visible = true;
          const prog = 1 - c.timer / 2.5;
          ce.ghostMat.opacity = 0.16 + prog * 0.58;
          ce.ghost.scale.setScalar(0.82 + prog * 0.18);
          ce.group.position.set(ce.baseX, ce.baseY, 0);
          ce.group.rotation.set(0, 0, 0);
        } else if (c.state === "shaking") {
          ce.solidGroup.visible = true;
          ce.ghost.visible = false;
          ce.group.position.set(
            ce.baseX + (Math.random() - 0.5) * 0.14,
            ce.baseY + (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.08
          );
          ce.group.rotation.z = (Math.random() - 0.5) * 0.11;
          ce.bodyMat.color.setHex(0xe08d60);
          ce.bodyMat.emissive.setHex(0x782608);
          ce.bodyMat.emissiveIntensity = 0.62;
        } else {
          ce.solidGroup.visible = true;
          ce.ghost.visible = false;
          ce.group.position.set(ce.baseX, ce.baseY, 0);
          ce.group.rotation.set(0, 0, 0);
          ce.bodyMat.color.setHex(0xb67b56);
          ce.bodyMat.emissive.setHex(0x290c03);
          ce.bodyMat.emissiveIntensity = 0.24;
        }
      }

      // Blazing Multifaceted Cyan Dash Crystals
      for (const de of this.crystalEntries) {
        const d = de.data;
        const bob = Math.sin(d.pulse) * 0.14;
        de.group.position.y = de.baseY + bob;

        if (d.cooldown > 0) {
          de.activeGroup.visible = false;
          de.wire.visible = true;
          const prog = 1 - d.cooldown / 2.5;
          de.wireMat.opacity = 0.18 + prog * 0.54;
          de.wire.rotation.y = t * 1.4;
          de.wire.scale.setScalar(0.68 + prog * 0.32);
          de.light.intensity = 0.18 * prog;
        } else {
          de.activeGroup.visible = true;
          de.wire.visible = false;
          de.bodyGroup.rotation.y = t * 1.9 + d.pulse * 0.3;
          de.bodyGroup.rotation.z = Math.sin(t * 1.6 + d.pulse) * 0.11;
          de.inner.rotation.y = -t * 2.8 + d.pulse;
          de.inner.rotation.x = Math.sin(t * 2.2) * 0.25;
          de.ring.rotation.z = t * 2.5;
          de.ring.rotation.y = t * 1.2;

          const flarePulse = 1 + Math.sin(t * 4.8 + d.pulse) * 0.18;
          de.flare.scale.set(2.35 * flarePulse, 2.35 * flarePulse, 1);
          de.flare.material.rotation = t * 0.55 + d.pulse;
          de.aura.scale.set(2.55 * (0.94 + Math.sin(t * 3.4 + d.pulse) * 0.1), 2.55, 1);
          de.light.intensity = 1.65 + Math.sin(t * 5.2 + d.pulse) * 0.35;

          for (const sh of de.shards) {
            const ang = t * 3.4 + sh.angleOffset;
            sh.mesh.position.set(
              Math.cos(ang) * sh.radius,
              Math.sin(ang) * Math.sin(sh.tilt) * 0.38,
              Math.sin(ang) * Math.cos(sh.tilt) * 0.46
            );
            sh.mesh.rotation.x = t * 3.4;
            sh.mesh.rotation.y = t * 2.6;
          }
        }
      }

      // Gleaming Golden Star
      if (this.starEntry) {
        const st = this.starEntry.data;
        this.starEntry.group.visible = !st.collected;
        if (!st.collected) {
          this.starEntry.group.position.y = this.starEntry.baseY + Math.sin(t * 3.4) * 0.15;
          this.starEntry.mesh.rotation.y = t * 2.2;
          this.starEntry.mesh.rotation.z = Math.sin(t * 1.8) * 0.15;
          this.starEntry.ring.rotation.x = Math.PI * 0.28 + Math.sin(t * 1.7) * 0.25;
          this.starEntry.ring.rotation.y = -t * 1.9;
          const sp = 1 + Math.sin(t * 4.5) * 0.16;
          this.starEntry.flareSprite.scale.set(2.2 * sp, 2.2 * sp, 1);
          this.starEntry.flareSprite.material.rotation = -t * 0.6;
        }
      }

      // Shimmering Swirling Vortex Goal Portal
      if (this.goalEntry) {
        const g = this.goalEntry;
        g.outerTorus.rotation.z = t * 1.7;
        g.outerTorus.rotation.y = Math.sin(t * 1.2) * 0.38;
        g.innerTorus.rotation.z = -t * 3.1;
        g.innerTorus.rotation.x = Math.cos(t * 1.5) * 0.55;
        g.core.rotation.x = t * 2.2;
        g.core.rotation.y = t * 3.0;
        g.vortexDisc.rotation.z = -t * 2.3;
        const pulse = 1 + Math.sin(t * 5.5) * 0.16;
        g.core.scale.setScalar(pulse);
        g.halo.scale.setScalar(0.95 + Math.sin(t * 3.4) * 0.12);
        g.coreFlare.scale.setScalar(2.1 + Math.sin(t * 4.6) * 0.28);
        g.coreFlare.material.rotation = t * 0.9;

        // Animate swirling vortex particles spiraling inward
        const vPos = g.vortexPoints.geometry.attributes.position;
        for (let i = 0; i < g.vortexParticles.length; i++) {
          const vp = g.vortexParticles[i];
          vp.phase = (vp.phase + dt * vp.speed) % 1;
          const rad = lerp(1.18, 0.12, vp.phase);
          const ang = vp.angle + vp.phase * 4.4 + t * 1.6;
          vPos.setXYZ(
            i,
            Math.cos(ang) * rad,
            Math.sin(ang) * rad,
            Math.sin(vp.phase * Math.PI) * vp.zAmp
          );
        }
        vPos.needsUpdate = true;
      }
    }

    _updatePlayer3D(game, t, dt) {
      const p = game.player;
      const visible = !!(p && !p.dead);
      this.playerRoot.visible = visible;
      this.scarfRibbonMesh.visible = visible;
      this.scarfGlowMesh.visible = visible;
      if (!visible) return;

      // Scarf / beanie / player glow color shifts cleanly with dash state!
      let hex = 0x5273a3;
      let emissiveHex = 0x243b61;
      let emissiveIntensity = 0.28;
      let lightIntensity = 0.72;
      let glowOpacity = 0.08;
      if (p.dashFlash > 0) {
        hex = 0xffffff;
        emissiveHex = 0xd8fdff;
        emissiveIntensity = 1.25;
        lightIntensity = 2.5;
        glowOpacity = 0.58;
      } else if (p.dashes >= 2) {
        hex = 0x16f4ff;
        emissiveHex = 0x00d4ff;
        emissiveIntensity = 1.15;
        lightIntensity = 2.25;
        glowOpacity = 0.48;
      } else if (p.dashes === 1) {
        hex = 0xff425c;
        emissiveHex = 0xe61c42;
        emissiveIntensity = 0.58;
        lightIntensity = 1.35;
        glowOpacity = p.dashTimer > 0 ? 0.52 : 0.22;
      }
      this.playerHairMat.color.setHex(hex);
      this.playerHairMat.emissive.setHex(emissiveHex);
      this.playerHairMat.emissiveIntensity = emissiveIntensity;
      this.scarfRibbonMat.color.setHex(hex);
      this.scarfRibbonMat.emissive.setHex(emissiveHex);
      this.scarfRibbonMat.emissiveIntensity = emissiveIntensity + 0.12;
      this.scarfGlowMat.color.setHex(p.dashTimer > 0 ? 0x62f8ff : hex);
      this.scarfGlowMat.opacity = glowOpacity;
      this.playerLight.color.setHex(hex);
      this.playerLight.intensity = lightIntensity;

      // Bottom-center world position
      const px = toWX(p.x + p.w / 2);
      const pyBottom = toWY(p.y + p.h);
      this.playerRoot.position.set(px, pyBottom, 0.12);

      // Squash & stretch with volume-preserving Z
      const sz = 1 / Math.sqrt(Math.max(0.35, p.scaleX * p.scaleY));
      this.playerScaleGroup.scale.set(p.scaleX, p.scaleY, clamp(sz, 0.72, 1.35));

      // Smooth 3D yaw turn toward facing direction + athletic lean
      const targetYaw = p.facing > 0 ? 0.38 : -0.38;
      this.playerFacingYaw = lerp(this.playerFacingYaw, targetYaw, Math.min(1, dt * 18));
      this.playerTurnGroup.rotation.y = this.playerFacingYaw;
      this.playerTurnGroup.rotation.z = clamp(-p.vx * 0.00058, -0.24, 0.24);

      this.hairTuft.position.x = -p.facing * 0.2;

      // Running stride / athletic air tuck boots
      if (p.onGround && Math.abs(p.vx) > 35) {
        const stride = Math.sin(t * 22) * 0.085;
        this.leftBoot.position.set(-0.1 + stride, 0.07 + Math.max(0, stride * 0.5), 0);
        this.rightBoot.position.set(0.1 - stride, 0.07 + Math.max(0, -stride * 0.5), 0);
      } else if (!p.onGround) {
        this.leftBoot.position.set(-0.1, 0.11, 0.04);
        this.rightBoot.position.set(0.1, 0.085, -0.04);
      } else {
        this.leftBoot.position.set(-0.1, 0.07, 0);
        this.rightBoot.position.set(0.1, 0.07, 0);
      }

      // Expressive eyes
      const blinking = p.blinkTimer < 0;
      const eyeY = 0.62 + clamp(-p.vy * 0.00012, -0.04, 0.04);
      this.eyesGroup.position.set(p.facing * 0.05, eyeY, 0.21);
      const eyeSy = blinking ? 0.15 : 1.0;
      this.leftEye.scale.y = eyeSy;
      this.rightEye.scale.y = eyeSy;

      // Update smooth connected 3D flowing scarf ribbon vertices!
      this._updateScarfRibbon(p, t);
    }

    _updateScarfRibbon(p, t) {
      const nodes = p.scarf;
      const count = Math.min(this.scarfNodeCount, nodes.length);
      if (count < 2) return;

      const rPos = this.scarfRibbonGeom.attributes.position;
      const gPos = this.scarfGlowGeom.attributes.position;

      for (let i = 0; i < count; i++) {
        const cur = nodes[i];
        const prev = nodes[Math.max(0, i - 1)];
        const next = nodes[Math.min(count - 1, i + 1)];

        const cx = toWX(cur.x);
        const cy = toWY(cur.y);
        const cz = 0.04 - i * 0.025 + Math.sin(t * 11.5 - i * 0.95) * (0.04 + i * 0.015);

        // Compute tangent in XY plane to orient ribbon perpendicular to trail flow
        let tx = toWX(next.x) - toWX(prev.x);
        let ty = toWY(next.y) - toWY(prev.y);
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;
        // Normal perpendicular to tangent in XY
        const nx = -ty;
        const ny = tx;

        const u = i / (count - 1);
        // Silky flared-tail alpine scarf silhouette (wider near middle, tapering cleanly at tip)
        const halfW = (0.115 * (1 - u * 0.58) + Math.sin(u * Math.PI) * 0.032);
        const glowHalfW = halfW * 1.95;

        const vi = i * 2;
        rPos.setXYZ(vi, cx + nx * halfW, cy + ny * halfW, cz);
        rPos.setXYZ(vi + 1, cx - nx * halfW, cy - ny * halfW, cz - 0.02);

        gPos.setXYZ(vi, cx + nx * glowHalfW, cy + ny * glowHalfW, cz - 0.04);
        gPos.setXYZ(vi + 1, cx - nx * glowHalfW, cy - ny * glowHalfW, cz - 0.06);
      }

      rPos.needsUpdate = true;
      gPos.needsUpdate = true;
      this.scarfRibbonGeom.computeVertexNormals();
    }

    _updateFX(game, t, dt) {
      const dummy = this._dummy;
      const cTmp = this._tmpColor;

      // 1. Translucent 3D dash afterimage ghosts (shifting fiery coral -> blazing cyan!)
      for (let i = 0; i < this.afterimagePool.length; i++) {
        const m = this.afterimagePool[i];
        const a = game.afterimages[i];
        if (!a) {
          m.visible = false;
          continue;
        }
        m.visible = true;
        m.position.set(toWX(a.x + a.w / 2), toWY(a.y + a.h / 2), 0.06 - i * 0.015);
        m.scale.set(a.scaleX, a.scaleY, 0.9);
        const mixT = clamp(i / 5, 0, 1);
        m.material.color.setHex(0x4ef6ff).lerp(cTmp.setHex(0xff6b7a), mixT * 0.55);
        m.material.opacity = clamp(a.alpha * 0.62, 0, 0.72);
      }

      // 2. 3D Particles (InstancedMesh synced with game.particles)
      const count = Math.min(game.particles.length, this.maxParticles);
      for (let i = 0; i < count; i++) {
        const pt = game.particles[i];
        const a = clamp(pt.life / Math.max(0.001, pt.maxLife), 0, 1);
        const rad = (pt.r / TILE) * (0.45 + 0.78 * a);
        const zSpread = Math.sin(i * 1.7 + pt.vx * 0.05) * 0.42;
        dummy.position.set(toWX(pt.x), toWY(pt.y), 0.25 + zSpread);
        dummy.rotation.set(t * 5 + i, t * 4 + i * 0.7, 0);
        dummy.scale.setScalar(Math.max(0.015, rad));
        dummy.updateMatrix();
        this.particleInstanced.setMatrixAt(i, dummy.matrix);

        parseColorToThree(pt.color, cTmp);
        cTmp.multiplyScalar(0.72 + 0.48 * a);
        this.particleInstanced.setColorAt(i, cTmp);
      }
      this.particleInstanced.count = count;
      this.particleInstanced.instanceMatrix.needsUpdate = true;
      if (this.particleInstanced.instanceColor) {
        this.particleInstanced.instanceColor.needsUpdate = true;
      }

      // 3. Expanding 3D Shockwave Rings
      for (let i = 0; i < this.ringPool.length; i++) {
        const m = this.ringPool[i];
        const r = game.rings[i];
        if (!r) {
          m.visible = false;
          continue;
        }
        const k = clamp(r.t / r.dur, 0, 1);
        const rad = lerp(r.rStart, r.rEnd, 1 - Math.pow(1 - k, 2)) / TILE;
        m.visible = true;
        m.position.set(toWX(r.x), toWY(r.y), 0.35);
        m.scale.set(rad, rad, 1);
        parseColorToThree(r.color, m.material.color);
        m.material.opacity = (1 - k) * 0.95;
      }

      // 4. Crisp Icy Dash Wind Streaks
      for (let i = this.windStreaks.length - 1; i >= 0; i--) {
        const ws = this.windStreaks[i];
        ws.life -= dt;
        if (ws.life <= 0) {
          this.windStreaks.splice(i, 1);
          continue;
        }
        ws.x += ws.vx * dt;
        ws.y += ws.vy * dt;
      }
      for (let i = 0; i < this.windStreakPool.length; i++) {
        const m = this.windStreakPool[i];
        const ws = this.windStreaks[i];
        if (!ws) {
          m.visible = false;
          continue;
        }
        const a = clamp(ws.life / ws.maxLife, 0, 1);
        m.visible = true;
        m.position.set(ws.x, ws.y, ws.z);
        this._tmpDir.set(ws.dirX, ws.dirY, 0).normalize();
        m.quaternion.setFromUnitVectors(this._upAxis, this._tmpDir);
        m.scale.set(0.65 * a, ws.len * (0.65 + 0.55 * a), 0.65 * a);
        m.material.color.setHex(ws.color);
        m.material.opacity = a * 0.88;
      }

      // 5. Glowing Landing / Jump Snow Puffs
      for (let i = this.snowPuffs.length - 1; i >= 0; i--) {
        const sp = this.snowPuffs[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          this.snowPuffs.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.92;
        sp.vy *= 0.92;
      }
      for (let i = 0; i < this.snowPuffPool.length; i++) {
        const sprite = this.snowPuffPool[i];
        const sp = this.snowPuffs[i];
        if (!sp) {
          sprite.visible = false;
          continue;
        }
        const a = clamp(sp.life / sp.maxLife, 0, 1);
        const s = sp.size * (1.45 - a * 0.65);
        sprite.visible = true;
        sprite.position.set(sp.x, sp.y, sp.z);
        sprite.scale.set(s * 1.25, s * 0.85, 1);
        sprite.material.opacity = a * 0.68;
      }

      // 6. Vivid Crystal-Shatter / Dash Dynamic Flash Light & Star-Flare Burst
      if (this.flashState.life > 0) {
        this.flashState.life = Math.max(0, this.flashState.life - dt);
        const a = clamp(this.flashState.life / Math.max(0.001, this.flashState.maxLife), 0, 1);
        const ease = a * a;
        this.flashLight.intensity = this.flashState.baseIntensity * ease;
        this.flashFlare.visible = true;
        const sc = lerp(this.flashState.maxScale, 0.5, a);
        this.flashFlare.scale.set(sc, sc, 1);
        this.flashFlare.material.opacity = a * 0.95;
        this.flashFlare.material.rotation = (1 - a) * 1.6;
      } else {
        this.flashLight.intensity = 0;
        this.flashFlare.visible = false;
      }

      // 7. Falling 3D Shattered Crumble Debris
      for (let i = this.debrisList.length - 1; i >= 0; i--) {
        const d = this.debrisList[i];
        d.life -= dt;
        if (d.life <= 0) {
          this.debrisList.splice(i, 1);
          continue;
        }
        d.vy -= 18 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.rx += d.vrx * dt;
        d.ry += d.vry * dt;
      }
      const dCount = Math.min(this.debrisList.length, this.maxDebris);
      for (let i = 0; i < dCount; i++) {
        const d = this.debrisList[i];
        const a = clamp(d.life / d.maxLife, 0, 1);
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(d.rx, d.ry, 0);
        dummy.scale.setScalar(d.scale * (0.3 + 0.7 * a));
        dummy.updateMatrix();
        this.debrisInstanced.setMatrixAt(i, dummy.matrix);
      }
      this.debrisInstanced.count = dCount;
      this.debrisInstanced.instanceMatrix.needsUpdate = true;

      // 8. Tumbling 3D Cyan Crystal Shatter Shards
      for (let i = this.crystalDebrisList.length - 1; i >= 0; i--) {
        const d = this.crystalDebrisList[i];
        d.life -= dt;
        if (d.life <= 0) {
          this.crystalDebrisList.splice(i, 1);
          continue;
        }
        d.vy -= 11 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.rx += d.vrx * dt;
        d.ry += d.vry * dt;
      }
      const cCount = Math.min(this.crystalDebrisList.length, this.maxCrystalDebris);
      for (let i = 0; i < cCount; i++) {
        const d = this.crystalDebrisList[i];
        const a = clamp(d.life / d.maxLife, 0, 1);
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(d.rx, d.ry, 0);
        dummy.scale.setScalar(d.scale * (0.2 + 0.8 * a));
        dummy.updateMatrix();
        this.crystalDebrisInstanced.setMatrixAt(i, dummy.matrix);
      }
      this.crystalDebrisInstanced.count = cCount;
      this.crystalDebrisInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  window.SkywardRenderer3D = SkywardRenderer3D;
})();
