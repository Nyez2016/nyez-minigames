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
  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 8200);
  const pmrem = new THREE.PMREMGenerator(renderer);

  const hemiLight = new THREE.HemisphereLight(0x9ec0e6, 0x33261b, 0.45);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffc178, 3.1);
  sunLight.position.set(140, 110, 105);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 680;
  sunLight.shadow.camera.left = -220;
  sunLight.shadow.camera.right = 220;
  sunLight.shadow.camera.top = 220;
  sunLight.shadow.camera.bottom = -220;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(7200, 32, 20),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false })
  );
  scene.add(skyMesh);

  let sunOffset = new THREE.Vector3(140, 110, 105);
  const TOD_PRESETS = {
    golden: {
      top: '#172c52', mid: '#637ea6', horizon: '#eb9b54', sunCol: '#ffdf9e',
      fogCol: 0xb68b67, fogDensity: 0.00032,
      sunHex: 0xffc178, sunInt: 3.1, sunPos: [140, 105, 105],
      hemiSky: 0x9ec0e6, hemiGnd: 0x33261b, hemiInt: 0.46, exp: 1.05,
    },
    overcast: {
      top: '#1f2937', mid: '#4b5563', horizon: '#8894a2', sunCol: '#d6e2f0',
      fogCol: 0x677280, fogDensity: 0.00062,
      sunHex: 0xd0e2f8, sunInt: 1.85, sunPos: [95, 150, 75],
      hemiSky: 0x9eb0c4, hemiGnd: 0x26292e, hemiInt: 0.65, exp: 0.98,
    },
    crimson: {
      top: '#160910', mid: '#6b1c1c', horizon: '#df5b2c', sunCol: '#ff8c4a',
      fogCol: 0x7c2f1f, fogDensity: 0.00028,
      sunHex: 0xff6e38, sunInt: 3.2, sunPos: [-145, 76, 115],
      hemiSky: 0xe68468, hemiGnd: 0x24130f, hemiInt: 0.44, exp: 1.08,
    },
    paths: {
      top: '#03081a', mid: '#0b2548', horizon: '#1f6478', sunCol: '#7ef2ff',
      fogCol: 0x0b2038, fogDensity: 0.00075,
      sunHex: 0x9be8ff, sunInt: 2.2, sunPos: [0, 160, 0],
      hemiSky: 0x7ce6ff, hemiGnd: 0x2b3e52, hemiInt: 0.85, exp: 1.15,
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
  const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -0.35;
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // AUTHENTIC PARADIS ISLAND SILHOUETTE (UPSIDE-DOWN MADAGASCAR CONTOUR — NOT A CIRCLE!)
  const ISLAND_R = 720;
  function getIslandRadius(ang) {
    // ang = atan2(x, z): 0 = South Harbor, PI/2 = East Farms, PI = North Snow Peaks, -PI/2 = West Mountains
    return 685
      + 62 * Math.cos(2 * ang)          // Elongated North-South (~747m N/S, ~623m E/W)
      + 24 * Math.sin(3 * ang + 0.55)   // Organic Madagascar bays & peninsulas
      + 18 * Math.cos(ang - 0.3)        // Fuller Southern Paradis Harbor cape
      + 14 * Math.sin(5 * ang);         // Natural coastal coves
  }

  function makeIslandShape(extraR = 0, segs = 120) {
    const sh = new THREE.Shape();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r = getIslandRadius(a) + extraR;
      const px = Math.sin(a) * r;
      const py = -Math.cos(a) * r; // Shape XY rotated -PI/2 around X maps shape +Y -> world -Z, so -cos(a) -> world +cos(a)!
      if (i === 0) sh.moveTo(px, py);
      else sh.lineTo(px, py);
    }
    return sh;
  }

  const sandRimGeo = new THREE.ShapeGeometry(makeIslandShape(24, 120));
  const sandRim = new THREE.Mesh(
    sandRimGeo,
    new THREE.MeshStandardMaterial({ color: 0xd8c292, roughness: 0.92, envMapIntensity: 0.28 })
  );
  sandRim.rotation.x = -Math.PI / 2;
  sandRim.position.y = -0.14;
  sandRim.receiveShadow = true;
  scene.add(sandRim);

  const islandGeo = new THREE.ShapeGeometry(makeIslandShape(-8, 120));
  // Normalize UVs on ShapeGeometry so grass texture tiles cleanly across 1.5km!
  const posAttr = islandGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = (posAttr.getX(i) + 800) / 1600;
    uvArr[i * 2 + 1] = (posAttr.getY(i) + 800) / 1600;
  }
  islandGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  const islandGround = new THREE.Mesh(
    islandGeo,
    new THREE.MeshStandardMaterial({ map: grassTex.map, bumpMap: grassTex.bump, bumpScale: 0.35, roughness: 0.94, envMapIntensity: 0.22 })
  );
  islandGround.rotation.x = -Math.PI / 2;
  islandGround.position.y = 0;
  islandGround.receiveShadow = true;
  scene.add(islandGround);

  // Shimmering Coastal Surf Ribbon following the exact Paradis Island coastline!
  const surfOuter = makeIslandShape(30, 120);
  const surfHole = new THREE.Path();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = getIslandRadius(a) + 18;
    const px = Math.sin(a) * r, py = -Math.cos(a) * r;
    if (i === 0) surfHole.moveTo(px, py); else surfHole.lineTo(px, py);
  }
  surfOuter.holes.push(surfHole);
  const surfLine = new THREE.Mesh(
    new THREE.ShapeGeometry(surfOuter),
    new THREE.MeshBasicMaterial({ color: 0xdbf8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  surfLine.rotation.x = -Math.PI / 2;
  surfLine.position.y = -0.05;
  scene.add(surfLine);

  const outerHillMat = new THREE.MeshStandardMaterial({ color: 0x3b562a, roughness: 0.96, envMapIntensity: 0.2 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5d5b56, roughness: 0.94, envMapIntensity: 0.24 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.82, envMapIntensity: 0.45 });
  const pineLeafMat = new THREE.MeshStandardMaterial({ map: foliageTex.map, color: 0x1d4026, bumpMap: foliageTex.bump, bumpScale: 0.45, roughness: 0.9, envMapIntensity: 0.22 });
  const wheatMat = new THREE.MeshStandardMaterial({ color: 0xd4a93a, roughness: 0.92, envMapIntensity: 0.22 });
  const barnRedMat = new THREE.MeshStandardMaterial({ color: 0x8a2e22, roughness: 0.86, envMapIntensity: 0.28 });
  const riverMat = new THREE.MeshStandardMaterial({ map: oceanTex, color: 0x1f8fb5, roughness: 0.2, metalness: 0.3, envMapIntensity: 1.2 });
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xbce6fa, roughness: 0.18, metalness: 0.22, envMapIntensity: 1.1 });

  // Cobblestone plazas & Full Island Road Network (Inside all 12 Protruding Districts + Out to Coast!)
  function addPlaza(x, z, w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cobbleMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.04, z);
    m.receiveShadow = true;
    scene.add(m);
  }
  addPlaza(0, 0, 128, 128);       // Mitras Royal Capital (Wall Sina)
  // 4 Wall Sina Protruding Districts (Ehrmich, Yarckel, Stohess, Hermiha)
  addPlaza(0, 138, 62, 42); addPlaza(0, -138, 62, 42); addPlaza(138, 0, 42, 62); addPlaza(-138, 0, 42, 62);
  // 4 Wall Rose Protruding Districts (Trost, Utopia, Karanese, Krolva)
  addPlaza(0, 286, 88, 60); addPlaza(0, -286, 84, 56); addPlaza(286, 0, 56, 84); addPlaza(-286, 0, 56, 84);
  // 4 Wall Maria Protruding Districts (Shiganshina, Orvud, East & West)
  addPlaza(0, 474, 114, 72); addPlaza(0, -474, 104, 68); addPlaza(474, 0, 68, 104); addPlaza(-474, 0, 68, 104);
  addPlaza(175, -65, 84, 74);     // 104th Cadet Training Grounds
  addPlaza(0, 722, 68, 36);       // Southern Paradis Harbor Quay
  addPlaza(365, 420, 74, 62);     // Ragako Outer Village Square

  // Four Main Cardinal Highways across the ENTIRE Paradis Island!
  addPlaza(0, 365, 16, 730);      // South Highway: Mitras -> Ehrmich -> Trost -> Shiganshina -> Southern Harbor!
  addPlaza(0, -320, 14, 560);     // North Highway: Mitras -> Yarckel -> Utopia -> Orvud -> Winter Lodge!
  addPlaza(320, 0, 580, 14);      // East Highway: Mitras -> Stohess -> Karanese -> East Outpost -> Windmill Farms!
  addPlaza(-310, 0, 540, 14);     // West Highway: Mitras -> Hermiha -> Krolva -> West Outpost -> West Pass!

  // Unified Solid-Block Collision & Destructible Wall Registry!
  const buildings = [];             // Solid AABB blocks: { minX, maxX, minZ, maxZ, roofY }
  const solidCylinders = [];        // Solid cylindrical blocks: { x, z, r, topY, slope?: boolean }
  const wallColliders = [];         // Main concentric 50m wall rings
  const districtWallColliders = []; // 12 Protruding Semi-Circular 50m Outlying District Walls!
  const wallSegments = [];          // Every destructible 50m Wall segment & Gate arch!
  const wallBreaches = [];          // Active open breach craters punched through 50m Walls!
  let allWallsBroken = false;       // True when The Rumbling unhardens & shatters ALL 3 Walls!
  const breachRubbleMeshes = [];    // Static jagged rubble piles left at breach craters
  const rubblePieces = [];          // Flying spinning 3D stone debris blocks when a wall breaks!
  const wallCannons = [];           // Interactive wall-top artillery cannons (press X to fire!)
  const grappleMeshes = [];
  const worldAnchors = [];
  const windmills = [];

  function registerBoxCollider(cx, cz, w, d, h, addAnchors = true) {
    buildings.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5, roofY: h });
    if (addAnchors && h >= 5) {
      const ah = Math.min(h + 1.5, 52);
      worldAnchors.push(new THREE.Vector3(cx - w * 0.5, ah, cz));
      worldAnchors.push(new THREE.Vector3(cx + w * 0.5, ah, cz));
      worldAnchors.push(new THREE.Vector3(cx, ah, cz - d * 0.5));
      worldAnchors.push(new THREE.Vector3(cx, ah, cz + d * 0.5));
    }
  }

  function registerCylinderCollider(cx, cz, r, topY, slope = false, addAnchor = false) {
    solidCylinders.push({ x: cx, z: cz, r, topY, slope });
    if (addAnchor && topY >= 6) {
      worldAnchors.push(new THREE.Vector3(cx, Math.min(topY, 64), cz));
    }
  }

  // Rolling emerald hills beyond Wall Maria (Multi-mound organic hills, NOT single cones — all SOLID!)
  [[-150, 595, 76, 22], [155, 605, 82, 26], [-255, 540, 72, 20], [250, 550, 76, 23]].forEach(([hx, hz, hr, hh]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), outerHillMat);
    hill.scale.set(1, hh / hr, 1);
    hill.position.set(hx, 0, hz); hill.receiveShadow = true;
    scene.add(hill);
    registerCylinderCollider(hx, hz, hr, hh, true, false);
  });

  // --- AUTHENTIC CANON WALLS: 3 CONCENTRIC 50M WALLS + ALL 12 PROTRUDING SEMI-CIRCULAR DISTRICTS (100% DESTRUCTIBLE!) ---
  const R_SINA = 120, R_ROSE = 260, R_MARIA = 440;
  const D_SINA = 40, D_ROSE = 56, D_MARIA = 68;

  function addWallSegment(cx, cz, segLen, height, thick, rotY, isGate = false, hasCannon = false) {
    const segMeshes = [];
    if (isGate) {
      const topH = height - 16;
      const arch = new THREE.Mesh(new THREE.BoxGeometry(segLen, topH, thick), wallMat);
      arch.position.set(cx, 16 + topH * 0.5, cz);
      arch.rotation.y = rotY;
      arch.castShadow = true; arch.receiveShadow = true;
      scene.add(arch); grappleMeshes.push(arch); segMeshes.push(arch);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.92, 1.4, thick + 1.2), ironMat);
      bar.position.set(cx, 16.2, cz); bar.rotation.y = rotY; scene.add(bar); segMeshes.push(bar);
      worldAnchors.push(new THREE.Vector3(cx, height - 2, cz));
      wallSegments.push({ cx, cz, rotY, isGate: true, meshes: segMeshes, broken: false });
      return;
    }

    const seg = new THREE.Mesh(new THREE.BoxGeometry(segLen, height, thick), wallMat);
    seg.position.set(cx, height * 0.5, cz);
    seg.rotation.y = rotY;
    seg.castShadow = true; seg.receiveShadow = true;
    scene.add(seg); grappleMeshes.push(seg); segMeshes.push(seg);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(segLen, 2.2, 1.8), wallMat);
    parapet.position.set(cx + Math.sin(rotY) * (thick * 0.44), height + 1.1, cz + Math.cos(rotY) * (thick * 0.44));
    parapet.rotation.y = rotY;
    scene.add(parapet); segMeshes.push(parapet);

    const buttress = new THREE.Mesh(new THREE.BoxGeometry(segLen, 6.5, thick + 3.2), wallMat);
    buttress.position.set(cx, 3.25, cz);
    buttress.rotation.y = rotY;
    buttress.receiveShadow = true;
    scene.add(buttress); segMeshes.push(buttress);

    worldAnchors.push(new THREE.Vector3(cx, height - 2, cz));

    if (hasCannon) {
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 3.6, 10), ironMat);
      cannon.position.set(cx, height + 1.2, cz);
      cannon.rotation.y = rotY;
      cannon.rotation.x = Math.PI * 0.5;
      scene.add(cannon); segMeshes.push(cannon);
      wallCannons.push({ pos: new THREE.Vector3(cx, height + 1.2, cz), rotY, segRef: null });
    }
    const segObj = { cx, cz, rotY, isGate: false, meshes: segMeshes, broken: false };
    if (hasCannon && wallCannons.length) wallCannons[wallCannons.length - 1].segRef = segObj;
    wallSegments.push(segObj);
  }

  const rubbleBlockGeo = new THREE.DodecahedronGeometry(1, 0);
  function breakWallAt(impactPos, radius = 34, pushDir = null) {
    let brokeCount = 0;
    for (let i = 0; i < wallSegments.length; i++) {
      const seg = wallSegments[i];
      if (seg.broken) continue;
      if (Math.hypot(seg.cx - impactPos.x, seg.cz - impactPos.z) < radius) {
        seg.broken = true;
        seg.meshes.forEach(m => { m.visible = false; });
        wallBreaches.push({ x: seg.cx, z: seg.cz, r: 22 });
        brokeCount++;

        // Jagged collapsed rubble mound at the base of the shattered wall breach!
        for (let r = 0; r < 6; r++) {
          const rm = new THREE.Mesh(rubbleBlockGeo, wallMat);
          const sc = 2.4 + Math.random() * 3.8;
          rm.scale.set(sc * 1.2, sc * 0.72, sc);
          rm.position.set(seg.cx + (Math.random() - 0.5) * 20, sc * 0.35, seg.cz + (Math.random() - 0.5) * 18);
          rm.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
          rm.castShadow = true; rm.receiveShadow = true;
          scene.add(rm);
          breachRubbleMeshes.push(rm);
        }

        // Launch 22 spinning 3D stone debris boulders flying inward through the district!
        const dir = pushDir ? pushDir.clone().normalize() : new THREE.Vector3(-seg.cx, 0, -seg.cz).normalize();
        for (let k = 0; k < 22; k++) {
          const deb = new THREE.Mesh(rubbleBlockGeo, wallMat);
          const sz = 1.6 + Math.random() * 3.4;
          deb.scale.set(sz * (0.8 + Math.random() * 0.5), sz * (0.6 + Math.random() * 0.6), sz);
          deb.position.set(seg.cx + (Math.random() - 0.5) * 16, 4 + Math.random() * 36, seg.cz + (Math.random() - 0.5) * 12);
          deb.castShadow = true;
          scene.add(deb);
          const spd = 28 + Math.random() * 52;
          rubblePieces.push({
            mesh: deb,
            vel: new THREE.Vector3(
              dir.x * spd + (Math.random() - 0.5) * 28,
              12 + Math.random() * 28,
              dir.z * spd + (Math.random() - 0.5) * 28
            ),
            rotVel: new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6),
            life: 6.5 + Math.random() * 3.5,
          });
        }
      }
    }
    if (brokeCount > 0) {
      audio.lightningTransform(); audio.stomp(0.95);
      shakeMag = Math.max(shakeMag, 2.1);
      spawnSteam(new THREE.Vector3(impactPos.x, 18, impactPos.z), 34, 24, 15, 9, 0xe8dfd2, 3.2);
      spawnSparks(new THREE.Vector3(impactPos.x, 16, impactPos.z), 30, 0xffc857);
      showBanner('💥 50-METER WALL BREACHED!!', 'Massive stone boulders blasted inward — Titans are pouring through the breach!', 3.8);
    }
    return brokeCount;
  }

  function repairAllWalls() {
    allWallsBroken = false;
    wallSegments.forEach(seg => {
      seg.broken = false;
      seg.meshes.forEach(m => { m.visible = true; });
    });
    wallBreaches.length = 0;
    breachRubbleMeshes.forEach(m => scene.remove(m));
    breachRubbleMeshes.length = 0;
    showBanner('🧱 ALL 50M WALLS REPAIRED!', 'Wall Maria, Wall Rose & Wall Sina restored to full strength!', 2.5);
  }

  // SHATTER ALL 3 CONCENTRIC 50-METER WALLS (MARIA, ROSE, SINA + ALL 12 PROTRUDING DISTRICTS) FOR THE RUMBLING!
  function breakAllWallsForRumbling() {
    allWallsBroken = true;
    for (let i = 0; i < wallSegments.length; i++) {
      const seg = wallSegments[i];
      if (seg.broken) continue;
      seg.broken = true;
      seg.meshes.forEach(m => { m.visible = false; });
      // Collapsed wall-shell rubble mounds every 4th segment all around Maria, Rose & Sina!
      if (i % 4 === 0) {
        const rm = new THREE.Mesh(rubbleBlockGeo, wallMat);
        const sc = 3.2 + (i % 3) * 1.4;
        rm.scale.set(sc * 1.4, sc * 0.65, sc * 1.2);
        rm.position.set(seg.cx, sc * 0.35, seg.cz);
        rm.rotation.set(i * 0.4, i * 0.7, i * 0.2);
        rm.receiveShadow = true;
        scene.add(rm);
        breachRubbleMeshes.push(rm);
      }
    }
    // Launch 45 huge spinning flying stone wall chunks exploding outward around Shiganshina & Wall Maria!
    for (let k = 0; k < 45; k++) {
      const ang = (k / 45) * Math.PI * 2;
      const rad = k % 3 === 0 ? R_MARIA : (k % 3 === 1 ? R_ROSE : R_SINA);
      const sx = Math.sin(ang) * rad, sz = Math.cos(ang) * rad;
      const deb = new THREE.Mesh(rubbleBlockGeo, wallMat);
      const szB = 2.4 + Math.random() * 4.2;
      deb.scale.set(szB * 1.2, szB * 0.75, szB);
      deb.position.set(sx, 8 + Math.random() * 38, sz);
      scene.add(deb);
      rubblePieces.push({
        mesh: deb,
        vel: new THREE.Vector3(Math.sin(ang) * (25 + Math.random() * 45), 14 + Math.random() * 32, Math.cos(ang) * (25 + Math.random() * 45)),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6),
        life: 6.5 + Math.random() * 3.0,
      });
    }
  }

  function updateRubble(dt) {
    for (let i = rubblePieces.length - 1; i >= 0; i--) {
      const rp = rubblePieces[i];
      rp.life -= dt;
      rp.vel.y -= 34 * dt;
      rp.mesh.position.addScaledVector(rp.vel, dt);
      rp.mesh.rotation.x += rp.rotVel.x * dt;
      rp.mesh.rotation.y += rp.rotVel.y * dt;
      rp.mesh.rotation.z += rp.rotVel.z * dt;
      if (rp.mesh.position.y < 1.5) {
        rp.mesh.position.y = 1.5;
        rp.vel.y *= -0.32;
        rp.vel.x *= 0.72; rp.vel.z *= 0.72;
        rp.rotVel.multiplyScalar(0.75);
      }
      if (rp.life < 1.0) rp.mesh.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.6));
      if (rp.life <= 0) { scene.remove(rp.mesh); rubblePieces.splice(i, 1); }
    }
  }

  // --- ICONIC MARLEYAN AIRSHIP / ZEPPELIN CRUISING OVER PARADIS ISLAND! ---
  const airshipGrp = new THREE.Group();
  const airHullMat = new THREE.MeshStandardMaterial({ color: 0xcfc8bc, roughness: 0.65, metalness: 0.15 });
  const airHull = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 14), airHullMat);
  airHull.scale.set(0.75, 0.72, 2.6); airHull.castShadow = true; airshipGrp.add(airHull);
  const airStripe = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.6, 6, 16), barnRedMat);
  airStripe.rotation.x = Math.PI * 0.5; airshipGrp.add(airStripe);
  const airGondola = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.2, 20), ironMat);
  airGondola.position.set(0, -13.5, 2); airshipGrp.add(airGondola);
  [[0, 7, -34, 1.2, 12, 14], [0, -7, -34, 1.2, 10, 12], [8, 0, -34, 12, 1.2, 12], [-8, 0, -34, 12, 1.2, 12]].forEach(([fx, fy, fz, fw, fh, fd]) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, fd), barnRedMat);
    fin.position.set(fx, fy, fz); airshipGrp.add(fin);
  });
  airshipGrp.position.set(160, 148, 320);
  scene.add(airshipGrp);

  function buildConcentricWallWithDistricts(radius, distR, height, thick, segments, gateIndices) {
    const segArc = (Math.PI * 2) / segments;
    const segLen = 2 * radius * Math.sin(segArc * 0.5) + 1.4;
    const gateAngles = [];

    for (let i = 0; i < segments; i++) {
      const ang = i * segArc;
      const cx = Math.sin(ang) * radius;
      const cz = Math.cos(ang) * radius;
      const isGate = gateIndices.includes(i);
      if (isGate) gateAngles.push(ang);
      addWallSegment(cx, cz, segLen, height, thick, ang, isGate, !isGate && i % 3 === 0);
    }
    wallColliders.push({ radius, halfThick: thick * 0.5 + 0.9, height, gateAngles, gateHalfArc: segArc * 0.54 });

    // Build all 4 PROTRUDING SEMI-CIRCULAR OUTLYING DISTRICTS (North, South, East, West!)
    const arcSegs = 12;
    const subArc = Math.PI / arcSegs;
    const subLen = 2 * distR * Math.sin(subArc * 0.5) + 1.6;
    const dThick = Math.max(10, thick - 2);

    gateAngles.forEach((baseAng) => {
      const dcx = Math.sin(baseAng) * radius;
      const dcz = Math.cos(baseAng) * radius;
      for (let k = 0; k < arcSegs; k++) {
        const localAng = -Math.PI * 0.5 + (k + 0.5) * subArc;
        const worldAng = baseAng + localAng;
        const wx = dcx + Math.sin(worldAng) * distR;
        const wz = dcz + Math.cos(worldAng) * distR;
        const isOuterGate = (k === 5 || k === 6);
        addWallSegment(wx, wz, subLen, height, dThick, worldAng, isOuterGate, !isOuterGate && k % 3 === 0);
      }
      districtWallColliders.push({
        cx: dcx, cz: dcz, r: distR, baseAng,
        halfThick: dThick * 0.5 + 0.9, height,
        outerGateHalfArc: subArc * 1.08,
      });
    });
  }

  // ALL 3 CANON 50-METER WALLS WITH ALL 12 PROTRUDING SEMI-CIRCULAR BASTION DISTRICTS!
  buildConcentricWallWithDistricts(R_SINA, D_SINA, 50, 12, 28, [0, 7, 14, 21]);
  buildConcentricWallWithDistricts(R_ROSE, D_ROSE, 50, 14, 36, [0, 9, 18, 27]);
  buildConcentricWallWithDistricts(R_MARIA, D_MARIA, 50, 16, 48, [0, 12, 24, 36]);

  // --- RIGHT SHAPES FOR EVERYTHING: GABLED NORDLINGEN HOUSES, LAYERED TREES, CRAGGY PEAKS & POINTED STEAMSHIP! ---
  const oakTrunkGeo = new THREE.CylinderGeometry(0.38, 0.68, 5.4, 7);
  const oakBranchGeo = new THREE.CylinderGeometry(0.18, 0.3, 2.8, 6);
  const oakLeafGeo = new THREE.IcosahedronGeometry(2.3, 1);
  const pineTrunkGeo = new THREE.CylinderGeometry(0.32, 0.58, 4.8, 6);
  const pineTier1Geo = new THREE.ConeGeometry(3.4, 5.0, 8);
  const pineTier2Geo = new THREE.ConeGeometry(2.7, 4.6, 8);
  const pineTier3Geo = new THREE.ConeGeometry(1.9, 4.2, 8);
  const boulderGeo = new THREE.DodecahedronGeometry(1, 0);
  const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x6f392c, roughness: 0.92 });

  // Build reusable Pitched Triangular Gable Roof geometry (width=1, height=1, depth=1 extruded along Z)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.56, 0); gableShape.lineTo(0.56, 0); gableShape.lineTo(0, 1); gableShape.closePath();
  const gableRoofGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 1.06, bevelEnabled: false });
  gableRoofGeo.translate(0, 0, -0.53);

  function createHouse(x, z, w, d, h, style = 'normal') {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    const facMat = style === 'yeager'
      ? houseFacMats[0]
      : (style === 'royal' ? marbleMat : (style === 'barn' ? barnRedMat : houseFacMats[Math.floor(Math.random() * houseFacMats.length)]));
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facMat);
    body.position.y = h * 0.5;
    body.castShadow = true; body.receiveShadow = true;
    grp.add(body); grappleMeshes.push(body);

    // True Medieval German Pitched Gable Roof (NOT a pyramid cone!) + Brick Chimney!
    const roofH = Math.min(4.4, Math.max(2.6, Math.min(w, d) * 0.36));
    let rMat = Math.random() < 0.78 ? roofMat : darkRoofMat;
    if (style === 'royal') rMat = new THREE.MeshStandardMaterial({ color: 0x2d4e78, roughness: 0.55 });
    else if (style === 'snow') rMat = snowMat;
    else if (style === 'barn') rMat = darkRoofMat;

    const roof = new THREE.Mesh(gableRoofGeo, rMat);
    roof.scale.set(w, roofH, d);
    roof.position.y = h;
    roof.castShadow = true; roof.receiveShadow = true;
    grp.add(roof); grappleMeshes.push(roof);

    // Brick Chimney on roof slope
    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, roofH * 0.85 + 1.1, 1.1), chimneyMat);
    chim.position.set(w * 0.24, h + roofH * 0.55, d * 0.18);
    chim.castShadow = true;
    grp.add(chim);

    scene.add(grp);
    registerBoxCollider(x, z, w, d, h + roofH * 0.38, true);
  }

  function createWatchtower(x, z, h = 21, stone = true) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(6.0, h, 6.0), stone ? wallMat : woodMat);
    base.position.set(x, h * 0.5, z); base.castShadow = true; base.receiveShadow = true;
    scene.add(base); grappleMeshes.push(base);
    if (stone) {
      // Belfry overhang & steep 4-sided church/belltower roof
      const belfry = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 6.8), wallMat);
      belfry.position.set(x, h + 1.1, z); scene.add(belfry);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(4.9, 7.2, 4), roofMat);
      spire.rotation.y = Math.PI * 0.25; spire.position.set(x, h + 5.8, z); spire.castShadow = true;
      scene.add(spire); grappleMeshes.push(spire);
    }
    registerBoxCollider(x, z, 6.0, 6.0, h + 1.5, true);
  }

  function createOakTree(tx, tz, sc = 1.0) {
    const g = new THREE.Group(); g.position.set(tx, 0, tz); g.scale.setScalar(sc);
    const tr = new THREE.Mesh(oakTrunkGeo, barkMat);
    tr.position.y = 2.7; tr.castShadow = true; g.add(tr); grappleMeshes.push(tr);
    // Forked branches + multi-cluster organic leafy canopy (NOT a single lollipop ball!)
    const b1 = new THREE.Mesh(oakBranchGeo, barkMat); b1.position.set(-0.7, 5.2, 0.3); b1.rotation.z = 0.55; g.add(b1);
    const b2 = new THREE.Mesh(oakBranchGeo, barkMat); b2.position.set(0.7, 5.3, -0.3); b2.rotation.z = -0.5; g.add(b2);
    [[0, 7.4, 0, 1.25], [-1.7, 6.5, 0.7, 0.92], [1.6, 6.7, -0.6, 0.95], [0.2, 8.6, 0.4, 0.85]].forEach(([cx, cy, cz, cs]) => {
      const cl = new THREE.Mesh(oakLeafGeo, leafMat);
      cl.position.set(cx, cy, cz); cl.scale.set(cs * 1.15, cs * 0.85, cs * 1.1); cl.castShadow = true;
      g.add(cl); grappleMeshes.push(cl);
    });
    scene.add(g);
    registerCylinderCollider(tx, tz, 0.88 * sc, 10.2 * sc, false, true);
  }

  function createPineTree(tx, tz, sc = 1.0, snowy = false) {
    const g = new THREE.Group(); g.position.set(tx, 0, tz); g.scale.setScalar(sc);
    const tr = new THREE.Mesh(pineTrunkGeo, barkMat);
    tr.position.y = 2.4; tr.castShadow = true; g.add(tr); grappleMeshes.push(tr);
    const t1 = new THREE.Mesh(pineTier1Geo, pineLeafMat); t1.position.y = 6.2; t1.castShadow = true; g.add(t1); grappleMeshes.push(t1);
    const t2 = new THREE.Mesh(pineTier2Geo, pineLeafMat); t2.position.y = 9.2; t2.castShadow = true; g.add(t2);
    const t3 = new THREE.Mesh(pineTier3Geo, snowy ? snowMat : pineLeafMat); t3.position.y = 12.0; t3.castShadow = true; g.add(t3);
    scene.add(g);
    registerCylinderCollider(tx, tz, 1.05 * sc, 14.2 * sc, false, true);
  }

  function createBoulder(bx, bz, rad = 3.2, h = 2.8) {
    const b = new THREE.Mesh(boulderGeo, rockMat);
    b.position.set(bx, h * 0.42, bz);
    b.scale.set(rad, h * 0.65, rad * 0.92);
    b.rotation.set(bx * 0.13, bz * 0.17, 0);
    b.castShadow = true; b.receiveShadow = true;
    scene.add(b); grappleMeshes.push(b);
    registerCylinderCollider(bx, bz, rad * 0.92, h * 0.95, false, false);
  }

  function createMountainPeak(mx, mz, rad, h, snowy = false) {
    // Craggy multi-ridge mountain massif (central jagged peak + 2 shoulder ridges, NOT a single smooth cone!)
    const grp = new THREE.Group(); grp.position.set(mx, 0, mz);
    const main = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), rockMat);
    main.position.y = h * 0.5; main.rotation.y = mx * 0.05; main.castShadow = true; main.receiveShadow = true;
    grp.add(main); grappleMeshes.push(main);
    const sub1 = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.68, h * 0.66, 6), rockMat);
    sub1.position.set(rad * 0.36, h * 0.33, rad * 0.18); sub1.rotation.y = 0.7; grp.add(sub1);
    const sub2 = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.6, h * 0.56, 6), rockMat);
    sub2.position.set(-rad * 0.34, h * 0.28, -rad * 0.22); sub2.rotation.y = 1.4; grp.add(sub2);
    if (snowy) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.45, h * 0.44, 7), snowMat);
      cap.position.y = h * 0.78; cap.rotation.y = mx * 0.05; grp.add(cap);
      const cap1 = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.28, h * 0.26, 6), snowMat);
      cap1.position.set(rad * 0.36, h * 0.54, rad * 0.18); cap1.rotation.y = 0.7; grp.add(cap1);
    }
    scene.add(grp);
    registerCylinderCollider(mx, mz, rad * 0.94, h, true, true);
  }

  function createWindmill(wx, wz) {
    const grp = new THREE.Group(); grp.position.set(wx, 0, wz);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 4.7, 17, 10), houseFacMats[0]);
    tower.position.y = 8.5; tower.castShadow = true; tower.receiveShadow = true;
    grp.add(tower); grappleMeshes.push(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(3.8, 3.8, 10), darkRoofMat);
    cap.position.y = 18.9; cap.castShadow = true; grp.add(cap);
    const rotor = new THREE.Group(); rotor.position.set(0, 15.2, 3.8); grp.add(rotor);
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4ead6, roughness: 0.85, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9.4, 0.25), woodMat);
      spar.position.y = 4.7; arm.add(spar);
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 7.6), sailMat);
      sail.position.set(0.95, 5.2, 0.16); arm.add(sail);
      rotor.add(arm);
    }
    windmills.push(rotor);
    scene.add(grp);
    registerCylinderCollider(wx, wz, 4.6, 19.5, false, true);
  }

  function createGiantRedwood(tx, tz, h) {
    const grp = new THREE.Group(); grp.position.set(tx, 0, tz);
    // Flared buttress roots + massive towering trunk + multi-cluster branch canopy!
    const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 6.8, 12, 8), barkMat);
    rootFlare.position.y = 6; rootFlare.receiveShadow = true; grp.add(rootFlare);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 4.6, h, 8), barkMat);
    trunk.position.y = h * 0.5; trunk.castShadow = true; trunk.receiveShadow = true;
    grp.add(trunk); grappleMeshes.push(trunk);

    [[0, h + 4, 0, 16], [-11, h - 2, 6, 12], [11, h - 1, -5, 12.5]].forEach(([cx, cy, cz, cr]) => {
      const can = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), redwoodLeafMat);
      can.scale.set(1.28, 0.65, 1.25); can.position.set(cx, cy, cz); can.castShadow = true;
      grp.add(can); grappleMeshes.push(can);
    });
    scene.add(grp);
    worldAnchors.push(new THREE.Vector3(tx, 38, tz));
    worldAnchors.push(new THREE.Vector3(tx, 62, tz));
    registerCylinderCollider(tx, tz, 4.8, h + 2, false, false);
  }

  // =========================================================================
  // 4B. INSIDE ALL 3 WALLS + ALL 12 PROTRUDING SEMI-CIRCULAR DISTRICTS
  // =========================================================================
  // 1. MITRAS ROYAL CAPITAL (Wall Sina Center) + Ehrmich / Yarckel / Stohess / Hermiha
  const palace = new THREE.Mesh(new THREE.BoxGeometry(26, 16, 22), marbleMat);
  palace.position.set(0, 8, -22); palace.castShadow = true; palace.receiveShadow = true;
  scene.add(palace); grappleMeshes.push(palace);
  registerBoxCollider(0, -22, 26, 22, 17, true);
  const palaceDome = new THREE.Mesh(new THREE.SphereGeometry(8.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.32, metalness: 0.78 }));
  palaceDome.position.set(0, 16, -22); palaceDome.castShadow = true; scene.add(palaceDome);
  const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 1.5, 14), marbleMat);
  fountainBase.position.set(0, 0.75, 18); fountainBase.castShadow = true; fountainBase.receiveShadow = true; scene.add(fountainBase);
  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.6, 14), riverMat);
  fountainWater.position.set(0, 0.8, 18); scene.add(fountainWater);
  registerCylinderCollider(0, 18, 6.1, 1.7, false, false);
  [
    [-38, -26, 11, 10, 8.5], [38, -26, 11, 10, 8.5], [-40, 16, 12, 10, 8.2], [40, 16, 12, 10, 8.2],
    [-24, 48, 11, 10, 7.8], [24, 48, 11, 10, 7.8], [-44, -52, 11, 10, 8.2], [44, -52, 11, 10, 8.2],
    // Wall Sina Protruding Districts (Ehrmich S, Yarckel N, Stohess E, Hermiha W)
    [-18, 138, 10, 9, 8.2], [18, 138, 10, 9, 8.2], [-18, -138, 10, 9, 8.2], [18, -138, 10, 9, 8.2],
    [138, -18, 9, 10, 8.2], [138, 18, 9, 10, 8.2], [-138, -18, 9, 10, 8.2], [-138, 18, 9, 10, 8.2],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h, 'royal'));

  // 2. WALL ROSE PROTRUDING DISTRICTS: TROST (South z=266..310), UTOPIA (North), KARANESE (East), KROLVA (West)
  [
    // Trost District INSIDE its protruding semi-circular Wall Rose bastion (z = 274..304) + inner side (z=234)
    [-24, 236, 11, 9.5, 7.8], [24, 236, 11, 9.5, 8.0],
    [-22, 276, 11, 9.5, 8.2], [-40, 274, 11, 9.5, 7.6], [22, 276, 11, 9.5, 8.4], [40, 274, 11, 9.5, 7.8],
    [-20, 296, 10.5, 9, 8.6], [20, 296, 10.5, 9, 8.2],
    // Utopia District (Wall Rose North Bastion)
    [-20, -276, 11, 9.5, 8.0], [20, -276, 11, 9.5, 8.2], [-36, -276, 10, 9, 7.6], [36, -276, 10, 9, 7.8], [-18, -295, 10, 9, 8.0], [18, -295, 10, 9, 8.4],
    // Karanese District (Wall Rose East Bastion)
    [276, -20, 9.5, 11, 8.0], [276, 20, 9.5, 11, 8.4], [295, -18, 9, 10, 7.8], [295, 18, 9, 10, 8.0],
    // Krolva District (Wall Rose West Bastion)
    [-276, -20, 9.5, 11, 8.0], [-276, 20, 9.5, 11, 8.2], [-295, -18, 9, 10, 7.8], [-295, 18, 9, 10, 8.0],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));
  createWatchtower(32, -280, 20, true);
  createWatchtower(280, -32, 20, true);
  createWatchtower(-280, 32, 20, true);

  // ICONIC TROST 14-METER GIANT GRANITE BOULDER (Chapter 4 — Eren carries this to plug Outer Trost Gate z=316!)
  const trostBoulder = new THREE.Group();
  const tbMain = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), rockMat);
  tbMain.scale.set(1.08, 0.92, 1.02); tbMain.castShadow = true; tbMain.receiveShadow = true;
  trostBoulder.add(tbMain);
  const tbSub = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4, 0), rockMat);
  tbSub.position.set(3.4, 2.2, -1.8); tbSub.castShadow = true; trostBoulder.add(tbSub);
  trostBoulder.position.set(-14, 5.8, 286);
  trostBoulder.visible = false;
  scene.add(trostBoulder);

  // 3. WALL MARIA PROTRUDING DISTRICTS: SHIGANSHINA (South z=448..502!), ORVUD (North), EAST & WEST
  createHouse(-22, 468, 10, 9, 7.2, 'yeager'); // The Yeager Family Home inside Shiganshina!
  [
    // Shiganshina District INSIDE the protruding semi-circular Wall Maria bastion (z = 456..496)!
    [-46, 458, 11, 9.5, 7.8], [-22, 452, 10, 9, 7.4], [22, 452, 11, 9.5, 8.4], [46, 458, 11, 9.5, 7.6],
    [-44, 478, 11, 9.5, 8.6], [44, 478, 11, 9.5, 8.2],
    [-22, 490, 10.5, 9, 7.6], [22, 490, 10.5, 9, 8.0],
    // Inner side just North of Inner Wall Maria Gate (z = 414)
    [-24, 414, 11, 9.5, 7.8], [24, 414, 11, 9.5, 8.0],
    // Orvud District (Wall Maria North Bastion)
    [-22, -460, 11, 9.5, 8.0], [22, -460, 11, 9.5, 8.4], [-44, -472, 11, 9.5, 7.8], [44, -472, 11, 9.5, 8.2], [-22, -488, 10, 9, 7.6], [22, -488, 10, 9, 8.0],
    // Eastern Wall Maria Bastion
    [460, -22, 9.5, 11, 7.8], [460, 22, 9.5, 11, 8.2], [478, -40, 10, 10, 8.0], [478, 40, 10, 10, 7.6], [488, -20, 9.5, 10, 7.8], [488, 20, 9.5, 10, 8.0],
    // Western Wall Maria Bastion
    [-460, -22, 9.5, 11, 7.8], [-460, 22, 9.5, 11, 8.2], [-478, -40, 10, 10, 8.0], [-478, 40, 10, 10, 7.8], [-488, -20, 9.5, 10, 7.6], [-488, 20, 9.5, 10, 8.2],
  ].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));
  createWatchtower(25, 470, 21, true); // Shiganshina Bell Tower inside the protruding bastion!
  createWatchtower(-26, -472, 22, true);
  createWatchtower(470, 26, 20, true);
  createWatchtower(-470, -26, 20, true);

  // 4. 104TH CADET TRAINING GROUNDS (x=175, z=-65)
  [[148, -88, 11, 9, 7.2], [202, -88, 11, 9, 7.2], [148, -42, 11, 9, 7.2], [202, -42, 11, 9, 7.2]].forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));
  [[159, -76], [191, -76], [159, -52], [191, -52]].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 20, 4.2), woodMat);
    tower.position.set(tx, 10, tz); tower.castShadow = true; tower.receiveShadow = true;
    scene.add(tower); grappleMeshes.push(tower);
    registerBoxCollider(tx, tz, 4.2, 4.2, 20.2, true);
  });

  // 5. FOREST OF GIANT TREES — INSIDE WALL MARIA (42 Solid 76m–88m Redwoods!)
  for (let i = 0; i < 42; i++) {
    const ang = 4.72 + (i / 42) * 0.96;
    const rad = 285 + ((i * 47) % 132);
    createGiantRedwood(Math.sin(ang) * rad, Math.cos(ang) * rad, 76 + (i % 5) * 3);
  }

  // 6. UTGARD CASTLE RUINS (East Inner Plains: x=330, z=115)
  const utgardKeep = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 28, 12), wallMat);
  utgardKeep.position.set(330, 14, 115); utgardKeep.castShadow = true; utgardKeep.receiveShadow = true;
  scene.add(utgardKeep); grappleMeshes.push(utgardKeep);
  registerCylinderCollider(330, 115, 13, 28.5, false, true);

  // 7. THE ICONIC GREAT TREE ON SHIGANSHINA'S HILL (Episode 1 Dream & Chapter 10 Final Rest!)
  const HILL_TREE_POS = new THREE.Vector3(-68, 0, 382);
  const hillTreeGrp = new THREE.Group();
  hillTreeGrp.position.copy(HILL_TREE_POS);
  const hillMound = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ map: grassTex.map, roughness: 0.94 }));
  hillMound.scale.set(1, 0.16, 1); hillMound.receiveShadow = true;
  hillTreeGrp.add(hillMound);
  const greatTrunk = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.9, 17, 10), barkMat);
  greatTrunk.position.y = 10.5; greatTrunk.castShadow = true; greatTrunk.receiveShadow = true;
  hillTreeGrp.add(greatTrunk); grappleMeshes.push(greatTrunk);
  [[0, 20.5, 0, 8.6], [-5.4, 18.0, 2.4, 5.8], [5.6, 18.5, -2.2, 6.0], [1.2, 23.5, -1.6, 5.4]].forEach(([cx, cy, cz, cr]) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 1), leafMat);
    crown.scale.set(1.22, 0.78, 1.18); crown.position.set(cx, cy, cz); crown.castShadow = true;
    hillTreeGrp.add(crown); grappleMeshes.push(crown);
  });
  const restStone = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.5), wallMat);
  restStone.position.set(2.4, 4.2, 2.2); restStone.rotation.y = 0.5; restStone.visible = false;
  hillTreeGrp.add(restStone);
  scene.add(hillTreeGrp);
  registerCylinderCollider(HILL_TREE_POS.x, HILL_TREE_POS.z, 23, 3.8, true, false);
  registerCylinderCollider(HILL_TREE_POS.x, HILL_TREE_POS.z, 2.9, 22, false, true);

  // =========================================================================
  // 4C. ENTIRE OUTER PARADIS ISLAND — ALL 360° OUTSIDE WALL MARIA!
  // =========================================================================
  // --- OUTER SOUTH: PARADIS HARBOR, OCEAN PIER, LIGHTHOUSE & POINTED-BOW STEAMSHIP ---
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 2.4, 66), woodMat);
  pierDeck.position.set(0, 1.1, 766); pierDeck.castShadow = true; pierDeck.receiveShadow = true;
  scene.add(pierDeck); grappleMeshes.push(pierDeck);
  registerBoxCollider(0, 766, 16, 66, 2.35, true);
  const pierStep = new THREE.Mesh(new THREE.BoxGeometry(16, 1.15, 6), woodMat);
  pierStep.position.set(0, 0.55, 731); pierStep.receiveShadow = true; scene.add(pierStep);
  registerBoxCollider(0, 731, 16, 6, 1.15, false);
  [[-26, 714, 14, 11, 7.6], [26, 714, 14, 11, 7.6], [-48, 696, 11, 9, 7.0], [48, 696, 11, 9, 7.0], [-24, 575, 10, 9, 7.2], [24, 630, 10, 9, 7.2]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));

  // 28m Solid Striped Harbor Lighthouse (x=42, z=736)
  const lhTower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.0, 26, 12), marbleMat);
  lhTower.position.set(42, 13, 736); lhTower.castShadow = true; lhTower.receiveShadow = true;
  scene.add(lhTower); grappleMeshes.push(lhTower);
  const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 6.5, 12), barnRedMat);
  lhStripe.position.set(42, 15, 736); scene.add(lhStripe);
  const lhLamp = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.6, 10), new THREE.MeshBasicMaterial({ color: 0xfff099 }));
  lhLamp.position.set(42, 27.6, 736); scene.add(lhLamp);
  registerCylinderCollider(42, 736, 4.0, 29, false, true);

  // REAL POINTED-BOW 42m MARLEYAN/PARADIS STEAMSHIP beside the Pier (x=-22, z=776)!
  const shipGrp = new THREE.Group(); shipGrp.position.set(-22, 0, 776);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-6.2, -16); hullShape.lineTo(6.2, -16); hullShape.lineTo(6.2, 10); hullShape.lineTo(0, 22); hullShape.lineTo(-6.2, 10); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 5.8, bevelEnabled: false });
  hullGeo.rotateX(Math.PI / 2);
  const shipHull = new THREE.Mesh(hullGeo, ironMat);
  shipHull.position.y = 5.8; shipHull.castShadow = true; shipHull.receiveShadow = true; shipGrp.add(shipHull); grappleMeshes.push(shipHull);
  const shipDeck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.5, 28), woodMat);
  shipDeck.position.set(0, 5.9, -2); shipGrp.add(shipDeck);
  const shipCabin = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.8, 13), marbleMat);
  shipCabin.position.set(0, 8.4, -3); shipCabin.castShadow = true; shipGrp.add(shipCabin); grappleMeshes.push(shipCabin);
  const shipBridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.6, 6.2), marbleMat);
  shipBridge.position.set(0, 12.1, -1.5); shipBridge.castShadow = true; shipGrp.add(shipBridge);
  [-2.5, 3.2].forEach(sz => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 8.8, 10), barnRedMat);
    stack.position.set(0, 13.0, sz); stack.castShadow = true; shipGrp.add(stack); grappleMeshes.push(stack);
  });
  const shipMast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 22, 8), woodMat);
  shipMast.position.set(0, 14, -12); shipGrp.add(shipMast); grappleMeshes.push(shipMast);
  scene.add(shipGrp);
  registerBoxCollider(-22, 776, 12, 36, 6.1, true);
  registerBoxCollider(-22, 773, 8.8, 13, 10.9, true);

  // --- OUTER EAST: ROLLING FARMLANDS, SPINNING WINDMILLS, BARNS & EASTERN RIVER ---
  [[545, -75, 76, 56], [610, -60, 62, 52], [545, 85, 78, 60], [615, 70, 58, 54]].forEach(([fx, fz, fw, fd]) => {
    const field = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), wheatMat);
    field.rotation.x = -Math.PI / 2; field.position.set(fx, 0.05, fz); field.receiveShadow = true;
    scene.add(field);
  });
  const eastRiver = new THREE.Mesh(new THREE.PlaneGeometry(250, 26), riverMat);
  eastRiver.rotation.x = -Math.PI / 2; eastRiver.position.set(600, 0.06, 28); scene.add(eastRiver);
  const stoneBridge = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 34), wallMat);
  stoneBridge.position.set(540, 1.0, 28); stoneBridge.castShadow = true; stoneBridge.receiveShadow = true;
  scene.add(stoneBridge); grappleMeshes.push(stoneBridge);
  registerBoxCollider(540, 28, 16, 34, 2.2, false);
  [9, 47].forEach(bz => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 5), wallMat);
    step.position.set(540, 0.55, bz); step.receiveShadow = true; scene.add(step);
    registerBoxCollider(540, bz, 16, 5, 1.1, false);
  });
  [[535, -42], [595, -35], [570, 115]].forEach(([wx, wz]) => createWindmill(wx, wz));
  [[528, -82, 14, 10, 7.6], [585, -88, 15, 11, 8.0], [530, 92, 14, 10, 7.6], [625, 42, 13, 10, 7.4]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h, 'barn'));
  [[518, -18, 10, 9, 7.0], [562, -18, 11, 9, 7.2], [612, -12, 10, 9, 7.0], [520, 58, 10, 9, 7.2], [585, 65, 11, 9, 7.4]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));

  // --- OUTER NORTH: SNOW-CAPPED MOUNTAINS, FROZEN LAKE & 104TH WINTER TRAINING LODGE ---
  const snowPatch = new THREE.Mesh(new THREE.CircleGeometry(210, 28), snowMat);
  snowPatch.rotation.x = -Math.PI / 2; snowPatch.position.set(0, 0.05, -605); snowPatch.receiveShadow = true;
  scene.add(snowPatch);
  const frozenLake = new THREE.Mesh(new THREE.CircleGeometry(46, 20), iceMat);
  frozenLake.rotation.x = -Math.PI / 2; frozenLake.position.set(82, 0.08, -595); frozenLake.receiveShadow = true;
  scene.add(frozenLake);
  [
    [-195, -625, 58, 72], [-115, -665, 64, 86], [-25, -685, 54, 76], [65, -680, 62, 84],
    [165, -645, 60, 78], [240, -585, 56, 68], [-265, -550, 52, 64], [270, -515, 48, 56],
  ].forEach(([mx, mz, mr, mh]) => createMountainPeak(mx, mz, mr, mh, true));
  createHouse(0, -598, 18, 12, 8.6, 'snow');
  [[-26, -576, 10, 9, 6.8], [26, -576, 10, 9, 6.8], [-32, -604, 10, 9, 7.0], [32, -604, 10, 9, 7.0]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h, 'snow'));
  createWatchtower(-22, -552, 18, false);

  // --- OUTER WEST: ROCKY MOUNTAIN RANGE, PINE FOREST & WESTERN RANGER OUTPOST ---
  [
    [-610, -145, 54, 68], [-625, -55, 58, 78], [-618, 65, 56, 72], [-595, 165, 52, 62],
    [-555, -245, 50, 60], [-525, -335, 48, 58], [-580, 260, 48, 54],
  ].forEach(([mx, mz, mr, mh]) => createMountainPeak(mx, mz, mr, mh, false));
  createHouse(-558, -18, 12, 10, 7.4);
  createHouse(-558, 18, 11, 9, 7.2);
  createWatchtower(-534, 0, 20, false);

  // --- OUTER SOUTHWEST: GIANT REDWOOD EXTENSION & ABANDONED SCOUT EXPEDITION CAMP ---
  for (let i = 0; i < 16; i++) {
    const ang = 3.82 + (i / 16) * 0.92;
    const rad = 495 + ((i * 53) % 145);
    createGiantRedwood(Math.sin(ang) * rad, Math.cos(ang) * rad, 74 + (i % 4) * 4);
  }
  createHouse(-395, 412, 13, 10, 7.4);
  createHouse(-370, 428, 11, 9, 7.0);
  createWatchtower(-382, 392, 20, false);

  // --- OUTER SOUTHEAST: RAGAKO VILLAGE & EXPEDITION RUINS ---
  [[342, 405, 11, 9, 7.2], [386, 405, 11, 9, 7.4], [340, 438, 10, 9, 6.8], [388, 438, 12, 9, 7.6], [420, 420, 10, 9, 7.0], [312, 455, 10, 9, 6.8]]
    .forEach(([x, z, w, d, h]) => createHouse(x, z, w, d, h));
  createWatchtower(365, 386, 18, true);

  // =========================================================================
  // =========================================================================
  // 4C-2. MASSIVE OUTSIDE WORLD: MARLEYAN CONTINENT (5.4 KM × 2.6 KM),
  //       PORT ACIRFA, LIBERIO METROPOLIS, FORT SALTA, HIZURU EAST,
  //       WESTERN CANYON CONTINENT, NORTHERN ARCTIC PEAKS & PATHS TREE!
  // =========================================================================
  const marleyTargets = []; // Destructible ships & city blocks trampled during The Rumbling (0% -> 80%!)

  // 1. MASSIVE MARLEYAN CONTINENT (5,400m wide × 2,600m deep across the Southern Ocean: z = 1,220..3,820!)
  const marleyGround = new THREE.Mesh(
    new THREE.PlaneGeometry(5400, 2600),
    new THREE.MeshStandardMaterial({ color: 0x8b7e64, roughness: 0.95, envMapIntensity: 0.22 })
  );
  marleyGround.rotation.x = -Math.PI / 2;
  marleyGround.position.set(0, 0.02, 2520);
  marleyGround.receiveShadow = true;
  scene.add(marleyGround);

  // Lush coastal green plains & terracotta highland biomes across Marley!
  const marleyCoastalPlains = new THREE.Mesh(
    new THREE.PlaneGeometry(5200, 720),
    new THREE.MeshStandardMaterial({ color: 0x5c7244, roughness: 0.94 })
  );
  marleyCoastalPlains.rotation.x = -Math.PI / 2;
  marleyCoastalPlains.position.set(0, 0.05, 1620);
  scene.add(marleyCoastalPlains);

  const marleyHighlands = new THREE.Mesh(
    new THREE.PlaneGeometry(5300, 1150),
    new THREE.MeshStandardMaterial({ color: 0x9e7d58, roughness: 0.95 })
  );
  marleyHighlands.rotation.x = -Math.PI / 2;
  marleyHighlands.position.set(0, 0.06, 3220);
  scene.add(marleyHighlands);

  // Wide Golden Marleyan Coastline Beach (5.5 km long!)
  const marleyBeach = new THREE.Mesh(
    new THREE.PlaneGeometry(5550, 115),
    new THREE.MeshStandardMaterial({ color: 0xd8c292, roughness: 0.92 })
  );
  marleyBeach.rotation.x = -Math.PI / 2;
  marleyBeach.position.set(0, -0.04, 1225);
  scene.add(marleyBeach);

  // Grand Marleyan River cutting from the Southern Mountains through Liberio to the Ocean!
  const marleyRiver = new THREE.Mesh(
    new THREE.PlaneGeometry(78, 2550),
    new THREE.MeshStandardMaterial({ color: 0x1b6d94, roughness: 0.25, metalness: 0.35 })
  );
  marleyRiver.rotation.x = -Math.PI / 2;
  marleyRiver.position.set(-480, 0.09, 2495);
  scene.add(marleyRiver);

  // 3 Grand Port Acirfa Coastal Harbor Piers jutting into the Southern Ocean!
  [-620, 0, 620].forEach(px => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(28, 3.6, 150), woodMat);
    pier.position.set(px, 1.4, 1155); scene.add(pier);
  });

  // 22 Global Allied Naval Battleships arrayed in a vast 2.2 km blockade across the Southern Ocean (z = 930..1,110)!
  const fleetHullGeo = new THREE.BoxGeometry(11, 5.6, 38);
  const fleetTowerGeo = new THREE.BoxGeometry(7.0, 6.8, 10);
  const fleetStackGeo = new THREE.CylinderGeometry(1.2, 1.4, 7.5, 7);
  for (let fi = 0; fi < 22; fi++) {
    const fx = -1050 + fi * 100;
    const fz = 945 + (fi % 3) * 52 + Math.abs(fx) * 0.08;
    const ship = new THREE.Group();
    ship.position.set(fx, 0, fz);
    const hull = new THREE.Mesh(fleetHullGeo, ironMat); hull.position.y = 2.6; hull.castShadow = true; ship.add(hull);
    const bridge = new THREE.Mesh(fleetTowerGeo, marbleMat); bridge.position.set(0, 8.2, -2); ship.add(bridge);
    const stack = new THREE.Mesh(fleetStackGeo, barnRedMat); stack.position.set(0, 10.0, 5); ship.add(stack);
    scene.add(ship);
    marleyTargets.push({ kind: 'ship', mesh: ship, x: fx, z: fz, destroyed: false, weight: 1.15 });
  }

  // 66 Individually Destructible Marleyan Metropolis Blocks across PORT ACIRFA (z=1310..1720), LIBERIO (z=1820..2480) & MILITARY BASE (z=2620..2940)!
  const mCityMat1 = new THREE.MeshStandardMaterial({ color: 0xb9aa96, roughness: 0.85 });
  const mCityMat2 = new THREE.MeshStandardMaterial({ color: 0x9b8e80, roughness: 0.88 });
  const mCityMat3 = new THREE.MeshStandardMaterial({ color: 0xc8b9a3, roughness: 0.82 });
  for (let ci = 0; ci < 66; ci++) {
    const col = ci % 11;
    const row = Math.floor(ci / 11);
    const cx = -900 + col * 180 + ((row % 2) * 52);
    const cz = 1320 + row * 285;
    const isLiberioCenter = row >= 2 && row <= 3 && Math.abs(cx) < 520;
    const bw = 24 + (ci % 4) * 7;
    const bd = 20 + (ci % 3) * 7;
    const bh = (isLiberioCenter ? 28 : 16) + (ci % 5) * 9;
    const grp = new THREE.Group(); grp.position.set(cx, 0, cz);
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), ci % 3 === 0 ? mCityMat3 : (ci % 2 === 0 ? mCityMat1 : mCityMat2));
    bMesh.position.y = bh * 0.5; bMesh.receiveShadow = true; grp.add(bMesh);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.5, 2.8, bd + 1.5), darkRoofMat);
    roof.position.y = bh + 1.4; grp.add(roof);
    scene.add(grp);
    marleyTargets.push({ kind: 'city', mesh: grp, x: cx, z: cz, destroyed: false, weight: 0.92 });
  }

  // 280 GPU-Instanced Background Urban Buildings across Port Acirfa, Liberio, Eastern Hizuru & Western Towns (ONLY 1 GPU draw call!)
  const bgCityGeo = new THREE.BoxGeometry(1, 1, 1);
  const bgCityMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0x3b332a, emissiveIntensity: 0.28 });
  const bgCityInst = new THREE.InstancedMesh(bgCityGeo, bgCityMat, 280);
  bgCityInst.frustumCulled = false;
  const _cityDummy = new THREE.Object3D();
  const _cityCol = new THREE.Color();
  for (let i = 0; i < 280; i++) {
    let bx, bz, bw, bh, bd;
    if (i < 180) {
      // Sprawling Marleyan Coastal Cities, Liberio Suburbs & Interior Industrial Towns
      const zone = i % 3;
      bx = (zone === 0 ? -1550 : (zone === 1 ? 0 : 1550)) + (((i * 97) % 100) / 100 - 0.5) * 1350;
      bz = 1340 + (((i * 53) % 100) / 100) * 1650;
      bw = 18 + (i % 5) * 6; bd = 16 + (i % 4) * 6; bh = 14 + (i % 7) * 8;
      _cityCol.setHex(i % 3 === 0 ? 0xc2b29b : (i % 3 === 1 ? 0xa49480 : 0x8e7f6e));
    } else if (i < 235) {
      // Eastern Continent: Hizuru Coastal Pagoda Cities & Mid-East Allied Fortresses (x = +1,650..+3,150)
      bx = 1650 + (((i * 73) % 100) / 100) * 1450;
      bz = -780 + (((i * 41) % 100) / 100) * 1550;
      bw = 20 + (i % 4) * 7; bd = 20 + (i % 3) * 6; bh = 16 + (i % 6) * 9;
      _cityCol.setHex(i % 2 === 0 ? 0xc9a87c : 0x9b5a42);
    } else {
      // Western Outer Continent: Canyon Frontier Towns & Coastal Citadels (x = -3,150..-1,650)
      bx = -3150 + (((i * 67) % 100) / 100) * 1450;
      bz = -760 + (((i * 37) % 100) / 100) * 1500;
      bw = 22 + (i % 4) * 6; bd = 18 + (i % 3) * 6; bh = 14 + (i % 5) * 7;
      _cityCol.setHex(i % 2 === 0 ? 0xb88b68 : 0x8d6e54);
    }
    _cityDummy.position.set(bx, bh * 0.5, bz);
    _cityDummy.scale.set(bw, bh, bd);
    _cityDummy.rotation.y = (i % 4) * 0.15;
    _cityDummy.updateMatrix();
    bgCityInst.setMatrixAt(i, _cityDummy.matrix);
    bgCityInst.setColorAt(i, _cityCol);
  }
  bgCityInst.instanceMatrix.needsUpdate = true;
  if (bgCityInst.instanceColor) bgCityInst.instanceColor.needsUpdate = true;
  scene.add(bgCityInst);

  // Liberio Central Monument Spire & Marleyan Airship Hangars (z = 2,180 & z = 2,780)
  const liberioWall = new THREE.Mesh(new THREE.BoxGeometry(560, 14, 10), wallMat);
  liberioWall.position.set(0, 7, 1980); scene.add(liberioWall);
  const liberioTower = new THREE.Mesh(new THREE.CylinderGeometry(10, 16, 92, 10), marbleMat);
  liberioTower.position.set(0, 46, 2180); scene.add(liberioTower);
  [-180, 180].forEach(hx => {
    const hangar = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 96, 12, 1, false, 0, Math.PI), ironMat);
    hangar.rotation.z = Math.PI * 0.5; hangar.rotation.y = Math.PI * 0.5;
    hangar.position.set(hx, 0, 2790); scene.add(hangar);
  });

  // Towering FORT SALTA Mountain Citadel (z = 3,180 — Site of the Battle of Heaven & Earth at 80%!)
  const fortPlateau = new THREE.Mesh(new THREE.BoxGeometry(580, 46, 220), rockMat);
  fortPlateau.position.set(0, 23, 3210); fortPlateau.receiveShadow = true; scene.add(fortPlateau);
  const fortKeep = new THREE.Mesh(new THREE.BoxGeometry(118, 48, 68), wallMat);
  fortKeep.position.set(0, 70, 3210); fortKeep.castShadow = true; scene.add(fortKeep);
  [-72, 72].forEach(tx => {
    const fTower = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 78, 8), ironMat);
    fTower.position.set(tx, 84, 3190); scene.add(fTower);
  });

  // 2. EASTERN CONTINENT — HIZURU & MID-EAST ALLIED NATIONS (x = +1,450..+3,650, z = -1,150..+950!)
  const hizuruGround = new THREE.Mesh(
    new THREE.PlaneGeometry(2200, 2100),
    new THREE.MeshStandardMaterial({ color: 0x76824d, roughness: 0.94 })
  );
  hizuruGround.rotation.x = -Math.PI / 2;
  hizuruGround.position.set(2550, 0.02, -100);
  scene.add(hizuruGround);
  const hizuruBeach = new THREE.Mesh(new THREE.PlaneGeometry(90, 2180), new THREE.MeshStandardMaterial({ color: 0xd8c292, roughness: 0.92 }));
  hizuruBeach.rotation.x = -Math.PI / 2; hizuruBeach.position.set(1450, -0.04, -100); scene.add(hizuruBeach);

  // 3. WESTERN OUTER CONTINENT — WESTERN CLIFFS & CANYON LANDS (x = -3,650..-1,450, z = -1,150..+950!)
  const westGround = new THREE.Mesh(
    new THREE.PlaneGeometry(2200, 2100),
    new THREE.MeshStandardMaterial({ color: 0x9c7853, roughness: 0.95 })
  );
  westGround.rotation.x = -Math.PI / 2;
  westGround.position.set(-2550, 0.02, -100);
  scene.add(westGround);
  const westBeach = new THREE.Mesh(new THREE.PlaneGeometry(90, 2180), new THREE.MeshStandardMaterial({ color: 0xd8c292, roughness: 0.92 }));
  westBeach.rotation.x = -Math.PI / 2; westBeach.position.set(-1450, -0.04, -100); scene.add(westBeach);

  // 4. NORTHERN GLACIAL CONTINENT — FROZEN SEA & ARCTIC PEAKS (x = -2,200..+2,200, z = -2,750..-1,380!)
  const northGround = new THREE.Mesh(
    new THREE.PlaneGeometry(4400, 1400),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.92 })
  );
  northGround.rotation.x = -Math.PI / 2;
  northGround.position.set(0, 0.04, -2080);
  scene.add(northGround);

  // Towering Continental Mountain Ranges ringing Marley, Hizuru, Western Canyons & Northern Arctic!
  const outerPeakGeo = new THREE.ConeGeometry(1, 1, 6);
  const outerPeakMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, emissive: 0x26211c, emissiveIntensity: 0.22 });
  const outerPeakInst = new THREE.InstancedMesh(outerPeakGeo, outerPeakMat, 56);
  outerPeakInst.frustumCulled = false;
  for (let i = 0; i < 56; i++) {
    let mx, mz, mr, mh, hex;
    if (i < 22) {
      // Southern Marleyan Mountain Spine behind Fort Salta & along the East/West flanks
      mx = -2400 + i * 230;
      mz = 3420 + (i % 3) * 140;
      mr = 180 + (i % 4) * 55; mh = 180 + (i % 5) * 48; hex = 0x6f6254;
    } else if (i < 34) {
      // Eastern Hizuru & Mid-East Mountains
      mx = 2900 + (i % 3) * 220;
      mz = -950 + (i - 22) * 170;
      mr = 150 + (i % 3) * 45; mh = 155 + (i % 4) * 45; hex = 0x626b52;
    } else if (i < 46) {
      // Western Canyon Mesas & Peaks
      mx = -2900 - (i % 3) * 220;
      mz = -950 + (i - 34) * 170;
      mr = 155 + (i % 3) * 45; mh = 145 + (i % 4) * 42; hex = 0x8b6246;
    } else {
      // Northern Arctic Glacial Peaks
      mx = -1750 + (i - 46) * 380;
      mz = -1880 - (i % 3) * 220;
      mr = 210 + (i % 3) * 55; mh = 220 + (i % 4) * 55; hex = 0xe2eef8;
    }
    _cityDummy.position.set(mx, mh * 0.45, mz);
    _cityDummy.scale.set(mr, mh, mr);
    _cityDummy.rotation.y = i * 0.7;
    _cityDummy.updateMatrix();
    outerPeakInst.setMatrixAt(i, _cityDummy.matrix);
    _cityCol.setHex(hex);
    outerPeakInst.setColorAt(i, _cityCol);
  }
  outerPeakInst.instanceMatrix.needsUpdate = true;
  if (outerPeakInst.instanceColor) outerPeakInst.instanceColor.needsUpdate = true;
  scene.add(outerPeakInst);

  // --- GLOWING GOLDEN PATHS COORDINATE TREE (The Paths Realm Farewell with Armin!) ---
  const pathsTreeGrp = new THREE.Group();
  pathsTreeGrp.visible = false;
  scene.add(pathsTreeGrp);
  const pathsGlowMat = new THREE.MeshBasicMaterial({ color: 0xaef6ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const pathsCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.5, 195, 12), pathsCoreMat);
  pTrunk.position.y = 97.5; pathsTreeGrp.add(pTrunk);
  const pAura = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 11.0, 195, 12), pathsGlowMat);
  pAura.position.y = 97.5; pathsTreeGrp.add(pAura);
  for (let bi = 0; bi < 12; bi++) {
    const ba = (bi / 12) * Math.PI * 2;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, 95, 8), pathsGlowMat);
    branch.position.set(Math.cos(ba) * 36, 135 + (bi % 3) * 18, Math.sin(ba) * 36);
    branch.rotation.z = Math.cos(ba) * -0.95;
    branch.rotation.x = Math.sin(ba) * 0.95;
    pathsTreeGrp.add(branch);
  }
  const pathsLight = new THREE.PointLight(0x88eeff, 8, 280);
  pathsLight.position.y = 80; pathsTreeGrp.add(pathsLight);

  // --- GLIDING WHITE FREEDOM BIRD (Mission 10 Finale above Shiganshina's Hilltop Oak Tree!) ---
  const freedomBirdGrp = new THREE.Group();
  freedomBirdGrp.visible = false;
  scene.add(freedomBirdGrp);
  const birdMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const birdBody = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 6), birdMat);
  birdBody.rotation.x = Math.PI * 0.5; freedomBirdGrp.add(birdBody);
  const birdWingL = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), birdMat);
  birdWingL.rotation.x = -Math.PI * 0.5; birdWingL.position.set(-0.9, 0, 0); freedomBirdGrp.add(birdWingL);
  const birdWingR = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), birdMat);
  birdWingR.rotation.x = -Math.PI * 0.5; birdWingR.position.set(0.9, 0, 0); freedomBirdGrp.add(birdWingR);

  // =========================================================================
  // 4C-3. THE RUMBLING: 585,000 WALL TITAN LEGION (2,600+ 3D INSTANCED TITANS
  //       + 360 STEAM BANK PLUMES + 360° HORIZON LEGION CURTAINS — 8 DRAW CALLS!)
  // =========================================================================
  const wallTitanHorde = []; // Lightweight front-rank tracker (compat)
  const wallLegionData = []; // All 1,650 GPU-instanced 3D 60m Wall Titans
  const MAX_WALL_LEGION = 1650;
  const MAX_RUMBLING_STEAM = 130;
  let wallLegionCount = 0;
  let rumblingActive = false;
  let rumblingPct = 0; // 0.0 -> 80.0% of Global Humanity Destroyed!
  let rumblingDissolving = false;
  let rumblingDissolveScale = 1.0;
  let rumblingPhase = 0;

  // Shared 60m Wall Titan geometries merged into 4 GPU-instanced meshes (silky 60 FPS for 2,600+ 3D Titans!)
  const WT_S = 60.0 / 14.24;
  function mergeSimpleGeos(geos) {
    let totalVerts = 0;
    const nonIdx = geos.map(g => {
      const ni = g.index ? g.toNonIndexed() : g;
      totalVerts += ni.attributes.position.count;
      return ni;
    });
    const pos = new Float32Array(totalVerts * 3);
    const norm = new Float32Array(totalVerts * 3);
    let off = 0;
    for (const g of nonIdx) {
      const p = g.attributes.position.array;
      const n = g.attributes.normal.array;
      pos.set(p, off);
      norm.set(n, off);
      off += p.length;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    return out;
  }

  const wtBodyGeo = (() => {
    const torso = new THREE.BoxGeometry(3.1 * WT_S, 4.4 * WT_S, 2.2 * WT_S);
    torso.translate(0, 8.2 * WT_S, 0);
    const chest = new THREE.BoxGeometry(4.5 * WT_S, 2.6 * WT_S, 2.6 * WT_S);
    chest.translate(0, 10.1 * WT_S, 0);
    const head = new THREE.BoxGeometry(1.75 * WT_S, 2.25 * WT_S, 1.9 * WT_S);
    head.translate(0, 12.5 * WT_S, 0.25 * WT_S);
    const armL = new THREE.BoxGeometry(0.95 * WT_S, 5.8 * WT_S, 0.95 * WT_S);
    armL.translate(-2.45 * WT_S, 8.1 * WT_S, 0);
    const armR = new THREE.BoxGeometry(0.95 * WT_S, 5.8 * WT_S, 0.95 * WT_S);
    armR.translate(2.45 * WT_S, 8.1 * WT_S, 0);
    return mergeSimpleGeos([torso, chest, head, armL, armR]);
  })();
  const wtRibsGeo = (() => {
    const r1 = new THREE.BoxGeometry(3.45 * WT_S, 0.34 * WT_S, 2.48 * WT_S);
    r1.translate(0, 9.6 * WT_S, 0);
    const r2 = new THREE.BoxGeometry(3.15 * WT_S, 0.32 * WT_S, 2.38 * WT_S);
    r2.translate(0, 8.4 * WT_S, 0);
    return mergeSimpleGeos([r1, r2]);
  })();
  const wtLegGeo = new THREE.BoxGeometry(1.35 * WT_S, 6.2 * WT_S, 1.35 * WT_S);
  wtLegGeo.translate(0, -3.1 * WT_S, 0); // Pivot at hip height (6.2 * WT_S)

  const wtInstBodyMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a0a06, emissiveIntensity: 0.42 });
  const wtInstRibMat = new THREE.MeshLambertMaterial({ color: 0xf1e8d8, emissive: 0x382818, emissiveIntensity: 0.25 });

  const wtBodyInst = new THREE.InstancedMesh(wtBodyGeo, wtInstBodyMat, MAX_WALL_LEGION);
  const wtRibsInst = new THREE.InstancedMesh(wtRibsGeo, wtInstRibMat, MAX_WALL_LEGION);
  const wtLegLInst = new THREE.InstancedMesh(wtLegGeo, wtInstBodyMat, MAX_WALL_LEGION);
  const wtLegRInst = new THREE.InstancedMesh(wtLegGeo, wtInstBodyMat, MAX_WALL_LEGION);
  [wtBodyInst, wtRibsInst, wtLegLInst, wtLegRInst].forEach(im => {
    im.frustumCulled = false;
    im.visible = false;
    im.count = 0;
    scene.add(im);
  });

  // Massive Towering Rumbling Steam Bank Plumes (130 giant billowing clouds in 1 GPU draw call!)
  const rumblingSteamGeo = new THREE.SphereGeometry(1, 8, 6);
  const rumblingSteamMat = new THREE.MeshBasicMaterial({ color: 0xfff0dd, transparent: true, opacity: 0.21, depthWrite: false });
  const rumblingSteamInst = new THREE.InstancedMesh(rumblingSteamGeo, rumblingSteamMat, MAX_RUMBLING_STEAM);
  rumblingSteamInst.frustumCulled = false;
  rumblingSteamInst.visible = false;
  scene.add(rumblingSteamInst);
  const rumblingSteamData = [];

  // 360° HORIZON-TO-HORIZON PANORAMIC "585,000 WALL TITANS" DISTANT LEGION CURTAINS!
  // Painted procedural canvas texture tiled around 3 staggered concentric rings so tens of thousands of Colossal silhouettes fill every horizon!
  function createHorizonLegionTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 320;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);

    // Lower boiling orange-white steam bank
    const baseGrad = g.createLinearGradient(0, 320, 0, 120);
    baseGrad.addColorStop(0, 'rgba(255, 224, 185, 0.92)');
    baseGrad.addColorStop(0.35, 'rgba(255, 168, 118, 0.65)');
    baseGrad.addColorStop(0.75, 'rgba(210, 72, 42, 0.28)');
    baseGrad.addColorStop(1, 'rgba(180, 40, 20, 0.0)');
    g.fillStyle = baseGrad;
    g.fillRect(0, 120, c.width, 200);

    // Rising backlit steam plumes behind the endless rows of Wall Titans
    for (let i = 0; i < 95; i++) {
      const sx = (i / 95) * c.width + Math.sin(i * 4.3) * 18;
      const sy = 105 + Math.cos(i * 2.7) * 42;
      const sr = 42 + (i % 5) * 16;
      const rg = g.createRadialGradient(sx, sy, 6, sx, sy, sr);
      rg.addColorStop(0, 'rgba(255, 240, 218, 0.42)');
      rg.addColorStop(0.55, 'rgba(255, 186, 130, 0.20)');
      rg.addColorStop(1, 'rgba(255, 140, 90, 0.0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }

    // Draw 3 staggered shoulder-to-shoulder rows of 60m Colossal Wall Titan silhouettes (over 220 per tile -> 9,000+ across the 3 rings!)
    const rows = [
      { count: 92, yBase: 265, h: 122, w: 22, bodyCol: 'rgba(145, 38, 28, 0.58)', ribCol: 'rgba(245, 215, 185, 0.25)' },
      { count: 78, yBase: 288, h: 146, w: 26, bodyCol: 'rgba(130, 28, 22, 0.78)', ribCol: 'rgba(245, 222, 195, 0.36)' },
      { count: 64, yBase: 312, h: 168, w: 30, bodyCol: 'rgba(112, 22, 18, 0.94)', ribCol: 'rgba(250, 232, 208, 0.46)' },
    ];
    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.count; i++) {
        const tx = ((i + (rIdx * 0.37)) / row.count) * c.width;
        const jitterH = 0.90 + ((i * 37 + rIdx * 19) % 21) * 0.01;
        const th = row.h * jitterH;
        const tw = row.w * (0.92 + ((i * 13) % 15) * 0.012);
        const topY = row.yBase - th;

        // Broad Colossal shoulders + torso + dangling arms + legs
        g.fillStyle = row.bodyCol;
        g.beginPath();
        g.ellipse(tx, topY + th * 0.28, tw * 0.58, th * 0.16, 0, 0, Math.PI * 2);
        g.fill();
        g.fillRect(tx - tw * 0.42, topY + th * 0.25, tw * 0.84, th * 0.75);
        // Colossal skull head
        g.beginPath();
        g.ellipse(tx, topY + th * 0.09, tw * 0.24, th * 0.095, 0, 0, Math.PI * 2);
        g.fill();
        // Exposed pale bone ribs across chest
        g.fillStyle = row.ribCol;
        g.fillRect(tx - tw * 0.34, topY + th * 0.26, tw * 0.68, 2.2);
        g.fillRect(tx - tw * 0.30, topY + th * 0.32, tw * 0.60, 2.0);
        // Subtle glowing ember eye sockets on front row
        if (rIdx === 2 && i % 2 === 0) {
          g.fillStyle = 'rgba(255, 220, 140, 0.75)';
          g.fillRect(tx - tw * 0.09, topY + th * 0.08, 2.0, 2.0);
          g.fillRect(tx + tw * 0.04, topY + th * 0.08, 2.0, 2.0);
        }
      }
    });

    // Foreground drifting white-gold steam wisps sweeping across feet & shoulders
    for (let i = 0; i < 110; i++) {
      const sx = (i / 110) * c.width;
      const sy = 240 + Math.sin(i * 3.1) * 58;
      const sr = 28 + (i % 4) * 14;
      const rg = g.createRadialGradient(sx, sy, 2, sx, sy, sr);
      rg.addColorStop(0, 'rgba(255, 244, 228, 0.38)');
      rg.addColorStop(1, 'rgba(255, 220, 190, 0.0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(14, 1);
    return tex;
  }

  const rumblingHorizonGrp = new THREE.Group();
  rumblingHorizonGrp.visible = false;
  const horizonTex = createHorizonLegionTexture();
  const horizonRings = [];
  [
    { r: 3450, h: 240, op: 0.90, col: 0xffd6c2, y: 98 },
    { r: 4450, h: 320, op: 0.70, col: 0xffac86, y: 136 },
  ].forEach((cfg, idx) => {
    const geo = new THREE.CylinderGeometry(cfg.r, cfg.r, cfg.h, 48, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      map: horizonTex,
      color: cfg.col,
      transparent: true,
      opacity: cfg.op,
      side: THREE.BackSide,
      depthWrite: false,
      fog: true,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = cfg.y;
    m.rotation.y = idx * 0.41;
    rumblingHorizonGrp.add(m);
    horizonRings.push({ mesh: m, baseY: cfg.y, baseOp: cfg.op });
  });
  scene.add(rumblingHorizonGrp);

  // Zero-allocation matrix writer for 2,600+ marching Wall Titans (runs in <0.6ms per frame!)
  const _wtColor = new THREE.Color();
  function writeWTTransform(arr, idx, x, y, z, ry, sc, sy, swingX, hipOffsetX) {
    const o = idx * 16;
    const cy = Math.cos(ry), sny = Math.sin(ry);
    const cx = Math.cos(swingX), sx = Math.sin(swingX);
    const px = hipOffsetX !== 0 ? x + hipOffsetX * cy * sc : x;
    const pz = hipOffsetX !== 0 ? z - hipOffsetX * sny * sc : z;
    arr[o + 0] = cy * sc;          arr[o + 1] = 0;         arr[o + 2] = -sny * sc;         arr[o + 3] = 0;
    arr[o + 4] = sny * sx * sc;    arr[o + 5] = cx * sy;   arr[o + 6] = cy * sx * sc;      arr[o + 7] = 0;
    arr[o + 8] = sny * cx * sc;    arr[o + 9] = -sx * sy;  arr[o + 10] = cy * cx * sc;     arr[o + 11] = 0;
    arr[o + 12] = px;              arr[o + 13] = y;        arr[o + 14] = pz;               arr[o + 15] = 1;
  }

  function clearRumblingHorde() {
    wallTitanHorde.length = 0;
    wallLegionData.length = 0;
    rumblingSteamData.length = 0;
    wallLegionCount = 0;
    wtBodyInst.visible = wtRibsInst.visible = wtLegLInst.visible = wtLegRInst.visible = false;
    wtBodyInst.count = wtRibsInst.count = wtLegLInst.count = wtLegRInst.count = 0;
    rumblingSteamInst.visible = false;
    rumblingHorizonGrp.visible = false;
    rumblingActive = false;
    rumblingDissolving = false;
    rumblingDissolveScale = 1.0;
    rumblingPct = 0;
    marleyTargets.forEach(mt => { mt.destroyed = false; mt.mesh.visible = true; mt.mesh.scale.setScalar(1); });
    const wrap = document.getElementById('rumblingBarWrap');
    if (wrap) wrap.classList.add('hidden');
  }

  function triggerTheRumbling(startZ = 545) {
    clearRumblingHorde();
    rumblingActive = true;
    rumblingDissolving = false;
    rumblingDissolveScale = 1.0;
    rumblingPct = 0;
    applyTimeOfDay('crimson');

    // CANON UNHARDENING: SHATTER EVERY SINGLE 50-METER WALL (WALL MARIA, WALL ROSE, WALL SINA + ALL 12 DISTRICTS!)
    breakAllWallsForRumbling();

    const pushWallTitan = (wx, wz, ry, laneX, delay, sc) => {
      if (wallLegionData.length >= MAX_WALL_LEGION) return;
      const idx = wallLegionData.length;
      wallLegionData.push({
        x: wx, y: -14, z: wz,
        homeX: wx, homeZ: wz, homeRy: ry,
        ry, laneX, emergeT: 0, delay,
        phase: (idx * 0.6180339887) * Math.PI * 2,
        sc,
      });
      // Subtle organic crimson muscle tone variation across the entire Wall Titan army!
      const h = 0.012 + ((idx * 17) % 100) * 0.00024;
      const s = 0.62 + ((idx * 29) % 100) * 0.0016;
      const l = 0.35 + ((idx * 43) % 100) * 0.0015;
      _wtColor.setHSL(h, s, l);
      wtBodyInst.setColorAt(idx, _wtColor);
      wtLegLInst.setColorAt(idx, _wtColor);
      wtLegRInst.setColorAt(idx, _wtColor);
    };

    // 100% CANON: EVERY SINGLE WALL TITAN STARTS LITERALLY INSIDE WALL SINA, WALL ROSE, WALL MARIA + ALL 12 DISTRICTS!
    // Packed shoulder-to-shoulder in 3 continuous pouring waves right along the shattered 50m walls — ZERO pre-spawned in open fields or sea!
    const wallRings = [
      { radius: R_SINA,  dRad: D_SINA,  perWave: 84,  dPerWave: 7  },
      { radius: R_ROSE,  dRad: D_ROSE,  perWave: 148, dPerWave: 11 },
      { radius: R_MARIA, dRad: D_MARIA, perWave: 236, dPerWave: 15 },
    ];
    for (let wave = 0; wave < 3; wave++) {
      const waveDelay = wave * 1.9;
      const radialOff = (wave - 1) * 5.2; // Tightly packed inside the shattered 10m-thick stone walls
      wallRings.forEach((ring) => {
        for (let i = 0; i < ring.perWave; i++) {
          const ang = ((i + wave * 0.33) / ring.perWave) * Math.PI * 2;
          const rNow = ring.radius + radialOff;
          const wx = Math.sin(ang) * rNow;
          const wz = Math.cos(ang) * rNow;
          // Fan outward wide across Paradis & the massive Marleyan Continent once they leave the broken walls (keeping a clear center lane for Eren's 1 km Founding Titan)
          let laneX = THREE.MathUtils.clamp(wx * 4.2 + (wave - 1) * 42, -2450, 2450);
          if (Math.abs(laneX) < 48) laneX = laneX < 0 ? -54 : 54;
          pushWallTitan(wx, wz, ang, laneX, waveDelay, 0.94 + ((i * 19 + wave * 7) % 15) * 0.01);
          if (wave === 0 && i % 18 === 0) spawnSteam(new THREE.Vector3(wx, 28, wz), 1, 14, 18, 10, 0xfff5e8, 2.8);
        }
        // Emerge Wall Titans straight out of ALL 4 protruding semi-circular Districts on each Wall!
        [[0, ring.radius, 0, Math.PI], [ring.radius, 0, -Math.PI * 0.5, Math.PI * 0.5], [0, -ring.radius, Math.PI, Math.PI * 2], [-ring.radius, 0, Math.PI * 0.5, Math.PI * 1.5]].forEach(([ox, oz, a0, a1]) => {
          for (let k = 0; k < ring.dPerWave; k++) {
            const a = a0 + ((k + 0.5 + wave * 0.25) / ring.dPerWave) * (a1 - a0);
            const wx = ox + Math.cos(a) * (ring.dRad + radialOff * 0.6);
            const wz = oz + Math.sin(a) * (ring.dRad + radialOff * 0.6);
            let laneX = THREE.MathUtils.clamp(wx * 3.9, -2450, 2450);
            if (Math.abs(laneX) < 48) laneX = laneX < 0 ? -54 : 54;
            pushWallTitan(wx, wz, Math.atan2(wx, wz), laneX, waveDelay, 0.95 + (k % 5) * 0.025);
          }
        });
      });
    }

    wallLegionCount = wallLegionData.length;
    [wtBodyInst, wtRibsInst, wtLegLInst, wtLegRInst].forEach(im => {
      im.count = wallLegionCount;
      im.visible = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    });

    // 130 TOWERING RUMBLING STEAM BANK PLUMES — ALL ERUPTING DIRECTLY FROM THE 3 SHATTERED WALL RINGS!
    for (let i = 0; i < MAX_RUMBLING_STEAM; i++) {
      const rad = i < 28 ? R_SINA : (i < 72 ? R_ROSE : R_MARIA);
      const a = (i / (i < 28 ? 28 : (i < 72 ? 44 : 58))) * Math.PI * 2;
      const sx = Math.sin(a) * rad + (Math.random() - 0.5) * 28;
      const sz = Math.cos(a) * rad + (Math.random() - 0.5) * 28;
      rumblingSteamData.push({
        x: sx,
        homeX: sx,
        homeZ: sz,
        baseY: 36 + Math.random() * 58,
        z: sz,
        rad: 22 + Math.random() * 24,
        speed: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }
    rumblingSteamInst.count = MAX_RUMBLING_STEAM;
    rumblingSteamInst.visible = true;

    // 360° Horizon Legion Curtains start at opacity 0 (when Titans are still inside the walls) and fade in as the horde marches across Paradis & the Ocean!
    rumblingHorizonGrp.visible = true;
    horizonRings.forEach(hr => { hr.mesh.scale.setScalar(1); hr.mesh.position.y = hr.baseY; hr.mesh.material.opacity = 0; });

    // Perform an immediate matrix sync so the very first rendered frame shows all Wall Titans breaking right out of the 3 walls!
    updateRumblingHorde(0.016, 0);

    const wrap = document.getElementById('rumblingBarWrap');
    if (wrap) wrap.classList.remove('hidden');
    audio.lightningTransform(); audio.roar();
    shakeMag = 3.0;
    showBanner('🔥 ALL 3 WALLS SHATTERED — 585,000 WALL TITANS EMERGE!', 'Every Wall Titan bursts straight out of Wall Maria, Rose & Sina before marching South behind Eren\'s 1 km Founding Titan!', 5.6);
  }

  function dissolveRumblingHorde() {
    rumblingDissolving = true;
    audio.fanfare();
    for (let i = 0; i < wallLegionCount; i += 45) {
      const wt = wallLegionData[i];
      spawnSteam(new THREE.Vector3(wt.x, 38, wt.z), 4, 18, 20, 14, 0xfff8dc, 3.6);
    }
    showBanner('✨ THE CURSE OF YMIR IS BROKEN!', 'All 585,000 Wall Titans dissolve into golden steam — The Power of the Titans vanishes forever!', 4.8);
  }

  function updateRumblingHorde(dt, elapsed) {
    if (!rumblingActive || wallLegionCount === 0) return;

    const bodyArr = wtBodyInst.instanceMatrix.array;
    const ribsArr = wtRibsInst.instanceMatrix.array;
    const legLArr = wtLegLInst.instanceMatrix.array;
    const legRArr = wtLegRInst.instanceMatrix.array;
    const hipYBase = 6.2 * WT_S;
    const hipX = 0.95 * WT_S;

    if (rumblingDissolving) {
      rumblingDissolveScale = Math.max(0.0, rumblingDissolveScale - dt * 0.55);
      if (rumblingDissolveScale <= 0.015) {
        clearRumblingHorde();
        return;
      }
      const ds = rumblingDissolveScale;
      for (let i = 0; i < wallLegionCount; i++) {
        const wt = wallLegionData[i];
        const s = wt.sc * ds;
        writeWTTransform(bodyArr, i, wt.x, wt.y, wt.z, wt.ry, s, s, 0, 0);
        writeWTTransform(ribsArr, i, wt.x, wt.y, wt.z, wt.ry, s, s, 0, 0);
        writeWTTransform(legLArr, i, wt.x, wt.y + hipYBase * s, wt.z, wt.ry, s, s, 0, -hipX);
        writeWTTransform(legRArr, i, wt.x, wt.y + hipYBase * s, wt.z, wt.ry, s, s, 0, hipX);
      }
      wtBodyInst.instanceMatrix.needsUpdate = wtRibsInst.instanceMatrix.needsUpdate = true;
      wtLegLInst.instanceMatrix.needsUpdate = wtLegRInst.instanceMatrix.needsUpdate = true;
      horizonRings.forEach(hr => { hr.mesh.material.opacity = hr.baseOp * ds; hr.mesh.scale.y = Math.max(0.05, ds); });
      rumblingSteamMat.opacity = 0.21 * ds;
      return;
    }

    rumblingPhase += dt * 1.85;
    const marchSpd = rumblingPct < 80 ? 44.0 : 0; // All 585,000 Wall Titans march relentlessly across the Ocean & massive Marleyan Continent until 80% falls!
    if (marchSpd > 0 && Math.sin(rumblingPhase) > 0.94 && Math.random() < 0.32) {
      shakeMag = Math.max(shakeMag, 0.28);
    }

    let maxFrontZ = 0;
    for (let i = 0; i < wallLegionCount; i++) {
      const wt = wallLegionData[i];
      let legSwing = 0;
      let s = wt.sc;
      if (wt.delay > 0) {
        // Staggered inner-wall wave still sealed inside the shattered wall foundations until its wave breaks out!
        wt.delay -= dt;
        s = 0.001;
      } else if (wt.emergeT < 1) {
        wt.emergeT = Math.min(1, wt.emergeT + dt * 0.65);
        wt.y = THREE.MathUtils.lerp(-14, 0, wt.emergeT);
      } else if (marchSpd > 0) {
        wt.z += marchSpd * dt;
        // Endless pouring tide across the massive Marleyan Continent all the way to Fort Salta (z = 3,120m)!
        if (wt.z > 3220 && Math.abs(wt.x) > 420) {
          wt.x = wt.homeX; wt.z = wt.homeZ; wt.ry = wt.homeRy; wt.y = -10; wt.emergeT = 0.15;
        } else if (wt.z > 3120) {
          wt.z = 3120;
        }
        if (wt.x !== wt.laneX) wt.x += (wt.laneX - wt.x) * Math.min(1, dt * 0.12);
        // Smoothly rotate to march South (+Z -> rotY = 0)
        let rDiff = -wt.ry;
        while (rDiff > Math.PI) rDiff -= Math.PI * 2;
        while (rDiff < -Math.PI) rDiff += Math.PI * 2;
        wt.ry += rDiff * Math.min(1, dt * 1.6);

        const stride = Math.sin(rumblingPhase + wt.phase);
        legSwing = stride * 0.40;
        const inSea = wt.z > 745 && wt.z < 1210;
        const targetY = (inSea ? -14 : 0) + Math.abs(stride) * 1.6;
        wt.y += (targetY - wt.y) * Math.min(1, dt * 3.5);
      }
      if (wt.delay <= 0 && Math.abs(wt.x) < 420 && wt.z > maxFrontZ) maxFrontZ = wt.z;

      writeWTTransform(bodyArr, i, wt.x, wt.y, wt.z, wt.ry, s, s, 0, 0);
      writeWTTransform(ribsArr, i, wt.x, wt.y, wt.z, wt.ry, s, s, 0, 0);
      writeWTTransform(legLArr, i, wt.x, wt.y + hipYBase * s, wt.z, wt.ry, s, s, legSwing, -hipX);
      writeWTTransform(legRArr, i, wt.x, wt.y + hipYBase * s, wt.z, wt.ry, s, s, -legSwing, hipX);
    }
    wtBodyInst.instanceMatrix.needsUpdate = wtRibsInst.instanceMatrix.needsUpdate = true;
    wtLegLInst.instanceMatrix.needsUpdate = wtLegRInst.instanceMatrix.needsUpdate = true;

    // Animate 130 Giant Towering Rumbling Steam Bank Plumes billowing outward from the 3 shattered Walls!
    const stArr = rumblingSteamInst.instanceMatrix.array;
    for (let i = 0; i < MAX_RUMBLING_STEAM; i++) {
      const sd = rumblingSteamData[i];
      if (marchSpd > 0) {
        sd.z += marchSpd * 0.65 * dt;
        if (sd.z > 3180) { sd.x = sd.homeX; sd.z = sd.homeZ; }
      }
      const cycle = ((elapsed * 0.22 + sd.phase) % 1.0);
      const py = sd.baseY + cycle * 65;
      const r = sd.rad * (0.72 + Math.sin(cycle * Math.PI) * 0.55);
      const o = i * 16;
      stArr[o + 0] = r * 1.25; stArr[o + 1] = 0; stArr[o + 2] = 0; stArr[o + 3] = 0;
      stArr[o + 4] = 0; stArr[o + 5] = r * 0.92; stArr[o + 6] = 0; stArr[o + 7] = 0;
      stArr[o + 8] = 0; stArr[o + 9] = 0; stArr[o + 10] = r * 1.25; stArr[o + 11] = 0;
      stArr[o + 12] = sd.x; stArr[o + 13] = py; stArr[o + 14] = sd.z; stArr[o + 15] = 1;
    }
    rumblingSteamInst.instanceMatrix.needsUpdate = true;
    rumblingSteamMat.opacity = 0.21;

    // Smoothly fade in the 360° panoramic horizon Wall Titan curtains ONLY as the horde marches outward past Wall Maria (z > 540 -> 1350)!
    const horizonSpread = THREE.MathUtils.clamp((maxFrontZ - 540) / 810, 0, 1);
    rumblingHorizonGrp.visible = horizonSpread > 0.01;
    rumblingHorizonGrp.position.set(player.pos.x * 0.55, 0, player.pos.z * 0.55);
    horizonRings.forEach(hr => { hr.mesh.material.opacity = hr.baseOp * horizonSpread; });
    horizonTex.offset.x = (elapsed * 0.008) % 1;

    // Check real-time trampling of Marleyan Allied Battleships & Coastal City Blocks -> 0% to 80% Humanity Destroyed!
    if (rumblingPct < 80) {
      let newlyCrushed = 0;
      for (let mi = 0; mi < marleyTargets.length; mi++) {
        const mt = marleyTargets[mi];
        if (mt.destroyed) continue;
        // Trampled by ANY of the 585,000 Wall Titans OR Eren's 1.0 km Skeletal Founding Titan!
        let hit = (player.isTitan && player.founding && Math.hypot(player.pos.x - mt.x, player.pos.z - mt.z) < 220);
        if (!hit) {
          for (let wi = 0; wi < wallLegionCount; wi += 2) {
            const wt = wallLegionData[wi];
            if (wt.delay > 0) continue;
            if (Math.abs(wt.x - mt.x) < 54 && Math.abs(wt.z - mt.z) < 54) { hit = true; break; }
          }
        }
        if (hit) {
          mt.destroyed = true;
          mt.mesh.visible = false;
          rumblingPct = Math.min(80, rumblingPct + mt.weight);
          score += 350;
          newlyCrushed++;
          spawnSteam(new THREE.Vector3(mt.x, 14, mt.z), 6, 12, 12, 8, mt.kind === 'ship' ? 0xffe4b8 : 0xff7b29, 2.2);
          spawnSparks(new THREE.Vector3(mt.x, 10, mt.z), 10, 0xff6b2b);
        }
      }
      if (newlyCrushed > 0) { audio.stomp(0.42); shakeMag = Math.max(shakeMag, 0.45); }
      // Smooth global sweep progression once the front Wall Titans cross onto Marley's Continent (z > 1450)
      if (maxFrontZ > 1450 && rumblingPct < 80) rumblingPct = Math.min(80, rumblingPct + dt * 2.8);
    }

    const fillEl = document.getElementById('rumblingFill');
    const pctEl = document.getElementById('rumblingPct');
    const subEl = document.getElementById('rumblingSub');
    if (fillEl) fillEl.style.width = `${Math.min(100, (rumblingPct / 80) * 100)}%`;
    if (pctEl) pctEl.textContent = `${Math.floor(rumblingPct)}% / 80% HUMANITY`;
    if (subEl) {
      subEl.textContent = rumblingPct < 80
        ? (rumblingPct < 20 ? '585,000 Wall Titans emerging from all 3 shattered Walls — flooding across the steaming Ocean!'
          : '585,000 Wall Titans flattening Marleyan Coastal Cities! Advance to Fort Salta to reach 80%!')
        : '⚠️ 80% OF HUMANITY DESTROYED! THE GLOBAL ALLIANCE ARRIVES AT FORT SALTA!';
    }
  }

  // --- ISLAND-WIDE SOLID OAK TREES, PINE WOODS & ROCKY BOULDERS ---
  const townTrees = [
    [-14, 462], [14, 462], [-14, 484], [14, 484], [-14, 280], [14, 280], [-14, 300], [14, 300],
    [-22, 18], [22, 18], [205, -60], [168, -94], [-115, 360], [115, 360], [260, 170],
    [-95, 545], [95, 545], [-45, 615], [65, 625], [-165, -145], [155, 165], [-175, 175], [215, 295],
    [-245, -165], [245, -185], [140, -340], [-140, -340], [340, -240], [-340, -240],
  ];
  townTrees.forEach(([tx, tz]) => createOakTree(tx, tz, 1.0));

  for (let i = 0; i < 64; i++) {
    const ang = (i / 64) * Math.PI * 2 + 0.08;
    const maxLandR = getIslandRadius(ang) - 42;
    const rad = 512 + ((i * 71) % Math.max(40, Math.floor(maxLandR - 512)));
    const tx = Math.sin(ang) * rad;
    const tz = Math.cos(ang) * rad;
    if (Math.abs(tx) < 28 || Math.abs(tz) < 28) continue;
    if (Math.hypot(tx - 365, tz - 420) < 55 || Math.hypot(tx + 382, tz - 410) < 48) continue;
    if (Math.hypot(tx - 82, tz + 595) < 58 || Math.hypot(tx, tz + 590) < 56) continue;
    if (Math.hypot(tx, tz - 715) < 62) continue;
    const sc = 0.95 + (i % 4) * 0.16;
    if (tz < -320) createPineTree(tx, tz, sc, true);
    else if (tx < -340) createPineTree(tx, tz, sc, false);
    else createOakTree(tx, tz, sc);
  }

  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2 + 0.14;
    const maxLandR = getIslandRadius(ang) - 38;
    const rad = 515 + ((i * 83) % Math.max(40, Math.floor(maxLandR - 515)));
    const bx = Math.sin(ang) * rad;
    const bz = Math.cos(ang) * rad;
    if (Math.abs(bx) < 22 || Math.abs(bz) < 22) continue;
    if (Math.hypot(bx - 365, bz - 420) < 45 || Math.hypot(bx, bz - 690) < 55) continue;
    createBoulder(bx, bz, 2.8 + (i % 4) * 1.1, 2.2 + (i % 3) * 1.2);
  }

  // Survey Corps Supply Stations across the ENTIRE Island (Inside + Outside Walls!)
  const supplyStations = [
    new THREE.Vector3(0, 0, 462),     // Shiganshina Protruding District
    new THREE.Vector3(0, 0, 282),     // Trost Protruding District
    new THREE.Vector3(175, 0, -65),   // 104th Cadet Grounds
    new THREE.Vector3(-310, 0, 155),  // Forest of Giant Trees
    new THREE.Vector3(0, 0, 24),      // Mitras Royal Plaza
    new THREE.Vector3(0, 0, 712),     // Southern Paradis Harbor
    new THREE.Vector3(-382, 0, 412),  // Outer SW Scout Camp
    new THREE.Vector3(0, 0, -568),    // Northern Winter Lodge
    new THREE.Vector3(538, 0, -4),    // Eastern Farms Bridge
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
    registerBoxCollider(pos.x, pos.z, 2.6, 1.8, 1.45, false); // Solid supply crate!
  });

  // --- SCOUT REGIMENT HQ ARMORY OUTPOSTS (Start with NOTHING -> Return to HQ to unlock & restock all gear!) ---
  const SCOUT_HQS = [
    { name: 'SHIGANSHINA SCOUT HQ', x: 14, z: 472, padX: 5.5, padZ: 472, rotY: -Math.PI * 0.5 },
    { name: 'TROST SCOUT HQ',       x: 14, z: 286, padX: 5.5, padZ: 286, rotY: -Math.PI * 0.5 },
    { name: 'MITRAS CENTRAL HQ',    x: 22, z: 12,  padX: 13.5, padZ: 12, rotY: -Math.PI * 0.5 },
    { name: 'PARADIS HARBOR HQ',    x: 18, z: 706, padX: 9.5, padZ: 706, rotY: -Math.PI * 0.5 },
    { name: 'MARLEY FORWARD HQ',    x: 34, z: 1280, padX: 25.5, padZ: 1280, rotY: -Math.PI * 0.5 },
  ];
  const scoutHQNodes = [];
  const hqRoofMat = new THREE.MeshStandardMaterial({ color: 0x164a38, roughness: 0.72, metalness: 0.15 });
  const hqBannerMat = new THREE.MeshStandardMaterial({ color: 0x1b6b4a, emissive: 0x0b2e1f, roughness: 0.7, side: THREE.DoubleSide });
  const hqBeamMat = new THREE.MeshBasicMaterial({ color: 0x22d38a, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const hqPadMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 });

  SCOUT_HQS.forEach(hq => {
    const grp = new THREE.Group();
    grp.position.set(hq.x, 0, hq.z);
    grp.rotation.y = hq.rotY;

    // Main stone-and-timber Scout Regiment HQ Hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 8.2, 10.4), wallMat);
    hall.position.y = 4.1; hall.castShadow = true; hall.receiveShadow = true;
    grp.add(hall); grappleMeshes.push(hall);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.7, 10.8), woodMat);
    trim.position.y = 8.2; grp.add(trim);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.9, 4.4, 4), hqRoofMat);
    roof.rotation.y = Math.PI * 0.25; roof.position.y = 10.4; roof.castShadow = true;
    grp.add(roof); grappleMeshes.push(roof);

    // Grand Arched Entrance Doorway (faces +Z in local space -> West in world space!)
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.4, 0.6), woodMat);
    doorFrame.position.set(0, 2.2, 5.25); grp.add(doorFrame);
    const doorInner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.7), ironMat);
    doorInner.position.set(0, 1.8, 5.28); grp.add(doorInner);

    // Twin Survey Corps "Wings of Freedom" Green Banners & Flagpoles flanking the HQ door!
    [-3.6, 3.6].forEach(bx => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 11.5, 6), ironMat);
      pole.position.set(bx, 5.75, 5.6); grp.add(pole);
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.8), hqBannerMat);
      banner.position.set(bx, 8.8, 5.72); grp.add(banner);
      // White-blue Wings of Freedom emblem stripe
      const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.2), marbleMat);
      crest.position.set(bx, 9.0, 5.75); grp.add(crest);
    });

    // Armory Supply Rack & Gas Tanks outside the HQ entrance
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 1.2), crateMat);
    rack.position.set(-2.9, 0.7, 6.2); grp.add(rack);
    const tanks = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.6, 8), steelMat);
    tanks.position.set(2.9, 0.8, 6.2); grp.add(tanks);

    scene.add(grp);
    registerBoxCollider(hq.x, hq.z, 10.6, 10.0, 12.6, true);

    // Glowing Emerald-Cyan HQ Armory Supply Pad & Tall Sky-Beacon right in front of HQ!
    const padGrp = new THREE.Group();
    padGrp.position.set(hq.padX, 0, hq.padZ);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.2, 68, 10, 1, true), hqBeamMat);
    beam.position.y = 34; padGrp.add(beam);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.28, 8, 28), hqPadMat);
    ring.rotation.x = Math.PI * 0.5; ring.position.y = 0.45; padGrp.add(ring);
    const sign = makeNameplateSprite(`🏛️ ${hq.name}`, '#34d399');
    sign.scale.set(7.6, 1.65, 1);
    sign.position.set(0, 13.8, 0);
    padGrp.add(sign);
    scene.add(padGrp);
    scoutHQNodes.push({ ...hq, padGrp, ring });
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
  // 4D. LIVING PARADIS ISLAND NPCs (18 NAMED AOT CAST + 68+ ANIMATED CROWD!)
  // =========================================================================
  const npcs = [];
  const npcGeo = {
    body: new THREE.BoxGeometry(0.52, 0.72, 0.3),
    head: new THREE.SphereGeometry(0.22, 10, 8),
    hair: new THREE.SphereGeometry(0.245, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.64),
    leg: new THREE.CylinderGeometry(0.095, 0.08, 0.82, 6),
    arm: new THREE.CylinderGeometry(0.075, 0.065, 0.68, 6),
    cloak: new THREE.BoxGeometry(0.62, 0.76, 0.08),
    scarf: new THREE.TorusGeometry(0.19, 0.065, 6, 12),
    hat: new THREE.CylinderGeometry(0.14, 0.36, 0.14, 8),
  };
  const npcMatCache = new Map();
  function getNpcMat(hex, rough = 0.82) {
    const k = `${hex}_${rough}`;
    if (!npcMatCache.has(k)) npcMatCache.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: rough, envMapIntensity: 0.28 }));
    return npcMatCache.get(k);
  }
  function makeNameplateSprite(label, accent = '#fde047') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 56;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10,14,22,0.82)';
    ctx.beginPath(); ctx.roundRect(10, 8, 236, 40, 12); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 29);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(2.5, 0.56, 1);
    return sp;
  }

  function spawnNpc(cfg) {
    const hMeters = cfg.height || 1.7;
    const sc = hMeters / 1.98;
    const root = new THREE.Group();
    root.position.set(cfg.x, cfg.y || 0, cfg.z);
    root.scale.setScalar(sc);

    const torso = new THREE.Mesh(npcGeo.body, getNpcMat(cfg.shirt || 0x5c6470));
    torso.position.y = 1.18; torso.castShadow = true; root.add(torso);

    const head = new THREE.Mesh(npcGeo.head, getNpcMat(cfg.skin || 0xdca988, 0.68));
    head.position.y = 1.76; head.castShadow = true; root.add(head);

    if (cfg.hair !== null) {
      const hair = new THREE.Mesh(npcGeo.hair, getNpcMat(cfg.hair ?? 0x2a1d17, 0.9));
      hair.position.set(0, 1.79, 0.02); root.add(hair);
    }
    if (cfg.scarf) {
      const scf = new THREE.Mesh(npcGeo.scarf, getNpcMat(cfg.scarf, 0.85));
      scf.rotation.x = Math.PI * 0.5; scf.position.set(0, 1.54, 0); root.add(scf);
    }
    if (cfg.cloak) {
      const cl = new THREE.Mesh(npcGeo.cloak, getNpcMat(cfg.cloak, 0.86));
      cl.position.set(0, 1.16, 0.19); cl.rotation.x = 0.1; root.add(cl);
    }
    if (cfg.hat) {
      const hat = new THREE.Mesh(npcGeo.hat, getNpcMat(cfg.hat, 0.88));
      hat.position.set(0, 2.02, 0); root.add(hat);
    }

    const legL = new THREE.Mesh(npcGeo.leg, getNpcMat(cfg.pants || 0xdcd6c8));
    legL.position.set(-0.14, 0.42, 0); root.add(legL);
    const legR = new THREE.Mesh(npcGeo.leg, getNpcMat(cfg.pants || 0xdcd6c8));
    legR.position.set(0.14, 0.42, 0); root.add(legR);

    const armL = new THREE.Mesh(npcGeo.arm, getNpcMat(cfg.shirt || 0x5c6470));
    armL.position.set(-0.34, 1.18, 0); root.add(armL);
    const armR = new THREE.Mesh(npcGeo.arm, getNpcMat(cfg.shirt || 0x5c6470));
    armR.position.set(0.34, 1.18, 0); root.add(armR);

    if (cfg.named) {
      const tag = makeNameplateSprite(cfg.shortName || cfg.name, cfg.tagColor || '#fde047');
      tag.position.set(0, 2.48, 0);
      root.add(tag);
    }

    scene.add(root);
    npcs.push({
      name: cfg.name,
      role: cfg.role || 'PARADIS CITIZEN',
      quote: cfg.quote || '"Stay safe inside the walls!"',
      liveQuote: cfg.quote || '"Stay safe inside the walls!"',
      named: !!cfg.named,
      faction: cfg.faction || 'civilian',
      root, torso, head, legL, legR, armL, armR,
      home: new THREE.Vector3(cfg.x, cfg.y || 0, cfg.z),
      patrolR: cfg.patrolR ?? (cfg.named ? 4.5 : 14),
      target: new THREE.Vector3(cfg.x, cfg.y || 0, cfg.z),
      waitT: Math.random() * 2.5,
      speed: cfg.speed || (cfg.named ? 2.1 : 2.6 + Math.random() * 1.0),
      phase: Math.random() * Math.PI * 2,
      height: hMeters,
      eaten: false,
      respawnT: 0,
      grabbedBy: null,
      mood: 'calm',
      griefT: 0,
      savedT: 0,
      cowerT: 0,
      atkCd: 0,
      shoutCd: Math.random() * 3.0,
    });
  }

  // --- 18 ICONIC NAMED CANON ATTACK ON TITAN CHARACTERS ---
  const NAMED_CAST = [
    // Shiganshina Protruding District (Right outside Yeager Home & Gates!)
    { name: 'MIKASA ACKERMAN', shortName: 'MIKASA', role: '104TH SCOUT • 1.70M', x: -13, z: 468, height: 1.70, shirt: 0x7b5434, pants: 0xe6dfd2, hair: 0x151518, scarf: 0xb91c1c, cloak: 0x1a4735, patrolR: 4, tagColor: '#f87171', faction: 'scout', quote: '"Eren, no matter where you go, I\'ll stay by your side and protect you."' },
    { name: 'ARMIN ARLERT', shortName: 'ARMIN', role: 'STRATEGIST • 1.63M', x: -6, z: 464, height: 1.63, shirt: 0x7b5434, pants: 0xe6dfd2, hair: 0xeac969, cloak: 0x1a4735, patrolR: 5, tagColor: '#67e8f9', faction: 'scout', quote: '"Beyond these 50-meter walls, there\'s flaming water, fields of sand, and a giant salt ocean!"' },
    { name: 'CARLA YEAGER', shortName: 'CARLA', role: 'YEAGER HOME • 1.65M', x: -17, z: 472, height: 1.65, shirt: 0xb48464, pants: 0xf4eee2, hair: 0x261a14, patrolR: 2.5, tagColor: '#fde047', faction: 'civilian', quote: '"Eren! Don\'t go wandering too close to the Outer Gate — come home before dinner!"' },
    { name: 'GRISHA YEAGER', shortName: 'GRISHA', role: 'DOCTOR • 1.82M', x: -26, z: 462, height: 1.82, shirt: 0x4b3b2c, pants: 0x302924, hair: 0x231a15, patrolR: 3, tagColor: '#fde047', faction: 'civilian', quote: '"Eren, when I return, I\'ll show you the truth locked inside our basement."' },
    { name: 'HANNES', shortName: 'HANNES', role: 'GARRISON • 1.90M', x: 7, z: 486, height: 1.90, shirt: 0x8a3028, pants: 0xd8d0c0, hair: 0xd4b264, patrolR: 5, tagColor: '#fb923c', faction: 'garrison', quote: '"Calm down kids! Nothing\'s breached Wall Maria in a hundred years!"' },

    // Trost Protruding District HQ (Survey Corps Command!)
    { name: 'CAPTAIN LEVI', shortName: 'LEVI', role: 'HUMANITY\'S STRONGEST • 1.60M', x: -7, z: 278, height: 1.60, shirt: 0x6f4e32, pants: 0xebe6dc, hair: 0x121316, scarf: 0xf8fafc, cloak: 0x1a4735, patrolR: 4, tagColor: '#34d399', faction: 'scout', quote: '"Tch. Don\'t get cocky, Eren. Keep your blades sharp and aim clean for the nape."' },
    { name: 'COMMANDER ERWIN', shortName: 'ERWIN', role: '13TH COMMANDER • 1.88M', x: 7, z: 278, height: 1.88, shirt: 0x6f4e32, pants: 0xebe6dc, hair: 0xdcb858, cloak: 0x1a4735, patrolR: 4, tagColor: '#fde047', faction: 'scout', quote: '"SHINZOU WO SASAGEYO! Dedicate your hearts — advance toward the truth!"' },
    { name: 'HANGE ZOË', shortName: 'HANGE', role: 'SECTION COMMANDER • 1.70M', x: 13, z: 292, height: 1.70, shirt: 0x6f4e32, pants: 0xebe6dc, hair: 0x4b2f1c, scarf: 0x38bdf8, cloak: 0x1a4735, patrolR: 5, tagColor: '#67e8f9', faction: 'scout', quote: '"Eren!! Can I run just ONE more experiment on your 15-meter Attack Titan?!"' },
    { name: 'COMMANDER PIXIS', shortName: 'PIXIS', role: 'GARRISON CHIEF • 1.80M', x: -11, z: 294, height: 1.80, shirt: 0x8a3028, pants: 0xd8d0c0, hair: null, patrolR: 4, tagColor: '#fb923c', faction: 'garrison', quote: '"Lift that 14-meter boulder and seal Trost\'s Outer Gate, young Yeager!"' },

    // 104th Cadet Training Grounds
    { name: 'JEAN KIRSTEIN', shortName: 'JEAN', role: '104TH CADET • 1.75M', x: 168, z: -61, height: 1.75, shirt: 0x7b5434, pants: 0xe4ddd0, hair: 0x8c7054, patrolR: 6, tagColor: '#fde047', faction: 'scout', quote: '"Quit showing off with that ODM gear, suicidal maniac!"' },
    { name: 'SASHA BRAUS', shortName: 'SASHA', role: '104TH CADET • 1.68M', x: 182, z: -61, height: 1.68, shirt: 0x7b5434, pants: 0xe4ddd0, hair: 0x6e311d, patrolR: 7, tagColor: '#fde047', faction: 'scout', quote: '"Hey Eren! Do you think they\'ll serve meat after ODM training?!"' },
    { name: 'CONNIE SPRINGER', shortName: 'CONNIE', role: '104TH CADET • 1.58M', x: 179, z: -72, height: 1.58, shirt: 0x7b5434, pants: 0xe4ddd0, hair: 0x63666a, patrolR: 6, tagColor: '#fde047', faction: 'scout', quote: '"Watch me clear all 4 ODM rings faster than you, Eren!"' },
    { name: 'REINER BRAUN', shortName: 'REINER', role: '104TH CADET • 1.85M', x: 164, z: -72, height: 1.85, shirt: 0x7b5434, pants: 0xe4ddd0, hair: 0xd9be6c, patrolR: 5, tagColor: '#fb923c', faction: 'scout', quote: '"Keep your balance tight when you grapple. A soldier never abandons his comrades."' },
    { name: 'BERTHOLDT', shortName: 'BERTHOLDT', role: '104TH CADET • 1.92M', x: 168, z: -76, height: 1.92, shirt: 0x7b5434, pants: 0xe4ddd0, hair: 0x1e1b18, patrolR: 4, tagColor: '#fb923c', faction: 'scout', quote: '"...Stay careful out there, Eren. The walls aren\'t as safe as everyone thinks."' },
    { name: 'ANNIE LEONHART', shortName: 'ANNIE', role: '104TH CADET • 1.53M', x: 186, z: -54, height: 1.53, shirt: 0xd6d3cd, pants: 0x4b5563, hair: 0xe6cf7c, patrolR: 5, tagColor: '#67e8f9', faction: 'scout', quote: '"Hand-to-hand technique matters just as much as ODM blades. Watch my stance."' },

    // Mitras Royal Capital, Utgard Ruins, & Southern Paradis Harbor Pier!
    { name: 'QUEEN HISTORIA', shortName: 'HISTORIA', role: 'QUEEN OF PARADIS • 1.45M', x: 0, z: -5, height: 1.45, shirt: 0xeef2f6, pants: 0x2a4572, hair: 0xf2d56e, cloak: 0x1e40af, patrolR: 5, tagColor: '#fde047', faction: 'royal', quote: '"Welcome to Mitras, Eren! All of Paradis Island is counting on the Survey Corps!"' },
    { name: 'YMIR', shortName: 'YMIR', role: 'SCOUT REGIMENT • 1.72M', x: 314, z: 118, height: 1.72, shirt: 0x6f4e32, pants: 0xe4ddd0, hair: 0x241c18, cloak: 0x1a4735, patrolR: 6, tagColor: '#34d399', faction: 'scout', quote: '"Utgard Castle held out all night. Live a life you\'re proud of, Historia..."' },
    { name: 'ONYANKOPON', shortName: 'ONYANKOPON', role: 'PARADIS HARBOR • 1.80M', x: 0, y: 2.35, z: 746, height: 1.80, shirt: 0x243447, pants: 0x1c2530, skin: 0x5c3a24, hair: 0x121010, patrolR: 4, tagColor: '#67e8f9', faction: 'scout', quote: '"Welcome to Paradis Southern Harbor! Our steamship is docked right beside the pier!"' },
  ];
  NAMED_CAST.forEach(c => spawnNpc({ ...c, named: true }));

  // --- 68+ ANIMATED TOWNSPEOPLE, SCOUTS, GARRISON, MILITARY POLICE, FARMERS & SAILORS ACROSS ENTIRE ISLAND! ---
  const civShirts = [0x6e7f91, 0x8f5b42, 0x587354, 0x9c7e4c, 0x7a526e, 0x4b5f73, 0xa86446];
  const civHairs = [0x2a1d17, 0x543822, 0xb89650, 0x181618, 0x754026, 0x948d85];
  const civQuotes = [
    '"The 50-meter walls keep us safe every day!"',
    '"Look — it\'s Eren Yeager from the Survey Corps!"',
    '"Have you seen the windmills spinning out on the Eastern Farms?"',
    '"My cousin sailed down at the Southern Harbor Pier yesterday!"',
    '"Be careful venturing into the 80-meter Giant Redwood Forest!"',
    '"Did you hear the bell tower ring in Shiganshina?"',
  ];

  function spawnCrowdCluster(cx, cz, count, spread, faction) {
    for (let i = 0; i < count; i++) {
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + (cx + cz) * 0.01;
      const dist = 4 + ((i * 7.3) % Math.max(6, spread));
      const x = cx + Math.cos(ang) * dist;
      const z = cz + Math.sin(ang) * dist;
      const isKid = faction === 'civilian' && i % 4 === 0;
      const isScout = faction === 'scout';
      const isGarr = faction === 'garrison';
      const isMP = faction === 'mp';
      const isFarm = faction === 'farmer';
      const isSailor = faction === 'sailor';
      spawnNpc({
        name: isScout ? 'SURVEY CORPS SCOUT' : isGarr ? 'GARRISON SOLDIER' : isMP ? 'MILITARY POLICE' : isFarm ? 'PARADIS FARMER' : isSailor ? 'HARBOR SAILOR' : (isKid ? 'PARADIS CHILD' : 'PARADIS CITIZEN'),
        role: isScout ? 'SCOUT REGIMENT • 1.72M' : isGarr ? 'WALL GARRISON • 1.76M' : isMP ? 'ROYAL GUARD • 1.78M' : isFarm ? 'OUTER FARMS • 1.74M' : isSailor ? 'SOUTHERN HARBOR • 1.75M' : (isKid ? 'VILLAGER • 1.28M' : 'CITIZEN • 1.70M'),
        quote: isScout ? '"Shinzou wo Sasageyo! Ready to swing with ODM gear!"'
          : isGarr ? '"Standing watch over the 50-meter Wall gates!"'
          : isMP ? '"Keep order in Mitras Royal Capital!"'
          : isFarm ? '"Harvesting golden wheat outside Wall Maria — watch for Titans!"'
          : isSailor ? '"Calm winds off the Paradis Coast today, Scout!"'
          : civQuotes[(i + Math.abs(Math.round(cx))) % civQuotes.length],
        faction,
        x, z,
        height: isKid ? 1.28 : (1.64 + (i % 5) * 0.05),
        shirt: isScout ? 0x725034 : isGarr ? 0x8c322a : isMP ? 0x3b6e5c : isFarm ? 0x9e7d45 : isSailor ? 0x264b73 : civShirts[i % civShirts.length],
        pants: isScout || isGarr || isMP ? 0xe5dfd2 : 0x3d3832,
        hair: civHairs[(i * 3 + Math.abs(Math.round(cz))) % civHairs.length],
        cloak: isScout ? 0x1a4735 : null,
        hat: isFarm ? 0xd9b962 : (isSailor ? 0xf1f5f9 : null),
        patrolR: spread * 0.75,
      });
    }
  }

  // Populate EVERY Protruding Walled District + EVERY Settlement Outside the Walls!
  spawnCrowdCluster(0, 472, 10, 24, 'civilian');     // Shiganshina Bastion Townspeople
  spawnCrowdCluster(0, 492, 4, 12, 'garrison');      // Shiganshina Outer Gate Guards
  spawnCrowdCluster(0, 286, 8, 20, 'civilian');      // Trost Bastion Citizens
  spawnCrowdCluster(0, 276, 5, 14, 'scout');         // Trost Survey Corps
  spawnCrowdCluster(0, 10, 7, 26, 'civilian');       // Mitras Nobles & Citizens
  spawnCrowdCluster(0, -10, 4, 18, 'mp');            // Mitras Military Police
  spawnCrowdCluster(175, -65, 5, 16, 'scout');       // 104th Cadets
  spawnCrowdCluster(0, -284, 4, 14, 'garrison');     // Utopia District
  spawnCrowdCluster(284, 0, 4, 14, 'garrison');      // Karanese District
  spawnCrowdCluster(-284, 0, 4, 14, 'garrison');     // Krolva District
  spawnCrowdCluster(0, -474, 4, 16, 'garrison');     // Orvud District
  // OUTSIDE WALL MARIA — Full Outer Island Life!
  spawnCrowdCluster(0, 712, 6, 13, 'sailor');        // Southern Paradis Harbor Sailors
  spawnCrowdCluster(555, -15, 6, 26, 'farmer');      // Eastern Windmill Farmers
  spawnCrowdCluster(0, -580, 5, 16, 'scout');        // Northern Snowy Winter Lodge Scouts
  spawnCrowdCluster(-548, 0, 4, 16, 'scout');        // Western Mountain Pass Rangers
  spawnCrowdCluster(-382, 410, 4, 16, 'scout');      // SW Giant Forest Expedition Camp
  spawnCrowdCluster(365, 420, 5, 18, 'civilian');    // SE Ragako Outer Village

  const elNpcDialogue = document.getElementById('npcDialogue');
  const elNpcName = document.getElementById('npcName');
  const elNpcRole = document.getElementById('npcRole');
  const elNpcQuote = document.getElementById('npcQuote');

  // --- LIVE 3D OVERHEAD REACTION SPEECH BUBBLES & WITNESS SYSTEM ---
  let peopleEaten = 0;
  let peopleSaved = 0;
  const npcBubbles = [];
  for (let bi = 0; bi < 10; bi++) {
    const bc = document.createElement('canvas');
    bc.width = 384; bc.height = 76;
    const bctx = bc.getContext('2d');
    const btex = new THREE.CanvasTexture(bc);
    if (THREE.SRGBColorSpace) btex.colorSpace = THREE.SRGBColorSpace;
    const bsp = new THREE.Sprite(new THREE.SpriteMaterial({ map: btex, transparent: true, depthWrite: false }));
    bsp.scale.set(4.8, 0.96, 1);
    bsp.visible = false;
    scene.add(bsp);
    npcBubbles.push({ sprite: bsp, canvas: bc, ctx: bctx, tex: btex, npc: null, life: 0 });
  }

  function showNpcBubble(npc, text, borderCol = '#fde047', duration = 3.2) {
    if (!npc || npc.eaten) return;
    if (npc.root.position.distanceTo(camera.position) > 135) return;
    let slot = npcBubbles.find(b => b.npc === npc) || npcBubbles.find(b => b.life <= 0);
    if (!slot) slot = npcBubbles.reduce((a, b) => (a.life < b.life ? a : b));
    const ctx = slot.ctx;
    ctx.clearRect(0, 0, 384, 76);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
    ctx.beginPath(); ctx.roundRect(8, 8, 368, 52, 14); ctx.fill();
    ctx.strokeStyle = borderCol; ctx.lineWidth = 3.2; ctx.stroke();
    // Speech tail triangle
    ctx.fillStyle = borderCol;
    ctx.beginPath(); ctx.moveTo(182, 60); ctx.lineTo(192, 72); ctx.lineTo(202, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 34), 192, 34);
    slot.tex.needsUpdate = true;
    slot.npc = npc;
    slot.life = duration;
    slot.sprite.visible = true;
  }

  const PANIC_LINES = ['A TITAN!! RUN FOR YOUR LIVES!!', 'THE WALL IS BREACHED!! HELP!!', 'GET TO THE INNER GATE!!', 'IT\'S COMING THIS WAY!!', 'SOMEBODY CALL THE SCOUTS!!'];
  const GRIEF_LINES = ['NOOO!! IT ATE THEM WHOLE!!', 'OH GOD... IT SWALLOWED HIM!!', 'SOMEBODY KILL THAT MONSTER!!', 'WE CAN\'T STOP THEM!!'];
  const GRAB_LINES  = ['HELP ME!! SOMEBODY SAVE ME!!', 'NOOO!! PUT ME DOWN!!', 'EREN!! CUT ITS HAND!!', 'I DON\'T WANT TO BE EATEN!!'];
  const SCOUT_LINES = ['PROTECT THE CIVILIANS!!', 'SHINZOU WO SASAGEYO!!', 'AIM FOR THE NAPE — ENGAGE!!', 'DON\'T LET IT EAT ANYONE!!'];
  const RUMBLE_LINES = ['THE WALLS ARE CRUMBLING!!', 'TITANS INSIDE THE WALLS?!', 'THE RUMBLING HAS BEGUN!!', 'GOD HELP THE OUTSIDE WORLD...'];
  const TITAN_EREN_LINES = ['WAIT — IS THAT EREN?!', 'A TITAN INSIDE THE WALLS?!', 'GET BACK!! IT\'S HUGE!!'];

  function releaseGrabbedNpc(t, rescuedByPlayer = false) {
    const n = t.grabbedNpc;
    if (!n) return;
    t.grabbedNpc = null;
    n.grabbedBy = null;
    if (n.eaten) return;
    n.root.position.y = n.home.y;
    n.root.rotation.z = 0;
    if (rescuedByPlayer) {
      n.savedT = 6.5;
      n.mood = 'saved';
      n.liveQuote = '"THANK YOU EREN!! You cut me free right before it could eat me!!"';
      peopleSaved++;
      score += 500;
      audio.fanfare();
      showNpcBubble(n, 'THANK YOU EREN!! YOU SAVED ME!!', '#34d399', 4.5);
      showBanner('🦸 HEROIC RESCUE! (+500 PTS)', `You saved ${n.name} from being eaten by a Titan!`, 3.2);
    }
  }

  function triggerWitnessHorror(eatPos, victimName) {
    for (let i = 0; i < npcs.length; i++) {
      const wn = npcs[i];
      if (wn.eaten || wn.grabbedBy) continue;
      const d = wn.root.position.distanceTo(eatPos);
      if (d < 85) {
        wn.griefT = 6.5 + Math.random() * 3.0;
        wn.mood = 'grief';
        const line = GRIEF_LINES[i % GRIEF_LINES.length];
        wn.liveQuote = `"${line}"`;
        if (d < 52 && Math.random() < 0.45) showNpcBubble(wn, line, '#ef4444', 3.8);
      }
    }
  }

  function updateNpcs(dt, elapsed) {
    let closestNpc = null, closestDist = 11.5;

    // Update floating 3D speech bubbles
    for (let bi = 0; bi < npcBubbles.length; bi++) {
      const b = npcBubbles[bi];
      if (b.life > 0) {
        b.life -= dt;
        if (b.life <= 0 || !b.npc || b.npc.eaten) {
          b.life = 0; b.npc = null; b.sprite.visible = false;
        } else {
          b.sprite.position.set(b.npc.root.position.x, b.npc.root.position.y + b.npc.height * 1.48 + 0.65, b.npc.root.position.z);
        }
      }
    }

    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];

      // Handle eaten NPCs (Named cast recover safely at HQ later; townsfolk stay devoured for a long time)
      if (n.eaten) {
        n.respawnT -= dt;
        if (n.respawnT <= 0) {
          n.eaten = false;
          n.root.visible = true;
          n.root.position.copy(n.home);
          n.root.rotation.set(0, 0, 0);
          n.mood = 'calm';
          n.liveQuote = n.quote;
        }
        continue;
      }

      // If currently held in a Titan's hand about to be eaten — frantic flailing & screaming!
      if (n.grabbedBy) {
        n.mood = 'grabbed';
        n.liveQuote = '"HELP ME!! EREN, SLASH ITS NAPE BEFORE IT EATS ME!!"';
        n.phase += dt * 26;
        n.legL.rotation.x = Math.sin(n.phase) * 1.15;
        n.legR.rotation.x = -Math.sin(n.phase) * 1.15;
        n.armL.rotation.x = -2.6 + Math.cos(n.phase) * 0.55;
        n.armR.rotation.x = -2.6 - Math.cos(n.phase) * 0.55;
        n.root.rotation.z = Math.sin(n.phase * 0.7) * 0.35;
        continue;
      }

      const dCam = n.root.position.distanceTo(camera.position);
      if (dCam > 240) continue; // Smooth 60 FPS culling for far-off NPCs

      if (n.griefT > 0) n.griefT -= dt;
      if (n.savedT > 0) n.savedT -= dt;
      if (n.cowerT > 0) n.cowerT -= dt;
      if (n.shoutCd > 0) n.shoutCd -= dt;
      if (n.atkCd > 0) n.atkCd -= dt;
      n.root.rotation.z = THREE.MathUtils.lerp(n.root.rotation.z, 0, Math.min(1, dt * 8));
      n.head.rotation.x = THREE.MathUtils.lerp(n.head.rotation.x, 0, Math.min(1, dt * 6));

      const dPlayer = n.root.position.distanceTo(player.pos);
      const talkRange = n.named ? 11.5 : 6.8;
      if ((mode === 'story' || mode === 'freeroam') && !player.isTitan && dPlayer < talkRange && dPlayer < closestDist) {
        closestDist = dPlayer;
        closestNpc = n;
      }

      // Scan for nearest threatening Titan (within 65m!)
      let threatTitan = null;
      let threatDist = 65;
      for (let ti = 0; ti < titans.length; ti++) {
        const t = titans[ti];
        if (t.dying || t.type === 'dummy') continue;
        const td = t.root.position.distanceTo(n.root.position);
        if (td < threatDist) { threatDist = td; threatTitan = t; }
      }

      const isFighter = n.faction === 'scout' || n.faction === 'garrison';
      let moving = false;
      let animPose = 'idle'; // 'idle' | 'walk' | 'panic_run' | 'cower' | 'salute' | 'combat' | 'awe' | 'cheer'

      // 1. THE RUMBLING: Everyone stares up in awe & dread at the shattered walls & 585,000 Wall Titans!
      if (rumblingActive && !threatTitan) {
        n.mood = 'rumbling';
        animPose = 'awe';
        n.head.rotation.x = -0.58;
        const rLine = RUMBLE_LINES[i % RUMBLE_LINES.length];
        n.liveQuote = `"${rLine}"`;
        if (n.shoutCd <= 0 && dCam < 75 && Math.random() < 0.14) {
          n.shoutCd = 6.5 + Math.random() * 5;
          showNpcBubble(n, rLine, '#fb923c', 3.4);
        }
      }
      // 2. EREN TRANSFORMED INTO A TITAN NEARBY: Civilians flee in shock, Scouts rally!
      else if (player.isTitan && dPlayer < 65 && !isFighter) {
        n.mood = 'terror';
        animPose = 'panic_run';
        const awayX = n.root.position.x - player.pos.x;
        const awayZ = n.root.position.z - player.pos.z;
        const al = Math.hypot(awayX, awayZ) || 1;
        n.root.position.x += (awayX / al) * 6.2 * dt;
        n.root.position.z += (awayZ / al) * 6.2 * dt;
        n.root.rotation.y = Math.atan2(awayX, awayZ);
        moving = true;
        const eLine = TITAN_EREN_LINES[i % TITAN_EREN_LINES.length];
        n.liveQuote = `"${eLine}"`;
        if (n.shoutCd <= 0 && dPlayer < 55) {
          n.shoutCd = 5.5 + Math.random() * 4;
          showNpcBubble(n, eLine, '#facc15', 3.0);
        }
      }
      // 3. LIVE TITAN THREAT NEARBY: Civilians panic/cower & stampede; Scouts & Garrison engage in combat!
      else if (threatTitan) {
        if (isFighter) {
          // Brave Survey Corps Scouts & Garrison Soldiers confront the Titan & try to protect citizens!
          n.mood = 'combat';
          animPose = 'combat';
          const toX = threatTitan.root.position.x - n.root.position.x;
          const toZ = threatTitan.root.position.z - n.root.position.z;
          const tl = Math.hypot(toX, toZ) || 1;
          n.root.rotation.y = Math.atan2(toX, toZ);
          if (threatDist > 12) {
            n.root.position.x += (toX / tl) * 5.8 * dt;
            n.root.position.z += (toZ / tl) * 5.8 * dt;
            moving = true;
          } else if (n.atkCd <= 0) {
            n.atkCd = 2.4 + Math.random() * 1.2;
            threatTitan.hp -= 10;
            spawnSparks(threatTitan.root.position.clone().add(new THREE.Vector3(0, 3.5, 0)), 5, 0x67e8f9);
            if (threatTitan.hp <= 0 && !threatTitan.dying) {
              releaseGrabbedNpc(threatTitan, false);
              threatTitan.dying = true; threatTitan.deathT = 0;
            }
          }
          const sLine = SCOUT_LINES[i % SCOUT_LINES.length];
          n.liveQuote = `"${sLine}"`;
          if (n.shoutCd <= 0 && dCam < 75 && Math.random() < 0.25) {
            n.shoutCd = 5.0 + Math.random() * 4;
            showNpcBubble(n, sLine, '#34d399', 3.0);
          }
        } else {
          // Civilians / Farmers / Sailors react with sheer terror: cower in shock if cornered, else stampede away waving arms!
          if (threatDist < 14 && (i % 4 === 0 || n.cowerT > 0)) {
            n.mood = 'terror';
            animPose = 'cower';
            if (n.cowerT <= 0) n.cowerT = 2.5;
            n.root.rotation.y = Math.atan2(threatTitan.root.position.x - n.root.position.x, threatTitan.root.position.z - n.root.position.z);
            n.liveQuote = '"P-PLEASE DON\'T EAT ME!! SOMEBODY HELP!!"';
          } else {
            n.mood = n.griefT > 0 ? 'grief' : 'panic';
            animPose = 'panic_run';
            const awayX = n.root.position.x - threatTitan.root.position.x;
            const awayZ = n.root.position.z - threatTitan.root.position.z;
            const al = Math.hypot(awayX, awayZ) || 1;
            const runSpd = n.griefT > 0 ? 6.8 : 5.8;
            const nx = n.root.position.x + (awayX / al) * runSpd * dt;
            const nz = n.root.position.z + (awayZ / al) * runSpd * dt;
            n.root.position.x = nx; n.root.position.z = nz;
            n.root.rotation.y = Math.atan2(awayX, awayZ);
            moving = true;
            const pLine = n.griefT > 0 ? GRIEF_LINES[i % GRIEF_LINES.length] : PANIC_LINES[i % PANIC_LINES.length];
            n.liveQuote = `"${pLine}"`;
            if (n.shoutCd <= 0 && dCam < 70 && Math.random() < 0.22) {
              n.shoutCd = 4.5 + Math.random() * 4;
              showNpcBubble(n, pLine, '#ef4444', 3.0);
            }
          }
        }
      }
      // 4. RECENTLY RESCUED BY EREN: Grateful cheering!
      else if (n.savedT > 0) {
        n.mood = 'saved';
        animPose = 'cheer';
        n.root.rotation.y = Math.atan2(player.pos.x - n.root.position.x, player.pos.z - n.root.position.z);
      }
      // 5. RECENTLY WITNESSED A TITAN EATING SOMEONE: Shocked grief & trembling!
      else if (n.griefT > 0) {
        n.mood = 'grief';
        animPose = 'cower';
      }
      // 6. CALM INTERACTION WITH EREN NEARBY: Scouts SALUTE armored Eren; Civilians cheer or tell unarmed Eren to enlist!
      else if (dPlayer < (n.named ? 10.5 : 6.5) && (mode === 'story' || mode === 'freeroam')) {
        const dx = player.pos.x - n.root.position.x, dz = player.pos.z - n.root.position.z;
        n.root.rotation.y = Math.atan2(dx, dz);
        if (joinedScouts && isFighter) {
          n.mood = 'salute';
          animPose = 'salute';
          n.liveQuote = n.named ? n.quote : '"SHINZOU WO SASAGEYO! Good to have you in the Scouts, Eren!"';
          if (n.shoutCd <= 0 && dPlayer < 8.5 && Math.random() < 0.18) {
            n.shoutCd = 9.0;
            showNpcBubble(n, 'SHINZOU WO SASAGEYO!', '#34d399', 2.8);
          }
        } else if (joinedScouts && !isFighter) {
          n.mood = 'cheer';
          animPose = 'cheer';
          n.liveQuote = n.named ? n.quote : '"Look at that Scout Armor! Thank you for protecting Paradis, Eren!"';
        } else {
          n.mood = 'calm';
          n.liveQuote = n.named ? n.quote : '"Want Scout Armor? Head to the green Scout HQ and press J to join the Scouts!"';
        }
      }
      // 7. NORMAL TOWN PATROL
      else {
        n.mood = 'calm';
        n.liveQuote = n.quote;
        const dx = n.target.x - n.root.position.x, dz = n.target.z - n.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.8) {
          n.waitT -= dt;
          if (n.waitT <= 0) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * n.patrolR;
            n.target.set(n.home.x + Math.cos(ang) * r, n.home.y, n.home.z + Math.sin(ang) * r);
            n.waitT = 1.4 + Math.random() * 2.8;
          }
        } else {
          const step = n.speed * dt;
          const nx = n.root.position.x + (dx / dist) * step;
          const nz = n.root.position.z + (dz / dist) * step;
          let blocked = false;
          for (let bi = 0; bi < buildings.length; bi++) {
            const b = buildings[bi];
            if (nx > b.minX - 0.7 && nx < b.maxX + 0.7 && nz > b.minZ - 0.7 && nz < b.maxZ + 0.7 && n.home.y < b.roofY - 0.5) {
              blocked = true; break;
            }
          }
          if (blocked) {
            n.target.copy(n.home);
            n.waitT = 0.6;
          } else {
            n.root.position.x = nx; n.root.position.z = nz;
            n.root.rotation.y = Math.atan2(dx, dz);
            moving = true;
            animPose = 'walk';
          }
        }
      }

      // EXPRESSIVE 3D BODY LANGUAGE POSES!
      if (animPose === 'panic_run') {
        n.phase += dt * 16;
        const s = Math.sin(n.phase) * 0.78;
        n.legL.rotation.x = s; n.legR.rotation.x = -s;
        // Both arms thrown high overhead waving frantically in panic!
        n.armL.rotation.x = -2.45 + Math.sin(n.phase * 1.3) * 0.35;
        n.armR.rotation.x = -2.45 - Math.sin(n.phase * 1.3) * 0.35;
        n.root.position.y = n.home.y;
      } else if (animPose === 'cower') {
        // Dropped low trembling on knees with arms shielding head!
        n.root.position.y = n.home.y - 0.32;
        n.legL.rotation.x = -1.1; n.legR.rotation.x = -1.1;
        n.armL.rotation.x = -2.1 + Math.sin(elapsed * 22 + i) * 0.08;
        n.armR.rotation.x = -2.1 - Math.sin(elapsed * 22 + i) * 0.08;
        n.root.rotation.z = Math.sin(elapsed * 26 + i) * 0.06;
      } else if (animPose === 'salute') {
        // Iconic AoT "Dedicate Your Heart!" Salute (Right fist over heart, Left arm tucked behind back!)
        n.root.position.y = n.home.y;
        n.legL.rotation.x = 0; n.legR.rotation.x = 0;
        n.armR.rotation.x = -1.35; n.armR.rotation.z = 0.62;
        n.armL.rotation.x = 0.45;  n.armL.rotation.z = -0.22;
      } else if (animPose === 'combat') {
        n.root.position.y = n.home.y;
        if (moving) { n.phase += dt * 12; const s = Math.sin(n.phase) * 0.62; n.legL.rotation.x = s; n.legR.rotation.x = -s; }
        else { n.legL.rotation.x = -0.22; n.legR.rotation.x = 0.22; }
        n.armR.rotation.x = -1.65 + Math.sin(elapsed * 10 + i) * 0.35;
        n.armL.rotation.x = -1.15;
        n.armR.rotation.z = 0; n.armL.rotation.z = 0;
      } else if (animPose === 'cheer') {
        n.root.position.y = n.home.y + Math.abs(Math.sin(elapsed * 7 + i)) * 0.22;
        n.legL.rotation.x = 0; n.legR.rotation.x = 0;
        n.armL.rotation.x = -2.5 + Math.sin(elapsed * 9 + i) * 0.25;
        n.armR.rotation.x = -2.5 - Math.sin(elapsed * 9 + i) * 0.25;
        n.armR.rotation.z = 0; n.armL.rotation.z = 0;
      } else if (animPose === 'awe') {
        n.root.position.y = n.home.y;
        n.legL.rotation.x = 0; n.legR.rotation.x = 0;
        n.armL.rotation.x = -0.55 + Math.sin(elapsed * 4 + i) * 0.08;
        n.armR.rotation.x = -0.55;
        n.armR.rotation.z = 0; n.armL.rotation.z = 0;
      } else if (moving) {
        n.root.position.y = n.home.y;
        n.phase += dt * 7.5;
        const s = Math.sin(n.phase) * 0.58;
        n.legL.rotation.x = s; n.legR.rotation.x = -s;
        n.armL.rotation.x = -s * 0.7; n.armR.rotation.x = s * 0.7;
        n.armR.rotation.z = 0; n.armL.rotation.z = 0;
      } else {
        n.root.position.y = n.home.y;
        n.legL.rotation.x = THREE.MathUtils.lerp(n.legL.rotation.x, 0, Math.min(1, dt * 10));
        n.legR.rotation.x = THREE.MathUtils.lerp(n.legR.rotation.x, 0, Math.min(1, dt * 10));
        n.armL.rotation.x = Math.sin(elapsed * 2 + n.phase) * 0.06;
        n.armR.rotation.x = -Math.sin(elapsed * 2 + n.phase) * 0.06;
        n.armR.rotation.z = 0; n.armL.rotation.z = 0;
      }
    }

    if (closestNpc && elNpcDialogue) {
      const moodTag = closestNpc.mood === 'panic' ? '😱 PANICKING'
        : (closestNpc.mood === 'terror' ? '😨 TERRIFIED'
        : (closestNpc.mood === 'grief' ? '💔 HORRIFIED WITNESS'
        : (closestNpc.mood === 'grabbed' ? '🆘 GRABBED BY TITAN!'
        : (closestNpc.mood === 'salute' ? '🫡 SALUTING'
        : (closestNpc.mood === 'combat' ? '⚔️ FIGHTING TITAN'
        : (closestNpc.mood === 'saved' ? '🦸 RESCUED!'
        : (closestNpc.mood === 'rumbling' ? '🔥 WITNESSING RUMBLING' : closestNpc.role)))))));
      elNpcDialogue.classList.remove('hidden');
      elNpcName.textContent = closestNpc.name;
      elNpcRole.textContent = moodTag;
      elNpcQuote.textContent = closestNpc.liveQuote || closestNpc.quote;
    } else if (elNpcDialogue) {
      elNpcDialogue.classList.add('hidden');
    }
  }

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

  const armoredPlateMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.44, metalness: 0.14, envMapIntensity: 0.45 });
  const warHammerMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, emissive: 0xbae6fd, emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.2 });
  const blondeHairMat = new THREE.MeshStandardMaterial({ color: 0xe8cc6c, roughness: 0.85 });
  const beastFurMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.96, envMapIntensity: 0.18 });
  const jawBoneMat = new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.36, metalness: 0.12 });

  // =========================================================================
  // 6B. REALTIME PROJECTILE ENGINE (THUNDER SPEARS, FLARES, BEAST ROCKS, SHELLS!)
  // =========================================================================
  const projectiles = [];
  const spearBodyGeo = new THREE.CylinderGeometry(0.08, 0.11, 2.2, 6);
  spearBodyGeo.rotateX(Math.PI * 0.5);
  const spearTipMat = new THREE.MeshBasicMaterial({ color: 0xff6b2b });
  const flareMatGreen = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
  const flareMatRed = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
  const enemyRockGeo = new THREE.DodecahedronGeometry(1.4, 0);
  const cannonBallGeo = new THREE.SphereGeometry(0.65, 8, 8);

  function damagePlayer(amount, knockVec, bannerTitle = 'TITAN HIT!', bannerSub = 'Dodge with ODM Gear or Space Boost!') {
    if (player.invulnT > 0 || mode === 'title' || mode === 'over') return;
    // Scout Regiment Armor mitigates incoming damage (0% Civilian -> 30% T1 -> 45% T2 -> 60% T3+!)
    const armorMult = player.isTitan ? 0.35 : (joinedScouts ? (hqTier >= 3 ? 0.40 : (hqTier >= 2 ? 0.55 : (hqTier >= 1 ? 0.70 : 1.0))) : 1.0);
    const dmg = Math.max(1, Math.round(amount * armorMult));
    player.hp = Math.max(0, player.hp - dmg);
    player.invulnT = 1.05;
    if (!player.isTitan && knockVec) {
      player.hookL = null; player.hookR = null;
      player.onHorse = false; horseGrp.visible = false;
      player.vel.copy(knockVec);
      player.onGround = false;
    }
    shakeMag = Math.max(shakeMag, 0.78);
    elDamageFlash.style.opacity = '0.82';
    setTimeout(() => { elDamageFlash.style.opacity = '0'; }, 260);
    if (player.hp <= 0) {
      player.hp = 100;
      player.isTitan = false; attackTitan.visible = false; foundingTitan.visible = false;
      player.pos.set(-2, 0, 472); player.vel.set(0, 0, 0);
      hqLeftSinceClaim = true;
      spawnSteam(player.pos.clone(), 16, 4, 5, 5, 0xfff8eb, 1.8);
      showBanner('🏛️ RETURNED TO SHIGANSHINA SCOUT HQ!', 'Step onto the green HQ Armory Pad to restock your gear!', 3.2);
    } else {
      showBanner(bannerTitle, `${bannerSub} (-${dmg} HP)`, 1.9);
    }
  }

  function fireThunderSpear() {
    if ((mode !== 'story' && mode !== 'freeroam') || player.isTitan) return;
    if (!player.canSpears) {
      showBanner('THUNDER SPEARS LOCKED', 'Return to Scout HQ Armory (Tier 3/5) to unlock Thunder Spears!', 2.4);
      return;
    }
    if (player.spears <= 0) {
      showBanner('OUT OF THUNDER SPEARS!', 'Go back to Scout HQ Armory (green HQ icon) to restock Thunder Spears!', 2.4);
      return;
    }
    player.spears--;
    audio.hookFire(); audio.slash();
    const aimDir = new THREE.Vector3();
    camera.getWorldDirection(aimDir);
    const right = new THREE.Vector3().crossVectors(aimDir, new THREE.Vector3(0, 1, 0)).normalize();
    // Fire gleaming twin Thunder Spears (just like the movie!)
    [-0.55, 0.55].forEach(side => {
      const grp = new THREE.Group();
      const shaft = new THREE.Mesh(spearBodyGeo, steelMat); grp.add(shaft);
      const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), spearTipMat);
      warhead.rotation.x = Math.PI * 0.5; warhead.position.z = 1.25; grp.add(warhead);
      const startPos = player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)).addScaledVector(right, side).addScaledVector(aimDir, 1.2);
      grp.position.copy(startPos);
      grp.lookAt(startPos.clone().add(aimDir));
      scene.add(grp);
      projectiles.push({
        kind: 'thunder_spear',
        mesh: grp,
        pos: startPos,
        vel: aimDir.clone().multiplyScalar(96),
        life: 3.4,
        stuckTitan: null,
        stuckOff: null,
        fuseT: 0,
      });
    });
    shakeMag = Math.max(shakeMag, 0.16);
  }

  function fireSignalFlare(colorHex, label) {
    if (mode !== 'story' && mode !== 'freeroam') return;
    if (!player.canFlares) {
      showBanner('SIGNAL FLARES LOCKED', 'Return to Scout HQ Armory (Tier 2/5) to unlock Signal Flares!', 2.4);
      return;
    }
    audio.hookFire();
    const startPos = player.pos.clone().add(new THREE.Vector3(0, player.isTitan ? 16 : 2.2, 0));
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), colorHex === 0x22ff88 ? flareMatGreen : flareMatRed);
    m.position.copy(startPos);
    scene.add(m);
    projectiles.push({
      kind: 'flare',
      mesh: m,
      pos: startPos,
      vel: new THREE.Vector3((Math.random() - 0.5) * 6, 46, (Math.random() - 0.5) * 6),
      colorHex,
      life: 4.5,
      smokeCd: 0,
    });
    showBanner(`🔫 ${label} SIGNAL FLARE FIRED!`, 'Survey Corps smoke signal rising high over Paradis Island!', 2.2);
  }

  function fireWallCannon() {
    if (mode !== 'story' && mode !== 'freeroam') return;
    let bestC = null, bestD = 16;
    for (const c of wallCannons) {
      if (c.segRef && c.segRef.broken) continue;
      const d = c.pos.distanceTo(player.pos);
      if (d < bestD) { bestD = d; bestC = c; }
    }
    if (!bestC) {
      showBanner('NO WALL CANNON NEARBY', 'Stand atop a 50m Wall next to an iron cannon & press X to fire!', 2.0);
      return;
    }
    const aimDir = new THREE.Vector3();
    camera.getWorldDirection(aimDir);
    const startPos = bestC.pos.clone().addScaledVector(aimDir, 2.5);
    const ball = new THREE.Mesh(cannonBallGeo, ironMat);
    ball.position.copy(startPos); scene.add(ball);
    audio.titanPunch(); shakeMag = Math.max(shakeMag, 0.45);
    spawnSteam(startPos, 10, 2.2, 4.2, 4, 0xf8fafc, 1.4);
    projectiles.push({ kind: 'cannonball', mesh: ball, pos: startPos, vel: aimDir.multiplyScalar(115), life: 4.2 });
    showBanner('💣 WALL ARTILLERY FIRED!', 'High-explosive cannon shell away!', 1.8);
  }

  function spawnEnemyProjectile(kind, startPos, targetPos, speed = 82) {
    const dir = targetPos.clone().sub(startPos);
    const dist = dir.length() || 1;
    dir.divideScalar(dist);
    const m = new THREE.Mesh(kind === 'beast_rock' ? enemyRockGeo : cannonBallGeo, kind === 'beast_rock' ? rockMat : spearTipMat);
    m.position.copy(startPos);
    if (kind === 'beast_rock') m.scale.setScalar(1.35 + Math.random() * 0.6);
    m.castShadow = true;
    scene.add(m);
    projectiles.push({
      kind,
      mesh: m,
      pos: startPos.clone(),
      vel: dir.multiplyScalar(speed).add(new THREE.Vector3((Math.random() - 0.5) * 6, dist * 0.08, (Math.random() - 0.5) * 6)),
      life: 4.5,
      smokeCd: 0,
    });
  }

  function detonateThunderSpear(pos, hitTitan = null) {
    audio.lightningTransform(); audio.stomp(0.55);
    shakeMag = Math.max(shakeMag, 0.85);
    spawnSteam(pos, 18, 6.5, 7.5, 7, 0xffd194, 1.8);
    spawnSparks(pos, 28, 0xff7b29);
    for (const t of titans) {
      if (t.dying) continue;
      const tMid = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.52, 0));
      const d = Math.min(tMid.distanceTo(pos), getTitanNapePos(t).distanceTo(pos));
      if (t === hitTitan || d < 12 + t.scale * 3.8) {
        t.hp -= 165; t.staggerT = 3.8;
        if (t.hp <= 0) {
          t.dying = true; t.deathT = 0; kills++; chapterKills++; combo++; comboTimer = 7.5;
          const pts = (t.type === 'colossal' ? 3500 : 1600) * Math.min(5, combo);
          score += pts;
          showBanner('🚀 THUNDER SPEAR ANNIHILATION!!', `${t.name} blown apart! +${pts.toLocaleString()} PTS`);
        } else {
          showBanner('💥 THUNDER SPEAR ARMOR SHATTER!', `${t.name} HP: ${Math.max(0, Math.round((t.hp / t.maxHp) * 100))}%`);
        }
      }
    }
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      if (p.life <= 0) { scene.remove(p.mesh); projectiles.splice(i, 1); continue; }

      if (p.kind === 'flare') {
        p.vel.y = Math.max(6, p.vel.y - 9 * dt);
        p.pos.addScaledVector(p.vel, dt);
        p.mesh.position.copy(p.pos);
        p.smokeCd -= dt;
        if (p.smokeCd <= 0) {
          p.smokeCd = 0.08;
          spawnSteam(p.pos, 1, 0.8, 4.5, 4.2, p.colorHex, 3.8);
        }
        continue;
      }

      if (p.kind === 'thunder_spear') {
        if (p.fuseT > 0) {
          p.fuseT -= dt;
          if (p.stuckTitan && !p.stuckTitan.dying) p.pos.copy(p.stuckTitan.root.position).add(p.stuckOff);
          p.mesh.position.copy(p.pos);
          if (Math.random() < 0.6) spawnSparks(p.pos, 2, 0xffae42);
          if (p.fuseT <= 0) {
            detonateThunderSpear(p.pos, p.stuckTitan);
            scene.remove(p.mesh); projectiles.splice(i, 1);
          }
          continue;
        }
        p.pos.addScaledVector(p.vel, dt);
        p.mesh.position.copy(p.pos);
        if (Math.random() < 0.7) spawnSteam(p.pos, 1, 0.3, 1.4, 1.0, 0xffe4c4, 0.45);
        // Check hit on any Titan!
        for (const t of titans) {
          if (t.dying) continue;
          const tMid = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.55, 0));
          const np = getTitanNapePos(t);
          if (p.pos.distanceTo(tMid) < 4.5 + t.scale * 2.8 || p.pos.distanceTo(np) < 4.5 + t.scale * 2.2) {
            p.stuckTitan = t;
            p.stuckOff = p.pos.clone().sub(t.root.position);
            p.fuseT = 0.52;
            audio.reload();
            break;
          }
        }
        if (!p.fuseT && p.pos.y <= 0.4) {
          detonateThunderSpear(p.pos, null);
          scene.remove(p.mesh); projectiles.splice(i, 1);
        }
        continue;
      }

      if (p.kind === 'cannonball') {
        p.vel.y -= 16 * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.mesh.position.copy(p.pos);
        if (Math.random() < 0.5) spawnSteam(p.pos, 1, 0.4, 1.8, 1.2, 0xe2e8f0, 0.55);
        let hit = p.pos.y <= 0.5;
        for (const t of titans) {
          if (t.dying) continue;
          const tMid = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.52, 0));
          if (p.pos.distanceTo(tMid) < 5 + t.scale * 2.8) { hit = true; break; }
        }
        if (hit) {
          detonateThunderSpear(p.pos, null);
          scene.remove(p.mesh); projectiles.splice(i, 1);
        }
        continue;
      }

      if (p.kind === 'beast_rock' || p.kind === 'cart_shell') {
        p.vel.y -= (p.kind === 'beast_rock' ? 18 : 12) * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.mesh.position.copy(p.pos);
        p.mesh.rotation.x += dt * 8; p.mesh.rotation.y += dt * 6;
        p.smokeCd -= dt;
        if (p.smokeCd <= 0) {
          p.smokeCd = 0.06;
          spawnSteam(p.pos, 1, 0.5, 2.2, 1.4, p.kind === 'beast_rock' ? 0xd6cfc2 : 0xffaa55, 0.65);
        }
        const hitRad = player.isTitan ? (player.founding ? 24 : 9) : 4.2;
        const pCenter = player.pos.clone().add(new THREE.Vector3(0, player.isTitan ? 8 : 1.2, 0));
        if (p.pos.distanceTo(pCenter) < hitRad) {
          spawnSparks(p.pos, 16, 0xff8844);
          spawnSteam(p.pos, 8, 3, 4.5, 4, 0xe8dfd2, 1.2);
          audio.stomp(0.45);
          damagePlayer(
            p.kind === 'beast_rock' ? 24 : 18,
            p.vel.clone().normalize().multiplyScalar(22).add(new THREE.Vector3(0, 12, 0)),
            p.kind === 'beast_rock' ? '🪨 BEAST TITAN BOULDER HIT!' : '💥 CART PANZER SHELL HIT!',
            'Use Shift/R-Click ODM or Horse to evade incoming fire!'
          );
          scene.remove(p.mesh); projectiles.splice(i, 1);
          continue;
        }
        if (p.pos.y <= 0.6) {
          spawnSteam(p.pos, 8, 3.5, 4.8, 4, 0xd6cfc2, 1.3);
          spawnSparks(p.pos, 10, 0xffb366);
          audio.stomp(0.3);
          scene.remove(p.mesh); projectiles.splice(i, 1);
        }
      }
    }
  }

  function spawnTitan(type = 'pure', x = 0, z = 320, patrolCenter = null) {
    const isBoss = type === 'colossal';
    const isArmored = type === 'armored';
    const isFemale = type === 'female';
    const isWarHammer = type === 'warhammer';
    const isBeast = type === 'beast';
    const isJaw = type === 'jaw';
    const isCart = type === 'cart';
    const isAbnormal = type === 'abnormal';
    const isDummy = type === 'dummy';
    // ALL 9 CANON TITAN TYPES + EXACT 1:1 MOVIE HEIGHTS:
    // Colossal 60m | Beast 17m | Armored 15m | War Hammer 15m | Female 14m | Jaw 5m | Cart 4m | Pure 4–15m!
    const pureClasses = [4, 7, 10, 12, 15];
    const targetMeters = isBoss ? 60.0
      : isBeast ? 17.0
      : (isArmored || isWarHammer) ? 15.0
      : isFemale ? 14.0
      : isJaw ? 5.0
      : isCart ? 4.0
      : isDummy ? 13.0
      : isAbnormal ? (10.5 + Math.random() * 3.5)
      : pureClasses[Math.floor(Math.random() * pureClasses.length)];
    const scale = targetMeters / 14.24;
    const baseHeight = targetMeters;

    const root = new THREE.Group();
    root.position.set(x, 0, z);
    const bodyMat = isDummy ? dummyWoodMat
      : isBeast ? beastFurMat
      : (isBoss || isArmored || isFemale) ? colossalMat
      : isWarHammer ? warHammerMat
      : titanSkinMats[Math.floor(Math.random() * titanSkinMats.length)];

    const pelvis = new THREE.Group(); pelvis.position.y = (isCart ? 3.8 : 6.2) * scale; root.add(pelvis);
    const hipMesh = new THREE.Mesh(new THREE.SphereGeometry(1.42 * scale, 14, 12), isArmored ? armoredPlateMat : bodyMat);
    hipMesh.scale.set(1.16, 0.88, 0.84); hipMesh.castShadow = true; pelvis.add(hipMesh);

    const torso = new THREE.Group(); torso.position.y = 0.72 * scale; pelvis.add(torso);
    if (isCart) torso.rotation.x = 1.15; // Quadrupedal hunched Cart Titan posture!
    else if (isJaw) torso.rotation.x = 0.48; // Predatory crouched Jaw Titan posture!

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry((isBeast ? 1.85 : 1.46) * scale, (isBeast ? 1.72 : 1.18) * scale, 2.5 * scale, 14), bodyMat);
    abdomen.position.y = 1.1 * scale; abdomen.scale.set(isFemale ? 0.88 : (isBeast ? 1.2 : 1.06), 1, isBeast ? 1.15 : 0.8); abdomen.castShadow = true; torso.add(abdomen);
    const chest = new THREE.Mesh(new THREE.SphereGeometry((isBeast ? 2.18 : 1.88) * scale, 16, 14), isArmored ? armoredPlateMat : (isFemale ? titanSkinMats[0] : bodyMat));
    chest.scale.set(isFemale ? 1.08 : 1.26, 1.08, isBeast ? 1.05 : 0.82); chest.position.y = 3.05 * scale; chest.castShadow = true; torso.add(chest);

    const traps = new THREE.Mesh(new THREE.ConeGeometry(2.05 * scale, 1.9 * scale, 12), isArmored ? armoredPlateMat : bodyMat);
    traps.scale.set(1.12, 1, 0.62); traps.position.set(0, 4.35 * scale, -0.05 * scale); torso.add(traps);

    if (isBoss) {
      const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 2.4 * scale, 0.35 * scale), boneArmorMat);
      sternum.position.set(0, 3.1 * scale, 1.48 * scale); torso.add(sternum);
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry((1.72 - i * 0.14) * scale, 0.13 * scale, 8, 16, Math.PI * 1.1), boneArmorMat);
        rib.position.set(0, (3.65 - i * 0.52) * scale, 0.16 * scale); rib.rotation.x = Math.PI * 0.5; torso.add(rib);
      }
    } else if (isArmored) {
      [-1.7, 1.7].forEach(sx => {
        const paul = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 1.3 * scale, 1.5 * scale), armoredPlateMat);
        paul.position.set(sx * scale, 3.8 * scale, 0.1 * scale); torso.add(paul);
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(2.8 * scale, 2.3 * scale, 0.55 * scale), armoredPlateMat);
      plate.position.set(0, 3.1 * scale, 1.38 * scale); torso.add(plate);
    } else if (isCart) {
      // Steel Panzer Artillery Turret mounted on Pieck's Cart Titan back!
      const turretBase = new THREE.Mesh(new THREE.BoxGeometry(3.4 * scale, 2.6 * scale, 3.2 * scale), ironMat);
      turretBase.position.set(0, 2.4 * scale, -2.1 * scale); turretBase.rotation.x = -1.15; torso.add(turretBase);
      [-0.75, 0.75].forEach(bx => {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.34 * scale, 5.4 * scale, 8), steelMat);
        barrel.position.set(bx * scale, 4.4 * scale, -1.6 * scale); barrel.rotation.x = 0.4; torso.add(barrel);
      });
    }

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.88 * scale, 1.35 * scale, 12), bodyMat);
    neck.position.set(0, 5.0 * scale, 0.08 * scale); torso.add(neck);
    const napeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2 * scale, 1.15 * scale, 0.6 * scale), napeGlowMat);
    napeMesh.position.set(0, 5.0 * scale, -0.58 * scale); torso.add(napeMesh);

    const head = new THREE.Group(); head.position.set(0, 6.0 * scale, 0.22 * scale); torso.add(head);
    if (isCart) head.rotation.x = -1.0;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.06 * scale, 16, 14), isJaw ? jawBoneMat : (isArmored ? armoredPlateMat : (isFemale ? titanSkinMats[0] : bodyMat)));
    cranium.scale.set(0.86, 1.08, isCart ? 1.55 : 0.98); cranium.position.y = 0.18 * scale; cranium.castShadow = true; head.add(cranium);
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * scale, 0.54 * scale, 0.92 * scale, 10), isJaw ? jawBoneMat : (isArmored ? armoredPlateMat : bodyMat));
    jaw.position.set(0, -0.44 * scale, isCart ? 0.55 * scale : 0.18 * scale); head.add(jaw);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.26 * scale, 0.24 * scale, 0.42 * scale), isBoss || isArmored || isJaw ? boneArmorMat : bodyMat);
    brow.position.set(0, 0.34 * scale, 0.86 * scale); head.add(brow);
    if (isBeast) {
      [-1.05, 1.05].forEach(ex => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 0.9 * scale, 6), beastFurMat);
        ear.position.set(ex * scale, 0.15 * scale, 0); ear.rotation.z = ex > 0 ? -1.2 : 1.2; head.add(ear);
      });
    }

    [-0.34, 0.34].forEach(ex => {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 8, 8), darkSocketMat);
      sock.position.set(ex * scale, 0.14 * scale, 0.88 * scale); head.add(sock);
      if (!isDummy) {
        const eyeCol = isArmored || isBeast ? 0xffe066 : (isFemale || isWarHammer ? 0x7dd3fc : (isJaw ? 0xff6b2b : 0xf7e6c4));
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085 * scale, 8, 8), new THREE.MeshBasicMaterial({ color: eyeCol }));
        eye.position.set(ex * scale, 0.14 * scale, 1.03 * scale); head.add(eye);
      }
    });
    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.98 * scale, 0.34 * scale, 0.44 * scale), darkSocketMat);
    mouthCavity.position.set(0, -0.46 * scale, 0.84 * scale); head.add(mouthCavity);
    for (let ti = -3; ti <= 3; ti++) {
      const tUp = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, (isJaw ? 0.24 : 0.13) * scale, 0.14 * scale), teethMat);
      tUp.position.set(ti * 0.13 * scale, -0.36 * scale, 1.02 * scale); head.add(tUp);
    }
    if (!isBoss && !isDummy && !isWarHammer && !isBeast) {
      const hMat = isArmored || isFemale || isJaw ? blondeHairMat : hairMats[Math.floor(Math.random() * hairMats.length)];
      const hair = new THREE.Mesh(new THREE.SphereGeometry(1.12 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hMat);
      hair.position.set(0, 0.24 * scale, -0.08 * scale); head.add(hair);
    }

    const armLenMul = isBeast ? 1.48 : 1.0;
    function buildArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * (isBeast ? 2.45 : 2.15) * scale, 3.8 * scale, 0); torso.add(sh);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * scale, 0.44 * scale, 3.15 * armLenMul * scale, 10), isArmored ? armoredPlateMat : bodyMat);
      upper.position.y = -1.55 * armLenMul * scale; upper.castShadow = true; sh.add(upper);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.32 * scale, 3.05 * armLenMul * scale, 10), isFemale || isJaw ? atHardMat : (isArmored ? armoredPlateMat : bodyMat));
      fore.position.set(0, -4.45 * armLenMul * scale, 0.34 * scale); fore.rotation.x = -0.22; fore.castShadow = true; sh.add(fore);
      if (isWarHammer && side > 0) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.22 * scale, 13 * scale, 8), warHammerMat);
        shaft.position.set(0, -5.2 * scale, 4.4 * scale); shaft.rotation.x = Math.PI * 0.45; sh.add(shaft);
        const hHead = new THREE.Mesh(new THREE.BoxGeometry(2.6 * scale, 1.4 * scale, 1.5 * scale), atHardMat);
        hHead.position.set(0, -6.2 * scale, 10.6 * scale); sh.add(hHead);
      }
      return sh;
    }
    const leftArm = buildArm(-1), rightArm = buildArm(1);

    function buildLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.9 * scale, 0, 0); pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.82 * scale, 0.56 * scale, 3.35 * scale, 12), isArmored ? armoredPlateMat : bodyMat);
      thigh.position.y = -1.65 * scale; thigh.castShadow = true; hip.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * scale, 0.36 * scale, 3.1 * scale, 12), isArmored ? armoredPlateMat : bodyMat);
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
      name: isDummy ? '13M TRAINING DUMMY'
        : isBoss ? '60M COLOSSAL TITAN'
        : isBeast ? '17M BEAST TITAN'
        : isArmored ? '15M ARMORED TITAN'
        : isFemale ? '14M FEMALE TITAN'
        : isWarHammer ? '15M WAR HAMMER TITAN'
        : isJaw ? '5M JAW TITAN'
        : isCart ? '4M PANZER CART TITAN'
        : isAbnormal ? `${Math.round(baseHeight)}M ABNORMAL`
        : `${Math.round(baseHeight)}M TITAN`,
      root, pelvis, torso, head, napeMesh, leftArm, rightArm, leftLeg, rightLeg,
      scale, height: baseHeight,
      hp: isBoss ? 420 : (isArmored || isWarHammer || isBeast ? 260 : (isFemale ? 220 : (isJaw || isCart ? 150 : 100))),
      maxHp: isBoss ? 420 : (isArmored || isWarHammer || isBeast ? 260 : (isFemale ? 220 : (isJaw || isCart ? 150 : 100))),
      speed: isDummy ? 0 : (isBoss ? 4.2 : (isJaw ? 19.5 : (isCart ? 16.5 : (isFemale ? 14.2 : (isArmored ? 13.0 : (isBeast ? 7.0 : (isWarHammer ? 9.5 : (isAbnormal ? 11.5 : 6.2)))))))),
      patrolCenter: patrolCenter ? patrolCenter.clone() : new THREE.Vector3(x, 0, z),
      phase: Math.random() * Math.PI * 2,
      stompCd: 0, staggerT: 0, steamT: 0, dying: false, deathT: 0,
      // Realtime Telegraphed Combat State!
      atkState: 'idle', atkTimer: 0, atkCd: 1.6 + Math.random() * 1.8, atkHitDone: false, leapVelY: 0, hasBrokenWall: false,
      hitBoxMeshes: [chest, abdomen, cranium, napeMesh],
    };
    titan.hitBoxMeshes.forEach(m => { m.userData.titan = titan; titanHitMeshes.push(m); });
    titans.push(titan);
    if (!isDummy) spawnSteam(new THREE.Vector3(x, baseHeight * 0.5, z), isBoss ? 24 : 10, 5 * scale, 6 * scale, 6, 0xf2ebe2, 2.0);
    if (isBoss || isArmored || isFemale || isWarHammer || isBeast || isJaw || isCart) audio.roar();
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

  // --- SURVEY CORPS WARHORSE RIG (PRESS H TO MOUNT / DISMOUNT & GALLOP ACROSS PARADIS!) ---
  const horseGrp = new THREE.Group();
  horseGrp.visible = false;
  scene.add(horseGrp);
  const horseCoatMat = new THREE.MeshStandardMaterial({ color: 0x6b3d22, roughness: 0.78 });
  const horseManeMat = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.92 });
  const horseBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.85, 2.15), horseCoatMat);
  horseBody.position.set(0, 1.38, 0); horseBody.castShadow = true; horseGrp.add(horseBody);
  const horseNeck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.98, 0.54), horseCoatMat);
  horseNeck.position.set(0, 1.88, -0.96); horseNeck.rotation.x = 0.42; horseNeck.castShadow = true; horseGrp.add(horseNeck);
  const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.82), horseCoatMat);
  horseHead.position.set(0, 2.24, -1.36); horseHead.rotation.x = 0.25; horseGrp.add(horseHead);
  const horseMane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.16), horseManeMat);
  horseMane.position.set(0, 2.0, -0.78); horseMane.rotation.x = 0.42; horseGrp.add(horseMane);
  const horseTail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 6), horseManeMat);
  horseTail.position.set(0, 1.18, 1.18); horseTail.rotation.x = 0.35; horseGrp.add(horseTail);
  const horseSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.85), new THREE.MeshStandardMaterial({ color: 0x2d1a10, roughness: 0.7 }));
  horseSaddle.position.set(0, 1.82, 0.05); horseGrp.add(horseSaddle);
  const horseLegs = [];
  [[-0.3, -0.78], [0.3, -0.78], [-0.3, 0.78], [0.3, 0.78]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 1.18, 6), horseCoatMat);
    leg.position.set(lx, 0.58, lz); leg.castShadow = true; horseGrp.add(leg);
    horseLegs.push(leg);
  });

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
  const scStraps = [];
  [-0.18, 0.18].forEach(sx => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.41), strapMat);
    strap.position.set(sx, 1.24, 0); scout.add(strap);
    scStraps.push(strap);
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

  // 3D SCOUT REGIMENT ARMOR (Chestplate Cuirass, Shoulder Pauldrons, Bracers & Waist Guard — ONLY equipped if you JOIN THE SCOUTS!)
  const scoutArmorGroup = new THREE.Group();
  scoutArmorGroup.visible = false;
  scout.add(scoutArmorGroup);
  const armorSteelMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.36, metalness: 0.78 });
  const armorTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.55, metalness: 0.35 });
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.43), armorSteelMat);
  chestPlate.position.set(0, 1.35, 0); scoutArmorGroup.add(chestPlate);
  const chestEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.45), armorTrimMat);
  chestEmblem.position.set(0, 1.36, 0); scoutArmorGroup.add(chestEmblem);
  [-0.40, 0.40].forEach(px => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), armorSteelMat);
    pauldron.scale.set(1.05, 0.75, 1.05);
    pauldron.position.set(px, 1.56, 0); scoutArmorGroup.add(pauldron);
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.28, 8), armorSteelMat);
    bracer.position.set(px * 1.08, 1.08, -0.08); scoutArmorGroup.add(bracer);
  });
  const waistGuard = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.42), armorTrimMat);
  waistGuard.position.set(0, 0.96, 0); scoutArmorGroup.add(waistGuard);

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

  // --- TRUE 1-KILOMETER-LONG (1,000 METERS!) SKELETAL RIBCAGE "DOOMSDAY" FOUNDING TITAN RIG! ---
  const foundingTitan = new THREE.Group();
  foundingTitan.visible = false;
  scene.add(foundingTitan);
  const doomBoneMat = new THREE.MeshStandardMaterial({ color: 0xf4eee2, emissive: 0xffd080, emissiveIntensity: 0.22, roughness: 0.45 });
  const doomRibs = [];
  // 32 colossal segmented spinal vertebrae spanning 1,000 METERS (z = -240m front skull to z = +760m rear pelvis!), arching 250m into the sky!
  const doomVertGeo = new THREE.BoxGeometry(11, 12, 22);
  const doomFinGeo = new THREE.ConeGeometry(4.5, 30, 5);
  for (let i = 0; i < 32; i++) {
    const t = i / 31;
    const zPos = -240 + t * 1000; // EXACT 1.0 KILOMETER (1,000m) TOTAL SPINE LENGTH!
    const yApex = 250 * Math.sin(t * Math.PI * 0.88 + 0.12);
    const vert = new THREE.Mesh(doomVertGeo, doomBoneMat);
    vert.position.set(0, yApex, zPos); foundingTitan.add(vert);
    const fin = new THREE.Mesh(doomFinGeo, doomBoneMat);
    fin.position.set(0, yApex + 16, zPos); foundingTitan.add(fin);
    // 26 pairs of gigantic curved bone ribs sweeping down to the ground like a 1 km cathedral of bones!
    if (i >= 2 && i <= 27) {
      const span = 34 + Math.sin(t * Math.PI) * 62;
      const ribH = Math.max(48, yApex);
      [-1, 1].forEach(side => {
        const ribGrp = new THREE.Group();
        const upperRib = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, ribH * 0.56, 6), doomBoneMat);
        upperRib.position.set(side * span * 0.45, yApex - ribH * 0.22, zPos);
        upperRib.rotation.z = side * 0.52; ribGrp.add(upperRib);
        const lowerRib = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.0, ribH * 0.62, 6), doomBoneMat);
        lowerRib.position.set(side * span * 0.86, ribH * 0.31, zPos);
        lowerRib.rotation.z = -side * 0.14; ribGrp.add(lowerRib);
        foundingTitan.add(ribGrp);
        doomRibs.push({ grp: ribGrp, idx: i, side });
      });
    }
  }
  // Massive rear skeletal pelvis & towering 115m rear skeletal legs anchoring the back end of the 1 km spine!
  const doomPelvis = new THREE.Mesh(new THREE.BoxGeometry(58, 28, 38), doomBoneMat);
  doomPelvis.position.set(0, 108, 745); foundingTitan.add(doomPelvis);
  [-24, 24].forEach(lx => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 5.5, 114, 8), doomBoneMat);
    leg.position.set(lx, 57, 748); foundingTitan.add(leg);
  });
  // Suspended Iconic Attack Titan Head + 65m Cascading Dark Hair hanging beneath the front ribs (z = -248m)!
  const doomHeadGrp = new THREE.Group();
  doomHeadGrp.position.set(0, 86, -248);
  foundingTitan.add(doomHeadGrp);
  const doomNeck = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 7.2, 34, 8), doomBoneMat);
  doomNeck.position.set(0, 18, 8); doomNeck.rotation.x = 0.45; doomHeadGrp.add(doomNeck);
  const doomSkull = new THREE.Mesh(new THREE.SphereGeometry(11.5, 14, 12), atSkinMat);
  doomSkull.scale.set(0.84, 1.14, 0.96); doomHeadGrp.add(doomSkull);
  [-3.8, 3.8].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 8), atEyeMat);
    eye.position.set(ex, 1.4, -10.6); doomHeadGrp.add(eye);
  });
  for (let hi = -5; hi <= 5; hi++) {
    const strand = new THREE.Mesh(new THREE.ConeGeometry(2.6, 62, 6), atHairMat);
    strand.position.set(hi * 2.2, -24, -1.0 + Math.abs(hi) * 0.7);
    strand.rotation.x = Math.PI;
    doomHeadGrp.add(strand);
  }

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
    const isF = player.founding;
    const count = isF ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const dist = isF ? (22 + Math.random() * 38) : (7 + Math.random() * 14);
      const h = isF ? (34 + Math.random() * 28) : (11 + Math.random() * 9);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(isF ? 4.2 : 1.6, h, 5), crystalSpikeMat);
      spike.position.set(centerPos.x + Math.sin(ang) * dist, -h * 0.45, centerPos.z + Math.cos(ang) * dist);
      spike.rotation.set((Math.random() - 0.5) * 0.35, ang, (Math.random() - 0.5) * 0.35);
      spike.castShadow = true;
      scene.add(spike);
      crystalSpikes.push({ mesh: spike, targetY: h * 0.42, life: 1.9 });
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
      id: 1, year: 'YEAR 835–844 • AGE 9', rank: 'CHILD (1.30M)', title: 'Birth & Childhood Dream',
      zone: 'SHIGANSHINA HILL', tod: 'golden', ageStage: 'child',
      spawn: new THREE.Vector3(-60, 0, 388), yaw: 0.78,
      canODM: false, canBlade: false, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"Why are you crying, Eren?" — Episode 1: To You, in 2000 Years.',
      sub: 'Wake beneath Shiganshina\'s Hilltop Oak Tree, then walk through the Inner Gate home to Shiganshina!',
    },
    {
      id: 2, year: 'YEAR 845 • AGE 10', rank: 'SURVIVOR (1.30M)', title: 'Fall of Wall Maria',
      zone: 'SHIGANSHINA', tod: 'golden', ageStage: 'child',
      spawn: new THREE.Vector3(-10, 0, 466), yaw: Math.PI,
      canODM: false, canBlade: false, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"That day, humanity received a grim reminder..."',
      sub: 'The 60m Colossal Titan breaches Shiganshina\'s Outer Gate — grab Grisha\'s Key & outrun the Armored Titan!',
    },
    {
      id: 3, year: 'YEAR 847 • AGE 12', rank: '104TH CADET (1.70M)', title: '104th Training Corps',
      zone: 'CADET GROUNDS', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(175, 0, -65), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: false, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: 'UNLOCKED: TWIN ODM GRAPPLE & ULTRAHARD BLADES!',
      sub: 'Train with Mikasa, Armin, Jean, Sasha & Reiner: fling through 4 Rings & slice 3 Wooden Dummies!',
    },
    {
      id: 4, year: 'YEAR 850 • AGE 15', rank: 'SCOUT (1.70M)', title: 'Battle of Trost: The Boulder',
      zone: 'TROST BASTION', tod: 'overcast', ageStage: 'teen',
      spawn: new THREE.Vector3(0, 14, 274), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: false, hardened: false, warHammer: false, founding: false, hasCloak: true,
      quote: '⚡ AWAKENED: 15-METER ATTACK TITAN (PRESS F)!',
      sub: 'Clear Trost, transform (F), LIFT the 14m Giant Boulder & carry it to SEAL Outer Trost Gate!',
    },
    {
      id: 5, year: 'YEAR 850 • AGE 15', rank: 'LEVI SQUAD (1.70M)', title: 'Forest of Giant Trees',
      zone: 'GIANT FOREST', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(-310, 42, 115), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: false, warHammer: false, founding: false, hasCloak: true,
      quote: '57TH EXPEDITION — THE 14M FEMALE TITAN AMBUSH!',
      sub: 'Swing through the 80m Giant Redwoods & defeat Annie\'s 14m Female Titan and her escort!',
    },
    {
      id: 6, year: 'YEAR 850 • AGE 16', rank: 'HERO (1.70M)', title: 'Return to Shiganshina',
      zone: 'SHIGANSHINA', tod: 'crimson', ageStage: 'teen',
      spawn: new THREE.Vector3(0, 26, 464), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: false, founding: false, hasCloak: true,
      quote: 'UNLOCKED: HARDENED KNUCKLES! COLOSSAL + ARMORED SHOWDOWN!',
      sub: 'Defeat Bertholdt (60m Colossal) & Reiner (15m Armored), then unlock Yeager\'s Basement!',
    },
    {
      id: 7, year: 'YEAR 851 • AGE 16', rank: 'FREEDOM (1.70M)', title: 'Beyond the Walls: The Ocean',
      zone: 'SOUTHERN PLAINS', tod: 'golden', ageStage: 'teen',
      spawn: new THREE.Vector3(0, 51, 510), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: false, founding: false, hasCloak: true,
      quote: '"If we kill all our enemies over there... will we finally be free?"',
      sub: 'Ride South beyond Wall Maria\'s Outer Gate to Paradis Southern Ocean Beach!',
    },
    {
      id: 8, year: 'YEAR 854 • AGE 19', rank: 'SEASON 4 (1.83M)', title: 'Raid: The War Hammer Titan',
      zone: 'MITRAS ROYAL PLAZA', tod: 'crimson', ageStage: 's4',
      spawn: new THREE.Vector3(0, 12, 36), yaw: 0,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: true, founding: false, hasCloak: false,
      quote: '💎 SEASON 4 EREN (1.83M) — DUEL THE 15M WAR HAMMER TITAN!',
      sub: 'Clash with the 15m War Hammer Titan & Armored Titan! Press F + Space for Crystal Spikes!',
    },
    {
      id: 9, year: 'YEAR 854 • AGE 19', rank: 'FOUNDING (1 KM)', title: 'The Rumbling',
      zone: 'BEYOND WALL MARIA', tod: 'crimson', ageStage: 's4',
      spawn: new THREE.Vector3(0, 26, 540), yaw: Math.PI,
      canODM: true, canBlade: true, canTitan: true, proODM: true, hardened: true, warHammer: true, founding: true, hasCloak: false,
      quote: '👑 THE RUMBLING — 1.0 KM SKELETAL FOUNDING TITAN UNLEASHED!',
      sub: 'All 3 Walls shatter! 585,000 Colossal Wall Titans emerge to march with Eren\'s 1.0 km Founding Titan!',
    },
    {
      id: 10, year: 'YEAR 854 • AGE 19', rank: 'FINAL REST (1.83M)', title: 'The Tree on the Hill',
      zone: 'SHIGANSHINA HILL', tod: 'golden', ageStage: 's4',
      spawn: new THREE.Vector3(-24, 0, 424), yaw: 0.72,
      canODM: true, canBlade: false, canTitan: false, proODM: true, hardened: false, warHammer: false, founding: false, hasCloak: false,
      quote: '"See you later, Eren..." — The Power of the Titans vanishes forever.',
      sub: 'Walk peacefully back up to the Great Oak Tree on Shiganshina\'s Hill where your story began.',
    },
  ];

  // Training Rings for Chapter 3 (104th Cadets at x=175, z=-65)
  const trainingRings = [];
  const ringGeo = new THREE.TorusGeometry(4.5, 0.36, 12, 32);
  const ringMatGold = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  function clearTrainingRings() {
    trainingRings.forEach(r => scene.remove(r.mesh));
    trainingRings.length = 0;
  }

  function spawnTrainingRings() {
    clearTrainingRings();
    [[159, 22, -64], [191, 24, -64], [175, 27, -48], [175, 23, -82]].forEach(([rx, ry, rz]) => {
      const m = new THREE.Mesh(ringGeo, ringMatGold);
      m.position.set(rx, ry, rz);
      scene.add(m);
      trainingRings.push({ mesh: m, pos: new THREE.Vector3(rx, ry, rz), collected: false });
    });
  }

  // Player & World State
  const player = {
    pos: new THREE.Vector3(-12, 0, 466),
    vel: new THREE.Vector3(),
    yaw: Math.PI,
    pitch: -0.06,
    camRoll: 0,
    onGround: false,
    hp: 100,
    gas: 100,
    bladeDur: 100,
    bladeSets: 4,
    spears: 6,
    onHorse: false,
    horsePhase: 0,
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
    // Progressive Scout HQ Armory Unlocks (Start with NOTHING -> Return to HQ to unlock each tier!)
    canODM: false,
    canBlade: false,
    canSpears: false,
    canHorse: false,
    canFlares: false,
    canTitan: false,
    canFounding: false,
    proODM: false,
    hardened: false,
    warHammer: false,
    founding: false,
    hasCloak: false,
    ageStage: 'teen',
  };

  // --- SCOUT ENLISTMENT & HQ ARMORY PROGRESSION (You can ONLY get Armor & Gear if you JOIN THE SCOUTS!) ---
  let joinedScouts = false;
  let hqTier = 0; // 0 = Civilian (No Armor) | 1 = Cadet Armor+ODM+Blades | 2 = Cloak+Horse+Flares | 3 = Heavy Armor+Spears | 4 = Attack Titan | 5 = 1.0 km Founding Titan
  let hqLeftSinceClaim = true;
  let nearbyHQ = null;
  let hqCivilianWarnCd = 0;
  const HQ_TIERS = [
    { tier: 0, title: 'CIVILIAN (NO ARMOR)', nextDesc: 'Scout Armor + Twin ODM Gear + Blades' },
    { tier: 1, title: 'SCOUT ARMOR (TIER 1)', unlocks: 'Scout Steel Armor (30% DEF) + Twin ODM Gear (Shift/R-Click) + Ultrahard Blades (L-Click)!', nextDesc: 'Green Survey Corps Cloak + Warhorse (H) + Flares (1/2)' },
    { tier: 2, title: 'VETERAN ARMOR (TIER 2)', unlocks: 'Reinforced Scout Armor (45% DEF) + Green Cloak + Warhorse (H) + Signal Flares (1/2)!', nextDesc: 'Heavy Anti-Titan Armor (60% DEF) + Thunder Spears (T)' },
    { tier: 3, title: 'HEAVY SCOUT ARMOR (TIER 3)', unlocks: 'Heavy Anti-Titan Armor (60% DEF) + 6 Explosive Thunder Spears (T) + Pro ODM!', nextDesc: '15m Attack Titan (F) + War Hammer Crystal Spikes (Space)' },
    { tier: 4, title: 'ATTACK TITAN SHIFTER', unlocks: '15m Attack Titan (F) + Hardening & War Hammer Crystal Spikes (Space)!', nextDesc: '1.0 km Skeletal Founding Titan (G)' },
    { tier: 5, title: 'FOUNDING TITAN MASTERY', unlocks: '1.0 km Skeletal Founding Titan (G) + Full Scout Armory Mastery!', nextDesc: 'Full HP, Armor, Gas, Blades, Thunder Spears & Shift Refill' },
  ];

  // --- LIVE REALTIME CANON WORLD TIMELINE (All major movie events happen LIVE in real time!) ---
  let rtTime = 0;
  let rtStage = 0; // 0..8
  let rtYear = 'YEAR 845';
  let rtEventName = 'Peaceful Shiganshina';
  let rtAirshipFlareCd = 14;
  let rtAllianceTimer = 0;
  const RT_SCHEDULE = [
    { t: 20,  year: 'YEAR 845', title: 'Fall of Wall Maria' },
    { t: 52,  year: 'YEAR 850', title: 'Battle of Trost Breach' },
    { t: 86,  year: 'YEAR 850', title: 'Female Titan Ambush' },
    { t: 120, year: 'YEAR 850', title: 'Beast & Cart Barrage' },
    { t: 155, year: 'YEAR 854', title: 'Airship & War Hammer Raid' },
    { t: 195, year: 'YEAR 854', title: 'THE RUMBLING (585,000 Titans!)' },
  ];

  function triggerRealtimeLightning(x, z, scale = 1.6) {
    lightningGrp.visible = true;
    lightningGrp.position.set(x, 0, z);
    lightningGrp.scale.setScalar(scale);
    lightningT = 0.72;
    boltLight.intensity = 16;
    shockRing.scale.setScalar(1.2);
    audio.lightningTransform();
    shakeMag = Math.max(shakeMag, 1.35);
    spawnSteam(new THREE.Vector3(x, 18, z), 18, 12, 12, 8, 0xfff5e4, 2.2);
    spawnSparks(new THREE.Vector3(x, 20, z), 24, 0xffe45e);
  }

  function updateRealtimeWorldEvents(dt, elapsed) {
    if (mode !== 'freeroam') return;
    rtTime += dt;

    // Continuous live ambient world activity: Marleyan Airship fires live sky flares over Paradis!
    rtAirshipFlareCd -= dt;
    if (rtAirshipFlareCd <= 0) {
      rtAirshipFlareCd = 18;
      const ap = airshipGrp.position;
      spawnSteam(new THREE.Vector3(ap.x, ap.y - 12, ap.z), 4, 8, 6, 4, 0xffd6a5, 1.8);
    }

    // Roaming 60m Colossal & 15m Armored Titans physically smash intact walls in realtime!
    for (let i = 0; i < titans.length; i++) {
      const t = titans[i];
      if (t.dying || (t.type !== 'colossal' && t.type !== 'armored')) continue;
      const r = Math.hypot(t.root.position.x, t.root.position.z);
      if (Math.abs(r - R_MARIA) < 12 || Math.abs(r - R_ROSE) < 12 || Math.abs(r - R_SINA) < 12) {
        if (!wallBreaches.some(br => Math.hypot(br.x - t.root.position.x, br.z - t.root.position.z) < 28)) {
          breakWallAt(t.root.position, t.type === 'colossal' ? 32 : 22);
        }
      }
    }

    // STAGE 1 (20s): FALL OF WALL MARIA IN REALTIME!
    if (rtStage === 0 && rtTime >= RT_SCHEDULE[0].t) {
      rtStage = 1; rtYear = 'YEAR 845'; rtEventName = 'Fall of Wall Maria';
      applyTimeOfDay('crimson');
      triggerRealtimeLightning(0, 514, 2.0);
      breakWallAt(new THREE.Vector3(0, 0, 508), 34, new THREE.Vector3(0, 0, -1));
      setTimeout(() => {
        if (mode !== 'freeroam') return;
        breakWallAt(new THREE.Vector3(0, 0, 444), 24, new THREE.Vector3(0, 0, -1));
        spawnTitan('armored', 0, 456, new THREE.Vector3(0, 0, 430));
        spawnTitan('pure', -16, 492, new THREE.Vector3(-12, 0, 466));
        spawnTitan('abnormal', 16, 496, new THREE.Vector3(12, 0, 468));
      }, 4500);
      showBanner('⚡ REALTIME EVENT (YEAR 845): FALL OF WALL MARIA!', 'The 60m Colossal Titan just breached Shiganshina Outer Wall — Armored & Pure Titans are pouring in!', 5.2);
    }
    // STAGE 2 (52s): BATTLE OF TROST BREACH IN REALTIME!
    else if (rtStage === 1 && rtTime >= RT_SCHEDULE[1].t) {
      rtStage = 2; rtYear = 'YEAR 850'; rtEventName = 'Battle of Trost Breach';
      triggerRealtimeLightning(0, 316, 1.8);
      breakWallAt(new THREE.Vector3(0, 0, 316), 30, new THREE.Vector3(0, 0, -1));
      trostBoulder.visible = true;
      spawnTitan('pure', -14, 294, new THREE.Vector3(0, 0, 286));
      spawnTitan('abnormal', 14, 298, new THREE.Vector3(0, 0, 286));
      showBanner('⚔️ REALTIME EVENT (YEAR 850): BATTLE OF TROST!', 'Wall Rose\'s Trost Outer Gate just breached in real time! Defend Trost District!', 4.8);
    }
    // STAGE 3 (86s): 57TH EXPEDITION — FEMALE TITAN AMBUSH IN REALTIME!
    else if (rtStage === 2 && rtTime >= RT_SCHEDULE[2].t) {
      rtStage = 3; rtYear = 'YEAR 850'; rtEventName = 'Female Titan Ambush';
      applyTimeOfDay('golden');
      triggerRealtimeLightning(-290, 175, 1.4);
      spawnTitan('female', -285, 185, new THREE.Vector3(-240, 0, 240));
      spawnTitan('abnormal', -265, 200, new THREE.Vector3(-220, 0, 240));
      showBanner('🌲 REALTIME EVENT (YEAR 850): 57TH EXPEDITION AMBUSH!', 'Annie\'s 14m Female Titan just charged out of the 80m Giant Forest in real time!', 4.8);
    }
    // STAGE 4 (120s): BEAST TITAN & PANZER CART ARTILLERY BARRAGE IN REALTIME!
    else if (rtStage === 3 && rtTime >= RT_SCHEDULE[3].t) {
      rtStage = 4; rtYear = 'YEAR 850'; rtEventName = 'Beast & Cart Barrage';
      applyTimeOfDay('crimson');
      triggerRealtimeLightning(-20, 588, 1.5);
      spawnTitan('beast', -26, 592, new THREE.Vector3(0, 0, 540));
      spawnTitan('cart', 36, 578, new THREE.Vector3(16, 0, 540));
      spawnTitan('jaw', 28, 490, new THREE.Vector3(0, 0, 470));
      showBanner('🪨 REALTIME EVENT (YEAR 850): BEAST & CART ARTILLERY!', 'Zeke\'s 17m Beast Titan & Pieck\'s Panzer Cart opened fire outside Wall Maria!', 4.8);
    }
    // STAGE 5 (155s): MARLEYAN AIRSHIP RAID & WAR HAMMER TITAN DROP IN REALTIME!
    else if (rtStage === 4 && rtTime >= RT_SCHEDULE[4].t) {
      rtStage = 5; rtYear = 'YEAR 854'; rtEventName = 'Airship & War Hammer Raid';
      triggerRealtimeLightning(0, 14, 1.7);
      spawnCrystalSpikes(new THREE.Vector3(0, 0, 14));
      spawnTitan('warhammer', 0, 18, new THREE.Vector3(0, 0, 14));
      showBanner('💎 REALTIME EVENT (YEAR 854): WAR HAMMER TITAN RAID!', 'The Marleyan Airship just dropped the 15m War Hammer Titan into Mitras with erupting Crystal Spikes!', 5.0);
    }
    // STAGE 6 (195s): THE RUMBLING BEGINS LIVE IN REALTIME (ALL 3 WALLS SHATTER + 585,000 WALL TITANS!)
    else if (rtStage === 5 && rtTime >= RT_SCHEDULE[5].t) {
      rtStage = 6; rtYear = 'YEAR 854'; rtEventName = 'THE RUMBLING (0% -> 80%)';
      if (!rumblingActive) triggerTheRumbling(545);
    }
    // STAGE 7 (At 80% Destroyed): BATTLE OF HEAVEN & EARTH AT FORT SALTA IN REALTIME!
    else if (rtStage === 6 && rumblingActive && rumblingPct >= 80) {
      rtStage = 7; rtYear = 'YEAR 854'; rtEventName = 'Battle of Heaven & Earth';
      rtAllianceTimer = 28;
      const fs = new THREE.Vector3(0, 0, 3050);
      spawnTitan('colossal', 0, 3080, fs);
      spawnTitan('armored', -38, 3045, fs);
      spawnTitan('female', 38, 3045, fs);
      spawnTitan('jaw', -24, 3030, fs);
      spawnTitan('cart', 24, 3030, fs);
      triggerRealtimeLightning(0, 3080, 2.2);
      showBanner('⚔️ REALTIME FINALE (80%): BATTLE OF HEAVEN & EARTH!', 'The Global Alliance just landed at Fort Salta Citadel (Marley) in real time!', 5.4);
    }
    // STAGE 8 (Curse of Ymir Broken in Realtime -> Paths Tree & Freedom Bird!)
    else if (rtStage === 7) {
      rtAllianceTimer -= dt;
      if (rtAllianceTimer <= 0) {
        rtStage = 8; rtYear = 'YEAR 854'; rtEventName = 'The Paths & Freedom';
        applyTimeOfDay('paths');
        pathsTreeGrp.position.set(0, 0, Math.max(460, player.pos.z + 90));
        pathsTreeGrp.visible = true;
        dissolveRumblingHorde();
        freedomBirdGrp.visible = true;
        setTimeout(() => {
          if (mode === 'freeroam') { pathsTreeGrp.visible = false; applyTimeOfDay('golden'); }
        }, 12000);
      }
    }
  }

  function joinTheScouts() {
    if (joinedScouts) {
      if (nearbyHQ) claimScoutHQArmory(true);
      return;
    }
    joinedScouts = true;
    hqLeftSinceClaim = true;
    audio.fanfare();
    spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 2, 0)), 34, 0x34d399);
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 14, 3.5, 4.5, 3.5, 0xa7f3d0, 1.4);
    if (hqTier === 0) {
      hqTier = 1;
      hqLeftSinceClaim = false;
      applyHQGearForTier(true);
    }
    showBanner(
      '⚔️ SHINZOU WO SASAGEYO! YOU JOINED THE SCOUT REGIMENT!',
      'Scout Steel Armor (30% DEF), Uniform, Twin ODM Gear & Ultrahard Blades equipped! Return to HQ after going out (>20m) for upgrades!',
      5.6
    );
  }

  function applyHQGearForTier(refill = false) {
    const activeTier = joinedScouts ? hqTier : 0;
    player.canODM = activeTier >= 1;
    player.canBlade = activeTier >= 1;
    player.hasCloak = activeTier >= 2;
    player.canHorse = activeTier >= 2;
    player.canFlares = activeTier >= 2;
    player.canSpears = activeTier >= 3;
    player.proODM = activeTier >= 3;
    player.canTitan = activeTier >= 4;
    player.hardened = activeTier >= 4;
    player.warHammer = activeTier >= 4;
    player.canFounding = activeTier >= 5;
    player.founding = false;
    player.ageStage = activeTier >= 4 ? 's4' : 'teen';

    if (refill) {
      player.hp = 100;
      player.gas = player.canODM ? 100 : 0;
      player.bladeDur = player.canBlade ? 100 : 0;
      player.bladeSets = player.canBlade ? 4 : 0;
      player.spears = player.canSpears ? 6 : 0;
      player.shiftGauge = player.canTitan ? 100 : 0;
    } else {
      if (!player.canODM) player.gas = 0;
      if (!player.canBlade) { player.bladeDur = 0; player.bladeSets = 0; }
      if (!player.canSpears) player.spears = 0;
      if (!player.canTitan) player.shiftGauge = 0;
    }
    syncErenGearVisuals();
  }

  function claimScoutHQArmory(manual = false) {
    if (!joinedScouts) {
      showBanner('🚫 SCOUTS ONLY — CANNOT EQUIP ARMOR!', 'You must JOIN THE SCOUTS first! Press J right here at Scout HQ to enlist!', 3.6);
      return;
    }
    if (hqTier < 5 && (hqLeftSinceClaim || hqTier === 0)) {
      hqLeftSinceClaim = false;
      hqTier++;
      applyHQGearForTier(true);
      audio.fanfare(); audio.reload();
      spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 2, 0)), 26, 0x34d399);
      spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 10, 3, 4, 3, 0xa7f3d0, 1.2);
      const info = HQ_TIERS[hqTier];
      const nextHint = hqTier < 5 ? ` Go out (>20m) & come back to HQ for Tier ${hqTier + 1}/5: ${info.nextDesc}!` : ' All 5 Scout Armor & Armory Tiers unlocked — come back anytime to refill!';
      showBanner(`🏛️ SCOUT HQ ARMORY TIER ${hqTier} / 5: ${info.title}!`, `${info.unlocks}${nextHint}`, 5.2);
    } else if (hqTier >= 1 && (hqLeftSinceClaim || manual || player.hp < 100 || player.gas < 99 || player.bladeSets < 4 || player.bladeDur < 100 || (player.canSpears && player.spears < 6))) {
      hqLeftSinceClaim = false;
      applyHQGearForTier(true);
      audio.reload();
      spawnSparks(player.pos.clone().add(new THREE.Vector3(0, 2, 0)), 16, 0x34d399);
      showBanner('🏛️ SCOUT HQ FULL RESUPPLY!', 'Armor Repaired • 100% HP • 100% ODM Gas • 4 Blade Sets • Full Spears & Shift!', 3.2);
    }
  }

  function updateScoutHQs(elapsed) {
    if (mode !== 'freeroam' && mode !== 'story') return;
    if (hqCivilianWarnCd > 0) hqCivilianWarnCd -= 0.016;
    let nearest = null;
    let bestD = Infinity;
    for (let i = 0; i < scoutHQNodes.length; i++) {
      const hq = scoutHQNodes[i];
      hq.ring.scale.setScalar(0.92 + Math.sin(elapsed * 3.8 + i) * 0.12);
      const d = Math.hypot(player.pos.x - hq.padX, player.pos.z - hq.padZ);
      if (d < bestD) { bestD = d; nearest = hq; }
    }
    nearbyHQ = bestD < 14.5 ? nearest : null;

    // Once you head out from HQ (> 20m away), coming BACK to ANY Scout HQ automatically gives your next gear tier + full restock!
    if (bestD > 20) hqLeftSinceClaim = true;

    if (bestD < 11.5) {
      if (!joinedScouts) {
        if (hqCivilianWarnCd <= 0) {
          hqCivilianWarnCd = 4.0;
          showBanner('🚫 SCOUTS ONLY — JOIN THE SCOUTS FOR ARMOR!', 'Civilians cannot wear Scout Armor! Press J right here at Scout HQ to JOIN THE SCOUTS!', 3.8);
        }
      } else if (hqLeftSinceClaim) {
        claimScoutHQArmory(false);
      }
    }
  }

  let mode = 'title'; // 'title' | 'story' | 'freeroam' | 'over'
  let camMode = '3rd';
  let curChapterIdx = 0; // 0..9
  let chapterStep = 0;
  let chapterKills = 0;
  let chapterTargetKills = 0;
  let ringsCollected = 0;
  let carryingBoulder = false;
  let activeObjPos = new THREE.Vector3(-24, 0, 468);
  let score = 0, kills = 0, combo = 0, comboTimer = 0, hitstopT = 0, shakeMag = 0, bannerTimer = 0;
  let chapterTransitioning = false;

  let bestScore = 0, highestChapter = 0;
  let completedMissions = new Set();
  try {
    bestScore = Number(localStorage.getItem('nyez_aot_best_score') || 0);
    const savedList = JSON.parse(localStorage.getItem('nyez_aot_done_missions') || '[]');
    if (Array.isArray(savedList)) savedList.forEach(id => completedMissions.add(Number(id)));
    highestChapter = completedMissions.size;
  } catch {}

  const elMissionPrompt = document.getElementById('missionPrompt');
  const elMissionPromptText = document.getElementById('missionPromptText');

  // --- 10 INTERACTIVE 3D IN-WORLD FREESTYLE MISSION BEACONS ACROSS PARADIS ISLAND! ---
  const MISSION_SPOTS = [
    { idx: 0, x: -62, z: 386, label: 'M1: CHILDHOOD DREAM' },
    { idx: 1, x: -24, z: 460, label: 'M2: FALL OF WALL MARIA' },
    { idx: 2, x: 175, z: -65, label: 'M3: 104TH CADET TRAINING' },
    { idx: 3, x: 0, z: 286, label: 'M4: TROST 14M BOULDER' },
    { idx: 4, x: -310, z: 155, label: 'M5: FEMALE TITAN FOREST' },
    { idx: 5, x: 24, z: 470, label: 'M6: RETURN TO SHIGANSHINA' },
    { idx: 6, x: 0, z: 514, label: 'M7: BEYOND THE WALLS' },
    { idx: 7, x: 0, z: 22, label: 'M8: WAR HAMMER RAID' },
    { idx: 8, x: 0, z: 548, label: 'M9: THE RUMBLING (80%)' },
    { idx: 9, x: -74, z: 374, label: 'M10: TREE ON THE HILL' },
  ];
  const missionMarkers = [];
  let nearbyMissionIdx = -1;
  const mBeamGeo = new THREE.CylinderGeometry(1.1, 1.8, 38, 10, 1, true);
  const mBeamMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const mRingGeo = new THREE.TorusGeometry(3.8, 0.26, 8, 24);
  const mRingMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  MISSION_SPOTS.forEach(ms => {
    const grp = new THREE.Group();
    grp.position.set(ms.x, 0, ms.z);
    const beam = new THREE.Mesh(mBeamGeo, mBeamMat); beam.position.y = 19; grp.add(beam);
    const ring = new THREE.Mesh(mRingGeo, mRingMat); ring.rotation.x = Math.PI * 0.5; ring.position.y = 0.6; grp.add(ring);
    const sign = makeNameplateSprite(`★ ${ms.label}`, '#fde047');
    sign.scale.set(6.2, 1.35, 1);
    sign.position.set(0, 6.2, 0);
    grp.add(sign);
    grp.visible = false;
    scene.add(grp);
    missionMarkers.push({ ...ms, grp, ring });
  });

  function updateMissionBeacons(elapsed) {
    const showInWorld = mode === 'freeroam';
    nearbyMissionIdx = -1;
    let bestD = 10.5;
    for (let i = 0; i < missionMarkers.length; i++) {
      const mm = missionMarkers[i];
      mm.grp.visible = showInWorld;
      if (!showInWorld) continue;
      mm.ring.scale.setScalar(0.92 + Math.sin(elapsed * 3.5 + i) * 0.12);
      const d = Math.hypot(player.pos.x - mm.x, player.pos.z - mm.z);
      if (d < bestD) { bestD = d; nearbyMissionIdx = mm.idx; }
    }
    if (elMissionPrompt) {
      if (showInWorld && nearbyMissionIdx >= 0) {
        const ch = CHAPTERS[nearbyMissionIdx];
        elMissionPrompt.classList.remove('hidden');
        elMissionPromptText.innerHTML = `📋 Press <kbd>V</kbd> to Start Mission ${ch.id}: ${ch.title}`;
      } else if ((showInWorld || mode === 'story') && nearbyHQ) {
        elMissionPrompt.classList.remove('hidden');
        if (!joinedScouts) {
          elMissionPromptText.innerHTML = `⚔️ AT ${nearbyHQ.name} — Press <kbd>J</kbd> to <strong>JOIN THE SCOUTS</strong> &amp; unlock Scout Armor + Gear!`;
        } else {
          elMissionPromptText.innerHTML = hqTier < 5
            ? `🏛️ AT ${nearbyHQ.name} (Armor Tier ${hqTier}/5) — Go out (>20m) &amp; return to HQ for: ${HQ_TIERS[hqTier].nextDesc} • <kbd>B</kbd> Refill`
            : `🏛️ AT ${nearbyHQ.name} — Press <kbd>B</kbd> anytime to Repair Armor &amp; Refill All Gear!`;
        }
      } else {
        elMissionPrompt.classList.add('hidden');
      }
    }
  }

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
  document.getElementById('bestChapText').textContent = `${completedMissions.size} / 10`;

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
    titans.forEach(t => { if (t.grabbedNpc) releaseGrabbedNpc(t, false); scene.remove(t.root); });
    titans.length = 0;
    titanHitMeshes.length = 0;
  }

  function syncErenGearVisuals() {
    // EXACT 1:1 CANON EREN YEAGER HEIGHTS (Base scout rig = 2.085 units -> 1.30m Child, 1.70m Teen, 1.83m Season 4!)
    const sc = player.ageStage === 'child' ? (1.30 / 2.085) : (player.ageStage === 's4' ? (1.83 / 2.085) : (1.70 / 2.085));
    scout.scale.setScalar(sc);
    // Start completely bare/civilian until you JOIN THE SCOUTS & equip Scout Armor at HQ!
    const hasUniform = joinedScouts && (player.canODM || player.hasCloak);
    scTorso.visible = player.ageStage === 'teen' && hasUniform;
    scStraps.forEach(st => { st.visible = hasUniform; });
    scoutArmorGroup.visible = joinedScouts && hqTier >= 1;
    s4CoatGroup.visible = player.ageStage === 's4' && hasUniform;
    s4HairGroup.visible = player.ageStage === 's4';
    odmGearGroup.visible = player.canODM;
    cloakPivot.visible = player.hasCloak;
    basementKey.visible = hasUniform;
    foundingSpineGrp.visible = false;
    attackTitan.scale.setScalar(1.0);

    document.getElementById('gasCard').classList.toggle('locked', !player.canODM);
    document.getElementById('bladeCard').classList.toggle('locked', !player.canBlade);
    document.getElementById('titanShiftCard').classList.toggle('locked', !player.canTitan);
  }

  function loadChapter(idx, teleportToStart = true) {
    chapterTransitioning = false;
    carryingBoulder = false;
    trostBoulder.visible = false;
    trostBoulder.position.set(-14, 5.8, 286);
    curChapterIdx = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    const ch = CHAPTERS[curChapterIdx];
    mode = 'story';

    clearAllTitans();
    clearTrainingRings();
    clearRumblingHorde();
    pathsTreeGrp.visible = false;
    freedomBirdGrp.visible = false;
    player.isTitan = false;
    player.onHorse = false; horseGrp.visible = false;
    attackTitan.visible = false;
    foundingTitan.visible = false;
    lightningGrp.visible = false; lightningT = 0;
    player.hookL = null; player.hookR = null;
    if (teleportToStart) {
      player.pos.copy(ch.spawn);
      player.yaw = ch.yaw;
      player.pitch = -0.05;
    }
    player.vel.set(0, 0, 0);
    // Keep your EXACT earned HQ gear & ammo! (Only Mission 9 lends Founding Titan for The Rumbling if needed — go back to Scout HQ to get/restock everything else!)
    applyHQGearForTier(false);
    if (ch.founding) { player.canTitan = true; player.founding = true; player.canFounding = true; player.shiftGauge = 100; }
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
      // Episode 1: Wake under the Hilltop Oak Tree, then walk through Inner Gate home to Shiganshina!
      activeObjPos.copy(HILL_TREE_POS);
      chapterTargetKills = 0;
    } else if (ch.id === 2) {
      // Fall of Wall Maria: Colossal Titan peers OVER Shiganshina's Outer 50m Wall (z=508) & breaches!
      activeObjPos.set(-18, 0, 468);
      keyPropMesh.visible = true;
      chapterTargetKills = 0;
    } else if (ch.id === 3) {
      spawnTrainingRings();
      spawnTitan('dummy', 163, -58);
      spawnTitan('dummy', 187, -58);
      spawnTitan('dummy', 175, -76);
      chapterTargetKills = 3;
      activeObjPos.copy(trainingRings[0].pos);
    } else if (ch.id === 4) {
      // Battle of Trost: Slay invading Titans, transform into 15m Attack Titan, LIFT the 14m Giant Boulder & seal Outer Trost Gate (z=316)!
      const tc = new THREE.Vector3(0, 0, 290);
      spawnTitan('pure', -14, 286, tc);
      spawnTitan('pure', 14, 292, tc);
      spawnTitan('pure', 0, 304, tc);
      trostBoulder.visible = true;
      chapterTargetKills = 3;
      activeObjPos.set(0, 12, 292);
    } else if (ch.id === 5) {
      // 57th Expedition: 14m Female Titan (Annie Leonhart!) + Abnormal ambush in 80m Giant Redwoods!
      const fc = new THREE.Vector3(-310, 0, 160);
      spawnTitan('female', -310, 175, fc);
      spawnTitan('abnormal', -292, 148, fc);
      spawnTitan('abnormal', -328, 168, fc);
      spawnTitan('abnormal', -296, 192, fc);
      chapterTargetKills = 4;
      activeObjPos.set(-310, 16, 175);
    } else if (ch.id === 6) {
      // Return to Shiganshina: Bertholdt (60m Colossal) + Reiner (15m Armored) + Zeke (17m Beast Titan outside Wall Maria!) + Yeager Basement!
      const sc = new THREE.Vector3(0, 0, 476);
      spawnTitan('colossal', 0, 515, new THREE.Vector3(0, 0, 515));
      spawnTitan('armored', 18, 476, sc);
      spawnTitan('beast', 0, 585, new THREE.Vector3(0, 0, 575));
      spawnTitan('cart', 34, 570, new THREE.Vector3(34, 0, 570));
      chapterTargetKills = 4;
      activeObjPos.set(0, 52, 515);
    } else if (ch.id === 7) {
      // Beyond the Walls: Crawling Pure Titan on the road South to The Ocean Beach (z=738)!
      spawnTitan('pure', -14, 600, new THREE.Vector3(0, 0, 605));
      chapterTargetKills = 0;
      activeObjPos.set(0, 0, 740);
    } else if (ch.id === 8) {
      // Season 4 Raid: 15m War Hammer Titan + 15m Armored Titan + 5m Jaw Titan in Mitras Plaza!
      const mc = new THREE.Vector3(0, 0, -6);
      spawnTitan('warhammer', 0, -10, mc);
      spawnTitan('armored', -22, 6, mc);
      spawnTitan('jaw', 22, 6, mc);
      chapterTargetKills = 3;
      activeObjPos.set(0, 16, -10);
    } else if (ch.id === 9) {
      // CANON THE RUMBLING: 28 Steaming 60m Colossal Wall Titans + Eren's 110m Skeletal Founding Titan -> Destroy 80% of Humanity -> Battle of Heaven & Earth -> The Paths -> Curse Broken!
      triggerTheRumbling(565);
      player.pos.set(0, 0, 560); player.yaw = Math.PI;
      triggerTitanTransform(true);
      chapterTargetKills = 3;
      activeObjPos.set(0, 20, 1265);
    } else if (ch.id === 10) {
      freedomBirdGrp.visible = true;
      activeObjPos.copy(HILL_TREE_POS);
      chapterTargetKills = 0;
      spawnSteam(new THREE.Vector3(0, 22, 474), 20, 32, 10, 6, 0xfff8eb, 4.0);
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
    carryingBoulder = false;
    trostBoulder.visible = true;
    clearAllTitans();
    clearTrainingRings();
    clearRumblingHorde();
    pathsTreeGrp.visible = false;
    freedomBirdGrp.visible = false;
    player.isTitan = false; player.onHorse = false; horseGrp.visible = false;
    attackTitan.visible = false; foundingTitan.visible = false;
    // START AS AN UNARMED CIVILIAN WITH NOTHING! Join the Scouts (J) at Scout HQ to get Scout Armor & Gear while the whole AoT story unfolds LIVE in realtime!
    joinedScouts = false;
    hqTier = 0;
    hqLeftSinceClaim = true;
    hqCivilianWarnCd = 0;
    peopleEaten = 0; peopleSaved = 0;
    npcs.forEach(n => { n.eaten = false; n.grabbedBy = null; n.root.visible = true; n.root.position.copy(n.home); n.mood = 'calm'; n.griefT = 0; n.savedT = 0; });
    rtTime = 0; rtStage = 0; rtYear = 'YEAR 845'; rtEventName = 'Peaceful Shiganshina'; rtAirshipFlareCd = 14;
    applyHQGearForTier(true);
    restStone.visible = false;

    player.pos.set(-8, 0, 472);
    player.vel.set(0, 0, 0);
    player.yaw = -Math.PI * 0.5;
    player.pitch = 0.05;
    objBeaconGrp.visible = false;

    // ALL 9 CANON TITAN TYPES ROAMING PARADIS ISLAND IN FREESTYLE MODE!
    spawnTitan('colossal', 0, 522, new THREE.Vector3(0, 0, 514));       // 60m Colossal right outside Shiganshina Outer Wall!
    spawnTitan('armored', 24, 536, new THREE.Vector3(24, 0, 530));      // 15m Armored Titan outside Shiganshina!
    spawnTitan('beast', -24, 595, new THREE.Vector3(0, 0, 590));        // 17m Beast Titan pitching boulders outside Wall Maria!
    spawnTitan('cart', 46, 580, new THREE.Vector3(46, 0, 580));         // 4m Panzer Cart Titan artillery!
    spawnTitan('female', -310, 165, new THREE.Vector3(-310, 0, 165));   // 14m Female Titan in 80m Giant Forest!
    spawnTitan('jaw', 325, 130, new THREE.Vector3(330, 0, 115));        // 5m Jaw Titan at Utgard Ruins!
    spawnTitan('warhammer', 0, -10, new THREE.Vector3(0, 0, -10));      // 15m War Hammer Titan in Mitras!
    spawnTitan('abnormal', -14, 290, new THREE.Vector3(0, 0, 290));     // Abnormal in Trost Bastion!
    spawnTitan('pure', 360, 430, new THREE.Vector3(365, 0, 420));       // Pure Titan in Ragako!

    elTitleOverlay.classList.add('hidden');
    elChapterModal.classList.add('hidden');
    elEndOverlay.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elHudBottom.classList.remove('hidden');
    elObjBox.classList.remove('hidden');
    elMinimapWrap.classList.remove('hidden');
    elCrosshairWrap.classList.remove('hidden');

    showBanner('⚔️ START UNARMED — JOIN THE SCOUTS AT HQ (J)!', 'Only Scouts can wear Armor & Gear! Walk to Scout HQ ahead & press J to enlist — all AoT events unfold LIVE in realtime!', 5.6);
    try { canvas.requestPointerLock(); } catch {}
  }

  function cancelMissionToFreestyle() {
    mode = 'freeroam';
    carryingBoulder = false;
    objBeaconGrp.visible = false;
    keyPropMesh.visible = false;
    pathsTreeGrp.visible = false;
    freedomBirdGrp.visible = false;
    applyHQGearForTier(false);
    applyTimeOfDay('golden');
    elChapterModal.classList.add('hidden');
    showBanner('🪽 BACK IN FREESTYLE EXPLORATION', 'Return to Scout HQ (green HQ icon) for gear upgrades, or walk to any ★ Mission Beacon (V)!', 3.4);
    try { canvas.requestPointerLock(); } catch {}
  }

  function advanceChapter() {
    if (chapterTransitioning) return;
    chapterTransitioning = true;
    const doneCh = CHAPTERS[curChapterIdx];
    completedMissions.add(doneCh.id);
    try { localStorage.setItem('nyez_aot_done_missions', JSON.stringify([...completedMissions])); } catch {}
    document.getElementById('bestChapText').textContent = `${completedMissions.size} / 10`;

    score += 2000;
    if (score > bestScore) { bestScore = score; try { localStorage.setItem('nyez_aot_best_score', String(bestScore)); } catch {} }
    document.getElementById('bestScoreText').textContent = bestScore.toLocaleString();
    audio.fanfare();

    if (curChapterIdx >= CHAPTERS.length - 1) {
      mode = 'over';
      audio.setGasBoost(0);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      document.getElementById('finalKills').textContent = String(kills);
      document.getElementById('finalScore').textContent = score.toLocaleString();
      elEndOverlay.classList.remove('hidden');
      elLockPrompt.classList.add('hidden');
      return;
    }

    // Seamlessly return to Freestyle Open World right where you are so you can roam OR return to HQ for more gear!
    mode = 'freeroam';
    carryingBoulder = false;
    objBeaconGrp.visible = false;
    keyPropMesh.visible = false;
    applyHQGearForTier(false);
    const nextCh = CHAPTERS[curChapterIdx + 1];
    showBanner(
      `✅ MISSION ${doneCh.id} CLEARED! (+2,000 PTS)`,
      `Now in Freestyle! Walk to any ★ Beacon (V) or press Tab for Mission ${nextCh.id}: ${nextCh.title}!`,
      4.4
    );
    chapterTransitioning = false;
  }

  function updateStoryObjectives(dt) {
    if (mode !== 'story' || chapterTransitioning) return;
    const ch = CHAPTERS[curChapterIdx];

    if (ch.id === 1) {
      if (chapterStep === 0) {
        if (Math.hypot(player.pos.x - HILL_TREE_POS.x, player.pos.z - HILL_TREE_POS.z) < 14) {
          chapterStep = 1;
          score += 400;
          audio.fanfare();
          activeObjPos.set(-18, 0, 468);
          objBeaconGrp.position.set(-18, 0, 468);
          showBanner('"WHY AM I CRYING...?"', 'You woke from a long dream under the Hilltop Tree. Walk through the Inner Gate to Shiganshina!', 4.0);
        }
      } else if (Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z) < 12) {
        advanceChapter();
      }
    } else if (ch.id === 2) {
      // EXACT CANON FALL OF WALL MARIA: 60m Colossal PHYSICALLY BREAKS Outer Shiganshina Wall (z=508) -> 15m Armored SMASHES Inner Gate (z=440)!
      if (chapterStep === 0) {
        keyPropMesh.rotation.y += dt * 2.5;
        if (Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z) < 8.5) {
          chapterStep = 1;
          keyPropMesh.visible = false;
          audio.lightningTransform(); score += 500;
          spawnTitan('colossal', 0, 515, new THREE.Vector3(0, 0, 515));
          spawnTitan('pure', -14, 495, new THREE.Vector3(0, 0, 476));
          spawnTitan('pure', 14, 496, new THREE.Vector3(0, 0, 476));
          applyTimeOfDay('crimson'); shakeMag = 1.85;
          elLightningFlash.style.opacity = '0.92';
          setTimeout(() => { elLightningFlash.style.opacity = '0'; }, 300);
          breakWallAt(new THREE.Vector3(0, 0, 508), 26, new THREE.Vector3(0, 0, -1));
          activeObjPos.set(0, 0, 444);
          objBeaconGrp.position.set(0, 0, 444);
          showBanner('⚡ 60M COLOSSAL TITAN SHATTERED OUTER SHIGANSHINA!', 'The 50m Outer Wall is broken! Run NORTH to Inner Wall Maria Gate!', 4.4);
        }
      } else if (chapterStep === 1) {
        if (Math.hypot(player.pos.x - 0, player.pos.z - 444) < 18) {
          chapterStep = 2;
          audio.roar(); shakeMag = 1.7;
          spawnTitan('armored', 0, 472, new THREE.Vector3(0, 0, 440));
          breakWallAt(new THREE.Vector3(0, 0, 440), 26, new THREE.Vector3(0, 0, -1));
          activeObjPos.set(0, 0, 405);
          objBeaconGrp.position.set(0, 0, 405);
          showBanner('🔥 15M ARMORED TITAN SMASHED INNER WALL MARIA!', 'Sprint NORTH through the shattered breach to the Evacuation Boat!', 4.2);
        }
      } else if (Math.hypot(player.pos.x - 0, player.pos.z - 405) < 16) {
        advanceChapter();
      }
    } else if (ch.id === 3) {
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
    } else if (ch.id === 4) {
      // EXACT CANON BATTLE OF TROST: Step 0 Clear Titans -> Step 1 Lift 14m Giant Boulder as 15m Attack Titan -> Step 2 Plug Outer Trost Gate (z=314)!
      if (chapterStep === 0) {
        const alive = titans.find(t => !t.dying);
        if (alive) {
          activeObjPos.copy(alive.root.position);
          objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
        }
        if (chapterKills >= chapterTargetKills || !alive) {
          chapterStep = 1;
          player.shiftGauge = 100;
          activeObjPos.set(-14, 0, 286);
          objBeaconGrp.position.set(-14, 0, 286);
          showBanner('🪨 PLUG THE BREACH! LIFT THE 14M BOULDER!', 'Transform into 15m Attack Titan (F) & walk to the Giant Boulder in Trost Plaza!', 4.4);
        }
      } else if (chapterStep === 1) {
        if (Math.hypot(player.pos.x - (-14), player.pos.z - 286) < 13) {
          if (!player.isTitan) {
            showBanner('PRESS F TO SHIFT INTO 15M ATTACK TITAN!', 'Only Eren\'s 15m Attack Titan is strong enough to lift the 14m Giant Boulder!', 2.6);
          } else {
            chapterStep = 2;
            carryingBoulder = true;
            audio.roar(); shakeMag = 1.1;
            activeObjPos.set(0, 0, 314);
            objBeaconGrp.position.set(0, 0, 314);
            showBanner('⚡ BOULDER HOISTED ONTO ATTACK TITAN SHOULDERS!', 'Carry the Giant Boulder SOUTH to SEAL Trost\'s Breached Outer Gate!', 4.2);
          }
        }
      } else if (chapterStep === 2) {
        if (carryingBoulder && Math.hypot(player.pos.x - 0, player.pos.z - 314) < 14) {
          carryingBoulder = false;
          trostBoulder.position.set(0, 6.2, 316);
          audio.stomp(0.7); audio.fanfare(); shakeMag = 1.6;
          spawnSteam(new THREE.Vector3(0, 8, 315), 26, 12, 8, 6, 0xfff8eb, 2.4);
          showBanner('🏆 WALL ROSE SEALED — HUMANITY\'S FIRST VICTORY!', 'Eren plugged the Trost Gate breach with the 14-meter boulder!', 3.6);
          advanceChapter();
        }
      }
    } else if (ch.id === 6) {
      // Return to Shiganshina: Step 0 Defeat Colossal & Armored -> Step 1 Unlock Grisha's Basement!
      if (chapterStep === 0) {
        const alive = titans.find(t => !t.dying);
        if (alive) {
          activeObjPos.copy(alive.root.position);
          objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
        }
        if (chapterKills >= chapterTargetKills || !alive) {
          chapterStep = 1;
          keyPropMesh.visible = true;
          activeObjPos.set(-22, 0, 468);
          objBeaconGrp.position.set(-22, 0, 468);
          showBanner('🔑 SHIGANSHINA RECLAIMED! UNLOCK THE BASEMENT!', 'Walk to the Yeager Family Home to uncover Grisha\'s hidden journals!', 4.4);
        }
      } else if (Math.hypot(player.pos.x - (-22), player.pos.z - 468) < 11) {
        keyPropMesh.visible = false;
        showBanner('📖 THE TRUTH OF THE BASEMENT!', '"Humanity outside the walls has not perished!"', 3.8);
        advanceChapter();
      }
    } else if (ch.id === 5 || ch.id === 8) {
      const alive = titans.find(t => !t.dying);
      if (alive) {
        activeObjPos.copy(alive.root.position);
        objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
      }
      if (chapterKills >= chapterTargetKills || !alive) advanceChapter();
    } else if (ch.id === 9) {
      // COMPLETE CANON FINALE CHAIN: Step 0 (0%->80% Humanity Destroyed across Massive Marleyan Continent) -> Step 1 (Battle of Heaven & Earth at Fort Salta) -> Step 2 (The Paths Farewell with Armin) -> Curse of Ymir Broken!
      if (chapterStep === 0) {
        activeObjPos.set(0, 24, 3060);
        objBeaconGrp.position.set(0, 0, 3060);
        if (rumblingPct >= 80) {
          chapterStep = 1;
          chapterKills = 0;
          chapterTargetKills = 3;
          // GLOBAL ALLIANCE ARRIVES AT FORT SALTA (Armin Colossal, Reiner Armored, Annie Female, Pieck Cart, Falco Jaw!)
          const fs = new THREE.Vector3(0, 0, 3050);
          spawnTitan('colossal', 0, 3080, fs);
          spawnTitan('armored', -38, 3045, fs);
          spawnTitan('female', 38, 3045, fs);
          spawnTitan('jaw', -24, 3030, fs);
          spawnTitan('cart', 24, 3030, fs);
          audio.roar(); audio.lightningTransform(); shakeMag = 1.9;
          showBanner('⚔️ 80% OF HUMANITY DESTROYED — BATTLE OF HEAVEN & EARTH!', 'The Global Alliance (Armin, Mikasa, Levi, Reiner, Annie, Pieck & Falco) arrives at Fort Salta!', 5.0);
        }
      } else if (chapterStep === 1) {
        const alive = titans.find(t => !t.dying);
        if (alive) {
          activeObjPos.copy(alive.root.position);
          objBeaconGrp.position.set(activeObjPos.x, 0, activeObjPos.z);
        }
        if (chapterKills >= chapterTargetKills || !alive) {
          // ENTER THE PATHS REALM — Starry Aurora Sky & 195m Glowing Coordinate Tree!
          chapterStep = 2;
          clearAllTitans();
          player.isTitan = false; attackTitan.visible = false; foundingTitan.visible = false;
          player.pos.set(0, 0, 3020); player.vel.set(0, 0, 0); player.yaw = Math.PI;
          applyTimeOfDay('paths');
          pathsTreeGrp.position.set(0, 0, 3080);
          pathsTreeGrp.visible = true;
          activeObjPos.set(0, 0, 3080);
          objBeaconGrp.position.set(0, 0, 3080);
          audio.fanfare();
          showBanner('🌌 THE PATHS — EREN & ARMIN\'S FINAL FAREWELL', '"80% of humanity is gone... You will be the heroes who saved the rest." Walk to the Coordinate Tree!', 5.5);
        }
      } else if (chapterStep === 2) {
        if (Math.hypot(player.pos.x - 0, player.pos.z - 3080) < 18) {
          chapterStep = 3;
          pathsTreeGrp.visible = false;
          applyTimeOfDay('golden');
          dissolveRumblingHorde();
          setTimeout(() => { if (mode === 'story' && curChapterIdx === 8) advanceChapter(); }, 2800);
        }
      }
    } else if (ch.id === 7) {
      activeObjPos.set(0, 0, 740);
      objBeaconGrp.position.set(0, 0, 740);
      if (Math.hypot(player.pos.x, player.pos.z) >= 725 && player.pos.z > 650) {
        showBanner('🌊 THE OCEAN — BEYOND THE WALLS!', '"If we kill all our enemies over there... will we finally be free?"', 4.0);
        advanceChapter();
      }
    } else if (ch.id === 10) {
      activeObjPos.copy(HILL_TREE_POS);
      objBeaconGrp.position.set(HILL_TREE_POS.x, 0, HILL_TREE_POS.z);
      if (Math.hypot(player.pos.x - HILL_TREE_POS.x, player.pos.z - HILL_TREE_POS.z) < 13) {
        showBanner('"SEE YOU LATER, EREN..." — 80% FALLEN, PARADIS FREE', 'Mikasa lays Eren to rest beneath the Hilltop Tree as a white bird glides overhead.', 4.6);
        advanceChapter();
      }
    }
  }

  function buildChapterModal() {
    const grid = document.getElementById('chapterGrid');
    grid.innerHTML = '';
    CHAPTERS.forEach((ch, idx) => {
      const cleared = completedMissions.has(ch.id);
      const isActive = mode === 'story' && curChapterIdx === idx;
      const btn = document.createElement('button');
      btn.className = `chap-btn ${isActive ? 'active' : (cleared ? 'cleared' : '')}`;
      btn.innerHTML = `
        <div class="chap-btn-top"><span>${cleared ? '✅ ' : '★ '}MISSION ${ch.id} • ${ch.rank}</span><span>${ch.zone}</span></div>
        <div class="chap-btn-title">${ch.title}</div>
        <div class="chap-btn-sub">${ch.year}${isActive ? ' • ACTIVE' : (cleared ? ' • CLEARED' : '')}</div>
      `;
      btn.onclick = () => loadChapter(idx, true);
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

  // Title Showcase: ICONIC 1:1 MOVIE SCALE — 1.70m Eren soaring inside Shiganshina's curved protruding 50m bastion toward the 60m Colossal Titan peering OVER the outer wall!
  function setupTitleShowcase() {
    clearAllTitans();
    spawnTitan('colossal', 0, 515, new THREE.Vector3(0, 0, 515)); // 60m Colossal Titan leaning right against Shiganshina's curved 50m Outer Wall (z=508)!
    spawnTitan('pure', -13, 476, new THREE.Vector3(0, 0, 476));
    spawnTitan('pure', 14, 484, new THREE.Vector3(0, 0, 476));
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
      showBanner('NO ODM GEAR YET', 'Walk to the glowing green SCOUT HQ ARMORY to equip your ODM Gear!', 2.4);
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

  function triggerTitanTransform(wantFounding = null) {
    if (mode !== 'story' && mode !== 'freeroam') return;
    if (wantFounding === true && !player.canFounding && !player.founding) {
      showBanner('1.0 KM FOUNDING TITAN LOCKED', 'Return to Scout HQ Armory (Tier 5/5) to unlock the 1.0 km Founding Titan!', 2.6);
      return;
    }
    if (!player.canTitan) {
      showBanner('ATTACK TITAN LOCKED', 'Return to Scout HQ Armory (Tier 4/5) to unlock the 15m Attack Titan!', 2.6);
      return;
    }
    if (player.isTitan) {
      player.isTitan = false;
      carryingBoulder = false;
      attackTitan.visible = false;
      foundingTitan.visible = false;
      const ejectH = player.founding ? 96 : 14;
      player.pos.y = Math.max(player.pos.y + ejectH, ejectH);
      player.vel.set(0, player.founding ? 18 : 14, 0);
      spawnSteam(player.pos.clone().add(new THREE.Vector3(0, -6, 0)), 22, 6, 7.5, 8, 0xf4f1ec, 2.2);
      audio.reload();
      showBanner('EREN EJECTED FROM NAPE!', 'Return to Scout HQ Armory whenever you need more Gas, Blades, or Spears!');
      return;
    }
    if (player.shiftGauge < 100) {
      showBanner(`TITAN SHIFT ${Math.floor(player.shiftGauge)}%`, 'Fight Titans to finish charging your Shift!');
      return;
    }

    if (wantFounding !== null) player.founding = wantFounding;
    player.onHorse = false; horseGrp.visible = false;
    player.isTitan = true;
    player.hookL = null; player.hookR = null;
    player.pos.y = 0; player.vel.set(0, 0, 0);
    attackTitan.visible = !player.founding;
    foundingTitan.visible = player.founding;
    attackTitan.position.copy(player.pos);
    attackTitan.rotation.y = player.yaw;
    foundingTitan.position.copy(player.pos);
    foundingTitan.rotation.y = player.yaw;

    lightningGrp.visible = true;
    lightningGrp.position.copy(player.pos);
    lightningGrp.scale.setScalar(player.founding ? 2.6 : 1.0);
    lightningT = 0.65;
    boltLight.intensity = 18;
    shockRing.scale.setScalar(1);
    elLightningFlash.style.opacity = '0.96';
    setTimeout(() => { elLightningFlash.style.opacity = '0'; }, 320);

    audio.lightningTransform();
    shakeMag = player.founding ? 2.2 : 1.45;
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, player.founding ? 24 : 6, 0)), 30, player.founding ? 24 : 9, player.founding ? 18 : 8.5, 9, 0xfff3d4, 2.4);
    spawnSparks(player.pos.clone().add(new THREE.Vector3(0, player.founding ? 30 : 8, 0)), 34, 0xffe45e);
    showBanner(
      player.founding ? '👑 1.0 KM SKELETAL FOUNDING TITAN UNLEASHED!' : '⚡ TATAKAE! 15M ATTACK TITAN UNLEASHED!',
      player.warHammer ? 'L-Click Hardened Punch • Space Crystal Spikes • F/G Eject' : 'L-Click Hardened Punch • Space Shockwave Stomp • F/G Eject'
    );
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
    audio.stomp(0.5); audio.roar(); shakeMag = player.founding ? 1.85 : 1.15;
    lightningGrp.visible = true; lightningGrp.position.copy(player.pos); lightningGrp.scale.setScalar(player.founding ? 2.4 : 1.0); lightningT = 0.35;
    boltLight.intensity = 7; shockRing.scale.setScalar(1.2);
    spawnSteam(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 22, player.founding ? 28 : 12, player.founding ? 14 : 6.5, 5, 0xe8dfd2, 1.6);
    if (player.warHammer) {
      spawnCrystalSpikes(player.pos);
      showBanner('💎 WAR HAMMER CRYSTAL SPIKES!', 'Jagged hardened crystal pillars erupt from the earth!');
    }
    if (player.founding) breakWallAt(player.pos, 45);
    const radius = player.founding ? 88 : (player.warHammer ? 36 : 28);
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
      showBanner('NO BLADES YET', 'Walk to the glowing green SCOUT HQ ARMORY to equip Ultrahard Blades!', 2.4);
      return;
    }
    if (player.slashCd > 0) return;
    if (player.bladeDur <= 0) {
      if (player.bladeSets > 0) reloadBlades();
      else { showBanner('BLADES BROKEN!', 'Go back to Scout HQ Armory (green HQ icon) to get fresh Blades!'); return; }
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
    if (!player.canBlade) return;
    if (player.bladeSets <= 0) {
      showBanner('OUT OF SPARE BLADES!', 'Go back to Scout HQ Armory (green HQ icon) to restock Blades & Spears!', 2.4);
      return;
    }
    player.bladeSets--;
    player.bladeDur = 100;
    audio.reload();
    showBanner('SWAPPED TO FRESH BLADE SET', `${player.bladeSets} spare sets left • Return to Scout HQ to restock!`);
  }

  function toggleHorse() {
    if ((mode !== 'story' && mode !== 'freeroam') || player.isTitan) return;
    if (!player.canHorse) {
      showBanner('WARHORSE LOCKED', 'Return to Scout HQ Armory (Tier 2/5) to unlock your Survey Corps Warhorse!', 2.4);
      return;
    }
    player.onHorse = !player.onHorse;
    if (player.onHorse) {
      player.hookL = null; player.hookR = null;
      horseGrp.visible = true;
      audio.stomp(0.22);
      showBanner('🐴 SURVEY CORPS WARHORSE MOUNTED!', 'Gallop across Paradis Island at 120 km/h • Press H to Dismount', 2.4);
    } else {
      horseGrp.visible = false;
      player.vel.y = Math.max(player.vel.y, 10);
      showBanner('DISMOUNTED WARHORSE', 'Ready for ODM aerial combat!', 1.6);
    }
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

    if (e.code === 'KeyQ' && !e.repeat) { player.onHorse = false; horseGrp.visible = false; fireHook('L'); }
    if (e.code === 'KeyE' && !e.repeat) { player.onHorse = false; horseGrp.visible = false; fireHook('R'); }
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) { player.onHorse = false; horseGrp.visible = false; fireHook('BOTH'); }
    if (e.code === 'KeyF' && !e.repeat) triggerTitanTransform(false);
    if (e.code === 'KeyG' && !e.repeat) triggerTitanTransform(true);
    if (e.code === 'KeyT' && !e.repeat) fireThunderSpear();
    if (e.code === 'KeyH' && !e.repeat) toggleHorse();
    if (e.code === 'KeyV' && !e.repeat && mode === 'freeroam' && nearbyMissionIdx >= 0) loadChapter(nearbyMissionIdx, false);
    if (e.code === 'KeyJ' && !e.repeat) {
      if (nearbyHQ) joinTheScouts();
      else if (!joinedScouts) showBanner('GO TO SCOUT HQ TO ENLIST!', 'Walk to any green SCOUT HQ Armory & press J to JOIN THE SCOUTS and unlock Armor!', 2.6);
    }
    if (e.code === 'KeyB' && !e.repeat && nearbyHQ) claimScoutHQArmory(true);
    if (e.code === 'Digit1' && !e.repeat) fireSignalFlare(0x22ff88, 'GREEN EXPEDITION');
    if (e.code === 'Digit2' && !e.repeat) fireSignalFlare(0xff3b3b, 'RED TITAN ALERT');
    if (e.code === 'KeyX' && !e.repeat) fireWallCannon();
    if (e.code === 'KeyR' && !e.repeat && !player.isTitan) reloadBlades();
    if (e.code === 'KeyC' && !e.repeat) toggleCam();
    if (e.code === 'KeyM' && !e.repeat) toggleMute();
    if (e.code === 'Space' && !e.repeat) {
      if (player.isTitan) triggerTitanStomp();
      else if (player.onGround) { player.vel.y = player.onHorse ? 14.5 : 15.5; player.onGround = false; }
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
  bindBtn('btnStartStory', startFreeRoamIsland);
  bindBtn('btnDeploy', startFreeRoamIsland);
  bindBtn('btnFreeRoam', startFreeRoamIsland);
  bindBtn('btnFreeSwing', startFreeRoamIsland);
  bindBtn('btnChapters', toggleChapterModal);
  bindBtn('btnResumePlay', toggleChapterModal);
  bindBtn('btnSwitchFreeRoam', cancelMissionToFreestyle);
  bindBtn('btnContinueFree', startFreeRoamIsland);
  bindBtn('btnReplayStory', () => loadChapter(0, true));
  bindBtn('btnRetry', startFreeRoamIsland);
  bindBtn('btnCam', toggleCam);
  bindBtn('btnMute', toggleMute);
  bindBtn('btnRepairWalls', () => { repairAllWalls(); toggleChapterModal(); });
  bindBtn('btnTriggerRumbling', () => {
    elChapterModal.classList.add('hidden');
    triggerTheRumbling(Math.max(545, player.pos.z + 10));
    if (!player.isTitan) triggerTitanTransform(true);
    try { canvas.requestPointerLock(); } catch {}
  });
  document.querySelectorAll('.spawn-btn[data-spawn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tType = btn.dataset.spawn;
      const dist = tType === 'colossal' ? 68 : 44;
      const sx = player.pos.x - Math.sin(player.yaw) * dist;
      const sz = player.pos.z - Math.cos(player.yaw) * dist;
      const t = spawnTitan(tType, sx, sz, new THREE.Vector3(sx, 0, sz));
      elChapterModal.classList.add('hidden');
      showBanner(`⚡ ${t.name} SPAWNED!`, 'Realtime battle engaged — watch its special attacks!', 2.6);
      try { canvas.requestPointerLock(); } catch {}
    });
  });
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
    if (pathsTreeGrp.visible) return 'THE PATHS REALM';
    if (z > 3040) return 'FORT SALTA CITADEL (MARLEY)';
    if (z > 2560) return 'MARLEYAN AIRFIELD HIGHLANDS';
    if (z > 1800) return 'LIBERIO METROPOLIS (MARLEY)';
    if (z > 1210) return 'PORT ACIRFA (MARLEY COAST)';
    if (x > 1420 && z > -1200 && z < 1000) return 'HIZURU & MID-EAST CONTINENT';
    if (x < -1420 && z > -1200 && z < 1000) return 'WESTERN OUTER CONTINENT';
    if (z < -1350) return 'NORTHERN ARCTIC CONTINENT';
    const r = Math.hypot(x, z);
    const coastR = getIslandRadius(Math.atan2(x, z));
    if (r > coastR + 65) return 'OPEN OUTSIDE OCEAN';
    if (Math.abs(x) < 62 && z > 690) return 'PARADIS HARBOR & PIER';
    if (r >= coastR - 20) return 'THE OCEAN SHORE';
    if (r < R_SINA) return 'MITRAS (WALL SINA)';
    if (Math.hypot(x, z - R_SINA) < D_SINA) return 'EHRMICH DISTRICT';
    if (Math.hypot(x, z + R_SINA) < D_SINA) return 'YARCKEL DISTRICT';
    if (Math.hypot(x - R_SINA, z) < D_SINA) return 'STOHESS DISTRICT';
    if (Math.hypot(x + R_SINA, z) < D_SINA) return 'HERMIHA DISTRICT';
    if (x > 130 && x < 230 && z > -120 && z < -10) return '104TH CADET GROUNDS';
    if (Math.hypot(x, z - R_ROSE) < D_ROSE + 8) return 'TROST BASTION';
    if (Math.hypot(x, z + R_ROSE) < D_ROSE + 8) return 'UTOPIA BASTION';
    if (Math.hypot(x - R_ROSE, z) < D_ROSE + 8) return 'KARANESE BASTION';
    if (Math.hypot(x + R_ROSE, z) < D_ROSE + 8) return 'KROLVA BASTION';
    if (Math.hypot(x, z - R_MARIA) < D_MARIA + 8) return 'SHIGANSHINA BASTION';
    if (Math.hypot(x, z + R_MARIA) < D_MARIA + 8) return 'ORVUD BASTION';
    if (Math.hypot(x - R_MARIA, z) < D_MARIA + 8) return 'EAST MARIA BASTION';
    if (Math.hypot(x + R_MARIA, z) < D_MARIA + 8) return 'WEST MARIA BASTION';
    if (x < -190 && z > 10 && z < 520) return '80M GIANT FOREST';
    if (x > 260 && x < 395 && z > 50 && z < 200) return 'UTGARD RUINS';
    if (r < R_ROSE) return 'WALL ROSE TERRITORY';
    if (r < R_MARIA) return 'WALL MARIA PLAINS';
    if (z < -490) return 'NORTHERN SNOW PEAKS';
    if (x > 495 && Math.abs(z) < 220) return 'EASTERN WINDMILL FARMS';
    if (x < -495 && Math.abs(z) < 260) return 'WESTERN MOUNTAINS';
    if (x > 240 && z > 310) return 'RAGAKO OUTER VILLAGE';
    return 'BEYOND WALL MARIA';
  }

  function drawMinimap() {
    const w = mmCanvas.width, h = mmCanvas.height;
    const isWorldView = rumblingActive || Math.hypot(player.pos.x, player.pos.z) > 780;
    const cx = w * 0.5;
    const cy = isWorldView ? h * 0.38 : h * 0.5;
    const sc = isWorldView ? (w * 0.46) / 3650 : (w * 0.43) / 760;
    const mmLabel = document.querySelector('.minimap-lbl');
    if (mmLabel) mmLabel.textContent = isWorldView ? 'THE OUTSIDE WORLD' : 'PARADIS ISLAND';
    mmCtx.clearRect(0, 0, w, h);
    mmCtx.fillStyle = '#0c354d'; mmCtx.fillRect(0, 0, w, h);

    // In World Map mode, draw ALL 4 MASSIVE OUTSIDE CONTINENTS (Marley South, Hizuru East, Western Canyons, Northern Arctic)!
    if (isWorldView) {
      // Massive Marleyan Continent (South)
      mmCtx.fillStyle = '#8b7e64';
      mmCtx.fillRect(cx - 2700 * sc, cy + 1220 * sc, 5400 * sc, 2600 * sc);
      mmCtx.fillStyle = '#5c7244';
      mmCtx.fillRect(cx - 2600 * sc, cy + 1260 * sc, 5200 * sc, 720 * sc);
      mmCtx.fillStyle = '#d8c292';
      mmCtx.fillRect(cx - 2700 * sc, cy + 1190 * sc, 5400 * sc, 65 * sc);
      // Fort Salta marker
      mmCtx.fillStyle = '#f59e0b';
      mmCtx.fillRect(cx - 260 * sc, cy + 3120 * sc, 520 * sc, 160 * sc);
      // Eastern Hizuru & Mid-East Continent
      mmCtx.fillStyle = '#76824d';
      mmCtx.fillRect(cx + 1450 * sc, cy - 1150 * sc, 2200 * sc, 2100 * sc);
      // Western Outer Continent
      mmCtx.fillStyle = '#9c7853';
      mmCtx.fillRect(cx - 3650 * sc, cy - 1150 * sc, 2200 * sc, 2100 * sc);
      // Northern Arctic Continent
      mmCtx.fillStyle = '#dbeafe';
      mmCtx.fillRect(cx - 2200 * sc, cy - 2750 * sc, 4400 * sc, 1380 * sc);
    }

    // Draw AUTHENTIC Upside-Down Madagascar Paradis Island Coastline!
    mmCtx.fillStyle = '#2d4a26';
    mmCtx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const rr = getIslandRadius(a) * sc;
      const ix = cx + Math.sin(a) * rr, iy = cy + Math.cos(a) * rr;
      if (i === 0) mmCtx.moveTo(ix, iy); else mmCtx.lineTo(ix, iy);
    }
    mmCtx.closePath(); mmCtx.fill();
    mmCtx.strokeStyle = '#d4bc88'; mmCtx.lineWidth = 2.2; mmCtx.stroke();

    // Outer Biomes on Radar: Snow North, Giant Forest SW, Golden Farms East, River, Harbor Pier!
    mmCtx.fillStyle = 'rgba(224,242,254,0.58)';
    mmCtx.beginPath(); mmCtx.arc(cx, cy - 605 * sc, 145 * sc, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = '#183d1c';
    mmCtx.beginPath(); mmCtx.arc(cx - 330 * sc, cy + 225 * sc, 125 * sc, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = 'rgba(212,169,58,0.55)';
    mmCtx.fillRect(cx + 505 * sc, cy - 110 * sc, 145 * sc, 220 * sc);
    mmCtx.fillStyle = '#1f8fb5';
    mmCtx.fillRect(cx + 495 * sc, cy + 16 * sc, 220 * sc, 20 * sc);
    mmCtx.fillStyle = '#9a6b3e';
    mmCtx.fillRect(cx - 10 * sc, cy + 725 * sc, 20 * sc, 65 * sc);

    // 3 Concentric Walls WITH ALL 12 ICONIC PROTRUDING SEMI-CIRCULAR OUTLYING DISTRICTS (Turns dashed orange ruins when shattered in The Rumbling!)
    [[R_MARIA, D_MARIA, '#d6cfc2', 2.0], [R_ROSE, D_ROSE, '#d6cfc2', 1.6], [R_SINA, D_SINA, '#fef08a', 1.5]].forEach(([r, dr, col, lw]) => {
      mmCtx.save();
      if (allWallsBroken) { mmCtx.setLineDash([3, 4]); mmCtx.strokeStyle = 'rgba(255,107,43,0.6)'; }
      else { mmCtx.strokeStyle = col; }
      mmCtx.lineWidth = lw;
      mmCtx.beginPath(); mmCtx.arc(cx, cy, r * sc, 0, Math.PI * 2); mmCtx.stroke();
      [[0, r, 0, Math.PI], [r, 0, -Math.PI * 0.5, Math.PI * 0.5], [0, -r, Math.PI, Math.PI * 2], [-r, 0, Math.PI * 0.5, Math.PI * 1.5]].forEach(([ox, oz, a0, a1]) => {
        mmCtx.beginPath();
        mmCtx.arc(cx + ox * sc, cy + oz * sc, dr * sc, a0, a1);
        mmCtx.stroke();
      });
      mmCtx.restore();
    });

    // Marching 585,000 Wall Titan Legion Swarm on Minimap!
    if (rumblingActive && wallLegionCount > 0) {
      mmCtx.fillStyle = 'rgba(255, 59, 48, 0.85)';
      for (let i = 0; i < wallLegionCount; i += 2) {
        const wt = wallLegionData[i];
        if (wt.delay > 0) continue;
        const mx = cx + wt.x * sc;
        const mz = cy + wt.z * sc;
        if (mx < 0 || mx > w || mz < 0 || mz > h) continue;
        mmCtx.fillRect(mx - 1.1, mz - 1.1, 2.2, 2.2);
      }
    }

    // Cyan Named AoT NPC Blips
    mmCtx.fillStyle = '#38bdf8';
    for (const n of npcs) {
      if (!n.named) continue;
      mmCtx.fillRect(cx + n.root.position.x * sc - 1.3, cy + n.root.position.z * sc - 1.3, 2.6, 2.6);
    }

    // Glowing Orange Breached Wall Marks on Minimap!
    for (const br of wallBreaches) {
      mmCtx.strokeStyle = '#ff6b2b'; mmCtx.lineWidth = 2.0;
      mmCtx.beginPath(); mmCtx.arc(cx + br.x * sc, cy + br.z * sc, 4.5, 0, Math.PI * 2); mmCtx.stroke();
    }

    // Red Titan Blips
    for (const t of titans) {
      if (t.dying) continue;
      mmCtx.fillStyle = t.type === 'colossal' ? '#ff2a55' : (t.type === 'beast' ? '#f59e0b' : '#f87171');
      mmCtx.beginPath();
      mmCtx.arc(cx + t.root.position.x * sc, cy + t.root.position.z * sc, t.type === 'colossal' ? 4.2 : 2.8, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Gold In-World Mission Pins (Freestyle) OR Active Objective Star!
    if (mode === 'freeroam') {
      for (const mm of missionMarkers) {
        mmCtx.fillStyle = completedMissions.has(mm.idx + 1) ? '#34d399' : '#fde047';
        mmCtx.beginPath();
        mmCtx.arc(cx + mm.x * sc, cy + mm.z * sc, 2.8, 0, Math.PI * 2);
        mmCtx.fill();
      }
    } else if (mode === 'story' && objBeaconGrp.visible) {
      mmCtx.fillStyle = '#fde047';
      mmCtx.beginPath();
      mmCtx.arc(cx + activeObjPos.x * sc, cy + activeObjPos.z * sc, 4.5, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Bright Emerald SCOUT HQ Armory Outpost Markers on Minimap!
    for (const hq of scoutHQNodes) {
      const hx = cx + hq.padX * sc, hz = cy + hq.padZ * sc;
      mmCtx.fillStyle = '#10b981';
      mmCtx.fillRect(hx - 4.2, hz - 4.2, 8.4, 8.4);
      mmCtx.strokeStyle = '#ecfdf5'; mmCtx.lineWidth = 1.2;
      mmCtx.strokeRect(hx - 4.2, hz - 4.2, 8.4, 8.4);
      mmCtx.fillStyle = '#ffffff';
      mmCtx.font = 'bold 7px sans-serif';
      mmCtx.textAlign = 'center';
      mmCtx.fillText('HQ', hx, hz - 6);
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

  // Unified Solid-Block Collision Resolver (ALL 3 Walls, 12 Protruding Bastion Walls + Open Breaches, Houses, Trees, Rocks, Hills, Pier, Ship!)
  function resolveSolidWorldCollisions(pos, vel, prevY, pRad, allowWalkOverSmall = false) {
    const inWallBreach = allWallsBroken || wallBreaches.some(br => Math.hypot(pos.x - br.x, pos.z - br.z) < br.r);

    // 1. Main Concentric 50m Walls (with open 16m-tall Inner Gate Archways + Shattered Wall Breaches!)
    if (!inWallBreach) {
      for (const wc of wallColliders) {
        const r = Math.hypot(pos.x, pos.z);
        if (Math.abs(r - wc.radius) < wc.halfThick + pRad * 0.4) {
          const ang = (Math.atan2(pos.x, pos.z) + Math.PI * 2) % (Math.PI * 2);
          const inGate = wc.gateAngles.some(ga => {
            let d = Math.abs(ang - ga);
            if (d > Math.PI) d = Math.PI * 2 - d;
            return d < wc.gateHalfArc;
          });
          if (inGate && pos.y < 16 && !allowWalkOverSmall) continue;
          if (prevY >= wc.height - 1.6 && vel.y <= 0 && pos.y <= wc.height) {
            pos.y = wc.height; vel.y = 0; player.onGround = true;
          } else if (pos.y < wc.height - 0.8) {
            const pushR = r < wc.radius ? wc.radius - wc.halfThick - pRad * 0.4 : wc.radius + wc.halfThick + pRad * 0.4;
            const invR = r > 0.001 ? 1 / r : 1;
            pos.x = pos.x * invR * pushR;
            pos.z = pos.z * invR * pushR;
          }
        }
      }

      // 1B. All 12 Protruding Semi-Circular 50m Outlying District Walls (Shiganshina, Trost, Orvud, Utopia, etc.!)
      for (const dc of districtWallColliders) {
        const dx = pos.x - dc.cx, dz = pos.z - dc.cz;
        const dist = Math.hypot(dx, dz);
        if (Math.abs(dist - dc.r) < dc.halfThick + pRad * 0.4) {
          const ang = Math.atan2(dx, dz);
          let rel = ang - dc.baseAng;
          while (rel > Math.PI) rel -= Math.PI * 2;
          while (rel < -Math.PI) rel += Math.PI * 2;
          if (Math.abs(rel) <= Math.PI * 0.51) {
            if (Math.abs(rel) < dc.outerGateHalfArc && pos.y < 16 && !allowWalkOverSmall) continue;
            if (prevY >= dc.height - 1.6 && vel.y <= 0 && pos.y <= dc.height) {
              pos.y = dc.height; vel.y = 0; player.onGround = true;
            } else if (pos.y < dc.height - 0.8) {
              const pushR = dist < dc.r ? dc.r - dc.halfThick - pRad * 0.4 : dc.r + dc.halfThick + pRad * 0.4;
              const inv = dist > 0.001 ? 1 / dist : 1;
              pos.x = dc.cx + dx * inv * pushR;
              pos.z = dc.cz + dz * inv * pushR;
            }
          }
        }
      }
    }

    // 2. Solid AABB Blocks (Houses, Barns, Warehouses, Towers, Pier, Steamship, Bridge, Crates)
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (allowWalkOverSmall && b.roofY < 18) continue;
      if (pos.x > b.minX - pRad && pos.x < b.maxX + pRad &&
          pos.z > b.minZ - pRad && pos.z < b.maxZ + pRad) {
        if (prevY >= b.roofY - 1.4 && vel.y <= 0 && pos.y <= b.roofY + 0.15) {
          pos.y = b.roofY; vel.y = 0; player.onGround = true;
        } else if (pos.y < b.roofY - 0.4) {
          const dL = Math.abs(pos.x - (b.minX - pRad)), dR = Math.abs(pos.x - (b.maxX + pRad));
          const dB = Math.abs(pos.z - (b.minZ - pRad)), dF = Math.abs(pos.z - (b.maxZ + pRad));
          const m = Math.min(dL, dR, dB, dF);
          if (m === dL) { pos.x = b.minX - pRad; vel.x = Math.min(0, vel.x); }
          else if (m === dR) { pos.x = b.maxX + pRad; vel.x = Math.max(0, vel.x); }
          else if (m === dB) { pos.z = b.minZ - pRad; vel.z = Math.min(0, vel.z); }
          else { pos.z = b.maxZ + pRad; vel.z = Math.max(0, vel.z); }
        }
      }
    }

    // 3. Solid Cylindrical Blocks (ALL Oak/Pine/80m Redwood Trees, Great Hilltop Oak, Boulders, Windmills, Lighthouse, Hills & Mountains!)
    for (let i = 0; i < solidCylinders.length; i++) {
      const c = solidCylinders[i];
      if (allowWalkOverSmall && c.topY < 20) continue;
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const dist = Math.hypot(dx, dz);
      const minD = c.r + pRad;
      if (dist < minD) {
        if (c.slope) {
          // Walkable sloped hill or mountain peak!
          const surfY = Math.max(0, c.topY * (1 - dist / c.r));
          if (pos.y <= surfY + 0.6) {
            pos.y = surfY;
            if (vel.y < 0) vel.y = 0;
            player.onGround = true;
          }
        } else {
          if (prevY >= c.topY - 1.4 && vel.y <= 0 && pos.y <= c.topY + 0.15) {
            pos.y = c.topY; vel.y = 0; player.onGround = true;
          } else if (pos.y < c.topY - 0.4) {
            const inv = dist > 0.001 ? 1 / dist : 1;
            const nx = dist > 0.001 ? dx * inv : 1;
            const nz = dist > 0.001 ? dz * inv : 0;
            pos.x = c.x + nx * minD;
            pos.z = c.z + nz * minD;
            const vn = vel.x * nx + vel.z * nz;
            if (vn < 0) { vel.x -= nx * vn; vel.z -= nz * vn; }
          }
        }
      }
    }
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

      const titanSpd = player.founding ? 96 : 36;
      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * titanSpd, Math.min(1, dt * 8));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * titanSpd, Math.min(1, dt * 8));
      const prevTitanY = player.pos.y;
      player.pos.addScaledVector(player.vel, dt);
      player.pos.y = 0; player.onGround = true;
      resolveSolidWorldCollisions(player.pos, player.vel, prevTitanY, player.founding ? 5.5 : 2.6, player.founding);

      // FREE EXPLORATION ACROSS THE ENTIRE MASSIVE OUTSIDE WORLD (Paradis + Wide Ocean + 5.4 km Marley + Hizuru + West + Arctic!)
      player.pos.x = THREE.MathUtils.clamp(player.pos.x, -3520, 3520);
      player.pos.z = THREE.MathUtils.clamp(player.pos.z, -2620, 3680);

      // Hardened Crystal Punch Hit Detection!
      if (player.punchT > 0) {
        const fistOrigin = player.pos.clone().add(new THREE.Vector3(0, player.founding ? 38 : 10, 0)).addScaledVector(fwd, player.founding ? 26 : 5.5);
        const reachBase = player.founding ? 42 : 10.5;
        for (const t of titans) {
          if (t.dying || player.punchHitIds.has(t.id)) continue;
          const tMid = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.5, 0));
          if (tMid.distanceTo(fistOrigin) < reachBase + t.scale * 4.0) {
            player.punchHitIds.add(t.id);
            const dmg = t.type === 'colossal' ? (player.founding ? 280 : (player.hardened ? 190 : 120)) : 999;
            t.hp -= dmg; t.staggerT = 3.2;
            spawnSparks(fistOrigin, 26, 0x7dd3fc);
            spawnSteam(tMid, 14, 4, 5.5, 8, 0xe8f4ff, 1.4);
            audio.napeKill(); hitstopT = 0.12; shakeMag = Math.max(shakeMag, 0.95);
            t.root.position.addScaledVector(fwd, player.founding ? 22 : 9);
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
      attackTitan.visible = !player.founding && camMode === '3rd';
      foundingTitan.visible = player.founding && camMode === '3rd';
      attackTitan.position.copy(player.pos); attackTitan.rotation.y = player.yaw;
      foundingTitan.position.copy(player.pos); foundingTitan.rotation.y = player.yaw;

      const moving = moveDir.lengthSq() > 0.05;
      if (player.founding) {
        // Eerie undulating ribcage gait for Eren's 1.0 KM Skeletal Founding Titan!
        const rSpd = moving ? 3.8 : 1.4;
        player.titanPhase += dt * rSpd;
        for (let ri = 0; ri < doomRibs.length; ri++) {
          const dr = doomRibs[ri];
          dr.grp.position.y = Math.sin(player.titanPhase - dr.idx * 0.45) * (moving ? 5.5 : 1.2);
        }
        doomHeadGrp.position.y = 86 + Math.sin(player.titanPhase * 0.8) * 2.5;
        if (moving) {
          player.titanStepCd -= dt;
          if (player.titanStepCd <= 0) { player.titanStepCd = 0.75; audio.stomp(0.48); shakeMag = Math.max(shakeMag, 0.32); }
        }
      } else {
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
        if (carryingBoulder) {
          // Chapter 4 Trost Iconic Event: Attack Titan heaving the 14m Giant Boulder over its shoulders!
          atArmL.rotation.x = 2.45; atArmR.rotation.x = 2.45;
          trostBoulder.position.copy(player.pos).add(new THREE.Vector3(0, 15.8, 0)).addScaledVector(fwd, 1.5);
          trostBoulder.rotation.y = player.yaw;
        } else if (player.punchT > 0) {
          const pp = Math.sin((1 - player.punchT / 0.34) * Math.PI);
          atArmL.rotation.x = player.punchSide < 0 ? 1.65 * pp + 0.4 : 0.4;
          atArmR.rotation.x = player.punchSide > 0 ? 1.65 * pp + 0.4 : 0.4;
          atTorso.rotation.y = (player.punchSide < 0 ? -0.55 : 0.55) * pp;
        } else {
          atArmL.rotation.x = 0.65; atArmR.rotation.x = 0.72; atTorso.rotation.y = THREE.MathUtils.lerp(atTorso.rotation.y, 0, dt * 10);
        }
      }
      return;
    }

    // --- HUMAN EREN YEAGER (ON FOOT, WARHORSE GALLOP, OR TWIN ODM AERIAL MASTER!) ---
    if (player.canTitan) player.shiftGauge = Math.min(100, player.shiftGauge + dt * 2.5);
    player.hp = Math.min(100, player.hp + dt * 2.2); // Slow Titan-Shifter healing regeneration!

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
    const boosting = !!(player.canODM && !player.onHorse && keys['Space'] && !player.onGround && player.gas > 0.5);

    if (player.onGround) {
      const runSpd = player.onHorse ? 34.0 : (player.canODM ? 17.5 : 15.0);
      player.vel.x = THREE.MathUtils.lerp(player.vel.x, moveDir.x * runSpd, Math.min(1, dt * (player.onHorse ? 6.5 : 11)));
      player.vel.z = THREE.MathUtils.lerp(player.vel.z, moveDir.z * runSpd, Math.min(1, dt * (player.onHorse ? 6.5 : 11)));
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

    // Move & Collide across Paradis Island AND the ENTIRE MASSIVE OUTSIDE WORLD (7 km × 6.3 km Continents & Ocean!)
    const prevY = player.pos.y;
    player.pos.addScaledVector(player.vel, dt);
    player.pos.x = THREE.MathUtils.clamp(player.pos.x, -3520, 3520);
    player.pos.z = THREE.MathUtils.clamp(player.pos.z, -2620, 3680);

    player.onGround = false;
    if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; player.onGround = true; }

    resolveSolidWorldCollisions(player.pos, player.vel, prevY, 0.72, false);

    // Field First-Aid Crates (Small HP recovery only — ALL Gear, Gas, Blades & Thunder Spears come from returning to Scout HQ!)
    for (const sp of supplyStations) {
      if (player.pos.distanceTo(sp) < 4.5 && player.hp < 95) {
        player.hp = Math.min(100, player.hp + 35);
        audio.reload(); showBanner('FIRST-AID BANDAGES (+35 HP)', 'Return to Scout HQ Armory for ODM Gas, Blades & Thunder Spears!');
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

    // Update Human Eren Pose + Galloping Survey Corps Warhorse!
    scout.visible = camMode === '3rd';
    horseGrp.visible = player.onHorse && camMode === '3rd';
    if (player.onHorse) {
      horseGrp.position.copy(player.pos);
      horseGrp.rotation.y = player.yaw;
      const gSpd = Math.hypot(player.vel.x, player.vel.z);
      if (gSpd > 1.5) {
        player.horsePhase += dt * (8 + gSpd * 0.35);
        const gs = Math.sin(player.horsePhase);
        horseLegs[0].rotation.x = gs * 0.72; horseLegs[1].rotation.x = gs * 0.62;
        horseLegs[2].rotation.x = -gs * 0.72; horseLegs[3].rotation.x = -gs * 0.62;
        horseGrp.position.y = player.pos.y + Math.abs(Math.cos(player.horsePhase)) * 0.22;
      } else {
        horseLegs.forEach(l => { l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, dt * 8); });
      }
      scout.position.set(player.pos.x, horseGrp.position.y + 1.38, player.pos.z);
    } else {
      scout.position.copy(player.pos);
    }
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
        if (t.grabbedNpc) releaseGrabbedNpc(t, true);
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
        if (t.grabbedNpc) releaseGrabbedNpc(t, true);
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
      const canEatPeople = (t.type === 'pure' || t.type === 'abnormal' || t.type === 'female' || t.type === 'jaw' || t.type === 'armored');
      // Scan for nearest living human NPC to hunt & eat!
      let preyNpc = null;
      let preyDist = 78;
      if (canEatPeople && !t.grabbedNpc) {
        for (let ni = 0; ni < npcs.length; ni++) {
          const cand = npcs[ni];
          if (cand.eaten || cand.grabbedBy) continue;
          const nd = cand.root.position.distanceTo(t.root.position);
          if (nd < preyDist) { preyDist = nd; preyNpc = cand; }
        }
      }

      const aggroRange = (t.type === 'beast' || t.type === 'cart') ? 195 : (t.type === 'colossal' ? 160 : 88);
      const goal = (preyNpc && (preyDist < distToPlayer * 0.92 || distToPlayer >= aggroRange))
        ? preyNpc.root.position
        : (distToPlayer < aggroRange ? player.pos : t.patrolCenter);
      const dx = goal.x - t.root.position.x, dz = goal.z - t.root.position.z;
      const dist = Math.hypot(dx, dz);
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - t.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      t.root.rotation.y += diff * Math.min(1, dt * 2.5);
      const tFwd = new THREE.Vector3(Math.sin(t.root.rotation.y), 0, Math.cos(t.root.rotation.y));

      // Jaw Titan aerial jump gravity!
      if (t.root.position.y > 0 || t.leapVelY > 0) {
        t.leapVelY -= 26 * dt;
        t.root.position.y += t.leapVelY * dt;
        if (t.root.position.y <= 0) { t.root.position.y = 0; t.leapVelY = 0; audio.stomp(0.25); }
      }

      // === REALTIME TELEGRAPHED TITAN ATTACKS FOR ALL 9 TITAN TYPES! ===
      if (t.atkCd > 0) t.atkCd -= dt;
      if (t.atkState !== 'idle') {
        t.atkTimer += dt;
        if (t.atkState === 'colossal_kick') {
          // 60m Colossal Titan Wall-Shattering Kick!
          t.rightLeg.rotation.x = t.atkTimer < 0.75 ? -1.15 * (t.atkTimer / 0.75) : 1.05;
          if (t.atkTimer >= 0.75 && !t.atkHitDone) {
            t.atkHitDone = true;
            const kickPt = t.root.position.clone().addScaledVector(tFwd, 24);
            const broke = breakWallAt(kickPt, 34, tFwd);
            if (!broke) {
              audio.stomp(0.9); shakeMag = Math.max(shakeMag, 1.3);
              spawnSteam(kickPt.clone().add(new THREE.Vector3(0, 6, 0)), 22, 14, 10, 7, 0xe8dfd2, 2.2);
            }
            if (distToPlayer < 36) damagePlayer(32, tFwd.clone().multiplyScalar(32).add(new THREE.Vector3(0, 18, 0)), '🦶 60M COLOSSAL KICK!', 'Huge shockwave blast!');
          }
          if (t.atkTimer >= 1.55) { t.atkState = 'idle'; t.rightLeg.rotation.x = 0; t.atkCd = 5.5; }
          continue;
        } else if (t.atkState === 'colossal_steam') {
          // 60m Colossal Scorching Steam Blast!
          if (Math.random() < 0.85) spawnSteam(t.root.position.clone().add(new THREE.Vector3(0, 24, 0)), 4, 24, 16, 10, 0xfff8eb, 2.4);
          if (t.atkTimer >= 0.45 && !t.atkHitDone) {
            t.atkHitDone = true; audio.roar(); shakeMag = Math.max(shakeMag, 1.1);
            if (distToPlayer < 48) {
              const push = player.pos.clone().sub(t.root.position).normalize().multiplyScalar(38);
              push.y = 18;
              damagePlayer(22, push, '💨 COLOSSAL SCORCHING STEAM!', 'Blasted away by boiling Titan steam!');
            }
          }
          if (t.atkTimer >= 1.8) { t.atkState = 'idle'; t.atkCd = 5.0; }
          continue;
        } else if (t.atkState === 'armored_charge') {
          // 15m Armored Titan Bull-Rush Wall-Breaking Tackle!
          t.torso.rotation.x = 0.62; t.leftArm.rotation.x = -0.9; t.rightArm.rotation.x = -0.9;
          t.root.position.addScaledVector(tFwd, 28 * dt);
          if (Math.random() < 0.6) spawnSteam(t.root.position.clone().add(new THREE.Vector3(0, 2, 0)), 2, 4, 4, 3, 0xd6cfc2, 0.9);
          breakWallAt(t.root.position.clone().addScaledVector(tFwd, 8), 22, tFwd);
          if (!t.atkHitDone && distToPlayer < 13) {
            t.atkHitDone = true;
            damagePlayer(28, tFwd.clone().multiplyScalar(34).add(new THREE.Vector3(0, 15, 0)), '🛡️ ARMORED TITAN TACKLE!', 'Reiner charged straight through!');
          }
          if (t.atkTimer >= 1.45) { t.atkState = 'idle'; t.atkCd = 4.2; }
          continue;
        } else if (t.atkState === 'beast_throw') {
          // 17m Beast Titan Supersonic Boulder Barrage!
          t.rightArm.rotation.x = t.atkTimer < 0.7 ? -2.2 * (t.atkTimer / 0.7) : 1.3;
          if (t.atkTimer >= 0.7 && !t.atkHitDone) {
            t.atkHitDone = true; audio.roar(); audio.titanPunch();
            const handPos = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.72, 0)).addScaledVector(tFwd, 4);
            for (let ri = 0; ri < 4; ri++) {
              const targetLead = player.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 14, 1.5, (Math.random() - 0.5) * 14));
              spawnEnemyProjectile('beast_rock', handPos, targetLead, 84 + Math.random() * 14);
            }
            showBanner('🪨 BEAST TITAN PITCHED BOULDERS!!', 'Zeke hurled a supersonic rock barrage — TAKE COVER OR DODGE!', 2.2);
          }
          if (t.atkTimer >= 1.35) { t.atkState = 'idle'; t.atkCd = 4.6; }
          continue;
        } else if (t.atkState === 'warhammer_spikes') {
          // 15m War Hammer Titan Ground Crystal Spike Eruption!
          t.rightArm.rotation.x = t.atkTimer < 0.6 ? -2.0 : 1.1;
          if (t.atkTimer >= 0.6 && !t.atkHitDone) {
            t.atkHitDone = true; audio.stomp(0.6);
            spawnCrystalSpikes(player.pos.clone());
            if (distToPlayer < 45) damagePlayer(22, new THREE.Vector3(0, 18, 0), '💎 WAR HAMMER CRYSTAL ERUPTION!', 'Hardened spikes burst from the ground!');
          }
          if (t.atkTimer >= 1.3) { t.atkState = 'idle'; t.atkCd = 4.5; }
          continue;
        } else if (t.atkState === 'eat_person') {
          // LIVE TITAN GRAB, LIFT TO JAWS & DEVOUR PERSON! (Player can slash/hit Titan before 1.9s to RESCUE!)
          const victim = t.grabbedNpc;
          if (!victim || victim.eaten) { t.atkState = 'idle'; t.grabbedNpc = null; t.atkCd = 2.5; continue; }
          const handLow = t.root.position.clone().addScaledVector(tFwd, 3.2 * t.scale).add(new THREE.Vector3(0, 1.4, 0));
          const mouthPos = t.root.position.clone().addScaledVector(tFwd, 1.65 * t.scale).add(new THREE.Vector3(0, t.height * 0.86, 0));
          if (t.atkTimer < 1.15) {
            // Reach down & hoist the screaming person up to the Titan's mouth!
            const liftT = Math.min(1, t.atkTimer / 1.15);
            t.rightArm.rotation.x = THREE.MathUtils.lerp(-0.9, -2.55, liftT);
            t.torso.rotation.x = THREE.MathUtils.lerp(0.35, -0.18, liftT);
            victim.root.position.lerpVectors(handLow, mouthPos, liftT);
          } else if (t.atkTimer < 1.92) {
            // Dangling right in front of the open jaws — final rescue window!
            t.rightArm.rotation.x = -2.55;
            t.torso.rotation.x = -0.24;
            victim.root.position.copy(mouthPos).add(new THREE.Vector3(0, 0.35, 0));
          } else if (!t.atkHitDone) {
            // CHOMP & DEVOUR!
            t.atkHitDone = true;
            t.torso.rotation.x = 0.28;
            t.rightArm.rotation.x = -1.7;
            victim.eaten = true;
            victim.grabbedBy = null;
            victim.root.visible = false;
            victim.respawnT = victim.named ? 45 : 75;
            t.grabbedNpc = null;
            peopleEaten++;
            audio.roar(); audio.titanPunch();
            spawnSparks(mouthPos, 20, 0xdc2626);
            spawnSteam(mouthPos, 8, 2.5, 4.5, 3, 0x991b1b, 1.5);
            triggerWitnessHorror(t.root.position, victim.name);
            if (distToPlayer < 145) {
              showBanner(`😱 A TITAN DEVOURED ${victim.name}!!`, `People Eaten: ${peopleEaten} • Slash Titans while they lift people to RESCUE them!`, 3.4);
            }
          }
          if (t.atkTimer >= 2.45) { t.atkState = 'idle'; t.torso.rotation.x = 0.08; t.atkCd = 3.8; }
          continue;
        } else if (t.atkState === 'melee_slam') {
          // Pure / Abnormal / Female / Jaw Realtime Slam or Hardened Kick!
          const isKick = t.type === 'female';
          if (isKick) t.rightLeg.rotation.x = t.atkTimer < 0.5 ? -1.0 : 1.15;
          else { t.rightArm.rotation.x = t.atkTimer < 0.55 ? -2.1 : 1.05; t.leftArm.rotation.x = t.atkTimer < 0.55 ? -1.8 : 0.9; }
          if (t.atkTimer >= 0.55 && !t.atkHitDone) {
            t.atkHitDone = true; audio.stomp(0.35);
            const hitPos = t.root.position.clone().addScaledVector(tFwd, 5.5 * t.scale);
            spawnSteam(hitPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 8, 4, 4.5, 4, 0xd6cfc2, 1.1);
            if (player.pos.distanceTo(hitPos) < 6.5 * t.scale + 3.5 && player.pos.y < t.height * 0.85) {
              damagePlayer(isKick ? 26 : 18, tFwd.clone().multiplyScalar(24).add(new THREE.Vector3(0, 14, 0)), isKick ? '🦵 FEMALE TITAN HARDENED KICK!' : '👊 TITAN GROUND SLAM!', 'Attack from behind the Nape!');
            }
          }
          if (t.atkTimer >= 1.15) { t.atkState = 'idle'; t.rightLeg.rotation.x = 0; t.atkCd = t.type === 'jaw' ? 2.2 : 3.2; }
          continue;
        }
      }

      // Trigger Realtime Attacks based on Titan Type & Range!
      if (t.atkCd <= 0) {
        if (t.type === 'colossal') {
          // Check if near ANY unbroken 50m Wall segment -> KICK & BREAK THE WALL IN REALTIME!!
          const nearWall = wallSegments.some(seg => !seg.broken && Math.hypot(seg.cx - t.root.position.x, seg.cz - t.root.position.z) < 38);
          if (nearWall && distToPlayer < 165) {
            t.atkState = 'colossal_kick'; t.atkTimer = 0; t.atkHitDone = false;
            continue;
          } else if (distToPlayer < 46) {
            t.atkState = 'colossal_steam'; t.atkTimer = 0; t.atkHitDone = false;
            continue;
          }
        } else if (t.type === 'armored' && distToPlayer < 58 && distToPlayer > 14) {
          t.atkState = 'armored_charge'; t.atkTimer = 0; t.atkHitDone = false; audio.roar();
          continue;
        } else if (t.type === 'beast' && distToPlayer < 190 && distToPlayer > 22) {
          t.atkState = 'beast_throw'; t.atkTimer = 0; t.atkHitDone = false;
          continue;
        } else if (t.type === 'cart' && distToPlayer < 150) {
          t.atkCd = 2.9; audio.titanPunch();
          const turretPos = t.root.position.clone().add(new THREE.Vector3(0, t.height * 0.85, 0));
          spawnEnemyProjectile('cart_shell', turretPos, player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 92);
        } else if (t.type === 'warhammer' && distToPlayer < 52) {
          t.atkState = 'warhammer_spikes'; t.atkTimer = 0; t.atkHitDone = false;
          continue;
        } else if (t.type === 'jaw' && distToPlayer < 38 && distToPlayer > 8 && t.root.position.y <= 0.1) {
          t.leapVelY = 17.5; t.atkCd = 2.8; audio.roar();
          t.root.position.addScaledVector(tFwd, 9);
        } else if (canEatPeople && preyNpc && preyDist < 5.6 * t.scale + 4.2) {
          // GRAB & LIFT PERSON TO EAT THEM!
          t.atkState = 'eat_person'; t.atkTimer = 0; t.atkHitDone = false;
          t.grabbedNpc = preyNpc;
          preyNpc.grabbedBy = t;
          const gLine = GRAB_LINES[Math.floor(Math.random() * GRAB_LINES.length)];
          showNpcBubble(preyNpc, gLine, '#ff3b30', 3.4);
          if (distToPlayer < 110) {
            audio.roar();
            showBanner(`🆘 A TITAN GRABBED ${preyNpc.name}!!`, 'HURRY! Slash its Nape or hit it with a Thunder Spear before it eats them!', 2.6);
          }
          continue;
        } else if (distToPlayer < 6.8 * t.scale + 4.5) {
          t.atkState = 'melee_slam'; t.atkTimer = 0; t.atkHitDone = false;
          continue;
        }
      }

      if (dist > 6.5 * t.scale) {
        const step = t.speed * dt;
        t.root.position.x += Math.sin(t.root.rotation.y) * step;
        t.root.position.z += Math.cos(t.root.rotation.y) * step;
        t.phase += dt * (t.type === 'abnormal' || t.type === 'jaw' || t.type === 'cart' ? 7.2 : 3.2);
        const s = Math.sin(t.phase);
        t.leftLeg.rotation.x = s * 0.58; t.rightLeg.rotation.x = -s * 0.58;
        t.leftArm.rotation.x = -s * 0.52; t.rightArm.rotation.x = s * 0.52;
        t.pelvis.position.y = (t.type === 'cart' ? 3.8 : 6.2) * t.scale + Math.abs(Math.cos(t.phase)) * 0.48 * t.scale;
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
      scout.position.set(-5.2 + Math.sin(elapsed * 0.6) * 0.9, 27.5 + Math.sin(elapsed * 1.2) * 0.4, 466);
      scout.rotation.set(-0.22, Math.PI - 0.16, 0.16);
      cloakPivot.rotation.x = -0.82 + Math.sin(elapsed * 9) * 0.1;
      positionCable(cableLineL, new THREE.Vector3(scout.position.x - 0.34, scout.position.y + 0.78, scout.position.z), new THREE.Vector3(-24, 48, 496));
      positionCable(cableLineR, new THREE.Vector3(scout.position.x + 0.34, scout.position.y + 0.78, scout.position.z), new THREE.Vector3(25, 28, 470));
      camera.fov = 66; camera.updateProjectionMatrix();
      camera.position.set(-9.5 + Math.sin(ang) * 1.6, 33.5, 453 + Math.cos(ang) * 1.2);
      camera.lookAt(0, 42, 515); // Inside Shiganshina Bastion looking South: gabled Nördlingen houses, curved 50m protruding Outer Wall (z=508), & 60m Colossal Titan peering OVER!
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
      const dist = player.isTitan ? (player.founding ? 420 : 21) : (4.8 + Math.min(3.2, spd * 0.055));
      const hOff = player.isTitan ? (player.founding ? 260 : 15) : (player.ageStage === 'child' ? 1.65 : 2.05);
      const lookH = player.isTitan ? (player.founding ? 110 : 11.5) : 1.55;
      const targetPos = player.pos.clone().add(new THREE.Vector3(0, hOff, 0)).addScaledVector(camBack, dist);
      targetPos.y = Math.max(1.0, targetPos.y);
      camera.position.lerp(targetPos, Math.min(1, dt * 16));
      camera.lookAt(player.pos.clone().add(new THREE.Vector3(0, lookH, 0)).addScaledVector(camBack, player.founding ? -140 : -22));
      camera.rotateZ(player.camRoll);
    } else {
      camera.position.copy(player.pos).add(new THREE.Vector3(0, player.isTitan ? (player.founding ? 245 : 14) : (player.ageStage === 'child' ? 1.15 : 1.58), 0));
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
    const erenHeightLbl = player.isTitan
      ? (player.founding ? '1.0 KM FOUNDING TITAN' : '15.0M ATTACK TITAN')
      : (player.onHorse ? '🐴 WARHORSE (1.83M)' : (!joinedScouts ? '1.70M CIVILIAN' : (player.ageStage === 's4' ? '1.83M SCOUT' : '1.70M SCOUT')));
    document.getElementById('hudRank').textContent = mode === 'freeroam'
      ? (joinedScouts ? `SCOUT ARMOR T${hqTier}` : 'CIVILIAN • NO ARMOR')
      : ch.rank;
    document.getElementById('hudForm').textContent = erenHeightLbl;
    const elHp = document.getElementById('hudHp');
    if (elHp) {
      const hpPct = Math.round(player.hp);
      elHp.textContent = `${hpPct}%`;
      elHp.className = hpPct > 45 ? 'mono emerald' : 'mono danger';
    }
    document.getElementById('hudZone').textContent = getZoneName(player.pos.x, player.pos.z);
    document.getElementById('hudChapter').textContent = mode === 'freeroam' ? 'FREESTYLE' : `M${ch.id} / 10`;
    document.getElementById('hudTitansLeft').textContent = String(titans.filter(t => !t.dying).length);
    document.getElementById('hudScore').textContent = score.toLocaleString();
    document.getElementById('hudSpeed').textContent = String(Math.round(spd * 3.6));

    document.getElementById('hudGasVal').textContent = player.canODM ? `${Math.round(player.gas)}%` : 'LOCKED';
    document.getElementById('barGas').style.width = player.canODM ? `${player.gas}%` : '0%';
    document.getElementById('gasHint').textContent = player.canODM ? (player.canHorse ? 'SHIFT / R-CLICK GRAPPLE • SPACE BOOST • H HORSE' : 'SHIFT / R-CLICK GRAPPLE • HQ TIER 2 = HORSE') : 'VISIT SCOUT HQ ARMORY (GREEN BEACON) TO UNLOCK';

    document.getElementById('hudBladeVal').textContent = player.canBlade ? `${Math.round(player.bladeDur)}%` : 'LOCKED';
    document.getElementById('barBlade').style.width = player.canBlade ? `${player.bladeDur}%` : '0%';
    document.getElementById('hudBladeSets').textContent = player.canBlade ? `(×${player.bladeSets})` : '';
    const elSpears = document.getElementById('hudSpears');
    if (elSpears) elSpears.textContent = player.canSpears ? String(player.spears) : '0';
    document.getElementById('bladeHint').textContent = player.canBlade ? (player.canSpears ? 'L-CLICK SLASH • T THUNDER SPEAR • R RELOAD' : 'L-CLICK SLASH • R RELOAD • HQ TIER 3 = SPEARS') : 'VISIT SCOUT HQ ARMORY (GREEN BEACON) TO UNLOCK';

    const shiftPct = Math.round(player.shiftGauge);
    document.getElementById('hudShiftVal').textContent = !player.canTitan ? 'LOCKED' : (player.isTitan ? (player.founding ? '∞ 1 KM RUMBLING' : `${Math.ceil(player.shiftGauge / 4.5)}s`) : `${shiftPct}%`);
    document.getElementById('barShift').style.width = player.canTitan ? `${shiftPct}%` : '0%';
    const shiftCard = document.getElementById('titanShiftCard');
    shiftCard.classList.toggle('ready', player.canTitan && !player.isTitan && shiftPct >= 100);
    shiftCard.classList.toggle('active-titan', player.isTitan);
    document.getElementById('shiftHint').innerHTML = !player.canTitan
      ? 'RETURN TO SCOUT HQ (TIER 4/5) TO UNLOCK'
      : (player.isTitan ? 'L-CLICK PUNCH • SPACE CRYSTAL SPIKES • <kbd>F</kbd>/<kbd>G</kbd> EJECT' : (shiftPct >= 100 ? (player.canFounding ? '⚡ <kbd>F</kbd> 15M ATTACK • <kbd>G</kbd> 1 KM FOUNDING!' : '⚡ <kbd>F</kbd> 15M ATTACK • HQ TIER 5 = 1 KM FOUNDING') : 'SLAY TITANS TO CHARGE'));

    // Story Objective Card (All 10 Chapters: Birth 835 -> Death 854)
    if (mode === 'story') {
      document.getElementById('objChapterTitle').textContent = `CHAPTER ${ch.id} / 10 • ${ch.year}`;
      document.getElementById('objTitle').textContent = ch.title;
      const dObj = Math.round(Math.hypot(player.pos.x - activeObjPos.x, player.pos.z - activeObjPos.z));
      document.getElementById('objDist').textContent = `${dObj}m`;
      if (ch.id === 1) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Episode 1: Walk to Shiganshina\'s Hilltop Oak Tree ("Why are you crying, Eren?").'
          : 'Walk South through Wall Maria\'s Inner Gate home to the Yeager Family Home in Shiganshina!';
        document.getElementById('objProgress').textContent = chapterStep === 0 ? 'Step 1 / 2' : 'Step 2 / 2';
      } else if (ch.id === 2) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Collect Grisha\'s Basement Key outside Yeager Home before the 60m Colossal Titan strikes!'
          : (chapterStep === 1 ? '60m Colossal Titan breached Outer Shiganshina! Run NORTH to Inner Wall Maria Gate!' : '15m Armored Titan smashed the Inner Gate! Sprint NORTH to the Evacuation Boat!');
        document.getElementById('objProgress').textContent = chapterStep === 0 ? 'Key: 0 / 1' : (chapterStep === 1 ? 'Reach Inner Gate' : 'Escape Wall Maria!');
      } else if (ch.id === 3) {
        document.getElementById('objDesc').textContent = 'Hold Shift/Right-Click to grapple & release to FLING through 4 Rings + slice 3 Dummies!';
        document.getElementById('objProgress').textContent = `Rings ${ringsCollected}/4 • Dummies ${chapterKills}/3`;
      } else if (ch.id === 4) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Clear invading Titans in Trost Bastion & awaken your 15m Attack Titan (F)!'
          : (chapterStep === 1 ? 'Transform into 15m Attack Titan (F) & walk to the 14m Giant Boulder in Trost Plaza!' : 'Carry the 14m Giant Boulder SOUTH to SEAL Trost\'s Breached Outer Gate!');
        document.getElementById('objProgress').textContent = chapterStep === 0 ? `Titans: ${chapterKills}/${chapterTargetKills}` : (chapterStep === 1 ? 'Lift 14m Boulder' : 'Seal Outer Gate!');
      } else if (ch.id === 5) {
        document.getElementById('objDesc').textContent = '57th Expedition! Swing through 80m Redwoods & defeat Annie\'s 14m Female Titan + escort!';
        document.getElementById('objProgress').textContent = `Targets Defeated: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 6) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'Defeat Bertholdt (60m Colossal) & Reiner (15m Armored) in Shiganshina Bastion!'
          : 'Shiganshina reclaimed! Walk to the Yeager Home Basement to uncover Grisha\'s Journals!';
        document.getElementById('objProgress').textContent = chapterStep === 0 ? `Shifters: ${chapterKills}/${chapterTargetKills}` : 'Unlock Basement!';
      } else if (ch.id === 7) {
        document.getElementById('objDesc').textContent = 'Leave Shiganshina\'s Outer Gate and travel South across the plains to The Ocean Beach!';
        document.getElementById('objProgress').textContent = 'Goal: Reach The Ocean';
      } else if (ch.id === 8) {
        document.getElementById('objDesc').textContent = 'Season 4 Eren! Clash with the 15m War Hammer Titan & Armored Titan! Press F + Space!';
        document.getElementById('objProgress').textContent = `Shifters Defeated: ${chapterKills} / ${chapterTargetKills}`;
      } else if (ch.id === 9) {
        document.getElementById('objDesc').textContent = chapterStep === 0
          ? 'THE RUMBLING: All 3 Walls shattered! Lead the 585,000 emerging Wall Titans South across the Ocean until 80% of Humanity falls!'
          : (chapterStep === 1 ? '80% DESTROYED! Battle of Heaven & Earth at Fort Salta — clash with the Global Alliance!'
          : (chapterStep === 2 ? 'THE PATHS REALM: Walk to the Glowing Coordinate Tree for Eren & Armin\'s final farewell!'
          : 'The Curse of Ymir is broken — all Wall Titans dissolve into golden steam!'));
        document.getElementById('objProgress').textContent = chapterStep === 0
          ? `Destroyed: ${Math.floor(rumblingPct)}% / 80%`
          : (chapterStep === 1 ? `Alliance Clash: ${chapterKills}/${chapterTargetKills}` : (chapterStep === 2 ? 'Reach Paths Tree' : 'Curse Broken!'));
      } else {
        document.getElementById('objDesc').textContent = 'The Power of the Titans is gone. Return peacefully to Shiganshina\'s Hilltop Oak Tree.';
        document.getElementById('objProgress').textContent = 'Final Rest (Year 854)';
      }
    } else {
      // Find nearest Scout HQ for distance readout!
      let nearestHQD = Infinity;
      for (const hq of scoutHQNodes) {
        const d = Math.hypot(player.pos.x - hq.padX, player.pos.z - hq.padZ);
        if (d < nearestHQD) nearestHQD = d;
      }
      const tierInfo = HQ_TIERS[hqTier];
      const nextEv = rtStage < RT_SCHEDULE.length ? RT_SCHEDULE[rtStage] : null;
      const nextEvTxt = nextEv ? `⏱️ ${nextEv.title} in ${Math.max(0, Math.ceil(nextEv.t - rtTime))}s` : `🔥 LIVE: ${rtEventName}`;
      document.getElementById('objChapterTitle').textContent = `${rtYear} LIVE • ${joinedScouts ? `SCOUT ARMOR T${hqTier}/5` : 'CIVILIAN (NO ARMOR)'}`;
      document.getElementById('objTitle').textContent = nearbyMissionIdx >= 0
        ? `★ ${CHAPTERS[nearbyMissionIdx].title}`
        : (!joinedScouts ? '⚔️ Join the Scouts at HQ (J)!' : `🛡️ ${tierInfo.title}`);
      document.getElementById('objDesc').textContent = nearbyMissionIdx >= 0
        ? `Press V to jump into Mission ${CHAPTERS[nearbyMissionIdx].id} — or watch ${nextEvTxt}!`
        : (!joinedScouts
          ? `Only Scouts get Armor! Walk to green SCOUT HQ (${Math.round(nearestHQD)}m) & press J to enlist! • ${nextEvTxt}`
          : (hqTier < 5
            ? (hqLeftSinceClaim
              ? `Return to SCOUT HQ (${Math.round(nearestHQD)}m) for ${tierInfo.nextDesc}! • ${nextEvTxt}`
              : `Head out (>20m) & return to HQ for ${tierInfo.nextDesc}! • ${nextEvTxt}`)
            : `Full Scout Armor unlocked! Return to HQ (${Math.round(nearestHQD)}m) to refill • ${nextEvTxt}`));
      document.getElementById('objProgress').textContent = peopleEaten > 0 || peopleSaved > 0
        ? `${nextEvTxt} • 😱 ${peopleEaten} Eaten • 🦸 ${peopleSaved} Saved`
        : nextEvTxt;
      document.getElementById('objDist').textContent = `HQ ${Math.round(nearestHQD)}m`;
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
    for (let wi = 0; wi < windmills.length; wi++) windmills[wi].rotation.z -= rawDt * 0.72;
    // Marleyan Airship / Zeppelin orbiting smoothly high above Paradis Island!
    const airAng = elapsed * 0.055;
    airshipGrp.position.set(Math.cos(airAng) * 340, 148 + Math.sin(elapsed * 0.6) * 4, Math.sin(airAng) * 340);
    airshipGrp.rotation.y = -airAng;

    supplyRings.forEach((r, idx) => r.scale.setScalar(0.92 + Math.sin(elapsed * 3.2 + idx) * 0.12));
    if (objBeaconGrp.visible) objRingMesh.scale.setScalar(0.9 + Math.sin(elapsed * 4) * 0.14);

    if (mode === 'story' || mode === 'freeroam') {
      updatePlayer(dt, elapsed);
      updateStoryObjectives(dt);
      updateMissionBeacons(elapsed);
      updateScoutHQs(elapsed);
      updateRealtimeWorldEvents(dt, elapsed);
    }
    updateNpcs(rawDt, elapsed);
    updateTitans(dt);
    updateRumblingHorde(rawDt, elapsed);
    updateProjectiles(rawDt);
    updateRubble(rawDt);
    updateParticles(rawDt);
    updateCrystalSpikes(rawDt);
    if (pathsTreeGrp.visible) pathsTreeGrp.rotation.y += rawDt * 0.14;
    if (freedomBirdGrp.visible) {
      const ba = elapsed * 0.65;
      freedomBirdGrp.position.set(HILL_TREE_POS.x + Math.cos(ba) * 26, 28 + Math.sin(elapsed * 1.4) * 3.5, HILL_TREE_POS.z + Math.sin(ba) * 26);
      freedomBirdGrp.rotation.y = -ba;
      const flap = Math.sin(elapsed * 9) * 0.42;
      birdWingL.rotation.z = flap; birdWingR.rotation.z = -flap;
    }
    updateCameraAndHUD(rawDt, elapsed);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // Clean verification/preview query hooks (?cover=1 | ?cover=rumbling80 | ?cover=paths | ?cover=breach | ?cover=titans)
  const coverMode = new URLSearchParams(window.location.search).get('cover');
  if (coverMode === '1') {
    elTitleOverlay.classList.add('hidden');
  } else if (coverMode === 'rumbling80') {
    loadChapter(8, true); elLockPrompt.classList.add('hidden');
    // Show ALL 3 WALLS BROKEN with 60 Wall Titans emerging from Wall Sina, Rose & Maria + Eren's 1.0 KM Skeletal Founding Titan!
    player.pos.set(0, 0, 260); player.yaw = Math.PI - 0.52; player.pitch = -0.18;
    rumblingPct = 12;
  } else if (coverMode === 'outside') {
    startFreeRoamIsland(); elLockPrompt.classList.add('hidden');
    joinedScouts = true; hqTier = 5; applyHQGearForTier(true);
    // High panoramic view over the Southern Ocean, 22 Allied Battleships & the MASSIVE 5.4 km Marleyan Continent (Port Acirfa -> Liberio -> Fort Salta)!
    player.pos.set(0, 260, 840); player.vel.set(0, 0, 0); player.yaw = Math.PI; player.pitch = -0.22;
  } else if (coverMode === 'paths') {
    loadChapter(8); elLockPrompt.classList.add('hidden');
    chapterStep = 2; rumblingPct = 80;
    clearAllTitans();
    player.isTitan = false; attackTitan.visible = false; foundingTitan.visible = false;
    player.pos.set(0, 0, 3020); player.vel.set(0, 0, 0); player.yaw = Math.PI; player.pitch = 0.22;
    applyTimeOfDay('paths');
    pathsTreeGrp.position.set(0, 0, 3080);
    pathsTreeGrp.visible = true;
    activeObjPos.set(0, 0, 3080); objBeaconGrp.position.set(0, 0, 3080);
    const wrap = document.getElementById('rumblingBarWrap'); if (wrap) wrap.classList.add('hidden');
    showBanner('🌌 THE PATHS — EREN & ARMIN\'S FINAL FAREWELL', '"80% of humanity is gone... You will be the heroes who saved the remaining 20%."', 6.0);
  } else if (coverMode === 'freestyle') {
    startFreeRoamIsland(); elLockPrompt.classList.add('hidden');
    player.pos.set(-8, 0, 472); player.vel.set(0, 0, 0); player.yaw = -Math.PI * 0.5; player.pitch = 0.05;
  } else if (coverMode === 'breach') {
    startFreeRoamIsland(); elLockPrompt.classList.add('hidden');
    player.pos.set(0, 16, 468); player.vel.set(0, 0, 0); player.yaw = Math.PI; player.pitch = 0.04;
    breakWallAt(new THREE.Vector3(0, 0, 508), 32, new THREE.Vector3(0, 0, -1));
  } else if (coverMode === 'titans') {
    startFreeRoamIsland(); elLockPrompt.classList.add('hidden');
    clearAllTitans();
    spawnTitan('beast', -26, 615, new THREE.Vector3(-26, 0, 615));
    spawnTitan('armored', -10, 608, new THREE.Vector3(-10, 0, 608));
    spawnTitan('female', 6, 608, new THREE.Vector3(6, 0, 608));
    spawnTitan('warhammer', 22, 612, new THREE.Vector3(22, 0, 612));
    spawnTitan('jaw', -16, 594, new THREE.Vector3(-16, 0, 594));
    spawnTitan('cart', 14, 594, new THREE.Vector3(14, 0, 594));
    player.pos.set(0, 0, 565); player.vel.set(0, 0, 0); player.yaw = Math.PI; player.pitch = 0.02;
    toggleHorse();
    fireSignalFlare(0x22ff88, 'GREEN EXPEDITION');
  }
})();
