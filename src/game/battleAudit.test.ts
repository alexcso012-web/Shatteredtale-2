import assert from 'node:assert/strict';
import test from 'node:test';
import { ShatteredtaleEngine } from './engine';
import { ENEMIES, spawnEnemyBullets } from './data/enemies';
import { arsenal } from './arsenal';
import { addVariation } from './polish';
import { ruinsPatterns } from './ruinsPatterns';
import { snowdinPatterns } from './snowdinPatterns';
import { waterfallPatterns, undyingPatterns } from './waterfallRules';
import { hotlandPatterns } from './hotlandRules';
import { toughen, zackBattle, simulatePassiveTarget, type PassiveCheckTarget } from './difficulty';
import { createInitialFlags } from './constants';
import {
  BLUE_KARMA_MAX_POOL,
  BLUE_KARMA_TICK_INTERVAL,
  BLUE_SOUL_FOCUS_SPEED,
  BLUE_SOUL_SPEED,
  BLUE_TOTAL_ROUNDS,
  BlueProjectileManager,
  computeBlueKarmaHit,
  createBlueRoundPattern,
  getBlueRoundSpeech,
  scaleBlueBox,
  stepBlueSoulWithManager,
  type BlueSoulState,
} from './blueBattle';
import type { BattleBullet, EnemyId } from './types';

function makeGenocideEngine(zackKilled = true): ShatteredtaleEngine {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: {
      name: string;
      lv: number;
      hp: number;
      maxHp: number;
      atk: number;
      def: number;
      xp: number;
      nextXp: number;
      gold: number;
      weaponId: string;
      armorId: string;
    };
    inventory: string[];
    roomId: string;
  };
  anyEng.flags = {
    ...createInitialFlags(),
    killsCount: 74,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    torielOutcome: 'killed',
    zackOutcome: zackKilled ? 'killed' : 'spared',
    undyneOutcome: 'killed',
    muffetOutcome: 'killed',
    mettatonOutcome: 'killed',
    act5Started: true,
  };
  anyEng.stats = {
    name: 'Frisk',
    lv: 19,
    hp: 92,
    maxHp: 92,
    atk: 45,
    def: 15,
    xp: 99999,
    nextXp: 999999,
    gold: 500,
    weaponId: 'real_knife',
    armorId: 'the_locket',
  };
  anyEng.inventory = ['sea_tea', 'butterscotch_pie', 'legendary_hero'];
  anyEng.roomId = 'newhome_hall';
  return engine;
}

function stepSeconds(engine: ShatteredtaleEngine, seconds: number, dt = 1 / 60): void {
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) {
    engine.step(dt);
  }
}

test('ShatteredtaleEngine blue_boss: full 27-round Genocide progression, Karma, ACTs, sea_tea, touch hold & post-battle dialogue', () => {
  const engine = makeGenocideEngine(true);
  const anyEng = engine as unknown as {
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: Record<string, unknown> | null;
    mode: string;
    stats: { hp: number; maxHp: number; weaponId: string; armorId: string };
    flags: Record<string, unknown>;
    dialogueQueue: Array<{ text: string }>;
  };

  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  assert.equal(anyEng.mode, 'battle');
  assert.ok(anyEng.battle);
  assert.equal(anyEng.battle.subPhase, 'enemy_speech');
  assert.equal(anyEng.battle.blueRound, 0);
  assert.ok(String(anyEng.battle.enemySpeech).length > 10, 'Round 0 speech must exist');

  // Confirm speech -> enters Round 0 dodge phase immediately
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'dodge');
  assert.ok(anyEng.battle.bluePattern, 'Round 0 BLB pattern must be active');

  // Finish Round 0 (duration 9.2s) -> plays postIntroAttack (2 lines) -> Round 1 menu
  stepSeconds(engine, 9.4);
  assert.equal(anyEng.battle.subPhase, 'enemy_speech');
  assert.equal(anyEng.battle.enemySpeech, 'Caraca... Acho que o treino com a Undyne valeu a pena.');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.enemySpeech, 'Certo. Respira fundo, Blue... Vamos fazer isso direito.');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'menu');
  assert.equal(anyEng.battle.blueRound, 1);

  // ACT -> Observar (subIdx 2) shows Turno 1/26 and does NOT advance round
  anyEng.battle.mainIdx = 1; // ACT
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'act_list');
  anyEng.battle.subIdx = 2; // Observar
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'message');
  assert.ok(String(anyEng.battle.messageText).includes('Turno 1/26'), `Expected Turno 1/26, got ${anyEng.battle.messageText}`);

  // Confirm message -> runs Round 1 attack without advancing blueRound afterward
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (anyEng.battle.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(anyEng.battle.subPhase, 'dodge');
  // Test touch confirm hold (higher Blue soul jump) & cancel hold (focus precision speed)
  const soulDuringR1 = anyEng.battle.blueSoul as BlueSoulState;
  engine.setTouchButtonHeld('cancel', true);
  engine.onKeyDown('ArrowRight');
  const startX = soulDuringR1.x;
  stepSeconds(engine, 0.2);
  const movedDistFocus = soulDuringR1.x - startX;
  engine.onKeyUp('ArrowRight');
  engine.setTouchButtonHeld('cancel', false);
  assert.ok(
    movedDistFocus > 5 && movedDistFocus < BLUE_SOUL_SPEED * 0.22,
    `Touch cancel hold should activate focus speed (~52px/s): moved ${movedDistFocus.toFixed(2)}`
  );

  const stepPatternToMenu = () => {
    const dur = ((anyEng.battle?.bluePattern as { duration?: number })?.duration ?? 9.5) + 0.2;
    const steps = Math.ceil(dur / (1 / 60));
    for (let i = 0; i < steps && anyEng.battle?.subPhase === 'dodge'; i++) {
      anyEng.stats.hp = anyEng.stats.maxHp;
      anyEng.battle!.blueKarma = 0;
      engine.step(1 / 60);
    }
  };

  // Finish Round 1 after non-FIGHT ACT -> must still be round 1!
  stepPatternToMenu();
  assert.equal(anyEng.battle.subPhase, 'menu');
  assert.equal(anyEng.battle.blueRound, 1, 'ACT must NOT advance Blue exhaustion round');

  // ACT -> Lembrar (subIdx 1) must reflect Shatteredtale Zack lore
  anyEng.battle.mainIdx = 1;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  anyEng.battle.subIdx = 1; // Lembrar
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(
    String(anyEng.battle.messageText),
    '* Você tenta conversar com Blue sobre os resets.',
    'Conversar ACT must show verbatim talkDialogues flavor text'
  );
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (anyEng.battle.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  stepPatternToMenu();
  assert.equal(anyEng.battle.blueRound, 1);

  // MERCY refusal must preserve round
  anyEng.battle.mainIdx = 3;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'mercy_list');
  anyEng.battle.subIdx = 0;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'message');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (anyEng.battle.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  stepPatternToMenu();
  assert.equal(anyEng.battle.blueRound, 1, 'MERCY attempt must NOT advance Blue exhaustion round');

  // ITEM -> sea_tea halves Karma, consumes 1 item, and advances Blue exhaustion round cleanly
  anyEng.battle.blueKarma = 20;
  anyEng.stats.hp = 50;
  anyEng.battle.mainIdx = 2; // ITEM
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.subPhase, 'item_list');
  anyEng.battle.subIdx = 0; // sea_tea
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.blueKarma, 10, 'sea_tea should halve active Karma');
  assert.ok(String(anyEng.battle.messageText).includes('KARMA'));
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (anyEng.battle.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  stepPatternToMenu();
  assert.equal(anyEng.battle.blueRound, 2, 'Healing ITEM must advance Blue exhaustion round cleanly without replaying the turn');

  // Now play through remaining FIGHT rounds (2..26) -> delivering Round 27 killing blow
  const seenQuips = new Set<string>();
  for (let r = 2; r <= BLUE_TOTAL_ROUNDS; r++) {
    assert.equal(anyEng.battle.blueRound, r, `Expected round ${r} at start of FIGHT turn`);
    assert.equal(anyEng.battle.subPhase, 'menu');
    anyEng.battle.mainIdx = 0; // LUTAR
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
    assert.equal(anyEng.battle.subPhase, 'fight_target');

    // Hit attack timing bar
    anyEng.battle.targetCursor = 0.5;
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
    assert.equal(anyEng.battle.subPhase, 'fight_anim');
    assert.equal(anyEng.battle.lastDamage, 0, `Blue must dodge round ${r}`);
    assert.equal(Math.abs(anyEng.battle.blueDodgeTarget as number), 32);
    seenQuips.add(String(anyEng.battle.blueLastDodgeQuip));

    // Advance past slash animation -> optional speech -> dodge -> menu
    stepSeconds(engine, 0.55);
    if (anyEng.battle.subPhase === 'enemy_speech') {
      engine.triggerTouchButton('confirm');
      engine.step(1 / 60);
    }
    assert.equal(anyEng.battle.subPhase, 'dodge');
    stepPatternToMenu();
  }

  assert.ok(seenQuips.size >= 4, 'Dodge quips should vary across rounds without stale repeats');
  assert.equal(anyEng.battle.blueRound, BLUE_TOTAL_ROUNDS + 1, 'After clearing Round 26, round must be 27 (final blow)');
  assert.equal(anyEng.battle.mood, 'tired');

  // Round 27: Final blow lands 999999 damage!
  anyEng.battle.mainIdx = 0;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  anyEng.battle.targetCursor = 0.5;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.battle.lastDamage, 999999);
  assert.equal(anyEng.battle.enemyHp, 0);
  stepSeconds(engine, 0.55);
  assert.equal(anyEng.battle.subPhase, 'blue_finisher_ending');
  for (let k = 0; k < 30 && anyEng.battle.subPhase === 'blue_finisher_ending'; k++) {
    stepSeconds(engine, 1.0);
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(anyEng.battle.subPhase, 'end_wait');

  // Confirm victory -> triggers post_blue_genocide_dialogue in Golden Hall!
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.flags.blueBossKilled, true);
  assert.equal(anyEng.flags.judgementDone, true);
  assert.equal(anyEng.mode, 'dialogue');
  assert.ok(anyEng.dialogueQueue.length >= 2, 'post_blue_genocide_dialogue must populate Golden Hall ending lines');

  // Also test Karma non-lethal poison floor, 40-KR pool cap, & Zack-spared dialogue flavor
  const krPoolCap = computeBlueKarmaHit(92, 92, 38, { source: 'beam', damage: 1 });
  assert.equal(krPoolCap.nextHp, 91);
  assert.equal(krPoolCap.nextKarma, BLUE_KARMA_MAX_POOL, 'Karma pool should cap at BLUE_KARMA_MAX_POOL (40)');
  const krNonLethalCap = computeBlueKarmaHit(10, 92, 38, { source: 'bone', damage: 1 });
  assert.equal(krNonLethalCap.nextHp, 9);
  assert.equal(krNonLethalCap.nextKarma, 8, 'Karma must never exceed nextHp - 1');
  const speechR11 = getBlueRoundSpeech(11, true);
  assert.equal(speechR11, 'Por que você continua insistindo nisso?');
  const speechR1 = getBlueRoundSpeech(1, true);
  assert.equal(speechR1, 'Alma azul ativada! Z, Espaço ou Cima pula — segure para saltar mais alto.');
});

test('ShatteredtaleEngine blue_boss: Game Over transition on lethal damage and touch confirm jump height control', () => {
  const engine = makeGenocideEngine(true);
  const anyEng = engine as unknown as {
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: Record<string, unknown> | null;
    mode: string;
    stats: { hp: number; maxHp: number };
  };

  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  // Advance to Round 1 (Blue soul gravity round!)
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  stepSeconds(engine, 9.4);
  while (anyEng.battle!.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(anyEng.battle!.blueRound, 1);
  anyEng.battle!.mainIdx = 1;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (anyEng.battle!.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  assert.equal(anyEng.battle!.blueSoulMode, 'blue', 'Round 1 must activate Blue gravity soul mode');

  // Hold confirm button on touch controls -> soul jumps upward cleanly
  const soul = anyEng.battle!.blueSoul as BlueSoulState;
  const groundY = soul.y;
  engine.setTouchButtonHeld('confirm', true);
  stepSeconds(engine, 0.14);
  const jumpedY = soul.y;
  engine.setTouchButtonHeld('confirm', false);
  assert.ok(jumpedY < groundY - 8, `Touch confirm hold should jump Blue soul upward (from ${groundY} to ${jumpedY})`);

  // Verify lethal collision at 1 HP enters Game Over
  anyEng.stats.hp = 1;
  (anyEng.battle!.bluePm as BlueProjectileManager).spawnBone(soul.x, soul.y, 12, 12, 0, 0, 2, 'white');
  anyEng.battle!.invulnTimer = 0;
  engine.step(1 / 60);
  assert.equal(anyEng.mode, 'gameover');
});

type BlueStrategy =
  | 'still_center'
  | 'still_left'
  | 'still_right'
  | 'still_bottom_left'
  | 'still_bottom_right'
  | 'hold_left'
  | 'hold_right'
  | 'zigzag_naive';

function simulateBlueRoundStrategy(round: number, strategy: BlueStrategy): { hits: number; dmg: number } {
  const pat = createBlueRoundPattern(round);
  const box = scaleBlueBox(pat.boxSize.w, pat.boxSize.h);
  assert.ok(box.y + box.h <= 189, `Round ${round} scaled box overflows HUD top at ${box.y + box.h}`);

  const pm = new BlueProjectileManager();
  let soulMode = pat.soulMode;
  const soul: BlueSoulState = {
    x:
      strategy === 'still_left' || strategy === 'still_bottom_left'
        ? box.x + 7
        : strategy === 'still_right' || strategy === 'still_bottom_right'
          ? box.x + box.w - 7
          : box.x + box.w / 2,
    y:
      strategy === 'still_bottom_left' || strategy === 'still_bottom_right' || soulMode === 'blue'
        ? box.y + box.h - 5
        : box.y + box.h / 2,
    vy: 0,
    grounded: soulMode === 'blue',
    moving: false,
  };
  pat.init?.(box, pm, soul);

  const dt = 1 / 60;
  let invuln = 0;
  let hits = 0;
  let dmg = 0;

  for (let t = 0; t < pat.duration; t += dt) {
    pat.update(dt, t, box, pm, soul, {
      setSoulMode: (m) => {
        if (soulMode !== m) {
          soulMode = m;
          soul.vy = 0;
          soul.grounded = false;
        }
      },
      playAudio: false,
    });
    pm.update(dt, box, soul, { playAudio: false });

    const moveX =
      strategy === 'hold_left'
        ? -1
        : strategy === 'hold_right'
          ? 1
          : strategy === 'zigzag_naive'
            ? (Math.floor(t / 0.45) % 2 === 0 ? 1 : -1)
            : 0;
    const moveY = strategy === 'zigzag_naive' && soulMode === 'red' ? (Math.floor(t / 0.7) % 2 === 0 ? -1 : 1) : 0;

    stepBlueSoulWithManager(dt, box, soul, soulMode, pm, {
      moveX,
      moveY,
      jumpHeld: false,
      focusing: false,
    });

    invuln = Math.max(0, invuln - dt);
    const raw = pm.checkCollisions(soul, box);
    if (raw > 0 && invuln <= 0) {
      invuln = 0.085;
      hits += 1;
      dmg += raw;
    }
  }
  return { hits, dmg };
}

test('BLB Phase 1 All 27 Rounds (0..26): zero passive/cheese strategy survives full battle No-Hit', () => {
  const strategies: BlueStrategy[] = [
    'still_center',
    'still_left',
    'still_right',
    'still_bottom_left',
    'still_bottom_right',
    'hold_left',
    'hold_right',
    'zigzag_naive',
  ];

  const totals: Record<BlueStrategy, { roundsHit: number; totalHits: number; totalDmg: number }> = {
    still_center: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    still_left: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    still_right: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    still_bottom_left: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    still_bottom_right: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    hold_left: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    hold_right: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
    zigzag_naive: { roundsHit: 0, totalHits: 0, totalDmg: 0 },
  };

  for (let r = 0; r <= BLUE_TOTAL_ROUNDS; r++) {
    let anyHitInRound = 0;
    for (const st of strategies) {
      const res = simulateBlueRoundStrategy(r, st);
      if (res.hits > 0) {
        totals[st].roundsHit += 1;
        totals[st].totalHits += res.hits;
        totals[st].totalDmg += res.dmg;
        anyHitInRound += res.hits;
      }
    }
    assert.ok(anyHitInRound > 0, `Round ${r} hit none of the passive/naive strategies`);
  }

  for (const st of strategies) {
    assert.ok(
      totals[st].roundsHit >= 18 && totals[st].totalHits >= 120,
      `Cheese strategy "${st}" took too few hits across 27 rounds: ${JSON.stringify(totals[st])}`
    );
  }
});

test('Muffet boss: Undertale Purple Soul patterns, Pet chase waves, sign diversity, and Genocide Donut bypass fix', () => {
  // Verify Genocide blocks spider_donut / spider_cider auto-spare while Neutral allows it
  for (const route of ['neutral', 'genocide'] as const) {
    const engine = makeGenocideEngine(true);
    const anyEng = engine as unknown as {
      flags: ReturnType<typeof createInitialFlags>;
      inventory: string[];
      startBattle: (id: EnemyId, onWin?: string) => void;
      battle: Record<string, unknown> | null;
    };
    if (route === 'neutral') {
      anyEng.flags.killsCount = 0;
      anyEng.flags.killsRuins = 0;
      anyEng.flags.killsSnowdin = 0;
      anyEng.flags.killsWaterfall = 0;
      anyEng.flags.killsHotland = 0;
    }
    anyEng.inventory = ['spider_donut'];
    anyEng.startBattle('muffet_boss', 'muffet_complete');
    anyEng.battle!.mainIdx = 2; // ITEM
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
    anyEng.battle!.subIdx = 0;
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);

    if (route === 'genocide') {
      assert.equal(anyEng.battle!.spareable, false, 'Muffet Genocide must NOT auto-spare on Spider Donut');
      assert.ok(String(anyEng.battle!.messageText).includes('doces não compram misericórdia'));
    } else {
      assert.equal(anyEng.battle!.spareable, true, 'Muffet Neutral/Pacifist must spare on Spider Donut');
    }
  }

  // Verify 5 distinct attack waves & zero passive Purple cheese spots
  const seenKinds = new Set<string>();
  const seenColors = new Set<string>();
  let sawPet = false;
  let sawBouncingDonut = false;
  const purpleTargets: PassiveCheckTarget[] = [
    { name: 'purple_mid_still', startX: 160, startY: 146, dx: 0, dy: 0 },
    { name: 'purple_top_still', startX: 160, startY: 122, dx: 0, dy: 0 },
    { name: 'purple_bot_still', startX: 160, startY: 170, dx: 0, dy: 0 },
    { name: 'purple_mid_left', startX: 160, startY: 146, dx: -1, dy: 0 },
    { name: 'purple_mid_right', startX: 160, startY: 146, dx: 1, dy: 0 },
  ];

  for (const route of ['pacifist', 'neutral', 'genocide'] as const) {
    for (let turn = 0; turn < 5; turn++) {
      const base = spawnEnemyBullets('muffet_boss', { x: 102, y: 104, w: 116, h: 84 }, turn, 20, 0, {
        route,
        mood: 'attacking',
      });
      const toughened = toughen(base, 'muffet_boss', turn, { redSoul: false, harmless: false, route });
      for (const b of toughened) {
        seenKinds.add(b.kind);
        if (b.color) seenColors.add(b.color);
        if (b.radius >= 12 && b.color === '#ff52b8') sawPet = true;
        if (b.kind === 'ring' && b.bounce) sawBouncingDonut = true;
      }

      for (const target of purpleTargets) {
        const sim = simulatePassiveTarget(toughened, target, 84, 4.2);
        assert.ok(
          sim.hitCount > 0,
          `Muffet turn ${turn} (${route}) allowed passive strategy "${target.name}" with 0 hits`
        );
      }
    }
  }
  assert.ok(seenKinds.has('spider') && seenKinds.has('blade') && seenKinds.has('ring'));
  assert.ok(sawPet && sawBouncingDonut && seenColors.has('#f5b85d'));
});

test('Global Enemy & Boss Audit across Pacifist, Neutral, and Genocide: zero passive No-Hit exploits', () => {
  const redTargets: PassiveCheckTarget[] = [
    { name: 'still_center', startX: 160, startY: 146, dx: 0, dy: 0 },
    { name: 'still_left', startX: 110, startY: 146, dx: 0, dy: 0 },
    { name: 'still_right', startX: 210, startY: 146, dx: 0, dy: 0 },
    { name: 'still_top_left', startX: 110, startY: 112, dx: 0, dy: 0 },
    { name: 'still_top_right', startX: 210, startY: 112, dx: 0, dy: 0 },
    { name: 'still_bottom_left', startX: 110, startY: 180, dx: 0, dy: 0 },
    { name: 'still_bottom_right', startX: 210, startY: 180, dx: 0, dy: 0 },
    { name: 'hold_left', startX: 160, startY: 146, dx: -1, dy: 0 },
    { name: 'hold_right', startX: 160, startY: 146, dx: 1, dy: 0 },
    { name: 'hold_up', startX: 160, startY: 146, dx: 0, dy: -1 },
    { name: 'hold_down', startX: 160, startY: 146, dx: 0, dy: 1 },
  ];

  const arena = { x: 102, y: 104, w: 116, h: 84 };
  const skipPassiveCheck = new Set<EnemyId>([
    'flowey_tutorial',
    'dummy',
    'doggo', // Standing still is the canonical Undertale solution to blue attacks
    'mettaton_boss', // Yellow soul shooter mechanics tested separately
    'mettaton_neo', // Genocide dramatic stand-in: 0 bullets by design, one-shot lethal
    'muffet_boss', // Purple soul tested above
    'blue_boss', // BLB Phase 1 architecture tested above
  ]);

  let checkedCombinations = 0;
  for (const id of Object.keys(ENEMIES) as EnemyId[]) {
    if (skipPassiveCheck.has(id)) continue;

    for (const route of ['pacifist', 'neutral', 'genocide'] as const) {
      for (let turn = 0; turn < 5; turn++) {
        // Skip gimmick turns where dodging/inaction is canonical
        if (id === 'greater_dog' && turn % 2 === 1) continue;
        if (id === 'undyne_boss' && turn % 4 === 3) continue; // Green Shield turn

        const isUndying = id === 'undyne_boss' && route === 'genocide';
        const baseSpawn = spawnEnemyBullets(
          id,
          arena,
          arsenal(id, 1, 'neutral') ? Math.floor(turn / 2) : turn,
          20,
          0,
          { route, mood: 'attacking', asrielPhase: turn >= 3 ? 2 : 1 }
        );
        const own =
          (isUndying ? undyingPatterns(turn, route) : null) ??
          waterfallPatterns(id, turn, { cleaned: false }) ??
          hotlandPatterns(id, turn) ??
          (id === 'zack_boss' ? zackBattle(turn, route, route === 'pacifist' ? 0 : 20) : null) ??
          ruinsPatterns(id, turn, { provoked: false, dinner: false }) ??
          snowdinPatterns(id, turn, { provoked: false }) ??
          arsenal(id, turn, route);

        const bullets: BattleBullet[] = own ?? addVariation(baseSpawn, id, turn, route);
        const finalBullets = toughen(bullets, id, turn, {
          redSoul: true,
          harmless: false,
          route,
        });

        assert.ok(finalBullets.length > 0, `${id} (${route} turn ${turn}) produced 0 bullets`);
        checkedCombinations += 1;

        for (const target of redTargets) {
          const sim = simulatePassiveTarget(finalBullets, target, 74, 4.2);
          assert.ok(
            sim.hitCount > 0,
            `${id} (${route} turn ${turn}) had passive safe strategy "${target.name}"`
          );
        }
      }
    }
  }
  assert.ok(checkedCombinations >= 350, `Expected >= 350 encounter turn-route checks, ran ${checkedCombinations}`);
});

test('KR slow gear check: Cloudy Glasses / Torn Notebook slow tick interval 1.25x and never kill below 1 HP', () => {
  const engine = makeGenocideEngine(true);
  const anyEng = engine as unknown as {
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: Record<string, unknown> | null;
    stats: { hp: number; maxHp: number; armorId: string; weaponId: string };
  };
  anyEng.stats.armorId = 'cloudy_glasses';
  anyEng.stats.hp = 12;
  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  while (anyEng.battle!.subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  // Prevent round bullets from hitting soul during pure KR tick test
  (anyEng.battle!.bluePm as BlueProjectileManager).clear();
  (anyEng.battle!.bluePattern as { update: () => void; duration: number }).update = () => {};
  (anyEng.battle!.bluePattern as { duration: number }).duration = 30;
  anyEng.battle!.blueKarma = 30;
  anyEng.battle!.blueKarmaTimer = 0;

  // At 1.25x interval (~0.30s), advancing 0.62s should drain exactly 2 ticks, not 3
  stepSeconds(engine, 0.62);
  assert.equal(anyEng.battle!.blueKarma, 28);
  assert.equal(anyEng.stats.hp, 10);

  // Even with massive KR, HP drains down to 1 and stops (non-lethal KR drain)
  anyEng.stats.hp = 3;
  anyEng.battle!.blueKarma = 25;
  stepSeconds(engine, BLUE_KARMA_TICK_INTERVAL * 10);
  assert.equal(anyEng.stats.hp, 1, 'KR ticks must never reduce HP below 1');
  assert.equal(anyEng.battle!.blueKarma, 0, 'Remaining KR clears when HP hits 1');
});
