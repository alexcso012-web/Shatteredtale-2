import { checkExSpareThreshold, exAct, exResolveEndOfDodge, tickDisplayedRatings } from './exRules';
import { getCharaComment } from './charaReactions';
import { hotlandAct, hotlandPatterns, muffetTelegram } from './hotlandRules';
import { waterfallAct, pelletHeal, undyingPatterns, waterfallPatterns, greenArrows } from './waterfallRules';
import {
  applyShyrenSpecialAct,
  applySnailRaceCheer,
  CHASE_SPEAR_ZONES,
  CHASE_UNSTABLE_PLATFORMS,
  computeUndyneHouseBondDelta,
  confirmCookingAction,
  COOKING_INGREDIENTS,
  createCookingGameState,
  createPrecisionGameState,
  createRiverBoatState,
  createShyrenSpecialState,
  createSnailRaceState,
  createTeamTrainingState,
  firePrecisionAttempt,
  getPlatformState,
  getSpearZonePhase,
  isSecretChamberPuzzleComplete,
  isUndyneHouseUnlocked,
  MAZE_MUSHROOMS,
  moveCookingChoice,
  RIVER_OBSTACLES,
  RIVER_PIER_DOCK,
  RIVER_POIS,
  shouldFilterShyrenFromRandomPool,
  stepCookingGame,
  stepPrecisionGame,
  stepRiverBoat,
  stepSnailRace,
  stepTeamTraining,
  toggleMazeMushroom,
  type CookingGameState,
  type PrecisionGameState,
  type RiverBoatState,
  type ShyrenActId,
  type ShyrenSpecialState,
  type SnailRaceState,
  type TeamTrainingState,
} from './waterfallV34';
import {
  advanceOrderPuzzle,
  areCratesOnTargets,
  ART_PALETTE,
  BLUE_COOKIE_FLAVORS,
  BLUE_WALK_SHORTCUT_POS,
  CORE_COOLING_ORDER,
  countCookieTopics,
  createArtCanvasState,
  createBlueHotlandWalkState,
  createDateMettatonState,
  createDatePastaState,
  createDateTeaState,
  createMusicalShowState,
  DATE_PASTA_INGREDIENTS,
  evaluateArtCanvas,
  FOUNDRY_VALVE_NAMES,
  FOUNDRY_VALVE_ORDER,
  getBlueTorielStoryVariant,
  getDateMgTier,
  getDefaultSecurityCrates,
  getDefaultTransportCrates,
  getMusicalTier,
  getThermalPhase,
  isAlphysHelpfulInHotland,
  isEnergyGridSolved,
  isHotlandBlueCookieEligible,
  isHotlandBlueWalkEligible,
  isSecurityLaserActive,
  MUSICAL_COLOR_HEX,
  MUSICAL_COLORS,
  normalizeLegacyBlueCookies,
  paintArtCell,
  pressMusicalTile,
  shootDateTea,
  stepBlueHotlandWalk,
  stepDateMettaton,
  stepDatePasta,
  stepDateTea,
  stepMusicalShow,
  toggleEnergyNode,
  TRANSPORT_ELEV_ORDER,
  triggerDateMettaton,
  triggerDatePasta,
  type ArtCanvasState,
  type BlueHotlandWalkState,
  type DateMettatonState,
  type DatePastaState,
  type DateTeaState,
  type MusicalShowState,
  type PushCrate,
} from './hotlandV35';
import { getAlphysPhoneV35Call } from './data/hotlandV35Dialogues';
import { drawFighterPortrait } from './fighters';
import { preloadAllSpriteAssets } from './spriteAssets';
import { zackBattle, toughen } from './difficulty';
import { snowdinAct, trackSoul, patienceSpare } from './snowdinRules';
import { snowdinPatterns } from './snowdinPatterns';
import { ruinsPatterns } from './ruinsPatterns';
import { ruinsAct, vegetoidPellet } from './ruinsRules';
import {
  canEnterTorielHouseDirectly,
  getTorielFlavorTitle,
  getVilaResidentStatus,
  recordRuinsActNote,
  RuinsResidentId,
} from './vilaFds';
import { creditsCard } from './judgement';
import { encounterLine } from './routeScenes';
import { recordFate, distrusts } from './routes';
import {
  getNeutralClearCount,
  getNeutralEpilogueScript,
  recordNeutralClear,
  resolveNeutralEnding,
  type NeutralEpilogueLine,
} from './neutralEndings';
import { QUOTA } from './rules';
const SCRIPTED = new Set<string>(['napstablook', 'dummy', 'toriel_boss', 'zack_boss', 'doggo', 'dogamy_dogaressa', 'lesser_dog', 'greater_dog', 'mad_dummy', 'undyne_boss', 'mettaton_neo', 'flowey_tutorial']);
import { bossLine } from './bossLines';
import { arsenal, SIGNATURE_BOSS_AND_ELITE_IDS } from './arsenal';
import { addVariation } from './polish';
import { canUnlockSnowdinTraining, getStoryRouteTone as routeTone } from './rules';
import { applyZack } from './zackPuzzles';
import { gateSpare } from './spareProgress';
import {
  createZackBattleRuntime,
  getZackCaptureChoices,
  getZackCaptureLines,
  getZackPostRoundFlavor,
  getZackRound,
  getZackSkippedPostDialogue,
  getZackStatsForRoute,
  handleZackAct,
  interpolateZackArena,
  isZackCaptureAllowed,
  recordZackFightAttempt,
  recordZackItemUsed,
  recordZackMercyAttempt,
  selectZackRoundSpeech,
  ZACK_BASE_ARENA,
  ZACK_GENOCIDE_EXHAUSTED_SPEECH,
  ZACK_GENOCIDE_FALSE_MERCY_LINES,
  ZACK_GENOCIDE_FAREWELL_LINES,
  ZACK_GENOCIDE_MERCY_HOPE_LINES,
  ZACK_PACIFIST_FINAL_SPEECH,
  zackEventToBullet,
  type ZackBattleRuntime,
} from './zackBattleV33';
import {
  BLUE_GENOCIDE_ENDING_LINES,
  GENOCIDE_ALLEY_SHOP,
  GENOCIDE_QC_SHOP,
  TORIEL_GENOCIDE_DEATH_LINES,
  TORIEL_GENOCIDE_ROUNDS,
  TORIEL_GENOCIDE_STATS,
  UNDYNE_UNDYING_STATS,
  UNDYNE_GENOCIDE_DEATH_LINES,
  UNDYNE_PHASE1_GENOCIDE_ROUNDS,
  UNDYNE_PHASE1_ROUND_LINES,
  applyUndyingDamageMultiplier,
  createUndyingAdaptiveState,
  isUndyingRoundLimitReached,
  selectNextUndyingPattern,
  type ChoreographedDeathLine,
  type UndyingAdaptiveState,
} from './genocideBattles';
import { audio } from './audio';
import { resolveBattleMusic, resolveEventMusic, resolveRoomAmbientMusic } from './musicManifest';
import {
  BLUE_CHECK_REPLY,
  BLUE_DIALOGUES,
  BLUE_FIXED_DT,
  BLUE_GRAVITY,
  BLUE_INVULN_DURATION,
  BLUE_ITEM_REPLY,
  BLUE_JUMP_CUT,
  BLUE_JUMP_VEL,
  BLUE_KARMA_TICK_INTERVAL,
  BLUE_TOTAL_ROUNDS,
  BlueBox,
  BlueProjectileManager,
  BlueRoundPattern,
  BlueSoulMode,
  BlueSoulState,
  computeBlueKarmaHit,
  createBlueRoundPattern,
  getBlueCheckDescription,
  getBlueDeathSequence,
  getBlueDodgeQuip,
  getBlueFlavorText,
  getBlueRoundSpeech,
  loadBlueMemory,
  recordBlueClear,
  recordBlueDeath,
  scaleBlueBox,
  stepBlueSoulWithManager,
} from './blueBattle';
import {
  COLORS,
  ITEMS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  createInitialFlags,
  createInitialStats,
} from './constants';
import { getBattleTurnReaction } from './battleSpeech';
import { INTRO_SLIDES, getEventDialogue } from './data/dialogues';
import { ENEMIES, BulletSpawnContext, spawnEnemyBullets } from './data/enemies';
import { buildAllRooms } from './maps/snowdinMaps';
import {
  BellColor,
  DIAL_EMBLEMS,
  WIND_LABELS,
  addCsvEntry,
  applyGenocideBypassForNewSnowdinRooms,
  bumpHintLevel,
  computeScaleWeight,
  evaluateBalanceScale,
  evaluatePatrolVault,
  evaluateWindCompass,
  isSnowdinGenocide,
  parseIcePath,
  rollFishingCatch,
  stepBellSequence,
  stepIcePad,
} from './snowdinV32';
import {
  Act5Route,
  applyXpAndLevelUp,
  calculateEnemyDamage,
  calculateFightDamage,
  checkBulletOverlapSoul,
  checkCollisionAt,
  classifyAct5Route,
  determineChapterOutcome,
  discardInventoryItem,
  doesBulletHurtSoul,
  findSafeSpawn,
  getKilledKeyCharacters,
  getStoryRouteTone,
  getUnlockedActs,
  isFerryDestinationUnlocked,
  isObjectVisible,
  loadLocalSave,
  navigateGridIndex,
  navigateLinearIndex,
  reconcilePlayerProgression,
  swapWithDimensionalBox,
  useInventoryItem,
  writeLocalSave,
} from './rules';
import {
  drawAmbientParticles,
  drawAsgorePacifist,
  drawAsrielKid,
  drawBattleSlashEffect,
  drawBattleSprite,
  drawBlueWalking,
  drawFlowey,
  drawFrisk,
  drawHumanNpc,
  drawInteractionHint,
  drawKidMonster,
  drawPortrait,
  drawRoomObject,
  drawSoul,
  drawSurfaceBackdrop,
  drawTile,
  drawToriel,
  drawTorielEmbraceBlue,
  drawAwakeningPoseSprite,
  drawNeutralEndingScene,
  drawSmallWhiteDog,
  drawWallShadowsAndDoors,
} from './sprites';
import {
  AsgoreTelegraphKind,
  getAsrielChildFarewellLines,
  getCreditsCards,
  getInterventionBeats,
  getLostSoulIdForAct,
  getNewHomeStoryEncounter,
  getReunionAwakeningBeats,
  getSunsetDialogueLines,
  isTruePacifistEnding,
  LOST_SOUL_GROUPS,
  LostSoulGroupId,
  NewHomeStoryEncounterDef,
  spawnAsgorePacifistBullets,
  spawnAsrielExpandedBullets,
  spawnLostSoulBullets,
} from './pacifistEnding';
import {
  SAVE_SCHEMA_VERSION,
  StoryMemorySystem,
  type SaveSlotId,
  createInitialStoryMemory,
  getActiveSaveSlot,
  loadSaveSlot,
  migrateLegacySaveMemory,
  setActiveSaveSlot,
  writeSaveSlot,
} from './storyMemory';
import {
  BattleBullet,
  DialogueLine,
  Direction,
  EnemyId,
  EngineSnapshot,
  GameMode,
  PlayerStats,
  RoomDef,
  RoomId,
  SaveData,
  StoryFlags,
} from './types';

type BattleSubPhase =
  | 'transform'
  | 'menu'
  | 'fight_target'
  | 'fight_anim'
  | 'act_list'
  | 'item_list'
  | 'mercy_list'
  | 'message'
  | 'enemy_speech'
  | 'dodge'
  | 'zack_capture'
  | 'zack_false_mercy'
  | 'zack_false_mercy_hope'
  | 'zack_death_anim'
  | 'toriel_death_seq'
  | 'undyne_death_seq'
  | 'blue_finisher_ending'
  | 'end_wait'
  | 'show_quiz'
  | 'show_cooking'
  | 'show_news'
  | 'show_musical';

interface QuizQuestionDef {
  prompt: string;
  options: [string, string, string, string];
  correctIdx: number;
  hint: string;
}

const QUIZ_QUESTIONS: QuizQuestionDef[] = [
  {
    prompt: '1/4: Qual é o nome do irmão mais novo e entusiasta de Blue Natsuki?',
    options: ['A: Sans', 'B: Zack', 'C: Grillby', 'D: Papyrus'],
    correctIdx: 1,
    hint: 'Alphys faz 2 dedos discretos (Letra B)!',
  },
  {
    prompt: '2/4: Quem ocupava o cargo de Cientista Real antes da Dra. Alphys?',
    options: ['A: Undyne', 'B: Mettaton', 'C: Blue Natsuki', 'D: Flowey'],
    correctIdx: 2,
    hint: 'Alphys aponta para a mesa antiga do Blue (Letra C)!',
  },
  {
    prompt: '3/4: O que a Dra. Alphys esconde atrás do osciloscópio no laboratório?',
    options: ['A: Contas do CORE', 'B: Fanfic Blue x Undyne', 'C: Torta fria', 'D: Ossos velhos'],
    correctIdx: 1,
    hint: 'Alphys cora e cobre o rosto (Letra B)!',
  },
  {
    prompt: '4/4: Quem tenta secretamente juntar Blue e Undyne num encontro?',
    options: ['A: A própria Alphys', 'B: Boneco Furioso', 'C: Froggit', 'D: O Elevador'],
    correctIdx: 0,
    hint: 'Alphys acena envergonhada para si mesma (Letra A)!',
  },
];

interface BattleState {
  enemyId: EnemyId;
  enemyHp: number;
  enemyMaxHp: number;
  spareable: boolean;
  duo?: {
    nameA: string;
    nameB: string;
    hpA: number;
    maxHpA: number;
    hpB: number;
    maxHpB: number;
    spareableA: boolean;
    spareableB: boolean;
    sparedA: boolean;
    sparedB: boolean;
    defeatedA: boolean;
    defeatedB: boolean;
    targetIdx: 0 | 1;
    partnerSpeech?: string;
    partnerSpeechTimer?: number;
  };
  mood: string;
  subPhase: BattleSubPhase;
  mainIdx: number; // 0=FIGHT, 1=ACT, 2=ITEM, 3=MERCY
  subIdx: number;
  turnNumber: number;
  torielSpareCount: number;
  napstaCheerCount: number;
  lesserPetCount: number;
  zackActCount: number;
  zackV33?: ZackBattleRuntime | null;
  shyrenState?: ShyrenSpecialState | null;
  spareProgress?: number;
  introAt?: number;
  napstaHat?: boolean;
  napstaSad?: number;
  tutorial?: boolean;
  undying?: boolean;
  // V4.0 Genocide runtime state
  genocideSeqLines?: readonly ChoreographedDeathLine[];
  genocideSeqIndex?: number;
  genocideSeqTimer?: number;
  genocideSpeechQueue?: string[];
  torielRoundIdx?: number;
  undyneP1RoundIdx?: number;
  undyingState?: UndyingAdaptiveState | null;
  undyingLastPatternId?: string;
  zackFalseMercyMenuOpen?: boolean;
  zackFalseMercyChoiceIdx?: number;
  zackDeathScarfY?: number;
  exMode?: boolean;
  exRatings: number;
  exDisplayedRatings?: number;
  exTickAccum?: number;
  exResolvedThisTurn?: boolean;
  exBoast?: boolean;
  exHeel?: boolean;
  exHit?: boolean;
  exLimbs?: number;
  transformKind?: 'ex';
  greenTurn?: boolean;
  shield?: 'up' | 'down' | 'left' | 'right';
  transformTimer?: number;
  snow?: Record<string, number | boolean>;
  lastSoulX?: number;
  lastSoulY?: number;
  vegDinner?: boolean;
  dummyTurns?: number;
  madDummyActCount: number;
  undyneActCount: number;
  undyneBlueMentionCount: number;
  royalGuardsActCount: number;
  muffetActCount: number;
  mettatonActCount: number;
  soulMode: 'red' | 'blue' | 'purple' | 'yellow' | 'green';
  soulVy?: number;
  soulGrounded?: boolean;
  purpleLane: 0 | 1 | 2;
  playerShots: { x: number; y: number; vy: number }[];
  shotCooldown: number;
  ratings: number;
  showKind?: 'quiz' | 'cooking' | 'news' | 'musical';
  musicalState?: MusicalShowState | null;
  quizIndex: number;
  quizOptionIdx: number;
  quizScore: number;
  quizTimer: number;
  quizFeedback: string;
  quizFeedbackTimer: number;
  cookingPlayerX: number;
  cookingTimer: number;
  cookingScore: number;
  cookingSpawnTimer: number;
  cookingCombo?: number;
  cookingStage?: 1 | 2 | 3;
  cookingNeedle?: number;
  cookingNeedleDir?: 1 | -1;
  cookingHeatHits?: number;
  cookingTargetMin?: number;
  cookingTargetMax?: number;
  cookingFeedback?: string;
  cookingFeedbackTimer?: number;
  cookingItems: { x: number; y: number; vy: number; good: boolean; label: string; kind?: 'good' | 'bonus' | 'hazard' }[];
  newsTimer: number;
  newsDefusedCount: number;
  newsWave?: 1 | 2;
  newsPairFirst?: number | null;
  newsFeedback?: string;
  newsFeedbackTimer?: number;
  newsBombs: { x: number; y: number; defused: boolean; label: string; kind?: 'normal' | 'urgent' | 'decoy' | 'pair'; pairId?: number; fuseTimer?: number; triggered?: boolean }[];
  flavorText: string;
  messageText: string;
  enemySpeech: string;
  lastEnemySpeech?: string;
  lastTurnHitPlayer?: boolean;
  targetCursor: number; // 0..1 across attack bar
  targetDir: number;
  slashTimer: number;
  lastDamage: number;
  hurtTimer: number;
  dodgeTimer: number;
  soulX: number;
  soulY: number;
  invulnTimer: number;
  bullets: BattleBullet[];
  floweyStep: number;
  blueDodgeCount: number;
  blueRound: number;
  blueRoundTimer: number;
  blueLastSpeechRound: number;
  blueDeathCount?: number;
  blueLastIntroIdx?: number;
  bluePattern: BlueRoundPattern | null;
  bluePm: BlueProjectileManager | null;
  blueBox: BlueBox;
  blueSoulMode: BlueSoulMode;
  blueSoul: BlueSoulState;
  blueKarma: number;
  blueKarmaTimer: number;
  blueDidFightThisTurn: boolean;
  blueDodgeOffset: number;
  blueDodgeTarget: number;
  blueAttackAnim: number;
  blueFlashAlpha: number;
  blueShakeTimer: number;
  blueLastDodgeQuip: string;
  blueExpr: string;
  blueSpeechQueue?: string[];
  bluePostSpeechAction?: 'dodge' | 'menu';
  bluePendingActionSpeech?: string | null;
  blueTalkCount?: number;
  blueMercyCount?: number;
  blueFixedAccum?: number;
  blueFixedStep?: number;
  mercyDestroyed: boolean;
  omegaHelpUsed: number;
  asrielPhase: 1 | 2 | 3 | 4;
  asrielSavedMask: number;
  refusedDeathCount: number;
  asrielHopeStacks: number;
  asrielDreamUsed: boolean;
  provoked: boolean;
  asgoreTalkCount: number;
  asgoreTelegraphKind?: AsgoreTelegraphKind;
  asgoreTelegraphLabel?: string;
  asgorePose?: 'hesitant' | 'calm' | 'fierce' | 'wall' | 'knockback';
  asgoreFlameWallTimer?: number;
  asrielTransformTimer?: number;
  asrielFinalSeqStep?: number;
  asrielHyperBeamTimer?: number;
  asrielAttackLabel?: string;
  activeLostSoul?: LostSoulGroupId | null;
  lostSoulProgress?: number;
  lostSoulStep?: number;
  lostSoulPostMsg?: 'menu' | 'dodge' | 'finish' | null;
  activeGravityPull: { gx: number; gy: number } | null;
  rewardApplied?: boolean;
  onWinAction?: string;
  postSpeechToMenu?: boolean;
}

type CutsceneKind =
  | 'toriel_intervention'
  | 'asriel_reunion_barrier'
  | 'asriel_hug'
  | 'reunion_awakening'
  | 'surface_sunset'
  | 'credits'
  | 'neutral_epilogue'
  | 'genocide_chara';

interface CutsceneState {
  kind: CutsceneKind;
  step: number;
  timer: number;
  choiceIdx: number;
  scrollY: number;
  endingRoute: Act5Route;
}

interface MenuState {
  tab: 'root' | 'item' | 'stat' | 'cell' | 'box';
  rootIdx: number; // 0=ITEM, 1=STAT, 2=CELULAR
  itemIdx: number;
  itemSubMode: 'list' | 'actions' | 'confirm_drop';
  itemActionIdx: number;
  cellIdx: number;
  boxFocus: 'inv' | 'box';
  boxIdx: number;
  noticeText: string;
}

export class ShatteredtaleEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private totalTime = 0;

  private mode: GameMode = 'title';
  private previousModeBeforePause: GameMode = 'overworld';
  private roomId: RoomId = 'ruins_start';
  private rooms: Record<RoomId, RoomDef>;

  private playerX = 152;
  private playerY = 136;
  private facing: Direction = 'down';
  private walkPhase = 0;
  private encounterSteps = 0;
  private wfBoat: RiverBoatState | null = null;
  private wfRiverPoiCooldown = 0;
  private wfChaseInvuln = 0;
  private wfSnailRace: SnailRaceState | null = null;
  private wfMazeMaskCanvas: HTMLCanvasElement | null = null;
  private wfUhPrecision: PrecisionGameState | null = null;
  private wfUhCooking: CookingGameState | null = null;
  private wfUhTeam: TeamTrainingState | null = null;
  private wfCascadePushTimer = 0;
  // Hotland V3.5 runtime state
  private hlCrates: PushCrate[] = [];
  private hlCrateRoom: RoomId | null = null;
  private hlCratePushCooldown = 0;
  private hlHazardInvuln = 0;
  private hlArtCanvas: ArtCanvasState | null = null;
  private hlDateTea: DateTeaState | null = null;
  private hlDatePasta: DatePastaState | null = null;
  private hlDateMettaton: DateMettatonState | null = null;
  private hlBlueWalkX = 200;
  private hlBlueWalkY = 96;
  private hlBlueWalkFacing: Direction = 'down';
  private hlBlueWalkPhase = 0;
  private hlBlueGreetCount = 0;
  private hlBlueHotlandWalk: BlueHotlandWalkState | null = null;
  private hlBlueShortcutFlashTimer = 0;

  private torielX = 152;
  private torielY = 110;
  private torielFacing: Direction = 'down';
  private torielWalkPhase = 0;

  private kidX = 128;
  private kidY = 112;
  private kidWalkPhase = 0;

  private stats: PlayerStats = createInitialStats();
  private inventory: string[] = [];
  private dimensionalBox: string[] = ['glamburger'];
  private flags: StoryFlags = createInitialFlags();
  public activeSlot: SaveSlotId = getActiveSaveSlot();
  public memory: StoryMemorySystem = new StoryMemorySystem(createInitialStoryMemory(this.activeSlot), this.activeSlot);
  private playTimeSeconds = 0;

  // Intro state
  private introIndex = 0;
  private introCharCount = 0;

  // Dialogue state
  private dialogueQueue: DialogueLine[] = [];
  private dialogueIdx = 0;
  private dialogueCharCount = 0;
  private choiceIdx = 0;
  private voiceTick = 0;
  private activeDialogueEventId = '';
  private floweyPostBattleHidden = false;

  // Overworld Menu state
  private menu: MenuState = {
    tab: 'root',
    rootIdx: 0,
    itemIdx: 0,
    itemSubMode: 'list',
    itemActionIdx: 0,
    cellIdx: 0,
    boxFocus: 'inv',
    boxIdx: 0,
    noticeText: '',
  };

  // Battle state
  private battle: BattleState | null = null;

  // Act 5 Cutscene / Credits state
  private cutscene: CutsceneState | null = null;
  // True Pacifist-only New Home non-combat narrative battle-format encounter
  private storyEncounter: { def: NewHomeStoryEncounterDef; beatIdx: number } | null = null;

  // Transitions & feedback
  private fadeAlpha = 0;
  private fadeDir: 'none' | 'in' | 'out' = 'none';
  private pendingTransition: (() => void) | null = null;
  private alertFlashTimer = 0;
  private pendingEncounterEnemy: EnemyId | null = null;
  private hitSlashSoundTimer = 0;
  private battleSparkleTimer = 0;
  private torielFireballTimer = 0;
  private surpriseOverlayTimer = 0;
  private surpriseOverlayKind:
    | 'none'
    | 'blue'
    | 'undyne'
    | 'asgore_mercy'
    | 'toriel_interrupt'
    | 'barrier_shatter'
    | 'brothers_bridge'
    | 'kitchen_burst'
    | 'kid_save'
    | 'kid_fall' = 'none';
  private charaCommentCount = 0;

  // Unified input state
  private heldKeys = new Set<string>();
  private touchHeld = new Set<'confirm' | 'cancel'>();
  private justPressed = new Set<string>();
  private dpadDir: { x: number; y: number } = { x: 0, y: 0 };
  private navHoldDir: 'up' | 'down' | 'left' | 'right' | null = null;
  private navHoldTimer = 0;

  private onSnapshot: (snap: EngineSnapshot) => void;

  constructor(onSnapshot: (snap: EngineSnapshot) => void) {
    this.onSnapshot = onSnapshot;
    this.rooms = buildAllRooms(this.flags);
    this.syncBodyState();
  }

  public attachCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }
    preloadAllSpriteAssets();
    this.startLoop();
    this.emitSnapshot();
  }

  public detachCanvas(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas = null;
    this.ctx = null;
  }

  public getSnapshot(): EngineSnapshot {
    const save = loadLocalSave();
    const reconciledSaveStats = save
      ? reconcilePlayerProgression(save.stats, { ...createInitialFlags(), ...save.flags })
      : null;
    const room = this.rooms[this.roomId];
    return {
      mode: this.mode,
      roomId: this.roomId,
      roomName: room?.name ?? 'As Ruínas',
      stats: { ...this.stats },
      inventoryCount: this.inventory.length,
      muted: audio.isMuted(),
      musicVolume: audio.getMusicVolume(),
      sfxVolume: audio.getSfxVolume(),
      currentTrack: audio.getActiveTrack(),
      hasSave: save !== null,
      saveSummary: save
        ? (() => {
            const sf = { ...createInitialFlags(), ...save.flags };
            return {
              roomName: this.rooms[save.roomId]?.name ?? 'As Ruínas',
              lv: reconciledSaveStats?.lv ?? save.stats.lv,
              playTimeSeconds: Math.round(save.playTimeSeconds),
              unlockedActs: getUnlockedActs(sf),
            };
          })()
        : null,
      endingSummary:
        this.mode === 'chapter_end'
          ? {
              chapter: this.flags.act5Started
                ? 5
                : this.flags.hotlandCompleted
                ? 4
                : this.flags.waterfallCompleted
                ? 3
                : this.flags.snowdinCompleted
                ? 2
                : 1,
              outcome: determineChapterOutcome(this.flags),
              act5Route: this.flags.act5Started ? classifyAct5Route(this.flags) : undefined,
              torielOutcome: this.flags.torielOutcome,
              zackOutcome: this.flags.zackOutcome,
              undyneOutcome: this.flags.undyneOutcome,
              mettatonOutcome: this.flags.mettatonOutcome,
              asgoreOutcome: this.flags.asgoreDefeated ? (this.flags.asrielSaved ? 'spared' : 'killed') : 'none',
              blueUndyneBond: this.flags.blueUndyneBond,
              blueUndyneDateDone: this.flags.blueUndyneDateDone,
              trueLabCompleted: this.flags.trueLabCompleted,
              barrierBroken: this.flags.barrierBroken,
              torielStayChoice: this.flags.torielStayChoice,
              genocideCharaChoice:
                this.flags.charaEraseChoice === 'erase' || this.flags.charaEraseChoice === 'refuse'
                  ? this.flags.charaEraseChoice
                  : 'none',
              killsCount: this.flags.killsCount,
              sparesCount: this.flags.sparesCount,
              lv: this.stats.lv,
              playTimeSeconds: Math.round(this.playTimeSeconds),
              neutralEnding:
                this.flags.act5Started && classifyAct5Route(this.flags) === 'neutral'
                  ? (() => {
                      const res =
                        this.memory.getLockedNeutralEnding(this.flags) ??
                        resolveNeutralEnding(this.flags, {
                          enemyEncounters: this.memory.data.enemyEncounters,
                          friskUndyneTrust: this.memory.data.friskUndyneTrust,
                          genocideTracking: this.memory.data.genocideTracking,
                          relationships: this.memory.data.relationships,
                          blueTorielMet: Boolean(
                            this.flags.blueTorielMet || this.memory.data.relationships.blue_toriel?.met === true
                          ),
                          asgorePlayerChoice: this.flags.asgorePlayerChoice ?? 'none',
                          previousNeutralClears: getNeutralClearCount(),
                        });
                      if (!res) return undefined;
                      return {
                        id: res.id,
                        variation: res.variation,
                        title: res.title,
                        subtitle: res.subtitle,
                        ruler: res.ruler,
                        summaryText: res.summaryText,
                        floweyEndChoice: res.floweyEndChoice,
                        asgorePlayerChoice: res.asgorePlayerChoice,
                        friskUndyneTrust: res.friskUndyneTrust,
                        commonKills: res.commonKills,
                        bossKills: res.bossKills,
                        alive: res.alive,
                        dead: res.dead,
                        barrierStatus: res.barrierStatus,
                        repeatCount: res.repeatCount,
                        genocideAbortedRegion: res.genocideAbortedRegion,
                      };
                    })()
                  : undefined,
            }
          : null,
    };
  }

  private emitSnapshot(): void {
    this.syncBodyState();
    this.onSnapshot(this.getSnapshot());
  }

  private syncBodyState(): void {
    if (typeof document === 'undefined') return;
    let bodyState = 'playing';
    if (this.mode === 'title') bodyState = 'title';
    else if (this.mode === 'paused') bodyState = 'paused';
    else if (this.mode === 'gameover' || this.mode === 'chapter_end') bodyState = 'gameover';
    document.body.dataset.state = bodyState;
    document.body.dataset.mode = this.mode;
    document.body.dataset.room = this.roomId;
    document.body.dataset.battle = this.battle
      ? `${this.battle.subPhase}:${this.battle.mainIdx}:${this.battle.subIdx}:${this.battle.spareable ? 1 : 0}:${this.battle.soulMode}:${Math.round(this.battle.ratings)}`
      : '';
    document.body.dataset.choice = String(this.choiceIdx);
  }

  public startNewGame(skipIntro = false): void {
    audio.unlock();
    this.stats = createInitialStats();
    this.inventory = [];
    this.dimensionalBox = ['glamburger'];
    this.flags = createInitialFlags();
    this.memory.reset(this.activeSlot);
    this.memory.syncFromFlags(this.flags, 'ruins_start');
    this.rooms = buildAllRooms(this.flags);
    this.roomId = 'ruins_start';
    this.playerX = 152;
    this.playerY = 148;
    this.facing = 'up';
    this.playTimeSeconds = 0;
    this.battle = null;
    this.dialogueQueue = [];
    this.activeDialogueEventId = '';
    this.floweyPostBattleHidden = false;
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;

    if (skipIntro) {
      this.flags.introSeen = true;
      this.mode = 'overworld';
      audio.playMusic('none');
    } else {
      this.mode = 'intro';
      this.introIndex = 0;
      this.introCharCount = 0;
      audio.playMusic('tense');
    }
    this.emitSnapshot();
  }

  public startSnowdinChapter(roomOverride?: RoomId): void {
    const existing = loadLocalSave();
    const unlocked = getUnlockedActs({ ...createInitialFlags(), ...(existing?.flags ?? {}) });
    if (!unlocked.snowdin) return;
    audio.unlock();
    this.stats = createInitialStats();
    this.stats.gold = 80;
    this.inventory = ['spider_donut', 'faded_ribbon'];
    this.dimensionalBox = ['glamburger'];
    this.flags = createInitialFlags();
    this.flags.introSeen = true;
    this.flags.floweyMet = true;
    this.flags.torielMet = true;
    this.flags.torielPhoneReceived = true;
    this.flags.torielBossDone = true;
    this.flags.torielOutcome = 'spared';
    this.flags.ruinsCompleted = true;
    this.flags.sparesCount = 2;
    if (roomOverride && roomOverride !== 'snowdin_forest_entry') {
      this.flags.snowdinTwigBroken = true;
      this.flags.blueFirstMet = true;
      this.flags.bridgeBrothersMet = true;
      if (
        roomOverride !== 'snowdin_doggo_post' &&
        roomOverride !== 'snowdin_bridge_path'
      ) {
        this.flags.doggoDone = true;
      }
      if (
        roomOverride === 'snowdin_town' ||
        roomOverride === 'snowdin_shop' ||
        roomOverride === 'snowdin_inn' ||
        roomOverride === 'snowdin_grillbys' ||
        roomOverride === 'snowdin_brothers_house' ||
        roomOverride === 'snowdin_zack_arena' ||
        roomOverride === 'snowdin_waterfall_gate'
      ) {
        this.flags.snowLever1 = true;
        this.flags.snowLever2 = true;
        this.flags.icePuzzleSolved = true;
        this.flags.dogsCoupleDone = true;
        this.flags.lesserDogDone = true;
        this.flags.greaterDogDone = true;
      }
      if (roomOverride === 'snowdin_waterfall_gate') {
        this.flags.zackBossDone = true;
        this.flags.zackOutcome = 'spared';
      }
    }
    this.rooms = buildAllRooms(this.flags);
    if (roomOverride && this.rooms[roomOverride]) {
      this.roomId = roomOverride;
      const room = this.rooms[roomOverride];
      const spawnDoor = room.doors[0];
      if (roomOverride === 'snowdin_town') {
        this.playerX = 240;
        this.playerY = 176;
        this.facing = 'up';
      } else if (roomOverride === 'snowdin_brothers_house') {
        this.playerX = 176;
        this.playerY = 176;
        this.facing = 'up';
      } else if (roomOverride === 'snowdin_grillbys') {
        this.playerX = 104;
        this.playerY = 112;
        this.facing = 'up';
      } else if (roomOverride === 'snowdin_shop') {
        this.playerX = 136;
        this.playerY = 104;
        this.facing = 'up';
      } else if (roomOverride === 'snowdin_zack_arena') {
        this.playerX = 160;
        this.playerY = 112;
        this.facing = 'right';
      } else if (roomOverride === 'snowdin_waterfall_gate') {
        this.playerX = 152;
        this.playerY = 112;
        this.facing = 'up';
      } else if (spawnDoor && this.rooms[spawnDoor.targetRoom]) {
        const backDoor = this.rooms[spawnDoor.targetRoom].doors.find(
          (d) => d.targetRoom === roomOverride
        );
        this.playerX = backDoor ? backDoor.spawnX : 120;
        this.playerY = backDoor ? backDoor.spawnY : 112;
        this.facing = backDoor ? backDoor.spawnFacing : 'right';
      } else {
        this.playerX = 120;
        this.playerY = 112;
        this.facing = 'right';
      }
    } else {
      this.roomId = 'snowdin_forest_entry';
      this.playerX = 152;
      this.playerY = 196;
      this.facing = 'up';
    }
    this.playTimeSeconds = 0;
    this.battle = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.mode = 'overworld';
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private startMusicalShow(): void {
    this.startBattle('mettaton_boss');
    if (!this.battle) return;
    this.battle.showKind = 'musical';
    this.battle.subPhase = 'show_musical';
    this.battle.soulMode = 'red';
    this.battle.musicalState = createMusicalShowState();
    this.battle.ratings = this.battle.musicalState.crowd;
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  public startAct5Chapter(preset: Act5Route | 'truelab' = 'true_pacifist', roomOverride?: RoomId): void {
    const existing = loadLocalSave();
    const unlocked = getUnlockedActs({ ...createInitialFlags(), ...(existing?.flags ?? {}) });
    if (preset === 'truelab' ? !unlocked.truelab : !unlocked.newhome) return;
    audio.unlock();
    this.stats = createInitialStats();
    this.flags = createInitialFlags();
    this.flags.introSeen = true;
    this.flags.floweyMet = true;
    this.flags.torielMet = true;
    this.flags.torielPhoneReceived = true;
    this.flags.torielBossDone = true;
    this.flags.ruinsCompleted = true;
    this.flags.snowdinTwigBroken = true;
    this.flags.blueFirstMet = true;
    this.flags.bridgeBrothersMet = true;
    this.flags.doggoDone = true;
    this.flags.snowLever1 = true;
    this.flags.snowLever2 = true;
    this.flags.icePuzzleSolved = true;
    this.flags.dogsCoupleDone = true;
    this.flags.lesserDogDone = true;
    this.flags.greaterDogDone = true;
    this.flags.zackBossDone = true;
    this.flags.snowdinCompleted = true;
    this.flags.waterfallEntered = true;
    this.flags.kidMet = true;
    this.flags['kidMetTriggered'] = true;
    this.flags.seedPuzzleSolved = true;
    this.flags.undyneAmbushDone = true;
    this.flags['undyneAmbushTriggered'] = true;
    this.flags.crystalPuzzleSolved = true;
    this.flags.kidCliffEventDone = true;
    this.flags.kidCliffSaved = true;
    this.flags.undyneBossDone = true;
    this.flags.waterfallCompleted = true;
    this.flags.hotlandEntered = true;
    this.flags.alphysLabVisited = true;
    this.flags['alphysLabTriggered'] = true;
    this.flags.phoneUpgraded = true;
    this.flags.quizShowDone = true;
    this.flags.ventPuzzleSolved = true;
    this.flags.hotlandLasersDisabled = true;
    this.flags.cookingShowDone = true;
    this.flags.royalGuardsDone = true;
    this.flags.newsShowDone = true;
    this.flags.muffetDone = true;
    this.flags.corePuzzleSolved = true;
    this.syncCoreFlags();
    this.flags.mettatonBossDone = true;
    this.flags.hotlandCompleted = true;
    this.flags.act5Started = true;

    if (preset === 'genocide') {
      this.stats.lv = 19;
      this.stats.xp = 56000;
      this.stats.maxHp = 92;
      this.stats.hp = 92;
      this.stats.baseAtk = 46;
      this.stats.baseDef = 14;
      this.stats.gold = 450;
      this.stats.weaponId = 'real_knife';
      this.stats.armorId = 'the_locket';
      this.inventory = ['butterscotch_pie', 'legendary_hero', 'legendary_hero', 'glamburger', 'starfait'];
      this.flags.torielOutcome = 'killed';
      this.flags.doggoOutcome = 'killed';
      this.flags.dogsCoupleOutcome = 'killed';
      this.flags.lesserDogOutcome = 'killed';
      this.flags.greaterDogOutcome = 'killed';
      this.flags.zackOutcome = 'killed';
      this.flags.madDummyOutcome = 'killed';
      this.flags.undyneOutcome = 'killed';
      this.flags.rgOutcome = 'killed';
      this.flags.muffetOutcome = 'killed';
      this.flags.mettatonOutcome = 'killed';
      this.flags.killsRuins = 20;
      this.flags.killsSnowdin = 16;
      this.flags.killsWaterfall = 18;
      this.flags.killsHotland = 40;
      this.flags.killsCount = 103;
      this.flags.snowdinKillsCount = 19;
      this.flags.waterfallKillsCount = 19;
      this.flags.hotlandKillsCount = 43;
    } else if (preset === 'neutral') {
      this.stats.lv = 3;
      this.stats.maxHp = 28;
      this.stats.hp = 28;
      this.stats.baseAtk = 14;
      this.stats.baseDef = 10;
      this.stats.gold = 220;
      this.stats.weaponId = 'empty_gun';
      this.stats.armorId = 'cowboy_hat';
      this.inventory = ['butterscotch_pie', 'legendary_hero', 'glamburger', 'starfait', 'sea_tea'];
      this.flags.torielOutcome = 'spared';
      this.flags.zackOutcome = 'spared';
      this.flags.undyneOutcome = 'spared';
      this.flags.rgOutcome = 'spared';
      this.flags.muffetOutcome = 'killed';
      this.flags.mettatonOutcome = 'spared';
      this.flags.killsCount = 2;
      this.flags.hotlandKillsCount = 2;
      this.flags.sparesCount = 12;
    } else {
      // 'truelab' or 'true_pacifist'
      this.stats.lv = 1;
      this.stats.maxHp = 20;
      this.stats.hp = 20;
      this.stats.gold = 260;
      this.stats.weaponId = 'empty_gun';
      this.stats.armorId = 'cowboy_hat';
      this.inventory = ['butterscotch_pie', 'legendary_hero', 'glamburger', 'starfait', 'last_dream'];
      this.flags.torielOutcome = 'spared';
      this.flags.zackOutcome = 'spared';
      this.flags.undyneOutcome = 'spared';
      this.flags.rgOutcome = 'spared';
      this.flags.muffetOutcome = 'spared';
      this.flags.mettatonOutcome = 'spared';
      this.flags.blueUndyneBond = 2;
      this.flags.blueUndyneDateDone = true;
      this.flags.sparesCount = 16;
      this.flags.trueLabUnlocked = true;
      if (preset === 'true_pacifist' && !roomOverride?.startsWith('true_lab_')) {
        this.flags.trueLabEntered = true;
        this.flags.amalgamateDone = true;
        this.flags['amalgamateTriggered'] = true;
        this.flags.trueLabPowerRestored = true;
        this.flags.trueLabCompleted = true;
        this.flags.trueLabVinesBlocked = true;
      }
    }

    if (roomOverride === 'judgement_hall' || roomOverride === 'throne_room' || roomOverride === 'barrier_room' || roomOverride === 'surface_overlook') {
      this.flags.newHomeEntered = true;
      if (roomOverride !== 'judgement_hall') {
        this.flags.judgementDone = true;
      }
      if (roomOverride === 'surface_overlook') {
        this.flags.asgoreDefeated = true;
        this.flags.barrierBroken = true;
        this.flags.postGameUnlocked = true;
      }
    }

    this.rooms = buildAllRooms(this.flags);
    if (roomOverride && this.rooms[roomOverride]) {
      this.roomId = roomOverride;
      if (roomOverride === 'true_lab_entry') {
        this.playerX = 168;
        this.playerY = 196;
        this.facing = 'up';
      } else if (roomOverride === 'judgement_hall') {
        this.playerX = 48;
        this.playerY = 120;
        this.facing = 'right';
      } else if (roomOverride === 'throne_room' || roomOverride === 'barrier_room') {
        this.playerX = 182;
        this.playerY = 196;
        this.facing = 'up';
      } else if (roomOverride === 'surface_overlook') {
        this.playerX = 184;
        this.playerY = 192;
        this.facing = 'up';
      } else {
        this.playerX = 56;
        this.playerY = 112;
        this.facing = 'right';
      }
    } else if (preset === 'truelab') {
      this.roomId = 'true_lab_entry';
      this.playerX = 168;
      this.playerY = 196;
      this.facing = 'up';
    } else {
      this.roomId = 'new_home_entry';
      this.playerX = 56;
      this.playerY = 112;
      this.facing = 'right';
    }

    this.memory.reset(this.activeSlot);
    this.memory.syncFromFlags(this.flags, this.roomId);
    this.playTimeSeconds = 0;
    this.battle = null;
    this.cutscene = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.mode = 'overworld';
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  public startWaterfallChapter(roomOverride?: RoomId): void {
    const existing = loadLocalSave();
    const unlocked = getUnlockedActs({ ...createInitialFlags(), ...(existing?.flags ?? {}) });
    if (!unlocked.waterfall) return;
    audio.unlock();
    this.stats = createInitialStats();
    this.stats.maxHp = 24;
    this.stats.hp = 24;
    this.stats.gold = 130;
    this.stats.weaponId = 'tough_glove';
    this.stats.armorId = 'manly_bandanna';
    this.inventory = ['cinnamon_bun', 'nice_cream', 'butterscotch_pie'];
    this.dimensionalBox = ['glamburger'];
    this.flags = createInitialFlags();
    this.flags.introSeen = true;
    this.flags.floweyMet = true;
    this.flags.torielMet = true;
    this.flags.torielPhoneReceived = true;
    this.flags.torielBossDone = true;
    this.flags.torielOutcome = 'spared';
    this.flags.ruinsCompleted = true;
    this.flags.snowdinTwigBroken = true;
    this.flags.blueFirstMet = true;
    this.flags.bridgeBrothersMet = true;
    this.flags.doggoDone = true;
    this.flags.snowLever1 = true;
    this.flags.snowLever2 = true;
    this.flags.icePuzzleSolved = true;
    this.flags.dogsCoupleDone = true;
    this.flags.lesserDogDone = true;
    this.flags.greaterDogDone = true;
    this.flags.zackBossDone = true;
    this.flags.zackOutcome = 'spared';
    this.flags.snowdinCompleted = true;
    this.flags.sparesCount = 4;

    if (roomOverride && roomOverride !== 'waterfall_entry') {
      this.flags.waterfallEntered = true;
      this.flags.kidMet = true;
      this.flags['kidMetTriggered'] = true;
      this.flags.kidFollowerActive = true;
      if (roomOverride !== 'waterfall_caverns' && roomOverride !== 'waterfall_bridge_seeds') {
        this.flags.seed1Placed = true;
        this.flags.seed2Placed = true;
        this.flags.seed3Placed = true;
        this.flags.seed4Placed = true;
        this.flags.seedPuzzleSolved = true;
      }
      if (
        roomOverride === 'gaster_limbo' ||
        roomOverride === 'waterfall_mystery_corridor'
      ) {
        this.flags.undyneAmbushDone = true;
        this.flags['undyneAmbushTriggered'] = true;
        if (roomOverride === 'gaster_limbo') {
          this.flags.gasterDoorVisible = true;
        }
      }
      if (
        roomOverride === 'waterfall_crystal_puzzle' ||
        roomOverride === 'waterfall_quiet_bridge' ||
        roomOverride === 'waterfall_undyne_peak' ||
        roomOverride === 'waterfall_hotland_gate'
      ) {
        this.flags.undyneAmbushDone = true;
        this.flags['undyneAmbushTriggered'] = true;
        if (roomOverride !== 'waterfall_crystal_puzzle') {
          this.flags.crystalTone1 = true;
          this.flags.crystalTone2 = true;
          this.flags.crystalTone3 = true;
          this.flags.crystalPuzzleSolved = true;
        }
        if (roomOverride === 'waterfall_undyne_peak' || roomOverride === 'waterfall_hotland_gate') {
          this.flags.kidCliffEventDone = true;
          this.flags['kidCliffTriggered'] = true;
          this.flags.kidCliffSaved = true;
          this.flags.kidFollowerActive = false;
        }
        if (roomOverride === 'waterfall_hotland_gate') {
          this.flags.undyneBossDone = true;
          this.flags['undynePeakTriggered'] = true;
          this.flags.undyneOutcome = 'spared';
          this.flags['undyneSparedPost'] = true;
        }
      }
    }

    this.rooms = buildAllRooms(this.flags);
    if (roomOverride && this.rooms[roomOverride]) {
      this.roomId = roomOverride;
      if (roomOverride === 'waterfall_hub_crossroads') {
        this.playerX = 198;
        this.playerY = 166;
        this.facing = 'down';
      } else if (roomOverride === 'waterfall_wish_cavern') {
        this.playerX = 168;
        this.playerY = 166;
        this.facing = 'up';
      } else if (roomOverride === 'gaster_limbo') {
        this.playerX = 168;
        this.playerY = 190;
        this.facing = 'up';
      } else if (roomOverride === 'waterfall_undyne_peak') {
        this.playerX = 120;
        this.playerY = 112;
        this.facing = 'right';
      } else if (roomOverride === 'waterfall_hotland_gate') {
        this.playerX = 148;
        this.playerY = 112;
        this.facing = 'right';
      } else {
        this.playerX = 48;
        this.playerY = 112;
        this.facing = 'right';
      }
    } else {
      this.roomId = 'waterfall_entry';
      this.playerX = 168;
      this.playerY = 188;
      this.facing = 'up';
    }
    this.kidX = Math.max(24, this.playerX - 20);
    this.kidY = this.playerY;
    this.kidWalkPhase = 0;
    this.playTimeSeconds = 0;
    this.battle = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.mode = 'overworld';
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  public startHotlandChapter(roomOverride?: RoomId): void {
    const existing = loadLocalSave();
    const unlocked = getUnlockedActs({ ...createInitialFlags(), ...(existing?.flags ?? {}) });
    if (!unlocked.hotland) return;
    audio.unlock();
    this.stats = createInitialStats();
    this.stats.maxHp = 28;
    this.stats.hp = 28;
    this.stats.gold = 180;
    this.stats.weaponId = 'ballet_shoes';
    this.stats.armorId = 'old_tutu';
    this.inventory = ['butterscotch_pie', 'sea_tea', 'cinnamon_bun', 'spider_donut'];
    this.dimensionalBox = ['glamburger'];
    this.flags = createInitialFlags();
    this.flags.introSeen = true;
    this.flags.floweyMet = true;
    this.flags.torielMet = true;
    this.flags.torielPhoneReceived = true;
    this.flags.torielBossDone = true;
    this.flags.torielOutcome = 'spared';
    this.flags.ruinsCompleted = true;
    this.flags.snowdinTwigBroken = true;
    this.flags.blueFirstMet = true;
    this.flags.bridgeBrothersMet = true;
    this.flags.doggoDone = true;
    this.flags.snowLever1 = true;
    this.flags.snowLever2 = true;
    this.flags.icePuzzleSolved = true;
    this.flags.dogsCoupleDone = true;
    this.flags.lesserDogDone = true;
    this.flags.greaterDogDone = true;
    this.flags.zackBossDone = true;
    this.flags.zackOutcome = 'spared';
    this.flags.snowdinCompleted = true;
    this.flags.waterfallEntered = true;
    this.flags.kidMet = true;
    this.flags['kidMetTriggered'] = true;
    this.flags.seed1Placed = true;
    this.flags.seed2Placed = true;
    this.flags.seed3Placed = true;
    this.flags.seed4Placed = true;
    this.flags.seedPuzzleSolved = true;
    this.flags.undyneAmbushDone = true;
    this.flags['undyneAmbushTriggered'] = true;
    this.flags.crystalTone1 = true;
    this.flags.crystalTone2 = true;
    this.flags.crystalTone3 = true;
    this.flags.crystalPuzzleSolved = true;
    this.flags.kidCliffEventDone = true;
    this.flags.kidCliffSaved = true;
    this.flags.undyneBossDone = true;
    this.flags.undyneOutcome = 'spared';
    this.flags['undyneSparedPost'] = true;
    this.flags.waterfallCompleted = true;
    this.flags.blueUndyneBond = 1;
    this.flags.sparesCount = 8;

    if (roomOverride && roomOverride !== 'hotland_entry') {
      this.flags.hotlandEntered = true;
      this.flags['hotlandFloweyDone'] = true;
      if (roomOverride !== 'hotland_lab') {
        this.flags.alphysLabVisited = true;
        this.flags['alphysLabTriggered'] = true;
        this.flags.phoneUpgraded = true;
        this.flags.quizShowDone = true;
      }
      if (roomOverride !== 'hotland_lab' && roomOverride !== 'hotland_vent_corridor') {
        this.flags.ventSwitch1 = true;
        this.flags.ventSwitch2 = true;
        this.flags.ventPuzzleSolved = true;
        this.flags.hotlandLasersDisabled = true;
      }
      if (
        roomOverride === 'hotland_guards_bridge' ||
        roomOverride === 'hotland_news_studio' ||
        roomOverride === 'hotland_muffet_lair' ||
        roomOverride === 'mtt_resort_lobby' ||
        roomOverride === 'hotland_date_terrace' ||
        roomOverride.startsWith('core_') ||
        roomOverride === 'hotland_end_threshold'
      ) {
        this.flags.cookingShowDone = true;
        this.flags['cookingShowTriggered'] = true;
      }
      if (
        roomOverride === 'hotland_news_studio' ||
        roomOverride === 'hotland_muffet_lair' ||
        roomOverride === 'mtt_resort_lobby' ||
        roomOverride === 'hotland_date_terrace' ||
        roomOverride.startsWith('core_') ||
        roomOverride === 'hotland_end_threshold'
      ) {
        this.flags.royalGuardsDone = true;
        this.flags['royalGuardsTriggered'] = true;
        this.flags.rgOutcome = 'spared';
        this.flags['rgSparedPost'] = true;
      }
      if (
        roomOverride === 'hotland_muffet_lair' ||
        roomOverride === 'mtt_resort_lobby' ||
        roomOverride === 'hotland_date_terrace' ||
        roomOverride.startsWith('core_') ||
        roomOverride === 'hotland_end_threshold'
      ) {
        this.flags.newsShowDone = true;
        this.flags['newsShowTriggered'] = true;
      }
      if (
        roomOverride === 'mtt_resort_lobby' ||
        roomOverride === 'hotland_date_terrace' ||
        roomOverride.startsWith('core_') ||
        roomOverride === 'hotland_end_threshold'
      ) {
        this.flags.muffetDone = true;
        this.flags['muffetTriggered'] = true;
        this.flags.muffetOutcome = 'spared';
        this.flags['muffetSparedPost'] = true;
      }
      if (roomOverride === 'core_final_corridor' || roomOverride === 'hotland_end_threshold') {
        this.flags['coreEnteredTriggered'] = true;
        this.flags.coreWestNode = true;
        this.flags.coreEastNode = true;
        this.flags['coreWestSwitch'] = true;
        this.flags['coreEastSwitch'] = true;
        this.flags.corePuzzleSolved = true;
      }
      this.syncCoreFlags();
      if (roomOverride === 'hotland_end_threshold') {
        this.flags.mettatonBossDone = true;
        this.flags['mettatonBossTriggered'] = true;
        this.flags.mettatonOutcome = 'spared';
      }
      if (roomOverride === 'gaster_limbo') {
        this.flags.hotlandGasterDoorVisible = true;
        this.flags.gasterReturnRoom = 'hotland_vent_corridor';
      }
    }

    this.rooms = buildAllRooms(this.flags);
    if (roomOverride && this.rooms[roomOverride]) {
      this.roomId = roomOverride;
      if (roomOverride === 'hotland_lab') {
        this.playerX = 48;
        this.playerY = 144;
        this.facing = 'right';
      } else if (roomOverride === 'mtt_resort_lobby') {
        this.playerX = 136;
        this.playerY = 176;
        this.facing = 'up';
      } else if (roomOverride === 'hotland_date_terrace') {
        this.playerX = 160;
        this.playerY = 172;
        this.facing = 'up';
      } else if (roomOverride === 'core_entrance') {
        this.playerX = 48;
        this.playerY = 128;
        this.facing = 'right';
      } else if (roomOverride === 'core_branch_west' || roomOverride === 'core_branch_east') {
        this.playerX = 152;
        this.playerY = 180;
        this.facing = 'up';
      } else if (roomOverride === 'core_puzzle_nexus') {
        this.playerX = 48;
        this.playerY = 128;
        this.facing = 'right';
      } else if (roomOverride === 'gaster_limbo') {
        this.playerX = 168;
        this.playerY = 190;
        this.facing = 'up';
      } else {
        this.playerX = 48;
        this.playerY = 112;
        this.facing = 'right';
      }
    } else {
      this.roomId = 'hotland_entry';
      this.playerX = 46;
      this.playerY = 112;
      this.facing = 'right';
    }
    this.playTimeSeconds = 0;
    this.battle = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.mode = 'overworld';
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  public continueGame(): boolean {
    const save = loadSaveSlot(this.activeSlot);
    if (!save) return false;
    audio.unlock();
    this.loadFromSave(save);
    this.emitSnapshot();
    return true;
  }

  public getActiveSaveSlotId(): SaveSlotId {
    return this.activeSlot;
  }

  public switchSaveSlot(slotId: SaveSlotId): boolean {
    this.activeSlot = slotId;
    setActiveSaveSlot(slotId);
    const save = loadSaveSlot(slotId);
    if (save) {
      this.loadFromSave(save);
      this.emitSnapshot();
      return true;
    }
    this.memory.reset(slotId);
    this.emitSnapshot();
    return false;
  }

  public getStoryMemoryDebugReport(): string {
    this.memory.syncFromFlags(this.flags, this.roomId);
    return this.memory.exportDebugReport(this.flags);
  }

  public exportStoryMemoryJson(): string {
    return this.getStoryMemoryDebugReport();
  }

  private loadFromSave(save: SaveData): void {
    this.inventory = normalizeLegacyBlueCookies([...save.inventory]).inventory;
    this.dimensionalBox = normalizeLegacyBlueCookies(
      Array.isArray(save.dimensionalBox) ? [...save.dimensionalBox] : ['glamburger']
    ).inventory;
    this.flags = { ...createInitialFlags(), ...save.flags };
    if (save.slotId === 'slot_1' || save.slotId === 'slot_2' || save.slotId === 'slot_3') {
      this.activeSlot = save.slotId;
      setActiveSaveSlot(save.slotId);
    }
    const migratedMemory = migrateLegacySaveMemory(save, this.activeSlot);
    this.memory = new StoryMemorySystem(migratedMemory, this.activeSlot);
    this.memory.restoreLostSoulActsFromJson(
      this.flags.asrielLostSoulActsJson,
      this.flags.asrielLostSoulsMask ?? 0
    );
    this.memory.syncFromFlags(this.flags, save.roomId);
    this.hlBlueHotlandWalk = null;
    this.hlBlueShortcutFlashTimer = 0;
    // Prevent being stranded mid-walk if saved on Hotland overlook before reaching Grillby's
    if (save.roomId === 'hotland_blue_walk' && this.flags.hlBlueWalkActive && !this.flags.hlBlueWalkDone) {
      this.flags.hlBlueWalkActive = false;
    }
    this.syncCoreFlags();
    this.stats = reconcilePlayerProgression({ ...save.stats }, this.flags);
    this.rooms = buildAllRooms(this.flags);
    this.roomId = this.rooms[save.roomId] ? save.roomId : 'ruins_entrance';
    this.playerX = save.x;
    this.playerY = save.y;
    this.facing = save.facing;
    this.playTimeSeconds =
      Number.isFinite(save.playTimeSeconds) && save.playTimeSeconds >= 0 && save.playTimeSeconds < 360000
        ? save.playTimeSeconds
        : 0;
    this.torielX = this.playerX;
    this.torielY = this.playerY + 18;
    this.kidX = Math.max(20, this.playerX - 18);
    this.kidY = this.playerY;
    this.battle = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.navHoldDir = null;
    this.mode = 'overworld';
    this.updateRoomMusic();
  }

  public retryAfterGameOver(): void {
    const save = loadSaveSlot(this.activeSlot);
    const shouldResumeAsriel = Boolean(save?.flags?.asrielCheckpoint || this.flags.asrielCheckpoint);
    if (save) {
      this.loadFromSave(save);
    } else {
      this.startNewGame(true);
    }
    if (shouldResumeAsriel) {
      this.flags.asrielCheckpoint = true;
      this.stats.hp = this.stats.maxHp;
      this.roomId = this.rooms['barrier_room'] ? 'barrier_room' : this.roomId;
      this.startBattle('asriel_boss', 'asriel_boss_complete');
    }
    this.emitSnapshot();
  }

  public returnToTitle(): void {
    this.battle = null;
    this.cutscene = null;
    this.dialogueQueue = [];
    this.alertFlashTimer = 0;
    this.pendingEncounterEnemy = null;
    this.mode = 'title';
    audio.playMusic('none');
    this.emitSnapshot();
  }

  public togglePause(): void {
    if (this.mode === 'title' || this.mode === 'gameover' || this.mode === 'chapter_end') return;
    if (this.mode === 'paused') {
      this.mode = this.previousModeBeforePause;
      this.updateRoomMusic();
    } else {
      this.previousModeBeforePause = this.mode;
      this.mode = 'paused';
      audio.playMusic('none');
    }
    this.heldKeys.clear();
    this.justPressed.clear();
    this.navHoldDir = null;
    this.emitSnapshot();
  }

  public toggleMute(): void {
    audio.toggleMute();
    this.emitSnapshot();
  }

  public setMusicVolume(volume: number): void {
    audio.setMusicVolume(volume);
    this.emitSnapshot();
  }

  public setSfxVolume(volume: number): void {
    audio.setSfxVolume(volume);
    this.emitSnapshot();
  }

  public unlockAudio(): void {
    audio.unlock();
  }

  // Input handlers
  public onKeyDown(code: string): void {
    audio.unlock();
    const normalized = this.normalizeKey(code);
    if (!normalized) return;

    if (normalized === 'mute') {
      this.toggleMute();
      return;
    }

    if (normalized === 'escape') {
      if (this.mode === 'overworld' || this.mode === 'paused') {
        this.togglePause();
        return;
      }
      if (!this.heldKeys.has('escape')) {
        this.justPressed.add('cancel');
      }
      this.heldKeys.add('escape');
      return;
    }

    if (normalized === 'pause') {
      if (this.mode === 'menu') {
        this.mode = 'overworld';
        audio.playCancel();
        this.emitSnapshot();
        return;
      }
      if (this.mode === 'overworld' || this.mode === 'paused') {
        this.togglePause();
        return;
      }
    }

    if (!this.heldKeys.has(normalized)) {
      this.justPressed.add(normalized);
      if (
        normalized === 'up' ||
        normalized === 'down' ||
        normalized === 'left' ||
        normalized === 'right'
      ) {
        this.navHoldDir = normalized;
        this.navHoldTimer = 0.28;
      }
    }
    this.heldKeys.add(normalized);
  }

  public onKeyUp(code: string): void {
    const normalized = this.normalizeKey(code);
    if (!normalized) return;
    this.heldKeys.delete(normalized);
    if (this.navHoldDir === normalized) {
      this.navHoldDir = null;
    }
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.touchHeld.clear();
    this.justPressed.clear();
    this.dpadDir = { x: 0, y: 0 };
    this.navHoldDir = null;
  }

  public setTouchDpad(x: number, y: number): void {
    this.dpadDir = { x, y };
  }

  public triggerTouchDirection(dir: 'up' | 'down' | 'left' | 'right'): void {
    audio.unlock();
    this.justPressed.add(dir);
  }

  public triggerTouchButton(btn: 'confirm' | 'cancel' | 'menu'): void {
    audio.unlock();
    if (btn === 'confirm') this.justPressed.add('confirm');
    if (btn === 'cancel') this.justPressed.add('cancel');
    if (btn === 'menu') this.justPressed.add('menu');
  }

  public setTouchButtonHeld(btn: 'confirm' | 'cancel', held: boolean): void {
    if (held) {
      audio.unlock();
      this.touchHeld.add(btn);
    } else {
      this.touchHeld.delete(btn);
    }
  }

  public onCanvasTap(lx: number, ly: number): void {
    audio.unlock();
    if (this.fadeDir !== 'none' || this.alertFlashTimer > 0) return;

    if (this.mode === 'intro' || this.mode === 'cutscene') {
      if (this.mode === 'cutscene' && this.cutscene) {
        const sunsetChoiceStep = getSunsetDialogueLines(this.flags).length;
        if (this.cutscene.kind === 'surface_sunset' && this.cutscene.step === sunsetChoiceStep) {
          if (ly >= 156 && ly <= 184) {
            this.cutscene.choiceIdx = 0;
          } else if (ly >= 186 && ly <= 214) {
            this.cutscene.choiceIdx = 1;
          }
        } else if (this.cutscene.kind === 'genocide_chara' && this.cutscene.step === 2) {
          this.cutscene.choiceIdx = lx < 160 ? 0 : 1;
        }
      }
      this.justPressed.add('confirm');
      return;
    }

    if (this.mode === 'overworld') {
      if (this.storyEncounter) {
        this.justPressed.add('confirm');
        return;
      }
      if (this.hlArtCanvas) {
        const gx0 = 76;
        const gy0 = 56;
        const cell = 18;
        if (lx >= gx0 && lx < gx0 + cell * 6 && ly >= gy0 && ly < gy0 + cell * 6) {
          const cx = Math.floor((lx - gx0) / cell);
          const cy = Math.floor((ly - gy0) / cell);
          this.hlArtCanvas = paintArtCell(this.hlArtCanvas, cx, cy);
          audio.playPuzzleClick();
          return;
        }
        // Palette swatches
        for (let i = 0; i < ART_PALETTE.length; i++) {
          const sx = 206;
          const sy = 56 + i * 18;
          if (lx >= sx && lx <= sx + 22 && ly >= sy && ly <= sy + 14) {
            this.hlArtCanvas = { ...this.hlArtCanvas, colorIdx: i };
            audio.playMoveCursor();
            return;
          }
        }
        // Finish button
        if (lx >= 198 && lx <= 292 && ly >= 168 && ly <= 190) {
          this.finishArtCanvas();
          return;
        }
        return;
      }
      if (this.hlDateTea) {
        this.hlDateTea.cursorX = Math.max(0.08, Math.min(0.92, (lx - 36) / 248));
        this.hlDateTea.cursorY = Math.max(0.12, Math.min(0.88, (ly - 72) / 86));
        this.justPressed.add('confirm');
        return;
      }
      if (this.hlDatePasta) {
        if (this.hlDatePasta.step === 0) {
          for (let i = 0; i < DATE_PASTA_INGREDIENTS.length; i++) {
            const cardX = 36 + i * 84;
            if (lx >= cardX && lx <= cardX + 76 && ly >= 82 && ly <= 134) {
              this.hlDatePasta.ingredientIdx = i;
              this.justPressed.add('confirm');
              return;
            }
          }
          return;
        }
        this.justPressed.add('confirm');
        return;
      }
      if (this.hlDateMettaton) {
        if (ly >= 76 && ly <= 132) {
          this.hlDateMettaton.friskX = Math.max(0.08, Math.min(0.92, (lx - 36) / 248));
        }
        this.justPressed.add('confirm');
        return;
      }
    }

    if (this.mode === 'dialogue') {
      const line = this.dialogueQueue[this.dialogueIdx];
      if (!line) return;
      if (this.dialogueCharCount < line.text.length) {
        this.dialogueCharCount = line.text.length;
        return;
      }
      if (line.choices && line.choices.length > 0) {
        const layout = this.getDialogueLayout(line);
        for (let i = 0; i < layout.choiceRects.length; i++) {
          const r = layout.choiceRects[i];
          if (lx >= r.x && lx <= r.x + r.w && ly >= r.y && ly <= r.y + r.h) {
            this.choiceIdx = i;
            this.justPressed.add('confirm');
            return;
          }
        }
        return;
      }
      this.justPressed.add('confirm');
      return;
    }

    if (this.mode === 'menu') {
      const cmdsCount = this.flags.torielPhoneReceived ? 3 : 2;
      if (lx >= 14 && lx <= 98 && ly >= 80 && ly <= 152) {
        for (let i = 0; i < cmdsCount; i++) {
          const cy = 98 + i * 18;
          if (ly >= cy - 11 && ly <= cy + 6) {
            this.menu.tab = 'root';
            this.menu.rootIdx = i;
            this.justPressed.add('confirm');
            return;
          }
        }
      }
      if (this.menu.tab === 'item' && lx >= 108 && lx <= 306 && ly >= 16 && ly <= 184) {
        if (this.menu.itemSubMode === 'confirm_drop') {
          if (lx >= 134 && lx <= 196 && ly >= 152 && ly <= 176) {
            this.menu.itemActionIdx = 0;
            this.justPressed.add('confirm');
            return;
          }
          if (lx >= 204 && lx <= 268 && ly >= 152 && ly <= 176) {
            this.menu.itemActionIdx = 1;
            this.justPressed.add('confirm');
            return;
          }
          return;
        }
        if (this.menu.itemSubMode === 'actions') {
          if (ly >= 138 && ly <= 162) {
            if (lx >= 114 && lx <= 182) {
              this.menu.itemActionIdx = 0;
              this.justPressed.add('confirm');
              return;
            }
            if (lx >= 184 && lx <= 252) {
              this.menu.itemActionIdx = 1;
              this.justPressed.add('confirm');
              return;
            }
            if (lx >= 254 && lx <= 302) {
              this.menu.itemActionIdx = 2;
              this.justPressed.add('confirm');
              return;
            }
          }
        }
        for (let i = 0; i < this.inventory.length; i++) {
          const iy = 28 + i * 14;
          if (ly >= iy - 9 && ly <= iy + 5) {
            this.menu.itemIdx = i;
            this.menu.itemSubMode = 'actions';
            this.menu.itemActionIdx = 0;
            this.menu.noticeText = '';
            audio.playConfirm();
            return;
          }
        }
      }
      if (this.menu.tab === 'cell' && lx >= 108 && lx <= 306 && ly >= 16 && ly <= 184) {
        for (let i = 0; i < 5; i++) {
          const cy = 50 + i * 20;
          if (ly >= cy - 11 && ly <= cy + 6) {
            this.menu.cellIdx = i;
            this.justPressed.add('confirm');
            return;
          }
        }
      }
      if (this.menu.tab === 'box' && lx >= 108 && lx <= 306 && ly >= 16 && ly <= 184) {
        const isBoxSide = lx >= 208;
        this.menu.boxFocus = isBoxSide ? 'box' : 'inv';
        const listLen = isBoxSide ? this.dimensionalBox.length : this.inventory.length;
        for (let i = 0; i < listLen; i++) {
          const by = 44 + i * 14;
          if (ly >= by - 9 && ly <= by + 5) {
            this.menu.boxIdx = i;
            this.justPressed.add('confirm');
            return;
          }
        }
      }
      return;
    }

    if (this.mode === 'battle' && this.battle) {
      const b = this.battle;
      const def = ENEMIES[b.enemyId];

      // Allow tapping the 4 battle action buttons directly in menu or any command submenu (including fight_target)
      if (
        b.subPhase === 'menu' ||
        b.subPhase === 'fight_target' ||
        b.subPhase === 'act_list' ||
        b.subPhase === 'item_list' ||
        b.subPhase === 'mercy_list'
      ) {
        for (let idx = 0; idx < 4; idx++) {
          const bx = 20 + idx * 72;
          const by = 210;
          if (lx >= bx && lx <= bx + 64 && ly >= by && ly <= by + 22) {
            audio.playConfirm();
            b.mainIdx = idx;
            this.enterBattleAction(idx);
            return;
          }
        }
      }

      if (b.subPhase === 'fight_target' && lx >= 20 && lx <= 300 && ly >= 106 && ly <= 184) {
        this.justPressed.add('confirm');
        return;
      }

      if (b.subPhase === 'act_list') {
        const box = { x: 20, y: 106, w: 280, h: 78 };
        const visibleActs = this.getVisibleBattleActs(b);
        for (let idx = 0; idx < visibleActs.length; idx++) {
          const ax = box.x + 12 + (idx % 2) * 130;
          const ay = box.y + 12 + Math.floor(idx / 2) * 20;
          if (lx >= ax && lx <= ax + 126 && ly >= ay && ly <= ay + 18) {
            b.subIdx = idx;
            this.justPressed.add('confirm');
            return;
          }
        }
      }

      if (b.subPhase === 'item_list') {
        if (this.inventory.length === 0) {
          this.justPressed.add('cancel');
          return;
        }
        const box = { x: 20, y: 106, w: 280, h: 78 };
        const visibleCount = Math.min(8, this.inventory.length);
        for (let idx = 0; idx < visibleCount; idx++) {
          const ix = box.x + 12 + (idx % 2) * 134;
          const iy = box.y + 8 + Math.floor(idx / 2) * 14;
          if (lx >= ix && lx <= ix + 130 && ly >= iy && ly <= iy + 13) {
            b.subIdx = idx;
            this.justPressed.add('confirm');
            return;
          }
        }
      }

      if (b.subPhase === 'mercy_list') {
        const box = { x: 20, y: 106, w: 280, h: 78 };
        if (lx >= box.x + 10 && lx <= box.x + 260 && ly >= box.y + 12 && ly <= box.y + 32) {
          b.subIdx = 0;
          this.justPressed.add('confirm');
          return;
        }
        if (def.fleeable && lx >= box.x + 10 && lx <= box.x + 260 && ly >= box.y + 34 && ly <= box.y + 56) {
          b.subIdx = 1;
          this.justPressed.add('confirm');
          return;
        }
      }

      if (b.subPhase === 'show_quiz' && b.quizFeedbackTimer <= 0) {
        const box = { x: 20, y: 106, w: 280, h: 78 };
        for (let idx = 0; idx < 4; idx++) {
          const qx = box.x + 12 + (idx % 2) * 136;
          const qy = box.y + 44 + Math.floor(idx / 2) * 16;
          if (lx >= qx && lx <= qx + 132 && ly >= qy - 10 && ly <= qy + 5) {
            b.quizOptionIdx = idx;
            this.justPressed.add('confirm');
            return;
          }
        }
      }

      if (b.subPhase === 'show_cooking') {
        if (b.cookingStage === 2) {
          this.justPressed.add('confirm');
        } else {
          b.cookingPlayerX = Math.max(54, Math.min(266, lx));
        }
        return;
      }

      if (b.subPhase === 'show_news') {
        for (const bomb of b.newsBombs) {
          if (!bomb.defused && Math.hypot(lx - bomb.x, ly - bomb.y) <= 22) {
            b.soulX = bomb.x;
            b.soulY = bomb.y;
            this.justPressed.add('confirm');
            return;
          }
        }
      }

      if (b.subPhase === 'show_musical' && b.musicalState && b.musicalState.phase === 'input') {
        for (let i = 0; i < 4; i++) {
          const tx = 56 + i * 54;
          const ty = 132;
          if (lx >= tx && lx <= tx + 46 && ly >= ty && ly <= ty + 40) {
            const res = pressMusicalTile(b.musicalState, i);
            b.musicalState = res.state;
            b.ratings = b.musicalState.crowd;
            if (res.correct) audio.playConfirm();
            else audio.playHurt();
            return;
          }
        }
      }

      if (b.subPhase === 'dodge' && b.soulMode === 'yellow') {
        this.justPressed.add('confirm');
        return;
      }

      if (b.subPhase === 'message' || b.subPhase === 'enemy_speech' || b.subPhase === 'end_wait') {
        this.justPressed.add('confirm');
      }
    }
  }

  private normalizeKey(code: string): string | null {
    switch (code) {
      case 'ArrowUp':
      case 'KeyW':
        return 'up';
      case 'ArrowDown':
      case 'KeyS':
        return 'down';
      case 'ArrowLeft':
      case 'KeyA':
        return 'left';
      case 'ArrowRight':
      case 'KeyD':
        return 'right';
      case 'KeyZ':
      case 'Enter':
      case 'Space':
        return 'confirm';
      case 'KeyX':
      case 'Backspace':
      case 'ShiftLeft':
      case 'ShiftRight':
        return 'cancel';
      case 'KeyC':
      case 'Tab':
        return 'menu';
      case 'Escape':
        return 'escape';
      case 'KeyP':
        return 'pause';
      case 'KeyM':
        return 'mute';
      default:
        return null;
    }
  }

  private updateNavHoldRepeat(dt: number): void {
    const inNavScreen =
      this.mode === 'menu' ||
      this.mode === 'dialogue' ||
      (this.mode === 'battle' &&
        this.battle?.subPhase !== 'dodge' &&
        this.battle?.subPhase !== 'show_cooking' &&
        this.battle?.subPhase !== 'show_news' &&
        this.battle?.subPhase !== 'show_musical');
    if (!inNavScreen || !this.navHoldDir || !this.heldKeys.has(this.navHoldDir)) {
      return;
    }
    this.navHoldTimer -= dt;
    if (this.navHoldTimer <= 0) {
      this.justPressed.add(this.navHoldDir);
      this.navHoldTimer = 0.13;
    }
  }

  private consumePress(action: string): boolean {
    if (this.justPressed.has(action)) {
      this.justPressed.delete(action);
      return true;
    }
    return false;
  }

  private isHeld(action: string): boolean {
    if (this.heldKeys.has(action)) return true;
    if (action === 'confirm' && this.touchHeld.has('confirm')) return true;
    if (action === 'cancel' && this.touchHeld.has('cancel')) return true;
    if (action === 'left' && this.dpadDir.x < -0.3) return true;
    if (action === 'right' && this.dpadDir.x > 0.3) return true;
    if (action === 'up' && this.dpadDir.y < -0.3) return true;
    if (action === 'down' && this.dpadDir.y > 0.3) return true;
    return false;
  }

  /** Continuous analog movement vector combining keyboard and virtual joystick (magnitude <= 1) */
  private getMoveAxis(): { x: number; y: number } {
    let kx = 0;
    let ky = 0;
    if (this.heldKeys.has('left')) kx -= 1;
    if (this.heldKeys.has('right')) kx += 1;
    if (this.heldKeys.has('up')) ky -= 1;
    if (this.heldKeys.has('down')) ky += 1;
    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      return len > 1 ? { x: kx / len, y: ky / len } : { x: kx, y: ky };
    }
    const len = Math.hypot(this.dpadDir.x, this.dpadDir.y);
    if (len < 0.001) return { x: 0, y: 0 };
    if (len > 1) return { x: this.dpadDir.x / len, y: this.dpadDir.y / len };
    return { x: this.dpadDir.x, y: this.dpadDir.y };
  }

  public step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    this.update(safeDt);
    this.syncBodyState();
    this.justPressed.clear();
  }

  // Loop
  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.render();
      this.syncBodyState();
      this.justPressed.clear();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    this.totalTime += dt;
    if (this.battleSparkleTimer > 0) {
      this.battleSparkleTimer = Math.max(0, this.battleSparkleTimer - dt);
    }
    if (this.torielFireballTimer > 0) {
      this.torielFireballTimer = Math.max(0, this.torielFireballTimer - dt);
    }
    if (this.surpriseOverlayTimer > 0) {
      this.surpriseOverlayTimer = Math.max(0, this.surpriseOverlayTimer - dt);
      if (this.surpriseOverlayTimer === 0) this.surpriseOverlayKind = 'none';
    }

    const pageVisible = typeof document === 'undefined' || !document.hidden;
    if (
      pageVisible &&
      this.mode !== 'title' &&
      this.mode !== 'intro' &&
      this.mode !== 'paused' &&
      this.mode !== 'gameover' &&
      this.mode !== 'chapter_end'
    ) {
      this.playTimeSeconds += dt;
    }

    // Room fade transition
    if (this.fadeDir === 'out') {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * 5);
      if (this.fadeAlpha >= 1 && this.pendingTransition) {
        const fn = this.pendingTransition;
        this.pendingTransition = null;
        fn();
        this.fadeDir = 'in';
      }
      return;
    } else if (this.fadeDir === 'in') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 5);
      if (this.fadeAlpha <= 0) {
        this.fadeDir = 'none';
      }
    }

    if (this.alertFlashTimer > 0) {
      this.alertFlashTimer -= dt;
      if (this.alertFlashTimer <= 0) {
        this.alertFlashTimer = 0;
        if (this.pendingEncounterEnemy && this.mode === 'overworld') {
          const enemy = this.pendingEncounterEnemy;
          this.pendingEncounterEnemy = null;
          this.startBattle(enemy);
        }
      }
      return;
    }

    this.updateNavHoldRepeat(dt);

    switch (this.mode) {
      case 'intro':
        this.updateIntro(dt);
        break;
      case 'overworld':
        this.updateOverworld(dt);
        break;
      case 'dialogue':
        this.updateDialogue(dt);
        break;
      case 'menu':
        this.updateMenu();
        break;
      case 'battle':
        this.updateBattle(dt);
        break;
      case 'cutscene':
        this.updateCutscene(dt);
        break;
      default:
        break;
    }
  }

  private updateIntro(dt: number): void {
    const slide = INTRO_SLIDES[this.introIndex];
    if (!slide) {
      this.finishIntro();
      return;
    }

    if (this.introCharCount < slide.caption.length) {
      this.introCharCount = Math.min(slide.caption.length, this.introCharCount + dt * 28);
      if (Math.floor(this.introCharCount) % 3 === 0) {
        this.voiceTick += dt;
        if (this.voiceTick > 0.06) {
          this.voiceTick = 0;
          audio.playVoiceBlip('narrator');
        }
      }
    }

    if (this.consumePress('cancel')) {
      this.finishIntro();
      return;
    }

    if (this.consumePress('confirm')) {
      if (this.introCharCount < slide.caption.length) {
        this.introCharCount = slide.caption.length;
      } else {
        this.introIndex++;
        this.introCharCount = 0;
        if (this.introIndex >= INTRO_SLIDES.length) {
          this.finishIntro();
        }
      }
    }
  }

  private finishIntro(): void {
    this.mode = 'overworld';
    audio.playMusic('none');
    this.emitSnapshot();
  }

  private updateOverworld(dt: number): void {
    if (this.storyEncounter) {
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        this.storyEncounter.beatIdx += 1;
        if (this.storyEncounter.beatIdx >= this.storyEncounter.def.beats.length) {
          const enc = this.storyEncounter.def;
          this.flags.nhStoryMask = (this.flags.nhStoryMask ?? 0) | enc.bit;
          this.memory.recordEvent({
            id: enc.id,
            label: `New Home História: ${enc.title}`,
            status: 'completed',
            roomId: enc.roomId,
            participants: ['frisk', enc.enemySprite],
            outcome: 'heard',
          });
          this.storyEncounter = null;
          this.emitSnapshot();
        }
      }
      return;
    }
    if (this.consumePress('menu')) {
      this.mode = 'menu';
      this.menu = {
        tab: 'root',
        rootIdx: 0,
        itemIdx: 0,
        itemSubMode: 'list',
        itemActionIdx: 0,
        cellIdx: 0,
        boxFocus: 'inv',
        boxIdx: 0,
        noticeText: '',
      };
      audio.playConfirm();
      this.emitSnapshot();
      return;
    }

    const room = this.rooms[this.roomId];
    const moveAxis = this.getMoveAxis();
    const dx = moveAxis.x;
    const dy = moveAxis.y;

    if (this.hlCratePushCooldown > 0) this.hlCratePushCooldown = Math.max(0, this.hlCratePushCooldown - dt);
    if (this.hlHazardInvuln > 0) this.hlHazardInvuln = Math.max(0, this.hlHazardInvuln - dt);

    // Ensure pushable crate room state matches current room
    if (this.roomId === 'hotland_transport_crates' && this.hlCrateRoom !== this.roomId) {
      this.hlCrateRoom = this.roomId;
      this.hlCrates = this.flags.hlTransportCratesSolved
        ? getDefaultTransportCrates().map((c) => ({ ...c, x: c.targetX, y: c.targetY }))
        : getDefaultTransportCrates();
    } else if (this.roomId === 'hotland_security_gauntlet' && this.hlCrateRoom !== this.roomId) {
      this.hlCrateRoom = this.roomId;
      this.hlCrates = this.flags.hlSecurityCrateDone
        ? getDefaultSecurityCrates().map((c) => ({ ...c, x: c.targetX, y: c.targetY }))
        : getDefaultSecurityCrates();
    } else if (
      this.roomId !== 'hotland_transport_crates' &&
      this.roomId !== 'hotland_security_gauntlet' &&
      this.hlCrateRoom !== null
    ) {
      this.hlCrateRoom = null;
      this.hlCrates = [];
    }

    // --- Hotland V3.5 Art Club interactive 6x6 canvas easel ---
    if (this.hlArtCanvas) {
      if (this.consumePress('left')) {
        this.hlArtCanvas.cursorX = Math.max(0, this.hlArtCanvas.cursorX - 1);
        audio.playMoveCursor();
      } else if (this.consumePress('right')) {
        this.hlArtCanvas.cursorX = Math.min(5, this.hlArtCanvas.cursorX + 1);
        audio.playMoveCursor();
      } else if (this.consumePress('up')) {
        this.hlArtCanvas.cursorY = Math.max(0, this.hlArtCanvas.cursorY - 1);
        audio.playMoveCursor();
      } else if (this.consumePress('down')) {
        this.hlArtCanvas.cursorY = Math.min(5, this.hlArtCanvas.cursorY + 1);
        audio.playMoveCursor();
      } else if (this.consumePress('menu')) {
        this.hlArtCanvas = {
          ...this.hlArtCanvas,
          colorIdx: (this.hlArtCanvas.colorIdx + 1) % ART_PALETTE.length,
        };
        audio.playMoveCursor();
      } else if (this.consumePress('confirm')) {
        this.hlArtCanvas = paintArtCell(this.hlArtCanvas, this.hlArtCanvas.cursorX, this.hlArtCanvas.cursorY);
        audio.playPuzzleClick();
      } else if (this.consumePress('cancel')) {
        this.finishArtCanvas();
      }
      return;
    }

    // --- Hotland V3.6 Date Minigame 1: Chá e Mira (2D teacup toss arena) ---
    if (this.hlDateTea) {
      if (dx !== 0) {
        this.hlDateTea.cursorX = Math.max(0.08, Math.min(0.92, this.hlDateTea.cursorX + dx * dt * 0.95));
      }
      if (dy !== 0) {
        this.hlDateTea.cursorY = Math.max(0.12, Math.min(0.88, this.hlDateTea.cursorY + dy * dt * 0.95));
      }
      if (this.consumePress('confirm')) {
        this.hlDateTea = shootDateTea(this.hlDateTea);
        audio.playConfirm();
      } else if (this.consumePress('cancel')) {
        this.hlDateTea = null;
        return;
      }
      this.hlDateTea = stepDateTea(this.hlDateTea, dt);
      if (this.hlDateTea.done) {
        const res = this.hlDateTea;
        this.hlDateTea = null;
        this.finishDateMinigame(res.hits * 24, `Chá e Mira encerrado! Acertos: ${res.hits}/5.`);
      }
      return;
    }

    // --- Hotland V3.6 Date Minigame 2: Espaguete do Zack (ingredient + heat + stir!) ---
    if (this.hlDatePasta) {
      if (this.hlDatePasta.step === 0) {
        if (this.consumePress('left')) {
          this.hlDatePasta.ingredientIdx = (this.hlDatePasta.ingredientIdx + 2) % DATE_PASTA_INGREDIENTS.length;
          audio.playMoveCursor();
        } else if (this.consumePress('right')) {
          this.hlDatePasta.ingredientIdx = (this.hlDatePasta.ingredientIdx + 1) % DATE_PASTA_INGREDIENTS.length;
          audio.playMoveCursor();
        }
      }
      if (this.consumePress('confirm')) {
        this.hlDatePasta = triggerDatePasta(this.hlDatePasta);
        audio.playConfirm();
      } else if (this.consumePress('cancel')) {
        this.hlDatePasta = null;
        return;
      }
      this.hlDatePasta = stepDatePasta(this.hlDatePasta, dt);
      if (this.hlDatePasta.done) {
        const res = this.hlDatePasta;
        this.hlDatePasta = null;
        this.finishDateMinigame(res.score, `Espaguete do Zack pronto! Pontos: ${res.score}.`);
      }
      return;
    }

    // --- Hotland V3.6 Date Minigame 3: Invasão do Mettaton (dodge spotlight & cut cable!) ---
    if (this.hlDateMettaton) {
      if (dx !== 0) {
        this.hlDateMettaton.friskX = Math.max(0.08, Math.min(0.92, this.hlDateMettaton.friskX + dx * dt * 0.92));
      }
      if (this.consumePress('confirm')) {
        this.hlDateMettaton = triggerDateMettaton(this.hlDateMettaton);
        audio.playConfirm();
      } else if (this.consumePress('cancel')) {
        this.hlDateMettaton = null;
        return;
      }
      this.hlDateMettaton = stepDateMettaton(this.hlDateMettaton, dt);
      if (this.hlDateMettaton.done) {
        const res = this.hlDateMettaton;
        this.hlDateMettaton = null;
        this.finishDateMinigame(res.score, `Blue cortou o cabo do Mettaton! Pontos: ${res.score}.`);
      }
      return;
    }

    // --- V3.4 Live Snail Race Minigame (Fazenda de Caracóis) ---
    if (this.wfSnailRace) {
      if (this.wfSnailRace.phase === 'running') {
        if (this.consumePress('confirm')) {
          this.wfSnailRace = applySnailRaceCheer(this.wfSnailRace, 'gentle');
          audio.playPuzzleClick();
        } else if (this.consumePress('up')) {
          this.wfSnailRace = applySnailRaceCheer(this.wfSnailRace, 'push');
          audio.playConfirm();
        }
      }
      const prevPhase = this.wfSnailRace.phase;
      this.wfSnailRace = stepSnailRace(
        this.wfSnailRace,
        dt,
        Number(this.flags.wfSnailRaceWins ?? 0)
      );
      if (prevPhase !== 'finished' && this.wfSnailRace.phase === 'finished') {
        this.flags.wfSnailFarmVisited = true;
        this.stats.gold += this.wfSnailRace.goldReward;
        if (this.wfSnailRace.playerWon) {
          this.flags.wfSnailRaceWins = Number(this.flags.wfSnailRaceWins ?? 0) + 1;
          const prevBest = Number(this.flags.wfSnailRaceBestTime ?? 0);
          if (prevBest === 0 || this.wfSnailRace.elapsed < prevBest) {
            this.flags.wfSnailRaceBestTime = Number(this.wfSnailRace.elapsed.toFixed(1));
          }
          if (!this.flags.wfSnailPrizeTaken && this.inventory.length < 8) {
            this.flags.wfSnailPrizeTaken = true;
            this.inventory.push('snail_pie_bit');
          }
          audio.playSpare();
        } else {
          audio.playCancel();
        }
        this.emitSnapshot();
      } else if (
        this.wfSnailRace.phase === 'finished' &&
        (this.consumePress('confirm') || this.consumePress('cancel'))
      ) {
        const msg = this.wfSnailRace.resultMessage;
        this.wfSnailRace = null;
        this.startDialogue([{ text: msg, voice: 'narrator' }]);
      }
      return;
    }

    // --- V3.4 Undyne House Minigame 1: Desafio de Precisão ---
    if (this.wfUhPrecision) {
      if (this.wfUhPrecision.phase === 'playing' && this.consumePress('confirm')) {
        this.wfUhPrecision = firePrecisionAttempt(this.wfUhPrecision);
        audio.playConfirm();
      }
      if (this.wfUhPrecision.phase === 'playing' && this.consumePress('cancel')) {
        this.wfUhPrecision = null;
        return;
      }
      const prevPhase = this.wfUhPrecision.phase;
      this.wfUhPrecision = stepPrecisionGame(this.wfUhPrecision, dt);
      if (prevPhase !== 'done' && this.wfUhPrecision.phase === 'done') {
        const res = this.wfUhPrecision;
        this.flags.wfUhMg1Done = true;
        if (res.score > Number(this.flags.wfUhMg1Score ?? 0)) {
          this.flags.wfUhMg1Score = res.score;
        }
        this.flags.wfUhMg1Tier = res.tier;
        this.wfUhPrecision = null;
        if (res.tier === 'great') audio.playSpare();
        else if (res.tier === 'ok') audio.playConfirm();
        else audio.playCancel();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        this.startEventDialogue(`wf_uh_mg1_result_${res.tier}`);
      }
      return;
    }

    // --- V3.4 Undyne House Minigame 2: Desastre Culinário ---
    if (this.wfUhCooking) {
      if (this.wfUhCooking.stage === 'ingredients') {
        if (this.consumePress('left') || this.consumePress('up')) {
          this.wfUhCooking = moveCookingChoice(this.wfUhCooking, -1);
          audio.playPuzzleClick();
        } else if (this.consumePress('right') || this.consumePress('down')) {
          this.wfUhCooking = moveCookingChoice(this.wfUhCooking, 1);
          audio.playPuzzleClick();
        }
      }
      if (this.consumePress('confirm')) {
        this.wfUhCooking = confirmCookingAction(this.wfUhCooking, false);
        audio.playConfirm();
      } else if (this.consumePress('cancel')) {
        if (this.wfUhCooking.stage === 'blue_save') {
          this.wfUhCooking = confirmCookingAction(this.wfUhCooking, true);
          audio.playCancel();
        } else {
          this.wfUhCooking = null;
          return;
        }
      }
      if (this.wfUhCooking.stage !== 'done') {
        this.wfUhCooking = stepCookingGame(this.wfUhCooking, dt);
      }
      if (this.wfUhCooking.stage === 'done') {
        const res = this.wfUhCooking;
        this.flags.wfUhMg2Done = true;
        if (res.totalScore > Number(this.flags.wfUhMg2Score ?? 0)) {
          this.flags.wfUhMg2Score = res.totalScore;
        }
        this.flags.wfUhMg2Tier = res.tier;
        if (res.blueSaved) this.flags.wfUhMg2BlueSaved = true;
        this.wfUhCooking = null;
        if (res.tier === 'excellent') audio.playSpare();
        else if (res.tier === 'decent') audio.playConfirm();
        else audio.playCancel();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        this.startEventDialogue(`wf_uh_mg2_result_${res.tier}`);
      }
      return;
    }

    // --- V3.4 Undyne House Minigame 3: Treinamento em Equipe ---
    if (this.wfUhTeam) {
      if (this.consumePress('cancel')) {
        this.wfUhTeam = null;
        return;
      }
      const pressed = this.consumePress('confirm');
      const prevHits = this.wfUhTeam.hitsTaken;
      const prevTargets = this.wfUhTeam.targetsHit;
      this.wfUhTeam = stepTeamTraining(this.wfUhTeam, dx, dy, pressed, dt);
      if (this.wfUhTeam.hitsTaken > prevHits) audio.playHurt();
      else if (this.wfUhTeam.targetsHit > prevTargets) audio.playPuzzleClick();
      if (this.wfUhTeam.stage === 'done') {
        const res = this.wfUhTeam;
        this.flags.wfUhMg3Done = true;
        if (res.score > Number(this.flags.wfUhMg3Score ?? 0)) {
          this.flags.wfUhMg3Score = res.score;
        }
        this.flags.wfUhMg3Tier = res.tier;
        if (res.blueJoined) this.flags.wfUhMg3BlueJoined = true;
        this.wfUhTeam = null;
        if (res.tier === 'success') audio.playSpare();
        else if (res.tier === 'mid') audio.playConfirm();
        else audio.playCancel();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        this.startEventDialogue(`wf_uh_mg3_result_${res.tier}`);
      }
      return;
    }

    // --- V3.4 Playable River Boat Navigation (Travessia do Rio) ---
    if (this.roomId === 'waterfall_river_crossing' && this.wfBoat?.active) {
      if (this.wfRiverPoiCooldown > 0) this.wfRiverPoiCooldown = Math.max(0, this.wfRiverPoiCooldown - dt);
      const stepRes = stepRiverBoat(this.wfBoat, dx, dy, dt);
      this.wfBoat = stepRes.boat;
      this.playerX = this.wfBoat.x - 8;
      this.playerY = this.wfBoat.y - 10;
      if (Math.hypot(dx, dy) > 0.1) {
        this.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      }
      if (stepRes.hitObstacle && stepRes.boat.hitCooldown >= 0.6) {
        audio.playCancel();
      }
      if (stepRes.discoveredPoi && this.wfRiverPoiCooldown <= 0 && !this.flags[stepRes.discoveredPoi.flag]) {
        this.flags[stepRes.discoveredPoi.flag] = true;
        this.flags.wfRiverCrossed = true;
        this.flags.wfRiverVisited = true;
        this.wfRiverPoiCooldown = 1.0;
        if (stepRes.discoveredPoi.id === 'cove') {
          this.flags.wfRiverSecretFound = true;
          this.flags.wfRiverBoatLane = 2;
        }
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.startEventDialogue(`wf_river_poi_${stepRes.discoveredPoi.id}`);
        return;
      }
      if (
        (this.consumePress('cancel') || this.consumePress('confirm')) &&
        stepRes.atPierDock &&
        this.wfBoat.distanceTraveled > 18
      ) {
        this.wfBoat = null;
        this.flags.wfRiverCrossed = true;
        this.flags.wfRiverVisited = true;
        this.playerX = 204;
        this.playerY = 252;
        this.facing = 'down';
        audio.playConfirm();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        return;
      }
      return;
    }

    const speed = 80;
    if (dx !== 0 || dy !== 0) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.facing = dx < 0 ? 'left' : 'right';
      } else {
        this.facing = dy < 0 ? 'up' : 'down';
      }

      const nextX = this.playerX + dx * speed * dt;
      if (!checkCollisionAt(room, this.flags, nextX + 2, this.playerY + 6, 12, 9)) {
        this.playerX = nextX;
      }
      const nextY = this.playerY + dy * speed * dt;
      if (!checkCollisionAt(room, this.flags, this.playerX + 2, nextY + 6, 12, 9)) {
        this.playerY = nextY;
      }

      this.walkPhase += dt;

      // Pushable crate interaction in Transport Crates & Security Gauntlet
      if (this.hlCrates.length > 0 && this.hlCratePushCooldown <= 0) {
        const pTileX = Math.floor((this.playerX + 8 + (dx > 0 ? 9 : dx < 0 ? -9 : 0)) / 16);
        const pTileY = Math.floor((this.playerY + 10 + (dy > 0 ? 8 : dy < 0 ? -8 : 0)) / 16);
        const crate = this.hlCrates.find((c) => c.x === pTileX && c.y === pTileY);
        if (crate) {
          const pushX = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : -1) : 0;
          const pushY = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 1 : -1) : 0;
          const nx = crate.x + pushX;
          const ny = crate.y + pushY;
          const blockedByCrate = this.hlCrates.some((o) => o !== crate && o.x === nx && o.y === ny);
          if (!blockedByCrate && !checkCollisionAt(room, this.flags, nx * 16 + 2, ny * 16 + 2, 12, 12)) {
            crate.x = nx;
            crate.y = ny;
            this.hlCratePushCooldown = 0.22;
            audio.playPuzzleClick();
            if (areCratesOnTargets(this.hlCrates)) {
              if (this.roomId === 'hotland_transport_crates' && !this.flags.hlTransportCratesSolved) {
                this.flags.hlTransportCratesSolved = true;
                this.flags.hlTransportPlate1 = true;
                this.flags.hlTransportPlate2 = true;
                audio.playSpare();
                this.rooms = buildAllRooms(this.flags);
                this.startDialogue([{ text: '* As duas placas travaram no verde! A barreira leste abriu!', voice: 'narrator' }]);
              } else if (this.roomId === 'hotland_security_gauntlet' && !this.flags.hlSecurityCrateDone) {
                this.flags.hlSecurityCrateDone = true;
                if (this.flags.hlSecuritySensorOff) this.flags.hlSecuritySolved = true;
                audio.playSpare();
                this.rooms = buildAllRooms(this.flags);
                this.startDialogue([
                  {
                    text: this.flags.hlSecuritySolved
                      ? '* Caixa na placa e sensor desligado! A passagem até o Salão das Aranhas abriu!'
                      : '* Caixa posicionada! Agora desligue o sensor no terminal norte.',
                    voice: 'narrator',
                  },
                ]);
              }
            }
          }
        }
      }

      // Update Toriel follower if active
      if (room.hasTorielFollower) {
        const targetX =
          this.facing === 'left'
            ? this.playerX + 24
            : this.facing === 'right'
            ? this.playerX - 24
            : this.playerX;
        const targetY =
          this.facing === 'up'
            ? this.playerY + 24
            : this.facing === 'down'
            ? this.playerY - 24
            : this.playerY - 2;
        const tdx = targetX - this.torielX;
        const tdy = targetY - this.torielY;
        const dist = Math.hypot(tdx, tdy);
        if (dist > 6) {
          const stepX = (tdx / dist) * 70 * dt;
          const stepY = (tdy / dist) * 70 * dt;
          const nextTX = this.torielX + stepX;
          const nextTY = this.torielY + stepY;
          if (!checkCollisionAt(room, this.flags, nextTX + 2, this.torielY + 6, 14, 10)) {
            this.torielX = nextTX;
          }
          if (!checkCollisionAt(room, this.flags, this.torielX + 2, nextTY + 6, 14, 10)) {
            this.torielY = nextTY;
          }
          this.torielWalkPhase += dt;
          this.torielFacing =
            Math.abs(tdx) > Math.abs(tdy)
              ? tdx < 0
                ? 'left'
                : 'right'
              : tdy < 0
              ? 'up'
              : 'down';
        } else {
          this.torielWalkPhase = 0;
        }
      }

      // Update Kid Monster follower if active
      if (room.hasKidFollower && this.flags.kidFollowerActive) {
        const kTargetX =
          this.facing === 'left'
            ? this.playerX + 20
            : this.facing === 'right'
            ? this.playerX - 20
            : this.playerX;
        const kTargetY =
          this.facing === 'up'
            ? this.playerY + 20
            : this.facing === 'down'
            ? this.playerY - 20
            : this.playerY;
        const kdx = kTargetX - this.kidX;
        const kdy = kTargetY - this.kidY;
        const kdist = Math.hypot(kdx, kdy);
        if (kdist > 5) {
          const nextKX = this.kidX + (kdx / kdist) * 72 * dt;
          const nextKY = this.kidY + (kdy / kdist) * 72 * dt;
          if (!checkCollisionAt(room, this.flags, nextKX + 2, this.kidY + 6, 12, 9)) {
            this.kidX = nextKX;
          }
          if (!checkCollisionAt(room, this.flags, this.kidX + 2, nextKY + 6, 12, 9)) {
            this.kidY = nextKY;
          }
          this.kidWalkPhase += dt;
        } else {
          this.kidWalkPhase = 0;
        }
      }

      // Conveyor drift in Transport Hub
      if (this.roomId === 'hotland_transport_hub') {
        const tileX = Math.floor((this.playerX + 8) / 16);
        const tileY = Math.floor((this.playerY + 12) / 16);
        if (room.tiles[tileY]?.[tileX] === 32) {
          const pushDir = Number(this.flags.hlTransportConveyorDir ?? 0) === 1 ? -1 : 1;
          const driftX = this.playerX + pushDir * 36 * dt;
          if (!checkCollisionAt(room, this.flags, driftX + 2, this.playerY + 6, 12, 9)) {
            this.playerX = driftX;
          }
        }
      }

      // Fair thermal platform flare hazard in Foundry Platforms
      if (this.roomId === 'hotland_foundry_platforms' && this.hlHazardInvuln <= 0) {
        const tileX = Math.floor((this.playerX + 8) / 16);
        const tileY = Math.floor((this.playerY + 12) / 16);
        if (room.tiles[tileY]?.[tileX] === 32) {
          const offset = tileX >= 14 ? 2.4 : 0;
          if (getThermalPhase(this.totalTime, offset) === 'hot') {
            this.hlHazardInvuln = 0.85;
            this.stats.hp = Math.max(1, this.stats.hp - 2);
            this.playerX = Math.max(32, this.playerX - 18);
            audio.playHurt();
            this.emitSnapshot();
          }
        }
      }

      // Fair security laser gate pulse in Security Gauntlet
      if (this.roomId === 'hotland_security_gauntlet' && !this.flags.hlSecuritySensorOff && this.hlHazardInvuln <= 0) {
        const lanes = [148, 228, 308];
        for (let i = 0; i < lanes.length; i++) {
          if (isSecurityLaserActive(this.totalTime, i) && Math.abs(this.playerX + 8 - lanes[i]) < 7) {
            this.hlHazardInvuln = 0.85;
            this.stats.hp = Math.max(1, this.stats.hp - 2);
            this.playerX = Math.max(32, this.playerX - 14);
            audio.playHurt();
            this.emitSnapshot();
            break;
          }
        }
      }

      if (this.hlBlueShortcutFlashTimer > 0) {
        this.hlBlueShortcutFlashTimer = Math.max(0, this.hlBlueShortcutFlashTimer - dt);
      }

      // Blue physical walk inside `hotland_blue_walk` before the "BUFF!" shortcut to Grillby's
      if (this.hlBlueHotlandWalk && this.hlBlueHotlandWalk.active && this.roomId === 'hotland_blue_walk') {
        const prevX = this.hlBlueHotlandWalk.blueX;
        const prevY = this.hlBlueHotlandWalk.blueY;
        const nextWalk = stepBlueHotlandWalk(this.hlBlueHotlandWalk, this.playerX, this.playerY, dt);
        if (!checkCollisionAt(room, this.flags, nextWalk.blueX + 2, nextWalk.blueY + 6, 12, 9)) {
          this.hlBlueHotlandWalk = nextWalk;
        } else {
          // Try axis-separated fallback if a bench/telescope clips the direct line
          if (!checkCollisionAt(room, this.flags, nextWalk.blueX + 2, prevY + 6, 12, 9)) {
            this.hlBlueHotlandWalk = { ...nextWalk, blueY: prevY };
          } else if (!checkCollisionAt(room, this.flags, prevX + 2, nextWalk.blueY + 6, 12, 9)) {
            this.hlBlueHotlandWalk = { ...nextWalk, blueX: prevX };
          } else {
            this.hlBlueHotlandWalk = { ...nextWalk, blueX: prevX, blueY: prevY, phase: 0 };
          }
        }
        if (this.hlBlueHotlandWalk.arrived) {
          this.hlBlueHotlandWalk = null;
          this.hlBlueShortcutFlashTimer = 0.65;
          audio.playSpare();
          this.startDialogue([
            {
              speaker: 'Blue',
              portrait: 'blue_smirk',
              voice: 'blue',
              text: '* Chegamos no meu canto favorito. Segura aí... BUFF! (Um atalho rápido depois...)',
              onCompleteAction: 'hl_blue_walk_go_grillbys',
            },
          ]);
          return;
        }
      }

      // Blue live 4-direction walking companion during Walk event in existing snowdin_grillbys!
      if (this.flags.hlBlueWalkActive && this.roomId === 'snowdin_grillbys') {
        const btx = this.playerX + (this.facing === 'right' ? -22 : this.facing === 'left' ? 22 : 16);
        const bty = this.playerY + (this.facing === 'down' ? -18 : this.facing === 'up' ? 18 : 0);
        const bdx = btx - this.hlBlueWalkX;
        const bdy = bty - this.hlBlueWalkY;
        const bdist = Math.hypot(bdx, bdy);
        if (bdist > 6) {
          const nextBX = this.hlBlueWalkX + (bdx / bdist) * 68 * dt;
          const nextBY = this.hlBlueWalkY + (bdy / bdist) * 68 * dt;
          let moved = false;
          if (!checkCollisionAt(room, this.flags, nextBX + 2, this.hlBlueWalkY + 6, 12, 9)) {
            this.hlBlueWalkX = nextBX;
            moved = true;
          }
          if (!checkCollisionAt(room, this.flags, this.hlBlueWalkX + 2, nextBY + 6, 12, 9)) {
            this.hlBlueWalkY = nextBY;
            moved = true;
          }
          this.hlBlueWalkPhase = moved ? this.hlBlueWalkPhase + dt * 10 : 0;
          this.hlBlueWalkFacing =
            Math.abs(bdx) > Math.abs(bdy)
              ? bdx < 0 ? 'left' : 'right'
              : bdy < 0 ? 'up' : 'down';
        } else {
          this.hlBlueWalkPhase = 0;
        }
      }

      // Random encounters
      const ruinsQuotaDone = this.flags.sparesCount === 0 && (this.flags.killsRuins ?? 0) >= QUOTA.ruins && !this.flags.torielBossDone && /^ruins/.test(this.roomId);
      const snowQuotaDone = this.flags.sparesCount === 0 && (this.flags.killsSnowdin ?? 0) >= QUOTA.snowdin && !this.flags.zackBossDone && /^snowdin/.test(this.roomId);
      const wfQuotaDone = this.flags.sparesCount === 0 && (this.flags.killsWaterfall ?? 0) >= QUOTA.waterfall && !this.flags.undyneBossDone && /^waterfall/.test(this.roomId);
      const hotQuotaDone = this.flags.sparesCount === 0 && (this.flags.killsHotland ?? 0) >= QUOTA.hotland && !this.flags.hotlandCompleted && /^(hotland|core)/.test(this.roomId);
      if (hotQuotaDone && !(this.flags.seenScenes ?? '').includes('hotquota')) {
        this.flags.seenScenes = `${this.flags.seenScenes ?? ''},hotquota`;
        this.startDialogue([{ text: '* O calor sobe, mas ninguém aparece. A região está deserta.', voice: 'narrator' }]);
      }
      if (snowQuotaDone && !(this.flags.seenScenes ?? '').includes('snowquota')) {
        this.flags.seenScenes = `${this.flags.seenScenes ?? ''},snowquota`;
        this.startDialogue([{ text: '* A floresta está silenciosa. Ninguém mais aparece.', voice: 'narrator' }]);
      }
      if (wfQuotaDone && !(this.flags.seenScenes ?? '').includes('wfquota')) {
        this.flags.seenScenes = `${this.flags.seenScenes ?? ''},wfquota`;
        this.startDialogue([{ text: '* As cavernas estão em silêncio. Nada mais se move por aqui.', voice: 'narrator' }]);
      }
      if (ruinsQuotaDone && !(this.flags.seenScenes ?? '').includes('quota')) {
        this.flags.seenScenes = `${this.flags.seenScenes ?? ''},quota`;
        this.startDialogue([{ text: '* Não há mais ninguém por aqui. Só o eco dos seus passos.', voice: 'narrator' }]);
      }
      if (!ruinsQuotaDone && !snowQuotaDone && !wfQuotaDone && !hotQuotaDone && room.encounterPool && room.encounterPool.length > 0 && room.encounterRate) {
        this.encounterSteps += dt * 60;
        if (this.encounterSteps > 140 && Math.random() < room.encounterRate) {
          this.encounterSteps = 0;
          const rawPool = room.encounterPool;
          const pool = shouldFilterShyrenFromRandomPool(this.flags)
            ? rawPool.filter((id) => id !== 'shyren')
            : rawPool;
          if (pool.length === 0) return;
          const chosen = pool[Math.floor(Math.random() * pool.length)] as EnemyId;
          this.triggerEncounterWithFlash(chosen);
          return;
        }
      }
    } else {
      this.walkPhase = 0;
      this.torielWalkPhase = 0;
      this.kidWalkPhase = 0;
    }

    // --- V3.4 Undyne 5-Segment Chase Dynamic Hazards (spears + unstable platforms) ---
    if (this.wfChaseInvuln > 0) this.wfChaseInvuln = Math.max(0, this.wfChaseInvuln - dt);
    const chaseActive =
      !this.flags.wfChaseRavineDone &&
      (this.roomId === 'waterfall_chase_crystals' ||
        this.roomId === 'waterfall_chase_platforms' ||
        this.roomId === 'waterfall_chase_bridge' ||
        this.roomId === 'waterfall_chase_ravine');
    if (chaseActive) {
      const genoChase = routeTone(this.flags) === 'genocide';
      const ptx = Math.max(0, Math.min(room.width - 1, Math.floor((this.playerX + 8) / 16)));
      const pty = Math.max(0, Math.min(room.height - 1, Math.floor((this.playerY + 10) / 16)));
      const inReeds = room.tiles[pty]?.[ptx] === 26;
      const zones = CHASE_SPEAR_ZONES[this.roomId] ?? [];
      if (!inReeds && this.wfChaseInvuln <= 0) {
        const cxP = this.playerX + 8;
        const cyP = this.playerY + 10;
        for (const z of zones) {
          if (
            getSpearZonePhase(z, this.totalTime, genoChase) === 'strike' &&
            cxP >= z.x && cxP <= z.x + z.w && cyP >= z.y && cyP <= z.y + z.h
          ) {
            this.wfChaseInvuln = 1.0;
            this.stats.hp = Math.max(1, this.stats.hp - (genoChase ? 6 : 3));
            this.playerX = Math.max(24, this.playerX - 18);
            audio.playHurt();
            this.emitSnapshot();
            break;
          }
        }
      }
      if (this.roomId === 'waterfall_chase_platforms' && this.wfChaseInvuln <= 0) {
        const cxP = this.playerX + 8;
        const cyP = this.playerY + 10;
        for (const plat of CHASE_UNSTABLE_PLATFORMS) {
          if (
            getPlatformState(plat, this.totalTime, genoChase) === 'gone' &&
            cxP >= plat.x && cxP <= plat.x + plat.w && cyP >= plat.y && cyP <= plat.y + plat.h
          ) {
            this.wfChaseInvuln = 1.0;
            this.stats.hp = Math.max(1, this.stats.hp - 2);
            this.playerX = 48;
            this.playerY = 112;
            audio.playHurt();
            this.startDialogue([{ text: '* A tábua cedeu sob suas botas! Você recua para a margem firme!', voice: 'narrator' }]);
            return;
          }
        }
      }
    }

    // --- V3.4 Secret Chamber Hidden Behind Waterfall Curtain (waterfall_entry) ---
    if (this.roomId === 'waterfall_entry') {
      const cxE = this.playerX + 8;
      const cyE = this.playerY + 10;
      const inSeam = cxE >= 42 && cxE <= 90 && cyE >= 24 && cyE <= 70;
      if (inSeam && dy < -0.2) {
        this.wfCascadePushTimer += dt;
        if (!this.flags.wfSecretChamberFound && this.wfCascadePushTimer >= 0.22) {
          this.flags.wfSecretChamberFound = true;
          audio.playSpare();
          this.emitSnapshot();
        }
        if (this.flags.wfSecretChamberFound && this.wfCascadePushTimer >= 0.36) {
          this.wfCascadePushTimer = 0;
          this.transitionToRoom('waterfall_secret_chamber', 120, 112, 'up');
          return;
        }
      } else if (this.flags.wfSecretChamberFound && cxE >= 48 && cxE <= 84 && cyE <= 52 && dy < 0) {
        this.wfCascadePushTimer = 0;
        this.transitionToRoom('waterfall_secret_chamber', 120, 112, 'up');
        return;
      } else {
        this.wfCascadePushTimer = Math.max(0, this.wfCascadePushTimer - dt * 2);
      }
    } else {
      this.wfCascadePushTimer = 0;
    }

    // Check doors
    const px = this.playerX + 8;
    const py = this.playerY + 10;
    for (const door of room.doors) {
      if (px >= door.x && px <= door.x + door.w && py >= door.y && py <= door.y + door.h) {
        if (door.requiredFlag && !this.flags[door.requiredFlag]) {
          // Nudge player slightly back inside room
          if (this.facing === 'up') this.playerY += 8;
          else if (this.facing === 'down') this.playerY -= 8;
          else if (this.facing === 'left') this.playerX += 8;
          else if (this.facing === 'right') this.playerX -= 8;
          const progressSuffix = this.getDoorProgressSuffix(String(door.requiredFlag));
          this.startDialogue([
            {
              text: `* ${door.lockedMessage ?? 'Caminho bloqueado.'}${progressSuffix}`,
              voice: 'narrator',
            },
          ]);
          return;
        }
        if (
          this.roomId === 'ruins_tree_courtyard' &&
          door.targetRoom === 'toriel_home_foyer' &&
          !canEnterTorielHouseDirectly(this.flags)
        ) {
          this.playerY += 8;
          this.startEventDialogue('inspect_courtyard_chain');
          return;
        }
        this.transitionToRoom(door.targetRoom, door.spawnX, door.spawnY, door.spawnFacing);
        return;
      }
    }

    // Check trigger zones
    for (const trig of room.triggers) {
      if (trig.onceFlag && this.flags[trig.onceFlag]) continue;
      if (px >= trig.x && px <= trig.x + trig.w && py >= trig.y && py <= trig.y + trig.h) {
        if (trig.onceFlag) {
          this.flags[trig.onceFlag] = true;
        }
        this.startEventDialogue(trig.eventId);
        return;
      }
    }

    // Interaction check (dropped floor items + objects + active followers)
    if (this.consumePress('confirm')) {
      if (this.tryPickupDroppedItem()) {
        return;
      }
      const target = this.getNearbyInteractTarget(room);
      if (target) {
        audio.playConfirm();
        this.startEventDialogue(target.onInteractId);
        return;
      }
    }
  }

  private parseDroppedItems(): Array<{ id: string; roomId: string; x: number; y: number; itemId: string }> {
    try {
      const parsed = JSON.parse(this.flags.droppedItemsJson || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private getDroppedItemsInRoom(roomId: string): Array<{ id: string; roomId: string; x: number; y: number; itemId: string }> {
    return this.parseDroppedItems().filter((d) => d.roomId === roomId);
  }

  private findNearbyDroppedItem(): { id: string; roomId: string; x: number; y: number; itemId: string } | null {
    const items = this.getDroppedItemsInRoom(this.roomId);
    const px = this.playerX + 8;
    const py = this.playerY + 10;
    for (const item of items) {
      if (Math.hypot(item.x + 6 - px, item.y + 6 - py) <= 18) {
        return item;
      }
    }
    return null;
  }

  private tryPickupDroppedItem(): boolean {
    const nearby = this.findNearbyDroppedItem();
    if (!nearby) return false;
    const itemName = ITEMS[nearby.itemId]?.name ?? nearby.itemId;
    if (this.inventory.length >= 8) {
      audio.playCancel();
      this.startDialogue([
        {
          text: `* Há ${itemName} no chão aqui, mas sua mochila está cheia.`,
          voice: 'narrator',
        },
      ]);
      return true;
    }
    this.inventory.push(nearby.itemId);
    const next = this.parseDroppedItems().filter((d) => d.id !== nearby.id);
    this.flags.droppedItemsJson = JSON.stringify(next);
    audio.playSave();
    this.startDialogue([
      {
        text: `* Você pegou ${itemName} de volta do chão.`,
        voice: 'narrator',
      },
    ]);
    this.emitSnapshot();
    return true;
  }

  public triggerCharaComment(): void {
    if (this.mode !== 'overworld') return;
    const route = routeTone(this.flags);
    const room = this.rooms[this.roomId];
    const roomLabel = room?.name ?? 'este lugar';
    const picked = getCharaComment(
      this.roomId,
      roomLabel,
      route,
      this.flags,
      this.stats,
      this.inventory.length,
      this.charaCommentCount
    );
    this.charaCommentCount += 1;
    audio.playConfirm();
    this.startDialogue([
      {
        text: picked.text,
        speaker: 'Chara',
        portrait: picked.portrait,
        voice: 'chara',
      },
    ]);
  }

  private getNearbyInteractTarget(
    room: RoomDef
  ): { x: number; y: number; w: number; h: number; onInteractId: string } | null {
    const probe = this.getInteractionProbe();
    const feet = { x: this.playerX + 2, y: this.playerY + 4, w: 12, h: 12 };
    for (const obj of room.objects) {
      if (!isObjectVisible(obj, this.flags)) continue;
      const hitProbe =
        probe.x < obj.x + obj.w &&
        probe.x + probe.w > obj.x &&
        probe.y < obj.y + obj.h &&
        probe.y + probe.h > obj.y;
      const hitFeet =
        !obj.solid &&
        feet.x < obj.x + obj.w &&
        feet.x + feet.w > obj.x &&
        feet.y < obj.y + obj.h &&
        feet.y + feet.h > obj.y;
      if (hitProbe || hitFeet) {
        return { x: obj.x, y: obj.y, w: obj.w, h: obj.h, onInteractId: obj.onInteractId };
      }
    }
    if (room.hasTorielFollower) {
      if (
        probe.x < this.torielX + 18 &&
        probe.x + probe.w > this.torielX &&
        probe.y < this.torielY + 20 &&
        probe.y + probe.h > this.torielY
      ) {
        const talkId =
          this.roomId === 'ruins_switches'
            ? 'talk_toriel_switches'
            : this.roomId === 'ruins_dummy'
            ? 'talk_toriel_dummy'
            : 'talk_toriel_entrance';
        return { x: this.torielX, y: this.torielY, w: 18, h: 20, onInteractId: talkId };
      }
    }
    if (room.hasKidFollower && this.flags.kidFollowerActive) {
      if (
        probe.x < this.kidX + 16 &&
        probe.x + probe.w > this.kidX &&
        probe.y < this.kidY + 18 &&
        probe.y + probe.h > this.kidY
      ) {
        return { x: this.kidX, y: this.kidY, w: 16, h: 18, onInteractId: 'kid_follower_chat' };
      }
    }
    return null;
  }

  private getInteractionProbe(): { x: number; y: number; w: number; h: number } {
    const cx = this.playerX + 2;
    const cy = this.playerY + 4;
    switch (this.facing) {
      case 'up':
        return { x: cx, y: cy - 12, w: 12, h: 14 };
      case 'down':
        return { x: cx, y: cy + 10, w: 12, h: 14 };
      case 'left':
        return { x: cx - 12, y: cy, w: 14, h: 12 };
      case 'right':
        return { x: cx + 10, y: cy, w: 14, h: 12 };
    }
  }

  private transitionToRoom(
    targetRoom: RoomId,
    spawnX: number,
    spawnY: number,
    spawnFacing: Direction
  ): void {
    this.fadeDir = 'out';
    this.pendingTransition = () => {
      if (targetRoom === 'gaster_limbo') {
        this.flags.gasterReturnRoom = this.roomId;
      }
      this.rooms = buildAllRooms(this.flags);
      this.roomId = targetRoom;
      this.wfBoat = null;
      this.wfSnailRace = null;
      this.wfUhPrecision = null;
      this.wfUhCooking = null;
      this.wfUhTeam = null;
      this.wfCascadePushTimer = 0;
      this.wfChaseInvuln = 0;
      this.hlArtCanvas = null;
      this.hlDateTea = null;
      this.hlDatePasta = null;
      this.hlDateMettaton = null;
      if (targetRoom !== 'hotland_blue_walk') {
        this.hlBlueHotlandWalk = null;
        if (this.flags.hlBlueWalkActive && targetRoom !== 'snowdin_grillbys' && !this.flags.hlBlueWalkDone) {
          this.flags.hlBlueWalkActive = false;
        }
      }
      if (targetRoom === 'hotland_foundry_platforms') this.flags.hlFoundryPlatformsVisited = true;
      if (targetRoom === 'hotland_transport_hub') this.flags.hlTransportHubVisited = true;
      if (targetRoom === 'hotland_market_district') this.flags.hlMarketVisited = true;
      if (targetRoom === 'hotland_research_wing') this.flags.hlResearchVisited = true;
      if (targetRoom === 'hotland_art_club') this.flags.hlArtClubVisited = true;
      if (targetRoom === 'core_archive_room') this.flags.coreArchiveVisited = true;
      if (targetRoom === 'snowdin_grillbys' && this.flags.hlBlueWalkActive) {
        this.hlBlueShortcutFlashTimer = 0.45;
        this.hlBlueWalkX = spawnX + 18;
        this.hlBlueWalkY = spawnY;
        this.hlBlueWalkFacing = 'up';
        this.hlBlueWalkPhase = 0;
      }
      if (targetRoom === 'ruins_overlook') {
        this.flags.ruinsOverlookSeen = true;
      }
      if (targetRoom === 'vila_fds') {
        this.flags.vilaFdsVisited = true;
      }
      if (targetRoom === 'ruins_flowey' && !this.flags.torielMet) {
        this.floweyPostBattleHidden = false;
      }
      this.playerX = spawnX;
      this.playerY = spawnY;
      this.facing = spawnFacing;
      const destRoom = this.rooms[targetRoom];
      let tx = spawnX;
      let ty = spawnY;
      if (spawnFacing === 'up') ty = spawnY + 24;
      else if (spawnFacing === 'down') ty = spawnY - 24;
      else if (spawnFacing === 'left') tx = spawnX + 24;
      else if (spawnFacing === 'right') tx = spawnX - 24;
      if (destRoom) {
        const maxX = destRoom.width * 16 - 36;
        const maxY = destRoom.height * 16 - 38;
        if (ty > maxY || ty < 18) {
          ty = Math.max(18, Math.min(maxY, spawnY));
          tx = spawnX + 22 <= maxX ? spawnX + 22 : spawnX - 22;
        }
        tx = Math.max(18, Math.min(maxX, tx));
        ty = Math.max(18, Math.min(maxY, ty));
      }
      this.torielX = tx;
      this.torielY = ty;
      this.torielFacing = spawnFacing;
      this.torielWalkPhase = 0;
      this.kidX = tx;
      this.kidY = ty;
      this.kidWalkPhase = 0;
      this.encounterSteps = 0;
      this.updateRoomMusic();
      this.emitSnapshot();
    };
  }

  private updateRoomMusic(): void {
    const room = this.rooms[this.roomId];
    if (!room) return;
    if (this.mode === 'cutscene' && this.cutscene) {
      audio.clearSceneTrack('dialogue');
      audio.clearSceneTrack('battle');
      audio.clearSceneTrack('direct');
      if (this.cutscene.kind === 'asriel_hug' || this.cutscene.kind === 'asriel_reunion_barrier') {
        audio.pushSceneTrack('his_theme', 'cutscene');
      } else if (this.cutscene.kind === 'surface_sunset') {
        audio.pushSceneTrack('surface_sunset', 'cutscene');
      } else if (this.cutscene.kind === 'credits') {
        audio.pushSceneTrack('credits', 'cutscene');
      } else if (this.cutscene.kind === 'genocide_chara') {
        audio.pushSceneTrack('chara_void', 'cutscene');
      } else {
        audio.pushSceneTrack('tense', 'cutscene', { layer: 'cutscene' });
      }
      return;
    }
    if (this.mode === 'battle') {
      audio.clearSceneTrack('dialogue');
      audio.clearSceneTrack('cutscene');
      audio.clearSceneTrack('direct');
      const track = resolveBattleMusic({
        enemyId: this.battle?.enemyId,
        showKind: this.battle?.showKind,
        undying: this.battle?.undying,
        asrielPhase: this.battle?.asrielPhase,
      });
      audio.pushSceneTrack(track, 'battle');
      return;
    }
    audio.clearSceneTrack('battle');
    audio.clearSceneTrack('cutscene');
    audio.clearSceneTrack('direct');
    audio.setAmbient(resolveRoomAmbientMusic(this.roomId, room.music, this.flags));
    if (this.roomId === 'snowdin_library') this.flags.snowdinLibraryVisited = true;
    if (this.roomId === 'snowdin_frozen_river') this.flags.snowdinRiverVisited = true;
    if (this.roomId === 'snowdin_secret_glade') this.flags.snowdinGladeVisited = true;
    if (
      (this.roomId === 'snowdin_zack_atelier' || this.roomId === 'snowdin_zack_outpost') &&
      isSnowdinGenocide(this.flags)
    ) {
      applyGenocideBypassForNewSnowdinRooms(this.flags);
      this.rooms = buildAllRooms(this.flags);
    }
  }

  // Dialogue system
  private startEventDialogue(eventId: string): void {
    if (eventId.startsWith('nh_story_')) {
      const enc = getNewHomeStoryEncounter(eventId);
      if (enc && isTruePacifistEnding(this.flags) && !this.flags.postGameUnlocked) {
        if (((this.flags.nhStoryMask ?? 0) & enc.bit) === 0) {
          this.storyEncounter = { def: enc, beatIdx: 0 };
          audio.playConfirm();
        }
      }
      return;
    }
    if (eventId === 'true_pacifist_toriel_interrupt' && isTruePacifistEnding(this.flags)) {
      this.battle = null;
      this.startCutscene('toriel_intervention', 'true_pacifist');
      return;
    }
    const directSnowdinV32 = new Set([
      'zp_wind_turn_a',
      'zp_wind_turn_b',
      'zp_wind_turn_c',
      'zp_wind_turn_d',
      'zp_wind_submit',
      'zp_dial_turn_1',
      'zp_dial_turn_2',
      'zp_dial_turn_3',
      'zp_dial_submit',
      'zp_ice_step_1',
      'zp_ice_step_2',
      'zp_ice_step_3',
      'zp_ice_step_4',
      'zp_ice_step_5',
      'zp_ice_step_6',
      'zp_ice_reset',
      'zp_bell_cyan',
      'zp_bell_gold',
      'zp_bell_red',
      'zp_bell_green',
      'zp_crate_blue',
      'zp_crate_orange',
      'zp_crate_white',
      'zp_scale_submit',
    ]);
    if (directSnowdinV32.has(eventId)) {
      this.executeAction(eventId);
      return;
    }
    const directHotlandV35 = new Set([
      'hl_foundry_valve_0',
      'hl_foundry_valve_1',
      'hl_foundry_valve_2',
      'hl_foundry_valve_3',
      'hl_foundry_plat_bonus',
      'hl_save_foundry',
      'hl_foundry_divert',
      'hl_foundry_machine_a',
      'hl_foundry_machine_b',
      'hl_transport_flip_dir',
      'hl_transport_crates_reset',
      'hl_transport_elev_0',
      'hl_transport_elev_1',
      'hl_transport_elev_2',
      'hl_art_easel_open',
      'hl_art_snack',
      'hl_art_pick_harmony',
      'hl_art_pick_bold',
      'hl_art_pick_abstract',
      'hl_save_market',
      'hl_cookie_buy_menu',
      'hl_cookie_topics_menu',
      'hl_cookie_topics_menu_2',
      'hl_cookie_buy_choc',
      'hl_cookie_buy_cinnamon',
      'hl_cookie_buy_star',
      'hl_cookie_decline',
      'hl_cookie_topic_0',
      'hl_cookie_topic_1',
      'hl_cookie_topic_2',
      'hl_cookie_topic_3',
      'hl_cookie_topic_4',
      'hl_cookie_topic_5',
      'hl_cookie_topic_6',
      'hl_blue_walk_accept',
      'hl_blue_walk_go_grillbys',
      'hl_blue_walk_decline',
      'hl_date_launch_selected_mg',
      'hl_research_unlock',
      'hl_research_cache',
      'hl_energy_node_0',
      'hl_energy_node_1',
      'hl_energy_node_2',
      'hl_energy_node_3',
      'hl_energy_reset',
      'hl_musical_start',
      'hl_security_sensor',
      'hl_security_reset',
      'hl_core_cooling_0',
      'hl_core_cooling_1',
      'hl_core_cooling_2',
      'hl_core_cooling_tea',
      'hl_date_start_tea',
      'hl_date_start_pasta',
      'hl_date_start_mettaton',
    ]);
    if (directHotlandV35.has(eventId)) {
      this.executeAction(eventId);
      return;
    }
    if (eventId === 'hl_blue_cookie_talk' || eventId === 'hl_blue_cookie_stand') {
      this.flags.hlCookieVisits = Number(this.flags.hlCookieVisits ?? 0) + 1;
    }
    if (eventId === 'hl_art_mina') this.flags.hlArtTalkMask = Number(this.flags.hlArtTalkMask ?? 0) | 1;
    if (eventId === 'hl_art_teo') this.flags.hlArtTalkMask = Number(this.flags.hlArtTalkMask ?? 0) | 2;
    if (eventId === 'hl_art_luma') this.flags.hlArtTalkMask = Number(this.flags.hlArtTalkMask ?? 0) | 4;
    if (eventId === 'hl_research_log_1') this.flags.hlResearchLogsMask = Number(this.flags.hlResearchLogsMask ?? 0) | 1;
    if (eventId === 'hl_research_log_2') this.flags.hlResearchLogsMask = Number(this.flags.hlResearchLogsMask ?? 0) | 2;
    if (eventId === 'hl_research_log_3') this.flags.hlResearchLogsMask = Number(this.flags.hlResearchLogsMask ?? 0) | 4;
    if (eventId === 'hl_core_archive_1') this.flags.coreArchiveMask = Number(this.flags.coreArchiveMask ?? 0) | 1;
    if (eventId === 'hl_core_archive_2') this.flags.coreArchiveMask = Number(this.flags.coreArchiveMask ?? 0) | 2;
    if (eventId === 'hl_core_archive_3') this.flags.coreArchiveMask = Number(this.flags.coreArchiveMask ?? 0) | 4;
    if (eventId === 'hl_guard_helper') this.flags.hlResortExtrasMask = Number(this.flags.hlResortExtrasMask ?? 0) | 1;
    if (eventId === 'hl_resort_bellhop') this.flags.hlResortExtrasMask = Number(this.flags.hlResortExtrasMask ?? 0) | 2;
    if (eventId === 'hl_spider_baker') this.flags.hlMuffetExtrasMask = Number(this.flags.hlMuffetExtrasMask ?? 0) | 1;
    if (
      this.flags.hlBlueWalkActive &&
      this.roomId === 'snowdin_grillbys' &&
      (eventId === 'grillbys_musician_patron' || eventId === 'grillbys_pair_a' || eventId === 'grillbys_pair_b')
    ) {
      const bit = eventId === 'grillbys_musician_patron' ? 1 : eventId === 'grillbys_pair_a' ? 2 : 4;
      this.flags.hlBlueGrillbysGreetMask = Number(this.flags.hlBlueGrillbysGreetMask ?? 0) | bit;
      this.hlBlueGreetCount++;
    }
    if (this.flags.hlBlueWalkActive && this.roomId === 'snowdin_grillbys' && eventId === 'talk_blue_grillbys') {
      this.flags.hlBlueWalkActive = false;
      this.flags.hlBlueWalkDone = true;
      this.flags.hlBlueTorielStoryDone = true;
      this.flags.hlBlueTorielVariant = getBlueTorielStoryVariant(this.flags);
      this.startEventDialogue('hl_blue_toriel_story');
      return;
    }
    this.activeDialogueEventId = eventId;
    const seenKey = `seen_${eventId}`;
    const seenBefore = Number(this.flags[seenKey] ?? 0);
    const lines = getEventDialogue(eventId, this.flags);
    this.flags[seenKey] = seenBefore + 1;
    if (eventId === 'blue_first_encounter' && seenBefore === 0) {
      this.surpriseOverlayKind = 'blue';
      this.surpriseOverlayTimer = 1.05;
    } else if (eventId === 'brothers_bridge_cutscene' && seenBefore === 0) {
      this.surpriseOverlayKind = 'brothers_bridge';
      this.surpriseOverlayTimer = 1.25;
    } else if (eventId === 'undyne_tall_grass_ambush' && seenBefore === 0 && !this.flags.undyneAmbushDone) {
      this.surpriseOverlayKind = 'undyne';
      this.surpriseOverlayTimer = 1.15;
      audio.playHurt();
    } else if (eventId === 'kid_cliff_event' && seenBefore === 0 && !this.flags.kidCliffEventDone) {
      this.surpriseOverlayKind = 'kid_fall';
      this.surpriseOverlayTimer = 1.45;
      audio.playHurt();
    }
    const eventMusic = resolveEventMusic(eventId, this.flags);
    if (eventMusic) {
      audio.pushSceneTrack(eventMusic, 'dialogue');
    }
    if (eventId.startsWith('talk_surface_') && this.flags.barrierBroken && isTruePacifistEnding(this.flags)) {
      const bitMap: Record<string, number> = {
        talk_surface_human_traveler: 1,
        talk_surface_human_cautious: 2,
        talk_surface_human_kid: 4,
        talk_surface_mk_friends: 8,
        talk_surface_human_worker: 16,
        talk_surface_rg_human: 32,
        talk_surface_human_family: 64,
        talk_surface_human_curious: 128,
      };
      const bit = bitMap[eventId] ?? 0;
      if (bit) {
        this.flags.surfaceHumanTalksMask = (this.flags.surfaceHumanTalksMask ?? 0) | bit;
      }
      this.memory.setOptionalAction('surface_human_chats', 'completed');
      this.memory.recordEvent({
        id: eventId,
        label: `Conversou na superfície: ${eventId}`,
        status: 'completed',
        roomId: 'surface_overlook',
        participants: ['frisk'],
        outcome: 'talked',
      });
    }
    this.startDialogue(lines);
  }

  private startDialogue(lines: DialogueLine[]): void {
    if (!lines.length) return;
    this.dialogueQueue = lines;
    this.dialogueIdx = 0;
    this.dialogueCharCount = 0;
    this.choiceIdx = 0;
    this.mode = 'dialogue';
    this.emitSnapshot();
  }

  private updateDialogue(dt: number): void {
    const line = this.dialogueQueue[this.dialogueIdx];
    if (!line) {
      audio.clearSceneTrack('dialogue');
      this.mode = 'overworld';
      this.emitSnapshot();
      return;
    }

    if (this.dialogueCharCount < line.text.length) {
      this.dialogueCharCount = Math.min(line.text.length, this.dialogueCharCount + dt * 42);
      this.voiceTick += dt;
      if (this.voiceTick > 0.055) {
        this.voiceTick = 0;
        audio.playVoiceBlip(line.voice ?? 'narrator');
      }
      if (this.consumePress('cancel')) {
        this.dialogueCharCount = line.text.length;
        return;
      }
    }

    const fullyTyped = this.dialogueCharCount >= line.text.length;
    if (fullyTyped && line.choices && line.choices.length > 0) {
      if (this.consumePress('up') || this.consumePress('left')) {
        this.choiceIdx = navigateLinearIndex(this.choiceIdx, line.choices.length, -1);
        audio.playMoveCursor();
      }
      if (this.consumePress('down') || this.consumePress('right')) {
        this.choiceIdx = navigateLinearIndex(this.choiceIdx, line.choices.length, 1);
        audio.playMoveCursor();
      }
      if (this.consumePress('cancel')) {
        const cancelChoiceIndex = line.choices.findIndex((c) =>
          /sair|deixar|ainda não|não/i.test(c.label)
        );
        if (cancelChoiceIndex >= 0) {
          this.choiceIdx = cancelChoiceIndex;
          audio.playCancel();
        }
      }
    } else if (fullyTyped && this.consumePress('cancel')) {
      if (line.onCompleteAction) {
        this.executeAction(line.onCompleteAction);
        if (this.mode !== 'dialogue') return;
      }
      this.advanceDialogue();
      return;
    }

    if (this.consumePress('confirm')) {
      if (!fullyTyped) {
        this.dialogueCharCount = line.text.length;
        return;
      }

      if (line.choices && line.choices.length > 0) {
        const chosen = line.choices[this.choiceIdx];
        audio.playConfirm();
        if (chosen.reply && chosen.reply.length > 0) {
          this.dialogueQueue = chosen.reply;
          this.dialogueIdx = 0;
          this.dialogueCharCount = 0;
          this.choiceIdx = 0;
          return;
        }
        if (chosen.triggerAction) {
          if (chosen.triggerAction === 'neutral_flowey_ambush') {
            const isSpare = /poupar/i.test(chosen.label);
            const asgoreChoice: 'spare' | 'kill' = isSpare ? 'spare' : 'kill';
            this.flags.asgorePlayerChoice = asgoreChoice;
            this.memory.recordChoice({
              id: 'asgore_player_choice',
              option: asgoreChoice,
              eventId: 'post_asgore_neutral_choice',
              consequences: [`asgore_player_choice:${asgoreChoice}`],
            });
          }
          this.executeAction(chosen.triggerAction);
          return;
        }
        this.advanceDialogue();
        return;
      }

      if (line.onCompleteAction) {
        this.executeAction(line.onCompleteAction);
        if (this.mode !== 'dialogue') return;
      }
      this.advanceDialogue();
    }
  }

  private advanceDialogue(): void {
    this.dialogueIdx++;
    this.dialogueCharCount = 0;
    this.choiceIdx = 0;
    if (this.dialogueIdx >= this.dialogueQueue.length) {
      this.dialogueQueue = [];
      this.activeDialogueEventId = '';
      if (this.mode === 'dialogue') {
        audio.clearSceneTrack('dialogue');
        this.mode = 'overworld';
        this.emitSnapshot();
      }
    }
  }

  private syncCoreFlags(): void {
    const west = Boolean(this.flags.coreWestNode || this.flags['coreWestSwitch']);
    const east = Boolean(this.flags.coreEastNode || this.flags['coreEastSwitch']);
    if (west) {
      this.flags.coreWestNode = true;
      this.flags['coreWestSwitch'] = true;
    }
    if (east) {
      this.flags.coreEastNode = true;
      this.flags['coreEastSwitch'] = true;
    }
    if ((west && east) || this.flags.corePuzzleSolved) {
      this.flags['coreBranchesSolved'] = true;
    }
  }

  private getDoorProgressSuffix(flag: string): string {
    if (flag === 'coreBranchesSolved') {
      const active = (this.flags.coreWestNode || this.flags['coreWestSwitch'] ? 1 : 0) + (this.flags.coreEastNode || this.flags['coreEastSwitch'] ? 1 : 0);
      return ` (Nós ativos: ${active}/2)`;
    }
    if (flag === 'coreConduitsSolved') {
      const active = (this.flags.coreConduit1 ? 1 : 0) + (this.flags.coreConduit2 ? 1 : 0) + (this.flags.coreConduit3 ? 1 : 0);
      return ` (Relés ativos: ${active}/3)`;
    }
    if (flag === 'corePuzzleSolved') {
      const active = (this.flags.coreWestNode || this.flags['coreWestSwitch'] ? 1 : 0) + (this.flags.coreEastNode || this.flags['coreEastSwitch'] ? 1 : 0);
      return ` (Alas liberadas: ${active}/2)`;
    }
    if (flag === 'labDiagSolved') {
      const active = (this.flags.labDiag1 ? 1 : 0) + (this.flags.labDiag2 ? 1 : 0) + (this.flags.labDiag3 ? 1 : 0);
      return ` (Diagnósticos: ${active}/3)`;
    }
    if (flag === 'ventPuzzleSolved') {
      const active = (this.flags.ventSwitch1 ? 1 : 0) + (this.flags.ventSwitch2 ? 1 : 0);
      return ` (Interruptores: ${active}/2)`;
    }
    return '';
  }

  private executeAction(action: string): void {
    switch (action) {
      case 'mark_intro_seen':
        this.flags.introSeen = true;
        break;
      case 'mark_start_flowers_examined':
        this.flags['startFlowersExamined'] = true;
        break;
      case 'start_flowey_tutorial_battle':
        this.flags.floweyMet = true;
        this.floweyPostBattleHidden = false;
        this.startBattle('flowey_tutorial', 'flowey_after_tutorial_rescue');
        break;
      case 'reveal_toriel_rescue':
        this.floweyPostBattleHidden = true;
        this.torielFireballTimer = 1.05;
        audio.playAttackSlash();
        break;
      case 'complete_toriel_rescue':
        this.flags.torielMet = true;
        this.flags.torielWalkActive = true;
        this.stats.hp = this.stats.maxHp;
        this.rooms = buildAllRooms(this.flags);
        this.updateRoomMusic();
        break;
      case 'save_game':
        this.stats.hp = Math.max(this.stats.hp, this.stats.maxHp);
        this.saveNow();
        audio.playSave();
        this.emitSnapshot();
        break;
      case 'activate_switch_1':
        this.flags.switch1Pressed = true;
        audio.playPuzzleClick();
        if (this.flags.switch1Pressed && this.flags.switch2Pressed && !this.flags.switchesSolved) {
          this.flags.switchesSolved = true;
          this.dialogueQueue.push({
            text: '* Os espinhos recuaram completamente! O caminho para o leste está livre.',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_switch_2':
        this.flags.switch2Pressed = true;
        audio.playPuzzleClick();
        if (this.flags.switch1Pressed && this.flags.switch2Pressed && !this.flags.switchesSolved) {
          this.flags.switchesSolved = true;
          this.dialogueQueue.push({
            text: '* Os espinhos recuaram completamente! O caminho para o leste está livre.',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'start_dummy_battle':
        this.startBattle('dummy', 'dummy_complete');
        break;
      case 'take_monster_candy':
        if (this.inventory.length >= 8) {
          this.startDialogue([{ text: '* Seu inventário está cheio demais.', voice: 'narrator' }]);
          return;
        }
        this.inventory.push('monster_candy');
        this.flags.candyTaken += 1;
        audio.playHeal();
        this.startDialogue([{ text: '* Você pegou um Doce de Monstro.', voice: 'narrator' }]);
        break;
      case 'start_scripted_froggit':
        this.flags.froggitHallDone = true;
        this.startBattle('froggit');
        break;
      case 'give_toriel_phone':
        this.flags.torielPhoneReceived = true;
        this.flags.torielWalkActive = false;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'buy_spider_donut':
        this.purchaseShopItem('spider_donut', 7);
        this.flags.spiderBought = true;
        this.flags.spiderPurchaseCount = (this.flags.spiderPurchaseCount ?? 0) + 1;
        break;
      case 'buy_spider_cider':
        this.purchaseShopItem('spider_cider', 18);
        this.flags.spiderBought = true;
        this.flags.spiderPurchaseCount = (this.flags.spiderPurchaseCount ?? 0) + 1;
        break;
      case 'collect_faded_ribbon':
        this.flags.ribbonTaken = true;
        this.inventory.push('faded_ribbon');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'collect_toy_knife':
        this.flags.knifeTaken = true;
        this.inventory.push('toy_knife');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'push_rock_aside':
        this.flags.rockPushed = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([{ text: '* Você empurrou a pedra para o lado com firmeza.', voice: 'narrator' }]);
        break;
      case 'start_napstablook_battle':
        if (this.flags.sparesCount === 0 && (this.flags.killsRuins ?? 0) >= QUOTA.ruins) { // cota das Ruínas completa: ele já sumiu
          this.startDialogue([{ text: '* O fantasma que estava aqui desapareceu. Só sobrou silêncio.', voice: 'narrator' }]);
          break;
        }
        this.startBattle('napstablook', 'napstablook_complete');
        break;
      case 'step_leaf_north': {
        const cur = Number(this.flags.ruinsLeafStep ?? 0);
        if (this.flags.ruinsLeafSolved) break;
        if (cur === 0) {
          this.flags.ruinsLeafStep = 1;
          audio.playPuzzleClick();
        } else {
          this.flags.ruinsLeafStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* As folhas se acalmam... tente novamente na ordem: Norte → Leste → Sul → Centro.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'step_leaf_east': {
        const cur = Number(this.flags.ruinsLeafStep ?? 0);
        if (this.flags.ruinsLeafSolved) break;
        if (cur === 1) {
          this.flags.ruinsLeafStep = 2;
          audio.playPuzzleClick();
        } else {
          this.flags.ruinsLeafStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* Ordem incorreta! Comece pela runa do Norte.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'step_leaf_south': {
        const cur = Number(this.flags.ruinsLeafStep ?? 0);
        if (this.flags.ruinsLeafSolved) break;
        if (cur === 2) {
          this.flags.ruinsLeafStep = 3;
          audio.playPuzzleClick();
        } else {
          this.flags.ruinsLeafStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* Ordem incorreta! Comece pela runa do Norte.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'step_leaf_center': {
        const cur = Number(this.flags.ruinsLeafStep ?? 0);
        if (this.flags.ruinsLeafSolved) break;
        if (cur === 3) {
          this.flags.ruinsLeafStep = 4;
          this.flags.ruinsLeafSolved = true;
          audio.playSave();
          this.startDialogue([{ text: '* As folhas de outono giram no ar e o portão ao leste se abre!', voice: 'narrator' }]);
        } else {
          this.flags.ruinsLeafStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* A runa do Centro apaga. Siga a ordem: Norte → Leste → Sul → Centro.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'mark_toriel_call_1':
        this.flags.ruinsTorielCall1 = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_toriel_call_1_cinnamon':
        this.flags.ruinsTorielCall1 = true;
        this.flags.torielFlavorChoice = 'cinnamon';
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_toriel_call_1_butterscotch':
        this.flags.ruinsTorielCall1 = true;
        this.flags.torielFlavorChoice = 'butterscotch';
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_toriel_call_2':
        this.flags.ruinsTorielCall2 = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_ruins_overlook_seen':
        this.flags.ruinsOverlookSeen = true;
        break;
      case 'mark_crack_start_seen':
        this.flags.crackStartSeen = true;
        break;
      case 'mark_crack_plaza_seen':
        this.flags.crackPlazaSeen = true;
        break;
      case 'mark_crack_pillars_seen':
        this.flags.crackPillarsSeen = true;
        break;
      case 'enter_crack_chamber':
        this.flags.crackPillarsSeen = true;
        this.transitionToRoom('ruins_crack_chamber', 120, 146, 'up');
        break;
      case 'collect_ruins_crack_secret':
        if (!this.flags.ruinsCrackSecretFound) {
          this.flags.ruinsCrackSecretFound = true;
          this.stats.gold += 20;
          if (this.inventory.length < 8) {
            this.inventory.push('monster_candy');
          }
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.saveNow();
        }
        break;
      case 'mark_spider_talked':
        this.flags.spiderTalked = true;
        break;
      case 'collect_spider_web_secret':
        if (!this.flags.spiderWebSecretFound) {
          this.flags.spiderWebSecretFound = true;
          this.stats.gold += 5;
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
        }
        break;
      case 'mark_basement_secret_found':
        this.flags.basementSecretFound = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'start_mylady_quest':
        this.flags.myLadyMet = true;
        if (!this.flags.myLadyQuestStarted) {
          this.flags.myLadyQuestStarted = true;
          this.flags.myLadyHintStage = Math.max(Number(this.flags.myLadyHintStage ?? 0), 1);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'advance_mylady_hint':
        this.flags.myLadyMet = true;
        this.flags.myLadyHintStage = Math.max(Number(this.flags.myLadyHintStage ?? 0), 2);
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_mylady_photo_seen':
        this.flags.myLadyPhotoSeen = true;
        break;
      case 'mark_mylady_kitchen_clue':
        this.flags.myLadyKitchenClue = true;
        break;
      case 'mark_mylady_hallway_clue':
        this.flags.myLadyHallwayClue = true;
        break;
      case 'mark_mylady_bedroom_clue':
        this.flags.myLadyBedroomClue = true;
        break;
      case 'mark_mylady_bathroom_clue':
        this.flags.myLadyBathroomClue = true;
        this.flags.myLadyHintStage = Math.max(Number(this.flags.myLadyHintStage ?? 0), 2);
        break;
      case 'collect_mylady_necklace':
        if (!this.flags.myLadyNecklaceFound) {
          this.flags.myLadyNecklaceFound = true;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
        }
        break;
      case 'give_mylady_key':
        if (!this.flags.myLadyKeyReceived) {
          this.flags.myLadyKeyReceived = true;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.saveNow();
        }
        break;
      case 'unlock_courtyard_chain':
        this.flags.myLadyChainUnlocked = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        this.startDialogue([
          {
            text: '* A chave gira com um clique firme. As correntes caem no chão, e a porta da Casa de Toriel está finalmente livre!',
            voice: 'narrator',
          },
        ]);
        break;
      case 'force_neutral_chain':
        this.flags.myLadyNeutralChainForced = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        this.startDialogue([
          {
            text: '* Você força a corrente enferrujada até ela ceder com um estalo seco. A passagem para a Casa de Toriel está aberta.',
            voice: 'narrator',
          },
        ]);
        break;
      case 'press_pillar_blue':
      case 'press_pillar_red':
      case 'press_pillar_green': {
        if (action === 'press_pillar_blue') this.flags.ruinsPillarBlue = true;
        if (action === 'press_pillar_red') this.flags.ruinsPillarRed = true;
        if (action === 'press_pillar_green') this.flags.ruinsPillarGreen = true;
        audio.playPuzzleClick();
        if (
          this.flags.ruinsPillarBlue &&
          this.flags.ruinsPillarRed &&
          this.flags.ruinsPillarGreen &&
          !this.flags.ruinsPillarsSolved
        ) {
          this.flags.ruinsPillarsSolved = true;
          audio.playSave();
          this.startDialogue([{ text: '* Um mecanismo antigo cede atrás dos três pilares! O caminho ao leste está aberto.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'press_zg_blue':
      case 'press_zg_orange':
      case 'press_zg_white': {
        const bit = action === 'press_zg_blue' ? 1 : action === 'press_zg_orange' ? 2 : 4;
        this.flags.zackGauntletMask = Number(this.flags.zackGauntletMask ?? 0) | bit;
        audio.playPuzzleClick();
        if ((Number(this.flags.zackGauntletMask ?? 0) & 7) === 7 && !this.flags.zackGauntletSolved) {
          this.flags.zackGauntletSolved = true;
          audio.playSave();
          this.startDialogue([{ text: '* Os três painéis brilham juntos! Zack comemora e abre a estrada para a patrulha dos cães!', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'press_wf_note_2':
      case 'press_wf_note_3':
      case 'press_wf_note_1':
      case 'press_wf_note_4': {
        if (this.flags.wfPianoSolved) break;
        const step = Number(this.flags.wfPianoStep ?? 0);
        const expected =
          step === 0 ? 'press_wf_note_2' : step === 1 ? 'press_wf_note_3' : step === 2 ? 'press_wf_note_1' : 'press_wf_note_4';
        if (action === expected) {
          this.flags.wfPianoStep = step + 1;
          audio.playPuzzleClick();
          if (step + 1 >= 4) {
            this.flags.wfPianoSolved = true;
            audio.playSave();
            this.startDialogue([{ text: '* A melodia ecoa pelo salão inteiro! A barreira de cristal se retrai com um som suave.', voice: 'narrator' }]);
          }
        } else {
          this.flags.wfPianoStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* A nota saiu desafinada... Ouça a Flor Ecoante: Leste → Oeste → Norte → Sul.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'hit_hl_box_1':
      case 'hit_hl_box_2':
      case 'hit_hl_box_3': {
        if (this.flags.hotlandBoxSolved) break;
        const step = Number(this.flags.hotlandBoxStep ?? 0);
        // Esquerda (1) -> Direita (3) -> Centro (2)
        const expected = step === 0 ? 'hit_hl_box_1' : step === 1 ? 'hit_hl_box_3' : 'hit_hl_box_2';
        if (action === expected) {
          this.flags.hotlandBoxStep = step + 1;
          audio.playPuzzleClick();
          if (step + 1 >= 3) {
            this.flags.hotlandBoxSolved = true;
            audio.playSave();
            this.startDialogue([{ text: '* Luzes de palco estouram! A trava do estúdio de culinária está desligada!', voice: 'narrator' }]);
          }
        } else {
          this.flags.hotlandBoxStep = 0;
          audio.playCancel();
          this.startDialogue([{ text: '* Bzzz! Ordem errada! Tente Esquerda → Direita → Centro.', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'toggle_hl_conv_1':
      case 'toggle_hl_conv_2':
      case 'toggle_hl_conv_3': {
        const bit = action === 'toggle_hl_conv_1' ? 1 : action === 'toggle_hl_conv_2' ? 2 : 4;
        this.flags.hotlandConveyorMask = Number(this.flags.hotlandConveyorMask ?? 0) | bit;
        audio.playPuzzleClick();
        if ((Number(this.flags.hotlandConveyorMask ?? 0) & 7) === 7 && !this.flags.hotlandConveyorSolved) {
          this.flags.hotlandConveyorSolved = true;
          audio.playSave();
          this.startDialogue([{ text: '* Todas as esteiras alinham o pulso de energia! O caminho até o covil da Muffet se abre!', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'tl_sink_1':
      case 'tl_sink_2':
      case 'tl_sink_3': {
        if (action === 'tl_sink_1') this.flags.trueLabSink1 = true;
        if (action === 'tl_sink_2') this.flags.trueLabSink2 = true;
        if (action === 'tl_sink_3') this.flags.trueLabSink3 = true;
        audio.playPuzzleClick();
        if (
          this.flags.trueLabSink1 &&
          this.flags.trueLabSink2 &&
          this.flags.trueLabSink3 &&
          !this.flags.trueLabRedKey
        ) {
          this.flags.trueLabRedKey = true;
          audio.playSave();
          this.startDialogue([{ text: '* Um objeto metálico cai pelo ralo aberto: você encontrou a Chave VERMELHA!', voice: 'narrator' }]);
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'tl_get_yellow_key':
        this.flags.trueLabYellowKey = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'tl_clear_fan':
        this.flags.trueLabFanCleared = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'tl_get_green_key':
        this.flags.trueLabGreenKey = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'tl_get_blue_key':
        this.flags.trueLabBlueKey = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_lever_a':
        this.flags.perspectiveLeverA = true;
        audio.playPuzzleClick();
        if (
          this.flags.perspectiveLeverA &&
          this.flags.perspectiveLeverB &&
          !this.flags.perspectiveSolved
        ) {
          this.flags.perspectiveSolved = true;
          this.dialogueQueue.push({
            text: '* Ambas as alavancas estão ativadas! A passagem ao norte foi aberta.',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_lever_b':
        this.flags.perspectiveLeverB = true;
        audio.playPuzzleClick();
        if (
          this.flags.perspectiveLeverA &&
          this.flags.perspectiveLeverB &&
          !this.flags.perspectiveSolved
        ) {
          this.flags.perspectiveSolved = true;
          this.dialogueQueue.push({
            text: '* Ambas as alavancas estão ativadas! A passagem ao norte foi aberta.',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_courtyard_arrived':
        this.flags.torielHomeArrived = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'sleep_in_bed':
        this.stats.hp = Math.max(this.stats.hp, this.stats.maxHp);
        this.flags.sleptInBed = true;
        audio.playHeal();
        if (!this.flags.gotPie) {
          this.flags.gotPie = true;
          this.inventory.push('butterscotch_pie');
          const pieTitle = getTorielFlavorTitle(this.flags);
          this.startDialogue([
            { text: '* Você dorme profundamente... Seu HP foi restaurado.', voice: 'narrator' },
            { text: `* Ao acordar, há uma fatia de ${pieTitle} ao lado da cama!`, voice: 'narrator' },
          ]);
        } else {
          this.startDialogue([
            { text: '* Você descansa por alguns minutos. HP restaurado.', voice: 'narrator' },
          ]);
        }
        break;
      case 'toriel_leave_to_basement':
        this.flags.askedToLeave = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'start_toriel_boss_battle':
        this.startBattle('toriel_boss', 'toriel_boss_complete');
        break;
      case 'finish_chapter_1':
        this.flags.ruinsCompleted = true;
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        this.startDialogue([
          {
            text: '* Flowey afunda de volta no chão. Ao norte, uma brisa gelada entra por um novo caminho coberto de neve...',
            voice: 'narrator',
          },
        ]);
        break;
      // --- SNOWDIN ACTIONS ---
      case 'mark_twig_broken':
        this.flags.snowdinTwigBroken = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_blue_first_met':
        this.flags.blueFirstMet = true;
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        break;
      case 'mark_bridge_brothers_met':
        this.flags.bridgeBrothersMet = true;
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        break;
      case 'mark_snowdin_training_done':
        if (!canUnlockSnowdinTraining(this.flags)) break;
        this.flags.snowdinTrainingDone = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        break;
      case 'start_doggo_battle':
        this.startBattle('doggo', 'doggo_complete');
        break;
      case 'zp_a': case 'zp_b': case 'zp_l': case 'zp_1': case 'zp_2': case 'zp_3':
        audio.playPuzzleClick();
        this.dialogueQueue.push(...applyZack(this.flags, action));
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_snow_lever_1':
        this.flags.snowLever1 = true;
        audio.playPuzzleClick();
        if (this.flags.snowLever1 && this.flags.snowLever2 && !this.flags.icePuzzleSolved) {
          this.flags.icePuzzleSolved = true;
          this.dialogueQueue.push({
            text: '* As duas alavancas geladas se alinharam! As lanças do puzzle recuaram ao leste!',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_snow_lever_2':
        this.flags.snowLever2 = true;
        audio.playPuzzleClick();
        if (this.flags.snowLever1 && this.flags.snowLever2 && !this.flags.icePuzzleSolved) {
          this.flags.icePuzzleSolved = true;
          this.dialogueQueue.push({
            text: '* As duas alavancas geladas se alinharam! As lanças do puzzle recuaram ao leste!',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'take_snowman_piece':
        if (this.inventory.length >= 8) {
          this.startDialogue([{ text: '* Seu inventário está cheio demais.', voice: 'narrator' }]);
          return;
        }
        this.flags.snowmanPieceTaken = true;
        this.inventory.push('snowman_piece');
        audio.playHeal();
        this.startDialogue([{ text: '* Você pegou um Pedaço de Boneco de Neve (+45 HP)!', voice: 'narrator' }]);
        break;
      case 'start_dogs_couple_battle':
        this.startBattle('dogamy_dogaressa', 'dogs_couple_complete');
        break;
      case 'start_lesser_dog_battle':
        this.startBattle('lesser_dog', 'lesser_dog_complete');
        break;
      case 'start_greater_dog_battle':
        this.startBattle('greater_dog', 'greater_dog_complete');
        break;
      case 'buy_nice_cream':
        this.purchaseShopItem('nice_cream', 15);
        break;
      case 'buy_cinnamon_bun':
        this.purchaseShopItem('cinnamon_bun', 25);
        break;
      case 'buy_tough_glove':
        this.purchaseShopItem('tough_glove', 50);
        break;
      case 'buy_manly_bandanna':
        this.purchaseShopItem('manly_bandanna', 50);
        break;
      case 'loot_qc_note':
        this.flags.genoShopQcNoteRead = true;
        this.startDialogue([{ text: `* Você relê o bilhete deixado no balcão vazio: ${GENOCIDE_QC_SHOP.note}`, voice: 'narrator' }]);
        break;
      case 'loot_qc_gold':
        this.lootGenocideShopGold('qc');
        break;
      case 'loot_qc_nice_cream':
      case 'loot_qc_cinnamon_bun':
      case 'loot_qc_tough_glove':
      case 'loot_qc_manly_bandanna':
        this.lootGenocideShopItem('qc', action.replace('loot_qc_', ''));
        break;
      case 'loot_alley_note':
        this.flags.genoShopAlleyNoteRead = true;
        this.startDialogue(GENOCIDE_ALLEY_SHOP.noteLines.map((line) => ({ text: `* ${line}`, voice: 'narrator' as const })));
        break;
      case 'loot_alley_gold':
        this.lootGenocideShopGold('alley');
        break;
      case 'loot_alley_empty_gun':
      case 'loot_alley_cowboy_hat':
      case 'loot_alley_glamburger':
      case 'loot_alley_legendary_hero':
        this.lootGenocideShopItem('alley', action.replace('loot_alley_', ''));
        break;
      case 'sleep_snowdin_inn':
        this.flags.innSlept = true;
        this.stats.hp = Math.max(this.stats.hp, this.stats.maxHp + 6);
        audio.playHeal();
        this.emitSnapshot();
        this.startDialogue([
          {
            text: '* Você tira um cochilo quentinho na Pousada Nevado! Seu HP subiu além do máximo (' + this.stats.hp + ' HP)!',
            voice: 'narrator',
          },
        ]);
        break;
      case 'grillbys_order_burg':
        this.flags.grillbysFood = 'burg';
        this.stats.hp = Math.min(Math.max(this.stats.maxHp, this.stats.hp), this.stats.hp + 20);
        audio.playHeal();
        this.emitSnapshot();
        this.startDialogue([
          {
            text:
              getStoryRouteTone(this.flags) === 'genocide'
                ? '* Grillby deixa o hambúrguer no balcão em silêncio e se afasta para o fundo da cozinha. Nem o ketchup se move.'
                : '* Grillby desliza um hambúrguer quentinho no balcão... e o frasco de ketchup de Blue solta uma avalanche vermelha no prato.',
            voice: 'narrator',
          },
          ...getEventDialogue('blue_grillbys_part2', this.flags),
        ]);
        break;
      case 'grillbys_order_fries':
        this.flags.grillbysFood = 'fries';
        this.stats.hp = Math.min(Math.max(this.stats.maxHp, this.stats.hp), this.stats.hp + 20);
        audio.playHeal();
        this.emitSnapshot();
        this.startDialogue([
          {
            text:
              getStoryRouteTone(this.flags) === 'genocide'
                ? '* Grillby desliza as batatas fritas em silêncio. O bar inteiro permanece imóvel.'
                : '* Batatas fritas crocantes saem da chapa... e o vidro de ketchup de Blue desaba bem no meio delas.',
            voice: 'narrator',
          },
          ...getEventDialogue('blue_grillbys_part2', this.flags),
        ]);
        break;
      case 'mark_grillbys_visited':
        this.flags.grillbysVisited = true;
        break;
      case 'start_zack_boss_battle':
        this.startBattle('zack_boss', 'zack_boss_complete');
        break;
      case 'finish_chapter_2':
        this.flags.snowdinCompleted = true;
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        this.emitSnapshot();
        break;
      // --- SNOWDIN HOUSE & COOKING ACTIONS ---
      case 'cook_step_classic':
        this.startEventDialogue('cooking_stage_2_classic');
        break;
      case 'cook_step_chaos':
        this.startEventDialogue('cooking_stage_2_chaos');
        break;
      case 'finish_cooking_perfect':
      case 'finish_cooking_chaotic': {
        const isPerfect = action === 'finish_cooking_perfect';
        this.flags.cookingEventDone = true;
        this.flags.cookingQuality = isPerfect ? 'perfect' : 'chaotic';
        if (this.inventory.length < 8) {
          this.inventory.push('zack_pasta');
        }
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        this.startEventDialogue(isPerfect ? 'cooking_finale_perfect' : 'cooking_finale_chaotic');
        break;
      }
      // --- ACT 3: WATERFALL & GASTER LIMBO ACTIONS ---
      case 'mark_waterfall_entered':
        this.flags.waterfallEntered = true;
        break;
      case 'complete_kid_meeting':
        this.flags.kidMet = true;
        this.flags['kidMetTriggered'] = true;
        this.flags.kidFollowerActive = true;
        this.kidX = Math.max(20, this.playerX - 18);
        this.kidY = this.playerY;
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'collect_bridge_seed_1':
      case 'collect_bridge_seed_2':
      case 'collect_bridge_seed_3':
      case 'collect_bridge_seed_4': {
        if (action === 'collect_bridge_seed_1') this.flags.seed1Placed = true;
        if (action === 'collect_bridge_seed_2') this.flags.seed2Placed = true;
        if (action === 'collect_bridge_seed_3') this.flags.seed3Placed = true;
        if (action === 'collect_bridge_seed_4') this.flags.seed4Placed = true;
        audio.playPuzzleClick();
        if (
          this.flags.seed1Placed &&
          this.flags.seed2Placed &&
          this.flags.seed3Placed &&
          this.flags.seed4Placed &&
          !this.flags.seedPuzzleSolved
        ) {
          this.flags.seedPuzzleSolved = true;
          audio.playSave();
          this.dialogueQueue.push({
            text: '* As 4 Sementes-Ponte desabrocham em fila sobre a correnteza! Uma ponte luminosa se formou ao leste!',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'collect_ballet_shoes':
        this.flags['balletShoesTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('ballet_shoes');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'complete_undyne_ambush':
        this.flags.undyneAmbushDone = true;
        this.flags['undyneAmbushTriggered'] = true;
        this.rooms = buildAllRooms(this.flags);
        this.updateRoomMusic();
        this.saveNow();
        break;
      case 'discover_toriel_garden_secret':
        if (!this.flags.torielHomeSecretFound) {
          this.flags.torielHomeSecretFound = true;
          this.stats.hp = this.stats.maxHp;
          this.stats.gold += 15;
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
          this.saveNow();
          this.emitSnapshot();
        }
        break;
      case 'buy_temmie_flakes':
        this.purchaseShopItem('temmie_flakes', 5);
        break;
      case 'buy_sea_tea':
        this.purchaseShopItem('sea_tea', 18);
        break;
      case 'buy_cloudy_glasses':
        this.purchaseShopItem('cloudy_glasses', 30);
        break;
      case 'mark_gerson_visited':
        this.flags.gersonVisited = true;
        this.saveNow();
        break;
      case 'mark_clam_girl_met':
        this.flags.clamGirlMet = true;
        this.saveNow();
        break;
      case 'mark_napsta_waterfall_met':
        this.flags.napstaWaterfallMet = true;
        this.saveNow();
        break;
      case 'complete_temmie_quest':
        if (!this.flags.temmieQuestDone) {
          this.flags.temmieQuestDone = true;
          this.stats.gold += 35;
          if (this.inventory.length < 8) this.inventory.push('temmie_flakes');
          audio.playHeal();
          this.saveNow();
          this.emitSnapshot();
          this.startDialogue([
            {
              text: '* Você entregou o financiamento da FACULDADI! Temmie pulou de alegria e lhe deu 35G + Flocos Temmie especiais!',
              voice: 'narrator',
            },
          ]);
        }
        break;
      case 'buy_gerson_notebook':
        this.purchaseShopItem('torn_notebook', 55);
        break;
      case 'buy_gerson_glasses':
        this.purchaseShopItem('cloudy_glasses', 30);
        break;
      case 'buy_gerson_tea':
        this.purchaseShopItem('sea_tea', 18);
        break;
      case 'ferry_snowdin': {
        if (!isFerryDestinationUnlocked('snowdin', this.flags)) {
          this.dialogueQueue.push({ text: '* O rio ainda não conhece essa margem.', voice: 'narrator' });
          break;
        }
        audio.playSpare();
        this.roomId = 'snowdin_waterfall_gate';
        const safe = findSafeSpawn(this.rooms[this.roomId], this.flags, 200, 108);
        this.playerX = safe.x;
        this.playerY = safe.y;
        this.facing = 'left';
        this.updateRoomMusic();
        this.emitSnapshot();
        break;
      }
      case 'ferry_waterfall': {
        if (!isFerryDestinationUnlocked('waterfall', this.flags)) {
          this.dialogueQueue.push({ text: '* Você precisa avançar em Snowdin antes de navegar até Waterfall.', voice: 'narrator' });
          break;
        }
        audio.playSpare();
        this.roomId = 'waterfall_hub_crossroads';
        const safe = findSafeSpawn(this.rooms[this.roomId], this.flags, 122, 102);
        this.playerX = safe.x;
        this.playerY = safe.y;
        this.facing = 'right';
        this.updateRoomMusic();
        this.emitSnapshot();
        break;
      }
      case 'ferry_hotland': {
        if (!isFerryDestinationUnlocked('hotland', this.flags)) {
          this.dialogueQueue.push({ text: '* Você precisa concluir Waterfall antes de navegar até Hotland.', voice: 'narrator' });
          break;
        }
        audio.playSpare();
        this.roomId = 'hotland_entry';
        const safe = findSafeSpawn(this.rooms[this.roomId], this.flags, 92, 130);
        this.playerX = safe.x;
        this.playerY = safe.y;
        this.facing = 'right';
        this.updateRoomMusic();
        this.emitSnapshot();
        break;
      }
      case 'toggle_core_conduit_1':
        this.flags.coreConduit1 = true;
        audio.playPuzzleClick();
        if (this.flags.coreConduit1 && this.flags.coreConduit2 && this.flags.coreConduit3) {
          this.flags.coreConduitsSolved = true;
          audio.playSave();
        }
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'toggle_core_conduit_2':
        this.flags.coreConduit2 = true;
        audio.playPuzzleClick();
        if (this.flags.coreConduit1 && this.flags.coreConduit2 && this.flags.coreConduit3) {
          this.flags.coreConduitsSolved = true;
          audio.playSave();
        }
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'toggle_core_conduit_3':
        this.flags.coreConduit3 = true;
        audio.playPuzzleClick();
        if (this.flags.coreConduit1 && this.flags.coreConduit2 && this.flags.coreConduit3) {
          this.flags.coreConduitsSolved = true;
          audio.playSave();
        }
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'core_laser_override_action':
        this.flags.coreLaserOverride = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'pickup_core_vault_loot':
        if (!this.flags.coreVaultLootTaken) {
          this.flags.coreVaultLootTaken = true;
          if (this.inventory.length < 8) this.inventory.push('starfait');
          if (this.inventory.length < 8) this.inventory.push('legendary_hero');
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      case 'mark_blue_waterfall_talked':
        this.flags.blueWaterfallTalked = true;
        break;
      case 'collect_astronaut_food':
        this.flags['astronautFoodTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('astronaut_food');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'collect_old_tutu':
        this.flags['oldTutuTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('old_tutu');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'start_mad_dummy_battle':
        this.startBattle('mad_dummy', 'mad_dummy_complete');
        break;
      case 'complete_flowey_shore':
        this.flags['floweyShoreDone'] = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'open_gaster_door':
        this.flags.gasterDoorVisible = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.updateRoomMusic();
        break;
      case 'complete_gaster_chess_scene':
        this.flags.gasterChessSeen = true;
        this.flags.gasterLimboVisited = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'trigger_crystal_1':
      case 'trigger_crystal_2':
      case 'trigger_crystal_3': {
        if (action === 'trigger_crystal_1') this.flags.crystalTone1 = true;
        if (action === 'trigger_crystal_2') this.flags.crystalTone2 = true;
        if (action === 'trigger_crystal_3') this.flags.crystalTone3 = true;
        audio.playPuzzleClick();
        if (
          this.flags.crystalTone1 &&
          this.flags.crystalTone2 &&
          this.flags.crystalTone3 &&
          !this.flags.crystalPuzzleSolved
        ) {
          this.flags.crystalPuzzleSolved = true;
          audio.playSave();
          this.dialogueQueue.push({
            text: '* Os 3 cristais vibram em harmonia! A barreira de quartzo recuou ao leste!',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'save_kid_from_cliff':
        this.flags.kidCliffEventDone = true;
        this.flags.kidCliffSaved = true;
        this.flags.kidFollowerActive = false;
        this.surpriseOverlayKind = 'kid_save';
        this.surpriseOverlayTimer = 1.15;
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.startEventDialogue('kid_cliff_saved_followup');
        break;
      case 'ignore_kid_at_cliff':
        this.flags.kidCliffEventDone = true;
        this.flags.kidCliffSaved = false;
        this.flags.kidFollowerActive = false;
        this.rooms = buildAllRooms(this.flags);
        this.startEventDialogue('kid_cliff_ignored_followup');
        break;
      case 'start_undyne_boss_battle':
        this.startBattle('undyne_boss', 'undyne_boss_complete');
        break;
      case 'finish_chapter_3':
        this.flags.waterfallCompleted = true;
        this.mode = 'chapter_end';
        audio.playMusic('waterfall');
        this.saveNow();
        this.emitSnapshot();
        break;
      // --- ACT 4: HOTLAND & CORE ACTIONS ---
      case 'mark_waterfall_completed':
        this.flags.waterfallCompleted = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mark_hotland_entered':
        this.flags.hotlandEntered = true;
        break;
      case 'complete_flowey_hotland':
        this.flags['hotlandFloweyDone'] = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'upgrade_alphys_phone':
        this.flags.alphysLabVisited = true;
        this.flags.phoneUpgraded = true;
        audio.playSave();
        this.emitSnapshot();
        break;
      case 'start_quiz_show':
        this.startQuizShow();
        break;
      case 'activate_vent_switch_1':
      case 'activate_vent_switch_2': {
        if (action === 'activate_vent_switch_1') this.flags.ventSwitch1 = true;
        if (action === 'activate_vent_switch_2') this.flags.ventSwitch2 = true;
        audio.playPuzzleClick();
        if (this.flags.ventSwitch1 && this.flags.ventSwitch2 && !this.flags.ventPuzzleSolved) {
          this.flags.ventPuzzleSolved = true;
          this.flags.hotlandLasersDisabled = true;
          audio.playSave();
          this.dialogueQueue.push({
            text: '* Ambos os relés de vapor responderam! A barreira laser ao leste foi desligada.',
            voice: 'narrator',
          });
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'disable_hotland_lasers_now':
        this.flags.hotlandLasersDisabled = true;
        this.flags.ventPuzzleSolved = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          {
            text: '* Módulo Tático conectado! As barreiras laser do corredor recuaram.',
            voice: 'narrator',
          },
        ]);
        break;
      case 'open_hotland_gaster_door':
        this.flags.hotlandGasterDoorVisible = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'purchase_hot_dog':
        this.purchaseShopItem('hot_dog', 30);
        break;
      case 'purchase_hot_cat':
        this.purchaseShopItem('hot_cat', 30);
        break;
      case 'buy_spider_donut_hotland':
        this.flags.muffetDonutBought = true;
        this.flags.spiderBought = true;
        this.purchaseShopItem('spider_donut', 20);
        break;
      case 'buy_spider_cider_hotland':
        this.flags.muffetDonutBought = true;
        this.flags.spiderBought = true;
        this.purchaseShopItem('spider_cider', 35);
        break;
      case 'purchase_glamburger':
        this.purchaseBurgerpantsItem('glamburger', 60);
        break;
      case 'purchase_starfait':
        this.purchaseBurgerpantsItem('starfait', 65);
        break;
      case 'purchase_legendary_hero':
        this.purchaseBurgerpantsItem('legendary_hero', 90);
        break;
      case 'purchase_empty_gun':
        this.purchaseBurgerpantsItem('empty_gun', 85);
        break;
      case 'purchase_cowboy_hat':
        this.purchaseBurgerpantsItem('cowboy_hat', 85);
        break;
      case 'rest_resort_inn':
        this.flags.resortInnSlept = true;
        this.stats.hp = Math.max(this.stats.hp, this.stats.maxHp + 8);
        audio.playHeal();
        this.emitSnapshot();
        this.startDialogue([
          {
            text: `* Você descansa na suíte confortável do MTT Resort! Seu HP subiu para ${this.stats.hp} HP.`,
            voice: 'narrator',
          },
        ]);
        break;
      case 'start_cooking_show':
        this.startCookingShow();
        break;
      case 'collect_burnt_pan':
        this.flags['burntPanTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('burnt_pan');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'start_royal_guards_battle':
        this.startBattle('royal_guards', 'royal_guards_complete');
        break;
      case 'start_news_show':
        this.startNewsShow();
        break;
      case 'collect_stained_apron':
        this.flags['stainedApronTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('stained_apron');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'start_muffet_battle':
        this.startBattle('muffet_boss', 'muffet_complete');
        break;
      case 'recruit_alphys_for_date':
        this.flags.alphysDateRecruited = true;
        this.flags.blueUndyneBond = Math.max(this.flags.blueUndyneBond, 1);
        break;
      case 'set_date_decor_waterfall':
        this.flags['datePrepDecor'] = 'waterfall';
        this.flags.dateDecorChoice = 'lanterns';
        this.startEventDialogue('interact_date_terrace_main');
        break;
      case 'set_date_decor_neon':
        this.flags['datePrepDecor'] = 'neon';
        this.flags.dateDecorChoice = 'neon';
        this.startEventDialogue('interact_date_terrace_main');
        break;
      case 'set_date_activity_tea':
        this.flags['datePrepActivity'] = 'tea';
        this.flags.dateActivityChoice = 'tea_duel';
        this.flags.hlDateArrivalDone = true;
        audio.playConfirm();
        this.startEventDialogue('hl_date_arrival_seq');
        break;
      case 'set_date_activity_spaghetti':
        this.flags['datePrepActivity'] = 'spaghetti';
        this.flags.dateActivityChoice = 'pasta';
        this.flags.hlDateArrivalDone = true;
        this.surpriseOverlayKind = 'kitchen_burst';
        this.surpriseOverlayTimer = 0.8;
        audio.playConfirm();
        this.startEventDialogue('hl_date_arrival_seq');
        break;
      case 'set_date_activity_mettaton':
        this.flags['datePrepActivity'] = 'mettaton';
        this.flags.dateMettatonAssist = true;
        this.flags.hlDateArrivalDone = true;
        audio.playConfirm();
        this.startEventDialogue('hl_date_arrival_seq');
        break;
      case 'complete_blue_undyne_date':
        if (!this.flags.blueUndyneDateDone) {
          this.flags.blueUndyneDateDone = true;
          this.flags.blueUndyneBond += 3;
          if (this.inventory.length < 8) this.inventory.push('starfait');
        }
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'mark_core_entered':
        this.flags['coreEntered'] = true;
        break;
      case 'activate_core_west_node':
        this.flags.coreWestNode = true;
        this.flags['coreWestSwitch'] = true;
        if (this.flags.coreWestNode && this.flags.coreEastNode) {
          this.flags['coreBranchesSolved'] = true;
        }
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'activate_core_east_node':
        this.flags.coreEastNode = true;
        this.flags['coreEastSwitch'] = true;
        if (this.flags.coreWestNode && this.flags.coreEastNode) {
          this.flags['coreBranchesSolved'] = true;
        }
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'collect_core_glamburger':
        this.flags['coreWestLootTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('glamburger');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'collect_core_starfait':
        this.flags['coreEastLootTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('starfait');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'collect_core_warrior_starfait':
        this.flags['coreWarriorLootTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('starfait');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'unlock_core_nexus':
        this.flags.corePuzzleSolved = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          {
            text: '* A trava laser do CORE foi desligada! O elevador para o palco final está aberto!',
            voice: 'narrator',
          },
        ]);
        break;
      case 'start_mettaton_ex_battle':
        this.startBattle('mettaton_boss', 'mettaton_boss_complete');
        if (this.battle) { // transformação: preparação, pausa, revelação, fala e entrada
          this.battle.exMode = true;
          this.battle.exRatings = 1000;
          this.battle.exDisplayedRatings = 1000;
          this.battle.exTickAccum = 0;
          this.battle.exLimbs = 0;
          this.battle.subPhase = 'transform';
          this.battle.transformKind = 'ex';
          this.battle.transformTimer = 0;
        }
        break;
      case 'start_mettaton_neo_battle':
        this.startBattle('mettaton_neo', 'mettaton_boss_complete');
        break;
      case 'finish_chapter_4':
        this.flags.hotlandCompleted = true;
        this.mode = 'chapter_end';
        audio.playMusic('core');
        this.saveNow();
        this.emitSnapshot();
        break;
      case 'enter_true_lab_from_core':
        this.flags.hotlandCompleted = true;
        this.flags.trueLabUnlocked = true;
        this.flags.act5Started = true;
        this.rooms = buildAllRooms(this.flags);
        this.transitionToRoom('true_lab_entry', 168, 196, 'up');
        break;
      case 'enter_new_home_from_core':
        this.flags.hotlandCompleted = true;
        this.flags.act5Started = true;
        this.rooms = buildAllRooms(this.flags);
        this.transitionToRoom('new_home_entry', 48, 112, 'right');
        break;
      case 'mark_true_lab_entered':
        this.flags.trueLabEntered = true;
        break;
      case 'collect_popato_chisps':
        this.flags['popatoChispsTaken'] = true;
        if (this.inventory.length < 8) this.inventory.push('popato_chisps');
        audio.playHeal();
        this.emitSnapshot();
        break;
      case 'start_amalgamate_battle':
        this.flags['amalgamateTriggered'] = true;
        this.startBattle('amalgamate_endogeny', 'amalgamate_complete');
        break;
      case 'restore_true_lab_power':
        this.flags.trueLabPowerRestored = true;
        this.flags.trueLabCompleted = true;
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'ride_true_lab_to_new_home':
        this.flags.trueLabCompleted = true;
        this.flags.trueLabVinesBlocked = true;
        this.flags.act5Started = true;
        this.rooms = buildAllRooms(this.flags);
        this.transitionToRoom('new_home_entry', 56, 112, 'right');
        break;
      case 'mark_new_home_entered':
        this.flags.newHomeEntered = true;
        break;
      case 'collect_new_home_gear':
        this.flags['newHomeGearTaken'] = true;
        if (classifyAct5Route(this.flags) === 'genocide') {
          this.stats.weaponId = 'real_knife';
          this.stats.armorId = 'the_locket';
        } else {
          this.stats.weaponId = 'worn_dagger';
          this.stats.armorId = 'heart_locket';
        }
        audio.playSave();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'complete_judgement_pass':
        this.flags.judgementDone = true;
        this.rooms = buildAllRooms(this.flags);
        this.saveNow();
        this.emitSnapshot();
        break;
      case 'start_blue_boss_battle':
        this.startBattle('blue_boss', 'blue_boss_complete');
        if (this.battle?.enemyId === 'blue_boss') {
          // judgement_hall_confrontation already played either the first-time intro or the death re-encounter variation verbatim
          this.startDodgePhase();
        }
        break;
      case 'start_asgore_battle':
        this.flags['asgoreBossTriggered'] = true;
        if (classifyAct5Route(this.flags) === 'genocide') {
          this.flags.asgoreDefeated = true;
          audio.playAttackSlash();
          this.rooms = buildAllRooms(this.flags);
          this.startEventDialogue('post_asgore_genocide_flowey');
        } else {
          this.startBattle('asgore_boss', 'asgore_boss_complete');
        }
        break;
      case 'neutral_flowey_ambush':
        this.startEventDialogue('neutral_flowey_ambush_dialogue');
        break;
      case 'neutral_flowey_ambush_spare_asgore':
        this.flags.asgorePlayerChoice = 'spare';
        this.memory.recordChoice({
          id: 'asgore_player_choice',
          option: 'spare',
          eventId: 'post_asgore_neutral_choice',
          consequences: ['asgore_player_choice:spare'],
        });
        this.startEventDialogue('neutral_flowey_ambush_dialogue');
        break;
      case 'neutral_flowey_ambush_kill_asgore':
        this.flags.asgorePlayerChoice = 'kill';
        this.memory.recordChoice({
          id: 'asgore_player_choice',
          option: 'kill',
          eventId: 'post_asgore_neutral_choice',
          consequences: ['asgore_player_choice:kill'],
        });
        this.startEventDialogue('neutral_flowey_ambush_dialogue');
        break;
      case 'start_omega_flowey_battle':
        this.startBattle('omega_flowey_boss', 'omega_flowey_complete');
        break;
      case 'finish_neutral_spare_flowey':
        this.flags.floweyEndChoice = 'spared';
        this.memory.recordChoice({
          id: 'flowey_end_choice',
          option: 'spared',
          eventId: 'post_omega_flowey_choice',
          consequences: ['flowey_end:spared'],
        });
        if (classifyAct5Route(this.flags) === 'neutral') {
          const alreadyLocked = Boolean(this.memory.getLockedNeutralEnding(this.flags));
          const prevClears = getNeutralClearCount();
          const res = this.memory.resolveAndLockNeutralEnding(this.flags, prevClears);
          if (res && !alreadyLocked) {
            recordNeutralClear(res.id);
          }
          this.saveNow();
        }
        this.startCutscene('neutral_epilogue', 'neutral');
        break;
      case 'finish_neutral_kill_flowey':
        this.flags.floweyEndChoice = 'killed';
        this.memory.recordChoice({
          id: 'flowey_end_choice',
          option: 'killed',
          eventId: 'post_omega_flowey_choice',
          consequences: ['flowey_end:killed'],
        });
        if (classifyAct5Route(this.flags) === 'neutral') {
          const alreadyLocked = Boolean(this.memory.getLockedNeutralEnding(this.flags));
          const prevClears = getNeutralClearCount();
          const res = this.memory.resolveAndLockNeutralEnding(this.flags, prevClears);
          if (res && !alreadyLocked) {
            recordNeutralClear(res.id);
          }
          this.saveNow();
        }
        this.startCutscene('neutral_epilogue', 'neutral');
        break;
      case 'start_asriel_boss_battle':
        this.flags.asrielCheckpoint = true;
        this.stats.hp = this.stats.maxHp;
        this.saveNow();
        this.startBattle('asriel_boss', 'asriel_boss_complete');
        break;
      case 'start_genocide_chara_cutscene':
        this.flags.asgoreDefeated = true;
        this.startCutscene('genocide_chara', 'genocide');
        break;
      case 'start_surface_sunset_cutscene':
        this.flags.surfaceSunsetDone = true;
        this.startCutscene('surface_sunset', 'true_pacifist');
        break;
      case 'mosaic_step_sun':
        this.flags.ruinsMosaicSun = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mosaic_step_moon':
        this.flags.ruinsMosaicMoon = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'mosaic_step_star':
        this.flags.ruinsMosaicSolved = true;
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'collect_ruins_mosaic_reward':
        this.flags.ruinsMosaicRewardTaken = true;
        this.stats.gold += 35;
        if (this.inventory.length < 8) this.inventory.push('monster_candy');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'toggle_grillbys_jukebox':
        audio.playMusic(Math.random() > 0.5 ? 'town' : 'grillbys');
        audio.playPuzzleClick();
        break;
      // --- V3.2 SNOWDIN EXPANSION ACTIONS ---
      case 'mark_lib_book_history':
      case 'mark_lib_book_culture':
      case 'mark_lib_book_snowdin':
      case 'mark_lib_book_guard':
      case 'mark_lib_book_humor':
      case 'mark_lib_book_town_notes':
      case 'mark_lib_book_fable':
      case 'mark_lib_book_winter_note':
        this.flags.snowdinLibraryBooksRead = addCsvEntry(
          this.flags.snowdinLibraryBooksRead,
          action.replace('mark_lib_book_', '')
        );
        break;
      case 'mark_shop_shelf_seen':
        this.flags.snowdinShopShelfSeen = true;
        break;
      case 'mark_inn_book_seen':
        this.flags.snowdinInnBookSeen = true;
        break;
      case 'mark_glade_crack_seen':
        this.flags.snowdinGladeCrackSeen = true;
        break;
      case 'snowdin_fish_cast': {
        const catchItem = rollFishingCatch(this.flags);
        this.flags.snowdinFishCount = Number(this.flags.snowdinFishCount ?? 0) + 1;
        this.flags.snowdinFishLog = addCsvEntry(this.flags.snowdinFishLog, catchItem.id);
        if (catchItem.goldBonus > 0) this.stats.gold += catchItem.goldBonus;
        if (catchItem.kind === 'rare') this.flags.snowdinFishRareFound = true;
        if (catchItem.itemId && this.inventory.length < 8) {
          this.inventory.push(catchItem.itemId);
        }
        audio.playPuzzleClick();
        if (catchItem.kind === 'rare') audio.playSave();
        this.emitSnapshot();
        this.startDialogue([{ text: catchItem.text, voice: 'narrator' }]);
        break;
      }
      case 'take_river_cache':
        if (!this.flags.snowdinRiverCacheFound) {
          this.flags.snowdinRiverCacheFound = true;
          this.stats.gold += 10;
          if (this.inventory.length < 8) this.inventory.push('river_cocoa');
          audio.playHeal();
          this.emitSnapshot();
        }
        break;
      case 'take_glade_secret':
        if (!this.flags.snowdinGladeSecretFound) {
          this.flags.snowdinGladeSecretFound = true;
          this.stats.gold += 15;
          if (this.inventory.length < 8) this.inventory.push('frost_cookie');
          audio.playSave();
          this.emitSnapshot();
        }
        break;
      // --- 5 NEW ZACK PUZZLES ---
      case 'zp_wind_hint':
        if (!this.flags.zpWindSolved) bumpHintLevel(this.flags, 'zpWindHints');
        break;
      case 'zp_dial_hint':
        if (!this.flags.zpDialSolved) bumpHintLevel(this.flags, 'zpDialHints');
        break;
      case 'zp_ice_hint':
        if (!this.flags.zpIceSolved) bumpHintLevel(this.flags, 'zpIceHints');
        break;
      case 'zp_bell_hint':
        if (!this.flags.zpBellSolved) bumpHintLevel(this.flags, 'zpBellHints');
        break;
      case 'zp_scale_hint':
        if (!this.flags.zpScaleSolved) bumpHintLevel(this.flags, 'zpScaleHints');
        break;
      case 'zp_wind_turn_a':
      case 'zp_wind_turn_b':
      case 'zp_wind_turn_c':
      case 'zp_wind_turn_d': {
        if (this.flags.zpWindSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* Os cata-ventos já estão travados na posição final.', voice: 'narrator' }]);
          break;
        }
        const key =
          action === 'zp_wind_turn_a'
            ? 'zpWindA'
            : action === 'zp_wind_turn_b'
              ? 'zpWindB'
              : action === 'zp_wind_turn_c'
                ? 'zpWindC'
                : 'zpWindD';
        const nextVal = (Number(this.flags[key] ?? 0) + 1) % 4;
        this.flags[key] = nextVal;
        const label = action.slice(-1).toUpperCase();
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          { text: `* Cata-vento ${label} girou para: ${WIND_LABELS[nextVal as 0 | 1 | 2 | 3]}.`, voice: 'narrator' },
        ]);
        break;
      }
      case 'zp_wind_submit': {
        if (this.flags.zpWindSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* A Bússola dos Ventos já está destravada.', voice: 'narrator' }]);
          break;
        }
        this.flags.zpWindAttempts = Number(this.flags.zpWindAttempts ?? 0) + 1;
        const res = evaluateWindCompass(
          Number(this.flags.zpWindA ?? 0),
          Number(this.flags.zpWindB ?? 0),
          Number(this.flags.zpWindC ?? 2),
          Number(this.flags.zpWindD ?? 3)
        );
        if (res === 'normal' || res === 'alt') {
          this.flags.zpWindSolved = true;
          this.flags.zpWindAltSolved = res === 'alt';
          this.stats.gold += res === 'alt' ? 25 : 15;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue(
            res === 'alt'
              ? [
                  { text: '* CLACK! A engrenagem gira inteira ao contrário — mas destrava mesmo assim!', voice: 'narrator' },
                  { text: '* ...ESPERA?! Você calibrou pro vento invertido e FUNCIONOU?! Tecnicamente você superou meu projeto! (+25G)', speaker: 'Zack', portrait: 'zack_shocked', voice: 'zack' },
                ]
              : [
                  { text: '* CLACK! Todos os quatro cata-ventos travam em harmonia! (+15G)', voice: 'narrator' },
                  { text: '* EXCELENTE DEDUÇÃO! O vento da floresta reconheceu sua estratégia!', speaker: 'Zack', portrait: 'zack_happy', voice: 'zack' },
                ]
          );
        } else {
          audio.playCancel();
          this.startDialogue([
            { text: '* Nada encaixou ainda. Revise as pistas na placa — ou peça uma dica discreta ao Zack!', voice: 'narrator' },
          ]);
        }
        break;
      }
      case 'zp_dial_turn_1':
      case 'zp_dial_turn_2':
      case 'zp_dial_turn_3': {
        if (this.flags.zpDialSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* O Cofre da Patrulha já está aberto.', voice: 'narrator' }]);
          break;
        }
        const key = action === 'zp_dial_turn_1' ? 'zpDial1' : action === 'zp_dial_turn_2' ? 'zpDial2' : 'zpDial3';
        const nextVal = (Number(this.flags[key] ?? 0) + 1) % 3;
        this.flags[key] = nextVal;
        const num = action.slice(-1);
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          { text: `* Disco ${num} virou para: ${DIAL_EMBLEMS[nextVal]}.`, voice: 'narrator' },
        ]);
        break;
      }
      case 'zp_dial_submit': {
        if (this.flags.zpDialSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* O cofre já foi destravado.', voice: 'narrator' }]);
          break;
        }
        this.flags.zpDialAttempts = Number(this.flags.zpDialAttempts ?? 0) + 1;
        if (evaluatePatrolVault(Number(this.flags.zpDial1 ?? 1), Number(this.flags.zpDial2 ?? 2), Number(this.flags.zpDial3 ?? 0))) {
          this.flags.zpDialSolved = true;
          this.stats.gold += 20;
          if (this.inventory.length < 8) this.inventory.push('frost_cookie');
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([
            { text: '* CLICK! O Cofre da Patrulha se abre com um tilintar metálico (+20G e Biscoito de Geada)!', voice: 'narrator' },
            { text: '* AHAHA! Nenhuma dedução escapa de uma dupla de respeitáveis estrategistas!', speaker: 'Zack', portrait: 'zack_proud', voice: 'zack' },
          ]);
        } else {
          audio.playCancel();
          this.startDialogue([
            { text: '* A trava não cedeu. Confira novamente onde cada símbolo NÃO pode ficar.', voice: 'narrator' },
          ]);
        }
        break;
      }
      case 'zp_ice_step_1':
      case 'zp_ice_step_2':
      case 'zp_ice_step_3':
      case 'zp_ice_step_4':
      case 'zp_ice_step_5':
      case 'zp_ice_step_6': {
        if (this.flags.zpIceSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* Todas as placas de gelo estão firmes e acesas.', voice: 'narrator' }]);
          break;
        }
        const pad = Number(action.slice(-1));
        const cur = parseIcePath(this.flags.zpIcePath);
        const res = stepIcePad(cur, pad);
        if (res.status === 'already') {
          this.startDialogue([{ text: '* Essa placa já está acesa na rota atual!', voice: 'narrator' }]);
        } else if (res.status === 'invalid') {
          this.flags.zpIceAttempts = Number(this.flags.zpIceAttempts ?? 0) + 1;
          this.flags.zpIcePath = '';
          audio.playCancel();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([
            { text: '* O gelo estala! Movimento inválido — a rota reiniciou para você tentar de novo.', voice: 'narrator' },
          ]);
        } else if (res.status === 'added') {
          this.flags.zpIcePath = res.nextPath.join('-');
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
        } else {
          this.flags.zpIcePath = res.nextPath.join('-');
          this.flags.zpIceSolved = true;
          this.flags.zpIceAltSolved = res.status === 'solved_alt';
          this.stats.gold += res.status === 'solved_alt' ? 25 : 15;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue(
            res.status === 'solved_alt'
              ? [
                  { text: '* CRACK-CLING! Você completou todas as 6 pedras pela saída norte espelhada! (+25G)', voice: 'narrator' },
                  { text: '* EI!! Eu nem desenhei esse caminho no meu caderno — mas funcionou perfeito! Pontos extras de estilo!', speaker: 'Zack', portrait: 'zack_shocked', voice: 'zack' },
                ]
              : [
                  { text: '* Todas as 6 placas brilham em azul vivo! (+15G)', voice: 'narrator' },
                  { text: '* Equilíbrio impecável! Nem um passo em falso!', speaker: 'Zack', portrait: 'zack_happy', voice: 'zack' },
                ]
          );
        }
        break;
      }
      case 'zp_ice_reset':
        if (this.flags.zpIceSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* A Rota do Gelo Fino já está concluída.', voice: 'narrator' }]);
          break;
        }
        this.flags.zpIcePath = '';
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([{ text: '* As placas de gelo foram reiniciadas.', voice: 'narrator' }]);
        break;
      case 'zp_bell_cyan':
      case 'zp_bell_gold':
      case 'zp_bell_red':
      case 'zp_bell_green': {
        if (this.flags.zpBellSolved || isSnowdinGenocide(this.flags)) {
          audio.playPuzzleClick();
          this.startDialogue([{ text: '* O sino vibra com um som claro e alegre.', voice: 'narrator' }]);
          break;
        }
        const color = action.replace('zp_bell_', '') as BellColor;
        const res = stepBellSequence(Number(this.flags.zpBellStep ?? 0), color);
        if (res.status === 'wrong') {
          this.flags.zpBellAttempts = Number(this.flags.zpBellAttempts ?? 0) + 1;
          this.flags.zpBellStep = 0;
          audio.playCancel();
          this.startDialogue([
            { text: '* DONG! Fora da melodia do verso. A sequência voltou ao início — sem problema!', voice: 'narrator' },
          ]);
        } else if (res.status === 'progress') {
          this.flags.zpBellStep = res.nextStep;
          audio.playPuzzleClick();
          this.startDialogue([{ text: `* Plim! (${res.nextStep}/5 notas alinhadas.)`, voice: 'narrator' }]);
        } else {
          this.flags.zpBellStep = 5;
          this.flags.zpBellSolved = true;
          this.stats.gold += 20;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([
            { text: '* A melodia inteira ressoa pelos pinheiros de Snowdin! (+20G)', voice: 'narrator' },
            { text: '* QUE RITMO! Dá até pra usar como toque oficial de marcha da Guarda Real!', speaker: 'Zack', portrait: 'zack_happy', voice: 'zack' },
          ]);
        }
        break;
      }
      case 'zp_crate_blue':
      case 'zp_crate_orange':
      case 'zp_crate_white': {
        if (this.flags.zpScaleSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* As caixas já equilibram a balança perfeitamente.', voice: 'narrator' }]);
          break;
        }
        const bit = action === 'zp_crate_blue' ? 1 : action === 'zp_crate_orange' ? 2 : 4;
        const cur = Number(this.flags.zpScaleMask ?? 0);
        const next = cur ^ bit;
        this.flags.zpScaleMask = next;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          { text: `* Peso atual na balança: ${computeScaleWeight(next, Boolean(this.flags.zpScaleSnow))} (alvo: 6).`, voice: 'narrator' },
        ]);
        break;
      }
      case 'zp_scale_toggle_snow':
        if (this.flags.zpScaleSolved || isSnowdinGenocide(this.flags)) break;
        this.flags.zpScaleSnow = !this.flags.zpScaleSnow;
        audio.playPuzzleClick();
        this.startDialogue([
          {
            text: this.flags.zpScaleSnow
              ? `* Você compacta uma bola de neve (+1) no prato! Peso atual: ${computeScaleWeight(Number(this.flags.zpScaleMask ?? 0), true)}.`
              : `* Você retirou a bola de neve do prato. Peso atual: ${computeScaleWeight(Number(this.flags.zpScaleMask ?? 0), false)}.`,
            voice: 'narrator',
          },
        ]);
        break;
      case 'zp_scale_submit': {
        if (this.flags.zpScaleSolved || isSnowdinGenocide(this.flags)) {
          this.startDialogue([{ text: '* A Balança de Suprimentos já está equilibrada!', voice: 'narrator' }]);
          break;
        }
        this.flags.zpScaleAttempts = Number(this.flags.zpScaleAttempts ?? 0) + 1;
        const res = evaluateBalanceScale(Number(this.flags.zpScaleMask ?? 0), Boolean(this.flags.zpScaleSnow));
        if (res === 'solved_normal' || res === 'solved_alt') {
          this.flags.zpScaleSolved = true;
          this.flags.zpScaleAltSolved = res === 'solved_alt';
          this.stats.gold += res === 'solved_alt' ? 25 : 15;
          audio.playSave();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue(
            res === 'solved_alt'
              ? [
                  { text: '* A balança equilibra certinho com a ajuda da bola de neve! (+25G)', voice: 'narrator' },
                  { text: '* ...ESPERA AÍ! Você literalmente usou NEVE como contrapeso oficial?! ...Genial e absurdo ao mesmo tempo!', speaker: 'Zack', portrait: 'zack_shocked', voice: 'zack' },
                ]
              : [
                  { text: '* CLINK! A agulha da balança crava exatamente no centro! (+15G)', voice: 'narrator' },
                  { text: '* Precisão matemática digna de um capitão!', speaker: 'Zack', portrait: 'zack_proud', voice: 'zack' },
                ]
          );
        } else {
          audio.playCancel();
          this.startDialogue([
            {
              text:
                res === 'none'
                  ? '* A balança está vazia! Coloque caixas antes de testar.'
                  : res === 'under'
                    ? '* Leve demais! Ainda falta peso para atingir o alvo.'
                    : '* Pesado demais! A balança tombou para baixo.',
              voice: 'narrator',
            },
          ]);
        }
        break;
      }
      case 'complete_snowdin_training':
        if (!canUnlockSnowdinTraining(this.flags)) break;
        this.flags.snowdinTrainingDone = true;
        this.stats.hp = this.stats.maxHp;
        this.stats.gold += 40;
        audio.playSpare();
        this.emitSnapshot();
        break;
      case 'complete_temmie_rival':
        this.flags.temmieRivalDone = true;
        this.stats.gold += 25;
        audio.playSpare();
        this.emitSnapshot();
        break;
      case 'collect_temmie_museum_bonus':
        this.flags.temmieMuseumBonusTaken = true;
        this.stats.gold += 30;
        audio.playSpare();
        this.emitSnapshot();
        break;
      case 'lab_diag_step_1':
        this.flags.labDiag1 = true;
        if (this.flags.labDiag1 && this.flags.labDiag2 && this.flags.labDiag3) {
          this.flags.labDiagSolved = true;
          audio.playSpare();
        } else {
          audio.playPuzzleClick();
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'lab_diag_step_2':
        this.flags.labDiag2 = true;
        if (this.flags.labDiag1 && this.flags.labDiag2 && this.flags.labDiag3) {
          this.flags.labDiagSolved = true;
          audio.playSpare();
        } else {
          audio.playPuzzleClick();
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'lab_diag_step_3':
        this.flags.labDiag3 = true;
        if (this.flags.labDiag1 && this.flags.labDiag2 && this.flags.labDiag3) {
          this.flags.labDiagSolved = true;
          audio.playSpare();
        } else {
          audio.playPuzzleClick();
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'collect_lab_annex_cache':
        this.flags.labAnnexLootTaken = true;
        if (this.inventory.length < 8) this.inventory.push('legendary_hero');
        this.stats.gold += 50;
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'nh_flower_step_1':
        this.flags.nhFlower1 = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'nh_flower_step_2':
        this.flags.nhFlower2 = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'nh_flower_step_3':
        this.flags.nhFlower3 = true;
        if (this.flags.nhFlower1 && this.flags.nhFlower2 && this.flags.nhFlower3 && !this.flags.nhGardenSolved) {
          this.flags.nhGardenSolved = true;
          this.stats.hp = this.stats.maxHp;
          this.stats.gold += 50;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([
            {
              text: '* As três flores douradas cantam juntas em uma nota doce e nostálgica! Um vento cálido restaura totalmente o seu HP e revela +50G sob o canteiro!',
              voice: 'narrator',
            },
          ]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
        }
        break;
      case 'collect_nh_archive_reward':
        this.flags.nhArchiveRewardTaken = true;
        if (this.inventory.length < 8) this.inventory.push('starfait');
        this.stats.gold += 60;
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'echo_grotto_step_1':
        this.flags.wfEchoCrystal1 = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'echo_grotto_step_2':
        this.flags.wfEchoGrottoSolved = true;
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'collect_echo_grotto_reward':
        this.flags.wfEchoGrottoRewardTaken = true;
        this.stats.gold += 30;
        if (this.inventory.length < 8) this.inventory.push('sea_tea');
        audio.playHeal();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'napsta_house_rest':
        this.stats.hp = this.stats.maxHp;
        audio.playHeal();
        this.emitSnapshot();
        break;
      case 'toggle_napsta_music': {
        const nextIdx = (Number(this.flags.napstaTrackIdx ?? 0) + 1) % 3;
        this.flags.napstaTrackIdx = nextIdx;
        audio.playMusic(nextIdx === 0 ? 'waterfall' : nextIdx === 1 ? 'lab' : 'ruins');
        audio.playPuzzleClick();
        break;
      }
      // --- V3.4 WATERFALL EXPANSION ACTIONS ---
      case 'wf_shyren_harmonize':
        this.flags.wfShyrenSpecialDone = true;
        this.flags.wfShyrenOutcome = 'harmonized';
        this.flags.wfShyrenConfidence = 100;
        this.flags.waterfallSparesCount += 1;
        this.flags.sparesCount += 1;
        recordFate(this.flags, 'shyren', 'spared');
        if (this.inventory.length < 8) this.inventory.push('shyren_ticket');
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'wf_shyren_spare_calm':
        this.flags.wfShyrenSpecialDone = true;
        this.flags.wfShyrenOutcome = 'spared';
        this.flags.wfShyrenConfidence = 80;
        this.flags.waterfallSparesCount += 1;
        this.flags.sparesCount += 1;
        recordFate(this.flags, 'shyren', 'spared');
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'wf_shyren_genocide_flee':
        this.flags.wfShyrenSpecialDone = true;
        this.flags.wfShyrenOutcome = 'fled';
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'wf_shyren_start_battle':
        this.startBattle('shyren', 'wf_shyren_special_battle_complete');
        break;
      case 'wf_river_board_boat':
        this.flags.wfRiverVisited = true;
        this.flags.wfRiverIntroSeen = true;
        this.wfBoat = createRiverBoatState();
        this.playerX = this.wfBoat.x - 8;
        this.playerY = this.wfBoat.y - 10;
        this.wfRiverPoiCooldown = 0.6;
        audio.playConfirm();
        break;
      case 'wf_river_lane_0':
      case 'wf_river_lane_1':
      case 'wf_river_lane_2': {
        const lane = Number(action.slice(-1));
        this.flags.wfRiverVisited = true;
        this.flags.wfRiverCrossed = true;
        this.flags.wfRiverBoatLane = lane;
        if (lane === 2) {
          this.flags.wfRiverSecretFound = true;
        }
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'wf_river_claim_pearl':
        if (!this.flags.wfRiverPearlTaken) {
          this.flags.wfRiverPearlTaken = true;
          if (this.inventory.length < 8) this.inventory.push('river_pearl');
          this.stats.gold += 20;
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      case 'wf_maze_claim_secret':
        if (!this.flags.wfMazeSecretFound) {
          this.flags.wfMazeSecretFound = true;
          this.stats.gold += 35;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      case 'wf_maze_flip_0':
      case 'wf_maze_flip_1':
      case 'wf_maze_flip_2':
      case 'wf_maze_flip_3':
      case 'wf_maze_flip_4':
      case 'wf_maze_flip_5': {
        const idx = Number(action.slice(-1));
        this.flags.wfMazeVisited = true;
        const nextMaze = toggleMazeMushroom(Number(this.flags.wfMazeLitMask ?? 0), idx);
        this.flags.wfMazeLitMask = nextMaze.mask;
        if (nextMaze.pathRevealed && !this.flags.wfMazeSolved) {
          this.flags.wfMazeSolved = true;
          this.flags.wfTemmieShortcutFound = true;
          audio.playSpare();
          this.dialogueQueue.push({
            text: '* Os cogumelos-lanterna ressoam juntos! A neblina nordeste cedeu e a saída para a Vila Temmie está aberta!',
            voice: 'narrator',
          });
        } else {
          audio.playPuzzleClick();
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'wf_secret_flip_1':
      case 'wf_secret_flip_2':
      case 'wf_secret_flip_3': {
        const n = Number(action.slice(-1));
        const key = n === 1 ? 'wfSecretSwitch1' : n === 2 ? 'wfSecretSwitch2' : 'wfSecretSwitch3';
        this.flags[key] = !this.flags[key];
        this.flags.wfSecretChamberFound = true;
        if (isSecretChamberPuzzleComplete(this.flags) && !this.flags.wfSecretPuzzleSolved) {
          this.flags.wfSecretPuzzleSolved = true;
          audio.playSpare();
          this.dialogueQueue.push({
            text: '* As três runas ressoam em uníssono! O selo d\'água se abre sobre o altar revelando o Chá do Eco!',
            voice: 'narrator',
          });
        } else {
          audio.playPuzzleClick();
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      }
      case 'wf_secret_mark_bonus':
        this.flags.wfSecretBonusFound = true;
        this.flags.wfSecretChamberFound = true;
        break;
      case 'wf_secret_claim_tea':
        this.flags.wfSecretChamberFound = true;
        if (!this.flags.wfSecretTeaTaken) {
          this.flags.wfSecretTeaTaken = true;
          if (this.inventory.length < 8) this.inventory.push('echo_tea');
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      case 'wf_read_insc_0':
      case 'wf_read_insc_1':
      case 'wf_read_insc_2':
      case 'wf_read_insc_3':
      case 'wf_read_insc_4':
      case 'wf_read_insc_5': {
        const bit = Number(action.slice(-1));
        this.flags.wfInscriptionsReadMask = Number(this.flags.wfInscriptionsReadMask ?? 0) | (1 << bit);
        break;
      }
      case 'wf_chase_seg2_complete':
        this.flags.wfChaseSeg2Done = true;
        break;
      case 'wf_chase_seg3_complete':
        this.flags.wfChaseSeg3Done = true;
        break;
      case 'wf_chase_seg4_complete':
        this.flags.wfChaseSeg4Done = true;
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'wf_chase_claim_secret':
        if (!this.flags.wfChaseSecretFound) {
          this.flags.wfChaseSecretFound = true;
          this.stats.gold += 30;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      case 'wf_chase_mark_hide':
        this.flags.wfChaseHidesUsed = Number(this.flags.wfChaseHidesUsed ?? 0) + 1;
        break;
      case 'wf_chase_mark_rock':
        this.flags.wfChaseRockDodged = true;
        break;
      case 'wf_chase_complete':
        this.flags.wfChaseRavineDone = true;
        if (routeTone(this.flags) === 'pacifist' && this.flags.blueWaterfallTalked) {
          this.flags.wfChaseBlueMomentSeen = true;
        }
        this.rooms = buildAllRooms(this.flags);
        break;
      case 'wf_snail_start_live_race':
        this.flags.wfSnailFarmVisited = true;
        this.wfSnailRace = createSnailRaceState();
        audio.playConfirm();
        break;
      case 'wf_read_echo_0':
      case 'wf_read_echo_1':
      case 'wf_read_echo_2':
      case 'wf_read_echo_3':
      case 'wf_read_echo_4': {
        const bit = Number(action.slice(-1));
        this.flags.wfEchoMemoriesReadMask = Number(this.flags.wfEchoMemoriesReadMask ?? 0) | (1 << bit);
        break;
      }
      case 'wf_blook_link_tape':
        this.flags.wfBlookTapeLinked = true;
        audio.playPuzzleClick();
        break;
      case 'wf_shyren_retry_battle':
        this.startBattle('shyren', 'wf_shyren_special_battle_complete');
        break;
      case 'wf_uh_invite_go':
        this.flags.wfUhInviteChoice = 'lets_go';
        break;
      case 'wf_uh_invite_close':
        this.flags.wfUhInviteChoice = 'close_friends';
        break;
      case 'wf_uh_invite_tease':
        this.flags.wfUhInviteChoice = 'blue_nervous';
        break;
      case 'wf_enter_undyne_house':
        if (isUndyneHouseUnlocked(this.flags)) {
          this.flags.wfUndyneHouseUnlocked = true;
          this.flags.wfUhWalkTalkDone = true;
          this.roomId = 'waterfall_undyne_house';
          this.playerX = 168;
          this.playerY = 196;
          this.facing = 'up';
          this.rooms = buildAllRooms(this.flags);
          audio.playMusic('undyne_house');
          if (!this.flags.wfUhArrivalSeen && !this.flags.wfUndyneHouseVisited) {
            this.flags.wfUhArrivalSeen = true;
            this.startEventDialogue('wf_undyne_house_arrival');
          }
        }
        break;
      case 'wf_uh_grant_bedroom':
        this.flags.wfUhArrivalSeen = true;
        this.flags.wfUhBedroomAllowed = true;
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'wf_uh_start_mg1':
        this.wfUhPrecision = createPrecisionGameState();
        audio.playConfirm();
        break;
      case 'wf_uh_start_mg2':
        this.wfUhCooking = createCookingGameState();
        audio.playConfirm();
        break;
      case 'wf_uh_start_mg3_blue':
        this.flags.wfUhMg3BlueJoined = true;
        this.wfUhTeam = createTeamTrainingState(true);
        audio.playConfirm();
        break;
      case 'wf_uh_start_mg3_solo':
        this.wfUhTeam = createTeamTrainingState(false);
        audio.playConfirm();
        break;
      case 'wf_uh_mark_blue_undyne_talk':
        this.flags.wfUhBlueUndyneTalkDone = true;
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      case 'wf_uh_final_fun':
      case 'wf_uh_final_close':
      case 'wf_uh_final_return':
      case 'wf_uh_final_food': {
        const picked = action.replace('wf_uh_final_', '') as 'fun' | 'close' | 'return' | 'food';
        this.flags.wfUhFinalChoice = picked;
        this.flags.wfUndyneHouseVisited = true;
        this.flags.wfUndyneHouseActivityDone = true;
        this.flags.wfUndyneHouseOutcome =
          this.flags.wfUhMg2BlueSaved
            ? 'blue_saved_dinner'
            : this.flags.wfUhMg2Tier === 'excellent'
            ? 'surprising_feast'
            : 'chaos_fun';
        const delta = computeUndyneHouseBondDelta(this.flags, this.flags.wfUndyneHouseOutcome);
        if (delta > 0) {
          this.flags.blueUndyneBond += delta;
          this.flags.wfUndyneHouseBondGranted = true;
        }
        this.memory.markFriskUndyneTrust('trusted', 'undyne_house_hangout_completed', this.flags);
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      }
      case 'wf_uh_choice_chaos':
      case 'wf_uh_choice_feast':
      case 'wf_uh_choice_blue': {
        const outcome = action.endsWith('chaos')
          ? 'chaos_fun'
          : action.endsWith('feast')
          ? 'surprising_feast'
          : 'blue_saved_dinner';
        this.flags.wfUndyneHouseVisited = true;
        this.flags.wfUndyneHouseActivityDone = true;
        this.flags.wfUndyneHouseOutcome = outcome;
        const delta = computeUndyneHouseBondDelta(this.flags, outcome);
        if (delta > 0) {
          this.flags.blueUndyneBond += delta;
          this.flags.wfUndyneHouseBondGranted = true;
        }
        this.memory.markFriskUndyneTrust('trusted', 'undyne_house_hangout_completed', this.flags);
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.emitSnapshot();
        break;
      }
      case 'wf_uh_mark_bedroom':
        this.flags.wfUndyneHouseBedroomSeen = true;
        break;
      case 'wf_uh_mark_guard_corner':
        this.flags.wfUndyneHouseGuardCornerSeen = true;
        break;
      // =========================================================================
      // HOTLAND V3.5 & CORE EXPANSION ACTIONS
      // =========================================================================
      case 'hl_foundry_valve_0':
      case 'hl_foundry_valve_1':
      case 'hl_foundry_valve_2':
      case 'hl_foundry_valve_3': {
        const idx = Number(action.slice(-1));
        if (this.flags.hlFoundryValvesSolved) {
          this.startDialogue([{ text: '* As válvulas já estão estabilizadas.', voice: 'narrator' }]);
          break;
        }
        const res = advanceOrderPuzzle(Number(this.flags.hlFoundryValveStep ?? 0), idx, FOUNDRY_VALVE_ORDER);
        this.flags.hlFoundryValveStep = res.nextStep;
        if (res.solved) {
          this.flags.hlFoundryValvesSolved = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* PSHHHH! Todas as 4 válvulas aliviaram! A comporta leste abriu!', voice: 'narrator' }]);
        } else if (res.reset) {
          audio.playCancel();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: `* A válvula ${FOUNDRY_VALVE_NAMES[idx]} apitou fora de ordem! Pressão reiniciada (Gama → Alfa → Delta → Beta).`, voice: 'narrator' }]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: `* Válvula ${FOUNDRY_VALVE_NAMES[idx]} girada! (${res.nextStep}/4)`, voice: 'narrator' }]);
        }
        break;
      }
      case 'hl_foundry_plat_bonus':
        if (!this.flags.hlFoundryPlatformsCleared) {
          this.flags.hlFoundryPlatformsCleared = true;
          this.stats.gold += 35;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([{ text: '* Você encontrou uma reserva térmica: +35G!', voice: 'narrator' }]);
        }
        break;
      case 'hl_save_foundry':
      case 'hl_save_market':
        this.stats.hp = this.stats.maxHp;
        this.saveNow();
        audio.playSave();
        this.emitSnapshot();
        this.startDialogue([{ text: `* (HP totalmente restaurado. Jogo salvo em ${this.rooms[this.roomId]?.name ?? 'Hotland'}.)`, voice: 'narrator' }]);
        break;
      case 'hl_foundry_divert':
        this.flags.hlFoundryFlowDiverted = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([{ text: '* Fluxo térmico desviado! Agora você pode desligar as duas turbinas com segurança.', voice: 'narrator' }]);
        break;
      case 'hl_foundry_machine_a':
      case 'hl_foundry_machine_b':
        if (!this.flags.hlFoundryFlowDiverted) {
          audio.playCancel();
          this.startDialogue([{ text: '* Quente demais! Desvie o fluxo na alavanca ao norte antes de desligar as turbinas.', voice: 'narrator' }]);
          break;
        }
        if (action.endsWith('_a')) this.flags.hlFoundryMachineAOff = true;
        else this.flags.hlFoundryMachineBOff = true;
        if (this.flags.hlFoundryMachineAOff && this.flags.hlFoundryMachineBOff) {
          this.flags.hlFoundryMachinesSolved = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* As duas turbinas silenciaram! A passagem até o desafio das caixas abriu!', voice: 'narrator' }]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* Turbina desligada! Falta apenas a outra.', voice: 'narrator' }]);
        }
        break;
      case 'hl_transport_flip_dir':
        this.flags.hlTransportConveyorDir = Number(this.flags.hlTransportConveyorDir ?? 0) === 1 ? 0 : 1;
        this.flags.hlTransportHubSolved = true;
        audio.playPuzzleClick();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([{ text: `* Sentido das esteiras invertido: ${this.flags.hlTransportConveyorDir === 1 ? 'OESTE ←' : 'LESTE →'}!`, voice: 'narrator' }]);
        break;
      case 'hl_transport_crates_reset':
        this.hlCrates = getDefaultTransportCrates();
        audio.playCancel();
        this.startDialogue([{ text: '* Caixas reposicionadas no ponto inicial.', voice: 'narrator' }]);
        break;
      case 'hl_transport_elev_0':
      case 'hl_transport_elev_1':
      case 'hl_transport_elev_2': {
        const idx = Number(action.slice(-1));
        if (this.flags.hlTransportElevSolved) {
          this.startDialogue([{ text: '* Os elevadores já estão sincronizados.', voice: 'narrator' }]);
          break;
        }
        const res = advanceOrderPuzzle(Number(this.flags.hlTransportElevStep ?? 0), idx, TRANSPORT_ELEV_ORDER);
        this.flags.hlTransportElevStep = res.nextStep;
        if (res.solved) {
          this.flags.hlTransportElevSolved = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* DING! Elevadores sincronizados! O Distrito Comercial está logo à frente!', voice: 'narrator' }]);
        } else if (res.reset) {
          audio.playCancel();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* Desalinhado! Ordem certa: Centro → Norte → Sul.', voice: 'narrator' }]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: `* Painel sincronizado! (${res.nextStep}/3)`, voice: 'narrator' }]);
        }
        break;
      }
      case 'hl_art_easel_open':
        this.hlArtCanvas = createArtCanvasState();
        audio.playConfirm();
        break;
      case 'hl_art_pick_harmony':
      case 'hl_art_pick_bold':
      case 'hl_art_pick_abstract': {
        const arc = action.endsWith('harmony') ? 'harmony' : action.endsWith('bold') ? 'bold' : 'abstract';
        this.flags.hlArtArcChoice = arc;
        this.flags.hlArtTalkMask = Number(this.flags.hlArtTalkMask ?? 0) | 7;
        audio.playSpare();
        this.startDialogue([
          {
            speaker: 'Luma',
            portrait: 'luma',
            voice: 'monster',
            text:
              arc === 'harmony'
                ? '* Harmonia entre quente e frio... acho que o Téo e eu finalmente concordamos em algo!'
                : arc === 'bold'
                  ? '* Ousadia vulcânica! O Téo tá radiante... e até que vai chamar atenção.'
                  : '* Abstrato! Cada visitante leva sua própria história pra casa.',
          },
        ]);
        break;
      }
      case 'hl_art_snack':
        if (!this.flags.hlArtPrizeTaken) {
          this.startDialogue([{ text: '* Complete uma pintura no cavalete primeiro para ganhar o lanche do clube!', voice: 'narrator' }]);
        } else if (this.flags['hlArtSnackTaken']) {
          this.startDialogue([{ text: '* A cesta de biscoitos já está vazia — mas o cheiro de canela ainda paira no estúdio.', voice: 'narrator' }]);
        } else if (this.inventory.length < 8) {
          this.flags['hlArtSnackTaken'] = true;
          this.inventory.push('art_canvas_snack');
          audio.playHeal();
          this.emitSnapshot();
          this.startDialogue([{ text: '* Você pegou um Macaron de Neon! (+26 HP)', voice: 'narrator' }]);
        } else {
          this.startDialogue([{ text: '* Sua mochila está cheia no momento.', voice: 'narrator' }]);
        }
        break;
      case 'hl_blue_cookie_talk':
      case 'hl_cookie_buy_menu':
      case 'hl_cookie_topics_menu':
      case 'hl_cookie_topics_menu_2':
        if (!isHotlandBlueCookieEligible(this.flags)) {
          this.startDialogue([{ text: '* A banca não está aberta agora.', voice: 'narrator' }]);
          break;
        }
        this.startEventDialogue(action);
        break;
      case 'hl_cookie_buy_choc':
      case 'hl_cookie_buy_cinnamon':
      case 'hl_cookie_buy_star': {
        if (!isHotlandBlueCookieEligible(this.flags)) {
          this.startDialogue([{ text: '* A banca não está aberta agora.', voice: 'narrator' }]);
          break;
        }
        const flavorId = action.replace('hl_cookie_buy_', '');
        const flavor = BLUE_COOKIE_FLAVORS.find((f) => f.id === flavorId) ?? BLUE_COOKIE_FLAVORS[0];
        if (this.stats.gold < flavor.price) {
          this.startDialogue([{ speaker: 'Blue', portrait: 'blue_calm', voice: 'blue', text: `* Ops, falta ouro (${flavor.price}G). Volta quando tiver trocado — ou só vem conversar!` }]);
          break;
        }
        if (this.inventory.length >= 8) {
          this.startDialogue([{ speaker: 'Blue', portrait: 'blue_calm', voice: 'blue', text: '* Sua mochila tá lotada, pivete! Abre um espacinho antes.' }]);
          break;
        }
        this.stats.gold -= flavor.price;
        this.inventory.push(flavor.itemId);
        this.flags.hlCookieBoughtCount = Number(this.flags.hlCookieBoughtCount ?? 0) + 1;
        audio.playSpare();
        this.emitSnapshot();
        this.startDialogue([
          {
            speaker: 'Blue',
            portrait: 'blue_smirk',
            voice: 'blue',
            text: `* Boa escolha! "${flavor.name}" — ${flavor.note}. Mais um passo pro Zack recuperar o armário!`,
            choices: [
              { label: 'Comprar outro', triggerAction: 'hl_cookie_buy_menu' },
              { label: 'Conversar mais', triggerAction: 'hl_cookie_topics_menu' },
              { label: 'Valeu, Blue!' },
            ],
          },
        ]);
        break;
      }
      case 'hl_cookie_decline':
        this.flags.hlCookieDeclined = true;
        this.startDialogue([{ speaker: 'Blue', portrait: 'blue_calm', voice: 'blue', text: '* Tranquilo! Se mudar de ideia, tô por aqui roendo um de estrela.' }]);
        break;
      case 'hl_cookie_topic_0':
      case 'hl_cookie_topic_1':
      case 'hl_cookie_topic_2':
      case 'hl_cookie_topic_3':
      case 'hl_cookie_topic_4':
      case 'hl_cookie_topic_5':
      case 'hl_cookie_topic_6': {
        const bit = Number(action.slice(-1));
        this.flags.hlCookieTopicsMask = Number(this.flags.hlCookieTopicsMask ?? 0) | (1 << bit);
        this.startEventDialogue(action);
        break;
      }
      case 'hl_blue_walk_accept':
        if (!isHotlandBlueWalkEligible(this.flags)) break;
        this.flags.hlBlueWalkOffered = true;
        this.flags.hlBlueWalkActive = true;
        this.flags.hlBlueWalkDeclined = false;
        this.hlBlueHotlandWalk = createBlueHotlandWalkState(200, 96);
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          {
            speaker: 'Blue',
            portrait: 'blue_smirk',
            voice: 'blue',
            text: '* Fechado! Vem caminhando comigo até o canto leste da passarela — eu conheço um atalho bom até o Grillby’s!',
          },
        ]);
        break;
      case 'hl_blue_walk_go_grillbys':
        if (!this.flags.hlBlueWalkActive) break;
        this.hlBlueHotlandWalk = null;
        this.mode = 'overworld';
        audio.playSpare();
        this.transitionToRoom('snowdin_grillbys', 164, 196, 'up');
        break;
      case 'hl_date_launch_selected_mg':
        this.mode = 'overworld';
        if (this.flags['datePrepActivity'] === 'spaghetti') {
          this.hlDatePasta = createDatePastaState();
        } else if (this.flags['datePrepActivity'] === 'mettaton') {
          this.hlDateMettaton = createDateMettatonState();
        } else {
          this.hlDateTea = createDateTeaState();
        }
        break;
      case 'hl_blue_walk_decline':
        this.flags.hlBlueWalkOffered = true;
        this.flags.hlBlueWalkDeclined = true;
        this.startDialogue([
          {
            speaker: 'Blue',
            portrait: 'blue_calm',
            voice: 'blue',
            text: '* Sem pressa, pivete. Fico mais um pouco olhando a lava. Me chama se mudar de ideia.',
          },
        ]);
        break;
      case 'hl_research_unlock':
        if (!this.flags.hlResearchDoorOpen) {
          this.flags.hlResearchDoorOpen = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
        }
        this.startEventDialogue('hl_research_unlock');
        break;
      case 'hl_research_cache':
        if (!this.flags.hlResearchKeyTaken && this.inventory.length < 8) {
          this.flags.hlResearchKeyTaken = true;
          this.inventory.push('core_coolant_tea');
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([{ text: '* Você achou um Chá Refrigerante do laboratório antigo! (+32 HP)', voice: 'narrator' }]);
        }
        break;
      case 'hl_energy_node_0':
      case 'hl_energy_node_1':
      case 'hl_energy_node_2':
      case 'hl_energy_node_3': {
        const idx = Number(action.slice(-1));
        if (this.flags.hlEnergyGridSolved) {
          this.startDialogue([{ text: '* A rede está 100% energizada!', voice: 'narrator' }]);
          break;
        }
        const nextMask = toggleEnergyNode(Number(this.flags.hlEnergyNodesMask ?? 0), idx);
        this.flags.hlEnergyNodesMask = nextMask;
        if (isEnergyGridSolved(nextMask)) {
          this.flags.hlEnergyGridSolved = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* BZZZZT! Todos os 4 nós brilharam em sincronia! A barreira do Estúdio de Notícias abriu!', voice: 'narrator' }]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
        }
        break;
      }
      case 'hl_energy_reset':
        this.flags.hlEnergyNodesMask = 0;
        this.flags.hlEnergyGridSolved = false;
        audio.playCancel();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([{ text: '* Nós de energia zerados.', voice: 'narrator' }]);
        break;
      case 'hl_musical_start':
        this.startMusicalShow();
        break;
      case 'hl_security_sensor':
        this.flags.hlSecuritySensorOff = true;
        if (this.flags.hlSecurityCrateDone) this.flags.hlSecuritySolved = true;
        audio.playSpare();
        this.rooms = buildAllRooms(this.flags);
        this.startDialogue([
          {
            text: this.flags.hlSecuritySolved
              ? '* Sensor desligado e caixa na placa! Saída liberada!'
              : '* Sensor de laser desligado! Agora empurre a caixa até a placa laranja.',
            voice: 'narrator',
          },
        ]);
        break;
      case 'hl_security_reset':
        this.hlCrates = getDefaultSecurityCrates();
        audio.playCancel();
        this.startDialogue([{ text: '* Caixa de segurança reiniciada.', voice: 'narrator' }]);
        break;
      case 'hl_core_cooling_0':
      case 'hl_core_cooling_1':
      case 'hl_core_cooling_2': {
        const idx = Number(action.slice(-1));
        if (this.flags.coreCoolingSolved) {
          this.startDialogue([{ text: '* Os dutos já foram purgados.', voice: 'narrator' }]);
          break;
        }
        const res = advanceOrderPuzzle(Number(this.flags.coreCoolingStep ?? 0), idx, CORE_COOLING_ORDER);
        this.flags.coreCoolingStep = res.nextStep;
        if (res.solved) {
          this.flags.coreCoolingSolved = true;
          audio.playSpare();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* Purga concluída! Um item térmico se soltou no canto leste!', voice: 'narrator' }]);
        } else if (res.reset) {
          audio.playCancel();
          this.rooms = buildAllRooms(this.flags);
          this.startDialogue([{ text: '* Ordem errada! Lembre-se: Leste → Oeste → Centro.', voice: 'narrator' }]);
        } else {
          audio.playPuzzleClick();
          this.rooms = buildAllRooms(this.flags);
        }
        break;
      }
      case 'hl_core_cooling_tea':
        if (this.flags.coreCoolingTeaTaken) {
          this.startDialogue([{ text: '* O suporte térmico já está vazio.', voice: 'narrator' }]);
        } else if (this.inventory.length < 8) {
          this.flags.coreCoolingTeaTaken = true;
          this.inventory.push('core_coolant_tea');
          audio.playHeal();
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
          this.startDialogue([{ text: '* Você pegou um Chá Criogênico do CORE! (+32 HP)', voice: 'narrator' }]);
        } else {
          this.startDialogue([{ text: '* Sua mochila está cheia no momento.', voice: 'narrator' }]);
        }
        break;
      case 'hl_date_start_tea':
        this.hlDateTea = createDateTeaState();
        break;
      case 'hl_date_start_pasta':
        this.hlDatePasta = createDatePastaState();
        break;
      case 'hl_date_start_mettaton':
        this.hlDateMettaton = createDateMettatonState();
        break;
    }
  }

  private finishArtCanvas(): void {
    if (!this.hlArtCanvas) return;
    const style = evaluateArtCanvas(this.hlArtCanvas);
    this.hlArtCanvas = null;
    this.flags.hlArtPaintingsDone = Number(this.flags.hlArtPaintingsDone ?? 0) + 1;
    this.flags.hlArtArcChoice = style;
    if (!this.flags.hlArtPrizeTaken) {
      this.flags.hlArtPrizeTaken = true;
      if (this.inventory.length < 8) this.inventory.push('art_canvas_snack');
    }
    audio.playSpare();
    this.rooms = buildAllRooms(this.flags);
    this.emitSnapshot();
    this.startDialogue([
      {
        speaker: 'Mina',
        portrait: 'mina',
        voice: 'monster',
        text:
          style === 'harmony'
            ? '* Uau! Que equilíbrio lindo! O Téo e a Luma finalmente abriram um sorriso!'
            : style === 'bold'
              ? '* Que explosão de cor! Essa obra tem a cara de Hotland!'
              : '* Adorei o abstrato! Dá pra ficar olhando por minutos!',
      },
    ]);
  }

  private finishDateMinigame(score: number, summary: string): void {
    const alreadyDone = Boolean(this.flags.blueUndyneDateDone);
    this.flags.hlDateMgDone = true;
    if (score > Number(this.flags.hlDateMgScore ?? 0)) this.flags.hlDateMgScore = score;
    const tier = getDateMgTier(score);
    this.flags.hlDateMgTier = tier;
    this.flags.blueUndyneDateDone = true;
    if (!alreadyDone) {
      this.flags.blueUndyneBond += tier === 'great' ? 3 : 2;
      if (this.inventory.length < 8) this.inventory.push('starfait');
    }
    audio.playSpare();
    this.rooms = buildAllRooms(this.flags);
    this.emitSnapshot();
    const tierLine =
      tier === 'great'
        ? '* DESEMPENHO ESPETACULAR! Undyne e Blue não pararam de rir o desafio inteiro!'
        : tier === 'fun'
          ? '* Ótimo ritmo! A noite no terraço ficou bem mais leve!'
          : '* Caótico do começo ao fim... mas exatamente do jeito deles!';
    const emotionalScene = getEventDialogue('blue_undyne_date_scene', this.flags);
    this.startDialogue([
      { text: `* ${summary}`, voice: 'narrator' },
      { text: tierLine, voice: 'narrator' },
      ...emotionalScene,
    ]);
  }

  private purchaseShopItem(itemId: string, price: number): void {
    const item = ITEMS[itemId];
    if (this.stats.gold < price) {
      this.startDialogue([{ text: `* Você não tem Ouro suficiente (${price}G). Seu Ouro atual: ${this.stats.gold}G.`, voice: 'narrator' }]);
      return;
    }
    if (this.inventory.length >= 8) {
      this.startDialogue([{ text: '* Seu inventário está cheio.', voice: 'narrator' }]);
      return;
    }
    this.stats.gold -= price;
    this.inventory.push(itemId);
    audio.playHeal();
    this.emitSnapshot();
    this.startDialogue([{ text: `* Você comprou ${item?.name ?? itemId}! (Ouro restante: ${this.stats.gold}G)`, voice: 'narrator' }]);
  }

  private purchaseBurgerpantsItem(itemId: string, normalPrice: number): void {
    if (routeTone(this.flags) === 'genocide') {
      const item = ITEMS[itemId];
      if (this.inventory.length >= 8) {
        this.startDialogue([
          {
            text: '* Seu inventário está cheio. Libere espaço para pegar mais suprimentos (custo 0G e estoque ilimitado).',
            voice: 'narrator',
          },
        ]);
        return;
      }
      this.inventory.push(itemId);
      audio.playHeal();
      this.emitSnapshot();
      this.startDialogue([
        {
          text: `* Você pegou ${item?.name ?? itemId} por 0G! (Estoque ilimitado · Ouro atual: ${this.stats.gold}G)`,
          voice: 'narrator',
        },
      ]);
      return;
    }
    this.purchaseShopItem(itemId, normalPrice);
  }

  private lootGenocideShopItem(shop: 'qc' | 'alley', itemId: string): void {
    const key = shop === 'qc' ? 'genoShopQcItemsTaken' : 'genoShopAlleyItemsTaken';
    const raw = typeof this.flags[key] === 'string' ? (this.flags[key] as string) : '';
    const current = raw ? raw.split(',').filter(Boolean) : [];
    if (current.includes(itemId)) {
      this.startDialogue([{ text: '* Não há mais nada desse item na prateleira.', voice: 'narrator' }]);
      return;
    }
    if (this.inventory.length >= 8) {
      this.startDialogue([{ text: '* Seu inventário está cheio.', voice: 'narrator' }]);
      return;
    }
    const item = ITEMS[itemId];
    current.push(itemId);
    this.flags[key] = current.join(',');
    this.inventory.push(itemId);
    audio.playHeal();
    this.emitSnapshot();
    this.startDialogue([{ text: `* Você pegou [${item?.name ?? itemId}] do balcão abandonado.`, voice: 'narrator' }]);
  }

  private lootGenocideShopGold(shop: 'qc' | 'alley'): void {
    const flagKey = shop === 'qc' ? 'genoShopQcGoldTaken' : 'genoShopAlleyGoldTaken';
    const amount = shop === 'qc' ? GENOCIDE_QC_SHOP.registerGold : GENOCIDE_ALLEY_SHOP.registerGold;
    if (this.flags[flagKey]) {
      this.startDialogue([{ text: '* O caixa já está completamente vazio.', voice: 'narrator' }]);
      return;
    }
    this.flags[flagKey] = true;
    this.stats.gold += amount;
    audio.playHeal();
    this.emitSnapshot();
    this.startDialogue([{ text: `* Você retirou ${amount}G do caixa registrador abandonado.`, voice: 'narrator' }]);
  }

  private saveNow(): void {
    this.flags.asrielLostSoulActsJson = this.memory.serializeLostSoulActsMap();
    this.memory.syncFromFlags(this.flags, this.roomId);
    const save: SaveData = {
      version: SAVE_SCHEMA_VERSION,
      slotId: this.activeSlot,
      roomId: this.roomId,
      x: Math.round(this.playerX),
      y: Math.round(this.playerY),
      facing: this.facing,
      stats: { ...this.stats },
      inventory: [...this.inventory],
      dimensionalBox: [...this.dimensionalBox],
      flags: { ...this.flags },
      memory: this.memory.getSnapshot(),
      playTimeSeconds: this.playTimeSeconds,
      savedAtIso: new Date().toISOString(),
    };
    writeSaveSlot(this.activeSlot, save);
  }

  private persistUndyneRetryFlag(value: boolean): void {
    this.flags.undyneUndyingDeathRegistered = value;
    const existing = loadSaveSlot(this.activeSlot);
    if (existing) {
      writeSaveSlot(this.activeSlot, {
        ...existing,
        flags: {
          ...existing.flags,
          undyneUndyingDeathRegistered: value,
        },
      });
    }
  }

  // Overworld Menu
  private updateMenu(): void {
    if (this.consumePress('cancel') || this.consumePress('menu')) {
      if (this.menu.tab === 'item' && this.menu.itemSubMode === 'confirm_drop') {
        this.menu.itemSubMode = 'actions';
        this.menu.itemActionIdx = 1;
        audio.playCancel();
      } else if (this.menu.tab === 'item' && this.menu.itemSubMode === 'actions') {
        this.menu.itemSubMode = 'list';
        this.menu.itemActionIdx = 0;
        audio.playCancel();
      } else if (this.menu.tab === 'box') {
        this.menu.tab = 'cell';
        this.menu.noticeText = '';
        audio.playCancel();
      } else if (this.menu.tab !== 'root') {
        this.menu.tab = 'root';
        this.menu.noticeText = '';
        audio.playCancel();
      } else {
        this.mode = 'overworld';
        audio.playCancel();
        this.emitSnapshot();
      }
      return;
    }

    if (this.menu.tab === 'root') {
      const maxRoot = this.flags.torielPhoneReceived ? 3 : 2;
      if (this.consumePress('up')) {
        this.menu.rootIdx = (this.menu.rootIdx - 1 + maxRoot) % maxRoot;
        audio.playMoveCursor();
      }
      if (this.consumePress('down')) {
        this.menu.rootIdx = (this.menu.rootIdx + 1) % maxRoot;
        audio.playMoveCursor();
      }
      if (this.consumePress('confirm')) {
        audio.playConfirm();
        if (this.menu.rootIdx === 0) {
          this.menu.tab = 'item';
          this.menu.itemIdx = 0;
          this.menu.itemSubMode = 'list';
          this.menu.itemActionIdx = 0;
          this.menu.noticeText = '';
        } else if (this.menu.rootIdx === 1) {
          this.menu.tab = 'stat';
        } else if (this.flags.phoneUpgraded) {
          this.menu.tab = 'cell';
          this.menu.cellIdx = 0;
          this.menu.noticeText = '';
        } else {
          this.callTorielOnPhone();
        }
      }
    } else if (this.menu.tab === 'item') {
      if (this.inventory.length === 0) {
        this.menu.itemSubMode = 'list';
        return;
      }
      if (this.menu.itemSubMode === 'confirm_drop') {
        if (
          this.consumePress('left') ||
          this.consumePress('right') ||
          this.consumePress('up') ||
          this.consumePress('down')
        ) {
          this.menu.itemActionIdx = this.menu.itemActionIdx === 0 ? 1 : 0;
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          if (this.menu.itemActionIdx === 0) {
            const droppedItemId = this.inventory[this.menu.itemIdx];
            const dropRes = discardInventoryItem(this.inventory, this.menu.itemIdx);
            this.inventory = dropRes.nextInventory;
            if (droppedItemId) {
              const drops = this.parseDroppedItems();
              drops.push({
                id: `drop_${Date.now()}_${Math.floor(Math.random() * 999)}`,
                roomId: this.roomId,
                x: Math.round(this.playerX),
                y: Math.round(this.playerY + 4),
                itemId: droppedItemId,
              });
              this.flags.droppedItemsJson = JSON.stringify(drops);
            }
            this.menu.noticeText = `${dropRes.message} (ficou no chão!)`;
            if (this.menu.itemIdx >= this.inventory.length) {
              this.menu.itemIdx = Math.max(0, this.inventory.length - 1);
            }
            this.menu.itemSubMode = 'list';
            this.menu.itemActionIdx = 0;
            audio.playPuzzleClick();
            this.emitSnapshot();
          } else {
            this.menu.itemSubMode = 'actions';
            this.menu.itemActionIdx = 1;
            audio.playCancel();
          }
        }
        return;
      }

      if (this.menu.itemSubMode === 'actions') {
        if (this.consumePress('left') || this.consumePress('up')) {
          this.menu.itemActionIdx = (this.menu.itemActionIdx - 1 + 3) % 3;
          audio.playMoveCursor();
        }
        if (this.consumePress('right') || this.consumePress('down')) {
          this.menu.itemActionIdx = (this.menu.itemActionIdx + 1) % 3;
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          if (this.menu.itemActionIdx === 0) {
            const usedItemId = this.inventory[this.menu.itemIdx];
            const res = useInventoryItem(this.stats, this.inventory, this.menu.itemIdx);
            this.stats = res.nextStats;
            this.inventory = res.nextInventory;
            let msg = res.message;
            if (
              res.used &&
              ITEMS[usedItemId]?.type === 'heal' &&
              this.stats.weaponId === 'burnt_pan'
            ) {
              const boosted = Math.min(this.stats.maxHp, this.stats.hp + 4);
              if (boosted > this.stats.hp) {
                this.stats.hp = boosted;
                msg += ' (+4 HP Frigideira!)';
              }
            }
            this.menu.noticeText = msg;
            if (this.menu.itemIdx >= this.inventory.length) {
              this.menu.itemIdx = Math.max(0, this.inventory.length - 1);
            }
            this.menu.itemSubMode = 'list';
            this.menu.itemActionIdx = 0;
            audio.playHeal();
            this.emitSnapshot();
          } else if (this.menu.itemActionIdx === 1) {
            this.menu.itemSubMode = 'confirm_drop';
            this.menu.itemActionIdx = 1; // Default to NÃO to prevent accidental drops
            audio.playConfirm();
          } else {
            this.menu.itemSubMode = 'list';
            this.menu.itemActionIdx = 0;
            audio.playCancel();
          }
        }
        return;
      }

      if (this.consumePress('up')) {
        this.menu.itemIdx = (this.menu.itemIdx - 1 + this.inventory.length) % this.inventory.length;
        this.menu.noticeText = '';
        audio.playMoveCursor();
      }
      if (this.consumePress('down')) {
        this.menu.itemIdx = (this.menu.itemIdx + 1) % this.inventory.length;
        this.menu.noticeText = '';
        audio.playMoveCursor();
      }
      if (this.consumePress('confirm')) {
        this.menu.itemSubMode = 'actions';
        this.menu.itemActionIdx = 0;
        this.menu.noticeText = '';
        audio.playConfirm();
      }
    } else if (this.menu.tab === 'cell') {
      const cellCount = 5;
      if (this.consumePress('up')) {
        this.menu.cellIdx = (this.menu.cellIdx - 1 + cellCount) % cellCount;
        audio.playMoveCursor();
      }
      if (this.consumePress('down')) {
        this.menu.cellIdx = (this.menu.cellIdx + 1) % cellCount;
        audio.playMoveCursor();
      }
      if (this.consumePress('confirm')) {
        audio.playConfirm();
        if (this.menu.cellIdx === 0) {
          this.callAlphysOnPhone();
        } else if (this.menu.cellIdx === 1) {
          this.callBlueOnPhone();
        } else if (this.menu.cellIdx === 2) {
          this.callTorielOnPhone();
        } else if (this.menu.cellIdx === 3) {
          this.menu.tab = 'box';
          this.menu.boxFocus = 'inv';
          this.menu.boxIdx = 0;
          this.menu.noticeText = '';
        } else {
          this.activateTacticalPhoneModule();
        }
      }
    } else if (this.menu.tab === 'box') {
      if (this.consumePress('left') || this.consumePress('right')) {
        this.menu.boxFocus = this.menu.boxFocus === 'inv' ? 'box' : 'inv';
        const nextLen =
          this.menu.boxFocus === 'inv' ? this.inventory.length : this.dimensionalBox.length;
        this.menu.boxIdx = Math.max(0, Math.min(this.menu.boxIdx, Math.max(0, nextLen - 1)));
        audio.playMoveCursor();
      }
      const listLen =
        this.menu.boxFocus === 'inv' ? this.inventory.length : this.dimensionalBox.length;
      if (listLen > 0) {
        if (this.consumePress('up')) {
          this.menu.boxIdx = (this.menu.boxIdx - 1 + listLen) % listLen;
          audio.playMoveCursor();
        }
        if (this.consumePress('down')) {
          this.menu.boxIdx = (this.menu.boxIdx + 1) % listLen;
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          const swap = swapWithDimensionalBox(
            this.inventory,
            this.dimensionalBox,
            this.menu.boxFocus,
            this.menu.boxIdx
          );
          this.inventory = swap.nextInventory;
          this.dimensionalBox = swap.nextBox;
          this.menu.noticeText = swap.message;
          const updatedLen =
            this.menu.boxFocus === 'inv' ? this.inventory.length : this.dimensionalBox.length;
          if (this.menu.boxIdx >= updatedLen) {
            this.menu.boxIdx = Math.max(0, updatedLen - 1);
          }
          if (swap.moved) audio.playPuzzleClick();
          else audio.playCancel();
          this.emitSnapshot();
        }
      }
    }
  }

  private callAlphysOnPhone(): void {
    this.mode = 'dialogue';
    const tone = getStoryRouteTone(this.flags);
    if (this.roomId === 'gaster_limbo') {
      this.startDialogue([
        {
          text: '* ...F-Frisk?! O sinal sumiu em código binário puro! N-não consigo ler sua posição!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
          glitch: true,
        },
      ]);
      return;
    }
    if (tone === 'genocide' || !isAlphysHelpfulInHotland(this.flags)) {
      if (this.roomId.startsWith('core_')) {
        this.startDialogue([
          {
            text: '* A linha chia por um segundo... "P-para de ligar pra mim... eu só tô tentando tirar o resto de Hotland pro abrigo! As travas do CORE vão segurar você!"',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ]);
      } else {
        this.startDialogue([
          {
            text: '* (Clique...) Uma gravação automática de evacuação toca baixinho ao fundo, seguida pela respiração trêmula da Alphys antes da chamada cair.',
            voice: 'narrator',
          },
        ]);
      }
      return;
    }
    const v35Alphys = getAlphysPhoneV35Call(this.roomId, this.flags);
    if (v35Alphys) {
      this.startDialogue(v35Alphys);
      return;
    }
    if (this.roomId === 'mtt_resort_lobby' || this.roomId === 'hotland_date_terrace') {
      if (this.flags.blueUndyneDateDone) {
        this.startDialogue([
          {
            text: '* S-sério, eu juro que nunca fiquei tão feliz vendo duas pessoas brigando por uma panela de espaguete no terraço!',
            speaker: 'Alphys',
            portrait: 'alphys_blush',
            voice: 'alphys',
          },
        ]);
      } else if (tone === 'pacifist') {
        this.startDialogue([
          {
            text: '* Ei! Se todos estiverem bem, passe lá no Terraço Estrelado ao norte do saguão! Eu... eu deixei tudo preparado pra Undyne e pro Blue!',
            speaker: 'Alphys',
            portrait: 'alphys_excited',
            voice: 'alphys',
          },
        ]);
      } else {
        this.startDialogue([
          {
            text: '* F-Frisk... o terraço lá em cima está vazio hoje. Toma cuidado no caminho até o CORE, por favor.',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ]);
      }
      return;
    }
    if (this.roomId.startsWith('true_lab_')) {
      this.startDialogue([
        {
          text: '* ...Frisk? Se você entrou no Laboratório Verdadeiro, por favor não desista de ler os registros. Eu... eu só queria que eles voltassem para casa.',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('new_home_') || this.roomId === 'judgement_hall' || this.roomId === 'throne_room') {
      const undyneAlive = this.flags.undyneOutcome !== 'killed';
      const tone = getStoryRouteTone(this.flags);
      const alliesLine =
        tone === 'genocide'
          ? '* ...Não sei por que esse sinal ainda conecta. Não resta mais ninguém para eu chamar aqui.'
          : undyneAlive
            ? '* S-sinal fraco demais em New Home... mas a Undyne, o Blue e eu estamos indo aí se as coisas apertarem! Toma cuidado!'
            : '* S-sinal fraco demais em New Home... o Blue tá tentando segurar tudo depois do que houve em Waterfall. Toma cuidado!';
      this.startDialogue([
        {
          text: alliesLine,
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('waterfall_')) {
      this.startDialogue([
        {
          text: this.flags.snowdinTrainingDone && canUnlockSnowdinTraining(this.flags)
            ? '* Ah! Você também viu o "treino" do Blue com a Undyne?! Juro que anotei seis cenas novas pro meu caderno!'
            : '* Oi Frisk! Se passar pela loja do Gerson, dá um oi pra ele por mim — ele entende mais dessas fendas estranhas do que eu.',
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          voice: 'alphys',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('core_')) {
      const isGeno = getStoryRouteTone(this.flags) === 'genocide';
      this.startDialogue([
        {
          text: isGeno
            ? '* ...Selei os atalhos e travei a Ponte dos Lasers. Não vou facilitar mais nada para você.'
            : '* As alas Oeste e Leste formam um ciclo com passarelas para o Sábio e o Guerreiro! Os 3 relés da Encruzilhada abrem o Cofre (ligado ao Mirante) e o duto sul direto para a Ponte!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
      ]);
      return;
    }
    this.startDialogue([
      {
        text: '* O-oi Frisk! O celular aprimorado está funcionando direitinho! Se encontrar lasers travados, lembre do Módulo Tático no menu do celular!',
        speaker: 'Alphys',
        portrait: 'alphys_excited',
        voice: 'alphys',
      },
    ]);
  }

  private callBlueOnPhone(): void {
    this.mode = 'dialogue';
    const tone = getStoryRouteTone(this.flags);
    if (this.roomId === 'gaster_limbo') {
      this.startDialogue([
        {
          text: '* ...ei, pirralha. esse chiado aí não é de hotland. sai dessa sala cinza antes que ele te dê outro sermão.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
          glitch: true,
        },
      ]);
      return;
    }
    if (this.flags.zackOutcome === 'killed') {
      this.startDialogue([{ text: '* A chamada toca até cair na caixa postal silenciosa.', voice: 'narrator' }]);
      return;
    }
    if (this.roomId.startsWith('true_lab_')) {
      this.startDialogue([
        {
          text: '* ...pensei que ninguém ia abrir esse elevador de novo. escuta bem: não julga a alphys antes de ver o fim da fita.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* eu já vi cientistas quebrarem tentando consertar o impossível. ela pelo menos ainda se importa.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('new_home_') || this.roomId === 'judgement_hall') {
      this.startDialogue([
        {
          text: tone === 'pacifist'
            ? '* tá perto do castelo, né? respira fundo. eu e o zack não vamos deixar você enfrentar isso sozinha por muito tempo.'
            : '* já tá nos corredores dourados? não precisa ligar de lá. a gente conversa pessoalmente logo ali na frente.',
          speaker: 'Blue Natsuki',
          portrait: tone === 'pacifist' ? 'blue_calm' : 'blue_serious',
          voice: 'blue',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('core_')) {
      this.startDialogue([
        {
          text: '* esse lugar dá nostalgia ruim... fui eu que desenhei metade desses relés antes de entregar o crachá. segue pelos painéis iluminados.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ]);
      return;
    }
    if (this.flags.blueUndyneDateDone) {
      this.startDialogue([
        {
          text: '* valeu de novo por aquela noite no terraço, pirralha. a undyne já me mandou quatro áudios me desafiando pra treinar amanhã.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* ah, e aquela minha ex-assistente mandou bem demais nos upgrades desse telefone aí.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ]);
      return;
    }
    if (this.flags.snowdinTrainingDone) {
      this.startDialogue([
        {
          text: '* ei... se a undyne perguntar, eu NÃO dormi durante o aquecimento em snowdin. foi meditação estratégica.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* o zack ainda tá rindo até agora. mas valeu por não deixar ela me arremessar no rio.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ]);
      return;
    }
    if (this.roomId.startsWith('waterfall_')) {
      this.startDialogue([
        {
          text: this.flags.gersonVisited
            ? '* o velho gerson ainda tá vendendo histórias junto com os itens? presta atenção no que ele diz — o casco dele já viu mais linhas que muito cientista.'
            : '* cuidado com as lanças da capitã aí em waterfall. ela bate primeiro e só depois lembra que eu pedi calma.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ]);
      return;
    }
    this.startDialogue([
      {
        text: '* alô? então a alphys colocou meu número nesse aparelho aí? típico dela guardar tudo nos arquivos.',
        speaker: 'Blue Natsuki',
        portrait: 'blue_calm',
        voice: 'blue',
      },
      {
        text: '* fica de olho nos estúdios daquela torradeira falante e... se vir a undyne ou a alphys, diz que eu ainda tô de folga.',
        speaker: 'Blue Natsuki',
        portrait: 'blue_smirk',
        voice: 'blue',
      },
    ]);
  }

  private activateTacticalPhoneModule(): void {
    this.mode = 'dialogue';
    const isGeno = getStoryRouteTone(this.flags) === 'genocide';
    if (this.roomId === 'hotland_vent_corridor' && !this.flags.hotlandLasersDisabled) {
      this.flags.hotlandLasersDisabled = true;
      this.flags.ventPuzzleSolved = true;
      audio.playSave();
      this.rooms = buildAllRooms(this.flags);
      this.startDialogue([
        {
          text: isGeno
            ? '* [MÓDULO DE EMERGÊNCIA]: Subsistema forçado com sucesso! As barreiras laser do corredor apagaram.'
            : '* [MÓDULO TÁTICO]: Frequência de Blue sincronizada! Os lasers do corredor foram desativados remotamente!',
          voice: 'narrator',
        },
      ]);
      return;
    }
    if (this.roomId === 'core_puzzle_nexus' && !this.flags.corePuzzleSolved) {
      this.flags.corePuzzleSolved = true;
      audio.playSave();
      this.rooms = buildAllRooms(this.flags);
      this.startDialogue([
        {
          text: isGeno
            ? '* [MÓDULO DE EMERGÊNCIA]: Protocolo de bloqueio forçado! A trava laser do CORE foi rompida.'
            : '* [MÓDULO TÁTICO]: Código de Alphys + circuito de Blue aceitos! A trava laser do CORE foi liberada!',
          voice: 'narrator',
        },
      ]);
      return;
    }
    this.startDialogue([
      {
        text: '* [MÓDULO TÁTICO]: Varredura concluída — nenhum bloqueio remoto ativo nesta sala. (Use perto de barreiras laser em Hotland ou no Núcleo do CORE.)',
        voice: 'narrator',
      },
    ]);
  }

  private callTorielOnPhone(): void {
    this.mode = 'dialogue';
    if (this.roomId === 'gaster_limbo') {
      this.startDialogue([{ text: '* Apenas um chiado vazio ecoa... o sinal não alcança fora do código.', voice: 'narrator', glitch: true }]);
      return;
    }
    if (this.roomId.startsWith('hotland_') || this.roomId.startsWith('core_') || this.roomId.startsWith('true_lab_')) {
      if (this.flags.torielOutcome === 'spared') {
        this.startDialogue([
          {
            text: '* ...Criança? Esse zumbido térmico aí... você chegou tão longe assim?! Estou preocupada, mas muito orgulhosa.',
            speaker: 'Toriel',
            portrait: 'toriel_worried',
            voice: 'toriel',
          },
          {
            text: '* Beba bastante água e não confie em máquinas que falam alto demais. Meu carinho vai com você.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ]);
      } else {
        this.startDialogue([{ text: '* Apenas o calor da linha muda responde.', voice: 'narrator' }]);
      }
      return;
    }
    if (this.roomId.startsWith('new_home_') || this.roomId === 'judgement_hall' || this.roomId === 'throne_room') {
      if (this.flags.torielOutcome === 'spared') {
        this.startDialogue([
          {
            text: '* ...Oh. Você está em New Home? A casa ainda tem o cheiro de flores douradas... eu sabia que precisava te encontrar.',
            speaker: 'Toriel',
            portrait: 'toriel_worried',
            voice: 'toriel',
          },
          {
            text: '* Não carregue o peso deste lugar sozinha. Em breve estarei aí com você, minha criança.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ]);
      } else {
        this.startDialogue([{ text: '* Silêncio solene na linha.', voice: 'narrator' }]);
      }
      return;
    }
    if (this.roomId.startsWith('waterfall_')) {
      if (this.flags.torielOutcome === 'spared') {
        this.startDialogue([
          {
            text: '* ...Alô? Esse som ao fundo é uma cachoeira?! Você desceu até Waterfall?!',
            speaker: 'Toriel',
            portrait: 'toriel_worried',
            voice: 'toriel',
          },
          {
            text: '* Mantenha o celular seco e não entre em poças fundas sozinha, minha criança. Estou torcendo por você.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ]);
      } else {
        this.startDialogue([{ text: '* Apenas o eco das gotas d\'água responde na linha muda.', voice: 'narrator' }]);
      }
      return;
    }
    if (this.roomId.startsWith('snowdin_')) {
      if (this.flags.torielOutcome === 'spared') {
        this.startDialogue([
          {
            text: '* ...Alô? Minha criança! Que vento forte é esse? Você chegou na floresta nevada?!',
            speaker: 'Toriel',
            portrait: 'toriel_worried',
            voice: 'toriel',
          },
          {
            text: '* Agasalhe-se bem... o sinal está sumindo aqui nas Ruínas, mas... fique segura, sim?',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ]);
      } else {
        this.startDialogue([{ text: '* Apenas estática gelada responde do outro lado da linha.', voice: 'narrator' }]);
      }
      return;
    }
    if (this.flags.askedToLeave) {
      this.startDialogue([{ text: '* Ninguém atende do outro lado.', voice: 'narrator' }]);
      return;
    }
    this.flags.talkedTorielCount += 1;
    if (this.roomId === 'ruins_plaza') {
      this.startDialogue([
        {
          text: '* Alô? Minha criança! Você está na praça das folhas? Tome muito cuidado perto das paredes rachadas, sim?',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* E... se comprar algo das aranhas, não coma rápido demais! Estou terminando sua torta.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
      ]);
    } else {
      this.startDialogue([
        {
          text: '* Alô? Ah, que alívio ouvir sua voz! Fiquei com medo que o sinal não funcionasse entre esses corredores.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
        {
          text: '* Continue seguindo em frente com calma. Estou esperando você em casa.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
      ]);
    }
  }

  // Battle System
  private triggerEncounterWithFlash(enemyId: EnemyId): void {
    audio.playEncounterAlert();
    this.alertFlashTimer = 0.45;
    this.pendingEncounterEnemy = enemyId;
  }

  private getVisibleBattleActs(b: BattleState): { id: string; name: string }[] {
    const def = ENEMIES[b.enemyId];
    if (b.enemyId !== 'asriel_boss') return def.acts;
    if (b.activeLostSoul) {
      const grp = LOST_SOUL_GROUPS[b.activeLostSoul];
      return grp.acts.map((a) => ({
        id: a.id,
        name: this.memory.isLostSoulActDone(b.activeLostSoul!, a.id) ? `${a.label} [FEITO]` : a.label,
      }));
    }
    if (b.asrielPhase <= 2) {
      return def.acts.filter((a) => a.id === 'hope' || a.id === 'dream');
    }
    if (b.asrielPhase === 3) {
      const bitFor: Record<string, number> = {
        save_toriel_asgore: 1,
        save_undyne: 2,
        save_alphys: 4,
        save_blue_zack: 8,
      };
      return def.acts
        .filter((a) => a.id.startsWith('save_') && a.id !== 'save_asriel')
        .map((a) => {
          const saved = (b.asrielSavedMask & (bitFor[a.id] ?? 0)) !== 0;
          return {
            id: a.id,
            name: saved ? `${a.name} [SALVO]` : a.name,
          };
        });
    }
    return [
      { id: 'save_asriel', name: 'SALVAR: Asriel Dreemurr' },
      { id: 'dream', name: 'SONHAR (+HP)' },
    ];
  }

  private enterBattleAction(mainIdx: number): void {
    const b = this.battle;
    if (!b) return;
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    b.mainIdx = mainIdx;
    b.subIdx = 0;
    if (mainIdx === 0) {
      b.subPhase = 'fight_target';
      b.targetCursor = 0;
      b.targetDir = 1;
    } else if (mainIdx === 1) {
      b.subPhase = 'act_list';
    } else if (mainIdx === 2) {
      b.subPhase = 'item_list';
    } else {
      b.subPhase = 'mercy_list';
    }
  }

  private startBattle(enemyId: EnemyId, onWinAction?: string): void {
    const def = ENEMIES[enemyId];
    this.mode = 'battle';
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.hitSlashSoundTimer = 0;
    this.battleSparkleTimer = 0;
    const isBlue = enemyId === 'blue_boss';
    const currentRoute = routeTone(this.flags);
    const isZack = enemyId === 'zack_boss';
    const isGenoZack = isZack && currentRoute === 'genocide';
    const zackStats = isZack ? getZackStatsForRoute(currentRoute) : null;
    const zackV33 = isZack
      ? createZackBattleRuntime(currentRoute, Number(this.flags.zackCaptures ?? 0))
      : null;
    const soulMode =
      enemyId === 'muffet_boss'
        ? 'purple'
        : enemyId === 'mettaton_boss'
        ? 'yellow'
        : isGenoZack
        ? 'blue'
        : 'red';
    const blueMem = isBlue ? loadBlueMemory() : null;
    const blueDeathSeq =
      isBlue && (blueMem?.deaths ?? 0) >= 1
        ? getBlueDeathSequence(blueMem!.deaths, blueMem!.lastIntroIdx)
        : null;
    const blueInitLines = isBlue
      ? blueDeathSeq
        ? blueDeathSeq.map((l) => l.text)
        : [BLUE_DIALOGUES.preBattleSpeech[BLUE_DIALOGUES.preBattleSpeech.length - 1].text]
      : [];
    const isGenoRoute = currentRoute === 'genocide';
    const isGenoToriel = enemyId === 'toriel_boss' && isGenoRoute;
    const isGenoUndyne = enemyId === 'undyne_boss' && isGenoRoute;
    const isUndyneRetry = isGenoUndyne && Boolean(this.flags.undyneUndyingDeathRegistered);
    const initBlueBox = scaleBlueBox(230, 165);
    this.battle = {
      enemyId,
      enemyHp: zackStats
        ? zackStats.hp
        : isGenoToriel
        ? TORIEL_GENOCIDE_STATS.hp
        : def.hp,
      enemyMaxHp: zackStats
        ? zackStats.maxHp
        : isGenoToriel
        ? TORIEL_GENOCIDE_STATS.maxHp
        : def.maxHp,
      spareable: enemyId === 'dummy',
      mood: isBlue ? 'angry' : isGenoZack ? 'angry' : isUndyneRetry ? 'angry' : isZack ? 'proud' : enemyId === 'asriel_boss' ? 'god' : 'normal',
      subPhase: enemyId === 'flowey_tutorial' || isBlue || isUndyneRetry ? 'enemy_speech' : 'menu',
      torielRoundIdx: isGenoToriel ? 0 : undefined,
      undyneP1RoundIdx: isGenoUndyne ? 0 : undefined,
      undyingState: isGenoUndyne ? createUndyingAdaptiveState(this.flags.killsCount + this.stats.lv) : null,
      mainIdx: 0,
      subIdx: 0,
      turnNumber: 0,
      torielSpareCount: 0,
      napstaCheerCount: 0,
      lesserPetCount: 0,
      zackActCount: 0,
      zackV33,
      shyrenState: enemyId === 'shyren' ? createShyrenSpecialState(this.flags) : null,
      madDummyActCount: 0,
      undyneActCount: 0,
      undyneBlueMentionCount: 0,
      royalGuardsActCount: 0,
      muffetActCount: 0,
      mettatonActCount: 0,
      soulMode,
      soulVy: 0,
      soulGrounded: isGenoZack,
      purpleLane: 1,
      playerShots: [],
      shotCooldown: 0,
      ratings: 20,
      exRatings: 0,
      exDisplayedRatings: 0,
      exTickAccum: 0,
      exResolvedThisTurn: false,
      quizIndex: 0,
      quizOptionIdx: 0,
      quizScore: 0,
      quizTimer: 0,
      quizFeedback: '',
      quizFeedbackTimer: 0,
      cookingPlayerX: 160,
      cookingTimer: 0,
      cookingScore: 0,
      cookingSpawnTimer: 0,
      cookingItems: [],
      newsTimer: 0,
      newsDefusedCount: 0,
      newsBombs: [],
      flavorText: isBlue
        ? getBlueFlavorText(0, blueMem?.deaths ?? 0)
        : isUndyneRetry
        ? '* Undyne encara você sem hesitar. Vamos logo com isso!'
        : def.flavorTexts[0] ?? `* ${def.name} bloqueia o caminho!`,
      messageText: '',
      enemySpeech:
        enemyId === 'flowey_tutorial'
          ? 'Veja esse coração? É a sua ALMA! Pegue as minhas "pétalas da amizade"!'
          : isBlue
          ? blueInitLines[0] ?? ''
          : isUndyneRetry
          ? 'Vamos logo com isso!'
          : '',
      lastEnemySpeech: isUndyneRetry ? 'Vamos logo com isso!' : undefined,
      postSpeechToMenu: isUndyneRetry,
      targetCursor: 0,
      targetDir: 1,
      slashTimer: 0,
      lastDamage: 0,
      hurtTimer: 0,
      dodgeTimer: 0,
      soulX: 160,
      soulY: isGenoZack ? 182 : 146,
      invulnTimer: 0,
      bullets: [],
      floweyStep: 0,
      blueDodgeCount: 0,
      blueRound: 0,
      blueRoundTimer: 0,
      blueLastSpeechRound: isBlue ? 0 : -1,
      blueDeathCount: blueMem?.deaths ?? 0,
      blueLastIntroIdx: blueMem?.lastIntroIdx ?? -1,
      bluePattern: null,
      bluePm: isBlue ? new BlueProjectileManager() : null,
      blueBox: initBlueBox,
      blueSoulMode: 'red',
      blueSoul: {
        x: initBlueBox.x + initBlueBox.w / 2,
        y: initBlueBox.y + initBlueBox.h / 2,
        vy: 0,
        grounded: false,
        moving: false,
      },
      blueKarma: 0,
      blueKarmaTimer: 0,
      blueDidFightThisTurn: false,
      blueDodgeOffset: 0,
      blueDodgeTarget: 0,
      blueAttackAnim: 0,
      blueFlashAlpha: 0,
      blueShakeTimer: 0,
      blueLastDodgeQuip: '',
      blueExpr: blueDeathSeq?.[0]?.expr ?? 'normal',
      blueSpeechQueue: isBlue ? blueInitLines.slice(1) : [],
      bluePostSpeechAction: 'dodge',
      bluePendingActionSpeech: null,
      blueTalkCount: 0,
      blueMercyCount: 0,
      blueFixedAccum: 0,
      blueFixedStep: 0,
      mercyDestroyed: enemyId === 'asgore_boss',
      omegaHelpUsed: 0,
      asrielPhase: 1,
      asrielSavedMask: enemyId === 'asriel_boss' ? (this.flags.asrielLostSoulsMask ?? 0) : 0,
      refusedDeathCount: 0,
      asrielHopeStacks: 0,
      asrielDreamUsed: false,
      provoked: false,
      asgoreTalkCount: 0,
      asgoreTelegraphKind: 'none',
      asgoreTelegraphLabel: '',
      asgorePose: 'hesitant',
      asgoreFlameWallTimer: 0,
      asrielTransformTimer: 0,
      asrielFinalSeqStep: 0,
      asrielHyperBeamTimer: 0,
      asrielAttackLabel: '',
      activeLostSoul: null,
      lostSoulProgress: 0,
      lostSoulStep: 0,
      lostSoulPostMsg: null,
      activeGravityPull: null,
      onWinAction,
    };
    if (enemyId === 'asgore_boss' && classifyAct5Route(this.flags) !== 'genocide') {
      this.surpriseOverlayKind = 'asgore_mercy';
      this.surpriseOverlayTimer = 1.3;
    }
    if (this.battle && (enemyId === 'froggit_whimsun' || enemyId === 'snowdrake_icecap' || enemyId === 'aaron_woshua' || enemyId === 'vulkin_tsunderplane')) {
      const halfA = Math.ceil(def.maxHp / 2);
      const halfB = Math.max(1, def.maxHp - halfA);
      const names: Record<string, [string, string]> = {
        froggit_whimsun: ['Froggit', 'Whimsun'],
        snowdrake_icecap: ['Snowdrake', 'Ice Cap'],
        aaron_woshua: ['Aaron', 'Woshua'],
        vulkin_tsunderplane: ['Vulkin', 'Tsunderplane'],
      };
      const [nameA, nameB] = names[enemyId];
      this.battle.duo = {
        nameA,
        nameB,
        hpA: halfA,
        maxHpA: halfA,
        hpB: halfB,
        maxHpB: halfB,
        spareableA: false,
        spareableB: false,
        sparedA: false,
        sparedB: false,
        defeatedA: false,
        defeatedB: false,
        targetIdx: 0,
      };
    }
    if (enemyId === 'moldsmal' && this.battle) this.battle.spareable = true;
    if (enemyId === 'froggit' && this.battle && !(this.flags.seenScenes ?? '').includes('froggit1')) { // primeiro Froggit: tutorial de 20 HP
      this.flags.seenScenes = `${this.flags.seenScenes ?? ''},froggit1`;
      this.battle.enemyHp = 20;
      this.battle.tutorial = true;
    } // pode ser poupado desde o início
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private startQuizShow(): void {
    this.startBattle('mettaton_boss');
    if (!this.battle) return;
    this.battle.showKind = 'quiz';
    this.battle.subPhase = 'show_quiz';
    this.battle.soulMode = 'red';
    this.battle.ratings = 25;
    this.battle.quizIndex = 0;
    this.battle.quizOptionIdx = 0;
    this.battle.quizScore = 0;
    this.battle.quizTimer = 18;
    this.battle.quizFeedback = '';
    this.battle.quizFeedbackTimer = 0;
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private startCookingShow(): void {
    this.startBattle('mettaton_boss');
    if (!this.battle) return;
    this.battle.showKind = 'cooking';
    this.battle.subPhase = 'show_cooking';
    this.battle.soulMode = 'red';
    this.battle.ratings = 35;
    this.battle.cookingPlayerX = 160;
    this.battle.cookingTimer = 28;
    this.battle.cookingScore = 0;
    this.battle.cookingCombo = 0;
    this.battle.cookingStage = 1;
    this.battle.cookingNeedle = 0.2;
    this.battle.cookingNeedleDir = 1;
    this.battle.cookingHeatHits = 0;
    this.battle.cookingTargetMin = 0.36;
    this.battle.cookingTargetMax = 0.64;
    this.battle.cookingFeedback = 'ETAPA 1/3: Pegue 5 ingredientes! [←/→]';
    this.battle.cookingFeedbackTimer = 2.2;
    this.battle.cookingSpawnTimer = 0.15;
    this.battle.cookingItems = [
      { x: 108, y: 108, vy: 50, good: true, label: 'OVO', kind: 'good' },
      { x: 212, y: 98, vy: 46, good: true, label: 'MTT', kind: 'bonus' },
    ];
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private startNewsShow(): void {
    this.startBattle('mettaton_boss');
    if (!this.battle) return;
    this.battle.showKind = 'news';
    this.battle.subPhase = 'show_news';
    this.battle.soulMode = 'red';
    this.battle.ratings = 45;
    this.battle.soulX = 160;
    this.battle.soulY = 148;
    this.battle.newsTimer = 24;
    this.battle.newsDefusedCount = 0;
    this.battle.newsWave = 1;
    this.battle.newsPairFirst = null;
    this.battle.newsFeedback = 'ONDA 1/2: Desarme as reais! (?? = falsa!)';
    this.battle.newsFeedbackTimer = 2.2;
    this.battle.newsBombs = [
      { x: 76, y: 124, defused: false, label: 'B1', kind: 'normal', fuseTimer: 22 },
      { x: 160, y: 118, defused: false, label: '!!', kind: 'urgent', fuseTimer: 11 },
      { x: 244, y: 124, defused: false, label: 'B2', kind: 'normal', fuseTimer: 22 },
      { x: 104, y: 168, defused: false, label: 'B3', kind: 'normal', fuseTimer: 22 },
      { x: 168, y: 168, defused: false, label: '??', kind: 'decoy', fuseTimer: 22 },
      { x: 228, y: 168, defused: false, label: '!!', kind: 'urgent', fuseTimer: 13 },
    ];
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private tickBlueKarma(dt: number, slowMult: number): void {
    const b = this.battle;
    if (!b || b.enemyId !== 'blue_boss') return;
    if (b.blueKarma > 0 && this.stats.hp > 1) {
      b.blueKarmaTimer += dt;
      const tickInterval = BLUE_KARMA_TICK_INTERVAL * slowMult;
      let changed = false;
      while (b.blueKarmaTimer >= tickInterval && b.blueKarma > 0 && this.stats.hp > 1) {
        b.blueKarmaTimer -= tickInterval;
        b.blueKarma = Math.max(0, b.blueKarma - 1);
        this.stats.hp = Math.max(1, this.stats.hp - 1);
        changed = true;
      }
      if (this.stats.hp <= 1 && b.blueKarma > 0) {
        b.blueKarma = 0;
        b.blueKarmaTimer = 0;
        changed = true;
      }
      if (changed) this.emitSnapshot();
    } else if (this.stats.hp <= 1 && b.blueKarma > 0) {
      b.blueKarma = 0;
      b.blueKarmaTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateBattle(dt: number): void {
    const b = this.battle;
    if (!b) return;
    const def = ENEMIES[b.enemyId];

    if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
    if (b.invulnTimer > 0) b.invulnTimer = Math.max(0, b.invulnTimer - dt);
    if (b.asgoreFlameWallTimer && b.asgoreFlameWallTimer > 0) {
      b.asgoreFlameWallTimer = Math.max(0, b.asgoreFlameWallTimer - dt);
    }
    if (b.asrielTransformTimer && b.asrielTransformTimer > 0) {
      b.asrielTransformTimer = Math.max(0, b.asrielTransformTimer - dt);
    }
    if (b.asrielHyperBeamTimer && b.asrielHyperBeamTimer > 0) {
      b.asrielHyperBeamTimer = Math.max(0, b.asrielHyperBeamTimer - dt);
      // Cinematic final beam: safely lowers HP down to 1 with "MAS ELA RECUSOU" — NO Game Over possible!
      if (this.stats.hp > 1 && Math.floor((b.asrielHyperBeamTimer + dt) * 6) !== Math.floor(b.asrielHyperBeamTimer * 6)) {
        this.stats.hp = Math.max(1, this.stats.hp - 3);
        this.battleSparkleTimer = 0.25;
        this.emitSnapshot();
      }
      if (b.asrielHyperBeamTimer <= 0) {
        this.stats.hp = 1;
        b.asrielFinalSeqStep = 4;
        b.mood = 'saved';
        b.refusedDeathCount += 1;
        b.bullets = [];
        b.flavorText = '* MAS ELA RECUSOU. Mesmo diante de todo o poder dele, o coração de Asriel está vacilando. SALVE Asriel Dreemurr!';
        b.subPhase = 'menu';
        this.battleSparkleTimer = 0.85;
        audio.playSave();
        this.justPressed.clear();
        this.emitSnapshot();
      }
      return;
    }
    if (b.exMode) {
      const ticked = tickDisplayedRatings(
        b.exRatings,
        b.exDisplayedRatings ?? b.exRatings,
        b.exTickAccum ?? 0,
        dt,
        180
      );
      b.exDisplayedRatings = ticked.displayed;
      b.exTickAccum = ticked.accum;
    }
    if (b.duo?.partnerSpeechTimer && b.duo.partnerSpeechTimer > 0) {
      b.duo.partnerSpeechTimer = Math.max(0, b.duo.partnerSpeechTimer - dt);
    }
    if (b.enemyId === 'blue_boss') {
      if (b.blueAttackAnim > 0) b.blueAttackAnim = Math.max(0, b.blueAttackAnim - dt);
      if (b.blueFlashAlpha > 0) b.blueFlashAlpha = Math.max(0, b.blueFlashAlpha - dt * 1.9);
      if (b.blueShakeTimer > 0) b.blueShakeTimer = Math.max(0, b.blueShakeTimer - dt);
      const dodgeGoal = b.subPhase === 'fight_anim' ? b.blueDodgeTarget : 0;
      b.blueDodgeOffset += (dodgeGoal - b.blueDodgeOffset) * Math.min(1, dt * 16);
      if (Math.abs(b.blueDodgeOffset) < 0.15 && dodgeGoal === 0) b.blueDodgeOffset = 0;

      // Assim como no Sans, o Karma continua drenando fora do round (menu, diálogo, turno e após curar), parando em 1 HP.
      if (b.subPhase !== 'end_wait' && b.subPhase !== 'dodge') {
        const slowMult =
          this.stats.armorId === 'cloudy_glasses' || this.stats.weaponId === 'torn_notebook' ? 1.25 : 1;
        this.tickBlueKarma(dt, slowMult);
      }
    }

    switch (b.subPhase) {
      case 'menu': {
        if (this.consumePress('left')) {
          b.mainIdx = navigateLinearIndex(b.mainIdx, 4, -1);
          audio.playMoveCursor();
        } else if (this.consumePress('right')) {
          b.mainIdx = navigateLinearIndex(b.mainIdx, 4, 1);
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          audio.playConfirm();
          this.enterBattleAction(b.mainIdx);
        }
        break;
      }

      case 'fight_target': {
        if (this.consumePress('cancel')) {
          b.subPhase = 'menu';
          audio.playCancel();
          return;
        }
        if (b.duo) {
          const aliveA = !b.duo.sparedA && !b.duo.defeatedA;
          const aliveB = !b.duo.sparedB && !b.duo.defeatedB;
          if (!aliveA && aliveB) b.duo.targetIdx = 1;
          else if (!aliveB && aliveA) b.duo.targetIdx = 0;
          else if (aliveA && aliveB && (this.consumePress('left') || this.consumePress('right'))) {
            b.duo.targetIdx = b.duo.targetIdx === 0 ? 1 : 0;
            audio.playMoveCursor();
          }
        }
        b.targetCursor += b.targetDir * dt * 1.45;
        if (b.targetCursor > 1) {
          b.lastDamage = 0;
          if (b.enemyId === 'blue_boss') {
            b.blueDidFightThisTurn = true;
          }
          b.messageText = '* Errou!';
          b.subPhase = 'message';
          return;
        }
        if (this.consumePress('confirm')) {
          const distFromCenter = Math.abs(b.targetCursor - 0.5) * 2;
          const accuracy = Math.max(0.05, 1 - distFromCenter);
          const targetDef =
            b.enemyId === 'zack_boss' && b.zackV33
              ? getZackStatsForRoute(b.zackV33.route).def
              : b.enemyId === 'undyne_boss' && b.undying
              ? UNDYNE_UNDYING_STATS.def
              : b.enemyId === 'toriel_boss' && routeTone(this.flags) === 'genocide'
              ? TORIEL_GENOCIDE_STATS.def
              : def.def;
          let dmg = calculateFightDamage(this.stats, targetDef, accuracy);
          if (b.enemyId === 'zack_boss' && b.zackV33) {
            const fightReply = recordZackFightAttempt(b.zackV33);
            b.zackV33.pendingSpeech = fightReply.speech;
            b.zackV33.pendingMood = fightReply.mood;
            b.mood = fightReply.mood;
          }
          if (b.enemyId === 'toriel_boss' && b.torielSpareCount >= 6) {
            dmg = b.enemyHp;
          } else if (
            b.enemyId === 'undyne_boss' &&
            !b.undying &&
            routeTone(this.flags) === 'genocide' &&
            this.flags.undyneUndyingDeathRegistered
          ) {
            dmg = b.enemyHp;
          } else if (
            b.enemyId === 'undyne_boss' &&
            Boolean(b.undying) &&
            routeTone(this.flags) === 'genocide'
          ) {
            dmg = applyUndyingDamageMultiplier(dmg);
          } else if (b.enemyId === 'blue_boss') {
            b.blueDidFightThisTurn = true;
            if (b.blueRound <= BLUE_TOTAL_ROUNDS) {
              dmg = 0;
              b.blueDodgeTarget = b.blueRound % 2 === 1 ? -32 : 32;
              const quip = getBlueDodgeQuip(
                b.blueRound,
                b.blueLastDodgeQuip,
                b.blueDeathCount ?? 0
              );
              b.blueLastDodgeQuip = quip;
              b.flavorText = quip;
              b.mood = b.blueRound >= 17 ? 'tired' : 'angry';
            } else {
              dmg = 999999;
              b.blueDodgeTarget = 0;
            }
          } else if (b.enemyId === 'mettaton_neo') {
            dmg = 999999;
          } else if (b.enemyId === 'asgore_boss' && classifyAct5Route(this.flags) === 'genocide') {
            dmg = b.enemyHp;
          } else if (b.enemyId === 'omega_flowey_boss' && b.omegaHelpUsed >= 3) {
            dmg = Math.max(dmg, 165);
          } else if (b.enemyId === 'asriel_boss') {
            dmg = 0;
          }
          b.lastDamage = dmg;
          if (b.duo) {
            const hitA = b.duo.targetIdx === 0 && !b.duo.sparedA && !b.duo.defeatedA;
            if (hitA) {
              b.duo.hpA = Math.max(0, b.duo.hpA - dmg);
              if (b.duo.hpA <= 0 && !b.duo.defeatedA) {
                b.duo.defeatedA = true;
                if (!b.duo.sparedB && !b.duo.defeatedB) {
                  b.duo.partnerSpeech = `Não! ${b.duo.nameA}!!`;
                  b.duo.partnerSpeechTimer = 2.8;
                  b.duo.targetIdx = 1;
                }
              }
            } else {
              b.duo.hpB = Math.max(0, b.duo.hpB - dmg);
              if (b.duo.hpB <= 0 && !b.duo.defeatedB) {
                b.duo.defeatedB = true;
                if (!b.duo.sparedA && !b.duo.defeatedA) {
                  b.duo.partnerSpeech = `Ei! Você derrubou ${b.duo.nameB}!`;
                  b.duo.partnerSpeechTimer = 2.8;
                  b.duo.targetIdx = 0;
                }
              }
            }
            const remA = b.duo.sparedA || b.duo.defeatedA ? 0 : b.duo.hpA;
            const remB = b.duo.sparedB || b.duo.defeatedB ? 0 : b.duo.hpB;
            b.enemyHp = remA + remB;
            b.spareable =
              (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
              (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
          } else {
            b.enemyHp = Math.max(0, b.enemyHp - dmg);
          }
          b.hurtTimer = dmg > 0 ? 0.55 : 0;
          b.slashTimer = 0.45;
          this.hitSlashSoundTimer = dmg > 0 ? 0.12 : 0;
          audio.playAttackSlash();
          b.subPhase = 'fight_anim';
        }
        break;
      }

      case 'fight_anim': {
        if (this.hitSlashSoundTimer > 0) {
          this.hitSlashSoundTimer -= dt;
          if (this.hitSlashSoundTimer <= 0) {
            audio.playEnemyHit();
          }
        }
        b.slashTimer -= dt;
        if (b.slashTimer <= 0) {
          const duoAllDone =
            b.duo && (b.duo.sparedA || b.duo.defeatedA) && (b.duo.sparedB || b.duo.defeatedB);
          if (b.enemyHp <= 0 && b.enemyId === 'undyne_boss' && !b.undying && routeTone(this.flags) === 'genocide') {
            b.subPhase = 'transform'; // Undyne se recusa a cair
            b.transformTimer = 0;
            audio.playMusic('tense');
          } else if (b.enemyHp <= 0 && b.enemyId === 'toriel_boss' && routeTone(this.flags) === 'genocide') {
            b.subPhase = 'toriel_death_seq';
            b.genocideSeqLines = TORIEL_GENOCIDE_DEATH_LINES;
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.mood = 'shocked';
            this.flags.torielDeathSeqSeen = true;
            audio.playMusic('tense');
            this.justPressed.clear();
          } else if (b.enemyHp <= 0 && b.enemyId === 'undyne_boss' && b.undying) {
            b.subPhase = 'undyne_death_seq';
            b.genocideSeqLines = UNDYNE_GENOCIDE_DEATH_LINES;
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.mood = 'tired';
            this.flags.undyneDeathSeqSeen = true;
            audio.playMusic('tense');
            this.justPressed.clear();
          } else if (b.enemyHp <= 0 && b.enemyId === 'zack_boss' && b.zackV33?.isGenocide) {
            b.subPhase = 'zack_death_anim';
            b.genocideSeqLines = ZACK_GENOCIDE_FAREWELL_LINES.map((text) => ({
              text,
              speaker: 'Zack' as const,
              phase: 'farewell',
            }));
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.zackDeathScarfY = 0;
            b.mood = 'sad';
            audio.playMusic('tense');
            this.justPressed.clear();
          } else if (b.enemyHp <= 0 && b.enemyId === 'blue_boss') {
            // Encerramento pós-golpe final de Blue SEM alterar blueBattle.ts!
            b.subPhase = 'blue_finisher_ending';
            b.genocideSeqLines = BLUE_GENOCIDE_ENDING_LINES;
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.blueExpr = 'tired';
            b.mood = 'tired';
            this.flags.blueFinisherEndingSeen = true;
            audio.playMusic('tense');
            this.justPressed.clear();
          } else if (duoAllDone) {
            this.resolveBattleVictory(b.duo!.defeatedA || b.duo!.defeatedB ? 'killed' : 'spared');
          } else if (b.enemyHp <= 0) {
            this.resolveBattleVictory('killed');
          } else if (
            b.enemyId === 'asgore_boss' &&
            classifyAct5Route(this.flags) === 'true_pacifist' &&
            (b.enemyHp <= Math.round(b.enemyMaxHp * 0.16) || b.turnNumber >= 14)
          ) {
            this.battle = null;
            this.surpriseOverlayKind = 'toriel_interrupt';
            this.surpriseOverlayTimer = 1.2;
            this.startEventDialogue('true_pacifist_toriel_interrupt');
            return;
          } else {
            this.beginEnemyTurn();
          }
        }
        break;
      }

      case 'act_list': {
        const acts = this.getVisibleBattleActs(b);
        if (b.subIdx >= acts.length) b.subIdx = Math.max(0, acts.length - 1);
        if (this.consumePress('cancel')) {
          b.subPhase = 'menu';
          audio.playCancel();
          return;
        }
        for (const dir of ['left', 'right', 'up', 'down'] as const) {
          if (this.consumePress(dir)) {
            b.subIdx = navigateGridIndex(b.subIdx, acts.length, 2, dir);
            audio.playMoveCursor();
          }
        }
        if (this.consumePress('confirm') && acts[b.subIdx]) {
          audio.playConfirm();
          const wasSpareable = b.spareable;
          this.handleBattleAct(acts[b.subIdx].id);
          gateSpare(b, wasSpareable, distrusts(this.flags, routeTone(this.flags)));
        }
        break;
      }

      case 'item_list': {
        if (this.consumePress('cancel')) {
          b.subPhase = 'menu';
          audio.playCancel();
          return;
        }
        if (this.inventory.length === 0) {
          if (this.consumePress('confirm')) {
            b.subPhase = 'menu';
          }
          return;
        }
        const visibleCount = Math.min(8, this.inventory.length);
        for (const dir of ['left', 'right', 'up', 'down'] as const) {
          if (this.consumePress(dir)) {
            b.subIdx = navigateGridIndex(b.subIdx, visibleCount, 2, dir);
            audio.playMoveCursor();
          }
        }
        if (this.consumePress('confirm')) {
          const usedItemId = this.inventory[b.subIdx];
          const res = useInventoryItem(this.stats, this.inventory, b.subIdx);
          this.stats = res.nextStats;
          this.inventory = res.nextInventory;
          if (b.enemyId === 'blue_boss') {
            // Consuming healing food advances the turn/round normally instead of replaying the exact same attack
            const usedHeal = res.used && ITEMS[usedItemId]?.type === 'heal';
            b.blueDidFightThisTurn = usedHeal;
            if (usedHeal) b.bluePendingActionSpeech = BLUE_ITEM_REPLY;
          }
          if (res.used && b.enemyId === 'zack_boss' && b.zackV33) {
            const itemReply = recordZackItemUsed(b.zackV33);
            b.zackV33.pendingSpeech = itemReply.speech;
            b.zackV33.pendingMood = itemReply.mood;
            b.mood = itemReply.mood;
          }
          let msg = res.message;
          if (
            res.used &&
            ITEMS[usedItemId]?.type === 'heal' &&
            this.stats.weaponId === 'burnt_pan'
          ) {
            const boosted = Math.min(this.stats.maxHp, this.stats.hp + 4);
            if (boosted > this.stats.hp) {
              this.stats.hp = boosted;
              msg += ' (+4 HP Frigideira!)';
            }
          }
          if (
            res.used &&
            b.enemyId === 'blue_boss' &&
            usedItemId === 'sea_tea' &&
            b.blueKarma > 0
          ) {
            b.blueKarma = Math.floor(b.blueKarma / 2);
            msg += ' O chá alivia metade do KARMA!';
          }
          if (
            res.used &&
            b.enemyId === 'muffet_boss' &&
            (usedItemId === 'spider_donut' || usedItemId === 'spider_cider')
          ) {
            if (routeTone(this.flags) === 'genocide') {
              msg += ' Muffet ri frio: no seu rastro de poeira, doces não compram misericórdia!';
            } else {
              b.spareable = true;
              msg += ' Muffet recebe o telegrama das aranhas e para imediatamente!';
            }
          }
          if (res.used && b.enemyId === 'asgore_boss' && usedItemId === 'butterscotch_pie') {
            b.asgoreTalkCount += 2;
            msg += ' O aroma da torta faz Asgore hesitar profundamente... o ATK dele diminuiu!';
          }
          if (b.subIdx >= this.inventory.length) {
            b.subIdx = Math.max(0, this.inventory.length - 1);
          }
          b.messageText = `* ${msg}`;
          b.subPhase = 'message';
          this.battleSparkleTimer = 0.55;
          audio.playHeal();
          this.emitSnapshot();
        }
        break;
      }

      case 'mercy_list': {
        const duoChoices: Array<'a' | 'b' | 'flee'> = [];
        if (b.duo) {
          if (!b.duo.sparedA && !b.duo.defeatedA) duoChoices.push('a');
          if (!b.duo.sparedB && !b.duo.defeatedB) duoChoices.push('b');
        }
        const options = b.duo ? duoChoices.length + (def.fleeable ? 1 : 0) : def.fleeable ? 2 : 1;
        if (b.subIdx >= options) b.subIdx = Math.max(0, options - 1);
        if (this.consumePress('cancel')) {
          b.subPhase = 'menu';
          audio.playCancel();
          return;
        }
        if (this.consumePress('up') || this.consumePress('left')) {
          b.subIdx = navigateLinearIndex(b.subIdx, options, -1);
          audio.playMoveCursor();
        }
        if (this.consumePress('down') || this.consumePress('right')) {
          b.subIdx = navigateLinearIndex(b.subIdx, options, 1);
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          if (b.duo) {
            if (b.subIdx < duoChoices.length) {
              const pick = duoChoices[b.subIdx];
              const canSpare = pick === 'a' ? b.duo.spareableA : b.duo.spareableB;
              const name = pick === 'a' ? b.duo.nameA : b.duo.nameB;
              if (canSpare) {
                if (pick === 'a') {
                  b.duo.sparedA = true;
                  if (!b.duo.sparedB && !b.duo.defeatedB) {
                    b.duo.partnerSpeech = `Ei! Você poupou ${b.duo.nameA}!`;
                    b.duo.partnerSpeechTimer = 2.6;
                    b.duo.targetIdx = 1;
                  }
                } else {
                  b.duo.sparedB = true;
                  if (!b.duo.sparedA && !b.duo.defeatedA) {
                    b.duo.partnerSpeech = `Que bom que ${b.duo.nameB} foi!`;
                    b.duo.partnerSpeechTimer = 2.6;
                    b.duo.targetIdx = 0;
                  }
                }
                const remA = b.duo.sparedA || b.duo.defeatedA ? 0 : b.duo.hpA;
                const remB = b.duo.sparedB || b.duo.defeatedB ? 0 : b.duo.hpB;
                b.enemyHp = remA + remB;
                this.battleSparkleTimer = 0.55;
                audio.playSpare();
                if ((b.duo.sparedA || b.duo.defeatedA) && (b.duo.sparedB || b.duo.defeatedB)) {
                  this.resolveBattleVictory(b.duo.defeatedA || b.duo.defeatedB ? 'killed' : 'spared');
                } else {
                  b.spareable =
                    (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
                    (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
                  b.messageText = `* Você poupou ${name}! Falta decidir o destino do parceiro.`;
                  b.subPhase = 'message';
                }
              } else {
                b.messageText = `* ${name} ainda não quer ser poupado.`;
                b.subPhase = 'message';
                audio.playConfirm();
              }
            } else if (def.fleeable) {
              audio.playSpare();
              b.messageText = '* Você fugiu rapidamente da batalha!';
              b.subPhase = 'end_wait';
              b.onWinAction = 'fled';
            }
            return;
          }
          if (b.subIdx === 0) {
            if (b.mercyDestroyed) {
              b.messageText = '* O botão POUPAR foi destruído pelo tridente de Asgore! Não há volta agora.';
              b.subPhase = 'message';
              audio.playCancel();
            } else if (b.enemyId === 'toriel_boss' && routeTone(this.flags) === 'genocide') {
              // Genocida: Toriel não baixa a guarda enquanto houver quem proteger lá fora.
              b.messageText = '* Toriel balança a cabeça: "Não. Eu não vou deixar você chegar até eles."';
              b.subPhase = 'message';
              audio.playConfirm();
            } else if (b.enemyId === 'toriel_boss') {
              b.torielSpareCount += 1;
              if (b.torielSpareCount >= 12) {
                this.resolveBattleVictory('spared');
                return;
              }
              b.messageText = this.getTorielSpareLine(b.torielSpareCount);
              b.subPhase = 'message';
              audio.playConfirm();
            } else if (b.spareable) {
              this.battleSparkleTimer = 0.65;
              this.resolveBattleVictory('spared');
            } else if (b.enemyId === 'blue_boss') {
              b.blueDidFightThisTurn = false;
              const mCount = b.blueMercyCount ?? 0;
              const mEntry = BLUE_DIALOGUES.mercyReactions[mCount % BLUE_DIALOGUES.mercyReactions.length];
              b.blueMercyCount = mCount + 1;
              b.messageText = mEntry.flavor;
              b.bluePendingActionSpeech = mEntry.bossReply;
              b.subPhase = 'message';
              audio.playConfirm();
            } else if (b.enemyId === 'zack_boss' && b.zackV33) {
              const mercyReply = recordZackMercyAttempt(b.zackV33);
              b.zackV33.pendingSpeech = mercyReply.speech;
              b.zackV33.pendingMood = mercyReply.mood;
              b.mood = mercyReply.mood;
              b.messageText = b.zackV33.isGenocide
                ? '* Você oferece misericórdia. Zack não abaixa a guarda.'
                : '* Zack ainda não quer parar o treino! Aguente até o final do duelo.';
              b.subPhase = 'message';
              audio.playConfirm();
            } else {
              b.messageText = `* Você tentou poupar ${def.name}, mas ele ainda não quer desistir.`;
              b.subPhase = 'message';
              audio.playConfirm();
            }
          } else if (def.fleeable) {
            audio.playSpare();
            b.messageText = '* Você fugiu rapidamente da batalha!';
            b.subPhase = 'end_wait';
            b.onWinAction = 'fled';
          }
        }
        break;
      }

      case 'transform': {
        b.transformTimer = (b.transformTimer ?? 0) + dt;
        if (b.transformKind === 'ex') {
          if (b.transformTimer >= 5.5) { b.transformKind = undefined; b.messageText = '* METTATON EX entra em cena! A audiência está ligada.'; b.subPhase = 'menu'; }
          break;
        }
        if (b.transformTimer >= 6) {
          b.undying = true;
          b.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
          b.enemyHp = UNDYNE_UNDYING_STATS.maxHp;
          b.undyingState = b.undyingState ?? createUndyingAdaptiveState(this.flags.killsCount + this.stats.lv);
          b.mood = 'undying';
          b.messageText = '* UNDYNE THE UNDYING bloqueia o caminho. Ela não vai cair.';
          this.flags.undyingSeen = true;
          this.flags.seenScenes = `${this.flags.seenScenes ?? ''},undying`;
          audio.pushSceneTrack('undyne_undying', 'battle');
          b.subPhase = 'menu';
        }
        break;
      }

      case 'zack_false_mercy': {
        const lines = b.genocideSeqLines ?? [];
        const idx = b.genocideSeqIndex ?? 0;
        if (!b.zackFalseMercyMenuOpen) {
          if (this.consumePress('confirm') || this.consumePress('cancel')) {
            if (idx + 1 < lines.length) {
              b.genocideSeqIndex = idx + 1;
              audio.playConfirm();
            } else {
              b.zackFalseMercyMenuOpen = true;
              b.zackFalseMercyChoiceIdx = 0;
              audio.playConfirm();
            }
          }
          break;
        }
        if (this.consumePress('left') || this.consumePress('right') || this.consumePress('up') || this.consumePress('down')) {
          b.zackFalseMercyChoiceIdx = (b.zackFalseMercyChoiceIdx ?? 0) === 0 ? 1 : 0;
          audio.playMoveCursor();
        } else if (this.consumePress('confirm')) {
          const pickedMercy = (b.zackFalseMercyChoiceIdx ?? 0) === 1;
          if (b.zackV33) b.zackV33.falseMercyChoice = pickedMercy ? 'mercy' : 'fight';
          this.flags.zackFalseMercyChoice = pickedMercy ? 'mercy' : 'fight';
          if (pickedMercy) {
            // Aceita MERCY genuinamente -> música suaviza -> 5 falas de esperança -> golpe automático inesperado
            audio.playMusic('home');
            b.mood = 'happy';
            b.subPhase = 'zack_false_mercy_hope';
            b.genocideSeqLines = ZACK_GENOCIDE_MERCY_HOPE_LINES.map((text) => ({
              text,
              speaker: 'Zack' as const,
              phase: 'hope',
            }));
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            audio.playSpare();
          } else {
            // Escolheu FIGHT -> golpe imediato -> despedida + cachecol na neve
            audio.playAttackSlash();
            audio.playEnemyHit();
            b.enemyHp = 0;
            b.hurtTimer = 0.65;
            b.slashTimer = 0.55;
            b.mood = 'sad';
            b.subPhase = 'zack_death_anim';
            b.genocideSeqLines = ZACK_GENOCIDE_FAREWELL_LINES.map((text) => ({
              text,
              speaker: 'Zack' as const,
              phase: 'farewell',
            }));
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.zackDeathScarfY = 0;
          }
          this.justPressed.clear();
        }
        break;
      }

      case 'zack_false_mercy_hope': {
        const lines = b.genocideSeqLines ?? [];
        const idx = b.genocideSeqIndex ?? 0;
        if (this.consumePress('confirm') || this.consumePress('cancel')) {
          if (idx + 1 < lines.length) {
            b.genocideSeqIndex = idx + 1;
            audio.playConfirm();
          } else {
            // Golpe automático inesperado encerra a esperança de Zack
            audio.playAttackSlash();
            audio.playEnemyHit();
            audio.playMusic('tense');
            b.enemyHp = 0;
            b.hurtTimer = 0.7;
            b.slashTimer = 0.55;
            b.mood = 'shocked';
            b.subPhase = 'zack_death_anim';
            b.genocideSeqLines = ZACK_GENOCIDE_FAREWELL_LINES.map((text) => ({
              text,
              speaker: 'Zack' as const,
              phase: 'farewell',
            }));
            b.genocideSeqIndex = 0;
            b.genocideSeqTimer = 0;
            b.zackDeathScarfY = 0;
            this.justPressed.clear();
          }
        }
        break;
      }

      case 'zack_death_anim':
      case 'toriel_death_seq':
      case 'undyne_death_seq':
      case 'blue_finisher_ending': {
        const lines = b.genocideSeqLines ?? [];
        const idx = b.genocideSeqIndex ?? 0;
        b.genocideSeqTimer = (b.genocideSeqTimer ?? 0) + dt;
        if (b.subPhase === 'zack_death_anim' && idx >= lines.length - 3) {
          b.zackDeathScarfY = Math.min(48, (b.zackDeathScarfY ?? 0) + dt * 24);
        }
        const curLine = lines[idx];
        const minPause = curLine?.pause ?? 0;
        const canAdvance = b.genocideSeqTimer >= minPause;
        if (canAdvance && (this.consumePress('confirm') || this.consumePress('cancel'))) {
          if (idx + 1 < lines.length) {
            b.genocideSeqIndex = idx + 1;
            b.genocideSeqTimer = 0;
            audio.playConfirm();
          } else {
            this.resolveBattleVictory('killed');
          }
        }
        break;
      }

      case 'message': {
        if (this.consumePress('confirm') || this.consumePress('cancel')) {
          if (b.lostSoulPostMsg === 'menu') {
            b.lostSoulPostMsg = null;
            b.subPhase = 'menu';
            this.justPressed.clear();
            this.emitSnapshot();
          } else if (b.lostSoulPostMsg === 'finish') {
            b.lostSoulPostMsg = null;
            b.activeLostSoul = null;
            b.lostSoulProgress = 0;
            b.lostSoulStep = 0;
            b.greenTurn = false;
            b.shield = undefined;
            b.soulMode = 'red';
            if ((b.asrielSavedMask & 15) === 15 && b.asrielPhase < 4) {
              b.asrielPhase = 4;
              b.asrielFinalSeqStep = 0;
              b.mood = 'angel';
              b.flavorText = '* Todos os seus amigos voltaram à luz! Asriel prepara seu golpe final desesperado...';
              this.startDodgePhase();
            } else {
              b.subPhase = 'menu';
              this.justPressed.clear();
              this.emitSnapshot();
            }
          } else if (b.lostSoulPostMsg === 'dodge') {
            b.lostSoulPostMsg = null;
            this.startDodgePhase();
          } else {
            this.beginEnemyTurn();
          }
        }
        break;
      }

      case 'enemy_speech': {
        if (this.consumePress('confirm') || this.consumePress('cancel')) {
          if (b.enemyId === 'flowey_tutorial') {
            if (b.floweyStep === 0) {
              b.floweyStep = 1;
              b.mood = 'wicked';
              b.subPhase = 'dodge';
              b.dodgeTimer = 3.2;
              b.soulX = 160;
              b.soulY = 146;
              b.bullets = spawnEnemyBullets(
                'flowey_tutorial',
                { x: 102, y: 104, w: 116, h: 84 },
                0,
                this.stats.hp,
                0
              );
            }
          } else if (b.enemyId === 'blue_boss' && b.blueSpeechQueue && b.blueSpeechQueue.length > 0) {
            b.enemySpeech = b.blueSpeechQueue.shift()!;
            this.justPressed.clear();
          } else if (b.enemyId === 'blue_boss' && b.bluePostSpeechAction === 'menu') {
            b.bluePostSpeechAction = 'dodge';
            b.subPhase = 'menu';
            this.justPressed.clear();
            this.navHoldDir = null;
            this.navHoldTimer = 0;
            this.emitSnapshot();
          } else if (b.genocideSpeechQueue && b.genocideSpeechQueue.length > 0) {
            b.enemySpeech = b.genocideSpeechQueue.shift()!;
            this.justPressed.clear();
          } else if (b.postSpeechToMenu) {
            b.postSpeechToMenu = false;
            b.subPhase = 'menu';
            this.justPressed.clear();
            this.navHoldDir = null;
            this.navHoldTimer = 0;
            this.emitSnapshot();
          } else {
            this.startDodgePhase();
          }
        }
        break;
      }

      case 'dodge': {
        if (b.enemyId === 'blue_boss' && b.bluePm && b.bluePattern) {
          const box = b.blueBox;
          const moveAxis = this.getMoveAxis();
          const jumpHeld = this.isHeld('up') || this.isHeld('confirm') || this.dpadDir.y < -0.25;
          const focusing = this.isHeld('cancel');
          const slowMult =
            this.stats.armorId === 'cloudy_glasses' || this.stats.weaponId === 'torn_notebook' ? 1.25 : 1;
          const armorInvBonus =
            this.stats.armorId === 'cloudy_glasses' || this.stats.weaponId === 'torn_notebook' ? 0.025 : 0;

          // Fixed-timestep accumulator guarantees identical timing/spawns/physics across 30, 60, 75, and 120 FPS
          b.blueFixedAccum = Math.min(0.1, (b.blueFixedAccum ?? 0) + dt);
          let finishedRound = false;
          let invulnLeft = b.invulnTimer;

          while (b.blueFixedAccum >= BLUE_FIXED_DT - 1e-9) {
            b.blueFixedAccum -= BLUE_FIXED_DT;
            const stepDt = BLUE_FIXED_DT;
            const stepIdx = b.blueFixedStep ?? 0;
            const prevT = stepIdx * stepDt;
            b.blueFixedStep = stepIdx + 1;
            b.blueRoundTimer = (stepIdx + 1) * stepDt;
            if (invulnLeft > 0) invulnLeft = Math.max(0, invulnLeft - stepDt);

            b.bluePattern.update(stepDt, prevT, box, b.bluePm, b.blueSoul, {
              setSoulMode: (mode) => {
                if (b.blueSoulMode !== mode) {
                  b.blueSoulMode = mode;
                  b.blueSoul.vy = 0;
                  b.blueSoul.grounded = false;
                }
              },
              onFlash: (alpha) => {
                b.blueFlashAlpha = Math.max(b.blueFlashAlpha, alpha);
              },
              onShake: (dur) => {
                b.blueShakeTimer = Math.max(b.blueShakeTimer, dur);
              },
              onAttackAnim: (dur) => {
                b.blueAttackAnim = Math.max(b.blueAttackAnim, dur);
              },
              onExpr: (expr) => {
                b.blueExpr = expr;
              },
              playAudio: true,
            });

            b.bluePm.update(stepDt, box, b.blueSoul, {
              onShake: (dur) => {
                b.blueShakeTimer = Math.max(b.blueShakeTimer, dur);
              },
              onFlash: (alpha) => {
                b.blueFlashAlpha = Math.max(b.blueFlashAlpha, alpha);
              },
              playAudio: true,
            });

            stepBlueSoulWithManager(stepDt, box, b.blueSoul, b.blueSoulMode, b.bluePm, {
              moveX: moveAxis.x,
              moveY: moveAxis.y,
              jumpHeld,
              focusing,
            });
            b.soulX = b.blueSoul.x;
            b.soulY = b.blueSoul.y;

            const rawHit = b.bluePm.checkCollisions(b.blueSoul, box);
            if (rawHit > 0 && invulnLeft <= 0) {
              invulnLeft = BLUE_INVULN_DURATION + armorInvBonus;
              b.invulnTimer = invulnLeft;
              const res = computeBlueKarmaHit(this.stats.hp, this.stats.maxHp, b.blueKarma, b.bluePm.lastHit);
              this.stats.hp = res.nextHp;
              b.blueKarma = res.nextKarma;
              b.hurtTimer = 0.14;
              audio.playHurt();
              this.emitSnapshot();
              if (this.stats.hp <= 0) {
                recordBlueDeath();
                this.mode = 'gameover';
                audio.playMusic('none');
                this.emitSnapshot();
                return;
              }
            }

            this.tickBlueKarma(stepDt, slowMult);

            if (b.blueRoundTimer >= b.bluePattern.duration) {
              finishedRound = true;
              break;
            }
          }

          b.invulnTimer = invulnLeft;
          b.dodgeTimer = Math.max(0, b.bluePattern.duration - b.blueRoundTimer);

          if (finishedRound) {
            const wasIntroRound = b.blueRound === 0;
            if (this.stats.armorId === 'stained_apron' && this.stats.hp > 0 && this.stats.hp < this.stats.maxHp) {
              this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 1);
              this.battleSparkleTimer = 0.45;
              this.emitSnapshot();
            }
            if (wasIntroRound) {
              b.blueRound = 1;
            } else if (b.blueDidFightThisTurn) {
              b.blueRound = Math.min(BLUE_TOTAL_ROUNDS + 1, b.blueRound + 1);
            }
            b.blueDidFightThisTurn = false;
            b.blueDodgeCount = b.blueRound;
            b.turnNumber += 1;
            b.bluePm.clear();
            b.bluePattern = null;
            b.blueSoulMode = 'red';
            b.blueFixedAccum = 0;
            b.blueFixedStep = 0;
            b.blueExpr = b.blueRound > BLUE_TOTAL_ROUNDS ? 'tired' : 'normal';
            b.mood = b.blueRound >= 17 ? 'tired' : 'angry';
            b.flavorText = getBlueFlavorText(b.blueRound, b.blueDeathCount ?? 0);
            if (wasIntroRound && BLUE_DIALOGUES.postIntroAttack.length > 0) {
              b.enemySpeech = BLUE_DIALOGUES.postIntroAttack[0].text;
              b.blueExpr = BLUE_DIALOGUES.postIntroAttack[0].expr;
              b.blueSpeechQueue = BLUE_DIALOGUES.postIntroAttack.slice(1).map((l) => l.text);
              b.bluePostSpeechAction = 'menu';
              b.subPhase = 'enemy_speech';
            } else {
              b.subPhase = 'menu';
            }
            this.justPressed.clear();
            this.navHoldDir = null;
            this.navHoldTimer = 0;
            this.emitSnapshot();
          }
          break;
        }

        const zackRt = b.enemyId === 'zack_boss' ? b.zackV33 ?? null : null;
        if (zackRt && zackRt.activeRound) {
          const zr = zackRt.activeRound;
          zackRt.roundElapsed += dt;
          // Trocas programadas de alma (vermelha ↔ azul)
          if (zr.soulSwitches) {
            let targetMode = zr.initialSoulMode;
            for (const sw of zr.soulSwitches) {
              if (zackRt.roundElapsed >= sw.at) targetMode = sw.mode;
            }
            if (b.soulMode !== targetMode) {
              b.soulMode = targetMode;
              b.soulVy = 0;
              b.soulGrounded = targetMode === 'blue' && b.soulY >= zackRt.currentArena.y + zackRt.currentArena.h - 7;
            }
          }
          // Arena dinâmica (fechamento no R9 Pacifista / contenção R10 & R13 Genocida)
          zackRt.currentArena = interpolateZackArena(zr.arenaKeyframes, zackRt.roundElapsed);
          // Disparo progressivo dos ossos (sem poluição de telégrafos futuros!)
          if (!zackRt.interruptedThisRound) {
            while (
              zackRt.spawnCursor < zr.events.length &&
              zr.events[zackRt.spawnCursor].spawnAt <= zackRt.roundElapsed + 0.001
            ) {
              b.bullets.push(zackEventToBullet(zr.events[zackRt.spawnCursor]));
              zackRt.spawnCursor += 1;
            }
          }
          // Auto-interrupção dramática do ataque especial (Pacifista Round 9)
          if (
            zr.interruptAt !== undefined &&
            !zackRt.interruptedThisRound &&
            zackRt.roundElapsed >= zr.interruptAt
          ) {
            zackRt.interruptedThisRound = true;
            zackRt.round9Interrupted = true;
            b.mood = 'shocked';
            if (zr.interruptSpeech) b.enemySpeech = zr.interruptSpeech;
            b.bullets.forEach((bul) => {
              bul.damage = 0;
              bul.vx = 0;
              bul.vy = 0;
              bul.maxAge = Math.min(bul.maxAge, bul.age + 0.65);
            });
            audio.playCancel();
          }
        }
        const arena = zackRt ? zackRt.currentArena : { x: 102, y: 104, w: 116, h: 84 };
        const lanes = [arena.y + 18, arena.y + arena.h / 2, arena.y + arena.h - 18];
        const moveAxis = this.getMoveAxis();
        let sx = moveAxis.x;
        let sy = moveAxis.y;
        if (b.greenTurn) { // alma verde: a alma fica parada e o escudo aponta para onde você pressiona
          b.shield =
            Math.abs(sy) >= Math.abs(sx)
              ? sy < -0.25 ? 'up' : sy > 0.25 ? 'down' : (b.shield ?? 'up')
              : sx < -0.25 ? 'left' : sx > 0.25 ? 'right' : (b.shield ?? 'up');
          sx = 0; sy = 0;
        }
        const focusing = this.isHeld('cancel');
        const soulSpeed = focusing
          ? (b.soulMode === 'purple' ? 52 : b.soulMode === 'blue' ? 48 : 46)
          : b.soulMode === 'purple'
          ? 84
          : b.soulMode === 'blue'
          ? 82
          : 74;
        let soulMoved = false;

        if (b.soulMode === 'purple') {
          if (this.consumePress('up')) {
            b.purpleLane = Math.max(0, b.purpleLane - 1) as 0 | 1 | 2;
            audio.playMoveCursor();
            soulMoved = true;
          }
          if (this.consumePress('down')) {
            b.purpleLane = Math.min(2, b.purpleLane + 1) as 0 | 1 | 2;
            audio.playMoveCursor();
            soulMoved = true;
          }
          b.soulX = Math.max(arena.x + 8, Math.min(arena.x + arena.w - 8, b.soulX + sx * soulSpeed * dt));
          b.soulY = lanes[b.purpleLane];
          if (Math.abs(sx) > 0.01) soulMoved = true;
        } else if (b.soulMode === 'blue') {
          // Blue Soul gravity & jump physics (reusing BLB gravity constants scaled for standard arena)
          const grav = BLUE_GRAVITY * 0.9;
          const jumpVel = BLUE_JUMP_VEL * 0.92;
          const jumpCut = BLUE_JUMP_CUT * 0.92;
          const jumpHeld = this.isHeld('up') || this.isHeld('confirm');
          b.soulX = Math.max(arena.x + 6, Math.min(arena.x + arena.w - 6, b.soulX + sx * soulSpeed * dt));
          if (jumpHeld && b.soulGrounded) {
            b.soulVy = jumpVel;
            b.soulGrounded = false;
            audio.playMoveCursor();
          }
          if (!jumpHeld && (b.soulVy ?? 0) < jumpCut) {
            b.soulVy = jumpCut;
          }
          b.soulVy = (b.soulVy ?? 0) + grav * dt;
          b.soulY += b.soulVy * dt;
          const floorY = arena.y + arena.h - 6;
          const ceilY = arena.y + 6;
          if (b.soulY >= floorY) {
            b.soulY = floorY;
            b.soulVy = 0;
            b.soulGrounded = true;
          } else {
            b.soulGrounded = false;
          }
          if (b.soulY <= ceilY) {
            b.soulY = ceilY;
            if ((b.soulVy ?? 0) < 0) b.soulVy = 0;
          }
          soulMoved = Math.abs(sx) > 0.01 || !b.soulGrounded || Math.abs(b.soulVy ?? 0) > 1;
        } else {
          if (sx !== 0 && sy !== 0) {
            sx *= 0.7071;
            sy *= 0.7071;
          }
          soulMoved = Math.abs(sx) > 0.01 || Math.abs(sy) > 0.01;
          b.soulX = Math.max(arena.x + 6, Math.min(arena.x + arena.w - 6, b.soulX + sx * soulSpeed * dt));
          b.soulY = Math.max(arena.y + 6, Math.min(arena.y + arena.h - 6, b.soulY + sy * soulSpeed * dt));
        }

        if (b.soulMode === 'yellow') {
          b.shotCooldown = Math.max(0, b.shotCooldown - dt);
          if ((this.consumePress('confirm') || this.isHeld('confirm')) && b.shotCooldown <= 0) {
            b.playerShots.push({ x: b.soulX, y: b.soulY - 7, vy: -195 });
            b.shotCooldown = 0.22;
            audio.playPuzzleClick();
          }
          for (const shot of b.playerShots) {
            shot.y += shot.vy * dt;
            for (const bul of b.bullets) {
              if (bul.shootable && bul.age < bul.maxAge) {
                if (Math.hypot(shot.x - bul.x, shot.y - bul.y) <= bul.radius + 5.5) {
                  bul.age = bul.maxAge + 1;
                  shot.y = -999;
                  b.ratings = Math.min(100, b.ratings + 12);
                  if (b.exMode) b.exRatings = Math.min(12000, b.exRatings + 120);
                  this.battleSparkleTimer = 0.35;
                  audio.playEnemyHit();
                  if (b.enemyId === 'mettaton_boss') {
                    if (b.exMode) {
                      if (checkExSpareThreshold(b, routeTone(this.flags))) b.spareable = true;
                    } else if (b.ratings >= 100) {
                      b.spareable = true;
                    }
                  }
                  break;
                }
              }
            }
          }
          b.playerShots = b.playerShots.filter((s) => s.y > arena.y - 6);
        }

        // Check if any active bullet exerts Blue's telekinetic gravity pull
        let activePull: { gx: number; gy: number } | null = null;
        for (const bul of b.bullets) {
          const delay = bul.delay ?? 0;
          if (bul.gravityPull && bul.age >= delay && bul.age < bul.maxAge) {
            activePull = bul.gravityPull;
            break;
          }
        }
        b.activeGravityPull = activePull;
        if (activePull && b.soulMode !== 'purple') {
          b.soulX = Math.max(arena.x + 6, Math.min(arena.x + arena.w - 6, b.soulX + activePull.gx * dt));
          b.soulY = Math.max(arena.y + 6, Math.min(arena.y + arena.h - 6, b.soulY + activePull.gy * dt));
        }

        // Snowdin: detecta movimento da alma (Doggo e Greater Dog reagem a ele).
        if (b.enemyId === 'doggo' || b.enemyId === 'greater_dog') {
          if (trackSoul(b, b.soulX, b.soulY)) {
            if (b.enemyId === 'greater_dog' && !b.snow?.barked) { // acordou: BARK na direção da alma
              b.snow!.barked = true;
              for (let k = 0; k < 3; k++) b.bullets.push({ kind: 'note', x: 160, y: 182, vx: (b.soulX - 160) * 0.9 + (k - 1) * 14, vy: (b.soulY - 182) * 0.9, radius: 4, damage: 5, delay: k * 0.15, age: 0, maxAge: 2.5 } as any);
            }
          }
        }

        // Alma verde: seta que chega ao centro é bloqueada se o escudo estiver no lado de onde ela vem.
        if (b.greenTurn) {
          for (const bul of b.bullets) {
            if (!(bul as any).green || bul.age < (bul.delay ?? 0)) continue;
            if (Math.hypot(bul.x - b.soulX, bul.y - b.soulY) > 18) continue;
            const side = Math.abs(bul.vx) > Math.abs(bul.vy) ? (bul.vx > 0 ? 'left' : 'right') : (bul.vy > 0 ? 'up' : 'down');
            if (b.shield === side) {
              bul.age = bul.maxAge + 1;
              this.battleSparkleTimer = Math.max(this.battleSparkleTimer, 0.14);
              audio.playMoveCursor();
            }
          }
        }

        // Update bullets
        for (const bul of b.bullets) {
          bul.age += dt;
          const delay = bul.delay ?? 0;
          if (bul.age < delay) {
            // Telegraphing warm-up: do not move or hurt SOUL yet
            continue;
          }
          const activeAge = bul.age - delay;
          if (bul.homing && activeAge < 1.2) {
            const hx = b.soulX - bul.x;
            const hy = b.soulY - bul.y;
            const hdist = Math.hypot(hx, hy) || 1;
            bul.vx += (hx / hdist) * 48 * dt;
            bul.vy += (hy / hdist) * 48 * dt;
          }
          if (bul.accelX) bul.vx += bul.accelX * dt;
          if (bul.accelY) bul.vy += bul.accelY * dt;
          if (bul.gravity) {
            bul.vy += bul.gravity * dt;
          }
          let waveDx = 0;
          let waveDy = 0;
          if (bul.waveAmp && bul.waveFreq) {
            const waveVel = Math.cos(activeAge * bul.waveFreq) * bul.waveAmp;
            if (bul.waveAxis === 'y') waveDy = waveVel;
            else waveDx = waveVel;
          }
          bul.x += (bul.vx + waveDx) * dt;
          bul.y += (bul.vy + waveDy) * dt;

          if (bul.bounce) {
            if (bul.x < arena.x + 4) {
              bul.x = arena.x + 4;
              bul.vx = Math.abs(bul.vx);
            } else if (bul.x > arena.x + arena.w - 4) {
              bul.x = arena.x + arena.w - 4;
              bul.vx = -Math.abs(bul.vx);
            }
            if (bul.y > arena.y + arena.h - 4) {
              bul.y = arena.y + arena.h - 4;
              bul.vy = -Math.abs(bul.vy) * 0.9;
            }
            if (bul.y < arena.y + 4) {
              bul.y = arena.y + 4;
              bul.vy = Math.abs(bul.vy);
            }
          }

          // Hit test with SOUL (respecting green heal pellets + blue=stay still / orange=keep moving rules!)
          if (bul.age < bul.maxAge && checkBulletOverlapSoul(bul, b.soulX, b.soulY)) {
            if (bul.kind === 'heal_pellet') {
              bul.age = bul.maxAge + 1;
              this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + (pelletHeal(b) >= 0 ? pelletHeal(b) : vegetoidPellet(b)));
              this.battleSparkleTimer = 0.45;
              audio.playHeal();
              this.emitSnapshot();
              continue;
            }
            if (b.invulnTimer <= 0 && doesBulletHurtSoul(bul.rule, soulMoved)) {
              audio.playHurt();
              if (b.enemyId === 'flowey_tutorial') {
                this.stats.hp = 1;
                b.bullets = [];
                b.dodgeTimer = 0.05;
                break;
              }
              const dmg =
                b.enemyId === 'asriel_boss'
                  ? Math.max(4, bul.damage - b.asrielHopeStacks)
                  : calculateEnemyDamage(bul.damage, this.stats);
              this.stats.hp = Math.max(0, this.stats.hp - dmg);
              b.exHit = true;
              b.lastTurnHitPlayer = true;
              b.invulnTimer = 0.95;
              this.emitSnapshot();
              if (b.enemyId === 'zack_boss' && b.zackV33) {
                b.zackV33.hitsTakenThisRound += 1;
                b.zackV33.totalHitsTaken += 1;
              }
              if (this.stats.hp <= 0) {
                if (b.enemyId === 'zack_boss' && b.zackV33 && isZackCaptureAllowed(b.zackV33.route)) {
                  // Pacifista/Neutra: Frisk NUNCA morre para Zack! Ele interrompe o ataque e captura com 1 HP.
                  this.stats.hp = 1;
                  const nextCaptures = Number(this.flags.zackCaptures ?? 0) + 1;
                  this.flags.zackCaptures = nextCaptures;
                  const existingSave = loadLocalSave();
                  if (existingSave) {
                    writeLocalSave({
                      ...existingSave,
                      flags: { ...existingSave.flags, zackCaptures: nextCaptures },
                    });
                  }
                  b.bullets = [];
                  b.soulMode = 'red';
                  b.zackV33.currentArena = { ...ZACK_BASE_ARENA };
                  b.zackV33.activeRound = null;
                  b.zackV33.captureActiveLines = getZackCaptureLines(nextCaptures);
                  b.zackV33.captureDialogueIndex = 0;
                  b.zackV33.captureOptionsOpen = false;
                  b.zackV33.captureChoiceIdx = 0;
                  b.mood = 'shocked';
                  b.enemySpeech = 'P-PARA TUDO!!';
                  b.subPhase = 'zack_capture';
                  b.invulnTimer = 0;
                  this.justPressed.clear();
                  audio.playCancel();
                  this.emitSnapshot();
                  return;
                }
                if (b.enemyId === 'asriel_boss') {
                  this.stats.hp = this.stats.maxHp;
                  b.refusedDeathCount += 1;
                  b.exHit = true;
              b.invulnTimer = 1.6;
                  this.battleSparkleTimer = 0.7;
                  b.flavorText = '* MAS ELA RECUSOU. Sua ALMA se recusa a quebrar enquanto seus amigos acreditam em você!';
                  audio.playSave();
                  this.emitSnapshot();
                } else {
                  if (
                    routeTone(this.flags) === 'genocide' &&
                    b.enemyId === 'undyne_boss' &&
                    Boolean(b.undying) &&
                    this.stats.hp <= 0
                  ) {
                    this.persistUndyneRetryFlag(true);
                  }
                  this.mode = 'gameover';
                  audio.playMusic('none');
                  this.emitSnapshot();
                  return;
                }
              }
            }
          }
        }

        b.bullets = b.bullets.filter((bul) => {
          if (bul.age >= bul.maxAge) return false;
          if (!bul.bounce && bul.age > (bul.delay ?? 0) + 0.35) {
            const outRight = bul.x > arena.x + arena.w + 26 && bul.vx >= 0;
            const outLeft = bul.x < arena.x - 26 && bul.vx <= 0;
            const outBottom = bul.y > arena.y + arena.h + 26 && bul.vy >= 0;
            const outTop = bul.y < arena.y - 26 && bul.vy <= 0;
            if (outRight || outLeft || outBottom || outTop) return false;
          }
          return true;
        });
        b.dodgeTimer -= dt;
        if (b.dodgeTimer <= 0) {
          if (b.enemyId === 'flowey_tutorial') {
            this.battle = null;
            this.mode = 'dialogue';
            this.startEventDialogue('flowey_after_tutorial_rescue');
            return;
          }
          if (this.stats.armorId === 'stained_apron' && this.stats.hp > 0 && this.stats.hp < this.stats.maxHp) {
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 1);
            this.battleSparkleTimer = 0.45;
            this.emitSnapshot();
          }
          b.playerShots = [];
          b.turnNumber += 1;
          if (b.enemyId === 'mettaton_boss' && b.exMode) {
            const exEndMsg = exResolveEndOfDodge(b as any, routeTone(this.flags));
            if (exEndMsg) b.flavorText = exEndMsg;
          }
          if (
            b.enemyId === 'asgore_boss' &&
            classifyAct5Route(this.flags) === 'true_pacifist' &&
            (b.turnNumber >= 14 || b.enemyHp <= Math.round(b.enemyMaxHp * 0.16))
          ) {
            this.battle = null;
            this.surpriseOverlayKind = 'toriel_interrupt';
            this.surpriseOverlayTimer = 1.2;
            this.startEventDialogue('true_pacifist_toriel_interrupt');
            return;
          }
          if (b.enemyId === 'zack_boss' && b.zackV33) {
            const finishedRound = b.zackV33.activeRound;
            b.zackV33.lastRoundDodgedClean = b.zackV33.hitsTakenThisRound === 0;
            b.zackV33.hitsTakenThisRound = 0;
            b.zackV33.currentArena = { ...ZACK_BASE_ARENA };
            b.zackV33.activeRound = null;
            b.bullets = [];
            if (finishedRound?.postRoundFlag === 'round9_interrupted') {
              b.zackV33.round9Interrupted = true;
            }
            if (finishedRound?.postRoundFlag === 'round12_cleared') {
              b.zackV33.round12Cleared = true;
              if (!b.zackV33.isGenocide) {
                b.spareable = true;
                b.enemySpeech = ZACK_PACIFIST_FINAL_SPEECH;
                b.mood = 'happy';
              }
            }
            if (finishedRound?.postRoundFlag === 'round13_cleared') {
              b.zackV33.round13Cleared = true;
              b.enemySpeech = ZACK_GENOCIDE_EXHAUSTED_SPEECH;
              b.mood = 'sad';
            }
            if (finishedRound?.postRoundFlag === 'round14_cleared' && b.zackV33.isGenocide) {
              b.zackV33.round14Cleared = true;
              b.zackV33.falseMercyTriggered = true;
              b.zackV33.roundIndex += 1;
              b.mood = 'tired';
              b.subPhase = 'zack_false_mercy';
              b.genocideSeqLines = ZACK_GENOCIDE_FALSE_MERCY_LINES.map((text) => ({
                text,
                speaker: 'Zack' as const,
                phase: 'exhausted',
              }));
              b.genocideSeqIndex = 0;
              b.genocideSeqTimer = 0;
              b.zackFalseMercyMenuOpen = false;
              b.zackFalseMercyChoiceIdx = 0;
              audio.playMusic('tense');
              this.justPressed.clear();
              this.navHoldDir = null;
              this.navHoldTimer = 0;
              break;
            }
            b.zackV33.roundIndex += 1;
            b.flavorText = finishedRound
              ? getZackPostRoundFlavor(b.zackV33, finishedRound)
              : def.flavorTexts[b.turnNumber % def.flavorTexts.length] ?? b.flavorText;
            b.subPhase = 'menu';
            this.justPressed.clear();
            this.navHoldDir = null;
            this.navHoldTimer = 0;
            break;
          }
          if (
            b.enemyId === 'undyne_boss' &&
            b.undying &&
            b.undyingState &&
            isUndyingRoundLimitReached(b.undyingState)
          ) {
            this.concludeUndyingBattle();
            break;
          }
          if (b.enemyId === 'asriel_boss') {
            if (b.activeLostSoul) {
              const grp = LOST_SOUL_GROUPS[b.activeLostSoul];
              b.lostSoulStep = (b.lostSoulStep ?? 0) + 1;
              b.flavorText = `* ALMA PERDIDA: ${grp.name} (${b.lostSoulProgress ?? 0}/${grp.acts.length}) — Escolha um ato para despertar suas memórias!`;
              b.activeGravityPull = null;
              b.soulMode = 'red';
              b.subPhase = 'menu';
              this.justPressed.clear();
              this.navHoldDir = null;
              this.navHoldTimer = 0;
              break;
            }
            if (b.asrielPhase === 1 && b.turnNumber >= 4) {
              b.asrielPhase = 2;
              b.asrielTransformTimer = 1.6;
              b.mood = 'angel';
              audio.pushSceneTrack('asriel_phase2', 'battle');
              audio.playSave();
              b.flavorText = '* O cosmos se desfaz em asas prismáticas! Asriel Dreemurr assume sua Forma Final — o ANJO DA MORTE!';
            } else if (b.asrielPhase === 2 && b.turnNumber >= 7) {
              b.asrielPhase = 3;
              b.mood = 'angel';
              b.flavorText = '* O botão AGIR brilha em ouro: agora ele é SALVAR! Alcance as 4 ALMAS PERDIDAS dentro de Asriel!';
            } else if (b.asrielPhase === 4 && (b.asrielFinalSeqStep ?? 0) < 3) {
              b.asrielFinalSeqStep = (b.asrielFinalSeqStep ?? 0) + 1;
              this.startDodgePhase();
              break;
            } else if ((b.asrielSavedMask & 15) === 15 && b.asrielPhase < 4) {
              b.asrielPhase = 4;
              b.asrielFinalSeqStep = 0;
              b.mood = 'angel';
              b.flavorText = '* Todos os amigos responderam! Asriel reúne o último vestígio de energia...';
            } else {
              b.mood = b.asrielPhase === 1 ? 'god' : b.asrielPhase >= 4 && (b.asrielFinalSeqStep ?? 0) >= 4 ? 'saved' : 'angel';
              const flavors = def.flavorTexts;
              b.flavorText = flavors[b.turnNumber % flavors.length] ?? b.flavorText;
            }
          } else {
            b.mood = b.enemyId === 'lesser_dog' ? b.mood : 'normal';
            const flavors = def.flavorTexts;
            b.flavorText = flavors[b.turnNumber % flavors.length] ?? b.flavorText;
          }
          b.activeGravityPull = null;
          b.subPhase = 'menu';
          this.justPressed.clear();
          this.navHoldDir = null;
          this.navHoldTimer = 0;
        }
        break;
      }

      case 'zack_capture': {
        const zrt = b.zackV33;
        if (!zrt) {
          b.subPhase = 'menu';
          break;
        }
        const totalCaptures = Number(this.flags.zackCaptures ?? 0);
        const choices = getZackCaptureChoices(totalCaptures);
        if (!zrt.captureOptionsOpen) {
          if (this.consumePress('confirm') || this.consumePress('cancel')) {
            if (zrt.captureDialogueIndex + 1 < zrt.captureActiveLines.length) {
              zrt.captureDialogueIndex += 1;
              audio.playConfirm();
            } else {
              zrt.captureOptionsOpen = true;
              zrt.captureChoiceIdx = 0;
              audio.playConfirm();
            }
          }
          break;
        }
        if (this.consumePress('up') || this.consumePress('left')) {
          zrt.captureChoiceIdx = navigateLinearIndex(zrt.captureChoiceIdx, choices.length, -1);
          audio.playMoveCursor();
        } else if (this.consumePress('down') || this.consumePress('right')) {
          zrt.captureChoiceIdx = navigateLinearIndex(zrt.captureChoiceIdx, choices.length, 1);
          audio.playMoveCursor();
        } else if (this.consumePress('confirm')) {
          const picked = choices[zrt.captureChoiceIdx]?.id ?? 'retry';
          if (picked === 'retry') {
            this.stats.hp = this.stats.maxHp;
            audio.playConfirm();
            this.startBattle('zack_boss', 'zack_boss_complete');
          } else if (picked === 'skip') {
            // Pular após 3 capturas: avança história SEM marcar vitória normal nem conceder XP/OURO/POUPADOS!
            this.stats.hp = this.stats.maxHp;
            this.flags.zackBossDone = true;
            this.flags.zackBattleSkipped = true;
            this.flags.zackOutcome = 'none';
            this.battle = null;
            this.rooms = buildAllRooms(this.flags);
            this.mode = 'dialogue';
            this.updateRoomMusic();
            audio.playConfirm();
            this.startDialogue(getZackSkippedPostDialogue());
            return;
          } else {
            // Voltar à arena com HP restaurado (sem marcar batalha como concluída)
            this.stats.hp = this.stats.maxHp;
            this.battle = null;
            this.playerX = 188;
            this.playerY = 120;
            this.facing = 'right';
            this.mode = 'overworld';
            this.updateRoomMusic();
            audio.playCancel();
            this.emitSnapshot();
            return;
          }
        }
        break;
      }

      case 'show_quiz': {
        if (b.quizFeedbackTimer > 0) {
          b.quizFeedbackTimer -= dt;
          if (b.quizFeedbackTimer <= 0) {
            b.quizFeedback = '';
            b.quizIndex += 1;
            b.quizOptionIdx = 0;
            b.quizTimer = 18;
            if (b.quizIndex >= QUIZ_QUESTIONS.length) {
              this.flags.quizShowDone = true;
              this.flags.quizScore = b.quizScore;
              this.battle = null;
              this.rooms = buildAllRooms(this.flags);
              this.mode = 'overworld';
              this.updateRoomMusic();
              this.startEventDialogue('post_quiz_show_dialogue');
              return;
            }
          }
          break;
        }
        b.quizTimer = Math.max(0, b.quizTimer - dt);
        for (const dir of ['left', 'right', 'up', 'down'] as const) {
          if (this.consumePress(dir)) {
            b.quizOptionIdx = navigateGridIndex(b.quizOptionIdx, 4, 2, dir);
            audio.playMoveCursor();
          }
        }
        if (this.consumePress('confirm') || b.quizTimer <= 0) {
          const q = QUIZ_QUESTIONS[b.quizIndex];
          const isCorrect = b.quizTimer > 0 && b.quizOptionIdx === q.correctIdx;
          if (isCorrect) {
            b.quizScore += 1;
            b.ratings = Math.min(100, b.ratings + 20);
            b.quizFeedback = 'CORRETO!! Fabuloso, querida!! (+20 IBOPE)';
            this.battleSparkleTimer = 0.5;
            audio.playSpare();
          } else {
            this.stats.hp = Math.max(1, this.stats.hp - 2);
            b.quizFeedback = 'ERROU!! Choque dramático ao vivo! (-2 HP)';
            audio.playHurt();
            this.emitSnapshot();
          }
          b.quizFeedbackTimer = 1.05;
        }
        break;
      }

      case 'show_cooking': {
        const stage = b.cookingStage ?? 1;
        if ((b.cookingFeedbackTimer ?? 0) > 0) {
          b.cookingFeedbackTimer = Math.max(0, (b.cookingFeedbackTimer ?? 0) - dt);
        }

        if (stage === 2) {
          // Etapa 2/3: Medidor de Temperatura do Forno — pressione [Z] 3x na faixa dourada!
          const speed = 1.05 + (b.cookingHeatHits ?? 0) * 0.25;
          const next = (b.cookingNeedle ?? 0.2) + (b.cookingNeedleDir ?? 1) * speed * dt;
          if (next >= 1) {
            b.cookingNeedle = 1;
            b.cookingNeedleDir = -1;
          } else if (next <= 0) {
            b.cookingNeedle = 0;
            b.cookingNeedleDir = 1;
          } else {
            b.cookingNeedle = next;
          }
          if (this.consumePress('confirm')) {
            const minZ = b.cookingTargetMin ?? 0.36;
            const maxZ = b.cookingTargetMax ?? 0.64;
            if (b.cookingNeedle >= minZ && b.cookingNeedle <= maxZ) {
              b.cookingHeatHits = (b.cookingHeatHits ?? 0) + 1;
              b.cookingScore += 2;
              b.ratings = Math.min(100, b.ratings + 12);
              const shift = (b.cookingHeatHits % 2 === 0 ? -0.14 : 0.14);
              b.cookingTargetMin = Math.max(0.12, Math.min(0.62, 0.38 + shift));
              b.cookingTargetMax = b.cookingTargetMin + (0.24 - Math.min(0.06, b.cookingHeatHits * 0.02));
              b.cookingFeedback = `PONTO PERFEITO ${b.cookingHeatHits}/3! Mettaton aprova!`;
              b.cookingFeedbackTimer = 1.0;
              this.battleSparkleTimer = 0.35;
              audio.playPuzzleClick();
              if (b.cookingHeatHits >= 3) {
                b.cookingStage = 3;
                b.cookingItems = [
                  { x: 96, y: 102, vy: 58, good: true, label: 'OURO', kind: 'bonus' },
                  { x: 160, y: 92, vy: 64, good: false, label: 'FAÍSCA', kind: 'hazard' },
                  { x: 224, y: 104, vy: 56, good: true, label: 'MTT', kind: 'bonus' },
                ];
                b.cookingSpawnTimer = 0.3;
                b.cookingFeedback = 'ETAPA 3/3: FINALE! Pegue os topos dourados!';
                b.cookingFeedbackTimer = 2.0;
                audio.playSpare();
              }
            } else {
              this.stats.hp = Math.max(1, this.stats.hp - 2);
              b.cookingFeedback = 'QUEIMOU! Tente na zona dourada! (-2 HP)';
              b.cookingFeedbackTimer = 0.9;
              audio.playHurt();
              this.emitSnapshot();
            }
          }
        } else {
          // Etapa 1/3 (ingredientes básicos) & Etapa 3/3 (finale acelerado com coberturas MTT!)
          const minX = 48;
          const maxX = 272;
          let move = 0;
          if (this.isHeld('left')) move -= 1;
          if (this.isHeld('right')) move += 1;
          b.cookingPlayerX = Math.max(minX, Math.min(maxX, b.cookingPlayerX + move * (stage === 3 ? 148 : 132) * dt));

          b.cookingSpawnTimer -= dt;
          if (b.cookingSpawnTimer <= 0) {
            b.cookingSpawnTimer = stage === 3 ? 0.4 : 0.52;
            const roll = Math.random();
            const kind: 'good' | 'bonus' | 'hazard' =
              stage === 3
                ? roll < 0.36 ? 'hazard' : roll > 0.55 ? 'bonus' : 'good'
                : roll < 0.25 ? 'hazard' : roll > 0.82 ? 'bonus' : 'good';
            const isGood = kind !== 'hazard';
            const labels =
              kind === 'bonus' ? ['MTT', 'OURO'] : kind === 'good' ? ['OVO', 'SAL', 'FAR', 'DOCE'] : ['FAÍSCA', 'RAIO'];
            b.cookingItems.push({
              x: 52 + Math.random() * 216,
              y: 100,
              vy: (stage === 3 ? 64 : 50) + (kind === 'hazard' ? 14 : 0) + Math.random() * 14,
              good: isGood,
              kind,
              label: labels[Math.floor(Math.random() * labels.length)],
            });
          }

          const plateY = 172;
          for (const item of b.cookingItems) {
            item.y += item.vy * dt;
            if (Math.abs(item.y - plateY) <= 11 && Math.abs(item.x - b.cookingPlayerX) <= 18) {
              item.y = 999;
              if (item.good) {
                b.cookingCombo = (b.cookingCombo ?? 0) + 1;
                const pts = item.kind === 'bonus' ? 2 : 1;
                b.cookingScore += pts;
                const ratingGain = pts * 8 + Math.min(10, (b.cookingCombo - 1) * 2);
                b.ratings = Math.min(100, b.ratings + ratingGain);
                b.cookingFeedback =
                  item.kind === 'bonus'
                    ? `FABULOSO MTT!! +2 (Combo x${b.cookingCombo})`
                    : b.cookingCombo >= 3
                    ? `COMBO x${b.cookingCombo}! A plateia pira!`
                    : 'Ótimo toque!';
                b.cookingFeedbackTimer = 0.85;
                this.battleSparkleTimer = 0.3;
                audio.playPuzzleClick();
                if (stage === 1 && b.cookingScore >= 5) {
                  b.cookingStage = 2;
                  b.cookingItems = [];
                  b.cookingFeedback = 'ETAPA 2/3: FORNO! Aperte [Z] na faixa dourada!';
                  b.cookingFeedbackTimer = 2.4;
                  audio.playSpare();
                  break;
                }
              } else {
                b.cookingCombo = 0;
                b.cookingFeedback = 'AI! Faísca no bolo! (-2 HP)';
                b.cookingFeedbackTimer = 0.9;
                this.stats.hp = Math.max(1, this.stats.hp - 2);
                audio.playHurt();
                this.emitSnapshot();
              }
            }
          }
          b.cookingItems = b.cookingItems.filter((it) => it.y < 186);
        }

        b.cookingTimer = Math.max(0, b.cookingTimer - dt);
        if (b.cookingTimer <= 0 || b.cookingScore >= 16) {
          this.flags.cookingShowDone = true;
          this.flags.cookingShowScore = b.cookingScore;
          this.battle = null;
          this.rooms = buildAllRooms(this.flags);
          this.mode = 'overworld';
          this.updateRoomMusic();
          audio.playSpare();
          this.startEventDialogue('post_cooking_show_dialogue');
          return;
        }
        break;
      }

      case 'show_news': {
        const arena = { x: 40, y: 102, w: 240, h: 86 };
        let sx = 0;
        let sy = 0;
        if (this.isHeld('left')) sx -= 1;
        if (this.isHeld('right')) sx += 1;
        if (this.isHeld('up')) sy -= 1;
        if (this.isHeld('down')) sy += 1;
        if (sx !== 0 && sy !== 0) {
          sx *= 0.7071;
          sy *= 0.7071;
        }
        b.soulX = Math.max(arena.x + 8, Math.min(arena.x + arena.w - 8, b.soulX + sx * 108 * dt));
        b.soulY = Math.max(arena.y + 8, Math.min(arena.y + arena.h - 8, b.soulY + sy * 108 * dt));
        if ((b.newsFeedbackTimer ?? 0) > 0) {
          b.newsFeedbackTimer = Math.max(0, (b.newsFeedbackTimer ?? 0) - dt);
        }

        // Countdown urgent bomb fuses
        for (const bomb of b.newsBombs) {
          if (bomb.defused || bomb.kind === 'decoy') continue;
          if (bomb.fuseTimer !== undefined) {
            bomb.fuseTimer = Math.max(0, bomb.fuseTimer - dt);
            if (bomb.fuseTimer <= 0 && !bomb.triggered) {
              bomb.triggered = true;
              bomb.defused = true;
              this.stats.hp = Math.max(1, this.stats.hp - 3);
              b.newsFeedback = 'CABUM! Bomba urgente estourou! (-3 HP)';
              b.newsFeedbackTimer = 1.1;
              audio.playHurt();
              this.emitSnapshot();
            }
          }
        }

        if (this.consumePress('confirm')) {
          let defusedAny = false;
          for (let i = 0; i < b.newsBombs.length; i++) {
            const bomb = b.newsBombs[i];
            if (!bomb.defused && Math.hypot(b.soulX - bomb.x, b.soulY - bomb.y) <= 22) {
              defusedAny = true;
              if (bomb.kind === 'decoy') {
                bomb.defused = true;
                b.newsFeedback = 'ISCA FALSA! A plateia riu! (-1 HP)';
                b.newsFeedbackTimer = 1.0;
                this.stats.hp = Math.max(1, this.stats.hp - 1);
                audio.playHurt();
                this.emitSnapshot();
              } else if (bomb.kind === 'pair') {
                // Bomba em par ★: selecione a segunda bomba ★ igual para desarmar ambas juntas!
                const firstIdx = b.newsPairFirst;
                if (firstIdx === null || firstIdx === undefined || firstIdx === i) {
                  b.newsPairFirst = i;
                  b.newsFeedback = 'PAR ★ MARCADO! Aperte [Z] na outra ★!';
                  b.newsFeedbackTimer = 1.2;
                  audio.playMoveCursor();
                } else {
                  const first = b.newsBombs[firstIdx];
                  if (first && !first.defused && first.kind === 'pair' && first.pairId === bomb.pairId) {
                    first.defused = true;
                    bomb.defused = true;
                    b.newsPairFirst = null;
                    b.newsDefusedCount += 2;
                    b.ratings = Math.min(100, b.ratings + 24);
                    b.newsFeedback = 'PAR SINCRONIZADO! (+24 IBOPE)';
                    b.newsFeedbackTimer = 1.0;
                    this.battleSparkleTimer = 0.4;
                    audio.playSpare();
                  } else {
                    b.newsPairFirst = i;
                    b.newsFeedback = 'Par trocado — procure o outro ★ igual!';
                    b.newsFeedbackTimer = 0.9;
                    audio.playMoveCursor();
                  }
                }
              } else {
                bomb.defused = true;
                b.newsDefusedCount += 1;
                b.ratings = Math.min(100, b.ratings + (bomb.kind === 'urgent' ? 18 : 11));
                b.newsFeedback = bomb.kind === 'urgent' ? 'DESARME RELÂMPAGO! (+18 IBOPE)' : 'DESARMADA! (+11 IBOPE)';
                b.newsFeedbackTimer = 0.85;
                this.battleSparkleTimer = 0.35;
                audio.playPuzzleClick();
              }
              break;
            }
          }
          if (!defusedAny) {
            audio.playMoveCursor();
          }
        }

        const realBombsRemaining = b.newsBombs.some((bm) => bm.kind !== 'decoy' && !bm.defused);
        b.newsTimer = Math.max(0, b.newsTimer - dt);
        if (!realBombsRemaining && (b.newsWave ?? 1) === 1 && b.newsTimer > 1) {
          // Onda 2/2: Plantão Extra com pares ★ sincronizados + bomba urgente + isca!
          b.newsWave = 2;
          b.newsPairFirst = null;
          b.newsTimer = Math.max(b.newsTimer, 13);
          b.newsFeedback = 'ONDA 2/2: PLANTÃO EXTRA! Ligue os pares ★!';
          b.newsFeedbackTimer = 2.4;
          b.newsBombs = [
            { x: 74, y: 122, defused: false, label: '★A', kind: 'pair', pairId: 1, fuseTimer: 16 },
            { x: 160, y: 120, defused: false, label: '!!', kind: 'urgent', fuseTimer: 9.5 },
            { x: 246, y: 122, defused: false, label: '★B', kind: 'pair', pairId: 2, fuseTimer: 16 },
            { x: 88, y: 168, defused: false, label: '★B', kind: 'pair', pairId: 2, fuseTimer: 16 },
            { x: 160, y: 170, defused: false, label: '??', kind: 'decoy', fuseTimer: 16 },
            { x: 232, y: 168, defused: false, label: '★A', kind: 'pair', pairId: 1, fuseTimer: 16 },
          ];
          audio.playSpare();
          break;
        }
        if (!realBombsRemaining || b.newsTimer <= 0) {
          this.flags.newsShowDone = true;
          this.flags.newsShowScore = b.newsDefusedCount;
          this.battle = null;
          this.rooms = buildAllRooms(this.flags);
          this.mode = 'overworld';
          this.updateRoomMusic();
          audio.playSpare();
          this.startEventDialogue('post_news_show_dialogue');
          return;
        }
        break;
      }

      case 'show_musical': {
        if (!b.musicalState) break;
        const prevPhase = b.musicalState.phase;
        const prevDemoIdx = b.musicalState.demoIdx;
        b.musicalState = stepMusicalShow(b.musicalState, dt);
        if (
          b.musicalState.phase === 'demo' &&
          (prevPhase !== 'demo' || b.musicalState.demoIdx !== prevDemoIdx)
        ) {
          audio.playPuzzleClick();
        }
        b.ratings = b.musicalState.crowd;
        if (b.musicalState.phase === 'input') {
          if (this.consumePress('left')) {
            b.musicalState.cursor = (b.musicalState.cursor + 3) % 4;
            audio.playMoveCursor();
          } else if (this.consumePress('right')) {
            b.musicalState.cursor = (b.musicalState.cursor + 1) % 4;
            audio.playMoveCursor();
          } else if (this.consumePress('confirm')) {
            const res = pressMusicalTile(b.musicalState, b.musicalState.cursor);
            b.musicalState = res.state;
            b.ratings = b.musicalState.crowd;
            if (res.correct) audio.playConfirm();
            else audio.playHurt();
          }
        }
        if (prevPhase !== 'done' && b.musicalState.phase === 'done') {
          const score = b.musicalState.score;
          const tier = getMusicalTier(score, b.musicalState.mistakes);
          this.flags.hlMusicalShowDone = true;
          this.flags.hlMusicalShowScore = score;
          this.flags.hlMusicalShowTier = tier;
          this.battle = null;
          this.rooms = buildAllRooms(this.flags);
          this.mode = 'overworld';
          this.updateRoomMusic();
          audio.playSpare();
          this.startDialogue([
            {
              speaker: 'Mettaton',
              portrait: 'mettaton_ex',
              voice: 'mettaton',
              text:
                tier === 'high'
                  ? `* ESPETACULAR, QUERIDA! ${score} pontos! Os refletores mal aguentaram tanto brilho!`
                  : tier === 'mid'
                    ? `* Nada mal! ${score} pontos e a plateia saiu sorrindo!`
                    : `* Oh, um show... memoravelmente excêntrico! ${score} pontos — a cortina do palco abriu!`,
            },
          ]);
          return;
        }
        break;
      }

      case 'end_wait': {
        if (this.consumePress('confirm') || this.consumePress('cancel')) {
          const action = b.onWinAction;
          this.battle = null;
          this.mode = 'overworld';
          this.updateRoomMusic();
          if (action === 'dummy_complete') {
            this.flags.dummyDone = true;
          } else if (action === 'napstablook_complete') {
            this.flags.napstablookDone = true;
          } else if (action === 'toriel_boss_complete') {
            this.flags.torielBossDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.showPostTorielDialogue();
            return;
          } else if (action === 'doggo_complete') {
            this.flags.doggoDone = true;
          } else if (action === 'dogs_couple_complete') {
            this.flags.dogsCoupleDone = true;
          } else if (action === 'lesser_dog_complete') {
            this.flags.lesserDogDone = true;
          } else if (action === 'greater_dog_complete') {
            this.flags.greaterDogDone = true;
          } else if (action === 'zack_boss_complete') {
            this.flags.zackBossDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.showPostZackDialogue();
            return;
          } else if (action === 'mad_dummy_complete') {
            this.flags.madDummyDone = true;
          } else if (action === 'wf_shyren_special_battle_complete') {
            if (this.flags.wfShyrenOutcome === 'fled' && routeTone(this.flags) !== 'genocide') {
              this.flags.wfShyrenSpecialDone = false;
            } else {
              this.flags.wfShyrenSpecialDone = true;
              if (this.flags.wfShyrenOutcome === 'none') {
                this.flags.wfShyrenOutcome = 'spared';
              }
            }
            this.rooms = buildAllRooms(this.flags);
          } else if (action === 'fled' && this.roomId === 'waterfall_shyren_stage') {
            this.flags.wfShyrenOutcome = 'fled';
            this.flags.wfShyrenSpecialDone = routeTone(this.flags) === 'genocide';
            this.rooms = buildAllRooms(this.flags);
          } else if (action === 'undyne_boss_complete') {
            this.flags.undyneBossDone = true;
            if (isUndyneHouseUnlocked(this.flags)) {
              this.flags.wfUndyneHouseUnlocked = true;
            }
            this.rooms = buildAllRooms(this.flags);
            this.showPostUndyneDialogue();
            return;
          } else if (action === 'royal_guards_complete') {
            this.flags.royalGuardsDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.showPostRoyalGuardsDialogue();
            return;
          } else if (action === 'muffet_complete') {
            this.flags.muffetDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.showPostMuffetDialogue();
            return;
          } else if (action === 'mettaton_boss_complete') {
            this.flags.mettatonBossDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.startEventDialogue('post_mettaton_ex_dialogue');
            return;
          } else if (action === 'amalgamate_complete') {
            this.flags.amalgamateDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.startEventDialogue('post_amalgamate_pacify');
            return;
          } else if (action === 'blue_boss_complete') {
            recordBlueClear();
            this.flags.blueBossKilled = true;
            this.flags.judgementDone = true;
            this.rooms = buildAllRooms(this.flags);
            this.startEventDialogue('post_blue_genocide_dialogue');
            return;
          } else if (action === 'asgore_boss_complete') {
            this.flags.asgoreDefeated = true;
            this.rooms = buildAllRooms(this.flags);
            if (classifyAct5Route(this.flags) === 'genocide') {
              this.startEventDialogue('post_asgore_genocide_flowey');
            } else {
              this.startEventDialogue('post_asgore_neutral_choice');
            }
            return;
          } else if (action === 'omega_flowey_complete') {
            this.flags.omegaFloweyDefeated = true;
            this.rooms = buildAllRooms(this.flags);
            this.startEventDialogue('post_omega_flowey_choice');
            return;
          } else if (action === 'asriel_boss_complete') {
            this.flags.asrielSaved = true;
            this.flags.barrierBroken = true;
            this.flags.postGameUnlocked = true;
            this.memory.syncFromFlags(this.flags, this.roomId);
            this.memory.recordEvent({
              id: 'asriel_saved',
              label: 'Asriel salvo e Barreira quebrada',
              status: 'completed',
              roomId: 'barrier_room',
              participants: ['frisk', 'asriel'],
              outcome: 'saved',
              consequences: ['barrier_broken'],
            });
            this.surpriseOverlayKind = 'barrier_shatter';
            this.surpriseOverlayTimer = 1.5;
            this.rooms = buildAllRooms(this.flags);
            this.startCutscene('asriel_reunion_barrier', 'true_pacifist');
            return;
          }
          this.rooms = buildAllRooms(this.flags);
          this.emitSnapshot();
        }
        break;
      }
    }
  }

  private handleBattleAct(actId: string): void {
    const b = this.battle;
    if (!b) return;
    if (b.enemyId === 'blue_boss') {
      b.blueDidFightThisTurn = false;
    }
    const def = ENEMIES[b.enemyId];

    if (actId === 'check') {
      if (b.enemyId === 'blue_boss') {
        b.messageText = getBlueCheckDescription(b.blueRound);
        b.bluePendingActionSpeech = BLUE_CHECK_REPLY;
      } else if (b.enemyId === 'zack_boss' && b.zackV33) {
        const zs = getZackStatsForRoute(b.zackV33.route);
        b.messageText = b.zackV33.isGenocide
          ? `* ZACK - ATK ${zs.atk} DEF ${zs.def}. Determinado a proteger o que restou de Snowdin com ossos brancos, azuis, laranjas e a alma azul.`
          : `* ZACK - ATK ${zs.atk} DEF ${zs.def}. 15 anos, duas semanas na Guarda Real. Criativo com ossos brancos, azuis, laranjas e a alma azul.`;
      } else if (b.enemyId === 'toriel_boss' && routeTone(this.flags) === 'genocide') {
        b.messageText = `* TORIEL - HP ${TORIEL_GENOCIDE_STATS.hp} ATK ${TORIEL_GENOCIDE_STATS.atk} DEF ${TORIEL_GENOCIDE_STATS.def}. Mesmo temendo você, ela se recusa a deixá-lo passar.`;
      } else if (b.enemyId === 'undyne_boss' && b.undying) {
        b.messageText = `* UNDYNE THE UNDYING - HP 23.000 ATK ${UNDYNE_UNDYING_STATS.atk} DEF ${UNDYNE_UNDYING_STATS.def}. A heroína erguida pela verdadeira determinação.`;
      } else if (b.enemyId === 'undyne_boss' && routeTone(this.flags) === 'genocide') {
        b.messageText = `* UNDYNE - HP ${def.maxHp} ATK ${def.atk} DEF ${def.def}. Capitã da Guarda Real. Ela ficou para trás para proteger todos.`;
      } else {
        b.messageText = def.checkText;
      }
      b.subPhase = 'message';
      return;
    }

    if (b.enemyId === 'zack_boss' && b.zackV33) {
      b.zackActCount += 1;
      const res = handleZackAct(b.zackV33, actId);
      b.messageText = res.messageText;
      b.zackV33.pendingSpeech = res.enemySpeech;
      b.zackV33.pendingMood = res.mood;
      b.mood = res.mood;
      b.subPhase = 'message';
      return;
    }

    if (['vulkin', 'tsunderplane', 'pyrope', 'royal_guards', 'muffet_boss'].includes(b.enemyId)) {
      const wallet = { gold: this.stats.gold };
      const handled = hotlandAct(b, actId, routeTone(this.flags), wallet);
      this.stats.gold = wallet.gold;
      if (handled) return;
    }
    if (['froggit', 'whimsun', 'moldsmal', 'loox', 'vegetoid', 'napstablook', 'froggit_whimsun'].includes(b.enemyId)) {
      recordRuinsActNote(this.flags, b.enemyId, actId);
    }
    if (ruinsAct(b, actId) || waterfallAct(b, actId, routeTone(this.flags)) || snowdinAct(b, actId, routeTone(this.flags), this.flags.killsCount)) return;

    switch (b.enemyId) {
      case 'dummy':
        b.spareable = true;
        b.messageText =
          actId === 'talk'
            ? '* Você conversa gentilmente com o boneco. Ele não responde, mas parece gostar.'
            : '* Você dá um abraço rápido no boneco. Toriel sorri ao longe.';
        break;
      case 'froggit':
        if (actId === 'compliment') {
          b.spareable = true;
          b.messageText = '* Você elogia a postura de Froggit. Ele cora e parece hesitante em lutar.';
        } else {
          b.spareable = true;
          b.messageText = '* Você faz uma cara séria. Froggit treme e não quer mais brigar.';
        }
        break;
      case 'whimsun':
        b.spareable = true;
        b.messageText =
          actId === 'console'
            ? '* Você diz que tudo vai ficar bem. Whimsun seca as lágrimas.'
            : '* Você ergue as mãos de repente. Whimsun quer ir para casa agora.';
        break;
      case 'moldsmal':
        b.spareable = true;
        b.messageText =
          actId === 'imitate'
            ? '* Você balança igual uma gelatina. Moldsmal se sente compreendido.'
            : '* Você pisca para Moldsmal. Nada muda, mas o clima fica amigável.';
        break;
      case 'loox':
        if (actId === 'dont_pick_on') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você decide não fazer piadas sobre o olho de Loox. Ele relaxa e abaixa a guarda.';
        } else {
          b.provoked = true;
          b.messageText = '* Você provoca Loox! Ele fica irritado e acelera os anéis de ataque!';
        }
        break;
      case 'vegetoid':
        b.spareable = true;
        b.messageText = '* Você elogia uma alimentação saudável. Vegetoid oferece um sorriso orgulhoso.';
        break;
      case 'froggit_whimsun':
        if (b.duo) {
          if (actId === 'compliment') {
            b.duo.spareableA = true;
            b.duo.targetIdx = 0;
            b.messageText = '* Você elogia Froggit! Ele cora e parece pronto para ser poupado.';
          } else {
            b.duo.spareableB = true;
            b.duo.targetIdx = 1;
            b.messageText = '* Você consola Whimsun baixinho. Ele suspira aliviado e quer ser poupado!';
          }
          b.spareable =
            (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
            (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
        } else {
          b.spareable = true;
          b.messageText = '* Você elogia Froggit e tranquiliza Whimsun!';
        }
        break;
      case 'snowdrake_icecap':
        if (b.duo) {
          if (actId === 'laugh') {
            b.duo.spareableA = true;
            b.duo.targetIdx = 0;
            b.messageText = '* Você ri da piada de Snowdrake! Ele sorri orgulhoso e pode ser poupado.';
          } else {
            b.duo.spareableB = true;
            b.duo.targetIdx = 1;
            b.messageText = '* Você finge ignorar o chapéu de Ice Cap. Ele desiste de exibir-se!';
          }
          b.spareable =
            (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
            (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
        } else {
          b.spareable = true;
          b.messageText = '* A dupla perde o ritmo!';
        }
        break;
      case 'aaron_woshua':
        if (b.duo) {
          if (actId === 'clean') {
            b.duo.spareableB = true;
            b.duo.targetIdx = 1;
            b.messageText = '* Você pede para Woshua limpar tudo. Ele brilha feliz e pode ser poupado!';
          } else {
            b.duo.spareableA = true;
            b.duo.targetIdx = 0;
            b.messageText = '* Você flexiona junto com Aaron! Ele fica impressionado e baixa a guarda.';
          }
          b.spareable =
            (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
            (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
        } else {
          b.spareable = true;
          b.messageText = '* Ambos baixam a guarda!';
        }
        break;
      case 'vulkin_tsunderplane':
        if (b.duo) {
          if (actId === 'hug') {
            b.duo.spareableA = true;
            b.duo.targetIdx = 0;
            b.messageText = '* Você abraça o pequeno vulcão Vulkin! Ele derrete de alegria e pode ser poupado.';
          } else {
            b.duo.spareableB = true;
            b.duo.targetIdx = 1;
            b.messageText = '* Você acena para Tsunderplane. "N-não é como se eu quisesse ser poupada!"';
          }
          b.spareable =
            (b.duo.spareableA && !b.duo.sparedA && !b.duo.defeatedA) ||
            (b.duo.spareableB && !b.duo.sparedB && !b.duo.defeatedB);
        } else {
          b.spareable = true;
          b.messageText = '* Os dois ficam tímidos demais para atacar!';
        }
        break;
      case 'napstablook':
        if (actId === 'cheer') {
          b.napstaCheerCount += 1;
          if (b.napstaCheerCount >= 99) {
            b.spareable = true;
            b.messageText = '* Napstablook coloca uma cartola estilosa feita de ectoplasma! ("olhe... estou elegante...")';
          } else {
            b.messageText = '* Você conta uma piada leve. Napstablook solta um sorriso tímido.';
          }
        } else if (actId === 'flirt') {
          b.messageText = '* Você elogia o gosto musical dele. ("ah... obrigado... não mereço...")';
        } else {
          b.messageText = '* Você tenta ameaçar o fantasma. ("...você não pode bater em um fantasma, mas tudo bem...")';
        }
        break;
      case 'toriel_boss':
        if (actId === 'talk') {
          b.torielSpareCount += 1;
          b.messageText = '* Você tenta dizer que precisa seguir seu caminho. Toriel abaixa o olhar em silêncio.';
        } else {
          b.torielSpareCount += 1;
          b.messageText = '* Você pede com calma para ela respirar. As mãos de Toriel param de tremer por um instante.';
        }
        break;
      case 'snowdrake':
        if (actId === 'laugh') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você dá uma risada sincera da piada de Snowdrake! Ele fica radiante e sem vontade de lutar.';
        } else {
          b.provoked = true;
          b.messageText = '* Você vaia a piada! Snowdrake faz cara feia e lança lâminas de gelo com raiva!';
        }
        break;
      case 'icecap':
        if (actId === 'ignore') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você finge não notar o chapéu pontudo. Ice Cap perde a pose e suspira derrotado.';
        } else {
          b.provoked = true;
          b.messageText = '* Você puxa o chapéu dele — ele segura firme e dispara cristais mais rápidos!';
        }
        break;
      case 'chilldrake':
        if (actId === 'agree') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você concorda que os óculos escuros ficam muito legais no frio. Chilldrake acena respeitosamente.';
        } else {
          b.provoked = true;
          b.messageText = '* Você zomba dos óculos escuros no meio da floresta. Chilldrake acelera indignado!';
        }
        break;
      case 'doggo':
        if (actId === 'stay_still' || actId === 'pet') {
          b.spareable = true;
          b.messageText =
            actId === 'stay_still'
              ? '* Você fica perfeitamente imóvel. Doggo coça a orelha: "Ué... sumiu? Deve ser só o vento!"'
              : '* Você aproveita quando ele olha para o lado e faz carinho atrás da orelha! Doggo adora!';
        }
        break;
      case 'lesser_dog':
        if (actId === 'pet') {
          b.lesserPetCount += 1;
          b.spareable = true;
          if (b.lesserPetCount === 1) {
            b.mood = 'pet_1';
            b.messageText = '* Você acaricia Lesser Dog. O pescoço dele estica alguns centímetros de alegria!';
          } else if (b.lesserPetCount === 2) {
            b.mood = 'pet_2';
            b.messageText = '* Você acaricia mais! O pescoço de Lesser Dog já passa por cima da caixa de diálogo!';
          } else {
            b.mood = 'pet_3';
            b.messageText = '* Carinho máximo! Lesser Dog atinge alturas épicas e não quer mais parar!';
          }
        } else {
          b.messageText = '* Você ignora Lesser Dog. Ele abaixa as orelhas esperando atenção.';
        }
        break;
      case 'dogamy_dogaressa':
        if (actId === 'roll') {
          b.spareable = true;
          b.messageText = '* Você rola na neve e agora cheira a... cachorro molhado! O casal decide que você é amigável!';
        } else {
          b.spareable = true;
          b.messageText = '* Você faz carinho nos dois ao mesmo tempo! Eles abanam os rabos em perfeita sincronia.';
        }
        break;
      case 'greater_dog':
        if (actId === 'beckon' || actId === 'play') {
          b.spareable = true;
          b.messageText = '* Você joga um graveto imaginário e coça a barriga da armadura gigante! Greater Dog ronrona feliz!';
        }
        break;
      case 'zack_boss': {
        b.zackActCount += 1;
        const routeTone = getStoryRouteTone(this.flags);
        if (actId === 'talk') {
          if (routeTone === 'genocide') {
            b.messageText =
              '* Você fala baixo enquanto ele empunha os ossos. Zack trinca os dentes: "Eu vi as ruas vazias de Snowdin... mas ainda acredito que você pode baixar essa arma!"';
          } else if (routeTone === 'neutral') {
            b.messageText =
              '* Você conversa com Zack sobre a Guarda Real. Ele respira fundo: "Mesmo com gente machucada lá atrás, eu não desisto fácil de ninguém. Me mostra que você quer mudar!"';
          } else {
            b.messageText =
              '* Você conversa com Zack sobre as duas semanas na Guarda Real. Ele sorri orgulhoso: "Eu quero proteger todo mundo com justiça — não com medo!"';
          }
        } else if (actId === 'flirt') {
          if (routeTone === 'genocide') {
            b.messageText =
              '* Você tenta elogiar o cachecol vermelho. Zack não sorri desta vez: "Não brinca comigo agora, humana. O meu irmão também tá olhando."';
          } else {
            b.messageText =
              '* Você elogia o cachecol vermelho e a criatividade dos ossos azuis e laranjas! Zack tenta disfarçar o sorriso animado!';
          }
        } else {
          b.messageText =
            routeTone === 'genocide'
              ? '* Você encara Zack sem recuar. Ele firma a postura de guarda: "Se você não vai ouvir, então vou lutar com tudo pelo pessoal desta vila!"'
              : '* Você aceita o duelo com respeito! Os olhos de Zack brilham: "Aí sim! Prepara o ritmo — azul pra parar, laranja pra se mexer!"';
        }
        if (b.zackActCount >= 3) {
          b.spareable = true;
          b.messageText +=
            routeTone === 'genocide'
              ? ' (Zack abaixa a guarda um centímetro, ainda esperando que você escolha POUPAR!)'
              : ' (Zack reconhece sua determinação justa! Agora você pode POUPAR!)';
        }
        break;
      }
      case 'aaron':
        if (actId === 'flex') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você flexiona os braços também! Aaron pisca impressionado e vai procurar um espelho!';
        } else {
          b.provoked = true;
          b.messageText = '* Você tenta dispensar Aaron. Ele flexiona ainda mais forte e lança halteres mais rápidos!';
        }
        break;
      case 'woshua':
        if (actId === 'clean') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você esfrega uma poça com cuidado! Woshua fica satisfeito com tanta higiene!';
        } else {
          b.provoked = true;
          b.messageText = '* Você encosta com a mão suja! Woshua fica horrorizado e dispara jatos furiosos!';
        }
        break;
      case 'moldbygg':
        b.spareable = true;
        b.messageText =
          actId === 'hug'
            ? '* Você abraça a torre gelatinosa. Moldbygg balança feliz como pudim brilhante.'
            : '* Você se afasta respeitosamente. Moldbygg entende o recado.';
        break;
      case 'shyren': {
        const cur = b.shyrenState ?? createShyrenSpecialState(this.flags);
        const mappedAct: ShyrenActId =
          actId === 'listen' ||
          actId === 'compliment' ||
          actId === 'sing' ||
          actId === 'rhythm' ||
          actId === 'encourage' ||
          actId === 'talk_music'
            ? actId
            : 'listen';
        const res = applyShyrenSpecialAct(cur, mappedAct);
        b.shyrenState = res.state;
        this.flags.wfShyrenConfidence = res.state.confidence;
        if (res.state.mettatonMentioned) this.flags.wfShyrenMettatonNoted = true;
        if (res.state.napstaJoined) this.flags.wfShyrenNapstaReacted = true;
        audio.playShyrenChord(
          res.state.confidence,
          res.state.tension,
          res.state.beatStep,
          mappedAct
        );
        if (res.state.confidence >= 60) {
          b.mood = 'happy';
        } else if (res.state.tension >= 70) {
          b.mood = 'sad';
        } else {
          b.mood = 'normal';
        }
        if (res.canSpare) {
          b.spareable = true;
          this.flags.wfShyrenOutcome = res.state.outcome === 'none' ? 'spared' : res.state.outcome;
        }
        b.messageText = res.lines.map((l) => l.text).join(' ');
        break;
      }
      case 'mad_dummy':
        b.madDummyActCount += 1;
        if (actId === 'calm') {
          b.messageText = '* Você elogia a costura firme no braço do boneco. ("M-MEUS PONTOS?! ORA, EU-- Hmph...")';
        } else {
          b.messageText = '* Você tenta conversar enquanto ele gira. ("CONVERSAR?! QUEM PRECISA DISSO?!")';
        }
        if (b.madDummyActCount >= 2) {
          b.spareable = true;
          b.messageText += ' (O Boneco Furioso está cansado demais para continuar gritando!)';
        }
        break;
      case 'undyne_boss': {
        b.undyneActCount += 1;
        const routeTone = getStoryRouteTone(this.flags);
        const zackKilled = this.flags.zackOutcome === 'killed';
        if (actId === 'mention_blue') {
          b.undyneBlueMentionCount += 1;
          this.flags.undyneMentionedBlue += 1;
          if (routeTone === 'pacifist' && !zackKilled) {
            this.flags.blueUndyneBond += 1;
            b.mood = 'blush';
            if (b.undyneBlueMentionCount === 1) {
              b.messageText =
                '* Você menciona que viu o Blue descansando mais cedo. Undyne congela por meio segundo: "O-O Blue?! Aquele folgado devia estar treinando em vez de dormir nas pedras! ...N-não muda de assunto!"';
            } else if (b.undyneBlueMentionCount === 2) {
              b.messageText =
                '* Você pergunta se ela e Blue se conhecem há muito tempo. Um leve rubor surge no rosto de Undyne: "E-eu e o Zack crescemos no mesmo parque que ele, só isso! Se ele não fosse tão teimoso, não precisaria de treino extra!"';
            } else {
              b.messageText =
                '* Você cita Blue de novo. Undyne desvia o olhar rapidamente e bate a lança no chão: "NGAHH! Chega desse assunto no meio do combate! ...Quando isso acabar, vou cobrar cinco voltas dele!"';
            }
          } else if (routeTone === 'genocide' || zackKilled) {
            b.mood = 'attacking';
            b.messageText = zackKilled
              ? '* Você pronuncia o nome de Blue. Os olhos de Undyne brilham em fúria contida: "NÃO OUSE FALAR O NOME DELE DEPOIS DO QUE VOCÊ FEZ COM O ZACK!"'
              : '* Você menciona Blue. Undyne crava a lança no chão: "Ele me avisou pra não subestimar você. E eu NÃO vou deixar você passar por aqui!"';
          } else {
            b.messageText =
              '* Você menciona Blue. Undyne aperta o cabo da lança, séria: "Ele já carrega peso demais nas costas pra ter que lidar com mais gente machucada. Foca na luta!"';
          }
        } else if (actId === 'plead') {
          if (routeTone === 'genocide') {
            b.messageText =
              '* Você tenta pedir calma. Undyne ergue uma lança dourada: "Calma?! Enquanto você deixar poeira para trás, eu sou a muralha entre você e todos os inocentes!"';
          } else {
            b.messageText =
              this.flags.kidCliffSaved
                ? '* Você lembra que só quer seguir em frente sem ferir ninguém. Undyne aperta o cabo da lança: "Eu vi você salvar aquele garoto... por isso mesmo preciso testar sua força!"'
                : '* Você tenta explicar suas intenções. Undyne estreita o olhar: "Palavras bonitas não apagam o que vi na ponte, humana!"';
          }
        } else {
          b.messageText =
            routeTone === 'genocide'
              ? '* Você encara Undyne de frente. Ela ruge com determinação inabalável: "VEM ENTÃO! Pelo Subterrâneo inteiro, eu não recuo um milímetro!"'
              : '* Você ergue o queixo e encara Undyne sem recuar! Ela solta um sorriso feroz: "ISSO! É assim que se enfrenta uma capitã!"';
        }
        if (b.undyneActCount >= 3 || (b.enemyHp <= 140 && b.undyneActCount >= 1)) {
          b.spareable = true;
          b.messageText += ' (Undyne reconhece sua determinação! Agora você pode POUPAR!)';
        }
        break;
      }
      case 'vulkin':
        b.spareable = true;
        b.messageText =
          actId === 'encourage'
            ? '* Você diz que Vulkin está fazendo um trabalho maravilhoso! Ele solta vapor cor-de-rosa feliz!'
            : '* Você dá um abraço rápido aguentando o calorzinho. Vulkin fica radiante!';
        break;
      case 'tsunderplane':
        b.spareable = true;
        b.messageText =
          actId === 'flirt'
            ? '* Você elogia a aerodinâmica impecável das asas! ("N-não foi por você, baka!!")'
            : '* Você se aproxima devagar sem assustar. Tsunderplane desvia o olhar corada.';
        break;
      case 'pyrope':
        if (actId === 'cool_down') {
          b.spareable = true;
          b.provoked = false;
          b.messageText = '* Você sopra um vento fresco nas faíscas de Pyrope! Ele desacelera satisfeito.';
        } else {
          b.provoked = true;
          b.messageText = '* Você aumenta ainda mais a temperatura! Pyrope pula animado demais e acelera as bombas!';
        }
        break;
      case 'royal_guards':
        b.royalGuardsActCount += 1;
        if (actId === 'clean_armor') {
          b.messageText = '* Você limpa o elmo de RG 01. A armadura brilha e ele troca olhares nervosos com RG 02!';
        } else if (actId === 'whisper') {
          b.messageText = '* Você sussurra para RG 01 dizer o que sente logo antes do turno acabar. RG 02 fica corado sob o elmo!';
        } else {
          b.messageText = '* Você comenta que Zack mandou lembranças de Snowdin! ("O Zack é gente boa demais...")';
        }
        if (b.royalGuardsActCount >= 2) {
          b.spareable = true;
          b.messageText += ' (Os dois preferem sair para tomar sorvete juntos! Você pode POUPAR!)';
        }
        break;
      case 'muffet_boss':
        b.muffetActCount += 1;
        if (actId === 'pay') {
          if (this.flags.spiderBought || this.flags.muffetDonutBought) {
            b.spareable = true;
            b.messageText = '* Uma aranha traz um bilhete confirmando sua compra no abrigo! ("Ahuhu~ Você é uma cliente VIP, querida!")';
          } else if (this.stats.gold >= 20) {
            this.stats.gold -= 20;
            this.emitSnapshot();
            b.muffetActCount += 1;
            b.messageText = '* Você entrega 20G para a campanha das aranhas! Muffet conta as moedas encantada.';
          } else {
            b.messageText = '* Você mostra os bolsos vazios. Muffet sorri desconfiada.';
          }
        } else {
          b.messageText = '* Você puxa os fios roxos mantendo o equilíbrio nas três linhas!';
        }
        if (b.muffetActCount >= 3 || this.flags.spiderBought || this.flags.muffetDonutBought) {
          b.spareable = true;
          b.messageText += ' (As aranhas batem palmas! Agora você pode POUPAR Muffet!)';
        }
        break;
      case 'final_froggit':
        b.spareable = true;
        b.messageText =
          actId === 'compliment'
            ? '* Você reconhece a sabedoria veterana de Final Froggit. Ele acena com solenidade.'
            : '* Você adota uma postura enigmática. Final Froggit aprova seu foco!';
        break;
      case 'knight_knight':
        if (actId === 'sing') {
          b.spareable = true;
          b.messageText = '* Você canta uma melodia calma das Ruínas... Knight Knight boceja e abaixa a maça!';
        } else {
          b.messageText = '* Você sussurra gentilmente. Knight Knight parece quase caindo no sono...';
        }
        break;
      case 'madjick':
        b.spareable = true;
        b.messageText =
          actId === 'stare'
            ? '* Você olha fixamente para os orbes brilhantes sem piscar! Madjick se sente verdadeiramente admirado!'
            : '* Você limpa a mente de ruídos. As magias ao redor se acalmam.';
        break;
      case 'mettaton_boss':
        b.mettatonActCount += 1;
        if (b.exMode) {
          b.messageText = exAct(b as any, actId, this.stats.hp / this.stats.maxHp, routeTone(this.flags));
          break;
        }
        if (actId === 'pose') {
          b.ratings = Math.min(100, b.ratings + 25);
          b.messageText = `* Você faz uma pose dramática perfeita sob os holofotes! A plateia vai ao delírio! (IBOPE: ${b.ratings}%)`;
        } else if (actId === 'boast') {
          b.ratings = Math.min(100, b.ratings + 20);
          b.messageText = `* Você promete zero arranhões e drama máximo! Os índices disparam! (IBOPE: ${b.ratings}%)`;
        } else {
          b.ratings = Math.min(100, b.ratings + 30);
          b.messageText = `* Você aperta o botão de retorno da Alphys no celular! Ela torce por vocês no telão do estúdio! (IBOPE: ${b.ratings}%)`;
        }
        if (b.ratings >= 100) {
          b.spareable = true;
          b.messageText += ' (IBOPE MÁXIMO ATINGIDO! Agora você pode POUPAR Mettaton EX!)';
        }
        break;
      case 'mettaton_neo':
        b.mettatonActCount += 1;
        b.messageText = '* Mettaton NEO não desvia o olhar. "Vá em frente, querida... só não pense que Alphys vai desistir."';
        break;
      case 'amalgamate_endogeny':
        b.madDummyActCount += 1;
        if (actId === 'beckon') {
          b.messageText = '* Você estala os dedos baixinho e chama Endogeny. As sombras derretidas se aproximam farejando.';
        } else if (actId === 'pet') {
          b.messageText = '* Você faz carinho com extrema delicadeza no rosto derretido. Endogeny parece reconhecer amor!';
        } else {
          b.messageText = '* Você joga um graveto de papel! Endogeny corre em círculos derretidos e devolve todo feliz!';
        }
        if (b.madDummyActCount >= 2) {
          b.spareable = true;
          b.messageText += ' (Endogeny deita satisfeito! Agora você pode POUPAR!)';
        }
        break;
      case 'blue_boss':
        b.blueDidFightThisTurn = false;
        if (actId === 'observe') {
          const shownRound = Math.min(BLUE_TOTAL_ROUNDS, b.blueRound);
          b.messageText =
            b.blueRound > BLUE_TOTAL_ROUNDS
              ? `${BLUE_DIALOGUES.checkDescriptions.late} (Turno ${shownRound}/${BLUE_TOTAL_ROUNDS})`
              : `${getBlueCheckDescription(b.blueRound)} (Turno ${shownRound}/${BLUE_TOTAL_ROUNDS})`;
        } else {
          const tCount = b.blueTalkCount ?? 0;
          const entry = BLUE_DIALOGUES.talkDialogues[tCount % BLUE_DIALOGUES.talkDialogues.length];
          b.blueTalkCount = tCount + 1;
          b.messageText = entry.flavor;
          b.bluePendingActionSpeech = entry.bossReply;
        }
        break;
      case 'asgore_boss':
        b.torielSpareCount += 1;
        b.asgoreTalkCount += 1;
        if (classifyAct5Route(this.flags) === 'true_pacifist') {
          b.messageText =
            b.torielSpareCount === 1
              ? '* Você diz a Asgore que não precisa derramar sangue para haver paz. Ele fecha os olhos em tristeza silenciosa.'
              : '* Você insiste com firmeza que não vai erguer uma arma contra ele! Algo familiar ecoa pelo corredor...';
        } else if (b.asgoreTalkCount === 2) {
          b.messageText = '* Você lembra que nenhum dos dois realmente quer essa luta. Os ombros do Rei cedem... o ATK de Asgore caiu!';
        } else {
          b.messageText = '* Você tenta explicar que só quer voltar para casa. Asgore suspira: "Eu também queria que houvesse outro jeito..."';
        }
        break;
      case 'omega_flowey_boss': {
        b.omegaHelpUsed += 1;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 8);
        b.enemyHp = Math.max(1, b.enemyHp - 95);
        this.battleSparkleTimer = 0.65;
        audio.playHeal();
        const helpMessages = [
          '* Você pede ajuda! A ALMA Ciano envia facas leves que curam você (+8 HP) e enfraquecem Flowey!',
          '* Você grita pelas almas! A ALMA Laranja envia luvas douradas em chamas (+8 HP)!',
          '* Você chama mais forte! A ALMA Azul e a Roxa rompem as vinhas metálicas! Flowey entra em pânico!',
          '* As SEIS ALMAS se voltam completamente contra Omega Flowey! (+8 HP e dano massivo!)',
        ];
        b.messageText = helpMessages[Math.min(b.omegaHelpUsed - 1, helpMessages.length - 1)];
        this.emitSnapshot();
        break;
      }
      case 'asriel_boss': {
        if (b.activeLostSoul) {
          const grp = LOST_SOUL_GROUPS[b.activeLostSoul];
          const chosen = grp.acts.find((a) => a.id === actId) ?? grp.acts[0];
          const allActIds = grp.acts.map((a) => a.id);
          const res = this.memory.recordLostSoulAct(b.activeLostSoul, chosen.id, allActIds);
          if (!res.accepted) {
            audio.playCancel();
            b.messageText = '* Você já despertou essa memória! Escolha outra ação para continuar.';
            b.lostSoulPostMsg = 'menu';
            this.emitSnapshot();
            break;
          }
          this.flags.asrielLostSoulActsJson = this.memory.serializeLostSoulActsMap();
          b.lostSoulProgress = res.completedCount;
          if (res.completedAll) {
            b.asrielSavedMask |= grp.bit;
            this.flags.asrielLostSoulsMask = (this.flags.asrielLostSoulsMask ?? 0) | grp.bit;
            this.memory.completeLostSoulGroup(b.activeLostSoul, true);
            this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 8);
            this.battleSparkleTimer = 0.75;
            audio.playSave();
            b.messageText = `${chosen.reply} ${grp.rescuedLines.join(' ')} (+8 HP!)`;
            b.lostSoulPostMsg = 'finish';
          } else {
            audio.playConfirm();
            b.messageText = `${chosen.reply} (${res.completedCount}/${res.totalCount} memórias despertas!)`;
            b.lostSoulPostMsg = 'dodge';
          }
          this.emitSnapshot();
          break;
        }
        const lostSoulId = getLostSoulIdForAct(actId);
        if (lostSoulId) {
          const grp = LOST_SOUL_GROUPS[lostSoulId];
          if ((b.asrielSavedMask & grp.bit) !== 0) {
            b.messageText = `* ${grp.name} já recuperaram suas memórias e estão torcendo por você!`;
            b.lostSoulPostMsg = 'menu';
          } else {
            b.activeLostSoul = lostSoulId;
            b.lostSoulProgress = this.memory.data.lostSouls[lostSoulId]?.completedActs.length ?? 0;
            b.lostSoulStep = 0;
            b.flavorText = `* ALMA PERDIDA: ${grp.name} (${b.lostSoulProgress}/${grp.acts.length}) — Use SALVAR para despertar suas lembranças!`;
            b.messageText = grp.introLines.join(' ');
            b.lostSoulPostMsg = 'menu';
            audio.playEncounterAlert();
          }
          this.emitSnapshot();
          break;
        }
        if (actId === 'hope') {
          b.asrielHopeStacks = Math.min(4, b.asrielHopeStacks + 1);
          b.messageText = `* Você respira fundo e acredita no bem que ainda resta neste mundo! (Dano recebido reduzido!)`;
        } else if (actId === 'dream') {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 10);
          if (!b.asrielDreamUsed && this.inventory.length < 8) {
            this.inventory.push('last_dream');
            b.asrielDreamUsed = true;
            b.messageText = '* Através dos seus sonhos, algo cálido e brilhante aparece no seu bolso.';
          } else {
            b.messageText = '* Você fecha os olhos e sonha com a luz do dia além da Barreira.';
          }
          this.battleSparkleTimer = 0.55;
          audio.playHeal();
          this.emitSnapshot();
        } else if (actId === 'save_asriel') {
          b.asrielSavedMask |= 16;
          this.flags.asrielLostSoulsMask = (this.flags.asrielLostSoulsMask ?? 0) | 16;
          b.spareable = true;
          b.mood = 'saved';
          b.enemyHp = 1;
          this.battleSparkleTimer = 0.85;
          audio.playSpare();
          b.messageText =
            '* Você estende a mão entre estrelas cadentes e chama: "ASRIEL DREEMURR!" ...As memórias de flores douradas e do melhor amigo voltam de uma só vez!';
          b.subPhase = 'end_wait';
          b.onWinAction = 'asriel_boss_complete';
          this.emitSnapshot();
          return;
        }
        break;
      }
    }
    b.subPhase = 'message';
  }

  private getTorielSpareLine(count: number): string {
    const lines = [
      '* ...Você não vai revidar?',
      '* Pare de me olhar assim. Eu estou tentando manter você viva.',
      '* O que você pensa que vai encontrar depois daquela porta?!',
      '* Eu já enterrei crianças demais. Não vou suportar perder você também.',
      '* ...Por que continua poupando uma velha teimosa?',
      '* Minhas mãos estão cansadas... mas não posso ceder...',
      '* ...Você realmente tem a determinação de partir, não é?',
      '* Meus ataques... não querem mais acertar você.',
      '* Eu só queria que a porta ficasse fechada. Por você.',
      '* Se você precisa ir... prometa que vai se cuidar.',
      '* Vá... antes que eu mude de ideia. Eu te amo, meu filho.',
      '* Eu não consigo mais levantar a mão contra você.',
    ];
    return lines[Math.min(count - 1, lines.length - 1)];
  }

  private getBossTurnSpeech(b: BattleState): string | null {
    const route = getStoryRouteTone(this.flags);
    if (b.enemyId === 'blue_boss') {
      if (b.bluePendingActionSpeech) {
        const reply = b.bluePendingActionSpeech;
        b.bluePendingActionSpeech = null;
        return reply;
      }
      if (b.blueRound !== b.blueLastSpeechRound) {
        const line = getBlueRoundSpeech(
          b.blueRound,
          this.flags.zackOutcome === 'killed',
          b.blueDeathCount ?? 0,
          b.blueLastIntroIdx ?? -1
        );
        if (line) {
          b.blueLastSpeechRound = b.blueRound;
          return line;
        }
      }
      return null;
    }

    if (b.enemyId === 'zack_boss' && b.zackV33) {
      const nextRound = getZackRound(b.zackV33.route, b.zackV33.roundIndex);
      const hpRatio = this.stats.maxHp > 0 ? this.stats.hp / this.stats.maxHp : 1;
      const picked = selectZackRoundSpeech(b.zackV33, nextRound, hpRatio);
      b.mood = picked.mood;
      b.lastEnemySpeech = picked.speech;
      b.genocideSpeechQueue =
        b.zackV33.isGenocide && nextRound.extraIntroLines && nextRound.extraIntroLines.length > 0
          ? [...nextRound.extraIntroLines]
          : [];
      return picked.speech;
    }

    if (b.enemyId === 'toriel_boss' && route === 'genocide') {
      const idx = Math.min(TORIEL_GENOCIDE_ROUNDS.length - 1, b.torielRoundIdx ?? 0);
      const tRound = TORIEL_GENOCIDE_ROUNDS[idx];
      const firstLine = tRound.dialogues[0] ?? '...';
      b.genocideSpeechQueue = tRound.dialogues.slice(1);
      b.mood = idx >= 7 ? 'sad' : 'serious';
      b.lastEnemySpeech = firstLine;
      return firstLine;
    }

    if (b.enemyId === 'undyne_boss' && !b.undying && route === 'genocide') {
      if (this.flags.undyneUndyingDeathRegistered) {
        b.mood = 'angry';
        b.lastEnemySpeech = 'Vamos logo com isso!';
        return 'Vamos logo com isso!';
      }
      const idx = Math.min(UNDYNE_PHASE1_GENOCIDE_ROUNDS - 1, b.undyneP1RoundIdx ?? 0);
      const speech = UNDYNE_PHASE1_ROUND_LINES[idx] ?? UNDYNE_PHASE1_ROUND_LINES[UNDYNE_PHASE1_ROUND_LINES.length - 1];
      b.undyneP1RoundIdx = Math.min(UNDYNE_PHASE1_GENOCIDE_ROUNDS - 1, idx + 1);
      b.mood = 'angry';
      b.lastEnemySpeech = speech;
      return speech;
    }

    const totalActs =
      (b.napstaCheerCount ?? 0) +
      (b.lesserPetCount ?? 0) +
      (b.zackActCount ?? 0) +
      (b.madDummyActCount ?? 0) +
      (b.undyneActCount ?? 0) +
      (b.royalGuardsActCount ?? 0) +
      (b.muffetActCount ?? 0) +
      (b.mettatonActCount ?? 0);

    const reaction = getBattleTurnReaction({
      enemyId: b.enemyId,
      turnNumber: b.turnNumber,
      route,
      spareable: b.spareable,
      enemyHpRatio: b.enemyMaxHp > 0 ? b.enemyHp / b.enemyMaxHp : 1,
      lastTurnHitPlayer: b.lastTurnHitPlayer,
      actCount: totalActs,
      lastSpeech: b.lastEnemySpeech,
      torielSpareCount: b.torielSpareCount,
      asgoreTalkCount: b.asgoreTalkCount,
      asrielPhase: b.asrielPhase,
      exMode: b.exMode,
      exRatings: b.exRatings,
      exLimbs: b.exLimbs,
      exHit: b.exHit,
    });
    if (reaction.mood && b.enemyId !== 'lesser_dog' && b.enemyId !== 'asriel_boss') {
      b.mood = reaction.mood;
    }
    if (reaction.speech) {
      b.lastEnemySpeech = reaction.speech;
    }
    return reaction.speech;
  }

  private beginEnemyTurn(): void {
    const b = this.battle;
    if (!b) return;
    if (b.enemyId === 'mettaton_boss' && b.exMode) {
      b.exResolvedThisTurn = false;
    }
    if (b.enemyId === 'dummy') {
      b.turnNumber += 1;
      b.subPhase = 'menu';
      this.justPressed.clear();
      this.navHoldDir = null;
      this.navHoldTimer = 0;
      return;
    }
    if (
      b.enemyId === 'undyne_boss' &&
      b.undying &&
      b.undyingState &&
      isUndyingRoundLimitReached(b.undyingState)
    ) {
      this.concludeUndyingBattle();
      return;
    }
    const speech = this.getBossTurnSpeech(b);
    if (speech) {
      b.enemySpeech = speech;
      b.subPhase = 'enemy_speech';
      this.justPressed.clear();
      return;
    }
    this.startDodgePhase();
  }

  private concludeUndyingBattle(): void {
    const b = this.battle;
    if (!b) return;
    b.bullets = [];
    b.playerShots = [];
    b.greenTurn = false;
    b.soulMode = 'red';
    b.dodgeTimer = 0;
    b.enemyHp = 0;
    b.mood = 'tired';
    b.genocideSpeechQueue = [];
    b.subPhase = 'undyne_death_seq';
    b.genocideSeqLines = UNDYNE_GENOCIDE_DEATH_LINES;
    b.genocideSeqIndex = 0;
    b.genocideSeqTimer = 0;
    this.flags.undyneDeathSeqSeen = true;
    audio.playMusic('tense');
    this.justPressed.clear();
    this.navHoldDir = null;
    this.navHoldTimer = 0;
    this.emitSnapshot();
  }

  private startDodgePhase(): void {
    const b = this.battle;
    if (!b) return;
    b.lastTurnHitPlayer = false;
    b.mood =
      b.enemyId === 'lesser_dog' || b.enemyId === 'undyne_boss' || b.enemyId === 'asriel_boss' || b.enemyId === 'blue_boss'
        ? b.mood
        : 'attacking';
    if (muffetTelegram(b, routeTone(this.flags))) return;
    if (b.tutorial && b.turnNumber >= 3) { // Toriel afasta o Froggit com um olhar
      b.messageText = '* Toriel surge e lança um olhar severo. Froggit sai pulando, apavorado.';
      b.subPhase = 'end_wait';
      b.onWinAction = 'fled';
      return;
    }
    if (b.enemyId === 'blue_boss') {
      const round = Math.min(BLUE_TOTAL_ROUNDS, Math.max(0, b.blueRound));
      const pat = createBlueRoundPattern(round);
      const pm = b.bluePm ?? new BlueProjectileManager();
      pm.clear();
      const box = scaleBlueBox(pat.boxSize.w, pat.boxSize.h);
      const soulMode = pat.soulMode;
      const soul: BlueSoulState = {
        x: box.x + box.w / 2,
        y: soulMode === 'blue' ? box.y + box.h - 5 : box.y + box.h / 2,
        vy: 0,
        grounded: soulMode === 'blue',
        moving: false,
      };
      pat.init?.(box, pm, soul);
      b.bluePm = pm;
      b.bluePattern = pat;
      b.blueBox = box;
      b.blueSoulMode = soulMode;
      b.blueSoul = soul;
      b.blueRoundTimer = 0;
      b.blueFixedAccum = 0;
      b.blueFixedStep = 0;
      b.blueSpeechQueue = [];
      b.bluePostSpeechAction = 'dodge';
      b.blueExpr = round >= 17 ? 'tired' : 'normal';
      b.mood = round >= 17 ? 'tired' : 'attacking';
      b.subPhase = 'dodge';
      b.dodgeTimer = pat.duration;
      b.soulX = soul.x;
      b.soulY = soul.y;
      b.bullets = [];
      b.playerShots = [];
      b.activeGravityPull = null;
      return;
    }

    if (b.enemyId === 'zack_boss' && b.zackV33) {
      const rt = b.zackV33;
      const round = getZackRound(rt.route, rt.roundIndex);
      rt.activeRound = round;
      rt.roundElapsed = 0;
      rt.spawnCursor = 0;
      rt.interruptedThisRound = false;
      rt.hitsTakenThisRound = 0;
      rt.currentArena = { ...ZACK_BASE_ARENA };
      b.subPhase = 'dodge';
      b.dodgeTimer = round.duration;
      b.soulMode = round.initialSoulMode;
      b.soulX = 160;
      b.soulY = round.initialSoulMode === 'blue' ? ZACK_BASE_ARENA.y + ZACK_BASE_ARENA.h - 6 : 146;
      b.soulVy = 0;
      b.soulGrounded = round.initialSoulMode === 'blue';
      b.lastSoulX = undefined;
      b.lastSoulY = undefined;
      b.playerShots = [];
      b.shotCooldown = 0;
      b.activeGravityPull = null;
      b.bullets = [];
      while (rt.spawnCursor < round.events.length && round.events[rt.spawnCursor].spawnAt <= 0.001) {
        b.bullets.push(zackEventToBullet(round.events[rt.spawnCursor]));
        rt.spawnCursor += 1;
      }
      b.enemySpeech = '';
      return;
    }

    b.subPhase = 'dodge';
    b.dodgeTimer =
      b.enemyId === 'toriel_boss' ||
      b.enemyId === 'zack_boss' ||
      b.enemyId === 'undyne_boss' ||
      b.enemyId === 'muffet_boss' ||
      b.enemyId === 'mettaton_boss' ||
      b.enemyId === 'asgore_boss' ||
      b.enemyId === 'omega_flowey_boss' ||
      b.enemyId === 'asriel_boss'
        ? 3.85
        : 3.2;
    b.soulX = 160;
    b.lastSoulX = undefined; // sem isso, o reposicionamento da alma contava como movimento
    b.lastSoulY = undefined;
    patienceSpare(b);
    b.purpleLane = 1;
    if (b.enemyId === 'zack_boss' && (routeTone(this.flags) === 'genocide' || b.turnNumber % 2 === 1)) {
      b.soulMode = 'blue';
      b.soulY = 182;
      b.soulVy = 0;
      b.soulGrounded = true;
    } else if (b.enemyId === 'zack_boss') {
      b.soulMode = 'red';
      b.soulY = 146;
      b.soulVy = 0;
      b.soulGrounded = false;
    } else {
      b.soulY = b.soulMode === 'yellow' ? 168 : 146;
      b.soulVy = 0;
      b.soulGrounded = false;
    }
    b.playerShots = [];
    b.shotCooldown = 0;
    b.activeGravityPull = null;
    const spawnCtx: BulletSpawnContext = {
      route: getStoryRouteTone(this.flags),
      mood: b.mood,
      blueDodgeCount: b.blueDodgeCount,
      asrielPhase: b.asrielPhase,
      spareable: b.spareable,
      provoked: b.provoked,
      asgoreTalkCount: b.asgoreTalkCount,
    };
    if (b.enemyId === 'mettaton_neo') {
      b.bullets = [];
      b.dodgeTimer = 0.85;
      return;
    }
    if (b.enemyId === 'asgore_boss' && isTruePacifistEnding(this.flags)) {
      const box = { x: 102, y: 104, w: 116, h: 84 };
      const pat = spawnAsgorePacifistBullets(
        box,
        b.turnNumber,
        b.asgoreTalkCount,
        b.enemyHp / Math.max(1, b.enemyMaxHp),
        b.soulX,
        b.soulY
      );
      b.bullets = pat.bullets;
      b.asgoreTelegraphKind = pat.telegraphKind;
      b.asgoreTelegraphLabel = pat.telegraphLabel;
      b.asgorePose = pat.pose;
      b.asgoreFlameWallTimer = pat.isFlameWall ? 3.8 : 0;
      b.dodgeTimer = pat.isFlameWall ? 4.4 : 3.9;
      if (pat.isFlameWall) {
        audio.playEncounterAlert();
      }
      return;
    }
    if (b.enemyId === 'asriel_boss') {
      const box = { x: 102, y: 104, w: 116, h: 84 };
      if (b.activeLostSoul) {
        const grp = LOST_SOUL_GROUPS[b.activeLostSoul];
        this.memory.recordLostSoulAttack(b.activeLostSoul);
        b.bullets = spawnLostSoulBullets(b.activeLostSoul, box, b.lostSoulStep ?? 0);
        b.asrielAttackLabel = `ALMA PERDIDA: ${grp.name}`;
        b.dodgeTimer = 3.7;
        if (grp.soulMode === 'green') {
          b.soulMode = 'green';
          b.greenTurn = true;
          b.shield = 'up';
          b.soulX = box.x + box.w / 2;
          b.soulY = box.y + box.h / 2;
          b.soulGrounded = false;
          b.soulVy = 0;
        } else if (grp.soulMode === 'blue') {
          b.greenTurn = false;
          b.shield = undefined;
          b.soulMode = 'blue';
          b.soulY = box.y + box.h - 6;
          b.soulGrounded = true;
          b.soulVy = 0;
        } else {
          b.greenTurn = false;
          b.shield = undefined;
          b.soulMode = 'red';
        }
        return;
      }
      b.greenTurn = false;
      b.shield = undefined;
      b.soulMode = 'red';
      const exp = spawnAsrielExpandedBullets(
        b.asrielPhase,
        box,
        b.turnNumber,
        b.asrielFinalSeqStep ?? 0
      );
      b.asrielAttackLabel = exp.label;
      if (exp.finalSubMode === 'hyper_beam') {
        b.bullets = [];
        b.asrielHyperBeamTimer = 4.6;
        b.dodgeTimer = 4.6;
        audio.playEncounterAlert();
        return;
      }
      b.bullets = exp.bullets;
      b.dodgeTimer = b.asrielPhase === 4 ? 3.5 : 3.95;
      return;
    }
    const isSignatureBossOrElite = SIGNATURE_BOSS_AND_ELITE_IDS.has(b.enemyId);
    const useDedicatedOnly = b.enemyId === 'zack_boss' || b.enemyId === 'doggo';
    const turnForRegional = useDedicatedOnly ? b.turnNumber : Math.floor(b.turnNumber / 2);
    const turnForEnemiesTs = isSignatureBossOrElite ? b.turnNumber : Math.floor(b.turnNumber / 2);
    b.bullets = spawnEnemyBullets(
      b.enemyId,
      { x: 102, y: 104, w: 116, h: 84 },
      // Chefes/elites usam seus próprios padrões em todos os turnos; inimigos regionais alternam enemies.ts (par) e módulo regional (ímpar).
      turnForEnemiesTs,
      this.stats.hp,
      b.torielSpareCount,
      spawnCtx
    );
    // V4.0 Toriel Genocida: 10 rounds exclusivos com padrões distintos e reativos
    if (b.enemyId === 'toriel_boss' && routeTone(this.flags) === 'genocide') {
      const idx = Math.min(TORIEL_GENOCIDE_ROUNDS.length - 1, b.torielRoundIdx ?? 0);
      const tRound = TORIEL_GENOCIDE_ROUNDS[idx];
      b.bullets = tRound.buildBullets(b.soulX, b.soulY);
      b.dodgeTimer = tRound.duration;
      b.greenTurn = false;
      b.soulMode = 'red';
      b.flavorText = `* ${b.lastTurnHitPlayer ? tRound.reactionHit : tRound.reactionDodge}`;
      b.torielRoundIdx = Math.min(TORIEL_GENOCIDE_ROUNDS.length - 1, idx + 1);
      return;
    }

    // V4.1 Undyne the Undying: padrões variáveis A–J com limite real [15, 30]
    if (b.enemyId === 'undyne_boss' && b.undying) {
      b.undyingState = b.undyingState ?? createUndyingAdaptiveState(this.flags.killsCount + this.stats.lv);
      if (isUndyingRoundLimitReached(b.undyingState)) {
        this.concludeUndyingBattle();
        return;
      }
      const hpRatio = b.enemyMaxHp > 0 ? b.enemyHp / b.enemyMaxHp : 1;
      const sel = selectNextUndyingPattern(b.undyingState, hpRatio);
      if (sel.limitReached && sel.bullets.length === 0) {
        this.concludeUndyingBattle();
        return;
      }
      b.undyingLastPatternId = sel.pattern.id;
      b.bullets = sel.bullets;
      b.greenTurn = sel.pattern.soulMode === 'green';
      b.soulMode = sel.pattern.soulMode;
      b.shield = 'up';
      b.dodgeTimer = sel.pattern.duration;
      b.flavorText = `* Undyne the Undying — ${sel.pattern.name} (${b.undyingState.round}/${b.undyingState.targetRounds}).`;
      return;
    }

    const greenTurn = b.enemyId === 'undyne_boss' && b.turnNumber % 4 === 3;
    b.greenTurn = greenTurn;
    b.shield = 'up';
    const regionalOwn =
      useDedicatedOnly || b.turnNumber % 2 === 1
        ? waterfallPatterns(b.enemyId, turnForRegional, {
            cleaned: !!b.snow?.cleaned,
            shyrenConfidence: b.shyrenState?.confidence,
            shyrenTension: b.shyrenState?.tension,
            shyrenBeat: b.shyrenState?.beatStep,
          }) ??
          hotlandPatterns(b.enemyId, turnForRegional) ??
          (b.enemyId === 'zack_boss' ? zackBattle(b.turnNumber, routeTone(this.flags), this.flags.killsCount) : null) ??
          ruinsPatterns(b.enemyId, turnForRegional, { provoked: b.provoked, dinner: b.vegDinner }) ??
          snowdinPatterns(b.enemyId, turnForRegional, { provoked: b.provoked })
        : null;
    const own =
      (greenTurn ? greenArrows(b.turnNumber, b.undying ? 105 : 88, b.undying ? 11 : 8) : null) ??
      (b.undying ? undyingPatterns(b.turnNumber, routeTone(this.flags)) : null) ??
      (isSignatureBossOrElite ? null : regionalOwn) ??
      (isSignatureBossOrElite ? null : arsenal(b.enemyId, b.turnNumber, routeTone(this.flags)));
    b.bullets = own ?? (isSignatureBossOrElite ? b.bullets : addVariation(b.bullets, b.enemyId, b.turnNumber, routeTone(this.flags)));
    if (b.enemyId === 'toriel_boss') {
      if (b.torielSpareCount >= 6) { // ela parou de atacar
        b.bullets = [];
        b.dodgeTimer = 1.2;
      } else if (b.torielSpareCount >= 4) { // ataques que erram de propósito
        b.bullets.forEach((s) => { s.damage = 0; s.vx += s.vx >= 0 ? 24 : -24; });
      }
    }
    if (b.enemyId === 'napstablook' && (b.napstaSad ?? 0) > 0) { // deprimido: o dobro de lágrimas
      const t = b.bullets[0];
      if (t) for (let i = 0; i < (b.napstaCheerCount >= 8 ? 0 : b.napstaCheerCount >= 6 ? 2 : 4); i++) b.bullets.push({ ...t, x: t.x + (i - 1.5) * 24, delay: (t.delay ?? 0) + 0.25 * (i + 1), maxAge: (t.maxAge ?? 3) + 1.5 });
      b.napstaSad = (b.napstaSad ?? 0) - 1;
    }
    if (b.enemyId === 'vegetoid') {
      b.bullets = b.bullets.filter((s) => s.kind !== 'heal_pellet' || b.vegDinner);
      if (b.vegDinner && !b.bullets.some((s) => s.kind === 'heal_pellet')) {
        b.bullets.push({ x: 122 + ((b.turnNumber * 37) % 76), y: 96, vx: 0, vy: 30, delay: 0.6, maxAge: 3, radius: 4, damage: 0, kind: 'heal_pellet', age: 0, color: '#38ff6a' });
      }
    }
    if (b.enemyId === 'woshua') {
      b.bullets = b.bullets.filter((s) => s.kind !== 'heal_pellet' || b.snow?.cleaned);
      if (b.snow?.cleaned && !b.bullets.some((s) => s.kind === 'heal_pellet')) {
        b.bullets.push({ x: 122 + ((b.turnNumber * 41) % 76), y: 96, vx: 0, vy: 34, delay: 0.6, maxAge: 3, radius: 4, damage: 0, kind: 'heal_pellet', age: 0, color: '#38ff6a' });
      }
    }
    if (b.enemyId === 'napstablook' && b.napstaHat && !b.spareable) { b.bullets = []; b.dodgeTimer = 1; } // espera a resposta
    // Muffet: Pay reduz o dano do próximo ataque pela metade.
    if (b.enemyId === 'muffet_boss' && b.snow?.paid) { b.bullets.forEach((s) => { s.damage = Math.max(1, Math.round(s.damage / 2)); }); b.snow.paid = false; }
    // Muffet: o que era 'lâmina' vira aranha (identidade da chefe).
    if (b.enemyId === 'muffet_boss') b.bullets = b.bullets.map((s) => (s.kind === 'blade' ? { ...s, kind: 'spider' } as typeof s : s));
    // Mettaton EX: espetáculo de discos e bombas, sem ossos de outros personagens.
    if (b.enemyId === 'mettaton_boss') b.bullets = b.bullets.map((s) => (s.kind === 'bone' ? { ...s, kind: 'bomb', shape: undefined, rule: undefined, w: undefined, h: undefined, radius: 5 } as typeof s : s));
    // Dificuldade: +velocidade e regra contra ficar parado (Ruínas e Snowdin).
    b.bullets = toughen(b.bullets, b.enemyId, b.turnNumber, {
      redSoul: b.soulMode === 'red',
      harmless: (b.enemyId === 'napstablook' && !!b.napstaHat && !b.spareable) || (b.enemyId === 'toriel_boss' && this.flags.killsCount < 20 && b.torielSpareCount >= 4),
      route: routeTone(this.flags),
    });
    // O turno só acaba depois que o último ataque teve tempo de atravessar a arena.
    if (b.bullets.length > 0) {
      b.dodgeTimer = Math.min(
        5.4,
        Math.max(b.dodgeTimer, ...b.bullets.map((s) => Math.min(s.maxAge, (s.delay ?? 0) + 1.8)))
      );
    }
  }

  private resolveBattleVictory(outcome: 'spared' | 'killed'): void {
    const b = this.battle;
    if (!b || b.rewardApplied) return;
    b.rewardApplied = true;
    const def = ENEMIES[b.enemyId];
    this.flags.lastEnemyId = b.enemyId;
    this.flags.lastEnemyOutcome = outcome;

    if (b.enemyId === 'dummy') {
      this.flags.dummyOutcome = outcome === 'killed' ? 'fought' : 'spared';
    }
    if (b.enemyId === 'napstablook') {
      this.flags.napstablookOutcome = outcome === 'killed' ? 'fought' : 'spared';
    }
    if (b.enemyId === 'toriel_boss') {
      this.flags.torielOutcome = outcome;
    }
    if (b.enemyId === 'doggo') this.flags.doggoOutcome = outcome;
    if (b.enemyId === 'dogamy_dogaressa') this.flags.dogsCoupleOutcome = outcome;
    if (b.enemyId === 'lesser_dog') this.flags.lesserDogOutcome = outcome;
    if (b.enemyId === 'greater_dog') this.flags.greaterDogOutcome = outcome;
    if (b.enemyId === 'zack_boss') this.flags.zackOutcome = outcome;
    if (b.enemyId === 'mad_dummy') this.flags.madDummyOutcome = outcome;
    if (b.enemyId === 'undyne_boss') {
      this.flags.undyneOutcome = outcome;
      if (outcome === 'spared') {
        this.flags['undyneSparedPost'] = true;
      } else if (b.undying && routeTone(this.flags) === 'genocide') {
        // Vitória definitiva sobre Undyne the Undying: limpa o retry inteligente preservando undyingSeen.
        this.persistUndyneRetryFlag(false);
      }
    }
    if (b.enemyId === 'royal_guards') {
      this.flags.rgOutcome = outcome;
      if (outcome === 'spared') this.flags['rgSparedPost'] = true;
    }
    if (b.enemyId === 'muffet_boss') {
      this.flags.muffetOutcome = outcome;
      if (outcome === 'spared') this.flags['muffetSparedPost'] = true;
    }
    if (b.enemyId === 'mettaton_boss' || b.enemyId === 'mettaton_neo') {
      this.flags.mettatonOutcome = outcome;
    }

    const isSnowdinEnemy =
      b.enemyId === 'snowdrake' ||
      b.enemyId === 'icecap' ||
      b.enemyId === 'chilldrake' ||
      b.enemyId === 'doggo' ||
      b.enemyId === 'lesser_dog' ||
      b.enemyId === 'dogamy_dogaressa' ||
      b.enemyId === 'greater_dog' ||
      b.enemyId === 'zack_boss';

    const isWaterfallEnemy =
      b.enemyId === 'aaron' ||
      b.enemyId === 'woshua' ||
      b.enemyId === 'moldbygg' ||
      b.enemyId === 'shyren' ||
      b.enemyId === 'mad_dummy' ||
      b.enemyId === 'undyne_boss';

    const isHotlandEnemy =
      b.enemyId === 'vulkin' ||
      b.enemyId === 'tsunderplane' ||
      b.enemyId === 'pyrope' ||
      b.enemyId === 'royal_guards' ||
      b.enemyId === 'muffet_boss' ||
      b.enemyId === 'final_froggit' ||
      b.enemyId === 'knight_knight' ||
      b.enemyId === 'madjick' ||
      b.enemyId === 'mettaton_boss' ||
      b.enemyId === 'mettaton_neo';

    if (outcome === 'spared') {
      audio.playSpare();
      this.flags.sparesCount += 1;
      recordFate(this.flags, b.enemyId, 'spared');
      this.memory.recordEnemyEncounter({
        enemyId: b.enemyId,
        outcome: 'spared',
        roomId: this.roomId,
        flags: this.flags,
      });
      if (b.enemyId === 'undyne_boss') {
        this.memory.markFriskUndyneTrust(
          this.flags.kidCliffSaved ? 'trusted' : 'spared',
          'undyne_boss_spared',
          this.flags
        );
      }
      if (isSnowdinEnemy) this.flags.snowdinSparesCount += 1;
      if (isWaterfallEnemy) this.flags.waterfallSparesCount += 1;
      if (isHotlandEnemy) this.flags.hotlandSparesCount += 1;
      if (b.enemyId === 'shyren') {
        this.flags.wfShyrenSpecialDone = true;
        if (this.flags.wfShyrenOutcome === 'none') {
          this.flags.wfShyrenOutcome = b.shyrenState?.napstaJoined ? 'harmonized' : 'spared';
        }
        if (this.flags.wfShyrenOutcome === 'harmonized' && !this.inventory.includes('shyren_ticket') && this.inventory.length < 8) {
          this.inventory.push('shyren_ticket');
        }
      }
      const goldGain = def.goldReward;
      this.stats.gold += goldGain;
      b.messageText =
        b.enemyId === 'toriel_boss'
          ? '* Toriel apaga as chamas e recua lentamente...'
          : b.enemyId === 'zack_boss'
          ? `* Zack abaixa os ossos com um sorriso orgulhoso! Ganhou ${goldGain} OURO.`
          : b.enemyId === 'undyne_boss'
          ? `* Undyne crava a lança na rocha e respira fundo! Ganhou ${goldGain} OURO.`
          : b.enemyId === 'muffet_boss'
          ? `* Muffet recolhe as teias com uma reverência elegante! Ganhou ${goldGain} OURO.`
          : b.enemyId === 'mettaton_boss'
          ? `* Mettaton EX alcança 100% de audiência sob aplausos ensurdecedores! Ganhou ${goldGain} OURO.`
          : `* Você poupou ${def.name}! Ganhou ${goldGain} OURO.`;
    } else {
      audio.playEnemyHit();
      if (b.enemyId !== 'dummy' && b.enemyId !== 'napstablook') { // fantasma: não conta como morte
        this.flags.killsCount += 1;
        recordFate(this.flags, b.enemyId, 'killed');
        this.memory.recordEnemyEncounter({
          enemyId: b.enemyId,
          outcome: 'killed',
          roomId: this.roomId,
          flags: this.flags,
        });
        // Cota da Genocida: só encontros comuns aleatórios contam (chefes, roteirizados e o Froggit tutorial ficam de fora).
        if (!SCRIPTED.has(b.enemyId) && !b.tutorial) {
          if (/^ruins/.test(this.roomId)) this.flags.killsRuins = (this.flags.killsRuins ?? 0) + 1;
          else if (/^snowdin/.test(this.roomId)) this.flags.killsSnowdin = (this.flags.killsSnowdin ?? 0) + 1;
          else if (/^waterfall/.test(this.roomId)) this.flags.killsWaterfall = (this.flags.killsWaterfall ?? 0) + 1;
          else if (/^(hotland|core)/.test(this.roomId) && b.enemyId !== 'royal_guards' && b.enemyId !== 'muffet_boss' && b.enemyId !== 'mettaton_boss' && b.enemyId !== 'mettaton_neo') this.flags.killsHotland = (this.flags.killsHotland ?? 0) + 1;
        }
        if (isSnowdinEnemy) this.flags.snowdinKillsCount += 1;
        if (isWaterfallEnemy) this.flags.waterfallKillsCount += 1;
        if (isHotlandEnemy) this.flags.hotlandKillsCount += 1;
        if (b.enemyId === 'shyren') {
          this.flags.wfShyrenSpecialDone = true;
          this.flags.wfShyrenOutcome = 'killed';
          this.flags.wfShyrenNapstaReacted = true;
        }
      }
      const xpGain =
        b.enemyId === 'napstablook' || b.enemyId === 'dummy'
          ? 0
          : b.enemyId === 'undyne_boss' && b.undying
          ? 1500
          : b.enemyId === 'mettaton_neo' || (b.enemyId === 'mettaton_boss' && routeTone(this.flags) === 'genocide')
          ? 50000
          : def.xpReward;
      const goldGain = b.enemyId === 'napstablook' || b.enemyId === 'dummy' ? 0 : def.goldReward;
      const lvl = applyXpAndLevelUp(this.stats, xpGain);
      this.stats = lvl.nextStats;
      this.stats.gold += goldGain;
      b.messageText = `* VOCÊ VENCEU! Ganhou ${xpGain} XP e ${goldGain} OURO.${
        lvl.leveledUp ? ' Seu LV subiu!' : ''
      }`;
      if (b.enemyId === 'mettaton_neo') {
        b.messageText = `* 999999... "Ghh... você... não estava se segurando..." Ganhou ${xpGain} XP.${
          lvl.leveledUp ? ' Seu LV subiu!' : ''
        }`;
      }
      if (b.enemyId === 'napstablook') b.messageText = '* Napstablook: "oh... eu estava diminuindo meu HP pra não ser rude." Ele desaparece. (Sem EXP, sem OURO.)';
    }

    b.subPhase = 'end_wait';
    this.emitSnapshot();
  }

  private showPostRoyalGuardsDialogue(): void {
    this.mode = 'dialogue';
    if (this.flags.rgOutcome === 'spared') {
      this.startDialogue([
        {
          text: '* Cara... obrigado mesmo! A gente devia ter falado sobre aquele sorvete faz meses!',
          speaker: 'RG 01',
          portrait: 'rg01',
          voice: 'guard',
        },
        {
          text: '* E... pode ir tranquila pelo estúdio de notícias, humana! Você ganhou nossa palavra!',
          speaker: 'RG 02',
          portrait: 'rg02',
          voice: 'guard',
        },
      ]);
    } else {
      this.startDialogue([
        {
          text: '* ...A ponte metálica fica em silêncio sobre o magma quente.',
          voice: 'narrator',
        },
      ]);
    }
  }

  private showPostMuffetDialogue(): void {
    this.mode = 'dialogue';
    if (this.flags.muffetOutcome === 'spared') {
      this.startDialogue([
        {
          text: '* Ahuhu~ Parece que você realmente apoia nossas pequenas lojas! Pode seguir até o MTT Resort como convidada de honra~',
          speaker: 'Muffet',
          portrait: 'muffet',
          voice: 'muffet',
        },
      ]);
    } else {
      this.startDialogue([
        {
          text: '* ...Uma pequena aranha deposita uma flor murcha junto às teias rompidas antes de desaparecer nas sombras.',
          voice: 'narrator',
        },
      ]);
    }
  }

  private showPostUndyneDialogue(): void {
    this.mode = 'dialogue';
    const route = getStoryRouteTone(this.flags);
    const zackKilled = this.flags.zackOutcome === 'killed';
    if (this.flags.undyneOutcome === 'spared') {
      const lastLine: DialogueLine =
        route === 'pacifist' && this.flags.undyneMentionedBlue > 0
          ? {
              text: '* E sobre o Blue... não ousa contar pra ele que eu fiquei desconcentrada! Ele já se acha esperto demais pra alguém que dorme em serviço!',
              speaker: 'Undyne',
              portrait: 'undyne_blush',
              voice: 'undyne',
            }
          : zackKilled
            ? {
                text: '* ...Eu não esqueço o que aconteceu com o Zack em Snowdin. Passe para Hotland, mas saiba que eu vou continuar de olho em cada passo seu.',
                speaker: 'Undyne',
                portrait: 'undyne_fierce',
                voice: 'undyne',
              }
            : {
                text:
                  route === 'pacifist'
                    ? '* O Zack ficaria orgulhoso dessa luta. A passagem para Hotland está aberta, humana — não decepcione ninguém lá dentro!'
                    : '* Você ganhou passagem para Hotland. Tente não machucar mais ninguém adiante.',
                speaker: 'Undyne',
                portrait: 'undyne_confident',
                voice: 'undyne',
              };
      this.startDialogue([
        {
          text: '* ...Arf... Tá certo! Chega por hoje! Você não desviou só das minhas lanças—você não recuou nem por um segundo!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text:
            this.flags.kidCliffSaved
              ? '* Além do mais... alguém que salva uma criança na beira de um abismo não é o monstro que eu esperava enfrentar.'
              : '* ...Mesmo tendo me irritado lá na ponte, você provou que tem coragem e honra de verdade.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        lastLine,
      ]);
    } else {
      const killedList = getKilledKeyCharacters(this.flags);
      this.startDialogue([
        {
          text:
            route === 'genocide'
              ? '* ...Nghh... Alphys... avisa todo mundo pra evacuar... Eu não... não vou deixar isso acabar sem luta...'
              : '* ...Nghh... mesmo assim... enquanto alguém ainda acreditar nesse mundo... ninguém vai...',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
        {
          text:
            killedList.length >= 2
              ? '* ...A lança luminosa se desfaz no ar úmido. O peso de mais uma queda ecoa pelo túnel de Hotland.'
              : '* ...A lança luminosa se desfaz no ar úmido, deixando apenas o som da cachoeira diante da fronteira de Hotland.',
          voice: 'narrator',
        },
      ]);
    }
  }

  private showPostZackDialogue(): void {
    this.mode = 'dialogue';
    const route = getStoryRouteTone(this.flags);
    if (this.flags.zackOutcome === 'spared') {
      if (route === 'pacifist') {
        this.startDialogue([
          {
            text: '* UAU!! Você aguentou firme cada golpe e ainda manteve a cabeça fria! Isso foi digno dos treinos da Guarda Real!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
          {
            text: '* Sabe... eu achava que proteger Snowdin significava deter qualquer humana na hora. Mas você me mostrou que dá para confiar nas pessoas.',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
          },
          {
            text: '* ...bem falado, mano. tô vendo que aquelas duas semanas na guarda já renderam algum juízo.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
          {
            text: '* BLUE?! Você estava assistindo escondido atrás do pinheiro todo esse tempo?!',
            speaker: 'Zack',
            portrait: 'zack_shocked',
            voice: 'zack',
          },
          {
            text: '* relaxa, eu só vim garantir que você não exagerasse na dose. boa viagem pra frente, pirralha — a fronteira de Waterfall tá logo a leste.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          },
        ]);
      } else {
        this.startDialogue([
          {
            text: '* ...Você me poupou mesmo depois de tudo o que aconteceu lá atrás. Eu sabia! Eu sabia que você podia escolher melhor!',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
          },
          {
            text: '* Por favor, Frisk... continua tentando fazer diferente em Waterfall. Eu vou torcer por você daqui!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
          {
            text: '* ...valeu por não quebrar o coração dele, humana. mas não acha que eu esqueci o resto do caminho, tá?',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
        ]);
      }
    } else {
      this.startDialogue([
        {
          text:
            route === 'genocide'
              ? '* ...Eu... ainda achava que você podia... mudar... Blue... desculpa...'
              : '* ...Você... é realmente mais dura do que parece... Só não esqueça... que ainda dá tempo de escolher outro jeito...',
          speaker: 'Zack',
          portrait: 'zack_shocked',
          voice: 'zack',
        },
        {
          text: '* ...O cachecol vermelho cai sobre a neve fria. Ao longe, um par de olhos azuis observa em silêncio absoluto antes de desaparecer.',
          voice: 'narrator',
        },
      ]);
    }
  }

  private showPostTorielDialogue(): void {
    this.mode = 'dialogue';
    if (this.flags.torielOutcome === 'spared') {
      this.startDialogue([
        {
          text: '* ...Eu entendo. Se mantiver você trancada aqui para sempre, não serei melhor do que aqueles que temo.',
          speaker: 'Toriel',
          portrait: 'toriel_sad',
          voice: 'toriel',
        },
        {
          text: '* Tome cuidado lá fora, minha criança. Há pessoas boas... e coisas quebradas que nem eu compreendo.',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* Toriel envolve você em um abraço quente e demorado antes de voltar pelo corredor.',
          voice: 'narrator',
        },
      ]);
    } else {
      this.startDialogue([
        {
          text: '* ...Você... é mesmo tão forte assim...?',
          speaker: 'Toriel',
          portrait: 'toriel_shocked',
          voice: 'toriel',
        },
        {
          text: '* Pois bem... você escolheu o mesmo pó de antes. Vamos ver o que o outro lado do portão acha disso.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ]);
    }
  }

  private startCutscene(kind: CutsceneKind, endingRoute: Act5Route): void {
    this.flags.act5Started = true;
    this.mode = 'cutscene';
    this.cutscene = {
      kind,
      step: 0,
      timer: 0,
      choiceIdx: 0,
      scrollY: 0,
      endingRoute,
    };
    this.updateRoomMusic();
    this.emitSnapshot();
  }

  private updateCutscene(dt: number): void {
    const c = this.cutscene;
    if (!c) {
      this.mode = 'overworld';
      this.emitSnapshot();
      return;
    }
    c.timer += dt;

    if (c.kind === 'toriel_intervention') {
      const ctx = this.memory.getNarrativeContext(this.flags);
      const beats = getInterventionBeats(this.flags, ctx);
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        const beat = beats[Math.min(beats.length - 1, c.step)];
        if (c.step === 1) audio.playEncounterAlert();
        if (beat?.recordsFirstMeeting && !this.flags.blueTorielMet) {
          this.flags.blueTorielMet = true;
          this.memory.recordEvent({
            id: 'blue_toriel_first_meeting',
            label: 'Primeiro encontro pessoal entre Blue e Toriel',
            status: 'completed',
            roomId: 'barrier_room',
            participants: ['blue', 'toriel', 'asgore', 'frisk', 'undyne', 'alphys', 'zack'],
            outcome: 'maternal_embrace',
            consequences: ['blue_toriel_met', 'asgore_pleased'],
          });
          this.memory.setRelationship('blue_toriel', {
            met: true,
            metInEvent: 'blue_toriel_first_meeting',
            hugged: true,
            stage: 'maternal_warm',
            romanceActive: false,
            sharedEvents: ['blue_toriel_first_meeting'],
            notes: ['Abraço maternal na intervenção de Asgore'],
          }, ['blue', 'toriel']);
          this.memory.grantKnowledge('toriel', 'blue_met_personally', 'blue_toriel_first_meeting');
          this.memory.grantKnowledge('blue', 'toriel_met_personally', 'blue_toriel_first_meeting');
          this.memory.grantKnowledge('asgore', 'blue_toriel_met', 'blue_toriel_first_meeting');
          this.memory.grantKnowledge('undyne', 'blue_toriel_met', 'blue_toriel_first_meeting');
          this.memory.grantKnowledge('alphys', 'blue_toriel_met', 'blue_toriel_first_meeting');
          this.memory.grantKnowledge('zack', 'blue_toriel_met', 'blue_toriel_first_meeting');
          this.memory.syncFromFlags(this.flags, 'barrier_room');
        }
        if (beat?.focus === 'flowey') audio.playCancel();
        if (c.step >= beats.length) {
          this.cutscene = null;
          this.flags.asrielCheckpoint = true;
          this.memory.recordEvent({
            id: 'toriel_intervention',
            label: 'Intervenção de Toriel e dos amigos',
            status: 'completed',
            roomId: 'barrier_room',
            participants: ['toriel', 'asgore', 'blue', 'zack', 'undyne', 'alphys', 'frisk'],
            outcome: 'friends_united',
          });
          this.stats.hp = this.stats.maxHp;
          this.saveNow();
          this.startBattle('asriel_boss', 'asriel_boss_complete');
        }
      }
      return;
    }

    if (c.kind === 'asriel_reunion_barrier') {
      const farewellLen = getAsrielChildFarewellLines().length;
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        if (c.step >= 1 + farewellLen) {
          this.startCutscene('asriel_hug', 'true_pacifist');
        }
      }
      return;
    }

    if (c.kind === 'asriel_hug') {
      if (c.step === 0 && c.timer > 2.2) {
        c.step = 1;
        c.timer = 0;
        audio.playSave();
      }
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        if (c.step >= 3) {
          this.flags.asrielSaved = true;
          this.flags.barrierBroken = true;
          this.startCutscene('reunion_awakening', 'true_pacifist');
        }
      }
      return;
    }

    if (c.kind === 'reunion_awakening') {
      const beats = getReunionAwakeningBeats(this.flags, this.memory.getNarrativeContext(this.flags));
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        if (c.step >= beats.length) {
          this.cutscene = null;
          this.flags.postGameUnlocked = true;
          this.memory.recordEvent({
            id: 'reunion_awakening',
            label: 'Despertar com os amigos após quebrar a Barreira',
            status: 'completed',
            roomId: 'throne_room',
            participants: ['frisk', 'toriel', 'asgore', 'blue', 'zack', 'undyne', 'alphys'],
            outcome: 'awakened',
          });
          this.rooms = buildAllRooms(this.flags);
          this.roomId = 'throne_room';
          this.playerX = 152;
          this.playerY = 124;
          this.facing = 'down';
          this.mode = 'overworld';
          this.updateRoomMusic();
          this.saveNow();
          this.startDialogue([
            {
              text: '* ...A Barreira não existe mais. Todos estão vivos e esperando rumo à saída ao norte.',
              voice: 'narrator',
            },
            {
              text: '* Você pode conversar com todos aqui em New Home ou revisitar o Subsolo inteiro para se despedir antes de subir ao pôr do sol!',
              voice: 'narrator',
            },
          ]);
        }
      }
      return;
    }

    if (c.kind === 'surface_sunset') {
      const choiceStep = getSunsetDialogueLines(this.flags, this.memory.getNarrativeContext(this.flags)).length;
      if (c.step === choiceStep) {
        if (this.consumePress('up') || this.consumePress('left')) {
          c.choiceIdx = 0;
          audio.playMoveCursor();
        }
        if (this.consumePress('down') || this.consumePress('right')) {
          c.choiceIdx = 1;
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          audio.playConfirm();
          const chosen = c.choiceIdx === 0 ? 'stay' : 'leave';
          this.flags.torielStayChoice = chosen;
          this.flags.surfaceSunsetDone = true;
          this.memory.recordEvent({
            id: 'surface_sunset',
            label: 'Pôr do sol na superfície',
            status: 'completed',
            roomId: 'surface_overlook',
            participants: ['frisk', 'toriel', 'asgore', 'blue', 'zack', 'undyne', 'alphys'],
            outcome: chosen,
            relatedChoices: ['toriel_stay_choice'],
          });
          this.memory.recordChoice({
            id: 'toriel_stay_choice',
            option: chosen,
            eventId: 'surface_sunset',
            consequences: [chosen === 'stay' ? 'stays_with_toriel' : 'travels_own_path'],
          });
          this.startCutscene('credits', 'true_pacifist');
        }
      } else if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step = Math.min(choiceStep, c.step + 1);
        c.timer = 0;
      }
      return;
    }

    if (c.kind === 'credits') {
      const cards = getCreditsCards(this.flags, this.memory.getNarrativeContext(this.flags));
      c.scrollY += dt * 16;
      if (c.timer > 6.5 || (c.timer > 0.8 && (this.consumePress('confirm') || this.consumePress('cancel')))) {
        if (c.step < cards.length - 1) {
          c.step += 1;
          c.timer = 0;
          audio.playConfirm();
        } else {
          this.flags.creditsCompleted = true;
          this.memory.recordEvent({
            id: 'credits_true_pacifist',
            label: 'Créditos da Rota Verdadeira Pacifista',
            status: 'completed',
            roomId: 'surface_overlook',
            participants: ['frisk'],
            outcome: 'completed',
          });
          this.cutscene = null;
          this.mode = 'chapter_end';
          this.saveNow();
          this.emitSnapshot();
        }
      }
      return;
    }

    if (c.kind === 'neutral_epilogue') {
      const res =
        this.memory.getLockedNeutralEnding(this.flags) ??
        resolveNeutralEnding(this.flags, {
          enemyEncounters: this.memory.data.enemyEncounters,
          friskUndyneTrust: this.memory.data.friskUndyneTrust,
          genocideTracking: this.memory.data.genocideTracking,
          relationships: this.memory.data.relationships,
          blueTorielMet: Boolean(this.flags.blueTorielMet || this.memory.data.relationships.blue_toriel?.met === true),
          asgorePlayerChoice: this.flags.asgorePlayerChoice ?? 'none',
          previousNeutralClears: getNeutralClearCount(),
        });
      const script = res
        ? getNeutralEpilogueScript(res, this.flags, {
            blueTorielMetInTimeline: Boolean(
              this.flags.blueTorielMet || this.memory.data.relationships.blue_toriel?.met === true
            ),
            blueUndyneDatedInTimeline: Boolean(
              this.flags.blueUndyneDateDone || this.memory.data.relationships.blue_undyne?.romanceActive
            ),
          })
        : [];
      const totalSteps = Math.max(4, script.length);
      if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        if (c.step >= totalSteps) {
          this.cutscene = null;
          this.flags.act5Completed = true;
          this.mode = 'chapter_end';
          this.saveNow();
          this.emitSnapshot();
        }
      }
      return;
    }

    if (c.kind === 'genocide_chara') {
      if (c.step === 2) {
        if (this.consumePress('left') || this.consumePress('up')) {
          c.choiceIdx = 0;
          audio.playMoveCursor();
        }
        if (this.consumePress('right') || this.consumePress('down')) {
          c.choiceIdx = 1;
          audio.playMoveCursor();
        }
        if (this.consumePress('confirm')) {
          audio.playAttackSlash();
          this.flags.charaEraseChoice = c.choiceIdx === 0 ? 'erase' : 'refuse';
          c.step = 3;
          c.timer = 0;
        }
      } else if (this.consumePress('confirm') || this.consumePress('cancel')) {
        audio.playConfirm();
        c.step += 1;
        c.timer = 0;
        if (c.step >= 4) {
          this.flags.genocideCompleted = true;
          this.cutscene = null;
          this.mode = 'chapter_end';
          this.saveNow();
          this.emitSnapshot();
        }
      }
    }
  }

  private renderCutscene(ctx: CanvasRenderingContext2D): void {
    const c = this.cutscene;
    if (!c) return;
    ctx.save();
    this.resetCanvasBaseline(ctx);
    try {
      ctx.fillStyle = '#08060c';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (c.kind === 'toriel_intervention') {
      const nctx = this.memory.getNarrativeContext(this.flags);
      const beats = getInterventionBeats(this.flags, nctx);
      const beat = beats[Math.min(beats.length - 1, c.step)];
      const dated = nctx.relationships.blueUndyneDated;
      const t = this.totalTime;
      const flash = c.step === 1 && c.timer < 0.35;
      const isFlowey = beat.focus === 'flowey';
      const isAllMagic = beat.focus === 'all';
      const isAsriel = beat.focus === 'asriel';
      const btStage = beat.blueTorielStage ?? 'none';
      const isBT = btStage !== 'none';

      // Throne Room barrier backdrop
      ctx.fillStyle = flash ? '#fff2cc' : isFlowey || isAllMagic ? '#16091e' : '#24172b';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, 146);
      ctx.fillStyle = '#3a243d';
      ctx.fillRect(0, 108, LOGICAL_WIDTH, 38);
      for (let fx = 12; fx < 312; fx += 20) {
        ctx.fillStyle = '#e8c448';
        ctx.fillRect(fx, 114 + (fx % 3) * 4, 3, 2);
      }

      const enter = Math.min(1, c.timer * 2.2);
      // Asgore — knocked back on step 1, warm & relieved during Blue-Toriel maternal moment!
      const asgX = c.step === 0 ? 186 : beat.focus === 'asgore' ? 216 : 230 + Math.round(Math.sin(t * 2) * 1);
      const asgPose =
        c.step === 0 ? 'fierce' : c.step === 1 ? 'knockback' : isBT || beat.focus === 'asgore' ? 'calm' : 'hesitant';
      drawAsgorePacifist(ctx, asgX, 82, t, c.step === 1 && c.timer < 0.5 ? 0.4 : 0, asgPose, 'none', 0);

      // Fireball knocking trident back on step 1
      if (c.step === 1 && c.timer < 0.9) {
        const p = Math.min(1, c.timer / 0.65);
        const fbx = Math.round(52 + p * 176);
        ctx.fillStyle = 'rgba(255, 160, 48, 0.55)';
        ctx.beginPath();
        ctx.arc(fbx, 82, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff5bd';
        ctx.beginPath();
        ctx.arc(fbx, 82, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Frisk watching with quiet warmth (stepping slightly aside during Blue-Toriel maternal meeting)
      drawFrisk(ctx, isBT ? 94 : 144, 92, isFlowey || isAllMagic || isAsriel ? 'up' : 'right', 0);

      if (isBT && !isFlowey && !isAllMagic && !isAsriel) {
        // Real physical maternal embrace choreography — NO heart icon replacing the hug!
        drawTorielEmbraceBlue(ctx, 154, 112, btStage, t);
      } else {
        if (c.step >= 2) {
          const torX = Math.round(c.step === 2 ? 40 + enter * 68 : 108);
          drawToriel(ctx, torX, 82, 'right', c.step === 2 && enter < 1 ? t * 6 : 0);
        }
        if (c.step >= 6) {
          const blX = dated ? 88 : 278;
          drawRoomObject(
            ctx,
            { id: 'ti_b', x: blX, y: 92, w: 16, h: 20, solid: false, sprite: 'blue_npc', onInteractId: '' },
            t
          );
        }
      }

      // Friends enter sequentially and stay present in the room
      if (c.step >= 3) {
        drawRoomObject(
          ctx,
          { id: 'ti_u', x: Math.round(c.step === 3 ? 12 + enter * 50 : 62), y: 86, w: 18, h: 24, solid: false, sprite: 'undyne_npc', facing: c.step === 3 && enter < 1 ? 'right' : 'down', walkPhase: c.step === 3 && enter < 1 ? t * 8 : 0, onInteractId: '' },
          t
        );
      }
      if (c.step >= 4) {
        drawRoomObject(
          ctx,
          { id: 'ti_a', x: Math.round(c.step === 4 ? 8 + enter * 28 : 34), y: 90, w: 18, h: 20, solid: false, sprite: 'alphys_npc', facing: c.step === 4 && enter < 1 ? 'right' : 'down', walkPhase: c.step === 4 && enter < 1 ? t * 8 : 0, onInteractId: '' },
          t
        );
      }
      if (c.step >= 5) {
        drawRoomObject(
          ctx,
          { id: 'ti_z', x: 264, y: 88, w: 16, h: 22, solid: false, sprite: 'zack_npc', onInteractId: '' },
          t
        );
      }

      // Flowey vines trapping everyone
      if (isFlowey || isAllMagic) {
        ctx.strokeStyle = '#36b54f';
        ctx.lineWidth = 3;
        [44, 72, 114, 224, 260, 286].forEach((vx) => {
          ctx.beginPath();
          ctx.moveTo(vx, 128);
          ctx.lineTo(vx + Math.sin(t * 6 + vx) * 4, 86);
          ctx.stroke();
        });
        drawFlowey(ctx, 152, 42, t, 'wicked');
      }
      if (isAllMagic) {
        ctx.fillStyle = 'rgba(255, 232, 102, 0.35)';
        ctx.beginPath();
        ctx.arc(152, 96, 26 + Math.sin(t * 10) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (isAsriel) {
        ctx.fillStyle = `hsla(${(t * 160) % 360}, 90%, 72%, 0.38)`;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, 146);
        drawBattleSprite(ctx, 'asriel_boss', 160, 62, t, 0, false, 'god');
      }

      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 82);
      ctx.strokeStyle = isFlowey || isAllMagic ? '#ff66b2' : '#ffe44d';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 82);
      this.drawWrappedText(ctx, beat.text, 24, 162, 272, 12, '#ffffff', 8.5);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '8px monospace';
      ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      return;
    }

    if (c.kind === 'asriel_reunion_barrier') {
      const farewell = getAsrielChildFarewellLines();
      const pulse = Math.sin(this.totalTime * 4) * 8;
      if (c.step === 0) {
        // Grand Barrier shatter with 7 human souls + monster hearts converging!
        ctx.fillStyle = '#18102a';
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        const soulCols = ['#5cf2ff', '#ff9632', '#38b6ff', '#c84bff', '#44e064', '#ffe44d', '#ff2233'];
        soulCols.forEach((col, i) => {
          const ang = this.totalTime * 1.8 + (i / soulCols.length) * Math.PI * 2;
          drawSoul(ctx, 160 + Math.cos(ang) * (58 + pulse * 0.5), 72 + Math.sin(ang) * 28, col);
        });
        for (let m = 0; m < 16; m++) {
          const ang = -this.totalTime * 1.3 + (m / 16) * Math.PI * 2;
          const r = 34 + (m % 3) * 14;
          drawSoul(ctx, 160 + Math.cos(ang) * r, 72 + Math.sin(ang) * (r * 0.45), '#ffffff');
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(160, 6);
        ctx.lineTo(146, 70);
        ctx.lineTo(170, 126);
        ctx.stroke();
      } else {
        const idx = Math.min(farewell.length - 1, c.step - 1);
        const line = farewell[idx];
        ctx.fillStyle = '#141022';
        ctx.fillRect(0, 0, LOGICAL_WIDTH, 146);
        ctx.fillStyle = 'rgba(255, 228, 77, 0.14)';
        ctx.beginPath();
        ctx.arc(160, 64, 48 + Math.sin(this.totalTime * 2) * 4, 0, Math.PI * 2);
        ctx.fill();
        drawPortrait(ctx, 'asriel_kid', 132, 34, 56);
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(line.speaker, 124, 118);
      }
      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 82);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 82);
      const txt =
        c.step === 0
          ? '* Sete almas humanas e todos os corações do Subsolo convergem em um único clarão. A Barreira milenar estilhaça em luz pura!'
          : farewell[Math.min(farewell.length - 1, c.step - 1)].text;
      this.drawWrappedText(ctx, txt, 24, 162, 272, 12, '#ffffff', 8.5);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '8px monospace';
      ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      return;
    }

    if (c.kind === 'asriel_hug') {
      ctx.fillStyle = '#141022';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ffe44d' : '#ffffff';
        ctx.fillRect((i * 37 + Math.floor(this.totalTime * 12)) % 320, (i * 23) % 134, 2, 2);
      }
      const walkCloser = c.step === 0 ? Math.min(1, c.timer / 1.8) : 1;
      const fx = Math.round(124 + walkCloser * 28);
      const ax = Math.round(182 - walkCloser * 16);
      // Ground glow under both characters
      ctx.fillStyle = 'rgba(255, 228, 77, 0.16)';
      ctx.beginPath();
      ctx.ellipse(160, 102, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      drawFrisk(ctx, fx, 78, 'right', c.step === 0 && walkCloser < 1 ? this.totalTime * 6 : 0);
      if (c.step < 2) {
        const isHug = c.step === 1 || walkCloser > 0.85;
        drawAsrielKid(
          ctx,
          ax,
          78,
          'left',
          c.step === 0 && walkCloser < 1 ? this.totalTime * 5 : 0,
          isHug,
          c.step === 1
        );
        if (isHug) {
          // Soft golden heart sparkle floating between them during the embrace
          const hy = 68 - Math.round((this.totalTime * 10) % 12);
          drawSoul(ctx, 160, hy, '#ffe44d');
        }
      } else {
        drawRoomObject(
          ctx,
          { id: 'flowey_end', x: ax, y: 82, w: 16, h: 16, solid: false, sprite: 'flowey', onInteractId: '' },
          this.totalTime
        );
      }
      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 82);
      ctx.strokeStyle = '#ffe44d';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 82);
      const lines = [
        '* Você dá um passo lento para frente... e envolve Asriel Dreemurr em um abraço apertado.',
        '* Asriel chora no seu ombro até não restar mais magia emprestada: "...Cuida da mamãe e do papai por mim, Frisk."',
        '* Antes que a transformação termine de vez, Flowey olha para trás: "...Só não espera eu virar sentimental lá fora. Adeus, Frisk."',
      ];
      this.drawWrappedText(ctx, lines[Math.min(c.step, 2)], 24, 166, 272, 13, '#ffffff', 9);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '8px monospace';
      ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      return;
    }

    if (c.kind === 'reunion_awakening') {
      const nctx = this.memory.getNarrativeContext(this.flags);
      const beats = getReunionAwakeningBeats(this.flags, nctx);
      const beat = beats[Math.min(beats.length - 1, c.step)];
      const t = this.totalTime;
      // Warm sunlit throne room awakening backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, 146);
      bg.addColorStop(0, '#2a1c38');
      bg.addColorStop(1, '#4c324a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, 146);
      // Warm sunbeams coming from the broken barrier!
      ctx.fillStyle = 'rgba(255, 224, 118, 0.16)';
      ctx.beginPath();
      ctx.moveTo(118, 0);
      ctx.lineTo(202, 0);
      ctx.lineTo(258, 146);
      ctx.lineTo(62, 146);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#385730';
      ctx.fillRect(0, 112, LOGICAL_WIDTH, 34);
      for (let fx = 10; fx < 310; fx += 18) {
        ctx.fillStyle = fx % 36 === 10 ? '#ffe875' : '#ffcf4d';
        ctx.fillRect(fx, 118 + (fx % 3) * 4, 2, 2);
      }
      // Real kneeling / reaching / relieved / helping_up poses matching dialogue!
      const scene = beat.poseScene ?? 'kneeling_circle';
      const friskPose = scene === 'kneeling_circle' ? 'kneeling' : scene === 'helping_rise' ? 'helping_up' : 'standing';
      const friendPose = (who: 'toriel' | 'asgore' | 'blue' | 'zack' | 'undyne' | 'alphys') => {
        if (scene === 'kneeling_circle') {
          if (who === 'toriel' && beat.gesture === 'reaching') return 'reaching';
          return 'kneeling';
        }
        if (scene === 'helping_rise') {
          return who === 'zack' ? 'helping_up' : 'relieved';
        }
        if (scene === 'comforting') {
          return who === 'toriel' || who === 'blue' || who === 'asgore' ? 'relieved' : 'standing';
        }
        return beat.gesture === 'relieved' ? 'relieved' : 'standing';
      };
      drawAwakeningPoseSprite(ctx, 'alphys', 44, 114, friendPose('alphys'), t);
      drawAwakeningPoseSprite(ctx, 'asgore', 82, 116, friendPose('asgore'), t);
      drawAwakeningPoseSprite(ctx, 'toriel', 118, 118, friendPose('toriel'), t);
      drawAwakeningPoseSprite(ctx, 'frisk', 160, 122, friskPose, t);
      drawAwakeningPoseSprite(ctx, 'zack', scene === 'helping_rise' ? 186 : 204, 118, friendPose('zack'), t);
      drawAwakeningPoseSprite(ctx, 'blue', beat.focus === 'blue_toriel' ? 142 : 240, 116, friendPose('blue'), t);
      drawAwakeningPoseSprite(ctx, 'undyne', 276, 114, friendPose('undyne'), t);

      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 82);
      ctx.strokeStyle = beat.focus === 'blue_toriel' ? '#ffe44d' : '#ffbc42';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 82);
      this.drawWrappedText(ctx, beat.text, 24, 162, 272, 12, '#ffffff', 8.5);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '8px monospace';
      ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      return;
    }

    if (c.kind === 'surface_sunset') {
      const t = this.totalTime;
      // UNBLOCKED HUGE glowing sun disc clearly visible above the horizon!
      drawSurfaceBackdrop(ctx, LOGICAL_WIDTH, 146, 160, 56, 28, t, true);

      // Sunlit grassy cliff meadow foreground + swaying wildflowers + drifting light motes
      ctx.fillStyle = '#2c4f24';
      ctx.fillRect(0, 106, LOGICAL_WIDTH, 40);
      ctx.fillStyle = '#4e8538';
      ctx.fillRect(0, 106, LOGICAL_WIDTH, 7);
      ctx.fillStyle = '#b4e86c';
      ctx.fillRect(0, 106, LOGICAL_WIDTH, 2);
      for (let fx = 8; fx < LOGICAL_WIDTH - 8; fx += 16) {
        const sway = Math.round(Math.sin(t * 2.5 + fx * 0.14));
        ctx.fillStyle = fx % 32 === 8 ? '#ffe875' : '#ffb8d4';
        ctx.fillRect(fx + sway, 118 + (fx % 5) * 3, 2, 2);
        ctx.fillStyle = '#6db34a';
        ctx.fillRect(fx, 120 + (fx % 5) * 3, 1, 3);
      }
      // Glowing floating golden dust particles
      for (let p = 0; p < 14; p++) {
        const pxX = (p * 29 + t * 8) % LOGICAL_WIDTH;
        const pxY = 24 + ((p * 19 + Math.sin(t + p) * 10) % 92);
        ctx.fillStyle = 'rgba(255, 240, 160, 0.55)';
        ctx.fillRect(Math.round(pxX), Math.round(pxY), 2, 2);
      }

      const sunsetLines = getSunsetDialogueLines(this.flags, this.memory.getNarrativeContext(this.flags));
      const activeFocus = c.step < sunsetLines.length ? sunsetLines[c.step].focus : 'toriel';
      const activeGesture = c.step < sunsetLines.length ? sunsetLines[c.step].gesture : 'idle';
      const animBob = (who: string) =>
        activeFocus === who
          ? Math.round(Math.sin(t * (activeGesture === 'laugh' ? 9 : 5)) * 1.4)
          : Math.round(Math.sin(t * 2.1 + who.length) * 0.6);
      const walkShift = (who: string) =>
        activeFocus === who && activeGesture === 'approach' ? Math.round(Math.sin(Math.min(1, c.timer) * Math.PI) * 6) : 0;
      // Ground shadows beneath cliff characters
      ctx.fillStyle = 'rgba(24, 16, 20, 0.34)';
      [68, 100, 126, 154, 190, 218, 248].forEach((sx) => {
        ctx.beginPath();
        ctx.ellipse(sx, 111, 8, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // Animated friends standing together on the mountain cliff (with gentle nods, horizon gazes & walks)
      drawRoomObject(ctx, { id: 's_alphys', x: 60 + walkShift('alphys'), y: 89 + animBob('alphys'), w: 18, h: 20, solid: false, sprite: 'alphys_npc', facing: activeFocus === 'alphys' && activeGesture === 'approach' ? 'right' : 'down', walkPhase: activeFocus === 'alphys' && activeGesture === 'approach' ? t * 8 : 0, onInteractId: '' }, t);
      drawRoomObject(ctx, { id: 's_asgore', x: 89 + walkShift('asgore'), y: 81 + animBob('asgore'), w: 22, h: 28, solid: false, sprite: 'asgore_npc', facing: activeFocus === 'asgore' && activeGesture === 'approach' ? 'right' : 'down', walkPhase: activeFocus === 'asgore' && activeGesture === 'approach' ? t * 8 : 0, onInteractId: '' }, t);
      drawToriel(ctx, 116 + walkShift('toriel'), 82 + animBob('toriel'), 'right', activeFocus === 'toriel' ? t * 2 : 0);
      drawFrisk(ctx, 146, 93, activeGesture === 'look_horizon' ? 'up' : 'right', 0);
      drawRoomObject(ctx, { id: 's_blue', x: 182 - walkShift('blue'), y: 90 + animBob('blue'), w: 16, h: 20, solid: false, sprite: 'blue_npc', onInteractId: '' }, t);
      drawRoomObject(ctx, { id: 's_zack', x: 210 - walkShift('zack'), y: 88 + animBob('zack'), w: 16, h: 22, solid: false, sprite: 'zack_npc', facing: activeFocus === 'zack' && activeGesture === 'approach' ? 'left' : 'down', walkPhase: activeFocus === 'zack' && activeGesture === 'approach' ? t * 8 : 0, onInteractId: '' }, t);
      drawRoomObject(ctx, { id: 's_undyne', x: 240 - walkShift('undyne'), y: 86 + animBob('undyne'), w: 18, h: 24, solid: false, sprite: 'undyne_npc', facing: activeFocus === 'undyne' && activeGesture === 'approach' ? 'left' : 'down', walkPhase: activeFocus === 'undyne' && activeGesture === 'approach' ? t * 8 : 0, onInteractId: '' }, t);

      // Soft warm golden-hour rim light glaze uniting the scene
      ctx.fillStyle = 'rgba(255, 198, 102, 0.11)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, 146);

      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 84);
      ctx.strokeStyle = '#ffbc42';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 84);

      if (c.step < sunsetLines.length) {
        const entry = sunsetLines[c.step];
        this.drawWrappedText(ctx, entry.text, 24, 162, 272, 12, '#ffffff', 8.5);
        ctx.fillStyle = '#ffe44d';
        ctx.font = '8px monospace';
        ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      } else {
        this.drawWrappedText(ctx, '* Toriel: "Frisk... você tem um lugar para voltar, ou gostaria de ficar comigo?"', 24, 158, 272, 11, '#ffffff', 8);
        const opts = ['Ficar com Toriel e os amigos', 'Seguir meu próprio caminho'];
        opts.forEach((opt, i) => {
          const oy = 180 + i * 22;
          if (c.choiceIdx === i) drawSoul(ctx, 32, oy - 3, '#ff2233');
          ctx.fillStyle = c.choiceIdx === i ? '#ffe44d' : '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.fillText(opt, 44, oy);
        });
      }
      return;
    }

    if (c.kind === 'credits') {
      const cards = getCreditsCards(this.flags, this.memory.getNarrativeContext(this.flags));
      const idx = Math.min(cards.length - 1, Math.floor(c.step));
      const card = cards[idx];
      const t = this.totalTime;
      const bob = Math.round(Math.sin(t * 6) * 2);
      // 14 animated surface scenes featuring monsters & REAL pixel-art humans interacting!
      if (idx === 0) {
        // Coastal highway drive: Zack & Blue in red convertible + waving humans
        ctx.fillStyle = '#4f9be6'; ctx.fillRect(0, 0, 320, 74);
        ctx.fillStyle = '#2570ba'; ctx.fillRect(0, 74, 320, 26);
        ctx.fillStyle = '#d9c58e'; ctx.fillRect(0, 100, 320, 22);
        ctx.fillStyle = '#33363f'; ctx.fillRect(0, 122, 320, 24);
        const cx = ((t * 58) % 360) - 40;
        drawHumanNpc(ctx, 0, 232, 92, t, false, true);
        drawHumanNpc(ctx, 1, 276, 90, t, false, true);
        drawFrisk(ctx, 256, 94, 'down', t * 3);
        ctx.fillStyle = '#d92b48'; ctx.fillRect(cx, 112, 48, 16);
        ctx.fillStyle = '#ff6b84'; ctx.fillRect(cx + 2, 113, 44, 3);
        ctx.fillStyle = '#181818'; ctx.fillRect(cx + 6, 125, 10, 8); ctx.fillRect(cx + 32, 125, 10, 8);
        drawRoomObject(ctx, { id: 'c_zack', x: cx + 22, y: 96, w: 16, h: 20, solid: false, sprite: 'zack_npc', facing: 'right', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_blue', x: cx + 6, y: 98, w: 16, h: 18, solid: false, sprite: 'blue_npc', onInteractId: '' }, t);
      } else if (idx === 1) {
        // Beach: Undyne, Alphys & Blue with playing humans
        ctx.fillStyle = '#6ec8ff'; ctx.fillRect(0, 0, 320, 68);
        ctx.fillStyle = '#ffe97d'; ctx.beginPath(); ctx.arc(260, 28, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e7bd6'; ctx.fillRect(0, 68, 320, 34);
        ctx.fillStyle = '#bfe9ff'; ctx.fillRect(0, 98 + Math.round(Math.sin(t * 3) * 4), 320, 5);
        ctx.fillStyle = '#f2dca0'; ctx.fillRect(0, 102, 320, 46);
        drawRoomObject(ctx, { id: 'c_u', x: 96, y: 94 + bob, w: 18, h: 24, solid: false, sprite: 'undyne_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_b', x: 126, y: 100, w: 16, h: 20, solid: false, sprite: 'blue_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_a', x: 156, y: 100, w: 18, h: 20, solid: false, sprite: 'alphys_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 2, 200, 100, t, true, false);
        drawHumanNpc(ctx, 4, 240, 98, t, false, true);
      } else if (idx === 2) {
        // Toriel & Asgore schoolhouse with human + monster students
        ctx.fillStyle = '#89d4ff'; ctx.fillRect(0, 0, 320, 92);
        ctx.fillStyle = '#4f9e4c'; ctx.fillRect(0, 92, 320, 56);
        ctx.fillStyle = '#b85c4b'; ctx.fillRect(102, 48, 116, 52);
        ctx.fillStyle = '#5c2d2e'; ctx.fillRect(92, 38, 136, 14);
        drawToriel(ctx, 132, 82, 'down', 0);
        drawRoomObject(ctx, { id: 'c_asg', x: 206, y: 82, w: 22, h: 28, solid: false, sprite: 'asgore_npc', onInteractId: '' }, t);
        if (this.flags.torielStayChoice === 'stay') drawFrisk(ctx, 158, 92, 'down', 0);
        drawHumanNpc(ctx, 0, 88, 100, t, false, true);
        drawHumanNpc(ctx, 5, 242, 98, t, true, false);
      } else if (idx === 3) {
        // Gerson reading stories to curious human children in a park
        ctx.fillStyle = '#7ec8ff'; ctx.fillRect(0, 0, 320, 86);
        ctx.fillStyle = '#3f8a48'; ctx.fillRect(0, 86, 320, 62);
        drawRoomObject(ctx, { id: 'c_ge', x: 148, y: 84, w: 20, h: 24, solid: false, sprite: 'gerson_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 1, 98, 96, t, false, true);
        drawHumanNpc(ctx, 3, 206, 94, t, false, false);
      } else if (idx === 4) {
        // Monster Kid playing soccer with human kids!
        ctx.fillStyle = '#7ec8ff'; ctx.fillRect(0, 0, 320, 82);
        ctx.fillStyle = '#4ea64e'; ctx.fillRect(0, 82, 320, 66);
        const ballX = Math.round(140 + Math.sin(t * 4) * 42);
        drawRoomObject(ctx, { id: 'c_mk', x: 108, y: 92 + bob, w: 18, h: 20, solid: false, sprite: 'kid_monster_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 2, 202, 92, t, true, false);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ballX, 114, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (idx === 5) {
        // RG 01 & RG 02 guiding a crosswalk with humans
        ctx.fillStyle = '#78b8e8'; ctx.fillRect(0, 0, 320, 82);
        ctx.fillStyle = '#3c4048'; ctx.fillRect(0, 82, 320, 66);
        for (let sx = 100; sx < 220; sx += 24) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx, 86, 12, 54);
        }
        drawRoomObject(ctx, { id: 'c_rg1', x: 64, y: 84, w: 18, h: 22, solid: false, sprite: 'rg_guard_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_rg2', x: 234, y: 84, w: 18, h: 22, solid: false, sprite: 'rg_guard_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 4, Math.round(112 + Math.sin(t * 2) * 32), 96, t, true, false);
      } else if (idx === 6) {
        // Mettaton EX world tour concert + waving human crowd
        ctx.fillStyle = '#1b0d2c'; ctx.fillRect(0, 0, 320, 146);
        const beam = Math.sin(t * 3) * 28;
        ctx.fillStyle = 'rgba(255, 102, 178, 0.28)';
        ctx.beginPath(); ctx.moveTo(80, 0); ctx.lineTo(130 + beam, 140); ctx.lineTo(190 + beam, 140); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#33204d'; ctx.fillRect(28, 106, 264, 34);
        drawBattleSprite(ctx, 'mettaton_boss', 160, 70, t, 0, true, 'normal');
        drawHumanNpc(ctx, 1, 56, 114 + bob, t, false, true);
        drawHumanNpc(ctx, 3, 248, 114 - bob, t, false, true);
      } else if (idx === 7) {
        // Grillby & Muffet street cafes with human customers
        ctx.fillStyle = '#6fb2e8'; ctx.fillRect(0, 0, 320, 72);
        ctx.fillStyle = '#c8c4d4'; ctx.fillRect(0, 72, 320, 36);
        ctx.fillStyle = '#474354'; ctx.fillRect(0, 108, 320, 40);
        ctx.fillStyle = '#6e3022'; ctx.fillRect(28, 56, 78, 52);
        ctx.fillStyle = '#ff9632'; ctx.fillRect(26, 48, 82, 10);
        ctx.fillStyle = '#fff1b8'; ctx.font = 'bold 7px monospace'; ctx.fillText("GRILLBY'S", 42, 56);
        ctx.fillStyle = '#57285e'; ctx.fillRect(214, 56, 78, 52);
        ctx.fillStyle = '#ff52b8'; ctx.fillRect(212, 48, 82, 10);
        ctx.fillStyle = '#ffffff'; ctx.fillText('MUFFET TEA', 228, 56);
        drawRoomObject(ctx, { id: 'c_gr', x: 60, y: 78 + bob, w: 18, h: 24, solid: false, sprite: 'grillby_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_mf', x: 244, y: 78 - bob, w: 18, h: 24, solid: false, sprite: 'muffet_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 0, 138, 92, t, true, false);
        drawHumanNpc(ctx, 4, 174, 92, t, false, true);
      } else if (idx === 8) {
        // Napstablook & Shyren festival + dancing humans
        ctx.fillStyle = '#1a1238'; ctx.fillRect(0, 0, 320, 88);
        ctx.fillStyle = '#2d4a3a'; ctx.fillRect(0, 88, 320, 60);
        ctx.fillStyle = '#4c3880'; ctx.fillRect(40, 48, 240, 50);
        drawBattleSprite(ctx, 'napstablook', 112, 52, t, 0, true, 'normal');
        drawBattleSprite(ctx, 'shyren', 206, 52, t, 0, true, 'normal');
        ctx.fillStyle = '#5ee6ff'; ctx.font = 'bold 10px monospace'; ctx.fillText('♪', 82, 42 + bob); ctx.fillText('♫', 236, 40 - bob);
        drawHumanNpc(ctx, 5, 118, 104 - Math.abs(bob), t, true, true);
        drawHumanNpc(ctx, 2, 188, 104 - Math.abs(bob), t, true, true);
      } else if (idx === 9) {
        // Dog Family Park with stretching Lesser Dog & human petters
        ctx.fillStyle = '#87d2ff'; ctx.fillRect(0, 0, 320, 74);
        ctx.fillStyle = '#4e9f50'; ctx.fillRect(0, 74, 320, 74);
        const neck = 16 + Math.round(Math.abs(Math.sin(t * 2)) * 28);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(156, 84 - neck, 10, neck);
        drawRoomObject(ctx, { id: 'c_d1', x: 64, y: 94, w: 22, h: 22, solid: false, sprite: 'dogs_couple_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_ld', x: 152, y: 80 - neck, w: 18, h: 18, solid: false, sprite: 'lesser_dog_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_gd', x: 222, y: 88 + bob, w: 24, h: 24, solid: false, sprite: 'greater_dog_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 1, 128, 96, t, false, true);
        drawHumanNpc(ctx, 3, 256, 94, t, false, true);
      } else if (idx === 10) {
        // Weekend market: Temmie, Nice Cream Guy & Burgerpants
        ctx.fillStyle = '#7ec8ff'; ctx.fillRect(0, 0, 320, 74);
        ctx.fillStyle = '#d8cbb8'; ctx.fillRect(0, 74, 320, 74);
        ctx.fillStyle = '#ff99cc'; ctx.fillRect(36, 62, 68, 42);
        ctx.fillStyle = '#66d9ff'; ctx.fillRect(126, 62, 68, 42);
        ctx.fillStyle = '#ffb84d'; ctx.fillRect(216, 62, 68, 42);
        drawRoomObject(ctx, { id: 'c_tm', x: 60, y: 78 + bob, w: 18, h: 18, solid: false, sprite: 'temmie_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_nc', x: 150, y: 74, w: 18, h: 22, solid: false, sprite: 'nicecream_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_bp', x: 240, y: 76, w: 18, h: 20, solid: false, sprite: 'burgerpants_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 0, 108, 104, t, true, false);
        drawHumanNpc(ctx, 4, 204, 102, t, false, true);
      } else if (idx === 11) {
        // Mall boutique: Bratty, Catty & Mad Dummy
        ctx.fillStyle = '#f2c8e8'; ctx.fillRect(0, 0, 320, 82);
        ctx.fillStyle = '#8b688a'; ctx.fillRect(0, 82, 320, 66);
        ctx.fillStyle = '#ff52b8'; ctx.fillRect(92, 42, 136, 12);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 7px monospace'; ctx.fillText('BRATTY & CATTY SHOP', 118, 51);
        drawRoomObject(ctx, { id: 'c_br', x: 112, y: 74 + bob, w: 18, h: 22, solid: false, sprite: 'bratty_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_ct', x: 148, y: 74 - bob, w: 18, h: 22, solid: false, sprite: 'catty_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'c_md', x: 208, y: 74, w: 18, h: 22, solid: false, sprite: 'mad_dummy_npc', onInteractId: '' }, t);
        drawHumanNpc(ctx, 5, 68, 96, t, false, true);
      } else if (idx === 12) {
        // Comedy club: Snowdrake & Ice Cap with human crowd
        ctx.fillStyle = '#1e1028'; ctx.fillRect(0, 0, 320, 146);
        ctx.fillStyle = '#4a263f'; ctx.fillRect(28, 86, 264, 24);
        ctx.fillStyle = 'rgba(255,236,128,0.22)'; ctx.beginPath(); ctx.moveTo(160, 0); ctx.lineTo(100, 100); ctx.lineTo(220, 100); ctx.closePath(); ctx.fill();
        drawBattleSprite(ctx, 'snowdrake', 120, 56, t, 0, true, 'normal');
        drawBattleSprite(ctx, 'icecap', 200, 56, t, 0, true, 'normal');
        drawHumanNpc(ctx, 2, 92, 112 + bob, t, false, true);
        drawHumanNpc(ctx, 0, 214, 112 - bob, t, false, true);
      } else {
        // Final hilltop group photo under the giant sunset!
        drawSurfaceBackdrop(ctx, 320, 146, 160, 54, 24, t, true);
        ctx.fillStyle = '#2c5930'; ctx.fillRect(0, 98, 320, 48);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.strokeRect(24, 16, 272, 118);
        drawRoomObject(ctx, { id: 'p_al', x: 64, y: 92, w: 18, h: 20, solid: false, sprite: 'alphys_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'p_as', x: 96, y: 84, w: 22, h: 28, solid: false, sprite: 'asgore_npc', onInteractId: '' }, t);
        drawToriel(ctx, 126, 84, 'down', 0);
        drawFrisk(ctx, 154, 96, 'down', 0);
        drawRoomObject(ctx, { id: 'p_bl', x: 182, y: 94, w: 16, h: 20, solid: false, sprite: 'blue_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'p_za', x: 208, y: 90, w: 16, h: 22, solid: false, sprite: 'zack_npc', onInteractId: '' }, t);
        drawRoomObject(ctx, { id: 'p_un', x: 236, y: 88, w: 18, h: 24, solid: false, sprite: 'undyne_npc', onInteractId: '' }, t);
      }

      // Speech bubble
      ctx.font = 'bold 7px monospace';
      const bw = Math.max(58, card.bubble.length * 4.7 + 12);
      const bdx = Math.max(8, Math.min(312 - bw, card.bubbleX));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bdx, card.bubbleY, bw, 15);
      ctx.strokeStyle = '#0d0812';
      ctx.lineWidth = 1;
      ctx.strokeRect(bdx, card.bubbleY, bw, 15);
      ctx.fillStyle = '#0d0812';
      ctx.fillText(card.bubble, bdx + 6, card.bubbleY + 10);

      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 146, 292, 82);
      ctx.strokeStyle = '#ffe44d';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 146, 292, 82);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(card.title, 24, 162);
      this.drawWrappedText(ctx, card.body, 24, 178, 272, 12, '#ffffff', 8.5);
      ctx.fillStyle = '#8b7ea8';
      ctx.font = '8px monospace';
      ctx.fillText(`CENA ${idx + 1}/${cards.length}  [Z / Clique] Próximo ▼`, 152, 218);
      return;
    }

    if (c.kind === 'neutral_epilogue') {
      const res =
        this.memory.getLockedNeutralEnding(this.flags) ??
        resolveNeutralEnding(this.flags, {
          enemyEncounters: this.memory.data.enemyEncounters,
          friskUndyneTrust: this.memory.data.friskUndyneTrust,
          genocideTracking: this.memory.data.genocideTracking,
          relationships: this.memory.data.relationships,
          blueTorielMet: Boolean(this.flags.blueTorielMet || this.memory.data.relationships.blue_toriel?.met === true),
          asgorePlayerChoice: this.flags.asgorePlayerChoice ?? 'none',
          previousNeutralClears: getNeutralClearCount(),
        });
      const script: NeutralEpilogueLine[] = res
        ? getNeutralEpilogueScript(res, this.flags, {
            blueTorielMetInTimeline: Boolean(
              this.flags.blueTorielMet || this.memory.data.relationships.blue_toriel?.met === true
            ),
            blueUndyneDatedInTimeline: Boolean(
              this.flags.blueUndyneDateDone || this.memory.data.relationships.blue_undyne?.romanceActive
            ),
          })
        : [
            {
              speaker: 'Blue',
              portrait: 'blue_serious',
              text: `* "Você ${this.flags.floweyEndChoice === 'killed' ? 'acabou com Flowey' : 'poupou aquela flor maluca'}. ${creditsCard(this.flags, 'neutral')}"`,
              accent: '#38b6ff',
              isFloweyAfterCall: false,
            },
          ];
      const idx = Math.min(c.step, script.length - 1);
      const line = script[idx];
      const aliveSet = new Set(res?.alive ?? ['Blue', 'Alphys']);
      const borderColor = line.accent ?? '#38b6ff';

      ctx.fillStyle = '#0c0914';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // Dedicated animated pixel-art scene staged dynamically by sceneBeat and beatTime
      drawNeutralEndingScene(
        ctx,
        res?.id ?? 'neutral_mixed_default',
        res?.variation,
        this.totalTime,
        aliveSet,
        Boolean(line.isFloweyAfterCall),
        line.sceneBeat,
        c.timer
      );

      // Header bar: call status or post-call Flowey
      ctx.fillStyle = 'rgba(8,6,12,0.72)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, 20);
      if (Math.floor(this.totalTime * 2.5) % 2 === 0 && !line.isFloweyAfterCall) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(8, 7, 5, 5);
      }
      ctx.fillStyle = borderColor;
      ctx.font = 'bold 7px monospace';
      ctx.fillText(
        line.isFloweyAfterCall
          ? 'SINAL ENCERRADO — ALGUÉM FICOU NA ESCURIDÃO'
          : `CHAMADA — ${res ? res.title.toUpperCase() : 'ROTA NEUTRA'}`,
        17,
        12
      );

      // Dialogue box
      ctx.fillStyle = '#08060c';
      ctx.fillRect(10, 128, 300, 102);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 128, 300, 102);

      // Speaker portrait inside box (uses small white dog sprite for dog ruler)
      if (line.portrait === 'small_white_dog') {
        ctx.fillStyle = '#181424';
        ctx.fillRect(18, 138, 46, 46);
        drawSmallWhiteDog(ctx, 41, 165, this.totalTime, false);
      } else {
        drawPortrait(ctx, line.portrait, 16, 138, 48);
      }

      ctx.fillStyle = borderColor;
      ctx.font = 'bold 7.5px monospace';
      ctx.fillText(line.speaker.toUpperCase(), 70, 142);

      this.drawWrappedText(ctx, line.text, 70, 155, 230, 11.5, '#ffffff', 8);

      ctx.fillStyle = '#ffe44d';
      ctx.font = '7px monospace';
      const prompt = idx + 1 >= script.length ? '[Z / Clique] Encerrar Final Neutro ▼' : `[Z / Clique] Próximo (${idx + 1}/${script.length}) ▼`;
      ctx.fillText(prompt, 148, 222);
      return;
    }

    if (c.kind === 'genocide_chara') {
      const shake = c.step === 3 && c.timer < 0.7 ? Math.round(Math.sin(this.totalTime * 65) * 6 * (1 - c.timer / 0.7)) : 0;
      ctx.save();
      ctx.translate(shake, c.step === 3 && c.timer < 0.5 ? -shake / 2 : 0);
      ctx.fillStyle = c.step === 3 && c.timer < 0.14 ? '#ff2233' : '#040206';
      ctx.fillRect(-8, -8, LOGICAL_WIDTH + 16, LOGICAL_HEIGHT + 16);
      ctx.fillStyle = '#d92638';
      ctx.font = '7px monospace';
      ctx.fillText(creditsCard(this.flags, 'genocide'), 14, 14);
      drawPortrait(ctx, 'chara_cold', 132, 30, 56);
      ctx.fillStyle = '#08040a';
      ctx.fillRect(14, 134, 292, 94);
      ctx.strokeStyle = '#ff2233';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 134, 292, 94);
      if (c.step === 2) {
        this.drawWrappedText(ctx, '* Vamos APAGAR este mundo sem propósito agora?', 24, 152, 272, 12, '#ffffff', 9);
        const opts = ['APAGAR', 'RECUSAR'];
        opts.forEach((opt, i) => {
          const ox = 60 + i * 130;
          if (c.choiceIdx === i) drawSoul(ctx, ox - 12, 194, '#ff2233');
          ctx.fillStyle = c.choiceIdx === i ? '#ff4d5e' : '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(opt, ox, 198);
        });
      } else {
        const lines = [
          '* "Saudações. Eu sou Chara."',
          '* "Você foi até o fim desta rota de pó e aço. Não há mais nada vivo aqui."',
          '',
          this.flags.charaEraseChoice === 'erase'
            ? '* "Correto. Este mundo pertence ao vazio agora." [GOLPE FINAL]'
            : '* "...Desde quando você achava que estava no controle?" [GOLPE FINAL]',
        ];
        this.drawWrappedText(ctx, lines[Math.min(c.step, 3)], 24, 154, 272, 13, '#ff4d5e', 9);
        ctx.fillStyle = '#ffe44d';
        ctx.font = '8px monospace';
        ctx.fillText('[Z / Clique] Continuar ▼', 174, 218);
      }
      if (c.step === 3) {
        if (c.timer < 0.18) {
          ctx.fillStyle = '#ff2233';
          ctx.fillRect(148, 52, 5, 5);
          ctx.fillRect(166, 52, 5, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(149, 53, 2, 2);
          ctx.fillRect(167, 53, 2, 2);
        }
        const p = Math.min(1, c.timer / 0.28);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10 * (1 - Math.min(0.65, c.timer * 0.6));
        ctx.beginPath();
        ctx.moveTo(20, 12);
        ctx.lineTo(20 + p * 286, 12 + p * 218);
        ctx.stroke();
        ctx.strokeStyle = '#ff2233';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(14, 18);
        ctx.lineTo(14 + p * 290, 18 + p * 214);
        ctx.stroke();
        if (c.timer > 0.22) {
          ctx.strokeStyle = '#ff4d5e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(160, 120);
          ctx.lineTo(132, 72);
          ctx.moveTo(160, 120);
          ctx.lineTo(212, 100);
          ctx.moveTo(160, 120);
          ctx.lineTo(140, 186);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    } finally {
      ctx.restore();
    }
  }

  private resetCanvasBaseline(ctx: CanvasRenderingContext2D): void {
    ctx.setTransform?.(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 1;
    ctx.setLineDash?.([]);
  }

  // Rendering on 320x240 logical pixel canvas
  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    this.resetCanvasBaseline(ctx);
    try {
      ctx.fillStyle = COLORS.bgVoid;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      if (this.mode === 'intro') {
        this.renderIntro(ctx);
      } else if (this.mode === 'cutscene') {
        this.renderCutscene(ctx);
      } else if (this.mode === 'battle' && this.battle) {
        this.renderBattle(ctx, this.battle);
      } else if (this.mode !== 'title') {
        this.renderOverworld(ctx);
        if (this.torielFireballTimer > 0) {
          const progress = 1 - this.torielFireballTimer / 1.05;
          const fx = Math.round(320 - progress * 240);
          const fy = Math.round(92 + Math.sin(progress * Math.PI) * -10);
          ctx.save();
          if (progress > 0.55 && progress < 0.72) {
            ctx.fillStyle = `rgba(255, 196, 80, ${0.42 * (1 - (progress - 0.55) / 0.17)})`;
            ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          }
          // Glowing fireball trail knocking Flowey off-screen
          ctx.fillStyle = 'rgba(255, 120, 28, 0.55)';
          ctx.beginPath();
          ctx.arc(fx + 14, fy, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff9632';
          ctx.beginPath();
          ctx.arc(fx, fy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff5b8';
          ctx.beginPath();
          ctx.arc(fx - 2, fy - 1, 5, 0, Math.PI * 2);
          ctx.fill();
          if (progress > 0.55) {
            const flx = Math.round(140 - (progress - 0.55) * 320);
            drawFlowey(ctx, flx, fy - 12, this.totalTime * 6, 'hesitant');
            const torX = Math.round(318 - Math.min(1, (progress - 0.45) / 0.5) * 116);
            drawToriel(ctx, torX, fy - 14, 'left', this.totalTime * 5);
          }
          ctx.restore();
        }
        if (this.mode === 'dialogue') {
          this.renderDialogueBox(ctx);
        } else if (this.mode === 'menu') {
          this.renderOverworldMenu(ctx);
        }
      }

      this.resetCanvasBaseline(ctx);
      if (this.surpriseOverlayTimer > 0 && this.surpriseOverlayKind !== 'none') {
        ctx.save();
        const k = this.surpriseOverlayKind;
        if (k === 'blue') {
          const p = 1 - this.surpriseOverlayTimer / 1.05;
          const eased = 1 - Math.pow(1 - Math.min(1, p * 1.15), 3);
          const sx = Math.round(316 - eased * 136);
          const walkPhase = p < 0.78 ? this.totalTime * 10 : 0;
          ctx.fillStyle = 'rgba(0,0,0,0.52)';
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          ctx.fillStyle = '#1b2238';
          ctx.fillRect(0, 104, LOGICAL_WIDTH, 18);
          drawFrisk(ctx, 114, 92, 'right', 0);
          drawRoomObject(ctx, { id: 'ov_bl', x: sx, y: 88 + Math.round(Math.abs(Math.sin(walkPhase)) * -2), w: 18, h: 24, solid: false, sprite: 'blue_npc', onInteractId: '' }, this.totalTime);
          ctx.fillStyle = '#38b6ff';
          ctx.fillRect(sx + 5, 93, 3, 2);
          if (p > 0.65) {
            ctx.fillStyle = '#ffe44d';
            ctx.font = 'bold 12px monospace';
            ctx.fillText('!', sx + 6, 80);
          }
        } else if (k === 'undyne') {
          const p = 1 - this.surpriseOverlayTimer / 1.15;
          const shake = p > 0.25 && p < 0.65 ? Math.round(Math.sin(this.totalTime * 70) * 4 * (1 - p)) : 0;
          ctx.save();
          ctx.translate(shake, Math.round(shake * 0.5));
          const spearX = Math.round(-120 + Math.min(1, p * 2.1) * 460);
          ctx.fillStyle = p > 0.3 && p < 0.42 ? 'rgba(94,230,255,0.45)' : 'rgba(2,10,24,0.68)';
          ctx.fillRect(-8, -8, LOGICAL_WIDTH + 16, LOGICAL_HEIGHT + 16);
          // Glowing cyan horizontal spear tearing across the screen
          ctx.fillStyle = 'rgba(94,230,255,0.28)';
          ctx.fillRect(spearX - 54, 102, 128, 16);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(spearX - 40, 108, 106, 4);
          ctx.fillStyle = '#5ee6ff';
          ctx.beginPath();
          ctx.moveTo(spearX + 64, 101);
          ctx.lineTo(spearX + 94, 110);
          ctx.lineTo(spearX + 64, 119);
          ctx.closePath();
          ctx.fill();
          if (p > 0.32) {
            for (let s = 0; s < 10; s++) {
              const ang = (s / 10) * Math.PI * 2;
              const dist = (p - 0.32) * 85;
              ctx.fillStyle = s % 2 === 0 ? '#5ee6ff' : '#ffe44d';
              ctx.fillRect(Math.round(160 + Math.cos(ang) * dist), Math.round(110 + Math.sin(ang) * dist * 0.6), 4, 4);
            }
          }
          ctx.restore();
        } else if (k === 'asgore_mercy') {
          const p = 1 - this.surpriseOverlayTimer / 1.3;
          // Clean animated red-gold trident slash breaking the MERCY button rectangle into shards
          const mercyX = 236;
          const mercyY = 205;
          const mercyW = 72;
          const mercyH = 24;
          if (p < 0.35) {
            // Sweeping glowing trident arc descending onto MERCY
            const sweep = p / 0.35;
            ctx.strokeStyle = 'rgba(255,106,34,0.45)';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(265, 195, 58, -Math.PI * 0.9, -Math.PI * 0.9 + sweep * Math.PI * 0.95);
            ctx.stroke();
            ctx.strokeStyle = '#ff2233';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(265, 195, 58, -Math.PI * 0.9, -Math.PI * 0.9 + sweep * Math.PI * 0.95);
            ctx.stroke();
            ctx.fillStyle = '#0d0812';
            ctx.fillRect(mercyX, mercyY, mercyW, mercyH);
            ctx.strokeStyle = '#ff9632';
            ctx.lineWidth = 2;
            ctx.strokeRect(mercyX, mercyY, mercyW, mercyH);
          } else {
            // Shattering MERCY button halves + tumbling pixel shards + flash
            const sp = (p - 0.35) / 0.65;
            if (sp < 0.22) {
              ctx.fillStyle = `rgba(255,220,160,${0.55 * (1 - sp / 0.22)})`;
              ctx.fillRect(mercyX - 10, mercyY - 12, mercyW + 20, mercyH + 24);
            }
            ctx.save();
            ctx.translate(mercyX + 14 - sp * 18, mercyY + 12 + sp * 16);
            ctx.rotate(-sp * 0.5);
            ctx.fillStyle = '#240f08';
            ctx.fillRect(-16, -10, 32, 20);
            ctx.strokeStyle = '#ff9632';
            ctx.lineWidth = 2;
            ctx.strokeRect(-16, -10, 32, 20);
            ctx.restore();
            ctx.save();
            ctx.translate(mercyX + 54 + sp * 20, mercyY + 12 + sp * 18);
            ctx.rotate(sp * 0.55);
            ctx.fillStyle = '#240f08';
            ctx.fillRect(-16, -10, 32, 20);
            ctx.strokeStyle = '#ff9632';
            ctx.lineWidth = 2;
            ctx.strokeRect(-16, -10, 32, 20);
            ctx.restore();
            for (let s = 0; s < 10; s++) {
              const ang = (s / 10) * Math.PI * 2;
              const dist = sp * (24 + (s % 3) * 14);
              const sx = mercyX + mercyW / 2 + Math.cos(ang) * dist;
              const sy = mercyY + mercyH / 2 + Math.sin(ang) * dist * 0.7 + sp * sp * 18;
              ctx.fillStyle = s % 2 === 0 ? '#ff6a22' : '#ffe44d';
              ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
            }
          }
        } else if (k === 'toriel_interrupt') {
          const p = 1 - this.surpriseOverlayTimer / 1.2;
          // Full-frame golden theatrical stage prevents duplicate/black overworld Asgore sprite
          ctx.fillStyle = '#18100d';
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          ctx.fillStyle = '#2a1a12';
          ctx.fillRect(0, 124, LOGICAL_WIDTH, 116);
          ctx.fillStyle = 'rgba(255,190,65,0.22)';
          ctx.fillRect(0, 0, LOGICAL_WIDTH, 124);
          // Single Asgore sprite pushed back by Toriel's fireball
          const asgX = Math.round(212 + (p > 0.35 ? Math.min(1, (p - 0.35) / 0.4) * 38 : 0));
          drawRoomObject(ctx, { id: 'ti_asg', x: asgX, y: 88, w: 24, h: 32, solid: false, sprite: 'asgore_npc', facing: 'left', walkPhase: p > 0.35 && p < 0.75 ? this.totalTime * 6 : 0, onInteractId: '' }, this.totalTime);
          drawFrisk(ctx, 134, 98, 'right', 0);
          if (p < 0.45) {
            const fx = Math.round(28 + (p / 0.45) * (asgX - 28));
            ctx.fillStyle = 'rgba(255,120,28,0.5)';
            ctx.beginPath(); ctx.arc(fx - 10, 104, 13, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ff9632';
            ctx.beginPath(); ctx.arc(fx, 104, 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff5b8';
            ctx.beginPath(); ctx.arc(fx + 2, 103, 5, 0, Math.PI * 2); ctx.fill();
          } else {
            if (p < 0.56) {
              ctx.fillStyle = `rgba(255,220,120,${0.6 * (1 - (p - 0.45) / 0.11)})`;
              ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
            }
            const tx = Math.round(48 + Math.min(1, (p - 0.45) / 0.35) * 116);
            drawToriel(ctx, tx, 90, 'right', this.totalTime * 6);
            drawRoomObject(ctx, { id: 'ti_al', x: 38, y: 98, w: 18, h: 20, solid: false, sprite: 'alphys_npc', onInteractId: '' }, this.totalTime);
            drawRoomObject(ctx, { id: 'ti_un', x: 64, y: 92, w: 18, h: 24, solid: false, sprite: 'undyne_npc', onInteractId: '' }, this.totalTime);
            drawRoomObject(ctx, { id: 'ti_bl', x: 88, y: 96, w: 16, h: 20, solid: false, sprite: 'blue_npc', onInteractId: '' }, this.totalTime);
            drawRoomObject(ctx, { id: 'ti_zk', x: 108, y: 94, w: 16, h: 22, solid: false, sprite: 'zack_npc', onInteractId: '' }, this.totalTime);
          }
        } else if (k === 'barrier_shatter') {
          const p = 1 - this.surpriseOverlayTimer / 1.5;
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.9, Math.sin(p * Math.PI) * 0.85)})`;
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2;
            const dist = p * (90 + (i % 4) * 28);
            const sx = 160 + Math.cos(ang) * dist;
            const sy = 120 + Math.sin(ang) * dist * 0.7;
            ctx.fillStyle = i % 2 === 0 ? '#5ee6ff' : '#ffe44d';
            ctx.fillRect(Math.round(sx - 4), Math.round(sy - 4), 8, 8);
          }
        } else if (k === 'brothers_bridge') {
          const p = 1 - this.surpriseOverlayTimer / 1.25;
          const eased = 1 - Math.pow(1 - Math.min(1, p * 1.15), 3);
          const bx = Math.round(28 + eased * 72);
          const zx = Math.round(274 - eased * 72);
          const bobB = p < 0.8 ? Math.round(Math.abs(Math.sin(this.totalTime * 9)) * -2) : 0;
          const bobZ = p < 0.8 ? Math.round(Math.abs(Math.sin(this.totalTime * 11)) * -3) : 0;
          ctx.fillStyle = 'rgba(10,16,32,0.55)';
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          ctx.fillStyle = '#4f3a2e';
          ctx.fillRect(0, 108, LOGICAL_WIDTH, 18);
          ctx.fillStyle = '#735645';
          ctx.fillRect(0, 110, LOGICAL_WIDTH, 2);
          drawFrisk(ctx, 152, 92, 'right', 0);
          drawRoomObject(ctx, { id: 'bb_b', x: bx, y: 88 + bobB, w: 18, h: 24, solid: false, sprite: 'blue_npc', onInteractId: '' }, this.totalTime);
          drawRoomObject(ctx, { id: 'bb_z', x: zx, y: 84 + bobZ, w: 18, h: 26, solid: false, sprite: 'zack_npc', facing: 'left', walkPhase: p < 0.8 ? this.totalTime * 11 : 0, onInteractId: '' }, this.totalTime);
          if (p > 0.65) {
            ctx.fillStyle = '#ffe44d';
            ctx.font = 'bold 10px monospace';
            ctx.fillText('!', zx + 6, 76);
          }
        } else if (k === 'kitchen_burst') {
          const p = 1 - this.surpriseOverlayTimer / 1.2;
          ctx.fillStyle = `rgba(255,90,40,${0.4 * (1 - p)})`;
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          for (let s = 0; s < 10; s++) {
            const sx = 160 + Math.cos(s * 0.9) * p * 95;
            const sy = 120 + Math.sin(s * 0.9) * p * 65;
            ctx.fillStyle = s % 2 === 0 ? '#ffe44d' : '#ff6a22';
            ctx.fillRect(Math.round(sx), Math.round(sy), 6, 6);
          }
        } else if (k === 'kid_fall') {
          const p = 1 - this.surpriseOverlayTimer / 1.45;
          const shake = Math.round(Math.sin(this.totalTime * 55) * 3 * (1 - p * 0.5));
          ctx.save();
          ctx.translate(shake, 0);
          ctx.fillStyle = 'rgba(4,12,28,0.68)';
          ctx.fillRect(-8, -8, LOGICAL_WIDTH + 16, LOGICAL_HEIGHT + 16);
          // Cliff bridge edge
          ctx.fillStyle = '#31446b';
          ctx.fillRect(0, 96, 178, 20);
          ctx.fillStyle = '#1b2640';
          ctx.fillRect(0, 116, 168, 124);
          // Frisk leaning near the edge
          drawFrisk(ctx, 148, 82, 'right', 0);
          // Monster Kid slipping and dangling below bridge edge
          const ky = Math.round(84 + Math.min(1, p * 1.4) * 38 + Math.sin(this.totalTime * 16) * 2);
          drawRoomObject(ctx, { id: 'kf_kid', x: 170, y: ky, w: 16, h: 18, solid: false, sprite: 'kid_monster_npc', onInteractId: '' }, this.totalTime);
          ctx.fillStyle = '#ffe44d';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('SOCORRO!!', 194, ky + 6);
          ctx.restore();
        } else if (k === 'kid_save') {
          const p = 1 - this.surpriseOverlayTimer / 1.15;
          ctx.fillStyle = `rgba(94,230,255,${0.32 * (1 - p)})`;
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          ctx.fillStyle = '#ffe44d';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('♥ SALVO!', 134, Math.round(126 - p * 34));
        }
        ctx.restore();
      }

      if (this.alertFlashTimer > 0) {
        ctx.fillStyle = '#ff2233';
        ctx.fillRect(Math.round(this.playerX + 4), Math.round(this.playerY - 12), 8, 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('!', Math.round(this.playerX + 6), Math.round(this.playerY - 4));
      }

      if (this.fadeAlpha > 0) {
        ctx.fillStyle = `rgba(8, 6, 12, ${this.fadeAlpha})`;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }
    } finally {
      ctx.restore();
      this.resetCanvasBaseline(ctx);
    }
  }

  private renderIntro(ctx: CanvasRenderingContext2D): void {
    const slide = INTRO_SLIDES[this.introIndex];
    if (!slide) return;

    // Ornate sepia-gold storybook illustration panel (top half)
    ctx.fillStyle = '#120b1c';
    ctx.fillRect(54, 16, 212, 112);
    ctx.strokeStyle = '#c49b5c';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 18, 208, 108);
    ctx.strokeStyle = '#6e4e2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(59, 21, 202, 102);

    ctx.save();
    ctx.beginPath();
    ctx.rect(58, 20, 204, 104);
    ctx.clip();

    if (slide.theme === 'war') {
      // Rich sepia-amber sunset battlefield with layered peaks & dramatic glow
      const wg = ctx.createLinearGradient(0, 20, 0, 124);
      wg.addColorStop(0, '#2e1624');
      wg.addColorStop(0.55, '#8c4430');
      wg.addColorStop(1, '#d4863c');
      ctx.fillStyle = wg;
      ctx.fillRect(58, 20, 204, 104);
      // Distant ridge
      ctx.fillStyle = '#4f2228';
      ctx.beginPath();
      ctx.moveTo(58, 100); ctx.lineTo(106, 72); ctx.lineTo(154, 90); ctx.lineTo(208, 66); ctx.lineTo(262, 92);
      ctx.lineTo(262, 124); ctx.lineTo(58, 124); ctx.closePath(); ctx.fill();
      // Foreground plain
      ctx.fillStyle = '#241219';
      ctx.fillRect(58, 96, 204, 28);
      // Human champion (left) with flowing cape & lifted sword
      ctx.fillStyle = '#f2be6b';
      ctx.beginPath(); ctx.arc(108, 64, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(100, 71, 16, 20);
      ctx.fillRect(102, 91, 5, 11); ctx.fillRect(110, 91, 5, 11);
      ctx.fillStyle = '#9e3b2e';
      ctx.beginPath(); ctx.moveTo(100, 72); ctx.lineTo(82, 98); ctx.lineTo(100, 92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff0c4';
      ctx.fillRect(120, 44, 3, 30);
      ctx.fillRect(115, 72, 13, 3);
      // Monster king (right) with horned crown, royal cloak & trident
      ctx.fillStyle = '#e08b43';
      ctx.beginPath(); ctx.arc(204, 58, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(191, 44, 4, 10); ctx.fillRect(213, 44, 4, 10);
      ctx.fillStyle = '#1f101a';
      ctx.beginPath(); ctx.moveTo(188, 68); ctx.lineTo(222, 68); ctx.lineTo(232, 106); ctx.lineTo(178, 106); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5ca7a';
      ctx.fillRect(181, 48, 3, 54);
      ctx.fillRect(175, 44, 15, 4);
      ctx.fillRect(175, 38, 3, 7); ctx.fillRect(181, 36, 3, 9); ctx.fillRect(187, 38, 3, 7);
    } else if (slide.theme === 'fall') {
      // Mt. Ebott twilight cliffs, moonbeam & swirling clouds
      const fg = ctx.createLinearGradient(0, 20, 0, 124);
      fg.addColorStop(0, '#18102e');
      fg.addColorStop(0.65, '#3b2459');
      fg.addColorStop(1, '#5e346b');
      ctx.fillStyle = fg;
      ctx.fillRect(58, 20, 204, 104);
      ctx.fillStyle = '#f5e2a4';
      ctx.beginPath(); ctx.arc(222, 38, 11, 0, Math.PI * 2); ctx.fill();
      // Left & right steep chasm cliffs
      ctx.fillStyle = '#241436';
      ctx.beginPath(); ctx.moveTo(58, 68); ctx.lineTo(126, 86); ctx.lineTo(118, 124); ctx.lineTo(58, 124); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(262, 66); ctx.lineTo(194, 86); ctx.lineTo(202, 124); ctx.lineTo(262, 124); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#090612';
      ctx.fillRect(120, 84, 80, 40);
      drawFrisk(ctx, 152, 56 + Math.sin(this.totalTime * 2.8) * 4, 'down', 0);
    } else if (slide.theme === 'resets') {
      // Radiant golden SAVE star chamber & glowing crimson SOUL
      const rg = ctx.createRadialGradient(160, 72, 6, 160, 72, 88);
      rg.addColorStop(0, '#422c14');
      rg.addColorStop(0.55, '#1d122e');
      rg.addColorStop(1, '#0b0714');
      ctx.fillStyle = rg;
      ctx.fillRect(58, 20, 204, 104);
      for (let i = 0; i < 8; i++) {
        const ang = this.totalTime * 0.6 + (i / 8) * Math.PI * 2;
        ctx.fillStyle = 'rgba(255, 228, 102, 0.5)';
        ctx.fillRect(Math.round(160 + Math.cos(ang) * 46), Math.round(72 + Math.sin(ang) * 26), 2, 2);
      }
      ctx.strokeStyle = '#ffe44d';
      ctx.lineWidth = 2;
      ctx.strokeRect(114, 46, 92, 50);
      drawSoul(ctx, 160, 74, '#ff2233');
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RESET', 160, 60);
      ctx.textAlign = 'left';
    } else if (slide.theme === 'crack') {
      // Shattered reality fracture glowing over twilight purple static
      const cg = ctx.createRadialGradient(160, 72, 4, 160, 72, 92);
      cg.addColorStop(0, '#2e164a');
      cg.addColorStop(1, '#0b0614');
      ctx.fillStyle = cg;
      ctx.fillRect(58, 20, 204, 104);
      ctx.strokeStyle = '#b96eff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(160, 20); ctx.lineTo(144, 52); ctx.lineTo(172, 78); ctx.lineTo(150, 102); ctx.lineTo(164, 124);
      ctx.stroke();
      ctx.strokeStyle = '#f0d4ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(144, 52); ctx.lineTo(118, 66); ctx.moveTo(172, 78); ctx.lineTo(204, 62);
      ctx.moveTo(150, 102); ctx.lineTo(126, 112); ctx.moveTo(172, 78); ctx.lineTo(192, 104);
      ctx.stroke();
      drawSoul(ctx, 160 + (Math.sin(this.totalTime * 28) > 0.72 ? 1 : 0), 72, '#ff2233');
    } else {
      // Warm sunbeam falling onto a lush bed of golden flowers
      const sg = ctx.createLinearGradient(0, 20, 0, 124);
      sg.addColorStop(0, '#1c1824');
      sg.addColorStop(1, '#263824');
      ctx.fillStyle = sg;
      ctx.fillRect(58, 20, 204, 104);
      ctx.fillStyle = 'rgba(255, 232, 140, 0.16)';
      ctx.beginPath();
      ctx.moveTo(138, 20); ctx.lineTo(182, 20); ctx.lineTo(214, 118); ctx.lineTo(106, 118); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2d5c2b';
      ctx.beginPath(); ctx.ellipse(160, 96, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
      for (let fx = 112; fx < 208; fx += 10) {
        const fy = 89 + ((fx * 7) % 14);
        ctx.fillStyle = '#ffe04a';
        ctx.fillRect(fx, fy, 4, 4);
        ctx.fillStyle = '#fff9cc';
        ctx.fillRect(fx + 1, fy + 1, 2, 2);
      }
      drawFrisk(ctx, 152, 74, 'down', 0);
    }
    ctx.restore();

    // Caption text
    const visible = slide.caption.slice(0, Math.floor(this.introCharCount));
    this.drawWrappedText(ctx, visible, 36, 144, 248, 13, '#ffffff', 9);

    ctx.fillStyle = '#a49bb2';
    ctx.font = '8px monospace';
    ctx.fillText('[Z/Enter] Avançar   [X] Pular', 82, 224);
  }

  private renderOverworld(ctx: CanvasRenderingContext2D): void {
    const room = this.rooms[this.roomId];
    if (!room) return;

    const mapW = room.width * 16;
    const mapH = room.height * 16;
    let camX = Math.round(this.playerX + 8 - LOGICAL_WIDTH / 2);
    let camY = Math.round(this.playerY + 8 - LOGICAL_HEIGHT / 2);
    if (mapW <= LOGICAL_WIDTH) {
      camX = Math.round((mapW - LOGICAL_WIDTH) / 2);
    } else {
      camX = Math.max(0, Math.min(mapW - LOGICAL_WIDTH, camX));
    }
    if (mapH <= LOGICAL_HEIGHT) {
      camY = Math.round((mapH - LOGICAL_HEIGHT) / 2);
    } else {
      camY = Math.max(0, Math.min(mapH - LOGICAL_HEIGHT, camY));
    }

    ctx.save();
    ctx.translate(-camX, -camY);

    // Panoramic golden-hour sunset backdrop behind Surface Overlook cliff rim (huge visible sun!)
    if (this.roomId === 'surface_overlook') {
      drawSurfaceBackdrop(ctx, mapW, 96, 192, 42, 24, this.totalTime, true);
    }

    for (let ty = 0; ty < room.height; ty++) {
      for (let tx = 0; tx < room.width; tx++) {
        drawTile(ctx, room.tiles[ty][tx], tx, ty, this.totalTime);
      }
    }

    // Panoramic Old Capital vista overlooking the subterranean chasm in ruins_overlook
    if (this.roomId === 'ruins_overlook') {
      const sky = ctx.createLinearGradient(0, 0, 0, 74);
      sky.addColorStop(0, '#0f0a1d');
      sky.addColorStop(0.45, '#25173d');
      sky.addColorStop(0.8, '#41254e');
      sky.addColorStop(1, '#1d142c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, mapW, 74);
      // Soft shafts of distant cavern light from above
      for (const [rx, rw] of [[78, 36], [194, 48], [296, 30]]) {
        const ray = ctx.createLinearGradient(rx, 0, rx, 74);
        ray.addColorStop(0, 'rgba(205, 175, 255, 0.16)');
        ray.addColorStop(1, 'rgba(205, 175, 255, 0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(rx - 8, 0);
        ctx.lineTo(rx + rw - 8, 0);
        ctx.lineTo(rx + rw + 14, 74);
        ctx.lineTo(rx - 2, 74);
        ctx.closePath();
        ctx.fill();
      }
      // Distant subterranean cavern arches & silhouettes
      ctx.fillStyle = '#181028';
      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.lineTo(0, 42);
      ctx.lineTo(44, 30);
      ctx.lineTo(86, 46);
      ctx.lineTo(132, 24);
      ctx.lineTo(188, 38);
      ctx.lineTo(240, 20);
      ctx.lineTo(300, 40);
      ctx.lineTo(mapW, 30);
      ctx.lineTo(mapW, 74);
      ctx.closePath();
      ctx.fill();
      // Distant ancient capital spires, towers, and arched roofs
      const towers = [
        { x: 34, y: 38, w: 16, h: 36, dome: true },
        { x: 64, y: 46, w: 22, h: 28, dome: false },
        { x: 102, y: 32, w: 18, h: 42, dome: true },
        { x: 138, y: 26, w: 26, h: 48, dome: true },
        { x: 178, y: 40, w: 20, h: 34, dome: false },
        { x: 214, y: 22, w: 22, h: 52, dome: true },
        { x: 252, y: 36, w: 18, h: 38, dome: false },
        { x: 286, y: 42, w: 24, h: 32, dome: true },
        { x: 324, y: 34, w: 18, h: 40, dome: false },
      ];
      for (const t of towers) {
        ctx.fillStyle = '#221833';
        ctx.fillRect(t.x, t.y, t.w, t.h);
        if (t.dome) {
          ctx.fillStyle = '#332248';
          ctx.beginPath();
          ctx.arc(t.x + t.w / 2, t.y, t.w / 2, Math.PI, 0);
          ctx.fill();
        } else {
          ctx.fillStyle = '#2d1e42';
          ctx.beginPath();
          ctx.moveTo(t.x - 2, t.y);
          ctx.lineTo(t.x + t.w / 2, t.y - 10);
          ctx.lineTo(t.x + t.w + 2, t.y);
          ctx.closePath();
          ctx.fill();
        }
        // Flickering warm amber capital windows
        for (let wy = t.y + 6; wy < 68; wy += 8) {
          for (let wx = t.x + 3; wx < t.x + t.w - 4; wx += 6) {
            const twinkle = Math.sin(this.totalTime * 1.6 + wx * 0.37 + wy * 0.91);
            if (twinkle > -0.35) {
              ctx.fillStyle = twinkle > 0.45 ? '#ffd67a' : '#d6974b';
              ctx.fillRect(wx, wy, 2, 3);
            }
          }
        }
      }
      // Subtle chasm mist along bottom edge of vista
      const mistOffset = Math.sin(this.totalTime * 0.8) * 8;
      ctx.fillStyle = 'rgba(130, 100, 175, 0.16)';
      ctx.fillRect(0, 62, mapW, 12);
      ctx.fillStyle = 'rgba(205, 180, 235, 0.08)';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(Math.round(((i * 76 + mistOffset) % (mapW + 40)) - 20), 64 + (i % 2) * 3, 46, 4);
      }
      // Stone balcony balustrade edge along row 4 top
      ctx.fillStyle = '#53395d';
      ctx.fillRect(0, 68, mapW, 6);
      ctx.fillStyle = '#785784';
      for (let bx = 8; bx < mapW; bx += 16) {
        ctx.fillRect(bx, 64, 4, 8);
      }
    }

    drawWallShadowsAndDoors(ctx, room.tiles, room.width, room.height, room.doors);

    // Distinct architectural exteriors for the 6 houses of Vila FDS
    if (this.roomId === 'vila_fds') {
      const residentOpen = (id: RuinsResidentId) => getVilaResidentStatus(id, this.flags) === 'spared';
      const drawWindow = (wx: number, wy: number, w: number, h: number, lit: boolean, frame = '#3a221c') => {
        ctx.fillStyle = frame;
        ctx.fillRect(wx - 1, wy - 1, w + 2, h + 2);
        ctx.fillStyle = lit ? '#ffd978' : '#262030';
        ctx.fillRect(wx, wy, w, h);
        ctx.fillStyle = frame;
        ctx.fillRect(wx + Math.floor(w / 2), wy, 1, h);
        ctx.fillRect(wx, wy + Math.floor(h / 2), w, 1);
      };

      // 0) Casa de My Lady — NW (x:32, y:32, w:96, h:80): warm cream human home with terracotta roof, white picket fence & chimney
      ctx.fillStyle = '#f2dfd0';
      ctx.fillRect(32, 48, 96, 60);
      ctx.fillStyle = '#d9bfa8';
      ctx.fillRect(32, 102, 96, 6);
      // Terracotta pitched roof
      ctx.fillStyle = '#a83c34';
      ctx.fillRect(26, 26, 108, 24);
      ctx.fillStyle = '#c95645';
      for (let ry = 28; ry < 48; ry += 5) {
        ctx.fillRect(28, ry, 104, 2);
      }
      ctx.fillStyle = '#752724';
      ctx.fillRect(26, 48, 108, 3);
      // Chimney + rising puff
      ctx.fillStyle = '#8b4e42';
      ctx.fillRect(104, 14, 12, 14);
      const smokeY = (this.totalTime * 10) % 16;
      ctx.fillStyle = `rgba(250, 245, 240, ${(0.5 - smokeY / 34).toFixed(2)})`;
      ctx.fillRect(108 + Math.round(Math.sin(this.totalTime * 2) * 2), Math.round(10 - smokeY), 4, 4);
      // Glowing human-house windows + flower boxes
      drawWindow(42, 62, 18, 16, true, '#5e3429');
      drawWindow(98, 62, 18, 16, true, '#5e3429');
      ctx.fillStyle = '#6c422c';
      ctx.fillRect(40, 79, 22, 5);
      ctx.fillRect(96, 79, 22, 5);
      for (const fx of [43, 49, 55, 99, 105, 111]) {
        ctx.fillStyle = '#f5627b';
        ctx.fillRect(fx, 77, 3, 3);
        ctx.fillStyle = '#4c9e47';
        ctx.fillRect(fx, 80, 3, 2);
      }
      // Door + little brass knock + golden wreath
      ctx.fillStyle = '#6e3726';
      ctx.fillRect(72, 76, 16, 32);
      ctx.fillStyle = '#f5cc58';
      ctx.fillRect(83, 92, 2, 2);
      ctx.fillStyle = '#e8b948';
      ctx.fillRect(77, 81, 6, 5);
      // White picket fence accent along front yard sides
      ctx.fillStyle = '#faf2e8';
      for (const pxF of [32, 38, 44, 50, 106, 112, 118, 124]) {
        ctx.fillRect(pxF, 106, 3, 8);
      }
      ctx.fillRect(32, 109, 22, 2);
      ctx.fillRect(106, 109, 22, 2);

      // 1) Casa do Froggit — (x:160, y:48, w:80, h:64): mossy cottage with lily-green dome roof
      const froggitOpen = residentOpen('froggit');
      ctx.fillStyle = '#5c6b53';
      ctx.fillRect(160, 62, 80, 46);
      ctx.fillStyle = '#3f6e4b';
      ctx.beginPath();
      ctx.arc(200, 64, 42, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#5e9664';
      ctx.fillRect(166, 54, 18, 4);
      ctx.fillRect(204, 46, 22, 4);
      drawWindow(172, 76, 12, 12, froggitOpen, '#2c3d29');
      drawWindow(216, 76, 12, 12, froggitOpen, '#2c3d29');
      ctx.fillStyle = froggitOpen ? '#785031' : '#3a2b24';
      ctx.fillRect(192, 80, 16, 28);

      // 2) Casa da Whimsun — (x:336, y:48, w:80, h:64): pastel silk pavilion with draped arched roof
      const whimsunOpen = residentOpen('whimsun');
      ctx.fillStyle = '#dfd0eb';
      ctx.fillRect(336, 62, 80, 46);
      ctx.fillStyle = '#a47fc4';
      ctx.beginPath();
      ctx.moveTo(328, 64);
      ctx.lineTo(376, 28);
      ctx.lineTo(424, 64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2c1de';
      ctx.fillRect(334, 60, 84, 5);
      drawWindow(348, 76, 12, 12, whimsunOpen, '#6e4e85');
      drawWindow(392, 76, 12, 12, whimsunOpen, '#6e4e85');
      ctx.fillStyle = whimsunOpen ? '#c799db' : '#4a3a54';
      ctx.fillRect(368, 80, 16, 28);

      // 3) Casa do Loox — (x:448, y:32, w:80, h:80): tall indigo turret with giant round eye window
      const looxOpen = residentOpen('loox');
      ctx.fillStyle = '#474363';
      ctx.fillRect(448, 42, 80, 66);
      ctx.fillStyle = '#332f4d';
      ctx.fillRect(444, 30, 88, 16);
      for (let bx = 446; bx < 530; bx += 14) {
        ctx.fillRect(bx, 22, 8, 8);
      }
      // Giant eye-shaped turret window
      ctx.fillStyle = looxOpen ? '#ffe896' : '#231f33';
      ctx.beginPath();
      ctx.ellipse(488, 62, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d243b';
      ctx.beginPath();
      ctx.arc(488, 62, looxOpen ? 5 : 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = looxOpen ? '#6a4b5c' : '#2f293b';
      ctx.fillRect(480, 82, 16, 26);

      // 4) Casa da Moldsmal — (x:144, y:240, w:80, h:64): rounded teal grotto dome
      const moldOpen = residentOpen('moldsmal');
      ctx.fillStyle = '#376b70';
      ctx.fillRect(144, 254, 80, 44);
      ctx.fillStyle = '#4d9699';
      ctx.beginPath();
      ctx.arc(184, 258, 42, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = moldOpen ? '#9cf5e6' : '#2c4d4d';
      ctx.fillRect(160, 240, 4, 4);
      ctx.fillRect(200, 236, 4, 4);
      ctx.fillRect(182, 228, 3, 3);
      drawWindow(156, 266, 11, 10, moldOpen, '#1f4245');
      drawWindow(201, 266, 11, 10, moldOpen, '#1f4245');
      ctx.fillStyle = moldOpen ? '#245254' : '#1b2e30';
      ctx.fillRect(176, 274, 16, 24);

      // 5) Casa do Vegetoid — (x:352, y:240, w:80, h:64): botanical glass greenhouse cottage
      const vegOpen = residentOpen('vegetoid');
      ctx.fillStyle = '#3b6645';
      ctx.fillRect(352, 246, 80, 52);
      ctx.fillStyle = vegOpen ? '#a6e3b6' : '#2c4234';
      ctx.fillRect(358, 252, 68, 24);
      ctx.fillStyle = '#2d5236';
      for (let gx = 374; gx < 424; gx += 16) {
        ctx.fillRect(gx, 252, 2, 24);
      }
      ctx.fillRect(358, 264, 68, 2);
      // Creeping roof vines
      ctx.fillStyle = '#53a655';
      ctx.fillRect(348, 242, 88, 6);
      ctx.fillRect(354, 248, 4, 12);
      ctx.fillRect(422, 248, 4, 16);
      ctx.fillStyle = vegOpen ? '#7a5838' : '#302b24';
      ctx.fillRect(384, 274, 16, 24);
    }

    // Iron chains draped visibly across Toriel's courtyard doorway when locked or broken
    if (this.roomId === 'ruins_tree_courtyard' && !this.flags.myLadyChainUnlocked && !this.flags.myLadyNeutralChainForced) {
      const broken = canEnterTorielHouseDirectly(this.flags);
      ctx.save();
      ctx.fillStyle = broken ? '#585161' : '#857d94';
      if (broken) {
        // Broken chain links slumped to either side
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(146 + i * 3, 18 + i * 3, 4, 3);
          ctx.fillRect(202 - i * 3, 18 + i * 3, 4, 3);
        }
      } else {
        // Tight crossed iron chains across the north doorway
        for (let x = 146; x <= 202; x += 6) {
          ctx.fillStyle = '#332d3d';
          ctx.fillRect(x, 12, 5, 4);
          ctx.fillStyle = '#a098b3';
          ctx.fillRect(x + 1, 13, 3, 2);
        }
        ctx.fillStyle = '#d4b357';
        ctx.fillRect(171, 11, 10, 10);
        ctx.fillStyle = '#5e4618';
        ctx.fillRect(175, 14, 2, 4);
      }
      ctx.restore();
    }

    // Architectural warmth & cozy details in Snowdin Town (pitched snow roofs, chimneys + smoke, glowing windows, festive lights)
    if (this.roomId === 'snowdin_town') {
      const cabins = [
        { x: 64, y: 48, w: 96, h: 80, roof: '#993d4a' }, // Inn
        { x: 192, y: 48, w: 96, h: 80, roof: '#3d6e8f' }, // Shop
        { x: 352, y: 48, w: 96, h: 80, roof: '#a85a2c' }, // Grillby's
      ];
      // Librarby cabin cozy roof & warm windows (south-west block: cols 5..10, rows 15..18)
      ctx.fillStyle = '#336e61';
      ctx.fillRect(76, 232, 104, 12);
      ctx.fillStyle = '#f2f7ff';
      ctx.fillRect(74, 230, 108, 5);
      for (const wx of [90, 152]) {
        ctx.fillStyle = '#2d1a11';
        ctx.fillRect(wx - 1, 260, 16, 14);
        ctx.fillStyle = '#ffd97a';
        ctx.fillRect(wx, 261, 14, 12);
        ctx.fillStyle = '#4a2c1d';
        ctx.fillRect(wx + 6, 261, 2, 12);
      }
      for (const c of cabins) {
        // Pitched cabin gable + snow trim
        ctx.fillStyle = c.roof;
        ctx.fillRect(c.x - 4, c.y - 8, c.w + 8, 12);
        ctx.fillStyle = '#f2f7ff';
        ctx.fillRect(c.x - 6, c.y - 10, c.w + 12, 5);
        // Chimney + rising cozy smoke puff
        ctx.fillStyle = '#5c4b46';
        ctx.fillRect(c.x + c.w - 22, c.y - 18, 10, 12);
        const puffY = (this.totalTime * 12 + c.x) % 18;
        ctx.fillStyle = `rgba(240, 244, 255, ${(0.55 - puffY / 36).toFixed(2)})`;
        ctx.fillRect(c.x + c.w - 20 + Math.round(Math.sin(this.totalTime * 2 + c.x) * 2), Math.round(c.y - 22 - puffY), 5, 4);
        // Warm glowing cabin windows
        for (const wx of [c.x + 12, c.x + c.w - 28]) {
          ctx.fillStyle = '#2d1a11';
          ctx.fillRect(wx - 1, c.y + 34, 18, 16);
          ctx.fillStyle = Math.sin(this.totalTime * 2 + wx) > -0.7 ? '#ffd670' : '#ffbf52';
          ctx.fillRect(wx, c.y + 35, 16, 14);
          ctx.fillStyle = '#4a2c1d';
          ctx.fillRect(wx + 7, c.y + 35, 2, 14);
          ctx.fillRect(wx, c.y + 41, 16, 2);
        }
      }
      // Festive string lights linking the town plaza
      ctx.strokeStyle = 'rgba(40,30,45,0.55)';
      ctx.lineWidth = 1;
      for (const [x1, x2] of [[160, 192], [288, 352]]) {
        ctx.beginPath();
        ctx.moveTo(x1, 72);
        ctx.quadraticCurveTo((x1 + x2) / 2, 86, x2, 72);
        ctx.stroke();
        const bulbCols = ['#ffe44d', '#ff5268', '#52e0ff', '#62f295'];
        for (let bi = 1; bi <= 3; bi++) {
          const t = bi / 4;
          const bx = Math.round(x1 + (x2 - x1) * t);
          const by = Math.round(72 + Math.sin(t * Math.PI) * 7);
          ctx.fillStyle = bulbCols[(bi + Math.floor(this.totalTime * 2)) % bulbCols.length];
          ctx.fillRect(bx - 1, by, 3, 3);
        }
      }
    }

    // Hanging corner cobwebs framing Muffet's Parlor
    if (this.roomId === 'hotland_muffet_lair') {
      ctx.save();
      ctx.strokeStyle = 'rgba(235, 220, 250, 0.35)';
      ctx.lineWidth = 1;
      for (const [cxW, dir] of [[0, 1], [mapW, -1]]) {
        for (const r of [18, 30, 42]) {
          ctx.beginPath();
          ctx.arc(cxW, 12, r, dir > 0 ? 0 : Math.PI * 0.5, dir > 0 ? Math.PI * 0.5 : Math.PI);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    for (const obj of room.objects) {
      if (!isObjectVisible(obj, this.flags)) continue;
      // Avoid duplicating Blue & Zack standing behind their animated bridge slide-in overlay
      if (
        this.surpriseOverlayTimer > 0 &&
        this.surpriseOverlayKind === 'brothers_bridge' &&
        (obj.id === 'blue_bridge_npc' || obj.id === 'zack_bridge_npc')
      ) {
        continue;
      }
      // V4.1: Evacuação da Genocida é centralizada em isObjectVisible -> isNpcEvacuatedInGenocide (rules.ts).
      drawRoomObject(ctx, obj, this.totalTime);
    }

    // --- V3.4 Animated world layers inside camera space ---
    // Hidden waterfall curtain seam clue & parted opening in waterfall_entry
    if (this.roomId === 'waterfall_entry') {
      ctx.save();
      if (this.flags.wfSecretChamberFound) {
        // Dark cave recess revealed behind the parted water curtain
        ctx.fillStyle = '#071426';
        ctx.fillRect(50, 22, 32, 34);
        ctx.fillStyle = 'rgba(130, 235, 255, 0.52)';
        ctx.fillRect(46, 20, 5, 36);
        ctx.fillRect(81, 20, 5, 36);
        const ripple = Math.sin(this.totalTime * 6) * 2;
        ctx.fillStyle = 'rgba(200, 250, 255, 0.65)';
        ctx.fillRect(46 + ripple * 0.4, 52, 7, 3);
        ctx.fillRect(79 - ripple * 0.4, 52, 7, 3);
      } else {
        const pulse = 0.25 + Math.sin(this.totalTime * 4.2) * 0.16;
        ctx.fillStyle = `rgba(170, 250, 255, ${pulse})`;
        ctx.fillRect(54, 24 + ((this.totalTime * 18) % 24), 4, 8);
        ctx.fillRect(68, 20 + ((this.totalTime * 22 + 11) % 28), 3, 10);
        // Subtle water seam parting while player pushes up against it
        if (this.wfCascadePushTimer > 0.05) {
          const part = Math.min(10, this.wfCascadePushTimer * 28);
          ctx.fillStyle = 'rgba(10, 28, 48, 0.55)';
          ctx.fillRect(66 - part, 26, part * 2, 28);
        }
      }
      ctx.restore();
    }

    // Clear environmental path markers from Garbage Shore -> Blook Acres
    if (this.roomId === 'waterfall_garbage_shore') {
      ctx.save();
      const glow = 0.45 + Math.sin(this.totalTime * 3.4) * 0.2;
      ctx.fillStyle = `rgba(110, 230, 255, ${glow})`;
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(326 + i * 12, 174, 5, 3);
        ctx.fillRect(326 + i * 12, 198, 5, 3);
      }
      // Subtle east arrow marker on boardwalk
      ctx.fillStyle = `rgba(255, 242, 166, ${glow})`;
      ctx.beginPath();
      ctx.moveTo(356, 187);
      ctx.lineTo(348, 181);
      ctx.lineTo(348, 193);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Lantern-lined path markers inside Blook Acres (NE Undyne, NW Napsta, S Snail Farm)
    if (this.roomId === 'waterfall_blook_acres') {
      ctx.save();
      const g = 0.3 + Math.sin(this.totalTime * 3.0) * 0.14;
      ctx.fillStyle = `rgba(255, 224, 150, ${g})`;
      // To Napstablook (NW)
      ctx.fillRect(108, 22, 6, 4);
      // To Undyne's House (NE)
      ctx.fillRect(316, 22, 6, 4);
      // To Snail Farm (S)
      ctx.fillRect(204, 256, 6, 4);
      ctx.restore();
    }

    // Subtle warm indoor ambiance accents for the 5 distinct Undyne House rooms
    if (this.roomId.startsWith('waterfall_undyne_')) {
      ctx.save();
      const tint =
        this.roomId === 'waterfall_undyne_kitchen'
          ? 'rgba(255, 130, 70, 0.08)'
          : this.roomId === 'waterfall_undyne_dining'
          ? 'rgba(255, 210, 120, 0.06)'
          : this.roomId === 'waterfall_undyne_bedroom'
          ? 'rgba(130, 170, 255, 0.08)'
          : this.roomId === 'waterfall_undyne_training'
          ? 'rgba(90, 230, 255, 0.06)'
          : 'rgba(255, 175, 110, 0.05)';
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, room.width * 16, room.height * 16);
      ctx.restore();
    }

    // Playable River Crossing: animated currents, solid rocks/logs, 3 POI beacons, boat sprite
    if (this.roomId === 'waterfall_river_crossing') {
      ctx.save();
      // Animated current streaks
      for (let i = 0; i < 20; i++) {
        const sx = 36 + ((i * 23) % 390);
        const fast = sx >= 170 && sx <= 290;
        const sy = 40 + (((this.totalTime * (fast ? 34 : 14) + i * 29) % 180));
        ctx.fillStyle = fast ? 'rgba(180,245,255,0.48)' : 'rgba(120,210,240,0.28)';
        ctx.fillRect(sx, sy, fast ? 2 : 6, fast ? 9 : 2);
      }
      // Solid rocks & logs
      for (const obs of RIVER_OBSTACLES) {
        if (obs.kind === 'rock') {
          ctx.fillStyle = '#3b4a5e';
          ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
          ctx.fillStyle = '#68829e';
          ctx.fillRect(obs.x + 3, obs.y + 3, obs.w - 8, 6);
        } else {
          ctx.fillStyle = '#6b4226';
          ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
          ctx.fillStyle = '#9c6639';
          ctx.fillRect(obs.x + 2, obs.y + 2, obs.w - 4, 4);
        }
      }
      // POI beacons
      for (const poi of RIVER_POIS) {
        const found = Boolean(this.flags[poi.flag]);
        const glow = 0.45 + Math.sin(this.totalTime * 4 + poi.x) * 0.25;
        ctx.strokeStyle = found ? 'rgba(140,255,190,0.45)' : `rgba(120,240,255,${glow})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(poi.x, poi.y, 12 + Math.sin(this.totalTime * 3) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Pier docking guide
      ctx.fillStyle = 'rgba(255,228,100,0.18)';
      ctx.fillRect(RIVER_PIER_DOCK.x, RIVER_PIER_DOCK.y, RIVER_PIER_DOCK.w, 6);
      ctx.restore();
    }

    // Undyne 5-Segment Chase dynamic spear telegraphs & unstable platforms
    const chZones = CHASE_SPEAR_ZONES[this.roomId];
    if (chZones && !this.flags.wfChaseRavineDone) {
      const genoChase = routeTone(this.flags) === 'genocide';
      ctx.save();
      for (const z of chZones) {
        const ph = getSpearZonePhase(z, this.totalTime, genoChase);
        if (ph === 'warn') {
          ctx.fillStyle = 'rgba(255, 70, 70, 0.28)';
          ctx.fillRect(z.x, z.y, z.w, z.h);
          ctx.strokeStyle = '#ff6b6b';
          ctx.strokeRect(z.x + 1, z.y + 1, z.w - 2, z.h - 2);
        } else if (ph === 'strike') {
          ctx.fillStyle = 'rgba(90, 240, 255, 0.72)';
          ctx.fillRect(z.x + 4, z.y, z.w - 8, z.h);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(z.x + z.w / 2 - 2, z.y, 4, z.h);
        }
      }
      ctx.restore();
    }
    if (this.roomId === 'waterfall_chase_platforms' && !this.flags.wfChaseRavineDone) {
      const genoChase = routeTone(this.flags) === 'genocide';
      ctx.save();
      for (const plat of CHASE_UNSTABLE_PLATFORMS) {
        const st = getPlatformState(plat, this.totalTime, genoChase);
        if (st === 'gone') {
          ctx.fillStyle = '#143359';
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        } else if (st === 'shaking') {
          const jitter = Math.sin(this.totalTime * 45) * 1.5;
          ctx.fillStyle = 'rgba(255, 196, 70, 0.78)';
          ctx.fillRect(plat.x + jitter, plat.y, plat.w, plat.h);
        }
      }
      ctx.restore();
    }

    // Snail Farm ambient animated snails on mossy pens
    if (this.roomId === 'waterfall_snail_farm' && !this.flags.wfBlookAcresEvacuated && routeTone(this.flags) !== 'genocide') {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const sx = 64 + ((this.totalTime * (5 + i * 2) + i * 74) % 210);
        const sy = 96 + i * 22;
        ctx.fillStyle = i === 1 ? '#78e8ff' : i === 0 ? '#ff8a8a' : '#95ff9e';
        ctx.fillRect(sx, sy + 2, 10, 5);
        ctx.fillStyle = i === 1 ? '#226b9a' : i === 0 ? '#b33939' : '#2f7a38';
        ctx.fillRect(sx + 1, sy - 3, 6, 6);
      }
      ctx.restore();
    }

    // Draw Toriel / Kid Monster followers above/below Frisk by Y depth
    const drawActors = () => {
      if (this.roomId === 'waterfall_river_crossing' && this.wfBoat?.active) {
        // Draw boat hull + Frisk sitting inside!
        const bx = this.wfBoat.x;
        const by = this.wfBoat.y;
        ctx.save();
        ctx.fillStyle = 'rgba(200,245,255,0.35)';
        ctx.fillRect(bx - 16, by + 6, 32, 4);
        ctx.fillStyle = '#7a4a24';
        ctx.beginPath();
        ctx.ellipse(bx, by + 2, 16, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a86b3a';
        ctx.beginPath();
        ctx.ellipse(bx, by, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawFrisk(ctx, bx - 8, by - 12, this.facing, 0);
        return;
      }
      if (room.hasTorielFollower && this.torielY < this.playerY) {
        drawToriel(ctx, this.torielX, this.torielY, this.torielFacing, this.torielWalkPhase, true);
        drawFrisk(ctx, this.playerX, this.playerY, this.facing, this.walkPhase);
      } else if (room.hasKidFollower && this.flags.kidFollowerActive && this.kidY < this.playerY) {
        drawKidMonster(ctx, this.kidX, this.kidY, this.kidWalkPhase);
        drawFrisk(ctx, this.playerX, this.playerY, this.facing, this.walkPhase);
      } else {
        drawFrisk(ctx, this.playerX, this.playerY, this.facing, this.walkPhase);
        if (room.hasTorielFollower) {
          drawToriel(ctx, this.torielX, this.torielY, this.torielFacing, this.torielWalkPhase, true);
        }
        if (room.hasKidFollower && this.flags.kidFollowerActive) {
          drawKidMonster(ctx, this.kidX, this.kidY, this.kidWalkPhase);
        }
      }
    };
    // Hotland V3.5 dynamic world overlays (inside camera space)
    if (this.roomId === 'hotland_foundry_platforms') {
      const blink = Math.sin(this.totalTime * 14) > 0;
      for (let ty = 6; ty < 10; ty++) {
        for (const tx of [8, 9, 10, 15, 16, 17]) {
          const phase = getThermalPhase(this.totalTime, tx >= 14 ? 2.4 : 0);
          ctx.fillStyle =
            phase === 'safe'
              ? 'rgba(72, 230, 152, 0.36)'
              : phase === 'warn'
                ? blink ? 'rgba(255, 210, 72, 0.68)' : 'rgba(255, 168, 42, 0.42)'
                : 'rgba(255, 62, 42, 0.78)';
          ctx.fillRect(tx * 16 + 1, ty * 16 + 1, 14, 14);
          ctx.fillStyle =
            phase === 'safe' ? '#9cffc9' : phase === 'warn' ? '#fff0a6' : '#ffd280';
          ctx.fillRect(tx * 16 + 4, ty * 16 + 4, 2, 2);
          ctx.fillRect(tx * 16 + 10, ty * 16 + 10, 2, 2);
        }
      }
    }
    if (this.roomId === 'hotland_transport_hub') {
      const dir = Number(this.flags.hlTransportConveyorDir ?? 0) === 1 ? -1 : 1;
      ctx.fillStyle = 'rgba(255, 226, 110, 0.65)';
      const scroll = (this.totalTime * 28 * dir) % 16;
      for (const cy of [4, 5, 10, 11]) {
        for (let x = 80; x < 336; x += 24) {
          const ax = x + scroll;
          ctx.fillRect(Math.round(ax), cy * 16 + 6, 8, 4);
        }
      }
    }
    if (this.roomId === 'hotland_energy_grid') {
      const mask = this.flags.hlEnergyGridSolved ? 15 : Number(this.flags.hlEnergyNodesMask ?? 0);
      const pts: [number, number][] = [
        [119, 89],
        [207, 89],
        [119, 169],
        [207, 169],
      ];
      ctx.save();
      ctx.lineWidth = 3;
      const pairs: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 3]];
      for (const [a, b] of pairs) {
        const bothOn = ((mask & (1 << a)) !== 0) && ((mask & (1 << b)) !== 0);
        ctx.strokeStyle = bothOn ? '#5ff0ff' : 'rgba(90,72,102,0.7)';
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (this.roomId === 'hotland_security_gauntlet') {
      const lanes = [148, 228, 308];
      for (let i = 0; i < lanes.length; i++) {
        // Emitter hardware caps
        ctx.fillStyle = '#3b3348';
        ctx.fillRect(lanes[i] - 5, 42, 10, 7);
        ctx.fillRect(lanes[i] - 5, 206, 10, 7);
        const active = !this.flags.hlSecuritySensorOff && isSecurityLaserActive(this.totalTime, i);
        ctx.fillStyle = this.flags.hlSecuritySensorOff ? '#48d994' : active ? '#ff3a5c' : '#ffca3a';
        ctx.fillRect(lanes[i] - 2, 44, 4, 3);
        ctx.fillRect(lanes[i] - 2, 208, 4, 3);
        if (this.flags.hlSecuritySensorOff) continue;
        if (active) {
          ctx.fillStyle = 'rgba(255, 58, 92, 0.82)';
          ctx.fillRect(lanes[i] - 2, 48, 4, 159);
          ctx.fillStyle = 'rgba(255, 220, 230, 0.7)';
          ctx.fillRect(lanes[i] - 1, 48, 2, 159);
        } else {
          ctx.fillStyle = 'rgba(255, 196, 64, 0.28)';
          ctx.fillRect(lanes[i] - 1, 48, 2, 159);
        }
      }
    }
    // Render crate targets & live pushable crates
    for (const crate of this.hlCrates) {
      const onTarget = crate.x === crate.targetX && crate.y === crate.targetY;
      ctx.fillStyle = onTarget ? 'rgba(64, 232, 148, 0.55)' : 'rgba(255, 152, 52, 0.55)';
      ctx.fillRect(crate.targetX * 16 + 2, crate.targetY * 16 + 2, 12, 12);
      drawRoomObject(
        ctx,
        {
          id: crate.id,
          x: crate.x * 16,
          y: crate.y * 16,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'push_crate',
          onInteractId: '',
        },
        this.totalTime
      );
    }

    drawActors();

    // Draw Blue physically walking across the Hotland overlook toward the shortcut!
    if (this.hlBlueHotlandWalk && this.hlBlueHotlandWalk.active && this.roomId === 'hotland_blue_walk') {
      const bw = this.hlBlueHotlandWalk;
      // Glowing cyan shortcut shimmer on the east overlook
      const pulse = 0.45 + 0.35 * Math.sin(this.totalTime * 5);
      ctx.save();
      ctx.fillStyle = `rgba(94, 242, 255, ${pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(BLUE_WALK_SHORTCUT_POS.x + 8, BLUE_WALK_SHORTCUT_POS.y + 10, 14 + Math.sin(this.totalTime * 4) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(180, 250, 255, ${pulse})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      drawBlueWalking(ctx, bw.blueX + 8, bw.blueY + 18, bw.facing, bw.phase, this.totalTime);
      const hint = bw.waitingForPlayer
        ? 'Ei, pivete! Vem cá!'
        : bw.chatterStage >= 2
          ? 'Atalho logo ali!'
          : bw.chatterStage === 1
            ? 'Por aqui →'
            : 'Me segue!';
      ctx.save();
      ctx.fillStyle = 'rgba(10, 16, 28, 0.78)';
      ctx.fillRect(Math.round(bw.blueX - 24), Math.round(bw.blueY - 14), 64, 12);
      ctx.fillStyle = '#8ef6ff';
      ctx.font = 'bold 6px monospace';
      ctx.fillText(hint, Math.round(bw.blueX - 20), Math.round(bw.blueY - 6));
      ctx.restore();
    }

    // Draw Blue live 4-direction animated walking companion during Walk event in Grillby's!
    if (this.flags.hlBlueWalkActive && this.roomId === 'snowdin_grillbys') {
      drawBlueWalking(
        ctx,
        this.hlBlueWalkX + 8,
        this.hlBlueWalkY + 18,
        this.hlBlueWalkFacing,
        this.hlBlueWalkPhase,
        this.totalTime
      );
    }

    // Brief "BUFF!" flash overlay during Blue's shortcut teleport
    if (this.hlBlueShortcutFlashTimer > 0) {
      const alpha = Math.min(1, this.hlBlueShortcutFlashTimer / 0.45);
      ctx.save();
      ctx.fillStyle = `rgba(140, 240, 255, ${alpha * 0.65})`;
      ctx.fillRect(0, 0, 1000, 1000);
      ctx.restore();
    }

    // Keep Flowey visible during the post-tutorial rescue dialogue until Toriel's fireball drives him away
    if (
      this.roomId === 'ruins_end_flowey' ||
      (this.roomId === 'ruins_flowey' &&
        this.mode === 'dialogue' &&
        this.activeDialogueEventId === 'flowey_after_tutorial_rescue' &&
        !this.floweyPostBattleHidden &&
        !this.flags.torielMet)
    ) {
      drawFlowey(
        ctx,
        152,
        100,
        this.totalTime,
        this.roomId === 'ruins_end_flowey' ? 'hesitant' : 'wicked'
      );
    }

    drawAmbientParticles(ctx, this.roomId, room.width, room.height, room.tiles, this.totalTime);

    // Render items discarded on the exact floor coordinates of this room
    const droppedHere = this.getDroppedItemsInRoom(this.roomId);
    for (const drop of droppedHere) {
      const shimmer = Math.sin(this.totalTime * 6 + drop.x) > 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(drop.x + 2, drop.y + 9, 10, 4);
      ctx.fillStyle = shimmer ? '#ffe44d' : '#c48f3d';
      ctx.fillRect(drop.x + 3, drop.y + 4, 8, 7);
      ctx.fillStyle = '#6e3a1e';
      ctx.fillRect(drop.x + 5, drop.y + 2, 4, 2);
      ctx.fillStyle = shimmer ? '#ffffff' : '#ffe97d';
      ctx.fillRect(drop.x + 6, drop.y + 6, 2, 2);
    }

    // Subtle contextual [Z] prompt above interactive target in overworld
    if (this.mode === 'overworld' && this.fadeDir === 'none') {
      const nearDrop = this.findNearbyDroppedItem();
      if (nearDrop) {
        drawInteractionHint(ctx, nearDrop.x + 7, nearDrop.y, this.totalTime);
      } else {
        const target = this.getNearbyInteractTarget(room);
        if (target) {
          drawInteractionHint(ctx, target.x + target.w / 2, target.y, this.totalTime);
        }
      }
    }

    ctx.restore();

    // V4.1 Atmosfera de abandono na Genocida — preserva a identidade visual de cada mapa (sem tela preta).
    if (
      routeTone(this.flags) === 'genocide' &&
      (this.roomId === 'vila_fds' ||
        this.roomId.startsWith('snowdin_') ||
        this.roomId.startsWith('waterfall_') ||
        this.roomId.startsWith('hotland_') ||
        this.roomId.startsWith('mtt_'))
    ) {
      ctx.save();
      const tint =
        this.roomId === 'vila_fds'
          ? 'rgba(30, 26, 46, 0.14)'
          : this.roomId.startsWith('snowdin_')
          ? 'rgba(155, 178, 200, 0.08)'
          : this.roomId.startsWith('waterfall_')
          ? 'rgba(20, 48, 72, 0.11)'
          : 'rgba(64, 34, 24, 0.08)';
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      if (typeof ctx.createRadialGradient === 'function') {
        const vig = ctx.createRadialGradient(
          LOGICAL_WIDTH / 2,
          LOGICAL_HEIGHT / 2,
          LOGICAL_WIDTH * 0.28,
          LOGICAL_WIDTH / 2,
          LOGICAL_HEIGHT / 2,
          LOGICAL_WIDTH * 0.68
        );
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(1, this.roomId === 'vila_fds' ? 'rgba(8, 6, 16, 0.34)' : 'rgba(8, 6, 14, 0.22)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }
      ctx.restore();
    }

    // Warm golden-hour atmosphere glaze over Surface Overlook (humans are real interactive NPCs in newHomeMaps.ts!)
    if (this.roomId === 'surface_overlook') {
      ctx.save();
      const wash = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
      wash.addColorStop(0, 'rgba(255, 198, 102, 0.14)');
      wash.addColorStop(1, 'rgba(255, 148, 72, 0.06)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.restore();
    }

    // "The End" quiet soft golden corridor glow (NO golden flowers!)
    if (this.roomId === 'new_home_the_end') {
      ctx.save();
      for (let bi = 0; bi < 3; bi++) {
        const bx = 56 + bi * 92;
        const grad = ctx.createLinearGradient(bx, 0, bx + 44, LOGICAL_HEIGHT);
        grad.addColorStop(0, 'rgba(255, 232, 148, 0.14)');
        grad.addColorStop(1, 'rgba(255, 200, 92, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 36, 0);
        ctx.lineTo(bx + 78, LOGICAL_HEIGHT);
        ctx.lineTo(bx + 18, LOGICAL_HEIGHT);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Judgement Hall diagonal stained-glass sunbeams + floating dust motes
    if (this.roomId === 'judgement_hall') {
      ctx.save();
      for (let bi = 0; bi < 4; bi++) {
        const bx = 24 + bi * 78;
        ctx.fillStyle = 'rgba(255, 224, 120, 0.12)';
        ctx.beginPath();
        ctx.moveTo(bx, 0); ctx.lineTo(bx + 36, 0); ctx.lineTo(bx + 78, LOGICAL_HEIGHT); ctx.lineTo(bx + 42, LOGICAL_HEIGHT);
        ctx.closePath(); ctx.fill();
      }
      for (let m = 0; m < 12; m++) {
        const mx = (m * 31 + this.totalTime * 6) % LOGICAL_WIDTH;
        const my = (m * 23 + Math.sin(this.totalTime * 1.2 + m) * 18 + LOGICAL_HEIGHT) % LOGICAL_HEIGHT;
        ctx.fillStyle = 'rgba(255, 240, 168, 0.55)';
        ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
      }
      ctx.restore();
    }

    // Throne Room warm amber shafts & subtle royal plum edge vignette
    if (this.roomId === 'throne_room') {
      ctx.save();
      const tv = ctx.createRadialGradient(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2, 70, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2, 185);
      tv.addColorStop(0, 'rgba(255, 210, 110, 0.07)');
      tv.addColorStop(1, 'rgba(24, 10, 32, 0.34)');
      ctx.fillStyle = tv;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.restore();
    }

    // True Lab escalating psychological horror atmosphere (localized pools, scanlines & shadow tension driven by keys found)
    if (this.roomId.startsWith('true_lab_')) {
      const keysFound =
        (this.flags.trueLabRedKey ? 1 : 0) +
        (this.flags.trueLabYellowKey ? 1 : 0) +
        (this.flags.trueLabGreenKey ? 1 : 0) +
        (this.flags.trueLabBlueKey ? 1 : 0);
      const tension = this.flags.trueLabPowerRestored ? 0 : 0.08 + keysFound * 0.04;
      const flicker = Math.sin(this.totalTime * 19.3) * Math.sin(this.totalTime * 7.1);
      const darkAlpha = this.flags.trueLabPowerRestored
        ? 0.07
        : flicker > 0.72
          ? Math.min(0.54, 0.34 + tension)
          : Math.min(0.38, 0.18 + tension * 0.7);
      ctx.save();
      ctx.fillStyle = this.flags.trueLabPowerRestored
        ? `rgba(180,255,210,${darkAlpha})`
        : `rgba(6,16,14,${darkAlpha})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      if (!this.flags.trueLabPowerRestored) {
        // Subtle CRT/fluorescent scanlines
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        for (let sy = 0; sy < LOGICAL_HEIGHT; sy += 4) {
          ctx.fillRect(0, sy, LOGICAL_WIDTH, 1);
        }
        // Localized soft fluorescent pool centered near the player
        const pScreenX = Math.max(40, Math.min(LOGICAL_WIDTH - 40, this.playerX + 8 - camX));
        const pScreenY = Math.max(36, Math.min(LOGICAL_HEIGHT - 36, this.playerY + 8 - camY));
        const grad = ctx.createRadialGradient(
          pScreenX,
          pScreenY,
          Math.max(22, 46 - keysFound * 4),
          pScreenX,
          pScreenY,
          165
        );
        grad.addColorStop(0, 'rgba(130,220,195,0.06)');
        grad.addColorStop(0.35, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(2,8,6,${0.44 + keysFound * 0.07})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        if (flicker > 0.85) {
          ctx.fillStyle = 'rgba(130,255,190,0.06)';
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        }
        // Brief peripheral shadow pass (no jumpscare) when 2+ keys are found
        if (keysFound >= 2 && Math.sin(this.totalTime * 0.9) > 0.92) {
          const sx = Math.round(((Math.sin(this.totalTime * 3.1) + 1) * 0.5) * (LOGICAL_WIDTH - 28));
          ctx.fillStyle = 'rgba(10,18,16,0.28)';
          ctx.fillRect(sx, 28, 18, 44);
        }
      }
      ctx.restore();
    }

    // --- V3.4 Mushroom Maze real bioluminescent darkness mask with radial glow cutouts ---
    if (this.roomId === 'waterfall_mushroom_maze') {
      if (typeof document !== 'undefined') {
        if (!this.wfMazeMaskCanvas) {
          this.wfMazeMaskCanvas = document.createElement('canvas');
          this.wfMazeMaskCanvas.width = LOGICAL_WIDTH;
          this.wfMazeMaskCanvas.height = LOGICAL_HEIGHT;
        }
        const mctx = this.wfMazeMaskCanvas.getContext('2d');
        if (mctx) {
          const litMask = Number(this.flags.wfMazeLitMask ?? 0);
          mctx.globalCompositeOperation = 'source-over';
          mctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          mctx.fillStyle = this.flags.wfMazeSolved ? 'rgba(6, 14, 24, 0.42)' : 'rgba(4, 9, 18, 0.78)';
          mctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
          mctx.globalCompositeOperation = 'destination-out';
          const punch = (sx: number, sy: number, r: number) => {
            if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(r) || r <= 0) return;
            const g = mctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            mctx.fillStyle = g;
            mctx.beginPath();
            mctx.arc(sx, sy, r, 0, Math.PI * 2);
            mctx.fill();
          };
          // Frisk lantern visibility halo
          const safeCamX = Number.isFinite(camX) ? camX : 0;
          const safeCamY = Number.isFinite(camY) ? camY : 0;
          punch(this.playerX + 8 - safeCamX, this.playerY + 8 - safeCamY, 58);
          // Bioluminescent mushrooms (toggleable + pulsing)
          for (const m of MAZE_MUSHROOMS) {
            const isLit = Boolean(litMask & (1 << m.bit));
            const pulse = m.mode === 'pulse' ? Math.sin(this.totalTime * 2.8 + m.bit) * 14 : 0;
            const radius = isLit ? 68 : Math.max(18, 30 + pulse);
            punch(m.x + 8 - safeCamX, m.y + 8 - safeCamY, radius);
          }
          ctx.drawImage(this.wfMazeMaskCanvas, 0, 0);
        }
      }
    }

    // --- V3.4 River Boat HUD pill (minimal screen-edge hint) ---
    if (this.roomId === 'waterfall_river_crossing' && this.wfBoat?.active) {
      const foundPois =
        (this.flags.wfRiverPoiIslet ? 1 : 0) +
        (this.flags.wfRiverPoiEcho ? 1 : 0) +
        (this.flags.wfRiverPoiCove ? 1 : 0);
      ctx.save();
      ctx.fillStyle = 'rgba(8,14,24,0.82)';
      ctx.fillRect(8, 8, 178, 18);
      ctx.strokeStyle = '#6fe6ff';
      ctx.strokeRect(8.5, 8.5, 177, 17);
      ctx.fillStyle = '#e8fbff';
      ctx.font = '8px monospace';
      ctx.fillText(`POIs: ${foundPois}/3  [X] Desembarcar cais`, 14, 20);
      ctx.restore();
    }

    // --- V3.4 Live Visual Snail Race Arena Overlay ---
    if (this.wfSnailRace) {
      const race = this.wfSnailRace;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 14, 0.92)';
      ctx.fillRect(16, 40, 288, 160);
      ctx.strokeStyle = '#8ef5a8';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 40, 288, 160);
      ctx.fillStyle = '#ffe97d';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(
        race.phase === 'countdown'
          ? `CORRIDA DE CARACOIS — ${Math.ceil(race.countdown)}!`
          : race.phase === 'running'
          ? `CORRIDA AO VIVO — ${race.elapsed.toFixed(1)}s`
          : 'FIM DA CORRIDA!',
        28,
        58
      );
      const trackX = 76;
      const trackW = 206;
      race.runners.forEach((r, idx) => {
        const y = 76 + idx * 32;
        ctx.fillStyle = '#203b2a';
        ctx.fillRect(trackX, y, trackW, 20);
        // Finish checkered line
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(trackX + trackW - 4, y, 4, 20);
        ctx.fillStyle = '#e0e0e0';
        ctx.font = '8px monospace';
        ctx.fillText(r.name, 26, y + 13);
        // Snail sprite crawling
        const sx = trackX + Math.min(trackW - 18, (r.progress / 100) * (trackW - 18));
        ctx.fillStyle = r.color;
        ctx.fillRect(sx, y + 10, 14, 6);
        ctx.fillStyle = r.shellColor;
        ctx.fillRect(sx + 2, y + 3, 9, 8);
        if (r.tuckedTimer > 0) {
          ctx.fillStyle = '#ffe44d';
          ctx.font = '7px monospace';
          ctx.fillText('!', sx + 4, y + 2);
        }
      });
      ctx.fillStyle = '#c8ffd6';
      ctx.font = '8px monospace';
      ctx.fillText(
        race.phase === 'finished'
          ? 'Pressione [Z] ou [X] para continuar'
          : '[Z] Torcer suave   [↑] Acelerar (cuidado!)',
        28,
        186
      );
      ctx.restore();
    }

    // --- V3.4 Undyne House Minigame 1 Overlay: Desafio de Precisão ---
    if (this.wfUhPrecision) {
      const mg = this.wfUhPrecision;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 16, 28, 0.94)';
      ctx.fillRect(18, 42, 284, 154);
      ctx.strokeStyle = '#6fe6ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 42, 284, 154);
      ctx.fillStyle = '#ffe97d';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`DESAFIO DE PRECISAO  ${mg.attempt}/${mg.maxAttempts}`, 30, 62);
      ctx.fillStyle = '#bfefff';
      ctx.font = '8px monospace';
      ctx.fillText(`PONTOS: ${mg.score}   TEMPO: ${mg.timer.toFixed(1)}s`, 30, 78);

      const bx = 34;
      const by = 104;
      const bw = 252;
      const bh = 24;
      // Scoring zones: miss / 25 / 50 / 100
      ctx.fillStyle = '#332436';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#6c7a38';
      ctx.fillRect(bx + bw * 0.18, by, bw * 0.64, bh);
      ctx.fillStyle = '#39a87a';
      ctx.fillRect(bx + bw * 0.30, by, bw * 0.40, bh);
      ctx.fillStyle = '#ffdf4d';
      ctx.fillRect(bx + bw * 0.41, by, bw * 0.18, bh);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(bx, by, bw, bh);

      const cx = bx + (mg.cursor / 100) * bw;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 2, by - 5, 4, bh + 10);

      ctx.fillStyle = mg.phase === 'feedback' ? '#ffe97d' : '#e0f8ff';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(
        mg.phase === 'feedback' ? mg.lastLabel : 'Aperte [Z] no centro!   [X] Sair',
        34,
        162
      );
      ctx.restore();
    }

    // --- V3.4 Undyne House Minigame 2 Overlay: Desastre Culinário ---
    if (this.wfUhCooking) {
      const ck = this.wfUhCooking;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 12, 22, 0.94)';
      ctx.fillRect(14, 34, 292, 170);
      ctx.strokeStyle = '#ff985a';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 34, 292, 170);
      ctx.fillStyle = '#ffd88a';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('DESASTRE CULINARIO — COZINHA DA UNDYNE', 26, 52);

      if (ck.stage === 'ingredients') {
        ctx.fillStyle = '#e8e8e8';
        ctx.font = '8px monospace';
        ctx.fillText('Etapa 1/3: Escolha os ingredientes!', 26, 70);
        COOKING_INGREDIENTS.forEach((ing, i) => {
          const y = 86 + i * 28;
          const sel = i === ck.selectedIdx;
          ctx.fillStyle = sel ? 'rgba(255, 168, 92, 0.25)' : 'rgba(255,255,255,0.05)';
          ctx.fillRect(24, y, 272, 22);
          ctx.strokeStyle = sel ? '#ffe97d' : '#5e4b56';
          ctx.strokeRect(24, y, 272, 22);
          ctx.fillStyle = sel ? '#ffe97d' : '#dcdcdc';
          ctx.font = 'bold 8px monospace';
          ctx.fillText(`${sel ? '>' : ' '} ${ing.name}`, 32, y + 10);
          ctx.fillStyle = '#b9c6d6';
          ctx.font = '7px monospace';
          ctx.fillText(ing.desc, 42, y + 19);
        });
      } else if (ck.stage === 'mix') {
        ctx.fillStyle = '#e8f8ff';
        ctx.font = '8px monospace';
        ctx.fillText(ck.statusText, 26, 78);
        const bx = 34;
        const by = 110;
        const bw = 252;
        ctx.fillStyle = '#362333';
        ctx.fillRect(bx, by, bw, 24);
        ctx.fillStyle = '#4ad17c';
        ctx.fillRect(bx + bw * 0.33, by, bw * 0.34, 24);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(bx, by, bw, 24);
        ctx.fillStyle = '#fff';
        ctx.fillRect(bx + (ck.mixCursor / 100) * bw - 2, by - 4, 4, 32);
        ctx.fillStyle = '#ffe97d';
        ctx.fillText('Aperte [Z] na zona verde!', 34, 162);
      } else {
        ctx.fillStyle = '#ffd6a8';
        ctx.font = '8px monospace';
        ctx.fillText(ck.statusText, 24, 78);
        const bx = 34;
        const by = 112;
        const bw = 252;
        ctx.fillStyle = '#2d1c26';
        ctx.fillRect(bx, by, bw, 22);
        ctx.fillStyle = '#ffd95a';
        ctx.fillRect(bx + bw * 0.58, by, bw * 0.26, 22);
        ctx.fillStyle = '#ff4b4b';
        ctx.fillRect(bx + bw * 0.85, by, bw * 0.15, 22);
        ctx.fillStyle = ck.heat >= 85 ? '#ff7b7b' : '#7ae8ff';
        ctx.fillRect(bx, by + 3, (ck.heat / 100) * bw, 16);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(bx, by, bw, 22);
        ctx.fillStyle = ck.stage === 'blue_save' ? '#9be8ff' : '#e6f2ff';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(
          ck.stage === 'blue_save'
            ? '[Z] Blue salva o fogo!   [X] Arriscar!'
            : 'Calor: ' + Math.round(ck.heat) + '% — [Z] Desligar no dourado!',
          28,
          164
        );
      }
      ctx.restore();
    }

    // --- V3.4 Undyne House Minigame 3 Overlay: Treinamento em Equipe ---
    if (this.wfUhTeam) {
      const tm = this.wfUhTeam;
      ctx.save();
      ctx.fillStyle = 'rgba(8, 16, 28, 0.94)';
      ctx.fillRect(28, 28, 264, 178);
      ctx.strokeStyle = '#5ee6ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 264, 178);
      ctx.fillStyle = '#ffe97d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(
        tm.stage === 'dodge' ? 'TREINO EM EQUIPE — ESQUIVA' : 'TREINO EM EQUIPE — ALVOS',
        38,
        44
      );
      ctx.fillStyle = '#c8f2ff';
      ctx.font = '8px monospace';
      ctx.fillText(`PTS: ${tm.score}  T: ${tm.timer.toFixed(1)}s  ALVOS: ${tm.targetsHit}/5`, 38, 57);

      const ax = 50;
      const ay = 68;
      ctx.fillStyle = '#12263d';
      ctx.fillRect(ax, ay, 220, 88);
      ctx.strokeStyle = '#6fe6ff';
      ctx.strokeRect(ax, ay, 220, 88);

      // Visual teammates standing around the training mat!
      ctx.fillStyle = '#4ad1ff'; // Undyne
      ctx.fillRect(ax - 12, ay + 24, 8, 12);
      ctx.fillStyle = '#ff6b6b'; // Zack scarf
      ctx.fillRect(ax + 224, ay + 24, 8, 12);
      if (tm.blueJoined) {
        ctx.fillStyle = '#8ab4ff'; // Blue hoodie
        ctx.fillRect(ax + 106, ay - 10, 8, 8);
      }

      // Simulated spears
      for (const h of tm.hazards) {
        ctx.fillStyle = '#6ff7ff';
        ctx.fillRect(ax + h.x, ay + h.y, h.w, h.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ax + h.x + 2, ay + h.y + 2, h.w - 4, 2);
      }
      // Target
      if (tm.target.active) {
        ctx.strokeStyle = '#ffe44d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ax + tm.target.x, ay + tm.target.y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ff5e5e';
        ctx.beginPath();
        ctx.arc(ax + tm.target.x, ay + tm.target.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Frisk heart inside arena
      ctx.fillStyle = tm.invuln > 0 && Math.floor(this.totalTime * 16) % 2 === 0 ? '#ffffff' : '#ff3344';
      ctx.fillRect(ax + tm.px - 4, ay + tm.py - 4, 8, 8);

      ctx.fillStyle = '#b9ecff';
      ctx.font = '8px monospace';
      ctx.fillText(tm.callout, 36, 182);
      ctx.fillText('Setas/WASD: mover   [Z] Tocar alvo   [X] Sair', 36, 196);
      ctx.restore();
    }

    // --- True Pacifist New Home Non-Combat Story Encounter Overlay (Battle format, NO combat!) ---
    if (this.storyEncounter) {
      const se = this.storyEncounter;
      const beat = se.def.beats[Math.min(se.beatIdx, se.def.beats.length - 1)];
      ctx.save();
      ctx.fillStyle = '#07050c';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.strokeStyle = 'rgba(255, 214, 128, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < LOGICAL_WIDTH; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 134);
        ctx.stroke();
      }
      // Subtle ambient monster sprite(s) without HP bars, damage, or FIGHT/ACT/SPARE buttons
      if (se.def.secondarySprite) {
        drawBattleSprite(ctx, se.def.enemySprite, 126, 62, this.totalTime, 0, false, 'normal');
        drawBattleSprite(ctx, se.def.secondarySprite, 194, 62, this.totalTime, 0, false, 'normal');
      } else {
        drawBattleSprite(ctx, se.def.enemySprite, 160, 62, this.totalTime, 0, false, 'normal');
      }
      ctx.fillStyle = '#09060e';
      ctx.fillRect(14, 134, 292, 92);
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 134, 292, 92);
      if (beat.speaker) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(beat.speaker, 24, 148);
      }
      this.drawWrappedText(ctx, beat.text, 24, beat.speaker ? 162 : 154, 272, 12, '#ffffff', 8.5);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '8px monospace';
      ctx.fillText('[Z / Clique] Continuar ▼', 174, 216);
      ctx.restore();
      return;
    }

    // --- Hotland V3.5 Art Club 6x6 Easel Overlay ---
    if (this.hlArtCanvas) {
      const cv = this.hlArtCanvas;
      ctx.save();
      ctx.fillStyle = 'rgba(18, 12, 26, 0.94)';
      ctx.fillRect(24, 26, 272, 178);
      ctx.strokeStyle = '#ffca3a';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 26, 272, 178);
      ctx.fillStyle = '#ffe97d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('CAVALETE DO CLUBE — PINTE LIVREMENTE!', 46, 44);
      const gx0 = 76;
      const gy0 = 56;
      const cell = 18;
      for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 6; x++) {
          ctx.fillStyle = ART_PALETTE[cv.grid[y * 6 + x]] ?? '#f4f0e8';
          ctx.fillRect(gx0 + x * cell, gy0 + y * cell, cell - 1, cell - 1);
          if (x === cv.cursorX && y === cv.cursorY) {
            ctx.strokeStyle = '#ff3870';
            ctx.lineWidth = 2;
            ctx.strokeRect(gx0 + x * cell, gy0 + y * cell, cell - 1, cell - 1);
          }
        }
      }
      ART_PALETTE.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.fillRect(206, 56 + idx * 18, 22, 14);
        ctx.strokeStyle = idx === cv.colorIdx ? '#ffffff' : '#3a2d44';
        ctx.lineWidth = idx === cv.colorIdx ? 2 : 1;
        ctx.strokeRect(206, 56 + idx * 18, 22, 14);
        ctx.fillStyle = idx === 1 || idx === 3 ? '#1a1220' : '#ffffff';
        ctx.font = 'bold 6px monospace';
        ctx.fillText(idx === cv.colorIdx ? '●' : '·', 215, 65 + idx * 18);
      });
      ctx.fillStyle = '#c8bedd';
      ctx.font = '7px monospace';
      ctx.fillText(`Pixels: ${cv.paintedCount}`, 236, 70);
      ctx.fillText('[C] Cor', 236, 84);
      ctx.fillStyle = '#36c28f';
      ctx.fillRect(198, 168, 94, 22);
      ctx.fillStyle = '#0e1812';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('CONCLUIR [X]', 210, 182);
      ctx.fillStyle = '#e0d8f0';
      ctx.font = '7px monospace';
      ctx.fillText('Toque/Clique ou Setas+[Z] | [C] Cor | [X] Fim', 34, 196);
      ctx.restore();
    }

    // --- Hotland V3.6 Date Minigame Overlays (3 Distinct Visual & Mechanical Games!) ---
    if (this.hlDateTea) {
      const dtState = this.hlDateTea;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 20, 34, 0.95)';
      ctx.fillRect(20, 38, 280, 160);
      ctx.strokeStyle = '#5ff0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 38, 280, 160);
      ctx.fillStyle = '#ffe97d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`CHÁ E MIRA — ${dtState.hits}/5  SEQ:${dtState.streak}`, 34, 56);
      // 2D teacup toss arena
      const ax = 36, ay = 72, aw = 248, ah = 86;
      ctx.fillStyle = '#192a44';
      ctx.fillRect(ax, ay, aw, ah);
      ctx.strokeStyle = '#3d6ea3';
      ctx.strokeRect(ax, ay, aw, ah);
      // Target teacup + steam
      const tx = ax + dtState.targetX * aw;
      const ty = ay + dtState.targetY * ah;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(tx - 4, ty - 14 - Math.sin(this.totalTime * 6) * 2, 2, 5);
      ctx.fillRect(tx + 2, ty - 16 - Math.cos(this.totalTime * 6) * 2, 2, 5);
      ctx.fillStyle = '#f5f0e1';
      ctx.fillRect(tx - 10, ty - 7, 20, 13);
      ctx.fillStyle = '#36c28f';
      ctx.fillRect(tx - 8, ty - 5, 16, 4);
      ctx.strokeStyle = '#ffe066';
      ctx.strokeRect(tx + 10, ty - 4, 4, 7);
      // Saucer crosshair reticle
      const cx = ax + dtState.cursorX * aw;
      const cy = ay + dtState.cursorY * ah;
      ctx.strokeStyle = dtState.lastHitTimer > 0 ? (dtState.lastHit ? '#64ff9e' : '#ff4d6d') : '#5ff0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5ff0ff';
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
      ctx.fillStyle = '#e6f8ff';
      ctx.font = '7px monospace';
      ctx.fillText(dtState.feedback, 34, 174);
      ctx.fillText(`Tiros: ${dtState.shotsLeft}  |  [Setas/Toque] + [Z]`, 34, 188);
      ctx.restore();
    }
    if (this.hlDatePasta) {
      const dp = this.hlDatePasta;
      ctx.save();
      ctx.fillStyle = 'rgba(34, 14, 16, 0.95)';
      ctx.fillRect(20, 38, 280, 160);
      ctx.strokeStyle = '#ff914d';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 38, 280, 160);
      ctx.fillStyle = '#ffd485';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`ESPAGUETE DO ZACK (${dp.step + 1}/3)  PTS:${dp.score}`, 32, 56);
      if (dp.step === 0) {
        ctx.fillStyle = '#ffe9d6';
        ctx.font = '8px monospace';
        ctx.fillText('Escolha o ingrediente secreto:', 36, 74);
        DATE_PASTA_INGREDIENTS.forEach((ing, i) => {
          const cardX = 36 + i * 84;
          const sel = dp.ingredientIdx === i;
          ctx.fillStyle = sel ? '#5a2b20' : '#2d1a1e';
          ctx.fillRect(cardX, 82, 76, 52);
          ctx.strokeStyle = sel ? '#ffe44d' : '#73484c';
          ctx.lineWidth = sel ? 2 : 1;
          ctx.strokeRect(cardX, 82, 76, 52);
          // Colored icon blob
          ctx.fillStyle = i === 0 ? '#e64b35' : i === 1 ? '#ff9914' : '#7de2ff';
          ctx.beginPath();
          ctx.arc(cardX + 38, 102, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 6px monospace';
          ctx.fillText(ing.label.slice(0, 12), cardX + 6, 126);
        });
      } else if (dp.step === 1) {
        ctx.fillStyle = '#ffe9d6';
        ctx.font = '8px monospace';
        ctx.fillText('Regule o fogo da panela no verde!', 40, 82);
        ctx.fillStyle = '#3d2228';
        ctx.fillRect(40, 102, 240, 22);
        ctx.fillStyle = '#48d994';
        ctx.fillRect(40 + 240 * 0.36, 102, 240 * 0.28, 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(40 + dp.heatX * 240 - 3, 95, 6, 36);
        // Flame icons
        ctx.fillStyle = '#ff6b2b';
        ctx.fillRect(40, 134, 10, 6);
        ctx.fillStyle = '#48d994';
        ctx.fillRect(150, 134, 20, 6);
        ctx.fillStyle = '#ff3838';
        ctx.fillRect(270, 134, 10, 6);
      } else {
        // Step 2: Bubbling pot stirring bar!
        ctx.fillStyle = '#ffe9d6';
        ctx.font = '8px monospace';
        ctx.fillText(`Mexe rápido! Tempo: ${dp.stirTimeLeft.toFixed(1)}s`, 40, 78);
        // Pot visual
        ctx.fillStyle = '#5c5468';
        ctx.fillRect(128, 86, 64, 34);
        ctx.fillStyle = dp.chosenIngredient === 'glitter' ? '#6bd8ff' : '#d94d2e';
        ctx.fillRect(132, 92, 56, 14);
        // Stir spoon wobble
        const wobble = Math.sin(this.totalTime * 14 + dp.stirProgress * 0.2) * 14;
        ctx.fillStyle = '#d9b382';
        ctx.fillRect(158 + wobble, 76, 4, 26);
        // Progress bar
        ctx.fillStyle = '#2d1a1e';
        ctx.fillRect(40, 130, 240, 16);
        ctx.fillStyle = '#ffca3a';
        ctx.fillRect(40, 130, (dp.stirProgress / 100) * 240, 16);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(40, 130, 240, 16);
      }
      ctx.fillStyle = '#ffe9d6';
      ctx.font = '7px monospace';
      ctx.fillText(dp.feedback, 32, 174);
      ctx.fillText(dp.step === 0 ? '[←/→] Escolher  |  [Z/Clique] Confirmar' : '[Z/Clique] Ação!', 32, 188);
      ctx.restore();
    }
    if (this.hlDateMettaton) {
      const dm = this.hlDateMettaton;
      ctx.save();
      ctx.fillStyle = dm.caughtFlash > 0 ? 'rgba(92, 16, 44, 0.95)' : 'rgba(22, 10, 32, 0.95)';
      ctx.fillRect(20, 38, 280, 160);
      ctx.strokeStyle = '#ff5cb8';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 38, 280, 160);
      ctx.fillStyle = '#ff94d2';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`INVASÃO DO METTATON!  (${dm.timeLeft.toFixed(0)}s)`, 34, 56);
      // Stage floor + sweeping pink spotlight cone!
      const sx = 36, sy = 74, sw = 248, sh = 60;
      ctx.fillStyle = '#180d24';
      ctx.fillRect(sx, sy, sw, sh);
      const spotPx = sx + dm.spotX * sw;
      const spotHalf = dm.spotW * sw;
      ctx.fillStyle = 'rgba(255, 92, 184, 0.34)';
      ctx.beginPath();
      ctx.moveTo(spotPx - 8, sy);
      ctx.lineTo(spotPx + 8, sy);
      ctx.lineTo(spotPx + spotHalf, sy + sh);
      ctx.lineTo(spotPx - spotHalf, sy + sh);
      ctx.closePath();
      ctx.fill();
      // Props (safe shadow spots visually hinted)
      ctx.fillStyle = '#2d4a3a';
      ctx.fillRect(sx + 20, sy + sh - 18, 16, 18);
      ctx.fillRect(sx + 208, sy + sh - 18, 16, 18);
      // Frisk silhouette marker
      const fx = sx + dm.friskX * sw;
      ctx.fillStyle = Math.abs(dm.friskX - dm.spotX) <= dm.spotW ? '#ff4d6d' : '#5ff0ff';
      ctx.fillRect(fx - 5, sy + sh - 16, 10, 14);
      ctx.fillStyle = '#ffe97d';
      ctx.fillRect(fx - 4, sy + sh - 20, 8, 5);
      // Cable cut progress bar
      ctx.fillStyle = '#241430';
      ctx.fillRect(36, 144, 248, 12);
      ctx.fillStyle = '#36c28f';
      ctx.fillRect(36, 144, (dm.cableProgress / 100) * 248, 12);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(36, 144, 248, 12);
      ctx.fillStyle = '#ffe8f5';
      ctx.font = '7px monospace';
      ctx.fillText(dm.feedback, 32, 174);
      ctx.fillText(`Cabo do Blue: ${dm.cableProgress}%  |  [←/→] Desviar  [Z] Cortar`, 32, 188);
      ctx.restore();
    }
  }

  private getDialogueLayout(line: DialogueLine): {
    bx: number;
    by: number;
    bw: number;
    bh: number;
    hasPortrait: boolean;
    textX: number;
    textW: number;
    choiceRects: { x: number; y: number; w: number; h: number }[];
  } {
    const room = this.rooms[this.roomId];
    const mapH = room ? room.height * 16 : LOGICAL_HEIGHT;
    const camY =
      mapH <= LOGICAL_HEIGHT
        ? Math.round((mapH - LOGICAL_HEIGHT) / 2)
        : Math.max(0, Math.min(mapH - LOGICAL_HEIGHT, Math.round(this.playerY + 8 - LOGICAL_HEIGHT / 2)));
    const playerScreenY = this.playerY - camY;
    const placeAtTop = playerScreenY > 130;

    const hasPortrait = Boolean(line.portrait && line.portrait !== 'none');
    const choices = line.choices ?? [];
    const longestChoice = choices.reduce((m, c) => Math.max(m, c.label.length), 0);
    const sideBySide = choices.length === 2 && longestChoice <= 16;

    const bx = 14;
    const bw = 292;
    const textX = hasPortrait ? bx + 56 : bx + 12;
    const textW = hasPortrait ? bw - 66 : bw - 24;
    const wrappedLineCount = this.computeWrappedLines(this.ctx, line.text, textW, 9).length;

    let bh = 72;
    if (choices.length > 0 && !sideBySide) {
      bh = Math.min(108, 56 + choices.length * 14);
    } else if (wrappedLineCount > 4) {
      bh = Math.min(120, Math.max(72, 24 + wrappedLineCount * 12));
    }
    if (choices.length > 0) {
      const choiceAreaH = sideBySide ? 24 : choices.length * 14 + 8;
      bh = Math.min(132, Math.max(bh, 22 + wrappedLineCount * 12 + choiceAreaH));
    }

    const by = placeAtTop ? 8 : LOGICAL_HEIGHT - bh - 8;

    const choiceRects: { x: number; y: number; w: number; h: number }[] = [];
    if (choices.length > 0) {
      if (sideBySide) {
        const colW = Math.floor(textW / 2);
        choices.forEach((_, idx) => {
          choiceRects.push({
            x: textX + idx * colW,
            y: by + bh - 22,
            w: colW - 4,
            h: 16,
          });
        });
      } else {
        const startY = by + bh - choices.length * 14 - 4;
        choices.forEach((_, idx) => {
          choiceRects.push({
            x: textX,
            y: startY + idx * 14,
            w: textW,
            h: 13,
          });
        });
      }
    }

    return { bx, by, bw, bh, hasPortrait, textX, textW, choiceRects };
  }

  private renderDialogueBox(ctx: CanvasRenderingContext2D): void {
    const line = this.dialogueQueue[this.dialogueIdx];
    if (!line) return;
    ctx.save();
    this.resetCanvasBaseline(ctx);
    try {
      // A interrupção da Toriel: moldura de fogo enquanto ela grita.
      if (line.text.includes('CHEGA')) {
        ctx.strokeStyle = Math.floor(this.totalTime * 10) % 2 ? '#ff8a3a' : '#ffe44d';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 314, 234);
        ctx.lineWidth = 1;
      }

      const { bx, by, bw, bh, hasPortrait, textX, textW, choiceRects } =
        this.getDialogueLayout(line);

      ctx.fillStyle = '#08060c';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

      if (hasPortrait && line.portrait) {
        drawPortrait(ctx, line.portrait, bx + 10, by + 16, this.totalTime, Boolean(line.glitch));
      }

      const shown = line.text.slice(0, Math.floor(this.dialogueCharCount));
      this.drawWrappedText(ctx, shown, textX, by + 18, textW, 12, '#ffffff', 9);

      const fullyTyped = this.dialogueCharCount >= line.text.length;
      if (fullyTyped && line.choices && line.choices.length > 0) {
        line.choices.forEach((choice, idx) => {
          const r = choiceRects[idx];
          const baselineY = r.y + 10;
          if (idx === this.choiceIdx) {
            drawSoul(ctx, r.x + 4, baselineY - 3, '#ff2233');
          }
          ctx.fillStyle = idx === this.choiceIdx ? '#ffe44d' : '#ffffff';
          ctx.font = '8px monospace';
          ctx.fillText(choice.label, r.x + 13, baselineY);
        });
      } else if (fullyTyped && Math.sin(this.totalTime * 6) > -0.2) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = '8px monospace';
        ctx.fillText('▼', bx + bw - 14, by + bh - 8);
      }
    } finally {
      ctx.restore();
    }
  }

  private renderOverworldMenu(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    this.resetCanvasBaseline(ctx);
    try {
      // Left stats card
      ctx.fillStyle = '#08060c';
      ctx.fillRect(14, 16, 84, 58);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(15, 17, 82, 56);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(this.stats.name, 22, 31);
    ctx.font = '8px monospace';
    ctx.fillText(`LV  ${this.stats.lv}`, 22, 43);
    ctx.fillText(`HP  ${this.stats.hp}/${this.stats.maxHp}`, 22, 55);
    ctx.fillText(`G   ${this.stats.gold}`, 22, 67);

    // Left command list
    ctx.fillStyle = '#08060c';
    ctx.fillRect(14, 80, 84, 72);
    ctx.strokeRect(15, 81, 82, 70);

    const cmds = ['ITENS', 'PERFIL'];
    if (this.flags.torielPhoneReceived) {
      cmds.push(this.flags.phoneUpgraded ? 'CELULAR+' : 'CELULAR');
    }
    cmds.forEach((label, idx) => {
      const y = 98 + idx * 18;
      if (this.menu.tab === 'root' && this.menu.rootIdx === idx) {
        drawSoul(ctx, 25, y - 3, '#ff2233');
      }
      ctx.fillStyle = this.menu.rootIdx === idx ? '#ffe44d' : '#ffffff';
      ctx.font = '8px monospace';
      ctx.fillText(label, 34, y);
    });

    // Right sub-panel if ITEM, STAT, CELL, or BOX active
    if (this.menu.tab === 'item') {
      ctx.fillStyle = '#08060c';
      ctx.fillRect(108, 16, 198, 170);
      ctx.strokeRect(109, 17, 196, 168);

      if (this.inventory.length === 0) {
        ctx.fillStyle = '#8a8296';
        ctx.font = '8px monospace';
        ctx.fillText('(Inventário vazio)', 124, 40);
      } else {
        this.inventory.forEach((itemId, idx) => {
          const item = ITEMS[itemId];
          const y = 28 + idx * 14;
          const active = idx === this.menu.itemIdx;
          if (active && this.menu.itemSubMode === 'list') {
            drawSoul(ctx, 120, y - 3, '#ff2233');
          }
          ctx.fillStyle = active ? '#ffe44d' : '#ffffff';
          ctx.font = '8px monospace';
          ctx.fillText(item?.name ?? itemId, 130, y);
        });
      }

      const selId = this.inventory[this.menu.itemIdx];
      const selItem = selId ? ITEMS[selId] : undefined;

      if (this.menu.itemSubMode === 'confirm_drop' && selItem) {
        ctx.fillStyle = '#140b18';
        ctx.fillRect(114, 134, 186, 46);
        ctx.strokeStyle = '#ff6677';
        ctx.lineWidth = 1;
        ctx.strokeRect(114, 134, 186, 46);
        ctx.fillStyle = '#ffffff';
        ctx.font = '7px monospace';
        ctx.fillText(`Descartar ${selItem.shortName}?`, 122, 146);

        const simActive = this.menu.itemActionIdx === 0;
        const naoActive = this.menu.itemActionIdx === 1;
        if (simActive) drawSoul(ctx, 142, 162, '#ff2233');
        ctx.fillStyle = simActive ? '#ff6677' : '#c8bdd9';
        ctx.fillText('[SIM]', 150, 165);

        if (naoActive) drawSoul(ctx, 212, 162, '#ff2233');
        ctx.fillStyle = naoActive ? '#ffe44d' : '#c8bdd9';
        ctx.fillText('[NÃO]', 220, 165);
        ctx.lineWidth = 2;
      } else if (this.menu.itemSubMode === 'actions' && selItem) {
        ctx.fillStyle = '#120d1a';
        ctx.fillRect(114, 136, 186, 44);
        ctx.strokeStyle = '#706a7a';
        ctx.lineWidth = 1;
        ctx.strokeRect(114, 136, 186, 44);

        const useLabel = selItem.type === 'heal' ? 'USAR' : 'EQUIP';
        const actions = [
          { label: useLabel, x: 120 },
          { label: 'DESCARTAR', x: 186 },
          { label: 'VOLTAR', x: 256 },
        ];
        actions.forEach((act, idx) => {
          const active = this.menu.itemActionIdx === idx;
          if (active) drawSoul(ctx, act.x, 150, '#ff2233');
          ctx.fillStyle = active
            ? idx === 1
              ? '#ff6677'
              : '#ffe44d'
            : '#ffffff';
          ctx.font = '7px monospace';
          ctx.fillText(act.label, act.x + 8, 153);
        });
        this.drawWrappedText(ctx, selItem.description, 118, 167, 178, 9, '#c8bdd9', 6.5);
        ctx.lineWidth = 2;
      } else if (this.menu.noticeText) {
        this.drawWrappedText(ctx, this.menu.noticeText, 118, 148, 178, 10, '#44e064', 8);
      } else if (selItem) {
        this.drawWrappedText(ctx, selItem.description, 118, 146, 178, 9, '#c8bdd9', 7);
        ctx.fillStyle = '#9990aa';
        ctx.font = '6.5px monospace';
        ctx.fillText('[Z] Usar ou Descartar   [X] Voltar', 118, 177);
      }
    } else if (this.menu.tab === 'stat') {
      ctx.fillStyle = '#08060c';
      ctx.fillRect(108, 16, 198, 146);
      ctx.strokeRect(109, 17, 196, 144);
      ctx.fillStyle = '#ffffff';
      ctx.font = '9px monospace';
      ctx.fillText(`"${this.stats.name}"`, 120, 36);
      ctx.fillText(`LV ${this.stats.lv}   XP: ${this.stats.xp}`, 120, 54);
      ctx.fillText(`HP ${this.stats.hp} / ${this.stats.maxHp}`, 120, 70);
      ctx.fillText(`ARMA: ${ITEMS[this.stats.weaponId]?.name ?? '-'}`, 120, 92);
      ctx.fillText(`ARMADURA: ${ITEMS[this.stats.armorId]?.name ?? '-'}`, 120, 108);
      ctx.fillText(`POUPADOS: ${this.flags.sparesCount}   ABATES: ${this.flags.killsCount}`, 120, 130);
    } else if (this.menu.tab === 'cell') {
      ctx.fillStyle = '#08060c';
      ctx.fillRect(108, 16, 198, 168);
      ctx.strokeRect(109, 17, 196, 166);
      ctx.fillStyle = '#5cf2ff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('REDE CELULAR ALPHYS v2.0', 120, 30);

      const cellOpts = [
        'Ligar: Dra. Alphys',
        'Ligar: Blue Natsuki',
        'Ligar: Toriel',
        `Caixa Dimensional (${this.dimensionalBox.length}/8)`,
        'Módulo Tático (Lasers)',
      ];
      cellOpts.forEach((lbl, idx) => {
        const cy = 50 + idx * 20;
        if (idx === this.menu.cellIdx) {
          drawSoul(ctx, 120, cy - 3, '#ff2233');
        }
        ctx.fillStyle = idx === this.menu.cellIdx ? '#ffe44d' : '#ffffff';
        ctx.font = '8px monospace';
        ctx.fillText(lbl, 130, cy);
      });
      ctx.fillStyle = '#9990aa';
      ctx.font = '7px monospace';
      ctx.fillText('[Z] Selecionar   [X] Voltar', 120, 170);
    } else if (this.menu.tab === 'box') {
      ctx.fillStyle = '#08060c';
      ctx.fillRect(108, 16, 198, 174);
      ctx.strokeRect(109, 17, 196, 172);
      ctx.fillStyle = this.menu.boxFocus === 'inv' ? '#ffe44d' : '#8a8296';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(`MOCHILA (${this.inventory.length}/8)`, 116, 29);
      ctx.fillStyle = this.menu.boxFocus === 'box' ? '#ffe44d' : '#8a8296';
      ctx.fillText(`CAIXA (${this.dimensionalBox.length}/8)`, 214, 29);

      for (let i = 0; i < this.inventory.length; i++) {
        const y = 44 + i * 14;
        const active = this.menu.boxFocus === 'inv' && this.menu.boxIdx === i;
        if (active) drawSoul(ctx, 117, y - 3, '#ff2233');
        ctx.fillStyle = active ? '#ffe44d' : '#ffffff';
        ctx.font = '7px monospace';
        ctx.fillText(ITEMS[this.inventory[i]]?.shortName ?? this.inventory[i], 125, y);
      }
      for (let i = 0; i < this.dimensionalBox.length; i++) {
        const y = 44 + i * 14;
        const active = this.menu.boxFocus === 'box' && this.menu.boxIdx === i;
        if (active) drawSoul(ctx, 215, y - 3, '#ff2233');
        ctx.fillStyle = active ? '#ffe44d' : '#c8bdd9';
        ctx.font = '7px monospace';
        ctx.fillText(ITEMS[this.dimensionalBox[i]]?.shortName ?? this.dimensionalBox[i], 223, y);
      }
      if (this.menu.noticeText) {
        this.drawWrappedText(ctx, this.menu.noticeText, 116, 164, 182, 9, '#44e064', 7);
      } else {
        ctx.fillStyle = '#9990aa';
        ctx.font = '7px monospace';
        ctx.fillText('[◀/▶] Trocar lado  [Z] Mover', 116, 178);
      }
    }
    } finally {
      ctx.restore();
    }
  }

  private renderBattle(ctx: CanvasRenderingContext2D, b: BattleState): void {
    ctx.save();
    this.resetCanvasBaseline(ctx);
    const isBlueShake = b.enemyId === 'blue_boss' && b.blueShakeTimer > 0;
    try {
      const def = ENEMIES[b.enemyId];
      const isSpareable = b.spareable || b.torielSpareCount >= 7;
      if (isBlueShake) {
        ctx.save();
        ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 6));
      }

    // Cosmic starfield & prismatic aura backdrop for Asriel Boss
    if (b.enemyId === 'asriel_boss') {
      const t = this.totalTime;
      const cg = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
      cg.addColorStop(0, '#09031a');
      cg.addColorStop(0.55, b.asrielPhase >= 2 ? '#1e0b38' : '#120826');
      cg.addColorStop(1, '#080312');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      for (let s = 0; s < 32; s++) {
        const sx = (s * 43 + t * (10 + (s % 5) * 6)) % LOGICAL_WIDTH;
        const sy = (s * 29 + Math.sin(t * 2 + s) * 4) % 130;
        const hue = (t * 90 + s * 22) % 360;
        ctx.fillStyle = `hsla(${hue}, 95%, 78%, 0.72)`;
        ctx.fillRect(Math.round(sx), Math.round(sy), s % 4 === 0 ? 2 : 1, s % 4 === 0 ? 2 : 1);
      }
      // Dramatic Phase 1 -> 2 transformation flash
      if (b.asrielTransformTimer && b.asrielTransformTimer > 0) {
        const a = Math.min(0.85, b.asrielTransformTimer / 1.6);
        ctx.fillStyle = `hsla(${(t * 280) % 360}, 100%, 82%, ${a * 0.55})`;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }
      // Full-screen cinematic HYPER BEAM sequence (HUD tucked away, NO Game Over!)
      if (b.asrielHyperBeamTimer && b.asrielHyperBeamTimer > 0) {
        const prog = 1 - b.asrielHyperBeamTimer / 4.6;
        const beamH = Math.round(28 + Math.sin(t * 28) * 14 + prog * 48);
        drawBattleSprite(ctx, 'asriel_boss', 160, 50, t, 0, false, 'angel');
        const bgBeam = ctx.createLinearGradient(0, 120 - beamH, 0, 120 + beamH);
        bgBeam.addColorStop(0, 'rgba(255, 102, 204, 0)');
        bgBeam.addColorStop(0.25, `hsla(${(t * 260) % 360}, 100%, 66%, 0.85)`);
        bgBeam.addColorStop(0.5, '#ffffff');
        bgBeam.addColorStop(0.75, `hsla(${(t * 260 + 140) % 360}, 100%, 66%, 0.85)`);
        bgBeam.addColorStop(1, 'rgba(92, 242, 255, 0)');
        ctx.fillStyle = bgBeam;
        ctx.fillRect(0, 128 - beamH, LOGICAL_WIDTH, beamH * 2);
        // Frisk's determined soul shining right inside the storm
        drawSoul(ctx, 160 + Math.round(Math.sin(t * 40) * 1.5), 146, '#ff2233');
        ctx.fillStyle = '#08040f';
        ctx.fillRect(36, 194, 248, 30);
        ctx.strokeStyle = '#ffe44d';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(36, 194, 248, 30);
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(prog < 0.6 ? '* SEGURE FIRME!!' : '* MAS ELA RECUSOU!!', 98, 213);
        if (isBlueShake) ctx.restore();
        return;
      }
    } else {
      // Subtle battle grid background
      ctx.strokeStyle = '#1b1126';
      ctx.lineWidth = 1;
      for (let x = 0; x < LOGICAL_WIDTH; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 120);
        ctx.stroke();
      }
    }

    // Enemy sprite (or Mettaton Box presenter during live TV shows)
    if (b.showKind) {
      drawRoomObject(
        ctx,
        {
          id: 'show_presenter',
          x: 150,
          y: 34,
          w: 20,
          h: 24,
          solid: false,
          sprite: 'mettaton_npc',
          onInteractId: '',
        },
        this.totalTime
      );
      ctx.fillStyle = '#ff66b2';
      ctx.font = 'bold 8px monospace';
      const showTitle =
        b.showKind === 'quiz'
          ? 'MTT QUIZ AO VIVO'
          : b.showKind === 'cooking'
          ? 'MTT COZINHA RELÂMPAGO'
          : 'MTT PLANTÃO URGENTE';
      ctx.fillText(showTitle, 20, 16);
      ctx.fillStyle = '#ffe44d';
      ctx.fillText(`IBOPE: ${b.exMode ? (b.exDisplayedRatings ?? b.exRatings) : b.ratings + '%'}`, 234, 16);
    } else {
      // Entrada: o inimigo desce e surge em meio segundo (chefes, com clarão).
      const intro = Math.min(1, (this.totalTime - (b.introAt ??= this.totalTime)) / 0.5);
      ctx.save();
      ctx.globalAlpha = b.subPhase === 'transform' && b.transformKind === 'ex' ? Math.min(1, (b.transformTimer ?? 0) / 3.5) : intro;
      ctx.translate(0, -(1 - intro) * 24);
      const spriteX = b.enemyId === 'blue_boss' ? 160 + Math.round(b.blueDodgeOffset) : 160;
      const spriteHurt = b.enemyId === 'blue_boss' && b.lastDamage === 0 ? 0 : b.hurtTimer;
      const resolvedMood =
        b.enemyId === 'blue_boss'
          ? b.blueRound > BLUE_TOTAL_ROUNDS || b.blueRound >= 17
            ? 'tired'
            : b.blueAttackAnim > 0 || b.subPhase === 'dodge'
            ? 'attacking'
            : b.blueExpr === 'glow' || b.mood === 'angry'
            ? 'angry'
            : b.mood
          : b.undying
          ? b.subPhase === 'dodge'
            ? 'undying_attack'
            : 'undying'
          : b.subPhase === 'transform'
          ? (b.transformTimer ?? 0) < 3.6
            ? 'tired'
            : 'undying'
          : b.enemyId === 'mettaton_boss' && b.exMode && (b.exLimbs ?? 0) >= 2
          ? 'limbs_off'
          : b.duo && (b.duo.sparedA || b.duo.defeatedA) && !(b.duo.sparedB || b.duo.defeatedB)
          ? 'only_b'
          : b.duo && (b.duo.sparedB || b.duo.defeatedB) && !(b.duo.sparedA || b.duo.defeatedA)
          ? 'only_a'
          : b.subPhase === 'dodge'
          ? 'attacking'
          : b.mood === 'normal' && routeTone(this.flags) === 'genocide'
          ? 'angry'
          : b.mood;
      if (b.enemyId === 'asgore_boss' && isTruePacifistEnding(this.flags)) {
        // Animated Pacifist Asgore sprite + colored telegraphs & Muralha de Chamas aura!
        if (b.asgoreFlameWallTimer && b.asgoreFlameWallTimer > 0) {
          const wg = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, 0);
          wg.addColorStop(0, 'rgba(255, 76, 36, 0.28)');
          wg.addColorStop(0.5, 'rgba(255, 76, 36, 0)');
          wg.addColorStop(1, 'rgba(255, 76, 36, 0.28)');
          ctx.fillStyle = wg;
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        }
        drawAsgorePacifist(
          ctx,
          spriteX,
          50,
          this.totalTime,
          spriteHurt,
          b.asgorePose ?? 'hesitant',
          b.asgoreTelegraphKind ?? 'none',
          b.subPhase === 'dodge' ? b.dodgeTimer : 0
        );
        if (b.subPhase === 'dodge' && b.asgoreTelegraphLabel) {
          ctx.fillStyle =
            b.asgoreTelegraphKind === 'cyan_sweep'
              ? '#38d8ff'
              : b.asgoreTelegraphKind === 'orange_sweep'
                ? '#ff9632'
                : b.asgoreTelegraphKind === 'flame_wall'
                  ? '#ff6038'
                  : '#ffe44d';
          ctx.font = 'bold 7px monospace';
          ctx.fillText(b.asgoreTelegraphLabel, 102, 98);
        }
      } else {
        drawBattleSprite(ctx, b.enemyId, spriteX, 50, this.totalTime, spriteHurt, b.spareable, resolvedMood);
      }
      if (b.enemyId === 'asriel_boss' && b.activeLostSoul) {
        const grp = LOST_SOUL_GROUPS[b.activeLostSoul];
        ctx.fillStyle = grp.themeColor;
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`ALMA: ${grp.name} (${b.lostSoulProgress ?? 0}/${grp.acts.length})`, 84, 98);
      } else if (b.enemyId === 'asriel_boss' && b.subPhase === 'dodge' && b.asrielAttackLabel) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(b.asrielAttackLabel, 102, 98);
      }
      // --- V3.4 Shyren musical visual feedback: floating notes, confidence bar & Napstablook duet ---
      if (b.enemyId === 'shyren') {
        const sh = b.shyrenState;
        const conf = sh ? sh.confidence : Number(this.flags.wfShyrenConfidence ?? 0);
        if (sh && sh.napstaJoined) {
          const nbY = 50 + Math.sin(this.totalTime * 2.5) * 3;
          ctx.save();
          ctx.fillStyle = 'rgba(235, 240, 255, 0.92)';
          ctx.beginPath();
          ctx.arc(spriteX - 56, nbY - 4, 12, Math.PI, 0);
          ctx.lineTo(spriteX - 44, nbY + 14);
          ctx.lineTo(spriteX - 68, nbY + 14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#181826';
          ctx.fillRect(spriteX - 60, nbY - 5, 3, 4);
          ctx.fillRect(spriteX - 52, nbY - 5, 3, 4);
          ctx.restore();
        }
        const noteCount = sh?.route === 'genocide' ? 0 : Math.max(1, Math.min(5, Math.floor(conf / 20) + 1));
        ctx.save();
        ctx.font = 'bold 10px monospace';
        for (let i = 0; i < noteCount; i++) {
          const phase = this.totalTime * 1.9 + i * 1.4;
          const nx = spriteX + 28 + Math.sin(phase) * 14 + (i % 2) * 10;
          const ny = 68 - ((this.totalTime * 16 + i * 14) % 44);
          ctx.fillStyle = conf >= 80 ? '#78ffe8' : '#b8e8ff';
          ctx.fillText(i % 2 === 0 ? '♪' : '♫', nx, ny);
        }
        // Subtle musical confidence bar
        ctx.fillStyle = '#1e1b2e';
        ctx.fillRect(spriteX - 34, 88, 68, 5);
        ctx.fillStyle = conf >= 80 ? '#5ef5d8' : '#6cb4ff';
        ctx.fillRect(spriteX - 34, 88, Math.round((conf / 100) * 68), 5);
        ctx.strokeStyle = '#a8cfff';
        ctx.lineWidth = 1;
        ctx.strokeRect(spriteX - 34, 88, 68, 5);
        ctx.restore();
      }
      if (b.duo) {
        // Individual partner HP & status bars above the battle box
        const drawDuoBar = (
          bx: number,
          name: string,
          hp: number,
          maxHp: number,
          gone: boolean,
          spared: boolean,
          ready: boolean,
          targeted: boolean
        ) => {
          ctx.fillStyle = gone ? '#665e73' : ready ? '#ffe44d' : targeted ? '#5ee6ff' : '#ffffff';
          ctx.font = 'bold 6px monospace';
          const tag = gone ? (spared ? 'POUP.' : 'KO') : ready ? `${name}*` : name;
          ctx.fillText(targeted && !gone ? `►${tag}` : tag, bx, 93);
          ctx.fillStyle = '#33202a';
          ctx.fillRect(bx, 95, 68, 4);
          if (!gone) {
            ctx.fillStyle = ready ? '#ffe44d' : '#44e064';
            ctx.fillRect(bx, 95, Math.max(1, Math.round((hp / maxHp) * 68)), 4);
          }
        };
        drawDuoBar(38, b.duo.nameA, b.duo.hpA, b.duo.maxHpA, b.duo.sparedA || b.duo.defeatedA, b.duo.sparedA, b.duo.spareableA, b.duo.targetIdx === 0);
        drawDuoBar(214, b.duo.nameB, b.duo.hpB, b.duo.maxHpB, b.duo.sparedB || b.duo.defeatedB, b.duo.sparedB, b.duo.spareableB, b.duo.targetIdx === 1);
        if (b.duo.partnerSpeech && b.duo.partnerSpeechTimer && b.duo.partnerSpeechTimer > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(198, 28, 114, 18);
          ctx.strokeStyle = '#0d0812';
          ctx.lineWidth = 1;
          ctx.strokeRect(198, 28, 114, 18);
          ctx.fillStyle = '#0d0812';
          ctx.font = 'bold 6px monospace';
          ctx.fillText(b.duo.partnerSpeech, 203, 39);
        }
      }
      ctx.restore();
      if (intro < 1 && b.enemyId.endsWith('_boss')) {
        ctx.fillStyle = `rgba(255,255,255,${(1 - intro) * 0.5})`;
        ctx.fillRect(0, 0, 320, 100);
      }

      // Escudo da alma verde + telegráficos direcionais para lanças prestes a chegar.
      if (b.greenTurn && b.subPhase === 'dodge') {
        ctx.save();
        const sd = b.shield ?? 'up';
        ctx.fillStyle = '#4cff6a';
        if (sd === 'up' || sd === 'down') ctx.fillRect(b.soulX - 9, b.soulY + (sd === 'up' ? -14 : 12), 18, 3);
        else ctx.fillRect(b.soulX + (sd === 'left' ? -14 : 12), b.soulY - 9, 3, 18);
        // Telegraph warning ticks for incoming green-soul spears before launch
        for (const bul of b.bullets) {
          if (!(bul as { green?: boolean }).green) continue;
          const delay = bul.delay ?? 0;
          if (bul.age >= delay || delay - bul.age > 0.45) continue;
          const dir = (bul as { arrowDir?: 'up' | 'down' | 'left' | 'right' }).arrowDir;
          const blink = Math.floor(this.totalTime * 18) % 2 === 0;
          ctx.fillStyle = blink ? '#ffe44d' : '#4cff6a';
          if (dir === 'up') ctx.fillRect(b.soulX - 3, b.soulY - 24, 6, 3);
          else if (dir === 'down') ctx.fillRect(b.soulX - 3, b.soulY + 21, 6, 3);
          else if (dir === 'left') ctx.fillRect(b.soulX - 24, b.soulY - 3, 3, 6);
          else if (dir === 'right') ctx.fillRect(b.soulX + 21, b.soulY - 3, 3, 6);
        }
        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4cff6a';
        ctx.fillText('ALMA VERDE: bloqueie com o escudo', 160, 99);
        ctx.restore();
      }

      // Transformação de Mettaton EX: luzes, câmera, ação, clarão rosa e apresentação.
      if (b.subPhase === 'transform' && b.transformKind === 'ex') {
        const t = b.transformTimer ?? 0;
        ctx.save();
        ctx.fillStyle = `rgba(20,0,30,${Math.min(0.75, t * 0.5)})`;
        ctx.fillRect(0, 0, 320, 100);
        if (t > 2.2 && t < 3.5) { ctx.fillStyle = `rgba(255,79,168,${(t - 2.2) * 0.3})`; ctx.fillRect(0, 0, 320, 100); }
        if (t >= 3.5 && t < 4.1) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - 3.5) / 0.6})`; ctx.fillRect(0, 0, 320, 240); }
        for (let k = 0; k < 12; k++) { ctx.fillStyle = '#ffe04a'; ctx.fillRect(20 + ((k * 27 + t * 60) % 280), 8 + ((k * 13 + t * 30) % 70), 2, 2); }
        ctx.font = '8px monospace'; ctx.textAlign = 'center';
        const line = t < 0.8 ? '' : t < 1.6 ? '"Querida plateia... a hora chegou!"' : t < 2.6 ? '"LUZES!"' : t < 3.5 ? '"CÂMERA!"' : t < 4.6 ? 'METTATON EX' : '"AÇÃO! Entretenha-me, humana!"';
        ctx.fillStyle = t >= 3.5 ? '#ff4fa8' : '#ffffff';
        ctx.fillText(line, 160, 94);
        ctx.restore();
      }

      // Mini cutscene de transformação: pausa, falas, clarão dourado e revelação.
      if (b.subPhase === 'transform' && b.transformKind !== 'ex') {
        const t = b.transformTimer ?? 0;
        ctx.save();
        ctx.fillStyle = `rgba(0,0,0,${Math.min(0.7, t * 0.4)})`;
        ctx.fillRect(0, 0, 320, 100);
        if (t > 2.2 && t < 3.6) { ctx.fillStyle = `rgba(255,210,58,${(t - 2.2) * 0.25})`; ctx.fillRect(0, 0, 320, 100); }
        if (t >= 3.6 && t < 4.3) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - 3.6) / 0.7})`; ctx.fillRect(0, 0, 320, 240); }
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        const line = t < 1 ? '' : t < 2.2 ? '"Não... eu não posso cair aqui."' : t < 3.6 ? '"Se eu cair, eles serão os próximos!"' : t < 4.6 ? 'UNDYNE THE UNDYING' : '"Essa luta ainda NÃO terminou, humana!"';
        ctx.fillStyle = t >= 3.6 ? '#ffd23a' : '#ffffff';
        ctx.fillText(line, 160, 94);
        if (t >= 1) drawFighterPortrait(ctx, t >= 3.6 ? 'undyne_undying' : 'undyne_determined', 14, 28);
        ctx.restore();
      }

      // Abertura do confronto conforme a rota.
      const opening = b.subPhase === 'menu' && !b.turnNumber ? encounterLine(b.enemyId, this.flags, routeTone(this.flags)) : null;
      if (opening) {
        ctx.save();
        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(160 - ctx.measureText(opening).width / 2 - 4, 92, ctx.measureText(opening).width + 8, 10);
        ctx.fillStyle = '#ffe44d';
        ctx.fillText(opening, 160, 99);
        ctx.restore();
      }

      // Enemy nameplate + Spareable / Act 5 status indicator
      if (b.enemyId !== 'flowey_tutorial') {
        ctx.font = 'bold 8px monospace';
        const label = isSpareable ? `${def.name} [POUPÁVEL]` : def.name;
        ctx.fillStyle = isSpareable ? '#ffe44d' : '#c8bdd9';
        ctx.fillText(label, 20, 16);
      }
      if (b.enemyId === 'blue_boss') {
        ctx.fillStyle = b.blueRound > BLUE_TOTAL_ROUNDS ? '#ffe44d' : '#38b6ff';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(
          b.blueRound > BLUE_TOTAL_ROUNDS ? 'EXAUSTO!' : `TURNO: ${b.blueRound}/${BLUE_TOTAL_ROUNDS}`,
          228,
          16
        );
      } else if (b.enemyId === 'omega_flowey_boss') {
        ctx.fillStyle = '#44e064';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`ALMAS: ${b.omegaHelpUsed}/4`, 238, 16);
      } else if (b.enemyId === 'asriel_boss') {
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(
          b.asrielPhase >= 3 ? `SALVOS: ${[1, 2, 4, 8].filter((m) => (b.asrielSavedMask & m) !== 0).length}/4` : `FASE ${b.asrielPhase}`,
          236,
          16
        );
      }
      if (b.enemyId === 'zack_boss' && b.zackV33) {
        const totalRounds = b.zackV33.isGenocide ? 14 : 12;
        const shownRound = Math.min(totalRounds, b.zackV33.roundIndex + 1);
        ctx.fillStyle = b.zackV33.isGenocide ? '#ff7a6b' : '#38b6ff';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`ROUND ${shownRound}/${totalRounds}`, 232, 16);
      }
      // V4.0 Choreographed Genocide overlays (hallucination, falling scarf, fading determination/flames)
      if (b.subPhase === 'blue_finisher_ending') {
        const line = b.genocideSeqLines?.[b.genocideSeqIndex ?? 0];
        const showZack =
          line &&
          (line.phase === 'hallucination_appear' ||
            line.phase === 'hallucination_hold' ||
            line.phase === 'reach' ||
            line.phase === 'hallucination_fade');
        if (showZack) {
          const alpha =
            line.phase === 'hallucination_fade'
              ? Math.max(0.06, 0.36 - (b.genocideSeqTimer ?? 0) * 0.28)
              : 0.26 + Math.sin(this.totalTime * 3) * 0.08;
          ctx.save();
          ctx.globalAlpha = alpha;
          drawBattleSprite(ctx, 'zack_boss', 216, 50, this.totalTime, 0, false, 'happy');
          ctx.restore();
        }
      } else if (b.subPhase === 'zack_death_anim') {
        const sy = 56 + (b.zackDeathScarfY ?? 0);
        const sx = 160 + Math.sin(this.totalTime * 4) * 5;
        ctx.save();
        ctx.fillStyle = '#e63946';
        ctx.fillRect(Math.round(sx - 8), Math.round(sy), 16, 4);
        ctx.fillRect(Math.round(sx + 4), Math.round(sy + 4), 4, 8);
        ctx.restore();
      } else if (b.subPhase === 'toriel_death_seq') {
        const line = b.genocideSeqLines?.[b.genocideSeqIndex ?? 0];
        if (line?.phase === 'fade_magic' || line?.phase === 'dissolve') {
          ctx.save();
          ctx.fillStyle = `rgba(255, 190, 90, ${Math.max(0.04, 0.28 - (b.genocideSeqTimer ?? 0) * 0.14)})`;
          ctx.beginPath();
          ctx.arc(160, 52, 24 + Math.sin(this.totalTime * 5) * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (b.subPhase === 'undyne_death_seq') {
        const line = b.genocideSeqLines?.[b.genocideSeqIndex ?? 0];
        ctx.save();
        ctx.fillStyle =
          line?.phase === 'dissolve'
            ? 'rgba(255, 255, 255, 0.18)'
            : 'rgba(110, 245, 255, 0.16)';
        ctx.beginPath();
        ctx.arc(160, 50, 26 + Math.sin(this.totalTime * 4) * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (b.enemyId === 'mettaton_boss') {
        const shownEx = b.exDisplayedRatings ?? b.exRatings;
        ctx.fillStyle = '#ff66b2';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(`IBOPE: ${b.exMode ? shownEx : b.ratings + '%'}`, 230, 16);
        ctx.fillStyle = '#2b1929';
        ctx.fillRect(230, 20, 70, 5);
        ctx.fillStyle = (b.exMode ? shownEx >= 10000 : b.ratings >= 100) ? '#ffe44d' : '#ff66b2';
        ctx.fillRect(230, 20, Math.round((b.exMode ? Math.min(1, shownEx / 10000) : Math.min(100, b.ratings) / 100) * 70), 5);
      }
    }

    // Enemy HP bar when hurt
    if (b.enemyHp < b.enemyMaxHp && b.enemyId !== 'flowey_tutorial') {
      const barW = 84;
      ctx.fillStyle = '#333';
      ctx.fillRect(160 - barW / 2, 86, barW, 5);
      ctx.fillStyle = '#44e064';
      ctx.fillRect(160 - barW / 2, 86, Math.round((b.enemyHp / b.enemyMaxHp) * barW), 5);
    }

    // Soft heal/spare sparkles
    if (this.battleSparkleTimer > 0) {
      const p = 1 - this.battleSparkleTimer / 0.65;
      for (let i = 0; i < 6; i++) {
        const sx = 144 + i * 8 + Math.sin(this.totalTime * 10 + i) * 3;
        const sy = 194 - Math.round(p * 22) - (i % 2) * 5;
        ctx.fillStyle = i % 2 === 0 ? '#44e064' : '#ffe44d';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // Enemy speech bubble (including live interruption speech in Zack Round 9)
    if (
      (b.subPhase === 'enemy_speech' ||
        (b.enemyId === 'zack_boss' && b.zackV33?.interruptedThisRound)) &&
      b.enemySpeech
    ) {
      const bubbleX = 194;
      const bubbleW = 116;
      const fontSize = 7;
      const lineH = 9;
      const lines = this.computeWrappedLines(ctx, b.enemySpeech, bubbleW - 12, fontSize);
      const bubbleH = Math.max(46, Math.min(84, 12 + lines.length * lineH));
      const bubbleY = Math.max(12, Math.min(22, 100 - bubbleH));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);
      ctx.fillStyle = '#08060c';
      this.drawWrappedText(
        ctx,
        b.enemySpeech,
        bubbleX + 6,
        bubbleY + 11,
        bubbleW - 12,
        lineH,
        '#08060c',
        fontSize
      );
    }

    // Battle Box
    const isDodge = b.subPhase === 'dodge';
    const isWideShow = b.subPhase === 'show_cooking' || b.subPhase === 'show_news' || b.subPhase === 'show_musical';
    const box = isDodge
      ? b.enemyId === 'blue_boss'
        ? b.blueBox
        : b.enemyId === 'zack_boss' && b.zackV33
        ? b.zackV33.currentArena
        : { x: 102, y: 104, w: 116, h: 84 }
      : isWideShow
      ? { x: 40, y: 102, w: 240, h: 86 }
      : { x: 20, y: 106, w: 280, h: 78 };

    ctx.fillStyle = '#08060c';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle =
      b.soulMode === 'purple' && isDodge
        ? '#c84bff'
        : ((b.enemyId === 'blue_boss' && b.blueSoulMode === 'blue') || b.soulMode === 'blue') && isDodge
        ? '#2f5bff'
        : '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    if (b.subPhase === 'menu') {
      this.drawWrappedText(ctx, b.flavorText, box.x + 12, box.y + 22, box.w - 24, 12, '#ffffff', 9);
    } else if (b.subPhase === 'zack_capture' && b.zackV33) {
      const zrt = b.zackV33;
      const capCount = Number(this.flags.zackCaptures ?? 0);
      if (!zrt.captureOptionsOpen) {
        const line = zrt.captureActiveLines[zrt.captureDialogueIndex] ?? '';
        this.drawWrappedText(ctx, line, box.x + 12, box.y + 20, box.w - 24, 12, '#ffffff', 8.5);
        if (Math.sin(this.totalTime * 6) > -0.2) {
          ctx.fillStyle = '#ffe44d';
          ctx.font = '8px monospace';
          ctx.fillText('▼', box.x + box.w - 14, box.y + box.h - 8);
        }
      } else {
        ctx.fillStyle = '#38b6ff';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`CAPTURADA (${capCount}x) — O QUE DESEJA FAZER?`, box.x + 12, box.y + 15);
        const choices = getZackCaptureChoices(capCount);
        choices.forEach((ch, idx) => {
          const cy = box.y + 32 + idx * 17;
          if (idx === zrt.captureChoiceIdx) drawSoul(ctx, box.x + 18, cy - 3, '#ff2233');
          ctx.fillStyle = idx === zrt.captureChoiceIdx ? '#ffe44d' : '#ffffff';
          ctx.font = '8px monospace';
          ctx.fillText(`* ${ch.label}`, box.x + 28, cy);
        });
      }
    } else if (
      b.subPhase === 'zack_false_mercy' ||
      b.subPhase === 'zack_false_mercy_hope' ||
      b.subPhase === 'zack_death_anim' ||
      b.subPhase === 'toriel_death_seq' ||
      b.subPhase === 'undyne_death_seq' ||
      b.subPhase === 'blue_finisher_ending'
    ) {
      const seqLines = b.genocideSeqLines ?? [];
      const cur = seqLines[b.genocideSeqIndex ?? 0];
      if (b.subPhase === 'zack_false_mercy' && b.zackFalseMercyMenuOpen) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 7px monospace';
        ctx.fillText('ZACK ABAIXOU A GUARDA — O QUE FAZER?', box.x + 12, box.y + 18);
        const opts = ['FIGHT', 'MERCY'];
        opts.forEach((lbl, idx) => {
          const ox = box.x + 56 + idx * 104;
          const oy = box.y + 46;
          if ((b.zackFalseMercyChoiceIdx ?? 0) === idx) drawSoul(ctx, ox - 12, oy - 3, '#ff2233');
          ctx.fillStyle = (b.zackFalseMercyChoiceIdx ?? 0) === idx ? '#ffe44d' : '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(lbl, ox, oy);
        });
      } else if (cur) {
        const speakerTag = cur.speaker && cur.speaker !== 'Narrator' ? `${cur.speaker}: ` : '';
        this.drawWrappedText(ctx, `${speakerTag}${cur.text}`, box.x + 12, box.y + 22, box.w - 24, 12, '#ffffff', 8.8);
        if (Math.sin(this.totalTime * 6) > -0.2) {
          ctx.fillStyle = '#ffe44d';
          ctx.font = '8px monospace';
          ctx.fillText('▼', box.x + box.w - 14, box.y + box.h - 8);
        }
      }
    } else if (b.subPhase === 'message' || b.subPhase === 'end_wait') {
      this.drawWrappedText(ctx, b.messageText, box.x + 12, box.y + 22, box.w - 24, 12, '#ffffff', 9);
      if (Math.sin(this.totalTime * 6) > -0.2) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = '8px monospace';
        ctx.fillText('▼', box.x + box.w - 14, box.y + box.h - 8);
      }
    } else if (b.subPhase === 'show_quiz') {
      const q = QUIZ_QUESTIONS[b.quizIndex] ?? QUIZ_QUESTIONS[0];
      if (b.quizFeedbackTimer > 0) {
        this.drawWrappedText(ctx, b.quizFeedback, box.x + 14, box.y + 28, box.w - 28, 12, '#ffe44d', 9);
      } else {
        this.drawWrappedText(ctx, q.prompt, box.x + 10, box.y + 15, box.w - 50, 10, '#ffffff', 8);
        ctx.fillStyle = '#ff66b2';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(`${Math.ceil(b.quizTimer)}s`, box.x + box.w - 30, box.y + 16);
        q.options.forEach((opt, idx) => {
          const qx = box.x + 12 + (idx % 2) * 136;
          const qy = box.y + 44 + Math.floor(idx / 2) * 16;
          if (idx === b.quizOptionIdx) drawSoul(ctx, qx, qy - 3, '#ff2233');
          ctx.fillStyle = idx === b.quizOptionIdx ? '#ffe44d' : '#ffffff';
          ctx.font = '8px monospace';
          ctx.fillText(opt, qx + 10, qy);
        });
        const isGenoQuiz = routeTone(this.flags) === 'genocide';
        ctx.fillStyle = isGenoQuiz ? '#ff6677' : '#5cf2ff';
        ctx.font = '7px monospace';
        ctx.fillText(
          isGenoQuiz ? '[SINAL DE AJUDA DA ALPHYS INTERROMPIDO]' : q.hint,
          box.x + 12,
          box.y + box.h - 6
        );
      }
    } else if (b.subPhase === 'show_cooking') {
      const stage = b.cookingStage ?? 1;
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(`ETAPA ${stage}/3  PTS: ${b.cookingScore}/16`, box.x + 8, box.y + 12);
      if ((b.cookingCombo ?? 0) >= 2 && stage !== 2) {
        ctx.fillStyle = '#ff66b2';
        ctx.fillText(`x${b.cookingCombo}`, box.x + 148, box.y + 12);
      }
      ctx.fillStyle = '#ffe44d';
      ctx.fillText(`${b.cookingTimer.toFixed(1)}s`, box.x + box.w - 30, box.y + 12);
      if ((b.cookingFeedbackTimer ?? 0) > 0 && b.cookingFeedback) {
        ctx.fillStyle = '#f2e8ff';
        ctx.font = '6px monospace';
        ctx.fillText(b.cookingFeedback, box.x + 8, box.y + 22);
      }
      if (stage === 2) {
        // Medidor de temperatura do forno com zona dourada e ponteiro móvel
        const gx = box.x + 28;
        const gy = box.y + 42;
        const gw = box.w - 56;
        const gh = 14;
        ctx.fillStyle = '#26182c';
        ctx.fillRect(gx, gy, gw, gh);
        const zMin = b.cookingTargetMin ?? 0.36;
        const zMax = b.cookingTargetMax ?? 0.64;
        ctx.fillStyle = '#ffe44d';
        ctx.fillRect(Math.round(gx + zMin * gw), gy, Math.round((zMax - zMin) * gw), gh);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(gx, gy, gw, gh);
        const nx = Math.round(gx + (b.cookingNeedle ?? 0.2) * gw);
        ctx.fillStyle = '#ff3366';
        ctx.fillRect(nx - 2, gy - 4, 4, gh + 8);
        ctx.fillStyle = '#5cf2ff';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`ACERTOS NO FORNO: ${b.cookingHeatHits ?? 0}/3   [Z / Clique]`, gx + 10, gy + 28);
      } else {
        // Player catcher tray + mini heart
        ctx.fillStyle = stage === 3 ? '#ff66b2' : '#ffffff';
        ctx.fillRect(Math.round(b.cookingPlayerX - 18), 174, 36, 4);
        drawSoul(ctx, b.cookingPlayerX, 169, '#ff2233');
        // Falling ingredients, golden bonuses & sparks
        for (const item of b.cookingItems) {
          ctx.fillStyle = item.kind === 'bonus' ? '#ff66d9' : item.good ? '#ffe44d' : '#ff4444';
          ctx.fillRect(Math.round(item.x - 6), Math.round(item.y - 5), 12, 10);
          if (item.kind === 'bonus') {
            ctx.strokeStyle = '#ffffff';
            ctx.strokeRect(Math.round(item.x - 6), Math.round(item.y - 5), 12, 10);
          }
          ctx.fillStyle = '#08060c';
          ctx.font = 'bold 6px monospace';
          ctx.fillText(item.kind === 'bonus' ? '★' : item.good ? '+' : '!', Math.round(item.x - 2), Math.round(item.y + 2));
        }
      }
    } else if (b.subPhase === 'show_news') {
      const realTotal = b.newsBombs.filter((bm) => bm.kind !== 'decoy').length;
      const realDone = b.newsBombs.filter((bm) => bm.kind !== 'decoy' && bm.defused && !bm.triggered).length;
      ctx.fillStyle = '#ff66b2';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(`ONDA ${b.newsWave ?? 1}/2  BOMBAS: ${realDone}/${realTotal} [Z]`, box.x + 8, box.y + 12);
      ctx.fillStyle = '#ffe44d';
      ctx.fillText(`${b.newsTimer.toFixed(1)}s`, box.x + box.w - 30, box.y + 12);
      if ((b.newsFeedbackTimer ?? 0) > 0 && b.newsFeedback) {
        ctx.fillStyle = '#ffe44d';
        ctx.font = '6px monospace';
        ctx.fillText(b.newsFeedback, box.x + 8, box.y + 22);
      }
      b.newsBombs.forEach((bomb, idx) => {
        const isUrgent = bomb.kind === 'urgent';
        const isDecoy = bomb.kind === 'decoy';
        const isPair = bomb.kind === 'pair';
        const isSelected = b.newsPairFirst === idx;
        if (!bomb.defused && isUrgent) {
          const pulse = 10 + Math.abs(Math.sin(this.totalTime * 16)) * 5;
          ctx.strokeStyle = 'rgba(255,51,68,0.65)';
          ctx.strokeRect(Math.round(bomb.x - pulse), Math.round(bomb.y - pulse), Math.round(pulse * 2), Math.round(pulse * 2));
        }
        if (isSelected) {
          ctx.strokeStyle = '#5cf2ff';
          ctx.strokeRect(Math.round(bomb.x - 11), Math.round(bomb.y - 11), 22, 22);
        }
        const blinkRate = isUrgent ? 24 : 11;
        ctx.fillStyle = bomb.defused
          ? bomb.triggered ? '#555555' : '#44e064'
          : isDecoy
          ? '#a985ff'
          : isPair
          ? '#ffe44d'
          : Math.sin(this.totalTime * blinkRate) > 0
          ? '#ff3344'
          : '#ff9632';
        ctx.fillRect(Math.round(bomb.x - 8), Math.round(bomb.y - 8), 16, 16);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(bomb.x - 8), Math.round(bomb.y - 8), 16, 16);
        ctx.fillStyle = '#08060c';
        ctx.font = 'bold 6px monospace';
        const txt = bomb.defused
          ? bomb.triggered ? 'XX' : 'OK'
          : isUrgent && bomb.fuseTimer !== undefined
          ? `${Math.ceil(bomb.fuseTimer)}`
          : bomb.label;
        ctx.fillText(txt, Math.round(bomb.x - (txt.length > 1 ? 5 : 2)), Math.round(bomb.y + 2));
      });
      drawSoul(ctx, b.soulX, b.soulY, '#ff2233');
    } else if (b.subPhase === 'show_musical' && b.musicalState) {
      const ms = b.musicalState;
      // Sweeping stage spotlights
      const sweep = Math.sin(this.totalTime * 2.2) * 28;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 92, 184, 0.14)';
      ctx.beginPath();
      ctx.moveTo(70 + sweep, box.y);
      ctx.lineTo(120 + sweep, box.y + box.h);
      ctx.lineTo(35 + sweep, box.y + box.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(94, 242, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(250 - sweep, box.y);
      ctx.lineTo(285 - sweep, box.y + box.h);
      ctx.lineTo(200 - sweep, box.y + box.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ff66d9';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(`ATO ${ms.round + 1}/3  PLATEIA: ${ms.crowd}%  PTS: ${ms.score}`, box.x + 10, box.y + 13);
      ctx.fillStyle = '#ffe44d';
      ctx.font = '7px monospace';
      ctx.fillText(ms.feedback, box.x + 10, box.y + 24);
      // Sequence progress dots
      for (let d = 0; d < ms.sequence.length; d++) {
        const done = ms.phase === 'round_clear' || (ms.phase === 'input' && d < ms.inputIdx);
        const cur = ms.phase === 'demo' && d === ms.demoIdx;
        ctx.fillStyle = done ? '#64ff9e' : cur ? '#ffe84d' : '#4a3a5c';
        ctx.fillRect(box.x + box.w - 10 - (ms.sequence.length - d) * 8, box.y + 7, 5, 5);
      }
      for (let i = 0; i < 4; i++) {
        const col = MUSICAL_COLOR_HEX[MUSICAL_COLORS[i]];
        const tx = 56 + i * 54;
        const ty = 132;
        const lit = ms.activeTile === i;
        ctx.fillStyle = lit ? col.lit : col.base;
        ctx.fillRect(tx, ty, 46, 40);
        ctx.strokeStyle = ms.cursor === i && ms.phase === 'input' ? '#ffffff' : '#241a2e';
        ctx.lineWidth = ms.cursor === i && ms.phase === 'input' ? 2 : 1;
        ctx.strokeRect(tx, ty, 46, 40);
        ctx.fillStyle = lit ? '#08060c' : '#f4eefe';
        ctx.font = 'bold 6px monospace';
        ctx.fillText(col.label, tx + 8, ty + 23);
      }
      ctx.fillStyle = '#c8bedd';
      ctx.font = '6px monospace';
      ctx.fillText(
        ms.phase === 'input' ? '[←/→ + Z] ou toque no painel colorido!' : 'Observe a sequência de luzes...',
        box.x + 10,
        box.y + box.h - 5
      );
    } else if (b.subPhase === 'fight_target') {
      ctx.strokeStyle = '#706a7a';
      ctx.strokeRect(box.x + 16, box.y + 12, box.w - 32, box.h - 24);
      ctx.fillStyle = '#2e2638';
      ctx.fillRect(box.x + box.w / 2 - 14, box.y + 14, 28, box.h - 28);
      if (b.duo) {
        const tgtName = b.duo.targetIdx === 0 ? b.duo.nameA : b.duo.nameB;
        const tgtHp = b.duo.targetIdx === 0 ? b.duo.hpA : b.duo.hpB;
        const tgtMax = b.duo.targetIdx === 0 ? b.duo.maxHpA : b.duo.maxHpB;
        ctx.fillStyle = '#ffe44d';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(`◄ ALVO: ${tgtName} (${tgtHp}/${tgtMax}) ►  [←/→]`, box.x + 18, box.y + 9);
      }
      const cursorX = box.x + 18 + b.targetCursor * (box.w - 36);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cursorX) - 2, box.y + 10, 4, box.h - 20);
    } else if (b.subPhase === 'fight_anim') {
      drawBattleSlashEffect(
        ctx,
        160,
        56,
        b.slashTimer,
        b.lastDamage,
        b.enemyId === 'blue_boss' && b.lastDamage === 0 ? 'ERROU' : undefined
      );
    } else if (b.subPhase === 'act_list') {
      const visibleActs = this.getVisibleBattleActs(b);
      visibleActs.forEach((act, idx) => {
        const ax = box.x + 14 + (idx % 2) * 136;
        const ay = box.y + 22 + Math.floor(idx / 2) * 18;
        if (idx === b.subIdx) drawSoul(ctx, ax, ay - 3, '#ff2233');
        ctx.fillStyle = idx === b.subIdx ? '#ffe44d' : '#ffffff';
        ctx.font = '8px monospace';
        ctx.fillText(`* ${act.name}`, ax + 9, ay);
      });
    } else if (b.subPhase === 'item_list') {
      if (this.inventory.length === 0) {
        ctx.fillStyle = '#8a8296';
        ctx.font = '9px monospace';
        ctx.fillText('* Você não possui itens no momento.', box.x + 16, box.y + 26);
      } else {
        this.inventory.slice(0, 8).forEach((itemId, idx) => {
          const item = ITEMS[itemId];
          const ix = box.x + 18 + (idx % 2) * 134;
          const iy = box.y + 18 + Math.floor(idx / 2) * 14;
          if (idx === b.subIdx) drawSoul(ctx, ix, iy - 3, '#ff2233');
          ctx.fillStyle = idx === b.subIdx ? '#ffe44d' : '#ffffff';
          ctx.font = '8px monospace';
          ctx.fillText(item?.shortName ?? itemId, ix + 10, iy);
        });
        const sel = ITEMS[this.inventory[b.subIdx]];
        if (sel) {
          const effectLabel =
            sel.type === 'heal'
              ? `+${sel.healAmount ?? 0} HP`
              : sel.type === 'weapon'
              ? `ATK +${sel.atkBonus ?? 0}`
              : `DEF +${sel.defBonus ?? 0}`;
          ctx.fillStyle = '#c8bdd9';
          ctx.font = '7px monospace';
          ctx.fillText(effectLabel, box.x + box.w - 50, box.y + box.h - 6);
        }
      }
    } else if (b.subPhase === 'mercy_list') {
      if (b.duo) {
        const rows: Array<{ label: string; color: string }> = [];
        if (!b.duo.sparedA && !b.duo.defeatedA) {
          rows.push({
            label: `* Poupar (${b.duo.nameA})`,
            color: b.duo.spareableA ? '#ffe44d' : '#ffffff',
          });
        }
        if (!b.duo.sparedB && !b.duo.defeatedB) {
          rows.push({
            label: `* Poupar (${b.duo.nameB})`,
            color: b.duo.spareableB ? '#ffe44d' : '#ffffff',
          });
        }
        if (def.fleeable) {
          rows.push({ label: '* Fugir', color: '#ffffff' });
        }
        rows.forEach((r, idx) => {
          const ry = box.y + 20 + idx * 16;
          if (idx === b.subIdx) drawSoul(ctx, box.x + 20, ry - 3, '#ff2233');
          ctx.fillStyle = idx === b.subIdx && r.color === '#ffffff' ? '#ffe44d' : r.color;
          ctx.font = '8px monospace';
          ctx.fillText(r.label, box.x + 30, ry);
        });
      } else {
        const spareColor = b.mercyDestroyed ? '#662832' : isSpareable ? '#ffe44d' : '#ffffff';
        if (b.subIdx === 0) drawSoul(ctx, box.x + 20, box.y + 22, '#ff2233');
        ctx.fillStyle = spareColor;
        ctx.font = '9px monospace';
        ctx.fillText(
          b.mercyDestroyed ? '* [POUPAR DESTRUÍDO]' : `* Poupar (${def.name})`,
          box.x + 30,
          box.y + 25
        );

        if (def.fleeable) {
          if (b.subIdx === 1) drawSoul(ctx, box.x + 20, box.y + 44, '#ff2233');
          ctx.fillStyle = b.subIdx === 1 ? '#ffe44d' : '#ffffff';
          ctx.fillText('* Fugir', box.x + 30, box.y + 47);
        }
      }
    } else if (isDodge) {
      if (b.enemyId === 'blue_boss' && b.bluePm) {
        ctx.font = 'bold 7px monospace';
        if (b.blueSoulMode === 'blue') {
          ctx.fillStyle = '#38b6ff';
          ctx.fillText('ALMA AZUL: ▲/Z PULA', 216, 26);
        } else {
          ctx.fillStyle = '#c8bdd9';
          ctx.fillText('X/SHIFT: FOCO', 228, 26);
        }
        b.bluePm.draw(ctx, box);
        const blinkHideBlue = b.invulnTimer > 0 && Math.floor(b.invulnTimer * 36) % 2 === 0;
        if (!blinkHideBlue) {
          drawSoul(ctx, b.blueSoul.x, b.blueSoul.y, b.blueSoulMode === 'blue' ? '#2f5bff' : '#ff2233');
        }
        if (b.blueFlashAlpha > 0) {
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.6, b.blueFlashAlpha * 0.5)})`;
          ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        }
      } else {
        const hasBlueRule = b.bullets.some((bul) => bul.rule === 'blue');
        const hasOrangeRule = b.bullets.some((bul) => bul.rule === 'orange');
        let hintY = b.enemyId === 'mettaton_boss' ? 32 : 16;
        if (hasBlueRule || hasOrangeRule || b.soulMode === 'blue') {
          ctx.font = 'bold 7px monospace';
          if (hasBlueRule) {
            ctx.fillStyle = '#38b6ff';
            ctx.fillText('AZUL = PARE', 236, hintY);
            hintY += 10;
          }
          if (hasOrangeRule) {
            ctx.fillStyle = '#ff9632';
            ctx.fillText('LARANJA = MOVA', 236, hintY);
            hintY += 10;
          }
          if (b.soulMode === 'blue') {
            ctx.fillStyle = '#5ca4ff';
            ctx.fillText('▲/Z: PULA', 236, hintY);
            hintY += 10;
          }
        } else if (b.soulMode === 'purple') {
          ctx.font = 'bold 7px monospace';
          ctx.fillStyle = '#c84bff';
          ctx.fillText('TEIAS: ▲/▼ TROCA LINHA', 216, hintY);
          hintY += 10;
          if (b.enemyId === 'muffet_boss') {
            const signLabels = ['ARANHAS!', 'CROISSANTS!', 'HORA DO MASCOTE!', 'ROSQUINHAS!', 'ENXAME DE TEIA!'];
            const signText = signLabels[b.turnNumber % 5];
            ctx.fillStyle = b.turnNumber % 5 === 2 ? '#ff52b8' : '#ffe44d';
            ctx.fillText(signText, 216, hintY);
            hintY += 10;
          }
        } else if (b.soulMode === 'yellow') {
          ctx.font = 'bold 7px monospace';
          ctx.fillStyle = '#ffe44d';
          ctx.fillText('[Z] ATIRA NAS BOMBAS', 216, Math.max(36, hintY));
          hintY = Math.max(36, hintY) + 10;
        }
      if (b.activeGravityPull) {
        ctx.font = 'bold 7px monospace';
        ctx.fillStyle = '#5cf2ff';
        const gLabel = b.activeGravityPull.gy > 0 ? 'GRAVIDADE ▼' : 'GRAVIDADE ◄';
        ctx.fillText(gLabel, 234, Math.max(28, hintY));
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
      ctx.clip();

      if (b.activeGravityPull) {
        ctx.fillStyle = 'rgba(56, 182, 255, 0.08)';
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.fillStyle = 'rgba(92, 242, 255, 0.35)';
        ctx.font = 'bold 9px monospace';
        const arrow = b.activeGravityPull.gy > 0 ? '↓' : '←';
        ctx.fillText(arrow, box.x + 8, box.y + 16);
        ctx.fillText(arrow, box.x + box.w - 16, box.y + box.h - 8);
      }

      if (b.soulMode === 'purple') {
        ctx.strokeStyle = '#73299e';
        ctx.lineWidth = 1.5;
        for (const ly of [box.y + 18, box.y + box.h / 2, box.y + box.h - 18]) {
          ctx.beginPath();
          ctx.moveTo(box.x, ly);
          ctx.lineTo(box.x + box.w, ly);
          ctx.stroke();
        }
      }

      for (const shot of b.playerShots) {
        ctx.fillStyle = '#ffe44d';
        ctx.fillRect(Math.round(shot.x - 1), Math.round(shot.y - 4), 3, 7);
      }

      // Fala de fase do chefe (Zack V3.3 usa falas próprias em enemy_speech/interrupção).
      const said = b.enemyId === 'zack_boss' ? null : bossLine(b.enemyId, b.turnNumber, routeTone(this.flags));
      if (said && b.subPhase === 'dodge' && b.dodgeTimer > 2) {
        ctx.save();
        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        const width = ctx.measureText(said.text).width + 8;
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(160 - width / 2, 92, width, 10);
        ctx.fillStyle = ['#ffffff', '#ffe44d', '#ff7a6b'][said.phase];
        ctx.fillText(said.text, 160, 99);
        ctx.restore();
      }

      // Mudança de fase do chefe: moldura na cor da nova fala.
      if (said && said.phase > 0 && b.turnNumber % 3 === 0 && b.subPhase === 'dodge' && b.dodgeTimer > 3.3) {
        ctx.strokeStyle = said.phase === 1 ? '#ffe44d' : '#ff7a6b';
        ctx.lineWidth = 1 + (b.dodgeTimer - 3.3) * 8;
        ctx.strokeRect(4, 4, 312, 232);
        ctx.lineWidth = 1;
      }
      // Anel fino ao surgir e ao sumir cada projétil; faíscas na alma quando há dano.
      for (const bul of b.bullets) {
        const born = bul.age - (bul.delay ?? 0);
        const left = bul.maxAge - bul.age;
        const size = born >= 0 && born < 0.18 ? 4 + born * 40 : left > 0 && left < 0.15 ? left * 40 : 0;
        if (!size) continue;
        ctx.strokeStyle = bul.color ?? '#ffffff';
        ctx.beginPath();
        ctx.arc(bul.x, bul.y, size, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (b.invulnTimer > 0.75) {
        ctx.fillStyle = '#ffe44d';
        const d = 6 + (1 - Math.min(1, b.invulnTimer)) * 30;
        for (let k = 0; k < 6; k++) ctx.fillRect(b.soulX + Math.cos(k) * d, b.soulY + Math.sin(k) * d, 2, 2);
      }
      // Gravidade ativa: traços caindo na direção do puxão.
      if (b.activeGravityPull) {
        ctx.fillStyle = 'rgba(95,240,255,0.5)';
        for (let k = 0; k < 8; k++) ctx.fillRect(108 + k * 14, 108 + ((this.totalTime * 60 + k * 23) % 72), 1, 6);
      }

      // Rastro das lanças já lançadas.
      for (const bul of b.bullets) {
        if (bul.kind !== 'spear' || bul.age < (bul.delay ?? 0)) continue;
        const len = Math.hypot(bul.vx, bul.vy) || 1;
        ctx.strokeStyle = 'rgba(56,224,255,0.35)';
        ctx.beginPath();
        ctx.moveTo(bul.x, bul.y);
        ctx.lineTo(bul.x - (bul.vx / len) * 14, bul.y - (bul.vy / len) * 14);
        ctx.stroke();
      }

      // Draw bullets (including fair telegraph previews, knives, soul-shields, spears, blasters & bones)
      for (const bul of b.bullets) {
        const col = bul.color ?? '#ffffff';
        const delay = bul.delay ?? 0;

        // Fair telegraph warning before delayed projectile launches
        if (bul.age < delay) {
          const pulse = 0.35 + 0.45 * Math.abs(Math.sin(this.totalTime * 16));
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          const clampedX = Math.max(box.x + 4, Math.min(box.x + box.w - 4, bul.x));
          const clampedY = Math.max(box.y + 4, Math.min(box.y + box.h - 4, bul.y));
          if (bul.kind === 'gaster_blaster' || bul.kind === 'lightning') {
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            if (Math.abs(bul.vx) >= Math.abs(bul.vy)) {
              ctx.moveTo(box.x, clampedY);
              ctx.lineTo(box.x + box.w, clampedY);
            } else {
              ctx.moveTo(clampedX, box.y);
              ctx.lineTo(clampedX, box.y + box.h);
            }
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            ctx.beginPath();
            ctx.arc(Math.round(clampedX), Math.round(clampedY), 4, 0, Math.PI * 2);
            // Traço curto mostrando para onde o ataque vai.
            const len = Math.hypot(bul.vx, bul.vy);
            if (len > 0) {
              ctx.moveTo(clampedX, clampedY);
              ctx.lineTo(clampedX + (bul.vx / len) * 10, clampedY + (bul.vy / len) * 10);
            }
            ctx.stroke();
          }
          ctx.restore();
          continue;
        }

        ctx.fillStyle = col;
        if (bul.kind === 'shield_wall' && bul.w && bul.h) {
          const sx = Math.round(bul.x - bul.w / 2);
          const sy = Math.round(bul.y - bul.h / 2);
          ctx.fillStyle = 'rgba(56, 182, 255, 0.35)';
          ctx.fillRect(sx, sy, Math.round(bul.w), Math.round(bul.h));
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx, sy, Math.round(bul.w), Math.round(bul.h));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(bul.x - 1), Math.round(bul.y - 4), 2, 8);
        } else if (bul.shape === 'bone' && bul.w && bul.h) {
          const bx = Math.round(bul.x - bul.w / 2);
          const by = Math.round(bul.y - bul.h / 2);
          ctx.fillRect(bx, by, Math.round(bul.w), Math.round(bul.h));
          if (bul.h >= bul.w) {
            ctx.fillRect(bx - 1, by, Math.round(bul.w) + 2, 2);
            ctx.fillRect(bx - 1, by + Math.round(bul.h) - 2, Math.round(bul.w) + 2, 2);
          } else {
            ctx.fillRect(bx, by - 1, 2, Math.round(bul.h) + 2);
            ctx.fillRect(bx + Math.round(bul.w) - 2, by - 1, 2, Math.round(bul.h) + 2);
          }
        } else if (bul.kind === 'knife') {
          const ang = Math.atan2(bul.vy, bul.vx);
          ctx.save();
          ctx.translate(Math.round(bul.x), Math.round(bul.y));
          ctx.rotate(ang);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-5, -1, 4, 2);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(-1, -3);
          ctx.lineTo(-1, 3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (bul.kind === 'spear' || bul.kind === 'trident_sweep') {
          const ang = Math.atan2(bul.vy, bul.vx);
          ctx.save();
          ctx.translate(Math.round(bul.x), Math.round(bul.y));
          ctx.rotate(ang);
          ctx.fillRect(-7, -1, 11, 2);
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(2, -3);
          ctx.lineTo(2, 3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (bul.kind === 'disco_bomb') {
          ctx.fillStyle = col;
          ctx.fillRect(Math.round(bul.x - 5), Math.round(bul.y - 5), 10, 10);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(bul.x - 2), Math.round(bul.y - 2), 4, 4);
        } else if (bul.kind === 'heal_pellet') {
          ctx.fillStyle = '#44e064';
          ctx.beginPath();
          ctx.arc(Math.round(bul.x), Math.round(bul.y), bul.radius + 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(bul.x - 1), Math.round(bul.y - 3), 2, 6);
          ctx.fillRect(Math.round(bul.x - 3), Math.round(bul.y - 1), 6, 2);
        } else if (bul.kind === 'gaster_blaster' || bul.kind === 'lightning') {
          ctx.fillStyle = bul.kind === 'lightning' ? '#ffe44d' : '#5cf2ff';
          ctx.fillRect(Math.round(bul.x - (bul.w ?? 10) / 2), Math.round(bul.y - (bul.h ?? 10) / 2), bul.w ?? 10, bul.h ?? 10);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(bul.x - 2), Math.round(bul.y - 2), 4, 4);
        } else if (bul.kind === 'star_blazing' || bul.kind === 'sword_slash') {
          ctx.fillStyle = bul.kind === 'star_blazing' ? col : '#e0aaff';
          ctx.fillRect(Math.round(bul.x - 4), Math.round(bul.y - 1), 8, 2);
          ctx.fillRect(Math.round(bul.x - 1), Math.round(bul.y - 4), 2, 8);
        } else {
          ctx.beginPath();
          ctx.arc(Math.round(bul.x), Math.round(bul.y), bul.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Draw SOUL
      const blinkHide = b.invulnTimer > 0 && Math.floor(b.invulnTimer * 18) % 2 === 0;
      if (!blinkHide) {
        if (b.soulMode === 'yellow') {
          ctx.save();
          ctx.translate(Math.round(b.soulX), Math.round(b.soulY));
          ctx.scale(1, -1);
          drawSoul(ctx, 0, 0, '#ffe44d');
          ctx.restore();
        } else {
          drawSoul(
            ctx,
            b.soulX,
            b.soulY,
            b.soulMode === 'green'
              ? '#4cff6a'
              : b.soulMode === 'purple'
                ? '#c84bff'
                : b.soulMode === 'blue'
                  ? '#2f5bff'
                  : '#ff2233'
          );
        }
      }
      ctx.restore();
      }
    }

    // Player stats strip (+ Magenta KARMA bar during Blue Boss)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`${this.stats.name}   LV ${this.stats.lv}`, 20, 200);
    ctx.fillText('HP', 132, 200);
    ctx.fillStyle = '#802020';
    ctx.fillRect(150, 192, 48, 9);
    const activeKr = b.enemyId === 'blue_boss' ? Math.min(b.blueKarma, Math.max(0, this.stats.hp - 1)) : 0;
    const baseHpW = Math.round((Math.max(0, this.stats.hp - activeKr) / this.stats.maxHp) * 48);
    const totalHpW = Math.round((this.stats.hp / this.stats.maxHp) * 48);
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(150, 192, baseHpW, 9);
    if (activeKr > 0 && totalHpW > baseHpW) {
      ctx.fillStyle = '#d946ef';
      ctx.fillRect(150 + baseHpW, 192, totalHpW - baseHpW, 9);
    }
    if (b.enemyId === 'blue_boss') {
      ctx.fillStyle = activeKr > 0 ? '#e879f9' : '#c8bdd9';
      ctx.font = 'bold 7px monospace';
      ctx.fillText('KR', 202, 199);
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = activeKr > 0 ? '#f0abfc' : '#ffffff';
      ctx.fillText(`${this.stats.hp} / ${this.stats.maxHp}`, 216, 200);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${this.stats.hp} / ${this.stats.maxHp}`, 206, 200);
    }

    // 4 Action Buttons
    const actLabel = b.enemyId === 'asriel_boss' && b.asrielPhase >= 3 ? 'SALVAR' : 'AGIR';
    const labels = ['LUTAR', actLabel, 'ITENS', 'POUPAR'];
    labels.forEach((lbl, idx) => {
      const bx = 20 + idx * 72;
      const by = 210;
      const bw = 64;
      const bh = 22;
      const isBrokenMercy = idx === 3 && b.mercyDestroyed;
      const isHighlighted =
        (b.subPhase === 'menu' && b.mainIdx === idx) ||
        (idx === 0 && b.subPhase === 'fight_target') ||
        (idx === 1 && b.subPhase === 'act_list') ||
        (idx === 2 && b.subPhase === 'item_list') ||
        (idx === 3 && b.subPhase === 'mercy_list');
      ctx.strokeStyle = isBrokenMercy ? '#662832' : isHighlighted ? '#ffe44d' : '#ff9632';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      if (isHighlighted) {
        drawSoul(ctx, bx + 10, by + 11, '#ff2233');
      }
      ctx.fillStyle = isBrokenMercy ? '#662832' : isHighlighted ? '#ffe44d' : '#ff9632';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(lbl, bx + 18, by + 14);
      if (isBrokenMercy) {
        ctx.strokeStyle = '#ff2233';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx + 4, by + 4);
        ctx.lineTo(bx + bw - 4, by + bh - 4);
        ctx.moveTo(bx + bw - 4, by + 4);
        ctx.lineTo(bx + 4, by + bh - 4);
        ctx.stroke();
      }
    });
    if (isBlueShake) {
      ctx.restore();
    }
    } finally {
      ctx.restore();
    }
  }

  private computeWrappedLines(
    ctx: CanvasRenderingContext2D | null,
    text: string,
    maxW: number,
    fontSize: number
  ): string[] {
    const measure = (s: string): number => {
      if (ctx) {
        ctx.font = `${fontSize}px monospace`;
        return ctx.measureText(s).width;
      }
      return s.length * fontSize * 0.6;
    };
    const result: string[] = [];
    for (const paragraph of text.split('\n')) {
      const words = paragraph.split(' ');
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (measure(test) > maxW && line) {
          result.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        result.push(line);
      } else if (paragraph === '') {
        result.push('');
      }
    }
    return result;
  }

  private drawWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxW: number,
    lineH: number,
    color: string,
    fontSize: number
  ): void {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color;
    ctx.font = `${fontSize}px monospace`;
    const lines = this.computeWrappedLines(ctx, text, maxW, fontSize);
    let curY = y;
    for (const line of lines) {
      if (line) {
        ctx.fillText(line, x, curY);
      }
      curY += lineH;
    }
    ctx.restore();
  }
}
