/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Next-Gen Procedural PBR (Albedo + Bump + Roughness), PMREM Sky IBL,
   GTA-6 Volumetric Cumulus Sky Shader & Lifelike GLSL Ocean Water Shader
   ============================================================================ */

window.NapoleonTextures = (function () {
  const cache = {};

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  // Smooth value noise helper for organic curvy terrain & material patterns
  function hash2(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }
  function smoothNoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function createGroundMaterialSet(biome, baseHex, accentHex, isWet) {
    const key = "ground_set_" + biome;
    if (cache[key]) return cache[key];

    const size = 512;
    const cCol = makeCanvas(size, size);
    const ctx = cCol.getContext("2d");

    const cBump = makeCanvas(size, size);
    const bctx = cBump.getContext("2d");

    const cRough = makeCanvas(size, size);
    const rctx = cRough.getContext("2d");

    // Base fills
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = isWet ? "#9e9e9e" : "#d8d8d8";
    rctx.fillRect(0, 0, size, size);

    // Rich multi-layered organic terrain variation
    for (let i = 0; i < 480; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 10 + Math.random() * 52;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, i % 3 === 0 ? accentHex : (i % 5 === 0 ? "rgba(255,245,220,0.08)" : "rgba(0,0,0,0.16)"));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Matching bump elevation blobs
      const bg = bctx.createRadialGradient(x, y, 2, x, y, r * 0.85);
      const bumpTone = i % 2 === 0 ? "rgba(215,215,215,0.22)" : "rgba(55,55,55,0.22)";
      bg.addColorStop(0, bumpTone);
      bg.addColorStop(1, "rgba(128,128,128,0)");
      bctx.fillStyle = bg;
      bctx.beginPath();
      bctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bctx.fill();
    }

    // Wet GTA-6 rain puddles (glossy low-roughness patches reflecting sky & fire!)
    if (isWet) {
      for (let i = 0; i < 38; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const rx = 18 + Math.random() * 54;
        const ry = 14 + Math.random() * 44;
        const rg = rctx.createRadialGradient(x, y, 2, x, y, rx);
        rg.addColorStop(0, "rgba(22,22,22,0.95)"); // Mirror-like puddle!
        rg.addColorStop(0.68, "rgba(55,55,55,0.75)");
        rg.addColorStop(1, "rgba(180,180,180,0)");
        rctx.fillStyle = rg;
        rctx.beginPath();
        rctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
        rctx.fill();

        // Subtle darkening in puddles
        const cg = ctx.createRadialGradient(x, y, 2, x, y, rx);
        cg.addColorStop(0, "rgba(10,14,20,0.34)");
        cg.addColorStop(1, "rgba(10,14,20,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (biome === "coronation") {
      // Polished veined Notre-Dame marble tiles
      rctx.fillStyle = "#3a3a3a";
      rctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = "rgba(35,28,22,0.38)";
      ctx.lineWidth = 3;
      bctx.strokeStyle = "#303030";
      bctx.lineWidth = 4;
      const step = 64;
      for (let x = 0; x <= size; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, size); bctx.stroke();
      }
      for (let y = 0; y <= size; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(size, y); bctx.stroke();
      }
      // Subtle gold-cream marble veins
      ctx.strokeStyle = "rgba(255,244,225,0.16)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        let vx = Math.random() * size, vy = Math.random() * size;
        ctx.moveTo(vx, vy);
        for (let s = 0; s < 6; s++) {
          vx += (Math.random() - 0.3) * 45;
          vy += (Math.random() - 0.5) * 35;
          ctx.quadraticCurveTo(vx - 10, vy + 10, vx, vy);
        }
        ctx.stroke();
      }
    } else if (biome === "egypt") {
      // Smooth wind-carved sand ripples with matching bump highlights
      ctx.strokeStyle = "rgba(255,238,196,0.22)";
      ctx.lineWidth = 5;
      bctx.strokeStyle = "rgba(235,235,235,0.45)";
      bctx.lineWidth = 6;
      for (let y = 0; y < size; y += 16) {
        ctx.beginPath(); bctx.beginPath();
        for (let x = 0; x <= size; x += 16) {
          const yy = y + Math.sin(x * 0.036 + y * 0.01) * 5.5;
          if (x === 0) { ctx.moveTo(x, yy); bctx.moveTo(x, yy); }
          else { ctx.lineTo(x, yy); bctx.lineTo(x, yy); }
        }
        ctx.stroke(); bctx.stroke();
      }
    } else if (biome === "brienne" || biome === "paris_revolution" || biome === "paris_grapeshot") {
      // Rounded Parisian cobblestones with recessed mortar lines
      for (let y = 0; y < size; y += 22) {
        const off = (y / 22) % 2 === 0 ? 0 : 16;
        for (let x = -16; x < size; x += 32) {
          const shade = 75 + Math.floor(Math.random() * 38);
          ctx.fillStyle = `rgba(${shade},${shade - 4},${shade - 9},0.42)`;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x + off + 2, y + 2, 27, 17, 5) : ctx.rect(x + off + 2, y + 2, 27, 17);
          ctx.fill();

          bctx.fillStyle = "#c8c8c8";
          bctx.beginPath();
          bctx.roundRect ? bctx.roundRect(x + off + 3, y + 3, 25, 15, 5) : bctx.rect(x + off + 3, y + 3, 25, 15);
          bctx.fill();
        }
      }
    }

    // Fine realistic surface grain
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(x, y, 2, 2);
      bctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
      bctx.fillRect(x, y, 2, 2);
    }

    function wrapTex(canvas, isSRGB) {
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(24, 24);
      if (isSRGB) t.encoding = THREE.sRGBEncoding;
      t.anisotropy = 8;
      return t;
    }

    const res = {
      map: wrapTex(cCol, true),
      bumpMap: wrapTex(cBump, false),
      roughnessMap: wrapTex(cRough, false)
    };
    cache[key] = res;
    return res;
  }

  function createStoneSet() {
    if (cache.stoneSet) return cache.stoneSet;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const b = makeCanvas(256, 256);
    const bctx = b.getContext("2d");

    ctx.fillStyle = "#8a8072";
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = "#353535";
    bctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 32) {
      const off = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = -32; x < 256; x += 64) {
        const v = 128 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgb(${v},${v - 7},${v - 16})`;
        ctx.fillRect(x + off + 2, y + 2, 60, 28);
        bctx.fillStyle = `rgb(${180 + Math.floor(Math.random() * 50)},${180 + Math.floor(Math.random() * 50)},${180 + Math.floor(Math.random() * 50)})`;
        bctx.fillRect(x + off + 3, y + 3, 58, 26);
      }
    }
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;

    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

    cache.stoneSet = { map, bumpMap };
    return cache.stoneSet;
  }

  function createWoodTexture() {
    if (cache.wood) return cache.wood;
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5f4028";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.08) * 14;
      ctx.fillStyle = `rgba(${34 + Math.random() * 32}, ${18 + Math.random() * 18}, 8, 0.28)`;
      ctx.fillRect(0, y, 256, 2);
      if (y % 18 === 0) {
        ctx.fillStyle = "rgba(18,10,4,0.22)";
        ctx.fillRect(0, y + wave * 0.05, 256, 1);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    cache.wood = tex;
    return tex;
  }

  function createSmokeTexture() {
    if (cache.smoke) return cache.smoke;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, "rgba(255,252,246,0.88)");
    g.addColorStop(0.45, "rgba(225,218,210,0.44)");
    g.addColorStop(1, "rgba(200,195,190,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    cache.smoke = tex;
    return tex;
  }

  // Generate real-life PMREM Sky Environment Map so all metals, leather, marble & wet surfaces reflect the sky!
  function createEnvironmentMap(renderer, skyCfg) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    const sky = createSkyDome(skyCfg);
    envScene.add(sky);

    // Warm ground bounce hemisphere inside envScene so undersides get natural warm fill
    const ground = new THREE.Mesh(
      new THREE.SphereGeometry(200, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: skyCfg.ambient, side: THREE.BackSide })
    );
    envScene.add(ground);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  // GTA-6 Inspired Photorealistic Atmospheric Volumetric Cumulus Sky Dome
  function createSkyDome(skyCfg) {
    const geo = new THREE.SphereGeometry(460, 40, 28);
    const sunDir = new THREE.Vector3(...skyCfg.sunPos).normalize();
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(skyCfg.top) },
        uHorizonColor: { value: new THREE.Color(skyCfg.horizon) },
        uSunColor: { value: new THREE.Color(skyCfg.sun) },
        uSunDir: { value: sunDir },
        uTime: { value: 0 },
        uLightning: { value: 0 }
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
        uniform float uLightning;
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
          float a = 0.52;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p = rot * p * 2.02;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);

          // Rich Rayleigh-style curved sky gradient with warm horizon band
          float grad = pow(h, 0.46);
          vec3 col = mix(uHorizonColor, uTopColor, grad);
          float horizonBand = exp(-h * 8.5);
          col = mix(col, uHorizonColor * 1.18 + uSunColor * 0.12, horizonBand * 0.55);

          // Two-layer GTA-6 volumetric cumulus clouds with golden silver-lining
          if (dir.y > 0.015) {
            vec2 uv1 = dir.xz / (dir.y + 0.22) * 1.25 + vec2(uTime * 0.014, uTime * 0.006);
            vec2 uv2 = dir.xz / (dir.y + 0.35) * 2.4 - vec2(uTime * 0.009, uTime * 0.011);
            float c1 = fbm(uv1);
            float c2 = fbm(uv2 + c1 * 0.45);
            float density = smoothstep(0.42, 0.84, c1 * 0.68 + c2 * 0.32) * smoothstep(0.015, 0.24, dir.y);

            // Cloud self-shadowing (darker underbelly, bright sun-kissed rim!)
            float sunDot = max(dot(dir, uSunDir), 0.0);
            vec3 shadowTint = mix(uTopColor * 0.55, uHorizonColor * 0.65, 0.5);
            vec3 litTint = mix(vec3(1.0, 0.96, 0.92), uSunColor, 0.52);
            float lightAmt = smoothstep(0.35, 0.82, c2) * 0.65 + pow(sunDot, 3.0) * 0.75;
            vec3 cloudCol = mix(shadowTint, litTint, clamp(lightAmt, 0.0, 1.0));
            // Warm silver-lining around sun
            cloudCol += uSunColor * pow(sunDot, 7.0) * 0.55 * density;

            col = mix(col, cloudCol, density * 0.76);
          }

          // Volumetric Sun Disc & Mie atmospheric bloom
          float sunAmt = max(dot(dir, uSunDir), 0.0);
          col += uSunColor * pow(sunAmt, 5.0) * 0.26;
          col += uSunColor * pow(sunAmt, 42.0) * 0.68;
          col += vec3(1.0, 0.98, 0.92) * smoothstep(0.9982, 0.9995, sunAmt) * 2.1;

          // Dramatic storm lightning flash
          col += vec3(0.75, 0.84, 1.0) * uLightning * 0.65;

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -1;
    return mesh;
  }

  // Lifelike GTA-6 Animated Ocean Shader (rolling waves, Fresnel sky reflection & shimmering sun path)
  function createRealisticWater(width, depth, skyCfg, deepHex, shallowHex) {
    const geo = new THREE.PlaneGeometry(width, depth, 64, 48);
    geo.rotateX(-Math.PI / 2);
    const sunDir = new THREE.Vector3(...skyCfg.sunPos).normalize();

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(deepHex || 0x0c2c42) },
        uShallowColor: { value: new THREE.Color(shallowHex || 0x1e6b82) },
        uSkyColor: { value: new THREE.Color(skyCfg.horizon) },
        uSunColor: { value: new THREE.Color(skyCfg.sun) },
        uSunDir: { value: sunDir }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec3 p = position;
          float w1 = sin(p.x * 0.09 + uTime * 1.35) * 0.36;
          float w2 = cos(p.z * 0.11 - uTime * 1.05) * 0.28;
          float w3 = sin((p.x + p.z) * 0.18 + uTime * 2.1) * 0.14;
          p.y += w1 + w2 + w3;

          float dx = cos(p.x * 0.09 + uTime * 1.35) * 0.09 * 0.36 + cos((p.x + p.z) * 0.18 + uTime * 2.1) * 0.18 * 0.14;
          float dz = -sin(p.z * 0.11 - uTime * 1.05) * 0.11 * 0.28 + cos((p.x + p.z) * 0.18 + uTime * 2.1) * 0.18 * 0.14;
          vNormal = normalize(vec3(-dx, 1.0, -dz));

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uSkyColor;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;
        varying vec3 vNormal;

        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          // Micro-ripples for realistic liquid sparkle
          float r1 = sin(vWorldPos.x * 0.9 + uTime * 2.6) * cos(vWorldPos.z * 1.1 - uTime * 2.2) * 0.06;
          float r2 = sin(vWorldPos.x * 2.1 - uTime * 3.4 + vWorldPos.z * 1.7) * 0.035;
          vec3 N = normalize(vNormal + vec3(r1 + r2, 0.0, r1 - r2));

          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
          vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(N.y * 0.65, 0.0, 1.0));
          vec3 col = mix(waterCol, uSkyColor * 1.05, clamp(fresnel * 0.88, 0.0, 0.92));

          // Crisp golden sun specular glitter across waves
          vec3 H = normalize(uSunDir + V);
          float specBroad = pow(max(dot(N, H), 0.0), 42.0) * 0.55;
          float specSharp = pow(max(dot(N, H), 0.0), 260.0) * 2.2;
          col += uSunColor * (specBroad + specSharp);

          // Soft atmospheric distance blend into horizon
          float dist = length(cameraPosition - vWorldPos);
          float fogF = smoothstep(80.0, 340.0, dist);
          col = mix(col, uSkyColor, fogF * 0.85);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    return new THREE.Mesh(geo, mat);
  }

  return {
    createGroundMaterialSet,
    createStoneSet,
    createWoodTexture,
    createSmokeTexture,
    createEnvironmentMap,
    createSkyDome,
    createRealisticWater,
    smoothNoise
  };
})();
