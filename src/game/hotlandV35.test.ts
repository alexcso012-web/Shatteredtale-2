import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, ITEMS } from './constants';
import { buildAllRooms } from './maps/snowdinMaps';
import { getEventDialogue } from './data/dialogues';
import { getAlphysPhoneV35Call } from './data/hotlandV35Dialogues';
import { checkCollisionAt, parseSaveData, serializeSaveData } from './rules';
import {
  advanceOrderPuzzle,
  areCratesOnTargets,
  BLUE_COOKIE_FLAVORS,
  BLUE_WALK_SHORTCUT_POS,
  CORE_COOLING_ORDER,
  countCookieTopics,
  createArtCanvasState,
  createBlueHotlandWalkState,
  createDateMettatonState,
  createDatePastaState,
  createDateTeaState,
  createMusicalShowState,
  DATE_PASTA_INGREDIENTS,
  evaluateArtCanvas,
  FOUNDRY_VALVE_ORDER,
  getBlueTorielStoryVariant,
  getDateMgTier,
  getDefaultSecurityCrates,
  getDefaultTransportCrates,
  getMusicalTier,
  getThermalPhase,
  HOTLAND_V35_ROOMS,
  isAlphysHelpfulInHotland,
  isEnergyGridSolved,
  isHotlandBlueCookieEligible,
  isHotlandBlueWalkEligible,
  isSecurityLaserActive,
  normalizeLegacyBlueCookies,
  paintArtCell,
  pressMusicalTile,
  shootDateTea,
  stepBlueHotlandWalk,
  stepDateMettaton,
  stepDatePasta,
  stepDateTea,
  stepMusicalShow,
  toggleEnergyNode,
  TRANSPORT_ELEV_ORDER,
  triggerDateMettaton,
  triggerDatePasta,
} from './hotlandV35';
import type { RoomId } from './types';

function makePacifistFlags() {
  const f = createInitialFlags();
  f.killsCount = 0;
  f.sparesCount = 10;
  f.torielOutcome = 'spared';
  f.zackOutcome = 'spared';
  f.undyneOutcome = 'spared';
  f.waterfallCompleted = true;
  f.blueFirstMet = true;
  return f;
}

function makeNeutralFlags() {
  const f = makePacifistFlags();
  f.killsCount = 1;
  f.lastEnemyOutcome = 'killed';
  return f;
}

function makeGenocideFlags() {
  const f = createInitialFlags();
  f.killsCount = 54;
  f.sparesCount = 0;
  f.killsRuins = 20;
  f.killsSnowdin = 16;
  f.killsWaterfall = 18;
  f.ruinsCompleted = true;
  f.snowdinCompleted = true;
  f.waterfallCompleted = true;
  f.torielOutcome = 'killed';
  f.zackOutcome = 'killed';
  f.undyneOutcome = 'killed';
  return f;
}

test('All 15 new Hotland V3.5 & CORE rooms exist and are reachable from hotland_entry via BFS', () => {
  const rooms = buildAllRooms(makePacifistFlags());
  for (const id of HOTLAND_V35_ROOMS) {
    assert.ok(rooms[id], `Room ${id} must exist`);
  }
  const visited = new Set<RoomId>(['hotland_entry']);
  const queue: RoomId[] = ['hotland_entry'];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const room = rooms[cur];
    if (!room) continue;
    for (const d of room.doors) {
      if (!visited.has(d.targetRoom) && d.targetRoom !== 'gaster_limbo') {
        visited.add(d.targetRoom);
        queue.push(d.targetRoom);
      }
    }
  }
  for (const id of HOTLAND_V35_ROOMS) {
    assert.ok(visited.has(id), `Room ${id} must be reachable from hotland_entry`);
  }
});

test('Art Club contains NO So Sorry references and has 3 original artists (Mina, Téo, Luma)', () => {
  const f = makePacifistFlags();
  const rooms = buildAllRooms(f);
  const club = rooms.hotland_art_club!;
  const ids = club.objects.map((o) => o.id);
  assert.ok(ids.includes('art_mina'));
  assert.ok(ids.includes('art_teo'));
  assert.ok(ids.includes('art_luma'));
  const serialized = JSON.stringify(club).toLowerCase();
  assert.ok(!serialized.includes('so_sorry') && !serialized.includes('so sorry'));
});

test('Strict route separation for Blue Cookie Stand, Blue Walk, and Alphys phone help', () => {
  const pac = makePacifistFlags();
  const neu = makeNeutralFlags();
  const gen = makeGenocideFlags();

  assert.equal(isHotlandBlueCookieEligible(pac), true);
  assert.equal(isHotlandBlueCookieEligible(neu), false);
  assert.equal(isHotlandBlueCookieEligible(gen), false);

  assert.equal(isHotlandBlueWalkEligible(pac), true);
  assert.equal(isHotlandBlueWalkEligible(neu), false);
  assert.equal(isHotlandBlueWalkEligible(gen), false);

  // Confirm Cookie Stand & Walk Blue NPCs only spawn on Pacifist
  assert.ok(buildAllRooms(pac).hotland_market_district.objects.some((o) => o.id === 'blue_cookie_stand'));
  assert.ok(!buildAllRooms(neu).hotland_market_district.objects.some((o) => o.id === 'blue_cookie_stand'));
  assert.ok(!buildAllRooms(gen).hotland_market_district.objects.some((o) => o.id === 'blue_cookie_stand'));
  assert.ok(buildAllRooms(pac).hotland_blue_walk.objects.some((o) => o.id === 'blue_walk_npc'));
  assert.ok(!buildAllRooms(gen).hotland_blue_walk.objects.some((o) => o.id === 'blue_walk_npc'));

  // STRICT Genocide rule: Alphys NEVER helps or guides puzzles on Genocide!
  assert.equal(isAlphysHelpfulInHotland(pac), true);
  assert.equal(isAlphysHelpfulInHotland(gen), false);
  const genCall = getAlphysPhoneV35Call('hotland_foundry_valves', gen)!;
  assert.ok(genCall.some((l) => l.text.includes('não vou te ajudar')));
  const pacCall = getAlphysPhoneV35Call('hotland_foundry_valves', pac)!;
  assert.ok(pacCall.some((l) => l.text.includes('Gama')));
});

test('Toriel friendship story in existing Grillby’s respects Toriel alive/dead state with clear hypothetical threat', () => {
  const pac = makePacifistFlags();
  assert.equal(getBlueTorielStoryVariant(pac), 'alive');
  const aliveLines = getEventDialogue('hl_blue_toriel_story', pac).map((l) => l.text).join(' ');
  assert.ok(aliveLines.includes('toc-toc'));
  assert.ok(aliveLines.includes('apelidos'));
  assert.ok(aliveLines.includes('Velha Moça'));
  assert.ok(aliveLines.includes('nem teria conseguido entrar em Snowdin'));
  assert.ok(aliveLines.includes('morrido no primeiro segundo'));
  assert.ok(aliveLines.includes('mais ou menos'));

  const dead = makePacifistFlags();
  dead.torielOutcome = 'killed';
  assert.equal(getBlueTorielStoryVariant(dead), 'dead');
  const deadLines = getEventDialogue('hl_blue_toriel_story', dead).map((l) => l.text).join(' ');
  assert.ok(deadLines.includes('ninguém responde'));
  assert.ok(!deadLines.includes('morrido no primeiro segundo'));
});

test('Foundry, Transport Elevators, CORE Cooling order puzzles and Energy Grid are solvable', () => {
  // Foundry valves
  let step = 0;
  for (const v of FOUNDRY_VALVE_ORDER) {
    const res = advanceOrderPuzzle(step, v, FOUNDRY_VALVE_ORDER);
    step = res.nextStep;
    if (step === FOUNDRY_VALVE_ORDER.length) assert.equal(res.solved, true);
  }
  assert.equal(advanceOrderPuzzle(1, 3, FOUNDRY_VALVE_ORDER).reset, true);

  // Elevators
  step = 0;
  for (const v of TRANSPORT_ELEV_ORDER) {
    const res = advanceOrderPuzzle(step, v, TRANSPORT_ELEV_ORDER);
    step = res.nextStep;
  }
  assert.equal(step, 3);

  // CORE cooling
  step = 0;
  for (const v of CORE_COOLING_ORDER) {
    step = advanceOrderPuzzle(step, v, CORE_COOLING_ORDER).nextStep;
  }
  assert.equal(step, 3);

  // Coupled Energy Grid: verify solvable via toggleEnergyNode (0 ^ mask0 ^ mask3 = 0b1111)
  let mask = 0;
  mask = toggleEnergyNode(mask, 0);
  mask = toggleEnergyNode(mask, 3);
  assert.equal(isEnergyGridSolved(mask), true);
  assert.equal(toggleEnergyNode(0, 1), 0b0111);
});

test('Pushable crates, thermal platforms, security lasers, and cookie topic counting work', () => {
  const tc = getDefaultTransportCrates();
  assert.equal(areCratesOnTargets(tc), false);
  const solvedTc = tc.map((c) => ({ ...c, x: c.targetX, y: c.targetY }));
  assert.equal(areCratesOnTargets(solvedTc), true);
  assert.equal(getDefaultSecurityCrates().length, 1);

  assert.equal(getThermalPhase(0.5), 'safe');
  assert.equal(getThermalPhase(3.0), 'warn');
  assert.equal(getThermalPhase(4.2), 'hot');
  assert.equal(typeof isSecurityLaserActive(2.5, 0), 'boolean');

  assert.equal(BLUE_COOKIE_FLAVORS.length, 3);
  assert.equal(countCookieTopics(0b1111111), 7);
  assert.equal(countCookieTopics(0b0000101), 2);
});

test('Mettaton Musical Show, Art Club canvas, and Date Terrace 3 minigames progress cleanly', () => {
  // Musical show
  let ms = createMusicalShowState();
  for (let i = 0; i < 40 && ms.phase !== 'input'; i++) ms = stepMusicalShow(ms, 0.2);
  assert.equal(ms.phase, 'input');
  for (const expected of ms.sequence) {
    const r = pressMusicalTile(ms, expected);
    assert.equal(r.correct, true);
    ms = r.state;
  }
  assert.equal(ms.phase, 'round_clear');
  assert.equal(getMusicalTier(1600, 0), 'high');
  assert.equal(getMusicalTier(1000, 2), 'mid');
  assert.equal(getMusicalTier(400, 4), 'low');

  // Art canvas
  let cv = createArtCanvasState();
  for (let i = 0; i < 5; i++) cv = paintArtCell(cv, i, 0, 2);
  for (let i = 0; i < 5; i++) cv = paintArtCell(cv, i, 1, 4);
  assert.equal(evaluateArtCanvas(cv), 'harmony');

  // Date minigames (3 distinct mechanics)
  let tea = createDateTeaState();
  tea = stepDateTea(tea, 0.1);
  tea.cursorX = tea.targetX;
  tea.cursorY = tea.targetY;
  tea = shootDateTea(tea);
  assert.equal(tea.hits, 1);
  assert.equal(tea.streak, 1);

  let pasta = createDatePastaState();
  assert.equal(DATE_PASTA_INGREDIENTS.length, 3);
  pasta.ingredientIdx = 0; // Molho Caseiro (+35)
  pasta = triggerDatePasta(pasta);
  assert.equal(pasta.step, 1);
  pasta = stepDatePasta(pasta, 0.1);
  pasta.heatX = 0.5;
  pasta = triggerDatePasta(pasta); // Perfect heat (+40)
  assert.equal(pasta.step, 2);
  assert.equal(pasta.score, 75);
  for (let i = 0; i < 6 && !pasta.done; i++) pasta = triggerDatePasta(pasta); // Stir to 100 (+40)
  assert.equal(pasta.done, true);
  assert.equal(pasta.score, 115);

  let mtt = createDateMettatonState();
  mtt = stepDateMettaton(mtt, 0.1);
  // Dodge safely outside spotlight
  mtt.friskX = mtt.spotX > 0.5 ? 0.15 : 0.85;
  mtt = triggerDateMettaton(mtt);
  assert.equal(mtt.cableProgress, 22);
  assert.equal(mtt.score, 26);

  assert.equal(getDateMgTier(100), 'great');
  assert.equal(getDateMgTier(70), 'fun');
  assert.equal(getDateMgTier(30), 'chaos');
});

test('Cookie Stand choices use triggerAction and Date arrival hooks minigame cleanly', () => {
  const pac = makePacifistFlags();
  for (const evId of ['hl_blue_cookie_talk', 'hl_cookie_buy_menu', 'hl_cookie_topics_menu', 'hl_cookie_topics_menu_2', 'hl_blue_walk_talk']) {
    const lines = getEventDialogue(evId, pac);
    assert.ok(lines.length > 0, `${evId} must return dialogue`);
    for (const l of lines) {
      for (const c of l.choices ?? []) {
        assert.equal(typeof c.triggerAction, 'string', `${evId} choice "${c.label}" must define triggerAction`);
      }
    }
  }
  const arrival = getEventDialogue('hl_date_arrival_seq', pac);
  assert.equal(arrival[arrival.length - 1].onCompleteAction, 'hl_date_launch_selected_mg');

  // After minigame, blue_undyne_date_scene skips duplicate decor intro
  const postMgFlags = { ...pac, hlDateMgDone: true, hlDateMgTier: 'great' as const, datePrepDecor: 'neon' };
  const postMgLines = getEventDialogue('blue_undyne_date_scene', postMgFlags).map((l) => l.text).join(' ');
  assert.ok(!postMgLines.includes('samambaia'));
  assert.ok(postMgLines.includes('revanche justa'));
});

test('V3.6: 3 distinct Blue cookie items exist and legacy blue_cookie migrates safely', () => {
  const ids = BLUE_COOKIE_FLAVORS.map((f) => f.itemId);
  assert.equal(new Set(ids).size, 3);
  for (const flavor of BLUE_COOKIE_FLAVORS) {
    const def = ITEMS[flavor.itemId];
    assert.ok(def, `Missing ITEMS entry for ${flavor.itemId}`);
    assert.equal(def.price, 15);
    assert.ok(def.name.length > 0 && def.description.length > 0);
  }
  // Legacy save compatibility
  assert.ok(ITEMS.blue_cookie, 'Legacy blue_cookie must remain valid in ITEMS');
  const migrated = normalizeLegacyBlueCookies(['spider_donut', 'blue_cookie', 'starfait', 'blue_cookie']);
  assert.equal(migrated.migrated, 2);
  assert.deepEqual(migrated.inventory, ['spider_donut', 'blue_cookie_choc', 'starfait', 'blue_cookie_choc']);
});

test('V3.6: Blue physical walk in hotland_blue_walk waits for Frisk, avoids obstacles, and triggers shortcut only at exit', () => {
  const f = makePacifistFlags();
  const rooms = buildAllRooms(f);
  const walkRoom = rooms.hotland_blue_walk!;
  // Verify shortcut position itself is walkable
  assert.equal(
    checkCollisionAt(walkRoom, f, BLUE_WALK_SHORTCUT_POS.x + 2, BLUE_WALK_SHORTCUT_POS.y + 6, 12, 9),
    false,
    'BLUE_WALK_SHORTCUT_POS must be walkable'
  );
  // Start walk and confirm Blue waits if Frisk stays far behind
  let st = createBlueHotlandWalkState(200, 96);
  for (let i = 0; i < 60; i++) st = stepBlueHotlandWalk(st, 200, 140, 0.1);
  assert.equal(st.waitingForPlayer, true);
  assert.equal(st.arrived, false);
  // Now Frisk follows closely and both reach the shortcut exit
  for (let i = 0; i < 120 && !st.arrived; i++) {
    st = stepBlueHotlandWalk(st, st.blueX - 10, st.blueY + 4, 0.1);
  }
  assert.equal(st.arrived, true);
});

test('V3.6: Audited lava fixes, Date Terrace objects, CORE cooling tea guard, and save roundtrip', () => {
  const f = makePacifistFlags();
  const rooms = buildAllRooms(f);

  // Guard helper in hotland_guards_bridge is now on solid floor, NOT lava
  const bridge = rooms.hotland_guards_bridge!;
  const helper = bridge.objects.find((o) => o.id === 'rg_helper_recruit')!;
  const htx = Math.floor((helper.x + helper.w / 2) / 16);
  const hty = Math.floor((helper.y + helper.h / 2) / 16);
  assert.notEqual(bridge.tiles[hty]?.[htx], 30, 'rg_helper_recruit must not stand on lava');

  // CORE crossroads crack is on solid floor, NOT lava
  const cc = rooms.core_crossroads!;
  const crack = cc.objects.find((o) => o.id === 'core_crossroads_crack')!;
  const ctx = Math.floor((crack.x + crack.w / 2) / 16);
  const cty = Math.floor((crack.y + crack.h / 2) / 16);
  assert.notEqual(cc.tiles[cty]?.[ctx], 30, 'core_crossroads_crack must not sit on lava');

  // Date Terrace has 3 new inspectable objects with valid dialogues
  const terrace = rooms.hotland_date_terrace!;
  for (const oid of ['terrace_notebook_obj', 'terrace_zack_note_obj', 'terrace_railing_view']) {
    const obj = terrace.objects.find((o) => o.id === oid);
    assert.ok(obj, `Missing Date Terrace object ${oid}`);
    const dl = getEventDialogue(obj.onInteractId!, f);
    assert.ok(dl.length > 0 && !dl[0].text.includes('Nada'), `Missing dialogue for ${oid}`);
  }

  // CORE cooling tea loot is hidden once taken
  const cooledRooms = buildAllRooms({ ...f, coreCoolingSolved: true, coreCoolingTeaTaken: true });
  const loot = cooledRooms.core_cooling_duct!.objects.find((o) => o.id === 'cooling_loot')!;
  assert.equal(loot.hiddenIfFlag, 'coreCoolingTeaTaken');

  // Save/load roundtrip keeps V3.6 flags and distinct cookie items intact
  const saveRaw = serializeSaveData({
    version: 1,
    roomId: 'hotland_market_district',
    x: 220,
    y: 120,
    facing: 'up',
    stats: { name: 'Frisk', lv: 1, hp: 20, maxHp: 20, baseAtk: 10, baseDef: 10, xp: 0, gold: 45, weaponId: 'stick', armorId: 'bandage' },
    inventory: ['blue_cookie_choc', 'blue_cookie_cinnamon', 'blue_cookie_star'],
    flags: { ...f, hlCookieBoughtCount: 3, hlBlueWalkDone: true, coreCoolingTeaTaken: true },
    playTimeSeconds: 1200,
    savedAtIso: '2026-12-20T00:00:00.000Z',
  });
  const parsed = parseSaveData(saveRaw)!;
  assert.deepEqual(parsed.inventory, ['blue_cookie_choc', 'blue_cookie_cinnamon', 'blue_cookie_star']);
  assert.equal(parsed.flags.coreCoolingTeaTaken, true);
  assert.equal(parsed.flags.hlBlueWalkDone, true);
});
