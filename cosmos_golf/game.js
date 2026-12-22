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
    azure:   { core: '#cffafe', light: '#38bdf8', mid: '#0284c7', deep: '#1d4ed8', dark: '#081b4b', storm: '#f0f9ff', rim: '#67e8f9', bounce: '#818cf8', glow: 'rgba(56, 189, 248, 0.52)', ring: 'rgba(186, 230, 253, 0.46)', ringAccent: 'rgba(244, 114, 182, 0.56)' },
    emerald: { core: '#a7f3d0', light: '#34d399', mid: '#059669', deep: '#064e3b', dark: '#032018', storm: '#ecfdf5', rim: '#6ee7b7', bounce: '#38bdf8', glow: 'rgba(52, 245, 168, 0.44)', ring: 'rgba(167, 243, 208, 0.4)',  ringAccent: 'rgba(56, 232, 255, 0.5)' },
    amber:   { core: '#fef08a', light: '#fbbf24', mid: '#d97706', deep: '#78350f', dark: '#2d1103', storm: '#fffbeb', rim: '#fde047', bounce: '#fb7185', glow: 'rgba(251, 191, 36, 0.46)', ring: 'rgba(254, 240, 138, 0.42)', ringAccent: 'rgba(251, 146, 60, 0.55)' },
    coral:   { core: '#fecdd3', light: '#fb7185', mid: '#e11d48', deep: '#881337', dark: '#310414', storm: '#fff1f2', rim: '#fda4af', bounce: '#c084fc', glow: 'rgba(251, 113, 133, 0.46)', ring: 'rgba(253, 164, 175, 0.4)', ringAccent: 'rgba(192, 132, 252, 0.55)' },
    violet:  { core: '#ede9fe', light: '#c084fc', mid: '#7c3aed', deep: '#4c1d95', dark: '#1a073d', storm: '#f5f3ff', rim: '#d8b4fe', bounce: '#38e8ff', glow: 'rgba(167, 139, 250, 0.48)', ring: 'rgba(221, 214, 254, 0.44)', ringAccent: 'rgba(56, 232, 255, 0.55)' },
    teal:    { core: '#ccfbf1', light: '#2dd4bf', mid: '#0d9488', deep: '#115e59', dark: '#042226', storm: '#f0fdfa', rim: '#5eead4', bounce: '#a78bfa', glow: 'rgba(45, 212, 191, 0.45)',  ring: 'rgba(153, 246, 228, 0.4)',  ringAccent: 'rgba(167, 139, 250, 0.5)' },
    cyan:    { core: '#cffafe', light: '#22d3ee', mid: '#0284c7', deep: '#075985', dark: '#061f36', storm: '#ecfeff', rim: '#67e8f9', bounce: '#f472b6', glow: 'rgba(34, 211, 238, 0.46)', ring: 'rgba(165, 243, 252, 0.42)', ringAccent: 'rgba(244, 114, 182, 0.5)' },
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

  // Precompute jagged asteroid polygon vertices, bevels, craters & crystal veins
  LEVELS.forEach((lvl) => {
    lvl.asteroids.forEach((ast) => {
      const rand = seededRandom(ast.seed || 7);
      const count = 10;
      ast.verts = [];
      ast.innerVerts = [];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.18;
        const rad = ast.r * (0.83 + rand() * 0.25);
        const vx = Math.cos(angle) * rad;
        const vy = Math.sin(angle) * rad;
        ast.verts.push({ x: vx, y: vy });
        ast.innerVerts.push({
          x: vx * (0.56 + rand() * 0.14) - ast.r * 0.06,
          y: vy * (0.56 + rand() * 0.14) - ast.r * 0.06,
        });
      }
      ast.craters = [];
      const craterCount = 3 + Math.floor(rand() * 2);
      for (let c = 0; c < craterCount; c++) {
        const a = rand() * Math.PI * 2;
        const dist = ast.r * (0.12 + rand() * 0.38);
        ast.craters.push({
          x: Math.cos(a) * dist,
          y: Math.sin(a) * dist,
          r: ast.r * (0.11 + rand() * 0.13),
        });
      }
      ast.veins = [];
      const veinCount = 2 + Math.floor(rand() * 2);
      for (let v = 0; v < veinCount; v++) {
        const i1 = Math.floor(rand() * count);
        const i2 = (i1 + 3 + Math.floor(rand() * 3)) % count;
        const p1 = ast.verts[i1];
        const p2 = ast.verts[i2];
        ast.veins.push({
          x1: p1.x * 0.85,
          y1: p1.y * 0.85,
          mx: (p1.x + p2.x) * 0.2 + (rand() - 0.5) * ast.r * 0.35,
          my: (p1.y + p2.y) * 0.2 + (rand() - 0.5) * ast.r * 0.35,
          x2: p2.x * 0.85,
          y2: p2.y * 0.85,
        });
      }
      ast.ringTilt = (rand() - 0.5) * 1.1;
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

      // Background nebula offscreen cache + parallax stars + cached high-res sprites
      this.nebulaCanvas = null;
      this.planetSprites = new Map();
      this.ballSprite = null;
      this.ballSpin = 0;
      this.cometEmitAccum = 0;
      this.stars = [];
      this.sparkleStars = [];
      this.shootingStars = [];
      this.initStars();
      this.buildBallSprite();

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
    // BACKGROUND STARS, NEBULA & PROCEDURAL SPRITE CACHES
    // =======================================================================
    initStars() {
      const rand = seededRandom(90210);
      this.stars = [];
      for (let i = 0; i < 270; i++) {
        const layer = i < 120 ? 0 : i < 215 ? 1 : 2;
        const hues = ['#ffffff', '#dbeafe', '#cffafe', '#f5d0fe', '#fef3c7', '#e0e7ff', '#fbcfe8'];
        this.stars.push({
          x: rand(),
          y: rand(),
          r: (layer === 0 ? 0.65 : layer === 1 ? 1.1 : 1.75) * (0.7 + rand() * 0.65),
          layer,
          twinkleSpeed: 1.1 + rand() * 3.0,
          phase: rand() * Math.PI * 2,
          color: hues[Math.floor(rand() * hues.length)],
        });
      }

      // Bright 4-point diffraction sparkle stars matching cosmic cover art (needle-sharp flares)
      this.sparkleStars = [];
      const sparkleColors = ['#ffffff', '#a5f3fc', '#f5d0fe', '#fde68a', '#c4b5fd'];
      for (let i = 0; i < 16; i++) {
        this.sparkleStars.push({
          x: 0.04 + rand() * 0.92,
          y: 0.05 + rand() * 0.9,
          size: 5.5 + rand() * 6.5,
          layer: i % 3,
          twinkleSpeed: 1.4 + rand() * 2.2,
          phase: rand() * Math.PI * 2,
          color: sparkleColors[i % sparkleColors.length],
        });
      }
    }

    buildBallSprite() {
      const size = 96;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.44;

      g.save();
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.clip();

      // Pearl-white golf ball base sphere shading with subtle lavender/cyan bounce light
      const base = g.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.06, cx, cy, r * 1.08);
      base.addColorStop(0, '#ffffff');
      base.addColorStop(0.45, '#f1f5ff');
      base.addColorStop(0.78, '#cbd5f5');
      base.addColorStop(0.94, '#94a3d8');
      base.addColorStop(1, '#c4b5fd');
      g.fillStyle = base;
      g.fillRect(0, 0, size, size);

      // Subtle dimple pattern curved over sphere
      const rows = 7;
      for (let row = -3; row <= 3; row++) {
        const ny = row / (rows * 0.52);
        if (Math.abs(ny) >= 0.96) continue;
        const rowWidth = Math.sqrt(Math.max(0, 1 - ny * ny));
        const cols = Math.max(3, Math.round(rowWidth * 7));
        for (let col = 0; col < cols; col++) {
          const frac = cols === 1 ? 0 : (col / (cols - 1)) * 2 - 1;
          const nx = frac * rowWidth * 0.88;
          const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
          const dx = cx + nx * r * 0.92;
          const dy = cy + ny * r * 0.92;
          const dr = r * 0.125 * (0.55 + nz * 0.45);

          // Dimple recess shadow
          const dg = g.createRadialGradient(dx + dr * 0.25, dy + dr * 0.25, dr * 0.1, dx, dy, dr);
          dg.addColorStop(0, `rgba(100, 116, 175, ${0.28 * (1.15 - nz * 0.45)})`);
          dg.addColorStop(0.7, `rgba(148, 163, 215, ${0.14 * nz})`);
          dg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          g.fillStyle = dg;
          g.beginPath();
          g.ellipse(dx, dy, dr, dr * (0.72 + nz * 0.28), Math.atan2(ny, nx), 0, Math.PI * 2);
          g.fill();

          // Tiny bright dimple lip catchlight
          g.fillStyle = `rgba(255, 255, 255, ${0.38 * nz})`;
          g.beginPath();
          g.arc(dx - dr * 0.28, dy - dr * 0.28, dr * 0.28, 0, Math.PI * 2);
          g.fill();
        }
      }

      // Glossy specular highlight & cyan-lavender rim glow
      const spec = g.createRadialGradient(cx - r * 0.36, cy - r * 0.38, 0, cx - r * 0.34, cy - r * 0.36, r * 0.48);
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      spec.addColorStop(0.45, 'rgba(224, 247, 255, 0.35)');
      spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = spec;
      g.fillRect(0, 0, size, size);

      // Soft cyan Fresnel edge highlight
      const rim = g.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rim.addColorStop(0, 'rgba(56, 232, 255, 0)');
      rim.addColorStop(0.82, 'rgba(103, 232, 249, 0.18)');
      rim.addColorStop(1, 'rgba(224, 242, 254, 0.72)');
      g.fillStyle = rim;
      g.fillRect(0, 0, size, size);

      g.restore();
      this.ballSprite = c;
    }

    getPlanetSprite(p) {
      const key = `${p.palette}_${Math.round(p.r)}_${p.ringed ? 1 : 0}_${(p.ringTilt || 0).toFixed(2)}`;
      if (this.planetSprites.has(key)) return this.planetSprites.get(key);

      const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
      const scale = 2;
      const pad = Math.ceil(p.r * 0.42);
      const size = Math.ceil((p.r + pad) * 2 * scale);
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      const cx = size / 2;
      const cy = size / 2;
      const R = p.r * scale;

      const seedBase = Math.round(p.r * 37) + p.palette.charCodeAt(0) * 131 + (p.ringed ? 17 : 0);
      const rand = seededRandom(seedBase);

      // Outer atmospheric bloom halo
      const halo = g.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.36);
      halo.addColorStop(0, pal.glow);
      halo.addColorStop(0.55, pal.glow.replace(/[\d.]+\)$/, '0.16)'));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = halo;
      g.beginPath();
      g.arc(cx, cy, R * 1.36, 0, Math.PI * 2);
      g.fill();

      // Clipped planet body
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.clip();

      // Base illuminated sphere (rich, vivid sunlit gas giant)
      const base = g.createRadialGradient(cx - R * 0.28, cy - R * 0.30, R * 0.05, cx + R * 0.08, cy + R * 0.08, R * 1.15);
      base.addColorStop(0, pal.core);
      base.addColorStop(0.28, pal.light);
      base.addColorStop(0.62, pal.mid);
      base.addColorStop(0.88, pal.deep);
      base.addColorStop(1, pal.dark);
      g.fillStyle = base;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Swirling marbled procedural cloud bands (tilted with planet axis)
      g.save();
      g.translate(cx, cy);
      g.rotate(p.ringTilt || -0.22);

      const bandCount = 18;
      const bandColors = [pal.deep, pal.mid, pal.light, pal.core, pal.storm, pal.light, pal.mid, pal.deep];
      for (let b = 0; b < bandCount; b++) {
        const yBase = ((b / (bandCount - 1)) * 2 - 1) * R * 0.98;
        const thickness = R * (0.07 + rand() * 0.12);
        const amp1 = R * (0.038 + rand() * 0.065);
        const amp2 = R * (0.018 + rand() * 0.036);
        const ph1 = rand() * Math.PI * 2;
        const ph2 = rand() * Math.PI * 2;
        const freq1 = 2.0 + rand() * 2.5;
        const freq2 = 4.8 + rand() * 4.2;
        const col = bandColors[b % bandColors.length];

        g.beginPath();
        const steps = 32;
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * 2 - 1;
          const x = t * R * 1.2;
          const wave = Math.sin(t * freq1 + ph1) * amp1 + Math.cos(t * freq2 + ph2) * amp2;
          const y = yBase + wave - thickness * 0.5;
          if (s === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        for (let s = steps; s >= 0; s--) {
          const t = (s / steps) * 2 - 1;
          const x = t * R * 1.2;
          const wave = Math.sin(t * freq1 + ph1 + 0.6) * amp1 + Math.cos(t * freq2 + ph2 - 0.45) * amp2;
          const y = yBase + wave + thickness * 0.5;
          g.lineTo(x, y);
        }
        g.closePath();
        g.fillStyle = col;
        g.globalAlpha = col === pal.storm || col === pal.core ? 0.34 + rand() * 0.24 : 0.26 + rand() * 0.26;
        g.fill();
      }

      // Luminous equatorial marbled ice-cyan wispy streaks
      for (let w = 0; w < 9; w++) {
        const wy = (rand() - 0.5) * R * 1.25;
        const wx = (rand() - 0.5) * R * 0.55;
        const len = R * (0.55 + rand() * 0.72);
        g.strokeStyle = w % 2 === 0 ? pal.storm : pal.core;
        g.globalAlpha = 0.36 + rand() * 0.28;
        g.lineWidth = R * (0.022 + rand() * 0.036);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(wx - len * 0.5, wy);
        g.bezierCurveTo(
          wx - len * 0.18, wy - R * 0.11,
          wx + len * 0.18, wy + R * 0.11,
          wx + len * 0.5, wy - R * 0.03
        );
        g.stroke();
      }

      // Swirling storm ovals / vortices
      const stormCount = 2 + Math.floor(rand() * 2);
      for (let st = 0; st < stormCount; st++) {
        const sx = (rand() - 0.55) * R * 0.92;
        const sy = (rand() - 0.5) * R * 0.82;
        const srx = R * (0.14 + rand() * 0.1);
        const sry = srx * (0.44 + rand() * 0.18);
        const sg = g.createRadialGradient(sx, sy, sry * 0.12, sx, sy, srx);
        sg.addColorStop(0, pal.storm);
        sg.addColorStop(0.5, pal.core);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalAlpha = 0.58;
        g.fillStyle = sg;
        g.beginPath();
        g.ellipse(sx, sy, srx, sry, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
        g.fill();

        // Inner spiral swirl inside storm
        g.strokeStyle = pal.storm;
        g.globalAlpha = 0.52;
        g.lineWidth = Math.max(1.4, R * 0.018);
        g.beginPath();
        g.ellipse(sx, sy, srx * 0.62, sry * 0.56, 0, 0.2, Math.PI * 1.65);
        g.stroke();
      }

      // Subtle polar ice / mist caps
      g.globalAlpha = 0.32;
      const northCap = g.createRadialGradient(0, -R * 0.92, R * 0.05, 0, -R * 0.85, R * 0.6);
      northCap.addColorStop(0, pal.storm);
      northCap.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = northCap;
      g.fillRect(-R, -R, R * 2, R);

      // Ring shadow cast softly across planet sphere for ringed worlds
      if (p.ringed) {
        g.globalAlpha = 0.34;
        g.strokeStyle = '#030516';
        g.lineWidth = R * 0.11;
        g.beginPath();
        g.ellipse(0, R * 0.08, R * 1.32, R * 0.25, 0, 0.08, Math.PI - 0.08);
        g.stroke();
      }

      g.restore();
      g.globalAlpha = 1;

      // Crisp spherical shading keeping sunlit 65% vibrant & lower-right deep velvet shadow
      const shadow = g.createRadialGradient(cx - R * 0.40, cy - R * 0.40, R * 0.48, cx + R * 0.18, cy + R * 0.18, R * 1.12);
      shadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      shadow.addColorStop(0.58, 'rgba(5, 8, 28, 0.06)');
      shadow.addColorStop(0.84, 'rgba(4, 6, 24, 0.46)');
      shadow.addColorStop(1, 'rgba(2, 4, 18, 0.78)');
      g.fillStyle = shadow;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Crisp Fresnel crescent atmospheric rim glow (centered on sphere so it strictly hugs the edge)
      g.save();
      g.globalCompositeOperation = 'screen';
      const fresnel = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
      fresnel.addColorStop(0, 'rgba(255, 255, 255, 0)');
      fresnel.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
      fresnel.addColorStop(0.90, pal.rim);
      fresnel.addColorStop(1, '#ffffff');
      g.globalAlpha = 0.68;
      g.fillStyle = fresnel;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();

      // Sunlit upper-left bright crescent highlight arc
      const crescent = g.createLinearGradient(cx - R, cy - R, cx + R * 0.4, cy + R * 0.4);
      crescent.addColorStop(0, '#ffffff');
      crescent.addColorStop(0.45, pal.rim);
      crescent.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = crescent;
      g.globalAlpha = 0.85;
      g.lineWidth = Math.max(3, R * 0.045);
      g.beginPath();
      g.arc(cx, cy, R - g.lineWidth * 0.4, Math.PI * 0.72, Math.PI * 1.78);
      g.stroke();
      g.restore();

      g.restore(); // end sphere clip

      // Crisp specular outer atmospheric rim stroke
      g.strokeStyle = pal.rim;
      g.globalAlpha = 0.52;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(cx, cy, R - 0.8, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;

      const entry = { canvas: c, drawSize: (p.r + pad) * 2 };
      this.planetSprites.set(key, entry);
      return entry;
    }

    buildNebulaCanvas() {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.floor(this.viewW));
      c.height = Math.max(1, Math.floor(this.viewH));
      const g = c.getContext('2d');
      const W = c.width;
      const H = c.height;
      const maxDim = Math.max(W, H);
      const rand = seededRandom(4242);

      // Deep midnight-indigo-to-cosmic-violet base
      const bg = g.createRadialGradient(W * 0.48, H * 0.46, maxDim * 0.05, W * 0.5, H * 0.5, maxDim * 0.88);
      bg.addColorStop(0, '#0c0b29');
      bg.addColorStop(0.45, '#07061d');
      bg.addColorStop(0.82, '#050414');
      bg.addColorStop(1, '#02020b');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Lush multi-layered cosmic nebula cloud pockets (matching cover art's violet/magenta/sapphire/emerald glow)
      g.save();
      g.globalCompositeOperation = 'screen';

      const mainClouds = [
        { x: 0.16, y: 0.25, rx: 0.44, ry: 0.32, rot: -0.3, c1: 'rgba(139, 92, 246, 0.22)', c2: 'rgba(56, 189, 248, 0.09)' },
        { x: 0.78, y: 0.22, rx: 0.42, ry: 0.30, rot: 0.28, c1: 'rgba(217, 70, 239, 0.20)', c2: 'rgba(244, 114, 182, 0.09)' },
        { x: 0.34, y: 0.78, rx: 0.48, ry: 0.34, rot: -0.22, c1: 'rgba(192, 38, 211, 0.19)', c2: 'rgba(99, 102, 241, 0.10)' },
        { x: 0.74, y: 0.76, rx: 0.44, ry: 0.34, rot: 0.35, c1: 'rgba(56, 189, 248, 0.17)', c2: 'rgba(16, 185, 129, 0.08)' },
        { x: 0.52, y: 0.48, rx: 0.40, ry: 0.28, rot: -0.15, c1: 'rgba(99, 102, 241, 0.14)', c2: 'rgba(34, 211, 238, 0.07)' },
        { x: 0.85, y: 0.42, rx: 0.26, ry: 0.22, rot: 0.4,  c1: 'rgba(251, 146, 60, 0.11)', c2: 'rgba(236, 72, 153, 0.06)' },
      ];

      mainClouds.forEach((cl) => {
        g.save();
        g.translate(W * cl.x, H * cl.y);
        g.rotate(cl.rot);
        g.scale(1, cl.ry / cl.rx);
        const rad = maxDim * cl.rx;
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
        gr.addColorStop(0, cl.c1);
        gr.addColorStop(0.5, cl.c2);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.arc(0, 0, rad, 0, Math.PI * 2);
        g.fill();
        g.restore();
      });

      // Organic textured cosmic dust wisps (billowing layered puffs)
      const wispPalette = [
        'rgba(168, 85, 247, 0.085)',
        'rgba(236, 72, 153, 0.075)',
        'rgba(56, 189, 248, 0.075)',
        'rgba(52, 245, 168, 0.055)',
        'rgba(251, 146, 60, 0.055)',
      ];
      for (let i = 0; i < 42; i++) {
        const wx = (0.04 + rand() * 0.92) * W;
        const wy = (0.04 + rand() * 0.92) * H;
        const wr = maxDim * (0.05 + rand() * 0.13);
        const col = wispPalette[Math.floor(rand() * wispPalette.length)];
        g.save();
        g.translate(wx, wy);
        g.rotate(rand() * Math.PI);
        g.scale(1.5, 0.6 + rand() * 0.5);
        const wg = g.createRadialGradient(0, 0, 0, 0, 0, wr);
        wg.addColorStop(0, col);
        wg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = wg;
        g.beginPath();
        g.arc(0, 0, wr, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // Two subtle distant spiral galaxies
      const drawSpiralGalaxy = (gx, gy, radius, tilt, rot, coreColor, armColor) => {
        g.save();
        g.translate(gx, gy);
        g.rotate(rot);
        g.scale(1, tilt);

        const core = g.createRadialGradient(0, 0, 0, 0, 0, radius);
        core.addColorStop(0, coreColor);
        core.addColorStop(0.3, armColor);
        core.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = core;
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();

        for (let arm = 0; arm < 2; arm++) {
          g.beginPath();
          for (let step = 0; step <= 32; step++) {
            const t = step / 32;
            const a = arm * Math.PI + t * 3.8;
            const rr = t * radius * 0.92;
            const x = Math.cos(a) * rr;
            const y = Math.sin(a) * rr;
            if (step === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.strokeStyle = armColor;
          g.lineWidth = Math.max(2, radius * 0.08);
          g.lineCap = 'round';
          g.stroke();
        }
        g.restore();
      };

      drawSpiralGalaxy(W * 0.14, H * 0.18, maxDim * 0.085, 0.42, -0.45, 'rgba(224, 242, 254, 0.34)', 'rgba(139, 92, 246, 0.14)');
      drawSpiralGalaxy(W * 0.87, H * 0.82, maxDim * 0.095, 0.36, 0.55, 'rgba(253, 230, 138, 0.28)', 'rgba(236, 72, 153, 0.13)');

      g.restore();

      // Subtle micro-stardust static layer baked into nebula for deep richness
      for (let i = 0; i < 160; i++) {
        const sx = rand() * W;
        const sy = rand() * H;
        const sr = 0.4 + rand() * 0.85;
        g.fillStyle = `rgba(216, 228, 255, ${0.12 + rand() * 0.26})`;
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }

      // Soft dark vignette around far outer edges for cinema depth
      const vig = g.createRadialGradient(W * 0.5, H * 0.5, maxDim * 0.35, W * 0.5, H * 0.5, maxDim * 0.78);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(2, 2, 12, 0.52)');
      g.fillStyle = vig;
      g.fillRect(0, 0, W, H);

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
        const spd = (0.22 + Math.random() * 0.78) * maxSpeed;
        const life = 0.38 + Math.random() * 0.48;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 1.6 + Math.random() * 2.9,
          life,
          maxLife: life,
          color: i % 5 === 0 ? '#ffffff' : color,
          drag: 2.6,
          sparkle: i % 3 === 0,
        });
      }
    }

    spawnFirework(x, y) {
      const colors = ['#38e8ff', '#34f5a8', '#ffd166', '#f472b6', '#c084fc', '#ffffff'];
      const base = colors[Math.floor(Math.random() * colors.length)];
      const accent = colors[Math.floor(Math.random() * colors.length)];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.14;
        const spd = 85 + Math.random() * 235;
        const life = 0.9 + Math.random() * 0.65;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 2.0 + Math.random() * 2.8,
          life,
          maxLife: life,
          color: i % 4 === 0 ? '#ffffff' : i % 2 === 0 ? base : accent,
          drag: 1.35,
          gravityY: 85,
          sparkle: i % 3 === 0,
        });
      }
      this.spawnShockwave(x, y, base, 102);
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

        // Record ball trail & emit sparkling stardust comet wake
        if (this.state === 'moving') {
          const spd = Math.hypot(this.ball.vx, this.ball.vy);
          this.ballSpin += spd * dt * 0.025;

          const last = this.trail[this.trail.length - 1];
          if (!last || last.break || Math.hypot(this.ball.x - last.x, this.ball.y - last.y) > 3.5) {
            this.trail.push({ x: this.ball.x, y: this.ball.y });
            if (this.trail.length > 85) this.trail.shift();
          }

          if (spd > 55 && this.particles.length < 180) {
            this.cometEmitAccum += dt * clamp(spd / 220, 0.5, 2.8) * 34;
            while (this.cometEmitAccum >= 1) {
              this.cometEmitAccum -= 1;
              const spread = (Math.random() - 0.5) * BALL_R * 1.1;
              const ang = Math.atan2(this.ball.vy, this.ball.vx) + Math.PI;
              const perpX = -Math.sin(ang);
              const perpY = Math.cos(ang);
              const life = 0.24 + Math.random() * 0.34;
              this.particles.push({
                x: this.ball.x + Math.cos(ang) * BALL_R * 0.55 + perpX * spread,
                y: this.ball.y + Math.sin(ang) * BALL_R * 0.55 + perpY * spread,
                vx: Math.cos(ang) * (18 + Math.random() * 35) + (Math.random() - 0.5) * 24,
                vy: Math.sin(ang) * (18 + Math.random() * 35) + (Math.random() - 0.5) * 24,
                r: 1.1 + Math.random() * 2.1,
                life,
                maxLife: life,
                color: Math.random() < 0.35 ? '#ffffff' : Math.random() < 0.8 ? '#38e8ff' : '#c084fc',
                drag: 2.4,
                sparkle: Math.random() < 0.38,
              });
            }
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

    drawSparkleStar(ctx, x, y, size, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';

      // Soft radial diffraction halo
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.82);
      halo.addColorStop(0, '#ffffff');
      halo.addColorStop(0.28, color === '#ffffff' ? 'rgba(103, 232, 249, 0.45)' : color);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.82, 0, Math.PI * 2);
      ctx.fill();

      // Razor-thin needle-sharp 4-point diffraction spikes (horizontal & vertical)
      const hGrad = ctx.createLinearGradient(-size, 0, size, 0);
      hGrad.addColorStop(0, 'rgba(255,255,255,0)');
      hGrad.addColorStop(0.38, color);
      hGrad.addColorStop(0.5, '#ffffff');
      hGrad.addColorStop(0.62, color);
      hGrad.addColorStop(1, 'rgba(255,255,255,0)');

      const vGrad = ctx.createLinearGradient(0, -size, 0, size);
      vGrad.addColorStop(0, 'rgba(255,255,255,0)');
      vGrad.addColorStop(0.38, color);
      vGrad.addColorStop(0.5, '#ffffff');
      vGrad.addColorStop(0.62, color);
      vGrad.addColorStop(1, 'rgba(255,255,255,0)');

      const halfW = Math.max(0.55, size * 0.055);
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(0, -halfW);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, halfW);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(halfW, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-halfW, 0);
      ctx.closePath();
      ctx.fill();

      // Tiny diagonal glint cross
      const diag = size * 0.36;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-diag, -diag);
      ctx.lineTo(diag, diag);
      ctx.moveTo(diag, -diag);
      ctx.lineTo(-diag, diag);
      ctx.stroke();

      // Pinpoint white core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.0, size * 0.13), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawBackdrop(ctx) {
      if (this.nebulaCanvas) {
        ctx.drawImage(this.nebulaCanvas, 0, 0);
      } else {
        ctx.fillStyle = '#040414';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }

      // Smooth 3-layer parallax offset from ball & pointer
      const px = ((this.ball.x / WORLD_W) - 0.5) * 20 + ((this.pointerWorld.x / WORLD_W) - 0.5) * 9;
      const py = ((this.ball.y / WORLD_H) - 0.5) * 16 + ((this.pointerWorld.y / WORLD_H) - 0.5) * 7;

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const depth = (s.layer + 1) * 0.45;
        let sx = (s.x * this.viewW - px * depth + this.time * (s.layer + 1) * 1.15) % this.viewW;
        let sy = (s.y * this.viewH - py * depth) % this.viewH;
        if (sx < 0) sx += this.viewW;
        if (sy < 0) sy += this.viewH;

        const twinkle = 0.42 + 0.58 * Math.sin(this.time * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = twinkle * (0.45 + s.layer * 0.26);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Bright 4-point diffraction sparkle stars
      for (let i = 0; i < this.sparkleStars.length; i++) {
        const sp = this.sparkleStars[i];
        const depth = (sp.layer + 1) * 0.55;
        let sx = (sp.x * this.viewW - px * depth + this.time * (sp.layer + 1) * 0.7) % this.viewW;
        let sy = (sp.y * this.viewH - py * depth) % this.viewH;
        if (sx < 0) sx += this.viewW;
        if (sy < 0) sy += this.viewH;

        const pulse = 0.5 + 0.5 * Math.sin(this.time * sp.twinkleSpeed + sp.phase);
        const curSize = sp.size * (0.72 + pulse * 0.45);
        this.drawSparkleStar(ctx, sx, sy, curSize, sp.color, 0.42 + pulse * 0.52);
      }

      // Ambient shooting stars
      for (let i = 0; i < this.shootingStars.length; i++) {
        const ss = this.shootingStars[i];
        const alpha = ss.life / ss.maxLife;
        const tx = ss.x - ss.vx * 0.16;
        const ty = ss.y - ss.vy * 0.16;
        const grad = ctx.createLinearGradient(ss.x, ss.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
        grad.addColorStop(0.3, `rgba(103, 232, 249, ${alpha * 0.6})`);
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        this.drawSparkleStar(ctx, ss.x, ss.y, 6.5 * alpha, '#a5f3fc', alpha * 0.9);
      }
    }

    drawArenaFrame(ctx) {
      const w = PLAY_MAX_X - PLAY_MIN_X;
      const h = PLAY_MAX_Y - PLAY_MIN_Y;

      ctx.save();
      // Translucent deep-space playfield tint so rich nebula glows softly through
      ctx.fillStyle = 'rgba(7, 10, 28, 0.32)';
      roundRectPath(ctx, PLAY_MIN_X, PLAY_MIN_Y, w, h, 18);
      ctx.fill();

      // Subtle star-chart coordinate grid & micro-crosshairs
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.05)';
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

      // Luminous dual-tone cosmic energy boundary (cyan -> violet -> cyan)
      const borderGrad = ctx.createLinearGradient(PLAY_MIN_X, PLAY_MIN_Y, PLAY_MAX_X, PLAY_MAX_Y);
      borderGrad.addColorStop(0, 'rgba(56, 232, 255, 0.52)');
      borderGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.42)');
      borderGrad.addColorStop(1, 'rgba(56, 232, 255, 0.52)');

      // Outer soft glow pass
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.14)';
      ctx.lineWidth = 7;
      roundRectPath(ctx, PLAY_MIN_X, PLAY_MIN_Y, w, h, 18);
      ctx.stroke();

      // Crisp inner energy frame
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, PLAY_MIN_X, PLAY_MIN_Y, w, h, 18);
      ctx.stroke();

      // Wall impact flash highlights
      const drawEdgeFlash = (x1, y1, x2, y2, amt) => {
        if (amt <= 0.01) return;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(103, 232, 249, ${amt * 0.9})`;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };
      drawEdgeFlash(PLAY_MIN_X + 18, PLAY_MIN_Y, PLAY_MAX_X - 18, PLAY_MIN_Y, this.wallFlashes.top);
      drawEdgeFlash(PLAY_MIN_X + 18, PLAY_MAX_Y, PLAY_MAX_X - 18, PLAY_MAX_Y, this.wallFlashes.bottom);
      drawEdgeFlash(PLAY_MIN_X, PLAY_MIN_Y + 18, PLAY_MIN_X, PLAY_MAX_Y - 18, this.wallFlashes.left);
      drawEdgeFlash(PLAY_MAX_X, PLAY_MIN_Y + 18, PLAY_MAX_X, PLAY_MAX_Y - 18, this.wallFlashes.right);

      // Holographic Tee launch pad marker
      const tee = this.level.tee;
      const teeHalo = ctx.createRadialGradient(tee.x, tee.y, 4, tee.x, tee.y, 26);
      teeHalo.addColorStop(0, 'rgba(56, 232, 255, 0.24)');
      teeHalo.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = teeHalo;
      ctx.beginPath();
      ctx.arc(tee.x, tee.y, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(tee.x, tee.y, 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(tee.x, tee.y);
      ctx.rotate(this.time * 0.7);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.restore();
    }

    drawGravityWells(ctx) {
      // Planet gravity field & subtle glowing gravity wave ripples
      this.level.planets.forEach((p) => {
        const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
        const maxFieldR = p.r + 75 + Math.sqrt(p.mass) * 0.58;

        // Luminous atmospheric gravity field bloom
        const fieldGrad = ctx.createRadialGradient(p.x, p.y, p.r * 0.95, p.x, p.y, maxFieldR);
        fieldGrad.addColorStop(0, pal.glow.replace(/[\d.]+\)$/, '0.20)'));
        fieldGrad.addColorStop(0.55, pal.glow.replace(/[\d.]+\)$/, '0.07)'));
        fieldGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fieldGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, maxFieldR, 0, Math.PI * 2);
        ctx.fill();

        // Outer soft field perimeter
        ctx.strokeStyle = pal.ring;
        ctx.globalAlpha = 0.14;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, maxFieldR, 0, Math.PI * 2);
        ctx.stroke();

        // Concentric inward-pulsing glowing gravity wave ripples
        const ringCount = 4;
        for (let i = 0; i < ringCount; i++) {
          const phase = ((i / ringCount) - (this.time * 0.15)) % 1;
          const norm = phase < 0 ? phase + 1 : phase;
          const r = p.r + 12 + norm * (maxFieldR - p.r - 12);
          const alpha = Math.sin(norm * Math.PI) * 0.28;

          ctx.strokeStyle = pal.ring;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([8, 10]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.stroke();

          // Subtle harmonic sheen arc gliding along the gravity wave
          ctx.setLineDash([]);
          ctx.strokeStyle = pal.rim;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = 1.6;
          const arcStart = this.time * (0.35 + i * 0.12) + i * 1.9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, arcStart, arcStart + 0.65);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      });

      // Black hole gravity warning ripples + distortion field
      this.level.blackHoles.forEach((bh) => {
        const maxFieldR = bh.r + 155;
        const grad = ctx.createRadialGradient(bh.x, bh.y, bh.r, bh.x, bh.y, maxFieldR);
        grad.addColorStop(0, 'rgba(217, 70, 239, 0.28)');
        grad.addColorStop(0.35, 'rgba(147, 51, 234, 0.14)');
        grad.addColorStop(0.7, 'rgba(251, 146, 60, 0.05)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bh.x, bh.y, maxFieldR, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 4; i++) {
          const phase = ((i / 4) - (this.time * 0.32)) % 1;
          const norm = phase < 0 ? phase + 1 : phase;
          const r = bh.r + 10 + norm * 130;
          const alpha = Math.sin(norm * Math.PI) * 0.34;
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(232, 121, 249, ${alpha})`
            : `rgba(251, 146, 60, ${alpha * 0.85})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    drawSaturnRingHalf(ctx, p, pal, isFront) {
      const startA = isFront ? 0 : Math.PI;
      const endA = isFront ? Math.PI : Math.PI * 2;
      ctx.save();
      ctx.rotate(p.ringTilt || -0.25);

      const bands = [
        { rx: 1.30, ry: 0.31, w: 3.5, col: pal.ring, alpha: isFront ? 0.55 : 0.30 },
        { rx: 1.42, ry: 0.35, w: 7.2, col: pal.ringAccent, alpha: isFront ? 0.62 : 0.34 },
        { rx: 1.54, ry: 0.38, w: 4.0, col: '#ffffff', alpha: isFront ? 0.48 : 0.24 },
        // Delicate Cassini gap between 1.59 and 1.66
        { rx: 1.71, ry: 0.43, w: 6.2, col: pal.ring, alpha: isFront ? 0.58 : 0.32 },
        { rx: 1.83, ry: 0.46, w: 2.6, col: pal.ringAccent, alpha: isFront ? 0.42 : 0.22 },
      ];

      // Soft translucent ring base glow
      ctx.strokeStyle = pal.ringAccent;
      ctx.globalAlpha = isFront ? 0.20 : 0.11;
      ctx.lineWidth = p.r * 0.34;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.58, p.r * 0.39, 0, startA, endA);
      ctx.stroke();

      // Multi-band icy ringlets
      for (let i = 0; i < bands.length; i++) {
        const b = bands[i];
        ctx.strokeStyle = b.col;
        ctx.globalAlpha = b.alpha;
        ctx.lineWidth = b.w * (p.r / 70);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * b.rx, p.r * b.ry, 0, startA, endA);
        ctx.stroke();
      }

      // Silky feathered specular ice sheen sweeping smoothly along front ring
      if (isFront) {
        ctx.globalCompositeOperation = 'lighter';
        const glintAngle = 0.65 + Math.sin(this.time * 0.55 + p.x) * 0.18;
        const gx = Math.cos(glintAngle) * p.r * 1.54;
        const gy = Math.sin(glintAngle) * p.r * 0.38;
        const sheenGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, p.r * 0.55);
        sheenGrad.addColorStop(0, 'rgba(255, 240, 255, 0.72)');
        sheenGrad.addColorStop(0.5, 'rgba(244, 114, 182, 0.25)');
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = sheenGrad;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 7.5 * (p.r / 70);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.52, p.r * 0.37, 0, 0.1, Math.PI - 0.1);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawPlanets(ctx) {
      this.level.planets.forEach((p) => {
        const pal = PLANET_PALETTES[p.palette] || PLANET_PALETTES.azure;
        const sprite = this.getPlanetSprite(p);

        ctx.save();
        ctx.translate(p.x, p.y);

        // 1. Back half of multi-band translucent icy Saturn rings
        if (p.ringed) {
          this.drawSaturnRingHalf(ctx, p, pal, false);
        }

        // 2. High-detail pre-rendered planet sphere (swirling bands, storms, shadow, Fresnel rim)
        const half = sprite.drawSize * 0.5;
        ctx.drawImage(sprite.canvas, -half, -half, sprite.drawSize, sprite.drawSize);

        // 3. Subtle live atmospheric shimmer along sunlit limb
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const shimmer = 0.18 + 0.1 * Math.sin(this.time * 1.8 + p.x * 0.01);
        ctx.strokeStyle = pal.rim;
        ctx.globalAlpha = shimmer;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.r + 1.2, Math.PI * 0.85, Math.PI * 1.68);
        ctx.stroke();
        ctx.restore();

        // 4. Front half of multi-band Saturn rings sweeping over the planet
        if (p.ringed) {
          this.drawSaturnRingHalf(ctx, p, pal, true);
        }

        ctx.restore();
      });
    }

    drawBlackHoles(ctx) {
      this.level.blackHoles.forEach((bh) => {
        ctx.save();
        ctx.translate(bh.x, bh.y);

        // 1. Subtle starry gravitational lensing distortion halo
        const lensGrad = ctx.createRadialGradient(0, 0, bh.r * 0.9, 0, 0, bh.r * 2.55);
        lensGrad.addColorStop(0, 'rgba(251, 146, 60, 0.38)');
        lensGrad.addColorStop(0.32, 'rgba(217, 70, 239, 0.28)');
        lensGrad.addColorStop(0.62, 'rgba(99, 102, 241, 0.12)');
        lensGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lensGrad;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r * 2.55, 0, Math.PI * 2);
        ctx.fill();

        // Faint warped Einstein lensing ring
        ctx.strokeStyle = 'rgba(224, 231, 255, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r * 1.72, 0, Math.PI * 2);
        ctx.stroke();

        // 2. Fiery orange-to-magenta swirling plasma accretion arcs (additive bloom)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          ctx.save();
          const dir = i % 2 === 0 ? 1 : 0.85;
          ctx.rotate(this.time * (1.7 + i * 0.38) * dir + i * 1.05);
          const rad = bh.r * (1.08 + i * 0.11);
          const arcGrad = ctx.createLinearGradient(-rad, 0, rad, 0);
          arcGrad.addColorStop(0, 'rgba(139, 92, 246, 0)');
          arcGrad.addColorStop(0.3, 'rgba(217, 70, 239, 0.78)');
          arcGrad.addColorStop(0.65, 'rgba(251, 146, 60, 0.92)');
          arcGrad.addColorStop(0.88, 'rgba(254, 240, 138, 0.85)');
          arcGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.strokeStyle = arcGrad;
          ctx.lineWidth = 4.2 - i * 0.38;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * (0.95 + (i % 3) * 0.22));
          ctx.stroke();
          ctx.restore();
        }

        // Orbiting fiery plasma embers
        for (let e = 0; e < 7; e++) {
          const ang = this.time * (2.6 + (e % 3) * 0.7) + e * 0.92;
          const er = bh.r * (1.16 + ((e * 37) % 10) * 0.055);
          const ex = Math.cos(ang) * er;
          const ey = Math.sin(ang) * er;
          ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#f0abfc';
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(ex, ey, 1.5 + (e % 2) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 3. Abyssal pitch-black event horizon core
        const core = ctx.createRadialGradient(0, 0, bh.r * 0.42, 0, 0, bh.r);
        core.addColorStop(0, '#000000');
        core.addColorStop(0.76, '#05010a');
        core.addColorStop(0.94, '#2e054e');
        core.addColorStop(1, '#f97316');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r - 0.3, 0, Math.PI * 2);
        ctx.fill();

        // 4. Razor-sharp blazing lensing photon ring
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r + 0.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fff7ed';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(0, 0, bh.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      });
    }

    drawAsteroids(ctx) {
      this.level.asteroids.forEach((ast) => {
        ctx.save();
        ctx.translate(ast.x, ast.y);
        const flash = ast.hitFlash;
        const popScale = 1 + flash * 0.18;
        ctx.scale(popScale, popScale);

        // Orbiting cyan & magenta/gold neon energy bumper rings (back half) matching cover art!
        const drawEnergyArc = (isFront) => {
          const sa = isFront ? 0 : Math.PI;
          const ea = isFront ? Math.PI : Math.PI * 2;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // Ring 1: Electric Cyan (blazes bright gold on impact)
          ctx.save();
          ctx.rotate(ast.ringTilt + this.time * 0.55);
          ctx.strokeStyle = flash > 0.08 ? '#fde047' : '#38e8ff';
          ctx.globalAlpha = isFront ? 0.85 : 0.35;
          ctx.lineWidth = isFront ? 2.4 + flash * 2.2 : 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, ast.r * 1.26, ast.r * 0.54, 0, sa, ea);
          ctx.stroke();
          ctx.restore();

          // Ring 2: Neon Magenta / Gold cross-ring
          ctx.save();
          ctx.rotate(-ast.ringTilt - 0.85 - this.time * 0.42);
          ctx.strokeStyle = flash > 0.08 ? '#ffffff' : '#f472b6';
          ctx.globalAlpha = isFront ? 0.72 : 0.28;
          ctx.lineWidth = isFront ? 2.0 + flash * 1.8 : 1.3;
          ctx.beginPath();
          ctx.ellipse(0, 0, ast.r * 1.22, ast.r * 0.48, 0, sa, ea);
          ctx.stroke();
          ctx.restore();

          ctx.restore();
        };

        // Impact bloom aura
        if (flash > 0.02) {
          const aura = ctx.createRadialGradient(0, 0, ast.r * 0.4, 0, 0, ast.r * 2.1);
          aura.addColorStop(0, `rgba(254, 240, 138, ${flash * 0.75})`);
          aura.addColorStop(0.5, `rgba(245, 158, 11, ${flash * 0.35})`);
          aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, ast.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        drawEnergyArc(false);

        // Rotating craggy faceted rocky body
        ctx.save();
        ctx.rotate(this.time * 0.16 * (ast.seed % 2 === 0 ? 1 : -1));

        // Outer polygon silhouette
        ctx.beginPath();
        ast.verts.forEach((v, i) => {
          if (i === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        });
        ctx.closePath();

        const grad = ctx.createRadialGradient(-ast.r * 0.34, -ast.r * 0.34, 2, 0, 0, ast.r * 1.15);
        if (flash > 0.15) {
          grad.addColorStop(0, '#fef9c3');
          grad.addColorStop(0.5, '#f59e0b');
          grad.addColorStop(1, '#78350f');
        } else {
          grad.addColorStop(0, '#94a3b8');
          grad.addColorStop(0.45, '#525b76');
          grad.addColorStop(0.82, '#2d324a');
          grad.addColorStop(1, '#161829');
        }
        ctx.fillStyle = grad;
        ctx.fill();

        // Beveled faceted rock faces (lit upper-left facets & shadowed lower-right facets)
        const n = ast.verts.length;
        for (let i = 0; i < n; i++) {
          const v1 = ast.verts[i];
          const v2 = ast.verts[(i + 1) % n];
          const iv1 = ast.innerVerts[i];
          const iv2 = ast.innerVerts[(i + 1) % n];
          const midX = (v1.x + v2.x) * 0.5;
          const midY = (v1.y + v2.y) * 0.5;
          const lit = (-midX * 0.7 - midY * 0.7) / Math.max(1, ast.r);

          ctx.beginPath();
          ctx.moveTo(v1.x, v1.y);
          ctx.lineTo(v2.x, v2.y);
          ctx.lineTo(iv2.x, iv2.y);
          ctx.lineTo(iv1.x, iv1.y);
          ctx.closePath();
          ctx.fillStyle = lit > 0
            ? `rgba(226, 232, 240, ${0.08 + lit * 0.20})`
            : `rgba(8, 10, 24, ${0.14 + (-lit) * 0.28})`;
          ctx.fill();
        }

        // Rocky craters with sunlit lower rim
        for (let c = 0; c < ast.craters.length; c++) {
          const cr = ast.craters[c];
          ctx.fillStyle = 'rgba(12, 15, 32, 0.52)';
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r, 0.2, Math.PI * 0.95);
          ctx.stroke();
        }

        // Glowing crystalline energy veins across rock face
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = flash > 0.08
          ? `rgba(254, 240, 138, ${0.75 + flash * 0.25})`
          : 'rgba(103, 232, 249, 0.55)';
        ctx.lineWidth = 1.4 + flash * 1.4;
        ctx.lineCap = 'round';
        for (let v = 0; v < ast.veins.length; v++) {
          const vn = ast.veins[v];
          ctx.beginPath();
          ctx.moveTo(vn.x1, vn.y1);
          ctx.quadraticCurveTo(vn.mx, vn.my, vn.x2, vn.y2);
          ctx.stroke();
        }
        ctx.restore();

        // Glowing crystal bumper outline
        ctx.beginPath();
        ast.verts.forEach((v, i) => {
          if (i === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        });
        ctx.closePath();
        ctx.strokeStyle = flash > 0.06 ? '#fef08a' : 'rgba(255, 209, 102, 0.85)';
        ctx.lineWidth = 2.0 + flash * 1.6;
        ctx.stroke();

        ctx.restore(); // end asteroid body rotation

        // Front half of neon energy bumper rings
        drawEnergyArc(true);

        ctx.restore();
      });
    }

    drawBoostRings(ctx) {
      this.level.boosts.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        // Layered additive bloom halo
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createRadialGradient(0, 0, b.r * 0.15, 0, 0, b.r * 1.48);
        grad.addColorStop(0, 'rgba(56, 232, 255, 0.28)');
        grad.addColorStop(0.55, 'rgba(139, 92, 246, 0.14)');
        grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // Outer glowing ring + rotating segmented brackets
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.35)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 6]);
        ctx.lineDashOffset = -this.time * 28;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Forward emitter arc accent on leading edge
        ctx.strokeStyle = '#e0faff';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, b.r + 3.5, -0.75, 0.75);
        ctx.stroke();

        // Shimmering micro-energy stream particles rushing through ring
        for (let s = 0; s < 5; s++) {
          const prog = ((this.time * 1.8 + s * 0.2) % 1);
          const sx = (prog - 0.5) * b.r * 1.65;
          const sy = Math.sin(s * 2.4) * b.r * 0.52;
          const a = Math.sin(prog * Math.PI);
          ctx.strokeStyle = `rgba(165, 243, 252, ${a * 0.75})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx - 7, sy);
          ctx.lineTo(sx + 5, sy);
          ctx.stroke();
        }

        // Animated glowing forward energy chevrons with bright white core
        for (let i = -1; i <= 1; i++) {
          const shift = ((this.time * 44 + i * 18) % 54) - 27;
          const alpha = Math.max(0, 1 - Math.abs(shift) / 28);

          // Soft cyan chevron bloom
          ctx.strokeStyle = `rgba(56, 232, 255, ${alpha * 0.55})`;
          ctx.lineWidth = 6.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(shift - 9, -12);
          ctx.lineTo(shift + 6, 0);
          ctx.lineTo(shift - 9, 12);
          ctx.stroke();

          // Crisp hot white-cyan chevron core
          ctx.strokeStyle = `rgba(236, 254, 255, ${alpha * 0.95})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(shift - 9, -12);
          ctx.lineTo(shift + 6, 0);
          ctx.lineTo(shift - 9, 12);
          ctx.stroke();
        }
        ctx.restore();

        ctx.restore();
      });
    }

    drawPortals(ctx) {
      this.level.portals.forEach((pt) => {
        const pal = PORTAL_COLORS[pt.colorIdx % PORTAL_COLORS.length];

        // Shimmering quantum tether & traveling energy pulses between paired portals
        ctx.save();
        ctx.strokeStyle = pal.main;
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 10]);
        ctx.lineDashOffset = -this.time * 24;
        ctx.beginPath();
        ctx.moveTo(pt.ax, pt.ay);
        ctx.lineTo(pt.bx, pt.by);
        ctx.stroke();
        ctx.setLineDash([]);

        // Flowing quantum light motes along tether
        ctx.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 3; q++) {
          const t = (this.time * 0.42 + q / 3) % 1;
          const qx = pt.ax + (pt.bx - pt.ax) * t;
          const qy = pt.ay + (pt.by - pt.ay) * t;
          ctx.fillStyle = pal.core;
          ctx.globalAlpha = Math.sin(t * Math.PI) * 0.65;
          ctx.beginPath();
          ctx.arc(qx, qy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        const drawNode = (x, y, dir) => {
          ctx.save();
          ctx.translate(x, y);

          // Layered additive bloom halo
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const halo = ctx.createRadialGradient(0, 0, pt.r * 0.15, 0, 0, pt.r * 1.85);
          halo.addColorStop(0, pal.glow);
          halo.addColorStop(0.55, pal.glow.replace(/[\d.]+\)$/, '0.2)'));
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * 1.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Deep quantum vortex interior
          const voidGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, pt.r * 0.88);
          voidGrad.addColorStop(0, '#ffffff');
          voidGrad.addColorStop(0.22, pal.main);
          voidGrad.addColorStop(0.75, '#070b22');
          voidGrad.addColorStop(1, pal.main);
          ctx.fillStyle = voidGrad;
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * 0.86, 0, Math.PI * 2);
          ctx.fill();

          // Swirling inner spiral arms
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.rotate(this.time * 3.2 * dir);
          for (let arm = 0; arm < 3; arm++) {
            ctx.save();
            ctx.rotate((arm / 3) * Math.PI * 2);
            ctx.strokeStyle = pal.core;
            ctx.globalAlpha = 0.72;
            ctx.lineWidth = 2.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let s = 0; s <= 12; s++) {
              const frac = s / 12;
              const ang = frac * 2.1 * dir;
              const rad = 3 + frac * (pt.r * 0.75);
              const px = Math.cos(ang) * rad;
              const py = Math.sin(ang) * rad;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }

          // Counter-rotating outer energy arcs
          ctx.rotate(-this.time * 5.6 * dir);
          ctx.strokeStyle = pal.main;
          ctx.globalAlpha = 0.92;
          ctx.lineWidth = 3.2;
          for (let k = 0; k < 3; k++) {
            const a = (k / 3) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(0, 0, pt.r + 1.5, a, a + 1.35);
            ctx.stroke();
          }

          // Orbiting quantum sparks
          for (let sp = 0; sp < 4; sp++) {
            const sa = this.time * 3.6 * dir + (sp / 4) * Math.PI * 2;
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(Math.cos(sa) * (pt.r + 5), Math.sin(sa) * (pt.r + 5), 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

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

      // 1. Subtle pulsing capture-well gravity ring
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2);
      ctx.strokeStyle = `rgba(52, 245, 168, ${0.14 + pulse * 0.14})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_WELL_R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Radiant emerald & gold cosmic aura
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(0, 0, HOLE_R * 0.2, 0, 0, HOLE_R * 2.75);
      aura.addColorStop(0, 'rgba(167, 243, 208, 0.55)');
      aura.addColorStop(0.35, 'rgba(52, 245, 168, 0.34)');
      aura.addColorStop(0.68, 'rgba(255, 209, 102, 0.12)');
      aura.addColorStop(1, 'rgba(52, 245, 168, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R * 2.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Floating cosmic rock-island underside & emerald golf turf halo (cover art homage!)
      // Subtle craggy rock ledge peeking below the floating green island
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-HOLE_R * 1.48, 4);
      ctx.lineTo(-HOLE_R * 1.25, 18);
      ctx.lineTo(-HOLE_R * 0.55, 26);
      ctx.lineTo(0, 30);
      ctx.lineTo(HOLE_R * 0.62, 25);
      ctx.lineTo(HOLE_R * 1.28, 17);
      ctx.lineTo(HOLE_R * 1.48, 4);
      ctx.closePath();
      const rockGrad = ctx.createLinearGradient(0, 4, 0, 30);
      rockGrad.addColorStop(0, '#5c4b42');
      rockGrad.addColorStop(0.55, '#332930');
      rockGrad.addColorStop(1, '#181424');
      ctx.fillStyle = rockGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tiny glowing cyan crystal specks embedded in the floating rock underside
      ctx.fillStyle = '#38e8ff';
      ctx.beginPath();
      ctx.arc(-8, 19, 1.7, 0, Math.PI * 2);
      ctx.arc(9, 17, 1.5, 0, Math.PI * 2);
      ctx.arc(1, 24, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Lush emerald-green cosmic turf island rim
      const turfGrad = ctx.createRadialGradient(-6, -6, HOLE_R * 0.6, 0, 0, HOLE_R * 1.52);
      turfGrad.addColorStop(0, '#4ade80');
      turfGrad.addColorStop(0.7, '#16a34a');
      turfGrad.addColorStop(0.92, '#15803d');
      turfGrad.addColorStop(1, '#14532d');
      ctx.fillStyle = turfGrad;
      ctx.beginPath();
      ctx.ellipse(0, 1, HOLE_R * 1.48, HOLE_R * 1.22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(134, 239, 172, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, HOLE_R * 1.46, HOLE_R * 1.20, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Vibrant swirling emerald-and-gold wormhole vortex cup
      const cup = ctx.createRadialGradient(0, 0, 1.5, 0, 0, HOLE_R);
      cup.addColorStop(0, '#01120c');
      cup.addColorStop(0.45, '#064e3b');
      cup.addColorStop(0.82, '#10b981');
      cup.addColorStop(1, '#a7f3d0');
      ctx.fillStyle = cup;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R, 0, Math.PI * 2);
      ctx.fill();

      // Multi-arm luminous swirling emerald & white vortex spirals
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.rotate(-this.time * 2.9);
      for (let arm = 0; arm < 4; arm++) {
        ctx.save();
        ctx.rotate((arm / 4) * Math.PI * 2);
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(167, 243, 208, 0.88)' : 'rgba(255, 209, 102, 0.78)';
        ctx.lineWidth = arm % 2 === 0 ? 2.4 : 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const frac = s / 14;
          const a = frac * 2.5;
          const rad = 2.5 + frac * (HOLE_R * 0.96);
          const vx = Math.cos(a) * rad;
          const vy = Math.sin(a) * rad;
          if (s === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Outer spinning gold/emerald vortex arcs
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + this.time * 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, HOLE_R + 2.5, a, a + 1.05);
        ctx.stroke();
      }

      // Orbiting starlight motes around the wormhole
      for (let m = 0; m < 8; m++) {
        const ma = this.time * (1.4 + (m % 3) * 0.55) + (m / 8) * Math.PI * 2;
        const mr = HOLE_R * 1.15 + Math.sin(this.time * 2.2 + m) * 7 + (m % 3) * 4;
        const mx = Math.cos(ma) * mr;
        const my = Math.sin(ma) * mr * 0.82;
        ctx.fillStyle = m % 3 === 0 ? '#ffd166' : '#a7f3d0';
        ctx.globalAlpha = 0.45 + 0.5 * Math.sin(this.time * 3.5 + m * 1.7);
        ctx.beginPath();
        ctx.arc(mx, my, 1.5 + (m % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Bright emerald vortex rim
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, HOLE_R, 0, Math.PI * 2);
      ctx.stroke();

      // 5. Gleaming metallic golden flagstick + glossy waving golden pennant
      const wave1 = Math.sin(this.time * 5.6) * 3.8;
      const wave2 = Math.cos(this.time * 5.6) * 2.6;

      // Subtle pole shadow on vortex
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(1.5, 1);
      ctx.lineTo(1.5, -50);
      ctx.stroke();

      // Metallic gold pole
      const poleGrad = ctx.createLinearGradient(-1.5, 0, 2, 0);
      poleGrad.addColorStop(0, '#fef08a');
      poleGrad.addColorStop(0.5, '#f59e0b');
      poleGrad.addColorStop(1, '#b45309');
      ctx.strokeStyle = poleGrad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -52);
      ctx.stroke();

      // Glossy animated waving golden pennant flag
      const flagGrad = ctx.createLinearGradient(1, -52, 32, -34);
      flagGrad.addColorStop(0, '#fef08a');
      flagGrad.addColorStop(0.45, '#facc15');
      flagGrad.addColorStop(1, '#d97706');

      ctx.save();
      ctx.fillStyle = flagGrad;
      ctx.shadowColor = 'rgba(255, 209, 102, 0.72)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(1, -51);
      ctx.bezierCurveTo(11, -52 + wave1 * 0.5, 22, -45 + wave2, 33, -42 + wave1 * 0.75);
      ctx.bezierCurveTo(21, -38 + wave2 * 0.8, 12, -33 + wave1 * 0.4, 1, -33);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Glossy top fold highlight on golden flag
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(2, -49.5);
      ctx.bezierCurveTo(11, -50.2 + wave1 * 0.45, 20, -45 + wave2 * 0.85, 29, -42.5 + wave1 * 0.65);
      ctx.stroke();
      ctx.restore();

      // Glowing spherical gold finial atop pole
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(0, -53, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawBallTrail(ctx) {
      if (this.trail.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';

      // Outer luminous cyan/violet comet glow wake
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1];
        const b = this.trail[i];
        if (a.break || b.break) continue;
        const t = i / this.trail.length;

        ctx.strokeStyle = `rgba(56, 232, 255, ${t * 0.34})`;
        ctx.lineWidth = t * BALL_R * 2.15;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Bright crisp ice-white inner comet ribbon
        ctx.strokeStyle = `rgba(224, 250, 255, ${t * 0.75})`;
        ctx.lineWidth = t * BALL_R * 0.78;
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
        ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - pulse) * 0.78})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, BALL_R + 5 + pulse * 20, 0, Math.PI * 2);
        ctx.stroke();

        if (!this.hasShotOnce && this.levelIdx === 0) {
          const bob = Math.sin(this.time * 3.5) * 4;
          ctx.save();
          ctx.font = '700 13px system-ui, -apple-system, "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          const label = 'DRAG BACK TO SHOOT';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(9, 13, 38, 0.88)';
          ctx.strokeStyle = 'rgba(56, 232, 255, 0.72)';
          ctx.lineWidth = 1.5;
          roundRectPath(ctx, -tw / 2 - 12, -52 + bob, tw + 24, 26, 13);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0faff';
          ctx.fillText(label, 0, -35 + bob);
          ctx.restore();
        }
      }

      // Radiant luminous cyan/white comet aura (additive)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 3.1);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      glow.addColorStop(0.38, 'rgba(56, 232, 255, 0.45)');
      glow.addColorStop(0.72, 'rgba(139, 92, 246, 0.16)');
      glow.addColorStop(1, 'rgba(56, 232, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dimpled glossy pearl-white golf ball sprite with gentle flight spin
      if (this.ballSprite) {
        ctx.save();
        ctx.rotate(this.ballSpin);
        const drawR = r / 0.44;
        ctx.drawImage(this.ballSprite, -drawR, -drawR, drawR * 2, drawR * 2);
        ctx.restore();
      } else {
        const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.65, '#dbeafe');
        grad.addColorStop(1, '#60a5fa');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp specular pinpoint highlight on upper-left
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.34, r * 0.22, 0, Math.PI * 2);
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
          ? '#38e8ff'
          : '#f472b6';

      // 1. Radiant holographic dotted/dashed trajectory preview with soft cyan bloom (cover art style!)
      const preview = this.computeTrajectoryPreview(shot);
      ctx.save();

      // Soft glowing additive ribbon connecting trajectory points
      if (preview.points.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = preview.outcome === 'sunk'
          ? 'rgba(52, 245, 168, 0.28)'
          : preview.outcome === 'blackHole'
          ? 'rgba(244, 63, 94, 0.28)'
          : 'rgba(56, 232, 255, 0.26)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i < preview.points.length; i++) {
          const pt = preview.points[i];
          if (pt.portalJump) {
            drawing = false;
            continue;
          }
          if (!drawing) {
            ctx.moveTo(pt.x, pt.y);
            drawing = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Radiant glowing holographic pill-dots along orbital arc
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < preview.points.length; i++) {
        const pt = preview.points[i];
        if (pt.portalJump) continue;
        const frac = i / Math.max(1, preview.points.length - 1);
        const alpha = (1 - frac * 0.78) * 0.96;
        const dotR = Math.max(2.0, (1 - frac * 0.5) * 4.2);

        let col = '#67e8f9';
        if (preview.outcome === 'sunk' && frac > 0.45) col = '#34f5a8';
        else if (preview.outcome === 'blackHole' && frac > 0.55) col = '#ff4d6d';
        else if (shot.powerRatio >= 0.78 && frac < 0.35) col = '#f472b6';

        // Outer soft dot halo
        ctx.globalAlpha = alpha * 0.45;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, dotR * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Crisp luminous pill/dot core oriented along velocity tangent
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ecfeff';
        const nextPt = preview.points[i + 1];
        if (nextPt && !nextPt.portalJump) {
          const ang = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, 0, dotR * 1.45, dotR * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // End indicator if trajectory hits black hole or sinks
      if (preview.points.length > 0) {
        const last = preview.points[preview.points.length - 1];
        if (preview.outcome === 'blackHole') {
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(last.x - 7, last.y - 7);
          ctx.lineTo(last.x + 7, last.y + 7);
          ctx.moveTo(last.x + 7, last.y - 7);
          ctx.lineTo(last.x - 7, last.y + 7);
          ctx.stroke();
        } else if (preview.outcome === 'sunk') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#34f5a8';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(this.level.hole.x, this.level.hole.y, HOLE_R + 7 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Holographic slingshot pullback tether anchored at ball
      const pullEndX = this.ball.x - shot.nx * (shot.dist * 0.72);
      const pullEndY = this.ball.y - shot.ny * (shot.dist * 0.72);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bandGrad = ctx.createLinearGradient(this.ball.x, this.ball.y, pullEndX, pullEndY);
      bandGrad.addColorStop(0, powerColor);
      bandGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = 6.5;
      ctx.globalAlpha = 0.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.ball.x, this.ball.y);
      ctx.lineTo(pullEndX, pullEndY);
      ctx.stroke();

      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(this.ball.x, this.ball.y);
      ctx.lineTo(pullEndX, pullEndY);
      ctx.stroke();
      ctx.restore();

      // Pull handle ring with bright center
      ctx.fillStyle = powerColor;
      ctx.beginPath();
      ctx.arc(pullEndX, pullEndY, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pullEndX, pullEndY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Power gauge ring around the ball
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(this.ball.x, this.ball.y, BALL_R + 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = powerColor;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        this.ball.x,
        this.ball.y,
        BALL_R + 11,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, shot.powerRatio)
      );
      ctx.stroke();

      // Power percentage pill badge near handle
      const pct = Math.round(shot.powerRatio * 100);
      const pctText = `${pct}%`;
      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(pctText).width;
      ctx.fillStyle = 'rgba(7, 11, 32, 0.85)';
      ctx.strokeStyle = powerColor;
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, pullEndX - tw / 2 - 7, pullEndY - 29, tw + 14, 19, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fbff';
      ctx.fillText(pctText, pullEndX, pullEndY - 15);

      ctx.restore();
    }

    drawShockwaves(ctx) {
      for (let i = 0; i < this.shockwaves.length; i++) {
        const sw = this.shockwaves[i];
        const frac = sw.life / sw.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = frac * 0.34;
        ctx.lineWidth = 7 * frac;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = frac * 0.85;
        ctx.lineWidth = 2.2 * frac;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawParticles(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        if (p.sparkle) {
          this.drawSparkleStar(ctx, p.x, p.y, p.r * 2.4 * (0.5 + alpha * 0.6), p.color, alpha);
        } else {
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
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
