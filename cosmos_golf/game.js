(() => {
  'use strict';

  // =========================================================================
  // CONSTANTS & WORLD CONFIG
  // =========================================================================
  const WORLD_W = 1200;
  const WORLD_H = 720;
  const WALL_PAD = 40;
  const PLAY_MIN_X = WALL_PAD;
  const PLAY_MAX_X = WORLD_W - WALL_PAD;
  const PLAY_MIN_Y = WALL_PAD;
  const PLAY_MAX_Y = WORLD_H - WALL_PAD;

  const BALL_R = 11;
  const HOLE_R = 22;
  const HOLE_WELL_R = 58;

  const FIXED_DT = 1 / 120;
  const GRAVITY_G = 140; // Scales planet masses cleanly in logical px^3 / (kg * s^2)
  const SPACE_DRAG = 0.24; // Gentle space-dust friction (per sec)
  const LOW_SPEED_DRAG = 1.45;
  const STOP_SPEED = 16;
  const MAX_SPEED = 980;
  const MAX_PULL = 220;
  const MIN_PULL = 8;
  const MAX_LAUNCH_SPEED = 860;
  const MAX_FLIGHT_TIME = 9;

  const STORAGE_BEST_TOTAL = 'cosmos_golf_best_total_v1';
  const STORAGE_HOLE_BESTS = 'cosmos_golf_hole_bests_v1';
  const STORAGE_MUTED = 'cosmos_golf_muted_v1';

  const PLANET_PALETTES = {
    azure:   { core: '#7dd3fc', mid: '#2563eb', dark: '#0f1d4a', glow: 'rgba(56, 189, 248, 0.42)', ring: 'rgba(125, 211, 252, 0.35)' },
    emerald: { core: '#6ee7b7', mid: '#059669', dark: '#063327', glow: 'rgba(52, 245, 168, 0.38)', ring: 'rgba(110, 231, 183, 0.32)' },
    amber:   { core: '#fde68a', mid: '#d97706', dark: '#451a03', glow: 'rgba(251, 191, 36, 0.42)', ring: 'rgba(253, 224, 71, 0.34)' },
    coral:   { core: '#fda4af', mid: '#e11d48', dark: '#4c0519', glow: 'rgba(251, 113, 133, 0.42)', ring: 'rgba(253, 164, 175, 0.32)' },
    violet:  { core: '#ddd6fe', mid: '#7c3aed', dark: '#240b52', glow: 'rgba(167, 139, 250, 0.42)', ring: 'rgba(196, 181, 253, 0.34)' },
    teal:    { core: '#99f6e4', mid: '#0d9488', dark: '#062f33', glow: 'rgba(45, 212, 191, 0.4)',  ring: 'rgba(153, 246, 228, 0.32)' },
    cyan:    { core: '#a5f3fc', mid: '#0891b2', dark: '#082f49', glow: 'rgba(34, 211, 238, 0.42)', ring: 'rgba(165, 243, 252, 0.34)' },
  };

  const PORTAL_COLORS = [
    { main: '#22d3ee', glow: 'rgba(34, 211, 238, 0.55)', core: '#e0faff' },
    { main: '#f472b6', glow: 'rgba(244, 114, 182, 0.55)', core: '#ffe4f2' },
    { main: '#facc15', glow: 'rgba(250, 204, 21, 0.55)', core: '#fef9c3' },
  ];

  // =========================================================================
  // 12 HANDCRAFTED LEVELS
  // =========================================================================
  const LEVELS = [
    {
      name: 'First Orbit',
      par: 2,
      tee: { x: 170, y: 455 },
      hole: { x: 1030, y: 455 },
      planets: [
        { x: 600, y: 310, r: 72, mass: 56000, palette: 'azure', ringed: true, ringTilt: -0.26 },
      ],
      blackHoles: [],
      asteroids: [],
      boosts: [],
      portals: [],
    },
    {
      name: 'Twin Moons',
      par: 2,
      tee: { x: 150, y: 360 },
      hole: { x: 1050, y: 360 },
      planets: [
        { x: 450, y: 215, r: 58, mass: 46000, palette: 'emerald' },
        { x: 750, y: 505, r: 58, mass: 46000, palette: 'amber' },
      ],
      blackHoles: [],
      asteroids: [],
      boosts: [],
      portals: [],
    },
    {
      name: 'Asteroid Alley',
      par: 3,
      tee: { x: 150, y: 525 },
      hole: { x: 1040, y: 210 },
      planets: [
        { x: 620, y: 430, r: 66, mass: 50000, palette: 'coral', ringed: true, ringTilt: 0.22 },
      ],
      blackHoles: [],
      asteroids: [
        { x: 410, y: 295, r: 28, seed: 11 },
        { x: 495, y: 210, r: 25, seed: 23 },
        { x: 595, y: 155, r: 29, seed: 37 },
        { x: 840, y: 345, r: 30, seed: 51 },
        { x: 895, y: 445, r: 24, seed: 67 },
      ],
      boosts: [],
      portals: [],
    },
    {
      name: 'Warp Gate',
      par: 2,
      tee: { x: 150, y: 495 },
      hole: { x: 1040, y: 225 },
      planets: [
        { x: 600, y: 190, r: 78, mass: 36000, palette: 'violet' },
        { x: 600, y: 530, r: 78, mass: 36000, palette: 'azure' },
        { x: 350, y: 345, r: 40, mass: 24000, palette: 'teal' },
      ],
      blackHoles: [],
      asteroids: [
        { x: 600, y: 360, r: 32, seed: 42 },
      ],
      boosts: [],
      portals: [
        { ax: 410, ay: 175, bx: 830, by: 515, r: 27, colorIdx: 0 },
      ],
    },
    {
      name: 'Hyperdrive',
      par: 2,
      tee: { x: 140, y: 540 },
      hole: { x: 1050, y: 185 },
      planets: [
        { x: 590, y: 520, r: 84, mass: 78000, palette: 'amber', ringed: true, ringTilt: -0.18 },
        { x: 870, y: 125, r: 42, mass: 26000, palette: 'cyan' },
      ],
      blackHoles: [],
      asteroids: [],
      boosts: [
        { x: 330, y: 465, angle: -0.37, r: 36, boost: 340 },
        { x: 760, y: 295, angle: -0.37, r: 36, boost: 290 },
      ],
      portals: [],
    },
    {
      name: 'Event Horizon',
      par: 3,
      tee: { x: 145, y: 360 },
      hole: { x: 1055, y: 360 },
      planets: [
        { x: 600, y: 145, r: 48, mass: 36000, palette: 'emerald' },
      ],
      blackHoles: [
        { x: 600, y: 360, r: 33, mass: 64000 },
      ],
      asteroids: [
        { x: 485, y: 560, r: 28, seed: 19 },
        { x: 600, y: 585, r: 31, seed: 31 },
        { x: 715, y: 560, r: 28, seed: 47 },
      ],
      boosts: [],
      portals: [],
    },
    {
      name: 'Binary Slingshot',
      par: 3,
      tee: { x: 140, y: 210 },
      hole: { x: 1060, y: 510 },
      planets: [
        { x: 450, y: 360, r: 64, mass: 62000, palette: 'coral' },
        { x: 750, y: 360, r: 64, mass: 62000, palette: 'azure' },
      ],
      blackHoles: [],
      asteroids: [
        { x: 600, y: 145, r: 30, seed: 73 },
        { x: 600, y: 575, r: 30, seed: 89 },
      ],
      boosts: [],
      portals: [],
    },
    {
      name: 'Pinball Nebula',
      par: 3,
      tee: { x: 145, y: 560 },
      hole: { x: 1045, y: 545 },
      planets: [
        { x: 600, y: 445, r: 74, mass: 54000, palette: 'violet', ringed: true, ringTilt: 0.2 },
      ],
      blackHoles: [],
      asteroids: [
        { x: 360, y: 175, r: 30, seed: 101 },
        { x: 520, y: 140, r: 33, seed: 107 },
        { x: 680, y: 140, r: 33, seed: 113 },
        { x: 840, y: 175, r: 30, seed: 127 },
        { x: 945, y: 310, r: 28, seed: 131 },
        { x: 455, y: 270, r: 24, seed: 137 },
        { x: 745, y: 270, r: 24, seed: 139 },
        { x: 855, y: 460, r: 25, seed: 149 },
      ],
      boosts: [
        { x: 265, y: 365, angle: -0.92, r: 34, boost: 330 },
      ],
      portals: [],
    },
    {
      name: 'Double Jump',
      par: 3,
      tee: { x: 140, y: 540 },
      hole: { x: 1055, y: 190 },
      planets: [
        { x: 360, y: 335, r: 52, mass: 36000, palette: 'teal' },
        { x: 840, y: 385, r: 52, mass: 36000, palette: 'amber' },
      ],
      blackHoles: [
        { x: 600, y: 360, r: 35, mass: 60000 },
      ],
      asteroids: [],
      boosts: [],
      portals: [
        { ax: 210, ay: 190, bx: 600, by: 145, r: 26, colorIdx: 0 },
        { ax: 600, ay: 575, bx: 990, by: 540, r: 26, colorIdx: 1 },
      ],
    },
    {
      name: 'Singularity Run',
      par: 3,
      tee: { x: 135, y: 360 },
      hole: { x: 1065, y: 360 },
      planets: [
        { x: 850, y: 190, r: 50, mass: 38000, palette: 'emerald' },
        { x: 310, y: 540, r: 46, mass: 34000, palette: 'coral' },
      ],
      blackHoles: [
        { x: 560, y: 200, r: 33, mass: 56000 },
        { x: 640, y: 520, r: 33, mass: 56000 },
      ],
      asteroids: [
        { x: 850, y: 530, r: 28, seed: 157 },
        { x: 310, y: 180, r: 26, seed: 163 },
      ],
      boosts: [
        { x: 430, y: 360, angle: 0, r: 35, boost: 340 },
      ],
      portals: [],
    },
    {
      name: 'Orbital Bank',
      par: 4,
      tee: { x: 140, y: 560 },
      hole: { x: 980, y: 485 },
      planets: [
        { x: 790, y: 490, r: 74, mass: 66000, palette: 'violet', ringed: true, ringTilt: -0.3 },
        { x: 970, y: 210, r: 56, mass: 56000, palette: 'azure' },
      ],
      blackHoles: [
        { x: 600, y: 575, r: 30, mass: 46000 },
      ],
      asteroids: [
        { x: 525, y: 425, r: 28, seed: 173 },
        { x: 585, y: 345, r: 28, seed: 179 },
      ],
      boosts: [
        { x: 420, y: 165, angle: 0.08, r: 36, boost: 340 },
      ],
      portals: [],
    },
    {
      name: 'Cosmos Finale',
      par: 4,
      tee: { x: 130, y: 560 },
      hole: { x: 1060, y: 180 },
      planets: [
        { x: 440, y: 240, r: 56, mass: 48000, palette: 'emerald', ringed: true, ringTilt: 0.25 },
        { x: 830, y: 485, r: 58, mass: 50000, palette: 'amber' },
      ],
      blackHoles: [
        { x: 520, y: 485, r: 31, mass: 52000 },
        { x: 740, y: 240, r: 31, mass: 52000 },
      ],
      asteroids: [
        { x: 965, y: 345, r: 26, seed: 191 },
        { x: 910, y: 155, r: 24, seed: 193 },
        { x: 1085, y: 330, r: 24, seed: 197 },
      ],
      boosts: [
        { x: 260, y: 445, angle: -0.72, r: 34, boost: 320 },
      ],
      portals: [
        { ax: 590, ay: 145, bx: 660, by: 565, r: 26, colorIdx: 0 },
      ],
    },
  ];

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.humOsc = null;
      this.humGain = null;
      this.humFilter = null;
      try {
        this.muted = localStorage.getItem(STORAGE_MUTED) === '1';
      } catch {
        this.muted = false;
      }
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
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);

      // Continuous subtle gravity well hum
      this.humOsc = this.ctx.createOscillator();
      this.humOsc.type = 'sine';
      this.humOsc.frequency.value = 68;

      this.humFilter = this.ctx.createBiquadFilter();
      this.humFilter.type = 'lowpass';
      this.humFilter.frequency.value = 180;

      this.humGain = this.ctx.createGain();
      this.humGain.gain.value = 0;

      this.humOsc.connect(this.humFilter);
      this.humFilter.connect(this.humGain);
      this.humGain.connect(this.master);
      this.humOsc.start();
    }

    setMuted(muted) {
      this.muted = muted;
      try {
        localStorage.setItem(STORAGE_MUTED, muted ? '1' : '0');
      } catch {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    updateGravityHum(intensity) {
      if (!this.ctx || !this.humGain || this.muted) return;
      const now = this.ctx.currentTime;
      const clamped = Math.max(0, Math.min(1, intensity));
      this.humGain.gain.setTargetAtTime(clamped * 0.16, now, 0.06);
      this.humOsc.frequency.setTargetAtTime(62 + clamped * 68, now, 0.06);
    }

    playShot(powerRatio) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const p = Math.max(0.15, Math.min(1, powerRatio));

      // Pitched crisp golf thwack
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190 + p * 180, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.13);

      gain.gain.setValueAtTime(0.32 * p + 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.15);

      // High click transient
      const clickLen = Math.floor(this.ctx.sampleRate * 0.035);
      const buf = this.ctx.createBuffer(1, clickLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < clickLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400 + p * 1200;
      filter.Q.value = 1.6;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.28 * p + 0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.master);
      noise.start(now);
    }

    playWallBounce(speedRatio) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const s = Math.max(0.1, Math.min(1, speedRatio));
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + s * 220, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
      gain.gain.setValueAtTime(0.16 * s, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playPlanetBounce(speedRatio) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const s = Math.max(0.12, Math.min(1, speedRatio));
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165 + s * 95, now);
      osc.frequency.exponentialRampToValueAtTime(64, now + 0.12);
      gain.gain.setValueAtTime(0.26 * s, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    playAsteroidBounce() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const freqs = [520, 780];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.32, now + 0.07);
        gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.13);
      });
    }

    playBoost() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.22);

      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.27);
    }

    playPortal() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [420, 630].forEach((base, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * (i === 0 ? 2.1 : 0.55), now + 0.24);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.28);
      });
    }

    playBlackHole() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.42);
      osc2.frequency.setValueAtTime(162, now);
      osc2.frequency.exponentialRampToValueAtTime(28, now + 0.42);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + 0.42);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.46);
      osc2.stop(now + 0.46);
    }

    playFanfare(strokes, par) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const diff = strokes - par;
      let notes;
      if (strokes === 1 || diff <= -2) {
        // Grand Hole-in-One / Eagle fanfare
        notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      } else if (diff === -1) {
        // Birdie bright arpeggio
        notes = [523.25, 659.25, 783.99, 1046.5];
      } else if (diff === 0) {
        // Par warm triad
        notes = [440, 554.37, 659.25];
      } else {
        // Gentle finish
        notes = [392, 493.88, 523.25];
      }

      notes.forEach((freq, idx) => {
        const t = now + idx * 0.085;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
  }

  // =========================================================================
  // UTILITY HELPERS
  // =========================================================================
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function formatVsPar(diff) {
    if (diff === 0) return 'E';
    return diff > 0 ? `+${diff}` : `${diff}`;
  }

  function scoreClass(diff) {
    if (diff < 0) return 'score-under';
    if (diff > 0) return 'score-over';
    return 'score-even';
  }

  function golfCallout(strokes, par) {
    if (strokes === 1) return { title: 'HOLE IN ONE!', badge: 'COSMIC ACE' };
    const diff = strokes - par;
    if (diff <= -3) return { title: 'ALBATROSS!', badge: 'SUPERNOVA' };
    if (diff === -2) return { title: 'EAGLE!', badge: 'ORBITAL PRECISION' };
    if (diff === -1) return { title: 'BIRDIE!', badge: 'SMOOTH SLINGSHOT' };
    if (diff === 0) return { title: 'PAR', badge: 'SOLID LANDING' };
    if (diff === 1) return { title: 'BOGEY', badge: 'HOLE COMPLETE' };
    if (diff === 2) return { title: 'DOUBLE BOGEY', badge: 'HOLE COMPLETE' };
    return { title: `+${diff}`, badge: 'HOLE COMPLETE' };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Precompute jagged asteroid polygon vertices for each asteroid in LEVELS
  LEVELS.forEach((lvl) => {
    lvl.asteroids.forEach((ast) => {
      const rand = seededRandom(ast.seed || 7);
      const count = 9;
      ast.verts = [];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const rad = ast.r * (0.82 + rand() * 0.28);
        ast.verts.push({ x: Math.cos(angle) * rad, y: Math.sin(angle) * rad });
      }
      ast.hitFlash = 0;
    });
  });

  // =========================================================================
  // MAIN GAME CLASS
  // =========================================================================
  class CosmosGolfGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.sound = new SoundEngine();

      // DOM elements
      this.elHoleNum = document.getElementById('hudHoleNum');
      this.elHoleName = document.getElementById('hudHoleName');
      this.elPar = document.getElementById('hudPar');
      this.elStrokes = document.getElementById('hudStrokes');
      this.elTotal = document.getElementById('hudTotal');
      this.elBest = document.getElementById('hudBest');
      this.elMuteIcon = document.getElementById('muteIcon');
      this.elHintBar = document.getElementById('hintBar');
      this.elToast = document.getElementById('toast');

      this.elHoleOverlay = document.getElementById('holeOverlay');
      this.elHoleBadge = document.getElementById('holeBadge');
      this.elHoleCallout = document.getElementById('holeCallout');
      this.elHoleSubtitle = document.getElementById('holeSubtitle');
      this.elSumPar = document.getElementById('sumPar');
      this.elSumStrokes = document.getElementById('sumStrokes');
      this.elSumDiff = document.getElementById('sumDiff');
      this.elSumTotal = document.getElementById('sumTotal');
      this.elBtnNextHole = document.getElementById('btnNextHole');

      this.elLevelsModal = document.getElementById('levelsModal');
      this.elLevelsGrid = document.getElementById('levelsGrid');

      this.elScorecardModal = document.getElementById('scorecardModal');
      this.elNewBestBanner = document.getElementById('newBestBanner');
      this.elFinalStrokes = document.getElementById('finalStrokes');
      this.elFinalVsPar = document.getElementById('finalVsPar');
      this.elFinalBest = document.getElementById('finalBest');
      this.elScorecardBody = document.getElementById('scorecardBody');

      // Viewport & transform state
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;

      // Background nebula offscreen cache + parallax stars
      this.nebulaCanvas = null;
      this.stars = [];
      this.shootingStars = [];
      this.initStars();

      // Saved records
      this.bestTotalDiff = this.loadBestTotal();
      this.holeBests = this.loadHoleBests();

      // Round & level state
      this.levelIdx = 0;
      this.holeScores = new Array(LEVELS.length).fill(null);
      this.strokes = 0;
      this.state = 'aiming'; // 'aiming' | 'moving' | 'sinking' | 'holeComplete' | 'blackHoleReset' | 'scorecard'
      this.time = 0;
      this.accumulator = 0;
      this.lastFrameTime = performance.now();
      this.hasShotOnce = false;

      // Ball state
      this.ball = this.createBallState(0, 0);
      this.lastLie = { x: 0, y: 0 };
      this.trail = [];
      this.sinkAnim = 0;
      this.bhAnim = 0;
      this.bhTarget = { x: 0, y: 0 };

      // Pointer drag aiming state
      this.dragging = false;
      this.dragPointerId = null;
      this.dragStart = { x: 0, y: 0 };
      this.dragCur = { x: 0, y: 0 };
      this.pointerWorld = { x: WORLD_W / 2, y: WORLD_H / 2 };

      // Keyboard aiming state (optional alternative to slingshot drag)
      this.kbAimActive = false;
      this.kbAimAngle = -0.42;
      this.kbAimPower = 0.58;
      this.keysHeld = new Set();

      // Effects
      this.particles = [];
      this.shockwaves = [];
      this.wallFlashes = { top: 0, bottom: 0, left: 0, right: 0 };
      this.fireworksActive = false;
      this.fireworkTimer = 0;
      this.toastTimer = null;

      this.bindEvents();
      this.resize();
      this.updateMuteUI();
      this.loadLevel(0);

      requestAnimationFrame((t) => this.loop(t));
    }

    // =======================================================================
    // PERSISTENCE
    // =======================================================================
    loadBestTotal() {
      try {
        const raw = localStorage.getItem(STORAGE_BEST_TOTAL);
        if (raw === null) return null;
        const n = parseInt(raw, 10);
        return Number.isFinite(n) ? n : null;
      } catch {
        return null;
      }
    }

    saveBestTotal(diff) {
      this.bestTotalDiff = diff;
      try {
        localStorage.setItem(STORAGE_BEST_TOTAL, String(diff));
      } catch {}
    }

    loadHoleBests() {
      try {
        const raw = localStorage.getItem(STORAGE_HOLE_BESTS);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    saveHoleBest(idx, strokes) {
      if (this.holeBests[idx] === undefined || strokes < this.holeBests[idx]) {
        this.holeBests[idx] = strokes;
        try {
          localStorage.setItem(STORAGE_HOLE_BESTS, JSON.stringify(this.holeBests));
        } catch {}
      }
    }

    // =======================================================================
    // BACKGROUND STARS & NEBULA
    // =======================================================================
    initStars() {
      this.stars = [];
      for (let i = 0; i < 210; i++) {
        const layer = i < 90 ? 0 : i < 165 ? 1 : 2;
        const hues = ['#ffffff', '#dbeafe', '#e0f2fe', '#fef3c7', '#ede9fe'];
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: (layer === 0 ? 0.7 : layer === 1 ? 1.15 : 1.75) * (0.7 + Math.random() * 0.6),
          layer,
          twinkleSpeed: 1.2 + Math.random() * 2.8,
          phase: Math.random() * Math.PI * 2,
          color: hues[Math.floor(Math.random() * hues.length)],
        });
      }
    }

    buildNebulaCanvas() {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.floor(this.viewW));
      c.height = Math.max(1, Math.floor(this.viewH));
      const g = c.getContext('2d');

      const bg = g.createLinearGradient(0, 0, c.width, c.height);
      bg.addColorStop(0, '#040714');
      bg.addColorStop(0.5, '#090f28');
      bg.addColorStop(1, '#0c0720');
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);

      // Soft nebula clouds
      const clouds = [
        { x: 0.22, y: 0.28, r: 0.42, color: 'rgba(56, 189, 248, 0.085)' },
        { x: 0.78, y: 0.24, r: 0.4,  color: 'rgba(139, 92, 246, 0.095)' },
        { x: 0.68, y: 0.76, r: 0.45, color: 'rgba(236, 72, 153, 0.075)' },
        { x: 0.25, y: 0.8,  r: 0.36, color: 'rgba(16, 185, 129, 0.07)' },
      ];
      const maxDim = Math.max(c.width, c.height);
      clouds.forEach((cl) => {
        const rad = g.createRadialGradient(
          c.width * cl.x, c.height * cl.y, 0,
          c.width * cl.x, c.height * cl.y, maxDim * cl.r
        );
        rad.addColorStop(0, cl.color);
        rad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rad;
        g.fillRect(0, 0, c.width, c.height);
      });

      this.nebulaCanvas = c;
    }

    // =======================================================================
    // VIEWPORT & COORDINATE TRANSFORMS
    // =======================================================================
    resize() {
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);

      const topSafe = this.viewW <= 980 ? 106 : 68;
      const bottomSafe = 52;
      const sideSafe = 16;

      const availW = Math.max(200, this.viewW - sideSafe * 2);
      const availH = Math.max(200, this.viewH - topSafe - bottomSafe);

      this.scale = Math.min(availW / WORLD_W, availH / WORLD_H);
      this.offsetX = (this.viewW - WORLD_W * this.scale) * 0.5;
      this.offsetY = topSafe + (availH - WORLD_H * this.scale) * 0.5;

      this.buildNebulaCanvas();
    }

    screenToWorld(clientX, clientY) {
      return {
        x: (clientX - this.offsetX) / this.scale,
        y: (clientY - this.offsetY) / this.scale,
      };
    }

    // =======================================================================
    // LEVEL & BALL LIFECYCLE
    // =======================================================================
    createBallState(x, y) {
      return {
        x,
        y,
        vx: 0,
        vy: 0,
        flightTime: 0,
        portalCooldown: 0,
        boostCooldowns: [],
        lastGravMag: 0,
        settledOnPlanet: false,
      };
    }

    get level() {
      return LEVELS[this.levelIdx];
    }

    loadLevel(idx) {
      this.levelIdx = clamp(idx, 0, LEVELS.length - 1);
      const lvl = this.level;
      this.strokes = 0;
      this.ball = this.createBallState(lvl.tee.x, lvl.tee.y);
      this.ball.boostCooldowns = lvl.boosts.map(() => 0);
      this.lastLie = { x: lvl.tee.x, y: lvl.tee.y };
      this.trail = [];
      this.particles = [];
      this.shockwaves = [];
      this.dragging = false;
      this.state = 'aiming';
      this.fireworksActive = false;
      this.sound.updateGravityHum(0);

      this.hideAllModals();
      this.updateHUD();
      this.spawnShockwave(lvl.tee.x, lvl.tee.y, '#38e8ff', 42);
    }

    resetShot() {
      if (this.state === 'holeComplete' || this.state === 'scorecard') return;
      this.dragging = false;
      this.sound.updateGravityHum(0);

      if (this.state === 'moving' || this.state === 'blackHoleReset') {
        // Return ball immediately to the position where this shot started
        this.ball = this.createBallState(this.lastLie.x, this.lastLie.y);
        this.ball.boostCooldowns = this.level.boosts.map(() => 0);
        this.trail = [];
        this.state = 'aiming';
        this.showToast('SHOT RESET');
        this.spawnShockwave(this.ball.x, this.ball.y, '#38e8ff', 36);
      } else if (this.state === 'aiming' && this.strokes > 0) {
        // Already stationary after taking shots: restart hole cleanly
        this.loadLevel(this.levelIdx);
        this.showToast('HOLE RESTARTED');
      }
    }

    startNewRound() {
      this.holeScores = new Array(LEVELS.length).fill(null);
      this.loadLevel(0);
    }

    showToast(msg) {
      this.elToast.textContent = msg;
      this.elToast.classList.remove('hidden');
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.elToast.classList.add('hidden');
      }, 1600);
    }

    // =======================================================================
    // INPUT & UI EVENTS
    // =======================================================================
    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.button === 2) {
          this.dragging = false;
          this.kbAimActive = false;
          return;
        }
        this.sound.init();
        if (!this.elLevelsModal.classList.contains('hidden')) return;
        if (this.state === 'moving') {
          this.showToast('BALL IN FLIGHT — PRESS R TO RESET SHOT');
          return;
        }
        if (this.state !== 'aiming') return;

        const pt = this.screenToWorld(e.clientX, e.clientY);
        this.pointerWorld = pt;
        this.kbAimActive = false;
        this.dragging = true;
        this.dragPointerId = e.pointerId;
        this.dragStart = { x: pt.x, y: pt.y };
        this.dragCur = { x: pt.x, y: pt.y };
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {}
      });

      window.addEventListener('pointermove', (e) => {
        const pt = this.screenToWorld(e.clientX, e.clientY);
        this.pointerWorld = pt;
        if (this.dragging && e.pointerId === this.dragPointerId) {
          this.dragCur = pt;
        }
      });

      const finishDrag = (e) => {
        if (!this.dragging || (e.pointerId !== undefined && e.pointerId !== this.dragPointerId)) return;
        const shot = this.getShotVector();
        this.dragging = false;
        this.dragPointerId = null;

        if (shot && shot.speed > 0) {
          this.launchBall(shot.vx, shot.vy, shot.powerRatio);
        } else if (this.state === 'aiming') {
          this.showToast('CLICK & DRAG BACK LIKE A SLINGSHOT TO SHOOT!');
        }
      };

      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', () => {
        this.dragging = false;
        this.dragPointerId = null;
      });
      this.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.dragging = false;
        this.kbAimActive = false;
      });

      // Keyboard controls
      window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(key)) {
          if (this.state === 'aiming' && this.elLevelsModal.classList.contains('hidden')) {
            e.preventDefault();
            this.keysHeld.add(key);
            if (!this.kbAimActive) {
              this.kbAimActive = true;
              const toHole = Math.atan2(this.level.hole.y - this.ball.y, this.level.hole.x - this.ball.x);
              this.kbAimAngle = toHole - 0.35;
            }
          }
          return;
        }

        if (e.repeat) return;

        if (key === 'escape') {
          if (this.dragging || this.kbAimActive) {
            this.dragging = false;
            this.kbAimActive = false;
          } else if (!this.elLevelsModal.classList.contains('hidden')) {
            this.elLevelsModal.classList.add('hidden');
          }
          return;
        }

        if (key === 'r') {
          this.sound.init();
          this.kbAimActive = false;
          this.resetShot();
        } else if (key === 'm') {
          this.sound.init();
          this.sound.toggleMute();
          this.updateMuteUI();
        } else if (key === 'l') {
          this.sound.init();
          if (this.elLevelsModal.classList.contains('hidden')) {
            this.openLevelsModal();
          } else {
            this.elLevelsModal.classList.add('hidden');
          }
        } else if ((key === ' ' || key === 'enter') && this.state === 'holeComplete') {
          e.preventDefault();
          this.advanceFromHoleComplete();
        } else if ((key === ' ' || key === 'enter') && this.state === 'aiming' && this.kbAimActive) {
          e.preventDefault();
          this.sound.init();
          const shot = this.getShotVector();
          this.kbAimActive = false;
          if (shot && shot.speed > 0) {
            this.launchBall(shot.vx, shot.vy, shot.powerRatio);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keysHeld.delete(e.key.toLowerCase());
      });

      window.addEventListener('blur', () => {
        this.keysHeld.clear();
        this.dragging = false;
        this.dragPointerId = null;
      });

      // HUD buttons
      document.getElementById('btnResetShot').addEventListener('click', () => {
        this.sound.init();
        this.resetShot();
      });

      document.getElementById('btnRestartHole').addEventListener('click', () => {
        this.sound.init();
        this.loadLevel(this.levelIdx);
      });

      document.getElementById('btnLevels').addEventListener('click', () => {
        this.sound.init();
        this.openLevelsModal();
      });

      document.getElementById('btnMute').addEventListener('click', () => {
        this.sound.init();
        this.sound.toggleMute();
        this.updateMuteUI();
      });

      // Hole complete buttons
      document.getElementById('btnReplayHole').addEventListener('click', () => {
        this.sound.init();
        this.loadLevel(this.levelIdx);
      });

      this.elBtnNextHole.addEventListener('click', () => {
        this.sound.init();
        this.advanceFromHoleComplete();
      });

      // Levels modal buttons
      document.getElementById('btnCloseLevels').addEventListener('click', () => {
        this.elLevelsModal.classList.add('hidden');
      });

      document.getElementById('btnNewRound').addEventListener('click', () => {
        this.sound.init();
        this.startNewRound();
      });

      // Scorecard modal buttons
      document.getElementById('btnPlayAgain').addEventListener('click', () => {
        this.sound.init();
        this.startNewRound();
      });

      document.getElementById('btnScorecardLevels').addEventListener('click', () => {
        this.sound.init();
        this.elScorecardModal.classList.add('hidden');
        this.fireworksActive = false;
        this.openLevelsModal();
      });
    }

    updateMuteUI() {
      this.elMuteIcon.innerHTML = this.sound.muted ? '&#128263;' : '&#128266;';
    }

    hideAllModals() {
      this.elHoleOverlay.classList.add('hidden');
      this.elLevelsModal.classList.add('hidden');
      this.elScorecardModal.classList.add('hidden');
    }

    getShotVector() {
      if (this.dragging) {
        const dx = this.dragStart.x - this.dragCur.x;
        const dy = this.dragStart.y - this.dragCur.y;
        const dist = Math.hypot(dx, dy);
        if (dist < MIN_PULL) return null;

        const clampedDist = Math.min(dist, MAX_PULL);
        const powerRatio = (clampedDist - MIN_PULL) / (MAX_PULL - MIN_PULL);
        const speed = 70 + powerRatio * (MAX_LAUNCH_SPEED - 70);
        const nx = dx / dist;
        const ny = dy / dist;

        return {
          vx: nx * speed,
          vy: ny * speed,
          nx,
          ny,
          dist: clampedDist,
          speed,
          powerRatio,
        };
      }

      if (this.kbAimActive && this.state === 'aiming') {
        const powerRatio = clamp(this.kbAimPower, 0.05, 1);
        const speed = 70 + powerRatio * (MAX_LAUNCH_SPEED - 70);
        const nx = Math.cos(this.kbAimAngle);
        const ny = Math.sin(this.kbAimAngle);
        const dist = MIN_PULL + powerRatio * (MAX_PULL - MIN_PULL);
        return {
          vx: nx * speed,
          vy: ny * speed,
          nx,
          ny,
          dist,
          speed,
          powerRatio,
        };
      }

      return null;
    }

    launchBall(vx, vy, powerRatio) {
      this.lastLie = { x: this.ball.x, y: this.ball.y };
      this.strokes += 1;
      this.ball.vx = vx;
      this.ball.vy = vy;
      this.ball.flightTime = 0;
      this.ball.portalCooldown = 0;
      this.ball.boostCooldowns = this.level.boosts.map(() => 0);
      this.ball.settledOnPlanet = false;
      this.trail = [{ x: this.ball.x, y: this.ball.y }];
      this.state = 'moving';

      if (!this.hasShotOnce) {
        this.hasShotOnce = true;
        this.elHintBar.classList.add('faded');
      }

      this.sound.playShot(powerRatio);
      this.spawnBurst(this.ball.x, this.ball.y, '#38e8ff', 10, 140);
      this.updateHUD();
    }

    // =======================================================================
    // PHYSICS STEP (SHARED BY LIVE SIMULATION & REAL-TIME TRAJECTORY PREVIEW)
    // =======================================================================
    stepBallPhysics(ball, level, dt, isPreview) {
      ball.flightTime += dt;
      if (ball.portalCooldown > 0) ball.portalCooldown -= dt;
      for (let i = 0; i < ball.boostCooldowns.length; i++) {
        if (ball.boostCooldowns[i] > 0) ball.boostCooldowns[i] -= dt;
      }

      let ax = 0;
      let ay = 0;
      let gravMag = 0;

      // 1. Newtonian Gravity from Planets
      for (let i = 0; i < level.planets.length; i++) {
        const p = level.planets[i];
        const dx = p.x - ball.x;
        const dy = p.y - ball.y;
        const distSq = dx * dx + dy * dy;
        const minDist = p.r + BALL_R;
        const effDistSq = Math.max(distSq, minDist * minDist);
        const dist = Math.sqrt(distSq) || 0.001;
        const accel = (GRAVITY_G * p.mass) / effDistSq;
        ax += (dx / dist) * accel;
        ay += (dy / dist) * accel;
        gravMag += accel;
      }

      // 2. Newtonian Gravity from Black Holes
      for (let i = 0; i < level.blackHoles.length; i++) {
        const bh = level.blackHoles[i];
        const dx = bh.x - ball.x;
        const dy = bh.y - ball.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 0.001;
        if (dist < bh.r + BALL_R * 0.35) {
          return { event: 'blackHole', source: bh };
        }
        const effDistSq = Math.max(distSq, bh.r * bh.r);
        const accel = (GRAVITY_G * bh.mass) / effDistSq;
        ax += (dx / dist) * accel;
        ay += (dy / dist) * accel;
        gravMag += accel * 1.2;
      }

      // 3. Wormhole Cup Capture Well
      const hdx = level.hole.x - ball.x;
      const hdy = level.hole.y - ball.y;
      const hDist = Math.hypot(hdx, hdy);
      if (hDist < HOLE_WELL_R && hDist > 0.001) {
        const wellFactor = 1 - hDist / HOLE_WELL_R;
        const wellAccel = 560 * wellFactor;
        ax += (hdx / hDist) * wellAccel;
        ay += (hdy / hDist) * wellAccel;
      }

      ball.lastGravMag = gravMag;

      // Integrate velocity
      ball.vx += ax * dt;
      ball.vy += ay * dt;

      // Space-dust friction (ramps up gently if orbiting a long time so game never soft-locks)
      const speedBeforeDrag = Math.hypot(ball.vx, ball.vy);
      let drag = SPACE_DRAG;
      if (speedBeforeDrag < 65) drag = LOW_SPEED_DRAG;
      if (ball.flightTime > 9) {
        drag += (ball.flightTime - 9) * 0.35;
      }
      const damp = Math.exp(-drag * dt);
      ball.vx *= damp;
      ball.vy *= damp;

      // Clamp maximum velocity
      const curSpeed = Math.hypot(ball.vx, ball.vy);
      if (curSpeed > MAX_SPEED) {
        const s = MAX_SPEED / curSpeed;
        ball.vx *= s;
        ball.vy *= s;
      }

      // Integrate position
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      // 4. Arena Wall Elastic Collisions
      const wallRestitution = 0.84;
      if (ball.x - BALL_R < PLAY_MIN_X) {
        ball.x = PLAY_MIN_X + BALL_R;
        if (ball.vx < 0) {
          const impact = Math.abs(ball.vx);
          ball.vx = -ball.vx * wallRestitution;
          if (!isPreview && impact > 25) {
            this.wallFlashes.left = 1;
            this.sound.playWallBounce(impact / 650);
            this.spawnBurst(PLAY_MIN_X + 2, ball.y, '#38e8ff', 7, 110);
          }
        }
      } else if (ball.x + BALL_R > PLAY_MAX_X) {
        ball.x = PLAY_MAX_X - BALL_R;
        if (ball.vx > 0) {
          const impact = Math.abs(ball.vx);
          ball.vx = -ball.vx * wallRestitution;
          if (!isPreview && impact > 25) {
            this.wallFlashes.right = 1;
            this.sound.playWallBounce(impact / 650);
            this.spawnBurst(PLAY_MAX_X - 2, ball.y, '#38e8ff', 7, 110);
          }
        }
      }

      if (ball.y - BALL_R < PLAY_MIN_Y) {
        ball.y = PLAY_MIN_Y + BALL_R;
        if (ball.vy < 0) {
          const impact = Math.abs(ball.vy);
          ball.vy = -ball.vy * wallRestitution;
          if (!isPreview && impact > 25) {
            this.wallFlashes.top = 1;
            this.sound.playWallBounce(impact / 650);
            this.spawnBurst(ball.x, PLAY_MIN_Y + 2, '#38e8ff', 7, 110);
          }
        }
      } else if (ball.y + BALL_R > PLAY_MAX_Y) {
        ball.y = PLAY_MAX_Y - BALL_R;
        if (ball.vy > 0) {
          const impact = Math.abs(ball.vy);
          ball.vy = -ball.vy * wallRestitution;
          if (!isPreview && impact > 25) {
            this.wallFlashes.bottom = 1;
            this.sound.playWallBounce(impact / 650);
            this.spawnBurst(ball.x, PLAY_MAX_Y - 2, '#38e8ff', 7, 110);
          }
        }
      }

      // 5. Planet Surface Collisions (supports both crisp bounce & settling on surface)
      let supportedByPlanet = false;
      for (let i = 0; i < level.planets.length; i++) {
        const p = level.planets[i];
        const dx = ball.x - p.x;
        const dy = ball.y - p.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDist = p.r + BALL_R;
        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x = p.x + nx * minDist;
          ball.y = p.y + ny * minDist;

          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            const impact = -vn;
            if (impact > 36) {
              const restitution = 0.76;
              ball.vx -= (1 + restitution) * vn * nx;
              ball.vy -= (1 + restitution) * vn * ny;
              if (!isPreview) {
                const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
                this.sound.playPlanetBounce(impact / 500);
                this.spawnBurst(p.x + nx * p.r, p.y + ny * p.r, pal.core, 8, 120);
              }
            } else {
              // Cancel tiny inward velocity & apply surface rolling friction
              ball.vx -= vn * nx;
              ball.vy -= vn * ny;
              const surfDamp = Math.exp(-5.5 * dt);
              ball.vx *= surfDamp;
              ball.vy *= surfDamp;
              supportedByPlanet = true;
            }
          } else {
            supportedByPlanet = true;
          }
        }
      }

      // 6. Elastic Asteroid Bumpers
      for (let i = 0; i < level.asteroids.length; i++) {
        const ast = level.asteroids[i];
        const dx = ball.x - ast.x;
        const dy = ball.y - ast.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDist = ast.r + BALL_R;
        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x = ast.x + nx * minDist;
          ball.y = ast.y + ny * minDist;

          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            const bounceRestitution = 1.12;
            ball.vx -= (1 + bounceRestitution) * vn * nx;
            ball.vy -= (1 + bounceRestitution) * vn * ny;

            // Ensure lively pinball kick
            const postSpeed = Math.hypot(ball.vx, ball.vy);
            if (postSpeed < 260) {
              ball.vx += nx * (260 - postSpeed);
              ball.vy += ny * (260 - postSpeed);
            } else if (postSpeed > MAX_SPEED) {
              const s = MAX_SPEED / postSpeed;
              ball.vx *= s;
              ball.vy *= s;
            }

            if (!isPreview) {
              ast.hitFlash = 1;
              this.sound.playAsteroidBounce();
              this.spawnBurst(ast.x + nx * ast.r, ast.y + ny * ast.r, '#ffd166', 14, 200);
              this.spawnShockwave(ast.x, ast.y, '#ffd166', ast.r + 28);
            }
          }
        }
      }

      // 7. Speed Boost Rings
      for (let i = 0; i < level.boosts.length; i++) {
        const b = level.boosts[i];
        if (ball.boostCooldowns[i] > 0) continue;
        const d = Math.hypot(ball.x - b.x, ball.y - b.y);
        if (d < b.r + BALL_R * 0.4) {
          const bx = Math.cos(b.angle);
          const by = Math.sin(b.angle);
          ball.vx = ball.vx * 0.68 + bx * (b.boost + Math.hypot(ball.vx, ball.vy) * 0.42);
          ball.vy = ball.vy * 0.68 + by * (b.boost + Math.hypot(ball.vx, ball.vy) * 0.42);

          const spd = Math.hypot(ball.vx, ball.vy);
          if (spd > MAX_SPEED) {
            ball.vx = (ball.vx / spd) * MAX_SPEED;
            ball.vy = (ball.vy / spd) * MAX_SPEED;
          }
          ball.boostCooldowns[i] = 0.35;

          if (!isPreview) {
            this.sound.playBoost();
            this.spawnShockwave(b.x, b.y, '#38e8ff', b.r + 44);
            this.spawnBurst(b.x, b.y, '#38e8ff', 16, 220);
          }
        }
      }

      // 8. Paired Teleport Portals
      if (ball.portalCooldown <= 0) {
        for (let i = 0; i < level.portals.length; i++) {
          const pt = level.portals[i];
          const dA = Math.hypot(ball.x - pt.ax, ball.y - pt.ay);
          const dB = Math.hypot(ball.x - pt.bx, ball.y - pt.by);
          const triggerR = pt.r + BALL_R * 0.35;
          if (dA < triggerR) {
            ball.x = pt.bx;
            ball.y = pt.by;
            ball.portalCooldown = 0.28;
            if (!isPreview) {
              const col = PORTAL_COLORS[pt.colorIdx % PORTAL_COLORS.length].main;
              this.sound.playPortal();
              this.spawnBurst(pt.ax, pt.ay, col, 14, 160);
              this.spawnBurst(pt.bx, pt.by, col, 16, 180);
              this.spawnShockwave(pt.bx, pt.by, col, pt.r + 36);
              this.trail.push({ break: true });
            }
            return { event: 'portal' };
          } else if (dB < triggerR) {
            ball.x = pt.ax;
            ball.y = pt.ay;
            ball.portalCooldown = 0.28;
            if (!isPreview) {
              const col = PORTAL_COLORS[pt.colorIdx % PORTAL_COLORS.length].main;
              this.sound.playPortal();
              this.spawnBurst(pt.bx, pt.by, col, 14, 160);
              this.spawnBurst(pt.ax, pt.ay, col, 16, 180);
              this.spawnShockwave(pt.ax, pt.ay, col, pt.r + 36);
              this.trail.push({ break: true });
            }
            return { event: 'portal' };
          }
        }
      }

      // 9. Wormhole Goal Capture Check
      const goalDist = Math.hypot(level.hole.x - ball.x, level.hole.y - ball.y);
      const speedNow = Math.hypot(ball.vx, ball.vy);
      if (goalDist < HOLE_R * 0.88 && speedNow < 470) {
        return { event: 'sunk' };
      }

      // 10. Ball Stopping Condition
      if (supportedByPlanet && speedNow < STOP_SPEED * 1.4) {
        ball.vx = 0;
        ball.vy = 0;
        ball.settledOnPlanet = true;
        return { event: 'stopped' };
      }

      if (
        (speedNow < STOP_SPEED && gravMag < 58 && ball.flightTime > 0.25) ||
        (speedNow < 5 && ball.flightTime > 0.5) ||
        ball.flightTime > MAX_FLIGHT_TIME
      ) {
        ball.vx = 0;
        ball.vy = 0;
        return { event: 'stopped' };
      }

      return { event: null };
    }

    computeTrajectoryPreview(shot) {
      const sim = this.createBallState(this.ball.x, this.ball.y);
      sim.vx = shot.vx;
      sim.vy = shot.vy;
      sim.boostCooldowns = this.level.boosts.map(() => 0);

      const points = [];
      let outcome = 'normal'; // 'normal' | 'sunk' | 'blackHole'
      const totalSteps = 195; // ~1.62 seconds of physics lookahead
      const sampleEvery = 5;

      for (let step = 1; step <= totalSteps; step++) {
        const res = this.stepBallPhysics(sim, this.level, FIXED_DT, true);
        if (res.event === 'portal') {
          points.push({ x: sim.x, y: sim.y, portalJump: true });
          continue;
        }
        if (step % sampleEvery === 0) {
          points.push({ x: sim.x, y: sim.y });
        }
        if (res.event === 'sunk') {
          points.push({ x: this.level.hole.x, y: this.level.hole.y });
          outcome = 'sunk';
          break;
        }
        if (res.event === 'blackHole') {
          points.push({ x: sim.x, y: sim.y });
          outcome = 'blackHole';
          break;
        }
        if (res.event === 'stopped') {
          break;
        }
      }

      return { points, outcome };
    }

    // =======================================================================
    // PARTICLES, SHOCKWAVES & FIREWORKS
    // =======================================================================
    spawnBurst(x, y, color, count, maxSpeed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 0.75) * maxSpeed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 1.8 + Math.random() * 2.8,
          life: 0.4 + Math.random() * 0.45,
          maxLife: 0.85,
          color,
          drag: 2.8,
        });
      }
    }

    spawnFirework(x, y) {
      const colors = ['#38e8ff', '#34f5a8', '#ffd166', '#ff6b8b', '#c084fc', '#ffffff'];
      const base = colors[Math.floor(Math.random() * colors.length)];
      const accent = colors[Math.floor(Math.random() * colors.length)];
      const count = 36;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.15;
        const spd = 90 + Math.random() * 220;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 2.2 + Math.random() * 2.6,
          life: 0.9 + Math.random() * 0.65,
          maxLife: 1.55,
          color: i % 2 === 0 ? base : accent,
          drag: 1.35,
          gravityY: 90,
        });
      }
      this.spawnShockwave(x, y, base, 95);
    }

    spawnShockwave(x, y, color, maxR) {
      this.shockwaves.push({
        x,
        y,
        r: 8,
        maxR,
        color,
        life: 0.42,
        maxLife: 0.42,
      });
    }

    // =======================================================================
    // HOLE COMPLETE, LEVEL SELECT & SCORECARD
    // =======================================================================
    onHoleSunk() {
      this.state = 'sinking';
      this.sinkAnim = 0;
      this.sound.updateGravityHum(0);
      this.sound.playFanfare(this.strokes, this.level.par);
      this.spawnBurst(this.level.hole.x, this.level.hole.y, '#34f5a8', 32, 260);
      this.spawnBurst(this.level.hole.x, this.level.hole.y, '#ffd166', 22, 210);
      this.spawnShockwave(this.level.hole.x, this.level.hole.y, '#34f5a8', 85);

      this.holeScores[this.levelIdx] = this.strokes;
      this.saveHoleBest(this.levelIdx, this.strokes);
      this.updateHUD();
    }

    showHoleCompleteModal() {
      this.state = 'holeComplete';
      const par = this.level.par;
      const diff = this.strokes - par;
      const callout = golfCallout(this.strokes, par);

      this.elHoleBadge.textContent = callout.badge;
      this.elHoleCallout.textContent = callout.title;
      this.elHoleSubtitle.textContent = `Hole ${this.levelIdx + 1} \u2022 ${this.level.name}`;

      this.elSumPar.textContent = par;
      this.elSumStrokes.textContent = this.strokes;

      this.elSumDiff.textContent = formatVsPar(diff);
      this.elSumDiff.className = `summary-val ${scoreClass(diff)}`;

      const totalDiff = this.getRunningDiff();
      this.elSumTotal.textContent = formatVsPar(totalDiff);
      this.elSumTotal.className = `summary-val ${scoreClass(totalDiff)}`;

      const isLast = this.levelIdx === LEVELS.length - 1;
      this.elBtnNextHole.textContent = isLast ? 'View Scorecard \u2192' : 'Next Hole \u2192';

      this.elHoleOverlay.classList.remove('hidden');
    }

    advanceFromHoleComplete() {
      if (this.levelIdx < LEVELS.length - 1) {
        this.loadLevel(this.levelIdx + 1);
      } else {
        this.openScorecardModal();
      }
    }

    getRunningDiff() {
      let diff = 0;
      for (let i = 0; i < LEVELS.length; i++) {
        if (this.holeScores[i] !== null) {
          diff += this.holeScores[i] - LEVELS[i].par;
        }
      }
      return diff;
    }

    updateHUD() {
      this.elHoleNum.textContent = `HOLE ${this.levelIdx + 1} / ${LEVELS.length}`;
      this.elHoleName.textContent = this.level.name;
      this.elPar.textContent = `PAR ${this.level.par}`;
      this.elStrokes.textContent = String(this.strokes);

      const runningDiff = this.getRunningDiff();
      this.elTotal.textContent = formatVsPar(runningDiff);
      this.elTotal.className = `stat-val ${scoreClass(runningDiff)}`;

      this.elBest.textContent = this.bestTotalDiff === null ? '\u2014' : formatVsPar(this.bestTotalDiff);
    }

    openLevelsModal() {
      this.elLevelsGrid.innerHTML = '';
      LEVELS.forEach((lvl, idx) => {
        const tile = document.createElement('button');
        tile.className = 'level-tile' + (idx === this.levelIdx ? ' active' : '');
        const best = this.holeBests[idx];
        const session = this.holeScores[idx];

        let scoreStr = best !== undefined ? `Best: ${best}` : 'Unplayed';
        if (session !== null) {
          const d = session - lvl.par;
          scoreStr = `Run: ${session} (${formatVsPar(d)})`;
        }

        tile.innerHTML = `
          <div class="tile-top">
            <span>HOLE ${idx + 1}</span>
            <span>PAR ${lvl.par}</span>
          </div>
          <div class="tile-name">${lvl.name}</div>
          <div class="tile-meta">
            <span>${scoreStr}</span>
          </div>
        `;
        tile.addEventListener('click', () => {
          this.sound.init();
          this.loadLevel(idx);
        });
        this.elLevelsGrid.appendChild(tile);
      });
      this.elLevelsModal.classList.remove('hidden');
    }

    openScorecardModal() {
      this.hideAllModals();
      this.state = 'scorecard';
      this.fireworksActive = true;
      this.fireworkTimer = 0.05;

      let totalStrokes = 0;
      let totalPar = 0;
      let allPlayed = true;

      this.elScorecardBody.innerHTML = '';
      LEVELS.forEach((lvl, idx) => {
        const sc = this.holeScores[idx];
        totalPar += lvl.par;
        if (sc === null) {
          allPlayed = false;
        } else {
          totalStrokes += sc;
        }

        const tr = document.createElement('tr');
        const diff = sc === null ? null : sc - lvl.par;
        tr.innerHTML = `
          <td>${idx + 1}</td>
          <td>${lvl.name}</td>
          <td>${lvl.par}</td>
          <td>${sc === null ? '\u2014' : sc}</td>
          <td class="${diff === null ? '' : scoreClass(diff)}">${diff === null ? '\u2014' : formatVsPar(diff)}</td>
        `;
        this.elScorecardBody.appendChild(tr);
      });

      const finalDiff = totalStrokes - totalPar;
      let isNewBest = false;
      if (allPlayed && (this.bestTotalDiff === null || finalDiff < this.bestTotalDiff)) {
        this.saveBestTotal(finalDiff);
        isNewBest = true;
      }

      this.elFinalStrokes.textContent = allPlayed ? String(totalStrokes) : `${totalStrokes}*`;
      this.elFinalVsPar.textContent = formatVsPar(this.getRunningDiff());
      this.elFinalVsPar.className = `total-big ${scoreClass(this.getRunningDiff())}`;
      this.elFinalBest.textContent = this.bestTotalDiff === null ? '\u2014' : formatVsPar(this.bestTotalDiff);

      if (isNewBest) {
        this.elNewBestBanner.classList.remove('hidden');
      } else {
        this.elNewBestBanner.classList.add('hidden');
      }

      this.updateHUD();
      this.elScorecardModal.classList.remove('hidden');
    }

    // =======================================================================
    // UPDATE LOOP
    // =======================================================================
    update(dt) {
      this.time += dt;

      // Decay flashes
      this.wallFlashes.top = Math.max(0, this.wallFlashes.top - dt * 3.5);
      this.wallFlashes.bottom = Math.max(0, this.wallFlashes.bottom - dt * 3.5);
      this.wallFlashes.left = Math.max(0, this.wallFlashes.left - dt * 3.5);
      this.wallFlashes.right = Math.max(0, this.wallFlashes.right - dt * 3.5);

      this.level.asteroids.forEach((ast) => {
        if (ast.hitFlash > 0) ast.hitFlash = Math.max(0, ast.hitFlash - dt * 4);
      });

      // Occasional ambient shooting star
      if (Math.random() < dt * 0.25 && this.shootingStars.length < 2) {
        this.shootingStars.push({
          x: Math.random() * this.viewW,
          y: Math.random() * this.viewH * 0.5,
          vx: 380 + Math.random() * 340,
          vy: 140 + Math.random() * 140,
          life: 0.75,
          maxLife: 0.75,
        });
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const ss = this.shootingStars[i];
        ss.x += ss.vx * dt;
        ss.y += ss.vy * dt;
        ss.life -= dt;
        if (ss.life <= 0) this.shootingStars.splice(i, 1);
      }

      // Celebration fireworks on scorecard
      if (this.fireworksActive) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.42 + Math.random() * 0.45;
          const fx = PLAY_MIN_X + 100 + Math.random() * (PLAY_MAX_X - PLAY_MIN_X - 200);
          const fy = PLAY_MIN_Y + 70 + Math.random() * (PLAY_MAX_Y - PLAY_MIN_Y - 160);
          this.spawnFirework(fx, fy);
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.gravityY) p.vy += p.gravityY * dt;
        const d = Math.exp(-(p.drag || 2) * dt);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Update shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        const t = 1 - sw.life / sw.maxLife;
        sw.r = 8 + (sw.maxR - 8) * (1 - Math.pow(1 - t, 3));
      }

      // Keyboard aiming updates
      if (this.state === 'aiming' && this.kbAimActive) {
        if (this.keysHeld.has('arrowleft') || this.keysHeld.has('a')) this.kbAimAngle -= 1.65 * dt;
        if (this.keysHeld.has('arrowright') || this.keysHeld.has('d')) this.kbAimAngle += 1.65 * dt;
        if (this.keysHeld.has('arrowup') || this.keysHeld.has('w')) this.kbAimPower = clamp(this.kbAimPower + 0.65 * dt, 0.05, 1);
        if (this.keysHeld.has('arrowdown') || this.keysHeld.has('s')) this.kbAimPower = clamp(this.kbAimPower - 0.65 * dt, 0.05, 1);
      }

      // Guard against NaN / out-of-bounds ball state
      if (!Number.isFinite(this.ball.x) || !Number.isFinite(this.ball.y)) {
        this.ball = this.createBallState(this.level.tee.x, this.level.tee.y);
        this.state = 'aiming';
      }

      // State-specific updates
      if (this.state === 'moving') {
        this.accumulator += Math.min(dt, 0.05);
        while (this.accumulator >= FIXED_DT && this.state === 'moving') {
          const res = this.stepBallPhysics(this.ball, this.level, FIXED_DT, false);
          this.accumulator -= FIXED_DT;

          if (res.event === 'sunk') {
            this.onHoleSunk();
            break;
          } else if (res.event === 'blackHole') {
            this.state = 'blackHoleReset';
            this.bhAnim = 0;
            this.bhTarget = { x: res.source.x, y: res.source.y };
            this.sound.updateGravityHum(0);
            this.sound.playBlackHole();
            this.spawnBurst(this.ball.x, this.ball.y, '#c084fc', 24, 220);
            this.spawnShockwave(res.source.x, res.source.y, '#a855f7', res.source.r + 50);
            this.showToast('BLACK HOLE! SHOT RESET');
            break;
          } else if (res.event === 'stopped') {
            this.state = 'aiming';
            this.sound.updateGravityHum(0);
            break;
          }
        }

        // Record ball trail
        if (this.state === 'moving') {
          const last = this.trail[this.trail.length - 1];
          if (!last || last.break || Math.hypot(this.ball.x - last.x, this.ball.y - last.y) > 4) {
            this.trail.push({ x: this.ball.x, y: this.ball.y });
            if (this.trail.length > 75) this.trail.shift();
          }
          // Modulate subtle gravity hum
          this.sound.updateGravityHum(clamp(this.ball.lastGravMag / 900, 0, 1));
        }
      } else if (this.state === 'sinking') {
        this.sinkAnim += dt * 1.9;
        // Spiral smoothly into wormhole center
        const angle = this.sinkAnim * 10;
        const shrink = Math.max(0, 1 - this.sinkAnim);
        this.ball.x = this.level.hole.x + Math.cos(angle) * shrink * 16;
        this.ball.y = this.level.hole.y + Math.sin(angle) * shrink * 16;

        if (this.sinkAnim >= 1) {
          this.showHoleCompleteModal();
        }
      } else if (this.state === 'blackHoleReset') {
        this.bhAnim += dt * 2.2;
        const shrink = Math.max(0, 1 - this.bhAnim);
        const angle = this.bhAnim * 14;
        this.ball.x = this.bhTarget.x + Math.cos(angle) * shrink * 24;
        this.ball.y = this.bhTarget.y + Math.sin(angle) * shrink * 24;

        if (this.bhAnim >= 1) {
          this.ball = this.createBallState(this.lastLie.x, this.lastLie.y);
          this.ball.boostCooldowns = this.level.boosts.map(() => 0);
          this.trail = [];
          this.state = 'aiming';
          this.spawnShockwave(this.ball.x, this.ball.y, '#38e8ff', 38);
        }
      }
    }

    // =======================================================================
    // RENDERING
    // =======================================================================
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. Full-viewport deep-space backdrop + twinkling parallax stars
      this.drawBackdrop(ctx);

      // 2. Transform into logical world coordinates (1200 x 720)
      ctx.save();
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);

      this.drawArenaFrame(ctx);
      this.drawGravityWells(ctx);
      this.drawBoostRings(ctx);
      this.drawPortals(ctx);
      this.drawHole(ctx);
      this.drawPlanets(ctx);
      this.drawBlackHoles(ctx);
      this.drawAsteroids(ctx);
      this.drawShockwaves(ctx);
      this.drawBallTrail(ctx);

      if (this.state === 'aiming' && (this.dragging || this.kbAimActive)) {
        this.drawAimAndTrajectory(ctx);
      }

      this.drawBall(ctx);
      this.drawParticles(ctx);

      ctx.restore();
      ctx.restore();
    }

    drawBackdrop(ctx) {
      if (this.nebulaCanvas) {
        ctx.drawImage(this.nebulaCanvas, 0, 0);
      } else {
        ctx.fillStyle = '#040714';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }

      // Subtle parallax offset from ball & pointer
      const px = ((this.ball.x / WORLD_W) - 0.5) * 18 + ((this.pointerWorld.x / WORLD_W) - 0.5) * 8;
      const py = ((this.ball.y / WORLD_H) - 0.5) * 14 + ((this.pointerWorld.y / WORLD_H) - 0.5) * 6;

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const depth = (s.layer + 1) * 0.45;
        let sx = (s.x * this.viewW - px * depth + this.time * (s.layer + 1) * 1.2) % this.viewW;
        let sy = (s.y * this.viewH - py * depth) % this.viewH;
        if (sx < 0) sx += this.viewW;
        if (sy < 0) sy += this.viewH;

        const twinkle = 0.45 + 0.55 * Math.sin(this.time * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = twinkle * (0.45 + s.layer * 0.25);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Ambient shooting stars
      for (let i = 0; i < this.shootingStars.length; i++) {
        const ss = this.shootingStars[i];
        const alpha = ss.life / ss.maxLife;
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.85})`);
        grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
        ctx.stroke();
      }
    }

    drawArenaFrame(ctx) {
      const w = PLAY_MAX_X - PLAY_MIN_X;
      const h = PLAY_MAX_Y - PLAY_MIN_Y;

      // Subtle inner playfield tint & faint coordinate grid
      ctx.save();
      ctx.fillStyle = 'rgba(8, 15, 36, 0.42)';
      roundRectPath(ctx, PLAY_MIN_X, PLAY_MIN_Y, w, h, 18);
      ctx.fill();

      ctx.strokeStyle = 'rgba(99, 149, 255, 0.055)';
      ctx.lineWidth = 1;
      for (let x = PLAY_MIN_X + 80; x < PLAY_MAX_X; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, PLAY_MIN_Y);
        ctx.lineTo(x, PLAY_MAX_Y);
        ctx.stroke();
      }
      for (let y = PLAY_MIN_Y + 80; y < PLAY_MAX_Y; y += 80) {
        ctx.beginPath();
        ctx.moveTo(PLAY_MIN_X, y);
        ctx.lineTo(PLAY_MAX_X, y);
        ctx.stroke();
      }

      // Glowing outer energy boundary
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.34)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(56, 232, 255, 0.45)';
      ctx.shadowBlur = 14;
      roundRectPath(ctx, PLAY_MIN_X, PLAY_MIN_Y, w, h, 18);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Wall impact flash highlights
      const drawEdgeFlash = (x1, y1, x2, y2, amt) => {
        if (amt <= 0.01) return;
        ctx.strokeStyle = `rgba(125, 249, 255, ${amt * 0.85})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      drawEdgeFlash(PLAY_MIN_X + 18, PLAY_MIN_Y, PLAY_MAX_X - 18, PLAY_MIN_Y, this.wallFlashes.top);
      drawEdgeFlash(PLAY_MIN_X + 18, PLAY_MAX_Y, PLAY_MAX_X - 18, PLAY_MAX_Y, this.wallFlashes.bottom);
      drawEdgeFlash(PLAY_MIN_X, PLAY_MIN_Y + 18, PLAY_MIN_X, PLAY_MAX_Y - 18, this.wallFlashes.left);
      drawEdgeFlash(PLAY_MAX_X, PLAY_MIN_Y + 18, PLAY_MAX_X, PLAY_MAX_Y - 18, this.wallFlashes.right);

      // Subtle Tee pad marker
      const tee = this.level.tee;
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tee.x, tee.y, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    drawGravityWells(ctx) {
      // Planet gravity field rings
      this.level.planets.forEach((p) => {
        const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
        const maxFieldR = p.r + 75 + Math.sqrt(p.mass) * 0.58;

        // Faint radial field fill
        const fieldGrad = ctx.createRadialGradient(p.x, p.y, p.r, p.x, p.y, maxFieldR);
        fieldGrad.addColorStop(0, pal.glow.replace(/[\d.]+\)$/, '0.16)'));
        fieldGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fieldGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, maxFieldR, 0, Math.PI * 2);
        ctx.fill();

        // Concentric inward-pulsing gravity rings
        const ringCount = 3;
        for (let i = 0; i < ringCount; i++) {
          const phase = ((i / ringCount) - (this.time * 0.16)) % 1;
          const norm = phase < 0 ? phase + 1 : phase;
          const r = p.r + 14 + norm * (maxFieldR - p.r - 14);
          const alpha = Math.sin(norm * Math.PI) * 0.24;
          ctx.strokeStyle = pal.ring;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      });

      // Black hole gravity warning rings
      this.level.blackHoles.forEach((bh) => {
        const maxFieldR = bh.r + 150;
        const grad = ctx.createRadialGradient(bh.x, bh.y, bh.r, bh.x, bh.y, maxFieldR);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
        grad.addColorStop(0.55, 'rgba(192, 38, 211, 0.07)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bh.x, bh.y, maxFieldR, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 3; i++) {
          const phase = ((i / 3) - (this.time * 0.28)) % 1;
          const norm = phase < 0 ? phase + 1 : phase;
          const r = bh.r + 10 + norm * 125;
          ctx.strokeStyle = `rgba(216, 118, 255, ${Math.sin(norm * Math.PI) * 0.3})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    drawPlanets(ctx) {
      this.level.planets.forEach((p) => {
        const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
        ctx.save();
        ctx.translate(p.x, p.y);

        // Back half of Saturn-style ring
        if (p.ringed) {
          ctx.save();
          ctx.rotate(p.ringTilt || -0.25);
          ctx.strokeStyle = pal.ring;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.65, p.r * 0.42, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Outer atmospheric glow
        const halo = ctx.createRadialGradient(0, 0, p.r * 0.85, 0, 0, p.r * 1.32);
        halo.addColorStop(0, pal.glow);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 1.32, 0, Math.PI * 2);
        ctx.fill();

        // Planet sphere with 3D lighting
        const grad = ctx.createRadialGradient(-p.r * 0.34, -p.r * 0.34, p.r * 0.1, 0, 0, p.r);
        grad.addColorStop(0, pal.core);
        grad.addColorStop(0.52, pal.mid);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle atmospheric surface bands clipped inside sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.clip();
        ctx.rotate(p.ringTilt || -0.2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.fillRect(-p.r * 1.2, -p.r * 0.45, p.r * 2.4, p.r * 0.16);
        ctx.fillRect(-p.r * 1.2, p.r * 0.12, p.r * 2.4, p.r * 0.22);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.fillRect(-p.r * 1.2, -p.r * 0.12, p.r * 2.4, p.r * 0.12);
        ctx.restore();

        // Bright sunlit rim
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, p.r - 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // Front half of Saturn-style ring
        if (p.ringed) {
          ctx.save();
          ctx.rotate(p.ringTilt || -0.25);
          ctx.strokeStyle = pal.core;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.65, p.r * 0.42, 0, 0, Math.PI);
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
      });
    }

    drawBlackHoles(ctx) {
      this.level.blackHoles.forEach((bh) => {
        ctx.save();
        ctx.translate(bh.x, bh.y);

        // Swirling plasma accretion disk
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate(this.time * (1.8 + i * 0.45) + i * 1.57);
          const arcGrad = ctx.createLinearGradient(-bh.r * 1.6, 0, bh.r * 1.6, 0);
          arcGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
          arcGrad.addColorStop(0.5, i % 2 === 0 ? 'rgba(232, 121, 249, 0.85)' : 'rgba(251, 146, 60, 0.78)');
          arcGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
          ctx.strokeStyle = arcGrad;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, bh.r * (1.15 + i * 0.12), 0, Math.PI * 1.15);
          ctx.stroke();
          ctx.restore();
        }

        // Intense photon ring
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Pitch-black singularity core
        const core = ctx.createRadialGradient(0, 0, bh.r * 0.45, 0, 0, bh.r);
        core.addColorStop(0, '#000000');
        core.addColorStop(0.8, '#090214');
        core.addColorStop(1, '#3b0764');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r - 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    }

    drawAsteroids(ctx) {
      this.level.asteroids.forEach((ast) => {
        ctx.save();
        ctx.translate(ast.x, ast.y);
        const popScale = 1 + ast.hitFlash * 0.18;
        ctx.scale(popScale, popScale);
        ctx.rotate(this.time * 0.18 * (ast.seed % 2 === 0 ? 1 : -1));

        // Glow on bounce
        if (ast.hitFlash > 0.02) {
          ctx.shadowColor = '#ffd166';
          ctx.shadowBlur = 22 * ast.hitFlash;
        }

        // Polygon body
        ctx.beginPath();
        ast.verts.forEach((v, i) => {
          if (i === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        });
        ctx.closePath();

        const grad = ctx.createRadialGradient(-ast.r * 0.3, -ast.r * 0.3, 2, 0, 0, ast.r * 1.1);
        if (ast.hitFlash > 0.2) {
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.55, '#f59e0b');
          grad.addColorStop(1, '#78350f');
        } else {
          grad.addColorStop(0, '#cbd5e1');
          grad.addColorStop(0.55, '#64748b');
          grad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = grad;
        ctx.fill();

        // Elastic energy rim
        ctx.strokeStyle = ast.hitFlash > 0.05 ? '#fde047' : 'rgba(255, 209, 102, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Crystalline crater accents
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.arc(-ast.r * 0.22, ast.r * 0.15, ast.r * 0.2, 0, Math.PI * 2);
        ctx.arc(ast.r * 0.25, -ast.r * 0.18, ast.r * 0.14, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    }

    drawBoostRings(ctx) {
      this.level.boosts.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        // Outer glowing ring halo
        const grad = ctx.createRadialGradient(0, 0, b.r * 0.3, 0, 0, b.r * 1.25);
        grad.addColorStop(0, 'rgba(56, 232, 255, 0.16)');
        grad.addColorStop(0.75, 'rgba(56, 232, 255, 0.09)');
        grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 1.25, 0, Math.PI * 2);
        ctx.fill();

        // Ring perimeter
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated forward chevrons
        for (let i = -1; i <= 1; i++) {
          const shift = ((this.time * 38 + i * 16) % 48) - 24;
          const alpha = 1 - Math.abs(shift) / 26;
          ctx.strokeStyle = `rgba(125, 249, 255, ${Math.max(0.15, alpha)})`;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(shift - 8, -11);
          ctx.lineTo(shift + 5, 0);
          ctx.lineTo(shift - 8, 11);
          ctx.stroke();
        }

        ctx.restore();
      });
    }

    drawPortals(ctx) {
      this.level.portals.forEach((pt) => {
        const pal = PORTAL_COLORS[pt.colorIdx % PORTAL_COLORS.length];

        // Faint dashed quantum tether connecting the pair
        ctx.save();
        ctx.strokeStyle = pal.main;
        ctx.globalAlpha = 0.12;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 10]);
        ctx.beginPath();
        ctx.moveTo(pt.ax, pt.ay);
        ctx.lineTo(pt.bx, pt.by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        const drawNode = (x, y, dir) => {
          ctx.save();
          ctx.translate(x, y);

          const halo = ctx.createRadialGradient(0, 0, pt.r * 0.2, 0, 0, pt.r * 1.55);
          halo.addColorStop(0, pal.glow);
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * 1.55, 0, Math.PI * 2);
          ctx.fill();

          // Dark vortex interior
          ctx.fillStyle = 'rgba(5, 10, 26, 0.85)';
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * 0.82, 0, Math.PI * 2);
          ctx.fill();

          // Counter-rotating portal arcs
          ctx.save();
          ctx.rotate(this.time * 2.6 * dir);
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = 3;
          for (let k = 0; k < 3; k++) {
            const a = (k / 3) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(0, 0, pt.r, a, a + 1.2);
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.rotate(-this.time * 3.8 * dir);
          ctx.strokeStyle = pal.core;
          ctx.lineWidth = 2;
          for (let k = 0; k < 2; k++) {
            const a = k * Math.PI;
            ctx.beginPath();
            ctx.arc(0, 0, pt.r * 0.56, a, a + 1.6);
            ctx.stroke();
          }
          ctx.restore();

          // Center glowing pip
          ctx.fillStyle = pal.core;
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        };

        drawNode(pt.ax, pt.ay, 1);
        drawNode(pt.bx, pt.by, -1);
      });
    }

    drawHole(ctx) {
      const h = this.level.hole;
      ctx.save();
      ctx.translate(h.x, h.y);

      // Subtle pulsing capture-well boundary
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2);
      ctx.strokeStyle = `rgba(52, 245, 168, ${0.12 + pulse * 0.12})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_WELL_R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Radiant green/gold wormhole aura
      const aura = ctx.createRadialGradient(0, 0, HOLE_R * 0.2, 0, 0, HOLE_R * 2.2);
      aura.addColorStop(0, 'rgba(255, 209, 102, 0.52)');
      aura.addColorStop(0.45, 'rgba(52, 245, 168, 0.34)');
      aura.addColorStop(1, 'rgba(52, 245, 168, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Deep emerald cup interior
      const cup = ctx.createRadialGradient(0, 0, 2, 0, 0, HOLE_R);
      cup.addColorStop(0, '#02150f');
      cup.addColorStop(0.75, '#064e3b');
      cup.addColorStop(1, '#34f5a8');
      ctx.fillStyle = cup;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R, 0, Math.PI * 2);
      ctx.fill();

      // Spinning golden/emerald vortex arcs
      ctx.save();
      ctx.rotate(-this.time * 2.4);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, HOLE_R + 3, a, a + 1.15);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#34f5a8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R, 0, Math.PI * 2);
      ctx.stroke();

      // Cosmic golf flagstick & waving gold pennant
      const wave = Math.sin(this.time * 5.2) * 3.5;
      ctx.strokeStyle = '#eef4ff';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -48);
      ctx.stroke();

      ctx.fillStyle = '#ffd166';
      ctx.shadowColor = 'rgba(255, 209, 102, 0.7)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(1, -48);
      ctx.quadraticCurveTo(16, -45 + wave, 30, -39 + wave * 0.7);
      ctx.quadraticCurveTo(15, -35 + wave * 0.4, 1, -31);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    drawBallTrail(ctx) {
      if (this.trail.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1];
        const b = this.trail[i];
        if (a.break || b.break) continue;
        const t = i / this.trail.length;
        ctx.strokeStyle = `rgba(125, 249, 255, ${t * 0.52})`;
        ctx.lineWidth = t * BALL_R * 1.15;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawBall(ctx) {
      let scale = 1;
      if (this.state === 'sinking') scale = Math.max(0.08, 1 - this.sinkAnim);
      if (this.state === 'blackHoleReset') scale = Math.max(0.08, 1 - this.bhAnim);
      if (this.state === 'holeComplete' || this.state === 'scorecard') return;

      const r = BALL_R * scale;
      ctx.save();
      ctx.translate(this.ball.x, this.ball.y);

      // Subtle ready pulse & clear first-shot callout when aiming
      if (this.state === 'aiming' && !this.dragging && !this.kbAimActive) {
        const pulse = (this.time * 1.15) % 1;
        ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - pulse) * 0.72})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, BALL_R + 5 + pulse * 18, 0, Math.PI * 2);
        ctx.stroke();

        if (!this.hasShotOnce && this.levelIdx === 0) {
          const bob = Math.sin(this.time * 3.5) * 4;
          ctx.save();
          ctx.font = '700 13px system-ui, -apple-system, "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          const label = 'DRAG BACK TO SHOOT';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(8, 15, 36, 0.85)';
          ctx.strokeStyle = 'rgba(56, 232, 255, 0.65)';
          ctx.lineWidth = 1.4;
          roundRectPath(ctx, -tw / 2 - 12, -52 + bob, tw + 24, 26, 13);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0faff';
          ctx.fillText(label, 0, -35 + bob);
          ctx.restore();
        }
      }

      // Luminous halo
      const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.5);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
      glow.addColorStop(0.5, 'rgba(56, 232, 255, 0.32)');
      glow.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Pearl golf ball body
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.65, '#dbeafe');
      grad.addColorStop(1, '#60a5fa');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawAimAndTrajectory(ctx) {
      const shot = this.getShotVector();
      if (!shot) return;

      const powerColor =
        shot.powerRatio < 0.45
          ? '#34f5a8'
          : shot.powerRatio < 0.78
          ? '#ffd166'
          : '#ff6b8b';

      // 1. Real-time physics trajectory preview
      const preview = this.computeTrajectoryPreview(shot);
      ctx.save();
      for (let i = 0; i < preview.points.length; i++) {
        const pt = preview.points[i];
        if (pt.portalJump) continue;
        const frac = i / Math.max(1, preview.points.length - 1);
        const alpha = (1 - frac * 0.82) * 0.92;
        const dotR = Math.max(2, (1 - frac * 0.55) * 4.4);

        let col = powerColor;
        if (preview.outcome === 'sunk' && frac > 0.55) col = '#34f5a8';
        if (preview.outcome === 'blackHole' && frac > 0.65) col = '#ff4d6d';

        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // End indicator if trajectory hits black hole or sinks
      if (preview.points.length > 0) {
        const last = preview.points[preview.points.length - 1];
        if (preview.outcome === 'blackHole') {
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(last.x - 6, last.y - 6);
          ctx.lineTo(last.x + 6, last.y + 6);
          ctx.moveTo(last.x + 6, last.y - 6);
          ctx.lineTo(last.x - 6, last.y + 6);
          ctx.stroke();
        } else if (preview.outcome === 'sunk') {
          ctx.strokeStyle = '#34f5a8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(this.level.hole.x, this.level.hole.y, HOLE_R + 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 2. Slingshot pullback visual anchored at ball
      const pullEndX = this.ball.x - shot.nx * (shot.dist * 0.72);
      const pullEndY = this.ball.y - shot.ny * (shot.dist * 0.72);

      const bandGrad = ctx.createLinearGradient(this.ball.x, this.ball.y, pullEndX, pullEndY);
      bandGrad.addColorStop(0, powerColor);
      bandGrad.addColorStop(1, 'rgba(255, 255, 255, 0.2)');
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.ball.x, this.ball.y);
      ctx.lineTo(pullEndX, pullEndY);
      ctx.stroke();

      // Pull handle ring
      ctx.fillStyle = powerColor;
      ctx.beginPath();
      ctx.arc(pullEndX, pullEndY, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Power gauge ring around the ball
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.ball.x, this.ball.y, BALL_R + 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = powerColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(
        this.ball.x,
        this.ball.y,
        BALL_R + 10,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, shot.powerRatio)
      );
      ctx.stroke();

      // Power percentage label near handle
      const pct = Math.round(shot.powerRatio * 100);
      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = '#eef4ff';
      ctx.textAlign = 'center';
      ctx.fillText(`${pct}%`, pullEndX, pullEndY - 12);

      ctx.restore();
    }

    drawShockwaves(ctx) {
      for (let i = 0; i < this.shockwaves.length; i++) {
        const sw = this.shockwaves[i];
        const alpha = (sw.life / sw.maxLife) * 0.72;
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.6 * (sw.life / sw.maxLife);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawParticles(ctx) {
      ctx.save();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // =======================================================================
    // MAIN RAF LOOP
    // =======================================================================
    loop(now) {
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;

      this.update(dt);
      this.render();

      requestAnimationFrame((t) => this.loop(t));
    }
  }

  // Boot game once DOM is ready
  window.addEventListener('DOMContentLoaded', () => {
    new CosmosGolfGame();
  });
})();
