import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { getEventDialogue } from './data/dialogues';
import { spawnEnemyBullets } from './data/enemies';
import { arsenal, SIGNATURE_BOSS_AND_ELITE_IDS } from './arsenal';
import { buildAllRooms } from './maps/snowdinMaps';
import { canUnlockSnowdinTraining, getStoryRouteTone, QUOTA } from './rules';
import { greenArrows, undyingPatterns } from './waterfallRules';
import { StoryFlags } from './types';

function makeFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    ...overrides,
  } as StoryFlags;
}

function allText(lines: ReturnType<typeof getEventDialogue>): string {
  const chunks: string[] = [];
  for (const l of lines) {
    chunks.push(l.text);
    if ('choices' in l && l.choices) {
      for (const c of l.choices) {
        chunks.push(c.label);
        if (c.reply) chunks.push(allText(c.reply));
      }
    }
  }
  return chunks.join('\n');
}

function isWalkableCoreTile(tile: number): boolean {
  return tile === 34 || tile === 35 || tile === 12;
}

function canReachCoreRoom(
  rooms: ReturnType<typeof buildAllRooms>,
  flags: StoryFlags,
  start: string,
  goal: string
): boolean {
  const visited = new Set<string>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (id === goal) return true;
    const room = rooms[id as keyof typeof rooms];
    if (!room) continue;
    for (const door of room.doors) {
      if (door.requiredFlag && !flags[door.requiredFlag]) continue;
      if (!visited.has(door.targetRoom) && door.targetRoom.startsWith('core_')) {
        visited.add(door.targetRoom);
        queue.push(door.targetRoom);
      }
    }
  }
  return false;
}

test('Snowdin pre-Waterfall Pacifist blocks premature training & thanking', () => {
  const flags = makeFlags({
    torielOutcome: 'spared',
    zackBossDone: true,
    zackOutcome: 'spared',
    sparesCount: 3,
    killsCount: 0,
    waterfallCompleted: false,
    undyneOutcome: 'none',
    snowdinTrainingDone: false,
  });
  assert.equal(canUnlockSnowdinTraining(flags), false);

  const gauntlet = getEventDialogue('talk_blue_gauntlet', flags);
  const gText = allText(gauntlet);
  assert.doesNotMatch(gText, /Ver treino com Undyne/i);
  assert.doesNotMatch(gText, /valeu por me salvar daquele treino/i);

  const rooms = buildAllRooms(flags);
  const ids = rooms.snowdin_undyne_house.objects.map((o) => o.id);
  assert.equal(ids.includes('undyne_house_npc'), false);
  assert.equal(ids.includes('blue_training_npc'), false);
  assert.equal(ids.includes('zack_training_npc'), false);

  const direct = getEventDialogue('start_snowdin_training_event', flags);
  assert.equal(
    direct.some((l) => l.onCompleteAction === 'complete_snowdin_training'),
    false
  );
  assert.match(allText(direct), /vazia/i);
});

test('Snowdin post-Waterfall Pacifist unlocks training cleanly and revisits properly', () => {
  const flags = makeFlags({
    torielOutcome: 'spared',
    zackBossDone: true,
    zackOutcome: 'spared',
    undyneBossDone: true,
    undyneOutcome: 'spared',
    waterfallCompleted: true,
    blueUndyneBond: 1,
    sparesCount: 5,
    killsCount: 0,
    snowdinTrainingDone: false,
  });
  assert.equal(canUnlockSnowdinTraining(flags), true);

  const gauntlet = getEventDialogue('talk_blue_gauntlet', flags);
  assert.match(allText(gauntlet), /Ver treino com Undyne/i);

  const rooms = buildAllRooms(flags);
  const ids = rooms.snowdin_undyne_house.objects.map((o) => o.id);
  assert.equal(ids.includes('undyne_house_npc'), true);
  assert.equal(ids.includes('blue_training_npc'), true);
  assert.equal(ids.includes('zack_training_npc'), true);

  const ev = getEventDialogue('start_snowdin_training_event', flags);
  assert.equal(
    ev.some((l) => l.onCompleteAction === 'complete_snowdin_training'),
    true
  );

  const doneFlags = makeFlags({ ...flags, snowdinTrainingDone: true });
  const revisit = allText(getEventDialogue('start_snowdin_training_event', doneFlags));
  assert.match(revisit, /já concluiu o treino/i);
  const thanks = allText(getEventDialogue('talk_blue_gauntlet', doneFlags));
  assert.match(thanks, /valeu por me salvar daquele treino/i);
});

test('Genocide in Snowdin keeps consistent dark tone with no training cheer', () => {
  const flags = makeFlags({
    torielOutcome: 'killed',
    killsRuins: QUOTA.ruins,
    killsSnowdin: QUOTA.snowdin,
    killsCount: QUOTA.ruins + QUOTA.snowdin,
    sparesCount: 0,
    snowdinTrainingDone: false,
  });
  assert.equal(getStoryRouteTone(flags), 'genocide');
  assert.equal(canUnlockSnowdinTraining(flags), false);

  const gauntletText = allText(getEventDialogue('talk_blue_gauntlet', flags));
  assert.doesNotMatch(gauntletText, /valeu por me salvar daquele treino/i);
  assert.doesNotMatch(gauntletText, /Ver treino com Undyne/i);

  const grillbyText = allText(getEventDialogue('talk_blue_grillbys', flags));
  assert.doesNotMatch(grillbyText, /crédito negativo|primeira rodada/i);
  assert.match(grillbyText, /esvaziou/i);

  const fukuText = allText(getEventDialogue('talk_fuku_grillbys', flags));
  assert.match(fukuText, /vazias/i);

  const villagerText = allText(getEventDialogue('talk_grillbys_villager', flags));
  assert.match(villagerText, /evacuar/i);

  const rooms = buildAllRooms(flags);
  assert.equal(
    rooms.snowdin_undyne_house.objects.some((o) => o.id === 'undyne_house_npc'),
    false
  );
  const houseText = allText(getEventDialogue('talk_undyne_house', flags));
  assert.doesNotMatch(houseText, /teimoso que eu/i);
  assert.match(houseText, /vazia/i);
});

test('Killed Undyne and killed Zack are consistently reflected across NPCs and phone calls', () => {
  const deadUndyne = makeFlags({
    undyneBossDone: true,
    undyneOutcome: 'killed',
    zackBossDone: true,
    zackOutcome: 'spared',
    waterfallCompleted: true,
    killsCount: 1,
    sparesCount: 3,
  });
  assert.equal(canUnlockSnowdinTraining(deadUndyne), false);
  assert.equal(
    buildAllRooms(deadUndyne).snowdin_undyne_house.objects.some((o) => o.id === 'undyne_house_npc'),
    false
  );
  const villager = allText(getEventDialogue('talk_grillbys_villager', deadUndyne));
  assert.match(villager, /sem a capitã/i);
  assert.doesNotMatch(villager, /sai sempre sorrindo/i);

  const bluePostCook = allText(getEventDialogue('talk_blue_house_post_cooking', deadUndyne));
  assert.match(bluePostCook, /quieta demais sem ela/i);

  const deadZackNeutral = makeFlags({
    zackBossDone: true,
    zackOutcome: 'killed',
    killsCount: 1,
    sparesCount: 3,
  });
  assert.equal(canUnlockSnowdinTraining(deadZackNeutral), false);

  const fuku = allText(getEventDialogue('talk_fuku_grillbys', deadZackNeutral));
  assert.match(fuku, /Ninguém falou mais no Zack/i);
  assert.doesNotMatch(fuku, /prometendo cozinhar pro bairro/i);

  const river = allText(getEventDialogue('talk_river_person', deadZackNeutral));
  assert.match(river, /cachecol vermelho ficou vazio/i);

  const savePhone = getEventDialogue('save_snowdin_town', deadZackNeutral);
  assert.equal(
    savePhone.some((l) => l.voice === 'zack'),
    false,
    'Dead Zack must not speak on Neutral phone scene'
  );

  const deadMuffet = makeFlags({
    muffetBossDone: true,
    muffetOutcome: 'killed',
    killsCount: 1,
    sparesCount: 2,
  });
  assert.match(allText(getEventDialogue('talk_muffet_post_battle', deadMuffet)), /vazio/i);
});

test('Rebuilt CORE is interconnected with cycles, valid spawns, and real Pacifist vs Genocide structural divergence', () => {
  const pacStart = makeFlags({
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    killsCount: 0,
    sparesCount: 5,
  });
  const pacSolved = makeFlags({
    ...pacStart,
    coreWestNode: true,
    coreEastNode: true,
    coreWestSwitch: true,
    coreEastSwitch: true,
    coreBranchesSolved: true,
    coreConduit1: true,
    coreConduit2: true,
    coreConduit3: true,
    coreConduitsSolved: true,
    corePuzzleSolved: true,
  });
  const genoLocked = makeFlags({
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    undyneOutcome: 'killed',
    rgOutcome: 'killed',
    muffetOutcome: 'killed',
    mettatonOutcome: 'none',
    killsRuins: QUOTA.ruins,
    killsSnowdin: QUOTA.snowdin,
    killsWaterfall: QUOTA.waterfall,
    killsHotland: QUOTA.hotland,
    killsCount: QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall + QUOTA.hotland,
    sparesCount: 0,
    coreWestNode: true,
    coreEastNode: true,
    coreWestSwitch: true,
    coreEastSwitch: true,
    coreBranchesSolved: true,
    coreConduit1: true,
    coreConduit2: true,
    coreConduit3: true,
    coreConduitsSolved: true,
    coreLaserOverride: false,
    corePuzzleSolved: true,
  });
  assert.equal(getStoryRouteTone(genoLocked), 'genocide');
  const genoSolved = makeFlags({
    ...genoLocked,
    coreLaserOverride: true,
    mettatonBossDone: true,
    mettatonOutcome: 'killed',
  });

  const pacRooms = buildAllRooms(pacSolved);
  const genoLockedRooms = buildAllRooms(genoLocked);
  const genoSolvedRooms = buildAllRooms(genoSolved);

  // Verify cycles & shortcuts exist in Pacifist
  assert.equal(pacRooms.core_branch_west.doors.some((d) => d.targetRoom === 'core_branch_east'), true);
  assert.equal(pacRooms.core_branch_west.doors.some((d) => d.targetRoom === 'core_sage_chamber'), true);
  assert.equal(pacRooms.core_branch_east.doors.some((d) => d.targetRoom === 'core_warrior_arena'), true);
  assert.equal(pacRooms.core_crossroads.doors.some((d) => d.targetRoom === 'core_laser_bridge'), true);
  assert.equal(pacRooms.core_secret_vault.doors.some((d) => d.targetRoom === 'core_observatory'), true);

  // Fixed core_sage_sign must NOT point to inspect_core_nexus_console
  const sageSign = pacRooms.core_sage_chamber.objects.find((o) => o.id === 'core_sage_sign');
  assert.equal(sageSign?.onInteractId, 'inspect_core_sage_clue');

  // Verify real structural sealing in Genocide
  assert.equal(genoLockedRooms.core_branch_west.doors.some((d) => d.targetRoom === 'core_sage_chamber'), false);
  assert.equal(genoLockedRooms.core_branch_east.doors.some((d) => d.targetRoom === 'core_warrior_arena'), false);
  assert.equal(genoLockedRooms.core_crossroads.doors.some((d) => d.targetRoom === 'core_laser_bridge'), false);
  assert.equal(genoLockedRooms.core_secret_vault.doors.some((d) => d.targetRoom === 'core_observatory'), false);
  // Physical laser wall on Genocide bridge blocks until override
  assert.equal(genoLockedRooms.core_laser_bridge.tiles[7][21], 33);
  assert.equal(genoSolvedRooms.core_laser_bridge.tiles[7][21], 35);
  // Alphys does not appear in post-Mettaton Genocide corridor
  assert.equal(
    genoSolvedRooms.core_final_corridor.objects.some((o) => o.id === 'alphys_core_post_npc'),
    false
  );
  assert.equal(
    pacRooms.core_final_corridor.objects.some((o) => o.id === 'alphys_core_post_npc'),
    true
  );

  // Reachability (no softlocks)
  assert.equal(canReachCoreRoom(pacRooms, pacSolved, 'core_entrance', 'core_final_corridor'), true);
  assert.equal(canReachCoreRoom(genoLockedRooms, genoLocked, 'core_entrance', 'core_final_corridor'), false);
  assert.equal(canReachCoreRoom(genoSolvedRooms, genoSolved, 'core_entrance', 'core_final_corridor'), true);

  // Every CORE door spawn lands on a walkable tile in both Pacifist and Genocide
  for (const [label, rooms] of [
    ['pacifist', pacRooms],
    ['genocide', genoSolvedRooms],
  ] as const) {
    for (const room of Object.values(rooms)) {
      if (!room.id.startsWith('core_')) continue;
      for (const door of room.doors) {
        const dest = rooms[door.targetRoom];
        assert.ok(dest, `${label}: missing target ${door.targetRoom} from ${room.id}`);
        if (!dest.id.startsWith('core_')) continue;
        const tx = Math.floor(door.spawnX / 16);
        const ty = Math.floor(door.spawnY / 16);
        const tile = dest.tiles[ty]?.[tx];
        assert.ok(
          isWalkableCoreTile(tile),
          `${label}: spawn (${door.spawnX},${door.spawnY} -> tile ${tx},${ty}=${tile}) in ${dest.id} from ${room.id} is not walkable`
        );
      }
    }
  }

  // CORE dialogues match topology
  assert.match(allText(getEventDialogue('inspect_core_map', pacStart)), /ciclo/i);
  assert.match(allText(getEventDialogue('inspect_core_map', genoLocked)), /SELADOS/i);
  assert.match(allText(getEventDialogue('inspect_core_sage_clue', pacStart)), /Ala de Energia Oeste/i);
  assert.match(allText(getEventDialogue('inspect_core_west_terminal', pacStart)), /Aguardando/i);
  assert.match(allText(getEventDialogue('inspect_core_west_terminal', pacSolved)), /EM SINCRONIA/i);
});

test('All 9 signature bosses and elites keep their dedicated patterns across turns', () => {
  const expected = [
    'toriel_boss',
    'undyne_boss',
    'mettaton_boss',
    'asgore_boss',
    'asriel_boss',
    'amalgamate_endogeny',
    'final_froggit',
    'knight_knight',
    'madjick',
  ] as const;

  const engineSrc = fs.readFileSync('src/game/engine.ts', 'utf8');
  assert.match(engineSrc, /isSignatureBossOrElite \? null : regionalOwn/);
  assert.match(engineSrc, /isSignatureBossOrElite \? null : arsenal/);
  assert.match(engineSrc, /isSignatureBossOrElite \? b\.bullets : addVariation/);

  const box = { x: 102, y: 104, w: 116, h: 84 };
  for (const id of expected) {
    assert.equal(SIGNATURE_BOSS_AND_ELITE_IDS.has(id), true, `${id} missing from SIGNATURE_BOSS_AND_ELITE_IDS`);
    for (let turn = 0; turn < 6; turn++) {
      const bullets = spawnEnemyBullets(id, box, turn, 20, 0, {
        route: 'pacifist',
        asrielPhase: ((turn % 4) + 1) as 1 | 2 | 3 | 4,
      });
      assert.ok(bullets.length > 0, `${id} turn ${turn} returned 0 bullets`);
    }
  }

  // Undyne green turns and Undying patterns intact
  const arrows = greenArrows(3, 88, 8);
  assert.ok(arrows.length > 0);
  const undying = undyingPatterns(1, 'genocide');
  assert.ok(undying && undying.length > 0);

  // Toriel gentle mode reduces damage on high spare count
  const gentle = spawnEnemyBullets('toriel_boss', box, 0, 20, 5, { route: 'pacifist' });
  assert.ok(gentle.every((b) => b.damage <= 1));
});

test('Blue Genocide battle files and arsenal exclusion remain strictly untouched', () => {
  const blueBattleHash = crypto
    .createHash('sha256')
    .update(fs.readFileSync('src/game/blueBattle.ts'))
    .digest('hex');
  const blueFairnessHash = crypto
    .createHash('sha256')
    .update(fs.readFileSync('src/game/blueFairness.test.ts'))
    .digest('hex');

  assert.equal(
    blueBattleHash,
    '81b6450f1eae66f98dd7cdf493eb6c750cb04fe0827d1a1cb750523ea0b45708',
    'blueBattle.ts MUST NOT change'
  );
  assert.equal(
    blueFairnessHash,
    '8c175e3d2fe34954fac9b400d1c537c17f4601e385605792eae5e0d795829e10',
    'blueFairness.test.ts MUST NOT change'
  );
  assert.equal(arsenal('blue_boss', 0, 'genocide'), null);
});
