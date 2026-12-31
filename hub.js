(() => {
  'use strict';

  const STORAGE_FAVS = 'nyez_hub_favorites_v1';
  const STORAGE_PLAYS = 'nyez_hub_plays_v1';
  const STORAGE_RECENT = 'nyez_hub_recent_v1';

  const GAMES = [
    {
      id: 'flight_simulator',
      title: 'Skyline Flight Sim 3D',
      folder: 'minigames/flight_simulator',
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
      folder: 'minigames/power_wash_sim',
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
      folder: 'minigames/aquarium_architect',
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
      folder: 'minigames/bistro_blitz',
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
      folder: 'minigames/skyward_dash',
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
      folder: 'minigames/orbital_defense',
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
      folder: 'minigames/deep_sea_catch',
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
      folder: 'minigames/neon_drift_racer',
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
      folder: 'minigames/crypt_survivor',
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
      folder: 'minigames/cosmos_golf',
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
      folder: 'minigames/hex_conquest',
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
    {
      id: 'neon_snake',
      title: 'Neon Snake',
      folder: 'minigames/neon_snake',
      thumb: 'thumbnails/neon_snake.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Arcade Classic',
      rating: '96%',
      tagline: 'Slither through a glowing cyber grid, devour neon orbs & grow without hitting your own trail.',
      description: 'Classic arcade snake reimagined with smooth glow trails, escalating speed, combo apples, and instant Web Audio feedback.',
      controls: 'WASD / Arrows Move • R Restart',
    },
    {
      id: 'brick_breaker',
      title: 'Brick Breaker Neon',
      folder: 'minigames/brick_breaker',
      thumb: 'thumbnails/brick_breaker.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Brick Arcade',
      rating: '95%',
      tagline: 'Smash luminous brick fortresses with a glowing energy paddle and explosive combo chains.',
      description: 'Deflect the plasma orb across multi-row neon brick stages, nail sharp edge shots, and clear escalating levels.',
      controls: 'Mouse or A/D Move Paddle • Space Launch',
    },
    {
      id: 'space_invaders',
      title: 'Galactic Invaders',
      folder: 'minigames/space_invaders',
      thumb: 'thumbnails/space_invaders.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'action'],
      genre: 'Retro Shooter',
      rating: '96%',
      tagline: 'Blast descending alien armadas behind destructible plasma shields before they reach orbit.',
      description: 'Defend Earth from marching pixel-style invader waves that accelerate as their ranks thin out.',
      controls: 'A/D or Arrows Move • Space Fire Laser',
    },
    {
      id: 'asteroid_blaster',
      title: 'Asteroid Blaster',
      folder: 'minigames/asteroid_blaster',
      thumb: 'thumbnails/asteroid_blaster.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'action'],
      genre: 'Vector Space',
      rating: '95%',
      tagline: 'Thrust, rotate, and shatter drifting asteroid fields into glowing debris in deep space.',
      description: 'Pilot an inertia-driven vector starfighter with wrap-around space physics and rapid plasma cannons.',
      controls: 'A/D Rotate • W Thrust • Space Shoot',
    },
    {
      id: 'flappy_cyber',
      title: 'Flappy Cyber',
      folder: 'minigames/flappy_cyber',
      thumb: 'thumbnails/flappy_cyber.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'One-Button Arcade',
      rating: '94%',
      tagline: 'Tap to jet-boost a cyber drone through glowing neon laser gates for endless high-score streaks.',
      description: 'Precision rhythm-flying through tight glowing cyber gates with smooth gravity and instant retries.',
      controls: 'Click / Space / Up Flap',
    },
    {
      id: 'dino_runner',
      title: 'Cyber Dino Run',
      folder: 'minigames/dino_runner',
      thumb: 'thumbnails/dino_runner.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Endless Runner',
      rating: '95%',
      tagline: 'Sprint across a neon desert skyline, leaping over cyber cacti and ducking swooping drones.',
      description: 'Fast-paced endless runner with accelerating speed, responsive jump arcs, and high-score tracking.',
      controls: 'Space / Up Jump • Down Duck',
    },
    {
      id: 'pac_maze',
      title: 'Neon Pac Maze',
      folder: 'minigames/pac_maze',
      thumb: 'thumbnails/pac_maze.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Maze Chase',
      rating: '96%',
      tagline: 'Chomp every glowing energy dot, grab power orbs & turn the tables on 4 hunting neon ghosts.',
      description: 'Navigate a classic neon labyrinth, outsmart roaming ghosts, and chain power-pellet chases for huge points.',
      controls: 'WASD / Arrow Keys Steer',
    },
    {
      id: 'frogger_highway',
      title: 'Neon Hopper',
      folder: 'minigames/frogger_highway',
      thumb: 'thumbnails/frogger_highway.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Road & River',
      rating: '94%',
      tagline: 'Leap across bustling cyber traffic and drifting river logs to reach the safe lily pads.',
      description: 'Time every hop through multi-speed traffic lanes and floating river platforms to advance stages.',
      controls: 'WASD / Arrow Keys Hop',
    },
    {
      id: 'pong_cyber',
      title: 'Cyber Pong',
      folder: 'minigames/pong_cyber',
      thumb: 'thumbnails/pong_cyber.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'sports'],
      genre: 'Arcade Versus',
      rating: '93%',
      tagline: 'Outplay a razor-sharp neon AI paddle with angled spin shots in a glowing synth court.',
      description: 'First to 7 wins! Hit off the paddle edges to send blistering diagonal plasma rallies past your rival.',
      controls: 'Mouse or W/S / Arrows Move Paddle',
    },
    {
      id: 'missile_shield',
      title: 'Missile Shield',
      folder: 'minigames/missile_shield',
      thumb: 'thumbnails/missile_shield.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'action'],
      genre: 'Defense Arcade',
      rating: '95%',
      tagline: 'Intercept incoming meteor warheads with timed anti-air shockwaves to protect 6 neon cities.',
      description: 'Click anywhere in the night sky to launch interceptor bursts and trigger chain-reaction explosions.',
      controls: 'Click Sky Launch Interceptor',
    },
    {
      id: 'whack_a_bot',
      title: 'Whack-a-Bot',
      folder: 'minigames/whack_a_bot',
      thumb: 'thumbnails/whack_a_bot.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Reflex Arcade',
      rating: '93%',
      tagline: 'Bonk popping rogue cyber-bots & golden bonus units before the 30-second timer hits zero!',
      description: 'Test your lightning reflexes across a 3x3 cyber pod grid while avoiding decoy red hazard bots.',
      controls: 'Click / Tap Popping Bots',
    },
    {
      id: 'fruit_slicer',
      title: 'Katana Fruit Slice',
      folder: 'minigames/fruit_slicer',
      thumb: 'thumbnails/fruit_slicer.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Blade Arcade',
      rating: '95%',
      tagline: 'Swipe your glowing blade across flying melons, citrus & berries while dodging explosive bombs!',
      description: 'Chain multi-fruit katana combos in midair with juicy neon splash particles and escalating waves.',
      controls: 'Click & Drag Swipe Blade',
    },
    {
      id: 'cannon_blaster',
      title: 'Siege Cannon',
      folder: 'minigames/cannon_blaster',
      thumb: 'thumbnails/cannon_blaster.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'puzzle'],
      genre: 'Physics Arcade',
      rating: '94%',
      tagline: 'Adjust angle and power to blast stacked fortress towers and knock every target off the ledge.',
      description: 'Satisfying parabolic artillery shots across escalating structural layouts with live trajectory previews.',
      controls: 'Mouse Aim & Click Fire',
    },
    {
      id: 'bubble_shooter',
      title: 'Prism Bubble Pop',
      folder: 'minigames/bubble_shooter',
      thumb: 'thumbnails/bubble_shooter.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'puzzle'],
      genre: 'Bubble Arcade',
      rating: '95%',
      tagline: 'Bank glowing neon bubbles off walls to match 3+ colors and drop huge hanging clusters.',
      description: 'Precision aim-and-bounce bubble shooter with colorful cascades and rising pressure.',
      controls: 'Mouse Aim • Click Shoot Bubble',
    },
    {
      id: 'helicopter_cave',
      title: 'Cave Chopper',
      folder: 'minigames/helicopter_cave',
      thumb: 'thumbnails/helicopter_cave.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Tunnel Flyer',
      rating: '94%',
      tagline: 'Hold to climb, release to dive through a twisting neon cavern dodging rocky pillars!',
      description: 'Classic one-button helicopter tunnel survival with silky thrust physics and glowing thruster trails.',
      controls: 'Hold Click / Space Thrust Up',
    },
    {
      id: 'prism_tetris',
      title: 'Prism Stacker',
      folder: 'minigames/prism_tetris',
      thumb: 'thumbnails/prism_tetris.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle', 'arcade'],
      genre: 'Falling Blocks',
      rating: '97%',
      tagline: 'Rotate & hard-drop luminous tetromino prisms to clear lines and score massive Tetris combos.',
      description: 'Silky falling-block puzzler with ghost landing preview, next-piece display, and escalating speed levels.',
      controls: 'Left/Right Move • Up Rotate • Down Soft Drop • Space Hard Drop',
    },
    {
      id: 'puzzle_2048',
      title: 'Neon 2048',
      folder: 'minigames/puzzle_2048',
      thumb: 'thumbnails/puzzle_2048.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Number Puzzle',
      rating: '96%',
      tagline: 'Slide glowing power-of-two tiles together to forge the coveted 2048 prism and beyond!',
      description: 'Addictive tile-merging brain teaser with crisp glowing color tiers and instant keyboard play.',
      controls: 'WASD / Arrow Keys Slide Tiles',
    },
    {
      id: 'minesweeper_pro',
      title: 'Cyber Minesweeper',
      folder: 'minigames/minesweeper_pro',
      thumb: 'thumbnails/minesweeper_pro.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle', 'strategy'],
      genre: 'Logic Deduction',
      rating: '95%',
      tagline: 'Uncover safe cyber sectors, flag hidden mines with right-click & sweep the entire grid.',
      description: 'Classic logic minefield with guaranteed safe first click, zero-cascade flood reveals, and timer tracking.',
      controls: 'Left-Click Reveal • Right-Click Flag Mine',
    },
    {
      id: 'sudoku_zen',
      title: 'Sudoku Zen',
      folder: 'minigames/sudoku_zen',
      thumb: 'thumbnails/sudoku_zen.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Number Logic',
      rating: '95%',
      tagline: 'Fill every 9x9 row, column, and 3x3 box with digits 1-9 in a calm glowing neon grid.',
      description: 'Hand-verified Sudoku puzzles with instant conflict highlights, number pad controls, and fresh boards.',
      controls: 'Click Cell + Press 1-9 (or Number Pad)',
    },
    {
      id: 'memory_match',
      title: 'Neon Memory Flip',
      folder: 'minigames/memory_match',
      thumb: 'thumbnails/memory_match.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Memory Puzzle',
      rating: '94%',
      tagline: 'Flip glowing neon cards to pair matching icons in the fewest moves possible!',
      description: 'Train your visual memory across 16 crisp icon cards with combo streak audio and best-move tracking.',
      controls: 'Click Cards to Flip & Match',
    },
    {
      id: 'sliding_15',
      title: 'Quantum 15-Slide',
      folder: 'minigames/sliding_15',
      thumb: 'thumbnails/sliding_15.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Tile Slider',
      rating: '93%',
      tagline: 'Slide numbered cyber tiles into the open slot to restore 1 through 15 in perfect order.',
      description: 'Guaranteed-solvable shuffled 4x4 sliding puzzles with smooth clicks and move counter.',
      controls: 'Click Adjacent Tiles to Slide',
    },
    {
      id: 'lights_out',
      title: 'Lights Out Matrix',
      folder: 'minigames/lights_out',
      thumb: 'thumbnails/lights_out.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Logic Matrix',
      rating: '94%',
      tagline: 'Toggle any node to flip its cross neighbors — extinguish every glowing panel on the 5x5 board!',
      description: 'Deceptively deep parity puzzle with guaranteed solvable boards and escalating stage challenges.',
      controls: 'Click Nodes to Toggle Cross Neighbors',
    },
    {
      id: 'word_guess',
      title: 'LexiPulse 5',
      folder: 'minigames/word_guess',
      thumb: 'thumbnails/word_guess.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Word Puzzle',
      rating: '96%',
      tagline: 'Crack the secret 5-letter word in 6 tries using green and gold letter clues!',
      description: 'Play unlimited rounds of 5-letter word deduction with full keyboard and on-screen key support.',
      controls: 'Type Letters • Enter Submit • Backspace Erase',
    },
    {
      id: 'simon_pulse',
      title: 'Simon Pulse',
      folder: 'minigames/simon_pulse',
      thumb: 'thumbnails/simon_pulse.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle', 'arcade'],
      genre: 'Audio Memory',
      rating: '94%',
      tagline: 'Watch & listen to the 4 glowing synth pads, then repeat increasingly long musical sequences!',
      description: 'Web Audio synth-powered memory challenge that tests your sight and ear with every added beat.',
      controls: 'Click 4 Glowing Pads (or Keys 1-4)',
    },
    {
      id: 'pipe_flow',
      title: 'Circuit Pipe Flow',
      folder: 'minigames/pipe_flow',
      thumb: 'thumbnails/pipe_flow.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Rotation Puzzle',
      rating: '95%',
      tagline: 'Rotate glowing neon conduits to route plasma energy smoothly from the Source to the Core.',
      description: 'Satisfying spatial rotation puzzle with live energized flow visuals and multi-level circuits.',
      controls: 'Click Pipe Tiles to Rotate 90°',
    },
    {
      id: 'match3_gems',
      title: 'Crystal Match 3',
      folder: 'minigames/match3_gems',
      thumb: 'thumbnails/match3_gems.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle', 'arcade'],
      genre: 'Gem Swapper',
      rating: '96%',
      tagline: 'Swap sparkling cosmic gems to create 3-in-a-row cascades and rack up chain-reaction multipliers!',
      description: 'Bright, juicy match-3 board with gravity refills, automatic cascade combos, and crisp chime audio.',
      controls: 'Click Two Adjacent Gems to Swap',
    },
    {
      id: 'tower_hanoi',
      title: 'Tower of Hanoi',
      folder: 'minigames/tower_hanoi',
      thumb: 'thumbnails/tower_hanoi.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Classic Logic',
      rating: '93%',
      tagline: 'Transfer the glowing neon disc stack to the right peg without placing a larger disc on a smaller one.',
      description: 'Timeless recursive logic challenge with move counter, optimal par tracking, and crisp stack controls.',
      controls: 'Click Peg to Pick Up & Drop Top Disc',
    },
    {
      id: 'nonogram_pixel',
      title: 'Pixel Nonogram',
      folder: 'minigames/nonogram_pixel',
      thumb: 'thumbnails/nonogram_pixel.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Picross Logic',
      rating: '95%',
      tagline: 'Read row and column number clues to shade cells and unveil hidden neon pixel artwork!',
      description: 'Classic Picross / Nonogram deduction puzzles with left-click fill and right-click X-marking.',
      controls: 'Left-Click Fill • Right-Click Mark X',
    },
    {
      id: 'flood_fill',
      title: 'Chroma Flood',
      folder: 'minigames/flood_fill',
      thumb: 'thumbnails/flood_fill.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle'],
      genre: 'Color Strategy',
      rating: '94%',
      tagline: 'Pick colors to expand your territory from the top-left corner and unify the grid in 22 moves!',
      description: 'Tactical color-flooding puzzle where smart greedy waves conquer the whole 12x12 board.',
      controls: 'Click Color Swatches to Flood Territory',
    },
    {
      id: 'block_blast',
      title: 'Block Blast Grid',
      folder: 'minigames/block_blast',
      thumb: 'thumbnails/block_blast.svg',
      is3D: false,
      featured: false,
      categories: ['puzzle', 'arcade'],
      genre: 'Grid Puzzler',
      rating: '96%',
      tagline: 'Place polyomino block shapes onto an 8x8 board to clear full rows and columns for combo bursts!',
      description: 'Relaxing yet strategic block-placement puzzler with glowing line clears and endless score chasing.',
      controls: 'Click Piece Tray • Click Board to Place',
    },
    {
      id: 'connect_four',
      title: 'Neon Connect 4',
      folder: 'minigames/connect_four',
      thumb: 'thumbnails/connect_four.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Board Strategy',
      rating: '96%',
      tagline: 'Drop glowing discs into the 7x6 grid to line up 4 in a row before the smart AI blocks you!',
      description: 'Classic vertical strategy duel against a tactical AI that spots threats and sets up forks.',
      controls: 'Click Any Column to Drop Disc',
    },
    {
      id: 'tic_tac_ultra',
      title: 'Tic-Tac-Toe Pro',
      folder: 'minigames/tic_tac_ultra',
      thumb: 'thumbnails/tic_tac_ultra.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Classic Duel',
      rating: '93%',
      tagline: 'Challenge an unbeatable-style neon AI in rapid-fire glowing X vs O showdowns.',
      description: 'Sleek cyber Tic-Tac-Toe with animated win lines, streak counter, and instant rematches.',
      controls: 'Click Empty Square to Place X',
    },
    {
      id: 'reversi_pro',
      title: 'Cyber Reversi',
      folder: 'minigames/reversi_pro',
      thumb: 'thumbnails/reversi_pro.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Board Strategy',
      rating: '95%',
      tagline: 'Flank enemy discs to flip entire lines to your color and dominate the 8x8 Othello board!',
      description: 'Classic Reversi / Othello with legal-move indicators, live disc counters, and corner-savvy AI.',
      controls: 'Click Highlighted Cell to Flip Line',
    },
    {
      id: 'checkers_king',
      title: 'Royal Checkers',
      folder: 'minigames/checkers_king',
      thumb: 'thumbnails/checkers_king.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Board Classic',
      rating: '95%',
      tagline: 'Jump opponent pieces, crown golden Kings & clear the board against an active AI opponent.',
      description: 'Full 8x8 Checkers with diagonal moves, multi-capture jumps, crowning kings, and move hints.',
      controls: 'Click Piece • Click Highlighted Square',
    },
    {
      id: 'chess_blitz',
      title: 'Blitz Chess',
      folder: 'minigames/chess_blitz',
      thumb: 'thumbnails/chess_blitz.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Board Strategy',
      rating: '97%',
      tagline: 'Command knights, rooks, bishops & queen in fast-paced tactical Chess against a material-aware AI.',
      description: 'Complete 8x8 browser Chess with legal move highlights, pawn promotion, check detection, and crisp icons.',
      controls: 'Click Piece • Click Highlighted Destination',
    },
    {
      id: 'battleship_fleet',
      title: 'Naval Battleship',
      folder: 'minigames/battleship_fleet',
      thumb: 'thumbnails/battleship_fleet.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Tactical Radar',
      rating: '96%',
      tagline: 'Scan enemy waters, fire radar salvos & sink all 5 hidden warships before the enemy sinks yours!',
      description: 'Dual-grid naval combat with glowing hit explosions, miss splashes, and smart hunting enemy AI.',
      controls: 'Click Enemy Radar Grid to Fire Salvo',
    },
    {
      id: 'blackjack_21',
      title: 'Neon Blackjack 21',
      folder: 'minigames/blackjack_21',
      thumb: 'thumbnails/blackjack_21.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'arcade'],
      genre: 'Card Casino',
      rating: '95%',
      tagline: 'Hit, Stand, or Double Down to beat the dealer to 21 without busting and grow your chip stack!',
      description: 'Clean neon casino Blackjack with crisp playing cards, blackjack payouts, and bankroll tracking.',
      controls: 'Click Hit / Stand / Double / Deal',
    },
    {
      id: 'higher_lower',
      title: 'Hi-Lo Deck Streak',
      folder: 'minigames/higher_lower',
      thumb: 'thumbnails/higher_lower.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'arcade'],
      genre: 'Card Reflex',
      rating: '93%',
      tagline: 'Call whether the next drawn card will be Higher or Lower to build huge multiplier streaks!',
      description: 'Fast-paced card prediction game with smooth reveals, streak scoring, and instant retries.',
      controls: 'Click Higher or Lower Buttons',
    },
    {
      id: 'solitaire_klondike',
      title: 'Klondike Solitaire',
      folder: 'minigames/solitaire_klondike',
      thumb: 'thumbnails/solitaire_klondike.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'puzzle'],
      genre: 'Classic Cards',
      rating: '96%',
      tagline: 'Stack alternating red/black runs and build all 4 suit foundations from Ace to King!',
      description: 'Full playable Klondike Solitaire with draw pile, click-to-move smart targeting, and win celebrations.',
      controls: 'Click Stock to Draw • Click Cards to Move',
    },
    {
      id: 'mancala_stones',
      title: 'Mancala Oasis',
      folder: 'minigames/mancala_stones',
      thumb: 'thumbnails/mancala_stones.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Ancient Strategy',
      rating: '94%',
      tagline: 'Sow glowing gems around the board, land extra turns in your store & capture rival pits!',
      description: 'Ancient Kalah Mancala rules with extra-turn chains, opposite-pit captures, and clever AI.',
      controls: 'Click Your Bottom Pits to Sow Gems',
    },
    {
      id: 'nim_sticks',
      title: 'Neon Nim Duel',
      folder: 'minigames/nim_sticks',
      thumb: 'thumbnails/nim_sticks.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Math Strategy',
      rating: '93%',
      tagline: 'Take 1-3 glowing laser rods from any heap — force your rival to claim the very last rod!',
      description: 'Classic game-theory Nim showdown against an opponent that tests your strategic foresight.',
      controls: 'Click Sticks in Any Row to Remove',
    },
    {
      id: 'gomoku_five',
      title: 'Gomoku 5-in-a-Row',
      folder: 'minigames/gomoku_five',
      thumb: 'thumbnails/gomoku_five.svg',
      is3D: false,
      featured: false,
      categories: ['board', 'strategy'],
      genre: 'Board Strategy',
      rating: '95%',
      tagline: 'Place glowing stones on a 13x13 grid to connect 5 in a row before the AI builds an unstoppable line!',
      description: 'Deep tactical Five-in-a-Row showdown with threat-evaluating AI and gleaming stone visuals.',
      controls: 'Click Grid Intersections to Place Stone',
    },
    {
      id: 'pool_8ball',
      title: 'Neon 8-Ball Pool',
      folder: 'minigames/pool_8ball',
      thumb: 'thumbnails/pool_8ball.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Billiards Physics',
      rating: '96%',
      tagline: 'Aim with live cue guidelines, set shot power & sink glowing solids before pocketing the 8-ball!',
      description: 'Smooth 2D elastic billiards physics on a glowing cyber felt table with crisp pocket collision.',
      controls: 'Click & Drag Back from Cue Ball to Shoot',
    },
    {
      id: 'air_hockey',
      title: 'Cyber Air Hockey',
      folder: 'minigames/air_hockey',
      thumb: 'thumbnails/air_hockey.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Table Sports',
      rating: '96%',
      tagline: 'Defend your goal and slap blistering plasma puck bank-shots past the neon AI striker!',
      description: 'High-speed frictionless puck physics with glowing court markings and first-to-7 matches.',
      controls: 'Move Mouse to Control Striker',
    },
    {
      id: 'basketball_hoop',
      title: 'Swish Street Hoops',
      folder: 'minigames/basketball_hoop',
      thumb: 'thumbnails/basketball_hoop.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Basketball Arcade',
      rating: '95%',
      tagline: 'Drag to arc silky swishes through the moving neon hoop and ignite hot-hand streak multipliers!',
      description: 'Physics-driven basketball shooting challenge with backboard bounce, net swishes, and combo streaks.',
      controls: 'Click & Drag to Aim Arc & Release',
    },
    {
      id: 'penalty_kick',
      title: 'Penalty Shootout',
      folder: 'minigames/penalty_kick',
      thumb: 'thumbnails/penalty_kick.svg',
      is3D: false,
      featured: false,
      categories: ['sports'],
      genre: 'Soccer Arcade',
      rating: '95%',
      tagline: 'Aim top-corner curlers past the diving neon goalkeeper in a tense 5-round shootout!',
      description: 'Pick power and corner placement to outsmart a reactive goalkeeper and bend screamers into the net.',
      controls: 'Click Target Spot Inside Goal to Shoot',
    },
    {
      id: 'archery_wind',
      title: 'Wind Archery Pro',
      folder: 'minigames/archery_wind',
      thumb: 'thumbnails/archery_wind.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Target Sports',
      rating: '94%',
      tagline: 'Compensate for live crosswinds, hold steady & nail dead-center 10-point gold bullseyes!',
      description: 'Precision bow-and-arrow challenge with wind gusts, moving targets, and 10-arrow round scoring.',
      controls: 'Click & Hold to Draw • Release to Fire',
    },
    {
      id: 'bowling_lanes',
      title: 'Cosmic Bowling',
      folder: 'minigames/bowling_lanes',
      thumb: 'thumbnails/bowling_lanes.svg',
      is3D: false,
      featured: false,
      categories: ['sports'],
      genre: 'Alley Sports',
      rating: '95%',
      tagline: 'Line up your approach, apply hook spin & smash all 10 glowing pins for a Turkey strike streak!',
      description: 'Full 10-frame bowling alley physics with aim slider, pin scatter collisions, and strike audio.',
      controls: 'Move Mouse Position • Click to Bowl',
    },
    {
      id: 'ski_slalom',
      title: 'Alpine Ski Slalom',
      folder: 'minigames/ski_slalom',
      thumb: 'thumbnails/ski_slalom.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Winter Sports',
      rating: '94%',
      tagline: 'Carve crisp snowy turns between slalom flags and dodge evergreen pines down an endless slope!',
      description: 'Fast downhill carving with snow-spray particles, accelerating speed, and flag streak bonuses.',
      controls: 'A/D or Arrows or Mouse Carve',
    },
    {
      id: 'stack_tower',
      title: 'Neon Sky Stack',
      folder: 'minigames/stack_tower',
      thumb: 'thumbnails/stack_tower.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'sports'],
      genre: 'Timing Physics',
      rating: '96%',
      tagline: 'Tap at the exact moment to stack sliding neon slabs sky-high — perfect drops grow combos!',
      description: 'Hypnotic one-button tower stacker where overhang slices off and perfect alignments glow bright.',
      controls: 'Click or Space Drop Slab',
    },
    {
      id: 'pinball_neon',
      title: 'Cyber Pinball',
      folder: 'minigames/pinball_neon',
      thumb: 'thumbnails/pinball_neon.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'sports'],
      genre: 'Arcade Pinball',
      rating: '96%',
      tagline: 'Flip dual plasma paddles, light up glowing bumpers & rack up massive arcade pinball scores!',
      description: 'Responsive 2D pinball table with energized pop bumpers, side lanes, slingshots, and 3 balls.',
      controls: 'A/Left Flipper • D/Right Flipper • Space Launch',
    },
    {
      id: 'plinko_drop',
      title: 'Neon Plinko Drop',
      folder: 'minigames/plinko_drop',
      thumb: 'thumbnails/plinko_drop.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Physics Arcade',
      rating: '94%',
      tagline: 'Drop glowing spheres through a shimmering peg pyramid and aim for the 10x jackpot buckets!',
      description: 'Addictive peg-bounce physics with musical peg chimes, jackpot multipliers, and 15-ball rounds.',
      controls: 'Click Top Bar to Drop Ball',
    },
    {
      id: 'lunar_lander',
      title: 'Lunar Lander Pro',
      folder: 'minigames/lunar_lander',
      thumb: 'thumbnails/lunar_lander.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'arcade'],
      genre: 'Space Physics',
      rating: '95%',
      tagline: 'Feather your thrusters and level your landing legs to touch down softly on the glowing moon pad!',
      description: 'Classic Newtonian gravity & fuel-management lunar landing challenge across rugged craters.',
      controls: 'W/Up Main Thruster • A/D Tilt Lander',
    },
    {
      id: 'pendulum_swing',
      title: 'Grapple Swing',
      folder: 'minigames/pendulum_swing',
      thumb: 'thumbnails/pendulum_swing.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'sports'],
      genre: 'Momentum Sports',
      rating: '95%',
      tagline: 'Latch onto overhead neon anchors, build pendulum momentum & fling across the glowing chasm!',
      description: 'Silky rope-swing physics where timing your release launches you huge distances for air combos.',
      controls: 'Hold Click / Space Grapple & Swing • Release Launch',
    },
    {
      id: 'highway_rush',
      title: 'Midnight Highway',
      folder: 'minigames/highway_rush',
      thumb: 'thumbnails/highway_rush.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Highway Racer',
      rating: '96%',
      tagline: 'Weave through 4-lane synthwave traffic at 250 km/h, fire nitro boosts & chain near-miss combos!',
      description: 'High-speed midnight lane racer with glowing headlight beams, nitro refills, coins, and near-miss bonuses.',
      controls: 'A/D or Arrows Steer Lanes • Space / W Nitro Boost',
    },
    {
      id: 'rally_cross',
      title: 'Dust Rally',
      folder: 'minigames/rally_cross',
      thumb: 'thumbnails/rally_cross.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'sports'],
      genre: 'Top-Down Rally',
      rating: '95%',
      tagline: 'Slide sideways around a dusty oval circuit, kicking up gravel clouds to beat 3 rally rivals!',
      description: 'Drift-happy top-down dirt oval racer with lateral grip physics, dust trails, and 3-lap races.',
      controls: 'WASD / Arrow Keys Drive & Drift',
    },
    {
      id: 'boat_slalom',
      title: 'Jet Ski Rush',
      folder: 'minigames/boat_slalom',
      thumb: 'thumbnails/boat_slalom.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'arcade'],
      genre: 'Water Slalom',
      rating: '95%',
      tagline: 'Carve turquoise waves between red & green buoy gates and launch off wave ramps for air bonuses!',
      description: 'Sunny ocean jet-ski slalom with animated wave lines, frothy wake trails, and escalating buoy streaks.',
      controls: 'A/D or Arrows or Mouse Steer Jet Ski',
    },
    {
      id: 'tunnel_rush',
      title: 'Vortex Tunnel 3D',
      folder: 'minigames/tunnel_rush',
      thumb: 'thumbnails/tunnel_rush.svg',
      is3D: true,
      featured: false,
      categories: ['3d', 'action', 'arcade'],
      genre: '3D Neon Tunnel',
      rating: '97%',
      tagline: 'Barrel-roll down a 3D-projected octagonal neon tunnel, dodging spinning crimson laser walls!',
      description: 'Hypnotic first-person 3D wireframe vortex with escalating speed and rotating obstacle rings.',
      controls: 'A/D or Arrows Rotate Around Tunnel',
    },
    {
      id: 'bike_trials',
      title: 'Turbo Wheelie',
      folder: 'minigames/bike_trials',
      thumb: 'thumbnails/bike_trials.svg',
      is3D: false,
      featured: false,
      categories: ['sports', 'action'],
      genre: 'Stunt Bike',
      rating: '95%',
      tagline: 'Launch a neon stunt bike off rolling sunset hills, nail midair backflips & land clean on your wheels!',
      description: 'Side-view hill-climb motorcycle physics with lean control, backflip scoring, and glowing star pickups.',
      controls: 'W/S Gas & Brake • A/D Lean & Flip',
    },
    {
      id: 'parking_master',
      title: 'Valet Pro',
      folder: 'minigames/parking_master',
      thumb: 'thumbnails/parking_master.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'puzzle'],
      genre: 'Precision Parking',
      rating: '94%',
      tagline: 'Steer forward and reverse through tight parking lots to park cleanly inside the glowing green bay!',
      description: '6 handcrafted valet stages testing smooth steering, reverse backing, and obstacle awareness.',
      controls: 'W/S Gas & Reverse • A/D Steer',
    },
    {
      id: 'meteor_dodge',
      title: 'Starship Evade',
      folder: 'minigames/meteor_dodge',
      thumb: 'thumbnails/meteor_dodge.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Space Dodger',
      rating: '96%',
      tagline: 'Weave your starfighter past sweeping red laser grids and meteor showers while grabbing cyan shards!',
      description: 'Intense bullet-dodge survival with warning laser lines, omnidirectional meteors, and 3 shields.',
      controls: 'Mouse or WASD Steer Starfighter',
    },
    {
      id: 'laser_grid',
      title: 'Grid Runner',
      folder: 'minigames/laser_grid',
      thumb: 'thumbnails/laser_grid.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Light-Cycle Arena',
      rating: '96%',
      tagline: 'Leave a solid neon light-wall behind your cycle and trap 3 rival AI riders in the cyber grid!',
      description: 'Classic Tron-style light-cycle survival rounds with smart path-looking AI and escalating speed.',
      controls: 'WASD / Arrow Keys Turn Light-Cycle',
    },
    {
      id: 'zombie_arena',
      title: 'Deadzone Top-Down',
      folder: 'minigames/zombie_arena',
      thumb: 'thumbnails/zombie_arena.svg',
      is3D: false,
      featured: false,
      categories: ['action'],
      genre: 'Survival Shooter',
      rating: '96%',
      tagline: 'Hold off endless waves of zombies and purple brutes in a twin-stick arena with spread-shot pickups!',
      description: 'Fast WASD + Mouse top-down shooter with muzzle sparks, medkits, triple-shot buffs, and wave scaling.',
      controls: 'WASD Move • Mouse Aim & Hold Click Shoot',
    },
    {
      id: 'tank_duel',
      title: 'Ricochet Tanks',
      folder: 'minigames/tank_duel',
      thumb: 'thumbnails/tank_duel.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'strategy'],
      genre: 'Tank Arena',
      rating: '96%',
      tagline: 'Bank tank shells off brick arena walls to outflank enemy armor across escalating tactical stages!',
      description: 'Top-down tank combat where every cannon shell ricochets twice off walls for trick-shot eliminations.',
      controls: 'WASD Move • Mouse Aim & Click Fire',
    },
    {
      id: 'sniper_range',
      title: 'Optic Range',
      folder: 'minigames/sniper_range',
      thumb: 'thumbnails/sniper_range.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'sports'],
      genre: 'Precision Sniper',
      rating: '95%',
      tagline: 'Steady your breathing scope with Shift and drill moving bullseyes & gold discs in a 45-second trial!',
      description: 'Realistic breath-sway target range with bullseye multipliers, golden bonus targets, and streak scoring.',
      controls: 'Mouse Aim • Shift Steady Breath • Click Fire',
    },
    {
      id: 'bullet_hell',
      title: 'Star Nova Shmup',
      folder: 'minigames/bullet_hell',
      thumb: 'thumbnails/bullet_hell.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Bullet Hell',
      rating: '96%',
      tagline: 'Weave between radial crimson bullet curtains, shred mini-bosses & unleash screen-clearing Nova Bombs!',
      description: 'Vertical-scrolling arcade shmup with auto-firing triple plasma spread and radial boss patterns.',
      controls: 'WASD / Arrows Move • Space Nova Bomb',
    },
    {
      id: 'castle_archer',
      title: 'Rampart Bow',
      folder: 'minigames/castle_archer',
      thumb: 'thumbnails/castle_archer.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'strategy'],
      genre: 'Castle Defense',
      rating: '95%',
      tagline: 'Draw your bow atop the castle ramparts and arc arrows into advancing goblin & knight waves!',
      description: 'Drag-to-aim parabolic archery defense with live arc dots, critical headshots, and gate integrity.',
      controls: 'Click & Drag Back to Aim & Release Arrow',
    },
    {
      id: 'turret_360',
      title: 'Core Turret 360',
      folder: 'minigames/turret_360',
      thumb: 'thumbnails/turret_360.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: '360° Shooter',
      rating: '95%',
      tagline: 'Swivel your central plasma turret 360° to vaporize incoming neon swarms and fire shockwave pulses!',
      description: 'Radial defense shooter with glowing radar rings, rapid plasma bolts, and Spacebar shockwave clears.',
      controls: 'Mouse Aim 360° • Hold Click Fire • Space Pulse',
    },
    {
      id: 'duel_draw',
      title: 'Quickdraw Noon',
      folder: 'minigames/duel_draw',
      thumb: 'thumbnails/duel_draw.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'arcade'],
      genre: 'Reaction Duel',
      rating: '94%',
      tagline: 'Face down sunset outlaws — hold your nerve until DRAW! flashes, then fire in milliseconds!',
      description: 'High-tension Wild West reaction duels where every defeated outlaw brings a faster challenger.',
      controls: 'Click or Space on DRAW!',
    },
    {
      id: 'duck_clay',
      title: 'Skeet Clay Shoot',
      folder: 'minigames/duck_clay',
      thumb: 'thumbnails/duck_clay.svg',
      is3D: false,
      featured: false,
      categories: ['action', 'sports'],
      genre: 'Target Range',
      rating: '94%',
      tagline: 'Track arcing orange clay discs across a twilight sky and shatter them for huge streak combos!',
      description: 'Fast sunset skeet range launching singles and gold bonus discs with particle shatters.',
      controls: 'Mouse Aim & Click to Shatter Discs',
    },
    {
      id: 'cookie_bakery',
      title: 'Cosmic Cookie Co.',
      folder: 'minigames/cookie_bakery',
      thumb: 'thumbnails/cookie_bakery.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'arcade'],
      genre: 'Idle Clicker',
      rating: '96%',
      tagline: 'Bake cosmic cookies, catch 10x Golden Comets & automate a galactic bakery empire with auto-saves!',
      description: 'Addictive idle clicker with 6 scaling auto-generators, click power upgrades, and persistent saves.',
      controls: 'Click Giant Cookie • Buy Auto-Bakers',
    },
    {
      id: 'lemonade_stand',
      title: 'Sunny Lemonade Tycoon',
      folder: 'minigames/lemonade_stand',
      thumb: 'thumbnails/lemonade_stand.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'strategy'],
      genre: 'Business Sim',
      rating: '95%',
      tagline: 'Read daily summer weather forecasts, stock cups, post street signs & price your lemonade to profit!',
      description: 'Classic 14-day business management sim balancing heat waves, rainy slumps, inventory, and pricing.',
      controls: 'Buy Supplies • Set Price Slider • Open Stand',
    },
    {
      id: 'space_miner',
      title: 'Astro Miner Idle',
      folder: 'minigames/space_miner',
      thumb: 'thumbnails/space_miner.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'arcade'],
      genre: 'Space Mining Sim',
      rating: '96%',
      tagline: 'Fire mining lasers at crystalline asteroids, hire orbiting drones & warp to 25x Nebula Core worlds!',
      description: 'Interactive canvas idle miner with glowing laser beams, orbiting drone fleets, and 4 rich worlds.',
      controls: 'Click Asteroid to Mine • Buy Drones & Warp',
    },
    {
      id: 'stock_trader',
      title: 'Pulse Market Sim',
      folder: 'minigames/stock_trader',
      thumb: 'thumbnails/stock_trader.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'strategy'],
      genre: 'Market Sim',
      rating: '95%',
      tagline: 'Trade 4 live animated tech tickers, react to breaking market news & multiply your $1,000 portfolio!',
      description: 'Real-time stock chart simulator with momentum news flashes, Buy Max, Sell All, and net-worth tracking.',
      controls: 'Select Ticker • Click Buy / Sell Buttons',
    },
    {
      id: 'city_builder',
      title: 'Pocket Metro',
      folder: 'minigames/city_builder',
      thumb: 'thumbnails/city_builder.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'strategy'],
      genre: 'City Builder',
      rating: '96%',
      tagline: 'Zone Houses, Parks, Shops & Power Plants with adjacency bonuses to grow a booming neon metropolis!',
      description: 'Compact tile city-builder where placing Parks next to Homes and Power next to Shops skyrockets population.',
      controls: 'Select Building • Click Grid Tiles',
    },
    {
      id: 'farm_harvest',
      title: 'Golden Acre Farm',
      folder: 'minigames/farm_harvest',
      thumb: 'thumbnails/farm_harvest.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'arcade'],
      genre: 'Farming Sim',
      rating: '95%',
      tagline: 'Plant Wheat, Berries, Gold Corn & Giant Pumpkins, tap to water faster & harvest ripe crops for gold!',
      description: 'Cozy sunlit farm plot manager with real-time crop growth, tap-to-water boosts, and profit reinvestment.',
      controls: 'Select Seed • Click Soil to Plant & Harvest',
    },
    {
      id: 'alchemy_lab',
      title: 'Element Forge',
      folder: 'minigames/alchemy_lab',
      thumb: 'thumbnails/alchemy_lab.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'puzzle'],
      genre: 'Alchemy Puzzle',
      rating: '96%',
      tagline: 'Fuse Fire, Water, Earth & Air to synthesize 30+ discoveries from Steam and Robots to Dragons & Galaxies!',
      description: 'Creative element-combining laboratory with built-in smart hints and a growing discovery compendium.',
      controls: 'Click Any Two Elements to Fuse',
    },
    {
      id: 'rhythm_beats',
      title: 'Neon Beat 4K',
      folder: 'minigames/rhythm_beats',
      thumb: 'thumbnails/rhythm_beats.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: '4-Lane Rhythm',
      rating: '97%',
      tagline: 'Tap D, F, J, K in sync with falling neon bars to chain Perfect synth beats and massive combos!',
      description: '4-key arcade rhythm experience with procedural Web Audio musical notes and glowing lane flashes.',
      controls: 'D / F / J / K or Click Lanes on Beat',
    },
    {
      id: 'piano_tiles',
      title: 'Synth Tiles',
      folder: 'minigames/piano_tiles',
      thumb: 'thumbnails/piano_tiles.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Musical Tiles',
      rating: '96%',
      tagline: 'Tap every falling cyan tile in time to play synth melodies as the tempo climbs higher and higher!',
      description: 'Fast-paced 4-column musical tile challenge powered by Web Audio piano-synth tones.',
      controls: 'D / F / J / K or Click Falling Tiles',
    },
    {
      id: 'reaction_lab',
      title: 'Reflex Lab',
      folder: 'minigames/reaction_lab',
      thumb: 'thumbnails/reaction_lab.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'sports'],
      genre: 'Speed & Aim Lab',
      rating: '95%',
      tagline: 'Measure your millisecond F1 reaction time and crush 20-target Rapid Aim precision bursts!',
      description: 'Two-in-one pro esports reflex trainer with 5-round average ms readouts and rapid target clicking.',
      controls: 'Click on Green Light / Click Cyan Targets',
    },
    {
      id: 'typing_turbo',
      title: 'Cyber Type Rush',
      folder: 'minigames/typing_turbo',
      thumb: 'thumbnails/typing_turbo.svg',
      is3D: false,
      featured: false,
      categories: ['arcade', 'puzzle'],
      genre: 'Typing Shooter',
      rating: '96%',
      tagline: 'Type descending cyber words at lightning speed to lock on and blast them with plasma beams!',
      description: 'High-energy typing defense game that boosts your WPM while defending 3 glowing reactor shields.',
      controls: 'Type Letters on Keyboard to Blast Words',
    },
    {
      id: 'color_catch',
      title: 'Chroma Drop',
      folder: 'minigames/color_catch',
      thumb: 'thumbnails/color_catch.svg',
      is3D: false,
      featured: false,
      categories: ['arcade'],
      genre: 'Color Catcher',
      rating: '95%',
      tagline: 'Shift your prism catcher between Cyan, Magenta & Gold to absorb matching orbs and dodge red spikes!',
      description: 'Crisp color-matching reflex arcade with instant Space/Click color cycling and combo multipliers.',
      controls: 'Mouse / A-D Move • Click / Space Switch Color',
    },
    {
      id: 'pixel_studio',
      title: 'Voxel & Pixel Paint',
      folder: 'minigames/pixel_studio',
      thumb: 'thumbnails/pixel_studio.svg',
      is3D: false,
      featured: false,
      categories: ['sim', 'puzzle'],
      genre: 'Creative Studio',
      rating: '95%',
      tagline: 'Paint crisp 16x16 pixel art with Fill Bucket, Mirror Symmetry mode & one-click PNG export!',
      description: 'Built-in creative pixel-art studio featuring neon palettes, symmetry drawing, flood fill, and downloads.',
      controls: 'Click/Drag Paint • Toggle Fill, Eraser & Mirror',
    }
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
      all: 'Discover All 100 Experiences',
      '3d': '3D Worlds',
      sim: 'Simulators & Tycoon',
      action: 'Action, Racing & Shooters',
      arcade: 'Arcade, Rhythm & Classics',
      puzzle: 'Brain & Logic Puzzles',
      board: 'Board & Card Classics',
      sports: 'Sports & Physics',
      strategy: 'Strategy & Tactics',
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
