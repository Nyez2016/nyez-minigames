(() => {
  'use strict';

  const STORAGE_FAVS = 'nyez_hub_favorites_v1';
  const STORAGE_PLAYS = 'nyez_hub_plays_v1';
  const STORAGE_RECENT = 'nyez_hub_recent_v1';

  const GAMES = [
    {
      id: 'flight_simulator',
      title: 'Skyline Flight Sim 3D',
      folder: 'flight_simulator',
      thumb: 'thumbnails/flight_simulator.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'arcade'],
      genre: '3D Flight Simulator',
      rating: '99%',
      tagline: 'Fly a glossy clearcoat sport aircraft over smooth emerald islands with realistic HDR sky lighting & 4 times of day.',
      description: 'Take off over a sunlit coastal archipelago with realistic PBR reflections, shimmering ocean waves, a spinning lighthouse beam, runway beacons, and 4 live Time-of-Day lighting presets. Race the 12-Ring Sky Challenge or cruise freely.',
      controls: 'W/S Pitch • A/D Bank & Turn • Shift/E & Ctrl/Q Throttle • Space Boost • C Camera • T Sky',
    },
    {
      id: 'power_wash_sim',
      title: 'Hydro Shine 3D',
      folder: 'power_wash_sim',
      thumb: 'thumbnails/power_wash_sim.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'arcade'],
      genre: '3D Power-Wash Simulator',
      rating: '99%',
      tagline: 'Blast away grime in real time from smooth clearcoat sports cars, marble fountains & lunar capsules until they gleam.',
      description: 'Step into a sunlit Mediterranean courtyard with studio-grade PBR reflections. Switch between 0° Turbo, 25° Balanced, and 45° Wide Fan nozzles to wash 4 ultra-smooth 3D restoration jobs to 100% showroom shine and upgrade your pump.',
      controls: 'Left-Click Spray • Right-Drag / WASD Orbit • Scroll Zoom • 1–3 Nozzles • Tab Dirt Scan',
    },
    {
      id: 'aquarium_architect',
      title: 'Reef Sanctuary 3D',
      folder: 'aquarium_architect',
      thumb: 'thumbnails/aquarium_architect.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'arcade'],
      genre: '3D Aquarium Simulator',
      rating: '98%',
      tagline: 'Build a crystal-glass 3D reef tank with animated water caustics, silky fish schools & 4 live LED lighting moods.',
      description: 'Relax with a luxury rimless 3D glass aquarium on a warm walnut cabinet. Drop food pellets for smooth high-poly tropical fish and glowing jellyfish, place coral arches and pearl clams, switch LED reef lighting, and snap Photo Mode views.',
      controls: 'Click Tank Feed • Drag Orbit • Scroll Zoom • Space Drop Food • H Photo Mode',
    },
    {
      id: 'napoleon_game',
      title: 'Napoleon 3D',
      folder: 'napoleon_game',
      thumb: 'thumbnails/napoleon_game.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'action', 'strategy'],
      genre: '3D Historical Action',
      rating: '98%',
      tagline: 'Chronicles of an Emperor (1769–1821) — lead 3D Napoleonic battles with Imperial Focus slow-motion & artillery.',
      description: 'Experience epic 3D WebGL Napoleonic campaigns across iconic historical eras with cinematic framing, Imperial Focus dead-eye aiming, melee & musket combat, and battlefield tactics.',
      controls: 'WASD Move • Mouse Aim/Fire • Shift Sprint • Q/F Imperial Focus • E Interact',
    },
    {
      id: 'bistro_blitz',
      title: 'Bistro Blitz 3D',
      folder: 'bistro_blitz',
      thumb: 'thumbnails/bistro_blitz.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'arcade', 'strategy'],
      genre: '3D Cooking Rush',
      rating: '98%',
      tagline: 'Sizzle 3D burgers, dip golden fries, pour fizzy cola & serve hungry diner guests for mega combos.',
      description: 'Run a buzzing 3D retro-modern diner! Grill patties to perfection without burning them, stack 3D burger layers on the cutting board, fry golden fries, pour fizzy sodas, and chain fast orders across a 3-Day Campaign or Endless Blitz with kitchen upgrades.',
      controls: 'Click 3D stations/guests or press G, B/P/C/L/T, F, D, 1–4',
    },
    {
      id: 'skyward_dash',
      title: 'Skyward Dash 3D',
      folder: 'skyward_dash',
      thumb: 'thumbnails/skyward_dash.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'action', 'arcade'],
      genre: '3D Precision Platformer',
      rating: '97%',
      tagline: 'Wall-kick, bounce off coil springs, and chain 8-way air dashes through cyan crystals across 10 summit trials.',
      description: 'Ascend 10 handcrafted 3D twilight mountain stages inspired by precision platformers. Master coyote-time jumps, wall-kicks, crumbling sandstone bridges, moving hover rails, and glowing cyan dash crystals that grant bonus midair dashes.',
      controls: 'A/D or Arrows Move • Space/Z/W Jump • Shift/X/K 8-Way Dash',
    },
    {
      id: 'orbital_defense',
      title: 'Orbital Defense 3D',
      folder: 'orbital_defense',
      thumb: 'thumbnails/orbital_defense.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'strategy'],
      genre: '3D Sci-Fi Tower Defense',
      rating: '96%',
      tagline: 'Build & upgrade 3D laser turrets, plasma mortars, cryo prisms & railguns on a floating orbital station.',
      description: 'Defend the Reactor Core across two tactical space-station sectors against 15 waves of drones, walkers, shielded cruisers, and Boss Dreadnoughts. Orbit and zoom the 3D camera, upgrade turrets to Level 3, and call early waves for bonus credits.',
      controls: 'Left-Click place/select • 1–4 Turrets • Right-Drag / Q/E Orbit • Scroll Zoom',
    },
    {
      id: 'deep_sea_catch',
      title: 'Deep Sea Catch 3D',
      folder: 'deep_sea_catch',
      thumb: 'thumbnails/deep_sea_catch.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'sim', 'arcade', 'strategy'],
      genre: '3D Fishing & Exploration',
      rating: '97%',
      tagline: 'Sail sunny 3D waves, dive 900m down to glowing abyssal vents, reel 20 3D fish species & upgrade your gear.',
      description: 'Cast your line from a bobbing 3D fishing boat and steer your glowing lure through 4 ocean zones — from Sunlit Reef to the Abyssal Vent. Dodge electric jellyfish, beat the tension-bar reeling minigame, fill your 20-species Fishpedia, and upgrade rod, depth & luck.',
      controls: 'Hold Space/Click Cast & Reel • Mouse or A/D Steer • S Dive Faster',
    },
    {
      id: 'MineCraft_yBeta',
      title: 'MineCraft yBeta',
      folder: 'MineCraft_yBeta',
      thumb: 'thumbnails/MineCraft_yBeta.jpg',
      is3D: true,
      featured: true,
      categories: ['3d', 'strategy', 'arcade'],
      genre: '3D Voxel Sandbox',
      rating: '98%',
      tagline: 'Explore procedural 3D voxel worlds, mine blocks, craft gear, build villages & survive the night.',
      description: 'Dive into a full 3D WebGL voxel world right in your browser. Explore terrain, mine resources, place blocks, manage your inventory, and build anything you imagine in Survival or Creative play.',
      controls: 'WASD Move • Mouse Look • Left-Click Mine • Right-Click Place • 1–9 Hotbar',
    },
    {
      id: 'roblox_Yrivals',
      title: 'Rivals Arena 3D',
      folder: 'roblox_Yrivals',
      thumb: 'thumbnails/roblox_Yrivals.jpg',
      is3D: true,
      featured: false,
      categories: ['3d', 'action'],
      genre: '3D Arena FPS',
      rating: '96%',
      tagline: 'Fast-paced 3D 1v1 competitive arena shooter with custom loadouts, weapon skins & smart duel bots.',
      description: 'Jump into high-speed 3D arena duels with an arsenal of primary weapons, sidearms, melees, and utility gear. Outmaneuver bots or friends across sleek multi-level arenas with jump pads and crisp gunplay.',
      controls: 'WASD Move • Mouse Aim/Shoot • Space Jump • R Reload • 1–4 Weapons',
    },
    {
      id: 'escape_Northkorea_sim',
      title: 'Escape North Korea',
      folder: 'escape_Northkorea_sim',
      thumb: 'thumbnails/escape_Northkorea_sim.jpg',
      is3D: true,
      featured: false,
      categories: ['3d', 'action'],
      genre: '3D Stealth-Action',
      rating: '95%',
      tagline: 'First-person 3D stealth-action survival escape across Camp 14, villages, and guarded river borders.',
      description: 'Sneak through tall grass, scavenge supplies and cash, unlock weapons, manage stamina and day/night cycles, and evade patrol guards across intense multi-stage first-person 3D escape zones.',
      controls: 'WASD Move • Shift Sprint • C Crouch • Mouse Aim/Shoot • E Interact',
    },
    {
      id: 'legends_battle',
      title: 'Legends Arena 3D',
      folder: 'legends_battle',
      thumb: 'thumbnails/legends_battle.jpg',
      is3D: true,
      featured: false,
      categories: ['3d', 'action'],
      genre: '3D Mythic Brawler',
      rating: '95%',
      tagline: 'Command legendary mythological heroes in explosive 3D arena clashes with signature ultimate abilities.',
      description: 'Choose from iconic mythological fighters in a 3D Three.js battle arena. Unleash combos, elemental skills, and team synergy against AI rivals in fast-paced heroic combat.',
      controls: 'WASD Move • Mouse / Skills Q/E/R Attack & Ultimates • Space Dash',
    },
    {
      id: 'sim_wars',
      title: 'Plastic Front 3D',
      folder: 'sim_wars',
      thumb: 'thumbnails/sim_wars.jpg',
      is3D: true,
      featured: false,
      categories: ['3d', 'sim', 'strategy'],
      genre: '3D Toy War Sim',
      rating: '96%',
      tagline: 'Deploy green vs. tan plastic toy soldiers, tanks & choppers in huge tabletop desk battles.',
      description: 'Build custom toy-army formations on a sunlit bedroom desk battlefield! Command infantry squads, armor, and air support in real-time 3D miniature warfare.',
      controls: 'Mouse Deploy & Orbit Camera • Toolbar Select Units & Battle Controls',
    },
    {
      id: 'neon_drift_racer',
      title: 'Neon Drift',
      folder: 'neon_drift_racer',
      thumb: 'thumbnails/neon_drift_racer.jpg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Arcade Drift Racer',
      rating: '94%',
      tagline: 'Slide around glowing synthwave hairpins to charge 3-tier turbo boosts and outrace 3 AI rivals.',
      description: 'Burn neon rubber across 3 circuits (Neon Loop, Cyber Circuit, Hyper Figure-8). Hold drift around corners to charge tiered nitro bursts, hit speed pads, and shatter track lap records.',
      controls: 'WASD / Arrows Drive • Space / Shift Drift & Boost • R Restart',
    },
    {
      id: 'crypt_survivor',
      title: 'Crypt Survivor',
      folder: 'crypt_survivor',
      thumb: 'thumbnails/crypt_survivor.jpg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Roguelite Survivor',
      rating: '95%',
      tagline: 'Weave through gothic monster hordes, scoop XP gems & draft overpowered arcane weapon builds.',
      description: 'Survive endless waves of slimes, skeletons, bats, chargers, and boss Necromancers. Combine auto-firing Arcane Bolts, Orbiting Blades, Chain Lightning, Fire Nova, and Frost Shards into unstoppable builds.',
      controls: 'WASD / Arrows Move (or M Mouse-Follow) • Space Dash • 1–3 Pick Upgrade',
    },
    {
      id: 'cosmos_golf',
      title: 'Cosmos Golf',
      folder: 'cosmos_golf',
      thumb: 'thumbnails/cosmos_golf.jpg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'strategy'],
      genre: 'Gravity Mini-Golf',
      rating: '94%',
      tagline: 'Slingshot your golf ball through real planetary gravity wells, warp portals & asteroid bumpers.',
      description: 'Master 12 handcrafted deep-space courses using a live Newtonian gravity trajectory preview. Curve orbital shots around ringed planets, ride boost rings, hop through portals, and avoid black holes.',
      controls: 'Click & Drag Back Slingshot (or Arrows + Space) • R Reset Shot',
    },
    {
      id: 'hex_conquest',
      title: 'Hex Conquest',
      folder: 'hex_conquest',
      thumb: 'thumbnails/hex_conquest.jpg',
      is3D: false,
      featured: false,
      categories: ['strategy'],
      genre: 'Hex Strategy',
      rating: '93%',
      tagline: 'Expand your island empire across procedural hex maps with dice battles, farms, forts & smart AI.',
      description: 'Outsmart 3 rival factions on Small, Medium, or Large procedural archipelagos. Attack bordering hexes, reinforce frontlines, build Farms for gold income, fortify borders with Forts, and conquer the map.',
      controls: 'Click Hexes to Attack/Reinforce • R Recruit • F Farm • B Fort • Space End Turn',
    },
  ];

  // State
  let activeCategory = 'all';
  let searchQuery = '';
  let sortMode = 'featured';
  let heroIdx = 0;
  let heroTimer = null;
  let activeModalGame = null;

  const featuredGames = GAMES.filter((g) => g.featured);

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  let favorites = new Set(loadJSON(STORAGE_FAVS, []));
  let playCounts = loadJSON(STORAGE_PLAYS, {});
  let recentIds = loadJSON(STORAGE_RECENT, []);

  // DOM refs
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const randomGameBtn = document.getElementById('randomGameBtn');
  const totalGamesPill = document.getElementById('totalGamesPill');
  const categoryTabs = document.getElementById('categoryTabs');
  const sortSelect = document.getElementById('sortSelect');
  const recentSection = document.getElementById('recentSection');
  const recentRow = document.getElementById('recentRow');
  const clearRecentBtn = document.getElementById('clearRecentBtn');
  const gamesGrid = document.getElementById('gamesGrid');
  const gridHeading = document.getElementById('gridHeading');
  const resultMeta = document.getElementById('resultMeta');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');

  // Hero refs
  const heroBg = document.getElementById('heroBg');
  const heroBadges = document.getElementById('heroBadges');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const heroDetailsBtn = document.getElementById('heroDetailsBtn');
  const heroDots = document.getElementById('heroDots');
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');

  // Modal refs
  const detailModal = document.getElementById('detailModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalThumb = document.getElementById('modalThumb');
  const modalBadges = document.getElementById('modalBadges');
  const modalTitle = document.getElementById('modalTitle');
  const modalCreator = document.getElementById('modalCreator');
  const modalDesc = document.getElementById('modalDesc');
  const modalControls = document.getElementById('modalControls');
  const modalGenre = document.getElementById('modalGenre');
  const modalPlays = document.getElementById('modalPlays');
  const modalPlayBtn = document.getElementById('modalPlayBtn');
  const modalNewTabBtn = document.getElementById('modalNewTabBtn');
  const modalFavBtn = document.getElementById('modalFavBtn');
  const modalFavIcon = document.getElementById('modalFavIcon');
  const modalFavLabel = document.getElementById('modalFavLabel');

  function gameUrl(game) {
    return `./${game.folder}/index.html`;
  }

  function recordPlay(gameId) {
    playCounts[gameId] = (playCounts[gameId] || 0) + 1;
    saveJSON(STORAGE_PLAYS, playCounts);
    recentIds = [gameId, ...recentIds.filter((id) => id !== gameId)].slice(0, 6);
    saveJSON(STORAGE_RECENT, recentIds);
  }

  function toggleFavorite(gameId) {
    if (favorites.has(gameId)) {
      favorites.delete(gameId);
    } else {
      favorites.add(gameId);
    }
    saveJSON(STORAGE_FAVS, Array.from(favorites));
    renderGrid();
    if (activeModalGame && activeModalGame.id === gameId) {
      syncModalFav(gameId);
    }
  }

  // ==================== HERO CAROUSEL ====================
  function renderHeroDots() {
    heroDots.innerHTML = '';
    featuredGames.forEach((g, idx) => {
      const dot = document.createElement('button');
      dot.className = 'hero-dot' + (idx === heroIdx ? ' active' : '');
      dot.setAttribute('aria-label', `Feature ${g.title}`);
      dot.addEventListener('click', () => {
        heroIdx = idx;
        renderHero();
        resetHeroTimer();
      });
      heroDots.appendChild(dot);
    });
  }

  function renderHero() {
    const g = featuredGames[heroIdx] || GAMES[0];
    heroBg.style.backgroundImage = `url('${g.thumb}')`;
    heroTitle.textContent = g.title;
    heroDesc.textContent = g.tagline;
    heroPlayBtn.href = gameUrl(g);
    heroPlayBtn.onclick = () => recordPlay(g.id);
    heroDetailsBtn.onclick = () => openModal(g);

    heroBadges.innerHTML = `
      <span class="badge badge-featured">★ Featured</span>
      <span class="badge ${g.is3D ? 'badge-3d' : 'badge-2d'}">${g.is3D ? '3D World' : '2D Arcade'}</span>
      <span class="badge badge-genre">${g.genre}</span>
    `;

    Array.from(heroDots.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === heroIdx);
    });
  }

  function resetHeroTimer() {
    if (heroTimer) clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      if (!detailModal.classList.contains('hidden')) return;
      heroIdx = (heroIdx + 1) % featuredGames.length;
      renderHero();
    }, 6500);
  }

  // ==================== RECENT SHELF ====================
  function renderRecent() {
    const recentGames = recentIds
      .map((id) => GAMES.find((g) => g.id === id))
      .filter(Boolean);

    if (recentGames.length === 0) {
      recentSection.classList.add('hidden');
      return;
    }

    recentSection.classList.remove('hidden');
    recentRow.innerHTML = '';
    recentGames.forEach((g) => {
      const a = document.createElement('a');
      a.className = 'recent-pill-card';
      a.href = gameUrl(g);
      a.innerHTML = `
        <img class="recent-thumb" src="${g.thumb}" alt="${g.title}" loading="lazy" />
        <div class="recent-info">
          <div class="recent-title">${g.title}</div>
          <div class="recent-sub">${g.genre} • ${playCounts[g.id] || 1} play${(playCounts[g.id] || 1) === 1 ? '' : 's'}</div>
        </div>
      `;
      a.addEventListener('click', () => recordPlay(g.id));
      recentRow.appendChild(a);
    });
  }

  // ==================== DISCOVER GRID ====================
  function getFilteredGames() {
    const q = searchQuery.trim().toLowerCase();
    let list = GAMES.filter((g) => {
      if (activeCategory === 'favorites' && !favorites.has(g.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'favorites') {
        if (!g.categories.includes(activeCategory)) return false;
      }
      if (q) {
        const hay = `${g.title} ${g.genre} ${g.tagline} ${g.description} ${g.is3D ? '3d' : '2d'}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === '3d') {
      list = [...list].sort((a, b) => Number(b.is3D) - Number(a.is3D) || a.title.localeCompare(b.title));
    } else if (sortMode === 'az') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortMode === 'played') {
      list = [...list].sort((a, b) => (playCounts[b.id] || 0) - (playCounts[a.id] || 0));
    }
    return list;
  }

  function renderGrid() {
    const list = getFilteredGames();
    gamesGrid.innerHTML = '';

    const catTitles = {
      all: 'Discover All Experiences',
      '3d': '3D Worlds',
      sim: '3D Realistic Simulators',
      action: 'Action & FPS',
      strategy: 'Strategy & Sim',
      arcade: 'Arcade & Chill',
      favorites: 'Your Favorites',
    };
    gridHeading.textContent = searchQuery.trim()
      ? `Search: "${searchQuery.trim()}"`
      : catTitles[activeCategory] || 'Discover Experiences';
    resultMeta.textContent = `Showing ${list.length} of ${GAMES.length} games`;

    if (list.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    list.forEach((g) => {
      const isFav = favorites.has(g.id);
      const plays = playCounts[g.id] || 0;

      const card = document.createElement('article');
      card.className = 'game-card';
      card.tabIndex = 0;
      card.setAttribute('aria-label', `${g.title} — ${g.genre}`);

      card.innerHTML = `
        <div class="card-media">
          <img src="${g.thumb}" alt="${g.title} cover art" loading="lazy" />
          <div class="card-top-badges">
            <span class="dim-pill ${g.is3D ? 'is-3d' : 'is-2d'}">${g.is3D ? '3D' : '2D'}</span>
            <button class="card-fav-btn ${isFav ? 'active' : ''}" type="button" title="${isFav ? 'Remove favorite' : 'Add to favorites'}" aria-label="Favorite ${g.title}">
              ${isFav ? '♥' : '♡'}
            </button>
          </div>
          <div class="card-media-overlay">
            <a class="card-quick-play" href="${gameUrl(g)}">▶ PLAY</a>
          </div>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h3 class="card-title">${g.title}</h3>
          </div>
          <p class="card-tagline">${g.tagline}</p>
          <div class="card-meta-row">
            <span class="card-genre">${g.genre}</span>
            <span class="card-rating">★ ${g.rating}${plays > 0 ? ` · ${plays}▶` : ''}</span>
          </div>
        </div>
      `;

      const favBtn = card.querySelector('.card-fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(g.id);
      });

      const quickPlay = card.querySelector('.card-quick-play');
      quickPlay.addEventListener('click', (e) => {
        e.stopPropagation();
        recordPlay(g.id);
      });

      card.addEventListener('click', () => openModal(g));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(g);
        }
      });

      gamesGrid.appendChild(card);
    });
  }

  // ==================== DETAIL MODAL ====================
  function syncModalFav(gameId) {
    const isFav = favorites.has(gameId);
    modalFavBtn.classList.toggle('active', isFav);
    modalFavIcon.textContent = isFav ? '♥' : '♡';
    modalFavLabel.textContent = isFav ? 'Favorited' : 'Favorite';
  }

  function openModal(game) {
    activeModalGame = game;
    modalThumb.src = game.thumb;
    modalThumb.alt = `${game.title} cover art`;
    modalTitle.textContent = game.title;
    modalCreator.textContent = `By Nyez Studio • ${game.is3D ? '3D WebGL Experience' : 'HTML5 Arcade Experience'}`;
    modalDesc.textContent = game.description;
    modalControls.textContent = game.controls;
    modalGenre.textContent = game.genre;
    modalPlays.textContent = String(playCounts[game.id] || 0);

    modalBadges.innerHTML = `
      <span class="badge ${game.is3D ? 'badge-3d' : 'badge-2d'}">${game.is3D ? '3D World' : '2D Arcade'}</span>
      <span class="badge badge-genre">${game.genre}</span>
    `;

    const url = gameUrl(game);
    modalPlayBtn.href = url;
    modalNewTabBtn.href = url;
    modalPlayBtn.onclick = () => recordPlay(game.id);
    modalNewTabBtn.onclick = () => {
      recordPlay(game.id);
      renderRecent();
      renderGrid();
      modalPlays.textContent = String(playCounts[game.id] || 0);
    };

    syncModalFav(game.id);
    detailModal.classList.remove('hidden');
  }

  function closeModal() {
    detailModal.classList.add('hidden');
    activeModalGame = null;
  }

  // ==================== EVENTS ====================
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle('hidden', !searchQuery);
    renderGrid();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    searchInput.focus();
    renderGrid();
  });

  categoryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    categoryTabs.querySelectorAll('.tab').forEach((t) => {
      const on = t === btn;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    renderGrid();
  });

  sortSelect.addEventListener('change', () => {
    sortMode = sortSelect.value;
    renderGrid();
  });

  resetFiltersBtn.addEventListener('click', () => {
    activeCategory = 'all';
    searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    categoryTabs.querySelectorAll('.tab').forEach((t) => {
      const on = t.dataset.cat === 'all';
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    renderGrid();
  });

  randomGameBtn.addEventListener('click', () => {
    const g = GAMES[Math.floor(Math.random() * GAMES.length)];
    openModal(g);
  });

  clearRecentBtn.addEventListener('click', () => {
    recentIds = [];
    saveJSON(STORAGE_RECENT, recentIds);
    renderRecent();
  });

  heroPrev.addEventListener('click', () => {
    heroIdx = (heroIdx - 1 + featuredGames.length) % featuredGames.length;
    renderHero();
    resetHeroTimer();
  });

  heroNext.addEventListener('click', () => {
    heroIdx = (heroIdx + 1) % featuredGames.length;
    renderHero();
    resetHeroTimer();
  });

  modalCloseBtn.addEventListener('click', closeModal);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeModal();
  });
  modalFavBtn.addEventListener('click', () => {
    if (activeModalGame) toggleFavorite(activeModalGame.id);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.classList.contains('hidden')) {
      closeModal();
      return;
    }
    if (e.key === '/' && document.activeElement !== searchInput && detailModal.classList.contains('hidden')) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  // Init
  totalGamesPill.textContent = `${GAMES.length} Games`;
  renderHeroDots();
  renderHero();
  resetHeroTimer();
  renderRecent();
  renderGrid();
})();
