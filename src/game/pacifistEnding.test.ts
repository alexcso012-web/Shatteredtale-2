import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { getEventDialogue } from './data/dialogues';
import { buildNewHomeRooms } from './maps/newHomeMaps';
import {
  getAsrielChildFarewellLines,
  getCreditsCards,
  getInterventionBeats,
  getLostSoulIdForAct,
  getNewHomeStoryEncounter,
  getReunionAwakeningBeats,
  getSunsetDialogueLines,
  isTruePacifistEnding,
  LOST_SOUL_GROUPS,
  LOST_SOUL_ORDER,
  NEW_HOME_STORY_ENCOUNTERS,
  spawnAsgorePacifistBullets,
  spawnAsrielExpandedBullets,
  spawnLostSoulBullets,
} from './pacifistEnding';
import { classifyAct5Route, QUOTA } from './rules';
import { StoryFlags } from './types';

function makeTruePacifistFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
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
  };
}

function makeNeutralFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: 0,
    sparesCount: 15,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
    blueUndyneDateDone: true,
    alphysLabVisited: true,
    trueLabCompleted: false,
    hotlandCompleted: true,
    ...overrides,
  };
}

function makeGenocideFlags(overrides: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: QUOTA.ruins + QUOTA.snowdin + QUOTA.waterfall + QUOTA.hotland,
    sparesCount: 0,
    killsRuins: QUOTA.ruins,
    killsSnowdin: QUOTA.snowdin,
    killsWaterfall: QUOTA.waterfall,
    killsHotland: QUOTA.hotland,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    undyneOutcome: 'killed',
    mettatonOutcome: 'killed',
    rgDone: false,
    muffetDone: false,
    hotlandCompleted: false,
    ...overrides,
  };
}

const TEST_BOX = { x: 96, y: 120, w: 128, h: 74 };

test('isTruePacifistEnding is strictly gated to true_pacifist route', () => {
  const tp = makeTruePacifistFlags();
  const neutral = makeNeutralFlags();
  const geno = makeGenocideFlags();

  assert.equal(classifyAct5Route(tp), 'true_pacifist');
  assert.equal(isTruePacifistEnding(tp), true);

  assert.equal(classifyAct5Route(neutral), 'neutral');
  assert.equal(isTruePacifistEnding(neutral), false);

  assert.equal(classifyAct5Route(geno), 'genocide');
  assert.equal(isTruePacifistEnding(geno), false);

  // Any kill or missing true lab disqualifies
  assert.equal(isTruePacifistEnding(makeTruePacifistFlags({ killsCount: 1 })), false);
  assert.equal(isTruePacifistEnding(makeTruePacifistFlags({ blueUndyneDateDone: false })), false);
});

test('new_home_the_end room exists, has no golden flowers, has save point, and gates transitions by route', () => {
  const tpRooms = buildNewHomeRooms(makeTruePacifistFlags());
  const neutralRooms = buildNewHomeRooms(makeNeutralFlags());
  const genoRooms = buildNewHomeRooms(makeGenocideFlags());

  const theEnd = tpRooms.new_home_the_end;
  assert.ok(theEnd, 'new_home_the_end room must exist');
  assert.equal(theEnd.name, 'The End');

  // Verify NO golden flower tiles (tile id 3) anywhere in The End
  for (const row of theEnd.tiles) {
    assert.equal(row.includes(3), false, 'The End must not contain golden flowers (tile 3)');
  }

  // Verify SAVE point exists
  const saveObj = theEnd.objects.find((o) => o.id === 'save_the_end_obj');
  assert.ok(saveObj, 'The End must contain save_the_end_obj');

  // V3.8: Verify transitions route Judgement Hall -> Throne Room -> The End -> Barrier in True Pacifist
  const tpJudgement = tpRooms.judgement_hall;
  const tpThrone = tpRooms.throne_room;
  const tpBarrier = tpRooms.barrier_room;
  assert.ok(tpJudgement && tpThrone && tpBarrier);
  assert.ok(tpJudgement.doors.some((d) => d.targetRoom === 'throne_room'));
  assert.ok(!tpJudgement.doors.some((d) => d.targetRoom === 'new_home_the_end'));
  assert.ok(tpThrone.doors.some((d) => d.targetRoom === 'new_home_the_end'));
  assert.ok(tpBarrier.doors.some((d) => d.targetRoom === 'new_home_the_end'));

  // Verify The End connects back to throne_room and forward to barrier_room
  assert.ok(theEnd.doors.some((d) => d.targetRoom === 'throne_room'));
  assert.ok(theEnd.doors.some((d) => d.targetRoom === 'barrier_room'));

  // Verify Neutral and Genocide bypass new_home_the_end completely
  const neutralThrone = neutralRooms.throne_room;
  const neutralBarrier = neutralRooms.barrier_room;
  assert.ok(neutralThrone && neutralBarrier);
  assert.ok(neutralThrone.doors.some((d) => d.targetRoom === 'barrier_room'));
  assert.ok(!neutralThrone.doors.some((d) => d.targetRoom === 'new_home_the_end'));
  assert.ok(neutralBarrier.doors.some((d) => d.targetRoom === 'throne_room'));

  const genoThrone = genoRooms.throne_room;
  const genoBarrier = genoRooms.barrier_room;
  assert.ok(genoThrone && genoBarrier);
  assert.ok(genoThrone.doors.some((d) => d.targetRoom === 'barrier_room'));
  assert.ok(!genoThrone.doors.some((d) => d.targetRoom === 'new_home_the_end'));
  assert.ok(genoBarrier.doors.some((d) => d.targetRoom === 'throne_room'));
});

test('NEW_HOME_STORY_ENCOUNTERS has 6 non-combat encounters with valid sprites and True Pacifist-only triggers', () => {
  assert.equal(NEW_HOME_STORY_ENCOUNTERS.length, 6);
  const validSprites = new Set([
    'froggit',
    'whimsun',
    'moldsmal',
    'loox',
    'vegetoid',
    'snowdrake',
    'icecap',
    'vulkin',
  ]);
  let combinedText = '';
  for (const enc of NEW_HOME_STORY_ENCOUNTERS) {
    assert.ok(validSprites.has(enc.enemySprite), `Invalid sprite ${enc.enemySprite}`);
    if (enc.secondarySprite) {
      assert.ok(validSprites.has(enc.secondarySprite), `Invalid secondary sprite ${enc.secondarySprite}`);
    }
    assert.ok(enc.beats.length >= 4, `${enc.id} should have at least 4 narrative beats`);
    assert.equal(getNewHomeStoryEncounter(enc.id)?.id, enc.id);
    combinedText += enc.beats.map((b) => b.text).join(' ');
  }
  assert.match(combinedText, /Asriel/i);
  assert.match(combinedText, /Asgore/i);
  assert.match(combinedText, /Toriel/i);
  assert.match(combinedText, /flores douradas/i);

  // Triggers exist ONLY in True Pacifist before post-game
  const tpRooms = buildNewHomeRooms(makeTruePacifistFlags({ postGameUnlocked: false }));
  const neutralRooms = buildNewHomeRooms(makeNeutralFlags({ postGameUnlocked: false }));
  const genoRooms = buildNewHomeRooms(makeGenocideFlags({ postGameUnlocked: false }));
  const tpPostRooms = buildNewHomeRooms(makeTruePacifistFlags({ postGameUnlocked: true }));

  const collectStoryTriggers = (rooms: ReturnType<typeof buildNewHomeRooms>) =>
    Object.values(rooms).flatMap((r) =>
      r ? r.triggers.filter((t) => t.eventId.startsWith('nh_story_')) : []
    );

  assert.equal(collectStoryTriggers(tpRooms).length, 6);
  assert.equal(collectStoryTriggers(neutralRooms).length, 0);
  assert.equal(collectStoryTriggers(genoRooms).length, 0);
  assert.equal(collectStoryTriggers(tpPostRooms).length, 0);
});

test('spawnAsgorePacifistBullets covers phases 1-3, cyan/orange rules, and Muralha de Chamas', () => {
  // Phase 1 cyan sweep
  const p1Cyan = spawnAsgorePacifistBullets(TEST_BOX, 1, 0, 1.0, 160, 155);
  assert.equal(p1Cyan.phase, 1);
  assert.equal(p1Cyan.telegraphKind, 'cyan_sweep');
  assert.ok(p1Cyan.bullets.some((b) => b.rule === 'blue'));

  // Phase 2 blue + orange alternation
  const p2Alt = spawnAsgorePacifistBullets(TEST_BOX, 3, 0, 0.7, 160, 155);
  assert.equal(p2Alt.phase, 2);
  assert.ok(p2Alt.bullets.some((b) => b.rule === 'blue'));
  assert.ok(p2Alt.bullets.some((b) => b.rule === 'orange'));

  // Phase 3 Muralha de Chamas (even turnNumber >= 6)
  const wall = spawnAsgorePacifistBullets(TEST_BOX, 6, 0, 0.35, 160, 155);
  assert.equal(wall.phase, 3);
  assert.equal(wall.isFlameWall, true);
  assert.equal(wall.telegraphKind, 'flame_wall');
  // 3 waves, 5 non-safe lanes out of 7, 2 cols = 30 bullets (double safe lane left open!)
  assert.equal(wall.bullets.length, 30);
});

test('spawnAsrielExpandedBullets covers phases 1-4 including safe fire_miss and hyper_beam', () => {
  for (let turn = 0; turn < 5; turn++) {
    const p1 = spawnAsrielExpandedBullets(1, TEST_BOX, turn, 0);
    assert.ok(p1.bullets.length > 0);
    assert.ok(p1.label.length > 0);
  }
  for (let turn = 0; turn < 3; turn++) {
    const p2 = spawnAsrielExpandedBullets(2, TEST_BOX, turn, 0);
    assert.ok(p2.bullets.length > 0);
  }
  const p3 = spawnAsrielExpandedBullets(3, TEST_BOX, 0, 0);
  assert.ok(p3.bullets.some((b) => b.kind === 'heal_pellet'));

  // Phase 4 sequence: comets_big -> comets_weak -> fire_miss (0 dmg) -> hyper_beam (empty bullets, cinematic)
  const s0 = spawnAsrielExpandedBullets(4, TEST_BOX, 0, 0);
  const s1 = spawnAsrielExpandedBullets(4, TEST_BOX, 0, 1);
  const s2 = spawnAsrielExpandedBullets(4, TEST_BOX, 0, 2);
  const s3 = spawnAsrielExpandedBullets(4, TEST_BOX, 0, 3);

  assert.equal(s0.finalSubMode, 'comets_big');
  assert.ok(s0.bullets.length > s1.bullets.length);
  assert.equal(s1.finalSubMode, 'comets_weak');
  assert.equal(s2.finalSubMode, 'fire_miss');
  assert.ok(s2.bullets.every((b) => b.damage === 0));
  assert.equal(s3.finalSubMode, 'hyper_beam');
  assert.equal(s3.bullets.length, 0);
});

test('LOST_SOUL_GROUPS defines all 4 playable groups with distinct ACTs and attack patterns', () => {
  assert.deepEqual(LOST_SOUL_ORDER, ['toriel_asgore', 'undyne', 'alphys', 'blue_zack']);
  assert.equal(getLostSoulIdForAct('save_toriel_asgore'), 'toriel_asgore');
  assert.equal(getLostSoulIdForAct('save_undyne'), 'undyne');
  assert.equal(getLostSoulIdForAct('save_alphys'), 'alphys');
  assert.equal(getLostSoulIdForAct('save_blue_zack'), 'blue_zack');
  assert.equal(getLostSoulIdForAct('unknown'), null);

  for (const id of LOST_SOUL_ORDER) {
    const group = LOST_SOUL_GROUPS[id];
    assert.ok(group.acts.length >= 2, `${id} needs >= 2 ACT steps`);
    assert.ok(group.rescuedLines.length >= 1);
    const bullets = spawnLostSoulBullets(id, TEST_BOX, 0);
    assert.ok(bullets.length > 0, `${id} must spawn bullets`);
  }

  assert.ok(spawnLostSoulBullets('toriel_asgore', TEST_BOX, 0).every((b) => b.kind === 'fire'));
  const undyneBullets = spawnLostSoulBullets('undyne', TEST_BOX, 0);
  assert.ok(undyneBullets.every((b) => b.kind === 'spear' && (b as { green?: boolean }).green === true));
  assert.ok(spawnLostSoulBullets('alphys', TEST_BOX, 0).some((b) => b.kind === 'orb'));
  const bzBullets = spawnLostSoulBullets('blue_zack', TEST_BOX, 0);
  assert.ok(bzBullets.some((b) => b.rule === 'blue'));
  assert.ok(bzBullets.some((b) => b.rule === 'orange'));
});

test('Asriel child farewell, Blue-Toriel maternal first meeting in intervention, kneeling reunion, and sunset V3.8', () => {
  const farewell = getAsrielChildFarewellLines();
  assert.ok(farewell.length >= 7);
  const farewellText = farewell.map((l) => l.text).join(' ');
  assert.match(farewellText, /Chara/i);
  assert.match(farewellText, /Barreira/i);

  // V3.8: First personal meeting between Blue & Toriel happens during toriel_intervention with physical embrace
  const intervention = getInterventionBeats(makeTruePacifistFlags({ blueUndyneDateDone: true }));
  assert.ok(intervention.length >= 14);
  assert.ok(intervention.some((b) => b.blueTorielStage === 'embrace' && b.recordsFirstMeeting));
  assert.ok(intervention.some((b) => b.blueTorielStage === 'hand_on_shoulder'));
  assert.ok(intervention.some((b) => b.blueTorielStage === 'release_embrace'));
  const interventionAsgore = intervention.find((b) => b.speaker === 'Asgore' && b.text.includes('Tori'));
  assert.ok(interventionAsgore);
  assert.match(interventionAsgore.text, /alegre|feliz/i);

  // Reunion Awakening acknowledges Blue & Toriel ALREADY met (no repeat intro) and uses kneeling poses
  const reunionDated = getReunionAwakeningBeats(makeTruePacifistFlags({ blueUndyneDateDone: true, blueTorielMet: true }));
  const reunionPlatonic = getReunionAwakeningBeats(makeTruePacifistFlags({ blueUndyneDateDone: false, blueTorielMet: true }));
  assert.ok(reunionDated.some((b) => b.poseScene === 'kneeling_circle'));
  assert.ok(reunionDated.some((b) => b.poseScene === 'helping_rise'));
  assert.ok(reunionDated.some((b) => b.focus === 'blue_toriel'));
  assert.match(reunionDated.map((b) => b.text).join(' '), /maternal/i);

  // Coexistence with blueUndyneDateDone
  const datedText = reunionDated.filter((b) => b.focus === 'blue_undyne').map((b) => b.text).join(' ');
  const platonicText = reunionPlatonic.filter((b) => b.focus === 'blue_undyne').map((b) => b.text).join(' ');
  assert.notEqual(datedText, platonicText);

  const sunsetDated = getSunsetDialogueLines(makeTruePacifistFlags({ blueUndyneDateDone: true, blueTorielMet: true }));
  const sunsetPlatonic = getSunsetDialogueLines(makeTruePacifistFlags({ blueUndyneDateDone: false, blueTorielMet: true }));
  assert.equal(sunsetDated.length, 13);
  assert.match(sunsetDated.map((l) => l.text).join(' '), /terraço em Hotland/i);
  assert.match(sunsetDated.map((l) => l.text).join(' '), /há sempre uma cama pronta para você — e uma torta no forno\./i);
  assert.notEqual(
    sunsetDated.map((l) => l.text).join(' '),
    sunsetPlatonic.map((l) => l.text).join(' ')
  );
  assert.match(sunsetDated.map((l) => l.text).join(' '), /Blue, querido/i);
});

test('getCreditsCards returns 14 scenes varying by blueUndyneDateDone and torielStayChoice', () => {
  const c1 = getCreditsCards(makeTruePacifistFlags({ blueUndyneDateDone: true, torielStayChoice: 'stay' }));
  const c2 = getCreditsCards(makeTruePacifistFlags({ blueUndyneDateDone: false, torielStayChoice: 'leave' }));
  assert.equal(c1.length, 14);
  assert.equal(c2.length, 14);
  assert.notEqual(c1[1].body, c2[1].body);
  assert.notEqual(c1[2].body, c2[2].body);
  assert.notEqual(c1[13].body, c2[13].body);
});

test('Post-game New Home NPC cast and dialogues are wired when postGameUnlocked is true', () => {
  const flags = makeTruePacifistFlags({ postGameUnlocked: true, blueTorielMet: true });
  const rooms = buildNewHomeRooms(flags);

  assert.ok(rooms.new_home_entry && rooms.new_home_house && rooms.throne_room);
  const entrySprites = new Set(rooms.new_home_entry.objects.map((o) => o.sprite));
  for (const s of ['gerson_npc', 'kid_monster_npc', 'nicecream_npc', 'temmie_npc'] as const) {
    assert.ok(entrySprites.has(s), `Missing ${s} in new_home_entry`);
  }

  const houseSprites = new Set(rooms.new_home_house.objects.map((o) => o.sprite));
  for (const s of ['grillby_npc', 'muffet_npc', 'napstablook', 'mad_dummy_npc', 'burgerpants_npc'] as const) {
    assert.ok(houseSprites.has(s), `Missing ${s} in new_home_house`);
  }

  const throneSprites = new Set(rooms.throne_room.objects.map((o) => o.sprite));
  for (const s of ['mettaton_ex_npc', 'bratty_npc', 'catty_npc', 'doggo_npc', 'dogs_couple_npc', 'greater_dog_npc'] as const) {
    assert.ok(throneSprites.has(s), `Missing ${s} in throne_room`);
  }

  const dialogueIds = [
    'the_end_arrival',
    'save_the_end',
    'talk_postgame_toriel',
    'talk_postgame_blue',
    'talk_postgame_undyne',
    'talk_postgame_gerson',
    'talk_postgame_monster_kid',
    'talk_postgame_rg_duo',
    'talk_postgame_nicecream',
    'talk_postgame_temmie',
    'talk_postgame_grillby',
    'talk_postgame_muffet',
    'talk_postgame_napstablook',
    'talk_postgame_mad_dummy',
    'talk_postgame_burgerpants',
    'talk_postgame_mettaton',
    'talk_postgame_bratty_catty',
    'talk_postgame_dogs',
  ];
  for (const id of dialogueIds) {
    const d = getEventDialogue(id, flags);
    assert.ok(d && d.length > 0, `Dialogue ${id} should be defined and non-empty`);
  }
});

test('surface_overlook hosts 6 distinct interactive human NPCs only in True Pacifist after barrierBroken', () => {
  const tpPost = buildNewHomeRooms(makeTruePacifistFlags({ barrierBroken: true, postGameUnlocked: true }));
  const tpPre = buildNewHomeRooms(makeTruePacifistFlags({ barrierBroken: false, postGameUnlocked: false }));
  const neutral = buildNewHomeRooms(makeNeutralFlags({ barrierBroken: true, postGameUnlocked: true }));

  assert.ok(tpPost.surface_overlook && tpPre.surface_overlook && neutral.surface_overlook);
  const spritesPost = new Set(tpPost.surface_overlook.objects.map((o) => o.sprite));
  for (const h of ['human_npc_0', 'human_npc_1', 'human_npc_2', 'human_npc_3', 'human_npc_4', 'human_npc_5'] as const) {
    assert.ok(spritesPost.has(h), `Missing ${h} on surface_overlook`);
  }
  const humanTalkIds = tpPost.surface_overlook.objects
    .filter((o) => o.sprite.startsWith('human_npc_'))
    .map((o) => o.onInteractId);
  for (const tid of humanTalkIds) {
    const lines = getEventDialogue(tid, makeTruePacifistFlags({ barrierBroken: true, postGameUnlocked: true }));
    assert.ok(lines.length > 0, `Missing dialogue for ${tid}`);
  }

  assert.equal(tpPre.surface_overlook.objects.filter((o) => o.sprite.startsWith('human_npc_')).length, 0);
  assert.equal(neutral.surface_overlook.objects.filter((o) => o.sprite.startsWith('human_npc_')).length, 0);
});
