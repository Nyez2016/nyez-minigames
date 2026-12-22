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

  // Create soft radial glow texture for stars/snow/halos
  function createSoftDotTexture(size = 64) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.85)");
    g.addColorStop(0.7, "rgba(200,235,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Procedural twilight sky texture matched to each stage palette
  function createSkyTexture(pal) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, pal.top);
    sky.addColorStop(0.52, pal.mid);
    sky.addColorStop(0.88, pal.horizon);
    sky.addColorStop(1, pal.top);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);

    const glow = ctx.createRadialGradient(256, 430, 12, 256, 430, 340);
    glow.addColorStop(0, pal.glow + "77");
    glow.addColorStop(0.5, pal.glow + "24");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Create beveled 3D 5-pointed star geometry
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

  // Create a 3D helical spring coil geometry of unit height [0..1]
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

  // Build a low-poly faceted mountain range ridge mesh
  function createMountainRangeMesh(width, height, depth, seed, peakCount, baseColor, snowColor) {
    const segsX = peakCount * 4;
    const segsZ = 4;
    const geom = new THREE.PlaneGeometry(width, depth, segsX, segsZ);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const colors = [];
    const cBase = new THREE.Color(baseColor);
    const cMid = cBase.clone().lerp(new THREE.Color(snowColor), 0.35);
    const cSnow = new THREE.Color(snowColor);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const tx = (vx + width / 2) / width;
      const tz = 1 - Math.abs(vz) / (depth * 0.5); // 1 along center spine, 0 at front/back edges

      const ridge =
        Math.pow(Math.abs(Math.sin(tx * Math.PI * peakCount + seed)), 1.25) * 0.68 +
        Math.abs(Math.cos(tx * Math.PI * (peakCount * 1.9) + seed * 1.7)) * 0.32;
      const jag = Math.sin(vx * 0.73 + vz * 1.1 + seed) * 0.14;
      const h = Math.max(0, (ridge + jag) * height * Math.pow(clamp(tz, 0, 1), 0.75));
      pos.setY(i, h);

      const hNorm = clamp(h / Math.max(0.01, height * 0.92), 0, 1);
      if (hNorm > 0.68) {
        tmp.copy(cMid).lerp(cSnow, (hNorm - 0.68) / 0.32);
      } else {
        tmp.copy(cBase).lerp(cMid, hNorm / 0.68);
      }
      colors.push(tmp.r, tmp.g, tmp.b);
    }

    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.88,
      metalness: 0.08,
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
      this.renderer.toneMappingExposure = 0.96;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.setClearColor(0x0b0d1e, 1);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x141838, 0.0115);

      this.camera = new THREE.PerspectiveCamera(34, this.viewW / Math.max(1, this.viewH), 0.5, 160);
      this.camOffsetX = 0;
      this.camOffsetY = 0;
      this.camBaseZ = 31;

      // Scratch objects (zero per-frame GC churn)
      this._dummy = new THREE.Object3D();
      this._tmpColor = new THREE.Color();
      this._tmpVec3 = new THREE.Vector3();

      // Shared textures & geometries
      this.softDotTex = createSoftDotTexture(64);
      this.sharedGeoms = {
        stoneBody: new THREE.BoxGeometry(0.985, 0.985, 1.56),
        stoneBack: new THREE.BoxGeometry(1.01, 1.01, 0.9),
        stoneTopCap: new THREE.BoxGeometry(1.035, 0.16, 1.66),
        stoneTopLip: new THREE.BoxGeometry(1.045, 0.06, 1.70),
        spikePyramid: new THREE.ConeGeometry(0.165, 0.54, 4),
        spikeBase: new THREE.BoxGeometry(0.94, 0.11, 0.72),
        springCoil: createSpringCoilGeometry(),
        springPad: new THREE.BoxGeometry(0.86, 0.17, 0.88),
        springBase: new THREE.BoxGeometry(0.82, 0.1, 0.84),
        crumbleMain: new THREE.BoxGeometry(0.95, 0.52, 1.24),
        crumbleCrust: new THREE.BoxGeometry(0.99, 0.12, 1.3),
        crumbleGhost: new THREE.EdgesGeometry(new THREE.BoxGeometry(0.92, 0.48, 1.16)),
        crystalCore: new THREE.OctahedronGeometry(0.36, 0),
        crystalInner: new THREE.OctahedronGeometry(0.18, 0),
        crystalShard: new THREE.OctahedronGeometry(0.095, 0),
        crystalWire: new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.36, 0)),
        crystalRing: new THREE.TorusGeometry(0.5, 0.022, 8, 28),
        star: createStarGeometry(0.44, 0.19, 0.14),
        starRing: new THREE.TorusGeometry(0.56, 0.022, 8, 32),
        portalOuter: new THREE.TorusGeometry(0.62, 0.085, 12, 36),
        portalInner: new THREE.TorusGeometry(0.41, 0.055, 10, 28),
        portalCore: new THREE.IcosahedronGeometry(0.24, 1),
        portalHalo: new THREE.RingGeometry(0.64, 0.98, 32),
        moverRune: new THREE.OctahedronGeometry(0.16, 0),
        particleCube: new THREE.OctahedronGeometry(1, 0),
        ringTorus: new THREE.TorusGeometry(1, 0.065, 8, 32),
        debrisCube: new THREE.BoxGeometry(0.22, 0.22, 0.22),
      };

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
      this.auroraMesh = null;
      this.auroraBasePos = null;
      this.skyMesh = null;
      this.skyTexture = null;
      this.mountainMeshes = [];
      this.cloudEntries = [];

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
      this.hemiLight = new THREE.HemisphereLight(0x88b8ff, 0x26153d, 0.56);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xfff0dc, 0.92);
      this.keyLight.position.set(-10, 18, 22);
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

      this.rimLight = new THREE.DirectionalLight(0xff8c7a, 0.62);
      this.rimLight.position.set(12, -4, -14);
      this.scene.add(this.rimLight);

      this.fillLight = new THREE.DirectionalLight(0x6fd7ff, 0.34);
      this.fillLight.position.set(16, 10, 12);
      this.scene.add(this.fillLight);
    }

    // -----------------------------------------------------------------------
    // SKY, MOON, STARS, AURORA, MOUNTAINS & CLOUDS
    // -----------------------------------------------------------------------
    _setupBackdropAndEnvironment() {
      // Sky plane far behind mountains
      const skyGeom = new THREE.PlaneGeometry(160, 96);
      const skyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, depthWrite: false });
      this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
      this.skyMesh.position.set(0, 1, -46);
      this.envGroup.add(this.skyMesh);

      // True geometric crescent moon (hollow arc, zero occluder artifact!)
      this.moonGroup = new THREE.Group();
      this.moonGroup.position.set(22, 13.5, -39);

      const moonShape = new THREE.Shape();
      const outerR = 2.35;
      const innerR = 1.95;
      const offsetX = 0.85;
      const segs = 40;
      // Outer arc from -70deg to +250deg -> build crescent via boolean-like dual arc
      // Intersection angle where outer circle and shifted inner circle meet:
      // cos(theta) = (outerR^2 + offsetX^2 - innerR^2) / (2 * outerR * offsetX)
      const cosA = clamp((outerR * outerR + offsetX * offsetX - innerR * innerR) / (2 * outerR * offsetX), -0.95, 0.95);
      const aOuter = Math.acos(cosA);
      moonShape.absarc(0, 0, outerR, aOuter, Math.PI * 2 - aOuter, false);
      const ix = Math.cos(Math.PI * 2 - aOuter) * outerR - offsetX;
      const iy = Math.sin(Math.PI * 2 - aOuter) * outerR;
      const aInnerStart = Math.atan2(iy, ix);
      const aInnerEnd = Math.atan2(-iy, ix);
      moonShape.absarc(offsetX, 0, innerR, aInnerStart, aInnerEnd, true);

      const moonGeom = new THREE.ShapeGeometry(moonShape, segs);
      const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff4d0, fog: false });
      const moonMesh = new THREE.Mesh(moonGeom, moonMat);
      moonMesh.rotation.z = 0.42;
      this.moonGroup.add(moonMesh);

      const moonHaloMat = new THREE.SpriteMaterial({
        map: this.softDotTex,
        color: 0xffebb4,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        fog: false,
        depthWrite: false,
      });
      const moonHalo = new THREE.Sprite(moonHaloMat);
      moonHalo.scale.set(10.5, 10.5, 1);
      moonHalo.position.z = -0.1;
      this.moonGroup.add(moonHalo);
      this.envGroup.add(this.moonGroup);

      // 3D Starfield
      const starCount = 190;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 110;
        starPos[i * 3 + 1] = -6 + Math.random() * 34;
        starPos[i * 3 + 2] = -42 + Math.random() * 12;
      }
      const starGeom = new THREE.BufferGeometry();
      starGeom.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        size: 0.62,
        map: this.softDotTex,
        color: 0xeaf4ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      this.starPoints = new THREE.Points(starGeom, starMat);
      this.envGroup.add(this.starPoints);

      // Undulating 3D Aurora Ribbon
      const auroraGeom = new THREE.PlaneGeometry(76, 8.5, 36, 4);
      const aPos = auroraGeom.attributes.position;
      this.auroraBasePos = new Float32Array(aPos.array);
      const aColors = [];
      const cA = new THREE.Color(0x4ef2ff);
      const cB = new THREE.Color(0xa77dff);
      const cC = new THREE.Color(0xff6e8c);
      const tc = new THREE.Color();
      for (let i = 0; i < aPos.count; i++) {
        const u = (aPos.getX(i) + 38) / 76;
        if (u < 0.5) tc.copy(cA).lerp(cB, u * 2);
        else tc.copy(cB).lerp(cC, (u - 0.5) * 2);
        aColors.push(tc.r, tc.g, tc.b);
      }
      auroraGeom.setAttribute("color", new THREE.Float32BufferAttribute(aColors, 3));
      this.auroraMat = new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      this.auroraMesh = new THREE.Mesh(auroraGeom, this.auroraMat);
      this.auroraMesh.position.set(0, 11.5, -34);
      this.auroraMesh.rotation.x = 0.22;
      this.envGroup.add(this.auroraMesh);

      // Drifting 3D Puffy Clouds
      const puffGeom = new THREE.IcosahedronGeometry(1, 1);
      this.cloudMat = new THREE.MeshStandardMaterial({
        color: 0xd6e6ff,
        emissive: 0x26345c,
        emissiveIntensity: 0.35,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: true,
        transparent: true,
        opacity: 0.32,
      });

      for (let i = 0; i < 11; i++) {
        const grp = new THREE.Group();
        const puffs = 3 + (i % 3);
        for (let p = 0; p < puffs; p++) {
          const m = new THREE.Mesh(puffGeom, this.cloudMat);
          const s = 0.75 + Math.random() * 0.9;
          m.scale.set(s * 1.55, s * 0.55, s * 0.8);
          m.position.set((p - (puffs - 1) / 2) * 1.45, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.5);
          grp.add(m);
        }
        const z = -9 - Math.random() * 17;
        grp.position.set((Math.random() - 0.5) * 62, 1 + Math.random() * 12, z);
        const scale = 0.85 + Math.random() * 0.8;
        grp.scale.setScalar(scale);
        this.envGroup.add(grp);
        this.cloudEntries.push({
          group: grp,
          speed: 0.45 + Math.random() * 0.75,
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

      const layers = [
        {
          w: 96, h: 16.5, d: 14, seed: 1.1, peaks: 5, z: -29, y: -15.5,
          base: cMid.clone().multiplyScalar(0.55),
          snow: cHorizon.clone().lerp(cGlow, 0.45).multiplyScalar(0.82),
        },
        {
          w: 80, h: 13.0, d: 11, seed: 2.6, peaks: 6, z: -20, y: -14.2,
          base: cTop.clone().lerp(cMid, 0.5).multiplyScalar(0.75),
          snow: cMid.clone().lerp(cTrim, 0.42).multiplyScalar(0.85),
        },
        {
          w: 66, h: 9.2, d: 9, seed: 4.3, peaks: 7, z: -12, y: -13.0,
          base: cTop.clone().multiplyScalar(0.78),
          snow: cMid.clone().lerp(cTrim, 0.3).multiplyScalar(0.75),
        },
      ];

      for (const L of layers) {
        const mesh = createMountainRangeMesh(L.w, L.h, L.d, L.seed, L.peaks, L.base, L.snow);
        mesh.position.set(0, L.y, L.z);
        this.envGroup.add(mesh);
        this.mountainMeshes.push(mesh);
      }
    }

    // -----------------------------------------------------------------------
    // 3D DRIFTING SNOW
    // -----------------------------------------------------------------------
    _setupSnow3D() {
      const count = 240;
      const positions = new Float32Array(count * 3);
      this.snowData = [];
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 44;
        const y = (Math.random() - 0.5) * 26;
        const z = -10 + Math.random() * 17; // foreground + midground + background parallax
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        this.snowData.push({
          vx: -1.1 - Math.random() * 1.4,
          vy: -0.9 - Math.random() * 1.35,
          wobble: Math.random() * Math.PI * 2,
        });
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.24,
        map: this.softDotTex,
        color: 0xe6f6ff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.snowPoints = new THREE.Points(geom, mat);
      this.scene.add(this.snowPoints);
    }

    // -----------------------------------------------------------------------
    // 3D PLAYER CHARACTER & SCARF & AFTERIMAGES
    // -----------------------------------------------------------------------
    _setupPlayer3D() {
      this.playerRoot = new THREE.Group();
      this.playerScaleGroup = new THREE.Group(); // bottom-center pivot for squash & stretch
      this.playerTurnGroup = new THREE.Group();  // smooth Y rotation toward facing direction
      this.playerScaleGroup.add(this.playerTurnGroup);
      this.playerRoot.add(this.playerScaleGroup);

      // Materials (hair/scarf material updates dynamically with dash state)
      this.playerHairMat = new THREE.MeshStandardMaterial({
        color: 0xff3558,
        emissive: 0xd91c42,
        emissiveIntensity: 0.45,
        roughness: 0.38,
        metalness: 0.08,
      });
      const cloakMat = new THREE.MeshStandardMaterial({
        color: 0x1b2854,
        emissive: 0x070d24,
        roughness: 0.65,
        metalness: 0.14,
      });
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xffd5c0,
        roughness: 0.62,
        metalness: 0.02,
      });
      const bootMat = new THREE.MeshStandardMaterial({
        color: 0x171d38,
        roughness: 0.7,
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x11152b });
      const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      // Little boots (height 0.14)
      const bootGeom = new THREE.BoxGeometry(0.14, 0.14, 0.2);
      this.leftBoot = new THREE.Mesh(bootGeom, bootMat);
      this.leftBoot.position.set(-0.11, 0.07, 0);
      this.leftBoot.castShadow = true;
      this.rightBoot = new THREE.Mesh(bootGeom, bootMat);
      this.rightBoot.position.set(0.11, 0.07, 0);
      this.rightBoot.castShadow = true;
      this.playerTurnGroup.add(this.leftBoot, this.rightBoot);

      // Stylized tapered cloak / torso
      const cloakGeom = new THREE.CylinderGeometry(0.18, 0.27, 0.39, 8);
      const cloak = new THREE.Mesh(cloakGeom, cloakMat);
      cloak.position.set(0, 0.29, 0);
      cloak.castShadow = true;
      this.playerTurnGroup.add(cloak);

      // Glowing collar / scarf wrap
      const collarGeom = new THREE.TorusGeometry(0.20, 0.065, 8, 16);
      collarGeom.rotateX(Math.PI / 2);
      const collar = new THREE.Mesh(collarGeom, this.playerHairMat);
      collar.position.set(0, 0.47, 0);
      this.playerTurnGroup.add(collar);

      // Head (cute rounded cube/sphere blend)
      const headGeom = new THREE.SphereGeometry(0.245, 14, 12);
      const head = new THREE.Mesh(headGeom, skinMat);
      head.scale.set(1.06, 0.96, 0.96);
      head.position.set(0, 0.65, 0);
      head.castShadow = true;
      this.playerTurnGroup.add(head);

      // Hair crown + bangs + back tuft
      const crownGeom = new THREE.SphereGeometry(0.265, 12, 10);
      const crown = new THREE.Mesh(crownGeom, this.playerHairMat);
      crown.scale.set(1.12, 0.72, 1.08);
      crown.position.set(0, 0.77, -0.02);
      crown.castShadow = true;
      this.playerTurnGroup.add(crown);

      const tuftGeom = new THREE.DodecahedronGeometry(0.16, 0);
      this.hairTuft = new THREE.Mesh(tuftGeom, this.playerHairMat);
      this.hairTuft.position.set(-0.20, 0.68, -0.04);
      this.playerTurnGroup.add(this.hairTuft);

      const tuft2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), this.playerHairMat);
      tuft2.position.set(0.16, 0.82, 0.08);
      this.playerTurnGroup.add(tuft2);

      // Expressive eyes group
      this.eyesGroup = new THREE.Group();
      this.eyesGroup.position.set(0, 0.64, 0.21);
      const eyeGeom = new THREE.BoxGeometry(0.062, 0.095, 0.04);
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
      this.playerLight = new THREE.PointLight(0xff5d73, 1.25, 6.2, 1.8);
      this.playerLight.position.set(0, 0.55, 0.65);
      this.playerRoot.add(this.playerLight);

      this.scene.add(this.playerRoot);
      this.playerFacingYaw = 0.28;

      // Flowing 3D segmented scarf trail (4 nodes matching game.player.scarf)
      this.scarfMeshes = [];
      const scarfGeom = new THREE.SphereGeometry(1, 10, 8);
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(scarfGeom, this.playerHairMat);
        const rad = Math.max(0.075, 0.145 - i * 0.02);
        m.scale.set(rad * 1.15, rad, rad);
        this.scene.add(m);
        this.scarfMeshes.push(m);
      }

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

    // -----------------------------------------------------------------------
    // 3D PARTICLE, RING & DEBRIS POOLS
    // -----------------------------------------------------------------------
    _setupFXPools() {
      // Instanced 3D particles (syncs directly with game.particles)
      this.maxParticles = 320;
      const pMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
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
      for (let i = 0; i < 18; i++) {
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

      const pal = stageDef.palette;

      // Update sky, fog, lights, aurora & mountains to stage palette
      if (this.skyTexture) this.skyTexture.dispose();
      this.skyTexture = createSkyTexture(pal);
      this.skyMesh.material.map = this.skyTexture;
      this.skyMesh.material.needsUpdate = true;

      this.scene.fog.color.set(pal.mid);
      this.renderer.setClearColor(new THREE.Color(pal.top), 1);

      this.hemiLight.color.set(pal.trim).lerp(new THREE.Color(0xdbeeff), 0.3);
      this.hemiLight.groundColor.set(pal.horizon);
      this.rimLight.color.set(pal.glow);
      this.fillLight.color.set(pal.trim);
      this.auroraMat.opacity = stageIdx >= 5 ? 0.18 + (stageIdx - 5) * 0.025 : 0.07;
      this.cloudMat.emissive.set(pal.top);
      this.cloudMat.opacity = 0.24;

      this._rebuildMountains(pal);

      // 1. SOLID STONE BLOCKS (InstancedMesh for crisp 3D diorama & high FPS)
      this._buildSolids(game, pal);

      // 2. SPIKES (Sharp gleaming 3D metallic pyramids)
      this._buildSpikes(game);

      // 3. YELLOW SPRINGS (3D coiled launch pads)
      this._buildSprings(game);

      // 4. CRUMBLING PLATFORMS (3D cracked ledges + respawn wireframe)
      this._buildCrumbles(game);

      // 5. MOVING PLATFORMS & GLOWING 3D RAILS
      this._buildMovers(game);

      // 6. CYAN DASH CRYSTALS (Spinning faceted octahedrons + orbiting shards + point light)
      this._buildCrystals(game);

      // 7. GOLDEN STAR (Spinning beveled 3D 5-pointed star)
      this._buildStar(game);

      // 8. GOAL PORTAL (Double rotating luminous torus + vortex core + light)
      this._buildGoal(game);
    }

    _track(resource) {
      this.stageDisposable.push(resource);
      return resource;
    }

    _buildSolids(game, pal) {
      const solids = game.solids;
      if (solids.length === 0) return;

      const stoneBase = new THREE.Color(pal.stone).multiplyScalar(0.76);
      const trimCol = new THREE.Color(pal.trim);
      const snowTop = trimCol.clone().lerp(new THREE.Color(0xf2fbff), 0.55);

      // Main beveled stone blocks
      const bodyMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.78,
          metalness: 0.14,
          flatShading: true,
        })
      );
      const bodyInst = new THREE.InstancedMesh(this.sharedGeoms.stoneBody, bodyMat, solids.length);
      bodyInst.castShadow = true;
      bodyInst.receiveShadow = true;

      // Deeper recessed dark rock backing for rich diorama thickness
      const backMat = this._track(
        new THREE.MeshStandardMaterial({
          color: stoneBase.clone().multiplyScalar(0.58),
          roughness: 0.92,
          metalness: 0.06,
        })
      );
      const backInst = new THREE.InstancedMesh(this.sharedGeoms.stoneBack, backMat, solids.length);
      backInst.receiveShadow = true;

      // Collect exposed top surfaces for snowy/aurora-lit top ledges
      const topTiles = [];
      const dummy = this._dummy;
      const cTmp = this._tmpColor;

      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        const wx = toWX(s.x + s.w / 2);
        const wy = toWY(s.y + s.h / 2);
        // Subtle per-tile stone variation so walls look handcrafted
        const hash = ((s.c * 73 + s.r * 137) % 17) / 17;
        const zJitter = (hash - 0.5) * 0.08;

        dummy.position.set(wx, wy, zJitter);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(i, dummy.matrix);

        // Slight shade shift per brick
        const shade = 0.88 + hash * 0.24;
        cTmp.copy(stoneBase).multiplyScalar(shade);
        bodyInst.setColorAt(i, cTmp);

        // Deep stone backing behind gameplay plane
        dummy.position.set(wx, wy, -1.05);
        dummy.updateMatrix();
        backInst.setMatrixAt(i, dummy.matrix);

        const upEmpty = s.r > 0 && !game.solidGrid[s.r - 1][s.c];
        if (upEmpty) {
          topTiles.push({ wx, wy, hash });
        }
      }

      bodyInst.instanceMatrix.needsUpdate = true;
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      backInst.instanceMatrix.needsUpdate = true;
      this.stageGroup.add(bodyInst, backInst);

      // Overhanging snowy/aurora-lit top ledges
      if (topTiles.length > 0) {
        const capMat = this._track(
          new THREE.MeshStandardMaterial({
            color: trimCol,
            emissive: trimCol,
            emissiveIntensity: 0.24,
            roughness: 0.42,
            metalness: 0.12,
          })
        );
        const lipMat = this._track(
          new THREE.MeshStandardMaterial({
            color: snowTop,
            emissive: trimCol,
            emissiveIntensity: 0.16,
            roughness: 0.3,
            metalness: 0.08,
          })
        );
        const capInst = new THREE.InstancedMesh(this.sharedGeoms.stoneTopCap, capMat, topTiles.length);
        const lipInst = new THREE.InstancedMesh(this.sharedGeoms.stoneTopLip, lipMat, topTiles.length);
        capInst.receiveShadow = true;
        lipInst.receiveShadow = true;

        for (let i = 0; i < topTiles.length; i++) {
          const t = topTiles[i];
          dummy.position.set(t.wx, t.wy + 0.43, 0.02);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          capInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(t.wx, t.wy + 0.505, 0.03);
          dummy.updateMatrix();
          lipInst.setMatrixAt(i, dummy.matrix);
        }
        capInst.instanceMatrix.needsUpdate = true;
        lipInst.instanceMatrix.needsUpdate = true;
        this.stageGroup.add(capInst, lipInst);
      }
    }

    _buildSpikes(game) {
      if (game.spikes.length === 0) return;

      const spikeMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xff2b4e,
          emissive: 0x70081c,
          emissiveIntensity: 0.65,
          roughness: 0.22,
          metalness: 0.62,
          flatShading: true,
        })
      );
      const baseMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x2a1f36,
          roughness: 0.55,
          metalness: 0.65,
        })
      );

      const perTile = 3;
      const totalCones = game.spikes.length * perTile * 2; // front & back row for full 3D depth!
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
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.8,
        })
      );
      const padMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffaa1a,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.3,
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

      const crackMat = this._track(
        new THREE.MeshBasicMaterial({ color: 0x2a1410 })
      );
      const crackGeom = this._track(new THREE.BoxGeometry(0.06, 0.38, 1.28));

      for (const c of game.crumbles) {
        const grp = new THREE.Group();
        const wx = toWX(c.x + c.w / 2);
        const wy = toWY(c.y + c.h / 2);
        grp.position.set(wx, wy, 0);

        const bodyMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0x8c553b,
            emissive: 0x240b03,
            emissiveIntensity: 0.22,
            roughness: 0.84,
            metalness: 0.06,
            flatShading: true,
          })
        );
        const crustMat = this._track(
          new THREE.MeshStandardMaterial({
            color: 0xdca068,
            emissive: 0x3b1a06,
            emissiveIntensity: 0.22,
            roughness: 0.65,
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

        // Decorative dark crack slits across front face
        const crack1 = new THREE.Mesh(crackGeom, crackMat);
        crack1.position.set(-0.18, -0.02, 0.02);
        crack1.rotation.z = 0.22;
        const crack2 = new THREE.Mesh(crackGeom, crackMat);
        crack2.position.set(0.2, -0.04, 0.02);
        crack2.rotation.z = -0.28;
        solidGroup.add(crack1, crack2);

        // Wireframe respawn outline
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
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
        })
      );
      const pylonMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x76e6ff,
          emissive: 0x2db8e6,
          emissiveIntensity: 0.65,
          roughness: 0.3,
          metalness: 0.6,
        })
      );
      const deckMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x2d4570,
          emissive: 0x0d1b38,
          roughness: 0.4,
          metalness: 0.55,
        })
      );
      const rimMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x8ef6ff,
          emissive: 0x4ef2ff,
          emissiveIntensity: 0.6,
          roughness: 0.2,
          metalness: 0.3,
        })
      );
      const runeMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffaa22,
          emissiveIntensity: 0.75,
          roughness: 0.2,
          metalness: 0.7,
        })
      );

      for (const m of game.movers) {
        // 3D glowing track rail between endpoints at z = -0.58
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

        // Moving platform body
        const wUnits = m.w / TILE;
        const hUnits = m.h / TILE;
        const grp = new THREE.Group();

        const deckGeom = this._track(new THREE.BoxGeometry(wUnits, hUnits, 1.38));
        const deck = new THREE.Mesh(deckGeom, deckMat);
        deck.castShadow = true;
        deck.receiveShadow = true;
        grp.add(deck);

        const topStripGeom = this._track(new THREE.BoxGeometry(wUnits + 0.04, 0.1, 1.44));
        const topStrip = new THREE.Mesh(topStripGeom, rimMat);
        topStrip.position.y = hUnits / 2 - 0.02;
        grp.add(topStrip);

        const rune = new THREE.Mesh(this.sharedGeoms.moverRune, runeMat);
        rune.position.set(0, 0, 0.72);
        grp.add(rune);

        this.stageGroup.add(grp);
        this.moverEntries.push({ data: m, group: grp, rune });
      }
    }

    _buildCrystals(game) {
      if (game.crystals.length === 0) return;

      const coreMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x00e5ff,
          emissive: 0x00d8ff,
          emissiveIntensity: 1.05,
          roughness: 0.14,
          metalness: 0.2,
          transparent: true,
          opacity: 0.94,
          flatShading: true,
        })
      );
      const innerMat = this._track(
        new THREE.MeshBasicMaterial({ color: 0xbefaff })
      );
      const shardMat = this._track(
        new THREE.MeshBasicMaterial({ color: 0x4ef2ff })
      );
      const ringMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0x00ecff,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
        })
      );
      const haloSpriteMat = this._track(
        new THREE.SpriteMaterial({
          map: this.softDotTex,
          color: 0x00e5ff,
          transparent: true,
          opacity: 0.55,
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
        const outer = new THREE.Mesh(this.sharedGeoms.crystalCore, coreMat);
        outer.scale.set(0.85, 1.18, 0.85);
        activeGroup.add(outer);

        const inner = new THREE.Mesh(this.sharedGeoms.crystalInner, innerMat);
        inner.scale.set(0.85, 1.18, 0.85);
        activeGroup.add(inner);

        const ring = new THREE.Mesh(this.sharedGeoms.crystalRing, ringMat);
        ring.rotation.x = Math.PI * 0.38;
        activeGroup.add(ring);

        const cHalo = new THREE.Sprite(haloSpriteMat);
        cHalo.scale.set(1.9, 1.9, 1);
        activeGroup.add(cHalo);

        // 3 orbiting cyan crystal shards
        const shards = [];
        for (let k = 0; k < 3; k++) {
          const sh = new THREE.Mesh(this.sharedGeoms.crystalShard, shardMat);
          activeGroup.add(sh);
          shards.push({
            mesh: sh,
            angleOffset: (k * Math.PI * 2) / 3,
            tilt: 0.45 + k * 0.35,
          });
        }

        // Point light for glowing cyan illumination on nearby stone!
        const light = new THREE.PointLight(0x4ef2ff, 1.35, 5.5, 1.8);
        light.position.set(0, 0, 0.5);
        grp.add(light);

        // Wireframe silhouette when on cooldown
        const wireMat = this._track(
          new THREE.LineBasicMaterial({
            color: 0x4ef2ff,
            transparent: true,
            opacity: 0.4,
          })
        );
        const wire = new THREE.LineSegments(this.sharedGeoms.crystalWire, wireMat);
        wire.scale.set(0.85, 1.18, 0.85);
        wire.visible = false;

        grp.add(activeGroup, wire);
        this.stageGroup.add(grp);

        this.crystalEntries.push({
          data: d,
          group: grp,
          activeGroup,
          outer,
          ring,
          shards,
          wire,
          wireMat,
          light,
          baseY: wy,
        });
      }
    }

    _buildStar(game) {
      const st = game.starEntity;
      if (!st) return;

      const grp = new THREE.Group();
      const wx = toWX(st.x);
      const wy = toWY(st.y);
      grp.position.set(wx, wy, 0);

      const starMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffa611,
          emissiveIntensity: st.previouslyOwned ? 0.45 : 0.78,
          roughness: 0.16,
          metalness: 0.82,
          transparent: st.previouslyOwned,
          opacity: st.previouslyOwned ? 0.72 : 1.0,
        })
      );
      const mesh = new THREE.Mesh(this.sharedGeoms.star, starMat);
      mesh.castShadow = true;
      grp.add(mesh);

      const ringMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xffe98a,
          transparent: true,
          opacity: st.previouslyOwned ? 0.28 : 0.55,
          blending: THREE.AdditiveBlending,
        })
      );
      const ring = new THREE.Mesh(this.sharedGeoms.starRing, ringMat);
      grp.add(ring);

      const light = new THREE.PointLight(0xffd454, st.previouslyOwned ? 0.65 : 1.35, 5.5, 1.8);
      light.position.z = 0.5;
      grp.add(light);

      this.stageGroup.add(grp);
      this.starEntry = { data: st, group: grp, mesh, ring, light, baseY: wy };
    }

    _buildGoal(game) {
      const g = game.goal;
      if (!g) return;

      const grp = new THREE.Group();
      const wx = toWX(g.x);
      const wy = toWY(g.y);
      grp.position.set(wx, wy, 0);

      const outerMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x6ff5ff,
          emissive: 0x4ef2ff,
          emissiveIntensity: 0.9,
          roughness: 0.18,
          metalness: 0.55,
        })
      );
      const outerTorus = new THREE.Mesh(this.sharedGeoms.portalOuter, outerMat);
      grp.add(outerTorus);

      const innerMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0xffd454,
          emissive: 0xffb833,
          emissiveIntensity: 0.85,
          roughness: 0.2,
          metalness: 0.7,
        })
      );
      const innerTorus = new THREE.Mesh(this.sharedGeoms.portalInner, innerMat);
      grp.add(innerTorus);

      const coreMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xf0e4ff,
          transparent: true,
          opacity: 0.92,
        })
      );
      const core = new THREE.Mesh(this.sharedGeoms.portalCore, coreMat);
      grp.add(core);

      const haloMat = this._track(
        new THREE.MeshBasicMaterial({
          color: 0xa77dff,
          transparent: true,
          opacity: 0.42,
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
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      glowSprite.scale.set(3.2, 3.2, 1);
      grp.add(glowSprite);

      const light = new THREE.PointLight(0x9a7eff, 2.0, 7.5, 1.6);
      light.position.z = 0.7;
      grp.add(light);

      this.stageGroup.add(grp);
      this.goalEntry = { group: grp, outerTorus, innerTorus, core, halo, glowSprite };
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

      // 2. Animate environment (aurora wave, clouds, snow, twinkling stars)
      this._updateEnvironment(t, safeDt);

      // 3. Animate stage objects
      this._updateStageObjects(game, t);

      // 4. Sync 3D player character, scarf, afterimages
      this._updatePlayer3D(game, t, safeDt);

      // 5. Sync 3D particles, rings, and falling crumble debris
      this._updateFX(game, t, safeDt);

      // 6. Render WebGL frame
      this.renderer.render(this.scene, this.camera);
    }

    _updateEnvironment(t, dt) {
      // Aurora gentle undulation
      if (this.auroraMesh && this.auroraBasePos) {
        const pos = this.auroraMesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = this.auroraBasePos[i * 3];
          const by = this.auroraBasePos[i * 3 + 1];
          const wave = Math.sin(t * 0.85 + bx * 0.14) * 1.45 + Math.cos(t * 0.5 + bx * 0.08) * 0.7;
          pos.setY(i, by + wave);
          pos.setZ(i, Math.sin(t * 0.65 + bx * 0.11) * 1.8);
        }
        pos.needsUpdate = true;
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
        if (x < -23) x = 23;
        if (y < -13) {
          y = 13;
          x = (Math.random() - 0.5) * 44;
        }
        snowPos.setX(i, x);
        snowPos.setY(i, y);
      }
      snowPos.needsUpdate = true;
    }

    _updateStageObjects(game, t) {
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
          ce.bodyMat.color.setHex(0xd4855c);
          ce.bodyMat.emissive.setHex(0x662208);
          ce.bodyMat.emissiveIntensity = 0.55;
        } else {
          ce.solidGroup.visible = true;
          ce.ghost.visible = false;
          ce.group.position.set(ce.baseX, ce.baseY, 0);
          ce.group.rotation.set(0, 0, 0);
          ce.bodyMat.color.setHex(0x8c553b);
          ce.bodyMat.emissive.setHex(0x240b03);
          ce.bodyMat.emissiveIntensity = 0.22;
        }
      }

      // Cyan Dash Crystals
      for (const de of this.crystalEntries) {
        const d = de.data;
        const bob = Math.sin(d.pulse) * 0.14;
        de.group.position.y = de.baseY + bob;

        if (d.cooldown > 0) {
          de.activeGroup.visible = false;
          de.wire.visible = true;
          const prog = 1 - d.cooldown / 2.5;
          de.wireMat.opacity = 0.18 + prog * 0.52;
          de.wire.rotation.y = t * 1.4;
          de.wire.scale.set(0.85 * (0.7 + prog * 0.3), 1.18 * (0.7 + prog * 0.3), 0.85 * (0.7 + prog * 0.3));
          de.light.intensity = 0.15 * prog;
        } else {
          de.activeGroup.visible = true;
          de.wire.visible = false;
          de.outer.rotation.y = t * 2.1 + d.pulse * 0.3;
          de.outer.rotation.z = Math.sin(t * 1.6 + d.pulse) * 0.14;
          de.ring.rotation.z = t * 2.5;
          de.ring.rotation.y = t * 1.1;
          de.light.intensity = 1.25 + Math.sin(t * 5 + d.pulse) * 0.25;

          for (const sh of de.shards) {
            const ang = t * 3.4 + sh.angleOffset;
            sh.mesh.position.set(
              Math.cos(ang) * 0.54,
              Math.sin(ang) * Math.sin(sh.tilt) * 0.34,
              Math.sin(ang) * Math.cos(sh.tilt) * 0.44
            );
            sh.mesh.rotation.x = t * 3.2;
            sh.mesh.rotation.y = t * 2.4;
          }
        }
      }

      // Golden Star
      if (this.starEntry) {
        const st = this.starEntry.data;
        this.starEntry.group.visible = !st.collected;
        if (!st.collected) {
          this.starEntry.group.position.y = this.starEntry.baseY + Math.sin(t * 3.4) * 0.15;
          this.starEntry.mesh.rotation.y = t * 2.2;
          this.starEntry.mesh.rotation.z = Math.sin(t * 1.8) * 0.15;
          this.starEntry.ring.rotation.x = Math.PI * 0.28 + Math.sin(t * 1.7) * 0.25;
          this.starEntry.ring.rotation.y = -t * 1.9;
        }
      }

      // Goal Portal
      if (this.goalEntry) {
        const g = this.goalEntry;
        g.outerTorus.rotation.z = t * 1.7;
        g.outerTorus.rotation.y = Math.sin(t * 1.2) * 0.38;
        g.innerTorus.rotation.z = -t * 3.1;
        g.innerTorus.rotation.x = Math.cos(t * 1.5) * 0.55;
        g.core.rotation.x = t * 2.2;
        g.core.rotation.y = t * 3.0;
        const pulse = 1 + Math.sin(t * 5.5) * 0.16;
        g.core.scale.setScalar(pulse);
        g.halo.scale.setScalar(0.95 + Math.sin(t * 3.4) * 0.12);
      }
    }

    _updatePlayer3D(game, t, dt) {
      const p = game.player;
      const visible = !!(p && !p.dead);
      this.playerRoot.visible = visible;
      for (const sm of this.scarfMeshes) sm.visible = visible;
      if (!visible) return;

      // Hair/scarf/glow color shifts with dash state
      let hex = 0x4d6c99;
      let emissiveHex = 0x243b61;
      let emissiveIntensity = 0.28;
      let lightIntensity = 0.65;
      if (p.dashFlash > 0) {
        hex = 0xffffff;
        emissiveHex = 0xffffff;
        emissiveIntensity = 1.2;
        lightIntensity = 2.4;
      } else if (p.dashes >= 2) {
        hex = 0x00ecff;
        emissiveHex = 0x00c8ff;
        emissiveIntensity = 1.05;
        lightIntensity = 2.1;
      } else if (p.dashes === 1) {
        hex = 0xff3558;
        emissiveHex = 0xd9183e;
        emissiveIntensity = 0.55;
        lightIntensity = 1.25;
      }
      this.playerHairMat.color.setHex(hex);
      this.playerHairMat.emissive.setHex(emissiveHex);
      this.playerHairMat.emissiveIntensity = emissiveIntensity;
      this.playerLight.color.setHex(hex);
      this.playerLight.intensity = lightIntensity;

      // Bottom-center world position
      const px = toWX(p.x + p.w / 2);
      const pyBottom = toWY(p.y + p.h);
      this.playerRoot.position.set(px, pyBottom, 0.12);

      // Squash & stretch with volume-preserving Z
      const sz = 1 / Math.sqrt(Math.max(0.35, p.scaleX * p.scaleY));
      this.playerScaleGroup.scale.set(p.scaleX, p.scaleY, clamp(sz, 0.72, 1.35));

      // Smooth 3D yaw turn toward facing direction + slight lean when running/dashing
      const targetYaw = p.facing > 0 ? 0.36 : -0.36;
      this.playerFacingYaw = lerp(this.playerFacingYaw, targetYaw, Math.min(1, dt * 18));
      this.playerTurnGroup.rotation.y = this.playerFacingYaw;
      this.playerTurnGroup.rotation.z = clamp(-p.vx * 0.00055, -0.22, 0.22);

      // Hair tuft flips to back of head
      this.hairTuft.position.x = -p.facing * 0.2;

      // Running stride / air tuck boots
      if (p.onGround && Math.abs(p.vx) > 35) {
        const stride = Math.sin(t * 22) * 0.08;
        this.leftBoot.position.set(-0.10 + stride, 0.07 + Math.max(0, stride * 0.5), 0);
        this.rightBoot.position.set(0.10 - stride, 0.07 + Math.max(0, -stride * 0.5), 0);
      } else if (!p.onGround) {
        this.leftBoot.position.set(-0.10, 0.11, 0.03);
        this.rightBoot.position.set(0.10, 0.09, -0.03);
      } else {
        this.leftBoot.position.set(-0.10, 0.07, 0);
        this.rightBoot.position.set(0.10, 0.07, 0);
      }

      // Expressive eyes (look vertically with vy + blink)
      const blinking = p.blinkTimer < 0;
      const eyeY = 0.64 + clamp(-p.vy * 0.00012, -0.04, 0.04);
      this.eyesGroup.position.set(p.facing * 0.05, eyeY, 0.21);
      const eyeSy = blinking ? 0.15 : 1.0;
      this.leftEye.scale.y = eyeSy;
      this.rightEye.scale.y = eyeSy;

      // Flowing 3D segmented scarf trail
      for (let i = 0; i < this.scarfMeshes.length; i++) {
        const node = p.scarf[i] || p.scarf[0];
        const sm = this.scarfMeshes[i];
        sm.position.set(
          toWX(node.x),
          toWY(node.y),
          0.02 - i * 0.05 + Math.sin(t * 11 + i * 1.3) * 0.04
        );
      }
    }

    _updateFX(game, t, dt) {
      // 1. Translucent 3D dash afterimage ghosts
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
        m.material.opacity = clamp(a.alpha * 0.55, 0, 0.65);
      }

      // 2. 3D Particles (InstancedMesh synced with game.particles)
      const count = Math.min(game.particles.length, this.maxParticles);
      const dummy = this._dummy;
      const cTmp = this._tmpColor;
      for (let i = 0; i < count; i++) {
        const pt = game.particles[i];
        const a = clamp(pt.life / Math.max(0.001, pt.maxLife), 0, 1);
        const rad = (pt.r / TILE) * (0.45 + 0.75 * a);
        const zSpread = Math.sin(i * 1.7 + pt.vx * 0.05) * 0.42;
        dummy.position.set(toWX(pt.x), toWY(pt.y), 0.25 + zSpread);
        dummy.rotation.set(t * 5 + i, t * 4 + i * 0.7, 0);
        dummy.scale.setScalar(Math.max(0.015, rad));
        dummy.updateMatrix();
        this.particleInstanced.setMatrixAt(i, dummy.matrix);

        parseColorToThree(pt.color, cTmp);
        // Brighten slightly so emissive-like particles pop against twilight sky
        cTmp.multiplyScalar(0.65 + 0.5 * a);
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
        m.material.opacity = (1 - k) * 0.9;
      }

      // 4. Falling 3D Shattered Crumble Debris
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
    }
  }

  window.SkywardRenderer3D = SkywardRenderer3D;
})();
