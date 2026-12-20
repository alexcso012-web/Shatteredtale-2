import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialFlags } from './constants';
import { buildAllRooms } from './maps/snowdinMaps';
import { getEventDialogue } from './data/dialogues';
import {
  canUnlockSnowdinTraining,
  checkCollisionAt,
  parseSaveData,
  serializeSaveData,
} from './rules';
import {
  addCsvEntry,
  applyGenocideBypassForNewSnowdinRooms,
  bumpHintLevel,
  countLibraryBooksRead,
  countZackNewPuzzlesSolved,
  evaluateBalanceScale,
  evaluatePatrolVault,
  evaluateWindCompass,
  rollFishingCatch,
  stepBellSequence,
  stepIcePad,
} from './snowdinV32';
import { getCharaComment } from './charaReactions';
import { createInitialStats } from './constants';

test('Snowdin V3.2: all 5 new rooms connect bidirectionally with safe spawns', () => {
  const flags = createInitialFlags();
  const rooms = buildAllRooms(flags);

  const pairs: Array<[keyof typeof rooms, keyof typeof rooms]> = [
    ['snowdin_town', 'snowdin_library'],
    ['snowdin_bridge_path', 'snowdin_frozen_river'],
    ['snowdin_forest_entry', 'snowdin_secret_glade'],
    ['snowdin_ice_puzzle', 'snowdin_zack_atelier'],
    ['snowdin_greater_bridge', 'snowdin_zack_outpost'],
  ];

  for (const [a, b] of pairs) {
    const ab = rooms[a].doors.find((d) => d.targetRoom === b);
    const ba = rooms[b].doors.find((d) => d.targetRoom === a);
    assert.ok(ab, `${a} must connect to ${b}`);
    assert.ok(ba, `${b} must connect back to ${a}`);
    assert.equal(
      checkCollisionAt(rooms[b], flags, ab.spawnX + 2, ab.spawnY + 6, 12, 9),
      false,
      `Spawn in ${b} from ${a} must be walkable`
    );
    assert.equal(
      checkCollisionAt(rooms[a], flags, ba.spawnX + 2, ba.spawnY + 6, 12, 9),
      false,
      `Return spawn in ${a} from ${b} must be walkable`
    );
  }
});

test('Snowdin V3.2: all 5 new original Zack puzzles solve, handle mistakes, hints, and alt solutions', () => {
  const flags = createInitialFlags();

  // 1. Bússola dos Ventos Congelados
  assert.equal(evaluateWindCompass(0, 0, 2, 3), 'none');
  assert.equal(evaluateWindCompass(3, 1, 0, 1), 'normal');
  assert.equal(evaluateWindCompass(1, 3, 2, 3), 'alt');
  assert.equal(bumpHintLevel(flags, 'zpWindHints'), 1);
  assert.equal(bumpHintLevel(flags, 'zpWindHints'), 2);
  assert.equal(bumpHintLevel(flags, 'zpWindHints'), 2);

  // 2. Cofre da Patrulha
  assert.equal(evaluatePatrolVault(1, 2, 0), false);
  assert.equal(evaluatePatrolVault(0, 1, 2), true);

  // 3. Rota do Gelo Fino (both primary & mirrored alternative paths)
  let path: number[] = [];
  assert.equal(stepIcePad(path, 2).status, 'invalid');
  for (const pad of [1, 4, 5, 2, 3]) {
    const r = stepIcePad(path, pad);
    assert.equal(r.status, 'added');
    path = r.nextPath;
  }
  assert.equal(stepIcePad(path, 3).status, 'already');
  assert.equal(stepIcePad(path, 6).status, 'solved_normal');

  let altPath: number[] = [];
  for (const pad of [4, 1, 2, 5, 6]) {
    const r = stepIcePad(altPath, pad);
    assert.equal(r.status, 'added');
    altPath = r.nextPath;
  }
  assert.equal(stepIcePad(altPath, 3).status, 'solved_alt');

  // 4. Eco dos Sinos da Guarda
  assert.equal(stepBellSequence(0, 'cyan').status, 'wrong');
  let step = 0;
  for (const bell of ['red', 'cyan', 'green', 'gold'] as const) {
    const r = stepBellSequence(step, bell);
    assert.equal(r.status, 'progress');
    step = r.nextStep;
  }
  assert.equal(stepBellSequence(step, 'red').status, 'solved');

  // 5. Balança de Suprimentos (primary + snow alternative)
  assert.equal(evaluateBalanceScale(0, false), 'none');
  assert.equal(evaluateBalanceScale(1 | 2, false), 'under'); // 5
  assert.equal(evaluateBalanceScale(2 | 4, false), 'over'); // 7
  assert.equal(evaluateBalanceScale(1 | 4, false), 'solved_normal'); // 6
  assert.equal(evaluateBalanceScale(1 | 2, true), 'solved_alt'); // 5 + 1 = 6

  flags.zpWindSolved = true;
  flags.zpDialSolved = true;
  flags.zpIceSolved = true;
  flags.zpBellSolved = true;
  flags.zpScaleSolved = true;
  assert.equal(countZackNewPuzzlesSolved(flags), 5);
});

test('Snowdin V3.2: Library books, fishing system, secret glade, and route coherence', () => {
  const flags = createInitialFlags();
  flags.snowdinLibraryBooksRead = addCsvEntry(flags.snowdinLibraryBooksRead, 'history');
  flags.snowdinLibraryBooksRead = addCsvEntry(flags.snowdinLibraryBooksRead, 'fable');
  flags.snowdinLibraryBooksRead = addCsvEntry(flags.snowdinLibraryBooksRead, 'history');
  assert.equal(countLibraryBooksRead(flags), 2);

  // Fishing guarantees variety and rare catch smoothly
  const c1 = rollFishingCatch(flags, 0);
  assert.ok(c1.id && c1.text.length > 0);
  flags.snowdinFishCount = 3;
  const rare = rollFishingCatch(flags, 2);
  assert.equal(rare.kind, 'rare');
  assert.equal(rare.itemId, 'river_cocoa');

  // Bug fix: dead Doggo MUST NOT appear alive in Grillby's
  const deadDoggoFlags = createInitialFlags();
  deadDoggoFlags.doggoDone = true;
  deadDoggoFlags.doggoOutcome = 'killed';
  const deadRooms = buildAllRooms(deadDoggoFlags);
  assert.equal(
    deadRooms.snowdin_grillbys.objects.some((o) => o.id === 'grillbys_dog_patron'),
    false,
    'Killed Doggo must not appear alive inside Grillby\'s'
  );

  const sparedDoggoFlags = createInitialFlags();
  sparedDoggoFlags.doggoDone = true;
  sparedDoggoFlags.doggoOutcome = 'spared';
  const sparedRooms = buildAllRooms(sparedDoggoFlags);
  assert.equal(
    sparedRooms.snowdin_grillbys.objects.some((o) => o.id === 'grillbys_dog_patron'),
    true,
    'Spared Doggo should appear in Grillby\'s'
  );

  // Genocide bypass and hiding of cheerful NPCs
  const genoFlags = createInitialFlags();
  genoFlags.sparesCount = 0;
  genoFlags.killsRuins = 20;
  genoFlags.killsCount = 20;
  genoFlags.torielOutcome = 'killed';
  genoFlags.ruinsCompleted = true;
  applyGenocideBypassForNewSnowdinRooms(genoFlags);
  assert.equal(countZackNewPuzzlesSolved(genoFlags), 5);
  const genoRooms = buildAllRooms(genoFlags);
  assert.equal(genoRooms.snowdin_library.objects.some((o) => o.id === 'lib_librarian_npc'), false);
  assert.equal(genoRooms.snowdin_frozen_river.objects.some((o) => o.id === 'river_angler_npc'), false);
  assert.equal(genoRooms.snowdin_zack_atelier.objects.some((o) => o.id === 'zack_atelier_npc'), false);
  assert.equal(genoRooms.snowdin_zack_outpost.objects.some((o) => o.id === 'zack_outpost_npc'), false);
});

test('Snowdin V3.2: Blue/Zack privacy preserved, Undyne training preserved, and save roundtrip works', () => {
  const flags = createInitialFlags();
  const bunnyText = getEventDialogue('talk_town_bunny', flags).map((l) => l.text).join(' ');
  const bearText = getEventDialogue('talk_town_bear', flags).map((l) => l.text).join(' ');
  const kidText = getEventDialogue('talk_town_kid', flags).map((l) => l.text).join(' ');
  for (const txt of [bunnyText, bearText, kidText]) {
    assert.equal(/natsuki|fam[ií]lia|segredo|passado secreto/i.test(txt), false);
  }

  // Undyne Snowdin training conditions preserved intact
  const trainFlags = createInitialFlags();
  assert.equal(canUnlockSnowdinTraining(trainFlags), false);
  trainFlags.waterfallCompleted = true;
  trainFlags.undyneOutcome = 'spared';
  trainFlags.zackOutcome = 'spared';
  trainFlags.blueUndyneBond = 1;
  assert.equal(canUnlockSnowdinTraining(trainFlags), true);

  // Chara responds to new Snowdin rooms
  const stats = createInitialStats();
  assert.ok(getCharaComment('snowdin_library', 'Biblioteca', 'pacifist', flags, stats, 2, 0).text.length > 0);
  assert.ok(getCharaComment('snowdin_frozen_river', 'Rio', 'pacifist', flags, stats, 2, 0).text.length > 0);
  assert.ok(getCharaComment('snowdin_secret_glade', 'Clareira', 'pacifist', flags, stats, 2, 0).text.length > 0);

  // Save/load roundtrip preserves all V3.2 fields
  flags.zpWindSolved = true;
  flags.zpIceAltSolved = true;
  flags.snowdinFishCount = 4;
  flags.snowdinLibraryBooksRead = 'history,fable';
  const raw = serializeSaveData({
    version: 3,
    roomId: 'snowdin_library',
    x: 120,
    y: 120,
    facing: 'up',
    stats,
    inventory: ['frost_cookie'],
    flags,
    playTimeSeconds: 120,
    savedAtIso: '2026-12-19T00:00:00.000Z',
  });
  const loaded = parseSaveData(raw);
  assert.ok(loaded);
  assert.equal(loaded.roomId, 'snowdin_library');
  assert.equal(loaded.flags.zpWindSolved, true);
  assert.equal(loaded.flags.zpIceAltSolved, true);
  assert.equal(loaded.flags.snowdinFishCount, 4);
  assert.equal(loaded.flags.snowdinLibraryBooksRead, 'history,fable');
});
