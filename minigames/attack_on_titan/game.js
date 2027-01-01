(() => {
  'use strict';

  // =========================================================================
  // 1. PROCEDURAL WEB AUDIO SOUNDSCAPE (100% OFFLINE)
  // =========================================================================
  class AotAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuf = null;
      this.gasGain = null;
      try { this.muted = localStorage.getItem('nyez_aot_mute') === '1'; } catch {}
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
        this.master.gain.value = this.muted ? 0 : 0.36;
        this.master.connect(this.ctx.destination);

        // Shared white noise buffer for pressurized ODM gas & Titan steam
        const len = this.ctx.sampleRate * 2;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

        // Continuous ODM Gas Thruster loop (gain-modulated)
        const gasSrc = this.ctx.createBufferSource();
        gasSrc.buffer = this.noiseBuf;
        gasSrc.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1450;
        bp.Q.value = 0.85;
        this.gasGain = this.ctx.createGain();
        this.gasGain.gain.value = 0.0001;
        gasSrc.connect(bp);
        bp.connect(this.gasGain);
        this.gasGain.connect(this.master);
        gasSrc.start();
      } catch {}
    }

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem('nyez_aot_mute', this.muted ? '1' : '0'); } catch {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.36, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }

    setGasBoost(level) {
      if (!this.gasGain || !this.ctx || this.muted) return;
      const target = Math.max(0.0001, Math.min(0.42, level * 0.36));
      this.gasGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }

    hookFire() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Metallic anchor latch CLANK + wire zip
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1420, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g); g.connect(this.master);
      osc.start(now); osc.stop(now + 0.17);

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 2200;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      n.connect(hp); hp.connect(ng); ng.connect(this.master);
      n.start(now); n.stop(now + 0.13);
    }

    slash() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Razor ultrahard steel SHING!
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2200, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(g); g.connect(this.master);
      osc.start(now); osc.stop(now + 0.21);

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(3400, now); bp.frequency.exponentialRampToValueAtTime(900, now + 0.18);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.26, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      n.connect(bp); bp.connect(ng); ng.connect(this.master);
      n.start(now); n.stop(now + 0.2);
    }

    napeKill() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Deep cinematic impact + sizzling steam hiss
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.42);
      sg.gain.setValueAtTime(0.5, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      sub.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 0.5);

      const chime = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(1180, now + 0.02);
      chime.frequency.exponentialRampToValueAtTime(1760, now + 0.26);
      cg.gain.setValueAtTime(0.18, now + 0.02);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      chime.connect(cg); cg.connect(this.master);
      chime.start(now + 0.02); chime.stop(now + 0.36);

      const steam = this.ctx.createBufferSource();
      steam.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'bandpass'; lp.frequency.value = 1800;
      const stg = this.ctx.createGain();
      stg.gain.setValueAtTime(0.24, now + 0.05);
      stg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      steam.connect(lp); lp.connect(stg); stg.connect(this.master);
      steam.start(now + 0.05); steam.stop(now + 0.75);
    }

    stomp(vol = 0.22) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(82, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(g); g.connect(this.master);
      osc.start(now); osc.stop(now + 0.32);
    }

    roar() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(98, now + 0.65);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 460;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(lp); lp.connect(g); g.connect(this.master);
      osc.start(now); osc.stop(now + 0.9);
    }

    reload() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [880, 1320].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now + i * 0.08);
        g.gain.setValueAtTime(0.18, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.14);
        o.connect(g); g.connect(this.master);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.15);
      });
    }

    lightningTransform() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Blinding electric crackle + thunderous sub-bass drop + Attack Titan roar!
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(4200, now);
      bp.frequency.exponentialRampToValueAtTime(280, now + 0.9);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      n.connect(bp); bp.connect(ng); ng.connect(this.master);
      n.start(now); n.stop(now + 1.1);

      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 1.1);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 180;
      sg.gain.setValueAtTime(0.52, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      sub.connect(lp); lp.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 1.2);

      // Iconic Attack Titan battle roar
      setTimeout(() => this.roar(), 180);
    }

    titanPunch() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(190, now);
      o.frequency.exponentialRampToValueAtTime(34, now + 0.3);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      o.connect(g); g.connect(this.master);
      o.start(now); o.stop(now + 0.35);

      // Crystal hardening chime
      const c = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      c.type = 'sine';
      c.frequency.setValueAtTime(1480, now);
      c.frequency.exponentialRampToValueAtTime(720, now + 0.16);
      cg.gain.setValueAtTime(0.16, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      c.connect(cg); cg.connect(this.master);
      c.start(now); c.stop(now + 0.19);
    }
  }

  const audio = new AotAudio();

  // =========================================================================
  // 2. PROCEDURAL PHOTOREALISTIC PBR TEXTURE FACTORY (DIFFUSE + BUMP MAPS)
  // =========================================================================
  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Weathered Ashlar Limestone (50m Wall Maria)
  function createWallTextures() {
    const drawBlocks = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#161616' : '#3a352e';
      ctx.fillRect(0, 0, w, h);
      const rows = 10, cols = 5;
      const rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off, y = r * rh;
          const v = 96 + Math.floor(Math.sin(r * 7.1 + c * 3.7) * 16 + Math.random() * 14);
          if (bump) {
            ctx.fillStyle = `rgb(${v + 60},${v + 60},${v + 60})`;
          } else {
            ctx.fillStyle = `rgb(${v + 14},${v + 8},${v - 4})`;
          }
          ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
          for (let s = 0; s < 22; s++) {
            const sx = x + 4 + Math.random() * (cw - 8);
            const sy = y + 4 + Math.random() * (rh - 8);
            ctx.fillStyle = bump ? 'rgba(0,0,0,0.22)' : (Math.random() < 0.55 ? 'rgba(22,18,14,0.22)' : 'rgba(220,210,190,0.12)');
            ctx.fillRect(sx, sy, 3 + Math.random() * 6, 2 + Math.random() * 4);
          }
        }
      }
      if (!bump) {
        for (let i = 0; i < 36; i++) {
          const gx = Math.random() * w;
          const grad = ctx.createLinearGradient(gx, 0, gx, h);
          grad.addColorStop(0, 'rgba(20,22,18,0.38)');
          grad.addColorStop(0.55, 'rgba(32,36,26,0.12)');
          grad.addColorStop(1, 'rgba(24,38,18,0.44)');
          ctx.fillStyle = grad;
          ctx.fillRect(gx, 0, 6 + Math.random() * 18, h);
        }
      }
    };
    return {
      map: makeCanvasTex(512, 512, (ctx, w, h) => drawBlocks(ctx, w, h, false), 14, 3, true),
      bump: makeCanvasTex(512, 512, (ctx, w, h) => drawBlocks(ctx, w, h, true), 14, 3, false),
    };
  }

  // Shiganshina Cobblestone Plaza & Streets (rich worn slate-sandstone)
  function createCobbleTextures() {
    const drawCobble = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#121212' : '#2a2621';
      ctx.fillRect(0, 0, w, h);
      const rows = 14, cols = 10;
      const rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off + 2, y = r * rh + 2;
          const shade = 68 + Math.floor(Math.random() * 28);
          ctx.fillStyle = bump ? `rgb(${shade + 95},${shade + 95},${shade + 95})` : `rgb(${shade + 12},${shade + 6},${shade - 2})`;
          ctx.beginPath();
          ctx.roundRect(x, y, cw - 4, rh - 4, 5);
          ctx.fill();
        }
      }
      if (!bump) {
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = Math.random() < 0.45 ? 'rgba(42,56,28,0.18)' : 'rgba(130,112,88,0.14)';
          ctx.beginPath();
          ctx.arc(Math.random() * w, Math.random() * h, 14 + Math.random() * 34, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    return {
      map: makeCanvasTex(512, 512, (ctx, w, h) => drawCobble(ctx, w, h, false), 34, 34, true),
      bump: makeCanvasTex(512, 512, (ctx, w, h) => drawCobble(ctx, w, h, true), 34, 34, false),
    };
  }

  // Leafy Natural Oak/Cypress Foliage Texture + Bump
  function createFoliageTextures() {
    const draw = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#1e1e1e' : '#1b2e16';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 520; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        const rx = 5 + Math.random() * 12, ry = 3 + Math.random() * 7;
        const ang = Math.random() * Math.PI;
        if (bump) {
          const b = 80 + Math.floor(Math.random() * 160);
          ctx.fillStyle = `rgb(${b},${b},${b})`;
        } else {
          const g = 52 + Math.floor(Math.random() * 58);
          ctx.fillStyle = `rgb(${Math.floor(g * 0.62)},${g},${Math.floor(g * 0.36)})`;
        }
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    return {
      map: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, false), 2, 2, true),
      bump: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, true), 2, 2, false),
    };
  }

  // Terracotta European Clay Roof Tiles
  function createRoofTextures() {
    const drawRoof = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#202020' : '#6c2e1c';
      ctx.fillRect(0, 0, w, h);
      const rows = 14, cols = 12;
      const rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off, y = r * rh;
          const t = Math.random();
          if (bump) {
            const g = ctx.createLinearGradient(x, y, x, y + rh);
            g.addColorStop(0, '#c8c8c8'); g.addColorStop(1, '#3a3a3a');
            ctx.fillStyle = g;
          } else {
            const rr = 152 + Math.floor(t * 36);
            const gg = 66 + Math.floor(t * 24);
            const bb = 40 + Math.floor(t * 16);
            ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
          }
          ctx.beginPath();
          ctx.roundRect(x + 2, y + 1, cw - 3, rh - 2, [0, 0, 8, 8]);
          ctx.fill();
        }
      }
    };
    return {
      map: makeCanvasTex(256, 256, (ctx, w, h) => drawRoof(ctx, w, h, false), 3, 3, true),
      bump: makeCanvasTex(256, 256, (ctx, w, h) => drawRoof(ctx, w, h, true), 3, 3, false),
    };
  }

  // Medieval Half-Timbered Stucco Facade (Shiganshina Houses)
  function createHouseFacadeTex(tintHex, warmWindows = true) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      // Aged plaster base
      ctx.fillStyle = tintHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(60,46,32,0.06)' : 'rgba(255,250,235,0.07)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 4 + Math.random() * 10);
      }
      // Stone foundation plinth at bottom
      ctx.fillStyle = '#6c665c';
      ctx.fillRect(0, h - 38, w, 38);
      // Dark weathered oak timber framing
      ctx.fillStyle = '#3d2a1d';
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(0, h * 0.5 - 6, w, 12);
      ctx.fillRect(0, h - 44, w, 10);
      [0, w * 0.5 - 6, w - 12].forEach(x => ctx.fillRect(x, 0, 12, h - 36));
      // Diagonal timber braces
      ctx.strokeStyle = '#3d2a1d';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(8, h * 0.5); ctx.lineTo(w * 0.28, 8);
      ctx.moveTo(w - 8, h * 0.5); ctx.lineTo(w * 0.72, 8);
      ctx.stroke();

      // Recessed Medieval Windows
      const winPositions = [[44, 34], [156, 34], [44, 146], [156, 146]];
      winPositions.forEach(([wx, wy], idx) => {
        ctx.fillStyle = '#2d1e14';
        ctx.fillRect(wx - 5, wy - 5, 62, 64);
        const lit = warmWindows && (idx % 3 === 0);
        const wg = ctx.createLinearGradient(wx, wy, wx, wy + 54);
        if (lit) {
          wg.addColorStop(0, '#ffe4a8'); wg.addColorStop(1, '#d97706');
        } else {
          wg.addColorStop(0, '#2a3642'); wg.addColorStop(1, '#121821');
        }
        ctx.fillStyle = wg;
        ctx.fillRect(wx, wy, 52, 54);
        // Mullion crossbars
        ctx.fillStyle = '#3d2a1d';
        ctx.fillRect(wx + 24, wy, 4, 54);
        ctx.fillRect(wx, wy + 25, 52, 4);
      });
    }, 1, 1, true);
  }

  // Organic Titan Skin Texture + Bump & Glistening Striated Colossal Muscle Texture
  function createTitanSkinTex(baseRgb, bump = false) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bump ? '#808080' : `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 750; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        ctx.fillStyle = bump
          ? (Math.random() < 0.5 ? 'rgba(20,20,20,0.14)' : 'rgba(230,230,230,0.14)')
          : (Math.random() < 0.55 ? 'rgba(85,34,24,0.14)' : 'rgba(235,195,168,0.08)');
        ctx.beginPath();
        ctx.ellipse(x, y, 4 + Math.random() * 14, 3 + Math.random() * 8, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = bump ? 'rgba(0,0,0,0.22)' : 'rgba(95,38,28,0.22)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 34; i++) {
        ctx.beginPath();
        const x = Math.random() * w;
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 16, h * 0.35, x - 16, h * 0.7, x, h);
        ctx.stroke();
      }
    }, 2, 2, !bump);
  }

  function createColossalMuscleTex(bump = false) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bump ? '#303030' : '#4a0d0b';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 84; i++) {
        const x = (i / 84) * w;
        if (bump) {
          ctx.strokeStyle = i % 6 === 0 ? '#f0f0f0' : (i % 2 === 0 ? '#b8b8b8' : '#252525');
        } else {
          ctx.strokeStyle = i % 7 === 0 ? 'rgba(218,186,168,0.52)' : (i % 2 === 0 ? '#8c1c17' : '#3a0908');
        }
        ctx.lineWidth = i % 7 === 0 ? 1.9 : 3.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 12, h * 0.33, x - 12, h * 0.66, x, h);
        ctx.stroke();
      }
      if (!bump) {
        // Deep muscular shadow bands
        for (let j = 0; j < 18; j++) {
          ctx.fillStyle = 'rgba(24,4,4,0.22)';
          ctx.fillRect(0, Math.random() * h, w, 4 + Math.random() * 10);
        }
      }
    }, 2, 2, !bump);
  }

  // Soft Radial Steam Cloud Sprite Texture
  function createSteamSpriteTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(255,252,248,0.85)');
    g.addColorStop(0.45, 'rgba(235,232,226,0.42)');
    g.addColorStop(1, 'rgba(220,220,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // =========================================================================
  // 3. THREE.JS SCENE, HDR ENVIRONMENT & REALISTIC LIGHTING
  // =========================================================================
  const canvas = document.getElementById('aotCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.25, 650);

  const pmrem = new THREE.PMREMGenerator(renderer);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0x5c4d3c, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe1b0, 2.75);
  sunLight.position.set(110, 135, 85);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 380;
  sunLight.shadow.camera.left = -150;
  sunLight.shadow.camera.right = 150;
  sunLight.shadow.camera.top = 150;
  sunLight.shadow.camera.bottom = -150;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x7cb8ff, 0.55);
  rimLight.position.set(-90, 60, -110);
  scene.add(rimLight);

  // Sky Dome
  const skyGeo = new THREE.SphereGeometry(480, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  const TOD_PRESETS = {
    golden: {
      top: '#172c52', mid: '#637ea6', horizon: '#eb9b54', sunCol: '#ffdf9e',
      fogCol: 0xb68b67, fogDensity: 0.0044,
      sunHex: 0xffc178, sunInt: 3.1, sunPos: [95, 58, 72],
      hemiSky: 0x9ec0e6, hemiGnd: 0x33261b, hemiInt: 0.44, exp: 1.04,
    },
    overcast: {
      top: '#1f2937', mid: '#4b5563', horizon: '#8894a2', sunCol: '#d6e2f0',
      fogCol: 0x677280, fogDensity: 0.0056,
      sunHex: 0xd0e2f8, sunInt: 1.75, sunPos: [60, 110, 45],
      hemiSky: 0x9eb0c4, hemiGnd: 0x26292e, hemiInt: 0.62, exp: 0.96,
    },
    crimson: {
      top: '#160910', mid: '#6b1c1c', horizon: '#df5b2c', sunCol: '#ff8c4a',
      fogCol: 0x7c2f1f, fogDensity: 0.0048,
      sunHex: 0xff6e38, sunInt: 3.15, sunPos: [-110, 46, 85],
      hemiSky: 0xe68468, hemiGnd: 0x24130f, hemiInt: 0.42, exp: 1.08,
    },
  };

  let curEnvRT = null;
  function applyTimeOfDay(name) {
    const p = TOD_PRESETS[name] || TOD_PRESETS.golden;
    const skyTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, p.top);
      g.addColorStop(0.42, p.mid);
      g.addColorStop(0.56, p.horizon);
      g.addColorStop(1.0, '#2a241f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Realistic wispy clouds
      for (let i = 0; i < 42; i++) {
        const cx = Math.random() * w;
        const cy = h * (0.14 + Math.random() * 0.34);
        const rw = 36 + Math.random() * 90;
        const rh = 7 + Math.random() * 14;
        const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
        cg.addColorStop(0, name === 'crimson' ? 'rgba(255,175,130,0.42)' : 'rgba(255,248,238,0.46)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing Sun Disc
      const sx = w * 0.66, sy = h * (name === 'crimson' ? 0.48 : 0.36);
      const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 52);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.22, p.sunCol);
      sg.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 52, 0, Math.PI * 2);
      ctx.fill();
    }, 1, 1, true);

    skyMat.map = skyTex;
    skyMat.needsUpdate = true;

    scene.fog = new THREE.FogExp2(p.fogCol, p.fogDensity);
    sunLight.color.setHex(p.sunHex);
    sunLight.intensity = p.sunInt;
    sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGnd);
    hemiLight.intensity = p.hemiInt;
    renderer.toneMappingExposure = p.exp;

    // Build glossy PBR environment map from sky dome
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
    if (curEnvRT) curEnvRT.dispose();
    curEnvRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = curEnvRT.texture;
  }
  applyTimeOfDay('golden');

  // =========================================================================
  // 4. SHIGANSHINA DISTRICT & 50-METER WALL MARIA ARCHITECTURE
  // =========================================================================
  const wallTex = createWallTextures();
  const cobbleTex = createCobbleTextures();
  const roofTex = createRoofTextures();
  const steamSpriteTex = createSteamSpriteTex();

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map, bumpMap: wallTex.bump, bumpScale: 0.55, roughness: 0.9, metalness: 0.03, envMapIntensity: 0.35,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex.map, bumpMap: roofTex.bump, bumpScale: 0.42, roughness: 0.82, metalness: 0.05, envMapIntensity: 0.4,
  });
  const darkRoofMat = new THREE.MeshStandardMaterial({
    map: roofTex.map, color: 0x7c5b48, bumpMap: roofTex.bump, bumpScale: 0.38, roughness: 0.86, envMapIntensity: 0.35,
  });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x322117, roughness: 0.9, envMapIntensity: 0.25 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.38, metalness: 0.88, envMapIntensity: 1.2 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.14, metalness: 0.96, envMapIntensity: 1.5 });

  // Ground: Cobblestone Shiganshina City + Surrounding Grass Meadow
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ map: cobbleTex.map, bumpMap: cobbleTex.bump, bumpScale: 0.26, roughness: 0.9, metalness: 0.04, envMapIntensity: 0.32 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Subtle green hills outside the walls
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x455834, roughness: 0.95 });
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const dist = 205 + (i % 3) * 32;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(75 + (i % 4) * 18, 42 + (i % 3) * 18, 9), hillMat);
    hill.position.set(Math.cos(ang) * dist, 12, Math.sin(ang) * dist);
    hill.scale.set(1.6, 1, 1.3);
    scene.add(hill);
  }

  // Collidable / Grappleable structures list
  const buildings = []; // { minX, maxX, minZ, maxZ, roofY }
  const grappleMeshes = []; // Meshes raycastable by ODM hooks

  function registerBoxCollider(cx, cz, w, d, h) {
    buildings.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5, roofY: h });
  }

  // --- WALL MARIA (NORTH / INNER GATE TO DEFEND AT z = -96) ---
  const WALL_Z = -96;
  const WALL_H = 52;
  const wallGroup = new THREE.Group();
  scene.add(wallGroup);

  // Left & Right monolithic wall segments framing the Inner Gate arch
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(116, WALL_H, 16), wallMat);
  leftWall.position.set(-68, WALL_H * 0.5, WALL_Z);
  leftWall.castShadow = true; leftWall.receiveShadow = true;
  wallGroup.add(leftWall); grappleMeshes.push(leftWall);
  registerBoxCollider(-68, WALL_Z, 116, 16, WALL_H);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(116, WALL_H, 16), wallMat);
  rightWall.position.set(68, WALL_H * 0.5, WALL_Z);
  rightWall.castShadow = true; rightWall.receiveShadow = true;
  wallGroup.add(rightWall); grappleMeshes.push(rightWall);
  registerBoxCollider(68, WALL_Z, 116, 16, WALL_H);

  // Top Bridge over the Inner Gate
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(24, WALL_H - 22, 16), wallMat);
  gateTop.position.set(0, 22 + (WALL_H - 22) * 0.5, WALL_Z);
  gateTop.castShadow = true; gateTop.receiveShadow = true;
  wallGroup.add(gateTop); grappleMeshes.push(gateTop);
  registerBoxCollider(0, WALL_Z, 24, 16, WALL_H);

  // Massive Iron-Banded Inner Gate Doors (Titans attack this!)
  const gateDoorMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.78, metalness: 0.25 });
  const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(20, 22, 3.2), gateDoorMat);
  gateDoor.position.set(0, 11, WALL_Z + 5.5);
  gateDoor.castShadow = true; gateDoor.receiveShadow = true;
  wallGroup.add(gateDoor);
  // Iron crossbars on gate
  for (let y = 3; y <= 19; y += 4) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.7, 3.6), ironMat);
    bar.position.set(0, y, WALL_Z + 5.5);
    wallGroup.add(bar);
  }

  // Wall Buttresses, Battlements & Artillery Cannons along top of Wall Maria
  for (let x = -115; x <= 115; x += 22) {
    if (Math.abs(x) > 12) {
      const but = new THREE.Mesh(new THREE.BoxGeometry(4.2, WALL_H, 3.2), wallMat);
      but.position.set(x, WALL_H * 0.5, WALL_Z + 8.6);
      but.castShadow = true; but.receiveShadow = true;
      wallGroup.add(but); grappleMeshes.push(but);
    }
    // Crenellations
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 2.2), wallMat);
    merlon.position.set(x, WALL_H + 1.6, WALL_Z + 6.9);
    wallGroup.add(merlon);
    // Wall-mounted iron cannons
    if (Math.abs(x) % 44 < 22) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 4.8, 12), ironMat);
      barrel.rotation.x = Math.PI * 0.5 + 0.14;
      barrel.position.set(x, WALL_H + 1.4, WALL_Z + 8.5);
      wallGroup.add(barrel);
    }
  }

  // Side Enclosure Walls (East & West District Walls)
  [-118, 118].forEach(wx => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(14, 46, 224), wallMat);
    sw.position.set(wx, 23, 12);
    sw.castShadow = true; sw.receiveShadow = true;
    wallGroup.add(sw); grappleMeshes.push(sw);
    registerBoxCollider(wx, 12, 14, 224, 46);
  });

  // Outer Breached Wall (South at z = +116 — jagged hole where Titans invade!)
  [-68, 68].forEach(bx => {
    const bw = new THREE.Mesh(new THREE.BoxGeometry(102, 50, 14), wallMat);
    bw.position.set(bx, 25, 116);
    bw.castShadow = true; bw.receiveShadow = true;
    wallGroup.add(bw); grappleMeshes.push(bw);
    registerBoxCollider(bx, 116, 102, 14, 50);
  });
  // Rubble boulders around the breach
  for (let i = 0; i < 16; i++) {
    const r = 1.6 + Math.random() * 3.4;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), wallMat);
    rock.position.set((Math.random() < 0.5 ? -1 : 1) * (13 + Math.random() * 14), r * 0.5, 107 + Math.random() * 12);
    rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    rock.castShadow = true; rock.receiveShadow = true;
    scene.add(rock);
  }

  // --- SHIGANSHINA MEDIEVAL HALF-TIMBERED HOUSES ---
  const houseFacMats = [
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#cbbba3', true), roughness: 0.88, envMapIntensity: 0.32 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#c1a889', true), roughness: 0.88, envMapIntensity: 0.32 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#b8b0a3', false), roughness: 0.9, envMapIntensity: 0.3 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#d2c0a8', true), roughness: 0.87, envMapIntensity: 0.32 }),
  ];

  function createShiganshinaHouse(x, z, w, d, h, rotY = 0) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;

    const facMat = houseFacMats[Math.floor(Math.random() * houseFacMats.length)];
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facMat);
    body.position.y = h * 0.5;
    body.castShadow = true; body.receiveShadow = true;
    grp.add(body);
    grappleMeshes.push(body);

    // Pitched Gable Terracotta Roof (4-sided prism / pyramid roof)
    const roofH = Math.min(8.5, Math.max(4.2, Math.min(w, d) * 0.55));
    const rMat = Math.random() < 0.78 ? roofMat : darkRoofMat;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.54, roofH, 4), rMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = h + roofH * 0.5;
    roof.castShadow = true; roof.receiveShadow = true;
    grp.add(roof);
    grappleMeshes.push(roof);

    // Chimney
    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.4, roofH * 0.75, 1.4), wallMat);
    chim.position.set(w * 0.24, h + roofH * 0.52, d * 0.16);
    chim.castShadow = true;
    grp.add(chim);

    scene.add(grp);
    registerBoxCollider(x, z, w, d, h + roofH * 0.32);
  }

  // City Layout: Wide central avenue (x in [-22, 22]) so Titans march clearly, dense houses flanking both sides + cross streets!
  const houseSpots = [
    // West Quarter
    [-34, -64, 15, 13, 15], [-56, -64, 16, 15, 19], [-80, -62, 18, 16, 16],
    [-34, -36, 14, 15, 18], [-58, -34, 17, 15, 22], [-84, -34, 18, 15, 17],
    [-34, -8,  15, 14, 16], [-60, -6,  18, 16, 20], [-86, -6,  16, 16, 23],
    [-34, 22,  14, 15, 21], [-58, 24,  17, 14, 17], [-84, 24,  18, 16, 19],
    [-34, 52,  16, 15, 18], [-60, 54,  18, 15, 22], [-86, 54,  16, 15, 16],
    [-36, 82,  15, 14, 15], [-64, 82,  18, 15, 19], [-90, 82,  16, 15, 17],
    // East Quarter
    [34, -64, 15, 14, 17], [58, -64, 17, 15, 21], [82, -62, 17, 15, 16],
    [34, -36, 15, 14, 19], [58, -34, 16, 15, 17], [84, -34, 18, 16, 22],
    [34, -8,  14, 15, 22], [60, -6,  17, 15, 18], [86, -6,  16, 15, 20],
    [34, 22,  15, 14, 17], [58, 24,  18, 16, 23], [84, 24,  16, 15, 18],
    [34, 52,  15, 15, 20], [60, 54,  17, 15, 17], [86, 54,  17, 15, 21],
    [36, 82,  15, 14, 16], [64, 82,  18, 15, 19], [90, 82,  16, 15, 16],
  ];
  houseSpots.forEach(([x, z, w, d, h]) => createShiganshinaHouse(x, z, w, d, h, 0));

  // Tall Shiganshina Bell Tower (High-altitude ODM anchor on East Plaza edge)
  const towerGrp = new THREE.Group();
  towerGrp.position.set(27, 0, -22);
  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(9, 32, 9), wallMat);
  towerBase.position.y = 16; towerBase.castShadow = true; towerBase.receiveShadow = true;
  towerGrp.add(towerBase); grappleMeshes.push(towerBase);
  const towerSpire = new THREE.Mesh(new THREE.ConeGeometry(6.8, 14, 4), roofMat);
  towerSpire.rotation.y = Math.PI * 0.25;
  towerSpire.position.y = 39; towerSpire.castShadow = true;
  towerGrp.add(towerSpire); grappleMeshes.push(towerSpire);
  // Clock Face
  const clockDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.4, 20), new THREE.MeshStandardMaterial({ color: 0xf4ebd9, roughness: 0.5 }));
  clockDisc.rotation.z = Math.PI * 0.5;
  clockDisc.position.set(-4.6, 26, 0);
  towerGrp.add(clockDisc);
  scene.add(towerGrp);
  registerBoxCollider(27, -22, 9, 9, 34);

  // Realistic Leafy Cypress & Oak Trees + Medieval Street Lanterns lining the avenues
  const foliageTex = createFoliageTextures();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b281a, roughness: 0.96, envMapIntensity: 0.2 });
  const leafMat = new THREE.MeshStandardMaterial({ map: foliageTex.map, bumpMap: foliageTex.bump, bumpScale: 0.45, roughness: 0.92, envMapIntensity: 0.24 });
  const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });
  const treeCoords = [
    [-21, -72], [21, -72], [-21, -46], [21, -46], [-21, -18], [21, -18],
    [-21, 12], [21, 12], [-21, 40], [21, 40], [-21, 68], [21, 68],
    [-46, -20], [46, -20], [-46, 38], [46, 38], [-72, 10], [72, 10],
  ];
  treeCoords.forEach(([tx, tz], idx) => {
    const t = new THREE.Group();
    t.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.72, 7.6, 8), barkMat);
    trunk.position.y = 3.8; trunk.castShadow = true;
    t.add(trunk); grappleMeshes.push(trunk);
    // Natural multi-clump leafy canopy
    const puffs = [[0, 8.6, 0, 3.1], [-1.7, 7.7, 0.9, 2.2], [1.6, 7.9, -0.8, 2.3], [0.5, 10.6, 0.4, 2.1], [-0.9, 9.8, -1.1, 1.9]];
    puffs.forEach(([px, py, pz, r]) => {
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
      cr.position.set(px, py, pz);
      cr.scale.set(1.1, 0.88, 1.05);
      cr.rotation.set(px, py, pz);
      cr.castShadow = true; cr.receiveShadow = true;
      t.add(cr); grappleMeshes.push(cr);
    });
    scene.add(t);

    // Wrought-iron Shiganshina street lantern near avenue trees
    if (idx < 12 && idx % 2 === 0) {
      const lp = new THREE.Group();
      lp.position.set(tx > 0 ? tx - 3.6 : tx + 3.6, 0, tz + 6);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 6.2, 8), ironMat);
      pole.position.y = 3.1; pole.castShadow = true; lp.add(pole);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.45), lanternGlowMat);
      bulb.position.y = 6.35; lp.add(bulb);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 4), ironMat);
      cap.position.y = 6.85; lp.add(cap);
      scene.add(lp);
    }
  });

  // Survey Corps Supply Stations (Refill ODM Gas & Blade Sets!)
  const supplyStations = [
    new THREE.Vector3(0, 0, -78),
    new THREE.Vector3(-34, 18.2, -36),
    new THREE.Vector3(34, 24.4, -8),
    new THREE.Vector3(0, 0, 14),
  ];
  const supplyRings = [];
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.65, metalness: 0.25 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22d38a, transparent: true, opacity: 0.72 });
  supplyStations.forEach(pos => {
    const g = new THREE.Group();
    g.position.copy(pos);
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.8), crateMat);
    box.position.y = 0.7; box.castShadow = true;
    g.add(box);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 10, 32), beaconMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 0.35;
    g.add(ring);
    supplyRings.push(ring);
    scene.add(g);
  });

  // =========================================================================
  // 5. STEAM, BLOOD MIST & STEEL SPARK PARTICLE SYSTEM
  // =========================================================================
  const particles = [];
  const sparkGeo = new THREE.BoxGeometry(0.18, 0.18, 0.8);

  function spawnSteam(pos, count = 6, spread = 2.2, scale = 4.2, rise = 5.5, colorHex = 0xf4f1ec, lifeSec = 1.6) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: steamSpriteTex, color: colorHex, transparent: true, opacity: 0.72, depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(
        pos.x + (Math.random() - 0.5) * spread,
        pos.y + (Math.random() - 0.5) * spread * 0.7,
        pos.z + (Math.random() - 0.5) * spread
      );
      const s = scale * (0.7 + Math.random() * 0.7);
      sp.scale.set(s, s, 1);
      scene.add(sp);
      particles.push({
        mesh: sp, isSprite: true,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.5, rise * (0.65 + Math.random() * 0.65), (Math.random() - 0.5) * 3.5),
        life: lifeSec * (0.75 + Math.random() * 0.5),
        maxLife: lifeSec,
        grow: 3.4,
      });
    }
  }

  function spawnSparks(pos, count = 14, colorHex = 0xffe49c) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.copy(pos);
      const vel = new THREE.Vector3((Math.random() - 0.5) * 28, (Math.random() - 0.2) * 22, (Math.random() - 0.5) * 28);
      m.lookAt(pos.clone().add(vel));
      scene.add(m);
      particles.push({ mesh: m, isSprite: false, vel, life: 0.36 + Math.random() * 0.2, maxLife: 0.5, grow: 0, gravity: 32 });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        if (p.isSprite) p.mesh.material.dispose();
        particles.splice(i, 1);
        continue;
      }
      if (p.gravity) p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const frac = Math.max(0, p.life / p.maxLife);
      if (p.isSprite) {
        p.mesh.material.opacity = frac * 0.68;
        const sc = p.mesh.scale.x + p.grow * dt;
        p.mesh.scale.set(sc, sc, 1);
      } else {
        p.mesh.scale.setScalar(frac);
      }
    }
  }

  // Ambient drifting dust & sunlight motes across Shiganshina
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 200;
    dustPos[i * 3 + 1] = 2 + Math.random() * 52;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 200;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff0d4, size: 0.55, transparent: true, opacity: 0.45 }));
  scene.add(dustPts);

  // =========================================================================
  // 6. REALISTIC SCULPTED 3D TITAN BUILDER (PURE / ABNORMAL / COLOSSAL BOSS)
  // =========================================================================
  const skinBumpTex = createTitanSkinTex([128, 128, 128], true);
  const titanSkinMats = [
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([184, 134, 106]), bumpMap: skinBumpTex, bumpScale: 0.24, roughness: 0.66, metalness: 0.02, envMapIntensity: 0.26 }),
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([168, 120, 96]), bumpMap: skinBumpTex, bumpScale: 0.26, roughness: 0.7, metalness: 0.02, envMapIntensity: 0.24 }),
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([196, 146, 118]), bumpMap: skinBumpTex, bumpScale: 0.22, roughness: 0.64, metalness: 0.02, envMapIntensity: 0.28 }),
  ];
  const colossalMat = new THREE.MeshStandardMaterial({
    map: createColossalMuscleTex(false),
    bumpMap: createColossalMuscleTex(true),
    bumpScale: 0.52,
    roughness: 0.42,
    metalness: 0.08,
    envMapIntensity: 0.48,
  });
  const boneArmorMat = new THREE.MeshStandardMaterial({ color: 0xc9b99e, roughness: 0.62, metalness: 0.06, envMapIntensity: 0.3 });
  const hairMats = [
    new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.94, envMapIntensity: 0.15 }),
    new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.92, envMapIntensity: 0.18 }),
    new THREE.MeshStandardMaterial({ color: 0x7c5e35, roughness: 0.92, envMapIntensity: 0.2 }),
  ];
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.38, envMapIntensity: 0.4 });
  const darkSocketMat = new THREE.MeshStandardMaterial({ color: 0x140808, roughness: 0.95, envMapIntensity: 0.05 });
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xf7e6c4 });
  const napeGlowMat = new THREE.MeshStandardMaterial({ color: 0x7c1515, emissive: 0x6b1010, emissiveIntensity: 0.5, roughness: 0.55 });

  const titans = [];
  const titanHitMeshes = [];

  function spawnTitan(type = 'pure', x = 0, z = 96) {
    const isBoss = type === 'colossal';
    const isAbnormal = type === 'abnormal';
    const scale = isBoss ? 2.65 : (isAbnormal ? 0.94 : (0.98 + Math.random() * 0.3));
    const baseHeight = 13.5 * scale;

    const root = new THREE.Group();
    root.position.set(x, 0, z);
    const bodyMat = isBoss ? colossalMat : titanSkinMats[Math.floor(Math.random() * titanSkinMats.length)];

    // Articulated organic anatomical rig
    const pelvis = new THREE.Group();
    pelvis.position.y = 6.2 * scale;
    root.add(pelvis);

    const hipMesh = new THREE.Mesh(new THREE.SphereGeometry(1.42 * scale, 16, 14), bodyMat);
    hipMesh.scale.set(1.16, 0.88, 0.84);
    hipMesh.castShadow = true; hipMesh.receiveShadow = true;
    pelvis.add(hipMesh);

    // Sculpted Muscular Torso (Waist, Ribcage, Pectorals, Trapezius Collar)
    const torso = new THREE.Group();
    torso.position.y = 0.72 * scale;
    pelvis.add(torso);

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(1.46 * scale, 1.18 * scale, 2.5 * scale, 16), bodyMat);
    abdomen.position.y = 1.1 * scale;
    abdomen.scale.set(1.06, 1, 0.8);
    abdomen.castShadow = true; abdomen.receiveShadow = true;
    torso.add(abdomen);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.88 * scale, 18, 16), bodyMat);
    chest.scale.set(1.26, 1.08, 0.82);
    chest.position.y = 3.05 * scale;
    chest.castShadow = true; chest.receiveShadow = true;
    torso.add(chest);

    // Sculpted pectoral ridges & trapezius shoulder slope (blends shoulders seamlessly into neck!)
    [-0.78, 0.78].forEach(px => {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.95 * scale, 12, 10), bodyMat);
      pec.scale.set(1.05, 0.72, 0.65);
      pec.position.set(px * scale, 3.35 * scale, 1.02 * scale);
      torso.add(pec);
    });
    const traps = new THREE.Mesh(new THREE.ConeGeometry(2.1 * scale, 1.95 * scale, 14), bodyMat);
    traps.scale.set(1.12, 1, 0.62);
    traps.position.set(0, 4.35 * scale, -0.05 * scale);
    traps.castShadow = true;
    torso.add(traps);

    if (isBoss) {
      // Exposed bone sternum & curved ribcage plates on Colossal Titan
      const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 2.4 * scale, 0.35 * scale), boneArmorMat);
      sternum.position.set(0, 3.1 * scale, 1.48 * scale);
      torso.add(sternum);
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry((1.72 - i * 0.14) * scale, 0.13 * scale, 8, 18, Math.PI * 1.1), boneArmorMat);
        rib.position.set(0, (3.65 - i * 0.52) * scale, 0.16 * scale);
        rib.rotation.x = Math.PI * 0.5;
        rib.rotation.z = -Math.PI * 0.05;
        torso.add(rib);
      }
    }

    // Neck & Nape Weakpoint (local -Z is BACK of neck!)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.88 * scale, 1.35 * scale, 14), bodyMat);
    neck.position.set(0, 5.0 * scale, 0.08 * scale);
    neck.castShadow = true;
    torso.add(neck);

    const napeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18 * scale, 1.12 * scale, 0.55 * scale), napeGlowMat);
    napeMesh.position.set(0, 5.0 * scale, -0.56 * scale);
    torso.add(napeMesh);

    // Realistic Menacing Sculpted Titan Head (Cranium, Brow Ridge, Cheekbones, Jaw & Snarling Teeth)
    const head = new THREE.Group();
    head.position.set(0, 6.0 * scale, 0.22 * scale);
    torso.add(head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.06 * scale, 18, 16), bodyMat);
    cranium.scale.set(0.86, 1.08, 0.98);
    cranium.position.y = 0.18 * scale;
    cranium.castShadow = true;
    head.add(cranium);

    // Strong angular lower jaw & chin
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * scale, 0.54 * scale, 0.92 * scale, 12), bodyMat);
    jaw.scale.set(0.92, 1, 0.96);
    jaw.position.set(0, -0.44 * scale, 0.18 * scale);
    jaw.castShadow = true;
    head.add(jaw);

    // Heavy furrowed brow ridge casting shadow over eyes
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.26 * scale, 0.24 * scale, 0.42 * scale), isBoss ? boneArmorMat : bodyMat);
    brow.position.set(0, 0.34 * scale, 0.86 * scale);
    brow.rotation.x = 0.18;
    head.add(brow);

    // Deep sunken eye sockets & piercing small eyes
    [-0.34, 0.34].forEach(ex => {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 10, 10), darkSocketMat);
      sock.scale.set(1.15, 0.78, 0.75);
      sock.position.set(ex * scale, 0.14 * scale, 0.88 * scale);
      head.add(sock);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 8, 8), eyeGlowMat);
      eye.position.set(ex * scale, 0.14 * scale, 1.03 * scale);
      head.add(eye);
    });

    // Sculpted nose bridge
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 0.52 * scale, 6), bodyMat);
    nose.position.set(0, -0.04 * scale, 1.06 * scale);
    nose.rotation.x = 0.22;
    head.add(nose);

    // Snarling anatomical mouth + upper & lower individual teeth arches
    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.98 * scale, 0.34 * scale, 0.44 * scale), darkSocketMat);
    mouthCavity.position.set(0, -0.46 * scale, 0.84 * scale);
    head.add(mouthCavity);
    for (let ti = -3; ti <= 3; ti++) {
      const toothUp = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.13 * scale, 0.14 * scale), teethMat);
      toothUp.position.set(ti * 0.13 * scale, -0.36 * scale, 1.02 * scale - Math.abs(ti) * 0.02 * scale);
      head.add(toothUp);
      const toothLo = toothUp.clone();
      toothLo.position.y = -0.54 * scale;
      head.add(toothLo);
    }

    if (!isBoss) {
      // Shaggy dark/brown/blonde Titan hair strands
      const hMat = hairMats[Math.floor(Math.random() * hairMats.length)];
      const hair = new THREE.Mesh(new THREE.SphereGeometry(1.12 * scale, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hMat);
      hair.position.set(0, 0.24 * scale, -0.08 * scale);
      hair.scale.set(0.92, 1.06, 1.06);
      head.add(hair);
      // Hanging hair locks along sides/back
      for (let hi = 0; hi < 7; hi++) {
        const a = Math.PI * 0.55 + (hi / 6) * Math.PI * 1.9;
        const lock = new THREE.Mesh(new THREE.ConeGeometry(0.28 * scale, 1.25 * scale, 6), hMat);
        lock.position.set(Math.sin(a) * 0.88 * scale, -0.18 * scale, Math.cos(a) * 0.82 * scale);
        lock.rotation.x = Math.PI;
        head.add(lock);
      }
    }

    // Tapered Muscular Arms (seamless deltoid, bicep, forearm & articulated palm)
    function buildArm(side) {
      const sh = new THREE.Group();
      sh.position.set(side * 2.15 * scale, 3.8 * scale, 0);
      torso.add(sh);
      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.84 * scale, 12, 12), bodyMat);
      deltoid.scale.set(0.92, 1.15, 0.92);
      sh.add(deltoid);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.44 * scale, 3.15 * scale, 12), bodyMat);
      upper.position.y = -1.55 * scale; upper.castShadow = true;
      sh.add(upper);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.45 * scale, 10, 10), bodyMat);
      elbow.position.y = -3.1 * scale; sh.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.32 * scale, 3.05 * scale, 12), bodyMat);
      fore.position.set(0, -4.45 * scale, 0.34 * scale); fore.rotation.x = -0.22; fore.castShadow = true;
      sh.add(fore);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.46 * scale, 0.82 * scale, 0.58 * scale), bodyMat);
      hand.position.set(0, -6.0 * scale, 0.68 * scale);
      sh.add(hand);
      return sh;
    }
    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // Tapered Muscular Legs (quadriceps, kneecap, calf & foot)
    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.9 * scale, 0, 0);
      pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.82 * scale, 0.56 * scale, 3.35 * scale, 14), bodyMat);
      thigh.position.y = -1.65 * scale; thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.55 * scale, 10, 10), bodyMat);
      knee.position.set(0, -3.28 * scale, 0.08 * scale); hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * scale, 0.36 * scale, 3.1 * scale, 14), bodyMat);
      shin.position.y = -4.7 * scale; shin.castShadow = true;
      hip.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.86 * scale, 0.48 * scale, 1.88 * scale), bodyMat);
      foot.position.set(0, -6.02 * scale, 0.42 * scale); foot.castShadow = true;
      hip.add(foot);
      return hip;
    }
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    // Face toward Wall Maria (-Z)
    root.rotation.y = Math.PI;
    scene.add(root);
    root.updateMatrixWorld(true);

    const titan = {
      id: Math.random().toString(36).slice(2),
      type,
      name: isBoss ? 'COLOSSAL TITAN' : isAbnormal ? 'ABNORMAL TITAN' : `${Math.round(baseHeight)}M TITAN`,
      root, pelvis, torso, head, napeMesh, leftArm, rightArm, leftLeg, rightLeg,
      scale,
      height: baseHeight,
      hp: isBoss ? 300 : (isAbnormal ? 100 : 100),
      maxHp: isBoss ? 300 : 100,
      speed: isBoss ? 4.4 : (isAbnormal ? 10.6 : (5.8 + Math.random() * 1.8)),
      phase: Math.random() * Math.PI * 2,
      stompCd: 0,
      staggerT: 0,
      attackCd: 0,
      swipeT: 0,
      steamT: 0,
      dying: false,
      deathT: 0,
      hitBoxMeshes: [chest, abdomen, cranium, napeMesh],
    };

    titan.hitBoxMeshes.forEach(m => { m.userData.titan = titan; titanHitMeshes.push(m); });
    titans.push(titan);

    // Dramatic entrance steam cloud!
    spawnSteam(new THREE.Vector3(x, baseHeight * 0.5, z), isBoss ? 24 : 10, 5 * scale, 6 * scale, 6, 0xf2ebe2, 2.2);
    if (isBoss) audio.roar();
    return titan;
  }

  function getTitanNapePos(t, out = new THREE.Vector3()) {
    t.napeMesh.getWorldPosition(out);
    return out;
  }

  // =========================================================================
  // 7. EREN YEAGER (HUMAN SCOUT + ODM GEAR) & 15-METER ATTACK TITAN FORM
  // =========================================================================
  const scout = new THREE.Group();
  scene.add(scout);

  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x1a4735, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.35 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x7b5434, roughness: 0.82, envMapIntensity: 0.3 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x61665e, roughness: 0.88 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.88, envMapIntensity: 0.3 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b1b11, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca988, roughness: 0.65, envMapIntensity: 0.25 });
  const erenHairMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.86, envMapIntensity: 0.2 });
  const erenEyeMat = new THREE.MeshBasicMaterial({ color: 0x22e39a });
  const keyGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.25, metalness: 0.9, envMapIntensity: 1.5 });

  // Eren's Torso (Olive-Grey Undershirt + Cropped Survey Corps Leather Jacket + Harness + Basement Key!)
  const scShirt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.32), shirtMat);
  scShirt.position.y = 1.24; scShirt.castShadow = true;
  scout.add(scShirt);
  const scTorso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.38), jacketMat);
  scTorso.position.y = 1.34; scTorso.castShadow = true;
  scout.add(scTorso);
  // Leather cross harness straps
  [-0.18, 0.18].forEach(sx => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.41), strapMat);
    strap.position.set(sx, 1.24, 0);
    scout.add(strap);
  });
  // Eren's Iconic Golden Basement Key Necklace!
  const basementKey = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.22, 8), keyGoldMat);
  basementKey.position.set(0, 1.32, -0.2);
  scout.add(basementKey);

  // Eren's Sculpted Head, Emerald Eyes & Signature Messy Parted Chestnut-Brown Hair!
  const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), skinMat);
  scHead.position.y = 1.84; scHead.castShadow = true;
  scout.add(scHead);
  [-0.085, 0.085].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), erenEyeMat);
    eye.position.set(ex, 1.84, -0.22);
    scout.add(eye);
  });
  const scHair = new THREE.Mesh(new THREE.SphereGeometry(0.268, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), erenHairMat);
  scHair.position.set(0, 1.87, 0.02);
  scout.add(scHair);
  // Eren's iconic parted messy forehead bangs & shaggy back locks
  [[-0.11, 1.9, -0.22, 0.35], [0.11, 1.9, -0.22, -0.35], [-0.18, 1.78, -0.1, 0.22], [0.18, 1.78, -0.1, -0.22], [0, 1.76, 0.23, 0], [-0.12, 1.76, 0.21, 0.18], [0.12, 1.76, 0.21, -0.18]].forEach(([hx, hy, hz, rz]) => {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), erenHairMat);
    bang.position.set(hx, hy, hz);
    bang.rotation.x = Math.PI;
    bang.rotation.z = rz;
    scout.add(bang);
  });

  const scLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.86, 8), pantsMat);
  scLegL.position.set(-0.16, 0.45, 0); scLegL.castShadow = true;
  scout.add(scLegL);
  const scLegR = scLegL.clone(); scLegR.position.x = 0.16; scout.add(scLegR);

  const scBootL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.38, 8), bootMat);
  scBootL.position.set(-0.16, 0.2, 0.02); scout.add(scBootL);
  const scBootR = scBootL.clone(); scBootR.position.x = 0.16; scout.add(scBootR);

  // Hip-mounted Brushed Steel ODM Scabbards & Gas Cylinders
  [-0.4, 0.4].forEach(sx => {
    const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.96), steelMat);
    scabbard.position.set(sx, 0.94, 0.08);
    scabbard.rotation.x = 0.28;
    scout.add(scabbard);
    const gasTank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.68, 10), steelMat);
    gasTank.rotation.x = Math.PI * 0.5 + 0.28;
    gasTank.position.set(sx * 1.08, 1.04, 0.12);
    scout.add(gasTank);
  });

  // Fluttering Survey Corps Green Cloak (multi-segment for dynamic wind billow)
  const cloakPivot = new THREE.Group();
  cloakPivot.position.set(0, 1.58, 0.18);
  scout.add(cloakPivot);
  const cloakUpper = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.62), cloakMat);
  cloakUpper.position.set(0, -0.31, 0.04);
  cloakPivot.add(cloakUpper);
  // Wings of Freedom emblem patch on back of cloak
  const wingsEmblem = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), new THREE.MeshBasicMaterial({ color: 0xe2eef8, side: THREE.DoubleSide }));
  wingsEmblem.position.set(0, -0.3, 0.055);
  cloakPivot.add(wingsEmblem);
  const cloakLowerPivot = new THREE.Group();
  cloakLowerPivot.position.set(0, -0.6, 0.04);
  cloakPivot.add(cloakLowerPivot);
  const cloakLower = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.56), cloakMat);
  cloakLower.position.set(0, -0.28, 0);
  cloakLowerPivot.add(cloakLower);

  // Twin Ultrahard Steel Blades in Left & Right Hands
  const bladeGrpL = new THREE.Group(); bladeGrpL.position.set(-0.46, 1.18, -0.22); scout.add(bladeGrpL);
  const bladeGrpR = new THREE.Group(); bladeGrpR.position.set(0.46, 1.18, -0.22); scout.add(bladeGrpR);
  [bladeGrpL, bladeGrpR].forEach(bg => {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 8), ironMat);
    hilt.rotation.x = Math.PI * 0.5;
    bg.add(hilt);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 1.25), steelMat);
    blade.position.z = -0.68;
    bg.add(blade);
  });

  // 360° Spin-Slash Steel Ring Effect
  const slashRingMat = new THREE.MeshBasicMaterial({ color: 0xdff7ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const slashRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 3.3, 32), slashRingMat);
  slashRing.rotation.x = Math.PI * 0.5;
  slashRing.position.y = 1.2;
  scout.add(slashRing);

  // --- PLAYABLE 15-METER EREN YEAGER ATTACK TITAN RIG ---
  const attackTitan = new THREE.Group();
  attackTitan.visible = false;
  scene.add(attackTitan);

  const atSkinMat = new THREE.MeshStandardMaterial({
    map: createTitanSkinTex([186, 136, 108]),
    bumpMap: skinBumpTex,
    bumpScale: 0.3,
    roughness: 0.62,
    metalness: 0.03,
    envMapIntensity: 0.28,
  });
  const atHairMat = new THREE.MeshStandardMaterial({ color: 0x1b1411, roughness: 0.9, envMapIntensity: 0.16 });
  const atEyeMat = new THREE.MeshBasicMaterial({ color: 0x22ff99 });
  const atHardMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.75, roughness: 0.18, metalness: 0.35,
  });

  const AT_S = 1.12; // ~15-meter lean muscular Attack Titan!
  // Note: player faces local -Z (matching Scout forward), so Attack Titan faces local -Z too!
  const atPelvis = new THREE.Group();
  atPelvis.position.y = 6.2 * AT_S;
  attackTitan.add(atPelvis);

  const atHip = new THREE.Mesh(new THREE.SphereGeometry(1.32 * AT_S, 14, 12), atSkinMat);
  atHip.scale.set(1.08, 0.85, 0.82); atHip.castShadow = true;
  atPelvis.add(atHip);

  const atTorso = new THREE.Group();
  atTorso.position.y = 0.75 * AT_S;
  atPelvis.add(atTorso);

  const atAbs = new THREE.Mesh(new THREE.CylinderGeometry(1.42 * AT_S, 1.06 * AT_S, 2.55 * AT_S, 16), atSkinMat);
  atAbs.position.y = 1.15 * AT_S; atAbs.scale.set(1.06, 1, 0.78); atAbs.castShadow = true;
  atTorso.add(atAbs);
  const atChest = new THREE.Mesh(new THREE.SphereGeometry(1.86 * AT_S, 18, 16), atSkinMat);
  atChest.scale.set(1.24, 1.08, 0.8); atChest.position.y = 3.15 * AT_S; atChest.castShadow = true;
  atTorso.add(atChest);
  [-0.78, 0.78].forEach(px => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.95 * AT_S, 12, 10), atSkinMat);
    pec.scale.set(1.06, 0.72, 0.65); pec.position.set(px * AT_S, 3.4 * AT_S, -0.95 * AT_S);
    atTorso.add(pec);
  });
  const atTraps = new THREE.Mesh(new THREE.ConeGeometry(2.05 * AT_S, 1.9 * AT_S, 14), atSkinMat);
  atTraps.scale.set(1.12, 1, 0.62); atTraps.position.set(0, 4.35 * AT_S, 0.05 * AT_S);
  atTorso.add(atTraps);
  const atNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * AT_S, 0.84 * AT_S, 1.3 * AT_S, 12), atSkinMat);
  atNeck.position.set(0, 4.95 * AT_S, -0.05 * AT_S); atTorso.add(atNeck);

  // Attack Titan Head (fierce emerald eyes, pointed ears, jagged jaw, shaggy dark mane!)
  const atHead = new THREE.Group();
  atHead.position.set(0, 5.95 * AT_S, -0.18 * AT_S);
  atTorso.add(atHead);
  const atCranium = new THREE.Mesh(new THREE.SphereGeometry(1.04 * AT_S, 16, 14), atSkinMat);
  atCranium.scale.set(0.86, 1.08, 0.98); atCranium.position.y = 0.16 * AT_S; atCranium.castShadow = true;
  atHead.add(atCranium);
  const atJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.74 * AT_S, 0.52 * AT_S, 0.9 * AT_S, 12), atSkinMat);
  atJaw.position.set(0, -0.42 * AT_S, -0.18 * AT_S); atHead.add(atJaw);
  // Pointed Attack Titan ears
  [-0.95, 0.95].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2 * AT_S, 0.68 * AT_S, 6), atSkinMat);
    ear.position.set(ex * AT_S, 0.12 * AT_S, 0.05 * AT_S);
    ear.rotation.z = ex > 0 ? -1.15 : 1.15;
    atHead.add(ear);
  });
  // Glowing fierce emerald eyes + jagged exposed fang grin (facing -Z)
  [-0.32, 0.32].forEach(ex => {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.22 * AT_S, 10, 10), darkSocketMat);
    sock.position.set(ex * AT_S, 0.14 * AT_S, -0.88 * AT_S); atHead.add(sock);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095 * AT_S, 8, 8), atEyeMat);
    eye.position.set(ex * AT_S, 0.14 * AT_S, -1.03 * AT_S); atHead.add(eye);
  });
  const atMouth = new THREE.Mesh(new THREE.BoxGeometry(1.06 * AT_S, 0.32 * AT_S, 0.4 * AT_S), darkSocketMat);
  atMouth.position.set(0, -0.46 * AT_S, -0.84 * AT_S); atHead.add(atMouth);
  for (let ti = -3; ti <= 3; ti++) {
    const tUp = new THREE.Mesh(new THREE.BoxGeometry(0.11 * AT_S, 0.14 * AT_S, 0.14 * AT_S), teethMat);
    tUp.position.set(ti * 0.14 * AT_S, -0.36 * AT_S, -1.0 * AT_S); atHead.add(tUp);
  }
  // Shaggy wild dark Attack Titan hair mane
  const atHairCap = new THREE.Mesh(new THREE.SphereGeometry(1.12 * AT_S, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), atHairMat);
  atHairCap.position.set(0, 0.22 * AT_S, 0.08 * AT_S); atHairCap.scale.set(0.95, 1.08, 1.08);
  atHead.add(atHairCap);
  for (let hi = 0; hi < 10; hi++) {
    const ang = (hi / 10) * Math.PI * 2;
    const lock = new THREE.Mesh(new THREE.ConeGeometry(0.32 * AT_S, 1.65 * AT_S, 6), atHairMat);
    lock.position.set(Math.sin(ang) * 0.9 * AT_S, -0.25 * AT_S, Math.cos(ang) * 0.9 * AT_S);
    lock.rotation.x = Math.PI + (Math.cos(ang) > 0 ? 0.25 : -0.1);
    atHead.add(lock);
  }

  // Attack Titan Muscular Arms with Crystal-Hardened Fists!
  const atFists = [];
  function buildAtArm(side) {
    const sh = new THREE.Group();
    sh.position.set(side * 2.1 * AT_S, 3.85 * AT_S, 0);
    atTorso.add(sh);
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.84 * AT_S, 12, 12), atSkinMat);
    sh.add(deltoid);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * AT_S, 0.46 * AT_S, 3.1 * AT_S, 12), atSkinMat);
    upper.position.y = -1.55 * AT_S; upper.castShadow = true; sh.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * AT_S, 0.36 * AT_S, 3.0 * AT_S, 12), atSkinMat);
    fore.position.set(0, -4.35 * AT_S, -0.35 * AT_S); fore.rotation.x = 0.25; fore.castShadow = true; sh.add(fore);
    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.74 * AT_S, 0), atSkinMat.clone());
    fist.position.set(0, -5.85 * AT_S, -0.7 * AT_S); fist.castShadow = true;
    sh.add(fist);
    atFists.push(fist);
    return sh;
  }
  const atArmL = buildAtArm(-1);
  const atArmR = buildAtArm(1);

  function buildAtLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.88 * AT_S, 0, 0);
    atPelvis.add(hip);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.82 * AT_S, 0.56 * AT_S, 3.35 * AT_S, 14), atSkinMat);
    thigh.position.y = -1.65 * AT_S; thigh.castShadow = true; hip.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * AT_S, 0.38 * AT_S, 3.1 * AT_S, 14), atSkinMat);
    shin.position.y = -4.7 * AT_S; shin.castShadow = true; hip.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.9 * AT_S, 0.5 * AT_S, 1.9 * AT_S), atSkinMat);
    foot.position.set(0, -6.0 * AT_S, -0.4 * AT_S); foot.castShadow = true; hip.add(foot);
    return hip;
  }
  const atLegL = buildAtLeg(-1);
  const atLegR = buildAtLeg(1);

  // Golden Lightning Bolt Transformation FX & Shockwave Ring!
  const lightningGrp = new THREE.Group();
  lightningGrp.visible = false;
  scene.add(lightningGrp);
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const boltCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffce8, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  let prevX = 0, prevZ = 0;
  for (let i = 0; i < 8; i++) {
    const nextX = i === 7 ? 0 : (i % 2 === 0 ? 1 : -1) * (1.2 + Math.random() * 1.4);
    const nextZ = i === 7 ? 0 : (Math.random() - 0.5) * 1.6;
    const pA = new THREE.Vector3(prevX, i * 13, prevZ);
    const pB = new THREE.Vector3(nextX, (i + 1) * 13, nextZ);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const len = pA.distanceTo(pB);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, len, 8), boltMat);
    glow.position.copy(mid); glow.quaternion.copy(q); lightningGrp.add(glow);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, len, 6), boltCoreMat);
    core.position.copy(mid); core.quaternion.copy(q); lightningGrp.add(core);
    prevX = nextX; prevZ = nextZ;
  }
  const shockRingMat = new THREE.MeshBasicMaterial({ color: 0xffdf70, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 4.2, 32), shockRingMat);
  shockRing.rotation.x = -Math.PI * 0.5;
  shockRing.position.y = 0.6;
  lightningGrp.add(shockRing);
  const boltLight = new THREE.PointLight(0xffd659, 0, 120);
  boltLight.position.y = 14;
  lightningGrp.add(boltLight);
  let lightningT = 0;

  // ODM Grapple 3D Gleaming Steel Cables (actual 3D cylinders so they visibly gleam like the movie!)
  const cableMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff });
  const cableGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 6);
  function makeCableMesh() {
    const m = new THREE.Mesh(cableGeo, cableMat);
    m.visible = false;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  }
  const cableLineL = makeCableMesh();
  const cableLineR = makeCableMesh();

  function positionCable(mesh, startPt, endPt) {
    const diff = tmpV1.copy(endPt).sub(startPt);
    const len = diff.length();
    if (len < 0.05) { mesh.visible = false; return; }
    mesh.visible = true;
    mesh.position.copy(startPt).addScaledVector(diff, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.divideScalar(len));
  }

  const anchorRingMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide });
  const anchorRingL = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.9, 16), anchorRingMat);
  const anchorRingR = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.9, 16), anchorRingMat);
  anchorRingL.visible = false; anchorRingR.visible = false;
  scene.add(anchorRingL); scene.add(anchorRingR);

  // =========================================================================
  // 8. GAME STATE, ODM PHYSICS & COMBAT ENGINE
  // =========================================================================
  const player = {
    pos: new THREE.Vector3(0, 19, -58),
    vel: new THREE.Vector3(),
    yaw: Math.PI, // looking south down central avenue (+Z) toward invading Titans
    pitch: -0.08,
    onGround: false,
    gas: 100,
    bladeDur: 100,
    bladeSets: 4,
    slashT: 0,
    slashCd: 0,
    slashHitIds: new Set(),
    invulnT: 0,
    hookL: null, // { point: Vector3, titan: titan|null, localOff: Vector3 }
    hookR: null,
    // Eren Yeager — Attack Titan Shifter State!
    isTitan: false,
    shiftGauge: 100, // Starts at 100% READY so player can transform with F anytime!
    punchT: 0,
    punchCd: 0,
    punchSide: 1,
    punchHitIds: new Set(),
    stompCd: 0,
    titanPhase: 0,
    titanStepCd: 0,
  };

  let mode = 'title'; // 'title' | 'defense' | 'free' | 'over'
  let camMode = '3rd'; // '3rd' | '1st'
  let wave = 1;
  let score = 0;
  let kills = 0;
  let combo = 0;
  let comboTimer = 0;
  let wallHp = 100;
  let hitstopT = 0;
  let shakeMag = 0;
  let bannerTimer = 0;
  let waveSpawnQueue = [];
  let waveSpawnT = 0;

  // High scores
  let bestScore = 0, bestWave = 0;
  try {
    bestScore = Number(localStorage.getItem('nyez_aot_best_score') || 0);
    bestWave = Number(localStorage.getItem('nyez_aot_best_wave') || 0);
  } catch {}

  // DOM References
  const elHudTop = document.getElementById('hudTop');
  const elHudBottom = document.getElementById('hudBottom');
  const elCrosshairWrap = document.getElementById('crosshairWrap');
  const elCrosshair = document.getElementById('crosshair');
  const elHookLeftInd = document.getElementById('hookLeftInd');
  const elHookRightInd = document.getElementById('hookRightInd');
  const elTargetInfo = document.getElementById('targetInfo');
  const elTargetName = document.getElementById('targetName');
  const elTargetDist = document.getElementById('targetDist');
  const elNapeMarker = document.getElementById('napeMarker');
  const elNapeDist = document.getElementById('napeDist');
  const elGrappleMarkL = document.getElementById('grappleMarkL');
  const elGrappleMarkR = document.getElementById('grappleMarkR');
  const elKillBanner = document.getElementById('killBanner');
  const elKillMain = document.getElementById('killMain');
  const elKillSub = document.getElementById('killSub');
  const elSpeedLines = document.getElementById('speedLines');
  const elDamageFlash = document.getElementById('damageFlash');
  const elSlashFlash = document.getElementById('slashFlash');
  const elLightningFlash = document.getElementById('lightningFlash');
  const elLockPrompt = document.getElementById('lockPrompt');
  const elTitleOverlay = document.getElementById('titleOverlay');
  const elEndOverlay = document.getElementById('endOverlay');

  document.getElementById('bestScoreText').textContent = bestScore.toLocaleString();
  document.getElementById('bestWaveText').textContent = String(bestWave);

  function showBanner(main, sub) {
    elKillMain.textContent = main;
    elKillSub.textContent = sub;
    elKillBanner.classList.remove('hidden');
    elKillBanner.style.animation = 'none';
    void elKillBanner.offsetWidth;
    elKillBanner.style.animation = '';
    bannerTimer = 2.1;
  }

  function clearAllTitans() {
    titans.forEach(t => scene.remove(t.root));
    titans.length = 0;
    titanHitMeshes.length = 0;
  }

  function queueWave(w) {
    wave = w;
    waveSpawnQueue = [];
    const count = 3 + w * 2;
    for (let i = 0; i < count; i++) {
      if (w % 3 === 0 && i === count - 1) waveSpawnQueue.push('colossal');
      else if (i % 3 === 2 && w >= 2) waveSpawnQueue.push('abnormal');
      else waveSpawnQueue.push('pure');
    }
    // Always spawn a dramatic boss on wave 2+ or colossal on wave 3!
    if (w === 1) {
      // Spawn 2 right away so action starts immediately!
      spawnTitan('pure', -10, 62);
      spawnTitan('pure', 12, 86);
      waveSpawnQueue.splice(0, 2);
    }
    waveSpawnT = 1.6;
    showBanner(`WAVE ${w} INCOMING`, w % 3 === 0 ? '⚠️ COLOSSAL TITAN DETECTED AT THE BREACH!' : `Defend Wall Maria • ${count} Titans Spotted`);
  }

  function startGame(selectedMode) {
    audio.init();
    mode = selectedMode;
    clearAllTitans();
    score = 0; kills = 0; combo = 0; comboTimer = 0; wallHp = 100; hitstopT = 0; shakeMag = 0;
    player.pos.set(0, 22, -62);
    player.vel.set(0, 0, 12);
    player.yaw = Math.PI;
    player.pitch = -0.1;
    player.gas = 100; player.bladeDur = 100; player.bladeSets = 4;
    player.hookL = null; player.hookR = null;
    player.slashT = 0; player.slashCd = 0; player.invulnT = 0;
    player.isTitan = false; player.shiftGauge = 100; player.punchT = 0; player.punchCd = 0; player.stompCd = 0;
    attackTitan.visible = false;
    lightningGrp.visible = false; lightningT = 0;

    elTitleOverlay.classList.add('hidden');
    elEndOverlay.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elHudBottom.classList.remove('hidden');
    elCrosshairWrap.classList.remove('hidden');

    if (mode === 'defense') {
      queueWave(1);
    } else {
      // Free patrol: spawn 3 scenic Titans to practice swinging & Attack Titan shifting!
      spawnTitan('pure', -12, 34);
      spawnTitan('abnormal', 14, 62);
      spawnTitan('colossal', 0, 92);
      showBanner('EREN YEAGER — FREE PATROL', 'Swing on ODM Gear or press F to unleash the Attack Titan!');
    }
    try { canvas.requestPointerLock(); } catch {}
  }

  function endGame(reason) {
    mode = 'over';
    audio.setGasBoost(0);
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    if (score > bestScore) { bestScore = score; try { localStorage.setItem('nyez_aot_best_score', String(bestScore)); } catch {} }
    if (wave > bestWave) { bestWave = wave; try { localStorage.setItem('nyez_aot_best_wave', String(bestWave)); } catch {} }
    document.getElementById('bestScoreText').textContent = bestScore.toLocaleString();
    document.getElementById('bestWaveText').textContent = String(bestWave);
    document.getElementById('finalKills').textContent = String(kills);
    document.getElementById('finalScore').textContent = score.toLocaleString();
    document.getElementById('finalWave').textContent = String(wave);
    document.getElementById('endTitle').textContent = reason === 'wall' ? 'WALL MARIA BREACHED' : 'SCOUT FALLEN';
    document.getElementById('endSummary').textContent = reason === 'wall'
      ? 'The Titans broke through Shiganshina\'s inner gate.'
      : 'You were caught in a Titan\'s grasp. Master your ODM grapple & boost!';
    elEndOverlay.classList.remove('hidden');
    elLockPrompt.classList.add('hidden');
  }

  // Spawn scenic backdrop Titans for the Title Screen / 3D Cover!
  function setupTitleShowcase() {
    clearAllTitans();
    spawnTitan('colossal', 2, 52);
    spawnTitan('pure', -16, 16);
    spawnTitan('pure', 18, 28);
  }
  setupTitleShowcase();

  // =========================================================================
  // 9. MOVIE-STYLE TWIN ODM GRAPPLE TARGETING & SLINGSHOT FLING ENGINE
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const MAX_HOOK_DIST = 165;

  // Build reusable high-altitude anchor list (all rooftop gables, bell tower, Wall Maria battlements)
  const worldAnchors = [];
  buildings.forEach(b => {
    const cx = (b.minX + b.maxX) * 0.5, cz = (b.minZ + b.maxZ) * 0.5;
    const h = Math.min(b.roofY + 1.5, 48);
    // Add corner eaves facing the avenues for sweeping movie-style swings!
    worldAnchors.push(new THREE.Vector3(b.minX, h, cz));
    worldAnchors.push(new THREE.Vector3(b.maxX, h, cz));
    worldAnchors.push(new THREE.Vector3(cx, h, b.minZ));
    worldAnchors.push(new THREE.Vector3(cx, h, b.maxZ));
  });
  for (let x = -96; x <= 96; x += 24) {
    worldAnchors.push(new THREE.Vector3(x, 44, WALL_Z + 8.5));
    worldAnchors.push(new THREE.Vector3(x, 42, 108));
  }

  function findHookTarget(sideBias = 0) {
    // sideBias: -1 = prefer left side of view, +1 = prefer right side of view, 0 = dead center
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camRight = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();

    // 1. Direct center reticle raycast on Titans first!
    if (sideBias === 0) {
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      raycaster.far = MAX_HOOK_DIST;
      const tHits = raycaster.intersectObjects(titanHitMeshes, false);
      if (tHits.length) {
        const h = tHits[0];
        const titan = h.object.userData.titan;
        if (titan && !titan.dying) {
          const localOff = h.point.clone().sub(titan.root.position);
          return { point: h.point.clone(), titan, localOff, dist: h.distance, shootT: 0 };
        }
      }
      const wHits = raycaster.intersectObjects(grappleMeshes, false);
      if (wHits.length && wHits[0].point.y > 4) {
        return { point: wHits[0].point.clone(), titan: null, localOff: null, dist: wHits[0].distance, shootT: 0 };
      }
    }

    // 2. Check Titans when diving in (<85m) or aiming squarely at one (so city flying naturally flanks left & right rooftops!)
    let bestTitan = null, bestTitanScore = 0.94;
    for (const t of titans) {
      if (t.dying) continue;
      const np = getTitanNapePos(t);
      if (sideBias !== 0) np.addScaledVector(camRight, sideBias * 1.6 * t.scale);
      const to = np.clone().sub(camera.position);
      const dist = to.length();
      if (dist > 85 || dist < 5) continue;
      const dot = to.normalize().dot(camDir);
      const thresh = dist < 52 ? 0.86 : 0.955;
      if (dot > thresh && dot > bestTitanScore) {
        bestTitanScore = dot;
        bestTitan = { point: np.clone(), titan: t, localOff: np.clone().sub(t.root.position), dist, shootT: 0 };
      }
    }
    if (bestTitan) return bestTitan;

    // 3. Movie-Style Smart Flanking Rooftop / Wall Maria Anchor (ALWAYS finds an epic swing point ahead!)
    let best = null, bestScore = -1e9;
    for (const pt of worldAnchors) {
      const to = tmpV1.copy(pt).sub(camera.position);
      const dist = to.length();
      if (dist < 10 || dist > MAX_HOOK_DIST) continue;
      const dir = tmpV2.copy(to).divideScalar(dist);
      const fwdDot = dir.dot(camDir);
      if (fwdDot < 0.25) continue;
      const sideDot = dir.dot(camRight);
      if (sideBias < 0 && sideDot > 0.15) continue;
      if (sideBias > 0 && sideDot < -0.15) continue;

      // Prefer high points ahead at ideal 30m–95m slingshot distance!
      const idealDistScore = 1 - Math.abs(dist - 55) / 110;
      const sideBonus = sideBias !== 0 ? Math.min(0.45, Math.abs(sideDot) * 0.9) : (1 - Math.abs(sideDot)) * 0.4;
      const heightBonus = Math.min(0.35, pt.y / 65);
      const sc = fwdDot * 1.8 + idealDistScore * 0.7 + sideBonus + heightBonus;
      if (sc > bestScore) {
        bestScore = sc;
        best = { point: pt.clone(), titan: null, localOff: null, dist, shootT: 0 };
      }
    }
    return best;
  }

  function fireHook(side) {
    if ((mode !== 'defense' && mode !== 'free') || player.isTitan) return;
    let fired = false;
    if (side === 'BOTH') {
      const hitL = findHookTarget(-1) || findHookTarget(0);
      const hitR = findHookTarget(1) || findHookTarget(0);
      if (hitL) { player.hookL = { ...hitL, point: hitL.point.clone(), shootT: 0 }; spawnSparks(hitL.point, 8, 0x67e8f9); fired = true; }
      if (hitR) { player.hookR = { ...hitR, point: hitR.point.clone(), shootT: 0 }; spawnSparks(hitR.point, 8, 0x67e8f9); fired = true; }
    } else if (side === 'L') {
      const hitL = findHookTarget(-1) || findHookTarget(0);
      if (hitL) { player.hookL = { ...hitL, point: hitL.point.clone(), shootT: 0 }; spawnSparks(hitL.point, 8, 0x67e8f9); fired = true; }
    } else if (side === 'R') {
      const hitR = findHookTarget(1) || findHookTarget(0);
      if (hitR) { player.hookR = { ...hitR, point: hitR.point.clone(), shootT: 0 }; spawnSparks(hitR.point, 8, 0x67e8f9); fired = true; }
    }
    if (!fired) return;

    audio.hookFire();
    // Instant movie-style launch yank off the ground/rooftop!
    const anchor = new THREE.Vector3();
    let cnt = 0;
    if (player.hookL) { anchor.add(player.hookL.point); cnt++; }
    if (player.hookR) { anchor.add(player.hookR.point); cnt++; }
    if (cnt > 0) {
      anchor.multiplyScalar(1 / cnt);
      const dir = anchor.sub(player.pos).normalize();
      player.vel.addScaledVector(dir, 16.5);
      player.vel.y = Math.max(player.vel.y + 5.5, 11.5);
      if (player.onGround) { player.pos.y += 0.5; player.onGround = false; }
      spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 4, 0.7, 2.2, 1.2, 0xe8f7ff, 0.55);
    }
  }

  function releaseHook(side) {
    const wasHooked = !!(player.hookL || player.hookR);
    if (side === 'L' || side === 'BOTH') player.hookL = null;
    if (side === 'R' || side === 'BOTH') player.hookR = null;
    const stillHooked = !!(player.hookL || player.hookR);

    // SLINGSHOT FLING! Releasing your grapple while swinging launches you high across Shiganshina!
    if (wasHooked && !stillHooked && !player.onGround && !player.isTitan) {
      const spd = player.vel.length();
      if (spd > 13) {
        const aimDir = new THREE.Vector3();
        camera.getWorldDirection(aimDir);
        player.vel.addScaledVector(aimDir, 15.5);
        player.vel.y = Math.max(player.vel.y + 11.5, 15.5);
        player.gas = Math.max(0, player.gas - 4);
        audio.hookFire();
        spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 7, 1.1, 2.6, 1.4, 0xffffff, 0.65);
        shakeMag = Math.max(shakeMag, 0.14);
      }
    }
  }

  function triggerTitanTransform() {
    if (mode !== 'defense' && mode !== 'free') return;
    if (player.isTitan) {
      // Eject Eren cleanly out of the Attack Titan's steaming nape back to Human ODM form!
      player.isTitan = false;
      attackTitan.visible = false;
      player.pos.y = Math.max(player.pos.y + 13.5, 14);
      player.vel.set(0, 14, 0);
      player.gas = 100; player.bladeDur = 100; player.bladeSets = 4;
      spawnSteam(player.pos.clone().add(new THREE.Vector3(0, -6, 0)), 22, 6, 7.5, 8, 0xf4f1ec, 2.2);
      audio.reload();
      showBanner('EREN EJECTED FROM NAPE!', 'ODM Gas & Ultrahard Blades Fully Restored!');
      return;
    }

    if (player.shiftGauge < 100) {
      showBanner(`ATTACK TITAN ${Math.floor(player.shiftGauge)}%`, 'Slay Titans or fight to charge your Transformation!');
      return;
    }

    // CALL DOWN THE GOLDEN LIGHTNING & TRANSFORM INTO THE 15M ATTACK TITAN!
    player.isTitan = true;
    player.hookL = null; player.hookR = null;
    player.pos.y = 0;
    player.vel.set(0, 0, 0);
    attackTitan.visible = true;
    attackTitan.position.copy(player.pos);
    attackTitan.rotation.y = player.yaw;

    // Blinding Golden Lightning Strike FX!
    lightningGrp.visible = true;
    lightningGrp.position.copy(player.pos);
    lightningT = 0.65;
    boltLight.intensity = 18;
    shockRing.scale.setScalar(1);
    elLightningFlash.style.opacity = '0.96';
    setTimeout(() => { elLightningFlash.style.opacity = '0'; }, 320);

    audio.lightningTransform();
    shakeMag = 1.45;
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 6, 0)), 32, 9, 8.5, 9, 0xfff3d4, 2.4);
    spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 8, 0)), 36, 0xffe45e);
    showBanner('⚡ TATAKAE! ATTACK TITAN UNLEASHED!', 'L-Click Hardened Punch • Space Shockwave Stomp • F Eject');

    // Blast shockwave pushes back nearby enemy Titans immediately!
    for (const t of titans) {
      if (t.dying) continue;
      const d = t.root.position.distanceTo(player.pos);
      if (d < 28) {
        t.staggerT = 3.5;
        const away = t.root.position.clone().sub(player.pos).setY(0).normalize();
        t.root.position.addScaledVector(away, 8);
      }
    }
  }

  function triggerTitanPunch() {
    if (player.punchCd > 0) return;
    player.punchT = 0.34;
    player.punchCd = 0.42;
    player.punchSide *= -1;
    player.punchHitIds.clear();
    audio.titanPunch();
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    player.vel.addScaledVector(fwd, 18);
    shakeMag = Math.max(shakeMag, 0.35);
    // Glow hardened crystal knuckles!
    const fist = player.punchSide < 0 ? atFists[0] : atFists[1];
    fist.material = atHardMat;
    setTimeout(() => { fist.material = atSkinMat; }, 340);
  }

  function triggerTitanStomp() {
    if (player.stompCd > 0) return;
    player.stompCd = 2.6;
    audio.stomp(0.5);
    audio.roar();
    shakeMag = 1.1;
    lightningGrp.visible = true;
    lightningGrp.position.copy(player.pos);
    lightningT = 0.32;
    boltLight.intensity = 6;
    shockRing.scale.setScalar(1.2);
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 24, 12, 6.5, 5, 0xe8dfd2, 1.7);

    let hitCnt = 0;
    for (const t of titans) {
      if (t.dying) continue;
      const d = t.root.position.distanceTo(player.pos);
      if (d < 26) {
        hitCnt++;
        t.staggerT = 4.5;
        t.hp -= 80;
        spawnSparks(t.root.position.clone().add(new THREE.Vector3(0, 6, 0)), 16, 0x7dd3fc);
        if (t.hp <= 0) {
          t.dying = true; t.deathT = 0;
          kills++; combo++; comboTimer = 7.5;
          score += 1200 * Math.min(5, combo);
        }
      }
    }
    if (hitCnt > 0) showBanner('TITAN GROUND-POUND!', `Shockwave crushed ${hitCnt} Titan${hitCnt > 1 ? 's' : ''}!`);
  }

  function triggerSlash() {
    if (mode !== 'defense' && mode !== 'free') return;
    if (player.isTitan) { triggerTitanPunch(); return; }
    if (player.slashCd > 0) return;
    if (player.bladeDur <= 0) {
      if (player.bladeSets > 0) reloadBlades();
      else { showBanner('BLADES BROKEN!', 'Fly to a green Supply Crate to restock!'); return; }
    }
    player.slashT = 0.28;
    player.slashCd = 0.34;
    player.slashHitIds.clear();
    player.bladeDur = Math.max(0, player.bladeDur - 9);
    audio.slash();

    // Forward Levi-spin lunge toward camera aim (or auto-curve toward close Titan nape!)
    const aimDir = new THREE.Vector3();
    camera.getWorldDirection(aimDir);
    let lungeDir = aimDir.clone();
    for (const t of titans) {
      if (t.dying) continue;
      const np = getTitanNapePos(t);
      const d = np.distanceTo(player.pos);
      if (d < 13) {
        lungeDir = np.clone().sub(player.pos).normalize();
        break;
      }
    }
    player.vel.addScaledVector(lungeDir, 14);
    elSlashFlash.style.opacity = '0.68';
    setTimeout(() => { elSlashFlash.style.opacity = '0'; }, 120);
  }

  function reloadBlades() {
    if (player.bladeSets <= 0) {
      showBanner('NO SPARE BLADES', 'Visit a glowing green Supply Crate to restock!');
      return;
    }
    player.bladeSets--;
    player.bladeDur = 100;
    audio.reload();
    showBanner('FRESH ULTRAHARD BLADES', `${player.bladeSets} spare blade sets remaining`);
  }

  // =========================================================================
  // 10. INPUT HANDLING (POINTER LOCK + DRAG FALLBACK + KEYBOARD)
  // =========================================================================
  const keys = {};
  let draggingLook = false, lastMouseX = 0, lastMouseY = 0;

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (mode !== 'defense' && mode !== 'free') return;

    if (e.code === 'KeyQ' && !e.repeat) fireHook('L');
    if (e.code === 'KeyE' && !e.repeat) fireHook('R');
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) fireHook('BOTH');
    if (e.code === 'KeyF' && !e.repeat) triggerTitanTransform();
    if (e.code === 'KeyR' && !e.repeat && !player.isTitan) reloadBlades();
    if (e.code === 'KeyC' && !e.repeat) toggleCam();
    if (e.code === 'KeyM' && !e.repeat) toggleMute();
    if (e.code === 'Space' && !e.repeat) {
      if (player.isTitan) {
        triggerTitanStomp();
      } else if (player.onGround) {
        player.vel.y = 15.5;
        player.onGround = false;
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyQ') releaseHook('L');
    if (e.code === 'KeyE') releaseHook('R');
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') releaseHook('BOTH');
  });

  canvas.addEventListener('mousedown', (e) => {
    if (mode !== 'defense' && mode !== 'free') return;
    audio.init();
    if (document.pointerLockElement !== canvas) {
      try { canvas.requestPointerLock(); } catch {}
      draggingLook = true; lastMouseX = e.clientX; lastMouseY = e.clientY;
    }
    if (e.button === 0) triggerSlash();
    if (e.button === 2) fireHook('BOTH');
  });

  window.addEventListener('mouseup', (e) => {
    draggingLook = false;
    if (e.button === 2) releaseHook('BOTH');
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('mousemove', (e) => {
    if (mode !== 'defense' && mode !== 'free') return;
    const sens = 0.0022;
    if (document.pointerLockElement === canvas) {
      player.yaw -= e.movementX * sens;
      player.pitch = Math.max(-1.28, Math.min(1.22, player.pitch - e.movementY * sens));
    } else if (draggingLook) {
      player.yaw -= (e.clientX - lastMouseX) * sens * 1.4;
      player.pitch = Math.max(-1.28, Math.min(1.22, player.pitch - (e.clientY - lastMouseY) * sens * 1.4));
      lastMouseX = e.clientX; lastMouseY = e.clientY;
    }
  });

  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    elLockPrompt.classList.toggle('hidden', locked || (mode !== 'defense' && mode !== 'free'));
  });

  function toggleCam() {
    camMode = camMode === '3rd' ? '1st' : '3rd';
    document.getElementById('btnCam').textContent = camMode === '3rd' ? '🎥 3rd' : '👁 1st';
  }
  function toggleMute() {
    const m = audio.toggleMute();
    document.getElementById('btnMute').textContent = m ? '🔇' : '🔊';
  }

  // UI Button Bindings
  document.getElementById('btnDeploy').onclick = () => startGame('defense');
  document.getElementById('btnFreeSwing').onclick = () => startGame('free');
  document.getElementById('btnRetry').onclick = () => startGame('defense');
  document.getElementById('btnCam').onclick = toggleCam;
  document.getElementById('btnMute').onclick = toggleMute;
  document.querySelectorAll('.tod-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.tod-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyTimeOfDay(btn.dataset.tod);
    };
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // 11. MAIN SIMULATION & RENDER LOOP
  // =========================================================================
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();

  function updatePlayer(dt, elapsed) {
    if (player.slashCd > 0) player.slashCd -= dt;
    if (player.slashT > 0) player.slashT -= dt;
    if (player.invulnT > 0) player.invulnT -= dt;
    if (player.punchCd > 0) player.punchCd -= dt;
    if (player.punchT > 0) player.punchT -= dt;
    if (player.stompCd > 0) player.stompCd -= dt;

    // Update Lightning Bolt & Expanding Shockwave FX
    if (lightningT > 0) {
      lightningT -= dt;
      shockRing.scale.addScalar(dt * 26);
      shockRingMat.opacity = Math.max(0, lightningT * 1.4);
      boltLight.intensity = Math.max(0, lightningT * 28);
      lightningGrp.rotation.y += dt * 14;
      if (lightningT <= 0) lightningGrp.visible = false;
    }

    // --- PLAYABLE 15-METER EREN YEAGER ATTACK TITAN MODE ---
    if (player.isTitan) {
      audio.setGasBoost(0);
      player.shiftGauge = Math.max(0, player.shiftGauge - dt * 5.0); // 20 seconds of full Attack Titan rampage!
      if (player.shiftGauge <= 0) {
        triggerTitanTransform();
        return;
      }

      const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const moveDir = new THREE.Vector3();
      if (keys['KeyW'] || keys['ArrowUp']) moveDir.add(fwd);
      if (keys['KeyS'] || keys['ArrowDown']) moveDir.sub(fwd);
      if (keys['KeyD'] || keys['ArrowRight']) moveDir.add(right);
      if (keys['KeyA'] || keys['ArrowLeft']) moveDir.sub(right);
      if (moveDir.lengthSq() > 0) moveDir.normalize();

      const tSpd = 24.5;
      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * tSpd, Math.min(1, dt * 8));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * tSpd, Math.min(1, dt * 8));
      player.vel.y = 0;
      player.pos.addScaledVector(player.vel, dt);
      player.pos.x = THREE.MathUtils.clamp(player.pos.x, -21.5, 21.5);
      player.pos.z = THREE.MathUtils.clamp(player.pos.z, -84, 104);
      player.pos.y = 0;
      player.onGround = true;

      // Hardened Crystal Knuckle Punch Hit Detection!
      if (player.punchT > 0) {
        const fistOrigin = player.pos.clone().add(new THREE.Vector3(0, 10, 0)).addScaledVector(fwd, 5.5);
        for (const t of titans) {
          if (t.dying || player.punchHitIds.has(t.id)) continue;
          const d = t.root.position.distanceTo(fistOrigin);
          if (d < 9.5 + t.scale * 3.5) {
            player.punchHitIds.add(t.id);
            const dmg = t.type === 'colossal' ? 140 : 999;
            t.hp -= dmg;
            t.staggerT = 3.0;
            spawnSparks(fistOrigin, 28, 0x7dd3fc);
            spawnSteam(t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.5, 0)), 14, 4, 5.5, 8, 0xe8f4ff, 1.4);
            audio.napeKill();
            hitstopT = 0.12;
            shakeMag = Math.max(shakeMag, 0.95);
            // Send enemy Titan flying back!
            t.root.position.addScaledVector(fwd, 9);

            if (t.hp <= 0) {
              t.dying = true; t.deathT = 0;
              kills++; combo++; comboTimer = 7.5;
              const pts = (t.type === 'colossal' ? 3500 : 1400) * Math.min(5, combo);
              score += pts;
              showBanner('HARDENED HAYMAKER KO!!', `+${pts.toLocaleString()} PTS • "I'LL DESTROY THEM ALL!"`);
            } else {
              showBanner('HARDENED PUNCH CRUSH!', `Colossal HP: ${Math.max(0, Math.round((t.hp / t.maxHp) * 100))}%`);
            }
          }
        }
      }

      // Animate 15m Attack Titan Rig
      scout.visible = false;
      cableLineL.visible = false; cableLineR.visible = false;
      attackTitan.visible = camMode === '3rd';
      attackTitan.position.copy(player.pos);
      attackTitan.rotation.y = player.yaw;

      const moving = moveDir.lengthSq() > 0.05;
      if (moving) {
        player.titanPhase += dt * 7.2;
        const s = Math.sin(player.titanPhase);
        atLegL.rotation.x = s * 0.65;
        atLegR.rotation.x = -s * 0.65;
        atPelvis.position.y = 6.2 * AT_S + Math.abs(Math.cos(player.titanPhase)) * 0.55;
        player.titanStepCd -= dt;
        if (Math.abs(s) > 0.9 && player.titanStepCd <= 0) {
          player.titanStepCd = 0.36;
          audio.stomp(0.24);
          shakeMag = Math.max(shakeMag, 0.16);
        }
      } else {
        atLegL.rotation.x = THREE.MathUtils.lerp(atLegL.rotation.x, 0, dt * 8);
        atLegR.rotation.x = THREE.MathUtils.lerp(atLegR.rotation.x, 0, dt * 8);
        atPelvis.position.y = 6.2 * AT_S + Math.sin(elapsed * 2.5) * 0.12;
      }

      // Fighting Boxing Stance & Haymaker Punch Swing!
      if (player.punchT > 0) {
        const pp = Math.sin((1 - player.punchT / 0.34) * Math.PI);
        if (player.punchSide < 0) {
          atArmL.rotation.x = 1.65 * pp + 0.4;
          atArmR.rotation.x = 0.4;
          atTorso.rotation.y = -0.55 * pp;
        } else {
          atArmR.rotation.x = 1.65 * pp + 0.4;
          atArmL.rotation.x = 0.4;
          atTorso.rotation.y = 0.55 * pp;
        }
      } else {
        atArmL.rotation.x = 0.65 + (moving ? -Math.sin(player.titanPhase) * 0.45 : 0);
        atArmR.rotation.x = 0.72 + (moving ? Math.sin(player.titanPhase) * 0.45 : 0);
        atTorso.rotation.y = THREE.MathUtils.lerp(atTorso.rotation.y, 0, dt * 10);
      }
      // Hot Attack Titan steam wisps off shoulders
      if (Math.random() < 0.25) {
        spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 12.2, 0)), 1, 2.5, 3.4, 5, 0xf8fafc, 1.1);
      }
      return;
    }

    // Passive Attack Titan shift recharge while fighting as human Eren
    player.shiftGauge = Math.min(100, player.shiftGauge + dt * 2.2);

    // Update attached moving Titan hook anchors
    [player.hookL, player.hookR].forEach(h => {
      if (h && h.titan) {
        if (h.titan.dying) { if (h === player.hookL) player.hookL = null; else player.hookR = null; }
        else h.point.copy(h.titan.root.position).add(h.localOff);
      }
    });

    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const moveDir = new THREE.Vector3();
    if (keys['KeyW'] || keys['ArrowUp']) moveDir.add(fwd);
    if (keys['KeyS'] || keys['ArrowDown']) moveDir.sub(fwd);
    if (keys['KeyD'] || keys['ArrowRight']) moveDir.add(right);
    if (keys['KeyA'] || keys['ArrowLeft']) moveDir.sub(right);
    if (moveDir.lengthSq() > 0) moveDir.normalize();

    const hooked = !!(player.hookL || player.hookR);
    const boosting = !!(keys['Space'] && !player.onGround && player.gas > 0.5);

    if (player.onGround) {
      const runSpd = 16.5;
      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * runSpd, Math.min(1, dt * 11));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * runSpd, Math.min(1, dt * 11));
      player.gas = Math.min(100, player.gas + dt * 9.0); // Fast pressure recovery on rooftops
    } else {
      // Responsive movie-style air steering & low-gravity soaring!
      player.vel.addScaledVector(moveDir, (hooked ? 34 : 20) * dt);
      player.vel.y -= (hooked ? 12.2 : 21.5) * dt;
    }

    // Movie-Style High-Tension Twin ODM Grapple Reel & Pendulum Slingshot!
    if (hooked) {
      const targetAnchor = tmpV1.set(0, 0, 0);
      let cnt = 0;
      if (player.hookL) { targetAnchor.add(player.hookL.point); cnt++; player.hookL.shootT = Math.min(1, (player.hookL.shootT || 0) + dt * 15); }
      if (player.hookR) { targetAnchor.add(player.hookR.point); cnt++; player.hookR.shootT = Math.min(1, (player.hookR.shootT || 0) + dt * 15); }
      targetAnchor.multiplyScalar(1 / cnt);

      const toAnchor = tmpV2.copy(targetAnchor).sub(player.pos);
      const dist = toAnchor.length();
      if (dist > 3.0) {
        toAnchor.divideScalar(dist);
        const pullForce = (cnt === 2 ? 72 : 48) + (boosting ? 36 : 0);
        player.vel.addScaledVector(toAnchor, pullForce * dt);
        // Strong upward arc lift so Eren carves dramatic soaring loops above rooftops!
        if (toAnchor.y > -0.25) player.vel.y += 16 * dt;
      }
      // Keep juicy momentum while lightly damping extreme jitter
      player.vel.multiplyScalar(Math.pow(0.95, dt));
    }

    // Pressurized ODM Gas Thruster Boost!
    if (boosting) {
      const aimDir = new THREE.Vector3();
      camera.getWorldDirection(aimDir);
      player.vel.addScaledVector(aimDir, 56 * dt);
      player.gas = Math.max(0, player.gas - dt * 11);
      audio.setGasBoost(1);
    } else {
      audio.setGasBoost(hooked ? 0.32 : 0);
    }

    // Clamp max airspeed (~60 m/s ≈ 216 km/h for epic map-wide flings!)
    const spd = player.vel.length();
    if (spd > 60) player.vel.multiplyScalar(60 / spd);

    // Continuous streaming white ODM Gas Vapour Trail when soaring fast!
    if (!player.onGround && (boosting || (hooked && spd > 18) || spd > 28)) {
      if (Math.random() < (boosting ? 0.85 : 0.55)) {
        const backPos = player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)).addScaledVector(player.vel.clone().normalize(), -0.9);
        spawnSteam(backPos, 1, 0.32, boosting ? 1.85 : 1.3, 0.6, 0xeef9ff, 0.45);
      }
    }

    // Move & Collide with Shiganshina Ground + Rooftops + Walls
    const prevY = player.pos.y;
    player.pos.addScaledVector(player.vel, dt);
    player.pos.x = THREE.MathUtils.clamp(player.pos.x, -108, 108);
    player.pos.z = THREE.MathUtils.clamp(player.pos.z, -86, 108);

    player.onGround = false;
    if (player.pos.y <= 0) {
      player.pos.y = 0;
      player.vel.y = 0;
      player.onGround = true;
    }

    const pRad = 0.75;
    for (const b of buildings) {
      if (player.pos.x > b.minX - pRad && player.pos.x < b.maxX + pRad &&
          player.pos.z > b.minZ - pRad && player.pos.z < b.maxZ + pRad) {
        // Landing on top of roof!
        if (prevY >= b.roofY - 1.2 && player.vel.y <= 0 && player.pos.y <= b.roofY) {
          player.pos.y = b.roofY;
          player.vel.y = 0;
          player.onGround = true;
        } else if (player.pos.y < b.roofY - 0.6) {
          // Push out horizontally from building facade
          const dLeft = Math.abs(player.pos.x - (b.minX - pRad));
          const dRight = Math.abs(player.pos.x - (b.maxX + pRad));
          const dBack = Math.abs(player.pos.z - (b.minZ - pRad));
          const dFront = Math.abs(player.pos.z - (b.maxZ + pRad));
          const m = Math.min(dLeft, dRight, dBack, dFront);
          if (m === dLeft) { player.pos.x = b.minX - pRad; player.vel.x = Math.min(0, player.vel.x); }
          else if (m === dRight) { player.pos.x = b.maxX + pRad; player.vel.x = Math.max(0, player.vel.x); }
          else if (m === dBack) { player.pos.z = b.minZ - pRad; player.vel.z = Math.min(0, player.vel.z); }
          else { player.pos.z = b.maxZ + pRad; player.vel.z = Math.max(0, player.vel.z); }
        }
      }
    }

    // Supply Crate Refill Check
    for (const sp of supplyStations) {
      if (player.pos.distanceTo(sp) < 5.0 && (player.gas < 96 || player.bladeSets < 4 || player.bladeDur < 100)) {
        player.gas = 100;
        player.bladeDur = 100;
        player.bladeSets = 4;
        audio.reload();
        showBanner('ODM RESUPPLIED!', 'Gas 100% • 4 Full Ultrahard Blade Sets');
      }
    }

    // Slash Hit Detection vs Titans!
    if (player.slashT > 0) {
      for (const t of titans) {
        if (t.dying || player.slashHitIds.has(t.id)) continue;
        const napePos = getTitanNapePos(t);
        const napeDist = napePos.distanceTo(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)));
        const napeHitRadius = 3.4 + t.scale * 2.1;

        if (napeDist <= napeHitRadius) {
          player.slashHitIds.add(t.id);
          const speedBonus = Math.round(spd * 12);
          const dmg = t.type === 'colossal' ? 115 : 999;
          t.hp -= dmg;
          spawnSparks(napePos, 24, 0xffe49c);
          spawnSteam(napePos, 14, 2.2, 4.4, 7.5, 0xc81e1e, 0.9);
          spawnSteam(napePos, 12, 3.0, 5.2, 8.5, 0xf8fafc, 1.8);
          audio.napeKill();
          hitstopT = 0.14;
          shakeMag = Math.max(shakeMag, 0.7);

          if (t.hp <= 0) {
            t.dying = true; t.deathT = 0;
            kills++; combo++; comboTimer = 7.5;
            player.shiftGauge = Math.min(100, player.shiftGauge + 28);
            const pts = ((t.type === 'colossal' ? 3000 : t.type === 'abnormal' ? 1500 : 1000) + speedBonus) * Math.min(5, combo);
            score += pts;
            showBanner(t.type === 'colossal' ? 'COLOSSAL NAPE SEVERED!!' : 'EREN — NAPE SEVERED!', `+${pts.toLocaleString()} PTS • ${combo > 1 ? `x${combo} COMBO • ` : ''}${Math.round(spd * 3.6)} KM/H`);
            // Pop off hooks & bounce upward dramatically!
            player.hookL = null; player.hookR = null;
            player.vel.y = Math.max(player.vel.y, 14);
          } else {
            player.shiftGauge = Math.min(100, player.shiftGauge + 12);
            showBanner('DEEP NAPE STRIKE!', `Colossal HP: ${Math.max(0, Math.round((t.hp / t.maxHp) * 100))}% — Strike Again!`);
          }
          continue;
        }

        // Body / Leg Cripple Hit (staggers Titan to knees!)
        const bodyCenter = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.42, 0));
        if (bodyCenter.distanceTo(player.pos) < 2.8 + t.scale * 2.4) {
          player.slashHitIds.add(t.id);
          t.staggerT = 4.2;
          spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 14, 0xffd166);
          spawnSteam(bodyCenter, 8, 2.5, 3.6, 5.5, 0xef4444, 0.8);
          audio.stomp(0.28);
          showBanner('TENDONS SEVERED!', 'Titan crippled to its knees — go for the NAPE!');
        }
      }
    }

    // Update 3D Scout Mesh Pose & Cloak Billow
    scout.visible = camMode === '3rd';
    scout.position.copy(player.pos);
    scout.rotation.y = player.yaw;

    // Lean into velocity during high-speed ODM flight
    const leanFwd = player.onGround ? -moveDir.length() * 0.14 : -Math.min(0.65, spd * 0.018);
    scout.rotation.x = THREE.MathUtils.lerp(scout.rotation.x, leanFwd, Math.min(1, dt * 10));

    // Levi 360° Spin-Slash Visual!
    if (player.slashT > 0) {
      const spinP = 1 - player.slashT / 0.28;
      scout.rotation.y = player.yaw + spinP * Math.PI * 4;
      slashRingMat.opacity = Math.sin(spinP * Math.PI) * 0.9;
      slashRing.rotation.z = spinP * 10;
    } else {
      slashRingMat.opacity = 0;
    }

    // Cloak physics flutter (negative X rotation streams the cloak back behind the Scout!)
    const flutter = Math.sin(elapsed * (7 + spd * 0.45)) * (0.08 + spd * 0.008);
    cloakPivot.rotation.x = -Math.min(1.18, 0.18 + spd * 0.028) + flutter;
    cloakLowerPivot.rotation.x = Math.sin(elapsed * (11 + spd * 0.55) - 1.2) * (0.14 + spd * 0.012);

    // Run leg swing
    const runSwing = player.onGround && moveDir.lengthSq() > 0.1 ? Math.sin(elapsed * 14) * 0.65 : 0.15;
    scLegL.rotation.x = runSwing; scLegR.rotation.x = -runSwing;

    // Update 3D ODM Steel Cable Cylinders + Rapid Shoot-Out + 3D Anchor Piton Rings!
    const hipL = new THREE.Vector3(-0.42, 0.95, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos);
    const hipR = new THREE.Vector3(0.42, 0.95, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos);
    if (player.hookL) {
      const tL = THREE.MathUtils.clamp(player.hookL.shootT || 1, 0.08, 1);
      const endL = hipL.clone().lerp(player.hookL.point, tL);
      positionCable(cableLineL, hipL, endL);
      anchorRingL.visible = true;
      anchorRingL.position.copy(player.hookL.point);
      anchorRingL.lookAt(camera.position);
    } else {
      cableLineL.visible = false;
      anchorRingL.visible = false;
    }

    if (player.hookR) {
      const tR = THREE.MathUtils.clamp(player.hookR.shootT || 1, 0.08, 1);
      const endR = hipR.clone().lerp(player.hookR.point, tR);
      positionCable(cableLineR, hipR, endR);
      anchorRingR.visible = true;
      anchorRingR.position.copy(player.hookR.point);
      anchorRingR.lookAt(camera.position);
    } else {
      cableLineR.visible = false;
      anchorRingR.visible = false;
    }
  }

  function updateTitans(dt) {
    // Spawn queued wave Titans
    if (mode === 'defense' && waveSpawnQueue.length > 0) {
      waveSpawnT -= dt;
      if (waveSpawnT <= 0) {
        const nextType = waveSpawnQueue.shift();
        const sx = (Math.random() - 0.5) * 28;
        spawnTitan(nextType, sx, 98 + Math.random() * 12);
        waveSpawnT = nextType === 'colossal' ? 4.5 : 3.2;
      }
    }

    for (let i = titans.length - 1; i >= 0; i--) {
      const t = titans[i];

      if (t.dying) {
        t.deathT += dt;
        // Crash forward & evaporate into rising white steam columns!
        t.root.rotation.x = THREE.MathUtils.lerp(t.root.rotation.x, Math.PI * 0.48, Math.min(1, dt * 4.5));
        t.root.position.y = Math.max(-1.5, t.root.position.y - dt * 2.5);
        t.steamT += dt;
        if (t.steamT > 0.14) {
          t.steamT = 0;
          const p = t.root.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5 * t.scale, 2.2, (Math.random() - 0.5) * 5 * t.scale));
          spawnSteam(p, 3, 2.8, 5.2 * t.scale, 7.0, 0xf3f0ea, 1.9);
        }
        if (t.deathT > 2.6) {
          t.root.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.4));
        }
        if (t.deathT > 3.6) {
          scene.remove(t.root);
          t.hitBoxMeshes.forEach(m => {
            const idx = titanHitMeshes.indexOf(m);
            if (idx >= 0) titanHitMeshes.splice(idx, 1);
          });
          titans.splice(i, 1);
        }
        continue;
      }

      // Colossal Titan continuous heat steam plumes!
      if (t.type === 'colossal') {
        t.steamT += dt;
        if (t.steamT > 0.22) {
          t.steamT = 0;
          const np = getTitanNapePos(t);
          spawnSteam(np, 2, 3.8, 6.2, 7.5, 0xf5efe6, 2.1);
        }
      }

      // Staggered / Crippled on knees
      if (t.staggerT > 0) {
        t.staggerT -= dt;
        t.pelvis.position.y = THREE.MathUtils.lerp(t.pelvis.position.y, 3.1 * t.scale, dt * 6);
        t.torso.rotation.x = THREE.MathUtils.lerp(t.torso.rotation.x, 0.55, dt * 6);
        continue;
      } else {
        t.pelvis.position.y = THREE.MathUtils.lerp(t.pelvis.position.y, 6.2 * t.scale, dt * 5);
        t.torso.rotation.x = THREE.MathUtils.lerp(t.torso.rotation.x, t.type === 'abnormal' ? 0.34 : 0.08, dt * 5);
      }

      // Target: March down Shiganshina toward Wall Maria Gate (0, 0, -82), unless player is close in front!
      const gateTarget = tmpV1.set(0, 0, WALL_Z + 12);
      const distToPlayer = t.root.position.distanceTo(player.pos);
      const chasePlayer = (mode === 'defense' || mode === 'free') && distToPlayer < 26 && player.pos.y < t.height * 0.9;
      const goal = chasePlayer ? player.pos : gateTarget;

      const dx = goal.x - t.root.position.x;
      const dz = goal.z - t.root.position.z;
      const dist = Math.hypot(dx, dz);
      const targetYaw = Math.atan2(dx, dz);

      // Smooth turn
      let diff = targetYaw - t.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      t.root.rotation.y += diff * Math.min(1, dt * 2.2);

      if (mode !== 'title') {
        if (dist > 5.5 * t.scale) {
          const step = t.speed * dt;
          t.root.position.x += Math.sin(t.root.rotation.y) * step;
          t.root.position.z += Math.cos(t.root.rotation.y) * step;
          // Keep Titans cleanly in the wide avenues / plaza
          t.root.position.x = THREE.MathUtils.clamp(t.root.position.x, -21, 21);

          // Heavy articulating walk cycle
          t.phase += dt * (t.type === 'abnormal' ? 6.8 : 3.2);
          const s = Math.sin(t.phase);
          t.leftLeg.rotation.x = s * 0.58;
          t.rightLeg.rotation.x = -s * 0.58;
          t.leftArm.rotation.x = -s * 0.52 - (t.type === 'abnormal' ? 0.5 : 0.15);
          t.rightArm.rotation.x = s * 0.52 - (t.type === 'abnormal' ? 0.5 : 0.15);
          t.pelvis.position.y = 6.2 * t.scale + Math.abs(Math.cos(t.phase)) * 0.48 * t.scale;

          // Booming footsteps when close
          t.stompCd -= dt;
          if (Math.abs(s) > 0.92 && t.stompCd <= 0) {
            t.stompCd = t.type === 'abnormal' ? 0.42 : 0.88;
            if (distToPlayer < 45) {
              const proximity = 1 - distToPlayer / 45;
              audio.stomp(0.12 + proximity * 0.25);
              shakeMag = Math.max(shakeMag, proximity * (t.type === 'colossal' ? 0.42 : 0.18));
            }
          }
        } else if (!chasePlayer && mode === 'defense') {
          // Titan reached Wall Maria Gate — pounding the gate!
          t.attackCd -= dt;
          t.leftArm.rotation.x = -1.35 + Math.sin(performance.now() * 0.008) * 0.7;
          t.rightArm.rotation.x = -1.35 - Math.sin(performance.now() * 0.008) * 0.7;
          if (t.attackCd <= 0) {
            t.attackCd = 2.0;
            const dmg = t.type === 'colossal' ? 16 : 6;
            wallHp = Math.max(0, wallHp - dmg);
            audio.stomp(0.38);
            shakeMag = Math.max(shakeMag, 0.35);
            spawnSteam(new THREE.Vector3(0, 10, WALL_Z + 9), 7, 6, 5, 4, 0xd6cab8, 1.4);
            if (wallHp <= 0) { endGame('wall'); return; }
          }
        }

        // Titan Grab / Swipe Threat if player lingers right in front of its mouth/hands!
        if (!player.isTitan && player.invulnT <= 0 && player.slashT <= 0 && distToPlayer < 4.5 * t.scale && Math.abs(player.pos.y - t.height * 0.55) < 4.5 * t.scale) {
          // Check if player is in FRONT of Titan (not behind nape!)
          const toP = player.pos.clone().sub(t.root.position).normalize();
          const tFwd = new THREE.Vector3(Math.sin(t.root.rotation.y), 0, Math.cos(t.root.rotation.y));
          if (toP.dot(tFwd) > 0.35) {
            player.invulnT = 1.6;
            player.hookL = null; player.hookR = null;
            player.vel.copy(tFwd).multiplyScalar(22).add(new THREE.Vector3(0, 14, 0));
            player.gas = Math.max(0, player.gas - 22);
            audio.roar();
            shakeMag = 0.85;
            elDamageFlash.style.opacity = '0.9';
            setTimeout(() => { elDamageFlash.style.opacity = '0'; }, 280);
            showBanner('TITAN SWIPE!', 'Attack from BEHIND to sever the Nape safely!');
          }
        }
      } else {
        // Gentle idle breathing & arm sway on Title Showcase
        t.phase += dt * 1.6;
        t.leftArm.rotation.x = -0.35 + Math.sin(t.phase) * 0.16;
        t.rightArm.rotation.x = -0.25 - Math.sin(t.phase) * 0.16;
        t.head.rotation.y = Math.sin(t.phase * 0.7) * 0.22;
      }
    }

    // Check Wave Cleared!
    if (mode === 'defense' && waveSpawnQueue.length === 0 && titans.every(t => t.dying)) {
      wallHp = Math.min(100, wallHp + 18);
      player.gas = 100; player.bladeDur = 100; player.bladeSets = 4;
      queueWave(wave + 1);
    }

    // Free patrol respawn
    if (mode === 'free' && titans.length < 2) {
      spawnTitan(Math.random() < 0.28 ? 'colossal' : 'pure', (Math.random() - 0.5) * 24, 55 + Math.random() * 40);
    }
  }

  function updateCameraAndHUD(dt, elapsed) {
    if (mode === 'title') {
      // Dramatic cinematic shot over golden-hour Shiganshina with Scout soaring toward Colossal Titan!
      const ang = elapsed * 0.14;
      scout.visible = true;
      scout.position.set(-5.5 + Math.sin(elapsed * 0.6) * 1.8, 18.8 + Math.sin(elapsed * 1.2) * 0.5, -13);
      scout.rotation.set(-0.24, Math.PI - 0.18, 0.16);
      // Stream Survey Corps green cloak back cleanly behind the Scout (rotation.x negative streams toward +Z local!)
      cloakPivot.rotation.x = -0.82 + Math.sin(elapsed * 9) * 0.1;
      cloakLowerPivot.rotation.x = -0.22 + Math.sin(elapsed * 12) * 0.12;

      // Pressurized white ODM gas jet puff behind Scout in showcase!
      if (Math.random() < 0.35) {
        spawnSteam(scout.position.clone().add(new THREE.Vector3(0.4, 1.0, -1.6)), 1, 0.4, 1.6, 0.5, 0xf2f9ff, 0.55);
      }

      // Show taut 3D ODM steel cables anchored to flanking terracotta rooftops!
      positionCable(cableLineL, new THREE.Vector3(scout.position.x - 0.38, scout.position.y + 0.92, scout.position.z), new THREE.Vector3(-27, 22, 16));
      positionCable(cableLineR, new THREE.Vector3(scout.position.x + 0.38, scout.position.y + 0.92, scout.position.z), new THREE.Vector3(27, 26, 12));

      camera.fov = 58;
      camera.updateProjectionMatrix();
      camera.position.set(-10.5 + Math.sin(ang) * 2.5, 19.8, -22 + Math.cos(ang) * 1.5);
      camera.lookAt(1.5, 18.5, 42);
      return;
    }

    // Dynamic Movie FOV kick & banking roll during high-speed ODM swings!
    const spd = player.vel.length();
    const targetFov = THREE.MathUtils.clamp(68 + (spd - 14) * 0.68, 68, 94);
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 6));
    camera.updateProjectionMatrix();

    // Compute camera position (3rd-person dynamic chase or 1st-person visor)
    const lookQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
    const camBack = new THREE.Vector3(0, 0, 1).applyQuaternion(lookQuat);
    const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(lookQuat);
    const sideVel = player.vel.dot(camRight);
    const targetRoll = player.isTitan ? 0 : THREE.MathUtils.clamp(-sideVel * 0.0045, -0.14, 0.14);
    player.camRoll = THREE.MathUtils.lerp(player.camRoll || 0, targetRoll, Math.min(1, dt * 7));

    if (camMode === '3rd') {
      const dist = player.isTitan ? 19.5 : (5.4 + Math.min(3.2, spd * 0.055));
      const hOff = player.isTitan ? 14.5 : 2.25;
      const lookH = player.isTitan ? 11.2 : 1.8;
      const targetPos = player.pos.clone().add(new THREE.Vector3(0, hOff, 0)).addScaledVector(camBack, dist);
      targetPos.y = Math.max(1.2, targetPos.y);
      camera.position.lerp(targetPos, Math.min(1, dt * 16));
      const lookAtPt = player.pos.clone().add(new THREE.Vector3(0, lookH, 0)).addScaledVector(camBack, -20);
      camera.lookAt(lookAtPt);
      camera.rotateZ(player.camRoll);
    } else {
      camera.position.copy(player.pos).add(new THREE.Vector3(0, player.isTitan ? 13.8 : 1.75, 0));
      camera.quaternion.copy(lookQuat);
      camera.rotateZ(player.camRoll);
    }

    // Camera micro-shake on Titan stomps & Nape kills
    if (shakeMag > 0.005) {
      camera.position.x += (Math.random() - 0.5) * shakeMag;
      camera.position.y += (Math.random() - 0.5) * shakeMag;
      shakeMag *= Math.pow(0.02, dt);
    }

    // Speed-lines overlay when boosting / flinging fast
    const speedAlpha = THREE.MathUtils.clamp((spd - 24) / 20, 0, 0.94);
    elSpeedLines.style.opacity = speedAlpha.toFixed(2);

    // Update Reticle & Flanking Twin ODM Grapple Lock Preview Brackets!
    const previewL = !player.isTitan ? (player.hookL || findHookTarget(-1)) : null;
    const previewR = !player.isTitan ? (player.hookR || findHookTarget(1)) : null;
    const previewCenter = !player.isTitan ? findHookTarget(0) : null;
    const anyReady = !!(previewL || previewR || previewCenter);

    elCrosshair.classList.toggle('in-range', anyReady && !(previewCenter && previewCenter.titan));
    elCrosshair.classList.toggle('titan-lock', !!(previewCenter && previewCenter.titan));
    elHookLeftInd.classList.toggle('hooked', !!player.hookL);
    elHookRightInd.classList.toggle('hooked', !!player.hookR);

    function projectGrappleMark(el, target, isHooked) {
      if (!target) { el.classList.add('hidden'); return; }
      const p = target.point.clone().project(camera);
      if (p.z < 1 && Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.94) {
        el.classList.remove('hidden');
        el.classList.toggle('active', isHooked);
        el.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
        el.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else {
        el.classList.add('hidden');
      }
    }
    projectGrappleMark(elGrappleMarkL, previewL, !!player.hookL);
    projectGrappleMark(elGrappleMarkR, previewR, !!player.hookR);

    if (previewCenter && previewCenter.titan) {
      elTargetInfo.classList.remove('hidden');
      elTargetName.textContent = previewCenter.titan.name;
      elTargetDist.textContent = `${Math.round(previewCenter.dist)}m`;
    } else {
      elTargetInfo.classList.add('hidden');
    }

    // Project Nearest Active Titan's Nape Marker onto 2D Screen!
    let nearestT = null, nearestD = 115;
    for (const t of titans) {
      if (t.dying) continue;
      const d = t.root.position.distanceTo(player.pos);
      if (d < nearestD) { nearestD = d; nearestT = t; }
    }
    if (nearestT) {
      const np = getTitanNapePos(nearestT);
      const proj = np.clone().project(camera);
      if (proj.z < 1 && Math.abs(proj.x) < 0.96 && Math.abs(proj.y) < 0.94) {
        elNapeMarker.classList.remove('hidden');
        elNapeMarker.style.left = `${(proj.x * 0.5 + 0.5) * window.innerWidth}px`;
        elNapeMarker.style.top = `${(-proj.y * 0.5 + 0.5) * window.innerHeight}px`;
        elNapeDist.textContent = `NAPE ${Math.round(np.distanceTo(player.pos))}m`;
      } else {
        elNapeMarker.classList.add('hidden');
      }
    } else {
      elNapeMarker.classList.add('hidden');
    }

    // Update HUD Gauges
    document.getElementById('hudForm').textContent = player.isTitan ? '⚡ ATTACK TITAN' : 'SCOUT ODM';
    document.getElementById('hudWave').textContent = mode === 'free' ? 'FREE PATROL' : `WAVE ${wave}`;
    document.getElementById('hudWallPct').textContent = `${Math.round(wallHp)}%`;
    document.getElementById('wallBarFill').style.width = `${wallHp}%`;
    document.getElementById('hudTitansLeft').textContent = String(titans.filter(t => !t.dying).length + waveSpawnQueue.length);
    document.getElementById('hudScore').textContent = score.toLocaleString();
    document.getElementById('hudGasVal').textContent = `${Math.round(player.gas)}%`;
    document.getElementById('barGas').style.width = `${player.gas}%`;
    document.getElementById('hudBladeVal').textContent = `${Math.round(player.bladeDur)}%`;
    document.getElementById('barBlade').style.width = `${player.bladeDur}%`;
    document.getElementById('hudBladeSets').textContent = `(×${player.bladeSets})`;
    document.getElementById('hudSpeed').textContent = String(Math.round(spd * 3.6));

    // Eren Yeager Attack Titan Shift Gauge
    const shiftPct = Math.round(player.shiftGauge);
    document.getElementById('hudShiftVal').textContent = player.isTitan ? `${Math.ceil(player.shiftGauge / 5)}s` : `${shiftPct}%`;
    document.getElementById('barShift').style.width = `${shiftPct}%`;
    const shiftCard = document.getElementById('titanShiftCard');
    shiftCard.classList.toggle('ready', !player.isTitan && shiftPct >= 100);
    shiftCard.classList.toggle('active-titan', player.isTitan);
    document.getElementById('shiftHint').innerHTML = player.isTitan
      ? 'L-CLICK HARDENED PUNCH • <kbd>F</kbd> EJECT'
      : (shiftPct >= 100 ? '⚡ READY! PRESS <kbd>F</kbd> TO TRANSFORM!' : 'SLAY TITANS TO CHARGE SHIFT');

    const elCombo = document.getElementById('hudCombo');
    if (comboTimer > 0) {
      comboTimer -= dt;
      elCombo.classList.toggle('hidden', combo < 2);
      elCombo.textContent = `x${combo}`;
    } else {
      combo = 0;
      elCombo.classList.add('hidden');
    }

    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) elKillBanner.classList.add('hidden');
    }
  }

  // Main Animation Loop
  let lastT = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const rawDt = Math.max(0.001, Math.min((now - lastT) / 1000, 0.05));
    lastT = now;

    // Cinematic slow-motion hitstop on Nape Severance!
    let dt = rawDt;
    if (hitstopT > 0) {
      hitstopT -= rawDt;
      dt = rawDt * 0.14;
    }

    const elapsed = now * 0.001;

    // Animate supply station rings & drifting dust
    supplyRings.forEach((r, idx) => {
      r.scale.setScalar(0.92 + Math.sin(elapsed * 3.2 + idx) * 0.12);
    });
    dustPts.rotation.y = elapsed * 0.012;

    if (mode === 'defense' || mode === 'free') {
      updatePlayer(dt, elapsed);
    }
    updateTitans(dt);
    updateParticles(rawDt);
    updateCameraAndHUD(rawDt, elapsed);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // Optional clean thumbnail capture mode (?cover=1 hides title modal, ?cover=titan showcases Eren's Attack Titan, ?cover=fling showcases ODM dual-wire fling!)
  const coverMode = new URLSearchParams(window.location.search).get('cover');
  if (coverMode === '1') {
    elTitleOverlay.classList.add('hidden');
  } else if (coverMode === 'titan') {
    startGame('free');
    elLockPrompt.classList.add('hidden');
    player.pos.set(0, 0, -14);
    player.yaw = Math.PI;
    triggerTitanTransform();
  } else if (coverMode === 'fling') {
    startGame('free');
    elLockPrompt.classList.add('hidden');
    player.pos.set(0, 20, -48);
    player.yaw = Math.PI;
    player.pitch = -0.05;
    player.vel.set(0, 6, 36);
    camera.position.set(0, 22.2, -55);
    camera.lookAt(0, 20, 0);
    camera.updateMatrixWorld(true);
    fireHook('BOTH');
  }
})();
