import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, ITEMS } from './constants';
import { getCharaComment } from './charaReactions';
import { getEventDialogue } from './data/dialogues';
import { buildAllRooms } from './maps/snowdinMaps';
import { QUOTA } from './rules';
import {
  applyShyrenSpecialAct,
  canStartUndyneHouseFirstVisit,
  computeUndyneHouseBondDelta,
  countEchoMemoriesRead,
  countInscriptionsRead,
  createShyrenSpecialState,
  getRiverCrossingOutcome,
  isBlookAcresEvacuated,
  isUndyneHousePostVisitBlueZackPresent,
  isUndyneHouseUnlocked,
  resolveSnailRace,
  shouldFilterShyrenFromRandomPool,
  toggleMazeMushroom,
} from './waterfallV34';
import type { RoomId, StoryFlags } from './types';

function makeFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return { ...createInitialFlags(), ...overrides } as StoryFlags;
}

const V34_ROOMS: RoomId[] = [
  'waterfall_shyren_stage',
  'waterfall_river_crossing',
  'waterfall_mushroom_maze',
  'waterfall_secret_chamber',
  'waterfall_chase_ravine',
  'waterfall_blook_acres',
  'waterfall_snail_farm',
  'waterfall_undyne_house',
];

function allText(lines: Array<{ text: string }>): string {
  return lines.map((l) => l.text).join('\n');
}

test('Waterfall V3.4: all 8 new rooms exist with valid bidirectional doors and safe spawns', () => {
  const flags = makeFlags({ undyneBossDone: true, undyneOutcome: 'spared', sparesCount: 5, killsCount: 0 });
  const rooms = buildAllRooms(flags);

  for (const id of V34_ROOMS) {
    const r = rooms[id];
    assert.ok(r, `Missing room ${id}`);
    assert.ok(r.doors.length > 0, `${id} has no doors`);
    for (const d of r.doors) {
      assert.ok(rooms[d.targetRoom], `${id} door targets nonexistent room ${d.targetRoom}`);
      assert.ok(
        d.spawnX >= 0 && d.spawnX <= rooms[d.targetRoom].width * 16,
        `${id} -> ${d.targetRoom} spawnX out of bounds`
      );
      assert.ok(
        d.spawnY >= 0 && d.spawnY <= rooms[d.targetRoom].height * 16,
        `${id} -> ${d.targetRoom} spawnY out of bounds`
      );
    }
  }

  // Inline chase ravine connects crystal_puzzle <-> chase_ravine <-> quiet_bridge
  assert.ok(rooms.waterfall_crystal_puzzle.doors.some((d) => d.targetRoom === 'waterfall_chase_ravine'));
  assert.ok(rooms.waterfall_chase_ravine.doors.some((d) => d.targetRoom === 'waterfall_crystal_puzzle'));
  assert.ok(rooms.waterfall_chase_ravine.doors.some((d) => d.targetRoom === 'waterfall_quiet_bridge'));
  assert.ok(rooms.waterfall_quiet_bridge.doors.some((d) => d.targetRoom === 'waterfall_chase_ravine'));

  // Optional Temmie shortcut through mushroom maze + original cavern path preserved
  assert.ok(rooms.waterfall_caverns.doors.some((d) => d.targetRoom === 'waterfall_temmie_village'));
  assert.ok(rooms.waterfall_caverns.doors.some((d) => d.targetRoom === 'waterfall_mushroom_maze'));
  assert.ok(rooms.waterfall_mushroom_maze.doors.some((d) => d.targetRoom === 'waterfall_temmie_village'));
  assert.ok(rooms.waterfall_temmie_village.doors.some((d) => d.targetRoom === 'waterfall_mushroom_maze'));

  // Blook Acres connects Napstablook, Undyne's House, Garbage Shore, and Snail Farm
  assert.ok(rooms.waterfall_blook_acres.doors.some((d) => d.targetRoom === 'waterfall_napsta_house'));
  assert.ok(rooms.waterfall_blook_acres.doors.some((d) => d.targetRoom === 'waterfall_undyne_house'));
  assert.ok(rooms.waterfall_blook_acres.doors.some((d) => d.targetRoom === 'waterfall_snail_farm'));
  assert.ok(rooms.waterfall_undyne_house.doors.some((d) => d.targetRoom === 'waterfall_blook_acres'));
});

test('Waterfall V3.4: Shyren special encounter progresses musically across Pacifist, Neutral & Genocide and filters random pool', () => {
  const pacFlags = makeFlags({ sparesCount: 4, killsCount: 0 });
  let s = createShyrenSpecialState(pacFlags);
  assert.equal(s.route, 'pacifist');
  s = applyShyrenSpecialAct(s, 'hum').state;
  s = applyShyrenSpecialAct(s, 'encourage').state;
  const harm = applyShyrenSpecialAct(s, 'harmonize');
  assert.equal(harm.state.napstaJoined, true);
  assert.equal(harm.canSpare, true);
  assert.equal(harm.state.outcome, 'harmonized');
  assert.match(allText(harm.lines), /Napstablook/i);

  assert.equal(shouldFilterShyrenFromRandomPool(pacFlags), false);
  assert.equal(shouldFilterShyrenFromRandomPool(makeFlags({ wfShyrenSpecialDone: true })), true);

  // Genocide version refuses cheerful recital
  const genFlags = makeFlags({ killsRuins: QUOTA.ruins, killsSnowdin: QUOTA.snowdin, killsWaterfall: 4, killsCount: QUOTA.ruins + QUOTA.snowdin + 4, sparesCount: 0 });
  let gs = createShyrenSpecialState(genFlags);
  const gTry = applyShyrenSpecialAct(gs, 'hum');
  assert.equal(gTry.canSpare, false);
  const gFlee = applyShyrenSpecialAct(gs, 'silence');
  assert.equal(gFlee.state.outcome, 'fled');
  assert.equal(gFlee.canSpare, true);

  const gDialogue = allText(getEventDialogue('wf_shyren_special_event', genFlags));
  assert.match(gDialogue, /quietas|silêncio/i);
  assert.doesNotMatch(gDialogue, /Napstablook flutua/i);
});

test('Waterfall V3.4: River Crossing, Mushroom Maze, Secret Chamber & unique items never duplicate Old Tutu', () => {
  // Unique items exist and Old Tutu stays untouched
  assert.ok(ITEMS.old_tutu);
  assert.ok(ITEMS.river_pearl);
  assert.ok(ITEMS.echo_tea);
  assert.ok(ITEMS.snail_pie_bit);
  assert.ok(ITEMS.shyren_ticket);

  const pacFlags = makeFlags({ sparesCount: 3, killsCount: 0 });
  assert.equal(getRiverCrossingOutcome(pacFlags, 0).foundSecret, false);
  assert.equal(getRiverCrossingOutcome(pacFlags, 1).foundSecret, false);
  assert.equal(getRiverCrossingOutcome(pacFlags, 2).foundSecret, true);

  let mask = 0;
  mask = toggleMazeMushroom(mask, 0).mask;
  mask = toggleMazeMushroom(mask, 2).mask;
  const solved = toggleMazeMushroom(mask, 4);
  assert.equal(solved.pathRevealed, true);

  const secretRooms = buildAllRooms(pacFlags);
  assert.ok(secretRooms.waterfall_secret_chamber.objects.some((o) => o.id === 'wf_secret_tea_obj'));
  assert.ok(secretRooms.waterfall_garbage_shore.objects.some((o) => o.id === 'old_tutu_obj'));
  assert.equal(
    secretRooms.waterfall_secret_chamber.objects.some((o) => o.onInteractId === 'pickup_old_tutu'),
    false
  );
});

test('Waterfall V3.4: Snail Farm race & 6 Ancient Inscriptions & Echo Memories track cleanly', () => {
  const cheer = resolveSnailRace('cheer', 0);
  assert.equal(cheer.won, true);
  assert.ok(cheer.goldReward >= 20);

  const sprint = resolveSnailRace('sprint', 0);
  assert.equal(sprint.won, false);

  const steadyFirst = resolveSnailRace('steady', 0);
  assert.equal(steadyFirst.won, false);
  const steadySecond = resolveSnailRace('steady', 1);
  assert.equal(steadySecond.won, true);

  const readFlags = makeFlags({ wfInscriptionsReadMask: 0b111111, wfEchoMemoriesReadMask: 0b11111 });
  assert.equal(countInscriptionsRead(readFlags), 6);
  assert.equal(countEchoMemoriesRead(readFlags), 5);
});

test('Waterfall V3.4: Undyne House relocated cleanly — Snowdin is Guard Outpost, Blook Acres enforces route & Blue+Zack first visit', () => {
  // 1. Snowdin room is no longer a domestic house (no pot/photo)
  const base = makeFlags({ sparesCount: 5, killsCount: 0 });
  const baseRooms = buildAllRooms(base);
  assert.match(baseRooms.snowdin_undyne_house.name, /Posto de Treino/i);
  assert.equal(baseRooms.snowdin_undyne_house.objects.some((o) => o.id === 'undyne_house_pot'), false);
  assert.equal(baseRooms.snowdin_undyne_house.objects.some((o) => o.id === 'undyne_house_photo'), false);
  assert.ok(baseRooms.snowdin_undyne_house.objects.some((o) => o.id === 'snowdin_guard_post_notice'));

  // 2. Undyne House locked before friendship
  assert.equal(isUndyneHouseUnlocked(base), false);
  assert.equal(canStartUndyneHouseFirstVisit(base), false);

  // 3. Pacifist after sparing Undyne unlocks house + Blue/Zack escort + first visit
  const pac = makeFlags({
    undyneBossDone: true,
    undyneOutcome: 'spared',
    zackBossDone: true,
    zackOutcome: 'spared',
    sparesCount: 6,
    killsCount: 0,
  });
  assert.equal(isUndyneHouseUnlocked(pac), true);
  assert.equal(canStartUndyneHouseFirstVisit(pac), true);
  const pacRooms = buildAllRooms(pac);
  assert.ok(pacRooms.waterfall_blook_acres.objects.some((o) => o.id === 'blook_blue_escort_npc'));
  assert.ok(pacRooms.waterfall_blook_acres.objects.some((o) => o.id === 'blook_zack_escort_npc'));
  assert.ok(pacRooms.waterfall_undyne_house.objects.some((o) => o.id === 'wf_uh_bed'));
  assert.ok(pacRooms.waterfall_undyne_house.objects.some((o) => o.id === 'wf_uh_dining_table'));
  assert.ok(pacRooms.waterfall_undyne_house.objects.some((o) => o.id === 'wf_uh_stove'));

  const firstVisitLines = getEventDialogue('wf_undyne_house_first_visit', pac);
  const firstVisitText = allText(firstVisitLines);
  assert.ok(firstVisitLines.some((l) => l.speaker === 'Undyne'));
  assert.ok(firstVisitLines.some((l) => l.speaker === 'Blue Natsuki'));
  assert.ok(firstVisitLines.some((l) => l.speaker === 'Zack'));
  assert.match(firstVisitText, /DESAFIO DE COZINHA/i);

  // Bond granted only ONCE
  assert.equal(computeUndyneHouseBondDelta(pac, 'blue_saved_dinner'), 1);
  assert.equal(computeUndyneHouseBondDelta({ ...pac, wfUndyneHouseBondGranted: true }, 'blue_saved_dinner'), 0);

  // After visit, trigger disappears and post-visit characters remain valid
  const visited = { ...pac, wfUndyneHouseVisited: true, wfUndyneHouseActivityDone: true, wfUndyneHouseOutcome: 'blue_saved_dinner' as const };
  assert.equal(canStartUndyneHouseFirstVisit(visited), false);
  assert.equal(isUndyneHousePostVisitBlueZackPresent(visited), true);
  const visitedRooms = buildAllRooms(visited);
  assert.equal(visitedRooms.waterfall_undyne_house.triggers.length, 0);
  assert.equal(visitedRooms.waterfall_blook_acres.objects.some((o) => o.id === 'blook_blue_escort_npc'), false);

  // 4. Neutral with kills does NOT unlock automatically
  const neutralHostile = makeFlags({
    undyneBossDone: true,
    undyneOutcome: 'spared',
    killsCount: 4,
    sparesCount: 2,
    blueUndyneBond: 0,
  });
  assert.equal(isUndyneHouseUnlocked(neutralHostile), false);

  // 5. Neutral with killed Zack NEVER unlocks
  const neutralDeadZack = makeFlags({
    undyneBossDone: true,
    undyneOutcome: 'spared',
    zackBossDone: true,
    zackOutcome: 'killed',
    killsCount: 1,
    sparesCount: 6,
    blueUndyneBond: 3,
  });
  assert.equal(isUndyneHouseUnlocked(neutralDeadZack), false);

  // 6. Genocide NEVER unlocks & Blook Acres evacuates
  const gen = makeFlags({
    killsRuins: QUOTA.ruins,
    killsSnowdin: QUOTA.snowdin,
    killsWaterfall: QUOTA.waterfall,
    killsCount: QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall,
    sparesCount: 0,
    undyneBossDone: true,
    undyneOutcome: 'killed',
  });
  assert.equal(isUndyneHouseUnlocked(gen), false);
  assert.equal(isBlookAcresEvacuated(gen), true);
  const genRooms = buildAllRooms(gen);
  assert.equal(genRooms.waterfall_blook_acres.objects.some((o) => o.id === 'blook_neighbor_npc'), false);
  assert.equal(genRooms.waterfall_snail_farm.objects.some((o) => o.id === 'snail_caretaker_npc'), false);
  assert.equal(genRooms.waterfall_undyne_house.objects.some((o) => o.id === 'wf_uh_undyne_npc'), false);
});

test('Waterfall V3.4: Chara contextual comments cover all 8 new rooms and save JSON roundtrip preserves flags', () => {
  const flags = makeFlags({
    undyneBossDone: true,
    undyneOutcome: 'spared',
    wfShyrenSpecialDone: true,
    wfShyrenOutcome: 'harmonized',
    wfRiverSecretFound: true,
    wfMazeSolved: true,
    wfSecretChamberFound: true,
    wfInscriptionsReadMask: 0b10101,
    wfEchoMemoriesReadMask: 0b110,
    wfUndyneHouseVisited: true,
    wfUndyneHouseOutcome: 'surprising_feast',
    wfUndyneHouseBondGranted: true,
    wfSnailRaceWins: 2,
  });

  const dummyStats = {
    name: 'Frisk',
    lv: 1,
    hp: 20,
    maxHp: 20,
    baseAtk: 10,
    baseDef: 10,
    xp: 0,
    gold: 0,
    weaponId: 'stick',
    armorId: 'bandage',
  };
  for (const r of V34_ROOMS) {
    const c = getCharaComment(r, r, 'pacifist', flags, dummyStats, 2, 1);
    assert.ok(c && c.text.length > 5, `Missing Chara comment for ${r}`);
  }

  const parsed = JSON.parse(JSON.stringify(flags)) as StoryFlags;
  assert.equal(parsed.wfShyrenOutcome, 'harmonized');
  assert.equal(parsed.wfRiverSecretFound, true);
  assert.equal(parsed.wfMazeSolved, true);
  assert.equal(parsed.wfSecretChamberFound, true);
  assert.equal(parsed.wfInscriptionsReadMask, 0b10101);
  assert.equal(parsed.wfEchoMemoriesReadMask, 0b110);
  assert.equal(parsed.wfUndyneHouseOutcome, 'surprising_feast');
  assert.equal(parsed.wfSnailRaceWins, 2);
});
