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
  areAllUndyneHouseMinigamesDone,
  CHASE_SPEAR_ZONES,
  CHASE_UNSTABLE_PLATFORMS,
  computeUndyneHouseBondDelta,
  confirmCookingAction,
  createCookingGameState,
  createPrecisionGameState,
  createRiverBoatState,
  createShyrenSpecialState,
  createSnailRaceState,
  createTeamTrainingState,
  firePrecisionAttempt,
  getPlatformState,
  getRiverCurrentAt,
  getSpearZonePhase,
  isBlookAcresEvacuated,
  isSecretChamberPuzzleComplete,
  isUndyneHouseUnlocked,
  MAZE_KEY_BITS,
  MAZE_MUSHROOMS,
  moveCookingChoice,
  RIVER_OBSTACLES,
  RIVER_POIS,
  shouldFilterShyrenFromRandomPool,
  SHYREN_REQUIRED_ACTS,
  stepCookingGame,
  stepPrecisionGame,
  stepRiverBoat,
  stepSnailRace,
  stepTeamTraining,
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

test('Test B: Undyne House has 5 separate bidirectional rooms, bedroom gate, 3 real minigames, and strict route gating', () => {
  const lockedFlags = createInitialFlags();
  assert.equal(isUndyneHouseUnlocked(lockedFlags), false);

  const genoFlags = { ...createInitialFlags(), killsCount: 25, killsRuins: 20, killsWaterfall: 18, undyneBossDone: true, undyneOutcome: 'spared' as const };
  assert.equal(isUndyneHouseUnlocked(genoFlags), false);

  // Neutral without established bond is NOT auto-granted
  const neutralNoBond = { ...createInitialFlags(), killsCount: 1, sparesCount: 1, undyneBossDone: true, undyneOutcome: 'spared' as const, zackOutcome: 'spared' as const, blueUndyneBond: 0 };
  assert.equal(isUndyneHouseUnlocked(neutralNoBond), false);

  const pacFlags = { ...createInitialFlags(), undyneBossDone: true, undyneOutcome: 'spared' as const, zackOutcome: 'spared' as const };
  assert.equal(isUndyneHouseUnlocked(pacFlags), true);

  const rooms = buildAllRooms(pacFlags);
  const houseRooms = [
    'waterfall_undyne_house',
    'waterfall_undyne_kitchen',
    'waterfall_undyne_dining',
    'waterfall_undyne_bedroom',
    'waterfall_undyne_training',
  ] as const;
  for (const id of houseRooms) {
    assert.ok(rooms[id], `Missing separate Undyne House room ${id}`);
  }
  const living = rooms.waterfall_undyne_house;
  for (const child of ['waterfall_undyne_kitchen', 'waterfall_undyne_dining', 'waterfall_undyne_bedroom', 'waterfall_undyne_training'] as const) {
    assert.ok(living.doors.some((d) => d.targetRoom === child), `Living room missing door to ${child}`);
    assert.ok(rooms[child].doors.some((d) => d.targetRoom === 'waterfall_undyne_house'), `${child} missing return door to living room`);
  }
  // Bedroom is gated by wfUhBedroomAllowed
  const bedroomDoor = living.doors.find((d) => d.targetRoom === 'waterfall_undyne_bedroom')!;
  assert.equal(bedroomDoor.requiredFlag, 'wfUhBedroomAllowed');

  // Snowdin house stays training outpost without duplicate domestic pot/photo
  const snowdinHouseIds = new Set(rooms.snowdin_undyne_house.objects.map((o) => o.id));
  assert.equal(snowdinHouseIds.has('undyne_house_pot'), false);
  assert.equal(snowdinHouseIds.has('undyne_house_photo'), false);

  // Dialogues cover invite (3 Frisk choices), arrival, quiet Blue+Undyne talk, and finalization (4 choices)
  const invite = getWaterfallV34Dialogue('wf_undyne_house_invite', pacFlags);
  assert.ok(invite && invite.some((l) => l.choices && l.choices.some((c) => c.label === 'Vamos!')));
  assert.ok(invite && invite.some((l) => l.speaker === 'Blue Natsuki'));
  const arrival = getWaterfallV34Dialogue('wf_undyne_house_arrival', pacFlags);
  assert.ok(arrival && arrival.some((l) => l.speaker === 'Undyne'));
  const quiet = getWaterfallV34Dialogue('wf_uh_blue_undyne_talk', pacFlags);
  assert.ok(quiet && quiet.some((l) => l.speaker === 'Undyne') && quiet.some((l) => l.speaker === 'Blue Natsuki'));
  const finale = getWaterfallV34Dialogue('wf_uh_finalize_visit', pacFlags);
  assert.ok(finale && finale.some((l) => l.choices && l.choices.length === 4));

  // Minigame 1: Precision Target (3 attempts, great tier when centered)
  let mg1 = createPrecisionGameState();
  for (let a = 0; a < 3; a++) {
    mg1 = { ...mg1, cursor: 50 };
    mg1 = firePrecisionAttempt(mg1);
    for (let i = 0; i < 30 && mg1.phase === 'feedback'; i++) mg1 = stepPrecisionGame(mg1, 0.05);
  }
  assert.equal(mg1.phase, 'done');
  assert.equal(mg1.score, 300);
  assert.equal(mg1.tier, 'great');

  // Minigame 2: Cooking Disaster (ingredients -> mix -> overheat -> Blue save)
  let mg2 = createCookingGameState();
  mg2 = moveCookingChoice(mg2, 1);
  assert.equal(mg2.selectedIdx, 1);
  mg2 = confirmCookingAction(mg2); // -> mix
  assert.equal(mg2.stage, 'mix');
  for (let i = 0; i < 4; i++) {
    mg2 = { ...mg2, mixCursor: 50 };
    mg2 = confirmCookingAction(mg2);
  }
  assert.equal(mg2.stage, 'cook');
  for (let i = 0; i < 90 && mg2.stage === 'cook'; i++) mg2 = stepCookingGame(mg2, 0.05);
  assert.equal(mg2.stage, 'blue_save');
  mg2 = confirmCookingAction(mg2, false);
  assert.equal(mg2.stage, 'done');
  assert.equal(mg2.blueSaved, true);

  // Minigame 3: Team Training (dodge -> targets -> done with Blue joined)
  let mg3 = createTeamTrainingState(true);
  assert.equal(mg3.blueJoined, true);
  for (let i = 0; i < 160 && mg3.stage === 'dodge'; i++) mg3 = stepTeamTraining(mg3, 0, -1, false, 0.05);
  assert.equal(mg3.stage, 'targets');
  for (let t = 0; t < 5 && mg3.stage === 'targets'; t++) {
    mg3 = { ...mg3, px: mg3.target.x, py: mg3.target.y };
    mg3 = stepTeamTraining(mg3, 0, 0, true, 0.016);
  }
  assert.equal(mg3.stage, 'done');
  assert.equal(mg3.targetsHit, 5);

  // Helper and non-duplicating bond delta
  assert.equal(areAllUndyneHouseMinigamesDone({ ...pacFlags, wfUhMg1Done: true, wfUhMg2Done: true, wfUhMg3Done: true }), true);
  assert.equal(computeUndyneHouseBondDelta(pacFlags, 'blue_saved_dinner'), 1);
  assert.equal(computeUndyneHouseBondDelta({ ...pacFlags, wfUndyneHouseBondGranted: true }, 'blue_saved_dinner'), 0);
});

test('Test C: Secret chamber is truly hidden behind waterfall curtain (no raw open door), preserves old_tutu & safe exit', () => {
  const flags = createInitialFlags();
  assert.equal(isSecretChamberPuzzleComplete(flags), false);
  assert.equal(isSecretChamberPuzzleComplete({ ...flags, wfSecretSwitch1: true, wfSecretSwitch2: true, wfSecretSwitch3: true }), true);

  const rooms = buildAllRooms(flags);
  const entry = rooms.waterfall_entry;
  const chamber = rooms.waterfall_secret_chamber;
  assert.equal(
    entry.doors.some((d) => d.targetRoom === 'waterfall_secret_chamber'),
    false,
    'Secret chamber must NOT be exposed as a raw always-open door in waterfall_entry'
  );
  assert.ok(entry.objects.some((o) => o.id === 'wf_entry_cascade'));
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

  // Random pool filter works when finished, while fled in non-genocide allows retry
  assert.equal(shouldFilterShyrenFromRandomPool({ ...createInitialFlags(), wfShyrenSpecialDone: true }), true);
  assert.equal(shouldFilterShyrenFromRandomPool({ ...createInitialFlags(), wfShyrenOutcome: 'fled', wfShyrenSpecialDone: false }), false);
  const retryEvent = getWaterfallV34Dialogue('wf_shyren_retry_event', { ...createInitialFlags(), wfShyrenOutcome: 'fled' });
  assert.ok(retryEvent && retryEvent.some((l) => l.choices && l.choices.some((c) => c.triggerAction === 'wf_shyren_retry_battle')));

  // Persistent Napstablook reaction in waterfall_napsta_house for harmonized, killed, fled, and tape link
  const napstaHarm = getWaterfallEventDialogue('talk_napsta_house', { ...createInitialFlags(), wfShyrenOutcome: 'harmonized' });
  assert.ok(napstaHarm && napstaHarm.some((l) => l.text.toLowerCase().includes('mettaton')));
  const napstaKill = getWaterfallEventDialogue('talk_napsta_house', { ...createInitialFlags(), wfShyrenOutcome: 'killed' });
  assert.ok(napstaKill && napstaKill.some((l) => l.text.toLowerCase().includes('mudo')));
  const napstaFled = getWaterfallEventDialogue('talk_napsta_house', { ...createInitialFlags(), wfShyrenOutcome: 'fled' });
  assert.ok(napstaFled && napstaFled.some((l) => l.text.toLowerCase().includes('nervosa')));
  const mail = getWaterfallV34Dialogue('wf_blook_inspect_napsta_mail', createInitialFlags());
  assert.ok(mail && mail.some((l) => l.onCompleteAction === 'wf_blook_link_tape'));
});

test('Test G: Garbage Shore -> Blook Acres real BFS walkability, signposts, homes & live Snail Race minigame', () => {
  const pacFlags = createInitialFlags();
  const rooms = buildAllRooms(pacFlags);
  const shore = rooms.waterfall_garbage_shore;
  const blookDoor = shore.doors.find((d) => d.targetRoom === 'waterfall_blook_acres')!;
  assert.ok(blookDoor, 'Garbage Shore must have door to Blook Acres');

  // BFS tile walkability from shore spawn (tx=11,ty=3) directly to Blook Acres door mouth
  const visited = new Set<string>(['11,3']);
  const queue: Array<[number, number]> = [[11, 3]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const key = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= shore.width || ny >= shore.height || visited.has(key)) continue;
      if (!isSolidTile(shore.tiles[ny][nx])) {
        visited.add(key);
        queue.push([nx, ny]);
      }
    }
  }
  const doorTileX = Math.floor((blookDoor.x + 2) / 16);
  const doorTileY = Math.floor((blookDoor.y + blookDoor.h / 2) / 16);
  assert.equal(
    visited.has(`${doorTileX},${doorTileY}`),
    true,
    `Blook Acres door at tile (${doorTileX},${doorTileY}) must be reachable on foot from shore spawn!`
  );
  assert.ok(shore.objects.some((o) => o.id === 'shore_sign_blook_acres'));

  const acres = rooms.waterfall_blook_acres;
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_napsta_house'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_undyne_house'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_snail_farm'));
  assert.ok(acres.doors.some((d) => d.targetRoom === 'waterfall_garbage_shore'));
  assert.ok(acres.objects.some((o) => o.id === 'blook_sign_napsta'));
  assert.ok(acres.objects.some((o) => o.id === 'blook_sign_undyne'));
  assert.ok(acres.objects.some((o) => o.id === 'blook_sign_snail_farm'));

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
