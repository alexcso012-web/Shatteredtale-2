import { SAVE_STORAGE_KEY } from './constants';
import {
  countCommonAndBossKills,
  detectEnemyRegion,
  detectGenocideAbortedRegion,
  getNeutralClearCount,
  IGNORED_ENEMY_IDS,
  isBossEnemyId,
  resolveNeutralEnding,
  splitEncounterSpecies,
  type EnemyEncounterRecord,
  type FriskUndyneTrustState,
  type GenocideTrackingState,
  type NeutralEndingResolution,
} from './neutralEndings';
import { classifyAct5Route, getStoryRouteTone, QUOTA } from './rules';
import { SaveData, StoryFlags } from './types';

export const SAVE_SCHEMA_VERSION = 2 as const;
export type SaveSlotId = 'slot_1' | 'slot_2' | 'slot_3';
export const SAVE_SLOT_IDS: readonly SaveSlotId[] = ['slot_1', 'slot_2', 'slot_3'];
export const ACTIVE_SLOT_STORAGE_KEY = 'shatteredtale_active_save_slot_v2';

export type MemoryRouteId = 'undetermined' | 'pacifist' | 'neutral' | 'true_pacifist' | 'genocide';
export type MemoryEventStatus = 'not_started' | 'in_progress' | 'completed';
export type OptionalActionStatus = 'unavailable' | 'pending' | 'declined' | 'completed' | 'not_recorded';
export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed' | 'not_recorded';

export type LostSoulMemoryGroupId = 'toriel_asgore' | 'undyne' | 'alphys' | 'blue_zack';

export interface StoryEventRecord {
  id: string;
  label: string;
  status: MemoryEventStatus;
  step: number;
  roomId?: string;
  participants: string[];
  route: MemoryRouteId;
  outcome?: string;
  relatedChoices: string[];
  consequences: string[];
  completedAtStep?: number;
  repeatCount: number;
}

export interface ChronologicalLogEntry {
  seq: number;
  eventId: string;
  label: string;
  roomId?: string;
  route: MemoryRouteId;
  status: MemoryEventStatus;
  note?: string;
}

export interface ChoiceRecord {
  id: string;
  option: string;
  eventId?: string;
  step: number;
  route: MemoryRouteId;
  consequences: string[];
}

export interface RelationshipRecord {
  id: string;
  participants: [string, string];
  met: boolean | 'unknown';
  metInEvent?: string;
  hugged?: boolean;
  stage: string;
  romanceActive: boolean;
  sharedEvents: string[];
  notes: string[];
}

export interface CharacterKnowledgeEntry {
  known: boolean;
  sourceEventId?: string;
  learnedAtStep?: number;
}

export interface LostSoulMemoryState {
  status: MemoryEventStatus;
  completedActs: string[];
  pendingActs: string[];
  attacksFaced: number;
  rescued: boolean;
  animationShown: boolean;
  healApplied: boolean;
}

export interface StoryProgressionState {
  ruins: MilestoneStatus;
  snowdin: MilestoneStatus;
  waterfall: MilestoneStatus;
  hotland: MilestoneStatus;
  trueLab: MilestoneStatus;
  newHome: MilestoneStatus;
  asgoreEncountered: MilestoneStatus;
  interventionDone: MilestoneStatus;
  blueTorielFirstMet: MilestoneStatus;
  asrielEncountered: MilestoneStatus;
  lostSoulsSavedCount: number;
  barrierBroken: MilestoneStatus;
  surfaceReached: MilestoneStatus;
  sunsetCompleted: MilestoneStatus;
  creditsCompleted: MilestoneStatus;
}

export interface RouteState {
  current: MemoryRouteId;
  completed: boolean;
  history: Array<{ route: MemoryRouteId; atStep: number; reason: string }>;
}

export interface StoryMemoryData {
  saveSchemaVersion: typeof SAVE_SCHEMA_VERSION;
  slotId: SaveSlotId;
  nextStep: number;
  nextLogSeq: number;
  route: RouteState;
  events: Record<string, StoryEventRecord>;
  chronologicalLog: ChronologicalLogEntry[];
  choices: Record<string, ChoiceRecord>;
  relationships: Record<string, RelationshipRecord>;
  characterKnowledge: Record<string, Record<string, CharacterKnowledgeEntry>>;
  progression: StoryProgressionState;
  optionalActions: Record<string, OptionalActionStatus>;
  lostSouls: Record<LostSoulMemoryGroupId, LostSoulMemoryState>;
  schemaMigration: {
    migratedFromVersion: number | null;
    legacyUnknownFields: string[];
  };
  // V3.9 Neutral Ending tracking (strictly separate from blue_undyne romance & New Home story encounters)
  enemyEncounters?: EnemyEncounterRecord[];
  friskUndyneTrust?: FriskUndyneTrustState;
  genocideTracking?: GenocideTrackingState;
  neutralEnding?: NeutralEndingResolution | null;
}

export interface NarrativeContext {
  route: MemoryRouteId;
  routeCompleted: boolean;
  isTruePacifist: boolean;
  completedEvents: string[];
  pendingEvents: string[];
  knownCharacters: string[];
  choices: Record<string, string>;
  relationships: {
    blueUndyneDated: boolean;
    blueUndyneStage: string;
    blueTorielMet: boolean;
    blueTorielHugged: boolean;
    blueTorielStage: string;
    blueZackStage: string;
    undyneAlphysStage: string;
    torielAsgoreStage: string;
  };
  lostSoulsSavedMask: number;
  barrierBroken: boolean;
  surfaceReached: boolean;
  sunsetCompleted: boolean;
  creditsCompleted: boolean;
  torielStayChoice: 'none' | 'stay' | 'leave';
  knows: (characterId: string, factId: string) => boolean;
}

export const DEFAULT_LOST_SOUL_ACTS: Record<LostSoulMemoryGroupId, string[]> = {
  toriel_asgore: ['tea_memory', 'hold_hands'],
  undyne: ['recall_spaghetti', 'recall_friends'],
  alphys: ['listen_truth', 'remind_hero'],
  blue_zack: ['recall_zack', 'recall_blue', 'hug_brothers'],
};

function createEmptyLostSoulState(id: LostSoulMemoryGroupId): LostSoulMemoryState {
  return {
    status: 'not_started',
    completedActs: [],
    pendingActs: [...DEFAULT_LOST_SOUL_ACTS[id]],
    attacksFaced: 0,
    rescued: false,
    animationShown: false,
    healApplied: false,
  };
}

export function createInitialStoryMemory(slotId: SaveSlotId = 'slot_1'): StoryMemoryData {
  return {
    saveSchemaVersion: SAVE_SCHEMA_VERSION,
    slotId,
    nextStep: 1,
    nextLogSeq: 1,
    route: {
      current: 'undetermined',
      completed: false,
      history: [{ route: 'undetermined', atStep: 0, reason: 'new_game' }],
    },
    events: {},
    chronologicalLog: [],
    choices: {},
    relationships: {
      blue_undyne: {
        id: 'blue_undyne',
        participants: ['blue', 'undyne'],
        met: 'unknown',
        stage: 'unmet',
        romanceActive: false,
        sharedEvents: [],
        notes: [],
      },
      blue_toriel: {
        id: 'blue_toriel',
        participants: ['blue', 'toriel'],
        met: false,
        hugged: false,
        stage: 'voice_behind_door',
        romanceActive: false, // Strictly maternal dynamic!
        sharedEvents: [],
        notes: [],
      },
      blue_zack: {
        id: 'blue_zack',
        participants: ['blue', 'zack'],
        met: true,
        stage: 'brothers',
        romanceActive: false,
        sharedEvents: [],
        notes: [],
      },
      undyne_alphys: {
        id: 'undyne_alphys',
        participants: ['undyne', 'alphys'],
        met: 'unknown',
        stage: 'unknown',
        romanceActive: false,
        sharedEvents: [],
        notes: [],
      },
      toriel_asgore: {
        id: 'toriel_asgore',
        participants: ['toriel', 'asgore'],
        met: true,
        stage: 'estranged',
        romanceActive: false,
        sharedEvents: [],
        notes: [],
      },
    },
    characterKnowledge: {},
    progression: {
      ruins: 'not_started',
      snowdin: 'not_started',
      waterfall: 'not_started',
      hotland: 'not_started',
      trueLab: 'not_started',
      newHome: 'not_started',
      asgoreEncountered: 'not_started',
      interventionDone: 'not_started',
      blueTorielFirstMet: 'not_started',
      asrielEncountered: 'not_started',
      lostSoulsSavedCount: 0,
      barrierBroken: 'not_started',
      surfaceReached: 'not_started',
      sunsetCompleted: 'not_started',
      creditsCompleted: 'not_started',
    },
    optionalActions: {
      blue_undyne_date: 'unavailable',
      surface_human_chats: 'unavailable',
      toriel_stay_decision: 'unavailable',
    },
    lostSouls: {
      toriel_asgore: createEmptyLostSoulState('toriel_asgore'),
      undyne: createEmptyLostSoulState('undyne'),
      alphys: createEmptyLostSoulState('alphys'),
      blue_zack: createEmptyLostSoulState('blue_zack'),
    },
    schemaMigration: {
      migratedFromVersion: null,
      legacyUnknownFields: [],
    },
    enemyEncounters: [],
    friskUndyneTrust: {
      stage: 'none',
      events: [],
    },
    genocideTracking: {
      started: false,
      reachedRuins: false,
      reachedSnowdin: false,
      reachedWaterfall: false,
      abortedInRegion: 'none',
    },
    neutralEnding: null,
  };
}

export function deriveMemoryRoute(flags: StoryFlags): MemoryRouteId {
  // Check if game is still at the very beginning with no defining actions
  const hasAnyDefiningAction =
    flags.killsCount > 0 ||
    flags.sparesCount > 0 ||
    flags.torielOutcome !== 'none' ||
    flags.zackOutcome !== 'none' ||
    flags.undyneOutcome !== 'none' ||
    flags.mettatonOutcome !== 'none' ||
    flags.ruinsCompleted;
  if (!hasAnyDefiningAction) return 'undetermined';

  const act5 = classifyAct5Route(flags);
  if (act5 === 'true_pacifist') return 'true_pacifist';
  if (act5 === 'genocide') return 'genocide';

  const tone = getStoryRouteTone(flags);
  if (tone === 'genocide') return 'genocide';
  if (tone === 'pacifist') return 'pacifist';
  return 'neutral';
}

export function cloneStoryMemory(data: StoryMemoryData): StoryMemoryData {
  return JSON.parse(JSON.stringify(data)) as StoryMemoryData;
}

export class StoryMemorySystem {
  public data: StoryMemoryData;

  constructor(initial?: StoryMemoryData, slotId: SaveSlotId = 'slot_1') {
    this.data = initial ? cloneStoryMemory(initial) : createInitialStoryMemory(slotId);
  }

  public reset(slotId: SaveSlotId = this.data.slotId): void {
    this.data = createInitialStoryMemory(slotId);
  }

  public getSnapshot(): StoryMemoryData {
    return cloneStoryMemory(this.data);
  }

  public getCurrentRoute(): MemoryRouteId {
    return this.data.route.current;
  }

  private ensureV39Fields(): void {
    if (!Array.isArray(this.data.enemyEncounters)) this.data.enemyEncounters = [];
    if (!this.data.friskUndyneTrust) {
      this.data.friskUndyneTrust = { stage: 'none', events: [] };
    }
    if (!this.data.genocideTracking) {
      this.data.genocideTracking = {
        started: false,
        reachedRuins: false,
        reachedSnowdin: false,
        reachedWaterfall: false,
        abortedInRegion: 'none',
      };
    }
  }

  /**
   * Records a genuine combat encounter outcome (skips tutorial dummy, napstablook, New Home story scenes).
   * Splits compound encounters (e.g. froggit_whimsun) into speciesList without changing Genocide quotas.
   */
  public recordEnemyEncounter(input: {
    enemyId: string;
    outcome: 'killed' | 'spared' | 'fled';
    roomId: string;
    flags: StoryFlags;
    isStoryScene?: boolean;
  }): EnemyEncounterRecord | null {
    if (input.isStoryScene || IGNORED_ENEMY_IDS.has(input.enemyId)) return null;
    this.ensureV39Fields();
    const step = this.data.nextStep++;
    const record: EnemyEncounterRecord = {
      enemyId: input.enemyId,
      speciesList: splitEncounterSpecies(input.enemyId),
      region: detectEnemyRegion(input.enemyId, input.roomId),
      isBoss: isBossEnemyId(input.enemyId),
      outcome: input.outcome,
      step,
      route: deriveMemoryRoute(input.flags),
      roomId: input.roomId,
    };
    this.data.enemyEncounters!.push(record);

    // Chronological Frisk–Undyne betrayal check:
    // ONLY triggers if Frisk kills a monster AFTER Frisk earned Undyne's trust!
    if (
      input.outcome === 'killed' &&
      this.data.friskUndyneTrust!.stage === 'trusted' &&
      typeof this.data.friskUndyneTrust!.trustedAtStep === 'number' &&
      step > this.data.friskUndyneTrust!.trustedAtStep
    ) {
      this.data.friskUndyneTrust!.stage = 'betrayed';
      this.data.friskUndyneTrust!.betrayedAtStep = step;
      this.data.friskUndyneTrust!.events.push(`betrayed_by_kill:${input.enemyId}@${step}`);
      input.flags.friskUndyneTrust = 'betrayed';
    }

    this.updateGenocideAbortStatus(input.flags);
    return record;
  }

  public getCommonKillCount(flags: StoryFlags): number {
    return countCommonAndBossKills(flags, this.data.enemyEncounters).commonKills;
  }

  public getBossKillCount(flags: StoryFlags): number {
    return countCommonAndBossKills(flags, this.data.enemyEncounters).bossKills;
  }

  /**
   * Updates Frisk's own trust relationship with Undyne.
   * NEVER call this for blue_undyne_date — that is Blue & Undyne's relationship, not Frisk's!
   */
  public markFriskUndyneTrust(stage: 'spared' | 'trusted' | 'betrayed', eventTag: string, flags: StoryFlags): void {
    this.ensureV39Fields();
    const trust = this.data.friskUndyneTrust!;
    const step = this.data.nextStep++;
    if (!trust.events.includes(eventTag)) trust.events.push(eventTag);

    if (stage === 'spared' && trust.stage === 'none') {
      trust.stage = 'spared';
    } else if (stage === 'trusted' && trust.stage !== 'betrayed') {
      trust.stage = 'trusted';
      if (typeof trust.trustedAtStep !== 'number') {
        trust.trustedAtStep = step;
      }
    } else if (stage === 'betrayed') {
      if (typeof trust.trustedAtStep === 'number' && step > trust.trustedAtStep) {
        trust.stage = 'betrayed';
        trust.betrayedAtStep = step;
      }
    }
    flags.friskUndyneTrust = trust.stage;
  }

  /** Records Genocide quota progression and abort region strictly for Neutral Alphys evacuation recognition. */
  public updateGenocideAbortStatus(flags: StoryFlags): void {
    this.ensureV39Fields();
    const gt = this.data.genocideTracking!;
    const r = flags.killsRuins ?? 0;
    const s = flags.killsSnowdin ?? 0;
    const w = flags.killsWaterfall ?? 0;
    if (r >= QUOTA.ruins) {
      gt.started = true;
      gt.reachedRuins = true;
    }
    if (gt.reachedRuins && flags.torielOutcome === 'killed' && s >= QUOTA.snowdin) {
      gt.reachedSnowdin = true;
    }
    if (gt.reachedSnowdin && flags.zackOutcome === 'killed' && w >= QUOTA.waterfall) {
      gt.reachedWaterfall = true;
    }
    if (gt.started) {
      const detected = detectGenocideAbortedRegion(flags, gt.abortedInRegion);
      if (detected !== 'none' && classifyAct5Route(flags) === 'neutral') {
        gt.abortedInRegion = detected;
        flags.genocideAbortedRegion = detected;
      }
    }
  }

  public resolveAndLockNeutralEnding(flags: StoryFlags, previousNeutralClears?: number): NeutralEndingResolution | null {
    this.ensureV39Fields();
    if (classifyAct5Route(flags) !== 'neutral') {
      return null;
    }
    const resolution = resolveNeutralEnding(flags, {
      enemyEncounters: this.data.enemyEncounters,
      friskUndyneTrust: this.data.friskUndyneTrust,
      genocideTracking: this.data.genocideTracking,
      relationships: this.data.relationships,
      blueTorielMet: Boolean(flags.blueTorielMet || this.data.relationships.blue_toriel?.met === true),
      asgorePlayerChoice:
        flags.asgorePlayerChoice === 'spare' || flags.asgorePlayerChoice === 'kill'
          ? flags.asgorePlayerChoice
          : 'none',
      previousNeutralClears:
        typeof previousNeutralClears === 'number' ? previousNeutralClears : getNeutralClearCount(),
    });
    if (!resolution) return null;
    this.data.neutralEnding = resolution;
    flags.neutralEndingId = resolution.id;
    flags.neutralEndingJson = JSON.stringify(resolution);
    this.recordEvent({
      id: `neutral_ending_${resolution.id}`,
      label: `Final Neutro: ${resolution.title}`,
      status: 'completed',
      participants: ['frisk', 'blue'],
      route: 'neutral',
      outcome: resolution.id,
      consequences: [
        `ruler:${resolution.ruler}`,
        `barrier:intact`,
        `flowey:${resolution.floweyEndChoice}`,
        `asgore_choice:${resolution.asgorePlayerChoice}`,
      ],
    });
    return resolution;
  }

  public getLockedNeutralEnding(flags: StoryFlags): NeutralEndingResolution | null {
    if (this.data.neutralEnding && this.data.neutralEnding.id) {
      return this.data.neutralEnding;
    }
    if (flags.neutralEndingJson) {
      try {
        const parsed = JSON.parse(flags.neutralEndingJson) as NeutralEndingResolution;
        if (parsed && parsed.id) {
          this.data.neutralEnding = parsed;
          return parsed;
        }
      } catch {
        // ignore parse error
      }
    }
    return null;
  }

  public updateRoute(flags: StoryFlags, reason = 'state_sync'): MemoryRouteId {
    const next = deriveMemoryRoute(flags);
    if (next !== this.data.route.current) {
      this.data.route.current = next;
      this.data.route.history.push({
        route: next,
        atStep: this.data.nextStep,
        reason,
      });
    }
    this.data.route.completed = Boolean(
      flags.act5Completed || flags.creditsCompleted || flags.genocideCompleted || flags.surfaceSunsetDone
    );
    return this.data.route.current;
  }

  public recordEvent(input: {
    id: string;
    label: string;
    status: MemoryEventStatus;
    roomId?: string;
    participants?: string[];
    route?: MemoryRouteId;
    outcome?: string;
    relatedChoices?: string[];
    consequences?: string[];
    allowRepeat?: boolean;
    note?: string;
  }): StoryEventRecord {
    const existing = this.data.events[input.id];
    const route = input.route ?? this.data.route.current;
    const participants = input.participants ?? existing?.participants ?? [];
    const relatedChoices = Array.from(
      new Set([...(existing?.relatedChoices ?? []), ...(input.relatedChoices ?? [])])
    );
    const consequences = Array.from(
      new Set([...(existing?.consequences ?? []), ...(input.consequences ?? [])])
    );

    if (existing) {
      // Idempotency: completed events do not re-complete or inflate repeat counters unless explicitly requested
      if (existing.status === 'completed' && input.status === 'completed' && !input.allowRepeat) {
        if (input.outcome && !existing.outcome) existing.outcome = input.outcome;
        existing.relatedChoices = relatedChoices;
        existing.consequences = consequences;
        return existing;
      }
      if (existing.status === 'completed' && input.status !== 'completed') {
        return existing;
      }
      const becameCompleted = existing.status !== 'completed' && input.status === 'completed';
      existing.status = input.status;
      existing.label = input.label || existing.label;
      if (input.roomId) existing.roomId = input.roomId;
      existing.participants = Array.from(new Set([...existing.participants, ...participants]));
      existing.outcome = input.outcome ?? existing.outcome;
      existing.relatedChoices = relatedChoices;
      existing.consequences = consequences;
      if (becameCompleted) {
        existing.completedAtStep = this.data.nextStep++;
        existing.repeatCount += 1;
        this.appendLog(existing.id, existing.label, existing.roomId, route, 'completed', input.note);
      } else if (input.allowRepeat && input.status === 'completed') {
        existing.repeatCount += 1;
        this.appendLog(existing.id, existing.label, existing.roomId, route, 'completed', input.note);
      }
      return existing;
    }

    const step = this.data.nextStep++;
    const rec: StoryEventRecord = {
      id: input.id,
      label: input.label,
      status: input.status,
      step,
      roomId: input.roomId,
      participants,
      route,
      outcome: input.outcome,
      relatedChoices,
      consequences,
      completedAtStep: input.status === 'completed' ? step : undefined,
      repeatCount: input.status === 'completed' ? 1 : 0,
    };
    this.data.events[input.id] = rec;
    this.appendLog(rec.id, rec.label, rec.roomId, route, rec.status, input.note);
    return rec;
  }

  private appendLog(
    eventId: string,
    label: string,
    roomId: string | undefined,
    route: MemoryRouteId,
    status: MemoryEventStatus,
    note?: string
  ): void {
    // Prevent consecutive duplicate completed log lines for identical eventId
    const last = this.data.chronologicalLog[this.data.chronologicalLog.length - 1];
    if (last && last.eventId === eventId && last.status === status && status !== 'in_progress') {
      return;
    }
    this.data.chronologicalLog.push({
      seq: this.data.nextLogSeq++,
      eventId,
      label,
      roomId,
      route,
      status,
      note,
    });
  }

  public hasEvent(eventId: string, requiredStatus: MemoryEventStatus = 'completed'): boolean {
    const rec = this.data.events[eventId];
    if (!rec) return false;
    if (requiredStatus === 'completed') return rec.status === 'completed';
    if (requiredStatus === 'in_progress') return rec.status === 'in_progress' || rec.status === 'completed';
    return true;
  }

  public getEventStatus(eventId: string): MemoryEventStatus {
    return this.data.events[eventId]?.status ?? 'not_started';
  }

  public getEventHistory(): ChronologicalLogEntry[] {
    return [...this.data.chronologicalLog];
  }

  public recordChoice(input: {
    id: string;
    option: string;
    eventId?: string;
    consequences?: string[];
  }): ChoiceRecord {
    const rec: ChoiceRecord = {
      id: input.id,
      option: input.option,
      eventId: input.eventId,
      step: this.data.nextStep++,
      route: this.data.route.current,
      consequences: input.consequences ?? [],
    };
    this.data.choices[input.id] = rec;
    return rec;
  }

  public getChoice(id: string): ChoiceRecord | null {
    return this.data.choices[id] ?? null;
  }

  public getRelationship(id: string): RelationshipRecord | null {
    return this.data.relationships[id] ?? null;
  }

  public setRelationship(
    id: string,
    patch: Partial<Omit<RelationshipRecord, 'id' | 'participants'>>,
    participants?: [string, string]
  ): RelationshipRecord {
    const existing = this.data.relationships[id];
    const next: RelationshipRecord = existing
      ? {
          ...existing,
          ...patch,
          sharedEvents: Array.from(
            new Set([...existing.sharedEvents, ...(patch.sharedEvents ?? [])])
          ),
          notes: Array.from(new Set([...existing.notes, ...(patch.notes ?? [])])),
        }
      : {
          id,
          participants: participants ?? [id, id],
          met: patch.met ?? false,
          metInEvent: patch.metInEvent,
          hugged: patch.hugged ?? false,
          stage: patch.stage ?? 'initial',
          romanceActive: id === 'blue_toriel' ? false : Boolean(patch.romanceActive),
          sharedEvents: patch.sharedEvents ?? [],
          notes: patch.notes ?? [],
        };
    // Enforce absolute rule: Blue & Toriel dynamic is strictly maternal
    if (id === 'blue_toriel') {
      next.romanceActive = false;
    }
    this.data.relationships[id] = next;
    return next;
  }

  public grantKnowledge(characterId: string, factId: string, sourceEventId?: string): void {
    if (!this.data.characterKnowledge[characterId]) {
      this.data.characterKnowledge[characterId] = {};
    }
    if (this.data.characterKnowledge[characterId][factId]?.known) return;
    this.data.characterKnowledge[characterId][factId] = {
      known: true,
      sourceEventId,
      learnedAtStep: this.data.nextStep++,
    };
  }

  public doesCharacterKnow(characterId: string, factId: string): boolean {
    return Boolean(this.data.characterKnowledge[characterId]?.[factId]?.known);
  }

  public getCharacterKnowledge(characterId: string): Record<string, CharacterKnowledgeEntry> {
    return { ...(this.data.characterKnowledge[characterId] ?? {}) };
  }

  public getStoryProgress(): StoryProgressionState {
    return { ...this.data.progression };
  }

  public setOptionalAction(id: string, status: OptionalActionStatus): void {
    const prev = this.data.optionalActions[id];
    if (prev === 'completed' && status !== 'completed') return;
    this.data.optionalActions[id] = status;
  }

  public getOptionalAction(id: string): OptionalActionStatus {
    return this.data.optionalActions[id] ?? 'unavailable';
  }

  public recordLostSoulAttack(groupId: LostSoulMemoryGroupId): void {
    const st = this.data.lostSouls[groupId];
    if (!st) return;
    st.attacksFaced += 1;
    if (st.status === 'not_started') st.status = 'in_progress';
  }

  public isLostSoulActDone(groupId: LostSoulMemoryGroupId, actId: string): boolean {
    return this.data.lostSouls[groupId]?.completedActs.includes(actId) ?? false;
  }

  public recordLostSoulAct(
    groupId: LostSoulMemoryGroupId,
    actId: string,
    allActIds: string[]
  ): { accepted: boolean; completedAll: boolean; completedCount: number; totalCount: number } {
    const st = this.data.lostSouls[groupId];
    if (!st || !allActIds.includes(actId)) {
      return {
        accepted: false,
        completedAll: Boolean(st?.rescued),
        completedCount: st?.completedActs.length ?? 0,
        totalCount: allActIds.length,
      };
    }
    if (st.rescued || st.completedActs.includes(actId)) {
      return {
        accepted: false,
        completedAll: st.rescued,
        completedCount: st.completedActs.length,
        totalCount: allActIds.length,
      };
    }
    st.completedActs.push(actId);
    st.pendingActs = allActIds.filter((a) => !st.completedActs.includes(a));
    st.status = st.pendingActs.length === 0 ? 'completed' : 'in_progress';
    const completedAll = st.pendingActs.length === 0;
    return {
      accepted: true,
      completedAll,
      completedCount: st.completedActs.length,
      totalCount: allActIds.length,
    };
  }

  public completeLostSoulGroup(groupId: LostSoulMemoryGroupId, healApplied = true): boolean {
    const st = this.data.lostSouls[groupId];
    if (!st || st.rescued) return false;
    st.rescued = true;
    st.status = 'completed';
    st.animationShown = true;
    st.healApplied = healApplied;
    st.pendingActs = [];
    this.data.progression.lostSoulsSavedCount = Object.values(this.data.lostSouls).filter((g) => g.rescued).length;
    this.recordEvent({
      id: `lost_soul_saved_${groupId}`,
      label: `Alma Perdida salva: ${groupId}`,
      status: 'completed',
      participants: ['frisk', groupId],
      outcome: 'rescued',
      consequences: ['soul_restored'],
    });
    return true;
  }

  public serializeLostSoulActsMap(): string {
    const out: Record<string, string[]> = {};
    for (const id of Object.keys(this.data.lostSouls) as LostSoulMemoryGroupId[]) {
      out[id] = [...this.data.lostSouls[id].completedActs];
    }
    return JSON.stringify(out);
  }

  public restoreLostSoulActsFromJson(raw: string | undefined, mask: number): void {
    const bitFor: Record<LostSoulMemoryGroupId, number> = {
      toriel_asgore: 1,
      undyne: 2,
      alphys: 4,
      blue_zack: 8,
    };
    let parsed: Record<string, string[]> = {};
    if (raw) {
      try {
        const candidate = JSON.parse(raw);
        if (candidate && typeof candidate === 'object') parsed = candidate;
      } catch {
        parsed = {};
      }
    }
    for (const id of Object.keys(DEFAULT_LOST_SOUL_ACTS) as LostSoulMemoryGroupId[]) {
      const validIds = DEFAULT_LOST_SOUL_ACTS[id];
      const st = this.data.lostSouls[id];
      const loaded = Array.isArray(parsed[id])
        ? Array.from(new Set(parsed[id].filter((a) => validIds.includes(a))))
        : [];
      const bitSaved = (mask & bitFor[id]) !== 0;
      if (bitSaved) {
        st.completedActs = [...validIds];
        st.pendingActs = [];
        st.rescued = true;
        st.status = 'completed';
      } else {
        st.completedActs = loaded;
        st.pendingActs = validIds.filter((a) => !loaded.includes(a));
        st.rescued = false;
        st.status = loaded.length > 0 ? 'in_progress' : 'not_started';
      }
    }
    this.data.progression.lostSoulsSavedCount = Object.values(this.data.lostSouls).filter((g) => g.rescued).length;
  }

  public canTriggerEvent(eventId: string, flags: StoryFlags): boolean {
    const route = deriveMemoryRoute(flags);
    const tpOnlyEvents = new Set([
      'toriel_intervention',
      'blue_toriel_first_meeting',
      'asriel_boss',
      'asriel_reunion_barrier',
      'asriel_hug',
      'reunion_awakening',
      'surface_sunset',
      'credits_true_pacifist',
      'new_home_the_end',
    ]);
    if (tpOnlyEvents.has(eventId) && route !== 'true_pacifist') {
      return false;
    }
    if (eventId === 'surface_humans' && (!flags.barrierBroken || route !== 'true_pacifist')) {
      return false;
    }
    if (eventId === 'blue_toriel_first_meeting' && this.hasEvent('blue_toriel_first_meeting')) {
      return false;
    }
    return true;
  }

  /** Idempotent sync from legacy StoryFlags into canonical StoryMemorySystem. */
  public syncFromFlags(flags: StoryFlags, currentRoomId?: string): void {
    const route = this.updateRoute(flags, 'sync_from_flags');

    const setMile = (cond: boolean, key: keyof StoryProgressionState) => {
      if (key === 'lostSoulsSavedCount') return;
      if (cond) this.data.progression[key] = 'completed';
    };

    if (flags.torielMet) {
      this.recordEvent({ id: 'met_toriel', label: 'Conheceu Toriel', status: 'completed', participants: ['frisk', 'toriel'], route });
      this.grantKnowledge('toriel', 'met_frisk', 'met_toriel');
    }
    if (flags.blueFirstMet) {
      this.recordEvent({ id: 'met_blue', label: 'Conheceu Blue Natsuki', status: 'completed', participants: ['frisk', 'blue'], route });
      this.grantKnowledge('blue', 'met_frisk', 'met_blue');
    }
    if (flags.bridgeBrothersMet) {
      this.recordEvent({ id: 'met_zack', label: 'Conheceu Zack', status: 'completed', participants: ['frisk', 'zack', 'blue'], route });
      this.grantKnowledge('zack', 'met_frisk', 'met_zack');
      this.setRelationship('blue_zack', { met: true, stage: 'brothers_active', sharedEvents: ['met_zack'] });
    }
    if (flags.undyneAmbushDone || flags.undyneBossDone) {
      this.recordEvent({ id: 'met_undyne', label: 'Encontrou Undyne', status: 'completed', participants: ['frisk', 'undyne'], route });
      this.grantKnowledge('undyne', 'met_frisk', 'met_undyne');
    }
    if (flags.alphysLabVisited) {
      this.recordEvent({ id: 'met_alphys', label: 'Conheceu Alphys', status: 'completed', participants: ['frisk', 'alphys'], route });
      this.grantKnowledge('alphys', 'met_frisk', 'met_alphys');
    }
    if (flags.ruinsCompleted) setMile(true, 'ruins');
    if (flags.snowdinCompleted) setMile(true, 'snowdin');
    if (flags.waterfallCompleted) setMile(true, 'waterfall');
    if (flags.hotlandCompleted) setMile(true, 'hotland');
    if (flags.trueLabCompleted) setMile(true, 'trueLab');
    if (flags.newHomeEntered) {
      setMile(true, 'newHome');
      this.recordEvent({ id: 'entered_new_home', label: 'Chegou a New Home', status: 'completed', roomId: 'new_home_entry', participants: ['frisk'], route });
    }
    if (flags.theEndEntered && route === 'true_pacifist') {
      this.recordEvent({ id: 'entered_the_end', label: 'Alcançou o corredor The End', status: 'completed', roomId: 'new_home_the_end', participants: ['frisk'], route });
    }

    // Blue & Undyne date relationship continuity
    if (flags.blueUndyneDateDone) {
      this.setOptionalAction('blue_undyne_date', 'completed');
      this.setRelationship('blue_undyne', {
        met: true,
        metInEvent: 'blue_undyne_date',
        stage: 'romantic_bonded',
        romanceActive: true,
        sharedEvents: ['blue_undyne_date'],
        notes: ['Encontro no terraço de Hotland concluído'],
      });
      this.grantKnowledge('blue', 'undyne_date_done', 'blue_undyne_date');
      this.grantKnowledge('undyne', 'blue_date_done', 'blue_undyne_date');
      this.recordEvent({ id: 'blue_undyne_date', label: 'Concluiu o encontro de Blue e Undyne', status: 'completed', participants: ['frisk', 'blue', 'undyne', 'alphys'], route });
    } else if (flags.waterfallCompleted && flags.killsCount === 0 && flags.undyneOutcome === 'spared') {
      const curAction = this.data.optionalActions.blue_undyne_date;
      if (curAction !== 'completed' && curAction !== 'not_recorded') {
        this.setOptionalAction('blue_undyne_date', 'pending');
      }
      this.setRelationship('blue_undyne', {
        met: true,
        stage: 'allies',
        romanceActive: false,
      });
    }

    if (flags.undyneOutcome === 'spared' && flags.alphysLabVisited) {
      this.setRelationship('undyne_alphys', { met: true, stage: 'close_friends', sharedEvents: ['hotland_lab'] });
    }

    if (flags.blueTorielMet && route === 'true_pacifist') {
      setMile(true, 'blueTorielFirstMet');
      this.setRelationship('blue_toriel', {
        met: true,
        metInEvent: 'blue_toriel_first_meeting',
        hugged: true,
        stage: 'maternal_warm',
        romanceActive: false,
        sharedEvents: ['blue_toriel_first_meeting'],
      });
      this.grantKnowledge('toriel', 'blue_met_personally', 'blue_toriel_first_meeting');
      this.grantKnowledge('blue', 'toriel_met_personally', 'blue_toriel_first_meeting');
      this.grantKnowledge('asgore', 'blue_toriel_met', 'blue_toriel_first_meeting');
      this.grantKnowledge('undyne', 'blue_toriel_met', 'blue_toriel_first_meeting');
      this.grantKnowledge('zack', 'blue_toriel_met', 'blue_toriel_first_meeting');
      this.grantKnowledge('alphys', 'blue_toriel_met', 'blue_toriel_first_meeting');
    }

    if (flags.asgoreBattleDone) setMile(true, 'asgoreEncountered');
    if (flags.asrielCheckpoint && route === 'true_pacifist') {
      setMile(true, 'interventionDone');
      setMile(true, 'asrielEncountered');
    }

    this.restoreLostSoulActsFromJson(flags.asrielLostSoulActsJson, flags.asrielLostSoulsMask ?? 0);

    if (flags.barrierBroken) {
      setMile(true, 'barrierBroken');
      this.setOptionalAction('surface_human_chats', 'pending');
      this.setOptionalAction('toriel_stay_decision', 'pending');
      if (route === 'true_pacifist') {
        this.setRelationship('toriel_asgore', { met: true, stage: 'peaceful_coparents_friends', sharedEvents: ['barrier_broken'] });
      }
    }
    if (currentRoomId === 'surface_overlook' && flags.barrierBroken) {
      setMile(true, 'surfaceReached');
      this.recordEvent({ id: 'surface_reached', label: 'Alcançou a superfície', status: 'completed', roomId: 'surface_overlook', participants: ['frisk'], route });
    }
    if (flags.surfaceSunsetDone) {
      setMile(true, 'sunsetCompleted');
    }
    if (flags.torielStayChoice === 'stay' || flags.torielStayChoice === 'leave') {
      this.setOptionalAction('toriel_stay_decision', 'completed');
      this.recordChoice({
        id: 'toriel_stay_choice',
        option: flags.torielStayChoice,
        eventId: 'surface_sunset',
        consequences: [flags.torielStayChoice === 'stay' ? 'stays_with_toriel' : 'travels_own_path'],
      });
    }
    if (flags.creditsCompleted) {
      setMile(true, 'creditsCompleted');
    }

    // V3.9 Neutral tracking sync (read-only/additive; does not affect Genocide quotas or True Pacifist scenes)
    this.ensureV39Fields();
    this.updateGenocideAbortStatus(flags);
    if (flags.asgorePlayerChoice === 'spare' || flags.asgorePlayerChoice === 'kill') {
      this.recordChoice({
        id: 'asgore_player_choice',
        option: flags.asgorePlayerChoice,
        eventId: 'post_asgore_neutral_choice',
        consequences: [`asgore_player_choice:${flags.asgorePlayerChoice}`],
      });
    }
    if (flags.floweyEndChoice === 'spared' || flags.floweyEndChoice === 'killed') {
      this.recordChoice({
        id: 'flowey_end_choice',
        option: String(flags.floweyEndChoice),
        eventId: 'post_omega_flowey_choice',
        consequences: [`flowey_end:${flags.floweyEndChoice}`],
      });
    }
  }

  public getNarrativeContext(flags: StoryFlags): NarrativeContext {
    const bt = this.data.relationships.blue_toriel;
    const bu = this.data.relationships.blue_undyne;
    const bz = this.data.relationships.blue_zack;
    const ua = this.data.relationships.undyne_alphys;
    const ta = this.data.relationships.toriel_asgore;
    const completedEvents = Object.values(this.data.events)
      .filter((e) => e.status === 'completed')
      .map((e) => e.id);
    const pendingEvents = Object.entries(this.data.optionalActions)
      .filter(([, s]) => s === 'pending')
      .map(([k]) => k);
    const choicesMap: Record<string, string> = {};
    for (const [k, v] of Object.entries(this.data.choices)) {
      choicesMap[k] = v.option;
    }
    const route = this.data.route.current;
    return {
      route,
      routeCompleted: this.data.route.completed,
      isTruePacifist: route === 'true_pacifist',
      completedEvents,
      pendingEvents,
      knownCharacters: Object.keys(this.data.characterKnowledge),
      choices: choicesMap,
      relationships: {
        blueUndyneDated: Boolean(bu?.romanceActive || flags.blueUndyneDateDone),
        blueUndyneStage: bu?.stage ?? 'unknown',
        blueTorielMet: Boolean(bt?.met === true || flags.blueTorielMet),
        blueTorielHugged: Boolean(bt?.hugged),
        blueTorielStage: bt?.stage ?? 'unknown',
        blueZackStage: bz?.stage ?? 'unknown',
        undyneAlphysStage: ua?.stage ?? 'unknown',
        torielAsgoreStage: ta?.stage ?? 'unknown',
      },
      lostSoulsSavedMask: flags.asrielLostSoulsMask ?? 0,
      barrierBroken: Boolean(flags.barrierBroken),
      surfaceReached: this.data.progression.surfaceReached === 'completed',
      sunsetCompleted: this.data.progression.sunsetCompleted === 'completed' || Boolean(flags.surfaceSunsetDone),
      creditsCompleted: this.data.progression.creditsCompleted === 'completed' || Boolean(flags.creditsCompleted),
      torielStayChoice: flags.torielStayChoice ?? 'none',
      knows: (characterId: string, factId: string) => this.doesCharacterKnow(characterId, factId),
    };
  }

  public exportDebugReport(flags: StoryFlags): string {
    this.ensureV39Fields();
    const counts = countCommonAndBossKills(flags, this.data.enemyEncounters);
    const activeNeutral =
      this.getLockedNeutralEnding(flags) ??
      (classifyAct5Route(flags) === 'neutral'
        ? resolveNeutralEnding(flags, {
            enemyEncounters: this.data.enemyEncounters,
            friskUndyneTrust: this.data.friskUndyneTrust,
            genocideTracking: this.data.genocideTracking,
            relationships: this.data.relationships,
            blueTorielMet: Boolean(flags.blueTorielMet || this.data.relationships.blue_toriel?.met === true),
            asgorePlayerChoice: flags.asgorePlayerChoice ?? 'none',
            previousNeutralClears: getNeutralClearCount(),
          })
        : null);
    const report = {
      saveSchemaVersion: this.data.saveSchemaVersion,
      slotId: this.data.slotId,
      route: this.data.route,
      progression: this.data.progression,
      optionalActions: this.data.optionalActions,
      lostSouls: this.data.lostSouls,
      relationships: this.data.relationships,
      choices: this.data.choices,
      characterKnowledge: this.data.characterKnowledge,
      events: this.data.events,
      chronologicalLog: this.data.chronologicalLog,
      schemaMigration: this.data.schemaMigration,
      neutralDebug: {
        neutralEndingId: activeNeutral?.id ?? (flags.neutralEndingId || 'none'),
        neutralEnding: activeNeutral,
        commonKills: counts.commonKills,
        bossKills: counts.bossKills,
        hasDetailedEncounterLog: counts.hasDetailedLog,
        enemyEncounterCount: this.data.enemyEncounters?.length ?? 0,
        keyCharacterOutcomes: {
          toriel: flags.torielOutcome,
          zack: flags.zackOutcome,
          undyne: flags.undyneOutcome,
          mettaton: flags.mettatonOutcome,
          muffet: flags.muffetOutcome,
          royalGuards: flags.rgOutcome,
          alphys: 'alive_not_killed',
        },
        asgorePlayerChoice: flags.asgorePlayerChoice ?? 'none',
        floweyEndChoice: flags.floweyEndChoice ?? 'none',
        friskUndyneTrust: this.data.friskUndyneTrust,
        genocideAbortedRegion: this.data.genocideTracking?.abortedInRegion ?? flags.genocideAbortedRegion ?? 'none',
        previousNeutralClearsProfile: getNeutralClearCount(),
      },
      narrativeContextSummary: {
        route: this.data.route.current,
        isTruePacifist: this.data.route.current === 'true_pacifist',
        blueTorielMet: Boolean(flags.blueTorielMet || this.data.relationships.blue_toriel?.met === true),
        blueUndyneDated: Boolean(flags.blueUndyneDateDone || this.data.relationships.blue_undyne?.romanceActive),
        torielStayChoice: flags.torielStayChoice,
      },
    };
    return JSON.stringify(report, null, 2);
  }
}

/** Safe migration for legacy V1/V3.7 saves into Save Schema V2 with StoryMemorySystem. */
export function migrateLegacySaveMemory(save: SaveData, slotId: SaveSlotId = 'slot_1'): StoryMemoryData {
  if (save.memory && save.memory.saveSchemaVersion === SAVE_SCHEMA_VERSION) {
    const mem = cloneStoryMemory(save.memory);
    mem.slotId = save.slotId ?? slotId;
    if (!Array.isArray(mem.enemyEncounters)) mem.enemyEncounters = [];
    if (!mem.friskUndyneTrust) mem.friskUndyneTrust = { stage: 'none', events: [] };
    if (!mem.genocideTracking) {
      mem.genocideTracking = {
        started: false,
        reachedRuins: false,
        reachedSnowdin: false,
        reachedWaterfall: false,
        abortedInRegion: 'none',
      };
    }
    return mem;
  }

  const sys = new StoryMemorySystem(createInitialStoryMemory(save.slotId ?? slotId));
  sys.data.schemaMigration.migratedFromVersion = save.version ?? 1;
  const unknownFields: string[] = [];
  if (!save.flags.blueUndyneDateDone) unknownFields.push('blue_undyne_date');
  if (!save.flags.blueTorielMet) unknownFields.push('blue_toriel_met');
  if (save.flags.torielStayChoice === undefined || save.flags.torielStayChoice === 'none') {
    unknownFields.push('toriel_stay_choice');
  }
  if (!save.flags.creditsCompleted) unknownFields.push('credits_completed');
  sys.data.schemaMigration.legacyUnknownFields = unknownFields;

  // Mark unrecorded relationship fields as 'unknown' rather than fabricating history
  if (!save.flags.blueUndyneDateDone) {
    sys.data.relationships.blue_undyne.met = 'unknown';
    sys.data.optionalActions.blue_undyne_date = 'not_recorded';
  }
  if (!save.flags.blueTorielMet) {
    sys.data.relationships.blue_toriel.met = 'unknown';
  }
  if (save.flags.torielStayChoice === undefined || save.flags.torielStayChoice === 'none') {
    sys.data.optionalActions.toriel_stay_decision = 'not_recorded';
  }
  if (!save.flags.creditsCompleted) {
    sys.data.progression.creditsCompleted = 'not_recorded';
  }

  sys.syncFromFlags(save.flags, save.roomId);
  return sys.getSnapshot();
}

function getStorage(): Storage | null {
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

export function getSlotStorageKey(slotId: SaveSlotId): string {
  return `${SAVE_STORAGE_KEY}_${slotId}`;
}

export function getActiveSaveSlot(): SaveSlotId {
  const storage = getStorage();
  if (!storage) return 'slot_1';
  const raw = storage.getItem(ACTIVE_SLOT_STORAGE_KEY);
  if (raw === 'slot_1' || raw === 'slot_2' || raw === 'slot_3') return raw;
  return 'slot_1';
}

export function setActiveSaveSlot(slotId: SaveSlotId): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(ACTIVE_SLOT_STORAGE_KEY, slotId);
}

export function loadSaveSlot(slotId: SaveSlotId): SaveData | null {
  const storage = getStorage();
  if (!storage) return null;
  const raw =
    storage.getItem(getSlotStorageKey(slotId)) ??
    (slotId === 'slot_1' ? storage.getItem(SAVE_STORAGE_KEY) : null);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || typeof parsed !== 'object' || !parsed.roomId || !parsed.stats || !parsed.flags) {
      return null;
    }
    parsed.slotId = parsed.slotId ?? slotId;
    parsed.memory = migrateLegacySaveMemory(parsed, slotId);
    parsed.version = SAVE_SCHEMA_VERSION;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSaveSlot(slotId: SaveSlotId, data: SaveData): void {
  const storage = getStorage();
  if (!storage) return;
  const payload: SaveData = {
    ...data,
    version: SAVE_SCHEMA_VERSION,
    slotId,
  };
  const json = JSON.stringify(payload);
  storage.setItem(getSlotStorageKey(slotId), json);
  if (slotId === getActiveSaveSlot()) {
    storage.setItem(SAVE_STORAGE_KEY, json);
  }
}
