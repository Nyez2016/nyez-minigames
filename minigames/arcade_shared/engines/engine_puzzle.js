(() => {
  'use strict';
  const A = window.NyezArcade;
  const { clamp, randInt, pick, sfx } = A;

  // 33. PRISM FALL (FULL TETRIS)
  A.register('prism_tetris', () => {
    const sh = A.createShell({ id: 'prism_tetris', title: 'Prism Fall', genre: 'PUZZLE CLASSIC', stat3Label: 'LINES', hint: 'A/D Move • W/Up Rotate • S Soft Drop • Space Hard Drop!' });
    const { ctx, w, h } = sh.makeCanvas(360, 600);
    const COLS = 10, ROWS = 20, T = 30;
    const SHAPES = [
      { m: [[1, 1, 1, 1]], c: '#38e8ff' },
      { m: [[1, 1], [1, 1]], c: '#ffd166' },
      { m: [[0, 1, 0], [1, 1, 1]], c: '#a78bfa' },
      { m: [[1, 0, 0], [1, 1, 1]], c: '#3b82f6' },
      { m: [[0, 0, 1], [1, 1, 1]], c: '#ff9f43' },
      { m: [[0, 1, 1], [1, 1, 0]], c: '#00e08a' },
      { m: [[1, 1, 0], [0, 1, 1]], c: '#ff5d7a' },
    ];
    let board, cur, score, lines, over, acc, flashRows = [], flashT = 0, popups = [];
    const collide = (m, px, py) => m.some((row, y) => row.some((v, x) => v && (px + x < 0 || px + x >= COLS || py + y >= ROWS || (py + y >= 0 && board[py + y][px + x]))));
    const spawn = () => {
      const s = pick(SHAPES);
      cur = { m: s.m.map(r => [...r]), c: s.c, x: 3, y: 0 };
      if (collide(cur.m, cur.x, cur.y)) { over = true; sfx.lose(); sh.showOverlay('STACK TOPPED!', `Score: ${score} · Lines: ${lines}`, '▶ Play Again', reset); }
    };
    const lock = () => {
      cur.m.forEach((row, y) => row.forEach((v, x) => { if (v && cur.y + y >= 0) board[cur.y + y][cur.x + x] = cur.c; }));
      const full = [];
      for (let r = ROWS - 1; r >= 0; r--) if (board[r].every(Boolean)) full.push(r);
      if (full.length) {
        flashRows = full; flashT = 0.24;
        const pts = [0, 100, 300, 500, 800][full.length] || full.length * 200;
        const avgY = (full.reduce((a, b) => a + b, 0) / full.length) * T;
        popups.push({ text: full.length === 4 ? 'TETRIS! +800' : `+${pts}`, y: avgY, life: 0.9, max: 0.9 });
        sfx.coin();
      } else {
        sfx.click();
        spawn();
      }
    };
    const reset = () => { board = Array.from({ length: ROWS }, () => Array(COLS).fill(null)); score = 0; lines = 0; over = false; acc = 0; flashRows = []; flashT = 0; popups = []; sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); spawn(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (over || flashT > 0) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && !collide(cur.m, cur.x - 1, cur.y)) cur.x--;
      if ((e.code === 'ArrowRight' || e.code === 'KeyD') && !collide(cur.m, cur.x + 1, cur.y)) cur.x++;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { if (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; score++; sh.updateScore(score); } else lock(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        const rot = cur.m[0].map((_, i) => cur.m.map(row => row[i]).reverse());
        if (!collide(rot, cur.x, cur.y)) { cur.m = rot; sfx.click(); }
      }
      if (e.code === 'Space') { while (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; score += 2; } sh.updateScore(score); lock(); }
    });
    reset();
    let lt = performance.now();
    (function loop(now) {
      const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
      if (!over) {
        if (flashT > 0) {
          flashT -= dt;
          if (flashT <= 0) {
            const cleared = flashRows.length;
            flashRows.sort((a, b) => a - b).forEach(r => { board.splice(r, 1); board.unshift(Array(COLS).fill(null)); });
            flashRows = [];
            lines += cleared; score += [0, 100, 300, 500, 800][cleared] || cleared * 200;
            sh.updateScore(score); sh.setStat3(lines);
            spawn();
          }
        } else {
          acc += dt;
          const speed = Math.max(0.12, 0.62 - lines * 0.015);
          if (acc >= speed) { acc = 0; if (!collide(cur.m, cur.x, cur.y + 1)) cur.y++; else lock(); }
        }
      }
      ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, w, h);
      const ox = (w - COLS * T) / 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        ctx.strokeRect(ox + c * T, r * T, T, T);
        if (board[r][c]) {
          const isFlash = flashT > 0 && flashRows.includes(r);
          ctx.fillStyle = isFlash ? (Math.floor(flashT * 30) % 2 === 0 ? '#ffffff' : '#38e8ff') : board[r][c];
          const pad = isFlash ? 1 : 2;
          ctx.fillRect(ox + c * T + pad, r * T + pad, T - pad * 2, T - pad * 2);
        }
      }
      if (flashT <= 0) {
        // Ghost piece
        let gy = cur.y; while (!collide(cur.m, cur.x, gy + 1)) gy++;
        ctx.globalAlpha = 0.22; ctx.fillStyle = cur.c;
        cur.m.forEach((row, y) => row.forEach((v, x) => { if (v) ctx.fillRect(ox + (cur.x + x) * T + 2, (gy + y) * T + 2, T - 4, T - 4); }));
        ctx.globalAlpha = 1;
        cur.m.forEach((row, y) => row.forEach((v, x) => { if (v) ctx.fillRect(ox + (cur.x + x) * T + 2, (cur.y + y) * T + 2, T - 4, T - 4); }));
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.life -= dt; p.y -= 42 * dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
        ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
        ctx.fillText(p.text, w / 2, p.y);
        ctx.restore();
      }
      requestAnimationFrame(loop);
    })(lt);
  });

  // 34. NEON 2048
  A.register('puzzle_2048', () => {
    const sh = A.createShell({ id: 'puzzle_2048', title: 'Neon 2048', genre: 'NUMBER PUZZLE', stat3Label: 'MAX TILE', hint: 'WASD / Arrows Slide & Merge matching tiles to reach 2048!' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(4,92px);gap:10px;padding:12px;background:#111829;border-radius:16px;border:1px solid rgba(130,185,255,0.22);';
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);
    const PAL = { 0: '#192238', 2: '#1e3a5f', 4: '#0f5278', 8: '#087f8c', 16: '#00a878', 32: '#e07a24', 64: '#e63956', 128: '#9b5de5', 256: '#c77dff', 512: '#f4a261', 1024: '#ffd166', 2048: '#38e8ff' };
    let b, score, spawnKey = null, mergedKeys = new Set();
    const addTile = () => {
      const emp = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!b[r][c]) emp.push([r, c]);
      if (emp.length) {
        const [r, c] = pick(emp);
        b[r][c] = Math.random() < 0.9 ? 2 : 4;
        spawnKey = `${r},${c}`;
      }
    };
    const draw = () => {
      gridEl.innerHTML = '';
      let mx = 0;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const v = b[r][c];
        mx = Math.max(mx, v);
        const k = `${r},${c}`;
        const d = document.createElement('div');
        d.style.cssText = `height:92px;border-radius:12px;display:grid;place-items:center;font-weight:900;font-size:${v >= 1024 ? '1.35rem' : '1.7rem'};background:${PAL[v] || '#ff5d7a'};color:${v >= 1024 ? '#08101c' : '#fff'};`;
        if (k === spawnKey) d.className = 'arc-tile-pop';
        else if (mergedKeys.has(k)) d.className = 'arc-tile-merge';
        d.textContent = v || '';
        gridEl.appendChild(d);
      }
      sh.setStat3(mx);
    };
    const slideWithMeta = (arr) => {
      const f = arr.filter(Boolean);
      const mergedIdx = [];
      let gain = 0;
      for (let i = 0; i < f.length - 1; i++) {
        if (f[i] === f[i + 1]) {
          f[i] *= 2; score += f[i]; gain += f[i];
          mergedIdx.push(i);
          f.splice(i + 1, 1);
        }
      }
      while (f.length < 4) f.push(0);
      return { arr: f, mergedIdx, gain };
    };
    const move = (dir) => {
      const prev = JSON.stringify(b);
      mergedKeys = new Set();
      let totalGain = 0;
      if (dir === 'L') {
        for (let r = 0; r < 4; r++) {
          const res = slideWithMeta(b[r]);
          b[r] = res.arr; totalGain += res.gain;
          res.mergedIdx.forEach(c => mergedKeys.add(`${r},${c}`));
        }
      } else if (dir === 'R') {
        for (let r = 0; r < 4; r++) {
          const res = slideWithMeta([...b[r]].reverse());
          b[r] = res.arr.reverse(); totalGain += res.gain;
          res.mergedIdx.forEach(i => mergedKeys.add(`${r},${3 - i}`));
        }
      } else if (dir === 'U' || dir === 'D') {
        for (let c = 0; c < 4; c++) {
          const col = [b[0][c], b[1][c], b[2][c], b[3][c]];
          const res = slideWithMeta(dir === 'U' ? col : [...col].reverse());
          const out = dir === 'U' ? res.arr : res.arr.reverse();
          for (let r = 0; r < 4; r++) b[r][c] = out[r];
          totalGain += res.gain;
          res.mergedIdx.forEach(i => mergedKeys.add(`${dir === 'U' ? i : 3 - i},${c}`));
        }
      }
      if (JSON.stringify(b) !== prev) {
        addTile();
        sh.updateScore(score);
        sfx[totalGain > 0 ? 'coin' : 'pop'](520);
        const nudge = { L: [-7, 0], R: [7, 0], U: [0, -7], D: [0, 7] }[dir];
        gridEl.style.setProperty('--nudge-x', `${nudge[0]}px`);
        gridEl.style.setProperty('--nudge-y', `${nudge[1]}px`);
        gridEl.classList.remove('arc-board-nudge');
        void gridEl.offsetWidth;
        gridEl.classList.add('arc-board-nudge');
        if (totalGain >= 8) sh.popText(wrap, `+${totalGain}`, '#ffd166', 50, 42);
        draw();
      } else {
        gridEl.classList.remove('arc-shake');
        void gridEl.offsetWidth;
        gridEl.classList.add('arc-shake');
      }
    };
    const reset = () => { b = Array.from({ length: 4 }, () => [0, 0, 0, 0]); score = 0; spawnKey = null; mergedKeys = new Set(); addTile(); addTile(); sh.setStat1(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') move('L');
      if (e.code === 'ArrowRight' || e.code === 'KeyD') move('R');
      if (e.code === 'ArrowUp' || e.code === 'KeyW') move('U');
      if (e.code === 'ArrowDown' || e.code === 'KeyS') move('D');
    });
    reset();
  });

  // 35. MINE GRID PRO (MINESWEEPER)
  A.register('minesweeper_pro', () => {
    const sh = A.createShell({ id: 'minesweeper_pro', title: 'Mine Grid Pro', genre: 'LOGIC PUZZLE', stat1Label: 'REVEALED', stat3Label: 'MINES', hint: 'Left-Click Reveal • Right-Click Flag Mine • First click is always safe!' });
    const dom = sh.makeDomStage();
    const N = 12, MINES = 20;
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},36px);gap:4px;padding:10px;background:#101728;border-radius:14px;border:1px solid rgba(130,185,255,0.2);`;
    dom.appendChild(gridEl);
    let cells, first, over, revealed;
    const numCol = ['', '#38e8ff', '#00e08a', '#ff5d7a', '#a78bfa', '#ffd166', '#fb7185', '#f8fafc', '#94a3b8'];
    const placeMines = (sr, sc) => {
      let placed = 0;
      while (placed < MINES) {
        const r = randInt(0, N - 1), c = randInt(0, N - 1);
        if (Math.abs(r - sr) <= 1 && Math.abs(c - sc) <= 1) continue;
        if (!cells[r][c].mine) { cells[r][c].mine = true; placed++; }
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N && cells[r + dr][c + dc].mine) cnt++;
        }
        cells[r][c].n = cnt;
      }
    };
    const reveal = (r, c) => {
      const cell = cells[r][c];
      if (cell.open || cell.flag || over) return;
      if (first) { first = false; placeMines(r, c); }
      cell.open = true;
      if (cell.mine) {
        over = true; sfx.boom();
        cells.flat().forEach(x => { if (x.mine) x.open = true; });
        draw(); sh.showOverlay('BOOM!', `Revealed ${revealed} safe tiles`, '▶ Clear New Grid', reset); return;
      }
      revealed++; sh.updateScore(revealed);
      if (cell.n === 0) {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N) reveal(r + dr, c + dc);
        }
      }
      if (revealed === N * N - MINES) { over = true; sfx.win(); sh.showOverlay('FIELD CLEARED!', 'Every mine neutralized!', '▶ Play Again', reset); }
    };
    const draw = () => {
      gridEl.innerHTML = '';
      let flags = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = cells[r][c]; if (cell.flag) flags++;
        const b = document.createElement('button');
        b.style.cssText = `height:36px;border-radius:7px;border:none;font-weight:900;font-size:0.9rem;cursor:pointer;background:${cell.open ? (cell.mine ? '#7f1d1d' : '#182238') : '#243352'};color:${numCol[cell.n] || '#fff'};`;
        b.textContent = cell.open ? (cell.mine ? '💣' : (cell.n || '')) : (cell.flag ? '🚩' : '');
        b.onclick = () => { sfx.click(); reveal(r, c); draw(); };
        b.oncontextmenu = (e) => { e.preventDefault(); if (!cell.open && !over) { cell.flag = !cell.flag; sfx.pop(420); draw(); } };
        gridEl.appendChild(b);
      }
      sh.setStat3(MINES - flags);
    };
    const reset = () => { cells = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ mine: false, open: false, flag: false, n: 0 }))); first = true; over = false; revealed = 0; sh.setStat1(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 36. ZEN SUDOKU
  A.register('sudoku_zen', () => {
    const sh = A.createShell({ id: 'sudoku_zen', title: 'Zen Sudoku', genre: 'BRAIN PUZZLE', stat1Label: 'FILLED', stat3Label: 'MISTAKES', hint: 'Click any cell & press 1–9 (or tap number buttons) to complete the 9×9 grid!' });
    const dom = sh.makeDomStage();
    const SOL = [
      [5, 3, 4, 6, 7, 8, 9, 1, 2], [6, 7, 2, 1, 9, 5, 3, 4, 8], [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3], [4, 2, 6, 8, 5, 3, 7, 9, 1], [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4], [2, 8, 7, 4, 1, 9, 6, 3, 5], [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ];
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(9,42px);gap:2px;padding:8px;background:#101728;border-radius:14px;border:2px solid rgba(56,232,255,0.35);';
    const padEl = document.createElement('div'); padEl.className = 'dom-row';
    dom.append(gridEl, padEl);
    let sol, board, fixed, sel, mistakes;
    const placeNum = (n) => {
      if (!sel) return;
      const [r, c] = sel;
      if (fixed[r][c]) return;
      board[r][c] = n;
      if (n !== 0 && n !== sol[r][c]) { mistakes++; sfx.boom(); sh.setStat3(mistakes); }
      else sfx.pop(580);
      draw();
      const filled = board.flat().filter((v, idx) => v === sol[Math.floor(idx / 9)][idx % 9]).length;
      sh.updateScore(filled);
      if (filled === 81) { sfx.win(); sh.showOverlay('SUDOKU SOLVED!', `Mistakes: ${mistakes}`, '▶ New Puzzle', reset); }
    };
    for (let n = 1; n <= 9; n++) {
      const b = document.createElement('button'); b.className = 'dom-btn'; b.textContent = String(n);
      b.onclick = () => placeNum(n); padEl.appendChild(b);
    }
    const clr = document.createElement('button'); clr.className = 'dom-btn danger'; clr.textContent = 'Clear';
    clr.onclick = () => placeNum(0); padEl.appendChild(clr);
    const draw = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
        const v = board[r][c], isSel = sel && sel[0] === r && sel[1] === c, bad = v && v !== sol[r][c];
        const b = document.createElement('button');
        b.style.cssText = `height:42px;border:none;border-right:${c % 3 === 2 && c < 8 ? '3px solid #38e8ff' : '1px solid rgba(255,255,255,0.08)'};border-bottom:${r % 3 === 2 && r < 8 ? '3px solid #38e8ff' : '1px solid rgba(255,255,255,0.08)'};background:${isSel ? '#1c3e5e' : fixed[r][c] ? '#17223a' : '#0f1629'};color:${bad ? '#ff5d7a' : fixed[r][c] ? '#e2e8f0' : '#38e8ff'};font-weight:800;font-size:1.05rem;cursor:pointer;`;
        b.textContent = v || '';
        b.onclick = () => { sel = [r, c]; draw(); };
        gridEl.appendChild(b);
      }
    };
    const reset = () => {
      const perm = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
      sol = SOL.map(row => row.map(v => perm[v - 1]));
      board = sol.map(row => row.map(v => Math.random() < 0.45 ? 0 : v));
      fixed = board.map(row => row.map(v => v !== 0));
      sel = null; mistakes = 0; sh.setStat1(board.flat().filter(Boolean).length); sh.setStat3(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => { if (e.key >= '1' && e.key <= '9') placeNum(Number(e.key)); if (e.code === 'Backspace' || e.code === 'Delete') placeNum(0); });
    reset();
  });

  // 37. FLIP MATRIX (MEMORY MATCH)
  A.register('memory_match', () => {
    const sh = A.createShell({ id: 'memory_match', title: 'Flip Matrix', genre: 'MEMORY PUZZLE', stat3Label: 'MOVES', hint: 'Flip two tiles to find matching pairs • Chain matches for combo points!' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(4,94px);gap:10px;';
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);
    const ICONS = ['🚀', '💎', '🔥', '⚡', '🐉', '🌙', '🎯', '👑'];
    let deck, flipped, matched, moves, score, lock, justFlipped = -1, justMatched = new Set(), mismatchSet = new Set(), animGen = 0;
    const draw = () => {
      gridEl.innerHTML = '';
      deck.forEach((ic, idx) => {
        const up = flipped.includes(idx) || matched.has(idx);
        const b = document.createElement('button');
        b.style.cssText = `height:94px;border-radius:14px;border:2px solid ${matched.has(idx) ? '#00e08a' : mismatchSet.has(idx) ? '#ff5d7a' : up ? '#38e8ff' : 'rgba(130,185,255,0.22)'};background:${up ? '#182b47' : '#121a2d'};font-size:2.1rem;cursor:pointer;transition:border-color 0.16s ease,background 0.16s ease;`;
        if (idx === justFlipped) b.className = 'arc-card-flip';
        else if (justMatched.has(idx)) b.className = 'arc-tile-merge';
        else if (mismatchSet.has(idx)) b.className = 'arc-shake';
        b.textContent = up ? ic : '?';
        b.onclick = () => {
          if (lock || up) return;
          const gen = animGen;
          sfx.click(); flipped.push(idx); justFlipped = idx; justMatched = new Set(); mismatchSet = new Set(); draw();
          if (flipped.length === 2) {
            moves++; sh.setStat3(moves); lock = true;
            const [a, c] = flipped;
            if (deck[a] === deck[c]) {
              setTimeout(() => {
                if (gen !== animGen) return;
                matched.add(a); matched.add(c); score += 50; sh.updateScore(score); sfx.coin();
                justFlipped = -1; justMatched = new Set([a, c]); flipped = []; lock = false; draw();
                sh.popText(wrap, 'MATCH! +50', '#00e08a', 50, 45);
                if (matched.size === deck.length) {
                  setTimeout(() => { if (gen !== animGen) return; sfx.win(); sh.showOverlay('MATRIX COMPLETE!', `Cleared in ${moves} moves · Score: ${score}`, '▶ Play Again', reset); }, 320);
                }
              }, 240);
            } else {
              setTimeout(() => {
                if (gen !== animGen) return;
                justFlipped = -1; mismatchSet = new Set([a, c]); sfx.bounce(220); draw();
              }, 280);
              setTimeout(() => {
                if (gen !== animGen) return;
                flipped = []; mismatchSet = new Set(); lock = false; draw();
              }, 700);
            }
          }
        };
        gridEl.appendChild(b);
      });
    };
    const reset = () => { animGen++; deck = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5); flipped = []; matched = new Set(); justFlipped = -1; justMatched = new Set(); mismatchSet = new Set(); moves = 0; score = 0; lock = false; sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 38. SLIDE 15 STUDIO (15 PUZZLE)
  A.register('sliding_15', () => {
    const sh = A.createShell({ id: 'sliding_15', title: 'Slide 15 Studio', genre: 'CLASSIC PUZZLE', stat1Label: 'MOVES', stat2Label: 'BEST', hideStat3: true, hint: 'Click any tile adjacent to the empty slot to order 1–15!' });
    const dom = sh.makeDomStage();
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(4,86px);gap:8px;padding:12px;background:#101728;border-radius:16px;border:1px solid rgba(56,232,255,0.25);';
    dom.appendChild(gridEl);
    let tiles, moves;
    const draw = () => {
      gridEl.innerHTML = '';
      tiles.forEach((v, i) => {
        const b = document.createElement('button');
        b.style.cssText = `height:86px;border-radius:12px;border:none;font-weight:900;font-size:1.5rem;cursor:${v ? 'pointer' : 'default'};background:${v ? `hsl(${185 + v * 9},75%,38%)` : '#080c16'};color:#fff;`;
        b.textContent = v || '';
        b.onclick = () => {
          const z = tiles.indexOf(0);
          if (Math.abs(Math.floor(i / 4) - Math.floor(z / 4)) + Math.abs((i % 4) - (z % 4)) === 1) {
            [tiles[i], tiles[z]] = [tiles[z], tiles[i]]; moves++; sh.setStat1(moves); sfx.click(); draw();
            if (tiles.every((val, idx) => idx === 15 ? val === 0 : val === idx + 1)) {
              sh.updateScore(moves, true); sfx.win(); sh.showOverlay('PUZZLE SOLVED!', `Completed in ${moves} moves!`, '▶ Scramble Again', reset);
            }
          }
        };
        gridEl.appendChild(b);
      });
    };
    const reset = () => {
      tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
      for (let k = 0; k < 120; k++) {
        const z = tiles.indexOf(0), zr = Math.floor(z / 4), zc = z % 4;
        const nbs = [[zr - 1, zc], [zr + 1, zc], [zr, zc - 1], [zr, zc + 1]].filter(([r, c]) => r >= 0 && r < 4 && c >= 0 && c < 4);
        const [nr, nc] = pick(nbs), ni = nr * 4 + nc;
        [tiles[z], tiles[ni]] = [tiles[ni], tiles[z]];
      }
      moves = 0; sh.setStat1(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 39. CIRCUIT TOGGLE (LIGHTS OUT)
  A.register('lights_out', () => {
    const sh = A.createShell({ id: 'lights_out', title: 'Circuit Toggle', genre: 'LOGIC PUZZLE', stat1Label: 'MOVES', stat3Label: 'LIT', hint: 'Clicking a cell toggles it and its 4 neighbors • Turn ALL lights off!' });
    const dom = sh.makeDomStage();
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(5,74px);gap:8px;padding:12px;background:#101728;border-radius:16px;';
    dom.appendChild(gridEl);
    let b, moves;
    const flip = (r, c) => {
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        if (r + dr >= 0 && r + dr < 5 && c + dc >= 0 && c + dc < 5) b[r + dr][c + dc] ^= 1;
      });
    };
    const draw = () => {
      gridEl.innerHTML = '';
      const lit = b.flat().filter(Boolean).length; sh.setStat3(lit);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        const on = b[r][c];
        const btn = document.createElement('button');
        btn.style.cssText = `height:74px;border-radius:12px;border:2px solid ${on ? '#38e8ff' : '#24314f'};background:${on ? 'radial-gradient(#7df9ff,#0284c7)' : '#121a2e'};box-shadow:${on ? '0 0 18px rgba(56,232,255,0.55)' : 'none'};cursor:pointer;`;
        btn.onclick = () => {
          flip(r, c); moves++; sh.setStat1(moves); sfx.pop(on ? 420 : 620); draw();
          if (b.flat().every(v => v === 0)) { sh.updateScore(moves, true); sfx.win(); sh.showOverlay('CIRCUIT CLEARED!', `Solved in ${moves} clicks!`, '▶ Next Circuit', reset); }
        };
        gridEl.appendChild(btn);
      }
    };
    const reset = () => {
      b = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
      for (let i = 0; i < 8; i++) flip(randInt(0, 4), randInt(0, 4));
      if (b.flat().every(v => v === 0)) flip(2, 2);
      moves = 0; sh.setStat1(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 40. WORD FORGE (WORDLE)
  A.register('word_guess', () => {
    const sh = A.createShell({ id: 'word_guess', title: 'Word Forge', genre: 'WORD PUZZLE', stat1Label: 'STREAK', stat3Label: 'TRY', disableRKey: true, hint: 'Type a 5-letter word & press Enter • Green = right spot, Gold = wrong spot!' });
    const dom = sh.makeDomStage();
    const WORDS = ['FLAME', 'CRISP', 'ORBIT', 'LASER', 'SPARK', 'STORM', 'PIXEL', 'QUEST', 'PRISM', 'DRIFT', 'BLADE', 'CROWN', 'FROST', 'VAULT', 'OCEAN', 'CORAL', 'TITAN', 'GHOST', 'TIGER', 'SOLAR', 'COMET', 'NEXUS', 'BRAVE', 'SWIFT', 'GLIDE', 'SHARK', 'MAGIC', 'CYBER', 'PULSE', 'DELTA'];
    const boardEl = document.createElement('div');
    boardEl.style.cssText = 'display:grid;grid-template-rows:repeat(6,54px);gap:6px;';
    const kbEl = document.createElement('div');
    kbEl.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-top:8px;';
    dom.append(boardEl, kbEl);
    let secret, rows, cur, streak = 0, over, lastTyped = null, revealRow = -1, shakeRow = -1, animGen = 0;
    const submit = () => {
      if (over) return;
      if (cur.length < 5) {
        shakeRow = rows.length; lastTyped = null; revealRow = -1; sfx.bounce(210); draw();
        return;
      }
      const gen = animGen;
      revealRow = rows.length; shakeRow = -1; lastTyped = null;
      rows.push(cur); cur = ''; sfx.click();
      const last = rows[rows.length - 1];
      draw();
      if (last === secret) {
        streak++; sh.updateScore(streak); over = true;
        setTimeout(() => { if (gen !== animGen) return; sfx.win(); sh.showOverlay('BRILLIANT!', `You guessed ${secret} in ${rows.length}/6!`, '▶ Next Word', reset); }, 560);
      } else if (rows.length >= 6) {
        streak = 0; sh.setStat1(0); over = true;
        setTimeout(() => { if (gen !== animGen) return; sfx.lose(); sh.showOverlay('OUT OF TRIES', `The word was ${secret}`, '▶ Try Another', reset); }, 560);
      }
    };
    const typeKey = (k) => {
      if (over) return;
      if (k === 'ENTER') submit();
      else if (k === 'DEL') { cur = cur.slice(0, -1); lastTyped = null; revealRow = -1; shakeRow = -1; draw(); }
      else if (/^[A-Z]$/.test(k) && cur.length < 5) { lastTyped = `${rows.length},${cur.length}`; cur += k; revealRow = -1; shakeRow = -1; sfx.click(); draw(); }
    };
    ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((r, ri) => {
      const row = document.createElement('div'); row.className = 'dom-row';
      if (ri === 2) { const e = document.createElement('button'); e.className = 'dom-btn accent'; e.textContent = 'ENTER'; e.onclick = () => typeKey('ENTER'); row.appendChild(e); }
      r.split('').forEach(ch => { const b = document.createElement('button'); b.className = 'dom-btn'; b.textContent = ch; b.onclick = () => typeKey(ch); row.appendChild(b); });
      if (ri === 2) { const d = document.createElement('button'); d.className = 'dom-btn danger'; d.textContent = '⌫'; d.onclick = () => typeKey('DEL'); row.appendChild(d); }
      kbEl.appendChild(row);
    });
    const draw = () => {
      boardEl.innerHTML = ''; sh.setStat3(`${rows.length}/6`);
      for (let r = 0; r < 6; r++) {
        const line = document.createElement('div'); line.style.cssText = 'display:grid;grid-template-columns:repeat(5,54px);gap:6px;';
        if (r === shakeRow) line.className = 'arc-shake';
        const word = r < rows.length ? rows[r] : (r === rows.length ? cur : '');
        for (let c = 0; c < 5; c++) {
          const ch = word[c] || '';
          let bg = '#121a2d';
          if (r < rows.length) bg = ch === secret[c] ? '#059669' : secret.includes(ch) ? '#d97706' : '#1e293b';
          const box = document.createElement('div');
          box.style.cssText = `display:grid;place-items:center;border-radius:8px;border:2px solid ${ch ? 'rgba(56,232,255,0.45)' : 'rgba(140,185,255,0.22)'};background:${bg};font-weight:900;font-size:1.35rem;`;
          if (`${r},${c}` === lastTyped) box.className = 'arc-tile-pop';
          else if (r === revealRow) { box.className = 'arc-card-flip'; box.style.animationDelay = `${c * 90}ms`; }
          box.textContent = ch; line.appendChild(box);
        }
        boardEl.appendChild(line);
      }
    };
    const reset = () => { animGen++; secret = pick(WORDS); rows = []; cur = ''; over = false; lastTyped = null; revealRow = -1; shakeRow = -1; sh.setStat1(streak); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') typeKey('ENTER');
      else if (e.key === 'Backspace') typeKey('DEL');
      else if (/^[a-zA-Z]$/.test(e.key)) typeKey(e.key.toUpperCase());
    });
    reset();
  });

  // 41. SIMON PULSE
  A.register('simon_pulse', () => {
    const sh = A.createShell({ id: 'simon_pulse', title: 'Simon Pulse', genre: 'MEMORY AUDIO', stat3Label: 'STEP', hint: 'Watch & listen to the neon pads, then repeat the sequence!' });
    const dom = sh.makeDomStage();
    const COLORS = ['#00e08a', '#ff5d7a', '#ffd166', '#38e8ff'];
    const FREQS = [329.6, 440, 554.4, 659.3];
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,155px);gap:14px;';
    const pads = [];
    let seq = [], idx = 0, playing = false, animGen = 0;
    const flash = (i, dur = 360) => {
      pads[i].style.filter = 'brightness(1.85)';
      pads[i].style.transform = 'scale(1.07)';
      pads[i].style.boxShadow = `0 0 34px ${COLORS[i]}, inset 0 0 18px rgba(255,255,255,0.6)`;
      pads[i].style.opacity = '1';
      sfx.tone(FREQS[i], dur / 1000, 'triangle', 0.28);
      setTimeout(() => { pads[i].style.filter = ''; pads[i].style.transform = ''; pads[i].style.boxShadow = ''; pads[i].style.opacity = '0.82'; }, dur);
    };
    const playSeq = () => {
      const gen = animGen;
      playing = true; idx = 0;
      seq.forEach((p, k) => setTimeout(() => {
        if (gen !== animGen) return;
        flash(p, 320);
        if (k === seq.length - 1) setTimeout(() => { if (gen === animGen) playing = false; }, 380);
      }, 420 + k * 480));
    };
    for (let i = 0; i < 4; i++) {
      const b = document.createElement('button');
      b.style.cssText = `height:155px;border-radius:24px;border:3px solid rgba(255,255,255,0.22);background:${COLORS[i]};opacity:0.82;cursor:pointer;transition:transform 0.12s cubic-bezier(0.22,1,0.36,1),filter 0.12s,box-shadow 0.12s,opacity 0.12s;`;
      b.onclick = () => {
        if (playing) return;
        flash(i, 220);
        if (i === seq[idx]) {
          idx++; sh.setStat3(`${idx}/${seq.length}`);
          if (idx >= seq.length) { sh.updateScore(seq.length); seq.push(randInt(0, 3)); setTimeout(playSeq, 650); }
        } else {
          grid.classList.remove('arc-shake'); void grid.offsetWidth; grid.classList.add('arc-shake');
          sfx.lose(); sh.showOverlay('WRONG PAD!', `You remembered ${seq.length - 1} steps!`, '▶ Try Again', reset);
        }
      };
      pads.push(b); grid.appendChild(b);
    }
    dom.appendChild(grid);
    const reset = () => { animGen++; seq = [randInt(0, 3)]; sh.setStat1(0); sh.setStat3('0/1'); sh.hideOverlay(); playSeq(); };
    sh.onRestart = reset;
    reset();
  });

  // 42. HYDRO PIPES (PIPE ROTATION PUZZLE)
  A.register('pipe_flow', () => {
    const sh = A.createShell({ id: 'pipe_flow', title: 'Hydro Pipes', genre: 'LOGIC PUZZLE', stat1Label: 'SOLVED', stat3Label: 'MOVES', hint: 'Click tiles to rotate pipes & connect top-left Source to bottom-right Drain!' });
    const dom = sh.makeDomStage();
    const N = 5;
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},76px);gap:4px;padding:10px;background:#0e172a;border-radius:16px;`;
    dom.appendChild(gridEl);
    // Openings bitmask: 1=N, 2=E, 4=S, 8=W
    const rotMask = (m, t) => { for (let i = 0; i < t; i++) m = ((m & 1) << 1) | ((m & 2) << 1) | ((m & 4) << 1) | ((m & 8) >> 3); return m; };
    let tiles, solved = 0, moves = 0;
    const getFilled = () => {
      const filled = Array.from({ length: N }, () => Array(N).fill(false));
      const q = [[0, 0]]; filled[0][0] = true;
      const dirs = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
      while (q.length) {
        const [r, c] = q.pop();
        const m = rotMask(tiles[r][c].base, tiles[r][c].rot);
        dirs.forEach(([dr, dc, bit, opp]) => {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N && !filled[nr][nc]) {
            const nm = rotMask(tiles[nr][nc].base, tiles[nr][nc].rot);
            if ((m & bit) && (nm & opp)) { filled[nr][nc] = true; q.push([nr, nc]); }
          }
        });
      }
      return filled;
    };
    const draw = () => {
      const filled = getFilled();
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const m = rotMask(tiles[r][c].base, tiles[r][c].rot);
        const wet = filled[r][c];
        const col = wet ? '#38e8ff' : '#475569';
        const svg = `<svg viewBox="0 0 60 60" width="66" height="66">
          ${m & 1 ? `<rect x="24" y="0" width="12" height="34" fill="${col}"/>` : ''}
          ${m & 2 ? `<rect x="26" y="24" width="34" height="12" fill="${col}"/>` : ''}
          ${m & 4 ? `<rect x="24" y="26" width="12" height="34" fill="${col}"/>` : ''}
          ${m & 8 ? `<rect x="0" y="24" width="34" height="12" fill="${col}"/>` : ''}
          <circle cx="30" cy="30" r="9" fill="${r === 0 && c === 0 ? '#00e08a' : r === N - 1 && c === N - 1 ? '#ffd166' : col}"/>
        </svg>`;
        const b = document.createElement('button');
        b.style.cssText = 'height:76px;border-radius:10px;border:1px solid rgba(140,185,255,0.18);background:#152036;cursor:pointer;display:grid;place-items:center;';
        b.innerHTML = svg;
        b.onclick = () => {
          tiles[r][c].rot = (tiles[r][c].rot + 1) % 4; moves++; sh.setStat3(moves); sfx.click(); draw();
          if (getFilled()[N - 1][N - 1]) { solved++; sh.updateScore(solved); sfx.win(); sh.showOverlay('FLOW CONNECTED!', `Solved in ${moves} rotations!`, '▶ Next Pipeline', reset); }
        };
        gridEl.appendChild(b);
      }
    };
    const reset = () => {
      // Build guaranteed solvable spanning path from (0,0) to (4,4)
      tiles = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ base: pick([3, 5, 7]), rot: randInt(0, 3) })));
      let r = 0, c = 0; const path = [[0, 0]];
      while (r < N - 1 || c < N - 1) {
        if (r < N - 1 && (c === N - 1 || Math.random() < 0.5)) r++; else c++;
        path.push([r, c]);
      }
      for (let i = 0; i < path.length; i++) {
        let mask = 0;
        const [cr, cc] = path[i];
        [path[i - 1], path[i + 1]].filter(Boolean).forEach(([nr, nc]) => {
          if (nr < cr) mask |= 1; if (nc > cc) mask |= 2; if (nr > cr) mask |= 4; if (nc < cc) mask |= 8;
        });
        if (i === 0) mask |= 8; if (i === path.length - 1) mask |= 2;
        tiles[cr][cc] = { base: mask, rot: randInt(1, 3) };
      }
      moves = 0; sh.setStat3(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 43. GEM CASCADE (MATCH-3 — ANIMATED SWAP, POP, GRAVITY DROP & CHAIN CASCADES)
  A.register('match3_gems', () => {
    const sh = A.createShell({ id: 'match3_gems', title: 'Gem Cascade', genre: 'MATCH-3 PUZZLE', stat3Label: 'MOVES', hint: 'Click two adjacent gems to swap & watch 3+ cascades drop and chain!' });
    const dom = sh.makeDomStage();
    const N = 8, CELL = 56, GAP = 5, STEP = CELL + GAP;
    const GEMS = ['💎', '🔴', '🟢', '🟡', '🟣', '🟠'];
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},${CELL}px);gap:${GAP}px;padding:10px;background:#101728;border-radius:16px;border:1px solid rgba(130,185,255,0.22);overflow:hidden;position:relative;`;
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);

    let b, sel, score, moves, busy = false, animGen = 0;
    let swapAnim = new Map(), popSet = new Set(), fallMap = new Map();

    const findMatches = () => {
      const rem = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N - 2; c++) {
        if (b[r][c] && b[r][c] === b[r][c + 1] && b[r][c] === b[r][c + 2]) {
          rem.add(`${r},${c}`); rem.add(`${r},${c + 1}`); rem.add(`${r},${c + 2}`);
        }
      }
      for (let c = 0; c < N; c++) for (let r = 0; r < N - 2; r++) {
        if (b[r][c] && b[r][c] === b[r + 1][c] && b[r][c] === b[r + 2][c]) {
          rem.add(`${r},${c}`); rem.add(`${r + 1},${c}`); rem.add(`${r + 2},${c}`);
        }
      }
      return rem;
    };

    const clearMatchesSync = () => {
      const rem = findMatches();
      if (!rem.size) return false;
      rem.forEach(k => { const [r, c] = k.split(',').map(Number); b[r][c] = null; });
      for (let c = 0; c < N; c++) {
        const col = [];
        for (let r = N - 1; r >= 0; r--) if (b[r][c]) col.push(b[r][c]);
        while (col.length < N) col.push(pick(GEMS));
        for (let r = N - 1; r >= 0; r--) b[r][c] = col[N - 1 - r];
      }
      return true;
    };

    const applyGravityWithDrops = () => {
      const drops = new Map();
      for (let c = 0; c < N; c++) {
        const survivors = [];
        for (let r = N - 1; r >= 0; r--) {
          if (b[r][c] !== null) survivors.push({ val: b[r][c], fromR: r });
        }
        const holes = N - survivors.length;
        let writeR = N - 1;
        for (const item of survivors) {
          b[writeR][c] = item.val;
          const dist = writeR - item.fromR;
          if (dist > 0) drops.set(`${writeR},${c}`, dist);
          writeR--;
        }
        for (let k = 0; k < holes; k++) {
          b[writeR][c] = pick(GEMS);
          // New gems drop in from above row 0!
          drops.set(`${writeR},${c}`, holes + 0.6);
          writeR--;
        }
      }
      return drops;
    };

    const runCascade = (combo, gen) => {
      if (gen !== animGen) return;
      const rem = findMatches();
      if (!rem.size) {
        popSet = new Set(); fallMap = new Map(); swapAnim = new Map();
        busy = false;
        draw();
        if (moves <= 0) {
          setTimeout(() => {
            if (gen !== animGen) return;
            sfx.win();
            sh.showOverlay('RUN COMPLETE!', `Gem Score: ${score}`, '▶ Play Again', reset);
          }, 220);
        }
        return;
      }

      // Phase 1: Pop matched gems + floating score/combo callout
      swapAnim = new Map();
      fallMap = new Map();
      popSet = rem;
      const pts = rem.size * 15 * combo;
      score += pts;
      sh.updateScore(score);
      if (combo > 1) sfx.note(combo + 2); else sfx.coin();

      let sumR = 0, sumC = 0;
      rem.forEach(k => { const [rr, cc] = k.split(',').map(Number); sumR += rr; sumC += cc; });
      const xPct = clamp(((sumC / rem.size + 0.5) / N) * 100, 18, 82);
      const yPct = clamp(((sumR / rem.size + 0.5) / N) * 100, 16, 84);
      sh.popText(wrap, combo > 1 ? `COMBO x${combo}! +${pts}` : `+${pts}`, combo > 1 ? '#38e8ff' : '#ffd166', xPct, yPct);
      draw();

      // Phase 2: Clear popped cells & drop surviving + new gems with real gravity
      setTimeout(() => {
        if (gen !== animGen) return;
        rem.forEach(k => { const [rr, cc] = k.split(',').map(Number); b[rr][cc] = null; });
        popSet = new Set();
        fallMap = applyGravityWithDrops();
        sfx.bounce(320 + Math.min(combo, 5) * 40);
        draw();

        // Phase 3: Check for chain cascade after gems land
        let maxDist = 1;
        fallMap.forEach(d => { if (d > maxDist) maxDist = d; });
        const landWait = Math.min(460, Math.round(230 + maxDist * 48));
        setTimeout(() => {
          if (gen !== animGen) return;
          fallMap = new Map();
          runCascade(combo + 1, gen);
        }, landWait);
      }, 250);
    };

    const draw = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = `${r},${c}`;
        const isSel = sel && sel[0] === r && sel[1] === c;
        const btn = document.createElement('button');
        btn.style.cssText = `height:${CELL}px;border-radius:10px;border:2px solid ${isSel ? '#38e8ff' : popSet.has(k) ? '#ffd166' : 'rgba(255,255,255,0.1)'};background:${isSel ? '#1d3658' : popSet.has(k) ? '#3b2e10' : '#162038'};font-size:1.6rem;cursor:${busy ? 'default' : 'pointer'};position:relative;box-shadow:${isSel ? '0 0 14px rgba(56,232,255,0.55)' : 'none'};transform:${isSel ? 'scale(1.06)' : 'none'};transition:border-color 0.12s,background 0.12s;`;

        const span = document.createElement('span');
        span.style.cssText = 'display:inline-block;line-height:1;';
        span.textContent = b[r][c] || '';

        if (popSet.has(k)) {
          span.className = 'arc-gem-pop';
        } else if (swapAnim.has(k)) {
          const sw = swapAnim.get(k);
          span.style.setProperty('--swap-x', `${sw.dx}px`);
          span.style.setProperty('--swap-y', `${sw.dy}px`);
          span.className = sw.bad ? 'arc-gem-bad-swap' : 'arc-gem-swap';
        } else if (fallMap.has(k)) {
          const rows = fallMap.get(k);
          const dur = Math.min(440, Math.round(190 + rows * 52));
          span.style.setProperty('--drop-y', `${-Math.round(rows * STEP)}px`);
          span.style.setProperty('--drop-dur', `${dur}ms`);
          span.className = 'arc-gem-fall';
        }

        btn.appendChild(span);
        btn.onclick = () => {
          if (busy || moves <= 0) return;
          if (!sel) { sel = [r, c]; sfx.click(); draw(); return; }
          const [sr, sc] = sel;
          if (sr === r && sc === c) { sel = null; draw(); return; }
          if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
            const gen = animGen;
            sel = null;
            [b[sr][sc], b[r][c]] = [b[r][c], b[sr][sc]];
            const matches = findMatches();
            if (matches.size > 0) {
              busy = true;
              moves--; sh.setStat3(moves);
              swapAnim = new Map([
                [`${sr},${sc}`, { dx: (c - sc) * STEP, dy: (r - sr) * STEP, bad: false }],
                [`${r},${c}`, { dx: (sc - c) * STEP, dy: (sr - r) * STEP, bad: false }],
              ]);
              sfx.click();
              draw();
              setTimeout(() => runCascade(1, gen), 185);
            } else {
              // Bounce-back invalid swap animation
              [b[sr][sc], b[r][c]] = [b[r][c], b[sr][sc]];
              busy = true;
              swapAnim = new Map([
                [`${sr},${sc}`, { dx: (c - sc) * 20, dy: (r - sr) * 20, bad: true }],
                [`${r},${c}`, { dx: (sc - c) * 20, dy: (sr - r) * 20, bad: true }],
              ]);
              sfx.bounce(220);
              draw();
              setTimeout(() => {
                if (gen !== animGen) return;
                swapAnim = new Map(); busy = false; draw();
              }, 270);
            }
          } else {
            sel = [r, c]; sfx.click(); draw();
          }
        };
        gridEl.appendChild(btn);
      }
    };

    const reset = () => {
      animGen++;
      busy = false;
      swapAnim = new Map(); popSet = new Set(); fallMap = new Map();
      b = Array.from({ length: N }, () => Array.from({ length: N }, () => pick(GEMS)));
      while (clearMatchesSync()) {}
      // Intro cascade drop on fresh board!
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) fallMap.set(`${r},${c}`, 2.5 + (N - r) * 0.35);
      score = 0; moves = 25; sel = null;
      sh.setStat1(0); sh.setStat3(moves); sh.hideOverlay();
      draw();
      const gen = animGen;
      setTimeout(() => { if (gen === animGen) fallMap = new Map(); }, 480);
    };
    sh.onRestart = reset;
    reset();
  });

  // 44. CRYSTAL HANOI (TOWER OF HANOI)
  A.register('tower_hanoi', () => {
    const sh = A.createShell({ id: 'tower_hanoi', title: 'Crystal Hanoi', genre: 'CLASSIC PUZZLE', stat1Label: 'MOVES', stat2Label: 'BEST', stat3Label: 'DISCS', hint: 'Click a tower to pick up the top disc, then click another tower to place it!' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(3,210px);gap:18px;';
    dom.appendChild(wrap);
    let pegs, sel, moves, discs = 5;
    const draw = () => {
      wrap.innerHTML = '';
      pegs.forEach((peg, idx) => {
        const box = document.createElement('button');
        box.style.cssText = `height:260px;border-radius:16px;border:2px solid ${sel === idx ? '#38e8ff' : 'rgba(140,185,255,0.2)'};background:#111a2e;display:flex;flex-direction:column-reverse;align-items:center;padding:16px 10px;gap:6px;cursor:pointer;`;
        peg.forEach(d => {
          const bar = document.createElement('div');
          bar.style.cssText = `width:${46 + d * 26}px;height:26px;border-radius:999px;background:hsl(${180 + d * 32},85%,52%);box-shadow:0 0 10px rgba(56,232,255,0.3);`;
          box.appendChild(bar);
        });
        box.onclick = () => {
          if (sel === null) { if (peg.length) { sel = idx; sfx.click(); draw(); } return; }
          if (sel === idx) { sel = null; draw(); return; }
          const top = pegs[sel][pegs[sel].length - 1];
          const dest = peg[peg.length - 1];
          if (!dest || top < dest) {
            peg.push(pegs[sel].pop()); moves++; sh.setStat1(moves); sfx.pop(580); sel = null; draw();
            if (pegs[2].length === discs) { sh.updateScore(moves, true); sfx.win(); sh.showOverlay('TOWER MOVED!', `Completed in ${moves} moves (Optimal: ${Math.pow(2, discs) - 1})`, '▶ Play Again', reset); }
          } else { sfx.bounce(200); sel = null; draw(); }
        };
        wrap.appendChild(box);
      });
    };
    const reset = () => { pegs = [[5, 4, 3, 2, 1], [], []]; sel = null; moves = 0; sh.setStat1(0); sh.setStat3(discs); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 45. PIXEL LOGIC (NONOGRAM / PICROSS)
  A.register('nonogram_pixel', () => {
    const sh = A.createShell({ id: 'nonogram_pixel', title: 'Pixel Logic', genre: 'PICROSS PUZZLE', stat1Label: 'SOLVED', stat3Label: 'PUZZLE', hint: 'Left-Click Fill Pixel • Right-Click Mark X • Match every row & column clue!' });
    const dom = sh.makeDomStage();
    const PATS = [
      { name: 'Heart', g: [[0,1,0,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]] },
      { name: 'Rocket', g: [[0,0,1,0,0],[0,1,1,1,0],[0,1,1,1,0],[1,1,1,1,1],[1,0,1,0,1]] },
      { name: 'Crown', g: [[1,0,1,0,1],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0]] },
      { name: 'Smile', g: [[0,1,0,1,0],[0,1,0,1,0],[0,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]] },
      { name: 'Invader', g: [[0,1,0,1,0],[1,1,1,1,1],[1,0,1,0,1],[1,1,1,1,1],[0,1,0,1,0]] },
    ];
    const clues = (arr) => { const res = []; let cur = 0; arr.forEach(v => { if (v) cur++; else if (cur) { res.push(cur); cur = 0; } }); if (cur) res.push(cur); return res.length ? res.join(' ') : '0'; };
    const table = document.createElement('div');
    table.style.cssText = 'display:grid;grid-template-columns:80px repeat(5,58px);gap:5px;align-items:center;';
    dom.appendChild(table);
    let idx = 0, solved = 0, user;
    const draw = () => {
      const pat = PATS[idx]; table.innerHTML = '';
      table.appendChild(document.createElement('div'));
      for (let c = 0; c < 5; c++) {
        const d = document.createElement('div'); d.style.cssText = 'text-align:center;font-weight:800;color:#38e8ff;font-size:0.9rem;';
        d.textContent = clues(pat.g.map(r => r[c])); table.appendChild(d);
      }
      for (let r = 0; r < 5; r++) {
        const lbl = document.createElement('div'); lbl.style.cssText = 'text-align:right;padding-right:8px;font-weight:800;color:#38e8ff;font-size:0.9rem;';
        lbl.textContent = clues(pat.g[r]); table.appendChild(lbl);
        for (let c = 0; c < 5; c++) {
          const v = user[r][c];
          const b = document.createElement('button');
          b.style.cssText = `height:58px;border-radius:10px;border:1px solid rgba(140,185,255,0.22);background:${v === 1 ? '#00e08a' : '#141e34'};color:#ff5d7a;font-weight:900;font-size:1.2rem;cursor:pointer;`;
          b.textContent = v === 2 ? '✕' : '';
          b.onclick = () => {
            user[r][c] = v === 1 ? 0 : 1; sfx.click(); draw();
            if (pat.g.every((row, rr) => row.every((val, cc) => (user[rr][cc] === 1 ? 1 : 0) === val))) {
              solved++; sh.updateScore(solved); sfx.win();
              sh.showOverlay(`REVEALED: ${pat.name.toUpperCase()}!`, 'Logic grid 100% solved!', '▶ Next Picture', () => { idx = (idx + 1) % PATS.length; reset(); });
            }
          };
          b.oncontextmenu = (e) => { e.preventDefault(); user[r][c] = v === 2 ? 0 : 2; draw(); };
          table.appendChild(b);
        }
      }
    };
    const reset = () => { user = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]); sh.setStat3(`${idx + 1}/${PATS.length}`); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 46. CHROMA FLOOD (FLOOD FILL)
  A.register('flood_fill', () => {
    const sh = A.createShell({ id: 'flood_fill', title: 'Chroma Flood', genre: 'COLOR PUZZLE', stat1Label: 'WINS', stat3Label: 'MOVES', hint: 'Pick colors below to flood the board from top-left within 22 moves!' });
    const dom = sh.makeDomStage();
    const N = 12, PAL = ['#ff5d7a', '#ff9f43', '#ffd166', '#00e08a', '#38e8ff', '#a78bfa'];
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},32px);gap:2px;padding:8px;background:#0e1526;border-radius:14px;`;
    const btnRow = document.createElement('div'); btnRow.className = 'dom-row';
    dom.append(gridEl, btnRow);
    let b, moves, wins = 0;
    const flood = (newCol) => {
      const oldCol = b[0][0]; if (oldCol === newCol || moves <= 0) return;
      const q = [[0, 0]], seen = new Set(['0,0']);
      while (q.length) {
        const [r, c] = q.pop(); b[r][c] = newCol;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc, k = `${nr},${nc}`;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N && !seen.has(k) && b[nr][nc] === oldCol) { seen.add(k); q.push([nr, nc]); }
        });
      }
      moves--; sh.setStat3(moves); sfx.pop(560); draw();
      if (b.flat().every(v => v === newCol)) { wins++; sh.updateScore(wins); sfx.win(); sh.showOverlay('BOARD FLOODED!', `Won with ${moves} moves left!`, '▶ New Board', reset); }
      else if (moves <= 0) { sfx.lose(); sh.showOverlay('OUT OF MOVES', 'Almost captured the whole board!', '▶ Try Again', reset); }
    };
    PAL.forEach((col, i) => {
      const bt = document.createElement('button');
      bt.style.cssText = `width:48px;height:48px;border-radius:12px;border:2px solid rgba(255,255,255,0.3);background:${col};cursor:pointer;`;
      bt.onclick = () => flood(i); btnRow.appendChild(bt);
    });
    const draw = () => {
      gridEl.innerHTML = '';
      b.flat().forEach(ci => { const d = document.createElement('div'); d.style.cssText = `height:32px;border-radius:4px;background:${PAL[ci]};`; gridEl.appendChild(d); });
    };
    const reset = () => { b = Array.from({ length: N }, () => Array.from({ length: N }, () => randInt(0, PAL.length - 1))); moves = 22; sh.setStat3(moves); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 47. GRID FIT 1010 (BLOCK BLAST)
  A.register('block_blast', () => {
    const sh = A.createShell({ id: 'block_blast', title: 'Grid Fit 1010', genre: 'BLOCK PUZZLE', stat3Label: 'LINES', hint: 'Select one of your 3 shapes below, then click the 8×8 grid to place & clear rows/cols!' });
    const dom = sh.makeDomStage();
    const N = 8;
    const SHAPES = [
      { c: '#38e8ff', p: [[0,0],[0,1],[0,2]] },
      { c: '#ff5d7a', p: [[0,0],[1,0],[2,0]] },
      { c: '#ffd166', p: [[0,0],[0,1],[1,0],[1,1]] },
      { c: '#00e08a', p: [[0,0],[1,0],[1,1]] },
      { c: '#a78bfa', p: [[0,0],[0,1],[1,1],[1,2]] },
      { c: '#ff9f43', p: [[0,0]] },
      { c: '#fb7185', p: [[0,0],[0,1]] },
    ];
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},44px);gap:4px;padding:10px;background:#0e1526;border-radius:14px;`;
    wrap.appendChild(gridEl);
    const trayEl = document.createElement('div'); trayEl.className = 'dom-row';
    dom.append(wrap, trayEl);
    let b, tray, sel, score, clearedTotal, justPlaced = new Set(), clearingSet = new Set(), busy = false, animGen = 0;
    const canPlace = (shObj, r, c) => shObj.p.every(([dr, dc]) => r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N && !b[r + dr][c + dc]);
    const anyFits = () => tray.some(shObj => shObj && Array.from({ length: N * N }).some((_, i) => canPlace(shObj, Math.floor(i / N), i % N)));
    const refill = () => { tray = [pick(SHAPES), pick(SHAPES), pick(SHAPES)]; sel = 0; };
    const draw = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = `${r},${c}`;
        const d = document.createElement('button');
        d.style.cssText = `height:44px;border-radius:7px;border:1px solid rgba(140,185,255,0.14);background:${b[r][c] || '#172138'};cursor:${busy ? 'default' : 'pointer'};`;
        if (clearingSet.has(k)) d.className = 'arc-blast-clear';
        else if (justPlaced.has(k)) d.className = 'arc-tile-pop';
        d.onclick = () => {
          if (busy) return;
          const cur = tray[sel];
          if (!cur || !canPlace(cur, r, c)) {
            sfx.bounce(200);
            gridEl.classList.remove('arc-shake'); void gridEl.offsetWidth; gridEl.classList.add('arc-shake');
            return;
          }
          const gen = animGen;
          justPlaced = new Set();
          clearingSet = new Set();
          cur.p.forEach(([dr, dc]) => { b[r + dr][c + dc] = cur.c; justPlaced.add(`${r + dr},${c + dc}`); });
          score += cur.p.length * 5; tray[sel] = null; sfx.pop(540);
          // Check full rows & cols
          const fullR = [], fullC = [];
          for (let i = 0; i < N; i++) {
            if (b[i].every(Boolean)) fullR.push(i);
            if (b.every(row => row[i])) fullC.push(i);
          }
          const totalCleared = fullR.length + fullC.length;
          if (totalCleared > 0) {
            busy = true;
            fullR.forEach(rr => { for (let cc = 0; cc < N; cc++) clearingSet.add(`${rr},${cc}`); });
            fullC.forEach(cc => { for (let rr = 0; rr < N; rr++) clearingSet.add(`${rr},${cc}`); });
            const bonus = totalCleared * 60;
            clearedTotal += totalCleared; score += bonus;
            sfx.coin(); sh.updateScore(score); sh.setStat3(clearedTotal);
            sh.popText(wrap, totalCleared > 1 ? `MEGA CLEAR x${totalCleared}! +${bonus}` : `LINE CLEAR! +${bonus}`, '#38e8ff', 50, 45);
            draw();
            setTimeout(() => {
              if (gen !== animGen) return;
              clearingSet.forEach(key => { const [rr, cc] = key.split(',').map(Number); b[rr][cc] = null; });
              clearingSet = new Set(); justPlaced = new Set(); busy = false;
              if (tray.every(x => !x)) refill();
              else sel = tray.findIndex(Boolean);
              draw();
              if (!anyFits()) { sfx.lose(); sh.showOverlay('NO SPACE LEFT!', `Final Score: ${score} · Lines: ${clearedTotal}`, '▶ Play Again', reset); }
            }, 270);
          } else {
            sh.updateScore(score); sh.setStat3(clearedTotal);
            if (tray.every(x => !x)) refill();
            else sel = tray.findIndex(Boolean);
            draw();
            if (!anyFits()) { sfx.lose(); sh.showOverlay('NO SPACE LEFT!', `Final Score: ${score} · Lines: ${clearedTotal}`, '▶ Play Again', reset); }
          }
        };
        gridEl.appendChild(d);
      }
      trayEl.innerHTML = '';
      tray.forEach((shObj, idx) => {
        const card = document.createElement('button');
        card.style.cssText = `padding:10px 14px;border-radius:12px;border:2px solid ${sel === idx ? '#38e8ff' : 'rgba(255,255,255,0.12)'};background:#141e34;min-width:96px;min-height:76px;display:grid;place-items:center;cursor:pointer;opacity:${shObj ? 1 : 0.25};transform:${sel === idx && shObj ? 'translateY(-3px) scale(1.04)' : 'none'};transition:transform 0.14s,border-color 0.14s;`;
        if (shObj) {
          const mini = document.createElement('div');
          mini.style.cssText = 'display:grid;grid-template-columns:repeat(3,16px);gap:3px;';
          for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
            const on = shObj.p.some(([pr, pc]) => pr === r && pc === c);
            const sq = document.createElement('div'); sq.style.cssText = `width:16px;height:16px;border-radius:3px;background:${on ? shObj.c : 'transparent'};`;
            mini.appendChild(sq);
          }
          card.appendChild(mini);
          card.onclick = () => { if (busy) return; sel = idx; sfx.click(); draw(); };
        }
        trayEl.appendChild(card);
      });
    };
    const reset = () => { animGen++; busy = false; justPlaced = new Set(); clearingSet = new Set(); b = Array.from({ length: N }, () => Array(N).fill(null)); score = 0; clearedTotal = 0; refill(); sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });
})();
