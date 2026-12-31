(() => {
  'use strict';
  const A = window.NyezArcade;

  // =========================================================================
  // 1. NEON BEAT 4K (rhythm_beats)
  // =========================================================================
  A.register('rhythm_beats', () => {
    const sh = A.createShell({
      id: 'rhythm_beats', title: 'Neon Beat 4K', genre: '4-LANE RHYTHM',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'COMBO',
      hint: 'Press D, F, J, K (or Click Lanes) when falling neon notes cross the glowing Hit Line!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(640, 560);
    const KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
    const LABELS = ['D', 'F', 'J', 'K'];
    const COLS = ['#38e8ff', '#00e08a', '#ffd166', '#ff4d6d'];
    const hitY = h - 92, laneW = 110, startX = (w - laneW * 4) / 2;
    let notes, flashes, score, combo, misses, judge, judgeT, spT, beatIdx, over;

    function reset() {
      notes = []; flashes = [0, 0, 0, 0]; score = 0; combo = 0; misses = 0;
      judge = ''; judgeT = 0; spT = 0.35; beatIdx = 0; over = false;
      sh.setStat1(0); sh.setStat3('0x');
    }
    sh.onRestart = reset;

    function hitLane(ln) {
      if (over) return;
      flashes[ln] = 0.18;
      let bestI = -1, bestD = 999;
      notes.forEach((n, i) => {
        if (n.lane === ln) {
          const d = Math.abs(n.y - hitY);
          if (d < bestD) { bestD = d; bestI = i; }
        }
      });
      if (bestI >= 0 && bestD < 62) {
        const perf = bestD < 26;
        combo++; score += (perf ? 100 : 60) + combo * 5;
        judge = perf ? 'PERFECT!' : 'GOOD!'; judgeT = 0.45;
        A.sfx.note(ln * 2 + (combo % 3));
        notes.splice(bestI, 1);
        sh.updateScore(score); sh.setStat3(`${combo}x`);
      } else {
        combo = 0; judge = 'MISS'; judgeT = 0.35; sh.setStat3('0x'); A.sfx.click();
      }
    }

    window.addEventListener('keydown', (e) => {
      const idx = KEYS.indexOf(e.code);
      if (idx >= 0 && !e.repeat) hitLane(idx);
    });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (w / r.width);
      const ln = Math.floor((mx - startX) / laneW);
      if (ln >= 0 && ln < 4) hitLane(ln);
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const spd = 310 + Math.min(200, score * 0.02);
        spT -= dt;
        if (spT <= 0) {
          const pat = [0, 1, 2, 3, 2, 1, 0, 2, 3, 1, 0, 3];
          const ln = Math.random() < 0.65 ? pat[beatIdx % pat.length] : A.randInt(0, 3);
          notes.push({ lane: ln, y: -20 });
          beatIdx++;
          spT = Math.max(0.24, 0.46 - score * 0.000018);
        }
        for (let i = notes.length - 1; i >= 0; i--) {
          notes[i].y += spd * dt;
          if (notes[i].y > hitY + 64) {
            notes.splice(i, 1); combo = 0; misses++; judge = 'MISS'; judgeT = 0.4;
            sh.setStat3('0x'); A.sfx.lose();
            if (misses >= 10) {
              over = true; sh.updateScore(score);
              sh.showOverlay('TRACK COMPLETE!', `Final Score: ${score}`, '▶ Replay Track', reset, 'NEON BEAT 4K');
            }
          }
        }
      }
      for (let i = 0; i < 4; i++) if (flashes[i] > 0) flashes[i] -= dt;
      if (judgeT > 0) judgeT -= dt;

      ctx.fillStyle = '#070a18'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        const lx = startX + i * laneW;
        ctx.fillStyle = flashes[i] > 0 ? COLS[i] + '33' : 'rgba(255,255,255,0.03)';
        ctx.fillRect(lx + 3, 0, laneW - 6, h);
        ctx.strokeStyle = COLS[i]; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(lx + 10, hitY - 14, laneW - 20, 28, 8); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(LABELS[i], lx + laneW / 2, hitY + 42);
      }
      notes.forEach(n => {
        const lx = startX + n.lane * laneW;
        ctx.fillStyle = COLS[n.lane]; ctx.shadowColor = COLS[n.lane]; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.roundRect(lx + 14, n.y - 11, laneW - 28, 22, 8); ctx.fill(); ctx.shadowBlur = 0;
      });
      if (judgeT > 0) {
        ctx.fillStyle = judge === 'MISS' ? '#ff4d6d' : '#ffd166';
        ctx.font = '900 28px system-ui'; ctx.fillText(judge, w / 2, 110);
      }
      ctx.fillStyle = '#9eb3cc'; ctx.font = 'bold 13px system-ui'; ctx.fillText(`MISSES: ${misses} / 10`, w / 2, 28);
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 2. SYNTH TILES (piano_tiles)
  // =========================================================================
  A.register('piano_tiles', () => {
    const sh = A.createShell({
      id: 'piano_tiles', title: 'Synth Tiles', genre: 'MUSICAL TILES',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'TEMPO',
      hint: 'Click Falling Glowing Tiles or press D, F, J, K to play the melody! Don\'t let a tile escape!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(500, 580);
    const KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
    const MELODY = [0,0,4,4,5,5,4, 3,3,2,2,1,1,0, 4,4,3,3,2,2,1, 4,4,3,3,2,2,1];
    const colW = w / 4, tileH = 128;
    let tiles, score, noteIdx, speed, over;

    function addTile(y) {
      tiles.push({ col: A.randInt(0, 3), y, hit: false, note: MELODY[noteIdx++ % MELODY.length] });
    }
    function reset() {
      tiles = []; score = 0; noteIdx = 0; speed = 230; over = false;
      for (let i = 0; i < 5; i++) addTile(h - 240 - i * tileH);
      sh.setStat1(0); sh.setStat3('1.0x');
    }
    sh.onRestart = reset;

    function tapCol(col) {
      if (over) return;
      const target = tiles.find(t => !t.hit);
      if (!target) return;
      if (target.col === col) {
        target.hit = true; score += 10; speed = Math.min(540, 230 + score * 0.45);
        A.sfx.note(target.note); sh.updateScore(score); sh.setStat3(`${(speed / 230).toFixed(1)}x`);
      } else {
        over = true; A.sfx.lose(); sh.updateScore(score);
        sh.showOverlay('WRONG KEY!', `Score: ${score}`, '▶ Play Again', reset, 'SYNTH TILES');
      }
    }
    window.addEventListener('keydown', (e) => { const idx = KEYS.indexOf(e.code); if (idx >= 0 && !e.repeat) tapCol(idx); });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      const col = A.clamp(Math.floor(((e.clientX - r.left) * (w / r.width)) / colW), 0, 3);
      tapCol(col);
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        tiles.forEach(t => t.y += speed * dt);
        if (tiles[0] && tiles[0].y > h) {
          if (!tiles[0].hit) {
            over = true; A.sfx.lose(); sh.updateScore(score);
            sh.showOverlay('MISSED TILE!', `Score: ${score}`, '▶ Play Again', reset, 'SYNTH TILES');
          } else {
            tiles.shift();
          }
        }
        const top = tiles[tiles.length - 1];
        if (!top || top.y > -tileH) addTile((top ? top.y : 0) - tileH);
      }

      ctx.fillStyle = '#090d1a'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * colW, 0); ctx.lineTo(i * colW, h); ctx.stroke(); }

      tiles.forEach(t => {
        ctx.fillStyle = t.hit ? 'rgba(0,224,138,0.22)' : '#38e8ff';
        ctx.beginPath(); ctx.roundRect(t.col * colW + 6, t.y + 4, colW - 12, tileH - 8, 10); ctx.fill();
        if (!t.hit) {
          ctx.fillStyle = '#071222'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'center';
          ctx.fillText(['D','F','J','K'][t.col], t.col * colW + colW / 2, t.y + tileH / 2 + 6);
        }
      });
      ctx.textAlign = 'left';
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 3. REFLEX LAB (reaction_lab)
  // =========================================================================
  A.register('reaction_lab', () => {
    const sh = A.createShell({
      id: 'reaction_lab', title: 'Reflex Lab', genre: 'SPEED & AIM TRAINER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'AVG MS',
      hint: 'Click glowing green lights for ms reaction speed OR switch to Rapid Aim 20-target mode!'
    });
    const root = sh.makeDomStage();
    let mode = 'react', state = 'idle', tStart = 0, timer = null, times = [], aimLeft = 0, aimStart = 0, aimScore = 0;

    function reset() {
      clearTimeout(timer); state = 'idle'; times = []; aimLeft = 0; aimScore = 0;
      sh.setStat1(0); sh.setStat3('--'); render();
    }
    sh.onRestart = reset;

    function render() {
      root.innerHTML = `
        <div class="dom-panel" style="max-width:640px;width:100%;text-align:center">
          <div class="dom-row" style="justify-content:center;margin-bottom:14px">
            <button id="mReact" class="dom-btn ${mode==='react'?'primary':''}">⚡ Reaction Test</button>
            <button id="mAim" class="dom-btn ${mode==='aim'?'primary':''}">🎯 Rapid Aim 20</button>
          </div>
          <div id="rlArea" style="height:320px;border-radius:14px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-direction:column;cursor:pointer;user-select:none"></div>
        </div>
      `;
      root.querySelector('#mReact').onclick = () => { mode = 'react'; reset(); };
      root.querySelector('#mAim').onclick = () => { mode = 'aim'; reset(); };
      const area = root.querySelector('#rlArea');

      if (mode === 'react') {
        const bg = state === 'go' ? '#00e08a' : state === 'wait' ? '#ef4444' : 'rgba(255,255,255,0.06)';
        area.style.background = bg; area.style.color = state === 'go' ? '#061420' : '#fff';
        area.innerHTML = state === 'idle'
          ? `<h2>Click to Start Round ${times.length + 1}/5</h2><p>Click as soon as the panel turns GREEN!</p>`
          : state === 'wait' ? `<h2>WAIT FOR GREEN...</h2>`
          : `<h1>CLICK NOW!</h1>`;
        area.onclick = () => {
          if (state === 'idle') {
            state = 'wait'; render();
            timer = setTimeout(() => { state = 'go'; tStart = performance.now(); A.sfx.pop(740); render(); }, A.rand(1200, 3400));
          } else if (state === 'wait') {
            clearTimeout(timer); state = 'idle'; A.sfx.lose(); render();
          } else if (state === 'go') {
            const ms = Math.round(performance.now() - tStart);
            times.push(ms); state = 'idle'; A.sfx.coin();
            const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
            const pts = Math.max(50, 600 - avg);
            sh.setStat3(`${avg} ms`); sh.updateScore(pts);
            if (times.length >= 5) {
              A.sfx.win();
              sh.showOverlay(`${avg} ms AVERAGE!`, `5-Round Times: ${times.join(', ')} ms`, '▶ Test Again', reset, 'REFLEX LAB');
            } else render();
          }
        };
      } else {
        area.style.background = '#091022';
        if (aimLeft <= 0) {
          area.innerHTML = `<h2>Rapid Aim — 20 Targets</h2><button id="goAim" class="dom-btn primary">▶ Start Aim Burst</button>`;
          area.querySelector('#goAim').onclick = (e) => {
            e.stopPropagation(); aimLeft = 20; aimStart = performance.now(); aimScore = 0; spawnDot();
          };
        }
        function spawnDot() {
          area.innerHTML = `<div style="position:absolute;top:10px;left:14px;color:#9eb3cc;font-size:13px">Targets left: ${aimLeft}</div>`;
          const dot = document.createElement('button');
          dot.style.cssText = `position:absolute;left:${A.rand(30, 520)}px;top:${A.rand(36, 250)}px;width:48px;height:48px;border-radius:50%;border:3px solid #fff;background:#38e8ff;cursor:pointer;box-shadow:0 0 18px #38e8ff`;
          dot.onclick = (ev) => {
            ev.stopPropagation(); aimLeft--; aimScore += 50; A.sfx.pop(640);
            if (aimLeft <= 0) {
              const sec = (performance.now() - aimStart) / 1000;
              const final = Math.round(2500 / Math.max(1, sec));
              sh.updateScore(final); sh.setStat3(`${(sec / 20 * 1000).toFixed(0)} ms`); A.sfx.win();
              sh.showOverlay('AIM BURST DONE!', `20 hits in ${sec.toFixed(2)}s • Score: ${final}`, '▶ Go Again', reset, 'REFLEX LAB');
            } else spawnDot();
          };
          area.appendChild(dot);
        }
      }
    }
    reset();
  });

  // =========================================================================
  // 4. CYBER TYPE RUSH (typing_turbo) — disableRKey: true!
  // =========================================================================
  A.register('typing_turbo', () => {
    const sh = A.createShell({
      id: 'typing_turbo', title: 'Cyber Type Rush', genre: 'TYPING SHOOTER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'SHIELDS',
      disableRKey: true,
      hint: 'Type the descending Neon Words on your keyboard to blast them with lasers!'
    });
    const { ctx, w, h } = sh.makeCanvas(820, 520);
    const WORDS = ['neon','cyber','laser','nova','orbit','pulse','turbo','pixel','comet','spark','hyper','drift','shield','matrix','vector','photon','quasar','rocket','astro','binary','chrome','prism','zenith','vortex','plasma','nebula','quantum','arcade','signal','synth'];
    let foes, locked, typed, score, shields, lasers, spCd, over;

    function reset() {
      foes = []; locked = null; typed = ''; score = 0; shields = 3; lasers = []; spCd = 0.4; over = false;
      sh.setStat1(0); sh.setStat3('♥♥♥');
    }
    sh.onRestart = reset;

    window.addEventListener('keydown', (e) => {
      if (over || e.ctrlKey || e.metaKey || e.altKey) return;
      const ch = e.key.toLowerCase();
      if (ch.length !== 1 || ch < 'a' || ch > 'z') return;
      if (!locked) {
        locked = foes.filter(f => f.word.startsWith(ch)).sort((a, b) => b.y - a.y)[0] || null;
      }
      if (locked && locked.word[locked.idx] === ch) {
        locked.idx++;
        lasers.push({ x: locked.x, y: locked.y, life: 0.14 });
        A.sfx.laser();
        if (locked.idx >= locked.word.length) {
          score += locked.word.length * 25; sh.updateScore(score); A.sfx.coin();
          foes = foes.filter(f => f !== locked); locked = null;
        }
      } else {
        A.sfx.click();
      }
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        spCd -= dt;
        if (spCd <= 0) {
          const used = new Set(foes.map(f => f.word[0]));
          const pool = WORDS.filter(wd => !used.has(wd[0]));
          const word = A.pick(pool.length ? pool : WORDS);
          foes.push({ word, idx: 0, x: A.rand(90, w - 90), y: -20, spd: 46 + Math.min(90, score * 0.025) });
          spCd = Math.max(0.85, 2.0 - score * 0.0003);
        }
        for (let i = foes.length - 1; i >= 0; i--) {
          const f = foes[i]; f.y += f.spd * dt;
          if (f.y > h - 55) {
            if (locked === f) locked = null;
            foes.splice(i, 1); shields--; sh.setStat3('♥'.repeat(Math.max(0, shields))); A.sfx.boom();
            if (shields <= 0) {
              over = true; sh.updateScore(score);
              sh.showOverlay('SHIELDS DOWN!', `Final Score: ${score}`, '▶ Type Again', reset, 'CYBER TYPE RUSH');
            }
          }
        }
        for (let i = lasers.length - 1; i >= 0; i--) { lasers[i].life -= dt; if (lasers[i].life <= 0) lasers.splice(i, 1); }
      }

      ctx.fillStyle = '#070b1a'; ctx.fillRect(0, 0, w, h);
      lasers.forEach(l => {
        ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(w / 2, h - 24); ctx.lineTo(l.x, l.y); ctx.stroke();
      });
      foes.forEach(f => {
        const isL = f === locked;
        ctx.fillStyle = isL ? 'rgba(56,232,255,0.2)' : 'rgba(255,255,255,0.08)';
        ctx.strokeStyle = isL ? '#38e8ff' : 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
        const bw = f.word.length * 14 + 26;
        ctx.beginPath(); ctx.roundRect(f.x - bw / 2, f.y - 18, bw, 36, 10); ctx.fill(); ctx.stroke();
        ctx.font = '900 18px monospace'; ctx.textAlign = 'left';
        const sx = f.x - (f.word.length * 11) / 2;
        ctx.fillStyle = '#00e08a'; ctx.fillText(f.word.slice(0, f.idx), sx, f.y + 6);
        ctx.fillStyle = '#fff'; ctx.fillText(f.word.slice(f.idx), sx + f.idx * 11, f.y + 6);
      });
      ctx.fillStyle = '#38e8ff'; ctx.beginPath(); ctx.moveTo(w / 2, h - 42); ctx.lineTo(w / 2 + 22, h - 14); ctx.lineTo(w / 2 - 22, h - 14); ctx.closePath(); ctx.fill();
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 5. CHROMA DROP (color_catch)
  // =========================================================================
  A.register('color_catch', () => {
    const sh = A.createShell({
      id: 'color_catch', title: 'Chroma Drop', genre: 'COLOR CATCHER',
      stat1Label: 'SCORE', stat2Label: 'BEST', stat3Label: 'COMBO',
      hint: 'Move Mouse or A/D to Slide • Click or Press Space / 1-3 to Cycle Prism Color & Catch Matching Orbs!'
    });
    const { canvas, ctx, w, h } = sh.makeCanvas(760, 540);
    const PAL = ['#38e8ff', '#ff4d94', '#ffd166'];
    let keys = {}, px, colIdx, orbs, score, combo, spCd, over;

    function reset() {
      px = w / 2; colIdx = 0; orbs = []; score = 0; combo = 0; spCd = 0.4; over = false;
      sh.setStat1(0); sh.setStat3('0x');
    }
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'Space') { e.preventDefault(); colIdx = (colIdx + 1) % 3; A.sfx.click(); }
      if (e.key === '1') colIdx = 0; if (e.key === '2') colIdx = 1; if (e.key === '3') colIdx = 2;
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      px = A.clamp((e.clientX - r.left) * (w / r.width), 50, w - 50);
    });
    canvas.addEventListener('pointerdown', () => { if (!over) { colIdx = (colIdx + 1) % 3; A.sfx.click(); } });

    let last = performance.now();
    function loop(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!over) {
        const dir = ((keys['ArrowRight'] || keys['KeyD']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0);
        px = A.clamp(px + dir * 480 * dt, 50, w - 50);
        spCd -= dt;
        if (spCd <= 0) {
          const spike = Math.random() < 0.16;
          orbs.push({ x: A.rand(60, w - 60), y: -20, col: spike ? -1 : A.randInt(0, 2), spd: 195 + Math.min(220, score * 0.1) });
          spCd = Math.max(0.38, 0.92 - score * 0.0002);
        }
        const py = h - 68;
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i]; o.y += o.spd * dt;
          if (Math.abs(o.y - py) < 24 && Math.abs(o.x - px) < 54) {
            if (o.col === colIdx) {
              combo++; score += 30 + combo * 10; sh.updateScore(score); sh.setStat3(`${combo}x`); A.sfx.coin();
              orbs.splice(i, 1); continue;
            } else {
              over = true; A.sfx.lose(); sh.updateScore(score);
              sh.showOverlay(o.col < 0 ? 'SPIKE HIT!' : 'COLOR MISMATCH!', `Max Combo: ${combo} • Score: ${score}`, '▶ Catch Again', reset, 'CHROMA DROP');
            }
          }
          if (o.y > h + 30) orbs.splice(i, 1);
        }
      }

      ctx.fillStyle = '#080c1c'; ctx.fillRect(0, 0, w, h);
      orbs.forEach(o => {
        if (o.col < 0) {
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(o.x, o.y - 16); ctx.lineTo(o.x + 15, o.y + 12); ctx.lineTo(o.x - 15, o.y + 12); ctx.closePath(); ctx.fill();
        } else {
          ctx.fillStyle = PAL[o.col]; ctx.shadowColor = PAL[o.col]; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(o.x, o.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        }
      });

      ctx.fillStyle = PAL[colIdx]; ctx.shadowColor = PAL[colIdx]; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.roundRect(px - 48, h - 78, 96, 22, 11); ctx.fill(); ctx.shadowBlur = 0;
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  });

  // =========================================================================
  // 6. VOXEL & PIXEL PAINT (pixel_studio)
  // =========================================================================
  A.register('pixel_studio', () => {
    const sh = A.createShell({
      id: 'pixel_studio', title: 'Voxel & Pixel Paint', genre: 'CREATIVE STUDIO',
      stat1Label: 'PIXELS', stat2Label: 'SAVED', stat3Label: 'TOOL',
      hint: 'Click & Drag to Paint • Toggle Mirror Symmetry • Export your masterpiece as PNG!'
    });
    const root = sh.makeDomStage();
    const N = 16;
    const COLORS = ['#38e8ff','#00e08a','#ffd166','#ff4d6d','#a855f7','#f97316','#ffffff','#94a3b8','#1e293b','#000000'];
    let grid = Array(N * N).fill(''), color = COLORS[0], tool = 'pen', mirror = false, down = false;

    function countPx() { return grid.filter(Boolean).length; }
    function reset() { grid = Array(N * N).fill(''); sh.setStat1(0); renderGrid(); }
    sh.onRestart = reset;

    root.innerHTML = `
      <div class="dom-panel" style="max-width:680px;width:100%;display:grid;grid-template-columns:1fr 200px;gap:16px;align-items:start">
        <div id="pxBoard" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:1px;background:rgba(255,255,255,0.08);padding:4px;border-radius:10px;aspect-ratio:1;user-select:none"></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="font-size:12px;color:#9eb3cc;font-weight:700">PALETTE</div>
          <div id="pxPal" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px"></div>
          <button id="tPen" class="dom-btn primary">✏️ Pencil</button>
          <button id="tFill" class="dom-btn">🪣 Fill Bucket</button>
          <button id="tErase" class="dom-btn">🧽 Eraser</button>
          <button id="tMirror" class="dom-btn">🪞 Mirror: OFF</button>
          <button id="tExport" class="dom-btn" style="background:#00e08a;color:#061420;font-weight:800">⬇ Export PNG</button>
        </div>
      </div>
    `;
    const board = root.querySelector('#pxBoard');
    const pal = root.querySelector('#pxPal');

    function flood(idx, target, rep) {
      if (target === rep) return;
      const q = [idx], seen = new Set();
      while (q.length) {
        const cur = q.pop();
        if (seen.has(cur) || grid[cur] !== target) continue;
        seen.add(cur); grid[cur] = rep;
        const r = Math.floor(cur / N), c = cur % N;
        if (r > 0) q.push(cur - N); if (r < N - 1) q.push(cur + N);
        if (c > 0) q.push(cur - 1); if (c < N - 1) q.push(cur + 1);
      }
    }

    function paint(i) {
      if (tool === 'fill') { flood(i, grid[i], color); A.sfx.pop(580); }
      else {
        const val = tool === 'erase' ? '' : color;
        grid[i] = val;
        if (mirror) {
          const r = Math.floor(i / N), c = i % N;
          grid[r * N + (N - 1 - c)] = val;
        }
      }
      sh.setStat1(countPx()); renderGrid();
    }

    function renderGrid() {
      board.innerHTML = '';
      grid.forEach((col, i) => {
        const d = document.createElement('div');
        d.style.cssText = `background:${col || '#0b1222'};cursor:crosshair`;
        d.onpointerdown = (e) => { e.preventDefault(); down = true; paint(i); };
        d.onpointerenter = () => { if (down && tool !== 'fill') paint(i); };
        board.appendChild(d);
      });
    }
    window.addEventListener('pointerup', () => { down = false; });

    function renderPal() {
      pal.innerHTML = '';
      COLORS.forEach(c => {
        const b = document.createElement('button');
        b.style.cssText = `height:28px;border-radius:6px;background:${c};border:${c===color?'3px solid #fff':'1px solid rgba(255,255,255,0.2)'};cursor:pointer`;
        b.onclick = () => { color = c; tool = 'pen'; syncBtns(); renderPal(); };
        pal.appendChild(b);
      });
    }
    function syncBtns() {
      sh.setStat3(tool.toUpperCase());
      root.querySelector('#tPen').className = 'dom-btn' + (tool === 'pen' ? ' primary' : '');
      root.querySelector('#tFill').className = 'dom-btn' + (tool === 'fill' ? ' primary' : '');
      root.querySelector('#tErase').className = 'dom-btn' + (tool === 'erase' ? ' primary' : '');
      root.querySelector('#tMirror').textContent = `🪞 Mirror: ${mirror ? 'ON' : 'OFF'}`;
    }
    root.querySelector('#tPen').onclick = () => { tool = 'pen'; syncBtns(); };
    root.querySelector('#tFill').onclick = () => { tool = 'fill'; syncBtns(); };
    root.querySelector('#tErase').onclick = () => { tool = 'erase'; syncBtns(); };
    root.querySelector('#tMirror').onclick = () => { mirror = !mirror; syncBtns(); };
    root.querySelector('#tExport').onclick = () => {
      const ex = document.createElement('canvas'); ex.width = 256; ex.height = 256;
      const ectx = ex.getContext('2d');
      grid.forEach((col, i) => {
        if (!col) return;
        ectx.fillStyle = col; ectx.fillRect((i % N) * 16, Math.floor(i / N) * 16, 16, 16);
      });
      const a = document.createElement('a'); a.download = 'nyez_pixel_art.png'; a.href = ex.toDataURL(); a.click();
      sh.updateScore(countPx()); A.sfx.win();
    };
    renderPal(); syncBtns(); renderGrid();
  });
})();
