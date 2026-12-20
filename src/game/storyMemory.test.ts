import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, createInitialStats } from './constants';
import { getCreditsCards, getSunsetDialogueLines, LOST_SOUL_GROUPS } from './pacifistEnding';
import { QUOTA } from './rules';
import {
  DEFAULT_LOST_SOUL_ACTS,
  SAVE_SCHEMA_VERSION,
  StoryMemorySystem,
  createInitialStoryMemory,
  deriveMemoryRoute,
  loadSaveSlot,
  migrateLegacySaveMemory,
  writeSaveSlot,
} from './storyMemory';
import { SaveData, StoryFlags } from './types';

function makeFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    ...overrides,
  } as StoryFlags;
}

function makeTruePacifistFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return makeFlags({
    killsCount: 0,
    sparesCount: 20,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
    blueUndyneDateDone: true,
    alphysLabVisited: true,
    trueLabCompleted: true,
    hotlandCompleted: true,
    ...overrides,
  });
}

test('StoryMemorySystem tracks route progression and isolates True Pacifist events', () => {
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  assert.equal(mem.getCurrentRoute(), 'undetermined');

  const neutralFlags = makeFlags({ killsCount: 0, torielOutcome: 'spared', zackOutcome: 'spared' });
  assert.equal(deriveMemoryRoute(neutralFlags), 'pacifist');
  mem.updateRoute(neutralFlags, 'early_pacifist');
  assert.equal(mem.getCurrentRoute(), 'pacifist');
  assert.equal(mem.canTriggerEvent('toriel_intervention', neutralFlags), false);
  assert.equal(mem.canTriggerEvent('surface_humans', neutralFlags), false);

  const tpFlags = makeTruePacifistFlags({ barrierBroken: true });
  assert.equal(deriveMemoryRoute(tpFlags), 'true_pacifist');
  mem.updateRoute(tpFlags, 'true_lab_done');
  assert.equal(mem.getCurrentRoute(), 'true_pacifist');
  assert.equal(mem.canTriggerEvent('toriel_intervention', tpFlags), true);
  assert.equal(mem.canTriggerEvent('new_home_the_end', tpFlags), true);
  assert.equal(mem.canTriggerEvent('surface_humans', tpFlags), true);

  const genoFlags = makeFlags({
    killsCount: QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall + QUOTA.hotland,
    killsRuins: QUOTA.ruins,
    killsSnowdin: QUOTA.snowdin,
    killsWaterfall: QUOTA.waterfall,
    killsHotland: QUOTA.hotland,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    undyneOutcome: 'killed',
    mettatonOutcome: 'killed',
  });
  assert.equal(deriveMemoryRoute(genoFlags), 'genocide');
  assert.equal(mem.canTriggerEvent('asriel_boss', genoFlags), false);
  assert.equal(mem.canTriggerEvent('surface_sunset', genoFlags), false);
});

test('StoryMemorySystem event recording is idempotent and preserves chronological log', () => {
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  mem.recordEvent({
    id: 'blue_toriel_first_meeting',
    label: 'Primeiro encontro',
    status: 'in_progress',
    roomId: 'barrier_room',
  });
  assert.equal(mem.hasEvent('blue_toriel_first_meeting', 'in_progress'), true);
  assert.equal(mem.hasEvent('blue_toriel_first_meeting', 'completed'), false);

  const done1 = mem.recordEvent({
    id: 'blue_toriel_first_meeting',
    label: 'Primeiro encontro',
    status: 'completed',
    roomId: 'barrier_room',
    outcome: 'maternal_embrace',
  });
  const done2 = mem.recordEvent({
    id: 'blue_toriel_first_meeting',
    label: 'Primeiro encontro',
    status: 'completed',
    roomId: 'barrier_room',
    outcome: 'should_not_duplicate',
  });
  assert.equal(done1.repeatCount, 1);
  assert.equal(done2.repeatCount, 1);
  assert.equal(done2.outcome, 'maternal_embrace');
  const completedLogs = mem.getEventHistory().filter((e) => e.eventId === 'blue_toriel_first_meeting' && e.status === 'completed');
  assert.equal(completedLogs.length, 1);
});

test('StoryMemorySystem enforces strictly maternal Blue-Toriel relationship and scoped character knowledge', () => {
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  mem.setRelationship(
    'blue_toriel',
    {
      met: true,
      hugged: true,
      stage: 'maternal_warm',
      romanceActive: true, // must be forced to false!
    },
    ['blue', 'toriel']
  );
  const bt = mem.getRelationship('blue_toriel');
  assert.ok(bt);
  assert.equal(bt.romanceActive, false);
  assert.equal(bt.hugged, true);

  mem.grantKnowledge('toriel', 'blue_met_personally', 'blue_toriel_first_meeting');
  assert.equal(mem.doesCharacterKnow('toriel', 'blue_met_personally'), true);
  assert.equal(mem.doesCharacterKnow('alphys', 'blue_met_personally'), false);
});

test('Lost Souls ACT deduplication rejects repeats and round-trips through JSON persistence', () => {
  const mem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  const undyneIds = LOST_SOUL_GROUPS.undyne.acts.map((a) => a.id);
  assert.deepEqual(undyneIds, DEFAULT_LOST_SOUL_ACTS.undyne);

  const r1 = mem.recordLostSoulAct('undyne', undyneIds[0], undyneIds);
  assert.equal(r1.accepted, true);
  assert.equal(r1.completedAll, false);
  assert.equal(r1.completedCount, 1);

  // Repeat must be rejected without inflating progress
  const dup = mem.recordLostSoulAct('undyne', undyneIds[0], undyneIds);
  assert.equal(dup.accepted, false);
  assert.equal(dup.completedCount, 1);

  // Persist partial state and restore in a fresh instance
  const serialized = mem.serializeLostSoulActsMap();
  const mem2 = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  mem2.restoreLostSoulActsFromJson(serialized, 0);
  assert.equal(mem2.isLostSoulActDone('undyne', undyneIds[0]), true);
  assert.equal(mem2.isLostSoulActDone('undyne', undyneIds[1]), false);

  const dupAfterLoad = mem2.recordLostSoulAct('undyne', undyneIds[0], undyneIds);
  assert.equal(dupAfterLoad.accepted, false);

  const r2 = mem2.recordLostSoulAct('undyne', undyneIds[1], undyneIds);
  assert.equal(r2.accepted, true);
  assert.equal(r2.completedAll, true);
  assert.equal(mem2.completeLostSoulGroup('undyne', true), true);
  assert.equal(mem2.completeLostSoulGroup('undyne', true), false);
});

test('migrateLegacySaveMemory safely upgrades V1 saves without inventing missing data', () => {
  const legacySave: SaveData = {
    version: 1,
    roomId: 'throne_room',
    x: 150,
    y: 120,
    facing: 'down',
    stats: createInitialStats(),
    inventory: [],
    dimensionalBox: [],
    flags: makeTruePacifistFlags({ blueUndyneDateDone: false, blueTorielMet: false }),
    playTimeSeconds: 1234,
    savedAtIso: '2026-01-01T00:00:00.000Z',
  };
  const migrated = migrateLegacySaveMemory(legacySave, 'slot_2');
  assert.equal(migrated.saveSchemaVersion, SAVE_SCHEMA_VERSION);
  assert.equal(migrated.slotId, 'slot_2');
  assert.equal(migrated.schemaMigration?.migratedFromVersion, 1);
  assert.equal(migrated.relationships.blue_toriel.romanceActive, false);
  assert.equal(migrated.relationships.blue_toriel.met, 'unknown');
  assert.equal(migrated.optionalActions.blue_undyne_date, 'not_recorded');
});

test('Multi-slot storage isolates slot_1, slot_2, and slot_3 completely', () => {
  const store = new Map<string, string>();
  const origLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage: Storage }).localStorage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };
  try {
    const base = {
      version: SAVE_SCHEMA_VERSION,
      roomId: 'surface_overlook' as const,
      x: 160,
      y: 120,
      facing: 'down' as const,
      stats: createInitialStats(),
      inventory: [],
      dimensionalBox: [],
      playTimeSeconds: 10,
      savedAtIso: '2026-12-20T00:00:00.000Z',
    };
    writeSaveSlot('slot_1', {
      ...base,
      slotId: 'slot_1',
      flags: makeTruePacifistFlags({ torielStayChoice: 'stay' }),
    });
    writeSaveSlot('slot_2', {
      ...base,
      slotId: 'slot_2',
      flags: makeTruePacifistFlags({ torielStayChoice: 'leave', blueUndyneDateDone: false }),
    });

    const s1 = loadSaveSlot('slot_1');
    const s2 = loadSaveSlot('slot_2');
    const s3 = loadSaveSlot('slot_3');
    assert.equal(s1?.flags.torielStayChoice, 'stay');
    assert.equal(s2?.flags.torielStayChoice, 'leave');
    assert.equal(s2?.flags.blueUndyneDateDone, false);
    assert.equal(s3, null);
  } finally {
    if (origLocalStorage) {
      (globalThis as { localStorage: Storage }).localStorage = origLocalStorage;
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  }
});

test('Sunset and Credits reflect NarrativeContext consistently across choices', () => {
  const stayFlags = makeTruePacifistFlags({ blueUndyneDateDone: true, blueTorielMet: true, torielStayChoice: 'stay' });
  const leaveFlags = makeTruePacifistFlags({ blueUndyneDateDone: false, blueTorielMet: true, torielStayChoice: 'leave' });

  const stayMem = new StoryMemorySystem(createInitialStoryMemory('slot_1'));
  stayMem.syncFromFlags(stayFlags, 'surface_overlook');
  const stayCtx = stayMem.getNarrativeContext(stayFlags);

  const leaveMem = new StoryMemorySystem(createInitialStoryMemory('slot_2'));
  leaveMem.syncFromFlags(leaveFlags, 'surface_overlook');
  const leaveCtx = leaveMem.getNarrativeContext(leaveFlags);

  assert.equal(stayCtx.relationships.blueTorielMet, true);
  assert.equal(stayCtx.relationships.blueUndyneDated, true);
  assert.equal(leaveCtx.relationships.blueUndyneDated, false);

  const staySunset = getSunsetDialogueLines(stayFlags, stayCtx);
  const leaveSunset = getSunsetDialogueLines(leaveFlags, leaveCtx);
  assert.equal(staySunset.length, 13);
  assert.match(staySunset.map((l) => l.text).join(' '), /terraço em Hotland/i);
  assert.doesNotMatch(leaveSunset.map((l) => l.text).join(' '), /terraço em Hotland/i);

  const stayCards = getCreditsCards(stayFlags, stayCtx);
  const leaveCards = getCreditsCards(leaveFlags, leaveCtx);
  assert.notEqual(stayCards[1].body, leaveCards[1].body);
  assert.notEqual(stayCards[13].body, leaveCards[13].body);
});
