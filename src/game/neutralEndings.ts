import { classifyAct5Route, QUOTA } from './rules';
import type { PortraitId, StoryFlags } from './types';

export const NEUTRAL_ENDING_TREE_VERSION = 1 as const;
export const PROFILE_NEUTRAL_META_KEY = 'shatteredtale_profile_neutral_v1';

export type NeutralEndingId =
  | 'neutral_family'
  | 'neutral_betrayed_undyne'
  | 'neutral_exiled_queen_rebellion'
  | 'neutral_undyne_ruler'
  | 'neutral_mettaton_ruler'
  | 'neutral_zack_ruler'
  | 'neutral_dog_ruler'
  | 'neutral_leaderless'
  | 'neutral_alphys_evacuation'
  | 'neutral_mixed_default';

export type NeutralRegion = 'ruins' | 'snowdin' | 'waterfall' | 'hotland' | 'new_home' | 'unknown';
export type FriskUndyneTrustStage = 'none' | 'spared' | 'trusted' | 'betrayed';
export type AsgorePlayerChoice = 'none' | 'spare' | 'kill';
export type FloweyEndChoice = 'none' | 'spared' | 'killed';
export type GenocideAbortedRegion = 'none' | 'ruins' | 'snowdin' | 'waterfall' | 'hotland';

export interface EnemyEncounterRecord {
  enemyId: string;
  speciesList: string[];
  region: NeutralRegion;
  isBoss: boolean;
  outcome: 'killed' | 'spared' | 'fled';
  step: number;
  route: string;
  roomId: string;
}

export interface FriskUndyneTrustState {
  stage: FriskUndyneTrustStage;
  trustedAtStep?: number;
  betrayedAtStep?: number;
  events: string[];
}

export interface GenocideTrackingState {
  started: boolean;
  reachedRuins: boolean;
  reachedSnowdin: boolean;
  reachedWaterfall: boolean;
  abortedInRegion: GenocideAbortedRegion;
}

export interface NeutralEndingResolution {
  id: NeutralEndingId;
  variation?: string;
  title: string;
  subtitle: string;
  ruler: string;
  alive: string[];
  dead: string[];
  commonKills: number;
  bossKills: number;
  regionKills: {
    ruins: number;
    snowdin: number;
    waterfall: number;
    hotland: number;
  };
  floweyEndChoice: FloweyEndChoice;
  asgorePlayerChoice: AsgorePlayerChoice;
  friskUndyneTrust: FriskUndyneTrustStage;
  genocideAbortedRegion: GenocideAbortedRegion;
  repeatCount: number;
  barrierStatus: 'intact';
  priorityReason: string;
  schemaVersion: typeof NEUTRAL_ENDING_TREE_VERSION;
  summaryText: string;
}

export interface NeutralProfileMeta {
  neutralClearCount: number;
  endingsSeen: string[];
  lastEndingId: string;
}

export interface NeutralEpilogueLine {
  speaker: string;
  portrait: PortraitId | 'small_white_dog';
  text: string;
  isFloweyAfterCall?: boolean;
  accent?: string;
  sceneBeat?: string;
}

export const COMPOUND_ENEMIES: Record<string, string[]> = {
  froggit_whimsun: ['froggit', 'whimsun'],
  snowdrake_icecap: ['snowdrake', 'icecap'],
  aaron_woshua: ['aaron', 'woshua'],
  vulkin_tsunderplane: ['vulkin', 'tsunderplane'],
};

export const BOSS_ENEMY_IDS = new Set<string>([
  'toriel_boss',
  'doggo',
  'dogamy_dogaressa',
  'lesser_dog',
  'greater_dog',
  'zack_boss',
  'mad_dummy',
  'undyne_boss',
  'royal_guards',
  'muffet_boss',
  'mettaton_boss',
  'mettaton_neo',
  'asgore_boss',
  'blue_boss',
  'omega_flowey_boss',
  'asriel_boss',
]);

export const IGNORED_ENEMY_IDS = new Set<string>([
  'dummy',
  'napstablook',
  'flowey_tutorial',
  'amalgamate_endogeny',
]);

/** The four main political leaders whose combined death triggers Dog Ruler / Leaderless. */
export const FOUR_MAIN_LEADER_BOSS_IDS = new Set<string>([
  'toriel_boss',
  'zack_boss',
  'undyne_boss',
  'mettaton_boss',
  'mettaton_neo',
]);

/** Finale encounters that are not secondary Subterrâneo bosses in Neutral route checks. */
export const FINALE_BOSS_IDS = new Set<string>([
  'asgore_boss',
  'blue_boss',
  'omega_flowey_boss',
  'asriel_boss',
]);

export const KEY_CHARACTER_LABELS: Record<string, string> = {
  toriel: 'Toriel',
  zack: 'Zack',
  undyne: 'Undyne',
  mettaton: 'Mettaton',
  muffet: 'Muffet',
  royal_guards: 'RG 01 e RG 02',
  doggo: 'Doggo',
  dogs_couple: 'Dogamy e Dogaressa',
  lesser_dog: 'Lesser Dog',
  greater_dog: 'Greater Dog',
  mad_dummy: 'Boneco Furioso',
  alphys: 'Alphys',
  blue: 'Blue',
};

export function splitEncounterSpecies(enemyId: string): string[] {
  return COMPOUND_ENEMIES[enemyId] ?? [enemyId];
}

export function isBossEnemyId(enemyId: string): boolean {
  return BOSS_ENEMY_IDS.has(enemyId);
}

export function detectEnemyRegion(enemyId: string, roomId = ''): NeutralRegion {
  if (/^ruins/.test(roomId)) return 'ruins';
  if (/^snowdin/.test(roomId)) return 'snowdin';
  if (/^waterfall/.test(roomId)) return 'waterfall';
  if (/^(hotland|core)/.test(roomId)) return 'hotland';
  if (/^(new_home|judgement|barrier|throne)/.test(roomId)) return 'new_home';
  if (['froggit', 'whimsun', 'moldsmal', 'loox', 'vegetoid', 'froggit_whimsun', 'toriel_boss'].includes(enemyId)) {
    return 'ruins';
  }
  if (
    ['snowdrake', 'icecap', 'chilldrake', 'snowdrake_icecap', 'doggo', 'dogamy_dogaressa', 'lesser_dog', 'greater_dog', 'zack_boss'].includes(
      enemyId
    )
  ) {
    return 'snowdin';
  }
  if (['aaron', 'woshua', 'moldbygg', 'aaron_woshua', 'shyren', 'mad_dummy', 'undyne_boss'].includes(enemyId)) {
    return 'waterfall';
  }
  if (
    ['vulkin', 'tsunderplane', 'pyrope', 'vulkin_tsunderplane', 'final_froggit', 'knight_knight', 'madjick', 'royal_guards', 'muffet_boss', 'mettaton_boss', 'mettaton_neo'].includes(
      enemyId
    )
  ) {
    return 'hotland';
  }
  if (['asgore_boss', 'blue_boss', 'omega_flowey_boss', 'asriel_boss'].includes(enemyId)) {
    return 'new_home';
  }
  return 'unknown';
}

function getProfileStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/** Reads ONLY profile-level neutral clear count (never leaks deaths or relationships across slots). */
export function loadNeutralProfileMeta(): NeutralProfileMeta {
  const storage = getProfileStorage();
  if (!storage) {
    return { neutralClearCount: 0, endingsSeen: [], lastEndingId: '' };
  }
  try {
    const raw = storage.getItem(PROFILE_NEUTRAL_META_KEY);
    if (!raw) return { neutralClearCount: 0, endingsSeen: [], lastEndingId: '' };
    const parsed = JSON.parse(raw) as Partial<NeutralProfileMeta>;
    return {
      neutralClearCount: typeof parsed.neutralClearCount === 'number' && parsed.neutralClearCount >= 0 ? parsed.neutralClearCount : 0,
      endingsSeen: Array.isArray(parsed.endingsSeen) ? parsed.endingsSeen.filter((s) => typeof s === 'string') : [],
      lastEndingId: typeof parsed.lastEndingId === 'string' ? parsed.lastEndingId : '',
    };
  } catch {
    return { neutralClearCount: 0, endingsSeen: [], lastEndingId: '' };
  }
}

export function getNeutralClearCount(): number {
  return loadNeutralProfileMeta().neutralClearCount;
}

export function recordNeutralClear(endingId: NeutralEndingId): NeutralProfileMeta {
  const current = loadNeutralProfileMeta();
  const next: NeutralProfileMeta = {
    neutralClearCount: current.neutralClearCount + 1,
    endingsSeen: current.endingsSeen.includes(endingId) ? current.endingsSeen : [...current.endingsSeen, endingId],
    lastEndingId: endingId,
  };
  const storage = getProfileStorage();
  if (storage) {
    try {
      storage.setItem(PROFILE_NEUTRAL_META_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next;
}

export interface NeutralEndingMemoryInput {
  enemyEncounters?: EnemyEncounterRecord[];
  friskUndyneTrust?: FriskUndyneTrustState;
  genocideTracking?: GenocideTrackingState;
  relationships?: Record<string, { met?: boolean | 'unknown'; hugged?: boolean }>;
  blueTorielMet?: boolean;
  asgorePlayerChoice?: AsgorePlayerChoice;
  previousNeutralClears?: number;
}

export function countCommonAndBossKills(
  flags: StoryFlags,
  enemyEncounters?: EnemyEncounterRecord[]
): { commonKills: number; bossKills: number; hasDetailedLog: boolean } {
  if (Array.isArray(enemyEncounters) && enemyEncounters.length > 0) {
    let commonKills = 0;
    let bossKills = 0;
    for (const enc of enemyEncounters) {
      if (enc.outcome !== 'killed' || IGNORED_ENEMY_IDS.has(enc.enemyId)) continue;
      if (enc.isBoss) {
        bossKills += 1;
      } else {
        commonKills += 1;
      }
    }
    return { commonKills, bossKills, hasDetailedLog: true };
  }

  // Safe fallback for older saves without enemyEncounters array
  let bossKills = 0;
  if (flags.torielOutcome === 'killed') bossKills += 1;
  if (flags.doggoOutcome === 'killed') bossKills += 1;
  if (flags.dogsCoupleOutcome === 'killed') bossKills += 1;
  if (flags.lesserDogOutcome === 'killed') bossKills += 1;
  if (flags.greaterDogOutcome === 'killed') bossKills += 1;
  if (flags.zackOutcome === 'killed') bossKills += 1;
  if (flags.madDummyOutcome === 'killed') bossKills += 1;
  if (flags.undyneOutcome === 'killed') bossKills += 1;
  if (flags.rgOutcome === 'killed') bossKills += 1;
  if (flags.muffetOutcome === 'killed') bossKills += 1;
  if (flags.mettatonOutcome === 'killed') bossKills += 1;

  const regionalCommon =
    (flags.killsRuins ?? 0) +
    (flags.killsSnowdin ?? 0) +
    (flags.killsWaterfall ?? 0) +
    (flags.killsHotland ?? 0);
  const derivedCommon = Math.max(regionalCommon, Math.max(0, (flags.killsCount ?? 0) - bossKills));
  return { commonKills: derivedCommon, bossKills, hasDetailedLog: false };
}

/**
 * Checks whether any boss / important character outside the four main leaders
 * (Muffet, Royal Guards, Snowdin dogs, Mad Dummy, or any extra killed boss in enemyEncounters)
 * was killed. Used so neutral_dog_ruler never ignores recorded boss deaths.
 */
export function getKilledSecondaryBosses(
  flags: StoryFlags,
  enemyEncounters?: EnemyEncounterRecord[]
): string[] {
  const killed = new Set<string>();
  if (flags.muffetOutcome === 'killed') killed.add('Muffet');
  if (flags.rgOutcome === 'killed') killed.add('RG 01 e RG 02');
  if (flags.doggoOutcome === 'killed') killed.add('Doggo');
  if (flags.dogsCoupleOutcome === 'killed') killed.add('Dogamy e Dogaressa');
  if (flags.lesserDogOutcome === 'killed') killed.add('Lesser Dog');
  if (flags.greaterDogOutcome === 'killed') killed.add('Greater Dog');
  if (flags.madDummyOutcome === 'killed') killed.add('Boneco Furioso');

  if (Array.isArray(enemyEncounters)) {
    for (const enc of enemyEncounters) {
      if (enc.outcome !== 'killed' || IGNORED_ENEMY_IDS.has(enc.enemyId) || !enc.isBoss) continue;
      if (FOUR_MAIN_LEADER_BOSS_IDS.has(enc.enemyId) || FINALE_BOSS_IDS.has(enc.enemyId)) continue;
      if (enc.enemyId === 'muffet_boss') killed.add('Muffet');
      else if (enc.enemyId === 'royal_guards') killed.add('RG 01 e RG 02');
      else if (enc.enemyId === 'doggo') killed.add('Doggo');
      else if (enc.enemyId === 'dogamy_dogaressa') killed.add('Dogamy e Dogaressa');
      else if (enc.enemyId === 'lesser_dog') killed.add('Lesser Dog');
      else if (enc.enemyId === 'greater_dog') killed.add('Greater Dog');
      else if (enc.enemyId === 'mad_dummy') killed.add('Boneco Furioso');
      else killed.add(enc.enemyId);
    }
  }

  return Array.from(killed);
}

export function hasNonLeaderBossKills(
  flags: StoryFlags,
  bossKills: number,
  enemyEncounters?: EnemyEncounterRecord[]
): boolean {
  if (getKilledSecondaryBosses(flags, enemyEncounters).length > 0) {
    return true;
  }
  // Also guard against bossKills exceeding the 4 main leader kills (Toriel, Zack, Undyne, Mettaton).
  if (bossKills > 4) {
    return true;
  }
  return false;
}

function computeAliveAndDead(flags: StoryFlags, enemyEncounters?: EnemyEncounterRecord[]): { alive: string[]; dead: string[] } {
  const alive: string[] = [];
  const dead: string[] = [];
  const check = (killed: boolean, label: string) => {
    if (killed) dead.push(label);
    else alive.push(label);
  };
  check(flags.torielOutcome === 'killed', 'Toriel');
  check(flags.zackOutcome === 'killed', 'Zack');
  check(flags.undyneOutcome === 'killed', 'Undyne');
  check(flags.mettatonOutcome === 'killed', 'Mettaton');
  check(flags.muffetOutcome === 'killed', 'Muffet');
  check(flags.rgOutcome === 'killed', 'RG 01 e RG 02');
  // Include any killed secondary bosses (Snowdin dogs / Mad Dummy / extra logged bosses) without cluttering alive list.
  for (const label of getKilledSecondaryBosses(flags, enemyEncounters)) {
    if (!dead.includes(label)) dead.push(label);
  }
  // Blue is always alive in Neutral (Blue genocide boss only exists in Genocide).
  alive.push('Blue');
  // Alphys's death is never invented.
  alive.push('Alphys');
  return { alive, dead };
}

export function detectGenocideAbortedRegion(flags: StoryFlags, explicit?: GenocideAbortedRegion): GenocideAbortedRegion {
  if (explicit && explicit !== 'none') return explicit;
  const r = flags.killsRuins ?? 0;
  const s = flags.killsSnowdin ?? 0;
  const w = flags.killsWaterfall ?? 0;
  const h = flags.killsHotland ?? 0;

  if (r >= QUOTA.ruins && flags.torielOutcome === 'killed') {
    if (s >= QUOTA.snowdin && flags.zackOutcome === 'killed') {
      if (w >= QUOTA.waterfall && flags.undyneOutcome === 'killed') {
        if (h < QUOTA.hotland || flags.mettatonOutcome === 'spared' || flags.muffetOutcome === 'spared' || flags.rgOutcome === 'spared' || flags.sparesCount > 0) {
          return 'hotland';
        }
      } else {
        return 'waterfall';
      }
    } else {
      return 'snowdin';
    }
  } else if (r >= QUOTA.ruins) {
    return 'ruins';
  }
  return 'none';
}

export function isEligibleForAlphysEvacuation(
  flags: StoryFlags,
  memInput?: NeutralEndingMemoryInput
): boolean {
  const r = flags.killsRuins ?? 0;
  const s = flags.killsSnowdin ?? 0;
  const w = flags.killsWaterfall ?? 0;
  const h = flags.killsHotland ?? 0;
  const aborted = detectGenocideAbortedRegion(
    flags,
    (flags.genocideAbortedRegion as GenocideAbortedRegion | undefined) ?? memInput?.genocideTracking?.abortedInRegion
  );
  const quotasMetThroughWaterfall =
    r >= QUOTA.ruins &&
    s >= QUOTA.snowdin &&
    w >= QUOTA.waterfall &&
    flags.torielOutcome === 'killed' &&
    flags.zackOutcome === 'killed' &&
    flags.undyneOutcome === 'killed';
  const abortedInHotland = aborted === 'hotland' || (quotasMetThroughWaterfall && h < QUOTA.hotland);
  return quotasMetThroughWaterfall && abortedInHotland && classifyAct5Route(flags) === 'neutral';
}

export function resolveFriskUndyneTrust(
  flags: StoryFlags,
  memInput?: NeutralEndingMemoryInput
): FriskUndyneTrustStage {
  const trustState = memInput?.friskUndyneTrust;
  if (trustState && trustState.stage !== 'none') {
    // Chronological guarantee: only betrayed if betrayal step happened after trust step.
    if (trustState.stage === 'betrayed') {
      if (
        typeof trustState.trustedAtStep === 'number' &&
        typeof trustState.betrayedAtStep === 'number' &&
        trustState.betrayedAtStep > trustState.trustedAtStep
      ) {
        return 'betrayed';
      }
      return 'trusted';
    }
    return trustState.stage;
  }

  // Fallback derived strictly from FRISK–Undyne actions (NEVER blueUndyneDateDone!).
  const flagTrust = flags.friskUndyneTrust as FriskUndyneTrustStage | undefined;
  if (flagTrust && flagTrust !== 'none') return flagTrust;
  if (flags.undyneOutcome === 'killed') return 'none';
  if (flags.wfUndyneHouseActivityDone && flags.undyneOutcome === 'spared') return 'trusted';
  if (flags.undyneOutcome === 'spared') return 'spared';
  return 'none';
}

export function getNeutralEndingTitleAndMeta(id: NeutralEndingId, variation?: string): {
  title: string;
  subtitle: string;
  ruler: string;
} {
  switch (id) {
    case 'neutral_family':
      return {
        title: 'Um Lar Ainda Possível',
        subtitle: 'A Barreira permanece intacta, mas ninguém perdeu a esperança.',
        ruler: 'Conselho de Toriel, Zack, Undyne e Blue',
      };
    case 'neutral_betrayed_undyne':
      return {
        title: 'A Confiança Quebrada',
        subtitle:
          variation === 'betrayed_after_trust'
            ? 'Undyne confiou em você — e carregou o peso de ter se enganado.'
            : 'Undyne nunca esqueceu quem ficou para trás no caminho.',
        ruler: 'Toriel (sob vigia tensa de Undyne)',
      };
    case 'neutral_exiled_queen_rebellion':
      return {
        title: 'A Rainha Exilada',
        subtitle:
          variation === 'undyne_rebellion'
            ? 'Undyne liderou a revolta e devolveu Toriel às Ruínas.'
            : 'Sem forças para governar após tantas perdas, Toriel voltou às Ruínas.',
        ruler: variation === 'undyne_rebellion' ? 'Undyne (governo de revolta)' : 'Nenhum — Toriel abdicou',
      };
    case 'neutral_undyne_ruler':
      return {
        title: 'A Era da Capitã',
        subtitle: 'Com a queda de Toriel, Undyne assumiu o trono com punho firme.',
        ruler: 'Capitã Undyne',
      };
    case 'neutral_mettaton_ruler':
      return {
        title: 'O Reino de Mettaton',
        subtitle: 'Os refletores nunca se apagam no novo palácio do Subterrâneo.',
        ruler: 'Mettaton',
      };
    case 'neutral_zack_ruler':
      return {
        title: 'O Rei Zack',
        subtitle: 'Entre sorrisos nervosos e boas intenções, Zack tenta guiar todos.',
        ruler: 'Zack',
      };
    case 'neutral_dog_ruler':
      return {
        title: 'O Cão no Trono',
        subtitle: 'Sem líderes dispostos a governar, alguém muito fofo encontrou a coroa.',
        ruler: 'Um pequeno cão branco',
      };
    case 'neutral_leaderless':
      return {
        title: 'Um Subsolo Sem Rei',
        subtitle:
          variation === 'harsher'
            ? 'O silêncio pesa sobre cada corredor vazio além da Barreira.'
            : 'Sem coroa nem plano, os monstros seguem tentando reconstruir o que restou.',
        ruler: 'Nenhum governante',
      };
    case 'neutral_alphys_evacuation':
      return {
        title: 'A Última Evacuação',
        subtitle: 'O genocídio foi interrompido em Hotland — mas o medo ficou para trás.',
        ruler: 'Alphys (coordenação de emergência)',
      };
    default:
      return {
        title: 'Um Caminho Incerto',
        subtitle: 'Você saiu do Subterrâneo, mas o futuro lá embaixo continua indefinido.',
        ruler: 'Liderança provisória',
      };
  }
}

/**
 * Resolves the exact Neutral Ending for V3.9.
 * Returns null if the save is NOT genuinely on the Neutral route.
 */
export function resolveNeutralEnding(
  flags: StoryFlags,
  memInput?: NeutralEndingMemoryInput
): NeutralEndingResolution | null {
  if (classifyAct5Route(flags) !== 'neutral') {
    return null;
  }

  const { commonKills, bossKills } = countCommonAndBossKills(flags, memInput?.enemyEncounters);
  const regionKills = {
    ruins: flags.killsRuins ?? 0,
    snowdin: flags.killsSnowdin ?? 0,
    waterfall: flags.killsWaterfall ?? 0,
    hotland: flags.killsHotland ?? 0,
  };
  const { alive, dead } = computeAliveAndDead(flags, memInput?.enemyEncounters);
  const friskUndyneTrust = resolveFriskUndyneTrust(flags, memInput);
  const floweyEndChoice: FloweyEndChoice =
    flags.floweyEndChoice === 'spared' || flags.floweyEndChoice === 'killed'
      ? (flags.floweyEndChoice as FloweyEndChoice)
      : 'none';
  const asgorePlayerChoice: AsgorePlayerChoice =
    flags.asgorePlayerChoice === 'spare' || flags.asgorePlayerChoice === 'kill'
      ? (flags.asgorePlayerChoice as AsgorePlayerChoice)
      : memInput?.asgorePlayerChoice && memInput.asgorePlayerChoice !== 'none'
        ? memInput.asgorePlayerChoice
        : 'none';
  const genocideAbortedRegion = detectGenocideAbortedRegion(
    flags,
    (flags.genocideAbortedRegion as GenocideAbortedRegion | undefined) ?? memInput?.genocideTracking?.abortedInRegion
  );
  const repeatCount =
    typeof memInput?.previousNeutralClears === 'number'
      ? memInput.previousNeutralClears
      : getNeutralClearCount();

  const torielAlive = flags.torielOutcome !== 'killed';
  const zackAlive = flags.zackOutcome !== 'killed';
  const undyneAlive = flags.undyneOutcome !== 'killed';
  const mettatonAlive = flags.mettatonOutcome !== 'killed';

  let id: NeutralEndingId = 'neutral_mixed_default';
  let variation: string | undefined;
  let priorityReason = 'fallback_mixed_neutral';

  // Priority 1: Alphys Evacuation (Genocide aborted in Hotland after Ruins + Snowdin + Waterfall quotas met)
  if (isEligibleForAlphysEvacuation(flags, memInput)) {
    id = 'neutral_alphys_evacuation';
    priorityReason = 'genocide_aborted_in_hotland_after_waterfall_quota';
  }
  // Priority 2: Toriel alive branch
  else if (torielAlive) {
    if (commonKills >= 10 || !zackAlive || !undyneAlive) {
      id = 'neutral_exiled_queen_rebellion';
      variation = undyneAlive ? 'undyne_rebellion' : 'toriel_resigns_with_blue';
      priorityReason = !undyneAlive
        ? 'toriel_alive_undyne_dead_resigns'
        : !zackAlive
          ? 'toriel_alive_zack_dead_rebellion'
          : 'toriel_alive_common_kills_ge_10_rebellion';
    } else if (
      commonKills === 0 &&
      zackAlive &&
      undyneAlive &&
      mettatonAlive &&
      bossKills === 0
    ) {
      id = 'neutral_family';
      priorityReason = 'toriel_zack_undyne_mettaton_alive_zero_kills';
    } else if (zackAlive && undyneAlive && commonKills < 10) {
      id = 'neutral_betrayed_undyne';
      variation = friskUndyneTrust === 'betrayed' ? 'betrayed_after_trust' : 'never_trusted';
      priorityReason =
        friskUndyneTrust === 'betrayed'
          ? 'toriel_alive_frisk_undyne_betrayed_chronologically'
          : 'toriel_alive_partial_kills_under_10_undyne_distrust';
    } else {
      id = 'neutral_mixed_default';
      priorityReason = 'toriel_alive_mixed_outcomes';
    }
  }
  // Priority 3: Toriel dead, Undyne alive
  else if (undyneAlive) {
    id = 'neutral_undyne_ruler';
    priorityReason = 'toriel_dead_undyne_alive';
  }
  // Priority 4: Toriel & Undyne dead, Mettaton alive
  else if (mettatonAlive) {
    id = 'neutral_mettaton_ruler';
    priorityReason = 'toriel_and_undyne_dead_mettaton_alive';
  }
  // Priority 5: Toriel, Undyne & Mettaton dead, Zack alive
  else if (zackAlive) {
    id = 'neutral_zack_ruler';
    priorityReason = 'toriel_undyne_mettaton_dead_zack_alive';
  }
  // Priority 6: All four leaders dead
  else {
    const secondaryBossesKilled = hasNonLeaderBossKills(flags, bossKills, memInput?.enemyEncounters);
    if (commonKills === 0 && !secondaryBossesKilled) {
      id = 'neutral_dog_ruler';
      priorityReason = 'all_four_leaders_dead_zero_common_and_no_extra_boss_kills';
    } else {
      id = 'neutral_leaderless';
      variation = commonKills >= 20 ? 'harsher' : 'softer';
      priorityReason =
        secondaryBossesKilled && commonKills === 0
          ? 'all_four_leaders_dead_secondary_bosses_killed'
          : commonKills >= 20
            ? 'all_four_leaders_dead_common_kills_ge_20'
            : 'all_four_leaders_dead_common_kills_under_20';
    }
  }

  const meta = getNeutralEndingTitleAndMeta(id, variation);
  const summaryText = buildNeutralSummaryText(id, variation, {
    ruler: meta.ruler,
    alive,
    dead,
    commonKills,
    bossKills,
    floweyEndChoice,
    asgorePlayerChoice,
  });

  return {
    id,
    variation,
    title: meta.title,
    subtitle: meta.subtitle,
    ruler: meta.ruler,
    alive,
    dead,
    commonKills,
    bossKills,
    regionKills,
    floweyEndChoice,
    asgorePlayerChoice,
    friskUndyneTrust,
    genocideAbortedRegion,
    repeatCount,
    barrierStatus: 'intact',
    priorityReason,
    schemaVersion: NEUTRAL_ENDING_TREE_VERSION,
    summaryText,
  };
}

function buildNeutralSummaryText(
  id: NeutralEndingId,
  variation: string | undefined,
  ctx: {
    ruler: string;
    alive: string[];
    dead: string[];
    commonKills: number;
    bossKills: number;
    floweyEndChoice: FloweyEndChoice;
    asgorePlayerChoice: AsgorePlayerChoice;
  }
): string {
  const floweyText =
    ctx.floweyEndChoice === 'killed'
      ? 'Flowey foi destruído'
      : ctx.floweyEndChoice === 'spared'
        ? 'Flowey foi poupado'
        : 'o destino de Flowey ficou em aberto';
  const asgoreText =
    ctx.asgorePlayerChoice === 'spare'
      ? 'Você escolheu poupar Asgore antes da emboscada de Flowey'
      : ctx.asgorePlayerChoice === 'kill'
        ? 'Você escolheu finalizar Asgore antes da emboscada de Flowey'
        : 'O confronto contra Asgore terminou na emboscada de Flowey';

  const coreLine: Record<NeutralEndingId, string> = {
    neutral_family:
      'Você deixou o Subterrâneo, mas a Barreira ainda está fechada. Toriel, Zack, Undyne e Blue se uniram para cuidar do reino e manter a esperança viva.',
    neutral_betrayed_undyne:
      variation === 'betrayed_after_trust'
        ? 'A Barreira segue fechada. Toriel governa em paz frágil enquanto Undyne carrega o peso amargo de ter confiado em você antes das mortes.'
        : 'A Barreira segue fechada. Toriel ainda tenta proteger o povo, mas Undyne deixou claro que nunca confiou realmente em você.',
    neutral_exiled_queen_rebellion:
      variation === 'undyne_rebellion'
        ? 'A Barreira permanece fechada. Diante das perdas no Subsolo, Undyne liderou uma revolta contra a política de paz de Toriel, que retornou exilada às Ruínas.'
        : 'A Barreira permanece fechada. Sem forças para sustentar o trono após tantas perdas — incluindo Undyne — Toriel abdicou e voltou às Ruínas.',
    neutral_undyne_ruler:
      'A Barreira permanece fechada. Com a queda de Toriel, Undyne assumiu a coroa e transformou o Subterrâneo em uma fortaleza em alerta.',
    neutral_mettaton_ruler:
      'A Barreira permanece fechada. Sem Toriel nem Undyne, Mettaton tomou o trono e governa o Subsolo sob holofotes, música e um controle cada vez mais rígido.',
    neutral_zack_ruler:
      'A Barreira permanece fechada. Restando como último líder de pé, Zack assumiu a coroa meio assustado, mas determinado a não deixar ninguém sozinho.',
    neutral_dog_ruler:
      'A Barreira permanece fechada. Todos os quatro grandes líderes caíram, mas os monstros comuns seguiram vivos — e um pequeno cão branco acabou dormindo no trono.',
    neutral_leaderless:
      variation === 'harsher'
        ? 'A Barreira permanece fechada. Sem líderes e marcado por perdas pesadas, o Subterrâneo mergulhou em medo e silêncio.'
        : 'A Barreira permanece fechada. Sem um governante, o Subterrâneo atravessa dias difíceis tentando encontrar um novo rumo.',
    neutral_alphys_evacuation:
      'A Barreira permanece fechada. Você interrompeu a matança em Hotland tarde demais para os líderes caídos; Alphys agora coordena a evacuação e protege os sobreviventes.',
    neutral_mixed_default:
      'A Barreira permanece fechada. Você atravessou para o outro lado deixando um Subterrâneo dividido entre esperança e desconfiança.',
  };

  return `${coreLine[id]} Governante: ${ctx.ruler}. ${asgoreText}; ${floweyText}. Monstros comuns derrotados: ${ctx.commonKills} | Chefes derrotados: ${ctx.bossKills}.`;
}

/**
 * Generates the full branching multi-speaker Neutral epilogue script.
 * Strictly respects who is alive/dead and NEVER claims monsters were freed.
 * Blue–Toriel maternal familiarity only appears if blueTorielMet was true in THIS timeline.
 */
export function getNeutralEpilogueScript(
  res: NeutralEndingResolution,
  flags: StoryFlags,
  opts?: { blueTorielMetInTimeline?: boolean; blueUndyneDatedInTimeline?: boolean }
): NeutralEpilogueLine[] {
  const torielAlive = flags.torielOutcome !== 'killed';
  const zackAlive = flags.zackOutcome !== 'killed';
  const undyneAlive = flags.undyneOutcome !== 'killed';
  const mettatonAlive = flags.mettatonOutcome !== 'killed';
  const muffetAlive = flags.muffetOutcome !== 'killed';
  const blueTorielKnown = Boolean(opts?.blueTorielMetInTimeline && flags.blueTorielMet);
  // Uses the game's real blueUndyneDateDone & blueUndyneBond thresholds (rules.ts: >=1, waterfallV34.ts: >=2)
  const blueUndyneDated = Boolean(opts?.blueUndyneDatedInTimeline ?? flags.blueUndyneDateDone);
  const blueUndyneBond = Math.max(0, Number(flags.blueUndyneBond ?? 0));
  const blueUndyneStrongBond = blueUndyneBond >= 2;
  const blueUndyneInitialBond = blueUndyneBond >= 1;

  const lines: NeutralEpilogueLine[] = [];

  lines.push({
    speaker: 'Blue',
    portrait: 'blue_serious',
    text: '* ...alô? ei, pirralha. tô ligando só pra avisar que a linha ainda funciona desse lado da Barreira.',
    sceneBeat: 'call_start',
    accent: '#38b6ff',
  });

  switch (res.id) {
    case 'neutral_family': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_calm',
        text: '* as coisas por aqui deram uma bagunçada depois de Asgore... mas ninguém ficou desamparado. a Barreira continua fechada, claro, mas o pessoal decidiu reconstruir junto.',
        sceneBeat: 'throne_council',
        accent: '#38b6ff',
      });
      lines.push({
        speaker: 'Toriel',
        portrait: 'toriel_warm',
        text: blueTorielKnown
          ? '* Olá, minha criança. Blue e eu temos servido chá no jardim do castelo... é um alívio vê-lo sorrir como alguém da família.'
          : '* Olá, minha criança. Mesmo sem poder sair daqui ainda, decidi voltar ao castelo para garantir que nenhum monstro se sinta sozinho.',
        sceneBeat: 'toriel_peace',
        accent: '#e6b84d',
      });
      lines.push({
        speaker: 'Zack',
        portrait: 'zack_determined',
        text: '* EU E A UNDYNE ESTAMOS ORGANIZANDO A NOVA GUARDA! ...bem, mais ajudando a servir sopa e consertar telhados por enquanto!',
        sceneBeat: 'zack_hope',
        accent: '#ff6452',
      });
      lines.push({
        speaker: 'Undyne',
        portrait: 'undyne_confident',
        text: '* Não ache que isso significa que a gente desistiu de quebrar essa maldita Barreira! Só... obrigada por não machucar ninguém no caminho.',
        sceneBeat: 'undyne_salute',
        accent: '#4a98ff',
      });
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_flustered',
          text: '* ...ah, e sobre aquele encontro no terraço de Hotland... a gente ainda sai pra tomar chá quando as coisas acalmarem. ela não deixou eu esquecer.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          text: '* E diga pro preguiçoso parar de rir lá atrás! Depois de tudo em Waterfall, pelo menos ele começou a aparecer na hora certa.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#4a98ff',
        });
      } else if (blueUndyneInitialBond) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_calm',
          text: '* aliás, a Undyne ainda tá tentando descobrir como eu acabo cozinhando melhor do que ela sem nem suar.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_betrayed_undyne': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_anxious',
        text: '* olha... Toriel voltou a cuidar do povo e a Barreira continua selada. mas o clima entre os corredores tá pesado.',
        sceneBeat: 'tense_hall',
        accent: '#38b6ff',
      });
      lines.push({
        speaker: 'Toriel',
        portrait: 'toriel_worried',
        text: '* Eu ainda acredito que todos merecem misericórdia... mas tem sido difícil convencer o resto do Subterrâneo disso.',
        sceneBeat: 'toriel_worried',
        accent: '#e6b84d',
      });
      if (res.variation === 'betrayed_after_trust') {
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          text: '* ...Eu deixei você entrar na minha casa. Eu realmente pensei que a gente fosse amigo! Mas eu ouvi sobre quem nunca mais voltou.',
          sceneBeat: 'undyne_betrayed',
          accent: '#e8413a',
        });
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          text: '* Não ouse achar que está perdoada só porque Toriel pediu calma. Se você voltar aqui um dia... eu não vou hesitar.',
          sceneBeat: 'undyne_betrayed',
          accent: '#e8413a',
        });
      } else {
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          text: '* Ei! Nem pense que eu esqueci das pessoas que você derrubou. Eu nunca confiei em você desde o começo — e não vai ser agora.',
          sceneBeat: 'undyne_cold',
          accent: '#e8413a',
        });
      }
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ...mesmo depois do encontro no terraço, até eu tô com dificuldade de olhar na cara dela sem sentir esse clima estranho. o que aconteceu no caminho pesou pra todo mundo.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ela e eu até tínhamos começado a nos entender melhor... mas agora ela só fala de guarda e vigilância.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_exiled_queen_rebellion': {
      if (res.variation === 'undyne_rebellion') {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ...as notícias não são boas. depois de tudo que caiu, a raiva tomou conta da capital. a Barreira segue fechada e ninguém confia em humanos.',
          sceneBeat: 'rebellion_banner',
          accent: '#e8413a',
        });
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          text: '* Chega de esperar de braços cruzados! Toriel não quis proteger o reino, então eu assumi a frente. Ela voltou pras Ruínas em exílio.',
          sceneBeat: 'undyne_rebellion',
          accent: '#e8413a',
        });
        lines.push({
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          text: '* Não pude ordenar mais violência contra o meu povo... então fui embora para o único lugar que ainda guarda silêncio.',
          sceneBeat: 'toriel_ruins_exile',
          accent: '#9b7ec7',
        });
        if (zackAlive) {
          lines.push({
            speaker: 'Zack',
            portrait: 'zack_shocked',
            text: '* Blue e eu estamos indo levar comida pras Ruínas toda semana... eu queria que todo mundo pudesse se entender outra vez.',
            sceneBeat: 'brothers_visit',
            accent: '#ff6452',
          });
        }
        if (blueUndyneDated) {
          lines.push({
            speaker: 'Blue',
            portrait: 'blue_anxious',
            text: '* ...é difícil ficar em lados opostos depois do terraço em Hotland. eu entendo por que ela se revoltou, só... queria que não tivesse chegado nesse ponto.',
            sceneBeat: 'blue_undyne_bond',
            accent: '#38b6ff',
          });
        } else if (blueUndyneStrongBond) {
          lines.push({
            speaker: 'Blue',
            portrait: 'blue_serious',
            text: '* eu e ela quase viramos bons aliados antes disso tudo... agora só resta manter a calma pros dois lados.',
            sceneBeat: 'blue_undyne_bond',
            accent: '#38b6ff',
          });
        }
      } else {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ...a Undyne não está mais aqui, pirralha. e a Barreira continua fechada. Toriel tentou segurar o trono sozinha, mas o peso foi grande demais.',
          sceneBeat: 'empty_banner',
          accent: '#38b6ff',
        });
        lines.push({
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          text: '* Eu falhei em manter este reino inteiro. Devolvi a coroa e voltei para as Ruínas... não há como governar sobre tanta dor.',
          sceneBeat: 'toriel_ruins_exile',
          accent: '#9b7ec7',
        });
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_calm',
          text: '* ela não fica sozinha, pelo menos. eu... eu tô passando lá nas Ruínas sempre que posso. às vezes a gente só faz chá em silêncio e lembra quem não voltou.',
          sceneBeat: 'blue_toriel_maternal',
          accent: '#38b6ff',
        });
        if (blueUndyneDated) {
          lines.push({
            speaker: 'Blue',
            portrait: 'blue_serious',
            text: '* ...eu ainda olho pra vista de Hotland de vez em quando e lembro daquele encontro. não vou fingir que não dói.',
            sceneBeat: 'blue_undyne_memory',
            accent: '#38b6ff',
          });
        } else if (blueUndyneStrongBond) {
          lines.push({
            speaker: 'Blue',
            portrait: 'blue_serious',
            text: '* ...faz falta ouvir a risada barulhenta dela pelos corredores. a gente mal teve tempo.',
            sceneBeat: 'blue_undyne_memory',
            accent: '#38b6ff',
          });
        }
        if (zackAlive) {
          lines.push({
            speaker: 'Zack',
            portrait: 'zack_determined',
            text: '* EU TAMBÉM LEVO AS TORTAS DE CARAMELO PRO POVO! Alguém precisa lembrar todo mundo que ainda vale a pena sorrir.',
            sceneBeat: 'blue_toriel_maternal',
            accent: '#ff6452',
          });
        }
      }
      break;
    }

    case 'neutral_undyne_ruler': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_serious',
        text: '* ...a Toriel se foi. ninguém falou disso em voz alta por dias. a Barreira continua fechada... e a Undyne assumiu o trono.',
        sceneBeat: 'undyne_throne',
        accent: '#4a98ff',
      });
      lines.push({
        speaker: 'Undyne',
        portrait: 'undyne_fierce',
        text: '* Eu não queria essa coroa. Mas alguém precisava impedir o Subterrâneo de desmoronar depois do que você fez!',
        sceneBeat: 'undyne_throne',
        accent: '#e8413a',
      });
      lines.push({
        speaker: 'Undyne',
        portrait: 'undyne_fierce',
        text: '* O reino inteiro está em treino de defesa agora. A gente vai quebrar essa Barreira na marra... e eu vou estar esperando do outro lado.',
        sceneBeat: 'undyne_throne',
        accent: '#4a98ff',
      });
      if (zackAlive) {
        lines.push({
          speaker: 'Zack',
          portrait: 'zack_shocked',
          text: '* ...ela tá mais dura do que nunca, mas ainda não deixou a Alphys se esconder no laboratório. Eu tento manter o pessoal unido.',
          sceneBeat: 'undyne_zack_guard',
          accent: '#ff6452',
        });
      }
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_calm',
          text: '* ...pelo menos quando ela tira a armadura pra descansar no fim do turno, ainda me deixa levar um café. depois do encontro em Hotland, eu não podia deixar ela carregar isso sozinha.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          text: '* E... antes que eu esqueça: pelo menos o Blue tá cumprindo o turno direito desde que conversamos de verdade.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#4a98ff',
        });
      }
      break;
    }

    case 'neutral_mettaton_ruler': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_anxious',
        text: '* ...com Toriel e Undyne fora de cena, o trono ficou vazio tempo demais. adivinha quem resolveu ligar os refletores no castelo?',
        sceneBeat: 'mettaton_stage',
        accent: '#ff52b8',
      });
      lines.push({
        speaker: 'Mettaton',
        portrait: 'mettaton_ex',
        text: '* Querida, alguém tinha que salvar o show! A Barreira continua fechada, mas agora cada esquina tem música, câmeras e... regras muito rígidas de audiência.',
        sceneBeat: 'mettaton_stage',
        accent: '#ff52b8',
      });
      lines.push({
        speaker: 'Alphys',
        portrait: 'alphys_blush',
        text: '* E-eu tento ajudar com a energia da cidade... mas o Mettaton quase não me deixa desligar os monitores. A gente só sente falta de quem se foi.',
        sceneBeat: 'mettaton_alphys',
        accent: '#ffd659',
      });
      if (zackAlive) {
        lines.push({
          speaker: 'Zack',
          portrait: 'zack_determined',
          text: '* ELE ME CHAMOU PRA APRESENTAR UM QUADRO DE CULINÁRIA! ...só que eu acho que as pessoas estão com medo de desligar a TV.',
          sceneBeat: 'mettaton_stage',
          accent: '#ff6452',
        });
      }
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...a Undyne ia odiar esse circo todo. às vezes eu ainda lembro da gente rindo no terraço acima dos refletores. é só isso que sobra desse canal.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...ela ia desligar esses telões com uma lança se ainda estivesse aqui. faz falta.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_zack_ruler': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_anxious',
        text: '* ...sobramos poucos dos velhos tempos, pirralha. Toriel, Undyne e Mettaton caíram. a Barreira ainda não abriu... e o povo colocou a coroa no meu irmão.',
        sceneBeat: 'zack_throne',
        accent: '#ff6452',
      });
      lines.push({
        speaker: 'Zack',
        portrait: 'zack_shocked',
        text: '* E-EU NÃO SEI SE SOU BOM NISSO... EU TÔ TENTANDO! Todo dia eu digo pra todo mundo que as férias dos outros vão acabar logo...',
        sceneBeat: 'zack_throne',
        accent: '#ff6452',
      });
      lines.push({
        speaker: 'Zack',
        portrait: 'zack_determined',
        text: '* Mas mesmo com medo... eu não vou deixar o Blue nem ninguém aqui embaixo desistir! Um dia a gente ainda vai ver o céu.',
        sceneBeat: 'zack_throne',
        accent: '#ffe44d',
      });
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_serious',
        text: '* ...ele dá conta. e eu tô do lado dele. mas não espere um sorriso meu tão cedo.',
        sceneBeat: 'zack_blue_throne',
        accent: '#38b6ff',
      });
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ...se a Undyne estivesse aqui, ia tá berrando conselhos pro Zack no meio da sala do trono. depois do que a gente dividiu em Hotland... dói ver esse lugar tão quieto.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...a Undyne tinha acabado de me chamar pra treinar mais vezes. agora só sobrou eu tentando segurar o Zack de pé.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_dog_ruler': {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_calm',
        text: '* ...tá bom, essa você não vai acreditar. todos os grandes líderes caíram... mas os monstros comuns ainda estão por aqui. a Barreira continua fechada.',
        sceneBeat: 'dog_throne',
        accent: '#ffffff',
      });
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_serious',
        text: '* ninguém queria sentar no trono vazio. aí apareceu um pequeno cão branco, mordeu a coroa... e dormiu bem no meio da almofada real.',
        sceneBeat: 'dog_throne',
        accent: '#ffe44d',
      });
      lines.push({
        speaker: 'Pequeno Cão Branco',
        portrait: 'small_white_dog',
        text: '* (Woof... zzz... um latido suave ecoa pelos corredores vazios. Pelo menos os ossos de brinquedo estão em paz.)',
        sceneBeat: 'dog_throne',
        accent: '#ffffff',
      });
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...ha. a Undyne ia rir depois de berrar com esse cachorro por uma hora. é difícil lembrar do terraço sem ela aqui pra ver isso.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_leaderless': {
      if (res.variation === 'harsher') {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...não sobrou ninguém pra atender esse telefone direito. Toriel, Zack, Undyne, Mettaton... todos se foram. e a Barreira continua trancada.',
          sceneBeat: 'empty_dark_throne',
          accent: '#8a8296',
        });
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* as ruas estão silenciosas demais. mais de vinte vozes sumiram de vez... só o vento frio passa pela Sala do Trono.',
          sceneBeat: 'empty_dark_throne',
          accent: '#8a8296',
        });
        lines.push({
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          text: '* ...E-eu tô trancada no laboratório revisando as câmeras. Não sei onde o resto está... só... por favor, não volte.',
          sceneBeat: 'alphys_isolated',
          accent: '#ffd659',
        });
      } else {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_anxious',
          text: '* ...ninguém quis assumir a coroa depois de tantas perdas. a Barreira segue fechada e os corredores estão bem mais vazios.',
          sceneBeat: 'empty_throne',
          accent: '#8a8296',
        });
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ainda assim, quem sobrou tá tentando se ajudar. sem rei, sem rainha... só tentando passar mais um dia no escuro.',
          sceneBeat: 'empty_throne',
          accent: '#38b6ff',
        });
      }
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...eu continuo passando longe do terraço de Hotland. não tenho estômago pra ver aquele lugar vazio depois de tudo.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      } else if (blueUndyneStrongBond) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...a Undyne não devia ter sumido assim. não depois de finalmente ter baixado a guarda com a gente.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      }
      break;
    }

    case 'neutral_alphys_evacuation': {
      lines.push({
        speaker: 'Alphys',
        portrait: 'alphys_blush',
        text: '* ...A-alô? É a Alphys. Você parou em Hotland... mas o estrago que fez nas Ruínas, em Snowdin e em Waterfall nunca vai sumir.',
        sceneBeat: 'alphys_evac',
        accent: '#ffd659',
      });
      lines.push({
        speaker: 'Alphys',
        portrait: 'alphys_blush',
        text: '* Eu evacuei quem consegui pros abrigos profundos. A Barreira continua fechada, e todos ainda têm medo de cada passo nos dutos.',
        sceneBeat: 'alphys_evac',
        accent: '#ffd659',
      });
      lines.push({
        speaker: 'Alphys',
        portrait: 'alphys_blush',
        text: '* Eu queria... ter tido coragem de te enfrentar lá antes. Pelo menos agora estou cuidando dos que sobraram.',
        sceneBeat: 'alphys_evac',
        accent: '#ffd659',
      });
      if (mettatonAlive) {
        lines.push({
          speaker: 'Mettaton',
          portrait: 'mettaton_ex',
          text: '* ...Desta vez não há holofotes, querida. Só ajudando a doutora a manter as luzes de emergência acesas.',
          sceneBeat: 'alphys_evac_mtt',
          accent: '#ff52b8',
        });
      }
      if (blueUndyneDated) {
        lines.push({
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          text: '* ...O Blue mal falou desde que perdeu a Undyne. E-eu também não sei como seguir depois de ver os dois tão felizes lá no terraço.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#ffd659',
        });
      }
      break;
    }

    default: {
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_serious',
        text: `* ...ei. a Barreira continua fechada desse lado. Toriel: ${torielAlive ? 'viva' : 'caída'}. Zack: ${
          zackAlive ? 'vivo' : 'caído'
        }. Undyne: ${undyneAlive ? 'viva' : 'caída'}. Mettaton: ${mettatonAlive ? 'no ar' : 'fora do ar'}.`,
        sceneBeat: 'mixed_call',
        accent: '#38b6ff',
      });
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_anxious',
        text: `* Muffet: ${muffetAlive ? 'ainda por aí' : 'silenciosa'}. Comuns perdidos: ${res.commonKills}. Chefes perdidos: ${res.bossKills}. só... pensa bem antes do próximo reset.`,
        sceneBeat: 'mixed_call',
        accent: '#38b6ff',
      });
      if (blueUndyneDated && undyneAlive) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_calm',
          text: '* pelo menos a Undyne ainda tá inteira. a gente prometeu se ver de novo no terraço quando a poeira baixar.',
          sceneBeat: 'blue_undyne_bond',
          accent: '#38b6ff',
        });
      } else if (blueUndyneDated && !undyneAlive) {
        lines.push({
          speaker: 'Blue',
          portrait: 'blue_serious',
          text: '* ...e eu ainda sinto falta dela. aquele encontro em Hotland vai ficar na minha cabeça por muito tempo.',
          sceneBeat: 'blue_undyne_memory',
          accent: '#38b6ff',
        });
      }
      break;
    }
  }

  // Closing note from Blue/Alphys acknowledging Asgore & Flowey cleanly
  const asgoreClosing =
    res.asgorePlayerChoice === 'spare'
      ? 'eu soube que você tentou poupar o Asgore antes daquela flor aparecer.'
      : res.asgorePlayerChoice === 'kill'
        ? 'eu soube o que você escolheu fazer com o Asgore antes daquela flor aparecer.'
        : 'ninguém sabe direito o que aconteceu na sala do trono.';
  const floweyClosing =
    res.floweyEndChoice === 'killed'
      ? 'e a flor maluca sumiu de vez.'
      : res.floweyEndChoice === 'spared'
        ? 'e a flor ainda tá por aí em algum lugar.'
        : '';

  lines.push({
    speaker: res.id === 'neutral_alphys_evacuation' ? 'Alphys' : 'Blue',
    portrait: res.id === 'neutral_alphys_evacuation' ? 'alphys_blush' : 'blue_serious',
    text: `* ...${asgoreClosing} ${floweyClosing}`.trim(),
    sceneBeat: 'call_end',
    accent: res.id === 'neutral_alphys_evacuation' ? '#ffd659' : '#38b6ff',
  });

  // Post-call Flowey dialogue ONLY if player spared Flowey
  if (res.floweyEndChoice === 'spared') {
    const repeats = res.repeatCount;
    if (repeats >= 4) {
      lines.push({
        speaker: 'Flowey',
        portrait: 'flowey_wicked',
        text: '* ...De novo? Você completou esse mesmo ciclo mais uma vez só pra ouvir o que muda no telefone? Ha. Eu nem tenho mais paciência pra explicar o final verdadeiro.',
        isFloweyAfterCall: true,
        sceneBeat: 'flowey_after',
        accent: '#ffe44d',
      });
    } else if (repeats >= 2) {
      lines.push({
        speaker: 'Flowey',
        portrait: 'flowey_hesitant',
        text: `* ...Já são ${repeats + 1} finais neutros que você vê. Você gosta mesmo de colecionar consequências, né? Talvez, se parasse de machucar os outros... ou falasse com a Alphys...`,
        isFloweyAfterCall: true,
        sceneBeat: 'flowey_after',
        accent: '#ffe44d',
      });
    } else if (repeats === 1) {
      lines.push({
        speaker: 'Flowey',
        portrait: 'flowey_hesitant',
        text: '* Ei. Eu lembro da sua última chamada neutra. Mudou alguma coisa desta vez... mas a Barreira continua inteira. Se quer o final de verdade, tenta um caminho sem mortes.',
        isFloweyAfterCall: true,
        sceneBeat: 'flowey_after',
        accent: '#ffe44d',
      });
    } else {
      const killedSome = res.commonKills > 0 || res.bossKills > 0;
      lines.push({
        speaker: 'Flowey',
        portrait: killedSome ? 'flowey_wicked' : 'flowey_hesitant',
        text: killedSome
          ? '* ...Por que me poupou se você deixou gente pra trás? Que seja. Se quer mesmo um final diferente, tente voltar... sem tirar nenhuma vida.'
          : '* ...Você não machucou quase ninguém, e ainda me poupou. Eu... não entendo. Volta e tenta falar mais com a Undyne e a Alphys. Talvez exista algo melhor.',
        isFloweyAfterCall: true,
        sceneBeat: 'flowey_after',
        accent: '#ffe44d',
      });
    }
  }

  return lines;
}
