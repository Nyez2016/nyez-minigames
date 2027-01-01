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

        const len = this.ctx.sampleRate * 2;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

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

    fanfare() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now + i * 0.11);
        g.gain.setValueAtTime(0.24, now + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.48);
        o.connect(g); g.connect(this.master);
        o.start(now + i * 0.11); o.stop(now + i * 0.11 + 0.5);
      });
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
  // 2. PROCEDURAL PHOTOREALISTIC PBR TEXTURES (DIFFUSE + BUMP MAPS)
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

  function createWallTextures() {
    const drawBlocks = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#161616' : '#3a352e';
      ctx.fillRect(0, 0, w, h);
      const rows = 10, cols = 5, rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off, y = r * rh;
          const v = 96 + Math.floor(Math.sin(r * 7.1 + c * 3.7) * 16 + Math.random() * 14);
          ctx.fillStyle = bump ? `rgb(${v + 60},${v + 60},${v + 60})` : `rgb(${v + 14},${v + 8},${v - 4})`;
          ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
        }
      }
      if (!bump) {
        for (let i = 0; i < 30; i++) {
          const gx = Math.random() * w;
          const grad = ctx.createLinearGradient(gx, 0, gx, h);
          grad.addColorStop(0, 'rgba(20,22,18,0.36)');
          grad.addColorStop(1, 'rgba(24,38,18,0.4)');
          ctx.fillStyle = grad;
          ctx.fillRect(gx, 0, 6 + Math.random() * 16, h);
        }
      }
    };
    return {
      map: makeCanvasTex(512, 512, (ctx, w, h) => drawBlocks(ctx, w, h, false), 4, 2, true),
      bump: makeCanvasTex(512, 512, (ctx, w, h) => drawBlocks(ctx, w, h, true), 4, 2, false),
    };
  }

  function createGrassTextures() {
    const draw = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#606060' : '#3d582c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        if (bump) {
          const b = 70 + Math.floor(Math.random() * 120);
          ctx.fillStyle = `rgb(${b},${b},${b})`;
        } else {
          const g = 72 + Math.floor(Math.random() * 44);
          ctx.fillStyle = `rgb(${Math.floor(g * 0.72)},${g},${Math.floor(g * 0.42)})`;
        }
        ctx.fillRect(x, y, 4 + Math.random() * 12, 3 + Math.random() * 8);
      }
    };
    return {
      map: makeCanvasTex(512, 512, (ctx, w, h) => draw(ctx, w, h, false), 48, 48, true),
      bump: makeCanvasTex(512, 512, (ctx, w, h) => draw(ctx, w, h, true), 48, 48, false),
    };
  }

  function createCobbleTextures() {
    const draw = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#141414' : '#2d2823';
      ctx.fillRect(0, 0, w, h);
      const rows = 12, cols = 9, rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = 72 + Math.floor(Math.random() * 28);
          ctx.fillStyle = bump ? `rgb(${shade + 90},${shade + 90},${shade + 90})` : `rgb(${shade + 12},${shade + 6},${shade - 2})`;
          ctx.beginPath();
          ctx.roundRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4, 4);
          ctx.fill();
        }
      }
    };
    return {
      map: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, false), 14, 14, true),
      bump: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, true), 14, 14, false),
    };
  }

  function createRoofTextures() {
    const draw = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#202020' : '#6c2e1c';
      ctx.fillRect(0, 0, w, h);
      const rows = 14, cols = 12, rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off, y = r * rh, t = Math.random();
          ctx.fillStyle = bump ? `rgb(${120 + Math.floor(t * 90)},${120 + Math.floor(t * 90)},${120 + Math.floor(t * 90)})`
            : `rgb(${150 + Math.floor(t * 36)},${65 + Math.floor(t * 24)},${38 + Math.floor(t * 16)})`;
          ctx.beginPath();
          ctx.roundRect(x + 2, y + 1, cw - 3, rh - 2, [0, 0, 8, 8]);
          ctx.fill();
        }
      }
    };
    return {
      map: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, false), 3, 3, true),
      bump: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, true), 3, 3, false),
    };
  }

  function createHouseFacadeTex(tintHex, warmWindows = true) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = tintHex; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5e584e'; ctx.fillRect(0, h - 38, w, 38);
      ctx.fillStyle = '#362418';
      ctx.fillRect(0, 0, w, 12); ctx.fillRect(0, h * 0.5 - 6, w, 12); ctx.fillRect(0, h - 44, w, 10);
      [0, w * 0.5 - 6, w - 12].forEach(x => ctx.fillRect(x, 0, 12, h - 36));
      ctx.strokeStyle = '#362418'; ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(8, h * 0.5); ctx.lineTo(w * 0.28, 8);
      ctx.moveTo(w - 8, h * 0.5); ctx.lineTo(w * 0.72, 8);
      ctx.stroke();
      [[44, 34], [156, 34], [44, 146], [156, 146]].forEach(([wx, wy], idx) => {
        ctx.fillStyle = '#291b12'; ctx.fillRect(wx - 5, wy - 5, 62, 64);
        const lit = warmWindows && (idx % 3 === 0);
        const wg = ctx.createLinearGradient(wx, wy, wx, wy + 54);
        if (lit) { wg.addColorStop(0, '#ffe4a8'); wg.addColorStop(1, '#d97706'); }
        else { wg.addColorStop(0, '#2a3642'); wg.addColorStop(1, '#121821'); }
        ctx.fillStyle = wg; ctx.fillRect(wx, wy, 52, 54);
        ctx.fillStyle = '#362418'; ctx.fillRect(wx + 24, wy, 4, 54); ctx.fillRect(wx, wy + 25, 52, 4);
      });
    }, 1, 1, true);
  }

  function createFoliageTextures() {
    const draw = (ctx, w, h, bump) => {
      ctx.fillStyle = bump ? '#1e1e1e' : '#182b14';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 480; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        const g = 48 + Math.floor(Math.random() * 58);
        ctx.fillStyle = bump ? `rgb(${80 + Math.floor(Math.random() * 150)},${80 + Math.floor(Math.random() * 150)},${80 + Math.floor(Math.random() * 150)})`
          : `rgb(${Math.floor(g * 0.6)},${g},${Math.floor(g * 0.35)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, 5 + Math.random() * 12, 3 + Math.random() * 7, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    return {
      map: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, false), 2, 2, true),
      bump: makeCanvasTex(256, 256, (ctx, w, h) => draw(ctx, w, h, true), 2, 2, false),
    };
  }

  function createTitanSkinTex(baseRgb, bump = false) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bump ? '#808080' : `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = bump ? (Math.random() < 0.5 ? 'rgba(20,20,20,0.14)' : 'rgba(230,230,230,0.14)')
          : (Math.random() < 0.55 ? 'rgba(85,34,24,0.14)' : 'rgba(235,195,168,0.08)');
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 14, 3 + Math.random() * 8, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = bump ? 'rgba(0,0,0,0.22)' : 'rgba(95,38,28,0.22)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 30; i++) {
        const x = Math.random() * w;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 15, h * 0.35, x - 15, h * 0.7, x, h); ctx.stroke();
      }
    }, 2, 2, !bump);
  }

  function createColossalMuscleTex(bump = false) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bump ? '#303030' : '#4a0d0b';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        const x = (i / 80) * w;
        ctx.strokeStyle = bump ? (i % 6 === 0 ? '#f0f0f0' : (i % 2 === 0 ? '#b8b8b8' : '#252525'))
          : (i % 7 === 0 ? 'rgba(218,186,168,0.52)' : (i % 2 === 0 ? '#8c1c17' : '#3a0908'));
        ctx.lineWidth = i % 7 === 0 ? 1.9 : 3.2;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 12, h * 0.33, x - 12, h * 0.66, x, h); ctx.stroke();
      }
    }, 2, 2, !bump);
  }

  function createOceanTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0e5b78';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        ctx.fillStyle = Math.random() < 0.45 ? 'rgba(120,230,255,0.22)' : 'rgba(6,44,66,0.25)';
        ctx.beginPath();
        ctx.ellipse(x, y, 10 + Math.random() * 26, 2 + Math.random() * 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 26, 26, true);
  }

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
  // 3. THREE.JS SCENE, HDR SKY & DYNAMIC PLAYER-FOLLOWING REAL-TIME SHADOWS
  // =========================================================================
  const canvas = document.getElementById('aotCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 1650);
  const pmrem = new THREE.PMREMGenerator(renderer);

  const hemiLight = new THREE.HemisphereLight(0x9ec0e6, 0x33261b, 0.45);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffc178, 3.1);
  sunLight.position.set(110, 88, 85);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 520;
  sunLight.shadow.camera.left = -180;
  sunLight.shadow.camera.right = 180;
  sunLight.shadow.camera.top = 180;
  sunLight.shadow.camera.bottom = -180;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1380, 32, 20),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false })
  );
  scene.add(skyMesh);

  let sunOffset = new THREE.Vector3(110, 88, 85);
  const TOD_PRESETS = {
    golden: {
      top: '#172c52', mid: '#637ea6', horizon: '#eb9b54', sunCol: '#ffdf9e',
      fogCol: 0xb68b67, fogDensity: 0.0014,
      sunHex: 0xffc178, sunInt: 3.1, sunPos: [110, 84, 85],
      hemiSky: 0x9ec0e6, hemiGnd: 0x33261b, hemiInt: 0.46, exp: 1.05,
    },
    overcast: {
      top: '#1f2937', mid: '#4b5563', horizon: '#8894a2', sunCol: '#d6e2f0',
      fogCol: 0x677280, fogDensity: 0.0021,
      sunHex: 0xd0e2f8, sunInt: 1.85, sunPos: [75, 130, 55],
      hemiSky: 0x9eb0c4, hemiGnd: 0x26292e, hemiInt: 0.65, exp: 0.98,
    },
    crimson: {
      top: '#160910', mid: '#6b1c1c', horizon: '#df5b2c', sunCol: '#ff8c4a',
      fogCol: 0x7c2f1f, fogDensity: 0.0017,
      sunHex: 0xff6e38, sunInt: 3.2, sunPos: [-125, 62, 95],
      hemiSky: 0xe68468, hemiGnd: 0x24130f, hemiInt: 0.44, exp: 1.08,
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
      g.addColorStop(1.0, '#162836');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 42; i++) {
        const cx = Math.random() * w, cy = h * (0.14 + Math.random() * 0.34);
        const rw = 36 + Math.random() * 90, rh = 7 + Math.random() * 14;
        const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
        cg.addColorStop(0, name === 'crimson' ? 'rgba(255,175,130,0.42)' : 'rgba(255,248,238,0.46)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
      }
      const sx = w * 0.66, sy = h * (name === 'crimson' ? 0.48 : 0.36);
      const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 52);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.22, p.sunCol); sg.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 52, 0, Math.PI * 2); ctx.fill();
    }, 1, 1, true);

    skyMesh.material.map = skyTex;
    skyMesh.material.needsUpdate = true;
    scene.fog = new THREE.FogExp2(p.fogCol, p.fogDensity);
    sunLight.color.setHex(p.sunHex);
    sunLight.intensity = p.sunInt;
    sunOffset.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGnd);
    hemiLight.intensity = p.hemiInt;
    renderer.toneMappingExposure = p.exp;

    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
    if (curEnvRT) curEnvRT.dispose();
    curEnvRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = curEnvRT.texture;
  }
  applyTimeOfDay('golden');

  // =========================================================================
  // 4. ENTIRE PARADIS ISLAND 3D WORLD (3 WALLS + FOREST + PLAINS + OCEAN!)
  // =========================================================================
  const wallTex = createWallTextures();
  const grassTex = createGrassTextures();
  const cobbleTex = createCobbleTextures();
  const roofTex = createRoofTextures();
  const foliageTex = createFoliageTextures();
  const oceanTex = createOceanTex();
  const steamSpriteTex = createSteamSpriteTex();

  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex.map, bumpMap: wallTex.bump, bumpScale: 0.52, roughness: 0.9, envMapIntensity: 0.35 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex.map, bumpMap: roofTex.bump, bumpScale: 0.4, roughness: 0.82, envMapIntensity: 0.4 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ map: roofTex.map, color: 0x7c5b48, bumpMap: roofTex.bump, bumpScale: 0.38, roughness: 0.86, envMapIntensity: 0.35 });
  const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex.map, bumpMap: cobbleTex.bump, bumpScale: 0.24, roughness: 0.9, envMapIntensity: 0.3 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.48, metalness: 0.08, envMapIntensity: 0.5 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.38, metalness: 0.88, envMapIntensity: 1.2 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.14, metalness: 0.96, envMapIntensity: 1.5 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.9, envMapIntensity: 0.22 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b2619, roughness: 0.96, envMapIntensity: 0.18 });
  const leafMat = new THREE.MeshStandardMaterial({ map: foliageTex.map, bumpMap: foliageTex.bump, bumpScale: 0.45, roughness: 0.92, envMapIntensity: 0.24 });
  const redwoodLeafMat = new THREE.MeshStandardMaterial({ map: foliageTex.map, color: 0x2f5a2e, bumpMap: foliageTex.bump, bumpScale: 0.5, roughness: 0.9, envMapIntensity: 0.22 });

  const houseFacMats = [
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#cbbba3', true), roughness: 0.88, envMapIntensity: 0.32 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#c1a889', true), roughness: 0.88, envMapIntensity: 0.32 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#b8b0a3', false), roughness: 0.9, envMapIntensity: 0.3 }),
    new THREE.MeshStandardMaterial({ map: createHouseFacadeTex('#d2c0a8', true), roughness: 0.87, envMapIntensity: 0.32 }),
  ];

  // Surrounding Endless Shimmering Ocean!
  const oceanMat = new THREE.MeshStandardMaterial({
    map: oceanTex, color: 0x1680a6, roughness: 0.18, metalness: 0.32, envMapIntensity: 1.35,
  });
  const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -0.35;
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // Paradis Island Landmass (Radius 425m lush grassy island + sandy southern coastline!)
  const ISLAND_R = 425;
  const sandRim = new THREE.Mesh(
    new THREE.CircleGeometry(ISLAND_R + 22, 64),
    new THREE.MeshStandardMaterial({ color: 0xd8c292, roughness: 0.92, envMapIntensity: 0.28 })
  );
  sandRim.rotation.x = -Math.PI / 2;
  sandRim.position.y = -0.14;
  sandRim.receiveShadow = true;
  scene.add(sandRim);

  const islandGround = new THREE.Mesh(
    new THREE.CircleGeometry(ISLAND_R - 8, 64),
    new THREE.MeshStandardMaterial({ map: grassTex.map, bumpMap: grassTex.bump, bumpScale: 0.35, roughness: 0.94, envMapIntensity: 0.22 })
  );
  islandGround.rotation.x = -Math.PI / 2;
  islandGround.position.y = 0;
  islandGround.receiveShadow = true;
  scene.add(islandGround);

  // White shimmering surf line along the Southern Ocean Beach (z ≈ 428)
  const surfLine = new THREE.Mesh(
    new THREE.RingGeometry(ISLAND_R + 14, ISLAND_R + 21, 64),
    new THREE.MeshBasicMaterial({ color: 0xdbf8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  surfLine.rotation.x = -Math.PI / 2;
  surfLine.position.y = -0.05;
  scene.add(surfLine);

  // Cobblestone plazas for Mitras (Center), Trost (South Rose), Shiganshina (South Maria)
  function addPlaza(x, z, w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cobbleMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.04, z);
    m.receiveShadow = true;
    scene.add(m);
  }
  addPlaza(0, 0, 118, 118);       // Mitras Royal Capital (Wall Sina)
  addPlaza(0, 188, 116, 86);      // Trost District (Wall Rose South)
  addPlaza(0, 304, 118, 96);      // Shiganshina District (Wall Maria South)
  addPlaza(120, -45, 76, 68);     // 104th Cadet Training Grounds

  // Colliders & ODM Grapple Targets across the entire island!
  const buildings = [];     // { minX, maxX, minZ, maxZ, roofY }
  const wallColliders = []; // { cx, cz, r, halfThick, h, gateAngles: number[] }
  const grappleMeshes = [];
  const worldAnchors = [];

  function registerBoxCollider(cx, cz, w, d, h) {
    buildings.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5, roofY: h });
    const ah = Math.min(h + 1.5, 52);
    worldAnchors.push(new THREE.Vector3(cx - w * 0.5, ah, cz));
    worldAnchors.push(new THREE.Vector3(cx + w * 0.5, ah, cz));
    worldAnchors.push(new THREE.Vector3(cx, ah, cz - d * 0.5));
    worldAnchors.push(new THREE.Vector3(cx, ah, cz + d * 0.5));
  }

  // --- BUILD THE THREE CONCENTRIC WALLS: SINA (85m), ROSE (185m), MARIA (310m) ---
  const R_SINA = 85, R_ROSE = 185, R_MARIA = 310;

  function buildConcentricWall(radius, height, thick, segments, gateIndices) {
    const segArc = (Math.PI * 2) / segments;
    const segLen = 2 * radius * Math.sin(segArc * 0.5) + 1.4;
    const gateAngles = [];

    for (let i = 0; i < segments; i++) {
      const ang = i * segArc;
      const cx = Math.sin(ang) * radius;
      const cz = Math.cos(ang) * radius;

      if (gateIndices.includes(i)) {
        gateAngles.push(ang);
        // Gate Arch Top Bridge (24m tall archway so even Titans & Eren can pass underneath!)
        const topH = height - 24;
        const arch = new THREE.Mesh(new THREE.BoxGeometry(segLen, topH, thick), wallMat);
        arch.position.set(cx, 24 + topH * 0.5, cz);
        arch.rotation.y = ang;
        arch.castShadow = true; arch.receiveShadow = true;
        scene.add(arch); grappleMeshes.push(arch);
        worldAnchors.push(new THREE.Vector3(cx, height - 2, cz));
        continue;
      }

      const seg = new THREE.Mesh(new THREE.BoxGeometry(segLen, height, thick), wallMat);
      seg.position.set(cx, height * 0.5, cz);
      seg.rotation.y = ang;
      seg.castShadow = true; seg.receiveShadow = true;
      scene.add(seg); grappleMeshes.push(seg);
      worldAnchors.push(new THREE.Vector3(cx, height - 2, cz));

      // Top battlement cannon on every 3rd segment
      if (i % 3 === 0) {
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 4.6, 10), ironMat);
        cannon.position.set(cx, height + 1.2, cz);
        cannon.rotation.y = ang;
        cannon.rotation.x = Math.PI * 0.5;
        scene.add(cannon);
      }
    }
    wallColliders.push({ radius, halfThick: thick * 0.5 + 0.8, height, gateAngles, gateHalfArc: segArc * 0.52 });
  }

  // Gate at South (i=0 -> ang=0 -> z=+R), East, North, West — ALL 3 CANON WALLS ARE 50.0 METERS TALL!
  buildConcentricWall(R_SINA, 50, 12, 24, [0, 6, 12, 18]);
  buildConcentricWall(R_ROSE, 50, 13, 32, [0, 8, 16, 24]);
  buildConcentricWall(R_MARIA, 50, 14, 40, [0, 10, 20, 30]);

  // --- HELPER: REAL 1:1 CANON MEDIEVAL HOUSES (8m-11m walls + 3m-4m terracotta roofs = dwarfed 5x by 50m Wall Maria!) ---
  function createHouse(x, z, w, d, h, style = 'normal') {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    const facMat = style === 'yeager'
      ? houseFacMats[0]
      : (style === 'royal' ? marbleMat : houseFacMats[Math.floor(Math.random() * houseFacMats.length)]);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facMat);
    body.position.y = h * 0.5;
    body.castShadow = true; body.receiveShadow = true;
    grp.add(body); grappleMeshes.push(body);

    const roofH = Math.min(4.8, Math.max(2.6, Math.min(w, d) * 0.34));
    const rMat = style === 'royal' ? new THREE.MeshStandardMaterial({ color: 0x2d4e78, roughness: 0.55 }) : (Math.random() < 0.78 ? roofMat : darkRoofMat);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.54, roofH, 4), rMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = h + roofH * 0.5;
    roof.castShadow = true; roof.receiveShadow = true;
    grp.add(roof); grappleMeshes.push(roof);

    scene.add(grp);
    registerBoxCollider(x, z, w, d, h + roofH * 0.34);
  }

  // 1. MITRAS ROYAL CAPITAL (Center of Wall Sina — real 1:1 proportions)
  const palace = new THREE.Mesh(new THREE.BoxGeometry(28, 18, 24), marbleMat);
  palace.position.set(0, 9, -18); palace.castShadow = true; palace.receiveShadow = true;
  scene.add(palace); grappleMeshes.push(palace);
  registerBoxCollider(0, -18, 28, 24, 19);
  const palaceDome = new THREE.Mesh(new THREE.SphereGeometry(9, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.32, metalness: 0.78 }));
  palaceDome.position.set(0, 18, -18); palaceDome.castShadow = true;
  scene.add(palaceDome);
  [[-36, -24, 12, 11, 10], [36, -24, 12, 11, 10], [-38, 16, 13, 11, 9.5], [38, 16, 13, 11, 9.5], [-24, 44, 12, 11, 9], [24, 44, 12, 11, 9]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h, 'royal'));

  // 2. TROST DISTRICT (Wall Rose South — authentic 8m-11m 2-3 story houses dwarfed by 50m Wall Rose & 15m Titans!)
  [
    [-26, 162, 12, 10, 9], [-46, 166, 13, 11, 10.5], [26, 162, 12, 11, 9.5], [46, 166, 13, 11, 8.5],
    [-26, 190, 11, 11, 11], [-46, 194, 13, 11, 9], [26, 190, 12, 11, 10], [46, 194, 13, 11, 11.5],
    [-28, 218, 12, 11, 8.5], [28, 218, 12, 11, 9.5],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));

  // 3. SHIGANSHINA DISTRICT (Wall Maria South — authentic 8m-11m medieval houses dwarfed 5x by 50m Wall Maria & 60m Colossal!)
  createHouse(-25, 294, 11, 10, 8.2, 'yeager'); // The Yeager Family Home (2-story ~11m with roof!)
  [
    [-46, 270, 12, 11, 9.2], [-25, 268, 11, 10, 8.6], [25, 268, 12, 11, 10.2], [46, 270, 12, 11, 8.8],
    [-46, 296, 13, 11, 10.8], [46, 296, 13, 11, 10.0],
    [-26, 324, 12, 11, 9.0], [-48, 326, 13, 11, 9.8], [26, 324, 12, 11, 10.5], [48, 326, 13, 11, 9.2],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));

  // Shiganshina Bell Tower (x=24, z=288 — realistic 24m stone tower + 7m spire = 31m, below 50m Wall Maria!)
  const bellBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 24, 7.2), wallMat);
  bellBase.position.set(24, 12, 288); bellBase.castShadow = true; bellBase.receiveShadow = true;
  scene.add(bellBase); grappleMeshes.push(bellBase);
  const bellSpire = new THREE.Mesh(new THREE.ConeGeometry(5.5, 8.5, 4), roofMat);
  bellSpire.rotation.y = Math.PI * 0.25; bellSpire.position.set(24, 28.2, 288); bellSpire.castShadow = true;
  scene.add(bellSpire); grappleMeshes.push(bellSpire);
  registerBoxCollider(24, 288, 7.2, 7.2, 25.5);

  // 4. 104TH CADET TRAINING GROUNDS (x=120, z=-45)
  [
    [94, -68, 12, 10, 8], [146, -68, 12, 10, 8], [94, -22, 12, 10, 8],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));
  // 4 Tall Wooden ODM Grapple Scaffolding Towers (20m tall)
  [[104, -56], [136, -56], [104, -32], [136, -32]].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(4.5, 20, 4.5), woodMat);
    tower.position.set(tx, 10, tz); tower.castShadow = true; tower.receiveShadow = true;
    scene.add(tower); grappleMeshes.push(tower);
    registerBoxCollider(tx, tz, 4.5, 4.5, 20.2);
  });

  // 5. THE FOREST OF GIANT TREES — CANON 80-METER ANCIENT REDWOODS (30m TALLER THAN 50M WALL MARIA!!)
  const giantTreeCoords = [];
  for (let i = 0; i < 38; i++) {
    const ang = 4.72 + (i / 38) * 0.95;
    const rad = 205 + ((i * 37) % 88);
    const tx = Math.sin(ang) * rad;
    const tz = Math.cos(ang) * rad;
    giantTreeCoords.push([tx, tz]);
    const h = 76 + (i % 5) * 3; // Exact Canon 76m–88m Giant Trees!
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 4.6, h, 8), barkMat);
    trunk.position.set(tx, h * 0.5, tz);
    trunk.castShadow = true; trunk.receiveShadow = true;
    scene.add(trunk); grappleMeshes.push(trunk);

    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(15 + (i % 3) * 3.5, 1), redwoodLeafMat);
    canopy.scale.set(1.25, 0.72, 1.25);
    canopy.position.set(tx, h + 4, tz);
    canopy.castShadow = true;
    scene.add(canopy); grappleMeshes.push(canopy);

    // High-altitude treetop ODM grapple anchors up to 68m!
    worldAnchors.push(new THREE.Vector3(tx, 36, tz));
    worldAnchors.push(new THREE.Vector3(tx, 58, tz));
    buildings.push({ minX: tx - 4.2, maxX: tx + 4.2, minZ: tz - 4.2, maxZ: tz + 4.2, roofY: h });
  }

  // 6. UTGARD CASTLE RUINS (East Plains: x=228, z=85)
  const utgardKeep = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 28, 12), wallMat);
  utgardKeep.position.set(228, 14, 85); utgardKeep.castShadow = true; utgardKeep.receiveShadow = true;
  scene.add(utgardKeep); grappleMeshes.push(utgardKeep);
  registerBoxCollider(228, 85, 24, 24, 28.5);

  // 7. THE ICONIC GREAT TREE ON SHIGANSHINA'S HILL (Birth Dream in Ch. 1 & Eren's Final Rest in Ch. 10!)
  const HILL_TREE_POS = new THREE.Vector3(-56, 0, 246);
  const hillTreeGrp = new THREE.Group();
  hillTreeGrp.position.copy(HILL_TREE_POS);
  const hillMound = new THREE.Mesh(new THREE.CylinderGeometry(14, 22, 3.2, 16), new THREE.MeshStandardMaterial({ map: grassTex.map, roughness: 0.94 }));
  hillMound.position.y = 1.2; hillMound.receiveShadow = true;
  hillTreeGrp.add(hillMound);
  const greatTrunk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.5, 16, 10), barkMat);
  greatTrunk.position.y = 9.5; greatTrunk.castShadow = true; greatTrunk.receiveShadow = true;
  hillTreeGrp.add(greatTrunk); grappleMeshes.push(greatTrunk);
  [[0, 19, 0, 8.2], [-5.2, 16.5, 2.4, 5.6], [5.4, 17, -2.2, 5.8], [1.2, 22, -1.6, 5.2]].forEach(([cx, cy, cz, cr]) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 1), leafMat);
    crown.scale.set(1.22, 0.78, 1.18); crown.position.set(cx, cy, cz); crown.castShadow = true;
    hillTreeGrp.add(crown); grappleMeshes.push(crown);
  });
  // Peaceful resting stone beneath the Hilltop Tree (revealed in Chapter 10 finale)
  const restStone = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.55), wallMat);
  restStone.position.set(2.4, 3.4, 2.2); restStone.rotation.y = 0.5; restStone.visible = false;
  hillTreeGrp.add(restStone);
  scene.add(hillTreeGrp);
  worldAnchors.push(new THREE.Vector3(HILL_TREE_POS.x, 18, HILL_TREE_POS.z));

  // Regular European Oak Trees across Towns & Plains
  const townTrees = [
    [-18, 280], [18, 280], [-18, 312], [18, 312], [-18, 176], [18, 176], [-18, 206], [18, 206],
    [-22, 16], [22, 16], [148, -40], [116, -72], [-95, 250], [95, 250], [180, 140], [-110, 355], [110, 355],
  ];
  townTrees.forEach(([tx, tz]) => {
    const g = new THREE.Group(); g.position.set(tx, 0, tz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 7.6, 8), barkMat);
    tr.position.y = 3.8; tr.castShadow = true; g.add(tr); grappleMeshes.push(tr);
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 1), leafMat);
    cr.position.y = 8.8; cr.scale.set(1.15, 0.9, 1.1); cr.castShadow = true; g.add(cr); grappleMeshes.push(cr);
    scene.add(g);
    worldAnchors.push(new THREE.Vector3(tx, 9.5, tz));
  });

  // Survey Corps Supply Stations across Paradis Island!
  const supplyStations = [
    new THREE.Vector3(0, 0, 274),    // Shiganshina
    new THREE.Vector3(0, 0, 186),    // Trost
    new THREE.Vector3(120, 0, -45),  // 104th Cadet Grounds
    new THREE.Vector3(-210, 0, 90),  // Forest of Giant Trees
    new THREE.Vector3(0, 0, 20),     // Mitras Royal Plaza
  ];
  const supplyRings = [];
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.65, metalness: 0.25 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22d38a, transparent: true, opacity: 0.72 });
  supplyStations.forEach(pos => {
    const g = new THREE.Group(); g.position.copy(pos);
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.8), crateMat);
    box.position.y = 0.7; box.castShadow = true; g.add(box);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 10, 28), beaconMat);
    ring.rotation.x = Math.PI * 0.5; ring.position.y = 0.35; g.add(ring);
    supplyRings.push(ring);
    scene.add(g);
  });

  // 3D Glowing Story Objective Sky-Beacon (Guides you smoothly anywhere on Paradis Island!)
  const objBeaconGrp = new THREE.Group();
  objBeaconGrp.visible = false;
  scene.add(objBeaconGrp);
  const objBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.2, 160, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  objBeam.position.y = 80;
  objBeaconGrp.add(objBeam);
  const objRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.32, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xffdf5e })
  );
  objRingMesh.rotation.x = Math.PI * 0.5;
  objRingMesh.position.y = 1.2;
  objBeaconGrp.add(objRingMesh);
  const keyPropMesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.65, 0.18, 32, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xd97706, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.2 })
  );
  keyPropMesh.position.y = 2.0;
  objBeaconGrp.add(keyPropMesh);

  // =========================================================================
  // 5. STEAM, SPARKS & DUST PARTICLE SYSTEM
  // =========================================================================
  const particles = [];
  const sparkGeo = new THREE.BoxGeometry(0.18, 0.18, 0.8);

  function spawnSteam(pos, count = 6, spread = 2.2, scale = 4.2, rise = 5.5, colorHex = 0xf4f1ec, lifeSec = 1.6) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({ map: steamSpriteTex, color: colorHex, transparent: true, opacity: 0.72, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set(pos.x + (Math.random() - 0.5) * spread, pos.y + (Math.random() - 0.5) * spread * 0.7, pos.z + (Math.random() - 0.5) * spread);
      const s = scale * (0.7 + Math.random() * 0.7);
      sp.scale.set(s, s, 1);
      scene.add(sp);
      particles.push({
        mesh: sp, isSprite: true,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.5, rise * (0.65 + Math.random() * 0.65), (Math.random() - 0.5) * 3.5),
        life: lifeSec * (0.75 + Math.random() * 0.5), maxLife: lifeSec, grow: 3.4,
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
      } else p.mesh.scale.setScalar(frac);
    }
  }

  // =========================================================================
  // 6. REALISTIC SCULPTED 3D TITANS (WOODEN DUMMY / PURE / ABNORMAL / COLOSSAL)
  // =========================================================================
  const skinBumpTex = createTitanSkinTex([128, 128, 128], true);
  const titanSkinMats = [
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([184, 134, 106]), bumpMap: skinBumpTex, bumpScale: 0.24, roughness: 0.66, envMapIntensity: 0.26 }),
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([168, 120, 96]), bumpMap: skinBumpTex, bumpScale: 0.26, roughness: 0.7, envMapIntensity: 0.24 }),
    new THREE.MeshStandardMaterial({ map: createTitanSkinTex([196, 146, 118]), bumpMap: skinBumpTex, bumpScale: 0.22, roughness: 0.64, envMapIntensity: 0.28 }),
  ];
  const dummyWoodMat = new THREE.MeshStandardMaterial({ color: 0x8f663e, roughness: 0.9, envMapIntensity: 0.2 });
  const colossalMat = new THREE.MeshStandardMaterial({
    map: createColossalMuscleTex(false), bumpMap: createColossalMuscleTex(true),
    bumpScale: 0.52, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.48,
  });
  const boneArmorMat = new THREE.MeshStandardMaterial({ color: 0xc9b99e, roughness: 0.62, envMapIntensity: 0.3 });
  const hairMats = [
    new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.94 }),
    new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0x7c5e35, roughness: 0.92 }),
  ];
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.38 });
  const darkSocketMat = new THREE.MeshStandardMaterial({ color: 0x140808, roughness: 0.95 });
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xf7e6c4 });
  const napeGlowMat = new THREE.MeshStandardMaterial({ color: 0x7c1515, emissive: 0x6b1010, emissiveIntensity: 0.55, roughness: 0.5 });

  const titans = [];
  const titanHitMeshes = [];

  function spawnTitan(type = 'pure', x = 0, z = 320, patrolCenter = null) {
    const isBoss = type === 'colossal';
    const isAbnormal = type === 'abnormal';
    const isDummy = type === 'dummy';
    // EXACT 1:1 CANON MOVIE HEIGHTS (Rig base height = 14.24 units -> scale = meters / 14.24!)
    // Colossal Titan = 60.0m (peeks 10 full meters OVER 50m Wall Maria!)
    // Pure Titans = 7m, 10m, 12m, 15m canon class sizes! Abnormal = 10m-14m! Dummies = 13m!
    const pureClasses = [7, 10, 12, 15];
    const targetMeters = isBoss ? 60.0 : (isDummy ? 13.0 : (isAbnormal ? (10.5 + Math.random() * 3.5) : pureClasses[Math.floor(Math.random() * pureClasses.length)]));
    const scale = targetMeters / 14.24;
    const baseHeight = targetMeters;

    const root = new THREE.Group();
    root.position.set(x, 0, z);
    const bodyMat = isDummy ? dummyWoodMat : (isBoss ? colossalMat : titanSkinMats[Math.floor(Math.random() * titanSkinMats.length)]);

    const pelvis = new THREE.Group(); pelvis.position.y = 6.2 * scale; root.add(pelvis);
    const hipMesh = new THREE.Mesh(new THREE.SphereGeometry(1.42 * scale, 14, 12), bodyMat);
    hipMesh.scale.set(1.16, 0.88, 0.84); hipMesh.castShadow = true; pelvis.add(hipMesh);

    const torso = new THREE.Group(); torso.position.y = 0.72 * scale; pelvis.add(torso);
    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(1.46 * scale, 1.18 * scale, 2.5 * scale, 14), bodyMat);
    abdomen.position.y = 1.1 * scale; abdomen.scale.set(1.06, 1, 0.8); abdomen.castShadow = true; torso.add(abdomen);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.88 * scale, 16, 14), bodyMat);
    chest.scale.set(1.26, 1.08, 0.82); chest.position.y = 3.05 * scale; chest.castShadow = true; torso.add(chest);

    const traps = new THREE.Mesh(new THREE.ConeGeometry(2.05 * scale, 1.9 * scale, 12), bodyMat);
    traps.scale.set(1.12, 1, 0.62); traps.position.set(0, 4.35 * scale, -0.05 * scale); torso.add(traps);

    if (isBoss) {
      const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 2.4 * scale, 0.35 * scale), boneArmorMat);
      sternum.position.set(0, 3.1 * scale, 1.48 * scale); torso.add(sternum);
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry((1.72 - i * 0.14) * scale, 0.13 * scale, 8, 16, Math.PI * 1.1), boneArmorMat);
        rib.position.set(0, (3.65 - i * 0.52) * scale, 0.16 * scale); rib.rotation.x = Math.PI * 0.5; torso.add(rib);
      }
    }

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.88 * scale, 1.35 * scale, 12), bodyMat);
    neck.position.set(0, 5.0 * scale, 0.08 * scale); torso.add(neck);
    const napeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2 * scale, 1.15 * scale, 0.6 * scale), napeGlowMat);
    napeMesh.position.set(0, 5.0 * scale, -0.58 * scale); torso.add(napeMesh);

    const head = new THREE.Group(); head.position.set(0, 6.0 * scale, 0.22 * scale); torso.add(head);
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.06 * scale, 16, 14), bodyMat);
    cranium.scale.set(0.86, 1.08, 0.98); cranium.position.y = 0.18 * scale; cranium.castShadow = true; head.add(cranium);
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * scale, 0.54 * scale, 0.92 * scale, 10), bodyMat);
    jaw.position.set(0, -0.44 * scale, 0.18 * scale); head.add(jaw);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.26 * scale, 0.24 * scale, 0.42 * scale), isBoss ? boneArmorMat : bodyMat);
    brow.position.set(0, 0.34 * scale, 0.86 * scale); head.add(brow);

    [-0.34, 0.34].forEach(ex => {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 8, 8), darkSocketMat);
      sock.position.set(ex * scale, 0.14 * scale, 0.88 * scale); head.add(sock);
      if (!isDummy) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 8, 8), eyeGlowMat);
        eye.position.set(ex * scale, 0.14 * scale, 1.03 * scale); head.add(eye);
      }
    });
    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.98 * scale, 0.34 * scale, 0.44 * scale), darkSocketMat);
    mouthCavity.position.set(0, -0.46 * scale, 0.84 * scale); head.add(mouthCavity);
    for (let ti = -3; ti <= 3; ti++) {
      const tUp = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.13 * scale, 0.14 * scale), teethMat);
      tUp.position.set(ti * 0.13 * scale, -0.36 * scale, 1.02 * scale); head.add(tUp);
    }
    if (!isBoss && !isDummy) {
      const hMat = hairMats[Math.floor(Math.random() * hairMats.length)];
      const hair = new THREE.Mesh(new THREE.SphereGeometry(1.12 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hMat);
      hair.position.set(0, 0.24 * scale, -0.08 * scale); head.add(hair);
    }

    function buildArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * 2.15 * scale, 3.8 * scale, 0); torso.add(sh);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.44 * scale, 3.15 * scale, 10), bodyMat);
      upper.position.y = -1.55 * scale; upper.castShadow = true; sh.add(upper);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.32 * scale, 3.05 * scale, 10), bodyMat);
      fore.position.set(0, -4.45 * scale, 0.34 * scale); fore.rotation.x = -0.22; fore.castShadow = true; sh.add(fore);
      return sh;
    }
    const leftArm = buildArm(-1), rightArm = buildArm(1);

    function buildLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.9 * scale, 0, 0); pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.82 * scale, 0.56 * scale, 3.35 * scale, 12), bodyMat);
      thigh.position.y = -1.65 * scale; thigh.castShadow = true; hip.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * scale, 0.36 * scale, 3.1 * scale, 12), bodyMat);
      shin.position.y = -4.7 * scale; shin.castShadow = true; hip.add(shin);
      return hip;
    }
    const leftLeg = buildLeg(-1), rightLeg = buildLeg(1);

    root.rotation.y = Math.PI;
    scene.add(root);
    root.updateMatrixWorld(true);

    const titan = {
      id: Math.random().toString(36).slice(2),
      type,
      name: isDummy ? '13M TRAINING DUMMY' : isBoss ? '60M COLOSSAL TITAN' : isAbnormal ? `${Math.round(baseHeight)}M ABNORMAL` : `${Math.round(baseHeight)}M TITAN`,
      root, pelvis, torso, head, napeMesh, leftArm, rightArm, leftLeg, rightLeg,
      scale, height: baseHeight,
      hp: isBoss ? 340 : 100, maxHp: isBoss ? 340 : 100,
      speed: isDummy ? 0 : (isBoss ? 4.2 : (isAbnormal ? 11.2 : 6.0)),
      patrolCenter: patrolCenter ? patrolCenter.clone() : new THREE.Vector3(x, 0, z),
      phase: Math.random() * Math.PI * 2,
      stompCd: 0, staggerT: 0, steamT: 0, dying: false, deathT: 0,
      hitBoxMeshes: [chest, abdomen, cranium, napeMesh],
    };
    titan.hitBoxMeshes.forEach(m => { m.userData.titan = titan; titanHitMeshes.push(m); });
    titans.push(titan);
    if (!isDummy) spawnSteam(new THREE.Vector3(x, baseHeight * 0.5, z), isBoss ? 24 : 8, 5 * scale, 6 * scale, 6, 0xf2ebe2, 2.0);
    if (isBoss) audio.roar();
    return titan;
  }

  function getTitanNapePos(t, out = new THREE.Vector3()) {
    t.napeMesh.getWorldPosition(out);
    return out;
  }

  // =========================================================================
  // 7. EREN YEAGER (HUMAN + PROGRESSIVE GEAR) & 15-METER ATTACK TITAN FORM
  // =========================================================================
  const scout = new THREE.Group();
  scene.add(scout);

  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x1a4735, roughness: 0.85, side: THREE.DoubleSide });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x7b5434, roughness: 0.82 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x61665e, roughness: 0.88 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b1b11, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca988, roughness: 0.65 });
  const erenHairMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.86 });
  const erenEyeMat = new THREE.MeshBasicMaterial({ color: 0x22e39a });
  const keyGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.25, metalness: 0.9 });

  const scShirt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.32), shirtMat);
  scShirt.position.y = 1.24; scShirt.castShadow = true; scout.add(scShirt);
  const scTorso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.38), jacketMat);
  scTorso.position.y = 1.34; scTorso.castShadow = true; scout.add(scTorso);
  [-0.18, 0.18].forEach(sx => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.41), strapMat);
    strap.position.set(sx, 1.24, 0); scout.add(strap);
  });
  const basementKey = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.22, 8), keyGoldMat);
  basementKey.position.set(0, 1.32, -0.2); scout.add(basementKey);

  const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), skinMat);
  scHead.position.y = 1.84; scHead.castShadow = true; scout.add(scHead);
  [-0.085, 0.085].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), erenEyeMat);
    eye.position.set(ex, 1.84, -0.22); scout.add(eye);
  });
  const scHair = new THREE.Mesh(new THREE.SphereGeometry(0.268, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), erenHairMat);
  scHair.position.set(0, 1.87, 0.02); scout.add(scHair);
  [[-0.11, 1.9, -0.22, 0.35], [0.11, 1.9, -0.22, -0.35], [-0.18, 1.78, -0.1, 0.22], [0.18, 1.78, -0.1, -0.22], [0, 1.76, 0.23, 0]].forEach(([hx, hy, hz, rz]) => {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), erenHairMat);
    bang.position.set(hx, hy, hz); bang.rotation.x = Math.PI; bang.rotation.z = rz; scout.add(bang);
  });

  const scLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.86, 8), pantsMat);
  scLegL.position.set(-0.16, 0.45, 0); scLegL.castShadow = true; scout.add(scLegL);
  const scLegR = scLegL.clone(); scLegR.position.x = 0.16; scout.add(scLegR);
  const scBootL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.38, 8), bootMat);
  scBootL.position.set(-0.16, 0.2, 0.02); scout.add(scBootL);
  const scBootR = scBootL.clone(); scBootR.position.x = 0.16; scout.add(scBootR);

  // Gear group (hidden in Chapter 1 Boyhood, unlocked in Chapter 2 Cadet!)
  const odmGearGroup = new THREE.Group();
  scout.add(odmGearGroup);
  [-0.4, 0.4].forEach(sx => {
    const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.96), steelMat);
    scabbard.position.set(sx, 0.94, 0.08); scabbard.rotation.x = 0.28; odmGearGroup.add(scabbard);
    const gasTank = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.68, 10), steelMat);
    gasTank.rotation.x = Math.PI * 0.5 + 0.28; gasTank.position.set(sx * 1.08, 1.04, 0.12); odmGearGroup.add(gasTank);
  });
  [-0.46, 0.46].forEach(bx => {
    const bg = new THREE.Group(); bg.position.set(bx, 1.18, -0.22); odmGearGroup.add(bg);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 8), ironMat);
    hilt.rotation.x = Math.PI * 0.5; bg.add(hilt);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 1.25), steelMat);
    blade.position.z = -0.68; bg.add(blade);
  });

  // Season 4 Adult Eren Black Long Coat & Long Flowing Hair / Man-Bun (Chapters 8-10!)
  const s4CoatMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.78, envMapIntensity: 0.32 });
  const s4CoatGroup = new THREE.Group();
  s4CoatGroup.visible = false;
  scout.add(s4CoatGroup);
  const s4CoatUpper = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.42), s4CoatMat);
  s4CoatUpper.position.y = 1.26; s4CoatUpper.castShadow = true; s4CoatGroup.add(s4CoatUpper);
  const s4CoatTail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.64, 0.38), s4CoatMat);
  s4CoatTail.position.set(0, 0.66, 0.04); s4CoatTail.castShadow = true; s4CoatGroup.add(s4CoatTail);

  const s4HairGroup = new THREE.Group();
  s4HairGroup.visible = false;
  scout.add(s4HairGroup);
  const manBun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), erenHairMat);
  manBun.position.set(0, 1.92, 0.28); s4HairGroup.add(manBun);
  [[-0.22, 1.66, -0.05], [0.22, 1.66, -0.05], [-0.15, 1.64, 0.16], [0.15, 1.64, 0.16], [0, 1.62, 0.22]].forEach(([hx, hy, hz]) => {
    const lock = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 6), erenHairMat);
    lock.position.set(hx, hy, hz); lock.rotation.x = Math.PI; s4HairGroup.add(lock);
  });

  // Survey Corps Green Cloak (unlocked in Chapter 4 Scout Regiment!)
  const cloakPivot = new THREE.Group();
  cloakPivot.position.set(0, 1.58, 0.18);
  scout.add(cloakPivot);
  const cloakUpper = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.62), cloakMat);
  cloakUpper.position.set(0, -0.31, 0.04); cloakPivot.add(cloakUpper);
  const wingsEmblem = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), new THREE.MeshBasicMaterial({ color: 0xe2eef8, side: THREE.DoubleSide }));
  wingsEmblem.position.set(0, -0.3, 0.055); cloakPivot.add(wingsEmblem);
  const cloakLowerPivot = new THREE.Group();
  cloakLowerPivot.position.set(0, -0.6, 0.04); cloakPivot.add(cloakLowerPivot);
  const cloakLower = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.56), cloakMat);
  cloakLower.position.set(0, -0.28, 0); cloakLowerPivot.add(cloakLower);

  const slashRingMat = new THREE.MeshBasicMaterial({ color: 0xdff7ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const slashRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 3.3, 32), slashRingMat);
  slashRing.rotation.x = Math.PI * 0.5; slashRing.position.y = 1.2; scout.add(slashRing);

  // --- PLAYABLE 15-METER EREN YEAGER ATTACK TITAN RIG ---
  const attackTitan = new THREE.Group();
  attackTitan.visible = false;
  scene.add(attackTitan);

  const atSkinMat = new THREE.MeshStandardMaterial({ map: createTitanSkinTex([186, 136, 108]), bumpMap: skinBumpTex, bumpScale: 0.3, roughness: 0.62, envMapIntensity: 0.28 });
  const atHairMat = new THREE.MeshStandardMaterial({ color: 0x1b1411, roughness: 0.9 });
  const atEyeMat = new THREE.MeshBasicMaterial({ color: 0x22ff99 });
  const atHardMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.35 });

  const AT_S = 15.0 / 14.24; // EXACT 15.0-METER CANON ATTACK TITAN!
  const atPelvis = new THREE.Group(); atPelvis.position.y = 6.2 * AT_S; attackTitan.add(atPelvis);
  const atHip = new THREE.Mesh(new THREE.SphereGeometry(1.32 * AT_S, 14, 12), atSkinMat);
  atHip.scale.set(1.08, 0.85, 0.82); atHip.castShadow = true; atPelvis.add(atHip);
  const atTorso = new THREE.Group(); atTorso.position.y = 0.75 * AT_S; atPelvis.add(atTorso);
  const atAbs = new THREE.Mesh(new THREE.CylinderGeometry(1.42 * AT_S, 1.06 * AT_S, 2.55 * AT_S, 14), atSkinMat);
  atAbs.position.y = 1.15 * AT_S; atAbs.castShadow = true; atTorso.add(atAbs);
  const atChest = new THREE.Mesh(new THREE.SphereGeometry(1.86 * AT_S, 16, 14), atSkinMat);
  atChest.scale.set(1.24, 1.08, 0.8); atChest.position.y = 3.15 * AT_S; atChest.castShadow = true; atTorso.add(atChest);

  // Founding Titan Glowing Bone Spine & Ribcage Aura (Unlocked in Chapter 9: The Rumbling!)
  const foundingSpineGrp = new THREE.Group();
  foundingSpineGrp.visible = false;
  atTorso.add(foundingSpineGrp);
  const fBoneMat = new THREE.MeshStandardMaterial({ color: 0xf4eee2, emissive: 0xffc864, emissiveIntensity: 0.45, roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry((2.4 + i * 0.28) * AT_S, 0.18 * AT_S, 8, 18, Math.PI * 1.25), fBoneMat);
    arc.position.set(0, (4.4 - i * 0.72) * AT_S, 1.1 * AT_S);
    arc.rotation.y = Math.PI * 0.5;
    foundingSpineGrp.add(arc);
  }
  const atNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * AT_S, 0.84 * AT_S, 1.3 * AT_S, 12), atSkinMat);
  atNeck.position.set(0, 4.95 * AT_S, -0.05 * AT_S); atTorso.add(atNeck);
  const atHead = new THREE.Group(); atHead.position.set(0, 5.95 * AT_S, -0.18 * AT_S); atTorso.add(atHead);
  const atCranium = new THREE.Mesh(new THREE.SphereGeometry(1.04 * AT_S, 14, 12), atSkinMat);
  atCranium.scale.set(0.86, 1.08, 0.98); atCranium.position.y = 0.16 * AT_S; atCranium.castShadow = true; atHead.add(atCranium);
  [-0.95, 0.95].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2 * AT_S, 0.68 * AT_S, 6), atSkinMat);
    ear.position.set(ex * AT_S, 0.12 * AT_S, 0.05 * AT_S); ear.rotation.z = ex > 0 ? -1.15 : 1.15; atHead.add(ear);
  });
  [-0.32, 0.32].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095 * AT_S, 8, 8), atEyeMat);
    eye.position.set(ex * AT_S, 0.14 * AT_S, -1.03 * AT_S); atHead.add(eye);
  });
  const atHairCap = new THREE.Mesh(new THREE.SphereGeometry(1.12 * AT_S, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.64), atHairMat);
  atHairCap.position.set(0, 0.22 * AT_S, 0.08 * AT_S); atHead.add(atHairCap);

  const atFists = [];
  function buildAtArm(side) {
    const sh = new THREE.Group(); sh.position.set(side * 2.1 * AT_S, 3.85 * AT_S, 0); atTorso.add(sh);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * AT_S, 0.46 * AT_S, 3.1 * AT_S, 10), atSkinMat);
    upper.position.y = -1.55 * AT_S; upper.castShadow = true; sh.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * AT_S, 0.36 * AT_S, 3.0 * AT_S, 10), atSkinMat);
    fore.position.set(0, -4.35 * AT_S, -0.35 * AT_S); fore.rotation.x = 0.25; fore.castShadow = true; sh.add(fore);
    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.74 * AT_S, 0), atSkinMat.clone());
    fist.position.set(0, -5.85 * AT_S, -0.7 * AT_S); fist.castShadow = true; sh.add(fist);
    atFists.push(fist);
    return sh;
  }
  const atArmL = buildAtArm(-1), atArmR = buildAtArm(1);

  function buildAtLeg(side) {
    const hip = new THREE.Group(); hip.position.set(side * 0.88 * AT_S, 0, 0); atPelvis.add(hip);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.82 * AT_S, 0.56 * AT_S, 3.35 * AT_S, 12), atSkinMat);
    thigh.position.y = -1.65 * AT_S; thigh.castShadow = true; hip.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * AT_S, 0.38 * AT_S, 3.1 * AT_S, 12), atSkinMat);
    shin.position.y = -4.7 * AT_S; shin.castShadow = true; hip.add(shin);
    return hip;
  }
  const atLegL = buildAtLeg(-1), atLegR = buildAtLeg(1);

  // Golden Lightning Bolt Transformation FX
  const lightningGrp = new THREE.Group();
  lightningGrp.visible = false;
  scene.add(lightningGrp);
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const boltCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffce8, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  let prevBX = 0, prevBZ = 0;
  for (let i = 0; i < 8; i++) {
    const nextX = i === 7 ? 0 : (i % 2 === 0 ? 1 : -1) * (1.2 + Math.random() * 1.4);
    const nextZ = i === 7 ? 0 : (Math.random() - 0.5) * 1.6;
    const pA = new THREE.Vector3(prevBX, i * 13, prevBZ), pB = new THREE.Vector3(nextX, (i + 1) * 13, nextZ);
    const mid = pA.clone().add(pB).multiplyScalar(0.5), len = pA.distanceTo(pB);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, len, 8), boltMat);
    glow.position.copy(mid); glow.quaternion.copy(q); lightningGrp.add(glow);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, len, 6), boltCoreMat);
    core.position.copy(mid); core.quaternion.copy(q); lightningGrp.add(core);
    prevBX = nextX; prevBZ = nextZ;
  }
  const shockRingMat = new THREE.MeshBasicMaterial({ color: 0xffdf70, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 4.2, 32), shockRingMat);
  shockRing.rotation.x = -Math.PI * 0.5; shockRing.position.y = 0.6; lightningGrp.add(shockRing);
  const boltLight = new THREE.PointLight(0xffd659, 0, 120);
  boltLight.position.y = 14; lightningGrp.add(boltLight);
  let lightningT = 0;

  // 3D Gleaming Steel ODM Cables & Anchor Rings
  const cableMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff });
  const cableGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 6);
  const cableLineL = new THREE.Mesh(cableGeo, cableMat); cableLineL.visible = false; cableLineL.frustumCulled = false; scene.add(cableLineL);
  const cableLineR = new THREE.Mesh(cableGeo, cableMat); cableLineR.visible = false; cableLineR.frustumCulled = false; scene.add(cableLineR);
  const anchorRingMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide });
  const anchorRingL = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.9, 16), anchorRingMat); anchorRingL.visible = false; scene.add(anchorRingL);
  const anchorRingR = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.9, 16), anchorRingMat); anchorRingR.visible = false; scene.add(anchorRingR);

  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();

  function positionCable(mesh, startPt, endPt) {
    const diff = tmpV1.copy(endPt).sub(startPt);
    const len = diff.length();
    if (len < 0.05) { mesh.visible = false; return; }
    mesh.visible = true;
    mesh.position.copy(startPt).addScaledVector(diff, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.divideScalar(len));
  }

  // War Hammer Titan Crystal Spikes Pool (Chapter 8+)
  const crystalSpikes = [];
  const crystalSpikeMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.75, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.9,
  });
  function spawnCrystalSpikes(centerPos) {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 7 + Math.random() * 14;
      const h = 11 + Math.random() * 9;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(1.6, h, 5), crystalSpikeMat);
      spike.position.set(centerPos.x + Math.sin(ang) * dist, -h * 0.45, centerPos.z + Math.cos(ang) * dist);
      spike.rotation.set((Math.random() - 0.5) * 0.35, ang, (Math.random() - 0.5) * 0.35);
      spike.castShadow = true;
      scene.add(spike);
      crystalSpikes.push({ mesh: spike, targetY: h * 0.42, life: 1.75 });
    }
  }
  function updateCrystalSpikes(dt) {
    for (let i = crystalSpikes.length - 1; i >= 0; i--) {
      const s = crystalSpikes[i];
      s.life -= dt;
      if (s.life > 0.35) s.mesh.position.y = THREE.MathUtils.lerp(s.mesh.position.y, s.targetY, Math.min(1, dt * 16));
      else s.mesh.scale.multiplyScalar(Math.max(0.01, 1 - dt * 3.5));
      if (s.life <= 0) { scene.remove(s.mesh); crystalSpikes.splice(i, 1); }
    }
  }

  // =========================================================================
  // 8. EREN YEAGER'S ENTIRE LIFE (10 CHAPTERS: BIRTH YEAR 835 -> DEATH YEAR 854)
  // =========================================================================
  const CHAPTERS = [
    {
      id: 1, year: 'YEAR 835 • AGE 0–9', rank: 'CHILD OF SHIGANSHINA', title: 'Birth & Childhood Dream',
      zone: 'SHIGANSHINA', tod: 'golden', ageStage: 'child',
      spawn: new THREE.Vector3(-14, 0, 284), yaw: 0.78,
      canODM: false, canBlade: false, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"March 30, Year 835 — Born into this world. Because I was born... I am free!"',
      sub: 'Walk up to Shiganshina\'s Hilltop Oak Tree to dream of the world beyond the walls.',
    },
    {
      id: 2, year: 'YEAR 845 • AGE 10', rank: 'SURVIVOR', title: 'Fall of Wall Maria',
      zone: 'SHIGANSHINA', tod: 'golden', ageStage: 'child',
      spawn: new THREE.Vector3(-12, 0, 286), yaw: 0.9,
      canODM: false, canBlade: false, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"That day, humanity received a grim reminder..."',
      sub: 'Grab Grisha\'s Basement Key outside your home & escape the Colossal Titan breach!',
    },
    {
      id: 3, year: 'YEAR 847 • AGE 12', rank: '104TH CADET', title: '104th Training Corps',
      zone: 'CADET GROUNDS', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(120, 0, -45), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: 'UNLOCKED: TWIN ODM GRAPPLE & STEEL BLADES!',
      sub: 'Hold Shift / Right-Click to grapple & release to FLING through 4 Rings + slice 3 Dummies!',
    },
    {
      id: 4, year: 'YEAR 850 • AGE 15', rank: 'SCOUT RECRUIT', title: 'Battle of Trost',
      zone: 'TROST DISTRICT', tod: 'overcast', ageStage: 'teen',
      spawn: new THREE.Vector3(0, 18, 168), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: true,
      quote: '⚡ AWAKENED: 15-METER ATTACK TITAN (PRESS F)!',
      sub: 'Trost is under siege! Slay 4 Titans with ODM Gear or unleash the Attack Titan!',
    },
    {
      id: 5, year: 'YEAR 850 • AGE 15', rank: 'LEVI SQUAD', title: 'Forest of Giant Trees',
      zone: 'GIANT FOREST', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(-210, 32, 65), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: false, warHammer: false, founding: false, hasCloak: true,
      quote: 'UNLOCKED: PRO ODM THRUSTERS (220 KM/H)!',
      sub: '57th Expedition! Swing across the 65m Giant Redwoods & hunt 5 Abnormal Titans!',
    },
    {
      id: 6, year: 'YEAR 850 • AGE 16', rank: 'HERO OF MARIA', title: 'Return to Shiganshina',
      zone: 'WALL MARIA', tod: 'crimson', ageStage: 'teen',
      spawn: new THREE.Vector3(24, 24, 276), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: false, founding: false, hasCloak: true,
      quote: 'UNLOCKED: CRYSTAL HARDENED KNUCKLES (2× POWER)!',
      sub: 'Defeat the towering Colossal Titan Boss & reclaim Shiganshina + the Basement!',
    },
    {
      id: 7, year: 'YEAR 851 • AGE 16', rank: 'SEEKER OF FREEDOM', title: 'Beyond the Walls: The Ocean',
      zone: 'SOUTHERN COAST', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(0, 51, 312), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: false, founding: false, hasCloak: true,
      quote: '"If we kill all our enemies over there... will we finally be free?"',
      sub: 'Fling off 50m Wall Maria across the plains & reach the Ocean shoreline!',
    },
    {
      id: 8, year: 'YEAR 854 • AGE 19', rank: 'SEASON 4 EREN', title: 'War Hammer Awakening',
      zone: 'MITRAS ROYAL PLAZA', tod: 'crimson', ageStage: 's4',
      spawn: new THREE.Vector3(0, 14, 34), yaw: 0,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: true, founding: false, hasCloak: false,
      quote: '💎 SEASON 4 EREN • WAR HAMMER CRYSTAL SPIKES UNLOCKED!',
      sub: 'Transform (F) & press Space to erupt War Hammer Crystal Spikes! Defeat 5 Elite Titans!',
    },
    {
      id: 9, year: 'YEAR 854 • AGE 19', rank: 'FOUNDING TITAN', title: 'The Rumbling',
      zone: 'BEYOND THE WALLS', tod: 'crimson', ageStage: 's4',
      spawn: new THREE.Vector3(0, 26, 338), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: true, founding: true, hasCloak: false,
      quote: '👑 THE RUMBLING BEGINS — 22M FOUNDING TITAN UNLEASHED!',
      sub: 'Press F for Infinite Founding Titan Power! Clash through the final Titan vanguard!',
    },
    {
      id: 10, year: 'YEAR 854 • AGE 19', rank: 'FINAL REST', title: 'The Tree on the Hill',
      zone: 'SHIGANSHINA HILL', tod: 'golden', ageStage: 's4',
      spawn: new THREE.Vector3(-12, 0, 286), yaw: 0.72,
      canODM: true, canBlade: false, canTitan: false, proODM: true, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"See you later, Eren..." — The Power of the Titans fades forever.',
      sub: 'Return peacefully to the Great Oak Tree on Shiganshina\'s Hill where your dream began.',
    },
  ];

  // Training Rings for Chapter 2 (104th Cadets)
  const trainingRings = [];
  const ringGeo = new THREE.TorusGeometry(4.5, 0.36, 12, 32);
  const ringMatGold = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  function clearTrainingRings() {
    trainingRings.forEach(r => scene.remove(r.mesh));
    trainingRings.length = 0;
  }

  function spawnTrainingRings() {
    clearTrainingRings();
    [[104, 24, -44], [136, 26, -44], [120, 29, -28], [120, 25, -62]].forEach(([rx, ry, rz]) => {
      const m = new THREE.Mesh(ringGeo, ringMatGold);
      m.position.set(rx, ry, rz);
      scene.add(m);
      trainingRings.push({ mesh: m, pos: new THREE.Vector3(rx, ry, rz), collected: false });
    });
  }

  // Player & World State
  const player = {
    pos: new THREE.Vector3(-12, 0, 286),
    vel: new THREE.Vector3(),
    yaw: Math.PI,
    pitch: -0.06,
    camRoll: 0,
    onGround: false,
    gas: 100,
    bladeDur: 100,
    bladeSets: 4,
    slashT: 0,
    slashCd: 0,
    slashHitIds: new Set(),
    invulnT: 0,
    hookL: null,
    hookR: null,
    isTitan: false,
    shiftGauge: 100,
    punchT: 0,
    punchCd: 0,
    punchSide: 1,
    punchHitIds: new Set(),
    stompCd: 0,
    titanPhase: 0,
    titanStepCd: 0,
    // Progressive Eren Yeager Unlocks!
    canODM: false,
    canBlade: false,
    canTitan: false,
    proODM: false,
    hardened: false,
    warHammer: false,
    founding: false,
    hasCloak: false,
    ageStage: 'child',
  };

  let mode = 'title'; // 'title' | 'story' | 'freeroam' | 'over'
  let camMode = '3rd';
  let curChapterIdx = 0; // 0..5
  let chapterStep = 0;
  let chapterKills = 0;
  let chapterTargetKills = 0;
  let ringsCollected = 0;
  let activeObjPos = new THREE.Vector3(-24, 0, 294);
  let score = 0, kills = 0, combo = 0, comboTimer = 0, hitstopT = 0, shakeMag = 0, bannerTimer = 0;
  let chapterTransitioning = false;

  let bestScore = 0, highestChapter = 1;
  try {
    bestScore = Number(localStorage.getItem('nyez_aot_best_score') || 0);
    highestChapter = Math.max(1, Number(localStorage.getItem('nyez_aot_best_chap') || 1));
  } catch {}

  // DOM Elements
  const elHudTop = document.getElementById('hudTop');
  const elHudBottom = document.getElementById('hudBottom');
  const elObjBox = document.getElementById('objectiveBox');
  const elMinimapWrap = document.getElementById('minimapWrap');
  const mmCanvas = document.getElementById('minimapCanvas');
  const mmCtx = mmCanvas.getContext('2d');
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
  const elChapterModal = document.getElementById('chapterModal');
  const elEndOverlay = document.getElementById('endOverlay');

  document.getElementById('bestScoreText').textContent = bestScore.toLocaleString();
  document.getElementById('bestChapText').textContent = `Chapter ${highestChapter} / 10`;

  function showBanner(main, sub, sec = 2.6) {
    elKillMain.textContent = main;
    elKillSub.textContent = sub;
    elKillBanner.classList.remove('hidden');
    elKillBanner.style.animation = 'none';
    void elKillBanner.offsetWidth;
    elKillBanner.style.animation = '';
    bannerTimer = sec;
  }

  function clearAllTitans() {
    titans.forEach(t => scene.remove(t.root));
    titans.length = 0;
    titanHitMeshes.length = 0;
  }

  function syncErenGearVisuals() {
    // EXACT 1:1 CANON EREN YEAGER HEIGHTS (Base scout rig = 2.085 units -> 1.30m Child, 1.70m Teen, 1.83m Season 4!)
    const sc = player.ageStage === 'child' ? (1.30 / 2.085) : (player.ageStage === 's4' ? (1.83 / 2.085) : (1.70 / 2.085));
    scout.scale.setScalar(sc);
    scTorso.visible = player.ageStage === 'teen';
    s4CoatGroup.visible = player.ageStage === 's4';
    s4HairGroup.visible = player.ageStage === 's4';
    odmGearGroup.visible = player.canODM;
    cloakPivot.visible = player.hasCloak;
    basementKey.visible = true;
    // Canon 15m Attack Titan (1.0x) vs 48m Towering Founding Titan during The Rumbling (3.2x)!
    foundingSpineGrp.visible = player.founding;
    attackTitan.scale.setScalar(player.founding ? 3.2 : 1.0);

    document.getElementById('gasCard').classList.toggle('locked', !player.canODM);
    document.getElementById('bladeCard').classList.toggle('locked', !player.canBlade);
    document.getElementById('titanShiftCard').classList.toggle('locked', !player.canTitan);
  }

  function loadChapter(idx) {
    chapterTransitioning = false;
    curChapterIdx = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    const ch = CHAPTERS[curChapterIdx];
    mode = 'story';
    if (ch.id > highestChapter) {
      highestChapter = ch.id;
      try { localStorage.setItem('nyez_aot_best_chap', String(highestChapter)); } catch {}
      document.getElementById('bestChapText').textContent = `Chapter ${highestChapter} / 10`;
    }

    clearAllTitans();
    clearTrainingRings();
    player.isTitan = false;
    attackTitan.visible = false;
    lightningGrp.visible = false; lightningT = 0;
    player.hookL = null; player.hookR = null;
    player.pos.copy(ch.spawn);
    player.vel.set(0, 0, 0);
    player.yaw = ch.yaw;
    player.pitch = -0.05;
    player.gas = 100; player.bladeDur = 100; player.bladeSets = 4; player.shiftGauge = 100;

    player.canODM = ch.canODM;
    player.canBlade = ch.canBlade;
    player.canTitan = ch.canTitan;
    player.proODM = ch.proODM;
    player.hardened = ch.hardened;
    player.warHammer = ch.warHammer;
    player.founding = ch.founding;
    player.hasCloak = ch.hasCloak;
    player.ageStage = ch.ageStage;
    syncErenGearVisuals();

    applyTimeOfDay(ch.tod);
    document.querySelectorAll('.tod-btn').forEach(b => b.classList.toggle('active', b.dataset.tod === ch.tod));

    chapterStep = 0;
    chapterKills = 0;
    ringsCollected = 0;
    objBeaconGrp.visible = true;
    keyPropMesh.visible = false;
    restStone.visible = ch.id === 10;

    if (ch.id === 1) {
      // Chapter 1: Birth in Shiganshina (Year 835 -> Age 9) — Walk up to the Hilltop Oak Tree to dream of Freedom!
      activeObjPos.copy(HILL_TREE_POS);
      chapterTargetKills = 0;
    } else if (ch.id === 2) {
      // Chapter 2: Fall of Wall Maria (Year 845) — Grab Basement Key & Escape Colossal Breach!
      activeObjPos.set(-20, 0, 294);
      keyPropMesh.visible = true;
      chapterTargetKills = 0;
    } else if (ch.id === 3) {
      // Chapter 3: 104th Cadets — 4 Aerial ODM Rings + 3 Wooden Dummies!
      spawnTrainingRings();
      spawnTitan('dummy', 108, -38);
      spawnTitan('dummy', 132, -38);
      spawnTitan('dummy', 120, -56);
      chapterTargetKills = 3;
      activeObjPos.copy(trainingRings[0].pos);
    } else if (ch.id === 4) {
      // Chapter 4: Battle of Trost — Slay 4 Pure Titans (Attack Titan awakened!)
      const tc = new THREE.Vector3(0, 0, 196);
      spawnTitan('pure', -14, 196, tc);
      spawnTitan('pure', 14, 206, tc);
      spawnTitan('pure', -8, 224, tc);
      spawnTitan('pure', 10, 232, tc);
      chapterTargetKills = 4;
      activeObjPos.set(0, 12, 204);
    } else if (ch.id === 5) {
      // Chapter 5: Forest of Giant Trees — Hunt 5 Abnormal Titans through 65m redwoods!
      const fc = new THREE.Vector3(-210, 0, 105);
      spawnTitan('abnormal', -195, 95, fc);
      spawnTitan('abnormal', -225, 115, fc);
      spawnTitan('abnormal', -200, 138, fc);
      spawnTitan('pure', -235, 80, fc);
      spawnTitan('abnormal', -180, 122, fc);
      chapterTargetKills = 5;
      activeObjPos.set(-210, 16, 110);
    } else if (ch.id === 6) {
      // Chapter 6: Return to Shiganshina — Colossal Titan Boss + 3 Vanguard!
      const sc = new THREE.Vector3(0, 0, 315);
      spawnTitan('colossal', 0, 336, sc);
      spawnTitan('pure', -16, 308, sc);
      spawnTitan('abnormal', 16, 312, sc);
      spawnTitan('pure', 0, 298, sc);
      chapterTargetKills = 4;
      activeObjPos.set(0, 32, 336);
    } else if (ch.id === 7) {
      // Chapter 7: Beyond the Walls — Reach the Ocean Shoreline!
      spawnTitan('pure', -14, 375, new THREE.Vector3(0, 0, 380));
      chapterTargetKills = 0;
      activeObjPos.set(0, 0, 434);
    } else if (ch.id === 8) {
      // Chapter 8: Season 4 Eren — War Hammer Awakening at Mitras Royal Plaza!
      const mc = new THREE.Vector3(0, 0, -4);
      spawnTitan('abnormal', -22, 6, mc);
      spawnTitan('abnormal', 22, 6, mc);
      spawnTitan('pure', -16, -24, mc);
      spawnTitan('pure', 16, -24, mc);
      spawnTitan('colossal', 0, -34, mc);
      chapterTargetKills = 5;
      activeObjPos.set(0, 18, -24);
    } else if (ch.id === 9) {
      // Chapter 9: The Rumbling — Colossal Wall Titans + Final Clash on the Southern Plains!
      const rc = new THREE.Vector3(0, 0, 382);
      spawnTitan('colossal', -48, 396, new THREE.Vector3(-48, 0, 415));
      spawnTitan('colossal', 48, 396, new THREE.Vector3(48, 0, 415));
      spawnTitan('colossal', 0, 392, rc);
      spawnTitan('abnormal', -20, 368, rc);
      spawnTitan('abnormal', 20, 368, rc);
      chapterTargetKills = 3; // Defeat 3 interceptors/Colossals to reach the finale!
      activeObjPos.set(0, 32, 392);
    } else if (ch.id === 10) {
      // Chapter 10: Year 854 — The Tree on the Hill (Eren's Peaceful Final Rest)
      activeObjPos.copy(HILL_TREE_POS);
      chapterTargetKills = 0;
      // Gentle drifting farewell steam fading away across Shiganshina
      spawnSteam(new THREE.Vector3(0, 14, 320), 18, 30, 10, 6, 0xfff8eb, 4.0);
    }

    objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
    elTitleOverlay.classList.add('hidden');
    elChapterModal.classList.add('hidden');
    elEndOverlay.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elHudBottom.classList.remove('hidden');
    elObjBox.classList.remove('hidden');
    elMinimapWrap.classList.remove('hidden');
    elCrosshairWrap.classList.remove('hidden');

    showBanner(`CHAPTER ${ch.id}: ${ch.title.toUpperCase()}`, `${ch.quote} — ${ch.sub}`, 4.2);
    audio.fanfare();
    try { canvas.requestPointerLock(); } catch {}
  }

  function startFreeRoamIsland() {
    mode = 'freeroam';
    clearAllTitans();
    clearTrainingRings();
    player.isTitan = false; attackTitan.visible = false;
    player.canODM = true; player.canBlade = true; player.canTitan = true;
    player.proODM = true; player.hardened = true; player.warHammer = true; player.founding = true; player.hasCloak = true;
    player.ageStage = 's4';
    player.gas = 100; player.bladeDur = 100; player.bladeSets = 4; player.shiftGauge = 100;
    restStone.visible = false;
    syncErenGearVisuals();

    player.pos.set(0, 38, 250);
    player.vel.set(0, 0, 14);
    player.yaw = Math.PI;
    objBeaconGrp.visible = false;

    spawnTitan('colossal', 0, 342, new THREE.Vector3(0, 0, 340));
    spawnTitan('pure', -15, 295, new THREE.Vector3(0, 0, 300));
    spawnTitan('pure', 14, 198, new THREE.Vector3(0, 0, 195));
    spawnTitan('abnormal', -210, 105, new THREE.Vector3(-210, 0, 105));
    spawnTitan('abnormal', -195, 132, new THREE.Vector3(-210, 0, 105));
    spawnTitan('pure', 225, 95, new THREE.Vector3(225, 85, 85));

    elTitleOverlay.classList.add('hidden');
    elChapterModal.classList.add('hidden');
    elEndOverlay.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elHudBottom.classList.remove('hidden');
    elObjBox.classList.remove('hidden');
    elMinimapWrap.classList.remove('hidden');
    elCrosshairWrap.classList.remove('hidden');

    showBanner('PARADIS ISLAND — FREE ROAM', 'All Powers Unlocked (ODM + Attack + War Hammer + Founding Titan)!', 3.4);
    try { canvas.requestPointerLock(); } catch {}
  }

  function advanceChapter() {
    if (chapterTransitioning) return;
    chapterTransitioning = true;
    score += 2000;
    if (score > bestScore) { bestScore = score; try { localStorage.setItem('nyez_aot_best_score', String(bestScore)); } catch {} }
    document.getElementById('bestScoreText').textContent = bestScore.toLocaleString();
    audio.fanfare();

    if (curChapterIdx >= CHAPTERS.length - 1) {
      // Completed Eren Yeager's Entire Life (Birth 835 -> Death 854 beneath the Hilltop Tree)
      mode = 'over';
      audio.setGasBoost(0);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      document.getElementById('finalKills').textContent = String(kills);
      document.getElementById('finalScore').textContent = score.toLocaleString();
      elEndOverlay.classList.remove('hidden');
      elLockPrompt.classList.add('hidden');
      return;
    }

    const nextCh = CHAPTERS[curChapterIdx + 1];
    showBanner(`✓ CHAPTER ${curChapterIdx + 1} COMPLETE!`, `Next: Chapter ${nextCh.id} — ${nextCh.title} (${nextCh.year})`, 2.6);
    setTimeout(() => {
      if (mode === 'story') loadChapter(curChapterIdx + 1);
    }, 2200);
  }

  function updateStoryObjectives(dt) {
    if (mode !== 'story' || chapterTransitioning) return;
    const ch = CHAPTERS[curChapterIdx];

    if (ch.id === 1) {
      // Chapter 1: Birth & Childhood Dream — Reach the Hilltop Oak Tree, then return home to Shiganshina!
      if (chapterStep === 0) {
        if (Math.hypot(player.pos.x - HILL_TREE_POS.x, player.pos.z - HILL_TREE_POS.z) < 12) {
          chapterStep = 1;
          score += 400;
          audio.fanfare();
          activeObjPos.set(-22, 0, 294);
          objBeaconGrp.position.set(-22, 0, 294);
          showBanner('"WHY AM I CRYING...?"', 'You woke from a long dream under the tree. Return home to Shiganshina!', 3.8);
        }
      } else if (Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z) < 10) {
        advanceChapter();
      }
    } else if (ch.id === 2) {
      // Chapter 2: Fall of Wall Maria (Year 845) — Basement Key & Escape North!
      if (chapterStep === 0) {
        keyPropMesh.rotation.y += dt * 2.5;
        if (Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z) < 7.5) {
          chapterStep = 1;
          keyPropMesh.visible = false;
          audio.fanfare(); score += 500;
          spawnTitan('colossal', 0, 342, new THREE.Vector3(0, 0, 342));
          applyTimeOfDay('crimson'); shakeMag = 1.25;
          activeObjPos.set(0, 0, 248);
          objBeaconGrp.position.set(0, 0, 248);
          showBanner('⚠️ THE COLOSSAL TITAN APPEARED!', 'Wall Maria is breached! Run NORTH to the Evacuation Gate!', 4.2);
        }
      } else if (Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z) < 12) {
        advanceChapter();
      }
    } else if (ch.id === 3) {
      // Chapter 3: 104th Cadets — 4 Aerial ODM Rings + 3 Dummies
      let nextRingPos = null;
      for (const r of trainingRings) {
        if (r.collected) continue;
        r.mesh.rotation.y += dt * 1.8;
        if (!nextRingPos) nextRingPos = r.pos;
        if (player.pos.distanceTo(r.pos) < 6.8) {
          r.collected = true; r.mesh.visible = false; ringsCollected++; score += 350;
          audio.reload(); spawnSparks(r.pos, 14, 0xfde047);
          showBanner(`ODM RING ${ringsCollected} / 4!`, 'Great fling! Keep swinging and slice the 3 Wooden Dummies!');
        }
      }
      if (nextRingPos) { activeObjPos.copy(nextRingPos); objBeaconGrp.position.set(nextRingPos.x, 0, nextRingPos.z); }
      else {
        const aliveDummy = titans.find(t => !t.dying);
        if (aliveDummy) { activeObjPos.copy(aliveDummy.root.position); objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z); }
      }
      if (ringsCollected >= 4 && chapterKills >= chapterTargetKills) advanceChapter();
    } else if (ch.id === 4 || ch.id === 5 || ch.id === 6 || ch.id === 8 || ch.id === 9) {
      const alive = titans.find(t => !t.dying);
      if (alive) {
        activeObjPos.copy(alive.root.position);
        objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
      }
      if (chapterKills >= chapterTargetKills || !alive) advanceChapter();
    } else if (ch.id === 7) {
      // Chapter 7: Beyond the Walls — Reach The Ocean Shoreline!
      activeObjPos.set(0, 0, 434);
      objBeaconGrp.position.set(0, 0, 434);
      if (Math.hypot(player.pos.x, player.pos.z) >= ISLAND_R - 8 && player.pos.z > 320) advanceChapter();
    } else if (ch.id === 10) {
      // Chapter 10: The Tree on the Hill — Eren's Final Rest (Year 854)
      activeObjPos.copy(HILL_TREE_POS);
      objBeaconGrp.position.set(HILL_TREE_POS.x, 0, HILL_TREE_POS.z);
      if (Math.hypot(player.pos.x - HILL_TREE_POS.x, player.pos.z - HILL_TREE_POS.z) < 11) {
        showBanner('"SEE YOU LATER, EREN..."', 'Beneath the tree on Shiganshina\'s hill, Eren\'s journey ends in peace.', 4.0);
        advanceChapter();
      }
    }
  }

  function buildChapterModal() {
    const grid = document.getElementById('chapterGrid');
    grid.innerHTML = '';
    CHAPTERS.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = `chap-btn ${mode === 'story' && curChapterIdx === idx ? 'active' : ''}`;
      btn.innerHTML = `
        <div class="chap-btn-top"><span>CHAPTER ${ch.id} • ${ch.rank}</span><span>${ch.zone}</span></div>
        <div class="chap-btn-title">${ch.title}</div>
        <div class="chap-btn-sub">${ch.year}</div>
      `;
      btn.onclick = () => loadChapter(idx);
      grid.appendChild(btn);
    });
  }

  function toggleChapterModal() {
    if (mode === 'title' || mode === 'over') return;
    const opening = elChapterModal.classList.contains('hidden');
    if (opening) {
      buildChapterModal();
      elChapterModal.classList.remove('hidden');
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    } else {
      elChapterModal.classList.add('hidden');
      try { canvas.requestPointerLock(); } catch {}
    }
  }

  // Title Showcase: ICONIC 1:1 MOVIE SCALE — 1.70m Eren soaring over 10m Shiganshina roofs toward 50m Wall Maria & 60m Colossal Titan peering OVER the wall!
  function setupTitleShowcase() {
    clearAllTitans();
    spawnTitan('colossal', 0, 319, new THREE.Vector3(0, 0, 319)); // Right against 50m Wall Maria so its 60m head looms 10m OVER the top!
    spawnTitan('pure', -14, 286, new THREE.Vector3(0, 0, 290));
    spawnTitan('pure', 15, 296, new THREE.Vector3(0, 0, 290));
    player.canODM = true; player.hasCloak = true; player.ageStage = 'teen'; syncErenGearVisuals();
  }
  setupTitleShowcase();

  // =========================================================================
  // 9. MOVIE-STYLE TWIN ODM GRAPPLE TARGETING & SLINGSHOT FLING ENGINE
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const MAX_HOOK_DIST = 225; // Long enough to grapple 50m Wall Maria, 60m Colossal shoulders, & 80m Giant Redwoods!

  function findHookTarget(sideBias = 0) {
    if (!player.canODM || player.isTitan) return null;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camRight = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();

    if (sideBias === 0) {
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      raycaster.far = MAX_HOOK_DIST;
      const tHits = raycaster.intersectObjects(titanHitMeshes, false);
      if (tHits.length) {
        const h = tHits[0];
        const titan = h.object.userData.titan;
        if (titan && !titan.dying) {
          return { point: h.point.clone(), titan, localOff: h.point.clone().sub(titan.root.position), dist: h.distance, shootT: 0 };
        }
      }
      const wHits = raycaster.intersectObjects(grappleMeshes, false);
      if (wHits.length && wHits[0].point.y > 4) {
        return { point: wHits[0].point.clone(), titan: null, localOff: null, dist: wHits[0].distance, shootT: 0 };
      }
    }

    let bestTitan = null, bestTitanScore = 0.93;
    for (const t of titans) {
      if (t.dying) continue;
      const np = getTitanNapePos(t);
      if (sideBias !== 0) np.addScaledVector(camRight, sideBias * 1.6 * t.scale);
      const to = np.clone().sub(camera.position);
      const dist = to.length();
      if (dist > 95 || dist < 5) continue;
      const dot = to.normalize().dot(camDir);
      const thresh = dist < 55 ? 0.85 : 0.95;
      if (dot > thresh && dot > bestTitanScore) {
        bestTitanScore = dot;
        bestTitan = { point: np.clone(), titan: t, localOff: np.clone().sub(t.root.position), dist, shootT: 0 };
      }
    }
    if (bestTitan) return bestTitan;

    let best = null, bestScore = -1e9;
    for (const pt of worldAnchors) {
      const to = tmpV1.copy(pt).sub(camera.position);
      const dist = to.length();
      if (dist < 10 || dist > MAX_HOOK_DIST) continue;
      const dir = tmpV2.copy(to).divideScalar(dist);
      const fwdDot = dir.dot(camDir);
      if (fwdDot < 0.22) continue;
      const sideDot = dir.dot(camRight);
      if (sideBias < 0 && sideDot > 0.16) continue;
      if (sideBias > 0 && sideDot < -0.16) continue;
      const idealDistScore = 1 - Math.abs(dist - 58) / 115;
      const sideBonus = sideBias !== 0 ? Math.min(0.45, Math.abs(sideDot) * 0.9) : (1 - Math.abs(sideDot)) * 0.4;
      const heightBonus = Math.min(0.38, pt.y / 65);
      const sc = fwdDot * 1.8 + idealDistScore * 0.7 + sideBonus + heightBonus;
      if (sc > bestScore) {
        bestScore = sc;
        best = { point: pt.clone(), titan: null, localOff: null, dist, shootT: 0 };
      }
    }
    return best;
  }

  function fireHook(side) {
    if ((mode !== 'story' && mode !== 'freeroam') || player.isTitan) return;
    if (!player.canODM) {
      showBanner('ODM GEAR LOCKED (BEGINNER)', 'Complete Chapter 1 to earn your ODM Gear in the 104th Cadets!', 2.2);
      return;
    }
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
    const anchor = new THREE.Vector3();
    let cnt = 0;
    if (player.hookL) { anchor.add(player.hookL.point); cnt++; }
    if (player.hookR) { anchor.add(player.hookR.point); cnt++; }
    if (cnt > 0) {
      anchor.multiplyScalar(1 / cnt);
      const dir = anchor.sub(player.pos).normalize();
      player.vel.addScaledVector(dir, player.proODM ? 20 : 16.5);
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

    if (wasHooked && !stillHooked && !player.onGround && !player.isTitan) {
      const spd = player.vel.length();
      if (spd > 13) {
        const aimDir = new THREE.Vector3();
        camera.getWorldDirection(aimDir);
        player.vel.addScaledVector(aimDir, player.proODM ? 20 : 15.5);
        player.vel.y = Math.max(player.vel.y + 12, 16);
        player.gas = Math.max(0, player.gas - 3.5);
        audio.hookFire();
        spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 7, 1.1, 2.6, 1.4, 0xffffff, 0.65);
        shakeMag = Math.max(shakeMag, 0.14);
      }
    }
  }

  function triggerTitanTransform() {
    if (mode !== 'story' && mode !== 'freeroam') return;
    if (!player.canTitan) {
      showBanner('ATTACK TITAN LOCKED', 'Your Titan power awakens in Chapter 3 (Battle of Trost)!', 2.4);
      return;
    }
    if (player.isTitan) {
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
      showBanner(`ATTACK TITAN ${Math.floor(player.shiftGauge)}%`, 'Fight Titans to finish charging your Shift!');
      return;
    }

    player.isTitan = true;
    player.hookL = null; player.hookR = null;
    player.pos.y = 0; player.vel.set(0, 0, 0);
    attackTitan.visible = true;
    attackTitan.position.copy(player.pos);
    attackTitan.rotation.y = player.yaw;

    lightningGrp.visible = true;
    lightningGrp.position.copy(player.pos);
    lightningT = 0.65;
    boltLight.intensity = 18;
    shockRing.scale.setScalar(1);
    elLightningFlash.style.opacity = '0.96';
    setTimeout(() => { elLightningFlash.style.opacity = '0'; }, 320);

    audio.lightningTransform();
    shakeMag = 1.45;
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 6, 0)), 30, 9, 8.5, 9, 0xfff3d4, 2.4);
    spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 8, 0)), 34, 0xffe45e);
    showBanner('⚡ TATAKAE! ATTACK TITAN UNLEASHED!', 'L-Click Hardened Punch • Space Shockwave Stomp • F Eject');
  }

  function triggerTitanPunch() {
    if (player.punchCd > 0) return;
    player.punchT = 0.34; player.punchCd = 0.42; player.punchSide *= -1; player.punchHitIds.clear();
    audio.titanPunch();
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    player.vel.addScaledVector(fwd, 19);
    shakeMag = Math.max(shakeMag, 0.35);
    const fist = player.punchSide < 0 ? atFists[0] : atFists[1];
    fist.material = atHardMat;
    setTimeout(() => { fist.material = atSkinMat; }, 340);
  }

  function triggerTitanStomp() {
    if (player.stompCd > 0) return;
    player.stompCd = player.founding ? 1.5 : 2.4;
    audio.stomp(0.5); audio.roar(); shakeMag = 1.15;
    lightningGrp.visible = true; lightningGrp.position.copy(player.pos); lightningT = 0.35;
    boltLight.intensity = 7; shockRing.scale.setScalar(1.2);
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 22, 12, 6.5, 5, 0xe8dfd2, 1.6);
    if (player.warHammer) {
      spawnCrystalSpikes(player.pos);
      showBanner('💎 WAR HAMMER CRYSTAL SPIKES!', 'Jagged hardened crystal pillars erupt from the earth!');
    }
    const radius = player.warHammer ? 36 : 28;
    for (const t of titans) {
      if (t.dying) continue;
      if (t.root.position.distanceTo(player.pos) < radius) {
        t.staggerT = 4.5;
        t.hp -= player.founding ? 220 : (player.warHammer ? 175 : (player.hardened ? 140 : 85));
        spawnSparks(t.root.position.clone().add(new THREE.Vector3(0, 6, 0)), 18, 0x7dd3fc);
        if (t.hp <= 0) {
          t.dying = true; t.deathT = 0; kills++; chapterKills++; combo++; comboTimer = 7.5;
          score += 1400 * Math.min(5, combo);
        }
      }
    }
  }

  function triggerSlash() {
    if (mode !== 'story' && mode !== 'freeroam') return;
    if (player.isTitan) { triggerTitanPunch(); return; }
    if (!player.canBlade) {
      showBanner('NO BLADES YET', 'Complete Chapter 1 in Shiganshina to join the 104th Cadets!', 2.0);
      return;
    }
    if (player.slashCd > 0) return;
    if (player.bladeDur <= 0) {
      if (player.bladeSets > 0) reloadBlades();
      else { showBanner('BLADES BROKEN!', 'Fly to a green Supply Crate to restock!'); return; }
    }
    player.slashT = 0.28; player.slashCd = 0.34; player.slashHitIds.clear();
    player.bladeDur = Math.max(0, player.bladeDur - 9);
    audio.slash();
    const aimDir = new THREE.Vector3();
    camera.getWorldDirection(aimDir);
    let lungeDir = aimDir.clone();
    for (const t of titans) {
      if (t.dying) continue;
      const np = getTitanNapePos(t);
      if (np.distanceTo(player.pos) < 14) { lungeDir = np.clone().sub(player.pos).normalize(); break; }
    }
    player.vel.addScaledVector(lungeDir, 15);
    elSlashFlash.style.opacity = '0.68';
    setTimeout(() => { elSlashFlash.style.opacity = '0'; }, 120);
  }

  function reloadBlades() {
    if (!player.canBlade || player.bladeSets <= 0) return;
    player.bladeSets--; player.bladeDur = 100; audio.reload();
    showBanner('FRESH ULTRAHARD BLADES', `${player.bladeSets} spare blade sets remaining`);
  }

  // =========================================================================
  // 10. INPUT HANDLING
  // =========================================================================
  const keys = {};
  let draggingLook = false, lastMouseX = 0, lastMouseY = 0;

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'Tab' && !e.repeat) { toggleChapterModal(); return; }
    if (mode !== 'story' && mode !== 'freeroam') return;
    if (!elChapterModal.classList.contains('hidden')) return;

    if (e.code === 'KeyQ' && !e.repeat) fireHook('L');
    if (e.code === 'KeyE' && !e.repeat) fireHook('R');
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) fireHook('BOTH');
    if (e.code === 'KeyF' && !e.repeat) triggerTitanTransform();
    if (e.code === 'KeyR' && !e.repeat && !player.isTitan) reloadBlades();
    if (e.code === 'KeyC' && !e.repeat) toggleCam();
    if (e.code === 'KeyM' && !e.repeat) toggleMute();
    if (e.code === 'Space' && !e.repeat) {
      if (player.isTitan) triggerTitanStomp();
      else if (player.onGround) { player.vel.y = 15.5; player.onGround = false; }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyQ') releaseHook('L');
    if (e.code === 'KeyE') releaseHook('R');
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') releaseHook('BOTH');
  });

  canvas.addEventListener('mousedown', (e) => {
    if ((mode !== 'story' && mode !== 'freeroam') || !elChapterModal.classList.contains('hidden')) return;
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
    if ((mode !== 'story' && mode !== 'freeroam') || !elChapterModal.classList.contains('hidden')) return;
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
    elLockPrompt.classList.toggle('hidden', locked || (mode !== 'story' && mode !== 'freeroam') || !elChapterModal.classList.contains('hidden'));
  });

  function toggleCam() {
    camMode = camMode === '3rd' ? '1st' : '3rd';
    document.getElementById('btnCam').textContent = camMode === '3rd' ? '🎥 3rd' : '👁 1st';
  }
  function toggleMute() {
    const m = audio.toggleMute();
    document.getElementById('btnMute').textContent = m ? '🔇' : '🔊';
  }

  function bindBtn(id, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }
  bindBtn('btnStartStory', () => loadChapter(0));
  bindBtn('btnDeploy', () => loadChapter(0));
  bindBtn('btnFreeRoam', startFreeRoamIsland);
  bindBtn('btnFreeSwing', startFreeRoamIsland);
  bindBtn('btnChapters', toggleChapterModal);
  bindBtn('btnResumePlay', toggleChapterModal);
  bindBtn('btnSwitchFreeRoam', startFreeRoamIsland);
  bindBtn('btnContinueFree', startFreeRoamIsland);
  bindBtn('btnReplayStory', () => loadChapter(0));
  bindBtn('btnRetry', () => loadChapter(0));
  bindBtn('btnCam', toggleCam);
  bindBtn('btnMute', toggleMute);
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
  // 11. ZONE NAME HELPER & LIVE PARADIS ISLAND MINIMAP RENDERER
  // =========================================================================
  function getZoneName(x, z) {
    const r = Math.hypot(x, z);
    if (r >= ISLAND_R - 14) return 'THE OCEAN SHORE';
    if (r < R_SINA) return 'MITRAS (WALL SINA)';
    if (x > 80 && x < 165 && z > -90 && z < 0) return '104TH CADET GROUNDS';
    if (Math.abs(x) < 68 && z > 150 && z < 235) return 'TROST DISTRICT';
    if (Math.abs(x) < 70 && z > 255 && z < 350) return 'SHIGANSHINA';
    if (x < -125 && z > 10 && z < 220) return 'GIANT TREE FOREST';
    if (x > 165 && z > 30 && z < 150) return 'UTGARD RUINS';
    if (r < R_ROSE) return 'WALL ROSE TERRITORY';
    if (r < R_MARIA) return 'WALL MARIA PLAINS';
    return 'BEYOND THE WALLS';
  }

  function drawMinimap() {
    const w = mmCanvas.width, h = mmCanvas.height, cx = w * 0.5, cy = h * 0.5;
    const sc = (w * 0.45) / (ISLAND_R + 20);
    mmCtx.clearRect(0, 0, w, h);

    // Surrounding Ocean
    mmCtx.fillStyle = '#0c354d';
    mmCtx.fillRect(0, 0, w, h);

    // Paradis Island Landmass
    mmCtx.fillStyle = '#2d4a26';
    mmCtx.beginPath(); mmCtx.arc(cx, cy, ISLAND_R * sc, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.strokeStyle = '#d4bc88'; mmCtx.lineWidth = 2.5; mmCtx.stroke();

    // Forest of Giant Trees emerald patch (West/Southwest)
    mmCtx.fillStyle = '#183d1c';
    mmCtx.beginPath(); mmCtx.arc(cx - 205 * sc, cy + 100 * sc, 58 * sc, 0, Math.PI * 2); mmCtx.fill();

    // 3 Concentric Walls: Maria, Rose, Sina
    [R_MARIA, R_ROSE, R_SINA].forEach((r, idx) => {
      mmCtx.strokeStyle = idx === 2 ? '#fef08a' : '#d6cfc2';
      mmCtx.lineWidth = idx === 0 ? 2.2 : 1.6;
      mmCtx.beginPath(); mmCtx.arc(cx, cy, r * sc, 0, Math.PI * 2); mmCtx.stroke();
    });

    // Red Titan Blips
    for (const t of titans) {
      if (t.dying) continue;
      mmCtx.fillStyle = t.type === 'colossal' ? '#ff2a55' : '#f87171';
      mmCtx.beginPath();
      mmCtx.arc(cx + t.root.position.x * sc, cy + t.root.position.z * sc, t.type === 'colossal' ? 4.2 : 2.6, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Gold Objective Star
    if (mode === 'story' && objBeaconGrp.visible) {
      mmCtx.fillStyle = '#fde047';
      mmCtx.beginPath();
      mmCtx.arc(cx + activeObjPos.x * sc, cy + activeObjPos.z * sc, 4.5, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Eren Yeager Position & Heading Arrow
    const px = cx + player.pos.x * sc, py = cy + player.pos.z * sc;
    mmCtx.save();
    mmCtx.translate(px, py);
    mmCtx.rotate(-player.yaw);
    mmCtx.fillStyle = player.isTitan ? '#22ff99' : '#38e8ff';
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6); mmCtx.lineTo(4.2, 4.5); mmCtx.lineTo(0, 2); mmCtx.lineTo(-4.2, 4.5);
    mmCtx.closePath(); mmCtx.fill();
    mmCtx.restore();
  }

  // =========================================================================
  // 12. MAIN SIMULATION LOOP
  // =========================================================================
  function updatePlayer(dt, elapsed) {
    if (player.slashCd > 0) player.slashCd -= dt;
    if (player.slashT > 0) player.slashT -= dt;
    if (player.invulnT > 0) player.invulnT -= dt;
    if (player.punchCd > 0) player.punchCd -= dt;
    if (player.punchT > 0) player.punchT -= dt;
    if (player.stompCd > 0) player.stompCd -= dt;

    if (lightningT > 0) {
      lightningT -= dt;
      shockRing.scale.addScalar(dt * 26);
      shockRingMat.opacity = Math.max(0, lightningT * 1.4);
      boltLight.intensity = Math.max(0, lightningT * 28);
      lightningGrp.rotation.y += dt * 14;
      if (lightningT <= 0) lightningGrp.visible = false;
    }

    // --- PLAYABLE 15-METER / 22-METER FOUNDING ATTACK TITAN FORM ---
    if (player.isTitan) {
      audio.setGasBoost(0);
      if (!player.founding) {
        player.shiftGauge = Math.max(0, player.shiftGauge - dt * 4.5);
        if (player.shiftGauge <= 0) { triggerTitanTransform(); return; }
      } else {
        player.shiftGauge = 100; // Infinite Founding Titan power during The Rumbling!
      }

      const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const moveDir = new THREE.Vector3();
      if (keys['KeyW'] || keys['ArrowUp']) moveDir.add(fwd);
      if (keys['KeyS'] || keys['ArrowDown']) moveDir.sub(fwd);
      if (keys['KeyD'] || keys['ArrowRight']) moveDir.add(right);
      if (keys['KeyA'] || keys['ArrowLeft']) moveDir.sub(right);
      if (moveDir.lengthSq() > 0) moveDir.normalize();

      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * 26, Math.min(1, dt * 8));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * 26, Math.min(1, dt * 8));
      player.pos.addScaledVector(player.vel, dt);
      player.pos.y = 0; player.onGround = true;

      // Keep on island + ocean beach
      const rDist = Math.hypot(player.pos.x, player.pos.z);
      if (rDist > ISLAND_R + 14) { player.pos.x *= (ISLAND_R + 14) / rDist; player.pos.z *= (ISLAND_R + 14) / rDist; }

      // Hardened Crystal Punch Hit Detection!
      if (player.punchT > 0) {
        const fistOrigin = player.pos.clone().add(new THREE.Vector3(0, 10, 0)).addScaledVector(fwd, 5.5);
        for (const t of titans) {
          if (t.dying || player.punchHitIds.has(t.id)) continue;
          if (t.root.position.distanceTo(fistOrigin) < 10.5 + t.scale * 3.5) {
            player.punchHitIds.add(t.id);
            const dmg = t.type === 'colossal' ? (player.hardened ? 190 : 120) : 999;
            t.hp -= dmg; t.staggerT = 3.2;
            spawnSparks(fistOrigin, 26, 0x7dd3fc);
            spawnSteam(t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.5, 0)), 14, 4, 5.5, 8, 0xe8f4ff, 1.4);
            audio.napeKill(); hitstopT = 0.12; shakeMag = Math.max(shakeMag, 0.95);
            t.root.position.addScaledVector(fwd, 9);
            if (t.hp <= 0) {
              t.dying = true; t.deathT = 0; kills++; chapterKills++; combo++; comboTimer = 7.5;
              const pts = (t.type === 'colossal' ? 3500 : 1400) * Math.min(5, combo);
              score += pts;
              showBanner('HARDENED HAYMAKER KO!!', `+${pts.toLocaleString()} PTS • "I'LL DESTROY EVERY LAST ONE!"`);
            } else {
              showBanner('HARDENED PUNCH CRUSH!', `Colossal HP: ${Math.max(0, Math.round((t.hp / t.maxHp) * 100))}%`);
            }
          }
        }
      }

      scout.visible = false; cableLineL.visible = false; cableLineR.visible = false;
      anchorRingL.visible = false; anchorRingR.visible = false;
      attackTitan.visible = camMode === '3rd';
      attackTitan.position.copy(player.pos); attackTitan.rotation.y = player.yaw;

      const moving = moveDir.lengthSq() > 0.05;
      if (moving) {
        player.titanPhase += dt * 7.2;
        const s = Math.sin(player.titanPhase);
        atLegL.rotation.x = s * 0.65; atLegR.rotation.x = -s * 0.65;
        atPelvis.position.y = 6.2 * AT_S + Math.abs(Math.cos(player.titanPhase)) * 0.55;
        player.titanStepCd -= dt;
        if (Math.abs(s) > 0.9 && player.titanStepCd <= 0) { player.titanStepCd = 0.36; audio.stomp(0.22); shakeMag = Math.max(shakeMag, 0.14); }
      } else {
        atLegL.rotation.x = THREE.MathUtils.lerp(atLegL.rotation.x, 0, dt * 8);
        atLegR.rotation.x = THREE.MathUtils.lerp(atLegR.rotation.x, 0, dt * 8);
      }
      if (player.punchT > 0) {
        const pp = Math.sin((1 - player.punchT / 0.34) * Math.PI);
        atArmL.rotation.x = player.punchSide < 0 ? 1.65 * pp + 0.4 : 0.4;
        atArmR.rotation.x = player.punchSide > 0 ? 1.65 * pp + 0.4 : 0.4;
        atTorso.rotation.y = (player.punchSide < 0 ? -0.55 : 0.55) * pp;
      } else {
        atArmL.rotation.x = 0.65; atArmR.rotation.x = 0.72; atTorso.rotation.y = THREE.MathUtils.lerp(atTorso.rotation.y, 0, dt * 10);
      }
      return;
    }

    // --- HUMAN EREN YEAGER (BEGINNER ON FOOT -> ODM MASTER!) ---
    if (player.canTitan) player.shiftGauge = Math.min(100, player.shiftGauge + dt * 2.5);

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
    const boosting = !!(player.canODM && keys['Space'] && !player.onGround && player.gas > 0.5);

    if (player.onGround) {
      const runSpd = player.canODM ? 17.5 : 15.0;
      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * runSpd, Math.min(1, dt * 11));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * runSpd, Math.min(1, dt * 11));
      player.gas = Math.min(100, player.gas + dt * 10);
    } else {
      player.vel.addScaledVector(moveDir, (hooked ? 35 : 20) * dt);
      player.vel.y -= (hooked ? 12.0 : 21.5) * dt;
    }

    if (hooked) {
      const targetAnchor = tmpV1.set(0, 0, 0);
      let cnt = 0;
      if (player.hookL) { targetAnchor.add(player.hookL.point); cnt++; player.hookL.shootT = Math.min(1, (player.hookL.shootT || 0) + dt * 16); }
      if (player.hookR) { targetAnchor.add(player.hookR.point); cnt++; player.hookR.shootT = Math.min(1, (player.hookR.shootT || 0) + dt * 16); }
      targetAnchor.multiplyScalar(1 / cnt);
      const toAnchor = tmpV2.copy(targetAnchor).sub(player.pos);
      const dist = toAnchor.length();
      if (dist > 3.0) {
        toAnchor.divideScalar(dist);
        const pullForce = (cnt === 2 ? (player.proODM ? 84 : 72) : 48) + (boosting ? 38 : 0);
        player.vel.addScaledVector(toAnchor, pullForce * dt);
        if (toAnchor.y > -0.25) player.vel.y += 16.5 * dt;
      }
      player.vel.multiplyScalar(Math.pow(0.95, dt));
    }

    if (boosting) {
      const aimDir = new THREE.Vector3();
      camera.getWorldDirection(aimDir);
      player.vel.addScaledVector(aimDir, (player.proODM ? 64 : 54) * dt);
      player.gas = Math.max(0, player.gas - dt * (player.proODM ? 8 : 11));
      audio.setGasBoost(1);
    } else {
      audio.setGasBoost(hooked ? 0.3 : 0);
    }

    const maxSpd = player.proODM ? 64 : 56;
    const spd = player.vel.length();
    if (spd > maxSpd) player.vel.multiplyScalar(maxSpd / spd);

    if (!player.onGround && player.canODM && (boosting || (hooked && spd > 18) || spd > 28)) {
      if (Math.random() < (boosting ? 0.85 : 0.52)) {
        const backPos = player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)).addScaledVector(player.vel.clone().normalize(), -0.9);
        spawnSteam(backPos, 1, 0.32, boosting ? 1.85 : 1.3, 0.6, 0xeef9ff, 0.45);
      }
    }

    // Move & Collide with Island Ground, Rooftops & Concentric Walls (with open Gate Archways!)
    const prevY = player.pos.y;
    player.pos.addScaledVector(player.vel, dt);
    const rDist = Math.hypot(player.pos.x, player.pos.z);
    if (rDist > ISLAND_R + 18) { player.pos.x *= (ISLAND_R + 18) / rDist; player.pos.z *= (ISLAND_R + 18) / rDist; }

    player.onGround = false;
    if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; player.onGround = true; }

    // Concentric 3-Wall Collision (Walk on top of 50m walls OR pass right through the 4 arched gates!)
    for (const wc of wallColliders) {
      const r = Math.hypot(player.pos.x, player.pos.z);
      if (Math.abs(r - wc.radius) < wc.halfThick) {
        const ang = (Math.atan2(player.pos.x, player.pos.z) + Math.PI * 2) % (Math.PI * 2);
        const inGate = wc.gateAngles.some(ga => {
          let d = Math.abs(ang - ga);
          if (d > Math.PI) d = Math.PI * 2 - d;
          return d < wc.gateHalfArc;
        });
        if (inGate && player.pos.y < 22) continue; // Pass right through the giant Gate Archway!
        if (prevY >= wc.height - 1.5 && player.vel.y <= 0 && player.pos.y <= wc.height) {
          player.pos.y = wc.height; player.vel.y = 0; player.onGround = true;
        } else if (player.pos.y < wc.height - 0.8) {
          const pushR = r < wc.radius ? wc.radius - wc.halfThick : wc.radius + wc.halfThick;
          player.pos.x = (player.pos.x / r) * pushR;
          player.pos.z = (player.pos.z / r) * pushR;
        }
      }
    }

    // Building & Giant Redwood Tree Collisions
    const pRad = 0.75;
    for (const b of buildings) {
      if (player.pos.x > b.minX - pRad && player.pos.x < b.maxX + pRad &&
          player.pos.z > b.minZ - pRad && player.pos.z < b.maxZ + pRad) {
        if (prevY >= b.roofY - 1.2 && player.vel.y <= 0 && player.pos.y <= b.roofY) {
          player.pos.y = b.roofY; player.vel.y = 0; player.onGround = true;
        } else if (player.pos.y < b.roofY - 0.6) {
          const dL = Math.abs(player.pos.x - (b.minX - pRad)), dR = Math.abs(player.pos.x - (b.maxX + pRad));
          const dB = Math.abs(player.pos.z - (b.minZ - pRad)), dF = Math.abs(player.pos.z - (b.maxZ + pRad));
          const m = Math.min(dL, dR, dB, dF);
          if (m === dL) { player.pos.x = b.minX - pRad; player.vel.x = Math.min(0, player.vel.x); }
          else if (m === dR) { player.pos.x = b.maxX + pRad; player.vel.x = Math.max(0, player.vel.x); }
          else if (m === dB) { player.pos.z = b.minZ - pRad; player.vel.z = Math.min(0, player.vel.z); }
          else { player.pos.z = b.maxZ + pRad; player.vel.z = Math.max(0, player.vel.z); }
        }
      }
    }

    // Supply Crate Refills
    if (player.canODM) {
      for (const sp of supplyStations) {
        if (player.pos.distanceTo(sp) < 5.5 && (player.gas < 95 || player.bladeSets < 4 || player.bladeDur < 100)) {
          player.gas = 100; player.bladeDur = 100; player.bladeSets = 4;
          audio.reload(); showBanner('ODM RESUPPLIED!', 'Gas 100% • 4 Full Ultrahard Blade Sets');
        }
      }
    }

    // Ultrahard Blade Nape Slash Detection!
    if (player.slashT > 0) {
      for (const t of titans) {
        if (t.dying || player.slashHitIds.has(t.id)) continue;
        const napePos = getTitanNapePos(t);
        const napeDist = napePos.distanceTo(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)));
        if (napeDist <= 3.8 + t.scale * 2.2) {
          player.slashHitIds.add(t.id);
          const dmg = t.type === 'colossal' ? 125 : 999;
          t.hp -= dmg;
          spawnSparks(napePos, 24, 0xffe49c);
          spawnSteam(napePos, 12, 2.2, 4.4, 7.5, t.type === 'dummy' ? 0xd6b485 : 0xc81e1e, 0.9);
          spawnSteam(napePos, 10, 3.0, 5.2, 8.5, 0xf8fafc, 1.7);
          audio.napeKill(); hitstopT = 0.14; shakeMag = Math.max(shakeMag, 0.7);
          if (t.hp <= 0) {
            t.dying = true; t.deathT = 0; kills++; chapterKills++; combo++; comboTimer = 7.5;
            if (player.canTitan) player.shiftGauge = Math.min(100, player.shiftGauge + 28);
            const pts = ((t.type === 'colossal' ? 3500 : t.type === 'dummy' ? 400 : 1000) + Math.round(spd * 12)) * Math.min(5, combo);
            score += pts;
            showBanner(t.type === 'dummy' ? 'CADET NAPE CUT!' : t.type === 'colossal' ? 'COLOSSAL NAPE SEVERED!!' : 'EREN — NAPE SEVERED!', `+${pts.toLocaleString()} PTS • ${Math.round(spd * 3.6)} KM/H`);
            player.hookL = null; player.hookR = null;
            player.vel.y = Math.max(player.vel.y, 14);
          } else {
            showBanner('DEEP NAPE STRIKE!', `Colossal HP: ${Math.max(0, Math.round((t.hp / t.maxHp) * 100))}%`);
          }
          continue;
        }
        const bodyCenter = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.42, 0));
        if (t.type !== 'dummy' && bodyCenter.distanceTo(player.pos) < 3.0 + t.scale * 2.4) {
          player.slashHitIds.add(t.id); t.staggerT = 4.2;
          spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 14, 0xffd166);
          audio.stomp(0.28); showBanner('TENDONS SEVERED!', 'Titan crippled — strike the NAPE!');
        }
      }
    }

    // Update Human Eren Pose
    scout.visible = camMode === '3rd';
    scout.position.copy(player.pos);
    scout.rotation.y = player.yaw;
    scout.rotation.x = THREE.MathUtils.lerp(scout.rotation.x, player.onGround ? -moveDir.length() * 0.14 : -Math.min(0.65, spd * 0.018), Math.min(1, dt * 10));
    if (player.slashT > 0) {
      const spinP = 1 - player.slashT / 0.28;
      scout.rotation.y = player.yaw + spinP * Math.PI * 4;
      slashRingMat.opacity = Math.sin(spinP * Math.PI) * 0.9;
      slashRing.rotation.z = spinP * 10;
    } else slashRingMat.opacity = 0;

    const flutter = Math.sin(elapsed * (7 + spd * 0.45)) * (0.08 + spd * 0.008);
    cloakPivot.rotation.x = -Math.min(1.18, 0.18 + spd * 0.028) + flutter;
    cloakLowerPivot.rotation.x = Math.sin(elapsed * (11 + spd * 0.55) - 1.2) * (0.14 + spd * 0.012);
    const runSwing = player.onGround && moveDir.lengthSq() > 0.1 ? Math.sin(elapsed * 14) * 0.65 : 0.15;
    scLegL.rotation.x = runSwing; scLegR.rotation.x = -runSwing;

    // 3D Steel Cables & Anchor Rings
    const hipL = new THREE.Vector3(-0.42, 0.95, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos);
    const hipR = new THREE.Vector3(0.42, 0.95, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos);
    if (player.hookL) {
      const tL = THREE.MathUtils.clamp(player.hookL.shootT || 1, 0.08, 1);
      positionCable(cableLineL, hipL, hipL.clone().lerp(player.hookL.point, tL));
      anchorRingL.visible = true; anchorRingL.position.copy(player.hookL.point); anchorRingL.lookAt(camera.position);
    } else { cableLineL.visible = false; anchorRingL.visible = false; }

    if (player.hookR) {
      const tR = THREE.MathUtils.clamp(player.hookR.shootT || 1, 0.08, 1);
      positionCable(cableLineR, hipR, hipR.clone().lerp(player.hookR.point, tR));
      anchorRingR.visible = true; anchorRingR.position.copy(player.hookR.point); anchorRingR.lookAt(camera.position);
    } else { cableLineR.visible = false; anchorRingR.visible = false; }
  }

  function updateTitans(dt) {
    for (let i = titans.length - 1; i >= 0; i--) {
      const t = titans[i];
      if (t.dying) {
        t.deathT += dt;
        t.root.rotation.x = THREE.MathUtils.lerp(t.root.rotation.x, Math.PI * 0.48, Math.min(1, dt * 4.5));
        t.root.position.y = Math.max(-1.5, t.root.position.y - dt * 2.5);
        t.steamT += dt;
        if (t.steamT > 0.16 && t.type !== 'dummy') {
          t.steamT = 0;
          spawnSteam(t.root.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 2, 3, 5 * t.scale, 7, 0xf3f0ea, 1.8);
        }
        if (t.deathT > 2.2) t.root.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.5));
        if (t.deathT > 3.2) {
          scene.remove(t.root);
          t.hitBoxMeshes.forEach(m => { const ix = titanHitMeshes.indexOf(m); if (ix >= 0) titanHitMeshes.splice(ix, 1); });
          titans.splice(i, 1);
        }
        continue;
      }

      if (t.type === 'dummy') continue; // Wooden training dummies stand still!

      if (t.type === 'colossal') {
        t.steamT += dt;
        if (t.steamT > 0.25) { t.steamT = 0; spawnSteam(getTitanNapePos(t), 2, 4, 6.5, 7.5, 0xf5efe6, 2.0); }
      }

      if (t.staggerT > 0) {
        t.staggerT -= dt;
        t.pelvis.position.y = THREE.MathUtils.lerp(t.pelvis.position.y, 3.1 * t.scale, dt * 6);
        t.torso.rotation.x = THREE.MathUtils.lerp(t.torso.rotation.x, 0.55, dt * 6);
        continue;
      } else {
        t.pelvis.position.y = THREE.MathUtils.lerp(t.pelvis.position.y, 6.2 * t.scale, dt * 5);
        t.torso.rotation.x = THREE.MathUtils.lerp(t.torso.rotation.x, t.type === 'abnormal' ? 0.34 : 0.08, dt * 5);
      }

      if (mode === 'title') {
        t.phase += dt * 1.6;
        t.leftArm.rotation.x = -0.35 + Math.sin(t.phase) * 0.16;
        t.rightArm.rotation.x = -0.25 - Math.sin(t.phase) * 0.16;
        continue;
      }

      const distToPlayer = t.root.position.distanceTo(player.pos);
      const goal = distToPlayer < 65 ? player.pos : t.patrolCenter;
      const dx = goal.x - t.root.position.x, dz = goal.z - t.root.position.z;
      const dist = Math.hypot(dx, dz);
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - t.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      t.root.rotation.y += diff * Math.min(1, dt * 2.2);

      if (dist > 6.5 * t.scale) {
        const step = t.speed * dt;
        t.root.position.x += Math.sin(t.root.rotation.y) * step;
        t.root.position.z += Math.cos(t.root.rotation.y) * step;
        t.phase += dt * (t.type === 'abnormal' ? 6.8 : 3.2);
        const s = Math.sin(t.phase);
        t.leftLeg.rotation.x = s * 0.58; t.rightLeg.rotation.x = -s * 0.58;
        t.leftArm.rotation.x = -s * 0.52; t.rightArm.rotation.x = s * 0.52;
        t.pelvis.position.y = 6.2 * t.scale + Math.abs(Math.cos(t.phase)) * 0.48 * t.scale;
      }

      // Swipe knockback if human Eren lingers right in front of Titan's mouth
      if (!player.isTitan && player.invulnT <= 0 && player.slashT <= 0 && distToPlayer < 4.5 * t.scale && Math.abs(player.pos.y - t.height * 0.55) < 4.5 * t.scale) {
        const toP = player.pos.clone().sub(t.root.position).normalize();
        const tFwd = new THREE.Vector3(Math.sin(t.root.rotation.y), 0, Math.cos(t.root.rotation.y));
        if (toP.dot(tFwd) > 0.35) {
          player.invulnT = 1.6; player.hookL = null; player.hookR = null;
          player.vel.copy(tFwd).multiplyScalar(20).add(new THREE.Vector3(0, 13, 0));
          audio.roar(); shakeMag = 0.8;
          elDamageFlash.style.opacity = '0.85';
          setTimeout(() => { elDamageFlash.style.opacity = '0'; }, 280);
          showBanner('TITAN SWIPE!', 'Attack from BEHIND to sever the Nape safely!');
        }
      }
    }
  }

  function updateCameraAndHUD(dt, elapsed) {
    // Keep dynamic real-time shadow frustum centered on Eren Yeager across the ENTIRE 900m island!
    const snapX = Math.round(player.pos.x / 4) * 4;
    const snapZ = Math.round(player.pos.z / 4) * 4;
    sunLight.target.position.set(snapX, 0, snapZ);
    sunLight.position.set(snapX + sunOffset.x, sunOffset.y, snapZ + sunOffset.z);

    if (mode === 'title') {
      const ang = elapsed * 0.12;
      scout.visible = true;
      scout.position.set(-4.8 + Math.sin(elapsed * 0.6) * 1.1, 24.5 + Math.sin(elapsed * 1.2) * 0.4, 244);
      scout.rotation.set(-0.22, Math.PI - 0.16, 0.16);
      cloakPivot.rotation.x = -0.82 + Math.sin(elapsed * 9) * 0.1;
      positionCable(cableLineL, new THREE.Vector3(scout.position.x - 0.34, scout.position.y + 0.78, scout.position.z), new THREE.Vector3(-25, 11.5, 274));
      positionCable(cableLineR, new THREE.Vector3(scout.position.x + 0.34, scout.position.y + 0.78, scout.position.z), new THREE.Vector3(24, 26, 288));
      camera.fov = 66; camera.updateProjectionMatrix();
      camera.position.set(-9.5 + Math.sin(ang) * 2.0, 26.5, 232 + Math.cos(ang) * 1.5);
      camera.lookAt(0, 37, 319); // Iconic Season 1 shot: 60m Colossal Titan's head & steaming shoulders towering OVER 50m Wall Maria!
      return;
    }

    const spd = player.vel.length();
    const targetFov = THREE.MathUtils.clamp(68 + (spd - 14) * 0.65, 68, 94);
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 6));
    camera.updateProjectionMatrix();

    const lookQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
    const camBack = new THREE.Vector3(0, 0, 1).applyQuaternion(lookQuat);
    const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(lookQuat);
    const sideVel = player.vel.dot(camRight);
    player.camRoll = THREE.MathUtils.lerp(player.camRoll || 0, player.isTitan ? 0 : THREE.MathUtils.clamp(-sideVel * 0.0045, -0.14, 0.14), Math.min(1, dt * 7));

    if (camMode === '3rd') {
      const dist = player.isTitan ? (player.founding ? 58 : 21) : (4.8 + Math.min(3.2, spd * 0.055));
      const hOff = player.isTitan ? (player.founding ? 44 : 15) : (player.ageStage === 'child' ? 1.65 : 2.05);
      const lookH = player.isTitan ? (player.founding ? 34 : 11.5) : 1.55;
      const targetPos = player.pos.clone().add(new THREE.Vector3(0, hOff, 0)).addScaledVector(camBack, dist);
      targetPos.y = Math.max(1.0, targetPos.y);
      camera.position.lerp(targetPos, Math.min(1, dt * 16));
      camera.lookAt(player.pos.clone().add(new THREE.Vector3(0, lookH, 0)).addScaledVector(camBack, -22));
      camera.rotateZ(player.camRoll);
    } else {
      camera.position.copy(player.pos).add(new THREE.Vector3(0, player.isTitan ? (player.founding ? 44 : 14) : (player.ageStage === 'child' ? 1.15 : 1.58), 0));
      camera.quaternion.copy(lookQuat);
      camera.rotateZ(player.camRoll);
    }

    if (shakeMag > 0.005) {
      camera.position.x += (Math.random() - 0.5) * shakeMag;
      camera.position.y += (Math.random() - 0.5) * shakeMag;
      shakeMag *= Math.pow(0.02, dt);
    }

    elSpeedLines.style.opacity = THREE.MathUtils.clamp((spd - 24) / 20, 0, 0.94).toFixed(2);

    // Grapple Lock Preview Brackets
    const previewL = player.canODM && !player.isTitan ? (player.hookL || findHookTarget(-1)) : null;
    const previewR = player.canODM && !player.isTitan ? (player.hookR || findHookTarget(1)) : null;
    const previewCenter = player.canODM && !player.isTitan ? findHookTarget(0) : null;

    elCrosshair.classList.toggle('in-range', !!(previewL || previewR || previewCenter));
    elCrosshair.classList.toggle('titan-lock', !!(previewCenter && previewCenter.titan));
    elHookLeftInd.classList.toggle('hooked', !!player.hookL);
    elHookRightInd.classList.toggle('hooked', !!player.hookR);

    function projMark(el, target, active) {
      if (!target) { el.classList.add('hidden'); return; }
      const p = target.point.clone().project(camera);
      if (p.z < 1 && Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.94) {
        el.classList.remove('hidden'); el.classList.toggle('active', active);
        el.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
        el.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else el.classList.add('hidden');
    }
    projMark(elGrappleMarkL, previewL, !!player.hookL);
    projMark(elGrappleMarkR, previewR, !!player.hookR);

    if (previewCenter && previewCenter.titan) {
      elTargetInfo.classList.remove('hidden');
      elTargetName.textContent = previewCenter.titan.name;
      elTargetDist.textContent = `${Math.round(previewCenter.dist)}m`;
    } else elTargetInfo.classList.add('hidden');

    // Nearest Titan Nape Marker
    let nearestT = null, nearestD = 125;
    for (const t of titans) {
      if (t.dying) continue;
      const d = t.root.position.distanceTo(player.pos);
      if (d < nearestD) { nearestD = d; nearestT = t; }
    }
    if (nearestT && player.canBlade) {
      const np = getTitanNapePos(nearestT);
      const proj = np.clone().project(camera);
      if (proj.z < 1 && Math.abs(proj.x) < 0.96 && Math.abs(proj.y) < 0.94) {
        elNapeMarker.classList.remove('hidden');
        elNapeMarker.style.left = `${(proj.x * 0.5 + 0.5) * window.innerWidth}px`;
        elNapeMarker.style.top = `${(-proj.y * 0.5 + 0.5) * window.innerHeight}px`;
        elNapeDist.textContent = `NAPE ${Math.round(np.distanceTo(player.pos))}m`;
      } else elNapeMarker.classList.add('hidden');
    } else elNapeMarker.classList.add('hidden');

    // HUD Text & Gauges
    const ch = CHAPTERS[curChapterIdx];
    document.getElementById('hudRank').textContent = mode === 'freeroam' ? 'FOUNDING EREN' : ch.rank;
    document.getElementById('hudForm').textContent = player.isTitan ? (player.founding ? '👑 FOUNDING TITAN' : '⚡ ATTACK TITAN') : (player.canODM ? 'SCOUT ODM' : 'ON FOOT');
    document.getElementById('hudZone').textContent = getZoneName(player.pos.x, player.pos.z);
    document.getElementById('hudChapter').textContent = mode === 'freeroam' ? 'FREE ROAM' : `${ch.id} / 10`;
    document.getElementById('hudTitansLeft').textContent = String(titans.filter(t => !t.dying).length);
    document.getElementById('hudScore').textContent = score.toLocaleString();
    document.getElementById('hudSpeed').textContent = String(Math.round(spd * 3.6));

    document.getElementById('hudGasVal').textContent = player.canODM ? `${Math.round(player.gas)}%` : 'LOCKED';
    document.getElementById('barGas').style.width = player.canODM ? `${player.gas}%` : '0%';
    document.getElementById('gasHint').textContent = player.canODM ? 'HOLD SHIFT / R-CLICK GRAPPLE • SPACE BOOST' : 'UNLOCKS IN CHAPTER 3 (104TH CADET)';

    document.getElementById('hudBladeVal').textContent = player.canBlade ? `${Math.round(player.bladeDur)}%` : 'LOCKED';
    document.getElementById('barBlade').style.width = player.canBlade ? `${player.bladeDur}%` : '0%';
    document.getElementById('hudBladeSets').textContent = player.canBlade ? `(×${player.bladeSets})` : '';
    document.getElementById('bladeHint').textContent = player.canBlade ? 'L-CLICK NAPE SLASH • R SWAP BLADES' : 'UNLOCKS IN CHAPTER 3 (104TH CADET)';

    const shiftPct = Math.round(player.shiftGauge);
    document.getElementById('hudShiftVal').textContent = !player.canTitan ? 'LOCKED' : (player.isTitan ? (player.founding ? '∞ RUMBLING' : `${Math.ceil(player.shiftGauge / 4.5)}s`) : `${shiftPct}%`);
    document.getElementById('barShift').style.width = player.canTitan ? `${shiftPct}%` : '0%';
    const shiftCard = document.getElementById('titanShiftCard');
    shiftCard.classList.toggle('ready', player.canTitan && !player.isTitan && shiftPct >= 100);
    shiftCard.classList.toggle('active-titan', player.isTitan);
    document.getElementById('shiftHint').innerHTML = !player.canTitan
      ? 'AWAKENS IN CHAPTER 4 (TROST)'
      : (player.isTitan ? (player.warHammer ? 'L-CLICK PUNCH • SPACE CRYSTAL SPIKES • <kbd>F</kbd> EJECT' : 'L-CLICK PUNCH • SPACE STOMP • <kbd>F</kbd> EJECT') : (shiftPct >= 100 ? '⚡ READY! PRESS <kbd>F</kbd> TO TRANSFORM!' : 'SLAY TITANS TO CHARGE'));

    // Story Objective Card (All 10 Chapters: Birth 835 -> Death 854)
    if (mode === 'story') {
      document.getElementById('objChapterTitle').textContent = `CHAPTER ${ch.id} / 10 • ${ch.year}`;
      document.getElementById('objTitle').textContent = ch.title;
      const dObj = Math.round(Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z));
      document.getElementById('objDist').textContent = `${dObj}m`;
      if (ch.id === 1) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Born in Shiganshina! Walk to the Great Oak Tree on the hill to dream of freedom.'
          : 'You woke from a long dream under the tree. Walk back to the Yeager Family Home.';
        document.getElementById('objProgress').textContent = chapterStep === 0 ? 'Step 1 / 2' : 'Step 2 / 2';
      } else if (ch.id === 2) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Walk to the golden beacon outside your home to collect Grisha\'s Basement Key.'
          : 'Colossal Titan Breach! Sprint North to the Wall Maria Evacuation Gate!';
        document.getElementById('objProgress').textContent = chapterStep === 0 ? 'Key: 0 / 1' : 'Escape: Reach Gate';
      } else if (ch.id === 3) {
        document.getElementById('objDesc').textContent = 'Hold Shift/Right-Click to grapple & release to FLING through 4 Rings + slice 3 Dummies!';
        document.getElementById('objProgress').textContent = `Rings ${ringsCollected}/4 • Dummies ${chapterKills}/3`;
      } else if (ch.id === 4) {
        document.getElementById('objDesc').textContent = 'Defend Trost! Slay invading Titans with ODM Gear or press F to unleash the Attack Titan!';
        document.getElementById('objProgress').textContent = `Titans Slain: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 5) {
        document.getElementById('objDesc').textContent = 'Swing through the 80m Giant Redwood Forest & hunt the Abnormal Titan ambush!';
        document.getElementById('objProgress').textContent = `Titans Slain: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 6) {
        document.getElementById('objDesc').textContent = 'Battle the 60m Colossal Titan Boss & its vanguard to reclaim Shiganshina!';
        document.getElementById('objProgress').textContent = `Targets Defeated: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 7) {
        document.getElementById('objDesc').textContent = 'Fling off 50m Wall Maria South across the open plains and reach The Ocean Shoreline!';
        document.getElementById('objProgress').textContent = 'Goal: Reach The Ocean';
      } else if (ch.id === 8) {
        document.getElementById('objDesc').textContent = 'Season 4 Eren! Transform (F) & press Space for War Hammer Crystal Spikes! Defeat 5 Titans!';
        document.getElementById('objProgress').textContent = `Targets Defeated: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 9) {
        document.getElementById('objDesc').textContent = 'The Rumbling! Press F for 48m Founding Titan & clash beside 60m Colossal Wall Titans!';
        document.getElementById('objProgress').textContent = `Vanguard Defeated: ${chapterKills} / ${chapterTargetKills}`;
      } else {
        document.getElementById('objDesc').textContent = 'All Titans are gone. Return peacefully to the Great Oak Tree on Shiganshina\'s Hill.';
        document.getElementById('objProgress').textContent = 'Final Rest (Year 854)';
      }
    } else {
      document.getElementById('objChapterTitle').textContent = 'PARADIS ISLAND • OPEN WORLD';
      document.getElementById('objTitle').textContent = 'Free Roam All 3 Walls & Ocean';
      document.getElementById('objDesc').textContent = 'Press Tab anytime to jump to any of Eren\'s 10 Life Chapters (835–854)!';
      document.getElementById('objProgress').textContent = `Titans Slain: ${kills}`;
      document.getElementById('objDist').textContent = getZoneName(player.pos.x, player.pos.z);
    }

    const elCombo = document.getElementById('hudCombo');
    if (comboTimer > 0) { comboTimer -= dt; elCombo.classList.toggle('hidden', combo < 2); elCombo.textContent = `x${combo}`; }
    else { combo = 0; elCombo.classList.add('hidden'); }
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) elKillBanner.classList.add('hidden'); }

    drawMinimap();
  }

  let lastT = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const rawDt = Math.max(0.001, Math.min((now - lastT) / 1000, 0.05));
    lastT = now;
    let dt = rawDt;
    if (hitstopT > 0) { hitstopT -= rawDt; dt = rawDt * 0.14; }

    const elapsed = now * 0.001;
    oceanTex.offset.y = elapsed * 0.04;
    oceanTex.offset.x = Math.sin(elapsed * 0.3) * 0.02;
    surfLine.material.opacity = 0.35 + Math.sin(elapsed * 2.4) * 0.2;
    supplyRings.forEach((r, idx) => r.scale.setScalar(0.92 + Math.sin(elapsed * 3.2 + idx) * 0.12));
    if (objBeaconGrp.visible) objRingMesh.scale.setScalar(0.9 + Math.sin(elapsed * 4) * 0.14);

    if (mode === 'story' || mode === 'freeroam') {
      updatePlayer(dt, elapsed);
      updateStoryObjectives(dt);
    }
    updateTitans(dt);
    updateParticles(rawDt);
    updateCrystalSpikes(rawDt);
    updateCameraAndHUD(rawDt, elapsed);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // Clean verification/preview query hooks (?cover=1 | ?cover=birth | ?cover=rumbling | ?cover=ending)
  const coverMode = new URLSearchParams(window.location.search).get('cover');
  if (coverMode === '1') {
    elTitleOverlay.classList.add('hidden');
  } else if (coverMode === 'birth') {
    loadChapter(0); elLockPrompt.classList.add('hidden');
  } else if (coverMode === 'rumbling') {
    loadChapter(8); elLockPrompt.classList.add('hidden');
    player.pos.set(0, 0, 344); player.yaw = Math.PI;
    triggerTitanTransform();
    triggerTitanStomp();
  } else if (coverMode === 'ending') {
    loadChapter(9); elLockPrompt.classList.add('hidden');
    player.pos.set(-40, 0, 260); player.yaw = 0.72;
  }
})();
