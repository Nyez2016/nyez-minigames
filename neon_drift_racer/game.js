(() => {
  'use strict';

  // ==================== CONSTANTS & STORAGE ====================
  const TOTAL_LAPS = 3;
  const NUM_CHECKPOINTS = 8;
  const STORAGE_KEY = 'neon_drift_best_laps_v1';
  const SPEED_TO_KMH = 0.42;

  function loadBestLaps() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveBestLap(trackId, ms) {
    try {
      const data = loadBestLaps();
      if (!data[trackId] || ms < data[trackId]) {
        data[trackId] = ms;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      }
    } catch (e) {
      // Ignore storage errors in restricted environments
    }
    return false;
  }

  function formatTime(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return '--:--.--';
    const totalCs = Math.floor(ms / 10);
    const cs = totalCs % 100;
    const totalSec = Math.floor(totalCs / 100);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return (
      String(min).padStart(2, '0') + ':' +
      String(sec).padStart(2, '0') + '.' +
      String(cs).padStart(2, '0')
    );
  }

  function getOrdinal(n) {
    if (n === 1) return 'ST';
    if (n === 2) return 'ND';
    if (n === 3) return 'RD';
    return 'TH';
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // ==================== TRACK DEFINITIONS ====================
  const TRACK_DEFS = [
    {
      id: 'neon_loop',
      name: 'NEON LOOP',
      difficulty: 'ROOKIE',
      diffClass: 'diff-easy',
      desc: 'Wide sweeping oval with a flowing synthwave S-curve. Built for chained drifts.',
      roadWidth: 184,
      primary: '#00f3ff',
      secondary: '#ff2a85',
      gridTint: 'rgba(0, 243, 255, 0.08)',
      boostPadFracs: [0.09, 0.42, 0.76],
      isFigure8: false,
      controlPoints: [
        [980, 420],
        [1480, 420],
        [1920, 435],
        [2260, 580],
        [2350, 880],
        [2140, 1130],
        [1820, 1120],
        [1600, 1340],
        [1300, 1490],
        [840, 1470],
        [500, 1300],
        [410, 950],
        [530, 580]
      ]
    },
    {
      id: 'cyber_circuit',
      name: 'CYBER CIRCUIT',
      difficulty: 'PRO',
      diffClass: 'diff-med',
      desc: 'Technical neon GP layout featuring hairpins, infield switchbacks, and double apexes.',
      roadWidth: 168,
      primary: '#39ff14',
      secondary: '#b537f2',
      gridTint: 'rgba(181, 55, 242, 0.09)',
      boostPadFracs: [0.08, 0.34, 0.62, 0.87],
      isFigure8: false,
      controlPoints: [
        [780, 380],
        [1380, 380],
        [1980, 390],
        [2340, 540],
        [2360, 840],
        [2040, 960],
        [1700, 840],
        [1480, 1020],
        [1740, 1260],
        [2200, 1300],
        [2260, 1600],
        [1940, 1730],
        [1460, 1700],
        [1120, 1440],
        [740, 1620],
        [400, 1420],
        [380, 1080],
        [610, 880],
        [430, 590]
      ]
    },
    {
      id: 'hyper_fig8',
      name: 'HYPER FIGURE-8',
      difficulty: 'EXPERT',
      diffClass: 'diff-hard',
      desc: 'High-speed dual-loop crossover with a glowing central intersection chicane.',
      roadWidth: 174,
      primary: '#ffc400',
      secondary: '#ff2a85',
      gridTint: 'rgba(255, 42, 133, 0.09)',
      boostPadFracs: [0.06, 0.30, 0.56, 0.81],
      isFigure8: true,
      controlPoints: [
        [680, 470],
        [1060, 520],
        [1260, 740],
        [1400, 1000],
        [1560, 1260],
        [1850, 1520],
        [2240, 1470],
        [2420, 1130],
        [2330, 710],
        [1970, 510],
        [1630, 720],
        [1400, 1000],
        [1160, 1280],
        [850, 1520],
        [470, 1440],
        [340, 1060],
        [440, 640]
      ]
    }
  ];

  // ==================== SPLINE & TRACK BUILDER ====================
  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return [
      0.5 * (
        (2 * p1[0]) +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
      ),
      0.5 * (
        (2 * p1[1]) +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
      )
    ];
  }

  function buildTrack(def) {
    const pts = def.controlPoints;
    const m = pts.length;
    const dense = [];
    const subSteps = 32;
    for (let i = 0; i < m; i++) {
      const p0 = pts[(i - 1 + m) % m];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % m];
      const p3 = pts[(i + 2) % m];
      for (let s = 0; s < subSteps; s++) {
        dense.push(catmullRom(p0, p1, p2, p3, s / subSteps));
      }
    }

    // Arc-length parameterization for uniform spacing
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 1; i <= dense.length; i++) {
      const a = dense[i - 1];
      const b = dense[i % dense.length];
      totalLen += Math.hypot(b[0] - a[0], b[1] - a[1]);
      cumLen.push(totalLen);
    }

    const N = 320;
    const rawSamples = [];
    let seg = 0;
    for (let k = 0; k < N; k++) {
      const target = (k / N) * totalLen;
      while (seg < dense.length - 1 && cumLen[seg + 1] < target) seg++;
      const segStart = cumLen[seg];
      const segEnd = cumLen[seg + 1];
      const frac = segEnd > segStart ? (target - segStart) / (segEnd - segStart) : 0;
      const a = dense[seg];
      const b = dense[(seg + 1) % dense.length];
      rawSamples.push({
        x: a[0] + (b[0] - a[0]) * frac,
        y: a[1] + (b[1] - a[1]) * frac
      });
    }

    // Normalize bounds with generous padding for offscreen canvases
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of rawSamples) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const pad = def.roadWidth + 160;
    const offsetX = pad - minX;
    const offsetY = pad - minY;
    const worldW = Math.ceil(maxX - minX + pad * 2);
    const worldH = Math.ceil(maxY - minY + pad * 2);

    const spline = rawSamples.map((p) => ({
      x: p.x + offsetX,
      y: p.y + offsetY,
      tx: 1,
      ty: 0,
      nx: 0,
      ny: 1,
      angle: 0,
      curvature: 0
    }));

    // Tangents, normals, angles, and signed curvature
    for (let i = 0; i < N; i++) {
      const prev = spline[(i - 1 + N) % N];
      const next = spline[(i + 1) % N];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      spline[i].tx = dx / len;
      spline[i].ty = dy / len;
      spline[i].nx = -spline[i].ty;
      spline[i].ny = spline[i].tx;
      spline[i].angle = Math.atan2(spline[i].ty, spline[i].tx);
    }

    for (let i = 0; i < N; i++) {
      const prev = spline[(i - 3 + N) % N];
      const next = spline[(i + 3) % N];
      spline[i].curvature = wrapAngle(next.angle - prev.angle);
    }

    // Checkpoints
    const checkpoints = [];
    for (let c = 0; c < NUM_CHECKPOINTS; c++) {
      const idx = Math.floor((c / NUM_CHECKPOINTS) * N);
      checkpoints.push({
        id: c,
        idx,
        x: spline[idx].x,
        y: spline[idx].y,
        nx: spline[idx].nx,
        ny: spline[idx].ny
      });
    }

    // Boost pads
    const boostPads = def.boostPadFracs.map((f, idx) => {
      const sIdx = Math.floor(f * N) % N;
      const p = spline[sIdx];
      return {
        id: idx,
        idx: sIdx,
        x: p.x,
        y: p.y,
        angle: p.angle,
        width: 56,
        length: 92
      };
    });

    const track = {
      def,
      spline,
      N,
      totalLen,
      roadWidth: def.roadWidth,
      halfWidth: def.roadWidth * 0.5,
      worldW,
      worldH,
      checkpoints,
      boostPads,
      trackCanvas: null,
      skidCanvas: null,
      skidCtx: null
    };

    bakeTrackCanvas(track);
    return track;
  }

  function traceSplinePath(ctx, spline) {
    ctx.beginPath();
    ctx.moveTo(spline[0].x, spline[0].y);
    for (let i = 1; i < spline.length; i++) {
      ctx.lineTo(spline[i].x, spline[i].y);
    }
    ctx.closePath();
  }

  function bakeTrackCanvas(track) {
    const canvas = document.createElement('canvas');
    canvas.width = track.worldW;
    canvas.height = track.worldH;
    const ctx = canvas.getContext('2d');

    const { spline, roadWidth, halfWidth, def } = track;

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Soft wide neon outer aura
    traceSplinePath(ctx, spline);
    ctx.strokeStyle = def.primary;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = roadWidth + 52;
    ctx.stroke();

    ctx.globalAlpha = 0.22;
    ctx.lineWidth = roadWidth + 28;
    ctx.stroke();

    // 2. Crisp neon outer guard rail
    ctx.globalAlpha = 1;
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = roadWidth + 14;
    ctx.stroke();

    // 3. Hot white-neon inner core of rail
    ctx.strokeStyle = '#e8fdff';
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = roadWidth + 5;
    ctx.stroke();

    // 4. Asphalt deck (drawn OVER rails so Figure-8 crossing stays seamlessly open!)
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#110f26';
    ctx.lineWidth = roadWidth - 2;
    ctx.stroke();

    // 5. Inner racing tarmac surface
    ctx.strokeStyle = '#171433';
    ctx.lineWidth = roadWidth - 18;
    ctx.stroke();

    // 6. Subtle neon shoulder inset lines
    ctx.strokeStyle = def.secondary;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let i = 0; i < spline.length; i++) {
        const p = spline[i];
        const x = p.x + p.nx * (halfWidth - 12) * side;
        const y = p.y + p.ny * (halfWidth - 12) * side;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // 7. Apex curb strips on tight corners
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < spline.length; i++) {
      const p = spline[i];
      if (Math.abs(p.curvature) > 0.19) {
        const side = p.curvature > 0 ? 1 : -1;
        const next = spline[(i + 1) % spline.length];
        const x1 = p.x + p.nx * (halfWidth - 5) * side;
        const y1 = p.y + p.ny * (halfWidth - 5) * side;
        const x2 = next.x + next.nx * (halfWidth - 5) * side;
        const y2 = next.y + next.ny * (halfWidth - 5) * side;
        ctx.strokeStyle = i % 2 === 0 ? def.secondary : '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    // 8. Center dashed guide line
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 26]);
    traceSplinePath(ctx, spline);
    ctx.stroke();
    ctx.restore();

    // 9. Periodic directional neon chevrons painted on asphalt
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 3;
    for (let i = 10; i < spline.length; i += 20) {
      const p = spline[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.moveTo(-10, -18);
      ctx.lineTo(10, 0);
      ctx.lineTo(-10, 18);
      ctx.stroke();
      ctx.restore();
    }

    // 10. Subtle checkpoint floor markers (gates 1..7)
    for (let c = 1; c < track.checkpoints.length; c++) {
      const cp = track.checkpoints[c];
      const sp = spline[cp.idx];
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = def.secondary;
      ctx.fillRect(-3, -halfWidth + 8, 6, roadWidth - 16);
      ctx.restore();
    }

    // 11. Start / Finish Checkered Line + Neon Pylons
    const sf = spline[0];
    ctx.save();
    ctx.translate(sf.x, sf.y);
    ctx.rotate(sf.angle);
    ctx.globalAlpha = 1;

    const cols = 2;
    const rows = 12;
    const cellW = 10;
    const cellH = (roadWidth - 12) / rows;
    const startY = -(roadWidth - 12) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#181434';
        ctx.fillRect(-cellW + c * cellW, startY + r * cellH, cellW, cellH);
      }
    }

    // Glowing start line edge bars
    ctx.fillStyle = def.primary;
    ctx.shadowColor = def.primary;
    ctx.shadowBlur = 16;
    ctx.fillRect(-cellW - 3, startY, 3, roadWidth - 12);
    ctx.fillRect(cellW, startY, 3, roadWidth - 12);

    // Side pylons
    ctx.fillStyle = def.secondary;
    ctx.shadowColor = def.secondary;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, -halfWidth - 8, 9, 0, Math.PI * 2);
    ctx.arc(0, halfWidth + 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    track.trackCanvas = canvas;

    // Persistent tire skid marks layer
    const skidCanvas = document.createElement('canvas');
    skidCanvas.width = track.worldW;
    skidCanvas.height = track.worldH;
    track.skidCanvas = skidCanvas;
    track.skidCtx = skidCanvas.getContext('2d');
  }

  function clearSkidMarks(track) {
    if (track && track.skidCtx) {
      track.skidCtx.clearRect(0, 0, track.worldW, track.worldH);
    }
  }

  // ==================== PROCEDURAL WEB AUDIO SFX ====================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.ready = false;

      // Engine nodes
      this.engOsc1 = null;
      this.engOsc2 = null;
      this.engFilter = null;
      this.engGain = null;

      // Drift screech nodes
      this.screechFilter = null;
      this.screechGain = null;
    }

    init() {
      if (this.ready) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.7;
        this.master.connect(this.ctx.destination);

        // --- Engine synthesizer ---
        this.engOsc1 = this.ctx.createOscillator();
        this.engOsc2 = this.ctx.createOscillator();
        this.engOsc1.type = 'sawtooth';
        this.engOsc2.type = 'triangle';
        this.engOsc1.frequency.value = 60;
        this.engOsc2.frequency.value = 30;

        this.engFilter = this.ctx.createBiquadFilter();
        this.engFilter.type = 'lowpass';
        this.engFilter.frequency.value = 260;
        this.engFilter.Q.value = 2.5;

        this.engGain = this.ctx.createGain();
        this.engGain.gain.value = 0;

        this.engOsc1.connect(this.engFilter);
        this.engOsc2.connect(this.engFilter);
        this.engFilter.connect(this.engGain);
        this.engGain.connect(this.master);

        this.engOsc1.start();
        this.engOsc2.start();

        // --- Tire screech filtered white noise ---
        const bufSize = this.ctx.sampleRate * 2;
        const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseSrc = this.ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        noiseSrc.loop = true;

        this.screechFilter = this.ctx.createBiquadFilter();
        this.screechFilter.type = 'bandpass';
        this.screechFilter.frequency.value = 1150;
        this.screechFilter.Q.value = 6.5;

        this.screechGain = this.ctx.createGain();
        this.screechGain.gain.value = 0;

        noiseSrc.connect(this.screechFilter);
        this.screechFilter.connect(this.screechGain);
        this.screechGain.connect(this.master);
        noiseSrc.start();

        this.ready = true;
      } catch (e) {
        this.ready = false;
      }
    }

    setMuted(m) {
      this.muted = m;
      if (this.ready && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, now, 0.03);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    updateContinuous(active, speedNorm, isBoosting, driftIntensity, driftCharge) {
      if (!this.ready) return;
      const now = this.ctx.currentTime;

      if (!active || this.muted) {
        this.engGain.gain.setTargetAtTime(0, now, 0.06);
        this.screechGain.gain.setTargetAtTime(0, now, 0.04);
        return;
      }

      const boostExtra = isBoosting ? 42 : 0;
      const baseFreq = 54 + speedNorm * 135 + boostExtra;
      this.engOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
      this.engOsc2.frequency.setTargetAtTime(baseFreq * 0.502, now, 0.05);
      this.engFilter.frequency.setTargetAtTime(220 + speedNorm * 680 + (isBoosting ? 420 : 0), now, 0.05);
      this.engGain.gain.setTargetAtTime(0.055 + speedNorm * 0.04 + (isBoosting ? 0.025 : 0), now, 0.05);

      const sVol = clamp(driftIntensity, 0, 1) * 0.085;
      this.screechGain.gain.setTargetAtTime(sVol, now, 0.04);
      this.screechFilter.frequency.setTargetAtTime(980 + driftCharge * 750, now, 0.05);
    }

    playCountdown(isGo) {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isGo ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(isGo ? 880 : 440, now);
      if (isGo) {
        osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.14);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isGo ? 0.18 : 0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.42 : 0.22));

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + (isGo ? 0.45 : 0.25));
    }

    playBoost(tier = 1) {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;

      // Swept noise whoosh
      const dur = 0.48 + tier * 0.1;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2.2;
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(2400 + tier * 400, now + dur * 0.65);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.master);
      src.start(now);

      // Synth turbo punch chord
      const freqs = tier >= 3 ? [330, 495, 660] : tier === 2 ? [293.66, 440] : [261.63, 392];
      freqs.forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.65, now + 0.34);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.07, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.4);
      });
    }

    playBoostPad() {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 1046.5];
      notes.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const t = now + idx * 0.045;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    }

    playLap(isBest, isFinal) {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = isFinal
        ? [587.33, 739.99, 880, 1174.66]
        : isBest
          ? [523.25, 659.25, 783.99, 1046.5]
          : [440, 554.37, 659.25];

      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const t = now + i * 0.075;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }

    playCollision(intensity = 0.5) {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
      g.gain.setValueAtTime(clamp(intensity, 0.2, 1) * 0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playFinish(rank) {
      if (!this.ready || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = rank === 1
        ? [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5]
        : [392, 493.88, 587.33, 783.99];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const t = now + i * 0.095;
        osc.type = 'sawtooth';
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = 2200;

        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + (i === notes.length - 1 ? 0.65 : 0.28));

        osc.connect(filt);
        filt.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }
  }

  // ==================== RACER / CAR ENTITY ====================
  const RIVAL_PRESETS = [
    { name: 'VEX', color: '#ff2a85', accent: '#ff9cc7', skill: 0.96, lane: -26, lookahead: 11 },
    { name: 'KAIRO', color: '#39ff14', accent: '#c3ffb6', skill: 0.92, lane: 24, lookahead: 13 },
    { name: 'NOVA', color: '#ffc400', accent: '#fff0a6', skill: 0.88, lane: -6, lookahead: 10 }
  ];

  function createRacer(opts) {
    return {
      id: opts.id,
      name: opts.name,
      isPlayer: opts.isPlayer,
      color: opts.color,
      accent: opts.accent,
      skill: opts.skill || 1,
      baseLane: opts.lane || 0,
      laneOffset: opts.lane || 0,
      laneTimer: Math.random() * 2,
      lookahead: opts.lookahead || 12,

      // Physics
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      visualYawOffset: 0,
      speed: 0,
      radius: 14,

      // Drift & Boost
      isDrifting: false,
      driftDir: 0,
      driftCharge: 0,
      boostTimer: 0,
      boostPower: 0,
      boostPadCooldown: 0,
      wallCooldown: 0,

      // Progress & Timing
      splineIdx: 0,
      lap: 1,
      nextCp: 1,
      lapStartMs: 0,
      bestLapMs: Infinity,
      finished: false,
      finishTimeMs: 0,
      wrongWayTimer: 0,

      // Visual trail
      trail: [],
      prevRearL: null,
      prevRearR: null
    };
  }

  function placeRacersOnGrid(track, racers) {
    const { spline, N } = track;
    // Grid slots behind start line: 2 columns x 2 rows; player starts P4 (or P3) for fun overtakes
    const slots = [
      { idxOffset: -5, lateral: -28 },
      { idxOffset: -8, lateral: 28 },
      { idxOffset: -11, lateral: -28 },
      { idxOffset: -14, lateral: 28 }
    ];

    racers.forEach((car, i) => {
      const slot = slots[i % slots.length];
      const idx = (N + slot.idxOffset) % N;
      const p = spline[idx];
      car.x = p.x + p.nx * slot.lateral;
      car.y = p.y + p.ny * slot.lateral;
      car.vx = 0;
      car.vy = 0;
      car.speed = 0;
      car.angle = p.angle;
      car.visualYawOffset = 0;
      car.splineIdx = idx;
      car.lap = 1;
      car.nextCp = 1;
      car.lapStartMs = 0;
      car.bestLapMs = Infinity;
      car.finished = false;
      car.finishTimeMs = 0;
      car.isDrifting = false;
      car.driftDir = 0;
      car.driftCharge = 0;
      car.boostTimer = 0;
      car.boostPower = 0;
      car.boostPadCooldown = 0;
      car.wallCooldown = 0;
      car.wrongWayTimer = 0;
      car.trail = [];
      car.prevRearL = null;
      car.prevRearR = null;
    });
  }

  // Local spline projection (crucial so Figure-8 crossing never jumps branches!)
  function findNearestSplineIdx(track, x, y, prevIdx) {
    const { spline, N } = track;
    let bestIdx = prevIdx;
    let bestDistSq = Infinity;

    for (let offset = -16; offset <= 24; offset++) {
      const idx = (prevIdx + offset + N) % N;
      const dx = x - spline[idx].x;
      const dy = y - spline[idx].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }

    // Fallback global search only if wildly displaced
    const maxLocalSq = (track.halfWidth * 2.8) ** 2;
    if (bestDistSq > maxLocalSq) {
      for (let i = 0; i < N; i++) {
        const dx = x - spline[i].x;
        const dy = y - spline[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
    }

    return { idx: bestIdx, dist: Math.sqrt(bestDistSq) };
  }

  function getRaceProgressScore(car, N) {
    if (car.finished) {
      return 1e9 - car.finishTimeMs;
    }
    let frac;
    if (car.nextCp === 1 && car.splineIdx > N * 0.75) {
      frac = (car.splineIdx - N) / N;
    } else {
      frac = car.splineIdx / N;
    }
    return (car.lap - 1) + frac;
  }

  // ==================== PARTICLES & FX ====================
  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    clear() {
      this.particles.length = 0;
    }

    emit(x, y, vx, vy, color, size, life) {
      if (this.particles.length > 420) return;
      this.particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
    }

    emitBurst(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, lifeMin, lifeMax, baseAngle = null, spread = Math.PI * 2) {
      for (let i = 0; i < count; i++) {
        const ang = baseAngle !== null
          ? baseAngle + (Math.random() - 0.5) * spread
          : Math.random() * Math.PI * 2;
        const spd = lerp(speedMin, speedMax, Math.random());
        this.emit(
          x,
          y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          color,
          lerp(sizeMin, sizeMax, Math.random()),
          lerp(lifeMin, lifeMax, Math.random())
        );
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.25, dt);
        p.vy *= Math.pow(0.25, dt);
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of this.particles) {
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ==================== MAIN GAME CONTROLLER ====================
  class NeonDriftGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.minimapCanvas = document.getElementById('minimapCanvas');
      this.minimapCtx = this.minimapCanvas.getContext('2d');

      this.sound = new SoundEngine();
      this.particles = new ParticleSystem();

      // Prebuild all 3 tracks
      this.tracks = TRACK_DEFS.map(buildTrack);
      this.selectedTrackIdx = 0;
      this.track = this.tracks[0];

      // State: 'title' | 'countdown' | 'racing' | 'paused' | 'finished'
      this.state = 'title';
      this.racers = [];
      this.player = null;

      // Timing
      this.raceElapsedMs = 0;
      this.countdownTimer = 0;
      this.lastCountdownDigit = -1;
      this.goHideTimer = 0;
      this.animTime = 0;
      this.newRecordAchieved = false;

      // Camera
      this.camX = 0;
      this.camY = 0;
      this.camZoom = 1;
      this.shakeMag = 0;

      // Speed lines
      this.speedLines = Array.from({ length: 34 }, () => ({
        angle: Math.random() * Math.PI * 2,
        dist: 0.32 + Math.random() * 0.55,
        len: 45 + Math.random() * 90,
        speed: 1.2 + Math.random() * 1.6
      }));

      // Toast banner
      this.toastTimer = 0;

      // Input state
      this.keys = {};
      this.prevDriftHeld = false;

      this.cacheDOM();
      this.buildTrackSelectorUI();
      this.bindEvents();
      this.resize();
      this.initDemoMode();

      this.lastFrameTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    cacheDOM() {
      this.dom = {
        hud: document.getElementById('hud'),
        hudPos: document.getElementById('hudPos'),
        hudPosSuffix: document.getElementById('hudPosSuffix'),
        hudLap: document.getElementById('hudLap'),
        hudTrackName: document.getElementById('hudTrackName'),
        hudLapTime: document.getElementById('hudLapTime'),
        hudBestLap: document.getElementById('hudBestLap'),
        hudSpeed: document.getElementById('hudSpeed'),
        hudSpeedBar: document.getElementById('hudSpeedBar'),
        hudBoostBar: document.getElementById('hudBoostBar'),
        hudBoostState: document.getElementById('hudBoostState'),
        countdown: document.getElementById('countdownDisplay'),
        bannerToast: document.getElementById('bannerToast'),
        wrongWay: document.getElementById('wrongWayAlert'),
        muteIcon: document.getElementById('muteIcon'),
        btnMute: document.getElementById('btnMute'),
        btnPause: document.getElementById('btnPause'),
        btnRestartHud: document.getElementById('btnRestartHud'),
        btnTitleMute: document.getElementById('btnTitleMute'),

        titleScreen: document.getElementById('titleScreen'),
        trackGrid: document.getElementById('trackGrid'),
        btnStartRace: document.getElementById('btnStartRace'),

        pauseScreen: document.getElementById('pauseScreen'),
        pauseTrackLabel: document.getElementById('pauseTrackLabel'),
        btnResume: document.getElementById('btnResume'),
        btnPauseRestart: document.getElementById('btnPauseRestart'),
        btnPauseMenu: document.getElementById('btnPauseMenu'),

        finishScreen: document.getElementById('finishScreen'),
        finishTrackName: document.getElementById('finishTrackName'),
        finishRankBadge: document.getElementById('finishRankBadge'),
        finishRecordBadge: document.getElementById('finishRecordBadge'),
        finishTotalTime: document.getElementById('finishTotalTime'),
        finishBestLap: document.getElementById('finishBestLap'),
        finishTrackRecord: document.getElementById('finishTrackRecord'),
        standingsList: document.getElementById('standingsList'),
        btnRaceAgain: document.getElementById('btnRaceAgain'),
        btnChangeTrack: document.getElementById('btnChangeTrack')
      };
    }

    buildTrackSelectorUI() {
      const bests = loadBestLaps();
      this.dom.trackGrid.innerHTML = '';

      this.tracks.forEach((track, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'track-card' + (idx === this.selectedTrackIdx ? ' selected' : '');
        card.dataset.idx = String(idx);

        const bestStr = bests[track.def.id] ? formatTime(bests[track.def.id]) : '--:--.--';

        card.innerHTML = `
          <canvas class="track-preview-canvas" width="240" height="106"></canvas>
          <div class="track-card-top">
            <span class="track-card-name">${track.def.name}</span>
            <span class="diff-badge ${track.def.diffClass}">${track.def.difficulty}</span>
          </div>
          <p class="track-card-desc">${track.def.desc}</p>
          <div class="track-card-best">BEST LAP: <span class="best-lap-text">${bestStr}</span></div>
        `;

        card.addEventListener('click', () => {
          this.sound.init();
          this.selectTrack(idx);
        });

        this.dom.trackGrid.appendChild(card);
        const previewCanvas = card.querySelector('.track-preview-canvas');
        this.renderTrackPreview(previewCanvas, track);
      });
    }

    refreshTrackBestLabels() {
      const bests = loadBestLaps();
      const cards = this.dom.trackGrid.querySelectorAll('.track-card');
      cards.forEach((card, idx) => {
        const id = this.tracks[idx].def.id;
        const el = card.querySelector('.best-lap-text');
        if (el) {
          el.textContent = bests[id] ? formatTime(bests[id]) : '--:--.--';
        }
      });
    }

    renderTrackPreview(canvas, track) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle preview grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const pad = 16;
      const scale = Math.min((w - pad * 2) / track.worldW, (h - pad * 2) / track.worldH);
      const ox = (w - track.worldW * scale) * 0.5;
      const oy = (h - track.worldH * scale) * 0.5;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Outer glow
      traceSplinePath(ctx, track.spline);
      ctx.strokeStyle = track.def.primary;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = track.roadWidth * 1.45;
      ctx.stroke();

      // Crisp outline
      ctx.globalAlpha = 1;
      ctx.strokeStyle = track.def.primary;
      ctx.lineWidth = track.roadWidth * 0.9;
      ctx.stroke();

      // Inner dark center
      ctx.strokeStyle = '#100d24';
      ctx.lineWidth = track.roadWidth * 0.52;
      ctx.stroke();

      // Start marker dot
      const sf = track.spline[0];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sf.x, sf.y, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    selectTrack(idx) {
      this.selectedTrackIdx = idx;
      this.track = this.tracks[idx];
      const cards = this.dom.trackGrid.querySelectorAll('.track-card');
      cards.forEach((c, i) => c.classList.toggle('selected', i === idx));
      if (this.state === 'title') {
        this.initDemoMode();
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      window.addEventListener('keydown', (e) => {
        this.sound.init();
        const code = e.code;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
          e.preventDefault();
        }

        if (code === 'KeyM' && !e.repeat) {
          this.handleToggleMute();
          return;
        }

        if ((code === 'Escape' || code === 'KeyP') && !e.repeat) {
          if (this.state === 'racing' || this.state === 'countdown') {
            this.pauseRace();
          } else if (this.state === 'paused') {
            this.resumeRace();
          }
          return;
        }

        if (code === 'KeyR' && !e.repeat) {
          if (this.state === 'racing' || this.state === 'countdown' || this.state === 'paused' || this.state === 'finished') {
            this.startRace();
          }
          return;
        }

        if (code === 'Enter' && !e.repeat && this.state === 'title') {
          this.startRace();
          return;
        }

        this.keys[code] = true;
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      window.addEventListener('blur', () => {
        this.keys = {};
        if (this.state === 'racing') {
          this.pauseRace();
        }
      });

      this.dom.btnStartRace.addEventListener('click', () => {
        this.sound.init();
        this.startRace();
      });

      this.dom.btnMute.addEventListener('click', () => {
        this.sound.init();
        this.handleToggleMute();
      });

      this.dom.btnTitleMute.addEventListener('click', () => {
        this.sound.init();
        this.handleToggleMute();
      });

      this.dom.btnPause.addEventListener('click', () => {
        if (this.state === 'racing' || this.state === 'countdown') this.pauseRace();
      });

      this.dom.btnRestartHud.addEventListener('click', () => {
        this.sound.init();
        this.startRace();
      });

      this.dom.btnResume.addEventListener('click', () => this.resumeRace());
      this.dom.btnPauseRestart.addEventListener('click', () => this.startRace());
      this.dom.btnPauseMenu.addEventListener('click', () => this.returnToMenu());

      this.dom.btnRaceAgain.addEventListener('click', () => this.startRace());
      this.dom.btnChangeTrack.addEventListener('click', () => this.returnToMenu());
    }

    handleToggleMute() {
      const muted = this.sound.toggleMute();
      this.dom.muteIcon.textContent = muted ? '🔇' : '🔊';
      this.dom.btnTitleMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.canvas.width = Math.floor(this.viewW * dpr);
      this.canvas.height = Math.floor(this.viewH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // ==================== GAME FLOW ====================
    createRoster(demoOnly = false) {
      const list = [];
      RIVAL_PRESETS.forEach((p, idx) => {
        list.push(createRacer({
          id: 'ai_' + idx,
          name: p.name,
          isPlayer: false,
          color: p.color,
          accent: p.accent,
          skill: p.skill,
          lane: p.lane,
          lookahead: p.lookahead
        }));
      });

      const playerCar = createRacer({
        id: 'player',
        name: demoOnly ? 'CYBER-01' : 'YOU',
        isPlayer: !demoOnly,
        color: '#00f3ff',
        accent: '#b8fbff',
        skill: 0.95,
        lane: 12,
        lookahead: 12
      });
      list.push(playerCar);
      return { list, playerCar };
    }

    initDemoMode() {
      this.state = 'title';
      clearSkidMarks(this.track);
      this.particles.clear();
      const { list, playerCar } = this.createRoster(true);
      this.racers = list;
      this.player = playerCar;
      placeRacersOnGrid(this.track, this.racers);

      // Give demo cars rolling start speed
      for (const c of this.racers) {
        c.vx = Math.cos(c.angle) * 420;
        c.vy = Math.sin(c.angle) * 420;
        c.speed = 420;
      }
      this.camX = this.player.x;
      this.camY = this.player.y;
      this.camZoom = 0.88;
    }

    startRace() {
      this.sound.init();
      clearSkidMarks(this.track);
      this.particles.clear();

      const { list, playerCar } = this.createRoster(false);
      this.racers = list;
      this.player = playerCar;
      placeRacersOnGrid(this.track, this.racers);

      this.state = 'countdown';
      this.countdownTimer = 3.1;
      this.lastCountdownDigit = 4;
      this.goHideTimer = 0;
      this.raceElapsedMs = 0;
      this.newRecordAchieved = false;
      this.toastTimer = 0;
      this.shakeMag = 0;
      this.prevDriftHeld = false;

      // Snap camera to player
      this.camX = this.player.x;
      this.camY = this.player.y;
      this.camZoom = 1.02;

      // Show HUD, hide modals
      this.dom.titleScreen.classList.add('hidden');
      this.dom.pauseScreen.classList.add('hidden');
      this.dom.finishScreen.classList.add('hidden');
      this.dom.hud.classList.remove('hidden');
      this.dom.countdown.classList.add('hidden');
      this.dom.wrongWay.classList.add('hidden');
      this.dom.bannerToast.classList.add('hidden');
      this.dom.hudTrackName.textContent = this.track.def.name;

      const bests = loadBestLaps();
      const savedBest = bests[this.track.def.id];
      this.dom.hudBestLap.textContent = savedBest ? formatTime(savedBest) : '--:--.--';
      this.dom.hudLapTime.textContent = '00:00.00';
      this.dom.hudLap.textContent = '1';
      this.updateHUD();
    }

    pauseRace() {
      this.prevStateBeforePause = this.state;
      this.state = 'paused';
      this.dom.pauseTrackLabel.textContent = this.track.def.name;
      this.dom.pauseScreen.classList.remove('hidden');
      this.sound.updateContinuous(false, 0, false, 0, 0);
    }

    resumeRace() {
      if (this.state !== 'paused') return;
      this.state = this.prevStateBeforePause || 'racing';
      this.dom.pauseScreen.classList.add('hidden');
      this.lastFrameTime = performance.now();
    }

    returnToMenu() {
      this.dom.pauseScreen.classList.add('hidden');
      this.dom.finishScreen.classList.add('hidden');
      this.dom.hud.classList.add('hidden');
      this.dom.titleScreen.classList.remove('hidden');
      this.refreshTrackBestLabels();
      this.sound.updateContinuous(false, 0, false, 0, 0);
      this.initDemoMode();
    }

    showToast(text, duration = 1.9) {
      this.dom.bannerToast.textContent = text;
      this.dom.bannerToast.classList.remove('hidden');
      this.toastTimer = duration;
    }

    finishPlayerRace() {
      this.state = 'finished';
      this.player.finished = true;
      this.player.finishTimeMs = this.raceElapsedMs;

      // Estimate finish times for unfinished AI based on remaining track fraction
      const remainingOrder = [...this.racers].sort(
        (a, b) => getRaceProgressScore(b, this.track.N) - getRaceProgressScore(a, this.track.N)
      );

      const playerRank = remainingOrder.indexOf(this.player) + 1;
      this.sound.playFinish(playerRank);

      // Celebration sparks around player car
      this.particles.emitBurst(this.player.x, this.player.y, 45, '#00f3ff', 80, 340, 2, 5, 0.4, 1.0);
      this.particles.emitBurst(this.player.x, this.player.y, 35, '#ff2a85', 80, 320, 2, 5, 0.4, 1.0);

      const bests = loadBestLaps();
      const trackRecord = bests[this.track.def.id] || this.player.bestLapMs;

      this.dom.finishTrackName.textContent = `${this.track.def.name} — ${TOTAL_LAPS} LAPS COMPLETE`;
      this.dom.finishRankBadge.textContent = `${playerRank}${getOrdinal(playerRank)} PLACE`;
      this.dom.finishRankBadge.className = 'finish-rank' + (playerRank === 1 ? ' rank-1' : '');
      this.dom.finishRecordBadge.classList.toggle('hidden', !this.newRecordAchieved);

      this.dom.finishTotalTime.textContent = formatTime(this.player.finishTimeMs);
      this.dom.finishBestLap.textContent = formatTime(this.player.bestLapMs);
      this.dom.finishTrackRecord.textContent = formatTime(trackRecord);

      // Build standings list
      this.dom.standingsList.innerHTML = '';
      remainingOrder.forEach((car, idx) => {
        const row = document.createElement('div');
        row.className = 'standing-row' + (car.isPlayer ? ' is-player' : '');

        let timeText = '';
        if (car.finished) {
          timeText = formatTime(car.finishTimeMs);
        } else {
          const gapLaps = Math.max(0.02, getRaceProgressScore(this.player, this.track.N) - getRaceProgressScore(car, this.track.N));
          const estGapSec = gapLaps * 18.5;
          timeText = `+${estGapSec.toFixed(2)}s`;
        }

        row.innerHTML = `
          <div class="standing-left">
            <span class="standing-pos">${idx + 1}${getOrdinal(idx + 1)}</span>
            <span class="standing-dot" style="background:${car.color}; box-shadow: 0 0 10px ${car.color}"></span>
            <span>${car.isPlayer ? 'YOU (CYBER-01)' : car.name}</span>
          </div>
          <span class="standing-time">${timeText}</span>
        `;
        this.dom.standingsList.appendChild(row);
      });

      this.dom.finishScreen.classList.remove('hidden');
      this.sound.updateContinuous(false, 0, false, 0, 0);
    }

    // ==================== PHYSICS & AI UPDATE ====================
    getPlayerControls() {
      const accel = (this.keys.KeyW || this.keys.ArrowUp) ? 1 : 0;
      const brake = (this.keys.KeyS || this.keys.ArrowDown) ? 1 : 0;
      let steer = 0;
      if (this.keys.KeyA || this.keys.ArrowLeft) steer -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) steer += 1;
      const drift = Boolean(this.keys.Space || this.keys.ShiftLeft || this.keys.ShiftRight);
      return { accel, brake, steer, drift };
    }

    getAIControls(car, dt, playerScore) {
      const { spline, N } = this.track;

      // Periodic smooth lane shift for organic racing lines
      car.laneTimer -= dt;
      if (car.laneTimer <= 0) {
        car.laneTimer = 1.6 + Math.random() * 2.4;
        const maxLane = this.track.halfWidth * 0.42;
        car.laneOffset = clamp(car.baseLane + (Math.random() - 0.5) * 44, -maxLane, maxLane);
      }

      // Look ahead along the spline
      const lookIdx = (car.splineIdx + car.lookahead) % N;
      const farIdx = (car.splineIdx + car.lookahead + 14) % N;
      const targetPt = spline[lookIdx];
      const tx = targetPt.x + targetPt.nx * car.laneOffset;
      const ty = targetPt.y + targetPt.ny * car.laneOffset;

      const desiredAngle = Math.atan2(ty - car.y, tx - car.x);
      const angleDiff = wrapAngle(desiredAngle - car.angle);
      const steer = clamp(angleDiff * 2.6, -1, 1);

      // Corner anticipation
      const upcomingCurv = Math.max(
        Math.abs(spline[(car.splineIdx + 8) % N].curvature),
        Math.abs(spline[farIdx].curvature)
      );

      // Engage drift on sharp corners for exciting AI visuals & speed
      const drift = upcomingCurv > 0.24 && car.speed > 340 && Math.abs(angleDiff) > 0.22;

      // Subtle fair rubber-banding during active race (not demo)
      let skillFactor = car.skill;
      if (this.state === 'racing' && this.player) {
        const myScore = getRaceProgressScore(car, N);
        const diff = myScore - playerScore;
        if (diff > 0.22) skillFactor -= 0.055; // Slightly ease off if far ahead
        else if (diff < -0.25) skillFactor += 0.06; // Catch up slightly if far behind
      }

      let throttle = skillFactor;
      if (upcomingCurv > 0.42 && car.speed > 470) {
        throttle *= 0.72;
      }

      return { accel: throttle, brake: 0, steer, drift };
    }

    updateCarPhysics(car, ctrl, dt) {
      const fx = Math.cos(car.angle);
      const fy = Math.sin(car.angle);
      const rx = -fy;
      const ry = fx;

      let forwardVel = car.vx * fx + car.vy * fy;
      let lateralVel = car.vx * rx + car.vy * ry;

      // Boost timers
      if (car.boostTimer > 0) {
        car.boostTimer = Math.max(0, car.boostTimer - dt);
        if (car.boostTimer === 0) car.boostPower = 0;
      }
      if (car.boostPadCooldown > 0) car.boostPadCooldown = Math.max(0, car.boostPadCooldown - dt);
      if (car.wallCooldown > 0) car.wallCooldown = Math.max(0, car.wallCooldown - dt);

      const isBoosting = car.boostTimer > 0;
      const baseMaxSpeed = car.isPlayer ? 635 : 615 * clamp(car.skill, 0.84, 1.04);
      const maxSpeed = baseMaxSpeed + (isBoosting ? car.boostPower : 0);
      const accelRate = (car.isPlayer ? 560 : 535) + (isBoosting ? 420 : 0);

      // Drift initiation & release
      const wantsDrift = ctrl.drift && forwardVel > 205;
      const wasDrifting = car.isDrifting;

      if (wantsDrift) {
        if (!car.isDrifting) {
          if (Math.abs(ctrl.steer) > 0.1) {
            car.isDrifting = true;
            car.driftDir = Math.sign(ctrl.steer);
          }
        } else if (car.driftDir === 0 && Math.abs(ctrl.steer) > 0.1) {
          car.driftDir = Math.sign(ctrl.steer);
        }
      } else {
        car.isDrifting = false;
      }

      // Release drift -> trigger turbo boost if charged!
      if (wasDrifting && !car.isDrifting) {
        if (car.driftCharge >= 0.25) {
          let tier = 1;
          let dur = 0.65;
          let power = 135;
          if (car.driftCharge >= 0.92) {
            tier = 3; dur = 1.45; power = 225;
          } else if (car.driftCharge >= 0.60) {
            tier = 2; dur = 1.05; power = 175;
          }
          car.boostTimer = Math.max(car.boostTimer, dur);
          car.boostPower = Math.max(car.boostPower, power);
          forwardVel = Math.min(maxSpeed + power, forwardVel + 95 + tier * 35);

          // Visual & audio feedback
          const tailX = car.x - fx * 18;
          const tailY = car.y - fy * 18;
          const burstColor = tier === 3 ? '#ffc400' : tier === 2 ? '#ff2a85' : '#00f3ff';
          this.particles.emitBurst(tailX, tailY, 14 + tier * 6, burstColor, 90, 280, 2.5, 5.5, 0.22, 0.5, car.angle + Math.PI, 0.9);

          if (car.isPlayer) {
            this.shakeMag = Math.max(this.shakeMag, 4 + tier * 2.8);
            this.sound.playBoost(tier);
          }
        }
        car.driftCharge = 0;
        car.driftDir = 0;
      }

      // Acceleration / braking
      if (ctrl.accel > 0) {
        forwardVel += ctrl.accel * accelRate * dt;
      }
      if (ctrl.brake > 0) {
        if (forwardVel > 20) {
          forwardVel -= ctrl.brake * 740 * dt;
        } else {
          forwardVel -= ctrl.brake * 320 * dt;
        }
      }

      // Natural drag & boost sustain
      if (isBoosting) {
        forwardVel = Math.max(forwardVel, baseMaxSpeed + car.boostPower * 0.55);
      }
      const drag = ctrl.accel > 0 ? 0.42 : 1.18;
      forwardVel *= Math.exp(-drag * dt);
      forwardVel = clamp(forwardVel, -210, maxSpeed);

      // Steering
      const speedFactor = clamp(Math.abs(forwardVel) / 170, 0.22, 1.0);
      const revSign = forwardVel >= -10 ? 1 : -1;

      if (car.isDrifting) {
        // Arcade drift carving: strong turn into driftDir, gentle counter-steer widens arc
        const steerBlend = ctrl.steer * 0.72 + car.driftDir * 0.42;
        const driftTurnRate = 2.85;
        car.angle = wrapAngle(car.angle + steerBlend * driftTurnRate * speedFactor * dt);

        // Kick tail out slightly to keep satisfying sideways slip
        lateralVel += -car.driftDir * 145 * dt;
        lateralVel *= Math.exp(-2.85 * dt);

        // Charge boost based on slip & speed
        const slipRatio = clamp((Math.abs(lateralVel) + 40) / 180, 0.35, 1.35);
        car.driftCharge = clamp(car.driftCharge + 0.54 * slipRatio * dt, 0, 1);

        // Smooth dramatic drift yaw angle for visual flair
        car.visualYawOffset = lerp(car.visualYawOffset, car.driftDir * 0.28, 1 - Math.exp(-10 * dt));
      } else {
        const normalTurnRate = 2.95;
        car.angle = wrapAngle(car.angle + ctrl.steer * normalTurnRate * speedFactor * revSign * dt);
        lateralVel *= Math.exp(-10.5 * dt);
        car.driftCharge = Math.max(0, car.driftCharge - 1.5 * dt);
        car.visualYawOffset = lerp(car.visualYawOffset, 0, 1 - Math.exp(-12 * dt));
      }

      // Reconstruct world velocity
      const nfx = Math.cos(car.angle);
      const nfy = Math.sin(car.angle);
      const nrx = -nfy;
      const nry = nfx;
      car.vx = nfx * forwardVel + nrx * lateralVel;
      car.vy = nfy * forwardVel + nry * lateralVel;
      car.speed = Math.hypot(car.vx, car.vy);

      // Integrate position
      car.x += car.vx * dt;
      car.y += car.vy * dt;

      // Track boundary check & spline progress update
      const prevIdx = car.splineIdx;
      const proj = findNearestSplineIdx(this.track, car.x, car.y, prevIdx);
      car.splineIdx = proj.idx;

      const sp = this.track.spline[proj.idx];
      const dx = car.x - sp.x;
      const dy = car.y - sp.y;
      const lateralDist = dx * sp.nx + dy * sp.ny;
      const maxLateral = this.track.halfWidth - car.radius - 3;

      if (Math.abs(lateralDist) > maxLateral) {
        const side = Math.sign(lateralDist);
        const excess = Math.abs(lateralDist) - maxLateral;
        car.x -= sp.nx * side * excess;
        car.y -= sp.ny * side * excess;

        // Reflect outward normal velocity component softly
        const vn = car.vx * sp.nx + car.vy * sp.ny;
        if (vn * side > 0) {
          car.vx -= sp.nx * vn * 1.25;
          car.vy -= sp.ny * vn * 1.25;
          car.vx *= 0.88;
          car.vy *= 0.88;

          if (car.wallCooldown <= 0 && Math.abs(vn) > 65) {
            car.wallCooldown = 0.22;
            const sparkX = car.x + sp.nx * side * car.radius;
            const sparkY = car.y + sp.ny * side * car.radius;
            this.particles.emitBurst(sparkX, sparkY, 8, '#ffffff', 60, 210, 1.5, 3.2, 0.14, 0.34);
            this.particles.emitBurst(sparkX, sparkY, 6, this.track.def.primary, 50, 180, 1.5, 3.5, 0.16, 0.38);
            if (car.isPlayer) {
              this.shakeMag = Math.max(this.shakeMag, clamp(Math.abs(vn) / 65, 2, 6));
              this.sound.playCollision(Math.abs(vn) / 260);
            }
          }
        }
      }

      // Boost Pads collision
      if (car.boostPadCooldown <= 0) {
        for (const pad of this.track.boostPads) {
          const pdx = car.x - pad.x;
          const pdy = car.y - pad.y;
          if (pdx * pdx + pdy * pdy < 46 * 46) {
            car.boostPadCooldown = 0.8;
            car.boostTimer = Math.max(car.boostTimer, 1.05);
            car.boostPower = Math.max(car.boostPower, 195);
            car.vx += Math.cos(pad.angle) * 140;
            car.vy += Math.sin(pad.angle) * 140;
            this.particles.emitBurst(pad.x, pad.y, 18, '#00f3ff', 80, 260, 2, 4.5, 0.2, 0.45);
            if (car.isPlayer) {
              this.shakeMag = Math.max(this.shakeMag, 6.5);
              this.sound.playBoostPad();
            }
            break;
          }
        }
      }

      // Wrong-way detection for player
      if (car.isPlayer && this.state === 'racing') {
        const headingDot = nfx * sp.tx + nfy * sp.ty;
        if (headingDot < -0.35 && forwardVel > 90) {
          car.wrongWayTimer += dt;
        } else {
          car.wrongWayTimer = Math.max(0, car.wrongWayTimer - dt * 2.5);
        }
      }

      // Sequential checkpoints & lap counting (only during active race)
      if (this.state === 'racing' && !car.finished) {
        this.updateCheckpoints(car, prevIdx, proj.idx);
      }

      // Trails, tire skid marks, and exhaust/drift sparks
      this.emitCarFX(car, lateralVel, isBoosting, dt);
    }

    updateCheckpoints(car, prevIdx, curIdx) {
      const N = this.track.N;
      if (car.nextCp < NUM_CHECKPOINTS) {
        const cpIdx = this.track.checkpoints[car.nextCp].idx;
        const delta = (curIdx - cpIdx + N) % N;
        if (delta >= 0 && delta < 26) {
          car.nextCp++;
        }
      } else {
        // All intermediate checkpoints passed -> watch for finish line wrap
        if (prevIdx > N * 0.72 && curIdx < N * 0.28) {
          const lapDuration = this.raceElapsedMs - car.lapStartMs;
          if (lapDuration < car.bestLapMs) {
            car.bestLapMs = lapDuration;
          }

          let beatSavedRecord = false;
          if (car.isPlayer) {
            beatSavedRecord = saveBestLap(this.track.def.id, lapDuration);
            if (beatSavedRecord) {
              this.newRecordAchieved = true;
              this.dom.hudBestLap.textContent = formatTime(lapDuration);
            }
          }

          car.lapStartMs = this.raceElapsedMs;
          car.lap++;
          car.nextCp = 1;

          if (car.lap > TOTAL_LAPS) {
            car.finished = true;
            car.finishTimeMs = this.raceElapsedMs;
            if (car.isPlayer) {
              this.finishPlayerRace();
            }
          } else if (car.isPlayer) {
            const isFinal = car.lap === TOTAL_LAPS;
            this.sound.playLap(beatSavedRecord, isFinal);
            if (isFinal) {
              this.showToast(beatSavedRecord ? 'FINAL LAP! ★ NEW BEST' : 'FINAL LAP!');
            } else if (beatSavedRecord) {
              this.showToast('★ NEW BEST LAP! ' + formatTime(lapDuration));
            } else {
              this.showToast(`LAP ${car.lap} / ${TOTAL_LAPS}`);
            }
          }
        }
      }
    }

    emitCarFX(car, lateralVel, isBoosting, dt) {
      const visAngle = car.angle + car.visualYawOffset;
      const cos = Math.cos(visAngle);
      const sin = Math.sin(visAngle);
      const rearDist = -14;
      const wheelSpread = 8.5;

      const rearLX = car.x + cos * rearDist - sin * wheelSpread;
      const rearLY = car.y + sin * rearDist + cos * wheelSpread;
      const rearRX = car.x + cos * rearDist + sin * wheelSpread;
      const rearRY = car.y + sin * rearDist - cos * wheelSpread;

      // Neon light ribbon trail
      if (car.speed > 130) {
        car.trail.push({
          lx: rearLX, ly: rearLY,
          rx: rearRX, ry: rearRY,
          boost: isBoosting,
          life: isBoosting ? 0.34 : 0.22
        });
        if (car.trail.length > 26) car.trail.shift();
      }
      for (let i = car.trail.length - 1; i >= 0; i--) {
        car.trail[i].life -= dt;
        if (car.trail[i].life <= 0) car.trail.splice(i, 1);
      }

      // Persistent tire skid marks & drift sparks
      const sliding = (car.isDrifting && car.speed > 170) || Math.abs(lateralVel) > 135;
      if (sliding && car.prevRearL && car.prevRearR && this.track.skidCtx) {
        const sctx = this.track.skidCtx;
        let skidColor = 'rgba(10, 8, 22, 0.55)';
        let sparkColor = '#00f3ff';

        if (car.isDrifting) {
          if (car.driftCharge >= 0.92) {
            skidColor = 'rgba(255, 196, 0, 0.55)';
            sparkColor = '#ffc400';
          } else if (car.driftCharge >= 0.60) {
            skidColor = 'rgba(255, 42, 133, 0.48)';
            sparkColor = '#ff2a85';
          } else if (car.driftCharge >= 0.25) {
            skidColor = 'rgba(0, 243, 255, 0.42)';
            sparkColor = '#00f3ff';
          }
        }

        sctx.strokeStyle = skidColor;
        sctx.lineWidth = 3.2;
        sctx.lineCap = 'round';
        sctx.beginPath();
        sctx.moveTo(car.prevRearL.x, car.prevRearL.y);
        sctx.lineTo(rearLX, rearLY);
        sctx.moveTo(car.prevRearR.x, car.prevRearR.y);
        sctx.lineTo(rearRX, rearRY);
        sctx.stroke();

        // Drift sparks from rear tires
        if (Math.random() < (car.isDrifting ? 0.85 : 0.35)) {
          const backAng = visAngle + Math.PI + (Math.random() - 0.5) * 0.7;
          const spd = 80 + Math.random() * 140;
          this.particles.emit(rearLX, rearLY, Math.cos(backAng) * spd, Math.sin(backAng) * spd, sparkColor, 1.8 + car.driftCharge * 2.2, 0.22);
          this.particles.emit(rearRX, rearRY, Math.cos(backAng) * spd, Math.sin(backAng) * spd, sparkColor, 1.8 + car.driftCharge * 2.2, 0.22);
        }
      }

      // Boost exhaust flames
      if (isBoosting && Math.random() < 0.9) {
        const tailX = car.x - cos * 17;
        const tailY = car.y - sin * 17;
        const backAng = visAngle + Math.PI + (Math.random() - 0.5) * 0.35;
        this.particles.emit(
          tailX, tailY,
          Math.cos(backAng) * (150 + Math.random() * 130),
          Math.sin(backAng) * (150 + Math.random() * 130),
          Math.random() < 0.5 ? '#00f3ff' : '#ff2a85',
          3 + Math.random() * 2.8,
          0.2
        );
      }

      car.prevRearL = { x: rearLX, y: rearLY };
      car.prevRearR = { x: rearRX, y: rearRY };
    }

    resolveCarCollisions() {
      const n = this.racers.length;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = this.racers[i];
          const b = this.racers[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.52;

            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const sepVel = rvx * nx + rvy * ny;
            if (sepVel < 0) {
              const impulse = -sepVel * 0.65;
              a.vx -= nx * impulse;
              a.vy -= ny * impulse;
              b.vx += nx * impulse;
              b.vy += ny * impulse;

              if (Math.abs(sepVel) > 55) {
                const mx = (a.x + b.x) * 0.5;
                const my = (a.y + b.y) * 0.5;
                this.particles.emitBurst(mx, my, 8, '#ffffff', 50, 180, 1.5, 3, 0.15, 0.3);
                if (a.isPlayer || b.isPlayer) {
                  this.shakeMag = Math.max(this.shakeMag, 3.2);
                  this.sound.playCollision(Math.abs(sepVel) / 280);
                }
              }
            }
          }
        }
      }
    }

    // ==================== MAIN LOOP ====================
    loop(now) {
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;

      if (this.state !== 'paused') {
        this.animTime += dt;
        this.update(dt);
      }

      this.render();
      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.dom.bannerToast.classList.add('hidden');
        }
      }

      if (this.goHideTimer > 0) {
        this.goHideTimer -= dt;
        if (this.goHideTimer <= 0) {
          this.dom.countdown.classList.add('hidden');
        }
      }

      // Countdown phase
      if (this.state === 'countdown') {
        this.countdownTimer -= dt;
        const digit = Math.ceil(this.countdownTimer);
        if (digit !== this.lastCountdownDigit) {
          this.lastCountdownDigit = digit;
          if (digit >= 1 && digit <= 3) {
            this.dom.countdown.textContent = String(digit);
            this.dom.countdown.className = 'countdown';
            // Force reflow to re-trigger pop animation
            void this.dom.countdown.offsetWidth;
            this.sound.playCountdown(false);
          } else if (digit <= 0) {
            this.dom.countdown.textContent = 'GO!';
            this.dom.countdown.className = 'countdown go';
            void this.dom.countdown.offsetWidth;
            this.sound.playCountdown(true);
            this.state = 'racing';
            this.raceElapsedMs = 0;
            this.goHideTimer = 0.65;
            for (const c of this.racers) c.lapStartMs = 0;
          }
        }
        this.sound.updateContinuous(true, 0.08, false, 0, 0);
        this.updateCamera(dt);
        return;
      }

      // Active racing or background title demo or post-finish coast
      if (this.state === 'racing') {
        this.raceElapsedMs += dt * 1000;
      }

      const playerScore = this.player ? getRaceProgressScore(this.player, this.track.N) : 0;

      for (const car of this.racers) {
        let ctrl;
        if (car.isPlayer && this.state === 'racing') {
          ctrl = this.getPlayerControls();
        } else {
          ctrl = this.getAIControls(car, dt, playerScore);
        }
        this.updateCarPhysics(car, ctrl, dt);
      }

      this.resolveCarCollisions();
      this.particles.update(dt);
      this.updateCamera(dt);

      // Continuous engine & drift screech audio
      if (this.state === 'racing' && this.player) {
        const fx = Math.cos(this.player.angle);
        const fy = Math.sin(this.player.angle);
        const lat = Math.abs(this.player.vx * -fy + this.player.vy * fx);
        const driftInt = this.player.isDrifting ? clamp(lat / 160, 0.2, 1) : clamp((lat - 120) / 140, 0, 0.6);
        this.sound.updateContinuous(
          true,
          clamp(this.player.speed / 640, 0, 1.2),
          this.player.boostTimer > 0,
          driftInt,
          this.player.driftCharge
        );
      } else {
        this.sound.updateContinuous(false, 0, false, 0, 0);
      }

      if (this.state === 'racing' || this.state === 'finished') {
        this.updateHUD();
      }
    }

    updateCamera(dt) {
      if (!this.player) return;

      const lookAhead = this.state === 'title' ? 0.14 : 0.24;
      const targetX = this.player.x + this.player.vx * lookAhead;
      const targetY = this.player.y + this.player.vy * lookAhead;

      const smooth = 1 - Math.exp(-6.5 * dt);
      this.camX = lerp(this.camX, targetX, smooth);
      this.camY = lerp(this.camY, targetY, smooth);

      const speedFrac = clamp(this.player.speed / 720, 0, 1);
      const baseScale = Math.min(this.viewW / 1280, this.viewH / 760);
      const responsiveZoom = clamp(baseScale, 0.72, 1.12);
      const targetZoom = this.state === 'title'
        ? responsiveZoom * 0.82
        : responsiveZoom * (1.04 - speedFrac * 0.22 - (this.player.boostTimer > 0 ? 0.05 : 0));

      this.camZoom = lerp(this.camZoom, targetZoom, 1 - Math.exp(-4.5 * dt));
      this.shakeMag *= Math.exp(-9 * dt);
      if (this.shakeMag < 0.1) this.shakeMag = 0;
    }

    updateHUD() {
      const p = this.player;
      if (!p) return;

      // Live rank
      const sorted = [...this.racers].sort(
        (a, b) => getRaceProgressScore(b, this.track.N) - getRaceProgressScore(a, this.track.N)
      );
      const rank = sorted.indexOf(p) + 1;
      this.dom.hudPos.textContent = String(rank);
      this.dom.hudPosSuffix.textContent = getOrdinal(rank);

      // Lap
      this.dom.hudLap.textContent = String(Math.min(p.lap, TOTAL_LAPS));

      // Current Lap Timer
      const curLapMs = Math.max(0, this.raceElapsedMs - p.lapStartMs);
      this.dom.hudLapTime.textContent = formatTime(curLapMs);

      // Speedometer
      const kmh = Math.round(p.speed * SPEED_TO_KMH);
      this.dom.hudSpeed.textContent = String(kmh);
      this.dom.hudSpeedBar.style.width = `${clamp((kmh / 340) * 100, 0, 100)}%`;

      // Drift Boost bar
      const boostActive = p.boostTimer > 0;
      const pct = boostActive
        ? clamp((p.boostTimer / 1.45) * 100, 0, 100)
        : clamp(p.driftCharge * 100, 0, 100);
      this.dom.hudBoostBar.style.width = `${pct}%`;

      if (boostActive) {
        this.dom.hudBoostState.textContent = 'TURBO!';
        this.dom.hudBoostState.className = 'boost-state active';
      } else if (p.driftCharge >= 0.92) {
        this.dom.hudBoostState.textContent = 'MAX ULTRA';
        this.dom.hudBoostState.className = 'boost-state tier-3';
      } else if (p.driftCharge >= 0.60) {
        this.dom.hudBoostState.textContent = 'SUPER';
        this.dom.hudBoostState.className = 'boost-state tier-2';
      } else if (p.driftCharge >= 0.25) {
        this.dom.hudBoostState.textContent = 'CHARGED';
        this.dom.hudBoostState.className = 'boost-state tier-1';
      } else {
        this.dom.hudBoostState.textContent = p.isDrifting ? 'DRIFTING...' : 'HOLD SPACE';
        this.dom.hudBoostState.className = 'boost-state';
      }

      // Wrong way alert
      this.dom.wrongWay.classList.toggle('hidden', p.wrongWayTimer < 0.75);

      // Minimap
      this.renderMinimap();
    }

    // ==================== RENDERING ====================
    render() {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;

      // 1. Deep synthwave void background
      ctx.fillStyle = '#060512';
      ctx.fillRect(0, 0, w, h);

      // Subtle radial horizon ambient glow
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bgGrad.addColorStop(0, 'rgba(38, 14, 72, 0.42)');
      bgGrad.addColorStop(1, 'rgba(6, 5, 18, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Camera transform with screen shake
      const shakeX = (Math.random() - 0.5) * 2 * this.shakeMag;
      const shakeY = (Math.random() - 0.5) * 2 * this.shakeMag;

      ctx.save();
      ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
      ctx.scale(this.camZoom, this.camZoom);
      ctx.translate(-this.camX, -this.camY);

      // 2. Synthwave world neon grid
      this.renderWorldGrid(ctx);

      // 3. Pre-baked neon track & persistent skid marks
      ctx.drawImage(this.track.trackCanvas, 0, 0);
      ctx.drawImage(this.track.skidCanvas, 0, 0);

      // 4. Animated boost pads
      this.renderBoostPads(ctx);

      // 5. Car neon trails
      for (const car of this.racers) {
        this.renderCarTrail(ctx, car);
      }

      // 6. Sparks & boost particles
      this.particles.draw(ctx);

      // 7. Cars
      for (const car of this.racers) {
        this.renderCar(ctx, car);
      }

      ctx.restore();

      // 8. Screen-space floating speed lines during high speed / boost
      if (this.state === 'racing' && this.player) {
        this.renderSpeedLines(ctx, w, h);
      }
    }

    renderWorldGrid(ctx) {
      const halfW = (this.viewW * 0.55) / this.camZoom;
      const halfH = (this.viewH * 0.55) / this.camZoom;
      const gridSize = 90;

      const startX = Math.floor((this.camX - halfW) / gridSize) * gridSize;
      const endX = Math.ceil((this.camX + halfW) / gridSize) * gridSize;
      const startY = Math.floor((this.camY - halfH) / gridSize) * gridSize;
      const endY = Math.ceil((this.camY + halfH) / gridSize) * gridSize;

      ctx.strokeStyle = this.track.def.gridTint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += gridSize) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
      }
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
      }
      ctx.stroke();

      // Glowing intersection nodes every 2 grid cells
      ctx.fillStyle = this.track.def.primary;
      ctx.globalAlpha = 0.16;
      const nodeStep = gridSize * 2;
      const nx0 = Math.floor((this.camX - halfW) / nodeStep) * nodeStep;
      const ny0 = Math.floor((this.camY - halfH) / nodeStep) * nodeStep;
      for (let x = nx0; x <= endX; x += nodeStep) {
        for (let y = ny0; y <= endY; y += nodeStep) {
          ctx.fillRect(x - 2, y - 2, 4, 4);
        }
      }
      ctx.globalAlpha = 1;
    }

    renderBoostPads(ctx) {
      const pulse = (this.animTime * 4) % 1;
      for (const pad of this.track.boostPads) {
        ctx.save();
        ctx.translate(pad.x, pad.y);
        ctx.rotate(pad.angle);

        // Glowing pad plate
        ctx.fillStyle = 'rgba(0, 243, 255, 0.14)';
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2;
        ctx.fillRect(-pad.length * 0.5, -pad.width * 0.5, pad.length, pad.width);
        ctx.strokeRect(-pad.length * 0.5, -pad.width * 0.5, pad.length, pad.width);

        // Animated scrolling glowing chevrons
        for (let i = 0; i < 3; i++) {
          const offset = ((i / 3 + pulse) % 1) * pad.length - pad.length * 0.5;
          const alpha = 1 - Math.abs(offset) / (pad.length * 0.55);
          ctx.strokeStyle = i === 1 ? '#ff2a85' : '#00f3ff';
          ctx.globalAlpha = clamp(alpha, 0.15, 1);
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(offset - 10, -pad.width * 0.34);
          ctx.lineTo(offset + 8, 0);
          ctx.lineTo(offset - 10, pad.width * 0.34);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    renderCarTrail(ctx, car) {
      if (car.trail.length < 2) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      for (let i = 1; i < car.trail.length; i++) {
        const a = car.trail[i - 1];
        const b = car.trail[i];
        const frac = i / car.trail.length;
        ctx.globalAlpha = frac * (b.boost ? 0.72 : 0.34);
        ctx.strokeStyle = b.boost ? '#00f3ff' : car.color;
        ctx.lineWidth = b.boost ? 5.5 * frac : 3 * frac;

        ctx.beginPath();
        ctx.moveTo(a.lx, a.ly);
        ctx.lineTo(b.lx, b.ly);
        ctx.moveTo(a.rx, a.ry);
        ctx.lineTo(b.rx, b.ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderCar(ctx, car) {
      const visAngle = car.angle + car.visualYawOffset;
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(visAngle);

      const isBoosting = car.boostTimer > 0;

      // Underbody neon glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowRadius = isBoosting ? 36 : 26;
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, glowRadius);
      g.addColorStop(0, isBoosting ? 'rgba(0, 243, 255, 0.55)' : 'rgba(255, 255, 255, 0.22)');
      g.addColorStop(0.5, car.color + '44');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Headlight beams
      const beamGrad = ctx.createLinearGradient(15, 0, 76, 0);
      beamGrad.addColorStop(0, 'rgba(220, 250, 255, 0.26)');
      beamGrad.addColorStop(1, 'rgba(220, 250, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(15, -6);
      ctx.lineTo(74, -22);
      ctx.lineTo(74, 22);
      ctx.lineTo(15, 6);
      ctx.closePath();
      ctx.fill();

      // Tires
      ctx.fillStyle = '#090814';
      ctx.fillRect(6, -11, 8, 3.5);
      ctx.fillRect(6, 7.5, 8, 3.5);
      ctx.fillRect(-13, -11.5, 9, 4);
      ctx.fillRect(-13, 7.5, 9, 4);

      // Sleek wedge synthwave chassis
      ctx.fillStyle = '#121029';
      ctx.strokeStyle = isBoosting ? '#ffffff' : car.color;
      ctx.lineWidth = 2.2;

      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(14, -8.5);
      ctx.lineTo(-14, -9.5);
      ctx.lineTo(-17, -6.5);
      ctx.lineTo(-17, 6.5);
      ctx.lineTo(-14, 9.5);
      ctx.lineTo(14, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Neon body stripes
      ctx.fillStyle = car.color;
      ctx.fillRect(-13, -7, 25, 2.2);
      ctx.fillRect(-13, 4.8, 25, 2.2);

      // Windshield / canopy
      ctx.fillStyle = car.accent;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.moveTo(7, -4.8);
      ctx.lineTo(-4, -5.5);
      ctx.lineTo(-7, -3.6);
      ctx.lineTo(-7, 3.6);
      ctx.lineTo(-4, 5.5);
      ctx.lineTo(7, 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Rear spoiler
      ctx.fillStyle = car.color;
      ctx.fillRect(-16.5, -9, 3, 18);

      // Twin turbo flame cones
      if (isBoosting) {
        const flicker = 12 + Math.random() * 14;
        ctx.fillStyle = '#00f3ff';
        ctx.beginPath();
        ctx.moveTo(-17, -5);
        ctx.lineTo(-17 - flicker, -3);
        ctx.lineTo(-17, -1);
        ctx.moveTo(-17, 1);
        ctx.lineTo(-17 - flicker, 3);
        ctx.lineTo(-17, 5);
        ctx.fill();
      }

      // Drift charge aura ring around player car
      if (car.isDrifting && car.driftCharge >= 0.25) {
        const ringColor = car.driftCharge >= 0.92 ? '#ffc400' : car.driftCharge >= 0.6 ? '#ff2a85' : '#00f3ff';
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22 + Math.sin(this.animTime * 22) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Subtle floating name tag for AI rivals during race
      if (!car.isPlayer && this.state === 'racing') {
        ctx.save();
        ctx.font = '700 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = car.color;
        ctx.globalAlpha = 0.78;
        ctx.fillText(car.name, car.x, car.y - 22);
        ctx.restore();
      }
    }

    renderSpeedLines(ctx, w, h) {
      const p = this.player;
      const intensity = p.boostTimer > 0
        ? 0.95
        : clamp((p.speed - 450) / 240, 0, 0.55);
      if (intensity <= 0.04) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(cx, cy);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = p.boostTimer > 0 ? 2.2 : 1.4;

      for (let i = 0; i < this.speedLines.length; i++) {
        const sl = this.speedLines[i];
        const phase = (sl.dist + this.animTime * sl.speed * (p.boostTimer > 0 ? 1.8 : 0.9)) % 1;
        const r1 = maxR * (0.44 + phase * 0.62);
        const r2 = r1 + sl.len * (0.5 + intensity);

        ctx.strokeStyle = i % 2 === 0 ? '#00f3ff' : '#ff2a85';
        ctx.globalAlpha = intensity * (1 - phase) * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sl.angle) * r1, cy + Math.sin(sl.angle) * r1);
        ctx.lineTo(cx + Math.cos(sl.angle) * r2, cy + Math.sin(sl.angle) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderMinimap() {
      const ctx = this.minimapCtx;
      const w = this.minimapCanvas.width;
      const h = this.minimapCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const pad = 12;
      const scale = Math.min((w - pad * 2) / this.track.worldW, (h - pad * 2) / this.track.worldH);
      const ox = (w - this.track.worldW * scale) * 0.5;
      const oy = (h - this.track.worldH * scale) * 0.5;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      // Track path
      traceSplinePath(ctx, this.track.spline);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = this.track.roadWidth * 0.95;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = this.track.def.primary;
      ctx.lineWidth = this.track.roadWidth * 0.35;
      ctx.stroke();

      // Start line marker
      const sf = this.track.spline[0];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sf.x, sf.y, 44, 0, Math.PI * 2);
      ctx.fill();

      // Racer dots
      for (const car of this.racers) {
        ctx.fillStyle = car.color;
        ctx.beginPath();
        ctx.arc(car.x, car.y, car.isPlayer ? 68 : 48, 0, Math.PI * 2);
        ctx.fill();

        if (car.isPlayer) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 22;
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  // Boot game when DOM is ready
  window.addEventListener('DOMContentLoaded', () => {
    new NeonDriftGame();
  });
})();
