(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Procedural Web Audio SFX (100% offline, lazy unlocked)
  class NyezSFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try { this.muted = localStorage.getItem('nyez_arcade_mute') === '1'; } catch {}
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.32;
        this.master.connect(this.ctx.destination);
      } catch {}
    }

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem('nyez_arcade_mute', this.muted ? '1' : '0'); } catch {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.32, this.ctx.currentTime, 0.02);
      }
      return this.muted;
    }

    tone(freq, dur = 0.11, type = 'sine', vol = 0.25, endFreq = null, delay = 0) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    click() { this.tone(620, 0.06, 'triangle', 0.18, 760); }
    pop(p = 520) { this.tone(p, 0.09, 'sine', 0.24, p * 1.45); }
    coin() { this.tone(987, 0.08, 'sine', 0.22); this.tone(1318, 0.18, 'sine', 0.22, null, 0.07); }
    laser() { this.tone(920, 0.1, 'sawtooth', 0.14, 210); }
    boom() { this.tone(150, 0.24, 'sawtooth', 0.26, 42); }
    bounce(p = 360) { this.tone(p, 0.08, 'triangle', 0.22, p * 1.2); }
    lose() { this.tone(330, 0.16, 'sawtooth', 0.18, 220); this.tone(220, 0.28, 'sawtooth', 0.18, 110, 0.14); }
    win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.22, null, i * 0.08)); }
    note(idx) {
      const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00];
      this.tone(scale[((idx % scale.length) + scale.length) % scale.length], 0.22, 'triangle', 0.25);
    }
  }

  const sfx = new NyezSFX();

  const store = {
    getBest(id, fallback = 0) {
      try {
        const v = Number(localStorage.getItem('nyez_best_' + id));
        return Number.isFinite(v) && v > 0 ? v : fallback;
      } catch { return fallback; }
    },
    setBest(id, val, lowerIsBetter = false) {
      const prev = this.getBest(id, 0);
      const isNew = prev === 0 || (lowerIsBetter ? val < prev : val > prev);
      if (isNew) {
        try { localStorage.setItem('nyez_best_' + id, String(val)); } catch {}
      }
      return isNew ? val : prev;
    },
    load(id, fallback) {
      try {
        const raw = localStorage.getItem('nyez_save_' + id);
        return raw ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    save(id, obj) {
      try { localStorage.setItem('nyez_save_' + id, JSON.stringify(obj)); } catch {}
    },
  };

  // Unified Shell Builder
  function createShell(cfg) {
    document.title = `${cfg.title} — NYEZ MINIGAMES`;
    const root = document.getElementById('arcade-shell');
    root.innerHTML = `
      <header class="arc-top">
        <div class="arc-left">
          <a class="arc-back" href="../../index.html">← NYEZ HUB</a>
          <span class="arc-title">${cfg.title}</span>
        </div>
        <div class="arc-center">
          <div class="arc-stat cyan"><span id="lblStat1">${cfg.stat1Label || 'SCORE'}</span><strong id="valStat1" class="mono">0</strong></div>
          <div class="arc-stat gold"><span id="lblStat2">${cfg.stat2Label || 'BEST'}</span><strong id="valStat2" class="mono">${store.getBest(cfg.id, 0)}</strong></div>
          <div class="arc-stat" id="wrapStat3"><span id="lblStat3">${cfg.stat3Label || 'LEVEL'}</span><strong id="valStat3" class="mono">1</strong></div>
        </div>
        <div class="arc-right">
          <button id="arcRestart" class="arc-btn" title="Restart (R)">↻ Restart</button>
          <button id="arcMute" class="arc-btn" title="Mute (M)">${sfx.muted ? '🔇' : '🔊'}</button>
        </div>
      </header>
      <main class="arc-stage" id="arcStage"></main>
      <footer class="arc-hint-bar" id="arcHint">${cfg.hint || 'Click or use keyboard controls to play'}</footer>
    `;

    const stage = document.getElementById('arcStage');
    const stat1 = document.getElementById('valStat1');
    const stat2 = document.getElementById('valStat2');
    const stat3 = document.getElementById('valStat3');
    const wrapStat3 = document.getElementById('wrapStat3');
    if (cfg.hideStat3) wrapStat3.classList.add('hidden');

    const overlay = document.createElement('div');
    overlay.className = 'arc-overlay hidden';
    overlay.innerHTML = `
      <div class="arc-modal">
        <div class="arc-modal-eyebrow" id="arcOverEye">${cfg.genre || 'ARCADE'}</div>
        <h2 id="arcOverTitle">${cfg.title}</h2>
        <p id="arcOverText">${cfg.desc || ''}</p>
        <button id="arcOverBtn" class="arc-primary-btn">▶ Play</button>
      </div>
    `;
    stage.appendChild(overlay);

    const api = {
      id: cfg.id,
      stage,
      overlay,
      sfx,
      store,
      setStat1(v) { stat1.textContent = String(v); },
      setStat2(v) { stat2.textContent = String(v); },
      setStat3(v) { stat3.textContent = String(v); },
      updateScore(score, lowerIsBetter = false) {
        const prevTxt = stat1.textContent;
        stat1.textContent = String(score);
        if (String(score) !== prevTxt && score > 0) {
          stat1.classList.remove('arc-stat-bump');
          void stat1.offsetWidth;
          stat1.classList.add('arc-stat-bump');
        }
        if (score > 0) {
          const best = store.setBest(cfg.id, score, lowerIsBetter);
          stat2.textContent = String(best);
        }
      },
      popText(container, text, color = '#ffd166', xPct = 50, yPct = 45) {
        if (!container) return;
        const el = document.createElement('div');
        el.className = 'arc-float-pop';
        el.style.color = color;
        el.style.left = `${xPct}%`;
        el.style.top = `${yPct}%`;
        el.textContent = text;
        container.appendChild(el);
        setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 920);
      },
      showOverlay(title, text, btnText = '▶ Play Again', onBtn = null, eyebrow = null) {
        if (eyebrow) document.getElementById('arcOverEye').textContent = eyebrow;
        document.getElementById('arcOverTitle').textContent = title;
        document.getElementById('arcOverText').textContent = text;
        const btn = document.getElementById('arcOverBtn');
        btn.textContent = btnText;
        btn.onclick = () => {
          sfx.click();
          overlay.classList.add('hidden');
          if (onBtn) onBtn();
        };
        overlay.classList.remove('hidden');
      },
      hideOverlay() { overlay.classList.add('hidden'); },
      makeCanvas(w = 900, h = 560) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.className = 'arc-canvas';
        stage.insertBefore(c, overlay);
        const fit = () => {
          const padW = Math.max(260, stage.clientWidth - 24);
          const padH = Math.max(220, stage.clientHeight - 24);
          const sc = Math.min(padW / w, padH / h);
          c.style.width = `${Math.floor(w * sc)}px`;
          c.style.height = `${Math.floor(h * sc)}px`;
        };
        fit();
        window.addEventListener('resize', fit);
        return { canvas: c, ctx: c.getContext('2d'), w, h };
      },
      makeDomStage() {
        const div = document.createElement('div');
        div.className = 'arc-dom-stage';
        stage.insertBefore(div, overlay);
        return div;
      },
      onRestart: null,
    };

    document.getElementById('arcRestart').addEventListener('click', () => {
      sfx.click();
      overlay.classList.add('hidden');
      if (api.onRestart) api.onRestart();
    });
    document.getElementById('arcMute').addEventListener('click', () => {
      const m = sfx.toggleMute();
      document.getElementById('arcMute').textContent = m ? '🔇' : '🔊';
    });
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'KeyM') {
        const m = sfx.toggleMute();
        document.getElementById('arcMute').textContent = m ? '🔇' : '🔊';
      } else if (e.code === 'KeyR' && !cfg.disableRKey) {
        overlay.classList.add('hidden');
        if (api.onRestart) api.onRestart();
      }
    });

    return api;
  }

  window.NyezArcade = {
    clamp, lerp, rand, randInt, pick, sfx, store, createShell,
    engines: {},
    register(id, fn) { this.engines[id] = fn; },
    boot(id) {
      const fn = this.engines[id];
      if (!fn) {
        document.body.innerHTML = `<div style="padding:40px;color:#fff">Game "${id}" not found.</div>`;
        return;
      }
      fn(this);
    },
  };
})();
