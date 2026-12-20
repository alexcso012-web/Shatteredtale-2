import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { buildAllRooms } from './maps/snowdinMaps';
import { getEventDialogue } from './data/dialogues';
import { getAlphysPhoneV35Call } from './data/hotlandV35Dialogues';
import {
  advanceOrderPuzzle,
  areCratesOnTargets,
  BLUE_COOKIE_FLAVORS,
  CORE_COOLING_ORDER,
  countCookieTopics,
  createArtCanvasState,
  createDateMettatonState,
  createDatePastaState,
  createDateTeaState,
  createMusicalShowState,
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
  paintArtCell,
  pressMusicalTile,
  shootDateTea,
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

test('Toriel friendship story in existing Grillby’s respects Toriel alive/dead state with no romance', () => {
  const pac = makePacifistFlags();
  assert.equal(getBlueTorielStoryVariant(pac), 'alive');
  const aliveLines = getEventDialogue('hl_blue_toriel_story', pac).map((l) => l.text).join(' ');
  assert.ok(aliveLines.includes('toc-toc'));
  assert.ok(aliveLines.includes('ainda estar viva'));

  const dead = makePacifistFlags();
  dead.torielOutcome = 'killed';
  assert.equal(getBlueTorielStoryVariant(dead), 'dead');
  const deadLines = getEventDialogue('hl_blue_toriel_story', dead).map((l) => l.text).join(' ');
  assert.ok(deadLines.includes('ninguém responde'));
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

  // Date minigames
  let tea = createDateTeaState();
  tea = stepDateTea(tea, 0.1);
  tea.cursorX = tea.targetX;
  tea = shootDateTea(tea);
  assert.equal(tea.hits, 1);

  let pasta = createDatePastaState();
  pasta = stepDatePasta(pasta, 0.1);
  pasta.heatX = 0.5;
  pasta = triggerDatePasta(pasta);
  assert.equal(pasta.score, 40);

  let mtt = createDateMettatonState();
  mtt = stepDateMettaton(mtt, 0.1);
  mtt.barX = 0.5;
  mtt = triggerDateMettaton(mtt);
  assert.equal(mtt.cableProgress, 30);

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
});
