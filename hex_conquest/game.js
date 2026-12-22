(() => {
  'use strict';

  // ==================== CONSTANTS & CONFIG ====================
  const MAX_TROOPS = 12;
  const COSTS = {
    recruit: 6,
    farm: 10,
    fort: 12,
  };
  const FARM_INCOME = 2;
  const PLUNDER_GOLD = 2;
  const STARTING_GOLD = 14;
  const STORAGE_KEY = 'hex_conquest_stats_v1';

  const FACTIONS = [
    {
      id: 0,
      name: 'Azure',
      title: 'Azure Kingdom',
      isHuman: true,
      fill: '#2563eb',
      fillTop: '#3b82f6',
      fillDark: '#173782',
      stroke: '#93c5fd',
      borderOuter: '#172e6e',
      badgeBg: '#1d4ed8',
      text: '#eff6ff',
      glow: 'rgba(96, 165, 250, 0.55)',
      turfTop: '#5f9e7e',
      turfBot: '#387492',
      tintOverlay: 'rgba(37, 118, 238, 0.34)',
      ribbonGlow: 'rgba(56, 189, 248, 0.52)',
      ribbonCore: '#60c5ff',
      ribbonHot: '#e0f7ff',
      roofTop: '#3b82f6',
      roofDark: '#1d4ed8',
      flagColor: '#60a5fa',
    },
    {
      id: 1,
      name: 'Crimson',
      title: 'Crimson Empire',
      isHuman: false,
      fill: '#dc2626',
      fillTop: '#ef4444',
      fillDark: '#7f1d1d',
      stroke: '#fca5a5',
      borderOuter: '#6b1818',
      badgeBg: '#b91c1c',
      text: '#fef2f2',
      glow: 'rgba(248, 113, 113, 0.55)',
      turfTop: '#a76e52',
      turfBot: '#8b413d',
      tintOverlay: 'rgba(220, 48, 48, 0.34)',
      ribbonGlow: 'rgba(251, 113, 85, 0.54)',
      ribbonCore: '#ff6b57',
      ribbonHot: '#ffe6dc',
      roofTop: '#ef4444',
      roofDark: '#991b1b',
      flagColor: '#f87171',
    },
    {
      id: 2,
      name: 'Amber',
      title: 'Amber Dominion',
      isHuman: false,
      fill: '#d97706',
      fillTop: '#f59e0b',
      fillDark: '#78350f',
      stroke: '#fde68a',
      borderOuter: '#6d350d',
      badgeBg: '#b45309',
      text: '#fffbeb',
      glow: 'rgba(251, 191, 36, 0.55)',
      turfTop: '#b79e42',
      turfBot: '#946e26',
      tintOverlay: 'rgba(234, 152, 18, 0.32)',
      ribbonGlow: 'rgba(251, 191, 36, 0.52)',
      ribbonCore: '#fbbf24',
      ribbonHot: '#fef9c3',
      roofTop: '#f59e0b',
      roofDark: '#b45309',
      flagColor: '#fcd34d',
    },
    {
      id: 3,
      name: 'Emerald',
      title: 'Emerald League',
      isHuman: false,
      fill: '#059669',
      fillTop: '#10b981',
      fillDark: '#064e3b',
      stroke: '#a7f3d0',
      borderOuter: '#064e3b',
      badgeBg: '#047857',
      text: '#ecfdf5',
      glow: 'rgba(52, 211, 153, 0.55)',
      turfTop: '#4aa86f',
      turfBot: '#217d5a',
      tintOverlay: 'rgba(16, 185, 129, 0.32)',
      ribbonGlow: 'rgba(52, 211, 153, 0.52)',
      ribbonCore: '#34d399',
      ribbonHot: '#d1fae5',
      roofTop: '#10b981',
      roofDark: '#047857',
      flagColor: '#6ee7b7',
    },
  ];

  const NEUTRAL_STYLE = {
    name: 'Neutral',
    fill: '#6b8546',
    fillTop: '#8aa35c',
    fillDark: '#3f4f32',
    stroke: '#cbd5c0',
    borderOuter: '#394630',
    badgeBg: '#475569',
    text: '#e2e8f0',
    glow: 'rgba(148, 163, 184, 0.35)',
    turfTop: '#96b359',
    turfBot: '#6f8e3d',
    tintOverlay: 'rgba(120, 148, 72, 0.08)',
    ribbonGlow: 'rgba(180, 196, 156, 0.16)',
    ribbonCore: '#b8c4a0',
    ribbonHot: '#eef2e3',
    roofTop: '#78716c',
    roofDark: '#44403c',
    flagColor: '#cbd5e1',
  };

  const MAP_PRESETS = {
    small:  { rx: 5, ry: 3, minHexes: 28, maxHexes: 36, label: 'Skirmish' },
    medium: { rx: 6, ry: 4, minHexes: 48, maxHexes: 60, label: 'Continent' },
    large:  { rx: 8, ry: 5, minHexes: 74, maxHexes: 92, label: 'Empire' },
  };

  // Axial directions for pointy-top hexes
  // Edge i corresponds to vertices i and (i+1)%6 in pointy-top layout:
  // Corner angles: 30°, 90°, 150°, 210°, 270°, 330° (i = 0..5)
  // Edge mid-normals point toward: 60° (0,+1), 120° (-1,+1), 180° (-1,0), 240° (0,-1), 300° (+1,-1), 0° (+1,0)
  const HEX_DIRS = [
    { q: 0,  r: 1  }, // edge 0 (bottom-right)
    { q: -1, r: 1  }, // edge 1 (bottom-left)
    { q: -1, r: 0  }, // edge 2 (left)
    { q: 0,  r: -1 }, // edge 3 (top-left)
    { q: 1,  r: -1 }, // edge 4 (top-right)
    { q: 1,  r: 0  }, // edge 5 (right)
  ];

  const SQRT3 = Math.sqrt(3);

  // ==================== EXACT DICE WIN PROBABILITY TABLE ====================
  // Precompute exact probability that sum of A d6 > sum of D d6 (A: 1..12, D: 1..13)
  const WIN_PROB = (() => {
    const maxDice = MAX_TROOPS + 2;
    const dist = [];
    dist[0] = [1];
    for (let n = 1; n <= maxDice; n++) {
      const prev = dist[n - 1];
      const next = new Array(n * 6 + 1).fill(0);
      for (let s = 0; s < prev.length; s++) {
        if (!prev[s]) continue;
        for (let f = 1; f <= 6; f++) {
          next[s + f] += prev[s] / 6;
        }
      }
      dist[n] = next;
    }

    const table = Array.from({ length: maxDice + 1 }, () => new Array(maxDice + 1).fill(0));
    for (let a = 1; a <= maxDice; a++) {
      for (let d = 1; d <= maxDice; d++) {
        const da = dist[a];
        const dd = dist[d];
        let win = 0;
        let cumDef = 0;
        for (let sa = 1; sa < da.length; sa++) {
          if (sa - 1 < dd.length) cumDef += dd[sa - 1];
          win += da[sa] * cumDef;
        }
        table[a][d] = win;
      }
    }
    return table;
  })();

  function getWinChance(atkTroops, defTroops, hasFort) {
    const a = Math.max(1, Math.min(MAX_TROOPS, atkTroops));
    const d = Math.max(1, Math.min(MAX_TROOPS + 1, defTroops + (hasFort ? 1 : 0)));
    return WIN_PROB[a][d];
  }

  // ==================== PROCEDURAL WEB AUDIO ENGINE ====================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted = localStorage.getItem('hex_conquest_muted') === '1';
      } catch (_) {}
    }

    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem('hex_conquest_muted', this.muted ? '1' : '0');
      } catch (_) {}
      if (!this.muted) {
        this.init();
        this.click();
      }
      return this.muted;
    }

    _tone(freq, dur, type = 'triangle', vol = 0.14, delay = 0, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    _noise(dur, vol = 0.1, freq = 1400, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(1.4, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    click() {
      this._tone(420, 0.055, 'triangle', 0.11, 0, 260);
    }

    select() {
      this._tone(520, 0.07, 'sine', 0.1, 0, 680);
    }

    march() {
      this._tone(135, 0.11, 'sine', 0.18, 0, 68);
      this._tone(160, 0.09, 'triangle', 0.1, 0.07, 82);
    }

    clash() {
      // Dice rattle + metallic blade ring
      this._noise(0.09, 0.12, 2200, 0);
      this._noise(0.11, 0.1, 3100, 0.04);
      this._tone(920, 0.16, 'sawtooth', 0.055, 0.02, 540);
      this._tone(1480, 0.14, 'triangle', 0.05, 0.03, 980);
    }

    capture() {
      this._tone(440, 0.11, 'triangle', 0.12, 0.02);
      this._tone(554.37, 0.12, 'triangle', 0.12, 0.09);
      this._tone(659.25, 0.22, 'triangle', 0.14, 0.16);
    }

    repel() {
      this._tone(210, 0.12, 'sawtooth', 0.09, 0.02, 130);
      this._tone(150, 0.18, 'triangle', 0.12, 0.09, 95);
    }

    coin() {
      this._tone(1174.66, 0.09, 'sine', 0.1, 0);
      this._tone(1567.98, 0.18, 'sine', 0.11, 0.06);
    }

    build() {
      this._tone(260, 0.07, 'square', 0.07, 0, 180);
      this._tone(390, 0.11, 'triangle', 0.11, 0.07, 520);
    }

    reinforce() {
      this._tone(587.33, 0.08, 'sine', 0.08, 0, 740);
    }

    turnHorn() {
      this._tone(220, 0.24, 'sawtooth', 0.06, 0, 224);
      this._tone(329.63, 0.34, 'triangle', 0.11, 0.09, 332);
    }

    eliminated() {
      this._tone(146.83, 0.35, 'sawtooth', 0.1, 0, 110);
      this._tone(110, 0.45, 'triangle', 0.14, 0.14, 82);
    }

    victory() {
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((n, i) => {
        this._tone(n, i === 3 ? 0.65 : 0.18, 'triangle', 0.13, i * 0.11);
      });
      this._tone(392, 0.7, 'sine', 0.09, 0.33);
    }

    defeat() {
      const notes = [329.63, 293.66, 261.63, 220];
      notes.forEach((n, i) => {
        this._tone(n, i === 3 ? 0.65 : 0.2, 'triangle', 0.12, i * 0.15);
      });
    }
  }

  const sfx = new SoundEngine();

  // ==================== CAREER STATS (localStorage) ====================
  function loadStats() {
    const fallback = { games: 0, wins: 0, streak: 0, bestTurns: null };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        games: Number(parsed.games) || 0,
        wins: Number(parsed.wins) || 0,
        streak: Number(parsed.streak) || 0,
        bestTurns: parsed.bestTurns ? Number(parsed.bestTurns) : null,
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveStats(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  let careerStats = loadStats();

  // ==================== DOM REFERENCES ====================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const elHudTop = document.getElementById('hudTop');
  const elHudBottom = document.getElementById('hudBottom');
  const elTurnBadge = document.getElementById('turnBadge');
  const elPhaseDot = document.getElementById('phaseDot');
  const elPhaseText = document.getElementById('phaseText');
  const elPowerLegend = document.getElementById('powerLegend');
  const elGoldValue = document.getElementById('goldValue');
  const elIncomeValue = document.getElementById('incomeValue');
  const elTerritoryValue = document.getElementById('territoryValue');
  const elWinsValue = document.getElementById('winsValue');

  const btnSpeed = document.getElementById('btnSpeed');
  const btnNewMap = document.getElementById('btnNewMap');
  const btnMute = document.getElementById('btnMute');

  const elSelOwnerDot = document.getElementById('selOwnerDot');
  const elSelTitle = document.getElementById('selTitle');
  const elSelStats = document.getElementById('selStats');
  const btnRecruit = document.getElementById('btnRecruit');
  const btnFarm = document.getElementById('btnFarm');
  const btnFort = document.getElementById('btnFort');
  const elRealmHint = document.getElementById('realmHint');
  const btnEndTurn = document.getElementById('btnEndTurn');

  const elTooltip = document.getElementById('hexTooltip');
  const elToastContainer = document.getElementById('toastContainer');

  const elTitleOverlay = document.getElementById('titleOverlay');
  const elTitleStats = document.getElementById('titleStats');
  const btnStartCampaign = document.getElementById('btnStartCampaign');

  const elResultOverlay = document.getElementById('resultOverlay');
  const elResultCrest = document.getElementById('resultCrest');
  const elResultTitle = document.getElementById('resultTitle');
  const elResultSubtitle = document.getElementById('resultSubtitle');
  const elResultStatsGrid = document.getElementById('resultStatsGrid');
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const btnMainMenu = document.getElementById('btnMainMenu');

  // ==================== GAME STATE ====================
  const state = {
    mode: 'title', // 'title' | 'playing' | 'ended'
    mapSize: 'medium',
    difficulty: 'normal',
    aiFast: false,
    sessionId: 0,

    hexes: [],
    hexMap: new Map(),

    turn: 1,
    activeFaction: 0, // 0..3
    isProcessingTurn: false,

    factions: [], // runtime data per faction: { id, gold, alive, peakIncome }
    selectedKey: null,
    hoveredKey: null,
    mouseX: 0,
    mouseY: 0,

    // Match tracking for summary
    matchStats: {
      battlesFought: 0,
      battlesWon: 0,
      captured: 0,
      peakIncome: 0,
    },

    // Camera / layout
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    hexSize: 42,
    offsetX: 0,
    offsetY: 0,
    shakeTime: 0,
    shakeIntensity: 0,

    // Visual effects
    particles: [],
    coins: [],
    diceFx: [],
    popups: [],
    clashAnims: [],
    captureWaves: [],
    clouds: [],
    sparkles: [],
    time: 0,
  };

  // Initialize drifting cloud shadows & sunlit sea glints
  function initAtmosphere() {
    state.clouds = [];
    for (let i = 0; i < 6; i++) {
      state.clouds.push({
        u: Math.random(),
        v: Math.random(),
        rx: 130 + Math.random() * 140,
        ry: 55 + Math.random() * 55,
        speed: 0.008 + Math.random() * 0.009,
        alpha: 0.045 + Math.random() * 0.04,
        rot: -0.25 + Math.random() * 0.3,
      });
    }
    state.sparkles = [];
    for (let i = 0; i < 42; i++) {
      state.sparkles.push({
        u: Math.random(),
        v: Math.random(),
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 2.2,
        size: 1.5 + Math.random() * 2.6,
      });
    }
  }
  initAtmosphere();

  // ==================== HEX MATH HELPERS ====================
  function hexKey(q, r) {
    return `${q},${r}`;
  }

  function hexDistance(a, b) {
    const dq = a.q - b.q;
    const dr = a.r - b.r;
    return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
  }

  function axialToPixel(q, r, size = state.hexSize) {
    return {
      x: size * SQRT3 * (q + r * 0.5) + state.offsetX,
      y: size * 1.5 * r + state.offsetY,
    };
  }

  function pixelToAxial(px, py) {
    const x = px - state.offsetX;
    const y = py - state.offsetY;
    const q = ((SQRT3 / 3) * x - (1 / 3) * y) / state.hexSize;
    const r = ((2 / 3) * y) / state.hexSize;
    return axialRound(q, r);
  }

  function axialRound(fq, fr) {
    const fs = -fq - fr;
    let rq = Math.round(fq);
    let rr = Math.round(fr);
    let rs = Math.round(fs);
    const dq = Math.abs(rq - fq);
    const dr = Math.abs(rr - fr);
    const ds = Math.abs(rs - fs);
    if (dq > dr && dq > ds) {
      rq = -rr - rs;
    } else if (dr > ds) {
      rr = -rq - rs;
    }
    return { q: rq, r: rr };
  }

  function getNeighbors(hex) {
    const res = [];
    for (let i = 0; i < 6; i++) {
      const n = state.hexMap.get(hexKey(hex.q + HEX_DIRS[i].q, hex.r + HEX_DIRS[i].r));
      if (n) res.push(n);
    }
    return res;
  }

  function areAdjacent(a, b) {
    return hexDistance(a, b) === 1;
  }

  function getFactionStyle(ownerId) {
    return ownerId >= 0 ? FACTIONS[ownerId] : NEUTRAL_STYLE;
  }

  // ==================== PROCEDURAL ARCHIPELAGO MAP GENERATOR ====================
  function generateMap(sizeKey) {
    const preset = MAP_PRESETS[sizeKey] || MAP_PRESETS.medium;
    let bestMap = null;

    for (let attempt = 0; attempt < 24; attempt++) {
      const seed = Math.random() * 10000;
      const candidates = new Map();

      // Create widescreen elliptical candidate field
      const pad = 2;
      for (let r = -preset.ry - pad; r <= preset.ry + pad; r++) {
        for (let q = -preset.rx - pad; q <= preset.rx + pad; q++) {
          // Convert axial to normalized 2D coords to get balanced oval footprint
          const nx = (q + r * 0.5) / preset.rx;
          const ny = (r * 0.866) / preset.ry;
          const dist2 = nx * nx + ny * ny;
          if (dist2 > 1.25) continue;

          // Multi-frequency organic coastline noise
          const angle = Math.atan2(ny, nx);
          const wave1 = Math.sin(angle * 3 + seed) * 0.16;
          const wave2 = Math.cos(angle * 5 - seed * 1.7) * 0.1;
          const localNoise =
            Math.sin(q * 1.37 + r * 0.83 + seed) * 0.17 +
            Math.cos(q * 0.61 - r * 1.49 + seed * 0.5) * 0.14;

          // Create occasional inner bay / cove for tactical chokepoints
          const threshold = 0.86 + wave1 + wave2 + localNoise;
          if (dist2 < threshold) {
            candidates.set(hexKey(q, r), { q, r });
          }
        }
      }

      // Carve 1-3 small interior sea pockets on medium/large maps for archipelago flavor
      if (sizeKey !== 'small' && candidates.size > preset.minHexes + 6) {
        const pockets = sizeKey === 'large' ? 3 : 2;
        const keys = Array.from(candidates.keys());
        for (let p = 0; p < pockets; p++) {
          const pick = candidates.get(keys[Math.floor(Math.random() * keys.length)]);
          if (!pick) continue;
          if (Math.abs(pick.q) + Math.abs(pick.r) <= 1) continue; // keep center bridgeable
          candidates.delete(hexKey(pick.q, pick.r));
          if (Math.random() < 0.65) {
            const d = HEX_DIRS[Math.floor(Math.random() * 6)];
            candidates.delete(hexKey(pick.q + d.q, pick.r + d.r));
          }
        }
      }

      // Extract largest connected component so every hex is reachable
      const visited = new Set();
      let largestComp = [];
      for (const [k, cell] of candidates.entries()) {
        if (visited.has(k)) continue;
        const comp = [];
        const queue = [cell];
        visited.add(k);
        while (queue.length) {
          const cur = queue.shift();
          comp.push(cur);
          for (const d of HEX_DIRS) {
            const nk = hexKey(cur.q + d.q, cur.r + d.r);
            if (candidates.has(nk) && !visited.has(nk)) {
              visited.add(nk);
              queue.push(candidates.get(nk));
            }
          }
        }
        if (comp.length > largestComp.length) {
          largestComp = comp;
        }
      }

      if (largestComp.length >= preset.minHexes && largestComp.length <= preset.maxHexes + 8) {
        bestMap = largestComp;
        break;
      }
      if (!bestMap || Math.abs(largestComp.length - preset.minHexes) < Math.abs(bestMap.length - preset.minHexes)) {
        bestMap = largestComp;
      }
    }

    // Trim excess edge hexes if slightly over maxHexes while keeping connectivity
    const cellMap = new Map();
    for (const c of bestMap) cellMap.set(hexKey(c.q, c.r), c);

    // Build final hex objects with deterministic diorama props
    state.hexes = [];
    state.hexMap = new Map();
    const hash2d = (q, r, salt) => {
      const v = Math.sin(q * 127.1 + r * 311.7 + salt * 74.7) * 43758.5453123;
      return v - Math.floor(v);
    };

    for (const c of cellMap.values()) {
      const h1 = hash2d(c.q, c.r, 1);
      const h2 = hash2d(c.q, c.r, 2);
      const h3 = hash2d(c.q, c.r, 3);
      const h4 = hash2d(c.q, c.r, 4);

      // Handcrafted miniature pine trees tucked neatly in hex corners
      const trees = [];
      const rockCrag = h2 > 0.78 && h1 < 0.55;
      if (!rockCrag) {
        const treeSlots = [
          { dx: -0.52, dy: -0.22, s: 0.92, side: 'left' },
          { dx: -0.36, dy: -0.46, s: 0.84, side: 'left' },
          { dx: 0.46, dy: -0.26, s: 0.9, side: 'right' },
          { dx: 0.28, dy: -0.5, s: 0.8, side: 'right' },
          { dx: -0.44, dy: 0.28, s: 0.82, side: 'bottom' },
          { dx: 0.46, dy: 0.24, s: 0.85, side: 'bottom' },
        ];
        const count = h1 < 0.28 ? 3 : h1 < 0.65 ? 2 : 1;
        const startIdx = Math.floor(h3 * treeSlots.length);
        for (let tIdx = 0; tIdx < count; tIdx++) {
          const slot = treeSlots[(startIdx + tIdx * 2) % treeSlots.length];
          const jx = (hash2d(c.q, c.r, 10 + tIdx) - 0.5) * 0.08;
          const jy = (hash2d(c.q, c.r, 20 + tIdx) - 0.5) * 0.08;
          trees.push({
            dx: slot.dx + jx,
            dy: slot.dy + jy,
            s: slot.s * (0.85 + hash2d(c.q, c.r, 30 + tIdx) * 0.3),
            side: slot.side,
            tint: hash2d(c.q, c.r, 40 + tIdx),
          });
        }
      }

      // Tiny meadow flowers & grass tufts
      const tufts = [];
      for (let fIdx = 0; fIdx < 4; fIdx++) {
        const ang = hash2d(c.q, c.r, 50 + fIdx) * Math.PI * 2;
        const rad = 0.22 + hash2d(c.q, c.r, 60 + fIdx) * 0.48;
        tufts.push({
          dx: Math.cos(ang) * rad,
          dy: Math.sin(ang) * rad,
          flower: hash2d(c.q, c.r, 70 + fIdx) > 0.62,
          fColor: hash2d(c.q, c.r, 80 + fIdx) > 0.5 ? '#fef08a' : '#ffffff',
        });
      }

      const h = {
        q: c.q,
        r: c.r,
        key: hexKey(c.q, c.r),
        owner: -1,
        troops: 1,
        farm: false,
        fort: false,
        transferredIn: false,
        shade: (Math.sin(c.q * 12.9898 + c.r * 78.233) * 43758.5453) % 1,
        pulse: 0,
        decor: {
          trees,
          rockCrag,
          rockSide: h3 > 0.5 ? 1 : -1,
          tufts,
          windPhase: h1 * Math.PI * 2,
          flagPhase: h2 * Math.PI * 2,
          cliffSeed: h4,
        },
      };
      state.hexes.push(h);
      state.hexMap.set(h.key, h);
    }

    // Painter's order (top rows first, then left-to-right) for authentic 3D diorama overlap
    state.hexes.sort((a, b) => (a.r - b.r) || (a.q - b.q));

    // Place 4 Faction Capitals as far apart as possible
    const capitals = pickSpacedCapitals(state.hexes, 4);

    // Initialize faction states
    state.factions = FACTIONS.map((f) => ({
      id: f.id,
      gold: STARTING_GOLD,
      alive: true,
      peakIncome: 0,
    }));

    // Assign each faction its capital + 2 adjacent starter hexes
    const claimed = new Set();
    capitals.forEach((cap, fId) => {
      cap.owner = fId;
      cap.troops = 4;
      cap.farm = true; // every realm starts with a capital farm
      cap.fort = false;
      claimed.add(cap.key);
    });

    capitals.forEach((cap, fId) => {
      const nbrs = getNeighbors(cap)
        .filter((n) => !claimed.has(n.key))
        .sort(() => Math.random() - 0.5);
      let added = 0;
      for (const n of nbrs) {
        if (added >= 2) break;
        n.owner = fId;
        n.troops = added === 0 ? 3 : 2;
        claimed.add(n.key);
        added++;
      }
      // Fallback if capital was on a narrow peninsula with only 1 neighbor
      if (added < 2) {
        const ownedNow = state.hexes.filter((h) => h.owner === fId);
        for (const oh of ownedNow) {
          for (const n of getNeighbors(oh)) {
            if (!claimed.has(n.key) && added < 2) {
              n.owner = fId;
              n.troops = 2;
              claimed.add(n.key);
              added++;
            }
          }
        }
      }
    });

    // Populate neutral hexes with varied garrisons & occasional neutral treasures (Farms/Forts)
    for (const h of state.hexes) {
      if (h.owner === -1) {
        const distFromEdge = getNeighbors(h).length;
        const roll = Math.random();
        if (roll < 0.45) h.troops = 1;
        else if (roll < 0.84) h.troops = 2;
        else h.troops = 3;

        // Occasional ancient ruins/farms/forts on neutral tiles as strategic objectives
        if (distFromEdge >= 5 && Math.random() < 0.12) {
          h.fort = true;
          h.troops = Math.max(h.troops, 2);
        } else if (Math.random() < 0.1) {
          h.farm = true;
        }
      }
    }

    fitCamera();
  }

  function pickSpacedCapitals(hexes, count) {
    // Pick a random outer/coastal hex first, then farthest-point sampling
    const coastal = hexes.filter((h) => getNeighbors(h).length <= 4);
    const pool = coastal.length >= count ? coastal : hexes;
    const chosen = [pool[Math.floor(Math.random() * pool.length)]];

    while (chosen.length < count) {
      let best = null;
      let bestMinDist = -1;
      for (const h of hexes) {
        if (chosen.includes(h)) continue;
        let minDist = Infinity;
        for (const c of chosen) {
          const d = hexDistance(h, c);
          if (d < minDist) minDist = d;
        }
        // Slight preference for hexes with at least 2 neighbors
        const degBonus = getNeighbors(h).length >= 2 ? 0.35 : 0;
        const score = minDist + degBonus + Math.random() * 0.15;
        if (score > bestMinDist) {
          bestMinDist = score;
          best = h;
        }
      }
      if (best) chosen.push(best);
      else break;
    }

    // Shuffle which faction gets which corner so Azure isn't always same spot
    return chosen.sort(() => Math.random() - 0.5);
  }

  // ==================== CAMERA AUTO-FIT ====================
  function fitCamera() {
    if (!state.hexes.length) return;
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    for (const h of state.hexes) {
      const ux = SQRT3 * (h.q + h.r * 0.5);
      const uy = 1.5 * h.r;
      if (ux - 1 < minX) minX = ux - 1;
      if (ux + 1 > maxX) maxX = ux + 1;
      if (uy - 1.15 < minY) minY = uy - 1.15;
      if (uy + 1.25 > maxY) maxY = uy + 1.25;
    }

    const padTop = state.mode === 'title' ? 32 : 84;
    const padBottom = state.mode === 'title' ? 32 : 108;
    const padSide = 32;

    const availW = Math.max(200, state.width - padSide * 2);
    const availH = Math.max(180, state.height - padTop - padBottom);

    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);

    state.hexSize = Math.min(availW / spanX, availH / spanY, 56);
    state.hexSize = Math.max(18, state.hexSize);

    const mapCenterX = ((minX + maxX) / 2) * state.hexSize;
    const mapCenterY = ((minY + maxY) / 2) * state.hexSize;

    state.offsetX = state.width / 2 - mapCenterX;
    state.offsetY = padTop + availH / 2 - mapCenterY;
  }

  function handleResize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    fitCamera();
  }

  // ==================== TERRITORY & ECONOMY LOGIC ====================
  function getOwnedHexes(factionId) {
    return state.hexes.filter((h) => h.owner === factionId);
  }

  function getFactionIncome(factionId) {
    let income = 0;
    for (const h of state.hexes) {
      if (h.owner === factionId) {
        income += 1 + (h.farm ? FARM_INCOME : 0);
      }
    }
    return income;
  }

  function getLargestConnectedTerritory(factionId) {
    const owned = getOwnedHexes(factionId);
    const ownedSet = new Set(owned.map((h) => h.key));
    const visited = new Set();
    let best = [];

    for (const h of owned) {
      if (visited.has(h.key)) continue;
      const comp = [];
      const q = [h];
      visited.add(h.key);
      while (q.length) {
        const cur = q.shift();
        comp.push(cur);
        for (const n of getNeighbors(cur)) {
          if (ownedSet.has(n.key) && !visited.has(n.key)) {
            visited.add(n.key);
            q.push(n);
          }
        }
      }
      if (comp.length > best.length) best = comp;
    }
    return best;
  }

  function getReinforcementCount(largestCompSize) {
    if (largestCompSize <= 0) return 0;
    return Math.max(1, Math.round(largestCompSize * 0.5));
  }

  function isFrontlineHex(hex) {
    return getNeighbors(hex).some((n) => n.owner !== hex.owner);
  }

  function resetTurnFlags(factionId) {
    for (const h of state.hexes) {
      if (h.owner === factionId) {
        h.transferredIn = false;
      }
    }
  }

  // ==================== VISUAL EFFECTS & POPUPS ====================
  function spawnParticles(x, y, color, count = 14, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 15,
        size: 2.2 + Math.random() * 3.4,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#ffffff', subtext = '', scale = 1, duration = 1.25) {
    state.popups.push({
      x,
      y,
      vy: -32,
      text,
      subtext,
      color,
      scale,
      life: duration,
      maxLife: duration,
    });
  }

  function spawnCoinFountain(x, y, count = 7) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 115;
      state.coins.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y - 4,
        vx: spread,
        vy: -95 - Math.random() * 75,
        spin: Math.random() * Math.PI * 2,
        vspin: 7 + Math.random() * 6,
        size: 3.4 + Math.random() * 1.8,
        life: 0.72 + Math.random() * 0.35,
        maxLife: 1.07,
      });
    }
  }

  function spawnDiceBurst(x, y, atkColor, defColor) {
    const specs = [
      { vx: -58 - Math.random() * 35, vy: -85 - Math.random() * 45, color: atkColor, val: 1 + Math.floor(Math.random() * 6) },
      { vx: 58 + Math.random() * 35, vy: -85 - Math.random() * 45, color: defColor, val: 1 + Math.floor(Math.random() * 6) },
    ];
    for (const sp of specs) {
      state.diceFx.push({
        x,
        y,
        vx: sp.vx,
        vy: sp.vy,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() > 0.5 ? 1 : -1) * (9 + Math.random() * 6),
        val: sp.val,
        color: sp.color,
        life: 0.62,
        maxLife: 0.62,
      });
    }
  }

  function spawnCaptureWave(hex, color) {
    const pos = axialToPixel(hex.q, hex.r);
    state.captureWaves.push({
      x: pos.x,
      y: pos.y,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  function triggerShake(intensity = 5, duration = 0.22) {
    state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  function showToast(msg) {
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    elToastContainer.appendChild(div);
    setTimeout(() => div.remove(), 2650);
  }

  // ==================== COMBAT & ACTIONS ====================
  function rollDiceSum(count) {
    let sum = 0;
    for (let i = 0; i < count; i++) {
      sum += 1 + Math.floor(Math.random() * 6);
    }
    return sum;
  }

  function performAttack(attacker, defender) {
    if (attacker.troops < 2 || attacker.owner === defender.owner) return false;
    if (!areAdjacent(attacker, defender)) return false;

    const atkOwner = attacker.owner;
    const defOwner = defender.owner;
    const atkDice = attacker.troops;
    const defDice = defender.troops + (defender.fort ? 1 : 0);

    const atkRoll = rollDiceSum(atkDice);
    const defRoll = rollDiceSum(defDice);
    const atkWon = atkRoll > defRoll;

    const pA = axialToPixel(attacker.q, attacker.r);
    const pD = axialToPixel(defender.q, defender.r);
    const midX = (pA.x + pD.x) * 0.5;
    const midY = (pA.y + pD.y) * 0.5;

    // Lunge & crossed-swords clash animation
    state.clashAnims.push({
      type: 'attack',
      fromX: pA.x,
      fromY: pA.y,
      toX: pD.x,
      toY: pD.y,
      midX,
      midY,
      color: getFactionStyle(atkOwner).ribbonCore || getFactionStyle(atkOwner).fillTop,
      won: atkWon,
      life: 0.44,
      maxLife: 0.44,
    });

    sfx.clash();
    spawnParticles(midX, midY, '#fef08a', 14, 155);
    spawnParticles(midX, midY, '#ffffff', 8, 120);
    spawnDiceBurst(midX, midY, getFactionStyle(atkOwner).fillTop, getFactionStyle(defOwner).fillTop);

    if (atkOwner === 0) {
      state.matchStats.battlesFought++;
    }

    const defLabel = defender.fort ? `${defRoll} (+1🛡)` : `${defRoll}`;

    if (atkWon) {
      const movedTroops = attacker.troops - 1;
      attacker.troops = 1;
      defender.owner = atkOwner;
      defender.troops = movedTroops;
      defender.transferredIn = false;
      defender.pulse = 1;

      // Plunder bonus for capturing enemy territory
      if (defOwner >= 0) {
        state.factions[atkOwner].gold += PLUNDER_GOLD;
        spawnCoinFountain(pD.x, pD.y, 7);
      }

      if (atkOwner === 0) {
        state.matchStats.battlesWon++;
        state.matchStats.captured++;
        state.selectedKey = defender.key;
      }

      sfx.capture();
      triggerShake(5.5, 0.22);
      const atkStyle = getFactionStyle(atkOwner);
      spawnParticles(pD.x, pD.y, atkStyle.ribbonCore || atkStyle.stroke, 22, 180);
      spawnCaptureWave(defender, atkStyle.ribbonCore || atkStyle.stroke);
      spawnPopup(
        pD.x,
        pD.y - state.hexSize * 0.45,
        `${atkRoll} vs ${defLabel}`,
        '#86efac',
        defOwner >= 0 ? `CAPTURED! +${PLUNDER_GOLD}g` : 'CAPTURED!',
        1.08,
        1.4
      );

      // Check if defender faction was just eliminated
      if (defOwner >= 0) {
        checkFactionElimination(defOwner);
      }
    } else {
      // Attack repelled
      attacker.troops = 1;
      // Close hard-fought battles inflict 1 defender casualty if defender has > 1 troop
      let attrition = false;
      if (defender.troops > 1 && atkRoll >= defRoll * 0.78) {
        defender.troops -= 1;
        attrition = true;
      }

      sfx.repel();
      triggerShake(3.2, 0.16);
      spawnParticles(pA.x, pA.y, '#fca5a5', 10, 110);
      spawnPopup(
        midX,
        midY - state.hexSize * 0.35,
        `${atkRoll} vs ${defLabel}`,
        '#fca5a5',
        attrition ? 'REPELLED (-1 DEF)' : 'REPELLED!',
        1.0,
        1.3
      );
    }

    updateHUD();
    checkEndConditions();
    return atkWon;
  }

  function performTransfer(fromHex, toHex) {
    if (fromHex.owner !== toHex.owner) return false;
    if (!areAdjacent(fromHex, toHex)) return false;
    if (fromHex.troops < 2 || toHex.troops >= MAX_TROOPS) return false;
    if (fromHex.transferredIn) {
      if (fromHex.owner === 0) showToast('Troops already marched here this turn');
      return false;
    }

    const movable = Math.min(fromHex.troops - 1, MAX_TROOPS - toHex.troops);
    if (movable <= 0) return false;

    fromHex.troops -= movable;
    toHex.troops += movable;
    toHex.transferredIn = true;
    toHex.pulse = 0.7;

    const pFrom = axialToPixel(fromHex.q, fromHex.r);
    const pTo = axialToPixel(toHex.q, toHex.r);
    state.clashAnims.push({
      type: 'transfer',
      fromX: pFrom.x,
      fromY: pFrom.y,
      toX: pTo.x,
      toY: pTo.y,
      midX: (pFrom.x + pTo.x) * 0.5,
      midY: (pFrom.y + pTo.y) * 0.5,
      color: getFactionStyle(fromHex.owner).ribbonCore || getFactionStyle(fromHex.owner).stroke,
      won: true,
      life: 0.26,
      maxLife: 0.26,
    });

    sfx.march();
    spawnPopup(pTo.x, pTo.y - state.hexSize * 0.4, `+${movable}`, '#7dd3fc', 'REINFORCED', 0.95, 1.0);

    if (fromHex.owner === 0) {
      state.selectedKey = toHex.key;
    }
    updateHUD();
    return true;
  }

  function actionRecruit(hex, factionId) {
    const f = state.factions[factionId];
    if (!hex || hex.owner !== factionId) return false;
    if (f.gold < COSTS.recruit || hex.troops >= MAX_TROOPS) return false;

    const added = Math.min(2, MAX_TROOPS - hex.troops);
    f.gold -= COSTS.recruit;
    hex.troops += added;
    hex.pulse = 0.8;

    const p = axialToPixel(hex.q, hex.r);
    sfx.build();
    spawnParticles(p.x, p.y, getFactionStyle(factionId).stroke, 10, 95);
    spawnPopup(p.x, p.y - state.hexSize * 0.35, `+${added} ⚔`, '#bfdbfe', '', 1.0, 1.0);
    updateHUD();
    return true;
  }

  function actionBuildFarm(hex, factionId) {
    const f = state.factions[factionId];
    if (!hex || hex.owner !== factionId) return false;
    if (hex.farm || f.gold < COSTS.farm) return false;

    f.gold -= COSTS.farm;
    hex.farm = true;
    hex.pulse = 0.8;

    const p = axialToPixel(hex.q, hex.r);
    sfx.coin();
    spawnParticles(p.x, p.y, '#fde047', 12, 100);
    spawnCoinFountain(p.x, p.y, 6);
    spawnPopup(p.x, p.y - state.hexSize * 0.35, 'FARM', '#fde68a', '+2g/turn', 1.0, 1.15);
    updateHUD();
    return true;
  }

  function actionBuildFort(hex, factionId) {
    const f = state.factions[factionId];
    if (!hex || hex.owner !== factionId) return false;
    if (hex.fort || f.gold < COSTS.fort) return false;

    f.gold -= COSTS.fort;
    hex.fort = true;
    hex.pulse = 0.8;

    const p = axialToPixel(hex.q, hex.r);
    sfx.build();
    spawnParticles(p.x, p.y, '#e2e8f0', 12, 100);
    spawnPopup(p.x, p.y - state.hexSize * 0.35, 'FORT', '#e2e8f0', '+1 DEF', 1.0, 1.15);
    updateHUD();
    return true;
  }

  function distributeReinforcements(factionId) {
    const largest = getLargestConnectedTerritory(factionId);
    if (!largest.length) return 0;

    let pool = getReinforcementCount(largest.length);
    const addedMap = new Map();

    // Prioritize frontline hexes not at MAX_TROOPS, then interior hexes
    let safety = 100;
    while (pool > 0 && safety-- > 0) {
      const eligible = largest.filter((h) => h.troops < MAX_TROOPS);
      if (!eligible.length) break;

      const front = eligible.filter((h) => isFrontlineHex(h));
      const candidates = front.length ? front : eligible;

      // Slight bias toward lower-troop frontline tiles so borders strengthen evenly
      candidates.sort((a, b) => a.troops - b.troops + (Math.random() - 0.5) * 1.6);
      const pick = candidates[0];
      pick.troops += 1;
      pick.pulse = 0.65;
      addedMap.set(pick.key, (addedMap.get(pick.key) || 0) + 1);
      pool--;
    }

    const style = getFactionStyle(factionId);
    let totalAdded = 0;
    for (const [k, amt] of addedMap.entries()) {
      totalAdded += amt;
      const h = state.hexMap.get(k);
      const p = axialToPixel(h.q, h.r);
      spawnPopup(p.x, p.y - state.hexSize * 0.3, `+${amt}`, style.stroke, '', 0.92, 1.05);
      spawnParticles(p.x, p.y, style.stroke, 5, 65);
    }

    if (totalAdded > 0) {
      sfx.reinforce();
    }
    return totalAdded;
  }

  function checkFactionElimination(factionId) {
    const f = state.factions[factionId];
    if (!f || !f.alive) return;
    const remaining = getOwnedHexes(factionId).length;
    if (remaining === 0) {
      f.alive = false;
      sfx.eliminated();
      showToast(`${FACTIONS[factionId].title} has fallen!`);
    }
  }

  function checkEndConditions() {
    if (state.mode !== 'playing') return true;

    const playerHexes = getOwnedHexes(0).length;
    if (playerHexes === 0) {
      endMatch(false);
      return true;
    }

    const anyAiAlive = state.factions.slice(1).some((f) => f.alive && getOwnedHexes(f.id).length > 0);
    if (!anyAiAlive) {
      endMatch(true);
      return true;
    }

    return false;
  }

  // ==================== TURN FLOW & SMART AI ====================
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function endPlayerTurn() {
    if (state.mode !== 'playing' || state.isProcessingTurn || state.activeFaction !== 0) return;

    state.isProcessingTurn = true;
    state.selectedKey = null;
    hideTooltip();
    updateHUD();

    const mySession = state.sessionId;
    const stepMs = () => (state.aiFast ? 140 : 280);

    // 1. Distribute Player end-of-turn reinforcements
    const gained = distributeReinforcements(0);
    if (gained > 0) {
      showToast(`Reinforcements: +${gained} troops to your main realm`);
      updateHUD();
      await delay(stepMs() * 1.4);
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
    }

    // 2. Run each living AI faction sequentially
    for (let fId = 1; fId < FACTIONS.length; fId++) {
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
      const f = state.factions[fId];
      if (!f.alive || getOwnedHexes(fId).length === 0) {
        f.alive = false;
        continue;
      }

      state.activeFaction = fId;
      updateHUD();
      await runAITurn(fId, mySession, stepMs);
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
      if (checkEndConditions()) return;
    }

    // 3. Begin next Player turn
    state.turn += 1;
    state.activeFaction = 0;
    resetTurnFlags(0);

    const income = getFactionIncome(0);
    state.factions[0].gold += income;
    if (income > state.matchStats.peakIncome) state.matchStats.peakIncome = income;

    state.isProcessingTurn = false;
    sfx.turnHorn();
    sfx.coin();
    // Celebratory gold coin fountain from player's farms / territories
    const playerFarms = state.hexes.filter((h) => h.owner === 0 && h.farm);
    const coinSources = playerFarms.length ? playerFarms.slice(0, 5) : getOwnedHexes(0).slice(0, 3);
    for (const src of coinSources) {
      const sp = axialToPixel(src.q, src.r);
      spawnCoinFountain(sp.x, sp.y - state.hexSize * 0.2, 4);
    }
    showToast(`Turn ${state.turn} — Collected +${income} Gold`);
    updateHUD();
  }

  async function runAITurn(factionId, mySession, stepMs) {
    const f = state.factions[factionId];
    const tactical = state.difficulty === 'tactical';
    resetTurnFlags(factionId);

    // Collect turn income
    const inc = getFactionIncome(factionId);
    f.gold += inc;
    await delay(stepMs() * 0.7);
    if (state.sessionId !== mySession || state.mode !== 'playing') return;

    // Phase A: Economic & Fortification spending
    let spendCap = 5;
    while (spendCap-- > 0) {
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
      const owned = getOwnedHexes(factionId);
      if (!owned.length) return;

      const front = owned.filter((h) => isFrontlineHex(h));
      const safe = owned.filter((h) => !isFrontlineHex(h));
      const farmCount = owned.filter((h) => h.farm).length;

      // Build Farm early on safe hex if economical
      const wantFarm =
        f.gold >= COSTS.farm &&
        farmCount < Math.max(2, Math.floor(owned.length * (tactical ? 0.35 : 0.25))) &&
        (safe.length > 0 || owned.length <= 4);

      if (wantFarm && Math.random() < (tactical ? 0.75 : 0.5)) {
        const target = (safe.length ? safe : owned).find((h) => !h.farm);
        if (target) {
          actionBuildFarm(target, factionId);
          await delay(stepMs() * 0.8);
          continue;
        }
      }

      // Build Fort on exposed high-value border hex (especially bordering strong enemy)
      if (f.gold >= COSTS.fort && Math.random() < (tactical ? 0.45 : 0.25)) {
        const fortTarget = front
          .filter((h) => !h.fort)
          .sort((a, b) => {
            const threatA = maxAdjacentEnemyTroops(a, factionId) + (a.farm ? 2 : 0);
            const threatB = maxAdjacentEnemyTroops(b, factionId) + (b.farm ? 2 : 0);
            return threatB - threatA;
          })[0];
        if (fortTarget && maxAdjacentEnemyTroops(fortTarget, factionId) >= 3) {
          actionBuildFort(fortTarget, factionId);
          await delay(stepMs() * 0.8);
          continue;
        }
      }

      // Recruit onto best frontline attack staging hex
      if (f.gold >= COSTS.recruit) {
        const candidates = (front.length ? front : owned).filter((h) => h.troops < MAX_TROOPS);
        if (!candidates.length) break;

        candidates.sort((a, b) => scoreRecruitHex(b, factionId, tactical) - scoreRecruitHex(a, factionId, tactical));
        actionRecruit(candidates[0], factionId);
        await delay(stepMs() * 0.75);
      } else {
        break;
      }
    }

    // Phase B: Tactical Rear-to-Front Troop Transfers
    const ownedForMove = getOwnedHexes(factionId);
    for (const h of ownedForMove) {
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
      if (h.troops >= 3 && !isFrontlineHex(h) && !h.transferredIn) {
        const friendlyNbrs = getNeighbors(h).filter(
          (n) => n.owner === factionId && n.troops < MAX_TROOPS
        );
        if (!friendlyNbrs.length) continue;

        // Move toward frontline
        friendlyNbrs.sort((a, b) => {
          const fa = isFrontlineHex(a) ? 10 : 0;
          const fb = isFrontlineHex(b) ? 10 : 0;
          return fb - fa + (distToNearestEnemy(a, factionId) < distToNearestEnemy(b, factionId) ? -3 : 3);
        });
        const bestDest = friendlyNbrs[0];
        if (bestDest && (isFrontlineHex(bestDest) || distToNearestEnemy(bestDest, factionId) < distToNearestEnemy(h, factionId))) {
          performTransfer(h, bestDest);
          await delay(stepMs() * 0.75);
        }
      }
    }

    // Phase C: Attacks
    let maxAttacks = tactical ? 10 : 6;
    while (maxAttacks-- > 0) {
      if (state.sessionId !== mySession || state.mode !== 'playing') return;
      const move = pickBestAIAttack(factionId, tactical);
      if (!move) break;

      performAttack(move.from, move.to);
      if (checkEndConditions()) return;
      await delay(stepMs() * 1.1);
    }

    // Phase D: End-of-turn Reinforcements
    if (state.sessionId !== mySession || state.mode !== 'playing') return;
    const gained = distributeReinforcements(factionId);
    if (gained > 0) {
      updateHUD();
      await delay(stepMs() * 0.85);
    }
  }

  function maxAdjacentEnemyTroops(hex, factionId) {
    let m = 0;
    for (const n of getNeighbors(hex)) {
      if (n.owner !== factionId && n.owner >= 0 && n.troops > m) {
        m = n.troops;
      }
    }
    return m;
  }

  function distToNearestEnemy(hex, factionId) {
    let best = 999;
    for (const h of state.hexes) {
      if (h.owner !== factionId) {
        const d = hexDistance(hex, h);
        if (d < best) best = d;
      }
    }
    return best;
  }

  function scoreRecruitHex(hex, factionId, tactical) {
    let score = 0;
    const nbrs = getNeighbors(hex);
    for (const n of nbrs) {
      if (n.owner !== factionId) {
        const newChance = getWinChance(Math.min(MAX_TROOPS, hex.troops + 2), n.troops, n.fort);
        if (newChance > 0.65) score += 8;
        if (n.owner === -1 && n.troops <= 2) score += 3;
        if (n.farm) score += tactical ? 5 : 2;
      }
    }
    // Prefer boosting a hex that is close to breaking through
    if (hex.troops >= 2 && hex.troops <= 6) score += 4;
    return score + Math.random() * 1.5;
  }

  function pickBestAIAttack(factionId, tactical) {
    let best = null;
    let bestScore = -Infinity;
    const minProb = tactical ? 0.56 : 0.48;

    for (const h of state.hexes) {
      if (h.owner !== factionId || h.troops < 2) continue;
      for (const n of getNeighbors(h)) {
        if (n.owner === factionId) continue;
        const prob = getWinChance(h.troops, n.troops, n.fort);

        // Allow slightly riskier attacks if stack is capped at MAX_TROOPS
        const effectiveMin = h.troops >= MAX_TROOPS ? 0.42 : minProb;
        if (prob < effectiveMin) continue;

        let value = prob * 10;
        if (n.farm) value += tactical ? 3.5 : 1.8;
        if (n.fort && prob > 0.65) value += 2.2;
        if (n.owner >= 0) {
          // Bonus for hitting enemy factions, especially strong leaders or finishing weak ones
          value += tactical ? 2.4 : 1.0;
          if (getOwnedHexes(n.owner).length <= 2) value += 3.5;
        } else {
          // Easy neutral expansion
          if (n.troops === 1) value += 1.6;
        }
        // Prefer attacking with overwhelming stacks
        value += (h.troops - n.troops) * 0.4;
        value += Math.random() * 0.8;

        if (value > bestScore) {
          bestScore = value;
          best = { from: h, to: n, prob };
        }
      }
    }

    return best;
  }

  // ==================== MATCH LIFECYCLE ====================
  function startNewCampaign() {
    sfx.init();
    sfx.turnHorn();

    state.sessionId += 1;
    state.mode = 'playing';
    state.turn = 1;
    state.activeFaction = 0;
    state.isProcessingTurn = false;
    state.selectedKey = null;
    state.hoveredKey = null;
    state.particles = [];
    state.coins = [];
    state.diceFx = [];
    state.popups = [];
    state.clashAnims = [];
    state.captureWaves = [];

    generateMap(state.mapSize);

    const startInc = getFactionIncome(0);
    state.matchStats = {
      battlesFought: 0,
      battlesWon: 0,
      captured: 0,
      peakIncome: startInc,
    };

    elTitleOverlay.classList.add('hidden');
    elResultOverlay.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elHudBottom.classList.remove('hidden');
    fitCamera();
    updateHUD();
    showToast(`Campaign Begun — ${MAP_PRESETS[state.mapSize].label} (${state.difficulty === 'tactical' ? 'Tactical' : 'Normal'})`);
  }

  function showTitleScreen() {
    state.sessionId += 1;
    state.mode = 'title';
    state.isProcessingTurn = false;
    state.selectedKey = null;
    hideTooltip();

    elHudTop.classList.add('hidden');
    elHudBottom.classList.add('hidden');
    elResultOverlay.classList.add('hidden');
    elTitleOverlay.classList.remove('hidden');

    if (!state.hexes.length) {
      generateMap(state.mapSize);
    }
    fitCamera();
    renderCareerStrip();
  }

  function endMatch(playerWon) {
    state.sessionId += 1;
    state.mode = 'ended';
    state.isProcessingTurn = false;
    state.selectedKey = null;
    hideTooltip();

    careerStats.games += 1;
    if (playerWon) {
      careerStats.wins += 1;
      careerStats.streak += 1;
      if (!careerStats.bestTurns || state.turn < careerStats.bestTurns) {
        careerStats.bestTurns = state.turn;
      }
      sfx.victory();
    } else {
      careerStats.streak = 0;
      sfx.defeat();
    }
    saveStats(careerStats);
    updateHUD();

    elResultCrest.textContent = playerWon ? '👑' : '⚔';
    elResultTitle.textContent = playerWon ? 'VICTORY' : 'DEFEAT';
    elResultTitle.className = `result-title ${playerWon ? 'victory' : 'defeat'}`;
    elResultSubtitle.textContent = playerWon
      ? `All rival realms fell in ${state.turn} turns! Azure rules the Archipelago.`
      : `Your realm fell on Turn ${state.turn}. Regroup and strike back!`;

    const winRate = state.matchStats.battlesFought
      ? Math.round((state.matchStats.battlesWon / state.matchStats.battlesFought) * 100)
      : 0;

    elResultStatsGrid.innerHTML = `
      <div class="r-stat">
        <div class="r-stat-val">${state.turn}</div>
        <div class="r-stat-lbl">Turns Played</div>
      </div>
      <div class="r-stat">
        <div class="r-stat-val">${state.matchStats.captured}</div>
        <div class="r-stat-lbl">Territories Captured</div>
      </div>
      <div class="r-stat">
        <div class="r-stat-val">${state.matchStats.battlesWon}/${state.matchStats.battlesFought} (${winRate}%)</div>
        <div class="r-stat-lbl">Battles Won</div>
      </div>
      <div class="r-stat">
        <div class="r-stat-val">+${state.matchStats.peakIncome}g</div>
        <div class="r-stat-lbl">Peak Gold / Turn</div>
      </div>
      <div class="r-stat">
        <div class="r-stat-val">${careerStats.wins} / ${careerStats.games}</div>
        <div class="r-stat-lbl">Career Victories</div>
      </div>
      <div class="r-stat">
        <div class="r-stat-val">${careerStats.bestTurns ? careerStats.bestTurns + ' turns' : '—'}</div>
        <div class="r-stat-lbl">Fastest Victory</div>
      </div>
    `;

    elResultOverlay.classList.remove('hidden');
  }

  // ==================== HUD UPDATES ====================
  function renderCareerStrip() {
    elTitleStats.innerHTML = `
      <span>Career Wins: <b>${careerStats.wins}</b></span>
      <span>Campaigns: <b>${careerStats.games}</b></span>
      <span>Streak: <b>${careerStats.streak}</b></span>
      <span>Fastest Win: <b>${careerStats.bestTurns ? careerStats.bestTurns + 't' : '—'}</b></span>
    `;
  }

  function updateHUD() {
    if (!state.factions.length) return;
    const player = state.factions[0];
    const totalHexes = state.hexes.length || 1;
    const playerHexes = getOwnedHexes(0).length;
    const playerIncome = getFactionIncome(0);

    elTurnBadge.textContent = String(state.turn);
    elGoldValue.textContent = String(player.gold);
    elIncomeValue.textContent = `(+${playerIncome}/t)`;
    elTerritoryValue.textContent = `${playerHexes}/${totalHexes}`;
    elWinsValue.textContent = String(careerStats.wins);
    btnMute.textContent = sfx.muted ? '🔇' : '🔊';
    btnSpeed.textContent = state.aiFast ? '2×' : '1×';

    // Active phase indicator
    const actF = FACTIONS[state.activeFaction] || FACTIONS[0];
    elPhaseDot.style.background = actF.fillTop;
    elPhaseDot.style.color = actF.fillTop;
    elPhaseText.textContent = state.activeFaction === 0 ? 'Your Turn' : `${actF.name} Turn...`;

    // Power Bar
    const counts = [0, 0, 0, 0];
    let neutralCount = 0;
    for (const h of state.hexes) {
      if (h.owner >= 0) counts[h.owner]++;
      else neutralCount++;
    }

    for (let i = 0; i < 4; i++) {
      const seg = document.getElementById(`pb-${i}`);
      if (seg) seg.style.width = `${(counts[i] / totalHexes) * 100}%`;
    }
    const segN = document.getElementById('pb-n');
    if (segN) segN.style.width = `${(neutralCount / totalHexes) * 100}%`;

    elPowerLegend.innerHTML = FACTIONS.map((f, i) => {
      const pct = Math.round((counts[i] / totalHexes) * 100);
      const deadCls = counts[i] === 0 ? ' dead' : '';
      return `<span class="pl-item${deadCls}"><span class="pl-dot" style="background:${f.fillTop}"></span>${f.name} ${counts[i]} (${pct}%)</span>`;
    }).join('');

    // Largest connected realm reinforcement hint
    const largest = getLargestConnectedTerritory(0).length;
    const nextReinf = getReinforcementCount(largest);
    elRealmHint.textContent = `Largest Realm: ${largest} → +${nextReinf} troops`;

    // End Turn button
    const canAct = state.mode === 'playing' && !state.isProcessingTurn && state.activeFaction === 0;
    btnEndTurn.disabled = !canAct;

    // Selected Hex panel + action buttons
    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    if (sel) {
      const st = getFactionStyle(sel.owner);
      elSelOwnerDot.style.background = st.fillTop;
      elSelOwnerDot.style.color = st.fillTop;
      const tags = [];
      if (sel.farm) tags.push('🌾 Farm (+2g)');
      if (sel.fort) tags.push('🛡 Fort (+1 DEF)');
      if (sel.transferredIn && sel.owner === 0) tags.push('Marched');
      elSelTitle.textContent = `${st.name} Territory · ${sel.troops}/${MAX_TROOPS} Troops`;
      elSelStats.textContent = tags.length
        ? tags.join('  ·  ')
        : sel.owner === 0
          ? sel.troops >= 2
            ? 'Click an adjacent hex to Attack or Reinforce'
            : 'Needs ≥2 troops to attack — Recruit or reinforce'
          : 'Enemy or neutral territory';
    } else {
      elSelOwnerDot.style.background = FACTIONS[0].fillTop;
      elSelOwnerDot.style.color = FACTIONS[0].fillTop;
      elSelTitle.textContent = 'Select a Territory';
      elSelStats.textContent = 'Click one of your hexes with ≥2 troops to attack or reinforce';
    }

    const isMySel = Boolean(canAct && sel && sel.owner === 0);
    btnRecruit.disabled = !(isMySel && player.gold >= COSTS.recruit && sel.troops < MAX_TROOPS);
    btnFarm.disabled = !(isMySel && player.gold >= COSTS.farm && !sel.farm);
    btnFort.disabled = !(isMySel && player.gold >= COSTS.fort && !sel.fort);
  }

  // ==================== TOOLTIP ====================
  function hideTooltip() {
    elTooltip.classList.add('hidden');
  }

  function updateTooltip() {
    if (state.mode !== 'playing' || !state.hoveredKey) {
      hideTooltip();
      return;
    }

    const hov = state.hexMap.get(state.hoveredKey);
    if (!hov) {
      hideTooltip();
      return;
    }

    const st = getFactionStyle(hov.owner);
    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    const structs = [];
    if (hov.farm) structs.push('🌾 Farm (+2g)');
    if (hov.fort) structs.push('🛡 Fort (+1 DEF)');

    let actionHtml = '';
    if (sel && sel.owner === 0 && sel.key !== hov.key && areAdjacent(sel, hov) && state.activeFaction === 0 && !state.isProcessingTurn) {
      if (hov.owner !== 0) {
        if (sel.troops >= 2) {
          const chance = Math.round(getWinChance(sel.troops, hov.troops, hov.fort) * 100);
          const cls = chance >= 65 ? 'tt-attack-high' : chance >= 45 ? 'tt-attack-mid' : 'tt-attack-low';
          const defText = hov.fort ? `${hov.troops}+1🛡` : `${hov.troops}`;
          actionHtml = `<div class="tt-action ${cls}">⚔ Attack (${sel.troops} vs ${defText}) · ${chance}% Win</div>`;
        } else {
          actionHtml = `<div class="tt-action tt-attack-low">Need ≥2 troops to attack</div>`;
        }
      } else {
        if (sel.troops >= 2 && hov.troops < MAX_TROOPS && !sel.transferredIn) {
          const amt = Math.min(sel.troops - 1, MAX_TROOPS - hov.troops);
          actionHtml = `<div class="tt-action tt-transfer">➡ Reinforce (+${amt} troops)</div>`;
        } else if (sel.transferredIn) {
          actionHtml = `<div class="tt-action tt-sub">Already marched this turn</div>`;
        } else if (hov.troops >= MAX_TROOPS) {
          actionHtml = `<div class="tt-action tt-sub">Garrison full (${MAX_TROOPS})</div>`;
        }
      }
    }

    elTooltip.innerHTML = `
      <div class="tt-head">
        <span style="color:${st.stroke}">${st.name}</span>
        <span>⚔ ${hov.troops}/${MAX_TROOPS}</span>
      </div>
      <div class="tt-sub">${structs.length ? structs.join(' · ') : (hov.owner >= 0 ? 'Income: +1g/turn' : 'Unclaimed Garrison')}</div>
      ${actionHtml}
    `;

    elTooltip.classList.remove('hidden');

    // Position near mouse, clamped inside viewport
    const pad = 16;
    const rect = elTooltip.getBoundingClientRect();
    let tx = state.mouseX + 18;
    let ty = state.mouseY - rect.height - 14;
    if (tx + rect.width + pad > state.width) tx = state.mouseX - rect.width - 18;
    if (ty < 70) ty = state.mouseY + 20;
    tx = Math.max(pad, Math.min(state.width - rect.width - pad, tx));
    ty = Math.max(pad, Math.min(state.height - rect.height - pad, ty));
    elTooltip.style.left = `${tx}px`;
    elTooltip.style.top = `${ty}px`;
  }

  // ==================== INPUT HANDLING ====================
  function getHexAtScreen(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const { q, r } = pixelToAxial(x, y);
    return state.hexMap.get(hexKey(q, r)) || null;
  }

  canvas.addEventListener('pointermove', (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
    if (state.mode !== 'playing') return;

    const hex = getHexAtScreen(e.clientX, e.clientY);
    const nextKey = hex ? hex.key : null;
    if (nextKey !== state.hoveredKey) {
      state.hoveredKey = nextKey;
    }
    canvas.style.cursor = hex ? 'pointer' : 'default';
    updateTooltip();
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredKey = null;
    hideTooltip();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    sfx.init();
    if (state.mode !== 'playing' || state.isProcessingTurn || state.activeFaction !== 0) return;

    const clicked = getHexAtScreen(e.clientX, e.clientY);
    if (!clicked) {
      state.selectedKey = null;
      updateHUD();
      updateTooltip();
      return;
    }

    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;

    // Clicking the already selected hex deselects it
    if (sel && sel.key === clicked.key) {
      state.selectedKey = null;
      sfx.click();
      updateHUD();
      updateTooltip();
      return;
    }

    // If an owned hex is selected and we click an adjacent hex:
    if (sel && sel.owner === 0 && areAdjacent(sel, clicked)) {
      if (clicked.owner !== 0 && sel.troops >= 2) {
        performAttack(sel, clicked);
        updateTooltip();
        return;
      }
      if (clicked.owner === 0 && sel.troops >= 2 && clicked.troops < MAX_TROOPS && !sel.transferredIn) {
        performTransfer(sel, clicked);
        updateTooltip();
        return;
      }
    }

    // Otherwise select clicked hex (prioritizing player's own hexes, or inspect any hex)
    state.selectedKey = clicked.key;
    if (clicked.owner === 0) sfx.select();
    else sfx.click();
    updateHUD();
    updateTooltip();
  });

  // UI Button Listeners
  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.init();
      sfx.click();
      document.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.mapSize = btn.dataset.size;
      generateMap(state.mapSize);
    });
  });

  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.init();
      sfx.click();
      document.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.difficulty = btn.dataset.diff;
    });
  });

  btnStartCampaign.addEventListener('click', () => startNewCampaign());
  btnPlayAgain.addEventListener('click', () => startNewCampaign());
  btnMainMenu.addEventListener('click', () => {
    sfx.init();
    sfx.click();
    showTitleScreen();
  });

  btnNewMap.addEventListener('click', () => {
    sfx.init();
    sfx.click();
    showTitleScreen();
  });

  btnSpeed.addEventListener('click', () => {
    sfx.init();
    sfx.click();
    state.aiFast = !state.aiFast;
    updateHUD();
  });

  btnMute.addEventListener('click', () => {
    sfx.toggleMute();
    updateHUD();
  });

  btnRecruit.addEventListener('click', () => {
    sfx.init();
    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    if (sel && state.activeFaction === 0 && !state.isProcessingTurn) {
      actionRecruit(sel, 0);
    }
  });

  btnFarm.addEventListener('click', () => {
    sfx.init();
    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    if (sel && state.activeFaction === 0 && !state.isProcessingTurn) {
      actionBuildFarm(sel, 0);
    }
  });

  btnFort.addEventListener('click', () => {
    sfx.init();
    const sel = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    if (sel && state.activeFaction === 0 && !state.isProcessingTurn) {
      actionBuildFort(sel, 0);
    }
  });

  btnEndTurn.addEventListener('click', () => {
    sfx.init();
    endPlayerTurn();
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();

    if (key === 'm') {
      sfx.toggleMute();
      updateHUD();
      return;
    }

    if (state.mode !== 'playing') return;

    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      sfx.init();
      endPlayerTurn();
    } else if (key === 'escape') {
      state.selectedKey = null;
      updateHUD();
      hideTooltip();
    } else if (!state.isProcessingTurn && state.activeFaction === 0 && state.selectedKey) {
      const sel = state.hexMap.get(state.selectedKey);
      if (key === 'r') { sfx.init(); actionRecruit(sel, 0); }
      else if (key === 'f') { sfx.init(); actionBuildFarm(sel, 0); }
      else if (key === 'b') { sfx.init(); actionBuildFort(sel, 0); }
    }
  });

  window.addEventListener('resize', handleResize);

  // ==================== CANVAS RENDERING (SUNLIT DIORAMA) ====================
  function roundRectPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function hexCorner(cx, cy, size, i) {
    const angleRad = (Math.PI / 180) * (60 * i + 30);
    return {
      x: cx + size * Math.cos(angleRad),
      y: cy + size * Math.sin(angleRad),
    };
  }

  function traceHex(cx, cy, size) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const pt = hexCorner(cx, cy, size, i);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
  }

  function drawOcean(t, dt) {
    const w = state.width;
    const h = state.height;

    // 1. Sunlit turquoise-to-deep-cerulean ocean gradient (warm sun from top-left)
    const seaGrad = ctx.createLinearGradient(0, 0, w, h);
    seaGrad.addColorStop(0, '#2c7e9e');
    seaGrad.addColorStop(0.28, '#1b6489');
    seaGrad.addColorStop(0.68, '#104468');
    seaGrad.addColorStop(1, '#092742');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Warm top-left sunlight glare wash across the water
    const sunGrad = ctx.createRadialGradient(w * 0.14, h * 0.1, 10, w * 0.24, h * 0.22, Math.max(w, h) * 0.65);
    sunGrad.addColorStop(0, 'rgba(255, 246, 206, 0.28)');
    sunGrad.addColorStop(0.35, 'rgba(165, 243, 252, 0.12)');
    sunGrad.addColorStop(1, 'rgba(165, 243, 252, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // 3. Subtle submerged ocean hex grid (signature tabletop diorama look)
    const size = state.hexSize;
    if (size >= 16) {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 236, 255, 0.075)';
      ctx.lineWidth = 1;
      const stepY = size * 1.5;
      const stepX = size * SQRT3;
      const minR = Math.floor((-state.offsetY - size * 2) / stepY);
      const maxR = Math.ceil((h - state.offsetY + size * 2) / stepY);
      ctx.beginPath();
      for (let r = minR; r <= maxR; r++) {
        const py = stepY * r + state.offsetY;
        const minQ = Math.floor((-state.offsetX - size * 2) / stepX - r * 0.5);
        const maxQ = Math.ceil((w - state.offsetX + size * 2) / stepX - r * 0.5);
        for (let q = minQ; q <= maxQ; q++) {
          const px = stepX * (q + r * 0.5) + state.offsetX;
          // Draw 3 unique edges per hex to avoid double-drawing seams
          const c0 = hexCorner(px, py, size, 0);
          const c1 = hexCorner(px, py, size, 1);
          const c2 = hexCorner(px, py, size, 2);
          const c3 = hexCorner(px, py, size, 3);
          ctx.moveTo(c0.x, c0.y);
          ctx.lineTo(c1.x, c1.y);
          ctx.lineTo(c2.x, c2.y);
          ctx.lineTo(c3.x, c3.y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Shimmering animated sunlit caustic wave ripples
    ctx.save();
    ctx.lineCap = 'round';
    const rowSpacing = 38;
    for (let y = -10; y < h + 30; y += rowSpacing) {
      const sunFactor = Math.max(0.25, 1 - (y / h) * 0.65);
      ctx.strokeStyle = `rgba(186, 240, 255, ${(0.075 * sunFactor).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const phase = y * 0.035 + t * 0.95;
      for (let x = 0; x <= w; x += 34) {
        const wy = y + Math.sin(x * 0.014 + phase) * 5.5 + Math.cos(x * 0.007 - t * 0.55) * 3.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // Short bright sunlit crest flecks
      ctx.strokeStyle = `rgba(255, 252, 232, ${(0.11 * sunFactor).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      const drift = ((t * 22 + y * 2.3) % 160);
      for (let x = -80 + drift; x < w + 40; x += 160) {
        const segY = y + Math.sin(x * 0.014 + phase) * 5.5 + 2;
        ctx.beginPath();
        ctx.moveTo(x, segY);
        ctx.lineTo(x + 22, segY - 1.5);
        ctx.stroke();
      }
    }

    // 5. Sparkling sunlight glints on the sea
    for (const sp of state.sparkles) {
      const sx = sp.u * w;
      const sy = sp.v * h;
      const tw = Math.sin(t * sp.speed + sp.phase);
      if (tw <= 0.25) continue;
      const alpha = (tw - 0.25) * 0.85 * Math.max(0.2, 1 - (sx / w) * 0.55 - (sy / h) * 0.35);
      if (alpha <= 0.02) continue;
      const r = sp.size * (0.7 + tw * 0.5);
      ctx.fillStyle = `rgba(255, 253, 235, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 1.8);
      ctx.lineTo(sx + r * 0.45, sy - r * 0.45);
      ctx.lineTo(sx + r * 1.8, sy);
      ctx.lineTo(sx + r * 0.45, sy + r * 0.45);
      ctx.lineTo(sx, sy + r * 1.8);
      ctx.lineTo(sx - r * 0.45, sy + r * 0.45);
      ctx.lineTo(sx - r * 1.8, sy);
      ctx.lineTo(sx - r * 0.45, sy - r * 0.45);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Subtle drifting cloud shadows gliding over the sea
    for (const cl of state.clouds) {
      cl.u += cl.speed * dt;
      cl.v += cl.speed * 0.28 * dt;
      if (cl.u > 1.25) cl.u = -0.25;
      if (cl.v > 1.25) cl.v = -0.25;
      const cx = cl.u * w;
      const cy = cl.v * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cl.rot);
      const cg = ctx.createRadialGradient(0, 0, cl.ry * 0.15, 0, 0, cl.rx);
      cg.addColorStop(0, `rgba(4, 20, 38, ${cl.alpha.toFixed(3)})`);
      cg.addColorStop(0.65, `rgba(6, 26, 48, ${(cl.alpha * 0.45).toFixed(3)})`);
      cg.addColorStop(1, 'rgba(6, 26, 48, 0)');
      ctx.fillStyle = cg;
      ctx.scale(1, cl.ry / cl.rx);
      ctx.beginPath();
      ctx.arc(0, 0, cl.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCoastalShallows(t, size, cliffDepth) {
    const foamPulse = Math.sin(t * 2.15) * 2.4;

    ctx.save();
    // Outer turquoise reef shoal glow
    ctx.fillStyle = 'rgba(45, 220, 206, 0.23)';
    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      traceHex(p.x, p.y + cliffDepth * 0.55, size + 13.5 + foamPulse * 0.9);
      ctx.fill();
    }

    // Bright shallow aquamarine lagoon ring
    ctx.fillStyle = 'rgba(110, 238, 250, 0.28)';
    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      traceHex(p.x, p.y + cliffDepth * 0.5, size + 6.8 + foamPulse * 0.5);
      ctx.fill();
    }

    // Subtle warm sandy seabed & animated white surf foam hugging every coastline
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      for (let i = 0; i < 6; i++) {
        const nbr = state.hexMap.get(hexKey(hex.q + HEX_DIRS[i].q, hex.r + HEX_DIRS[i].r));
        if (nbr) continue;

        const yShift = (i === 0 || i === 1) ? cliffDepth * 0.92 : cliffDepth * 0.35;
        const wavePhase = t * 2.4 + hex.q * 0.8 + hex.r * 1.15 + i * 0.9;
        const waveOut = 2.8 + Math.sin(wavePhase) * 1.9;

        // Soft sandy beach rim
        const s1 = hexCorner(p.x, p.y + yShift, size + 2.6, i);
        const s2 = hexCorner(p.x, p.y + yShift, size + 2.6, (i + 1) % 6);
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.strokeStyle = 'rgba(242, 220, 168, 0.44)';
        ctx.lineWidth = 4.6;
        ctx.stroke();

        // Outer translucent surf mist
        const f1 = hexCorner(p.x, p.y + yShift, size + waveOut + 2.4, i);
        const f2 = hexCorner(p.x, p.y + yShift, size + waveOut + 2.4, (i + 1) % 6);
        const mx = (f1.x + f2.x) * 0.5 + Math.cos(wavePhase) * 1.6;
        const my = (f1.y + f2.y) * 0.5 + Math.sin(wavePhase) * 1.6;

        ctx.beginPath();
        ctx.moveTo(f1.x, f1.y);
        ctx.quadraticCurveTo(mx, my, f2.x, f2.y);
        ctx.strokeStyle = `rgba(224, 249, 255, ${(0.3 + 0.16 * Math.sin(wavePhase)).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Crisp white foam crest
        const w1 = hexCorner(p.x, p.y + yShift, size + waveOut * 0.72, i);
        const w2 = hexCorner(p.x, p.y + yShift, size + waveOut * 0.72, (i + 1) % 6);
        ctx.beginPath();
        ctx.moveTo(w1.x, w1.y);
        ctx.lineTo(w2.x, w2.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.56 + 0.28 * Math.sin(wavePhase + 0.4)).toFixed(3)})`;
        ctx.lineWidth = 1.9;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHexCliffs(size, cliffDepth) {
    const lipH = Math.max(2, cliffDepth * 0.24);

    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      const c0 = hexCorner(p.x, p.y, size - 0.4, 0); // bottom-right
      const c1 = hexCorner(p.x, p.y, size - 0.4, 1); // bottom
      const c2 = hexCorner(p.x, p.y, size - 0.4, 2); // bottom-left

      // Soft cast shadow into the turquoise water below
      ctx.fillStyle = 'rgba(4, 22, 38, 0.32)';
      ctx.beginPath();
      ctx.moveTo(c2.x, c2.y + cliffDepth * 0.8);
      ctx.lineTo(c1.x, c1.y + cliffDepth * 0.9);
      ctx.lineTo(c0.x, c0.y + cliffDepth * 0.8);
      ctx.lineTo(c0.x + 2, c0.y + cliffDepth + 4.5);
      ctx.lineTo(c1.x + 2, c1.y + cliffDepth + 5.5);
      ctx.lineTo(c2.x + 1, c2.y + cliffDepth + 4.5);
      ctx.closePath();
      ctx.fill();

      // Left-front cliff face (corners 2 -> 1): catches warm top-left sunlight
      const leftGrad = ctx.createLinearGradient(0, c2.y, 0, c1.y + cliffDepth);
      leftGrad.addColorStop(0, '#9d7c58');
      leftGrad.addColorStop(0.55, '#7a5c40');
      leftGrad.addColorStop(1, '#4d3a2a');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(c2.x, c2.y);
      ctx.lineTo(c1.x, c1.y);
      ctx.lineTo(c1.x, c1.y + cliffDepth);
      ctx.lineTo(c2.x, c2.y + cliffDepth);
      ctx.closePath();
      ctx.fill();

      // Sunlit mossy overhang lip on left cliff
      ctx.fillStyle = '#5f8735';
      ctx.beginPath();
      ctx.moveTo(c2.x, c2.y);
      ctx.lineTo(c1.x, c1.y);
      ctx.lineTo(c1.x, c1.y + lipH);
      ctx.lineTo(c2.x, c2.y + lipH);
      ctx.closePath();
      ctx.fill();

      // Right-front cliff face (corners 1 -> 0): cool shaded rock face
      const rightGrad = ctx.createLinearGradient(0, c0.y, 0, c1.y + cliffDepth);
      rightGrad.addColorStop(0, '#6a503c');
      rightGrad.addColorStop(0.55, '#4b382a');
      rightGrad.addColorStop(1, '#2f231b');
      ctx.fillStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c0.x, c0.y);
      ctx.lineTo(c0.x, c0.y + cliffDepth);
      ctx.lineTo(c1.x, c1.y + cliffDepth);
      ctx.closePath();
      ctx.fill();

      // Shaded mossy lip on right cliff
      ctx.fillStyle = '#3f5f24';
      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c0.x, c0.y);
      ctx.lineTo(c0.x, c0.y + lipH);
      ctx.lineTo(c1.x, c1.y + lipH);
      ctx.closePath();
      ctx.fill();

      // Subtle sedimentary strata & vertical cliff facet lines
      const strataY = cliffDepth * 0.62;
      ctx.strokeStyle = 'rgba(255, 232, 198, 0.16)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(c2.x, c2.y + strataY);
      ctx.lineTo(c1.x, c1.y + strataY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(18, 12, 8, 0.34)';
      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c1.x, c1.y + cliffDepth);
      const crackT = 0.35 + (hex.decor ? hex.decor.cliffSeed * 0.35 : 0.15);
      const lx = c2.x + (c1.x - c2.x) * crackT;
      const ly = c2.y + (c1.y - c2.y) * crackT;
      ctx.moveTo(lx, ly + lipH);
      ctx.lineTo(lx, ly + cliffDepth * 0.92);
      ctx.stroke();
    }
  }

  function drawWheatTerrace(cx, cy, size, t, phase) {
    ctx.save();
    traceHex(cx, cy, size - 3.6);
    ctx.clip();

    // Rich sunlit golden base
    const wGrad = ctx.createLinearGradient(cx - size, cy - size, cx + size, cy + size);
    wGrad.addColorStop(0, '#f8d35c');
    wGrad.addColorStop(0.55, '#e6b134');
    wGrad.addColorStop(1, '#c98e1e');
    ctx.fillStyle = wGrad;
    ctx.fillRect(cx - size, cy - size, size * 2, size * 2);

    // Furrowed golden wheat rows with gentle breeze shimmer
    const stripeSpacing = Math.max(4.5, size * 0.14);
    const sway = Math.sin(t * 2.2 + phase) * 1.4;
    ctx.lineWidth = Math.max(1.4, stripeSpacing * 0.38);
    for (let oy = -size; oy <= size; oy += stripeSpacing) {
      ctx.strokeStyle = 'rgba(154, 96, 12, 0.34)';
      ctx.beginPath();
      ctx.moveTo(cx - size, cy + oy);
      ctx.lineTo(cx + size, cy + oy - size * 0.16);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 247, 178, 0.42)';
      ctx.beginPath();
      ctx.moveTo(cx - size + sway, cy + oy + stripeSpacing * 0.45);
      ctx.lineTo(cx + size + sway, cy + oy - size * 0.16 + stripeSpacing * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPineTree(x, y, s, tint) {
    ctx.save();
    ctx.translate(x, y);

    // Soft cast shadow
    ctx.fillStyle = 'rgba(12, 26, 18, 0.34)';
    ctx.beginPath();
    ctx.ellipse(s * 0.2, s * 0.15, s * 0.55, s * 0.25, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(-s * 0.12, -s * 0.18, s * 0.24, s * 0.32);

    // 3 stacked conifer tiers (shaded right, sunlit left)
    const darkGreen = tint > 0.5 ? '#1e522b' : '#1b4a2c';
    const midGreen = tint > 0.5 ? '#2f7a38' : '#2a6f3a';
    const litGreen = tint > 0.5 ? '#58a846' : '#4a9845';

    const tiers = [
      { yBase: -s * 0.12, w: s * 0.58, h: s * 0.62 },
      { yBase: -s * 0.46, w: s * 0.46, h: s * 0.54 },
      { yBase: -s * 0.78, w: s * 0.33, h: s * 0.46 },
    ];

    for (const tr of tiers) {
      // Full cone
      ctx.fillStyle = midGreen;
      ctx.beginPath();
      ctx.moveTo(0, tr.yBase - tr.h);
      ctx.lineTo(tr.w, tr.yBase);
      ctx.lineTo(-tr.w, tr.yBase);
      ctx.closePath();
      ctx.fill();

      // Sunlit left facet
      ctx.fillStyle = litGreen;
      ctx.beginPath();
      ctx.moveTo(0, tr.yBase - tr.h);
      ctx.lineTo(0, tr.yBase);
      ctx.lineTo(-tr.w, tr.yBase);
      ctx.closePath();
      ctx.fill();

      // Shaded right edge
      ctx.fillStyle = darkGreen;
      ctx.beginPath();
      ctx.moveTo(0, tr.yBase - tr.h);
      ctx.lineTo(tr.w, tr.yBase);
      ctx.lineTo(tr.w * 0.22, tr.yBase);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRockCrag(x, y, s) {
    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(14, 24, 30, 0.32)';
    ctx.beginPath();
    ctx.ellipse(s * 0.18, s * 0.1, s * 0.8, s * 0.3, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit left slope
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, s * 0.08);
    ctx.lineTo(-s * 0.06, -s * 0.95);
    ctx.lineTo(s * 0.14, s * 0.12);
    ctx.closePath();
    ctx.fill();

    // Shaded right slope
    ctx.fillStyle = '#5b6472';
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, -s * 0.95);
    ctx.lineTo(s * 0.72, s * 0.08);
    ctx.lineTo(s * 0.14, s * 0.12);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlit snow cap
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, -s * 0.95);
    ctx.lineTo(-s * 0.3, -s * 0.56);
    ctx.lineTo(-s * 0.08, -s * 0.64);
    ctx.lineTo(s * 0.05, -s * 0.54);
    ctx.lineTo(s * 0.22, -s * 0.56);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawWindmill(x, y, s, angle) {
    ctx.save();
    ctx.translate(x, y);

    // Ground shadow
    ctx.fillStyle = 'rgba(28, 20, 8, 0.32)';
    ctx.beginPath();
    ctx.ellipse(s * 0.22, s * 0.42, s * 0.62, s * 0.26, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Tapered timber & cream-plaster tower
    const towerGrad = ctx.createLinearGradient(-s * 0.4, 0, s * 0.4, 0);
    towerGrad.addColorStop(0, '#f3e5c8');
    towerGrad.addColorStop(0.55, '#d9bf94');
    towerGrad.addColorStop(1, '#a68558');
    ctx.fillStyle = towerGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.42);
    ctx.lineTo(-s * 0.28, -s * 0.38);
    ctx.lineTo(s * 0.28, -s * 0.38);
    ctx.lineTo(s * 0.42, s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4927';
    ctx.lineWidth = Math.max(0.8, s * 0.06);
    ctx.stroke();

    // Tiny arched doorway
    ctx.fillStyle = '#4a2f18';
    ctx.beginPath();
    ctx.arc(0, s * 0.26, s * 0.13, Math.PI, 0);
    ctx.lineTo(s * 0.13, s * 0.42);
    ctx.lineTo(-s * 0.13, s * 0.42);
    ctx.closePath();
    ctx.fill();

    // Conical wooden roof cap
    ctx.fillStyle = '#8c4b27';
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.35);
    ctx.lineTo(0, -s * 0.74);
    ctx.lineTo(s * 0.36, -s * 0.35);
    ctx.closePath();
    ctx.fill();

    // Roof highlight
    ctx.fillStyle = '#b46738';
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.35);
    ctx.lineTo(0, -s * 0.74);
    ctx.lineTo(0, -s * 0.35);
    ctx.closePath();
    ctx.fill();

    // Spinning wooden lattice sails
    ctx.save();
    ctx.translate(0, -s * 0.34);
    ctx.rotate(angle);
    const bladeLen = s * 0.92;
    const sailW = s * 0.25;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI * 0.5);
      // Cream canvas sail
      ctx.fillStyle = 'rgba(255, 250, 232, 0.9)';
      ctx.fillRect(s * 0.04, s * 0.2, sailW, bladeLen - s * 0.22);
      ctx.strokeStyle = '#784922';
      ctx.lineWidth = Math.max(0.7, s * 0.055);
      ctx.strokeRect(s * 0.04, s * 0.2, sailW, bladeLen - s * 0.22);
      // Main wooden spar
      ctx.strokeStyle = '#5c3618';
      ctx.lineWidth = Math.max(1.1, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, bladeLen);
      ctx.stroke();
    }
    // Center rotor hub
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.5, s * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawCastleKeep(x, y, s, style, t, flagPhase) {
    ctx.save();
    ctx.translate(x, y);

    // Cast ground shadow
    ctx.fillStyle = 'rgba(10, 18, 28, 0.38)';
    ctx.beginPath();
    ctx.ellipse(s * 0.16, s * 0.44, s * 0.92, s * 0.32, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Central high stone keep behind curtain wall
    const keepW = s * 0.62;
    const keepH = s * 0.88;
    const keepGrad = ctx.createLinearGradient(-keepW * 0.5, 0, keepW * 0.5, 0);
    keepGrad.addColorStop(0, '#eef2f6');
    keepGrad.addColorStop(0.55, '#cbd5e1');
    keepGrad.addColorStop(1, '#8b99ab');
    ctx.fillStyle = keepGrad;
    ctx.fillRect(-keepW * 0.5, -keepH * 0.85, keepW, keepH);

    // Faction-colored pitched spire roof on central keep
    ctx.fillStyle = style.roofTop || '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(-keepW * 0.58, -keepH * 0.84);
    ctx.lineTo(0, -keepH * 1.24);
    ctx.lineTo(keepW * 0.58, -keepH * 0.84);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = style.roofDark || '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(0, -keepH * 1.24);
    ctx.lineTo(keepW * 0.58, -keepH * 0.84);
    ctx.lineTo(0, -keepH * 0.84);
    ctx.closePath();
    ctx.fill();

    // Front curtain wall & flanking turrets
    const wallW = s * 1.18;
    const wallH = s * 0.64;
    const wallGrad = ctx.createLinearGradient(-wallW * 0.5, 0, wallW * 0.5, 0);
    wallGrad.addColorStop(0, '#e5e9f0');
    wallGrad.addColorStop(0.5, '#cbd5e1');
    wallGrad.addColorStop(1, '#7c8a9e');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-wallW * 0.5, -wallH * 0.32, wallW, wallH * 1.02);

    // Left & right corner towers
    const tw = s * 0.34;
    const th = s * 0.78;
    const towerXs = [-wallW * 0.5, wallW * 0.5 - tw];
    for (let idx = 0; idx < 2; idx++) {
      const tx = towerXs[idx];
      ctx.fillStyle = idx === 0 ? '#e2e8f0' : '#94a3b8';
      ctx.fillRect(tx, -th * 0.5, tw, th * 1.08);
      // Crenellations atop tower
      const merlonW = tw / 3;
      ctx.fillRect(tx, -th * 0.64, merlonW * 0.85, th * 0.16);
      ctx.fillRect(tx + merlonW * 2.15, -th * 0.64, merlonW * 0.85, th * 0.16);
      // Tiny arrow slit
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx + tw * 0.42, -th * 0.18, Math.max(1.2, tw * 0.18), th * 0.26);
    }

    // Center wall merlons
    ctx.fillStyle = '#e2e8f0';
    for (let m = -1; m <= 1; m++) {
      ctx.fillRect(m * s * 0.19 - s * 0.06, -wallH * 0.46, s * 0.12, wallH * 0.16);
    }

    // Recessed arched castle gatehouse
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, s * 0.16, s * 0.18, Math.PI, 0);
    ctx.lineTo(s * 0.18, s * 0.45);
    ctx.lineTo(-s * 0.18, s * 0.45);
    ctx.closePath();
    ctx.fill();

    // Stone outline polish
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.52)';
    ctx.lineWidth = Math.max(0.8, s * 0.055);
    ctx.strokeRect(-wallW * 0.5, -wallH * 0.32, wallW, wallH * 1.02);

    // Waving faction pennant atop central keep spire
    const poleBaseY = -keepH * 1.22;
    const poleTopY = poleBaseY - s * 0.48;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = Math.max(1.0, s * 0.065);
    ctx.beginPath();
    ctx.moveTo(0, poleBaseY);
    ctx.lineTo(0, poleTopY);
    ctx.stroke();

    const wave = Math.sin(t * 5.2 + flagPhase) * s * 0.11;
    ctx.fillStyle = style.flagColor || style.fillTop;
    ctx.beginPath();
    ctx.moveTo(0, poleTopY);
    ctx.quadraticCurveTo(s * 0.28, poleTopY - wave * 0.6, s * 0.56, poleTopY + s * 0.08 + wave);
    ctx.lineTo(0, poleTopY + s * 0.24);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawArmyBadge(cx, cy, hex, style, size, t, isReadyAttacker) {
    const hasStruct = hex.farm || hex.fort;
    const r = Math.max(9.8, size * (hasStruct ? 0.295 : 0.32));
    const baseY = cy + (hasStruct ? size * 0.24 : size * 0.06);
    const pulseAmt = isReadyAttacker ? Math.sin(t * 5.2 + hex.q * 0.7) : 0;
    const scale = 1 + (isReadyAttacker ? pulseAmt * 0.045 : 0);

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    // Subtle golden readiness halo for player's frontline attackers
    if (isReadyAttacker) {
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.18 + 0.12 * pulseAmt).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Miniature crossed steel swords peeking behind the shield
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(1.5, r * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.92);
    ctx.lineTo(r * 0.65, r * 0.58);
    ctx.moveTo(r * 0.85, -r * 0.92);
    ctx.lineTo(-r * 0.65, r * 0.58);
    ctx.stroke();
    // Golden sword pommels
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(-r * 0.88, -r * 0.95, Math.max(1.3, r * 0.12), 0, Math.PI * 2);
    ctx.arc(r * 0.88, -r * 0.95, Math.max(1.3, r * 0.12), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Miniature Knight Helmet crest perched on top of shield
    if (hex.owner >= 0) {
      ctx.save();
      ctx.translate(0, -r * 0.95);
      // Plume
      ctx.fillStyle = style.flagColor || style.stroke;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.24, r * 0.26, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Steel helm dome
      ctx.fillStyle = '#dbe4ef';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, Math.PI, 0);
      ctx.lineTo(r * 0.26, r * 0.22);
      ctx.lineTo(-r * 0.26, r * 0.22);
      ctx.closePath();
      ctx.fill();
      // Visor slit
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-r * 0.18, -r * 0.02, r * 0.36, Math.max(1.1, r * 0.09));
      ctx.restore();
    }

    // Soft drop shadow beneath shield
    ctx.fillStyle = 'rgba(5, 12, 22, 0.48)';
    ctx.beginPath();
    ctx.moveTo(0, r * 1.18);
    ctx.quadraticCurveTo(r * 0.95, r * 0.58, r * 0.9, -r * 0.62);
    ctx.lineTo(0, -r * 0.9);
    ctx.lineTo(-r * 0.9, -r * 0.62);
    ctx.quadraticCurveTo(-r * 0.95, r * 0.58, 0, r * 1.18);
    ctx.closePath();
    ctx.fill();

    // Glossy 3D Heraldic Kite Shield
    ctx.translate(0, -1.6);
    const traceShield = () => {
      ctx.beginPath();
      ctx.moveTo(0, r * 1.12);
      ctx.quadraticCurveTo(r * 0.92, r * 0.52, r * 0.86, -r * 0.64);
      ctx.lineTo(0, -r * 0.92);
      ctx.lineTo(-r * 0.86, -r * 0.64);
      ctx.quadraticCurveTo(-r * 0.92, r * 0.52, 0, r * 1.12);
      ctx.closePath();
    };

    const shieldGrad = ctx.createLinearGradient(-r * 0.5, -r, r * 0.5, r);
    shieldGrad.addColorStop(0, style.fillTop);
    shieldGrad.addColorStop(0.55, style.badgeBg);
    shieldGrad.addColorStop(1, style.fillDark);
    traceShield();
    ctx.fillStyle = shieldGrad;
    ctx.fill();

    // Glossy metallic top-left sheen clipped inside shield
    ctx.save();
    traceShield();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-r, -r);
    ctx.lineTo(r * 0.25, -r);
    ctx.lineTo(-r * 0.45, r * 0.7);
    ctx.lineTo(-r, r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Shield metallic bevel rim (ornate gold if Fort or ready attacker)
    traceShield();
    ctx.lineWidth = hex.fort ? 2.4 : isReadyAttacker ? 2.0 : 1.6;
    ctx.strokeStyle = hex.fort ? '#fde047' : isReadyAttacker ? '#fef08a' : style.stroke;
    ctx.stroke();

    // Troop count numeral with crisp drop shadow
    ctx.font = `900 ${Math.round(r * 1.06)}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillText(String(hex.troops), 0, 1.8);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(hex.troops), 0, 0.4);

    // Subtle elite gold pips for large stacks (>=6)
    if (hex.troops >= 6) {
      ctx.fillStyle = '#fde047';
      const pipY = r * 0.72;
      ctx.beginPath();
      ctx.arc(-r * 0.22, pipY, Math.max(1.1, r * 0.08), 0, Math.PI * 2);
      ctx.arc(0, pipY + r * 0.09, Math.max(1.2, r * 0.09), 0, Math.PI * 2);
      ctx.arc(r * 0.22, pipY, Math.max(1.1, r * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawTacticalArrow(fromHex, toHex, isAttack, t) {
    const p1 = axialToPixel(fromHex.q, fromHex.r);
    const p2 = axialToPixel(toHex.q, toHex.r);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;

    // Arch nicely over terrain
    const curve = Math.min(22, len * 0.22);
    const mx = (p1.x + p2.x) * 0.5 - uy * curve;
    const my = (p1.y + p2.y) * 0.5 + ux * curve;

    const startX = p1.x + ux * (state.hexSize * 0.3);
    const startY = p1.y + uy * (state.hexSize * 0.3);
    const endX = p2.x - ux * (state.hexSize * 0.32);
    const endY = p2.y - uy * (state.hexSize * 0.32);

    const color = isAttack ? '#fb7185' : '#38bdf8';
    const core = isAttack ? '#ffe4e6' : '#e0f2fe';
    const glow = isAttack ? 'rgba(244, 63, 94, 0.7)' : 'rgba(56, 189, 248, 0.7)';

    ctx.save();
    // Glowing outer ribbon
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = color;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(mx, my, endX, endY);
    ctx.stroke();

    // Inner bright core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = core;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(mx, my, endX, endY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Animated flowing chevrons along the curved path
    const numChevrons = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < numChevrons; i++) {
      const u = ((i / numChevrons) + (t * 1.15) % 1) % 1;
      if (u < 0.08 || u > 0.88) continue;
      const inv = 1 - u;
      const bx = inv * inv * startX + 2 * inv * u * mx + u * u * endX;
      const by = inv * inv * startY + 2 * inv * u * my + u * u * endY;
      const tx = 2 * inv * (mx - startX) + 2 * u * (endX - mx);
      const ty = 2 * inv * (my - startY) + 2 * u * (endY - my);
      const ang = Math.atan2(ty, tx);
      const cs = 5.2;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.beginPath();
      ctx.moveTo(bx - cs * Math.cos(ang - 0.65), by - cs * Math.sin(ang - 0.65));
      ctx.lineTo(bx, by);
      ctx.lineTo(bx - cs * Math.cos(ang + 0.65), by - cs * Math.sin(ang + 0.65));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Crisp glowing arrowhead
    const angle = Math.atan2(endY - my, endX - mx);
    const headLen = 14;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(endX + Math.cos(angle) * 3, endY + Math.sin(angle) * 3);
    ctx.lineTo(endX - headLen * Math.cos(angle - 0.52), endY - headLen * Math.sin(angle - 0.52));
    ctx.lineTo(endX - headLen * 0.65 * Math.cos(angle), endY - headLen * 0.65 * Math.sin(angle));
    ctx.lineTo(endX - headLen * Math.cos(angle + 0.52), endY - headLen * Math.sin(angle + 0.52));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Win probability pill badge on arrow midpoint if attack
    if (isAttack) {
      const chance = Math.round(getWinChance(fromHex.troops, toHex.troops, toHex.fort) * 100);
      ctx.shadowBlur = 6;
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.fillStyle = 'rgba(9, 18, 32, 0.94)';
      const bw = 48;
      const bh = 22;
      roundRectPath(mx - bw / 2, my - bh / 2, bw, bh, 8);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = chance >= 65 ? '#86efac' : chance >= 45 ? '#fde047' : '#fca5a5';
      ctx.lineWidth = 1.7;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${chance}%`, mx, my + 0.5);
    }

    ctx.restore();
  }

  function drawCrossedSwordsFlash(x, y, prog, color) {
    const burst = Math.sin(prog * Math.PI);
    const sc = (0.7 + prog * 0.55) * Math.max(0.85, state.hexSize / 40);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha = Math.max(0, burst);

    // Radiant impact starburst
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + prog * 1.4;
      const rad = i % 2 === 0 ? 22 * burst : 7 * burst;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Two slashing gleaming steel blades
    const slashAng = 0.68 + (1 - prog) * 0.35;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * slashAng);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(3.2, 6);
      ctx.lineTo(0, 10);
      ctx.lineTo(-3.2, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold crossguard
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-6, 5, 12, 2.5);
      ctx.restore();
    }

    // White-hot center clash spark
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5 * burst, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawDieToken(d) {
    const alpha = Math.min(1, (d.life / d.maxLife) * 1.6);
    const sz = 11;
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    ctx.globalAlpha = Math.max(0, alpha);

    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 1.7;
    roundRectPath(-sz / 2, -sz / 2, sz, sz, 2.6);
    ctx.fill();
    ctx.stroke();

    // Crisp pips
    ctx.fillStyle = '#1e293b';
    const pipR = 1.15;
    const o = 2.6;
    const pipLayouts = {
      1: [[0, 0]],
      2: [[-o, -o], [o, o]],
      3: [[-o, -o], [0, 0], [o, o]],
      4: [[-o, -o], [o, -o], [-o, o], [o, o]],
      5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
      6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]],
    };
    const pts = pipLayouts[d.val] || pipLayouts[1];
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, pipR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render(dt) {
    state.time += dt;
    const t = state.time;

    // Update shake
    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      const mag = state.shakeIntensity * (state.shakeTime / 0.22);
      shakeX = (Math.random() - 0.5) * 2 * mag;
      shakeY = (Math.random() - 0.5) * 2 * mag;
    }

    ctx.save();
    ctx.scale(state.dpr, state.dpr);

    // 1. Sunlit Ocean Backdrop, Subtle Hex Grid, Ripples & Drifting Cloud Shadows
    drawOcean(t, dt);

    ctx.translate(shakeX, shakeY);

    const size = state.hexSize;
    const cliffDepth = Math.max(6, size * 0.21);
    const selHex = state.selectedKey ? state.hexMap.get(state.selectedKey) : null;
    const hovHex = state.hoveredKey ? state.hexMap.get(state.hoveredKey) : null;

    // 2. Layered Turquoise Coastal Shallows & Animated White Surf Foam
    drawCoastalShallows(t, size, cliffDepth);

    // 3. Multi-Layered 3D Extruded Rocky Cliff Faces
    drawHexCliffs(size, cliffDepth);

    // 4. Tactile Beveled Hex Tops, Lush Grassy Surfaces & Golden Wheat Fields
    for (const hex of state.hexes) {
      if (hex.pulse > 0) hex.pulse = Math.max(0, hex.pulse - dt * 2.2);

      const p = axialToPixel(hex.q, hex.r);
      const st = getFactionStyle(hex.owner);

      traceHex(p.x, p.y, size - 0.5);
      const turfGrad = ctx.createLinearGradient(p.x - size * 0.7, p.y - size * 0.9, p.x + size * 0.7, p.y + size * 0.9);
      turfGrad.addColorStop(0, st.turfTop);
      turfGrad.addColorStop(1, st.turfBot);
      ctx.fillStyle = turfGrad;
      ctx.fill();

      // Smooth faction heraldry tint overlay
      if (st.tintOverlay) {
        ctx.fillStyle = st.tintOverlay;
        ctx.fill();
      }

      // Per-hex hand-painted tonal variation
      ctx.fillStyle = hex.shade > 0 ? 'rgba(255, 250, 215, 0.06)' : 'rgba(10, 22, 18, 0.065)';
      ctx.fill();

      // Golden terraced wheat field stripes on Farm hexes
      if (hex.farm) {
        drawWheatTerrace(p.x, p.y, size, t, hex.decor ? hex.decor.windPhase : 0);
      } else if (hex.decor && size >= 24) {
        // Subtle meadow grass tufts & tiny wildflower specks
        for (const tf of hex.decor.tufts) {
          const tx = p.x + tf.dx * size;
          const ty = p.y + tf.dy * size;
          if (tf.flower) {
            ctx.fillStyle = tf.fColor;
            ctx.globalAlpha = 0.65;
            ctx.beginPath();
            ctx.arc(tx, ty, Math.max(1.0, size * 0.03), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          } else {
            ctx.strokeStyle = 'rgba(255, 255, 220, 0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tx - 2, ty);
            ctx.lineTo(tx, ty - 2.6);
            ctx.lineTo(tx + 2, ty);
            ctx.stroke();
          }
        }
      }

      // Action pulse glow overlay
      if (hex.pulse > 0) {
        traceHex(p.x, p.y, size - 0.8);
        ctx.fillStyle = `rgba(255, 255, 240, ${(hex.pulse * 0.32).toFixed(3)})`;
        ctx.fill();
      }

      // Tactile 3D top bevel highlight (sunlit top-left edges, shaded bottom-right)
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = 'rgba(255, 252, 224, 0.28)';
      ctx.beginPath();
      const b2 = hexCorner(p.x, p.y, size - 1.3, 2);
      const b3 = hexCorner(p.x, p.y, size - 1.3, 3);
      const b4 = hexCorner(p.x, p.y, size - 1.3, 4);
      const b5 = hexCorner(p.x, p.y, size - 1.3, 5);
      ctx.moveTo(b2.x, b2.y);
      ctx.lineTo(b3.x, b3.y);
      ctx.lineTo(b4.x, b4.y);
      ctx.lineTo(b5.x, b5.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(12, 24, 18, 0.24)';
      ctx.beginPath();
      const b0 = hexCorner(p.x, p.y, size - 1.3, 0);
      const b1 = hexCorner(p.x, p.y, size - 1.3, 1);
      ctx.moveTo(b5.x, b5.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();
    }

    // 5. Vibrant Glowing Outer Faction Border Ribbons (cover-art signature!)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const activePulse = 0.5 + 0.5 * Math.sin(t * 4.2);

    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      const st = getFactionStyle(hex.owner);
      const isOwned = hex.owner >= 0;
      const isActive = isOwned && state.mode === 'playing' && hex.owner === state.activeFaction;

      for (let i = 0; i < 6; i++) {
        const nbr = state.hexMap.get(hexKey(hex.q + HEX_DIRS[i].q, hex.r + HEX_DIRS[i].r));
        if (nbr && nbr.owner === hex.owner) {
          // Subtle recessed interior turf seam
          if (i < 3) {
            const s1 = hexCorner(p.x, p.y, size - 0.8, i);
            const s2 = hexCorner(p.x, p.y, size - 0.8, (i + 1) % 6);
            ctx.beginPath();
            ctx.moveTo(s1.x, s1.y);
            ctx.lineTo(s2.x, s2.y);
            ctx.strokeStyle = 'rgba(16, 32, 24, 0.18)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          continue;
        }

        const c1 = hexCorner(p.x, p.y, size - 1.1, i);
        const c2 = hexCorner(p.x, p.y, size - 1.1, (i + 1) % 6);

        // Dark outer anchor edge
        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        ctx.lineTo(c2.x, c2.y);
        ctx.strokeStyle = st.borderOuter;
        ctx.lineWidth = isOwned ? 3.5 : 2.3;
        ctx.stroke();

        const ic1 = hexCorner(p.x, p.y, size - 3.0, i);
        const ic2 = hexCorner(p.x, p.y, size - 3.0, (i + 1) % 6);

        if (isOwned) {
          // Luminous outer ribbon aura (layered translucent stroke = 60fps glow!)
          ctx.beginPath();
          ctx.moveTo(ic1.x, ic1.y);
          ctx.lineTo(ic2.x, ic2.y);
          ctx.strokeStyle = st.ribbonGlow;
          ctx.lineWidth = isActive ? 6.6 + activePulse * 1.8 : 5.6;
          ctx.stroke();

          // Bright saturated neon ribbon core
          ctx.beginPath();
          ctx.moveTo(ic1.x, ic1.y);
          ctx.lineTo(ic2.x, ic2.y);
          ctx.strokeStyle = st.ribbonCore;
          ctx.lineWidth = isActive ? 2.9 : 2.5;
          ctx.stroke();

          // White-hot inner gleam
          ctx.beginPath();
          ctx.moveTo(ic1.x, ic1.y);
          ctx.lineTo(ic2.x, ic2.y);
          ctx.strokeStyle = st.ribbonHot;
          ctx.globalAlpha = isActive ? 0.9 : 0.72;
          ctx.lineWidth = 1.05;
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          // Crisp warm sunlit rim on neutral island shores
          ctx.beginPath();
          ctx.moveTo(ic1.x, ic1.y);
          ctx.lineTo(ic2.x, ic2.y);
          ctx.strokeStyle = 'rgba(226, 238, 198, 0.42)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 6. Valid Target Highlights when Player selects one of their hexes
    const canPlayerMove =
      state.mode === 'playing' &&
      !state.isProcessingTurn &&
      state.activeFaction === 0 &&
      selHex &&
      selHex.owner === 0;

    if (canPlayerMove && selHex.troops >= 2) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 6);
      for (const nbr of getNeighbors(selHex)) {
        const np = axialToPixel(nbr.q, nbr.r);
        if (nbr.owner !== 0) {
          // Valid Attack Target
          traceHex(np.x, np.y, size - 4.0);
          ctx.fillStyle = `rgba(251, 113, 133, ${(0.14 + pulse * 0.12).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(254, 205, 211, ${(0.72 + pulse * 0.28).toFixed(3)})`;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        } else if (nbr.troops < MAX_TROOPS && !selHex.transferredIn) {
          // Valid Reinforce Target
          traceHex(np.x, np.y, size - 4.0);
          ctx.fillStyle = `rgba(56, 189, 248, ${(0.12 + pulse * 0.1).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(186, 230, 253, ${(0.65 + pulse * 0.35).toFixed(3)})`;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      }
    }

    // 7. Hover & Selection Outlines
    if (hovHex && state.mode === 'playing') {
      const hp = axialToPixel(hovHex.q, hovHex.r);
      traceHex(hp.x, hp.y, size - 2.2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 2.3;
      ctx.stroke();
    }

    if (selHex && state.mode === 'playing') {
      const sp = axialToPixel(selHex.q, selHex.r);
      const pulse = 0.6 + 0.4 * Math.sin(t * 5.5);
      ctx.save();
      traceHex(sp.x, sp.y, size - 2.4);
      ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.78 + pulse * 0.22).toFixed(3)})`;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.restore();
    }

    // 8. Miniature Terrain Props, Handcrafted Structures & Heroic Armies (Painter's Order!)
    const propScale = Math.max(8.5, size * 0.28);
    const structScale = Math.max(11.5, size * 0.36);
    const playerTurnActive = state.mode === 'playing' && state.activeFaction === 0 && !state.isProcessingTurn;

    for (const hex of state.hexes) {
      const p = axialToPixel(hex.q, hex.r);
      const st = getFactionStyle(hex.owner);
      const dec = hex.decor;

      // Miniature pine trees & alpine rocky crags on uncluttered corners
      if (dec && !hex.farm) {
        if (dec.rockCrag && !hex.fort) {
          drawRockCrag(p.x + dec.rockSide * size * 0.34, p.y - size * 0.26, propScale * 1.28);
        } else if (dec.trees.length) {
          for (const tr of dec.trees) {
            // Skip trees that would sit behind a Fort castle
            if (hex.fort && tr.side === 'right') continue;
            drawPineTree(p.x + tr.dx * size, p.y + tr.dy * size, propScale * tr.s, tr.tint);
          }
        }
      }

      // Handcrafted Structures: Farm Windmill & Fort Stone Castle Keep
      if (hex.farm && hex.fort) {
        // Harmonious side-by-side placement when a hex has both
        const windAng = t * 1.85 + (dec ? dec.windPhase : 0);
        drawWindmill(p.x - size * 0.34, p.y - size * 0.34, structScale * 0.88, windAng);
        drawCastleKeep(p.x + size * 0.32, p.y - size * 0.32, structScale * 0.88, st, t, dec ? dec.flagPhase : 0);
      } else if (hex.farm) {
        const windAng = t * 1.85 + (dec ? dec.windPhase : 0);
        drawWindmill(p.x - size * 0.22, p.y - size * 0.35, structScale * 1.02, windAng);
      } else if (hex.fort) {
        drawCastleKeep(p.x + size * 0.14, p.y - size * 0.34, structScale * 1.05, st, t, dec ? dec.flagPhase : 0);
      }

      // Heroic Army Token (Knight Helm + Crossed Swords + Glossy Heraldic Shield)
      const isReadyAttacker = playerTurnActive && hex.owner === 0 && hex.troops >= 2 && isFrontlineHex(hex);
      drawArmyBadge(p.x, p.y, hex, st, size, t, isReadyAttacker);
    }

    // 9. Tactical Curved Glowing Arrow from Selected Hex to Hovered Valid Neighbor
    if (canPlayerMove && selHex.troops >= 2 && hovHex && hovHex.key !== selHex.key && areAdjacent(selHex, hovHex)) {
      if (hovHex.owner !== 0) {
        drawTacticalArrow(selHex, hovHex, true, t);
      } else if (hovHex.troops < MAX_TROOPS && !selHex.transferredIn) {
        drawTacticalArrow(selHex, hovHex, false, t);
      }
    }

    // 10. Smooth Radial & Hexagonal Territory-Capture Ripple Waves
    for (let i = state.captureWaves.length - 1; i >= 0; i--) {
      const w = state.captureWaves[i];
      w.life -= dt;
      if (w.life <= 0) {
        state.captureWaves.splice(i, 1);
        continue;
      }
      const prog = 1 - w.life / w.maxLife;
      const easeOut = 1 - Math.pow(1 - prog, 2.2);
      ctx.save();
      // Expanding hex ripple
      traceHex(w.x, w.y, size * (0.92 + easeOut * 0.85));
      ctx.strokeStyle = w.color;
      ctx.globalAlpha = (1 - prog) * 0.88;
      ctx.lineWidth = 4.5 * (1 - prog) + 1;
      ctx.stroke();

      // Secondary inner radial shockwave ring
      ctx.beginPath();
      ctx.arc(w.x, w.y, size * (0.4 + easeOut * 1.15), 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = (1 - prog) * 0.5;
      ctx.lineWidth = 2.2 * (1 - prog) + 0.5;
      ctx.stroke();
      ctx.restore();
    }

    // 11. Battle Lunge Trails & Dramatic Crossed-Sword Clash Flashes
    for (let i = state.clashAnims.length - 1; i >= 0; i--) {
      const c = state.clashAnims[i];
      c.life -= dt;
      if (c.life <= 0) {
        state.clashAnims.splice(i, 1);
        continue;
      }
      const prog = 1 - c.life / c.maxLife;
      const ease = prog < 0.5 ? prog * 2 : (1 - prog) * 2;
      const x = c.fromX + (c.toX - c.fromX) * (c.won ? prog : ease * 0.65);
      const y = c.fromY + (c.toY - c.fromY) * (c.won ? prog : ease * 0.65);

      ctx.save();
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, 7.5 * (1 - prog * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (c.type === 'attack') {
        drawCrossedSwordsFlash(c.midX, c.midY, prog, c.color);
      }
    }

    // 12. Flying Dice Cubes on Combat Impact
    for (let i = state.diceFx.length - 1; i >= 0; i--) {
      const d = state.diceFx[i];
      d.life -= dt;
      if (d.life <= 0) {
        state.diceFx.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 260 * dt;
      d.rot += d.vrot * dt;
      drawDieToken(d);
    }

    // 13. Impact Spark Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 14. Spinning Gold Coin Fountain Particles
    for (let i = state.coins.length - 1; i >= 0; i--) {
      const cn = state.coins[i];
      cn.life -= dt;
      if (cn.life <= 0) {
        state.coins.splice(i, 1);
        continue;
      }
      cn.x += cn.vx * dt;
      cn.y += cn.vy * dt;
      cn.vy += 310 * dt;
      cn.spin += cn.vspin * dt;
      const alpha = Math.min(1, (cn.life / cn.maxLife) * 1.8);
      const flip = Math.max(0.22, Math.abs(Math.cos(cn.spin)));

      ctx.save();
      ctx.translate(cn.x, cn.y);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, cn.size * flip, cn.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Coin glint highlight
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(-cn.size * 0.2 * flip, -cn.size * 0.22, cn.size * 0.35 * flip, cn.size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 15. Animated Battle Clash & Feedback Popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        state.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
      const prog = 1 - pop.life / pop.maxLife;
      const alpha = prog < 0.72 ? 1 : 1 - (prog - 0.72) / 0.28;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const mainFont = `800 ${Math.round(14 * pop.scale)}px "Segoe UI", system-ui, sans-serif`;
      const subFont = `700 ${Math.round(10.5 * pop.scale)}px "Segoe UI", system-ui, sans-serif`;

      ctx.font = mainFont;
      const wMain = ctx.measureText(pop.text).width;
      ctx.font = subFont;
      const wSub = pop.subtext ? ctx.measureText(pop.subtext).width : 0;

      const boxW = Math.max(wMain, wSub) + 18;
      const boxH = pop.subtext ? 35 : 24;

      ctx.fillStyle = 'rgba(8, 17, 30, 0.9)';
      ctx.strokeStyle = pop.color;
      ctx.lineWidth = 1.5;
      roundRectPath(pop.x - boxW / 2, pop.y - boxH / 2, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = mainFont;
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.subtext ? pop.y - 6 : pop.y + 0.5);

      if (pop.subtext) {
        ctx.font = subFont;
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(pop.subtext, pop.x, pop.y + 8.5);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== MAIN LOOP & BOOTSTRAP ====================
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    render(dt);
    requestAnimationFrame(loop);
  }

  handleResize();
  generateMap(state.mapSize);
  showTitleScreen();
  requestAnimationFrame(loop);
})();
