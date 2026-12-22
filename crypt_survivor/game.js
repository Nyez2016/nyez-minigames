(() => {
  'use strict';

  // =========================================================================
  // CONSTANTS & DEFINITIONS
  // =========================================================================
  const STORAGE_KEY = 'crypt_survivor_records_v1';
  const MAX_WEAPON_LEVEL = 5;
  const MAX_PASSIVE_LEVEL = 5;
  const MAX_ENEMIES = 165;
  const MAX_PARTICLES = 240;
  const MAX_FLOATING_TEXTS = 85;
  const BOSS_INTERVAL = 60; // seconds between Boss Necromancer spawns

  const WEAPONS = {
    arcane: {
      id: 'arcane',
      name: 'Arcane Bolt',
      icon: '✦',
      color: '#b47cff',
      maxLevel: MAX_WEAPON_LEVEL,
      type: 'weapon',
      descriptions: [
        'Fires homing eldritch bolts at the nearest foe.',
        '+1 Bolt, +25% Damage, faster cast cadence.',
        'Bolts pierce +1 enemy and strike harder.',
        '+1 Bolt (3 total), faster velocity & shorter cooldown.',
        'Arcane Mastery: 4 rapid piercing bolts with high damage.'
      ]
    },
    blades: {
      id: 'blades',
      name: 'Orbiting Blades',
      icon: '⚔',
      color: '#7ce8ff',
      maxLevel: MAX_WEAPON_LEVEL,
      type: 'weapon',
      descriptions: [
        'Summons 2 spectral blades orbiting around you.',
        '+1 Blade (3 total), wider orbit & +25% damage.',
        'Faster spin speed & sharper crescent strikes.',
        '+1 Blade (4 total) with knockback and heavier damage.',
        'Whirling Fortress: 5 rapid blades carving through hordes.'
      ]
    },
    lightning: {
      id: 'lightning',
      name: 'Chain Lightning',
      icon: '⚡',
      color: '#ffe066',
      maxLevel: MAX_WEAPON_LEVEL,
      type: 'weapon',
      descriptions: [
        'Calls down lightning arcing across 3 nearby enemies.',
        '+2 Chain jumps & +30% shock damage.',
        'Shorter storm cooldown & wider jump radius.',
        '+2 Chain jumps (7 total) & crackling high voltage.',
        'Tempest Wrath: rapid arcs chaining through 9 enemies.'
      ]
    },
    firenova: {
      id: 'firenova',
      name: 'Fire Nova',
      icon: '🔥',
      color: '#ff6f3c',
      maxLevel: MAX_WEAPON_LEVEL,
      type: 'weapon',
      descriptions: [
        'Unleashes an expanding ring of hellfire around you.',
        'Larger blast radius & stronger searing flame.',
        'Faster eruption interval & heavier knockback.',
        'Massive ring radius with devastating burn damage.',
        'Cataclysm Ring: rapid colossal infernos.'
      ]
    },
    frost: {
      id: 'frost',
      name: 'Frost Shards',
      icon: '❄',
      color: '#74d7ff',
      maxLevel: MAX_WEAPON_LEVEL,
      type: 'weapon',
      descriptions: [
        'Launches 2 piercing ice shards that chill & slow foes.',
        '+1 Shard (3 total), deeper chill & extra pierce.',
        'Faster volley & sharper frost damage.',
        '+2 Shards (5 fan volley) with heavy slow duration.',
        'Glacial Barrage: 6 piercing shards freezing the horde.'
      ]
    }
  };

  const PASSIVES = {
    speed: {
      id: 'speed',
      name: 'Shadow Boots',
      icon: '🥾',
      color: '#63e6be',
      maxLevel: MAX_PASSIVE_LEVEL,
      type: 'passive',
      desc: '+12% Move Speed and quicker Dash recharge.'
    },
    vitality: {
      id: 'vitality',
      name: 'Vitality Heart',
      icon: '♥',
      color: '#ff5c72',
      maxLevel: MAX_PASSIVE_LEVEL,
      type: 'passive',
      desc: '+25 Max HP and immediately restores 35 HP.'
    },
    magnet: {
      id: 'magnet',
      name: 'Soul Magnet',
      icon: '🧲',
      color: '#66d9ff',
      maxLevel: MAX_PASSIVE_LEVEL,
      type: 'passive',
      desc: '+45% XP Gem & Pickup attraction radius.'
    },
    haste: {
      id: 'haste',
      name: 'Haste Sigil',
      icon: '⌛',
      color: '#ffd43b',
      maxLevel: MAX_PASSIVE_LEVEL,
      type: 'passive',
      desc: '+14% Attack Speed for all weapons.'
    },
    might: {
      id: 'might',
      name: 'Crimson Might',
      icon: '🩸',
      color: '#ff6b6b',
      maxLevel: MAX_PASSIVE_LEVEL,
      type: 'passive',
      desc: '+18% Damage across every weapon.'
    }
  };

  const FALLBACK_UPGRADES = [
    {
      id: 'elixir',
      name: 'Crimson Elixir',
      icon: '🧪',
      color: '#ff5c72',
      type: 'bonus',
      desc: 'Restores 50 HP and grants +5% permanent Damage.'
    },
    {
      id: 'overcharge',
      name: 'Eldritch Surge',
      icon: '✨',
      color: '#c084fc',
      type: 'bonus',
      desc: 'Grants +8% Damage and +6% Attack Speed.'
    },
    {
      id: 'soulharvest',
      name: 'Soul Harvest',
      icon: '💎',
      color: '#5ce1e6',
      type: 'bonus',
      desc: 'Pulls every gem on the map and restores 25 HP.'
    }
  ];

  // =========================================================================
  // PROCEDURAL WEB AUDIO SYNTHESIZER
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.xpCombo = 0;
      this.lastXpTime = 0;
      this.lastHitTime = 0;
      this.lastShootTime = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = muted;
    }

    _canPlay() {
      return !this.muted && this.ctx && this.ctx.state === 'running';
    }

    playShoot(kind = 'arcane') {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastShootTime < 0.045) return;
      this.lastShootTime = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (kind === 'frost') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        osc.start(now);
        osc.stop(now + 0.1);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620 + Math.random() * 90, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
        gain.gain.setValueAtTime(0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    }

    playHit() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastHitTime < 0.038) return;
      this.lastHitTime = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(155 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.065);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    playLightning() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.14);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.145);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playFireNova() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      // Low boom + filtered noise burst
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.28);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);

      this._playNoiseBurst(0.24, 520, 140, 0.07);
    }

    playXpGem() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastXpTime < 0.42) {
        this.xpCombo = Math.min(this.xpCombo + 1, 14);
      } else {
        this.xpCombo = 0;
      }
      this.lastXpTime = now;

      // Pentatonic ascending pitch
      const semitones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 36];
      const baseFreq = 523.25; // C5
      const freq = baseFreq * Math.pow(2, semitones[this.xpCombo] / 12);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.09);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playPickup(kind = 'potion') {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const notes = kind === 'chest' ? [523.25, 659.25, 783.99, 1046.5] : [440, 659.25, 880];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.19);
      });
    }

    playLevelUp() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }

    playDash() {
      if (!this._canPlay()) return;
      this._playNoiseBurst(0.16, 1600, 260, 0.11);
    }

    playBossHorn() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      [73.42, 110.0, 146.83].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 1.05);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420 + idx * 140, now);
        filter.frequency.exponentialRampToValueAtTime(170, now + 1.05);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.085, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.15);
      });
    }

    playPlayerHurt() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    _playNoiseBurst(duration, startFreq, endFreq, volume) {
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      filter.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    }
  }

  // =========================================================================
  // HELPERS
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function distSq(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function cellHash(gx, gy) {
    let h = Math.imul(gx, 374761393) + Math.imul(gy, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          bestTime: Number(parsed.bestTime) || 0,
          bestKills: Number(parsed.bestKills) || 0
        };
      }
    } catch (_) {
      // ignore storage errors
    }
    return { bestTime: 0, bestKills: 0 };
  }

  function saveRecords(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (_) {
      // ignore storage errors
    }
  }

  // =========================================================================
  // PROCEDURAL STONE TILE PATTERN
  // =========================================================================
  function createStoneTileCanvas() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');

    // Deep mortar background
    g.fillStyle = '#0d0c14';
    g.fillRect(0, 0, size, size);

    const tile = 64;
    for (let row = 0; row < 4; row++) {
      const offsetX = (row % 2) * (tile / 2);
      for (let col = -1; col <= 4; col++) {
        const x = col * tile + offsetX;
        const y = row * tile;
        const h = cellHash(col + row * 11, row * 31 + 7);
        const shade = Math.floor(22 + h * 14);
        const r = shade + 1;
        const gr = shade;
        const b = shade + 11;

        g.fillStyle = `rgb(${r},${gr},${b})`;
        g.fillRect(x + 2, y + 2, tile - 4, tile - 4);

        // Top-left subtle bevel highlight
        g.fillStyle = 'rgba(180, 170, 220, 0.05)';
        g.fillRect(x + 2, y + 2, tile - 4, 3);
        g.fillRect(x + 2, y + 2, 3, tile - 4);

        // Bottom-right dark bevel
        g.fillStyle = 'rgba(0, 0, 0, 0.28)';
        g.fillRect(x + 2, y + tile - 5, tile - 4, 3);
        g.fillRect(x + tile - 5, y + 2, 3, tile - 4);

        // Occasional cracks
        if (h > 0.62) {
          g.strokeStyle = 'rgba(5, 4, 10, 0.55)';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(x + 12 + h * 15, y + 10);
          g.lineTo(x + 24 + h * 10, y + 28);
          g.lineTo(x + 18 + h * 18, y + 46);
          g.stroke();
        }

        // Occasional faint moss / dust speckle
        if (h < 0.22) {
          g.fillStyle = 'rgba(58, 92, 74, 0.14)';
          g.beginPath();
          g.arc(x + 14 + h * 40, y + 44, 7, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    // Subtle grit speckles
    for (let i = 0; i < 120; i++) {
      const sx = cellHash(i, 91) * size;
      const sy = cellHash(43, i) * size;
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.18)';
      g.fillRect(sx, sy, 2, 2);
    }

    return c;
  }

  // =========================================================================
  // GAME CONTROLLER
  // =========================================================================
  class CryptSurvivorGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.sound = new SoundEngine();
      this.records = loadRecords();

      this.tileCanvas = createStoneTileCanvas();
      this.tilePattern = this.ctx.createPattern(this.tileCanvas, 'repeat');

      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // UI references
      this.ui = {
        hud: document.getElementById('hud'),
        xpFill: document.getElementById('xp-bar-fill'),
        hudLevel: document.getElementById('hud-level'),
        hpText: document.getElementById('hud-hp-text'),
        hpFill: document.getElementById('hud-hp-fill'),
        dashText: document.getElementById('hud-dash-text'),
        dashFill: document.getElementById('hud-dash-fill'),
        timer: document.getElementById('hud-timer'),
        waveLabel: document.getElementById('hud-wave-label'),
        bossBarWrap: document.getElementById('boss-bar-wrap'),
        bossBarName: document.getElementById('boss-bar-name'),
        bossBarFill: document.getElementById('boss-bar-fill'),
        kills: document.getElementById('hud-kills'),
        best: document.getElementById('hud-best'),
        weaponsBar: document.getElementById('weapons-bar'),
        passivesBar: document.getElementById('passives-bar'),
        bannerToast: document.getElementById('banner-toast'),
        btnMouseToggle: document.getElementById('btn-mouse-toggle'),
        mouseModeState: document.getElementById('mouse-mode-state'),
        btnMute: document.getElementById('btn-mute'),
        btnPause: document.getElementById('btn-pause'),
        startScreen: document.getElementById('start-screen'),
        startBestTime: document.getElementById('start-best-time'),
        startBestKills: document.getElementById('start-best-kills'),
        startMouseCheckbox: document.getElementById('start-mouse-checkbox'),
        btnStart: document.getElementById('btn-start'),
        levelupScreen: document.getElementById('levelup-screen'),
        levelupNum: document.getElementById('levelup-num'),
        draftCards: document.getElementById('draft-cards'),
        pauseScreen: document.getElementById('pause-screen'),
        btnResume: document.getElementById('btn-resume'),
        btnPauseMouse: document.getElementById('btn-pause-mouse'),
        btnPauseMute: document.getElementById('btn-pause-mute'),
        btnRestartFromPause: document.getElementById('btn-restart-from-pause'),
        gameoverScreen: document.getElementById('gameover-screen'),
        goRecordBadge: document.getElementById('gameover-record-badge'),
        goEpitaph: document.getElementById('gameover-epitaph'),
        goTime: document.getElementById('go-time'),
        goKills: document.getElementById('go-kills'),
        goLevel: document.getElementById('go-level'),
        goBosses: document.getElementById('go-bosses'),
        goArsenal: document.getElementById('go-arsenal'),
        goBestTime: document.getElementById('go-best-time'),
        goBestKills: document.getElementById('go-best-kills'),
        btnPlayAgain: document.getElementById('btn-play-again')
      };

      // Input state
      this.keys = new Set();
      this.mouseFollow = false;
      this.mouseScreen = { x: this.viewW / 2, y: this.viewH / 2 };
      this.mouseActive = false;

      // Game state: 'start' | 'playing' | 'levelup' | 'paused' | 'gameover'
      this.state = 'start';
      this.currentDraftChoices = [];
      this.pendingLevelUps = 0;

      // Ambient background time for menu animation
      this.globalTime = 0;
      this.bannerTimer = 0;
      this.gameOverLockTimer = 0;

      this._initRunState();
      this._bindEvents();
      this._handleResize();
      this._syncRecordDisplays();
      this._syncToggleButtons();

      this.lastFrameTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _initRunState() {
      this.elapsed = 0;
      this.kills = 0;
      this.bossesKilled = 0;
      this.wave = 1;
      this.nextBossTime = BOSS_INTERVAL;
      this.spawnAccumulator = 0;
      this.nextEnemyId = 1;

      this.camera = { x: 0, y: 0 };
      this.shakeTime = 0;
      this.shakeIntensity = 0;
      this.damageVignette = 0;
      this.levelFlash = 0;

      this.player = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        facingX: 1,
        facingY: 0,
        radius: 15,
        hp: 100,
        maxHp: 100,
        baseSpeed: 205,
        xp: 0,
        xpToNext: 12,
        level: 1,
        invulnTimer: 0,
        hurtFlash: 0,
        walkPhase: 0,
        dashTimer: 0,
        dashCooldown: 0,
        dashDirX: 1,
        dashDirY: 0,
        afterimages: [],
        bonusDamageMult: 0,
        bonusAttackSpeed: 0
      };

      this.weapons = {
        arcane: 1,
        blades: 0,
        lightning: 0,
        firenova: 0,
        frost: 0
      };

      this.passives = {
        speed: 0,
        vitality: 0,
        magnet: 0,
        haste: 0,
        might: 0
      };

      this.weaponTimers = {
        arcane: 0.25,
        lightning: 0.8,
        firenova: 1.0,
        frost: 0.5
      };

      this.bladeAngle = 0;
      this.bladeHitCooldowns = new Map();

      this.enemies = [];
      this.projectiles = [];
      this.enemyProjectiles = [];
      this.lightningArcs = [];
      this.fireRings = [];
      this.pickups = [];
      this.particles = [];
      this.floatingTexts = [];
    }

    // =======================================================================
    // STATS COMPUTATION
    // =======================================================================
    getMoveSpeed() {
      return this.player.baseSpeed * (1 + this.passives.speed * 0.12);
    }

    getDashCooldownMax() {
      return Math.max(1.35, 2.8 - this.passives.speed * 0.25);
    }

    getPickupRadius() {
      return 88 * (1 + this.passives.magnet * 0.45);
    }

    getAttackSpeedMult() {
      return 1 + this.passives.haste * 0.14 + this.player.bonusAttackSpeed;
    }

    getDamageMult() {
      return 1 + this.passives.might * 0.18 + this.player.bonusDamageMult;
    }

    // =======================================================================
    // EVENTS & CONTROLS
    // =======================================================================
    _bindEvents() {
      window.addEventListener('resize', () => this._handleResize());

      window.addEventListener('keydown', (e) => {
        const code = e.code;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
          e.preventDefault();
        }
        this.keys.add(code);

        if (this.state === 'start' && (code === 'Enter' || code === 'Space')) {
          this.startNewRun();
          return;
        }

        if (this.state === 'gameover' && this.gameOverLockTimer <= 0 && (code === 'Enter' || code === 'Space')) {
          this.startNewRun();
          return;
        }

        if (this.state === 'levelup') {
          if (code === 'Digit1' || code === 'Numpad1') this._pickDraftChoice(0);
          else if (code === 'Digit2' || code === 'Numpad2') this._pickDraftChoice(1);
          else if (code === 'Digit3' || code === 'Numpad3') this._pickDraftChoice(2);
          return;
        }

        if (code === 'Escape' || code === 'KeyP') {
          if (this.state === 'playing') this.pauseGame();
          else if (this.state === 'paused') this.resumeGame();
          return;
        }

        if (this.state === 'playing') {
          if (code === 'Space') {
            this._triggerDash();
          } else if (code === 'KeyM') {
            this.toggleMouseFollow();
          } else if (code === 'KeyV') {
            this.toggleMute();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener('blur', () => {
        this.keys.clear();
        if (this.state === 'playing') {
          this.pauseGame();
        }
      });

      this.canvas.addEventListener('mousemove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseScreen.x = e.clientX - rect.left;
        this.mouseScreen.y = e.clientY - rect.top;
        this.mouseActive = true;
      });

      this.canvas.addEventListener('mousedown', () => {
        this.sound.init();
      });

      this.ui.btnStart.addEventListener('click', () => this.startNewRun());
      this.ui.btnPlayAgain.addEventListener('click', () => this.startNewRun());
      this.ui.btnResume.addEventListener('click', () => this.resumeGame());
      this.ui.btnRestartFromPause.addEventListener('click', () => this.startNewRun());
      this.ui.btnPause.addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (this.state === 'playing') this.pauseGame();
        else if (this.state === 'paused') this.resumeGame();
      });
      this.ui.btnMute.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.toggleMute();
      });
      this.ui.btnPauseMute.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.toggleMute();
      });
      this.ui.btnMouseToggle.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.toggleMouseFollow();
      });
      this.ui.btnPauseMouse.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.toggleMouseFollow();
      });
      this.ui.startMouseCheckbox.addEventListener('change', (e) => {
        this.mouseFollow = e.target.checked;
        this._syncToggleButtons();
      });
    }

    _handleResize() {
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.tilePattern = this.ctx.createPattern(this.tileCanvas, 'repeat');
    }

    toggleMouseFollow() {
      this.mouseFollow = !this.mouseFollow;
      this._syncToggleButtons();
      if (this.state === 'playing') {
        this.showBanner(this.mouseFollow ? 'MOUSE-FOLLOW ENABLED' : 'KEYBOARD MOVEMENT ONLY', false, 1.5);
      }
    }

    toggleMute() {
      this.sound.init();
      this.sound.setMuted(!this.sound.muted);
      this._syncToggleButtons();
    }

    _syncToggleButtons() {
      this.ui.startMouseCheckbox.checked = this.mouseFollow;
      this.ui.mouseModeState.textContent = this.mouseFollow ? 'ON' : 'OFF';
      this.ui.btnMouseToggle.classList.toggle('active', this.mouseFollow);
      this.ui.btnPauseMouse.textContent = `MOUSE-FOLLOW: ${this.mouseFollow ? 'ON' : 'OFF'}`;

      const muted = this.sound.muted;
      this.ui.btnMute.textContent = muted ? '🔇' : '🔊';
      this.ui.btnPauseMute.textContent = `SOUND: ${muted ? 'OFF' : 'ON'}`;
    }

    _syncRecordDisplays() {
      const bt = formatTime(this.records.bestTime);
      const bk = this.records.bestKills;
      this.ui.startBestTime.textContent = bt;
      this.ui.startBestKills.textContent = String(bk);
      this.ui.best.textContent = `${bt} · ${bk}`;
      this.ui.goBestTime.textContent = bt;
      this.ui.goBestKills.textContent = String(bk);
    }

    // =======================================================================
    // RUN LIFECYCLE
    // =======================================================================
    startNewRun() {
      this.sound.init();
      this._initRunState();
      this.state = 'playing';

      this.ui.startScreen.classList.add('hidden');
      this.ui.gameoverScreen.classList.add('hidden');
      this.ui.pauseScreen.classList.add('hidden');
      this.ui.levelupScreen.classList.add('hidden');
      this.ui.hud.classList.remove('hidden');

      this._renderArsenalHUD();
      this._updateHUD();
      this.showBanner('WAVE 1 — THE CATACOMBS AWAKEN', false, 2.4);

      // Seed a few initial enemies around the player so action starts quickly
      for (let i = 0; i < 6; i++) {
        this._spawnEnemy('slime', 360 + Math.random() * 140);
      }
    }

    pauseGame() {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      this.ui.pauseScreen.classList.remove('hidden');
    }

    resumeGame() {
      if (this.state !== 'paused') return;
      this.state = 'playing';
      this.ui.pauseScreen.classList.add('hidden');
      this.lastFrameTime = performance.now();
    }

    triggerGameOver() {
      this.state = 'gameover';
      this.gameOverLockTimer = 0.65;
      this.ui.levelupScreen.classList.add('hidden');
      this.ui.pauseScreen.classList.add('hidden');

      let isNewRecord = false;
      if (this.elapsed > this.records.bestTime) {
        this.records.bestTime = Math.floor(this.elapsed);
        isNewRecord = true;
      }
      if (this.kills > this.records.bestKills) {
        this.records.bestKills = this.kills;
        isNewRecord = true;
      }
      if (isNewRecord) {
        saveRecords(this.records);
      }
      this._syncRecordDisplays();

      this.ui.goRecordBadge.classList.toggle('hidden', !isNewRecord);
      this.ui.goTime.textContent = formatTime(this.elapsed);
      this.ui.goKills.textContent = String(this.kills);
      this.ui.goLevel.textContent = String(this.player.level);
      this.ui.goBosses.textContent = String(this.bossesKilled);

      const epitaphs = [
        'Your lantern flickers out in the endless catacombs.',
        'The crypt claims another soul, yet your legend echoes.',
        'Overwhelmed by the relentless dark tide.',
        'Bones and embers settle where you made your final stand.'
      ];
      this.ui.goEpitaph.textContent = epitaphs[Math.floor(Math.random() * epitaphs.length)];

      // Render final arsenal chips
      this.ui.goArsenal.innerHTML = '';
      for (const id of Object.keys(WEAPONS)) {
        const lvl = this.weapons[id];
        if (lvl > 0) {
          const w = WEAPONS[id];
          const chip = document.createElement('span');
          chip.className = 'summary-chip';
          chip.textContent = `${w.icon} ${w.name} Lv.${lvl}`;
          this.ui.goArsenal.appendChild(chip);
        }
      }
      for (const id of Object.keys(PASSIVES)) {
        const lvl = this.passives[id];
        if (lvl > 0) {
          const p = PASSIVES[id];
          const chip = document.createElement('span');
          chip.className = 'summary-chip passive-chip';
          chip.textContent = `${p.icon} ${p.name} Lv.${lvl}`;
          this.ui.goArsenal.appendChild(chip);
        }
      }

      this.ui.gameoverScreen.classList.remove('hidden');
    }

    showBanner(text, isBoss = false, duration = 2.6) {
      this.ui.bannerToast.textContent = text;
      this.ui.bannerToast.classList.toggle('boss-alert', isBoss);
      this.ui.bannerToast.classList.remove('hidden');
      this.bannerTimer = duration;
    }

    // =======================================================================
    // LEVEL-UP DRAFT SYSTEM
    // =======================================================================
    _openLevelUpDraft() {
      this.state = 'levelup';
      this.keys.clear();
      this.sound.playLevelUp();
      this.levelFlash = 0.6;

      this.ui.levelupNum.textContent = String(this.player.level);

      const pool = [];
      for (const id of Object.keys(WEAPONS)) {
        const lvl = this.weapons[id];
        if (lvl < WEAPONS[id].maxLevel) {
          const w = WEAPONS[id];
          pool.push({
            id: w.id,
            kind: 'weapon',
            name: w.name,
            icon: w.icon,
            color: w.color,
            nextLevel: lvl + 1,
            isNew: lvl === 0,
            desc: w.descriptions[lvl]
          });
        }
      }
      for (const id of Object.keys(PASSIVES)) {
        const lvl = this.passives[id];
        if (lvl < PASSIVES[id].maxLevel) {
          const p = PASSIVES[id];
          pool.push({
            id: p.id,
            kind: 'passive',
            name: p.name,
            icon: p.icon,
            color: p.color,
            nextLevel: lvl + 1,
            isNew: lvl === 0,
            desc: p.desc
          });
        }
      }

      // Shuffle pool (Fisher-Yates)
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      // Ensure at least one weapon option if available early on
      const choices = pool.slice(0, 3);
      while (choices.length < 3) {
        const fb = FALLBACK_UPGRADES[choices.length % FALLBACK_UPGRADES.length];
        choices.push({
          id: fb.id,
          kind: 'bonus',
          name: fb.name,
          icon: fb.icon,
          color: fb.color,
          nextLevel: 0,
          isNew: false,
          desc: fb.desc
        });
      }

      this.currentDraftChoices = choices;
      this.ui.draftCards.innerHTML = '';

      choices.forEach((choice, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `draft-card ${choice.kind === 'passive' ? 'passive-card' : ''}`;

        let tagClass = 'tag-lvl';
        let tagText = `LV ${choice.nextLevel}`;
        if (choice.kind === 'bonus') {
          tagClass = 'tag-new';
          tagText = 'BOON';
        } else if (choice.isNew) {
          tagClass = 'tag-new';
          tagText = 'NEW';
        } else if (choice.kind === 'passive') {
          tagClass = 'tag-passive';
          tagText = `LV ${choice.nextLevel}`;
        }

        const typeLabel =
          choice.kind === 'weapon' ? 'WEAPON' :
          choice.kind === 'passive' ? 'PASSIVE RELIC' : 'ARCANE BOON';

        btn.innerHTML = `
          <span class="draft-key">${idx + 1}</span>
          <span class="draft-tag ${tagClass}">${tagText}</span>
          <div class="draft-icon" style="box-shadow: 0 0 16px ${choice.color}44; color: ${choice.color};">${choice.icon}</div>
          <div>
            <div class="draft-name">${choice.name}</div>
            <div class="draft-type">${typeLabel}</div>
            <div class="draft-desc">${choice.desc}</div>
          </div>
        `;
        btn.addEventListener('click', () => this._pickDraftChoice(idx));
        this.ui.draftCards.appendChild(btn);
      });

      this.ui.levelupScreen.classList.remove('hidden');
    }

    _pickDraftChoice(index) {
      const choice = this.currentDraftChoices[index];
      if (!choice) return;

      if (choice.kind === 'weapon') {
        this.weapons[choice.id] = Math.min(WEAPONS[choice.id].maxLevel, this.weapons[choice.id] + 1);
      } else if (choice.kind === 'passive') {
        this.passives[choice.id] = Math.min(PASSIVES[choice.id].maxLevel, this.passives[choice.id] + 1);
        if (choice.id === 'vitality') {
          this.player.maxHp += 25;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 35);
          this._spawnFloatingText(this.player.x, this.player.y - 24, '+35 HP', '#44d68c', 15);
        }
      } else {
        if (choice.id === 'elixir') {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 50);
          this.player.bonusDamageMult += 0.05;
        } else if (choice.id === 'overcharge') {
          this.player.bonusDamageMult += 0.08;
          this.player.bonusAttackSpeed += 0.06;
        } else if (choice.id === 'soulharvest') {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
          this._magnetizeAllGems();
        }
      }

      this._renderArsenalHUD();
      this._updateHUD();
      this.ui.levelupScreen.classList.add('hidden');
      this.currentDraftChoices = [];

      if (this.pendingLevelUps > 0) {
        this.pendingLevelUps--;
        this._openLevelUpDraft();
      } else {
        this.state = 'playing';
        this.lastFrameTime = performance.now();
      }
    }

    _renderArsenalHUD() {
      this.ui.weaponsBar.innerHTML = '';
      for (const id of Object.keys(WEAPONS)) {
        const lvl = this.weapons[id];
        if (lvl > 0) {
          const w = WEAPONS[id];
          const el = document.createElement('div');
          el.className = 'arsenal-slot';
          el.title = `${w.name} (Lv.${lvl})`;
          el.style.color = w.color;
          el.innerHTML = `${w.icon}<span class="arsenal-lvl">${lvl}</span>`;
          this.ui.weaponsBar.appendChild(el);
        }
      }

      this.ui.passivesBar.innerHTML = '';
      for (const id of Object.keys(PASSIVES)) {
        const lvl = this.passives[id];
        if (lvl > 0) {
          const p = PASSIVES[id];
          const el = document.createElement('div');
          el.className = 'arsenal-slot passive-slot';
          el.title = `${p.name} (Lv.${lvl})`;
          el.style.color = p.color;
          el.innerHTML = `${p.icon}<span class="arsenal-lvl">${lvl}</span>`;
          this.ui.passivesBar.appendChild(el);
        }
      }
    }

    // =======================================================================
    // MAIN LOOP
    // =======================================================================
    _loop(now) {
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;
      this.globalTime += dt;

      if (this.state === 'playing') {
        this._update(dt);
      } else if (this.state === 'gameover' && this.gameOverLockTimer > 0) {
        this.gameOverLockTimer = Math.max(0, this.gameOverLockTimer - dt);
      }

      this._render();
      requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      this.elapsed += dt;

      // Wave progression every 30s
      const newWave = Math.floor(this.elapsed / 30) + 1;
      if (newWave > this.wave) {
        this.wave = newWave;
        this.showBanner(`WAVE ${this.wave} — THE HORDE GROWS STRONGER`, false, 2.4);
      }

      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.ui.bannerToast.classList.add('hidden');
        }
      }

      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.damageVignette > 0) this.damageVignette = Math.max(0, this.damageVignette - dt * 2.2);
      if (this.levelFlash > 0) this.levelFlash = Math.max(0, this.levelFlash - dt * 1.4);

      this._updatePlayer(dt);
      this._updateSpawning(dt);
      this._updateWeapons(dt);
      this._updateProjectiles(dt);
      this._updateEnemyProjectiles(dt);
      this._updateFireRings(dt);
      this._updateLightningArcs(dt);
      this._updateEnemies(dt);
      this._updatePickups(dt);
      this._updateParticles(dt);
      this._updateFloatingTexts(dt);

      // Smooth camera follow
      this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 11);
      this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 11);

      this._updateHUD();
    }

    // =======================================================================
    // PLAYER MOVEMENT & DASH
    // =======================================================================
    _triggerDash() {
      const p = this.player;
      if (p.dashCooldown > 0 || p.dashTimer > 0) return;

      let dx = 0;
      let dy = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

      if (dx === 0 && dy === 0) {
        dx = p.facingX;
        dy = p.facingY;
      }
      const len = Math.hypot(dx, dy) || 1;
      p.dashDirX = dx / len;
      p.dashDirY = dy / len;
      p.dashTimer = 0.19;
      p.invulnTimer = Math.max(p.invulnTimer, 0.34);
      p.dashCooldown = this.getDashCooldownMax();

      this.sound.playDash();
      this._spawnBurst(p.x, p.y, '#5ce1e6', 12, 160);
    }

    _updatePlayer(dt) {
      const p = this.player;
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.hurtFlash > 0) p.hurtFlash = Math.max(0, p.hurtFlash - dt * 4);
      if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);

      // Update dash afterimages
      for (let i = p.afterimages.length - 1; i >= 0; i--) {
        p.afterimages[i].life -= dt * 3.8;
        if (p.afterimages[i].life <= 0) p.afterimages.splice(i, 1);
      }

      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        const dashSpeed = this.getMoveSpeed() * 3.45;
        p.vx = p.dashDirX * dashSpeed;
        p.vy = p.dashDirY * dashSpeed;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.afterimages.push({ x: p.x, y: p.y, life: 0.7 });
        return;
      }

      let mx = 0;
      let my = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;

      if (mx === 0 && my === 0 && this.mouseFollow && this.mouseActive) {
        const worldMouseX = this.camera.x + (this.mouseScreen.x - this.viewW / 2);
        const worldMouseY = this.camera.y + (this.mouseScreen.y - this.viewH / 2);
        const dx = worldMouseX - p.x;
        const dy = worldMouseY - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) {
          mx = dx / d;
          my = dy / d;
        }
      } else if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
      }

      const speed = this.getMoveSpeed();
      p.vx = mx * speed;
      p.vy = my * speed;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (mx !== 0 || my !== 0) {
        p.facingX = mx;
        p.facingY = my;
        p.walkPhase += dt * 11;
      }
    }

    _damagePlayer(amount, knockX = 0, knockY = 0) {
      const p = this.player;
      if (p.invulnTimer > 0 || this.state !== 'playing') return;

      p.hp = Math.max(0, p.hp - amount);
      p.invulnTimer = 0.55;
      p.hurtFlash = 1;
      this.damageVignette = 0.85;
      this._addShake(0.22, 8);
      this.sound.playPlayerHurt();

      this._spawnFloatingText(p.x, p.y - 24, `-${Math.round(amount)}`, '#ff4d6d', 16);
      this._spawnBurst(p.x, p.y, '#ff4d6d', 10, 140);

      if (knockX !== 0 || knockY !== 0) {
        p.x += knockX * 14;
        p.y += knockY * 14;
      }

      if (p.hp <= 0) {
        this.triggerGameOver();
      }
    }

    // =======================================================================
    // ENEMY SPAWNING & WAVES
    // =======================================================================
    _updateSpawning(dt) {
      // Periodic Boss Necromancer
      if (this.elapsed >= this.nextBossTime) {
        this.nextBossTime += BOSS_INTERVAL;
        this._spawnEnemy('boss', Math.max(this.viewW, this.viewH) * 0.58 + 70);
        this.sound.playBossHorn();
        this._addShake(0.45, 7);
        this.showBanner('☠ NECROMANCER LORD HAS RISEN ☠', true, 3.4);
      }

      if (this.enemies.length >= MAX_ENEMIES) return;

      const t = this.elapsed;
      // Escalating spawn rate (enemies/sec)
      const rate = 1.35 + t * 0.032 + Math.floor(t / 45) * 0.45;
      this.spawnAccumulator += dt * rate;

      const maxBatch = 4;
      let spawned = 0;
      while (this.spawnAccumulator >= 1 && spawned < maxBatch && this.enemies.length < MAX_ENEMIES) {
        this.spawnAccumulator -= 1;
        spawned++;

        const roll = Math.random();
        let type = 'slime';
        if (t < 20) {
          type = roll < 0.72 ? 'slime' : 'skeleton';
        } else if (t < 45) {
          if (roll < 0.42) type = 'slime';
          else if (roll < 0.78) type = 'skeleton';
          else type = 'bat';
        } else if (t < 90) {
          if (roll < 0.25) type = 'slime';
          else if (roll < 0.56) type = 'skeleton';
          else if (roll < 0.84) type = 'bat';
          else type = 'charger';
        } else {
          if (roll < 0.16) type = 'slime';
          else if (roll < 0.45) type = 'skeleton';
          else if (roll < 0.74) type = 'bat';
          else type = 'charger';
        }

        // Bats sometimes spawn in small swooping packs
        if (type === 'bat' && Math.random() < 0.45 && this.enemies.length < MAX_ENEMIES - 3) {
          const baseAngle = Math.random() * Math.PI * 2;
          const dist = Math.hypot(this.viewW, this.viewH) * 0.55 + 65;
          for (let b = 0; b < 3; b++) {
            const ang = baseAngle + (b - 1) * 0.12;
            this._spawnEnemyAt('bat', this.player.x + Math.cos(ang) * dist, this.player.y + Math.sin(ang) * dist);
          }
        } else {
          this._spawnEnemy(type);
        }
      }
    }

    _spawnEnemy(type, customDist = null) {
      const angle = Math.random() * Math.PI * 2;
      const dist = customDist ?? (Math.hypot(this.viewW, this.viewH) * 0.55 + 65 + Math.random() * 70);
      const x = this.player.x + Math.cos(angle) * dist;
      const y = this.player.y + Math.sin(angle) * dist;
      return this._spawnEnemyAt(type, x, y);
    }

    _spawnEnemyAt(type, x, y) {
      const scale = 1 + this.elapsed * 0.013 + Math.pow(this.elapsed / 120, 1.5) * 0.65;
      const defs = {
        slime: {
          radius: 14,
          hp: 24 * scale,
          speed: 74 + Math.min(35, this.elapsed * 0.12),
          damage: 9,
          xp: 4,
          color: '#52d67a'
        },
        skeleton: {
          radius: 15,
          hp: 42 * scale,
          speed: 102 + Math.min(40, this.elapsed * 0.14),
          damage: 13,
          xp: 7,
          color: '#e5dfd3'
        },
        bat: {
          radius: 12,
          hp: 20 * scale,
          speed: 158 + Math.min(48, this.elapsed * 0.16),
          damage: 10,
          xp: 6,
          color: '#c94be8'
        },
        charger: {
          radius: 20,
          hp: 118 * scale,
          speed: 72 + Math.min(28, this.elapsed * 0.1),
          damage: 20,
          xp: 18,
          color: '#8f9bb3'
        },
        boss: {
          radius: 30,
          hp: (720 + this.bossesKilled * 520) * (1 + this.elapsed * 0.008),
          speed: 86 + Math.min(24, this.bossesKilled * 6),
          damage: 26,
          xp: 90,
          color: '#a742ff'
        }
      };

      const d = defs[type];
      const enemy = {
        id: this.nextEnemyId++,
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        knockX: 0,
        knockY: 0,
        radius: d.radius,
        hp: d.hp,
        maxHp: d.hp,
        speed: d.speed,
        damage: d.damage,
        xp: d.xp,
        color: d.color,
        hitFlash: 0,
        slowTimer: 0,
        animPhase: Math.random() * Math.PI * 2,
        // Charger state
        chargeState: 'stalk', // 'stalk' | 'telegraph' | 'charge'
        chargeTimer: 1.5 + Math.random() * 1.5,
        chargeDirX: 0,
        chargeDirY: 0,
        // Boss state
        shootTimer: 2.2,
        summonTimer: 5.5
      };

      this.enemies.push(enemy);
      return enemy;
    }

    _updateEnemies(dt) {
      const p = this.player;
      const maxDistSq = 1380 * 1380;

      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        e.animPhase += dt * 7;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
        if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);

        let dx = p.x - e.x;
        let dy = p.y - e.y;
        const dSq = dx * dx + dy * dy;

        // Reposition stragglers that wandered too far offscreen
        if (dSq > maxDistSq) {
          const ang = Math.random() * Math.PI * 2;
          const r = Math.hypot(this.viewW, this.viewH) * 0.55 + 75;
          e.x = p.x + Math.cos(ang) * r;
          e.y = p.y + Math.sin(ang) * r;
          continue;
        }

        const dist = Math.sqrt(dSq) || 1;
        const dirX = dx / dist;
        const dirY = dy / dist;
        const slowFactor = e.slowTimer > 0 ? 0.52 : 1;

        if (e.type === 'charger') {
          e.chargeTimer -= dt;
          if (e.chargeState === 'stalk') {
            e.vx = dirX * e.speed * slowFactor;
            e.vy = dirY * e.speed * slowFactor;
            if (e.chargeTimer <= 0 && dist < 340) {
              e.chargeState = 'telegraph';
              e.chargeTimer = 0.58;
              e.chargeDirX = dirX;
              e.chargeDirY = dirY;
            }
          } else if (e.chargeState === 'telegraph') {
            e.vx *= 0.85;
            e.vy *= 0.85;
            if (e.chargeTimer <= 0) {
              e.chargeState = 'charge';
              e.chargeTimer = 0.55;
            }
          } else {
            const chargeSpd = e.speed * 3.9 * slowFactor;
            e.vx = e.chargeDirX * chargeSpd;
            e.vy = e.chargeDirY * chargeSpd;
            if (e.chargeTimer <= 0) {
              e.chargeState = 'stalk';
              e.chargeTimer = 2.6 + Math.random() * 1.1;
            }
          }
        } else if (e.type === 'boss') {
          const desiredDist = 170;
          const moveSign = dist > desiredDist ? 1 : 0.35;
          e.vx = dirX * e.speed * moveSign * slowFactor;
          e.vy = dirY * e.speed * moveSign * slowFactor;

          // Boss shoots dark orb fan
          e.shootTimer -= dt;
          if (e.shootTimer <= 0 && dist < 640) {
            e.shootTimer = Math.max(1.5, 2.5 - this.bossesKilled * 0.12);
            const baseAng = Math.atan2(dy, dx);
            const count = 3 + Math.min(2, this.bossesKilled);
            const spread = 0.24;
            for (let k = 0; k < count; k++) {
              const a = baseAng + (k - (count - 1) / 2) * spread;
              this.enemyProjectiles.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(a) * 235,
                vy: Math.sin(a) * 235,
                radius: 7,
                damage: 16,
                life: 3.2
              });
            }
          }

          // Boss summons skeletons
          e.summonTimer -= dt;
          if (e.summonTimer <= 0 && this.enemies.length < MAX_ENEMIES - 4) {
            e.summonTimer = 6.2;
            for (let s = 0; s < 3; s++) {
              const ang = Math.random() * Math.PI * 2;
              const sx = e.x + Math.cos(ang) * 58;
              const sy = e.y + Math.sin(ang) * 58;
              this._spawnEnemyAt('skeleton', sx, sy);
              this._spawnBurst(sx, sy, '#a742ff', 7, 90);
            }
          }
        } else if (e.type === 'bat') {
          // Slight weaving swoop
          const perpX = -dirY;
          const perpY = dirX;
          const weave = Math.sin(e.animPhase * 1.4) * 0.38;
          e.vx = (dirX + perpX * weave) * e.speed * slowFactor;
          e.vy = (dirY + perpY * weave) * e.speed * slowFactor;
        } else {
          e.vx = dirX * e.speed * slowFactor;
          e.vy = dirY * e.speed * slowFactor;
        }

        // Apply knockback decay
        e.x += (e.vx + e.knockX) * dt;
        e.y += (e.vy + e.knockY) * dt;
        e.knockX *= Math.pow(0.002, dt);
        e.knockY *= Math.pow(0.002, dt);

        // Contact with player
        const hitDist = e.radius + p.radius - 2;
        if (dist < hitDist) {
          this._damagePlayer(e.damage, dirX * -1, dirY * -1);
        }
      }

      // Soft enemy-enemy separation so hordes stay readable instead of stacking into 1 pixel
      for (let i = 0; i < this.enemies.length; i++) {
        const a = this.enemies[i];
        for (let j = i + 1; j < this.enemies.length; j++) {
          const b = this.enemies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = (a.radius + b.radius) * 0.78;
          const dSq = dx * dx + dy * dy;
          if (dSq > 0.01 && dSq < minDist * minDist) {
            const d = Math.sqrt(dSq);
            const push = (minDist - d) * 0.35;
            const nx = dx / d;
            const ny = dy / d;
            if (a.type !== 'boss') {
              a.x -= nx * push;
              a.y -= ny * push;
            }
            if (b.type !== 'boss') {
              b.x += nx * push;
              b.y += ny * push;
            }
          }
        }
      }
    }

    _damageEnemy(enemy, rawDamage, knockX = 0, knockY = 0, options = {}) {
      if (enemy.hp <= 0) return;

      const isCrit = Math.random() < 0.1;
      const dmg = rawDamage * (isCrit ? 1.55 : 1);
      enemy.hp -= dmg;
      enemy.hitFlash = 1;

      const kbResist = enemy.type === 'boss' ? 0.1 : enemy.type === 'charger' ? 0.35 : 1;
      enemy.knockX += knockX * kbResist;
      enemy.knockY += knockY * kbResist;

      if (options.slowDuration) {
        enemy.slowTimer = Math.max(enemy.slowTimer, options.slowDuration);
      }

      this.sound.playHit();

      const color = isCrit ? '#ffe066' : options.color || '#ffffff';
      const label = isCrit ? `${Math.round(dmg)}!` : `${Math.round(dmg)}`;
      this._spawnFloatingText(
        enemy.x + (Math.random() - 0.5) * 14,
        enemy.y - enemy.radius - 4,
        label,
        color,
        isCrit ? 15 : 12
      );

      if (enemy.hp <= 0) {
        this._killEnemy(enemy);
      }
    }

    _killEnemy(enemy) {
      const idx = this.enemies.indexOf(enemy);
      if (idx !== -1) this.enemies.splice(idx, 1);

      this.kills++;
      this._spawnBurst(enemy.x, enemy.y, enemy.color, enemy.type === 'boss' ? 28 : 9, enemy.type === 'boss' ? 220 : 120);

      if (enemy.type === 'boss') {
        this.bossesKilled++;
        this._addShake(0.35, 10);
        this.showBanner('TREASURE CHEST DROPPED!', false, 2.6);
        this.pickups.push({
          type: 'chest',
          x: enemy.x,
          y: enemy.y,
          value: 0,
          radius: 16,
          bob: Math.random() * 6,
          magnetized: false
        });
        // Scatter bonus XP gems
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          this.pickups.push({
            type: 'xp',
            tier: 3,
            x: enemy.x + Math.cos(a) * 28,
            y: enemy.y + Math.sin(a) * 28,
            value: 18,
            radius: 8,
            bob: Math.random() * 6,
            magnetized: false
          });
        }
        return;
      }

      // Drop XP gem
      const tier = enemy.xp >= 15 ? 3 : enemy.xp >= 7 ? 2 : 1;
      this.pickups.push({
        type: 'xp',
        tier,
        x: enemy.x,
        y: enemy.y,
        value: enemy.xp,
        radius: tier === 3 ? 8 : tier === 2 ? 7 : 6,
        bob: Math.random() * 6,
        magnetized: false
      });

      // Rare health potion or magnet orb drop
      const dropRoll = Math.random();
      if (dropRoll < 0.022) {
        this.pickups.push({
          type: 'potion',
          x: enemy.x + 8,
          y: enemy.y - 6,
          value: 30,
          radius: 10,
          bob: Math.random() * 6,
          magnetized: false
        });
      } else if (dropRoll < 0.03) {
        this.pickups.push({
          type: 'magnet',
          x: enemy.x - 8,
          y: enemy.y + 6,
          value: 0,
          radius: 11,
          bob: Math.random() * 6,
          magnetized: false
        });
      }
    }

    // =======================================================================
    // AUTO-FIRING WEAPONS
    // =======================================================================
    _updateWeapons(dt) {
      const atkSpd = this.getAttackSpeedMult();
      const dmgMult = this.getDamageMult();
      const p = this.player;

      // 1. ARCANE BOLT
      if (this.weapons.arcane > 0) {
        this.weaponTimers.arcane -= dt * atkSpd;
        if (this.weaponTimers.arcane <= 0) {
          const lvl = this.weapons.arcane;
          const cd = [0, 0.88, 0.78, 0.72, 0.62, 0.5][lvl];
          this.weaponTimers.arcane = cd;
          const target = this._findNearestEnemy(p.x, p.y, 580);
          if (target) {
            const count = [0, 1, 2, 2, 3, 4][lvl];
            const dmg = [0, 18, 23, 28, 34, 42][lvl] * dmgMult;
            const pierce = [0, 0, 0, 1, 1, 2][lvl];
            const speed = [0, 470, 500, 520, 560, 600][lvl];
            const baseAngle = Math.atan2(target.y - p.y, target.x - p.x);
            const spread = 0.14;
            for (let i = 0; i < count; i++) {
              const a = baseAngle + (i - (count - 1) / 2) * spread;
              this.projectiles.push({
                kind: 'arcane',
                x: p.x,
                y: p.y,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed,
                radius: 6,
                damage: dmg,
                pierce,
                hitIds: new Set(),
                life: 1.5,
                knockback: 115
              });
            }
            this.sound.playShoot('arcane');
          }
        }
      }

      // 2. ORBITING BLADES
      if (this.weapons.blades > 0) {
        const lvl = this.weapons.blades;
        const count = [0, 2, 3, 3, 4, 5][lvl];
        const orbitRadius = [0, 68, 78, 84, 92, 102][lvl];
        const spinSpeed = [0, 2.7, 3.0, 3.6, 4.0, 4.7][lvl] * (0.7 + atkSpd * 0.3);
        const dmg = [0, 16, 21, 27, 34, 43][lvl] * dmgMult;
        this.bladeAngle += dt * spinSpeed;

        // Decay per-enemy blade hit cooldowns
        for (const [id, t] of this.bladeHitCooldowns.entries()) {
          if (t - dt <= 0) this.bladeHitCooldowns.delete(id);
          else this.bladeHitCooldowns.set(id, t - dt);
        }

        for (let b = 0; b < count; b++) {
          const ang = this.bladeAngle + (Math.PI * 2 * b) / count;
          const bx = p.x + Math.cos(ang) * orbitRadius;
          const by = p.y + Math.sin(ang) * orbitRadius;
          const bladeR = 14;

          for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (this.bladeHitCooldowns.has(e.id)) continue;
            const rSum = bladeR + e.radius;
            if (distSq(bx, by, e.x, e.y) <= rSum * rSum) {
              this.bladeHitCooldowns.set(e.id, 0.28);
              const kx = (e.x - p.x) / (Math.hypot(e.x - p.x, e.y - p.y) || 1);
              const ky = (e.y - p.y) / (Math.hypot(e.x - p.x, e.y - p.y) || 1);
              this._damageEnemy(e, dmg, kx * 145, ky * 145, { color: '#9bf6ff' });
              this._spawnBurst(bx, by, '#7ce8ff', 4, 90);
            }
          }
        }
      }

      // 3. CHAIN LIGHTNING
      if (this.weapons.lightning > 0) {
        this.weaponTimers.lightning -= dt * atkSpd;
        if (this.weaponTimers.lightning <= 0) {
          const lvl = this.weapons.lightning;
          const cd = [0, 2.1, 1.95, 1.65, 1.45, 1.18][lvl];
          this.weaponTimers.lightning = cd;

          const first = this._findRandomNearbyEnemy(p.x, p.y, 440);
          if (first) {
            const maxChains = [0, 3, 5, 5, 7, 9][lvl];
            const jumpRange = [0, 170, 190, 220, 240, 270][lvl];
            const dmg = [0, 26, 34, 42, 52, 66][lvl] * dmgMult;

            const hitSet = new Set();
            const points = [{ x: p.x, y: p.y - 6 }];
            let current = first;

            for (let c = 0; c < maxChains && current; c++) {
              hitSet.add(current.id);
              points.push({ x: current.x, y: current.y });
              const cx = current.x;
              const cy = current.y;
              this._damageEnemy(current, dmg, 0, 0, { color: '#ffe066' });
              this._spawnBurst(cx, cy, '#ffe066', 5, 110);

              // Find next closest unhit enemy
              let next = null;
              let bestSq = jumpRange * jumpRange;
              for (const cand of this.enemies) {
                if (hitSet.has(cand.id) || cand.hp <= 0) continue;
                const d2 = distSq(cx, cy, cand.x, cand.y);
                if (d2 < bestSq) {
                  bestSq = d2;
                  next = cand;
                }
              }
              current = next;
            }

            this.lightningArcs.push({ points, life: 0.24, maxLife: 0.24 });
            this.sound.playLightning();
          }
        }
      }

      // 4. FIRE NOVA
      if (this.weapons.firenova > 0) {
        this.weaponTimers.firenova -= dt * atkSpd;
        if (this.weaponTimers.firenova <= 0) {
          const lvl = this.weapons.firenova;
          const cd = [0, 3.2, 2.9, 2.45, 2.15, 1.75][lvl];
          this.weaponTimers.firenova = cd;

          const maxRadius = [0, 125, 155, 175, 210, 250][lvl];
          const dmg = [0, 24, 34, 44, 58, 76][lvl] * dmgMult;
          const knock = [0, 160, 190, 240, 270, 310][lvl];

          this.fireRings.push({
            x: p.x,
            y: p.y,
            radius: 18,
            maxRadius,
            speed: maxRadius / 0.36,
            damage: dmg,
            knockback: knock,
            hitIds: new Set()
          });
          this.sound.playFireNova();
          this._addShake(0.14, 4);
        }
      }

      // 5. FROST SHARDS
      if (this.weapons.frost > 0) {
        this.weaponTimers.frost -= dt * atkSpd;
        if (this.weaponTimers.frost <= 0) {
          const lvl = this.weapons.frost;
          const cd = [0, 1.45, 1.32, 1.12, 1.0, 0.85][lvl];
          this.weaponTimers.frost = cd;

          const count = [0, 2, 3, 4, 5, 6][lvl];
          const dmg = [0, 16, 22, 29, 36, 46][lvl] * dmgMult;
          const pierce = [0, 2, 3, 3, 4, 6][lvl];
          const slowDur = [0, 2.2, 2.8, 3.2, 3.8, 4.5][lvl];

          const target = this._findNearestEnemy(p.x, p.y, 600);
          const baseAng = target
            ? Math.atan2(target.y - p.y, target.x - p.x)
            : Math.atan2(p.facingY, p.facingX);
          const spread = 0.2;

          for (let i = 0; i < count; i++) {
            const a = baseAng + (i - (count - 1) / 2) * spread;
            this.projectiles.push({
              kind: 'frost',
              x: p.x,
              y: p.y,
              vx: Math.cos(a) * 440,
              vy: Math.sin(a) * 440,
              radius: 7,
              damage: dmg,
              pierce,
              slowDuration: slowDur,
              hitIds: new Set(),
              life: 1.65,
              knockback: 90
            });
          }
          this.sound.playShoot('frost');
        }
      }
    }

    _updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        if (pr.life <= 0) {
          this.projectiles.splice(i, 1);
          continue;
        }

        let removed = false;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (pr.hitIds.has(e.id)) continue;
          const rSum = pr.radius + e.radius;
          if (distSq(pr.x, pr.y, e.x, e.y) <= rSum * rSum) {
            pr.hitIds.add(e.id);
            const spd = Math.hypot(pr.vx, pr.vy) || 1;
            const kx = (pr.vx / spd) * pr.knockback;
            const ky = (pr.vy / spd) * pr.knockback;
            this._damageEnemy(e, pr.damage, kx, ky, {
              slowDuration: pr.slowDuration || 0,
              color: pr.kind === 'frost' ? '#8be9fd' : '#e0c3ff'
            });
            this._spawnBurst(pr.x, pr.y, pr.kind === 'frost' ? '#74d7ff' : '#b47cff', 4, 85);

            if (pr.pierce > 0) {
              pr.pierce--;
            } else {
              this.projectiles.splice(i, 1);
              removed = true;
              break;
            }
          }
        }
        if (removed) continue;
      }
    }

    _updateEnemyProjectiles(dt) {
      const p = this.player;
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;
        ep.life -= dt;
        if (ep.life <= 0) {
          this.enemyProjectiles.splice(i, 1);
          continue;
        }
        const rSum = ep.radius + p.radius - 2;
        if (distSq(ep.x, ep.y, p.x, p.y) <= rSum * rSum) {
          const spd = Math.hypot(ep.vx, ep.vy) || 1;
          this._damagePlayer(ep.damage, ep.vx / spd, ep.vy / spd);
          this.enemyProjectiles.splice(i, 1);
        }
      }
    }

    _updateFireRings(dt) {
      for (let i = this.fireRings.length - 1; i >= 0; i--) {
        const ring = this.fireRings[i];
        ring.radius += ring.speed * dt;

        // Damage enemies touched by expanding flame wave
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (ring.hitIds.has(e.id)) continue;
          const d = Math.hypot(e.x - ring.x, e.y - ring.y);
          if (d <= ring.radius + e.radius) {
            ring.hitIds.add(e.id);
            const nx = (e.x - ring.x) / (d || 1);
            const ny = (e.y - ring.y) / (d || 1);
            this._damageEnemy(e, ring.damage, nx * ring.knockback, ny * ring.knockback, { color: '#ff924c' });
            this._spawnBurst(e.x, e.y, '#ff6f3c', 4, 100);
          }
        }

        if (ring.radius >= ring.maxRadius) {
          this.fireRings.splice(i, 1);
        }
      }
    }

    _updateLightningArcs(dt) {
      for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
        this.lightningArcs[i].life -= dt;
        if (this.lightningArcs[i].life <= 0) {
          this.lightningArcs.splice(i, 1);
        }
      }
    }

    // =======================================================================
    // PICKUPS & XP
    // =======================================================================
    _magnetizeAllGems() {
      for (const pk of this.pickups) {
        if (pk.type === 'xp') pk.magnetized = true;
      }
    }

    _updatePickups(dt) {
      const p = this.player;
      const magnetR = this.getPickupRadius();
      const magnetRSq = magnetR * magnetR;

      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.bob += dt * 4;

        const dx = p.x - pk.x;
        const dy = p.y - pk.y;
        const dSq = dx * dx + dy * dy;

        // Magnetic pull for XP gems (and nearby potions/magnets)
        const pullRadiusSq = pk.type === 'chest' ? 52 * 52 : magnetRSq;
        if (pk.magnetized || dSq < pullRadiusSq) {
          if (pk.type === 'xp') pk.magnetized = true;
          const d = Math.sqrt(dSq) || 1;
          const pullSpd = pk.type === 'chest' ? 190 : 460;
          pk.x += (dx / d) * pullSpd * dt;
          pk.y += (dy / d) * pullSpd * dt;
        }

        const collectR = p.radius + pk.radius + 4;
        if (dSq <= collectR * collectR) {
          this.pickups.splice(i, 1);
          if (pk.type === 'xp') {
            this.sound.playXpGem();
            this._grantXp(pk.value);
          } else if (pk.type === 'potion') {
            const heal = Math.min(pk.value, p.maxHp - p.hp);
            p.hp = Math.min(p.maxHp, p.hp + pk.value);
            this.sound.playPickup('potion');
            this._spawnFloatingText(p.x, p.y - 24, `+${Math.round(heal || pk.value)} HP`, '#44d68c', 15);
            this._spawnBurst(p.x, p.y, '#ff5c72', 12, 130);
          } else if (pk.type === 'magnet') {
            this.sound.playPickup('magnet');
            this._magnetizeAllGems();
            this._spawnFloatingText(p.x, p.y - 26, 'SOUL MAGNET!', '#5ce1e6', 16);
            this._spawnBurst(p.x, p.y, '#5ce1e6', 16, 170);
          } else if (pk.type === 'chest') {
            this.sound.playPickup('chest');
            p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
            this._magnetizeAllGems();
            this._spawnBurst(p.x, p.y, '#ffd43b', 26, 210);
            this._spawnFloatingText(p.x, p.y - 30, 'ANCIENT CHEST!', '#ffe066', 18);
            // Grant an instant level-up draft + bonus heal!
            this.player.level++;
            this._openLevelUpDraft();
            return;
          }
        }
      }
    }

    _grantXp(amount) {
      const p = this.player;
      p.xp += amount;
      let leveled = false;
      while (p.xp >= p.xpToNext) {
        p.xp -= p.xpToNext;
        p.level++;
        p.xpToNext = Math.floor(12 + p.level * 7.5 + Math.pow(p.level, 1.38) * 2.2);
        if (!leveled) {
          leveled = true;
        } else {
          this.pendingLevelUps++;
        }
      }
      if (leveled) {
        this._openLevelUpDraft();
      }
    }

    // =======================================================================
    // FX & UTILITIES
    // =======================================================================
    _findNearestEnemy(x, y, maxRange) {
      let best = null;
      let bestSq = maxRange * maxRange;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d2 = distSq(x, y, e.x, e.y);
        if (d2 < bestSq) {
          bestSq = d2;
          best = e;
        }
      }
      return best;
    }

    _findRandomNearbyEnemy(x, y, maxRange) {
      const rSq = maxRange * maxRange;
      const list = [];
      for (const e of this.enemies) {
        if (e.hp > 0 && distSq(x, y, e.x, e.y) <= rSq) {
          list.push(e);
        }
      }
      if (!list.length) return null;
      return list[Math.floor(Math.random() * list.length)];
    }

    _addShake(duration, intensity) {
      this.shakeTime = Math.max(this.shakeTime, duration);
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    _spawnBurst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
        const a = Math.random() * Math.PI * 2;
        const spd = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2 + Math.random() * 3.2,
          color,
          life: 0.25 + Math.random() * 0.3,
          maxLife: 0.55
        });
      }
    }

    _spawnFloatingText(x, y, text, color, size = 13) {
      if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) this.floatingTexts.shift();
      this.floatingTexts.push({
        x,
        y,
        vy: -42 - Math.random() * 18,
        text,
        color,
        size,
        life: 0.65,
        maxLife: 0.65
      });
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.08, dt);
        pt.vy *= Math.pow(0.08, dt);
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
    }

    _updateFloatingTexts(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    _updateHUD() {
      const p = this.player;
      const xpPct = clamp((p.xp / p.xpToNext) * 100, 0, 100);
      this.ui.xpFill.style.width = `${xpPct}%`;
      this.ui.hudLevel.textContent = String(p.level);

      const hpPct = clamp((p.hp / p.maxHp) * 100, 0, 100);
      this.ui.hpFill.style.width = `${hpPct}%`;
      this.ui.hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

      const dashMax = this.getDashCooldownMax();
      const dashPct = p.dashCooldown <= 0 ? 100 : clamp((1 - p.dashCooldown / dashMax) * 100, 0, 100);
      this.ui.dashFill.style.width = `${dashPct}%`;
      this.ui.dashText.textContent = p.dashCooldown <= 0 ? 'READY' : `${p.dashCooldown.toFixed(1)}s`;

      this.ui.timer.textContent = formatTime(this.elapsed);
      this.ui.waveLabel.textContent = `WAVE ${this.wave}`;
      this.ui.kills.textContent = String(this.kills);

      // Boss health bar
      const activeBoss = this.enemies.find((e) => e.type === 'boss');
      if (activeBoss) {
        this.ui.bossBarWrap.classList.remove('hidden');
        this.ui.bossBarFill.style.width = `${clamp((activeBoss.hp / activeBoss.maxHp) * 100, 0, 100)}%`;
      } else {
        this.ui.bossBarWrap.classList.add('hidden');
      }
    }

    // =======================================================================
    // RENDERING
    // =======================================================================
    _render() {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;

      // Idle camera drift on start screen
      let camX = this.camera.x;
      let camY = this.camera.y;
      if (this.state === 'start') {
        camX = Math.cos(this.globalTime * 0.22) * 160;
        camY = Math.sin(this.globalTime * 0.17) * 120;
      }

      let shakeX = 0;
      let shakeY = 0;
      if (this.shakeTime > 0 && this.state === 'playing') {
        shakeX = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        shakeY = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      }

      const ox = Math.floor(w / 2 - camX + shakeX);
      const oy = Math.floor(h / 2 - camY + shakeY);

      // 1. Scrolling Stone-Tile Crypt Floor
      ctx.save();
      ctx.translate(ox, oy);
      if (this.tilePattern) {
        ctx.fillStyle = this.tilePattern;
        ctx.fillRect(camX - w / 2 - 40, camY - h / 2 - 40, w + 80, h + 80);
      } else {
        ctx.fillStyle = '#151420';
        ctx.fillRect(camX - w / 2 - 40, camY - h / 2 - 40, w + 80, h + 80);
      }

      // 2. Procedural Crypt Landmarks (Floor Runes & Flickering Braziers)
      const visibleBraziers = this._renderCryptDecor(ctx, camX, camY, w, h);

      // 3. Fire Nova Rings (under characters)
      this._renderFireRings(ctx);

      // 4. Pickups (Gems, Potions, Magnets, Chests)
      this._renderPickups(ctx);

      // 5. Enemies
      this._renderEnemies(ctx);

      // 6. Player & Orbiting Blades
      if (this.state !== 'start') {
        this._renderPlayer(ctx);
        this._renderOrbitingBlades(ctx);
      }

      // 7. Projectiles, Enemy Bolts, Chain Lightning
      this._renderProjectiles(ctx);
      this._renderEnemyProjectiles(ctx);
      this._renderLightningArcs(ctx);

      // 8. Particles & Floating Damage Numbers
      this._renderParticles(ctx);
      this._renderFloatingTexts(ctx);

      // 9. Warm Brazier Torch Glows
      for (const bz of visibleBraziers) {
        const flick = 0.88 + Math.sin(this.globalTime * 11 + bz.seed * 20) * 0.12;
        const r = 115 * flick;
        const grad = ctx.createRadialGradient(bz.x, bz.y, 4, bz.x, bz.y, r);
        grad.addColorStop(0, 'rgba(255, 166, 66, 0.24)');
        grad.addColorStop(0.5, 'rgba(255, 102, 34, 0.08)');
        grad.addColorStop(1, 'rgba(255, 80, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bz.x, bz.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 10. Dynamic Radial Lighting & Gothic Vignette (Screen Space)
      this._renderLightingAndVignette(ctx, w, h);

      // 11. Off-screen Indicators for Dropped Chests & Bosses
      if (this.state === 'playing') {
        this._renderOffscreenIndicators(ctx, camX, camY, w, h);
      }
    }

    _renderCryptDecor(ctx, camX, camY, w, h) {
      const cellSize = 320;
      const minGX = Math.floor((camX - w / 2) / cellSize) - 1;
      const maxGX = Math.floor((camX + w / 2) / cellSize) + 1;
      const minGY = Math.floor((camY - h / 2) / cellSize) - 1;
      const maxGY = Math.floor((camY + h / 2) / cellSize) + 1;

      const braziers = [];

      for (let gx = minGX; gx <= maxGX; gx++) {
        for (let gy = minGY; gy <= maxGY; gy++) {
          const h1 = cellHash(gx, gy);
          const cx = gx * cellSize + (0.2 + cellHash(gx + 19, gy - 7) * 0.6) * cellSize;
          const cy = gy * cellSize + (0.2 + cellHash(gx - 13, gy + 29) * 0.6) * cellSize;

          if (h1 < 0.28) {
            // Carved Arcane Floor Rune Circle
            ctx.save();
            ctx.strokeStyle = 'rgba(130, 96, 196, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx, cy, 34, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy, 24, 0, Math.PI * 2);
            ctx.stroke();
            ctx.translate(cx, cy);
            ctx.rotate(h1 * 6);
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2;
              ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
              ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
            }
            ctx.stroke();
            ctx.restore();
          } else if (h1 < 0.5) {
            // Stone Brazier with Animated Flame
            braziers.push({ x: cx, y: cy, seed: h1 });
            ctx.save();
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath();
            ctx.ellipse(cx, cy + 7, 15, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#2d293b';
            ctx.strokeStyle = '#574e6e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            const flicker = Math.sin(this.globalTime * 13 + h1 * 40) * 2;
            ctx.fillStyle = '#ff6d2e';
            ctx.beginPath();
            ctx.arc(cx, cy - 2, 7 + flicker * 0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffe082';
            ctx.beginPath();
            ctx.arc(cx + flicker * 0.25, cy - 3, 3.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (h1 < 0.65) {
            // Cracked Floor Bones / Cobble Accent
            ctx.save();
            ctx.strokeStyle = 'rgba(185, 178, 165, 0.14)';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy - 4);
            ctx.lineTo(cx + 8, cy + 5);
            ctx.moveTo(cx + 6, cy - 7);
            ctx.lineTo(cx - 5, cy + 7);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      return braziers;
    }

    _renderPlayer(ctx) {
      const p = this.player;

      // Dash afterimages
      for (const img of p.afterimages) {
        ctx.save();
        ctx.globalAlpha = img.life * 0.45;
        ctx.fillStyle = '#5ce1e6';
        ctx.beginPath();
        ctx.arc(img.x, img.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      const bob = Math.sin(p.walkPhase) * 2.2;

      // Invulnerability blink
      if (p.invulnTimer > 0 && p.dashTimer <= 0 && Math.floor(this.globalTime * 20) % 2 === 0) {
        ctx.globalAlpha = 0.55;
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle arcane aura beneath player
      const auraGrad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 34);
      auraGrad.addColorStop(0, 'rgba(167, 107, 255, 0.24)');
      auraGrad.addColorStop(1, 'rgba(167, 107, 255, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(p.x, p.y + bob);

      // Cloak body
      ctx.fillStyle = p.hurtFlash > 0.2 ? '#ff6b7a' : '#2a1e47';
      ctx.strokeStyle = '#e8c364';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(13, 11);
      ctx.quadraticCurveTo(0, 15, -13, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hood
      ctx.fillStyle = p.hurtFlash > 0.2 ? '#ff8fa3' : '#3d2c66';
      ctx.beginPath();
      ctx.arc(0, -6, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing Eyes oriented toward facing direction
      const eyeOffX = clamp(p.facingX * 3.2, -3.2, 3.2);
      const eyeOffY = clamp(p.facingY * 2.0, -2.0, 2.0);
      ctx.fillStyle = '#7ce8ff';
      ctx.beginPath();
      ctx.arc(-2.7 + eyeOffX, -6 + eyeOffY, 1.8, 0, Math.PI * 2);
      ctx.arc(2.7 + eyeOffX, -6 + eyeOffY, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Floating Arcane Staff Crystal beside hunter
      const staffX = (p.facingX >= 0 ? 15 : -15);
      const staffY = -2 + Math.sin(this.globalTime * 5) * 2.5;
      ctx.fillStyle = '#c084fc';
      ctx.shadowColor = '#b47cff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(staffX, staffY - 6);
      ctx.lineTo(staffX + 4, staffY);
      ctx.lineTo(staffX, staffY + 6);
      ctx.lineTo(staffX - 4, staffY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();

      // Compact world-space HP bar right beneath player when damaged
      if (p.hp < p.maxHp) {
        const bw = 34;
        const bh = 4;
        const bx = p.x - bw / 2;
        const by = p.y + 22;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = '#e63946';
        ctx.fillRect(bx, by, bw * clamp(p.hp / p.maxHp, 0, 1), bh);
      }
    }

    _renderOrbitingBlades(ctx) {
      const lvl = this.weapons.blades;
      if (lvl <= 0) return;

      const p = this.player;
      const count = [0, 2, 3, 3, 4, 5][lvl];
      const orbitRadius = [0, 68, 78, 84, 92, 102][lvl];

      // Subtle orbit ring
      ctx.save();
      ctx.strokeStyle = 'rgba(124, 232, 255, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, orbitRadius, 0, Math.PI * 2);
      ctx.stroke();

      for (let b = 0; b < count; b++) {
        const ang = this.bladeAngle + (Math.PI * 2 * b) / count;
        const bx = p.x + Math.cos(ang) * orbitRadius;
        const by = p.y + Math.sin(ang) * orbitRadius;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang + Math.PI / 2);

        ctx.shadowColor = '#7ce8ff';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#d9fbff';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;

        // Crescent blade shape
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(10, 0, 0, 14);
        ctx.quadraticCurveTo(3, 0, 0, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    _renderEnemies(ctx) {
      for (const e of this.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);

        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(0, e.radius * 0.85, e.radius * 0.85, e.radius * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        // Charger telegraph arrow
        if (e.type === 'charger' && e.chargeState === 'telegraph') {
          ctx.strokeStyle = 'rgba(255, 77, 109, 0.78)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(e.chargeDirX * 130, e.chargeDirY * 130);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const isFlash = e.hitFlash > 0.25;
        const isSlow = e.slowTimer > 0;

        if (e.type === 'slime') {
          const sx = 1 + Math.sin(e.animPhase) * 0.11;
          const sy = 1 - Math.sin(e.animPhase) * 0.11;
          ctx.scale(sx, sy);
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#58c4dd' : '#3ecf6e';
          ctx.strokeStyle = isFlash ? '#ffffff' : '#1b5e34';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 2, e.radius, Math.PI, 0);
          ctx.quadraticCurveTo(e.radius, e.radius * 0.9, 0, e.radius * 0.85);
          ctx.quadraticCurveTo(-e.radius, e.radius * 0.9, -e.radius, 2);
          ctx.fill();
          ctx.stroke();

          if (!isFlash) {
            ctx.fillStyle = '#0e2416';
            ctx.beginPath();
            ctx.arc(-4.5, -1, 2.2, 0, Math.PI * 2);
            ctx.arc(4.5, -1, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (e.type === 'skeleton') {
          const bob = Math.sin(e.animPhase * 1.2) * 2;
          ctx.translate(0, bob);
          // Ribcage/cloak
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#7cc6e8' : '#3a354a';
          ctx.fillRect(-7, 2, 14, 11);
          // Skull
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#bceeff' : '#ebe4d5';
          ctx.strokeStyle = '#252130';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, -4, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (!isFlash) {
            ctx.fillStyle = '#ff4d6d';
            ctx.beginPath();
            ctx.arc(-3.5, -4, 2.1, 0, Math.PI * 2);
            ctx.arc(3.5, -4, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (e.type === 'bat') {
          const flap = Math.sin(e.animPhase * 2.5) * 7;
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#6ecff6' : '#a836d6';
          ctx.strokeStyle = '#2b0d3b';
          ctx.lineWidth = 1.4;
          // Wings
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-16, -6 + flap);
          ctx.lineTo(-10, 6);
          ctx.lineTo(0, 2);
          ctx.lineTo(10, 6);
          ctx.lineTo(16, -6 + flap);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Body
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
          if (!isFlash) {
            ctx.fillStyle = '#ffe066';
            ctx.fillRect(-3, -2, 2, 2);
            ctx.fillRect(1, -2, 2, 2);
          }
        } else if (e.type === 'charger') {
          const pulse = e.chargeState === 'telegraph' ? 1.1 : 1;
          ctx.scale(pulse, pulse);
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#6ca8cc' : '#58627a';
          ctx.strokeStyle = e.chargeState === 'charge' ? '#ff5768' : '#c0cadb';
          ctx.lineWidth = 2.4;
          // Armored hexagon body
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 - Math.PI / 6;
            const px = Math.cos(a) * e.radius;
            const py = Math.sin(a) * e.radius;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Horns
          ctx.strokeStyle = '#e5e7eb';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-10, -14);
          ctx.lineTo(-16, -24);
          ctx.moveTo(10, -14);
          ctx.lineTo(16, -24);
          ctx.stroke();

          // Visor slit
          if (!isFlash) {
            ctx.fillStyle = e.chargeState === 'stalk' ? '#ff9f43' : '#ff3b5c';
            ctx.fillRect(-8, -4, 16, 4);
          }
        } else if (e.type === 'boss') {
          // Boss Necromancer
          const auraR = e.radius + 14 + Math.sin(this.globalTime * 5) * 4;
          const bGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, auraR);
          bGrad.addColorStop(0, 'rgba(180, 48, 255, 0.45)');
          bGrad.addColorStop(1, 'rgba(180, 48, 255, 0)');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.arc(0, 0, auraR, 0, Math.PI * 2);
          ctx.fill();

          // Robes
          ctx.fillStyle = isFlash ? '#ffffff' : isSlow ? '#4c8fb8' : '#2d1047';
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -30);
          ctx.lineTo(24, 22);
          ctx.quadraticCurveTo(0, 30, -24, 22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Crowned Lich Skull
          ctx.fillStyle = isFlash ? '#ffffff' : '#ede4f5';
          ctx.beginPath();
          ctx.arc(0, -10, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Gold Crown Spikes
          ctx.fillStyle = '#e8c364';
          ctx.beginPath();
          ctx.moveTo(-11, -20);
          ctx.lineTo(-8, -31);
          ctx.lineTo(-2, -23);
          ctx.lineTo(0, -34);
          ctx.lineTo(2, -23);
          ctx.lineTo(8, -31);
          ctx.lineTo(11, -20);
          ctx.closePath();
          ctx.fill();

          if (!isFlash) {
            ctx.fillStyle = '#ff2a55';
            ctx.shadowColor = '#ff2a55';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(-4.5, -10, 2.8, 0, Math.PI * 2);
            ctx.arc(4.5, -10, 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        // Mini HP bar for tough damaged enemies
        if (e.hp < e.maxHp && (e.type === 'charger' || e.type === 'boss')) {
          const bw = e.type === 'boss' ? 54 : 30;
          const by = -e.radius - 12;
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-bw / 2, by, bw, 4);
          ctx.fillStyle = e.type === 'boss' ? '#ff4d6d' : '#ffa94d';
          ctx.fillRect(-bw / 2, by, bw * clamp(e.hp / e.maxHp, 0, 1), 4);
        }

        ctx.restore();
      }
    }

    _renderPickups(ctx) {
      for (const pk of this.pickups) {
        const yOff = Math.sin(pk.bob) * 2.5;
        ctx.save();
        ctx.translate(pk.x, pk.y + yOff);

        if (pk.type === 'xp') {
          const col = pk.tier === 3 ? '#d980fa' : pk.tier === 2 ? '#4dabf7' : '#51cf66';
          ctx.shadowColor = col;
          ctx.shadowBlur = 8;
          ctx.fillStyle = col;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          const r = pk.radius;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.78, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.78, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (pk.type === 'potion') {
          ctx.shadowColor = '#ff4d6d';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ff4d6d';
          ctx.strokeStyle = '#ffd6de';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 2, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e8c364';
          ctx.fillRect(-3, -9, 6, 4);
        } else if (pk.type === 'magnet') {
          ctx.shadowColor = '#5ce1e6';
          ctx.shadowBlur = 14;
          ctx.strokeStyle = '#5ce1e6';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, 7.5, Math.PI, 0);
          ctx.lineTo(7.5, 6);
          ctx.moveTo(-7.5, 0);
          ctx.lineTo(-7.5, 6);
          ctx.stroke();
          ctx.fillStyle = '#ff5c72';
          ctx.fillRect(-9.5, 4, 4, 4);
          ctx.fillRect(5.5, 4, 4, 4);
        } else if (pk.type === 'chest') {
          const pulse = 1 + Math.sin(this.globalTime * 6) * 0.08;
          ctx.scale(pulse, pulse);
          ctx.shadowColor = '#ffd43b';
          ctx.shadowBlur = 20;
          ctx.fillStyle = '#7c4a15';
          ctx.strokeStyle = '#f8d262';
          ctx.lineWidth = 2.4;
          ctx.fillRect(-14, -10, 28, 20);
          ctx.strokeRect(-14, -10, 28, 20);
          ctx.fillStyle = '#f8d262';
          ctx.fillRect(-14, -2, 28, 4);
          ctx.fillRect(-3, -4, 6, 8);
        }

        ctx.restore();
      }
    }

    _renderProjectiles(ctx) {
      for (const pr of this.projectiles) {
        ctx.save();
        ctx.translate(pr.x, pr.y);
        const ang = Math.atan2(pr.vy, pr.vx);
        ctx.rotate(ang);

        if (pr.kind === 'frost') {
          ctx.shadowColor = '#74d7ff';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#c8f4ff';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-4, 5.5);
          ctx.lineTo(-9, 0);
          ctx.lineTo(-4, -5.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.shadowColor = '#b47cff';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#f3e8ff';
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(-5, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _renderEnemyProjectiles(ctx) {
      for (const ep of this.enemyProjectiles) {
        ctx.save();
        ctx.shadowColor = '#ff3b6b';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ff3b6b';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd1dc';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderFireRings(ctx) {
      for (const ring of this.fireRings) {
        const progress = clamp(ring.radius / ring.maxRadius, 0, 1);
        const alpha = (1 - progress) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ff5a1f';
        ctx.shadowColor = '#ff922b';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 14 * (1 - progress * 0.55);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 4 * (1 - progress * 0.5);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderLightningArcs(ctx) {
      for (const arc of this.lightningArcs) {
        const alpha = clamp(arc.life / arc.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffe066';
        ctx.shadowColor = '#ffd43b';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3.2;
        ctx.lineJoin = 'round';

        ctx.beginPath();
        for (let i = 0; i < arc.points.length - 1; i++) {
          const a = arc.points[i];
          const b = arc.points[i + 1];
          const steps = 4;
          ctx.moveTo(a.x, a.y);
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const jx = (Math.random() - 0.5) * 18;
            const jy = (Math.random() - 0.5) * 18;
            ctx.lineTo(a.x + (b.x - a.x) * t + jx, a.y + (b.y - a.y) * t + jy);
          }
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderParticles(ctx) {
      for (const pt of this.particles) {
        ctx.save();
        ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderFloatingTexts(ctx) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
        ctx.font = `700 ${ft.size}px 'Cascadia Mono', Consolas, monospace`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();
    }

    _renderLightingAndVignette(ctx, w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const flicker = Math.sin(this.globalTime * 7.5) * 10;
      const outerR = Math.hypot(w, h) * 0.62;
      const innerR = Math.min(w, h) * 0.24 + flicker;

      const grad = ctx.createRadialGradient(cx, cy, Math.max(40, innerR), cx, cy, outerR);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.58, 'rgba(6, 4, 14, 0.32)');
      grad.addColorStop(1, 'rgba(3, 2, 8, 0.84)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle warm torchlight halo around center player
      if (this.state !== 'start') {
        const lantern = ctx.createRadialGradient(cx, cy, 8, cx, cy, 220);
        lantern.addColorStop(0, 'rgba(255, 222, 160, 0.06)');
        lantern.addColorStop(1, 'rgba(255, 222, 160, 0)');
        ctx.fillStyle = lantern;
        ctx.fillRect(0, 0, w, h);
      }

      // Red hurt vignette flash
      if (this.damageVignette > 0) {
        const dGrad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.22, cx, cy, outerR);
        dGrad.addColorStop(0, 'rgba(220, 20, 45, 0)');
        dGrad.addColorStop(1, `rgba(220, 20, 45, ${this.damageVignette * 0.55})`);
        ctx.fillStyle = dGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Level-up golden pulse
      if (this.levelFlash > 0) {
        ctx.fillStyle = `rgba(232, 195, 100, ${this.levelFlash * 0.16})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    _renderOffscreenIndicators(ctx, camX, camY, w, h) {
      const margin = 46;
      const targets = [];

      for (const pk of this.pickups) {
        if (pk.type === 'chest') targets.push({ x: pk.x, y: pk.y, color: '#ffd43b', label: 'CHEST' });
      }
      for (const e of this.enemies) {
        if (e.type === 'boss') targets.push({ x: e.x, y: e.y, color: '#ff4d6d', label: 'BOSS' });
      }

      for (const t of targets) {
        const sx = w / 2 + (t.x - camX);
        const sy = h / 2 + (t.y - camY);
        if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) continue;

        const ang = Math.atan2(sy - h / 2, sx - w / 2);
        const ix = clamp(sx, margin, w - margin);
        const iy = clamp(sy, margin + 28, h - margin);

        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(ang);
        ctx.fillStyle = t.color;
        ctx.shadowColor = t.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, 7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, -7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Boot game when DOM is ready
  window.addEventListener('DOMContentLoaded', () => {
    new CryptSurvivorGame();
  });
})();
