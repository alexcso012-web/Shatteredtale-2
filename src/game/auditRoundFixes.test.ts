import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENEMIES, spawnEnemyBullets } from './data/enemies';
import { arsenal, SIGNATURE_BOSS_AND_ELITE_IDS } from './arsenal';
import { toughen } from './difficulty';
import { createInitialFlags, createInitialStats } from './constants';
import { classifyAct5Route, getStoryRouteTone } from './rules';
import { ShatteredtaleEngine } from './engine';
import type { BattleBullet, EnemyId } from './types';

function makeFullGenocideFlags() {
  return {
    ...createInitialFlags(),
    killsCount: 94,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    ruinsCompleted: true,
    snowdinCompleted: true,
    waterfallCompleted: true,
    hotlandCompleted: true,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'killed' as const,
    rgOutcome: 'killed' as const,
    muffetOutcome: 'killed' as const,
    mettatonOutcome: 'killed' as const,
  };
}

test('Mettaton NEO exists, spawns 0 bullets, takes 999999 damage and awards 50000 XP', () => {
  const neo = ENEMIES.mettaton_neo;
  assert.ok(neo, 'mettaton_neo deve existir em ENEMIES');
  assert.equal(neo.maxHp, 30000);
  assert.equal(neo.xpReward, 50000);
  assert.equal(neo.goldReward, 0);
  assert.equal(neo.boss, true);
  assert.equal(neo.fleeable, false);

  const spawned = spawnEnemyBullets('mettaton_neo', { x: 102, y: 104, w: 116, h: 84 }, 0, 92, 0, { route: 'genocide' });
  assert.equal(spawned.length, 0, 'Mettaton NEO não deve disparar projéteis');
  assert.equal(arsenal('mettaton_neo', 0, 'genocide'), null);

  const engine = new ShatteredtaleEngine(() => {});
  const e = engine as any;
  e.flags = { ...makeFullGenocideFlags(), mettatonOutcome: 'none' };
  e.stats = { ...createInitialStats(), lv: 15, hp: 76, maxHp: 76, atk: 38, def: 14, xp: 10000 };
  e.roomId = 'core_final_stage';
  e.executeAction('start_mettaton_neo_battle');
  assert.equal(e.battle?.enemyId, 'mettaton_neo');

  // Turno de esquiva de NEO permanece vazio
  e.startDodgePhase();
  assert.equal(e.battle.bullets.length, 0);

  // Ataque causa 999999 de dano (one-shot)
  e.battle.subPhase = 'fight_target';
  e.battle.targetCursor = 0.5;
  e.justPressed.add('confirm');
  e.updateBattle(0.016);
  assert.equal(e.battle.lastDamage, 999999);
  assert.equal(e.battle.enemyHp, 0);

  // Vitória concede 50000 XP e marca mettatonOutcome='killed' sem inflar cota de Hotland
  const killsBefore = e.flags.killsHotland;
  e.resolveBattleVictory('killed');
  assert.equal(e.flags.mettatonOutcome, 'killed');
  assert.equal(e.flags.killsHotland, killsBefore);
  assert.ok(e.stats.xp >= 60000);
});

test('Asgore Genocida executa corte seco sem asgore_mercy; Pacifista preserva asgore_mercy', () => {
  // Genocida
  const gEngine = new ShatteredtaleEngine(() => {});
  const g = gEngine as any;
  g.flags = makeFullGenocideFlags();
  g.executeAction('start_asgore_battle');
  assert.equal(g.flags.asgoreDefeated, true);
  assert.equal(g.battle, null, 'Na Genocida não deve abrir batalha longa contra Asgore');
  assert.notEqual(g.surpriseOverlayKind, 'asgore_mercy');
  assert.equal(g.activeDialogueEventId, 'post_asgore_genocide_flowey');

  // Pacifista
  const pEngine = new ShatteredtaleEngine(() => {});
  const p = pEngine as any;
  p.flags = {
    ...createInitialFlags(),
    trueLabCompleted: true,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
  };
  p.executeAction('start_asgore_battle');
  assert.equal(p.battle?.enemyId, 'asgore_boss');
  assert.equal(p.surpriseOverlayKind, 'asgore_mercy', 'Na Pacifista Asgore deve continuar quebrando MERCY');
});

test('Padrões recuperados: 9 chefes/elites assinados não usam arsenal genérico e inimigos regionais alternam', () => {
  assert.equal(SIGNATURE_BOSS_AND_ELITE_IDS.size, 9);
  const expected: EnemyId[] = [
    'toriel_boss', 'undyne_boss', 'mettaton_boss', 'asgore_boss', 'asriel_boss',
    'amalgamate_endogeny', 'final_froggit', 'knight_knight', 'madjick',
  ];
  for (const id of expected) {
    assert.ok(SIGNATURE_BOSS_AND_ELITE_IDS.has(id), `${id} deve estar em SIGNATURE_BOSS_AND_ELITE_IDS`);
    const b0 = spawnEnemyBullets(id, { x: 102, y: 104, w: 116, h: 84 }, 0, 20, 0, { route: 'neutral' });
    const b1 = spawnEnemyBullets(id, { x: 102, y: 104, w: 116, h: 84 }, 1, 20, 0, { route: 'neutral' });
    assert.ok(b0.length > 0 && b1.length > 0, `${id} precisa ter padrões próprios em ambos os turnos`);
  }

  // Verifica que o motor entrega enemies.ts em turnos pares e mantém heal_pellet para vegetoid/woshua
  const engine = new ShatteredtaleEngine(() => {});
  const e = engine as any;
  e.startBattle('froggit');
  e.battle.turnNumber = 0;
  e.startDodgePhase();
  assert.ok(e.battle.bullets.length > 0, 'Froggit turno par usa enemies.ts');

  e.startBattle('vegetoid');
  e.battle.vegDinner = true;
  e.battle.turnNumber = 0;
  e.startDodgePhase();
  assert.ok(e.battle.bullets.some((s: BattleBullet) => s.kind === 'heal_pellet'), 'Vegetoid com dinner mantém heal_pellet no turno par');
  e.battle.turnNumber = 1;
  e.startDodgePhase();
  assert.ok(e.battle.bullets.some((s: BattleBullet) => s.kind === 'heal_pellet'), 'Vegetoid com dinner mantém heal_pellet no turno ímpar');
});

test('Quota de Genocida exige RG e Muffet mortos em classifyAct5Route e getStoryRouteTone', () => {
  const full = makeFullGenocideFlags();
  assert.equal(classifyAct5Route(full), 'genocide');
  assert.equal(getStoryRouteTone(full), 'genocide');
  assert.equal(getStoryRouteTone({ ...full, rgDone: true, rgOutcome: 'none' }), 'neutral');
  assert.equal(getStoryRouteTone({ ...full, muffetDone: true, muffetOutcome: 'none' }), 'neutral');
  assert.equal(classifyAct5Route({ ...full, rgOutcome: 'spared' }), 'neutral');
  assert.equal(classifyAct5Route({ ...full, muffetOutcome: 'spared' }), 'neutral');
});

test('Proteção absoluta do Blue Genocida: arsenal, toughen e faixa blue_boss isolados', () => {
  assert.equal(arsenal('blue_boss', 0, 'genocide'), null);
  assert.equal(arsenal('blue_boss', 1, 'genocide'), null);

  const sample: BattleBullet[] = [
    { x: 160, y: 120, vx: 30, vy: 0, radius: 5, damage: 1, kind: 'bone', age: 0, maxAge: 2, color: '#fff' },
  ];
  const out = toughen(sample, 'blue_boss', 5, { redSoul: false, harmless: false, route: 'genocide' });
  assert.equal(out, sample, 'toughen deve retornar a referência exata intacta para blue_boss');
  assert.equal(out.length, 1);

  const audioSrc = fs.readFileSync('src/game/audio.ts', 'utf8');
  assert.ok(audioSrc.includes("if (track === 'blue_boss')"), 'audio.ts deve isolar explicitamente a faixa blue_boss');
  assert.ok(
    audioSrc.includes('[293.66, 293.66, 587.33, 440.0, 0, 415.3, 392.0, 349.23, 293.66, 349.23, 392.0, 523.25, 493.88, 440.0, 392.0, 349.23]'),
    'A sequência original de notas de blue_boss deve permanecer idêntica'
  );
});
