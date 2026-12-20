import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialFlags, createInitialStats } from './constants';
import { ENEMIES } from './data/enemies';
import { getWaterfallEventDialogue } from './data/waterfallDialogues';
import { getWaterfallV34Dialogue } from './data/waterfallV34Dialogues';
import { getCharaComment } from './charaReactions';
import { buildAllRooms } from './maps/snowdinMaps';
import { isSolidTile } from './rules';
import { waterfallPatterns } from './waterfallRules';
import {
  analyzeMazeGraph,
  applyShyrenSpecialAct,
  applySnailRaceCheer,
  CHASE_SPEAR_ZONES,
  CHASE_UNSTABLE_PLATFORMS,
  computeUndyneHouseBondDelta,
  createRiverBoatState,
  createShyrenSpecialState,
  createSnailRaceState,
  getPlatformState,
  getRiverCurrentAt,
  getSpearZonePhase,
  isBlookAcresEvacuated,
  isSecretChamberPuzzleComplete,
  isUndyneHouseUnlocked,
  MAZE_KEY_BITS,
  MAZE_MUSHROOMS,
  RIVER_OBSTACLES,
  RIVER_POIS,
  shouldFilterShyrenFromRandomPool,
  SHYREN_REQUIRED_ACTS,
  stepRiverBoat,
  stepSnailRace,
  toggleMazeMushroom,
} from './waterfallV34';

test('Test A: 5-segment Undyne chase chain is connected with dynamic hazards and walkable spawns', () => {
  const flags = createInitialFlags();
  const rooms = buildAllRooms(flags);
  const chain = [
    'waterfall_tall_grass',
    'waterfall_crystal_puzzle',
    'waterfall_chase_crystals',
    'waterfall_chase_platforms',
    'waterfall_chase_bridge',
    'waterfall_chase_ravine',
    'waterfall_quiet_bridge',
    'waterfall_undyne_peak',
  ] as const;
  for (const id of chain) {
    assert.ok(rooms[id], `Missing chase room ${id}`);
  }
  assert.ok(rooms.waterfall_crystal_puzzle.doors.some((d) => d.targetRoom === 'waterfall_chase_crystals'));
  assert.ok(rooms.waterfall_chase_crystals.doors.some((d) => d.targetRoom === 'waterfall_chase_platforms'));
  assert.ok(rooms.waterfall_chase_platforms.doors.some((d) => d.targetRoom === 'waterfall_chase_bridge'));
  assert.ok(rooms.waterfall_chase_bridge.doors.some((d) => d.targetRoom === 'waterfall_chase_ravine'));
  assert.ok(rooms.waterfall_chase_ravine.doors.some((d) => d.targetRoom === 'waterfall_quiet_bridge'));

  // Dynamic spear & unstable platform states exist and cycle fairly
  assert.ok(CHASE_SPEAR_ZONES.waterfall_chase_crystals.length >= 3);
  assert.ok(CHASE_SPEAR_ZONES.waterfall_chase_bridge.length >= 4);
  assert.ok(CHASE_UNSTABLE_PLATFORMS.length >= 3);
  assert.equal(getSpearZonePhase(CHASE_SPEAR_ZONES.waterfall_chase_crystals[0], 0.1, false), 'warn');
  assert.equal(getSpearZonePhase(CHASE_SPEAR_ZONES.waterfall_chase_crystals[0], 0.9, false), 'strike');
  assert.equal(getPlatformState(CHASE_UNSTABLE_PLATFORMS[0], 0.1, false), 'solid');
  assert.equal(getPlatformState(CHASE_UNSTABLE_PLATFORMS[0], 3.1, false), 'gone');

  // Chara comments exist for new chase rooms
  for (const r of ['waterfall_chase_crystals', 'waterfall_chase_platforms', 'waterfall_chase_bridge'] as const) {
    const c = getCharaComment(r, rooms[r].name, 'pacifist', flags, createInitialStats(), 0, 1);
    assert.ok(c && c.text.length > 5);
  }
});

test('Test B: Undyne House relocated to Blook Acres with 6 zones, strict route gating, and Blue/Zack first visit', () => {
  const lockedFlags = createInitialFlags();
  assert.equal(isUndyneHouseUnlocked(lockedFlags), false);

  const genoFlags = { ...createInitialFlags(), killsCount: 25, killsRuins: 20, killsWaterfall: 18, undyneBossDone: true, undyneOutcome: 'spared' as const };
  assert.equal(isUndyneHouseUnlocked(genoFlags), false);

  const pacFlags = { ...createInitialFlags(), undyneBossDone: true, undyneOutcome: 'spared' as const, zackOutcome: 'spared' as const };
  assert.equal(isUndyneHouseUnlocked(pacFlags), true);

  const rooms = buildAllRooms(pacFlags);
  const house = rooms.waterfall_undyne_house;
  assert.ok(house.width >= 30 && house.height >= 20);
  // 6 zones represented via interactable objects: cozinha, jantar, sala, guarda real, quarto + corredor
  const ids = new Set(house.objects.map((o) => o.id));
  assert.ok(ids.has('wf_uh_stove') && ids.has('wf_uh_fridge'));
  assert.ok(ids.has('wf_uh_dining_table'));
  assert.ok(ids.has('wf_uh_couch'));
  assert.ok(ids.has('wf_uh_spear_rack') && ids.has('wf_uh_guard_board'));
  assert.ok(ids.has('wf_uh_bed') && ids.has('wf_uh_trophy_shelf'));

  // Snowdin house stays training outpost without duplicate domestic pot/photo
  const snowdinHouseIds = new Set(rooms.snowdin_undyne_house.objects.map((o) => o.id));
  assert.equal(snowdinHouseIds.has('undyne_house_pot'), false);
  assert.equal(snowdinHouseIds.has('undyne_house_photo'), false);

  // First visit dialogue includes Blue, Zack, Undyne and Frisk choices
  const firstVisit = getWaterfallV34Dialogue('wf_undyne_house_first_visit', pacFlags);
  assert.ok(firstVisit && firstVisit.some((l) => l.speaker === 'Zack'));
  assert.ok(firstVisit && firstVisit.some((l) => l.speaker === 'Blue Natsuki'));
  assert.ok(firstVisit && firstVisit.filter((l) => l.choices && l.choices.length >= 3).length >= 2);

  // Bond reward cannot be duplicated
  assert.equal(computeUndyneHouseBondDelta(pacFlags, 'blue_saved_dinner'), 1);
  assert.equal(computeUndyneHouseBondDelta({ ...pacFlags, wfUndyneHouseBondGranted: true }, 'blue_saved_dinner'), 0);
});

test('Test C: Secret chamber behind waterfall has 3-rune mechanism, preserves old_tutu, and safe exit', () => {
  const flags = createInitialFlags();
  assert.equal(isSecretChamberPuzzleComplete(flags), false);
  assert.equal(isSecretChamberPuzzleComplete({ ...flags, wfSecretSwitch1: true, wfSecretSwitch2: true, wfSecretSwitch3: true }), true);

  const rooms = buildAllRooms(flags);
  const entry = rooms.waterfall_entry;
  const chamber = rooms.waterfall_secret_chamber;
  assert.ok(entry.doors.some((d) => d.targetRoom === 'waterfall_secret_chamber'));
  const backDoor = chamber.doors.find((d) => d.targetRoom === 'waterfall_entry')!;
  assert.ok(backDoor);
  const spawnTile = entry.tiles[Math.floor(backDoor.spawnY / 16)][Math.floor(backDoor.spawnX / 16)];
  assert.equal(isSolidTile(spawnTile), false, 'Return spawn from secret chamber must be walkable');

  // old_tutu preserved in waterfall_garbage_shore
  const shoreObjs = rooms.waterfall_garbage_shore.objects.map((o) => o.id);
  assert.ok(shoreObjs.some((id) => id.includes('tutu')));
});

test('Test D: Mushroom Maze is a TRUE 30x20 labyrinth verified by BFS topology & walkable mushrooms', () => {
  const stats = analyzeMazeGraph();
  assert.equal(stats.exitReachable, true);
  assert.equal(stats.secretReachable, true);
  assert.equal(stats.entryExitMisaligned, true);
  assert.equal(stats.straightLineClear, false);
  assert.ok(stats.bifurcations >= 4, `Expected >=4 bifurcations, got ${stats.bifurcations}`);
  assert.ok(stats.deadEnds >= 2, `Expected >=2 dead ends, got ${stats.deadEnds}`);
  assert.ok(stats.distinctPathsCount >= 3, `Expected >=3 alternative paths, got ${stats.distinctPathsCount}`);

  const rooms = buildAllRooms(createInitialFlags());
  const maze = rooms.waterfall_mushroom_maze;
  for (const m of MAZE_MUSHROOMS) {
    const t = maze.tiles[Math.floor(m.y / 16)][Math.floor(m.x / 16)];
    assert.equal(isSolidTile(t), false, `Mushroom ${m.bit} sits on solid tile!`);
  }

  let mask = 0;
  mask = toggleMazeMushroom(mask, 0).mask;
  mask = toggleMazeMushroom(mask, 2).mask;
  const solved = toggleMazeMushroom(mask, 4);
  assert.equal(solved.pathRevealed, true);
  assert.equal(mask | (1 << 4), MAZE_KEY_BITS);
});

test('Test E: Playable River Crossing boat physics have currents, solid collisions, 3 POIs, and disembark', () => {
  let boat = createRiverBoatState();
  const startY = boat.y;
  // Current in central rapids pushes noticeably compared to west canal
  const west = getRiverCurrentAt(80, 120);
  const center = getRiverCurrentAt(230, 120);
  assert.equal(west.rapids, false);
  assert.equal(center.rapids, true);

  // Steering up moves the boat into the river
  for (let i = 0; i < 20; i++) {
    boat = stepRiverBoat(boat, 0, -1, 0.05).boat;
  }
  assert.ok(boat.y < startY - 20);

  // Steering directly into a solid rock triggers obstacle collision bounce
  const rock = RIVER_OBSTACLES[0];
  let collided = false;
  let testBoat = { ...createRiverBoatState(), x: rock.x - 14, y: rock.y + rock.h / 2, vx: 60, vy: 0 };
  for (let i = 0; i < 15; i++) {
    const res = stepRiverBoat(testBoat, 1, 0, 0.05);
    testBoat = res.boat;
    if (res.hitObstacle) collided = true;
  }
  assert.equal(collided, true);

  // All 3 POIs are discoverable by boating into them
  assert.equal(RIVER_POIS.length, 3);
  for (const poi of RIVER_POIS) {
    const hit = stepRiverBoat({ ...createRiverBoatState(), x: poi.x, y: poi.y }, 0, 0, 0.016);
    assert.equal(hit.discoveredPoi?.id, poi.id);
  }
});

test('Test F: Shyren has ALL 6 required ACTs, reactive musical patterns, and Napstablook/Mettaton consequences', () => {
  const actIds = ENEMIES.shyren.acts.map((a) => a.id);
  for (const req of SHYREN_REQUIRED_ACTS) {
    assert.ok(actIds.includes(req), `Missing Shyren ACT ${req}`);
  }

  // Test full harmony path in Pacifist
  let st = createShyrenSpecialState(createInitialFlags());
  const r1 = applyShyrenSpecialAct(st, 'listen');
  assert.ok(r1.state.tension < st.tension);
  st = r1.state;
  st = applyShyrenSpecialAct(st, 'talk_music').state;
  assert.equal(st.mettatonMentioned, true);
  st = applyShyrenSpecialAct(st, 'compliment').state;
  st = applyShyrenSpecialAct(st, 'rhythm').state;
  const rFinal = applyShyrenSpecialAct(st, 'sing');
  assert.equal(rFinal.canSpare, true);
  assert.equal(rFinal.state.outcome, 'harmonized');
  assert.equal(rFinal.state.napstaJoined, true);

  // Patterns visibly change between tense vs calm harmonized states
  const tenseNotes = waterfallPatterns('shyren', 0, { shyrenConfidence: 0, shyrenTension: 90, shyrenBeat: 0 })!;
  const calmNotes = waterfallPatterns('shyren', 0, { shyrenConfidence: 90, shyrenTension: 10, shyrenBeat: 0 })!;
  assert.ok(tenseNotes.length > calmNotes.length);
  assert.ok(tenseNotes[0].damage > calmNotes[0].damage);

  // Random pool filter works when finished
  assert.equal(shouldFilterShyrenFromRandomPool({ ...createInitialFlags(), wfShyrenSpecialDone: true }), true);

  // Persistent Napstablook reaction in waterfall_napsta_house for both harmonized and killed outcomes
  const napstaHarm = getWaterfallEventDialogue('talk_napsta_house', { ...createInitialFlags(), wfShyrenOutcome: 'harmonized' });
  assert.ok(napstaHarm && napstaHarm.some((l) => l.text.toLowerCase().includes('mettaton')));
  const napstaKill = getWaterfallEventDialogue('talk_napsta_house', { ...createInitialFlags(), wfShyrenOutcome: 'killed' });
  assert.ok(napstaKill && napstaKill.some((l) => l.text.toLowerCase().includes('mudo')));
});

test('Test G: Blook Acres connects all homes & live Snail Race minigame runs cleanly to completion', () => {
  const pacFlags = createInitialFlags();
  const rooms = buildAllRooms(pacFlags);
  const acres = rooms.waterfall_blook_acres;
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_napsta_house'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_undyne_house'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_snail_farm'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_garbage_shore'));

  // Genocide evacuation
  const genoFlags = { ...createInitialFlags(), killsCount: 25, killsRuins: 20, killsWaterfall: 18 };
  assert.equal(isBlookAcresEvacuated(genoFlags), true);
  const genoFarm = buildAllRooms(genoFlags).waterfall_snail_farm;
  assert.equal(genoFarm.objects.some((o) => o.id === 'snail_caretaker_npc'), false);

  // Live Snail Race countdown -> running -> gentle cheer -> finished
  let race = createSnailRaceState();
  assert.equal(race.phase, 'countdown');
  for (let i = 0; i < 60; i++) race = stepSnailRace(race, 0.05, 0);
  assert.equal(race.phase, 'running');
  for (let i = 0; i < 400 && race.phase === 'running'; i++) {
    race = applySnailRaceCheer(race, 'gentle');
    race = stepSnailRace(race, 0.05, 0);
  }
  assert.equal(race.phase, 'finished');
  assert.equal(race.playerWon, true);
  assert.equal(race.goldReward, 25);
});
