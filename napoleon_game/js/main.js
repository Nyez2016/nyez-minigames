/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR (1769–1821)
   Main Game Loop, Renderer, Birth-to-Death Campaign Flow & HUD Controller
   ============================================================================ */

(function () {
  const canvas = document.getElementById("gameCanvas");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const minimapCtx = minimapCanvas.getContext("2d");

  // Three.js Renderer configured for Red Dead Redemption 2 filmic look
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.08, 600);
  scene.add(camera); // Required so the First-Person 3D Arms & Weapon Viewmodel attached to camera renders!

  // Game State
  let gameState = "TITLE"; // TITLE | INTRO | PLAYING | CUTSCENE | PAUSED | RESULT | EPILOGUE
  let currentChapterIdx = 0;
  let completedChapters = new Set();
  let quoteTimeout = null;
  let hitMarkerTimeout = null;
  let elapsed = 0;
  let lastTime = performance.now();

  // Real-Time 3D Post-Chapter Movie Cutscene Director State
  let cutscene = {
    active: false,
    sceneData: null,
    beatIdx: 0,
    beatTime: 0,
    totalTime: 0,
    totalDur: 1,
    onDone: null
  };

  try {
    const saved = JSON.parse(localStorage.getItem("napoleon_completed_v1") || "[]");
    saved.forEach(idx => completedChapters.add(idx));
  } catch (e) {}

  function saveProgress() {
    try {
      localStorage.setItem("napoleon_completed_v1", JSON.stringify(Array.from(completedChapters)));
    } catch (e) {}
  }

  // DOM References
  const el = {
    titleScreen: document.getElementById("titleScreen"),
    chapterIntroScreen: document.getElementById("chapterIntroScreen"),
    resultModal: document.getElementById("resultModal"),
    epilogueScreen: document.getElementById("epilogueScreen"),
    timelineModal: document.getElementById("timelineModal"),
    codexModal: document.getElementById("codexModal"),
    pauseModal: document.getElementById("pauseModal"),
    hudLayer: document.getElementById("hudLayer"),
    crosshair: document.getElementById("crosshair"),
    hitMarker: document.getElementById("hitMarker"),
    focusOverlay: document.getElementById("focusOverlay"),
    damageOverlay: document.getElementById("damageOverlay"),
    letterboxTop: document.getElementById("letterboxTop"),
    letterboxBottom: document.getElementById("letterboxBottom"),
    cutsceneOverlay: document.getElementById("cutsceneOverlay"),
    cutsceneTitle: document.getElementById("cutsceneTitle"),
    cutsceneSpeaker: document.getElementById("cutsceneSpeaker"),
    cutsceneText: document.getElementById("cutsceneText"),
    cutsceneProgressFill: document.getElementById("cutsceneProgressFill"),
    quoteBanner: document.getElementById("quoteBanner"),
    quoteBannerTag: document.getElementById("quoteBannerTag"),
    quoteBannerText: document.getElementById("quoteBannerText"),
    quoteBannerSource: document.getElementById("quoteBannerSource"),
    toastFeed: document.getElementById("toastFeed"),
    interactPrompt: document.getElementById("interactPrompt"),
    ringHealth: document.getElementById("ringHealth"),
    ringStamina: document.getElementById("ringStamina"),
    ringFocus: document.getElementById("ringFocus"),
    hudChapterRoman: document.getElementById("hudChapterRoman"),
    hudYear: document.getElementById("hudYear"),
    hudLocation: document.getElementById("hudLocation"),
    hudObjective: document.getElementById("hudObjective"),
    hudCounter: document.getElementById("hudCounter"),
    hudHint: document.getElementById("hudHint"),
    slot1: document.getElementById("slot1"),
    slot2: document.getElementById("slot2"),
    slot3: document.getElementById("slot3"),
    slot4: document.getElementById("slot4"),
    slotHorse: document.getElementById("slotHorse"),
    slotFocus: document.getElementById("slotFocus"),
    slot2Label: document.getElementById("slot2Label"),
    slot3Label: document.getElementById("slot3Label"),
    slot4Label: document.getElementById("slot4Label"),
    slotHorseLabel: document.getElementById("slotHorseLabel"),
    ordersBar: document.getElementById("ordersBar"),
    compassTrack: document.getElementById("compassTrack"),
    hudSquadStatus: document.getElementById("hudSquadStatus"),
    comboBadge: document.getElementById("comboBadge"),
    killFeed: document.getElementById("killFeed")
  };

  // Initialize World, Combat & Full 3D Animated Movie Cutscene Director!
  NapoleonWorld.init(scene, renderer);
  NapoleonCutscene.init(scene, camera);
  NapoleonCombat.init(scene, camera, {
    onToast: showToast,
    onQuote: showQuoteBanner,
    onWeaponChange: updateWeaponSlots,
    onFocusChange: (active) => {
      el.focusOverlay.classList.toggle("active", active);
      el.slotFocus.classList.toggle("active", active);
    },
    onCameraChange: (mode, label) => {
      const btn = document.getElementById("btnCamMode");
      if (btn) btn.textContent = mode === 0 ? "👁️ 1st Person [C]" : (mode === 1 ? "🎥 3rd Person [C]" : "🗺️ Tactical [C]");
    },
    onOrderChange: updateOrderPills,
    onHitMarker: (heavy) => {
      el.hitMarker.style.color = heavy ? "#ff4c3b" : "#ffdf73";
      el.hitMarker.classList.add("show");
      clearTimeout(hitMarkerTimeout);
      hitMarkerTimeout = setTimeout(() => el.hitMarker.classList.remove("show"), 150);
    },
    onDamageFlash: () => {
      el.damageOverlay.classList.add("flash");
      setTimeout(() => el.damageOverlay.classList.remove("flash"), 210);
    },
    onInteractPrompt: (text) => {
      if (text) {
        el.interactPrompt.textContent = text;
        el.interactPrompt.classList.remove("hidden");
      } else {
        el.interactPrompt.classList.add("hidden");
      }
    },
    onKillFeed: (msg) => {
      if (!el.killFeed) return;
      const item = document.createElement("div");
      item.className = "kill-entry";
      item.textContent = msg;
      el.killFeed.appendChild(item);
      while (el.killFeed.children.length > 4) el.killFeed.removeChild(el.killFeed.firstChild);
      setTimeout(() => { if (item.parentNode) item.parentNode.removeChild(item); }, 4200);
    },
    onDamagePopup: (worldPos, label, isCrit) => {
      const container = document.getElementById("damagePopups");
      if (!container) return;
      const proj = worldPos.clone().project(camera);
      if (proj.z > 1) return;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const div = document.createElement("div");
      div.className = "dmg-pop" + (isCrit ? " crit" : "");
      div.textContent = label;
      div.style.left = sx + "px";
      div.style.top = sy + "px";
      container.appendChild(div);
      setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 860);
    },
    onChapterComplete: handleChapterComplete,
    onPlayerDefeated: handlePlayerDefeated
  });

  // Load Austerlitz Frozen Pond sunrise backdrop on Title Screen for GTA-6 cinematic first impression!
  function loadTitleBackdrop() {
    const ch = NAPOLEON_DATA.CHAPTERS[7]; // Austerlitz Frozen Pond sunrise!
    NapoleonWorld.loadChapter(ch);
    NapoleonCombat.spawnChapterEntities(ch);
    const q = NAPOLEON_DATA.QUOTES[Math.floor(Math.random() * NAPOLEON_DATA.QUOTES.length)];
    document.getElementById("titleQuoteText").textContent = `"${q.text}"`;
    document.getElementById("titleQuoteMeta").textContent = `— ${q.source} (${q.tag})`;
  }

  function setLetterbox(open) {
    el.letterboxTop.classList.toggle("open", open);
    el.letterboxBottom.classList.toggle("open", open);
  }

  function showToast(msg) {
    const div = document.createElement("div");
    div.className = "toast-item";
    div.textContent = msg;
    el.toastFeed.appendChild(div);
    while (el.toastFeed.children.length > 3) {
      el.toastFeed.removeChild(el.toastFeed.firstChild);
    }
    setTimeout(() => {
      if (div.parentNode) div.parentNode.removeChild(div);
    }, 3200);
  }

  function showQuoteBanner(quoteObj) {
    if (!quoteObj) return;
    el.quoteBannerTag.textContent = quoteObj.tag || "NAPOLEON BONAPARTE";
    el.quoteBannerText.textContent = `"${quoteObj.text}"`;
    el.quoteBannerSource.textContent = `— ${quoteObj.source || "Napoleon"}`;
    el.quoteBanner.classList.remove("hidden");
    NapoleonAudio.playQuoteSting();
    clearTimeout(quoteTimeout);
    quoteTimeout = setTimeout(() => {
      el.quoteBanner.classList.add("hidden");
    }, 5800);
  }

  function hideAllScreens() {
    el.titleScreen.classList.add("hidden");
    el.chapterIntroScreen.classList.add("hidden");
    el.resultModal.classList.add("hidden");
    el.epilogueScreen.classList.add("hidden");
    el.timelineModal.classList.add("hidden");
    el.codexModal.classList.add("hidden");
    el.pauseModal.classList.add("hidden");
    el.cutsceneOverlay.classList.add("hidden");
  }

  function openChapterIntro(idx) {
    currentChapterIdx = idx;
    const ch = NAPOLEON_DATA.CHAPTERS[idx];
    ch._midShown = false;

    NapoleonAudio.init();
    NapoleonAudio.setMusicTheme(ch.musicTheme);
    NapoleonAudio.setWeatherAmbience(ch.weather, ch.biome);

    // Pre-build 3D world behind the cinematic card
    NapoleonWorld.loadChapter(ch);
    NapoleonCombat.spawnChapterEntities(ch);

    hideAllScreens();
    el.hudLayer.classList.add("hidden");
    el.crosshair.classList.add("hidden");
    setLetterbox(true);
    exitPointerLock();

    document.getElementById("introRoman").textContent = ch.isMovieScene
      ? `CHAPTER ${ch.roman}  •  🎬 ${ch.movieLabel || "MOVIE SCENE"}`
      : `CHAPTER ${ch.roman}`;
    document.getElementById("introTitle").textContent = ch.title;
    document.getElementById("introMeta").textContent = `${ch.year} • ${ch.location} • ${ch.age}`;
    document.getElementById("introBrief").textContent = ch.briefing;

    // Toggle atmospheric rain-lens & golden sun-haze overlays for GTA-6 realism!
    document.getElementById("wetLensOverlay").classList.toggle("active", !!ch.isWet);
    document.getElementById("sunBloomOverlay").classList.toggle("active", !ch.isWet);

    const q = NAPOLEON_DATA.getQuoteById(ch.introQuoteId);
    document.getElementById("introQuote").textContent = `"${q.text}"`;
    document.getElementById("introQuoteMeta").textContent = `— ${q.source} (${q.tag})`;

    el.chapterIntroScreen.classList.remove("hidden");
    gameState = "INTRO";
  }

  function startPlayingChapter() {
    const ch = NAPOLEON_DATA.CHAPTERS[currentChapterIdx];
    hideAllScreens();
    setLetterbox(false);
    el.hudLayer.classList.remove("hidden");
    el.crosshair.classList.toggle("hidden", ch.biome === "st_helena");

    el.hudChapterRoman.textContent = `CHAPTER ${ch.roman}`;
    el.hudYear.textContent = ch.year;
    el.hudLocation.textContent = ch.location;
    el.hudObjective.textContent = ch.objectiveTitle;
    el.hudHint.textContent = ch.hint;

    // Configure weapon hotbar locks
    el.slot2.classList.toggle("locked", !ch.hasPistol);
    el.slot3.classList.toggle("locked", !ch.hasArtillery);
    el.slotHorse.classList.toggle("locked", !ch.hasHorse);
    el.ordersBar.classList.toggle("hidden", ch.alliesCount === 0);

    updateWeaponSlots(ch.biome === "st_helena" ? 0 : 1);
    updateOrderPills("FOLLOW");

    gameState = "PLAYING";
    showQuoteBanner(NAPOLEON_DATA.getQuoteById(ch.introQuoteId));
  }

  function playPostChapterCutscene(chapterIdx, onDone) {
    hideAllScreens();
    exitPointerLock();
    NapoleonAudio.setSlowMoAudio(false);
    el.focusOverlay.classList.remove("active");
    el.hudLayer.classList.add("hidden");
    el.crosshair.classList.add("hidden");
    el.quoteBanner.classList.add("hidden");
    el.interactPrompt.classList.add("hidden");
    setLetterbox(true);
    gameState = "CUTSCENE";

    NapoleonCutscene.start(chapterIdx, () => {
      if (onDone) onDone();
    });
  }

  function finishPostChapterCutscene() {
    if (gameState !== "CUTSCENE") return;
    NapoleonCutscene.stop();
  }

  function showChapterResultOrEpilogue() {
    if (currentChapterIdx >= NAPOLEON_DATA.CHAPTERS.length - 1) {
      gameState = "EPILOGUE";
      el.hudLayer.classList.add("hidden");
      el.crosshair.classList.add("hidden");
      setLetterbox(true);
      const st = NapoleonCombat.getStats();
      document.getElementById("epilogueStats").innerHTML = `
        <div class="ep-stat"><div class="ep-stat-val">${st.kills}</div><div class="ep-stat-lbl">Foes Defeated</div></div>
        <div class="ep-stat"><div class="ep-stat-val">${st.parries}</div><div class="ep-stat-lbl">Perfect Parries</div></div>
        <div class="ep-stat"><div class="ep-stat-val">${st.artilleryCalls}</div><div class="ep-stat-lbl">Artillery Calls</div></div>
      `;
      el.epilogueScreen.classList.remove("hidden");
      return;
    }

    const ch = NAPOLEON_DATA.CHAPTERS[currentChapterIdx];
    const nextCh = NAPOLEON_DATA.CHAPTERS[currentChapterIdx + 1];
    gameState = "RESULT";
    setLetterbox(true);
    document.getElementById("resultTag").textContent = `CHAPTER ${ch.roman} COMPLETE`;
    document.getElementById("resultTitle").textContent = ch.title;
    document.getElementById("resultSubtitle").textContent =
      `Next in Napoleon's Life: Chapter ${nextCh.roman} — ${nextCh.title} (${nextCh.year}, ${nextCh.location})`;
    document.getElementById("btnNextChapter").classList.remove("hidden");
    document.getElementById("btnRewatchScene").classList.remove("hidden");
    el.resultModal.classList.remove("hidden");
  }

  function handleChapterComplete() {
    if (gameState !== "PLAYING") return;
    completedChapters.add(currentChapterIdx);
    saveProgress();
    // Play the real-time 3D movie scene right after finishing the chapter, then flow seamlessly into the next chapter!
    playPostChapterCutscene(currentChapterIdx, () => {
      if (currentChapterIdx >= NAPOLEON_DATA.CHAPTERS.length - 1) {
        showChapterResultOrEpilogue();
      } else {
        openChapterIntro(currentChapterIdx + 1);
        startPlayingChapter();
      }
    });
  }

  function handlePlayerDefeated() {
    if (gameState !== "PLAYING") return;
    exitPointerLock();
    NapoleonAudio.setSlowMoAudio(false);
    el.focusOverlay.classList.remove("active");
    gameState = "RESULT";
    setLetterbox(true);
    document.getElementById("resultTag").textContent = "FALLEN IN BATTLE";
    document.getElementById("resultTitle").textContent = "There Is Nothing We Can Do...";
    document.getElementById("resultSubtitle").textContent = "History demands perseverance. Rise again, General!";
    document.getElementById("btnNextChapter").classList.add("hidden");
    document.getElementById("btnRewatchScene").classList.add("hidden");
    el.resultModal.classList.remove("hidden");
  }

  function updateWeaponSlots(activeSlot) {
    [el.slot1, el.slot2, el.slot3, el.slot4].forEach((s, idx) => {
      if (s) s.classList.toggle("active", idx + 1 === activeSlot);
    });
  }

  function updateOrderPills(ord) {
    document.getElementById("ordFollow").classList.toggle("active", ord === "FOLLOW");
    document.getElementById("ordSquare").classList.toggle("active", ord === "SQUARE");
    document.getElementById("ordCharge").classList.toggle("active", ord === "CHARGE");
  }

  let timelineFilter = "all";
  function renderTimelineGrid() {
    const grid = document.getElementById("timelineGrid");
    grid.innerHTML = "";
    NAPOLEON_DATA.CHAPTERS.forEach((ch, idx) => {
      if (timelineFilter === "movie" && !ch.isMovieScene) return;
      const done = completedChapters.has(idx);
      const card = document.createElement("button");
      card.className = "chapter-card" + (done ? " completed" : "") + (ch.isMovieScene ? " movie-scene" : "");
      card.innerHTML = `
        <div class="cc-top">
          <span>CHAPTER ${ch.roman} ${ch.isMovieScene ? '<em class="movie-pill">🎬 FILM</em>' : ""}</span>
          <span>${ch.year} ${done ? "✓" : ""}</span>
        </div>
        <div class="cc-title">${ch.title}</div>
        <div class="cc-loc">${ch.location} • ${ch.age}</div>
      `;
      card.addEventListener("click", () => openChapterIntro(idx));
      grid.appendChild(card);
    });
  }

  function renderCodex(filter) {
    const list = document.getElementById("codexList");
    list.innerHTML = "";
    const items = NAPOLEON_DATA.QUOTES.filter(q => filter === "all" || q.category === filter);
    items.forEach(q => {
      const div = document.createElement("div");
      div.className = "codex-item " + q.category;
      div.innerHTML = `
        <p>"${q.text}"</p>
        <div class="meta">— ${q.source} • ${q.tag}</div>
      `;
      list.appendChild(div);
    });
  }

  function exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  // ==================== HUD & MINIMAP UPDATE ====================
  const RING_CIRC = 113.1;
  function updateHUD() {
    const p = NapoleonCombat.getPlayer();
    const ch = NAPOLEON_DATA.CHAPTERS[currentChapterIdx];
    if (!p || !ch) return;

    // RDR2 Core Rings
    el.ringHealth.style.strokeDashoffset = RING_CIRC * (1 - p.hp / p.maxHp);
    el.ringStamina.style.strokeDashoffset = RING_CIRC * (1 - p.stamina / p.maxStamina);
    el.ringFocus.style.strokeDashoffset = RING_CIRC * (1 - p.focus / p.maxFocus);

    // Cooldown labels
    el.slot2Label.textContent = p.reloadTimer > 0 ? `Reload ${p.reloadTimer.toFixed(1)}s` : "Pistol";
    el.slot3Label.textContent = p.artilleryCd > 0 ? `CD ${p.artilleryCd.toFixed(0)}s` : "Artillery";
    if (el.slot4Label) el.slot4Label.textContent = p.warhornCd > 0 ? `CD ${p.warhornCd.toFixed(0)}s` : "Warhorn";
    el.slotHorseLabel.textContent = p.mounted ? "Mounted" : "Marengo";
    el.slotHorse.classList.toggle("active", p.mounted);

    // Live Top-Center Compass Tracking
    if (el.compassTrack) {
      let norm = ((NapoleonCombat.getCamYaw() % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (norm > Math.PI) norm -= Math.PI * 2;
      el.compassTrack.style.transform = `translateX(${(norm / Math.PI) * 185}px)`;
    }

    // Live Squad Status & Imperial Combo Streak Badge
    const alliesArr = NapoleonCombat.getAllies();
    const aliveAllies = alliesArr.filter(a => a.alive).length;
    if (el.hudSquadStatus) {
      el.hudSquadStatus.textContent = alliesArr.length > 0
        ? `Grande Armée Squad: ${aliveAllies} / ${alliesArr.length} • ${NapoleonCombat.getSquadOrder()}`
        : "Solo Chapter • Reflect in Peace";
    }
    if (el.comboBadge) {
      if (p.comboKills >= 2) {
        const rank = p.comboKills >= 5 ? "UNSTOPPABLE EMPEROR!" : (p.comboKills >= 3 ? "IMPERIAL FURY!" : "GLORY STREAK");
        el.comboBadge.textContent = `🔥 STREAK x${p.comboKills} — ${rank}`;
        el.comboBadge.classList.remove("hidden");
      } else {
        el.comboBadge.classList.add("hidden");
      }
    }

    // Objective progress counter
    const enemies = NapoleonCombat.getEnemies();
    if (ch.biome === "st_helena") {
      el.hudCounter.textContent = `Memories Relived: ${p.memoriesVisited.size} / ${NAPOLEON_DATA.MEMORIES_ST_HELENA.length}`;
    } else if (ch.biome === "paris_revolution" && !p.witnessed) {
      el.hudCounter.textContent = "Step 1: Approach the Scaffold & Witness History [E]";
    } else if (ch.biome === "coronation" && !p.crowned) {
      el.hudCounter.textContent = "Step 1: Walk to Joséphine & Claim the Imperial Crown [E]";
    } else if (ch.biome === "elba" && !p.rallied) {
      el.hudCounter.textContent = "Step 1: Approach the 5th Regiment Banner & Rally Them [E]";
    } else {
      const alive = enemies.filter(e => e.alive).length;
      el.hudCounter.textContent = `Enemies Remaining: ${alive} / ${enemies.length}`;
    }

    // Draw Live RDR2 Radar Minimap
    const w = minimapCanvas.width, h = minimapCanvas.height;
    const cx = w / 2, cy = h / 2;
    const scale = 1.45;
    minimapCtx.clearRect(0, 0, w, h);

    // Subtle map rings
    minimapCtx.strokeStyle = "rgba(217, 178, 95, 0.18)";
    minimapCtx.lineWidth = 1;
    minimapCtx.beginPath(); minimapCtx.arc(cx, cy, 34, 0, Math.PI * 2); minimapCtx.stroke();
    minimapCtx.beginPath(); minimapCtx.arc(cx, cy, 62, 0, Math.PI * 2); minimapCtx.stroke();

    // Beacons (gold pulsing dots)
    NapoleonWorld.getBeacons().forEach(b => {
      if (!b.visible) return;
      const dx = (b.position.x - p.pos.x) * scale;
      const dz = (b.position.z - p.pos.z) * scale;
      minimapCtx.fillStyle = "#ffd24c";
      minimapCtx.beginPath(); minimapCtx.arc(cx + dx, cy + dz, 4.5, 0, Math.PI * 2); minimapCtx.fill();
    });

    // Allies (blue dots)
    NapoleonCombat.getAllies().forEach(a => {
      if (!a.alive) return;
      const dx = (a.pos.x - p.pos.x) * scale;
      const dz = (a.pos.z - p.pos.z) * scale;
      if (Math.hypot(dx, dz) > 66) return;
      minimapCtx.fillStyle = "#5aaeff";
      minimapCtx.beginPath(); minimapCtx.arc(cx + dx, cy + dz, 2.8, 0, Math.PI * 2); minimapCtx.fill();
    });

    // Enemies (crimson dots)
    enemies.forEach(e => {
      if (!e.alive) return;
      const dx = (e.pos.x - p.pos.x) * scale;
      const dz = (e.pos.z - p.pos.z) * scale;
      if (Math.hypot(dx, dz) > 66) return;
      minimapCtx.fillStyle = "#e03131";
      minimapCtx.beginPath(); minimapCtx.arc(cx + dx, cy + dz, 3.2, 0, Math.PI * 2); minimapCtx.fill();
    });

    // Napoleon Center Arrow
    minimapCtx.save();
    minimapCtx.translate(cx, cy);
    minimapCtx.rotate(-p.yaw + Math.PI);
    minimapCtx.fillStyle = "#fff6e0";
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, -6);
    minimapCtx.lineTo(4.5, 5);
    minimapCtx.lineTo(-4.5, 5);
    minimapCtx.closePath();
    minimapCtx.fill();
    minimapCtx.restore();
  }

  // ==================== EVENT LISTENERS ====================

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  canvas.addEventListener("click", () => {
    if (gameState === "PLAYING") {
      NapoleonAudio.init();
      if (!document.pointerLockElement && canvas.requestPointerLock) {
        canvas.requestPointerLock();
      }
    }
  });

  document.addEventListener("pointerlockchange", () => {
    NapoleonCombat.setPointerLocked(document.pointerLockElement === canvas);
  });

  window.addEventListener("contextmenu", e => {
    if (gameState === "PLAYING") e.preventDefault();
  });

  window.addEventListener("mousedown", e => {
    if (gameState !== "PLAYING") return;
    if (e.target !== canvas) return;
    NapoleonAudio.init();
    NapoleonCombat.onMouseDown(e.button);
  });

  window.addEventListener("mouseup", e => {
    if (gameState !== "PLAYING") return;
    NapoleonCombat.onMouseUp(e.button);
  });

  window.addEventListener("mousemove", e => {
    if (gameState !== "PLAYING") return;
    NapoleonCombat.onMouseMove(e.movementX || 0, e.movementY || 0);
  });

  window.addEventListener("wheel", e => {
    if (gameState !== "PLAYING") return;
    NapoleonCombat.onWheel(e.deltaY);
  }, { passive: true });

  window.addEventListener("keydown", e => {
    if (e.code === "Escape") {
      if (gameState === "PLAYING") {
        openPause();
      } else if (gameState === "PAUSED") {
        resumeGame();
      }
      return;
    }
    if (gameState === "CUTSCENE" && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) {
      e.preventDefault();
      finishPostChapterCutscene();
      return;
    }
    if (gameState === "INTRO" && (e.code === "Space" || e.code === "Enter")) {
      e.preventDefault();
      startPlayingChapter();
      return;
    }
    if (gameState === "PLAYING") {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      NapoleonCombat.onKeyDown(e.code);
    }
  });

  window.addEventListener("keyup", e => {
    NapoleonCombat.onKeyUp(e.code);
  });

  // UI Button Wiring (Unified One-Play Mode!)
  document.getElementById("btnStartCampaign").addEventListener("click", () => {
    NapoleonAudio.init();
    openChapterIntro(0);
    startPlayingChapter();
  });
  document.getElementById("btnBeginChapter").addEventListener("click", startPlayingChapter);

  document.getElementById("btnNextChapter").addEventListener("click", () => {
    openChapterIntro(Math.min(currentChapterIdx + 1, NAPOLEON_DATA.CHAPTERS.length - 1));
  });
  document.getElementById("btnRewatchScene").addEventListener("click", () => {
    playPostChapterCutscene(currentChapterIdx, showChapterResultOrEpilogue);
  });
  document.getElementById("btnSkipCutscene").addEventListener("click", finishPostChapterCutscene);
  document.getElementById("btnRetryChapter").addEventListener("click", () => {
    openChapterIntro(currentChapterIdx);
  });
  document.getElementById("btnPlayAgain").addEventListener("click", () => openChapterIntro(0));

  function openTimeline() {
    exitPointerLock();
    renderTimelineGrid();
    el.timelineModal.classList.remove("hidden");
  }
  function openCodex() {
    exitPointerLock();
    renderCodex("all");
    document.querySelectorAll(".tab-btn").forEach((b, i) => b.classList.toggle("active", i === 0));
    el.codexModal.classList.remove("hidden");
  }
  function openPause() {
    exitPointerLock();
    if (gameState === "PLAYING") gameState = "PAUSED";
    el.pauseModal.classList.remove("hidden");
  }
  function resumeGame() {
    el.pauseModal.classList.add("hidden");
    if (gameState === "PAUSED") gameState = "PLAYING";
  }

  const btnOpenTimeline = document.getElementById("btnOpenTimeline");
  if (btnOpenTimeline) btnOpenTimeline.addEventListener("click", openTimeline);
  document.getElementById("btnTimelineHud").addEventListener("click", openTimeline);
  document.getElementById("btnResultTimeline").addEventListener("click", openTimeline);
  document.getElementById("btnEpilogueTimeline").addEventListener("click", openTimeline);
  document.getElementById("closeTimeline").addEventListener("click", () => el.timelineModal.classList.add("hidden"));

  const btnOpenCodex = document.getElementById("btnOpenCodex");
  if (btnOpenCodex) btnOpenCodex.addEventListener("click", openCodex);
  document.getElementById("btnCodexHud").addEventListener("click", openCodex);
  document.getElementById("closeCodex").addEventListener("click", () => el.codexModal.classList.add("hidden"));

  const btnOpenControls = document.getElementById("btnOpenControls");
  if (btnOpenControls) btnOpenControls.addEventListener("click", openPause);
  document.getElementById("btnPause").addEventListener("click", openPause);
  document.getElementById("closePause").addEventListener("click", resumeGame);
  document.getElementById("btnResumeGame").addEventListener("click", resumeGame);
  document.getElementById("btnWatchCurrentMovie").addEventListener("click", () => {
    NapoleonAudio.init();
    playPostChapterCutscene(currentChapterIdx, () => {
      startPlayingChapter();
    });
  });
  document.getElementById("btnReturnTitle").addEventListener("click", () => {
    hideAllScreens();
    el.hudLayer.classList.add("hidden");
    el.crosshair.classList.add("hidden");
    setLetterbox(false);
    el.titleScreen.classList.remove("hidden");
    gameState = "TITLE";
    NapoleonAudio.setMusicTheme("title");
    loadTitleBackdrop();
  });

  document.getElementById("btnCamMode").addEventListener("click", () => NapoleonCombat.toggleCameraMode());
  document.getElementById("btnBattleCry").addEventListener("click", () => NapoleonCombat.onKeyDown("KeyJ"));
  document.getElementById("btnMuteToggle").addEventListener("click", (e) => {
    NapoleonAudio.init();
    const m = NapoleonAudio.toggleMute();
    e.target.textContent = m ? "🔇" : "🔊";
  });
  document.getElementById("btnMusicToggle").addEventListener("click", (e) => {
    NapoleonAudio.init();
    const m = NapoleonAudio.toggleMusic();
    e.target.textContent = m ? "🎵✕" : "🎵";
  });

  // Hotbar Clicks
  el.slot1.addEventListener("click", () => NapoleonCombat.selectWeapon(1));
  el.slot2.addEventListener("click", () => NapoleonCombat.selectWeapon(2));
  el.slot3.addEventListener("click", () => NapoleonCombat.selectWeapon(3));
  if (el.slot4) el.slot4.addEventListener("click", () => NapoleonCombat.selectWeapon(4));
  el.slotHorse.addEventListener("click", () => NapoleonCombat.toggleMount());
  el.slotFocus.addEventListener("click", () => NapoleonCombat.toggleFocus());

  // Timeline Filter Tabs (All Life Chapters vs 2023 Movie Scenes)
  document.querySelectorAll(".tl-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tl-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      timelineFilter = btn.dataset.tlfilter;
      renderTimelineGrid();
    });
  });

  // Codex Filter Tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderCodex(btn.dataset.filter);
    });
  });

  // Graphics Quality Setting
  document.querySelectorAll(".qual-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".qual-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const q = btn.dataset.q;
      if (q === "smooth") {
        renderer.setPixelRatio(1);
        renderer.shadowMap.enabled = false;
      } else if (q === "high") {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.shadowMap.enabled = true;
      } else {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
      }
      showToast("Graphics Quality: " + q.toUpperCase());
    });
  });

  // ==================== MAIN ANIMATION LOOP ====================
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    if (gameState === "PLAYING") {
      NapoleonCombat.update(dt, elapsed);
      const p = NapoleonCombat.getPlayer();
      NapoleonWorld.update(dt, elapsed, p ? p.pos : null);
      updateHUD();
    } else if (gameState === "CUTSCENE") {
      NapoleonCutscene.update(dt, elapsed);
    } else {
      // Slow sweeping cinematic camera orbit on Title / Intro / Epilogue screens (ensure Napoleon is visible & FP arms hidden)
      NapoleonCombat.setMenuView();
      const p = NapoleonCombat.getPlayer();
      const focusPt = p ? p.pos.clone().add(new THREE.Vector3(0, 1.8, 0)) : new THREE.Vector3(0, 2, 0);
      const r = 13.5;
      camera.position.set(
        focusPt.x + Math.sin(elapsed * 0.16) * r,
        focusPt.y + 3.2 + Math.sin(elapsed * 0.25) * 0.6,
        focusPt.z + Math.cos(elapsed * 0.16) * r
      );
      camera.lookAt(focusPt);
      NapoleonWorld.update(dt, elapsed, focusPt);
    }

    renderer.render(scene, camera);
  }

  // Boot!
  loadTitleBackdrop();
  requestAnimationFrame(animate);
})();
