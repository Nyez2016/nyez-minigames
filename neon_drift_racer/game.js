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

    // Corner chevron sign positions on outer edge of sharp curves (spaced cleanly so they never bunch up)
    const cornerSigns = [];
    for (let i = 0; i < N; i += 4) {
      const p = spline[i];
      if (Math.abs(p.curvature) > 0.21) {
        const outerSide = p.curvature > 0 ? -1 : 1;
        const sx = p.x + p.nx * (def.roadWidth * 0.5 + 24) * outerSide;
        const sy = p.y + p.ny * (def.roadWidth * 0.5 + 24) * outerSide;
        const tooClose = cornerSigns.some((c) => Math.hypot(c.x - sx, c.y - sy) < 42);
        if (!tooClose) {
          cornerSigns.push({
            idx: i,
            x: sx,
            y: sy,
            angle: p.angle,
            side: outerSide,
            phase: (i / 4) * 0.35
          });
        }
      }
    }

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
      cornerSigns,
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

    // 0. Elevated dark cyber-deck shadow so the track pops crisply over the synthwave backdrop
    ctx.save();
    traceSplinePath(ctx, spline);
    ctx.strokeStyle = 'rgba(4, 2, 14, 0.85)';
    ctx.lineWidth = roadWidth + 78;
    ctx.stroke();
    ctx.restore();

    // 1. Double-layered wide neon outer bloom aura (primary cyan/accent + secondary magenta)
    ctx.save();
    traceSplinePath(ctx, spline);
    ctx.strokeStyle = def.secondary;
    ctx.globalAlpha = 0.13;
    ctx.lineWidth = roadWidth + 70;
    ctx.stroke();

    ctx.strokeStyle = def.primary;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = roadWidth + 48;
    ctx.stroke();

    ctx.globalAlpha = 0.32;
    ctx.lineWidth = roadWidth + 28;
    ctx.stroke();

    // 2. Crisp neon outer guard rail with soft shadow bloom
    ctx.globalAlpha = 1;
    ctx.strokeStyle = def.primary;
    ctx.shadowColor = def.primary;
    ctx.shadowBlur = 22;
    ctx.lineWidth = roadWidth + 15;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 3. Hot white-cyan core inside outer neon border
    ctx.strokeStyle = '#eefdff';
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = roadWidth + 6;
    ctx.stroke();
    ctx.restore();

    // 4. Glossy dark wet-asphalt deck (drawn OVER rails so Figure-8 crossing stays seamlessly open!)
    ctx.globalAlpha = 1;
    traceSplinePath(ctx, spline);
    ctx.strokeStyle = '#0b0a1c';
    ctx.lineWidth = roadWidth - 1;
    ctx.stroke();

    // 5. Inner wet racing tarmac surface with subtle deep indigo-violet sheen
    ctx.strokeStyle = '#14122d';
    ctx.lineWidth = roadWidth - 16;
    ctx.stroke();

    // Center dark reflective racing groove
    ctx.strokeStyle = '#0f0d24';
    ctx.lineWidth = roadWidth * 0.44;
    ctx.stroke();

    // 5b. Wet asphalt specular reflection bands echoing the cyan & magenta border strips
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      const stripColor = side === -1 ? def.primary : def.secondary;
      // Wide wet sheen band on the road shoulder
      ctx.strokeStyle = stripColor;
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 22;
      ctx.beginPath();
      for (let i = 0; i < spline.length; i++) {
        const p = spline[i];
        const x = p.x + p.nx * (halfWidth - 16) * side;
        const y = p.y + p.ny * (halfWidth - 16) * side;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      // Secondary inner glossy reflection ribbon
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i < spline.length; i++) {
        const p = spline[i];
        const x = p.x + p.nx * (halfWidth - 10) * side;
        const y = p.y + p.ny * (halfWidth - 10) * side;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Glossy wet-road specular reflection streaks & puddle shimmer along the asphalt
    for (let i = 0; i < spline.length; i += 2) {
      const p = spline[i];
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const lat = (frac - 0.5) * (roadWidth - 36);
      const px = p.x + p.nx * lat;
      const py = p.y + p.ny * lat;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.angle);
      const isCyan = (i % 4 === 0);
      const reflGrad = ctx.createLinearGradient(-22, 0, 22, 0);
      reflGrad.addColorStop(0, 'rgba(0,0,0,0)');
      reflGrad.addColorStop(0.5, isCyan ? 'rgba(0, 243, 255, 0.09)' : 'rgba(255, 42, 133, 0.085)');
      reflGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = reflGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20 + frac * 18, 4 + frac * 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 6. Crisp glowing magenta & cyan neon edge accent strips inset from guardrail
    ctx.save();
    for (const side of [-1, 1]) {
      const edgeCol = side === -1 ? def.primary : def.secondary;
      ctx.strokeStyle = edgeCol;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < spline.length; i++) {
        const p = spline[i];
        const x = p.x + p.nx * (halfWidth - 7) * side;
        const y = p.y + p.ny * (halfWidth - 7) * side;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    // 7. Glowing Red / White / Cyan Apex Curbs on tight corners
    ctx.save();
    ctx.lineCap = 'butt';
    for (let i = 0; i < spline.length; i++) {
      const p = spline[i];
      if (Math.abs(p.curvature) > 0.16) {
        const side = p.curvature > 0 ? 1 : -1;
        const next = spline[(i + 1) % spline.length];
        const x1 = p.x + p.nx * (halfWidth - 5.5) * side;
        const y1 = p.y + p.ny * (halfWidth - 5.5) * side;
        const x2 = next.x + next.nx * (halfWidth - 5.5) * side;
        const y2 = next.y + next.ny * (halfWidth - 5.5) * side;

        const mod = i % 3;
        const curbCol = mod === 0 ? '#ff2455' : mod === 1 ? '#ffffff' : '#00f3ff';
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = curbCol;
        ctx.shadowColor = curbCol;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    // 8. Center glowing dashed guide line (dual-layer neon)
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 8;
    ctx.setLineDash([18, 28]);
    traceSplinePath(ctx, spline);
    ctx.stroke();

    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#d8faff';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // 9. Periodic directional neon chevrons painted on wet asphalt
    ctx.save();
    for (let i = 10; i < spline.length; i += 20) {
      const p = spline[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = 0.26;
      ctx.strokeStyle = i % 40 === 10 ? def.primary : def.secondary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-12, -20);
      ctx.lineTo(10, 0);
      ctx.lineTo(-12, 20);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 10. Subtle checkpoint holographic floor markers (gates 1..7)
    for (let c = 1; c < track.checkpoints.length; c++) {
      const cp = track.checkpoints[c];
      const sp = spline[cp.idx];
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = def.secondary;
      ctx.fillRect(-3, -halfWidth + 8, 6, roadWidth - 16);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -halfWidth + 8, 2, roadWidth - 16);
      ctx.restore();
    }

    // 11. Start / Finish Checkered Line, Starting Grid Boxes & Neon Arch Pylon Bases
    const sf = spline[0];
    ctx.save();
    ctx.translate(sf.x, sf.y);
    ctx.rotate(sf.angle);
    ctx.globalAlpha = 1;

    // Starting grid bracket lines behind start line
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.34)';
    ctx.lineWidth = 2.5;
    const gridOffsets = [
      { dx: -44, dy: -28 },
      { dx: -72, dy: 28 },
      { dx: -100, dy: -28 },
      { dx: -128, dy: 28 }
    ];
    for (const g of gridOffsets) {
      ctx.beginPath();
      ctx.moveTo(g.dx + 14, g.dy - 14);
      ctx.lineTo(g.dx + 22, g.dy - 14);
      ctx.lineTo(g.dx + 22, g.dy + 14);
      ctx.lineTo(g.dx + 14, g.dy + 14);
      ctx.stroke();
    }

    // Checkered finish strip
    const cols = 3;
    const rows = 14;
    const cellW = 8;
    const cellH = (roadWidth - 12) / rows;
    const startY = -(roadWidth - 12) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#151030';
        ctx.fillRect(-cols * cellW * 0.5 + c * cellW, startY + r * cellH, cellW, cellH);
      }
    }

    // Glowing cyan & magenta start line edge bars
    ctx.fillStyle = def.primary;
    ctx.shadowColor = def.primary;
    ctx.shadowBlur = 18;
    ctx.fillRect(-cols * cellW * 0.5 - 4, startY, 3.5, roadWidth - 12);

    ctx.fillStyle = def.secondary;
    ctx.shadowColor = def.secondary;
    ctx.shadowBlur = 18;
    ctx.fillRect(cols * cellW * 0.5 + 0.5, startY, 3.5, roadWidth - 12);

    // Light-gate side pylon anchor bases
    ctx.fillStyle = '#181438';
    ctx.strokeStyle = def.primary;
    ctx.lineWidth = 3;
    ctx.shadowColor = def.primary;
    ctx.shadowBlur = 20;
    for (const pySide of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(0, pySide * (halfWidth + 11), 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    track.trackCanvas = canvas;

    // Persistent wet tire skid marks layer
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
    {
      name: 'VEX',
      color: '#ff2a85',
      accent: '#ffb3d6',
      bodyDark: '#2b061d',
      bodyMid: '#b5145a',
      bodyLight: '#ff5ea6',
      underglow: '#ff2a85',
      headlight: '#ffd166',
      skill: 0.96,
      lane: -26,
      lookahead: 11
    },
    {
      name: 'KAIRO',
      color: '#39ff14',
      accent: '#c3ffb6',
      bodyDark: '#072410',
      bodyMid: '#139e2d',
      bodyLight: '#6bff7b',
      underglow: '#39ff14',
      headlight: '#b8ffef',
      skill: 0.92,
      lane: 24,
      lookahead: 13
    },
    {
      name: 'NOVA',
      color: '#ffc400',
      accent: '#fff0a6',
      bodyDark: '#2c1803',
      bodyMid: '#cc7a00',
      bodyLight: '#ffdd55',
      underglow: '#ffae00',
      headlight: '#fff3c4',
      skill: 0.88,
      lane: -6,
      lookahead: 10
    }
  ];

  function createRacer(opts) {
    return {
      id: opts.id,
      name: opts.name,
      isPlayer: opts.isPlayer,
      color: opts.color,
      accent: opts.accent,
      bodyDark: opts.bodyDark || '#1b0738',
      bodyMid: opts.bodyMid || '#6d1ee8',
      bodyLight: opts.bodyLight || '#c87cff',
      underglow: opts.underglow || opts.color,
      headlight: opts.headlight || '#aefaff',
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
      isBraking: false,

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

    emit(x, y, vx, vy, color, size, life, type = 'orb') {
      if (this.particles.length > 560) return;
      this.particles.push({ x, y, vx, vy, color, size, life, maxLife: life, type });
    }

    emitBurst(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, lifeMin, lifeMax, baseAngle = null, spread = Math.PI * 2, type = 'orb') {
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
          lerp(lifeMin, lifeMax, Math.random()),
          type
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
        const drag = p.type === 'smoke' ? 0.14 : p.type === 'spark' ? 0.38 : 0.25;
        const decay = Math.pow(drag, dt);
        p.vx *= decay;
        p.vy *= decay;
        if (p.type === 'smoke') {
          p.size += dt * 16;
        }
      }
    }

    draw(ctx) {
      // Pass 1: Soft translucent drift smoke puffs (normal blend)
      ctx.save();
      for (const p of this.particles) {
        if (p.type !== 'smoke') continue;
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha * 0.26;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Pass 2: Bright additive sparks & energy orbs
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const p of this.particles) {
        if (p.type === 'smoke') continue;
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        if (p.type === 'spark') {
          const spd = Math.hypot(p.vx, p.vy);
          const streak = clamp(spd * 0.048, 4, 18);
          const nx = spd > 1 ? p.vx / spd : 1;
          const ny = spd > 1 ? p.vy / spd : 0;

          // Warm outer glow streak
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * (0.6 + 0.5 * alpha);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - nx * streak, p.y - ny * streak);
          ctx.stroke();

          // White-hot spark tip
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#fff9d6';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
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
      this.boostPulse = 0;

      // Speed lines
      this.speedLines = Array.from({ length: 44 }, () => ({
        angle: Math.random() * Math.PI * 2,
        dist: 0.25 + Math.random() * 0.65,
        len: 52 + Math.random() * 110,
        speed: 1.3 + Math.random() * 1.8
      }));

      // Deterministic Synthwave Backdrop (stars, skyline, wireframe mountains)
      this.backdrop = this.buildSynthwaveBackdropData();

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

    buildSynthwaveBackdropData() {
      // Deterministic PRNG for consistent skyline & mountain silhouettes
      let s = 918273;
      const rand = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };

      const stars = [];
      for (let i = 0; i < 85; i++) {
        stars.push({
          u: rand(),
          v: rand() * 0.36,
          r: 0.6 + rand() * 1.4,
          twinkle: rand() * Math.PI * 2,
          color: rand() < 0.2 ? '#a5f8ff' : rand() < 0.35 ? '#ffb3e6' : '#ffffff'
        });
      }

      // Flanking cyber city skyline buildings (wrapping cleanly across 1.6x width)
      const buildings = [];
      const bCount = 46;
      for (let i = 0; i < bCount; i++) {
        const u = (i / bCount) * 1.5 - 0.25;
        // Leave a scenic gap near center sun (0.40 .. 0.60)
        const distFromSun = Math.abs(u - 0.5);
        const heightScale = distFromSun < 0.12 ? 0.28 : distFromSun < 0.2 ? 0.65 : 1.0;
        const w = 0.014 + rand() * 0.024;
        const h = (0.045 + rand() * 0.14) * heightScale;
        const hasSpire = rand() < 0.32 && h > 0.08;
        const trimColor = rand() < 0.55 ? '#00f3ff' : '#ff2a85';
        const windowRows = Math.floor(h * 110);
        const windowCols = Math.max(2, Math.floor(w * 210));
        const litMask = [];
        for (let r = 0; r < Math.min(windowRows, 10); r++) {
          for (let c = 0; c < Math.min(windowCols, 5); c++) {
            if (rand() < 0.42) litMask.push([r, c]);
          }
        }
        buildings.push({ u, w, h, hasSpire, trimColor, litMask, slant: rand() < 0.3 ? (rand() < 0.5 ? -0.22 : 0.22) : 0 });
      }

      // Two layers of wireframe mountain peaks
      const makeMountains = (count, minH, maxH, jitter) => {
        const peaks = [];
        for (let i = 0; i <= count; i++) {
          const u = (i / count) * 1.6 - 0.3;
          const distCenter = Math.abs(u - 0.5);
          // Dip slightly right in front of the retro sun so the glowing sun shines proudly
          const sunDip = distCenter < 0.13 ? 0.38 : 1.0;
          const h = (minH + rand() * (maxH - minH)) * sunDip;
          peaks.push({
            u: u + (rand() - 0.5) * jitter,
            h,
            ridgeOffset: (rand() - 0.5) * 0.018
          });
        }
        return peaks;
      };

      const farMountains = makeMountains(26, 0.04, 0.115, 0.012);
      const nearMountains = makeMountains(22, 0.025, 0.082, 0.014);

      return { stars, buildings, farMountains, nearMountains };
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

      // Synthwave dusk backdrop inside preview card
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0a0620');
      sky.addColorStop(0.55, '#1c0c38');
      sky.addColorStop(1, '#080616');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Subtle preview grid
      ctx.strokeStyle = 'rgba(255, 42, 133, 0.09)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.07)';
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

      // Outer magenta + cyan double glow
      traceSplinePath(ctx, track.spline);
      ctx.strokeStyle = track.def.secondary;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = track.roadWidth * 1.85;
      ctx.stroke();

      ctx.strokeStyle = track.def.primary;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = track.roadWidth * 1.35;
      ctx.stroke();

      // Crisp outline
      ctx.globalAlpha = 1;
      ctx.strokeStyle = track.def.primary;
      ctx.lineWidth = track.roadWidth * 0.92;
      ctx.stroke();

      // Inner glossy wet dark center
      ctx.strokeStyle = '#0d0b22';
      ctx.lineWidth = track.roadWidth * 0.54;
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
          bodyDark: p.bodyDark,
          bodyMid: p.bodyMid,
          bodyLight: p.bodyLight,
          underglow: p.underglow,
          headlight: p.headlight,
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
        accent: '#c8f9ff',
        bodyDark: '#1b073a',
        bodyMid: '#6e1be8',
        bodyLight: '#cb78ff',
        underglow: '#00f7ff',
        headlight: '#bdfaff',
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
      let ix = 0;
      let iy = 0;
      if (this.keys.KeyW || this.keys.ArrowUp) iy -= 1;
      if (this.keys.KeyS || this.keys.ArrowDown) iy += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) ix -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) ix += 1;
      const mag = Math.hypot(ix, iy);
      if (mag > 0) {
        ix /= mag;
        iy /= mag;
      }
      const drift = Boolean(this.keys.Space || this.keys.ShiftLeft || this.keys.ShiftRight);
      return { direct: true, ix, iy, hasInput: mag > 0, drift };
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
      const baseMaxSpeed = car.isPlayer ? 650 : 615 * clamp(car.skill, 0.84, 1.04);
      const maxSpeed = baseMaxSpeed + (isBoosting ? car.boostPower : 0);
      const accelRate = (car.isPlayer ? 560 : 535) + (isBoosting ? 420 : 0);

      if (ctrl.direct) {
        // ==================== LOFI-TOWN STYLE SILKY 8-WAY MOMENTUM GLIDE ====================
        const curSpeed = Math.hypot(car.vx, car.vy);
        const velAngle = curSpeed > 25 ? Math.atan2(car.vy, car.vx) : car.angle;
        const inputAngle = ctrl.hasInput ? Math.atan2(ctrl.iy, ctrl.ix) : velAngle;
        const angleDiff = ctrl.hasInput ? wrapAngle(inputAngle - velAngle) : 0;

        // Drift initiation & release (handbrake lowers friction for extra buttery glide & charges turbo)
        const wantsDrift = ctrl.drift && curSpeed > 150;
        const wasDrifting = car.isDrifting;

        if (wantsDrift) {
          car.isDrifting = true;
          if (Math.abs(angleDiff) > 0.08) {
            car.driftDir = Math.sign(angleDiff);
          } else if (car.driftDir === 0) {
            car.driftDir = 1;
          }
        } else {
          car.isDrifting = false;
        }

        // Release drift -> smooth turbo surge along movement/input direction!
        if (wasDrifting && !car.isDrifting) {
          if (car.driftCharge >= 0.25) {
            let tier = 1;
            let dur = 0.7;
            let power = 145;
            if (car.driftCharge >= 0.92) {
              tier = 3; dur = 1.5; power = 235;
            } else if (car.driftCharge >= 0.60) {
              tier = 2; dur = 1.1; power = 185;
            }
            car.boostTimer = Math.max(car.boostTimer, dur);
            car.boostPower = Math.max(car.boostPower, power);

            const boostAng = ctrl.hasInput ? inputAngle : velAngle;
            const kick = 115 + tier * 38;
            car.vx += Math.cos(boostAng) * kick;
            car.vy += Math.sin(boostAng) * kick;

            const tailX = car.x - Math.cos(car.angle) * 18;
            const tailY = car.y - Math.sin(car.angle) * 18;
            const burstColor = tier === 3 ? '#ffc400' : tier === 2 ? '#00f7ff' : '#4dfcff';
            this.particles.emitBurst(tailX, tailY, 16 + tier * 7, burstColor, 110, 320, 2.2, 4.8, 0.2, 0.45, car.angle + Math.PI, 0.85, 'spark');
            this.particles.emitBurst(tailX, tailY, 10 + tier * 4, '#ffffff', 90, 260, 2.5, 5.2, 0.16, 0.34, car.angle + Math.PI, 0.65, 'orb');

            if (car.isPlayer) {
              this.shakeMag = Math.max(this.shakeMag, 3.8 + tier * 2.4);
              this.boostPulse = Math.max(this.boostPulse, 0.52 + tier * 0.14);
              this.sound.playBoost(tier);
            }
          }
          car.driftCharge = 0;
          car.driftDir = 0;
        }

        // Pure vector acceleration + silky exponential glide friction (Lofi Town feel!)
        // No artificial sideways velocity snap — momentum naturally curves around every turn!
        const accel = (car.isDrifting ? 620 : 760) + (isBoosting ? 420 : 0);
        car.isBraking = false;

        if (ctrl.hasInput) {
          const velDot = curSpeed > 1 ? (car.vx * ctrl.ix + car.vy * ctrl.iy) / curSpeed : 1;
          car.isBraking = velDot < -0.35 && curSpeed > 130;

          // Smooth responsive push directly into world velocity (slight extra brake bite when reversing)
          const pushScale = car.isBraking ? 1.18 : 1.0;
          car.vx += ctrl.ix * accel * pushScale * dt;
          car.vy += ctrl.iy * accel * pushScale * dt;

          // Uniform smooth glide drag (keeps wide buttery momentum arcs when changing direction!)
          const driveDrag = car.isDrifting ? 0.58 : 1.12;
          const damp = Math.exp(-driveDrag * dt);
          car.vx *= damp;
          car.vy *= damp;

          // Charge drift boost cleanly from speed + turn slip
          if (car.isDrifting) {
            const slipFactor = clamp(0.45 + Math.abs(Math.sin(angleDiff)) * 1.15, 0.45, 1.5);
            car.driftCharge = clamp(car.driftCharge + 0.54 * slipFactor * dt, 0, 1);
          } else {
            car.driftCharge = Math.max(0, car.driftCharge - 1.4 * dt);
          }
        } else {
          // Effortless coasting glide when keys are released
          const coastDrag = car.isDrifting ? 0.44 : 0.72;
          const damp = Math.exp(-coastDrag * dt);
          car.vx *= damp;
          car.vy *= damp;
          if (!car.isDrifting) {
            car.driftCharge = Math.max(0, car.driftCharge - 1.4 * dt);
          }
        }

        // Boost sustain & smooth top speed cap
        let spd = Math.hypot(car.vx, car.vy);
        if (isBoosting && spd > 10) {
          const minBoostSpd = baseMaxSpeed + car.boostPower * 0.42;
          if (spd < minBoostSpd) {
            const bDirX = ctrl.hasInput ? ctrl.ix : car.vx / spd;
            const bDirY = ctrl.hasInput ? ctrl.iy : car.vy / spd;
            car.vx = lerp(car.vx, bDirX * minBoostSpd, 1 - Math.exp(-5.2 * dt));
            car.vy = lerp(car.vy, bDirY * minBoostSpd, 1 - Math.exp(-5.2 * dt));
            spd = Math.hypot(car.vx, car.vy);
          }
        }
        if (spd > maxSpeed) {
          const s = maxSpeed / spd;
          car.vx *= s;
          car.vy *= s;
          spd = maxSpeed;
        }
        if (spd < 3 && !ctrl.hasInput) {
          car.vx = 0;
          car.vy = 0;
          spd = 0;
        }

        // Car nose smoothly tracks actual velocity trajectory (blended lightly with input during drift)
        if (spd > 18) {
          const moveAngle = Math.atan2(car.vy, car.vx);
          const noseTarget = ctrl.hasInput
            ? wrapAngle(moveAngle + wrapAngle(inputAngle - moveAngle) * (car.isDrifting ? 0.34 : 0.16))
            : moveAngle;
          const turnSmooth = car.isDrifting ? 8.5 : 10.0;
          car.angle = wrapAngle(car.angle + wrapAngle(noseTarget - car.angle) * (1 - Math.exp(-turnSmooth * dt)));
        } else if (ctrl.hasInput) {
          car.angle = wrapAngle(car.angle + wrapAngle(inputAngle - car.angle) * (1 - Math.exp(-8.0 * dt)));
        }

        // Subtle, buttery drift lean angle
        const newVelAngle = spd > 35 ? Math.atan2(car.vy, car.vx) : car.angle;
        const slip = spd > 35 ? clamp(wrapAngle(inputAngle - newVelAngle), -0.6, 0.6) : 0;
        const targetYaw = car.isDrifting ? clamp(slip * 0.45 + car.driftDir * 0.14, -0.32, 0.32) : slip * 0.18;
        car.visualYawOffset = lerp(car.visualYawOffset, targetYaw, 1 - Math.exp(-8 * dt));

        car.speed = spd;
      } else {
        // ==================== AI SPLINE CAR PHYSICS ====================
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

            const tailX = car.x - fx * 18;
            const tailY = car.y - fy * 18;
            const burstColor = tier === 3 ? '#ffc400' : tier === 2 ? '#00f7ff' : '#4dfcff';
            this.particles.emitBurst(tailX, tailY, 16 + tier * 7, burstColor, 110, 320, 2.2, 4.8, 0.2, 0.45, car.angle + Math.PI, 0.85, 'spark');
            this.particles.emitBurst(tailX, tailY, 10 + tier * 4, '#ffffff', 90, 260, 2.5, 5.2, 0.16, 0.34, car.angle + Math.PI, 0.65, 'orb');
          }
          car.driftCharge = 0;
          car.driftDir = 0;
        }

        // Acceleration / braking
        car.isBraking = ctrl.brake > 0 && forwardVel > 35;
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
          const steerBlend = ctrl.steer * 0.72 + car.driftDir * 0.42;
          const driftTurnRate = 2.85;
          car.angle = wrapAngle(car.angle + steerBlend * driftTurnRate * speedFactor * dt);
          lateralVel += -car.driftDir * 145 * dt;
          lateralVel *= Math.exp(-2.85 * dt);
          const slipRatio = clamp((Math.abs(lateralVel) + 40) / 180, 0.35, 1.35);
          car.driftCharge = clamp(car.driftCharge + 0.54 * slipRatio * dt, 0, 1);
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
      }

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

        // Glide smoothly along the track wall tangent without harsh speed loss
        const vn = car.vx * sp.nx + car.vy * sp.ny;
        if (vn * side > 0) {
          car.vx -= sp.nx * vn * 1.06;
          car.vy -= sp.ny * vn * 1.06;
          car.vx *= 0.95;
          car.vy *= 0.95;

          if (car.wallCooldown <= 0 && Math.abs(vn) > 65) {
            car.wallCooldown = 0.22;
            const sparkX = car.x + sp.nx * side * car.radius;
            const sparkY = car.y + sp.ny * side * car.radius;
            this.particles.emitBurst(sparkX, sparkY, 10, '#ffae00', 80, 250, 1.8, 3.4, 0.14, 0.34, null, Math.PI * 2, 'spark');
            this.particles.emitBurst(sparkX, sparkY, 6, this.track.def.primary, 55, 190, 1.5, 3.2, 0.16, 0.36, null, Math.PI * 2, 'orb');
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
            this.particles.emitBurst(pad.x, pad.y, 18, '#00f7ff', 100, 310, 2, 4.4, 0.18, 0.42, pad.angle + Math.PI, 1.1, 'spark');
            this.particles.emitBurst(pad.x, pad.y, 10, '#ff2a85', 70, 220, 2.2, 4.5, 0.2, 0.42, null, Math.PI * 2, 'orb');
            if (car.isPlayer) {
              this.shakeMag = Math.max(this.shakeMag, 6.8);
              this.boostPulse = Math.max(this.boostPulse, 0.9);
              this.sound.playBoostPad();
            }
            break;
          }
        }
      }

      // Wrong-way detection for player
      const nfx = Math.cos(car.angle);
      const nfy = Math.sin(car.angle);
      if (car.isPlayer && this.state === 'racing') {
        const moveDot = car.speed > 90
          ? (car.vx * sp.tx + car.vy * sp.ty) / car.speed
          : nfx * sp.tx + nfy * sp.ty;
        if (moveDot < -0.35 && car.speed > 90) {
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
      const slipLatVel = ctrl.direct
        ? car.vx * (-nfy) + car.vy * nfx
        : lateralVel;
      this.emitCarFX(car, slipLatVel, isBoosting, dt);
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
      const rearDist = -15;
      const wheelSpread = 9.0;

      const rearLX = car.x + cos * rearDist - sin * wheelSpread;
      const rearLY = car.y + sin * rearDist + cos * wheelSpread;
      const rearRX = car.x + cos * rearDist + sin * wheelSpread;
      const rearRY = car.y + sin * rearDist - cos * wheelSpread;

      // Tail-light & turbo neon ribbon trail
      if (car.speed > 110 || car.isBraking) {
        car.trail.push({
          lx: rearLX, ly: rearLY,
          rx: rearRX, ry: rearRY,
          boost: isBoosting,
          braking: car.isBraking,
          life: isBoosting ? 0.36 : car.isBraking ? 0.28 : 0.22
        });
        if (car.trail.length > 28) car.trail.shift();
      }
      for (let i = car.trail.length - 1; i >= 0; i--) {
        car.trail[i].life -= dt;
        if (car.trail[i].life <= 0) car.trail.splice(i, 1);
      }

      // Shimmering wet tire tracks & cascading orange/gold drift spark showers
      const sliding = (car.isDrifting && car.speed > 165) || Math.abs(lateralVel) > 130;
      if (sliding && car.prevRearL && car.prevRearR && this.track.skidCtx) {
        const sctx = this.track.skidCtx;

        // Dark glossy wet rubber track base
        sctx.strokeStyle = 'rgba(6, 5, 16, 0.62)';
        sctx.lineWidth = 4.4;
        sctx.lineCap = 'round';
        sctx.beginPath();
        sctx.moveTo(car.prevRearL.x, car.prevRearL.y);
        sctx.lineTo(rearLX, rearLY);
        sctx.moveTo(car.prevRearR.x, car.prevRearR.y);
        sctx.lineTo(rearRX, rearRY);
        sctx.stroke();

        // Shimmering wet-sheen highlight ribbon down center of tire track
        let sheenColor = 'rgba(120, 210, 255, 0.24)';
        if (car.isDrifting) {
          if (car.driftCharge >= 0.92) sheenColor = 'rgba(255, 200, 60, 0.56)';
          else if (car.driftCharge >= 0.60) sheenColor = 'rgba(255, 110, 45, 0.48)';
          else if (car.driftCharge >= 0.25) sheenColor = 'rgba(0, 243, 255, 0.44)';
        }
        sctx.strokeStyle = sheenColor;
        sctx.lineWidth = 1.6;
        sctx.beginPath();
        sctx.moveTo(car.prevRearL.x, car.prevRearL.y);
        sctx.lineTo(rearLX, rearLY);
        sctx.moveTo(car.prevRearR.x, car.prevRearR.y);
        sctx.lineTo(rearRX, rearRY);
        sctx.stroke();

        // Cascading bright orange/gold drift spark showers (matching cover art!)
        const sparkRate = car.isDrifting ? 0.95 : 0.45;
        if (Math.random() < sparkRate) {
          const driftFan = car.isDrifting ? -car.driftDir * 0.28 : 0;
          const count = car.isDrifting ? (car.driftCharge > 0.6 ? 3 : 2) : 1;
          for (let k = 0; k < count; k++) {
            const backAngL = visAngle + Math.PI + driftFan + (Math.random() - 0.5) * 0.72;
            const backAngR = visAngle + Math.PI + driftFan + (Math.random() - 0.5) * 0.72;
            const spdL = 110 + Math.random() * 190;
            const spdR = 110 + Math.random() * 190;
            // Bright orange / molten gold / white-yellow spark palette
            const colRoll = Math.random();
            let sCol = colRoll < 0.45 ? '#ff7b00' : colRoll < 0.82 ? '#ffc400' : '#fff0a8';
            // Sprinkle tier neon accent on high drift charge
            if (car.isDrifting && car.driftCharge >= 0.60 && Math.random() < 0.22) {
              sCol = car.driftCharge >= 0.92 ? '#ffe66d' : '#ff2a85';
            }
            const sz = 1.6 + car.driftCharge * 1.4 + Math.random() * 1.1;
            const life = 0.16 + Math.random() * 0.2;
            this.particles.emit(rearLX, rearLY, Math.cos(backAngL) * spdL, Math.sin(backAngL) * spdL, sCol, sz, life, 'spark');
            this.particles.emit(rearRX, rearRY, Math.cos(backAngR) * spdR, Math.sin(backAngR) * spdR, sCol, sz, life, 'spark');
          }
        }

        // Wispy backlit synthwave drift smoke from rear tires
        if (car.isDrifting && Math.random() < 0.55) {
          const smokeCol = car.driftCharge >= 0.60 ? '#d8a6ff' : '#a8c7ff';
          const sAng = visAngle + Math.PI + (Math.random() - 0.5) * 0.6;
          this.particles.emit(
            (rearLX + rearRX) * 0.5 + (Math.random() - 0.5) * 10,
            (rearLY + rearRY) * 0.5 + (Math.random() - 0.5) * 10,
            Math.cos(sAng) * 45,
            Math.sin(sAng) * 45,
            smokeCol,
            5 + Math.random() * 4,
            0.34 + Math.random() * 0.18,
            'smoke'
          );
        }
      }

      // Blazing turquoise-to-white nitro exhaust flames & plasma sparks during boost
      if (isBoosting) {
        const exhaustL_X = car.x - cos * 19 - sin * 4.5;
        const exhaustL_Y = car.y - sin * 19 + cos * 4.5;
        const exhaustR_X = car.x - cos * 19 + sin * 4.5;
        const exhaustR_Y = car.y - sin * 19 - cos * 4.5;
        for (const [ex, ey] of [[exhaustL_X, exhaustL_Y], [exhaustR_X, exhaustR_Y]]) {
          if (Math.random() < 0.85) {
            const backAng = visAngle + Math.PI + (Math.random() - 0.5) * 0.26;
            const spd = 175 + Math.random() * 165;
            const r = Math.random();
            const fCol = r < 0.48 ? '#00f7ff' : r < 0.82 ? '#68fffc' : '#ffffff';
            this.particles.emit(
              ex, ey,
              Math.cos(backAng) * spd,
              Math.sin(backAng) * spd,
              fCol,
              2.4 + Math.random() * 2.4,
              0.14 + Math.random() * 0.1,
              r < 0.45 ? 'spark' : 'orb'
            );
          }
        }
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
      const isBoosting = this.player.boostTimer > 0;
      const targetZoom = this.state === 'title'
        ? responsiveZoom * 0.82
        : responsiveZoom * (1.06 - speedFrac * 0.25 - (isBoosting ? 0.085 : 0));

      this.camZoom = lerp(this.camZoom, targetZoom, 1 - Math.exp(-5.0 * dt));
      this.shakeMag *= Math.exp(-9 * dt);
      if (this.shakeMag < 0.1) this.shakeMag = 0;

      if (isBoosting) {
        this.boostPulse = lerp(this.boostPulse, 0.65, 1 - Math.exp(-8 * dt));
      } else {
        this.boostPulse *= Math.exp(-5.5 * dt);
        if (this.boostPulse < 0.01) this.boostPulse = 0;
      }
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

      // 1. Rich Synthwave Backdrop (sky, retro sun, skyline, wireframe mountains, perspective horizon grid)
      this.renderSynthwaveBackdrop(ctx, w, h);

      // Camera transform with screen shake
      const shakeX = (Math.random() - 0.5) * 2 * this.shakeMag;
      const shakeY = (Math.random() - 0.5) * 2 * this.shakeMag;

      ctx.save();
      ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
      ctx.scale(this.camZoom, this.camZoom);
      ctx.translate(-this.camX, -this.camY);

      // 2. Synthwave world magenta/cyan cyber grid floor
      this.renderWorldGrid(ctx);

      // 3. Pre-baked wet reflective neon track & persistent shimmering skid marks
      ctx.drawImage(this.track.trackCanvas, 0, 0);
      ctx.drawImage(this.track.skidCanvas, 0, 0);

      // 4. Animated holographic boost pads & corner chevron signs
      this.renderBoostPads(ctx);
      this.renderCornerChevrons(ctx);

      // 5. Car neon & brake light trails
      for (const car of this.racers) {
        this.renderCarTrail(ctx, car);
      }

      // 6. Drift sparks, tire smoke & nitro exhaust particles
      this.particles.draw(ctx);

      // 7. Sleek cyberpunk sports cars
      for (const car of this.racers) {
        this.renderCar(ctx, car);
      }

      // 8. Overhead glowing start/finish neon light-gate arch (drawn above cars!)
      this.renderStartArch(ctx);

      ctx.restore();

      // 9. Screen-space radial speed lines & subtle chromatic boost pulse
      if ((this.state === 'racing' || this.state === 'title') && this.player) {
        this.renderSpeedLines(ctx, w, h);
      }
    }

    renderSynthwaveBackdrop(ctx, w, h) {
      const hy = h * 0.34;
      const px = this.camX * 0.032;
      const py = clamp((this.camY - 1000) * 0.015, -24, 24);
      const horizonY = hy - py * 0.4;

      // 1. Layered twilight-violet / magenta / warm sunset sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#070416');
      skyGrad.addColorStop(0.14, '#180938');
      skyGrad.addColorStop(0.26, '#48135f');
      skyGrad.addColorStop(0.33, '#9c226d');
      skyGrad.addColorStop(0.36, '#e64d72');
      skyGrad.addColorStop(0.41, '#260d42');
      skyGrad.addColorStop(0.56, '#0c0720');
      skyGrad.addColorStop(1, '#050410');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle receding overhead sky wireframe grid (like cover art top)
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 110, 255, 0.12)';
      ctx.lineWidth = 1;
      const skyVanishX = w * 0.5 - ((px * 0.4) % (w * 0.25)) * 0.2;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(skyVanishX + i * (w * 0.09), 0);
        ctx.lineTo(skyVanishX + i * (w * 0.025), horizonY * 0.72);
        ctx.stroke();
      }
      for (let r = 1; r <= 5; r++) {
        const yy = Math.pow(r / 5, 1.35) * horizonY * 0.72;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Twinkling upper sky stars
      ctx.save();
      for (const st of this.backdrop.stars) {
        const sx = ((st.u * w - px * 0.15) % w + w) % w;
        const sy = st.v * h;
        if (sy > horizonY - 12) continue;
        const tw = 0.45 + 0.55 * Math.sin(this.animTime * 2.2 + st.twinkle);
        ctx.globalAlpha = tw * 0.85;
        ctx.fillStyle = st.color;
        ctx.fillRect(sx, sy, st.r, st.r);
      }
      ctx.restore();

      // 3. Faint retro geometric wireframe accents (striped moon left, wireframe pyramid right)
      const sunX = w * 0.5 - clamp((this.camX - this.track.worldW * 0.5) * 0.022, -w * 0.14, w * 0.14);
      const sunR = Math.min(w, h) * 0.135;
      const sunY = horizonY - sunR * 0.2;

      ctx.save();
      // Left striped neon holo-moon
      const moonX = sunX - w * 0.22;
      const moonY = horizonY - sunR * 1.15;
      const moonR = sunR * 0.38;
      ctx.strokeStyle = 'rgba(255, 85, 165, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.stroke();
      for (let y = -moonR + 4; y < moonR; y += 5) {
        const chord = Math.sqrt(Math.max(0, moonR * moonR - y * y));
        ctx.beginPath();
        ctx.moveTo(moonX - chord, moonY + y);
        ctx.lineTo(moonX + chord, moonY + y);
        ctx.stroke();
      }

      // Right wireframe neon pyramid
      const pyrX = sunX + w * 0.34;
      const pyrBaseY = horizonY - sunR * 0.45;
      const pyrS = sunR * 0.52;
      ctx.strokeStyle = 'rgba(255, 70, 175, 0.3)';
      ctx.beginPath();
      ctx.moveTo(pyrX, pyrBaseY - pyrS * 1.25);
      ctx.lineTo(pyrX - pyrS, pyrBaseY);
      ctx.lineTo(pyrX + pyrS, pyrBaseY);
      ctx.closePath();
      ctx.moveTo(pyrX, pyrBaseY - pyrS * 1.25);
      ctx.lineTo(pyrX + pyrS * 0.18, pyrBaseY + pyrS * 0.22);
      ctx.lineTo(pyrX - pyrS, pyrBaseY);
      ctx.moveTo(pyrX + pyrS * 0.18, pyrBaseY + pyrS * 0.22);
      ctx.lineTo(pyrX + pyrS, pyrBaseY);
      ctx.stroke();
      ctx.restore();

      // 4. Glowing Striped Synthwave Retro Sun
      ctx.save();
      // Wide sunset bloom halo
      const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 3.1);
      halo.addColorStop(0, 'rgba(255, 170, 75, 0.55)');
      halo.addColorStop(0.32, 'rgba(255, 42, 133, 0.32)');
      halo.addColorStop(0.68, 'rgba(130, 30, 140, 0.12)');
      halo.addColorStop(1, 'rgba(10, 5, 24, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Clipped striped sun body (above horizon)
      ctx.beginPath();
      ctx.rect(0, 0, w, horizonY + 2);
      ctx.clip();

      const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
      sunGrad.addColorStop(0, '#fff494');
      sunGrad.addColorStop(0.38, '#ffae42');
      sunGrad.addColorStop(0.72, '#ff4d79');
      sunGrad.addColorStop(1, '#d61c7e');

      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = sunGrad;
      ctx.fill();

      // Classic horizontal retro sun scanline cutouts on lower half
      ctx.fillStyle = '#5e165b';
      const stripeCount = 7;
      for (let i = 0; i < stripeCount; i++) {
        const frac = i / stripeCount;
        const sy = sunY + sunR * (0.04 + frac * 0.9);
        const sh = 1.6 + frac * 5.2;
        ctx.fillRect(sunX - sunR - 2, sy, sunR * 2 + 4, sh);
      }
      ctx.restore();

      // 5. Distant Glowing Cyber City Skyline Silhouettes (subtle parallax)
      ctx.save();
      const cityShift = -((this.camX - this.track.worldW * 0.5) * 0.045);
      for (const b of this.backdrop.buildings) {
        const bx = b.u * w + cityShift;
        const bw = b.w * w;
        const bh = b.h * h;
        if (bx + bw < -40 || bx > w + 40) continue;
        const by = horizonY - bh;

        // Dark indigo tower silhouette
        ctx.fillStyle = '#110828';
        ctx.beginPath();
        ctx.moveTo(bx, horizonY);
        ctx.lineTo(bx, by + (b.slant > 0 ? bw * b.slant : 0));
        ctx.lineTo(bx + bw, by + (b.slant < 0 ? -bw * b.slant : 0));
        ctx.lineTo(bx + bw, horizonY);
        ctx.closePath();
        ctx.fill();

        // Glowing vertical neon trim edge
        ctx.strokeStyle = b.trimColor;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(bx + 0.5, horizonY);
        ctx.lineTo(bx + 0.5, by + (b.slant > 0 ? bw * b.slant : 0));
        ctx.lineTo(bx + bw - 0.5, by + (b.slant < 0 ? -bw * b.slant : 0));
        ctx.stroke();

        // Spire antenna
        if (b.hasSpire) {
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.5, by);
          ctx.lineTo(bx + bw * 0.5, by - bh * 0.28);
          ctx.stroke();
        }

        // Tiny glowing cyber windows
        ctx.fillStyle = b.trimColor;
        ctx.globalAlpha = 0.32;
        const cellW = Math.max(2.5, bw / 6);
        const cellH = Math.max(3.5, bh / 12);
        for (const [r, c] of b.litMask) {
          const wx = bx + 3 + c * cellW;
          const wy = by + 6 + r * cellH;
          if (wx + 2 < bx + bw - 2 && wy + 2 < horizonY - 4) {
            ctx.fillRect(wx, wy, 2.2, 2.2);
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // 6. Layered Neon Wireframe Mountain Peaks (far violet-magenta + near cyan-magenta)
      const drawMountainLayer = (peaks, parallaxFactor, fillCol, wireCol, ridgeCol, alpha) => {
        const shift = -((this.camX - this.track.worldW * 0.5) * parallaxFactor);
        ctx.save();

        // Solid dark silhouette fill
        ctx.beginPath();
        ctx.moveTo(-40, horizonY + 4);
        for (let i = 0; i < peaks.length; i++) {
          const mx = peaks[i].u * w + shift;
          const my = horizonY - peaks[i].h * h;
          ctx.lineTo(mx, my);
        }
        ctx.lineTo(w + 40, horizonY + 4);
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.fill();

        // Wireframe mesh interior facets (vertical ribs + horizontal contour rings)
        ctx.strokeStyle = wireCol;
        ctx.lineWidth = 1;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        for (let i = 0; i < peaks.length - 1; i++) {
          const x1 = peaks[i].u * w + shift;
          const y1 = horizonY - peaks[i].h * h;
          const x2 = peaks[i + 1].u * w + shift;
          const y2 = horizonY - peaks[i + 1].h * h;
          if (x2 < -60 || x1 > w + 60) continue;

          // Center ridge drop to base
          const rx = x1 + peaks[i].ridgeOffset * w;
          ctx.moveTo(x1, y1);
          ctx.lineTo(rx, horizonY);

          // Cross-mesh contour bands
          for (let band = 1; band <= 3; band++) {
            const t = band / 4;
            ctx.moveTo(lerp(x1, rx, t), lerp(y1, horizonY, t));
            ctx.lineTo(lerp(x2, x2 + peaks[i + 1].ridgeOffset * w, t), lerp(y2, horizonY, t));
          }
        }
        ctx.stroke();

        // Crisp glowing neon ridge outline
        ctx.strokeStyle = ridgeCol;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let i = 0; i < peaks.length; i++) {
          const mx = peaks[i].u * w + shift;
          const my = horizonY - peaks[i].h * h;
          if (i === 0) ctx.moveTo(mx, my);
          else ctx.lineTo(mx, my);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawMountainLayer(this.backdrop.farMountains, 0.068, '#14082c', '#b44cff', '#ff4fa8', 0.65);
      drawMountainLayer(this.backdrop.nearMountains, 0.105, '#0b061d', '#6e44ff', '#38e8ff', 0.72);

      // 7. Horizon Neon Glow Line + Subtle Perspective Floor Grid receding to horizon
      ctx.save();
      const hGlow = ctx.createLinearGradient(0, horizonY - 14, 0, horizonY + 46);
      hGlow.addColorStop(0, 'rgba(255, 42, 133, 0)');
      hGlow.addColorStop(0.32, 'rgba(255, 42, 133, 0.42)');
      hGlow.addColorStop(0.55, 'rgba(0, 243, 255, 0.2)');
      hGlow.addColorStop(1, 'rgba(8, 5, 24, 0)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(0, horizonY - 14, w, 60);

      // Subtle perspective synthwave grid below horizon
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      const gridShift = ((this.camX * 0.14) % 90 + 90) % 90;
      ctx.strokeStyle = 'rgba(255, 42, 133, 0.15)';
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i++) {
        const topX = sunX + i * 32 - gridShift * 0.35;
        const botX = sunX + i * 195 - gridShift * 2.1;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, h);
        ctx.stroke();
      }
      // Horizontal perspective lines accelerating toward bottom
      const yScroll = (this.camY * 0.08) % 1;
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.13)';
      for (let r = 0; r < 11; r++) {
        const t = ((r + (1 - yScroll)) / 11);
        const gy = horizonY + Math.pow(t, 2.1) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderWorldGrid(ctx) {
      const halfW = (this.viewW * 0.58) / this.camZoom;
      const halfH = (this.viewH * 0.58) / this.camZoom;
      const gridSize = 96;

      const startX = Math.floor((this.camX - halfW) / gridSize) * gridSize;
      const endX = Math.ceil((this.camX + halfW) / gridSize) * gridSize;
      const startY = Math.floor((this.camY - halfH) / gridSize) * gridSize;
      const endY = Math.ceil((this.camY + halfH) / gridSize) * gridSize;

      // Primary cyan cyber grid lines
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.085)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += gridSize) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
      }
      ctx.stroke();

      // Secondary magenta cross-grid lines
      ctx.strokeStyle = 'rgba(255, 42, 133, 0.095)';
      ctx.beginPath();
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
      }
      ctx.stroke();

      // Glowing cyber intersection diamonds every 2 grid cells
      const nodeStep = gridSize * 2;
      const nx0 = Math.floor((this.camX - halfW) / nodeStep) * nodeStep;
      const ny0 = Math.floor((this.camY - halfH) / nodeStep) * nodeStep;
      const pulse = 0.16 + 0.08 * Math.sin(this.animTime * 2.5);
      ctx.fillStyle = this.track.def.primary;
      ctx.globalAlpha = pulse;
      for (let x = nx0; x <= endX; x += nodeStep) {
        for (let y = ny0; y <= endY; y += nodeStep) {
          ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
        }
      }
      ctx.globalAlpha = 1;
    }

    renderCornerChevrons(ctx) {
      if (!this.track.cornerSigns || this.track.cornerSigns.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of this.track.cornerSigns) {
        const wave = 0.45 + 0.55 * Math.sin(this.animTime * 7.5 - s.phase);
        const col = s.side === -1 ? '#00f7ff' : '#ff2a85';
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        // Soft holographic glow behind sign
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.16 * wave;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();

        // Double chevron arrows >>
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.55 + 0.45 * wave;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const ox of [-5, 3]) {
          ctx.beginPath();
          ctx.moveTo(ox - 4, -6.5);
          ctx.lineTo(ox + 3, 0);
          ctx.lineTo(ox - 4, 6.5);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    renderBoostPads(ctx) {
      const pulse = (this.animTime * 4.5) % 1;
      const breathe = 0.8 + 0.2 * Math.sin(this.animTime * 9);

      for (const pad of this.track.boostPads) {
        ctx.save();
        ctx.translate(pad.x, pad.y);
        ctx.rotate(pad.angle);

        // Soft radial bloom projected onto wet road
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const bloom = ctx.createRadialGradient(0, 0, 6, 0, 0, pad.length * 0.78);
        bloom.addColorStop(0, `rgba(0, 247, 255, ${0.32 * breathe})`);
        bloom.addColorStop(0.55, `rgba(255, 42, 133, ${0.14 * breathe})`);
        bloom.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bloom;
        ctx.beginPath();
        ctx.ellipse(0, 0, pad.length * 0.78, pad.width * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Translucent holographic emitter plate
        const plateGrad = ctx.createLinearGradient(-pad.length * 0.5, 0, pad.length * 0.5, 0);
        plateGrad.addColorStop(0, 'rgba(0, 243, 255, 0.08)');
        plateGrad.addColorStop(0.5, 'rgba(0, 243, 255, 0.24)');
        plateGrad.addColorStop(1, 'rgba(255, 42, 133, 0.22)');
        ctx.fillStyle = plateGrad;
        ctx.fillRect(-pad.length * 0.5, -pad.width * 0.5, pad.length, pad.width);

        // Glowing side energy rails
        ctx.fillStyle = '#00f7ff';
        ctx.fillRect(-pad.length * 0.5, -pad.width * 0.5 - 1.5, pad.length, 3);
        ctx.fillRect(-pad.length * 0.5, pad.width * 0.5 - 1.5, pad.length, 3);

        // Animated pulsing holographic chevrons (outer glow + crisp white core)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < 4; i++) {
          const offset = ((i / 4 + pulse) % 1) * pad.length - pad.length * 0.5;
          const alpha = clamp(1 - Math.abs(offset) / (pad.length * 0.54), 0.1, 1);
          const col = i % 2 === 0 ? '#00f7ff' : '#ff2a85';

          // Outer glow pass
          ctx.strokeStyle = col;
          ctx.globalAlpha = alpha * 0.65;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(offset - 11, -pad.width * 0.35);
          ctx.lineTo(offset + 9, 0);
          ctx.lineTo(offset - 11, pad.width * 0.35);
          ctx.stroke();

          // Hot core pass
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = alpha * 0.95;
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
        ctx.restore();

        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    renderStartArch(ctx) {
      const sf = this.track.spline[0];
      const hw = this.track.halfWidth + 11;
      const pulse = 0.72 + 0.28 * Math.sin(this.animTime * 6);

      ctx.save();
      ctx.translate(sf.x, sf.y);
      ctx.rotate(sf.angle);

      // Soft overhead light spill onto track below
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const spill = ctx.createLinearGradient(-28, 0, 28, 0);
      spill.addColorStop(0, 'rgba(0, 243, 255, 0)');
      spill.addColorStop(0.5, `rgba(0, 243, 255, ${0.14 * pulse})`);
      spill.addColorStop(1, 'rgba(255, 42, 133, 0)');
      ctx.fillStyle = spill;
      ctx.fillRect(-28, -hw, 56, hw * 2);
      ctx.restore();

      // Archway metallic truss spanning across track
      ctx.fillStyle = '#120d2a';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-8, -hw - 4, 16, (hw + 4) * 2);
      ctx.strokeRect(-8, -hw - 4, 16, (hw + 4) * 2);

      // Diagonal truss struts
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let y = -hw; y < hw; y += 18) {
        ctx.moveTo(-7, y);
        ctx.lineTo(7, y + 18);
      }
      ctx.stroke();

      // Double glowing neon light-gate tubes along front & rear edges of arch
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Wide cyan aura
      ctx.strokeStyle = this.track.def.primary;
      ctx.globalAlpha = 0.45 * pulse;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-6, -hw);
      ctx.lineTo(-6, hw);
      ctx.stroke();

      // Wide magenta aura
      ctx.strokeStyle = this.track.def.secondary;
      ctx.globalAlpha = 0.45 * pulse;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(6, -hw);
      ctx.lineTo(6, hw);
      ctx.stroke();

      // Crisp bright white-neon tubes
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = '#d8feff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, -hw);
      ctx.lineTo(-6, hw);
      ctx.stroke();

      ctx.strokeStyle = '#ffc6e5';
      ctx.beginPath();
      ctx.moveTo(6, -hw);
      ctx.lineTo(6, hw);
      ctx.stroke();

      // Animated chase beacons across the overhead light-gate
      const beacons = 9;
      for (let i = 0; i < beacons; i++) {
        const by = lerp(-hw + 14, hw - 14, i / (beacons - 1));
        const active = Math.sin(this.animTime * 10 - i * 0.8) > 0.1;
        ctx.fillStyle = active ? '#ffffff' : this.track.def.primary;
        ctx.globalAlpha = active ? 0.95 : 0.4;
        ctx.beginPath();
        ctx.arc(0, by, active ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing crown beacons on the twin side pylons
      for (const side of [-1, 1]) {
        const py = side * hw;
        const pGrad = ctx.createRadialGradient(0, py, 2, 0, py, 26);
        pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        pGrad.addColorStop(0.35, 'rgba(255, 42, 133, 0.65)');
        pGrad.addColorStop(1, 'rgba(255, 42, 133, 0)');
        ctx.fillStyle = pGrad;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, py, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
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

        // Glowing crimson brake light trails or sleek neon tail-light ribbons
        let col = '#ff2464';
        let width = 2.8 * frac;
        let alpha = frac * 0.36;

        if (b.boost) {
          col = '#00f7ff';
          width = 6.2 * frac;
          alpha = frac * 0.78;
        } else if (b.braking) {
          col = '#ff1744';
          width = 5.4 * frac;
          alpha = frac * 0.72;
        }

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(a.lx, a.ly);
        ctx.lineTo(b.lx, b.ly);
        ctx.moveTo(a.rx, a.ry);
        ctx.lineTo(b.rx, b.ry);
        ctx.stroke();

        // Hot core during boost or hard braking
        if (b.boost || b.braking) {
          ctx.globalAlpha = frac * 0.55;
          ctx.strokeStyle = b.boost ? '#e0ffff' : '#ff99aa';
          ctx.lineWidth = width * 0.38;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    renderCar(ctx, car) {
      const visAngle = car.angle + car.visualYawOffset;
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(visAngle);

      const isBoosting = car.boostTimer > 0;
      const underCol = isBoosting ? '#00f7ff' : car.underglow;

      // 1. Dynamic wet-asphalt reflection & glowing neon underglow halo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Elongated glossy wet-road reflection smear beneath the supercar
      const wetGrad = ctx.createRadialGradient(-2, 0, 2, -2, 0, isBoosting ? 46 : 34);
      wetGrad.addColorStop(0, underCol + '99');
      wetGrad.addColorStop(0.45, underCol + '38');
      wetGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wetGrad;
      ctx.beginPath();
      ctx.ellipse(-2, 0, isBoosting ? 44 : 33, isBoosting ? 24 : 19, 0, 0, Math.PI * 2);
      ctx.fill();

      // Side-skirt cyan/neon underglow strips (iconic cover-art undercar glow!)
      ctx.strokeStyle = underCol;
      ctx.globalAlpha = isBoosting ? 0.92 : 0.72;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(11, -10.8);
      ctx.lineTo(-12, -11.4);
      ctx.moveTo(11, 10.8);
      ctx.lineTo(-12, 11.4);
      ctx.stroke();

      // Front splitter underglow lip
      ctx.beginPath();
      ctx.moveTo(18.5, -5.5);
      ctx.quadraticCurveTo(22, 0, 18.5, 5.5);
      ctx.stroke();
      ctx.restore();

      // 2. Dual Volumetric Headlight Cones casting onto wet asphalt ahead
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const hy = side * 6.2;
        const beamGrad = ctx.createLinearGradient(17, hy, 96, hy * 2.4);
        beamGrad.addColorStop(0, car.isPlayer ? 'rgba(175, 250, 255, 0.36)' : 'rgba(255, 232, 180, 0.28)');
        beamGrad.addColorStop(0.45, car.isPlayer ? 'rgba(0, 243, 255, 0.14)' : 'rgba(255, 200, 110, 0.11)');
        beamGrad.addColorStop(1, 'rgba(0, 243, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(16, hy - 2.2);
        ctx.lineTo(96, hy - 15 + side * 6);
        ctx.lineTo(96, hy + 15 + side * 6);
        ctx.lineTo(16, hy + 2.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Blazing Multi-Layered Turquoise-to-White Nitro Flame Cones (during boosts!)
      if (isBoosting) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fl1 = 18 + Math.random() * 18;
        const fl2 = 12 + Math.random() * 11;
        for (const ey of [-4.6, 4.6]) {
          // Outer electric cyan plasma halo
          const fHalo = ctx.createRadialGradient(-20, ey, 1, -22, ey, fl1 * 0.9);
          fHalo.addColorStop(0, 'rgba(0, 247, 255, 0.72)');
          fHalo.addColorStop(0.5, 'rgba(0, 190, 255, 0.28)');
          fHalo.addColorStop(1, 'rgba(0, 247, 255, 0)');
          ctx.fillStyle = fHalo;
          ctx.beginPath();
          ctx.arc(-20 - fl1 * 0.25, ey, fl1 * 0.85, 0, Math.PI * 2);
          ctx.fill();

          // Outer turquoise flame cone
          ctx.fillStyle = '#00d9ff';
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(-17, ey - 3.6);
          ctx.lineTo(-17 - fl1, ey + (Math.random() - 0.5) * 1.6);
          ctx.lineTo(-17, ey + 3.6);
          ctx.closePath();
          ctx.fill();

          // Mid bright aqua cone
          ctx.fillStyle = '#74ffff';
          ctx.globalAlpha = 0.92;
          ctx.beginPath();
          ctx.moveTo(-17, ey - 2.3);
          ctx.lineTo(-17 - fl2 * 1.2, ey);
          ctx.lineTo(-17, ey + 2.3);
          ctx.closePath();
          ctx.fill();

          // White-hot inner core
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.moveTo(-17, ey - 1.2);
          ctx.lineTo(-17 - fl2 * 0.65, ey);
          ctx.lineTo(-17, ey + 1.2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Wide Performance Tires
      ctx.fillStyle = '#080712';
      ctx.fillRect(6, -12, 8.5, 3.8);
      ctx.fillRect(6, 8.2, 8.5, 3.8);
      ctx.fillRect(-13.5, -12.4, 9.5, 4.2);
      ctx.fillRect(-13.5, 8.2, 9.5, 4.2);

      // Subtle dark-bronze wheel rim glint
      ctx.fillStyle = 'rgba(180, 200, 240, 0.32)';
      ctx.fillRect(8.5, -12, 3.5, 1.1);
      ctx.fillRect(8.5, 10.9, 3.5, 1.1);
      ctx.fillRect(-11, -12.4, 4, 1.2);
      ctx.fillRect(-11, 11.2, 4, 1.2);

      // 5. Sculpted Cyberpunk Supercar Chassis (metallic gradient matching cover art!)
      const bodyGrad = ctx.createLinearGradient(-18, -11, 20, 11);
      bodyGrad.addColorStop(0, car.bodyDark);
      bodyGrad.addColorStop(0.28, car.bodyMid);
      bodyGrad.addColorStop(0.52, car.bodyLight);
      bodyGrad.addColorStop(0.75, car.bodyMid);
      bodyGrad.addColorStop(1, car.bodyDark);

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = isBoosting ? '#ffffff' : car.bodyLight;
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(21, 0);              // Aggressive pointed splitter nose
      ctx.lineTo(17.5, -6.8);         // Front right fender flare
      ctx.lineTo(12, -9.8);           // Front wheel arch
      ctx.lineTo(2, -9.2);            // Sculpted waist intake
      ctx.lineTo(-9, -10.8);          // Wide rear haunch
      ctx.lineTo(-16.5, -9.6);        // Rear fender corner
      ctx.lineTo(-18.5, -6.2);        // Diffuser edge
      ctx.lineTo(-18.5, 6.2);
      ctx.lineTo(-16.5, 9.6);
      ctx.lineTo(-9, 10.8);
      ctx.lineTo(2, 9.2);
      ctx.lineTo(12, 9.8);
      ctx.lineTo(17.5, 6.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sculpted hood air vent & carbon nose intake
      ctx.fillStyle = '#0c081c';
      ctx.beginPath();
      ctx.moveTo(14.5, -3.2);
      ctx.lineTo(7.5, -4.4);
      ctx.lineTo(6.5, 4.4);
      ctx.lineTo(14.5, 3.2);
      ctx.closePath();
      ctx.fill();

      // Metallic specular hood crease highlights (twilight cyan & violet shimmer)
      ctx.strokeStyle = 'rgba(180, 248, 255, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(18, -3.5);
      ctx.lineTo(8, -6.8);
      ctx.lineTo(-11, -8.2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 130, 225, 0.5)';
      ctx.beginPath();
      ctx.moveTo(18, 3.5);
      ctx.lineTo(8, 6.8);
      ctx.lineTo(-11, 8.2);
      ctx.stroke();

      // Side aerodynamic air intakes
      ctx.fillStyle = '#090616';
      ctx.beginPath();
      ctx.moveTo(1, -8.5);
      ctx.lineTo(-6, -9.5);
      ctx.lineTo(-4, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1, 8.5);
      ctx.lineTo(-6, 9.5);
      ctx.lineTo(-4, 6.5);
      ctx.closePath();
      ctx.fill();

      // 6. Swept Glossy Windshield & Tinted Canopy with Sky Reflection
      const glassGrad = ctx.createLinearGradient(8, -5, -10, 5);
      glassGrad.addColorStop(0, '#72f6ff');
      glassGrad.addColorStop(0.28, '#171036');
      glassGrad.addColorStop(0.68, '#0c0820');
      glassGrad.addColorStop(1, '#ff4fa8');

      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.moveTo(8.5, -4.6);
      ctx.lineTo(2, -6.2);
      ctx.lineTo(-7.5, -5.0);
      ctx.lineTo(-11.5, -3.2);
      ctx.lineTo(-11.5, 3.2);
      ctx.lineTo(-7.5, 5.0);
      ctx.lineTo(2, 6.2);
      ctx.lineTo(8.5, 4.6);
      ctx.closePath();
      ctx.fill();

      // Windshield specular diagonal reflection streak
      ctx.strokeStyle = 'rgba(235, 252, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6.5, -3.2);
      ctx.lineTo(1.5, 2.2);
      ctx.stroke();

      // Dark metallic roof panel
      ctx.fillStyle = car.bodyDark;
      ctx.beginPath();
      ctx.moveTo(1.5, -4.0);
      ctx.lineTo(-5.5, -3.6);
      ctx.lineTo(-5.5, 3.6);
      ctx.lineTo(1.5, 4.0);
      ctx.closePath();
      ctx.fill();

      // 7. Prominent Rear GT Wing Spoiler with Twin Endplates
      ctx.fillStyle = '#0e0a22';
      ctx.strokeStyle = car.bodyLight;
      ctx.lineWidth = 1.1;
      ctx.fillRect(-18.2, -10.8, 3.6, 21.6);
      ctx.strokeRect(-18.2, -10.8, 3.6, 21.6);
      // Wing endplates
      ctx.fillStyle = car.color;
      ctx.fillRect(-19.2, -11.4, 5.2, 1.6);
      ctx.fillRect(-19.2, 9.8, 5.2, 1.6);

      // 8. Bright Glowing Cyan / Amber LED Headlights
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = car.headlight;
      ctx.beginPath();
      ctx.moveTo(18.5, -5.2);
      ctx.lineTo(14.5, -7.8);
      ctx.lineTo(15.2, -4.4);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(18.5, 5.2);
      ctx.lineTo(14.5, 7.8);
      ctx.lineTo(15.2, 4.4);
      ctx.closePath();
      ctx.fill();

      // Hot headlight lens glints
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(17, -5.8, 1.6, 0, Math.PI * 2);
      ctx.arc(17, 5.8, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 9. Glowing Full-Width Red/Magenta LED Tail-Light Bar (flares on braking!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const brakeBoost = car.isBraking ? 1.0 : 0.65;
      // Soft tail-light bloom
      ctx.strokeStyle = car.isBraking ? '#ff1744' : '#ff2a78';
      ctx.globalAlpha = 0.55 * brakeBoost;
      ctx.lineWidth = car.isBraking ? 6.5 : 4.2;
      ctx.beginPath();
      ctx.moveTo(-18.4, -7.6);
      ctx.lineTo(-18.4, 7.6);
      ctx.stroke();

      // Crisp LED strip core
      ctx.strokeStyle = car.isBraking ? '#ffd6de' : '#ff6b9e';
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = car.isBraking ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.moveTo(-18.4, -7.4);
      ctx.lineTo(-18.4, 7.4);
      ctx.stroke();
      ctx.restore();

      // 10. Drift Charge Aura Ring around car
      if (car.isDrifting && car.driftCharge >= 0.25) {
        const ringColor = car.driftCharge >= 0.92 ? '#ffc400' : car.driftCharge >= 0.6 ? '#ff2a85' : '#00f7ff';
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 24 + Math.sin(this.animTime * 24) * 2.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Subtle floating name tag for AI rivals during race
      if (!car.isPlayer && this.state === 'racing') {
        ctx.save();
        ctx.font = '700 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = car.color;
        ctx.globalAlpha = 0.85;
        ctx.fillText(car.name, car.x, car.y - 24);
        ctx.restore();
      }
    }

    renderSpeedLines(ctx, w, h) {
      const p = this.player;
      const isBoosting = p.boostTimer > 0;
      const intensity = isBoosting
        ? 0.98
        : clamp((p.speed - 430) / 240, 0, 0.58);

      const pulseAmt = Math.max(this.boostPulse, isBoosting ? 0.55 : 0);

      // Subtle chromatic edge pulse & turbo rim glow
      if (pulseAmt > 0.03) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Left cyan chromatic edge
        const leftG = ctx.createLinearGradient(0, 0, w * 0.18, 0);
        leftG.addColorStop(0, `rgba(0, 247, 255, ${0.22 * pulseAmt})`);
        leftG.addColorStop(1, 'rgba(0, 247, 255, 0)');
        ctx.fillStyle = leftG;
        ctx.fillRect(0, 0, w * 0.18, h);

        // Right magenta chromatic edge
        const rightG = ctx.createLinearGradient(w, 0, w * 0.82, 0);
        rightG.addColorStop(0, `rgba(255, 42, 133, ${0.22 * pulseAmt})`);
        rightG.addColorStop(1, 'rgba(255, 42, 133, 0)');
        ctx.fillStyle = rightG;
        ctx.fillRect(w * 0.82, 0, w * 0.18, h);

        // Radial vignette flash
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.56);
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(1, `rgba(0, 247, 255, ${0.14 * pulseAmt})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (intensity <= 0.04) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(cx, cy);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      for (let i = 0; i < this.speedLines.length; i++) {
        const sl = this.speedLines[i];
        const phase = (sl.dist + this.animTime * sl.speed * (isBoosting ? 2.1 : 0.95)) % 1;
        const r1 = maxR * (0.42 + phase * 0.62);
        const r2 = r1 + sl.len * (0.55 + intensity);

        ctx.lineWidth = isBoosting ? (i % 4 === 0 ? 3.0 : 2.1) : 1.4;
        ctx.strokeStyle = i % 3 === 0 ? '#00f7ff' : i % 3 === 1 ? '#ff2a85' : '#ffb84d';
        ctx.globalAlpha = intensity * (1 - phase) * 0.62;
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
