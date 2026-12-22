(() => {
  "use strict";

  // =========================================================================
  // CONSTANTS & CONFIGURATION
  // =========================================================================
  const COLS = 16;
  const ROWS = 10;
  const TILE = 60;
  const CANVAS_W = COLS * TILE; // 960 logical width
  const CANVAS_H = ROWS * TILE; // 600 logical height
  const STORAGE_BEST_KEY = "orbital_defense_best_score_v1";
  const STARTING_CREDITS = 220;
  const STARTING_LIVES = 20;
  const SELL_REFUND_RATE = 0.7;
  const PRIORITIES = ["FIRST", "STRONGEST", "CLOSEST"];

  const DECK_Y = 0.1;
  const PATH_Y = -0.02;

  const MAPS = {
    alpha: {
      id: "alpha",
      name: "OUTPOST ALPHA",
      subtitle: "Winding S-Path",
      lanes: [
        [
          [0, 1], [12, 1], [12, 3], [3, 3], [3, 6], [12, 6], [12, 8], [15, 8]
        ]
      ]
    },
    twin: {
      id: "twin",
      name: "TWIN SECTOR",
      subtitle: "Forked Dual-Lane",
      lanes: [
        [
          [0, 4], [2, 4], [2, 0], [6, 0], [6, 3], [10, 3], [10, 0], [13, 0], [13, 4], [15, 4]
        ],
        [
          [0, 4], [2, 4], [2, 9], [6, 9], [6, 6], [10, 6], [10, 9], [13, 9], [13, 4], [15, 4]
        ]
      ]
    }
  };

  const TOWER_DEFS = {
    pulse: {
      id: "pulse",
      name: "Pulse Turret",
      role: "Fast Single-Target Laser",
      desc: "High-cadence energy repeater ideal for steady DPS against drones and speeders.",
      color: "#38bdf8",
      hex: 0x38bdf8,
      glow: "rgba(56, 189, 248, 0.35)",
      levels: [
        { cost: 60,  damage: 19, rate: 2.8, range: 165 },
        { cost: 75,  damage: 34, rate: 3.4, range: 190 },
        { cost: 115, damage: 58, rate: 4.2, range: 215 }
      ]
    },
    mortar: {
      id: "mortar",
      name: "Plasma Mortar",
      role: "Heavy Splash AoE",
      desc: "Launches superheated plasma shells that detonate in a fiery shockwave across clusters.",
      color: "#fb923c",
      hex: 0xfb923c,
      glow: "rgba(251, 146, 60, 0.35)",
      levels: [
        { cost: 110, damage: 48,  rate: 0.65, range: 210, splash: 70, projectileSpeed: 390 },
        { cost: 120, damage: 90,  rate: 0.78, range: 235, splash: 86, projectileSpeed: 430 },
        { cost: 170, damage: 160, rate: 0.92, range: 265, splash: 104, projectileSpeed: 470 }
      ]
    },
    cryo: {
      id: "cryo",
      name: "Cryo Emitter",
      role: "Slow Field + Frost Pulse",
      desc: "Emits sub-zero pulses that chill all hostiles in radius and deal focused frost damage.",
      color: "#22d3ee",
      hex: 0x22d3ee,
      glow: "rgba(34, 211, 238, 0.32)",
      levels: [
        { cost: 85,  damage: 11, rate: 1.2, range: 145, slow: 0.36, slowDur: 2.3 },
        { cost: 95,  damage: 20, rate: 1.4, range: 170, slow: 0.48, slowDur: 2.6 },
        { cost: 135, damage: 34, rate: 1.65, range: 195, slow: 0.60, slowDur: 3.0 }
      ]
    },
    railgun: {
      id: "railgun",
      name: "Railgun Spire",
      role: "Armor-Piercing Hyperbeam",
      desc: "Long-range electromagnetic lance that pierces every enemy along its firing line and ignores armor.",
      color: "#e879f9",
      hex: 0xe879f9,
      glow: "rgba(232, 121, 249, 0.35)",
      levels: [
        { cost: 145, damage: 105, rate: 0.44, range: 280, beamLength: 360 },
        { cost: 165, damage: 205, rate: 0.52, range: 325, beamLength: 430 },
        { cost: 230, damage: 375, rate: 0.64, range: 380, beamLength: 520 }
      ]
    }
  };

  const ENEMY_DEFS = {
    scout: {
      name: "Scout Drone",
      hp: 58,
      speed: 74,
      reward: 10,
      score: 45,
      livesCost: 1,
      radius: 12,
      armor: 0,
      shield: 0,
      regen: 0,
      color: "#fbbf24",
      hex: 0xfbbf24
    },
    speeder: {
      name: "Speeder Swarm",
      hp: 36,
      speed: 118,
      reward: 8,
      score: 35,
      livesCost: 1,
      radius: 10,
      armor: 0,
      shield: 0,
      regen: 0,
      color: "#f472b6",
      hex: 0xf472b6
    },
    walker: {
      name: "Armored Walker",
      hp: 165,
      speed: 48,
      reward: 17,
      score: 85,
      livesCost: 1,
      radius: 15,
      armor: 0.28,
      shield: 0,
      regen: 0,
      color: "#fb923c",
      hex: 0xfb923c
    },
    cruiser: {
      name: "Shielded Cruiser",
      hp: 150,
      speed: 58,
      reward: 24,
      score: 120,
      livesCost: 2,
      radius: 16,
      armor: 0.1,
      shield: 115,
      shieldRegen: 16,
      regen: 0,
      color: "#38bdf8",
      hex: 0x38bdf8
    },
    regenerator: {
      name: "Bio-Regenerator",
      hp: 255,
      speed: 52,
      reward: 28,
      score: 140,
      livesCost: 2,
      radius: 16,
      armor: 0.08,
      shield: 0,
      regen: 14,
      color: "#34d399",
      hex: 0x34d399
    },
    boss: {
      name: "Boss Dreadnought",
      hp: 1250,
      speed: 36,
      reward: 120,
      score: 750,
      livesCost: 5,
      radius: 23,
      armor: 0.2,
      shield: 420,
      shieldRegen: 22,
      regen: 8,
      color: "#f43f5e",
      hex: 0xf43f5e,
      isBoss: true
    }
  };

  // 15 Handcrafted Escalating Waves (Boss Dreadnoughts on waves 5, 10, 15)
  const WAVES = [
    {
      title: "SCOUT RECON",
      intel: "10 Scout Drones probing the outer perimeter.",
      hpScale: 1.0,
      groups: [
        { type: "scout", count: 10, interval: 0.85, delay: 0 }
      ]
    },
    {
      title: "PERIMETER PROBE",
      intel: "Scout Drones reinforced by fast Speeder Swarms.",
      hpScale: 1.08,
      groups: [
        { type: "scout", count: 8, interval: 0.75, delay: 0 },
        { type: "speeder", count: 8, interval: 0.45, delay: 1.4 }
      ]
    },
    {
      title: "ARMORED ADVANCE",
      intel: "Armored Walkers (28% plating) lead a Scout escort. Railguns bypass armor.",
      hpScale: 1.15,
      groups: [
        { type: "walker", count: 5, interval: 1.35, delay: 0 },
        { type: "scout", count: 10, interval: 0.65, delay: 1.2 }
      ]
    },
    {
      title: "VELOCITY SURGE",
      intel: "Dense Speeder Swarms backed by Walkers. Plasma Mortars and Cryo excel here.",
      hpScale: 1.24,
      groups: [
        { type: "speeder", count: 16, interval: 0.34, delay: 0 },
        { type: "walker", count: 6, interval: 1.15, delay: 1.6 }
      ]
    },
    {
      title: "BOSS: VANGUARD DREADNOUGHT",
      intel: "WARNING: Mk-I Dreadnought detected with recharging shields and Scout escorts!",
      boss: true,
      hpScale: 1.0,
      groups: [
        { type: "scout", count: 8, interval: 0.6, delay: 0 },
        { type: "boss", count: 1, interval: 1.0, delay: 1.5 },
        { type: "speeder", count: 10, interval: 0.45, delay: 2.2 }
      ]
    },
    {
      title: "AEGIS FLOTILLA",
      intel: "Shielded Cruisers enter the sector. Sustained fire stops shield recharge.",
      hpScale: 1.36,
      groups: [
        { type: "cruiser", count: 7, interval: 1.2, delay: 0 },
        { type: "scout", count: 12, interval: 0.55, delay: 1.2 }
      ]
    },
    {
      title: "BIO-MECH INFUSION",
      intel: "Bio-Regenerators repair hull damage over time. Focus fire to bring them down.",
      hpScale: 1.48,
      groups: [
        { type: "regenerator", count: 6, interval: 1.35, delay: 0 },
        { type: "speeder", count: 16, interval: 0.32, delay: 1.5 }
      ]
    },
    {
      title: "IRON PHALANX",
      intel: "Armored Walkers shielded by Cruisers in tight formation.",
      hpScale: 1.62,
      groups: [
        { type: "walker", count: 10, interval: 0.95, delay: 0 },
        { type: "cruiser", count: 8, interval: 1.05, delay: 1.2 }
      ]
    },
    {
      title: "BLITZKRIEG WING",
      intel: "Massive Speeder Swarm followed by Regenerators and Cruisers.",
      hpScale: 1.78,
      groups: [
        { type: "speeder", count: 24, interval: 0.25, delay: 0 },
        { type: "regenerator", count: 7, interval: 1.1, delay: 1.4 },
        { type: "cruiser", count: 6, interval: 0.95, delay: 1.2 }
      ]
    },
    {
      title: "BOSS: SIEGE DREADNOUGHT",
      intel: "WARNING: Heavy Mk-II Dreadnought flanked by Armored Walkers & Cruisers!",
      boss: true,
      hpScale: 1.95,
      groups: [
        { type: "walker", count: 8, interval: 0.85, delay: 0 },
        { type: "boss", count: 1, interval: 1.0, delay: 1.8 },
        { type: "cruiser", count: 8, interval: 0.9, delay: 1.6 }
      ]
    },
    {
      title: "REGENERATION TIDE",
      intel: "Wave of Bio-Regenerators with high-speed interceptors screening ahead.",
      hpScale: 2.15,
      groups: [
        { type: "speeder", count: 22, interval: 0.24, delay: 0 },
        { type: "regenerator", count: 12, interval: 0.9, delay: 1.2 }
      ]
    },
    {
      title: "SHIELD WALL",
      intel: "Reinforced Shielded Cruisers and heavy Walkers marching together.",
      hpScale: 2.38,
      groups: [
        { type: "cruiser", count: 14, interval: 0.78, delay: 0 },
        { type: "walker", count: 12, interval: 0.8, delay: 1.0 }
      ]
    },
    {
      title: "SWARM OVERLOAD",
      intel: "Relentless mixed assault: Speeders, Cruisers, and Regenerators.",
      hpScale: 2.65,
      groups: [
        { type: "speeder", count: 30, interval: 0.2, delay: 0 },
        { type: "cruiser", count: 10, interval: 0.75, delay: 1.0 },
        { type: "regenerator", count: 10, interval: 0.85, delay: 1.2 }
      ]
    },
    {
      title: "VANGUARD ARMADA",
      intel: "Elite combined-arms vanguard before the final Dreadnought.",
      hpScale: 2.95,
      groups: [
        { type: "walker", count: 14, interval: 0.7, delay: 0 },
        { type: "regenerator", count: 12, interval: 0.75, delay: 1.0 },
        { type: "cruiser", count: 12, interval: 0.7, delay: 1.0 }
      ]
    },
    {
      title: "FINAL BOSS: OMEGA DREADNOUGHT",
      intel: "FINAL WAVE: Dual Dreadnought strike led by Omega Command + elite armada!",
      boss: true,
      hpScale: 3.35,
      groups: [
        { type: "cruiser", count: 10, interval: 0.65, delay: 0 },
        { type: "boss", count: 1, interval: 1.0, delay: 1.5 },
        { type: "regenerator", count: 10, interval: 0.75, delay: 2.0 },
        { type: "boss", count: 1, interval: 1.0, delay: 2.8 },
        { type: "speeder", count: 24, interval: 0.22, delay: 1.5 }
      ]
    }
  ];

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.lastPlay = {};
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 0.5);
        const buf = this.ctx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      } catch (_) {
        this.ctx = null;
      }
    }

    canPlay(key, minGapMs) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return false;
      const now = performance.now();
      if (this.lastPlay[key] && now - this.lastPlay[key] < minGapMs) return false;
      this.lastPlay[key] = now;
      return true;
    }

    playPulse() {
      if (!this.canPlay("pulse", 45)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const jitter = 0.94 + Math.random() * 0.12;
      osc.frequency.setValueAtTime(920 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(240 * jitter, now + 0.085);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    playMortar() {
      if (!this.canPlay("mortar", 90)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
      g1.gain.setValueAtTime(0.22, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g1);
      g1.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(780, now);
        filter.frequency.exponentialRampToValueAtTime(140, now + 0.32);
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.16, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        src.connect(filter);
        filter.connect(g2);
        g2.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.35);
      }
    }

    playCryo() {
      if (!this.canPlay("cryo", 120)) return;
      const now = this.ctx.currentTime;
      const freqs = [587.33, 880];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 1.18, now + 0.2);
        gain.gain.setValueAtTime(0.045 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      });
    }

    playRailgun() {
      if (!this.canPlay("railgun", 110)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "square";
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.24);
      osc2.frequency.setValueAtTime(725, now);
      osc2.frequency.exponentialRampToValueAtTime(55, now + 0.24);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.24);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.27);
      osc2.stop(now + 0.27);
    }

    playBuild() {
      if (!this.canPlay("build", 40)) return;
      const now = this.ctx.currentTime;
      [330, 523.25].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.1, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.11);
      });
    }

    playUpgrade() {
      if (!this.canPlay("upgrade", 60)) return;
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.045;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.095, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    }

    playSell() {
      if (!this.canPlay("sell", 50)) return;
      const now = this.ctx.currentTime;
      [587.33, 440].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.11);
      });
    }

    playWaveStart(isBoss) {
      if (!this.canPlay("wave", 150)) return;
      const now = this.ctx.currentTime;
      const notes = isBoss ? [146.83, 138.59, 110] : [440, 659.25];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = isBoss ? "sawtooth" : "triangle";
        const t = now + i * (isBoss ? 0.16 : 0.1);
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(isBoss ? 0.11 : 0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (isBoss ? 0.34 : 0.18));
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + (isBoss ? 0.36 : 0.2));
      });
    }

    playKill(isBoss) {
      if (!this.canPlay(isBoss ? "bossKill" : "kill", isBoss ? 100 : 55)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isBoss ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(isBoss ? 180 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(isBoss ? 32 : 95, now + (isBoss ? 0.45 : 0.11));
      gain.gain.setValueAtTime(isBoss ? 0.2 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isBoss ? 0.48 : 0.12));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + (isBoss ? 0.5 : 0.13));
    }

    playCoreHit() {
      if (!this.canPlay("coreHit", 120)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.25);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    }

    playVictory() {
      if (!this.canPlay("end", 200)) return;
      const now = this.ctx.currentTime;
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.78);
      });
    }

    playDefeat() {
      if (!this.canPlay("end", 200)) return;
      const now = this.ctx.currentTime;
      const notes = [293.66, 261.63, 220.0, 174.61];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 600;
        const t = now + i * 0.14;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
  }

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const canvas = document.getElementById("gameCanvas");
  const hudCanvas = document.getElementById("hudOverlayCanvas");
  const hudCtx = hudCanvas.getContext("2d");

  const ui = {
    sectorBadge: document.getElementById("sectorBadge"),
    creditsVal: document.getElementById("creditsVal"),
    livesVal: document.getElementById("livesVal"),
    livesPill: document.querySelector(".stat-pill.core"),
    waveVal: document.getElementById("waveVal"),
    scoreVal: document.getElementById("scoreVal"),
    bestVal: document.getElementById("bestVal"),
    speedBtn: document.getElementById("speedBtn"),
    autoWaveBtn: document.getElementById("autoWaveBtn"),
    muteBtn: document.getElementById("muteBtn"),
    pauseBtn: document.getElementById("pauseBtn"),
    resetCamBtn: document.getElementById("resetCamBtn"),
    waveBanner: document.getElementById("waveBanner"),
    waveBannerTitle: document.getElementById("waveBannerTitle"),
    waveBannerSub: document.getElementById("waveBannerSub"),
    placementHint: document.getElementById("placementHint"),
    waveStatusTag: document.getElementById("waveStatusTag"),
    sendWaveBtn: document.getElementById("sendWaveBtn"),
    sendWaveLabel: document.getElementById("sendWaveLabel"),
    sendWaveBonus: document.getElementById("sendWaveBonus"),
    waveIntelText: document.getElementById("waveIntelText"),
    towerBtns: Array.from(document.querySelectorAll(".tower-btn")),
    inspectorTitle: document.getElementById("inspectorTitle"),
    inspectorLevel: document.getElementById("inspectorLevel"),
    inspectorEmpty: document.getElementById("inspectorEmpty"),
    inspectorActive: document.getElementById("inspectorActive"),
    inspectorDesc: document.getElementById("inspectorDesc"),
    inspectorStats: document.getElementById("inspectorStats"),
    priorityBtn: document.getElementById("priorityBtn"),
    upgradeBtn: document.getElementById("upgradeBtn"),
    upgradeBtnText: document.getElementById("upgradeBtnText"),
    upgradeBtnCost: document.getElementById("upgradeBtnCost"),
    sellBtn: document.getElementById("sellBtn"),
    sellBtnVal: document.getElementById("sellBtnVal"),
    startOverlay: document.getElementById("startOverlay"),
    mapOptions: Array.from(document.querySelectorAll(".map-option")),
    startBestVal: document.getElementById("startBestVal"),
    playBtn: document.getElementById("playBtn"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartPauseBtn: document.getElementById("restartPauseBtn"),
    menuPauseBtn: document.getElementById("menuPauseBtn"),
    endOverlay: document.getElementById("endOverlay"),
    endKicker: document.getElementById("endKicker"),
    endTitle: document.getElementById("endTitle"),
    endSubtitle: document.getElementById("endSubtitle"),
    newRecordBadge: document.getElementById("newRecordBadge"),
    endScore: document.getElementById("endScore"),
    endBest: document.getElementById("endBest"),
    endWaves: document.getElementById("endWaves"),
    endKills: document.getElementById("endKills"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    switchMapBtn: document.getElementById("switchMapBtn")
  };

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const sfx = new SoundEngine();

  function loadBestScore() {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_BEST_KEY) || "0", 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(score) {
    try {
      localStorage.setItem(STORAGE_BEST_KEY, String(score));
    } catch (_) {}
  }

  const state = {
    mode: "menu", // 'menu' | 'playing' | 'paused' | 'victory' | 'defeat'
    selectedMapId: "alpha",
    pathSet: new Set(),
    lanesPx: [],
    laneLengths: [],
    spawnPoints: [],
    corePoint: { x: 0, y: 0 },

    credits: STARTING_CREDITS,
    lives: STARTING_LIVES,
    maxLives: STARTING_LIVES,
    score: 0,
    bestScore: loadBestScore(),
    kills: 0,

    waveIndex: 0,
    waveInProgress: false,
    spawnQueue: [],
    waveCooldown: 0,
    autoWave: false,
    speedMult: 1,
    nextLaneToggle: 0,

    towers: [],
    enemies: [],
    projectiles: [],
    beams: [],
    ripples: [],
    particles: [],
    popups: [],

    buildType: null,
    selectedTower: null,
    hoverUpgrade: false,
    hoverCell: null,

    time: 0,
    realTime: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    bannerTimer: 0,
    nextEntityId: 1
  };

  // =========================================================================
  // COORDINATE HELPERS (Logical 2D -> 3D World)
  // =========================================================================
  function cellKey(col, row) {
    return `${col},${row}`;
  }

  function tileCenter(col, row) {
    return { x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 };
  }

  function toWorldX(lx) {
    return lx / TILE - COLS / 2;
  }

  function toWorldZ(ly) {
    return ly / TILE - ROWS / 2;
  }

  function toWorldDist(ld) {
    return ld / TILE;
  }

  // =========================================================================
  // THREE.JS 3D SCENE ENGINE
  // =========================================================================
  const THREE = window.THREE;
  const UP_VEC = new THREE.Vector3(0, 1, 0);
  const DECK_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DECK_Y);
  const raycaster = new THREE.Raycaster();
  const tmpNdc = new THREE.Vector2();
  const tmpHit = new THREE.Vector3();
  const tmpProj = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();

  // Camera state
  const CAM_DEFAULT = { yaw: 0, pitch: 0.94, dist: 20.2, targetX: 0, targetZ: 0.25 };
  const camState = {
    yaw: CAM_DEFAULT.yaw,
    pitch: CAM_DEFAULT.pitch,
    dist: CAM_DEFAULT.dist,
    targetYaw: CAM_DEFAULT.yaw,
    targetPitch: CAM_DEFAULT.pitch,
    targetDist: CAM_DEFAULT.dist,
    lookTarget: new THREE.Vector3(CAM_DEFAULT.targetX, 0, CAM_DEFAULT.targetZ),
    orbitLeft: false,
    orbitRight: false,
    rmbDown: false,
    rmbDragged: false,
    rmbStartX: 0,
    rmbStartY: 0,
    rmbLastX: 0,
    rmbLastY: 0
  };

  function resetCamera() {
    // Normalize current yaw so shortest rotation back to 0 is used
    let y = camState.yaw % (Math.PI * 2);
    if (y > Math.PI) y -= Math.PI * 2;
    if (y < -Math.PI) y += Math.PI * 2;
    camState.yaw = y;
    camState.targetYaw = CAM_DEFAULT.yaw;
    camState.targetPitch = CAM_DEFAULT.pitch;
    camState.targetDist = CAM_DEFAULT.dist;
  }

  // Core Three.js objects
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    alpha: false
  });
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x030712, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040b18, 0.01);

  const camera = new THREE.PerspectiveCamera(38, CANVAS_W / CANVAS_H, 0.5, 180);

  // Scene hierarchy groups
  const backdropGroup = new THREE.Group();
  const mapGroup = new THREE.Group();
  const indicatorsGroup = new THREE.Group();
  const towersGroup = new THREE.Group();
  const enemiesGroup = new THREE.Group();
  const projectilesGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  const particlesGroup = new THREE.Group();

  scene.add(backdropGroup);
  scene.add(mapGroup);
  scene.add(indicatorsGroup);
  scene.add(towersGroup);
  scene.add(enemiesGroup);
  scene.add(projectilesGroup);
  scene.add(fxGroup);
  scene.add(particlesGroup);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b1528, 0.78);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xeef6ff, 1.3);
  keyLight.position.set(9, 18, 10.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -11;
  keyLight.shadow.camera.right = 11;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
  rimLight.position.set(-11, 8, -10);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x818cf8, 0.28);
  fillLight.position.set(0, 6, -13);
  scene.add(fillLight);

  // Dynamic transient flash point light pool (for explosions, railgun blasts, boss kills)
  const fxLights = [];
  for (let i = 0; i < 4; i++) {
    const pl = new THREE.PointLight(0xffffff, 0, 6.5, 1.8);
    pl.visible = false;
    scene.add(pl);
    fxLights.push({ light: pl, life: 0, maxLife: 0.25, peak: 2.5 });
  }

  function triggerFxLight(wx, wy, wz, colorHex, peakIntensity, duration) {
    let slot = fxLights.find((f) => f.life <= 0);
    if (!slot) {
      slot = fxLights.reduce((a, b) => (a.life < b.life ? a : b));
    }
    slot.light.color.setHex(colorHex);
    slot.light.position.set(wx, wy, wz);
    slot.light.intensity = peakIntensity;
    slot.light.visible = true;
    slot.peak = peakIntensity;
    slot.life = duration;
    slot.maxLife = duration;
  }

  // Shared Geometries & Materials
  const sharedGeo = {
    tileBase: new THREE.BoxGeometry(0.93, 0.14, 0.93),
    tileTop: new THREE.BoxGeometry(0.82, 0.04, 0.82),
    tileAccent: new THREE.BoxGeometry(0.14, 0.046, 0.14),
    pathFloor: new THREE.BoxGeometry(0.98, 0.06, 0.98),
    flowChevron: new THREE.ConeGeometry(0.11, 0.26, 4),
    unitCyl: new THREE.CylinderGeometry(1, 1, 1, 10, 1, false),
    unitCylOpen: new THREE.CylinderGeometry(1, 1, 1, 12, 1, true),
    unitSphere: new THREE.SphereGeometry(1, 16, 12),
    unitHemi: new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    unitRing: new THREE.RingGeometry(0.86, 1.0, 40),
    unitTorus: new THREE.TorusGeometry(1, 0.08, 8, 28),
    spark: new THREE.OctahedronGeometry(0.085, 0)
  };
  sharedGeo.flowChevron.rotateZ(-Math.PI / 2); // Point along +X
  sharedGeo.unitRing.rotateX(-Math.PI / 2);

  const sharedMat = {
    hullDark: new THREE.MeshStandardMaterial({ color: 0x091324, metalness: 0.72, roughness: 0.45 }),
    hullTrim: new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      metalness: 0.6,
      roughness: 0.3
    }),
    tileEven: new THREE.MeshStandardMaterial({ color: 0x162742, metalness: 0.58, roughness: 0.44 }),
    tileOdd: new THREE.MeshStandardMaterial({ color: 0x122038, metalness: 0.58, roughness: 0.46 }),
    tileBase: new THREE.MeshStandardMaterial({ color: 0x0c172a, metalness: 0.68, roughness: 0.5 }),
    tileRivet: new THREE.MeshStandardMaterial({ color: 0x264166, metalness: 0.75, roughness: 0.35 }),
    pathFloor: new THREE.MeshStandardMaterial({ color: 0x050c19, metalness: 0.65, roughness: 0.55 }),
    pathCurb: new THREE.MeshStandardMaterial({ color: 0x1c3152, metalness: 0.7, roughness: 0.4 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x0f1c31, metalness: 0.78, roughness: 0.36 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.32 }),
    lightSteel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.28 }),
    goldPip: new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      metalness: 0.3,
      roughness: 0.2
    }),
    frostOverlay: new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  };

  function makeGlowTexture(innerColor, midColor) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const cyanGlowTex = makeGlowTexture("rgba(125,211,252,0.55)", "rgba(34,211,238,0.14)");
  const violetGlowTex = makeGlowTexture("rgba(192,132,252,0.45)", "rgba(99,102,241,0.12)");

  // =========================================================================
  // DEEP SPACE STARFIELD & BACKGROUND VISTA
  // =========================================================================
  const spaceAnim = {
    stars: null,
    planetGroup: null
  };

  function buildSpaceBackdrop() {
    // 1. Multi-colored 3D Starfield dome
    const starCount = 950;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xe0f2fe),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xfde68a),
      new THREE.Color(0xc4b5fd)
    ];

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 48 + Math.random() * 55;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const col = palette[Math.floor(Math.random() * palette.length)];
      const bright = 0.5 + Math.random() * 0.5;
      colors[i * 3] = col.r * bright;
      colors[i * 3 + 1] = col.g * bright;
      colors[i * 3 + 2] = col.b * bright;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
      depthWrite: false
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    backdropGroup.add(starPoints);
    spaceAnim.stars = starPoints;

    // 2. Subtle deep-space nebula glow sprites
    const neb1 = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cyanGlowTex,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    neb1.position.set(20, -10, -34);
    neb1.scale.set(42, 26, 1);
    backdropGroup.add(neb1);

    const neb2 = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: violetGlowTex,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    neb2.position.set(-22, -8, -32);
    neb2.scale.set(38, 24, 1);
    backdropGroup.add(neb2);

    // 3. Dramatic sunlit ringed sapphire exoplanet sweeping below the station (matching cover art)
    const planetTex = (() => {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      const g = c.getContext("2d");
      const bg = g.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0.0, "#1d4ed8");
      bg.addColorStop(0.25, "#0284c7");
      bg.addColorStop(0.5, "#0369a1");
      bg.addColorStop(0.78, "#0f3d7a");
      bg.addColorStop(1.0, "#0b1e47");
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 256);
      // Swirling cyan ocean & atmospheric cloud bands
      for (let i = 0; i < 42; i++) {
        const y = 16 + (i / 42) * 224;
        g.fillStyle = i % 3 === 0 ? "rgba(224,242,254,0.28)" : "rgba(56,189,248,0.18)";
        g.beginPath();
        g.ellipse(
          (i * 97) % 512,
          y,
          55 + (i % 5) * 28,
          4 + (i % 4) * 3.5,
          (i % 2 ? 0.08 : -0.08),
          0,
          Math.PI * 2
        );
        g.fill();
      }
      // Bright polar & storm swirls
      for (let s = 0; s < 14; s++) {
        const sx = (s * 131 + 40) % 512;
        const sy = 36 + (s * 53) % 184;
        const rg = g.createRadialGradient(sx, sy, 2, sx, sy, 34);
        rg.addColorStop(0, "rgba(240,249,255,0.55)");
        rg.addColorStop(0.5, "rgba(125,211,252,0.22)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = rg;
        g.fillRect(sx - 36, sy - 36, 72, 72);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    })();

    const ringTex = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 16;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 256, 0);
      grad.addColorStop(0.0, "rgba(56,189,248,0)");
      grad.addColorStop(0.14, "rgba(186,230,253,0.42)");
      grad.addColorStop(0.32, "rgba(125,211,252,0.14)");
      grad.addColorStop(0.48, "rgba(224,242,254,0.62)");
      grad.addColorStop(0.65, "rgba(56,189,248,0.22)");
      grad.addColorStop(0.82, "rgba(186,230,253,0.48)");
      grad.addColorStop(1.0, "rgba(56,189,248,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 16);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    })();

    const planetGroup = new THREE.Group();
    planetGroup.position.set(-14, -15, -22);
    const planetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(11.5, 42, 32),
      new THREE.MeshStandardMaterial({
        map: planetTex,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.42,
        roughness: 0.62,
        metalness: 0.12
      })
    );
    planetGroup.add(planetMesh);

    // Bright cyan sunlit atmospheric limb halo
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(12.2, 36, 26),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    planetGroup.add(atmoMesh);

    const outerAtmo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cyanGlowTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    outerAtmo.scale.set(34, 34, 1);
    planetGroup.add(outerAtmo);

    // Concentric shimmering planetary rings
    const ringGeo = new THREE.RingGeometry(14.0, 22.5, 72, 1);
    const rPos = ringGeo.attributes.position;
    const rUv = ringGeo.attributes.uv;
    for (let i = 0; i < rPos.count; i++) {
      const dist = Math.hypot(rPos.getX(i), rPos.getY(i));
      rUv.setXY(i, (dist - 14.0) / (22.5 - 14.0), 0.5);
    }
    const ringMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        map: ringTex,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    ringMesh.rotation.x = Math.PI * 0.43;
    ringMesh.rotation.y = 0.28;
    planetGroup.add(ringMesh);

    backdropGroup.add(planetGroup);
    spaceAnim.planetGroup = planetGroup;
  }

  // =========================================================================
  // 3D MAP, CONDUITS, SPAWN GATE & REACTOR CORE
  // =========================================================================
  const mapAnim = {
    flowMarkers: [],
    spawnPortals: [],
    coreObj: null,
    beacons: []
  };

  function clearGroup(group, disposeOwned = false) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if (disposeOwned) {
        child.traverse((obj) => {
          if (obj.userData && obj.userData.disposeGeo && obj.geometry) {
            obj.geometry.dispose();
          }
          if (obj.userData && obj.userData.disposeMat && obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      }
    }
  }

  function rebuildMap3D() {
    clearGroup(mapGroup, true);
    mapAnim.flowMarkers = [];
    mapAnim.spawnPortals = [];
    mapAnim.coreObj = null;
    mapAnim.beacons = [];

    // 1. Floating Space Station Armored Hull Platform
    const hull = new THREE.Mesh(new THREE.BoxGeometry(COLS + 0.72, 0.56, ROWS + 0.72), sharedMat.hullDark);
    hull.position.set(0, -0.37, 0);
    hull.receiveShadow = true;
    hull.userData.disposeGeo = true;
    mapGroup.add(hull);

    // Lower tapered sub-hull
    const subHull = new THREE.Mesh(new THREE.BoxGeometry(COLS - 0.8, 0.34, ROWS - 0.8), sharedMat.tileBase);
    subHull.position.set(0, -0.78, 0);
    subHull.userData.disposeGeo = true;
    mapGroup.add(subHull);

    // Glowing cyan perimeter accent rails around station deck
    const railH = new THREE.BoxGeometry(COLS + 0.8, 0.07, 0.08);
    const railV = new THREE.BoxGeometry(0.08, 0.07, ROWS + 0.8);
    const northRail = new THREE.Mesh(railH, sharedMat.hullTrim);
    northRail.position.set(0, -0.1, -(ROWS / 2 + 0.37));
    northRail.userData.disposeGeo = true;
    const southRail = new THREE.Mesh(railH, sharedMat.hullTrim);
    southRail.position.set(0, -0.1, ROWS / 2 + 0.37);
    const westRail = new THREE.Mesh(railV, sharedMat.hullTrim);
    westRail.position.set(-(COLS / 2 + 0.37), -0.1, 0);
    westRail.userData.disposeGeo = true;
    const eastRail = new THREE.Mesh(railV, sharedMat.hullTrim);
    eastRail.position.set(COLS / 2 + 0.37, -0.1, 0);
    mapGroup.add(northRail, southRail, westRail, eastRail);

    // Corner station pylons & blinking navigation beacons
    const corners = [
      [-COLS / 2 - 0.32, -ROWS / 2 - 0.32],
      [COLS / 2 + 0.32, -ROWS / 2 - 0.32],
      [-COLS / 2 - 0.32, ROWS / 2 + 0.32],
      [COLS / 2 + 0.32, ROWS / 2 + 0.32]
    ];
    const pylonGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.65, 6);
    const beaconGeo = new THREE.SphereGeometry(0.07, 10, 8);
    corners.forEach(([cx, cz], idx) => {
      const pylon = new THREE.Mesh(pylonGeo, sharedMat.darkMetal);
      pylon.position.set(cx, -0.02, cz);
      pylon.castShadow = true;
      if (idx === 0) pylon.userData.disposeGeo = true;
      mapGroup.add(pylon);

      const bMat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x22d3ee : 0xfb7185 });
      const beacon = new THREE.Mesh(beaconGeo, bMat);
      beacon.position.set(cx, 0.36, cz);
      beacon.userData.disposeMat = true;
      if (idx === 0) beacon.userData.disposeGeo = true;
      mapGroup.add(beacon);
      mapAnim.beacons.push({ mesh: beacon, phase: idx * 1.5 });
    });

    // 2. Build 16x10 Grid Tiles (Elevated Metallic Plates vs Recessed Conduit Trenches)
    const curbHGeo = new THREE.BoxGeometry(0.98, 0.11, 0.07);
    const curbVGeo = new THREE.BoxGeometry(0.07, 0.11, 0.98);
    let taggedCurbH = false;
    let taggedCurbV = false;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const wx = c - COLS / 2 + 0.5;
        const wz = r - ROWS / 2 + 0.5;
        const isPath = state.pathSet.has(cellKey(c, r));

        if (!isPath) {
          const basePlate = new THREE.Mesh(sharedGeo.tileBase, sharedMat.tileBase);
          basePlate.position.set(wx, 0.0, wz);
          basePlate.receiveShadow = true;
          mapGroup.add(basePlate);

          const topPlate = new THREE.Mesh(
            sharedGeo.tileTop,
            (c + r) % 2 === 0 ? sharedMat.tileEven : sharedMat.tileOdd
          );
          topPlate.position.set(wx, 0.08, wz);
          topPlate.receiveShadow = true;
          topPlate.castShadow = true;
          mapGroup.add(topPlate);

          // Subtle diagonal metallic corner tab
          const rivet = new THREE.Mesh(sharedGeo.tileAccent, sharedMat.tileRivet);
          rivet.position.set(wx + 0.28, 0.082, wz + 0.28);
          mapGroup.add(rivet);
        } else {
          const floor = new THREE.Mesh(sharedGeo.pathFloor, sharedMat.pathFloor);
          floor.position.set(wx, -0.05, wz);
          floor.receiveShadow = true;
          mapGroup.add(floor);

          // Recessed trench curb walls bordering buildable tiles
          if (r > 0 && !state.pathSet.has(cellKey(c, r - 1))) {
            const curb = new THREE.Mesh(curbHGeo, sharedMat.pathCurb);
            curb.position.set(wx, 0.01, wz - 0.465);
            if (!taggedCurbH) { curb.userData.disposeGeo = true; taggedCurbH = true; }
            mapGroup.add(curb);
          }
          if (r < ROWS - 1 && !state.pathSet.has(cellKey(c, r + 1))) {
            const curb = new THREE.Mesh(curbHGeo, sharedMat.pathCurb);
            curb.position.set(wx, 0.01, wz + 0.465);
            if (!taggedCurbH) { curb.userData.disposeGeo = true; taggedCurbH = true; }
            mapGroup.add(curb);
          }
          if (c > 0 && !state.pathSet.has(cellKey(c - 1, r))) {
            const curb = new THREE.Mesh(curbVGeo, sharedMat.pathCurb);
            curb.position.set(wx - 0.465, 0.01, wz);
            if (!taggedCurbV) { curb.userData.disposeGeo = true; taggedCurbV = true; }
            mapGroup.add(curb);
          }
          if (c < COLS - 1 && !state.pathSet.has(cellKey(c + 1, r))) {
            const curb = new THREE.Mesh(curbVGeo, sharedMat.pathCurb);
            curb.position.set(wx + 0.465, 0.01, wz);
            if (!taggedCurbV) { curb.userData.disposeGeo = true; taggedCurbV = true; }
            mapGroup.add(curb);
          }
        }
      }
    }

    // 3. Glowing Energy Conduit Rails & Animated Flow Markers
    const laneColors = [0x38bdf8, 0xa855f7];
    state.lanesPx.forEach((pts, laneIdx) => {
      const hex = laneColors[laneIdx % laneColors.length];
      const glowStripMat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      const coreRailMat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.35,
        roughness: 0.25,
        metalness: 0.2
      });
      const markerMat = new THREE.MeshBasicMaterial({
        color: laneIdx === 0 ? 0xa5f3fc : 0xe9d5ff
      });

      for (let i = 0; i < pts.length - 1; i++) {
        const ax = toWorldX(pts[i].x);
        const az = toWorldZ(pts[i].y);
        const bx = toWorldX(pts[i + 1].x);
        const bz = toWorldZ(pts[i + 1].y);
        const dx = bx - ax;
        const dz = bz - az;
        const len = Math.hypot(dx, dz);
        const horiz = Math.abs(dx) >= Math.abs(dz);

        const stripGeo = new THREE.BoxGeometry(horiz ? len + 0.36 : 0.36, 0.014, horiz ? 0.36 : len + 0.36);
        const strip = new THREE.Mesh(stripGeo, glowStripMat);
        strip.position.set((ax + bx) * 0.5, PATH_Y + 0.005, (az + bz) * 0.5);
        strip.userData.disposeGeo = true;
        if (i === 0) strip.userData.disposeMat = true;
        mapGroup.add(strip);

        const railGeo = new THREE.BoxGeometry(horiz ? len + 0.09 : 0.09, 0.024, horiz ? 0.09 : len + 0.09);
        const rail = new THREE.Mesh(railGeo, coreRailMat);
        rail.position.set((ax + bx) * 0.5, PATH_Y + 0.015, (az + bz) * 0.5);
        rail.userData.disposeGeo = true;
        if (i === 0) rail.userData.disposeMat = true;
        mapGroup.add(rail);
      }

      // Animated flowing chevron pulses along each lane
      const totalLen = state.laneLengths[laneIdx];
      const markerCount = Math.max(8, Math.floor(totalLen / 115));
      for (let m = 0; m < markerCount; m++) {
        const mesh = new THREE.Mesh(sharedGeo.flowChevron, markerMat);
        mesh.position.y = PATH_Y + 0.055;
        if (m === 0) mesh.userData.disposeMat = true;
        mapGroup.add(mesh);
        mapAnim.flowMarkers.push({
          mesh,
          laneIdx,
          offset: (m / markerCount) * totalLen,
          laneLen: totalLen
        });
      }
    });

    // 4. Glowing 3D Spawn Gate Portal(s)
    state.spawnPoints.forEach((sp) => {
      const wx = toWorldX(sp.x);
      const wz = toWorldZ(sp.y);
      const portalGroup = new THREE.Group();
      portalGroup.position.set(wx, PATH_Y + 0.03, wz);

      // Gate plinth
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.52, 0.1, 8),
        sharedMat.darkMetal
      );
      plinth.userData.disposeGeo = true;
      portalGroup.add(plinth);

      // Side gateway pylons
      const pylonGeoP = new THREE.BoxGeometry(0.14, 0.92, 0.16);
      const leftP = new THREE.Mesh(pylonGeoP, sharedMat.darkMetal);
      leftP.position.set(0, 0.46, -0.44);
      leftP.castShadow = true;
      leftP.userData.disposeGeo = true;
      const rightP = new THREE.Mesh(pylonGeoP, sharedMat.darkMetal);
      rightP.position.set(0, 0.46, 0.44);
      rightP.castShadow = true;
      portalGroup.add(leftP, rightP);

      // Portal ring assembly facing +X along entry path
      const ringHolder = new THREE.Group();
      ringHolder.position.set(0, 0.52, 0);
      ringHolder.rotation.y = Math.PI / 2;
      portalGroup.add(ringHolder);

      // Outer crimson gate ring (with 4 glowing notches so rotation reads clearly)
      const outerRingMat = new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        emissive: 0xf43f5e,
        emissiveIntensity: 1.5,
        roughness: 0.25
      });
      const outerRing = new THREE.Group();
      const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 28), outerRingMat);
      outerTorus.userData.disposeGeo = true;
      outerTorus.userData.disposeMat = true;
      outerRing.add(outerTorus);
      const notchGeo = new THREE.BoxGeometry(0.08, 0.08, 0.09);
      for (let n = 0; n < 4; n++) {
        const na = (n / 4) * Math.PI * 2;
        const notch = new THREE.Mesh(notchGeo, sharedMat.lightSteel);
        notch.position.set(Math.cos(na) * 0.42, Math.sin(na) * 0.42, 0);
        if (n === 0) notch.userData.disposeGeo = true;
        outerRing.add(notch);
      }
      ringHolder.add(outerRing);

      // Inner counter-rotating ring
      const innerRingMat = new THREE.MeshBasicMaterial({ color: 0xffcdd2 });
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 6), innerRingMat);
      innerRing.userData.disposeGeo = true;
      innerRing.userData.disposeMat = true;
      ringHolder.add(innerRing);

      // Portal energy vortex disc
      const vortexMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.44,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), vortexMat);
      vortex.userData.disposeGeo = true;
      vortex.userData.disposeMat = true;
      ringHolder.add(vortex);

      const pLight = new THREE.PointLight(0xf43f5e, 2.1, 5.2, 1.7);
      pLight.position.set(0.15, 0.72, 0);
      portalGroup.add(pLight);

      mapGroup.add(portalGroup);
      mapAnim.spawnPortals.push({ outerRing, innerRing, vortex, light: pLight });
    });

    // 5. Rotating 3D Base Reactor Core Crystal & Orbiting Energy Rings
    const cp = state.corePoint;
    const coreGroup = new THREE.Group();
    coreGroup.position.set(toWorldX(cp.x), PATH_Y + 0.04, toWorldZ(cp.y));

    const corePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.56, 0.16, 8),
      sharedMat.darkMetal
    );
    corePlinth.position.y = 0.08;
    corePlinth.receiveShadow = true;
    corePlinth.castShadow = true;
    corePlinth.userData.disposeGeo = true;
    coreGroup.add(corePlinth);

    // 4 Containment Pylons angled around core
    const cPylonGeo = new THREE.BoxGeometry(0.09, 0.55, 0.09);
    const tipMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const tipGeo = new THREE.SphereGeometry(0.045, 8, 6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const py = new THREE.Mesh(cPylonGeo, sharedMat.steel);
      py.position.set(Math.cos(a) * 0.4, 0.34, Math.sin(a) * 0.4);
      py.rotation.z = Math.cos(a) * 0.22;
      py.rotation.x = -Math.sin(a) * 0.22;
      py.castShadow = true;
      if (i === 0) py.userData.disposeGeo = true;
      coreGroup.add(py);

      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.set(Math.cos(a) * 0.34, 0.62, Math.sin(a) * 0.34);
      if (i === 0) { tip.userData.disposeGeo = true; tip.userData.disposeMat = true; }
      coreGroup.add(tip);
    }

    // Floating faceted Reactor Core Crystal
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.7,
      metalness: 0.15,
      roughness: 0.1,
      transparent: true,
      opacity: 0.92
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), crystalMat);
    crystal.scale.set(0.85, 1.4, 0.85);
    crystal.position.y = 0.72;
    crystal.userData.disposeGeo = true;
    crystal.userData.disposeMat = true;
    coreGroup.add(crystal);

    const innerCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: 0xecfeff })
    );
    innerCrystal.scale.set(0.8, 1.3, 0.8);
    innerCrystal.position.y = 0.72;
    innerCrystal.userData.disposeGeo = true;
    innerCrystal.userData.disposeMat = true;
    coreGroup.add(innerCrystal);

    // Two orbiting tilted energy rings
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.85
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.022, 8, 32), ring1Mat);
    ring1.position.y = 0.72;
    ring1.rotation.x = 1.05;
    ring1.userData.disposeGeo = true;
    ring1.userData.disposeMat = true;
    coreGroup.add(ring1);

    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.7
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.018, 8, 36), ring2Mat);
    ring2.position.y = 0.72;
    ring2.rotation.x = -0.9;
    ring2.rotation.y = 0.6;
    ring2.userData.disposeGeo = true;
    ring2.userData.disposeMat = true;
    coreGroup.add(ring2);

    // Ground integrity ring
    const integrityMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide
    });
    const integrityRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.63, 36), integrityMat);
    integrityRing.rotation.x = -Math.PI / 2;
    integrityRing.position.y = 0.06;
    integrityRing.userData.disposeGeo = true;
    integrityRing.userData.disposeMat = true;
    coreGroup.add(integrityRing);

    const coreLight = new THREE.PointLight(0x22d3ee, 2.5, 6.8, 1.6);
    coreLight.position.set(0, 0.95, 0);
    coreGroup.add(coreLight);

    mapGroup.add(coreGroup);
    mapAnim.coreObj = {
      crystal,
      innerCrystal,
      crystalMat,
      ring1,
      ring1Mat,
      ring2,
      ring2Mat,
      integrityRing,
      integrityMat,
      tipMat,
      light: coreLight
    };
  }

  // =========================================================================
  // 3D PROCEDURAL ARTICULATED TOWER MODELS (LEVELS 1 - 3)
  // =========================================================================
  function createTowerModel(typeId, level, hologramMat = null) {
    const def = TOWER_DEFS[typeId];
    const root = new THREE.Group();
    const head = new THREE.Group();
    const barrel = new THREE.Group();
    const spinners = [];
    const chargeMeshes = [];

    const matOf = (standardMat) => hologramMat || standardMat;
    const accentMat = hologramMat || new THREE.MeshStandardMaterial({
      color: def.hex,
      emissive: def.hex,
      emissiveIntensity: 0.95,
      metalness: 0.3,
      roughness: 0.25
    });
    const coreGlowMat = hologramMat || new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

    // 1. Armored Octagonal Base Pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.44, 0.15, 8),
      matOf(sharedMat.darkMetal)
    );
    ped.position.y = 0.075;
    ped.castShadow = !hologramMat;
    ped.receiveShadow = !hologramMat;
    root.add(ped);

    // Accent collar ring
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.33, 0.025, 8, 24),
      accentMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.155;
    root.add(collar);

    // Golden Level Pips on front rim (1, 2, or 3 pips)
    if (!hologramMat) {
      for (let i = 0; i <= level; i++) {
        const px = (-level * 0.11) + i * 0.22;
        const pip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.06), sharedMat.goldPip);
        pip.position.set(px, 0.11, 0.41);
        root.add(pip);
      }
    }

    // 2. Tower-specific Articulated Head & Level Upgrades
    let muzzleOffset = new THREE.Vector3(0.45, 0.42, 0);

    if (typeId === "pulse") {
      const hullMat = matOf(new THREE.MeshStandardMaterial({ color: 0x0c4a6e, metalness: 0.65, roughness: 0.32 }));
      const barrelMat = matOf(sharedMat.lightSteel);

      head.position.y = 0.28;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 8), hullMat);
      body.castShadow = !hologramMat;
      head.add(body);

      // Armored cowl
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.3), hullMat);
      cowl.position.set(-0.04, 0.05, 0);
      cowl.castShadow = !hologramMat;
      head.add(cowl);

      // Glowing power core dome
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), accentMat);
      dome.position.set(-0.04, 0.15, 0);
      head.add(dome);

      // Barrels scale up with level (1 -> 2 -> 3 barrels)
      const addPulseBarrel = (yOff, zOff, len, rad) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.15, len, 10), barrelMat);
        b.rotation.z = -Math.PI / 2;
        b.position.set(0.18 + len * 0.5, yOff, zOff);
        b.castShadow = !hologramMat;
        barrel.add(b);

        const tip = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.25, rad * 1.25, 0.05, 10), accentMat);
        tip.rotation.z = -Math.PI / 2;
        tip.position.set(0.18 + len - 0.03, yOff, zOff);
        barrel.add(tip);
      };

      if (level === 0) {
        addPulseBarrel(0.03, 0, 0.42, 0.042);
      } else if (level === 1) {
        addPulseBarrel(0.03, -0.095, 0.46, 0.038);
        addPulseBarrel(0.03, 0.095, 0.46, 0.038);
        // Side heatsink pods
        const podGeo = new THREE.BoxGeometry(0.22, 0.12, 0.08);
        const pL = new THREE.Mesh(podGeo, accentMat);
        pL.position.set(-0.06, 0.04, -0.19);
        const pR = new THREE.Mesh(podGeo, accentMat);
        pR.position.set(-0.06, 0.04, 0.19);
        head.add(pL, pR);
      } else {
        addPulseBarrel(0.075, 0, 0.54, 0.038);
        addPulseBarrel(-0.015, -0.105, 0.48, 0.036);
        addPulseBarrel(-0.015, 0.105, 0.48, 0.036);
        // Elevated sensor halo & rear energy fins
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 20), accentMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(-0.04, 0.22, 0);
        head.add(halo);
        spinners.push({ mesh: halo, axis: "z", speed: 2.5 });

        const finGeo = new THREE.BoxGeometry(0.18, 0.22, 0.05);
        const fL = new THREE.Mesh(finGeo, hullMat);
        fL.position.set(-0.18, 0.12, -0.19);
        const fR = new THREE.Mesh(finGeo, hullMat);
        fR.position.set(-0.18, 0.12, 0.19);
        head.add(fL, fR);
      }

      head.add(barrel);
      muzzleOffset = new THREE.Vector3(0.56 + level * 0.06, 0.32, 0);
    } else if (typeId === "mortar") {
      const hullMat = matOf(new THREE.MeshStandardMaterial({ color: 0x7c2d12, metalness: 0.62, roughness: 0.38 }));
      const tubeMat = matOf(sharedMat.steel);

      // 4 Stabilizer feet
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.12), matOf(sharedMat.steel));
        foot.position.set(Math.cos(a) * 0.36, 0.06, Math.sin(a) * 0.36);
        foot.rotation.y = -a;
        root.add(foot);
      }

      head.position.y = 0.27;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.24, 10), hullMat);
      drum.castShadow = !hologramMat;
      head.add(drum);

      // Tilted mortar cannon assembly
      const pitchGroup = new THREE.Group();
      pitchGroup.position.set(0.02, 0.08, 0);
      pitchGroup.rotation.z = 0.62; // Angled skyward along +X/+Y

      const addMortarTube = (zOff, rad, len) => {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.06, rad * 1.18, len, 12), tubeMat);
        tube.rotation.z = -Math.PI / 2;
        tube.position.set(len * 0.38, 0, zOff);
        tube.castShadow = !hologramMat;
        barrel.add(tube);

        const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.08, 0.024, 8, 18), accentMat);
        muzzleRing.rotation.y = Math.PI / 2;
        muzzleRing.position.set(len * 0.84, 0, zOff);
        barrel.add(muzzleRing);

        const boreGlow = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.8, 12), accentMat);
        boreGlow.rotation.y = Math.PI / 2;
        boreGlow.position.set(len * 0.88, 0, zOff);
        barrel.add(boreGlow);
      };

      if (level === 0) {
        addMortarTube(0, 0.115, 0.44);
      } else if (level === 1) {
        addMortarTube(0, 0.135, 0.5);
        // Side molten plasma canisters
        const tankGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.26, 8);
        const tL = new THREE.Mesh(tankGeo, accentMat);
        tL.rotation.z = -Math.PI / 2;
        tL.position.set(-0.02, 0.05, -0.22);
        const tR = new THREE.Mesh(tankGeo, accentMat);
        tR.rotation.z = -Math.PI / 2;
        tR.position.set(-0.02, 0.05, 0.22);
        head.add(tL, tR);
      } else {
        addMortarTube(-0.11, 0.105, 0.54);
        addMortarTube(0.11, 0.105, 0.54);
        // Armored blast shield & twin heat canisters
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.44), hullMat);
        shield.position.set(-0.2, 0.14, 0);
        head.add(shield);
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 8, 22), accentMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(0, 0.14, 0);
        head.add(coil);
      }

      pitchGroup.add(barrel);
      head.add(pitchGroup);
      muzzleOffset = new THREE.Vector3(0.32, 0.62 + level * 0.05, 0);
    } else if (typeId === "cryo") {
      const hullMat = matOf(new THREE.MeshStandardMaterial({ color: 0x164e63, metalness: 0.6, roughness: 0.3 }));
      const crystalMat = hologramMat || new THREE.MeshStandardMaterial({
        color: 0xa5f3fc,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.35,
        metalness: 0.15,
        roughness: 0.12,
        transparent: true,
        opacity: 0.92
      });

      head.position.y = 0.2;
      const coreHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.18, 6), hullMat);
      coreHub.castShadow = !hologramMat;
      head.add(coreHub);

      // Floating rotating Cryo Crystal Spire
      const crystalH = 0.28 + level * 0.09;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + level * 0.02, 0), crystalMat);
      crystal.scale.set(0.85, 1.45 + level * 0.25, 0.85);
      crystal.position.y = 0.3 + level * 0.08;
      crystal.castShadow = !hologramMat;
      head.add(crystal);
      spinners.push({ mesh: crystal, axis: "y", speed: 1.6 + level * 0.6 });

      // Emitter prongs curving around the crystal
      const prongs = 4 + level * 2;
      const prongGeo = new THREE.BoxGeometry(0.055, 0.34 + level * 0.08, 0.055);
      for (let i = 0; i < prongs; i++) {
        const a = (i / prongs) * Math.PI * 2;
        const p = new THREE.Mesh(prongGeo, matOf(sharedMat.lightSteel));
        p.position.set(Math.cos(a) * 0.26, 0.22 + level * 0.04, Math.sin(a) * 0.26);
        p.rotation.z = Math.cos(a) * 0.28;
        p.rotation.x = -Math.sin(a) * 0.28;
        head.add(p);
      }

      if (level >= 1) {
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 8, 24), accentMat);
        ring1.position.y = 0.34 + level * 0.06;
        ring1.rotation.x = 1.15;
        head.add(ring1);
        spinners.push({ mesh: ring1, axis: "y", speed: -2.2 });
      }
      if (level >= 2) {
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.018, 8, 28), coreGlowMat);
        ring2.position.y = 0.44;
        ring2.rotation.x = -1.0;
        ring2.rotation.z = 0.5;
        head.add(ring2);
        spinners.push({ mesh: ring2, axis: "y", speed: 2.8 });
      }

      muzzleOffset = new THREE.Vector3(0, 0.52 + level * 0.1, 0);
    } else if (typeId === "railgun") {
      const hullMat = matOf(new THREE.MeshStandardMaterial({ color: 0x3b0764, metalness: 0.7, roughness: 0.3 }));
      const railMat = matOf(sharedMat.lightSteel);
      const plasmaMat = hologramMat || new THREE.MeshStandardMaterial({
        color: 0xf5d0fe,
        emissive: 0xe879f9,
        emissiveIntensity: 0.85,
        roughness: 0.2
      });

      head.position.y = 0.3;
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.34), hullMat);
      housing.position.set(-0.08, 0.02, 0);
      housing.castShadow = !hologramMat;
      head.add(housing);

      const railLen = 0.62 + level * 0.14;
      const railGeo = new THREE.BoxGeometry(railLen, 0.075, 0.06);
      const rL = new THREE.Mesh(railGeo, railMat);
      rL.position.set(0.08 + railLen * 0.42, 0.05, -0.095);
      rL.castShadow = !hologramMat;
      const rR = new THREE.Mesh(railGeo, railMat);
      rR.position.set(0.08 + railLen * 0.42, 0.05, 0.095);
      rR.castShadow = !hologramMat;
      barrel.add(rL, rR);

      // Glowing plasma core strip between the rails
      const coreStrip = new THREE.Mesh(new THREE.BoxGeometry(railLen * 0.92, 0.045, 0.075), plasmaMat);
      coreStrip.position.set(0.08 + railLen * 0.4, 0.05, 0);
      barrel.add(coreStrip);
      if (!hologramMat) chargeMeshes.push(coreStrip);

      // Induction accelerator rings along the rails for Lv2 & Lv3
      const coilCount = level === 0 ? 1 : level === 1 ? 3 : 5;
      for (let c = 0; c < coilCount; c++) {
        const cx = 0.12 + ((c + 0.5) / coilCount) * (railLen * 0.78);
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.017, 6, 16), accentMat);
        coil.rotation.y = Math.PI / 2;
        coil.position.set(cx, 0.05, 0);
        barrel.add(coil);
      }

      if (level >= 1) {
        const capGeo = new THREE.BoxGeometry(0.24, 0.14, 0.08);
        const cL = new THREE.Mesh(capGeo, accentMat);
        cL.position.set(-0.14, 0.06, -0.2);
        const cR = new THREE.Mesh(capGeo, accentMat);
        cR.position.set(-0.14, 0.06, 0.2);
        head.add(cL, cR);
      }

      if (level >= 2) {
        // Towering rear high-voltage spires
        const spireGeo = new THREE.ConeGeometry(0.055, 0.44, 6);
        const sL = new THREE.Mesh(spireGeo, hullMat);
        sL.position.set(-0.24, 0.28, -0.15);
        const sR = new THREE.Mesh(spireGeo, hullMat);
        sR.position.set(-0.24, 0.28, 0.15);
        head.add(sL, sR);

        const orbL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), plasmaMat);
        orbL.position.set(-0.24, 0.51, -0.15);
        const orbR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), plasmaMat);
        orbR.position.set(-0.24, 0.51, 0.15);
        head.add(orbL, orbR);
        if (!hologramMat) chargeMeshes.push(orbL, orbR);
      }

      head.add(barrel);
      muzzleOffset = new THREE.Vector3(0.08 + railLen * 0.9, 0.35, 0);
    }

    root.add(head);
    root.userData = {
      head,
      barrel,
      spinners,
      chargeMeshes,
      muzzleOffset,
      typeId,
      level
    };
    return root;
  }

  function attachTowerMesh(tower) {
    if (tower.mesh) {
      towersGroup.remove(tower.mesh);
    }
    const mesh = createTowerModel(tower.type, tower.level);
    mesh.position.set(toWorldX(tower.x), DECK_Y, toWorldZ(tower.y));
    mesh.userData.towerId = tower.id;
    mesh.userData.head.rotation.y = -tower.angle;
    towersGroup.add(mesh);
    tower.mesh = mesh;
  }

  function removeTowerMesh(tower) {
    if (tower && tower.mesh) {
      towersGroup.remove(tower.mesh);
      tower.mesh = null;
    }
  }

  // =========================================================================
  // 3D PROCEDURAL ENEMY MODELS
  // =========================================================================
  function createEnemyModel(enemy) {
    const root = new THREE.Group();
    const hullGroup = new THREE.Group();
    const bodyMeshes = [];
    const legs = [];
    let shieldMesh = null;
    let shieldWire = null;
    let regenRing = null;
    let baseY = 0.28;
    let bobAmp = 0.04;
    let bobSpeed = 4.2;
    let barHeight = 0.58;

    const mainMat = new THREE.MeshStandardMaterial({
      color: enemy.color,
      emissive: enemy.color,
      emissiveIntensity: 0.22,
      metalness: 0.55,
      roughness: 0.34
    });

    const addBody = (mesh) => {
      mesh.castShadow = true;
      hullGroup.add(mesh);
      bodyMeshes.push(mesh);
      return mesh;
    };

    if (enemy.type === "scout") {
      baseY = 0.32;
      bobAmp = 0.05;
      bobSpeed = 5.2;
      barHeight = 0.56;

      // Sleek forward nose cone
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), mainMat);
      nose.rotation.z = -Math.PI / 2;
      nose.rotation.x = Math.PI / 4;
      nose.position.set(0.05, 0, 0);
      addBody(nose);

      // Swept V-wings
      const wingGeo = new THREE.BoxGeometry(0.22, 0.04, 0.44);
      const wing = new THREE.Mesh(wingGeo, mainMat);
      wing.position.set(-0.08, 0, 0);
      addBody(wing);

      // Dark visor cockpit
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.1), sharedMat.darkMetal);
      visor.position.set(0.06, 0.05, 0);
      hullGroup.add(visor);

      // Glowing engine exhaust
      const eng = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.16, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      eng.rotation.z = Math.PI / 2;
      eng.position.set(-0.22, 0, 0);
      hullGroup.add(eng);
    } else if (enemy.type === "speeder") {
      baseY = 0.34;
      bobAmp = 0.035;
      bobSpeed = 7.5;
      barHeight = 0.52;

      // Needle dart interceptor
      const dart = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 5), mainMat);
      dart.rotation.z = -Math.PI / 2;
      dart.position.set(0.06, 0, 0);
      addBody(dart);

      const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.24), mainMat);
      bladeL.position.set(-0.06, 0, -0.14);
      bladeL.rotation.y = 0.45;
      addBody(bladeL);

      const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.24), mainMat);
      bladeR.position.set(-0.06, 0, 0.14);
      bladeR.rotation.y = -0.45;
      addBody(bladeR);

      // Twin pink thruster plumes
      const thrMat = new THREE.MeshBasicMaterial({ color: 0xf9a8d4 });
      const tL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), thrMat);
      tL.rotation.z = Math.PI / 2;
      tL.position.set(-0.24, 0, -0.06);
      const tR = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), thrMat);
      tR.rotation.z = Math.PI / 2;
      tR.position.set(-0.24, 0, 0.06);
      hullGroup.add(tL, tR);
    } else if (enemy.type === "walker") {
      baseY = 0.28;
      bobAmp = 0.025;
      bobSpeed = 6.5;
      barHeight = 0.72;

      // Heavy armored hex chassis
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 6), mainMat);
      torso.position.y = 0.08;
      addBody(torso);

      const carapace = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.36), sharedMat.darkMetal);
      carapace.position.set(-0.02, 0.18, 0);
      carapace.castShadow = true;
      hullGroup.add(carapace);

      // Glowing orange visor
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.05, 0.22),
        new THREE.MeshBasicMaterial({ color: 0xfed7aa })
      );
      visor.position.set(0.18, 0.11, 0);
      hullGroup.add(visor);

      // 4 Articulated mechanical legs
      const legGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
      const legOffsets = [
        [0.14, -0.22],
        [0.14, 0.22],
        [-0.14, -0.22],
        [-0.14, 0.22]
      ];
      legOffsets.forEach(([lx, lz], idx) => {
        const leg = new THREE.Mesh(legGeo, sharedMat.steel);
        leg.position.set(lx, -0.1, lz);
        leg.castShadow = true;
        hullGroup.add(leg);
        legs.push({ mesh: leg, phase: idx % 2 === 0 ? 0 : Math.PI });
      });
    } else if (enemy.type === "cruiser") {
      baseY = 0.36;
      bobAmp = 0.045;
      bobSpeed = 3.5;
      barHeight = 0.76;

      // Broad sci-fi cruiser hull
      const mainHull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.15, 0.34), mainMat);
      addBody(mainHull);

      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 4), mainMat);
      prow.rotation.z = -Math.PI / 2;
      prow.rotation.x = Math.PI / 4;
      prow.position.set(0.32, 0, 0);
      addBody(prow);

      // Bridge tower & side nacelles
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), sharedMat.darkMetal);
      bridge.position.set(-0.06, 0.12, 0);
      hullGroup.add(bridge);

      const nacGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8);
      const nL = new THREE.Mesh(nacGeo, sharedMat.lightSteel);
      nL.rotation.z = Math.PI / 2;
      nL.position.set(-0.08, -0.02, -0.24);
      const nR = new THREE.Mesh(nacGeo, sharedMat.lightSteel);
      nR.rotation.z = Math.PI / 2;
      nR.position.set(-0.08, -0.02, 0.24);
      hullGroup.add(nL, nR);

      // Translucent cyan 3D bubble shield
      const shMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.24,
        roughness: 0.1,
        metalness: 0.05,
        depthWrite: false
      });
      shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14), shMat);
      hullGroup.add(shieldMesh);

      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      shieldWire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.47, 1), wireMat);
      hullGroup.add(shieldWire);
    } else if (enemy.type === "regenerator") {
      baseY = 0.35;
      bobAmp = 0.055;
      bobSpeed = 4.0;
      barHeight = 0.72;

      // Organic bio-mech diamond hull
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), mainMat);
      body.scale.set(1.35, 0.75, 1.05);
      addBody(body);

      // Pulsing emerald bio-core
      const bioCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
      );
      bioCore.position.y = 0.12;
      hullGroup.add(bioCore);

      // Side bio-mandible fins
      const finGeo = new THREE.ConeGeometry(0.065, 0.28, 5);
      const fL = new THREE.Mesh(finGeo, mainMat);
      fL.rotation.z = -Math.PI / 2;
      fL.position.set(0.18, 0, -0.18);
      const fR = new THREE.Mesh(finGeo, mainMat);
      fR.rotation.z = -Math.PI / 2;
      fR.position.set(0.18, 0, 0.18);
      addBody(fL);
      addBody(fR);

      // Hovering emerald regeneration aura ring
      const regMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      });
      regenRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 24), regMat);
      regenRing.rotation.x = Math.PI / 2;
      hullGroup.add(regenRing);
    } else if (enemy.isBoss) {
      baseY = 0.46;
      bobAmp = 0.04;
      bobSpeed = 2.4;
      barHeight = 1.15;

      // Massive Boss Dreadnought Warship
      const coreHull = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.56), mainMat);
      addBody(coreHull);

      // Twin armored forward prow mandibles
      const prowGeo = new THREE.BoxGeometry(0.42, 0.18, 0.18);
      const pL = new THREE.Mesh(prowGeo, mainMat);
      pL.position.set(0.46, -0.02, -0.2);
      const pR = new THREE.Mesh(prowGeo, mainMat);
      pR.position.set(0.46, -0.02, 0.2);
      addBody(pL);
      addBody(pR);

      // Side wing armor plates
      const wingGeo = new THREE.BoxGeometry(0.54, 0.14, 0.24);
      const wL = new THREE.Mesh(wingGeo, sharedMat.darkMetal);
      wL.position.set(-0.08, 0, -0.38);
      const wR = new THREE.Mesh(wingGeo, sharedMat.darkMetal);
      wR.position.set(-0.08, 0, 0.38);
      hullGroup.add(wL, wR);

      // Tiered command citadel & glowing golden reactor
      const citadel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.3), sharedMat.darkMetal);
      citadel.position.set(-0.1, 0.22, 0);
      citadel.castShadow = true;
      hullGroup.add(citadel);

      const reactor = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      reactor.position.set(0.18, 0.18, 0);
      hullGroup.add(reactor);

      // 4 Roaring crimson rear thrusters
      const thrMat = new THREE.MeshBasicMaterial({ color: 0xfda4af });
      [-0.24, -0.1, 0.1, 0.24].forEach((tz) => {
        const th = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), thrMat);
        th.rotation.z = Math.PI / 2;
        th.position.set(-0.54, 0, tz);
        hullGroup.add(th);
      });

      // Massive translucent cyan 3D bubble shield dome
      const shMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.25,
        roughness: 0.1,
        metalness: 0.05,
        depthWrite: false
      });
      shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(0.76, 24, 16), shMat);
      hullGroup.add(shieldMesh);

      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      shieldWire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.77, 1), wireMat);
      hullGroup.add(shieldWire);
    }

    // Cryo frost ring (shown only when slowed)
    const frostRing = new THREE.Mesh(
      new THREE.TorusGeometry(enemy.isBoss ? 0.68 : 0.34, 0.032, 6, 20),
      sharedMat.frostOverlay
    );
    frostRing.rotation.x = Math.PI / 2;
    frostRing.position.y = -baseY + 0.08;
    frostRing.visible = false;
    root.add(frostRing);

    root.add(hullGroup);
    root.position.set(toWorldX(enemy.x), baseY, toWorldZ(enemy.y));
    root.userData = {
      hullGroup,
      mainMat,
      bodyMeshes,
      legs,
      shieldMesh,
      shieldWire,
      regenRing,
      frostRing,
      baseY,
      bobAmp,
      bobSpeed,
      barHeight,
      baseColor: new THREE.Color(enemy.color),
      phase: Math.random() * Math.PI * 2
    };
    enemiesGroup.add(root);
    return root;
  }

  function removeEnemyMesh(enemy) {
    if (enemy && enemy.mesh) {
      enemiesGroup.remove(enemy.mesh);
      enemy.mesh = null;
    }
  }

  // =========================================================================
  // 3D HOVER CURSOR, PLACEMENT GHOST & GROUND RANGE RINGS
  // =========================================================================
  const indicators = {
    hoverFrame: null,
    hoverFrameMat: null,
    selectedHalo: null,
    rangeDisc: null,
    rangeDiscMat: null,
    rangeRing: null,
    rangeRingMat: null,
    upgradeRing: null,
    ghostGroup: null,
    ghostModels: {},
    ghostMat: null
  };

  function buildIndicators3D() {
    // 1. Tile hover cursor frame
    const frameEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.94, 0.04, 0.94));
    indicators.hoverFrameMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 });
    indicators.hoverFrame = new THREE.LineSegments(frameEdges, indicators.hoverFrameMat);
    indicators.hoverFrame.position.y = DECK_Y + 0.035;
    indicators.hoverFrame.visible = false;
    indicatorsGroup.add(indicators.hoverFrame);

    // 2. Selected tower glowing halo
    indicators.selectedHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.53, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
      })
    );
    indicators.selectedHalo.rotation.x = -Math.PI / 2;
    indicators.selectedHalo.position.y = DECK_Y + 0.035;
    indicators.selectedHalo.visible = false;
    indicatorsGroup.add(indicators.selectedHalo);

    // 3. Ground range preview disc + crisp glowing ring
    indicators.rangeDiscMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    indicators.rangeDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 56), indicators.rangeDiscMat);
    indicators.rangeDisc.rotation.x = -Math.PI / 2;
    indicators.rangeDisc.position.y = DECK_Y + 0.025;
    indicators.rangeDisc.visible = false;
    indicatorsGroup.add(indicators.rangeDisc);

    indicators.rangeRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    indicators.rangeRing = new THREE.Mesh(new THREE.RingGeometry(0.975, 1.0, 64), indicators.rangeRingMat);
    indicators.rangeRing.rotation.x = -Math.PI / 2;
    indicators.rangeRing.position.y = DECK_Y + 0.03;
    indicators.rangeRing.visible = false;
    indicatorsGroup.add(indicators.rangeRing);

    // 4. Upgrade next-level emerald range ring
    indicators.upgradeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.975, 1.0, 64),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    indicators.upgradeRing.rotation.x = -Math.PI / 2;
    indicators.upgradeRing.position.y = DECK_Y + 0.032;
    indicators.upgradeRing.visible = false;
    indicatorsGroup.add(indicators.upgradeRing);

    // 5. 3D Holographic Placement Ghost models (one per tower type)
    indicators.ghostMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    indicators.ghostGroup = new THREE.Group();
    indicators.ghostGroup.visible = false;
    ["pulse", "mortar", "cryo", "railgun"].forEach((tId) => {
      const m = createTowerModel(tId, 0, indicators.ghostMat);
      m.visible = false;
      indicators.ghostModels[tId] = m;
      indicators.ghostGroup.add(m);
    });
    indicatorsGroup.add(indicators.ghostGroup);
  }

  // =========================================================================
  // 3D FX HELPERS (BEAMS, PROJECTILES, SHOCKWAVES, PARTICLES)
  // =========================================================================
  function alignCylinderBetween(mesh, p1, p2, radius) {
    tmpDir.subVectors(p2, p1);
    const len = tmpDir.length();
    if (len < 0.0001) return;
    mesh.position.addVectors(p1, p2).multiplyScalar(0.5);
    tmpQuat.setFromUnitVectors(UP_VEC, tmpDir.normalize());
    mesh.quaternion.copy(tmpQuat);
    mesh.scale.set(radius, len, radius);
  }

  function createBeam3D(beam) {
    const group = new THREE.Group();
    const p1 = new THREE.Vector3(toWorldX(beam.x1), beam.y3d1, toWorldZ(beam.y1));
    const p2 = new THREE.Vector3(toWorldX(beam.x2), beam.y3d2, toWorldZ(beam.y2));

    const outerMat = new THREE.MeshBasicMaterial({
      color: beam.color,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const outerRad = beam.kind === "railgun" ? 0.095 + beam.width * 0.01 : 0.042 + beam.width * 0.006;
    const coreRad = outerRad * 0.42;

    const outerMesh = new THREE.Mesh(sharedGeo.unitCylOpen, outerMat);
    alignCylinderBetween(outerMesh, p1, p2, outerRad);
    group.add(outerMesh);

    const coreMesh = new THREE.Mesh(sharedGeo.unitCylOpen, coreMat);
    alignCylinderBetween(coreMesh, p1, p2, coreRad);
    group.add(coreMesh);

    // Muzzle flash glow orb at origin
    const flashMesh = new THREE.Mesh(sharedGeo.unitSphere, coreMat);
    flashMesh.position.copy(p1);
    flashMesh.scale.setScalar(beam.kind === "railgun" ? 0.18 : 0.085);
    group.add(flashMesh);

    const rings = [];
    if (beam.kind === "railgun") {
      // Volumetric shockwave rings along the railgun beam
      tmpDir.subVectors(p2, p1).normalize();
      tmpQuat.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmpDir);
      const count = 4;
      for (let i = 1; i <= count; i++) {
        const frac = i / (count + 1);
        const rMat = new THREE.MeshBasicMaterial({
          color: 0xf0abfc,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const rMesh = new THREE.Mesh(sharedGeo.unitTorus, rMat);
        rMesh.position.lerpVectors(p1, p2, frac);
        rMesh.quaternion.copy(tmpQuat);
        rMesh.scale.setScalar(0.14);
        group.add(rMesh);
        rings.push({ mesh: rMesh, mat: rMat });
      }
      triggerFxLight(p1.x, p1.y + 0.3, p1.z, 0xe879f9, 2.8, 0.24);
    }

    fxGroup.add(group);
    beam.mesh = group;
    beam.outerMat = outerMat;
    beam.coreMat = coreMat;
    beam.rings = rings;
  }

  function disposeBeam3D(beam) {
    if (!beam.mesh) return;
    fxGroup.remove(beam.mesh);
    beam.outerMat.dispose();
    beam.coreMat.dispose();
    if (beam.rings) beam.rings.forEach((r) => r.mat.dispose());
    beam.mesh = null;
  }

  function createRipple3D(rp) {
    const group = new THREE.Group();
    group.position.set(toWorldX(rp.x), DECK_Y + 0.02, toWorldZ(rp.y));

    const ringMat = new THREE.MeshBasicMaterial({
      color: rp.color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ringMesh = new THREE.Mesh(sharedGeo.unitRing, ringMat);
    group.add(ringMesh);

    let domeMesh = null;
    let domeMat = null;
    if (rp.dome) {
      domeMat = new THREE.MeshBasicMaterial({
        color: rp.color,
        transparent: true,
        opacity: rp.domeOpacity || 0.28,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      domeMesh = new THREE.Mesh(sharedGeo.unitHemi, domeMat);
      group.add(domeMesh);
    }

    fxGroup.add(group);
    rp.mesh = group;
    rp.ringMat = ringMat;
    rp.domeMat = domeMat;
    rp.domeMesh = domeMesh;
  }

  function disposeRipple3D(rp) {
    if (!rp.mesh) return;
    fxGroup.remove(rp.mesh);
    rp.ringMat.dispose();
    if (rp.domeMat) rp.domeMat.dispose();
    rp.mesh = null;
  }

  function createProjectile3D(p) {
    const group = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const core = new THREE.Mesh(sharedGeo.unitSphere, coreMat);
    core.scale.setScalar(0.1);
    const halo = new THREE.Mesh(sharedGeo.unitSphere, glowMat);
    halo.scale.setScalar(0.2);
    group.add(core, halo);
    group.position.set(toWorldX(p.startX), p.startY3d, toWorldZ(p.startY));
    projectilesGroup.add(group);
    p.mesh = group;
    p.coreMat = coreMat;
    p.glowMat = glowMat;
  }

  function disposeProjectile3D(p) {
    if (!p.mesh) return;
    projectilesGroup.remove(p.mesh);
    p.coreMat.dispose();
    p.glowMat.dispose();
    p.mesh = null;
  }

  // Particle material cache by hex string to keep particle spawning zero-overhead
  const particleMatCache = new Map();
  function getParticleMat(colorStr) {
    let mat = particleMatCache.get(colorStr);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({
        color: colorStr,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      particleMatCache.set(colorStr, mat);
    }
    return mat;
  }

  // =========================================================================
  // MAP & PATH HELPERS
  // =========================================================================
  function buildMapGeometry(mapId) {
    const map = MAPS[mapId] || MAPS.alpha;
    state.pathSet = new Set();
    state.lanesPx = [];
    state.laneLengths = [];
    state.spawnPoints = [];

    for (const lane of map.lanes) {
      const pts = [];
      let totalLen = 0;

      for (let i = 0; i < lane.length; i++) {
        const [c, r] = lane[i];
        const p = tileCenter(c, r);
        pts.push(p);
        state.pathSet.add(cellKey(c, r));

        if (i > 0) {
          const [pc, pr] = lane[i - 1];
          const dc = Math.sign(c - pc);
          const dr = Math.sign(r - pr);
          let curC = pc;
          let curR = pr;
          while (curC !== c || curR !== r) {
            curC += dc;
            curR += dr;
            state.pathSet.add(cellKey(curC, curR));
          }
          totalLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
        }
      }

      state.lanesPx.push(pts);
      state.laneLengths.push(totalLen);

      const first = pts[0];
      if (!state.spawnPoints.some((sp) => sp.x === first.x && sp.y === first.y)) {
        state.spawnPoints.push(first);
      }
      state.corePoint = pts[pts.length - 1];
    }

    rebuildMap3D();
  }

  function isTileBuildable(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
    if (state.pathSet.has(cellKey(col, row))) return false;
    return !state.towers.some((t) => t.col === col && t.row === row);
  }

  function getPointOnLane(laneIdx, dist) {
    const pts = state.lanesPx[laneIdx];
    let remaining = dist;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      if (remaining <= segLen || i === pts.length - 2) {
        const t = segLen > 0 ? Math.min(1, Math.max(0, remaining / segLen)) : 0;
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          angle: Math.atan2(b.y - a.y, b.x - a.x),
          done: i === pts.length - 2 && remaining >= segLen
        };
      }
      remaining -= segLen;
    }
    const last = pts[pts.length - 1];
    return { x: last.x, y: last.y, angle: 0, done: true };
  }

  // =========================================================================
  // GAME LIFECYCLE
  // =========================================================================
  function clearDynamic3D() {
    state.towers.forEach(removeTowerMesh);
    state.enemies.forEach(removeEnemyMesh);
    state.projectiles.forEach(disposeProjectile3D);
    state.beams.forEach(disposeBeam3D);
    state.ripples.forEach(disposeRipple3D);
    state.particles.forEach((pt) => {
      if (pt.mesh) particlesGroup.remove(pt.mesh);
    });
    clearGroup(towersGroup);
    clearGroup(enemiesGroup);
    clearGroup(projectilesGroup);
    clearGroup(fxGroup);
    clearGroup(particlesGroup);
  }

  function startNewGame(mapId) {
    clearDynamic3D();
    state.selectedMapId = mapId || state.selectedMapId;
    buildMapGeometry(state.selectedMapId);

    state.mode = "playing";
    state.credits = STARTING_CREDITS;
    state.lives = STARTING_LIVES;
    state.maxLives = STARTING_LIVES;
    state.score = 0;
    state.kills = 0;
    state.waveIndex = 0;
    state.waveInProgress = false;
    state.spawnQueue = [];
    state.waveCooldown = 0;
    state.nextLaneToggle = 0;

    state.towers = [];
    state.enemies = [];
    state.projectiles = [];
    state.beams = [];
    state.ripples = [];
    state.particles = [];
    state.popups = [];

    state.buildType = null;
    state.selectedTower = null;
    state.hoverUpgrade = false;
    state.shakeTime = 0;
    state.bannerTimer = 0;

    ui.sectorBadge.textContent = MAPS[state.selectedMapId].name;
    ui.startOverlay.classList.add("hidden");
    ui.pauseOverlay.classList.add("hidden");
    ui.endOverlay.classList.add("hidden");
    ui.waveBanner.classList.add("hidden");

    refreshHUD();
  }

  function showMenu() {
    state.mode = "menu";
    state.buildType = null;
    state.selectedTower = null;
    ui.startBestVal.textContent = state.bestScore.toLocaleString();
    ui.startOverlay.classList.remove("hidden");
    ui.pauseOverlay.classList.add("hidden");
    ui.endOverlay.classList.add("hidden");
    refreshHUD();
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      ui.pauseOverlay.classList.remove("hidden");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      ui.pauseOverlay.classList.add("hidden");
    }
    refreshHUD();
  }

  function endGame(victory) {
    state.mode = victory ? "victory" : "defeat";
    state.buildType = null;
    state.selectedTower = null;

    if (victory) {
      const lifeBonus = state.lives * 150;
      const creditBonus = Math.floor(state.credits * 2);
      state.score += lifeBonus + creditBonus;
      sfx.playVictory();
    } else {
      sfx.playDefeat();
    }

    const isNewRecord = state.score > state.bestScore;
    if (isNewRecord) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }

    ui.endKicker.textContent = victory ? "MISSION ACCOMPLISHED" : "CORE BREACHED";
    ui.endTitle.textContent = victory ? "SECTOR SECURED" : "ORBITAL DEFEAT";
    ui.endSubtitle.textContent = victory
      ? `All 15 waves repelled on ${MAPS[state.selectedMapId].name}. Core Integrity: ${state.lives}/${state.maxLives}.`
      : `Station overwhelmed on Wave ${state.waveIndex} of ${WAVES.length}. Reconfigure turret placements and try again.`;
    ui.newRecordBadge.classList.toggle("hidden", !isNewRecord);
    ui.endScore.textContent = state.score.toLocaleString();
    ui.endBest.textContent = state.bestScore.toLocaleString();
    ui.endWaves.textContent = `${victory ? WAVES.length : Math.max(0, state.waveIndex - 1)} / ${WAVES.length}`;
    ui.endKills.textContent = String(state.kills);

    ui.endOverlay.classList.remove("hidden");
    refreshHUD();
  }

  // =========================================================================
  // WAVE SYSTEM & EARLY SEND BONUS
  // =========================================================================
  function getEarlyWaveBonus() {
    if (state.waveIndex === 0 || state.waveIndex >= WAVES.length) return 0;
    if (state.waveInProgress) {
      const activeFactor = Math.min(30, state.enemies.length * 2 + state.spawnQueue.length);
      return Math.max(15, Math.min(60, 15 + activeFactor));
    }
    if (state.autoWave && state.waveCooldown > 0) {
      return Math.max(10, Math.round(state.waveCooldown * 4));
    }
    return 0;
  }

  function canTriggerNextWave() {
    if (state.mode !== "playing") return false;
    if (state.waveIndex >= WAVES.length) return false;
    if (state.waveInProgress && state.spawnQueue.length > 6) return false;
    return true;
  }

  function launchNextWave(isManual) {
    if (!canTriggerNextWave()) return;

    const bonus = isManual ? getEarlyWaveBonus() : 0;
    if (bonus > 0) {
      state.credits += bonus;
      state.score += bonus * 2;
      addPopup(state.corePoint.x - 20, state.corePoint.y, `EARLY WAVE +${bonus} CR`, "#fbbf24", 1.35);
    }

    state.waveIndex += 1;
    const waveDef = WAVES[state.waveIndex - 1];
    state.waveInProgress = true;
    state.waveCooldown = 0;

    let t = 0;
    for (const grp of waveDef.groups) {
      t += grp.delay || 0;
      for (let i = 0; i < grp.count; i++) {
        state.spawnQueue.push({
          time: t,
          type: grp.type,
          hpScale: waveDef.hpScale,
          waveNum: state.waveIndex
        });
        t += grp.interval;
      }
    }
    state.spawnQueue.sort((a, b) => a.time - b.time);

    ui.waveBannerTitle.textContent = `WAVE ${state.waveIndex} / ${WAVES.length}`;
    ui.waveBannerSub.textContent = waveDef.title;
    ui.waveBanner.classList.toggle("boss", !!waveDef.boss);
    ui.waveBanner.classList.remove("hidden");
    state.bannerTimer = 3.2;

    sfx.playWaveStart(!!waveDef.boss);
    refreshHUD();
  }

  function spawnEnemy(item) {
    const def = ENEMY_DEFS[item.type];
    const laneCount = state.lanesPx.length;
    const laneIdx = state.nextLaneToggle % laneCount;
    state.nextLaneToggle += 1;

    const start = getPointOnLane(laneIdx, 0);
    const maxHp = Math.round(def.hp * item.hpScale);
    const maxShield = def.shield ? Math.round(def.shield * item.hpScale) : 0;

    const enemy = {
      id: state.nextEntityId++,
      type: item.type,
      name: def.name,
      laneIdx,
      dist: 0,
      laneLen: state.laneLengths[laneIdx],
      x: start.x,
      y: start.y,
      angle: start.angle,
      visualAngle: start.angle,
      radius: def.radius,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      shieldRegen: def.shieldRegen ? def.shieldRegen * (0.85 + item.hpScale * 0.2) : 0,
      shieldDelay: 0,
      regen: def.regen ? def.regen * (0.8 + item.hpScale * 0.25) : 0,
      armor: def.armor || 0,
      baseSpeed: def.speed,
      reward: def.reward,
      score: def.score,
      livesCost: def.livesCost,
      color: def.color,
      isBoss: !!def.isBoss,
      slowFactor: 0,
      slowTimer: 0,
      hitFlash: 0,
      dead: false,
      mesh: null
    };

    enemy.mesh = createEnemyModel(enemy);
    enemy.mesh.rotation.y = -enemy.angle;
    state.enemies.push(enemy);
  }

  // =========================================================================
  // TOWERS: BUILD, UPGRADE, SELL, TARGETING
  // =========================================================================
  function getTowerStats(tower, levelOverride) {
    const def = TOWER_DEFS[tower.type];
    const lvl = levelOverride !== undefined ? levelOverride : tower.level;
    return def.levels[lvl];
  }

  function placeTower(typeId, col, row, keepBuildMode = false) {
    const def = TOWER_DEFS[typeId];
    if (!def) return false;
    const baseCost = def.levels[0].cost;
    if (state.credits < baseCost || !isTileBuildable(col, row)) return false;

    const pos = tileCenter(col, row);
    const tower = {
      id: state.nextEntityId++,
      type: typeId,
      col,
      row,
      x: pos.x,
      y: pos.y,
      level: 0,
      totalInvested: baseCost,
      priorityIdx: 0,
      cooldown: 0,
      angle: -Math.PI / 2,
      recoil: 0,
      chargeGlow: 0,
      kills: 0,
      mesh: null
    };

    state.credits -= baseCost;
    attachTowerMesh(tower);
    state.towers.push(tower);
    state.selectedTower = tower;
    if (!keepBuildMode || state.credits < baseCost) {
      state.buildType = null;
    }

    spawnBurst(pos.x, pos.y, def.color, 14, 2.4, 0.35);
    addRipple(pos.x, pos.y, 44, def.color, 0.3, false);
    sfx.playBuild();
    refreshHUD();
    return true;
  }

  function upgradeSelectedTower() {
    const t = state.selectedTower;
    if (!t || t.level >= 2) return;
    const nextStats = getTowerStats(t, t.level + 1);
    if (state.credits < nextStats.cost) return;

    state.credits -= nextStats.cost;
    t.totalInvested += nextStats.cost;
    t.level += 1;
    state.hoverUpgrade = false;

    attachTowerMesh(t);
    spawnBurst(t.x, t.y, "#34d399", 22, 3.0, 0.55);
    addRipple(t.x, t.y, 58, "#34d399", 0.38, true, 0.25);
    addPopup(t.x, t.y, `LVL ${t.level + 1}!`, "#34d399", 0.95);
    triggerFxLight(toWorldX(t.x), 0.7, toWorldZ(t.y), 0x34d399, 2.4, 0.3);
    sfx.playUpgrade();
    refreshHUD();
  }

  function sellSelectedTower() {
    const t = state.selectedTower;
    if (!t) return;
    const refund = Math.floor(t.totalInvested * SELL_REFUND_RATE);
    state.credits += refund;
    removeTowerMesh(t);
    state.towers = state.towers.filter((item) => item.id !== t.id);
    state.selectedTower = null;
    state.hoverUpgrade = false;

    spawnBurst(t.x, t.y, "#fbbf24", 14, 2.2, 0.35);
    addPopup(t.x, t.y, `+${refund} CR`, "#fbbf24", 0.8);
    sfx.playSell();
    refreshHUD();
  }

  function cyclePriority() {
    const t = state.selectedTower;
    if (!t) return;
    t.priorityIdx = (t.priorityIdx + 1) % PRIORITIES.length;
    refreshHUD();
  }

  function pickTarget(tower, range) {
    const priority = PRIORITIES[tower.priorityIdx];
    let best = null;
    let bestScore = -Infinity;

    for (const e of state.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - tower.x, e.y - tower.y);
      if (d > range + e.radius * 0.6) continue;

      let metric = 0;
      if (priority === "FIRST") {
        metric = e.dist / e.laneLen;
      } else if (priority === "STRONGEST") {
        metric = e.hp + e.shield + (e.isBoss ? 10000 : 0);
      } else {
        metric = -d;
      }

      if (metric > bestScore) {
        bestScore = metric;
        best = e;
      }
    }
    return best;
  }

  // =========================================================================
  // COMBAT & DAMAGE
  // =========================================================================
  function damageEnemy(enemy, rawDamage, options = {}) {
    if (enemy.dead) return;
    const armorPierce = !!options.armorPierce;
    let dmg = rawDamage;

    if (enemy.shield > 0) {
      const absorbed = Math.min(enemy.shield, dmg);
      enemy.shield -= absorbed;
      dmg -= absorbed;
      enemy.shieldDelay = 3.2;
    }

    if (dmg > 0) {
      const effectiveArmor = armorPierce ? 0 : enemy.armor;
      const finalDmg = dmg * (1 - effectiveArmor);
      enemy.hp -= finalDmg;
    }

    enemy.hitFlash = 0.11;

    if (enemy.hp <= 0) {
      enemy.dead = true;
      state.kills += 1;
      state.credits += enemy.reward;
      state.score += enemy.score;
      if (options.tower) options.tower.kills += 1;

      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        saveBestScore(state.bestScore);
      }

      const wy = enemy.mesh ? enemy.mesh.userData.baseY : 0.32;
      spawnBurst(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 44 : 14, enemy.isBoss ? 4.8 : 2.6, wy);
      if (enemy.isBoss) {
        addRipple(enemy.x, enemy.y, 130, "#fb7185", 0.62, true, 0.36);
        triggerFxLight(toWorldX(enemy.x), 0.9, toWorldZ(enemy.y), 0xfb7185, 4.0, 0.55);
        triggerShake(0.4, 0.24);
        addPopup(enemy.x, enemy.y, `DREADNOUGHT DOWN +${enemy.reward} CR`, "#fbbf24", 1.35);
      } else {
        addPopup(enemy.x, enemy.y, `+${enemy.reward}`, "#fde68a", 0.72);
      }
      sfx.playKill(enemy.isBoss);
    }
  }

  function distancePointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function getTowerMuzzleLogical(tower) {
    const off = tower.mesh ? tower.mesh.userData.muzzleOffset : new THREE.Vector3(0.45, 0.4, 0);
    const cos = Math.cos(tower.angle);
    const sin = Math.sin(tower.angle);
    return {
      x: tower.x + cos * off.x * TILE,
      y: tower.y + sin * off.x * TILE,
      y3d: DECK_Y + off.y
    };
  }

  function fireTower(tower, target, stats) {
    tower.angle = Math.atan2(target.y - tower.y, target.x - tower.x);
    tower.cooldown = 1 / stats.rate;
    tower.recoil = 1;

    const muzzle = getTowerMuzzleLogical(tower);
    const targetY3d = target.mesh ? target.mesh.userData.baseY : 0.32;

    if (tower.type === "pulse") {
      const beam = {
        kind: "pulse",
        x1: muzzle.x,
        y1: muzzle.y,
        y3d1: muzzle.y3d,
        x2: target.x,
        y2: target.y,
        y3d2: targetY3d,
        color: "#38bdf8",
        width: 2.2 + tower.level * 0.7,
        life: 0.11,
        maxLife: 0.11
      };
      createBeam3D(beam);
      state.beams.push(beam);
      spawnBurst(target.x, target.y, "#7dd3fc", 5, 1.8, targetY3d);
      damageEnemy(target, stats.damage, { tower });
      sfx.playPulse();
    } else if (tower.type === "mortar") {
      const leadDist = Math.min(target.laneLen, target.dist + target.baseSpeed * (1 - target.slowFactor) * 0.22);
      const aim = getPointOnLane(target.laneIdx, leadDist);
      const dist = Math.hypot(aim.x - tower.x, aim.y - tower.y);
      const flightTime = Math.max(0.24, dist / stats.projectileSpeed);
      const proj = {
        kind: "mortar",
        tower,
        startX: muzzle.x,
        startY: muzzle.y,
        startY3d: muzzle.y3d,
        targetX: aim.x,
        targetY: aim.y,
        x: muzzle.x,
        y: muzzle.y,
        y3d: muzzle.y3d,
        elapsed: 0,
        duration: flightTime,
        arcHeight3d: Math.min(2.8, 1.15 + toWorldDist(dist) * 0.28),
        damage: stats.damage,
        splash: stats.splash
      };
      createProjectile3D(proj);
      state.projectiles.push(proj);
      spawnBurst(muzzle.x, muzzle.y, "#fdba74", 6, 1.5, muzzle.y3d);
    } else if (tower.type === "cryo") {
      // Expanding 3D Frost Dome + Ground Ring + Crystal Focus Beam
      addRipple(tower.x, tower.y, stats.range, "#22d3ee", 0.44, true, 0.22);

      const beam = {
        kind: "cryo",
        x1: tower.x,
        y1: tower.y,
        y3d1: muzzle.y3d,
        x2: target.x,
        y2: target.y,
        y3d2: targetY3d,
        color: "#67e8f9",
        width: 2.5,
        life: 0.22,
        maxLife: 0.22
      };
      createBeam3D(beam);
      state.beams.push(beam);

      for (const e of state.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - tower.x, e.y - tower.y);
        if (d <= stats.range + e.radius * 0.6) {
          e.slowFactor = Math.max(e.slowFactor, stats.slow);
          e.slowTimer = Math.max(e.slowTimer, stats.slowDur);
          const dmg = e.id === target.id ? stats.damage * 1.5 : stats.damage;
          damageEnemy(e, dmg, { tower });
        }
      }
      sfx.playCryo();
    } else if (tower.type === "railgun") {
      const beamLen = stats.beamLength;
      const endX = tower.x + Math.cos(tower.angle) * beamLen;
      const endY = tower.y + Math.sin(tower.angle) * beamLen;

      const beam = {
        kind: "railgun",
        x1: muzzle.x,
        y1: muzzle.y,
        y3d1: muzzle.y3d,
        x2: endX,
        y2: endY,
        y3d2: muzzle.y3d,
        color: "#e879f9",
        width: 5 + tower.level * 1.6,
        life: 0.3,
        maxLife: 0.3
      };
      createBeam3D(beam);
      state.beams.push(beam);

      const hitWidth = 14 + tower.level * 2;
      for (const e of state.enemies) {
        if (e.dead) continue;
        const perp = distancePointToSegment(e.x, e.y, tower.x, tower.y, endX, endY);
        if (perp <= e.radius + hitWidth) {
          damageEnemy(e, stats.damage, { armorPierce: true, tower });
          spawnBurst(e.x, e.y, "#f0abfc", 9, 3.0, e.mesh ? e.mesh.userData.baseY : 0.34);
        }
      }
      triggerShake(0.12, 0.08);
      sfx.playRailgun();
    }
  }

  // =========================================================================
  // EFFECTS HELPERS
  // =========================================================================
  function addRipple(x, y, maxR, color, duration, dome = false, domeOpacity = 0.25) {
    const rp = {
      x,
      y,
      r: 8,
      maxR,
      color,
      life: duration,
      maxLife: duration,
      dome,
      domeOpacity
    };
    createRipple3D(rp);
    state.ripples.push(rp);
  }

  function spawnBurst(x, y, color, count, speed3d = 2.4, y3d = 0.35) {
    const mat = getParticleMat(color);
    const wx = toWorldX(x);
    const wz = toWorldZ(y);
    // Cap particle pool for rock-solid FPS
    if (state.particles.length > 260) {
      const drop = state.particles.splice(0, count);
      drop.forEach((p) => { if (p.mesh) particlesGroup.remove(p.mesh); });
    }
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.28 + Math.random() * 0.72) * speed3d;
      const life = 0.24 + Math.random() * 0.38;
      const mesh = new THREE.Mesh(sharedGeo.spark, mat);
      const sc = 0.65 + Math.random() * 0.9;
      mesh.position.set(wx, y3d, wz);
      mesh.scale.setScalar(sc);
      particlesGroup.add(mesh);

      state.particles.push({
        wx,
        wy: y3d,
        wz,
        vx: Math.cos(ang) * spd,
        vy: 1.2 + Math.random() * (speed3d * 0.95),
        vz: Math.sin(ang) * spd,
        baseScale: sc,
        life,
        maxLife: life,
        mesh
      });
    }
  }

  function addPopup(x, y, text, color, y3d = 0.85) {
    state.popups.push({
      wx: toWorldX(x),
      wy: y3d,
      wz: toWorldZ(y),
      text,
      color,
      life: 1.0,
      maxLife: 1.0
    });
  }

  function triggerShake(duration, intensity) {
    state.shakeTime = Math.max(state.shakeTime, duration);
    state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
  }

  // =========================================================================
  // UPDATE LOOP
  // =========================================================================
  function updateSimulation(dt) {
    state.time += dt;

    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      if (state.shakeTime === 0) state.shakeIntensity = 0;
    }

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) {
        ui.waveBanner.classList.add("hidden");
      }
    }

    if (state.mode !== "playing") return;

    // 1. Wave Spawning
    if (state.spawnQueue.length > 0) {
      for (const item of state.spawnQueue) {
        item.time -= dt;
      }
      while (state.spawnQueue.length > 0 && state.spawnQueue[0].time <= 0) {
        spawnEnemy(state.spawnQueue.shift());
      }
    }

    // 2. Update Enemies
    for (const e of state.enemies) {
      if (e.dead) continue;

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.slowTimer > 0) {
        e.slowTimer -= dt;
        if (e.slowTimer <= 0) {
          e.slowTimer = 0;
          e.slowFactor = 0;
        }
      }

      if (e.regen > 0 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.regen * dt);
      }

      if (e.maxShield > 0 && e.shield < e.maxShield) {
        if (e.shieldDelay > 0) {
          e.shieldDelay -= dt;
        } else {
          e.shield = Math.min(e.maxShield, e.shield + e.shieldRegen * dt);
        }
      }

      const spd = e.baseSpeed * (1 - e.slowFactor);
      e.dist += spd * dt;
      const pos = getPointOnLane(e.laneIdx, e.dist);
      e.x = pos.x;
      e.y = pos.y;
      e.angle = pos.angle;

      // Smooth visual heading turn
      let diff = e.angle - e.visualAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      e.visualAngle += diff * Math.min(1, dt * 14);

      if (pos.done) {
        e.dead = true;
        state.lives = Math.max(0, state.lives - e.livesCost);
        triggerShake(0.28, 0.2);
        spawnBurst(state.corePoint.x, state.corePoint.y, "#fb7185", 22, 3.4, 0.72);
        addRipple(state.corePoint.x, state.corePoint.y, 70, "#fb7185", 0.4, true, 0.3);
        triggerFxLight(toWorldX(state.corePoint.x), 0.9, toWorldZ(state.corePoint.y), 0xf43f5e, 3.6, 0.35);
        addPopup(state.corePoint.x, state.corePoint.y, `-${e.livesCost} CORE`, "#fb7185", 1.3);
        sfx.playCoreHit();
        if (state.lives <= 0) {
          endGame(false);
          return;
        }
      }
    }

    // 3. Update Towers
    for (const t of state.towers) {
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5);
      if (t.cooldown > 0) t.cooldown -= dt;

      const stats = getTowerStats(t);
      const target = pickTarget(t, stats.range);

      if (target) {
        const desiredAngle = Math.atan2(target.y - t.y, target.x - t.x);
        let diff = desiredAngle - t.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        t.angle += diff * Math.min(1, dt * 16);

        if (t.type === "railgun") {
          t.chargeGlow = Math.max(0, 1 - Math.max(0, t.cooldown) * stats.rate);
        }

        if (t.cooldown <= 0) {
          fireTower(t, target, stats);
        }
      } else if (t.type === "railgun") {
        t.chargeGlow = Math.max(0, t.chargeGlow - dt * 2);
      }
    }

    // 4. Update Projectiles (Parabolic 3D Plasma Mortar Shells)
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.elapsed += dt;
      const frac = Math.min(1, p.elapsed / p.duration);
      p.x = p.startX + (p.targetX - p.startX) * frac;
      p.y = p.startY + (p.targetY - p.startY) * frac;
      const linearY = p.startY3d + (0.2 - p.startY3d) * frac;
      p.y3d = linearY + Math.sin(frac * Math.PI) * p.arcHeight3d;

      if (p.mesh) {
        p.mesh.position.set(toWorldX(p.x), p.y3d, toWorldZ(p.y));
        const pulse = 0.9 + Math.sin(state.realTime * 28) * 0.15;
        p.mesh.scale.setScalar(pulse);
      }

      if (Math.random() < 0.65) {
        spawnBurst(p.x, p.y, "#fb923c", 1, 0.55, p.y3d);
      }

      if (frac >= 1) {
        addRipple(p.targetX, p.targetY, p.splash, "#fb923c", 0.38, true, 0.36);
        triggerFxLight(toWorldX(p.targetX), 0.65, toWorldZ(p.targetY), 0xf97316, 3.2, 0.3);
        spawnBurst(p.targetX, p.targetY, "#fdba74", 16, 3.2, 0.28);
        spawnBurst(p.targetX, p.targetY, "#f97316", 12, 2.2, 0.25);

        for (const e of state.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - p.targetX, e.y - p.targetY);
          if (d <= p.splash + e.radius) {
            const falloff =
              d <= p.splash * 0.55
                ? 1
                : Math.max(0.65, 1 - (d - p.splash * 0.55) / (p.splash * 0.9));
            damageEnemy(e, p.damage * falloff, { tower: p.tower });
          }
        }
        triggerShake(0.09, 0.08);
        sfx.playMortar();
        disposeProjectile3D(p);
        state.projectiles.splice(i, 1);
      }
    }

    // Remove dead enemies & their 3D meshes
    if (state.enemies.some((e) => e.dead)) {
      const alive = [];
      for (const e of state.enemies) {
        if (e.dead) removeEnemyMesh(e);
        else alive.push(e);
      }
      state.enemies = alive;
    }

    // 5. Wave Completion & Auto-Wave
    if (state.waveInProgress && state.spawnQueue.length === 0 && state.enemies.length === 0) {
      state.waveInProgress = false;
      const clearBonus = 25 + state.waveIndex * 6;
      state.credits += clearBonus;
      state.score += 120 + state.waveIndex * 40;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        saveBestScore(state.bestScore);
      }
      addPopup(CANVAS_W / 2, CANVAS_H * 0.22, `WAVE ${state.waveIndex} CLEARED +${clearBonus} CR`, "#34d399", 1.5);

      if (state.waveIndex >= WAVES.length) {
        endGame(true);
        return;
      }

      if (state.autoWave) {
        state.waveCooldown = 6.0;
      }
    }

    if (!state.waveInProgress && state.autoWave && state.waveIndex > 0 && state.waveIndex < WAVES.length) {
      if (state.waveCooldown > 0) {
        state.waveCooldown -= dt;
        if (state.waveCooldown <= 0) {
          launchNextWave(false);
        }
      }
    }

    // 6. Visual Effects Lifetimes
    for (let i = state.beams.length - 1; i >= 0; i--) {
      const b = state.beams[i];
      b.life -= dt;
      if (b.life <= 0) {
        disposeBeam3D(b);
        state.beams.splice(i, 1);
      } else if (b.mesh) {
        const alpha = Math.max(0, b.life / b.maxLife);
        b.outerMat.opacity = alpha * 0.62;
        b.coreMat.opacity = alpha * 0.96;
        if (b.rings) {
          const expand = 0.14 + (1 - alpha) * 0.55;
          b.rings.forEach((r) => {
            r.mesh.scale.setScalar(expand);
            r.mat.opacity = alpha * 0.85;
          });
        }
      }
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= dt;
      if (rp.life <= 0) {
        disposeRipple3D(rp);
        state.ripples.splice(i, 1);
      } else if (rp.mesh) {
        const prog = 1 - Math.max(0, rp.life / rp.maxLife);
        const alpha = Math.max(0, rp.life / rp.maxLife);
        const radWorld = toWorldDist(10 + (rp.maxR - 10) * prog);
        rp.mesh.scale.set(radWorld, Math.min(radWorld * 0.72, 1.45), radWorld);
        rp.ringMat.opacity = alpha * 0.9;
        if (rp.domeMat) {
          rp.domeMat.opacity = alpha * (rp.domeOpacity || 0.25);
        }
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        if (pt.mesh) particlesGroup.remove(pt.mesh);
        state.particles.splice(i, 1);
      } else {
        pt.vy -= 9.5 * dt;
        pt.wx += pt.vx * dt;
        pt.wy += pt.vy * dt;
        pt.wz += pt.vz * dt;
        if (pt.wy < DECK_Y + 0.04) {
          pt.wy = DECK_Y + 0.04;
          pt.vy *= -0.35;
          pt.vx *= 0.72;
          pt.vz *= 0.72;
        }
        const alpha = Math.max(0, pt.life / pt.maxLife);
        if (pt.mesh) {
          pt.mesh.position.set(pt.wx, pt.wy, pt.wz);
          pt.mesh.scale.setScalar(pt.baseScale * (0.2 + alpha * 0.8));
          pt.mesh.rotation.x += dt * 7;
          pt.mesh.rotation.y += dt * 6;
        }
      }
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.wy += 0.55 * dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  // =========================================================================
  // 3D SCENE SYNC & RENDERING
  // =========================================================================
  let viewWidth = CANVAS_W;
  let viewHeight = CANVAS_H;

  function resizeViewport() {
    const frame = canvas.parentElement;
    const w = Math.max(300, Math.round(frame.clientWidth || CANVAS_W));
    const h = Math.max(188, Math.round(frame.clientHeight || CANVAS_H));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== viewWidth || h !== viewHeight || renderer.getPixelRatio() !== dpr) {
      viewWidth = w;
      viewHeight = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    const targetHudW = Math.round(w * dpr);
    const targetHudH = Math.round(h * dpr);
    if (hudCanvas.width !== targetHudW || hudCanvas.height !== targetHudH) {
      hudCanvas.width = targetHudW;
      hudCanvas.height = targetHudH;
    }
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateCamera(rawDt) {
    // Q / E keyboard orbiting (works even while paused)
    const orbitDir = (camState.orbitRight ? 1 : 0) - (camState.orbitLeft ? 1 : 0);
    if (orbitDir !== 0) {
      camState.targetYaw += orbitDir * 1.45 * rawDt;
    }

    // Smooth damped interpolation
    const damp = 1 - Math.exp(-rawDt * 11);
    camState.yaw += (camState.targetYaw - camState.yaw) * damp;
    camState.pitch += (camState.targetPitch - camState.pitch) * damp;
    camState.dist += (camState.targetDist - camState.dist) * damp;

    const horiz = Math.cos(camState.pitch) * camState.dist;
    const camY = Math.sin(camState.pitch) * camState.dist;
    const camX = camState.lookTarget.x + Math.sin(camState.yaw) * horiz;
    const camZ = camState.lookTarget.z + Math.cos(camState.yaw) * horiz;

    let shakeX = 0;
    let shakeY = 0;
    let shakeZ = 0;
    if (state.shakeTime > 0 && state.shakeIntensity > 0) {
      shakeX = (Math.random() - 0.5) * state.shakeIntensity * 2;
      shakeY = (Math.random() - 0.5) * state.shakeIntensity * 1.4;
      shakeZ = (Math.random() - 0.5) * state.shakeIntensity * 2;
    }

    camera.position.set(camX + shakeX, camY + shakeY, camZ + shakeZ);
    camera.lookAt(
      camState.lookTarget.x + shakeX * 0.4,
      camState.lookTarget.y,
      camState.lookTarget.z + shakeZ * 0.4
    );
  }

  function syncScene3D(rawDt) {
    const t = state.realTime;

    // 1. Deep space slow drift
    if (spaceAnim.stars) {
      spaceAnim.stars.rotation.y = t * 0.006;
    }
    if (spaceAnim.planetGroup) {
      spaceAnim.planetGroup.rotation.y = t * 0.02;
    }

    // 2. Dynamic FX flash lights decay
    for (const fl of fxLights) {
      if (fl.life > 0) {
        fl.life = Math.max(0, fl.life - rawDt);
        fl.light.intensity = fl.peak * (fl.life / fl.maxLife);
        if (fl.life <= 0) fl.light.visible = false;
      }
    }

    // 3. Station beacons
    for (const b of mapAnim.beacons) {
      const blink = 0.45 + 0.55 * Math.sin(t * 3.5 + b.phase);
      b.mesh.scale.setScalar(0.75 + blink * 0.45);
    }

    // 4. Energy conduit animated flow chevrons
    for (const fm of mapAnim.flowMarkers) {
      const d = (fm.offset + t * 72) % fm.laneLen;
      const pt = getPointOnLane(fm.laneIdx, d);
      fm.mesh.position.set(toWorldX(pt.x), PATH_Y + 0.055, toWorldZ(pt.y));
      fm.mesh.rotation.y = -pt.angle;
    }

    // 5. Spawn Gate Portal animation
    for (const sp of mapAnim.spawnPortals) {
      sp.outerRing.rotation.z = t * 1.25;
      sp.innerRing.rotation.z = -t * 2.1;
      sp.vortex.rotation.z = t * 1.8;
      sp.vortex.scale.setScalar(0.92 + Math.sin(t * 5) * 0.08);
      sp.light.intensity = 1.85 + Math.sin(t * 4.5) * 0.35;
    }

    // 6. Base Reactor Core animation & integrity state
    if (mapAnim.coreObj) {
      const co = mapAnim.coreObj;
      const hpFrac = state.lives / state.maxLives;
      const danger = hpFrac <= 0.4;
      const coreHex = danger ? 0xfb7185 : 0x22d3ee;

      co.crystal.rotation.y = t * 1.15;
      co.crystal.position.y = 0.72 + Math.sin(t * 3.2) * 0.06;
      co.innerCrystal.rotation.y = -t * 1.8;
      co.innerCrystal.position.y = co.crystal.position.y;

      co.ring1.rotation.z = t * 1.4;
      co.ring1.rotation.y = t * 0.7;
      co.ring2.rotation.z = -t * 1.1;
      co.ring2.rotation.x = -0.9 + Math.sin(t * 1.3) * 0.18;

      co.crystalMat.color.setHex(danger ? 0xfda4af : 0x67e8f9);
      co.crystalMat.emissive.setHex(coreHex);
      co.ring1Mat.color.setHex(coreHex);
      co.ring2Mat.color.setHex(danger ? 0xf43f5e : 0x7dd3fc);
      co.integrityMat.color.setHex(coreHex);
      co.tipMat.color.setHex(coreHex);
      co.light.color.setHex(coreHex);
      co.light.intensity = (danger ? 2.8 : 2.35) + Math.sin(t * (danger ? 9 : 4)) * 0.4;
    }

    // 7. Articulated Towers sync
    for (const tw of state.towers) {
      if (!tw.mesh) continue;
      const ud = tw.mesh.userData;
      if (tw.type !== "cryo") {
        ud.head.rotation.y = -tw.angle;
        ud.barrel.position.x = -tw.recoil * 0.12;
      }
      if (ud.spinners) {
        for (const sp of ud.spinners) {
          sp.mesh.rotation[sp.axis] += sp.speed * rawDt;
        }
      }
      if (ud.chargeMeshes && ud.chargeMeshes.length > 0) {
        const glow = 0.65 + (tw.chargeGlow || 0) * 1.85;
        ud.chargeMeshes.forEach((m) => {
          if (m.material && m.material.emissiveIntensity !== undefined) {
            m.material.emissiveIntensity = glow;
          }
        });
      }
    }

    // 8. Enemies 3D sync (motion, hover bob, walker stride, hit flash, cryo frost, bubble shields)
    for (const e of state.enemies) {
      if (e.dead || !e.mesh) continue;
      const ud = e.mesh.userData;
      const bob = Math.sin(t * ud.bobSpeed + ud.phase) * ud.bobAmp;
      e.mesh.position.set(toWorldX(e.x), ud.baseY + bob, toWorldZ(e.y));
      e.mesh.rotation.y = -e.visualAngle;

      // Subtle bank tilt on speeders during turns
      if (e.type === "speeder") {
        let turn = e.angle - e.visualAngle;
        while (turn > Math.PI) turn -= Math.PI * 2;
        while (turn < -Math.PI) turn += Math.PI * 2;
        ud.hullGroup.rotation.x = Math.max(-0.55, Math.min(0.55, turn * 1.4));
      }

      // Armored Walker striding legs
      if (ud.legs && ud.legs.length > 0) {
        const strideSpeed = e.slowTimer > 0 ? 5.0 : 9.5;
        for (const lg of ud.legs) {
          lg.mesh.rotation.z = Math.sin(t * strideSpeed + ud.phase + lg.phase) * 0.42;
        }
      }

      // Hit flash / Cryo tint
      if (e.hitFlash > 0) {
        ud.mainMat.color.setHex(0xffffff);
        ud.mainMat.emissive.setHex(0xffffff);
        ud.mainMat.emissiveIntensity = 0.9;
      } else if (e.slowTimer > 0) {
        ud.mainMat.color.copy(ud.baseColor).lerp(new THREE.Color(0x67e8f9), 0.45);
        ud.mainMat.emissive.setHex(0x22d3ee);
        ud.mainMat.emissiveIntensity = 0.42;
      } else {
        ud.mainMat.color.copy(ud.baseColor);
        ud.mainMat.emissive.copy(ud.baseColor);
        ud.mainMat.emissiveIntensity = 0.22;
      }

      ud.frostRing.visible = e.slowTimer > 0;
      if (ud.frostRing.visible) {
        ud.frostRing.rotation.z = t * 2.2;
      }

      // Bio-Regenerator halo pulse
      if (ud.regenRing) {
        ud.regenRing.rotation.z = t * 1.8;
        ud.regenRing.scale.setScalar(0.95 + Math.sin(t * 5) * 0.08);
      }

      // 3D Translucent Cyan Bubble Shield (Cruiser & Boss Dreadnought)
      if (ud.shieldMesh) {
        const hasShield = e.shield > 0 && e.maxShield > 0;
        ud.shieldMesh.visible = hasShield;
        if (ud.shieldWire) ud.shieldWire.visible = hasShield;
        if (hasShield) {
          const frac = e.shield / e.maxShield;
          ud.shieldMesh.material.opacity = 0.14 + frac * 0.2;
          if (ud.shieldWire) {
            ud.shieldWire.rotation.y = t * 0.9;
            ud.shieldWire.rotation.x = t * 0.45;
            ud.shieldWire.material.opacity = 0.12 + frac * 0.22;
          }
        }
      }
    }

    // 9. Hover Tile Cursor, 3D Placement Ghost & Range Rings
    const showHover = state.mode === "playing" && state.hoverCell &&
      state.hoverCell.col >= 0 && state.hoverCell.col < COLS &&
      state.hoverCell.row >= 0 && state.hoverCell.row < ROWS;

    indicators.hoverFrame.visible = false;
    indicators.ghostGroup.visible = false;
    indicators.rangeDisc.visible = false;
    indicators.rangeRing.visible = false;
    indicators.upgradeRing.visible = false;
    indicators.selectedHalo.visible = false;

    if (showHover) {
      const { col, row } = state.hoverCell;
      const wx = col - COLS / 2 + 0.5;
      const wz = row - ROWS / 2 + 0.5;

      if (state.buildType) {
        const def = TOWER_DEFS[state.buildType];
        const stats = def.levels[0];
        const ok = isTileBuildable(col, row) && state.credits >= stats.cost;
        const tint = ok ? 0x22d3ee : 0xfb7185;

        indicators.hoverFrame.visible = true;
        indicators.hoverFrame.position.set(wx, DECK_Y + 0.035, wz);
        indicators.hoverFrameMat.color.setHex(tint);

        // 3D Hologram Ghost
        indicators.ghostGroup.visible = true;
        indicators.ghostGroup.position.set(wx, DECK_Y + 0.02 + Math.sin(t * 5) * 0.025, wz);
        indicators.ghostMat.color.setHex(tint);
        indicators.ghostMat.opacity = ok ? 0.5 : 0.34;
        for (const key of Object.keys(indicators.ghostModels)) {
          indicators.ghostModels[key].visible = key === state.buildType;
        }

        // Ground range disc + outer ring
        const rWorld = toWorldDist(stats.range);
        indicators.rangeDisc.visible = true;
        indicators.rangeDisc.position.set(wx, DECK_Y + 0.025, wz);
        indicators.rangeDisc.scale.setScalar(rWorld);
        indicators.rangeDiscMat.color.setHex(tint);
        indicators.rangeDiscMat.opacity = ok ? 0.11 : 0.12;

        indicators.rangeRing.visible = true;
        indicators.rangeRing.position.set(wx, DECK_Y + 0.03, wz);
        indicators.rangeRing.scale.setScalar(rWorld);
        indicators.rangeRingMat.color.setHex(tint);
      } else if (!state.pathSet.has(cellKey(col, row))) {
        indicators.hoverFrame.visible = true;
        indicators.hoverFrame.position.set(wx, DECK_Y + 0.035, wz);
        indicators.hoverFrameMat.color.setHex(0x94a3b8);
      }
    }

    if (state.selectedTower) {
      const tw = state.selectedTower;
      const stats = getTowerStats(tw);
      const def = TOWER_DEFS[tw.type];
      const wx = toWorldX(tw.x);
      const wz = toWorldZ(tw.y);
      const rWorld = toWorldDist(stats.range);

      indicators.selectedHalo.visible = true;
      indicators.selectedHalo.position.set(wx, DECK_Y + 0.04, wz);
      indicators.selectedHalo.scale.setScalar(1 + Math.sin(t * 6) * 0.04);

      if (!state.buildType) {
        indicators.rangeDisc.visible = true;
        indicators.rangeDisc.position.set(wx, DECK_Y + 0.025, wz);
        indicators.rangeDisc.scale.setScalar(rWorld);
        indicators.rangeDiscMat.color.setHex(def.hex);
        indicators.rangeDiscMat.opacity = 0.095;

        indicators.rangeRing.visible = true;
        indicators.rangeRing.position.set(wx, DECK_Y + 0.03, wz);
        indicators.rangeRing.scale.setScalar(rWorld);
        indicators.rangeRingMat.color.setHex(def.hex);

        if (state.hoverUpgrade && tw.level < 2) {
          const nextR = toWorldDist(getTowerStats(tw, tw.level + 1).range);
          indicators.upgradeRing.visible = true;
          indicators.upgradeRing.position.set(wx, DECK_Y + 0.033, wz);
          indicators.upgradeRing.scale.setScalar(nextR);
        }
      }
    }
  }

  function projectToScreen(wx, wy, wz) {
    tmpProj.set(wx, wy, wz).project(camera);
    if (tmpProj.z > 1) return null;
    return {
      x: (tmpProj.x * 0.5 + 0.5) * viewWidth,
      y: (-tmpProj.y * 0.5 + 0.5) * viewHeight
    };
  }

  function renderOverlay2D() {
    hudCtx.clearRect(0, 0, viewWidth, viewHeight);

    // 1. Crisp projected Enemy HP & Shield bars
    for (const e of state.enemies) {
      if (e.dead || !e.mesh) continue;
      const ud = e.mesh.userData;
      const screen = projectToScreen(e.mesh.position.x, e.mesh.position.y + ud.barHeight, e.mesh.position.z);
      if (!screen) continue;

      const barW = e.isBoss ? 58 : 30;
      const barH = e.isBoss ? 6 : 4;
      const bx = Math.round(screen.x - barW / 2);
      const by = Math.round(screen.y);

      hudCtx.fillStyle = "rgba(3, 8, 18, 0.88)";
      hudCtx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);

      const hpPct = Math.max(0, e.hp / e.maxHp);
      hudCtx.fillStyle = hpPct > 0.5 ? "#34d399" : hpPct > 0.25 ? "#fbbf24" : "#fb7185";
      hudCtx.fillRect(bx, by, barW * hpPct, barH);

      if (e.maxShield > 0 && e.shield > 0) {
        const shPct = Math.max(0, e.shield / e.maxShield);
        hudCtx.fillStyle = "rgba(3, 8, 18, 0.8)";
        hudCtx.fillRect(bx - 1, by - 4, barW + 2, 3);
        hudCtx.fillStyle = "#38bdf8";
        hudCtx.fillRect(bx, by - 3, barW * shPct, 2);
      }

      if (e.isBoss) {
        hudCtx.font = 'bold 10px "Cascadia Code", Consolas, monospace';
        hudCtx.textAlign = "center";
        hudCtx.fillStyle = "#030712";
        hudCtx.fillText("DREADNOUGHT", screen.x + 1, by - 6);
        hudCtx.fillStyle = "#fda4af";
        hudCtx.fillText("DREADNOUGHT", screen.x, by - 7);
      }
    }

    // 2. Projected floating damage / credit / wave popups
    hudCtx.font = 'bold 12px "Cascadia Code", Consolas, monospace';
    hudCtx.textAlign = "center";
    for (const pop of state.popups) {
      const screen = projectToScreen(pop.wx, pop.wy, pop.wz);
      if (!screen) continue;
      const alpha = Math.max(0, pop.life / pop.maxLife);
      hudCtx.save();
      hudCtx.globalAlpha = alpha;
      hudCtx.fillStyle = "#030712";
      hudCtx.fillText(pop.text, screen.x + 1, screen.y + 1);
      hudCtx.fillStyle = pop.color;
      hudCtx.fillText(pop.text, screen.x, screen.y);
      hudCtx.restore();
    }
  }

  function renderFrame(rawDt) {
    resizeViewport();
    updateCamera(rawDt);
    syncScene3D(rawDt);
    renderer.render(scene, camera);
    renderOverlay2D();
  }

  // =========================================================================
  // HUD SYNCHRONIZATION
  // =========================================================================
  function refreshHUD() {
    ui.creditsVal.textContent = String(state.credits);
    ui.livesVal.textContent = `${state.lives}/${state.maxLives}`;
    ui.livesPill.classList.toggle("danger", state.lives <= 6);
    ui.waveVal.textContent = `${state.waveIndex} / ${WAVES.length}`;
    ui.scoreVal.textContent = state.score.toLocaleString();
    ui.bestVal.textContent = `BEST ${state.bestScore.toLocaleString()}`;

    ui.speedBtn.textContent = `${state.speedMult}x`;
    ui.speedBtn.classList.toggle("active", state.speedMult === 2);

    ui.autoWaveBtn.textContent = state.autoWave ? "AUTO: ON" : "AUTO: OFF";
    ui.autoWaveBtn.classList.toggle("active", state.autoWave);

    ui.muteBtn.textContent = sfx.muted ? "SFX: OFF" : "SFX: ON";
    ui.muteBtn.classList.toggle("muted", sfx.muted);

    ui.pauseBtn.textContent = state.mode === "paused" ? "RESUME" : "PAUSE";
    ui.pauseBtn.classList.toggle("active", state.mode === "paused");

    ui.placementHint.classList.toggle("hidden", !state.buildType || state.mode !== "playing");

    const nextWaveNum = state.waveIndex + 1;
    const canSend = canTriggerNextWave();
    const earlyBonus = getEarlyWaveBonus();

    ui.waveStatusTag.textContent = state.waveInProgress
      ? "COMBAT"
      : state.waveIndex >= WAVES.length
      ? "COMPLETE"
      : state.autoWave && state.waveCooldown > 0
      ? `NEXT ${Math.ceil(state.waveCooldown)}s`
      : "STANDBY";
    ui.waveStatusTag.classList.toggle("combat", state.waveInProgress);

    ui.sendWaveBtn.disabled = !canSend;
    if (state.waveIndex >= WAVES.length) {
      ui.sendWaveLabel.textContent = state.waveInProgress ? "FINAL WAVE ACTIVE" : "ALL WAVES CLEARED";
      ui.sendWaveBonus.classList.add("hidden");
      ui.waveIntelText.textContent = "Hold the line! Defeat all remaining Dreadnoughts and escorts.";
    } else {
      const nextDef = WAVES[nextWaveNum - 1];
      ui.sendWaveLabel.textContent =
        state.waveIndex === 0
          ? "START WAVE 1"
          : earlyBonus > 0
          ? `SEND WAVE ${nextWaveNum} EARLY`
          : `START WAVE ${nextWaveNum}`;
      if (earlyBonus > 0) {
        ui.sendWaveBonus.textContent = `+${earlyBonus} CR`;
        ui.sendWaveBonus.classList.remove("hidden");
      } else {
        ui.sendWaveBonus.classList.add("hidden");
      }
      ui.waveIntelText.textContent = `Wave ${nextWaveNum} (${nextDef.title}): ${nextDef.intel}`;
    }

    for (const btn of ui.towerBtns) {
      const id = btn.dataset.tower;
      const cost = TOWER_DEFS[id].levels[0].cost;
      btn.classList.toggle("selected", state.buildType === id);
      btn.classList.toggle("unaffordable", state.credits < cost);
    }

    if (state.selectedTower) {
      const t = state.selectedTower;
      const def = TOWER_DEFS[t.type];
      const cur = getTowerStats(t);
      const next = t.level < 2 ? getTowerStats(t, t.level + 1) : null;

      ui.inspectorTitle.textContent = def.name.toUpperCase();
      ui.inspectorLevel.textContent = t.level === 2 ? "LVL 3 MAX" : `LVL ${t.level + 1}`;
      ui.inspectorLevel.classList.remove("hidden");
      ui.inspectorEmpty.classList.add("hidden");
      ui.inspectorActive.classList.remove("hidden");
      ui.inspectorDesc.textContent = def.desc;

      const statRows = [
        { label: "DAMAGE", val: `${cur.damage}`, delta: next ? `+${next.damage - cur.damage}` : "" },
        { label: "FIRE RATE", val: `${cur.rate.toFixed(2)}/s`, delta: next ? `+${(next.rate - cur.rate).toFixed(2)}` : "" },
        { label: "RANGE", val: `${(cur.range / TILE).toFixed(1)}t`, delta: next ? `+${((next.range - cur.range) / TILE).toFixed(1)}` : "" }
      ];
      if (t.type === "mortar") {
        statRows.push({ label: "SPLASH", val: `${cur.splash}px`, delta: next ? `+${next.splash - cur.splash}` : "" });
      } else if (t.type === "cryo") {
        statRows.push({ label: "SLOW", val: `${Math.round(cur.slow * 100)}%`, delta: next ? `+${Math.round((next.slow - cur.slow) * 100)}%` : "" });
      } else if (t.type === "railgun") {
        statRows.push({ label: "SPECIAL", val: "PIERCE", delta: "AP" });
      } else {
        statRows.push({ label: "KILLS", val: `${t.kills}`, delta: "" });
      }

      ui.inspectorStats.innerHTML = statRows
        .map(
          (row) =>
            `<div class="stat-box"><span class="stat-box-label">${row.label}</span><span class="stat-box-val">${row.val}${
              row.delta ? `<span class="stat-delta">${row.delta}</span>` : ""
            }</span></div>`
        )
        .join("");

      ui.priorityBtn.textContent = PRIORITIES[t.priorityIdx];

      if (next) {
        ui.upgradeBtnText.textContent = `UPGRADE TO LVL ${t.level + 2}`;
        ui.upgradeBtnCost.textContent = `${next.cost} CR`;
        ui.upgradeBtn.disabled = state.credits < next.cost;
      } else {
        ui.upgradeBtnText.textContent = "MAX LEVEL";
        ui.upgradeBtnCost.textContent = "MAXED";
        ui.upgradeBtn.disabled = true;
      }

      const refund = Math.floor(t.totalInvested * SELL_REFUND_RATE);
      ui.sellBtnVal.textContent = `+${refund} CR`;
    } else {
      ui.inspectorTitle.textContent = "TACTICAL INSPECTOR";
      ui.inspectorLevel.classList.add("hidden");
      ui.inspectorEmpty.classList.remove("hidden");
      ui.inspectorActive.classList.add("hidden");
    }
  }

  // =========================================================================
  // 3D RAYCASTING & INPUT HANDLING
  // =========================================================================
  function raycastGrid(ev) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    tmpNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    tmpNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(tmpNdc, camera);
    const hit = raycaster.ray.intersectPlane(DECK_PLANE, tmpHit);
    if (!hit) return null;

    const gx = hit.x + COLS / 2;
    const gz = hit.z + ROWS / 2;
    const col = Math.floor(gx);
    const row = Math.floor(gz);
    return {
      x: gx * TILE,
      y: gz * TILE,
      col,
      row,
      inBounds: col >= 0 && col < COLS && row >= 0 && row < ROWS
    };
  }

  function raycastTowerMesh(ev) {
    if (state.towers.length === 0) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    tmpNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    tmpNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(tmpNdc, camera);
    const hits = raycaster.intersectObjects(towersGroup.children, true);
    if (hits.length === 0) return null;
    let obj = hits[0].object;
    while (obj && obj.parent !== towersGroup) {
      obj = obj.parent;
    }
    if (obj && obj.userData && obj.userData.towerId !== undefined) {
      return state.towers.find((t) => t.id === obj.userData.towerId) || null;
    }
    return null;
  }

  function selectBuildType(typeId) {
    sfx.init();
    if (state.mode !== "playing") return;
    if (state.buildType === typeId) {
      state.buildType = null;
    } else {
      state.buildType = typeId;
      state.selectedTower = null;
    }
    refreshHUD();
  }

  canvas.addEventListener("pointermove", (ev) => {
    if (camState.rmbDown) return;
    const pt = raycastGrid(ev);
    state.hoverCell = pt && pt.inBounds ? { col: pt.col, row: pt.row } : null;
  });

  canvas.addEventListener("mouseleave", () => {
    if (!camState.rmbDown) {
      state.hoverCell = null;
    }
  });

  canvas.addEventListener("contextmenu", (ev) => {
    ev.preventDefault();
  });

  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const delta = Math.sign(ev.deltaY) * 1.4;
    camState.targetDist = Math.max(10.5, Math.min(28.0, camState.targetDist + delta));
  }, { passive: false });

  canvas.addEventListener("pointerdown", (ev) => {
    sfx.init();

    // Right-click: either drag to orbit 3D camera OR short-click to cancel placement/selection
    if (ev.button === 2) {
      camState.rmbDown = true;
      camState.rmbDragged = false;
      camState.rmbStartX = ev.clientX;
      camState.rmbStartY = ev.clientY;
      camState.rmbLastX = ev.clientX;
      camState.rmbLastY = ev.clientY;
      return;
    }

    if (ev.button !== 0) return;
    if (state.mode !== "playing") return;

    const pt = raycastGrid(ev);
    state.hoverCell = pt && pt.inBounds ? { col: pt.col, row: pt.row } : null;

    // Check existing tower on clicked tile OR via 3D tower mesh raycast
    let existing = pt && pt.inBounds
      ? state.towers.find((t) => t.col === pt.col && t.row === pt.row)
      : null;
    if (!existing && !state.buildType) {
      existing = raycastTowerMesh(ev);
    }

    if (state.buildType) {
      if (existing) {
        state.buildType = null;
        state.selectedTower = existing;
        refreshHUD();
        return;
      }
      if (!pt || !pt.inBounds) return;
      if (!placeTower(state.buildType, pt.col, pt.row, ev.shiftKey)) {
        if (state.credits < TOWER_DEFS[state.buildType].levels[0].cost) {
          addPopup(pt.x, pt.y, "INSUFFICIENT CREDITS", "#fb7185", 0.8);
        } else {
          addPopup(pt.x, pt.y, "BLOCKED TILE", "#fb7185", 0.8);
        }
      }
    } else {
      state.selectedTower = existing || null;
      state.hoverUpgrade = false;
      refreshHUD();
    }
  });

  window.addEventListener("pointermove", (ev) => {
    if (!camState.rmbDown) return;
    const dx = ev.clientX - camState.rmbLastX;
    const dy = ev.clientY - camState.rmbLastY;
    camState.rmbLastX = ev.clientX;
    camState.rmbLastY = ev.clientY;

    if (!camState.rmbDragged) {
      const dist = Math.hypot(ev.clientX - camState.rmbStartX, ev.clientY - camState.rmbStartY);
      if (dist > 4) camState.rmbDragged = true;
    }

    if (camState.rmbDragged) {
      camState.targetYaw -= dx * 0.0072;
      camState.targetPitch = Math.max(0.48, Math.min(1.38, camState.targetPitch + dy * 0.006));
    }
  });

  window.addEventListener("pointerup", (ev) => {
    if (ev.button === 2 && camState.rmbDown) {
      const wasDrag = camState.rmbDragged;
      camState.rmbDown = false;
      camState.rmbDragged = false;
      if (!wasDrag) {
        if (state.buildType) {
          state.buildType = null;
          refreshHUD();
        } else if (state.selectedTower) {
          state.selectedTower = null;
          refreshHUD();
        }
      }
    }
  });

  // Shop button clicks
  ui.towerBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectBuildType(btn.dataset.tower));
  });

  // Inspector & Top Controls
  ui.sendWaveBtn.addEventListener("click", () => {
    sfx.init();
    launchNextWave(true);
  });

  ui.priorityBtn.addEventListener("click", () => {
    sfx.init();
    cyclePriority();
  });

  ui.upgradeBtn.addEventListener("click", () => {
    sfx.init();
    upgradeSelectedTower();
  });

  ui.upgradeBtn.addEventListener("mouseenter", () => {
    state.hoverUpgrade = true;
  });

  ui.upgradeBtn.addEventListener("mouseleave", () => {
    state.hoverUpgrade = false;
  });

  ui.sellBtn.addEventListener("click", () => {
    sfx.init();
    sellSelectedTower();
  });

  ui.speedBtn.addEventListener("click", () => {
    sfx.init();
    state.speedMult = state.speedMult === 1 ? 2 : 1;
    refreshHUD();
  });

  ui.autoWaveBtn.addEventListener("click", () => {
    sfx.init();
    state.autoWave = !state.autoWave;
    if (state.autoWave && !state.waveInProgress && state.waveIndex > 0 && state.waveIndex < WAVES.length) {
      state.waveCooldown = Math.min(state.waveCooldown || 4.0, 4.0);
    }
    refreshHUD();
  });

  ui.muteBtn.addEventListener("click", () => {
    sfx.init();
    sfx.muted = !sfx.muted;
    refreshHUD();
  });

  ui.pauseBtn.addEventListener("click", () => {
    sfx.init();
    togglePause();
  });

  if (ui.resetCamBtn) {
    ui.resetCamBtn.addEventListener("click", () => {
      sfx.init();
      resetCamera();
    });
  }

  // Start / Pause / End Overlays
  ui.mapOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      sfx.init();
      state.selectedMapId = opt.dataset.map;
      ui.mapOptions.forEach((o) => {
        const sel = o === opt;
        o.classList.toggle("selected", sel);
        o.setAttribute("aria-checked", String(sel));
      });
      buildMapGeometry(state.selectedMapId);
    });
  });

  ui.playBtn.addEventListener("click", () => {
    sfx.init();
    startNewGame(state.selectedMapId);
  });

  ui.resumeBtn.addEventListener("click", () => {
    sfx.init();
    togglePause();
  });

  ui.restartPauseBtn.addEventListener("click", () => {
    sfx.init();
    startNewGame(state.selectedMapId);
  });

  ui.menuPauseBtn.addEventListener("click", () => {
    sfx.init();
    showMenu();
  });

  ui.playAgainBtn.addEventListener("click", () => {
    sfx.init();
    startNewGame(state.selectedMapId);
  });

  ui.switchMapBtn.addEventListener("click", () => {
    sfx.init();
    showMenu();
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (ev) => {
    const key = ev.key.toLowerCase();

    if (key === "q") {
      camState.orbitLeft = true;
      return;
    }
    if (key === "e") {
      camState.orbitRight = true;
      return;
    }

    if (ev.repeat) return;
    sfx.init();

    if (key === "r") {
      resetCamera();
      return;
    }

    if (key === "m") {
      sfx.muted = !sfx.muted;
      refreshHUD();
      return;
    }

    if (state.mode === "menu") {
      if (key === "enter" || key === " ") {
        ev.preventDefault();
        startNewGame(state.selectedMapId);
      }
      return;
    }

    if (key === "p") {
      togglePause();
      return;
    }

    if (key === "escape") {
      if (state.buildType) {
        state.buildType = null;
        refreshHUD();
      } else if (state.selectedTower) {
        state.selectedTower = null;
        refreshHUD();
      } else if (state.mode === "playing" || state.mode === "paused") {
        togglePause();
      }
      return;
    }

    if (state.mode !== "playing") return;

    if (key === "1") selectBuildType("pulse");
    else if (key === "2") selectBuildType("mortar");
    else if (key === "3") selectBuildType("cryo");
    else if (key === "4") selectBuildType("railgun");
    else if (key === "u") upgradeSelectedTower();
    else if (key === "s" || key === "backspace" || key === "delete") sellSelectedTower();
    else if (key === "t") cyclePriority();
    else if (key === "f") {
      state.speedMult = state.speedMult === 1 ? 2 : 1;
      refreshHUD();
    } else if (key === " ") {
      ev.preventDefault();
      launchNextWave(true);
    }
  });

  window.addEventListener("keyup", (ev) => {
    const key = ev.key.toLowerCase();
    if (key === "q") camState.orbitLeft = false;
    else if (key === "e") camState.orbitRight = false;
  });

  window.addEventListener("blur", () => {
    camState.orbitLeft = false;
    camState.orbitRight = false;
    camState.rmbDown = false;
    camState.rmbDragged = false;
  });

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================
  let lastFrameTime = performance.now();
  let hudAccum = 0;

  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    state.realTime += rawDt;

    const steps = state.mode === "playing" ? state.speedMult : 1;
    for (let i = 0; i < steps; i++) {
      updateSimulation(rawDt);
    }

    renderFrame(rawDt);

    hudAccum += rawDt;
    if (hudAccum >= 0.14) {
      hudAccum = 0;
      if (state.mode === "playing") {
        refreshHUD();
      }
    }

    requestAnimationFrame(frame);
  }

  // Initial 3D setup & bootstrap
  buildSpaceBackdrop();
  buildIndicators3D();
  buildMapGeometry(state.selectedMapId);
  ui.startBestVal.textContent = state.bestScore.toLocaleString();
  refreshHUD();
  requestAnimationFrame(frame);
})();
