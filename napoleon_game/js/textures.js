/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Procedural PBR Textures & Red-Dead-Style Atmospheric Sky Shader
   ============================================================================ */

window.NapoleonTextures = (function () {
  const cache = {};

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function createGroundTexture(biome, baseHex, accentHex) {
    const key = "ground_" + biome;
    if (cache[key]) return cache[key];

    const size = 512;
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Organic blotches (mud, moss, grass, sand dunes, snow drifts)
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 8 + Math.random() * 44;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, i % 3 === 0 ? accentHex : "rgba(0,0,0,0.14)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (biome === "coronation") {
      // Polished cathedral marble flagstones
      ctx.strokeStyle = "rgba(40,32,26,0.35)";
      ctx.lineWidth = 3;
      const step = 64;
      for (let x = 0; x <= size; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
      }
      for (let y = 0; y <= size; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
      }
    } else if (biome === "egypt") {
      // Wind-swept sand ripples
      ctx.strokeStyle = "rgba(255,235,190,0.16)";
      ctx.lineWidth = 4;
      for (let y = 0; y < size; y += 16) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 16) {
          const yy = y + Math.sin(x * 0.04) * 5;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    } else if (biome === "brienne") {
      // Cobblestone courtyard texture
      ctx.strokeStyle = "rgba(25,22,18,0.28)";
      ctx.lineWidth = 2;
      for (let y = 0; y < size; y += 24) {
        const off = (y / 24) % 2 === 0 ? 0 : 16;
        for (let x = -16; x < size; x += 32) {
          ctx.strokeRect(x + off, y, 30, 22);
        }
      }
    }

    // Fine micro-grain for tactile realism
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)";
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    cache[key] = tex;
    return tex;
  }

  function createStoneTexture() {
    if (cache.stone) return cache.stone;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#8e8577";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const off = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = -32; x < 256; x += 64) {
        const v = 120 + Math.floor(Math.random() * 32);
        ctx.fillStyle = `rgb(${v},${v - 8},${v - 18})`;
        ctx.fillRect(x + off + 2, y + 2, 60, 28);
      }
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.1)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    cache.stone = tex;
    return tex;
  }

  function createWoodTexture() {
    if (cache.wood) return cache.wood;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5b3f29";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = `rgba(${30 + Math.random() * 35}, ${18 + Math.random() * 20}, 8, 0.32)`;
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    cache.wood = tex;
    return tex;
  }

  function createSmokeTexture() {
    if (cache.smoke) return cache.smoke;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.45, "rgba(220,215,205,0.42)");
    g.addColorStop(1, "rgba(200,195,190,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    cache.smoke = tex;
    return tex;
  }

  function createSkyDome(skyCfg) {
    const geo = new THREE.SphereGeometry(420, 32, 20);
    const sunDir = new THREE.Vector3(...skyCfg.sunPos).normalize();
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(skyCfg.top) },
        uHorizonColor: { value: new THREE.Color(skyCfg.horizon) },
        uSunColor: { value: new THREE.Color(skyCfg.sun) },
        uSunDir: { value: sunDir },
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uTime;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.03;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          float grad = pow(h, 0.52);
          vec3 col = mix(uHorizonColor, uTopColor, grad);

          // Painterly drifting RDR2 clouds
          if (dir.y > 0.02) {
            vec2 uv = dir.xz / (dir.y + 0.18) * 1.45 + vec2(uTime * 0.012, uTime * 0.005);
            float c = fbm(uv);
            float cloudMask = smoothstep(0.46, 0.82, c) * smoothstep(0.02, 0.28, dir.y);
            float sunDotCloud = max(dot(dir, uSunDir), 0.0);
            vec3 cloudCol = mix(uHorizonColor * 1.15, uSunColor, pow(sunDotCloud, 2.0) * 0.65);
            col = mix(col, cloudCol, cloudMask * 0.52);
          }

          // Volumetric Sun glow & Mie scattering
          float sunAmt = max(dot(dir, uSunDir), 0.0);
          col += uSunColor * pow(sunAmt, 8.0) * 0.35;
          col += uSunColor * pow(sunAmt, 90.0) * 0.9;
          col += vec3(1.0, 0.98, 0.9) * smoothstep(0.9985, 0.9996, sunAmt) * 1.8;

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -1;
    return mesh;
  }

  return {
    createGroundTexture,
    createStoneTexture,
    createWoodTexture,
    createSmokeTexture,
    createSkyDome
  };
})();
