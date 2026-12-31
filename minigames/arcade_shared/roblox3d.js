(() => {
  'use strict';

  // Procedural Roblox Stud Baseplate Texture (crisp glossy studs, 100% offline)
  function makeStudTex(baseHex = '#1e293b', studHex = '#334155', repX = 16, repY = 16) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126);
    for (let y = 32; y < 128; y += 64) {
      for (let x = 32; x < 128; x += 64) {
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.arc(x + 2, y + 3, 16, 0, Math.PI * 2); g.fill();
        g.fillStyle = studHex; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(x - 4, y - 4, 6, 0, Math.PI * 2); g.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 4;
    return tex;
  }

  function makeEmojiTex(emoji, bg = null, border = null, size = 128) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d');
    if (bg) {
      g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, size - 8, size - 8, 18); g.fill();
    }
    if (border) {
      g.strokeStyle = border; g.lineWidth = 6; g.beginPath(); g.roundRect(6, 6, size - 12, size - 12, 16); g.stroke();
    }
    g.fillStyle = '#ffffff';
    g.font = `bold ${Math.floor(size * 0.62)}px "Segoe UI Emoji","Apple Color Emoji",system-ui`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emoji, size / 2, size / 2 + 4);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeSprite(emoji, scale = 1.6, bg = null, border = null) {
    const mat = new THREE.SpriteMaterial({ map: makeEmojiTex(emoji, bg, border), transparent: true });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(scale, scale, 1);
    return sp;
  }

  function mat(col, rough = 0.32, metal = 0.12, emissive = 0x000000, eInt = 0) {
    return new THREE.MeshStandardMaterial({
      color: col, roughness: rough, metalness: metal,
      emissive: emissive, emissiveIntensity: eInt
    });
  }

  function neonMat(col, eInt = 0.75) {
    return new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: eInt, roughness: 0.2, metalness: 0.15
    });
  }

  // Stylized 3D Blocky Roblox R6-Style Avatar with smooth limbs & face
  function makeAvatar(shirt = 0x38e8ff, pants = 0x1e293b, head = 0xffd166, opts = {}) {
    const g = new THREE.Group();
    const sMat = mat(shirt, 0.3, 0.15, opts.glow ? shirt : 0, opts.glow ? 0.35 : 0);
    const pMat = mat(pants, 0.45, 0.1);
    const hMat = mat(head, 0.35, 0.05);

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.44), pMat);
    legL.position.set(-0.24, 0.45, 0); legL.castShadow = true;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.44), pMat);
    legR.position.set(0.24, 0.45, 0); legR.castShadow = true;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.0, 0.52), sMat);
    torso.position.set(0, 1.4, 0); torso.castShadow = true;

    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.42), sMat);
    armL.position.set(-0.7, 1.4, 0); armL.castShadow = true;
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.42), sMat);
    armR.position.set(0.7, 1.4, 0); armR.castShadow = true;

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), hMat);
    headMesh.position.set(0, 2.3, 0); headMesh.castShadow = true;

    // Eyes
    const eyeM = mat(opts.evil ? 0xff2244 : 0x0b1020, 0.2, 0, opts.evil ? 0xff2244 : 0, opts.evil ? 1.2 : 0);
    const eL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.06), eyeM);
    eL.position.set(-0.16, 2.34, 0.36);
    const eR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.06), eyeM);
    eR.position.set(0.16, 2.34, 0.36);

    g.add(legL, legR, torso, armL, armR, headMesh, eL, eR);

    if (opts.sword) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.18), neonMat(opts.sword, 0.9));
      blade.position.set(0.85, 1.6, 0.55); blade.rotation.x = Math.PI * 0.35;
      g.add(blade);
    }
    if (opts.crown) {
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.3, 6), neonMat(0xffd166, 0.6));
      cr.position.set(0, 2.8, 0); g.add(cr);
    }
    g.userData = { legL, legR, armL, armR, torso, headMesh, phase: Math.random() * 6.28 };
    return g;
  }

  function animateAvatar(av, dt, moving = true, spd = 10) {
    const u = av.userData;
    if (!u || !u.legL) return;
    if (moving) {
      u.phase += dt * spd;
      const s = Math.sin(u.phase) * 0.65;
      u.legL.rotation.x = s; u.legR.rotation.x = -s;
      u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
    } else {
      u.legL.rotation.x *= 0.85; u.legR.rotation.x *= 0.85;
      u.armL.rotation.x *= 0.85; u.armR.rotation.x *= 0.85;
    }
  }

  function makeCar(bodyCol = 0x38e8ff, police = false) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.3), mat(bodyCol, 0.18, 0.55));
    base.position.y = 0.5; base.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 1.65), mat(0x0f172a, 0.1, 0.8));
    cabin.position.set(0, 0.98, -0.15); cabin.castShadow = true;
    const wM = mat(0x111827, 0.7, 0.1);
    [[-0.86,0.34,1.05],[0.86,0.34,1.05],[-0.86,0.34,-1.05],[0.86,0.34,-1.05]].forEach(([x,y,z]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), wM);
      wh.rotation.z = Math.PI / 2; wh.position.set(x, y, z); g.add(wh);
    });
    const hlM = neonMat(0xfff5cc, 1.1);
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), hlM); hl1.position.set(-0.55, 0.55, 1.66);
    const hl2 = hl1.clone(); hl2.position.x = 0.55;
    g.add(base, cabin, hl1, hl2);
    if (police) {
      const rL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.24), neonMat(0xff2244, 1.4));
      rL.position.set(-0.3, 1.32, -0.1);
      const bL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.24), neonMat(0x3b82f6, 1.4));
      bL.position.set(0.3, 1.32, -0.1);
      g.add(rL, bL);
      g.userData.siren = [rL, bL];
    }
    return g;
  }

  // Create complete 3D WebGL Scene mounted cleanly inside NyezArcade shell
  function createScene(sh, opts = {}) {
    const stage = sh.stage;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;';
    stage.insertBefore(wrap, sh.overlay);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.15;
    renderer.domElement.style.cssText = 'display:block;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.12);cursor:crosshair;';
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(opts.bg !== undefined ? opts.bg : 0x0b1224);
    if (opts.fog !== false) {
      scene.fog = new THREE.FogExp2(opts.bg !== undefined ? opts.bg : 0x0b1224, opts.fogDensity || 0.012);
    }

    const camera = new THREE.PerspectiveCamera(opts.fov || 52, 16 / 10, 0.1, 280);
    camera.position.set(0, 18, 22);
    camera.lookAt(0, 0, 0);

    // Rich 3-Point Studio + Sky Lighting
    const hemi = new THREE.HemisphereLight(opts.skyLight || 0xcceeff, opts.groundLight || 0x1e293b, opts.hemiInt || 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(opts.sunColor || 0xfff8eb, opts.sunInt || 1.35);
    sun.position.set(18, 32, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 90;
    const sExt = opts.shadowExt || 28;
    sun.shadow.camera.left = -sExt; sun.shadow.camera.right = sExt;
    sun.shadow.camera.top = sExt; sun.shadow.camera.bottom = -sExt;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(opts.rimColor || 0x38e8ff, opts.rimInt || 0.45);
    rim.position.set(-18, 14, -18);
    scene.add(rim);

    function resize() {
      const pw = Math.max(320, stage.clientWidth - 20);
      const ph = Math.max(240, stage.clientHeight - 20);
      const targetAspect = 16 / 10;
      let rw = pw, rh = Math.floor(pw / targetAspect);
      if (rh > ph) { rh = ph; rw = Math.floor(ph * targetAspect); }
      renderer.setSize(rw, rh, false);
      renderer.domElement.style.width = rw + 'px';
      renderer.domElement.style.height = rh + 'px';
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // Floating HUD Overlay Layer inside 3D Viewport
    const hud = document.createElement('div');
    hud.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:14px;z-index:5;';
    wrap.appendChild(hud);

    // Helper: raycast click onto ground plane y=0 or onto mesh array
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    function getNdc(e) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      return ndc;
    }
    function rayGround(e, y = 0) {
      planeY.constant = -y;
      raycaster.setFromCamera(getNdc(e), camera);
      const out = new THREE.Vector3();
      return raycaster.ray.intersectPlane(planeY, out) ? out : null;
    }
    function rayObjects(e, objs) {
      raycaster.setFromCamera(getNdc(e), camera);
      return raycaster.intersectObjects(objs, true);
    }

    function addStudFloor(w = 44, d = 32, base = '#182438', stud = '#243552') {
      const tex = makeStudTex(base, stud, Math.round(w / 2), Math.round(d / 2));
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1, d),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.08 })
      );
      m.position.y = -0.5; m.receiveShadow = true;
      scene.add(m);
      return m;
    }

    function makeBanner(text = '') {
      const el = document.createElement('div');
      el.style.cssText = 'align-self:center;background:rgba(7,12,24,0.82);backdrop-filter:blur(8px);border:1px solid rgba(56,232,255,0.35);color:#ffd166;font:800 13px system-ui,sans-serif;padding:7px 16px;border-radius:999px;text-align:center;max-width:90%;box-shadow:0 8px 24px rgba(0,0,0,0.4);';
      el.textContent = text;
      hud.appendChild(el);
      return el;
    }

    function makeBottomBar() {
      const el = document.createElement('div');
      el.style.cssText = 'align-self:center;pointer-events:auto;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;background:rgba(7,12,24,0.82);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.14);padding:10px 14px;border-radius:14px;max-width:94%;';
      hud.appendChild(el);
      return el;
    }

    function startLoop(fn) {
      let last = performance.now();
      function frame(now) {
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
        last = now;
        fn(dt, now / 1000);
        renderer.render(scene, camera);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    return {
      scene, camera, renderer, canvas: renderer.domElement, hud, sun, hemi,
      rayGround, rayObjects, addStudFloor, makeBanner, makeBottomBar, startLoop,
      clearGroup(grp) { while (grp.children.length) grp.remove(grp.children[0]); }
    };
  }

  window.Nyez3D = {
    makeStudTex, makeEmojiTex, makeSprite, mat, neonMat,
    makeAvatar, animateAvatar, makeCar, createScene
  };
})();
