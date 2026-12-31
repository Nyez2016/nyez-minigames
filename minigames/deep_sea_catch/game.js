(() => {
  'use strict';

  // Safe polyfill for CanvasRenderingContext2D.roundRect on older browsers
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const radius = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + radius, y);
      this.arcTo(x + w, y, x + w, y + h, radius);
      this.arcTo(x + w, y + h, x, y + h, radius);
      this.arcTo(x, y + h, x, y, radius);
      this.arcTo(x, y, x + w, y, radius);
      this.closePath();
      return this;
    };
  }

  // =========================================================================
  // CONSTANTS & GAME DATA
  // =========================================================================
  const SAVE_KEY = 'deep_sea_catch_save_v1';
  const UNITS_PER_METER = 0.65; // 1 meter = 0.65 Three.js world units (y = -depth * UNITS_PER_METER)
  const MAX_OCEAN_DEPTH = 900;
  const PLAYFIELD_HALF_X = 13.5;

  const ZONES = [
    {
      id: 0,
      name: 'Sunlit Reef',
      minDepth: 0,
      maxDepth: 150,
      color: '#38bdf8',
      topRGB: [18, 168, 214],
      botRGB: [10, 96, 152],
      fogDensity: 0.0105
    },
    {
      id: 1,
      name: 'Twilight Zone',
      minDepth: 150,
      maxDepth: 350,
      color: '#60a5fa',
      topRGB: [10, 96, 152],
      botRGB: [12, 34, 92],
      fogDensity: 0.0145
    },
    {
      id: 2,
      name: 'Midnight Trench',
      minDepth: 350,
      maxDepth: 600,
      color: '#a78bfa',
      topRGB: [12, 34, 92],
      botRGB: [5, 10, 28],
      fogDensity: 0.0195
    },
    {
      id: 3,
      name: 'Abyssal Vent',
      minDepth: 600,
      maxDepth: 920,
      color: '#fb923c',
      topRGB: [5, 10, 28],
      botRGB: [30, 10, 22],
      fogDensity: 0.0205
    }
  ];

  const RARITY_INFO = {
    common:   { label: 'Common',   color: '#9fb8c9', weight: 52, glow: 0.0 },
    uncommon: { label: 'Uncommon', color: '#34d399', weight: 28, glow: 0.25 },
    rare:     { label: 'Rare',     color: '#38bdf8', weight: 14, glow: 0.55 },
    epic:     { label: 'Epic',     color: '#c084fc', weight: 5.5, glow: 0.85 },
    mythic:   { label: 'Mythic',   color: '#fbbf24', weight: 1.8, glow: 1.0 }
  };

  // 20 Distinct Procedural Fish Species (5 per zone)
  const FISH_SPECIES = [
    // --- Zone 0: Sunlit Reef (0–150m) ---
    {
      id: 'coral_clownfish',
      name: 'Coral Clownfish',
      zone: 0,
      rarity: 'common',
      minDepth: 10,
      maxDepth: 75,
      minWeight: 0.2,
      maxWeight: 0.85,
      baseGold: 18,
      difficulty: 0.18,
      shape: 'oval',
      pattern: 'bands',
      size: 20,
      speed: 52,
      palette: { body: '#ff7324', belly: '#ffae52', fin: '#e8510d', accent: '#ffffff', glow: null },
      lore: 'A vibrant reef dweller weaving safely through sunlit anemones.'
    },
    {
      id: 'azure_tang',
      name: 'Azure Tang',
      zone: 0,
      rarity: 'common',
      minDepth: 18,
      maxDepth: 115,
      minWeight: 0.5,
      maxWeight: 1.9,
      baseGold: 26,
      difficulty: 0.24,
      shape: 'oval',
      pattern: 'swoosh',
      size: 22,
      speed: 64,
      palette: { body: '#1d75f0', belly: '#38bdf8', fin: '#facc15', accent: '#0f172a', glow: null },
      lore: 'Flashes a bright golden tail fin as it darts along coral ledges.'
    },
    {
      id: 'gilded_mackerel',
      name: 'Gilded Mackerel',
      zone: 0,
      rarity: 'uncommon',
      minDepth: 32,
      maxDepth: 138,
      minWeight: 1.2,
      maxWeight: 4.6,
      baseGold: 46,
      difficulty: 0.34,
      shape: 'sleek',
      pattern: 'stripes',
      size: 27,
      speed: 88,
      palette: { body: '#22a6b3', belly: '#d8f3f7', fin: '#fbbf24', accent: '#0b4f6c', glow: null },
      lore: 'Streamlined silver-gold swimmer prized by surface anglers.'
    },
    {
      id: 'starlight_puffer',
      name: 'Starlight Puffer',
      zone: 0,
      rarity: 'rare',
      minDepth: 55,
      maxDepth: 148,
      minWeight: 1.6,
      maxWeight: 5.4,
      baseGold: 84,
      difficulty: 0.44,
      shape: 'puffer',
      pattern: 'spots',
      size: 24,
      speed: 55,
      palette: { body: '#f5b041', belly: '#fef3c7', fin: '#fde047', accent: '#ffffff', glow: '#fde047' },
      lore: 'Puffs up like a little glowing sun when startled by a hook.'
    },
    {
      id: 'crown_mahi',
      name: 'Crown Mahi-Mahi',
      zone: 0,
      rarity: 'epic',
      minDepth: 80,
      maxDepth: 162,
      minWeight: 8.0,
      maxWeight: 24.0,
      baseGold: 155,
      difficulty: 0.56,
      shape: 'mahi',
      pattern: 'spots',
      size: 35,
      speed: 112,
      palette: { body: '#10b981', belly: '#fde047', fin: '#38bdf8', accent: '#facc15', glow: '#34d399' },
      lore: 'Acrobatic emerald royalty of the upper ocean; fights with fierce bursts.'
    },

    // --- Zone 1: Twilight Zone (150–350m) ---
    {
      id: 'silver_hatchet',
      name: 'Silver Hatchetfish',
      zone: 1,
      rarity: 'common',
      minDepth: 148,
      maxDepth: 260,
      minWeight: 0.35,
      maxWeight: 1.3,
      baseGold: 62,
      difficulty: 0.36,
      shape: 'hatchet',
      pattern: 'glowdots',
      size: 21,
      speed: 62,
      palette: { body: '#94a3b8', belly: '#e2e8f0', fin: '#64748b', accent: '#67e8f9', glow: '#67e8f9' },
      lore: 'Paper-thin mirror scales match the faint downwelling skylight.'
    },
    {
      id: 'lantern_herring',
      name: 'Lantern Herring',
      zone: 1,
      rarity: 'common',
      minDepth: 165,
      maxDepth: 295,
      minWeight: 0.8,
      maxWeight: 2.8,
      baseGold: 76,
      difficulty: 0.41,
      shape: 'sleek',
      pattern: 'glowdots',
      size: 25,
      speed: 78,
      palette: { body: '#2563eb', belly: '#93c5fd', fin: '#38bdf8', accent: '#5eead4', glow: '#38bdf8' },
      lore: 'Rows of cyan photophores twinkle like constellations in the gloom.'
    },
    {
      id: 'twilight_barracuda',
      name: 'Twilight Barracuda',
      zone: 1,
      rarity: 'uncommon',
      minDepth: 185,
      maxDepth: 330,
      minWeight: 6.0,
      maxWeight: 19.5,
      baseGold: 122,
      difficulty: 0.52,
      shape: 'sleek',
      pattern: 'stripes',
      size: 34,
      speed: 118,
      palette: { body: '#475569', belly: '#cbd5e1', fin: '#0ea5e9', accent: '#38bdf8', glow: '#38bdf8' },
      lore: 'A torpedo of gunmetal and fangs that ambushes from the twilight haze.'
    },
    {
      id: 'velvet_manta',
      name: 'Velvet Manta',
      zone: 1,
      rarity: 'rare',
      minDepth: 215,
      maxDepth: 348,
      minWeight: 32.0,
      maxWeight: 98.0,
      baseGold: 215,
      difficulty: 0.60,
      shape: 'ray',
      pattern: 'spots',
      size: 36,
      speed: 74,
      palette: { body: '#1e293b', belly: '#94a3b8', fin: '#2dd4bf', accent: '#5eead4', glow: '#2dd4bf' },
      lore: 'Glides silently on wide midnight wings rimmed with aquamarine light.'
    },
    {
      id: 'prism_oarfish',
      name: 'Prism Oarfish',
      zone: 1,
      rarity: 'epic',
      minDepth: 248,
      maxDepth: 365,
      minWeight: 26.0,
      maxWeight: 82.0,
      baseGold: 340,
      difficulty: 0.70,
      shape: 'ribbon',
      pattern: 'glowdots',
      size: 40,
      speed: 84,
      palette: { body: '#cbd5e1', belly: '#f1f5f9', fin: '#f43f5e', accent: '#c084fc', glow: '#c084fc' },
      lore: 'A living silver-violet ribbon crowned in crimson plumes.'
    },

    // --- Zone 2: Midnight Trench (350–600m) ---
    {
      id: 'midnight_viperfish',
      name: 'Midnight Viperfish',
      zone: 2,
      rarity: 'common',
      minDepth: 350,
      maxDepth: 510,
      minWeight: 1.5,
      maxWeight: 5.8,
      baseGold: 155,
      difficulty: 0.56,
      shape: 'sleek',
      pattern: 'glowdots',
      size: 29,
      speed: 92,
      palette: { body: '#1e1b4b', belly: '#312e81', fin: '#6366f1', accent: '#38bdf8', glow: '#60a5fa' },
      lore: 'Needle teeth gleam beneath a spine tipped with ghostly blue fire.'
    },
    {
      id: 'phantom_dumbo',
      name: 'Phantom Dumbo',
      zone: 2,
      rarity: 'uncommon',
      minDepth: 375,
      maxDepth: 545,
      minWeight: 2.0,
      maxWeight: 7.5,
      baseGold: 210,
      difficulty: 0.62,
      shape: 'dumbo',
      pattern: 'spots',
      size: 26,
      speed: 62,
      palette: { body: '#a78bfa', belly: '#ddd6fe', fin: '#c4b5fd', accent: '#f0abfc', glow: '#c084fc' },
      lore: 'Flaps delicate ear-like fins while drifting like a lavender spirit.'
    },
    {
      id: 'vampire_squid',
      name: 'Vampire Neon Squid',
      zone: 2,
      rarity: 'rare',
      minDepth: 405,
      maxDepth: 580,
      minWeight: 8.5,
      maxWeight: 28.0,
      baseGold: 325,
      difficulty: 0.72,
      shape: 'squid',
      pattern: 'glowdots',
      size: 33,
      speed: 98,
      palette: { body: '#881337', belly: '#be123c', fin: '#f43f5e', accent: '#22d3ee', glow: '#22d3ee' },
      lore: 'Trails electric-cyan photophores across the pitch-black trench.'
    },
    {
      id: 'luminous_angler',
      name: 'Luminous Angler',
      zone: 2,
      rarity: 'epic',
      minDepth: 440,
      maxDepth: 598,
      minWeight: 12.0,
      maxWeight: 40.0,
      baseGold: 490,
      difficulty: 0.80,
      shape: 'angler',
      pattern: 'spots',
      size: 32,
      speed: 68,
      palette: { body: '#1f1635', belly: '#3b2459', fin: '#7c3aed', accent: '#22d3ee', glow: '#22d3ee' },
      lore: 'Its blazing lure fools even seasoned deep-sea hunters.'
    },
    {
      id: 'astral_coelacanth',
      name: 'Astral Coelacanth',
      zone: 2,
      rarity: 'mythic',
      minDepth: 475,
      maxDepth: 615,
      minWeight: 48.0,
      maxWeight: 130.0,
      baseGold: 860,
      difficulty: 0.88,
      shape: 'oval',
      pattern: 'stars',
      size: 38,
      speed: 78,
      palette: { body: '#0f294a', belly: '#1e3a8a', fin: '#38bdf8', accent: '#fbbf24', glow: '#fbbf24' },
      lore: 'An ancient relic etched with golden starlight across armored scales.'
    },

    // --- Zone 3: Abyssal Vent (600–900m) ---
    {
      id: 'cinder_eel',
      name: 'Cinder Vent Eel',
      zone: 3,
      rarity: 'common',
      minDepth: 595,
      maxDepth: 765,
      minWeight: 4.5,
      maxWeight: 15.0,
      baseGold: 290,
      difficulty: 0.72,
      shape: 'ribbon',
      pattern: 'glowdots',
      size: 35,
      speed: 88,
      palette: { body: '#272028', belly: '#432828', fin: '#f97316', accent: '#fb923c', glow: '#f97316' },
      lore: 'Coils around scalding volcanic chimneys, pulsing with ember seams.'
    },
    {
      id: 'goblin_shark',
      name: 'Goblin Abyss Shark',
      zone: 3,
      rarity: 'uncommon',
      minDepth: 625,
      maxDepth: 820,
      minWeight: 42.0,
      maxWeight: 122.0,
      baseGold: 430,
      difficulty: 0.79,
      shape: 'shark',
      pattern: 'swoosh',
      size: 40,
      speed: 102,
      palette: { body: '#7f3b52', belly: '#d6a2ad', fin: '#9f1239', accent: '#fda4af', glow: '#fb7185' },
      lore: 'A prehistoric blade-snouted stalker of the deep volcanic floor.'
    },
    {
      id: 'plasma_nautilus',
      name: 'Plasma Nautilus',
      zone: 3,
      rarity: 'rare',
      minDepth: 660,
      maxDepth: 860,
      minWeight: 10.0,
      maxWeight: 34.0,
      baseGold: 620,
      difficulty: 0.84,
      shape: 'nautilus',
      pattern: 'spiral',
      size: 30,
      speed: 74,
      palette: { body: '#4c1d95', belly: '#c084fc', fin: '#f472b6', accent: '#fbbf24', glow: '#e879f9' },
      lore: 'Its Fibonacci shell hums with electric violet and golden plasma.'
    },
    {
      id: 'hydrothermal_dragon',
      name: 'Hydrothermal Seadragon',
      zone: 3,
      rarity: 'epic',
      minDepth: 710,
      maxDepth: 895,
      minWeight: 28.0,
      maxWeight: 86.0,
      baseGold: 980,
      difficulty: 0.90,
      shape: 'ribbon',
      pattern: 'stars',
      size: 42,
      speed: 96,
      palette: { body: '#7c2d12', belly: '#ea580c', fin: '#fbbf24', accent: '#fef08a', glow: '#fb923c' },
      lore: 'Draped in fiery frond-fins that flare like liquid gold near vents.'
    },
    {
      id: 'sovereign_leviathan',
      name: 'Sovereign Leviathan',
      zone: 3,
      rarity: 'mythic',
      minDepth: 755,
      maxDepth: 920,
      minWeight: 185.0,
      maxWeight: 480.0,
      baseGold: 1850,
      difficulty: 0.97,
      shape: 'leviathan',
      pattern: 'stars',
      size: 50,
      speed: 92,
      palette: { body: '#0c1c36', belly: '#1e3a5f', fin: '#fbbf24', accent: '#38bdf8', glow: '#fbbf24' },
      lore: 'Crowned titan of the deepest abyss. Legends say its wake stirs the tides.'
    }
  ];

  const UPGRADES = [
    {
      key: 'lineDepth',
      name: 'Line Depth',
      icon: '&#x1FA9D;',
      desc: 'Spool stronger braided line to reach deeper ocean zones and mythic habitats.',
      maxLevel: 8,
      costs: [60, 145, 290, 540, 920, 1520, 2400, 3800],
      values: [145, 225, 315, 415, 525, 645, 765, 860, 920],
      format: (v) => `${v}m`
    },
    {
      key: 'rodPower',
      name: 'Rod Power',
      icon: '&#x1F3A3;',
      desc: 'Enlarges the capture zone and steadies tension while reeling fierce fish.',
      maxLevel: 8,
      costs: [50, 125, 250, 460, 790, 1280, 2050, 3250],
      values: [25, 29, 33, 37, 41, 45, 49, 53, 57],
      format: (v) => `${v}% Bar`
    },
    {
      key: 'lureLuck',
      name: 'Lure Luck',
      icon: '&#x2728;',
      desc: 'Attracts rarer glowing species and boosts gold value of every catch.',
      maxLevel: 8,
      costs: [70, 165, 330, 600, 1000, 1650, 2650, 4200],
      values: [0, 12, 24, 38, 52, 68, 86, 105, 130],
      format: (v) => `+${v}% Luck/Gold`
    },
    {
      key: 'sinkSpeed',
      name: 'Weighted Sinker',
      icon: '&#x2693;',
      desc: 'Dive faster with sharper horizontal steering and stronger zap resistance.',
      maxLevel: 8,
      costs: [45, 110, 220, 400, 700, 1150, 1850, 2900],
      values: [100, 116, 133, 150, 168, 186, 205, 224, 245],
      format: (v) => `${v}% Dive`
    }
  ];

  // =========================================================================
  // SOUND ENGINE (Procedural Web Audio API)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastTickAt = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch (_) {
        this.ctx = null;
      }
    }

    _canPlay() {
      if (this.muted || !this.ctx) return false;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }

    _noiseBuffer(duration) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    castWhoosh(power = 0.7) {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.32);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420 + power * 380, now);
      filter.frequency.exponentialRampToValueAtTime(1400 + power * 600, now + 0.14);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.30);
      filter.Q.value = 1.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.32);
    }

    splash() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
      oscGain.gain.setValueAtTime(0.16, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(oscGain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);

      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.38);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.36);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.38);
    }

    bubble() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const base = 280 + Math.random() * 220;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.085);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    biteAlert() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      [880, 1318.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    }

    reelTick(progress = 0.5) {
      if (!this._canPlay()) return;
      const nowMs = performance.now();
      if (nowMs - this.lastTickAt < 72) return;
      this.lastTickAt = nowMs;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520 + progress * 460, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    }

    thunk() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    zap() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(640, now + 0.04);
      osc.frequency.setValueAtTime(180, now + 0.08);
      osc.frequency.setValueAtTime(520, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.24);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    catchFanfare(rarity) {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const notes =
        rarity === 'mythic' ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98] :
        rarity === 'epic'   ? [523.25, 659.25, 783.99, 1046.5, 1318.5] :
        rarity === 'rare'   ? [523.25, 659.25, 783.99, 1046.5] :
                              [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const t = now + i * 0.075;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = rarity === 'mythic' || rarity === 'epic' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }

    escape() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      [392, 311, 246].forEach((freq, i) => {
        const t = now + i * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.13, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    }

    upgrade() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
  }

  const sfx = new SoundEngine();

  // =========================================================================
  // SAVE STATE MANAGEMENT
  // =========================================================================
  function createDefaultSave() {
    return {
      gold: 0,
      totalGoldEarned: 0,
      totalCaught: 0,
      deepestMeters: 0,
      muted: false,
      upgrades: {
        lineDepth: 0,
        rodPower: 0,
        lureLuck: 0,
        sinkSpeed: 0
      },
      fishpedia: {}
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const base = createDefaultSave();
      return {
        ...base,
        ...parsed,
        upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
        fishpedia: parsed.fishpedia || {}
      };
    } catch (_) {
      return createDefaultSave();
    }
  }

  let save = loadSave();
  sfx.muted = !!save.muted;

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {
      // Ignore storage quota / private mode failures
    }
  }

  function getMaxDepth() {
    const lvl = Math.min(UPGRADES[0].maxLevel, save.upgrades.lineDepth || 0);
    return UPGRADES[0].values[lvl];
  }

  function getRodBarRatio() {
    const lvl = Math.min(UPGRADES[1].maxLevel, save.upgrades.rodPower || 0);
    return UPGRADES[1].values[lvl] / 100;
  }

  function getLuckLevel() {
    return Math.min(UPGRADES[2].maxLevel, save.upgrades.lureLuck || 0);
  }

  function getGoldMultiplier() {
    const lvl = getLuckLevel();
    return 1 + UPGRADES[2].values[lvl] / 100;
  }

  function getSinkMultiplier() {
    const lvl = Math.min(UPGRADES[3].maxLevel, save.upgrades.sinkSpeed || 0);
    return UPGRADES[3].values[lvl] / 100;
  }

  function getZoneForDepth(depthMeters) {
    for (let i = ZONES.length - 1; i >= 0; i--) {
      if (depthMeters >= ZONES[i].minDepth) return ZONES[i];
    }
    return ZONES[0];
  }

  // =========================================================================
  // 2D PROCEDURAL FISH PORTRAIT RENDERER (Catch Popup & Fishpedia)
  // =========================================================================
  function drawFish(ctx, species, x, y, scale = 1, facing = 1, time = 0, silhouetteOnly = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    const r = species.size;
    const p = species.palette;
    const wag = Math.sin(time * 7 + (species.size * 0.3)) * 0.16;

    const fillBody = silhouetteOnly ? '#0c1b30' : p.body;
    const fillBelly = silhouetteOnly ? '#0c1b30' : p.belly;
    const fillFin = silhouetteOnly ? '#10243e' : p.fin;
    const fillAccent = silhouetteOnly ? '#152e4d' : p.accent;

    if (!silhouetteOnly && p.glow) {
      ctx.save();
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 16 + Math.sin(time * 4) * 5;
      ctx.fillStyle = p.glow;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const shape = species.shape;

    if (shape === 'ray') {
      const flap = Math.sin(time * 5) * r * 0.18;
      ctx.strokeStyle = fillBody;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, 0);
      ctx.quadraticCurveTo(-r * 1.35, flap * 0.6, -r * 1.9, -flap * 0.5);
      ctx.stroke();

      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.moveTo(r * 0.9, 0);
      ctx.quadraticCurveTo(r * 0.1, -r * 1.15 + flap, -r * 0.65, -r * 0.2);
      ctx.lineTo(-r * 0.85, 0);
      ctx.lineTo(-r * 0.65, r * 0.2);
      ctx.quadraticCurveTo(r * 0.1, r * 1.15 - flap, r * 0.9, 0);
      ctx.closePath();
      ctx.fill();

      if (!silhouetteOnly) {
        ctx.strokeStyle = fillFin;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = fillBody;
        ctx.beginPath();
        ctx.moveTo(r * 0.72, -r * 0.18);
        ctx.lineTo(r * 1.15, -r * 0.26);
        ctx.lineTo(r * 0.85, -r * 0.05);
        ctx.moveTo(r * 0.72, r * 0.18);
        ctx.lineTo(r * 1.15, r * 0.26);
        ctx.lineTo(r * 0.85, r * 0.05);
        ctx.fill();
        ctx.fillStyle = fillAccent;
        for (let i = -1; i <= 1; i += 2) {
          ctx.beginPath();
          ctx.arc(0, i * r * 0.45, r * 0.08, 0, Math.PI * 2);
          ctx.arc(-r * 0.25, i * r * 0.28, r * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawFishEye(ctx, r * 0.45, -r * 0.14, r * 0.09, silhouetteOnly, p.glow);
      ctx.restore();
      return;
    }

    if (shape === 'dumbo') {
      const bob = Math.sin(time * 6) * r * 0.15;
      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, r * 0.1);
      for (let i = 0; i <= 5; i++) {
        const tx = -r * 0.55 + (i / 5) * r * 1.1;
        const ty = r * 0.65 + Math.sin(time * 7 + i * 1.2) * r * 0.12;
        ctx.lineTo(tx, ty);
      }
      ctx.lineTo(r * 0.55, r * 0.1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.arc(0, -r * 0.05, r * 0.62, Math.PI, 0);
      ctx.lineTo(r * 0.62, r * 0.28);
      ctx.lineTo(-r * 0.62, r * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fillFin;
      ctx.beginPath();
      ctx.ellipse(-r * 0.68, -r * 0.16 + bob * 0.5, r * 0.34, r * 0.16, -0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.68, -r * 0.16 - bob * 0.5, r * 0.34, r * 0.16, 0.35, 0, Math.PI * 2);
      ctx.fill();

      if (!silhouetteOnly) {
        ctx.fillStyle = fillAccent;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(-r * 0.18, -r * 0.3, r * 0.1, 0, Math.PI * 2);
        ctx.arc(r * 0.18, -r * 0.25, r * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      drawFishEye(ctx, r * 0.22, r * 0.04, r * 0.12, silhouetteOnly, '#fff');
      drawFishEye(ctx, -r * 0.18, r * 0.04, r * 0.12, silhouetteOnly, '#fff');
      ctx.restore();
      return;
    }

    if (shape === 'squid') {
      ctx.strokeStyle = fillFin;
      ctx.lineWidth = 2.4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, i * r * 0.13);
        const wave = Math.sin(time * 8 + i * 1.1) * r * 0.18;
        ctx.quadraticCurveTo(-r * 0.85, i * r * 0.25 + wave, -r * 1.5, i * r * 0.2 - wave * 0.8);
        ctx.stroke();
        if (!silhouetteOnly) {
          ctx.fillStyle = fillAccent;
          ctx.beginPath();
          ctx.arc(-r * 1.48, i * r * 0.2 - wave * 0.8, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.quadraticCurveTo(r * 0.45, -r * 0.52, -r * 0.3, -r * 0.32);
      ctx.lineTo(-r * 0.3, r * 0.32);
      ctx.quadraticCurveTo(r * 0.45, r * 0.52, r * 1.15, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fillFin;
      ctx.beginPath();
      ctx.moveTo(r * 1.12, 0);
      ctx.lineTo(r * 0.52, -r * 0.56);
      ctx.lineTo(r * 0.65, -r * 0.22);
      ctx.moveTo(r * 1.12, 0);
      ctx.lineTo(r * 0.52, r * 0.56);
      ctx.lineTo(r * 0.65, r * 0.22);
      ctx.fill();

      if (!silhouetteOnly) {
        ctx.fillStyle = fillAccent;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(r * (0.0 + i * 0.22), Math.sin(i) * r * 0.1, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawFishEye(ctx, -r * 0.08, -r * 0.12, r * 0.13, silhouetteOnly, fillAccent);
      ctx.restore();
      return;
    }

    if (shape === 'nautilus') {
      ctx.strokeStyle = fillFin;
      ctx.lineWidth = 2.2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.3, i * r * 0.12);
        const w = Math.sin(time * 7 + i) * r * 0.12;
        ctx.quadraticCurveTo(r * 0.85, i * r * 0.22 + w, r * 1.25, i * r * 0.18 - w);
        ctx.stroke();
      }
      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.arc(-r * 0.12, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      if (!silhouetteOnly) {
        ctx.strokeStyle = fillAccent;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 4.2; a += 0.25) {
          const rad = (a / (Math.PI * 4.2)) * r * 0.65;
          const sx = -r * 0.12 + Math.cos(a) * rad;
          const sy = Math.sin(a) * rad;
          if (a === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      drawFishEye(ctx, r * 0.42, -r * 0.14, r * 0.13, silhouetteOnly, fillAccent);
      ctx.restore();
      return;
    }

    if (shape === 'ribbon' || shape === 'leviathan') {
      const isLeviathan = shape === 'leviathan';
      const segs = isLeviathan ? 12 : 10;
      const len = r * (isLeviathan ? 2.4 : 2.15);
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const px = r * 0.85 - t * len;
        const py = Math.sin(time * 6.5 - t * 5.2) * r * (0.14 + t * 0.18);
        const halfH = r * (isLeviathan ? 0.36 : 0.24) * (1 - t * 0.72);
        pts.push({ x: px, y: py, h: Math.max(2.5, halfH) });
      }

      ctx.fillStyle = fillFin;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y - pts[0].h);
      for (let i = 1; i < pts.length; i++) {
        const crest = isLeviathan ? pts[i].h * 1.15 : pts[i].h * 0.95;
        ctx.lineTo(pts[i].x, pts[i].y - pts[i].h - crest * (i % 2 === 0 ? 1.1 : 0.65));
      }
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + r * 0.22, pts[0].y);
      for (let i = 0; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y - pts[i].h);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + pts[i].h);
      ctx.closePath();
      ctx.fill();

      if (!silhouetteOnly) {
        ctx.strokeStyle = fillFin;
        ctx.lineWidth = isLeviathan ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(pts[0].x + r * 0.05, pts[0].y - pts[0].h * 0.7);
        ctx.quadraticCurveTo(pts[0].x - r * 0.2, pts[0].y - r * 0.85, pts[0].x - r * 0.55, pts[0].y - r * 0.68);
        ctx.stroke();
        if (isLeviathan) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x + r * 0.14, pts[0].y - pts[0].h * 0.5);
          ctx.quadraticCurveTo(pts[0].x + r * 0.02, pts[0].y - r * 0.95, pts[0].x - r * 0.35, pts[0].y - r * 0.95);
          ctx.stroke();
        }
        ctx.fillStyle = fillAccent;
        for (let i = 1; i < pts.length - 1; i++) {
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, isLeviathan ? 3.2 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawFishEye(ctx, pts[0].x + r * 0.02, pts[0].y - pts[0].h * 0.25, r * 0.11, silhouetteOnly, fillAccent);
      ctx.restore();
      return;
    }

    const bodyLen =
      shape === 'puffer'  ? r * 0.78 :
      shape === 'hatchet' ? r * 0.72 :
      shape === 'angler'  ? r * 0.82 :
      shape === 'sleek'   ? r * 1.25 :
      shape === 'shark'   ? r * 1.32 :
      shape === 'mahi'    ? r * 1.15 : r * 0.95;

    const bodyH =
      shape === 'puffer'  ? r * 0.74 :
      shape === 'hatchet' ? r * 0.78 :
      shape === 'angler'  ? r * 0.66 :
      shape === 'sleek'   ? r * 0.36 :
      shape === 'shark'   ? r * 0.42 :
      shape === 'mahi'    ? r * 0.46 : r * 0.54;

    ctx.save();
    ctx.translate(-bodyLen * 0.85, 0);
    ctx.rotate(wag);
    ctx.fillStyle = fillFin;
    ctx.beginPath();
    if (shape === 'shark') {
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.68, -r * 0.58);
      ctx.lineTo(-r * 0.3, 0);
      ctx.lineTo(-r * 0.46, r * 0.34);
    } else if (shape === 'sleek' || shape === 'mahi') {
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.62, -r * 0.46);
      ctx.lineTo(-r * 0.28, 0);
      ctx.lineTo(-r * 0.62, r * 0.46);
    } else {
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-r * 0.55, -r * 0.48, -r * 0.52, 0);
      ctx.quadraticCurveTo(-r * 0.55, r * 0.48, 0, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = fillFin;
    ctx.beginPath();
    if (shape === 'shark') {
      ctx.moveTo(r * 0.2, -bodyH * 0.82);
      ctx.lineTo(-r * 0.12, -bodyH * 1.75);
      ctx.lineTo(-r * 0.34, -bodyH * 0.75);
    } else if (shape === 'mahi') {
      ctx.moveTo(bodyLen * 0.58, -bodyH * 0.85);
      ctx.quadraticCurveTo(0, -bodyH * 1.55, -bodyLen * 0.72, -bodyH * 0.45);
      ctx.lineTo(-bodyLen * 0.55, -bodyH * 0.3);
    } else {
      ctx.moveTo(bodyLen * 0.22, -bodyH * 0.78);
      ctx.quadraticCurveTo(-bodyLen * 0.15, -bodyH * 1.48, -bodyLen * 0.55, -bodyH * 0.62);
    }
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bodyLen * 0.05, bodyH * 0.72);
    ctx.quadraticCurveTo(-bodyLen * 0.25, bodyH * 1.32, -bodyLen * 0.52, bodyH * 0.58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = fillBody;
    ctx.beginPath();
    if (shape === 'mahi') {
      ctx.moveTo(bodyLen, r * 0.05);
      ctx.quadraticCurveTo(bodyLen * 0.96, -bodyH * 0.95, bodyLen * 0.45, -bodyH * 0.96);
      ctx.quadraticCurveTo(-bodyLen * 0.3, -bodyH * 0.85, -bodyLen * 0.92, 0);
      ctx.quadraticCurveTo(-bodyLen * 0.2, bodyH * 0.88, bodyLen * 0.55, bodyH * 0.72);
      ctx.quadraticCurveTo(bodyLen * 0.95, bodyH * 0.5, bodyLen, r * 0.05);
    } else if (shape === 'hatchet') {
      ctx.moveTo(bodyLen, -bodyH * 0.15);
      ctx.quadraticCurveTo(bodyLen * 0.1, -bodyH * 0.7, -bodyLen, -bodyH * 0.08);
      ctx.lineTo(-bodyLen, bodyH * 0.14);
      ctx.quadraticCurveTo(-bodyLen * 0.1, bodyH * 1.15, bodyLen * 0.68, bodyH * 0.82);
      ctx.quadraticCurveTo(bodyLen * 1.05, bodyH * 0.35, bodyLen, -bodyH * 0.15);
    } else if (shape === 'shark') {
      ctx.moveTo(bodyLen * 1.18, -bodyH * 0.18);
      ctx.quadraticCurveTo(bodyLen * 0.55, -bodyH * 0.95, -bodyLen * 0.92, -bodyH * 0.12);
      ctx.lineTo(-bodyLen * 0.92, bodyH * 0.15);
      ctx.quadraticCurveTo(bodyLen * 0.1, bodyH * 0.95, bodyLen * 0.75, bodyH * 0.45);
      ctx.lineTo(bodyLen * 0.52, bodyH * 0.15);
      ctx.lineTo(bodyLen * 1.18, -bodyH * 0.18);
    } else {
      ctx.ellipse(0, 0, bodyLen, bodyH, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();

    if (!silhouetteOnly) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = fillBelly;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(0, bodyH * 0.55, bodyLen * 0.95, bodyH * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (species.pattern === 'bands') {
        ctx.fillStyle = fillAccent;
        ctx.fillRect(-bodyLen * 0.1, -bodyH, bodyLen * 0.22, bodyH * 2);
        ctx.fillRect(bodyLen * 0.36, -bodyH, bodyLen * 0.18, bodyH * 2);
        ctx.fillRect(-bodyLen * 0.58, -bodyH, bodyLen * 0.16, bodyH * 2);
      } else if (species.pattern === 'stripes') {
        ctx.strokeStyle = fillAccent;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.65;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * bodyLen * 0.22, -bodyH);
          ctx.lineTo(i * bodyLen * 0.22 - bodyLen * 0.08, 0);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (species.pattern === 'spots' || species.pattern === 'stars') {
        ctx.fillStyle = fillAccent;
        const count = species.pattern === 'stars' ? 7 : 5;
        for (let i = 0; i < count; i++) {
          const sx = -bodyLen * 0.55 + (i / (count - 1)) * bodyLen * 1.05;
          const sy = Math.sin(i * 2.1) * bodyH * 0.38;
          ctx.beginPath();
          ctx.arc(sx, sy, species.pattern === 'stars' ? 2.6 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (species.pattern === 'glowdots') {
        ctx.fillStyle = fillAccent;
        for (let i = -3; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(i * bodyLen * 0.24, bodyH * 0.26, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (species.pattern === 'swoosh') {
        ctx.strokeStyle = fillAccent;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(-bodyLen * 0.7, 0);
        ctx.quadraticCurveTo(0, -bodyH * 0.45, bodyLen * 0.45, -bodyH * 0.1);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      if (shape === 'puffer') {
        ctx.strokeStyle = fillFin;
        ctx.lineWidth = 1.6;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * bodyLen * 0.92, Math.sin(a) * bodyH * 0.92);
          ctx.lineTo(Math.cos(a) * bodyLen * 1.16, Math.sin(a) * bodyH * 1.16);
          ctx.stroke();
        }
      }

      if (shape === 'angler') {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bodyLen * 0.35, -bodyH * 0.72);
        ctx.quadraticCurveTo(bodyLen * 1.08, -bodyH * 1.48, bodyLen * 1.24, -bodyH * 0.38);
        ctx.stroke();

        ctx.save();
        ctx.shadowColor = p.glow || '#22d3ee';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(bodyLen * 1.24, -bodyH * 0.35, 5 + Math.sin(time * 8) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#f8fafc';
        for (let i = 0; i < 4; i++) {
          const tx = bodyLen * (0.45 + i * 0.13);
          ctx.beginPath();
          ctx.moveTo(tx, bodyH * 0.35);
          ctx.lineTo(tx + 3, bodyH * 0.08);
          ctx.lineTo(tx + 6, bodyH * 0.35);
          ctx.fill();
        }
      }

      ctx.fillStyle = fillFin;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(bodyLen * 0.05, bodyH * 0.15, r * 0.24, r * 0.12, 0.35 + wag, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawFishEye(ctx, bodyLen * 0.52, -bodyH * 0.2, Math.max(2.6, r * 0.11), silhouetteOnly, p.glow);
    ctx.restore();
  }

  function drawFishEye(ctx, x, y, radius, silhouetteOnly, glowColor) {
    if (silhouetteOnly) return;
    ctx.save();
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 6;
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(x + radius * 0.22, y, radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + radius * 0.36, y - radius * 0.26, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // DOM ELEMENTS
  // =========================================================================
  const glCanvas = document.getElementById('gameCanvas');
  const hudCanvas = document.getElementById('hudCanvas');
  const hudCtx = hudCanvas.getContext('2d');

  const dom = {
    zoneDot: document.getElementById('zoneDot'),
    zoneName: document.getElementById('zoneName'),
    depthReadout: document.getElementById('depthReadout'),
    maxDepthReadout: document.getElementById('maxDepthReadout'),
    goldReadout: document.getElementById('goldReadout'),
    dexCountReadout: document.getElementById('dexCountReadout'),
    reelBackBtn: document.getElementById('reelBackBtn'),
    shopBtn: document.getElementById('shopBtn'),
    shopBadge: document.getElementById('shopBadge'),
    fishpediaBtn: document.getElementById('fishpediaBtn'),
    muteBtn: document.getElementById('muteBtn'),
    depthRail: document.getElementById('depthRail'),
    depthRailMaxLine: document.getElementById('depthRailMaxLine'),
    depthRailMarker: document.getElementById('depthRailMarker'),
    promptBar: document.getElementById('promptBar'),
    toastStack: document.getElementById('toastStack'),

    catchModal: document.getElementById('catchModal'),
    catchCard: document.getElementById('catchCard'),
    catchRarityBadge: document.getElementById('catchRarityBadge'),
    catchNewBadge: document.getElementById('catchNewBadge'),
    catchFishName: document.getElementById('catchFishName'),
    catchZoneSub: document.getElementById('catchZoneSub'),
    catchPreviewCanvas: document.getElementById('catchPreviewCanvas'),
    catchLore: document.getElementById('catchLore'),
    catchWeight: document.getElementById('catchWeight'),
    catchRecordTag: document.getElementById('catchRecordTag'),
    catchDepth: document.getElementById('catchDepth'),
    catchValue: document.getElementById('catchValue'),
    catchContinueBtn: document.getElementById('catchContinueBtn'),

    shopModal: document.getElementById('shopModal'),
    shopGoldReadout: document.getElementById('shopGoldReadout'),
    upgradeGrid: document.getElementById('upgradeGrid'),
    resetSaveBtn: document.getElementById('resetSaveBtn'),

    fishpediaModal: document.getElementById('fishpediaModal'),
    dexSummary: document.getElementById('dexSummary'),
    dexTabs: document.getElementById('dexTabs'),
    dexGrid: document.getElementById('dexGrid')
  };

  // =========================================================================
  // MATH / COLOR HELPERS
  // =========================================================================
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerpRGB(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function getWaterRGBAtDepth(depthMeters) {
    const d = clamp(depthMeters, 0, MAX_OCEAN_DEPTH);
    for (const z of ZONES) {
      if (d <= z.maxDepth) {
        const t = clamp((d - z.minDepth) / (z.maxDepth - z.minDepth), 0, 1);
        return lerpRGB(z.topRGB, z.botRGB, t);
      }
    }
    return ZONES[ZONES.length - 1].botRGB;
  }

  function getFogDensityAtDepth(depthMeters) {
    const d = clamp(depthMeters, 0, MAX_OCEAN_DEPTH);
    for (let i = 0; i < ZONES.length; i++) {
      const z = ZONES[i];
      if (d <= z.maxDepth) {
        const next = ZONES[Math.min(ZONES.length - 1, i + 1)];
        const t = clamp((d - z.minDepth) / (z.maxDepth - z.minDepth), 0, 1);
        return lerp(z.fogDensity, next.fogDensity, t * 0.65);
      }
    }
    return 0.0205;
  }

  function getSkyPalette(cycle) {
    const stops = [
      { t: 0.00, top: [8, 16, 42],    bot: [18, 36, 74],   night: 1.0 },
      { t: 0.12, top: [26, 42, 92],   bot: [232, 134, 96], night: 0.45 },
      { t: 0.25, top: [34, 138, 224], bot: [148, 224, 250],night: 0.0 },
      { t: 0.58, top: [28, 125, 214], bot: [135, 216, 245],night: 0.0 },
      { t: 0.74, top: [64, 48, 118],  bot: [248, 132, 88], night: 0.35 },
      { t: 0.86, top: [12, 22, 56],   bot: [26, 45, 92],   night: 0.92 },
      { t: 1.00, top: [8, 16, 42],    bot: [18, 36, 74],   night: 1.0 }
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (cycle >= a.t && cycle <= b.t) {
        const u = (cycle - a.t) / (b.t - a.t);
        return {
          top: lerpRGB(a.top, b.top, u),
          bot: lerpRGB(a.bot, b.bot, u),
          night: lerp(a.night, b.night, u)
        };
      }
    }
    return stops[2];
  }

  function waveHeightAt(x, z, time) {
    return (
      Math.sin(x * 0.19 + time * 1.85) * 0.28 +
      Math.cos(z * 0.17 - time * 1.45) * 0.22 +
      Math.sin((x * 0.11 - z * 0.13) + time * 2.55) * 0.14
    );
  }

  // Deterministic PRNG for scenic corals/rocks so ocean walls look richly composed
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // =========================================================================
  // THREE.JS 3D WORLD ENGINE (r149 UMD)
  // =========================================================================
  const THREE = window.THREE;
  if (THREE.ColorManagement) {
    THREE.ColorManagement.legacyMode = false;
  }

  function srgbToLinear(c) {
    return Math.pow(clamp(c, 0, 1), 2.2);
  }

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(viewW, viewH, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#228ae0');
  scene.fog = new THREE.FogExp2(0x149bd6, 0.004);

  const camera = new THREE.PerspectiveCamera(48, viewW / Math.max(1, viewH), 0.2, 420);
  camera.position.set(1.6, 5.2, 20.5);
  camera.lookAt(0.4, 1.3, 0);

  function resizeViewport() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / Math.max(1, viewH);
    camera.updateProjectionMatrix();

    hudCanvas.width = Math.floor(viewW * dpr);
    hudCanvas.height = Math.floor(viewH * dpr);
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeViewport();
  window.addEventListener('resize', resizeViewport);

  // Shared Projection & Raycast Helpers
  const _projVec = new THREE.Vector3();
  const _raycaster = new THREE.Raycaster();
  const _planeZ0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const _ndc = new THREE.Vector2();
  const _hitPt = new THREE.Vector3();

  function projectToScreen(wx, wy, wz = 0) {
    _projVec.set(wx, wy, wz).project(camera);
    return {
      x: (_projVec.x * 0.5 + 0.5) * viewW,
      y: (-_projVec.y * 0.5 + 0.5) * viewH,
      visible: _projVec.z < 1
    };
  }

  function screenToWorldOnZ0(clientX, clientY) {
    _ndc.x = (clientX / Math.max(1, viewW)) * 2 - 1;
    _ndc.y = -(clientY / Math.max(1, viewH)) * 2 + 1;
    _raycaster.setFromCamera(_ndc, camera);
    if (_raycaster.ray.intersectPlane(_planeZ0, _hitPt)) {
      return _hitPt;
    }
    return null;
  }

  // Soft Radial Glow Sprite Texture (reused for Sun, Moon, Lantern, Lure, Fish Auras, Plankton)
  function createRadialGlowTexture(innerRGBA, midRGBA, outerRGBA) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const cx = c.getContext('2d');
    const g = cx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, innerRGBA);
    g.addColorStop(0.35, midRGBA);
    g.addColorStop(1, outerRGBA);
    cx.fillStyle = g;
    cx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const TEX_GLOW_SOFT = createRadialGlowTexture(
    'rgba(255,255,255,1.0)',
    'rgba(255,255,255,0.45)',
    'rgba(255,255,255,0.0)'
  );
  const TEX_BUBBLE = (() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const cx = c.getContext('2d');
    cx.strokeStyle = 'rgba(210, 245, 255, 0.9)';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(32, 32, 24, 0, Math.PI * 2);
    cx.stroke();
    cx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    cx.beginPath();
    cx.arc(23, 22, 6, 0, Math.PI * 2);
    cx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  })();

  // =========================================================================
  // LIGHTING RIG
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xbbeeff, 0x0b365e, 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5db, 1.35);
  sunLight.position.set(22, 36, 18);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
  fillLight.position.set(-18, 10, -14);
  scene.add(fillLight);

  // Lure point light (illuminates dark trench & bioluminescent fish)
  const lureLight = new THREE.PointLight(0x7dd3fc, 0, 26, 1.5);
  scene.add(lureLight);

  // Abyssal volcanic under-glow light (activates in Abyssal Vent zone)
  const abyssLight = new THREE.PointLight(0xf97316, 0, 55, 1.3);
  scene.add(abyssLight);

  // =========================================================================
  // SKY DOME, SUN, MOON, STARS, CLOUDS, SEAGULLS
  // =========================================================================
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const skyGeo = new THREE.SphereGeometry(240, 28, 18);
  const skyPos = skyGeo.attributes.position;
  const skyColors = new Float32Array(skyPos.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
  const skyMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyGroup.add(skyDome);

  function updateSkyDome(skyPalette) {
    const pos = skyGeo.attributes.position;
    const col = skyGeo.attributes.color;
    const topR = srgbToLinear(skyPalette.top[0] / 255);
    const topG = srgbToLinear(skyPalette.top[1] / 255);
    const topB = srgbToLinear(skyPalette.top[2] / 255);
    const botR = srgbToLinear(skyPalette.bot[0] / 255);
    const botG = srgbToLinear(skyPalette.bot[1] / 255);
    const botB = srgbToLinear(skyPalette.bot[2] / 255);
    for (let i = 0; i < pos.count; i++) {
      const ny = clamp(pos.getY(i) / 145, 0, 1);
      const t = Math.pow(ny, 0.55);
      col.setXYZ(
        i,
        lerp(botR, topR, t),
        lerp(botG, topG, t),
        lerp(botB, topB, t)
      );
    }
    col.needsUpdate = true;
  }

  // Sun & Moon 3D orbs + additive glows
  const sunGroup = new THREE.Group();
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(4.8, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3, fog: false })
  );
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEX_GLOW_SOFT,
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    })
  );
  sunHalo.scale.set(48, 48, 1);
  sunGroup.add(sunOrb, sunHalo);
  skyGroup.add(sunGroup);

  const moonGroup = new THREE.Group();
  const moonOrb = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false })
  );
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEX_GLOW_SOFT,
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    })
  );
  moonHalo.scale.set(22, 22, 1);
  moonGroup.add(moonOrb, moonHalo);
  skyGroup.add(moonGroup);

  // Twinkling 3D Stars
  const starCount = 220;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starPhases = new Float32Array(starCount);
  {
    const rng = seededRandom(4207);
    for (let i = 0; i < starCount; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = rng() * Math.PI * 0.44;
      const rad = 195 + rng() * 20;
      starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = rad * Math.cos(phi) + 8;
      starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
      starColors[i * 3] = 0.9;
      starColors[i * 3 + 1] = 0.96;
      starColors[i * 3 + 2] = 1.0;
      starPhases[i] = rng() * Math.PI * 2;
    }
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 2.1,
    map: TEX_GLOW_SOFT,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  skyGroup.add(starPoints);

  // 3D Low-Poly Sunlit Cumulus Clouds (warm golden-cream sky tint matching cover art)
  const clouds3D = [];
  const cloudPuffGeo = new THREE.SphereGeometry(1, 12, 9);
  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xfff7ed,
    emissive: 0xfdba74,
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0.88,
    fog: false
  });
  {
    const rng = seededRandom(1337);
    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group();
      const puffs = 4 + Math.floor(rng() * 4);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(cloudPuffGeo, cloudMat);
        const sx = 3.8 + rng() * 4.4;
        const sy = 2.0 + rng() * 1.9;
        const sz = 2.6 + rng() * 2.4;
        m.scale.set(sx, sy, sz);
        m.position.set((p - (puffs - 1) * 0.5) * 3.2, (rng() - 0.35) * 1.3, (rng() - 0.5) * 1.6);
        grp.add(m);
      }
      const x = -95 + rng() * 190;
      const y = 16 + rng() * 22;
      const z = -50 - rng() * 68;
      grp.position.set(x, y, z);
      skyGroup.add(grp);
      clouds3D.push({ group: grp, speed: 0.7 + rng() * 1.3 });
    }
  }

  // Circling 3D Seagulls
  const gulls3D = [];
  const gullBodyMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc, fog: false });
  const gullTipMat = new THREE.MeshLambertMaterial({ color: 0x334155, fog: false });
  const gullBeakMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b, fog: false });
  {
    const bodyGeo = new THREE.ConeGeometry(0.14, 0.75, 6);
    bodyGeo.rotateX(Math.PI * 0.5);
    const wingInnerGeo = new THREE.BoxGeometry(0.65, 0.04, 0.24);
    const wingTipGeo = new THREE.BoxGeometry(0.45, 0.035, 0.16);
    const beakGeo = new THREE.ConeGeometry(0.05, 0.22, 5);
    beakGeo.rotateX(Math.PI * 0.5);

    const rng = seededRandom(9001);
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, gullBodyMat);
      g.add(body);
      const beak = new THREE.Mesh(beakGeo, gullBeakMat);
      beak.position.set(0, 0, 0.44);
      g.add(beak);

      const leftWingPivot = new THREE.Group();
      leftWingPivot.position.set(-0.08, 0.04, 0.02);
      const lwIn = new THREE.Mesh(wingInnerGeo, gullBodyMat);
      lwIn.position.x = -0.32;
      const lwTip = new THREE.Mesh(wingTipGeo, gullTipMat);
      lwTip.position.set(-0.82, -0.02, -0.04);
      lwTip.rotation.z = -0.18;
      leftWingPivot.add(lwIn, lwTip);

      const rightWingPivot = new THREE.Group();
      rightWingPivot.position.set(0.08, 0.04, 0.02);
      const rwIn = new THREE.Mesh(wingInnerGeo, gullBodyMat);
      rwIn.position.x = 0.32;
      const rwTip = new THREE.Mesh(wingTipGeo, gullTipMat);
      rwTip.position.set(0.82, -0.02, -0.04);
      rwTip.rotation.z = 0.18;
      rightWingPivot.add(rwIn, rwTip);

      g.add(leftWingPivot, rightWingPivot);
      const sc = 0.85 + rng() * 0.45;
      g.scale.setScalar(sc);
      skyGroup.add(g);

      gulls3D.push({
        group: g,
        leftWing: leftWingPivot,
        rightWing: rightWingPivot,
        radiusX: 11 + rng() * 14,
        radiusZ: 7 + rng() * 10,
        centerX: (rng() - 0.5) * 8,
        centerZ: -10 - rng() * 14,
        baseY: 7.5 + rng() * 7.5,
        angle: rng() * Math.PI * 2,
        speed: (0.22 + rng() * 0.18) * (rng() < 0.5 ? 1 : -1),
        flapPhase: rng() * Math.PI * 2
      });
    }
  }

  // =========================================================================
  // ANIMATED 3D OCEAN SURFACE MESH
  // =========================================================================
  const oceanSegX = 64;
  const oceanSegZ = 44;
  const oceanGeo = new THREE.PlaneGeometry(240, 170, oceanSegX, oceanSegZ);
  oceanGeo.rotateX(-Math.PI * 0.5);
  const oceanPosAttr = oceanGeo.attributes.position;
  const oceanOrigX = new Float32Array(oceanPosAttr.count);
  const oceanOrigZ = new Float32Array(oceanPosAttr.count);
  const oceanVertColors = new Float32Array(oceanPosAttr.count * 3);
  for (let i = 0; i < oceanPosAttr.count; i++) {
    oceanOrigX[i] = oceanPosAttr.getX(i);
    oceanOrigZ[i] = oceanPosAttr.getZ(i);
    oceanVertColors[i * 3] = 0.1;
    oceanVertColors[i * 3 + 1] = 0.65;
    oceanVertColors[i * 3 + 2] = 0.85;
  }
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanVertColors, 3));

  const oceanMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    roughness: 0.16,
    metalness: 0.24,
    side: THREE.DoubleSide
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, 0, -18);
  oceanMesh.renderOrder = 2;
  scene.add(oceanMesh);

  let oceanNormalFrame = 0;
  function updateOceanSurface(time, nightFactor) {
    const pos = oceanGeo.attributes.position;
    const col = oceanGeo.attributes.color;
    const baseR = srgbToLinear(lerp(0.03, 0.02, nightFactor));
    const baseG = srgbToLinear(lerp(0.42, 0.14, nightFactor));
    const baseB = srgbToLinear(lerp(0.64, 0.34, nightFactor));
    const crestR = srgbToLinear(lerp(0.32, 0.18, nightFactor));
    const crestG = srgbToLinear(lerp(0.84, 0.44, nightFactor));
    const crestB = srgbToLinear(lerp(0.95, 0.68, nightFactor));

    for (let i = 0; i < pos.count; i++) {
      const ox = oceanOrigX[i];
      const oz = oceanOrigZ[i];
      const y = waveHeightAt(ox, oz - 18, time);
      pos.setY(i, y);
      const foam = clamp((y + 0.18) / 0.72, 0, 1);
      const f2 = foam * foam;
      col.setXYZ(
        i,
        lerp(baseR, crestR, f2),
        lerp(baseG, crestG, f2),
        lerp(baseB, crestB, f2)
      );
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    oceanNormalFrame = (oceanNormalFrame + 1) % 2;
    if (oceanNormalFrame === 0) oceanGeo.computeVertexNormals();
  }

  // =========================================================================
  // 3D WOODEN FISHING BOAT, CABIN, ANGLER, LANTERN & BENDING FISHING ROD
  // =========================================================================
  const boatGroup = new THREE.Group();
  scene.add(boatGroup);

  const boatHullMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1d, roughness: 0.72, metalness: 0.05 });
  const boatDeckMat = new THREE.MeshStandardMaterial({ color: 0x9c5a2c, roughness: 0.78, metalness: 0.04 });
  const boatTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.12 });
  const boatWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5, metalness: 0.05 });
  const boatCabinMat = new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.55, metalness: 0.15 });
  const boatWindowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.3
  });

  // Sculpted wooden hull (extruded boat profile rotated horizontal)
  {
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-2.7, -1.15);
    hullShape.lineTo(1.5, -1.15);
    hullShape.quadraticCurveTo(2.9, -0.95, 3.45, 0);
    hullShape.quadraticCurveTo(2.9, 0.95, 1.5, 1.15);
    hullShape.lineTo(-2.7, 1.15);
    hullShape.quadraticCurveTo(-3.05, 0.9, -3.05, 0);
    hullShape.quadraticCurveTo(-3.05, -0.9, -2.7, -1.15);

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.12,
      bevelSegments: 2
    });
    hullGeo.rotateX(Math.PI * 0.5);
    const hullMesh = new THREE.Mesh(hullGeo, boatHullMat);
    hullMesh.position.y = 0.62;
    boatGroup.add(hullMesh);

    // Gunwale amber rail along top edge
    const trimGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.05,
      bevelSegments: 1
    });
    trimGeo.rotateX(Math.PI * 0.5);
    const trimMesh = new THREE.Mesh(trimGeo, boatTrimMat);
    trimMesh.position.y = 0.86;
    trimMesh.scale.set(1.02, 1, 1.03);
    boatGroup.add(trimMesh);

    // White hull accent stripe along upper hull side
    const stripeGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.1,
      bevelEnabled: false
    });
    stripeGeo.rotateX(Math.PI * 0.5);
    const stripeMesh = new THREE.Mesh(stripeGeo, boatWhiteMat);
    stripeMesh.position.y = 0.52;
    stripeMesh.scale.set(1.045, 1, 1.055);
    boatGroup.add(stripeMesh);

    // Wooden deck floor recessed inside gunwale
    const deckGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.08, bevelEnabled: false });
    deckGeo.rotateX(Math.PI * 0.5);
    const deckMesh = new THREE.Mesh(deckGeo, boatDeckMat);
    deckMesh.position.y = 0.88;
    deckMesh.scale.set(0.92, 1, 0.88);
    boatGroup.add(deckMesh);

    // Wooden seat bench
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 1.95), boatDeckMat);
    bench.position.set(1.0, 0.84, 0);
    boatGroup.add(bench);

    // Stern cabin / wheelhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 1.65), boatCabinMat);
    cabin.position.set(-1.35, 1.25, 0);
    boatGroup.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 1.88), boatWhiteMat);
    roof.position.set(-1.32, 1.96, 0);
    boatGroup.add(roof);

    // Cabin windows (front, sides)
    const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 1.12), boatWindowMat);
    winFront.position.set(-0.46, 1.42, 0);
    boatGroup.add(winFront);
    const winSide1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.08), boatWindowMat);
    winSide1.position.set(-1.35, 1.42, 0.82);
    const winSide2 = winSide1.clone();
    winSide2.position.z = -0.82;
    boatGroup.add(winSide1, winSide2);

    // Life preserver ring on cabin side
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.09, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
    );
    ring.position.set(-1.55, 0.92, 0.89);
    boatGroup.add(ring);
  }

  // Hanging Boat Lantern + Warm PointLight
  const lanternPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 1.7, 6),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 })
  );
  lanternPost.position.set(-2.45, 1.55, 0.52);
  boatGroup.add(lanternPost);

  const lanternArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 })
  );
  lanternArm.position.set(-2.62, 2.36, 0.52);
  boatGroup.add(lanternArm);

  const lanternBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lanternBulbMat);
  lanternBulb.position.set(-2.78, 2.18, 0.52);
  boatGroup.add(lanternBulb);

  const lanternHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: TEX_GLOW_SOFT,
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  lanternHalo.position.copy(lanternBulb.position);
  lanternHalo.scale.set(2.4, 2.4, 1);
  boatGroup.add(lanternHalo);

  const lanternLight = new THREE.PointLight(0xfbbf24, 0.6, 18, 1.6);
  lanternLight.position.set(-2.78, 2.18, 0.8);
  boatGroup.add(lanternLight);

  // Stylized 3D Angler
  const anglerGroup = new THREE.Group();
  anglerGroup.position.set(1.05, 0.88, 0);
  boatGroup.add(anglerGroup);
  {
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.6 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.88, 10), jacketMat);
    torso.position.y = 0.46;
    anglerGroup.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), skinMat);
    head.position.set(0.04, 1.12, 0);
    anglerGroup.add(head);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.06, 14), hatMat);
    hatBrim.position.set(0.04, 1.32, 0);
    hatBrim.rotation.z = -0.06;
    anglerGroup.add(hatBrim);

    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.24, 12), hatMat);
    hatCrown.position.set(0.05, 1.44, 0);
    hatCrown.rotation.z = -0.06;
    anglerGroup.add(hatCrown);

    // Arms reaching toward fishing rod grip
    const armGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.65, 8);
    armGeo.rotateZ(-Math.PI * 0.42);
    const armL = new THREE.Mesh(armGeo, jacketMat);
    armL.position.set(0.35, 0.64, -0.2);
    armL.rotation.y = 0.28;
    const armR = new THREE.Mesh(armGeo, jacketMat);
    armR.position.set(0.35, 0.64, 0.2);
    armR.rotation.y = -0.28;
    anglerGroup.add(armL, armR);
  }

  // Bending 3D Fishing Rod (articulated 10-segment tapered rod updated dynamically)
  const ROD_SEGMENTS = 10;
  const rodSegments = [];
  const rodGroup = new THREE.Group();
  rodGroup.position.set(1.66, 1.48, 0);
  boatGroup.add(rodGroup);
  {
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.45 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.55, 8), gripMat);
    grip.rotation.z = -0.9;
    rodGroup.add(grip);

    const reel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 })
    );
    reel.rotation.x = Math.PI * 0.5;
    reel.position.set(0.22, 0.14, 0.08);
    rodGroup.add(reel);

    for (let i = 0; i < ROD_SEGMENTS; i++) {
      const t0 = i / ROD_SEGMENTS;
      const t1 = (i + 1) / ROD_SEGMENTS;
      const r0 = lerp(0.042, 0.012, t0);
      const r1 = lerp(0.042, 0.012, t1);
      const segGeo = new THREE.CylinderGeometry(r1, r0, 1, 6);
      segGeo.translate(0, 0.5, 0); // pivot at bottom
      const mesh = new THREE.Mesh(segGeo, rodMat);
      rodGroup.add(mesh);
      rodSegments.push(mesh);
    }
  }

  const _rodTipLocal = new THREE.Vector3(3.1, 2.5, 0);
  const _rodTipWorld = new THREE.Vector3();
  const _rodP0 = new THREE.Vector3(0, 0, 0);
  const _rodP1 = new THREE.Vector3();
  const _rodP2 = new THREE.Vector3();
  const _rodA = new THREE.Vector3();
  const _rodB = new THREE.Vector3();
  const _rodDir = new THREE.Vector3();
  const _upVec = new THREE.Vector3(0, 1, 0);

  function updateFishingRod3D() {
    let tipX = 3.15;
    let tipY = 2.45;
    let ctrlX = 1.65;
    let ctrlY = 1.95;

    if (game.state === STATE.CHARGING) {
      tipX = 3.15 - game.castPower * 2.2;
      tipY = 2.45 + game.castPower * 0.75;
      ctrlX = 1.3 - game.castPower * 0.9;
      ctrlY = 2.1 + game.castPower * 0.35;
    } else if (game.state === STATE.REELING) {
      const vib = Math.sin(game.time * 32) * 0.16;
      const pull = game.reel.inZone ? 0.65 : 1.15;
      tipX = 3.5 + vib;
      tipY = 1.35 - pull * 0.55 + vib;
      ctrlX = 2.2;
      ctrlY = 2.25;
    } else if (game.state === STATE.SINKING || game.state === STATE.ASCENDING) {
      tipX = 3.3;
      tipY = 2.05;
      ctrlX = 1.85;
      ctrlY = 2.05;
    }

    _rodP1.set(ctrlX, ctrlY, 0);
    _rodP2.set(tipX, tipY, 0);
    _rodTipLocal.copy(_rodP2);

    for (let i = 0; i < ROD_SEGMENTS; i++) {
      const t0 = i / ROD_SEGMENTS;
      const t1 = (i + 1) / ROD_SEGMENTS;
      const it0 = 1 - t0;
      const it1 = 1 - t1;

      _rodA.set(
        2 * it0 * t0 * _rodP1.x + t0 * t0 * _rodP2.x,
        2 * it0 * t0 * _rodP1.y + t0 * t0 * _rodP2.y,
        0
      );
      _rodB.set(
        2 * it1 * t1 * _rodP1.x + t1 * t1 * _rodP2.x,
        2 * it1 * t1 * _rodP1.y + t1 * t1 * _rodP2.y,
        0
      );
      _rodDir.subVectors(_rodB, _rodA);
      const len = _rodDir.length();
      const seg = rodSegments[i];
      seg.position.copy(_rodA);
      seg.scale.set(1, len + 0.02, 1);
      if (len > 0.0001) {
        _rodDir.divideScalar(len);
        seg.quaternion.setFromUnitVectors(_upVec, _rodDir);
      }
    }
  }

  function getRodTipWorldPos3D() {
    boatGroup.updateMatrixWorld(true);
    _rodTipWorld.copy(_rodTipLocal);
    rodGroup.localToWorld(_rodTipWorld);
    return _rodTipWorld;
  }

  // =========================================================================
  // 3D FISHING LINE, BOBBER & GLOWING LURE / HOOK
  // =========================================================================
  const LINE_PTS = 20;
  const linePositions = new Float32Array(LINE_PTS * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xe2f4ff,
    transparent: true,
    opacity: 0.82
  });
  const fishingLine3D = new THREE.Line(lineGeo, lineMat);
  fishingLine3D.frustumCulled = false;
  scene.add(fishingLine3D);

  // 3D Bobber (Idle & Casting)
  const bobberGroup = new THREE.Group();
  {
    const topHalf = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 })
    );
    const botHalf = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
    );
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6),
      new THREE.MeshStandardMaterial({ color: 0xfef08a })
    );
    pin.position.y = 0.26;
    bobberGroup.add(topHalf, botHalf, pin);
  }
  scene.add(bobberGroup);

  // 3D Underwater Lure & J-Hook
  const lureGroup = new THREE.Group();
  const lureCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.4,
    roughness: 0.15,
    metalness: 0.35
  });
  const lureHaloMat = new THREE.SpriteMaterial({
    map: TEX_GLOW_SOFT,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const lureHalo = new THREE.Sprite(lureHaloMat);
  lureHalo.scale.set(2.4, 2.4, 1);

  const zapSparksGroup = new THREE.Group();
  {
    const hookMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.85, roughness: 0.18 });
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 8), hookMat);
    shank.position.y = 0.12;
    const bend = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 14, Math.PI * 1.15), hookMat);
    bend.position.set(-0.24, -0.2, 0);
    bend.rotation.z = Math.PI;
    const barb = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 6), hookMat);
    barb.position.set(-0.46, -0.06, 0);
    barb.rotation.z = -0.35;

    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lureCrystalMat);
    crystal.position.y = 0.22;

    lureGroup.add(shank, bend, barb, crystal, lureHalo);

    // Zap spark rings (shown briefly when hit by jellyfish)
    const zapMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, wireframe: true });
    const zapRing = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 0), zapMat);
    zapSparksGroup.add(zapRing);
    zapSparksGroup.visible = false;
    lureGroup.add(zapSparksGroup);
  }
  lureGroup.visible = false;
  scene.add(lureGroup);

  // =========================================================================
  // 3D UNDERWATER ENVIRONMENT (Sunbeams, Reef Walls, Corals, Trench, Vents)
  // =========================================================================
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // 1. Volumetric 3D Sunbeam Light Shafts (soft vertical-fade additive planes)
  const sunbeamGroup = new THREE.Group();
  const sunbeamTex = (() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const cx = c.getContext('2d');
    const vg = cx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0.0, 'rgba(186, 240, 255, 0.0)');
    vg.addColorStop(0.12, 'rgba(186, 240, 255, 0.95)');
    vg.addColorStop(0.55, 'rgba(125, 211, 252, 0.35)');
    vg.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    cx.fillStyle = vg;
    cx.fillRect(0, 0, 64, 256);
    cx.globalCompositeOperation = 'destination-in';
    const hg = cx.createLinearGradient(0, 0, 64, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.5, 'rgba(255,255,255,1)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = hg;
    cx.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  })();
  const sunbeamMat = new THREE.MeshBasicMaterial({
    map: sunbeamTex,
    color: 0xcffafe,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const sunbeams = [];
  {
    const beamGeo = new THREE.PlaneGeometry(11.5, 130);
    beamGeo.translate(0, -65, 0);
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(beamGeo, sunbeamMat);
      const bx = -28 + i * 6.2;
      const bz = -5 - (i % 3) * 4.8;
      mesh.position.set(bx, -0.5, bz);
      mesh.rotation.z = -0.26 + (i % 3) * 0.04;
      sunbeamGroup.add(mesh);
      sunbeams.push({ mesh, baseX: bx, phase: i * 0.95 });
    }
  }
  envGroup.add(sunbeamGroup);

  // 2. Depth Zone Scenery (Side Cliffs, Corals, Kelp, Glowing Crystals, Magma Vents)
  const kelpFronds = [];
  const ventGlowMeshes = [];
  const bgSchools = [];

  function buildUnderwaterScenery() {
    const rng = seededRandom(2026);
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const spireGeo = new THREE.ConeGeometry(1, 2.8, 7);
    const coralBranchGeo = new THREE.CylinderGeometry(0.08, 0.22, 1.8, 6);
    const kelpGeo = new THREE.PlaneGeometry(0.55, 4.2, 1, 5);
    kelpGeo.translate(0, 2.1, 0);

    const reefRockMat = new THREE.MeshStandardMaterial({ color: 0x3b6e84, roughness: 0.9, flatShading: true });
    const twilightRockMat = new THREE.MeshStandardMaterial({ color: 0x1b335c, roughness: 0.88, flatShading: true });
    const trenchRockMat = new THREE.MeshStandardMaterial({ color: 0x11152c, roughness: 0.85, flatShading: true });
    const ventRockMat = new THREE.MeshStandardMaterial({ color: 0x1d131a, roughness: 0.92, flatShading: true });

    const coralMats = [
      new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0x9f1239, emissiveIntensity: 0.18, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0x9a3412, emissiveIntensity: 0.2, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0f766e, emissiveIntensity: 0.22, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.2, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x6b21a8, emissiveIntensity: 0.24, roughness: 0.5 })
    ];
    const kelpMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.7,
      side: THREE.DoubleSide
    });
    const crystalCyanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.25,
      roughness: 0.2
    });
    const crystalVioletMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 1.25,
      roughness: 0.2
    });
    const magmaMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 1.9,
      roughness: 0.3
    });

    // Place scenic rocky walls & zone props along left & right edges + deep background
    for (let d = 24; d <= 905; d += 19) {
      const y = -d * UNITS_PER_METER;
      const zoneId = getZoneForDepth(d).id;
      const mat =
        zoneId === 0 ? reefRockMat :
        zoneId === 1 ? twilightRockMat :
        zoneId === 2 ? trenchRockMat : ventRockMat;

      for (const side of [-1, 1]) {
        const rock = new THREE.Mesh(rockGeo, mat);
        const rx = side * (19.0 + rng() * 5.0);
        const rz = -4.0 - rng() * 11.0;
        const sx = 3.2 + rng() * 4.2;
        const sy = 3.8 + rng() * 5.2;
        const sz = 3.0 + rng() * 3.8;
        rock.position.set(rx, y + (rng() - 0.5) * 4, rz);
        rock.scale.set(sx, sy, sz);
        rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
        envGroup.add(rock);

        // Zone-specific landmarks
        if (zoneId === 0 && rng() < 0.85) {
          // Colorful coral clusters on sunlit reef ledges
          const coralGrp = new THREE.Group();
          coralGrp.position.set(rx - side * (sx * 0.6), rock.position.y + sy * 0.35, rz + 1.2);
          const cMat = coralMats[Math.floor(rng() * coralMats.length)];
          const branches = 3 + Math.floor(rng() * 3);
          for (let b = 0; b < branches; b++) {
            const br = new THREE.Mesh(coralBranchGeo, cMat);
            br.scale.setScalar(0.75 + rng() * 0.8);
            br.rotation.set((rng() - 0.5) * 0.8, rng() * 3, -side * (0.25 + rng() * 0.7));
            br.position.set((rng() - 0.5) * 1.1, rng() * 0.6, (rng() - 0.5) * 0.8);
            coralGrp.add(br);
          }
          envGroup.add(coralGrp);

          // Swaying kelp
          if (rng() < 0.55) {
            const kelp = new THREE.Mesh(kelpGeo, kelpMat);
            kelp.position.set(rx - side * (sx * 0.45), rock.position.y + sy * 0.2, rz + 0.5);
            kelp.scale.set(1, 0.8 + rng() * 0.9, 1);
            envGroup.add(kelp);
            kelpFronds.push({ mesh: kelp, phase: rng() * Math.PI * 2 });
          }
        } else if (zoneId === 1 && rng() < 0.65) {
          // Twilight glowing anemone bulbs
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.55 + rng() * 0.45, 8, 6),
            rng() < 0.5 ? crystalCyanMat : crystalVioletMat
          );
          bulb.position.set(rx - side * (sx * 0.55), rock.position.y + 0.8, rz + 1.0);
          envGroup.add(bulb);
        } else if (zoneId === 2 && rng() < 0.75) {
          // Midnight Trench glowing crystal spires
          const crys = new THREE.Mesh(spireGeo, rng() < 0.55 ? crystalCyanMat : crystalVioletMat);
          crys.scale.set(0.42, 1.0 + rng() * 1.2, 0.42);
          crys.position.set(rx - side * (sx * 0.52), rock.position.y + 0.4, rz + 1.1);
          crys.rotation.z = -side * (0.35 + rng() * 0.5);
          envGroup.add(crys);
        } else if (zoneId === 3 && rng() < 0.82) {
          // Abyssal Vent volcanic chimneys with glowing magma rims
          const chimney = new THREE.Mesh(spireGeo, ventRockMat);
          chimney.scale.set(1.6, 2.2 + rng() * 1.6, 1.6);
          chimney.position.set(rx - side * 2.2, rock.position.y - 1.0, rz + 1.4);
          envGroup.add(chimney);

          const lavaCore = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 6), magmaMat);
          lavaCore.position.set(chimney.position.x, chimney.position.y + chimney.scale.y * 1.15, chimney.position.z);
          envGroup.add(lavaCore);
          ventGlowMeshes.push({ mesh: lavaCore, phase: rng() * Math.PI * 2 });
        }
      }

      // Background silhouetted pillars for 3D depth parallax
      if (rng() < 0.62) {
        const bgRock = new THREE.Mesh(rockGeo, mat);
        bgRock.position.set((rng() - 0.5) * 34, y, -19 - rng() * 14);
        bgRock.scale.set(4.5 + rng() * 5, 5.5 + rng() * 6, 3.5 + rng() * 3);
        bgRock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
        envGroup.add(bgRock);
      }
    }

    // Abyssal Sea Floor & Central Hydrothermal Mega-Vents around 905–925m
    const floorY = -918 * UNITS_PER_METER;
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 80, 18, 12),
      ventRockMat
    );
    floorMesh.rotation.x = -Math.PI * 0.5;
    floorMesh.position.set(0, floorY, -10);
    envGroup.add(floorMesh);

    for (let i = -2; i <= 2; i++) {
      const vx = i * 7.5 + (rng() - 0.5) * 2.5;
      const vz = -5 - Math.abs(i) * 2.2;
      const vh = 5.5 + (2 - Math.abs(i)) * 2.4;
      const vent = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 2.6, vh, 8),
        ventRockMat
      );
      vent.position.set(vx, floorY + vh * 0.5, vz);
      envGroup.add(vent);

      const crater = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), magmaMat);
      crater.position.set(vx, floorY + vh + 0.15, vz);
      envGroup.add(crater);
      ventGlowMeshes.push({ mesh: crater, phase: i * 1.3 });
    }

    // Scenic distant background fish silhouettes in Sunlit Reef & Twilight Zone
    const bgFishGeo = new THREE.ConeGeometry(0.32, 1.35, 5);
    bgFishGeo.rotateZ(-Math.PI * 0.5);
    const bgFishMat = new THREE.MeshBasicMaterial({
      color: 0x093556,
      transparent: true,
      opacity: 0.42
    });
    for (let s = 0; s < 5; s++) {
      const school = new THREE.Group();
      const count = 5 + Math.floor(rng() * 4);
      for (let j = 0; j < count; j++) {
        const bf = new THREE.Mesh(bgFishGeo, bgFishMat);
        bf.position.set((rng() - 0.5) * 4.5, (rng() - 0.5) * 2.2, (rng() - 0.5) * 2.0);
        bf.scale.setScalar(0.75 + rng() * 0.55);
        school.add(bf);
      }
      const dir = rng() < 0.5 ? 1 : -1;
      if (dir < 0) school.rotation.y = Math.PI;
      school.position.set((rng() - 0.5) * 32, -(28 + s * 58) * UNITS_PER_METER, -12 - rng() * 9);
      envGroup.add(school);
      bgSchools.push({ group: school, dir, speed: 1.6 + rng() * 1.4 });
    }
  }
  buildUnderwaterScenery();

  // 3. Ambient Floating 3D Underwater Plankton / Bioluminescent Motes
  const MOTE_COUNT = 160;
  const motePositions = new Float32Array(MOTE_COUNT * 3);
  const moteRelOffsets = [];
  {
    const rng = seededRandom(777);
    for (let i = 0; i < MOTE_COUNT; i++) {
      const ox = (rng() - 0.5) * 42;
      const oy = (rng() - 0.5) * 32;
      const oz = -14 + rng() * 24;
      moteRelOffsets.push({
        x: ox,
        y: oy,
        z: oz,
        speedY: 0.55 + rng() * 1.15,
        phase: rng() * Math.PI * 2
      });
      motePositions[i * 3] = ox;
      motePositions[i * 3 + 1] = oy - 20;
      motePositions[i * 3 + 2] = oz;
    }
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.45,
    map: TEX_GLOW_SOFT,
    color: 0xbaf0ff,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.frustumCulled = false;
  scene.add(motePoints);

  // =========================================================================
  // PROCEDURAL 3D FISH BUILDER (All 20 Species with Cached Textures & Materials)
  // =========================================================================
  const speciesMaterialsCache = new Map();

  function createFishBodyTexture(species) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const cx = c.getContext('2d');
    const p = species.palette;

    // Base body to belly vertical gradient
    const g = cx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, p.body);
    g.addColorStop(0.58, p.body);
    g.addColorStop(1, p.belly);
    cx.fillStyle = g;
    cx.fillRect(0, 0, 256, 128);

    // Subtle scale shimmer lines
    cx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let y = 16; y < 112; y += 22) {
      for (let x = 12; x < 248; x += 24) {
        cx.beginPath();
        cx.arc(x + ((y / 22) % 2) * 12, y, 8, 0, Math.PI);
        cx.fill();
      }
    }

    if (species.pattern === 'bands') {
      cx.fillStyle = p.accent;
      cx.fillRect(46, 0, 24, 128);
      cx.fillRect(114, 0, 28, 128);
      cx.fillRect(184, 0, 22, 128);
      cx.fillStyle = '#0f172a';
      cx.fillRect(44, 0, 3, 128);
      cx.fillRect(70, 0, 3, 128);
      cx.fillRect(112, 0, 3, 128);
      cx.fillRect(142, 0, 3, 128);
    } else if (species.pattern === 'stripes') {
      cx.strokeStyle = p.accent;
      cx.lineWidth = 7;
      cx.globalAlpha = 0.65;
      for (let x = 24; x < 236; x += 28) {
        cx.beginPath();
        cx.moveTo(x, 0);
        cx.lineTo(x - 14, 72);
        cx.stroke();
      }
      cx.globalAlpha = 1;
    } else if (species.pattern === 'spots' || species.pattern === 'stars') {
      cx.fillStyle = p.accent;
      for (let i = 0; i < 16; i++) {
        const sx = 22 + (i * 47) % 212;
        const sy = 20 + ((i * 31) % 86);
        cx.beginPath();
        cx.arc(sx, sy, species.pattern === 'stars' ? 5.2 : 4.5, 0, Math.PI * 2);
        cx.fill();
      }
    } else if (species.pattern === 'glowdots') {
      cx.fillStyle = p.accent;
      for (let i = 0; i < 9; i++) {
        cx.beginPath();
        cx.arc(28 + i * 25, 86, 5.2, 0, Math.PI * 2);
        cx.fill();
      }
    } else if (species.pattern === 'swoosh') {
      cx.strokeStyle = p.accent;
      cx.lineWidth = 14;
      cx.globalAlpha = 0.55;
      cx.beginPath();
      cx.moveTo(20, 56);
      cx.quadraticCurveTo(128, 22, 230, 52);
      cx.stroke();
      cx.globalAlpha = 1;
    } else if (species.pattern === 'spiral') {
      cx.strokeStyle = p.accent;
      cx.lineWidth = 5;
      for (let x = 16; x < 256; x += 24) {
        cx.beginPath();
        cx.moveTo(x, 0);
        cx.lineTo(x + 12, 128);
        cx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function getSpeciesMaterials(species) {
    if (speciesMaterialsCache.has(species.id)) return speciesMaterialsCache.get(species.id);
    const p = species.palette;
    const bodyTex = createFishBodyTexture(species);
    const isMetallic = species.shape === 'hatchet';
    const isTranslucent = species.shape === 'dumbo';

    const bodyMat = new THREE.MeshStandardMaterial({
      map: bodyTex,
      roughness: isMetallic ? 0.18 : 0.36,
      metalness: isMetallic ? 0.78 : 0.14,
      emissive: p.glow ? new THREE.Color(p.glow) : new THREE.Color(0x000000),
      emissiveIntensity: p.glow ? (species.zone >= 2 ? 0.36 : 0.18) : 0,
      transparent: isTranslucent,
      opacity: isTranslucent ? 0.86 : 1.0
    });

    const finMat = new THREE.MeshStandardMaterial({
      color: p.fin,
      roughness: 0.35,
      metalness: 0.1,
      emissive: p.glow ? new THREE.Color(p.glow) : new THREE.Color(0x000000),
      emissiveIntensity: p.glow ? 0.32 : 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: p.accent,
      emissive: p.glow ? new THREE.Color(p.glow) : new THREE.Color(p.accent),
      emissiveIntensity: p.glow ? 1.35 : 0.25,
      roughness: 0.25
    });

    const bundle = { bodyMat, finMat, accentMat };
    speciesMaterialsCache.set(species.id, bundle);
    return bundle;
  }

  // Shared micro geometries for eyes/fins/teeth
  const GEO_SPHERE = new THREE.SphereGeometry(1, 16, 12);
  const GEO_SPHERE_LOW = new THREE.SphereGeometry(1, 10, 8);
  const GEO_CONE = new THREE.ConeGeometry(1, 1, 8);
  const GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
  const MAT_EYE_WHITE = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12 });
  const MAT_EYE_PUPIL = new THREE.MeshStandardMaterial({ color: 0x050811, roughness: 0.1 });
  const MAT_TOOTH = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });

  function add3DFishEyes(parent, x, y, zOffset, radius, glowColor) {
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(GEO_SPHERE_LOW, MAT_EYE_WHITE);
      eye.scale.setScalar(radius);
      eye.position.set(x, y, side * zOffset);
      parent.add(eye);

      const pupil = new THREE.Mesh(GEO_SPHERE_LOW, MAT_EYE_PUPIL);
      pupil.scale.setScalar(radius * 0.56);
      pupil.position.set(x + radius * 0.32, y, side * (zOffset + radius * 0.62));
      parent.add(pupil);

      if (glowColor) {
        const ring = new THREE.Mesh(
          GEO_SPHERE_LOW,
          new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.35 })
        );
        ring.scale.setScalar(radius * 1.25);
        ring.position.set(x, y, side * zOffset);
        parent.add(ring);
      }
    }
  }

  function makeTriFinGeo(pts2D) {
    const sh = new THREE.Shape();
    sh.moveTo(pts2D[0][0], pts2D[0][1]);
    for (let i = 1; i < pts2D.length; i++) sh.lineTo(pts2D[i][0], pts2D[i][1]);
    sh.closePath();
    return new THREE.ShapeGeometry(sh);
  }

  const FIN_TAIL_FORKED = makeTriFinGeo([[0, 0], [-0.95, 0.72], [-0.42, 0], [-0.95, -0.72]]);
  const FIN_TAIL_ROUND = makeTriFinGeo([[0, 0.14], [-0.82, 0.58], [-0.95, 0], [-0.82, -0.58], [0, -0.14]]);
  const FIN_TAIL_SHARK = makeTriFinGeo([[0, 0.12], [-1.1, 0.92], [-0.45, 0], [-0.72, -0.48], [0, -0.1]]);
  const FIN_DORSAL_STD = makeTriFinGeo([[0.42, 0], [-0.15, 0.65], [-0.65, 0]]);
  const FIN_DORSAL_SHARK = makeTriFinGeo([[0.32, 0], [-0.12, 0.95], [-0.45, 0]]);
  const FIN_DORSAL_MAHI = makeTriFinGeo([[0.82, 0], [0.25, 0.62], [-0.85, 0.28], [-0.78, 0]]);
  const FIN_VENTRAL = makeTriFinGeo([[0.18, 0], [-0.28, -0.42], [-0.52, 0]]);
  const FIN_PECTORAL = makeTriFinGeo([[0.12, 0], [-0.45, 0.14], [-0.52, -0.22]]);

  function build3DFishMesh(species) {
    const root = new THREE.Group();
    const { bodyMat, finMat, accentMat } = getSpeciesMaterials(species);
    const s = species.size * 0.052; // ~1.04 .. 2.6 WU radius scale
    const anim = {
      type: species.shape,
      tail: null,
      pecL: null,
      pecR: null,
      wingL: null,
      wingR: null,
      segments: [],
      tentacles: [],
      bulb: null,
      aura: null
    };

    // Rarity glow aura behind Rare / Epic / Mythic species
    const rInfo = RARITY_INFO[species.rarity];
    if (rInfo.glow >= 0.55) {
      const aura = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TEX_GLOW_SOFT,
          color: rInfo.color,
          transparent: true,
          opacity: rInfo.glow * 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      aura.scale.set(s * 3.8, s * 2.8, 1);
      aura.position.z = -0.35;
      root.add(aura);
      anim.aura = aura;
    }

    const shape = species.shape;

    if (shape === 'ray') {
      // Velvet Manta Ray with articulated flapping wings
      const core = new THREE.Mesh(GEO_SPHERE, bodyMat);
      core.scale.set(s * 1.15, s * 0.28, s * 0.58);
      root.add(core);

      const wingGeo = makeTriFinGeo([[0.85, 0], [-0.15, 1.45], [-0.72, 0.25], [-0.65, 0]]);
      const wingL = new THREE.Group();
      const wMeshL = new THREE.Mesh(wingGeo, bodyMat);
      wMeshL.rotation.x = -Math.PI * 0.5;
      wMeshL.scale.setScalar(s);
      wingL.add(wMeshL);
      const edgeL = new THREE.Mesh(new THREE.BoxGeometry(s * 0.9, s * 0.06, s * 0.14), accentMat);
      edgeL.position.set(-s * 0.05, 0.05, -s * 0.72);
      edgeL.rotation.y = 0.45;
      wingL.add(edgeL);
      root.add(wingL);

      const wingR = new THREE.Group();
      const wMeshR = new THREE.Mesh(wingGeo, bodyMat);
      wMeshR.rotation.x = Math.PI * 0.5;
      wMeshR.scale.setScalar(s);
      wingR.add(wMeshR);
      const edgeR = new THREE.Mesh(new THREE.BoxGeometry(s * 0.9, s * 0.06, s * 0.14), accentMat);
      edgeR.position.set(-s * 0.05, 0.05, s * 0.72);
      edgeR.rotation.y = -0.45;
      wingR.add(edgeR);
      root.add(wingR);

      // Forward cephalic horn lobes
      for (const side of [-1, 1]) {
        const lobe = new THREE.Mesh(GEO_CONE, finMat);
        lobe.scale.set(s * 0.14, s * 0.55, s * 0.14);
        lobe.rotation.z = -Math.PI * 0.5;
        lobe.position.set(s * 1.12, 0, side * s * 0.28);
        root.add(lobe);
      }

      // Whip tail
      const tailPivot = new THREE.Group();
      tailPivot.position.set(-s * 0.85, 0, 0);
      const whip = new THREE.Mesh(GEO_CONE, bodyMat);
      whip.scale.set(s * 0.07, s * 1.75, s * 0.07);
      whip.rotation.z = Math.PI * 0.5;
      whip.position.x = -s * 0.85;
      tailPivot.add(whip);
      root.add(tailPivot);

      add3DFishEyes(root, s * 0.65, s * 0.12, s * 0.36, s * 0.11, species.palette.glow);
      anim.wingL = wingL;
      anim.wingR = wingR;
      anim.tail = tailPivot;
      root.userData.anim = anim;
      return root;
    }

    if (shape === 'dumbo') {
      // Phantom Dumbo Octopus
      const dome = new THREE.Mesh(GEO_SPHERE, bodyMat);
      dome.scale.set(s * 0.72, s * 0.82, s * 0.72);
      dome.position.y = s * 0.15;
      root.add(dome);

      const skirt = new THREE.Mesh(GEO_CONE, bodyMat);
      skirt.scale.set(s * 0.78, s * 0.75, s * 0.78);
      skirt.position.y = -s * 0.28;
      root.add(skirt);

      const earL = new THREE.Group();
      earL.position.set(0, s * 0.35, -s * 0.55);
      const earMeshL = new THREE.Mesh(GEO_SPHERE_LOW, finMat);
      earMeshL.scale.set(s * 0.32, s * 0.12, s * 0.52);
      earMeshL.position.z = -s * 0.32;
      earL.add(earMeshL);

      const earR = new THREE.Group();
      earR.position.set(0, s * 0.35, s * 0.55);
      const earMeshR = new THREE.Mesh(GEO_SPHERE_LOW, finMat);
      earMeshR.scale.set(s * 0.32, s * 0.12, s * 0.52);
      earMeshR.position.z = s * 0.32;
      earR.add(earMeshR);

      root.add(earL, earR);

      // Glowing crown spots
      for (let i = 0; i < 4; i++) {
        const dot = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
        dot.scale.setScalar(s * 0.09);
        const a = (i / 4) * Math.PI * 2;
        dot.position.set(Math.cos(a) * s * 0.42, s * 0.55, Math.sin(a) * s * 0.42);
        root.add(dot);
      }

      add3DFishEyes(root, s * 0.52, s * 0.08, s * 0.34, s * 0.14, '#ffffff');
      anim.wingL = earL;
      anim.wingR = earR;
      root.userData.anim = anim;
      return root;
    }

    if (shape === 'squid') {
      // Vampire Neon Squid
      const mantle = new THREE.Mesh(GEO_CONE, bodyMat);
      mantle.scale.set(s * 0.54, s * 1.65, s * 0.46);
      mantle.rotation.z = -Math.PI * 0.5;
      mantle.position.x = s * 0.42;
      root.add(mantle);

      // Arrow fins on tip
      const fin = new THREE.Mesh(FIN_TAIL_FORKED, finMat);
      fin.scale.set(s * 0.85, s * 0.72, 1);
      fin.rotation.y = Math.PI;
      fin.position.set(s * 0.55, 0, 0);
      root.add(fin);

      // Glowing photophore dots along mantle
      for (let i = 0; i < 4; i++) {
        for (const side of [-1, 1]) {
          const ph = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
          ph.scale.setScalar(s * 0.065);
          ph.position.set(-s * 0.1 + i * s * 0.25, 0, side * s * (0.44 - i * 0.08));
          root.add(ph);
        }
      }

      // 6 trailing tentacles with glowing neon tips
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const tp = new THREE.Group();
        tp.position.set(-s * 0.38, Math.sin(angle) * s * 0.22, Math.cos(angle) * s * 0.22);
        const tent = new THREE.Mesh(GEO_CONE, finMat);
        tent.scale.set(s * 0.075, s * 1.45, s * 0.075);
        tent.rotation.z = Math.PI * 0.5;
        tent.position.x = -s * 0.72;
        const tipDot = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
        tipDot.scale.setScalar(s * 0.085);
        tipDot.position.x = -s * 1.42;
        tp.add(tent, tipDot);
        root.add(tp);
        anim.tentacles.push(tp);
      }

      add3DFishEyes(root, -s * 0.18, s * 0.08, s * 0.42, s * 0.14, species.palette.accent);
      root.userData.anim = anim;
      return root;
    }

    if (shape === 'nautilus') {
      // Plasma Nautilus with spiral shell & glowing tentacles
      const shell = new THREE.Mesh(
        new THREE.TorusGeometry(s * 0.52, s * 0.34, 10, 18),
        bodyMat
      );
      shell.position.set(-s * 0.15, 0, 0);
      root.add(shell);

      const innerCoil = new THREE.Mesh(
        new THREE.TorusGeometry(s * 0.24, s * 0.14, 8, 14),
        accentMat
      );
      innerCoil.position.set(-s * 0.15, 0, 0);
      root.add(innerCoil);

      const hood = new THREE.Mesh(GEO_SPHERE_LOW, finMat);
      hood.scale.set(s * 0.42, s * 0.34, s * 0.36);
      hood.position.set(s * 0.35, -s * 0.05, 0);
      root.add(hood);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tp = new THREE.Group();
        tp.position.set(s * 0.52, Math.sin(a) * s * 0.18, Math.cos(a) * s * 0.18);
        const tent = new THREE.Mesh(GEO_CONE, finMat);
        tent.scale.set(s * 0.06, s * 0.9, s * 0.06);
        tent.rotation.z = -Math.PI * 0.5;
        tent.position.x = s * 0.45;
        tp.add(tent);
        root.add(tp);
        anim.tentacles.push(tp);
      }

      add3DFishEyes(root, s * 0.42, s * 0.1, s * 0.32, s * 0.13, species.palette.accent);
      root.userData.anim = anim;
      return root;
    }

    if (shape === 'ribbon' || shape === 'leviathan') {
      // Multi-segment articulated undulating 3D serpent / oarfish / eel / seadragon / sovereign leviathan
      const isLev = shape === 'leviathan';
      const segCount = isLev ? 9 : 7;
      const segStep = s * (isLev ? 0.52 : 0.48);

      for (let i = 0; i < segCount; i++) {
        const t = i / (segCount - 1);
        const segGrp = new THREE.Group();
        segGrp.position.x = s * 0.9 - i * segStep;

        const radY = s * (isLev ? 0.46 : 0.30) * (1 - t * 0.68);
        const radZ = s * (isLev ? 0.36 : 0.22) * (1 - t * 0.68);
        const segMesh = new THREE.Mesh(GEO_SPHERE_LOW, bodyMat);
        segMesh.scale.set(segStep * 0.78, radY, radZ);
        segGrp.add(segMesh);

        // Dorsal crest spike/fin on each segment
        const crest = new THREE.Mesh(GEO_CONE, finMat);
        crest.scale.set(segStep * 0.28, radY * (isLev ? 1.85 : 1.55), radZ * 0.35);
        crest.position.y = radY * 1.1;
        crest.rotation.z = 0.25;
        segGrp.add(crest);

        // Bioluminescent lateral runes
        if (i > 0 && i < segCount - 1) {
          for (const side of [-1, 1]) {
            const rune = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
            rune.scale.setScalar(s * (isLev ? 0.085 : 0.065));
            rune.position.set(0, 0, side * radZ * 0.98);
            segGrp.add(rune);
          }
        }

        // Head crown horns & eyes on segment 0
        if (i === 0) {
          for (const side of [-1, 1]) {
            const horn = new THREE.Mesh(GEO_CONE, finMat);
            horn.scale.set(s * 0.09, s * (isLev ? 1.05 : 0.75), s * 0.09);
            horn.position.set(-s * 0.15, radY * 1.35, side * radZ * 0.5);
            horn.rotation.z = 0.65;
            horn.rotation.x = side * 0.22;
            segGrp.add(horn);
          }
          add3DFishEyes(segGrp, segStep * 0.25, radY * 0.2, radZ * 0.82, s * 0.13, species.palette.accent);
        }

        root.add(segGrp);
        anim.segments.push({ grp: segGrp, baseX: segGrp.position.x, index: i });
      }

      root.userData.anim = anim;
      return root;
    }

    // Standard Finned 3D Fish Archetypes: oval, sleek, puffer, mahi, hatchet, angler, shark
    const lenX =
      shape === 'puffer'  ? s * 0.85 :
      shape === 'hatchet' ? s * 0.76 :
      shape === 'angler'  ? s * 0.92 :
      shape === 'sleek'   ? s * 1.38 :
      shape === 'shark'   ? s * 1.48 :
      shape === 'mahi'    ? s * 1.24 : s * 1.02;

    const radY =
      shape === 'puffer'  ? s * 0.80 :
      shape === 'hatchet' ? s * 0.82 :
      shape === 'angler'  ? s * 0.72 :
      shape === 'sleek'   ? s * 0.38 :
      shape === 'shark'   ? s * 0.44 :
      shape === 'mahi'    ? s * 0.52 : s * 0.58;

    const radZ =
      shape === 'puffer'  ? s * 0.78 :
      shape === 'hatchet' ? s * 0.16 :
      shape === 'angler'  ? s * 0.58 :
      shape === 'sleek'   ? s * 0.28 :
      shape === 'shark'   ? s * 0.38 : s * 0.36;

    const body = new THREE.Mesh(GEO_SPHERE, bodyMat);
    body.scale.set(lenX, radY, radZ);
    root.add(body);

    // Archetype sculpting details
    if (shape === 'mahi') {
      // Iconic square Mahi forehead crest
      const brow = new THREE.Mesh(GEO_SPHERE_LOW, bodyMat);
      brow.scale.set(lenX * 0.42, radY * 0.92, radZ * 0.85);
      brow.position.set(lenX * 0.55, radY * 0.18, 0);
      root.add(brow);
    } else if (shape === 'shark') {
      // Elongated Goblin Shark blade snout
      const snout = new THREE.Mesh(GEO_CONE, bodyMat);
      snout.scale.set(radZ * 0.55, lenX * 0.65, radY * 0.36);
      snout.rotation.z = -Math.PI * 0.5;
      snout.position.set(lenX * 1.02, radY * 0.16, 0);
      root.add(snout);
    } else if (shape === 'puffer') {
      // Radial 3D spines
      for (let i = 0; i < 16; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);
        const spine = new THREE.Mesh(GEO_CONE, finMat);
        spine.scale.set(s * 0.08, s * 0.32, s * 0.08);
        spine.position.set(dx * lenX * 0.96, dy * radY * 0.96, dz * radZ * 0.96);
        spine.quaternion.setFromUnitVectors(_upVec, new THREE.Vector3(dx, dy, dz).normalize());
        root.add(spine);
      }
    } else if (shape === 'angler') {
      // Glowing esca stalk + pulsing cyan bioluminescent bulb + needle teeth
      const stalk = new THREE.Mesh(
        new THREE.TorusGeometry(s * 0.62, s * 0.035, 6, 14, Math.PI * 0.95),
        finMat
      );
      stalk.position.set(lenX * 0.52, radY * 0.62, 0);
      stalk.rotation.z = -0.35;
      root.add(stalk);

      const bulb = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
      bulb.scale.setScalar(s * 0.22);
      bulb.position.set(lenX * 1.16, radY * 0.35, 0);
      const bulbHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TEX_GLOW_SOFT,
          color: species.palette.glow || '#22d3ee',
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      bulbHalo.scale.set(s * 1.6, s * 1.6, 1);
      bulb.add(bulbHalo);
      root.add(bulb);
      anim.bulb = bulb;

      // Sharp white teeth along lower jaw
      for (let i = 0; i < 4; i++) {
        for (const side of [-1, 1]) {
          const tooth = new THREE.Mesh(GEO_CONE, MAT_TOOTH);
          tooth.scale.set(s * 0.055, s * 0.24, s * 0.055);
          tooth.position.set(lenX * (0.45 + i * 0.14), -radY * 0.32, side * radZ * 0.45);
          root.add(tooth);
        }
      }
    }

    // Wagging Tail Fin Pivot
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-lenX * 0.86, 0, 0);
    const tailGeo =
      shape === 'shark' ? FIN_TAIL_SHARK :
      (shape === 'sleek' || shape === 'mahi') ? FIN_TAIL_FORKED : FIN_TAIL_ROUND;
    const tailMesh = new THREE.Mesh(tailGeo, finMat);
    tailMesh.scale.setScalar(s * 0.92);
    tailPivot.add(tailMesh);
    root.add(tailPivot);
    anim.tail = tailPivot;

    // Dorsal & Ventral Fins
    const dorsalGeo =
      shape === 'shark' ? FIN_DORSAL_SHARK :
      shape === 'mahi' ? FIN_DORSAL_MAHI : FIN_DORSAL_STD;
    const dorsal = new THREE.Mesh(dorsalGeo, finMat);
    dorsal.scale.setScalar(s * 0.95);
    dorsal.position.set(0, radY * 0.78, 0);
    root.add(dorsal);

    const ventral = new THREE.Mesh(FIN_VENTRAL, finMat);
    ventral.scale.setScalar(s * 0.85);
    ventral.position.set(-lenX * 0.08, -radY * 0.75, 0);
    root.add(ventral);

    // Animated Pectoral Side Fins
    const pecL = new THREE.Mesh(FIN_PECTORAL, finMat);
    pecL.scale.setScalar(s * 0.82);
    pecL.position.set(lenX * 0.12, -radY * 0.12, -radZ * 0.85);
    pecL.rotation.y = 0.55;
    const pecR = new THREE.Mesh(FIN_PECTORAL, finMat);
    pecR.scale.setScalar(s * 0.82);
    pecR.position.set(lenX * 0.12, -radY * 0.12, radZ * 0.85);
    pecR.rotation.y = -0.55;
    root.add(pecL, pecR);
    anim.pecL = pecL;
    anim.pecR = pecR;

    // Bioluminescent lateral photophore dots for deep sleek/hatchet fish
    if (species.pattern === 'glowdots' && species.palette.glow) {
      for (let i = -2; i <= 2; i++) {
        for (const side of [-1, 1]) {
          const pd = new THREE.Mesh(GEO_SPHERE_LOW, accentMat);
          pd.scale.setScalar(s * 0.065);
          pd.position.set(i * lenX * 0.26, -radY * 0.25, side * radZ * 0.95);
          root.add(pd);
        }
      }
    }

    add3DFishEyes(root, lenX * 0.5, radY * 0.2, radZ * 0.72, Math.max(0.11, s * 0.12), species.palette.glow);
    root.userData.anim = anim;
    return root;
  }

  function animate3DFishMesh(mesh, time, phase, boost = 1) {
    const anim = mesh.userData.anim;
    if (!anim) return;
    const t = time * boost + phase;

    if (anim.tail) {
      anim.tail.rotation.y = Math.sin(t * 9.5) * 0.42;
    }
    if (anim.pecL && anim.pecR) {
      const f = Math.sin(t * 7.2) * 0.28;
      anim.pecL.rotation.y = 0.55 + f;
      anim.pecR.rotation.y = -0.55 - f;
    }
    if (anim.wingL && anim.wingR) {
      const flap = Math.sin(t * 5.2) * 0.36;
      anim.wingL.rotation.x = flap;
      anim.wingR.rotation.x = -flap;
    }
    if (anim.segments.length > 0) {
      for (const seg of anim.segments) {
        seg.grp.position.z = Math.sin(t * 6.5 - seg.index * 0.65) * (0.14 + seg.index * 0.065);
        seg.grp.position.y = Math.cos(t * 4.5 - seg.index * 0.55) * (0.06 + seg.index * 0.025);
      }
    }
    if (anim.tentacles.length > 0) {
      for (let i = 0; i < anim.tentacles.length; i++) {
        anim.tentacles[i].rotation.z = Math.sin(t * 7.5 + i * 1.1) * 0.25;
        anim.tentacles[i].rotation.y = Math.cos(t * 6.0 + i * 0.9) * 0.22;
      }
    }
    if (anim.bulb) {
      const p = 0.85 + Math.sin(t * 8.5) * 0.22;
      anim.bulb.scale.setScalar(p * 0.35);
    }
    if (anim.aura) {
      anim.aura.material.opacity = 0.32 + Math.sin(t * 4.2) * 0.14;
    }
  }

  // =========================================================================
  // 3D HAZARDS BUILDER (Old Boot, Electric Jellyfish, Hydrothermal Ember)
  // =========================================================================
  const MAT_BOOT_LEATHER = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.88 });
  const MAT_BOOT_SOLE = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });
  const MAT_JELLY_BELL = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.72,
    roughness: 0.18,
    side: THREE.DoubleSide
  });
  const MAT_JELLY_TENT = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf472b6,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.82
  });
  const MAT_EMBER_CORE = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf97316,
    emissiveIntensity: 1.8,
    roughness: 0.2
  });

  function build3DHazardMesh(kind) {
    const grp = new THREE.Group();
    if (kind === 'boot') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 1.15, 10), MAT_BOOT_LEATHER);
      shaft.position.set(-0.22, 0.22, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.62), MAT_BOOT_LEATHER);
      foot.position.set(0.18, -0.35, 0);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 0.66), MAT_BOOT_SOLE);
      sole.position.set(0.18, -0.6, 0);
      grp.add(shaft, foot, sole);
    } else if (kind === 'jellyfish') {
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
        MAT_JELLY_BELL
      );
      bell.position.y = 0.05;
      grp.add(bell);

      const core = new THREE.Mesh(GEO_SPHERE_LOW, MAT_JELLY_TENT);
      core.scale.set(0.45, 0.35, 0.45);
      core.position.y = 0.22;
      grp.add(core);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TEX_GLOW_SOFT,
          color: 0xf472b6,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(3.2, 3.2, 1);
      grp.add(halo);

      const tentacles = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tp = new THREE.Group();
        tp.position.set(Math.cos(a) * 0.46, 0.0, Math.sin(a) * 0.46);
        const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.015, 1.65, 6), MAT_JELLY_TENT);
        tMesh.position.y = -0.82;
        tp.add(tMesh);
        grp.add(tp);
        tentacles.push(tp);
      }
      grp.userData.bell = bell;
      grp.userData.tentacles = tentacles;
    } else {
      // Hydrothermal Ember Orb
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), MAT_EMBER_CORE);
      grp.add(core);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TEX_GLOW_SOFT,
          color: 0xf97316,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(3.4, 3.4, 1);
      grp.add(halo);
      grp.userData.core = core;
    }
    return grp;
  }

  // Dynamic entity containers in Three.js Scene
  const fishLayer3D = new THREE.Group();
  const hazardLayer3D = new THREE.Group();
  const particleLayer3D = new THREE.Group();
  scene.add(fishLayer3D, hazardLayer3D, particleLayer3D);

  // =========================================================================
  // 3D PARTICLE SYSTEM (Splashes, Rising Bubbles, Sparkles, Electric Sparks)
  // =========================================================================
  const particles3D = [];

  function spawnParticles3D(wx, wy, wz, count, opts = {}) {
    for (let i = 0; i < count; i++) {
      if (particles3D.length > 220) break;
      const theta = Math.random() * Math.PI * 2;
      const upBias = opts.upBias || 0;
      const speed = (opts.minSpeed || 1.4) + Math.random() * ((opts.maxSpeed || 5.5) - (opts.minSpeed || 1.4));
      let vx, vy, vz;
      if (opts.coneUp) {
        const spread = opts.spread || 0.75;
        vx = (Math.random() - 0.5) * 2 * spread * speed;
        vy = (0.65 + Math.random() * 0.55) * speed;
        vz = (Math.random() - 0.5) * 2 * spread * speed;
      } else {
        const phi = Math.acos(2 * Math.random() - 1);
        vx = Math.sin(phi) * Math.cos(theta) * speed;
        vy = Math.cos(phi) * speed + upBias;
        vz = Math.sin(phi) * Math.sin(theta) * speed;
      }

      const mat = new THREE.SpriteMaterial({
        map: opts.bubble ? TEX_BUBBLE : TEX_GLOW_SOFT,
        color: opts.color || '#bae6fd',
        transparent: true,
        opacity: 0.92,
        blending: opts.bubble ? THREE.NormalBlending : THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      const size = (opts.minSize || 0.22) + Math.random() * ((opts.maxSize || 0.55) - (opts.minSize || 0.22));
      sp.scale.set(size, size, 1);
      sp.position.set(wx, wy, wz);
      particleLayer3D.add(sp);

      const maxLife = (opts.minLife || 0.45) + Math.random() * ((opts.maxLife || 0.95) - (opts.minLife || 0.45));
      particles3D.push({
        sprite: sp,
        vx,
        vy,
        vz,
        gravity: opts.gravity !== undefined ? opts.gravity : 0,
        life: maxLife,
        maxLife
      });
    }
  }

  function updateParticles3D(dt) {
    for (let i = particles3D.length - 1; i >= 0; i--) {
      const p = particles3D[i];
      p.life -= dt;
      if (p.life <= 0) {
        particleLayer3D.remove(p.sprite);
        p.sprite.material.dispose();
        particles3D.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      p.sprite.material.opacity = clamp(p.life / p.maxLife, 0, 1) * 0.92;
    }
  }

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const STATE = {
    IDLE: 'IDLE',
    CHARGING: 'CHARGING',
    CASTING: 'CASTING',
    SINKING: 'SINKING',
    ASCENDING: 'ASCENDING',
    BITE: 'BITE',
    REELING: 'REELING',
    HAULING: 'HAULING',
    RETRACTING: 'RETRACTING'
  };

  const game = {
    state: STATE.IDLE,
    time: 0,
    dayCycle: 0.24, // Bright tropical morning at launch
    shakeTimer: 0,
    shakeMag: 0,

    // Boat world position
    boatX: -2.4,

    // Camera smooth state
    camPos: new THREE.Vector3(1.6, 5.2, 20.5),
    camLook: new THREE.Vector3(0.4, 1.3, 0),
    targetCamPos: new THREE.Vector3(1.6, 5.2, 20.5),
    targetCamLook: new THREE.Vector3(0.4, 1.3, 0),

    // Cast power
    castPower: 0,
    castDir: 1,
    castStart: new THREE.Vector3(),
    castEnd: new THREE.Vector3(),
    castProgress: 0,
    castBonusPower: 0,

    // Hook / Lure in 3D world space (y <= 0 underwater, z = 0 gameplay plane)
    hookX: 2.2,
    hookY: 0,
    hookVx: 0,
    hookVy: 0,
    hookStunTimer: 0,
    hookZapTimer: 0,
    maxDiveY: -145 * UNITS_PER_METER,
    hookDepthMeters: 0,
    diveMaxReached: 0,
    bubbleSoundTimer: 0,
    ventBubbleTimer: 0,

    // Active Entities
    fishes: [],
    hazards: [],
    spawnedUpToDepth: 0,

    // Active Bite / Reeling Minigame
    hookedFish: null,
    biteTimer: 0,
    reel: {
      barPos: 0.2,
      barVel: 0,
      barHeight: 0.25,
      fishPos: 0.45,
      fishTarget: 0.5,
      fishVel: 0,
      fishMoveTimer: 0,
      progress: 0.28,
      inZone: false,
      tensionShake: 0
    },

    // Haul animation
    haulTimer: 0,
    pendingCatch: null,
    modalOpenAt: 0,

    // Input
    isActionHeld: false,
    keys: { left: false, right: false, down: false },
    pointerX: null,
    pointerY: null,
    usingMouseSteer: false,

    // UI State
    activeModal: null,
    dexFilter: 'all',
    resetArmed: false
  };

  // =========================================================================
  // TOASTS & HUD UPDATES
  // =========================================================================
  function showToast(message, variant = '') {
    const el = document.createElement('div');
    el.className = `toast ${variant}`;
    el.textContent = message;
    dom.toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'opacity 0.25s, transform 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2300);
  }

  function canAffordAnyUpgrade() {
    for (const u of UPGRADES) {
      const lvl = save.upgrades[u.key] || 0;
      if (lvl < u.maxLevel && save.gold >= u.costs[lvl]) return true;
    }
    return false;
  }

  function updateHUD() {
    const depth = Math.max(0, Math.round(game.hookDepthMeters));
    const zone = getZoneForDepth(depth);
    dom.zoneName.textContent = zone.name;
    dom.zoneDot.style.background = zone.color;
    dom.zoneDot.style.color = zone.color;
    dom.depthReadout.textContent = `${depth}m`;
    dom.maxDepthReadout.textContent = `/ ${getMaxDepth()}m`;
    dom.goldReadout.textContent = save.gold.toLocaleString();

    const discovered = Object.keys(save.fishpedia).length;
    dom.dexCountReadout.textContent = `${discovered} / ${FISH_SPECIES.length}`;

    dom.shopBadge.classList.toggle('hidden', !canAffordAnyUpgrade());
    dom.muteBtn.textContent = sfx.muted ? '\u{1F507}' : '\u{1F50A}';

    const inWater =
      game.state === STATE.SINKING ||
      game.state === STATE.ASCENDING ||
      game.state === STATE.BITE ||
      game.state === STATE.REELING;

    dom.depthRail.classList.toggle('hidden', !inWater);
    dom.reelBackBtn.classList.toggle(
      'hidden',
      !(game.state === STATE.SINKING || game.state === STATE.ASCENDING)
    );

    if (inWater) {
      const pct = Math.min(100, (depth / MAX_OCEAN_DEPTH) * 100);
      const maxPct = Math.min(100, (getMaxDepth() / MAX_OCEAN_DEPTH) * 100);
      dom.depthRailMarker.style.top = `${pct}%`;
      dom.depthRailMaxLine.style.top = `${maxPct}%`;
    }

    if (game.activeModal) {
      dom.promptBar.style.opacity = '0';
    } else {
      dom.promptBar.style.opacity = '1';
      switch (game.state) {
        case STATE.IDLE:
          dom.promptBar.innerHTML = 'Hold <strong>SPACE</strong> or <strong>CLICK</strong> to charge your cast!';
          break;
        case STATE.CHARGING:
          dom.promptBar.innerHTML = 'Release at the <strong>SWEET SPOT</strong> for a deep dive boost!';
          break;
        case STATE.CASTING:
          dom.promptBar.innerHTML = 'Line soaring into the 3D ocean...';
          break;
        case STATE.SINKING:
          dom.promptBar.innerHTML = 'Steer with <strong>MOUSE</strong> or <strong>A / D</strong> &bull; Hold <strong>S</strong> to dive faster &bull; Dodge junk &amp; jellyfish!';
          break;
        case STATE.ASCENDING:
          dom.promptBar.innerHTML = 'Max depth reached! Slowly ascending &mdash; steer to snag a fish or press <strong>R</strong> to reel in.';
          break;
        case STATE.BITE:
          dom.promptBar.innerHTML = '<strong>FISH ON!</strong> Get ready to reel!';
          break;
        case STATE.REELING:
          dom.promptBar.innerHTML = 'Hold <strong>SPACE / CLICK</strong> to raise the bar &mdash; keep the fish inside until full!';
          break;
        case STATE.HAULING:
          dom.promptBar.innerHTML = 'Hauling in your catch!';
          break;
        case STATE.RETRACTING:
          dom.promptBar.innerHTML = 'Reeling line back to the boat...';
          break;
      }
    }
  }

  // =========================================================================
  // MODALS: CATCH POPUP, UPGRADE SHOP, FISHPEDIA
  // =========================================================================
  function openModal(modalId) {
    closeAllModals();
    game.activeModal = modalId;
    game.modalOpenAt = performance.now();
    game.isActionHeld = false;
    document.getElementById(modalId).classList.remove('hidden');
    if (modalId === 'shopModal') renderShop();
    if (modalId === 'fishpediaModal') renderFishpedia();
    updateHUD();
  }

  function closeAllModals() {
    game.activeModal = null;
    game.resetArmed = false;
    dom.catchModal.classList.add('hidden');
    dom.shopModal.classList.add('hidden');
    dom.fishpediaModal.classList.add('hidden');
    updateHUD();
  }

  function showCatchPopup(catchInfo) {
    const { species, weight, depth, goldEarned, isNewSpecies, isRecordWeight } = catchInfo;
    const rarity = species.rarity;
    const zone = ZONES[species.zone];

    dom.catchCard.className = `modal-card catch-card rarity-${rarity}`;
    dom.catchRarityBadge.className = `rarity-badge ${rarity}`;
    dom.catchRarityBadge.textContent = RARITY_INFO[rarity].label;
    dom.catchNewBadge.classList.toggle('hidden', !isNewSpecies);
    dom.catchFishName.textContent = species.name;
    dom.catchZoneSub.textContent = zone.name;
    dom.catchLore.textContent = `"${species.lore}"`;
    dom.catchWeight.textContent = `${weight.toFixed(2)} kg`;
    dom.catchRecordTag.classList.toggle('hidden', !isRecordWeight || isNewSpecies);
    dom.catchDepth.textContent = `${Math.round(depth)} m`;
    dom.catchValue.textContent = `+${goldEarned.toLocaleString()}g`;

    const pCanvas = dom.catchPreviewCanvas;
    const pCtx = pCanvas.getContext('2d');
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

    const grad = pCtx.createRadialGradient(140, 75, 10, 140, 75, 85);
    grad.addColorStop(0, `${RARITY_INFO[rarity].color}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

    const previewScale = Math.min(2.35, 62 / Math.max(20, species.size));
    drawFish(pCtx, species, 140, 75, previewScale, 1, 0.4, false);

    openModal('catchModal');
  }

  function renderShop() {
    dom.shopGoldReadout.textContent = save.gold.toLocaleString();
    dom.upgradeGrid.innerHTML = '';

    for (const u of UPGRADES) {
      const lvl = save.upgrades[u.key] || 0;
      const isMax = lvl >= u.maxLevel;
      const cost = isMax ? 0 : u.costs[lvl];
      const canBuy = !isMax && save.gold >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';

      let pipsHTML = '';
      for (let i = 0; i < u.maxLevel; i++) {
        pipsHTML += `<span class="pip ${i < lvl ? 'filled' : ''}"></span>`;
      }

      const curVal = u.format(u.values[lvl]);
      const nextVal = isMax ? 'MAXED' : u.format(u.values[lvl + 1]);

      card.innerHTML = `
        <div class="upgrade-top">
          <div class="upgrade-title"><span>${u.icon}</span> ${u.name}</div>
          <span class="upgrade-lvl mono">Lv.${lvl + 1} / ${u.maxLevel + 1}</span>
        </div>
        <p class="upgrade-desc">${u.desc}</p>
        <div class="upgrade-stat-row mono">
          <span>Current: <strong>${curVal}</strong></span>
          <span class="upgrade-next">${isMax ? 'MAX' : '&rarr; ' + nextVal}</span>
        </div>
        <div class="pip-bar">${pipsHTML}</div>
        <button class="buy-btn ${isMax ? 'maxed' : ''}" type="button" ${canBuy ? '' : 'disabled'}>
          ${isMax ? 'MAX LEVEL' : `Upgrade &bull; ${cost.toLocaleString()}g`}
        </button>
      `;

      const btn = card.querySelector('.buy-btn');
      if (!isMax) {
        btn.addEventListener('click', () => {
          sfx.init();
          if (save.gold < cost) return;
          save.gold -= cost;
          save.upgrades[u.key] = lvl + 1;
          persistSave();
          sfx.upgrade();
          showToast(`${u.name} upgraded to Lv.${lvl + 2}!`, 'gold');
          renderShop();
          updateHUD();
        });
      }

      dom.upgradeGrid.appendChild(card);
    }

    dom.resetSaveBtn.textContent = game.resetArmed ? 'Click Again to Confirm Wipe!' : 'Reset Save';
  }

  function renderFishpedia() {
    const discoveredCount = Object.keys(save.fishpedia).length;
    dom.dexSummary.textContent = `${discoveredCount} / ${FISH_SPECIES.length} Species Discovered \u2022 ${save.totalCaught} Total Caught \u2022 Deepest: ${Math.round(save.deepestMeters)}m`;

    dom.dexTabs.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.zone === game.dexFilter);
    });

    dom.dexGrid.innerHTML = '';
    const filtered = FISH_SPECIES.filter(
      (f) => game.dexFilter === 'all' || String(f.zone) === game.dexFilter
    );

    for (const species of filtered) {
      const rec = save.fishpedia[species.id];
      const unlocked = !!rec;
      const zone = ZONES[species.zone];

      const card = document.createElement('div');
      card.className = `dex-card ${unlocked ? '' : 'locked'}`;

      const box = document.createElement('div');
      box.className = 'dex-canvas-box';
      const mini = document.createElement('canvas');
      mini.width = 160;
      mini.height = 70;
      const mCtx = mini.getContext('2d');
      const sc = Math.min(1.35, 36 / Math.max(20, species.size));
      drawFish(mCtx, species, 80, 35, sc, 1, 0.3, !unlocked);
      box.appendChild(mini);
      card.appendChild(box);

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="dex-name">${unlocked ? species.name : '???'}</div>
        <div class="dex-meta">
          <span>${zone.name} (${species.minDepth}–${species.maxDepth}m)</span>
          <span class="rarity-badge ${species.rarity}">${RARITY_INFO[species.rarity].label}</span>
        </div>
        <p class="dex-lore">${unlocked ? species.lore : 'Undiscovered species. Explore this depth zone to find it!'}</p>
        <div class="dex-stats mono">
          <span>${unlocked ? `Best: ${rec.bestWeight.toFixed(2)}kg` : 'Best: --'}</span>
          <span>${unlocked ? `Caught: ${rec.count}` : 'Caught: 0'}</span>
        </div>
      `;
      card.appendChild(info);
      dom.dexGrid.appendChild(card);
    }
  }

  // Modal Event Wiring
  dom.shopBtn.addEventListener('click', () => {
    sfx.init();
    openModal('shopModal');
  });

  dom.fishpediaBtn.addEventListener('click', () => {
    sfx.init();
    openModal('fishpediaModal');
  });

  dom.muteBtn.addEventListener('click', () => {
    sfx.init();
    sfx.muted = !sfx.muted;
    save.muted = sfx.muted;
    persistSave();
    updateHUD();
  });

  dom.reelBackBtn.addEventListener('click', () => {
    sfx.init();
    if (game.state === STATE.SINKING || game.state === STATE.ASCENDING) {
      startRetracting();
    }
  });

  dom.catchContinueBtn.addEventListener('click', () => {
    closeAllModals();
    returnToIdle();
  });

  document.querySelectorAll('.close-btn').forEach((btn) => {
    btn.addEventListener('click', () => closeAllModals());
  });

  [dom.shopModal, dom.fishpediaModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  dom.dexTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    game.dexFilter = btn.dataset.zone;
    renderFishpedia();
  });

  dom.resetSaveBtn.addEventListener('click', () => {
    if (!game.resetArmed) {
      game.resetArmed = true;
      renderShop();
      return;
    }
    save = createDefaultSave();
    persistSave();
    game.resetArmed = false;
    sfx.muted = false;
    showToast('Save data reset!', 'warn');
    renderShop();
    updateHUD();
  });

  // =========================================================================
  // ENTITY SPAWNING & CLEANUP (3D FISH & HAZARDS)
  // =========================================================================
  function clearWaterEntities() {
    for (const f of game.fishes) {
      if (f.mesh) fishLayer3D.remove(f.mesh);
    }
    if (game.hookedFish && game.hookedFish.mesh) {
      fishLayer3D.remove(game.hookedFish.mesh);
    }
    for (const h of game.hazards) {
      if (h.mesh) hazardLayer3D.remove(h.mesh);
    }
    game.fishes = [];
    game.hazards = [];
    game.hookedFish = null;
  }

  function pickSpeciesForDepth(depthMeters) {
    const eligible = FISH_SPECIES.filter(
      (f) => depthMeters >= f.minDepth - 12 && depthMeters <= f.maxDepth + 15
    );
    const pool =
      eligible.length > 0
        ? eligible
        : FISH_SPECIES.filter((f) => f.zone === getZoneForDepth(depthMeters).id);
    const luck = getLuckLevel();

    let totalWeight = 0;
    const weights = pool.map((f) => {
      let w = RARITY_INFO[f.rarity].weight;
      if (f.rarity === 'uncommon') w *= 1 + luck * 0.14;
      if (f.rarity === 'rare') w *= 1 + luck * 0.28;
      if (f.rarity === 'epic') w *= 1 + luck * 0.48;
      if (f.rarity === 'mythic') w *= 1 + luck * 0.72;
      totalWeight += w;
      return w;
    });

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function spawnSlice(fromDepthM, toDepthM) {
    const span = toDepthM - fromDepthM;
    if (span <= 0) return;

    const fishCount = Math.max(1, Math.round(span / 16));
    for (let i = 0; i < fishCount; i++) {
      const d = fromDepthM + Math.random() * span;
      if (d < 12) continue;
      const species = pickSpeciesForDepth(d);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const x = (Math.random() * 2 - 1) * (PLAYFIELD_HALF_X - 1.5);
      const y = -d * UNITS_PER_METER;
      const mesh = build3DFishMesh(species);
      const scale = 0.92 + Math.random() * 0.22;
      mesh.scale.setScalar(scale);
      mesh.position.set(x, y, 0);
      mesh.rotation.y = dir > 0 ? 0 : Math.PI;
      fishLayer3D.add(mesh);

      game.fishes.push({
        species,
        x,
        y,
        dir,
        yaw: dir > 0 ? 0 : Math.PI,
        speed: species.speed * 0.052 * (0.85 + Math.random() * 0.35),
        bobPhase: Math.random() * Math.PI * 2,
        scale,
        mesh
      });
    }

    const hazardCount = Math.max(0, Math.round(span / 32));
    for (let i = 0; i < hazardCount; i++) {
      const d = fromDepthM + Math.random() * span;
      if (d < 22) continue;
      let kind = 'boot';
      if (d > 110 && d < 640) {
        kind = Math.random() < 0.72 ? 'jellyfish' : 'boot';
      } else if (d >= 640) {
        kind = Math.random() < 0.55 ? 'jellyfish' : 'ember';
      }

      const x = (Math.random() * 2 - 1) * (PLAYFIELD_HALF_X - 2.0);
      const y = -d * UNITS_PER_METER;
      const mesh = build3DHazardMesh(kind);
      mesh.position.set(x, y, 0);
      hazardLayer3D.add(mesh);

      game.hazards.push({
        kind,
        x,
        y,
        vx: (Math.random() < 0.5 ? -1 : 1) * (kind === 'boot' ? 0.75 : 1.45),
        phase: Math.random() * Math.PI * 2,
        radius: kind === 'boot' ? 1.1 : kind === 'jellyfish' ? 1.35 : 1.3,
        hitCooldown: 0,
        mesh
      });
    }
  }

  // =========================================================================
  // GAMEPLAY TRANSITIONS
  // =========================================================================
  function beginCharge() {
    if (game.state !== STATE.IDLE || game.activeModal) return;
    game.state = STATE.CHARGING;
    game.castPower = 0.08;
    game.castDir = 1;
    updateHUD();
  }

  function releaseCast() {
    if (game.state !== STATE.CHARGING) return;
    const power = game.castPower;
    const sweetBonus = power > 0.78 && power < 0.97 ? 0.25 : 0;
    game.castBonusPower = power + sweetBonus;

    const tip = getRodTipWorldPos3D();
    game.castStart.copy(tip);
    game.castEnd.set(1.8 + power * 6.8, 0, 0);
    game.castProgress = 0;
    game.state = STATE.CASTING;
    sfx.castWhoosh(power);
    if (sweetBonus > 0) {
      showToast('PERFECT CAST! +25% Plunge Speed', 'gold');
    }
    updateHUD();
  }

  function enterWater() {
    clearWaterEntities();
    game.state = STATE.SINKING;
    game.hookX = game.castEnd.x;
    game.hookY = -0.35;
    game.hookVx = 0;
    game.hookVy = -(12.5 + game.castBonusPower * 5.8) * getSinkMultiplier() * UNITS_PER_METER;
    game.hookStunTimer = 0;
    game.hookZapTimer = 0;
    game.hookDepthMeters = 0;
    game.diveMaxReached = 0;
    game.maxDiveY = -getMaxDepth() * UNITS_PER_METER;
    game.spawnedUpToDepth = 0;

    const initMax = Math.min(getMaxDepth() + 20, 120);
    spawnSlice(14, initMax);
    game.spawnedUpToDepth = initMax;

    sfx.splash();
    spawnParticles3D(game.hookX, 0.2, 0, 26, {
      coneUp: true,
      spread: 0.75,
      minSpeed: 3.5,
      maxSpeed: 9.0,
      minSize: 0.25,
      maxSize: 0.6,
      color: '#e0f2fe',
      gravity: -16
    });
    spawnParticles3D(game.hookX, -0.8, 0, 14, {
      bubble: true,
      minSpeed: 0.8,
      maxSpeed: 2.6,
      minSize: 0.22,
      maxSize: 0.48,
      color: '#bae6fd',
      gravity: 1.8
    });
    updateHUD();
  }

  function triggerBite(fishEntity) {
    game.state = STATE.BITE;
    game.hookedFish = fishEntity;
    game.biteTimer = 0.52;
    game.shakeTimer = 0.25;
    game.shakeMag = 0.42;

    game.fishes = game.fishes.filter((f) => f !== fishEntity);

    sfx.biteAlert();
    spawnParticles3D(game.hookX, game.hookY, 0, 20, {
      minSpeed: 2.2,
      maxSpeed: 6.5,
      color: RARITY_INFO[fishEntity.species.rarity].color,
      minSize: 0.25,
      maxSize: 0.55
    });
    updateHUD();
  }

  function startReeling() {
    game.state = STATE.REELING;
    const species = game.hookedFish.species;
    game.reel.barHeight = getRodBarRatio();
    game.reel.barPos = 0.22;
    game.reel.barVel = 0;
    game.reel.fishPos = 0.42;
    game.reel.fishTarget = 0.55;
    game.reel.fishVel = 0;
    game.reel.fishMoveTimer = 0.35;
    game.reel.progress = 0.30;
    game.reel.inZone = false;
    game.reel.tensionShake = 0;

    if (species.rarity === 'epic' || species.rarity === 'mythic') {
      showToast(`${RARITY_INFO[species.rarity].label.toUpperCase()} BITE! Hold steady!`, 'gold');
    }
    updateHUD();
  }

  function completeCatch() {
    const species = game.hookedFish.species;
    const depth = Math.max(1, game.hookDepthMeters);

    const weightRoll = Math.pow(Math.random(), 0.85 - getLuckLevel() * 0.03);
    const weight = species.minWeight + weightRoll * (species.maxWeight - species.minWeight);
    const sizeBonus =
      0.85 +
      ((weight - species.minWeight) / Math.max(0.01, species.maxWeight - species.minWeight)) * 0.45;
    const goldEarned = Math.max(1, Math.round(species.baseGold * sizeBonus * getGoldMultiplier()));

    const existing = save.fishpedia[species.id];
    const isNewSpecies = !existing;
    const isRecordWeight = !existing || weight > existing.bestWeight;

    save.gold += goldEarned;
    save.totalGoldEarned += goldEarned;
    save.totalCaught += 1;
    if (depth > save.deepestMeters) save.deepestMeters = depth;

    save.fishpedia[species.id] = {
      count: existing ? existing.count + 1 : 1,
      bestWeight: existing ? Math.max(existing.bestWeight, weight) : weight,
      firstCaughtAt: existing ? existing.firstCaughtAt : Date.now()
    };
    persistSave();

    game.pendingCatch = {
      species,
      weight,
      depth,
      goldEarned,
      isNewSpecies,
      isRecordWeight
    };

    game.state = STATE.HAULING;
    game.haulTimer = 0.65;
    sfx.catchFanfare(species.rarity);

    spawnParticles3D(game.hookX, game.hookY, 0.5, 34, {
      minSpeed: 2.5,
      maxSpeed: 8.5,
      color: RARITY_INFO[species.rarity].color,
      minSize: 0.3,
      maxSize: 0.65,
      maxLife: 1.1
    });

    updateHUD();
  }

  function fishEscaped() {
    sfx.escape();
    showToast('The fish broke free!', 'warn');
    if (game.hookedFish && game.hookedFish.mesh) {
      fishLayer3D.remove(game.hookedFish.mesh);
    }
    game.hookedFish = null;
    startRetracting();
  }

  function startRetracting() {
    game.state = STATE.RETRACTING;
    if (game.hookedFish && game.hookedFish.mesh) {
      fishLayer3D.remove(game.hookedFish.mesh);
    }
    game.hookedFish = null;
    updateHUD();
  }

  function returnToIdle() {
    clearWaterEntities();
    game.state = STATE.IDLE;
    game.pendingCatch = null;
    game.hookDepthMeters = 0;
    game.hookY = 0;
    updateHUD();
  }

  // =========================================================================
  // INPUT HANDLING
  // =========================================================================
  function isSpaceOrActionKey(e) {
    return e.code === 'Space' || e.key === ' ';
  }

  window.addEventListener('keydown', (e) => {
    sfx.init();

    if (e.code === 'Escape') {
      if (game.activeModal) {
        if (game.activeModal === 'catchModal') {
          closeAllModals();
          returnToIdle();
        } else {
          closeAllModals();
        }
      }
      return;
    }

    if (e.code === 'KeyM' && !game.activeModal) {
      sfx.muted = !sfx.muted;
      save.muted = sfx.muted;
      persistSave();
      updateHUD();
      return;
    }

    if (e.code === 'KeyR' && !game.activeModal) {
      if (game.state === STATE.SINKING || game.state === STATE.ASCENDING) {
        startRetracting();
      }
      return;
    }

    if (game.activeModal === 'catchModal') {
      if ((isSpaceOrActionKey(e) || e.code === 'Enter') && performance.now() - game.modalOpenAt > 360) {
        e.preventDefault();
        closeAllModals();
        returnToIdle();
      }
      return;
    }

    if (game.activeModal) return;

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      game.keys.left = true;
      game.usingMouseSteer = false;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.keys.right = true;
      game.usingMouseSteer = false;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      game.keys.down = true;
    }

    if (isSpaceOrActionKey(e)) {
      e.preventDefault();
      if (!game.isActionHeld) {
        game.isActionHeld = true;
        if (game.state === STATE.IDLE) beginCharge();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') game.keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') game.keys.right = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') game.keys.down = false;

    if (isSpaceOrActionKey(e)) {
      game.isActionHeld = false;
      if (game.state === STATE.CHARGING) releaseCast();
    }
  });

  glCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (game.activeModal) return;
    sfx.init();
    game.pointerX = e.clientX;
    game.pointerY = e.clientY;
    game.usingMouseSteer = true;
    game.isActionHeld = true;
    if (game.state === STATE.IDLE) beginCharge();
  });

  window.addEventListener('pointerup', () => {
    if (game.isActionHeld) {
      game.isActionHeld = false;
      if (game.state === STATE.CHARGING) releaseCast();
    }
  });

  window.addEventListener('pointermove', (e) => {
    game.pointerX = e.clientX;
    game.pointerY = e.clientY;
    if (game.state === STATE.SINKING || game.state === STATE.ASCENDING) {
      game.usingMouseSteer = true;
    }
  });

  window.addEventListener('blur', () => {
    game.isActionHeld = false;
    game.keys.left = false;
    game.keys.right = false;
    game.keys.down = false;
  });

  // =========================================================================
  // MAIN SIMULATION & 3D ANIMATION UPDATE
  // =========================================================================
  function getAdaptiveUnderwaterZ(baseZ) {
    const aspect = viewW / Math.max(1, viewH);
    return aspect < 1.3 ? baseZ * (1.3 / Math.max(0.62, aspect)) : baseZ;
  }

  function update(dt) {
    game.time += dt;
    game.dayCycle = (game.dayCycle + dt / 200) % 1;
    if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);

    // 1. Update Sky, Sun/Moon, Stars, Clouds, Seagulls
    const sky = getSkyPalette(game.dayCycle);
    updateSkyDome(sky);
    updateOceanSurface(game.time, sky.night);

    const sunAngle = (game.dayCycle - 0.14) * Math.PI * 2;
    const sunX = Math.cos(sunAngle - Math.PI * 0.5) * 95;
    const sunY = Math.sin(sunAngle) * 52 + 6;
    const sunZ = -148;
    sunGroup.position.set(sunX, sunY, sunZ);
    sunGroup.visible = sunY > -12;

    const moonAngle = sunAngle + Math.PI;
    const moonX = Math.cos(moonAngle - Math.PI * 0.5) * 95;
    const moonY = Math.sin(moonAngle) * 50 + 6;
    moonGroup.position.set(moonX, moonY, -148);
    moonGroup.visible = moonY > -12 && sky.night > 0.12;
    moonHalo.material.opacity = clamp(sky.night * 0.72, 0, 0.72);

    starMat.opacity = clamp((sky.night - 0.12) * 1.15, 0, 0.95);
    if (starMat.opacity > 0.02) {
      const sc = starGeo.attributes.color;
      for (let i = 0; i < starCount; i++) {
        const tw = 0.55 + 0.45 * Math.sin(game.time * 2.5 + starPhases[i]);
        sc.setXYZ(i, tw * 0.92, tw * 0.97, tw);
      }
      sc.needsUpdate = true;
    }

    cloudMat.opacity = lerp(0.76, 0.22, sky.night);
    for (const c of clouds3D) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 110) c.group.position.x = -110;
    }

    const gullsVisible = sky.night < 0.65;
    for (const g of gulls3D) {
      g.group.visible = gullsVisible;
      if (!gullsVisible) continue;
      g.angle += g.speed * dt;
      const nx = g.centerX + Math.cos(g.angle) * g.radiusX;
      const nz = g.centerZ + Math.sin(g.angle) * g.radiusZ;
      const ny = g.baseY + Math.sin(game.time * 1.4 + g.flapPhase) * 0.8;
      const dx = -Math.sin(g.angle) * g.radiusX * g.speed;
      const dz = Math.cos(g.angle) * g.radiusZ * g.speed;
      g.group.position.set(nx, ny, nz);
      g.group.rotation.y = Math.atan2(dx, dz);
      const flap = Math.sin(game.time * 6.5 + g.flapPhase) * 0.48;
      g.leftWing.rotation.z = flap;
      g.rightWing.rotation.z = -flap;
    }

    // 2. Boat gently bobs & pitches with 3D ocean waves
    const boatWaveY = waveHeightAt(game.boatX, 0, game.time);
    const waveRight = waveHeightAt(game.boatX + 1.8, 0, game.time);
    const waveFront = waveHeightAt(game.boatX, 1.2, game.time);
    boatGroup.position.set(game.boatX, boatWaveY - 0.14, 0);
    boatGroup.rotation.z = (waveRight - boatWaveY) * 0.18;
    boatGroup.rotation.x = (boatWaveY - waveFront) * 0.15;

    // Lantern warms up dramatically at dusk/night
    lanternLight.intensity = lerp(0.4, 3.2, sky.night);
    lanternHalo.material.opacity = lerp(0.32, 0.92, sky.night);
    lanternHalo.scale.setScalar(lerp(1.9, 3.8, sky.night));

    // Update bending 3D fishing rod
    updateFishingRod3D();

    // 3. Gameplay State Machine
    switch (game.state) {
      case STATE.IDLE:
        game.hookDepthMeters = 0;
        game.targetCamPos.set(1.5, 5.1, getAdaptiveUnderwaterZ(19.5));
        game.targetCamLook.set(0.4, 1.3, 0);
        break;

      case STATE.CHARGING:
        game.castPower += game.castDir * dt * 1.38;
        if (game.castPower >= 1) {
          game.castPower = 1;
          game.castDir = -1;
        } else if (game.castPower <= 0.06) {
          game.castPower = 0.06;
          game.castDir = 1;
        }
        game.targetCamPos.set(1.2, 5.3, getAdaptiveUnderwaterZ(18.8));
        game.targetCamLook.set(0.6, 1.5, 0);
        break;

      case STATE.CASTING: {
        game.castProgress += dt * 1.85;
        const t = Math.min(1, game.castProgress);
        const arcH = 5.4 + game.castBonusPower * 3.4;
        game.hookX = lerp(game.castStart.x, game.castEnd.x, t);
        game.hookY = lerp(game.castStart.y, game.castEnd.y, t) + Math.sin(t * Math.PI) * arcH;
        game.targetCamPos.set(lerp(1.5, game.castEnd.x * 0.45, t), lerp(5.1, 3.2, t), getAdaptiveUnderwaterZ(20.5));
        game.targetCamLook.set(lerp(0.6, game.hookX * 0.7, t), Math.max(0.2, game.hookY * 0.35), 0);
        if (t >= 1) enterWater();
        break;
      }

      case STATE.SINKING:
      case STATE.ASCENDING:
        updateUnderwaterNavigation(dt);
        break;

      case STATE.BITE:
        game.biteTimer -= dt;
        game.targetCamPos.set(game.hookX * 0.55, game.hookY + 0.5, getAdaptiveUnderwaterZ(15.2));
        game.targetCamLook.set(game.hookX, game.hookY, 0);
        if (game.hookedFish) {
          game.hookedFish.x = game.hookX + Math.sin(game.time * 42) * 0.32;
          game.hookedFish.y = game.hookY + Math.cos(game.time * 36) * 0.24;
          game.hookedFish.mesh.position.set(game.hookedFish.x, game.hookedFish.y, 0);
          animate3DFishMesh(game.hookedFish.mesh, game.time, game.hookedFish.bobPhase, 2.4);
        }
        if (game.biteTimer <= 0) startReeling();
        break;

      case STATE.REELING:
        updateReelingMinigame(dt);
        break;

      case STATE.HAULING:
        game.haulTimer -= dt;
        game.hookY = Math.min(0, game.hookY + 18 * dt);
        game.hookDepthMeters = Math.max(0, -game.hookY / UNITS_PER_METER);
        game.targetCamPos.set(game.hookX * 0.45, game.hookY + 0.6, getAdaptiveUnderwaterZ(15.5));
        game.targetCamLook.set(game.hookX, game.hookY, 0);
        if (game.hookedFish) {
          game.hookedFish.x = game.hookX;
          game.hookedFish.y = game.hookY - 0.55;
          game.hookedFish.mesh.position.set(game.hookedFish.x, game.hookedFish.y, 0);
          game.hookedFish.mesh.rotation.z = 0.65;
          animate3DFishMesh(game.hookedFish.mesh, game.time, game.hookedFish.bobPhase, 1.8);
        }
        if (Math.random() < 0.55) {
          spawnParticles3D(game.hookX, game.hookY, 0.4, 1, {
            minSpeed: 0.8,
            maxSpeed: 2.8,
            color: '#fef08a',
            minSize: 0.24,
            maxSize: 0.48
          });
        }
        if (game.haulTimer <= 0 && game.pendingCatch) {
          const info = game.pendingCatch;
          game.pendingCatch = null;
          showCatchPopup(info);
        }
        break;

      case STATE.RETRACTING: {
        const tip = getRodTipWorldPos3D();
        const speed = Math.max(42, Math.abs(game.hookY) * 2.4);
        game.hookY = Math.min(0, game.hookY + speed * dt);
        game.hookX += (tip.x - game.hookX) * Math.min(1, dt * 6);
        game.hookDepthMeters = Math.max(0, -game.hookY / UNITS_PER_METER);
        if (game.hookY < -2.5) {
          game.targetCamPos.set(game.hookX * 0.3, game.hookY + 1.0, getAdaptiveUnderwaterZ(22.5));
          game.targetCamLook.set(game.hookX * 0.5, game.hookY, 0);
        } else {
          game.targetCamPos.set(1.5, 5.1, getAdaptiveUnderwaterZ(19.5));
          game.targetCamLook.set(0.4, 1.3, 0);
        }
        if (game.hookY >= -0.25) returnToIdle();
        break;
      }
    }

    // 4. Smooth 3D Camera Follow + Screen Shake
    const camLerp = 1 - Math.exp(-dt * 6.5);
    game.camPos.lerp(game.targetCamPos, camLerp);
    game.camLook.lerp(game.targetCamLook, camLerp);

    let sx = 0;
    let sy = 0;
    if (game.shakeTimer > 0) {
      const mag = game.shakeMag * (game.shakeTimer / 0.25);
      sx = (Math.random() - 0.5) * mag * 2;
      sy = (Math.random() - 0.5) * mag * 2;
    }
    camera.position.set(game.camPos.x + sx, game.camPos.y + sy, game.camPos.z);
    camera.lookAt(game.camLook.x + sx * 0.3, game.camLook.y + sy * 0.3, game.camLook.z);

    // 5. Update 3D Fishing Line, Bobber, Glowing Lure & Lure Light
    updateLineAndLure3D();

    // 6. Dynamic Underwater Atmosphere (Fog, Lighting, Sunbeams, Kelp, Vents, Plankton)
    updateAtmosphere3D(dt, sky);

    // 7. Update 3D Particles
    updateParticles3D(dt);

    updateHUD();
  }

  function updateUnderwaterNavigation(dt) {
    const sinkMult = getSinkMultiplier();
    const isSinking = game.state === STATE.SINKING;

    if (game.hookStunTimer > 0) game.hookStunTimer = Math.max(0, game.hookStunTimer - dt);
    if (game.hookZapTimer > 0) game.hookZapTimer = Math.max(0, game.hookZapTimer - dt);

    // Horizontal steering on z = 0 gameplay plane
    const steerMaxSpeed = 14.8 * (0.85 + sinkMult * 0.28);
    let targetVx = 0;

    if (game.hookStunTimer <= 0) {
      if (game.keys.left) targetVx -= steerMaxSpeed;
      if (game.keys.right) targetVx += steerMaxSpeed;

      if (game.usingMouseSteer && game.pointerX !== null && !game.keys.left && !game.keys.right) {
        const worldPt = screenToWorldOnZ0(game.pointerX, game.pointerY || viewH * 0.5);
        if (worldPt) {
          const dx = worldPt.x - game.hookX;
          targetVx = clamp(dx * 5.8, -steerMaxSpeed, steerMaxSpeed);
        }
      }
    }

    game.hookVx += (targetVx - game.hookVx) * Math.min(1, dt * 10);
    game.hookX = clamp(game.hookX + game.hookVx * dt, -PLAYFIELD_HALF_X + 0.5, PLAYFIELD_HALF_X - 0.5);

    // Vertical movement
    if (isSinking) {
      const diveBoost = game.keys.down ? 1.48 : 1.0;
      const desiredVy = -(game.hookStunTimer > 0 ? 1.5 : 13.8 * sinkMult * diveBoost) * UNITS_PER_METER;
      game.hookVy += (desiredVy - game.hookVy) * Math.min(1, dt * 4);
      game.hookY += game.hookVy * dt;

      if (game.hookY <= game.maxDiveY) {
        game.hookY = game.maxDiveY;
        game.state = STATE.ASCENDING;
        const dM = -game.hookY / UNITS_PER_METER;
        spawnSlice(Math.max(15, dM - 28), dM + 6);
        showToast(`Reached ${Math.round(dM)}m! Ascending slowly...`);
      }
    } else {
      game.hookVy = 7.8 * (0.9 + sinkMult * 0.15) * UNITS_PER_METER;
      game.hookY += game.hookVy * dt;
      if (game.hookY >= -0.75) {
        showToast('Returned to surface empty-handed.');
        returnToIdle();
        return;
      }
    }

    game.hookDepthMeters = Math.max(0, -game.hookY / UNITS_PER_METER);
    if (game.hookDepthMeters > game.diveMaxReached) {
      game.diveMaxReached = game.hookDepthMeters;
      if (game.diveMaxReached > save.deepestMeters + 15) {
        save.deepestMeters = game.diveMaxReached;
        persistSave();
      }
    }

    // Spawn ahead as we dive deeper
    const lookAheadM = game.hookDepthMeters + 58;
    const maxCapM = Math.min(MAX_OCEAN_DEPTH + 15, getMaxDepth() + 25);
    if (lookAheadM > game.spawnedUpToDepth && game.spawnedUpToDepth < maxCapM) {
      const nextTo = Math.min(maxCapM, game.spawnedUpToDepth + 75);
      spawnSlice(game.spawnedUpToDepth, nextTo);
      game.spawnedUpToDepth = nextTo;
    }

    // Rising 3D bubble trail
    game.bubbleSoundTimer -= dt;
    if (Math.random() < dt * 11) {
      spawnParticles3D(game.hookX + (Math.random() - 0.5) * 0.45, game.hookY + 0.1, (Math.random() - 0.5) * 0.3, 1, {
        bubble: true,
        coneUp: true,
        spread: 0.25,
        minSpeed: 1.2,
        maxSpeed: 2.8,
        minSize: 0.16,
        maxSize: 0.36,
        color: '#bae6fd',
        gravity: 1.2
      });
    }
    if (game.bubbleSoundTimer <= 0) {
      game.bubbleSoundTimer = 0.55 + Math.random() * 0.9;
      sfx.bubble();
    }

    // Camera leads slightly ahead vertically & follows lure horizontally with gentle parallax
    const leadY = isSinking ? -3.1 : 2.1;
    game.targetCamPos.set(game.hookX * 0.28, game.hookY + leadY + 0.8, getAdaptiveUnderwaterZ(23.5));
    game.targetCamLook.set(game.hookX * 0.42, game.hookY + leadY * 0.65, 0);

    // Update swimming 3D fish & check collision
    for (const f of game.fishes) {
      f.x += f.dir * f.speed * dt;
      if (f.x < -PLAYFIELD_HALF_X - 2.5) { f.x = -PLAYFIELD_HALF_X - 2.5; f.dir = 1; }
      if (f.x > PLAYFIELD_HALF_X + 2.5) { f.x = PLAYFIELD_HALF_X + 2.5; f.dir = -1; }

      const targetYaw = f.dir > 0 ? 0 : Math.PI;
      f.yaw += (targetYaw - f.yaw) * Math.min(1, dt * 8);
      const fy = f.y + Math.sin(game.time * 3 + f.bobPhase) * 0.35;

      f.mesh.position.set(f.x, fy, 0);
      f.mesh.rotation.y = f.yaw;
      animate3DFishMesh(f.mesh, game.time, f.bobPhase, 1.0);

      const dx = game.hookX - f.x;
      const dy = game.hookY - fy;
      const hitDist = f.species.size * 0.048 + 0.85;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        triggerBite(f);
        return;
      }
    }

    // Update 3D hazards & check collision
    for (const h of game.hazards) {
      if (h.hitCooldown > 0) h.hitCooldown = Math.max(0, h.hitCooldown - dt);
      h.x += h.vx * dt;
      if (h.x < -PLAYFIELD_HALF_X + 1.0 || h.x > PLAYFIELD_HALF_X - 1.0) h.vx *= -1;
      const hy = h.y + Math.sin(game.time * 2.4 + h.phase) * (h.kind === 'jellyfish' ? 0.65 : 0.25);

      h.mesh.position.set(h.x, hy, 0);
      if (h.kind === 'boot') {
        h.mesh.rotation.z = Math.sin(game.time * 1.6 + h.phase) * 0.3;
        h.mesh.rotation.y = game.time * 0.6 + h.phase;
      } else if (h.kind === 'jellyfish') {
        const pulse = 1 + Math.sin(game.time * 5.2 + h.phase) * 0.14;
        if (h.mesh.userData.bell) {
          h.mesh.userData.bell.scale.set(pulse, 1 / Math.sqrt(pulse), pulse);
        }
        if (h.mesh.userData.tentacles) {
          h.mesh.userData.tentacles.forEach((tp, idx) => {
            tp.rotation.z = Math.sin(game.time * 6 + h.phase + idx) * 0.25;
            tp.rotation.x = Math.cos(game.time * 5 + h.phase + idx) * 0.18;
          });
        }
      } else if (h.mesh.userData.core) {
        h.mesh.userData.core.rotation.x += dt * 2.2;
        h.mesh.userData.core.rotation.y += dt * 1.8;
        const sc = 1 + Math.sin(game.time * 8 + h.phase) * 0.15;
        h.mesh.userData.core.scale.setScalar(sc);
      }

      if (h.hitCooldown <= 0) {
        const dx = game.hookX - h.x;
        const dy = game.hookY - hy;
        const hitR = h.radius + 0.55;
        if (dx * dx + dy * dy <= hitR * hitR) {
          h.hitCooldown = 1.6;
          const resist = Math.max(0.45, 1 - (save.upgrades.sinkSpeed || 0) * 0.065);
          if (h.kind === 'jellyfish') {
            sfx.zap();
            game.hookStunTimer = 0.48 * resist;
            game.hookZapTimer = 0.55;
            game.hookVy = 7.8 * resist;
            game.shakeTimer = 0.25;
            game.shakeMag = 0.45;
            showToast('Zapped by Jellyfish!', 'warn');
            spawnParticles3D(game.hookX, game.hookY, 0.3, 18, {
              minSpeed: 2.5,
              maxSpeed: 7.5,
              color: '#f472b6',
              minSize: 0.24,
              maxSize: 0.5
            });
          } else if (h.kind === 'ember') {
            sfx.zap();
            game.hookVy = 10.5 * resist;
            game.hookStunTimer = 0.35 * resist;
            game.shakeTimer = 0.22;
            game.shakeMag = 0.42;
            showToast('Hydrothermal updraft!', 'warn');
            spawnParticles3D(game.hookX, game.hookY, 0.3, 20, {
              coneUp: true,
              spread: 0.6,
              minSpeed: 3.0,
              maxSpeed: 8.5,
              color: '#fb923c',
              minSize: 0.28,
              maxSize: 0.58
            });
          } else {
            sfx.thunk();
            game.hookStunTimer = 0.32 * resist;
            game.hookVy = 2.6 * resist;
            game.shakeTimer = 0.16;
            game.shakeMag = 0.28;
            showToast('Bonked old junk!', 'warn');
            spawnParticles3D(game.hookX, game.hookY, 0.3, 12, {
              bubble: true,
              minSpeed: 1.5,
              maxSpeed: 4.5,
              color: '#cbd5e1',
              minSize: 0.2,
              maxSize: 0.4
            });
          }
        }
      }
    }
  }

  function updateReelingMinigame(dt) {
    const r = game.reel;
    const species = game.hookedFish.species;
    const diff = species.difficulty;
    const rodLvl = save.upgrades.rodPower || 0;

    game.targetCamPos.set(game.hookX * 0.55, game.hookY + 0.4, getAdaptiveUnderwaterZ(15.2));
    game.targetCamLook.set(game.hookX, game.hookY, 0);

    // 1. Capture bar physics (Stardew-style responsive lift + bouncy floor)
    const accel = game.isActionHeld ? 2.85 : -2.35;
    r.barVel += accel * dt;
    r.barVel = clamp(r.barVel, -1.45, 1.45);
    r.barPos += r.barVel * dt;

    const maxBarPos = 1 - r.barHeight;
    if (r.barPos < 0) {
      r.barPos = 0;
      if (r.barVel < -0.15) r.barVel = -r.barVel * 0.32;
      else r.barVel = 0;
    } else if (r.barPos > maxBarPos) {
      r.barPos = maxBarPos;
      r.barVel = 0;
    }

    // 2. Fish AI movement inside track (0.06 .. 0.94)
    r.fishMoveTimer -= dt;
    if (r.fishMoveTimer <= 0) {
      const interval = Math.max(0.28, 1.35 - diff * 0.95);
      r.fishMoveTimer = interval * (0.65 + Math.random() * 0.7);
      const jumpRange = 0.25 + diff * 0.58;
      let next = r.fishPos + (Math.random() * 2 - 1) * jumpRange;
      next = clamp(next, 0.06, 0.94);
      r.fishTarget = next;
    }

    const fishAgility = 2.4 + diff * 6.5;
    const desiredVel = (r.fishTarget - r.fishPos) * fishAgility;
    const maxFishSpeed = 0.38 + diff * 1.18;
    const clampedDesired = clamp(desiredVel, -maxFishSpeed, maxFishSpeed);
    r.fishVel += (clampedDesired - r.fishVel) * Math.min(1, dt * (5 + diff * 6));
    r.fishPos = clamp(r.fishPos + r.fishVel * dt, 0.05, 0.95);

    // 3. Overlap check
    const margin = 0.032;
    r.inZone = r.fishPos >= r.barPos - margin && r.fishPos <= r.barPos + r.barHeight + margin;

    const fillRate = (0.24 + rodLvl * 0.022) * (1.06 - diff * 0.24);
    const drainRate = Math.max(0.09, (0.17 + diff * 0.11) * (1 - rodLvl * 0.055));

    if (r.inZone) {
      r.progress = Math.min(1, r.progress + fillRate * dt);
      r.tensionShake = Math.max(0, r.tensionShake - dt * 4);
      sfx.reelTick(r.progress);
      if (Math.random() < dt * 15) {
        spawnParticles3D(game.hookX, game.hookY, 0.35, 1, {
          minSpeed: 1.0,
          maxSpeed: 3.2,
          color: '#34d399',
          minSize: 0.2,
          maxSize: 0.42
        });
      }
    } else {
      r.progress = Math.max(0, r.progress - drainRate * dt);
      r.tensionShake = Math.min(1, r.tensionShake + dt * 5);
    }

    // Animate struggling 3D fish near hook
    const struggle = r.inZone ? 0.45 : 1.05;
    const sx = Math.sin(game.time * (14 + diff * 14)) * struggle;
    const sy = Math.cos(game.time * (12 + diff * 12)) * (struggle * 0.6);
    const sz = Math.sin(game.time * 9) * 0.35;
    game.hookedFish.x = game.hookX + sx;
    game.hookedFish.y = game.hookY + sy;
    game.hookedFish.mesh.position.set(game.hookedFish.x, game.hookedFish.y, sz);
    game.hookedFish.mesh.rotation.y = Math.cos(game.time * (14 + diff * 14)) >= 0 ? 0.15 : Math.PI - 0.15;
    game.hookedFish.mesh.rotation.z = sy * 0.28;
    animate3DFishMesh(game.hookedFish.mesh, game.time, game.hookedFish.bobPhase, 2.3);

    if (r.progress >= 1) {
      completeCatch();
    } else if (r.progress <= 0) {
      fishEscaped();
    }
  }

  function updateLineAndLure3D() {
    const tip = getRodTipWorldPos3D();
    const isIdleOrCharge = game.state === STATE.IDLE || game.state === STATE.CHARGING;
    const isCasting = game.state === STATE.CASTING;

    let endX, endY, endZ;
    if (isIdleOrCharge) {
      endX = tip.x + Math.sin(game.time * 2.3) * 0.18;
      endY = tip.y - 1.45;
      endZ = tip.z + Math.cos(game.time * 1.9) * 0.08;
      bobberGroup.visible = true;
      bobberGroup.position.set(endX, endY, endZ);
      lureGroup.visible = false;
      lureLight.intensity = 0;
    } else if (isCasting) {
      endX = game.hookX;
      endY = game.hookY;
      endZ = 0;
      bobberGroup.visible = true;
      bobberGroup.position.set(endX, endY, endZ);
      lureGroup.visible = false;
      lureLight.intensity = 0;
    } else {
      endX = game.hookX;
      endY = game.hookY;
      endZ = 0;
      bobberGroup.visible = false;
      lureGroup.visible = true;
      lureGroup.position.set(endX, endY, endZ);
      lureGroup.rotation.z = clamp(-game.hookVx * 0.035, -0.4, 0.4);

      const goldLure = getLuckLevel() >= 4;
      const lureHex = goldLure ? 0xfbbf24 : 0x38bdf8;
      lureCrystalMat.color.setHex(lureHex);
      lureCrystalMat.emissive.setHex(lureHex);
      lureHaloMat.color.setHex(goldLure ? 0xfef08a : 0x7dd3fc);
      const haloScale = 2.0 + getLuckLevel() * 0.25 + Math.sin(game.time * 6) * 0.2;
      lureHalo.scale.set(haloScale, haloScale, 1);

      zapSparksGroup.visible = game.hookZapTimer > 0;
      if (zapSparksGroup.visible) {
        zapSparksGroup.rotation.x += 0.25;
        zapSparksGroup.rotation.y += 0.35;
      }

      // Lure point light brightens dynamically in deeper darker zones!
      const depthFactor = clamp(game.hookDepthMeters / 450, 0.15, 1.0);
      lureLight.color.setHex(goldLure ? 0xfde68a : 0x7dd3fc);
      lureLight.position.set(endX, endY, 2.2);
      lureLight.intensity = (1.1 + depthFactor * 3.2) + getLuckLevel() * 0.18;
    }

    // Update curved 3D fishing line vertices
    const midX = (tip.x + endX) * 0.5 + (game.state === STATE.SINKING ? -game.hookVx * 0.09 : 0);
    const midY = (tip.y + endY) * 0.5 - (isCasting ? 0.6 : 0);
    const midZ = (tip.z + endZ) * 0.5;
    const pos = lineGeo.attributes.position;
    for (let i = 0; i < LINE_PTS; i++) {
      const t = i / (LINE_PTS - 1);
      const it = 1 - t;
      const lx = it * it * tip.x + 2 * it * t * midX + t * t * endX;
      const ly = it * it * tip.y + 2 * it * t * midY + t * t * endY;
      const lz = it * it * tip.z + 2 * it * t * midZ + t * t * endZ;
      pos.setXYZ(i, lx, ly, lz);
    }
    pos.needsUpdate = true;

    if (game.state === STATE.REELING && !game.reel.inZone) {
      lineMat.color.setHex(0xfb7185);
    } else if (game.state === STATE.REELING && game.reel.inZone) {
      lineMat.color.setHex(0x6ee7b7);
    } else {
      lineMat.color.setHex(0xe2f4ff);
    }
  }

  function updateAtmosphere3D(dt, sky) {
    const camDepthM = Math.max(0, -camera.position.y / UNITS_PER_METER);
    const underwaterBlend = clamp((-camera.position.y + 1.2) / 4.2, 0, 1);

    // Background & Fog transition seamlessly from sky horizon to deep ocean zones
    const waterRGB = getWaterRGBAtDepth(camDepthM);
    const bgR = srgbToLinear(lerp(sky.bot[0], waterRGB[0], underwaterBlend) / 255);
    const bgG = srgbToLinear(lerp(sky.bot[1], waterRGB[1], underwaterBlend) / 255);
    const bgB = srgbToLinear(lerp(sky.bot[2], waterRGB[2], underwaterBlend) / 255);

    scene.background.setRGB(bgR, bgG, bgB);
    scene.fog.color.setRGB(bgR, bgG, bgB);
    scene.fog.density = lerp(0.0022, getFogDensityAtDepth(camDepthM), underwaterBlend);

    // Sky dome only needed near surface
    skyGroup.visible = underwaterBlend < 0.98;

    // Directional & Hemisphere lighting adapts to both time-of-day AND ocean depth
    const depthDim = Math.exp(-camDepthM / 220);
    const dayBright = 1 - sky.night * 0.65;
    sunLight.intensity = lerp(1.38 * dayBright, 1.25 * dayBright * depthDim + 0.08, underwaterBlend);
    sunLight.color.setRGB(
      lerp(1.0, 0.55, underwaterBlend),
      lerp(lerp(0.95, 0.78, sky.night), 0.85, underwaterBlend),
      lerp(lerp(0.84, 1.0, sky.night), 1.0, underwaterBlend)
    );
    hemiLight.intensity = lerp(1.05 * dayBright + 0.25, 0.95 * depthDim + 0.18, underwaterBlend);
    fillLight.intensity = lerp(0.42, 0.35 * depthDim + 0.1, underwaterBlend);

    // Abyssal volcanic under-glow in Abyssal Vent (580m+)
    if (camDepthM > 560) {
      const vGlow = clamp((camDepthM - 560) / 180, 0, 1);
      abyssLight.position.set(camera.position.x, camera.position.y - 16, -2);
      abyssLight.intensity = vGlow * (2.6 + Math.sin(game.time * 5.2) * 0.45);

      // Rising hydrothermal vent bubbles
      game.ventBubbleTimer -= dt;
      if (game.ventBubbleTimer <= 0) {
        game.ventBubbleTimer = 0.14;
        const bx = (Math.random() * 2 - 1) * 16;
        const by = camera.position.y - 13;
        const isEmber = Math.random() < 0.35;
        spawnParticles3D(bx, by, -3 - Math.random() * 6, 1, {
          bubble: !isEmber,
          coneUp: true,
          spread: 0.2,
          minSpeed: 3.5,
          maxSpeed: 6.5,
          minSize: isEmber ? 0.28 : 0.25,
          maxSize: isEmber ? 0.52 : 0.55,
          color: isEmber ? '#fb923c' : '#fed7aa',
          minLife: 1.4,
          maxLife: 2.5
        });
      }
    } else {
      abyssLight.intensity = 0;
    }

    // Sunbeams shimmer in upper 280m
    const beamFade = clamp(1 - camDepthM / 280, 0, 1) * (1 - sky.night * 0.75);
    sunbeamGroup.visible = beamFade > 0.02;
    if (sunbeamGroup.visible) {
      sunbeamMat.opacity = 0.24 * beamFade;
      for (const b of sunbeams) {
        b.mesh.position.x = b.baseX + Math.sin(game.time * 0.55 + b.phase) * 1.6;
      }
    }

    // Sway reef kelp
    if (camDepthM < 190) {
      for (const k of kelpFronds) {
        k.mesh.rotation.z = Math.sin(game.time * 1.9 + k.phase) * 0.22;
      }
    }

    // Pulse magma vents
    if (camDepthM > 540) {
      for (const v of ventGlowMeshes) {
        v.mesh.scale.setScalar(0.92 + Math.sin(game.time * 4.5 + v.phase) * 0.14);
      }
    }

    // Background reef fish schools glide lazily
    if (camDepthM < 340) {
      for (const s of bgSchools) {
        s.group.position.x += s.dir * s.speed * dt;
        if (s.group.position.x > 26) { s.group.position.x = 26; s.dir = -1; s.group.rotation.y = Math.PI; }
        if (s.group.position.x < -26) { s.group.position.x = -26; s.dir = 1; s.group.rotation.y = 0; }
      }
    }

    // Ambient underwater floating plankton / bioluminescent motes wrapping around camera
    motePoints.visible = camera.position.y < 1.5;
    if (motePoints.visible) {
      if (camDepthM < 150) moteMat.color.setHex(0xd7f5ff);
      else if (camDepthM < 350) moteMat.color.setHex(0x7dd3fc);
      else if (camDepthM < 600) moteMat.color.setHex(0xc084fc);
      else moteMat.color.setHex(0xfb923c);

      const pos = moteGeo.attributes.position;
      const centerY = Math.min(-6, camera.position.y);
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = moteRelOffsets[i];
        m.y += m.speedY * dt;
        if (m.y > 16) m.y -= 32;
        const wy = centerY + m.y;
        const clampedY = wy > -0.6 ? wy - 32 : wy;
        pos.setXYZ(
          i,
          m.x + Math.sin(game.time * 1.1 + m.phase) * 0.65,
          clampedY,
          m.z
        );
      }
      pos.needsUpdate = true;
    }
  }

  // =========================================================================
  // 2D HUD OVERLAY RENDERER (Cast Bar, Reeling Minigame, Bite !, Zone Lines)
  // =========================================================================
  function render2DOverlays() {
    hudCtx.clearRect(0, 0, viewW, viewH);

    // Subtle Depth Zone Boundary Lines when diving underwater
    if (
      game.state === STATE.SINKING ||
      game.state === STATE.ASCENDING ||
      game.state === STATE.RETRACTING
    ) {
      for (const z of ZONES) {
        if (z.minDepth === 0) continue;
        const pt = projectToScreen(0, -z.minDepth * UNITS_PER_METER, 0);
        if (pt.visible && pt.y > 68 && pt.y < viewH - 50) {
          hudCtx.save();
          hudCtx.strokeStyle = `${z.color}55`;
          hudCtx.lineWidth = 1.5;
          hudCtx.setLineDash([8, 8]);
          hudCtx.beginPath();
          hudCtx.moveTo(64, pt.y);
          hudCtx.lineTo(viewW - 24, pt.y);
          hudCtx.stroke();
          hudCtx.setLineDash([]);

          hudCtx.fillStyle = `${z.color}dd`;
          hudCtx.font = '700 12px "Segoe UI", system-ui, sans-serif';
          hudCtx.fillText(`\u25BC ${z.name.toUpperCase()} (${z.minDepth}m)`, 74, pt.y - 7);
          hudCtx.restore();
        }
      }
    }

    if (game.state === STATE.CHARGING) {
      drawCastPowerMeter();
    }

    if (game.state === STATE.BITE) {
      drawBiteExclamation();
    }

    if (game.state === STATE.REELING) {
      drawReelingMinigameUI();
    }
  }

  function drawCastPowerMeter() {
    const tip = getRodTipWorldPos3D();
    const tipScreen = projectToScreen(tip.x, tip.y, tip.z);
    const barW = 20;
    const barH = 148;
    const x = clamp(tipScreen.x + 28, 24, viewW - barW - 24);
    const y = clamp(tipScreen.y - 50, 95, viewH - barH - 80);

    hudCtx.save();
    hudCtx.fillStyle = 'rgba(6, 18, 36, 0.86)';
    hudCtx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    hudCtx.lineWidth = 2;
    hudCtx.beginPath();
    hudCtx.roundRect(x - 6, y - 6, barW + 12, barH + 12, 12);
    hudCtx.fill();
    hudCtx.stroke();

    // Sweet spot zone (0.78 - 0.97)
    const sweetTop = y + barH * (1 - 0.97);
    const sweetH = barH * (0.97 - 0.78);
    hudCtx.fillStyle = 'rgba(251, 191, 36, 0.28)';
    hudCtx.fillRect(x, sweetTop, barW, sweetH);

    // Fill bar
    const fillH = barH * game.castPower;
    const grad = hudCtx.createLinearGradient(0, y + barH, 0, y);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.7, '#34d399');
    grad.addColorStop(0.9, '#fbbf24');
    grad.addColorStop(1, '#fb7185');
    hudCtx.fillStyle = grad;
    hudCtx.beginPath();
    hudCtx.roundRect(x, y + barH - fillH, barW, fillH, 6);
    hudCtx.fill();

    hudCtx.strokeStyle = '#fef08a';
    hudCtx.lineWidth = 1.5;
    hudCtx.beginPath();
    hudCtx.moveTo(x - 2, sweetTop);
    hudCtx.lineTo(x + barW + 2, sweetTop);
    hudCtx.moveTo(x - 2, sweetTop + sweetH);
    hudCtx.lineTo(x + barW + 2, sweetTop + sweetH);
    hudCtx.stroke();

    hudCtx.fillStyle = '#f0f9ff';
    hudCtx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    hudCtx.textAlign = 'center';
    hudCtx.fillText('CAST', x + barW / 2, y - 12);
    hudCtx.restore();
  }

  function drawBiteExclamation() {
    const pt = projectToScreen(game.hookX, game.hookY + 1.2, 0);
    hudCtx.save();
    const bx = pt.x;
    const by = pt.y - 26 - Math.sin((0.52 - game.biteTimer) * 9) * 10;
    hudCtx.shadowColor = '#fbbf24';
    hudCtx.shadowBlur = 18;
    hudCtx.fillStyle = '#fef08a';
    hudCtx.strokeStyle = '#78350f';
    hudCtx.lineWidth = 4;
    hudCtx.font = '900 42px "Segoe UI", system-ui, sans-serif';
    hudCtx.textAlign = 'center';
    hudCtx.strokeText('!', bx, by);
    hudCtx.fillText('!', bx, by);
    hudCtx.restore();
  }

  function drawReelingMinigameUI() {
    const r = game.reel;
    const species = game.hookedFish.species;
    const rarityColor = RARITY_INFO[species.rarity].color;

    const trackH = Math.min(340, viewH * 0.56);
    const trackW = 38;
    const progW = 14;
    const panelW = trackW + progW + 32;
    const panelH = trackH + 46;

    const hookScreen = projectToScreen(game.hookX, game.hookY, 0);
    let px = hookScreen.x + 88;
    if (px + panelW > viewW - 22) px = hookScreen.x - panelW - 88;
    px = clamp(px, 22, viewW - panelW - 22);
    const py = clamp(viewH * 0.5 - panelH * 0.5, 82, viewH - panelH - 72);

    const shakeX = !r.inZone ? (Math.random() - 0.5) * 4 * r.tensionShake : 0;

    hudCtx.save();
    hudCtx.translate(px + shakeX, py);

    // Outer Glass Panel
    hudCtx.fillStyle = 'rgba(6, 18, 36, 0.90)';
    hudCtx.strokeStyle = r.inZone ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 113, 133, 0.9)';
    hudCtx.lineWidth = 2.2;
    hudCtx.beginPath();
    hudCtx.roundRect(0, 0, panelW, panelH, 16);
    hudCtx.fill();
    hudCtx.stroke();

    // Header label
    hudCtx.fillStyle = rarityColor;
    hudCtx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    hudCtx.textAlign = 'center';
    hudCtx.fillText(RARITY_INFO[species.rarity].label.toUpperCase(), panelW * 0.5, 19);

    const tx = 12;
    const ty = 28;

    // Track background
    const trackGrad = hudCtx.createLinearGradient(0, ty, 0, ty + trackH);
    trackGrad.addColorStop(0, '#0a2540');
    trackGrad.addColorStop(1, '#041020');
    hudCtx.fillStyle = trackGrad;
    hudCtx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
    hudCtx.lineWidth = 1.5;
    hudCtx.beginPath();
    hudCtx.roundRect(tx, ty, trackW, trackH, 10);
    hudCtx.fill();
    hudCtx.stroke();

    // Capture Bar (0 = bottom, 1 = top)
    const barPixelH = trackH * r.barHeight;
    const barTopY = ty + trackH * (1 - r.barPos - r.barHeight);
    hudCtx.save();
    hudCtx.fillStyle = r.inZone ? 'rgba(52, 211, 153, 0.65)' : 'rgba(251, 191, 36, 0.42)';
    hudCtx.strokeStyle = r.inZone ? '#6ee7b7' : '#fde047';
    hudCtx.lineWidth = 2;
    if (r.inZone) {
      hudCtx.shadowColor = '#34d399';
      hudCtx.shadowBlur = 12;
    }
    hudCtx.beginPath();
    hudCtx.roundRect(tx + 3, barTopY, trackW - 6, barPixelH, 7);
    hudCtx.fill();
    hudCtx.stroke();
    hudCtx.restore();

    // Fish Icon inside Track
    const fishY = ty + trackH * (1 - r.fishPos);
    hudCtx.save();
    hudCtx.translate(tx + trackW * 0.5, fishY);
    hudCtx.fillStyle = `${rarityColor}44`;
    hudCtx.beginPath();
    hudCtx.arc(0, 0, 14, 0, Math.PI * 2);
    hudCtx.fill();

    hudCtx.fillStyle = rarityColor;
    hudCtx.strokeStyle = '#ffffff';
    hudCtx.lineWidth = 1.6;
    hudCtx.beginPath();
    hudCtx.ellipse(2, 0, 10, 6.5, 0, 0, Math.PI * 2);
    hudCtx.fill();
    hudCtx.stroke();
    hudCtx.beginPath();
    hudCtx.moveTo(-7, 0);
    hudCtx.lineTo(-14, -5.5);
    hudCtx.lineTo(-14, 5.5);
    hudCtx.closePath();
    hudCtx.fill();
    hudCtx.fillStyle = '#090d16';
    hudCtx.beginPath();
    hudCtx.arc(7, -1.5, 1.8, 0, Math.PI * 2);
    hudCtx.fill();
    hudCtx.restore();

    // Catch Progress Meter (Right column)
    const mx = tx + trackW + 9;
    hudCtx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    hudCtx.beginPath();
    hudCtx.roundRect(mx, ty, progW, trackH, 7);
    hudCtx.fill();

    const pFillH = trackH * r.progress;
    const pGrad = hudCtx.createLinearGradient(0, ty + trackH, 0, ty);
    pGrad.addColorStop(0, '#fb7185');
    pGrad.addColorStop(0.45, '#fbbf24');
    pGrad.addColorStop(1, '#34d399');
    hudCtx.fillStyle = pGrad;
    hudCtx.beginPath();
    hudCtx.roundRect(mx, ty + trackH - pFillH, progW, pFillH, 7);
    hudCtx.fill();

    hudCtx.restore();
  }

  // =========================================================================
  // MAIN RENDER & LOOP BOOTSTRAP
  // =========================================================================
  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    update(dt);
    renderer.render(scene, camera);
    render2DOverlays();
    requestAnimationFrame(loop);
  }

  updateHUD();
  requestAnimationFrame(loop);
})();
