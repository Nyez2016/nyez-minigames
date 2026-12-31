/* ==========================================================
   BISTRO BLITZ 3D — Three.js r149 Diner & Kitchen Rush Engine
   100% Offline · UMD window.THREE · Zero External Assets
   ========================================================== */

(() => {
  'use strict';

  const THREE = window.THREE;

  /* ==================== CONSTANTS & DEFINITIONS ==================== */
  const STORAGE_KEY = 'bistro_blitz_save_v1';

  const BURGER_RECIPES = [
    { id: 'plain',    name: 'Classic Single',  bun: true, patties: 1, cheese: false, lettuce: false, tomato: false, price: 8,  minDay: 1 },
    { id: 'classic',  name: 'Garden Single',   bun: true, patties: 1, cheese: false, lettuce: true,  tomato: false, price: 10, minDay: 1 },
    { id: 'cheese',   name: 'Cheeseburger',    bun: true, patties: 1, cheese: true,  lettuce: false, tomato: false, price: 11, minDay: 1 },
    { id: 'blt',      name: 'Fresh Bistro',    bun: true, patties: 1, cheese: false, lettuce: true,  tomato: true,  price: 12, minDay: 2 },
    { id: 'deluxe',   name: 'Deluxe Burger',   bun: true, patties: 1, cheese: true,  lettuce: true,  tomato: true,  price: 14, minDay: 2 },
    { id: 'double',   name: 'Double Cheese',   bun: true, patties: 2, cheese: true,  lettuce: false, tomato: false, price: 16, minDay: 2 },
    { id: 'dblDelux', name: 'Double Deluxe',   bun: true, patties: 2, cheese: true,  lettuce: true,  tomato: true,  price: 19, minDay: 3 }
  ];

  const FRIES_PRICE = 5;
  const SODA_PRICE = 4;

  const SHIFT_DAYS = [
    {
      day: 1,
      title: 'Day 1 · Lunch Rush',
      duration: 75,
      goal: 95,
      maxCustomers: 3,
      lateMaxCustomers: 4,
      spawnMin: 4.8,
      spawnMax: 6.4,
      patience: 34,
      friesChance: 0.48,
      sodaChance: 0.46,
      maxDayTier: 1
    },
    {
      day: 2,
      title: 'Day 2 · Dinner Madness',
      duration: 90,
      goal: 165,
      maxCustomers: 4,
      lateMaxCustomers: 4,
      spawnMin: 3.6,
      spawnMax: 5.1,
      patience: 28,
      friesChance: 0.62,
      sodaChance: 0.58,
      maxDayTier: 2
    },
    {
      day: 3,
      title: "Day 3 · Chef's Gauntlet",
      duration: 105,
      goal: 255,
      maxCustomers: 4,
      lateMaxCustomers: 4,
      spawnMin: 2.7,
      spawnMax: 4.0,
      patience: 24,
      friesChance: 0.72,
      sodaChance: 0.68,
      maxDayTier: 3
    }
  ];

  const UPGRADE_CATALOG = [
    {
      id: 'grill',
      name: '🔥 Turbo Sizzle Grill',
      maxLevel: 3,
      costs: [45, 85, 130],
      desc: (lvl) => `Patties cook ${Math.round((lvl + 1) * 20)}% faster and stay safe longer before burning.`
    },
    {
      id: 'prep',
      name: '🍟 Rapid Fryer & Prep',
      maxLevel: 3,
      costs: [40, 75, 115],
      desc: (lvl) => `Fries & sodas finish ${Math.round((lvl + 1) * 22)}% faster for nonstop combos.`
    },
    {
      id: 'autoDrink',
      name: '🥤 Auto-Pour Fountain',
      maxLevel: 2,
      costs: [55, 95],
      desc: (lvl) => lvl === 0
        ? 'Automatically pours empty soda cups for you!'
        : 'Auto-pours sodas 45% faster with extra fizz.'
    },
    {
      id: 'ambience',
      name: '✨ Bistro Ambience',
      maxLevel: 3,
      costs: [50, 90, 135],
      desc: (lvl) => `Customers have +${(lvl + 1) * 18}% patience and drop +$${(lvl + 1) * 2} bigger tips.`
    }
  ];

  const PATRONS = [
    { name: 'Maya',   skin: '#f4c29f', hair: '#3b2014', shirt: '#e65c4f', style: 'bun',    acc: 'glasses' },
    { name: 'Leo',    skin: '#d9996b', hair: '#1d1c22', shirt: '#2b93d1', style: 'cap',    acc: 'none' },
    { name: 'Nora',   skin: '#fce0c7', hair: '#c95b2a', shirt: '#3ca367', style: 'bob',    acc: 'earrings' },
    { name: 'Kenji',  skin: '#f2cba5', hair: '#232833', shirt: '#7d5ba6', style: 'spiky',  acc: 'headphones' },
    { name: 'Grammy', skin: '#f6d2b6', hair: '#dfe3e8', shirt: '#e8952e', style: 'curly',  acc: 'glasses' },
    { name: 'Andre',  skin: '#8f5938', hair: '#1c1715', shirt: '#d9487b', style: 'fade',   acc: 'chef' }
  ];

  /* ==================== PROCEDURAL WEB AUDIO SFX ==================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.2);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _ready() {
      if (this.muted) return false;
      if (!this.ctx) this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    playSizzle() {
      if (!this._ready() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.38);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.44);
    }

    playFryDrop() {
      if (!this._ready() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.linearRampToValueAtTime(1800, now + 0.25);
      filter.Q.value = 1.1;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.36);
    }

    playSodaFizz() {
      if (!this._ready() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3400, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.48);

      [0.05, 0.14, 0.24].forEach((offset, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420 + i * 140, now + offset);
        osc.frequency.exponentialRampToValueAtTime(860 + i * 160, now + offset + 0.07);
        g.gain.setValueAtTime(0.05, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.09);
      });
    }

    playDing(pitchScale = 1) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const freqs = [1174.66 * pitchScale, 2349.32 * pitchScale];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      });
    }

    playPlop(step = 0) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const base = 360 + Math.min(step, 7) * 52;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.08);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playServeItem() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.12, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.18);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.2);
      });
    }

    playKaChing() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 2600;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.14, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        src.connect(hp).connect(ng).connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.07);
      }
      [1318.5, 1975.5, 2637.0].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + 0.05 + idx * 0.025);
        gain.gain.setValueAtTime(0.11, now + 0.05 + idx * 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + 0.05 + idx * 0.025);
        osc.stop(now + 0.58);
      });
    }

    playComboChime(streak) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const semitoneBoost = Math.min(streak - 2, 6);
      const scaleMult = Math.pow(2, semitoneBoost / 12);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n * scaleMult, now + i * 0.055);
        gain.gain.setValueAtTime(0.12, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.24);
      });
    }

    playWarningTick() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }

    playBuzzer() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(105, now + 0.25);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playCustomerSigh() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(410, now);
      osc.frequency.exponentialRampToValueAtTime(185, now + 0.45);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(900, now);
        lp.frequency.linearRampToValueAtTime(420, now + 0.4);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.07, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        src.connect(lp).connect(ng).connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.45);
      }
    }

    playTrash() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    playFanfare() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        gain.gain.setValueAtTime(0.14, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.38);
      });
    }
  }

  /* ==================== 2D FLOATING POPUP TEXT CANVAS ==================== */
  class PopupCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.popups = [];
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    spawnPopup(pt, text, color = '#7df2a4', size = 20) {
      const p = pt || { x: this.w * 0.5, y: this.h * 0.42 };
      this.popups.push({
        x: Math.max(70, Math.min(this.w - 70, p.x + (Math.random() - 0.5) * 18)),
        y: Math.max(72, Math.min(this.h - 90, p.y - 8)),
        vy: -60,
        text,
        color,
        size,
        life: 0,
        maxLife: 1.15
      });
    }

    updateAndDraw(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          this.popups.splice(i, 1);
          continue;
        }
        const t = pop.life / pop.maxLife;
        pop.y += pop.vy * dt;
        pop.vy *= Math.pow(0.24, dt);

        const scale = t < 0.14 ? 0.6 + (t / 0.14) * 0.56 : (t < 0.28 ? 1.16 - ((t - 0.14) / 0.14) * 0.16 : 1);
        const alpha = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(pop.x, pop.y);
        ctx.scale(scale, scale);
        ctx.font = `900 ${pop.size}px 'Trebuchet MS', 'Segoe UI', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4.8;
        ctx.strokeStyle = '#351b10';
        ctx.strokeText(pop.text, 0, 0);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, 0, 0);
        ctx.restore();
      }
    }
  }

  /* ==================== PROCEDURAL CANVAS TEXTURES ==================== */
  function makeCheckeredTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const step = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const light = (x + y) % 2 === 0;
        ctx.fillStyle = light ? '#fbf0dc' : '#4e3124';
        ctx.fillRect(x * step, y * step, step, step);
        const grad = ctx.createLinearGradient(x * step, y * step, (x + 1) * step, (y + 1) * step);
        grad.addColorStop(0, light ? 'rgba(255,255,255,0.22)' : 'rgba(255,220,185,0.06)');
        grad.addColorStop(1, 'rgba(25,10,4,0.12)');
        ctx.fillStyle = grad;
        ctx.fillRect(x * step, y * step, step, step);
        ctx.strokeStyle = 'rgba(255,245,230,0.12)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * step + 1, y * step + 1, step - 2, step - 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 7);
    return tex;
  }

  function makeMintTileTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dcd4c4';
    ctx.fillRect(0, 0, 256, 256);
    const step = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const isMint = (x + y) % 2 === 0;
        const gx = x * step + 2;
        const gy = y * step + 2;
        const sz = step - 4;
        const grad = ctx.createLinearGradient(gx, gy, gx + sz, gy + sz);
        if (isMint) {
          grad.addColorStop(0, '#9bd7c7');
          grad.addColorStop(1, '#75bda9');
        } else {
          grad.addColorStop(0, '#fff7e6');
          grad.addColorStop(1, '#efe1c8');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(gx, gy, sz, sz);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(gx + 2, gy + 2, sz - 4, 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 3.2);
    return tex;
  }

  function makeButcherBlockTexture(baseHex = '#d69354', darkHex = '#ba7439') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const strips = 8;
    const h = 256 / strips;
    for (let i = 0; i < strips; i++) {
      const grad = ctx.createLinearGradient(0, i * h, 0, (i + 1) * h);
      grad.addColorStop(0, i % 2 === 0 ? baseHex : darkHex);
      grad.addColorStop(0.5, i % 2 === 0 ? '#e3a568' : baseHex);
      grad.addColorStop(1, i % 2 === 0 ? darkHex : '#a4612b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, i * h, 256, h);
      ctx.fillStyle = 'rgba(65, 28, 10, 0.18)';
      ctx.fillRect(0, i * h, 256, 2);
      // Warm wood grain streaks & vertical stave joints
      const jointX = (i * 79 + 34) % 230 + 12;
      ctx.fillStyle = 'rgba(72, 32, 12, 0.16)';
      ctx.fillRect(jointX, i * h, 2, h);
      for (let g = 0; g < 8; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(255, 238, 205, 0.12)' : 'rgba(92, 42, 16, 0.08)';
        ctx.fillRect((i * 47 + g * 43) % 256, i * h + 4 + (g % 5) * 5, 48, 1.5);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  function makeAwningTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    for (let i = 0; i < 8; i++) {
      const isRed = i % 2 === 0;
      const g = ctx.createLinearGradient(i * 32, 0, (i + 1) * 32, 0);
      if (isRed) {
        g.addColorStop(0, '#c83424');
        g.addColorStop(0.5, '#e84935');
        g.addColorStop(1, '#bd2f20');
      } else {
        g.addColorStop(0, '#f4e6cc');
        g.addColorStop(0.5, '#fffaf0');
        g.addColorStop(1, '#ecdcbe');
      }
      ctx.fillStyle = g;
      ctx.fillRect(i * 32, 0, 32, 128);
    }
    // Subtle woven canvas shading near bottom hem
    const hem = ctx.createLinearGradient(0, 92, 0, 128);
    hem.addColorStop(0, 'rgba(40, 12, 6, 0)');
    hem.addColorStop(1, 'rgba(40, 12, 6, 0.22)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, 92, 256, 36);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }

  function makeDinerSignTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 160);
    grad.addColorStop(0, '#3e1d12');
    grad.addColorStop(1, '#200e08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = '#ffcf48';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.strokeStyle = '#ff6b35';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 472, 120);

    // Warm marquee light dots along border
    ctx.fillStyle = '#fff5c2';
    for (let x = 28; x <= 484; x += 28) {
      ctx.beginPath(); ctx.arc(x, 14, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, 146, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.shadowColor = 'rgba(255, 185, 50, 0.65)';
    ctx.shadowBlur = 12;
    ctx.font = "900 54px 'Trebuchet MS', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd95e';
    ctx.fillText('BISTRO BLITZ', 256, 68);

    ctx.shadowBlur = 6;
    ctx.font = "800 22px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = '#ff9e70';
    ctx.fillText('★ BURGERS · FRIES · FIZZY COLA ★', 256, 118);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWindowSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#9bd8f7');
    g.addColorStop(0.45, '#ffe8ba');
    g.addColorStop(0.8, '#ffcf88');
    g.addColorStop(1, '#ffb76b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Warm radiant sun bloom
    const sunGrad = ctx.createRadialGradient(188, 66, 8, 188, 66, 95);
    sunGrad.addColorStop(0, '#ffffff');
    sunGrad.addColorStop(0.28, '#fff5c7');
    sunGrad.addColorStop(0.65, 'rgba(255, 224, 150, 0.42)');
    sunGrad.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Soft sunlit clouds
    ctx.fillStyle = 'rgba(255, 252, 242, 0.88)';
    [[54, 72, 24], [80, 64, 30], [108, 72, 22], [176, 124, 18], [198, 118, 22]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Warm sunlit retro buildings & trees outside
    ctx.fillStyle = '#e2a375';
    ctx.fillRect(0, 184, 56, 72);
    ctx.fillStyle = '#d48d61';
    ctx.fillRect(62, 166, 52, 90);
    ctx.fillStyle = '#e8b382';
    ctx.fillRect(120, 192, 60, 64);
    ctx.fillStyle = '#d9986a';
    ctx.fillRect(186, 172, 70, 84);

    // Sunlit warm treetops
    ctx.fillStyle = '#9ec474';
    [[44, 192, 24], [112, 196, 20], [174, 188, 26]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSearMarkTexture(baseColor, markColor, speckDark, speckLight, crossHatch = true, glowEmber = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    // Organic ground-beef mottled texture
    for (let i = 0; i < 420; i++) {
      const px = (i * 73) % 256;
      const py = (i * 137) % 256;
      const r = 2 + (i % 6);
      ctx.fillStyle = i % 3 === 0 ? speckLight : speckDark;
      ctx.globalAlpha = 0.24 + (i % 4) * 0.06;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Caramelized outer edge ring
    const edgeGrad = ctx.createRadialGradient(128, 128, 60, 128, 128, 128);
    edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
    edgeGrad.addColorStop(1, 'rgba(24, 8, 2, 0.36)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Crisp char-grill sear lines (criss-cross diamond grill marks!)
    ctx.strokeStyle = markColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 14;
    ctx.globalAlpha = 0.85;
    for (let i = -1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(14 + i * 54, 18);
      ctx.lineTo(74 + i * 54, 238);
      ctx.stroke();
    }
    if (crossHatch) {
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.58;
      for (let i = -1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(238, 18 + i * 56);
        ctx.lineTo(18, 86 + i * 56);
        ctx.stroke();
      }
    }
    if (glowEmber) {
      ctx.strokeStyle = '#ff5824';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.72;
      for (let i = 0; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(24 + i * 54, 24);
        ctx.lineTo(80 + i * 54, 232);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeTomatoSliceTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const cx = 128;
    const cy = 128;

    // Deep glossy crimson outer skin
    ctx.fillStyle = '#c81d1d';
    ctx.fillRect(0, 0, 256, 256);

    // Bright juicy flesh ring
    const flesh = ctx.createRadialGradient(cx, cy, 18, cx, cy, 118);
    flesh.addColorStop(0, '#ff7d6b');
    flesh.addColorStop(0.45, '#f03e36');
    flesh.addColorStop(0.88, '#d92626');
    flesh.addColorStop(1, '#a91414');
    ctx.fillStyle = flesh;
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fill();

    // 5 juicy seed chambers with golden tomato seeds
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(165, 22, 22, 0.58)';
      ctx.beginPath();
      ctx.ellipse(54, 0, 28, 19, 0, 0, Math.PI * 2);
      ctx.fill();

      // Seeds inside chamber
      ctx.fillStyle = '#ffe999';
      [[-10, -7], [2, -9], [14, -4], [-8, 7], [6, 8], [16, 4]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.ellipse(52 + sx, sy, 4.5, 2.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Star-shaped pale core
    ctx.fillStyle = 'rgba(255, 196, 182, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fill();

    // Juicy specular highlight arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 94, -2.4, -1.6);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeStripedStrawTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#e52b2b';
    for (let i = -2; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 32, 0);
      ctx.lineTo(i * 32 + 16, 0);
      ctx.lineTo(i * 32 + 144, 128);
      ctx.lineTo(i * 32 + 128, 128);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    return tex;
  }

  function makeFryCartonTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dc3528';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle retro vertical gold & crimson stripes
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e33b2d' : '#c6281c';
      ctx.fillRect(i * 32, 0, 32, 256);
    }
    // Classic golden band near rim & base
    ctx.fillStyle = '#ffd046';
    ctx.fillRect(0, 14, 256, 12);
    ctx.fillRect(0, 224, 256, 12);
    // Golden badge circles around faces
    for (let i = 0; i < 4; i++) {
      const cx = i * 64 + 32;
      ctx.fillStyle = '#ffd24c';
      ctx.beginPath();
      ctx.arc(cx, 128, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#991b12';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#d93526';
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, 129);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSunbeamTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0, 'rgba(255, 240, 185, 0.42)');
    vGrad.addColorStop(0.35, 'rgba(255, 226, 150, 0.20)');
    vGrad.addColorStop(0.75, 'rgba(255, 210, 125, 0.06)');
    vGrad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 128, 256);

    // Soft horizontal falloff so beam edges never look hard
    ctx.globalCompositeOperation = 'destination-in';
    const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
    hGrad.addColorStop(0, 'rgba(255,255,255,0)');
    hGrad.addColorStop(0.28, 'rgba(255,255,255,0.9)');
    hGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
    hGrad.addColorStop(0.72, 'rgba(255,255,255,0.9)');
    hGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 128, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeGlowHaloTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 248, 208, 0.85)');
    g.addColorStop(0.35, 'rgba(255, 214, 125, 0.36)');
    g.addColorStop(0.7, 'rgba(255, 180, 82, 0.09)');
    g.addColorStop(1, 'rgba(255, 165, 60, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSoftPuffTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.42, 'rgba(255, 248, 238, 0.52)');
    g.addColorStop(0.78, 'rgba(255, 242, 226, 0.14)');
    g.addColorStop(1, 'rgba(255, 242, 226, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeStarGeometry(outerR = 0.16, innerR = 0.072, depth = 0.05) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1 });
    geo.center();
    return geo;
  }

  /* ==================== MINI SVG HELPERS FOR ORDER BUBBLES ==================== */
  function svgMiniBurger(recipe) {
    return `
      <svg viewBox="0 0 42 36" width="24" height="21" aria-hidden="true">
        <path d="M6 14 C6 5 36 5 36 14 Z" fill="#f4a853" stroke="#351b10" stroke-width="2"/>
        ${recipe.tomato ? '<rect x="8" y="14" width="26" height="3.2" rx="1.5" fill="#e84848" stroke="#351b10" stroke-width="1"/>' : ''}
        ${recipe.lettuce ? '<path d="M6 17 Q11 20 16 17 Q21 20 26 17 Q31 20 36 17" fill="none" stroke="#38b853" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        ${recipe.cheese ? '<polygon points="7,19 35,19 29,24 13,23" fill="#ffd23f" stroke="#351b10" stroke-width="1.1"/>' : ''}
        <rect x="7" y="20" width="28" height="4.8" rx="2.4" fill="#6f3219" stroke="#351b10" stroke-width="1.5"/>
        ${recipe.patties >= 2 ? '<rect x="7" y="24.5" width="28" height="4.5" rx="2.2" fill="#5e2913" stroke="#351b10" stroke-width="1.5"/>' : ''}
        <path d="M7 29 L35 29 C35 33 7 33 7 29 Z" fill="#f4a853" stroke="#351b10" stroke-width="1.8"/>
      </svg>
    `;
  }

  function svgFriesIcon(size = 24) {
    return `
      <svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true">
        <rect x="11" y="7" width="4.5" height="17" rx="2" fill="#ffd046" stroke="#351b10" stroke-width="1.6" transform="rotate(-8 13 15)"/>
        <rect x="17" y="4" width="4.5" height="20" rx="2" fill="#ffe175" stroke="#351b10" stroke-width="1.6"/>
        <rect x="23" y="5" width="4.5" height="19" rx="2" fill="#ffd046" stroke="#351b10" stroke-width="1.6" transform="rotate(4 25 14)"/>
        <rect x="28" y="8" width="4.5" height="16" rx="2" fill="#f7b731" stroke="#351b10" stroke-width="1.6" transform="rotate(10 30 15)"/>
        <path d="M8 19 L36 19 L32 39 L12 39 Z" fill="#e34a36" stroke="#351b10" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="22" cy="29" r="4.5" fill="#ffd046" stroke="#351b10" stroke-width="1.4"/>
      </svg>
    `;
  }

  function svgSodaIcon(size = 24) {
    return `
      <svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true">
        <path d="M23 3 L26 14" stroke="#e63946" stroke-width="3" stroke-linecap="round"/>
        <path d="M11 14 L33 14 L30 39 L14 39 Z" fill="#eaf6ff" stroke="#351b10" stroke-width="2" stroke-linejoin="round"/>
        <rect x="13" y="18" width="18" height="20" rx="2" fill="#7c3e18"/>
        <circle cx="19" cy="24" r="2" fill="#fff" opacity="0.8"/>
        <circle cx="25" cy="29" r="1.6" fill="#fff" opacity="0.8"/>
        <rect x="9" y="11" width="26" height="4.5" rx="2.2" fill="#ffffff" stroke="#351b10" stroke-width="1.8"/>
      </svg>
    `;
  }

  /* ==================== PERSISTENT HIGH SCORES ==================== */
  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { bestCampaign: 0, bestEndless: 0, bestStreak: 0, daysCleared: 0 };
      const parsed = JSON.parse(raw);
      return {
        bestCampaign: Number(parsed.bestCampaign) || 0,
        bestEndless: Number(parsed.bestEndless) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        daysCleared: Number(parsed.daysCleared) || 0
      };
    } catch {
      return { bestCampaign: 0, bestEndless: 0, bestStreak: 0, daysCleared: 0 };
    }
  }

  function writeSave(save) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors in restricted offline contexts
    }
  }

  function computeChefRank(save) {
    if (save.daysCleared >= 3 && save.bestEndless >= 350) return 'Michelin Legend';
    if (save.daysCleared >= 3) return 'Executive Chef';
    if (save.daysCleared >= 2) return 'Sous Chef';
    if (save.daysCleared >= 1 || save.bestEndless >= 120) return 'Grill Master';
    return 'Line Cook';
  }

  /* ==================== THREE.JS 3D BISTRO SCENE ==================== */
  class BistroScene3D {
    constructor(container, onInteract, onHoverChange) {
      this.container = container;
      this.onInteract = onInteract;
      this.onHoverChange = onHoverChange;
      this.ready = false;

      this.time = 0;
      this.pointerNDC = new THREE.Vector2(0, 0);
      this.mouseParallax = { x: 0, y: 0, targetX: 0, targetY: 0 };
      this.camShake = 0;
      this.baseCamPos = new THREE.Vector3(0, 6.25, 9.45);
      this.camLookAt = new THREE.Vector3(0.0, 1.25, -0.45);

      this.raycaster = new THREE.Raycaster();
      this.interactables = [];
      this.hoveredTarget = null;

      // Scene registries
      this.grillVisuals = [];
      this.fryerVisuals = [];
      this.trayVisuals = [];
      this.sodaVisuals = [];
      this.ingredientBins = [];
      this.customerSlots3D = [null, null, null, null];
      this.departingCustomers = [];
      this.burgerLayers = [];
      this.particles3D = [];

      // Anchors for 2D projection
      this.seatPositions = [-3.9, -1.3, 1.3, 3.9].map((x) => new THREE.Vector3(x, 1.25, -2.35));

      this._initRenderer();
      if (!this.ready) return;

      this._initLighting();
      this._initSharedMaterials();
      this._buildEnvironment();
      this._buildGrillStation();
      this._buildAssemblyStation();
      this._buildFryerStation();
      this._buildSodaStation();
      this._buildCustomerHitboxes();
      this._bindPointer();
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    _initRenderer() {
      if (!THREE) return;
      try {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x52311f);
        this.scene.fog = new THREE.Fog(0x5a3622, 19, 34);

        this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 65);
        this.camera.position.copy(this.baseCamPos);
        this.camera.lookAt(this.camLookAt);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.16;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.appendChild(this.renderer.domElement);
        this.ready = true;
      } catch (err) {
        console.warn('WebGL renderer init failed:', err);
        this.ready = false;
      }
    }

    _initLighting() {
      // Warm sunlit sky-to-wood hemisphere bounce
      const hemi = new THREE.HemisphereLight(0xfff7e4, 0x945a36, 0.88);
      this.scene.add(hemi);

      // Golden afternoon directional sunlight casting soft shadows
      const sun = new THREE.DirectionalLight(0xffebc2, 1.15);
      sun.position.set(7.2, 12.2, 7.6);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 30;
      sun.shadow.camera.left = -10.5;
      sun.shadow.camera.right = 10.5;
      sun.shadow.camera.top = 8.5;
      sun.shadow.camera.bottom = -7.0;
      sun.shadow.bias = -0.0005;
      this.scene.add(sun);

      // Warm front-left bounce fill so food & counters glow
      const fill = new THREE.DirectionalLight(0xffdfb4, 0.36);
      fill.position.set(-6, 5.5, 8);
      this.scene.add(fill);

      // Subtle golden rim light from the sunlit diner windows so guests pop crisply
      const rim = new THREE.DirectionalLight(0xffdc96, 0.62);
      rim.position.set(-1.5, 5.4, -7.2);
      this.scene.add(rim);

      // Grill heat glow light (under-grate orange radiance)
      this.grillGlowLight = new THREE.PointLight(0xff5b1f, 1.25, 5.6);
      this.grillGlowLight.position.set(-4.05, 1.72, 1.85);
      this.scene.add(this.grillGlowLight);

      // Fryer warm golden heat lamp light
      const fryerLight = new THREE.PointLight(0xffbf3b, 0.78, 4.8);
      fryerLight.position.set(2.7, 2.45, 1.95);
      this.scene.add(fryerLight);
    }

    _initSharedMaterials() {
      this.texCheckered = makeCheckeredTexture();
      this.texMintTile = makeMintTileTexture();
      this.texButcher = makeButcherBlockTexture('#d99655', '#bd763a');
      this.texBoard = makeButcherBlockTexture('#e6ad69', '#ce904c');
      this.texAwning = makeAwningTexture();
      this.texSign = makeDinerSignTexture();
      this.texSky = makeWindowSkyTexture();
      this.texTomato = makeTomatoSliceTexture();
      this.texStraw = makeStripedStrawTexture();
      this.texFryCarton = makeFryCartonTexture();
      this.texSunbeam = makeSunbeamTexture();
      this.texGlowHalo = makeGlowHaloTexture();
      this.texSoftPuff = makeSoftPuffTexture();

      // Multi-stage procedural char-grill patty textures
      this.texPattyRaw = makeSearMarkTexture('#e8786d', '#c95c53', '#bf5047', '#f7a199', false, false);
      this.texPattySearing = makeSearMarkTexture('#ad5436', '#5c2614', '#7d341c', '#d47c5b', true, false);
      this.texPattyCooked = makeSearMarkTexture('#743218', '#2a0f05', '#4c1e0c', '#9c5230', true, false);
      this.texPattyBurning = makeSearMarkTexture('#4f1c0e', '#1a0703', '#2e0d05', '#78301a', true, true);
      this.texPattyBurnt = makeSearMarkTexture('#24201f', '#0d0b0b', '#141111', '#3b3534', true, false);

      this.matSteel = new THREE.MeshStandardMaterial({ color: 0xdce4eb, metalness: 0.68, roughness: 0.24 });
      this.matSteelDark = new THREE.MeshStandardMaterial({ color: 0x4c545c, metalness: 0.58, roughness: 0.36 });
      this.matChrome = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, metalness: 0.88, roughness: 0.12 });
      this.matBrass = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.78, roughness: 0.24 });
      this.matWoodDark = new THREE.MeshStandardMaterial({ color: 0x6f3c1e, roughness: 0.54 });
      this.matWoodShelf = new THREE.MeshStandardMaterial({ color: 0x9e5e32, roughness: 0.48 });
      this.matRedRetro = new THREE.MeshStandardMaterial({ color: 0xde3b2c, roughness: 0.26, metalness: 0.12 });
      this.matMustard = new THREE.MeshStandardMaterial({ color: 0xf5c427, roughness: 0.24, metalness: 0.05 });
      this.matCreamWall = new THREE.MeshStandardMaterial({ color: 0xfff0d6, roughness: 0.78 });
      this.matTileTeal = new THREE.MeshStandardMaterial({ color: 0x5ab8a8, roughness: 0.34, metalness: 0.06 });
      this.matTileMint = new THREE.MeshStandardMaterial({ map: this.texMintTile, roughness: 0.32, metalness: 0.05 });
      this.matPlate = new THREE.MeshStandardMaterial({ color: 0xfefdf9, roughness: 0.16, metalness: 0.06 });
      this.matGoldCoin = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0x7a4c00, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.18 });

      // Shared particle geometries
      this.geoSphereSmall = new THREE.SphereGeometry(0.11, 8, 7);
      this.geoConfetti = new THREE.BoxGeometry(0.15, 0.032, 0.095);
      this.geoCoin = new THREE.CylinderGeometry(0.12, 0.12, 0.036, 14);
      this.geoStar = makeStarGeometry(0.16, 0.072, 0.048);

      // Ambient steam / shimmer trackers
      this.sunbeams = [];
      this.pendantHalos = [];
      this.ambientSteamTimer = 0;
    }

    _registerInteract(mesh, meta, highlightObj) {
      mesh.userData.interact = meta;
      mesh.userData.highlightObj = highlightObj || mesh;
      this.interactables.push(mesh);
    }

    _buildSqueezeBottle(matBody, height = 0.62) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, height * 0.7, 16), matBody);
      body.position.y = height * 0.35;
      body.castShadow = true;
      g.add(body);

      // Subtle glossy shoulder + label ring
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matBody);
      shoulder.scale.set(1, 0.55, 1);
      shoulder.position.y = height * 0.7;
      g.add(shoulder);

      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.122, height * 0.22, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff8e8, roughness: 0.5 })
      );
      label.position.y = height * 0.38;
      g.add(label);

      const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.06, 12), matBody);
      capRing.position.y = height * 0.78;
      g.add(capRing);

      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 12), matBody);
      nozzle.position.y = height * 0.94;
      g.add(nozzle);

      return g;
    }

    _buildNapkinDispenser() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.2), this.matChrome);
      body.position.y = 0.17;
      body.castShadow = true;
      g.add(body);

      const napkinFace = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.24, 0.21),
        new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.75 })
      );
      napkinFace.position.y = 0.18;
      g.add(napkinFace);

      const topArch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 12), this.matChrome);
      topArch.rotation.z = Math.PI / 2;
      topArch.scale.set(1, 1, 0.55);
      topArch.position.y = 0.34;
      g.add(topArch);
      return g;
    }

    _buildBackWallShelf(x, y, z) {
      const shelfGroup = new THREE.Group();
      shelfGroup.position.set(x, y, z);

      // Warm wooden plank + stainless brackets
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 0.56), this.matWoodShelf);
      plank.castShadow = true;
      plank.receiveShadow = true;
      shelfGroup.add(plank);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.04, 0.04), this.matChrome);
      trim.position.set(0, 0, 0.29);
      shelfGroup.add(trim);

      [-0.9, 0.9].forEach((bx) => {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.42), this.matSteel);
        bracket.position.set(bx, -0.16, -0.04);
        shelfGroup.add(bracket);
      });

      // Stack of pastel & cream ceramic plates (left side of shelf)
      const plateColors = [0xfefcf6, 0x9adbc8, 0xf7b2a4, 0xffe494, 0xfefcf6, 0x9adbc8];
      plateColors.forEach((hex, idx) => {
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.29, 0.23, 0.055, 16),
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.18, metalness: 0.06 })
        );
        p.position.set(-0.68, 0.075 + idx * 0.052, 0.02);
        shelfGroup.add(p);
      });

      // Ceramic coffee mugs with handles (middle of shelf)
      const mugColors = [0x8cd3c0, 0xffd778, 0xf28b7d];
      mugColors.forEach((hex, idx) => {
        const mg = new THREE.Group();
        const mMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.22, metalness: 0.05 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.23, 14), mMat);
        cup.position.y = 0.115;
        mg.add(cup);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 6, 12, Math.PI), mMat);
        handle.rotation.z = -Math.PI / 2;
        handle.position.set(0.11, 0.115, 0);
        mg.add(handle);
        mg.position.set(-0.08 + idx * 0.28, 0.05, (idx % 2) * 0.08 - 0.04);
        mg.rotation.y = (idx - 1) * 0.4;
        shelfGroup.add(mg);
      });

      // Spice jars with brass lids (right side of shelf)
      const spiceColors = [0xc93b22, 0x4b8f38, 0xdba022];
      spiceColors.forEach((hex, idx) => {
        const jg = new THREE.Group();
        const jar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.075, 0.22, 10),
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25, metalness: 0.08 })
        );
        jar.position.y = 0.11;
        jg.add(jar);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.045, 10), this.matBrass);
        lid.position.y = 0.23;
        jg.add(lid);
        jg.position.set(0.76 + (idx - 1) * 0.17, 0.05, idx === 1 ? 0.08 : -0.06);
        shelfGroup.add(jg);
      });

      this.scene.add(shelfGroup);
    }

    _buildEnvironment() {
      // Glossy Checkered Diner Floor
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 26),
        new THREE.MeshStandardMaterial({ map: this.texCheckered, roughness: 0.42, metalness: 0.08 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -1.4, -2);
      floor.receiveShadow = true;
      this.scene.add(floor);

      // Back Diner Wall with Iconic Retro Mint-and-Cream Checkered Tiles
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 9.5, 0.4), this.matTileMint);
      backWall.position.set(0, 3.3, -5.8);
      backWall.receiveShadow = true;
      this.scene.add(backWall);

      // Upper warm cream plaster frieze band
      const upperBand = new THREE.Mesh(new THREE.BoxGeometry(26, 2.2, 0.44), this.matCreamWall);
      upperBand.position.set(0, 6.2, -5.78);
      this.scene.add(upperBand);

      // Lower Teal Tile Wainscoting + Wood Chair Rail + Brushed Chrome Strip
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(26, 3.0, 0.48), this.matTileTeal);
      wainscot.position.set(0, 0.1, -5.75);
      this.scene.add(wainscot);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.18, 0.56), this.matWoodDark);
      rail.position.set(0, 1.62, -5.7);
      this.scene.add(rail);

      const railChrome = new THREE.Mesh(new THREE.BoxGeometry(26, 0.05, 0.59), this.matChrome);
      railChrome.position.set(0, 1.72, -5.69);
      this.scene.add(railChrome);

      // Side Walls with warm cream & mint tile lower accent
      [-9.5, 9.5].forEach((x) => {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.5, 16), this.matCreamWall);
        sw.position.set(x, 3.3, -0.5);
        this.scene.add(sw);
        const swTile = new THREE.Mesh(new THREE.BoxGeometry(0.54, 3.4, 16), this.matTileMint);
        swTile.position.set(x, 0.4, -0.5);
        this.scene.add(swTile);
      });

      // Two Sunlit Diner Windows on Back Wall + Volumetric Golden Sunbeams!
      [-4.65, 4.65].forEach((wx, wIdx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(3.48, 2.58, 0.2), this.matChrome);
        frame.position.set(wx, 3.55, -5.52);
        this.scene.add(frame);

        const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.36, 0.22), this.matWoodDark);
        innerTrim.position.set(wx, 3.55, -5.5);
        this.scene.add(innerTrim);

        const pane = new THREE.Mesh(
          new THREE.PlaneGeometry(3.05, 2.15),
          new THREE.MeshBasicMaterial({ map: this.texSky })
        );
        pane.position.set(wx, 3.55, -5.38);
        this.scene.add(pane);

        // Window mullions
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.14), this.matChrome);
        vBar.position.set(wx, 3.55, -5.35);
        this.scene.add(vBar);
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 0.14), this.matChrome);
        hBar.position.set(wx, 3.55, -5.35);
        this.scene.add(hBar);

        // Classic retro venetian blind slats near top of window
        for (let b = 0; b < 4; b++) {
          const slat = new THREE.Mesh(
            new THREE.BoxGeometry(3.04, 0.045, 0.06),
            new THREE.MeshStandardMaterial({ color: 0xfdf5e6, roughness: 0.4 })
          );
          slat.position.set(wx, 4.46 - b * 0.11, -5.32);
          slat.rotation.x = 0.25;
          this.scene.add(slat);
        }

        // Volumetric Golden Sunlight Shafts streaming inward through the windows!
        const beamMat = new THREE.MeshBasicMaterial({
          map: this.texSunbeam,
          color: 0xffe29c,
          transparent: true,
          opacity: 0.44,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.6), beamMat);
        beam.position.set(wx + (wIdx === 0 ? 0.55 : -0.35), 2.25, -2.55);
        beam.rotation.x = -0.92;
        beam.rotation.z = wIdx === 0 ? -0.18 : 0.14;
        this.scene.add(beam);
        this.sunbeams.push({ mat: beamMat, baseOpacity: 0.44, phase: wIdx * 1.7 });

        // Crossed secondary shaft plane for volumetric depth from any angle
        const beam2 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 7.2), beamMat);
        beam2.position.set(wx + (wIdx === 0 ? 0.45 : -0.25), 2.35, -2.65);
        beam2.rotation.x = -0.88;
        beam2.rotation.y = wIdx === 0 ? 0.35 : -0.35;
        beam2.rotation.z = wIdx === 0 ? -0.15 : 0.12;
        this.scene.add(beam2);
      });

      // Retro BISTRO BLITZ Menu Sign between Windows
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 1.4, 0.18),
        [
          this.matWoodDark, this.matWoodDark, this.matWoodDark, this.matWoodDark,
          new THREE.MeshStandardMaterial({ map: this.texSign, emissive: 0x522a10, emissiveIntensity: 0.58, roughness: 0.32 }),
          this.matWoodDark
        ]
      );
      sign.position.set(0, 3.85, -5.45);
      this.scene.add(sign);

      // Wooden Back-Wall Shelves loaded with Stacked Ceramic Plates, Mugs & Spice Jars
      this._buildBackWallShelf(-1.35, 2.38, -5.32);
      this._buildBackWallShelf(1.35, 2.38, -5.32);

      // Brushed steel utensil crock with wooden spoons on right side of back rail
      const crock = new THREE.Group();
      crock.position.set(3.25, 1.72, -5.25);
      const crockCan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.36, 14), this.matSteel);
      crockCan.position.y = 0.18;
      crock.add(crockCan);
      [[-0.06, 0.2], [0.01, -0.05], [0.06, -0.24]].forEach(([ox, rot]) => {
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), this.matWoodShelf);
        handle.position.set(ox, 0.34, 0);
        handle.rotation.z = rot;
        crock.add(handle);
        const spoon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), this.matWoodShelf);
        spoon.scale.set(0.9, 1.35, 0.45);
        spoon.position.set(ox - Math.sin(rot) * 0.27, 0.58, 0);
        spoon.rotation.z = rot;
        crock.add(spoon);
      });
      this.scene.add(crock);

      // Rich Red-and-Cream Striped Diner Awning with 3D Scalloped Edge!
      const awningGroup = new THREE.Group();
      const awningSlope = new THREE.Mesh(
        new THREE.BoxGeometry(15.2, 0.14, 2.0),
        new THREE.MeshStandardMaterial({ map: this.texAwning, roughness: 0.65 })
      );
      awningSlope.rotation.x = 0.44;
      awningSlope.position.set(0, 4.62, -1.7);
      awningSlope.castShadow = true;
      awningGroup.add(awningSlope);

      const valance = new THREE.Mesh(
        new THREE.BoxGeometry(15.2, 0.34, 0.1),
        new THREE.MeshStandardMaterial({ map: this.texAwning, roughness: 0.65 })
      );
      valance.position.set(0, 4.08, -0.78);
      awningGroup.add(valance);

      // 3D Alternating Red & Cream Scalloped Tabs along Valance Bottom
      const tabGeo = new THREE.CylinderGeometry(0.235, 0.235, 0.11, 12, 1, false, 0, Math.PI);
      const tabCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff6e4, roughness: 0.62 });
      const tabRedMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.58 });
      const tabCount = 32;
      for (let i = 0; i < tabCount; i++) {
        const tx = -7.36 + i * (14.72 / (tabCount - 1));
        const tab = new THREE.Mesh(tabGeo, i % 2 === 0 ? tabRedMat : tabCreamMat);
        tab.rotation.x = Math.PI / 2;
        tab.rotation.z = Math.PI;
        tab.position.set(tx, 3.91, -0.78);
        awningGroup.add(tab);
      }
      this.scene.add(awningGroup);

      // 4 Vintage Brass-Chain Frosted Glass Pendant Lamps with Warm Golden Light Cones & Halos!
      this.pendantLights = [];
      const coneMatShared = new THREE.MeshBasicMaterial({
        map: this.texSunbeam,
        color: 0xffd782,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      [-3.9, -1.3, 1.3, 3.9].forEach((lx, idx) => {
        const g = new THREE.Group();

        // Brass hanging rod / chain
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 8), this.matBrass);
        rod.position.y = 4.6;
        g.add(rod);

        // Antique brass crown cap
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.14, 14), this.matBrass);
        cap.position.y = 3.74;
        g.add(cap);

        // Warm glowing frosted milk-glass diner globe shade (matches cover art!)
        const globeUpper = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
          new THREE.MeshStandardMaterial({
            color: 0xfff4d6,
            emissive: 0xffc966,
            emissiveIntensity: 1.35,
            roughness: 0.28
          })
        );
        globeUpper.scale.set(1, 0.62, 1);
        globeUpper.position.y = 3.55;
        g.add(globeUpper);

        const globeLower = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
          new THREE.MeshStandardMaterial({
            color: 0xfff8e6,
            emissive: 0xffd782,
            emissiveIntensity: 1.6,
            roughness: 0.22
          })
        );
        globeLower.scale.set(1, 0.52, 1);
        globeLower.position.y = 3.55;
        g.add(globeLower);

        // Warm volumetric golden light cone underneath each pendant
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.35, 18, 1, true), coneMatShared);
        cone.position.y = 2.28;
        g.add(cone);

        // Soft glowing volumetric halo sprite around each pendant globe
        const haloMat = new THREE.SpriteMaterial({
          map: this.texGlowHalo,
          color: 0xffd888,
          transparent: true,
          opacity: 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const halo = new THREE.Sprite(haloMat);
        halo.scale.set(1.9, 1.9, 1);
        halo.position.y = 3.5;
        g.add(halo);
        this.pendantHalos.push({ mat: haloMat, phase: idx * 1.1 });

        g.position.set(lx, 0.0, -1.15);
        this.scene.add(g);
        this.pendantLights.push(g);
      });

      // Warm overhead point lights for rich golden counter pools
      [-2.6, 2.6].forEach((lx) => {
        const pt = new THREE.PointLight(0xffcf7a, 0.92, 12);
        pt.position.set(lx, 3.4, -1.2);
        this.scene.add(pt);
      });

      // Customer Service Counter (Retro Teal/Wood base + Glossy Butcher-Block Top + Brushed Chrome Speed-Stripes)
      const serviceBase = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.4, 1.25), this.matWoodDark);
      serviceBase.position.set(0, -0.18, -1.55);
      serviceBase.receiveShadow = true;
      serviceBase.castShadow = true;
      this.scene.add(serviceBase);

      // Retro seafoam diner front inlay panel
      const serviceFrontPanel = new THREE.Mesh(new THREE.BoxGeometry(13.26, 1.45, 0.08), this.matTileTeal);
      serviceFrontPanel.position.set(0, 0.12, -0.92);
      this.scene.add(serviceFrontPanel);

      // Glossy warm butcher-block top
      const serviceTop = new THREE.Mesh(
        new THREE.BoxGeometry(13.6, 0.24, 1.62),
        new THREE.MeshStandardMaterial({ map: this.texButcher, roughness: 0.26, metalness: 0.08 })
      );
      serviceTop.position.set(0, 1.1, -1.55);
      serviceTop.receiveShadow = true;
      serviceTop.castShadow = true;
      this.scene.add(serviceTop);

      // Double brushed chrome bullnose trim stripes
      [1.16, 1.04].forEach((ty) => {
        const serviceTrim = new THREE.Mesh(new THREE.BoxGeometry(13.66, 0.045, 0.07), this.matChrome);
        serviceTrim.position.set(0, ty, -0.74);
        this.scene.add(serviceTrim);
      });

      // Classic Diner Countertop Props on Service Counter (safely outside customer rings!)
      // Left cluster: Ketchup, Mustard & Chrome Napkin Dispenser
      const ketchupL = this._buildSqueezeBottle(this.matRedRetro, 0.62);
      ketchupL.position.set(-5.75, 1.22, -1.38);
      this.scene.add(ketchupL);

      const mustardL = this._buildSqueezeBottle(this.matMustard, 0.6);
      mustardL.position.set(-5.42, 1.22, -1.52);
      this.scene.add(mustardL);

      const napkinsL = this._buildNapkinDispenser();
      napkinsL.position.set(-6.15, 1.22, -1.45);
      napkinsL.rotation.y = 0.25;
      this.scene.add(napkinsL);

      // Right cluster: Ketchup, Mustard & Salt/Pepper Shakers
      const ketchupR = this._buildSqueezeBottle(this.matRedRetro, 0.62);
      ketchupR.position.set(5.55, 1.22, -1.42);
      this.scene.add(ketchupR);

      const mustardR = this._buildSqueezeBottle(this.matMustard, 0.6);
      mustardR.position.set(5.88, 1.22, -1.54);
      this.scene.add(mustardR);

      // Little glass Salt & Pepper shakers between seats
      [-2.6, 0.0, 2.6].forEach((sx) => {
        [-0.1, 0.1].forEach((ox, k) => {
          const sg = new THREE.Group();
          const jar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.062, 0.16, 10),
            new THREE.MeshStandardMaterial({ color: k === 0 ? 0xffffff : 0x3b2c26, roughness: 0.22, metalness: 0.08 })
          );
          jar.position.y = 0.08;
          sg.add(jar);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), this.matChrome);
          cap.position.y = 0.155;
          sg.add(cap);
          sg.position.set(sx + ox, 1.22, -1.62 + k * 0.07);
          this.scene.add(sg);
        });
      });

      // 4 Retro Diner Stools behind service counter
      this.seatPositions.forEach((pos) => {
        const stool = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.65, 12), this.matChrome);
        post.position.y = -0.58;
        stool.add(post);

        const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 18), this.matChrome);
        footRing.rotation.x = Math.PI / 2;
        footRing.position.y = -0.78;
        stool.add(footRing);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.12, 16), this.matChrome);
        base.position.y = -1.34;
        stool.add(base);

        const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 18), this.matRedRetro);
        cushion.position.y = 0.28;
        stool.add(cushion);

        const chromeBand = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.022, 8, 22), this.matChrome);
        chromeBand.rotation.x = Math.PI / 2;
        chromeBand.position.y = 0.22;
        stool.add(chromeBand);

        stool.position.set(pos.x, 0, pos.z - 0.12);
        this.scene.add(stool);
      });

      // Chef's Front Kitchen Prep Counter (Brushed Stainless & Glossy Butcher-Block Rim)
      const prepBase = new THREE.Mesh(new THREE.BoxGeometry(12.8, 2.35, 3.05), this.matSteelDark);
      prepBase.position.set(0.1, -0.22, 2.05);
      prepBase.receiveShadow = true;
      this.scene.add(prepBase);

      const prepTop = new THREE.Mesh(
        new THREE.BoxGeometry(13.0, 0.16, 3.22),
        new THREE.MeshStandardMaterial({ color: 0xeaf0f5, metalness: 0.62, roughness: 0.24 })
      );
      prepTop.position.set(0.1, 1.0, 2.05);
      prepTop.receiveShadow = true;
      this.scene.add(prepTop);

      // Warm glossy butcher-block accent lip + chrome strip on front of chef counter
      const prepLip = new THREE.Mesh(
        new THREE.BoxGeometry(13.05, 0.18, 0.22),
        new THREE.MeshStandardMaterial({ map: this.texButcher, roughness: 0.28, metalness: 0.06 })
      );
      prepLip.position.set(0.1, 1.0, 3.68);
      this.scene.add(prepLip);

      const prepChromeLip = new THREE.Mesh(new THREE.BoxGeometry(13.08, 0.045, 0.05), this.matChrome);
      prepChromeLip.position.set(0.1, 1.08, 3.79);
      this.scene.add(prepChromeLip);

      // Extra Ketchup & Mustard squeeze bottles perched at far left of chef prep counter
      const prepKetchup = this._buildSqueezeBottle(this.matRedRetro, 0.52);
      prepKetchup.position.set(-5.95, 1.08, 2.15);
      this.scene.add(prepKetchup);

      const prepMustard = this._buildSqueezeBottle(this.matMustard, 0.5);
      prepMustard.position.set(-5.92, 1.08, 2.52);
      this.scene.add(prepMustard);
    }

    /* ---------- STATION 1: 3D SIZZLE GRILL + GLOWING EXHAUST HOOD ---------- */
    _buildGrillStation() {
      const gx = -4.05;
      const gz = 1.9;
      const grillGroup = new THREE.Group();
      grillGroup.position.set(gx, 1.08, gz);
      this.scene.add(grillGroup);

      // Brushed charcoal steel & stainless grill body
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(3.25, 0.28, 2.25),
        new THREE.MeshStandardMaterial({ color: 0x3b3635, metalness: 0.62, roughness: 0.34 })
      );
      body.position.y = 0.14;
      body.castShadow = true;
      body.receiveShadow = true;
      grillGroup.add(body);

      const frontStainless = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.24, 0.06), this.matSteel);
      frontStainless.position.set(0, 0.14, 1.12);
      grillGroup.add(frontStainless);

      // Tall stainless back splash lip
      const splash = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.44, 0.14), this.matSteel);
      splash.position.set(0, 0.38, -1.06);
      grillGroup.add(splash);

      // Glowing Stainless Steel Exhaust Hood hovering above left-rear of grill (never blocks Seat 1!)
      const hoodGroup = new THREE.Group();
      hoodGroup.position.set(-0.65, 2.75, -0.58);
      grillGroup.add(hoodGroup);

      // Tapered stainless canopy
      const hoodCanopy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.75, 0.88, 4),
        new THREE.MeshStandardMaterial({ color: 0xdce4ec, metalness: 0.78, roughness: 0.22 })
      );
      hoodCanopy.rotation.y = Math.PI / 4;
      hoodCanopy.scale.set(1.22, 1, 0.76);
      hoodCanopy.position.y = 0.44;
      hoodGroup.add(hoodCanopy);

      // Stainless vertical flue duct rising to ceiling
      const hoodDuct = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 2.1, 0.92),
        new THREE.MeshStandardMaterial({ color: 0xcbd5df, metalness: 0.74, roughness: 0.26 })
      );
      hoodDuct.position.y = 1.85;
      hoodGroup.add(hoodDuct);

      // Brushed chrome lower rim lip
      const hoodRim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.1, 1.84), this.matChrome);
      hoodRim.position.y = 0.02;
      hoodGroup.add(hoodRim);

      // Slatted under-hood baffle vents
      for (let b = -4; b <= 4; b++) {
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.48), this.matSteelDark);
        baffle.position.set(b * 0.28, 0.06, -0.02);
        baffle.rotation.z = 0.24;
        hoodGroup.add(baffle);
      }

      // Warm amber under-hood work light strip & glow reflection
      this.hoodGlowMat = new THREE.MeshStandardMaterial({
        color: 0xffe4a8,
        emissive: 0xff9f38,
        emissiveIntensity: 1.5
      });
      const hoodLightBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.16), this.hoodGlowMat);
      hoodLightBar.position.set(0, -0.02, 0.56);
      hoodGroup.add(hoodLightBar);

      // Soft translucent golden glow halo under the exhaust hood
      const hoodHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.texGlowHalo,
        color: 0xffa84a,
        transparent: true,
        opacity: 0.46,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      hoodHalo.scale.set(3.4, 1.7, 1);
      hoodHalo.position.set(0, -0.25, 0.15);
      hoodGroup.add(hoodHalo);

      // Glowing orange-red ember coal bed
      const emberBed = new THREE.Mesh(
        new THREE.BoxGeometry(2.96, 0.06, 1.86),
        new THREE.MeshStandardMaterial({ color: 0x331208, emissive: 0xb82e0a, emissiveIntensity: 0.88 })
      );
      emberBed.position.y = 0.26;
      grillGroup.add(emberBed);

      this.grillCoils = [];
      for (let i = 0; i < 4; i++) {
        const coilMat = new THREE.MeshStandardMaterial({
          color: 0xff6e2b,
          emissive: 0xff4512,
          emissiveIntensity: 1.75,
          roughness: 0.3
        });
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.86, 10), coilMat);
        coil.rotation.z = Math.PI / 2;
        coil.position.set(0, 0.29, -0.68 + i * 0.45);
        grillGroup.add(coil);
        this.grillCoils.push(coilMat);
      }

      // Dark cast-iron grill grate bars
      const grateMat = new THREE.MeshStandardMaterial({ color: 0x262424, metalness: 0.72, roughness: 0.38 });
      for (let i = 0; i < 11; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, 1.92), grateMat);
        bar.position.set(-1.35 + i * 0.27, 0.35, 0);
        grillGroup.add(bar);
      }

      // Front retro red control knobs with chrome bezels
      [-0.85, 0, 0.85].forEach((kx) => {
        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.04, 14), this.matChrome);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(kx, 0.14, 1.14);
        grillGroup.add(bezel);
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.09, 14), this.matRedRetro);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(kx, 0.14, 1.18);
        grillGroup.add(knob);
      });

      // 3 Interactive Grill Patty Slots
      const slotOffsets = [-0.95, 0, 0.95];
      slotOffsets.forEach((sx, idx) => {
        const slotGroup = new THREE.Group();
        slotGroup.position.set(sx, 0.38, 0.02);
        grillGroup.add(slotGroup);

        // Subtle base guide ring (glows green/red/hover)
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xffe0a8,
          emissive: 0xffe0a8,
          emissiveIntensity: 0.15,
          transparent: true,
          opacity: 0.35
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.036, 8, 22), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.02;
        slotGroup.add(ring);

        // Plump hand-formed 3D Patty group (cylinder core + rounded bevel rim)
        const pattyMat = new THREE.MeshStandardMaterial({
          map: this.texPattyRaw,
          roughness: 0.44,
          metalness: 0.04,
          emissive: 0x000000,
          emissiveIntensity: 0
        });
        const patty = new THREE.Group();
        const pattyCore = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.16, 22), pattyMat);
        pattyCore.castShadow = true;
        patty.add(pattyCore);
        const pattyRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 10, 22), pattyMat);
        pattyRim.rotation.x = Math.PI / 2;
        pattyRim.castShadow = true;
        patty.add(pattyRim);
        patty.position.y = 0.095;
        patty.visible = false;
        slotGroup.add(patty);

        // Generous clickable hitbox
        const hit = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46, 0.46, 0.45, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.y = 0.2;
        slotGroup.add(hit);

        this._registerInteract(hit, { kind: 'grill', index: idx }, slotGroup);

        this.grillVisuals.push({
          group: slotGroup,
          patty,
          pattyMat,
          ring,
          ringMat,
          worldPos: new THREE.Vector3(gx + sx, 1.58, gz + 0.02),
          dropBounce: 0,
          state: 'empty'
        });
      });
    }

    /* ---------- STATION 2: 3D BURGER ASSEMBLY BOARD ---------- */
    _buildAssemblyStation() {
      const ax = -0.35;
      const az = 1.85;
      const group = new THREE.Group();
      group.position.set(ax, 1.08, az);
      this.scene.add(group);

      // Wooden Butcher Cutting Board
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.45, 0.14, 1.75),
        new THREE.MeshStandardMaterial({ map: this.texBoard, roughness: 0.52 })
      );
      board.position.set(0, 0.07, -0.15);
      board.castShadow = true;
      board.receiveShadow = true;
      group.add(board);

      // White Ceramic Plate
      const plateGroup = new THREE.Group();
      plateGroup.position.set(0, 0.16, -0.15);
      group.add(plateGroup);

      const plateDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.08, 24), this.matPlate);
      plateDisc.castShadow = true;
      plateDisc.receiveShadow = true;
      plateGroup.add(plateDisc);

      const plateRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.04, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.25 })
      );
      plateRim.rotation.x = Math.PI / 2;
      plateRim.position.y = 0.04;
      plateGroup.add(plateRim);

      // Match / Selection Glow Ring around Plate
      this.plateGlowMat = new THREE.MeshStandardMaterial({
        color: 0xffcf48,
        emissive: 0xffcf48,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0
      });
      this.plateGlowRing = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.055, 8, 30), this.plateGlowMat);
      this.plateGlowRing.rotation.x = Math.PI / 2;
      this.plateGlowRing.position.y = 0.05;
      plateGroup.add(this.plateGlowRing);

      // Container for physical 3D burger stack layers
      this.burgerStackGroup = new THREE.Group();
      this.burgerStackGroup.position.y = 0.05;
      plateGroup.add(this.burgerStackGroup);

      // Clickable plate hitbox
      const plateHit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 1.0, 14),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      plateHit.position.y = 0.48;
      plateGroup.add(plateHit);
      this._registerInteract(plateHit, { kind: 'assembly' }, plateGroup);

      this.assemblyWorldPos = new THREE.Vector3(ax, 1.45, az - 0.15);
      this.assemblyPlateGroup = plateGroup;

      // Clickable 3D Ingredient Bins along front of board + Trash Bin
      const bins = [
        { ing: 'bun',     x: -1.35, color: 0xf4a853, label: 'Bun (B)' },
        { ing: 'cheese',  x: -0.68, color: 0xffd43b, label: 'Cheese (C)' },
        { ing: 'lettuce', x: 0.0,   color: 0x45c458, label: 'Lettuce (L)' },
        { ing: 'tomato',  x: 0.68,  color: 0xe64545, label: 'Tomato (T)' },
        { ing: 'trash',   x: 1.38,  color: 0x869099, label: 'Clear / Trash (X)' }
      ];

      bins.forEach((b) => {
        const binGroup = new THREE.Group();
        binGroup.position.set(b.x, 0.02, 1.12);
        group.add(binGroup);

        if (b.ing === 'trash') {
          const can = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.42, 14), this.matSteelDark);
          can.position.y = 0.21;
          can.castShadow = true;
          binGroup.add(can);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 16), this.matChrome);
          rim.rotation.x = Math.PI / 2;
          rim.position.y = 0.42;
          binGroup.add(rim);
          const redStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.215, 0.08, 14), this.matRedRetro);
          redStripe.position.y = 0.26;
          binGroup.add(redStripe);
        } else {
          // Stainless hotel pan
          const pan = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.54), this.matSteel);
          pan.position.y = 0.1;
          pan.castShadow = true;
          binGroup.add(pan);

          const propGroup = new THREE.Group();
          propGroup.position.y = 0.21;
          binGroup.add(propGroup);

          if (b.ing === 'bun') {
            const dome = new THREE.Mesh(
              new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
              new THREE.MeshStandardMaterial({ color: 0xe89438, roughness: 0.28, metalness: 0.04 })
            );
            dome.scale.set(1, 0.85, 1);
            propGroup.add(dome);
            const seedMat = new THREE.MeshStandardMaterial({ color: 0xfff5dc, roughness: 0.35 });
            const seedGeo = new THREE.SphereGeometry(0.018, 5, 4);
            [[0, 0.19, 0], [0.09, 0.16, 0.07], [-0.09, 0.16, 0.06], [0.07, 0.16, -0.09], [-0.08, 0.16, -0.07]].forEach(([sx, sy, sz]) => {
              const sd = new THREE.Mesh(seedGeo, seedMat);
              sd.position.set(sx, sy, sz);
              sd.scale.set(1.4, 0.5, 0.85);
              propGroup.add(sd);
            });
          } else if (b.ing === 'cheese') {
            for (let k = 0; k < 3; k++) {
              const sl = new THREE.Mesh(
                new THREE.BoxGeometry(0.36, 0.032, 0.36),
                new THREE.MeshStandardMaterial({ color: 0xffc424, roughness: 0.22, metalness: 0.04 })
              );
              sl.position.y = k * 0.038;
              sl.rotation.y = k * 0.32;
              propGroup.add(sl);
            }
          } else if (b.ing === 'lettuce') {
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2;
              const leaf = new THREE.Mesh(
                new THREE.SphereGeometry(0.13, 8, 6),
                new THREE.MeshStandardMaterial({ color: k % 2 === 0 ? 0x4fd948 : 0x70e85a, roughness: 0.48 })
              );
              leaf.scale.set(1.25, 0.38, 1.05);
              leaf.position.set(Math.cos(ang) * 0.11, 0.045 + (k % 2) * 0.02, Math.sin(ang) * 0.11);
              leaf.rotation.set(0.25, ang, 0.2);
              propGroup.add(leaf);
            }
          } else if (b.ing === 'tomato') {
            const tomTopMat = new THREE.MeshStandardMaterial({ map: this.texTomato, roughness: 0.16, metalness: 0.04 });
            const tomSideMat = new THREE.MeshStandardMaterial({ color: 0xd92424, roughness: 0.2 });
            [-0.1, 0.1].forEach((ox, k) => {
              const tom = new THREE.Mesh(
                new THREE.CylinderGeometry(0.145, 0.145, 0.05, 16),
                [tomSideMat, tomTopMat, tomTopMat]
              );
              tom.position.set(ox, 0.03 + k * 0.042, (k - 0.5) * 0.06);
              propGroup.add(tom);
            });
          }
        }

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.52, 0.62),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.y = 0.24;
        binGroup.add(hit);

        this._registerInteract(
          hit,
          b.ing === 'trash' ? { kind: 'trash' } : { kind: 'ingredient', ing: b.ing },
          binGroup
        );
        this.ingredientBins.push({ group: binGroup, baseY: 0.02, ing: b.ing });
      });
    }

    _createBurgerLayerMesh(type, hasToppings = false) {
      const g = new THREE.Group();
      if (type === 'bottom-bun') {
        // Warm golden toasted brioche heel with rounded crust & pale toasted cut top
        const crustMat = new THREE.MeshStandardMaterial({ color: 0xe69742, roughness: 0.36, metalness: 0.03 });
        const toastedMat = new THREE.MeshStandardMaterial({ color: 0xf7cf8a, roughness: 0.58 });
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.47, 0.42, 0.15, 24),
          [crustMat, toastedMat, crustMat]
        );
        base.position.y = 0.075;
        base.castShadow = true;
        g.add(base);
        const cushionRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 22), crustMat);
        cushionRim.rotation.x = Math.PI / 2;
        cushionRim.position.y = 0.065;
        g.add(cushionRim);
        return { group: g, height: 0.15 };
      }
      if (type === 'patty') {
        // Plump juicy seared beef patty with rounded bevel edge & procedural char-grill marks
        const pattyMat = new THREE.MeshStandardMaterial({
          map: this.texPattyCooked,
          roughness: 0.36,
          metalness: 0.05
        });
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.46, 0.18, 24), pattyMat);
        core.position.y = 0.09;
        core.castShadow = true;
        g.add(core);
        const bevel = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.082, 10, 24), pattyMat);
        bevel.rotation.x = Math.PI / 2;
        bevel.position.y = 0.09;
        bevel.castShadow = true;
        g.add(bevel);
        return { group: g, height: 0.17 };
      }
      if (type === 'cheese') {
        // Glossy melted cheddar slice with 4 drooping draped melted corners!
        const cheddarMat = new THREE.MeshStandardMaterial({
          color: 0xffba1c,
          emissive: 0x3b1e00,
          emissiveIntensity: 0.12,
          roughness: 0.18,
          metalness: 0.04
        });
        const main = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.76), cheddarMat);
        main.position.y = 0.025;
        main.rotation.y = 0.42;
        main.castShadow = true;
        g.add(main);

        // 4 Melted drooping corner flaps overhanging the patty
        const flapGeo = new THREE.ConeGeometry(0.19, 0.24, 4);
        for (let i = 0; i < 4; i++) {
          const ang = 0.42 + (i * Math.PI) / 2 + Math.PI / 4;
          const flap = new THREE.Mesh(flapGeo, cheddarMat);
          flap.position.set(Math.cos(ang) * 0.46, -0.055, Math.sin(ang) * 0.46);
          flap.rotation.x = Math.PI;
          flap.rotation.y = -ang;
          flap.rotation.z = 0.22;
          flap.scale.set(1.15, 1.0, 0.35);
          g.add(flap);
        }
        return { group: g, height: 0.052 };
      }
      if (type === 'lettuce') {
        // Multi-lobed crisp bright-green ruffled lettuce leaves peeking around the perimeter
        const leafMatA = new THREE.MeshStandardMaterial({ color: 0x4cd647, roughness: 0.42, metalness: 0.03 });
        const leafMatB = new THREE.MeshStandardMaterial({ color: 0x73e856, roughness: 0.38, metalness: 0.02 });
        const lobeCount = 10;
        for (let i = 0; i < lobeCount; i++) {
          const ang = (i / lobeCount) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), i % 2 === 0 ? leafMatA : leafMatB);
          petal.scale.set(1.38, 0.26, 0.96);
          const waveY = 0.042 + Math.sin(i * 2.1) * 0.028;
          petal.position.set(Math.cos(ang) * 0.34, waveY, Math.sin(ang) * 0.34);
          petal.rotation.set(Math.sin(i * 1.7) * 0.28, -ang, Math.cos(i * 1.9) * 0.24);
          petal.castShadow = true;
          g.add(petal);
        }
        const center = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.048, 16), leafMatA);
        center.position.y = 0.04;
        g.add(center);
        return { group: g, height: 0.088 };
      }
      if (type === 'tomato') {
        // Two overlapping glossy seeded tomato slices using procedural CanvasTexture!
        const topMat = new THREE.MeshStandardMaterial({ map: this.texTomato, roughness: 0.14, metalness: 0.05 });
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xd41c1c, roughness: 0.18, metalness: 0.04 });
        [[-0.2, 0.07, 0.035, 0.06], [0.2, -0.07, 0.048, -0.05]].forEach(([tx, tz, ty, tilt]) => {
          const sl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.27, 0.27, 0.068, 20),
            [sideMat, topMat, topMat]
          );
          sl.position.set(tx, ty, tz);
          sl.rotation.z = tilt;
          sl.castShadow = true;
          g.add(sl);
        });
        return { group: g, height: 0.078 };
      }
      if (type === 'top-bun') {
        // Glossy golden-brown toasted brioche dome with warm toasted underside & 22 real 3D sesame seeds!
        const bunMat = new THREE.MeshStandardMaterial({
          color: 0xe69135,
          emissive: 0x381600,
          emissiveIntensity: 0.14,
          roughness: 0.24,
          metalness: 0.05
        });
        const undersideMat = new THREE.MeshStandardMaterial({ color: 0xf7cf8a, roughness: 0.58 });

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.49, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
          bunMat
        );
        dome.scale.set(1, 0.82, 1);
        dome.position.y = 0.01;
        dome.castShadow = true;
        g.add(dome);

        // Warm toasted underside disc
        const underDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.46, 0.035, 22), undersideMat);
        underDisc.position.y = 0.012;
        g.add(underDisc);

        // 22 Organic 3D Sesame Seeds nestled onto the brioche dome
        const seedMat = new THREE.MeshStandardMaterial({ color: 0xfff6dd, roughness: 0.32 });
        const seedGeo = new THREE.SphereGeometry(0.028, 7, 5);
        const rings = [
          { r: 0.06, y: 0.395, count: 3, offset: 0.2 },
          { r: 0.20, y: 0.36, count: 8, offset: 0.5 },
          { r: 0.34, y: 0.275, count: 11, offset: 0.15 }
        ];
        rings.forEach((ring) => {
          for (let k = 0; k < ring.count; k++) {
            const ang = ring.offset + (k / ring.count) * Math.PI * 2;
            const s = new THREE.Mesh(seedGeo, seedMat);
            const sx = Math.cos(ang) * ring.r;
            const sz = Math.sin(ang) * ring.r;
            s.position.set(sx, ring.y, sz);
            s.scale.set(1.55, 0.45, 0.85);
            s.lookAt(sx * 2.1, ring.y + 0.38, sz * 2.1);
            g.add(s);
          }
        });

        // Cover-art signature dill pickle chip & wooden cocktail pick on loaded burgers!
        if (hasToppings) {
          const pick = new THREE.Mesh(
            new THREE.CylinderGeometry(0.014, 0.01, 0.34, 6),
            new THREE.MeshStandardMaterial({ color: 0xe6c185, roughness: 0.65 })
          );
          pick.position.set(0.02, 0.51, 0);
          pick.rotation.z = -0.1;
          g.add(pick);

          const pickleChip = new THREE.Mesh(
            new THREE.CylinderGeometry(0.145, 0.145, 0.055, 14),
            new THREE.MeshStandardMaterial({ color: 0x6ea832, roughness: 0.28, metalness: 0.04 })
          );
          pickleChip.position.set(0.01, 0.45, 0.01);
          pickleChip.rotation.set(0.24, 0.4, -0.18);
          pickleChip.castShadow = true;
          g.add(pickleChip);
        }

        return { group: g, height: 0.35 };
      }
      return { group: g, height: 0.1 };
    }

    syncBurgerStack(assembly, animateNewest = false) {
      const desired = [];
      if (assembly.bun) desired.push('bottom-bun');
      if (assembly.patties >= 1) desired.push('patty');
      if (assembly.cheese) desired.push('cheese');
      if (assembly.patties >= 2) desired.push('patty');
      if (assembly.lettuce) desired.push('lettuce');
      if (assembly.tomato) desired.push('tomato');
      if (assembly.bun) desired.push('top-bun');

      const hasToppings = assembly.patties >= 1 && (assembly.cheese || assembly.lettuce || assembly.tomato);
      const prevCount = this.burgerLayers.length;

      // Clear existing meshes cleanly
      while (this.burgerStackGroup.children.length > 0) {
        this.burgerStackGroup.remove(this.burgerStackGroup.children[0]);
      }
      this.burgerLayers = [];

      let curY = 0;
      desired.forEach((type, i) => {
        const built = this._createBurgerLayerMesh(type, hasToppings);
        const isFresh = animateNewest && (i >= prevCount - 1);
        const entry = {
          type,
          group: built.group,
          targetY: curY,
          yOffset: isFresh ? 1.15 : 0,
          vy: 0,
          squash: isFresh ? 0.35 : 0
        };
        built.group.position.y = curY + entry.yOffset;
        this.burgerStackGroup.add(built.group);
        this.burgerLayers.push(entry);
        curY += built.height;
      });
    }

    /* ---------- STATION 3: 3D GOLDEN FRYER & HOLDING TRAY ---------- */
    _buildFryerStation() {
      const fx = 2.7;
      const fz = 1.9;
      const group = new THREE.Group();
      group.position.set(fx, 1.08, fz);
      this.scene.add(group);

      // Stainless Fryer Body (Back half holds twin vats)
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.44, 1.55), this.matSteel);
      body.position.set(0, 0.22, -0.35);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // Back Heat Hood with glowing amber heat lamp strip
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.62, 0.22), this.matSteelDark);
      hood.position.set(0, 0.72, -1.04);
      group.add(hood);

      const heatLamp = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.07, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffa822, emissiveIntensity: 1.45 })
      );
      heatLamp.position.set(0, 0.96, -0.9);
      group.add(heatLamp);

      // Twin Vats & Dipping Wire Baskets
      [-0.54, 0.54].forEach((vx, idx) => {
        // Shimmering golden oil surface
        const oilMat = new THREE.MeshStandardMaterial({
          color: 0xf7b229,
          emissive: 0xd9800c,
          emissiveIntensity: 0.5,
          roughness: 0.16,
          metalness: 0.08
        });
        const oil = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 1.12), oilMat);
        oil.position.set(vx, 0.44, -0.35);
        group.add(oil);

        // Wire Basket Group
        const basket = new THREE.Group();
        basket.position.set(vx, 0.58, -0.35);
        group.add(basket);

        const cage = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.34, 0.88),
          new THREE.MeshStandardMaterial({ color: 0xe6edf4, wireframe: true })
        );
        basket.add(cage);

        const cageFrame = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.04, 0.89), this.matChrome);
        cageFrame.position.y = 0.17;
        basket.add(cageFrame);

        // Red Handle pointing toward chef
        const handleRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), this.matChrome);
        handleRod.rotation.x = Math.PI / 2 - 0.35;
        handleRod.position.set(0, 0.22, 0.56);
        basket.add(handleRod);

        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.28, 10), this.matRedRetro);
        grip.rotation.x = Math.PI / 2 - 0.35;
        grip.position.set(0, 0.28, 0.74);
        basket.add(grip);

        // Plump 3D Fry sticks cluster inside basket
        const friesCluster = new THREE.Group();
        const fryMat = new THREE.MeshStandardMaterial({ color: 0xffd242, roughness: 0.42 });
        for (let k = 0; k < 18; k++) {
          const stick = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.36, 0.068), fryMat);
          stick.position.set((Math.random() - 0.5) * 0.48, 0.08, (Math.random() - 0.5) * 0.56);
          stick.rotation.set((Math.random() - 0.5) * 0.45, Math.random() * 3, (Math.random() - 0.5) * 0.45);
          friesCluster.add(stick);
        }
        friesCluster.visible = false;
        basket.add(friesCluster);

        // Ready Glow Ring
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xffd046,
          emissive: 0xffcf48,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.04, 8, 22), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(vx, 0.48, -0.35);
        group.add(ring);

        // Hitbox
        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.8, 1.25),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(vx, 0.65, -0.32);
        group.add(hit);
        this._registerInteract(hit, { kind: 'fryer', index: idx }, basket);

        this.fryerVisuals.push({
          basket,
          friesCluster,
          fryMat,
          ringMat,
          oilMat,
          targetY: 0.66,
          curY: 0.66,
          worldPos: new THREE.Vector3(fx + vx, 1.85, fz - 0.35),
          state: 'empty'
        });
      });

      // Warm Holding Tray in front of fryer vats
      const trayBase = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.1, 0.82), this.matSteel);
      trayBase.position.set(0, 0.05, 0.88);
      trayBase.receiveShadow = true;
      group.add(trayBase);

      const cartonMat = new THREE.MeshStandardMaterial({ map: this.texFryCarton, roughness: 0.32, metalness: 0.08 });
      const fryStickMatA = new THREE.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.38 });
      const fryStickMatB = new THREE.MeshStandardMaterial({ color: 0xf7be31, roughness: 0.42 });

      [-0.54, 0.54].forEach((tx, idx) => {
        const slot = new THREE.Group();
        slot.position.set(tx, 0.12, 0.88);
        group.add(slot);

        // Classic Red-and-Gold Striped Tapered 3D Fry Carton overflowing with plump fries!
        const carton = new THREE.Group();
        const box = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.175, 0.38, 4), cartonMat);
        box.rotation.y = Math.PI / 4;
        box.scale.set(1.08, 1, 0.82);
        box.position.y = 0.19;
        box.castShadow = true;
        carton.add(box);

        // 16 Plump golden crispy fry sticks jutting out at lively fanned angles!
        for (let k = 0; k < 16; k++) {
          const row = Math.floor(k / 6);
          const col = (k % 6) - 2.5;
          const h = 0.32 + ((k * 17) % 5) * 0.036;
          const st = new THREE.Mesh(
            new THREE.BoxGeometry(0.058, h, 0.058),
            k % 2 === 0 ? fryStickMatA : fryStickMatB
          );
          st.position.set(
            col * 0.068 + (row - 1) * 0.015,
            0.34 + (h - 0.32) * 0.5 + (row === 1 ? 0.04 : 0),
            (row - 1) * 0.075
          );
          st.rotation.z = -col * 0.11 + (k % 3 - 1) * 0.05;
          st.rotation.x = (row - 1) * 0.14;
          st.castShadow = true;
          carton.add(st);
        }
        carton.visible = false;
        slot.add(carton);

        const selRingMat = new THREE.MeshStandardMaterial({
          color: 0x46e086,
          emissive: 0x46e086,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0
        });
        const selRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 20), selRingMat);
        selRing.rotation.x = Math.PI / 2;
        selRing.position.y = 0.03;
        slot.add(selRing);

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.72, 0.78),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.y = 0.3;
        slot.add(hit);
        this._registerInteract(hit, { kind: 'tray', index: idx }, carton);

        this.trayVisuals.push({
          carton,
          selRingMat,
          bounce: 0,
          filled: false,
          worldPos: new THREE.Vector3(fx + tx, 1.55, fz + 0.88)
        });
      });
    }

    /* ---------- STATION 4: 3D FIZZY SODA FOUNTAIN ---------- */
    _buildSodaStation() {
      const sx = 4.92;
      const sz = 1.9;
      const group = new THREE.Group();
      group.position.set(sx, 1.08, sz);
      this.scene.add(group);

      // Retro Brushed Chrome & Red Soda Tower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.52, 0.85), this.matChrome);
      tower.position.set(0, 0.76, -0.58);
      tower.castShadow = true;
      group.add(tower);

      const redStripe = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.34, 0.88), this.matRedRetro);
      redStripe.position.set(0, 1.24, -0.58);
      group.add(redStripe);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 0.82), this.matChrome);
      canopy.position.set(0, 1.38, 0.02);
      group.add(canopy);

      // Drip tray base
      const drip = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 1.25), this.matSteelDark);
      drip.position.set(0, 0.07, 0.28);
      group.add(drip);

      const strawMat = new THREE.MeshStandardMaterial({ map: this.texStraw, roughness: 0.24 });
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0xe8f9ff,
        emissive: 0x456b7a,
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.76,
        roughness: 0.08,
        metalness: 0.12
      });

      // 2 Soda Nozzles & Glossy Clear 3D Iced Cola Cups with Striped Bendy Straws!
      [-0.44, 0.44].forEach((cx, idx) => {
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.24, 12), this.matSteelDark);
        nozzle.position.set(cx, 1.18, 0.16);
        group.add(nozzle);

        // Pouring cola stream
        const stream = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.038, 0.92, 10),
          new THREE.MeshStandardMaterial({ color: 0x5c2008, emissive: 0x3b1202, roughness: 0.12, transparent: true, opacity: 0.92 })
        );
        stream.position.set(cx, 0.72, 0.16);
        stream.visible = false;
        group.add(stream);

        // Clear Glossy 3D Glass Cup Group
        const cupGroup = new THREE.Group();
        cupGroup.position.set(cx, 0.15, 0.18);
        group.add(cupGroup);

        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(0.245, 0.175, 0.64, 20, 1, true),
          new THREE.MeshStandardMaterial({
            color: 0xeef9ff,
            transparent: true,
            opacity: 0.34,
            roughness: 0.06,
            metalness: 0.16,
            side: THREE.DoubleSide
          })
        );
        glass.position.y = 0.32;
        cupGroup.add(glass);

        const cupBottom = new THREE.Mesh(
          new THREE.CylinderGeometry(0.175, 0.175, 0.05, 16),
          new THREE.MeshStandardMaterial({ color: 0xdff5ff, transparent: true, opacity: 0.58, roughness: 0.08 })
        );
        cupBottom.position.y = 0.025;
        cupGroup.add(cupBottom);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.016, 8, 22), this.matChrome);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.64;
        cupGroup.add(rim);

        // Rich Glossy Amber-Cola Liquid (scales Y from 0 to 1)
        const liquidPivot = new THREE.Group();
        liquidPivot.position.y = 0.045;
        const liquid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.215, 0.158, 0.52, 18),
          new THREE.MeshStandardMaterial({
            color: 0x5e2108,
            emissive: 0x3d1402,
            emissiveIntensity: 0.42,
            roughness: 0.1,
            metalness: 0.06
          })
        );
        liquid.position.y = 0.26;
        liquidPivot.add(liquid);
        liquidPivot.scale.y = 0.001;
        liquidPivot.visible = false;
        cupGroup.add(liquidPivot);

        // Translucent Floating Ice Cubes Cluster (rises & bobs with the cola!)
        const iceGroup = new THREE.Group();
        const iceOffsets = [
          [-0.075, 0, 0.055, 0.35, 0.4, 0.2],
          [0.07, -0.02, -0.045, -0.25, 0.9, 0.35],
          [-0.02, 0.01, -0.08, 0.4, 0.2, -0.3],
          [0.08, 0.015, 0.065, -0.3, -0.5, 0.15]
        ];
        iceOffsets.forEach(([ix, iy, iz, rx, ry, rz]) => {
          const cube = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.105, 0.11), iceMat);
          cube.position.set(ix, iy, iz);
          cube.rotation.set(rx, ry, rz);
          iceGroup.add(cube);
        });
        iceGroup.position.y = 0.52;
        iceGroup.visible = false;
        cupGroup.add(iceGroup);

        // Fizzy Creamy Foam Crown
        const foam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.21, 0.055, 16),
          new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.68 })
        );
        foam.position.y = 0.56;
        foam.visible = false;
        cupGroup.add(foam);

        // Iconic Red-and-White Candy-Striped Bendy Straw (matches cover art!)
        const strawGroup = new THREE.Group();
        strawGroup.position.set(0.055, 0.06, -0.02);
        strawGroup.rotation.z = -0.14;
        const strawShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 10), strawMat);
        strawShaft.position.y = 0.36;
        strawGroup.add(strawShaft);

        // Accordion bend joint
        const bendJoint = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.024, 6, 10, Math.PI * 0.55), strawMat);
        bendJoint.position.set(0.032, 0.72, 0);
        bendJoint.rotation.z = Math.PI * 0.45;
        strawGroup.add(bendJoint);

        // Angled upper bendy straw tip
        const strawTip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 10), strawMat);
        strawTip.position.set(0.12, 0.785, 0);
        strawTip.rotation.z = -1.08;
        strawGroup.add(strawTip);
        cupGroup.add(strawGroup);

        // Ready / Selected Ring
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0x4cc9ff,
          emissive: 0x4cc9ff,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 20), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.02;
        cupGroup.add(ring);

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 1.15, 0.85),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(cx, 0.62, 0.18);
        group.add(hit);
        this._registerInteract(hit, { kind: 'soda', index: idx }, cupGroup);

        this.sodaVisuals.push({
          cupGroup,
          stream,
          liquidPivot,
          iceGroup,
          foam,
          ringMat,
          worldPos: new THREE.Vector3(sx + cx, 1.98, sz + 0.18),
          state: 'empty'
        });
      });
    }

    /* ---------- 4 ANIMATED 3D CUSTOMERS ---------- */
    _buildCustomerHitboxes() {
      this.customerHitRings = [];
      this.seatPositions.forEach((pos, idx) => {
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0x46e086,
          emissive: 0x46e086,
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 8, 24), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(pos.x, 1.24, -1.55);
        this.scene.add(ring);

        const hit = new THREE.Mesh(
          new THREE.CylinderGeometry(0.88, 0.88, 2.3, 10),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(pos.x, 2.15, pos.z + 0.25);
        this.scene.add(hit);
        this._registerInteract(hit, { kind: 'customer', index: idx }, ring);

        this.customerHitRings.push({ ring, ringMat });
      });
    }

    _buildPatronMesh(patron) {
      const root = new THREE.Group();

      // Rich Pixar-like matte/glossy material contrast
      const skinMat = new THREE.MeshStandardMaterial({ color: patron.skin, roughness: 0.46, metalness: 0.02 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: patron.shirt, roughness: 0.76, metalness: 0.02 });
      const hairMat = new THREE.MeshStandardMaterial({ color: patron.hair, roughness: 0.34, metalness: 0.06 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x22110a, roughness: 0.18, metalness: 0.08 });

      // Rounded Stylized Torso + Shoulders
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 1.05, 18), shirtMat);
      torso.position.y = 0.54;
      torso.castShadow = true;
      root.add(torso);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.068, 8, 18), this.matPlate);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.05;
      root.add(collar);

      // Cute shirt buttons
      for (let b = 0; b < 2; b++) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), this.matPlate);
        btn.position.set(0, 0.84 - b * 0.2, 0.47);
        root.add(btn);
      }

      // Arms + hands
      const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.68, 12), shirtMat);
      leftArm.position.set(-0.56, 0.62, 0.12);
      leftArm.rotation.z = 0.22;
      leftArm.rotation.x = -0.35;
      root.add(leftArm);

      const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.68, 12), shirtMat);
      rightArm.position.set(0.56, 0.62, 0.12);
      rightArm.rotation.z = -0.22;
      rightArm.rotation.x = -0.35;
      root.add(rightArm);

      // Head Group
      const headGroup = new THREE.Group();
      headGroup.position.y = 1.48;
      root.add(headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 16), skinMat);
      head.castShadow = true;
      headGroup.add(head);

      // Cute Ears + Rounded Nose Button
      [-0.45, 0.45].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skinMat);
        ear.scale.set(0.65, 1.0, 0.8);
        ear.position.set(ex, 0.0, 0.0);
        headGroup.add(ear);
      });
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
      nose.position.set(0, -0.025, 0.455);
      headGroup.add(nose);

      // Soft Warm Rosy Blush Cheeks
      const cheekMat = new THREE.MeshStandardMaterial({
        color: 0xff7575,
        emissive: 0x6b1818,
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.56,
        roughness: 0.4
      });
      [-0.25, 0.25].forEach((cx) => {
        const ch = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 8), cheekMat);
        ch.scale.set(1.25, 0.72, 0.42);
        ch.position.set(cx, -0.075, 0.39);
        headGroup.add(ch);
      });

      // Expressive Glossy Eyes + Double Specular Catchlights
      [-0.16, 0.16].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), darkMat);
        eye.position.set(ex, 0.05, 0.405);
        headGroup.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), this.matPlate);
        glint.position.set(ex + 0.024, 0.074, 0.462);
        headGroup.add(glint);
        const glintSm = new THREE.Mesh(new THREE.SphereGeometry(0.011, 5, 4), this.matPlate);
        glintSm.position.set(ex - 0.018, 0.032, 0.464);
        headGroup.add(glintSm);
      });

      // Animated Eyebrows
      const browL = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.04), darkMat);
      browL.position.set(-0.16, 0.16, 0.42);
      headGroup.add(browL);

      const browR = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.04), darkMat);
      browR.position.set(0.16, 0.16, 0.42);
      headGroup.add(browR);

      // Mouth
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.023, 6, 14, Math.PI), darkMat);
      mouth.rotation.z = Math.PI;
      mouth.position.set(0, -0.115, 0.42);
      headGroup.add(mouth);

      // Distinct Stylized Hairstyles / Hats
      if (patron.style === 'bun') {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.485, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
        cap.position.y = 0.04;
        headGroup.add(cap);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), hairMat);
        bun.position.set(0, 0.56, -0.06);
        headGroup.add(bun);
        const scrunchie = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.038, 8, 16), this.matRedRetro);
        scrunchie.rotation.x = Math.PI / 2;
        scrunchie.position.set(0, 0.46, -0.06);
        headGroup.add(scrunchie);
      } else if (patron.style === 'cap') {
        const capMat = new THREE.MeshStandardMaterial({ color: patron.shirt, roughness: 0.42, metalness: 0.06 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.495, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
        dome.position.y = 0.06;
        headGroup.add(dome);
        const btnTop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this.matPlate);
        btnTop.position.set(0, 0.55, 0);
        headGroup.add(btnTop);
        const brim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.44, 0.46, 0.06, 18),
          new THREE.MeshStandardMaterial({ color: 0x1a476c, roughness: 0.36 })
        );
        brim.position.set(0, 0.14, 0.25);
        brim.scale.set(1.0, 1.0, 0.74);
        headGroup.add(brim);
      } else if (patron.style === 'bob') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.505, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66), hairMat);
        dome.position.set(0, 0.02, -0.05);
        headGroup.add(dome);
        const headband = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 20, Math.PI), this.matMustard);
        headband.position.set(0, 0.08, 0.06);
        headGroup.add(headband);
      } else if (patron.style === 'spiky') {
        const base = new THREE.Mesh(new THREE.SphereGeometry(0.475, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
        base.position.y = 0.05;
        headGroup.add(base);
        for (let k = -2; k <= 2; k++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 7), hairMat);
          spike.position.set(k * 0.16, 0.48 - Math.abs(k) * 0.05, 0.02);
          spike.rotation.z = -k * 0.22;
          headGroup.add(spike);
        }
      } else if (patron.style === 'curly') {
        for (let k = 0; k < 8; k++) {
          const ang = -0.32 + (k / 7) * (Math.PI + 0.64);
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), hairMat);
          puff.position.set(Math.cos(ang) * 0.42, 0.18 + Math.sin(ang) * 0.35, -0.04);
          headGroup.add(puff);
        }
      } else {
        const fade = new THREE.Mesh(new THREE.SphereGeometry(0.475, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
        fade.position.y = 0.06;
        headGroup.add(fade);
      }

      // Glossy Stylized Accessories
      if (patron.acc === 'glasses') {
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a1a12, metalness: 0.45, roughness: 0.2 });
        [-0.16, 0.16].forEach((gx) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.019, 8, 18), frameMat);
          rim.position.set(gx, 0.05, 0.44);
          headGroup.add(rim);
        });
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.02), frameMat);
        bridge.position.set(0, 0.05, 0.44);
        headGroup.add(bridge);
      } else if (patron.acc === 'earrings') {
        [-0.46, 0.46].forEach((ex) => {
          const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 6, 14), this.matBrass);
          hoop.rotation.y = Math.PI / 2;
          hoop.position.set(ex, -0.1, 0.02);
          headGroup.add(hoop);
        });
      } else if (patron.acc === 'headphones') {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.042, 8, 20, Math.PI), this.matRedRetro);
        band.position.y = 0.04;
        headGroup.add(band);
        [-0.5, 0.5].forEach((hx) => {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 14), this.matRedRetro);
          cup.rotation.z = Math.PI / 2;
          cup.position.set(hx, 0.02, 0);
          headGroup.add(cup);
          const accent = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.115, 12), this.matChrome);
          accent.rotation.z = Math.PI / 2;
          accent.position.set(hx, 0.02, 0);
          headGroup.add(accent);
        });
      } else if (patron.acc === 'chef') {
        const toqueBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.32, 0.25, 16), this.matPlate);
        toqueBase.position.y = 0.46;
        headGroup.add(toqueBase);
        [[-0.15, 0.65, 0], [0.15, 0.65, 0], [0, 0.69, 0.06], [0, 0.66, -0.1]].forEach(([px, py, pz]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), this.matPlate);
          puff.position.set(px, py, pz);
          headGroup.add(puff);
        });
      }

      return {
        root,
        headGroup,
        skinMat,
        baseSkinColor: new THREE.Color(patron.skin),
        angrySkinColor: new THREE.Color(0xff6b5c),
        browL,
        browR,
        mouth,
        leftArm,
        rightArm
      };
    }

    spawnCustomer3D(slotIndex, patron) {
      if (!this.ready) return;
      this.removeCustomer3D(slotIndex, false);
      const seat = this.seatPositions[slotIndex];
      const model = this._buildPatronMesh(patron);
      const startX = seat.x + (slotIndex < 2 ? -2.2 : 2.2);
      const startZ = seat.z - 2.3;
      model.root.position.set(startX, 0.35, startZ);
      this.scene.add(model.root);

      this.customerSlots3D[slotIndex] = {
        ...model,
        targetX: seat.x,
        targetZ: seat.z,
        mood: 'happy',
        walkProgress: 0,
        bounceVel: 0,
        bounceY: 0,
        phaseOffset: Math.random() * Math.PI * 2
      };
    }

    triggerCustomerBounce(slotIndex, big = false) {
      const c = this.customerSlots3D[slotIndex];
      if (!c) return;
      c.bounceVel = big ? 4.8 : 3.2;
    }

    removeCustomer3D(slotIndex, animateExit = true, happyExit = true) {
      const c = this.customerSlots3D[slotIndex];
      if (!c) return;
      this.customerSlots3D[slotIndex] = null;
      if (!animateExit) {
        this.scene.remove(c.root);
        return;
      }
      this.departingCustomers.push({
        ...c,
        happyExit,
        life: 0,
        maxLife: 0.72,
        dirX: slotIndex < 2 ? -2.8 : 2.8,
        dirZ: -2.6,
        bounceVel: happyExit ? 4.6 : 1.2
      });
    }

    /* ---------- 3D PARTICLE SYSTEM ---------- */
    spawn3DParticles(worldPos, type, count = 4) {
      if (!this.ready || !worldPos) return;
      const palette = {
        steam: [0xfff6e8, 0xffffff],
        smoke: [0x3d3838, 0x5c5353, 0x262222],
        angry: [0xff5964, 0xff9299, 0xffffff],
        oil: [0xffdf6b, 0xffba33, 0xfff3b0],
        fizz: [0xffffff, 0xc7f0ff, 0xffe4b8],
        confetti: [0xffcf48, 0x46e086, 0xff6b35, 0x4cb5f5, 0xff5fa2, 0xffffff],
        sparkle: [0x46e086, 0xffcf48, 0xffffff]
      }[type] || [0xffffff];

      const isConfetti = type === 'confetti';
      for (let i = 0; i < count; i++) {
        const col = palette[Math.floor(Math.random() * palette.length)];
        const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: isConfetti ? 1 : 0.78 });
        const mesh = new THREE.Mesh(isConfetti ? this.geoConfetti : this.geoSphereSmall, mat);
        mesh.position.set(
          worldPos.x + (Math.random() - 0.5) * (isConfetti ? 0.8 : 0.38),
          worldPos.y + (Math.random() - 0.3) * 0.25,
          worldPos.z + (Math.random() - 0.5) * 0.38
        );
        const scale = isConfetti ? (0.9 + Math.random() * 0.6) : (type === 'oil' || type === 'fizz' ? 0.42 + Math.random() * 0.35 : 0.65 + Math.random() * 0.55);
        mesh.scale.setScalar(scale);
        this.scene.add(mesh);

        let vx = (Math.random() - 0.5) * (isConfetti ? 3.8 : 0.55);
        let vy = isConfetti ? (2.6 + Math.random() * 2.5) : (0.8 + Math.random() * 0.9);
        let vz = (Math.random() - 0.5) * (isConfetti ? 2.6 : 0.55);
        let gravity = isConfetti ? -6.2 : (type === 'sparkle' ? -2.8 : 0.35);

        if (type === 'sparkle') {
          vx = (Math.random() - 0.5) * 2.1;
          vy = 1.4 + Math.random() * 1.4;
          vz = (Math.random() - 0.5) * 1.6;
        }

        this.particles3D.push({
          mesh,
          mat,
          vx, vy, vz,
          gravity,
          grow: (type === 'steam' || type === 'smoke' || type === 'angry'),
          spin: isConfetti,
          life: 0,
          maxLife: isConfetti ? (0.85 + Math.random() * 0.45) : (0.48 + Math.random() * 0.35)
        });
      }
    }

    /* ---------- RAYCASTING & POINTER INTERACTION ---------- */
    _bindPointer() {
      const canvas = this.renderer.domElement;

      window.addEventListener('pointermove', (e) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
        this.pointerNDC.set(nx, ny);
        this.mouseParallax.targetX = nx * 0.42;
        this.mouseParallax.targetY = ny * 0.2;
        this._updateHover(e.target === canvas);
      });

      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
        this.pointerNDC.set(nx, ny);
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);
        const hits = this.raycaster.intersectObjects(this.interactables, false);
        if (hits.length > 0 && hits[0].object.userData.interact) {
          this.onInteract(hits[0].object.userData.interact);
        }
      });
    }

    _updateHover(isOverCanvas) {
      if (!this.ready || !isOverCanvas) {
        if (this.hoveredTarget) {
          this.hoveredTarget = null;
          this.renderer.domElement.style.cursor = 'default';
          this.onHoverChange(null);
        }
        return;
      }
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactables, false);
      const hitMeta = hits.length > 0 ? hits[0].object.userData.interact : null;

      const changed = JSON.stringify(hitMeta) !== JSON.stringify(this.hoveredTarget);
      if (changed) {
        this.hoveredTarget = hitMeta;
        this.renderer.domElement.style.cursor = hitMeta ? 'pointer' : 'default';
        this.onHoverChange(hitMeta);
      }
    }

    /* ---------- PROJECTION HELPERS ---------- */
    projectToScreen(worldVec) {
      if (!this.ready || !worldVec) {
        return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, visible: true };
      }
      const v = worldVec.clone().project(this.camera);
      return {
        x: (v.x * 0.5 + 0.5) * window.innerWidth,
        y: (-v.y * 0.5 + 0.5) * window.innerHeight,
        visible: v.z < 1
      };
    }

    getCustomerHeadScreenPos(slotIndex) {
      const c = this.customerSlots3D[slotIndex];
      const base = this.seatPositions[slotIndex];
      const pos = c
        ? new THREE.Vector3(c.root.position.x, c.root.position.y + 2.22, c.root.position.z)
        : new THREE.Vector3(base.x, 2.55, base.z);
      return this.projectToScreen(pos);
    }

    getCustomerWorldPos(slotIndex) {
      const c = this.customerSlots3D[slotIndex];
      const base = this.seatPositions[slotIndex];
      return c
        ? new THREE.Vector3(c.root.position.x, c.root.position.y + 1.65, c.root.position.z)
        : new THREE.Vector3(base.x, 2.0, base.z);
    }

    triggerShake(amount = 0.12) {
      this.camShake = Math.max(this.camShake, amount);
    }

    resize() {
      if (!this.ready) return;
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const aspect = w / h;
      this.camera.aspect = aspect;
      // Pull camera slightly back on narrow viewports so all 4 stations & 4 seats remain framed
      const narrowBoost = aspect < 1.55 ? (1.55 - aspect) * 4.2 : 0;
      this.baseCamPos.set(0, 6.25 + narrowBoost * 0.42, 9.45 + narrowBoost * 0.95);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    /* ---------- FRAME UPDATE & SYNC ---------- */
    update(dt, gameState) {
      if (!this.ready) return;
      this.time += dt;

      // Smooth camera parallax + punchy shake
      this.mouseParallax.x += (this.mouseParallax.targetX - this.mouseParallax.x) * Math.min(1, dt * 5.5);
      this.mouseParallax.y += (this.mouseParallax.targetY - this.mouseParallax.y) * Math.min(1, dt * 5.5);

      let sx = 0, sy = 0;
      if (this.camShake > 0.002) {
        sx = (Math.random() - 0.5) * this.camShake;
        sy = (Math.random() - 0.5) * this.camShake;
        this.camShake *= Math.pow(0.02, dt);
      } else {
        this.camShake = 0;
      }

      const idleBreath = Math.sin(this.time * 0.9) * 0.04;
      this.camera.position.set(
        this.baseCamPos.x + this.mouseParallax.x + sx,
        this.baseCamPos.y + this.mouseParallax.y + idleBreath + sy,
        this.baseCamPos.z
      );
      this.camera.lookAt(this.camLookAt);

      // Pulse grill heating coils & glow
      const coilPulse = 1.25 + Math.sin(this.time * 4.2) * 0.3;
      this.grillCoils.forEach((m) => { m.emissiveIntensity = coilPulse; });
      this.grillGlowLight.intensity = 0.8 + Math.sin(this.time * 4.2) * 0.18;

      // Update 3 Grill Slots
      for (let i = 0; i < 3; i++) {
        const g = gameState.grill[i];
        const v = this.grillVisuals[i];
        const hovered = this.hoveredTarget && this.hoveredTarget.kind === 'grill' && this.hoveredTarget.index === i;

        if (v.state !== g.state) {
          if (g.state === 'raw') v.dropBounce = 0.35;
          v.state = g.state;
        }
        v.dropBounce = Math.max(0, v.dropBounce - dt * 1.8);

        if (g.state === 'empty') {
          v.patty.visible = false;
          v.ringMat.color.setHex(hovered ? 0xffcf48 : 0xffe0a8);
          v.ringMat.emissive.setHex(hovered ? 0xffcf48 : 0xffe0a8);
          v.ringMat.emissiveIntensity = hovered ? 1.1 : 0.12;
          v.ringMat.opacity = hovered ? 0.9 : 0.25;
        } else {
          v.patty.visible = true;
          const sizzleJiggle = (g.state === 'raw' || g.state === 'burning') ? Math.sin(this.time * 38 + i) * 0.012 : 0;
          v.patty.position.y = 0.09 + Math.sin(v.dropBounce * Math.PI) * 0.35 + Math.abs(sizzleJiggle);
          const sc = hovered ? 1.09 : 1.0;
          v.patty.scale.set(sc, 1, sc);

          if (g.state === 'raw') {
            v.pattyMat.map = this.texPattyRaw;
            v.pattyMat.emissive.setHex(0x000000);
            v.pattyMat.emissiveIntensity = 0;
            v.ringMat.color.setHex(0xff9b6b);
            v.ringMat.emissive.setHex(0xff7a45);
            v.ringMat.emissiveIntensity = 0.45;
            v.ringMat.opacity = 0.65;
          } else if (g.state === 'cooked') {
            v.pattyMat.map = this.texPattyCooked;
            v.pattyMat.emissive.setHex(0x164224);
            v.pattyMat.emissiveIntensity = 0.25;
            v.ringMat.color.setHex(0x46e086);
            v.ringMat.emissive.setHex(0x46e086);
            v.ringMat.emissiveIntensity = 1.1 + Math.sin(this.time * 7) * 0.45;
            v.ringMat.opacity = 0.95;
          } else if (g.state === 'burning') {
            v.pattyMat.map = this.texPattyBurning;
            v.pattyMat.emissive.setHex(0xff2b1f);
            v.pattyMat.emissiveIntensity = 0.55 + Math.sin(this.time * 18) * 0.45;
            v.ringMat.color.setHex(0xff3b4f);
            v.ringMat.emissive.setHex(0xff2438);
            v.ringMat.emissiveIntensity = 1.6 + Math.sin(this.time * 18) * 0.6;
            v.ringMat.opacity = 1.0;
          } else {
            v.pattyMat.map = this.texPattyBurnt;
            v.pattyMat.emissive.setHex(0x000000);
            v.pattyMat.emissiveIntensity = 0;
            v.ringMat.color.setHex(hovered ? 0xff6b6b : 0x777777);
            v.ringMat.emissive.setHex(hovered ? 0xff4444 : 0x333333);
            v.ringMat.emissiveIntensity = hovered ? 0.9 : 0.25;
            v.ringMat.opacity = 0.75;
          }
        }
      }

      // Update 3D Burger Assembly Layers Bounce & Plate Glow Ring
      this.burgerLayers.forEach((layer) => {
        if (layer.yOffset > 0.001 || Math.abs(layer.vy) > 0.01) {
          layer.vy -= 26 * dt;
          layer.yOffset += layer.vy * dt;
          if (layer.yOffset <= 0) {
            layer.yOffset = 0;
            if (Math.abs(layer.vy) > 1.8) {
              layer.vy = -layer.vy * 0.28;
              layer.squash = 0.24;
            } else {
              layer.vy = 0;
            }
          }
        }
        layer.squash *= Math.pow(0.002, dt);
        layer.group.position.y = layer.targetY + layer.yOffset;
        layer.group.scale.set(1 + layer.squash, Math.max(0.7, 1 - layer.squash * 0.85), 1 + layer.squash);
      });

      const plateHovered = this.hoveredTarget && this.hoveredTarget.kind === 'assembly';
      const plateSelected = Boolean(gameState.selectedItem && gameState.selectedItem.type === 'burger');
      const plateMatched = gameState.hasBurgerMatch;

      if (plateMatched || plateSelected || plateHovered) {
        const hex = plateMatched ? 0xffcf48 : (plateSelected ? 0x46e086 : 0xffe8a3);
        this.plateGlowMat.color.setHex(hex);
        this.plateGlowMat.emissive.setHex(hex);
        this.plateGlowMat.emissiveIntensity = 1.0 + Math.sin(this.time * 7) * 0.35;
        this.plateGlowMat.opacity = plateMatched || plateSelected ? 0.95 : 0.55;
      } else {
        this.plateGlowMat.opacity = 0;
      }

      // Ingredient bins hover lift
      this.ingredientBins.forEach((b) => {
        const isHov = this.hoveredTarget && (
          (b.ing === 'trash' && this.hoveredTarget.kind === 'trash') ||
          (this.hoveredTarget.kind === 'ingredient' && this.hoveredTarget.ing === b.ing)
        );
        const ty = isHov ? b.baseY + 0.11 : b.baseY;
        b.group.position.y += (ty - b.group.position.y) * Math.min(1, dt * 16);
      });

      // Update 2 Fryer Baskets
      for (let i = 0; i < 2; i++) {
        const f = gameState.fryer[i];
        const v = this.fryerVisuals[i];
        const hovered = this.hoveredTarget && this.hoveredTarget.kind === 'fryer' && this.hoveredTarget.index === i;
        const selected = Boolean(gameState.selectedItem && gameState.selectedItem.type === 'fries' && gameState.selectedItem.source === 'fryer' && gameState.selectedItem.index === i);

        v.oilMat.emissiveIntensity = 0.4 + Math.sin(this.time * 5 + i * 2) * 0.12;
        if (f.state === 'cooking') {
          v.targetY = 0.36;
          v.friesCluster.visible = true;
          v.fryMat.color.setHex(0xe5bd67);
          v.basket.rotation.z = Math.sin(this.time * 22 + i) * 0.03;
          v.ringMat.opacity = 0;
        } else if (f.state === 'ready') {
          v.targetY = 0.72 + (hovered ? 0.08 : 0);
          v.friesCluster.visible = true;
          v.fryMat.color.setHex(0xffd442);
          v.basket.rotation.z = 0;
          v.ringMat.color.setHex(selected ? 0x46e086 : 0xffcf48);
          v.ringMat.emissive.setHex(selected ? 0x46e086 : 0xffcf48);
          v.ringMat.opacity = 0.85 + Math.sin(this.time * 7) * 0.15;
        } else {
          v.targetY = 0.64 + (hovered ? 0.09 : 0);
          v.friesCluster.visible = false;
          v.basket.rotation.z = 0;
          v.ringMat.opacity = hovered ? 0.45 : 0;
        }
        v.curY += (v.targetY - v.curY) * Math.min(1, dt * 10);
        v.basket.position.y = v.curY;
      }

      // Update 2 Fry Holding Tray Cartons
      for (let i = 0; i < 2; i++) {
        const filled = gameState.fryTray[i];
        const v = this.trayVisuals[i];
        const hovered = this.hoveredTarget && this.hoveredTarget.kind === 'tray' && this.hoveredTarget.index === i;
        const selected = Boolean(gameState.selectedItem && gameState.selectedItem.type === 'fries' && gameState.selectedItem.source === 'tray' && gameState.selectedItem.index === i);

        if (filled && !v.filled) v.bounce = 1;
        v.filled = filled;
        v.carton.visible = filled;
        if (filled) {
          v.bounce = Math.max(0, v.bounce - dt * 3.4);
          const jump = Math.sin(v.bounce * Math.PI) * 0.34;
          v.carton.position.y = jump + (hovered || selected ? 0.08 : 0);
          v.selRingMat.opacity = selected ? 0.95 : (hovered ? 0.55 : 0);
        } else {
          v.selRingMat.opacity = 0;
        }
      }

      // Update 2 Soda Cups
      const sodaDur = gameState.sodaDuration;
      for (let i = 0; i < 2; i++) {
        const s = gameState.soda[i];
        const v = this.sodaVisuals[i];
        const hovered = this.hoveredTarget && this.hoveredTarget.kind === 'soda' && this.hoveredTarget.index === i;
        const selected = Boolean(gameState.selectedItem && gameState.selectedItem.type === 'soda' && gameState.selectedItem.index === i);

        if (s.state === 'empty') {
          v.stream.visible = false;
          v.liquidPivot.visible = false;
          v.foam.visible = false;
          v.ringMat.opacity = hovered ? 0.5 : 0;
          v.cupGroup.position.y = 0.15 + (hovered ? 0.05 : 0);
        } else if (s.state === 'pouring') {
          const pct = Math.max(0.03, Math.min(1, s.progress / sodaDur));
          v.stream.visible = true;
          v.stream.scale.x = 0.85 + Math.sin(this.time * 32) * 0.18;
          v.stream.scale.z = 0.85 + Math.cos(this.time * 32) * 0.18;
          v.liquidPivot.visible = true;
          v.liquidPivot.scale.y = pct;
          v.foam.visible = true;
          v.foam.position.y = 0.06 + pct * 0.50;
          v.ringMat.opacity = 0.25;
          v.cupGroup.position.y = 0.15;
        } else {
          v.stream.visible = false;
          v.liquidPivot.visible = true;
          v.liquidPivot.scale.y = 1;
          v.foam.visible = true;
          v.foam.position.y = 0.56;
          v.ringMat.color.setHex(selected ? 0x46e086 : 0x4cc9ff);
          v.ringMat.emissive.setHex(selected ? 0x46e086 : 0x4cc9ff);
          v.ringMat.opacity = selected ? 0.98 : (0.65 + Math.sin(this.time * 6) * 0.2);
          v.cupGroup.position.y = 0.15 + (selected || hovered ? 0.08 : 0);
        }
      }

      // Update 4 Active 3D Customers
      for (let i = 0; i < 4; i++) {
        const cust = gameState.customers[i];
        const model = this.customerSlots3D[i];
        const ringObj = this.customerHitRings[i];
        const hovered = this.hoveredTarget && this.hoveredTarget.kind === 'customer' && this.hoveredTarget.index === i;

        if (!cust || !model) {
          ringObj.ringMat.opacity = 0;
          continue;
        }

        // Smooth walk-in up to stool
        if (model.walkProgress < 1) {
          model.walkProgress = Math.min(1, model.walkProgress + dt * 2.3);
          const ease = 1 - Math.pow(1 - model.walkProgress, 3);
          model.root.position.x += (model.targetX - model.root.position.x) * Math.min(1, dt * 8);
          model.root.position.z += (model.targetZ - model.root.position.z) * Math.min(1, dt * 8);
          const waddle = Math.sin(model.walkProgress * Math.PI * 5) * 0.12 * (1 - ease);
          model.root.position.y = 0.35 + Math.abs(waddle);
          model.root.rotation.z = waddle * 0.8;
        } else {
          model.root.position.x = model.targetX;
          model.root.position.z = model.targetZ;
          model.root.rotation.z = 0;

          // Serve bounce physics
          if (model.bounceY > 0 || model.bounceVel > 0) {
            model.bounceVel -= 16 * dt;
            model.bounceY += model.bounceVel * dt;
            if (model.bounceY <= 0) {
              model.bounceY = 0;
              model.bounceVel = 0;
            }
          }

          const furious = cust.mood === 'furious';
          const impatient = cust.mood === 'impatient';
          const bobSpeed = furious ? 14 : (impatient ? 6.5 : 3.2);
          const bobAmp = furious ? 0.05 : 0.045;
          const shakeX = furious ? Math.sin(this.time * 42 + i) * 0.06 : 0;

          model.root.position.x = model.targetX + shakeX;
          model.root.position.y = 0.35 + model.bounceY + Math.sin(this.time * bobSpeed + model.phaseOffset) * bobAmp;
          model.headGroup.rotation.y = Math.sin(this.time * 1.8 + model.phaseOffset) * 0.12;

          // Mood skin tint & facial brow angle
          const angryAmt = furious ? 0.72 : (impatient ? 0.28 : 0);
          model.skinMat.color.copy(model.baseSkinColor).lerp(model.angrySkinColor, angryAmt);
          const browAngle = furious ? 0.42 : (impatient ? 0.2 : 0);
          model.browL.rotation.z = -browAngle;
          model.browR.rotation.z = browAngle;
          model.mouth.rotation.z = (furious || impatient) ? 0 : Math.PI;
          model.mouth.position.y = (furious || impatient) ? -0.17 : -0.11;

          // Cheerful arm sway
          model.leftArm.rotation.x = -0.35 + Math.sin(this.time * bobSpeed + i) * 0.12;
          model.rightArm.rotation.x = -0.35 - Math.sin(this.time * bobSpeed + i) * 0.12;
        }

        // Counter halo ring when servable or hovered
        const canServe = gameState.canServeFlags[i];
        if (canServe || hovered) {
          ringObj.ringMat.color.setHex(canServe ? 0x46e086 : 0xffcf48);
          ringObj.ringMat.emissive.setHex(canServe ? 0x46e086 : 0xffcf48);
          ringObj.ringMat.opacity = canServe ? (0.72 + Math.sin(this.time * 7) * 0.22) : 0.5;
        } else {
          ringObj.ringMat.opacity = 0;
        }
      }

      // Update Departing 3D Customers (happy hop away or angry storm-out)
      for (let i = this.departingCustomers.length - 1; i >= 0; i--) {
        const d = this.departingCustomers[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          this.scene.remove(d.root);
          this.departingCustomers.splice(i, 1);
          continue;
        }
        const t = d.life / d.maxLife;
        d.root.position.x += d.dirX * dt * 1.9;
        d.root.position.z += d.dirZ * dt * 1.9;
        d.root.position.y = 0.35 + Math.abs(Math.sin(t * Math.PI * (d.happyExit ? 3 : 5))) * (d.happyExit ? 0.45 : 0.16);
        if (d.happyExit) {
          d.root.rotation.y += dt * 7;
        } else {
          d.root.rotation.y = Math.PI;
        }
        const s = Math.max(0.01, 1 - Math.max(0, (t - 0.55) / 0.45));
        d.root.scale.setScalar(s);
      }

      // Update 3D Particles
      for (let i = this.particles3D.length - 1; i >= 0; i--) {
        const p = this.particles3D[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.scene.remove(p.mesh);
          p.mat.dispose();
          this.particles3D.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.vy += p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        if (p.grow) {
          p.mesh.scale.addScalar(dt * 0.9);
        }
        if (p.spin) {
          p.mesh.rotation.x += dt * 9;
          p.mesh.rotation.y += dt * 7;
        }
        p.mat.opacity = Math.max(0, (1 - t) * (p.spin ? 1 : 0.72));
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  /* ==================== MAIN GAME CONTROLLER ==================== */
  class BistroBlitzGame {
    constructor() {
      this.sfx = new SoundEngine();
      this.popups = new PopupCanvas(document.getElementById('fx-canvas'));
      this.save = loadSave();

      // Cache DOM elements
      this.dom = {
        sceneContainer: document.getElementById('scene-container'),
        hudShiftBadge: document.getElementById('hud-shift-badge'),
        hudTimerLabel: document.getElementById('hud-timer-label'),
        hudTimer: document.getElementById('hud-timer'),
        hudTimerFill: document.getElementById('hud-timer-fill'),
        hudCashLabel: document.getElementById('hud-cash-label'),
        hudCash: document.getElementById('hud-cash'),
        hudGoalFill: document.getElementById('hud-goal-fill'),
        hudComboPill: document.getElementById('hud-combo-pill'),
        hudCombo: document.getElementById('hud-combo'),
        hudStreakCount: document.getElementById('hud-streak-count'),
        hudLivesPill: document.getElementById('hud-lives-pill'),
        hudLives: document.getElementById('hud-lives'),
        holdingIndicator: document.getElementById('holding-indicator'),
        servedCounter: document.getElementById('served-counter'),
        assemblyMatchTag: document.getElementById('assembly-match-tag'),
        autoDrinkStatus: document.getElementById('auto-drink-status'),
        hoverHint: document.getElementById('hover-hint'),
        customerSlots: [0, 1, 2, 3].map((i) => document.getElementById(`customer-slot-${i}`)),
        serveDockBtns: [0, 1, 2, 3].map((i) => document.getElementById(`btn-serve-${i}`)),
        grillTags: [0, 1, 2].map((i) => document.getElementById(`tag-grill-${i}`)),
        fryerTags: [0, 1].map((i) => document.getElementById(`tag-fryer-${i}`)),
        sodaTags: [0, 1].map((i) => document.getElementById(`tag-soda-${i}`)),
        assemblyTag: document.getElementById('tag-assembly'),
        badgeGrill: document.getElementById('badge-grill'),
        badgePatty: document.getElementById('badge-patty'),
        badgeFries: document.getElementById('badge-fries'),
        badgeSoda: document.getElementById('badge-soda'),
        btnIngPatty: document.getElementById('btn-ing-patty'),
        btnDropFries: document.getElementById('btn-drop-fries'),
        btnPourSoda: document.getElementById('btn-pour-soda'),
        overlayTitle: document.getElementById('overlay-title'),
        overlayShop: document.getElementById('overlay-shop'),
        overlayEnd: document.getElementById('overlay-end'),
        overlayPause: document.getElementById('overlay-pause'),
        overlayHelp: document.getElementById('overlay-help'),
        btnMute: document.getElementById('btn-mute'),
        btnPause: document.getElementById('btn-pause')
      };

      // Game State
      this.phase = 'title';
      this.mode = 'campaign';
      this.dayIndex = 0;
      this.wallet = 0;
      this.totalRunCash = 0;
      this.totalRunServed = 0;
      this.shiftStartWallet = 0;
      this.shiftStartTotalCash = 0;
      this.shiftStartTotalServed = 0;
      this.lastEndWasVictory = false;
      this.upgrades = { grill: 0, prep: 0, autoDrink: 0, ambience: 0 };

      this.shiftTime = 75;
      this.shiftDuration = 75;
      this.shiftCash = 0;
      this.shiftTips = 0;
      this.shiftServed = 0;
      this.shiftMissed = 0;
      this.shiftGoal = 95;
      this.streak = 0;
      this.maxStreak = 0;
      this.shiftMaxStreak = 0;
      this.lives = 3;
      this.spawnTimer = 1.0;
      this.nextCustomerId = 1;
      this.fxSmokeTick = 0;

      // Kitchen state
      this.customers = [null, null, null, null];
      this.grill = [0, 1, 2].map(() => ({ state: 'empty', progress: 0, burnWarnTimer: 0 }));
      this.fryer = [0, 1].map(() => ({ state: 'empty', progress: 0 }));
      this.fryTray = [false, false];
      this.soda = [0, 1].map(() => ({ state: 'empty', progress: 0, autoDelay: 0 }));
      this.assembly = { bun: false, patties: 0, cheese: false, lettuce: false, tomato: false };
      this.selectedItem = null;

      this.helpOpenFromPause = false;
      this.lastFrame = performance.now();

      // Mount Three.js 3D Bistro Scene
      this.scene3D = new BistroScene3D(
        this.dom.sceneContainer,
        (meta) => this.handle3DClick(meta),
        (meta) => this.handle3DHover(meta)
      );

      this.bindEvents();
      this.renderTitleHighScores();
      this.renderAllStations();
      this.renderCustomers();
      requestAnimationFrame((t) => this.loop(t));
    }

    /* ==================== 3D RAYCAST INTERACTIONS ==================== */
    handle3DClick(meta) {
      if (this.phase !== 'playing' || !meta) return;
      if (meta.kind === 'grill') {
        this.clickGrillSlot(meta.index);
      } else if (meta.kind === 'assembly') {
        this.toggleSelectBurger();
      } else if (meta.kind === 'ingredient') {
        this.addIngredient(meta.ing);
      } else if (meta.kind === 'trash') {
        this.clearAssembly(true);
      } else if (meta.kind === 'fryer') {
        this.clickFryerSlot(meta.index);
      } else if (meta.kind === 'tray') {
        this.clickTraySlot(meta.index);
      } else if (meta.kind === 'soda') {
        this.clickSodaSlot(meta.index);
      } else if (meta.kind === 'customer') {
        this.serveCustomer(meta.index);
      }
    }

    handle3DHover(meta) {
      if (this.phase !== 'playing' || !meta) {
        this.dom.hoverHint.classList.add('hidden');
        return;
      }
      let msg = '';
      if (meta.kind === 'grill') {
        const st = this.grill[meta.index].state;
        msg = st === 'empty' ? '🔥 Click: Drop Raw Patty (G)'
          : (st === 'cooked' || st === 'burning') ? '🥩 Click: Plate Cooked Patty (P)'
          : st === 'burnt' ? '🗑️ Click: Trash Burnt Patty'
          : '🔥 Searing patty... wait for green ring!';
      } else if (meta.kind === 'assembly') {
        msg = this.assemblyCount() > 0 ? '🍔 Click: Hold / Release Burger Plate' : '🍔 Assembly Board — Click bins or B/P/C/L/T';
      } else if (meta.kind === 'ingredient') {
        const labels = { bun: '🍞 Add Bun (B)', cheese: '🧀 Add Cheese (C)', lettuce: '🥬 Add Lettuce (L)', tomato: '🍅 Add Tomato (T)' };
        msg = labels[meta.ing] || '';
      } else if (meta.kind === 'trash') {
        msg = '🗑️ Click: Clear Assembly Board (X)';
      } else if (meta.kind === 'fryer') {
        const st = this.fryer[meta.index].state;
        msg = st === 'empty' ? '🍟 Click: Drop Fries Basket (F)'
          : st === 'ready' ? '🍟 Click: Move Crispy Fries to Warm Tray (F)'
          : '🍟 Frying golden fries...';
      } else if (meta.kind === 'tray') {
        msg = this.fryTray[meta.index] ? '🍟 Click: Hold Warm Fries' : 'Warm Holding Tray';
      } else if (meta.kind === 'soda') {
        const st = this.soda[meta.index].state;
        msg = st === 'empty' ? '🥤 Click: Pour Fizzy Soda (D)'
          : st === 'ready' ? '🥤 Click: Hold Chilled Soda'
          : '🥤 Pouring fizzy cola...';
      } else if (meta.kind === 'customer') {
        const c = this.customers[meta.index];
        if (c) {
          msg = this.canServeAnythingTo(c)
            ? `✨ Click: Serve ${c.patron.name}! (Key ${meta.index + 1})`
            : `${c.patron.name} — Seat ${meta.index + 1}`;
        }
      }

      if (msg) {
        this.dom.hoverHint.textContent = msg;
        this.dom.hoverHint.classList.remove('hidden');
      } else {
        this.dom.hoverHint.classList.add('hidden');
      }
    }

    /* ==================== EVENT BINDING ==================== */
    bindEvents() {
      const unlockAudio = () => this.sfx.init();
      window.addEventListener('pointerdown', unlockAudio, { once: true });
      window.addEventListener('keydown', unlockAudio, { once: true });

      // Title screen
      document.getElementById('btn-start-campaign').addEventListener('click', () => this.startNewRun('campaign'));
      document.getElementById('btn-start-endless').addEventListener('click', () => this.startNewRun('endless'));

      // HUD controls
      this.dom.btnMute.addEventListener('click', () => this.toggleMute());
      this.dom.btnPause.addEventListener('click', () => this.togglePause());
      document.getElementById('btn-help').addEventListener('click', () => this.openHelp());
      document.getElementById('btn-close-help').addEventListener('click', () => this.closeHelp());

      // Pause modal
      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-restart-run').addEventListener('click', () => {
        this.restoreShiftSnapshot();
        this.hideOverlays();
        this.startShift();
      });
      document.getElementById('btn-quit-menu').addEventListener('click', () => this.returnToTitle());

      // Shop modal
      document.getElementById('btn-shop-menu').addEventListener('click', () => this.returnToTitle());
      document.getElementById('btn-shop-next').addEventListener('click', () => {
        this.dayIndex++;
        this.hideOverlays();
        this.startShift();
      });

      // End modal
      document.getElementById('btn-end-retry').addEventListener('click', () => {
        this.hideOverlays();
        if (this.lastEndWasVictory) {
          this.startNewRun('campaign');
        } else if (this.mode === 'endless') {
          this.startNewRun('endless');
        } else {
          this.restoreShiftSnapshot();
          this.startShift();
        }
      });
      document.getElementById('btn-end-endless').addEventListener('click', () => {
        this.mode = 'endless';
        this.dayIndex = 0;
        this.lives = 3;
        this.totalRunCash = 0;
        this.totalRunServed = 0;
        this.maxStreak = 0;
        this.hideOverlays();
        this.startShift();
      });
      document.getElementById('btn-end-menu').addEventListener('click', () => this.returnToTitle());

      // Projected Customer Order Bubbles Click
      this.dom.customerSlots.forEach((slotEl, idx) => {
        slotEl.addEventListener('click', () => {
          if (this.phase !== 'playing') return;
          this.serveCustomer(idx);
        });
      });

      // Bottom Quick-Action Dock Buttons
      document.getElementById('btn-raw-patty').addEventListener('click', () => {
        if (this.phase !== 'playing') return;
        if (!this.dropPattyOnGrill()) this.moveFirstCookedPattyToBoard();
      });
      document.getElementById('btn-ing-bun').addEventListener('click', () => this.addIngredient('bun'));
      document.getElementById('btn-ing-patty').addEventListener('click', () => {
        if (this.phase !== 'playing') return;
        this.moveFirstCookedPattyToBoard();
      });
      document.getElementById('btn-ing-cheese').addEventListener('click', () => this.addIngredient('cheese'));
      document.getElementById('btn-ing-lettuce').addEventListener('click', () => this.addIngredient('lettuce'));
      document.getElementById('btn-ing-tomato').addEventListener('click', () => this.addIngredient('tomato'));
      document.getElementById('btn-ing-clear').addEventListener('click', () => this.clearAssembly(true));
      document.getElementById('btn-drop-fries').addEventListener('click', () => {
        if (this.phase !== 'playing') return;
        this.actionFryerKey();
      });
      document.getElementById('btn-pour-soda').addEventListener('click', () => {
        if (this.phase !== 'playing') return;
        this.pourFirstEmptySoda();
      });
      this.dom.serveDockBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          if (this.phase !== 'playing') return;
          this.serveCustomer(idx);
        });
      });

      // Keyboard shortcuts
      window.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();

        if (key === 'm') {
          this.toggleMute();
          return;
        }
        if (key === '?' || key === '/') {
          if (this.dom.overlayHelp.classList.contains('active')) {
            this.closeHelp();
          } else {
            this.openHelp();
          }
          return;
        }
        if (key === 'escape') {
          if (this.dom.overlayHelp.classList.contains('active')) {
            this.closeHelp();
            return;
          }
          if (this.phase === 'playing' || this.phase === 'paused') {
            this.togglePause();
          }
          return;
        }
        if (key === ' ') {
          if (this.phase === 'playing' || this.phase === 'paused') {
            e.preventDefault();
            this.togglePause();
          }
          return;
        }

        if (this.phase !== 'playing') return;

        if (key === 'g') {
          if (!this.dropPattyOnGrill()) {
            this.moveFirstCookedPattyToBoard();
          }
        } else if (key === 'p') {
          this.moveFirstCookedPattyToBoard();
        } else if (key === 'b') {
          this.addIngredient('bun');
        } else if (key === 'c') {
          this.addIngredient('cheese');
        } else if (key === 'l') {
          this.addIngredient('lettuce');
        } else if (key === 't') {
          this.addIngredient('tomato');
        } else if (key === 'x' || key === 'backspace') {
          this.clearAssembly(true);
        } else if (key === 'f') {
          this.actionFryerKey();
        } else if (key === 'd') {
          this.pourFirstEmptySoda();
        } else if (key >= '1' && key <= '4') {
          this.serveCustomer(Number(key) - 1);
        }
      });
    }

    /* ==================== GAME FLOW ==================== */
    startNewRun(mode) {
      this.mode = mode;
      this.dayIndex = 0;
      this.wallet = 0;
      this.totalRunCash = 0;
      this.totalRunServed = 0;
      this.shiftStartWallet = 0;
      this.shiftStartTotalCash = 0;
      this.shiftStartTotalServed = 0;
      this.lastEndWasVictory = false;
      this.upgrades = { grill: 0, prep: 0, autoDrink: 0, ambience: 0 };
      this.lives = 3;
      this.maxStreak = 0;
      this.hideOverlays();
      this.startShift();
    }

    restoreShiftSnapshot() {
      this.wallet = this.shiftStartWallet;
      this.totalRunCash = this.shiftStartTotalCash;
      this.totalRunServed = this.shiftStartTotalServed;
    }

    startShift() {
      this.phase = 'playing';
      this.shiftStartWallet = this.wallet;
      this.shiftStartTotalCash = this.totalRunCash;
      this.shiftStartTotalServed = this.totalRunServed;

      for (let i = 0; i < 4; i++) {
        this.customers[i] = null;
        this.scene3D.removeCustomer3D(i, false);
      }

      this.grill.forEach((s) => { s.state = 'empty'; s.progress = 0; s.burnWarnTimer = 0; });
      this.fryer.forEach((f) => { f.state = 'empty'; f.progress = 0; });
      this.fryTray = [false, false];
      this.soda.forEach((d) => { d.state = 'empty'; d.progress = 0; d.autoDelay = 0.5; });
      this.clearAssembly(false);
      this.selectedItem = null;

      this.shiftCash = 0;
      this.shiftTips = 0;
      this.shiftServed = 0;
      this.shiftMissed = 0;
      this.streak = 0;
      this.shiftMaxStreak = 0;
      this.spawnTimer = 0.55;

      if (this.mode === 'campaign') {
        const cfg = SHIFT_DAYS[this.dayIndex];
        this.shiftDuration = cfg.duration;
        this.shiftTime = cfg.duration;
        this.shiftGoal = cfg.goal;
        this.dom.hudShiftBadge.textContent = cfg.title.toUpperCase();
        this.dom.hudLivesPill.classList.add('hidden');
        this.dom.hudTimerLabel.textContent = 'SHIFT';
        this.dom.hudCashLabel.textContent = `GOAL $${cfg.goal}`;
      } else {
        const wave = this.dayIndex + 1;
        this.shiftDuration = 55;
        this.shiftTime = 55;
        this.shiftGoal = 0;
        this.dom.hudShiftBadge.textContent = `ENDLESS BLITZ · WAVE ${wave}`;
        this.dom.hudLivesPill.classList.remove('hidden');
        this.dom.hudTimerLabel.textContent = `WAVE ${wave}`;
        this.dom.hudCashLabel.textContent = 'RUN CASH';
      }

      if (this.upgrades.autoDrink > 0) {
        this.dom.autoDrinkStatus.textContent = `🥤 Auto-Pour Lv.${this.upgrades.autoDrink}`;
        this.dom.autoDrinkStatus.classList.remove('hidden');
      } else {
        this.dom.autoDrinkStatus.classList.add('hidden');
      }

      this.sfx.playFanfare();
      this.renderHUD();
      this.renderAllStations();
      this.renderCustomers();
      this.updateHoldingIndicator();
    }

    getCurrentDifficulty() {
      if (this.mode === 'campaign') {
        const cfg = SHIFT_DAYS[this.dayIndex];
        const progress = 1 - this.shiftTime / this.shiftDuration;
        const maxC = progress > 0.65 ? cfg.lateMaxCustomers : cfg.maxCustomers;
        return {
          maxCustomers: maxC,
          spawnMin: cfg.spawnMin,
          spawnMax: cfg.spawnMax,
          patience: cfg.patience * (1 + this.upgrades.ambience * 0.18),
          friesChance: cfg.friesChance,
          sodaChance: cfg.sodaChance,
          maxDayTier: cfg.maxDayTier
        };
      }
      const wave = this.dayIndex;
      return {
        maxCustomers: wave === 0 ? 3 : 4,
        spawnMin: Math.max(2.1, 4.4 - wave * 0.38),
        spawnMax: Math.max(3.0, 5.8 - wave * 0.42),
        patience: Math.max(17, 31 - wave * 2.1) * (1 + this.upgrades.ambience * 0.18),
        friesChance: Math.min(0.8, 0.5 + wave * 0.08),
        sodaChance: Math.min(0.75, 0.45 + wave * 0.08),
        maxDayTier: wave === 0 ? 1 : (wave === 1 ? 2 : 3)
      };
    }

    hideOverlays() {
      [this.dom.overlayTitle, this.dom.overlayShop, this.dom.overlayEnd, this.dom.overlayPause, this.dom.overlayHelp]
        .forEach((el) => el.classList.remove('active'));
    }

    returnToTitle() {
      this.phase = 'title';
      this.dom.hoverHint.classList.add('hidden');
      this.hideOverlays();
      this.renderTitleHighScores();
      this.dom.overlayTitle.classList.add('active');
    }

    toggleMute() {
      const muted = this.sfx.toggleMute();
      this.dom.btnMute.textContent = muted ? '🔇 Muted' : '🔊 SFX';
    }

    togglePause() {
      if (this.phase === 'playing') {
        this.phase = 'paused';
        this.dom.hoverHint.classList.add('hidden');
        this.dom.overlayPause.classList.add('active');
        this.dom.btnPause.textContent = '▶ Resume';
      } else if (this.phase === 'paused') {
        this.phase = 'playing';
        this.dom.overlayPause.classList.remove('active');
        this.dom.btnPause.textContent = '⏸ Pause';
        this.lastFrame = performance.now();
      }
    }

    openHelp() {
      this.helpOpenFromPause = this.phase === 'playing';
      if (this.phase === 'playing') {
        this.phase = 'paused';
      }
      this.dom.overlayHelp.classList.add('active');
    }

    closeHelp() {
      this.dom.overlayHelp.classList.remove('active');
      if (this.helpOpenFromPause) {
        this.phase = 'playing';
        this.lastFrame = performance.now();
        this.helpOpenFromPause = false;
      }
    }

    /* ==================== CUSTOMER SPAWNING & ORDERS ==================== */
    spawnCustomer() {
      const openSlots = [];
      for (let i = 0; i < 4; i++) {
        if (!this.customers[i]) openSlots.push(i);
      }
      if (openSlots.length === 0) return;

      const diff = this.getCurrentDifficulty();
      const occupiedCount = 4 - openSlots.length;
      if (occupiedCount >= diff.maxCustomers) return;

      const slotIndex = openSlots[Math.floor(Math.random() * openSlots.length)];
      const eligibleRecipes = BURGER_RECIPES.filter((r) => r.minDay <= diff.maxDayTier);
      const recipe = eligibleRecipes[Math.floor(Math.random() * eligibleRecipes.length)];

      const wantsFries = Math.random() < diff.friesChance;
      const wantsSoda = Math.random() < diff.sodaChance;

      const activeNames = new Set(this.customers.filter(Boolean).map((c) => c.patron.name));
      const pool = PATRONS.filter((p) => !activeNames.has(p.name));
      const patron = (pool.length ? pool : PATRONS)[Math.floor(Math.random() * (pool.length || PATRONS.length))];

      const maxPatience = diff.patience + (wantsFries ? 3 : 0) + (wantsSoda ? 2 : 0) + (recipe.patties >= 2 ? 4 : 0);

      this.customers[slotIndex] = {
        id: this.nextCustomerId++,
        slotIndex,
        patron,
        burger: { ...recipe, served: false },
        fries: wantsFries ? { needed: true, served: false } : null,
        soda: wantsSoda ? { needed: true, served: false } : null,
        patience: maxPatience,
        maxPatience,
        mood: 'happy'
      };

      this.scene3D.spawnCustomer3D(slotIndex, patron);
      this.sfx.playDing(0.85);
      this.renderCustomerSlot(slotIndex);
      this.updateAssemblyMatchTag();
    }

    /* ==================== KITCHEN STATIONS LOGIC ==================== */
    getGrillCookDuration() {
      return 4.6 / (1 + this.upgrades.grill * 0.22);
    }

    getGrillSafeWindow() {
      return 5.4 + this.upgrades.grill * 1.2;
    }

    getFryDuration() {
      return 4.2 / (1 + this.upgrades.prep * 0.24);
    }

    getSodaDuration() {
      const prepBoost = 1 + this.upgrades.prep * 0.24;
      const autoBoost = this.upgrades.autoDrink >= 2 ? 1.45 : 1;
      return 3.0 / (prepBoost * autoBoost);
    }

    // Grill
    dropPattyOnGrill(specificIndex = -1) {
      const idx = specificIndex >= 0
        ? (this.grill[specificIndex].state === 'empty' ? specificIndex : -1)
        : this.grill.findIndex((s) => s.state === 'empty');

      if (idx === -1) return false;

      this.grill[idx] = { state: 'raw', progress: 0, burnWarnTimer: 0 };
      this.sfx.playSizzle();
      const gv = this.scene3D.grillVisuals[idx];
      if (gv) this.scene3D.spawn3DParticles(gv.worldPos, 'steam', 5);
      this.renderAllStations();
      return true;
    }

    clickGrillSlot(idx) {
      const slot = this.grill[idx];
      const gv = this.scene3D.grillVisuals[idx];
      const pt = gv ? this.scene3D.projectToScreen(gv.worldPos) : null;

      if (slot.state === 'empty') {
        this.dropPattyOnGrill(idx);
      } else if (slot.state === 'cooked' || slot.state === 'burning') {
        this.moveGrillPattyToBoard(idx);
      } else if (slot.state === 'burnt') {
        slot.state = 'empty';
        slot.progress = 0;
        this.sfx.playTrash();
        if (gv) this.scene3D.spawn3DParticles(gv.worldPos, 'smoke', 7);
        this.popups.spawnPopup(pt, 'Trashed', '#d8d8d8', 14);
        this.renderAllStations();
      } else {
        this.popups.spawnPopup(pt, 'Still sizzling...', '#ffd046', 13);
      }
    }

    moveFirstCookedPattyToBoard() {
      let idx = this.grill.findIndex((s) => s.state === 'burning');
      if (idx === -1) idx = this.grill.findIndex((s) => s.state === 'cooked');
      if (idx === -1) {
        const pt = this.scene3D.projectToScreen(this.scene3D.assemblyWorldPos);
        this.popups.spawnPopup(pt, 'No cooked patty!', '#ff8e6b', 14);
        this.sfx.playBuzzer();
        return false;
      }
      return this.moveGrillPattyToBoard(idx);
    }

    moveGrillPattyToBoard(idx) {
      if (this.assembly.patties >= 2) {
        const pt = this.scene3D.projectToScreen(this.scene3D.assemblyWorldPos);
        this.popups.spawnPopup(pt, 'Max 2 patties!', '#ff8e6b', 14);
        this.sfx.playBuzzer();
        return false;
      }
      const slot = this.grill[idx];
      slot.state = 'empty';
      slot.progress = 0;
      this.assembly.patties++;
      this.sfx.playPlop(this.assemblyCount());
      this.scene3D.syncBurgerStack(this.assembly, true);
      this.scene3D.spawn3DParticles(this.scene3D.assemblyWorldPos, 'sparkle', 6);
      this.renderAllStations();
      this.renderCustomers();
      return true;
    }

    // Assembly Board
    assemblyCount() {
      return (this.assembly.bun ? 1 : 0)
        + this.assembly.patties
        + (this.assembly.cheese ? 1 : 0)
        + (this.assembly.lettuce ? 1 : 0)
        + (this.assembly.tomato ? 1 : 0);
    }

    addIngredient(ing) {
      if (this.phase !== 'playing') return;
      if (this.assembly[ing]) {
        const pt = this.scene3D.projectToScreen(this.scene3D.assemblyWorldPos);
        this.popups.spawnPopup(pt, `Already has ${ing}!`, '#ffd046', 13);
        return;
      }
      this.assembly[ing] = true;
      this.sfx.playPlop(this.assemblyCount());
      this.scene3D.syncBurgerStack(this.assembly, true);
      this.renderAllStations();
      this.renderCustomers();
    }

    clearAssembly(withFx = false) {
      const hadAnything = this.assemblyCount() > 0;
      this.assembly = { bun: false, patties: 0, cheese: false, lettuce: false, tomato: false };
      if (this.selectedItem && this.selectedItem.type === 'burger') {
        this.selectedItem = null;
      }
      this.scene3D.syncBurgerStack(this.assembly, false);
      if (withFx && hadAnything) {
        this.sfx.playTrash();
        this.scene3D.spawn3DParticles(this.scene3D.assemblyWorldPos, 'steam', 6);
      }
      this.renderAllStations();
      this.renderCustomers();
      this.updateHoldingIndicator();
    }

    toggleSelectBurger() {
      if (this.assemblyCount() === 0) return;
      if (this.selectedItem && this.selectedItem.type === 'burger') {
        this.selectedItem = null;
      } else {
        this.selectedItem = { type: 'burger' };
        this.sfx.playPlop(4);
      }
      this.renderAllStations();
      this.renderCustomers();
      this.updateHoldingIndicator();
    }

    burgerMatchesRecipe(recipe) {
      if (!recipe) return false;
      return this.assembly.bun === recipe.bun
        && this.assembly.patties === recipe.patties
        && this.assembly.cheese === recipe.cheese
        && this.assembly.lettuce === recipe.lettuce
        && this.assembly.tomato === recipe.tomato;
    }

    identifyAssembledBurger() {
      return BURGER_RECIPES.find((r) => this.burgerMatchesRecipe(r)) || null;
    }

    hasAnyBurgerMatch() {
      for (let i = 0; i < 4; i++) {
        const c = this.customers[i];
        if (c && !c.burger.served && this.burgerMatchesRecipe(c.burger)) return true;
      }
      return false;
    }

    // Fryer & Holding Tray
    actionFryerKey() {
      const readyIdx = this.fryer.findIndex((f) => f.state === 'ready');
      const freeTray = this.fryTray.findIndex((t) => !t);
      if (readyIdx !== -1 && freeTray !== -1) {
        this.moveFriesToTray(readyIdx);
        return;
      }
      const emptyBasket = this.fryer.findIndex((f) => f.state === 'empty');
      if (emptyBasket !== -1) {
        this.dropFries(emptyBasket);
      } else if (readyIdx !== -1) {
        this.selectedItem = { type: 'fries', source: 'fryer', index: readyIdx };
        this.renderAllStations();
        this.renderCustomers();
        this.updateHoldingIndicator();
      }
    }

    dropFries(idx) {
      this.fryer[idx] = { state: 'cooking', progress: 0 };
      this.sfx.playFryDrop();
      const fv = this.scene3D.fryerVisuals[idx];
      if (fv) this.scene3D.spawn3DParticles(fv.worldPos, 'oil', 6);
      this.renderAllStations();
    }

    moveFriesToTray(fryerIdx) {
      const trayIdx = this.fryTray.findIndex((t) => !t);
      if (trayIdx === -1) {
        this.selectedItem = { type: 'fries', source: 'fryer', index: fryerIdx };
        const fv = this.scene3D.fryerVisuals[fryerIdx];
        this.popups.spawnPopup(fv ? this.scene3D.projectToScreen(fv.worldPos) : null, 'Holding Fries!', '#ffd046', 14);
        this.renderAllStations();
        this.renderCustomers();
        this.updateHoldingIndicator();
        return;
      }
      this.fryer[fryerIdx] = { state: 'empty', progress: 0 };
      this.fryTray[trayIdx] = true;
      this.sfx.playPlop(3);
      const tv = this.scene3D.trayVisuals[trayIdx];
      if (tv) this.scene3D.spawn3DParticles(tv.worldPos, 'sparkle', 6);
      this.renderAllStations();
      this.renderCustomers();
    }

    clickFryerSlot(idx) {
      const f = this.fryer[idx];
      if (f.state === 'empty') {
        this.dropFries(idx);
      } else if (f.state === 'ready') {
        this.moveFriesToTray(idx);
      }
    }

    clickTraySlot(idx) {
      if (!this.fryTray[idx]) return;
      if (this.selectedItem && this.selectedItem.type === 'fries' && this.selectedItem.source === 'tray' && this.selectedItem.index === idx) {
        this.selectedItem = null;
      } else {
        this.selectedItem = { type: 'fries', source: 'tray', index: idx };
        this.sfx.playPlop(4);
      }
      this.renderAllStations();
      this.renderCustomers();
      this.updateHoldingIndicator();
    }

    // Soda Dispenser
    pourFirstEmptySoda() {
      const idx = this.soda.findIndex((s) => s.state === 'empty');
      if (idx !== -1) {
        this.pourSoda(idx);
      }
    }

    pourSoda(idx) {
      this.soda[idx] = { state: 'pouring', progress: 0, autoDelay: 0 };
      this.sfx.playSodaFizz();
      const sv = this.scene3D.sodaVisuals[idx];
      if (sv) this.scene3D.spawn3DParticles(sv.worldPos, 'fizz', 6);
      this.renderAllStations();
    }

    clickSodaSlot(idx) {
      const s = this.soda[idx];
      if (s.state === 'empty') {
        this.pourSoda(idx);
      } else if (s.state === 'ready') {
        if (this.selectedItem && this.selectedItem.type === 'soda' && this.selectedItem.index === idx) {
          this.selectedItem = null;
        } else {
          this.selectedItem = { type: 'soda', index: idx };
          this.sfx.playPlop(5);
        }
        this.renderAllStations();
        this.renderCustomers();
        this.updateHoldingIndicator();
      }
    }

    /* ==================== SERVING CUSTOMERS ==================== */
    hasReadyFries() {
      const trayIdx = this.fryTray.findIndex((t) => t);
      if (trayIdx !== -1) return { source: 'tray', index: trayIdx };
      const fryerIdx = this.fryer.findIndex((f) => f.state === 'ready');
      if (fryerIdx !== -1) return { source: 'fryer', index: fryerIdx };
      return null;
    }

    hasReadySoda() {
      const idx = this.soda.findIndex((s) => s.state === 'ready');
      return idx !== -1 ? idx : -1;
    }

    canServeAnythingTo(cust) {
      if (!cust) return false;
      if (this.selectedItem) {
        if (this.selectedItem.type === 'burger') {
          return !cust.burger.served && this.burgerMatchesRecipe(cust.burger);
        }
        if (this.selectedItem.type === 'fries') {
          return Boolean(cust.fries && !cust.fries.served);
        }
        if (this.selectedItem.type === 'soda') {
          return Boolean(cust.soda && !cust.soda.served);
        }
        return false;
      }
      if (!cust.burger.served && this.burgerMatchesRecipe(cust.burger)) return true;
      if (cust.fries && !cust.fries.served && this.hasReadyFries()) return true;
      if (cust.soda && !cust.soda.served && this.hasReadySoda() !== -1) return true;
      return false;
    }

    serveCustomer(slotIndex) {
      const cust = this.customers[slotIndex];
      const slotEl = this.dom.customerSlots[slotIndex];
      if (!cust) return;

      let servedKind = null;

      if (this.selectedItem) {
        if (this.selectedItem.type === 'burger') {
          if (!cust.burger.served && this.burgerMatchesRecipe(cust.burger)) {
            cust.burger.served = true;
            this.clearAssembly(false);
            servedKind = 'burger';
          } else {
            this.feedbackWrong(slotIndex, cust.burger.served ? 'Already has burger!' : this.explainBurgerDiff(cust.burger));
            return;
          }
        } else if (this.selectedItem.type === 'fries') {
          if (cust.fries && !cust.fries.served) {
            if (this.selectedItem.source === 'tray') {
              this.fryTray[this.selectedItem.index] = false;
            } else {
              this.fryer[this.selectedItem.index] = { state: 'empty', progress: 0 };
            }
            cust.fries.served = true;
            servedKind = 'fries';
          } else {
            this.feedbackWrong(slotIndex, 'No fries ordered!');
            return;
          }
        } else if (this.selectedItem.type === 'soda') {
          if (cust.soda && !cust.soda.served) {
            this.soda[this.selectedItem.index] = { state: 'empty', progress: 0, autoDelay: 0.45 };
            cust.soda.served = true;
            servedKind = 'soda';
          } else {
            this.feedbackWrong(slotIndex, 'No soda ordered!');
            return;
          }
        }
        this.selectedItem = null;
      } else {
        if (!cust.burger.served && this.burgerMatchesRecipe(cust.burger)) {
          cust.burger.served = true;
          this.clearAssembly(false);
          servedKind = 'burger';
        } else if (cust.fries && !cust.fries.served && this.hasReadyFries()) {
          const fr = this.hasReadyFries();
          if (fr.source === 'tray') {
            this.fryTray[fr.index] = false;
          } else {
            this.fryer[fr.index] = { state: 'empty', progress: 0 };
          }
          cust.fries.served = true;
          servedKind = 'fries';
        } else if (cust.soda && !cust.soda.served && this.hasReadySoda() !== -1) {
          const sIdx = this.hasReadySoda();
          this.soda[sIdx] = { state: 'empty', progress: 0, autoDelay: 0.45 };
          cust.soda.served = true;
          servedKind = 'soda';
        } else {
          if (!cust.burger.served && this.assemblyCount() > 0) {
            this.feedbackWrong(slotIndex, this.explainBurgerDiff(cust.burger));
          } else {
            this.feedbackWrong(slotIndex, 'Prep order items first!');
          }
          return;
        }
      }

      cust.patience = Math.min(cust.maxPatience, cust.patience + 3.5);

      const allDone = cust.burger.served
        && (!cust.fries || cust.fries.served)
        && (!cust.soda || cust.soda.served);

      if (allDone) {
        this.completeOrder(slotIndex, cust);
      } else {
        this.sfx.playServeItem();
        this.scene3D.triggerCustomerBounce(slotIndex, false);
        const wpos = this.scene3D.getCustomerWorldPos(slotIndex);
        this.scene3D.spawn3DParticles(wpos, 'sparkle', 9);
        const pt = this.scene3D.projectToScreen(wpos);
        const label = servedKind === 'burger' ? 'Burger Served!' : (servedKind === 'fries' ? 'Fries Served!' : 'Soda Served!');
        this.popups.spawnPopup(pt, label, '#7df2a4', 16);
        this.renderCustomerSlot(slotIndex);
      }

      if (slotEl) slotEl.classList.remove('shake');
      this.renderAllStations();
      this.renderCustomers();
      this.updateHoldingIndicator();
    }

    explainBurgerDiff(target) {
      if (!this.assembly.bun) return 'Needs Bun (B)!';
      if (this.assembly.patties < target.patties) return target.patties === 2 ? 'Needs 2 Patties!' : 'Needs Cooked Patty!';
      if (this.assembly.patties > target.patties) return 'Too many patties!';
      if (target.cheese && !this.assembly.cheese) return 'Needs Cheese (C)!';
      if (!target.cheese && this.assembly.cheese) return 'No Cheese!';
      if (target.lettuce && !this.assembly.lettuce) return 'Needs Lettuce (L)!';
      if (!target.lettuce && this.assembly.lettuce) return 'No Lettuce!';
      if (target.tomato && !this.assembly.tomato) return 'Needs Tomato (T)!';
      if (!target.tomato && this.assembly.tomato) return 'No Tomato!';
      return 'Recipe mismatch!';
    }

    feedbackWrong(slotIndex, msg) {
      this.sfx.playBuzzer();
      const slotEl = this.dom.customerSlots[slotIndex];
      const pt = this.scene3D.getCustomerHeadScreenPos(slotIndex);
      this.popups.spawnPopup({ x: pt.x, y: pt.y - 18 }, msg, '#ff6b6b', 15);
      slotEl.classList.remove('shake');
      void slotEl.offsetWidth;
      slotEl.classList.add('shake');
    }

    getComboMultiplier(streak) {
      if (streak <= 1) return 1.0;
      if (streak === 2) return 1.25;
      if (streak === 3) return 1.5;
      if (streak === 4) return 1.75;
      return 2.0;
    }

    completeOrder(slotIndex, cust) {
      this.streak++;
      if (this.streak > this.shiftMaxStreak) this.shiftMaxStreak = this.streak;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;

      const basePrice = cust.burger.price
        + (cust.fries ? FRIES_PRICE : 0)
        + (cust.soda ? SODA_PRICE : 0);

      const patienceRatio = cust.patience / cust.maxPatience;
      const tipBonus = this.upgrades.ambience * 2;
      let speedTip = 0;
      let tipLabel = '';
      if (patienceRatio >= 0.65) {
        speedTip = 5 + tipBonus;
        tipLabel = `FAST TIP +$${speedTip}!`;
      } else if (patienceRatio >= 0.35) {
        speedTip = 3 + Math.floor(tipBonus * 0.75);
        tipLabel = `TIP +$${speedTip}`;
      } else if (patienceRatio >= 0.14) {
        speedTip = 1 + Math.floor(tipBonus * 0.5);
      }

      const mult = this.getComboMultiplier(this.streak);
      const earned = Math.round((basePrice + speedTip) * mult);

      this.shiftCash += earned;
      this.shiftTips += speedTip;
      this.wallet += earned;
      this.totalRunCash += earned;
      this.shiftServed++;
      this.totalRunServed++;

      // Juicy SFX & 3D Confetti + Popups
      this.sfx.playKaChing();
      if (this.streak >= 2) {
        setTimeout(() => this.sfx.playComboChime(this.streak), 90);
        this.scene3D.triggerShake(0.11);
      }

      const wpos = this.scene3D.getCustomerWorldPos(slotIndex);
      this.scene3D.spawn3DParticles(wpos, 'confetti', 22);
      const pt = this.scene3D.projectToScreen(wpos);
      this.popups.spawnPopup({ x: pt.x, y: pt.y - 16 }, `+$${earned}`, '#7df2a4', 26);
      if (this.streak >= 2) {
        this.popups.spawnPopup({ x: pt.x, y: pt.y - 48 }, `${mult.toFixed(2).replace(/\.00$/, '')}x COMBO!`, '#ffd046', 18);
      } else if (tipLabel) {
        this.popups.spawnPopup({ x: pt.x, y: pt.y - 46 }, tipLabel, '#ffe175', 15);
      }

      this.scene3D.removeCustomer3D(slotIndex, true, true);
      this.customers[slotIndex] = null;
      this.spawnTimer = Math.min(this.spawnTimer, 1.35);

      this.renderHUD();
      this.renderCustomerSlot(slotIndex);
    }

    handleCustomerWalkout(slotIndex) {
      const wpos = this.scene3D.getCustomerWorldPos(slotIndex);
      const pt = this.scene3D.projectToScreen(wpos);
      this.scene3D.spawn3DParticles(wpos, 'angry', 14);
      this.scene3D.removeCustomer3D(slotIndex, true, false);
      this.scene3D.triggerShake(0.16);

      this.customers[slotIndex] = null;
      this.shiftMissed++;
      this.streak = 0;

      this.sfx.playCustomerSigh();
      this.popups.spawnPopup(pt, 'STORMED OUT!', '#ff5964', 19);

      if (this.mode === 'endless') {
        this.lives--;
        if (this.lives <= 0) {
          this.renderHUD();
          this.renderCustomerSlot(slotIndex);
          this.finishShiftOrWave(true);
          return;
        }
      }

      this.renderHUD();
      this.renderCustomerSlot(slotIndex);
    }

    /* ==================== SHIFT END & UPGRADE SHOP ==================== */
    finishShiftOrWave(endlessDefeat = false) {
      this.phase = 'shop';
      this.selectedItem = null;
      this.dom.hoverHint.classList.add('hidden');
      this.updateSaveRecords();

      if (this.mode === 'endless') {
        if (endlessDefeat) {
          this.showEndScreen(false, 'Endless Shift Over!', 'Three impatient guests walked out, but your kitchen put up a legendary rush!');
          return;
        }
        this.openUpgradeShop(`WAVE ${this.dayIndex + 1} COMPLETE!`, `Wave ${this.dayIndex + 1} Survived!`, `Start Wave ${this.dayIndex + 2} →`);
        return;
      }

      const cfg = SHIFT_DAYS[this.dayIndex];
      const passed = this.shiftCash >= cfg.goal;

      if (!passed) {
        this.showEndScreen(
          false,
          `Day ${cfg.day} Goal Missed`,
          `You earned $${this.shiftCash} out of the $${cfg.goal} target. Your upgrades are saved — give Day ${cfg.day} another shot!`
        );
        return;
      }

      if (cfg.day > this.save.daysCleared) {
        this.save.daysCleared = cfg.day;
        writeSave(this.save);
      }

      if (this.dayIndex >= SHIFT_DAYS.length - 1) {
        this.sfx.playFanfare();
        this.showEndScreen(
          true,
          '🏆 MASTER CHEF VICTORY!',
          `You conquered all 3 escalating Bistro Blitz shifts with $${this.totalRunCash} total revenue and ${this.totalRunServed} happy orders!`
        );
      } else {
        this.sfx.playFanfare();
        const nextDay = SHIFT_DAYS[this.dayIndex + 1];
        this.openUpgradeShop(
          `DAY ${cfg.day} CLEARED!`,
          `Day ${cfg.day} Complete!`,
          `Start ${nextDay.title} →`
        );
      }
    }

    updateSaveRecords() {
      let dirty = false;
      if (this.mode === 'campaign' && this.totalRunCash > this.save.bestCampaign) {
        this.save.bestCampaign = this.totalRunCash;
        dirty = true;
      }
      if (this.mode === 'endless' && this.totalRunCash > this.save.bestEndless) {
        this.save.bestEndless = this.totalRunCash;
        dirty = true;
      }
      if (this.maxStreak > this.save.bestStreak) {
        this.save.bestStreak = this.maxStreak;
        dirty = true;
      }
      if (dirty) writeSave(this.save);
    }

    openUpgradeShop(kicker, title, nextBtnLabel) {
      document.getElementById('shop-kicker').textContent = kicker;
      document.getElementById('shop-title').textContent = title;
      document.getElementById('shop-wallet').textContent = `$${this.wallet}`;
      document.getElementById('sum-cash').textContent = `$${this.shiftCash}`;
      document.getElementById('sum-served').textContent = String(this.shiftServed);
      document.getElementById('sum-tips').textContent = `$${this.shiftTips}`;
      document.getElementById('sum-combo').textContent = `${this.shiftMaxStreak}x`;
      document.getElementById('sum-missed').textContent = String(this.shiftMissed);
      document.getElementById('btn-shop-next').textContent = nextBtnLabel;

      this.renderShopUpgrades();
      this.dom.overlayShop.classList.add('active');
    }

    renderShopUpgrades() {
      const grid = document.getElementById('upgrade-grid');
      document.getElementById('shop-wallet').textContent = `$${this.wallet}`;
      grid.innerHTML = '';

      UPGRADE_CATALOG.forEach((upg) => {
        const lvl = this.upgrades[upg.id];
        const isMax = lvl >= upg.maxLevel;
        const cost = isMax ? 0 : upg.costs[lvl];
        const canAfford = !isMax && this.wallet >= cost;

        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.innerHTML = `
          <div>
            <div class="upgrade-top">
              <span class="upgrade-name">${upg.name}</span>
              <span class="upgrade-lvl">Lv ${lvl}/${upg.maxLevel}</span>
            </div>
            <p class="upgrade-desc">${isMax ? 'Maxed out! Kitchen running at peak efficiency.' : upg.desc(lvl)}</p>
          </div>
          <button class="upgrade-buy-btn ${isMax ? 'maxed' : ''}" ${isMax || !canAfford ? 'disabled' : ''}>
            ${isMax ? '★ MAXED' : `Upgrade — $${cost}`}
          </button>
        `;

        const btn = card.querySelector('.upgrade-buy-btn');
        if (!isMax) {
          btn.addEventListener('click', () => {
            if (this.wallet < cost) return;
            this.wallet -= cost;
            this.upgrades[upg.id]++;
            this.sfx.playKaChing();
            this.renderShopUpgrades();
          });
        }
        grid.appendChild(card);
      });
    }

    showEndScreen(isVictory, title, message) {
      this.phase = 'ended';
      this.lastEndWasVictory = isVictory;
      document.getElementById('end-kicker').textContent = isVictory ? 'CAMPAIGN COMPLETE' : 'SHIFT OVER';
      document.getElementById('end-title').textContent = title;
      document.getElementById('end-message').textContent = message;
      document.getElementById('end-cash').textContent = `$${this.totalRunCash}`;
      document.getElementById('end-served').textContent = String(this.totalRunServed);
      document.getElementById('end-streak').textContent = `${this.maxStreak}`;
      const best = this.mode === 'endless' ? this.save.bestEndless : this.save.bestCampaign;
      document.getElementById('end-record').textContent = `$${best}`;

      const retryBtn = document.getElementById('btn-end-retry');
      const endlessBtn = document.getElementById('btn-end-endless');
      if (isVictory) {
        retryBtn.textContent = 'Play Day 1 Again';
        endlessBtn.classList.remove('hidden');
      } else {
        retryBtn.textContent = this.mode === 'endless' ? 'Play Endless Again' : `Retry Day ${this.dayIndex + 1}`;
        endlessBtn.classList.add('hidden');
      }

      this.dom.overlayEnd.classList.add('active');
    }

    /* ==================== GAME LOOP (60FPS) ==================== */
    loop(now) {
      const dt = Math.min(0.1, Math.max(0, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      if (this.phase === 'playing') {
        this.update(dt);
      }

      // Render 3D Bistro Kitchen every frame (even gently animated behind title screen)
      this.scene3D.update(dt, {
        grill: this.grill,
        fryer: this.fryer,
        fryTray: this.fryTray,
        soda: this.soda,
        customers: this.customers,
        selectedItem: this.selectedItem,
        sodaDuration: this.getSodaDuration(),
        hasBurgerMatch: this.hasAnyBurgerMatch(),
        canServeFlags: this.customers.map((c) => this.canServeAnythingTo(c))
      });

      this.updateProjectedOverlays();
      this.popups.updateAndDraw(dt);
      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      this.fxSmokeTick += dt;
      const emitTick = this.fxSmokeTick > 0.24;

      // Shift / Wave timer
      this.shiftTime -= dt;
      if (this.shiftTime <= 0) {
        this.shiftTime = 0;
        this.renderHUD();
        this.finishShiftOrWave(false);
        return;
      }

      // Customer spawning
      this.spawnTimer -= dt;
      const activeCount = this.customers.filter(Boolean).length;
      if (this.spawnTimer <= 0 || activeCount === 0) {
        const diff = this.getCurrentDifficulty();
        if (activeCount < diff.maxCustomers) {
          this.spawnCustomer();
        }
        this.spawnTimer = diff.spawnMin + Math.random() * (diff.spawnMax - diff.spawnMin);
      }

      // Customer patience & furious 3D steam puffs
      for (let i = 0; i < 4; i++) {
        const cust = this.customers[i];
        if (!cust) continue;
        cust.patience -= dt;
        const ratio = Math.max(0, cust.patience / cust.maxPatience);

        const newMood = ratio > 0.6 ? 'happy' : (ratio > 0.34 ? 'wait' : (ratio > 0.16 ? 'impatient' : 'furious'));
        if (newMood !== cust.mood) {
          cust.mood = newMood;
          this.renderCustomerSlot(i);
        } else {
          const fill = this.dom.customerSlots[i].querySelector('.patience-fill');
          if (fill) {
            fill.style.width = `${(ratio * 100).toFixed(1)}%`;
            fill.classList.toggle('warn', ratio <= 0.45 && ratio > 0.22);
            fill.classList.toggle('danger', ratio <= 0.22);
          }
        }

        if (cust.mood === 'furious' && emitTick) {
          this.scene3D.spawn3DParticles(this.scene3D.getCustomerWorldPos(i), 'angry', 2);
        }

        if (cust.patience <= 0) {
          this.handleCustomerWalkout(i);
          if (this.phase !== 'playing') return;
        }
      }

      // Update Grill slots
      const cookDur = this.getGrillCookDuration();
      const safeWindow = this.getGrillSafeWindow();
      const burnDur = 3.2;

      for (let i = 0; i < 3; i++) {
        const g = this.grill[i];
        const gv = this.scene3D.grillVisuals[i];
        if (g.state === 'empty') continue;
        if (g.state === 'burnt') {
          if (emitTick && gv && Math.random() < 0.45) {
            this.scene3D.spawn3DParticles(gv.worldPos, 'smoke', 1);
          }
          continue;
        }

        g.progress += dt;

        if (g.state === 'raw') {
          if (emitTick && gv) this.scene3D.spawn3DParticles(gv.worldPos, 'steam', 1);
          if (g.progress >= cookDur) {
            g.state = 'cooked';
            g.progress = 0;
            this.sfx.playDing(1.0);
            if (gv) this.scene3D.spawn3DParticles(gv.worldPos, 'sparkle', 7);
            this.renderAllStations();
          }
        } else if (g.state === 'cooked') {
          if (emitTick && gv && Math.random() < 0.6) this.scene3D.spawn3DParticles(gv.worldPos, 'steam', 1);
          if (g.progress >= safeWindow) {
            g.state = 'burning';
            g.progress = 0;
            g.burnWarnTimer = 0;
            this.sfx.playWarningTick();
            this.renderAllStations();
          }
        } else if (g.state === 'burning') {
          g.burnWarnTimer += dt;
          if (g.burnWarnTimer >= 0.6) {
            g.burnWarnTimer = 0;
            this.sfx.playWarningTick();
          }
          if (emitTick && gv) this.scene3D.spawn3DParticles(gv.worldPos, 'smoke', 2);
          if (g.progress >= burnDur) {
            g.state = 'burnt';
            g.progress = 0;
            this.sfx.playBuzzer();
            const pt = gv ? this.scene3D.projectToScreen(gv.worldPos) : null;
            this.popups.spawnPopup(pt, 'BURNT!', '#ff4d5a', 17);
            this.renderAllStations();
          }
        }
      }

      // Update Fryer baskets
      const fryDur = this.getFryDuration();
      for (let i = 0; i < 2; i++) {
        const f = this.fryer[i];
        const fv = this.scene3D.fryerVisuals[i];
        if (f.state === 'cooking') {
          f.progress += dt;
          if (emitTick && fv) this.scene3D.spawn3DParticles(fv.worldPos, 'oil', 2);
          if (f.progress >= fryDur) {
            f.state = 'ready';
            f.progress = 0;
            this.sfx.playDing(1.18);
            if (fv) this.scene3D.spawn3DParticles(fv.worldPos, 'sparkle', 7);
            this.renderAllStations();
            this.renderCustomers();
          }
        }
      }

      // Update Soda slots + Auto-Drink upgrade
      const sodaDur = this.getSodaDuration();
      for (let i = 0; i < 2; i++) {
        const s = this.soda[i];
        const sv = this.scene3D.sodaVisuals[i];
        if (s.state === 'empty' && this.upgrades.autoDrink > 0) {
          s.autoDelay -= dt;
          if (s.autoDelay <= 0) {
            this.pourSoda(i);
          }
        } else if (s.state === 'pouring') {
          s.progress += dt;
          if (emitTick && sv) this.scene3D.spawn3DParticles(sv.worldPos, 'fizz', 2);
          if (s.progress >= sodaDur) {
            s.state = 'ready';
            s.progress = 0;
            this.sfx.playDing(1.32);
            if (sv) this.scene3D.spawn3DParticles(sv.worldPos, 'sparkle', 6);
            this.renderAllStations();
            this.renderCustomers();
          }
        }
      }

      if (emitTick) this.fxSmokeTick = 0;
      this.renderHUD();
    }

    /* ==================== 3D-TO-2D PROJECTED WORLD OVERLAYS ==================== */
    updateProjectedOverlays() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const showLive = this.phase === 'playing' || this.phase === 'paused';

      // Position Customer Order Speech Bubbles directly above each 3D customer's head
      for (let i = 0; i < 4; i++) {
        const el = this.dom.customerSlots[i];
        const cust = this.customers[i];
        if (!cust || !showLive) {
          el.classList.add('empty');
          continue;
        }
        el.classList.remove('empty');
        const pt = this.scene3D.getCustomerHeadScreenPos(i);
        const clampedX = Math.max(106, Math.min(w - 106, pt.x));
        const clampedY = Math.max(158, Math.min(h - 175, pt.y - 6));
        el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Position Mini Progress Tags over active 3D Grill Slots
      const cookDur = this.getGrillCookDuration();
      const safeWin = this.getGrillSafeWindow();
      for (let i = 0; i < 3; i++) {
        const tag = this.dom.grillTags[i];
        const g = this.grill[i];
        const gv = this.scene3D.grillVisuals[i];
        if (!showLive || g.state === 'empty' || !gv) {
          tag.classList.add('hidden');
          continue;
        }
        tag.classList.remove('hidden');
        tag.className = `station-tag state-${g.state}`;
        const label = { raw: 'SEARING', cooked: 'READY! (P)', burning: 'BURNING!', burnt: 'BURNT ✕' }[g.state];
        let pct = 1;
        if (g.state === 'raw') pct = Math.min(1, g.progress / cookDur);
        else if (g.state === 'cooked') pct = 1 - Math.min(1, g.progress / safeWin);
        else if (g.state === 'burning') pct = Math.min(1, g.progress / 3.2);
        tag.innerHTML = `<span>${label}</span><div class="mini-prog-track"><div class="mini-prog-fill" style="width:${(pct * 100).toFixed(0)}%"></div></div>`;

        const pt = this.scene3D.projectToScreen(new THREE.Vector3(gv.worldPos.x, gv.worldPos.y + 0.36, gv.worldPos.z));
        tag.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Position Mini Tags over active 3D Fryer Baskets
      const fryDur = this.getFryDuration();
      for (let i = 0; i < 2; i++) {
        const tag = this.dom.fryerTags[i];
        const f = this.fryer[i];
        const fv = this.scene3D.fryerVisuals[i];
        if (!showLive || f.state === 'empty' || !fv) {
          tag.classList.add('hidden');
          continue;
        }
        tag.classList.remove('hidden');
        tag.className = `station-tag state-${f.state === 'ready' ? 'ready' : 'raw'}`;
        const pct = f.state === 'ready' ? 1 : Math.min(1, f.progress / fryDur);
        tag.innerHTML = `<span>${f.state === 'ready' ? 'CRISPY! (F)' : 'FRYING'}</span><div class="mini-prog-track"><div class="mini-prog-fill" style="width:${(pct * 100).toFixed(0)}%"></div></div>`;
        const pt = this.scene3D.projectToScreen(new THREE.Vector3(fv.worldPos.x, fv.worldPos.y + 0.42, fv.worldPos.z));
        tag.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Position Mini Tags over active 3D Soda Cups
      const sodaDur = this.getSodaDuration();
      for (let i = 0; i < 2; i++) {
        const tag = this.dom.sodaTags[i];
        const s = this.soda[i];
        const sv = this.scene3D.sodaVisuals[i];
        if (!showLive || s.state === 'empty' || !sv) {
          tag.classList.add('hidden');
          continue;
        }
        tag.classList.remove('hidden');
        tag.className = `station-tag state-${s.state === 'ready' ? 'ready' : 'raw'}`;
        const pct = s.state === 'ready' ? 1 : Math.min(1, s.progress / sodaDur);
        tag.innerHTML = `<span>${s.state === 'ready' ? 'CHILLED!' : 'POURING'}</span><div class="mini-prog-track"><div class="mini-prog-fill" style="width:${(pct * 100).toFixed(0)}%"></div></div>`;
        const pt = this.scene3D.projectToScreen(new THREE.Vector3(sv.worldPos.x, sv.worldPos.y + 0.3, sv.worldPos.z));
        tag.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Assembly Board Floating Label
      const aTag = this.dom.assemblyTag;
      if (!showLive || this.assemblyCount() === 0 || !this.scene3D.assemblyWorldPos) {
        aTag.classList.add('hidden');
      } else {
        aTag.classList.remove('hidden');
        const rec = this.identifyAssembledBurger();
        const matched = this.hasAnyBurgerMatch();
        aTag.className = `station-tag assembly-tag${matched ? ' matched' : ''}`;
        aTag.textContent = rec ? `${rec.name} ($${rec.price})` : (!this.assembly.bun ? 'Add Bun (B)' : (this.assembly.patties === 0 ? 'Add Patty (P)' : 'Custom Stack'));
        const pt = this.scene3D.projectToScreen(new THREE.Vector3(this.scene3D.assemblyWorldPos.x, this.scene3D.assemblyWorldPos.y + 0.92, this.scene3D.assemblyWorldPos.z));
        aTag.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }

    /* ==================== HUD, BUBBLES & DOCK RENDERING ==================== */
    renderTitleHighScores() {
      document.getElementById('hs-campaign').textContent = `$${this.save.bestCampaign}`;
      document.getElementById('hs-endless').textContent = `$${this.save.bestEndless}`;
      document.getElementById('hs-streak').textContent = `${this.save.bestStreak}`;
      document.getElementById('hs-rank').textContent = computeChefRank(this.save);
    }

    renderHUD() {
      const secs = Math.ceil(this.shiftTime);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      this.dom.hudTimer.textContent = `${mm}:${ss}`;
      this.dom.hudTimerFill.style.width = `${Math.max(0, (this.shiftTime / this.shiftDuration) * 100).toFixed(1)}%`;

      if (this.mode === 'campaign') {
        this.dom.hudCash.textContent = `$${this.shiftCash}`;
        const goalPct = Math.min(100, (this.shiftCash / this.shiftGoal) * 100);
        this.dom.hudGoalFill.style.width = `${goalPct.toFixed(1)}%`;
      } else {
        this.dom.hudCash.textContent = `$${this.totalRunCash}`;
        this.dom.hudGoalFill.style.width = '100%';
        this.dom.hudLives.textContent = '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, 3 - this.lives));
      }

      const mult = this.getComboMultiplier(this.streak);
      this.dom.hudCombo.textContent = `x${mult.toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1')}`;
      this.dom.hudStreakCount.textContent = `${this.streak} streak`;
      this.dom.hudComboPill.classList.toggle('hot', this.streak >= 2);
      this.dom.servedCounter.textContent = `Served: ${this.shiftServed}`;
    }

    updateHoldingIndicator() {
      const el = this.dom.holdingIndicator;
      if (!this.selectedItem) {
        el.classList.remove('active-hold');
        el.textContent = 'Click 3D stations & guests, or use hotkeys (1-4 to serve)';
        return;
      }
      el.classList.add('active-hold');
      if (this.selectedItem.type === 'burger') {
        const rec = this.identifyAssembledBurger();
        el.textContent = `🍔 Holding: ${rec ? rec.name : 'Custom Burger'} — Click a customer (1-4)`;
      } else if (this.selectedItem.type === 'fries') {
        el.textContent = '🍟 Holding: Crispy Fries — Click a customer (1-4)';
      } else if (this.selectedItem.type === 'soda') {
        el.textContent = '🥤 Holding: Fizzy Soda — Click a customer (1-4)';
      }
    }

    renderCustomers() {
      for (let i = 0; i < 4; i++) {
        this.renderCustomerSlot(i);
      }
      this.updateAssemblyMatchTag();
    }

    renderCustomerSlot(idx) {
      const el = this.dom.customerSlots[idx];
      const dockBtn = this.dom.serveDockBtns[idx];
      const cust = this.customers[idx];

      if (!cust) {
        el.className = 'customer-bubble-anchor empty';
        el.innerHTML = '';
        dockBtn.className = 'dock-serve-btn';
        dockBtn.disabled = true;
        return;
      }

      const canServe = this.canServeAnythingTo(cust);
      const burgerMatch = !cust.burger.served && this.burgerMatchesRecipe(cust.burger);
      const friesReady = Boolean(cust.fries && !cust.fries.served && this.hasReadyFries());
      const sodaReady = Boolean(cust.soda && !cust.soda.served && this.hasReadySoda() !== -1);
      const ratio = Math.max(0, cust.patience / cust.maxPatience);

      el.className = `customer-bubble-anchor${canServe ? ' can-serve' : ''}${cust.mood === 'furious' ? ' furious' : ''}`;
      dockBtn.className = `dock-serve-btn occupied${canServe ? ' can-serve' : ''}`;
      dockBtn.disabled = false;

      const pills = [];
      pills.push(`<span class="ing-pill pill-patty">${cust.burger.patties === 2 ? '2x Patty' : 'Patty'}</span>`);
      if (cust.burger.cheese) pills.push('<span class="ing-pill pill-cheese">Cheese</span>');
      if (cust.burger.lettuce) pills.push('<span class="ing-pill pill-lettuce">Lettuce</span>');
      if (cust.burger.tomato) pills.push('<span class="ing-pill pill-tomato">Tomato</span>');

      el.innerHTML = `
        <div class="order-bubble-card">
          ${canServe ? '<div class="serve-callout">SERVE!</div>' : ''}
          <div class="bubble-top-bar">
            <span class="slot-keycap">${idx + 1}</span>
            <span class="patron-name">${cust.patron.name}</span>
            <div class="patience-track">
              <div class="patience-fill ${ratio <= 0.22 ? 'danger' : (ratio <= 0.45 ? 'warn' : '')}" style="width:${(ratio * 100).toFixed(1)}%"></div>
            </div>
          </div>
          <div class="order-items-row">
            <div class="order-item-card burger-card ${cust.burger.served ? 'served' : ''} ${burgerMatch ? 'match-glow' : ''}">
              <div class="order-burger-head">
                ${svgMiniBurger(cust.burger)}
                <span class="order-burger-title">${cust.burger.name}</span>
              </div>
              <div class="order-ing-pills">${pills.join('')}</div>
            </div>
            ${cust.fries ? `
              <div class="order-item-card side-card ${cust.fries.served ? 'served' : ''} ${friesReady ? 'match-glow' : ''}">
                ${svgFriesIcon(22)}
                <span class="side-label">Fries</span>
              </div>
            ` : ''}
            ${cust.soda ? `
              <div class="order-item-card side-card ${cust.soda.served ? 'served' : ''} ${sodaReady ? 'match-glow' : ''}">
                ${svgSodaIcon(22)}
                <span class="side-label">Soda</span>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    renderAllStations() {
      // Update quick-action dock badges for instant visual clarity
      const cookedCount = this.grill.filter((g) => g.state === 'cooked' || g.state === 'burning').length;
      const burningCount = this.grill.filter((g) => g.state === 'burning').length;
      const activeGrill = this.grill.filter((g) => g.state !== 'empty').length;

      this._setBadge(this.dom.badgeGrill, activeGrill > 0 ? `${activeGrill}/3` : '', burningCount > 0);
      this._setBadge(this.dom.badgePatty, cookedCount > 0 ? String(cookedCount) : '', burningCount > 0);
      this.dom.btnIngPatty.classList.toggle('has-ready', cookedCount > 0);

      const readyFriesCount = this.fryTray.filter(Boolean).length + this.fryer.filter((f) => f.state === 'ready').length;
      this._setBadge(this.dom.badgeFries, readyFriesCount > 0 ? String(readyFriesCount) : '', false);
      this.dom.btnDropFries.classList.toggle('has-ready', readyFriesCount > 0);

      const readySodaCount = this.soda.filter((s) => s.state === 'ready').length;
      this._setBadge(this.dom.badgeSoda, readySodaCount > 0 ? String(readySodaCount) : '', false);
      this.dom.btnPourSoda.classList.toggle('has-ready', readySodaCount > 0);

      this.updateAssemblyMatchTag();
    }

    _setBadge(el, text, warn) {
      if (!text) {
        el.classList.add('hidden');
        el.classList.remove('warn');
      } else {
        el.textContent = text;
        el.classList.remove('hidden');
        el.classList.toggle('warn', warn);
      }
    }

    updateAssemblyMatchTag() {
      const matches = [];
      for (let i = 0; i < 4; i++) {
        const c = this.customers[i];
        if (c && !c.burger.served && this.burgerMatchesRecipe(c.burger)) {
          matches.push(i + 1);
        }
      }
      const tag = this.dom.assemblyMatchTag;
      if (matches.length > 0) {
        tag.textContent = `🍔 READY · Seat ${matches.join(', ')}`;
        tag.classList.add('matched');
      } else {
        const rec = this.identifyAssembledBurger();
        tag.textContent = this.assemblyCount() === 0
          ? 'Empty Plate'
          : (rec ? `Plate: ${rec.name}` : 'Building Burger...');
        tag.classList.remove('matched');
      }
    }
  }

  /* ==================== BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    window.__bistroBlitz = new BistroBlitzGame();
  });
})();
