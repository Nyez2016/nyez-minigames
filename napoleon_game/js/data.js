/* ============================================================================
   NAPOLEON: CHRONICLES OF AN EMPEROR (1769–1821)
   12-Chapter Birth-to-Death Campaign Featuring Iconic Scenes from Napoleon (2023)
   ============================================================================ */

window.NAPOLEON_DATA = (function () {
  const QUOTES = [
    // Real Historical Quotes
    { id: "impossible", text: "Impossible is a word to be found only in the dictionary of fools.", source: "Napoleon Bonaparte", tag: "HISTORICAL • 1813", category: "historical" },
    { id: "pyramids", text: "Soldiers, from the summit of these pyramids, forty centuries look down upon you!", source: "Napoleon Bonaparte", tag: "HISTORICAL • EGYPT, 1798", category: "historical" },
    { id: "crown_gutter", text: "I found the crown of France in the gutter, and I picked it up with my sword.", source: "Napoleon Bonaparte", tag: "HISTORICAL • PARIS, 1804", category: "historical" },
    { id: "enemy_mistake", text: "Never interrupt your enemy when he is making a mistake.", source: "Napoleon Bonaparte", tag: "HISTORICAL MAXIM", category: "historical" },
    { id: "persevering", text: "Victory belongs to the most persevering.", source: "Napoleon Bonaparte", tag: "HISTORICAL", category: "historical" },
    { id: "sublime", text: "From the sublime to the ridiculous is only a step.", source: "Napoleon Bonaparte", tag: "HISTORICAL • MOSCOW, 1812", category: "historical" },
    { id: "kill_emperor", text: "Soldiers of the 5th! If there is a man among you who would kill his Emperor, here I am!", source: "Napoleon Bonaparte", tag: "HISTORICAL • LAFFREY, 1815", category: "historical" },
    { id: "courage", text: "Courage isn't having the strength to go on — it is going on when you don't have strength.", source: "Napoleon Bonaparte", tag: "HISTORICAL", category: "historical" },
    { id: "dealer_hope", text: "A leader is a dealer in hope.", source: "Napoleon Bonaparte", tag: "HISTORICAL", category: "historical" },
    { id: "ability", text: "Ability is nothing without opportunity.", source: "Napoleon Bonaparte", tag: "HISTORICAL • TOULON, 1793", category: "historical" },
    { id: "grapeshot", text: "A whiff of grapeshot cleared the streets of Paris in minutes.", source: "Historical Chronicle", tag: "HISTORICAL • 13 VENDÉMIAIRE, 1795", category: "historical" },
    { id: "guard_dies", text: "The Guard dies, it does not surrender!", source: "General Cambronne, Imperial Guard", tag: "HISTORICAL • WATERLOO, 1815", category: "historical" },
    { id: "last_words", text: "France... l'armée... tête d'armée... Joséphine.", source: "Napoleon's Final Words", tag: "HISTORICAL • SAINT HELENA, MAY 5, 1821", category: "historical" },

    // Iconic Napoleon (2023 Movie) Quotes
    { id: "boats", text: "You think you're so great because you have boats!", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "lamb_chop", text: "Destiny has brought me this lamb chop.", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "never_mistake", text: "I am the first to admit when I make a mistake. I simply never do.", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "sword_destiny", text: "I am destined for greatness, but those in power will only see me as a sword.", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "convincing_talker", text: "Success is the most convincing talker in the world.", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "without_you", text: "Without you, I am nothing.", source: "Napoleon to Joséphine", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "josephine_destiny", text: "You are just a brute who is nothing without me.", source: "Joséphine Bonaparte", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "austerlitz_ice", text: "Fire upon the ice! Let the frozen waters swallow their empire!", source: "Battle of Austerlitz Scene", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "moscow_ashes", text: "They burned their own capital rather than look me in the eye.", source: "Moscow Scene", tag: "NAPOLEON (2023 FILM)", category: "movie" },
    { id: "nothing_we_can_do", text: "There is nothing we can do.", source: "Napoleon", tag: "CINEMA & LEGEND • WATERLOO", category: "movie" },
    { id: "corsican_wolf", text: "When a man takes power, he must expect to be hated by those who could not take it themselves.", source: "Napoleon", tag: "NAPOLEON (2023 FILM)", category: "movie" }
  ];

  const BATTLE_CRIES = [
    { text: "En avant! Forward for France!", tag: "BATTLE CRY" },
    { text: "You think you're so great because you have boats!", tag: "NAPOLEON (2023 FILM)" },
    { text: "Impossible is a word found only in the dictionary of fools!", tag: "HISTORICAL" },
    { text: "I am the first to admit when I make a mistake. I simply never do.", tag: "NAPOLEON (2023 FILM)" },
    { text: "Never interrupt your enemy when he is making a mistake!", tag: "HISTORICAL" },
    { text: "Success is the most convincing talker in the world!", tag: "NAPOLEON (2023 FILM)" },
    { text: "Destiny has brought me this lamb chop!", tag: "NAPOLEON (2023 FILM)" },
    { text: "Fire upon the ice!", tag: "NAPOLEON (2023 FILM)" },
    { text: "Victory belongs to the most persevering!", tag: "HISTORICAL" },
    { text: "Vive l'Empereur!", tag: "IMPERIAL GUARD" }
  ];

  const CHAPTERS = [
    {
      index: 0,
      roman: "I",
      year: "1769 – 1778",
      age: "Birth to Age 9",
      title: "The Birth of Destiny",
      location: "Ajaccio, Corsica",
      biome: "corsica",
      musicTheme: "corsica",
      napoleonLook: "youth",
      isMovieScene: false,
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "corsican_wolf",
      midQuoteId: "dealer_hope",
      briefing: "Born August 15, 1769 on the sun-drenched island of Corsica. Amid curved olive groves overlooking the shimmering Mediterranean, young Napoleon Bonaparte drills his boyhood companions in strategy and swordplay.",
      objectiveTitle: "Defend the Corsican Stone Fort",
      objectiveType: "defeat_enemies",
      targetCount: 5,
      alliesCount: 3,
      enemyType: "corsican_rival",
      enemyWeapon: "wood_sword",
      sky: { top: 0x1e5c94, horizon: 0xf4ae72, sun: 0xfff1c9, fog: 0xdca474, fogDensity: 0.0065, sunPos: [62, 24, -72], ambient: 0x8f745c, dirColor: 0xffd79e, dirIntensity: 1.9 },
      weather: "dust",
      groundColor: "#786d46",
      groundAccent: "#4d6133",
      hint: "LMB Slash • RMB/F Block & Perfect Parry • Q Dodge Roll • Shift Sprint",
      postScene: {
        title: "DEPARTURE FROM CORSICA",
        beats: [
          { dur: 4.2, shot: "hero_low", sfx: "sting", speaker: "NARRATOR • AJACCIO, 1778", text: "The Corsican olive groves fade behind young Napoleon as a ship waits in the golden harbor." },
          { dur: 4.4, shot: "horizon", sfx: "none", speaker: "NAPOLEON (2023 FILM)", text: "\"When a man takes power, he must expect to be hated by those who could not take it themselves.\"" },
          { dur: 4.0, shot: "crane_up", sfx: "fanfare", speaker: "CHRONICLE", text: "At nine years old, he leaves his island home forever — bound for the military academies of France." }
        ]
      }
    },
    {
      index: 1,
      roman: "II",
      year: "1779 – 1785",
      age: "Ages 10 – 16",
      title: "The Little Corporal",
      location: "Brienne Military Academy",
      biome: "brienne",
      musicTheme: "march",
      napoleonLook: "cadet",
      isMovieScene: false,
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "sword_destiny",
      midQuoteId: "persevering",
      briefing: "Mocked by aristocratic French cadets for his Corsican heritage, young Napoleon masters geometry, artillery, and fencing — turning an autumn academy clash into a masterclass of command.",
      objectiveTitle: "Defeat the Aristocratic Cadets",
      objectiveType: "defeat_enemies",
      targetCount: 7,
      alliesCount: 4,
      enemyType: "cadet",
      enemyWeapon: "sabre",
      sky: { top: 0x2c4260, horizon: 0xd4a47e, sun: 0xffe4bc, fog: 0xa68e7c, fogDensity: 0.009, sunPos: [-52, 28, -60], ambient: 0x6f6870, dirColor: 0xffd8b0, dirIntensity: 1.55 },
      weather: "leaves",
      groundColor: "#665d4e",
      groundAccent: "#8c6b42",
      hint: "1 Sabre / 2 Flintlock • Z Follow / X Square / V Charge • E Guard-Break Kick",
      postScene: {
        title: "COMMISSION OF ARTILLERY",
        beats: [
          { dur: 4.2, shot: "hero_orbit", sfx: "sting", speaker: "BRIENNE-LE-CHÂTEAU • 1785", text: "Autumn leaves drift across the stone courtyard. The bullied Corsican cadet stands undefeated." },
          { dur: 4.6, shot: "hero_low", sfx: "bugle", speaker: "NAPOLEON (2023 FILM)", text: "\"I am destined for greatness, but those in power will only see me as a sword.\"" },
          { dur: 4.0, shot: "crane_up", sfx: "fanfare", speaker: "CHRONICLE", text: "Commissioned Second Lieutenant of Artillery at age sixteen — while revolution gathers over Paris." }
        ]
      }
    },
    {
      index: 2,
      roman: "III",
      year: "October 16, 1793",
      age: "Age 24 — Opening Movie Scene",
      title: "Place de la Révolution",
      location: "Paris — Execution of the Queen",
      biome: "paris_revolution",
      musicTheme: "russia",
      napoleonLook: "general",
      isMovieScene: true,
      movieLabel: "MOVIE OPENING SCENE",
      isWet: true,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "sword_destiny",
      midQuoteId: "convincing_talker",
      briefing: "Opening scene of Napoleon (2023): Rain slicks the cobblestones of Place de la Révolution as the Queen ascends the timber scaffold. Young artillery captain Bonaparte watches in stony silence — until Royalist agitators erupt in the square.",
      objectiveTitle: "Witness the Scaffold [E] & Crush the Royalist Riot",
      objectiveType: "witness_and_fight",
      targetCount: 8,
      alliesCount: 5,
      enemyType: "royalist",
      enemyWeapon: "sabre",
      sky: { top: 0x1e2836, horizon: 0x6e6058, sun: 0xd9a882, fog: 0x454245, fogDensity: 0.012, sunPos: [-35, 22, -70], ambient: 0x4c4c54, dirColor: 0xd9c7b8, dirIntensity: 1.35 },
      weather: "rain",
      groundColor: "#3e3c38",
      groundAccent: "#292826",
      hint: "Walk toward the Place de la Révolution scaffold and press E to witness history — then fight!",
      postScene: {
        title: "MOVIE SCENE • FALL OF THE MONARCHY",
        beats: [
          { dur: 4.4, shot: "landmark", target: [0, 4.5, -18], sfx: "sting", speaker: "PLACE DE LA RÉVOLUTION • OCT 16, 1793", text: "Rain glistens on Parisian cobblestones beneath the timber scaffold as the crowd roars." },
          { dur: 4.5, shot: "hero_low", sfx: "none", speaker: "CAPTAIN BONAPARTE", text: "Unflinching in the storm, young Napoleon watches the old world fall — and sees his moment." },
          { dur: 4.2, shot: "crane_up", sfx: "cannon", speaker: "NAPOLEON (2023 FILM)", text: "\"Success is the most convincing talker in the world.\" Next stop: the burning harbor of Toulon." }
        ]
      }
    },
    {
      index: 3,
      roman: "IV",
      year: "December 1793",
      age: "Age 24 — Brigadier General",
      title: "Siege of Toulon",
      location: "Fort Mulgrave, Toulon Harbor",
      biome: "toulon",
      musicTheme: "battle",
      napoleonLook: "general",
      isMovieScene: true,
      movieLabel: "MOVIE BATTLE SCENE",
      isWet: true,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "ability",
      midQuoteId: "convincing_talker",
      briefing: "Inspired by the movie's midnight storming of Toulon: Under driving rain and cannon fire, Napoleon leads Revolutionary troops up the stone bastions of Fort Mulgrave to turn the guns upon the burning British fleet.",
      objectiveTitle: "Storm Fort Mulgrave & Smash the British Garrison",
      objectiveType: "defeat_enemies",
      targetCount: 10,
      alliesCount: 6,
      enemyType: "redcoat",
      enemyWeapon: "bayonet",
      sky: { top: 0x0d1522, horizon: 0x4a2e26, sun: 0xe66b38, fog: 0x22252e, fogDensity: 0.013, sunPos: [30, 14, -80], ambient: 0x3a3f50, dirColor: 0xff9e66, dirIntensity: 1.35 },
      weather: "rain",
      groundColor: "#3b352d",
      groundAccent: "#24211d",
      hint: "Press 3 Spyglass & LMB to call 12-Pounder Artillery! • Press T for Slow-Mo Imperial Focus",
      postScene: {
        title: "MOVIE SCENE • THE HARBOR IN FLAMES",
        beats: [
          { dur: 4.5, shot: "landmark", target: [8, 4.5, -72], sfx: "cannon", speaker: "TOULON HARBOR • DEC 1793", text: "Captured French batteries rain fire onto the British fleet — warships burn across the night sea!" },
          { dur: 4.4, shot: "hero_orbit", sfx: "bugle", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Ability is nothing without opportunity.\"" },
          { dur: 4.2, shot: "crane_up", sfx: "fanfare", speaker: "CHRONICLE", text: "At just twenty-four years old, Bonaparte is promoted to Brigadier General of the Republic." }
        ]
      }
    },
    {
      index: 4,
      roman: "V",
      year: "October 5, 1795",
      age: "Age 26 — Paris Street Cannons & Joséphine",
      title: "Whiff of Grapeshot",
      location: "Rue Saint-Honoré, Paris",
      biome: "paris_grapeshot",
      musicTheme: "march",
      napoleonLook: "general",
      isMovieScene: true,
      movieLabel: "MOVIE STREET CANNON SCENE",
      isWet: true,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "grapeshot",
      midQuoteId: "lamb_chop",
      briefing: "Iconic Paris scene from Napoleon (2023): Royalist rebels surge down the rain-slicked avenues of Paris toward the Tuileries. Line up the French cannons, unleash a thunderous whiff of grapeshot, and meet Joséphine Bonaparte.",
      objectiveTitle: "Clear the Parisian Boulevard & Speak with Joséphine",
      objectiveType: "defeat_enemies",
      targetCount: 11,
      alliesCount: 7,
      enemyType: "royalist",
      enemyWeapon: "sabre",
      sky: { top: 0x26354d, horizon: 0xc27f55, sun: 0xffcf87, fog: 0x6b5649, fogDensity: 0.010, sunPos: [48, 18, -68], ambient: 0x6b5c55, dirColor: 0xffc68a, dirIntensity: 1.65 },
      weather: "rain",
      groundColor: "#46423d",
      groundAccent: "#2e2c2a",
      hint: "Use 3 Artillery right down the cobblestone boulevard! Joséphine watches from the colonnade!",
      postScene: {
        title: "MOVIE SCENE • MEETING JOSÉPHINE",
        beats: [
          { dur: 4.2, shot: "hero_low", sfx: "cannon", speaker: "RUE SAINT-HONORÉ • 1795", text: "Smoke clears down the rain-slicked boulevard. A single whiff of grapeshot has saved the Republic." },
          { dur: 4.8, shot: "landmark", target: [11.5, 1.5, 17], sfx: "sting", speaker: "JOSÉPHINE BONAPARTE (2023 FILM)", text: "Beneath the golden Parisian lanterns, Joséphine meets his gaze. \"You are just a brute who is nothing without me.\"" },
          { dur: 4.4, shot: "hero_orbit", sfx: "none", speaker: "NAPOLEON (2023 FILM)", text: "\"Destiny has brought me this lamb chop.\" Married in 1796 — now Egypt awaits." }
        ]
      }
    },
    {
      index: 5,
      roman: "VI",
      year: "July 21, 1798",
      age: "Age 28 — Commander of the Orient",
      title: "Battle of the Pyramids",
      location: "Giza Plateau, Egypt",
      biome: "egypt",
      musicTheme: "egypt",
      napoleonLook: "general",
      isMovieScene: true,
      movieLabel: "MOVIE PYRAMIDS SCENE",
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "pyramids",
      midQuoteId: "impossible",
      briefing: "Golden curved desert dunes stretch beneath the monumental Great Pyramids of Giza. As in the film, sight your cannons across the shimmering sands and mount Marengo to break the thundering Mamluk charge.",
      objectiveTitle: "Break the Mamluk Assault Beneath the Pyramids",
      objectiveType: "defeat_enemies",
      targetCount: 12,
      alliesCount: 8,
      enemyType: "mamluk",
      enemyWeapon: "scimitar",
      sky: { top: 0x2a66ad, horizon: 0xf7b96b, sun: 0xfff5cc, fog: 0xe0aa67, fogDensity: 0.0075, sunPos: [-70, 30, -55], ambient: 0xb58b57, dirColor: 0xffdc91, dirIntensity: 2.15 },
      weather: "sand",
      groundColor: "#c99f61",
      groundAccent: "#ab7e42",
      hint: "Press H to Mount Marengo! • X for Defensive Square • 3 to Fire Artillery Across the Dunes",
      postScene: {
        title: "MOVIE SCENE • SHADOW OF THE PYRAMIDS",
        beats: [
          { dur: 4.5, shot: "landmark", target: [22, 22, -135], sfx: "cannon", speaker: "GIZA PLATEAU • JULY 21, 1798", text: "Artillery thunder echoes across the golden dunes beneath the towering Great Pyramids." },
          { dur: 4.5, shot: "hero_orbit", sfx: "whinny", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Soldiers, from the summit of these pyramids, forty centuries look down upon you!\"" },
          { dur: 4.2, shot: "crane_up", sfx: "fanfare", speaker: "CHRONICLE", text: "The Mamluks are broken. Returning to France as a hero, Napoleon prepares to seize the crown." }
        ]
      }
    },
    {
      index: 6,
      roman: "VII",
      year: "December 2, 1804",
      age: "Age 35 — Emperor of the French",
      title: "The Imperial Coronation",
      location: "Notre-Dame de Paris",
      biome: "coronation",
      musicTheme: "coronation",
      napoleonLook: "emperor",
      isMovieScene: true,
      movieLabel: "MOVIE CORONATION SCENE",
      isWet: false,
      hasHorse: false,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "crown_gutter",
      midQuoteId: "josephine_destiny",
      briefing: "Golden sunbeams pour across polished cathedral marble as Joséphine kneels before the gilded altar. Walk the crimson velvet carpet, seize the Golden Laurel Crown yourself, and strike down the Royalist conspirators.",
      objectiveTitle: "Crown Yourself Beside Joséphine [E] & Foil the Ambush",
      objectiveType: "crown_and_fight",
      targetCount: 8,
      alliesCount: 6,
      enemyType: "assassin",
      enemyWeapon: "sabre",
      sky: { top: 0x2e1f19, horizon: 0xa6693d, sun: 0xffe094, fog: 0x4d3425, fogDensity: 0.0095, sunPos: [0, 35, -50], ambient: 0x94724e, dirColor: 0xffd282, dirIntensity: 1.85 },
      weather: "embers",
      groundColor: "#756a5e",
      groundAccent: "#8c2b2b",
      hint: "Walk to Joséphine at the Golden Altar and press E to crown yourself Emperor!",
      postScene: {
        title: "MOVIE SCENE • EMPEROR OF THE FRENCH",
        beats: [
          { dur: 4.6, shot: "landmark", target: [1.2, 1.8, -26.5], sfx: "fanfare", speaker: "NOTRE-DAME DE PARIS • DEC 2, 1804", text: "Golden light floods the marble nave as Emperor Napoleon places the crown upon Empress Joséphine." },
          { dur: 4.6, shot: "hero_low", sfx: "sting", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"I found the crown of France in the gutter, and I picked it up with my sword.\"" },
          { dur: 4.2, shot: "crane_up", sfx: "bugle", speaker: "CHRONICLE", text: "All of Europe trembles. Austria and Russia march — toward the frozen mist of Austerlitz." }
        ]
      }
    },
    {
      index: 7,
      roman: "VIII",
      year: "December 2, 1805",
      age: "Age 36 — Master of Europe",
      title: "Austerlitz — The Frozen Pond",
      location: "Pratzen Heights & Satschan Pond",
      biome: "austerlitz",
      musicTheme: "battle",
      napoleonLook: "emperor",
      isMovieScene: true,
      movieLabel: "MOVIE FROZEN ICE SCENE",
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "enemy_mistake",
      midQuoteId: "austerlitz_ice",
      briefing: "The centerpiece scene of Napoleon (2023): Misty Moravian dawn breaks into blinding golden sun as Coalition armies march across the crystalline frozen Satschan Pond. Call artillery (3) onto the ice to SHATTER the pond beneath them!",
      objectiveTitle: "Shatter the Frozen Pond & Rout the Coalition",
      objectiveType: "defeat_enemies",
      targetCount: 15,
      alliesCount: 10,
      enemyType: "austrian",
      enemyWeapon: "bayonet",
      sky: { top: 0x274263, horizon: 0xf29354, sun: 0xffe8a3, fog: 0xc29274, fogDensity: 0.011, sunPos: [75, 17, -50], ambient: 0x8f7668, dirColor: 0xffb970, dirIntensity: 2.05 },
      weather: "mist",
      groundColor: "#a2a59e",
      groundAccent: "#6c7361",
      hint: "Aim Artillery (3) onto the Frozen Satschan Pond to crack the ice & sink Coalition soldiers!",
      postScene: {
        title: "MOVIE SCENE • THE FROZEN POND OF AUSTERLITZ",
        beats: [
          { dur: 4.6, shot: "landmark", target: [0, 0.5, -14], sfx: "cannon", speaker: "SATSCHAN POND • DEC 2, 1805", text: "Coalition banners sink beneath the shattered ice as the blazing Sun of Austerlitz breaks the mist!" },
          { dur: 4.5, shot: "hero_low", sfx: "sting", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"Never interrupt your enemy when he is making a mistake.\"" },
          { dur: 4.5, shot: "crane_up", sfx: "fanfare", speaker: "NAPOLEON (2023 FILM)", text: "\"You think you're so great because you have boats!\" Two empires kneel before Napoleon." }
        ]
      }
    },
    {
      index: 8,
      roman: "IX",
      year: "Autumn 1812",
      age: "Age 43 — The Russian Campaign",
      title: "The Burning of Moscow",
      location: "Moscow & The Berezina, Russia",
      biome: "russia",
      musicTheme: "russia",
      napoleonLook: "greatcoat",
      isMovieScene: true,
      movieLabel: "MOVIE MOSCOW FIRE SCENE",
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "moscow_ashes",
      midQuoteId: "sublime",
      briefing: "Golden onion-domed cathedrals glow crimson as Moscow erupts in flames against an indigo blizzard sky. Cossack raiders strike from the swirling snow — lead the Old Guard through fire and ice.",
      objectiveTitle: "Survive Burning Moscow & Break the Cossack Ambush",
      objectiveType: "defeat_enemies",
      targetCount: 14,
      alliesCount: 8,
      enemyType: "cossack",
      enemyWeapon: "sabre",
      sky: { top: 0x161f33, horizon: 0xa84b2c, sun: 0xff9a52, fog: 0x5c4a4c, fogDensity: 0.015, sunPos: [-40, 15, -70], ambient: 0x6e5d66, dirColor: 0xffbfa0, dirIntensity: 1.5 },
      weather: "snow",
      groundColor: "#cfd8e0",
      groundAccent: "#76808a",
      hint: "Warm stamina near blazing fires • Cossacks strike fast — time your Perfect Parries (RMB/F)!",
      postScene: {
        title: "MOVIE SCENE • MOSCOW IN ASHES",
        beats: [
          { dur: 4.6, shot: "landmark", target: [-22, 14, -32], sfx: "sting", speaker: "MOSCOW • AUTUMN 1812", text: "Gilded onion domes glow against an inferno sky as snow and embers bury the Grande Armée." },
          { dur: 4.5, shot: "hero_orbit", sfx: "none", speaker: "NAPOLEON (2023 FILM)", text: "\"They burned their own capital rather than look me in the eye.\"" },
          { dur: 4.4, shot: "crane_up", sfx: "cannon", speaker: "NAPOLEON BONAPARTE (HISTORICAL)", text: "\"From the sublime to the ridiculous is only a step.\" Forced to abdicate, he is exiled to Elba." }
        ]
      }
    },
    {
      index: 9,
      roman: "X",
      year: "March 7, 1815",
      age: "Age 45 — The Hundred Days",
      title: "Return from Elba",
      location: "Laffrey Pass — Route Napoléon",
      biome: "elba",
      musicTheme: "march",
      napoleonLook: "greatcoat",
      isMovieScene: true,
      movieLabel: "MOVIE RETURN SCENE",
      isWet: false,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "kill_emperor",
      midQuoteId: "boats",
      briefing: "Escaped from Elba, Napoleon strides calmly toward the 5th Regiment's leveled muskets on the pine-lined mountain pass of Laffrey. Rally them with a single legendary speech, then sweep the Royalists aside.",
      objectiveTitle: "Rally the 5th Regiment [E] & Defeat the Royalists",
      objectiveType: "rally_and_fight",
      targetCount: 9,
      alliesCount: 4,
      enemyType: "royalist",
      enemyWeapon: "sabre",
      sky: { top: 0x225180, horizon: 0xd9b288, sun: 0xfff1cc, fog: 0x9faaa8, fogDensity: 0.0085, sunPos: [50, 34, -55], ambient: 0x7b888c, dirColor: 0xffe6bc, dirIntensity: 1.85 },
      weather: "mist",
      groundColor: "#536942",
      groundAccent: "#6b5d4c",
      hint: "Walk to the 5th Regiment banner and press E to shout 'Here I am!' and rally them!",
      postScene: {
        title: "MOVIE SCENE • THE EAGLE RETURNS",
        beats: [
          { dur: 4.5, shot: "hero_low", sfx: "bugle", speaker: "LAFFREY PASS • MARCH 7, 1815", text: "Muskets drop. Tears fall. The 5th Regiment erupts in thunderous cheers: \"VIVE L'EMPEREUR!\"" },
          { dur: 4.4, shot: "hero_orbit", sfx: "whinny", speaker: "NAPOLEON (2023 FILM)", text: "\"I am the first to admit when I make a mistake. I simply never do.\"" },
          { dur: 4.2, shot: "crane_up", sfx: "fanfare", speaker: "CHRONICLE", text: "Without firing a shot, Napoleon reclaims Paris — and rides toward destiny at Waterloo." }
        ]
      }
    },
    {
      index: 10,
      roman: "XI",
      year: "June 18, 1815",
      age: "Age 45 — The Final Battle",
      title: "Waterloo — The British Squares",
      location: "Mont-Saint-Jean, Belgium",
      biome: "waterloo",
      musicTheme: "waterloo",
      napoleonLook: "greatcoat",
      isMovieScene: true,
      movieLabel: "MOVIE CLIMAX SCENE",
      isWet: true,
      hasHorse: true,
      hasArtillery: true,
      hasPistol: true,
      introQuoteId: "guard_dies",
      midQuoteId: "nothing_we_can_do",
      briefing: "Thunder cracks over rain-soaked Belgian mud. Wellington's crimson British infantry form impenetrable hollow squares along the ridge. Mount Marengo, call artillery, and lead the Old Guard's legendary final charge!",
      objectiveTitle: "Shatter the British Infantry Squares",
      objectiveType: "defeat_enemies",
      targetCount: 18,
      alliesCount: 10,
      enemyType: "redcoat",
      enemyWeapon: "bayonet",
      sky: { top: 0x121622, horizon: 0x633f32, sun: 0xd96e43, fog: 0x3b3534, fogDensity: 0.013, sunPos: [-65, 16, -60], ambient: 0x564d4a, dirColor: 0xffa473, dirIntensity: 1.55 },
      weather: "rain",
      groundColor: "#483e31",
      groundAccent: "#2b241d",
      hint: "Lightning & wet mud! Mount Marengo (H), Artillery (3), Imperial Focus (T), Charge (V)!",
      postScene: {
        title: "MOVIE SCENE • THE FALL AT WATERLOO",
        beats: [
          { dur: 4.6, shot: "hero_orbit", sfx: "cannon", speaker: "MONT-SAINT-JEAN • JUNE 18, 1815", text: "Lightning cracks across smoke and mud as Prussian reinforcements pour onto the ridge." },
          { dur: 4.5, shot: "hero_low", sfx: "sting", speaker: "IMPERIAL GUARD (HISTORICAL)", text: "\"The Guard dies, it does not surrender!\"" },
          { dur: 4.8, shot: "crane_up", sfx: "none", speaker: "NAPOLEON • WATERLOO", text: "\"There is nothing we can do.\" The Empire falls — exiled forever to Saint Helena." }
        ]
      }
    },
    {
      index: 11,
      roman: "XII",
      year: "1815 – May 5, 1821",
      age: "Ages 46 – 51 — Final Chapter",
      title: "Sunset on Saint Helena",
      location: "Longwood House, South Atlantic",
      biome: "st_helena",
      musicTheme: "epilogue",
      napoleonLook: "exile",
      isMovieScene: true,
      movieLabel: "MOVIE EPILOGUE SCENE",
      isWet: false,
      hasHorse: false,
      hasArtillery: false,
      hasPistol: false,
      introQuoteId: "without_you",
      midQuoteId: "last_words",
      briefing: "HMS Bellerophon silhouettes against a blazing GTA-6 crimson-gold ocean sunset. Stripped of empire, Napoleon walks the verdant cliffs of Longwood one final time before May 5, 1821.",
      objectiveTitle: "Relive Your Final Memories Along the Cliffside",
      objectiveType: "memories",
      targetCount: 4,
      alliesCount: 0,
      enemyType: "none",
      enemyWeapon: "none",
      sky: { top: 0x1a2442, horizon: 0xe6653c, sun: 0xffbc61, fog: 0x9c5544, fogDensity: 0.0075, sunPos: [0, 9, -92], ambient: 0x80544a, dirColor: 0xff9b59, dirIntensity: 1.8 },
      weather: "embers",
      groundColor: "#485738",
      groundAccent: "#383830",
      hint: "Walk slowly to each Golden Memory along the cliffside overlooking the ocean and press E.",
      postScene: {
        title: "MOVIE EPILOGUE • MAY 5, 1821",
        beats: [
          { dur: 4.8, shot: "landmark", target: [28, 2, -108], sfx: "sting", speaker: "LONGWOOD HOUSE • SAINT HELENA", text: "Beyond the volcanic cliffs, HMS Bellerophon rocks gently upon the blazing South Atlantic sunset." },
          { dur: 4.8, shot: "hero_low", sfx: "none", speaker: "NAPOLEON (2023 FILM)", text: "\"Without you, I am nothing.\"" },
          { dur: 5.2, shot: "horizon", sfx: "sting", speaker: "NAPOLEON'S FINAL WORDS • MAY 5, 1821", text: "\"France... l'armée... tête d'armée... Joséphine.\"" }
        ]
      }
    }
  ];

  const MEMORIES_ST_HELENA = [
    {
      title: "I. CORSICA — THE OLIVE GROVES (1769)",
      quote: "In my memory, I can still smell the wild thyme of Ajaccio from leagues out at sea.",
      tag: "MEMORY OF CHILDHOOD",
      pos: [-16, 0, -10]
    },
    {
      title: "II. JOSÉPHINE — ETERNAL LOVE",
      quote: "Without you, I am nothing. Destiny brought me you, my dearest Joséphine.",
      tag: "NAPOLEON (2023 FILM)",
      pos: [14, 0, -16]
    },
    {
      title: "III. AUSTERLITZ — THE FROZEN POND (1805)",
      quote: "Never interrupt your enemy when he is making a mistake... What a sunrise over the ice.",
      tag: "MEMORY OF THE EMPIRE",
      pos: [-8, 0, -30]
    },
    {
      title: "IV. MAY 5, 1821 — THE FINAL BREATH",
      quote: "France... l'armée... tête d'armée... Joséphine.",
      tag: "NAPOLEON'S LAST WORDS • SAINT HELENA",
      pos: [0, 0, -44]
    }
  ];

  return {
    QUOTES,
    BATTLE_CRIES,
    CHAPTERS,
    MEMORIES_ST_HELENA,
    getQuoteById(id) {
      return QUOTES.find(q => q.id === id) || QUOTES[0];
    }
  };
})();
