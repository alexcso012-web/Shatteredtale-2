import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnEnemyBullets } from './data/enemies';
import { gateSpare, SPARE_STAGES, SpareGateState } from './spareProgress';
import type { EnemyId } from './types';

const box = { x: 100, y: 100, w: 160, h: 120 };
const all = (id: EnemyId) =>
  (['pacifist', 'neutral', 'genocide'] as const).flatMap((route) =>
    Array.from({ length: 20 }, (_, t) => spawnEnemyBullets(id, box, t, 20, 0, { route })).flat()
  );

test('Undyne nunca usa ossos nem regras azul/laranja', () => {
  for (const b of all('undyne_boss')) {
    assert.notEqual(b.shape, 'bone');
    assert.ok(b.rule !== 'blue' && b.rule !== 'orange');
  }
});

test('Zack mantém ossos azuis e laranjas', () => {
  const rules = new Set(all('zack_boss').map((b) => b.rule));
  assert.ok(rules.has('blue') && rules.has('orange'));
});

test('um ACT não libera MERCY; cumprir as etapas libera', () => {
  for (const [id, stages] of Object.entries(SPARE_STAGES)) {
    const b: SpareGateState = { enemyId: id as EnemyId, spareable: false, messageText: '' };
    for (let i = 0; i <= stages!.length; i++) {
      b.spareable = true; // o que o switch de ACT faz
      gateSpare(b, false);
      assert.equal(b.spareable, i === stages!.length, `${id} etapa ${i}`);
    }
  }
});

import { applyZack } from './zackPuzzles';

test('puzzles do Zack: erro reinicia, solução conclui e persiste', () => {
  const f = { killsCount: 0, zackOutcome: 'none' } as any;
  applyZack(f, 'zp_b');
  assert.equal(f.zackSeqStep, 0);
  ['zp_a', 'zp_b', 'zp_l', 'zp_1', 'zp_2', 'zp_3'].forEach((id) => applyZack(f, id));
  const saved = JSON.parse(JSON.stringify(f));
  assert.ok(saved.zackSeqSolved && saved.zackLampsSolved);
});

import { addVariation, withMemory } from './polish';
import { ENEMIES } from './data/enemies';

test('variações: finitas, sem novas regras, mais tiros na Genocida', () => {
  for (const id of Object.keys(ENEMIES) as EnemyId[]) {
    for (let turn = 0; turn < 8; turn++) {
      const base = spawnEnemyBullets(id, box, turn, 20, 0, { route: 'neutral' });
      const out = addVariation(base, id, turn, 'genocide');
      out.forEach((s) => assert.ok([s.x, s.y, s.vx, s.vy].every(Number.isFinite), id));
      out.slice(base.length).forEach((s) => assert.ok(!s.rule));
      assert.ok(out.length - base.length <= 2);
    }
  }
  assert.notEqual(withMemory('save_snowdin_town', 'pacifist', [])[0].text, withMemory('save_snowdin_town', 'genocide', [])[0].text);
});

import { arsenal } from './arsenal';
import { previewBlueBulletsForRound, scaleBlueBox } from './blueBattle';

test('arsenais: Zack alterna azul/laranja com folga; Undyne só lanças; Blue via BLB Fase 1; valores válidos', () => {
  for (let turn = 1; turn < 12; turn += 2) {
    const z = arsenal('zack_boss', turn, 'genocide')!;
    assert.deepEqual(new Set(z.map((b) => b.rule)), new Set(['blue', 'orange']));
    z.slice(1).forEach((b, i) => assert.ok(b.delay! - z[i].delay! >= 0.65));
    arsenal('undyne_boss', turn, 'genocide')!.forEach((b) => assert.ok(b.kind === 'spear' && !b.rule && b.shape !== 'bone'));
    const blueBullets = previewBlueBulletsForRound(turn, scaleBlueBox(245, 175));
    assert.ok(blueBullets.length > 0);
    blueBullets.forEach((b) => assert.ok(['bone', 'knife', 'gaster_blaster', 'shield_wall'].includes(b.kind)));
    for (const id of Object.keys(ENEMIES) as EnemyId[])
      arsenal(id, turn, 'genocide')?.forEach((b) => assert.ok([b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite) && b.maxAge > (b.delay ?? 0)));
  }
});

import { bossLine } from './bossLines';

test('falas de chefe avançam por fase e mudam na Genocida', () => {
  assert.deepEqual([0, 3, 6, 20].map((t) => bossLine('undyne_boss', t, 'neutral')!.phase), [0, 1, 2, 2]);
  assert.notEqual(bossLine('toriel_boss', 0, 'pacifist')!.text, bossLine('toriel_boss', 0, 'genocide')!.text);
  assert.equal(bossLine('froggit', 0, 'neutral'), null);
});

import { recordFate, routeDialogue, distrusts } from './routes';

test('rotas: registro, reações distintas, evacuação segura e desconfiança', () => {
  const f = { killsCount: 0, killedLog: '', sparedLog: '' } as any;
  const base = [{ text: 'oi', voice: 'blue' }] as any;
  recordFate(f, 'froggit', 'killed');
  const texts = (['pacifist', 'neutral', 'genocide'] as const).map((t) => routeDialogue('talk_blue_grillbys', f, t, base)[1].text);
  assert.equal(new Set(texts).size, 3);
  assert.ok(texts[1].includes('Froggit'));
  assert.equal(routeDialogue('talk_resort_guest', f, 'genocide', base).length, 1);
  const action = [{ text: 'x', onCompleteAction: 'a' }] as any;
  assert.equal(routeDialogue('talk_resort_guest', f, 'genocide', action), action);
  const b: SpareGateState = { enemyId: 'knight_knight', spareable: true, messageText: '' };
  gateSpare(b, false, true); b.spareable = true; gateSpare(b, false, true); b.spareable = true; gateSpare(b, false, true);
  assert.equal(b.spareable, false);
  assert.ok(distrusts({ killsCount: 3 } as any, 'neutral') && !distrusts(f, 'pacifist'));
});

import { routeScene, encounterLine } from './routeScenes';

test('cenas por rota: tocam uma vez, respeitam requisitos e mudam por rota', () => {
  const make = () => ({ zackBossDone: true, zackOutcome: 'spared', sparesCount: 5, killsCount: 0, seenScenes: '' }) as any;
  const all = (['pacifist', 'neutral', 'genocide'] as const).map((t) => routeScene('save_snowdin', make(), t, []).map((l) => l.text).join());
  assert.equal(new Set(all).size, 3);
  const f = make();
  routeScene('save_snowdin', f, 'pacifist', []);
  assert.equal(routeScene('save_snowdin', f, 'pacifist', []).length, 0);
  assert.equal(routeScene('save_snowdin', { ...make(), zackBossDone: false }, 'pacifist', []).length, 0);
  assert.ok(encounterLine('froggit', f, 'genocide') && !encounterLine('dummy', f, 'genocide'));
});

import { judgementHistory, creditsCard } from './judgement';

test('julgamento usa o histórico e muda por rota', () => {
  const f = { sparesCount: 4, killsCount: 0 } as any;
  const base = [{ text: 'fim', onCompleteAction: 'x' }] as any;
  const out = judgementHistory('judgement_hall_confrontation', f, 'pacifist', base);
  assert.equal(out.length, 3);
  assert.equal(out[2], base[0]);
  assert.notEqual(out[1].text, judgementHistory('judgement_hall_confrontation', f, 'genocide', base)[1].text);
  assert.ok(creditsCard(f, 'neutral').includes('Neutra'));
});

import { checkCollisionAt, parseSaveData } from './rules';
import { createInitialFlags } from './constants';
import { buildAllRooms } from './maps/snowdinMaps';
import { zackObjects, zackEvent } from './zackPuzzles';

test('puzzles do Zack: objetos em chão livre, interagíveis e sem travar', () => {
  const f = createInitialFlags();
  const rooms = buildAllRooms(f);
  for (const [room, n] of [['snowdin_ice_puzzle', 1], ['snowdin_dogs_trail', 2]] as const) {
    const ids = rooms[room]!.objects.map((o: any) => o.id);
    for (const o of zackObjects(f, n)) {
      assert.ok(ids.includes(o.id), `${o.id} existe na sala ${room}`);
      assert.equal(checkCollisionAt(rooms[room]!, f, o.x, o.y, 16, 16, [o.id]), false, `${o.id} fora da parede`);
      assert.ok(zackEvent(o.onInteractId as string, f), `${o.id} tem diálogo`);
    }
  }
  // errar e repetir 20 vezes nunca bloqueia a solução
  for (let i = 0; i < 20; i++) applyZack(f, 'zp_b');
  ['zp_a', 'zp_b', 'zp_l'].forEach((id) => applyZack(f, id));
  assert.ok(f.zackSeqSolved);
});

test('flags antigas sem os campos novos não quebram puzzles nem registro', () => {
  const old: any = JSON.parse(JSON.stringify(createInitialFlags()));
  for (const k of ['zackSeqStep', 'zackLamps', 'killedLog', 'sparedLog', 'seenScenes']) delete old[k];
  assert.equal(zackObjects(old, 1).length, 4);
  applyZack(old, 'zp_a');
  assert.equal(old.zackSeqStep, 1);
  recordFate(old, 'froggit', 'killed');
  assert.equal(old.killedLog, 'froggit');
  assert.equal(routeScene('save_snowdin', { ...old, zackBossDone: true, sparesCount: 0, killsCount: 0 }, 'pacifist', []).length > 0, true);
});

import { ruinsAct, vegetoidPellet, RuinsBattle } from './ruinsRules';

const fresh = (enemyId: EnemyId): RuinsBattle => ({ enemyId, spareable: false, messageText: '', subPhase: 'menu', napstaCheerCount: 0 });

test('Ruínas: condições individuais de MERCY', () => {
  const w = fresh('whimsun'); ruinsAct(w, 'terrorize'); assert.equal(w.onWinAction, undefined);
  ruinsAct(w, 'console'); assert.equal(w.onWinAction, 'fled');
  const v = fresh('vegetoid'); ruinsAct(v, 'devour'); assert.equal(v.onWinAction, undefined);
  vegetoidPellet(v); assert.equal(v.spareable, false);
  ruinsAct(v, 'dinner'); assert.equal(vegetoidPellet(v), 1); assert.ok(v.spareable);
  ruinsAct(v, 'devour'); assert.equal(v.onWinAction, 'fled');
  const n = fresh('napstablook');
  // o switch original soma 1 nos dois primeiros Cheer (quando o hook devolve false)
  for (let i = 0; i < 2; i++) if (!ruinsAct(n, 'cheer')) n.napstaCheerCount += 1;
  assert.equal(n.napstaCheerCount, 2); assert.ok(!n.napstaHat);
  assert.equal(ruinsAct(n, 'cheer'), true);
  assert.ok(n.napstaHat && !n.spareable);
  ruinsAct(n, 'cheer'); assert.ok(n.spareable);
  const d = fresh('dummy'); for (let i = 0; i < 7; i++) assert.equal(ruinsAct(d, 'talk'), false);
  ruinsAct(d, 'talk'); assert.equal(d.onWinAction, 'fled');
  const f = fresh('froggit'); assert.equal(ruinsAct(f, 'compliment'), false);
});

test('Napstablook deprimido e Toriel: regras de dados', () => {
  const n = fresh('napstablook');
  ruinsAct(n, 'threaten');
  assert.equal(n.napstaSad, 8);
  assert.ok(n.spareable === false && !n.napstaHat);
  assert.notEqual(bossLine('toriel_boss', 0, 'genocide')!.text, bossLine('toriel_boss', 0, 'neutral')!.text);
  assert.ok(bossLine('toriel_boss', 0, 'genocide')!.text.includes('lá fora'));
});

import { ruinsPatterns } from './ruinsPatterns';

test('Ruínas: padrões próprios, finitos, sem ossos/lanças, dois por monstro', () => {
  const ids: EnemyId[] = ['froggit', 'whimsun', 'moldsmal', 'loox', 'vegetoid', 'napstablook'];
  const seen = new Set<string>();
  for (const id of ids) {
    const sigs = new Set<string>();
    for (const t of [0, 1]) {
      const out = ruinsPatterns(id, t, { provoked: true, dinner: true })!;
      assert.ok(out.length > 0);
      out.forEach((b) => { assert.ok([b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)); assert.ok(!['bone', 'spear', 'sword_slash'].includes(b.kind)); assert.ok(!b.rule); });
      sigs.add(JSON.stringify(out.map((b) => [b.kind, Math.round(b.vx), Math.round(b.vy)])));
    }
    assert.equal(sigs.size, 2, id + ' alterna dois padrões');
    seen.add([...sigs].join());
  }
  assert.equal(seen.size, ids.length);
  assert.ok(ruinsPatterns('vegetoid', 0, { dinner: true })!.some((b) => b.kind === 'heal_pellet'));
  assert.ok(!ruinsPatterns('vegetoid', 0, {})!.some((b) => b.kind === 'heal_pellet'));
  assert.ok(ruinsPatterns('loox', 0, { provoked: true })!.length > ruinsPatterns('loox', 0, {})!.length);
});

import { snowdinAct, SnowBattle } from './snowdinRules';
import { snowdinPatterns } from './snowdinPatterns';

const sb = (enemyId: EnemyId): SnowBattle => ({ enemyId, spareable: false, messageText: '', subPhase: 'menu', turnNumber: 0 });

test('Snowdin: condições individuais de MERCY', () => {
  const s = sb('snowdrake'); snowdinAct(s, 'laugh', 'pacifist'); assert.ok(!s.spareable);
  snowdinAct(s, 'check', 'pacifist'); snowdinAct(s, 'laugh', 'pacifist'); assert.ok(s.spareable);
  assert.equal(snowdinAct(sb('snowdrake'), 'heckle', 'neutral', 0, 0.1), true);
  const i = sb('icecap'); snowdinAct(i, 'steal', 'pacifist'); assert.ok(!i.snow!.ice);
  snowdinAct(i, 'ignore', 'pacifist'); assert.ok(!i.spareable); snowdinAct(i, 'ignore', 'pacifist'); assert.ok(i.spareable);
  const c = sb('chilldrake'); snowdinAct(c, 'agree', 'pacifist'); assert.ok(!c.spareable);
  snowdinAct(c, 'check', 'pacifist'); snowdinAct(c, 'agree', 'pacifist'); assert.ok(c.spareable);
  const d = sb('doggo'); snowdinAct(d, 'pet', 'pacifist'); assert.ok(!d.spareable);
  snowdinAct(d, 'stay_still', 'pacifist'); assert.equal(snowdinAct(d, 'pet', 'pacifist'), false); assert.ok(d.spareable);
  const g = sb('dogamy_dogaressa'); snowdinAct(g, 'pet', 'pacifist'); snowdinAct(g, 're_sniff', 'pacifist'); assert.ok(!g.snow!.sniffed);
  snowdinAct(g, 'roll', 'pacifist'); snowdinAct(g, 're_sniff', 'pacifist'); snowdinAct(g, 'pet', 'pacifist'); assert.ok(!g.spareable);
  snowdinAct(g, 'pet', 'pacifist'); assert.ok(g.spareable);
  const r = sb('greater_dog'); for (const x of ['pet', 'play', 'beckon', 'pet', 'play', 'pet', 'pet']) snowdinAct(r, x, 'pacifist'); assert.ok(r.spareable);
  const q = sb('greater_dog'); for (let k = 0; k < 4; k++) snowdinAct(q, 'ignore', 'pacifist'); assert.ok(q.spareable);
  const z = sb('zack_boss'); z.turnNumber = 7; snowdinAct(z, 'talk', 'pacifist'); assert.ok(!z.spareable); snowdinAct(z, 'talk', 'pacifist'); assert.ok(z.spareable);
  const zg = sb('zack_boss'); zg.turnNumber = 20; for (let k = 0; k < 5; k++) snowdinAct(zg, 'talk', 'genocide'); assert.ok(!zg.spareable);
  const zn = sb('zack_boss'); zn.turnNumber = 7; snowdinAct(zn, 'talk', 'neutral', 2); snowdinAct(zn, 'talk', 'neutral', 2); assert.ok(!zn.spareable);
});

test('Snowdin: padrões próprios, sem ossos, doggo/lança azul com regra azul', () => {
  for (const id of ['snowdrake', 'chilldrake', 'icecap', 'doggo', 'dogamy_dogaressa', 'lesser_dog', 'greater_dog'] as EnemyId[])
    for (const t of [0, 1]) snowdinPatterns(id, t)!.forEach((b) => { assert.notEqual(b.kind, 'bone'); assert.ok([b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)); });
  assert.ok(snowdinPatterns('doggo', 0)!.every((b) => b.kind === 'blade' && b.rule === 'blue'));
  assert.notEqual(JSON.stringify(snowdinPatterns('snowdrake', 0)), JSON.stringify(snowdinPatterns('chilldrake', 0)));
});

import { trackSoul, patienceSpare } from './snowdinRules';

test('Doggo: ficar parado funciona de verdade (sem falso movimento no início do turno)', () => {
  const d: any = sb('doggo');
  trackSoul(d, 90, 120); trackSoul(d, 95, 130); // turno anterior: jogador se mexeu
  snowdinAct(d, 'stay_still', 'pacifist');
  d.lastSoulX = undefined; d.lastSoulY = undefined; // início do novo turno (engine)
  for (let f = 0; f < 200; f++) trackSoul(d, 160, 146); // alma parada
  assert.equal(d.snow.moved, false);
  assert.equal(snowdinAct(d, 'pet', 'pacifist'), false);
  assert.ok(d.spareable);
});

test('Doggo: se errar duas vezes, ele desiste; nenhuma luta comum passa de 14 turnos', () => {
  const d: any = sb('doggo');
  for (let k = 0; k < 2; k++) { snowdinAct(d, 'stay_still', 'pacifist'); trackSoul(d, 1, 1); trackSoul(d, 9, 9); snowdinAct(d, 'pet', 'pacifist'); }
  assert.ok(d.spareable);
  const f: any = sb('froggit'); f.turnNumber = 14; assert.equal(patienceSpare(f), true);
  const z: any = sb('zack_boss'); z.turnNumber = 40; assert.equal(patienceSpare(z), false);
});

import { zackBattle, toughen, hitsStillSoul } from './difficulty';

test('Zack: fases à la Papyrus, azul/laranja só a partir de suas fases, nunca grátis ficar parado', () => {
  const rules = (t: number, r: any) => new Set(zackBattle(t, r, 0).map((b) => b.rule ?? 'white'));
  assert.deepEqual([...rules(0, 'pacifist')], ['white']);
  assert.ok(rules(2, 'pacifist').has('blue') && !rules(2, 'pacifist').has('orange'));
  assert.ok(rules(4, 'pacifist').has('orange') && !rules(4, 'pacifist').has('blue'));
  assert.ok(rules(6, 'pacifist').has('blue') && rules(6, 'pacifist').has('orange'));
  for (const route of ['pacifist', 'neutral', 'genocide'] as const)
    for (let t = 0; t < 12; t++) {
      const z = zackBattle(t, route, 0);
      assert.ok(hitsStillSoul(z), `Zack ${route} turno ${t}: ficar parado precisa doer`);
      assert.ok(z.every((b) => b.kind === 'bone' && [b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)));
    }
  const gp = zackBattle(1, 'genocide', 0), pp = zackBattle(1, 'pacifist', 0);
  assert.ok(Math.hypot(gp[0].vx, gp[0].vy) > Math.hypot(pp[0].vx, pp[0].vy));
});

test('Ruínas e Snowdin: nenhum turno é gratuito para quem fica parado (exceto Doggo e cão dormindo)', () => {
  const ids: EnemyId[] = ['froggit', 'whimsun', 'moldsmal', 'loox', 'vegetoid', 'napstablook', 'snowdrake', 'icecap', 'chilldrake', 'dogamy_dogaressa', 'lesser_dog', 'greater_dog'];
  for (const id of ids)
    for (let t = 0; t < 12; t++) {
      const own = ruinsPatterns(id, t, { dinner: true }) ?? snowdinPatterns(id, t);
      const out = toughen(own!, id, t, { redSoul: true, route: 'neutral' });
      if (id === 'greater_dog' && t % 2) continue;
      assert.ok(hitsStillSoul(out), `${id} turno ${t}`);
    }
});

test('Toriel: ficar parado no centro também sofre dano (fora das fases em que ela poupa Frisk)', () => {
  for (let t = 0; t < 12; t++) {
    const base = spawnEnemyBullets('toriel_boss' as EnemyId, box, t, 20, 0, { route: 'neutral' });
    assert.ok(hitsStillSoul(toughen(base, 'toriel_boss' as EnemyId, t, { redSoul: true, route: 'neutral' })), `Toriel turno ${t}`);
  }
});

import { waterfallAct, undyingPatterns, WaterBattle } from './waterfallRules';

const wb = (enemyId: EnemyId): WaterBattle => ({ enemyId, spareable: false, messageText: '', subPhase: 'menu', turnNumber: 0 });

test('Waterfall: MERCY individual (fontes: Undertale Wiki, guias de poupar)', () => {
  const a = wb('aaron'); for (let i = 0; i < 2; i++) waterfallAct(a, 'flex', 'pacifist'); assert.ok(!a.spareable); waterfallAct(a, 'flex', 'pacifist'); assert.ok(a.spareable);
  const w = wb('woshua'); waterfallAct(w, 'touch', 'pacifist'); assert.ok(!w.spareable); waterfallAct(w, 'clean', 'pacifist'); assert.ok(w.snow!.cleaned);
  const m = wb('moldbygg'); waterfallAct(m, 'hug', 'pacifist'); assert.ok(!m.spareable); waterfallAct(m, 'unhug', 'pacifist'); assert.ok(m.spareable);
  const s = wb('shyren'); for (let i = 0; i < 4; i++) waterfallAct(s, 'hum', 'pacifist'); assert.ok(!s.spareable); waterfallAct(s, 'hum', 'pacifist'); assert.ok(s.spareable);
  const d = wb('mad_dummy'); d.turnNumber = 8; waterfallAct(d, 'talk', 'neutral'); assert.equal(d.onWinAction, 'fled');
  const u = wb('undyne_boss'); assert.equal(waterfallAct(u, 'mention_blue', 'genocide'), true); assert.ok(!u.spareable);
  assert.equal(waterfallAct(wb('undyne_boss'), 'mention_blue', 'pacifist'), false);
});

test('Undyne the Undying: lanças douradas, sem ossos, sem turno gratuito, mais forte que na fase 1', () => {
  for (let t = 0; t < 9; t++) {
    const u = undyingPatterns(t, 'genocide');
    assert.ok(u.every((b) => b.kind === 'spear' && !b.rule && b.shape !== 'bone' && [b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)));
    assert.ok(hitsStillSoul(u), `Undying turno ${t}`);
  }
  assert.ok(undyingPatterns(0, 'genocide').length >= 14);
});

import { waterfallPatterns, greenArrows } from './waterfallRules';

test('V2.3: ataques próprios de Waterfall sem ossos e sem turno gratuito; alma verde bloqueável', () => {
  const ids: EnemyId[] = ['aaron', 'woshua', 'moldbygg', 'shyren', 'mad_dummy'];
  const seen = new Set<string>();
  for (const id of ids) {
    const sigs = new Set<string>();
    for (const t of [0, 1]) {
      const raw = waterfallPatterns(id, t, { cleaned: true })!;
      raw.forEach((b) => { assert.notEqual(b.kind, 'bone'); assert.ok([b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)); });
      assert.ok(hitsStillSoul(toughen(raw, id, t, { redSoul: true, route: 'neutral' })), `${id} turno ${t}`);
      sigs.add(JSON.stringify(raw.map((b) => [b.kind, Math.round(b.vx), Math.round(b.vy)])));
    }
    assert.equal(sigs.size, 2); seen.add([...sigs].join());
  }
  assert.equal(seen.size, ids.length);
  assert.ok(!waterfallPatterns('woshua', 0, {})!.some((b) => b.kind === 'heal_pellet'));
  assert.ok(waterfallPatterns('woshua', 0, { cleaned: true })!.some((b) => b.kind === 'heal_pellet'));
  const g = greenArrows(3);
  assert.ok(g.every((b: any) => b.green && Math.hypot(b.vx, b.vy) > 0));
  assert.equal(new Set(g.map((b) => Math.sign(b.vx) + ',' + Math.sign(b.vy))).size, 4); // vêm dos quatro lados
});


test('NPCs e eventos de Waterfall existem e estão em chão livre', () => {
  const f = createInitialFlags();
  const rooms: any = buildAllRooms(f);
  const wanted = ['kid_caverns_npc', 'undyne_ambush_npc', 'onionsan_hub_npc', 'temmie_hub_npc', 'hub_resident_npc', 'blue_wish_npc', 'blue_postgame_gaster_npc', 'mad_dummy_obj', 'flowey_shore_npc', 'undyne_bridge_watch', 'undyne_peak_boss_npc', 'undyne_peak_post_npc'];
  const missing: string[] = [];
  for (const id of wanted) {
    const hit = Object.entries<any>(rooms).find(([, r]) => r?.objects?.some((o: any) => o.id === id));
    if (!hit) { missing.push(id); continue; }
    const [, room] = hit; const o = room.objects.find((x: any) => x.id === id);
    assert.equal(checkCollisionAt({ ...room, objects: [] }, f, o.x, o.y, Math.min(o.w, 16), Math.min(o.h, 16)), false, `${id} em parede`);
  }
  assert.deepEqual(missing, [], 'ids ausentes: ' + missing.join(','));
});

import { getStoryRouteTone, quotaRemaining, QUOTA } from './rules';

test('Neutra x Genocida: decidido pelas cotas (20/16/18) e por não ter poupado ninguém', () => {
  const f = (o: any) => ({ ...createInitialFlags(), ...o });
  assert.equal(getStoryRouteTone(f({ killsCount: 0 })), 'pacifist');
  assert.equal(getStoryRouteTone(f({ killsCount: 3, killsRuins: 3 })), 'neutral'); // antes virava Genocida com 3 mortes
  assert.equal(getStoryRouteTone(f({ killsCount: 19, killsRuins: 19 })), 'neutral');
  assert.equal(getStoryRouteTone(f({ killsCount: 20, killsRuins: 20 })), 'genocide');
  assert.equal(getStoryRouteTone(f({ killsCount: 20, killsRuins: 20, sparesCount: 1 })), 'neutral');
  const afterRuins = { ruinsCompleted: true, killsCount: 20, killsRuins: 20, torielOutcome: 'killed' };
  assert.equal(getStoryRouteTone(f(afterRuins)), 'genocide');
  assert.equal(getStoryRouteTone(f({ ...afterRuins, torielOutcome: 'spared' })), 'neutral');
  const afterSnow = { ...afterRuins, snowdinCompleted: true, killsSnowdin: 16, killsCount: 36, zackOutcome: 'killed' };
  assert.equal(getStoryRouteTone(f(afterSnow)), 'genocide');
  assert.equal(getStoryRouteTone(f({ ...afterSnow, killsSnowdin: 15 })), 'neutral');
  assert.equal(getStoryRouteTone(f({ ...afterSnow, zackOutcome: 'spared' })), 'neutral');
  const afterWf = { ...afterSnow, waterfallCompleted: true, killsWaterfall: 18, killsCount: 54, undyneOutcome: 'killed' };
  assert.equal(getStoryRouteTone(f(afterWf)), 'genocide');
  assert.equal(getStoryRouteTone(f({ ...afterWf, killsWaterfall: 17 })), 'neutral');
});

test('Pontos de salvamento: "restantes" só na Genocida e por região', () => {
  const g = { ...createInitialFlags(), killsCount: 5, killsRuins: 5 };
  assert.equal(quotaRemaining(g, 'ruins'), QUOTA.ruins - 5);
  assert.equal(quotaRemaining({ ...g, sparesCount: 1 }, 'ruins'), null);
  assert.equal(quotaRemaining(g, 'snowdin'), null); // Ruínas ainda incompleta
  const sn = { ...createInitialFlags(), killsCount: 26, killsRuins: 20, killsSnowdin: 6 };
  assert.equal(quotaRemaining(sn, 'snowdin'), 10);
  const lines = withMemory('save_ruins_1', 'genocide', [], g);
  assert.ok(lines.some((l) => l.text === '* 15 restantes.'));
  assert.ok(!withMemory('save_ruins_1', 'neutral', [], g).some((l) => l.text.includes('restantes')));
  assert.ok(withMemory('save_ruins_1', 'genocide', [], { ...g, killsRuins: 20 }).some((l) => l.text === '* Determinação.'));
});

import { hotlandAct, hotlandPatterns, muffetTelegram, HotBattle } from './hotlandRules';

const hb = (enemyId: EnemyId): HotBattle => ({ enemyId, spareable: false, messageText: '', subPhase: 'menu', turnNumber: 0 });

test('Hotland: MERCY individual (fontes pesquisadas)', () => {
  const v = hb('vulkin'); hotlandAct(v, 'encourage', 'pacifist'); assert.ok(!v.spareable); hotlandAct(v, 'hug', 'pacifist'); assert.ok(v.spareable);
  const t = hb('tsunderplane'); hotlandAct(t, 'flirt', 'pacifist'); assert.ok(!t.spareable); hotlandAct(t, 'approach', 'pacifist'); hotlandAct(t, 'flirt', 'pacifist'); assert.ok(t.spareable);
  const p = hb('pyrope'); hotlandAct(p, 'heat_up', 'pacifist'); hotlandAct(p, 'cool_down', 'pacifist'); hotlandAct(p, 'heat_up', 'pacifist'); assert.ok(!p.spareable); hotlandAct(p, 'heat_up', 'pacifist'); assert.ok(p.spareable);
  const g = hb('royal_guards'); hotlandAct(g, 'whisper', 'pacifist'); hotlandAct(g, 'mention_zack', 'pacifist'); assert.ok(!g.spareable); hotlandAct(g, 'clean_armor', 'pacifist'); hotlandAct(g, 'whisper', 'pacifist'); assert.ok(g.spareable);
  const m = hb('muffet_boss'), w = { gold: 100 };
  for (let i = 0; i < 5; i++) hotlandAct(m, 'pay', 'pacifist', w); assert.ok(w.gold >= 0 && !m.spareable);
  assert.equal(muffetTelegram({ ...m, turnNumber: 16 }, 'neutral'), false);
  assert.equal(muffetTelegram({ ...m, turnNumber: 17 }, 'genocide'), false);
  const m2 = { ...m, turnNumber: 17 }; assert.equal(muffetTelegram(m2, 'pacifist'), true); assert.equal(m2.onWinAction, 'fled');
});

test('Hotland: ataques próprios sem ossos e sem turno gratuito para quem fica parado', () => {
  for (const id of ['vulkin', 'tsunderplane', 'pyrope', 'royal_guards'] as EnemyId[])
    for (let t = 0; t < 8; t++) {
      const raw = hotlandPatterns(id, t)!;
      raw.forEach((b) => { assert.ok(!['bone'].includes(b.kind) && !b.rule); assert.ok([b.x, b.y, b.vx, b.vy, b.maxAge].every(Number.isFinite)); });
      assert.ok(hitsStillSoul(toughen(raw, id, t, { redSoul: true, route: 'neutral' })), `${id} turno ${t}`);
    }
  assert.notEqual(JSON.stringify(hotlandPatterns('pyrope', 0)), JSON.stringify(hotlandPatterns('pyrope', 1)));
});

import { exAct, exResolve, EX_GOAL, ExState } from './exRules';

test('Mettaton EX: audiência responde às ações (Pose, Boast, Heel Turn) e não encerra a Genocida', () => {
  const mk = (): ExState => ({ exRatings: 2000, spareable: false, messageText: '', turnNumber: 0 });
  const a = mk(); exAct(a, 'pose', 1, 'pacifist'); const full = a.exRatings;
  const b = mk(); exAct(b, 'pose', 0.2, 'pacifist'); assert.ok(b.exRatings > full, 'Pose rende mais com HP baixo');
  const c = mk(); exAct(c, 'boast', 1, 'pacifist'); exAct(c, 'check', 1, 'pacifist'); assert.ok(c.exRatings > 2300);
  const d = mk(); exAct(d, 'boast', 1, 'pacifist'); d.exHit = true; exAct(d, 'check', 1, 'pacifist'); assert.ok(d.exRatings < 2000);
  const e = mk(); exAct(e, 'heel_turn', 1, 'pacifist'); e.exHit = true; exAct(e, 'check', 1, 'pacifist'); assert.ok(e.exRatings > 2500);
  const f = mk(); f.exRatings = 9500; exAct(f, 'boast', 1, 'pacifist'); exAct(f, 'check', 1, 'pacifist'); assert.ok(f.exRatings >= EX_GOAL && f.spareable);
  const g = mk(); g.exRatings = 11000; exAct(g, 'pose', 0.1, 'genocide'); assert.ok(!g.spareable);
  const h = mk(); for (let i = 0; i < 40; i++) exResolve(h); assert.equal(h.exRatings, 1000); // queda lenta tem piso
});

test('Cota de Hotland: 40 compartilhada; restantes aparecem só na Genocida em curso', () => {
  const f = { ...createInitialFlags(), killsCount: 55, killsRuins: 20, killsSnowdin: 16, killsWaterfall: 18, killsHotland: 15 };
  assert.equal(quotaRemaining(f, 'hotland'), 25);
  assert.equal(quotaRemaining({ ...f, killsWaterfall: 17 }, 'hotland'), null);
  assert.equal(getStoryRouteTone({ ...f, hotlandCompleted: true, killsHotland: 40, mettatonOutcome: 'killed', waterfallCompleted: true, undyneOutcome: 'killed', snowdinCompleted: true, ruinsCompleted: true, torielOutcome: 'killed', zackOutcome: 'killed' } as any), 'genocide');
  assert.equal(getStoryRouteTone({ ...f, hotlandCompleted: true, killsHotland: 39, mettatonOutcome: 'killed', waterfallCompleted: true, undyneOutcome: 'killed', snowdinCompleted: true, ruinsCompleted: true, torielOutcome: 'killed', zackOutcome: 'killed' } as any), 'neutral');
});

test('NPCs e eventos de Hotland (Alphys, culinária, notícias, resort) existem e estão em chão livre', () => {
  const f = createInitialFlags();
  const rooms: any = buildAllRooms(f);
  const wanted = ['flowey_hotland_npc', 'alphys_lab_npc', 'alphys_lab_post_npc', 'mettaton_lab_npc', 'hot_cat_vendor', 'mettaton_cooking_npc', 'rg_bridge_npc', 'rg_bridge_post_npc', 'mettaton_news_npc', 'muffet_boss_npc', 'muffet_post_npc', 'resort_cashier_npc', 'alphys_resort_npc', 'resort_guest_npc', 'blue_terrace_npc', 'undyne_terrace_npc', 'mettaton_ex_boss_npc'];
  const missing: string[] = [];
  for (const id of wanted) {
    const hit = Object.entries<any>(rooms).find(([, r]) => r?.objects?.some((o: any) => o.id === id));
    if (!hit) { missing.push(id); continue; }
    const room = hit[1]; const o = room.objects.find((x: any) => x.id === id);
    assert.equal(checkCollisionAt({ ...room, objects: [] }, f, o.x, o.y, Math.min(o.w, 16), Math.min(o.h, 16)), false, `${id} em parede`);
  }
  assert.deepEqual(missing, [], 'ausentes: ' + missing.join(','));
});
