/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR
   Full 3D Animated Movie Cutscene Director (Flawless Edition)
   - Hides ALL gameplay entities, FPS arms & duplicate static props cleanly
   - Crisp cinema cross-fade shutter cuts + ground-clamped film cameras
   - Front-facing 3/4 hero close-ups with golden rim spotlight on 3D faces!
   - GC-safe Heroic Voice Acting that NEVER cuts off mid-sentence
   ============================================================================ */

window.NapoleonCutscene = (function () {
  let scene = null;
  let camera = null;
  let active = false;
  let voiceEnabled = true;
  let chapterIdx = 0;
  let script = null;
  let beatIdx = 0;
  let beatTime = 0;
  let beatSpeechDone = true;
  let beatPostSpeechDelay = 0;
  let beatSpeakingNow = false;
  let totalTime = 0;
  let totalDur = 1;
  let onCompleteCb = null;
  let snapNextFrame = true;
  let activeUtterance = null; // Prevent Chrome GC from dropping onend!
  let speakDelayTimer = null;
  let shakeTime = 0;
  let shakeAmp = 0;
  let pendingTimeouts = [];

  // Dedicated 3D Stage Group & Dramatic Rim Spotlight
  let stageGroup = null;
  let keyFaceLight = null;
  let actors = {};
  let firedVolleys = new Set();

  let dom = {};

  function init(threeScene, threeCam) {
    scene = threeScene;
    camera = threeCam;
    dom = {
      overlay: document.getElementById("cutsceneOverlay"),
      fade: document.getElementById("cutsceneFade"),
      title: document.getElementById("cutsceneTitle"),
      speaker: document.getElementById("cutsceneSpeaker"),
      text: document.getElementById("cutsceneText"),
      progress: document.getElementById("cutsceneProgressFill"),
      dots: document.getElementById("cutsceneDots"),
      voiceBtn: document.getElementById("btnToggleVoice")
    };
    if (dom.voiceBtn) {
      dom.voiceBtn.addEventListener("click", () => {
        voiceEnabled = !voiceEnabled;
        dom.voiceBtn.textContent = voiceEnabled ? "🎙️ Voice: ON" : "🎙️ Voice: OFF";
        if (!voiceEnabled) stopSpeech();
      });
    }
  }

  function addSceneTimeout(fn, ms) {
    const id = setTimeout(() => {
      if (active) fn();
    }, ms);
    pendingTimeouts.push(id);
  }

  function clearSceneTimeouts() {
    pendingTimeouts.forEach(id => clearTimeout(id));
    pendingTimeouts.length = 0;
    if (speakDelayTimer) {
      clearTimeout(speakDelayTimer);
      speakDelayTimer = null;
    }
  }

  function addShake(amp, dur) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, dur);
  }

  function triggerShutterFlash() {
    if (!dom.fade) return;
    dom.fade.classList.add("flash");
    setTimeout(() => {
      if (dom.fade) dom.fade.classList.remove("flash");
    }, 240);
  }

  // -------------------- HEROIC VOICE ACTING (GC-SAFE, NEVER CUTS OFF!) --------------------
  function stopSpeech() {
    beatSpeakingNow = false;
    beatSpeechDone = true;
    activeUtterance = null;
    if (speakDelayTimer) {
      clearTimeout(speakDelayTimer);
      speakDelayTimer = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    if (window.NapoleonAudio && NapoleonAudio.duckMusic) NapoleonAudio.duckMusic(false);
  }

  function speakLine(text, voiceRole) {
    beatSpeechDone = false;
    beatPostSpeechDelay = 0;
    beatSpeakingNow = false;
    activeUtterance = null;

    if (!voiceEnabled || !window.speechSynthesis || (window.NapoleonAudio && NapoleonAudio.isMuted())) {
      beatSpeechDone = true;
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/["“”]/g, "");

      // Short 65ms delay after cancel() avoids Chrome/Edge silently dropping the utterance!
      speakDelayTimer = setTimeout(() => {
        if (!active) return;
        const utter = new SpeechSynthesisUtterance(clean);
        activeUtterance = utter; // Hold strong ref so GC never kills onend!
        const voices = window.speechSynthesis.getVoices() || [];

        if (voiceRole === "josephine") {
          utter.pitch = 1.06;
          utter.rate = 0.88;
          const fem = voices.find(v => /hazel|zira|susan|samantha|libby|sonia|female/i.test(v.name));
          if (fem) utter.voice = fem;
        } else if (voiceRole === "napoleon") {
          utter.pitch = 0.64;
          utter.rate = 0.82;
          const heroic =
            voices.find(v => /george|ryan|arthur|daniel|uk.*male|guy/i.test(v.name)) ||
            voices.find(v => /david|mark|male/i.test(v.name));
          if (heroic) utter.voice = heroic;
          if (window.NapoleonAudio && NapoleonAudio.playHeroicVoiceSwell) {
            NapoleonAudio.playHeroicVoiceSwell();
          }
        } else if (voiceRole === "soldier") {
          utter.pitch = 0.62;
          utter.rate = 0.90;
          const deep = voices.find(v => /george|david|mark|ryan|male/i.test(v.name));
          if (deep) utter.voice = deep;
        } else {
          utter.pitch = 0.72;
          utter.rate = 0.86;
          const epic =
            voices.find(v => /george|david|daniel|ryan|uk.*male/i.test(v.name)) ||
            voices.find(v => /mark|male/i.test(v.name));
          if (epic) utter.voice = epic;
        }

        utter.volume = 1.0;
        utter.onstart = () => {
          beatSpeakingNow = true;
          if (window.NapoleonAudio && NapoleonAudio.duckMusic) NapoleonAudio.duckMusic(true);
        };
        utter.onend = () => {
          beatSpeakingNow = false;
          beatSpeechDone = true;
          beatPostSpeechDelay = 0.65;
          activeUtterance = null;
          if (window.NapoleonAudio && NapoleonAudio.duckMusic) NapoleonAudio.duckMusic(false);
        };
        utter.onerror = () => {
          beatSpeakingNow = false;
          beatSpeechDone = true;
          activeUtterance = null;
          if (window.NapoleonAudio && NapoleonAudio.duckMusic) NapoleonAudio.duckMusic(false);
        };
        window.speechSynthesis.speak(utter);
      }, 65);
    } catch (e) {
      beatSpeechDone = true;
    }
  }

  // -------------------- FULL 12-CHAPTER ANIMATED MOVIE SCRIPTS --------------------
  const SCRIPTS = [
    // 0: Corsica (1769–1778)
    {
      title: "ACT I • THE BOY FROM AJACCIO (1778)",
      setup: "corsica_departure",
      beats: [
        { dur: 4.8, shot: "follow_hero", sfx: "sting", voice: "narrator", speaker: "CHRONICLE • AJACCIO, 1778", text: "In the golden olive groves of Corsica, young Napoleon marches toward the Mediterranean shore." },
        { dur: 5.0, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"When a man takes power, he must expect to be hated by those who could not take it themselves.\"" },
        { dur: 4.8, shot: "salute_wide", sfx: "fanfare", voice: "narrator", speaker: "CHRONICLE", text: "His boyhood companions raise their wooden swords in salute as a French vessel glides across the bay." },
        { dur: 4.6, shot: "crane_horizon", sfx: "sting", voice: "napoleon", speaker: "YOUNG NAPOLEON", text: "\"Remember my name. France will soon know the Corsican!\"" }
      ]
    },
    // 1: Brienne (1785)
    {
      title: "ACT II • COMMISSION OF ARTILLERY (1785)",
      setup: "brienne_oath",
      beats: [
        { dur: 4.8, shot: "follow_hero", sfx: "sting", voice: "narrator", speaker: "BRIENNE MILITARY ACADEMY • 1785", text: "Autumn leaves swirl across the courtyard as Cadet Bonaparte marches forward to claim his sword." },
        { dur: 5.2, shot: "hero_closeup", sfx: "bugle", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"I am destined for greatness, but those in power will only see me as a sword.\"" },
        { dur: 4.8, shot: "salute_wide", sfx: "parry", voice: "narrator", speaker: "CHRONICLE", text: "He flourishes his blade in steel discipline while the academy cadets snap to attention." },
        { dur: 4.6, shot: "crane_up", sfx: "fanfare", voice: "narrator", speaker: "CHRONICLE", text: "Age sixteen: Second Lieutenant of Royal Artillery. Meanwhile, revolution ignites in Paris." }
      ]
    },
    // 2: Place de la Révolution (1793 Movie Opening Scene!)
    {
      title: "ACT III • PLACE DE LA RÉVOLUTION (1793)",
      setup: "paris_guillotine",
      beats: [
        { dur: 4.8, shot: "scaffold_push", sfx: "sting", voice: "narrator", speaker: "PARIS • OCTOBER 16, 1793", text: "Rain pounds the glistening cobblestones of Place de la Révolution as the crowd falls silent." },
        { dur: 4.6, shot: "blade_drop", sfx: "guillotine", voice: "narrator", speaker: "THE REIGN OF TERROR", text: "The steel blade crashes down. Centuries of monarchy end in a single heartbeat." },
        { dur: 5.0, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "CAPTAIN BONAPARTE", text: "\"Success is the most convincing talker in the world.\"" },
        { dur: 4.6, shot: "crane_up", sfx: "cannon", voice: "narrator", speaker: "CHRONICLE", text: "Unflinching in the storm, Napoleon turns south — where British warships hold Toulon." }
      ]
    },
    // 3: Siege of Toulon (1793 Movie Harbor Battle!)
    {
      title: "ACT IV • TOULON HARBOR IN FLAMES (1793)",
      setup: "toulon_barrage",
      beats: [
        { dur: 5.0, shot: "cannon_line", sfx: "bugle", voice: "napoleon", speaker: "NAPOLEON • FORT MULGRAVE", text: "\"Turn the coastal batteries toward the harbor! Sink every British hull in the bay!\"" },
        { dur: 5.2, shot: "ships_explode", sfx: "harbor_salvo", voice: "narrator", speaker: "TOULON HARBOR • DEC 1793", text: "French twelve-pounders roar into the night! British warships erupt in towering pillars of fire!" },
        { dur: 4.8, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Ability is nothing without opportunity.\"" },
        { dur: 4.8, shot: "salute_wide", sfx: "fanfare", voice: "soldier", speaker: "REVOLUTIONARY TROOPS", text: "\"Long live General Bonaparte! Twenty-four years old and savior of the Republic!\"" }
      ]
    },
    // 4: Whiff of Grapeshot & Joséphine (1795 Movie Scene!)
    {
      title: "ACT V • GRAPESHOT & JOSÉPHINE (1795)",
      setup: "paris_josephine",
      beats: [
        { dur: 4.8, shot: "cannon_line", sfx: "harbor_salvo", voice: "narrator", speaker: "RUE SAINT-HONORÉ • OCT 1795", text: "A thunderous whiff of grapeshot blasts down the rain-slicked avenue, shattering the rebellion in minutes." },
        { dur: 5.2, shot: "josephine_meet", sfx: "sting", voice: "josephine", speaker: "JOSÉPHINE BONAPARTE (2023 FILM)", text: "\"You are just a brute who is nothing without me.\"" },
        { dur: 5.0, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"Destiny has brought me this lamb chop.\"" },
        { dur: 4.8, shot: "couple_orbit", sfx: "fanfare", voice: "narrator", speaker: "CHRONICLE", text: "Beneath the golden Parisian lanterns, an unforgettable obsession begins — before Napoleon sails for Egypt." }
      ]
    },
    // 5: Battle of the Pyramids (1798 Movie Scene!)
    {
      title: "ACT VI • FORTY CENTURIES IN EGYPT (1798)",
      setup: "egypt_charge",
      beats: [
        { dur: 5.0, shot: "pyramids_sweep", sfx: "cannon", voice: "narrator", speaker: "GIZA PLATEAU • JULY 21, 1798", text: "Artillery fire thunders beneath the ancient Great Pyramids as desert sand swirls in golden sunset." },
        { dur: 5.2, shot: "marengo_gallop", sfx: "whinny", voice: "napoleon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Soldiers, from the summit of these pyramids, forty centuries look down upon you!\"" },
        { dur: 4.8, shot: "hero_closeup", sfx: "bugle", voice: "napoleon", speaker: "NAPOLEON", text: "\"Impossible is a word to be found only in the dictionary of fools!\"" },
        { dur: 4.6, shot: "crane_up", sfx: "fanfare", voice: "narrator", speaker: "CHRONICLE", text: "Victor of the Orient, Napoleon returns to Paris — ready to claim the highest throne in Europe." }
      ]
    },
    // 6: Coronation at Notre-Dame (1804 Movie Scene!)
    {
      title: "ACT VII • EMPEROR OF THE FRENCH (1804)",
      setup: "notre_dame_crown",
      beats: [
        { dur: 5.0, shot: "aisle_march", sfx: "sting", voice: "narrator", speaker: "NOTRE-DAME DE PARIS • DEC 2, 1804", text: "Wrapped in crimson velvet, Napoleon walks the marble nave as Empress Joséphine kneels at the gilded altar." },
        { dur: 5.2, shot: "crowning_moment", sfx: "fanfare", voice: "napoleon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"I found the crown of France in the gutter, and I picked it up with my sword!\"" },
        { dur: 5.0, shot: "coronation_josephine", sfx: "none", voice: "napoleon", speaker: "EMPEROR NAPOLEON I", text: "He places the golden crown upon himself — and then gently crowns his Empress Joséphine." },
        { dur: 4.8, shot: "crane_up", sfx: "bugle", voice: "soldier", speaker: "THE IMPERIAL COURT", text: "\"VIVE L'EMPEREUR!\" Across Europe, Austria and Russia mobilize to challenge him at Austerlitz." }
      ]
    },
    // 7: Austerlitz — The Frozen Pond Trap (1805 Signature Movie Scene!)
    {
      title: "ACT VIII • THE FROZEN POND OF AUSTERLITZ (1805)",
      setup: "austerlitz_ice",
      beats: [
        { dur: 5.0, shot: "ice_march", sfx: "sting", voice: "narrator", speaker: "SATSCHAN POND • DEC 2, 1805", text: "Driven off Pratzen Heights, thousands of Coalition troops retreat blindly across the frozen Satschan Pond." },
        { dur: 5.0, shot: "hero_closeup", sfx: "bugle", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"Never interrupt your enemy when he is making a mistake. Fire upon the ice!\"" },
        { dur: 5.6, shot: "ice_shatter_salvo", sfx: "ice_barrage", voice: "narrator", speaker: "THE SUN OF AUSTERLITZ", text: "French cannonballs shatter the frozen lake! Towering geysers erupt as the Coalition army plunges beneath the ice!" },
        { dur: 4.8, shot: "crane_up", sfx: "fanfare", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"You think you're so great because you have boats!\" Europe lies at the Emperor's feet." }
      ]
    },
    // 8: Burning of Moscow (1812 Movie Scene!)
    {
      title: "ACT IX • MOSCOW IN ASHES (1812)",
      setup: "moscow_burn",
      beats: [
        { dur: 5.2, shot: "moscow_fire_pan", sfx: "cannon", voice: "narrator", speaker: "MOSCOW • AUTUMN 1812", text: "Roaring flames engulf Moscow's gilded onion domes while freezing snow buries the abandoned streets." },
        { dur: 5.0, shot: "follow_hero", sfx: "sting", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"They burned their own capital rather than look me in the eye.\"" },
        { dur: 5.0, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"From the sublime to the ridiculous is only a step.\"" },
        { dur: 4.8, shot: "crane_up", sfx: "sting", voice: "narrator", speaker: "CHRONICLE", text: "Shattered by General Winter, the Grande Armée retreats — and Napoleon is exiled to the island of Elba." }
      ]
    },
    // 9: Return from Elba (1815 Movie Scene!)
    {
      title: "ACT X • THE EAGLE RETURNS (1815)",
      setup: "elba_rally",
      beats: [
        { dur: 5.0, shot: "follow_hero", sfx: "sting", voice: "narrator", speaker: "LAFFREY PASS • MARCH 7, 1815", text: "Napoleon walks alone into the muskets of the 5th Regiment, opening his grey greatcoat wide." },
        { dur: 5.2, shot: "hero_closeup", sfx: "none", voice: "napoleon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Soldiers of the 5th! If there is a man among you who would kill his Emperor, here I am!\"" },
        { dur: 5.0, shot: "salute_wide", sfx: "bugle", voice: "soldier", speaker: "THE 5TH REGIMENT", text: "\"VIVE L'EMPEREUR! VIVE L'EMPEREUR!\" The entire regiment lowers their rifles and joins his march!" },
        { dur: 4.8, shot: "marengo_gallop", sfx: "fanfare", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "\"I am the first to admit when I make a mistake. I simply never do.\" Onward to Waterloo!" }
      ]
    },
    // 10: Waterloo (1815 Movie Climax Scene!)
    {
      title: "ACT XI • THE FINAL STAND AT WATERLOO (1815)",
      setup: "waterloo_fall",
      beats: [
        { dur: 5.0, shot: "volley_line", sfx: "musket_volley", voice: "soldier", speaker: "THE OLD GUARD • JUNE 18, 1815", text: "Through blinding rain and lightning, the Imperial Guard fires one final defiant volley into the smoke!" },
        { dur: 4.8, shot: "salute_wide", sfx: "cannon", voice: "soldier", speaker: "GENERAL CAMBRONNE (HISTORICAL)", text: "\"The Guard dies, it does not surrender!\"" },
        { dur: 5.2, shot: "hero_closeup", sfx: "sting", voice: "napoleon", speaker: "NAPOLEON • WATERLOO", text: "\"There is nothing we can do.\"" },
        { dur: 4.8, shot: "crane_up", sfx: "none", voice: "narrator", speaker: "CHRONICLE", text: "Defeated at last, the fallen Emperor surrenders to the British — bound forever for Saint Helena." }
      ]
    },
    // 11: Saint Helena Final Epilogue (May 5, 1821!)
    {
      title: "FINALE • SUNSET ON SAINT HELENA (MAY 5, 1821)",
      setup: "st_helena_farewell",
      beats: [
        { dur: 5.2, shot: "follow_hero", sfx: "sting", voice: "narrator", speaker: "LONGWOOD HOUSE • MAY 5, 1821", text: "Aged and far from France, Napoleon walks slowly to the volcanic cliffs overlooking the endless Atlantic." },
        { dur: 5.4, shot: "josephine_vision", sfx: "none", voice: "napoleon", speaker: "NAPOLEON (2023 FILM)", text: "In the golden sunset mist, a radiant memory of Joséphine appears before him. \"Without you, I am nothing.\"" },
        { dur: 5.4, shot: "hero_closeup", sfx: "sting", voice: "napoleon", speaker: "NAPOLEON'S FINAL WORDS • 1821", text: "\"France... l'armée... tête d'armée... Joséphine.\"" },
        { dur: 5.2, shot: "crane_horizon", sfx: "none", voice: "narrator", speaker: "FINIS IMPERII • 1769 – 1821", text: "The sun sets over HMS Bellerophon. The boy from Corsica passes into eternal history." }
      ]
    }
  ];

  // -------------------- BUILD CLEAN 3D MOVIE STAGE (ZERO DUPLICATES!) --------------------
  function setWorldStaticPropsVisible(visible) {
    const wg = NapoleonWorld.getWorldGroup();
    if (!wg) return;
    if (wg.userData.staticBlade) wg.userData.staticBlade.visible = visible;
    if (wg.userData.staticJosephine) wg.userData.staticJosephine.visible = visible;
    if (wg.userData.displayCrown) wg.userData.displayCrown.visible = visible;
  }

  function clearStage() {
    clearSceneTimeouts();
    if (stageGroup && scene) {
      scene.remove(stageGroup);
      stageGroup = null;
    }
    keyFaceLight = null;
    actors = {};
    firedVolleys.clear();
    setWorldStaticPropsVisible(true);
    if (window.NapoleonCombat && NapoleonCombat.setGameplayEntitiesVisible) {
      NapoleonCombat.setGameplayEntitiesVisible(true);
    }
  }

  function buildStage(ch, setupName) {
    clearStage();
    stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Hide ALL gameplay entities (including FPS hands!) & static duplicates so our movie cast is 100% clean!
    if (window.NapoleonCombat && NapoleonCombat.setGameplayEntitiesVisible) {
      NapoleonCombat.setGameplayEntitiesVisible(false);
    }
    setWorldStaticPropsVisible(false);

    // Warm Golden Rim / Key Portrait Light that tracks Napoleon & Joséphine's 3D faces!
    keyFaceLight = new THREE.PointLight(0xffdca3, 2.2, 16, 1.5);
    stageGroup.add(keyFaceLight);

    // Carefully chosen clear open coordinates (zero collision with fountains, walls, or pillars!)
    const basePos = new THREE.Vector3(0, 0, 2);
    if (setupName === "corsica_departure") basePos.set(0, 0, -2);
    else if (setupName === "brienne_oath") basePos.set(0, 0, 8);
    else if (setupName === "paris_guillotine") basePos.set(0, 0, -3);
    else if (setupName === "toulon_barrage") basePos.set(0, 0, 4);
    else if (setupName === "paris_josephine") basePos.set(8.6, 0, 17);
    else if (setupName === "egypt_charge") basePos.set(0, 0, 8);
    else if (setupName === "notre_dame_crown") basePos.set(0, 0, -14);
    else if (setupName === "austerlitz_ice") basePos.set(0, 0, 12);
    else if (setupName === "moscow_burn") basePos.set(0, 0, 8);
    else if (setupName === "elba_rally") basePos.set(0, 0, 10);
    else if (setupName === "waterloo_fall") basePos.set(0, 0, 10);
    else if (setupName === "st_helena_farewell") basePos.set(0, 0, -32);

    const hero = NapoleonModels.createCharacter({
      role: "napoleon",
      look: ch.napoleonLook,
      weapon: ch.biome === "corsica" ? "wood_sword" : (ch.biome === "st_helena" ? "none" : "sabre"),
      coronationMantle: ch.biome === "coronation",
      scale: ch.napoleonLook === "youth" ? 0.8 : 1.0
    });
    basePos.y = NapoleonWorld.getTerrainHeight(basePos.x, basePos.z);
    hero.position.copy(basePos);
    hero.rotation.y = setupName === "paris_josephine" ? Math.PI / 2 : Math.PI;
    stageGroup.add(hero);
    actors.hero = hero;

    // Supporting Soldiers Cast
    actors.soldiers = [];
    if (["corsica_departure", "brienne_oath", "toulon_barrage", "elba_rally", "waterloo_fall"].includes(setupName)) {
      const role = setupName === "corsica_departure" ? "ally_youth" : "ally_french";
      const weapon = setupName === "corsica_departure" ? "wood_sword" : "bayonet";
      for (let i = 0; i < 6; i++) {
        const s = NapoleonModels.createCharacter({ role, weapon, scale: role === "ally_youth" ? 0.8 : 1.0 });
        const sx = (i - 2.5) * 2.3;
        const sz = setupName === "elba_rally" ? basePos.z - 12 : basePos.z - 6;
        s.position.set(sx, NapoleonWorld.getTerrainHeight(sx, sz), sz);
        s.rotation.y = setupName === "elba_rally" ? 0 : Math.PI;
        stageGroup.add(s);
        actors.soldiers.push(s);
      }
    }

    // Animated Guillotine Dropping Blade (static one is hidden above!)
    if (setupName === "paris_guillotine") {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.48, 0.12),
        NapoleonModels.stdMat(0xf0f4f8, 0.12, 0.96)
      );
      blade.position.set(0, 6.8, -18);
      blade.rotation.z = 0.24;
      stageGroup.add(blade);
      actors.guillotineBlade = blade;
    }

    // Animated Marengo Warhorse!
    if (["egypt_charge", "elba_rally", "waterloo_fall", "moscow_burn"].includes(setupName)) {
      const m = NapoleonModels.createMarengo();
      const mx = basePos.x + 2.6, mz = basePos.z - 0.5;
      m.position.set(mx, NapoleonWorld.getTerrainHeight(mx, mz), mz);
      m.rotation.y = Math.PI;
      stageGroup.add(m);
      actors.marengo = m;
    }

    // Animated Joséphine Bonaparte (static one is hidden above — zero double Joséphine!)
    if (["paris_josephine", "notre_dame_crown", "st_helena_farewell"].includes(setupName)) {
      const j = NapoleonModels.createJosephine();
      if (setupName === "paris_josephine") {
        j.position.set(11.4, 0, 17);
        j.rotation.y = -Math.PI / 2;
      } else if (setupName === "notre_dame_crown") {
        j.position.set(0, 0, -24.5);
        j.rotation.y = 0; // Facing Napoleon coming down the aisle!
        const handCrown = NapoleonModels.makeLaurelCrown();
        handCrown.scale.setScalar(1.35);
        handCrown.position.set(0, 2.2, -24.5);
        handCrown.visible = false;
        stageGroup.add(handCrown);
        actors.handCrown = handCrown;
      } else if (setupName === "st_helena_farewell") {
        j.traverse(obj => {
          if (obj.isMesh && obj.material) {
            obj.material = obj.material.clone();
            obj.material.emissive = new THREE.Color(0xffb84d);
            obj.material.emissiveIntensity = 0.7;
            obj.material.transparent = true;
            obj.material.opacity = 0.0;
          }
        });
        const jz = basePos.z - 7.5;
        j.position.set(2.0, NapoleonWorld.getTerrainHeight(2.0, jz), jz);
        j.rotation.y = -0.35;
      }
      stageGroup.add(j);
      actors.josephine = j;
    }

    // Austerlitz Coalition Marching Regiment on Frozen Satschan Pond!
    if (setupName === "austerlitz_ice") {
      actors.iceVictims = [];
      for (let i = 0; i < 10; i++) {
        const e = NapoleonModels.createCharacter({ role: "austrian", weapon: "bayonet" });
        const ex = (i - 4.5) * 2.5;
        const ez = -14 + (i % 2 - 0.5) * 4.5;
        e.position.set(ex, 0.1, ez);
        e.rotation.y = Math.PI;
        stageGroup.add(e);
        actors.iceVictims.push({ mesh: e, sunk: false });
      }
    }

    // Sailing French Ship in Corsica Sunset
    if (setupName === "corsica_departure") {
      const ship = NapoleonModels.createWarship(false);
      ship.position.set(-28, -1.3, -90);
      stageGroup.add(ship);
      actors.sailShip = ship;
    }
  }

  // -------------------- START & UPDATE MOVIE --------------------
  function start(idx, onDone) {
    chapterIdx = idx;
    const ch = NAPOLEON_DATA.CHAPTERS[idx];
    script = SCRIPTS[idx] || SCRIPTS[0];
    onCompleteCb = onDone;

    buildStage(ch, script.setup);

    active = true;
    beatIdx = 0;
    beatTime = 0;
    totalTime = 0;
    totalDur = script.beats.reduce((s, b) => s + b.dur, 0);

    dom.title.textContent = script.title;
    dom.progress.style.width = "0%";
    if (dom.dots) {
      dom.dots.innerHTML = script.beats.map((_, i) => `<span class="cs-dot ${i === 0 ? "active" : ""}"></span>`).join("");
    }
    dom.overlay.classList.remove("hidden");

    camera.fov = 48;
    camera.updateProjectionMatrix();
    enterBeat(0);
  }

  function enterBeat(idx) {
    beatIdx = idx;
    beatTime = 0;
    snapNextFrame = true; // Crisp film cut! Never whip through walls!
    triggerShutterFlash();

    const b = script.beats[idx];
    if (!b) return;

    dom.speaker.textContent = b.speaker;
    dom.text.textContent = b.text;
    if (dom.dots) {
      Array.from(dom.dots.children).forEach((d, i) => {
        d.classList.toggle("active", i === idx);
        d.classList.toggle("done", i < idx);
      });
    }

    // Spoken heroic voice acting
    speakLine(b.text, b.voice);

    // Beat SFX & Action Choreography Cues
    if (b.sfx === "sting") NapoleonAudio.playQuoteSting();
    else if (b.sfx === "fanfare") NapoleonAudio.playVictoryFanfare();
    else if (b.sfx === "bugle") NapoleonAudio.playBugle();
    else if (b.sfx === "parry") {
      NapoleonAudio.playParry(true);
      if (actors.hero) {
        NapoleonWorld.spawnSlashArc(actors.hero.position.clone().add(new THREE.Vector3(0, 1.35, -0.5)), actors.hero.rotation.y, 0xffe49c, 0.35, 1.15);
      }
    } else if (b.sfx === "whinny") {
      NapoleonAudio.playHorseWhinny();
    } else if (b.sfx === "cannon") {
      addShake(0.45, 0.35);
      NapoleonWorld.spawnExplosion(new THREE.Vector3(0, 1, -22), 9);
    } else if (b.sfx === "guillotine") {
      NapoleonAudio.playSabreSwing(true);
      addSceneTimeout(() => {
        NapoleonAudio.playParry(true);
        addShake(0.38, 0.25);
      }, 450);
    } else if (b.sfx === "harbor_salvo") {
      for (let s = 0; s < 4; s++) {
        addSceneTimeout(() => {
          const pt = script.setup === "toulon_barrage"
            ? new THREE.Vector3(-24 + s * 18, 2, -72)
            : new THREE.Vector3((s - 1.5) * 4, 0.5, -18 - s * 4);
          NapoleonWorld.launchArtilleryShell(pt, () => addShake(0.55, 0.3));
        }, s * 420);
      }
    } else if (b.sfx === "ice_barrage") {
      for (let s = 0; s < 6; s++) {
        addSceneTimeout(() => {
          const pt = new THREE.Vector3((s - 2.5) * 4.2, 0.1, -14 + (s % 2 - 0.5) * 4);
          NapoleonWorld.launchArtilleryShell(pt, () => {
            addShake(0.65, 0.35);
            if (actors.iceVictims) {
              actors.iceVictims.forEach(v => {
                if (v.mesh.position.distanceTo(pt) < 9.0) v.sunk = true;
              });
            }
          });
        }, s * 360);
      }
    } else if (b.sfx === "musket_volley") {
      NapoleonAudio.playPistol();
      addSceneTimeout(() => NapoleonAudio.playPistol(), 120);
      addSceneTimeout(() => { NapoleonAudio.playCannon(); addShake(0.45, 0.3); }, 320);
      if (actors.soldiers) {
        actors.soldiers.forEach(s => {
          const mPos = s.position.clone().add(new THREE.Vector3(0, 1.4, -1.2));
          NapoleonWorld.spawnBlackPowderSmoke(mPos, 5, 1.8);
          NapoleonWorld.spawnSparks(mPos, 0xffe07d, 6);
          NapoleonWorld.spawnTracerBullet(mPos, mPos.clone().add(new THREE.Vector3(0, 0, -24)));
        });
      }
    }
  }

  function animateActorWalk(charMesh, phase) {
    const rig = charMesh.userData.rig;
    if (!rig) return;
    rig.leftLeg.rotation.x = Math.sin(phase) * 0.6;
    rig.rightLeg.rotation.x = -Math.sin(phase) * 0.6;
    rig.leftLeg.rotation.z = 0; rig.rightLeg.rotation.z = 0;
    rig.leftArm.rotation.x = -Math.sin(phase) * 0.4;
    rig.rightArm.rotation.x = Math.sin(phase) * 0.4 - 0.15;
  }

  function animateActorSalute(charMesh, prog) {
    const rig = charMesh.userData.rig;
    if (!rig) return;
    const raise = Math.min(1, prog * 2.2);
    rig.rightArm.rotation.set(-2.35 * raise, 0, -0.18 * raise);
    rig.leftLeg.rotation.x = 0; rig.rightLeg.rotation.x = 0;
  }

  function updateChoreography(dt, elapsed, b, prog) {
    const hero = actors.hero;
    if (!hero) return;
    const rig = hero.userData.rig;

    // 0. Animate 3D Talking Lips & Expressive Subtle Head Motion while speaking!
    const heroMouth = rig && rig.headGroup && rig.headGroup.userData.mouth;
    if (heroMouth) {
      const heroTalking = beatSpeakingNow && b.voice === "napoleon";
      heroMouth.scale.y = heroTalking ? 1.0 + Math.abs(Math.sin(elapsed * 18)) * 1.5 : 1.0;
      rig.headGroup.rotation.y = heroTalking ? Math.sin(elapsed * 3.5) * 0.08 : 0;
    }
    if (actors.josephine && actors.josephine.userData.headGroup && actors.josephine.userData.headGroup.userData.mouth) {
      const jTalking = beatSpeakingNow && b.voice === "josephine";
      actors.josephine.userData.headGroup.userData.mouth.scale.y = jTalking ? 1.0 + Math.abs(Math.sin(elapsed * 16)) * 1.4 : 1.0;
    }

    // 1. Hero Acting per Shot Type
    if (b.shot === "follow_hero" || b.shot === "aisle_march") {
      const spd = script.setup === "st_helena_farewell" ? 1.3 : 2.1;
      hero.position.z -= spd * dt;
      NapoleonWorld.resolveCollisions(hero.position, 0.7);
      hero.position.y = NapoleonWorld.getTerrainHeight(hero.position.x, hero.position.z);
      animateActorWalk(hero, elapsed * 7.5);
    } else if (b.shot === "salute_wide") {
      animateActorSalute(hero, prog);
      if (actors.soldiers) {
        actors.soldiers.forEach((s, i) => {
          animateActorSalute(s, Math.max(0, prog - i * 0.05));
          s.position.y = NapoleonWorld.getTerrainHeight(s.position.x, s.position.z) + Math.abs(Math.sin(elapsed * 6 + i)) * 0.12;
        });
      }
    } else if (b.shot === "crowning_moment" || b.shot === "coronation_josephine") {
      hero.position.set(0, 0, -22.8);
      hero.rotation.y = Math.PI;
      if (rig.headGroup.userData.bicorne) rig.headGroup.userData.bicorne.visible = false;
      if (rig.crownMesh) rig.crownMesh.visible = true;
      rig.leftLeg.rotation.x = 0; rig.rightLeg.rotation.x = 0;
      rig.rightArm.rotation.set(-2.05 + Math.sin(prog * Math.PI) * 0.35, 0, 0);
      if (actors.josephine) {
        actors.josephine.scale.y = 0.78; // Empress kneels gracefully
        actors.josephine.position.set(0, 0, -24.5);
      }
      if (actors.handCrown) {
        actors.handCrown.visible = b.shot === "coronation_josephine" || prog > 0.45;
        const dropY = b.shot === "coronation_josephine" ? 1.48 : (1.9 - Math.min(0.4, (prog - 0.45) * 0.7));
        actors.handCrown.position.set(0, dropY, -24.5);
      }
      if (Math.random() < 0.32) {
        NapoleonWorld.spawnSparks(new THREE.Vector3((Math.random() - 0.5) * 3, 2.5, -24), 0xffd966, 3);
      }
    } else if (b.shot === "josephine_meet" || b.shot === "couple_orbit") {
      hero.position.set(9.8, 0, 17);
      hero.rotation.y = Math.PI / 2;
      rig.leftLeg.rotation.x = 0; rig.rightLeg.rotation.x = 0;
      rig.rightArm.rotation.set(-0.55, 0, 0);
    } else if (b.shot === "marengo_gallop" && actors.marengo) {
      const m = actors.marengo;
      m.position.z -= 6.8 * dt;
      m.position.y = NapoleonWorld.getTerrainHeight(m.position.x, m.position.z);
      hero.position.set(m.position.x, m.position.y + 1.06, m.position.z);
      hero.rotation.y = m.rotation.y;
      // Proper seated rider legs!
      rig.leftLeg.rotation.set(-0.75, 0, 0.35);
      rig.rightLeg.rotation.set(-0.75, 0, -0.35);
      rig.rightArm.rotation.set(-2.45, 0, -0.2);
      const mRig = m.userData.rig;
      const gp = elapsed * 14;
      mRig.legs[0].rotation.x = Math.sin(gp) * 0.75;
      mRig.legs[1].rotation.x = Math.sin(gp + 1.1) * 0.75;
      mRig.legs[2].rotation.x = -Math.sin(gp + 1.1) * 0.75;
      mRig.legs[3].rotation.x = -Math.sin(gp) * 0.75;
      if (Math.random() < 0.35) {
        NapoleonWorld.spawnSparks(m.position.clone().add(new THREE.Vector3(0, 0.2, 0.6)), 0xd4b077, 2);
      }
    } else if (b.shot === "hero_closeup") {
      rig.leftLeg.rotation.set(0, 0, 0); rig.rightLeg.rotation.set(0, 0, 0);
      if (script.setup === "elba_rally") {
        rig.leftArm.rotation.set(-0.3, 0, 1.1);
        rig.rightArm.rotation.set(-0.3, 0, -1.1);
      } else if (script.setup === "austerlitz_ice") {
        rig.rightArm.rotation.set(-2.4 + prog * 1.9, 0, 0);
        if (prog > 0.45 && !firedVolleys.has("ice_slash")) {
          firedVolleys.add("ice_slash");
          NapoleonWorld.spawnSlashArc(hero.position.clone().add(new THREE.Vector3(0, 1.4, -0.6)), hero.rotation.y, 0x9be2ff, 0.25, 1.25);
        }
      } else if (script.setup === "waterloo_fall") {
        rig.headGroup.rotation.x = 0.28;
        rig.rightArm.rotation.set(0.2, 0, 0);
      } else {
        rig.rightArm.rotation.set(-0.45 + Math.sin(elapsed * 2) * 0.12, 0, 0);
      }
    }

    // 2. Guillotine Steel Blade Drop (1793!)
    if (actors.guillotineBlade && b.shot === "blade_drop") {
      const drop = Math.min(1, Math.pow(prog * 2.4, 2.2));
      actors.guillotineBlade.position.y = 6.8 - drop * 4.2;
      if (drop >= 0.98 && !firedVolleys.has("guillotine_spark")) {
        firedVolleys.add("guillotine_spark");
        NapoleonWorld.spawnSparks(new THREE.Vector3(0, 2.5, -18), 0xffe49c, 26);
      }
    }

    // 3. Austerlitz Marching & Sinking into Shattered Ice!
    if (actors.iceVictims) {
      actors.iceVictims.forEach((v, i) => {
        if (v.sunk) {
          v.mesh.position.y = Math.max(-2.6, v.mesh.position.y - 2.4 * dt);
          v.mesh.rotation.x += dt * 1.6;
        } else {
          v.mesh.position.z -= 1.6 * dt;
          animateActorWalk(v.mesh, elapsed * 6 + i);
        }
      });
    }

    // 4. Saint Helena Radiant Joséphine Vision Fade-In!
    if (actors.josephine && script.setup === "st_helena_farewell") {
      const targetOp = b.shot === "josephine_vision" ? Math.sin(prog * Math.PI) * 0.88 : 0;
      actors.josephine.traverse(obj => {
        if (obj.isMesh && obj.material && obj.material.transparent) {
          obj.material.opacity = targetOp;
        }
      });
      if (targetOp > 0.15 && Math.random() < 0.35) {
        NapoleonWorld.spawnSparks(actors.josephine.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xffcf70, 3);
      }
    }

    if (actors.sailShip) actors.sailShip.position.x += 4.2 * dt;
    if (script.setup === "moscow_burn" && Math.random() < 0.38) {
      NapoleonWorld.spawnSparks(new THREE.Vector3(-22 + (Math.random() - 0.5) * 14, 12, -32), 0xff7b29, 4);
    }
  }

  function update(dt, elapsed) {
    if (!active || !script) return;
    const b = script.beats[beatIdx];
    if (!b) { stop(); return; }

    beatTime += dt;
    totalTime += dt;
    dom.progress.style.width = Math.min(100, (totalTime / totalDur) * 100) + "%";

    const prog = Math.min(1, beatTime / b.dur);
    updateChoreography(dt, elapsed, b, prog);

    const hero = actors.hero;
    const hp = hero ? hero.position.clone() : new THREE.Vector3();
    const hYaw = hero ? hero.rotation.y : Math.PI;
    const fwdX = Math.sin(hYaw);
    const fwdZ = Math.cos(hYaw);
    const rightX = Math.cos(hYaw);
    const rightZ = -Math.sin(hYaw);

    // Position the warm portrait rim light right in front of Napoleon's sculpted 3D face!
    if (keyFaceLight) {
      keyFaceLight.position.set(hp.x + fwdX * 2.2 + rightX * 1.1, hp.y + 2.3, hp.z + fwdZ * 2.2 + rightZ * 1.1);
    }

    const camTarget = new THREE.Vector3();
    const desiredCam = new THREE.Vector3();

    switch (b.shot) {
      case "follow_hero":
      case "aisle_march":
        camTarget.set(hp.x, hp.y + 1.55, hp.z);
        desiredCam.set(hp.x + fwdX * 4.4 + rightX * (2.2 - prog * 1.6), hp.y + 1.75, hp.z + fwdZ * 4.4 + rightZ * (2.2 - prog * 1.6));
        break;
      case "hero_closeup":
        // ALWAYS directly in front of Napoleon's sculpted 3D face & talking mouth!
        camTarget.set(hp.x, hp.y + 1.60, hp.z);
        const sidePan = (-0.55 + prog * 1.1);
        desiredCam.set(
          hp.x + fwdX * 2.35 + rightX * sidePan,
          hp.y + 1.66,
          hp.z + fwdZ * 2.35 + rightZ * sidePan
        );
        break;
      case "salute_wide":
        camTarget.set(hp.x, hp.y + 1.6, hp.z - 3);
        desiredCam.set(hp.x - 5.5 + prog * 11, hp.y + 2.8, hp.z + 6.5);
        break;
      case "scaffold_push":
        camTarget.set(0, 4.5, -18);
        desiredCam.set(-3 + prog * 3, 2.2 + prog * 1.8, -5 - prog * 5.5);
        break;
      case "blade_drop":
        camTarget.set(0, 4.8 - prog * 1.8, -18);
        desiredCam.set(2.4, 5.2, -12.5);
        break;
      case "cannon_line":
        camTarget.set(0, 1.4, 10);
        desiredCam.set(-10 + prog * 20, 2.5, 19);
        break;
      case "ships_explode":
        camTarget.set(6, 5, -72);
        desiredCam.set(-14 + prog * 20, 11, -34);
        break;
      case "josephine_meet":
      case "couple_orbit":
        camTarget.set(10.6, 1.48, 17);
        desiredCam.set(10.6 + Math.sin(-0.4 + prog * 1.4) * 3.8, 1.72, 17 + Math.cos(-0.4 + prog * 1.4) * 3.8);
        break;
      case "coronation_josephine":
        // Fixed Notre-Dame Altar Close-Up on Emperor Napoleon & Kneeling Empress Joséphine!
        camTarget.set(0, 1.52, -23.8);
        desiredCam.set(2.6 - prog * 5.2, 1.95, -21.2);
        break;
      case "pyramids_sweep":
        camTarget.set(18, 22, -128);
        desiredCam.set(-16 + prog * 32, 7.5, 10);
        break;
      case "marengo_gallop":
        camTarget.set(hp.x, hp.y + 1.7, hp.z);
        desiredCam.set(hp.x + 5.2, hp.y + 2.2, hp.z - 4.2);
        break;
      case "crowning_moment":
        camTarget.set(0, 1.7, -23.8);
        desiredCam.set(Math.sin(-0.6 + prog * 1.2) * 5.2, 2.3 + prog * 1.0, -23.8 + Math.cos(-0.6 + prog * 1.2) * 5.2);
        break;
      case "ice_march":
      case "ice_shatter_salvo":
        camTarget.set(0, 1.2, -14);
        desiredCam.set(-14 + prog * 28, 7.8 + prog * 2.5, 6);
        break;
      case "moscow_fire_pan":
        camTarget.set(-18, 14, -32);
        desiredCam.set(-6 + prog * 14, 4.5 + prog * 6, -4);
        break;
      case "volley_line":
        camTarget.set(0, 1.5, hp.z - 6.0);
        desiredCam.set(-8 + prog * 16, 2.2, hp.z - 12.5);
        break;
      case "josephine_vision":
        camTarget.set(1.2, 1.5, hp.z - 6.5);
        desiredCam.set(-2.6, 1.95, hp.z + 2.6);
        break;
      case "crane_horizon":
        camTarget.set(hp.x, hp.y + 2.2, hp.z - 70);
        desiredCam.set(hp.x - 2 + prog * 4, hp.y + 2.4 + prog * 5, hp.z + 5 + prog * 9);
        break;
      default: // crane_up
        camTarget.set(hp.x, hp.y + 1.8, hp.z - 4);
        desiredCam.set(hp.x + Math.sin(0.3 + prog) * (8 + prog * 13), hp.y + 2.8 + prog * 9.5, hp.z + Math.cos(0.3 + prog) * (8 + prog * 13));
    }

    // Clamp camera safely above terrain so it NEVER clips underground!
    const minGround = NapoleonWorld.getTerrainHeight(desiredCam.x, desiredCam.z) + 1.1;
    if (desiredCam.y < minGround) desiredCam.y = minGround;

    if (snapNextFrame) {
      camera.position.copy(desiredCam);
      snapNextFrame = false;
    } else {
      camera.position.lerp(desiredCam, Math.min(1, dt * 4.2));
    }

    // Apply dramatic explosion / impact shake
    if (shakeTime > 0) {
      shakeTime -= dt;
      const mag = shakeAmp * Math.max(0, shakeTime * 2.5);
      camera.position.x += (Math.random() - 0.5) * mag;
      camera.position.y += (Math.random() - 0.5) * mag;
    }

    camera.lookAt(camTarget);
    NapoleonWorld.update(dt, elapsed, camTarget);

    // Hold each part until the voice finishes speaking completely (+ 0.65s dramatic pause)!
    if (beatSpeechDone && beatPostSpeechDelay > 0) {
      beatPostSpeechDelay = Math.max(0, beatPostSpeechDelay - dt);
    }
    const maxSafetyDur = Math.max(b.dur + 12, 16);
    const readyToAdvance = (beatTime >= b.dur && beatSpeechDone && beatPostSpeechDelay <= 0) || beatTime >= maxSafetyDur;

    if (readyToAdvance) {
      if (beatIdx + 1 < script.beats.length) enterBeat(beatIdx + 1);
      else stop();
    }
  }

  function stop() {
    if (!active) return;
    active = false;
    stopSpeech();
    clearStage();
    dom.overlay.classList.add("hidden");
    const cb = onCompleteCb;
    onCompleteCb = null;
    if (cb) cb();
  }

  return {
    init,
    start,
    update,
    stop,
    isActive: () => active
  };
})();
