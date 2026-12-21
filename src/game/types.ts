export type Direction = 'up' | 'down' | 'left' | 'right';

export type GameMode =
  | 'title'
  | 'intro'
  | 'overworld'
  | 'dialogue'
  | 'battle'
  | 'menu'
  | 'cutscene'
  | 'paused'
  | 'gameover'
  | 'chapter_end';

export type RoomId =
  | 'ruins_start'
  | 'ruins_flowey'
  | 'ruins_entrance'
  | 'ruins_switches'
  | 'ruins_dummy'
  | 'ruins_froggit_hall'
  | 'ruins_plaza'
  | 'ruins_napstablook'
  | 'ruins_leaf_fall'
  | 'ruins_perspective'
  | 'ruins_pillars'
  | 'ruins_mosaic_hall'
  | 'ruins_side_alcove'
  | 'ruins_overlook'
  | 'ruins_crack_chamber'
  | 'ruins_tree_courtyard'
  | 'vila_fds'
  | 'vila_house_froggit'
  | 'vila_house_whimsun'
  | 'vila_house_moldsmal'
  | 'vila_house_vegetoid'
  | 'vila_house_loox'
  | 'mylady_living'
  | 'mylady_kitchen'
  | 'mylady_hallway'
  | 'mylady_bedroom'
  | 'mylady_bathroom'
  | 'mylady_office'
  | 'toriel_home_foyer'
  | 'toriel_home_kitchen'
  | 'toriel_home_hallway'
  | 'toriel_home_bedroom'
  | 'toriel_home_toriel_room'
  | 'toriel_home_garden'
  | 'ruins_basement'
  | 'ruins_exit_gate'
  | 'ruins_end_flowey'
  | 'snowdin_forest_entry'
  | 'snowdin_bridge_path'
  | 'snowdin_doggo_post'
  | 'snowdin_ice_puzzle'
  | 'snowdin_zack_gauntlet'
  | 'snowdin_dogs_trail'
  | 'snowdin_greater_bridge'
  | 'snowdin_town'
  | 'snowdin_shop'
  | 'snowdin_inn'
  | 'snowdin_grillbys'
  | 'snowdin_zack_arena'
  | 'snowdin_waterfall_gate'
  | 'snowdin_brothers_house'
  | 'snowdin_undyne_house'
  | 'snowdin_library'
  | 'snowdin_frozen_river'
  | 'snowdin_secret_glade'
  | 'snowdin_zack_atelier'
  | 'snowdin_zack_outpost'
  | 'waterfall_entry'
  | 'waterfall_caverns'
  | 'waterfall_gerson_shop'
  | 'waterfall_temmie_village'
  | 'waterfall_bridge_seeds'
  | 'waterfall_tall_grass'
  | 'waterfall_hub_crossroads'
  | 'waterfall_echo_grotto'
  | 'waterfall_piano_hall'
  | 'waterfall_wish_cavern'
  | 'waterfall_mystery_corridor'
  | 'gaster_limbo'
  | 'waterfall_garbage_shore'
  | 'waterfall_napsta_house'
  | 'waterfall_crystal_puzzle'
  | 'waterfall_quiet_bridge'
  | 'waterfall_undyne_peak'
  | 'waterfall_hotland_gate'
  | 'waterfall_shyren_stage'
  | 'waterfall_river_crossing'
  | 'waterfall_mushroom_maze'
  | 'waterfall_secret_chamber'
  | 'waterfall_chase_crystals'
  | 'waterfall_chase_platforms'
  | 'waterfall_chase_bridge'
  | 'waterfall_chase_ravine'
  | 'waterfall_blook_acres'
  | 'waterfall_snail_farm'
  | 'waterfall_undyne_house'
  | 'waterfall_undyne_kitchen'
  | 'waterfall_undyne_dining'
  | 'waterfall_undyne_bedroom'
  | 'waterfall_undyne_training'
  | 'hotland_entry'
  | 'hotland_lab'
  | 'hotland_lab_annex'
  | 'hotland_vent_corridor'
  | 'hotland_foundry_valves'
  | 'hotland_foundry_platforms'
  | 'hotland_foundry_machines'
  | 'hotland_box_puzzle'
  | 'hotland_cooking_studio'
  | 'hotland_guards_bridge'
  | 'hotland_transport_hub'
  | 'hotland_art_club'
  | 'hotland_transport_crates'
  | 'hotland_transport_elevators'
  | 'hotland_market_district'
  | 'hotland_research_wing'
  | 'hotland_blue_walk'
  | 'hotland_energy_grid'
  | 'hotland_news_studio'
  | 'hotland_musical_stage'
  | 'hotland_conveyor_puzzle'
  | 'hotland_security_gauntlet'
  | 'hotland_muffet_lair'
  | 'mtt_resort_lobby'
  | 'mtt_resort_alley'
  | 'hotland_date_terrace'
  | 'core_entrance'
  | 'core_crossroads'
  | 'core_branch_west'
  | 'core_branch_east'
  | 'core_cooling_duct'
  | 'core_archive_room'
  | 'core_sage_chamber'
  | 'core_warrior_arena'
  | 'core_laser_bridge'
  | 'core_puzzle_nexus'
  | 'core_observatory'
  | 'core_secret_vault'
  | 'core_final_corridor'
  | 'hotland_end_threshold'
  | 'true_lab_entry'
  | 'true_lab_sinks'
  | 'true_lab_bedroom'
  | 'true_lab_corridor'
  | 'true_lab_bath'
  | 'true_lab_power'
  | 'new_home_entry'
  | 'new_home_garden_memory'
  | 'new_home_house'
  | 'new_home_library'
  | 'new_home_basement_coffins'
  | 'judgement_hall'
  | 'new_home_the_end'
  | 'throne_room'
  | 'barrier_room'
  | 'surface_overlook';

export type PortraitId =
  | 'none'
  | 'flowey_smug'
  | 'flowey_wicked'
  | 'flowey_hesitant'
  | 'flowey_shocked'
  | 'toriel_warm'
  | 'toriel_worried'
  | 'toriel_anxious'
  | 'toriel_shocked'
  | 'toriel_sad'
  | 'toriel_determined'
  | 'chara_neutral'
  | 'chara_amused'
  | 'chara_cold'
  | 'napstablook'
  | 'froggit'
  | 'blue_calm'
  | 'blue_smirk'
  | 'blue_anxious'
  | 'blue_serious'
  | 'blue_flustered'
  | 'zack_proud'
  | 'zack_happy'
  | 'zack_shocked'
  | 'zack_determined'
  | 'doggo'
  | 'lesser_dog'
  | 'dog_couple'
  | 'greater_dog'
  | 'grillby'
  | 'snowdin_shop'
  | 'snowdin_npc'
  | 'undyne_fierce'
  | 'undyne_confident'
  | 'undyne_blush'
  | 'undyne_empathetic'
  | 'kid_excited'
  | 'kid_worried'
  | 'gaster_calm'
  | 'gaster_smirk'
  | 'waterfall_npc'
  | 'alphys_shy'
  | 'alphys_excited'
  | 'alphys_nervous'
  | 'alphys_blush'
  | 'mettaton_box'
  | 'mettaton_ex'
  | 'muffet'
  | 'rg01'
  | 'rg02'
  | 'hotland_npc'
  | 'asgore_sad'
  | 'asgore_determined'
  | 'asgore_warm'
  | 'asgore_calm'
  | 'asgore_fierce'
  | 'asriel_kid'
  | 'asriel_god'
  | 'omega_flowey'
  | 'amalgamate'
  | 'town_npc'
  | 'temmie'
  | 'nicecream'
  | 'bratty'
  | 'catty'
  | 'heats'
  | 'burgerpants'
  | 'gerson'
  | 'clam_girl'
  | 'river_person'
  | 'fuku_fire'
  | 'mylady_warm'
  | 'mylady_smug'
  | 'mylady_worried'
  | 'mylady_happy'
  | 'whimsun_npc'
  | 'moldsmal_npc'
  | 'vegetoid_npc'
  | 'loox_npc'
  | 'librarian'
  | 'angler'
  | 'mina'
  | 'teo'
  | 'luma'
  | 'frisk';

export type SpeakerVoice =
  | 'narrator'
  | 'flowey'
  | 'toriel'
  | 'chara'
  | 'napstablook'
  | 'monster'
  | 'blue'
  | 'zack'
  | 'grillby'
  | 'dog'
  | 'undyne'
  | 'kid'
  | 'gaster'
  | 'alphys'
  | 'mettaton'
  | 'muffet'
  | 'guard'
  | 'asgore'
  | 'asriel'
  | 'amalgamate'
  | 'mylady';

export interface DialogueChoice {
  label: string;
  nextIndex?: number;
  setFlag?: string;
  triggerAction?: string;
  reply?: DialogueLine[];
}

export interface DialogueLine {
  text: string;
  speaker?: string;
  portrait?: PortraitId;
  voice?: SpeakerVoice;
  choices?: DialogueChoice[];
  onCompleteAction?: string;
  /** Optional glitch effect on text/portrait for universal crack moments */
  glitch?: boolean;
}

export interface ItemDef {
  id: string;
  name: string;
  shortName: string;
  type: 'heal' | 'weapon' | 'armor';
  healAmount?: number;
  atkBonus?: number;
  defBonus?: number;
  description: string;
  price?: number;
}

export interface PlayerStats {
  name: string;
  lv: number;
  hp: number;
  maxHp: number;
  baseAtk: number;
  baseDef: number;
  xp: number;
  gold: number;
  weaponId: string;
  armorId: string;
}

export interface StoryFlags {
  introSeen: boolean;
  floweyMet: boolean;
  torielMet: boolean;
  torielWalkActive: boolean;
  switch1Pressed: boolean;
  switch2Pressed: boolean;
  switchesSolved: boolean;
  dummyDone: boolean;
  dummyOutcome: 'none' | 'spared' | 'fought';
  torielPhoneReceived: boolean;
  froggitHallDone: boolean;
  candyTaken: number;
  rockPushed: boolean;
  napstablookDone: boolean;
  napstablookOutcome: 'none' | 'spared' | 'fought';
  perspectiveLeverA: boolean;
  perspectiveLeverB: boolean;
  perspectiveSolved: boolean;
  ribbonTaken: boolean;
  knifeTaken: boolean;
  torielHomeArrived: boolean;
  torielHomeSecretFound: boolean;
  sleptInBed: boolean;
  gotPie: boolean;
  askedToLeave: boolean;
  basementWarn1: boolean;
  basementWarn2: boolean;
  basementWarn3: boolean;
  torielBossDone: boolean;
  torielOutcome: 'none' | 'spared' | 'killed';
  killsCount: number;
  sparesCount: number;
  killedLog: string;
  killsWaterfall: number;
  killsRuins: number;
  killsHotland: number;
  killsSnowdin: number;
  seenScenes: string;
  sparedLog: string;
  talkedTorielCount: number;
  spiderBought: boolean;
  // V3.1 Ruins expansion & Vila FDS flags
  torielFlavorChoice: 'none' | 'cinnamon' | 'butterscotch';
  ruinsOverlookSeen: boolean;
  crackStartSeen: boolean;
  crackPlazaSeen: boolean;
  crackPillarsSeen: boolean;
  ruinsCrackSecretFound: boolean;
  spiderPurchaseCount: number;
  spiderTalked: boolean;
  spiderWebSecretFound: boolean;
  basementSecretFound: boolean;
  ruinsActNotes: string;
  vilaFdsVisited: boolean;
  vilaFdsNoticeSeen: boolean;
  myLadyMet: boolean;
  myLadyQuestStarted: boolean;
  myLadyHintLevel: number;
  myLadyPhotoSeen: boolean;
  myLadyKitchenClue: boolean;
  myLadyHallwayClue: boolean;
  myLadyBedroomClue: boolean;
  myLadyBathroomClue: boolean;
  myLadyNecklaceFound: boolean;
  myLadyKeyReceived: boolean;
  myLadyChainUnlocked: boolean;
  myLadyNeutralChainForced: boolean;
  // Act 2: Snowdin flags
  ruinsCompleted: boolean;
  snowdinTwigBroken: boolean;
  blueFirstMet: boolean;
  bridgeBrothersMet: boolean;
  doggoDone: boolean;
  doggoOutcome: 'none' | 'spared' | 'killed';
  snowLever1: boolean;
  snowLever2: boolean;
  zackSeqStep: number;
  zackSeqSolved: boolean;
  zackLamps: number;
  zackLampsSolved: boolean;
  icePuzzleSolved: boolean;
  dogsCoupleDone: boolean;
  dogsCoupleOutcome: 'none' | 'spared' | 'killed';
  lesserDogDone: boolean;
  lesserDogOutcome: 'none' | 'spared' | 'killed';
  snowmanPieceTaken: boolean;
  greaterDogDone: boolean;
  greaterDogOutcome: 'none' | 'spared' | 'killed';
  grillbysVisited: boolean;
  grillbysFood: 'none' | 'burg' | 'fries';
  innSlept: boolean;
  zackBossDone: boolean;
  zackOutcome: 'none' | 'spared' | 'killed';
  zackCaptures: number;
  zackBattleSkipped: boolean;
  snowdinCompleted: boolean;
  snowdinKillsCount: number;
  snowdinSparesCount: number;
  // Snowdin House & Cooking Event
  brothersHouseVisited: boolean;
  cookingEventDone: boolean;
  cookingQuality: 'none' | 'perfect' | 'chaotic';
  // V3.2 Snowdin Expansion & 5 New Zack Puzzles
  snowdinLibraryVisited: boolean;
  snowdinLibraryBooksRead: string;
  snowdinRiverVisited: boolean;
  snowdinFishCount: number;
  snowdinFishLog: string;
  snowdinFishRareFound: boolean;
  snowdinRiverCacheFound: boolean;
  snowdinGladeVisited: boolean;
  snowdinGladeSecretFound: boolean;
  snowdinGladeCrackSeen: boolean;
  snowdinTownBunnyTalks: number;
  snowdinTownBearTalks: number;
  snowdinTownKidTalks: number;
  snowdinInnBookSeen: boolean;
  snowdinShopShelfSeen: boolean;
  // Zack New Puzzle 1: Bússola dos Ventos Congelados
  zpWindA: number;
  zpWindB: number;
  zpWindC: number;
  zpWindD: number;
  zpWindAttempts: number;
  zpWindHints: number;
  zpWindSolved: boolean;
  zpWindAltSolved: boolean;
  // Zack New Puzzle 2: Cofre da Patrulha (Três Discos)
  zpDial1: number;
  zpDial2: number;
  zpDial3: number;
  zpDialAttempts: number;
  zpDialHints: number;
  zpDialSolved: boolean;
  // Zack New Puzzle 3: Rota do Gelo Fino
  zpIcePath: string;
  zpIceAttempts: number;
  zpIceHints: number;
  zpIceSolved: boolean;
  zpIceAltSolved: boolean;
  // Zack New Puzzle 4: Eco dos Sinos da Guarda
  zpBellStep: number;
  zpBellAttempts: number;
  zpBellHints: number;
  zpBellSolved: boolean;
  // Zack New Puzzle 5: Balança de Suprimentos
  zpScaleMask: number;
  zpScaleSnow: boolean;
  zpScaleAttempts: number;
  zpScaleHints: number;
  zpScaleSolved: boolean;
  zpScaleAltSolved: boolean;
  // Act 3: Waterfall flags
  waterfallEntered: boolean;
  kidMet: boolean;
  kidFollowerActive: boolean;
  seed1Placed: boolean;
  seed2Placed: boolean;
  seed3Placed: boolean;
  seed4Placed: boolean;
  seedPuzzleSolved: boolean;
  undyneAmbushDone: boolean;
  blueWaterfallTalked: boolean;
  crystalTone1: boolean;
  crystalTone2: boolean;
  crystalTone3: boolean;
  crystalPuzzleSolved: boolean;
  madDummyDone: boolean;
  madDummyOutcome: 'none' | 'spared' | 'killed';
  kidCliffEventDone: boolean;
  kidCliffSaved: boolean;
  undyneMentionedBlue: number;
  gasterDoorVisible: boolean;
  gasterLimboVisited: boolean;
  gasterChessSeen: boolean;
  undyneBossDone: boolean;
  undyneOutcome: 'none' | 'spared' | 'killed';
  waterfallCompleted: boolean;
  waterfallKillsCount: number;
  waterfallSparesCount: number;
  blueUndyneBond: number;
  // V3.4 Waterfall complete expansion flags
  wfShyrenSpecialDone: boolean;
  wfShyrenOutcome: 'none' | 'harmonized' | 'spared' | 'fled' | 'killed';
  wfShyrenConfidence: number;
  wfShyrenNapstaReacted: boolean;
  wfShyrenMettatonNoted: boolean;
  wfRiverVisited: boolean;
  wfRiverIntroSeen: boolean;
  wfRiverCrossed: boolean;
  wfRiverSecretFound: boolean;
  wfRiverPearlTaken: boolean;
  wfRiverPoiIslet: boolean;
  wfRiverPoiEcho: boolean;
  wfRiverPoiCove: boolean;
  wfRiverBoatLane: number;
  wfMazeVisited: boolean;
  wfMazeLitMask: number;
  wfMazeSolved: boolean;
  wfMazeSecretFound: boolean;
  wfTemmieShortcutFound: boolean;
  wfSecretChamberFound: boolean;
  wfSecretSwitch1: boolean;
  wfSecretSwitch2: boolean;
  wfSecretSwitch3: boolean;
  wfSecretPuzzleSolved: boolean;
  wfSecretBonusFound: boolean;
  wfSecretTeaTaken: boolean;
  wfInscriptionsReadMask: number;
  wfChaseSeg2Done: boolean;
  wfChaseSeg3Done: boolean;
  wfChaseSeg4Done: boolean;
  wfChaseSecretFound: boolean;
  wfChaseRavineDone: boolean;
  wfChaseHidesUsed: number;
  wfChaseRockDodged: boolean;
  wfChaseBlueMomentSeen: boolean;
  wfBlookAcresVisited: boolean;
  wfSnailFarmVisited: boolean;
  wfSnailRaceWins: number;
  wfSnailRaceBestTime: number;
  wfSnailPrizeTaken: boolean;
  wfEchoMemoriesReadMask: number;
  wfUndyneHouseUnlocked: boolean;
  wfUndyneHouseVisited: boolean;
  wfUndyneHouseActivityDone: boolean;
  wfUndyneHouseOutcome: 'none' | 'chaos_fun' | 'surprising_feast' | 'blue_saved_dinner';
  wfUndyneHouseBondGranted: boolean;
  wfUndyneHouseBedroomSeen: boolean;
  wfUndyneHouseGuardCornerSeen: boolean;
  wfUhInviteChoice: 'none' | 'lets_go' | 'close_friends' | 'blue_nervous';
  wfUhWalkTalkDone: boolean;
  wfUhArrivalSeen: boolean;
  wfUhMg1Done: boolean;
  wfUhMg1Score: number;
  wfUhMg1Tier: 'none' | 'bad' | 'ok' | 'great';
  wfUhMg2Done: boolean;
  wfUhMg2Score: number;
  wfUhMg2Tier: 'none' | 'disaster' | 'decent' | 'excellent';
  wfUhMg2BlueSaved: boolean;
  wfUhMg3Done: boolean;
  wfUhMg3Score: number;
  wfUhMg3Tier: 'none' | 'fail' | 'mid' | 'success';
  wfUhMg3BlueJoined: boolean;
  wfUhBlueUndyneTalkDone: boolean;
  wfUhBedroomAllowed: boolean;
  wfUhFinalChoice: 'none' | 'fun' | 'close' | 'return' | 'food';
  wfBlookTapeLinked: boolean;
  // Act 4: Hotland & CORE flags
  hotlandEntered: boolean;
  alphysLabVisited: boolean;
  phoneUpgraded: boolean;
  alphysFanficRead: boolean;
  blueLabNotesRead: boolean;
  quizShowDone: boolean;
  quizScore: number;
  hotlandLasersDisabled: boolean;
  ventSwitch1: boolean;
  ventSwitch2: boolean;
  ventPuzzleSolved: boolean;
  cookingShowDone: boolean;
  cookingShowScore: number;
  royalGuardsDone: boolean;
  rgOutcome: 'none' | 'spared' | 'killed';
  newsShowDone: boolean;
  newsShowScore: number;
  muffetDone: boolean;
  muffetOutcome: 'none' | 'spared' | 'killed';
  muffetDonutBought: boolean;
  resortInnSlept: boolean;
  alphysDateRecruited: boolean;
  dateDecorChoice: 'none' | 'lanterns' | 'neon';
  dateActivityChoice: 'none' | 'tea_duel' | 'pasta';
  dateMettatonAssist: boolean;
  blueUndyneDateDone: boolean;
  coreWestNode: boolean;
  coreEastNode: boolean;
  corePuzzleSolved: boolean;
  coreConduit1: boolean;
  coreConduit2: boolean;
  coreConduit3: boolean;
  coreConduitsSolved: boolean;
  coreLaserOverride: boolean;
  gersonVisited: boolean;
  clamGirlMet: boolean;
  lastEnemyId: string;
  lastEnemyOutcome: 'spared' | 'killed' | 'fled' | '';
  asrielCheckpoint: boolean;
  snowdinTrainingDone: boolean;
  temmieQuestDone: boolean;
  napstaWaterfallMet: boolean;
  mettatonBossDone: boolean;
  mettatonOutcome: 'none' | 'spared' | 'killed';
  hotlandGasterDoorVisible: boolean;
  gasterReturnRoom: string;
  hotlandCompleted: boolean;
  hotlandKillsCount: number;
  hotlandSparesCount: number;
  // Hotland V3.5 complete expansion flags
  hlFoundryValveStep: number;
  hlFoundryValvesSolved: boolean;
  hlFoundryPlatformsVisited: boolean;
  hlFoundryPlatformsCleared: boolean;
  hlFoundryMachineAOff: boolean;
  hlFoundryMachineBOff: boolean;
  hlFoundryFlowDiverted: boolean;
  hlFoundryMachinesSolved: boolean;
  hlTransportHubVisited: boolean;
  hlTransportConveyorDir: number;
  hlTransportHubSolved: boolean;
  hlTransportCratesSolved: boolean;
  hlTransportPlate1: boolean;
  hlTransportPlate2: boolean;
  hlTransportElevStep: number;
  hlTransportElevSolved: boolean;
  hlMarketVisited: boolean;
  hlMarketNpcChattedMask: number;
  hlResearchVisited: boolean;
  hlResearchLogsMask: number;
  hlResearchDoorOpen: boolean;
  hlResearchKeyTaken: boolean;
  hlArtClubVisited: boolean;
  hlArtTalkMask: number;
  hlArtPaintingsDone: number;
  hlArtPrizeTaken: boolean;
  hlArtArcChoice: 'none' | 'harmony' | 'bold' | 'abstract';
  hlEnergyNodesMask: number;
  hlEnergyGridSolved: boolean;
  hlMusicalShowDone: boolean;
  hlMusicalShowScore: number;
  hlMusicalShowTier: 'none' | 'low' | 'mid' | 'high';
  hlSecurityCrateDone: boolean;
  hlSecuritySensorOff: boolean;
  hlSecuritySolved: boolean;
  // Blue Pacifist Exclusive Event 1: Cookie Stand
  hlCookieVisits: number;
  hlCookieTopicsMask: number;
  hlCookieBoughtCount: number;
  hlCookieDeclined: boolean;
  // Blue Pacifist Exclusive Event 2: Walk & Grillby's + Toriel Story
  hlBlueWalkOffered: boolean;
  hlBlueWalkDeclined: boolean;
  hlBlueWalkActive: boolean;
  hlBlueWalkDone: boolean;
  hlBlueGrillbysGreetMask: number;
  hlBlueTorielStoryDone: boolean;
  hlBlueTorielVariant: 'none' | 'alive' | 'dead';
  // Enhanced Date tracking
  hlDateArrivalDone: boolean;
  hlDateMgDone: boolean;
  hlDateMgScore: number;
  hlDateMgTier: 'none' | 'chaos' | 'fun' | 'great';
  // Resort / Guards / Muffet / CORE expansions
  hlResortExtrasMask: number;
  hlMuffetExtrasMask: number;
  coreCoolingSolved: boolean;
  coreCoolingStep: number;
  coreArchiveMask: number;
  coreArchiveVisited: boolean;
  // Act 5: True Lab, New Home, Judgement, Asgore & Endings
  trueLabUnlocked: boolean;
  trueLabEntered: boolean;
  trueLabPowerRestored: boolean;
  amalgamateDone: boolean;
  trueLabCompleted: boolean;
  trueLabVinesBlocked: boolean;
  newHomeEntered: boolean;
  newHomeStoryStage: number;
  wornDaggerTaken: boolean;
  heartLocketTaken: boolean;
  coffinsInspected: boolean;
  judgementDone: boolean;
  blueBossDone: boolean;
  blueBossDefeated: boolean;
  asgoreIntroSeen: boolean;
  asgoreBattleDone: boolean;
  asgoreOutcome: 'none' | 'spared' | 'killed';
  omegaFloweyDone: boolean;
  omegaFloweyOutcome: 'none' | 'spared' | 'killed';
  asrielBattleDone: boolean;
  barrierBroken: boolean;
  postGameUnlocked: boolean;
  torielStayChoice: 'none' | 'stay' | 'leave';
  genocideCharaChoice: 'none' | 'erase' | 'refuse';
  act5Route: 'none' | 'true_pacifist' | 'neutral' | 'genocide';
  act5Completed: boolean;
  // V3.7 True Pacifist ending expansion flags
  theEndEntered: boolean;
  nhStoryMask: number;
  blueTorielMet: boolean;
  asrielLostSoulsMask: number;
  // V3.8 Story Memory & consolidation flags
  asrielLostSoulActsJson: string;
  creditsCompleted: boolean;
  surfaceHumanTalksMask: number;
  droppedItemsJson: string;
  // V3.9 Neutral Ending Branching Tree flags
  asgorePlayerChoice: 'none' | 'spare' | 'kill';
  neutralEndingId: string;
  genocideAbortedRegion: 'none' | 'ruins' | 'snowdin' | 'waterfall' | 'hotland';
  friskUndyneTrust: 'none' | 'spared' | 'trusted' | 'betrayed';
  neutralEndingJson: string;
  // V4.0 Genocide Route update flags
  genoShopQcItemsTaken: string;
  genoShopQcGoldTaken: boolean;
  genoShopQcNoteRead: boolean;
  genoShopAlleyItemsTaken: string;
  genoShopAlleyGoldTaken: boolean;
  genoShopAlleyNoteRead: boolean;
  zackFalseMercyChoice: 'none' | 'fight' | 'mercy';
  undyingSeen: boolean;
  blueFinisherEndingSeen: boolean;
  torielDeathSeqSeen: boolean;
  undyneDeathSeqSeen: boolean;
  undyneUndyingDeathRegistered: boolean;
  [key: string]: boolean | number | string;
}

export interface SaveData {
  version: number;
  slotId?: 'slot_1' | 'slot_2' | 'slot_3';
  roomId: RoomId;
  x: number;
  y: number;
  facing: Direction;
  stats: PlayerStats;
  inventory: string[];
  dimensionalBox?: string[];
  flags: StoryFlags;
  memory?: import('./storyMemory').StoryMemoryData;
  playTimeSeconds: number;
  savedAtIso: string;
}

export type TileType =
  | 0 // Floor (Ruins stone)
  | 1 // Wall (Purple Ruins brick)
  | 2 // Grass / Mossy stone
  | 3 // Golden flowers bed
  | 4 // Dark void / chasm
  | 5 // Water / puddle
  | 6 // Spikes (active)
  | 7 // Spikes (retracted)
  | 8 // Home wood floor
  | 9 // Home wall
  | 10 // Home rug / carpet
  | 11 // Cracked reality tile (subtle purple/static fissure)
  | 12 // Exit grand floor
  | 13 // Snowdin snow floor
  | 14 // Snowdin packed snow trail
  | 15 // Frozen reflective ice floor
  | 16 // Snow-covered dense pine wall
  | 17 // Frozen river / icy gorge
  | 18 // Wooden Snowdin bridge planks
  | 19 // Snowdin wooden cabin wall
  | 20 // Grillby's / Inn warm wooden floor
  | 21 // Waterfall dark slate cavern floor
  | 22 // Waterfall glowing deep cavern wall
  | 23 // Waterfall animated bioluminescent shallow water / stream
  | 24 // Waterfall rushing chasm / waterfall basin (solid)
  | 25 // Waterfall damp wooden boardwalk
  | 26 // Waterfall tall glowing reeds (walkable, dense)
  | 27 // Waterfall luminous lotus bridge (from Bridge Seeds)
  | 28 // Gaster Limbo monochrome void tile
  | 29 // Hotland industrial metal floor
  | 30 // Hotland magma / lava chasm (solid)
  | 31 // Hotland industrial steel-crimson wall (solid)
  | 32 // Hotland steam vent / catwalk grate (walkable)
  | 33 // Hotland active laser barrier (solid)
  | 34 // MTT Resort polished marble floor
  | 35 // CORE glowing cobalt-violet grid floor
  | 36 // CORE sleek tech wall (solid)
  | 37 // True Lab dark sterile floor
  | 38 // True Lab rusted/dark laboratory wall (solid)
  | 39 // New Home monumental gray stone floor
  | 40 // New Home monumental gray arch wall (solid)
  | 41 // New Home Residence warm gray-gold floor
  | 42 // New Home Residence stone-cream wall (solid)
  | 43 // New Home Residence golden-amber carpet
  | 44 // Judgement Hall golden sunlit marble floor
  | 45 // Judgement Hall tall golden pillar tile (solid)
  | 46 // Throne Room royal golden-amber runner
  | 47 // Barrier blinding silver/white threshold
  | 48 // Surface sunlit green meadow grass
  | 49 // Surface mountain cliff wall (solid)
  | 50 // Vila FDS cobblestone street (walkable)
  | 51 // Vila FDS mossy garden path (walkable)
  | 52 // Vila FDS subterranean canal water (solid)
  | 53 // Vila FDS wooden footbridge (walkable)
  | 54 // My Lady human warm hardwood floor (walkable)
  | 55 // My Lady clean ceramic tile floor (walkable)
  | 56 // Soft pastel/rose woven carpet (walkable)
  | 57 // Snowdin Library warm oak hardwood floor (walkable)
  | 58 // Snowdin Library navy-burgundy reading carpet (walkable)
  | 59 // Snowdin Frozen River deep shimmering water/ice (solid)
  | 60 // Secret Glade deep twilight snowdrift floor (walkable)
  | 61 // Secret Glade ancient carved frost stone (walkable)
  | 62; // Zack puzzle courtyard stone-ice pad (walkable)

export interface DoorTrigger {
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: RoomId;
  spawnX: number;
  spawnY: number;
  spawnFacing: Direction;
  requiredFlag?: keyof StoryFlags;
  lockedMessage?: string;
}

export interface RoomObject {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  solid: boolean;
  facing?: Direction;
  walkPhase?: number;
  sprite:
    | 'save_star'
    | 'switch_off'
    | 'switch_marked_off'
    | 'switch_on'
    | 'lever_off'
    | 'lever_on'
    | 'dummy'
    | 'candy_pedestal'
    | 'rock'
    | 'napstablook'
    | 'spider_web'
    | 'froggit_npc'
    | 'sign'
    | 'pillar'
    | 'dead_tree'
    | 'bookshelf'
    | 'chair'
    | 'fireplace'
    | 'stove'
    | 'fridge'
    | 'sink'
    | 'bed'
    | 'toriel_bed'
    | 'table_pie'
    | 'mirror'
    | 'flower_vase'
    | 'toy_chest'
    | 'family_frame'
    | 'garden_bench'
    | 'watering_can'
    | 'cactus'
    | 'pantry'
    | 'wardrobe'
    | 'diary_desk'
    | 'window_ruins'
    | 'lamp_warm'
    | 'ribbon_sparkle'
    | 'knife_sparkle'
    | 'flowey'
    | 'toriel'
    | 'crack_lore'
    | 'phone_item'
    | 'blue_npc'
    | 'zack_npc'
    | 'doggo_npc'
    | 'lesser_dog_npc'
    | 'dogs_couple_npc'
    | 'greater_dog_npc'
    | 'grillby_npc'
    | 'shopkeeper_npc'
    | 'innkeeper_npc'
    | 'town_bunny'
    | 'town_bear'
    | 'town_kid'
    | 'snowman'
    | 'pine_tree'
    | 'holiday_tree'
    | 'sentry_booth'
    | 'stool'
    | 'counter'
    | 'snow_lever_off'
    | 'zp_sign' | 'zp_blue' | 'zp_blue_on' | 'zp_orange' | 'zp_orange_on' | 'zp_white' | 'zp_white_on' | 'zp_lamp_off' | 'zp_lamp_on'
    | 'snow_lever_on'
    | 'twig'
    | 'undyne_npc'
    | 'kid_monster_npc'
    | 'gaster_npc'
    | 'gaster_door'
    | 'echo_flower'
    | 'glowing_mushroom'
    | 'crystal_pillar'
    | 'crystal_switch_off'
    | 'crystal_switch_on'
    | 'bridge_seed'
    | 'onion_npc'
    | 'temmie_npc'
    | 'mad_dummy_npc'
    | 'couch_blue'
    | 'cooking_pot'
    | 'chess_table'
    | 'waterfall_cascade'
    | 'alphys_npc'
    | 'mettaton_npc'
    | 'mettaton_ex_npc'
    | 'muffet_npc'
    | 'rg_guard_npc'
    | 'resort_npc'
    | 'terminal'
    | 'laser_emitter'
    | 'steam_vent'
    | 'elevator_door'
    | 'bomb_prop'
    | 'fanfic_note'
    | 'lab_monitor'
    | 'date_table'
    | 'fountain'
    | 'lab_vat'
    | 'amalgamate_npc'
    | 'power_generator'
    | 'coffin'
    | 'throne'
    | 'asgore_npc'
    | 'vine_barrier'
    | 'barrier_portal'
    | 'soul_capsule'
    | 'nicecream_npc'
    | 'bratty_npc'
    | 'catty_npc'
    | 'heats_npc'
    | 'burgerpants_npc'
    | 'gerson_npc'
    | 'clam_girl_npc'
    | 'river_person_npc'
    | 'fuku_fire_npc'
    | 'menu_board'
    | 'wall_photo'
    | 'war_plaque'
    | 'space_poster'
    | 'tea_mug'
    | 'stone_plaque'
    | 'temmie_shop'
    | 'temmie_artist'
    | 'temmie_chef'
    | 'temmie_sleepy'
    | 'temmie_rival'
    | 'mylady_npc'
    | 'whimsun_npc'
    | 'moldsmal_npc'
    | 'vegetoid_npc'
    | 'loox_npc'
    | 'chain_lock'
    | 'chain_broken'
    | 'telescope'
    | 'crack_portal'
    | 'spider_jar'
    | 'spider_notice'
    | 'loose_brick'
    | 'velvet_box'
    | 'creator_desk'
    | 'sofa_cozy'
    | 'tv_stand'
    | 'dining_table'
    | 'bathtub'
    | 'vanity_sink'
    | 'laundry_basket'
    | 'whiteboard'
    | 'couple_frame'
    | 'tea_table'
    | 'hammock_bed'
    | 'planter_box'
    | 'soup_pot'
    | 'eye_window'
    | 'lens_shelf'
    | 'vinyl_player'
    | 'lantern_post'
    | 'village_bench'
    | 'mailbox_ghost'
    | 'street_fountain'
    | 'key_dish'
    | 'double_bed'
    | 'librarian_npc'
    | 'angler_npc'
    | 'bookshelf_tall'
    | 'bookshelf_small'
    | 'reading_table'
    | 'kids_rug_corner'
    | 'book_stack'
    | 'culture_display'
    | 'fishing_spot'
    | 'tackle_bucket'
    | 'frozen_relic'
    | 'frost_monolith'
    | 'snow_lantern'
    | 'bulletin_board'
    | 'weathervane_n'
    | 'weathervane_e'
    | 'weathervane_s'
    | 'weathervane_w'
    | 'patrol_dial_0'
    | 'patrol_dial_1'
    | 'patrol_dial_2'
    | 'ice_pad_idle'
    | 'ice_pad_lit'
    | 'ice_pad_crack'
    | 'bell_cyan'
    | 'bell_gold'
    | 'bell_red'
    | 'bell_green'
    | 'crate_light'
    | 'crate_med'
    | 'crate_heavy'
    | 'balance_scale'
    | 'honor_medal'
    | 'display_shelf'
    | 'guest_book'
  | 'patrol_crate'
  | 'dog_bowl'
  | 'cookie_stand'
  | 'cookie_crate'
  | 'foundry_valve'
  | 'foundry_valve_on'
  | 'foundry_machine'
  | 'foundry_machine_off'
  | 'push_crate'
  | 'energy_node_off'
  | 'energy_node_on'
  | 'art_easel'
  | 'art_sculpture'
  | 'art_mina_npc'
  | 'art_teo_npc'
  | 'art_luma_npc'
  | 'market_stall_food'
  | 'market_stall_tea'
  | 'cafe_table'
  | 'jukebox_fancy'
  | 'spider_baker_npc'
  | 'guard_helper_npc'
  | 'resort_bellhop_npc'
  | 'music_spot'
  | 'human_npc_0'
  | 'human_npc_1'
  | 'human_npc_2'
  | 'human_npc_3'
  | 'human_npc_4'
  | 'human_npc_5'
  | 'none';
  hiddenIfFlag?: keyof StoryFlags;
  shownIfFlag?: keyof StoryFlags;
  onInteractId: string;
  label?: string;
}

export interface TriggerZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onceFlag?: keyof StoryFlags;
  eventId: string;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  width: number; // in tiles
  height: number; // in tiles
  tiles: TileType[][];
  doors: DoorTrigger[];
  objects: RoomObject[];
  triggers: TriggerZone[];
  encounterPool?: string[];
  encounterRate?: number; // chance per step frame
  music:
    | 'ruins'
    | 'home'
    | 'tense'
    | 'snowdin'
    | 'town'
    | 'grillbys'
    | 'zack'
    | 'waterfall'
    | 'undyne'
    | 'gaster'
    | 'hotland'
    | 'lab'
    | 'mettaton'
    | 'muffet'
    | 'core'
    | 'date'
    | 'true_lab'
    | 'new_home'
    | 'judgement'
    | 'asgore'
    | 'his_theme'
    | 'surface_sunset'
    | 'none';
  hasTorielFollower?: boolean;
  torielAnchor?: { x: number; y: number };
  hasKidFollower?: boolean;
}

export type EnemyId =
  | 'flowey_tutorial'
  | 'dummy'
  | 'froggit'
  | 'whimsun'
  | 'moldsmal'
  | 'loox'
  | 'vegetoid'
  | 'napstablook'
  | 'toriel_boss'
  | 'snowdrake'
  | 'icecap'
  | 'chilldrake'
  | 'doggo'
  | 'lesser_dog'
  | 'dogamy_dogaressa'
  | 'greater_dog'
  | 'zack_boss'
  | 'aaron'
  | 'woshua'
  | 'moldbygg'
  | 'shyren'
  | 'mad_dummy'
  | 'undyne_boss'
  | 'vulkin'
  | 'tsunderplane'
  | 'pyrope'
  | 'royal_guards'
  | 'muffet_boss'
  | 'final_froggit'
  | 'knight_knight'
  | 'madjick'
  | 'mettaton_boss'
  | 'mettaton_neo'
  | 'amalgamate_endogeny'
  | 'blue_boss'
  | 'asgore_boss'
  | 'omega_flowey_boss'
  | 'froggit_whimsun'
  | 'snowdrake_icecap'
  | 'aaron_woshua'
  | 'vulkin_tsunderplane'
  | 'asriel_boss';

export interface ActOption {
  id: string;
  name: string;
  description?: string;
}

export interface BattleBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  kind:
    | 'pellet'
    | 'fly'
    | 'frog'
    | 'moth'
    | 'blob'
    | 'ring'
    | 'carrot'
    | 'tear'
    | 'fire'
    | 'fire_spiral'
    | 'ice'
    | 'crystal'
    | 'bone'
    | 'paw'
    | 'blade'
    | 'spear'
    | 'bubble'
    | 'note'
    | 'dumbbell'
    | 'lava'
    | 'plane'
    | 'bomb'
    | 'spider'
    | 'croissant'
    | 'orb'
    | 'disco_bomb'
    | 'heart_wave'
    | 'leg_sweep'
    | 'sun_orb'
    | 'magic_orb'
    | 'gaster_blaster'
    | 'sword_slash'
    | 'trident'
    | 'trident_sweep'
    | 'star_blazing'
    | 'lightning'
    | 'vine_spike'
    | 'vine_lash'
    | 'amalgamate_wave'
    | 'knife'
    | 'shield_wall'
    | 'heal_pellet';
  age: number;
  maxAge: number;
  /** Optional telegraph countdown in seconds before the bullet becomes active and moves */
  delay?: number;
  /** Optional sinusoidal weave amplitude/frequency along perpendicular axis */
  waveAmp?: number;
  waveFreq?: number;
  waveAxis?: 'x' | 'y';
  /** Optional linear acceleration (for boomerangs, swoops, accelerating spears/knives) */
  accelX?: number;
  accelY?: number;
  /** Optional soul gravity pull cue carried by telekinetic attacks (Blue Natsuki) */
  gravityPull?: { gx: number; gy: number };
  homing?: boolean;
  color?: string;
  gravity?: number;
  bounce?: boolean;
  rule?: 'normal' | 'blue' | 'orange';
  shape?: 'circle' | 'bone';
  w?: number;
  h?: number;
  shootable?: boolean;
  hp?: number;
}

export interface EnemyDef {
  id: EnemyId;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  xpReward: number;
  goldReward: number;
  checkText: string;
  flavorTexts: string[];
  acts: ActOption[];
  boss?: boolean;
  fleeable: boolean;
}

export interface EngineSnapshot {
  mode: GameMode;
  roomId: RoomId;
  roomName: string;
  stats: PlayerStats;
  inventoryCount: number;
  muted: boolean;
  musicVolume?: number;
  sfxVolume?: number;
  currentTrack?: string;
  hasSave: boolean;
  saveSummary: {
    roomName: string;
    lv: number;
    playTimeSeconds: number;
    unlockedActs: {
      snowdin: boolean;
      waterfall: boolean;
      hotland: boolean;
      truelab: boolean;
      newhome: boolean;
    };
  } | null;
  endingSummary: {
    chapter: 1 | 2 | 3 | 4 | 5;
    outcome: 'pacifist' | 'neutral' | 'aggressive';
    act5Route?: 'true_pacifist' | 'neutral' | 'genocide';
    torielOutcome: 'spared' | 'killed' | 'none';
    zackOutcome: 'spared' | 'killed' | 'none';
    undyneOutcome: 'spared' | 'killed' | 'none';
    mettatonOutcome: 'spared' | 'killed' | 'none';
    asgoreOutcome?: 'spared' | 'killed' | 'none';
    torielStayChoice?: 'stay' | 'leave' | 'none';
    genocideCharaChoice?: 'erase' | 'refuse' | 'none';
    blueUndyneBond: number;
    blueUndyneDateDone: boolean;
    trueLabCompleted?: boolean;
    barrierBroken?: boolean;
    killsCount: number;
    sparesCount: number;
    lv: number;
    playTimeSeconds: number;
    neutralEnding?: {
      id: string;
      variation?: string;
      title: string;
      subtitle: string;
      ruler: string;
      summaryText: string;
      floweyEndChoice: 'none' | 'spared' | 'killed';
      asgorePlayerChoice: 'none' | 'spare' | 'kill';
      friskUndyneTrust: 'none' | 'spared' | 'trusted' | 'betrayed';
      commonKills: number;
      bossKills: number;
      alive: string[];
      dead: string[];
      barrierStatus: 'intact';
      repeatCount: number;
      genocideAbortedRegion: 'none' | 'ruins' | 'snowdin' | 'waterfall' | 'hotland';
    };
  } | null;
}
