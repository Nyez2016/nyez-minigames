(() => {
  'use strict';
  const A = window.NyezArcade;
  const { randInt, pick, sfx } = A;

  // 48. GRAVITY FOUR (CONNECT 4 — ANIMATED GRAVITY DISC DROP)
  A.register('connect_four', () => {
    const sh = A.createShell({ id: 'connect_four', title: 'Gravity Four', genre: 'BOARD STRATEGY', stat1Label: 'WINS', stat3Label: 'TURN', hint: 'Click any column to drop your Cyan disc • Connect 4 in a row vs AI!' });
    const dom = sh.makeDomStage();
    const R = 6, C = 7, CELL = 64, GAP = 8, STEP = CELL + GAP;
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${C},${CELL}px);gap:${GAP}px;padding:14px;background:#12254a;border-radius:18px;border:2px solid rgba(56,232,255,0.35);overflow:hidden;position:relative;`;
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);
    let b, over, busy = false, lastDrop = null, winCells = new Set(), animGen = 0, wins = sh.store.getBest('connect_four', 0);
    const findWinCells = (p) => {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (b[r][c] !== p) continue;
        for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
          const line = [`${r},${c}`];
          for (let k = 1; k < 4; k++) {
            const nr = r + dr * k, nc = c + dc * k;
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || b[nr][nc] !== p) break;
            line.push(`${nr},${nc}`);
          }
          if (line.length === 4) return line;
        }
      }
      return null;
    };
    const dropRow = (col) => { for (let r = R - 1; r >= 0; r--) if (b[r][col] === 0) return r; return -1; };
    const aiMove = () => {
      const valid = []; for (let c = 0; c < C; c++) if (dropRow(c) >= 0) valid.push(c);
      if (!valid.length) return null;
      for (const p of [2, 1]) {
        for (const c of valid) {
          const r = dropRow(c); b[r][c] = p; const w = !!findWinCells(p); b[r][c] = 0;
          if (w) { b[r][c] = 2; return { r, c }; }
        }
      }
      valid.sort((a, z) => Math.abs(a - 3) - Math.abs(z - 3));
      const c = Math.random() < 0.72 ? valid[0] : pick(valid);
      const r = dropRow(c);
      b[r][c] = 2;
      return { r, c };
    };
    const draw = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const v = b[r][c];
        const k = `${r},${c}`;
        const slot = document.createElement('button');
        slot.style.cssText = `width:${CELL}px;height:${CELL}px;border-radius:50%;border:2px solid rgba(255,255,255,0.12);background:#080e1d;padding:0;position:relative;cursor:${busy || over ? 'default' : 'pointer'};overflow:visible;`;
        if (v) {
          const disc = document.createElement('span');
          disc.style.cssText = `display:block;width:100%;height:100%;border-radius:50%;background:${v === 1 ? 'radial-gradient(circle at 35% 30%, #8bf5ff, #38e8ff 55%, #0284c7)' : 'radial-gradient(circle at 35% 30%, #ff9eb0, #ff5d7a 55%, #be123c)'};box-shadow:inset 0 -4px 8px rgba(0,0,0,0.35);`;
          if (winCells.has(k)) {
            disc.className = 'arc-win-pulse';
          } else if (lastDrop && lastDrop.r === r && lastDrop.c === c) {
            const dropPx = (r + 1.2) * STEP;
            const dur = Math.min(540, Math.round(210 + (r + 1) * 52));
            disc.style.setProperty('--drop-y', `${-Math.round(dropPx)}px`);
            disc.style.setProperty('--drop-dur', `${dur}ms`);
            disc.className = 'arc-disc-drop';
          }
          slot.appendChild(disc);
        }
        slot.onclick = () => {
          if (over || busy) return;
          const dr = dropRow(c); if (dr < 0) return;
          const gen = animGen;
          busy = true;
          b[dr][c] = 1;
          lastDrop = { r: dr, c };
          sfx.pop(560);
          const pWin = findWinCells(1);
          if (pWin) {
            over = true; winCells = new Set(pWin); wins++; sh.updateScore(wins);
            draw();
            sh.popText(wrap, 'CONNECT 4! 🏆', '#38e8ff', 50, 42);
            setTimeout(() => { if (gen !== animGen) return; sfx.win(); sh.showOverlay('YOU WIN!', 'Four in a row!', '▶ Play Again', reset); }, 560);
            return;
          }
          draw();
          if (b[0].every(Boolean)) {
            over = true;
            setTimeout(() => { if (gen !== animGen) return; sh.showOverlay('DRAW!', 'Full board!', '▶ Rematch', reset); }, 450);
            return;
          }
          sh.setStat3('AI...');
          setTimeout(() => {
            if (over || gen !== animGen) return;
            const mv = aiMove();
            lastDrop = mv;
            sfx.pop(400);
            const aWin = findWinCells(2);
            if (aWin) {
              over = true; winCells = new Set(aWin);
              draw();
              sh.popText(wrap, 'AI CONNECT 4!', '#ff5d7a', 50, 42);
              setTimeout(() => { if (gen !== animGen) return; sfx.lose(); sh.showOverlay('AI WINS', 'Blocked and outmaneuvered!', '▶ Rematch', reset); }, 560);
            } else if (b[0].every(Boolean)) {
              over = true; draw();
              setTimeout(() => { if (gen !== animGen) return; sh.showOverlay('DRAW!', 'Full board!', '▶ Rematch', reset); }, 450);
            } else {
              draw();
              const waitUnlock = mv ? Math.min(480, 210 + (mv.r + 1) * 45) : 250;
              setTimeout(() => { if (gen !== animGen) return; busy = false; sh.setStat3('YOU'); }, waitUnlock);
            }
          }, 480);
        };
        gridEl.appendChild(slot);
      }
    };
    const reset = () => { animGen++; b = Array.from({ length: R }, () => Array(C).fill(0)); over = false; busy = false; lastDrop = null; winCells = new Set(); sh.setStat1(wins); sh.setStat3('YOU'); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 49. QUANTUM TIC-TAC-TOE
  A.register('tic_tac_ultra', () => {
    const sh = A.createShell({ id: 'tic_tac_ultra', title: 'Quantum Tic-Tac-Toe', genre: 'CLASSIC BOARD', stat1Label: 'WINS', stat3Label: 'DRAWS', hint: 'Click a cell to place X • Can you outsmart the tactical AI?' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(3,115px);gap:10px;padding:12px;background:#10172a;border-radius:18px;';
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let b, over, busy = false, lastIdx = -1, winLine = new Set(), animGen = 0, wins = sh.store.getBest('tic_tac_ultra', 0), draws = 0;
    const findWinner = (arr) => { for (const line of LINES) if (arr[line[0]] && arr[line[0]] === arr[line[1]] && arr[line[0]] === arr[line[2]]) return { who: arr[line[0]], line }; return null; };
    const aiPick = () => {
      const emp = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      for (const p of ['O', 'X']) for (const i of emp) { b[i] = p; const w = findWinner(b); b[i] = ''; if (w && w.who === p) return i; }
      if (!b[4] && Math.random() < 0.85) return 4;
      return pick(emp);
    };
    const draw = () => {
      gridEl.innerHTML = '';
      b.forEach((v, i) => {
        const btn = document.createElement('button');
        btn.style.cssText = `height:115px;border-radius:14px;border:2px solid ${winLine.has(i) ? '#ffd166' : 'rgba(140,185,255,0.22)'};background:${winLine.has(i) ? '#1e3a5f' : '#16223c'};font-size:3rem;font-weight:900;color:${v === 'X' ? '#38e8ff' : '#ff5d7a'};cursor:${busy || over || v ? 'default' : 'pointer'};`;
        if (winLine.has(i)) btn.className = 'arc-win-pulse';
        const sp = document.createElement('span');
        sp.style.display = 'inline-block';
        sp.textContent = v;
        if (i === lastIdx && v) sp.className = 'arc-tile-pop';
        btn.appendChild(sp);
        btn.onclick = () => {
          if (over || busy || b[i]) return;
          const gen = animGen;
          b[i] = 'X'; lastIdx = i; sfx.pop(600);
          const w1 = findWinner(b);
          if (w1) {
            over = true; winLine = new Set(w1.line); wins++; sh.updateScore(wins); draw();
            sh.popText(wrap, 'YOU WIN! ⚡', '#38e8ff', 50, 45);
            setTimeout(() => { if (gen !== animGen) return; sfx.win(); sh.showOverlay('YOU WIN!', 'Sharp tactics!', '▶ Play Again', reset); }, 480);
            return;
          }
          draw();
          if (b.every(Boolean)) { over = true; draws++; sh.setStat3(draws); setTimeout(() => { if (gen !== animGen) return; sh.showOverlay('DRAW!', 'Evenly matched!', '▶ Play Again', reset); }, 320); return; }
          busy = true;
          setTimeout(() => {
            if (over || gen !== animGen) return;
            const aiI = aiPick();
            b[aiI] = 'O'; lastIdx = aiI; sfx.pop(420);
            const w2 = findWinner(b);
            if (w2) {
              over = true; winLine = new Set(w2.line); draw();
              sh.popText(wrap, 'AI WINS!', '#ff5d7a', 50, 45);
              setTimeout(() => { if (gen !== animGen) return; sfx.lose(); sh.showOverlay('AI WINS', 'Try a corner trap!', '▶ Rematch', reset); }, 480);
            } else if (b.every(Boolean)) {
              over = true; draws++; sh.setStat3(draws); draw();
              setTimeout(() => { if (gen !== animGen) return; sh.showOverlay('DRAW!', 'Evenly matched!', '▶ Play Again', reset); }, 320);
            } else {
              busy = false; draw();
            }
          }, 300);
        };
        gridEl.appendChild(btn);
      });
    };
    const reset = () => { animGen++; b = Array(9).fill(''); over = false; busy = false; lastIdx = -1; winLine = new Set(); sh.setStat1(wins); sh.setStat3(draws); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 50. OTHELLO FLIP (REVERSI)
  A.register('reversi_pro', () => {
    const sh = A.createShell({ id: 'reversi_pro', title: 'Othello Flip', genre: 'STRATEGY BOARD', stat1Label: 'CYAN', stat3Label: 'CORAL AI', hint: 'Click any highlighted square to outflank & flip Coral discs!' });
    const dom = sh.makeDomStage();
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(8,52px);gap:3px;padding:10px;background:#0d3b2e;border-radius:14px;border:2px solid rgba(56,232,255,0.3);';
    dom.appendChild(gridEl);
    const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    let b, over;
    const flipsFor = (r, c, p) => {
      if (b[r][c] !== 0) return [];
      const opp = 3 - p, all = [];
      for (const [dr, dc] of DIRS) {
        const line = []; let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) { line.push([nr, nc]); nr += dr; nc += dc; }
        if (line.length && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === p) all.push(...line);
      }
      return all;
    };
    const movesFor = (p) => { const m = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const fl = flipsFor(r, c, p); if (fl.length) m.push({ r, c, fl }); } return m; };
    const finishCheck = () => {
      if (movesFor(1).length === 0 && movesFor(2).length === 0) {
        over = true;
        const p1 = b.flat().filter(v => v === 1).length, p2 = b.flat().filter(v => v === 2).length;
        sh.updateScore(p1);
        if (p1 >= p2) { sfx.win(); sh.showOverlay('VICTORY!', `Cyan ${p1} – ${p2} Coral`, '▶ Play Again', reset); }
        else { sfx.lose(); sh.showOverlay('AI WINS', `Cyan ${p1} – ${p2} Coral`, '▶ Rematch', reset); }
        return true;
      }
      return false;
    };
    const aiTurn = () => {
      const ms = movesFor(2);
      if (ms.length) {
        ms.sort((a, z) => (z.fl.length + ((z.r % 7 === 0 && z.c % 7 === 0) ? 10 : 0)) - (a.fl.length + ((a.r % 7 === 0 && a.c % 7 === 0) ? 10 : 0)));
        const mv = ms[0]; b[mv.r][mv.c] = 2; mv.fl.forEach(([fr, fc]) => { b[fr][fc] = 2; }); sfx.pop(420);
      }
      draw();
      if (!finishCheck() && movesFor(1).length === 0) setTimeout(aiTurn, 350);
    };
    const draw = () => {
      gridEl.innerHTML = '';
      const valids = new Set(movesFor(1).map(m => `${m.r},${m.c}`));
      let c1 = 0, c2 = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const v = b[r][c]; if (v === 1) c1++; if (v === 2) c2++;
        const ok = valids.has(`${r},${c}`);
        const cell = document.createElement('button');
        cell.style.cssText = `height:52px;border-radius:6px;border:none;background:${ok ? '#145a46' : '#0f4c3a'};display:grid;place-items:center;cursor:${ok ? 'pointer' : 'default'};`;
        if (v) {
          const disc = document.createElement('div');
          disc.style.cssText = `width:38px;height:38px;border-radius:50%;background:${v === 1 ? '#38e8ff' : '#ff5d7a'};box-shadow:0 3px 8px rgba(0,0,0,0.4);`;
          cell.appendChild(disc);
        } else if (ok) {
          const dot = document.createElement('div');
          dot.style.cssText = 'width:10px;height:10px;border-radius:50%;background:rgba(56,232,255,0.45);';
          cell.appendChild(dot);
        }
        cell.onclick = () => {
          if (over || !ok) return;
          const fl = flipsFor(r, c, 1); b[r][c] = 1; fl.forEach(([fr, fc]) => { b[fr][fc] = 1; }); sfx.pop(580); draw();
          if (!finishCheck()) setTimeout(aiTurn, 300);
        };
        gridEl.appendChild(cell);
      }
      sh.setStat1(c1); sh.setStat3(c2);
    };
    const reset = () => {
      b = Array.from({ length: 8 }, () => Array(8).fill(0));
      b[3][3] = 2; b[4][4] = 2; b[3][4] = 1; b[4][3] = 1;
      over = false; sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 51. CROWN CHECKERS
  A.register('checkers_king', () => {
    const sh = A.createShell({ id: 'checkers_king', title: 'Crown Checkers', genre: 'STRATEGY BOARD', stat1Label: 'CAPTURED', stat3Label: 'YOUR MEN', hint: 'Click a Cyan checker, then click a highlighted diagonal square to move or jump!' });
    const dom = sh.makeDomStage();
    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(8,52px);gap:2px;padding:8px;background:#1e1a28;border-radius:14px;';
    dom.appendChild(gridEl);
    // 1=player, 2=playerKing, -1=ai, -2=aiKing
    let b, sel, caps, over;
    const getMoves = (r, c) => {
      const v = b[r][c]; if (!v) return [];
      const p = Math.sign(v), isK = Math.abs(v) === 2;
      const dirs = isK ? [[-1,-1],[-1,1],[1,-1],[1,1]] : (p === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
      const ms = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === 0) ms.push({ r: nr, c: nc, jump: null });
        const jr = r + dr * 2, jc = c + dc * 2;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && b[jr][jc] === 0 && Math.sign(b[nr][nc]) === -p) ms.push({ r: jr, c: jc, jump: [nr, nc] });
      }
      return ms;
    };
    const applyMove = (sr, sc, mv) => {
      const v = b[sr][sc]; b[sr][sc] = 0; b[mv.r][mv.c] = v;
      if (mv.jump) { b[mv.jump[0]][mv.jump[1]] = 0; if (v > 0) { caps++; sh.updateScore(caps); } }
      if (v === 1 && mv.r === 0) b[mv.r][mv.c] = 2;
      if (v === -1 && mv.r === 7) b[mv.r][mv.c] = -2;
    };
    const aiTurn = () => {
      const all = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] < 0) getMoves(r, c).forEach(m => all.push({ r, c, m }));
      if (!all.length) { over = true; sfx.win(); sh.showOverlay('VICTORY!', `Captured ${caps} enemy checkers!`, '▶ Play Again', reset); return; }
      const jumps = all.filter(x => x.m.jump);
      const chosen = jumps.length ? pick(jumps) : pick(all);
      applyMove(chosen.r, chosen.c, chosen.m); sfx.pop(420); draw();
      const left = b.flat().filter(v => v > 0).length;
      if (left === 0) { over = true; sfx.lose(); sh.showOverlay('DEFEAT', 'All checkers captured!', '▶ Rematch', reset); }
    };
    const draw = () => {
      gridEl.innerHTML = '';
      const valid = sel ? getMoves(sel[0], sel[1]) : [];
      sh.setStat3(b.flat().filter(v => v > 0).length);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 1, v = b[r][c];
        const mv = valid.find(m => m.r === r && m.c === c);
        const btn = document.createElement('button');
        btn.style.cssText = `height:52px;border:none;background:${mv ? '#19544c' : dark ? '#1a2540' : '#2d3b5c'};display:grid;place-items:center;cursor:pointer;`;
        if (v) {
          const pc = document.createElement('div');
          pc.style.cssText = `width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:900;background:${v > 0 ? '#38e8ff' : '#ff5d7a'};border:${sel && sel[0] === r && sel[1] === c ? '3px solid #ffd166' : '2px solid rgba(0,0,0,0.35)'};color:#08101c;`;
          pc.textContent = Math.abs(v) === 2 ? '♛' : '';
          btn.appendChild(pc);
        }
        btn.onclick = () => {
          if (over) return;
          if (mv) {
            applyMove(sel[0], sel[1], mv); sel = null; sfx.pop(580); draw();
            if (b.flat().filter(x => x < 0).length === 0) { over = true; sfx.win(); sh.showOverlay('CROWN VICTORY!', `Captured all pieces!`, '▶ Play Again', reset); return; }
            setTimeout(aiTurn, 280);
          } else if (v > 0) { sel = [r, c]; sfx.click(); draw(); }
        };
        gridEl.appendChild(btn);
      }
    };
    const reset = () => {
      b = Array.from({ length: 8 }, () => Array(8).fill(0));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = -1;
      for (let r = 5; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = 1;
      sel = null; caps = 0; over = false; sh.setStat1(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 52. ROYAL CHESS (ONLINE-STYLE MATCHMAKING + FULL FIDE CHESS RULES)
  A.register('chess_blitz', () => {
    const sh = A.createShell({ id: 'chess_blitz', title: 'Royal Chess', genre: 'ONLINE BLITZ CHESS', stat1Label: 'MATERIAL', stat3Label: 'TURN', hint: 'Official Chess Rules: Check, Checkmate, Stalemate, Castling, En Passant & Promotion!' });
    const dom = sh.makeDomStage();

    const OPPONENTS = [
      { name: 'ShadowKnight99', elo: 1185, flag: '🇺🇸', ava: '🦊', ping: 22 },
      { name: 'NovaQueen_YT', elo: 1240, flag: '🇨🇦', ava: '🐉', ping: 31 },
      { name: 'PixelRook42', elo: 1160, flag: '🇬🇧', ava: '🤖', ping: 44 },
      { name: 'TurboBishop', elo: 1295, flag: '🇯🇵', ava: '⚡', ping: 58 },
      { name: 'BlazeGambit', elo: 1210, flag: '🇩🇪', ava: '🔥', ping: 39 },
      { name: 'KingSlayer_X', elo: 1340, flag: '🇧🇷', ava: '👑', ping: 48 },
      { name: 'FrostyPawn', elo: 1125, flag: '🇦🇺', ava: '❄️', ping: 62 },
      { name: 'CyberMate77', elo: 1265, flag: '🇰🇷', ava: '🎮', ping: 53 },
      { name: 'VortexELO', elo: 1310, flag: '🇫🇷', ava: '🌀', ping: 36 },
      { name: 'StarBlitz2026', elo: 1225, flag: '🇺🇸', ava: '🌟', ping: 19 },
    ];

    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;';
    dom.appendChild(wrap);

    const oppBar = document.createElement('div');
    oppBar.style.cssText = 'width:454px;display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:rgba(15,23,42,0.92);border:1px solid rgba(255,255,255,0.12);';
    wrap.appendChild(oppBar);

    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(8,54px);gap:1px;padding:8px;background:#1e293b;border-radius:14px;border:2px solid rgba(255,209,102,0.35);box-shadow:0 16px 40px rgba(0,0,0,0.45);';
    wrap.appendChild(gridEl);

    const youBar = document.createElement('div');
    youBar.style.cssText = 'width:454px;display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,232,255,0.28);';
    wrap.appendChild(youBar);

    // Multiplayer Matchmaking Modal Overlay
    const mmScreen = document.createElement('div');
    mmScreen.style.cssText = 'position:absolute;inset:-14px;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(6,10,22,0.88);backdrop-filter:blur(10px);border-radius:16px;';
    wrap.appendChild(mmScreen);

    // Pawn Promotion Picker Overlay
    const promoModal = document.createElement('div');
    promoModal.style.cssText = 'position:absolute;inset:0;z-index:25;display:none;align-items:center;justify-content:center;background:rgba(6,10,22,0.75);backdrop-filter:blur(4px);border-radius:16px;';
    wrap.appendChild(promoModal);

    const SYM = { P:'♙', R:'♖', N:'♘', B:'♗', Q:'♕', K:'♔', p:'♟', r:'♜', n:'♞', b:'♝', q:'♛', k:'♚' };
    const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const isW = (ch) => !!ch && ch === ch.toUpperCase();
    const isB = (ch) => !!ch && ch === ch.toLowerCase();
    const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;

    let b, sel, score, over, waitingAi = false, opp = OPPONENTS[0], lastMv = null;
    let rights, epSq, halfMove;
    let wTime = 300, bTime = 300, chatMsg = '', aiTimer = null, mmTimer1 = null, mmTimer2 = null, clockInt = null, dotTick = 0;

    const clearTimers = () => {
      clearTimeout(aiTimer); clearTimeout(mmTimer1); clearTimeout(mmTimer2);
      clearInterval(clockInt);
    };

    const cloneBoard = (bd) => bd.map(row => row.slice());
    const findKing = (bd, white) => {
      const k = white ? 'K' : 'k';
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (bd[r][c] === k) return [r, c];
      return null;
    };

    const isSquareAttacked = (bd, tr, tc, byWhite) => {
      // Pawns
      const pRow = byWhite ? tr + 1 : tr - 1;
      const pChar = byWhite ? 'P' : 'p';
      if (pRow >= 0 && pRow < 8) {
        if (tc > 0 && bd[pRow][tc - 1] === pChar) return true;
        if (tc < 7 && bd[pRow][tc + 1] === pChar) return true;
      }
      // Knights
      const nChar = byWhite ? 'N' : 'n';
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const nr = tr + dr, nc = tc + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && bd[nr][nc] === nChar) return true;
      }
      // King
      const kChar = byWhite ? 'K' : 'k';
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = tr + dr, nc = tc + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && bd[nr][nc] === kChar) return true;
      }
      // Rooks / Queens (orthogonal)
      const rChar = byWhite ? 'R' : 'r', qChar = byWhite ? 'Q' : 'q', bChar = byWhite ? 'B' : 'b';
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        let nr = tr + dr, nc = tc + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const ch = bd[nr][nc];
          if (ch) { if (ch === rChar || ch === qChar) return true; break; }
          nr += dr; nc += dc;
        }
      }
      // Bishops / Queens (diagonal)
      for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
        let nr = tr + dr, nc = tc + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const ch = bd[nr][nc];
          if (ch) { if (ch === bChar || ch === qChar) return true; break; }
          nr += dr; nc += dc;
        }
      }
      return false;
    };

    const inCheck = (bd, white) => {
      const k = findKing(bd, white);
      return k ? isSquareAttacked(bd, k[0], k[1], !white) : false;
    };

    const applyMoveOn = (bd, mv, promoChar = null) => {
      const nb = cloneBoard(bd);
      const pc = nb[mv.sr][mv.sc];
      let cap = nb[mv.dr][mv.dc];
      nb[mv.dr][mv.dc] = pc;
      nb[mv.sr][mv.sc] = '';
      // En passant capture removes the passed pawn
      if (mv.ep) {
        cap = nb[mv.sr][mv.dc];
        nb[mv.sr][mv.dc] = '';
      }
      // Castling moves the rook
      if (mv.castle === 'K') { nb[mv.sr][5] = nb[mv.sr][7]; nb[mv.sr][7] = ''; }
      if (mv.castle === 'Q') { nb[mv.sr][3] = nb[mv.sr][0]; nb[mv.sr][0] = ''; }
      // Promotion
      if (pc === 'P' && mv.dr === 0) nb[mv.dr][mv.dc] = promoChar || 'Q';
      if (pc === 'p' && mv.dr === 7) nb[mv.dr][mv.dc] = promoChar || 'q';
      return { nb, cap };
    };

    const legalMovesForOn = (bd, r, c, cr, ep) => {
      const pc = bd[r][c]; if (!pc) return [];
      const w = isW(pc), t = pc.toLowerCase(), pseudo = [];
      const push = (dr, dc, extra = {}) => pseudo.push({ sr: r, sc: c, dr, dc, ...extra });
      const add = (nr, nc) => {
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return false;
        const tgt = bd[nr][nc];
        if (!tgt) { push(nr, nc); return true; }
        if (isW(tgt) !== w) push(nr, nc);
        return false;
      };
      if (t === 'p') {
        const d = w ? -1 : 1, start = w ? 6 : 1;
        if (r + d >= 0 && r + d < 8 && !bd[r + d][c]) {
          push(r + d, c);
          if (r === start && !bd[r + d * 2][c]) push(r + d * 2, c, { dbl: true });
        }
        for (const dc of [-1, 1]) {
          const nr = r + d, nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            if (bd[nr][nc] && isW(bd[nr][nc]) !== w) push(nr, nc);
            else if (ep && ep[0] === nr && ep[1] === nc) push(nr, nc, { ep: true });
          }
        }
      } else if (t === 'n') {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => add(r + dr, c + dc));
      } else if (t === 'k') {
        [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr, dc]) => add(r + dr, c + dc));
        // Official Castling Rules (not in check, clear path, no attacked pass-through squares)
        const homeR = w ? 7 : 0;
        if (r === homeR && c === 4 && !isSquareAttacked(bd, homeR, 4, !w)) {
          if ((w ? cr.wK : cr.bK) && !bd[homeR][5] && !bd[homeR][6] && bd[homeR][7] === (w ? 'R' : 'r') &&
              !isSquareAttacked(bd, homeR, 5, !w) && !isSquareAttacked(bd, homeR, 6, !w)) {
            push(homeR, 6, { castle: 'K' });
          }
          if ((w ? cr.wQ : cr.bQ) && !bd[homeR][3] && !bd[homeR][2] && !bd[homeR][1] && bd[homeR][0] === (w ? 'R' : 'r') &&
              !isSquareAttacked(bd, homeR, 3, !w) && !isSquareAttacked(bd, homeR, 2, !w)) {
            push(homeR, 2, { castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'r' ? [[-1,0],[1,0],[0,-1],[0,1]] : t === 'b' ? [[-1,-1],[-1,1],[1,-1],[1,1]] : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
        dirs.forEach(([dr, dc]) => { let nr = r + dr, nc = c + dc; while (add(nr, nc)) { nr += dr; nc += dc; } });
      }
      // Filter: ONLY moves that keep your King safe from Check!
      return pseudo.filter(mv => !inCheck(applyMoveOn(bd, mv).nb, w));
    };

    const allLegalMoves = (bd, white, cr, ep) => {
      const out = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const ch = bd[r][c];
        if (ch && isW(ch) === white) {
          legalMovesForOn(bd, r, c, cr, ep).forEach(mv => out.push(mv));
        }
      }
      return out;
    };

    const isInsufficientMaterial = (bd) => {
      const pcs = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const ch = bd[r][c];
        if (ch && ch.toLowerCase() !== 'k') pcs.push(ch.toLowerCase());
      }
      if (pcs.length === 0) return true;
      if (pcs.length === 1 && (pcs[0] === 'n' || pcs[0] === 'b')) return true;
      return false;
    };

    const commitMove = (mv, promoChar = null) => {
      const pc = b[mv.sr][mv.sc];
      const { nb, cap } = applyMoveOn(b, mv, promoChar);
      b = nb;
      // Update castling rights
      if (pc === 'K') { rights.wK = false; rights.wQ = false; }
      if (pc === 'k') { rights.bK = false; rights.bQ = false; }
      if ((mv.sr === 7 && mv.sc === 7) || (mv.dr === 7 && mv.dc === 7)) rights.wK = false;
      if ((mv.sr === 7 && mv.sc === 0) || (mv.dr === 7 && mv.dc === 0)) rights.wQ = false;
      if ((mv.sr === 0 && mv.sc === 7) || (mv.dr === 0 && mv.dc === 7)) rights.bK = false;
      if ((mv.sr === 0 && mv.sc === 0) || (mv.dr === 0 && mv.dc === 0)) rights.bQ = false;
      // Update en passant square
      epSq = mv.dbl ? [(mv.sr + mv.dr) / 2, mv.sc] : null;
      // 50-move clock
      halfMove = (pc.toLowerCase() === 'p' || cap) ? 0 : halfMove + 1;
      lastMv = { sr: mv.sr, sc: mv.sc, dr: mv.dr, dc: mv.dc, fresh: true, cap: !!cap };
      return cap;
    };

    const renderBars = () => {
      const dots = '.'.repeat((dotTick % 3) + 1);
      const wChk = !over && inCheck(b, true);
      const bChk = !over && inCheck(b, false);
      oppBar.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:34px;height:34px;border-radius:10px;background:#1e293b;border:2px solid ${bChk ? '#ff3b5c' : waitingAi ? '#ffd166' : 'rgba(255,255,255,0.16)'};display:grid;place-items:center;font-size:1.15rem">${opp.ava}</div>
          <div>
            <div style="font-weight:800;font-size:13px;color:#fff">${opp.name} <span style="color:#94a3b8;font-weight:600">(${opp.elo})</span> ${opp.flag} ${bChk ? '<span style="color:#ff3b5c;font-weight:900">• CHECK!</span>' : ''}</div>
            <div style="font-size:11px;color:${waitingAi ? '#ffd166' : '#00e08a'}">${waitingAi ? `Thinking${dots}` : chatMsg ? `💬 "${chatMsg}"` : `● Online • ${opp.ping}ms`}</div>
          </div>
        </div>
        <div style="font-family:monospace;font-weight:900;font-size:15px;padding:5px 10px;border-radius:8px;background:${waitingAi ? '#ffd166' : '#0f172a'};color:${waitingAi ? '#061420' : '#e2e8f0'}">${fmtClock(bTime)}</div>
      `;
      youBar.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:34px;height:34px;border-radius:10px;background:#0e2a47;border:2px solid ${wChk ? '#ff3b5c' : !waitingAi && !over ? '#38e8ff' : 'rgba(255,255,255,0.16)'};display:grid;place-items:center;font-size:1.15rem">♔</div>
          <div>
            <div style="font-weight:800;font-size:13px;color:#fff">You <span style="color:#38e8ff;font-weight:700">(1200)</span> ${wChk ? '<span style="color:#ff3b5c;font-weight:900">• IN CHECK!</span>' : ''}</div>
            <div style="font-size:11px;color:${wChk ? '#ff3b5c' : !waitingAi && !over ? '#38e8ff' : '#94a3b8'}">${over ? 'Match Finished' : waitingAi ? 'Waiting for opponent...' : wChk ? '⚠️ Protect your King!' : '⚡ Your Move (White)'}</div>
          </div>
        </div>
        <div style="font-family:monospace;font-weight:900;font-size:15px;padding:5px 10px;border-radius:8px;background:${!waitingAi && !over ? '#38e8ff' : '#0f172a'};color:${!waitingAi && !over ? '#061420' : '#e2e8f0'}">${fmtClock(wTime)}</div>
      `;
    };

    const checkEndState = (nextIsWhite) => {
      const legal = allLegalMoves(b, nextIsWhite, rights, epSq);
      if (legal.length === 0) {
        over = true; waitingAi = false; clearInterval(clockInt);
        if (inCheck(b, nextIsWhite)) {
          if (nextIsWhite) {
            chatMsg = 'gg!'; renderBars(); sfx.lose();
            sh.showOverlay('CHECKMATE!', `${opp.name} (${opp.elo}) checkmated your King!`, '▶ Find New Opponent', reset);
          } else {
            chatMsg = 'gg wp!'; renderBars(); sfx.win();
            sh.showOverlay('CHECKMATE! 🏆', `You checkmated ${opp.name} (${opp.elo})! +18 ELO`, '▶ Find New Opponent', reset);
          }
        } else {
          chatMsg = 'Draw! gg'; renderBars(); sfx.click();
          sh.showOverlay('STALEMATE — DRAW', 'No legal moves left and King is not in check!', '▶ Find New Opponent', reset);
        }
        return true;
      }
      if (isInsufficientMaterial(b) || halfMove >= 100) {
        over = true; waitingAi = false; clearInterval(clockInt); renderBars(); sfx.click();
        sh.showOverlay('DRAW!', halfMove >= 100 ? '50-Move Rule Draw!' : 'Insufficient checkmating material!', '▶ Find New Opponent', reset);
        return true;
      }
      return false;
    };

    const evalBoardBlack = (bd) => {
      let s = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const ch = bd[r][c]; if (!ch) continue;
        const v = VAL[ch.toLowerCase()] || 0;
        const center = (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 0.25 : 0;
        s += isB(ch) ? (v + center) : -(v + center);
      }
      return s;
    };

    const aiTurn = () => {
      if (over) return;
      const legal = allLegalMoves(b, false, rights, epSq);
      if (!legal.length) { checkEndState(false); return; }

      // 2-ply tactical evaluation (avoids blundering pieces & spots checkmates!)
      let bestScore = -1e9, bestMoves = [];
      for (const mv of legal) {
        const { nb } = applyMoveOn(b, mv, 'q');
        const wReplies = allLegalMoves(nb, true, rights, null);
        let sc;
        if (wReplies.length === 0) {
          sc = inCheck(nb, true) ? 9999 : 0; // Checkmate or Stalemate
        } else {
          let worstForBlack = 1e9;
          for (const wm of wReplies) {
            const { nb: nb2 } = applyMoveOn(nb, wm, 'Q');
            const val = evalBoardBlack(nb2);
            if (val < worstForBlack) worstForBlack = val;
          }
          sc = worstForBlack + (mv.castle ? 0.6 : 0) + (inCheck(nb, true) ? 0.35 : 0) + Math.random() * 0.18;
        }
        if (sc > bestScore) { bestScore = sc; bestMoves = [mv]; }
        else if (sc > bestScore - 0.08) bestMoves.push(mv);
      }

      const pickMv = A.pick(bestMoves);
      const cap = commitMove(pickMv, 'q');
      waitingAi = false;
      const givesCheck = inCheck(b, true);
      chatMsg = givesCheck ? 'Check!' : cap && VAL[cap.toLowerCase()] >= 3 ? A.pick(['Gotcha!', 'Nice trade!', 'Watch out!']) : '';
      sfx[givesCheck ? 'boom' : 'pop'](givesCheck ? 300 : 420);
      sh.setStat3(givesCheck ? 'CHECK!' : 'WHITE');
      draw(); renderBars();
      checkEndState(true);
    };

    const finishWhiteMove = (mv, promoChar = null) => {
      const cap = commitMove(mv, promoChar);
      sel = null;
      const givesCheck = inCheck(b, false);
      sfx[givesCheck ? 'coin' : 'pop'](600);
      if (cap) {
        score += VAL[cap.toLowerCase()]; sh.updateScore(score);
        if (VAL[cap.toLowerCase()] >= 3) chatMsg = A.pick(['Whoa nice move!', 'Ouch!', 'Hmm...']);
      }
      draw();
      if (checkEndState(false)) return;
      waitingAi = true; sh.setStat3(givesCheck ? 'CHECK!' : `${opp.name.slice(0, 8)}...`); renderBars();
      const thinkMs = A.randInt(950, 2250);
      aiTimer = setTimeout(aiTurn, thinkMs);
    };

    const openPromoPicker = (mv) => {
      promoModal.style.display = 'flex';
      promoModal.innerHTML = `
        <div style="padding:18px 22px;border-radius:16px;background:#0e172a;border:2px solid #ffd166;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,0.7)">
          <div style="font-size:12px;font-weight:900;color:#ffd166;letter-spacing:1.2px;margin-bottom:10px">PAWN PROMOTION — CHOOSE PIECE</div>
          <div style="display:flex;gap:10px">
            ${[['Q','♕','Queen'],['R','♖','Rook'],['B','♗','Bishop'],['N','♘','Knight']].map(([ch, sym, lbl]) =>
              `<button data-p="${ch}" style="width:74px;padding:10px 6px;border-radius:10px;border:1px solid rgba(56,232,255,0.4);background:#1e293b;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px"><span style="font-size:2rem">${sym}</span><span style="font-size:11px;font-weight:700">${lbl}</span></button>`
            ).join('')}
          </div>
        </div>
      `;
      promoModal.querySelectorAll('[data-p]').forEach(btn => {
        btn.onclick = () => {
          promoModal.style.display = 'none';
          finishWhiteMove(mv, btn.dataset.p);
        };
      });
    };

    const draw = () => {
      gridEl.innerHTML = '';
      const valid = sel && !waitingAi ? legalMovesForOn(b, sel[0], sel[1], rights, epSq) : [];
      const wKing = inCheck(b, true) ? findKing(b, true) : null;
      const bKing = inCheck(b, false) ? findKing(b, false) : null;

      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const light = (r + c) % 2 === 0, pc = b[r][c];
        const mv = valid.find(m => m.dr === r && m.dc === c);
        const isLast = lastMv && ((lastMv.sr === r && lastMv.sc === c) || (lastMv.dr === r && lastMv.dc === c));
        const isChkKing = (wKing && wKing[0] === r && wKing[1] === c) || (bKing && bKing[0] === r && bKing[1] === c);
        const bg = isChkKing ? '#dc2626' : mv ? (mv.castle ? '#0d9488' : '#196455') : sel && sel[0] === r && sel[1] === c ? '#2563eb' : isLast ? (light ? '#e2c978' : '#7a6932') : light ? '#cbd5e1' : '#334155';
        const btn = document.createElement('button');
        btn.style.cssText = `height:54px;border:none;font-size:2rem;cursor:${waitingAi ? 'wait' : 'pointer'};background:${bg};color:${isW(pc) ? '#ffffff' : '#0b0f19'};text-shadow:${isW(pc) ? '0 2px 4px rgba(0,0,0,0.85)' : '0 1px 2px rgba(255,255,255,0.35)'};position:relative;overflow:visible;`;
        if (pc) {
          const sp = document.createElement('span');
          sp.style.cssText = 'display:inline-block;line-height:1;';
          sp.textContent = SYM[pc];
          if (lastMv && lastMv.fresh && lastMv.dr === r && lastMv.dc === c) {
            sp.style.setProperty('--swap-x', `${(lastMv.sc - lastMv.dc) * 54}px`);
            sp.style.setProperty('--swap-y', `${(lastMv.sr - lastMv.dr) * 54}px`);
            sp.className = 'arc-gem-swap';
            if (lastMv.cap) btn.className = 'arc-hit-burst';
          }
          btn.appendChild(sp);
        } else if (mv) {
          btn.textContent = '•';
          btn.style.color = 'rgba(255,255,255,0.55)';
          btn.style.fontSize = '1.4rem';
        }
        btn.onclick = () => {
          if (over || waitingAi) return;
          if (mv) {
            if (b[mv.sr][mv.sc] === 'P' && mv.dr === 0) { openPromoPicker(mv); return; }
            finishWhiteMove(mv);
          } else if (isW(pc)) {
            sel = [r, c]; sfx.click(); draw();
          } else {
            sel = null; draw();
          }
        };
        gridEl.appendChild(btn);
      }
      if (lastMv) lastMv.fresh = false;
    };

    const startClock = () => {
      clearInterval(clockInt);
      clockInt = setInterval(() => {
        dotTick++;
        if (!over && mmScreen.style.display === 'none') {
          if (waitingAi) bTime = Math.max(0, bTime - 1);
          else wTime = Math.max(0, wTime - 1);
          renderBars();
          if (wTime <= 0) { over = true; clearInterval(clockInt); sfx.lose(); sh.showOverlay('TIME OUT', `${opp.name} won on time!`, '▶ Find New Opponent', reset); }
          if (bTime <= 0) { over = true; clearInterval(clockInt); sfx.win(); sh.showOverlay('OPPONENT FLAGGED! 🏆', `${opp.name} ran out of time! +15 ELO`, '▶ Find New Opponent', reset); }
        }
      }, 1000);
    };

    const runMatchmaking = () => {
      clearTimers();
      opp = A.pick(OPPONENTS);
      const onlineCnt = A.randInt(1180, 1890).toLocaleString();
      mmScreen.style.display = 'flex';
      mmScreen.innerHTML = `
        <div style="width:360px;padding:24px;border-radius:18px;background:#0e172a;border:2px solid rgba(56,232,255,0.45);text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.65)">
          <div style="font-size:11px;letter-spacing:1.6px;color:#38e8ff;font-weight:900;margin-bottom:8px">● ONLINE BLITZ LOBBY • ${onlineCnt} PLAYING</div>
          <h2 id="mmTitle" style="margin:0 0 12px;font-size:22px;color:#fff">Finding Opponent...</h2>
          <div id="mmSpinner" style="margin:12px auto 16px;width:64px;height:64px;border-radius:50%;border:4px solid rgba(56,232,255,0.2);border-top-color:#38e8ff;display:grid;place-items:center;font-size:26px">🔍</div>
          <div id="mmCard" style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.05);font-size:13px;color:#9eb3cc">Matching near 1200 ELO (5+0 Blitz)...</div>
        </div>
      `;

      mmTimer1 = setTimeout(() => {
        mmScreen.innerHTML = `
          <div style="width:390px;padding:24px;border-radius:18px;background:#0e172a;border:2px solid #00e08a;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.7)">
            <div style="font-size:11px;letter-spacing:1.6px;color:#00e08a;font-weight:900;margin-bottom:6px">✓ MATCH FOUND! YOU WERE CHOSEN</div>
            <h2 style="margin:0 0 16px;font-size:20px;color:#ffd166">VS ${opp.name} ${opp.flag}</h2>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:10px;margin-bottom:18px">
              <div style="padding:12px 14px;border-radius:12px;background:rgba(56,232,255,0.12);border:1px solid #38e8ff;min-width:130px">
                <div style="font-size:28px">♔</div>
                <div style="font-weight:900;color:#fff;font-size:13px">You</div>
                <div style="font-size:11px;color:#38e8ff">1200 ELO • White</div>
              </div>
              <div style="font-weight:900;font-size:18px;color:#ffd166">VS</div>
              <div style="padding:12px 14px;border-radius:12px;background:rgba(255,209,102,0.12);border:1px solid #ffd166;min-width:130px">
                <div style="font-size:28px">${opp.ava}</div>
                <div style="font-weight:900;color:#fff;font-size:13px">${opp.name}</div>
                <div style="font-size:11px;color:#ffd166">${opp.elo} ELO • Black</div>
              </div>
            </div>
            <button id="mmStartNow" class="dom-btn primary" style="width:100%;padding:10px;font-size:14px">⚔️ Enter Match Now</button>
          </div>
        `;
        const enterMatch = () => {
          clearTimeout(mmTimer2);
          mmScreen.style.display = 'none';
          chatMsg = A.pick(['gl hf!', 'Good luck!', 'Ready!']);
          renderBars();
          startClock();
        };
        const btn = mmScreen.querySelector('#mmStartNow');
        if (btn) btn.onclick = () => { sfx.click(); enterMatch(); };
        mmTimer2 = setTimeout(enterMatch, 1900);
      }, 1500);
    };

    const reset = () => {
      clearTimers();
      promoModal.style.display = 'none';
      b = [
        ['r','n','b','q','k','b','n','r'], ['p','p','p','p','p','p','p','p'],
        ['','','','','','','',''], ['','','','','','','',''],
        ['','','','','','','',''], ['','','','','','','',''],
        ['P','P','P','P','P','P','P','P'], ['R','N','B','Q','K','B','N','R'],
      ];
      rights = { wK: true, wQ: true, bK: true, bQ: true };
      epSq = null; halfMove = 0;
      sel = null; score = 0; over = false; waitingAi = false; lastMv = null;
      wTime = 300; bTime = 300; chatMsg = '';
      sh.setStat1(0); sh.setStat3('WHITE'); sh.hideOverlay();
      draw(); renderBars(); runMatchmaking();
    };
    sh.onRestart = reset;
    reset();
  });

  // 53. NAVAL STRIKE (BATTLESHIP)
  A.register('battleship_fleet', () => {
    const sh = A.createShell({ id: 'battleship_fleet', title: 'Naval Strike', genre: 'NAVAL STRATEGY', stat1Label: 'HITS', stat3Label: 'SHOTS', hint: 'Click enemy radar waters to sink all 5 hidden warships (17 segments)!' });
    const dom = sh.makeDomStage();
    const N = 10;
    const wrap = document.createElement('div');
    wrap.className = 'arc-board-wrap';
    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${N},40px);gap:4px;padding:10px;background:#0a1c33;border-radius:14px;border:2px solid rgba(56,232,255,0.35);`;
    wrap.appendChild(gridEl);
    dom.appendChild(wrap);
    let ships, state, hits, shots, over, lastShot = null;
    const placeShips = () => {
      ships = Array.from({ length: N }, () => Array(N).fill(0));
      [5, 4, 3, 3, 2].forEach(len => {
        for (let tries = 0; tries < 200; tries++) {
          const horiz = Math.random() < 0.5;
          const r = randInt(0, horiz ? N - 1 : N - len), c = randInt(0, horiz ? N - len : N - 1);
          let ok = true;
          for (let k = 0; k < len; k++) if (ships[horiz ? r : r + k][horiz ? c + k : c]) ok = false;
          if (ok) { for (let k = 0; k < len; k++) ships[horiz ? r : r + k][horiz ? c + k : c] = 1; break; }
        }
      });
    };
    const draw = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const s = state[r][c];
        const b = document.createElement('button');
        b.style.cssText = `height:40px;border-radius:7px;border:1px solid rgba(56,232,255,0.2);background:${s === 2 ? '#dc2626' : s === 1 ? '#1e3a5f' : '#0f2847'};color:#fff;font-size:1.1rem;cursor:${s === 0 && !over ? 'pointer' : 'default'};`;
        b.textContent = s === 2 ? '💥' : s === 1 ? '•' : '';
        if (lastShot && lastShot.r === r && lastShot.c === c) {
          b.className = lastShot.hit ? 'arc-hit-burst' : 'arc-tile-pop';
        }
        b.onclick = () => {
          if (over || s !== 0) return;
          shots++; sh.setStat3(shots);
          const xPct = ((c + 0.5) / N) * 100, yPct = ((r + 0.5) / N) * 100;
          if (ships[r][c]) {
            state[r][c] = 2; hits++; lastShot = { r, c, hit: true };
            sh.setStat1(`${hits}/17`); sfx.boom();
            gridEl.classList.remove('arc-shake'); void gridEl.offsetWidth; gridEl.classList.add('arc-shake');
            sh.popText(wrap, 'HIT! 💥', '#ff5d7a', xPct, yPct);
          } else {
            state[r][c] = 1; lastShot = { r, c, hit: false }; sfx.pop(360);
          }
          draw();
          if (hits >= 17) { over = true; sh.updateScore(Math.max(10, 120 - shots)); sfx.win(); sh.showOverlay('FLEET SUNK!', `Cleared the ocean in ${shots} salvos!`, '▶ New Fleet', reset); }
        };
        gridEl.appendChild(b);
      }
    };
    const reset = () => { placeShips(); state = Array.from({ length: N }, () => Array(N).fill(0)); hits = 0; shots = 0; over = false; lastShot = null; sh.setStat1('0/17'); sh.setStat3(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 54. VEGAS 21 (BLACKJACK)
  A.register('blackjack_21', () => {
    const sh = A.createShell({ id: 'blackjack_21', title: 'Vegas 21', genre: 'CARD CLASSIC', stat1Label: 'CHIPS', stat2Label: 'BEST', stat3Label: 'BET', hint: 'Hit, Stand, or Double Down to beat the Dealer without busting past 21!' });
    const dom = sh.makeDomStage();
    const table = document.createElement('div');
    table.className = 'dom-panel';
    table.style.cssText = 'min-width:460px;background:#0b3b2c;border:2px solid #ffd166;text-align:center;display:flex;flex-direction:column;gap:14px;';
    dom.appendChild(table);
    let chips = sh.store.load('bj_chips', 500), bet = 50, deck = [], pHand = [], dHand = [], inRound = false, msg = 'Place your bet & Deal!', animMode = 'none';
    const buildDeck = () => {
      const suits = ['♠', '♥', '♦', '♣'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
      deck = []; suits.forEach(s => ranks.forEach(r => deck.push({ s, r })));
      deck.sort(() => Math.random() - 0.5);
    };
    const val = (hand) => {
      let sum = 0, aces = 0;
      hand.forEach(c => { if (c.r === 'A') { sum += 11; aces++; } else if (['K','Q','J'].includes(c.r)) sum += 10; else sum += Number(c.r); });
      while (sum > 21 && aces > 0) { sum -= 10; aces--; }
      return sum;
    };
    const cardHTML = (c, hide, cls = '', delayMs = 0) => hide
      ? `<span class="${cls}" style="animation-delay:${delayMs}ms;display:inline-grid;place-items:center;width:58px;height:82px;border-radius:8px;background:#1e3a8a;border:2px solid #93c5fd;font-weight:900;">?</span>`
      : `<span class="${cls}" style="animation-delay:${delayMs}ms;display:inline-grid;place-items:center;width:58px;height:82px;border-radius:8px;background:#fff;color:${['♥','♦'].includes(c.s) ? '#dc2626' : '#0f172a'};font-weight:900;font-size:1.15rem;box-shadow:0 4px 10px rgba(0,0,0,0.35);">${c.r}${c.s}</span>`;
    const render = () => {
      sh.updateScore(chips); sh.setStat3(`$${bet}`);
      table.innerHTML = `
        <div><div style="color:#99f6e4;font-size:0.8rem;font-weight:800;margin-bottom:6px">DEALER ${inRound ? '' : `(${val(dHand)})`}</div>
        <div class="dom-row">${dHand.map((c, i) => {
          const cls = animMode === 'deal' ? 'arc-card-deal' : (animMode === 'stand' && i >= 1 ? (i === 1 ? 'arc-card-flip' : 'arc-card-deal') : '');
          const del = animMode === 'deal' ? (i * 90 + 180) : (animMode === 'stand' && i >= 1 ? (i - 1) * 110 : 0);
          return cardHTML(c, inRound && i === 1, cls, del);
        }).join('')}</div></div>
        <div style="font-weight:800;color:#ffd166;font-size:1.05rem">${msg}</div>
        <div><div style="color:#99f6e4;font-size:0.8rem;font-weight:800;margin-bottom:6px">YOUR HAND (${val(pHand)})</div>
        <div class="dom-row">${pHand.map((c, i) => {
          const cls = animMode === 'deal' ? 'arc-card-deal' : (animMode === 'hit' && i === pHand.length - 1 ? 'arc-card-deal' : '');
          const del = animMode === 'deal' ? i * 90 : 0;
          return cardHTML(c, false, cls, del);
        }).join('')}</div></div>
        <div class="dom-row" id="bjBtns"></div>`;
      animMode = 'none';
      const row = table.querySelector('#bjBtns');
      if (!inRound) {
        const deal = document.createElement('button'); deal.className = 'dom-btn gold'; deal.textContent = `Deal ($${bet})`;
        deal.onclick = () => {
          if (chips < 10) chips = 500;
          bet = Math.min(bet, chips); chips -= bet;
          if (deck.length < 15) buildDeck();
          pHand = [deck.pop(), deck.pop()]; dHand = [deck.pop(), deck.pop()]; inRound = true; msg = 'Hit or Stand?'; animMode = 'deal'; sfx.click(); render();
        };
        row.appendChild(deal);
      } else {
        const hit = document.createElement('button'); hit.className = 'dom-btn accent'; hit.textContent = 'Hit';
        hit.onclick = () => {
          pHand.push(deck.pop()); animMode = 'hit'; sfx.pop(560);
          if (val(pHand) > 21) { inRound = false; msg = 'BUST! Dealer wins.'; sfx.lose(); sh.store.save('bj_chips', chips); }
          render();
        };
        const stand = document.createElement('button'); stand.className = 'dom-btn'; stand.textContent = 'Stand';
        stand.onclick = () => {
          while (val(dHand) < 17) dHand.push(deck.pop());
          const pv = val(pHand), dv = val(dHand); inRound = false; animMode = 'stand';
          if (dv > 21 || pv > dv) { chips += bet * 2; msg = `YOU WIN +$${bet}!`; sfx.win(); }
          else if (pv === dv) { chips += bet; msg = 'PUSH (Tie)'; sfx.click(); }
          else { msg = 'Dealer wins.'; sfx.lose(); }
          sh.store.save('bj_chips', chips); render();
        };
        row.append(hit, stand);
      }
    };
    const reset = () => { chips = 500; bet = 50; buildDeck(); pHand = []; dHand = []; inRound = false; animMode = 'none'; msg = 'Ready to deal!'; sh.store.save('bj_chips', chips); render(); };
    sh.onRestart = reset;
    buildDeck(); render();
  });

  // 55. DECK ORACLE (HIGHER OR LOWER)
  A.register('higher_lower', () => {
    const sh = A.createShell({ id: 'higher_lower', title: 'Deck Oracle', genre: 'CARD STREAK', stat1Label: 'STREAK', hideStat3: true, hint: 'Predict whether the next card is Higher or Lower!' });
    const dom = sh.makeDomStage();
    const box = document.createElement('div'); box.className = 'dom-panel'; box.style.cssText = 'text-align:center;min-width:340px;display:flex;flex-direction:column;gap:16px;align-items:center;';
    dom.appendChild(box);
    const SUITS = ['♠', '♥', '♦', '♣'], NAMES = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    let cur, streak, msg;
    const drawCard = () => ({ v: randInt(1, 13), s: pick(SUITS) });
    const render = () => {
      const red = ['♥', '♦'].includes(cur.s);
      box.innerHTML = `
        <div style="width:130px;height:185px;border-radius:16px;background:#fff;color:${red ? '#dc2626' : '#0f172a'};display:grid;place-items:center;font-size:3rem;font-weight:900;box-shadow:0 16px 35px rgba(0,0,0,0.45);">${NAMES[cur.v]}${cur.s}</div>
        <div style="color:#ffd166;font-weight:800">${msg}</div>
        <div class="dom-row">
          <button id="hlHi" class="dom-btn accent">▲ Higher</button>
          <button id="hlLo" class="dom-btn danger">▼ Lower</button>
        </div>`;
      const guess = (dir) => {
        const nxt = drawCard();
        const win = dir === 'hi' ? nxt.v >= cur.v : nxt.v <= cur.v;
        cur = nxt;
        if (win) { streak++; sh.updateScore(streak); msg = `NICE! Streak: ${streak}`; sfx.coin(); }
        else { msg = `BROKE AT ${streak}! Starting fresh.`; streak = 0; sh.setStat1(0); sfx.lose(); }
        render();
      };
      box.querySelector('#hlHi').onclick = () => guess('hi');
      box.querySelector('#hlLo').onclick = () => guess('lo');
    };
    const reset = () => { cur = drawCard(); streak = 0; msg = 'Higher or Lower?'; sh.setStat1(0); render(); };
    sh.onRestart = reset;
    reset();
  });

  // 56. EMERALD SOLITAIRE (KLONDIKE-STYLE STACK BUILDER)
  A.register('solitaire_klondike', () => {
    const sh = A.createShell({ id: 'solitaire_klondike', title: 'Emerald Solitaire', genre: 'CARD CLASSIC', stat1Label: 'FOUNDATION', stat3Label: 'MOVES', hint: 'Click any card to auto-move to Foundation (A→K) or click another pile to stack alternating colors!' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;padding:16px;border-radius:16px;background:#0a3b2c;border:2px solid rgba(56,232,255,0.28);min-width:650px;';
    dom.appendChild(wrap);
    const SUITS = ['♠', '♥', '♣', '♦'], RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const isRed = (s) => s === '♥' || s === '♦';
    let stock, waste, found, cols, sel, moves;
    const cardBtn = (c, highlight) => {
      const b = document.createElement('button');
      b.style.cssText = `width:74px;height:96px;border-radius:9px;border:2px solid ${highlight ? '#ffd166' : 'rgba(0,0,0,0.28)'};background:${c.up ? '#fff' : '#1e3a8a'};color:${c.up ? (isRed(c.s) ? '#dc2626' : '#0f172a') : '#93c5fd'};font-weight:900;font-size:1.1rem;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;padding:6px;`;
      b.textContent = c.up ? `${RN[c.v]}${c.s}` : '✦';
      return b;
    };
    const tryFoundation = (card, removeFn) => {
      const fi = SUITS.indexOf(card.s);
      if (found[fi].length + 1 === card.v) {
        found[fi].push(card); removeFn(); moves++; sfx.coin();
        const total = found.reduce((a, f) => a + f.length, 0);
        sh.updateScore(total); sh.setStat3(moves);
        if (total === 52) { sfx.win(); sh.showOverlay('SOLITAIRE WON!', `All 52 cards stacked in ${moves} moves!`, '▶ Deal Again', reset); }
        return true;
      }
      return false;
    };
    const draw = () => {
      wrap.innerHTML = '';
      const topRow = document.createElement('div'); topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
      const left = document.createElement('div'); left.className = 'dom-row';
      const stBtn = document.createElement('button');
      stBtn.style.cssText = 'width:74px;height:96px;border-radius:9px;border:2px solid #38e8ff;background:#1e3a8a;color:#fff;font-weight:800;cursor:pointer;';
      stBtn.textContent = stock.length ? `DECK (${stock.length})` : '↻';
      stBtn.onclick = () => {
        if (stock.length) { const c = stock.pop(); c.up = true; waste.push(c); }
        else { while (waste.length) { const c = waste.pop(); c.up = false; stock.push(c); } }
        sel = null; sfx.click(); draw();
      };
      left.appendChild(stBtn);
      if (waste.length) {
        const topW = waste[waste.length - 1];
        const wb = cardBtn(topW, sel && sel.src === 'waste');
        wb.onclick = () => {
          if (tryFoundation(topW, () => waste.pop())) { sel = null; draw(); return; }
          sel = sel && sel.src === 'waste' ? null : { src: 'waste' }; draw();
        };
        left.appendChild(wb);
      }
      const right = document.createElement('div'); right.className = 'dom-row';
      found.forEach((f, i) => {
        const d = document.createElement('div');
        d.style.cssText = 'width:74px;height:96px;border-radius:9px;border:2px dashed rgba(255,255,255,0.28);display:grid;place-items:center;font-weight:900;background:rgba(0,0,0,0.2);color:#ffd166;';
        d.textContent = f.length ? `${RN[f[f.length - 1].v]}${SUITS[i]}` : SUITS[i];
        right.appendChild(d);
      });
      topRow.append(left, right);
      const tab = document.createElement('div'); tab.style.cssText = 'display:grid;grid-template-columns:repeat(7,76px);gap:10px;align-items:start;min-height:280px;';
      cols.forEach((col, ci) => {
        const pile = document.createElement('div'); pile.style.cssText = 'display:flex;flex-direction:column;';
        if (!col.length) {
          const empty = document.createElement('button');
          empty.style.cssText = 'width:74px;height:96px;border-radius:9px;border:2px dashed rgba(255,255,255,0.18);background:transparent;color:rgba(255,255,255,0.25);cursor:pointer;';
          empty.textContent = 'K';
          empty.onclick = () => {
            if (!sel) return;
            const moving = sel.src === 'waste' ? [waste[waste.length - 1]] : cols[sel.ci].slice(sel.idx);
            if (moving[0].v === 13) {
              if (sel.src === 'waste') waste.pop(); else { cols[sel.ci].splice(sel.idx); if (cols[sel.ci].length) cols[sel.ci][cols[sel.ci].length - 1].up = true; }
              col.push(...moving); moves++; sh.setStat3(moves); sel = null; sfx.pop(520); draw();
            }
          };
          pile.appendChild(empty);
        } else {
          col.forEach((c, idx) => {
            const cb = cardBtn(c, sel && sel.src === 'col' && sel.ci === ci && sel.idx === idx);
            if (idx > 0) cb.style.marginTop = '-68px';
            cb.onclick = () => {
              if (!c.up) return;
              if (sel) {
                const moving = sel.src === 'waste' ? [waste[waste.length - 1]] : cols[sel.ci].slice(sel.idx);
                const topDest = col[col.length - 1];
                if (isRed(moving[0].s) !== isRed(topDest.s) && moving[0].v + 1 === topDest.v) {
                  if (sel.src === 'waste') waste.pop(); else { cols[sel.ci].splice(sel.idx); if (cols[sel.ci].length) cols[sel.ci][cols[sel.ci].length - 1].up = true; }
                  col.push(...moving); moves++; sh.setStat3(moves); sel = null; sfx.pop(560); draw(); return;
                }
              }
              if (idx === col.length - 1 && tryFoundation(c, () => { col.pop(); if (col.length) col[col.length - 1].up = true; })) { sel = null; draw(); return; }
              sel = { src: 'col', ci, idx }; sfx.click(); draw();
            };
            pile.appendChild(cb);
          });
        }
        tab.appendChild(pile);
      });
      wrap.append(topRow, tab);
    };
    const reset = () => {
      const deck = []; SUITS.forEach(s => { for (let v = 1; v <= 13; v++) deck.push({ s, v, up: false }); });
      deck.sort(() => Math.random() - 0.5);
      cols = Array.from({ length: 7 }, (_, i) => { const a = []; for (let j = 0; j <= i; j++) { const c = deck.pop(); if (j === i) c.up = true; a.push(c); } return a; });
      stock = deck; waste = []; found = [[], [], [], []]; sel = null; moves = 0;
      sh.setStat1(0); sh.setStat3(0); sh.hideOverlay(); draw();
    };
    sh.onRestart = reset;
    reset();
  });

  // 57. PEBBLE MANCALA
  A.register('mancala_stones', () => {
    const sh = A.createShell({ id: 'mancala_stones', title: 'Pebble Mancala', genre: 'CLASSIC BOARD', stat1Label: 'YOUR STORE', stat3Label: 'AI STORE', hint: 'Click any bottom pit (0–5) to sow pebbles counter-clockwise • Land in your store for a free turn!' });
    const dom = sh.makeDomStage();
    const boardEl = document.createElement('div');
    boardEl.style.cssText = 'display:grid;grid-template-columns:86px repeat(6,74px) 86px;grid-template-rows:84px 84px;gap:10px;padding:18px;background:#4a2e1b;border-radius:24px;border:3px solid #9c6644;box-shadow:0 20px 45px rgba(0,0,0,0.5);';
    dom.appendChild(boardEl);
    let pits, over; // 0..5 player, 6 player store, 7..12 ai, 13 ai store
    const sow = (idx, isPlayer) => {
      let stones = pits[idx]; pits[idx] = 0; let cur = idx;
      while (stones > 0) {
        cur = (cur + 1) % 14;
        if (isPlayer && cur === 13) continue;
        if (!isPlayer && cur === 6) continue;
        pits[cur]++; stones--;
      }
      // Capture opposite if landing in empty own pit
      if (isPlayer && cur < 6 && pits[cur] === 1 && pits[12 - cur] > 0) { pits[6] += pits[12 - cur] + 1; pits[cur] = 0; pits[12 - cur] = 0; sfx.coin(); }
      if (!isPlayer && cur >= 7 && cur <= 12 && pits[cur] === 1 && pits[12 - cur] > 0) { pits[13] += pits[12 - cur] + 1; pits[cur] = 0; pits[12 - cur] = 0; }
      return (isPlayer && cur === 6) || (!isPlayer && cur === 13);
    };
    const checkEnd = () => {
      const pSum = pits.slice(0, 6).reduce((a, b) => a + b, 0), aSum = pits.slice(7, 13).reduce((a, b) => a + b, 0);
      if (pSum === 0 || aSum === 0) {
        pits[6] += pSum; pits[13] += aSum;
        for (let i = 0; i < 6; i++) pits[i] = 0;
        for (let i = 7; i < 13; i++) pits[i] = 0;
        over = true; draw(); sh.updateScore(pits[6]);
        if (pits[6] >= pits[13]) { sfx.win(); sh.showOverlay('MANCALA VICTORY!', `You ${pits[6]} – ${pits[13]} AI`, '▶ Play Again', reset); }
        else { sfx.lose(); sh.showOverlay('AI WINS', `You ${pits[6]} – ${pits[13]} AI`, '▶ Rematch', reset); }
        return true;
      }
      return false;
    };
    const aiTurn = () => {
      const opts = [7,8,9,10,11,12].filter(i => pits[i] > 0);
      if (!opts.length) { checkEnd(); return; }
      const free = opts.find(i => (i + pits[i]) % 14 === 13);
      const extra = sow(free ?? pick(opts), false); sfx.pop(400); draw();
      if (!checkEnd() && extra) setTimeout(aiTurn, 420);
    };
    const draw = () => {
      boardEl.innerHTML = '';
      sh.setStat1(pits[6]); sh.setStat3(pits[13]);
      const mkStore = (val, col) => {
        const d = document.createElement('div');
        d.style.cssText = `grid-row:1 / span 2;border-radius:18px;background:#2b1a0e;border:2px solid ${col};display:grid;place-items:center;font-size:1.7rem;font-weight:900;color:${col};`;
        d.textContent = val; return d;
      };
      boardEl.appendChild(mkStore(pits[13], '#ff5d7a'));
      // Top row AI (12 down to 7)
      for (let i = 12; i >= 7; i--) {
        const d = document.createElement('div');
        d.style.cssText = 'border-radius:50%;background:#2b1a0e;border:2px solid rgba(255,93,122,0.45);display:grid;place-items:center;font-size:1.3rem;font-weight:900;color:#ffb3c1;';
        d.textContent = pits[i]; boardEl.appendChild(d);
      }
      boardEl.appendChild(mkStore(pits[6], '#38e8ff'));
      // Bottom row Player (0..5)
      for (let i = 0; i < 6; i++) {
        const b = document.createElement('button');
        b.style.cssText = `border-radius:50%;background:#2b1a0e;border:2px solid ${pits[i] ? '#38e8ff' : 'rgba(255,255,255,0.12)'};display:grid;place-items:center;font-size:1.3rem;font-weight:900;color:#7df9ff;cursor:${pits[i] ? 'pointer' : 'default'};`;
        b.textContent = pits[i];
        b.onclick = () => {
          if (over || pits[i] === 0) return;
          const extra = sow(i, true); sfx.pop(580); draw();
          if (!checkEnd() && !extra) setTimeout(aiTurn, 420);
        };
        boardEl.appendChild(b);
      }
    };
    const reset = () => { pits = [4,4,4,4,4,4,0, 4,4,4,4,4,4,0]; over = false; sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 58. TORCH NIM
  A.register('nim_sticks', () => {
    const sh = A.createShell({ id: 'nim_sticks', title: 'Torch Nim', genre: 'MATH STRATEGY', stat1Label: 'WINS', stat3Label: 'LEFT', hint: 'Take 1, 2, or 3 torches from any single row • Take the LAST torch to win!' });
    const dom = sh.makeDomStage();
    const wrap = document.createElement('div'); wrap.className = 'dom-panel'; wrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:420px;';
    dom.appendChild(wrap);
    let rows, wins = sh.store.getBest('nim_sticks', 0), over;
    const draw = () => {
      wrap.innerHTML = '';
      sh.setStat3(rows.reduce((a, b) => a + b, 0));
      rows.forEach((cnt, ri) => {
        const line = document.createElement('div'); line.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;background:#101729;border-radius:12px;';
        const torches = document.createElement('div'); torches.style.fontSize = '1.5rem'; torches.textContent = cnt ? '🔥'.repeat(cnt) : '—';
        const btns = document.createElement('div'); btns.className = 'dom-row';
        [1, 2, 3].forEach(take => {
          const b = document.createElement('button'); b.className = 'dom-btn'; b.textContent = `-${take}`; b.disabled = cnt < take || over;
          b.onclick = () => {
            rows[ri] -= take; sfx.pop(560); draw();
            if (rows.every(v => v === 0)) { over = true; wins++; sh.updateScore(wins); sfx.win(); sh.showOverlay('VICTORY!', 'You claimed the final torch!', '▶ Play Again', reset); return; }
            setTimeout(() => {
              const nonZero = rows.map((v, i) => v > 0 ? i : -1).filter(i => i >= 0);
              const i = pick(nonZero), t = randInt(1, Math.min(3, rows[i]));
              rows[i] -= t; sfx.pop(380); draw();
              if (rows.every(v => v === 0)) { over = true; sfx.lose(); sh.showOverlay('AI WINS', 'The AI took the final torch!', '▶ Rematch', reset); }
            }, 340);
          };
          btns.appendChild(b);
        });
        line.append(torches, btns); wrap.appendChild(line);
      });
    };
    const reset = () => { rows = [3, 5, 7]; over = false; sh.setStat1(wins); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });

  // 59. FIVE IN A ROW (GOMOKU 13x13)
  A.register('gomoku_five', () => {
    const sh = A.createShell({ id: 'gomoku_five', title: 'Five In A Row', genre: 'STRATEGY BOARD', stat1Label: 'WINS', stat3Label: 'MOVES', hint: 'Click any intersection to place a stone • Connect 5 in a row before AI!' });
    const { canvas, ctx, w, h } = sh.makeCanvas(560, 560);
    const N = 13, PAD = 34, STEP = (w - PAD * 2) / (N - 1);
    let b, moves, wins = sh.store.getBest('gomoku_five', 0), over;
    const hasFive = (p) => {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (b[r][c] === p) {
        for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
          let ok = true;
          for (let k = 1; k < 5; k++) { const nr = r + dr * k, nc = c + dc * k; if (nr < 0 || nr >= N || nc < 0 || nc >= N || b[nr][nc] !== p) ok = false; }
          if (ok) return true;
        }
      }
      return false;
    };
    const scoreCell = (r, c, p) => {
      let best = 0;
      for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
        let len = 1;
        for (const s of [-1, 1]) { let nr = r + dr * s, nc = c + dc * s; while (nr >= 0 && nr < N && nc >= 0 && nc < N && b[nr][nc] === p) { len++; nr += dr * s; nc += dc * s; } }
        best = Math.max(best, len);
      }
      return best;
    };
    const aiPlay = () => {
      let best = { r: 6, c: 6, sc: -1 };
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (b[r][c] === 0) {
        const sc = Math.max(scoreCell(r, c, 2) * 1.15, scoreCell(r, c, 1)) * 10 - Math.hypot(r - 6, c - 6) * 0.2 + Math.random() * 0.3;
        if (sc > best.sc) best = { r, c, sc };
      }
      b[best.r][best.c] = 2; sfx.pop(420); draw();
      if (hasFive(2)) { over = true; sfx.lose(); sh.showOverlay('AI CONNECTED 5', 'Try building double threats!', '▶ Rematch', reset); }
    };
    const draw = () => {
      ctx.fillStyle = '#c89b5b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3b2611'; ctx.lineWidth = 1.4;
      for (let i = 0; i < N; i++) {
        ctx.beginPath(); ctx.moveTo(PAD, PAD + i * STEP); ctx.lineTo(w - PAD, PAD + i * STEP); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(PAD + i * STEP, PAD); ctx.lineTo(PAD + i * STEP, h - PAD); ctx.stroke();
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (b[r][c]) {
        ctx.fillStyle = b[r][c] === 1 ? '#0f172a' : '#f8fafc';
        ctx.beginPath(); ctx.arc(PAD + c * STEP, PAD + r * STEP, STEP * 0.42, 0, Math.PI * 2); ctx.fill();
      }
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (over) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * w, y = ((e.clientY - rect.top) / rect.height) * h;
      const c = Math.round((x - PAD) / STEP), r = Math.round((y - PAD) / STEP);
      if (r < 0 || r >= N || c < 0 || c >= N || b[r][c]) return;
      b[r][c] = 1; moves++; sh.setStat3(moves); sfx.pop(580); draw();
      if (hasFive(1)) { over = true; wins++; sh.updateScore(wins); sfx.win(); sh.showOverlay('FIVE IN A ROW!', `Victory in ${moves} moves!`, '▶ Play Again', reset); return; }
      setTimeout(aiPlay, 220);
    });
    const reset = () => { b = Array.from({ length: N }, () => Array(N).fill(0)); moves = 0; over = false; sh.setStat1(wins); sh.setStat3(0); sh.hideOverlay(); draw(); };
    sh.onRestart = reset;
    reset();
  });
})();
