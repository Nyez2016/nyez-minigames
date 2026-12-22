(() => {
  'use strict';

  // ============================================================================
  // DOM REFERENCES
  // ============================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const ui = {
    hud: document.getElementById('hud'),
    screenLang: document.getElementById('screen-lang'),
    screenChar: document.getElementById('screen-char'),
    screenUpgrade: document.getElementById('screen-upgrade'),
    screenPause: document.getElementById('screen-pause'),
    screenEnd: document.getElementById('screen-end'),

    // Language & Start Username
    startUsernameInput: document.getElementById('start-username-input'),
    btnChooseEn: document.getElementById('btn-choose-en'),
    btnChooseZh: document.getElementById('btn-choose-zh'),
    btnSwitchLangCs: document.getElementById('btn-switch-lang-cs'),
    btnLangHud: document.getElementById('btn-lang-hud'),

    // Character select
    csTitle: document.getElementById('cs-title'),
    csSubtitle: document.getElementById('cs-subtitle'),
    heroGrid: document.getElementById('hero-grid'),
    previewName: document.getElementById('preview-name'),
    previewRole: document.getElementById('preview-role'),
    previewDesc: document.getElementById('preview-desc'),
    previewSkills: document.getElementById('preview-skills'),
    partnerLabel: document.getElementById('partner-label'),
    partnerChosenBadge: document.getElementById('partner-chosen-badge'),
    partnerPills: document.getElementById('partner-pills'),
    partnerPreviewDesc: document.getElementById('partner-preview-desc'),
    controlsMini: document.getElementById('controls-mini'),
    btnStart: document.getElementById('btn-start'),

    // HUD player & ally
    hudPlayerCard: document.getElementById('hud-player-card'),
    hudPlayerAvatar: document.getElementById('hud-player-avatar'),
    hudPlayerName: document.getElementById('hud-player-name'),
    playerHpText: document.getElementById('player-hp-text'),
    playerHpFill: document.getElementById('player-hp-fill'),
    playerShieldFill: document.getElementById('player-shield-fill'),
    playerStaminaFill: document.getElementById('player-stamina-fill'),
    playerElementTag: document.getElementById('player-element-tag'),
    shieldTag: document.getElementById('shield-tag'),

    hudAllyCard: document.getElementById('hud-ally-card'),
    hudAllyAvatar: document.getElementById('hud-ally-avatar'),
    hudAllyName: document.getElementById('hud-ally-name'),
    allyStateText: document.getElementById('ally-state-text'),
    allyAssistFill: document.getElementById('ally-assist-fill'),
    hudAllyHint: document.getElementById('hud-ally-hint'),

    // Wave / Boss / Score / PvP Scoreboard
    waveBadge: document.getElementById('wave-badge'),
    waveLabel: document.getElementById('wave-label'),
    enemyCountLabel: document.getElementById('enemy-count-label'),
    pvpScoreboard: document.getElementById('pvp-scoreboard'),
    pvpRedLabel: document.getElementById('pvp-red-label'),
    pvpRedCount: document.getElementById('pvp-red-count'),
    pvpBlueLabel: document.getElementById('pvp-blue-label'),
    pvpBlueCount: document.getElementById('pvp-blue-count'),
    pvpMapTag: document.getElementById('pvp-map-tag'),
    btnModeCoop: document.getElementById('btn-mode-coop'),
    btnModePvp: document.getElementById('btn-mode-pvp'),
    pvpSetupBar: document.getElementById('pvp-setup-bar'),
    pvpSizeLbl: document.getElementById('pvp-size-lbl'),
    pvpRedSizeInput: document.getElementById('pvp-red-size'),
    mapVoteTitle: document.getElementById('map-vote-title'),
    mapWinnerBadge: document.getElementById('map-winner-badge'),
    mapVoteGrid: document.getElementById('map-vote-grid'),
    spectatorHud: document.getElementById('spectator-hud'),
    specKilledBy: document.getElementById('spec-killed-by'),
    specTargetName: document.getElementById('spec-target-name'),
    specTargetMeta: document.getElementById('spec-target-meta'),
    btnSpecNext: document.getElementById('btn-spec-next'),
    btnSpecCam: document.getElementById('btn-spec-cam'),
    btnSpecLeave: document.getElementById('btn-spec-leave'),
    endLeaderboard: document.getElementById('end-leaderboard'),
    lbTitle: document.getElementById('lb-title'),
    lbRows: document.getElementById('lb-rows'),
    bossBarContainer: document.getElementById('boss-bar-container'),
    bossName: document.getElementById('boss-name'),
    bossPhaseTag: document.getElementById('boss-phase-tag'),
    bossHpFill: document.getElementById('boss-hp-fill'),

    hudScoreLabel: document.getElementById('hud-score-label'),
    scoreValue: document.getElementById('score-value'),
    comboBox: document.getElementById('combo-box'),
    comboCount: document.getElementById('combo-count'),
    hudComboLabel: document.getElementById('hud-combo-label'),

    // Skill bar & Black Myth: Wukong HUD
    slotGourd: document.getElementById('slot-gourd'),
    gourdLiquid: document.getElementById('gourd-liquid'),
    nameGourd: document.getElementById('name-gourd'),
    gourdCharges: document.getElementById('gourd-charges'),
    slotBasic: document.getElementById('slot-basic'),
    slotSkill1: document.getElementById('slot-skill1'),
    slotDash: document.getElementById('slot-dash'),
    slotImmobilize: document.getElementById('slot-immobilize'),
    nameImmobilize: document.getElementById('name-immobilize'),
    cdImmobilize: document.getElementById('cd-immobilize'),
    cdImmobilizeText: document.getElementById('cd-immobilize-text'),
    slotClones: document.getElementById('slot-clones'),
    iconClones: document.getElementById('icon-clones'),
    nameClones: document.getElementById('name-clones'),
    cdClones: document.getElementById('cd-clones'),
    cdClonesText: document.getElementById('cd-clones-text'),
    slotAlly: document.getElementById('slot-ally'),
    slotHeavy: document.getElementById('slot-heavy'),
    nameHeavy: document.getElementById('name-heavy'),
    focusOrb1: document.getElementById('focus-orb-1'),
    focusOrb2: document.getElementById('focus-orb-2'),
    focusOrb3: document.getElementById('focus-orb-3'),
    focusMeterFill: document.getElementById('focus-meter-fill'),
    slotUlt: document.getElementById('slot-ult'),
    dodgeFlash: document.getElementById('dodge-flash'),
    bossIntroBanner: document.getElementById('boss-intro-banner'),
    bossIntroSeal: document.getElementById('boss-intro-seal'),
    bossIntroSub: document.getElementById('boss-intro-sub'),
    bossIntroTitle: document.getElementById('boss-intro-title'),

    iconBasic: document.getElementById('icon-basic'),
    nameBasic: document.getElementById('name-basic'),
    keyBasic: document.getElementById('key-basic'),
    iconSkill1: document.getElementById('icon-skill1'),
    nameSkill1: document.getElementById('name-skill1'),
    keySkill1: document.getElementById('key-skill1'),
    iconDash: document.getElementById('icon-dash'),
    nameDash: document.getElementById('name-dash'),
    iconAlly: document.getElementById('icon-ally'),
    nameAlly: document.getElementById('name-ally'),
    ultSymbol: document.getElementById('ult-symbol'),
    nameUlt: document.getElementById('name-ult'),
    keyUlt: document.getElementById('key-ult'),

    cdSkill1: document.getElementById('cd-skill1'),
    cdSkill1Text: document.getElementById('cd-skill1-text'),
    cdDash: document.getElementById('cd-dash'),
    cdDashText: document.getElementById('cd-dash-text'),
    cdAlly: document.getElementById('cd-ally'),
    cdAllyText: document.getElementById('cd-ally-text'),
    ultFill: document.getElementById('ult-fill'),
    ultPct: document.getElementById('ult-pct'),

    // Upgrades
    upBadge: document.getElementById('up-badge'),
    upTitle: document.getElementById('up-title'),
    upSub: document.getElementById('up-sub'),
    upgradeOptions: document.getElementById('upgrade-options'),

    // Pause
    pauseTitle: document.getElementById('pause-title'),
    pauseSub: document.getElementById('pause-sub'),
    btnResume: document.getElementById('btn-resume'),
    btnChangeHeroPause: document.getElementById('btn-change-hero-pause'),
    btnRestartPause: document.getElementById('btn-restart-pause'),

    // End
    endBadge: document.getElementById('end-badge'),
    endTitle: document.getElementById('end-title'),
    endDesc: document.getElementById('end-desc'),
    statLblScore: document.getElementById('stat-lbl-score'),
    statLblKills: document.getElementById('stat-lbl-kills'),
    statLblShatters: document.getElementById('stat-lbl-shatters'),
    statLblCombo: document.getElementById('stat-lbl-combo'),
    statScore: document.getElementById('stat-score'),
    statKills: document.getElementById('stat-kills'),
    statShatters: document.getElementById('stat-shatters'),
    statCombo: document.getElementById('stat-combo'),
    btnEndless: document.getElementById('btn-endless'),
    btnRestart: document.getElementById('btn-restart'),
    btnChangeHeroEnd: document.getElementById('btn-change-hero-end'),

    btnMute: document.getElementById('btn-mute'),
    btnPause: document.getElementById('btn-pause'),
    btnLeaveHud: document.getElementById('btn-leave-hud'),
    btnLeaveCoop: document.getElementById('btn-leave-coop'),
    btnLeaveRoomCs: document.getElementById('btn-leave-room-cs'),
    btnLeavePause: document.getElementById('btn-leave-pause'),
    btnLeaveEnd: document.getElementById('btn-leave-end'),
    btnCamToggle: document.getElementById('btn-cam-toggle'),
    btnTouchToggle: document.getElementById('btn-touch-toggle'),
    btnHostHud: document.getElementById('btn-host-hud'),
    hudTeamList: document.getElementById('hud-team-list'),
    hostPopover: document.getElementById('host-popover'),
    hostPopTitle: document.getElementById('host-pop-title'),
    btnCloseHostPop: document.getElementById('btn-close-host-pop'),
    hostPopRoomBadge: document.getElementById('host-pop-room-badge'),
    hostPopTeamBadge: document.getElementById('host-pop-team-badge'),
    hostPopLanLbl: document.getElementById('host-pop-lan-lbl'),
    hostPopLanInput: document.getElementById('host-pop-lan-input'),
    btnCopyLanHud: document.getElementById('btn-copy-lan-hud'),
    hostPopLocalLbl: document.getElementById('host-pop-local-lbl'),
    hostPopLocalInput: document.getElementById('host-pop-local-input'),
    btnCopyLocalHud: document.getElementById('btn-copy-local-hud'),
    hostPopNote: document.getElementById('host-pop-note'),
    langJoinBanner: document.getElementById('lang-join-banner'),
    coopBarTitle: document.getElementById('coop-bar-title'),
    playerNameInput: document.getElementById('player-name-input'),
    btnCreateHost: document.getElementById('btn-create-host'),
    coopLinkBox: document.getElementById('coop-link-box'),
    coopLanUrl: document.getElementById('coop-lan-url'),
    btnCopyHostCs: document.getElementById('btn-copy-host-cs'),
    btnCopyLocalCs: document.getElementById('btn-copy-local-cs'),
    coopJoinInline: document.getElementById('coop-join-inline'),
    joinRoomInput: document.getElementById('join-room-input'),
    btnJoinRoom: document.getElementById('btn-join-room'),
    coopStatusPill: document.getElementById('coop-status-pill'),
    fpCrosshair: document.getElementById('fp-crosshair'),
    fpHint: document.getElementById('fp-hint'),

    // Touch controls
    touchControls: document.getElementById('touch-controls'),
    touchJoyZone: document.getElementById('touch-joy-zone'),
    touchJoyBase: document.getElementById('touch-joy-base'),
    touchJoyStick: document.getElementById('touch-joy-stick'),
    tbtnAttack: document.getElementById('tbtn-attack'),
    tbtnSkill1: document.getElementById('tbtn-skill1'),
    tbtnDash: document.getElementById('tbtn-dash'),
    tbtnAlly: document.getElementById('tbtn-ally'),
    tbtnUlt: document.getElementById('tbtn-ult'),
    ticonAttack: document.getElementById('ticon-attack'),
    ticonSkill1: document.getElementById('ticon-skill1'),
    ticonDash: document.getElementById('ticon-dash'),
    ticonAlly: document.getElementById('ticon-ally'),
    ticonUlt: document.getElementById('ticon-ult'),
    tcdSkill1: document.getElementById('tcd-skill1'),
    tcdDash: document.getElementById('tcd-dash'),
    tcdAlly: document.getElementById('tcd-ally'),
    tpctUlt: document.getElementById('tpct-ult'),
  };

  // ============================================================================
  // LOCALIZATION DICTIONARY (EN / ZH)
  // ============================================================================
  const I18N = {
    en: {
      csTitle: 'Choose Your Legend',
      csSubtitle: 'Pick your hero of myth & legend and your AI partner to battle the waves of East Sea demons!',
      switchLangBtn: '🏮 中文',
      partnerLabel: 'Step 2 · Choose Your AI Partner:',
      controlsMini: 'WASD Move · LMB Light · R Focus Heavy Smash · Shift Perfect Dodge · 1 Immobilize · 2 Clones · H Gourd · Q/E Ult · V 3P/1P',
      startBtn: 'START BATTLE',
      statAtk: 'ATK',
      statSpd: 'SPD',
      statHp: 'HP',
      scoreLabel: 'SCORE',
      comboLabel: 'COMBO',
      keyBasic: 'LMB / J',
      keySkill1: 'RMB / K',
      keyUlt: 'Press <kbd>Q</kbd> / <kbd>E</kbd>',
      allyHint: 'Press <kbd>F</kbd> for Ally Shield & Nova',
      allySkillName: 'Ally Assist',
      shieldActive: 'Shielded',
      waveFmt: (w, m) => `Wave ${w} / ${m}`,
      waveEndlessFmt: (w) => `Endless Wave ${w}`,
      enemiesLeft: (n) => `Enemies: ${n}`,
      bossName: 'Abyssal Sea Dragon King',
      bossPhase1: 'SEA WRATH',
      bossPhase2: 'RAGE PHASE 2',
      stateEscort: 'Escorting',
      stateEngage: 'Attacking',
      stateCombo: 'Combo Strike!',
      stateAssist: 'Shielding You!',
      stateUlt: 'Duo Ultimate!',
      shatterPop: 'DUO SHATTER!',
      shieldPop: (n) => `SHIELD -${n}`,
      assistPop: 'ALLY SHIELD & NOVA!',
      bossPhase2Pop: 'BOSS ENRAGED · PHASE 2!',
      waveBanners: {
        1: 'WAVE 1 · East Sea Vanguard',
        2: 'WAVE 2 · Abyssal Reef Coven',
        3: 'WAVE 3 · Volcanic Demon Legion',
        4: 'WAVE 4 · Stormfront Sky-Demons',
        5: 'FINAL WAVE · Dragon Abyss Emperor!',
        bossEndless: (w) => `WAVE ${w} · Chaos Overlord Descends!`,
        endless: (w) => `WAVE ${w} · Chaos Realm Endless`,
      },
      upBadge: 'WAVE CLEARED',
      upTitle: 'Choose a Power-Up!',
      upSub: 'Your bond with your partner grows stronger. Pick one blessing:',
      pauseTitle: 'PAUSED',
      pauseSub: 'Take a breather before returning to the fight.',
      btnResume: 'Resume',
      btnChangeHero: 'Change Hero',
      btnRestart: 'Restart',
      btnPlayAgain: 'Play Again',
      btnEndless: 'Continue Endless Mode',
      victoryBadge: 'VICTORY!',
      victoryTitle: 'My Fate Is Mine Alone!',
      victoryDesc: (h, a) => `${h} and ${a} shattered the Abyssal Dragon King and saved the realm!`,
      defeatBadge: 'DEFEATED',
      defeatTitle: 'Rise Again, Warrior!',
      defeatDesc: (w, a) => `Reached Wave ${w}. Press F to call ${a} for a protective shield & combo bursts!`,
      statScore: 'Score',
      statKills: 'Defeated',
      statShatters: 'Combo Bursts',
      statCombo: 'Max Combo',
      skillPrefixBasic: 'Attack',
      skillPrefixS1: 'Skill',
      skillPrefixDash: 'Dash',
      skillPrefixUlt: 'Ult',
    },
    zh: {
      csTitle: '选择你的神话英雄',
      csSubtitle: '挑选来自古今传说的出战英雄与 AI 伙伴，迎战东海妖魔大军！',
      switchLangBtn: '🌐 English',
      partnerLabel: '第二步 · 选择你的 AI 助战伙伴:',
      controlsMini: 'WASD 移动 · 左键轻击 · R 棍势重击 · Shift 闪身 · 1 定身法 · 2 身外身法 · H 饮葫芦 · Q/E 大招 · V 切换视角',
      startBtn: '踏火出战 · START',
      statAtk: '攻击',
      statSpd: '移速',
      statHp: '生命',
      scoreLabel: '斩妖积分',
      comboLabel: '连击 COMBO',
      keyBasic: '左键 / J',
      keySkill1: '右键 / K',
      keyUlt: '按 <kbd>Q</kbd> / <kbd>E</kbd> 大招',
      allyHint: '按 <kbd>F</kbd> 唤伙伴护盾与爆发',
      allySkillName: '伙伴援护',
      shieldActive: '护盾护体',
      waveFmt: (w, m) => `第 ${w} 波 / ${m}`,
      waveEndlessFmt: (w) => `无尽第 ${w} 波`,
      enemiesLeft: (n) => `剩余妖魔: ${n}`,
      bossName: '孽海妖龙 · 东海煞王',
      bossPhase1: '东海妖威',
      bossPhase2: '狂暴二阶段',
      stateEscort: '并肩随行',
      stateEngage: '迎敌协战',
      stateCombo: '追击合击!',
      stateAssist: '护盾援护!',
      stateUlt: '终极合击!',
      shatterPop: '共鸣爆裂!',
      shieldPop: (n) => `护盾抵挡 -${n}`,
      assistPop: '伙伴护盾 · 震荡波!',
      bossPhase2Pop: '孽海妖龙 · 狂暴二阶段!',
      waveBanners: {
        1: '第一波 · 东海浅滩 · 海族先锋',
        2: '第二波 · 幽冥暗礁 · 深海妖潮',
        3: '第三波 · 熔岩魔窟 · 烈焰魔军',
        4: '第四波 · 雷霆天劫 · 煞气妖将',
        5: '最终决战 · 东海龙渊 · 孽海妖龙！',
        bossEndless: (w) => `第 ${w} 波 · 混沌天尊降临！`,
        endless: (w) => `第 ${w} 波 · 混沌魔界无尽试炼`,
      },
      upBadge: '灵宝赐福 · WAVE CLEARED',
      upTitle: '择一神通，助阵下一波！',
      upSub: '与伙伴羁绊加深，选择一项强化：',
      pauseTitle: '战斗暂停 · PAUSED',
      pauseSub: '休整片刻，再战东海妖魔。',
      btnResume: '继续战斗',
      btnChangeHero: '更换英雄',
      btnRestart: '重新开始',
      btnPlayAgain: '再战一局',
      btnEndless: '继续无尽试炼',
      victoryBadge: '凯旋大捷 · VICTORY',
      victoryTitle: '我命由我不由天！',
      victoryDesc: (h, a) => `${h}与${a}同心协力，成功击溃东海孽龙！`,
      defeatBadge: '力竭暂退 · DEFEAT',
      defeatTitle: '战意未熄，来日再战！',
      defeatDesc: (w, a) => `坚持到了第 ${w} 波。危急时按 F 召唤${a}施放护盾与控场吧！`,
      statScore: '最终积分',
      statKills: '斩妖总数',
      statShatters: '共鸣爆裂',
      statCombo: '最高连击',
      skillPrefixBasic: '普攻',
      skillPrefixS1: '技能',
      skillPrefixDash: '位移',
      skillPrefixUlt: '大招',
    },
  };

  // ============================================================================
  // 8 PLAYABLE LEGENDARY HEROES (ALL FROM MYTHS & LEGENDS — ALL PLAYABLE AS AI!)
  // ============================================================================
  const HEROES = [
    {
      id: 'nezha',
      defaultAlly: 'aobing',
      element: 'fire',
      avatarChar: { zh: '吒', en: '🔥' },
      icon: '🔥',
      ultSymbol: '☯',
      color: '#ff5a2a',
      accent: '#ffd166',
      glow: 'rgba(255, 92, 42, 0.45)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #ff9345, #d9251d 70%, #5c0909)',
      name: { zh: '哪吒', en: 'Nezha' },
      title: { zh: '封神 · 魔丸莲火', en: 'Chinese Legend · Lotus Flame' },
      role: { zh: '烈焰战士 · 均衡爆发', en: 'Flame Bruiser' },
      desc: {
        zh: '出自《封神演义》。脚踏风火轮、手持火尖枪与乾坤圈，灼烧敌人并与伙伴触发高额「共鸣爆裂」！',
        en: 'From Investiture of the Gods. Rides Wind-Fire Wheels with Fire Spear & Universe Ring for blazing Duo Shatters!',
      },
      skills: {
        basic: { icon: '🔥', zh: '火尖枪', en: 'Fire Spear' },
        skill1: { icon: '⭕', zh: '乾坤圈', en: 'Universe Ring' },
        dash: { icon: '💨', zh: '风火轮', en: 'Fire Wheels' },
        ult: { icon: '☯', zh: '冰火双莲', en: 'Dual Lotus' },
      },
      stats: { hp: 128, speed: 302, damage: 25, range: 98, atkCd: 0.21, s1Cd: 4.4, s1Dmg: 28, dashCd: 2.7 },
      bars: { atk: 78, spd: 82, hp: 72 },
      s1Mode: 'boomerang',
      ultStyle: 'taiji',
      partnerPerk: {
        zh: '助战效果：哪吒踏火猛攻灼烧敌人，按 F 触发红莲业火护盾与六朵烈焰火莲阵！',
        en: 'Partner Perk: Nezha ignites enemies with Fire Spear and unleashes a Crimson Lotus Shield + Flame Ring on F!',
      },
      quotes: {
        start: { zh: '来得好！小爷正手痒呢！', en: 'Bring it on! My spear is burning!' },
        skill: { zh: '看我乾坤圈！', en: 'Catch my Universe Ring!' },
        ult: { zh: '我命由我不由天！', en: 'My fate is mine alone!' },
        assist: { zh: '红莲护体，妖魔退散！', en: 'Lotus flame barrier, stand back!' },
      },
    },
    {
      id: 'aobing',
      defaultAlly: 'nezha',
      element: 'ice',
      avatarChar: { zh: '丙', en: '❄️' },
      icon: '❄️',
      ultSymbol: '❄️',
      color: '#4adfff',
      accent: '#d6fbff',
      glow: 'rgba(64, 220, 255, 0.45)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #b5f6ff, #1f8ec7 70%, #0a2d54)',
      name: { zh: '敖丙', en: 'Ao Bing' },
      title: { zh: '封神 · 东海龙子', en: 'Chinese Legend · Dragon Prince' },
      role: { zh: '寒冰控场 · 万龙护盾', en: 'Frost Controller' },
      desc: {
        zh: '出自《封神演义》东海龙族。挥舞海盐珍珠冰锤冰封减速妖魔，施展玄冰龙珠与万龙冰封大招！',
        en: 'Dragon Prince of the East Sea. Wields Ice Hammers to freeze demons, casting Frost Orbs & Myriad Dragon Frost!',
      },
      skills: {
        basic: { icon: '🔨', zh: '海盐冰锤', en: 'Ice Hammer' },
        skill1: { icon: '🧊', zh: '玄冰龙珠', en: 'Frost Orb' },
        dash: { icon: '❄️', zh: '踏霜疾行', en: 'Frost Glide' },
        ult: { icon: '🐉', zh: '万龙冰封', en: 'Dragon Frost' },
      },
      stats: { hp: 138, speed: 290, damage: 24, range: 102, atkCd: 0.22, s1Cd: 4.2, s1Dmg: 27, dashCd: 2.8 },
      bars: { atk: 74, spd: 76, hp: 82 },
      s1Mode: 'boomerang',
      ultStyle: 'frost',
      partnerPerk: {
        zh: '助战效果：敖丙挥锤冰封减速妖魔，按 F 召唤万龙甲护盾与极寒冰锥阵！',
        en: 'Partner Perk: Ao Bing freezes & slows foes and summons Myriad Dragon Scale Shield + Rising Ice Spires on F!',
      },
      quotes: {
        start: { zh: '寒霜所至，妖邪无处遁形！', en: 'My frost shall freeze every demon here.' },
        skill: { zh: '玄冰龙珠，去！', en: 'Frost Dragon Orb!' },
        ult: { zh: '万龙冰封阵，启！', en: 'Myriad Dragon Frost Domain!' },
        assist: { zh: '万龙甲护你周全！', en: 'Dragon Scale Shield — I have your back!' },
      },
    },
    {
      id: 'wukong',
      defaultAlly: 'nezha',
      element: 'fire',
      avatarChar: { zh: '圣', en: '🐵' },
      icon: '🐵',
      ultSymbol: '👑',
      color: '#ff951c',
      accent: '#ffe36e',
      glow: 'rgba(255, 162, 36, 0.48)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #ffe680, #d46b08 70%, #5c1906)',
      name: { zh: '孙悟空', en: 'Sun Wukong' },
      title: { zh: '西游 · 齐天大圣', en: 'Journey to the West · Monkey King' },
      role: { zh: '超长棍扫 · 筋斗云', en: 'Great Sage' },
      desc: {
        zh: '出自《西游记》。手持如意金箍棒拥有超长横扫范围，踏筋斗云高速穿梭，大招「法天象地」天雷镇压！',
        en: 'From Journey to the West. Wields the extending Ruyi Jingu Bang, rides Somersault Cloud, and rains Heavenly Lightning!',
      },
      skills: {
        basic: { icon: '🏏', zh: '如意金箍棒', en: 'Jingu Bang' },
        skill1: { icon: '🌀', zh: '旋风金箍棒', en: 'Staff Throw' },
        dash: { icon: '☁️', zh: '筋斗云', en: 'Cloud Dash' },
        ult: { icon: '👑', zh: '法天象地', en: 'Great Sage' },
      },
      stats: { hp: 142, speed: 320, damage: 28, range: 128, atkCd: 0.22, s1Cd: 4.2, s1Dmg: 30, dashCd: 2.4 },
      bars: { atk: 85, spd: 92, hp: 84 },
      s1Mode: 'boomerang',
      ultStyle: 'sage',
      partnerPerk: {
        zh: '助战效果：孙悟空以金箍棒大范围横扫，按 F 召唤大圣护盾与四道齐天金雷！',
        en: 'Partner Perk: Sun Wukong sweeps demons with huge golden staff arcs and calls 4 Heavenly Lightning bolts on F!',
      },
      quotes: {
        start: { zh: '吃俺老孙一棒！', en: 'Taste the Monkey King’s Golden Staff!' },
        skill: { zh: '金箍棒，变大飞去！', en: 'Spinning Jingu Bang!' },
        ult: { zh: '齐天大圣在此，妖魔受死！', en: 'GREAT SAGE HEAVEN’S EQUAL!' },
        assist: { zh: '莫慌，俺老孙来助阵！', en: 'Hold tight — the Monkey King is here!' },
      },
    },
    {
      id: 'yangjian',
      defaultAlly: 'nezha',
      element: 'lightning',
      avatarChar: { zh: '戬', en: '👁️' },
      icon: '👁️',
      ultSymbol: '👁️',
      color: '#46c8ff',
      accent: '#ffe27a',
      glow: 'rgba(70, 200, 255, 0.5)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #ffe699, #2488cc 68%, #10254a)',
      name: { zh: '杨戬', en: 'Yang Jian' },
      title: { zh: '封神 · 二郎显圣真君', en: 'Chinese Legend · Erlang Shen' },
      role: { zh: '天眼圣光 · 三尖两刃刀', en: 'Celestial General' },
      desc: {
        zh: '出自中国神话天庭第一战神。挥舞三尖两刃刀破阵斩妖，开启眉心天眼射出可瞄准的贯穿天罚金光！',
        en: 'Three-Eyed Celestial General of Heaven. Sweeps with his Three-Pointed Glaive and fires an aimable Third Eye Sky-Beam!',
      },
      skills: {
        basic: { icon: '🔱', zh: '三尖两刃刀', en: 'Celestial Glaive' },
        skill1: { icon: '🌙', zh: '御刀飞斩', en: 'Glaive Throw' },
        dash: { icon: '✨', zh: '纵地金光', en: 'Cloud-Step' },
        ult: { icon: '👁️', zh: '天眼破妄光', en: 'Third Eye Beam' },
      },
      stats: { hp: 136, speed: 314, damage: 27, range: 120, atkCd: 0.21, s1Cd: 4.0, s1Dmg: 31, dashCd: 2.4 },
      bars: { atk: 86, spd: 88, hp: 80 },
      s1Mode: 'boomerang',
      ultStyle: 'celestial_beam',
      partnerPerk: {
        zh: '助战效果：杨戬踏金光瞬移斩妖，按 F 睁开天眼净化弹幕并降下天罚神光！',
        en: 'Partner Perk: Yang Jian cloud-steps into battle and opens his Third Eye on F to erase enemy orbs & blast foes!',
      },
      quotes: {
        start: { zh: '清源妙道真君在此，何方妖孽！', en: 'Erlang Shen stands watch. Demons, yield!' },
        skill: { zh: '三尖两刃刀，去！', en: 'Celestial Glaive, strike!' },
        ult: { zh: '天眼开！神光破万邪！', en: 'THIRD EYE OPEN — HEAVENLY JUDGMENT!' },
        assist: { zh: '天眼护佑，邪祟尽散！', en: 'By Heaven’s Eye, I shield you!' },
      },
    },
    {
      id: 'mulan',
      defaultAlly: 'aobing',
      element: 'wind',
      avatarChar: { zh: '兰', en: '🌸' },
      icon: '🌸',
      ultSymbol: '🌸',
      color: '#ff6ba8',
      accent: '#ffd8e8',
      glow: 'rgba(255, 107, 168, 0.5)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #ffd4e5, #d6285a 68%, #590a22)',
      name: { zh: '花木兰', en: 'Hua Mulan' },
      title: { zh: '木兰辞 · 巾帼英雄', en: 'Chinese Legend · Heroine' },
      role: { zh: '极速双剑 · 落英剑舞', en: 'Blossom Duelist' },
      desc: {
        zh: '出自《木兰辞》。全角色最快攻速与灵动身法！双剑连斩如疾风骤雨，大招「落英剑舞」三柄飞剑环绕斩敌！',
        en: 'Legendary heroine of the Ballad of Mulan. Fastest twin-sword strikes, swift dashes, and an orbiting Blossom Sword Storm!',
      },
      skills: {
        basic: { icon: '⚔️', zh: '双剑连斩', en: 'Twin Jian' },
        skill1: { icon: '🌸', zh: '飞花旋剑', en: 'Blossom Blade' },
        dash: { icon: '💨', zh: '踏花掠影', en: 'Blossom Dash' },
        ult: { icon: '🌺', zh: '落英剑舞', en: 'Blossom Storm' },
      },
      stats: { hp: 126, speed: 334, damage: 23, range: 96, atkCd: 0.16, s1Cd: 3.8, s1Dmg: 29, dashCd: 2.2 },
      bars: { atk: 79, spd: 98, hp: 74 },
      s1Mode: 'boomerang',
      ultStyle: 'blossom_storm',
      partnerPerk: {
        zh: '助战效果：花木兰高速突袭双剑标记敌人，按 F 甩出三道旋风落英飞剑护驾！',
        en: 'Partner Perk: Hua Mulan strikes at lightning speed and launches 3 swirling Blossom Blades + shield on F!',
      },
      quotes: {
        start: { zh: '万里赴戎机，关山度若飞！', en: 'Swift as the wind — Mulan enters the fray!' },
        skill: { zh: '飞花逐月，斩！', en: 'Blossom Cyclone Blade!' },
        ult: { zh: '落英缤纷 · 剑舞惊鸿！', en: 'BLOSSOM SWORD STORM!' },
        assist: { zh: '别怕，木兰与你并肩破敌！', en: 'Stand firm — my blades guard your side!' },
      },
    },
    {
      id: 'thor',
      defaultAlly: 'arthur',
      element: 'lightning',
      avatarChar: { zh: '雷', en: '⚡' },
      icon: '⚡',
      ultSymbol: '⚡',
      color: '#3ec6ff',
      accent: '#e0f7ff',
      glow: 'rgba(62, 198, 255, 0.52)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #c8f3ff, #1f6bc4 68%, #0d1d42)',
      name: { zh: '索尔', en: 'Thor' },
      title: { zh: '北欧神话 · 雷神', en: 'Norse Myth · God of Thunder' },
      role: { zh: '重锤击飞 · 诸神雷暴', en: 'Storm Bruiser' },
      desc: {
        zh: '出自北欧神话阿斯加德。挥舞雷神之锤姆乔尔尼尔重击震飞群魔，投掷回旋飞锤，大招召唤诸神黄昏天雷风暴！',
        en: 'Asgard’s God of Thunder. Crushes foes with Mjölnir’s heavy knockback, throws his returning hammer, and summons Ragnarok Storm!',
      },
      skills: {
        basic: { icon: '🔨', zh: '雷锤重击', en: 'Mjölnir Strike' },
        skill1: { icon: '⚡', zh: '飞锤回旋', en: 'Mjölnir Throw' },
        dash: { icon: '🌩️', zh: '彩虹桥闪雷', en: 'Bifrost Dash' },
        ult: { icon: '⛈️', zh: '诸神黄昏雷暴', en: 'Ragnarok Storm' },
      },
      stats: { hp: 162, speed: 296, damage: 36, range: 108, atkCd: 0.27, s1Cd: 4.1, s1Dmg: 35, dashCd: 2.6 },
      bars: { atk: 96, spd: 78, hp: 96 },
      s1Mode: 'boomerang',
      ultStyle: 'ragnarok',
      partnerPerk: {
        zh: '助战效果：索尔重锤高额击飞并投掷雷神之锤，按 F 降下彩虹桥雷霆重击与连环落雷！',
        en: 'Partner Perk: Thor delivers thunderous knockback blows and calls a Bifrost Slam + 4 Storm Bolts on F!',
      },
      quotes: {
        start: { zh: '以阿斯加德之名，雷霆降临！', en: 'For Asgard! Let the thunder roll!' },
        skill: { zh: '姆乔尔尼尔，听我号令！', en: 'Mjölnir, fly true!' },
        ult: { zh: '诸神黄昏 · 万钧雷暴！', en: 'FEEL THE THUNDER OF RAGNAROK!' },
        assist: { zh: '雷神护盾在此，尽情冲锋！', en: 'By Odin’s beard, I’ve got your back!' },
      },
    },
    {
      id: 'arthur',
      defaultAlly: 'thor',
      element: 'light',
      avatarChar: { zh: '王', en: '👑' },
      icon: '👑',
      ultSymbol: '⚔️',
      color: '#ffd242',
      accent: '#fff5bf',
      glow: 'rgba(255, 210, 66, 0.52)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #fff1a8, #c48a10 68%, #1e315c)',
      name: { zh: '亚瑟王', en: 'King Arthur' },
      title: { zh: '亚瑟王传说 · 圣剑之王', en: 'Arthurian Legend · Camelot' },
      role: { zh: '圣剑剑气 · 誓约胜利之剑', en: 'Holy Paladin' },
      desc: {
        zh: '出自不列颠圆桌骑士传说。挥舞圣剑王者之剑斩出扇形圣光剑气波，大招举剑引爆贯穿战场的金色誓约光柱！',
        en: 'Legendary King of Camelot. Fires a fan of piercing Excalibur light crescents and unleashes a monumental golden Excalibur blast!',
      },
      skills: {
        basic: { icon: '🗡️', zh: '圣剑横扫', en: 'Excalibur Sweep' },
        skill1: { icon: '✨', zh: '圣光剑气波', en: 'Excalibur Wave' },
        dash: { icon: '🛡️', zh: '骑士冲锋', en: 'Valor Charge' },
        ult: { icon: '⚔️', zh: '誓约胜利之剑', en: 'Excalibur!' },
      },
      stats: { hp: 156, speed: 304, damage: 34, range: 118, atkCd: 0.25, s1Cd: 3.9, s1Dmg: 24, dashCd: 2.5 },
      bars: { atk: 94, spd: 82, hp: 92 },
      s1Mode: 'wave_slash',
      ultStyle: 'excalibur',
      partnerPerk: {
        zh: '助战效果：亚瑟王齐射圣剑剑气清怪，按 F 展开阿瓦隆圣盾净化敌方弹幕并震飞妖魔！',
        en: 'Partner Perk: King Arthur fires Excalibur crescent fans and raises Avalon Sanctuary on F to clear orbs & knock back foes!',
      },
      quotes: {
        start: { zh: '为了卡美洛的荣耀，拔剑吧！', en: 'For the honor of Camelot — draw steel!' },
        skill: { zh: '圣剑之光，破阵！', en: 'Excalibur Wave!' },
        ult: { zh: '誓约胜利之剑 —— EXCALIBUR！', en: 'SWORD OF PROMISED VICTORY — EXCALIBUR!' },
        assist: { zh: '阿瓦隆圣域守护着你！', en: 'Avalon’s light shields you!' },
      },
    },
    {
      id: 'zeus',
      defaultAlly: 'thor',
      element: 'lightning',
      avatarChar: { zh: '宙', en: '🌩️' },
      icon: '🌩️',
      ultSymbol: '⚡',
      color: '#ffdf4d',
      accent: '#7ce8ff',
      glow: 'rgba(255, 223, 77, 0.52)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #fff6b8, #d99b0b 65%, #1d356b)',
      name: { zh: '宙斯', en: 'Zeus' },
      title: { zh: '希腊神话 · 奥林匹斯众神之王', en: 'Greek Myth · King of Olympus' },
      role: { zh: '神雷爆破 · 众神之怒', en: 'Sky Sovereign' },
      desc: {
        zh: '出自古希腊神话奥林匹斯神王。投掷高爆连环雷霆球轰碎敌阵，疾闪雷步穿梭战场，大招「奥林匹斯之怒」八方神雷齐降！',
        en: 'King of the Greek Gods. Hurls exploding Master Thunderbolts, blinks in lightning arcs, and summons the 8-pillar Wrath of Olympus!',
      },
      skills: {
        basic: { icon: '⚡', zh: '神王雷矢', en: 'Thunderbolt' },
        skill1: { icon: '💥', zh: '天雷爆裂球', en: 'Chain Bolt' },
        dash: { icon: '🌩️', zh: '奥林匹斯雷闪', en: 'Olympian Flash' },
        ult: { icon: '🏛️', zh: '奥林匹斯之怒', en: 'Wrath of Olympus' },
      },
      stats: { hp: 132, speed: 316, damage: 29, range: 112, atkCd: 0.21, s1Cd: 4.0, s1Dmg: 40, dashCd: 2.3 },
      bars: { atk: 92, spd: 89, hp: 78 },
      s1Mode: 'thunder_blast',
      ultStyle: 'olympus',
      partnerPerk: {
        zh: '助战效果：宙斯雷闪突进投掷天雷爆裂球，按 F 赐予神盾埃癸斯并召唤五道神王天雷！',
        en: 'Partner Perk: Zeus thunder-blinks & hurls exploding Thunderbolts, granting the Aegis Shield + 5 Sky Bolts on F!',
      },
      quotes: {
        start: { zh: '奥林匹斯众神之王驾临，跪伏吧！', en: 'Kneel before the King of Olympus!' },
        skill: { zh: '接我神王雷霆！', en: 'Master Thunderbolt!' },
        ult: { zh: '感受奥林匹斯神王之怒吧！', en: 'WITNESS THE WRATH OF OLYMPUS!' },
        assist: { zh: '神盾埃癸斯护佑着你！', en: 'The Aegis of Olympus protects you!' },
      },
    },
    {
      id: 'athena',
      defaultAlly: 'zeus',
      element: 'light',
      avatarChar: { zh: '雅', en: '🛡️' },
      icon: '🛡️',
      ultSymbol: '🏛️',
      color: '#ffe078',
      accent: '#9cf4ff',
      glow: 'rgba(255, 224, 120, 0.5)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #fff4c4, #c9971c 68%, #3d2a08)',
      name: { zh: '雅典娜', en: 'Athena' },
      title: { zh: '希腊神话 · 智慧与战争女神', en: 'Greek Myth · Goddess of War' },
      role: { zh: '圣盾守护 · 破阵长矛', en: 'Aegis Vanguard' },
      desc: {
        zh: '出自古希腊神话。挥舞黄金圣矛与埃癸斯之盾，投掷回旋圣盾弹射群魔，大招展开「雅典娜圣域」净弹护体！',
        en: 'Greek Goddess of Wisdom & War. Hurls her ricocheting Aegis Shield and raises the golden Sanctuary Dome to erase orbs & heal!',
      },
      skills: {
        basic: { icon: '🔱', zh: '圣矛突刺', en: 'Aegis Spear' },
        skill1: { icon: '🛡️', zh: '埃癸斯飞盾', en: 'Aegis Ricochet' },
        dash: { icon: '🦉', zh: '枭翼疾闪', en: 'Owl Glide' },
        ult: { icon: '🏛️', zh: '雅典娜圣域', en: 'Aegis Sanctuary' },
      },
      stats: { hp: 156, speed: 300, damage: 27, range: 118, atkCd: 0.22, s1Cd: 4.0, s1Dmg: 30, dashCd: 2.6 },
      bars: { atk: 82, spd: 80, hp: 94 },
      s1Mode: 'boomerang',
      ultStyle: 'aegis_dome',
      partnerPerk: {
        zh: '助战效果：雅典娜投掷回旋飞盾控场，按 F 展开黄金圣域净化全屏弹幕并强力回血套盾！',
        en: 'Partner Perk: Athena ricochets her Aegis Shield and raises a Golden Sanctuary Dome on F to erase orbs + heal & shield!',
      },
      quotes: {
        start: { zh: '智慧与勇气必胜，随我破阵！', en: 'Wisdom guides the spear — advance!' },
        skill: { zh: '埃癸斯之盾，飞旋！', en: 'Aegis Shield, strike true!' },
        ult: { zh: '雅典娜圣域 · 诸邪退散！', en: 'SANCTUARY OF ATHENA!' },
        assist: { zh: '圣盾降临，守护吾友！', en: 'By the Aegis, stand unharmed!' },
      },
    },
    {
      id: 'anubis',
      defaultAlly: 'athena',
      element: 'void',
      avatarChar: { zh: '冥', en: '🐺' },
      icon: '🐺',
      ultSymbol: '🔺',
      color: '#38f2c8',
      accent: '#ffe066',
      glow: 'rgba(56, 242, 200, 0.5)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #76ffe0, #167a68 68%, #0c1220)',
      name: { zh: '阿努比斯', en: 'Anubis' },
      title: { zh: '埃及神话 · 冥界守护神', en: 'Egyptian Myth · Underworld' },
      role: { zh: '灵魂牵引 · 冥界审判', en: 'Soul Warden' },
      desc: {
        zh: '出自古埃及神话。挥舞弯刃镰刀收割灵魂，施放牵引聚怪的冥界灵魂球，大招降下「金字塔审判」镇压全场！',
        en: 'Egyptian Guardian of the Underworld. Reaps with his Khopesh, fires gravity Soul Orbs, and summons the Pyramid of Judgment!',
      },
      skills: {
        basic: { icon: '🌙', zh: '冥镰斩击', en: 'Khopesh Reap' },
        skill1: { icon: '💠', zh: '安卡灵魂球', en: 'Soul Ankh Orb' },
        dash: { icon: '🌪️', zh: '沙暴幻影', en: 'Sand Mirage' },
        ult: { icon: '🔺', zh: '金字塔审判', en: 'Pyramid Judgment' },
      },
      stats: { hp: 144, speed: 308, damage: 29, range: 112, atkCd: 0.22, s1Cd: 4.1, s1Dmg: 38, dashCd: 2.5 },
      bars: { atk: 88, spd: 84, hp: 86 },
      s1Mode: 'soul_orb',
      ultStyle: 'pyramid_judgment',
      partnerPerk: {
        zh: '助战效果：阿努比斯释放牵引灵魂球聚怪，按 F 召唤冥界沙暴漩涡眩晕敌群并赐予法老护盾！',
        en: 'Partner Perk: Anubis pulls foes with Soul Orbs and summons an Underworld Sandstorm Vortex + Pharaoh Shield on F!',
      },
      quotes: {
        start: { zh: '冥界天平已倾，受审吧！', en: 'The scales of the Underworld await!' },
        skill: { zh: '安卡冥魂，吞噬！', en: 'Soul Ankh — consume them!' },
        ult: { zh: '冥界金字塔 · 灵魂审判！', en: 'JUDGMENT OF THE UNDERWORLD!' },
        assist: { zh: '法老护佑，亡灵止步！', en: 'The Underworld shields my ally!' },
      },
    },
    {
      id: 'amaterasu',
      defaultAlly: 'mulan',
      element: 'fire',
      avatarChar: { zh: '照', en: '☀️' },
      icon: '☀️',
      ultSymbol: '☀️',
      color: '#ffaa28',
      accent: '#fff3a8',
      glow: 'rgba(255, 178, 46, 0.54)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #fff4a8, #e66a18 65%, #7a1018)',
      name: { zh: '天照大神', en: 'Amaterasu' },
      title: { zh: '日本神话 · 太阳女神', en: 'Japanese Myth · Sun Goddess' },
      role: { zh: '烈日齐射 · 日轮超新星', en: 'Solar Sovereign' },
      desc: {
        zh: '出自日本高天原神话。背负八咫镜挥洒五道烈日羽扇火芒，大招悬空召唤炽热日轮超新星焚尽一切妖魔！',
        en: 'Japanese Goddess of the Sun. Fans 5 blazing solar rays from her Yata-no-Kagami mirror and summons a colossal Rising Sun Supernova!',
      },
      skills: {
        basic: { icon: '🔥', zh: '日炎神斩', en: 'Solar Slash' },
        skill1: { icon: '☀️', zh: '八咫烈日扇', en: 'Sunburst Fan' },
        dash: { icon: '✨', zh: '破晓闪光', en: 'Dawn Flash' },
        ult: { icon: '🌅', zh: '天岩户·日轮降世', en: 'Rising Supernova' },
      },
      stats: { hp: 134, speed: 322, damage: 26, range: 108, atkCd: 0.19, s1Cd: 3.9, s1Dmg: 22, dashCd: 2.3 },
      bars: { atk: 86, spd: 92, hp: 78 },
      s1Mode: 'solar_fan',
      ultStyle: 'solar_eclipse',
      partnerPerk: {
        zh: '助战效果：天照大神齐射烈日火羽灼烧妖群，按 F 释放破晓日耀为队友回血并射出五道日光！',
        en: 'Partner Perk: Amaterasu fires 5-ray Sunburst Fans and casts Dawn Solar Flare on F to heal +25 HP & ignite foes!',
      },
      quotes: {
        start: { zh: '天照神光所照，黑暗尽散！', en: 'By the Rising Sun, darkness fades!' },
        skill: { zh: '烈日羽芒，齐发！', en: 'Sunburst Fan!' },
        ult: { zh: '天岩户启 · 日轮降世！', en: 'RISE — DIVINE SOLAR SUPERNOVA!' },
        assist: { zh: '破晓神光，治愈并守护你！', en: 'Dawn’s radiance heals and guards you!' },
      },
    },
    {
      id: 'guanyu',
      defaultAlly: 'wukong',
      element: 'wind',
      avatarChar: { zh: '关', en: '🐉' },
      icon: '🐉',
      ultSymbol: '🐉',
      color: '#38e88c',
      accent: '#ffe373',
      glow: 'rgba(56, 232, 140, 0.52)',
      avatarBg: 'radial-gradient(circle at 30% 30%, #7affb8, #147a42 68%, #0a2918)',
      name: { zh: '关羽', en: 'Guan Yu' },
      title: { zh: '三国传说 · 武圣青龙', en: 'Chinese Legend · God of War' },
      role: { zh: '超长重劈 · 青龙偃月', en: 'Warlord Cleaver' },
      desc: {
        zh: '出自《三国演义》武圣传奇。手持青龙偃月刀拥有全场最强重劈范围，挥出三道青龙月牙刀气，大招召唤青龙腾空横扫！',
        en: 'Legendary Chinese God of War. Cleaves hordes with the Green Dragon Crescent Blade, fires emerald dragon waves, and summons a Jade Dragon!',
      },
      skills: {
        basic: { icon: '🗡️', zh: '青龙偃月斩', en: 'Dragon Cleave' },
        skill1: { icon: '🌙', zh: '青龙刀气波', en: 'Crescent Wave' },
        dash: { icon: '🐎', zh: '赤兔突袭', en: 'Red Hare Charge' },
        ult: { icon: '🐉', zh: '青龙现世斩', en: 'Green Dragon!' },
      },
      stats: { hp: 168, speed: 300, damage: 38, range: 132, atkCd: 0.27, s1Cd: 4.1, s1Dmg: 30, dashCd: 2.5 },
      bars: { atk: 98, spd: 80, hp: 98 },
      s1Mode: 'dragon_slash',
      ultStyle: 'green_dragon',
      partnerPerk: {
        zh: '助战效果：关羽挥舞青龙偃月刀发出翠绿刀气，按 F 施展武圣青龙旋风斩震飞四方妖魔！',
        en: 'Partner Perk: Guan Yu cleaves foes with Emerald Dragon Waves and unleashes a 360° War God Whirlwind + Shield on F!',
      },
      quotes: {
        start: { zh: '关某在此，插标卖首之徒受死！', en: 'Guan Yu stands ready — face my blade!' },
        skill: { zh: '青龙月牙斩，破！', en: 'Green Dragon Crescent Wave!' },
        ult: { zh: '青龙现世 · 偃月破万军！', en: 'AWAKEN — GREEN DRAGON CRESCENT!' },
        assist: { zh: '义薄云天，关某替你开路！', en: 'Fear not — the God of War guards you!' },
      },
    },
  ];

  const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

  // ============================================================================
  // 4 VOTABLE REALISTIC 3D BATTLE MAPS
  // ============================================================================
  const BATTLE_MAPS = {
    east_sea: { id: 'east_sea', icon: '🌊', name: { en: 'East Sea Sanctuary', zh: '东海仙岛' } },
    volcano:  { id: 'volcano',  icon: '🌋', name: { en: 'Volcanic Caldera', zh: '熔岩火山' } },
    glacier:  { id: 'glacier',  icon: '❄️', name: { en: 'Frozen Glacier', zh: '极寒冰原' } },
    desert:   { id: 'desert',   icon: '🏜️', name: { en: 'Golden Heliopolis', zh: '黄金沙漠' } },
  };

  // ============================================================================
  // PROCEDURAL WEB AUDIO ENGINE
  // ============================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      ui.btnMute.textContent = this.muted ? '🔇' : '🔊';
    }

    tone(freq, endFreq, dur, type = 'sine', vol = 0.14, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    noise(dur, vol = 0.1, filterFreq = 1200) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    }

    attack(step, heavy = false) {
      const base = heavy ? 170 : step === 3 ? 280 : step === 2 ? 360 : 420;
      this.noise(heavy || step === 3 ? 0.17 : 0.1, heavy ? 0.15 : 0.11, heavy ? 600 : 1300);
      this.tone(base, base * 0.4, heavy || step === 3 ? 0.18 : 0.11, 'sawtooth', heavy ? 0.13 : 0.09);
      if (step === 3 || heavy) this.tone(150, 55, 0.22, 'triangle', 0.15);
    }

    skillThrow() {
      this.tone(760, 1280, 0.14, 'triangle', 0.12);
      this.tone(1140, 860, 0.18, 'sine', 0.08, 0.04);
    }

    ringHit() {
      this.tone(1080, 1520, 0.09, 'sine', 0.1);
      this.tone(540, 320, 0.09, 'triangle', 0.08);
    }

    dash() {
      this.noise(0.18, 0.12, 750);
      this.tone(240, 580, 0.14, 'sine', 0.09);
    }

    allyAttack() {
      this.tone(880, 420, 0.14, 'triangle', 0.09);
      this.tone(1420, 1120, 0.12, 'sine', 0.06, 0.02);
    }

    shield() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, n * 1.03, 0.22, 'sine', 0.09, i * 0.04));
    }

    shatter() {
      this.tone(140, 45, 0.28, 'sawtooth', 0.16);
      this.noise(0.22, 0.15, 1100);
      this.tone(1320, 1980, 0.16, 'sine', 0.1, 0.02);
      this.tone(990, 1480, 0.18, 'triangle', 0.08, 0.05);
    }

    ultimate() {
      const pentatonic = [293.66, 329.63, 392.0, 440.0, 587.33, 783.99];
      pentatonic.forEach((n, i) => this.tone(n, n * 1.02, 0.55, 'triangle', 0.11, i * 0.055));
      this.tone(110, 52, 0.65, 'sawtooth', 0.15);
      this.noise(0.45, 0.14, 900);
    }

    hit() { this.tone(220, 95, 0.07, 'square', 0.06); }
    playerHurt() {
      this.tone(180, 65, 0.22, 'sawtooth', 0.14);
      this.noise(0.14, 0.12, 400);
    }
    waveClear() {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, n, 0.28, 'triangle', 0.1, i * 0.07));
    }
    bossAppear() {
      this.tone(95, 52, 0.7, 'sawtooth', 0.16);
      this.tone(142, 74, 0.65, 'triangle', 0.14, 0.08);
    }
    defeat() {
      const notes = [440, 392, 329.63, 261.63];
      notes.forEach((n, i) => this.tone(n, n * 0.96, 0.35, 'sine', 0.1, i * 0.13));
    }
  }

  const sfx = new SoundEngine();

  // ============================================================================
  // CONSTANTS & UTILITIES
  // ============================================================================
  const WORLD = { w: 1640, h: 1080, pad: 86 };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const randInt = (lo, hi) => Math.floor(rand(lo, hi + 1));
  const lerp = (a, b, t) => a + (b - a) * t;
  const angleDiff = (a, b) => {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  };

  // ============================================================================
  // BILINGUAL UPGRADE POOL
  // ============================================================================
  const UPGRADES = [
    {
      id: 'atk_up',
      type: 'fire',
      icon: '⚔️',
      tag: { zh: '主战 · 攻击强化', en: 'Hero · Offense' },
      name: { zh: '神兵觉醒', en: 'Awakened Power' },
      desc: {
        zh: '普通攻击伤害 +25%，攻击范围扩大，压制力大幅提升！',
        en: 'Basic attack damage +25% and increased attack reach!',
      },
      apply: (g) => {
        g.player.basicDamage = Math.round(g.player.basicDamage * 1.25);
        g.player.basicRange += 16;
      },
    },
    {
      id: 'skill1_up',
      type: 'fire',
      icon: '💫',
      tag: { zh: '主战 · 技能强化', en: 'Hero · Skill 1' },
      name: { zh: '连环秘技', en: 'Chain Mastery' },
      desc: {
        zh: '技能 1 伤害 +30%，弹射/投射数量增加，冷却缩减 20%。',
        en: 'Skill 1 damage +30%, extra bounces/projectiles, and -20% cooldown.',
      },
      apply: (g) => {
        g.player.skill1Bounces += 3;
        g.player.skill1Damage = Math.round(g.player.skill1Damage * 1.3);
        g.player.skill1CooldownMax *= 0.8;
      },
    },
    {
      id: 'dash_up',
      type: 'fire',
      icon: '💨',
      tag: { zh: '主战 · 疾行强化', en: 'Hero · Mobility' },
      name: { zh: '疾风神行', en: 'Hyper Step' },
      desc: {
        zh: '移速 +15%，冲刺冷却缩减 25%，冲刺轨迹伤害翻倍。',
        en: 'Move speed +15%, Dash cooldown -25%, and dash trail damage doubled.',
      },
      apply: (g) => {
        g.player.speed = Math.round(g.player.speed * 1.15);
        g.player.dashCooldownMax *= 0.75;
        g.player.trailDamage *= 2;
      },
    },
    {
      id: 'ally_atk',
      type: 'ice',
      icon: '🤝',
      tag: { zh: '伙伴 · 协战强化', en: 'Ally · Assault' },
      name: { zh: '伙伴猛攻', en: 'Partner Fury' },
      desc: {
        zh: 'AI 伙伴攻击力 +35%，攻击更快，范围震荡扩大！',
        en: 'AI Partner deals +35% damage, attacks faster, with bigger AoE splash!',
      },
      apply: (g) => {
        g.ally.damage = Math.round(g.ally.damage * 1.35);
        g.ally.attackCooldownMax *= 0.8;
        g.ally.splashRadius += 24;
      },
    },
    {
      id: 'ally_shield',
      type: 'ice',
      icon: '🛡️',
      tag: { zh: '伙伴 · 护盾强化', en: 'Ally · Shield' },
      name: { zh: '万龙护体', en: 'Aegis Barrier' },
      desc: {
        zh: '伙伴援护冷却缩减 25%，护盾值 +25，并立即回复 35 点生命！',
        en: 'Ally assist cooldown -25%, shield strength +25, and heal 35 HP now!',
      },
      apply: (g) => {
        g.ally.assistCooldownMax *= 0.75;
        g.ally.shieldAmount += 25;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 35);
      },
    },
    {
      id: 'ally_nova',
      type: 'ice',
      icon: '❄️',
      tag: { zh: '伙伴 · 控场强化', en: 'Ally · Control' },
      name: { zh: '领域震荡', en: 'Nova Expansion' },
      desc: {
        zh: '伙伴援护爆发范围 +45%，控制时间大幅延长！',
        en: 'Ally Nova radius +45% with longer freeze/stun duration!',
      },
      apply: (g) => {
        g.ally.novaRadius += 60;
        g.ally.statusDuration += 1.5;
      },
    },
    {
      id: 'shatter_up',
      type: 'dual',
      icon: '💥',
      tag: { zh: '双雄 · 共鸣爆裂', en: 'Duo · Shatter' },
      name: { zh: '混元共鸣', en: 'Duo Resonance' },
      desc: {
        zh: '共鸣爆裂伤害 +45%，爆炸范围扩大，并额外增加大招充能！',
        en: 'Duo Shatter damage +45%, larger blast radius, and +30% Ultimate gain!',
      },
      apply: (g) => {
        g.shatterDamage = Math.round(g.shatterDamage * 1.45);
        g.shatterRadius += 30;
        g.synergyGainMult += 0.3;
      },
    },
    {
      id: 'vitality_up',
      type: 'dual',
      icon: '🪷',
      tag: { zh: '气血 · 续航强化', en: 'Vitality · Survival' },
      name: { zh: '七色宝莲身', en: 'Immortal Vitality' },
      desc: {
        zh: '生命上限 +35，立即恢复 60% 生命，受击无敌时间延长。',
        en: 'Max HP +35, restore 60% HP immediately, and longer invulnerability frames.',
      },
      apply: (g) => {
        g.player.maxHp += 35;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + Math.round(g.player.maxHp * 0.6));
        g.player.iFrameBonus += 0.25;
      },
    },
    {
      id: 'ult_up',
      type: 'dual',
      icon: '☯️',
      tag: { zh: '终极 · 大招强化', en: 'Ultimate · Surge' },
      name: { zh: '终极觉醒', en: 'Limit Break' },
      desc: {
        zh: '大招充能速度 +35%，终极技伤害 +40%，且立即获得 45% 能量！',
        en: 'Ultimate charge +35%, Ultimate damage +40%, and gain +45% charge immediately!',
      },
      apply: (g) => {
        g.synergyGainMult += 0.35;
        g.ultDamageMult += 0.4;
        g.synergy = Math.min(100, g.synergy + 45);
      },
    },
  ];

  // ============================================================================
  // MAIN GAME STATE
  // ============================================================================
  const game = {
    lang: 'zh', // 'en' | 'zh'
    selectedHeroId: 'wukong',
    selectedAllyId: 'nezha',
    gameMode: 'coop', // 'coop' | 'pvp' (Free-For-All)
    pvpBots: [],
    clones: [],
    afterimages: [],
    bmw: {
      stamina: 100,
      maxStamina: 100,
      staminaDelay: 0,
      focusMeter: 0,
      focusPoints: 0,
      gourdCharges: 5,
      maxGourd: 5,
      gourdCd: 0,
      immobilizeCd: 0,
      immobilizeCdMax: 10.5,
      clonesCd: 0,
      clonesCdMax: 16.5,
      slowMoTimer: 0,
      dodgeFlashTimer: 0,
      heavyAnim: 0,
      heavyOrbPower: 0,
      heavyLanded: false,
      bossIntroTimer: 0,
    },
    spectating: false,
    spectateTargetId: null,
    spectateTarget: null,
    killedById: null,
    killedByName: '',
    pvp: {
      redSize: 10, // Total FFA fighters (2-99)
      aliveCount: 10,
      botReserve: 0,
      selectedMap: 'east_sea',
      myMapVote: 'east_sea',
      mapVotes: { east_sea: 1, volcano: 0, glacier: 0, desert: 0 },
      nextBotId: 1,
      elimCounter: 0,
      rosterStats: [],
      leaderboard: [],
      winnerId: '',
      winnerName: '',
      winnerHeroId: '',
    },

    mode: 'lang', // lang | charselect | playing | upgrade | paused | victory | gameover
    endless: false,
    time: 0,
    hitstop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,

    camX: WORLD.w / 2,
    camY: WORLD.h / 2,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    firstPerson: false,
    fpPitch: -0.06,
    hitMarkerTimer: 0,

    wave: 1,
    maxWaves: 5,
    waveScale: 1,
    score: 0,
    kills: 0,
    shatters: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,

    synergy: 25,
    synergyGainMult: 1.0,
    shatterDamage: 50,
    shatterRadius: 120,
    ultDamageMult: 1.0,
    ultActive: 0,
    ultMaxDur: 2.6,
    ultElapsed: 0,
    ultPulseTimer: 0,
    ultCenterX: WORLD.w / 2,
    ultCenterY: WORLD.h / 2,
    ultAngle: 0,
    ultBolts: [],

    spawnQueue: [],
    spawnTimer: 0,
    waveBannerText: '',
    waveBannerTimer: 0,

    player: null,
    ally: null,
    remotePlayers: [],
    remoteUlts: [],
    coop: {
      active: false,
      role: 'solo', // 'solo' | 'host' | 'guest'
      room: '',
      playerId: '',
      playerName: '',
      lanUrl: '',
      localUrl: '',
      pendingRoom: '',
      sinceSeq: 0,
      syncTimer: 0,
      syncing: false,
      outEvents: [],
      knownIds: new Set(),
      reviveTimer: 0,
      serverInfo: null,
    },
    enemies: [],
    projectiles: [],
    playerProjectiles: [],
    slashes: [],
    trails: [],
    particles: [],
    ringsFx: [],
    texts: [],
    bubbles: [],
    ambientMotes: [],

    keys: new Set(),
    mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2, lastX: null, lastY: null, down: false, active: false },
    touch: { enabled: false, joyId: null, joyX: 0, joyY: 0, attackHeld: false, lookId: null, lastLookX: 0, lastLookY: 0 },
    attackBuffer: 0,
  };

  const t = () => I18N[game.lang];
  const heroCfg = (id) => HERO_MAP[id] || HEROES[0];

  // ============================================================================
  // LANGUAGE & CHARACTER SELECT UI
  // ============================================================================
  function setLanguage(lang) {
    game.lang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    applyLocalizationToUI();
  }

  function applyLocalizationToUI() {
    const L = t();
    ui.csTitle.textContent = L.csTitle;
    ui.csSubtitle.textContent = L.csSubtitle;
    ui.btnSwitchLangCs.textContent = L.switchLangBtn;
    ui.partnerLabel.textContent = L.partnerLabel;
    ui.controlsMini.textContent = L.controlsMini;
    ui.btnStart.textContent = L.startBtn;

    ui.hudScoreLabel.textContent = L.scoreLabel;
    ui.hudComboLabel.textContent = L.comboLabel;
    ui.keyBasic.textContent = L.keyBasic;
    ui.keySkill1.textContent = L.keySkill1;
    ui.keyUlt.innerHTML = L.keyUlt;
    ui.hudAllyHint.innerHTML = L.allyHint;
    ui.nameAlly.textContent = L.allySkillName;
    ui.shieldTag.textContent = L.shieldActive;

    ui.upBadge.textContent = L.upBadge;
    ui.upTitle.textContent = L.upTitle;
    ui.upSub.textContent = L.upSub;

    ui.pauseTitle.textContent = L.pauseTitle;
    ui.pauseSub.textContent = L.pauseSub;
    ui.btnResume.textContent = L.btnResume;
    ui.btnChangeHeroPause.textContent = L.btnChangeHero;
    ui.btnRestartPause.textContent = L.btnRestart;

    ui.statLblScore.textContent = L.statScore;
    ui.statLblKills.textContent = L.statKills;
    ui.statLblShatters.textContent = L.statShatters;
    ui.statLblCombo.textContent = L.statCombo;
    ui.btnEndless.textContent = L.btnEndless;
    ui.btnRestart.textContent = L.btnPlayAgain;
    ui.btnChangeHeroEnd.textContent = L.btnChangeHero;

    renderCharacterSelectGrid();
    updateCoopUI();
    if (game.player && game.ally) {
      applyHeroThemeToHUD();
      updateHUD();
    }
  }

  function openCharacterSelect() {
    game.mode = 'charselect';
    ui.screenLang.classList.add('hidden');
    ui.screenPause.classList.add('hidden');
    ui.screenEnd.classList.add('hidden');
    ui.screenUpgrade.classList.add('hidden');
    ui.hud.classList.add('hidden');
    ui.screenChar.classList.remove('hidden');
    applyLocalizationToUI();
  }

  function renderCharacterSelectGrid() {
    const L = t();
    ui.heroGrid.innerHTML = '';

    for (const h of HEROES) {
      const tile = document.createElement('div');
      tile.className = `hero-tile ${h.id === game.selectedHeroId ? 'selected' : ''}`;
      tile.style.setProperty('--hero-color', h.color);
      tile.style.setProperty('--hero-glow', h.glow);

      tile.innerHTML = `
        <div class="tile-top">
          <div class="tile-badge" style="background:${h.avatarBg}">${h.icon}</div>
          <div class="tile-info">
            <div class="tile-name">${h.name[game.lang]}</div>
            <div class="tile-title">${h.title[game.lang]}</div>
          </div>
        </div>
        <div class="tile-stats">
          <div class="mini-stat"><span>${L.statAtk}</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${h.bars.atk}%;background:${h.color}"></div></div></div>
          <div class="mini-stat"><span>${L.statSpd}</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${h.bars.spd}%;background:${h.accent}"></div></div></div>
          <div class="mini-stat"><span>${L.statHp}</span><div class="mini-bar"><div class="mini-bar-fill" style="width:${h.bars.hp}%;background:#5be39d"></div></div></div>
        </div>
      `;

      tile.addEventListener('click', () => {
        sfx.init();
        sfx.ringHit();
        game.selectedHeroId = h.id;
        // If user hasn't manually picked a custom partner yet, keep iconic default pair
        if (!game.customAllyPicked) {
          game.selectedAllyId = h.defaultAlly;
        }
        renderCharacterSelectGrid();
      });

      ui.heroGrid.appendChild(tile);
    }

    // Update Hero Preview Box
    const sel = heroCfg(game.selectedHeroId);
    const spCfg = HERO_SPECIAL_FORMS[sel.id] || HERO_SPECIAL_FORMS.wukong;
    ui.previewName.textContent = `${sel.icon} ${sel.name[game.lang]}`;
    ui.previewRole.textContent = sel.role[game.lang];
    ui.previewDesc.textContent = sel.desc[game.lang];
    ui.previewSkills.innerHTML = `
      <div class="prev-skill-chip">${sel.skills.basic.icon} <strong>${L.skillPrefixBasic}:</strong> ${sel.skills.basic[game.lang]}</div>
      <div class="prev-skill-chip">${sel.skills.skill1.icon} <strong>${L.skillPrefixS1}:</strong> ${sel.skills.skill1[game.lang]}</div>
      <div class="prev-skill-chip">${spCfg.icon} <strong>${game.lang === 'zh' ? '绝技 [2]' : 'Special [2]'}:</strong> ${spCfg.name[game.lang]}</div>
      <div class="prev-skill-chip">${sel.skills.ult.icon} <strong>${L.skillPrefixUlt}:</strong> ${sel.skills.ult[game.lang]}</div>
    `;

    // Render Partner Picker (ALL 8 legendary heroes selectable — even mirror duos!)
    ui.partnerPills.innerHTML = '';
    for (const allyOpt of HEROES) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `partner-pill ${allyOpt.id === game.selectedAllyId ? 'selected' : ''}`;
      pill.innerHTML = `
        <span class="partner-pill-dot" style="background:${allyOpt.avatarBg}">${allyOpt.icon}</span>
        <span>${allyOpt.name[game.lang]}</span>
      `;
      pill.addEventListener('click', () => {
        sfx.init();
        sfx.hit();
        game.selectedAllyId = allyOpt.id;
        game.customAllyPicked = true;
        renderCharacterSelectGrid();
      });
      ui.partnerPills.appendChild(pill);
    }

    const chosenAlly = heroCfg(game.selectedAllyId);
    ui.partnerChosenBadge.textContent = `${chosenAlly.icon} ${chosenAlly.name[game.lang]}`;
    ui.partnerPreviewDesc.textContent = chosenAlly.partnerPerk[game.lang];
  }

  function applyHeroThemeToHUD() {
    const pCfg = heroCfg(game.selectedHeroId);
    const aCfg = heroCfg(game.selectedAllyId);

    ui.hudPlayerAvatar.style.background = pCfg.avatarBg;
    ui.hudPlayerAvatar.style.borderColor = pCfg.accent;
    ui.hudPlayerAvatar.textContent = pCfg.avatarChar[game.lang];
    const customName = (ui.startUsernameInput && ui.startUsernameInput.value.trim()) || (ui.playerNameInput && ui.playerNameInput.value.trim());
    ui.hudPlayerName.textContent = customName ? `${customName} · ${pCfg.name[game.lang]}` : pCfg.name[game.lang];
    ui.playerElementTag.textContent = pCfg.title[game.lang];
    ui.hudPlayerCard.style.borderColor = pCfg.color;

    ui.hudAllyAvatar.style.background = aCfg.avatarBg;
    ui.hudAllyAvatar.style.borderColor = aCfg.accent;
    ui.hudAllyAvatar.textContent = aCfg.avatarChar[game.lang];
    ui.hudAllyName.textContent = aCfg.name[game.lang];
    ui.hudAllyCard.style.borderColor = aCfg.color;

    ui.iconBasic.textContent = pCfg.skills.basic.icon;
    ui.nameBasic.textContent = pCfg.skills.basic[game.lang];
    ui.iconSkill1.textContent = pCfg.skills.skill1.icon;
    ui.nameSkill1.textContent = pCfg.skills.skill1[game.lang];
    ui.iconDash.textContent = pCfg.skills.dash.icon;
    ui.nameDash.textContent = pCfg.skills.dash[game.lang];
    const spCfg = HERO_SPECIAL_FORMS[pCfg.id] || HERO_SPECIAL_FORMS.wukong;
    if (ui.iconClones) ui.iconClones.textContent = spCfg.icon;
    if (ui.nameClones) ui.nameClones.textContent = spCfg.name[game.lang];
    ui.iconAlly.textContent = aCfg.icon;
    ui.ultSymbol.textContent = pCfg.ultSymbol;
    ui.nameUlt.textContent = pCfg.skills.ult[game.lang];

    // Sync Touch Action Pad Icons!
    ui.ticonAttack.textContent = pCfg.skills.basic.icon;
    ui.ticonSkill1.textContent = pCfg.skills.skill1.icon;
    ui.ticonDash.textContent = pCfg.skills.dash.icon;
    ui.ticonAlly.textContent = aCfg.icon;
    ui.ticonUlt.textContent = pCfg.ultSymbol;
  }

  // ============================================================================
  // ENTITY FACTORIES
  // ============================================================================
  function createRibbon(x, y, count = 10) {
    const pts = [];
    for (let i = 0; i < count; i++) pts.push({ x, y });
    return pts;
  }

  function createPlayer(heroId) {
    const cfg = heroCfg(heroId);
    const x = WORLD.w * 0.46;
    const y = WORLD.h * 0.54;
    return {
      heroId,
      element: cfg.element,
      color: cfg.color,
      accent: cfg.accent,
      s1Mode: cfg.s1Mode,
      ultStyle: cfg.ultStyle,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 20,
      angle: -Math.PI / 2,
      hp: cfg.stats.hp,
      maxHp: cfg.stats.hp,
      shield: 0,
      shieldTimer: 0,
      speed: cfg.stats.speed,
      iFrames: 0,
      iFrameBonus: 0,

      basicDamage: cfg.stats.damage,
      basicRange: cfg.stats.range,
      basicCdMax: cfg.stats.atkCd,
      statusDuration: 3.6,
      attackCd: 0,
      comboStep: 0,
      comboResetTimer: 0,
      swingAnim: 0,
      swingDir: 1,

      skill1Cd: 0,
      skill1CooldownMax: cfg.stats.s1Cd,
      skill1Damage: cfg.stats.s1Dmg,
      skill1Bounces: 4,

      dashCd: 0,
      dashCooldownMax: cfg.stats.dashCd,
      dashTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      trailTick: 0,
      trailDamage: 12,

      wheelRot: 0,
      bobPhase: 0,
      specialTimer: 0,
      specialPulseTimer: 0,
      specialShowcaseTimer: 0,
      ribbonA: createRibbon(x, y, 11),
      ribbonB: createRibbon(x, y, 9),
    };
  }

  function createAlly(heroId) {
    const cfg = heroCfg(heroId);
    const x = WORLD.w * 0.54;
    const y = WORLD.h * 0.54;
    return {
      heroId,
      element: cfg.element,
      color: cfg.color,
      accent: cfg.accent,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 19,
      angle: Math.PI,
      speed: Math.max(280, cfg.stats.speed - 5),

      damage: Math.round(cfg.stats.damage * 0.85),
      splashRadius: 74,
      statusDuration: 4.0,
      attackCd: 0,
      attackCooldownMax: 0.9,
      swingAnim: 0,

      assistCd: 0,
      assistCooldownMax: 9.2,
      shieldAmount: 42,
      novaRadius: 200,
      specialCd: 2.4,
      specialCdMax: 4.4,
      blinkCd: 0,

      stateKey: 'stateEscort',
      wheelRot: 0,
      bobPhase: 1.5,
      ribbonA: createRibbon(x, y, 10),
      ribbonB: createRibbon(x, y, 8),
    };
  }

  function initAmbientMotes() {
    game.ambientMotes = [];
    for (let i = 0; i < 60; i++) {
      game.ambientMotes.push({
        x: rand(0, WORLD.w),
        y: rand(0, WORLD.h),
        vx: rand(-14, 14),
        vy: rand(-22, -6),
        size: rand(1.5, 3.8),
        kind: Math.random() < 0.52 ? 'fire' : 'ice',
        phase: rand(0, Math.PI * 2),
      });
    }
  }

  // ============================================================================
  // WAVE-SPECIFIC ENEMY ROSTER (UNIQUE NAMES, LOOKS & STRENGTH PER WAVE!)
  // ============================================================================
  const ENEMY_ROSTER = {
    // --- WAVE 1: East Sea Vanguard ---
    sea_yaksha: {
      behavior: 'melee', visual: 'yaksha',
      name: { zh: '巡海夜叉', en: 'Sea Yaksha' },
      radius: 17, hp: 46, speed: 146, damage: 10, score: 80,
      color: '#2bb888', accent: '#a2ffe0', attackRange: 38, attackCdMax: 1.15,
    },
    iron_crab: {
      behavior: 'heavy', visual: 'crab',
      name: { zh: '铁甲蟹将', en: 'Ironclad Crab' },
      radius: 25, hp: 115, speed: 88, damage: 16, score: 160,
      color: '#d9483b', accent: '#ffad7a', attackRange: 64, attackCdMax: 1.9, slamRadius: 86,
    },

    // --- WAVE 2: Abyssal Reef Coven ---
    kelp_wraith: {
      behavior: 'melee', visual: 'wraith',
      name: { zh: '噬魂水鬼', en: 'Phantom Wraith' },
      radius: 17, hp: 66, speed: 166, damage: 13, score: 105,
      color: '#3aa8d8', accent: '#c0f6ff', attackRange: 40, attackCdMax: 1.05,
    },
    coral_brute: {
      behavior: 'heavy', visual: 'coral',
      name: { zh: '巨钳螯魔', en: 'Coral Juggernaut' },
      radius: 27, hp: 165, speed: 94, damage: 20, score: 200,
      color: '#1b7a78', accent: '#75ffdf', attackRange: 68, attackCdMax: 1.8, slamRadius: 96,
    },
    sea_witch: {
      behavior: 'caster', visual: 'witch',
      name: { zh: '玄渊海巫', en: 'Abyssal Witch' },
      radius: 19, hp: 82, speed: 108, damage: 15, score: 165,
      color: '#7c5cff', accent: '#d8c4ff', attackRange: 345, attackCdMax: 2.1, orbSpeed: 285, orbColor: '#b085ff', orbCount: 1,
    },

    // --- WAVE 3: Volcanic Demon Legion ---
    ember_imp: {
      behavior: 'melee', visual: 'imp',
      name: { zh: '赤炎小鬼', en: 'Ember Imp' },
      radius: 16, hp: 86, speed: 184, damage: 16, score: 130,
      color: '#e8431e', accent: '#ffd066', attackRange: 40, attackCdMax: 0.98,
    },
    magma_mage: {
      behavior: 'caster', visual: 'pyro',
      name: { zh: '焚天火妖', en: 'Magma Pyromancer' },
      radius: 20, hp: 112, speed: 115, damage: 19, score: 210,
      color: '#c92e14', accent: '#ffae42', attackRange: 355, attackCdMax: 1.95, orbSpeed: 325, orbColor: '#ff7b29', orbCount: 1,
    },
    inferno_bull: {
      behavior: 'elite', visual: 'minotaur',
      name: { zh: '炼狱牛魔', en: 'Inferno Minotaur' },
      radius: 30, hp: 275, speed: 132, damage: 24, score: 360,
      color: '#9e1c1c', accent: '#ff9640', attackRange: 86, attackCdMax: 1.7, slamRadius: 106,
    },

    // --- WAVE 4: Stormfront Sky-Demons ---
    thunder_tengu: {
      behavior: 'melee', visual: 'tengu',
      name: { zh: '疾风雷鸦', en: 'Thunder Tengu' },
      radius: 18, hp: 112, speed: 202, damage: 19, score: 165,
      color: '#3c3eb8', accent: '#82f0ff', attackRange: 42, attackCdMax: 0.92,
    },
    obsidian_golem: {
      behavior: 'heavy', visual: 'golem',
      name: { zh: '玄铁魔甲', en: 'Obsidian Golem' },
      radius: 29, hp: 260, speed: 98, damage: 26, score: 290,
      color: '#2e3245', accent: '#ffd25a', attackRange: 72, attackCdMax: 1.72, slamRadius: 112,
    },
    storm_warlock: {
      behavior: 'caster', visual: 'warlock',
      name: { zh: '引雷妖道', en: 'Storm Warlock' },
      radius: 20, hp: 138, speed: 122, damage: 18, score: 260,
      color: '#5a2ec9', accent: '#ffe86b', attackRange: 370, attackCdMax: 1.95, orbSpeed: 340, orbColor: '#66e8ff', orbCount: 2,
    },
    void_general: {
      behavior: 'elite', visual: 'void_general',
      name: { zh: '九幽魔将', en: 'Void General' },
      radius: 30, hp: 355, speed: 145, damage: 28, score: 450,
      color: '#6b126b', accent: '#ff70d9', attackRange: 90, attackCdMax: 1.55, slamRadius: 114,
    },

    // --- WAVE 5: Dragon Abyss Finale ---
    dragon_guard: {
      behavior: 'melee', visual: 'guard',
      name: { zh: '龙渊亲卫', en: 'Dragon Lancer' },
      radius: 20, hp: 155, speed: 160, damage: 21, score: 210,
      color: '#b01c38', accent: '#ffe078', attackRange: 48, attackCdMax: 1.0,
    },
    calamity_priest: {
      behavior: 'caster', visual: 'priest',
      name: { zh: '劫雷祭司', en: 'Calamity Priest' },
      radius: 21, hp: 150, speed: 124, damage: 20, score: 280,
      color: '#8c1438', accent: '#ff9466', attackRange: 375, attackCdMax: 1.9, orbSpeed: 330, orbColor: '#ff4d88', orbCount: 2,
    },
    dragon_emperor: {
      behavior: 'boss', visual: 'boss_dragon',
      name: { zh: '孽海妖龙 · 东海煞王', en: 'Abyssal Dragon Emperor' },
      radius: 45, hp: 1200, speed: 126, damage: 27, score: 1800,
      color: '#a8144a', accent: '#ffd166', attackRange: 112, attackCdMax: 2.05, summonId: 'dragon_guard',
    },

    // --- WAVE 6+: Chaos Realm Endless ---
    chaos_fiend: {
      behavior: 'melee', visual: 'chaos_fiend',
      name: { zh: '混沌煞魔', en: 'Chaos Fiend' },
      radius: 19, hp: 175, speed: 198, damage: 24, score: 240,
      color: '#9c1eff', accent: '#6effea', attackRange: 44, attackCdMax: 0.9,
    },
    void_weaver: {
      behavior: 'caster', visual: 'chaos_weaver',
      name: { zh: '虚空织梦者', en: 'Void Weaver' },
      radius: 21, hp: 180, speed: 130, damage: 22, score: 310,
      color: '#4618b5', accent: '#ff70e0', attackRange: 390, attackCdMax: 1.85, orbSpeed: 350, orbColor: '#e078ff', orbCount: 3,
    },
    cataclysm_titan: {
      behavior: 'elite', visual: 'chaos_titan',
      name: { zh: '灭世泰坦', en: 'Cataclysm Titan' },
      radius: 33, hp: 460, speed: 142, damage: 32, score: 560,
      color: '#2e1054', accent: '#ff5c93', attackRange: 96, attackCdMax: 1.5, slamRadius: 124,
    },
    chaos_overlord: {
      behavior: 'boss', visual: 'boss_chaos',
      name: { zh: '混沌天尊 · 灭世魔神', en: 'Chaos Overlord' },
      radius: 48, hp: 1650, speed: 136, damage: 32, score: 2500,
      color: '#4e0d8c', accent: '#75fffa', attackRange: 118, attackCdMax: 1.85, summonId: 'chaos_fiend',
    },
  };

  function setupWave(waveNum) {
    const L = t();
    const pCfg = heroCfg(game.player.heroId);
    const aCfg = heroCfg(game.ally.heroId);

    game.wave = waveNum;
    game.spawnQueue = [];
    game.spawnTimer = 0.5;
    // Waves 1-5 already have bespoke escalating stats; Endless (6+) scales further!
    game.waveScale = waveNum <= 5 ? 1.0 : 1 + (waveNum - 5) * 0.2;

    if (waveNum === 1) {
      pushEnemies('sea_yaksha', 7);
      pushEnemies('iron_crab', 2);
      showWaveBanner(L.waveBanners[1]);
      addBubble(game.player, pCfg.quotes.start[game.lang], pCfg.color, 2.8);
      addBubble(game.ally, aCfg.quotes.assist[game.lang], aCfg.color, 3.2);
    } else if (waveNum === 2) {
      pushEnemies('kelp_wraith', 7);
      pushEnemies('coral_brute', 3);
      pushEnemies('sea_witch', 3);
      showWaveBanner(L.waveBanners[2]);
    } else if (waveNum === 3) {
      pushEnemies('ember_imp', 8);
      pushEnemies('magma_mage', 4);
      pushEnemies('inferno_bull', 3);
      showWaveBanner(L.waveBanners[3]);
    } else if (waveNum === 4) {
      pushEnemies('thunder_tengu', 7);
      pushEnemies('obsidian_golem', 3);
      pushEnemies('storm_warlock', 4);
      pushEnemies('void_general', 2);
      showWaveBanner(L.waveBanners[4]);
    } else if (waveNum === 5) {
      pushEnemies('dragon_emperor', 1);
      pushEnemies('dragon_guard', 4);
      pushEnemies('calamity_priest', 2);
      showWaveBanner(L.waveBanners[5]);
      sfx.bossAppear();
      addBubble(game.player, pCfg.quotes.ult[game.lang], pCfg.color, 3.0);
    } else if (waveNum % 5 === 0) {
      pushEnemies('chaos_overlord', 1);
      pushEnemies('chaos_fiend', 4);
      pushEnemies('void_weaver', 2);
      showWaveBanner(L.waveBanners.bossEndless(waveNum));
      sfx.bossAppear();
      addBubble(game.player, pCfg.quotes.ult[game.lang], pCfg.color, 3.0);
    } else {
      const extra = waveNum - 5;
      pushEnemies('chaos_fiend', Math.round(7 + extra * 1.4));
      pushEnemies('void_weaver', Math.round(3 + extra * 0.6));
      pushEnemies('cataclysm_titan', Math.round(2 + extra * 0.5));
      showWaveBanner(L.waveBanners.endless(waveNum));
    }

    game.spawnQueue.sort((a, b) => {
      const isBossA = ENEMY_ROSTER[a] && ENEMY_ROSTER[a].behavior === 'boss';
      const isBossB = ENEMY_ROSTER[b] && ENEMY_ROSTER[b].behavior === 'boss';
      if (isBossA) return -1;
      if (isBossB) return 1;
      return Math.random() - 0.5;
    });

    updateHUD();
  }

  function pushEnemies(type, count) {
    for (let i = 0; i < count; i++) game.spawnQueue.push(type);
  }

  function spawnEnemy(typeId) {
    const tmpl = ENEMY_ROSTER[typeId] || ENEMY_ROSTER.sea_yaksha;
    const scale = game.waveScale || 1;
    let x, y;
    let tries = 0;
    do {
      const edge = randInt(0, 3);
      if (edge === 0) {
        x = rand(WORLD.pad + 30, WORLD.w - WORLD.pad - 30);
        y = WORLD.pad + 20;
      } else if (edge === 1) {
        x = rand(WORLD.pad + 30, WORLD.w - WORLD.pad - 30);
        y = WORLD.h - WORLD.pad - 20;
      } else if (edge === 2) {
        x = WORLD.pad + 20;
        y = rand(WORLD.pad + 30, WORLD.h - WORLD.pad - 30);
      } else {
        x = WORLD.w - WORLD.pad - 20;
        y = rand(WORLD.pad + 30, WORLD.h - WORLD.pad - 30);
      }
      tries++;
    } while (dist(x, y, game.player.x, game.player.y) < 280 && tries < 12);

    if (tmpl.behavior === 'boss') {
      x = WORLD.w / 2;
      y = WORLD.pad + 120;
      if (dist(x, y, game.player.x, game.player.y) < 240) {
        y = WORLD.h - WORLD.pad - 120;
      }
    }

    const hpScaled = Math.round(tmpl.hp * scale);
    const dmgScaled = Math.round(tmpl.damage * (1 + (scale - 1) * 0.65));

    game.enemies.push({
      id: Math.random().toString(36).slice(2),
      typeId,
      type: tmpl.behavior, // melee | heavy | caster | elite | boss
      visual: tmpl.visual,
      nameObj: tmpl.name,
      x,
      y,
      vx: 0,
      vy: 0,
      kbX: 0,
      kbY: 0,
      radius: tmpl.radius,
      hp: hpScaled,
      maxHp: hpScaled,
      speed: tmpl.speed + rand(-6, 8),
      damage: dmgScaled,
      score: Math.round(tmpl.score * scale),
      color: tmpl.color,
      accent: tmpl.accent,
      attackRange: tmpl.attackRange,
      attackCd: rand(0.4, 1.1),
      attackCdMax: tmpl.attackCdMax,
      slamRadius: tmpl.slamRadius || 90,
      orbSpeed: tmpl.orbSpeed || 285,
      orbColor: tmpl.orbColor || '#b085ff',
      orbCount: tmpl.orbCount || 1,
      summonId: tmpl.summonId || 'dragon_guard',
      windup: 0,
      windupMax: 0,
      windupAction: null,
      windupX: 0,
      windupY: 0,
      windupRadius: 0,
      burnTimer: 0,
      burnTick: 0,
      frostTimer: 0,
      markTimer: 0,
      markSource: null,
      stunTimer: 0,
      immobilizeTimer: 0,
      immobilizeHits: 0,
      hitFlash: 0,
      phase: 1,
      summonedPhase2: false,
      animPhase: rand(0, Math.PI * 2),
    });
    if (tmpl.behavior === 'boss') {
      triggerBossIntro(tmpl.name);
    }
    spawnRingFx(x, y, tmpl.radius * 2.2, tmpl.accent, 0.4);
  }

  // ============================================================================
  // EFFECTS & HELPERS
  // ============================================================================
  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin = 2, sizeMax = 5, life = 0.5) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(speedMin, speedMax);
      game.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: rand(sizeMin, sizeMax),
        color,
        life: rand(life * 0.6, life * 1.15),
        maxLife: life,
      });
    }
  }

  function spawnRingFx(x, y, maxRadius, color, dur = 0.38, lineWidth = 4) {
    game.ringsFx.push({ x, y, radius: 10, maxRadius, color, life: dur, maxLife: dur, lineWidth });
  }

  function spawnText(x, y, text, color = '#fff', size = 16, bold = false) {
    game.texts.push({ x: x + rand(-10, 10), y: y + rand(-8, 4), vy: -56, text, color, size, bold, life: 0.85, maxLife: 0.85 });
  }

  function addBubble(owner, text, borderColor = '#fff', duration = 2.4) {
    game.bubbles = game.bubbles.filter((b) => b.owner !== owner);
    game.bubbles.push({ owner, text, borderColor, life: duration, maxLife: duration });
  }

  function showWaveBanner(text) {
    game.waveBannerText = text;
    game.waveBannerTimer = 2.6;
  }

  function addShake(amount) {
    game.shake = Math.min(22, Math.max(game.shake, amount));
  }

  function addCombo() {
    game.combo++;
    game.comboTimer = 3.2;
    if (game.combo > game.maxCombo) game.maxCombo = game.combo;
  }

  function addSynergy(amount) {
    if (game.ultActive > 0) return;
    game.synergy = Math.min(100, game.synergy + amount * game.synergyGainMult);
  }

  // ============================================================================
  // COMBAT & DUO SHATTER SYSTEM
  // ============================================================================
  function damageEnemy(enemy, amount, element, sourceTag, kbAngle = null, kbForce = 0, fromShatter = false) {
    if (!enemy || enemy.hp <= 0) return;

    // Black Myth: Wukong — Immobilized targets take +25% bonus dmg & SHATTER on Heavy Smash or 5 hits!
    let dmgAmt = amount;
    let brokeImmobilize = false;
    if (enemy.immobilizeTimer > 0 && !fromShatter) {
      dmgAmt *= 1.25;
      enemy.immobilizeHits = (enemy.immobilizeHits || 0) + 1;
      if (sourceTag === 'heavy' || enemy.immobilizeHits >= 5) {
        brokeImmobilize = true;
        enemy.immobilizeTimer = 0;
        enemy.immobilizeHits = 0;
        dmgAmt += sourceTag === 'heavy' ? 68 : 42;
      }
    }

    const finalDmg = Math.max(1, Math.round(dmgAmt));
    enemy.hp -= finalDmg;
    enemy.hitFlash = 0.14;

    if (brokeImmobilize) {
      sfx.shatter();
      addShake(11);
      game.hitstop = Math.max(game.hitstop, 0.045);
      spawnRingFx(enemy.x, enemy.y, 125, '#ffe066', 0.42, 7);
      spawnParticles(enemy.x, enemy.y, 26, '#ffe066', 90, 310, 3, 6.5, 0.5);
      spawnText(enemy.x, enemy.y - enemy.radius - 28, game.lang === 'zh' ? '💥 破定!' : '💥 SEAL SHATTERED!', '#fff199', 20, true);
    }
    if (sourceTag === 'player' || sourceTag === 'skill1') {
      addFocus(sourceTag === 'skill1' ? 16 : 13);
    }

    if (kbAngle !== null && kbForce > 0) {
      const resist = enemy.type === 'boss' ? 0.14 : enemy.type === 'heavy' || enemy.type === 'elite' ? 0.45 : 1.0;
      enemy.kbX += Math.cos(kbAngle) * kbForce * resist;
      enemy.kbY += Math.sin(kbAngle) * kbForce * resist;
    }

    const color =
      element === 'shatter'
        ? '#ffe66d'
        : element === 'fire'
        ? '#ff8547'
        : element === 'ice'
        ? '#72ecff'
        : element === 'void'
        ? '#d19eff'
        : element === 'wind'
        ? '#7ff5ff'
        : '#ffe066';

    spawnText(
      enemy.x,
      enemy.y - enemy.radius - 6,
      element === 'shatter' ? `💥${finalDmg}` : `${finalDmg}`,
      color,
      element === 'shatter' ? 21 : 15,
      element === 'shatter'
    );

    addCombo();

    // Check Duo Shatter / Elemental Resonance!
    let triggeredShatter = false;
    if (!fromShatter) {
      if (element === 'fire') {
        if (enemy.frostTimer > 0 || (enemy.markTimer > 0 && enemy.markSource !== sourceTag)) {
          triggeredShatter = true;
          enemy.frostTimer = 0;
          enemy.markTimer = 0;
        }
        enemy.burnTimer = Math.max(enemy.burnTimer, 3.6);
      } else if (element === 'ice') {
        if (enemy.burnTimer > 0 || (enemy.markTimer > 0 && enemy.markSource !== sourceTag)) {
          triggeredShatter = true;
          enemy.burnTimer = 0;
          enemy.markTimer = 0;
        }
        enemy.frostTimer = Math.max(enemy.frostTimer, game.ally.statusDuration);
      } else {
        // Lightning (Yang Jian, Thor, Zeus), Light (King Arthur), Wind (Hua Mulan): trigger Shatter on Burn, Frost, OR opposite partner's Mark!
        if (enemy.frostTimer > 0 || enemy.burnTimer > 0 || (enemy.markTimer > 0 && enemy.markSource !== sourceTag)) {
          triggeredShatter = true;
          enemy.frostTimer = 0;
          enemy.burnTimer = 0;
          enemy.markTimer = 0;
        } else {
          enemy.markTimer = 3.5;
          enemy.markSource = sourceTag;
        }
        if (element === 'lightning') {
          enemy.frostTimer = Math.max(enemy.frostTimer, 1.3); // Static shock slow
        }
      }
      addSynergy(sourceTag === 'skill1' ? 3.2 : 2.4);
    }

    if (triggeredShatter) {
      triggerDuoShatter(enemy.x, enemy.y);
    }

    if (enemy.hp <= 0) {
      onEnemyKilled(enemy);
    }
  }

  function triggerDuoShatter(x, y) {
    const p = game.player;
    const a = game.ally;
    game.shatters++;
    game.score += 65;
    addSynergy(12);
    sfx.shatter();
    addShake(9);
    game.hitstop = Math.max(game.hitstop, 0.032);

    spawnRingFx(x, y, game.shatterRadius, p.color, 0.42, 6);
    if (game.coop.active && game.coop.role === 'host') {
      game.coop.outEvents.push({
        type: 'vfx_burst',
        kind: 'shatter',
        x: Math.round(x), y: Math.round(y),
        rad: game.shatterRadius,
        color: p.color, accent: a ? a.color : '#66eeff',
      });
    }
    spawnRingFx(x, y, game.shatterRadius * 0.78, a.color, 0.34, 4);
    spawnParticles(x, y, 15, p.color, 90, 290, 3, 6.5, 0.52);
    spawnParticles(x, y, 15, a.color, 90, 290, 3, 6.5, 0.52);
    spawnParticles(x, y, 10, '#fff299', 60, 200, 2.5, 5, 0.45);
    spawnText(x, y - 34, t().shatterPop, '#fff08a', 19, true);

    for (const other of game.enemies) {
      if (other.hp > 0 && dist(x, y, other.x, other.y) <= game.shatterRadius + other.radius) {
        const ang = Math.atan2(other.y - y, other.x - x);
        damageEnemy(other, game.shatterDamage, 'shatter', 'shatter', ang, 220, true);
      }
    }
  }

  function onEnemyKilled(enemy) {
    game.kills++;
    const comboMult = 1 + Math.min(2.0, game.combo * 0.04);
    game.score += Math.round(enemy.score * comboMult);
    addSynergy(enemy.type === 'boss' ? 40 : enemy.type === 'elite' ? 12 : 4.5);

    spawnParticles(enemy.x, enemy.y, enemy.type === 'boss' ? 48 : 16, enemy.accent, 60, 260, 3, 7, 0.6);
    spawnRingFx(enemy.x, enemy.y, enemy.radius * 2.6, enemy.color, 0.35, 4);

    if (enemy.type === 'boss') {
      addShake(18);
      game.hitstop = 0.09;
      sfx.waveClear();
    }
  }

  function damagePlayer(amount) {
    const p = game.player;
    if (p.iFrames > 0 || game.ultActive > 0) return;

    let dmg = amount;
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
      spawnRingFx(p.x, p.y, 44, game.ally.accent, 0.25, 4);
      spawnText(p.x, p.y - 26, t().shieldPop(Math.round(absorbed)), '#8df3ff', 13, true);
      if (dmg <= 0) {
        p.iFrames = 0.32;
        return;
      }
    }

    p.hp = Math.max(0, p.hp - Math.round(dmg));
    p.iFrames = 0.65 + p.iFrameBonus;
    game.combo = 0;
    addShake(11);
    sfx.playerHurt();
    spawnParticles(p.x, p.y, 12, '#ff4d4d', 60, 190, 2.5, 5, 0.4);
    spawnText(p.x, p.y - 28, `-${Math.round(dmg)}`, '#ff5e6c', 18, true);

    if (p.hp > 0 && p.hp <= p.maxHp * 0.45 && game.ally.assistCd <= 0) {
      triggerAllyAssist(true);
    }

    if (p.hp <= 0) {
      endGame(false);
    }
  }

  // ============================================================================
  // PLAYER SKILLS (ADAPTED FOR ALL 8 LEGENDARY HEROES!)
  // ============================================================================
  function getAimAngle() {
    const p = game.player;
    if (window.Game3D || game.firstPerson) {
      return p.angle;
    }
    if (game.mouse.active) {
      if (window.Game3D) {
        const hit = window.Game3D.screenToWorld2D(game.mouse.x, game.mouse.y, game.viewW, game.viewH);
        if (hit) return Math.atan2(hit.y - p.y, hit.x - p.x);
      }
      const worldMouseX = game.camX - game.viewW / 2 + game.mouse.x;
      const worldMouseY = game.camY - game.viewH / 2 + game.mouse.y;
      return Math.atan2(worldMouseY - p.y, worldMouseX - p.x);
    }
    let nearest = null;
    let bestD = 380;
    for (const e of game.enemies) {
      if (e.hp <= 0) continue;
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < bestD) {
        bestD = d;
        nearest = e;
      }
    }
    if (nearest) return Math.atan2(nearest.y - p.y, nearest.x - p.x);
    return p.angle;
  }

  function performBasicAttack() {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || p.attackCd > 0 || game.mode !== 'playing') return;

    p.comboStep = (p.comboStep % 3) + 1;
    p.comboResetTimer = 0.85;
    p.angle = getAimAngle();

    const isHeavy = p.heroId === 'thor' || p.heroId === 'arthur' || p.heroId === 'guanyu';
    const isFinisher = p.comboStep === 3;
    const nezhaSixArms = p.heroId === 'nezha' && p.specialTimer > 0;
    const baseCd = isFinisher ? p.basicCdMax * 1.45 : p.basicCdMax;
    p.attackCd = nezhaSixArms ? baseCd * 0.58 : baseCd;
    p.swingAnim = 0.22;
    p.swingDir = p.comboStep === 2 ? -1 : 1;

    const lunge = isFinisher ? 200 : 90;
    p.vx += Math.cos(p.angle) * lunge;
    p.vy += Math.sin(p.angle) * lunge;

    sfx.attack(p.comboStep, isHeavy);

    const range = (isFinisher ? p.basicRange + 28 : p.basicRange) + (nezhaSixArms ? 28 : 0);
    const arc = nezhaSixArms ? 2.6 : (p.heroId === 'wukong' || p.heroId === 'yangjian' || p.heroId === 'arthur' || p.heroId === 'guanyu') ? 1.98 : isFinisher ? 1.18 : 1.55;
    const dmg = (isFinisher ? p.basicDamage * 1.5 : p.basicDamage) * (nezhaSixArms ? 1.45 : (p.specialTimer > 0 ? 1.2 : 1.0));
    const kb = (p.heroId === 'thor' || p.heroId === 'guanyu') ? 375 : p.heroId === 'arthur' ? 300 : isFinisher ? 260 : 125;

    game.slashes.push({
      x: p.x,
      y: p.y,
      angle: p.angle,
      radius: range,
      arc,
      color: p.color,
      accent: p.accent,
      isFinisher: isFinisher || isHeavy,
      life: isFinisher ? 0.24 : 0.17,
      maxLife: isFinisher ? 0.24 : 0.17,
    });

    const tipX = p.x + Math.cos(p.angle) * range * 0.78;
    const tipY = p.y + Math.sin(p.angle) * range * 0.78;
    spawnParticles(tipX, tipY, isFinisher || isHeavy ? 14 : 7, isFinisher ? p.accent : p.color, 55, 220, 2.5, 5.5, 0.36);

    if (isFinisher || isHeavy) {
      spawnRingFx(tipX, tipY, isHeavy ? 80 : 64, p.color, 0.26, 4);
    }

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'attack',
        x: Math.round(p.x), y: Math.round(p.y),
        angle: Number(p.angle.toFixed(3)),
        range, arc, dmg: Math.round(dmg), kb,
        element: p.element, color: p.color, accent: p.accent,
        isFinisher: isFinisher || isHeavy,
      });
    }

    let hitAny = false;
    for (const e of game.enemies) {
      if (e.hp <= 0) continue;
      const d = dist(p.x, p.y, e.x, e.y);
      if (d <= range + e.radius) {
        const toE = Math.atan2(e.y - p.y, e.x - p.x);
        if (Math.abs(angleDiff(p.angle, toE)) <= arc * 0.58 || d < p.radius + e.radius + 16) {
          damageEnemy(e, dmg, p.element, 'player', toE, kb);
          hitAny = true;
        }
      }
    }

    if (game.gameMode === 'pvp') {
      if (hitPvpTargetsInArc(p.x, p.y, p.angle, range, arc, dmg, kb, getLocalFighterId(), getLocalDisplayName())) {
        hitAny = true;
      }
    }

    if (hitAny) {
      sfx.hit();
      game.hitMarkerTimer = 0.14;
      addShake(isHeavy ? 7.5 : isFinisher ? 6 : 2.5);
      if (isFinisher || isHeavy) game.hitstop = Math.max(game.hitstop, isHeavy ? 0.03 : 0.022);
    }
  }

  function performSkill1() {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || p.skill1Cd > 0 || game.mode !== 'playing') return;

    p.skill1Cd = p.skill1CooldownMax;
    const ang = getAimAngle();
    p.angle = ang;
    sfx.skillThrow();

    const cfg = heroCfg(p.heroId);
    if (Math.random() < 0.45) {
      addBubble(p, cfg.quotes.skill[game.lang], p.color, 1.6);
    }

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'skill1',
        s1Mode: p.s1Mode,
        heroId: p.heroId,
        x: Math.round(p.x), y: Math.round(p.y),
        angle: Number(ang.toFixed(3)),
        dmg: Math.round(p.skill1Damage),
        bounces: p.skill1Bounces,
        element: p.element, color: p.color, accent: p.accent,
      });
    }

    if (p.s1Mode === 'wave_slash' || p.s1Mode === 'dragon_slash') {
      // King Arthur (Excalibur Wave) / Guan Yu (Green Dragon Crescent Waves!)
      const isDragon = p.s1Mode === 'dragon_slash';
      const count = isDragon ? 3 : 4 + Math.min(3, Math.floor((p.skill1Bounces - 4) / 2) + 1);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * (isDragon ? 0.24 : 0.17);
        const a = ang + spread;
        game.playerProjectiles.push({
          mode: p.s1Mode,
          heroId: p.heroId,
          x: p.x + Math.cos(a) * 28,
          y: p.y + Math.sin(a) * 28,
          vx: Math.cos(a) * (isDragon ? 720 : 760),
          vy: Math.sin(a) * (isDragon ? 720 : 760),
          radius: isDragon ? 28 : 22,
          damage: p.skill1Damage,
          element: p.element,
          color: isDragon ? '#38e88c' : '#ffd84d',
          accent: isDragon ? '#ffe373' : '#fff7cc',
          bouncesLeft: 1,
          returning: false,
          age: 0,
          maxAge: isDragon ? 0.62 : 0.52,
          hitCooldowns: new Map(),
          spin: a,
        });
      }
      addShake(7);
      spawnParticles(p.x + Math.cos(ang) * 24, p.y + Math.sin(ang) * 24, 16, p.accent, 80, 260, 3, 6, 0.35);
    } else if (p.s1Mode === 'solar_fan') {
      // Amaterasu: 5 Blazing Sunburst Fire Feathers in a wide golden fan!
      const count = 5 + Math.min(2, Math.floor((p.skill1Bounces - 4) / 2));
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.19;
        const a = ang + spread;
        game.playerProjectiles.push({
          mode: 'solar_fan',
          heroId: p.heroId,
          x: p.x + Math.cos(a) * 26,
          y: p.y + Math.sin(a) * 26,
          vx: Math.cos(a) * 740,
          vy: Math.sin(a) * 740,
          radius: 18,
          damage: p.skill1Damage,
          element: 'fire',
          color: '#ffaa28',
          accent: '#fff3a8',
          bouncesLeft: 1,
          returning: false,
          age: 0,
          maxAge: 0.68,
          hitCooldowns: new Map(),
          spin: a,
        });
      }
      addShake(6);
      spawnParticles(p.x + Math.cos(ang) * 24, p.y + Math.sin(ang) * 24, 18, '#ffcf48', 70, 240, 3, 6, 0.38);
    } else if (p.s1Mode === 'thunder_blast' || p.s1Mode === 'soul_orb') {
      // Zeus (Explosive Master Thunderbolt) / Anubis (Pulling Underworld Soul Ankh Orb!)
      const isSoul = p.s1Mode === 'soul_orb';
      game.playerProjectiles.push({
        mode: p.s1Mode,
        heroId: p.heroId,
        x: p.x + Math.cos(ang) * 26,
        y: p.y + Math.sin(ang) * 26,
        vx: Math.cos(ang) * (isSoul ? 650 : 710),
        vy: Math.sin(ang) * (isSoul ? 650 : 710),
        radius: 21,
        damage: p.skill1Damage,
        element: p.element,
        color: isSoul ? '#38f2c8' : '#ffe04d',
        accent: isSoul ? '#ffe066' : '#7ce8ff',
        bouncesLeft: 2,
        returning: false,
        age: 0,
        maxAge: 0.92,
        hitCooldowns: new Map(),
        spin: 0,
      });
      spawnParticles(p.x + Math.cos(ang) * 24, p.y + Math.sin(ang) * 24, 14, p.color, 40, 190, 2.5, 5, 0.35);
    } else {
      // Boomerang / Ricochet Weapon (Nezha Ring, Ao Bing Frost Orb, Wukong Staff, Yang Jian Glaive, Mulan Blossom Blade, Thor Mjölnir)
      game.playerProjectiles.push({
        mode: 'boomerang',
        heroId: p.heroId,
        x: p.x + Math.cos(ang) * 24,
        y: p.y + Math.sin(ang) * 24,
        vx: Math.cos(ang) * 640,
        vy: Math.sin(ang) * 640,
        radius: (p.heroId === 'wukong' || p.heroId === 'yangjian' || p.heroId === 'thor') ? 22 : 18,
        damage: p.skill1Damage,
        element: p.element,
        color: p.color,
        accent: p.accent,
        bouncesLeft: p.skill1Bounces,
        returning: false,
        age: 0,
        maxAge: 3.2,
        hitCooldowns: new Map(),
        spin: 0,
      });
      spawnParticles(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, 10, p.accent, 40, 160, 2, 4.5, 0.35);
    }
  }

  function performDash() {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || p.dashCd > 0 || game.mode !== 'playing') return;
    if (game.bmw.stamina < 8) return;
    game.bmw.stamina = Math.max(0, game.bmw.stamina - 18);
    game.bmw.staminaDelay = 0.45;

    let dx = 0;
    let dy = 0;
    if (window.Game3D || game.firstPerson) {
      let fwd = 0;
      let strafe = 0;
      if (game.keys.has('KeyW') || game.keys.has('ArrowUp')) fwd += 1;
      if (game.keys.has('KeyS') || game.keys.has('ArrowDown')) fwd -= 1;
      if (game.keys.has('KeyD')) strafe += 1;
      if (game.keys.has('KeyA')) strafe -= 1;
      if (Math.hypot(game.touch.joyX, game.touch.joyY) > 0.15) {
        fwd = -game.touch.joyY;
        strafe = game.touch.joyX;
      }
      if (fwd === 0 && strafe === 0) fwd = 1; // Default dodge forward!
      dx = Math.cos(p.angle) * fwd - Math.sin(p.angle) * strafe;
      dy = Math.sin(p.angle) * fwd + Math.cos(p.angle) * strafe;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
    } else {
      if (game.keys.has('KeyW') || game.keys.has('ArrowUp')) dy -= 1;
      if (game.keys.has('KeyS') || game.keys.has('ArrowDown')) dy += 1;
      if (game.keys.has('KeyA') || game.keys.has('ArrowLeft')) dx -= 1;
      if (game.keys.has('KeyD') || game.keys.has('ArrowRight')) dx += 1;
      if (Math.hypot(game.touch.joyX, game.touch.joyY) > 0.15) {
        dx = game.touch.joyX;
        dy = game.touch.joyY;
      }
      if (dx === 0 && dy === 0) {
        const a = getAimAngle();
        dx = Math.cos(a);
        dy = Math.sin(a);
      } else {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
      }
    }

    // BLACK MYTH: WUKONG — CHECK FOR PERFECT DODGE (闪身: Golden Afterimage + Slow-Mo + Huge Focus Burst!)
    let perfectDodge = false;
    for (const pr of game.projectiles) {
      if (dist(p.x, p.y, pr.x, pr.y) <= 135) { perfectDodge = true; break; }
    }
    if (!perfectDodge) {
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        const dE = dist(p.x, p.y, e.x, e.y);
        if (dE <= e.radius + 95 || (e.windup > 0 && dist(p.x, p.y, e.windupX, e.windupY) <= e.windupRadius + 45)) {
          perfectDodge = true; break;
        }
      }
    }
    if (!perfectDodge && game.gameMode === 'pvp') {
      for (const b of game.pvpBots) {
        if (b.hp > 0 && dist(p.x, p.y, b.x, b.y) <= 115) { perfectDodge = true; break; }
      }
      for (const tm of game.remotePlayers) {
        if (tm && tm.hp > 0 && dist(p.x, p.y, tm.x, tm.y) <= 115) { perfectDodge = true; break; }
      }
    }

    if (perfectDodge) {
      game.afterimages.push({ x: p.x, y: p.y, angle: p.angle, life: 0.95, maxLife: 0.95 });
      game.bmw.slowMoTimer = 0.56;
      game.bmw.dodgeFlashTimer = 0.45;
      game.bmw.stamina = Math.min(game.bmw.maxStamina, game.bmw.stamina + 28);
      addFocus(65);
      addSynergy(8);
      sfx.tone(528, 1056, 0.28, 'sine', 0.14);
      sfx.tone(880, 660, 0.34, 'triangle', 0.1, 0.03);
      addShake(6);
      spawnRingFx(p.x, p.y, 115, '#ffe066', 0.4, 5);
      spawnParticles(p.x, p.y, 24, '#ffe270', 70, 260, 2.5, 5.5, 0.48);
      spawnText(p.x, p.y - 44, game.lang === 'zh' ? '✨ 闪身 · PERFECT DODGE!' : '✨ PERFECT DODGE!', '#fff099', 19, true);
    }

    p.dashDirX = dx;
    p.dashDirY = dy;
    p.dashTimer = 0.22;
    p.dashCd = perfectDodge ? p.dashCooldownMax * 0.42 : p.dashCooldownMax * 0.65;
    p.iFrames = Math.max(p.iFrames, perfectDodge ? 0.78 : 0.42);
    p.trailTick = 0;

    sfx.dash();
    addShake(4);
    spawnRingFx(p.x, p.y, 48, p.color, 0.25, 3);
    spawnParticles(p.x, p.y, 16, p.accent, 70, 230, 3, 6, 0.45);

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'dash',
        heroId: p.heroId,
        x: Math.round(p.x), y: Math.round(p.y),
        dx: Number(dx.toFixed(2)), dy: Number(dy.toFixed(2)),
        color: p.color, accent: p.accent,
      });
    }
  }

  function triggerAllyAssist(autoTriggered = false) {
    const a = game.ally;
    const p = game.player;
    if (!a || !p || a.assistCd > 0 || game.mode !== 'playing') return;

    a.assistCd = a.assistCooldownMax;
    const sideAng = p.angle + Math.PI * 0.5;
    a.x = clamp(p.x + Math.cos(sideAng) * 44, WORLD.pad, WORLD.w - WORLD.pad);
    a.y = clamp(p.y + Math.sin(sideAng) * 44, WORLD.pad, WORLD.h - WORLD.pad);
    a.stateKey = 'stateAssist';

    p.shield = Math.min(85, p.shield + a.shieldAmount);
    p.shieldTimer = 7.5;
    p.hp = Math.min(p.maxHp, p.hp + 15);

    sfx.shield();
    addShake(8);

    const aCfg = heroCfg(a.heroId);
    addBubble(a, aCfg.quotes.assist[game.lang], a.color, 2.5);

    if (game.coop.active && !autoTriggered) {
      game.coop.outEvents.push({
        type: 'allyAssist',
        heroId: a.heroId,
        x: Math.round(p.x), y: Math.round(p.y),
        angle: Number(p.angle.toFixed(3)),
        color: a.color, accent: a.accent,
      });
    }

    // ===== UNIQUE F-ASSIST MOVE PER AI PARTNER! =====
    if (a.heroId === 'nezha') {
      // NEZHA AI: Crimson Lotus Flame Ring + 6 Burning Fire Lotus Patches!
      spawnRingFx(p.x, p.y, a.novaRadius, '#ff5a2a', 0.5, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.65, '#ffd166', 0.36, 4);
      spawnParticles(p.x, p.y, 32, '#ff6830', 90, 300, 3, 6.5, 0.58);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '红莲业火阵!' : 'CRIMSON LOTUS RING!', '#ff944d', 17, true);
      for (let k = 0; k < 6; k++) {
        const fa = (k / 6) * Math.PI * 2;
        game.trails.push({
          x: clamp(p.x + Math.cos(fa) * 85, WORLD.pad, WORLD.w - WORLD.pad),
          y: clamp(p.y + Math.sin(fa) * 85, WORLD.pad, WORLD.h - WORLD.pad),
          radius: 38, life: 3.0, maxLife: 3.0, tick: 0, damage: Math.round(a.damage * 0.65),
          element: 'fire', color: '#ff5a2a', accent: '#ffd166',
        });
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.burnTimer = Math.max(e.burnTimer, 4.5);
          damageEnemy(e, a.damage * 1.5, 'fire', 'ally', ang, 240);
        }
      }
    } else if (a.heroId === 'aobing') {
      // AO BING AI: Myriad Dragon Scale Shield + Rising Ice Spires Deep-Freeze!
      spawnRingFx(p.x, p.y, a.novaRadius + 25, '#66eeff', 0.52, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.6, '#ffffff', 0.36, 3);
      spawnParticles(p.x, p.y, 30, '#85f4ff', 90, 290, 3, 6.5, 0.6);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '万龙甲 · 极寒冰莲!' : 'DRAGON SCALE · FROST NOVA!', '#9bf6ff', 17, true);
      for (let k = 0; k < 7; k++) {
        const sa = (k / 7) * Math.PI * 2;
        game.ultBolts.push({
          kind: 'spire',
          x: p.x + Math.cos(sa) * 115,
          y: p.y + Math.sin(sa) * 115,
          h: rand(38, 60),
          life: 0.65,
          maxLife: 0.65,
        });
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 25 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.35);
          e.frostTimer = Math.max(e.frostTimer, 5.0);
          damageEnemy(e, a.damage * 1.35, 'ice', 'ally', ang, 230);
        }
      }
    } else if (a.heroId === 'yangjian') {
      // YANG JIAN AI: Third Eye Purification (Erases ALL nearby enemy projectiles!) + Celestial Sky-Light Wave!
      spawnRingFx(p.x, p.y, a.novaRadius + 40, '#ffe27a', 0.52, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.72, '#46c8ff', 0.38, 4);
      spawnParticles(p.x, p.y, 30, '#8fe4ff', 90, 310, 3, 6, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '天眼破妄 · 净界护盾!' : 'THIRD EYE SANCTUARY!', '#9ceeff', 17, true);
      game.projectiles = game.projectiles.filter((pr) => {
        if (dist(p.x, p.y, pr.x, pr.y) <= a.novaRadius + 135) {
          spawnParticles(pr.x, pr.y, 6, '#ffe680', 30, 120, 2, 4, 0.3);
          return false;
        }
        return true;
      });
      const yTargets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 440)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      for (const tg of yTargets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.35, maxLife: 0.35 });
        tg.stunTimer = Math.max(tg.stunTimer, 1.1);
        damageEnemy(tg, a.damage * 1.65, 'lightning', 'ally', null, 0);
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 40 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.0);
          damageEnemy(e, a.damage * 1.5, 'lightning', 'ally', ang, 310);
        }
      }
    } else if (a.heroId === 'mulan') {
      // HUA MULAN AI: Blossom Sword Fan (Launches 3 Spinning Blossom Blades outward + petal burst!)
      spawnRingFx(p.x, p.y, a.novaRadius, '#ff6ba8', 0.48, 6);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.7, '#ffd8e8', 0.36, 4);
      spawnParticles(p.x, p.y, 32, '#ff8fc0', 90, 290, 3, 6, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '飞花旋剑阵!' : 'BLOSSOM BLADE FAN!', '#ffb8d9', 17, true);
      for (let k = 0; k < 3; k++) {
        const ra = p.angle + (k - 1) * 0.85;
        game.playerProjectiles.push({
          mode: 'boomerang',
          heroId: 'mulan',
          owner: a,
          sourceTag: 'ally',
          x: p.x + Math.cos(ra) * 26,
          y: p.y + Math.sin(ra) * 26,
          vx: Math.cos(ra) * 630,
          vy: Math.sin(ra) * 630,
          radius: 18,
          damage: Math.round(a.damage * 1.35),
          element: 'wind',
          color: '#ff6ba8',
          accent: '#ffd8e8',
          bouncesLeft: 3,
          returning: false,
          age: 0,
          maxAge: 2.2,
          hitCooldowns: new Map(),
          spin: 0,
        });
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.9);
          damageEnemy(e, a.damage * 1.25, 'wind', 'ally', ang, 230);
        }
      }
    } else if (a.heroId === 'thor') {
      // THOR AI: Bifrost Thunder Slam clearing everything with huge knockback + 4 Asgardian Lightning Bolts!
      addShake(14);
      sfx.attack(3, true);
      spawnRingFx(p.x, p.y, a.novaRadius + 60, '#3ec6ff', 0.48, 9);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.82, '#e0f7ff', 0.38, 5);
      spawnParticles(p.x, p.y, 36, '#7ce8ff', 140, 370, 3.5, 7, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '彩虹桥 · 雷神重击!' : 'BIFROST THUNDER SLAM!', '#9ceeff', 18, true);
      const tTargets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 450)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      for (const tg of tTargets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.38, maxLife: 0.38 });
        tg.stunTimer = Math.max(tg.stunTimer, 1.15);
        damageEnemy(tg, a.damage * 1.7, 'lightning', 'ally', null, 0);
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 60 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.0);
          damageEnemy(e, a.damage * 1.85, 'lightning', 'ally', ang, 460);
        }
      }
    } else if (a.heroId === 'arthur') {
      // KING ARTHUR AI: Avalon Golden Sanctuary (Erases nearby enemy projectiles + radiant Excalibur shockwave!)
      addShake(12);
      sfx.attack(3, true);
      spawnRingFx(p.x, p.y, a.novaRadius + 50, '#ffd242', 0.5, 8);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.78, '#fff7cc', 0.38, 5);
      spawnParticles(p.x, p.y, 34, '#ffe57f', 120, 340, 3, 6.5, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '阿瓦隆圣域 · 圣剑震荡!' : 'AVALON SANCTUARY!', '#ffe875', 18, true);
      game.projectiles = game.projectiles.filter((pr) => {
        if (dist(p.x, p.y, pr.x, pr.y) <= a.novaRadius + 140) {
          spawnParticles(pr.x, pr.y, 6, '#ffe875', 30, 120, 2, 4, 0.3);
          return false;
        }
        return true;
      });
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 50 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.1);
          damageEnemy(e, a.damage * 1.8, 'light', 'ally', ang, 390);
        }
      }
    } else if (a.heroId === 'wukong') {
      // SUN WUKONG AI: Golden Cudgel Slam + 4 Heavenly Sky Lightning Bolts!
      spawnRingFx(p.x, p.y, a.novaRadius, '#ffe052', 0.48, 7);
      spawnParticles(p.x, p.y, 28, '#ffae33', 90, 290, 3, 6.5, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '齐天雷击护体!' : 'GREAT SAGE LIGHTNING!', '#ffe46b', 17, true);
      const targets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 440)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      for (const tg of targets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.35, maxLife: 0.35 });
        spawnParticles(tg.x, tg.y, 12, '#ffe873', 60, 200, 3, 5.5, 0.4);
        tg.stunTimer = Math.max(tg.stunTimer, 1.0);
        damageEnemy(tg, a.damage * 1.7, 'fire', 'ally', null, 0);
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          damageEnemy(e, a.damage * 1.2, 'fire', 'ally', ang, 250);
        }
      }
    } else if (a.heroId === 'athena') {
      // ATHENA AI: Golden Aegis Sanctuary (Erases ALL enemy orbs + extra +25 HP heal + radiant stun wave!)
      p.hp = Math.min(p.maxHp, p.hp + 25);
      p.shield = Math.min(95, p.shield + 20);
      spawnRingFx(p.x, p.y, a.novaRadius + 65, '#ffe078', 0.56, 8);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.72, '#9cf4ff', 0.42, 4);
      spawnParticles(p.x, p.y, 34, '#fff1a8', 90, 310, 3, 6.5, 0.58);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '雅典娜圣盾 · 全域净化!' : 'ATHENA AEGIS SANCTUARY!', '#ffe888', 18, true);
      game.projectiles = [];
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 55 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.4);
          damageEnemy(e, a.damage * 1.6, 'light', 'ally', ang, 340);
        }
      }
    } else if (a.heroId === 'anubis') {
      // ANUBIS AI: Underworld Sandstorm Vortex pulling & stunning nearby enemies + Pharaoh Soul Shield!
      spawnRingFx(p.x, p.y, a.novaRadius + 55, '#38f2c8', 0.55, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.65, '#ffe066', 0.4, 4);
      spawnParticles(p.x, p.y, 34, '#38f2c8', 90, 320, 3, 6.5, 0.58);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '冥界沙暴 · 灵魂审判!' : 'UNDERWORLD SANDSTORM!', '#76ffe0', 18, true);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 65 + e.radius) {
          const pullAng = Math.atan2(p.y - e.y, p.x - e.x);
          e.stunTimer = Math.max(e.stunTimer, 1.35);
          damageEnemy(e, a.damage * 1.75, 'void', 'ally', pullAng, 140);
        }
      }
    } else if (a.heroId === 'amaterasu') {
      // AMATERASU AI: Dawn Solar Flare (+25 HP heal + 5 radiating Sunburst Fire Rays!)
      p.hp = Math.min(p.maxHp, p.hp + 25);
      spawnRingFx(p.x, p.y, a.novaRadius + 30, '#ffaa28', 0.52, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.72, '#fff3a8', 0.4, 4);
      spawnParticles(p.x, p.y, 36, '#ffd254', 100, 320, 3, 6.5, 0.58);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '天照日耀 · 破晓治愈!' : 'DAWN SOLAR FLARE!', '#ffe480', 18, true);
      for (let k = 0; k < 5; k++) {
        const sa = p.angle + (k - 2) * 0.32;
        game.playerProjectiles.push({
          mode: 'solar_fan', heroId: 'amaterasu', owner: a, sourceTag: 'ally',
          x: p.x + Math.cos(sa) * 26, y: p.y + Math.sin(sa) * 26,
          vx: Math.cos(sa) * 720, vy: Math.sin(sa) * 720,
          radius: 18, damage: Math.round(a.damage * 1.35),
          element: 'fire', color: '#ffaa28', accent: '#fff3a8',
          bouncesLeft: 1, returning: false, age: 0, maxAge: 0.65, hitCooldowns: new Map(), spin: sa,
        });
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 30 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.burnTimer = Math.max(e.burnTimer, 5.0);
          damageEnemy(e, a.damage * 1.45, 'fire', 'ally', ang, 240);
        }
      }
    } else if (a.heroId === 'guanyu') {
      // GUAN YU AI: 360° Emerald Dragon Whirlwind Cleave + massive knockback!
      addShake(14);
      sfx.attack(3, true);
      spawnRingFx(p.x, p.y, a.novaRadius + 70, '#38e88c', 0.5, 9);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.78, '#ffe373', 0.38, 5);
      spawnParticles(p.x, p.y, 38, '#5effaa', 130, 380, 3.5, 7, 0.55);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '武圣青龙 · 偃月旋风斩!' : 'GREEN DRAGON WHIRLWIND!', '#7affb8', 18, true);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 70 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 1.1);
          damageEnemy(e, a.damage * 2.0, 'wind', 'ally', ang, 460);
        }
      }
    } else {
      // ZEUS AI: Aegis of Olympus + 5 Targeted Sky Thunderbolts!
      spawnRingFx(p.x, p.y, a.novaRadius + 30, '#ffdf4d', 0.52, 7);
      spawnRingFx(p.x, p.y, a.novaRadius * 0.72, '#7ce8ff', 0.38, 4);
      spawnParticles(p.x, p.y, 32, '#ffe873', 100, 320, 3, 6.5, 0.58);
      spawnText(p.x, p.y - 42, game.lang === 'zh' ? '奥林匹斯神盾 · 五雷轰顶!' : 'AEGIS OF OLYMPUS!', '#ffe873', 18, true);
      const zTargets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 500)
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);
      for (const tg of zTargets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.38, maxLife: 0.38 });
        spawnParticles(tg.x, tg.y, 14, '#7ce8ff', 60, 220, 3, 5.5, 0.4);
        tg.stunTimer = Math.max(tg.stunTimer, 1.15);
        damageEnemy(tg, a.damage * 1.8, 'lightning', 'ally', null, 0);
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= a.novaRadius + 30 + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.95);
          damageEnemy(e, a.damage * 1.35, 'lightning', 'ally', ang, 290);
        }
      }
    }
  }

  function triggerUltimate() {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || game.synergy < 100 || game.ultActive > 0 || game.mode !== 'playing') return;

    const a = game.ally;
    game.synergy = 0;
    game.ultMaxDur = p.ultStyle === 'excalibur' ? 2.2 : p.ultStyle === 'celestial_beam' ? 2.8 : 2.6;
    game.ultActive = game.ultMaxDur;
    game.ultElapsed = 0;
    game.ultPulseTimer = p.ultStyle === 'celestial_beam' ? 0.45 : p.ultStyle === 'excalibur' ? 0.34 : 0.06;
    game.ultCenterX = p.x;
    game.ultCenterY = p.y;
    game.ultAngle = getAimAngle();
    game.ultBolts = [];
    p.iFrames = game.ultMaxDur + 0.5;
    p.specialShowcaseTimer = 1.35;
    if (a) a.stateKey = 'stateUlt';

    sfx.ultimate();
    addShake(16);
    game.hitstop = 0.065;

    const pCfg = heroCfg(p.heroId);
    addBubble(p, pCfg.quotes.ult[game.lang], p.color, 2.7);
    if (a) {
      const aCfg = heroCfg(a.heroId);
      addBubble(a, aCfg.quotes.assist[game.lang], a.color, 2.5);
    }

    spawnRingFx(p.x, p.y, 430, p.color, 0.72, 8);
    spawnRingFx(p.x, p.y, 380, a ? a.color : p.accent, 0.66, 6);

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'ult',
        ultStyle: p.ultStyle,
        heroId: p.heroId,
        x: Math.round(p.x), y: Math.round(p.y),
        angle: Number(game.ultAngle.toFixed(3)),
        maxDur: game.ultMaxDur,
        color: p.color, accent: p.accent,
        mult: game.ultDamageMult,
      });
    }
  }

  // ============================================================================
  // UPDATE LOOP
  // ============================================================================
  function update(dt) {
    game.time += dt;
    updateAmbientMotes(dt);
    updateCoop(dt);

    if (game.mode !== 'playing') return;

    if (game.hitstop > 0) {
      game.hitstop -= dt;
      updateShake(dt);
      return;
    }

    if (game.waveBannerTimer > 0) game.waveBannerTimer -= dt;

    if (game.combo > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) game.combo = 0;
    }

    const isGuest = game.coop.active && game.coop.role === 'guest';
    const worldDt = game.bmw.slowMoTimer > 0 ? dt * 0.28 : dt;
    updateBmwSystems(dt);

    if (game.gameMode === 'pvp') {
      if (game.ultActive > 0) updateUltimate(dt);
      updateRemoteUlts(dt);
      updatePlayer(dt);
      interpolateRemotePlayers(dt);
      updatePlayerProjectiles(dt);
      updateTrails(dt);
      if (!isGuest) {
        updatePvpBattleHost(worldDt);
      } else {
        interpolatePvpBotsGuest(dt);
      }
      updateSpectator(dt);
      updateEffects(dt);
      updateCamera(dt);
      updateShake(dt);
      updateHUD();
      return;
    }

    if (!isGuest && game.spawnQueue.length > 0) {
      game.spawnTimer -= worldDt;
      if (game.spawnTimer <= 0) {
        const nextType = game.spawnQueue.shift();
        spawnEnemy(nextType);
        const isBossSpawn = ENEMY_ROSTER[nextType] && ENEMY_ROSTER[nextType].behavior === 'boss';
        game.spawnTimer = isBossSpawn ? 1.2 : rand(0.42, 0.95);
      }
    }

    if (game.ultActive > 0) updateUltimate(dt);
    updateRemoteUlts(dt);

    updatePlayer(dt);
    interpolateRemotePlayers(dt);
    if (!isGuest) {
      updateAlly(dt);
      updatePlayerProjectiles(dt);
      updateTrails(dt);
      updateEnemies(worldDt);
      updateEnemyProjectiles(worldDt);
    } else {
      interpolateGuestWorld(dt);
      updatePlayerProjectiles(dt);
      updateTrails(dt);
      updateGuestHazards(dt);
    }
    updateEffects(dt);
    updateCamera(dt);
    updateShake(dt);

    if (!isGuest) {
      game.enemies = game.enemies.filter((e) => e.hp > 0);
      if (game.spawnQueue.length === 0 && game.enemies.length === 0 && game.mode === 'playing') {
        onWaveCleared();
      }
    }

    updateHUD();
  }

  function updateAmbientMotes(dt) {
    for (const m of game.ambientMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 2;
      if (m.y < -10) { m.y = WORLD.h + 10; m.x = rand(0, WORLD.w); }
      if (m.x < -10) m.x = WORLD.w + 10;
      if (m.x > WORLD.w + 10) m.x = -10;
    }
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return dist(px, py, x1, y1);
    const tProj = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return dist(px, py, x1 + tProj * dx, y1 + tProj * dy);
  }

  function updateUltimate(dt) {
    game.ultActive -= dt;
    game.ultElapsed += dt;
    game.ultPulseTimer -= dt;
    const p = game.player;
    const a = game.ally;
    const style = p.ultStyle;

    // Decay handled in updateEffects(dt) so AI assist bolts work anytime!

    const orbitAng = game.time * 4.5;
    if (a) {
      a.x = lerp(a.x, p.x + Math.cos(orbitAng) * 50, 0.22);
      a.y = lerp(a.y, p.y + Math.sin(orbitAng) * 50, 0.22);
    }
    game.ultCenterX = p.x;
    game.ultCenterY = p.y;

    // Smoothly track aim for Yang Jian's Third Eye Celestial Beam!
    if (style === 'celestial_beam') {
      const targetAng = getAimAngle();
      game.ultAngle += angleDiff(game.ultAngle, targetAng) * Math.min(1, dt * 4.4);
    }

    // Hero-specific ambient ultimate particles
    if (Math.random() < 0.78) {
      if (style === 'celestial_beam' && game.ultElapsed >= 0.45) {
        const dAlong = rand(30, 760);
        const perp = rand(-72, 72);
        const bx = p.x + Math.cos(game.ultAngle) * dAlong - Math.sin(game.ultAngle) * perp;
        const by = p.y + Math.sin(game.ultAngle) * dAlong + Math.cos(game.ultAngle) * perp;
        spawnParticles(bx, by, 2, Math.random() < 0.55 ? '#ffe680' : '#66e8ff', 30, 150, 2.5, 6, 0.35);
      } else if (style === 'excalibur' && game.ultElapsed >= 0.34) {
        const spread = rand(-0.65, 0.65);
        const r = rand(40, 540);
        const sx = p.x + Math.cos(game.ultAngle + spread) * r;
        const sy = p.y + Math.sin(game.ultAngle + spread) * r;
        spawnParticles(sx, sy, 2, Math.random() < 0.6 ? '#ffe566' : '#ffffff', 90, 260, 3, 6.5, 0.35);
      } else {
        const ang = rand(0, Math.PI * 2);
        const r = rand(40, 320);
        const col =
          style === 'frost'
            ? Math.random() < 0.6 ? '#76f2ff' : '#ffffff'
            : style === 'sage'
            ? Math.random() < 0.6 ? '#ffe052' : '#ff6b22'
            : style === 'blossom_storm'
            ? Math.random() < 0.55 ? '#ff7ab8' : '#ffe6f0'
            : style === 'ragnarok'
            ? Math.random() < 0.55 ? '#4adfff' : '#ffffff'
            : style === 'olympus'
            ? Math.random() < 0.55 ? '#ffe354' : '#7ce8ff'
            : Math.random() < 0.5 ? p.color : (a ? a.color : p.accent);
        spawnParticles(p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r, 2, col, 30, 140, 2.5, 5.5, 0.42);
      }
    }

    if (game.ultPulseTimer > 0) return;

    if (game.gameMode === 'pvp') {
      hitPvpTargetsInRadius(p.x, p.y, 385, 38 * game.ultDamageMult, 240, getLocalFighterId(), getLocalDisplayName());
    }

    // ===== HERO-SPECIFIC ULTIMATE DAMAGE & HITBOXES (8 UNIQUE LEGENDS!) =====
    if (style === 'celestial_beam') {
      // YANG JIAN: THIRD EYE HEAVENLY JUDGMENT BEAM (Aimable 820px Gold-Cyan Sky Beam!)
      game.ultPulseTimer = 0.24;
      const beamLen = 820;
      const beamRad = 96;
      const x2 = p.x + Math.cos(game.ultAngle) * beamLen;
      const y2 = p.y + Math.sin(game.ultAngle) * beamLen;
      addShake(11);
      sfx.shatter();
      spawnRingFx(p.x + Math.cos(game.ultAngle) * 75, p.y + Math.sin(game.ultAngle) * 75, 165, '#ffe27a', 0.3, 6);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        const dSeg = pointToSegmentDist(e.x, e.y, p.x, p.y, x2, y2);
        if (dSeg <= beamRad + e.radius || dist(p.x, p.y, e.x, e.y) <= 170 + e.radius) {
          damageEnemy(e, 34 * game.ultDamageMult, 'lightning', 'ult', game.ultAngle, 210, true);
        }
      }
      game.projectiles = game.projectiles.filter(
        (pr) => pointToSegmentDist(pr.x, pr.y, p.x, p.y, x2, y2) > beamRad + 20
      );
    } else if (style === 'excalibur') {
      // KING ARTHUR: EXCALIBUR GOLDEN PILLAR & DIRECTIONAL SWORD-LIGHT CONE!
      game.ultPulseTimer = 0.46;
      const reach = 710;
      const coneHalf = 0.82;
      addShake(18);
      sfx.attack(3, true);
      sfx.shatter();
      spawnRingFx(p.x + Math.cos(game.ultAngle) * 140, p.y + Math.sin(game.ultAngle) * 140, 290, '#ffe066', 0.42, 8);
      spawnRingFx(p.x + Math.cos(game.ultAngle) * 320, p.y + Math.sin(game.ultAngle) * 320, 340, '#fff7cc', 0.46, 6);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        const toE = Math.atan2(e.y - p.y, e.x - p.x);
        if (d <= 240 + e.radius || (d <= reach + e.radius && Math.abs(angleDiff(game.ultAngle, toE)) <= coneHalf)) {
          damageEnemy(e, 70 * game.ultDamageMult, 'shatter', 'ult', toE, 480, true);
        }
      }
      game.projectiles = [];
    } else if (style === 'frost') {
      // AO BING: TWIN AZURE WATER DRAGONS + DEEP FREEZE BLIZZARD!
      game.ultPulseTimer = 0.38;
      const radius = 365;
      addShake(8);
      sfx.allyAttack();
      spawnRingFx(p.x, p.y, radius, '#6cf2ff', 0.44, 6);
      spawnRingFx(p.x, p.y, radius * 0.65, '#ffffff', 0.34, 3);
      for (let k = 0; k < 5; k++) {
        const aSp = rand(0, Math.PI * 2);
        const rSp = rand(80, radius - 30);
        game.ultBolts.push({
          kind: 'spire',
          x: p.x + Math.cos(aSp) * rSp,
          y: p.y + Math.sin(aSp) * rSp,
          h: rand(34, 64),
          life: 0.45,
          maxLife: 0.45,
        });
      }
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.frostTimer = Math.max(e.frostTimer, 5.0);
          e.stunTimer = Math.max(e.stunTimer, 0.7);
          damageEnemy(e, 34 * game.ultDamageMult, 'ice', 'ult', ang, 140, true);
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else if (style === 'sage') {
      // SUN WUKONG: GIANT SPINNING GOLDEN CUDGEL + HEAVENLY LIGHTNING!
      game.ultPulseTimer = 0.32;
      const staffRad = 290;
      addShake(10);
      sfx.attack(3, false);
      spawnRingFx(p.x, p.y, staffRad, '#ffe052', 0.34, 6);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= staffRad + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          damageEnemy(e, 32 * game.ultDamageMult, 'fire', 'ult', ang, 240, true);
        }
      }

      const targets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 460)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      for (const tg of targets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.28, maxLife: 0.28 });
        spawnParticles(tg.x, tg.y, 10, '#ffe873', 50, 180, 2.5, 5, 0.35);
        damageEnemy(tg, 28 * game.ultDamageMult, 'shatter', 'ult', null, 0, true);
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > staffRad);
    } else if (style === 'blossom_storm') {
      // HUA MULAN: BLOSSOM SWORD STORM (3 ORBITING PETAL SWORD-WHEELS!)
      game.ultPulseTimer = 0.26;
      const orbitR = 195 + Math.sin(game.ultElapsed * 4) * 55;
      addShake(8);
      sfx.shatter();

      const centers = [{ x: p.x, y: p.y, rad: 165 }];
      for (let k = 0; k < 3; k++) {
        const sa = game.time * 4.4 + (k * Math.PI * 2) / 3;
        const sx = p.x + Math.cos(sa) * orbitR;
        const sy = p.y + Math.sin(sa) * orbitR;
        centers.push({ x: sx, y: sy, rad: 132 });
        spawnRingFx(sx, sy, 130, '#ff7ab8', 0.28, 4);
      }

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        for (const c of centers) {
          if (dist(c.x, c.y, e.x, e.y) <= c.rad + e.radius) {
            const ang = Math.atan2(e.y - c.y, e.x - c.x);
            damageEnemy(e, 31 * game.ultDamageMult, 'wind', 'ult', ang, 175, true);
            break;
          }
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > 310);
    } else if (style === 'ragnarok') {
      // THOR: RAGNAROK THUNDERCLOUD VORTEX (5 Sky Bolts per pulse + 360px Thunder Shockwaves!)
      game.ultPulseTimer = 0.32;
      const radius = 360;
      addShake(12);
      sfx.attack(3, true);
      spawnRingFx(p.x, p.y, radius, '#3ec6ff', 0.38, 7);
      spawnRingFx(p.x, p.y, radius * 0.6, '#e0f7ff', 0.3, 4);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.65);
          damageEnemy(e, 32 * game.ultDamageMult, 'lightning', 'ult', ang, 270, true);
        }
      }
      const rTargets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 500)
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);
      for (const tg of rTargets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.3, maxLife: 0.3 });
        spawnParticles(tg.x, tg.y, 12, '#7ce8ff', 60, 210, 3, 5.5, 0.35);
        damageEnemy(tg, 30 * game.ultDamageMult, 'shatter', 'ult', null, 0, true);
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else if (style === 'olympus') {
      // ZEUS: WRATH OF OLYMPUS (Twin Golden Thunder-Rings + 8 Radiating Lightning Pillars + 4 Targeted Bolts!)
      game.ultPulseTimer = 0.32;
      const radius = 385;
      addShake(12);
      sfx.shatter();
      spawnRingFx(p.x, p.y, radius, '#ffdf4d', 0.42, 7);
      spawnRingFx(p.x, p.y, radius * 0.7, '#7ce8ff', 0.34, 5);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.75);
          damageEnemy(e, 34 * game.ultDamageMult, 'lightning', 'ult', ang, 210, true);
        }
      }
      const zTargets = game.enemies
        .filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 540)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      for (const tg of zTargets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.3, maxLife: 0.3 });
        spawnParticles(tg.x, tg.y, 14, '#ffe873', 60, 220, 3, 5.5, 0.38);
        damageEnemy(tg, 34 * game.ultDamageMult, 'shatter', 'ult', null, 0, true);
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else if (style === 'aegis_dome') {
      // ATHENA: SANCTUARY OF ATHENA (Golden Geodesic Dome erasing ALL enemy orbs + healing + radiant shockwaves!)
      game.ultPulseTimer = 0.36;
      const radius = 365;
      p.hp = Math.min(p.maxHp, p.hp + 7);
      p.shield = Math.min(95, p.shield + 12);
      addShake(9);
      sfx.shield();
      spawnRingFx(p.x, p.y, radius, '#ffe078', 0.44, 7);
      spawnRingFx(p.x, p.y, radius * 0.65, '#9cf4ff', 0.34, 4);
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.85);
          damageEnemy(e, 34 * game.ultDamageMult, 'light', 'ult', ang, 290, true);
        }
      }
      game.projectiles = [];
    } else if (style === 'pyramid_judgment') {
      // ANUBIS: PYRAMID OF THE UNDERWORLD (Gravity pull inward + turquoise soul lightning & massive crush!)
      game.ultPulseTimer = 0.34;
      const radius = 390;
      addShake(11);
      sfx.shatter();
      spawnRingFx(p.x, p.y, radius, '#38f2c8', 0.42, 7);
      spawnRingFx(p.x, p.y, radius * 0.55, '#ffe066', 0.34, 4);
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const pullAng = Math.atan2(p.y - e.y, p.x - e.x);
          e.stunTimer = Math.max(e.stunTimer, 0.7);
          damageEnemy(e, 37 * game.ultDamageMult, 'void', 'ult', pullAng, 145, true);
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else if (style === 'solar_eclipse') {
      // AMATERASU: RISING SUN SUPERNOVA (Arena-wide burning solar flares + healing radiance!)
      game.ultPulseTimer = 0.34;
      const radius = 420;
      p.hp = Math.min(p.maxHp, p.hp + 5);
      addShake(11);
      sfx.shatter();
      spawnRingFx(p.x, p.y, radius, '#ffaa28', 0.46, 8);
      spawnRingFx(p.x, p.y, radius * 0.65, '#fff3a8', 0.36, 4);
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.burnTimer = Math.max(e.burnTimer, 5.0);
          damageEnemy(e, 38 * game.ultDamageMult, 'fire', 'ult', ang, 195, true);
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else if (style === 'green_dragon') {
      // GUAN YU: GREEN DRAGON MANIFEST (Colossal Coiling Jade Dragon sweeping 375px + heavy knockback!)
      game.ultPulseTimer = 0.3;
      const radius = 375;
      addShake(13);
      sfx.attack(3, true);
      spawnRingFx(p.x, p.y, radius, '#38e88c', 0.4, 7);
      spawnRingFx(p.x, p.y, radius * 0.72, '#ffe373', 0.32, 4);
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.stunTimer = Math.max(e.stunTimer, 0.7);
          damageEnemy(e, 40 * game.ultDamageMult, 'wind', 'ult', ang, 310, true);
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    } else {
      // NEZHA: DUAL LOTUS YIN-YANG TAIJI ARRAY!
      game.ultPulseTimer = 0.38;
      const radius = 350;
      addShake(9);
      sfx.shatter();
      spawnRingFx(p.x, p.y, radius, '#ff6832', 0.42, 6);
      spawnRingFx(p.x, p.y, radius * 0.8, '#5ceeff', 0.36, 4);

      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= radius + e.radius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.frostTimer = Math.max(e.frostTimer, 2.6);
          e.burnTimer = Math.max(e.burnTimer, 2.6);
          damageEnemy(e, 38 * game.ultDamageMult, 'shatter', 'ult', ang, 185, true);
        }
      }
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > radius);
    }
  }

  function updatePlayer(dt) {
    const p = game.player;
    if (!p || game.spectating || p.hp <= 0) {
      if (game.hitMarkerTimer > 0) game.hitMarkerTimer -= dt;
      return;
    }

    if (p.iFrames > 0) p.iFrames -= dt;
    if (p.attackCd > 0) p.attackCd -= dt;
    if (p.skill1Cd > 0) p.skill1Cd -= dt;
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.swingAnim > 0) p.swingAnim -= dt;
    if (p.comboResetTimer > 0) {
      p.comboResetTimer -= dt;
      if (p.comboResetTimer <= 0) p.comboStep = 0;
    }
    if (p.shieldTimer > 0) {
      p.shieldTimer -= dt;
      if (p.shieldTimer <= 0) p.shield = 0;
    }
    if (game.hitMarkerTimer > 0) game.hitMarkerTimer -= dt;

    // Keyboard turning in 3D Over-the-Shoulder 3P & 1P (ArrowLeft / ArrowRight)
    if (window.Game3D || game.firstPerson) {
      if (game.keys.has('ArrowLeft')) p.angle -= 2.4 * dt;
      if (game.keys.has('ArrowRight')) p.angle += 2.4 * dt;
    }

    if (game.attackBuffer > 0) game.attackBuffer -= dt;
    if ((game.mouse.down || game.touch.attackHeld || game.keys.has('KeyJ') || game.keys.has('Space') || game.attackBuffer > 0) && p.attackCd <= 0) {
      game.attackBuffer = 0;
      performBasicAttack();
    }

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const dashSpd = p.speed * 2.95;
      p.vx = p.dashDirX * dashSpd;
      p.vy = p.dashDirY * dashSpd;

      p.trailTick -= dt;
      if (p.trailTick <= 0) {
        p.trailTick = 0.045;
        game.trails.push({
          x: p.x,
          y: p.y,
          radius: 32,
          life: 2.2,
          maxLife: 2.2,
          tick: 0,
          damage: p.trailDamage,
          element: p.element,
          color: p.color,
          accent: p.accent,
        });
      }
      spawnParticles(p.x, p.y, 2, p.color, 20, 90, 3, 6, 0.35);
    } else {
      let mx = 0;
      let my = 0;
      if (window.Game3D || game.firstPerson) {
        let fwd = 0;
        let strafe = 0;
        if (game.keys.has('KeyW') || game.keys.has('ArrowUp')) fwd += 1;
        if (game.keys.has('KeyS') || game.keys.has('ArrowDown')) fwd -= 1;
        if (game.keys.has('KeyD')) strafe += 1;
        if (game.keys.has('KeyA')) strafe -= 1;
        if (Math.hypot(game.touch.joyX, game.touch.joyY) > 0.1) {
          fwd = -game.touch.joyY;
          strafe = game.touch.joyX;
        }
        if (fwd !== 0 || strafe !== 0) {
          mx = Math.cos(p.angle) * fwd - Math.sin(p.angle) * strafe;
          my = Math.sin(p.angle) * fwd + Math.cos(p.angle) * strafe;
          const len = Math.hypot(mx, my);
          if (len > 1) { mx /= len; my /= len; }
          if (Math.random() < 0.36) {
            spawnParticles(p.x, p.y + 14, 1, p.color, 10, 45, 2, 4, 0.32);
          }
        }
      } else {
        if (game.keys.has('KeyW') || game.keys.has('ArrowUp')) my -= 1;
        if (game.keys.has('KeyS') || game.keys.has('ArrowDown')) my += 1;
        if (game.keys.has('KeyA') || game.keys.has('ArrowLeft')) mx -= 1;
        if (game.keys.has('KeyD') || game.keys.has('ArrowRight')) mx += 1;
        if (Math.hypot(game.touch.joyX, game.touch.joyY) > 0.1) {
          mx = game.touch.joyX;
          my = game.touch.joyY;
        }

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          if (len > 1) { mx /= len; my /= len; }
          if (!game.mouse.active) p.angle = Math.atan2(my, mx);
          if (Math.random() < 0.36) {
            spawnParticles(p.x, p.y + 14, 1, p.color, 10, 45, 2, 4, 0.32);
          }
        }
      }

      const specSpdMult = p.specialTimer > 0
        ? (p.heroId === 'guanyu' ? 1.58 : p.heroId === 'aobing' ? 1.48 : p.heroId === 'mulan' ? 1.44 : p.heroId === 'zeus' || p.heroId === 'athena' ? 1.32 : 1.15)
        : 1.0;
      p.vx = lerp(p.vx, mx * p.speed * specSpdMult, Math.min(1, dt * 14));
      p.vy = lerp(p.vy, my * p.speed * specSpdMult, Math.min(1, dt * 14));
    }

    if (!window.Game3D && !game.firstPerson && game.mouse.active) p.angle = getAimAngle();

    p.x = clamp(p.x + p.vx * dt, WORLD.pad, WORLD.w - WORLD.pad);
    p.y = clamp(p.y + p.vy * dt, WORLD.pad, WORLD.h - WORLD.pad);
    p.wheelRot += dt * (Math.hypot(p.vx, p.vy) > 40 ? 12 : 4);
    p.bobPhase += dt * 7;

    updateRibbon(p.ribbonA, p.x - Math.cos(p.angle) * 10, p.y - 4, 9.5, dt, 1);
    updateRibbon(p.ribbonB, p.x + Math.sin(p.angle) * 8, p.y - 2, 8.5, dt, -1);
  }

  function updateRibbon(pts, headX, headY, segLen, dt, waveSign) {
    pts[0].x = headX;
    pts[0].y = headY;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const flutter = Math.sin(game.time * 8 + i * 0.7 * waveSign) * 16 * dt;
      cur.x = prev.x + (dx / d) * segLen + flutter * 0.4;
      cur.y = prev.y + (dy / d) * segLen + flutter * 0.25;
    }
  }

  function updateAlly(dt) {
    const a = game.ally;
    const p = game.player;

    if (a.attackCd > 0) a.attackCd -= dt;
    if (a.assistCd > 0) a.assistCd -= dt;
    if (a.specialCd > 0) a.specialCd -= dt;
    if (a.blinkCd > 0) a.blinkCd -= dt;
    if (a.swingAnim > 0) a.swingAnim -= dt;
    a.bobPhase += dt * 6;
    a.wheelRot += dt * 9;

    if (game.ultActive > 0) {
      updateRibbon(a.ribbonA, a.x, a.y - 2, 9, dt, -1);
      updateRibbon(a.ribbonB, a.x, a.y - 2, 8, dt, 1);
      return;
    }

    let bestTarget = null;
    let bestScore = -Infinity;

    for (const e of game.enemies) {
      if (e.hp <= 0) continue;
      const dPlayer = dist(p.x, p.y, e.x, e.y);
      const dAlly = dist(a.x, a.y, e.x, e.y);
      let priority = 500 - dAlly * 0.8 - dPlayer * 0.45;
      if (dPlayer < 185) priority += 180;
      if (e.burnTimer > 0 || e.frostTimer > 0 || (e.markTimer > 0 && e.markSource === 'player')) priority += 155;
      if (e.type === 'caster' || e.type === 'elite') priority += 70;
      if (priority > bestScore) {
        bestScore = priority;
        bestTarget = e;
      }
    }

    if (bestTarget) {
      const dTarget = dist(a.x, a.y, bestTarget.x, bestTarget.y);
      const ang = Math.atan2(bestTarget.y - a.y, bestTarget.x - a.x);
      a.angle = ang;

      // ===== UNIQUE AUTONOMOUS MOVEMENT & BLINK PER AI PARTNER =====
      // Yang Jian (Cloud-Step) & Zeus (Olympian Flash) periodically blink directly to distant targets!
      if ((a.heroId === 'yangjian' || a.heroId === 'zeus') && dTarget > 210 && a.blinkCd <= 0) {
        a.blinkCd = 3.2;
        spawnRingFx(a.x, a.y, 44, '#7ce8ff', 0.25, 3);
        a.x = clamp(bestTarget.x - Math.cos(ang) * 58, WORLD.pad, WORLD.w - WORLD.pad);
        a.y = clamp(bestTarget.y - Math.sin(ang) * 58, WORLD.pad, WORLD.h - WORLD.pad);
        spawnRingFx(a.x, a.y, 52, a.color, 0.28, 4);
      }

      // Hua Mulan periodically bursts forward with agile Wind-Blossom speed!
      const moveSpeed = a.heroId === 'mulan' ? a.speed * 1.18 : a.speed;
      const desiredRange = (a.heroId === 'wukong' || a.heroId === 'yangjian' || a.heroId === 'arthur') ? 92 : 56;
      if (dTarget > desiredRange + bestTarget.radius) {
        const isComboTarget = bestTarget.burnTimer > 0 || bestTarget.frostTimer > 0 || bestTarget.markTimer > 0;
        a.stateKey = isComboTarget ? 'stateCombo' : 'stateEngage';
        a.vx = lerp(a.vx, Math.cos(ang) * moveSpeed, dt * 8);
        a.vy = lerp(a.vy, Math.sin(ang) * moveSpeed, dt * 8);
      } else {
        a.vx = lerp(a.vx, 0, dt * 10);
        a.vy = lerp(a.vy, 0, dt * 10);
      }

      // ===== AUTONOMOUS SIGNATURE SPECIAL SKILL PER AI PARTNER! =====
      if (a.specialCd <= 0 && dTarget <= 390) {
        a.specialCd = a.specialCdMax;
        a.swingAnim = 0.26;
        sfx.skillThrow();

        if (game.coop.active && game.coop.role === 'host') {
          const aCfg = heroCfg(a.heroId);
          game.coop.outEvents.push({
            type: 'ai_skill',
            heroId: a.heroId,
            s1Mode: aCfg.s1Mode,
            x: Math.round(a.x), y: Math.round(a.y),
            angle: Number(ang.toFixed(3)),
            color: a.color, accent: a.accent, element: a.element,
          });
        }

        if (a.heroId === 'zeus' || a.heroId === 'anubis') {
          // Zeus AI (Thunderbolt) / Anubis AI (Underworld Soul Ankh Orb!)
          const isSoul = a.heroId === 'anubis';
          game.playerProjectiles.push({
            mode: isSoul ? 'soul_orb' : 'thunder_blast', heroId: a.heroId, owner: a, sourceTag: 'ally',
            x: a.x + Math.cos(ang) * 24, y: a.y + Math.sin(ang) * 24,
            vx: Math.cos(ang) * (isSoul ? 640 : 670), vy: Math.sin(ang) * (isSoul ? 640 : 670),
            radius: 19, damage: Math.round(a.damage * 1.65),
            element: isSoul ? 'void' : 'lightning', color: isSoul ? '#38f2c8' : '#ffe04d', accent: isSoul ? '#ffe066' : '#7ce8ff',
            bouncesLeft: 1, returning: false, age: 0, maxAge: 0.88, hitCooldowns: new Map(), spin: 0,
          });
        } else if (a.heroId === 'arthur' || a.heroId === 'guanyu') {
          // King Arthur AI (Excalibur Wave) / Guan Yu AI (3 Emerald Green Dragon Crescent Waves!)
          const isDragon = a.heroId === 'guanyu';
          const cnt = isDragon ? 3 : 4;
          for (let k = 0; k < cnt; k++) {
            const pa = ang + (k - (cnt - 1) / 2) * (isDragon ? 0.24 : 0.17);
            game.playerProjectiles.push({
              mode: isDragon ? 'dragon_slash' : 'wave_slash', heroId: a.heroId, owner: a, sourceTag: 'ally',
              x: a.x + Math.cos(pa) * 24, y: a.y + Math.sin(pa) * 24,
              vx: Math.cos(pa) * 730, vy: Math.sin(pa) * 730,
              radius: isDragon ? 26 : 20, damage: Math.round(a.damage * (isDragon ? 1.15 : 0.95)),
              element: a.element, color: a.color, accent: a.accent,
              bouncesLeft: 1, returning: false, age: 0, maxAge: isDragon ? 0.58 : 0.48, hitCooldowns: new Map(), spin: pa,
            });
          }
        } else if (a.heroId === 'amaterasu') {
          // Amaterasu AI fires a 5-ray Sunburst Fan!
          for (let k = 0; k < 5; k++) {
            const pa = ang + (k - 2) * 0.2;
            game.playerProjectiles.push({
              mode: 'solar_fan', heroId: 'amaterasu', owner: a, sourceTag: 'ally',
              x: a.x + Math.cos(pa) * 24, y: a.y + Math.sin(pa) * 24,
              vx: Math.cos(pa) * 720, vy: Math.sin(pa) * 720,
              radius: 17, damage: Math.round(a.damage * 0.9),
              element: 'fire', color: '#ffaa28', accent: '#fff3a8',
              bouncesLeft: 1, returning: false, age: 0, maxAge: 0.62, hitCooldowns: new Map(), spin: pa,
            });
          }
        } else {
          // Boomerang weapons (Nezha, Ao Bing, Wukong, Yang Jian, Mulan, Thor, Athena Aegis Shield!)
          game.playerProjectiles.push({
            mode: 'boomerang', heroId: a.heroId, owner: a, sourceTag: 'ally',
            x: a.x + Math.cos(ang) * 24, y: a.y + Math.sin(ang) * 24,
            vx: Math.cos(ang) * 610, vy: Math.sin(ang) * 610,
            radius: (a.heroId === 'wukong' || a.heroId === 'yangjian' || a.heroId === 'thor' || a.heroId === 'athena') ? 20 : 16,
            damage: Math.round(a.damage * 1.25),
            element: a.element,
            color: a.color,
            accent: a.accent,
            bouncesLeft: 3, returning: false, age: 0, maxAge: 2.6, hitCooldowns: new Map(), spin: 0,
          });
        }
      }

      // ===== UNIQUE AUTONOMOUS BASIC ATTACK PER AI PARTNER! =====
      const strikeReach = (a.heroId === 'wukong' || a.heroId === 'yangjian' || a.heroId === 'arthur' || a.heroId === 'guanyu' || a.heroId === 'athena') ? 126 : a.heroId === 'nezha' ? 96 : 86;
      if (dTarget <= strikeReach + bestTarget.radius && a.attackCd <= 0) {
        a.attackCd = (a.heroId === 'mulan' || a.heroId === 'amaterasu') ? a.attackCooldownMax * 0.74 : a.attackCooldownMax;
        a.swingAnim = 0.25;
        sfx.allyAttack();

        if (a.heroId === 'nezha' || a.heroId === 'wukong' || a.heroId === 'yangjian' || a.heroId === 'mulan' || a.heroId === 'arthur' || a.heroId === 'guanyu' || a.heroId === 'athena' || a.heroId === 'anubis' || a.heroId === 'amaterasu') {
          const range = (a.heroId === 'wukong' || a.heroId === 'yangjian' || a.heroId === 'guanyu') ? 132 : (a.heroId === 'arthur' || a.heroId === 'athena') ? 120 : a.heroId === 'nezha' ? 102 : 94;
          const arc = (a.heroId === 'wukong' || a.heroId === 'arthur' || a.heroId === 'guanyu') ? 1.98 : 1.58;
          game.slashes.push({
            x: a.x, y: a.y, angle: ang, radius: range, arc,
            color: a.color, accent: a.accent, isFinisher: a.heroId === 'wukong' || a.heroId === 'arthur' || a.heroId === 'guanyu',
            life: 0.19, maxLife: 0.19,
          });
          spawnParticles(a.x + Math.cos(ang) * range * 0.7, a.y + Math.sin(ang) * range * 0.7, 10, a.accent, 50, 180, 2.5, 5, 0.36);
          for (const e of game.enemies) {
            if (e.hp > 0 && dist(a.x, a.y, e.x, e.y) <= range + e.radius) {
              const toE = Math.atan2(e.y - a.y, e.x - a.x);
              if (Math.abs(angleDiff(ang, toE)) <= arc * 0.62 || dist(a.x, a.y, e.x, e.y) < 42) {
                damageEnemy(e, a.damage, a.element, 'ally', toE, (a.heroId === 'arthur' || a.heroId === 'guanyu') ? 260 : 160);
              }
            }
          }
        } else if (a.heroId === 'thor') {
          // Massive Asgardian Mjölnir Thunder Slam shockwave!
          const slamX = a.x + Math.cos(ang) * 42;
          const slamY = a.y + Math.sin(ang) * 42;
          spawnRingFx(slamX, slamY, a.splashRadius + 24, '#3ec6ff', 0.28, 6);
          spawnParticles(slamX, slamY, 16, '#e0f7ff', 70, 260, 3, 6, 0.4);
          for (const e of game.enemies) {
            if (e.hp > 0 && dist(slamX, slamY, e.x, e.y) <= a.splashRadius + 24 + e.radius) {
              const kAng = Math.atan2(e.y - slamY, e.x - slamX);
              damageEnemy(e, a.damage * 1.35, 'lightning', 'ally', kAng, 340);
            }
          }
        } else {
          // Ao Bing Frost Hammer Slam / Zeus Thunderbolt Blast!
          const slamX = a.x + Math.cos(ang) * 36;
          const slamY = a.y + Math.sin(ang) * 36;
          spawnRingFx(slamX, slamY, a.splashRadius, a.color, 0.32, 4);
          spawnParticles(slamX, slamY, 12, a.accent, 40, 170, 2.5, 5, 0.42);
          for (const e of game.enemies) {
            if (e.hp > 0 && dist(slamX, slamY, e.x, e.y) <= a.splashRadius + e.radius) {
              const kAng = Math.atan2(e.y - slamY, e.x - slamX);
              damageEnemy(e, a.damage, a.element, 'ally', kAng, 175);
            }
          }
        }
      }
    } else {
      a.stateKey = 'stateEscort';
      const goalX = p.x - Math.cos(p.angle) * 62 + Math.cos(game.time * 1.4) * 26;
      const goalY = p.y - Math.sin(p.angle) * 62 + Math.sin(game.time * 1.4) * 26;
      const dGoal = dist(a.x, a.y, goalX, goalY);
      if (dGoal > 18) {
        const ang = Math.atan2(goalY - a.y, goalX - a.x);
        a.angle = ang;
        a.vx = lerp(a.vx, Math.cos(ang) * Math.min(a.speed, dGoal * 3.5), dt * 6);
        a.vy = lerp(a.vy, Math.sin(ang) * Math.min(a.speed, dGoal * 3.5), dt * 6);
      } else {
        a.vx *= 0.85;
        a.vy *= 0.85;
      }
    }

    if (Math.hypot(a.vx, a.vy) > 60 && Math.random() < 0.32) {
      spawnParticles(a.x, a.y + 10, 1, a.color, 8, 35, 2, 4, 0.35);
    }

    a.x = clamp(a.x + a.vx * dt, WORLD.pad, WORLD.w - WORLD.pad);
    a.y = clamp(a.y + a.vy * dt, WORLD.pad, WORLD.h - WORLD.pad);
    updateRibbon(a.ribbonA, a.x - Math.cos(a.angle) * 8, a.y - 3, 9, dt, -1);
    updateRibbon(a.ribbonB, a.x + Math.sin(a.angle) * 6, a.y - 2, 8, dt, 1);
  }

  function updatePlayerProjectiles(dt) {
    const p = game.player;
    for (let i = game.playerProjectiles.length - 1; i >= 0; i--) {
      const r = game.playerProjectiles[i];
      r.age += dt;
      if (r.mode !== 'wave_slash' && r.mode !== 'dragon_slash' && r.mode !== 'solar_fan') r.spin += dt * 16;

      for (const [eid, tm] of r.hitCooldowns.entries()) {
        if (tm - dt <= 0) r.hitCooldowns.delete(eid);
        else r.hitCooldowns.set(eid, tm - dt);
      }

      if (r.mode === 'boomerang') {
        const home = r.owner || p;
        if (r.age > 0.65 || r.bouncesLeft <= 0) r.returning = true;
        if (r.returning) {
          const ang = Math.atan2(home.y - r.y, home.x - r.x);
          r.vx = lerp(r.vx, Math.cos(ang) * 760, dt * 10);
          r.vy = lerp(r.vy, Math.sin(ang) * 760, dt * 10);
          if (dist(r.x, r.y, home.x, home.y) < 30 || r.age > r.maxAge) {
            game.playerProjectiles.splice(i, 1);
            continue;
          }
        }
      } else if (r.age >= r.maxAge) {
        if (r.mode === 'thunder_blast') detonateThunderBlast(r);
        else if (r.mode === 'soul_orb') detonateSoulOrb(r);
        game.playerProjectiles.splice(i, 1);
        continue;
      }

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      if (r.mode === 'boomerang' && !r.returning) {
        if (r.x < WORLD.pad || r.x > WORLD.w - WORLD.pad) { r.vx *= -1; r.x = clamp(r.x, WORLD.pad, WORLD.w - WORLD.pad); }
        if (r.y < WORLD.pad || r.y > WORLD.h - WORLD.pad) { r.vy *= -1; r.y = clamp(r.y, WORLD.pad, WORLD.h - WORLD.pad); }
      }

      if (Math.random() < 0.65) {
        spawnParticles(r.x, r.y, 1, r.accent, 10, 50, 2, 4, 0.25);
      }

      // Destroy enemy projectiles
      for (let j = game.projectiles.length - 1; j >= 0; j--) {
        const pr = game.projectiles[j];
        if (dist(r.x, r.y, pr.x, pr.y) < r.radius + pr.radius + 6) {
          spawnParticles(pr.x, pr.y, 6, r.accent, 30, 120, 2, 4, 0.25);
          game.projectiles.splice(j, 1);
        }
      }

      // Hit Free-For-All rivals (other AI Legends & other human friends)!
      let removed = false;
      if (game.gameMode === 'pvp' && r.damage > 0) {
        const ownerId = r.ownerId || (r.owner && r.owner.id) || getLocalFighterId();
        const ownerName = r.ownerName || (r.owner && r.owner.name) || getLocalDisplayName();
        if (checkProjectilePvpHit(r, ownerId, ownerName)) {
          if (r.mode === 'thunder_blast' || r.mode === 'soul_orb') {
            game.playerProjectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Hit enemies
      for (const e of game.enemies) {
        if (e.hp <= 0 || r.hitCooldowns.has(e.id)) continue;
        if (dist(r.x, r.y, e.x, e.y) <= r.radius + e.radius) {
          r.hitCooldowns.set(e.id, 0.28);
          const ang = Math.atan2(e.y - r.y, e.x - r.x);

          if (r.mode === 'thunder_blast' || r.mode === 'soul_orb') {
            if (r.mode === 'soul_orb') detonateSoulOrb(r);
            else detonateThunderBlast(r);
            game.playerProjectiles.splice(i, 1);
            removed = true;
            break;
          }

          const isWave = r.mode === 'wave_slash' || r.mode === 'dragon_slash' || r.mode === 'solar_fan';
          e.stunTimer = Math.max(e.stunTimer, isWave ? 0.45 : 0.7);
          damageEnemy(e, r.damage, r.element, r.sourceTag || 'skill1', ang, r.mode === 'dragon_slash' ? 320 : isWave ? 260 : 155);
          sfx.ringHit();
          spawnRingFx(e.x, e.y, 44, r.accent, 0.22, 3);

          if (r.mode === 'boomerang' && !r.returning && r.bouncesLeft > 0) {
            r.bouncesLeft--;
            let nextTarget = null;
            let bestD = 340;
            for (const cand of game.enemies) {
              if (cand.hp <= 0 || cand.id === e.id || r.hitCooldowns.has(cand.id)) continue;
              const d = dist(r.x, r.y, cand.x, cand.y);
              if (d < bestD) { bestD = d; nextTarget = cand; }
            }
            if (nextTarget) {
              const ba = Math.atan2(nextTarget.y - r.y, nextTarget.x - r.x);
              r.vx = Math.cos(ba) * 660;
              r.vy = Math.sin(ba) * 660;
              r.age = Math.min(r.age, 0.25);
            } else {
              r.returning = true;
            }
          }
          break;
        }
      }
      if (removed) continue;
    }
  }

  function detonateSoulOrb(r) {
    const rad = 165;
    sfx.shatter();
    addShake(10);
    spawnRingFx(r.x, r.y, rad, '#38f2c8', 0.44, 7);
    spawnRingFx(r.x, r.y, rad * 0.65, '#ffe066', 0.34, 4);
    spawnParticles(r.x, r.y, 26, '#5effdc', 80, 310, 3, 6.5, 0.55);
    if (game.coop.active && game.coop.role === 'host') {
      game.coop.outEvents.push({ type: 'vfx_burst', kind: 'soul', x: Math.round(r.x), y: Math.round(r.y), rad, color: '#38f2c8', accent: '#ffe066' });
    }
    for (const e of game.enemies) {
      if (e.hp > 0 && dist(r.x, r.y, e.x, e.y) <= rad + e.radius) {
        const pullAng = Math.atan2(r.y - e.y, r.x - e.x);
        e.stunTimer = Math.max(e.stunTimer, 1.0);
        damageEnemy(e, r.damage, 'void', r.sourceTag || 'skill1', pullAng, 210);
      }
    }
  }

  function detonateThunderBlast(r) {
    const rad = 140;
    sfx.shatter();
    addShake(10);
    spawnRingFx(r.x, r.y, rad, '#ffdf4d', 0.38, 6);
    spawnRingFx(r.x, r.y, rad * 0.7, '#7ce8ff', 0.3, 4);
    spawnParticles(r.x, r.y, 24, '#ffe873', 80, 310, 3, 6.5, 0.5);
    game.ultBolts.push({ kind: 'lightning', x: r.x, y: r.y, life: 0.25, maxLife: 0.25 });
    if (game.coop.active && game.coop.role === 'host') {
      game.coop.outEvents.push({ type: 'vfx_burst', kind: 'thunder', x: Math.round(r.x), y: Math.round(r.y), rad, color: '#ffdf4d', accent: '#7ce8ff' });
    }
    for (const e of game.enemies) {
      if (e.hp > 0 && dist(r.x, r.y, e.x, e.y) <= rad + e.radius) {
        const ang = Math.atan2(e.y - r.y, e.x - r.x);
        e.stunTimer = Math.max(e.stunTimer, 0.85);
        damageEnemy(e, r.damage, 'lightning', r.sourceTag || 'skill1', ang, 360);
      }
    }
  }

  function updateTrails(dt) {
    for (let i = game.trails.length - 1; i >= 0; i--) {
      const f = game.trails[i];
      f.life -= dt;
      f.tick -= dt;
      if (f.life <= 0) { game.trails.splice(i, 1); continue; }
      if (f.tick <= 0) {
        f.tick = 0.34;
        for (const e of game.enemies) {
          if (e.hp > 0 && dist(f.x, f.y, e.x, e.y) <= f.radius + e.radius) {
            if (f.element === 'lightning') {
              const pullAng = Math.atan2(f.y - e.y, f.x - e.x);
              damageEnemy(e, f.damage, f.element, 'player', pullAng, 75);
            } else {
              damageEnemy(e, f.damage, f.element, 'player');
            }
          }
        }
      }
    }
  }

  function updateEnemies(dt) {
    const p = game.player;
    for (const e of game.enemies) {
      if (e.hp <= 0) continue;

      e.animPhase += dt * 5;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackCd > 0) e.attackCd -= dt;
      if (e.markTimer > 0) e.markTimer -= dt;

      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTick -= dt;
        if (e.burnTick <= 0) {
          e.burnTick = 0.55;
          damageEnemy(e, 5, 'fire', 'dot', null, 0, true);
          spawnParticles(e.x, e.y - 6, 2, '#ff7b33', 15, 50, 2, 4, 0.3);
        }
      }

      let speedMult = 1.0;
      if (e.frostTimer > 0) {
        e.frostTimer -= dt;
        speedMult = e.type === 'boss' ? 0.65 : 0.42;
      }

      e.kbX *= Math.pow(0.05, dt);
      e.kbY *= Math.pow(0.05, dt);

      if (e.immobilizeTimer > 0) {
        e.immobilizeTimer -= dt;
        e.vx = 0; e.vy = 0;
        continue;
      }

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        e.x = clamp(e.x + e.kbX * dt, WORLD.pad, WORLD.w - WORLD.pad);
        e.y = clamp(e.y + e.kbY * dt, WORLD.pad, WORLD.h - WORLD.pad);
        continue;
      }

      if (e.type === 'boss' && !e.summonedPhase2 && e.hp <= e.maxHp * 0.5) {
        e.summonedPhase2 = true;
        e.phase = 2;
        e.attackCdMax = 1.55;
        e.speed = 148;
        sfx.bossAppear();
        addShake(14);
        spawnRingFx(e.x, e.y, 260, '#ff3b77', 0.6, 8);
        spawnText(e.x, e.y - 60, t().bossPhase2Pop, '#ff739e', 20, true);
        game.spawnQueue.unshift(e.summonId, e.summonId);
        game.spawnTimer = 0.25;
      }

      if (e.windup > 0) {
        e.windup -= dt;
        if (e.windup <= 0) executeEnemyWindup(e);
        e.x = clamp(e.x + e.kbX * dt, WORLD.pad, WORLD.w - WORLD.pad);
        e.y = clamp(e.y + e.kbY * dt, WORLD.pad, WORLD.h - WORLD.pad);
        continue;
      }

      const dPlayer = dist(e.x, e.y, p.x, p.y);
      const angToPlayer = Math.atan2(p.y - e.y, p.x - e.x);
      if (e.specialMoveCd === undefined) e.specialMoveCd = rand(1.4, 3.0);
      if (e.specialMoveCd > 0) e.specialMoveCd -= dt;

      const moveSpd = e.speed * speedMult;
      if (e.type === 'caster') {
        if (dPlayer > 280) { e.vx = Math.cos(angToPlayer) * moveSpd; e.vy = Math.sin(angToPlayer) * moveSpd; }
        else if (dPlayer < 170) { e.vx = -Math.cos(angToPlayer) * moveSpd * 0.75; e.vy = -Math.sin(angToPlayer) * moveSpd * 0.75; }
        else { const st = angToPlayer + Math.PI * 0.5; e.vx = Math.cos(st) * moveSpd * 0.65; e.vy = Math.sin(st) * moveSpd * 0.65; }

        // Void Weaver defensive Void-Step Back-Blink when player gets too close!
        if (e.visual === 'chaos_weaver' && dPlayer < 130 && e.specialMoveCd <= 0) {
          e.specialMoveCd = 3.6;
          spawnRingFx(e.x, e.y, 44, '#ff70e0', 0.25, 3);
          e.x = clamp(e.x - Math.cos(angToPlayer) * 185, WORLD.pad + 20, WORLD.w - WORLD.pad - 20);
          e.y = clamp(e.y - Math.sin(angToPlayer) * 185, WORLD.pad + 20, WORLD.h - WORLD.pad - 20);
          spawnRingFx(e.x, e.y, 44, '#ff70e0', 0.25, 3);
        }
      } else if (e.visual === 'tengu') {
        // Thunder Tengu: Fast Zig-Zag Aerial Swoop!
        const zig = Math.sin(game.time * 7 + e.animPhase) * 0.72;
        e.vx = Math.cos(angToPlayer + zig) * moveSpd;
        e.vy = Math.sin(angToPlayer + zig) * moveSpd;
      } else {
        e.vx = Math.cos(angToPlayer) * moveSpd;
        e.vy = Math.sin(angToPlayer) * moveSpd;
      }

      // ===== UNIQUE ENEMY SPECIAL MOVEMENT / BLINK / LUNGE MOVES =====
      if (e.specialMoveCd <= 0) {
        if (e.visual === 'wraith' && dPlayer > 110 && dPlayer < 320) {
          // Phantom Wraith: Spectral Phase-Blink behind/beside player!
          e.specialMoveCd = rand(3.2, 4.5);
          spawnParticles(e.x, e.y, 10, '#85f4ff', 30, 120, 2, 4.5, 0.35);
          const flankAng = angToPlayer + Math.PI + rand(-0.9, 0.9);
          e.x = clamp(p.x + Math.cos(flankAng) * 95, WORLD.pad + 20, WORLD.w - WORLD.pad - 20);
          e.y = clamp(p.y + Math.sin(flankAng) * 95, WORLD.pad + 20, WORLD.h - WORLD.pad - 20);
          spawnRingFx(e.x, e.y, 42, '#9cf4ff', 0.28, 3);
        } else if ((e.visual === 'imp' || e.visual === 'chaos_fiend') && dPlayer > 90 && dPlayer < 260) {
          // Ember Imp / Chaos Fiend: Blazing / Shadow Lunge Dash!
          e.specialMoveCd = rand(2.6, 3.8);
          e.kbX += Math.cos(angToPlayer) * 440;
          e.kbY += Math.sin(angToPlayer) * 440;
          spawnParticles(e.x, e.y, 10, e.accent, 40, 140, 2.5, 5, 0.35);
        } else if ((e.visual === 'yaksha' || e.visual === 'guard') && dPlayer > 75 && dPlayer < 190) {
          // Sea Yaksha / Dragon Lancer: Spear/Trident Lunge Thrust!
          e.specialMoveCd = rand(2.8, 4.0);
          e.kbX += Math.cos(angToPlayer) * 340;
          e.kbY += Math.sin(angToPlayer) * 340;
          spawnRingFx(e.x, e.y, 34, e.accent, 0.2, 2);
        }
      }

      for (const other of game.enemies) {
        if (other === e || other.hp <= 0) continue;
        const dd = dist(e.x, e.y, other.x, other.y);
        const minD = e.radius + other.radius + 4;
        if (dd < minD && dd > 0.01) {
          const push = (minD - dd) * 3.5;
          e.vx += ((e.x - other.x) / dd) * push;
          e.vy += ((e.y - other.y) / dd) * push;
        }
      }

      e.x = clamp(e.x + (e.vx + e.kbX) * dt, WORLD.pad, WORLD.w - WORLD.pad);
      e.y = clamp(e.y + (e.vy + e.kbY) * dt, WORLD.pad, WORLD.h - WORLD.pad);

      if (e.attackCd <= 0) {
        if (e.type === 'melee' && dPlayer <= e.attackRange + p.radius) {
          e.attackCd = e.attackCdMax;
          damagePlayer(e.damage);
          spawnParticles(p.x, p.y, 6, e.accent, 40, 120, 2, 4, 0.25);
        } else if (e.type === 'heavy' && dPlayer <= e.attackRange + p.radius + 14) {
          e.windupMax = 0.62; e.windup = 0.62;
          e.windupAction = e.visual === 'coral' ? 'coral_slam' : e.visual === 'golem' ? 'golem_slam' : 'slam';
          e.windupX = e.x; e.windupY = e.y; e.windupRadius = e.slamRadius; e.attackCd = e.attackCdMax;
        } else if (e.type === 'caster' && dPlayer <= e.attackRange) {
          e.attackCd = e.attackCdMax;
          if (e.visual === 'witch') {
            // Abyssal Witch: Homing-curve Spectral Orb!
            fireEnemyOrb(e.x, e.y, angToPlayer, e.orbSpeed, e.damage, e.orbColor, true);
          } else if (e.visual === 'pyro') {
            // Magma Pyromancer: Fast 3-Fireball Fan!
            for (let k = -1; k <= 1; k++) {
              fireEnemyOrb(e.x, e.y, angToPlayer + k * 0.16, e.orbSpeed + (k === 0 ? 35 : 0), e.damage * 0.85, '#ff7b29');
            }
          } else if (e.visual === 'priest' && Math.random() < 0.5) {
            // Calamity Priest: 4-Way Cardinal Ritual Burst!
            for (let k = 0; k < 4; k++) {
              fireEnemyOrb(e.x, e.y, angToPlayer + (k * Math.PI) / 2, e.orbSpeed * 0.9, e.damage, '#ff5c8a');
            }
          } else {
            const cnt = e.orbCount || 1;
            for (let k = 0; k < cnt; k++) {
              const spread = cnt === 1 ? 0 : (k - (cnt - 1) / 2) * 0.24;
              fireEnemyOrb(e.x, e.y, angToPlayer + spread, e.orbSpeed, e.damage, e.orbColor);
            }
          }
        } else if (e.type === 'elite' && dPlayer <= 235) {
          e.windupMax = 0.58; e.windup = 0.58;
          e.windupAction = e.visual === 'minotaur' ? 'bull_charge' : e.visual === 'void_general' ? 'void_slash' : 'titan_meteor';
          e.windupX = p.x; e.windupY = p.y; e.windupRadius = e.slamRadius; e.attackCd = e.attackCdMax;
        } else if (e.type === 'boss') {
          const roll = Math.random();
          if (e.visual === 'boss_chaos') {
            // CHAOS OVERLORD 3 DISTINCT MOVES!
            if (roll < 0.34) {
              e.windupMax = 0.65; e.windup = 0.65; e.windupAction = 'chaos_cross';
              e.windupX = e.x; e.windupY = e.y; e.windupRadius = 120; e.attackCd = e.attackCdMax;
            } else if (roll < 0.68) {
              e.windupMax = 0.72; e.windup = 0.72; e.windupAction = 'chaos_nova';
              e.windupX = p.x; e.windupY = p.y; e.windupRadius = 152; e.attackCd = e.attackCdMax;
            } else {
              e.windupMax = 0.65; e.windup = 0.65; e.windupAction = 'boss_barrage';
              e.windupX = e.x; e.windupY = e.y; e.windupRadius = 115; e.attackCd = e.attackCdMax;
            }
          } else {
            // ABYSSAL DRAGON EMPEROR 3 DISTINCT MOVES!
            if (roll < 0.34) {
              e.windupMax = 0.62; e.windup = 0.62; e.windupAction = 'dragon_breath';
              e.windupX = e.x; e.windupY = e.y; e.windupRadius = 105; e.attackCd = e.attackCdMax;
            } else if (roll < 0.67) {
              e.windupMax = 0.65; e.windup = 0.65; e.windupAction = 'boss_barrage';
              e.windupX = e.x; e.windupY = e.y; e.windupRadius = 115; e.attackCd = e.attackCdMax;
            } else {
              e.windupMax = 0.78; e.windup = 0.78; e.windupAction = 'boss_slam';
              e.windupX = p.x; e.windupY = p.y; e.windupRadius = 142; e.attackCd = e.attackCdMax;
            }
          }
        }
      }
    }
  }

  function executeEnemyWindup(e) {
    const p = game.player;
    if (e.windupAction === 'slam') {
      spawnRingFx(e.windupX, e.windupY, e.windupRadius, '#ff6845', 0.32, 5);
      addShake(4);
      if (dist(e.windupX, e.windupY, p.x, p.y) <= e.windupRadius + p.radius * 0.6) damagePlayer(e.damage);
    } else if (e.windupAction === 'coral_slam') {
      // Coral Juggernaut: Ground Slam + 4 Diagonal Reef Shards!
      spawnRingFx(e.windupX, e.windupY, e.windupRadius, '#75ffdf', 0.36, 5);
      addShake(5);
      for (let k = 0; k < 4; k++) {
        fireEnemyOrb(e.x, e.y, Math.PI / 4 + (k * Math.PI) / 2, 235, e.damage * 0.75, '#75ffdf');
      }
      if (dist(e.windupX, e.windupY, p.x, p.y) <= e.windupRadius + p.radius * 0.6) damagePlayer(e.damage);
    } else if (e.windupAction === 'golem_slam') {
      // Obsidian Golem: Seismic Slam + 4 Cardinal Golden Shock-Orbs!
      spawnRingFx(e.windupX, e.windupY, e.windupRadius, '#ffd25a', 0.4, 6);
      addShake(7);
      for (let k = 0; k < 4; k++) {
        fireEnemyOrb(e.x, e.y, (k * Math.PI) / 2, 250, e.damage * 0.8, '#ffd25a');
      }
      if (dist(e.windupX, e.windupY, p.x, p.y) <= e.windupRadius + p.radius * 0.6) damagePlayer(e.damage);
    } else if (e.windupAction === 'bull_charge') {
      // Inferno Minotaur: Blazing Bull Charge straight through target!
      const cAng = Math.atan2(e.windupY - e.y, e.windupX - e.x);
      e.x = clamp(e.x + Math.cos(cAng) * 190, WORLD.pad + 20, WORLD.w - WORLD.pad - 20);
      e.y = clamp(e.y + Math.sin(cAng) * 190, WORLD.pad + 20, WORLD.h - WORLD.pad - 20);
      spawnRingFx(e.x, e.y, e.windupRadius, '#ff7b29', 0.38, 6);
      spawnParticles(e.x, e.y, 18, '#ffae33', 60, 220, 3, 5.5, 0.42);
      addShake(7);
      if (dist(e.x, e.y, p.x, p.y) <= e.windupRadius + p.radius * 0.65) damagePlayer(e.damage);
    } else if (e.windupAction === 'void_slash') {
      // Void General: Void Blink near target + 4-way Violet Cross Slash!
      e.x = clamp(lerp(e.x, e.windupX, 0.85), WORLD.pad + 20, WORLD.w - WORLD.pad - 20);
      e.y = clamp(lerp(e.y, e.windupY, 0.85), WORLD.pad + 20, WORLD.h - WORLD.pad - 20);
      spawnRingFx(e.x, e.y, e.windupRadius, '#ff70d9', 0.36, 5);
      for (let k = 0; k < 4; k++) {
        fireEnemyOrb(e.x, e.y, (k * Math.PI) / 2 + Math.PI / 4, 275, e.damage * 0.72, '#ff70d9');
      }
      addShake(6);
      if (dist(e.x, e.y, p.x, p.y) <= e.windupRadius + p.radius * 0.6) damagePlayer(e.damage);
    } else if (e.windupAction === 'titan_meteor') {
      // Cataclysm Titan: Meteor Leap Slam + 6-way Radial Chaos Orbs!
      e.x = clamp(e.windupX, WORLD.pad + 30, WORLD.w - WORLD.pad - 30);
      e.y = clamp(e.windupY, WORLD.pad + 30, WORLD.h - WORLD.pad - 30);
      spawnRingFx(e.x, e.y, e.windupRadius, '#ff5c93', 0.42, 7);
      for (let k = 0; k < 6; k++) {
        fireEnemyOrb(e.x, e.y, (k * Math.PI) / 3, 255, e.damage * 0.75, '#e078ff');
      }
      addShake(9);
      if (dist(e.x, e.y, p.x, p.y) <= e.windupRadius + p.radius * 0.6) damagePlayer(e.damage);
    } else if (e.windupAction === 'dragon_breath') {
      // Dragon Emperor: Sweeping 7-Orb Dragon Flame Fan!
      const baseAng = Math.atan2(p.y - e.y, p.x - e.x);
      const cnt = e.phase === 2 ? 7 : 5;
      for (let i = 0; i < cnt; i++) {
        const a = baseAng + (i - (cnt - 1) / 2) * 0.2;
        fireEnemyOrb(e.x, e.y, a, e.phase === 2 ? 320 : 280, e.damage * 0.82, '#ff6832');
      }
      spawnRingFx(e.x, e.y, 110, '#ff8533', 0.35, 5);
      addShake(7);
    } else if (e.windupAction === 'chaos_cross') {
      // Chaos Overlord: Double Rotating 8-Orb Cosmic Starburst!
      const base = game.time;
      for (let i = 0; i < 8; i++) {
        const a = base + (i * Math.PI) / 4;
        fireEnemyOrb(e.x, e.y, a, 290, e.damage * 0.8, i % 2 === 0 ? '#75fffa' : '#d678ff');
      }
      spawnRingFx(e.x, e.y, 130, '#75fffa', 0.38, 6);
      addShake(8);
    } else if (e.windupAction === 'chaos_nova') {
      // Chaos Overlord: Teleport Void Nova + Homing Orbs!
      e.x = clamp(e.windupX, WORLD.pad + 40, WORLD.w - WORLD.pad - 40);
      e.y = clamp(e.windupY, WORLD.pad + 40, WORLD.h - WORLD.pad - 40);
      spawnRingFx(e.x, e.y, e.windupRadius, '#75fffa', 0.48, 8);
      spawnParticles(e.x, e.y, 28, '#c478ff', 80, 300, 3, 6.5, 0.55);
      for (let i = 0; i < 3; i++) {
        fireEnemyOrb(e.x, e.y, (i * Math.PI * 2) / 3, 210, e.damage * 0.75, '#75fffa', true);
      }
      addShake(12);
      if (dist(e.x, e.y, p.x, p.y) <= e.windupRadius + p.radius * 0.5) damagePlayer(e.damage * 1.15);
    } else if (e.windupAction === 'boss_barrage') {
      const count = e.phase === 2 ? 12 : 8;
      const baseAng = Math.atan2(p.y - e.y, p.x - e.x);
      for (let i = 0; i < count; i++) {
        const a = baseAng + (i / count) * Math.PI * 2;
        fireEnemyOrb(e.x, e.y, a, e.phase === 2 ? 270 : 230, e.damage * 0.78, '#ff4d88');
      }
      spawnRingFx(e.x, e.y, 110, '#ff4d88', 0.35, 5);
      addShake(6);
    } else if (e.windupAction === 'boss_slam') {
      e.x = clamp(e.windupX, WORLD.pad + 40, WORLD.w - WORLD.pad - 40);
      e.y = clamp(e.windupY, WORLD.pad + 40, WORLD.h - WORLD.pad - 40);
      spawnRingFx(e.x, e.y, e.windupRadius, '#ff3868', 0.45, 7);
      spawnParticles(e.x, e.y, 26, '#ff5c8a', 80, 280, 3, 6.5, 0.55);
      addShake(11);
      if (dist(e.x, e.y, p.x, p.y) <= e.windupRadius + p.radius * 0.5) damagePlayer(e.damage * 1.15);
    }
    e.windupAction = null;
  }

  function fireEnemyOrb(x, y, ang, speed, damage, color, homing = false) {
    game.projectiles.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, speed, radius: 9, damage, color, homing, life: 3.4 });
  }

  function updateEnemyProjectiles(dt) {
    const p = game.player;
    for (let i = game.projectiles.length - 1; i >= 0; i--) {
      const pr = game.projectiles[i];
      pr.life -= dt;
      if (pr.homing && pr.life > 1.4) {
        const curA = Math.atan2(pr.vy, pr.vx);
        const wantA = Math.atan2(p.y - pr.y, p.x - pr.x);
        const nextA = curA + clamp(angleDiff(curA, wantA), -1.6 * dt, 1.6 * dt);
        pr.vx = Math.cos(nextA) * pr.speed;
        pr.vy = Math.sin(nextA) * pr.speed;
      }
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.life <= 0 || pr.x < WORLD.pad - 40 || pr.x > WORLD.w - WORLD.pad + 40 || pr.y < WORLD.pad - 40 || pr.y > WORLD.h - WORLD.pad + 40) {
        game.projectiles.splice(i, 1);
        continue;
      }
      if (dist(pr.x, pr.y, p.x, p.y) <= pr.radius + p.radius - 3) {
        damagePlayer(pr.damage);
        spawnParticles(pr.x, pr.y, 8, pr.color, 40, 140, 2, 4, 0.3);
        game.projectiles.splice(i, 1);
      }
    }
  }

  function updateEffects(dt) {
    for (let i = game.ultBolts.length - 1; i >= 0; i--) {
      game.ultBolts[i].life -= dt;
      if (game.ultBolts[i].life <= 0) game.ultBolts.splice(i, 1);
    }
    for (let i = game.slashes.length - 1; i >= 0; i--) {
      game.slashes[i].life -= dt;
      if (game.slashes[i].life <= 0) game.slashes.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.18, dt);
      pt.vy *= Math.pow(0.18, dt);
      if (pt.life <= 0) game.particles.splice(i, 1);
    }
    for (let i = game.ringsFx.length - 1; i >= 0; i--) {
      const rf = game.ringsFx[i];
      rf.life -= dt;
      const prog = 1 - rf.life / rf.maxLife;
      rf.radius = lerp(10, rf.maxRadius, 1 - Math.pow(1 - prog, 3));
      if (rf.life <= 0) game.ringsFx.splice(i, 1);
    }
    for (let i = game.texts.length - 1; i >= 0; i--) {
      const tx = game.texts[i];
      tx.life -= dt;
      tx.y += tx.vy * dt;
      tx.vy *= Math.pow(0.25, dt);
      if (tx.life <= 0) game.texts.splice(i, 1);
    }
    for (let i = game.bubbles.length - 1; i >= 0; i--) {
      game.bubbles[i].life -= dt;
      if (game.bubbles[i].life <= 0) game.bubbles.splice(i, 1);
    }
  }

  function updateCamera(dt) {
    const focus = (game.spectating && game.spectateTarget) ? game.spectateTarget : game.player;
    if (!focus) return;
    let lookX = 0;
    let lookY = 0;
    if (!game.spectating && game.mouse.active) {
      lookX = clamp((game.mouse.x - game.viewW / 2) * 0.14, -90, 90);
      lookY = clamp((game.mouse.y - game.viewH / 2) * 0.14, -70, 70);
    }
    game.camX = lerp(game.camX, focus.x + lookX, Math.min(1, dt * 7));
    game.camY = lerp(game.camY, focus.y + lookY, Math.min(1, dt * 7));

    if (window.Game3D) {
      game.camX = clamp(game.camX, WORLD.pad + 120, WORLD.w - WORLD.pad - 120);
      game.camY = clamp(game.camY, WORLD.pad + 100, WORLD.h - WORLD.pad - 100);
      return;
    }

    const halfW = game.viewW / 2;
    const halfH = game.viewH / 2;
    game.camX = WORLD.w <= game.viewW ? WORLD.w / 2 : clamp(game.camX, halfW, WORLD.w - halfW);
    game.camY = WORLD.h <= game.viewH ? WORLD.h / 2 : clamp(game.camY, halfH, WORLD.h - halfH);
  }

  function updateShake(dt) {
    if (game.shake > 0.1) {
      game.shakeX = rand(-game.shake, game.shake);
      game.shakeY = rand(-game.shake, game.shake);
      game.shake *= Math.pow(0.002, dt);
    } else {
      game.shake = 0;
      game.shakeX = 0;
      game.shakeY = 0;
    }
  }

  // ============================================================================
  // WAVE CLEAR, UPGRADES, START & END
  // ============================================================================
  function onWaveCleared() {
    sfx.waveClear();
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 15);
    game.bmw.gourdCharges = game.bmw.maxGourd; // Refill Supreme Gourd at Keeper's Shrine!
    game.projectiles = [];

    if (!game.endless && game.wave >= game.maxWaves) {
      endGame(true);
      return;
    }

    // Open Upgrade Selection
    if (document.pointerLockElement) document.exitPointerLock();
    game.mode = 'upgrade';
    ui.screenUpgrade.classList.remove('hidden');

    const shuffled = [...UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3);
    ui.upgradeOptions.innerHTML = '';

    for (const up of shuffled) {
      const card = document.createElement('div');
      card.className = `upgrade-opt type-${up.type}`;
      card.innerHTML = `
        <div class="upgrade-opt-icon">${up.icon}</div>
        <div class="upgrade-opt-tag">${up.tag[game.lang]}</div>
        <div class="upgrade-opt-name">${up.name[game.lang]}</div>
        <div class="upgrade-opt-desc">${up.desc[game.lang]}</div>
      `;
      card.addEventListener('click', () => {
        up.apply(game);
        sfx.shield();
        ui.screenUpgrade.classList.add('hidden');
        game.mode = 'playing';
        setupWave(game.wave + 1);
      });
      ui.upgradeOptions.appendChild(card);
    }
  }

  function endGame(victory) {
    const L = t();
    const pName = heroCfg(game.player.heroId).name[game.lang];
    const aName = heroCfg(game.ally.heroId).name[game.lang];

    if (document.pointerLockElement) document.exitPointerLock();
    game.mode = victory ? 'victory' : 'gameover';
    if (ui.spectatorHud) ui.spectatorHud.classList.add('hidden');
    if (ui.endLeaderboard) ui.endLeaderboard.classList.add('hidden');
    ui.screenEnd.classList.remove('hidden');
    ui.bossBarContainer.classList.add('hidden');

    ui.statScore.textContent = game.score.toLocaleString();
    ui.statKills.textContent = game.kills;
    ui.statShatters.textContent = game.shatters;
    ui.statCombo.textContent = game.maxCombo;

    if (victory) {
      ui.endBadge.textContent = L.victoryBadge;
      ui.endBadge.classList.remove('defeat');
      ui.endTitle.textContent = L.victoryTitle;
      ui.endDesc.textContent = L.victoryDesc(pName, aName);
      ui.btnEndless.classList.remove('hidden');
    } else {
      sfx.defeat();
      ui.endBadge.textContent = L.defeatBadge;
      ui.endBadge.classList.add('defeat');
      ui.endTitle.textContent = L.defeatTitle;
      ui.endDesc.textContent = L.defeatDesc(game.wave, aName);
      ui.btnEndless.classList.add('hidden');
    }
  }

  function startNewGame() {
    sfx.init();
    game.endless = false;
    game.wave = 1;
    game.score = 0;
    game.kills = 0;
    game.shatters = 0;
    game.combo = 0;
    game.maxCombo = 0;
    game.comboTimer = 0;
    game.synergy = 25;
    game.synergyGainMult = 1.0;
    game.shatterDamage = 50;
    game.shatterRadius = 120;
    game.ultDamageMult = 1.0;
    game.ultActive = 0;
    game.ultElapsed = 0;
    game.ultBolts = [];
    game.remoteUlts = [];
    game.fpPitch = -0.06;
    game.hitstop = 0;
    game.shake = 0;
    game.afterimages = [];
    game.bmw.stamina = game.bmw.maxStamina;
    game.bmw.staminaDelay = 0;
    game.bmw.focusMeter = 0;
    game.bmw.focusPoints = 0;
    game.bmw.gourdCharges = game.bmw.maxGourd;
    game.bmw.gourdCd = 0;
    game.bmw.immobilizeCd = 0;
    game.bmw.clonesCd = 0;
    game.bmw.slowMoTimer = 0;
    game.bmw.dodgeFlashTimer = 0;
    game.bmw.heavyAnim = 0;
    game.bmw.bossIntroTimer = 0;
    if (ui.bossIntroBanner) ui.bossIntroBanner.classList.add('hidden');
    if (ui.dodgeFlash) ui.dodgeFlash.classList.remove('active');
    game.spectating = false;
    game.spectateTargetId = null;
    game.spectateTarget = null;
    game.killedById = null;
    game.killedByName = '';
    if (ui.spectatorHud) ui.spectatorHud.classList.add('hidden');
    if (ui.endLeaderboard) ui.endLeaderboard.classList.add('hidden');
    const bottomHud = document.querySelector('.hud-bottom');
    if (bottomHud) bottomHud.classList.remove('hidden');

    game.player = createPlayer(game.selectedHeroId);
    game.ally = game.gameMode === 'pvp' ? null : createAlly(game.selectedAllyId);
    game.enemies = [];
    game.pvpBots = [];
    game.projectiles = [];
    game.playerProjectiles = [];
    game.slashes = [];
    game.trails = [];
    game.particles = [];
    game.ringsFx = [];
    game.texts = [];
    game.bubbles = [];

    // Apply voted 3D Map Theme!
    if (window.Game3D && window.Game3D.setMapTheme) {
      window.Game3D.setMapTheme(game.pvp.selectedMap || 'east_sea');
    }

    if (game.gameMode === 'pvp') {
      setupPvpMatch();
    }

    game.camX = game.player.x;
    game.camY = game.player.y;

    ui.screenLang.classList.add('hidden');
    ui.screenChar.classList.add('hidden');
    ui.screenUpgrade.classList.add('hidden');
    ui.screenPause.classList.add('hidden');
    ui.screenEnd.classList.add('hidden');
    ui.hud.classList.remove('hidden');

    applyHeroThemeToHUD();
    game.mode = 'playing';

    if (game.coop.pendingRoom && !game.coop.active) {
      joinCoopRoom(game.coop.pendingRoom);
    }

    if (game.gameMode === 'pvp') {
      const mCfg = BATTLE_MAPS[game.pvp.selectedMap] || BATTLE_MAPS.east_sea;
      game.waveBannerText = game.lang === 'zh'
        ? `⚔️ ${game.pvp.redSize} 人传奇自由乱斗 (FFA) · ${mCfg.icon} ${mCfg.name.zh}！`
        : `⚔️ ${game.pvp.redSize}-FIGHTER FREE-FOR-ALL · ${mCfg.icon} ${mCfg.name.en.toUpperCase()}!`;
      game.waveBannerTimer = 3.2;
    } else if (game.coop.active && game.coop.role === 'guest') {
      // Guest joins Host's active wave! Place slightly offset from center
      game.player.x = WORLD.w * 0.5 + rand(-90, 90);
      game.player.y = WORLD.h * 0.5 + rand(-90, 90);
      game.camX = game.player.x;
      game.camY = game.player.y;
      game.waveBannerText = game.lang === 'zh'
        ? `🔗 已加入联机小队 · 房间 ${game.coop.room} (AI 伙伴协同作战!)`
        : `🔗 JOINED CO-OP TEAM · ROOM ${game.coop.room} (AI PARTNER ACTIVE!)`;
      game.waveBannerTimer = 3.2;
    } else {
      setupWave(1);
    }
    updateCoopUI();
  }

  function togglePause() {
    if (game.mode === 'playing') {
      if (document.pointerLockElement) document.exitPointerLock();
      game.mode = 'paused';
      ui.screenPause.classList.remove('hidden');
    } else if (game.mode === 'paused') {
      game.mode = 'playing';
      ui.screenPause.classList.add('hidden');
    }
  }

  // ============================================================================
  // HUD UPDATES
  // ============================================================================
  function updateHUD() {
    const p = game.player;
    const a = game.ally;
    if (!p) return;
    const L = t();
    const isPvp = game.gameMode === 'pvp';

    ui.playerHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    ui.playerHpFill.style.width = `${clamp((p.hp / p.maxHp) * 100, 0, 100)}%`;

    const shieldPct = clamp((p.shield / p.maxHp) * 100, 0, 100);
    ui.playerShieldFill.style.width = `${shieldPct}%`;
    ui.shieldTag.classList.toggle('hidden', p.shield <= 0);
    if (ui.playerStaminaFill) {
      ui.playerStaminaFill.style.width = `${clamp((game.bmw.stamina / game.bmw.maxStamina) * 100, 0, 100)}%`;
    }
    if (ui.gourdCharges) ui.gourdCharges.textContent = String(game.bmw.gourdCharges);
    if (ui.gourdLiquid) ui.gourdLiquid.style.height = `${clamp((game.bmw.gourdCharges / game.bmw.maxGourd) * 100, 0, 100)}%`;
    if (ui.nameGourd) ui.nameGourd.textContent = game.lang === 'zh' ? '葫芦' : 'Gourd';
    if (ui.nameImmobilize) ui.nameImmobilize.textContent = game.lang === 'zh' ? '定身法' : 'Immobilize';
    const spHud = HERO_SPECIAL_FORMS[p.heroId] || HERO_SPECIAL_FORMS.wukong;
    if (ui.iconClones) ui.iconClones.textContent = spHud.icon;
    if (ui.nameClones) ui.nameClones.textContent = spHud.name[game.lang];
    if (ui.nameHeavy) ui.nameHeavy.textContent = game.lang === 'zh' ? '棍势重击' : 'Heavy Smash';
    if (ui.cdImmobilize && ui.cdImmobilizeText) updateSkillCd(ui.cdImmobilize, ui.cdImmobilizeText, game.bmw.immobilizeCd, game.bmw.immobilizeCdMax);
    if (ui.cdClones && ui.cdClonesText) updateSkillCd(ui.cdClones, ui.cdClonesText, game.bmw.clonesCd, game.bmw.clonesCdMax);
    if (ui.focusOrb1) ui.focusOrb1.classList.toggle('lit', game.bmw.focusPoints >= 1);
    if (ui.focusOrb2) ui.focusOrb2.classList.toggle('lit', game.bmw.focusPoints >= 2);
    if (ui.focusOrb3) ui.focusOrb3.classList.toggle('lit', game.bmw.focusPoints >= 3);
    if (ui.focusMeterFill) ui.focusMeterFill.style.width = `${game.bmw.focusPoints >= 3 ? 100 : clamp(game.bmw.focusMeter, 0, 100)}%`;
    if (ui.slotHeavy) ui.slotHeavy.classList.toggle('ready', game.bmw.focusPoints >= 1);
    if (ui.dodgeFlash) ui.dodgeFlash.classList.toggle('active', game.bmw.dodgeFlashTimer > 0);
    if (ui.bossIntroBanner) ui.bossIntroBanner.classList.toggle('hidden', game.bmw.bossIntroTimer <= 0);

    if (ui.hudAllyCard) ui.hudAllyCard.classList.toggle('hidden', isPvp || !a);
    if (ui.slotAlly) ui.slotAlly.classList.toggle('hidden', isPvp || !a);
    if (ui.tbtnAlly) ui.tbtnAlly.classList.toggle('hidden', isPvp || !a);
    if (a) {
      ui.allyStateText.textContent = L[a.stateKey] || L.stateEscort;
      ui.allyAssistFill.style.width = `${clamp((1 - a.assistCd / a.assistCooldownMax) * 100, 0, 100)}%`;
      updateSkillCd(ui.cdAlly, ui.cdAllyText, a.assistCd, a.assistCooldownMax);
      ui.tcdAlly.textContent = a.assistCd > 0.05 ? a.assistCd.toFixed(1) : '';
    }

    if (ui.waveBadge) ui.waveBadge.classList.toggle('hidden', isPvp);
    if (ui.pvpScoreboard) ui.pvpScoreboard.classList.toggle('hidden', !isPvp);
    if (isPvp) {
      if (ui.pvpRedCount) ui.pvpRedCount.textContent = `${Math.max(0, game.pvp.aliveCount)} / ${game.pvp.redSize}`;
      if (ui.pvpBlueCount) ui.pvpBlueCount.textContent = String(game.kills);
      if (ui.pvpRedLabel) ui.pvpRedLabel.textContent = game.lang === 'zh' ? '存活' : 'ALIVE';
      if (ui.pvpBlueLabel) ui.pvpBlueLabel.textContent = game.lang === 'zh' ? '击杀' : 'KILLS';
      const mCfg = BATTLE_MAPS[game.pvp.selectedMap] || BATTLE_MAPS.east_sea;
      if (ui.pvpMapTag) ui.pvpMapTag.textContent = `${mCfg.icon} ${mCfg.name[game.lang]}`;
      ui.bossBarContainer.classList.add('hidden');
    } else {
      ui.waveLabel.textContent = game.endless ? L.waveEndlessFmt(game.wave) : L.waveFmt(game.wave, game.maxWaves);
      const remaining = game.enemies.length + game.spawnQueue.length;
      ui.enemyCountLabel.textContent = L.enemiesLeft(remaining);

      const boss = game.enemies.find((e) => e.type === 'boss');
      if (boss) {
        ui.bossBarContainer.classList.remove('hidden');
        ui.bossName.textContent = boss.nameObj ? boss.nameObj[game.lang] : L.bossName;
        ui.bossPhaseTag.textContent = boss.phase === 2 ? L.bossPhase2 : L.bossPhase1;
        ui.bossHpFill.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
      } else {
        ui.bossBarContainer.classList.add('hidden');
      }
    }

    ui.scoreValue.textContent = game.score.toLocaleString();
    if (game.combo >= 2) {
      ui.comboBox.classList.remove('hidden');
      ui.comboCount.textContent = `${game.combo}x`;
    } else {
      ui.comboBox.classList.add('hidden');
    }

    updateSkillCd(ui.cdSkill1, ui.cdSkill1Text, p.skill1Cd, p.skill1CooldownMax);
    updateSkillCd(ui.cdDash, ui.cdDashText, p.dashCd, p.dashCooldownMax);

    const synPct = Math.floor(game.synergy);
    ui.ultFill.style.height = `${synPct}%`;
    ui.ultPct.textContent = synPct >= 100 ? 'READY!' : `${synPct}%`;
    ui.slotUlt.classList.toggle('ready', synPct >= 100);

    // Sync Crosshair & Hint (shown in both Black Myth 3P Over-the-Shoulder & 1P, hidden when spectating!)
    const showReticle = !game.spectating && (window.Game3D || game.firstPerson);
    ui.fpCrosshair.classList.toggle('hidden', !showReticle);
    ui.fpCrosshair.classList.toggle('hit', game.hitMarkerTimer > 0);
    const locked = document.pointerLockElement === canvas;
    ui.fpHint.classList.toggle('hidden', !showReticle || locked);
    if (showReticle && !locked) {
      ui.fpHint.textContent = game.touch.enabled
        ? (game.lang === 'zh' ? '滑动右侧屏幕转动视角 · 👁️ 3P/1P' : 'Swipe screen to orbit camera · 👁️ 3P/1P')
        : (game.lang === 'zh' ? '点击画面锁定鼠标视角 · R 棍势重击 · 1 定身法 · 2 分身 · H 葫芦 · V 切换3P/1P' : 'Click to lock camera · R Heavy Smash · 1 Immobilize · 2 Clones · H Gourd · V 3P/1P');
    }

    // Sync Touch Cooldowns & Ult Glow
    ui.tcdSkill1.textContent = p.skill1Cd > 0.05 ? p.skill1Cd.toFixed(1) : '';
    ui.tcdDash.textContent = p.dashCd > 0.05 ? p.dashCd.toFixed(1) : '';
    ui.tpctUlt.textContent = synPct >= 100 ? 'GO!' : `${synPct}%`;
    ui.tbtnUlt.classList.toggle('ready', synPct >= 100);

    renderHudTeamList();
  }

  function updateSkillCd(overlayEl, textEl, cd, maxCd) {
    if (cd > 0.05) {
      overlayEl.style.height = `${clamp((cd / maxCd) * 100, 0, 100)}%`;
      textEl.textContent = cd.toFixed(1);
    } else {
      overlayEl.style.height = '0%';
      textEl.textContent = '';
    }
  }

  // ============================================================================
  // RENDERING
  // ============================================================================
  function render() {
    ctx.clearRect(0, 0, game.viewW, game.viewH);

    // ===== TRUE 3D WEBGL PBR RENDERER =====
    if (window.Game3D) {
      window.Game3D.syncAndRender(game);
      if (game.player) {
        drawProjected3DOverlays();
      }
      if (game.ultActive > 0 && game.player && game.mode === 'playing') {
        drawUltimateScreenFX();
      }
      if (game.waveBannerTimer > 0 && game.mode === 'playing') {
        drawWaveBanner();
      }
      return;
    }

    // Fallback 2D renderer
    ctx.save();

    const offsetX = Math.round(game.viewW / 2 - game.camX + game.shakeX);
    const offsetY = Math.round(game.viewH / 2 - game.camY + game.shakeY);
    ctx.translate(offsetX, offsetY);

    drawArena();
    drawAmbientMotes();

    if (game.player) {
      drawTrails();
      if (game.ultActive > 0) drawUltimateFloor();
      drawEnemyTelegraphs();

      const renderables = [
        { y: game.player.y, fn: () => drawHeroSprite(game.player, true) },
      ];
      if (game.ally) renderables.push({ y: game.ally.y, fn: () => drawHeroSprite(game.ally, false) });
      for (const bot of game.pvpBots) {
        if (bot && bot.hp > 0) renderables.push({ y: bot.y, fn: () => drawHeroSprite(bot, false) });
      }
      for (const tm of game.remotePlayers) {
        if (tm && tm.hp > 0) renderables.push({ y: tm.y, fn: () => drawHeroSprite(tm, false) });
      }
      for (const e of game.enemies) {
        renderables.push({ y: e.y, fn: () => drawEnemy(e) });
      }
      renderables.sort((a, b) => a.y - b.y);
      for (const item of renderables) item.fn();

      drawSlashes();
      drawPlayerProjectiles();
      drawEnemyProjectiles();
      if (game.ultActive > 0) drawUltimateForeground();
      else if (game.ultBolts.length > 0) drawWorldBolts();
      drawRingsFx();
      drawParticles();
      drawFloatingTexts();
      drawSpeechBubbles();
    }

    ctx.restore();

    if (game.ultActive > 0 && game.player && game.mode === 'playing') {
      drawUltimateScreenFX();
    }

    if (game.waveBannerTimer > 0 && game.mode === 'playing') {
      drawWaveBanner();
    }
  }

  function drawProjected3DOverlays() {
    const g3d = window.Game3D;

    // 1. Enemy Nameplates & HP Bars projected cleanly above their 3D heads!
    ctx.save();
    ctx.textAlign = 'center';
    for (const e of game.enemies) {
      if (e.hp <= 0 || e.type === 'boss') continue;
      const headH = e.type === 'elite' || e.type === 'heavy' ? 3.4 : 2.75;
      const pt = g3d.projectToScreen(e.x, e.y, headH, game.viewW, game.viewH);
      if (!pt) continue;

      const hasHpBar = e.hp < e.maxHp;
      if (hasHpBar) {
        const bw = Math.max(40, e.radius * 1.9);
        const bx = pt.x - bw / 2;
        const by = pt.y - 6;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = e.frostTimer > 0 ? '#69eaff' : '#ff5640';
        ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
      }

      if (e.nameObj) {
        const label = e.nameObj[game.lang];
        const isElite = e.type === 'elite' || e.type === 'heavy';
        ctx.font = `${isElite ? '800 12px' : '700 11px'} "PingFang SC", "Microsoft YaHei", sans-serif`;
        const ny = pt.y - (hasHpBar ? 11 : 4);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillText(label, pt.x + 1, ny + 1);
        ctx.fillStyle = isElite ? '#ffe38e' : e.accent;
        ctx.fillText(label, pt.x, ny);
      }
    }

    // 1b. AI Partner + Joined Human Teammate Nameplates & HP Bars in 3D!
    if (game.ally) {
      const apt = g3d.projectToScreen(game.ally.x, game.ally.y, 3.15, game.viewW, game.viewH);
      if (apt) {
        const aCfg = heroCfg(game.ally.heroId);
        const aiLbl = `🤖 ${aCfg.name[game.lang]} (AI)`;
        ctx.font = '800 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = 'rgba(0,0,0,0.82)';
        ctx.fillText(aiLbl, apt.x + 1, apt.y + 1);
        ctx.fillStyle = '#8ef4ff';
        ctx.fillText(aiLbl, apt.x, apt.y);
      }
    }
    const specId = (game.spectating && game.spectateTarget) ? game.spectateTarget.id : null;
    for (const tm of game.remotePlayers) {
      if (!tm || tm.hp <= 0) continue;
      if (specId && specId === tm.id && game.firstPerson) continue;
      const tpt = g3d.projectToScreen(tm.x, tm.y, 3.25, game.viewW, game.viewH);
      if (!tpt) continue;
      const bw = 54;
      const isPvp = game.gameMode === 'pvp';
      const isSpec = specId && specId === tm.id;
      const barCol = isSpec ? '#ffe066' : (isPvp ? '#ff7b38' : '#48f5a8');
      const txtCol = isSpec ? '#fff1a6' : (isPvp ? '#ffd2a8' : '#9effdc');
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(tpt.x - bw / 2, tpt.y - 6, bw, 5);
      ctx.fillStyle = barCol;
      ctx.fillRect(tpt.x - bw / 2, tpt.y - 6, bw * clamp(tm.hp / Math.max(1, tm.maxHp), 0, 1), 5);
      const tCfg = heroCfg(tm.heroId);
      const prefix = isSpec ? '👁️ ' : (isPvp ? '⚔️ ' : '');
      const tag = `${prefix}${tCfg.icon} ${tm.name || tCfg.name[game.lang]}`;
      ctx.font = '800 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillText(tag, tpt.x + 1, tpt.y - 11);
      ctx.fillStyle = txtCol;
      ctx.fillText(tag, tpt.x, tpt.y - 12);
    }
    // 1c. Free-For-All AI Legendary Warrior Nameplates & HP Bars!
    for (const bot of game.pvpBots) {
      if (!bot || bot.hp <= 0) continue;
      if (specId && specId === bot.id && game.firstPerson) continue;
      const bpt = g3d.projectToScreen(bot.x, bot.y, 3.15, game.viewW, game.viewH);
      if (!bpt) continue;
      const bw = 46;
      const isSpec = specId && specId === bot.id;
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(bpt.x - bw / 2, bpt.y - 6, bw, 4.5);
      ctx.fillStyle = isSpec ? '#ffe066' : '#ff563d';
      ctx.fillRect(bpt.x - bw / 2, bpt.y - 6, bw * clamp(bot.hp / Math.max(1, bot.maxHp), 0, 1), 4.5);
      const bCfg = heroCfg(bot.heroId);
      const lbl = `${isSpec ? '👁️ ' : ''}${bCfg.icon} ${bot.name || bCfg.name[game.lang]}`;
      ctx.font = '700 10.5px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillText(lbl, bpt.x + 1, bpt.y - 10);
      ctx.fillStyle = isSpec ? '#fff1a6' : '#ffb8a0';
      ctx.fillText(lbl, bpt.x, bpt.y - 11);
    }
    // 1d. Wukong / Legend Shadow Clone Archetype Tags!
    for (const cl of (game.clones || [])) {
      if (!cl || cl.life <= 0) continue;
      const cpt = g3d.projectToScreen(cl.x, cl.y, 3.05 + (cl.jumpZ || 0), game.viewW, game.viewH);
      if (!cpt) continue;
      const cLbl = cl.label ? cl.label[game.lang] : '✨ Clone';
      ctx.font = '800 10.5px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillText(cLbl, cpt.x + 1, cpt.y + 1);
      ctx.fillStyle = cl.color || '#ffe478';
      ctx.fillText(cLbl, cpt.x, cpt.y);
    }

    // 2. Floating 3D-Projected Damage & Combo Numbers!
    for (const tx of game.texts) {
      const a = clamp(tx.life / tx.maxLife, 0, 1);
      const riseH = 2.6 + (1 - a) * 2.4;
      const pt = g3d.projectToScreen(tx.x, tx.y, riseH, game.viewW, game.viewH);
      if (!pt) continue;
      ctx.globalAlpha = a;
      ctx.font = `${tx.bold ? '900' : '700'} ${tx.size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillText(tx.text, pt.x + 1.5, pt.y + 1.5);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, pt.x, pt.y);
    }

    // 3. Hero & AI Partner Speech Bubbles projected cleanly above their 3D heads!
    ctx.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    for (const b of game.bubbles) {
      const pt = g3d.projectToScreen(b.owner.x, b.owner.y, 3.6, game.viewW, game.viewH);
      if (!pt) continue;
      const a = clamp(b.life * 2, 0, 1);
      const pw = ctx.measureText(b.text).width + 22;
      const ph = 26;
      ctx.globalAlpha = a * 0.94;
      ctx.fillStyle = 'rgba(10, 16, 28, 0.9)';
      ctx.strokeStyle = b.borderColor;
      ctx.lineWidth = 1.6;
      roundRect(ctx, pt.x - pw / 2, pt.y - ph / 2, pw, ph, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9ee';
      ctx.fillText(b.text, pt.x, pt.y + 0.5);
    }
    ctx.restore();
  }

  function drawArena() {
    ctx.fillStyle = '#07101f';
    ctx.fillRect(-400, -400, WORLD.w + 800, WORLD.h + 800);

    ctx.save();
    ctx.strokeStyle = 'rgba(72, 178, 224, 0.16)';
    ctx.lineWidth = 2;
    for (let row = -120; row <= WORLD.h + 120; row += 70) {
      if (row > WORLD.pad - 20 && row < WORLD.h - WORLD.pad + 20) continue;
      ctx.beginPath();
      for (let x = -120; x <= WORLD.w + 120; x += 60) {
        const wy = row + Math.sin(x * 0.015 + game.time * 1.5 + row) * 8;
        if (x === -120) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    const pad = WORLD.pad - 26;
    const fw = WORLD.w - pad * 2;
    const fh = WORLD.h - pad * 2;

    const floorGrad = ctx.createRadialGradient(WORLD.w / 2, WORLD.h / 2, 60, WORLD.w / 2, WORLD.h / 2, WORLD.w * 0.62);
    floorGrad.addColorStop(0, '#1c2438');
    floorGrad.addColorStop(0.55, '#131a2b');
    floorGrad.addColorStop(1, '#0d1322');

    ctx.fillStyle = floorGrad;
    roundRect(ctx, pad, pad, fw, fh, 26);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.045)';
    ctx.lineWidth = 1;
    const tile = 80;
    for (let x = pad + tile; x < pad + fw; x += tile) {
      ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, pad + fh); ctx.stroke();
    }
    for (let y = pad + tile; y < pad + fh; y += tile) {
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(pad + fw, y); ctx.stroke();
    }
    ctx.restore();

    const cx = WORLD.w / 2;
    const cy = WORLD.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 206, 130, 0.13)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, -118);
      ctx.quadraticCurveTo(28, -145, 0, -170);
      ctx.quadraticCurveTo(-28, -145, 0, -118);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 200, 120, 0.32)';
    ctx.lineWidth = 4;
    roundRect(ctx, pad, pad, fw, fh, 26);
    ctx.stroke();

    const corners = [
      { x: pad + 26, y: pad + 26, fire: true },
      { x: pad + fw - 26, y: pad + 26, fire: false },
      { x: pad + 26, y: pad + fh - 26, fire: false },
      { x: pad + fw - 26, y: pad + fh - 26, fire: true },
    ];
    for (const c of corners) {
      const pulse = 0.85 + Math.sin(game.time * 5 + c.x) * 0.15;
      const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 68 * pulse);
      g.addColorStop(0, c.fire ? 'rgba(255, 110, 42, 0.45)' : 'rgba(72, 224, 255, 0.42)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c.x, c.y, 68 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#252c3f';
      ctx.strokeStyle = c.fire ? '#ffaa5c' : '#85eeff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function drawAmbientMotes() {
    for (const m of game.ambientMotes) {
      const alpha = 0.25 + Math.sin(m.phase) * 0.18;
      ctx.fillStyle = m.kind === 'fire' ? `rgba(255, 130, 62, ${alpha})` : `rgba(110, 232, 255, ${alpha})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawTrails() {
    for (const f of game.trails) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      const grad = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.radius);
      grad.addColorStop(0, f.accent);
      grad.addColorStop(0.55, f.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = a * 0.65;
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ============================================================================
  // 6 COMPLETELY UNIQUE HERO ULTIMATE VISUALS
  // ============================================================================
  function getUltFade() {
    const prog = game.ultActive / game.ultMaxDur;
    return clamp(Math.min(1, prog * 3.5) * Math.min(1, game.ultElapsed * 6 + 0.15), 0, 1);
  }

  function drawUltimateFloor() {
    const cx = game.ultCenterX;
    const cy = game.ultCenterY;
    const p = game.player;
    const style = p.ultStyle;
    const alpha = getUltFade();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;

    if (style === 'taiji') {
      // ===== NEZHA: TRUE YIN-YANG TAIJI + CRIMSON LOTUS FLOOR SEAL =====
      const R = 330;
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, R);
      g.addColorStop(0, 'rgba(255, 224, 140, 0.35)');
      g.addColorStop(0.55, 'rgba(255, 76, 32, 0.22)');
      g.addColorStop(0.85, 'rgba(54, 214, 255, 0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

      ctx.rotate(game.time * 1.9);
      // True S-curve Yin-Yang inside radius 145
      const yr = 145;
      ctx.fillStyle = 'rgba(255, 78, 34, 0.42)';
      ctx.beginPath(); ctx.arc(0, 0, yr, -Math.PI / 2, Math.PI / 2); ctx.fill();
      ctx.fillStyle = 'rgba(58, 220, 255, 0.42)';
      ctx.beginPath(); ctx.arc(0, 0, yr, Math.PI / 2, (Math.PI * 3) / 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 78, 34, 0.6)';
      ctx.beginPath(); ctx.arc(0, -yr / 2, yr / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(58, 220, 255, 0.6)';
      ctx.beginPath(); ctx.arc(0, yr / 2, yr / 2, 0, Math.PI * 2); ctx.fill();
      // Yin-Yang opposite eyes
      ctx.fillStyle = '#a8f6ff'; ctx.beginPath(); ctx.arc(0, -yr / 2, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, yr / 2, 18, 0, Math.PI * 2); ctx.fill();

      // 8 Blazing Crimson Lotus Petals blooming outward
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 82, 36, 0.24)' : 'rgba(72, 222, 255, 0.22)';
        ctx.strokeStyle = i % 2 === 0 ? '#ff914d' : '#7ef2ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -yr);
        ctx.quadraticCurveTo(64, -245, 0, -R);
        ctx.quadraticCurveTo(-64, -245, 0, -yr);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (style === 'frost') {
      // ===== AO BING: GIANT HEXAGONAL ICE CRYSTAL SNOWFLAKE DOMAIN =====
      const R = 355;
      const g = ctx.createRadialGradient(0, 0, 15, 0, 0, R);
      g.addColorStop(0, 'rgba(220, 252, 255, 0.42)');
      g.addColorStop(0.55, 'rgba(42, 198, 255, 0.24)');
      g.addColorStop(1, 'rgba(10, 60, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

      ctx.rotate(-game.time * 0.75);
      // 6-fold Crystal Snowflake Geometry
      ctx.strokeStyle = 'rgba(175, 248, 255, 0.75)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -R + 15); ctx.stroke();
        ctx.lineWidth = 2.6;
        for (const distB of [110, 195, 275]) {
          ctx.beginPath();
          ctx.moveTo(0, -distB); ctx.lineTo(-42, -distB - 36);
          ctx.moveTo(0, -distB); ctx.lineTo(42, -distB - 36);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Hexagonal crystal rings
      for (const hr of [120, 235, 340]) {
        ctx.strokeStyle = 'rgba(130, 238, 255, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = (i * Math.PI) / 3;
          const x = Math.cos(a) * hr;
          const y = Math.sin(a) * hr;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (style === 'celestial_beam') {
      // ===== YANG JIAN: THIRD EYE CELESTIAL MANDALA ON FLOOR =====
      const R = 215;
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, R);
      g.addColorStop(0, 'rgba(255, 232, 130, 0.52)');
      g.addColorStop(0.65, 'rgba(60, 190, 255, 0.34)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(255, 224, 120, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 165, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'excalibur') {
      // ===== KING ARTHUR: EXCALIBUR HOLY GROUND FISSURES =====
      ctx.rotate(game.ultAngle);
      if (game.ultElapsed < 0.34) {
        const chargeR = 110 * (1 - game.ultElapsed / 0.34) + 35;
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, chargeR, 0, Math.PI * 2); ctx.stroke();
      } else {
        const blastProg = clamp((game.ultElapsed - 0.34) * 3.2, 0, 1);
        const reach = 640 * blastProg;
        ctx.strokeStyle = 'rgba(255, 228, 120, 0.85)';
        ctx.lineWidth = 3.5;
        for (let i = -3; i <= 3; i++) {
          const rayA = i * 0.22;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          let rx = 0, ry = 0;
          for (let s = 1; s <= 7; s++) {
            const d = (reach / 7) * s;
            const jitter = Math.sin(s * 5 + i * 3) * 18;
            rx = Math.cos(rayA) * d - Math.sin(rayA) * jitter;
            ry = Math.sin(rayA) * d + Math.cos(rayA) * jitter;
            ctx.lineTo(rx, ry);
          }
          ctx.stroke();
        }
      }
    } else if (style === 'sage') {
      // ===== SUN WUKONG: GOLDEN THUNDERCLOUD & GREAT SAGE SEAL =====
      const R = 295;
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, R);
      g.addColorStop(0, 'rgba(255, 232, 115, 0.36)');
      g.addColorStop(0.65, 'rgba(255, 138, 24, 0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

      ctx.rotate(game.time * 2.5);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        ctx.fillStyle = 'rgba(255, 224, 120, 0.28)';
        ctx.beginPath(); ctx.arc(Math.cos(a) * 265, Math.sin(a) * 265, 36, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'blossom_storm') {
      // ===== HUA MULAN: BLOSSOM PETAL VORTEX =====
      const R = 285;
      const g = ctx.createRadialGradient(0, 0, 15, 0, 0, R);
      g.addColorStop(0, 'rgba(255, 145, 195, 0.45)');
      g.addColorStop(0.6, 'rgba(255, 107, 168, 0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(-game.time * 1.8);
      ctx.strokeStyle = 'rgba(255, 195, 225, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 5; t += 0.2) {
        const sr = t * 14;
        const sx = Math.cos(t) * sr;
        const sy = Math.sin(t) * sr;
        if (t === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else if (style === 'ragnarok' || style === 'olympus') {
      // ===== THOR / ZEUS: THUNDERSTORM & OLYMPIAN RING =====
      const R = 360;
      const g = ctx.createRadialGradient(0, 0, 15, 0, 0, R);
      g.addColorStop(0, style === 'olympus' ? 'rgba(255, 232, 115, 0.42)' : 'rgba(90, 215, 255, 0.42)');
      g.addColorStop(0.65, style === 'olympus' ? 'rgba(110, 228, 255, 0.2)' : 'rgba(30, 110, 220, 0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = style === 'olympus' ? '#ffe566' : '#6ce8ff';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, R - 18, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  function drawUltimateForeground() {
    const cx = game.ultCenterX;
    const cy = game.ultCenterY;
    const p = game.player;
    const style = p.ultStyle;
    const alpha = getUltFade();

    ctx.save();
    ctx.globalAlpha = alpha;

    if (style === 'taiji') {
      // ===== NEZHA: TWIN ORBITING FLAME & FROST HUNTIANLING SPIRALS =====
      ctx.translate(cx, cy);
      for (let strand = 0; strand < 2; strand++) {
        ctx.strokeStyle = strand === 0 ? '#ff622e' : '#5eeeff';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const ang = game.time * 5.2 + strand * Math.PI + i * 0.22;
          const rad = 70 + i * 11;
          const rx = Math.cos(ang) * rad;
          const ry = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        }
        ctx.stroke();
      }
    } else if (style === 'frost') {
      // ===== AO BING: TWIN SWIRLING AZURE CHINESE WATER-DRAGONS + ICE SPIRES! =====
      // Rising Ice Crystal Spires
      for (const sp of game.ultBolts) {
        if (sp.kind !== 'spire') continue;
        const sa = clamp(sp.life / sp.maxLife, 0, 1);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = alpha * sa;
        ctx.fillStyle = 'rgba(130, 245, 255, 0.82)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(0, -sp.h); ctx.lineTo(14, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // 2 Coiling Azure Chinese Dragons orbiting Ao Bing!
      ctx.translate(cx, cy);
      for (let dIdx = 0; dIdx < 2; dIdx++) {
        const baseA = game.time * 3.4 + dIdx * Math.PI;
        const segCount = 18;
        for (let s = segCount - 1; s >= 0; s--) {
          const a = baseA - s * 0.16;
          const r = 175 + Math.sin(game.time * 6 + s * 0.6) * 28;
          const sx = Math.cos(a) * r;
          const sy = Math.sin(a) * r;
          const segR = s === 0 ? 18 : lerp(15, 5, s / segCount);

          ctx.fillStyle = s % 2 === 0 ? '#5ceeff' : '#1fa0e6';
          ctx.strokeStyle = '#e8fdff';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(sx, sy, segR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Dragon Head with Horns & Glowing Eyes on Segment 0!
          if (s === 0) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(a + Math.PI / 2);
            ctx.strokeStyle = '#d4fbff'; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-8, -10); ctx.lineTo(-18, -26);
            ctx.moveTo(8, -10); ctx.lineTo(18, -26);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(-6, -4, 3, 0, Math.PI * 2); ctx.arc(6, -4, 3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
      }
    } else if (style === 'celestial_beam') {
      // ===== YANG JIAN: THIRD EYE CELESTIAL BEAM! =====
      ctx.translate(cx, cy);
      ctx.rotate(game.ultAngle);

      if (game.ultElapsed < 0.45) {
        const pulse = 1 + Math.sin(game.time * 24) * 0.15;
        const eg = ctx.createRadialGradient(55, 0, 4, 55, 0, 62 * pulse);
        eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.45, '#ffe27a'); eg.addColorStop(1, 'rgba(70,200,255,0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(55, 0, 62 * pulse, 0, Math.PI * 2); ctx.fill();
      } else {
        const pulse = 1 + Math.sin(game.time * 28) * 0.1;
        const beamLen = 840;
        const beamH = 150 * pulse;
        const bGrad = ctx.createLinearGradient(0, -beamH / 2, 0, beamH / 2);
        bGrad.addColorStop(0, 'rgba(60, 195, 255, 0)');
        bGrad.addColorStop(0.24, 'rgba(255, 224, 102, 0.85)');
        bGrad.addColorStop(0.5, '#ffffff');
        bGrad.addColorStop(0.76, 'rgba(70, 210, 255, 0.85)');
        bGrad.addColorStop(1, 'rgba(60, 195, 255, 0)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(45, -beamH / 2, beamLen, beamH);

        const sg = ctx.createRadialGradient(55, 0, 12, 55, 0, 102 * pulse);
        sg.addColorStop(0, '#ffffff');
        sg.addColorStop(0.4, '#ffe57a');
        sg.addColorStop(0.75, '#46c8ff');
        sg.addColorStop(1, 'rgba(40, 160, 255, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(55, 0, 102 * pulse, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'excalibur') {
      // ===== KING ARTHUR: EXCALIBUR GOLDEN SWORD-LIGHT CONE! =====
      ctx.translate(cx, cy);
      ctx.rotate(game.ultAngle);
      if (game.ultElapsed < 0.34) {
        const wg = ctx.createRadialGradient(26, 0, 4, 26, 0, 62);
        wg.addColorStop(0, '#ffffff');
        wg.addColorStop(0.45, '#ffd242');
        wg.addColorStop(1, 'rgba(255, 200, 40, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(26, 0, 62, 0, Math.PI * 2); ctx.fill();
      } else {
        const blastT = clamp((game.ultElapsed - 0.34) / (game.ultMaxDur - 0.34), 0, 1);
        const coneGrad = ctx.createRadialGradient(0, 0, 30, 0, 0, 700);
        coneGrad.addColorStop(0, 'rgba(255, 255, 240, 0.88)');
        coneGrad.addColorStop(0.4, 'rgba(255, 215, 72, 0.56)');
        coneGrad.addColorStop(0.8, 'rgba(255, 170, 30, 0.28)');
        coneGrad.addColorStop(1, 'rgba(255, 160, 20, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 700, -0.82, 0.82);
        ctx.closePath();
        ctx.fill();

        for (let ring = 0; ring < 4; ring++) {
          const rDist = ((blastT * 2.4 + ring * 0.25) % 1) * 680 + 50;
          ctx.strokeStyle = ring % 2 === 0 ? '#fffbe0' : '#ffd242';
          ctx.lineWidth = 12 * (1 - rDist / 760) + 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, rDist, -0.78, 0.78);
          ctx.stroke();
        }
      }
    } else if (style === 'sage') {
      // ===== SUN WUKONG: GIANT 440px SPINNING GOLDEN CUDGEL + SKY LIGHTNING! =====
      for (const b of game.ultBolts) {
        if (b.kind !== 'lightning') continue;
        const ba = clamp(b.life / b.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha * ba;
        ctx.strokeStyle = '#fff59d';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(b.x + rand(-25, 25), b.y - 360);
        for (let step = 1; step <= 6; step++) {
          ctx.lineTo(b.x + rand(-24, 24), b.y - 360 + step * 60);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.translate(cx, cy);
      for (let c = 0; c < 3; c++) {
        const ca = game.time * 4.2 + (c * Math.PI * 2) / 3;
        ctx.fillStyle = 'rgba(255, 212, 66, 0.45)';
        ctx.beginPath(); ctx.arc(Math.cos(ca) * 105, Math.sin(ca) * 105, 16, 0, Math.PI * 2); ctx.fill();
      }

      const staffSpin = game.time * 16;
      ctx.strokeStyle = 'rgba(255, 216, 72, 0.42)';
      ctx.lineWidth = 28;
      ctx.beginPath(); ctx.arc(0, 0, 210, staffSpin - 1.4, staffSpin); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 210, staffSpin + Math.PI - 1.4, staffSpin + Math.PI); ctx.stroke();

      ctx.rotate(staffSpin);
      ctx.strokeStyle = '#d92218';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-215, 0); ctx.lineTo(215, 0); ctx.stroke();
      ctx.strokeStyle = '#ffe45e';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-225, 0); ctx.lineTo(-155, 0);
      ctx.moveTo(155, 0); ctx.lineTo(225, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(220, 0); ctx.stroke();
    } else if (style === 'blossom_storm') {
      // ===== HUA MULAN: 3 ORBITING BLOSSOM SWORD-WHEELS! =====
      ctx.translate(cx, cy);
      const orbitR = 195 + Math.sin(game.ultElapsed * 4) * 55;
      for (let k = 0; k < 3; k++) {
        const sa = game.time * 4.4 + (k * Math.PI * 2) / 3;
        const sx = Math.cos(sa) * orbitR;
        const sy = Math.sin(sa) * orbitR;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(game.time * 20);
        ctx.fillStyle = 'rgba(255, 140, 195, 0.85)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        for (let b = 0; b < 5; b++) {
          ctx.save();
          ctx.rotate((b * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.quadraticCurveTo(32, -24, 72, -4);
          ctx.quadraticCurveTo(28, 14, 0, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawWorldBolts() {
    for (const b of game.ultBolts) {
      const ba = clamp(b.life / b.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = ba;
      if (b.kind === 'spire') {
        ctx.translate(b.x, b.y);
        ctx.fillStyle = 'rgba(130, 245, 255, 0.85)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(0, -b.h); ctx.lineTo(14, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (b.kind === 'lightning') {
        ctx.strokeStyle = '#fff59d';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(b.x + rand(-22, 22), b.y - 340);
        for (let step = 1; step <= 6; step++) {
          ctx.lineTo(b.x + rand(-22, 22), b.y - 340 + step * 57);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawUltimateScreenFX() {
    const p = game.player;
    const style = p.ultStyle;
    const alpha = getUltFade();

    ctx.save();
    if (style === 'celestial_beam') {
      // Yang Jian: Heavenly Third Eye Celestial Vignette!
      const vg = ctx.createRadialGradient(
        game.viewW / 2, game.viewH / 2, game.viewH * 0.25,
        game.viewW / 2, game.viewH / 2, game.viewW * 0.72
      );
      vg.addColorStop(0, 'rgba(20, 45, 90, 0)');
      vg.addColorStop(1, `rgba(18, 52, 110, ${alpha * 0.52})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, game.viewW, game.viewH);

      ctx.fillStyle = `rgba(255, 240, 175, ${alpha * 0.72})`;
      for (let i = 0; i < 20; i++) {
        const sx = ((i * 197 + 53) % 100) / 100 * game.viewW;
        const sy = ((i * 311 + 29) % 100) / 100 * game.viewH;
        if (Math.abs(sx - game.viewW / 2) < game.viewW * 0.3 && Math.abs(sy - game.viewH / 2) < game.viewH * 0.3) continue;
        ctx.beginPath(); ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'excalibur' && game.ultElapsed >= 0.34) {
      // King Arthur: Radiant Golden Excalibur Radial Rays across the screen!
      const cx = game.viewW / 2;
      const cy = game.viewH / 2;
      const maxR = Math.hypot(cx, cy);
      ctx.strokeStyle = `rgba(255, 232, 128, ${alpha * 0.45})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + Math.sin(game.time * 18 + i) * 0.02;
        const inner = maxR * (0.48 + (i % 3) * 0.08);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.stroke();
      }
    } else if (style === 'ragnarok' || style === 'olympus') {
      // Thor / Zeus: Electric Storm Edge Flash!
      const vg = ctx.createRadialGradient(
        game.viewW / 2, game.viewH / 2, game.viewH * 0.3,
        game.viewW / 2, game.viewH / 2, game.viewW * 0.75
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, style === 'olympus' ? `rgba(255, 210, 60, ${alpha * 0.34})` : `rgba(38, 165, 255, ${alpha * 0.4})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, game.viewW, game.viewH);
    }

    // Stylized Hero Ultimate Title Flash Banner!
    const pCfg = heroCfg(p.heroId);
    const ultName = pCfg.skills.ult[game.lang];
    const bannerA = clamp(Math.min(1, game.ultElapsed * 5) * Math.min(1, game.ultActive * 2), 0, 1);
    ctx.globalAlpha = bannerA;
    const by = game.viewH * 0.16;
    ctx.font = '900 32px "KaiTi", "STKaiti", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${pCfg.ultSymbol} ${ultName} ${pCfg.ultSymbol}`, game.viewW / 2, by);
    ctx.restore();
  }

  function drawRibbon(pts, color, trimColor, width) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = Math.max(1.2, width * 0.25);
    ctx.stroke();
    ctx.restore();
  }

  // ============================================================================
  // CUSTOM SPRITE RENDERER FOR ALL 8 LEGENDARY HEROES (2D FALLBACK)
  // ============================================================================
  function drawHeroSprite(ent, isPlayer) {
    const id = ent.heroId;
    const bob = Math.sin(ent.bobPhase) * 2.3;
    const blink = isPlayer && ent.iFrames > 0 && Math.floor(game.time * 22) % 2 === 0;

    // Hero-specific trailing ribbon / cape
    if (id === 'nezha') {
      drawRibbon(ent.ribbonA, 'rgba(230, 34, 28, 0.88)', 'rgba(255, 214, 102, 0.7)', 6.5);
      drawRibbon(ent.ribbonB, 'rgba(210, 26, 22, 0.78)', 'rgba(255, 214, 102, 0.55)', 5);
    } else if (id === 'aobing') {
      drawRibbon(ent.ribbonA, 'rgba(92, 226, 255, 0.75)', 'rgba(235, 253, 255, 0.88)', 6);
    } else if (id === 'thor') {
      drawRibbon(ent.ribbonA, 'rgba(205, 32, 32, 0.88)', 'rgba(255, 214, 102, 0.55)', 11);
    } else if (id === 'arthur') {
      drawRibbon(ent.ribbonA, 'rgba(36, 78, 178, 0.88)', 'rgba(255, 218, 86, 0.8)', 11);
    } else if (id === 'wukong') {
      drawRibbon(ent.ribbonA, 'rgba(255, 168, 36, 0.85)', 'rgba(255, 240, 140, 0.8)', 6);
    } else if (id === 'mulan') {
      drawRibbon(ent.ribbonA, 'rgba(255, 107, 168, 0.82)', 'rgba(255, 226, 238, 0.75)', 5.5);
    } else if (id === 'yangjian') {
      drawRibbon(ent.ribbonA, 'rgba(70, 200, 255, 0.72)', 'rgba(255, 226, 122, 0.85)', 6);
    } else if (id === 'zeus') {
      drawRibbon(ent.ribbonA, 'rgba(245, 248, 255, 0.88)', 'rgba(255, 223, 77, 0.85)', 10);
    }

    ctx.save();
    ctx.translate(ent.x, ent.y);
    if (blink) ctx.globalAlpha = 0.55;

    // Ground Shadow / Aura Ring
    ctx.fillStyle = isPlayer ? 'rgba(0, 0, 0, 0.44)' : 'rgba(64, 212, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 19, 21, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle Ally Marker Ring so you always know who is AI ally vs you
    if (!isPlayer) {
      ctx.strokeStyle = ent.color;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 19, 25, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Foot gear (Nezha Wind-Fire Wheels / Wukong Somersault Cloud / Zeus Thunder Aura)
    if (id === 'nezha') {
      for (const side of [-11, 11]) {
        ctx.save();
        ctx.translate(side, 16);
        ctx.rotate(ent.wheelRot);
        const wg = ctx.createRadialGradient(0, 0, 2, 0, 0, 13);
        wg.addColorStop(0, '#fff29c');
        wg.addColorStop(0.55, '#ff6822');
        wg.addColorStop(1, 'rgba(255, 60, 10, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd666'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    } else if (id === 'wukong') {
      ctx.fillStyle = 'rgba(255, 228, 128, 0.55)';
      ctx.beginPath();
      ctx.arc(-10, 17, 9, 0, Math.PI * 2);
      ctx.arc(0, 16, 11, 0, Math.PI * 2);
      ctx.arc(10, 17, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'zeus' || id === 'yangjian') {
      ctx.strokeStyle = id === 'zeus' ? 'rgba(255, 226, 92, 0.5)' : 'rgba(100, 224, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, 26 + Math.sin(game.time * 6) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, bob);

    // ===== HERO BODY & HEAD BY CHARACTER =====
    if (id === 'nezha') {
      ctx.fillStyle = '#c81d1d'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8;
      roundRect(ctx, -12, -4, 24, 20, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5e3a';
      ctx.beginPath(); ctx.moveTo(-11, -3); ctx.lineTo(0, 5); ctx.lineTo(11, -3); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#ffe2c6'; ctx.beginPath(); ctx.arc(0, -14, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18141c'; ctx.beginPath(); ctx.arc(0, -16, 12.5, Math.PI, Math.PI * 2); ctx.fill();
      for (const sx of [-11, 11]) {
        ctx.fillStyle = '#18141c'; ctx.beginPath(); ctx.arc(sx, -24, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ff362e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(sx, -22, 5.2, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      ctx.fillStyle = '#ff2a1f';
      ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(2.4, -17); ctx.lineTo(0, -15); ctx.lineTo(-2.4, -17); ctx.closePath(); ctx.fill();
      drawEyes(ent.angle, '#1d1014');
      drawWeaponSpear(ent);
    } else if (id === 'aobing') {
      const rg = ctx.createLinearGradient(0, -6, 0, 20);
      rg.addColorStop(0, '#eafcff'); rg.addColorStop(0.55, '#59d2f5'); rg.addColorStop(1, '#1a68ad');
      ctx.fillStyle = rg; ctx.strokeStyle = '#aef6ff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(11, -5); ctx.lineTo(15, 17); ctx.lineTo(-15, 17); ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#f5f0eb'; ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8f0ff'; ctx.beginPath(); ctx.arc(0, -16, 12.2, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
      ctx.strokeStyle = '#3ed9ff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -24); ctx.quadraticCurveTo(-13, -33, -8, -37);
      ctx.moveTo(6, -24); ctx.quadraticCurveTo(13, -33, 8, -37);
      ctx.stroke();
      ctx.fillStyle = '#2cd4ff'; ctx.beginPath(); ctx.arc(0, -18, 2.5, 0, Math.PI * 2); ctx.fill();
      drawEyes(ent.angle, '#14446e');
      drawWeaponHammer(ent);
    } else if (id === 'yangjian') {
      // Celestial Silver-Gold General Armor + Glowing Third Eye
      ctx.fillStyle = '#d4deec'; ctx.strokeStyle = '#ffd859'; ctx.lineWidth = 1.8;
      roundRect(ctx, -12, -5, 24, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe2c6'; ctx.beginPath(); ctx.arc(0, -15, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181a24'; ctx.beginPath(); ctx.arc(0, -17, 12, Math.PI, Math.PI * 2); ctx.fill();
      // Glowing Third Eye on Forehead
      ctx.fillStyle = '#ffe566'; ctx.beginPath(); ctx.ellipse(0, -19, 3.8, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      drawEyes(ent.angle, '#182436');
      drawWeaponSpear(ent);
    } else if (id === 'mulan') {
      // Crimson-Gold Warrior Tunic + High Ponytail
      ctx.fillStyle = '#c4244d'; ctx.strokeStyle = '#ffd8e8'; ctx.lineWidth = 1.8;
      roundRect(ctx, -12, -4, 24, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe2c6'; ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18141c'; ctx.beginPath(); ctx.arc(0, -16, 12, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6ba8'; ctx.beginPath(); ctx.arc(0, -25, 4.5, 0, Math.PI * 2); ctx.fill();
      drawEyes(ent.angle, '#1c1218');
      drawWeaponSword(ent, '#ff8fc0');
    } else if (id === 'thor') {
      // Asgardian Iron Plate + Winged Helmet + Beard + Mjölnir
      ctx.fillStyle = '#384b68'; ctx.strokeStyle = '#b4d6ff'; ctx.lineWidth = 1.8;
      roundRect(ctx, -13, -4, 26, 21, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe0c4'; ctx.beginPath(); ctx.arc(0, -15, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c88228'; ctx.beginPath(); ctx.arc(0, -10, 8.5, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#aebcd1'; ctx.beginPath(); ctx.arc(0, -17, 12.2, Math.PI, Math.PI * 2); ctx.fill();
      drawEyes(ent.angle, '#5eeeff');
      drawWeaponHammer(ent);
    } else if (id === 'arthur') {
      // Royal Blue & Gold Plate Armor + Crown + Excalibur
      ctx.fillStyle = '#244eb2'; ctx.strokeStyle = '#ffd242'; ctx.lineWidth = 2;
      roundRect(ctx, -13, -4, 26, 21, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe2c6'; ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd242'; ctx.fillRect(-10, -26, 20, 6);
      drawEyes(ent.angle, '#1c3468');
      drawWeaponSword(ent, '#ffe57f');
    } else if (id === 'zeus') {
      // White-Gold Olympian Toga + White Beard + Laurel Crown + Thunderbolt
      ctx.fillStyle = '#f2f5fc'; ctx.strokeStyle = '#ffdf4d'; ctx.lineWidth = 2;
      roundRect(ctx, -13, -4, 26, 21, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe0c4'; ctx.beginPath(); ctx.arc(0, -15, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.arc(0, -10, 9.5, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = '#ffd242'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, -20, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      drawEyes(ent.angle, '#7ce8ff');
      drawWeaponBolt(ent);
    } else if (id === 'wukong') {
      // Golden-Red Monkey King Armor
      ctx.fillStyle = '#d9361c'; ctx.strokeStyle = '#ffd859'; ctx.lineWidth = 2;
      roundRect(ctx, -12, -4, 24, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffbb29'; ctx.fillRect(-9, 1, 18, 6);
      // Monkey face & brown fur
      ctx.fillStyle = '#8c4c20'; ctx.beginPath(); ctx.arc(0, -15, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffdfc0'; ctx.beginPath(); ctx.ellipse(0, -13, 9, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      // Golden Headband Circlet (紧箍)
      ctx.strokeStyle = '#ffe052'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -19, 11.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      drawEyes(ent.angle, '#ffae00');
      drawWeaponStaff(ent);
    }

    // Protective Shield Bubble on Player
    if (isPlayer && ent.shield > 0) {
      const pulse = 1 + Math.sin(game.time * 8) * 0.05;
      ctx.strokeStyle = 'rgba(110, 242, 255, 0.85)';
      ctx.fillStyle = 'rgba(72, 218, 255, 0.14)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, -2, 31 * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function drawEyes(angle, color) {
    const ex = Math.cos(angle) * 3.2;
    const ey = Math.sin(angle) * 1.4;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(-4 + ex * 0.6, -12.5 + ey * 0.5, 2, 0, Math.PI * 2);
    ctx.arc(4 + ex * 0.6, -12.5 + ey * 0.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWeaponSpear(ent) {
    ctx.save();
    const sw = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.22) * Math.PI) * 1.35 * (ent.swingDir || 1) : 0;
    ctx.rotate(ent.angle + sw);
    ctx.strokeStyle = '#e0a952'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(32, 4); ctx.stroke();
    ctx.strokeStyle = '#ff2b2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(26, 4); ctx.lineTo(20, 10); ctx.stroke();
    ctx.fillStyle = '#fff0a8'; ctx.strokeStyle = '#ff5422'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(46, 4); ctx.lineTo(30, -1.5); ctx.lineTo(33, 4); ctx.lineTo(30, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawWeaponHammer(ent) {
    ctx.save();
    const sw = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.25) * Math.PI) * 1.4 * (ent.swingDir || 1) : 0;
    ctx.rotate(ent.angle + sw);
    ctx.strokeStyle = '#b4f4ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(24, 5); ctx.stroke();
    const hg = ctx.createRadialGradient(28, 5, 2, 28, 5, 11);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.5, '#6ceeff'); hg.addColorStop(1, '#1a8cd8');
    ctx.fillStyle = hg; ctx.strokeStyle = '#d6fbff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(28, 5, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawWeaponSword(ent, bladeColor) {
    ctx.save();
    const sw = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.22) * Math.PI) * 1.4 * (ent.swingDir || 1) : 0;
    ctx.rotate(ent.angle + sw);
    ctx.strokeStyle = '#d4a030'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(6, 5); ctx.lineTo(16, 5); ctx.moveTo(14, -2); ctx.lineTo(14, 12); ctx.stroke();
    ctx.strokeStyle = bladeColor || '#ffe57f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 5); ctx.lineTo(44, 5); ctx.stroke();
    ctx.restore();
  }

  function drawWeaponBolt(ent) {
    ctx.save();
    const thrust = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.22) * Math.PI) * 14 : 0;
    ctx.rotate(ent.angle);
    ctx.strokeStyle = '#ffe54d'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(10 + thrust, 5); ctx.lineTo(22 + thrust, 0); ctx.lineTo(26 + thrust, 8); ctx.lineTo(40 + thrust, 3);
    ctx.stroke();
    ctx.restore();
  }

  function drawWeaponStaff(ent) {
    ctx.save();
    const sw = ent.swingAnim > 0 ? Math.sin((ent.swingAnim / 0.22) * Math.PI) * 1.5 * (ent.swingDir || 1) : 0;
    ctx.rotate(ent.angle + sw);
    // Ruyi Jingu Bang (Red shaft with Gold ends!)
    ctx.strokeStyle = '#d9261c'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-24, 5); ctx.lineTo(42, 5); ctx.stroke();
    ctx.strokeStyle = '#ffe052'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-26, 5); ctx.lineTo(-16, 5); ctx.moveTo(34, 5); ctx.lineTo(46, 5); ctx.stroke();
    ctx.restore();
  }

  // ==================== ENEMIES & FX RENDERING ====================
  function drawEnemyTelegraphs() {
    for (const e of game.enemies) {
      if (e.windup <= 0 || !e.windupAction) continue;
      const prog = 1 - e.windup / e.windupMax;
      ctx.save();
      ctx.translate(e.windupX, e.windupY);
      ctx.fillStyle = 'rgba(255, 50, 86, 0.14)';
      ctx.beginPath(); ctx.arc(0, 0, e.windupRadius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 62, 92, 0.26)';
      ctx.beginPath(); ctx.arc(0, 0, e.windupRadius * prog, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 92, 118, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(0, 0, e.windupRadius, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemy(e) {
    const bob = Math.sin(e.animPhase) * 2.2;
    const faceAng = game.player ? Math.atan2(game.player.y - e.y, game.player.x - e.x) : 0;
    const facingLeft = Math.cos(faceAng) < 0 ? -1 : 1;

    ctx.save();
    ctx.translate(e.x, e.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.9, e.radius * 0.95, e.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Elemental Status Auras
    if (e.frostTimer > 0) {
      ctx.fillStyle = 'rgba(84, 232, 255, 0.24)'; ctx.strokeStyle = '#7ef4ff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, e.radius + 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (e.burnTimer > 0) {
      ctx.strokeStyle = '#ff732e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, e.radius + 5 + Math.sin(game.time * 16) * 2, 0, Math.PI * 2); ctx.stroke();
    }
    if (e.markTimer > 0) {
      ctx.strokeStyle = '#d69eff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.translate(0, bob);
    const hit = e.hitFlash > 0;
    const fill = hit ? '#ffffff' : e.color;
    const stroke = e.frostTimer > 0 ? '#a8f6ff' : e.accent;
    const v = e.visual || 'yaksha';
    let topOffset = e.radius + 14;

    if (v === 'yaksha') {
      // ===== WAVE 1: SEA YAKSHA (巡海夜叉 — Finned Sea-Demon + Silver Trident!) =====
      // Muscular Teal Body + Red Waist Sash
      ctx.fillStyle = hit ? '#ffffff' : '#1b7a62';
      ctx.strokeStyle = stroke; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -2, 22, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d93829'; ctx.fillRect(-11, 7, 22, 4);
      // Pointed Fish-Fin Ears
      ctx.fillStyle = '#38d9a9';
      ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-20, -19); ctx.lineTo(-15, -7); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(20, -19); ctx.lineTo(15, -7); ctx.closePath(); ctx.fill();
      // Demon Head + Mohawk Fin + Fangs
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, -11, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5c4d';
      ctx.beginPath(); ctx.moveTo(-3, -21); ctx.lineTo(0, -29); ctx.lineTo(3, -21); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(-4, -12, 2.2, 0, Math.PI * 2); ctx.arc(4, -12, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-2.5, -3); ctx.lineTo(-1, -6); ctx.moveTo(1, -6); ctx.lineTo(2.5, -3); ctx.lineTo(4, -6); ctx.fill();
      // Silver 3-Pronged Trident pointed toward player!
      ctx.save(); ctx.rotate(faceAng);
      ctx.strokeStyle = '#cbd6e6'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(25, 8); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(25, 8); ctx.lineTo(34, 8);
      ctx.moveTo(23, 3); ctx.lineTo(32, 3);
      ctx.moveTo(23, 13); ctx.lineTo(32, 13);
      ctx.moveTo(23, 3); ctx.lineTo(23, 13);
      ctx.stroke();
      ctx.restore();
      topOffset = 34;

    } else if (v === 'crab') {
      // ===== WAVE 1: IRONCLAD CRAB (铁甲蟹将 — 6 Crab Legs, Eyestalks & 2 Giant Pincers!) =====
      const legWig = Math.sin(game.time * 12 + e.animPhase) * 3;
      // 6 Segmented Crab Legs
      ctx.strokeStyle = '#a8291d'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ly = -2 + i * 7;
          ctx.beginPath();
          ctx.moveTo(side * 18, ly);
          ctx.lineTo(side * 28, ly - 3 + (i % 2 === 0 ? legWig : -legWig));
          ctx.lineTo(side * 33, ly + 6);
          ctx.stroke();
        }
      }
      // 2 Huge Snapping Crab Claws!
      const snap = Math.sin(game.time * 8 + e.animPhase) * 0.25;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 22, -13);
        ctx.fillStyle = hit ? '#ffffff' : '#ff5538';
        ctx.strokeStyle = '#ffd0a6'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 11, 0.4 + snap, Math.PI * 2 - 0.4 - snap); ctx.lineTo(0, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Wide Armored Crab Carapace
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 2, 24, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Armor Plate Ridge
      ctx.strokeStyle = 'rgba(255, 220, 160, 0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 2, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      // Crab Eyestalks popping out the top!
      ctx.strokeStyle = '#d9483b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-7, -12); ctx.lineTo(-9, -21); ctx.moveTo(7, -12); ctx.lineTo(9, -21); ctx.stroke();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(-9, -22, 3.8, 0, Math.PI * 2); ctx.arc(9, -22, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#141414';
      ctx.beginPath(); ctx.arc(-9, -22, 1.7, 0, Math.PI * 2); ctx.arc(9, -22, 1.7, 0, Math.PI * 2); ctx.fill();
      topOffset = 30;

    } else if (v === 'wraith') {
      // ===== WAVE 2: PHANTOM WRAITH (噬魂水鬼 — Floating Ghostly Shroud + Wisps!) =====
      const wave = Math.sin(game.time * 9 + e.animPhase) * 3;
      ctx.save();
      ctx.globalAlpha = 0.88;
      // Ghostly Translucent Billowing Cloak
      const wg = ctx.createLinearGradient(0, -22, 0, 20);
      wg.addColorStop(0, hit ? '#ffffff' : '#9cf4ff');
      wg.addColorStop(0.55, hit ? '#ffffff' : '#2a85b8');
      wg.addColorStop(1, 'rgba(24, 72, 128, 0.15)');
      ctx.fillStyle = wg; ctx.strokeStyle = stroke; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -8, 13, Math.PI, 0);
      ctx.quadraticCurveTo(17, 6, 14 + wave, 19);
      ctx.lineTo(6, 11);
      ctx.lineTo(wave * 0.5, 21);
      ctx.lineTo(-6, 11);
      ctx.lineTo(-14 + wave, 19);
      ctx.quadraticCurveTo(-17, 6, -13, -8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Tangled Floating Seaweed Hair
      ctx.strokeStyle = '#0e3c52'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -14); ctx.quadraticCurveTo(-17, -6, -14, 3);
      ctx.moveTo(10, -14); ctx.quadraticCurveTo(17, -6, 14, 3);
      ctx.stroke();
      // Eerie Hollow Spectral Eyes & Open Mouth
      ctx.fillStyle = '#061a2e';
      ctx.beginPath(); ctx.ellipse(-4.5, -10, 2.8, 4, 0, 0, Math.PI * 2); ctx.ellipse(4.5, -10, 2.8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0ffff';
      ctx.beginPath(); ctx.arc(-4.5, -10, 1.3, 0, Math.PI * 2); ctx.arc(4.5, -10, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#061a2e';
      ctx.beginPath(); ctx.ellipse(0, -2, 3.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      topOffset = 26;

    } else if (v === 'coral') {
      // ===== WAVE 2: CORAL JUGGERNAUT (巨钳螯魔 — Reef-Armored Brute + Branching Coral Antlers!) =====
      // Branching Pink & Cyan Coral Reefs sprouting from shoulders!
      ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-15, -14); ctx.lineTo(-22, -30); ctx.moveTo(-19, -22); ctx.lineTo(-29, -25); ctx.moveTo(-19, -24); ctx.lineTo(-14, -33);
      ctx.moveTo(15, -14); ctx.lineTo(22, -30); ctx.moveTo(19, -22); ctx.lineTo(29, -25); ctx.moveTo(19, -24); ctx.lineTo(14, -33);
      ctx.stroke();
      // Hulking Reef-Stone Torso
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.8;
      roundRect(ctx, -24, -15, 48, 34, 12); ctx.fill(); ctx.stroke();
      // Giant Heavy Reef Claws
      ctx.fillStyle = hit ? '#ffffff' : '#135759'; ctx.strokeStyle = '#75ffdf'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-26, 4, 12, 0.3, Math.PI * 2 - 0.3); ctx.lineTo(-26, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, 4, 12, Math.PI + 0.3, Math.PI - 0.3); ctx.lineTo(26, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing Sea-Green Eyes + Barnacle Spots
      ctx.fillStyle = '#99ffe8';
      ctx.beginPath(); ctx.arc(-8, -5, 3.6, 0, Math.PI * 2); ctx.arc(8, -5, 3.6, 0, Math.PI * 2); ctx.fill();
      topOffset = 38;

    } else if (v === 'witch') {
      // ===== WAVE 2: ABYSSAL WITCH (玄渊海巫 — Pointed Witch Hat, Robes & Glowing Orb Staff!) =====
      // Flowing Violet Witch Robe
      ctx.fillStyle = hit ? '#ffffff' : '#43288c'; ctx.strokeStyle = stroke; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(17, 19); ctx.lineTo(-17, 19); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pale Face under Hat
      ctx.fillStyle = '#e0d6ff'; ctx.beginPath(); ctx.arc(0, -11, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff66e5';
      ctx.beginPath(); ctx.arc(-3.5, -11, 2, 0, Math.PI * 2); ctx.arc(3.5, -11, 2, 0, Math.PI * 2); ctx.fill();
      // Classic Tall Pointed Witch Hat + Brim!
      ctx.fillStyle = '#251354'; ctx.strokeStyle = '#c49eff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, -17, 19, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -18); ctx.quadraticCurveTo(-2, -30, 8, -37); ctx.lineTo(11, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Gnarled Witch Staff + Glowing Purple Sea Orb!
      ctx.strokeStyle = '#8c6b4f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(15, 16); ctx.lineTo(19, -18); ctx.stroke();
      ctx.fillStyle = '#d49eff'; ctx.shadowColor = '#b066ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(19, -22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      topOffset = 41;

    } else if (v === 'imp') {
      // ===== WAVE 3: EMBER IMP (赤炎小鬼 — Devil Horns, Bat Wings, Flame Hair & Spaded Tail!) =====
      // Wagging Spaded Devil Tail
      const wag = Math.sin(game.time * 14 + e.animPhase) * 6;
      ctx.strokeStyle = '#ff4d2e'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-18, 12 + wag, -22, 2 + wag); ctx.stroke();
      ctx.fillStyle = '#ff4d2e';
      ctx.beginPath(); ctx.moveTo(-22, 2 + wag); ctx.lineTo(-27, -2 + wag); ctx.lineTo(-24, 6 + wag); ctx.closePath(); ctx.fill();
      // Mini Bat Wings
      ctx.fillStyle = '#8a1414';
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-22, -10); ctx.lineTo(-17, 5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(22, -10); ctx.lineTo(17, 5); ctx.closePath(); ctx.fill();
      // Fiery Red Body + Head
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Flickering Flame Crown + Pointed Devil Horns!
      ctx.fillStyle = '#ffbe2e';
      ctx.beginPath(); ctx.moveTo(-7, -11); ctx.lineTo(0, -24 + Math.sin(game.time * 18) * 3); ctx.lineTo(7, -11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b0d0d';
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-16, -21); ctx.lineTo(-4, -12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(16, -21); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
      // Mischievous Grinning Eyes & Teeth
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(-4.5, -2, 2.5, 0, Math.PI * 2); ctx.arc(4.5, -2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 2, 5, 0.2, Math.PI - 0.2); ctx.stroke();
      topOffset = 29;

    } else if (v === 'pyro') {
      // ===== WAVE 3: MAGMA PYROMANCER (焚天火妖 — Hooded Lava-Robe Mage + Flaming Hands!) =====
      // Cracked Obsidian Hooded Cloak with Magma Veins
      ctx.fillStyle = hit ? '#ffffff' : '#261414'; ctx.strokeStyle = '#ff6d24'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(18, 17); ctx.lineTo(-18, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing Lava Cracks on Robe
      ctx.strokeStyle = '#ffae33'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(-7, 8); ctx.moveTo(0, -5); ctx.lineTo(8, 10); ctx.stroke();
      // Dark Hood Interior + Blazing Flame Eyes
      ctx.fillStyle = '#0f0606'; ctx.beginPath(); ctx.arc(0, -10, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe052';
      ctx.beginPath(); ctx.arc(-3.5, -10, 2.4, 0, Math.PI * 2); ctx.arc(3.5, -10, 2.4, 0, Math.PI * 2); ctx.fill();
      // Two Floating Fireballs in Hands!
      const fp = 1 + Math.sin(game.time * 12) * 0.2;
      for (const sx of [-19, 19]) {
        const fg = ctx.createRadialGradient(sx, 2, 1, sx, 2, 9 * fp);
        fg.addColorStop(0, '#fff7b2'); fg.addColorStop(0.5, '#ff681c'); fg.addColorStop(1, 'rgba(255,40,0,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(sx, 2, 9 * fp, 0, Math.PI * 2); ctx.fill();
      }
      topOffset = 30;

    } else if (v === 'minotaur') {
      // ===== WAVE 3: INFERNO MINOTAUR (炼狱牛魔 — Bull Head, Curved Bull Horns, Nose Ring & Giant Axe!) =====
      // Broad Armored Torso + Bronze Pauldrons
      ctx.fillStyle = hit ? '#ffffff' : '#6e1717'; ctx.strokeStyle = '#ff9d47'; ctx.lineWidth = 2.4;
      roundRect(ctx, -22, -8, 44, 30, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b56c24';
      ctx.beginPath(); ctx.arc(-22, -4, 9, 0, Math.PI * 2); ctx.arc(22, -4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Bull Head + Snout
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, -17, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c1814'; ctx.beginPath(); ctx.ellipse(0, -9, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      // Iconic Golden Nose Ring!
      ctx.strokeStyle = '#ffe052'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, Math.PI * 2); ctx.stroke();
      // Huge Curved Ivory Bull Horns!
      ctx.strokeStyle = '#fff0c2'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -23); ctx.quadraticCurveTo(-34, -24, -27, -42);
      ctx.moveTo(12, -23); ctx.quadraticCurveTo(34, -24, 27, -42);
      ctx.stroke();
      // Glowing Fierce Bull Eyes
      ctx.fillStyle = '#ffe666';
      ctx.beginPath(); ctx.arc(-6, -18, 2.8, 0, Math.PI * 2); ctx.arc(6, -18, 2.8, 0, Math.PI * 2); ctx.fill();
      // Heavy Double-Headed Battle Axe!
      ctx.save(); ctx.translate(22 * facingLeft, 4); ctx.rotate(facingLeft * 0.35);
      ctx.strokeStyle = '#804a20'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -24); ctx.stroke();
      ctx.fillStyle = '#d4dbe8'; ctx.strokeStyle = '#ff6b2b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-13, -24); ctx.quadraticCurveTo(-5, -14, -13, -4); ctx.lineTo(13, -4); ctx.quadraticCurveTo(5, -14, 13, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      topOffset = 46;

    } else if (v === 'tengu') {
      // ===== WAVE 4: THUNDER TENGU (疾风雷鸦 — Black-Indigo Winged Raven Demon + Golden Beak!) =====
      const flap = Math.sin(game.time * 18 + e.animPhase) * 9;
      // Wide Feathered Raven Wings + Electric Sparks
      ctx.fillStyle = '#1b1d54'; ctx.strokeStyle = '#75ecff'; ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 8, -2);
        ctx.quadraticCurveTo(side * 24, -18 + flap, side * 34, -4 + flap);
        ctx.lineTo(side * 26, 6 + flap * 0.6);
        ctx.lineTo(side * 20, 10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      // Sleek Crow Body & Head
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, 2, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -12, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Crimson Tengu Cap
      ctx.fillStyle = '#e02840'; ctx.fillRect(-5, -24, 10, 5);
      // Sharp Yellow Bird Beak!
      ctx.fillStyle = '#ffd638';
      ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(4, -10); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#82f0ff';
      ctx.beginPath(); ctx.arc(-4.5, -14, 2.2, 0, Math.PI * 2); ctx.arc(4.5, -14, 2.2, 0, Math.PI * 2); ctx.fill();
      topOffset = 30;

    } else if (v === 'golem') {
      // ===== WAVE 4: OBSIDIAN GOLEM (玄铁魔甲 — Heavy Blocky Iron Knight Golem + Glowing Visor & Runes!) =====
      // Massive Rectangular Iron Shoulders & Torso
      ctx.fillStyle = hit ? '#ffffff' : '#232738'; ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2.8;
      roundRect(ctx, -26, -12, 52, 34, 6); ctx.fill(); ctx.stroke();
      // Heavy Blocky Fists
      roundRect(ctx, -33, 0, 12, 18, 4); ctx.fill(); ctx.stroke();
      roundRect(ctx, 21, 0, 12, 18, 4); ctx.fill(); ctx.stroke();
      // Glowing Golden Rune Core on Chest
      ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(8, 5); ctx.lineTo(0, 14); ctx.lineTo(-8, 5); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#ffe57f'; ctx.beginPath(); ctx.arc(0, 5, 4, 0, Math.PI * 2); ctx.fill();
      // Iron Knight Helmet + Glowing Horizontal Visor Slit!
      ctx.fillStyle = hit ? '#ffffff' : '#1b1e2b';
      roundRect(ctx, -14, -28, 28, 19, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffaa22'; ctx.fillRect(-10, -21, 20, 4.5);
      topOffset = 34;

    } else if (v === 'warlock') {
      // ===== WAVE 4: STORM WARLOCK (引雷妖道 — Taoist Sorcerer Hat, Robe & Orbiting Paper Thunder Talisman!) =====
      // Flowing Indigo-Gold Taoist Robes
      ctx.fillStyle = hit ? '#ffffff' : '#3a2280'; ctx.strokeStyle = '#ffe86b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(11, -5); ctx.lineTo(17, 19); ctx.lineTo(-17, 19); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Yin-Yang / Thunder Sash
      ctx.strokeStyle = '#ffe86b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(-4, 7); ctx.lineTo(3, 7); ctx.lineTo(-2, 15); ctx.stroke();
      // Pale Face + Beard
      ctx.fillStyle = '#f2e8ff'; ctx.beginPath(); ctx.arc(0, -13, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181426'; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(0, 2); ctx.lineTo(4, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#66f2ff'; ctx.beginPath(); ctx.arc(-3.5, -14, 2, 0, Math.PI * 2); ctx.arc(3.5, -14, 2, 0, Math.PI * 2); ctx.fill();
      // Traditional Taoist Topknot Hat (道冠) + Hairpin!
      ctx.fillStyle = '#191430'; ctx.strokeStyle = '#ffe86b'; ctx.lineWidth = 1.6;
      ctx.fillRect(-8, -28, 16, 10); ctx.strokeRect(-8, -28, 16, 10);
      ctx.beginPath(); ctx.moveTo(-13, -24); ctx.lineTo(13, -24); ctx.stroke();
      // Orbiting Glowing Yellow Paper Thunder Talisman (雷符)!
      const ta = game.time * 3.8 + e.animPhase;
      const tx = Math.cos(ta) * 24;
      const ty = Math.sin(ta) * 10 - 6;
      ctx.fillStyle = '#ffe666'; ctx.strokeStyle = '#ff4438'; ctx.lineWidth = 1.4;
      ctx.fillRect(tx - 5, ty - 8, 10, 16); ctx.strokeRect(tx - 5, ty - 8, 10, 16);
      topOffset = 34;

    } else if (v === 'void_general') {
      // ===== WAVE 4 ELITE: VOID GENERAL (九幽魔将 — Armored Chinese Demon General + Tall Plumed Helm & Halberd!) =====
      // Spinning Dark-Void Ring behind Back
      ctx.save(); ctx.rotate(-game.time * 2.4);
      ctx.strokeStyle = '#ff70d9'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.arc(0, -4, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      // Heavy Warlord Armor & Spiked Pauldrons
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.6;
      roundRect(ctx, -20, -8, 40, 30, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d0945';
      ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(-32, -16); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, -8); ctx.lineTo(32, -16); ctx.lineTo(24, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Helmeted Head + Tall Dual Pheasant Plumes (雉鸡翎)!
      ctx.fillStyle = '#290833'; ctx.beginPath(); ctx.arc(0, -17, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ff70d9'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, -29); ctx.quadraticCurveTo(-24, -46, -34, -36);
      ctx.moveTo(4, -29); ctx.quadraticCurveTo(24, -46, 34, -36);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-5, -17, 2.8, 0, Math.PI * 2); ctx.arc(5, -17, 2.8, 0, Math.PI * 2); ctx.fill();
      // Long Void Guan-Dao Halberd!
      ctx.save(); ctx.rotate(faceAng);
      ctx.strokeStyle = '#d69eff'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(36, 12); ctx.stroke();
      ctx.fillStyle = '#ff70d9';
      ctx.beginPath(); ctx.moveTo(34, 12); ctx.lineTo(52, 8); ctx.lineTo(42, 20); ctx.lineTo(32, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
      topOffset = 46;

    } else if (v === 'guard') {
      // ===== WAVE 5: DRAGON LANCER (龙渊亲卫 — Crimson-Gold Dragon Helm + Long Lance!) =====
      // Crimson-Gold Dragon Scale Armor
      ctx.fillStyle = fill; ctx.strokeStyle = '#ffe078'; ctx.lineWidth = 2.2;
      roundRect(ctx, -14, -4, 28, 22, 6); ctx.fill(); ctx.stroke();
      // Dragon-Crest Helmet + Flowing Gold Plume
      ctx.fillStyle = '#871024'; ctx.beginPath(); ctx.arc(0, -13, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe078';
      ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(0, -34); ctx.lineTo(5, -24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath(); ctx.arc(-4.5, -13, 2.2, 0, Math.PI * 2); ctx.arc(4.5, -13, 2.2, 0, Math.PI * 2); ctx.fill();
      // Long Dragon Lance aimed forward!
      ctx.save(); ctx.rotate(faceAng);
      ctx.strokeStyle = '#ffe078'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(34, 8); ctx.stroke();
      ctx.fillStyle = '#fff6c2';
      ctx.beginPath(); ctx.moveTo(48, 8); ctx.lineTo(32, 3); ctx.lineTo(32, 13); ctx.closePath(); ctx.fill();
      ctx.restore();
      topOffset = 38;

    } else if (v === 'priest') {
      // ===== WAVE 5: CALAMITY PRIEST (劫雷祭司 — Ornate Ceremonial Robes + Tall Priest Miter Crown + Censer Staff!) =====
      // Ceremonial Crimson-Gold Robes
      ctx.fillStyle = fill; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(12, -4); ctx.lineTo(19, 20); ctx.lineTo(-19, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden Ceremonial Stole
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-4, -3, 8, 22);
      // Head + Tall Ornate Priest Miter Crown
      ctx.fillStyle = '#ffe0cc'; ctx.beginPath(); ctx.arc(0, -13, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b81432'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(-6, -34); ctx.lineTo(0, -28); ctx.lineTo(6, -34); ctx.lineTo(10, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(-3.5, -13, 2, 0, Math.PI * 2); ctx.arc(3.5, -13, 2, 0, Math.PI * 2); ctx.fill();
      // Floating Golden Calamity Orb Staff
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-16, 16); ctx.lineTo(-18, -16); ctx.stroke();
      ctx.fillStyle = '#ff6b4a'; ctx.beginPath(); ctx.arc(-18, -21, 5.5, 0, Math.PI * 2); ctx.fill();
      topOffset = 38;

    } else if (v === 'boss_dragon') {
      // ===== WAVE 5 BOSS: ABYSSAL DRAGON EMPEROR (孽海妖龙·东海煞王 — TRUE CHINESE DRAGON HEAD + COILING SCALED BODY!) =====
      const pulse = 1 + Math.sin(game.time * 6) * 0.05;
      const aura = ctx.createRadialGradient(0, 0, 16, 0, 0, e.radius * 1.85 * pulse);
      aura.addColorStop(0, e.phase === 2 ? 'rgba(255, 36, 90, 0.52)' : 'rgba(176, 30, 96, 0.38)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, e.radius * 1.85 * pulse, 0, Math.PI * 2); ctx.fill();

      // Undulating Coiling Scaled Dragon Body behind the Head!
      for (let s = 7; s >= 1; s--) {
        const sx = Math.sin(game.time * 4.5 + s * 0.85) * (24 + s * 3);
        const sy = 10 + s * 8 - Math.cos(game.time * 4 + s) * 4;
        const sr = lerp(30, 12, s / 7);
        ctx.fillStyle = hit ? '#ffffff' : s % 2 === 0 ? '#8c0f38' : '#b8184d';
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Blazing Fiery Dragon Mane
      ctx.fillStyle = '#ff4d6d';
      for (let i = 0; i < 10; i++) {
        const ma = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ma - 0.25) * 32, Math.sin(ma - 0.25) * 28 - 6);
        ctx.lineTo(Math.cos(ma) * 48, Math.sin(ma) * 44 - 6);
        ctx.lineTo(Math.cos(ma + 0.25) * 32, Math.sin(ma + 0.25) * 28 - 6);
        ctx.closePath(); ctx.fill();
      }
      // Majestic Chinese Dragon Head & Snout!
      ctx.fillStyle = fill; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, -8, 34, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 10, 22, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Sharp Dragon Fangs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-14, 14); ctx.lineTo(-10, 25); ctx.lineTo(-6, 15);
      ctx.moveTo(6, 15); ctx.lineTo(10, 25); ctx.lineTo(14, 14);
      ctx.fill();
      // Long Flowing Golden Dragon Whiskers (龙须)!
      const wh = Math.sin(game.time * 7) * 7;
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 8); ctx.bezierCurveTo(-42, 4 + wh, -52, 22 - wh, -64, 14 + wh);
      ctx.moveTo(18, 8); ctx.bezierCurveTo(42, 4 - wh, 52, 22 + wh, 64, 14 - wh);
      ctx.stroke();
      // Branching Stag-Like Golden Dragon Antlers (龙角)!
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-16, -28); ctx.quadraticCurveTo(-36, -54, -22, -66); ctx.moveTo(-28, -46); ctx.lineTo(-42, -52);
      ctx.moveTo(16, -28); ctx.quadraticCurveTo(36, -54, 22, -66); ctx.moveTo(28, -46); ctx.lineTo(42, -52);
      ctx.stroke();
      // Blazing Imperial Dragon Eyes
      ctx.fillStyle = e.phase === 2 ? '#ffe052' : '#ff85a8';
      ctx.beginPath(); ctx.ellipse(-14, -12, 7.5, 4.5, 0.25, 0, Math.PI * 2); ctx.ellipse(14, -12, 7.5, 4.5, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#140008';
      ctx.beginPath(); ctx.ellipse(-14, -12, 2, 4.2, 0, 0, Math.PI * 2); ctx.ellipse(14, -12, 2, 4.2, 0, 0, Math.PI * 2); ctx.fill();

    } else if (v === 'chaos_fiend') {
      // ===== ENDLESS: CHAOS FIEND (混沌煞魔 — Four-Horned Shadow Devil with Torn Wings!) =====
      ctx.fillStyle = '#320863'; ctx.strokeStyle = '#6effea'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-27, -14); ctx.lineTo(-22, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(27, -14); ctx.lineTo(22, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6effea'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -13); ctx.lineTo(-16, -27); ctx.moveTo(-3, -15); ctx.lineTo(-6, -26);
      ctx.moveTo(8, -13); ctx.lineTo(16, -27); ctx.moveTo(3, -15); ctx.lineTo(6, -26);
      ctx.stroke();
      ctx.fillStyle = '#6effea'; ctx.beginPath(); ctx.arc(-5.5, -3, 2.8, 0, Math.PI * 2); ctx.arc(5.5, -3, 2.8, 0, Math.PI * 2); ctx.fill();
      topOffset = 31;

    } else if (v === 'chaos_weaver') {
      // ===== ENDLESS: VOID WEAVER (虚空织梦者 — Cosmic 6-Legged Spider-Eye Weaver!) =====
      const sk = Math.sin(game.time * 12 + e.animPhase) * 4;
      ctx.strokeStyle = '#ff70e0'; ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(side * 12, i * 6);
          ctx.lineTo(side * 26, i * 11 - 5 + (i === 0 ? sk : -sk));
          ctx.lineTo(side * 30, i * 14 + 5);
          ctx.stroke();
        }
      }
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Giant Glowing Cosmic Eye!
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff38b8'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#120024'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
      topOffset = 25;

    } else if (v === 'chaos_titan') {
      // ===== ENDLESS: CATACLYSM TITAN (灭世泰坦 — Colossal Horned Molten-Void Giant!) =====
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 3.2;
      // Jagged Mountain Shoulders + Armored Torso
      ctx.beginPath();
      ctx.moveTo(-34, -14); ctx.lineTo(-22, -28); ctx.lineTo(22, -28); ctx.lineTo(34, -14);
      ctx.lineTo(26, 24); ctx.lineTo(-26, 24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Glowing Void Fissure Chest
      ctx.strokeStyle = '#ff5c93'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-9, 2); ctx.lineTo(8, 8); ctx.lineTo(0, 20); ctx.stroke();
      // Horned Titan Crown Head
      ctx.fillStyle = '#18052e'; ctx.beginPath(); ctx.arc(0, -24, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5c93';
      ctx.beginPath(); ctx.arc(-5, -24, 3, 0, Math.PI * 2); ctx.arc(5, -24, 3, 0, Math.PI * 2); ctx.fill();
      topOffset = 42;

    } else {
      // ===== ENDLESS BOSS: CHAOS OVERLORD (混沌天尊 — Three-Eyed 4-Armed Cosmic Demon God!) =====
      const pulse = 1 + Math.sin(game.time * 6) * 0.06;
      const aura = ctx.createRadialGradient(0, 0, 16, 0, 0, e.radius * 1.9 * pulse);
      aura.addColorStop(0, 'rgba(130, 42, 255, 0.55)');
      aura.addColorStop(0.6, 'rgba(72, 245, 255, 0.25)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, e.radius * 1.9 * pulse, 0, Math.PI * 2); ctx.fill();

      // Rotating Multi-Pointed Godly Halo behind Head
      ctx.save(); ctx.rotate(-game.time * 1.8);
      ctx.strokeStyle = '#75fffa'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -10, 52, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46 - 10); ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62 - 10); ctx.stroke();
      }
      ctx.restore();

      // 4 Ethereal Glowing Energy Arms!
      ctx.strokeStyle = '#c478ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const sw = Math.sin(game.time * 5 + side) * 6;
        ctx.beginPath();
        ctx.moveTo(side * 24, -6); ctx.lineTo(side * 52, -24 + sw);
        ctx.moveTo(side * 24, 8); ctx.lineTo(side * 54, 16 - sw);
        ctx.stroke();
      }
      // Regal Cosmic Demon Body & Crowned Three-Eyed Head
      ctx.fillStyle = fill; ctx.strokeStyle = '#75fffa'; ctx.lineWidth = 3.2;
      roundRect(ctx, -28, -12, 56, 42, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#25064d'; ctx.beginPath(); ctx.arc(0, -24, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Three Glowing Cosmic Eyes!
      ctx.fillStyle = '#75fffa';
      ctx.beginPath(); ctx.ellipse(-8, -22, 4.5, 3, 0, 0, Math.PI * 2); ctx.ellipse(8, -22, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -33, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Enemy HP Bar + Crisp Bilingual Nameplate!
    if (e.type !== 'boss') {
      const hasHpBar = e.hp < e.maxHp;
      if (hasHpBar) {
        const bw = Math.max(36, e.radius * 2);
        const bx = -bw / 2;
        const by = -topOffset;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = e.frostTimer > 0 ? '#69eaff' : '#ff5640';
        ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
      }
      if (e.nameObj) {
        const label = e.nameObj[game.lang];
        const isElite = e.type === 'elite' || e.type === 'heavy';
        ctx.font = `${isElite ? '800 11.5px' : '700 10.5px'} "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        const ny = -topOffset - (hasHpBar ? 5 : 0);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillText(label, 1, ny + 1);
        ctx.fillStyle = isElite ? '#ffe38e' : e.accent;
        ctx.fillText(label, 0, ny);
      }
    }

    ctx.restore();
  }

  function drawSlashes() {
    for (const s of game.slashes) {
      const a = clamp(s.life / s.maxLife, 0, 1);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.isFinisher ? s.accent : s.color;
      ctx.lineWidth = s.isFinisher ? 20 * a : 13 * a;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, s.radius * 0.85, -s.arc * 0.5, s.arc * 0.5); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = s.isFinisher ? 7 * a : 4.5 * a;
      ctx.beginPath(); ctx.arc(0, 0, s.radius * 0.88, -s.arc * 0.44, s.arc * 0.44); ctx.stroke();
      ctx.restore();
    }
  }

  function drawPlayerProjectiles() {
    for (const r of game.playerProjectiles) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.spin);

      if (r.mode === 'wave_slash') {
        // King Arthur Excalibur golden holy crescent
        ctx.strokeStyle = '#ffe57f';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, r.radius, -0.95, 0.95); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(2, 0, r.radius - 2, -0.75, 0.75); ctx.stroke();
      } else if (r.mode === 'thunder_blast') {
        // Zeus Master Chain Thunderbolt glowing sphere
        const g = ctx.createRadialGradient(0, 0, 3, 0, 0, r.radius * 1.8);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, '#ffe04d');
        g.addColorStop(0.75, '#46c8ff');
        g.addColorStop(1, 'rgba(70, 200, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r.radius * 1.8, 0, Math.PI * 2); ctx.fill();
      } else if (r.heroId === 'wukong' || r.heroId === 'yangjian') {
        // Spinning Golden Staff / Celestial Glaive
        ctx.strokeStyle = r.heroId === 'wukong' ? '#d9261c' : '#46c8ff'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke();
        ctx.strokeStyle = '#ffe052'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-16, 0); ctx.moveTo(16, 0); ctx.lineTo(26, 0); ctx.stroke();
      } else if (r.heroId === 'thor') {
        // Spinning Mjölnir
        ctx.fillStyle = '#aebcd1'; ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 2;
        ctx.fillRect(-10, -14, 20, 14); ctx.strokeRect(-10, -14, 20, 14);
        ctx.strokeStyle = '#7a4b24'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
      } else if (r.heroId === 'mulan' || r.heroId === 'aobing') {
        // Blossom Blade / Frost Dragon Orb
        const g = ctx.createRadialGradient(0, 0, 3, 0, 0, r.radius * 1.5);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, r.color);
        g.addColorStop(1, 'rgba(255, 180, 220, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r.radius * 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(0, 0, r.radius * 0.8, 0, Math.PI * 2); ctx.stroke();
      } else {
        // Nezha Universe Ring
        const g = ctx.createRadialGradient(0, 0, 6, 0, 0, r.radius + 12);
        g.addColorStop(0, 'rgba(255, 224, 102, 0.2)');
        g.addColorStop(0.65, 'rgba(255, 196, 54, 0.55)');
        g.addColorStop(1, 'rgba(255, 140, 20, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r.radius + 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffe47a'; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.arc(0, 0, r.radius, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawEnemyProjectiles() {
    for (const pr of game.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, pr.radius * 1.9);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, pr.color); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, pr.radius * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawRingsFx() {
    for (const rf of game.ringsFx) {
      const a = clamp(rf.life / rf.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a; ctx.strokeStyle = rf.color; ctx.lineWidth = rf.lineWidth * a;
      ctx.beginPath(); ctx.arc(rf.x, rf.y, rf.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const pt of game.particles) {
      const a = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloatingTexts() {
    ctx.save();
    ctx.textAlign = 'center';
    for (const tx of game.texts) {
      const a = clamp(tx.life / tx.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = `${tx.bold ? '900' : '700'} ${tx.size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillText(tx.text, tx.x + 1.5, tx.y + 1.5);
      ctx.fillStyle = tx.color; ctx.fillText(tx.text, tx.x, tx.y);
    }
    ctx.restore();
  }

  function drawSpeechBubbles() {
    ctx.save();
    ctx.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const b of game.bubbles) {
      const a = clamp(b.life * 2, 0, 1);
      const bx = b.owner.x;
      const by = b.owner.y - 54;
      const pw = ctx.measureText(b.text).width + 20;
      const ph = 26;
      ctx.globalAlpha = a * 0.94;
      ctx.fillStyle = 'rgba(10, 16, 28, 0.9)';
      ctx.strokeStyle = b.borderColor; ctx.lineWidth = 1.6;
      roundRect(ctx, bx - pw / 2, by - ph / 2, pw, ph, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9ee';
      ctx.fillText(b.text, bx, by + 0.5);
    }
    ctx.restore();
  }

  function drawWaveBanner() {
    const a = Math.min(1, game.waveBannerTimer * 1.5) * Math.min(1, (2.6 - game.waveBannerTimer) * 4 + 0.2);
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    const cy = game.viewH * 0.24;
    const grad = ctx.createLinearGradient(0, cy - 28, 0, cy + 28);
    grad.addColorStop(0, 'rgba(15, 20, 35, 0)');
    grad.addColorStop(0.5, 'rgba(15, 20, 35, 0.84)');
    grad.addColorStop(1, 'rgba(15, 20, 35, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, cy - 30, game.viewW, 60);
    ctx.font = '900 28px "KaiTi", "STKaiti", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe599';
    ctx.shadowColor = 'rgba(255, 112, 42, 0.65)';
    ctx.shadowBlur = 16;
    ctx.fillText(game.waveBannerText, game.viewW / 2, cy);
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // ============================================================================
  // INPUT & EVENT BINDINGS
  // ============================================================================
  function handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    game.viewW = window.innerWidth;
    game.viewH = window.innerHeight;
    canvas.width = Math.floor(game.viewW * dpr);
    canvas.height = Math.floor(game.viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', handleResize);

  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    game.keys.add(e.code);

    if (e.code === 'KeyM') { sfx.toggleMute(); return; }
    if (e.code === 'KeyV') { setFirstPersonMode(!game.firstPerson); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (game.mode === 'playing' || game.mode === 'paused') togglePause();
      return;
    }

    if (game.mode !== 'playing') return;

    if (e.code === 'KeyJ' || e.code === 'Space') {
      game.attackBuffer = 0.14;
      performBasicAttack();
    } else if (e.code === 'KeyK') {
      performSkill1();
    } else if (e.code === 'KeyR') {
      performHeavySmash();
    } else if (e.code === 'Digit1') {
      castImmobilize();
    } else if (e.code === 'Digit2') {
      castPluckOfMany();
    } else if (e.code === 'KeyH') {
      drinkGourd();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') {
      performDash();
    } else if (e.code === 'KeyF') {
      triggerAllyAssist(false);
    } else if (e.code === 'KeyQ' || e.code === 'KeyE') {
      triggerUltimate();
    }
  });

  window.addEventListener('keyup', (e) => game.keys.delete(e.code));
  window.addEventListener('blur', () => {
    game.keys.clear();
    game.mouse.down = false;
    game.touch.attackHeld = false;
    resetJoystick();
  });

  // ============================================================================
  // MULTI-TOUCH SCREEN CONTROLS (AUTO-DETECT + 🎮 MANUAL TOGGLE)
  // ============================================================================
  function setTouchMode(enabled) {
    game.touch.enabled = enabled;
    document.body.classList.toggle('touch-active', enabled);
    ui.touchControls.classList.toggle('hidden', !enabled);
    if (enabled) game.mouse.active = false;
  }

  function resetJoystick() {
    game.touch.joyId = null;
    game.touch.joyX = 0;
    game.touch.joyY = 0;
    ui.touchJoyStick.style.transform = 'translate(0px, 0px)';
  }

  function updateJoystickFromPoint(clientX, clientY) {
    const rect = ui.touchJoyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.42;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    ui.touchJoyStick.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    game.touch.joyX = dx / maxR;
    game.touch.joyY = dy / maxR;
    game.mouse.active = false; // Auto-aim nearest enemy / joystick direction on touch!
  }

  ui.touchJoyZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    sfx.init();
    if (game.touch.joyId !== null) return;
    const t0 = e.changedTouches[0];
    game.touch.joyId = t0.identifier;
    updateJoystickFromPoint(t0.clientX, t0.clientY);
  }, { passive: false });

  ui.touchJoyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const tc of e.changedTouches) {
      if (tc.identifier === game.touch.joyId) {
        updateJoystickFromPoint(tc.clientX, tc.clientY);
        break;
      }
    }
  }, { passive: false });

  const endJoy = (e) => {
    for (const tc of e.changedTouches) {
      if (tc.identifier === game.touch.joyId) {
        resetJoystick();
        break;
      }
    }
  };
  ui.touchJoyZone.addEventListener('touchend', endJoy);
  ui.touchJoyZone.addEventListener('touchcancel', endJoy);

  // Also allow mouse dragging on joystick if user manually toggled 🎮 on desktop!
  let joyMouseDrag = false;
  ui.touchJoyZone.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    joyMouseDrag = true;
    updateJoystickFromPoint(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (joyMouseDrag) updateJoystickFromPoint(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (joyMouseDrag) { joyMouseDrag = false; resetJoystick(); }
  });

  // Ergonomic Action Pad Multi-Touch Handlers
  function bindTouchAction(btn, onDown, onUp) {
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      sfx.init();
      game.mouse.active = false;
      btn.classList.add('pressed');
      if (onDown) onDown();
    }, { passive: false });
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove('pressed');
      if (onUp) onUp();
    };
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      sfx.init();
      btn.classList.add('pressed');
      if (onDown) onDown();
    });
    btn.addEventListener('mouseup', () => {
      btn.classList.remove('pressed');
      if (onUp) onUp();
    });
    btn.addEventListener('mouseleave', () => {
      btn.classList.remove('pressed');
      if (onUp) onUp();
    });
  }

  bindTouchAction(
    ui.tbtnAttack,
    () => { game.touch.attackHeld = true; game.attackBuffer = 0.14; performBasicAttack(); },
    () => { game.touch.attackHeld = false; }
  );
  bindTouchAction(ui.tbtnSkill1, () => performSkill1());
  bindTouchAction(ui.tbtnDash, () => performDash());
  bindTouchAction(ui.tbtnAlly, () => triggerAllyAssist(false));
  bindTouchAction(ui.tbtnUlt, () => triggerUltimate());

  ui.btnTouchToggle.addEventListener('click', () => setTouchMode(!game.touch.enabled));

  // Auto-enable touch controls if device has touch screen OR on first screen touch!
  const isTouchDevice =
    'ontouchstart' in window ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (isTouchDevice) {
    setTouchMode(true);
  } else {
    window.addEventListener('touchstart', function onFirstTouch() {
      setTouchMode(true);
      window.removeEventListener('touchstart', onFirstTouch);
    }, { passive: true });
  }

  function setFirstPersonMode(fp) {
    game.firstPerson = fp;
    if (window.Game3D) window.Game3D.setFirstPerson(fp);
    ui.btnCamToggle.textContent = fp ? '👁️ 1P' : '👁️ 3P';
    ui.fpCrosshair.classList.toggle('hidden', game.spectating || (!window.Game3D && !fp));
    if (game.player) updateHUD();
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;

    if ((window.Game3D || game.firstPerson) && game.mode === 'playing' && game.player && !game.spectating) {
      const locked = document.pointerLockElement === canvas;
      let dx = 0;
      let dy = 0;
      if (locked) {
        dx = e.movementX || 0;
        dy = e.movementY || 0;
      } else if (game.mouse.lastX !== null) {
        dx = nx - game.mouse.lastX;
        dy = ny - game.mouse.lastY;
      }
      game.player.angle += dx * 0.0042;
      game.fpPitch = clamp(game.fpPitch - dy * 0.0032, -0.58, 0.58);
    }

    game.mouse.lastX = nx;
    game.mouse.lastY = ny;
    game.mouse.x = nx;
    game.mouse.y = ny;
    game.mouse.active = true;
  });

  canvas.addEventListener('mousedown', (e) => {
    sfx.init();
    if (game.mode !== 'playing' || game.spectating) return;
    if ((window.Game3D || game.firstPerson) && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
      try { canvas.requestPointerLock(); } catch (_) {}
    }
    if (e.button === 0) {
      game.mouse.down = true;
      game.attackBuffer = 0.14;
      performBasicAttack();
    } else if (e.button === 2) {
      performSkill1();
    }
  });

  // 3D Over-the-Shoulder & First-Person Touch Swipe-to-Look on Canvas!
  canvas.addEventListener('touchstart', (e) => {
    if ((!window.Game3D && !game.firstPerson) || game.mode !== 'playing' || game.spectating) return;
    e.preventDefault();
    if (game.touch.lookId === null) {
      const t0 = e.changedTouches[0];
      game.touch.lookId = t0.identifier;
      game.touch.lastLookX = t0.clientX;
      game.touch.lastLookY = t0.clientY;
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if ((!window.Game3D && !game.firstPerson) || game.mode !== 'playing' || !game.player || game.spectating) return;
    e.preventDefault();
    for (const tc of e.changedTouches) {
      if (tc.identifier === game.touch.lookId) {
        const dx = tc.clientX - game.touch.lastLookX;
        const dy = tc.clientY - game.touch.lastLookY;
        game.touch.lastLookX = tc.clientX;
        game.touch.lastLookY = tc.clientY;
        game.player.angle += dx * 0.0065;
        game.fpPitch = clamp(game.fpPitch - dy * 0.0045, -0.58, 0.58);
        break;
      }
    }
  }, { passive: false });

  const endLookTouch = (e) => {
    for (const tc of e.changedTouches) {
      if (tc.identifier === game.touch.lookId) {
        game.touch.lookId = null;
        break;
      }
    }
  };
  canvas.addEventListener('touchend', endLookTouch);
  canvas.addEventListener('touchcancel', endLookTouch);

  ui.btnCamToggle.addEventListener('click', () => setFirstPersonMode(!game.firstPerson));

  window.addEventListener('mouseup', (e) => { if (e.button === 0) game.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Language Select Step
  ui.btnChooseEn.addEventListener('click', () => {
    sfx.init();
    sfx.ringHit();
    setLanguage('en');
    openCharacterSelect();
  });

  ui.btnChooseZh.addEventListener('click', () => {
    sfx.init();
    sfx.ringHit();
    setLanguage('zh');
    openCharacterSelect();
  });

  ui.btnSwitchLangCs.addEventListener('click', () => {
    setLanguage(game.lang === 'zh' ? 'en' : 'zh');
  });

  ui.btnLangHud.addEventListener('click', () => {
    setLanguage(game.lang === 'zh' ? 'en' : 'zh');
  });

  // HUD Skill Slots (including Black Myth: Wukong Gourd, Spells & Heavy Smash!)
  if (ui.slotGourd) ui.slotGourd.addEventListener('click', () => drinkGourd());
  ui.slotBasic.addEventListener('click', () => performBasicAttack());
  ui.slotSkill1.addEventListener('click', () => performSkill1());
  ui.slotDash.addEventListener('click', () => performDash());
  if (ui.slotImmobilize) ui.slotImmobilize.addEventListener('click', () => castImmobilize());
  if (ui.slotClones) ui.slotClones.addEventListener('click', () => castPluckOfMany());
  ui.slotAlly.addEventListener('click', () => triggerAllyAssist(false));
  if (ui.slotHeavy) ui.slotHeavy.addEventListener('click', () => performHeavySmash());
  ui.slotUlt.addEventListener('click', () => triggerUltimate());

  // Overlay Buttons
  ui.btnStart.addEventListener('click', startNewGame);
  ui.btnMute.addEventListener('click', () => sfx.toggleMute());
  ui.btnPause.addEventListener('click', togglePause);
  ui.btnResume.addEventListener('click', togglePause);
  ui.btnChangeHeroPause.addEventListener('click', openCharacterSelect);
  ui.btnChangeHeroEnd.addEventListener('click', openCharacterSelect);
  ui.btnRestartPause.addEventListener('click', startNewGame);
  ui.btnRestart.addEventListener('click', startNewGame);
  ui.btnEndless.addEventListener('click', () => {
    game.endless = true;
    ui.screenEnd.classList.add('hidden');
    game.mode = 'playing';
    setupWave(game.wave + 1);
  });

  // ============================================================================
  // CO-OP HOST LINK & REAL-TIME TEAM MULTIPLAYER (KEEPS AI PARTNER ACTIVE!)
  // ============================================================================
  const COOP_API_BASE = window.location.protocol === 'file:' ? 'http://localhost:8080' : '';

  function initUsernameInputs() {
    let saved = '';
    try { saved = localStorage.getItem('legends_username') || ''; } catch (_) {}
    if (ui.startUsernameInput) ui.startUsernameInput.value = saved;
    if (ui.playerNameInput) ui.playerNameInput.value = saved;

    const syncName = (val, sourceEl) => {
      const clean = (val || '').slice(0, 16);
      try { localStorage.setItem('legends_username', clean.trim()); } catch (_) {}
      if (ui.startUsernameInput && ui.startUsernameInput !== sourceEl) ui.startUsernameInput.value = clean;
      if (ui.playerNameInput && ui.playerNameInput !== sourceEl) ui.playerNameInput.value = clean;
      if (game.player) applyHeroThemeToHUD();
    };
    if (ui.startUsernameInput) {
      ui.startUsernameInput.addEventListener('input', (e) => syncName(e.target.value, ui.startUsernameInput));
    }
    if (ui.playerNameInput) {
      ui.playerNameInput.addEventListener('input', (e) => syncName(e.target.value, ui.playerNameInput));
    }
  }

  function getLocalDisplayName() {
    const raw = (ui.startUsernameInput && ui.startUsernameInput.value.trim())
      || (ui.playerNameInput && ui.playerNameInput.value.trim())
      || '';
    if (raw) return raw.slice(0, 16);
    const cfg = heroCfg(game.selectedHeroId);
    return cfg.name[game.lang];
  }

  function getLocalFighterId() {
    return game.coop.playerId || 'local_host';
  }

  function copyTextToClipboard(text, btnEl) {
    if (!text) return;
    const done = () => {
      if (!btnEl) return;
      const old = btnEl.textContent;
      btnEl.textContent = game.lang === 'zh' ? '✅ 已复制!' : '✅ Copied!';
      setTimeout(() => { btnEl.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function buildRoomUrls(code) {
    const info = game.coop.serverInfo;
    const lanBase = info && info.lanUrl ? info.lanUrl.replace(/\/$/, '') : window.location.origin;
    const localBase = info && info.localUrl ? info.localUrl.replace(/\/$/, '') : window.location.origin;
    return {
      lanUrl: `${lanBase}/?room=${code}`,
      localUrl: `${localBase}/?room=${code}`,
    };
  }

  async function initCoopSystem() {
    try {
      const resp = await fetch(`${COOP_API_BASE}/api/info`);
      if (resp.ok) {
        game.coop.serverInfo = await resp.json();
      }
    } catch (_) {}

    const params = new URLSearchParams(window.location.search);
    const urlRoom = (params.get('room') || '').trim().toUpperCase();
    if (urlRoom) {
      game.coop.pendingRoom = urlRoom;
      game.gameMode = 'pvp';
      if (ui.joinRoomInput) ui.joinRoomInput.value = urlRoom;
      if (ui.langJoinBanner) {
        ui.langJoinBanner.classList.remove('hidden');
        ui.langJoinBanner.textContent = `⚔️ Joining Friend Free-For-All · Room ${urlRoom} · Enter your username & pick language below! / 正在加入好友自由乱斗房间 ${urlRoom}`;
      }
      joinCoopRoom(urlRoom);
    }
    updateCoopUI();
  }

  async function createCoopRoom(openPopover = false) {
    const zh = game.lang === 'zh';
    // All Friend Games default to Free-For-All!
    game.gameMode = 'pvp';
    if (ui.coopStatusPill) ui.coopStatusPill.textContent = zh ? '⏳ 正在生成房间码...' : '⏳ Creating room code...';
    const customCode = ui.joinRoomInput ? ui.joinRoomInput.value.trim().toUpperCase() : '';
    try {
      const resp = await fetch(`${COOP_API_BASE}/api/room/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room: customCode,
          name: getLocalDisplayName(),
          heroId: game.selectedHeroId,
          allyHeroId: game.selectedAllyId,
          gameMode: 'pvp',
          redSize: clamp(game.pvp.redSize || 10, 2, 99),
          blueSize: clamp(game.pvp.redSize || 10, 2, 99),
          team: 'red',
          selectedMap: game.pvp.selectedMap,
          mapVote: game.pvp.myMapVote,
        }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || 'Failed');

      game.coop.active = true;
      game.coop.role = 'host';
      game.coop.room = data.room;
      game.coop.playerId = data.playerId;
      game.coop.lanUrl = data.lanUrl;
      game.coop.localUrl = data.localUrl;
      game.coop.sinceSeq = 0;
      game.coop.pendingRoom = '';
      game.coop.knownIds = new Set();

      sfx.ringHit();
      updateCoopUI();
      if (openPopover && ui.hostPopover) {
        ui.hostPopover.classList.remove('hidden');
      }
    } catch (err) {
      if (ui.coopStatusPill) {
        ui.coopStatusPill.textContent = zh
          ? '⚠️ 请用 http://localhost:8080/ 打开游戏'
          : '⚠️ Open via http://localhost:8080/ (server offline)';
      }
    }
  }

  async function joinCoopRoom(rawCode) {
    const zh = game.lang === 'zh';
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      if (ui.coopStatusPill) ui.coopStatusPill.textContent = zh ? '请输入房间码' : 'Enter a room code first';
      return;
    }
    if (ui.coopStatusPill) ui.coopStatusPill.textContent = zh ? `⏳ 正在加入 ${code}...` : `⏳ Joining ${code}...`;
    try {
      const resp = await fetch(`${COOP_API_BASE}/api/room/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room: code,
          name: getLocalDisplayName(),
          heroId: game.selectedHeroId,
        }),
      });
      const data = await resp.json();
      if (!data.ok) {
        if (ui.coopStatusPill) {
          ui.coopStatusPill.textContent = zh ? `❌ 房间 ${code} 不存在` : `❌ Room ${code} not found`;
        }
        return;
      }

      const urls = buildRoomUrls(data.room);
      game.coop.active = true;
      game.coop.role = data.role || 'guest';
      game.coop.room = data.room;
      game.coop.playerId = data.playerId;
      game.coop.lanUrl = urls.lanUrl;
      game.coop.localUrl = urls.localUrl;
      game.coop.sinceSeq = data.seq || 0;
      game.coop.pendingRoom = '';
      if (data.allyHeroId && HERO_MAP[data.allyHeroId]) {
        game.selectedAllyId = data.allyHeroId;
      }
      if (data.gameMode) game.gameMode = data.gameMode;
      else game.gameMode = 'pvp';
      if (data.redSize) game.pvp.redSize = clamp(data.redSize, 2, 99);
      if (data.selectedMap) {
        game.pvp.selectedMap = data.selectedMap;
        if (window.Game3D && window.Game3D.setMapTheme) window.Game3D.setMapTheme(data.selectedMap);
      }
      if (data.mapVotes) game.pvp.mapVotes = data.mapVotes;
      sfx.ringHit();
      updateCoopUI();
      updatePvpAndMapUI();
      if (game.mode === 'charselect') renderCharacterSelectGrid();
    } catch (_) {
      if (ui.coopStatusPill) {
        ui.coopStatusPill.textContent = zh
          ? '⚠️ 连接失败，请用 http://localhost:8080/'
          : '⚠️ Connection failed — open http://localhost:8080/';
      }
    }
  }

  function updateCoopUI() {
    const zh = game.lang === 'zh';
    const c = game.coop;
    const friendCount = game.remotePlayers.length;

    if (ui.coopBarTitle) {
      ui.coopBarTitle.textContent = zh
        ? '🔗 联机房主链接 · 邀请好友加入小队（同时保留 AI 伙伴协战！）'
        : '🔗 Co-op Host Link · Friends Join Your Team + Keep AI Partner!';
    }
    if (ui.btnCreateHost) {
      ui.btnCreateHost.textContent = c.active
        ? (zh ? `🔗 房间 ${c.room}` : `🔗 Room ${c.room}`)
        : (zh ? '🔗 生成房主联机链接' : '🔗 Create Host Link');
    }
    if (ui.btnCopyHostCs) ui.btnCopyHostCs.textContent = zh ? '📋 复制局域网链接' : '📋 Copy LAN Link';
    if (ui.btnCopyLocalCs) ui.btnCopyLocalCs.textContent = zh ? '🖥️ 本机标签页链接' : '🖥️ Tab Link';
    if (ui.btnLeaveRoomCs) ui.btnLeaveRoomCs.textContent = zh ? '✕ 退出房间' : '✕ Leave';
    if (ui.btnLeaveCoop) ui.btnLeaveCoop.textContent = zh ? '🚪 退出本局并开始新局' : '🚪 Leave Match & Start New';
    if (ui.btnLeavePause) ui.btnLeavePause.textContent = zh ? '🚪 退出本局 / 新游戏' : '🚪 Leave Match';
    if (ui.btnLeaveEnd) ui.btnLeaveEnd.textContent = zh ? '🚪 退出并开始新局' : '🚪 Leave & New Match';
    if (ui.btnJoinRoom) ui.btnJoinRoom.textContent = zh ? '加入' : 'Join';
    if (ui.hostPopTitle) ui.hostPopTitle.textContent = zh ? '🔗 联机小队邀请链接 (含 AI 伙伴)' : '🔗 Co-op Host Link (+ AI Partner)';
    if (ui.hostPopLanLbl) ui.hostPopLanLbl.textContent = zh ? 'Wi-Fi / 局域网链接（发给手机/好友电脑）' : 'Wi-Fi / LAN Link (Friends & Phones)';
    if (ui.hostPopLocalLbl) ui.hostPopLocalLbl.textContent = zh ? '本机链接（在同电脑另一个标签页测试）' : 'Same-PC Link (Another Browser Tab)';
    if (ui.hostPopNote) {
      ui.hostPopNote.textContent = zh
        ? '好友打开链接即可选择传奇英雄加入你的 3D 小队，你的 AI 伙伴也会继续并肩作战！'
        : 'Friends open this link to join your 3D team while your AI Partner keeps fighting alongside everyone!';
    }

    if (c.active) {
      if (ui.coopLinkBox) ui.coopLinkBox.classList.remove('hidden');
      if (ui.coopLanUrl) ui.coopLanUrl.value = c.lanUrl;
      if (ui.coopJoinInline) ui.coopJoinInline.classList.add('hidden');
      if (ui.hostPopRoomBadge) ui.hostPopRoomBadge.textContent = `ROOM: ${c.room}`;
      const teamLabel = game.gameMode === 'pvp'
        ? (zh ? `自由乱斗: ${friendCount + 1} 名真人 · 共 ${game.pvp.redSize} 人` : `Free-For-All: ${friendCount + 1} Players · ${game.pvp.redSize} Total`)
        : (zh ? `小队: 你 + AI + ${friendCount} 名好友` : `Team: You + AI + ${friendCount} Friend${friendCount === 1 ? '' : 's'}`);
      if (ui.hostPopTeamBadge) ui.hostPopTeamBadge.textContent = teamLabel;
      if (ui.coopStatusPill) {
        ui.coopStatusPill.textContent = c.role === 'host'
          ? (zh ? `👑 房主 · ${teamLabel}` : `👑 Host · ${teamLabel}`)
          : (zh ? `⚔️ 已加入 ${c.room} · ${teamLabel}` : `⚔️ Joined ${c.room} · ${teamLabel}`);
      }
      if (ui.hostPopLanInput) ui.hostPopLanInput.value = c.lanUrl;
      if (ui.hostPopLocalInput) ui.hostPopLocalInput.value = c.localUrl;
      if (ui.btnHostHud) {
        ui.btnHostHud.classList.add('active');
        ui.btnHostHud.textContent = `🔗 ${c.room} (${friendCount + 1})`;
      }
      if (ui.btnStart) {
        if (game.gameMode === 'pvp') {
          ui.btnStart.textContent = c.role === 'guest'
            ? (zh ? `⚔️ 加入自由乱斗 (${c.room})` : `⚔️ JOIN FREE-FOR-ALL (${c.room})`)
            : (zh ? `⚔️ 开始 ${game.pvp.redSize} 人自由乱斗` : `⚔️ START ${game.pvp.redSize}-PLAYER FREE-FOR-ALL`);
        } else if (c.role === 'guest') {
          ui.btnStart.textContent = zh ? `🤝 加入小队出战 (${c.room})` : `🤝 JOIN CO-OP TEAM (${c.room})`;
        } else {
          ui.btnStart.textContent = t().startBtn;
        }
      }
    } else {
      if (ui.coopLinkBox) ui.coopLinkBox.classList.add('hidden');
      if (ui.coopJoinInline) ui.coopJoinInline.classList.remove('hidden');
      if (ui.coopStatusPill) {
        ui.coopStatusPill.textContent = game.gameMode === 'pvp'
          ? (zh ? `⚔️ ${game.pvp.redSize} 人自由乱斗` : `⚔️ ${game.pvp.redSize}-Fighter Free-For-All`)
          : (zh ? '单人 + AI 伙伴' : 'Solo + AI Partner');
      }
      if (ui.btnHostHud) {
        ui.btnHostHud.classList.remove('active');
        ui.btnHostHud.textContent = zh ? '🔗 联机' : '🔗 Host';
      }
      if (ui.btnStart) {
        ui.btnStart.textContent = game.gameMode === 'pvp'
          ? (zh ? `⚔️ 开始 ${game.pvp.redSize} 人自由乱斗` : `⚔️ START ${game.pvp.redSize}-FIGHTER FFA`)
          : t().startBtn;
      }
    }
    updatePvpAndMapUI();
  }

  function leaveCoopRoomOnly() {
    const c = game.coop;
    if (c.active && c.room && c.playerId) {
      const payload = JSON.stringify({ room: c.room, playerId: c.playerId });
      try {
        fetch(`${COOP_API_BASE}/api/room/leave`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      } catch (_) {}
    }
    c.active = false;
    c.role = 'solo';
    c.room = '';
    c.playerId = '';
    c.lanUrl = '';
    c.localUrl = '';
    c.pendingRoom = '';
    c.sinceSeq = 0;
    c.syncTimer = 0;
    c.syncing = false;
    c.outEvents = [];
    c.knownIds = new Set();
    c.reviveTimer = 0;
    game.remotePlayers = [];
    game.remoteUlts = [];
    if (ui.joinRoomInput) ui.joinRoomInput.value = '';
    if (ui.langJoinBanner) ui.langJoinBanner.classList.add('hidden');
    if (ui.hostPopover) ui.hostPopover.classList.add('hidden');
    // Remove ?room= from URL so starting a new match is completely clean!
    try {
      if (window.location.search && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch (_) {}
    updateCoopUI();
    renderHudTeamList();
  }

  function leaveMatchAndStartNew() {
    sfx.init();
    sfx.ringHit();
    if (document.pointerLockElement) document.exitPointerLock();
    leaveCoopRoomOnly();

    // Cleanly reset all battle entities so the next match starts 100% fresh!
    game.ultActive = 0;
    game.ultElapsed = 0;
    game.ultBolts = [];
    game.remoteUlts = [];
    game.remotePlayers = [];
    game.pvpBots = [];
    game.afterimages = [];
    game.bmw.bossIntroTimer = 0;
    game.bmw.slowMoTimer = 0;
    game.bmw.dodgeFlashTimer = 0;
    if (ui.bossIntroBanner) ui.bossIntroBanner.classList.add('hidden');
    if (ui.dodgeFlash) ui.dodgeFlash.classList.remove('active');
    game.enemies = [];
    game.spawnQueue = [];
    game.projectiles = [];
    game.playerProjectiles = [];
    game.slashes = [];
    game.trails = [];
    game.particles = [];
    game.ringsFx = [];
    game.texts = [];
    game.bubbles = [];
    game.player = null;
    game.ally = null;
    game.wave = 1;
    game.score = 0;
    game.combo = 0;
    game.synergy = 0;
    game.waveBannerTimer = 0;
    game.hitstop = 0;
    game.shake = 0;
    game.spectating = false;
    game.spectateTargetId = null;
    game.spectateTarget = null;
    game.killedById = null;
    game.killedByName = '';
    game.pvp.winnerId = '';
    game.pvp.winnerName = '';
    game.pvp.leaderboard = [];
    if (ui.spectatorHud) ui.spectatorHud.classList.add('hidden');
    if (ui.endLeaderboard) ui.endLeaderboard.classList.add('hidden');
    const bottomHud = document.querySelector('.hud-bottom');
    if (bottomHud) bottomHud.classList.remove('hidden');
    game.keys.clear();
    game.mouse.down = false;
    game.touch.attackHeld = false;

    openCharacterSelect();
  }

  let lastTeamRenderKey = '';
  function renderHudTeamList() {
    if (!ui.hudTeamList) return;
    if (!game.coop.active || game.remotePlayers.length === 0) {
      if (lastTeamRenderKey !== '') {
        ui.hudTeamList.innerHTML = '';
        lastTeamRenderKey = '';
      }
      return;
    }
    const key = game.remotePlayers.map((m) => `${m.id}:${m.heroId}:${Math.round(m.hp)}/${m.maxHp}:${m.name}`).join('|');
    if (key === lastTeamRenderKey) return;
    lastTeamRenderKey = key;

    ui.hudTeamList.innerHTML = '';
    for (const tm of game.remotePlayers) {
      const cfg = heroCfg(tm.heroId);
      const pct = clamp((tm.hp / Math.max(1, tm.maxHp)) * 100, 0, 100);
      const card = document.createElement('div');
      card.className = 'teammate-card';
      const roleTag = game.gameMode === 'pvp'
        ? (tm.hp <= 0 ? (game.lang === 'zh' ? '💀 已淘汰' : '💀 OUT') : (game.lang === 'zh' ? `⚔️ 对手 · ${Math.ceil(tm.hp)}` : `⚔️ RIVAL · ${Math.ceil(tm.hp)}`))
        : `${tm.role === 'host' ? (game.lang === 'zh' ? '房主' : 'HOST') : (game.lang === 'zh' ? '队友' : 'ALLY')} · ${Math.ceil(tm.hp)}/${tm.maxHp}`;
      card.innerHTML = `
        <div class="teammate-avatar" style="background:${cfg.avatarBg}">${cfg.icon}</div>
        <div class="teammate-info">
          <div class="teammate-header">
            <span>${tm.name || cfg.name[game.lang]}</span>
            <span class="teammate-role-tag">${roleTag}</span>
          </div>
          <div class="teammate-hp-track">
            <div class="teammate-hp-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
      ui.hudTeamList.appendChild(card);
    }
  }

  function buildHostWorldSnapshot() {
    const a = game.ally;
    return {
      mode: game.mode,
      wave: game.wave,
      maxWaves: game.maxWaves,
      endless: game.endless,
      score: game.score,
      combo: game.combo,
      synergy: Math.round(game.synergy),
      waveBannerText: game.waveBannerText,
      waveBannerTimer: Number(game.waveBannerTimer.toFixed(2)),
      ally: a ? {
        heroId: a.heroId,
        x: Math.round(a.x), y: Math.round(a.y),
        vx: Math.round(a.vx), vy: Math.round(a.vy),
        angle: Number(a.angle.toFixed(3)),
        swingAnim: Number(a.swingAnim.toFixed(2)),
        bobPhase: Number(a.bobPhase.toFixed(2)),
        wheelRot: Number(a.wheelRot.toFixed(2)),
        color: a.color, accent: a.accent,
        stateKey: a.stateKey,
        assistCd: Number(a.assistCd.toFixed(2)),
        assistCooldownMax: a.assistCooldownMax,
      } : null,
      enemies: game.enemies.slice(0, 42).map((e) => ({
        id: e.id,
        rosterId: e.rosterId,
        type: e.type,
        visualType: e.visualType,
        x: Math.round(e.x), y: Math.round(e.y),
        hp: Math.round(e.hp), maxHp: e.maxHp,
        radius: e.radius,
        angle: Number((e.angle || 0).toFixed(2)),
        phase: e.phase || 1,
        frostTimer: Number((e.frostTimer || 0).toFixed(2)),
        burnTimer: Number((e.burnTimer || 0).toFixed(2)),
        hitFlash: Number((e.hitFlash || 0).toFixed(2)),
        color: e.color, accent: e.accent,
        damage: e.damage,
      })),
      projectiles: game.projectiles.slice(0, 40).map((pr) => ({
        x: Math.round(pr.x), y: Math.round(pr.y),
        vx: Math.round(pr.vx), vy: Math.round(pr.vy),
        radius: pr.radius, color: pr.color, damage: pr.damage,
      })),
      ultBolts: game.ultBolts.slice(0, 24).map((b) => ({
        kind: b.kind, x: Math.round(b.x), y: Math.round(b.y),
        h: b.h || 48, life: Number(b.life.toFixed(2)), maxLife: b.maxLife,
      })),
      trails: game.trails.slice(0, 24).map((tr) => ({
        x: Math.round(tr.x), y: Math.round(tr.y),
        radius: tr.radius, life: Number(tr.life.toFixed(2)), maxLife: tr.maxLife,
        color: tr.color, accent: tr.accent,
      })),
      pvp: game.gameMode === 'pvp' ? {
        aliveCount: game.pvp.aliveCount,
        totalFighters: game.pvp.redSize,
        selectedMap: game.pvp.selectedMap,
        winnerId: game.pvp.winnerId,
        winnerName: game.pvp.winnerName,
        winnerHeroId: game.pvp.winnerHeroId,
        leaderboard: game.pvp.leaderboard,
        bots: game.pvpBots.slice(0, 28).map((b) => ({
          id: b.id, heroId: b.heroId, name: b.name, kills: b.kills || 0,
          x: Math.round(b.x), y: Math.round(b.y),
          angle: Number((b.angle || 0).toFixed(2)),
          hp: Math.round(b.hp), maxHp: b.maxHp,
          swingAnim: Number((b.swingAnim || 0).toFixed(2)),
        })),
      } : null,
    };
  }

  function applyCoopWorld(w) {
    if (!w) return;
    game.wave = w.wave || game.wave;
    game.maxWaves = w.maxWaves || game.maxWaves;
    game.endless = !!w.endless;
    game.score = w.score || 0;
    game.combo = w.combo || 0;
    if (game.ultActive <= 0 && typeof w.synergy === 'number') {
      game.synergy = Math.max(game.synergy, w.synergy);
    }
    if (w.waveBannerTimer > 0.5 && w.waveBannerText && w.waveBannerText !== game.waveBannerText) {
      game.waveBannerText = w.waveBannerText;
      game.waveBannerTimer = Math.max(game.waveBannerTimer, w.waveBannerTimer);
    }

    // Keep AI Partner synced in 3D for the Guest!
    if (w.ally) {
      if (!game.ally || game.ally.heroId !== w.ally.heroId) {
        game.ally = createAlly(w.ally.heroId);
        game.selectedAllyId = w.ally.heroId;
        if (game.player) applyHeroThemeToHUD();
      }
      game.ally.targetX = w.ally.x;
      game.ally.targetY = w.ally.y;
      game.ally.targetAngle = w.ally.angle;
      game.ally.vx = w.ally.vx || 0;
      game.ally.vy = w.ally.vy || 0;
      game.ally.swingAnim = w.ally.swingAnim || 0;
      game.ally.bobPhase = w.ally.bobPhase || 0;
      game.ally.wheelRot = w.ally.wheelRot || 0;
      game.ally.stateKey = w.ally.stateKey || 'stateEscort';
      game.ally.assistCd = w.ally.assistCd || 0;
      game.ally.assistCooldownMax = w.ally.assistCooldownMax || 9.2;
    }

    // Reconcile Enemies smoothly so 3D rigs interpolate without flicker!
    if (Array.isArray(w.enemies)) {
      const existing = new Map(game.enemies.map((e) => [e.id, e]));
      const nextEnemies = [];
      for (const se of w.enemies) {
        let e = existing.get(se.id);
        const rCfg = ENEMY_ROSTER[se.rosterId] || ENEMY_ROSTER.sea_yaksha;
        if (!e) {
          e = {
            id: se.id,
            rosterId: se.rosterId,
            type: se.type,
            visualType: se.visualType || rCfg.visual,
            nameObj: rCfg ? rCfg.name : { zh: '妖魔', en: 'Demon' },
            x: se.x, y: se.y,
            targetX: se.x, targetY: se.y,
            vx: 0, vy: 0,
            hp: se.hp, maxHp: se.maxHp,
            radius: se.radius || 18,
            angle: se.angle || 0,
            phase: se.phase || 1,
            animPhase: rand(0, 6),
            frostTimer: se.frostTimer || 0,
            burnTimer: se.burnTimer || 0,
            hitFlash: se.hitFlash || 0,
            color: se.color || rCfg.color,
            accent: se.accent || rCfg.accent,
            damage: se.damage || 12,
            windup: 0, windupMax: 0.6, windupAction: null,
          };
        } else {
          e.targetX = se.x;
          e.targetY = se.y;
          e.hp = se.hp;
          e.maxHp = se.maxHp;
          e.angle = se.angle || 0;
          e.phase = se.phase || 1;
          e.frostTimer = se.frostTimer || 0;
          e.burnTimer = se.burnTimer || 0;
          e.hitFlash = Math.max(e.hitFlash || 0, se.hitFlash || 0);
        }
        nextEnemies.push(e);
      }
      game.enemies = nextEnemies;
    }

    if (Array.isArray(w.projectiles)) {
      game.projectiles = w.projectiles.map((pr) => ({
        x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy,
        radius: pr.radius || 8, color: pr.color || '#ff4d6d',
        damage: pr.damage || 12, life: 1.5,
      }));
    }
    if (Array.isArray(w.ultBolts)) {
      const localBolts = game.ultBolts.filter((b) => !b.fromHost);
      const hostBolts = w.ultBolts.map((b) => ({
        kind: b.kind, x: b.x, y: b.y, h: b.h || 48,
        life: b.life || 0.25, maxLife: b.maxLife || 0.35, fromHost: true,
      }));
      game.ultBolts = localBolts.concat(hostBolts);
    }
    if (Array.isArray(w.trails)) {
      const localTrails = game.trails.filter((tr) => !tr.fromHost);
      const hostTrails = w.trails.map((tr) => ({
        x: tr.x, y: tr.y, radius: tr.radius || 32,
        life: tr.life || 1.0, maxLife: tr.maxLife || 2.0,
        tick: 99, damage: 0, element: 'fire', fromHost: true,
        color: tr.color || '#ff5a2a', accent: tr.accent || '#ffd166',
      }));
      game.trails = localTrails.concat(hostTrails);
    }
    if (w.pvp && game.gameMode === 'pvp') {
      if (typeof w.pvp.aliveCount === 'number') game.pvp.aliveCount = w.pvp.aliveCount;
      if (typeof w.pvp.totalFighters === 'number') game.pvp.redSize = w.pvp.totalFighters;
      if (w.pvp.selectedMap && w.pvp.selectedMap !== game.pvp.selectedMap) {
        game.pvp.selectedMap = w.pvp.selectedMap;
        if (window.Game3D && window.Game3D.setMapTheme) window.Game3D.setMapTheme(w.pvp.selectedMap);
      }
      if (Array.isArray(w.pvp.bots)) {
        const existing = new Map(game.pvpBots.map((b) => [b.id, b]));
        const nextBots = [];
        for (const sb of w.pvp.bots) {
          let b = existing.get(sb.id);
          const cfg = heroCfg(sb.heroId);
          if (!b) {
            b = {
              id: sb.id, heroId: sb.heroId, name: sb.name || `${cfg.name[game.lang]} (AI)`, kills: sb.kills || 0,
              x: sb.x, y: sb.y, targetX: sb.x, targetY: sb.y,
              vx: 0, vy: 0, angle: sb.angle || 0, targetAngle: sb.angle || 0,
              hp: sb.hp, maxHp: sb.maxHp, radius: 20,
              swingAnim: sb.swingAnim || 0, swingDir: 1, bobPhase: rand(0, 6), wheelRot: 0,
              color: cfg.color, accent: cfg.accent, element: cfg.element,
              ribbonA: createRibbon(sb.x, sb.y, 8), ribbonB: createRibbon(sb.x, sb.y, 7),
            };
          } else {
            b.name = sb.name || b.name;
            b.kills = sb.kills || 0;
            b.targetX = sb.x; b.targetY = sb.y; b.targetAngle = sb.angle || 0;
            b.hp = sb.hp; b.maxHp = sb.maxHp; b.swingAnim = Math.max(b.swingAnim, sb.swingAnim || 0);
          }
          nextBots.push(b);
        }
        game.pvpBots = nextBots;
      }
      if (w.pvp.winnerName && !game.pvp.winnerName) {
        finishFfaMatch(w.pvp.winnerId || '', w.pvp.winnerName, w.pvp.winnerHeroId || 'nezha', w.pvp.leaderboard || []);
      }
    }
  }

  function handleRemoteEvent(evItem) {
    const ev = evItem.data;
    if (!ev || !ev.type) return;
    const isHost = game.coop.role === 'host';
    const sender = game.remotePlayers.find((m) => m.id === evItem.fromId);

    if (ev.type === 'attack') {
      game.slashes.push({
        x: ev.x, y: ev.y, angle: ev.angle,
        radius: ev.range || 100, arc: ev.arc || 1.55,
        color: ev.color || '#48f5a8', accent: ev.accent || '#ffffff',
        isFinisher: !!ev.isFinisher, life: 0.2, maxLife: 0.2,
      });
      const tipX = ev.x + Math.cos(ev.angle) * (ev.range || 100) * 0.75;
      const tipY = ev.y + Math.sin(ev.angle) * (ev.range || 100) * 0.75;
      spawnParticles(tipX, tipY, ev.isFinisher ? 12 : 6, ev.accent || '#fff', 50, 190, 2.5, 5, 0.32);

      if (isHost) {
        const range = ev.range || 100;
        const arc = ev.arc || 1.55;
        for (const e of game.enemies) {
          if (e.hp <= 0) continue;
          const d = dist(ev.x, ev.y, e.x, e.y);
          if (d <= range + e.radius) {
            const toE = Math.atan2(e.y - ev.y, e.x - ev.x);
            if (Math.abs(angleDiff(ev.angle, toE)) <= arc * 0.62 || d < 40 + e.radius) {
              damageEnemy(e, ev.dmg || 25, ev.element || 'fire', 'ally', toE, ev.kb || 150);
            }
          }
        }
      }
    } else if (ev.type === 'skill1' || ev.type === 'ai_skill') {
      const ownerEnt = ev.type === 'ai_skill' ? (game.ally || { x: ev.x, y: ev.y }) : (sender || { x: ev.x, y: ev.y });
      const ang = ev.angle || 0;
      const dealDmg = isHost && ev.type === 'skill1';
      const pTag = (game.gameMode === 'pvp' && ev.type === 'skill1') ? 'remote_pvp' : 'ally';
      const pOwnerId = ev.type === 'skill1' ? evItem.fromId : 'ally';
      const pOwnerName = ev.type === 'skill1' ? (evItem.name || (sender ? sender.name : 'Legend')) : 'Ally';
      sfx.skillThrow();
      spawnParticles(ev.x + Math.cos(ang) * 24, ev.y + Math.sin(ang) * 24, 14, ev.accent || '#ffe066', 50, 220, 2.5, 5.5, 0.35);
      if (sender && ev.type === 'skill1') {
        const cfg = heroCfg(ev.heroId);
        addBubble(sender, `${cfg.skills.skill1.icon} ${cfg.skills.skill1[game.lang]}!`, ev.color || cfg.color, 1.5);
      }
      if (ev.s1Mode === 'wave_slash' || ev.s1Mode === 'dragon_slash' || ev.s1Mode === 'solar_fan') {
        const cnt = ev.s1Mode === 'dragon_slash' ? 3 : ev.s1Mode === 'solar_fan' ? 5 : 4;
        for (let i = 0; i < cnt; i++) {
          const a = ang + (i - (cnt - 1) / 2) * 0.2;
          game.playerProjectiles.push({
            mode: ev.s1Mode, heroId: ev.heroId, owner: ownerEnt, ownerId: pOwnerId, ownerName: pOwnerName, sourceTag: pTag,
            x: ev.x + Math.cos(a) * 26, y: ev.y + Math.sin(a) * 26,
            vx: Math.cos(a) * 730, vy: Math.sin(a) * 730,
            radius: ev.s1Mode === 'dragon_slash' ? 26 : 20, damage: dealDmg ? (ev.dmg || 24) : 0,
            element: ev.element || 'light', color: ev.color || '#ffd84d', accent: ev.accent || '#fff7cc',
            bouncesLeft: 1, returning: false, age: 0, maxAge: 0.56, hitCooldowns: new Map(), spin: a,
          });
        }
      } else if (ev.s1Mode === 'thunder_blast' || ev.s1Mode === 'soul_orb') {
        game.playerProjectiles.push({
          mode: ev.s1Mode, heroId: ev.heroId, owner: ownerEnt, ownerId: pOwnerId, ownerName: pOwnerName, sourceTag: pTag,
          x: ev.x + Math.cos(ang) * 26, y: ev.y + Math.sin(ang) * 26,
          vx: Math.cos(ang) * 680, vy: Math.sin(ang) * 680,
          radius: 20, damage: dealDmg ? (ev.dmg || 38) : 0,
          element: ev.element || 'lightning', color: ev.color || '#ffe04d', accent: ev.accent || '#7ce8ff',
          bouncesLeft: 1, returning: false, age: 0, maxAge: 0.9, hitCooldowns: new Map(), spin: 0,
        });
      } else {
        game.playerProjectiles.push({
          mode: 'boomerang', heroId: ev.heroId, owner: ownerEnt, ownerId: pOwnerId, ownerName: pOwnerName, sourceTag: pTag,
          x: ev.x + Math.cos(ang) * 24, y: ev.y + Math.sin(ang) * 24,
          vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
          radius: 18, damage: dealDmg ? (ev.dmg || 28) : 0,
          element: ev.element || 'fire', color: ev.color || '#ffd166', accent: ev.accent || '#ffffff',
          bouncesLeft: ev.bounces || 3, returning: false, age: 0, maxAge: 2.5, hitCooldowns: new Map(), spin: 0,
        });
      }
    } else if (ev.type === 'dash') {
      spawnRingFx(ev.x, ev.y, 52, ev.color || '#66eeff', 0.28, 3.5);
      spawnParticles(ev.x, ev.y, 14, ev.accent || '#ffffff', 60, 210, 2.5, 5.5, 0.4);
    } else if (ev.type === 'vfx_burst') {
      const rad = ev.rad || 140;
      spawnRingFx(ev.x, ev.y, rad, ev.color || '#ffe066', 0.42, 6);
      spawnRingFx(ev.x, ev.y, rad * 0.65, ev.accent || '#7ce8ff', 0.32, 4);
      spawnParticles(ev.x, ev.y, 22, ev.color || '#ffe066', 70, 290, 3, 6, 0.48);
      if (ev.kind === 'thunder') {
        game.ultBolts.push({ kind: 'lightning', x: ev.x, y: ev.y, life: 0.28, maxLife: 0.28 });
      }
      sfx.shatter();
    } else if (ev.type === 'allyAssist') {
      const aHeroId = ev.heroId || (game.ally ? game.ally.heroId : 'aobing');
      const aCfg = heroCfg(aHeroId);
      if (isHost) {
        triggerAllyAssist(true);
      } else if (game.player) {
        game.player.shield = Math.min(85, game.player.shield + 42);
        game.player.shieldTimer = 7.5;
        game.player.hp = Math.min(game.player.maxHp, game.player.hp + 15);
        sfx.shield();
      }
      // Show full signature AI Assist VFX at the trigger location for everyone on the server!
      spawnRingFx(ev.x, ev.y, 220, ev.color || aCfg.color, 0.55, 7);
      spawnRingFx(ev.x, ev.y, 145, ev.accent || aCfg.accent, 0.4, 4);
      spawnParticles(ev.x, ev.y, 32, ev.color || aCfg.color, 90, 300, 3, 6.5, 0.55);
      spawnText(ev.x, ev.y - 44, `${aCfg.icon} ${aCfg.name[game.lang]} ASSIST!`, ev.accent || '#9bf6ff', 17, true);
      if (aHeroId === 'aobing') {
        for (let k = 0; k < 7; k++) {
          const sa = (k / 7) * Math.PI * 2;
          game.ultBolts.push({ kind: 'spire', x: ev.x + Math.cos(sa) * 115, y: ev.y + Math.sin(sa) * 115, h: rand(38, 60), life: 0.65, maxLife: 0.65 });
        }
      } else if (aHeroId === 'zeus' || aHeroId === 'thor' || aHeroId === 'wukong' || aHeroId === 'yangjian') {
        for (let k = 0; k < 4; k++) {
          const la = (k / 4) * Math.PI * 2 + 0.4;
          game.ultBolts.push({ kind: 'lightning', x: ev.x + Math.cos(la) * 145, y: ev.y + Math.sin(la) * 145, life: 0.36, maxLife: 0.36 });
        }
      }
    } else if (ev.type === 'pvp_hit') {
      // Another player or AI Legend attacked YOU directly in Free-For-All!
      if (game.gameMode === 'pvp' && ev.targetId === game.coop.playerId) {
        applyPvpHitToLocalPlayer(
          ev.dmg || 22,
          ev.angle || 0,
          ev.kb || 180,
          ev.killerId || evItem.fromId || '',
          ev.fromName || evItem.name || 'Rival'
        );
      }
    } else if (ev.type === 'pvp_bot_hit') {
      // Guest damaged an AI Legend Warrior on the Host!
      if (isHost && game.gameMode === 'pvp') {
        const bot = game.pvpBots.find((b) => b.id === ev.botId && b.hp > 0);
        if (bot) damagePvpBot(bot, ev.dmg || 25, ev.angle || 0, ev.kb || 160, evItem.fromId, evItem.name || 'Player');
      }
    } else if (ev.type === 'pvp_player_ko') {
      // A remote friend was eliminated in Free-For-All!
      if (game.gameMode === 'pvp') {
        const victim = game.remotePlayers.find((m) => m.id === evItem.fromId);
        if (victim) {
          victim.hp = 0;
          victim.lastKillerId = ev.killerId || '';
          victim.lastKillerName = ev.killerName || 'Rival';
        }
        if (ev.killerId && ev.killerId === getLocalFighterId()) {
          game.kills++;
          game.score += 180;
          addSynergy(18);
          spawnText(game.player ? game.player.x : WORLD.w / 2, (game.player ? game.player.y : WORLD.h / 2) - 44, `💀 +1 KILL (${evItem.name || 'Rival'})`, '#ffe066', 18, true);
        }
        if (isHost) {
          recordFfaElimination(
            evItem.fromId,
            evItem.name || (victim ? victim.name : 'Player'),
            evItem.heroId || (victim ? victim.heroId : 'thor'),
            true,
            ev.killerId || '',
            ev.killerName || 'Rival'
          );
        }
      }
    } else if (ev.type === 'ult') {
      // FULL SERVER-WIDE 3D ULTIMATE! Every player sees the entire 3D ultimate rig, bolts, particles & callout!
      const uCfg = heroCfg(ev.heroId);
      const maxDur = ev.maxDur || (ev.ultStyle === 'excalibur' ? 2.2 : ev.ultStyle === 'celestial_beam' ? 2.8 : 2.6);
      sfx.ultimate();
      addShake(14);
      spawnRingFx(ev.x, ev.y, 420, ev.color || uCfg.color, 0.72, 8);
      spawnRingFx(ev.x, ev.y, 320, ev.accent || uCfg.accent, 0.58, 5);
      spawnParticles(ev.x, ev.y, 36, ev.accent || '#ffffff', 90, 340, 3, 6.5, 0.58);

      const casterName = evItem.name || (sender ? sender.name : uCfg.name[game.lang]);
      game.waveBannerText = game.lang === 'zh'
        ? `${uCfg.ultSymbol} ${casterName} 释放终极技 · ${uCfg.skills.ult.zh}！`
        : `${uCfg.ultSymbol} ${casterName} UNLEASHED ${uCfg.skills.ult.en.toUpperCase()}!`;
      game.waveBannerTimer = 2.6;
      if (sender) {
        addBubble(sender, uCfg.quotes.ult[game.lang], ev.color || uCfg.color, 2.6);
      }

      game.remoteUlts.push({
        fromId: evItem.fromId,
        heroId: ev.heroId,
        ultStyle: ev.ultStyle || uCfg.ultStyle,
        x: ev.x,
        y: ev.y,
        angle: ev.angle || 0,
        elapsed: 0,
        life: maxDur,
        maxDur,
        pulseTimer: (ev.ultStyle === 'celestial_beam') ? 0.45 : (ev.ultStyle === 'excalibur') ? 0.34 : 0.08,
        color: ev.color || uCfg.color,
        accent: ev.accent || uCfg.accent,
        mult: ev.mult || 1,
      });
    }
  }

  function updateRemoteUlts(dt) {
    if (!game.remoteUlts || game.remoteUlts.length === 0) return;
    const isHost = game.coop.role === 'host';
    for (let i = game.remoteUlts.length - 1; i >= 0; i--) {
      const ru = game.remoteUlts[i];
      ru.life -= dt;
      ru.elapsed += dt;
      ru.pulseTimer -= dt;
      if (ru.life <= 0) {
        game.remoteUlts.splice(i, 1);
        continue;
      }

      // Track caster's live position & aim angle in real time!
      const caster = game.remotePlayers.find((m) => m.id === ru.fromId);
      if (caster) {
        ru.x = caster.x;
        ru.y = caster.y;
        if (ru.ultStyle === 'celestial_beam') {
          ru.angle += angleDiff(ru.angle, caster.angle) * Math.min(1, dt * 6);
        }
      }

      // Rich ambient 3D particles for every remote teammate's ultimate
      if (Math.random() < 0.72) {
        const ang = rand(0, Math.PI * 2);
        const r = rand(40, 320);
        spawnParticles(ru.x + Math.cos(ang) * r, ru.y + Math.sin(ang) * r, 2, Math.random() < 0.55 ? ru.color : ru.accent, 30, 150, 2.5, 5.5, 0.4);
      }

      if (ru.pulseTimer > 0) continue;
      ru.pulseTimer = (ru.ultStyle === 'excalibur') ? 0.46 : (ru.ultStyle === 'celestial_beam') ? 0.26 : 0.34;

      const style = ru.ultStyle;
      // Visual pulse rings, lightning bolts & ice spires visible to EVERY player on the server!
      if (style === 'frost') {
        spawnRingFx(ru.x, ru.y, 355, '#6cf2ff', 0.42, 6);
        for (let k = 0; k < 4; k++) {
          const aSp = rand(0, Math.PI * 2), rSp = rand(80, 310);
          game.ultBolts.push({ kind: 'spire', x: ru.x + Math.cos(aSp) * rSp, y: ru.y + Math.sin(aSp) * rSp, h: rand(34, 62), life: 0.42, maxLife: 0.42 });
        }
      } else if (style === 'ragnarok' || style === 'olympus' || style === 'sage') {
        spawnRingFx(ru.x, ru.y, 360, ru.color, 0.38, 6);
        for (let k = 0; k < 4; k++) {
          const la = rand(0, Math.PI * 2), lr = rand(70, 360);
          game.ultBolts.push({ kind: 'lightning', x: ru.x + Math.cos(la) * lr, y: ru.y + Math.sin(la) * lr, life: 0.28, maxLife: 0.28 });
        }
      } else if (style === 'excalibur') {
        spawnRingFx(ru.x + Math.cos(ru.angle) * 200, ru.y + Math.sin(ru.angle) * 200, 310, '#ffe066', 0.44, 7);
      } else if (style === 'celestial_beam') {
        spawnRingFx(ru.x + Math.cos(ru.angle) * 80, ru.y + Math.sin(ru.angle) * 80, 165, '#ffe27a', 0.3, 6);
      } else {
        spawnRingFx(ru.x, ru.y, 365, ru.color, 0.42, 6);
      }

      // Host applies full authoritative damage for the player's ultimate!
      if (isHost) {
        const mult = ru.mult || 1;
        if (game.gameMode === 'pvp') {
          hitPvpTargetsInRadius(ru.x, ru.y, 380, 36 * mult, 230, ru.fromId, caster ? caster.name : 'Legend');
        }
        if (style === 'celestial_beam') {
          const x2 = ru.x + Math.cos(ru.angle) * 820, y2 = ru.y + Math.sin(ru.angle) * 820;
          for (const e of game.enemies) {
            if (e.hp > 0 && (pointToSegmentDist(e.x, e.y, ru.x, ru.y, x2, y2) <= 98 + e.radius || dist(ru.x, ru.y, e.x, e.y) <= 170 + e.radius)) {
              damageEnemy(e, 34 * mult, 'lightning', 'ult', ru.angle, 210, true);
            }
          }
        } else if (style === 'excalibur') {
          for (const e of game.enemies) {
            if (e.hp <= 0) continue;
            const d = dist(ru.x, ru.y, e.x, e.y);
            const toE = Math.atan2(e.y - ru.y, e.x - ru.x);
            if (d <= 240 + e.radius || (d <= 700 + e.radius && Math.abs(angleDiff(ru.angle, toE)) <= 0.82)) {
              damageEnemy(e, 68 * mult, 'shatter', 'ult', toE, 460, true);
            }
          }
          game.projectiles = [];
        } else {
          const rad = style === 'solar_eclipse' ? 420 : 375;
          for (const e of game.enemies) {
            if (e.hp > 0 && dist(ru.x, ru.y, e.x, e.y) <= rad + e.radius) {
              const ang = style === 'pyramid_judgment' ? Math.atan2(ru.y - e.y, ru.x - e.x) : Math.atan2(e.y - ru.y, e.x - ru.x);
              e.stunTimer = Math.max(e.stunTimer, 0.65);
              damageEnemy(e, 36 * mult, 'shatter', 'ult', ang, style === 'pyramid_judgment' ? 140 : 230, true);
            }
          }
          if (style === 'aegis_dome') {
            game.projectiles = [];
            if (game.player) {
              game.player.hp = Math.min(game.player.maxHp, game.player.hp + 6);
              game.player.shield = Math.min(95, game.player.shield + 10);
            }
          }
        }
      }
    }
  }

  function updateCoop(dt) {
    const c = game.coop;
    if (!c.active || !c.room || !c.playerId) return;
    c.syncTimer -= dt;
    if (c.syncTimer > 0 || c.syncing) return;
    c.syncTimer = 0.068; // ~15 Hz smooth LAN/local sync
    c.syncing = true;

    const p = game.player;
    const eventsToSend = c.outEvents.splice(0, 20);
    const body = {
      room: c.room,
      playerId: c.playerId,
      name: getLocalDisplayName(),
      heroId: p ? p.heroId : game.selectedHeroId,
      team: 'red',
      mapVote: game.pvp.myMapVote,
      gameMode: c.role === 'host' ? game.gameMode : undefined,
      redSize: c.role === 'host' ? game.pvp.redSize : undefined,
      blueSize: c.role === 'host' ? game.pvp.redSize : undefined,
      sinceSeq: c.sinceSeq,
      events: eventsToSend,
      player: p ? {
        x: Math.round(p.x), y: Math.round(p.y),
        vx: Math.round(p.vx), vy: Math.round(p.vy),
        angle: Number(p.angle.toFixed(3)),
        hp: Math.round(p.hp), maxHp: p.maxHp,
        shield: Math.round(p.shield),
        kills: game.kills,
        specialTimer: Number((p.specialTimer || 0).toFixed(2)),
        swingAnim: Number(p.swingAnim.toFixed(2)),
        swingDir: p.swingDir || 1,
        bobPhase: Number(p.bobPhase.toFixed(2)),
        wheelRot: Number(p.wheelRot.toFixed(2)),
        color: p.color, accent: p.accent, element: p.element,
      } : null,
      world: (c.role === 'host' && p && (game.mode === 'playing' || (game.gameMode === 'pvp' && game.pvp.winnerName))) ? buildHostWorldSnapshot() : null,
    };

    fetch(`${COOP_API_BASE}/api/room/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((r) => r.json())
      .then((res) => {
        c.syncing = false;
        if (!res || !res.ok) return;
        c.role = res.role || c.role;
        if (typeof res.nextSeq === 'number') c.sinceSeq = res.nextSeq;
        if (res.gameMode && c.role !== 'host') game.gameMode = res.gameMode;
        if (res.redSize && c.role !== 'host') game.pvp.redSize = clamp(res.redSize, 2, 99);
        if (res.mapVotes) game.pvp.mapVotes = res.mapVotes;
        if (res.selectedMap && res.selectedMap !== game.pvp.selectedMap) {
          game.pvp.selectedMap = res.selectedMap;
          if (window.Game3D && window.Game3D.setMapTheme) window.Game3D.setMapTheme(res.selectedMap);
        }

        // Reconcile remote human teammates
        const prevMap = new Map(game.remotePlayers.map((m) => [m.id, m]));
        const nextList = [];
        for (const tm of (res.teammates || [])) {
          const st = tm.state || {};
          const cfg = heroCfg(tm.heroId || 'thor');
          let cur = prevMap.get(tm.id);
          if (!cur) {
            cur = {
              id: tm.id,
              name: tm.name || cfg.name[game.lang],
              heroId: tm.heroId || 'thor',
              role: tm.role || 'guest',
              team: tm.team || 'red',
              x: st.x != null ? st.x : WORLD.w * 0.5,
              y: st.y != null ? st.y : WORLD.h * 0.5,
              targetX: st.x != null ? st.x : WORLD.w * 0.5,
              targetY: st.y != null ? st.y : WORLD.h * 0.5,
              vx: 0, vy: 0,
              angle: st.angle || 0,
              targetAngle: st.angle || 0,
              hp: st.hp != null ? st.hp : cfg.stats.hp,
              maxHp: st.maxHp || cfg.stats.hp,
              shield: st.shield || 0,
              kills: st.kills || 0,
              specialTimer: st.specialTimer || 0,
              swingAnim: 0, swingDir: 1, bobPhase: 0, wheelRot: 0,
              color: cfg.color, accent: cfg.accent, element: cfg.element,
              ribbonA: createRibbon(WORLD.w * 0.5, WORLD.h * 0.5, 9),
              ribbonB: createRibbon(WORLD.w * 0.5, WORLD.h * 0.5, 8),
            };
            if (!c.knownIds.has(tm.id)) {
              c.knownIds.add(tm.id);
              if (game.mode === 'playing') {
                sfx.ringHit();
                game.waveBannerText = game.lang === 'zh'
                  ? `🎉 ${cur.name} (${cfg.name.zh}) 加入小队！(AI 伙伴继续协战)`
                  : `🎉 ${cur.name} (${cfg.name.en}) joined your team! (AI Partner Active)`;
                game.waveBannerTimer = 2.8;
              }
            }
          } else {
            cur.name = tm.name || cur.name;
            cur.heroId = tm.heroId || cur.heroId;
            cur.role = tm.role || cur.role;
            cur.team = tm.team || cur.team;
            cur.color = cfg.color;
            cur.accent = cfg.accent;
            if (st.x != null) cur.targetX = st.x;
            if (st.y != null) cur.targetY = st.y;
            if (st.vx != null) cur.vx = st.vx;
            if (st.vy != null) cur.vy = st.vy;
            if (st.angle != null) cur.targetAngle = st.angle;
            if (st.hp != null) cur.hp = st.hp;
            if (st.maxHp != null) cur.maxHp = st.maxHp;
            if (st.shield != null) cur.shield = st.shield;
            if (st.kills != null) cur.kills = st.kills;
            if (st.specialTimer != null) cur.specialTimer = st.specialTimer;
            if (st.swingAnim != null) cur.swingAnim = st.swingAnim;
            if (st.swingDir != null) cur.swingDir = st.swingDir;
            if (st.bobPhase != null) cur.bobPhase = st.bobPhase;
            if (st.wheelRot != null) cur.wheelRot = st.wheelRot;
          }
          nextList.push(cur);
        }
        game.remotePlayers = nextList;

        if (Array.isArray(res.events)) {
          for (const evItem of res.events) handleRemoteEvent(evItem);
        }
        if (c.role === 'guest' && res.world && (game.mode === 'playing' || game.spectating)) {
          applyCoopWorld(res.world);
        }
        updateCoopUI();
      })
      .catch(() => {
        c.syncing = false;
      });
  }

  function interpolateRemotePlayers(dt) {
    const f = Math.min(1, dt * 15);
    for (const tm of game.remotePlayers) {
      tm.x = lerp(tm.x, tm.targetX != null ? tm.targetX : tm.x, f);
      tm.y = lerp(tm.y, tm.targetY != null ? tm.targetY : tm.y, f);
      tm.angle += angleDiff(tm.angle, tm.targetAngle != null ? tm.targetAngle : tm.angle) * f;
      if (tm.swingAnim > 0) tm.swingAnim = Math.max(0, tm.swingAnim - dt);
      tm.bobPhase += dt * 6;
      tm.wheelRot += dt * 8;
    }
  }

  function interpolateGuestWorld(dt) {
    const f = Math.min(1, dt * 14);
    if (game.ally && game.ally.targetX != null) {
      game.ally.x = lerp(game.ally.x, game.ally.targetX, f);
      game.ally.y = lerp(game.ally.y, game.ally.targetY, f);
      game.ally.angle += angleDiff(game.ally.angle, game.ally.targetAngle || 0) * f;
      game.ally.bobPhase += dt * 6;
    }
    for (const e of game.enemies) {
      if (e.targetX != null) {
        e.x = lerp(e.x, e.targetX, f);
        e.y = lerp(e.y, e.targetY, f);
      }
      e.animPhase += dt * 5;
      if (e.hitFlash > 0) e.hitFlash -= dt;
    }
    for (const pr of game.projectiles) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
    }
  }

  function updateGuestHazards(dt) {
    const p = game.player;
    if (!p) return;
    if (game.coop.reviveTimer > 0) {
      game.coop.reviveTimer -= dt;
      if (game.coop.reviveTimer <= 0) {
        p.hp = p.maxHp;
        p.iFrames = 2.0;
        const hostTm = game.remotePlayers.find((m) => m.role === 'host') || game.remotePlayers[0];
        if (hostTm) {
          p.x = clamp(hostTm.x + 55, WORLD.pad, WORLD.w - WORLD.pad);
          p.y = clamp(hostTm.y + 55, WORLD.pad, WORLD.h - WORLD.pad);
        }
        spawnRingFx(p.x, p.y, 120, '#66ffb8', 0.5, 6);
        spawnText(p.x, p.y - 40, game.lang === 'zh' ? '✨ 重返小队战场!' : '✨ TEAM REVIVED!', '#8fffd2', 18, true);
      }
      return;
    }
    if (p.iFrames > 0) return;

    for (const pr of game.projectiles) {
      if (dist(p.x, p.y, pr.x, pr.y) < p.radius + (pr.radius || 8)) {
        damageGuestLocal(pr.damage || 12);
        return;
      }
    }
    for (const e of game.enemies) {
      if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) < p.radius + e.radius + 4) {
        damageGuestLocal(e.damage || 10);
        return;
      }
    }
  }

  function damageGuestLocal(amount) {
    const p = game.player;
    if (!p || p.iFrames > 0) return;
    p.iFrames = 0.65 + (p.iFrameBonus || 0);
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, amount);
      p.shield -= absorbed;
      amount -= absorbed;
      spawnText(p.x, p.y - 34, t().shieldPop(Math.round(absorbed)), '#8ef4ff', 14, true);
    }
    if (amount > 0) {
      p.hp = Math.max(0, p.hp - amount);
      sfx.hit();
      addShake(7);
      spawnText(p.x, p.y - 30, `-${Math.round(amount)}`, '#ff5c6c', 16, true);
      if (p.hp <= 0) {
        game.coop.reviveTimer = 3.5;
        spawnText(p.x, p.y - 48, game.lang === 'zh' ? '3.5秒后在队友身边复活...' : 'Respawning by teammate in 3.5s...', '#ffe28a', 16, true);
      }
    }
  }

  // Co-op Host Link Button Listeners
  if (ui.btnCreateHost) {
    ui.btnCreateHost.addEventListener('click', () => {
      sfx.init();
      if (!game.coop.active) createCoopRoom(false);
      else copyTextToClipboard(game.coop.lanUrl, ui.btnCopyHostCs);
    });
  }
  if (ui.btnCopyHostCs) {
    ui.btnCopyHostCs.addEventListener('click', () => copyTextToClipboard(game.coop.lanUrl, ui.btnCopyHostCs));
  }
  if (ui.btnCopyLocalCs) {
    ui.btnCopyLocalCs.addEventListener('click', () => copyTextToClipboard(game.coop.localUrl, ui.btnCopyLocalCs));
  }
  if (ui.btnJoinRoom) {
    ui.btnJoinRoom.addEventListener('click', () => {
      sfx.init();
      joinCoopRoom(ui.joinRoomInput ? ui.joinRoomInput.value : '');
    });
  }
  if (ui.btnHostHud) {
    ui.btnHostHud.addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.init();
      if (document.pointerLockElement) document.exitPointerLock();
      if (!game.coop.active) {
        createCoopRoom(true);
      } else if (ui.hostPopover) {
        ui.hostPopover.classList.toggle('hidden');
        updateCoopUI();
      }
    });
  }
  if (ui.btnCloseHostPop) {
    ui.btnCloseHostPop.addEventListener('click', () => {
      if (ui.hostPopover) ui.hostPopover.classList.add('hidden');
    });
  }
  if (ui.btnCopyLanHud) {
    ui.btnCopyLanHud.addEventListener('click', () => copyTextToClipboard(game.coop.lanUrl, ui.btnCopyLanHud));
  }
  if (ui.btnCopyLocalHud) {
    ui.btnCopyLocalHud.addEventListener('click', () => copyTextToClipboard(game.coop.localUrl, ui.btnCopyLocalHud));
  }
  if (ui.btnLeaveRoomCs) {
    ui.btnLeaveRoomCs.addEventListener('click', () => {
      sfx.init();
      sfx.ringHit();
      leaveCoopRoomOnly();
    });
  }
  if (ui.btnLeaveHud) {
    ui.btnLeaveHud.addEventListener('click', (e) => {
      e.stopPropagation();
      leaveMatchAndStartNew();
    });
  }
  if (ui.btnLeaveCoop) {
    ui.btnLeaveCoop.addEventListener('click', () => leaveMatchAndStartNew());
  }
  if (ui.btnLeavePause) {
    ui.btnLeavePause.addEventListener('click', () => leaveMatchAndStartNew());
  }
  if (ui.btnLeaveEnd) {
    ui.btnLeaveEnd.addEventListener('click', () => leaveMatchAndStartNew());
  }
  window.addEventListener('beforeunload', () => {
    const c = game.coop;
    if (c.active && c.room && c.playerId && navigator.sendBeacon) {
      navigator.sendBeacon(
        `${COOP_API_BASE}/api/room/leave`,
        new Blob([JSON.stringify({ room: c.room, playerId: c.playerId })], { type: 'application/json' })
      );
    }
  });

  // ============================================================================
  // FREE-FOR-ALL (2–99 FIGHTERS), KILLER SPECTATING, LEADERBOARD & MAP VOTING
  // ============================================================================
  function syncRoomSettingsToServer() {
    const c = game.coop;
    if (!c.active || !c.room || !c.playerId) {
      game.pvp.mapVotes = { east_sea: 0, volcano: 0, glacier: 0, desert: 0 };
      game.pvp.mapVotes[game.pvp.myMapVote] = 1;
      game.pvp.selectedMap = game.pvp.myMapVote;
      if (window.Game3D && window.Game3D.setMapTheme) window.Game3D.setMapTheme(game.pvp.selectedMap);
      updatePvpAndMapUI();
      return;
    }
    fetch(`${COOP_API_BASE}/api/room/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        room: c.room,
        playerId: c.playerId,
        team: 'red',
        mapVote: game.pvp.myMapVote,
        gameMode: game.gameMode,
        redSize: clamp(game.pvp.redSize || 10, 2, 99),
        blueSize: clamp(game.pvp.redSize || 10, 2, 99),
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (!res || !res.ok) return;
        if (res.mapVotes) game.pvp.mapVotes = res.mapVotes;
        if (res.selectedMap) {
          game.pvp.selectedMap = res.selectedMap;
          if (window.Game3D && window.Game3D.setMapTheme) window.Game3D.setMapTheme(res.selectedMap);
        }
        updatePvpAndMapUI();
      })
      .catch(() => {});
  }

  function updatePvpAndMapUI() {
    const zh = game.lang === 'zh';
    const isPvp = game.gameMode === 'pvp';
    if (ui.btnModeCoop) {
      ui.btnModeCoop.classList.toggle('active', !isPvp);
      ui.btnModeCoop.textContent = zh ? '🌊 合作守波' : '🌊 Co-op Waves';
    }
    if (ui.btnModePvp) {
      ui.btnModePvp.classList.toggle('active', isPvp);
      ui.btnModePvp.textContent = zh ? '⚔️ 好友自由乱斗 (FFA)' : '⚔️ Free-For-All (Friends)';
    }
    if (ui.pvpSetupBar) ui.pvpSetupBar.classList.toggle('hidden', !isPvp);
    if (ui.pvpSizeLbl) ui.pvpSizeLbl.textContent = zh ? '自由乱斗总人数 (2–99):' : 'Total FFA Fighters (2–99):';
    if (ui.pvpRedSizeInput && document.activeElement !== ui.pvpRedSizeInput) {
      ui.pvpRedSizeInput.value = String(clamp(game.pvp.redSize || 10, 2, 99));
    }

    if (ui.mapVoteTitle) ui.mapVoteTitle.textContent = zh ? '🗺️ 投票选择 3D 决战地图:' : '🗺️ Vote for 3D Battle Map:';
    const winMap = BATTLE_MAPS[game.pvp.selectedMap] || BATTLE_MAPS.east_sea;
    if (ui.mapWinnerBadge) {
      ui.mapWinnerBadge.textContent = zh
        ? `当前领先: ${winMap.icon} ${winMap.name.zh}`
        : `Winning: ${winMap.icon} ${winMap.name.en}`;
    }
    for (const mapId of Object.keys(BATTLE_MAPS)) {
      const m = BATTLE_MAPS[mapId];
      const nameEl = document.getElementById(`map-name-${mapId}`);
      const voteEl = document.getElementById(`map-votes-${mapId}`);
      if (nameEl) nameEl.textContent = m.name[game.lang];
      const vCount = (game.pvp.mapVotes && game.pvp.mapVotes[mapId]) || 0;
      if (voteEl) voteEl.textContent = zh ? `${vCount} 票` : `${vCount}`;
    }
    if (ui.mapVoteGrid) {
      for (const btn of ui.mapVoteGrid.querySelectorAll('.map-vote-card')) {
        btn.classList.toggle('selected', btn.getAttribute('data-map') === game.pvp.myMapVote);
      }
    }
  }

  function ensureRosterStat(id, name, heroId, isHuman) {
    if (!id) return null;
    let st = game.pvp.rosterStats.find((s) => s.id === id);
    if (!st) {
      st = {
        id,
        name: name || heroCfg(heroId).name[game.lang],
        heroId: heroId || 'nezha',
        isHuman: !!isHuman,
        kills: 0,
        alive: true,
        elimOrder: 0,
        score: 0,
      };
      game.pvp.rosterStats.push(st);
    } else {
      if (name) st.name = name;
      if (heroId) st.heroId = heroId;
    }
    return st;
  }

  function setupPvpMatch() {
    const pv = game.pvp;
    pv.winnerId = '';
    pv.winnerName = '';
    pv.winnerHeroId = '';
    pv.leaderboard = [];
    pv.rosterStats = [];
    pv.elimCounter = 0;
    pv.killersByVictim = new Map();
    pv.nextBotId = 1;
    const total = clamp(parseInt(pv.redSize, 10) || 10, 2, 99);
    pv.redSize = total;
    pv.aliveCount = total;
    game.pvpBots = [];
    game.spectating = false;
    game.spectateTargetId = null;
    game.spectateTarget = null;
    game.killedById = null;
    game.killedByName = '';

    // Place local player at a spaced angle on the 3D Arena ring facing inward!
    const p = game.player;
    const spawnAng = rand(0, Math.PI * 2);
    p.x = clamp(WORLD.w * 0.5 + Math.cos(spawnAng) * 440, WORLD.pad + 40, WORLD.w - WORLD.pad - 40);
    p.y = clamp(WORLD.h * 0.5 + Math.sin(spawnAng) * 320, WORLD.pad + 40, WORLD.h - WORLD.pad - 40);
    p.angle = Math.atan2(WORLD.h * 0.5 - p.y, WORLD.w * 0.5 - p.x);

    const isGuest = game.coop.active && game.coop.role === 'guest';
    if (!isGuest) {
      // Register local Host & every connected human friend in the FFA Roster!
      ensureRosterStat(getLocalFighterId(), getLocalDisplayName(), p.heroId, true);
      let humanCount = 1;
      for (const tm of game.remotePlayers) {
        if (!tm || !tm.id) continue;
        humanCount++;
        ensureRosterStat(tm.id, tm.name || heroCfg(tm.heroId).name[game.lang], tm.heroId, true);
      }
      pv.aliveCount = Math.max(total, humanCount);
      pv.redSize = pv.aliveCount;
      pv.botReserve = Math.max(0, pv.aliveCount - humanCount);

      // Deploy up to 14 active AI Legend warriors simultaneously around the 3D Arena!
      const initBots = Math.min(14, pv.botReserve);
      for (let i = 0; i < initBots; i++) {
        pv.botReserve--;
        spawnPvpBot();
      }
    }
  }

  function spawnPvpBot() {
    const h = HEROES[Math.floor(Math.random() * HEROES.length)];
    const a = rand(0, Math.PI * 2);
    const rx = rand(210, 560);
    const ry = rand(170, 380);
    const x = clamp(WORLD.w * 0.5 + Math.cos(a) * rx, WORLD.pad + 30, WORLD.w - WORLD.pad - 30);
    const y = clamp(WORLD.h * 0.5 + Math.sin(a) * ry, WORLD.pad + 30, WORLD.h - WORLD.pad - 30);
    const num = game.pvp.nextBotId++;
    const botId = `bot_${num}`;
    const botName = `${h.name[game.lang]} #${num}`;
    ensureRosterStat(botId, botName, h.id, false);
    game.pvpBots.push({
      id: botId,
      heroId: h.id,
      name: botName,
      kills: 0,
      x, y, vx: 0, vy: 0,
      angle: Math.atan2(WORLD.h * 0.5 - y, WORLD.w * 0.5 - x),
      radius: 20,
      hp: Math.round(h.stats.hp * 0.94),
      maxHp: Math.round(h.stats.hp * 0.94),
      speed: h.stats.speed * 0.8,
      damage: Math.round(h.stats.damage * 0.54),
      range: h.stats.range,
      attackCd: rand(0.45, 1.15),
      attackCdMax: 0.92,
      skillCd: rand(2.2, 4.8),
      swingAnim: 0, swingDir: 1,
      stunTimer: 0, kbX: 0, kbY: 0,
      bobPhase: rand(0, 6), wheelRot: 0,
      color: h.color, accent: h.accent, element: h.element,
      ribbonA: createRibbon(x, y, 8), ribbonB: createRibbon(x, y, 7),
    });
  }

  function recordFfaElimination(victimId, victimName, victimHeroId, isHuman, killerId, killerName) {
    const pv = game.pvp;
    if (pv.winnerName) return;
    if (!pv.killersByVictim) pv.killersByVictim = new Map();
    if (victimId && killerId) pv.killersByVictim.set(victimId, killerId);

    const vStat = ensureRosterStat(victimId, victimName, victimHeroId, isHuman);
    if (vStat && vStat.alive) {
      vStat.alive = false;
      vStat.elimOrder = ++pv.elimCounter;
      pv.aliveCount = Math.max(0, pv.aliveCount - 1);
    }

    if (killerId && killerId !== victimId) {
      const kBot = game.pvpBots.find((b) => b.id === killerId);
      const kRemote = game.remotePlayers.find((m) => m.id === killerId);
      const kIsLocal = killerId === getLocalFighterId();
      const kHero = kIsLocal ? (game.player ? game.player.heroId : game.selectedHeroId) : (kRemote ? kRemote.heroId : kBot ? kBot.heroId : 'nezha');
      const kName = kIsLocal ? getLocalDisplayName() : (kRemote ? kRemote.name : kBot ? kBot.name : killerName || 'Legend');
      const kStat = ensureRosterStat(killerId, kName, kHero, kIsLocal || !!kRemote);
      if (kStat) {
        kStat.kills++;
        kStat.score += 150;
      }
      if (kBot) kBot.kills = (kBot.kills || 0) + 1;
      if (kIsLocal && !isHuman) {
        game.kills++;
        game.score += 150;
        addSynergy(14);
      }
    }

    if (isHuman && victimName) {
      game.waveBannerText = game.lang === 'zh'
        ? `💀 ${killerName || '传奇战士'} 淘汰了 ${victimName}！(剩余 ${pv.aliveCount} 人)`
        : `💀 ${killerName || 'Legend'} eliminated ${victimName}! (${pv.aliveCount} Alive)`;
      game.waveBannerTimer = 2.2;
    }

    checkFfaVictory();
  }

  function updatePvpBattleHost(dt) {
    const pv = game.pvp;
    if (pv.winnerName) return;

    // Reinforce active 3D arena from FFA reserves (up to 14 active AI legends at once!)
    const activeBots = game.pvpBots.filter((b) => b.hp > 0).length;
    if (activeBots < 14 && pv.botReserve > 0) {
      pv.botReserve--;
      spawnPvpBot();
    }

    // Ensure late-joining human friends are tracked in the roster
    for (const tm of game.remotePlayers) {
      if (tm && tm.id && tm.hp > 0) {
        ensureRosterStat(tm.id, tm.name, tm.heroId, true);
      }
    }

    // Build list of EVERY alive fighter (Host + Remote Human Friends + Active AI Legends)
    const allFighters = [];
    const localId = getLocalFighterId();
    if (game.player && game.player.hp > 0 && !game.spectating) {
      allFighters.push({ kind: 'host', ent: game.player, id: localId, name: getLocalDisplayName() });
    }
    for (const tm of game.remotePlayers) {
      if (tm && tm.hp > 0) {
        allFighters.push({ kind: 'remote', ent: tm, id: tm.id, name: tm.name || heroCfg(tm.heroId).name[game.lang] });
      }
    }
    for (const bot of game.pvpBots) {
      if (bot.hp > 0) {
        allFighters.push({ kind: 'bot', ent: bot, id: bot.id, name: bot.name });
      }
    }

    for (const b of game.pvpBots) {
      if (b.hp <= 0) continue;
      if (b.attackCd > 0) b.attackCd -= dt;
      if (b.skillCd > 0) b.skillCd -= dt;
      if (b.swingAnim > 0) b.swingAnim -= dt;
      b.bobPhase += dt * 7;
      b.wheelRot += dt * 8;
      b.kbX *= Math.pow(0.05, dt);
      b.kbY *= Math.pow(0.05, dt);
      if (b.immobilizeTimer > 0) {
        b.immobilizeTimer -= dt;
        b.vx = 0; b.vy = 0;
        continue;
      }
      if (b.stunTimer > 0) {
        b.stunTimer -= dt;
        b.x = clamp(b.x + b.kbX * dt, WORLD.pad, WORLD.w - WORLD.pad);
        b.y = clamp(b.y + b.kbY * dt, WORLD.pad, WORLD.h - WORLD.pad);
        continue;
      }

      // PURE FREE-FOR-ALL: Target nearest OTHER alive fighter (human OR AI!)
      let target = null;
      let bestD = Infinity;
      for (const f of allFighters) {
        if (f.id === b.id) continue;
        const d = dist(b.x, b.y, f.ent.x, f.ent.y);
        if (d < bestD) { bestD = d; target = f; }
      }

      if (target) {
        const ang = Math.atan2(target.ent.y - b.y, target.ent.x - b.x);
        b.angle = ang;
        if (bestD > 68) {
          b.vx = lerp(b.vx, Math.cos(ang) * b.speed, dt * 6);
          b.vy = lerp(b.vy, Math.sin(ang) * b.speed, dt * 6);
        } else {
          b.vx *= 0.8; b.vy *= 0.8;
        }
        // Melee clash!
        if (bestD <= Math.min(108, b.range) + 22 && b.attackCd <= 0) {
          b.attackCd = b.attackCdMax + rand(0, 0.35);
          b.swingAnim = 0.24;
          game.slashes.push({
            x: b.x, y: b.y, angle: ang, radius: 84, arc: 1.4,
            color: b.color, accent: b.accent, isFinisher: false, life: 0.16, maxLife: 0.16,
          });
          if (target.kind === 'bot') {
            damagePvpBot(target.ent, b.damage, ang, 120, b.id, b.name);
          } else if (target.kind === 'host') {
            applyPvpHitToLocalPlayer(b.damage, ang, 140, b.id, b.name);
          } else if (target.kind === 'remote' && game.coop.active) {
            game.coop.outEvents.push({
              type: 'pvp_hit', targetId: target.id, dmg: b.damage, angle: Number(ang.toFixed(2)), kb: 140,
              killerId: b.id, fromName: b.name,
            });
          }
        }
        // Signature special skill cast!
        if (b.skillCd <= 0 && bestD < 360) {
          b.skillCd = rand(4.2, 7.2);
          b.swingAnim = 0.26;
          const cfg = heroCfg(b.heroId);
          game.playerProjectiles.push({
            mode: cfg.s1Mode === 'wave_slash' || cfg.s1Mode === 'dragon_slash' || cfg.s1Mode === 'solar_fan' ? cfg.s1Mode : 'boomerang',
            heroId: b.heroId, owner: b, ownerId: b.id, ownerName: b.name, sourceTag: 'pvp_bot',
            x: b.x + Math.cos(ang) * 24, y: b.y + Math.sin(ang) * 24,
            vx: Math.cos(ang) * 560, vy: Math.sin(ang) * 560,
            radius: 18, damage: Math.round(b.damage * 1.25),
            element: b.element, color: b.color, accent: b.accent,
            bouncesLeft: 1, returning: false, age: 0, maxAge: 0.85, hitCooldowns: new Map(), spin: ang,
          });
        }
      }
      b.x = clamp(b.x + (b.vx + b.kbX) * dt, WORLD.pad, WORLD.w - WORLD.pad);
      b.y = clamp(b.y + (b.vy + b.kbY) * dt, WORLD.pad, WORLD.h - WORLD.pad);
    }

    game.pvpBots = game.pvpBots.filter((b) => b.hp > 0);
    checkFfaVictory();
  }

  function interpolatePvpBotsGuest(dt) {
    const f = Math.min(1, dt * 14);
    for (const b of game.pvpBots) {
      if (b.targetX != null) {
        b.x = lerp(b.x, b.targetX, f);
        b.y = lerp(b.y, b.targetY, f);
        b.angle += angleDiff(b.angle, b.targetAngle || 0) * f;
      }
      if (b.swingAnim > 0) b.swingAnim = Math.max(0, b.swingAnim - dt);
      b.bobPhase += dt * 6;
      b.wheelRot += dt * 8;
    }
  }

  function damagePvpBot(bot, dmg, ang, kb, attackerId, attackerName) {
    if (!bot || bot.hp <= 0) return;
    bot.hp -= dmg;
    bot.kbX += Math.cos(ang || 0) * (kb || 140);
    bot.kbY += Math.sin(ang || 0) * (kb || 140);
    spawnText(bot.x, bot.y - 26, `-${Math.round(dmg)}`, '#ff9b70', 14, false);
    if (bot.hp <= 0) {
      spawnParticles(bot.x, bot.y, 18, bot.color, 60, 240, 3, 6, 0.45);
      spawnRingFx(bot.x, bot.y, 58, bot.color, 0.3, 4);
      recordFfaElimination(bot.id, bot.name, bot.heroId, false, attackerId || '', attackerName || 'Legend');
    }
  }

  function hitPvpTargetsInArc(x, y, angle, range, arc, dmg, kb, attackerId, attackerName) {
    let hit = false;
    const isGuest = game.coop.active && game.coop.role === 'guest';
    for (const bot of game.pvpBots) {
      if (bot.hp <= 0 || bot.id === attackerId) continue;
      const d = dist(x, y, bot.x, bot.y);
      if (d <= range + bot.radius) {
        const toB = Math.atan2(bot.y - y, bot.x - x);
        if (Math.abs(angleDiff(angle, toB)) <= arc * 0.62 || d < 42) {
          hit = true;
          if (attackerId === getLocalFighterId()) addFocus(14);
          if (!isGuest) damagePvpBot(bot, dmg, toB, kb, attackerId, attackerName);
          else game.coop.outEvents.push({ type: 'pvp_bot_hit', botId: bot.id, dmg: Math.round(dmg), angle: Number(toB.toFixed(2)), kb });
        }
      }
    }
    for (const tm of game.remotePlayers) {
      if (!tm || tm.hp <= 0 || tm.id === attackerId) continue;
      const d = dist(x, y, tm.x, tm.y);
      if (d <= range + 22) {
        const toT = Math.atan2(tm.y - y, tm.x - x);
        if (Math.abs(angleDiff(angle, toT)) <= arc * 0.62 || d < 42) {
          hit = true;
          spawnText(tm.x, tm.y - 30, `-${Math.round(dmg)}`, '#ffe066', 16, true);
          addSynergy(7);
          if (attackerId === getLocalFighterId()) addFocus(16);
          if (game.coop.active) {
            game.coop.outEvents.push({
              type: 'pvp_hit', targetId: tm.id, dmg: Math.round(dmg), angle: Number(toT.toFixed(2)), kb,
              killerId: attackerId, fromName: attackerName || getLocalDisplayName(),
            });
          }
        }
      }
    }
    return hit;
  }

  function hitPvpTargetsInRadius(x, y, radius, dmg, kb, attackerId, attackerName) {
    const isGuest = game.coop.active && game.coop.role === 'guest';
    for (const bot of game.pvpBots) {
      if (bot.hp <= 0 || bot.id === attackerId) continue;
      if (dist(x, y, bot.x, bot.y) <= radius + bot.radius) {
        const toB = Math.atan2(bot.y - y, bot.x - x);
        if (!isGuest) damagePvpBot(bot, dmg, toB, kb, attackerId, attackerName);
        else game.coop.outEvents.push({ type: 'pvp_bot_hit', botId: bot.id, dmg: Math.round(dmg), angle: Number(toB.toFixed(2)), kb });
      }
    }
    const localId = getLocalFighterId();
    if (game.player && game.player.hp > 0 && !game.spectating && attackerId && attackerId !== localId) {
      if (dist(x, y, game.player.x, game.player.y) <= radius + game.player.radius) {
        const toP = Math.atan2(game.player.y - y, game.player.x - x);
        applyPvpHitToLocalPlayer(dmg, toP, kb, attackerId, attackerName || 'Legend');
      }
    }
    for (const tm of game.remotePlayers) {
      if (!tm || tm.hp <= 0 || tm.id === attackerId) continue;
      if (dist(x, y, tm.x, tm.y) <= radius + 24) {
        const toT = Math.atan2(tm.y - y, tm.x - x);
        spawnText(tm.x, tm.y - 32, `-${Math.round(dmg)}`, '#ffe066', 17, true);
        if (game.coop.active) {
          game.coop.outEvents.push({
            type: 'pvp_hit', targetId: tm.id, dmg: Math.round(dmg), angle: Number(toT.toFixed(2)), kb,
            killerId: attackerId, fromName: attackerName || getLocalDisplayName(),
          });
        }
      }
    }
  }

  function checkProjectilePvpHit(r, ownerId, ownerName) {
    const isGuest = game.coop.active && game.coop.role === 'guest';
    const localId = getLocalFighterId();
    for (const bot of game.pvpBots) {
      if (bot.hp <= 0 || bot.id === ownerId || r.hitCooldowns.has(bot.id)) continue;
      if (dist(r.x, r.y, bot.x, bot.y) <= r.radius + bot.radius) {
        r.hitCooldowns.set(bot.id, 0.3);
        const ang = Math.atan2(bot.y - r.y, bot.x - r.x);
        if (!isGuest) damagePvpBot(bot, r.damage, ang, 190, ownerId, ownerName);
        else if (r.sourceTag !== 'pvp_bot') game.coop.outEvents.push({ type: 'pvp_bot_hit', botId: bot.id, dmg: Math.round(r.damage), angle: Number(ang.toFixed(2)), kb: 190 });
        sfx.ringHit();
        spawnRingFx(bot.x, bot.y, 44, r.accent, 0.22, 3);
        return true;
      }
    }
    // Check hitting local player if projectile belongs to ANOTHER fighter!
    const p = game.player;
    if (p && p.hp > 0 && !game.spectating && ownerId !== localId && !r.hitCooldowns.has('local_p')) {
      if (dist(r.x, r.y, p.x, p.y) <= r.radius + p.radius) {
        r.hitCooldowns.set('local_p', 0.35);
        const ang = Math.atan2(p.y - r.y, p.x - r.x);
        applyPvpHitToLocalPlayer(r.damage, ang, 190, ownerId, ownerName || 'Rival');
        return true;
      }
    }
    // Check hitting remote human rival!
    for (const tm of game.remotePlayers) {
      if (!tm || tm.hp <= 0 || tm.id === ownerId || r.hitCooldowns.has(tm.id)) continue;
      if (dist(r.x, r.y, tm.x, tm.y) <= r.radius + 22) {
        r.hitCooldowns.set(tm.id, 0.32);
        const ang = Math.atan2(tm.y - r.y, tm.x - r.x);
        if (game.coop.active && r.sourceTag !== 'ally') {
          game.coop.outEvents.push({
            type: 'pvp_hit', targetId: tm.id, dmg: Math.round(r.damage), angle: Number(ang.toFixed(2)), kb: 200,
            killerId: ownerId, fromName: ownerName || getLocalDisplayName(),
          });
        }
        sfx.ringHit();
        spawnRingFx(tm.x, tm.y, 48, r.accent, 0.24, 3);
        return true;
      }
    }
    return false;
  }

  function applyPvpHitToLocalPlayer(dmg, ang, kb, killerId, fromName) {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || p.iFrames > 0 || game.pvp.winnerName) return;
    p.iFrames = 0.38;
    p.vx += Math.cos(ang) * (kb || 150);
    p.vy += Math.sin(ang) * (kb || 150);
    if (p.shield > 0) {
      const ab = Math.min(p.shield, dmg);
      p.shield -= ab; dmg -= ab;
      spawnText(p.x, p.y - 34, t().shieldPop(Math.round(ab)), '#8ef4ff', 14, true);
    }
    if (dmg > 0) {
      p.hp = Math.max(0, p.hp - dmg);
      sfx.hit();
      addShake(8);
      spawnText(p.x, p.y - 30, `-${Math.round(dmg)}`, '#ff5c6c', 17, true);
      if (p.hp <= 0) {
        const kName = fromName || 'Legend';
        const isGuest = game.coop.active && game.coop.role === 'guest';
        if (!isGuest) {
          recordFfaElimination(getLocalFighterId(), getLocalDisplayName(), p.heroId, true, killerId || '', kName);
        } else if (game.coop.active) {
          game.coop.outEvents.push({
            type: 'pvp_player_ko',
            killerId: killerId || '',
            killerName: kName,
            heroId: p.heroId,
          });
        }
        if (!game.pvp.winnerName) {
          enterSpectatorMode(killerId || '', kName);
        }
      }
    }
  }

  // ============================================================================
  // KILLER SPECTATOR MODE (WATCH WHO KILLED YOU UNTIL A WINNER IS CROWNED!)
  // ============================================================================
  function getAliveSpectateCandidates() {
    const list = [];
    for (const tm of game.remotePlayers) {
      if (tm && tm.hp > 0) list.push(tm);
    }
    for (const b of game.pvpBots) {
      if (b && b.hp > 0) list.push(b);
    }
    return list;
  }

  function enterSpectatorMode(killerId, killerName) {
    game.spectating = true;
    game.killedById = killerId || null;
    game.killedByName = killerName || (game.lang === 'zh' ? '神秘传奇' : 'Unknown Legend');
    game.spectateTargetId = killerId || null;
    if (document.pointerLockElement) document.exitPointerLock();
    // Switch to crisp 3rd-Person spectator cam so you immediately see your killer fighting! (Press V or button for 1P Killer POV!)
    setFirstPersonMode(false);
    sfx.defeat();

    const bottomHud = document.querySelector('.hud-bottom');
    if (bottomHud) bottomHud.classList.add('hidden');
    if (ui.spectatorHud) ui.spectatorHud.classList.remove('hidden');

    resolveSpectateTarget();
    updateSpectatorHUD();
  }

  function resolveSpectateTarget() {
    const cands = getAliveSpectateCandidates();
    if (cands.length === 0) {
      game.spectateTarget = null;
      return;
    }
    // 1. Try current targetId (starts as your exact killer!)
    if (game.spectateTargetId) {
      const exact = cands.find((c) => c.id === game.spectateTargetId);
      if (exact) {
        game.spectateTarget = exact;
        return;
      }
      // 2. If your spectated target was eliminated, chain straight to WHO KILLED THEM!
      const killersMap = game.pvp.killersByVictim;
      if (killersMap && killersMap.has(game.spectateTargetId)) {
        const nextKillerId = killersMap.get(game.spectateTargetId);
        const nextKiller = cands.find((c) => c.id === nextKillerId);
        if (nextKiller) {
          game.spectateTargetId = nextKiller.id;
          game.spectateTarget = nextKiller;
          return;
        }
      }
    }
    // 3. Fallback to first alive fighter (remote friend or AI Legend)
    game.spectateTarget = cands[0];
    game.spectateTargetId = cands[0].id;
  }

  function cycleSpectateTarget() {
    const cands = getAliveSpectateCandidates();
    if (cands.length === 0) return;
    const idx = cands.findIndex((c) => c.id === game.spectateTargetId);
    const next = cands[(idx + 1) % cands.length];
    game.spectateTargetId = next.id;
    game.spectateTarget = next;
    updateSpectatorHUD();
  }

  function updateSpectatorHUD() {
    if (!ui.spectatorHud) return;
    if (!game.spectating) {
      ui.spectatorHud.classList.add('hidden');
      return;
    }
    const zh = game.lang === 'zh';
    ui.spectatorHud.classList.remove('hidden');
    if (ui.specKilledBy) {
      ui.specKilledBy.textContent = zh
        ? `💀 你被 ${game.killedByName} 淘汰了 · 正在观战击败你的对手`
        : `💀 Eliminated by ${game.killedByName} · Spectating your killer`;
    }
    const tgt = game.spectateTarget;
    if (tgt) {
      const cfg = heroCfg(tgt.heroId);
      const tName = tgt.name || cfg.name[game.lang];
      if (ui.specTargetName) ui.specTargetName.textContent = `${cfg.icon} ${tName}`;
      if (ui.specTargetMeta) {
        const kCnt = tgt.kills || 0;
        ui.specTargetMeta.textContent = zh
          ? `生命 ${Math.ceil(tgt.hp)}/${tgt.maxHp} · 💀 ${kCnt} 击杀 · 剩余 ${game.pvp.aliveCount} 人`
          : `HP ${Math.ceil(tgt.hp)}/${tgt.maxHp} · 💀 ${kCnt} Kills · ${game.pvp.aliveCount} Alive`;
      }
    } else if (ui.specTargetName) {
      ui.specTargetName.textContent = zh ? '等待决出冠军...' : 'Waiting for winner...';
    }
    if (ui.btnSpecNext) ui.btnSpecNext.textContent = zh ? '切换观战 ⏭️' : 'Next Fighter ⏭️';
    if (ui.btnSpecCam) ui.btnSpecCam.textContent = game.firstPerson ? (zh ? '👁️ 第一人称' : '👁️ 1P POV') : (zh ? '👁️ 第三人称' : '👁️ 3P Cam');
    if (ui.btnSpecLeave) ui.btnSpecLeave.textContent = zh ? '🚪 退出' : '🚪 Leave';
  }

  function updateSpectator(dt) {
    if (!game.spectating || game.pvp.winnerName) return;
    resolveSpectateTarget();
    updateSpectatorHUD();
  }

  // ============================================================================
  // FREE-FOR-ALL LAST LEGEND STANDING & FINAL LEADERBOARD
  // ============================================================================
  function buildFfaLeaderboard(winnerId) {
    const pv = game.pvp;
    // Refresh live kills for local host & remote human friends
    const localId = getLocalFighterId();
    const hostStat = ensureRosterStat(localId, getLocalDisplayName(), game.player ? game.player.heroId : game.selectedHeroId, true);
    if (hostStat) {
      hostStat.kills = Math.max(hostStat.kills, game.kills);
      hostStat.score = Math.max(hostStat.score, game.score);
    }
    for (const tm of game.remotePlayers) {
      if (!tm || !tm.id) continue;
      const st = ensureRosterStat(tm.id, tm.name, tm.heroId, true);
      if (st && typeof tm.kills === 'number') st.kills = Math.max(st.kills, tm.kills);
    }

    const sorted = [...pv.rosterStats].sort((a, b) => {
      if (a.id === winnerId) return -1;
      if (b.id === winnerId) return 1;
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      if (b.elimOrder !== a.elimOrder) return b.elimOrder - a.elimOrder;
      return (b.kills || 0) - (a.kills || 0);
    });

    const top = sorted.slice(0, 15);
    for (const st of sorted) {
      if (st.isHuman && !top.some((x) => x.id === st.id)) top.push(st);
    }
    return top.map((st, idx) => ({
      rank: idx + 1,
      id: st.id,
      name: st.name,
      heroId: st.heroId,
      isHuman: !!st.isHuman,
      kills: st.kills || 0,
      winner: st.id === winnerId,
    }));
  }

  function checkFfaVictory() {
    const pv = game.pvp;
    if (pv.winnerName) return;

    const aliveHumans = [];
    const localId = getLocalFighterId();
    if (game.player && game.player.hp > 0 && !game.spectating) {
      aliveHumans.push({ id: localId, name: getLocalDisplayName(), heroId: game.player.heroId });
    }
    for (const tm of game.remotePlayers) {
      if (tm && tm.hp > 0) {
        aliveHumans.push({ id: tm.id, name: tm.name || heroCfg(tm.heroId).name[game.lang], heroId: tm.heroId });
      }
    }
    const aliveBots = game.pvpBots.filter((b) => b.hp > 0);
    const actualAlive = aliveHumans.length + aliveBots.length + pv.botReserve;
    pv.aliveCount = actualAlive;

    if (actualAlive <= 1) {
      let win = aliveHumans[0] || aliveBots[0] || { id: localId, name: getLocalDisplayName(), heroId: game.selectedHeroId };
      const lb = buildFfaLeaderboard(win.id);
      finishFfaMatch(win.id, win.name, win.heroId, lb);
    }
  }

  function renderEndLeaderboard(leaderboard) {
    if (!ui.endLeaderboard || !ui.lbRows) return;
    const zh = game.lang === 'zh';
    if (ui.lbTitle) ui.lbTitle.textContent = zh ? '🏆 自由乱斗最终排行榜' : '🏆 FREE-FOR-ALL LEADERBOARD';
    ui.endLeaderboard.classList.remove('hidden');
    ui.lbRows.innerHTML = '';

    const myId = getLocalFighterId();
    for (const row of (leaderboard || [])) {
      const cfg = heroCfg(row.heroId);
      const isMe = row.id === myId;
      const div = document.createElement('div');
      div.className = `lb-row${row.winner ? ' lb-winner' : ''}${isMe ? ' lb-me' : ''}`;
      const rankTxt = row.rank === 1 ? '👑 #1' : `#${row.rank}`;
      const statusTxt = row.winner
        ? (zh ? '冠军' : 'WINNER')
        : (zh ? '已淘汰' : 'OUT');
      const meBadge = isMe ? (zh ? ' (你)' : ' (YOU)') : '';
      div.innerHTML = `
        <span class="lb-rank">${rankTxt}</span>
        <span class="lb-name">${cfg.icon} ${row.name}${meBadge}</span>
        <span class="lb-kills">💀 ${row.kills}</span>
        <span class="lb-status">${statusTxt}</span>
      `;
      ui.lbRows.appendChild(div);
    }
  }

  function finishFfaMatch(winnerId, winnerName, winnerHeroId, leaderboard) {
    if (game.pvp.winnerName) return;
    game.pvp.winnerId = winnerId || '';
    game.pvp.winnerName = winnerName || 'Legend';
    game.pvp.winnerHeroId = winnerHeroId || 'nezha';
    game.pvp.leaderboard = leaderboard || [];

    if (document.pointerLockElement) document.exitPointerLock();
    const won = winnerId === getLocalFighterId();
    game.mode = won ? 'victory' : 'gameover';
    game.spectating = false;
    if (ui.spectatorHud) ui.spectatorHud.classList.add('hidden');
    const bottomHud = document.querySelector('.hud-bottom');
    if (bottomHud) bottomHud.classList.remove('hidden');

    ui.screenEnd.classList.remove('hidden');
    ui.bossBarContainer.classList.add('hidden');
    ui.btnEndless.classList.add('hidden');
    ui.statScore.textContent = game.score.toLocaleString();
    ui.statKills.textContent = game.kills;
    ui.statShatters.textContent = game.shatters;
    ui.statCombo.textContent = game.maxCombo;

    const zh = game.lang === 'zh';
    const wCfg = heroCfg(winnerHeroId);
    ui.endBadge.textContent = won ? (zh ? '👑 吃鸡大捷 · CHAMPION!' : '👑 FFA CHAMPION!') : (zh ? '⚔️ 比赛结束 · MATCH OVER' : '⚔️ MATCH COMPLETE');
    ui.endBadge.classList.toggle('defeat', !won);
    ui.endTitle.textContent = zh
      ? `👑 ${wCfg.icon} ${winnerName} 赢得自由乱斗冠军！`
      : `👑 ${wCfg.icon} ${winnerName} WINS THE FREE-FOR-ALL!`;
    const mCfg = BATTLE_MAPS[game.pvp.selectedMap] || BATTLE_MAPS.east_sea;
    ui.endDesc.textContent = zh
      ? `决战地图: ${mCfg.icon} ${mCfg.name.zh} · 共 ${game.pvp.redSize} 名传奇同场竞技！`
      : `Map: ${mCfg.icon} ${mCfg.name.en} · ${game.pvp.redSize}-Fighter Free-For-All Battle!`;

    renderEndLeaderboard(game.pvp.leaderboard);
    if (won) sfx.ultimate(); else sfx.defeat();
  }

  // Spectator HUD Buttons
  if (ui.btnSpecNext) {
    ui.btnSpecNext.addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.init(); sfx.hit();
      cycleSpectateTarget();
    });
  }
  if (ui.btnSpecCam) {
    ui.btnSpecCam.addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.init(); sfx.hit();
      setFirstPersonMode(!game.firstPerson);
      updateSpectatorHUD();
    });
  }
  if (ui.btnSpecLeave) {
    ui.btnSpecLeave.addEventListener('click', (e) => {
      e.stopPropagation();
      leaveMatchAndStartNew();
    });
  }

  // FFA Mode, 2–99 Fighter Size & Map Voting Event Listeners!
  if (ui.btnModeCoop) {
    ui.btnModeCoop.addEventListener('click', () => {
      sfx.init(); sfx.hit();
      game.gameMode = 'coop';
      updateCoopUI();
      syncRoomSettingsToServer();
    });
  }
  if (ui.btnModePvp) {
    ui.btnModePvp.addEventListener('click', () => {
      sfx.init(); sfx.ringHit();
      game.gameMode = 'pvp';
      updateCoopUI();
      syncRoomSettingsToServer();
    });
  }
  const onSizeInput = () => {
    game.pvp.redSize = clamp(parseInt(ui.pvpRedSizeInput.value, 10) || 10, 2, 99);
    updateCoopUI();
    syncRoomSettingsToServer();
  };
  if (ui.pvpRedSizeInput) ui.pvpRedSizeInput.addEventListener('change', onSizeInput);
  for (const pBtn of document.querySelectorAll('.preset-size-btn')) {
    pBtn.addEventListener('click', () => {
      sfx.init(); sfx.hit();
      const n = parseInt(pBtn.getAttribute('data-n'), 10) || 10;
      game.pvp.redSize = clamp(n, 2, 99);
      updateCoopUI();
      syncRoomSettingsToServer();
    });
  }
  if (ui.mapVoteGrid) {
    for (const mBtn of ui.mapVoteGrid.querySelectorAll('.map-vote-card')) {
      mBtn.addEventListener('click', () => {
        sfx.init(); sfx.ringHit();
        const mid = mBtn.getAttribute('data-map');
        if (BATTLE_MAPS[mid]) {
          game.pvp.myMapVote = mid;
          syncRoomSettingsToServer();
          updatePvpAndMapUI();
        }
      });
    }
  }

  // ============================================================================
  // BLACK MYTH: WUKONG COMBAT ENGINE
  // (Focus Orbs + Leaping Heavy Smash, Immobilize, Pluck of Many Clones, Gourd, Boss Intro)
  // ============================================================================
  function addFocus(amount) {
    const b = game.bmw;
    if (!b || b.focusPoints >= 3) return;
    b.focusMeter += amount;
    while (b.focusMeter >= 100 && b.focusPoints < 3) {
      b.focusMeter -= 100;
      b.focusPoints++;
      sfx.tone(587 + b.focusPoints * 130, 880 + b.focusPoints * 160, 0.22, 'triangle', 0.13);
      if (game.player) {
        spawnRingFx(game.player.x, game.player.y, 68 + b.focusPoints * 14, '#ffe066', 0.32, 4);
        spawnText(
          game.player.x,
          game.player.y - 44,
          game.lang === 'zh' ? `⚡ 棍势 ${b.focusPoints} 豆!` : `⚡ FOCUS ORB ${b.focusPoints}!`,
          '#ffe478',
          16,
          true
        );
      }
    }
    if (b.focusPoints >= 3) b.focusMeter = 100;
  }

  function performHeavySmash() {
    const p = game.player;
    const b = game.bmw;
    if (!p || p.hp <= 0 || game.spectating || game.mode !== 'playing' || b.heavyAnim > 0) return;
    if (b.stamina < 14) return;
    b.stamina = Math.max(0, b.stamina - 22);
    b.staminaDelay = 0.55;

    const orbs = b.focusPoints;
    b.focusPoints = 0;
    b.focusMeter = 0;
    b.heavyOrbPower = orbs;
    b.heavyAnim = 0.44;
    b.heavyLanded = false;

    const ang = getAimAngle();
    p.angle = ang;
    p.vx = Math.cos(ang) * (360 + orbs * 95);
    p.vy = Math.sin(ang) * (360 + orbs * 95);
    p.iFrames = Math.max(p.iFrames, 0.46);
    p.swingAnim = 0.42;

    sfx.tone(240 + orbs * 70, 560 + orbs * 120, 0.24, 'sawtooth', 0.12);
    spawnParticles(p.x, p.y, 16 + orbs * 6, '#ffe066', 60, 220, 2.5, 5.5, 0.42);
    if (orbs > 0) {
      spawnText(
        p.x,
        p.y - 48,
        game.lang === 'zh' ? `💥 ${orbs}豆 · 劈棍重击!` : `💥 ${orbs}-ORB SMASH STANCE!`,
        '#fff099',
        19,
        true
      );
    }
  }

  function landHeavySmashImpact() {
    const p = game.player;
    const b = game.bmw;
    if (!p) return;
    const orbs = b.heavyOrbPower || 0;
    const mult = orbs === 3 ? 4.8 : orbs === 2 ? 3.5 : orbs === 1 ? 2.4 : 1.55;
    const dmg = Math.round(p.basicDamage * mult);
    const radius = 140 + orbs * 48;
    const impactX = clamp(p.x + Math.cos(p.angle) * 62, WORLD.pad, WORLD.w - WORLD.pad);
    const impactY = clamp(p.y + Math.sin(p.angle) * 62, WORLD.pad, WORLD.h - WORLD.pad);

    sfx.shatter();
    sfx.attack(3, true);
    addShake(11 + orbs * 4);
    game.hitstop = Math.max(game.hitstop, 0.045 + orbs * 0.014);
    spawnRingFx(impactX, impactY, radius, '#ffcf48', 0.46, 8);
    spawnRingFx(impactX, impactY, radius * 0.62, '#fff5b8', 0.34, 5);
    spawnParticles(impactX, impactY, 26 + orbs * 10, '#ffd652', 110, 380, 3, 7, 0.56);
    game.ultBolts.push({ kind: 'lightning', x: impactX, y: impactY, life: 0.22, maxLife: 0.22 });

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'vfx_burst', kind: 'thunder',
        x: Math.round(impactX), y: Math.round(impactY),
        rad: radius, color: '#ffcf48', accent: '#fff5b8',
      });
    }

    for (const e of game.enemies) {
      if (e.hp > 0 && dist(impactX, impactY, e.x, e.y) <= radius + e.radius) {
        const ang = Math.atan2(e.y - impactY, e.x - impactX);
        e.stunTimer = Math.max(e.stunTimer, 0.85 + orbs * 0.35);
        damageEnemy(e, dmg, 'shatter', 'heavy', ang, 310 + orbs * 80);
      }
    }
    if (game.gameMode === 'pvp') {
      hitPvpTargetsInRadius(impactX, impactY, radius, Math.round(dmg * 0.72), 340, getLocalFighterId(), getLocalDisplayName());
    }
  }

  function castImmobilize() {
    const p = game.player;
    const b = game.bmw;
    if (!p || p.hp <= 0 || game.spectating || game.mode !== 'playing' || b.immobilizeCd > 0) return;

    b.immobilizeCd = b.immobilizeCdMax;
    const ang = getAimAngle();
    const tx = clamp(p.x + Math.cos(ang) * 195, WORLD.pad, WORLD.w - WORLD.pad);
    const ty = clamp(p.y + Math.sin(ang) * 195, WORLD.pad, WORLD.h - WORLD.pad);
    const rad = 250;

    // Resonant Tibetan bronze-bell chime!
    sfx.tone(440, 220, 0.55, 'sine', 0.16);
    sfx.tone(880, 660, 0.42, 'triangle', 0.11, 0.03);
    addShake(7);
    spawnRingFx(tx, ty, rad, '#ffd94a', 0.52, 7);
    spawnRingFx(tx, ty, rad * 0.55, '#fff6c2', 0.38, 4);
    spawnParticles(tx, ty, 32, '#ffe066', 60, 240, 2.5, 5.5, 0.55);
    spawnText(tx, ty - 42, game.lang === 'zh' ? '定!! · 定身法' : '定! IMMOBILIZE!', '#ffe678', 24, true);
    addBubble(p, game.lang === 'zh' ? '定！' : 'IMMOBILIZE!', '#ffd94a', 1.6);

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'vfx_burst', kind: 'immobilize',
        x: Math.round(tx), y: Math.round(ty),
        rad, color: '#ffd94a', accent: '#fff6c2',
      });
    }

    let frozeAny = false;
    for (const e of game.enemies) {
      if (e.hp > 0 && dist(tx, ty, e.x, e.y) <= rad + e.radius) {
        e.immobilizeTimer = e.type === 'boss' ? 2.4 : 3.6;
        e.immobilizeHits = 0;
        e.windup = 0;
        frozeAny = true;
        spawnText(e.x, e.y - e.radius - 20, game.lang === 'zh' ? '定!' : 'FROZEN!', '#ffe478', 18, true);
      }
    }
    if (game.gameMode === 'pvp') {
      for (const bot of game.pvpBots) {
        if (bot.hp > 0 && dist(tx, ty, bot.x, bot.y) <= rad + bot.radius) {
          bot.immobilizeTimer = 3.2;
          frozeAny = true;
          spawnText(bot.x, bot.y - 36, game.lang === 'zh' ? '定!' : 'IMMOBILIZED!', '#ffe478', 17, true);
        }
      }
    }
    if (frozeAny) addFocus(24);
  }

  // ============================================================================
  // 12 HERO-SPECIFIC SIGNATURE SPECIAL MOVES (KEY 2!)
  // ONLY SUN WUKONG CAN CLONE! Every other Legend gets their own 3D Transformation/Power!
  // ============================================================================
  const HERO_SPECIAL_FORMS = {
    wukong:    { icon: '✨', dur: 0,  color: '#ffd452', name: { en: 'Pluck of Many', zh: '身外身法' }, callout: { en: '✨ A PLUCK OF MANY — CLONES!', zh: '✨ 身外身法 · 三道异派分身!' } },
    nezha:     { icon: '🔥', dur: 12, color: '#ff5a2a', name: { en: 'Six Arms Form', zh: '三头六臂' }, callout: { en: '🔥 THREE HEADS & SIX ARMS!', zh: '🔥 三头六臂 · 莲火真身!' } },
    aobing:    { icon: '🐉', dur: 12, color: '#4adfff', name: { en: 'Dragon Form',   zh: '真龙化形' }, callout: { en: '🐉 TRUE AZURE DRAGON FORM!', zh: '🐉 东海龙子 · 真龙化形!' } },
    yangjian:  { icon: '🐕', dur: 12, color: '#ffe27a', name: { en: 'Celestial Hound', zh: '哮天犬·法身' }, callout: { en: '🐕 CELESTIAL HOUND & GIANT AVATAR!', zh: '🐕 哮天犬出击 · 法天象地!' } },
    mulan:     { icon: '🌸', dur: 12, color: '#ff7ab8', name: { en: '6-Sword Dance', zh: '花影万剑' }, callout: { en: '🌸 PHANTOM 6-SWORD DANCE!', zh: '🌸 花影万剑阵 · 疾风斩!' } },
    thor:      { icon: '⚡', dur: 12, color: '#52e0ff', name: { en: 'Thunder God',   zh: '雷神觉醒' }, callout: { en: '⚡ GOD OF THUNDER OVERDRIVE!', zh: '⚡ 雷神觉醒 · 万雷护体!' } },
    arthur:    { icon: '👑', dur: 12, color: '#ffe066', name: { en: 'Paladin Wings', zh: '圆桌圣光' }, callout: { en: '👑 KNIGHTS OF CAMELOT — ASCEND!', zh: '👑 圆桌圣光 · 圣剑羽翼!' } },
    zeus:      { icon: '🌩️', dur: 12, color: '#ffdf4d', name: { en: 'Stormcloud',    zh: '神王雷云' }, callout: { en: '🌩️ SOVEREIGN STORMCLOUD FORM!', zh: '🌩️ 奥林匹斯 · 神王雷云形态!' } },
    athena:    { icon: '🦉', dur: 12, color: '#ffe078', name: { en: 'War Aegis',     zh: '神盾战神' }, callout: { en: '🦉 WAR GODDESS AEGIS WINGS!', zh: '🦉 智慧战神 · 黄金圣盾羽翼!' } },
    anubis:    { icon: '🔺', dur: 12, color: '#38f2c8', name: { en: 'Duat Colossus', zh: '冥界巨神' }, callout: { en: '🔺 JACKAL COLOSSUS OF DUAT!', zh: '🔺 冥界巨神化 · 灵魂吞噬!' } },
    amaterasu: { icon: '☀️', dur: 12, color: '#ffaa28', name: { en: 'Solar Wings',   zh: '太阳真身' }, callout: { en: '☀️ RADIANT SUN GODDESS WINGS!', zh: '☀️ 高天原 · 太阳神翼真身!' } },
    guanyu:    { icon: '🐎', dur: 12, color: '#38e88c', name: { en: 'Red Hare',      zh: '赤兔冲阵' }, callout: { en: '🐎 RED HARE WARHORSE CHARGE!', zh: '🐎 赤兔马现世 · 武圣冲阵!' } },
  };

  const CLONE_STYLES = [
    { id: 'vanguard',   ringHex: 0xff7838, color: '#ff9648', accent: '#ffe680', speedMult: 1.06, label: { en: '🔥 Leaper',     zh: '🔥 跃斩分身' } },
    { id: 'flanker',    ringHex: 0x52f2ff, color: '#6ef2ff', accent: '#ffffff', speedMult: 1.24, label: { en: '⚡ Blinker',    zh: '⚡ 瞬闪分身' } },
    { id: 'whirlwind',  ringHex: 0xffe052, color: '#ffe052', accent: '#ff9a38', speedMult: 1.12, label: { en: '🌀 Cyclone',    zh: '🌀 旋风分身' } },
    { id: 'skirmisher', ringHex: 0xc278ff, color: '#d49cff', accent: '#ffe680', speedMult: 1.08, label: { en: '🏹 Skirmisher', zh: '🏹 游走分身' } },
    { id: 'vault',      ringHex: 0x66ffb8, color: '#78ffc4', accent: '#eafff5', speedMult: 1.28, label: { en: '☁️ Acrobat',    zh: '☁️ 折跃分身' } },
    { id: 'guardian',   ringHex: 0xffb84d, color: '#ffd06b', accent: '#ffffff', speedMult: 1.14, label: { en: '🛡️ Guardian',   zh: '🛡️ 护卫分身' } },
  ];

  function castPluckOfMany() {
    const p = game.player;
    const b = game.bmw;
    if (!p || p.hp <= 0 || game.spectating || game.mode !== 'playing' || b.clonesCd > 0) return;

    const spec = HERO_SPECIAL_FORMS[p.heroId] || HERO_SPECIAL_FORMS.wukong;
    b.clonesCd = b.clonesCdMax;
    p.specialShowcaseTimer = 1.35;
    sfx.ultimate();
    addShake(9);
    spawnRingFx(p.x, p.y, 160, spec.color, 0.5, 6);
    spawnParticles(p.x, p.y, 38, spec.color, 90, 280, 2.5, 6, 0.55);
    spawnText(p.x, p.y - 50, spec.callout[game.lang], spec.color, 21, true);
    addBubble(p, spec.callout[game.lang], spec.color, 2.2);

    if (game.coop.active) {
      game.coop.outEvents.push({
        type: 'vfx_burst', kind: p.heroId,
        x: Math.round(p.x), y: Math.round(p.y),
        rad: 175, color: spec.color, accent: p.accent,
      });
    }

    // ONLY SUN WUKONG CAN SUMMON PERMANENT IMMORTAL CLONES!
    if (p.heroId === 'wukong') {
      if (typeof b.cloneStyleIdx !== 'number') b.cloneStyleIdx = 0;
      for (let i = 0; i < 3; i++) {
        const st = CLONE_STYLES[b.cloneStyleIdx % CLONE_STYLES.length];
        b.cloneStyleIdx++;
        const a = p.angle + (i - 1) * 1.15;
        const cx = clamp(p.x + Math.cos(a) * 68, WORLD.pad, WORLD.w - WORLD.pad);
        const cy = clamp(p.y + Math.sin(a) * 68, WORLD.pad, WORLD.h - WORLD.pad);
        game.clones.push({
          id: `clone_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
          heroId: 'wukong',
          style: st.id,
          label: st.label,
          ringHex: st.ringHex,
          x: cx, y: cy, vx: 0, vy: 0,
          angle: p.angle,
          speed: p.speed * st.speedMult,
          damage: Math.round(p.basicDamage * 0.75),
          attackCd: rand(0.1, 0.4),
          specialCd: rand(1.1, 2.4),
          leapAnim: 0,
          spinTimer: 0,
          spinAngle: 0,
          jumpZ: 0,
          heavyTilt: 0,
          strafeDir: Math.random() < 0.5 ? 1 : -1,
          phaseOffset: rand(0, Math.PI * 2),
          swingAnim: 0, swingDir: 1,
          bobPhase: rand(0, 6), wheelRot: 0,
          permanent: true,
          life: 999999,
          color: st.color, accent: st.accent,
        });
        spawnParticles(cx, cy, 14, st.color, 40, 150, 2, 4.8, 0.42);
      }
      return;
    }

    // ALL OTHER 11 LEGENDS ACTIVATE THEIR UNIQUE 3D TRANSFORMATION & SPECIAL POWER!
    p.specialTimer = spec.dur || 12;
    p.specialPulseTimer = 0.15;
    if (p.heroId === 'arthur' || p.heroId === 'athena') {
      p.shield = Math.min(110, p.shield + 65);
      p.shieldTimer = Math.max(p.shieldTimer, 12);
    }
    if (p.heroId === 'aobing' || p.heroId === 'guanyu' || p.heroId === 'nezha') {
      p.iFrames = Math.max(p.iFrames, 1.0);
    }
  }

  function updateHeroSpecialForm(dt) {
    const p = game.player;
    if (!p || p.hp <= 0 || game.spectating || (p.specialTimer || 0) <= 0) return;

    p.specialTimer = Math.max(0, p.specialTimer - dt);
    p.specialPulseTimer -= dt;
    if (Math.random() < 0.42) {
      spawnParticles(p.x + rand(-24, 24), p.y + rand(-24, 24), 1, p.color, 20, 90, 2, 4.5, 0.35);
    }
    if (p.heroId === 'athena') {
      // Athena's War Goddess Aegis erases ALL enemy projectiles continuously!
      game.projectiles = game.projectiles.filter((pr) => dist(p.x, p.y, pr.x, pr.y) > 210);
    }
    if (p.specialPulseTimer > 0) return;

    const myId = getLocalFighterId();
    const myName = getLocalDisplayName();
    const hid = p.heroId;

    if (hid === 'nezha') {
      // NEZHA 6 ARMS: Multi-Arm 360° Blazing Spear & Ring Barrage!
      p.specialPulseTimer = 0.44;
      const rad = 165;
      spawnRingFx(p.x, p.y, rad, '#ff5a2a', 0.25, 4);
      for (let k = 0; k < 3; k++) {
        game.slashes.push({ x: p.x, y: p.y, angle: p.angle + (k * Math.PI * 2) / 3, radius: rad, arc: 1.25, color: '#ff5a2a', accent: '#ffe066', isFinisher: true, life: 0.16, maxLife: 0.16 });
      }
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          e.burnTimer = Math.max(e.burnTimer, 3.5);
          damageEnemy(e, p.basicDamage * 0.95, 'fire', 'player', Math.atan2(e.y - p.y, e.x - p.x), 150);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.72), 160, myId, myName);
    } else if (hid === 'aobing') {
      // AO BING AZURE DRAGON: Sweeping Frost Breath Cone & Icy Shockwaves!
      p.specialPulseTimer = 0.52;
      const bx = clamp(p.x + Math.cos(p.angle) * 140, WORLD.pad, WORLD.w - WORLD.pad);
      const by = clamp(p.y + Math.sin(p.angle) * 140, WORLD.pad, WORLD.h - WORLD.pad);
      spawnRingFx(bx, by, 165, '#66f0ff', 0.36, 5);
      spawnParticles(bx, by, 18, '#a8f8ff', 60, 220, 2.5, 5.5, 0.42);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(bx, by, e.x, e.y) <= 175 + e.radius) {
          e.frostTimer = Math.max(e.frostTimer, 4.5);
          e.stunTimer = Math.max(e.stunTimer, 0.45);
          damageEnemy(e, p.basicDamage * 1.15, 'ice', 'player', p.angle, 190);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(bx, by, 175, Math.round(p.basicDamage * 0.8), 190, myId, myName);
    } else if (hid === 'yangjian') {
      // YANG JIAN GIANT AVATAR + CELESTIAL HOUND: Strikes nearby foes with Hound Bite & Golden Lightning!
      p.specialPulseTimer = 0.55;
      const rad = 250;
      const tgt = game.enemies.find((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad);
      if (tgt) {
        game.ultBolts.push({ kind: 'lightning', x: tgt.x, y: tgt.y, life: 0.25, maxLife: 0.25 });
        spawnRingFx(tgt.x, tgt.y, 90, '#ffe27a', 0.3, 4);
        damageEnemy(tgt, p.basicDamage * 1.45, 'lightning', 'player', Math.atan2(tgt.y - p.y, tgt.x - p.x), 210);
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, 200, Math.round(p.basicDamage * 0.85), 180, myId, myName);
    } else if (hid === 'mulan') {
      // HUA MULAN 6 ORBITING BLOSSOM SWORDS: Rapid 360° Blade Vortex Slicing!
      p.specialPulseTimer = 0.32;
      const rad = 160;
      spawnRingFx(p.x, p.y, rad, '#ff7ab8', 0.22, 3);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          damageEnemy(e, p.basicDamage * 0.72, 'wind', 'player', Math.atan2(e.y - p.y, e.x - p.x), 110);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.58), 120, myId, myName);
    } else if (hid === 'thor' || hid === 'zeus') {
      // THOR (Thunder God) / ZEUS (Stormcloud): Strikes up to 3 foes with Sky Chain Lightning!
      p.specialPulseTimer = 0.55;
      const rad = hid === 'zeus' ? 320 : 265;
      const targets = game.enemies.filter((e) => e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad).slice(0, hid === 'zeus' ? 3 : 2);
      for (const tg of targets) {
        game.ultBolts.push({ kind: 'lightning', x: tg.x, y: tg.y, life: 0.26, maxLife: 0.26 });
        spawnRingFx(tg.x, tg.y, 75, hid === 'zeus' ? '#ffdf4d' : '#6ef4ff', 0.28, 4);
        tg.stunTimer = Math.max(tg.stunTimer, 0.5);
        damageEnemy(tg, p.basicDamage * 1.25, 'lightning', 'player', Math.atan2(tg.y - p.y, tg.x - p.x), 240);
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, 240, Math.round(p.basicDamage * 0.8), 220, myId, myName);
    } else if (hid === 'arthur') {
      // KING ARTHUR PALADIN WINGS: Continuous Healing + Piercing Excalibur Holy Waves!
      p.specialPulseTimer = 0.6;
      p.hp = Math.min(p.maxHp, p.hp + 4);
      game.playerProjectiles.push({
        mode: 'wave_slash', heroId: 'arthur', owner: p, ownerId: myId, ownerName: myName, sourceTag: 'player',
        x: p.x + Math.cos(p.angle) * 28, y: p.y + Math.sin(p.angle) * 28,
        vx: Math.cos(p.angle) * 760, vy: Math.sin(p.angle) * 760,
        radius: 24, damage: Math.round(p.basicDamage * 1.1),
        element: 'light', color: '#ffe066', accent: '#fff7cc',
        bouncesLeft: 1, returning: false, age: 0, maxAge: 0.55, hitCooldowns: new Map(), spin: p.angle,
      });
    } else if (hid === 'athena') {
      // ATHENA WAR GODDESS AEGIS: Radiant Shield Shockwave + Knockback!
      p.specialPulseTimer = 0.62;
      const rad = 195;
      spawnRingFx(p.x, p.y, rad, '#ffe078', 0.34, 5);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          e.stunTimer = Math.max(e.stunTimer, 0.55);
          damageEnemy(e, p.basicDamage * 1.05, 'light', 'player', Math.atan2(e.y - p.y, e.x - p.x), 290);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.72), 260, myId, myName);
    } else if (hid === 'anubis') {
      // ANUBIS JACKAL COLOSSUS: Soul Gravity Pull + Lifesteal Drain!
      p.specialPulseTimer = 0.52;
      const rad = 225;
      spawnRingFx(p.x, p.y, rad, '#38f2c8', 0.36, 5);
      let drained = 0;
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          const pullAng = Math.atan2(p.y - e.y, p.x - e.x);
          damageEnemy(e, p.basicDamage * 1.1, 'void', 'player', pullAng, 140);
          drained += 3;
        }
      }
      if (drained > 0) p.hp = Math.min(p.maxHp, p.hp + Math.min(14, drained));
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.78), 140, myId, myName);
    } else if (hid === 'amaterasu') {
      // AMATERASU SOLAR WINGS: 360° Blazing Solar Flare Bursts + Sun Healing!
      p.specialPulseTimer = 0.58;
      p.hp = Math.min(p.maxHp, p.hp + 5);
      const rad = 220;
      spawnRingFx(p.x, p.y, rad, '#ffaa28', 0.38, 6);
      spawnParticles(p.x, p.y, 16, '#ffe478', 80, 260, 2.5, 5.5, 0.4);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          e.burnTimer = Math.max(e.burnTimer, 4.5);
          damageEnemy(e, p.basicDamage * 1.15, 'fire', 'player', Math.atan2(e.y - p.y, e.x - p.x), 185);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.78), 180, myId, myName);
    } else if (hid === 'guanyu') {
      // GUAN YU RED HARE CAVALRY: High-Speed Trample & Giant Emerald Dragon Cleaves!
      p.specialPulseTimer = 0.42;
      const rad = 185;
      game.slashes.push({ x: p.x, y: p.y, angle: p.angle, radius: rad, arc: 2.3, color: '#38e88c', accent: '#ffe373', isFinisher: true, life: 0.2, maxLife: 0.2 });
      spawnRingFx(p.x, p.y, rad * 0.85, '#38e88c', 0.28, 4);
      for (const e of game.enemies) {
        if (e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= rad + e.radius) {
          e.stunTimer = Math.max(e.stunTimer, 0.5);
          damageEnemy(e, p.basicDamage * 1.28, 'wind', 'player', Math.atan2(e.y - p.y, e.x - p.x), 340);
        }
      }
      if (game.gameMode === 'pvp') hitPvpTargetsInRadius(p.x, p.y, rad, Math.round(p.basicDamage * 0.82), 320, myId, myName);
    }
  }

  function drinkGourd() {
    const p = game.player;
    const b = game.bmw;
    if (!p || p.hp <= 0 || game.spectating || game.mode !== 'playing') return;
    if (b.gourdCharges <= 0 || b.gourdCd > 0) return;

    b.gourdCharges--;
    b.gourdCd = 1.2;
    const heal = Math.round(p.maxHp * 0.45);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    b.stamina = Math.min(b.maxStamina, b.stamina + 40);

    sfx.shield();
    spawnRingFx(p.x, p.y, 95, '#ffbe38', 0.48, 5);
    spawnParticles(p.x, p.y, 24, '#ffd866', 40, 180, 2.5, 5, 0.55);
    spawnText(p.x, p.y - 42, game.lang === 'zh' ? `🏺 饮葫芦 +${heal}` : `🏺 GOURD +${heal} HP`, '#ffe278', 18, true);
  }

  function triggerBossIntro(nameObj) {
    game.bmw.bossIntroTimer = 3.4;
    if (ui.bossIntroTitle) ui.bossIntroTitle.textContent = nameObj ? nameObj[game.lang] : 'YAOGUAI KING';
    if (ui.bossIntroSub) {
      ui.bossIntroSub.textContent = game.lang === 'zh' ? 'YAOGUAI KING · 东海妖王降世' : 'YAOGUAI KING · SOVEREIGN OF THE ABYSS';
    }
    if (ui.bossIntroSeal) ui.bossIntroSeal.textContent = game.lang === 'zh' ? '妖王' : 'KING';
    if (ui.bossIntroBanner) ui.bossIntroBanner.classList.remove('hidden');
  }

  function updateBmwSystems(dt) {
    const b = game.bmw;
    const p = game.player;

    if (b.gourdCd > 0) b.gourdCd = Math.max(0, b.gourdCd - dt);
    if (b.immobilizeCd > 0) b.immobilizeCd = Math.max(0, b.immobilizeCd - dt);
    if (b.clonesCd > 0) b.clonesCd = Math.max(0, b.clonesCd - dt);
    if (b.slowMoTimer > 0) b.slowMoTimer = Math.max(0, b.slowMoTimer - dt);
    if (b.dodgeFlashTimer > 0) b.dodgeFlashTimer = Math.max(0, b.dodgeFlashTimer - dt);
    if (b.bossIntroTimer > 0) b.bossIntroTimer = Math.max(0, b.bossIntroTimer - dt);
    if (p && p.specialShowcaseTimer > 0) p.specialShowcaseTimer = Math.max(0, p.specialShowcaseTimer - dt);

    // Smooth Stamina Regeneration
    if (b.staminaDelay > 0) {
      b.staminaDelay -= dt;
    } else if (b.stamina < b.maxStamina) {
      b.stamina = Math.min(b.maxStamina, b.stamina + 34 * dt);
    }

    // Leaping Heavy Smash Jump Arc & Impact!
    if (p) {
      if (b.heavyAnim > 0) {
        b.heavyAnim = Math.max(0, b.heavyAnim - dt);
        const prog = 1 - b.heavyAnim / 0.44;
        p.jumpZ = Math.sin(prog * Math.PI) * (2.2 + b.heavyOrbPower * 0.55);
        p.heavyTilt = prog > 0.55 ? (prog - 0.55) * 1.4 : -prog * 0.4;
        if (!b.heavyLanded && prog >= 0.78) {
          b.heavyLanded = true;
          landHeavySmashImpact();
        }
      } else {
        p.jumpZ = 0;
        p.heavyTilt = 0;
      }
    }

    // Decay Perfect Dodge Afterimages
    for (let i = game.afterimages.length - 1; i >= 0; i--) {
      game.afterimages[i].life -= dt;
      if (game.afterimages[i].life <= 0) game.afterimages.splice(i, 1);
    }

    // Update Autonomous 3D Shadow Clones (Wukong's Pluck of Many) & Active Hero Special Forms!
    updateClones(dt);
    updateHeroSpecialForm(dt);
  }

  function applyCloneHit(target, targetKind, dmg, ang, kb, myId, myName) {
    if (targetKind === 'enemy') {
      damageEnemy(target, dmg, 'fire', 'player', ang, kb);
    } else if (targetKind === 'bot') {
      const isGuest = game.coop.active && game.coop.role === 'guest';
      if (!isGuest) damagePvpBot(target, dmg, ang, kb, myId, myName);
      else game.coop.outEvents.push({ type: 'pvp_bot_hit', botId: target.id, dmg: Math.round(dmg), angle: Number(ang.toFixed(2)), kb });
    } else if (targetKind === 'remote' && game.coop.active) {
      game.coop.outEvents.push({ type: 'pvp_hit', targetId: target.id, dmg: Math.round(dmg), angle: Number(ang.toFixed(2)), kb, killerId: myId, fromName: myName });
    }
  }

  function updateClones(dt) {
    if (!game.clones || game.clones.length === 0) return;
    const myId = getLocalFighterId();
    const myName = getLocalDisplayName();
    const p = game.player;

    for (let i = game.clones.length - 1; i >= 0; i--) {
      const cl = game.clones[i];
      if (cl.attackCd > 0) cl.attackCd -= dt;
      if (cl.specialCd > 0) cl.specialCd -= dt;
      if (cl.swingAnim > 0) cl.swingAnim -= dt;
      cl.bobPhase += dt * 8;
      cl.wheelRot += dt * 10;
      cl.jumpZ = 0;
      cl.heavyTilt = 0;
      cl.spinAngle = 0;

      // Pick target (Guardian prioritizes threats closest to Player; others pick nearest to themselves!)
      const refX = (cl.style === 'guardian' && p) ? p.x : cl.x;
      const refY = (cl.style === 'guardian' && p) ? p.y : cl.y;
      let target = null;
      let targetKind = 'enemy';
      let bestD = cl.style === 'guardian' ? 320 : Infinity;
      if (game.gameMode === 'pvp') {
        for (const bot of game.pvpBots) {
          if (bot.hp <= 0) continue;
          const d = dist(refX, refY, bot.x, bot.y);
          if (d < bestD) { bestD = d; target = bot; targetKind = 'bot'; }
        }
        for (const tm of game.remotePlayers) {
          if (!tm || tm.hp <= 0) continue;
          const d = dist(refX, refY, tm.x, tm.y);
          if (d < bestD) { bestD = d; target = tm; targetKind = 'remote'; }
        }
      } else {
        for (const e of game.enemies) {
          if (e.hp <= 0) continue;
          const d = dist(refX, refY, e.x, e.y);
          if (d < bestD) { bestD = d; target = e; targetKind = 'enemy'; }
        }
      }

      const dTarget = target ? dist(cl.x, cl.y, target.x, target.y) : Infinity;

      if (target) {
        const ang = Math.atan2(target.y - cl.y, target.x - cl.x);
        cl.angle = ang;

        if (cl.style === 'vanguard') {
          // 1. VANGUARD LEAPER: Charges head-on and launches high-arc Leaping Slam Attacks!
          if (cl.leapAnim > 0) {
            cl.leapAnim = Math.max(0, cl.leapAnim - dt);
            const prog = 1 - cl.leapAnim / 0.42;
            cl.jumpZ = Math.sin(prog * Math.PI) * 2.8;
            cl.heavyTilt = prog > 0.5 ? (prog - 0.5) * 1.2 : -prog * 0.4;
            cl.vx = Math.cos(ang) * cl.speed * 1.45;
            cl.vy = Math.sin(ang) * cl.speed * 1.45;
            if (cl.leapAnim <= 0) {
              spawnRingFx(cl.x, cl.y, 115, cl.color, 0.36, 5);
              spawnParticles(cl.x, cl.y, 18, cl.color, 80, 260, 2.5, 5.5, 0.4);
              applyCloneHit(target, targetKind, Math.round(cl.damage * 1.65), ang, 260, myId, myName);
            }
          } else {
            if (cl.specialCd <= 0 && dTarget > 95 && dTarget < 310) {
              cl.specialCd = rand(2.6, 3.8);
              cl.leapAnim = 0.42;
              cl.swingAnim = 0.4;
            } else if (dTarget > 56) {
              cl.vx = lerp(cl.vx, Math.cos(ang) * cl.speed, dt * 8);
              cl.vy = lerp(cl.vy, Math.sin(ang) * cl.speed, dt * 8);
            } else {
              cl.vx *= 0.78; cl.vy *= 0.78;
            }
          }
        } else if (cl.style === 'flanker') {
          // 2. FLANKER BLINKER: Swiftly circles around targets & shadow-blinks BEHIND them!
          const orbitAng = ang + cl.strafeDir * (dTarget > 125 ? 0.65 : 1.32);
          cl.vx = lerp(cl.vx, Math.cos(orbitAng) * cl.speed, dt * 10);
          cl.vy = lerp(cl.vy, Math.sin(orbitAng) * cl.speed, dt * 10);
          if (cl.specialCd <= 0 && dTarget < 340) {
            cl.specialCd = rand(2.4, 3.6);
            cl.strafeDir *= -1;
            spawnParticles(cl.x, cl.y, 10, cl.color, 40, 150, 2, 4, 0.32);
            const behindAng = ang + Math.PI + rand(-0.4, 0.4);
            cl.x = clamp(target.x + Math.cos(behindAng) * 58, WORLD.pad, WORLD.w - WORLD.pad);
            cl.y = clamp(target.y + Math.sin(behindAng) * 58, WORLD.pad, WORLD.h - WORLD.pad);
            spawnRingFx(cl.x, cl.y, 48, cl.color, 0.25, 3);
            cl.attackCd = 0; // Immediate backstab strike!
          }
        } else if (cl.style === 'whirlwind') {
          // 3. CYCLONE DERVISH: Weaves through foes while spinning 360° with AoE golden cyclones!
          if (cl.spinTimer > 0) {
            cl.spinTimer = Math.max(0, cl.spinTimer - dt);
            cl.spinAngle = game.time * 24;
            cl.vx = lerp(cl.vx, Math.cos(ang + Math.sin(game.time * 6) * 0.45) * cl.speed * 1.15, dt * 8);
            cl.vy = lerp(cl.vy, Math.sin(ang + Math.sin(game.time * 6) * 0.45) * cl.speed * 1.15, dt * 8);
            if (cl.attackCd <= 0) {
              cl.attackCd = 0.26;
              spawnRingFx(cl.x, cl.y, 105, cl.color, 0.24, 4);
              if (game.gameMode !== 'pvp') {
                for (const e of game.enemies) {
                  if (e.hp > 0 && dist(cl.x, cl.y, e.x, e.y) <= 108 + e.radius) {
                    applyCloneHit(e, 'enemy', Math.round(cl.damage * 0.65), Math.atan2(e.y - cl.y, e.x - cl.x), 140, myId, myName);
                  }
                }
              } else if (dTarget <= 115) {
                applyCloneHit(target, targetKind, Math.round(cl.damage * 0.65), ang, 140, myId, myName);
              }
            }
          } else {
            cl.vx = lerp(cl.vx, Math.cos(ang) * cl.speed, dt * 7);
            cl.vy = lerp(cl.vy, Math.sin(ang) * cl.speed, dt * 7);
            if (cl.specialCd <= 0 && dTarget < 135) {
              cl.specialCd = rand(3.0, 4.4);
              cl.spinTimer = 1.45;
            }
          }
        } else if (cl.style === 'skirmisher') {
          // 4. RANGED SKIRMISHER: Kites at mid-range (185-260px) & fires flying golden energy projectiles!
          let moveAng = ang + cl.strafeDir * 1.42;
          if (dTarget < 175) moveAng = ang + Math.PI + cl.strafeDir * 0.45; // Backpedal kite!
          else if (dTarget > 275) moveAng = ang + cl.strafeDir * 0.38; // Close slightly
          cl.vx = lerp(cl.vx, Math.cos(moveAng) * cl.speed, dt * 9);
          cl.vy = lerp(cl.vy, Math.sin(moveAng) * cl.speed, dt * 9);
          if (cl.specialCd <= 0 && dTarget < 420) {
            cl.specialCd = rand(1.35, 1.95);
            cl.strafeDir *= Math.random() < 0.4 ? -1 : 1;
            cl.swingAnim = 0.26;
            const cfg = heroCfg(cl.heroId);
            game.playerProjectiles.push({
              mode: cfg.s1Mode === 'wave_slash' || cfg.s1Mode === 'dragon_slash' || cfg.s1Mode === 'solar_fan' ? cfg.s1Mode : 'boomerang',
              heroId: cl.heroId, owner: cl, ownerId: myId, ownerName: myName, sourceTag: 'ally',
              x: cl.x + Math.cos(ang) * 24, y: cl.y + Math.sin(ang) * 24,
              vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
              radius: 17, damage: Math.round(cl.damage * 1.15),
              element: cfg.element, color: cl.color, accent: cl.accent,
              bouncesLeft: 1, returning: false, age: 0, maxAge: 0.9, hitCooldowns: new Map(), spin: ang,
            });
          }
        } else if (cl.style === 'vault') {
          // 5. ACROBAT VAULTER: Sharp zig-zag dashes with continuous rhythmic hops & piercing thrust lunges!
          const zig = Math.sin(game.time * 6.5 + cl.phaseOffset) * 0.95;
          cl.jumpZ = Math.abs(Math.sin(game.time * 8.5 + cl.phaseOffset)) * 1.35;
          const burst = cl.specialCd <= 0 && dTarget < 240;
          if (burst) {
            cl.specialCd = rand(1.9, 2.9);
            cl.vx = Math.cos(ang) * cl.speed * 2.1;
            cl.vy = Math.sin(ang) * cl.speed * 2.1;
            spawnParticles(cl.x, cl.y, 10, cl.color, 50, 180, 2, 4, 0.3);
          } else {
            cl.vx = lerp(cl.vx, Math.cos(ang + zig) * cl.speed, dt * 10);
            cl.vy = lerp(cl.vy, Math.sin(ang + zig) * cl.speed, dt * 10);
          }
        } else {
          // 6. GUARDIAN INTERCEPTOR: Tightly intercepts threats near Player with heavy defensive slams!
          if (dTarget > 54) {
            cl.vx = lerp(cl.vx, Math.cos(ang) * cl.speed * 1.15, dt * 10);
            cl.vy = lerp(cl.vy, Math.sin(ang) * cl.speed * 1.15, dt * 10);
          } else {
            cl.vx *= 0.75; cl.vy *= 0.75;
          }
        }

        // Standard close-range melee strike (for non-skirmishers & non-spinning moments)
        if (cl.style !== 'skirmisher' && cl.spinTimer <= 0 && dTarget <= 94 && cl.attackCd <= 0) {
          cl.attackCd = cl.style === 'flanker' ? 0.48 : 0.68;
          cl.swingAnim = 0.24;
          cl.swingDir *= -1;
          game.slashes.push({
            x: cl.x, y: cl.y, angle: ang, radius: 84, arc: 1.48,
            color: cl.color, accent: cl.accent, isFinisher: cl.style === 'guardian', life: 0.16, maxLife: 0.16,
          });
          applyCloneHit(target, targetKind, cl.damage, ang, cl.style === 'guardian' ? 240 : 120, myId, myName);
        }
      } else if (p) {
        // Distinct Idle / Patrol Formations around the Player when no target is nearby!
        const orbitSpd = cl.style === 'vault' ? 2.6 : cl.style === 'flanker' ? -2.2 : 1.3;
        const orbitR = cl.style === 'guardian' ? 75 : cl.style === 'skirmisher' ? 145 : 108;
        const goalA = game.time * orbitSpd + cl.phaseOffset;
        const gx = p.x + Math.cos(goalA) * orbitR;
        const gy = p.y + Math.sin(goalA) * orbitR;
        const ang = Math.atan2(gy - cl.y, gx - cl.x);
        cl.angle = ang;
        if (cl.style === 'vault') cl.jumpZ = Math.abs(Math.sin(game.time * 7 + cl.phaseOffset)) * 1.0;
        cl.vx = lerp(cl.vx, Math.cos(ang) * cl.speed * 0.9, dt * 7);
        cl.vy = lerp(cl.vy, Math.sin(ang) * cl.speed * 0.9, dt * 7);
      }

      cl.x = clamp(cl.x + cl.vx * dt, WORLD.pad, WORLD.w - WORLD.pad);
      cl.y = clamp(cl.y + cl.vy * dt, WORLD.pad, WORLD.h - WORLD.pad);
    }
  }

  // ============================================================================
  // MAIN RAF LOOP
  // ============================================================================
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  handleResize();
  initAmbientMotes();
  initUsernameInputs();
  initCoopSystem();
  requestAnimationFrame(frame);
})();
