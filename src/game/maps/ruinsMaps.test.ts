import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialFlags } from '../constants';
import { checkCollisionAt } from '../rules';
import { buildRuinsRooms } from './ruinsMaps';
import { buildAllRooms } from './snowdinMaps';
import { ENEMIES, spawnEnemyBullets } from '../data/enemies';
import { getEventDialogue, INTRO_SLIDES } from '../data/dialogues';
import { StoryFlags } from '../types';

test('all Ruins, Snowdin, House, Limbo, Waterfall, Hotland, CORE, True Lab, and New Home rooms have valid dimensions and non-solid door spawn positions', () => {
  const flags = createInitialFlags();
  // Enable solved flags so gated doors/spawns are checked in unlocked state too
  flags.torielMet = true;
  flags.switchesSolved = true;
  flags.ruinsLeafSolved = true;
  flags.dummyDone = true;
  flags.perspectiveSolved = true;
  flags.ruinsPillarsSolved = true;
  flags.askedToLeave = true;
  flags.torielBossDone = true;
  flags.ruinsCompleted = true;
  flags.doggoDone = true;
  flags.icePuzzleSolved = true;
  flags.zackSeqSolved = true;
  flags.zackLampsSolved = true;
  flags.zackGauntletSolved = true;
  flags.dogsCoupleDone = true;
  flags.lesserDogDone = true;
  flags.greaterDogDone = true;
  flags.zackBossDone = true;
  flags.snowdinCompleted = true;
  flags.seedPuzzleSolved = true;
  flags.wfPianoSolved = true;
  flags.crystalPuzzleSolved = true;
  flags.madDummyDone = true;
  flags.gasterDoorVisible = true;
  flags.undyneBossDone = true;
  flags.waterfallCompleted = true;
  flags.quizShowDone = true;
  flags.labDiagSolved = true;
  flags.ventPuzzleSolved = true;
  flags.hotlandBoxSolved = true;
  flags.hotlandLasersDisabled = true;
  flags.cookingShowDone = true;
  flags.royalGuardsDone = true;
  flags.newsShowDone = true;
  flags.hotlandConveyorSolved = true;
  flags.muffetDone = true;
  flags.coreBranchesSolved = true;
  flags.coreConduitsSolved = true;
  flags.corePuzzleSolved = true;
  flags.mettatonBossDone = true;
  flags.hotlandGasterDoorVisible = true;
  flags.act5Started = true;
  flags.trueLabUnlocked = true;
  flags.trueLabRedKey = true;
  flags.trueLabYellowKey = true;
  flags.trueLabGreenKey = true;
  flags.trueLabBlueKey = true;
  flags.trueLabFanCleared = true;
  flags.amalgamateDone = true;
  flags.trueLabPowerRestored = true;
  flags.trueLabCompleted = true;
  flags.judgementDone = true;
  flags.asgoreDefeated = true;
  flags.barrierBroken = true;
  flags.postGameUnlocked = true;
  flags.myLadyChainUnlocked = true;
  flags.sparedLog = 'froggit,whimsun,moldsmal,vegetoid,loox';

  const ruinsRooms = buildRuinsRooms(flags);
  assert.equal(Object.keys(ruinsRooms).length, 37);

  const rooms = buildAllRooms(flags);
  const roomIds = Object.keys(rooms);
  assert.equal(roomIds.length, 110);

  // Verify remade Toriel House rooms connect bidirectionally
  assert.ok(rooms.toriel_home_foyer.doors.some((d) => d.targetRoom === 'toriel_home_kitchen'));
  assert.ok(rooms.toriel_home_kitchen.doors.some((d) => d.targetRoom === 'toriel_home_foyer'));
  assert.ok(rooms.toriel_home_kitchen.doors.some((d) => d.targetRoom === 'toriel_home_garden'));
  assert.ok(rooms.toriel_home_garden.doors.some((d) => d.targetRoom === 'toriel_home_kitchen'));
  assert.ok(rooms.toriel_home_foyer.doors.some((d) => d.targetRoom === 'toriel_home_hallway'));
  assert.ok(rooms.toriel_home_hallway.doors.some((d) => d.targetRoom === 'toriel_home_foyer'));
  assert.ok(rooms.toriel_home_hallway.doors.some((d) => d.targetRoom === 'toriel_home_bedroom'));
  assert.ok(rooms.toriel_home_bedroom.doors.some((d) => d.targetRoom === 'toriel_home_hallway'));
  assert.ok(rooms.toriel_home_hallway.doors.some((d) => d.targetRoom === 'toriel_home_toriel_room'));
  assert.ok(rooms.toriel_home_toriel_room.doors.some((d) => d.targetRoom === 'toriel_home_hallway'));
  assert.ok(rooms.toriel_home_foyer.doors.some((d) => d.targetRoom === 'ruins_basement'));
  // Verify newly added locations connect bidirectionally
  assert.ok(rooms.ruins_pillars.doors.some((d) => d.targetRoom === 'ruins_mosaic_hall'));
  assert.ok(rooms.ruins_mosaic_hall.doors.some((d) => d.targetRoom === 'ruins_pillars'));
  // V3.1 Ruins expansion, Vila FDS, and My Lady's 6 interconnected rooms
  assert.ok(rooms.ruins_perspective.doors.some((d) => d.targetRoom === 'ruins_overlook'));
  assert.ok(rooms.ruins_overlook.doors.some((d) => d.targetRoom === 'ruins_perspective'));
  assert.ok(rooms.ruins_crack_chamber.doors.some((d) => d.targetRoom === 'ruins_pillars'));
  assert.ok(rooms.ruins_tree_courtyard.doors.some((d) => d.targetRoom === 'vila_fds'));
  assert.ok(rooms.vila_fds.doors.some((d) => d.targetRoom === 'ruins_tree_courtyard'));
  for (const h of ['vila_house_froggit', 'vila_house_whimsun', 'vila_house_moldsmal', 'vila_house_vegetoid', 'vila_house_loox', 'mylady_living'] as const) {
    assert.ok(rooms.vila_fds.doors.some((d) => d.targetRoom === h), `vila_fds missing door to ${h}`);
    assert.ok(rooms[h].doors.some((d) => d.targetRoom === 'vila_fds'), `${h} missing return door to vila_fds`);
  }
  assert.ok(rooms.mylady_living.doors.some((d) => d.targetRoom === 'mylady_kitchen'));
  assert.ok(rooms.mylady_living.doors.some((d) => d.targetRoom === 'mylady_hallway'));
  assert.ok(rooms.mylady_hallway.doors.some((d) => d.targetRoom === 'mylady_bedroom'));
  assert.ok(rooms.mylady_hallway.doors.some((d) => d.targetRoom === 'mylady_bathroom'));
  assert.ok(rooms.mylady_hallway.doors.some((d) => d.targetRoom === 'mylady_office'));
  assert.ok(rooms.snowdin_town.doors.some((d) => d.targetRoom === 'snowdin_undyne_house'));
  assert.ok(rooms.snowdin_undyne_house.doors.some((d) => d.targetRoom === 'snowdin_town'));
  assert.ok(rooms.waterfall_hub_crossroads.doors.some((d) => d.targetRoom === 'waterfall_echo_grotto'));
  assert.ok(rooms.waterfall_echo_grotto.doors.some((d) => d.targetRoom === 'waterfall_hub_crossroads'));
  assert.ok(rooms.waterfall_garbage_shore.doors.some((d) => d.targetRoom === 'waterfall_napsta_house'));
  assert.ok(rooms.waterfall_napsta_house.doors.some((d) => d.targetRoom === 'waterfall_garbage_shore'));
  assert.ok(rooms.waterfall_caverns.doors.some((d) => d.targetRoom === 'waterfall_temmie_village'));
  assert.ok(rooms.waterfall_caverns.doors.some((d) => d.targetRoom === 'waterfall_gerson_shop'));
  assert.ok(rooms.waterfall_gerson_shop.doors.some((d) => d.targetRoom === 'waterfall_caverns'));
  assert.ok(rooms.mtt_resort_lobby.doors.some((d) => d.targetRoom === 'mtt_resort_alley'));
  assert.ok(rooms.core_entrance.doors.some((d) => d.targetRoom === 'core_crossroads' && d.requiredFlag === 'coreBranchesSolved'));
  assert.ok(rooms.hotland_lab.doors.some((d) => d.targetRoom === 'hotland_lab_annex' && d.requiredFlag === 'labDiagSolved'));
  assert.ok(rooms.hotland_lab_annex.doors.some((d) => d.targetRoom === 'hotland_lab'));
  assert.ok(rooms.new_home_entry.doors.some((d) => d.targetRoom === 'new_home_garden_memory'));
  assert.ok(rooms.new_home_garden_memory.doors.some((d) => d.targetRoom === 'new_home_entry'));
  assert.ok(rooms.new_home_house.doors.some((d) => d.targetRoom === 'new_home_library'));
  assert.ok(rooms.new_home_library.doors.some((d) => d.targetRoom === 'new_home_house'));
  assert.ok(rooms.core_crossroads.doors.some((d) => d.targetRoom === 'core_secret_vault'));
  assert.ok(rooms.core_crossroads.doors.some((d) => d.targetRoom === 'core_sage_chamber' && d.requiredFlag === 'coreConduitsSolved'));
  assert.ok(rooms.core_secret_vault.doors.some((d) => d.targetRoom === 'core_crossroads'));
  assert.ok(rooms.core_warrior_arena.doors.some((d) => d.targetRoom === 'core_laser_bridge'));
  assert.ok(rooms.core_puzzle_nexus.doors.some((d) => d.targetRoom === 'core_observatory'));

  // Verify Ruins Exit connects cleanly into Snowdin Forest Entry
  assert.ok(rooms.ruins_end_flowey.doors.some((d) => d.targetRoom === 'snowdin_forest_entry'));

  // Verify Snowdin Town connects bidirectionally with Blue & Zack's house
  assert.ok(rooms.snowdin_town.doors.some((d) => d.targetRoom === 'snowdin_brothers_house'));
  assert.ok(rooms.snowdin_brothers_house.doors.some((d) => d.targetRoom === 'snowdin_town'));

  // Verify Snowdin Gate connects bidirectionally with Waterfall Entry
  assert.ok(rooms.snowdin_waterfall_gate.doors.some((d) => d.targetRoom === 'waterfall_entry'));
  assert.ok(rooms.waterfall_entry.doors.some((d) => d.targetRoom === 'snowdin_waterfall_gate'));

  // Verify Mysterious Corridor connects bidirectionally with Gaster's Limbo
  assert.ok(rooms.waterfall_mystery_corridor.doors.some((d) => d.targetRoom === 'gaster_limbo'));
  assert.ok(rooms.gaster_limbo.doors.some((d) => d.targetRoom === 'waterfall_mystery_corridor'));

  // Verify Waterfall Gate connects bidirectionally with Hotland Entry
  assert.ok(rooms.waterfall_hotland_gate.doors.some((d) => d.targetRoom === 'hotland_entry'));
  assert.ok(rooms.hotland_entry.doors.some((d) => d.targetRoom === 'waterfall_hotland_gate'));

  // Verify Hotland Vent Corridor connects with Gaster Limbo and Gaster Limbo returns cleanly
  assert.ok(rooms.hotland_vent_corridor.doors.some((d) => d.targetRoom === 'gaster_limbo'));
  const limboHotland = buildAllRooms({ ...flags, gasterReturnRoom: 'hotland_vent_corridor' });
  assert.ok(limboHotland.gaster_limbo.doors.some((d) => d.targetRoom === 'hotland_vent_corridor'));

  // Verify MTT Resort connects to Starlit Terrace and CORE Entrance
  assert.ok(rooms.mtt_resort_lobby.doors.some((d) => d.targetRoom === 'hotland_date_terrace'));
  assert.ok(rooms.hotland_date_terrace.doors.some((d) => d.targetRoom === 'mtt_resort_lobby'));
  assert.ok(rooms.mtt_resort_lobby.doors.some((d) => d.targetRoom === 'core_entrance'));
  assert.ok(rooms.core_final_corridor.doors.some((d) => d.targetRoom === 'hotland_end_threshold'));

  // Verify Act 5 True Lab & New Home connections
  assert.ok(rooms.hotland_lab.doors.some((d) => d.targetRoom === 'true_lab_entry'));
  assert.ok(rooms.true_lab_entry.doors.some((d) => d.targetRoom === 'true_lab_sinks'));
  assert.ok(rooms.true_lab_sinks.doors.some((d) => d.targetRoom === 'true_lab_bedroom'));
  assert.ok(rooms.true_lab_bedroom.doors.some((d) => d.targetRoom === 'true_lab_corridor'));
  assert.ok(
    rooms.true_lab_corridor.doors.some((d) => d.targetRoom === 'true_lab_bath') &&
      rooms.true_lab_bath.doors.some((d) => d.targetRoom === 'true_lab_power')
  );
  assert.ok(rooms.hotland_end_threshold.doors.some((d) => d.targetRoom === 'new_home_entry'));
  assert.ok(rooms.new_home_entry.doors.some((d) => d.targetRoom === 'new_home_house'));
  assert.ok(rooms.new_home_house.doors.some((d) => d.targetRoom === 'new_home_basement_coffins'));
  assert.ok(rooms.new_home_basement_coffins.doors.some((d) => d.targetRoom === 'judgement_hall'));
  assert.ok(rooms.judgement_hall.doors.some((d) => d.targetRoom === 'throne_room'));
  assert.ok(rooms.throne_room.doors.some((d) => d.targetRoom === 'barrier_room'));
  assert.ok(rooms.barrier_room.doors.some((d) => d.targetRoom === 'surface_overlook'));

  for (const id of roomIds) {
    const room = rooms[id as keyof typeof rooms];
    assert.ok(room, `Missing room ${id}`);
    assert.equal(room.tiles.length, room.height, `${id} height mismatch`);
    for (let y = 0; y < room.height; y++) {
      assert.equal(room.tiles[y].length, room.width, `${id} row ${y} width mismatch`);
    }

    for (const door of room.doors) {
      const target = rooms[door.targetRoom];
      assert.ok(target, `${id} door points to unknown room ${door.targetRoom}`);
      const blocked = checkCollisionAt(target, flags, door.spawnX + 2, door.spawnY + 6, 12, 9);
      assert.equal(
        blocked,
        false,
        `Door from ${id} -> ${door.targetRoom} spawns inside collision at (${door.spawnX}, ${door.spawnY})`
      );
    }

    if (room.encounterPool) {
      for (const e of room.encounterPool) {
        assert.ok(ENEMIES[e as keyof typeof ENEMIES], `Unknown enemy ${e} in ${id}`);
      }
    }
  }
});

test('all Waterfall, Hotland, CORE, True Lab, and New Home enemies and bosses spawn valid bullet barrages across turns', () => {
  const enemies = [
    'aaron',
    'woshua',
    'moldbygg',
    'shyren',
    'mad_dummy',
    'undyne_boss',
    'vulkin',
    'tsunderplane',
    'pyrope',
    'royal_guards',
    'muffet_boss',
    'final_froggit',
    'knight_knight',
    'madjick',
    'mettaton_boss',
    'amalgamate_endogeny',
    'blue_boss',
    'asgore_boss',
    'omega_flowey_boss',
    'asriel_boss',
  ] as const;
  const box = { x: 102, y: 104, w: 116, h: 84 };

  for (const enemyId of enemies) {
    assert.ok(ENEMIES[enemyId], `Missing enemy ${enemyId}`);
    for (let turn = 0; turn < 4; turn++) {
      const bullets = spawnEnemyBullets(enemyId, box, turn, 30, 0);
      assert.ok(bullets.length > 0, `${enemyId} turn ${turn} produced no bullets`);
      for (const b of bullets) {
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), `${enemyId} invalid bullet coords`);
        assert.ok(b.radius > 0 && (b.kind === 'heal_pellet' ? b.damage === 0 : b.damage > 0), `${enemyId} invalid bullet stats`);
      }
    }
  }
  const exBullets = spawnEnemyBullets('mettaton_boss', box, 0, 28, 0);
  assert.ok(exBullets.some((b) => b.shootable === true), 'Mettaton EX should spawn shootable Disco Bombs');

  const omegaBullets = spawnEnemyBullets('omega_flowey_boss', box, 0, 16, 0);
  assert.ok(omegaBullets.some((b) => b.kind === 'heal_pellet'), 'Omega Flowey should spawn green healing pellets');
  const omegaTurn2 = spawnEnemyBullets('omega_flowey_boss', box, 2, 20, 0);
  assert.ok(omegaTurn2.some((b) => b.kind === 'heal_pellet'), 'Omega Flowey phase 2 should spawn green healing pellets');
});

test('intro narrative slides cover Shatteredtale premise', () => {
  assert.ok(INTRO_SLIDES.length >= 5);
  assert.ok(INTRO_SLIDES.some((s) => s.theme === 'crack'));
});

test('every enemy and boss has distinct valid combat identity patterns and fair rules', () => {
  const box = { x: 102, y: 104, w: 116, h: 84 };
  const allEnemyIds = Object.keys(ENEMIES) as Array<keyof typeof ENEMIES>;

  for (const enemyId of allEnemyIds) {
    if (enemyId === 'dummy' || enemyId === 'mettaton_neo') continue;
    for (let turn = 0; turn < 6; turn++) {
      const bullets = spawnEnemyBullets(enemyId, box, turn, 26, 0);
      assert.ok(bullets.length > 0, `${enemyId} turn ${turn} produced no bullets`);
      for (const b of bullets) {
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), `${enemyId} NaN coords`);
        assert.ok(Number.isFinite(b.vx) && Number.isFinite(b.vy), `${enemyId} NaN vel`);
        assert.ok(b.radius > 0 && (b.kind === 'heal_pellet' ? b.damage === 0 : b.damage > 0));
      }
    }
  }

  // Blue Natsuki: BLB Phase 1 scaled rounds (0..26) with bones, telegraphed blades, Gaster Blasters, shields & gravity
  const blueAll = [0, 1, 2, 5, 8, 12, 16, 22, 26].flatMap((t) =>
    spawnEnemyBullets('blue_boss', box, t, 30, 0, { blueDodgeCount: t })
  );
  assert.ok(blueAll.some((b) => b.kind === 'knife'), 'Blue should summon rotated magic blades/knives');
  assert.ok(blueAll.some((b) => b.kind === 'bone'), 'Blue should summon bones');
  assert.ok(blueAll.some((b) => b.kind === 'gaster_blaster'), 'Blue should fire Gaster Blasters');
  assert.ok(blueAll.some((b) => b.rule === 'blue' || b.rule === 'orange'), 'Blue should use blue/orange mechanics');

  // Zack: ONLY specialist combining blue (stop) and orange (move) bone combos
  const zackAll = [0, 1, 2, 3, 4].flatMap((t) => spawnEnemyBullets('zack_boss', box, t, 24, 0));
  assert.ok(zackAll.some((b) => b.rule === 'blue'), 'Zack should spawn blue bones');
  assert.ok(zackAll.some((b) => b.rule === 'orange'), 'Zack should spawn orange bones');

  // Undyne: telegraphed spears, NO orange bone-style attacks
  const undyneAll = [0, 1, 2, 3, 4, 5].flatMap((t) => spawnEnemyBullets('undyne_boss', box, t, 28, 0));
  assert.ok(undyneAll.some((b) => b.kind === 'spear'), 'Undyne should fight with spears');
  assert.ok(!undyneAll.some((b) => b.rule === 'orange'), 'Undyne must not use Zack-style orange attacks');

  // Asgore: has emotional talk ACT and softens damage after emotional talks
  assert.ok(ENEMIES.asgore_boss.acts.some((a) => a.id === 'talk'), 'Asgore should have emotional talk ACT');
  const asgoreFull = spawnEnemyBullets('asgore_boss', box, 0, 32, 0, { asgoreTalkCount: 0 });
  const asgoreSoft = spawnEnemyBullets('asgore_boss', box, 0, 32, 0, { asgoreTalkCount: 3 });
  assert.ok(asgoreSoft[0].damage < asgoreFull[0].damage, 'Asgore damage should soften after emotional ACTs');

  // Asriel: distinct patterns across narrative phases 1..4
  const asrielP1 = spawnEnemyBullets('asriel_boss', box, 0, 20, 0, { asrielPhase: 1 });
  const asrielP2 = spawnEnemyBullets('asriel_boss', box, 0, 20, 0, { asrielPhase: 2 });
  const asrielP3 = spawnEnemyBullets('asriel_boss', box, 0, 20, 0, { asrielPhase: 3 });
  const asrielP4 = spawnEnemyBullets('asriel_boss', box, 0, 20, 0, { asrielPhase: 4 });
  assert.ok(asrielP1.some((b) => b.kind === 'star_blazing'));
  assert.ok(asrielP2.some((b) => b.kind === 'lightning') && asrielP2.some((b) => b.kind === 'sword_slash'));
  assert.ok(asrielP3.some((b) => b.kind === 'heal_pellet'));
  assert.ok(asrielP4.some((b) => b.kind === 'tear'));
});

test('route-aware dialogues diverge across Pacifist, Neutral, and Genocide in all 5 regions', () => {
  const pacifist: StoryFlags = {
    ...createInitialFlags(),
    killsCount: 0,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
    blueUndyneDateDone: true,
    alphysLabVisited: true,
    trueLabCompleted: true,
  };
  const neutral: StoryFlags = {
    ...createInitialFlags(),
    killsCount: 3,
    lv: 4,
    torielOutcome: 'spared',
    zackOutcome: 'killed',
    undyneOutcome: 'spared',
    mettatonOutcome: 'spared',
  };
  const genocide: StoryFlags = {
    ...createInitialFlags(),
    killsCount: 54,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    lv: 12,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    undyneOutcome: 'killed',
    rgOutcome: 'killed',
    muffetOutcome: 'killed',
    mettatonOutcome: 'killed',
  };

  const joinText = (eventId: string, f: StoryFlags) =>
    (getEventDialogue(eventId, f) ?? []).map((l) => l.text).join(' ');

  // 1. Ruins
  assert.notEqual(joinText('flowey_chapter_epilogue', pacifist), joinText('flowey_chapter_epilogue', genocide));
  assert.notEqual(joinText('flowey_chapter_epilogue', pacifist), joinText('flowey_chapter_epilogue', neutral));

  // 2. Snowdin
  assert.notEqual(joinText('zack_boss_confrontation', pacifist), joinText('zack_boss_confrontation', genocide));
  assert.notEqual(joinText('talk_town_bunny', pacifist), joinText('talk_town_bunny', genocide));

  // 3. Waterfall + strict Pacifist-only Blue/Undyne romance
  assert.notEqual(joinText('undyne_peak_confrontation', pacifist), joinText('undyne_peak_confrontation', genocide));
  const undynePostNeutral = getEventDialogue('talk_undyne_post_battle', { ...neutral, undyneMentionedBlue: 2 });
  assert.ok(undynePostNeutral && !undynePostNeutral.some((l) => l.portrait === 'undyne_blush'));

  // 4. Hotland / CORE
  assert.notEqual(joinText('alphys_lab_first_meeting', pacifist), joinText('alphys_lab_first_meeting', genocide));
  assert.notEqual(joinText('mettaton_final_confrontation', pacifist), joinText('mettaton_final_confrontation', genocide));

  // 5. New Home Judgement Hall (Neutral names killed & spared characters; Genocide triggers Blue boss)
  const neutralJudge = joinText('judgement_hall_confrontation', neutral);
  assert.ok(neutralJudge.includes('Zack'), 'Neutral judgement should reference killed Zack');
  assert.ok(neutralJudge.includes('Toriel') || neutralJudge.includes('Undyne'), 'Neutral judgement should also cite spared key characters');
  const genoJudge = getEventDialogue('judgement_hall_confrontation', genocide);
  assert.ok(
    genoJudge?.some(
      (l) =>
        l.onCompleteAction === 'start_blue_boss_battle' ||
        l.choices?.some((c) => c.reply?.some((r) => r.onCompleteAction === 'start_blue_boss_battle'))
    )
  );
});



