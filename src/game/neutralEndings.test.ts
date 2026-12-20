import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import {
  getNeutralClearCount,
  getNeutralEpilogueScript,
  PROFILE_NEUTRAL_META_KEY,
  recordNeutralClear,
  resolveNeutralEnding,
  splitEncounterSpecies,
} from './neutralEndings';
import { classifyAct5Route, QUOTA } from './rules';
import { createInitialStoryMemory, loadSaveSlot, StoryMemorySystem, writeSaveSlot } from './storyMemory';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;
}

function makeBaseNeutralFlags() {
  const flags = createInitialFlags();
  flags.act5Started = true;
  flags.ruinsCompleted = true;
  flags.snowdinCompleted = true;
  flags.waterfallCompleted = true;
  flags.hotlandCompleted = true;
  flags.torielOutcome = 'spared';
  flags.zackOutcome = 'spared';
  flags.undyneOutcome = 'spared';
  flags.mettatonOutcome = 'spared';
  flags.muffetOutcome = 'spared';
  flags.rgOutcome = 'spared';
  flags.trueLabCompleted = false; // Keeps Act 5 genuinely Neutral rather than True Pacifist
  flags.asgoreDefeated = true;
  flags.omegaFloweyDefeated = true;
  flags.floweyEndChoice = 'spared';
  flags.asgorePlayerChoice = 'spare';
  return flags;
}

test('1. Neutral Family ending (all main leaders alive, zero kills, not True Pacifist)', () => {
  const flags = makeBaseNeutralFlags();
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_family');
  assert.equal(res.barrierStatus, 'intact');
  const script = getNeutralEpilogueScript(res, flags, { blueTorielMetInTimeline: false });
  assert.ok(script.some((l) => l.speaker === 'Toriel'));
  assert.ok(script.some((l) => l.speaker === 'Zack'));
  assert.ok(script.some((l) => l.speaker === 'Undyne'));
  assert.ok(!script.some((l) => /barreira foi destru[ií]da|todos livres|libertou todos/i.test(l.text)));
});

test('2. Exiled Queen (Undyne Rebellion) when Toriel alive and >=10 common kills in Ruins', () => {
  const flags = makeBaseNeutralFlags();
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  for (let i = 0; i < 10; i++) {
    flags.killsCount += 1;
    flags.killsRuins += 1;
    mem.recordEnemyEncounter({ enemyId: 'froggit', outcome: 'killed', roomId: 'ruins_1', flags });
  }
  const res = mem.resolveAndLockNeutralEnding(flags, 0);
  assert.ok(res);
  assert.equal(res.id, 'neutral_exiled_queen_rebellion');
  assert.equal(res.variation, 'undyne_rebellion');
  assert.equal(res.commonKills, 10);
  assert.equal(res.bossKills, 0);
});

test('3. Undyne Ruler when Toriel killed and common monsters spared', () => {
  const flags = makeBaseNeutralFlags();
  flags.torielOutcome = 'killed';
  flags.killsCount = 1;
  flags.sparesCount = 5;
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_undyne_ruler');
  assert.ok(res.dead.includes('Toriel'));
  assert.ok(res.alive.includes('Undyne'));
});

test('4. Betrayed Undyne chronological trust vs never trusted, and blueUndyneDateDone separation', () => {
  // Case A: blueUndyneDateDone MUST NOT fake Frisk-Undyne trust
  const flagsA = makeBaseNeutralFlags();
  flagsA.blueUndyneDateDone = true;
  flagsA.killsCount = 2;
  flagsA.killsRuins = 2;
  const resA = resolveNeutralEnding(flagsA, { previousNeutralClears: 0 });
  assert.ok(resA);
  assert.equal(resA.id, 'neutral_betrayed_undyne');
  assert.equal(resA.friskUndyneTrust, 'spared');
  assert.equal(resA.variation, 'never_trusted');

  // Case B: Frisk earns Undyne's trust THEN kills a monster -> betrayed_after_trust
  const flagsB = makeBaseNeutralFlags();
  const memB = new StoryMemorySystem(createInitialStoryMemory('slot_2'));
  memB.markFriskUndyneTrust('trusted', 'undyne_house_hangout_completed', flagsB);
  flagsB.killsCount = 1;
  flagsB.killsHotland = 1;
  memB.recordEnemyEncounter({ enemyId: 'vulkin', outcome: 'killed', roomId: 'hotland_1', flags: flagsB });
  const resB = memB.resolveAndLockNeutralEnding(flagsB, 0);
  assert.ok(resB);
  assert.equal(resB.id, 'neutral_betrayed_undyne');
  assert.equal(resB.friskUndyneTrust, 'betrayed');
  assert.equal(resB.variation, 'betrayed_after_trust');
});

test('5. Exiled Queen (Toriel resigns with Blue) when Undyne is killed', () => {
  const flags = makeBaseNeutralFlags();
  flags.undyneOutcome = 'killed';
  flags.killsCount = 1;
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_exiled_queen_rebellion');
  assert.equal(res.variation, 'toriel_resigns_with_blue');
  const script = getNeutralEpilogueScript(res, flags);
  assert.ok(!script.some((l) => l.speaker === 'Undyne'));
  assert.ok(script.some((l) => l.speaker === 'Blue' && /Ru[ií]nas/i.test(l.text)));
});

test('6. Mettaton Ruler (Toriel & Undyne dead, Mettaton alive)', () => {
  const flags = makeBaseNeutralFlags();
  flags.torielOutcome = 'killed';
  flags.undyneOutcome = 'killed';
  flags.killsCount = 2;
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_mettaton_ruler');
  const script = getNeutralEpilogueScript(res, flags);
  assert.ok(script.some((l) => l.speaker === 'Mettaton'));
  assert.ok(!script.some((l) => l.speaker === 'Toriel' || l.speaker === 'Undyne'));
});

test('7. Zack Ruler (Toriel, Undyne & Mettaton dead, Zack alive)', () => {
  const flags = makeBaseNeutralFlags();
  flags.torielOutcome = 'killed';
  flags.undyneOutcome = 'killed';
  flags.mettatonOutcome = 'killed';
  flags.killsCount = 3;
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_zack_ruler');
  const script = getNeutralEpilogueScript(res, flags);
  assert.ok(script.some((l) => l.speaker === 'Zack'));
});

test('8. Dog Ruler (all four leaders dead, zero common kills)', () => {
  const flags = makeBaseNeutralFlags();
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  flags.torielOutcome = 'killed';
  flags.zackOutcome = 'killed';
  flags.undyneOutcome = 'killed';
  flags.mettatonOutcome = 'killed';
  flags.killsCount = 4;
  for (const [id, room] of [
    ['toriel_boss', 'ruins_end'],
    ['zack_boss', 'snowdin_end'],
    ['undyne_boss', 'waterfall_end'],
    ['mettaton_boss', 'core_end'],
  ] as const) {
    mem.recordEnemyEncounter({ enemyId: id, outcome: 'killed', roomId: room, flags });
  }
  const res = mem.resolveAndLockNeutralEnding(flags, 0);
  assert.ok(res);
  assert.equal(res.id, 'neutral_dog_ruler');
  assert.equal(res.commonKills, 0);
  assert.equal(res.bossKills, 4);
  const script = getNeutralEpilogueScript(res, flags);
  assert.ok(script.some((l) => l.portrait === 'small_white_dog'));
});

test('9. Leaderless (<20 common kills softer vs >=20 common kills harsher)', () => {
  const flagsSoft = makeBaseNeutralFlags();
  flagsSoft.torielOutcome = 'killed';
  flagsSoft.zackOutcome = 'killed';
  flagsSoft.undyneOutcome = 'killed';
  flagsSoft.mettatonOutcome = 'killed';
  flagsSoft.killsCount = 12;
  flagsSoft.killsRuins = 8;
  const resSoft = resolveNeutralEnding(flagsSoft, { previousNeutralClears: 0 });
  assert.ok(resSoft);
  assert.equal(resSoft.id, 'neutral_leaderless');
  assert.equal(resSoft.variation, 'softer');

  const flagsHard = { ...flagsSoft, killsCount: 28, killsRuins: 10, killsSnowdin: 14 };
  const resHard = resolveNeutralEnding(flagsHard, { previousNeutralClears: 0 });
  assert.ok(resHard);
  assert.equal(resHard.id, 'neutral_leaderless');
  assert.equal(resHard.variation, 'harsher');
});

test('10. Alphys Evacuation (Genocide aborted in Hotland after Ruins+Snowdin+Waterfall quotas)', () => {
  const flags = makeBaseNeutralFlags();
  flags.torielOutcome = 'killed';
  flags.zackOutcome = 'killed';
  flags.undyneOutcome = 'killed';
  flags.mettatonOutcome = 'spared';
  flags.killsRuins = QUOTA.ruins;
  flags.killsSnowdin = QUOTA.snowdin;
  flags.killsWaterfall = QUOTA.waterfall;
  flags.killsHotland = 5;
  flags.sparesCount = 1;
  flags.killsCount = QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall + 5 + 3;
  assert.equal(classifyAct5Route(flags), 'neutral');
  const res = resolveNeutralEnding(flags, { previousNeutralClears: 0 });
  assert.ok(res);
  assert.equal(res.id, 'neutral_alphys_evacuation');
  assert.equal(res.genocideAbortedRegion, 'hotland');
  const script = getNeutralEpilogueScript(res, flags);
  assert.ok(script.some((l) => l.speaker === 'Alphys'));
  assert.ok(!script.some((l) => /Alphys morreu|Alphys se matou/i.test(l.text)));
});

test('11. Flowey spare/kill & persistent profile repeat counter reactions', () => {
  const prevStorage = globalThis.localStorage;
  const mockStorage = createMemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });
  try {
    mockStorage.removeItem(PROFILE_NEUTRAL_META_KEY);
    assert.equal(getNeutralClearCount(), 0);

    const flagsKilled = makeBaseNeutralFlags();
    flagsKilled.floweyEndChoice = 'killed';
    const resKilled = resolveNeutralEnding(flagsKilled, { previousNeutralClears: 0 })!;
    const scriptKilled = getNeutralEpilogueScript(resKilled, flagsKilled);
    assert.ok(!scriptKilled.some((l) => l.isFloweyAfterCall));

    const flagsSpared = makeBaseNeutralFlags();
    flagsSpared.floweyEndChoice = 'spared';
    const s0 = getNeutralEpilogueScript(resolveNeutralEnding(flagsSpared, { previousNeutralClears: 0 })!, flagsSpared);
    const s1 = getNeutralEpilogueScript(resolveNeutralEnding(flagsSpared, { previousNeutralClears: 1 })!, flagsSpared);
    const s3 = getNeutralEpilogueScript(resolveNeutralEnding(flagsSpared, { previousNeutralClears: 3 })!, flagsSpared);
    const s5 = getNeutralEpilogueScript(resolveNeutralEnding(flagsSpared, { previousNeutralClears: 5 })!, flagsSpared);
    assert.ok(s0.some((l) => l.isFloweyAfterCall));
    assert.ok(s1.some((l) => l.isFloweyAfterCall && /lembro/i.test(l.text)));
    assert.ok(s3.some((l) => l.isFloweyAfterCall && /4 finais neutros/i.test(l.text)));
    assert.ok(s5.some((l) => l.isFloweyAfterCall && /paci[eê]ncia/i.test(l.text)));

    recordNeutralClear('neutral_family');
    recordNeutralClear('neutral_undyne_ruler');
    assert.equal(getNeutralClearCount(), 2);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { value: prevStorage, configurable: true });
  }
});

test('12. Asgore player choice recorded separately from Flowey ambush', () => {
  const flagsSpare = makeBaseNeutralFlags();
  flagsSpare.asgorePlayerChoice = 'spare';
  const rSpare = resolveNeutralEnding(flagsSpare, { previousNeutralClears: 0 })!;
  assert.equal(rSpare.asgorePlayerChoice, 'spare');
  assert.match(rSpare.summaryText, /poupar Asgore/i);

  const flagsKill = makeBaseNeutralFlags();
  flagsKill.asgorePlayerChoice = 'kill';
  const rKill = resolveNeutralEnding(flagsKill, { previousNeutralClears: 0 })!;
  assert.equal(rKill.asgorePlayerChoice, 'kill');
  assert.match(rKill.summaryText, /finalizar Asgore/i);
});

test('13. Compound encounters split cleanly, New Home story skipped, and multi-slot isolation preserved', () => {
  assert.deepEqual(splitEncounterSpecies('froggit_whimsun'), ['froggit', 'whimsun']);
  assert.deepEqual(splitEncounterSpecies('vulkin_tsunderplane'), ['vulkin', 'tsunderplane']);

  const prevStorage = globalThis.localStorage;
  const mockStorage = createMemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });
  try {
    const f1 = makeBaseNeutralFlags();
    f1.torielOutcome = 'killed';
    const mem1 = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
    const storyIgnored = mem1.recordEnemyEncounter({
      enemyId: 'froggit',
      outcome: 'killed',
      roomId: 'new_home_1',
      flags: f1,
      isStoryScene: true,
    });
    assert.equal(storyIgnored, null);
    mem1.recordEnemyEncounter({ enemyId: 'froggit_whimsun', outcome: 'killed', roomId: 'ruins_2', flags: f1 });
    assert.equal(mem1.data.enemyEncounters?.length, 1);
    assert.deepEqual(mem1.data.enemyEncounters?.[0].speciesList, ['froggit', 'whimsun']);
    mem1.resolveAndLockNeutralEnding(f1, 0);

    writeSaveSlot('slot_1', {
      version: 2,
      slotId: 'slot_1',
      roomId: 'barrier_room',
      x: 100,
      y: 100,
      facing: 'down',
      stats: { name: 'Frisk', lv: 3, hp: 28, maxHp: 28, baseAtk: 14, baseDef: 10, xp: 50, gold: 40, weaponId: 'stick', armorId: 'bandage' },
      inventory: [],
      flags: f1,
      memory: mem1.getSnapshot(),
      playTimeSeconds: 120,
      savedAtIso: new Date().toISOString(),
    });

    const f2 = makeBaseNeutralFlags();
    const mem2 = new StoryMemorySystem(createInitialStoryMemory('slot_2'));
    writeSaveSlot('slot_2', {
      version: 2,
      slotId: 'slot_2',
      roomId: 'barrier_room',
      x: 100,
      y: 100,
      facing: 'down',
      stats: { name: 'Frisk', lv: 1, hp: 20, maxHp: 20, baseAtk: 10, baseDef: 10, xp: 0, gold: 0, weaponId: 'stick', armorId: 'bandage' },
      inventory: [],
      flags: f2,
      memory: mem2.getSnapshot(),
      playTimeSeconds: 60,
      savedAtIso: new Date().toISOString(),
    });

    const loaded1 = loadSaveSlot('slot_1');
    const loaded2 = loadSaveSlot('slot_2');
    assert.equal(loaded1?.memory?.neutralEnding?.id, 'neutral_undyne_ruler');
    assert.equal(loaded2?.flags.torielOutcome, 'spared');
    assert.equal(loaded2?.memory?.enemyEncounters?.length, 0);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { value: prevStorage, configurable: true });
  }
});

test('14. True Pacifist and Genocide routes are strictly protected from Neutral endings', () => {
  const tpFlags = makeBaseNeutralFlags();
  tpFlags.blueUndyneDateDone = true;
  tpFlags.alphysLabVisited = true;
  tpFlags.trueLabCompleted = true;
  tpFlags.killsCount = 0;
  assert.equal(classifyAct5Route(tpFlags), 'true_pacifist');
  assert.equal(resolveNeutralEnding(tpFlags, { previousNeutralClears: 0 }), null);

  const genFlags = createInitialFlags();
  genFlags.act5Started = true;
  genFlags.ruinsCompleted = true;
  genFlags.snowdinCompleted = true;
  genFlags.waterfallCompleted = true;
  genFlags.hotlandCompleted = true;
  genFlags.torielOutcome = 'killed';
  genFlags.zackOutcome = 'killed';
  genFlags.undyneOutcome = 'killed';
  genFlags.rgOutcome = 'killed';
  genFlags.muffetOutcome = 'killed';
  genFlags.mettatonOutcome = 'killed';
  genFlags.killsRuins = QUOTA.ruins;
  genFlags.killsSnowdin = QUOTA.snowdin;
  genFlags.killsWaterfall = QUOTA.waterfall;
  genFlags.killsHotland = QUOTA.hotland;
  genFlags.killsCount = QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall + QUOTA.hotland + 6;
  genFlags.sparesCount = 0;
  assert.equal(classifyAct5Route(genFlags), 'genocide');
  assert.equal(resolveNeutralEnding(genFlags, { previousNeutralClears: 0 }), null);
});
