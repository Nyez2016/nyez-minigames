/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Procedural Web Audio Orchestra, Ambience & Combat SFX Engine
   ============================================================================ */

window.NapoleonAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let ambGain = null;
  let masterFilter = null;
  let muted = false;
  let musicMuted = false;
  let initialized = false;
  let noiseBuffer = null;

  let currentTheme = null;
  let seqTimer = null;
  let stepIdx = 0;
  let ambSource = null;
  let ambFilter = null;
  let heartbeatTimer = null;

  // Musical scales & themes (MIDI note numbers)
  const THEMES = {
    title: {
      bpm: 84,
      leadType: "sawtooth",
      bass: [38, 38, 41, 45, 43, 43, 41, 40],
      melody: [62, 65, 69, 74, 72, 69, 65, 69, 67, 65, 64, 62, 64, 67, 65, 62],
      chords: [[50, 53, 57], [53, 57, 60], [55, 58, 62], [52, 55, 58]],
      snare: [1, 0, 0, 1, 1, 0, 1, 0],
      timpani: [1, 0, 0, 0, 1, 0, 0, 0]
    },
    corsica: {
      bpm: 96,
      leadType: "triangle",
      bass: [45, 48, 52, 48, 43, 47, 50, 47],
      melody: [69, 72, 76, 74, 72, 69, 67, 69, 64, 67, 71, 69, 67, 64, 62, 64],
      chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]],
      snare: [0, 0, 0, 0, 0, 0, 0, 0],
      timpani: [1, 0, 0, 0, 0, 0, 1, 0]
    },
    march: {
      bpm: 116,
      leadType: "square",
      bass: [43, 43, 50, 43, 48, 48, 50, 43],
      melody: [67, 67, 71, 74, 74, 72, 71, 69, 67, 71, 74, 79, 76, 74, 72, 71],
      chords: [[55, 59, 62], [55, 59, 62], [60, 64, 67], [57, 62, 66]],
      snare: [1, 0, 1, 1, 1, 0, 1, 1],
      timpani: [1, 0, 0, 0, 1, 0, 1, 0]
    },
    battle: {
      bpm: 128,
      leadType: "sawtooth",
      bass: [38, 38, 45, 38, 41, 41, 43, 45],
      melody: [62, 62, 65, 69, 70, 69, 65, 64, 62, 69, 74, 72, 70, 69, 67, 65],
      chords: [[50, 53, 57], [50, 53, 57], [53, 57, 60], [52, 55, 58]],
      snare: [1, 1, 0, 1, 1, 0, 1, 1],
      timpani: [1, 0, 1, 0, 1, 0, 1, 1]
    },
    egypt: {
      bpm: 108,
      leadType: "sawtooth",
      bass: [40, 40, 41, 40, 44, 41, 40, 40],
      melody: [64, 65, 68, 69, 68, 65, 64, 62, 64, 68, 71, 69, 68, 65, 64, 64],
      chords: [[52, 56, 59], [53, 57, 60], [52, 56, 59], [50, 53, 57]],
      snare: [1, 0, 0, 1, 0, 1, 1, 0],
      timpani: [1, 0, 1, 0, 1, 0, 0, 1]
    },
    coronation: {
      bpm: 82,
      leadType: "sawtooth",
      bass: [48, 48, 43, 43, 45, 45, 41, 43],
      melody: [72, 76, 79, 76, 74, 71, 74, 72, 69, 72, 76, 72, 74, 76, 74, 72],
      chords: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
      snare: [0, 0, 0, 0, 1, 0, 0, 0],
      timpani: [1, 0, 0, 0, 1, 0, 0, 0]
    },
    russia: {
      bpm: 92,
      leadType: "sawtooth",
      bass: [36, 36, 39, 38, 36, 34, 32, 31],
      melody: [60, 63, 62, 60, 58, 60, 55, 55, 60, 63, 67, 65, 63, 62, 60, 59],
      chords: [[48, 51, 55], [46, 50, 53], [44, 48, 51], [43, 47, 50]],
      snare: [1, 0, 0, 0, 1, 0, 1, 0],
      timpani: [1, 0, 0, 0, 1, 0, 0, 0]
    },
    waterloo: {
      bpm: 132,
      leadType: "sawtooth",
      bass: [36, 36, 43, 36, 39, 39, 41, 43],
      melody: [60, 63, 67, 72, 70, 67, 65, 63, 62, 65, 67, 71, 72, 70, 68, 67],
      chords: [[48, 51, 55], [51, 55, 58], [44, 48, 51], [43, 47, 50]],
      snare: [1, 1, 1, 0, 1, 1, 0, 1],
      timpani: [1, 0, 1, 0, 1, 1, 1, 0]
    },
    epilogue: {
      bpm: 64,
      leadType: "sine",
      bass: [45, 45, 41, 41, 48, 48, 43, 43],
      melody: [69, 64, 60, 64, 65, 69, 64, 60, 67, 64, 62, 60, 59, 62, 64, 69],
      chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]],
      snare: [0, 0, 0, 0, 0, 0, 0, 0],
      timpani: [0, 0, 0, 0, 0, 0, 0, 0]
    }
  };

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function init() {
    if (initialized) {
      if (ctx && ctx.state === "suspended") ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterFilter = ctx.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.value = 18000;

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.72;

    musicGain = ctx.createGain();
    musicGain.gain.value = musicMuted ? 0 : 0.28;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.75;

    ambGain = ctx.createGain();
    ambGain.gain.value = 0.14;

    musicGain.connect(masterFilter);
    sfxGain.connect(masterFilter);
    ambGain.connect(masterFilter);
    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Pre-generate 2 seconds of white noise buffer for explosions, snare, wind, sabre whoosh
    const len = ctx.sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    initialized = true;
    startAmbience("wind");
  }

  function startAmbience(mode) {
    if (!ctx || !noiseBuffer) return;
    if (ambSource) {
      try { ambSource.stop(); } catch (e) {}
    }
    ambSource = ctx.createBufferSource();
    ambSource.buffer = noiseBuffer;
    ambSource.loop = true;

    ambFilter = ctx.createBiquadFilter();
    if (mode === "rain") {
      ambFilter.type = "bandpass";
      ambFilter.frequency.value = 1400;
      ambFilter.Q.value = 0.6;
      ambGain.gain.setTargetAtTime(0.16, ctx.currentTime, 0.5);
    } else if (mode === "snow") {
      ambFilter.type = "bandpass";
      ambFilter.frequency.value = 520;
      ambFilter.Q.value = 1.6;
      ambGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.5);
    } else if (mode === "sand") {
      ambFilter.type = "bandpass";
      ambFilter.frequency.value = 780;
      ambFilter.Q.value = 1.1;
      ambGain.gain.setTargetAtTime(0.12, ctx.currentTime, 0.5);
    } else if (mode === "ocean") {
      ambFilter.type = "lowpass";
      ambFilter.frequency.value = 420;
      ambGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.5);
    } else {
      ambFilter.type = "lowpass";
      ambFilter.frequency.value = 340;
      ambGain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.5);
    }
    ambSource.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambSource.start();
  }

  function setWeatherAmbience(weather, biome) {
    if (!initialized) return;
    if (biome === "st_helena" || biome === "corsica") startAmbience("ocean");
    else if (weather === "rain") startAmbience("rain");
    else if (weather === "snow") startAmbience("snow");
    else if (weather === "sand") startAmbience("sand");
    else startAmbience("wind");
  }

  function playNote(freq, startTime, dur, type, vol, target, filterFreq) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    osc.type = type || "sawtooth";
    osc.frequency.setValueAtTime(freq, startTime);

    f.type = "lowpass";
    f.frequency.setValueAtTime(filterFreq || 1600, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.04, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(f);
    f.connect(g);
    g.connect(target || musicGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);
  }

  function playSnare(time, vol) {
    if (!ctx || !noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
    src.connect(hp);
    hp.connect(g);
    g.connect(musicGain);
    src.start(time);
    src.stop(time + 0.13);
  }

  function playTimpani(time, freq, vol) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.4, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.07);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.36);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(time);
    osc.stop(time + 0.38);
  }

  function setMusicTheme(themeName) {
    if (currentTheme === themeName && seqTimer) return;
    currentTheme = themeName;
    if (seqTimer) {
      clearInterval(seqTimer);
      seqTimer = null;
    }
    const theme = THEMES[themeName] || THEMES.title;
    stepIdx = 0;
    const stepMs = (60 / theme.bpm / 2) * 1000;

    seqTimer = setInterval(() => {
      if (!ctx || ctx.state !== "running" || muted || musicMuted) return;
      const now = ctx.currentTime + 0.02;
      const dur = stepMs / 1000;

      // Melody
      const melNote = theme.melody[stepIdx % theme.melody.length];
      if (melNote) {
        const isEpilogue = themeName === "epilogue" || themeName === "corsica";
        playNote(
          midiToFreq(melNote),
          now,
          isEpilogue ? dur * 2.2 : dur * 1.35,
          theme.leadType,
          isEpilogue ? 0.17 : 0.13,
          musicGain,
          isEpilogue ? 1400 : 1850
        );
      }

      // Bass on every 2nd step
      if (stepIdx % 2 === 0) {
        const bNote = theme.bass[(stepIdx / 2) % theme.bass.length];
        playNote(midiToFreq(bNote), now, dur * 2.0, "triangle", 0.24, musicGain, 450);
      }

      // Warm orchestral pad chord on every 4th step
      if (stepIdx % 4 === 0) {
        const chord = theme.chords[(stepIdx / 4) % theme.chords.length];
        chord.forEach(n => {
          playNote(midiToFreq(n), now, dur * 3.8, "sawtooth", 0.055, musicGain, 900);
        });
      }

      // Napoleonic Snare & Timpani
      if (theme.snare[stepIdx % theme.snare.length]) {
        playSnare(now, 0.14);
      }
      if (theme.timpani[stepIdx % theme.timpani.length]) {
        playTimpani(now, 72, 0.28);
      }

      stepIdx++;
    }, stepMs);
  }

  function setSlowMoAudio(active) {
    if (!ctx || !masterFilter) return;
    masterFilter.frequency.setTargetAtTime(active ? 720 : 18000, ctx.currentTime, 0.12);
    if (active) {
      playFocusToggle(true);
      if (!heartbeatTimer) {
        heartbeatTimer = setInterval(() => {
          if (!ctx || muted) return;
          const now = ctx.currentTime;
          playTimpani(now, 52, 0.45);
          playTimpani(now + 0.22, 46, 0.3);
        }, 850);
      }
    } else {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
      playFocusToggle(false);
    }
  }

  // -------------------- COMBAT & CINEMATIC SFX --------------------

  function playSabreSwing(heavy) {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(heavy ? 650 : 1200, now);
    bp.frequency.exponentialRampToValueAtTime(heavy ? 240 : 380, now + (heavy ? 0.26 : 0.16));
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(heavy ? 0.38 : 0.26, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.28 : 0.18));
    src.connect(bp);
    bp.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.3);
  }

  function playHit(heavy) {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    // Punchy low body impact
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(heavy ? 160 : 195, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(heavy ? 0.55 : 0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);

    // Metallic slash bite
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "highpass";
    bp.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.25 : 0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  function playParry(perfect) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const freqs = perfect ? [1180, 1790, 2640, 3520] : [780, 1140, 1620];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + (perfect ? 0.65 : 0.28));
      g.gain.setValueAtTime((perfect ? 0.24 : 0.16) / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (perfect ? 0.7 : 0.3));
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.72);
    });
  }

  function playPistol() {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(3600, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.35);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.68, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(lp);
    lp.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.45);

    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(170, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    bg.gain.setValueAtTime(0.52, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    boom.connect(bg);
    bg.connect(sfxGain);
    boom.start(now);
    boom.stop(now + 0.26);
  }

  function playCannon() {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    // Thunderous sub-bass
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.65);
    og.gain.setValueAtTime(0.85, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(og);
    og.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.75);

    // Explosive blast roar
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1200, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.95);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.75, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(sfxGain);
    src.start(now);
    src.stop(now + 1.1);
  }

  function playBugle() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    // Napoleonic charge bugle arpeggio: C5 - E5 - G5 - C6!
    const notes = [
      { n: 67, t: 0.0, d: 0.14 },
      { n: 72, t: 0.14, d: 0.14 },
      { n: 76, t: 0.28, d: 0.14 },
      { n: 79, t: 0.42, d: 0.42 }
    ];
    notes.forEach(item => {
      playNote(midiToFreq(item.n), now + item.t, item.d, "sawtooth", 0.24, sfxGain, 2600);
      playNote(midiToFreq(item.n - 12), now + item.t, item.d, "sawtooth", 0.12, sfxGain, 1500);
    });
  }

  function playHoof() {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(115 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  function playHorseWhinny() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(920, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.62);
    lfo.frequency.value = 18;
    lfoGain.gain.value = 38;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(bp);
    bp.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.67);
    lfo.stop(now + 0.67);
  }

  function playFocusToggle(entering) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(entering ? 220 : 80, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 52 : 240, now + 0.35);
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  function playQuoteSting() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    playNote(midiToFreq(45), now, 1.3, "sawtooth", 0.14, sfxGain, 700);
    playNote(midiToFreq(52), now, 1.3, "sawtooth", 0.11, sfxGain, 900);
    playTimpani(now, 64, 0.32);
  }

  function playVictoryFanfare() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const chord = [60, 64, 67, 72];
    chord.forEach((n, i) => {
      playNote(midiToFreq(n), now + i * 0.08, 1.6, "sawtooth", 0.15, sfxGain, 2200);
    });
    playTimpani(now, 65, 0.45);
    playTimpani(now + 0.32, 65, 0.5);
  }

  // Deep Heroic Brass & Low String Swell behind Napoleon's epic movie speeches!
  function playHeroicVoiceSwell() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    playNote(midiToFreq(38), now, 2.4, "sawtooth", 0.12, sfxGain, 520); // Deep D2 horn pedal
    playNote(midiToFreq(45), now + 0.08, 2.2, "sawtooth", 0.09, sfxGain, 680); // A2 fifth
    playNote(midiToFreq(50), now + 0.16, 2.0, "triangle", 0.10, sfxGain, 900); // D3 heroic resonance
    playTimpani(now, 58, 0.28);
  }

  function playFootstep() {
    if (!ctx || !noiseBuffer || muted) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    src.connect(lp);
    lp.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.06);
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.05);
    }
    return muted;
  }

  function toggleMusic() {
    musicMuted = !musicMuted;
    if (musicGain && ctx) {
      musicGain.gain.setTargetAtTime(musicMuted ? 0 : 0.28, ctx.currentTime, 0.05);
    }
    return musicMuted;
  }

  function duckMusic(ducked) {
    if (!musicGain || !ctx || musicMuted || muted) return;
    musicGain.gain.setTargetAtTime(ducked ? 0.11 : 0.28, ctx.currentTime, 0.22);
  }

  return {
    init,
    setMusicTheme,
    setWeatherAmbience,
    setSlowMoAudio,
    playSabreSwing,
    playHit,
    playParry,
    playPistol,
    playCannon,
    playBugle,
    playHoof,
    playHorseWhinny,
    playFocusToggle,
    playQuoteSting,
    playVictoryFanfare,
    playHeroicVoiceSwell,
    playFootstep,
    toggleMute,
    toggleMusic,
    duckMusic,
    isMuted: () => muted,
    isMusicMuted: () => musicMuted
  };
})();
