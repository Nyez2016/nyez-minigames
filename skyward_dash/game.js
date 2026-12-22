(() => {
  "use strict";

  // Polyfill CanvasRenderingContext2D.roundRect for older offline browsers
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = Math.min(Array.isArray(r) ? r[0] : (r || 0), w / 2, h / 2);
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  // =========================================================================
  // CONSTANTS & PHYSICS
  // =========================================================================
  const VIRTUAL_W = 960;
  const VIRTUAL_H = 540;
  const TILE = 30;
  const COLS = 32;
  const ROWS = 18;
  const FIXED_DT = 1 / 60;

  const PHYS = {
    PLAYER_W: 18,
    PLAYER_H: 24,
    MAX_RUN: 250,
    GROUND_ACCEL: 2400,
    GROUND_DECEL: 2800,
    AIR_ACCEL: 1650,
    AIR_DECEL: 900,
    GRAVITY: 1350,
    FALL_GRAVITY: 1750,
    JUMP_CUT_GRAVITY: 2950,
    MAX_FALL: 520,
    JUMP_VEL: -505,
    COYOTE_TIME: 0.105,
    JUMP_BUFFER: 0.11,
    WALL_SLIDE_MAX: 115,
    WALL_COYOTE: 0.09,
    WALL_JUMP_VX: 295,
    WALL_JUMP_VY: -485,
    WALL_LOCK_TIME: 0.105,
    DASH_SPEED: 605,
    DASH_TIME: 0.165,
    DASH_END_VX: 235,
    DASH_END_VY: -215,
    DASH_HITSTOP: 0.032,
    SPRING_VY: -705,
    CRUMBLE_SHAKE: 0.55,
    CRUMBLE_RESPAWN: 2.5,
    CRYSTAL_RESPAWN: 2.5,
    DEATH_RESPAWN: 0.35,
  };

  const STORAGE_KEYS = {
    BEST_TIME: "skyward_dash_best_time_v1",
    STARS: "skyward_dash_stars_v1",
    CLEARED: "skyward_dash_cleared_v1",
    MUTED: "skyward_dash_muted_v1",
  };

  // =========================================================================
  // 10 HANDCRAFTED STAGES (32 cols x 18 rows)
  // Legend:
  //   # = Solid stone     . = Air            P = Player Spawn   G = Goal Portal
  //   * = Golden Star     D = Dash Crystal   S = Yellow Spring  C = Crumble
  //   ^ v < > = Oriented Spikes
  // =========================================================================
  const STAGES = [
    {
      name: "Twilight Foothills",
      tag: "Run, Jump & Dash",
      palette: { top: "#0d1330", mid: "#242454", horizon: "#5d3b66", glow: "#ff8c7a", stone: "#2c3556", trim: "#6fd7ff" },
      hints: [
        { x: 4.5, y: 11.2, text: "A/D or ←/→ Move · Space/Z/W Jump" },
        { x: 18.2, y: 10.6, text: "Shift / X / K : 8-Way Air Dash" },
      ],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#.................*............#",
        "#...........................G..#",
        "#..............................#",
        "#.........................######",
        "#.........................######",
        "#....................###########",
        "#..P.......#####.....###########",
        "########...#####.....###########",
        "########^^^#####^^^^^###########",
        "################################",
      ],
    },
    {
      name: "Whispering Cliffs",
      tag: "Wall-Slide & Wall-Jump",
      palette: { top: "#0d1633", mid: "#213260", horizon: "#55457a", glow: "#ffa089", stone: "#2d3a5c", trim: "#79e3ff" },
      hints: [
        { x: 7.5, y: 12.2, text: "Hold toward walls to Wall-Slide & Kick Up!" },
        { x: 18.2, y: 4.0, text: "Dash across!" },
      ],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#.*............................#",
        "#...........................G..#",
        "#####..........................#",
        "#####....######.....############",
        "#....#...######.....############",
        "#....#...######.....############",
        "#....#...######.....############",
        "#....#...######^^^^^############",
        "#....#...#######################",
        "#........#######################",
        "#........#######################",
        "#..P.....#######################",
        "################################",
        "################################",
        "################################",
      ],
    },
    {
      name: "Crystal Chasm",
      tag: "Dash Refresh Crystals",
      palette: { top: "#09172e", mid: "#15365e", horizon: "#3a5782", glow: "#64e8ff", stone: "#253957", trim: "#58f2ff" },
      hints: [
        { x: 11.0, y: 7.4, text: "Cyan Crystals refresh your Air Dash!" },
      ],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..................*...........#",
        "#..............................#",
        "#..............................#",
        "#...............D.....D.....G..#",
        "#.........D....................#",
        "#..P......................######",
        "######....................######",
        "######....................######",
        "######....................######",
        "######....................######",
        "######^^^^^^^^^^^^^^^^^^^^######",
        "################################",
      ],
    },
    {
      name: "Shattered Bridge",
      tag: "Crumbling Ledges & Springs",
      palette: { top: "#15122e", mid: "#312352", horizon: "#6e3e63", glow: "#ffb469", stone: "#362f52", trim: "#ffd175" },
      hints: [
        { x: 11.0, y: 11.8, text: "Crumbling ledges collapse quickly!" },
        { x: 25.0, y: 11.2, text: "Yellow Springs boost & refresh dash!" },
      ],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#...........................*..#",
        "#..G...........................#",
        "#...........................CC.#",
        "######..CCC...CCC...####.......#",
        "######..............####.......#",
        "#..............................#",
        "#..............................#",
        "#..P.....................S.....#",
        "#####..CCC...CCC...CCC..#####..#",
        "#####...................#####..#",
        "#####^^^^^^^^^^^^^^^^^^^#####^^#",
        "################################",
      ],
    },
    {
      name: "Driftwood Crossing",
      tag: "Moving Platforms",
      palette: { top: "#0c182c", mid: "#1e3759", horizon: "#495d82", glow: "#96e0ff", stone: "#293c58", trim: "#7aefff" },
      hints: [
        { x: 13.0, y: 11.6, text: "Ride Moving Platforms across the chasm" },
      ],
      platforms: [
        { x1: 7, y1: 14, x2: 16, y2: 14, w: 3, speed: 2.3, phase: 0 },
        { x1: 24, y1: 13, x2: 24, y2: 7, w: 3, speed: 2.2, phase: 0.5 },
      ],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#............................G.#",
        "#..............................#",
        "#..........................#####",
        "#..........................#####",
        "#..........................#####",
        "#............*.............#####",
        "#..........................#####",
        "#..........................#####",
        "#..........................#####",
        "#..P................###....#####",
        "######..............###....#####",
        "######..............###....#####",
        "######^^^^^^^^^^^^^^###^^^^#####",
        "################################",
      ],
    },
    {
      name: "Amber Bounce",
      tag: "Springs & Wall Shafts",
      palette: { top: "#1a122e", mid: "#3c2352", horizon: "#82455c", glow: "#ff9e66", stone: "#3b2f52", trim: "#ffbe73" },
      hints: [],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#.......*......................#",
        "#..............................#",
        "#.....#####.................G..#",
        "#.....#####..........D.........#",
        "#..........#....###.......######",
        "#..........#....###.......######",
        "#..........#....###.......######",
        "#..........#....###.......######",
        "#..........#....###.......######",
        "#...............###.......######",
        "#...............###^^^^^^^######",
        "#...............################",
        "#..P........S...################",
        "#####..###.###..################",
        "#####^^###^###^^################",
        "################################",
      ],
    },
    {
      name: "Frostbite Vault",
      tag: "Spike Corridors & Diagonals",
      palette: { top: "#081226", mid: "#152b4f", horizon: "#2e527a", glow: "#7ef6ff", stone: "#223654", trim: "#8ef4ff" },
      hints: [],
      platforms: [],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#............................G.#",
        "#..............................#",
        "#..........................#####",
        "#..............................#",
        "#.................*............#",
        "#..............###......S......#",
        "#.......######.........###.....#",
        "#.......vvvvvv......D..###.....#",
        "#......................###.....#",
        "#......................###.....#",
        "#..P...........CCC.....###.....#",
        "#####...###............###.....#",
        "#####...###............###.....#",
        "#####^^^###^^^^^^^^^^^^###^^^^^#",
        "################################",
      ],
    },
    {
      name: "Clockwork Ridge",
      tag: "Synchronized Platforms",
      palette: { top: "#12102b", mid: "#282257", horizon: "#593e7a", glow: "#c996ff", stone: "#2d2a54", trim: "#b799ff" },
      hints: [],
      platforms: [
        { x1: 6, y1: 15, x2: 13, y2: 15, w: 3, speed: 2.5, phase: 0 },
        { x1: 24, y1: 13, x2: 24, y2: 6, w: 3, speed: 2.4, phase: 0.25 },
      ],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#...G.......................*..#",
        "#..............................#",
        "######...CC....D....###........#",
        "######..............###........#",
        "#...................vvv........#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#....................CC........#",
        "#..P.............CC............#",
        "#####..........................#",
        "#####^^^^^^^^^^^^^^^^^^^^^^^^^^#",
        "################################",
      ],
    },
    {
      name: "Starlight Ascent",
      tag: "High-Altitude Climb",
      palette: { top: "#090c24", mid: "#1a204d", horizon: "#403875", glow: "#96d2ff", stone: "#252b54", trim: "#84d9ff" },
      hints: [],
      platforms: [
        { x1: 9, y1: 10, x2: 17, y2: 10, w: 3, speed: 2.6, phase: 0 },
      ],
      grid: [
        "################################",
        "#..............................#",
        "#..*...........................#",
        "#............................G.#",
        "#..............................#",
        "#....#####....D...CC...D...#####",
        "#....#.....................#####",
        "#....#.....................#####",
        "#....#.....................#####",
        "#....................####......#",
        "######...............####......#",
        "######...............####......#",
        "#..............................#",
        "#............D....S............#",
        "#..P.............###...........#",
        "#####..CCC.......###...........#",
        "#####^^^^^^^^^^^^###^^^^^^^^^^^#",
        "################################",
      ],
    },
    {
      name: "Summit Gauntlet",
      tag: "The Grand Finale",
      palette: { top: "#07091c", mid: "#1b1442", horizon: "#5c275e", glow: "#ff6e8c", stone: "#2b224d", trim: "#ff88a8" },
      hints: [],
      platforms: [
        { x1: 17, y1: 10, x2: 22, y2: 10, w: 3, speed: 2.7, phase: 0 },
      ],
      grid: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..G.........*.................#",
        "#..............................#",
        "######....D........D...###....##",
        "######........CC.........#....##",
        "#........................#....##",
        "#........................#....##",
        "#.............D..........#....##",
        "#.............................##",
        "#..........................#####",
        "#..........................#####",
        "#..........................#####",
        "#..P.......S...............#####",
        "#####..CC..##..............#####",
        "#####^^^^^^##^^^^^^^^^^^^^^#####",
        "################################",
      ],
    },
  ];

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(STORAGE_KEYS.MUTED) === "1";
      this.noiseBuffer = null;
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
        const len = Math.floor(this.ctx.sampleRate * 0.4);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      } catch (_) {
        this.ctx = null;
      }
    }

    setMuted(m) {
      this.muted = !!m;
      try {
        localStorage.setItem(STORAGE_KEYS.MUTED, this.muted ? "1" : "0");
      } catch (_) {}
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) this.playUI();
      return this.muted;
    }

    _tone(type, fStart, fEnd, dur, gainPeak, delay = 0) {
      if (this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, t0);
      if (fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.015);
    }

    _noise(dur, gainPeak, filterType, freqStart, freqEnd, delay = 0) {
      if (this.muted || !this.ctx || !this.noiseBuffer) return;
      const t0 = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      }
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    }

    playJump() {
      this._tone("square", 240, 560, 0.095, 0.09);
      this._tone("triangle", 320, 660, 0.075, 0.06);
    }

    playWallJump() {
      this._tone("square", 350, 740, 0.085, 0.09);
      this._tone("triangle", 520, 920, 0.065, 0.055);
    }

    playDash() {
      this._noise(0.16, 0.16, "bandpass", 1800, 420);
      this._tone("sawtooth", 210, 62, 0.15, 0.11);
    }

    playSpring() {
      this._tone("triangle", 190, 680, 0.14, 0.14);
      this._tone("square", 320, 820, 0.19, 0.075, 0.03);
    }

    playCrystal() {
      this._tone("sine", 880, 1320, 0.16, 0.11, 0);
      this._tone("triangle", 1318.5, 1760, 0.18, 0.085, 0.045);
      this._tone("sine", 1760, 2093, 0.16, 0.06, 0.09);
    }

    playCrumble() {
      this._noise(0.14, 0.1, "lowpass", 650, 160);
      this._tone("square", 140, 65, 0.11, 0.06);
    }

    playStar() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this._tone("square", f, f * 1.01, 0.13, 0.08, i * 0.065);
        this._tone("triangle", f * 2, f * 2, 0.15, 0.05, i * 0.065);
      });
    }

    playDeath() {
      this._noise(0.22, 0.16, "lowpass", 1100, 180);
      this._tone("sawtooth", 260, 48, 0.24, 0.12);
      this._tone("square", 180, 42, 0.2, 0.08, 0.03);
    }

    playStageClear() {
      const arp = [523.25, 659.25, 783.99, 987.77, 1046.5];
      arp.forEach((f, i) => {
        this._tone("triangle", f, f, 0.22, 0.1, i * 0.075);
        this._tone("square", f, f, 0.16, 0.05, i * 0.075);
      });
    }

    playUI() {
      this._tone("triangle", 620, 820, 0.05, 0.06);
    }
  }

  // =========================================================================
  // HELPERS
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function formatTime(sec) {
    const totalMs = Math.max(0, Math.floor(sec * 1000));
    const mins = Math.floor(totalMs / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const cs = Math.floor((totalMs % 1000) / 10);
    return (
      String(mins).padStart(2, "0") +
      ":" +
      String(secs).padStart(2, "0") +
      "." +
      String(cs).padStart(2, "0")
    );
  }

  function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  // =========================================================================
  // STORAGE HELPERS
  // =========================================================================
  function loadBestTime() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BEST_TIME);
      if (!raw) return null;
      const val = parseFloat(raw);
      return Number.isFinite(val) && val > 0 ? val : null;
    } catch (_) {
      return null;
    }
  }

  function saveBestTime(t) {
    try {
      localStorage.setItem(STORAGE_KEYS.BEST_TIME, String(t));
    } catch (_) {}
  }

  function loadIndexSet(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveIndexSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  // =========================================================================
  // MAIN GAME CLASS
  // =========================================================================
  class SkywardDash {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.overlayCanvas = document.getElementById("overlay-canvas");
      this.overlayCtx = this.overlayCanvas.getContext("2d");
      this.renderer3d = new window.SkywardRenderer3D(this.canvas);
      this.sfx = new SoundEngine();

      // Persistent progress
      this.bestTime = loadBestTime();
      this.savedStars = loadIndexSet(STORAGE_KEYS.STARS);
      this.clearedStages = loadIndexSet(STORAGE_KEYS.CLEARED);

      // Run state
      this.mode = "title"; // title | playing | paused | stages | victory
      this.prevModeBeforeStages = "title";
      this.stageIdx = 0;
      this.isFullRun = true;
      this.runTime = 0;
      this.deaths = 0;
      this.runStars = new Set();

      // Timing & camera/FX
      this.time = 0;
      this.accumulator = 0;
      this.lastFrame = performance.now();
      this.hitstop = 0;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.transition = { active: false, phase: "none", alpha: 0, onMid: null };

      // Ambient background elements
      this.bgStars = this._createBgStars();
      this.snowflakes = this._createSnowflakes();
      this.clouds = this._createClouds();

      // Dynamic entities
      this.particles = [];
      this.afterimages = [];
      this.rings = [];
      this.floatingTexts = [];

      // Input state
      this.keys = new Set();
      this.jumpBuffered = 0;
      this.dashBuffered = 0;

      // Stage runtime data
      this.solids = [];
      this.solidGrid = [];
      this.spikes = [];
      this.springs = [];
      this.crumbles = [];
      this.crystals = [];
      this.movers = [];
      this.starEntity = null;
      this.goal = null;
      this.spawn = { x: 60, y: 400 };
      this.player = null;

      // UI refs
      this.ui = {
        hud: document.getElementById("hud"),
        stageNum: document.getElementById("hud-stage-num"),
        stageName: document.getElementById("hud-stage-name"),
        timer: document.getElementById("hud-timer"),
        deaths: document.getElementById("hud-deaths"),
        stars: document.getElementById("hud-stars"),
        dashes: document.getElementById("hud-dashes"),
        bestWrap: document.getElementById("hud-best-wrap"),
        best: document.getElementById("hud-best"),
        btnMute: document.getElementById("btn-mute"),
        btnPauseMute: document.getElementById("btn-pause-mute"),
        screenTitle: document.getElementById("screen-title"),
        screenPause: document.getElementById("screen-pause"),
        screenStages: document.getElementById("screen-stages"),
        screenVictory: document.getElementById("screen-victory"),
        stagesGrid: document.getElementById("stages-grid"),
        pauseStageInfo: document.getElementById("pause-stage-info"),
        titleBestBanner: document.getElementById("title-best-banner"),
        titleBestTime: document.getElementById("title-best-time"),
        titleStarsCount: document.getElementById("title-stars-count"),
        victoryTime: document.getElementById("victory-time"),
        victoryDeaths: document.getElementById("victory-deaths"),
        victoryStars: document.getElementById("victory-stars"),
        victoryNewBest: document.getElementById("victory-new-best"),
        victoryNote: document.getElementById("victory-note"),
        toast: document.getElementById("toast"),
      };
      this.toastTimer = null;

      this._bindEvents();
      this._resize();
      this.loadStage(0, false);
      this._syncUI();
      requestAnimationFrame((ts) => this._loop(ts));
    }

    // -----------------------------------------------------------------------
    // BACKGROUND GENERATORS
    // -----------------------------------------------------------------------
    _createBgStars() {
      const list = [];
      for (let i = 0; i < 95; i++) {
        list.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          r: 0.7 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.5,
        });
      }
      return list;
    }

    _createSnowflakes() {
      const list = [];
      for (let i = 0; i < 65; i++) {
        list.push({
          x: Math.random() * VIRTUAL_W,
          y: Math.random() * VIRTUAL_H,
          r: 1.0 + Math.random() * 2.1,
          vx: -18 - Math.random() * 24,
          vy: 14 + Math.random() * 26,
          wobble: Math.random() * Math.PI * 2,
          sparkle: Math.random() < 0.25,
        });
      }
      return list;
    }

    _createClouds() {
      const list = [];
      for (let i = 0; i < 8; i++) {
        list.push({
          x: Math.random() * 1.4 - 0.2,
          y: 0.14 + Math.random() * 0.42,
          w: 0.15 + Math.random() * 0.18,
          h: 0.035 + Math.random() * 0.03,
          speed: 0.005 + Math.random() * 0.009,
          alpha: 0.06 + Math.random() * 0.08,
        });
      }
      return list;
    }

    // -----------------------------------------------------------------------
    // INPUT & UI EVENTS
    // -----------------------------------------------------------------------
    _bindEvents() {
      window.addEventListener("resize", () => this._resize());

      const unlockAudio = () => this.sfx.init();
      window.addEventListener("pointerdown", unlockAudio, { once: false });
      window.addEventListener("keydown", unlockAudio, { once: false });

      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (
          [
            "Space",
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
          ].includes(code)
        ) {
          e.preventDefault();
        }

        const isNewPress = !this.keys.has(code);
        this.keys.add(code);

        if (!isNewPress) return;

        // Global shortcuts
        if (code === "KeyM") {
          this._toggleMute();
          return;
        }
        if (code === "Escape" || code === "KeyP") {
          if (this.mode === "playing") {
            this.setMode("paused");
          } else if (this.mode === "paused") {
            this.setMode("playing");
          } else if (this.mode === "stages") {
            this.setMode(this.prevModeBeforeStages);
          }
          return;
        }
        if (code === "KeyR" && (this.mode === "playing" || this.mode === "paused")) {
          this.setMode("playing");
          this.restartStage();
          return;
        }
        if (code === "Enter" && this.mode === "title") {
          this.startNewRun(0, true);
          return;
        }

        if (this.mode !== "playing") return;

        // Jump press
        if (
          code === "Space" ||
          code === "KeyZ" ||
          code === "KeyW" ||
          code === "ArrowUp"
        ) {
          this.jumpBuffered = PHYS.JUMP_BUFFER;
        }
        // Dash press
        if (
          code === "ShiftLeft" ||
          code === "ShiftRight" ||
          code === "KeyX" ||
          code === "KeyK"
        ) {
          this.dashBuffered = 0.15;
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        if (this.mode === "playing") {
          this.setMode("paused");
        }
      });

      // Buttons
      document.getElementById("btn-play").addEventListener("click", () => {
        this.sfx.playUI();
        this.startNewRun(0, true);
      });
      document.getElementById("btn-title-stages").addEventListener("click", () => {
        this.sfx.playUI();
        this.openStageSelect("title");
      });
      document.getElementById("btn-stages").addEventListener("click", () => {
        this.sfx.playUI();
        this.openStageSelect(this.mode === "playing" ? "playing" : "paused");
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.sfx.playUI();
        this.restartStage();
      });
      document.getElementById("btn-mute").addEventListener("click", () => this._toggleMute());
      document.getElementById("btn-pause").addEventListener("click", () => {
        this.sfx.playUI();
        this.setMode(this.mode === "paused" ? "playing" : "paused");
      });
      document.getElementById("btn-resume").addEventListener("click", () => {
        this.sfx.playUI();
        this.setMode("playing");
      });
      document.getElementById("btn-pause-restart").addEventListener("click", () => {
        this.sfx.playUI();
        this.setMode("playing");
        this.restartStage();
      });
      document.getElementById("btn-pause-stages").addEventListener("click", () => {
        this.sfx.playUI();
        this.openStageSelect("paused");
      });
      document.getElementById("btn-pause-mute").addEventListener("click", () => this._toggleMute());
      document.getElementById("btn-pause-title").addEventListener("click", () => {
        this.sfx.playUI();
        this.setMode("title");
      });
      document.getElementById("btn-stages-close").addEventListener("click", () => {
        this.sfx.playUI();
        this.setMode(this.prevModeBeforeStages);
      });
      document.getElementById("btn-full-run").addEventListener("click", () => {
        this.sfx.playUI();
        this.startNewRun(0, true);
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.sfx.playUI();
        this.startNewRun(0, true);
      });
      document.getElementById("btn-victory-stages").addEventListener("click", () => {
        this.sfx.playUI();
        this.openStageSelect("victory");
      });
    }

    _toggleMute() {
      const muted = this.sfx.toggleMute();
      this._syncMuteUI();
      this.showToast(muted ? "Audio Muted" : "Audio On");
    }

    _syncMuteUI() {
      const muted = this.sfx.muted;
      this.ui.btnMute.textContent = muted ? "🔇" : "🔊";
      this.ui.btnPauseMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }

    showToast(msg) {
      this.ui.toast.textContent = msg;
      this.ui.toast.classList.remove("hidden");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.ui.toast.classList.add("hidden");
      }, 1700);
    }

    _resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.overlayCanvas.width = Math.max(1, Math.floor(w * dpr));
      this.overlayCanvas.height = Math.max(1, Math.floor(h * dpr));
      this.viewW = w;
      this.viewH = h;
      this.dpr = dpr;
      if (this.renderer3d) {
        this.renderer3d.resize(w, h);
      }
    }

    // -----------------------------------------------------------------------
    // MODE & UI MANAGEMENT
    // -----------------------------------------------------------------------
    setMode(newMode) {
      this.mode = newMode;
      this.keys.clear();
      this.jumpBuffered = 0;
      this.dashBuffered = 0;
      this._syncUI();
    }

    openStageSelect(returnMode) {
      this.prevModeBeforeStages = returnMode;
      this._renderStageSelectGrid();
      this.setMode("stages");
    }

    startNewRun(startIdx, fullRun) {
      this.isFullRun = fullRun;
      this.runTime = 0;
      this.deaths = 0;
      this.runStars = new Set();
      this.loadStage(startIdx, false);
      this.setMode("playing");
    }

    restartStage() {
      this.loadStage(this.stageIdx, true);
      this.showToast("Stage Restarted");
    }

    _syncUI() {
      const stage = STAGES[this.stageIdx];
      this.ui.hud.classList.toggle("hidden", this.mode === "title");
      this.ui.screenTitle.classList.toggle("visible", this.mode === "title");
      this.ui.screenPause.classList.toggle("visible", this.mode === "paused");
      this.ui.screenStages.classList.toggle("visible", this.mode === "stages");
      this.ui.screenVictory.classList.toggle("visible", this.mode === "victory");

      this.ui.stageNum.textContent = `${this.stageIdx + 1}/${STAGES.length}`;
      this.ui.stageName.textContent = stage.name;
      this.ui.pauseStageInfo.textContent = `Stage ${this.stageIdx + 1}/${STAGES.length} · ${stage.name}`;
      this.ui.deaths.textContent = String(this.deaths);
      this.ui.timer.textContent = formatTime(this.runTime);

      const starTotal = this.savedStars.size;
      this.ui.stars.textContent = `${starTotal}/${STAGES.length}`;

      if (this.bestTime !== null) {
        this.ui.bestWrap.classList.remove("hidden");
        this.ui.best.textContent = formatTime(this.bestTime);
      } else {
        this.ui.bestWrap.classList.add("hidden");
      }

      if (this.bestTime !== null || starTotal > 0) {
        this.ui.titleBestBanner.classList.remove("hidden");
        this.ui.titleBestTime.textContent = this.bestTime !== null ? formatTime(this.bestTime) : "--:--.--";
        this.ui.titleStarsCount.textContent = `${starTotal}/${STAGES.length}`;
      } else {
        this.ui.titleBestBanner.classList.add("hidden");
      }

      this._syncMuteUI();
    }

    _renderStageSelectGrid() {
      const grid = this.ui.stagesGrid;
      grid.innerHTML = "";
      STAGES.forEach((st, idx) => {
        const card = document.createElement("button");
        card.className = "stage-card";
        if (idx === this.stageIdx && this.mode !== "title") card.classList.add("active");
        if (this.clearedStages.has(idx)) card.classList.add("cleared");

        const hasStar = this.savedStars.has(idx);
        card.innerHTML = `
          <div class="stage-card-left">
            <span class="stage-badge">${idx + 1}</span>
            <div>
              <div class="stage-card-name">${st.name}</div>
              <div class="stage-card-tag">${st.tag}</div>
            </div>
          </div>
          <span class="stage-card-star ${hasStar ? "collected" : ""}" title="${hasStar ? "Star Collected" : "Star Not Yet Collected"}">${hasStar ? "★" : "☆"}</span>
        `;
        card.addEventListener("click", () => {
          this.sfx.playUI();
          this.startNewRun(idx, idx === 0);
        });
        grid.appendChild(card);
      });
    }

    // -----------------------------------------------------------------------
    // STAGE LOADING
    // -----------------------------------------------------------------------
    loadStage(idx, keepStarIfCollected = false) {
      this.stageIdx = clamp(idx, 0, STAGES.length - 1);
      const def = STAGES[this.stageIdx];

      this.solids = [];
      this.solidGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
      this.spikes = [];
      this.springs = [];
      this.crumbles = [];
      this.crystals = [];
      this.movers = [];
      this.starEntity = null;
      this.goal = null;
      this.particles = [];
      this.afterimages = [];
      this.rings = [];
      this.floatingTexts = [];

      for (let r = 0; r < ROWS; r++) {
        const rowStr = def.grid[r];
        for (let c = 0; c < COLS; c++) {
          const ch = rowStr[c];
          const x = c * TILE;
          const y = r * TILE;

          if (ch === "#") {
            this.solidGrid[r][c] = true;
            this.solids.push({ c, r, x, y, w: TILE, h: TILE });
          } else if (ch === "P") {
            this.spawn = {
              x: x + (TILE - PHYS.PLAYER_W) / 2,
              y: y + TILE - PHYS.PLAYER_H,
            };
          } else if (ch === "G") {
            this.goal = {
              x: x + TILE / 2,
              y: y + TILE / 2,
              r: 17,
            };
          } else if (ch === "*") {
            const alreadyInRun = keepStarIfCollected && this.runStars.has(this.stageIdx);
            this.starEntity = {
              x: x + TILE / 2,
              y: y + TILE / 2,
              r: 12,
              collected: alreadyInRun,
              previouslyOwned: this.savedStars.has(this.stageIdx),
            };
          } else if (ch === "D") {
            this.crystals.push({
              x: x + TILE / 2,
              y: y + TILE / 2,
              r: 12,
              cooldown: 0,
              pulse: Math.random() * Math.PI * 2,
            });
          } else if (ch === "S") {
            this.springs.push({
              x: x + 3,
              y: y + TILE - 12,
              w: TILE - 6,
              h: 12,
              anim: 0,
            });
          } else if (ch === "C") {
            this.crumbles.push({
              c,
              r,
              x,
              y,
              w: TILE,
              h: 16,
              state: "solid", // solid | shaking | broken
              timer: 0,
            });
          } else if (ch === "^" || ch === "v" || ch === "<" || ch === ">") {
            this.spikes.push({ c, r, x, y, dir: ch });
          }
        }
      }

      // Moving platforms
      for (const p of def.platforms) {
        const x1 = p.x1 * TILE;
        const y1 = p.y1 * TILE;
        const x2 = p.x2 * TILE;
        const y2 = p.y2 * TILE;
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const travelTime = Math.max(0.4, dist / (p.speed * TILE));
        this.movers.push({
          x1,
          y1,
          x2,
          y2,
          w: p.w * TILE,
          h: 16,
          x: x1,
          y: y1,
          dx: 0,
          dy: 0,
          t: p.phase || 0,
          period: travelTime * 2,
        });
      }

      this._resetPlayer(false);
      if (this.renderer3d) {
        this.renderer3d.buildStage(this, def, this.stageIdx);
      }
      this._syncUI();
    }

    _resetPlayer(withReformFx) {
      const px = this.spawn.x;
      const py = this.spawn.y;
      this.player = {
        x: px,
        y: py,
        w: PHYS.PLAYER_W,
        h: PHYS.PLAYER_H,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        coyote: 0,
        wallDir: 0, // -1 left wall, 1 right wall
        wallCoyote: 0,
        lastWallDir: 0,
        wallLock: 0,
        dashes: 1,
        dashTimer: 0,
        dashDirX: 0,
        dashDirY: 0,
        dashFlash: 0,
        crystalCancelReady: false,
        dead: false,
        deathTimer: 0,
        scaleX: 1,
        scaleY: 1,
        blinkTimer: 2.5,
        stepTimer: 0,
        ridingMover: null,
        scarf: Array.from({ length: 8 }, (_, idx) => ({
          x: px + PHYS.PLAYER_W / 2 - idx * 4.5,
          y: py + 10 + idx * 0.6,
        })),
      };

      // Restore stage consumables on respawn so player never gets stranded
      for (const c of this.crumbles) {
        c.state = "solid";
        c.timer = 0;
      }
      for (const d of this.crystals) {
        d.cooldown = 0;
      }
      for (const s of this.springs) {
        s.anim = 0;
      }

      if (withReformFx) {
        this._spawnRing(px + PHYS.PLAYER_W / 2, py + PHYS.PLAYER_H / 2, "#ff7a8f", 30, 8, 0.22);
        this.player.scaleX = 0.7;
        this.player.scaleY = 1.35;
      }
    }

    // -----------------------------------------------------------------------
    // FX HELPERS
    // -----------------------------------------------------------------------
    _shake(mag, dur) {
      if (mag >= this.shakeMag || this.shakeTime <= 0) {
        this.shakeMag = mag;
        this.shakeTime = dur;
      }
    }

    _spawnDust(x, y, count, color = "rgba(225,238,255,0.85)", spreadVx = 70, upVy = -45) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * spreadVx * 2,
          vy: upVy * (0.3 + Math.random() * 0.9),
          r: 2 + Math.random() * 2.6,
          life: 0.24 + Math.random() * 0.2,
          maxLife: 0.44,
          color,
          gravity: 120,
        });
      }
    }

    _spawnBurst(x, y, count, color, speedMin, speedMax, life = 0.42, gravity = 220) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.2 + Math.random() * 2.8,
          life: life * (0.75 + Math.random() * 0.4),
          maxLife: life,
          color,
          gravity,
        });
      }
    }

    _spawnRing(x, y, color, rStart, rEnd, dur) {
      this.rings.push({ x, y, color, rStart, rEnd, t: 0, dur });
    }

    _spawnFloatingText(x, y, text, color) {
      this.floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
    }

    // -----------------------------------------------------------------------
    // MAIN LOOP
    // -----------------------------------------------------------------------
    _loop(now) {
      const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;

      this.time += rawDt;
      this._updateAmbient(rawDt);

      if (this.mode === "playing") {
        this.accumulator += rawDt;
        while (this.accumulator >= FIXED_DT) {
          this._fixedUpdate(FIXED_DT);
          this.accumulator -= FIXED_DT;
        }
        this.ui.timer.textContent = formatTime(this.runTime);
        this._syncDashHUD();
      }

      this._render(rawDt);
      requestAnimationFrame((ts) => this._loop(ts));
    }

    _updateAmbient(dt) {
      for (const s of this.snowflakes) {
        s.x += (s.vx + Math.sin(this.time * 1.4 + s.wobble) * 10) * dt;
        s.y += s.vy * dt;
        if (s.x < -10) s.x = VIRTUAL_W + 10;
        if (s.y > VIRTUAL_H + 10) {
          s.y = -10;
          s.x = Math.random() * VIRTUAL_W;
        }
      }
      for (const c of this.clouds) {
        c.x += c.speed * dt;
        if (c.x > 1.25) c.x = -c.w - 0.1;
      }

      // Transition fade
      if (this.transition.active) {
        const speed = 3.8;
        if (this.transition.phase === "in") {
          this.transition.alpha = Math.min(1, this.transition.alpha + dt * speed);
          if (this.transition.alpha >= 1) {
            if (this.transition.onMid) this.transition.onMid();
            this.transition.phase = "out";
          }
        } else if (this.transition.phase === "out") {
          this.transition.alpha = Math.max(0, this.transition.alpha - dt * speed);
          if (this.transition.alpha <= 0) {
            this.transition.active = false;
            this.transition.phase = "none";
          }
        }
      }
    }

    // -----------------------------------------------------------------------
    // FIXED-TIMESTEP SIMULATION
    // -----------------------------------------------------------------------
    _fixedUpdate(dt) {
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }

      if (this.transition.active) {
        this._updateParticles(dt);
        return;
      }

      this.runTime += dt;

      if (this.hitstop > 0) {
        this.hitstop = Math.max(0, this.hitstop - dt);
        this._updateParticles(dt);
        return;
      }

      this._updateMovers(dt);
      this._updateCrumbleAndCrystals(dt);
      this._updatePlayer(dt);
      this._updateParticles(dt);
    }

    _updateMovers(dt) {
      for (const m of this.movers) {
        const prevX = m.x;
        const prevY = m.y;
        m.t = (m.t + dt / m.period) % 1;
        // Smooth cosine ease back and forth
        const s = 0.5 - 0.5 * Math.cos(m.t * Math.PI * 2);
        m.x = lerp(m.x1, m.x2, s);
        m.y = lerp(m.y1, m.y2, s);
        m.dx = m.x - prevX;
        m.dy = m.y - prevY;
      }
    }

    _updateCrumbleAndCrystals(dt) {
      for (const c of this.crumbles) {
        if (c.state === "shaking") {
          c.timer -= dt;
          if (Math.random() < 0.35) {
            this.particles.push({
              x: c.x + Math.random() * c.w,
              y: c.y + c.h,
              vx: (Math.random() - 0.5) * 28,
              vy: 25 + Math.random() * 45,
              r: 1.8 + Math.random() * 1.5,
              life: 0.32,
              maxLife: 0.32,
              color: "#d9b48f",
              gravity: 340,
            });
          }
          if (c.timer <= 0) {
            c.state = "broken";
            c.timer = PHYS.CRUMBLE_RESPAWN;
            this.sfx.playCrumble();
            this._spawnBurst(c.x + c.w / 2, c.y + c.h / 2, 10, "#e3bc8d", 35, 130, 0.45, 420);
            if (this.renderer3d) {
              this.renderer3d.spawnCrumbleDebris(c);
            }
          }
        } else if (c.state === "broken") {
          c.timer -= dt;
          if (c.timer <= 0) {
            c.state = "solid";
            c.timer = 0;
            this._spawnDust(c.x + c.w / 2, c.y + c.h / 2, 5, "rgba(255,220,170,0.65)", 40, -25);
          }
        }
      }

      for (const d of this.crystals) {
        d.pulse += dt * 3.2;
        if (d.cooldown > 0) {
          d.cooldown = Math.max(0, d.cooldown - dt);
          if (d.cooldown === 0) {
            this._spawnRing(d.x, d.y, "#4ef2ff", 4, 22, 0.25);
          }
        }
      }

      for (const s of this.springs) {
        if (s.anim > 0) {
          s.anim = Math.max(0, s.anim - dt * 4.5);
        }
      }
    }

    _inputAxisX() {
      const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
      const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
      return (right ? 1 : 0) - (left ? 1 : 0);
    }

    _inputAxisY() {
      const up = this.keys.has("KeyW") || this.keys.has("ArrowUp");
      const down = this.keys.has("KeyS") || this.keys.has("ArrowDown");
      return (down ? 1 : 0) - (up ? 1 : 0);
    }

    _isJumpHeld() {
      return (
        this.keys.has("Space") ||
        this.keys.has("KeyZ") ||
        this.keys.has("KeyW") ||
        this.keys.has("ArrowUp")
      );
    }

    // Collect all currently solid collision rectangles (stones + intact crumbles + movers)
    _getColliders() {
      const list = [];
      for (const s of this.solids) list.push(s);
      for (const c of this.crumbles) {
        if (c.state !== "broken") list.push(c);
      }
      for (const m of this.movers) list.push(m);
      return list;
    }

    _isSolidAtRect(x, y, w, h) {
      for (const s of this.solids) {
        if (aabbOverlap(x, y, w, h, s.x, s.y, s.w, s.h)) return true;
      }
      for (const c of this.crumbles) {
        if (c.state !== "broken" && aabbOverlap(x, y, w, h, c.x, c.y, c.w, c.h)) return true;
      }
      for (const m of this.movers) {
        if (aabbOverlap(x, y, w, h, m.x, m.y, m.w, m.h)) return true;
      }
      return false;
    }

    _updatePlayer(dt) {
      const p = this.player;

      if (p.dead) {
        p.deathTimer -= dt;
        if (p.deathTimer <= 0) {
          this._resetPlayer(true);
        }
        return;
      }

      // Timers
      if (this.jumpBuffered > 0) this.jumpBuffered = Math.max(0, this.jumpBuffered - dt);
      if (this.dashBuffered > 0) this.dashBuffered = Math.max(0, this.dashBuffered - dt);
      if (p.wallLock > 0) p.wallLock = Math.max(0, p.wallLock - dt);
      if (p.dashFlash > 0) p.dashFlash = Math.max(0, p.dashFlash - dt);

      // Carry player with moving platform if riding
      if (p.onGround && p.ridingMover) {
        this._movePlayerX(p.ridingMover.dx);
        this._movePlayerY(p.ridingMover.dy);
      }

      const ix = this._inputAxisX();
      const iy = this._inputAxisY();
      if (ix !== 0 && p.wallLock <= 0 && p.dashTimer <= 0) {
        p.facing = ix;
      }

      // Check dash trigger (can also chain immediately after touching a crystal mid-dash)
      if (this.dashBuffered > 0 && p.dashes > 0 && (p.dashTimer <= 0 || p.crystalCancelReady)) {
        this._startDash(ix, iy);
        this.dashBuffered = 0;
      }

      // Dash movement vs normal movement
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.vx = p.dashDirX * PHYS.DASH_SPEED;
        p.vy = p.dashDirY * PHYS.DASH_SPEED;

        // Spawn afterimage trail
        if (Math.floor((p.dashTimer * 1000) / 24) !== Math.floor(((p.dashTimer + dt) * 1000) / 24)) {
          this.afterimages.push({
            x: p.x,
            y: p.y,
            w: p.w,
            h: p.h,
            facing: p.facing,
            scaleX: p.scaleX,
            scaleY: p.scaleY,
            alpha: 0.65,
            color: "#4ef2ff",
          });
        }

        if (p.dashTimer <= 0) {
          p.crystalCancelReady = false;
          p.vx = p.dashDirX * PHYS.DASH_END_VX;
          p.vy = p.dashDirY < 0 ? p.dashDirY * Math.abs(PHYS.DASH_END_VY) : p.dashDirY * 140;
        }
      } else {
        // Horizontal accel/decel
        const accel = p.onGround ? PHYS.GROUND_ACCEL : PHYS.AIR_ACCEL;
        const decel = p.onGround ? PHYS.GROUND_DECEL : PHYS.AIR_DECEL;

        if (p.wallLock <= 0) {
          if (ix !== 0) {
            const target = ix * PHYS.MAX_RUN;
            if (Math.sign(p.vx) === ix && Math.abs(p.vx) > PHYS.MAX_RUN) {
              // Preserve slight momentum smoothly
              p.vx = lerp(p.vx, target, Math.min(1, dt * 6));
            } else {
              const step = accel * dt;
              if (p.vx < target) p.vx = Math.min(target, p.vx + step);
              else if (p.vx > target) p.vx = Math.max(target, p.vx - step);
            }
          } else {
            const step = decel * dt;
            if (Math.abs(p.vx) <= step) p.vx = 0;
            else p.vx -= Math.sign(p.vx) * step;
          }
        }

        // Gravity (variable jump height + fast fall)
        let g = PHYS.GRAVITY;
        if (p.vy > 0) {
          g = PHYS.FALL_GRAVITY;
        } else if (p.vy < 0 && !this._isJumpHeld()) {
          g = PHYS.JUMP_CUT_GRAVITY;
        }
        p.vy = Math.min(PHYS.MAX_FALL, p.vy + g * dt);

        // Wall-slide friction
        if (!p.onGround && p.wallDir !== 0 && p.vy > 0 && (ix === p.wallDir || ix === 0)) {
          if (p.vy > PHYS.WALL_SLIDE_MAX) {
            p.vy = PHYS.WALL_SLIDE_MAX;
          }
          if (Math.random() < 0.25) {
            const wx = p.wallDir > 0 ? p.x + p.w : p.x;
            this.particles.push({
              x: wx,
              y: p.y + 6 + Math.random() * 12,
              vx: -p.wallDir * (12 + Math.random() * 18),
              vy: -10 - Math.random() * 20,
              r: 1.8,
              life: 0.22,
              maxLife: 0.22,
              color: "rgba(210,235,255,0.7)",
              gravity: 30,
            });
          }
        }

        // Jump & Wall-Jump
        if (this.jumpBuffered > 0) {
          if (p.coyote > 0) {
            // Ground / Coyote Jump
            p.vy = PHYS.JUMP_VEL;
            if (p.ridingMover) {
              p.vx += clamp(p.ridingMover.dx / dt * 0.35, -90, 90);
            }
            p.onGround = false;
            p.coyote = 0;
            p.ridingMover = null;
            this.jumpBuffered = 0;
            p.scaleX = 0.74;
            p.scaleY = 1.3;
            this.sfx.playJump();
            this._spawnDust(p.x + p.w / 2, p.y + p.h, 7, "rgba(235,244,255,0.85)", 75, -40);
            if (this.renderer3d && this.renderer3d.onSnowPuff) {
              this.renderer3d.onSnowPuff(p.x + p.w / 2, p.y + p.h, 6, 0.85);
            }
          } else if (p.wallCoyote > 0 && p.lastWallDir !== 0) {
            // Wall Jump
            p.vx = -p.lastWallDir * PHYS.WALL_JUMP_VX;
            p.vy = PHYS.WALL_JUMP_VY;
            p.facing = -p.lastWallDir;
            p.wallLock = PHYS.WALL_LOCK_TIME;
            p.wallCoyote = 0;
            this.jumpBuffered = 0;
            p.scaleX = 0.76;
            p.scaleY = 1.28;
            this.sfx.playWallJump();
            const wx = p.lastWallDir > 0 ? p.x + p.w : p.x;
            this._spawnDust(wx, p.y + p.h * 0.6, 8, "rgba(170,240,255,0.9)", 65, -55);
            if (this.renderer3d && this.renderer3d.onSnowPuff) {
              this.renderer3d.onSnowPuff(wx, p.y + p.h * 0.6, 6, 0.9);
            }
          }
        }
      }

      // Integrate position with collision
      const wasOnGround = p.onGround;
      const preVy = p.vy;

      this._movePlayerX(p.vx * dt);
      this._movePlayerY(p.vy * dt);

      // Update ground & wall contacts
      this._updateContacts(dt, wasOnGround, preVy);

      // Interactive objects
      this._checkSprings();
      this._checkCrystals();
      this._checkStar();
      this._checkGoal();
      this._checkHazards();

      // Visual polish: squash/stretch recovery, run footsteps, blink, scarf
      p.scaleX = lerp(p.scaleX, 1, Math.min(1, dt * 14));
      p.scaleY = lerp(p.scaleY, 1, Math.min(1, dt * 14));

      if (p.onGround && Math.abs(p.vx) > 90) {
        p.stepTimer -= dt;
        if (p.stepTimer <= 0) {
          p.stepTimer = 0.16;
          this._spawnDust(p.x + p.w / 2, p.y + p.h, 2, "rgba(210,228,255,0.55)", 25, -18);
        }
      }

      p.blinkTimer -= dt;
      if (p.blinkTimer <= -0.11) {
        p.blinkTimer = 2.4 + Math.random() * 2.8;
      }

      this._updateScarf(dt);
    }

    _startDash(ix, iy) {
      const p = this.player;
      let dx = ix;
      let dy = iy;
      if (dx === 0 && dy === 0) {
        dx = p.facing;
        dy = 0;
      }
      const len = Math.hypot(dx, dy) || 1;
      p.dashDirX = dx / len;
      p.dashDirY = dy / len;
      if (dx !== 0) p.facing = Math.sign(dx);

      p.dashes -= 1;
      p.dashTimer = PHYS.DASH_TIME;
      p.crystalCancelReady = false;
      p.onGround = false;
      p.coyote = 0;
      p.ridingMover = null;
      p.wallLock = 0;

      // Squash along dash axis
      if (Math.abs(p.dashDirX) > Math.abs(p.dashDirY)) {
        p.scaleX = 1.38;
        p.scaleY = 0.72;
      } else {
        p.scaleX = 0.72;
        p.scaleY = 1.38;
      }

      this.hitstop = PHYS.DASH_HITSTOP;
      this._shake(4.5, 0.11);
      this.sfx.playDash();

      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      this._spawnRing(cx, cy, "#4ef2ff", 6, 44, 0.24);
      this._spawnBurst(cx, cy, 12, "#8ef7ff", 70, 210, 0.3, 40);
      if (this.renderer3d && this.renderer3d.onDashBurst) {
        this.renderer3d.onDashBurst(cx, cy, p.dashDirX, p.dashDirY, p.dashes >= 1);
      }
    }

    _movePlayerX(dx) {
      const p = this.player;
      if (dx === 0) return;
      p.x += dx;
      const colliders = this._getColliders();
      for (const c of colliders) {
        if (aabbOverlap(p.x, p.y, p.w, p.h, c.x, c.y, c.w, c.h)) {
          if (dx > 0) {
            p.x = c.x - p.w;
          } else {
            p.x = c.x + c.w;
          }
          p.vx = 0;
        }
      }
    }

    _movePlayerY(dy) {
      const p = this.player;
      if (dy === 0) return;
      p.y += dy;
      const colliders = this._getColliders();
      for (const c of colliders) {
        if (aabbOverlap(p.x, p.y, p.w, p.h, c.x, c.y, c.w, c.h)) {
          if (dy > 0) {
            p.y = c.y - p.h;
            p.vy = 0;
          } else {
            // Celeste-style upward corner correction (nudge up to 5px around ceiling corners)
            let nudged = false;
            for (let offset = 1; offset <= 5; offset++) {
              if (!this._isSolidAtRect(p.x - offset, p.y, p.w, p.h)) {
                p.x -= offset;
                nudged = true;
                break;
              }
              if (!this._isSolidAtRect(p.x + offset, p.y, p.w, p.h)) {
                p.x += offset;
                nudged = true;
                break;
              }
            }
            if (!nudged) {
              p.y = c.y + c.h;
              p.vy = 0;
            }
          }
        }
      }
    }

    _updateContacts(dt, wasOnGround, preVy) {
      const p = this.player;
      p.onGround = false;
      p.ridingMover = null;

      // Ground check (1px below feet)
      if (p.vy >= 0) {
        for (const s of this.solids) {
          if (aabbOverlap(p.x, p.y + p.h, p.w, 1.5, s.x, s.y, s.w, s.h)) {
            p.onGround = true;
            break;
          }
        }
        for (const c of this.crumbles) {
          if (c.state !== "broken" && aabbOverlap(p.x, p.y + p.h, p.w, 1.5, c.x, c.y, c.w, c.h)) {
            p.onGround = true;
            if (c.state === "solid") {
              this._triggerCrumbleGroup(c);
            }
          }
        }
        for (const m of this.movers) {
          if (aabbOverlap(p.x, p.y + p.h, p.w, 2.5, m.x, m.y, m.w, m.h) && p.y + p.h <= m.y + 6) {
            p.onGround = true;
            p.ridingMover = m;
          }
        }
      }

      if (p.onGround) {
        p.coyote = PHYS.COYOTE_TIME;
        if (p.dashTimer <= 0) {
          if (p.dashes < 1) {
            p.dashes = 1;
            p.dashFlash = 0.14;
          } else if (p.dashes > 1) {
            p.dashes = 1;
          }
        }
        if (!wasOnGround && preVy > 110) {
          p.scaleX = 1.28;
          p.scaleY = 0.74;
          this._spawnDust(p.x + p.w / 2, p.y + p.h, 7, "rgba(225,240,255,0.8)", 85, -35);
          if (this.renderer3d && this.renderer3d.onSnowPuff) {
            this.renderer3d.onSnowPuff(p.x + p.w / 2, p.y + p.h, 9, Math.min(1.4, preVy / 280));
          }
        }
      } else {
        p.coyote = Math.max(0, p.coyote - dt);
      }

      // Wall check (only against solid stones so crumbling lips don't snag weird wall-slides)
      let wall = 0;
      for (const s of this.solids) {
        if (aabbOverlap(p.x + p.w, p.y + 3, 2, p.h - 6, s.x, s.y, s.w, s.h)) {
          wall = 1;
          break;
        }
        if (aabbOverlap(p.x - 2, p.y + 3, 2, p.h - 6, s.x, s.y, s.w, s.h)) {
          wall = -1;
          break;
        }
      }
      p.wallDir = wall;
      if (wall !== 0 && !p.onGround) {
        p.wallCoyote = PHYS.WALL_COYOTE;
        p.lastWallDir = wall;
      } else {
        p.wallCoyote = Math.max(0, p.wallCoyote - dt);
      }
    }

    _triggerCrumbleGroup(startTile) {
      // Trigger contiguous horizontal crumbling tiles together so bridges feel cohesive
      const queue = [startTile];
      const visited = new Set([startTile]);
      while (queue.length > 0) {
        const cur = queue.pop();
        if (cur.state === "solid") {
          cur.state = "shaking";
          cur.timer = PHYS.CRUMBLE_SHAKE;
        }
        for (const other of this.crumbles) {
          if (
            !visited.has(other) &&
            other.state === "solid" &&
            other.r === cur.r &&
            Math.abs(other.c - cur.c) === 1
          ) {
            visited.add(other);
            queue.push(other);
          }
        }
      }
    }

    _checkSprings() {
      const p = this.player;
      for (const s of this.springs) {
        if (aabbOverlap(p.x, p.y, p.w, p.h, s.x, s.y - 2, s.w, s.h + 2) && p.vy >= -120) {
          p.vy = PHYS.SPRING_VY;
          p.dashTimer = 0;
          p.dashes = 1;
          p.dashFlash = 0.16;
          p.onGround = false;
          p.coyote = 0;
          p.scaleX = 0.7;
          p.scaleY = 1.38;
          s.anim = 1;
          this.sfx.playSpring();
          this._shake(3, 0.08);
          this._spawnBurst(s.x + s.w / 2, s.y, 12, "#ffd454", 60, 190, 0.36, 260);
          break;
        }
      }
    }

    _checkCrystals() {
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;
      for (const d of this.crystals) {
        if (d.cooldown > 0) continue;
        const dist = Math.hypot(pcx - d.x, pcy - d.y);
        if (dist < d.r + 18) {
          const prevDashes = p.dashes;
          const midDash = p.dashTimer > 0;
          // Always shatter & energize the player:
          // - If dash was spent (0), restore to 1 (and allow immediate chain-dash if mid-dash)
          // - If player already had 1 dash, grant a bonus 2nd midair dash charge!
          if (midDash) {
            p.dashes = Math.max(1, Math.min(2, p.dashes + 1));
            p.crystalCancelReady = true;
          } else {
            p.dashes = Math.min(2, p.dashes + 1);
            // Gentle upward air-hop buoyancy when jumping/falling into a crystal
            if (p.vy > -195) {
              p.vy = -195;
            }
          }

          p.dashFlash = 0.24;
          p.scaleX = 0.78;
          p.scaleY = 1.24;
          d.cooldown = PHYS.CRYSTAL_RESPAWN;
          this.hitstop = 0.028;
          this.sfx.playCrystal();
          this._spawnRing(d.x, d.y, "#4ef2ff", 5, 42, 0.28);
          this._spawnBurst(d.x, d.y, 16, "#6ef7ff", 65, 195, 0.4, 80);
          if (this.renderer3d && this.renderer3d.onCrystalShatter) {
            this.renderer3d.onCrystalShatter(d.x, d.y, p.dashes >= 2);
          }
          const label = p.dashes >= 2 && prevDashes >= 1 ? "2× DASH!" : "DASH READY!";
          this._spawnFloatingText(d.x, d.y - 16, label, "#7ef7ff");
        }
      }
    }

    _syncDashHUD() {
      if (!this.ui.dashes || !this.player) return;
      const n = this.player.dashes;
      if (n >= 2) {
        this.ui.dashes.textContent = "◆◆";
        this.ui.dashes.className = "dash-pips mono boosted";
      } else if (n === 1) {
        this.ui.dashes.textContent = "◆";
        this.ui.dashes.className = "dash-pips mono";
      } else {
        this.ui.dashes.textContent = "◇";
        this.ui.dashes.className = "dash-pips mono empty";
      }
    }

    _checkStar() {
      const st = this.starEntity;
      if (!st || st.collected) return;
      const p = this.player;
      const dist = Math.hypot(p.x + p.w / 2 - st.x, p.y + p.h / 2 - st.y);
      if (dist < st.r + 14) {
        st.collected = true;
        this.runStars.add(this.stageIdx);
        this.savedStars.add(this.stageIdx);
        saveIndexSet(STORAGE_KEYS.STARS, this.savedStars);
        this.sfx.playStar();
        this._spawnRing(st.x, st.y, "#ffd454", 6, 48, 0.35);
        this._spawnBurst(st.x, st.y, 20, "#ffe066", 70, 220, 0.55, 120);
        this._spawnFloatingText(st.x, st.y - 12, "★ STAR!", "#ffe066");
        this._syncUI();
      }
    }

    _checkGoal() {
      if (!this.goal || this.transition.active) return;
      const p = this.player;
      const dist = Math.hypot(p.x + p.w / 2 - this.goal.x, p.y + p.h / 2 - this.goal.y);
      if (dist < this.goal.r + 12) {
        this._completeStage();
      }
    }

    _checkHazards() {
      const p = this.player;
      // Out of bounds bottom
      if (p.y > VIRTUAL_H + 30) {
        this._killPlayer();
        return;
      }

      // Slightly forgiving inner hitbox for spikes
      const hx = p.x + 3;
      const hy = p.y + 3;
      const hw = p.w - 6;
      const hh = p.h - 6;

      for (const sp of this.spikes) {
        let sx = sp.x + 4;
        let sy = sp.y + 4;
        let sw = TILE - 8;
        let sh = TILE - 8;
        if (sp.dir === "^") {
          sy = sp.y + 14;
          sh = TILE - 14;
        } else if (sp.dir === "v") {
          sy = sp.y;
          sh = TILE - 14;
        } else if (sp.dir === "<") {
          sx = sp.x + 14;
          sw = TILE - 14;
        } else if (sp.dir === ">") {
          sx = sp.x;
          sw = TILE - 14;
        }
        if (aabbOverlap(hx, hy, hw, hh, sx, sy, sw, sh)) {
          this._killPlayer();
          return;
        }
      }
    }

    _killPlayer() {
      const p = this.player;
      if (p.dead) return;
      p.dead = true;
      p.deathTimer = PHYS.DEATH_RESPAWN;
      this.deaths += 1;
      this.ui.deaths.textContent = String(this.deaths);

      this.sfx.playDeath();
      this._shake(7.5, 0.22);

      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      // Iconic Celeste-style radial shatter orbs
      this._spawnRing(cx, cy, "#ff5d73", 4, 52, 0.28);
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16;
        const spd = 155 + (i % 2) * 55;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 4.5,
          life: 0.34,
          maxLife: 0.34,
          color: i % 2 === 0 ? "#ff5d73" : "#ffd6e0",
          gravity: 0,
        });
      }
    }

    _completeStage() {
      this.clearedStages.add(this.stageIdx);
      saveIndexSet(STORAGE_KEYS.CLEARED, this.clearedStages);

      this.sfx.playStageClear();
      this._spawnRing(this.goal.x, this.goal.y, "#a77dff", 8, 72, 0.4);
      this._spawnBurst(this.goal.x, this.goal.y, 26, "#4ef2ff", 80, 260, 0.6, 80);

      const isFinal = this.stageIdx >= STAGES.length - 1;
      this.transition = {
        active: true,
        phase: "in",
        alpha: 0,
        onMid: () => {
          if (isFinal) {
            this._triggerVictory();
          } else {
            this.loadStage(this.stageIdx + 1, false);
          }
        },
      };
    }

    _triggerVictory() {
      let isNewBest = false;
      if (this.isFullRun) {
        if (this.bestTime === null || this.runTime < this.bestTime) {
          this.bestTime = this.runTime;
          saveBestTime(this.bestTime);
          isNewBest = true;
        }
      }

      this.ui.victoryTime.textContent = formatTime(this.runTime);
      this.ui.victoryDeaths.textContent = String(this.deaths);
      this.ui.victoryStars.textContent = `${this.savedStars.size}/${STAGES.length}`;
      this.ui.victoryNewBest.classList.toggle("hidden", !isNewBest);

      if (this.isFullRun) {
        this.ui.victoryNote.textContent = isNewBest
          ? "Incredible climb! Your full-run speedrun record has been saved."
          : `Best full-run record: ${formatTime(this.bestTime)}. Can you shave off a few more seconds?`;
      } else {
        this.ui.victoryNote.textContent =
          "Practice clear complete! Start from Stage 1 to record an official Best Speedrun Time.";
      }

      this.setMode("victory");
    }

    _updateScarf(dt) {
      const p = this.player;
      const anchorX = p.x + p.w / 2 - p.facing * 3.5;
      const anchorY = p.y + 10.5;
      p.scarf[0].x = anchorX;
      p.scarf[0].y = anchorY;

      const windX = -p.facing * 5.2 - p.vx * 0.011;
      for (let i = 1; i < p.scarf.length; i++) {
        const prev = p.scarf[i - 1];
        const cur = p.scarf[i];
        const flutterAmp = 1.15 + i * 0.44;
        const targetX = prev.x + windX * (0.92 + i * 0.025);
        const targetY =
          prev.y +
          0.5 +
          Math.sin(this.time * 13.5 - i * 0.85) * flutterAmp -
          p.vy * 0.0065;
        const follow = Math.min(1, dt * Math.max(11, 24 - i * 1.15));
        cur.x = lerp(cur.x, targetX, follow);
        cur.y = lerp(cur.y, targetY, follow);
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const a = this.afterimages[i];
        a.alpha -= dt * 3.1;
        if (a.alpha <= 0) this.afterimages.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.t += dt;
        if (r.t >= r.dur) this.rings.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 36 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    // -----------------------------------------------------------------------
    // RENDERING (3D Three.js Diorama + Crisp 2D Projected Overlay)
    // -----------------------------------------------------------------------
    _render(rawDt = FIXED_DT) {
      // 1. Render 3D world via Three.js renderer
      if (this.renderer3d) {
        this.renderer3d.render(this, rawDt);
      }

      // 2. Render lightweight 2D overlay (stage hints, floating texts, stage transition fade)
      const ctx = this.overlayCtx;
      if (!ctx) return;
      const w = this.viewW;
      const h = this.viewH;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (this.mode === "playing" || this.mode === "paused") {
        this._drawHintsOverlay(ctx);
        this._drawFloatingTextsOverlay(ctx);
      }

      // Stage transition dark fade
      if (this.transition.active && this.transition.alpha > 0) {
        ctx.fillStyle = `rgba(8, 10, 24, ${this.transition.alpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();
    }

    _drawHintsOverlay(ctx) {
      const hints = STAGES[this.stageIdx].hints || [];
      if (hints.length === 0 || !this.renderer3d) return;

      const scale = clamp(Math.min(this.viewW / VIRTUAL_W, this.viewH / VIRTUAL_H), 0.72, 1.35);
      const fontSize = Math.round(13 * scale);

      ctx.save();
      ctx.font = `700 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const hint of hints) {
        const py = hint.y * TILE + Math.sin(this.time * 2.2) * 2.5;
        const pt = this.renderer3d.projectPixelToScreen(hint.x * TILE, py, 0.9);
        const metrics = ctx.measureText(hint.text);
        const padX = 11 * scale;
        const bw = metrics.width + padX * 2;
        const bh = 26 * scale;

        ctx.fillStyle = "rgba(10, 14, 34, 0.72)";
        ctx.strokeStyle = "rgba(126, 224, 255, 0.38)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pt.x - bw / 2, pt.y - bh / 2, bw, bh, bh / 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e6f2ff";
        ctx.fillText(hint.text, pt.x, pt.y + 0.5);
      }
      ctx.restore();
    }

    _drawFloatingTextsOverlay(ctx) {
      if (this.floatingTexts.length === 0 || !this.renderer3d) return;

      const scale = clamp(Math.min(this.viewW / VIRTUAL_W, this.viewH / VIRTUAL_H), 0.75, 1.4);
      const fontSize = Math.round(15 * scale);

      ctx.save();
      ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const ft of this.floatingTexts) {
        const a = clamp(ft.life / ft.maxLife, 0, 1);
        const pt = this.renderer3d.projectPixelToScreen(ft.x, ft.y, 1.05);
        ctx.globalAlpha = a;
        ctx.fillStyle = ft.color;
        ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, pt.x, pt.y);
      }
      ctx.restore();
    }
  }

  // Boot game
  window.addEventListener("DOMContentLoaded", () => {
    window.__skywardDash = new SkywardDash();
  });
})();
