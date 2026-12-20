import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, createInitialStats, ITEMS } from './constants';
import { ENEMIES } from './data/enemies';
import { getHotlandEventDialogue } from './data/hotlandDialogues';
import { zackBattle, simulatePassiveTarget, toughen, type PassiveCheckTarget } from './difficulty';
import {
  applyXpAndLevelUp,
  calculateEnemyDamage,
  discardInventoryItem,
  getCanonicalStatsForLv,
  getLvForXp,
  reconcilePlayerProgression,
} from './rules';
import {
  BLUE_KARMA_MAX_POOL,
  BlueProjectileManager,
  getBlueFlavorText,
  getBlueRoundSpeech,
  loadBlueMemory,
  recordBlueDeath,
  resetBlueMemoryForTest,
} from './blueBattle';
import { ShatteredtaleEngine } from './engine';
import type { EnemyId, SaveData } from './types';

function stepSeconds(engine: ShatteredtaleEngine, seconds: number, dt = 1 / 60): void {
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) {
    engine.step(dt);
  }
}

test('Issue 1: Boss & enemy EXP values fixed and full Genocide run reaches LV 19 before Blue & LV 20 after Blue with zero duplicate XP', () => {
  assert.equal(ENEMIES.toriel_boss.xpReward, 150);
  assert.equal(ENEMIES.dogamy_dogaressa.xpReward, 160);
  assert.equal(ENEMIES.greater_dog.xpReward, 80);
  assert.equal(ENEMIES.zack_boss.xpReward, 200);
  assert.equal(ENEMIES.mad_dummy.xpReward, 120);
  assert.equal(ENEMIES.undyne_boss.xpReward, 500);
  assert.equal(ENEMIES.royal_guards.xpReward, 220);
  assert.equal(ENEMIES.muffet_boss.xpReward, 300);
  assert.equal(ENEMIES.mettaton_boss.xpReward, 800);
  assert.equal(ENEMIES.blue_boss.xpReward, 99999);

  assert.equal(getLvForXp(0), 1);
  assert.equal(getLvForXp(50000), 19);
  assert.equal(getLvForXp(99999), 20);
  assert.deepEqual(getCanonicalStatsForLv(19), { maxHp: 92, baseAtk: 46, baseDef: 14 });
  assert.deepEqual(getCanonicalStatsForLv(20), { maxHp: 99, baseAtk: 48, baseDef: 14 });

  let stats = createInitialStats();
  // Ruins: 20 common kills (~11 XP avg) + Toriel (150)
  for (let i = 0; i < 20; i++) stats = applyXpAndLevelUp(stats, 11).nextStats;
  stats = applyXpAndLevelUp(stats, ENEMIES.toriel_boss.xpReward).nextStats;
  assert.ok(stats.lv >= 6, `Expected >= LV 6 leaving Ruins, got ${stats.lv}`);

  // Snowdin: 16 common kills (~22 XP avg) + all Snowdin bosses/minibosses
  for (let i = 0; i < 16; i++) stats = applyXpAndLevelUp(stats, 22).nextStats;
  stats = applyXpAndLevelUp(stats, 30 + 160 + 20 + 80 + 200).nextStats;
  assert.ok(stats.lv >= 9, `Expected >= LV 9 leaving Snowdin, got ${stats.lv}`);

  // Waterfall: 18 common kills (~50 XP avg) + Mad Dummy (120) + Undyne the Undying (1500)
  for (let i = 0; i < 18; i++) stats = applyXpAndLevelUp(stats, 50).nextStats;
  stats = applyXpAndLevelUp(stats, 120 + 1500).nextStats;
  assert.ok(stats.lv >= 12, `Expected >= LV 12 leaving Waterfall, got ${stats.lv}`);

  // Hotland/CORE: 40 common kills (~95 XP avg) + Royal Guards (220) + Muffet (300) + Mettaton NEO (50000)
  for (let i = 0; i < 40; i++) stats = applyXpAndLevelUp(stats, 95).nextStats;
  stats = applyXpAndLevelUp(stats, 220 + 300 + 50000).nextStats;
  assert.equal(stats.lv, 19, `Expected LV 19 before Blue boss, got LV ${stats.lv} (${stats.xp} XP)`);
  assert.equal(stats.maxHp, 92);

  // Defeating Blue grants 99999 XP -> LV 20 / 99 HP
  stats = applyXpAndLevelUp(stats, ENEMIES.blue_boss.xpReward).nextStats;
  assert.equal(stats.lv, 20);
  assert.equal(stats.maxHp, 99);

  // Guard against duplicate XP reward in ShatteredtaleEngine.resolveBattleVictory
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    startBattle: (id: EnemyId, onWin?: string) => void;
    resolveBattleVictory: (killed: boolean) => void;
    stats: { xp: number; lv: number };
  };
  anyEng.startBattle('froggit');
  anyEng.resolveBattleVictory(true);
  const xpOnce = anyEng.stats.xp;
  assert.equal(xpOnce, ENEMIES.froggit.xpReward);
  anyEng.resolveBattleVictory(true);
  assert.equal(anyEng.stats.xp, xpOnce, 'Duplicate resolveBattleVictory call must NOT grant duplicate XP');
});

test('Issue 2: Zack Genocide rebalanced (Blue/Orange combos + sweeps) with Blue Soul gravity/jump, while Pacifist stays intact', () => {
  const genPatterns = [0, 1, 2, 3, 4, 5].map((t) => zackBattle(t, 'genocide', 36));
  const hasBlue = genPatterns.some((p) => p.some((b) => b.rule === 'blue'));
  const hasOrange = genPatterns.some((p) => p.some((b) => b.rule === 'orange'));
  const hasBone = genPatterns.some((p) => p.some((b) => b.shape === 'bone'));
  assert.ok(hasBlue && hasOrange && hasBone, 'Zack Genocide must feature Blue/Orange bone combos');

  const passiveTargets: PassiveCheckTarget[] = [
    { name: 'bottom_center', startX: 160, startY: 182, dx: 0, dy: 0 },
    { name: 'bottom_left', startX: 112, startY: 182, dx: 0, dy: 0 },
    { name: 'bottom_right', startX: 208, startY: 182, dx: 0, dy: 0 },
  ];
  for (let t = 0; t < 6; t++) {
    const bullets = toughen(zackBattle(t, 'genocide', 36), 'zack_boss', t, {
      redSoul: true,
      harmless: false,
      route: 'genocide',
    });
    const anyHit = passiveTargets.some((tgt) => simulatePassiveTarget(bullets, tgt, 80, 4.2).hitCount > 0);
    assert.ok(anyHit, `Zack Genocide turn ${t} should pressure passive standing positions`);
  }

  const pacT0 = zackBattle(0, 'pacifist', 0);
  assert.ok(pacT0.length < genPatterns[0].length + 4);

  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: {
      subPhase: string;
      soulMode: string;
      soulX: number;
      soulY: number;
      soulGrounded?: boolean;
      mainIdx: number;
      subIdx: number;
    } | null;
  };
  anyEng.flags.killsCount = 20;
  anyEng.flags.killsRuins = 20;
  anyEng.flags.torielOutcome = 'killed';
  anyEng.flags.ruinsCompleted = true;

  anyEng.startBattle('zack_boss', 'zack_complete');
  assert.equal(anyEng.battle!.soulMode, 'blue', 'Zack Genocide must activate Blue Soul mode');
  anyEng.battle!.mainIdx = 1;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  anyEng.battle!.subIdx = 0;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  for (let k = 0; k < 8 && anyEng.battle!.subPhase === 'enemy_speech'; k++) {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  assert.equal(anyEng.battle!.soulMode, 'blue');
  const floorY = anyEng.battle!.soulY;
  assert.ok(floorY >= 178, `Blue Soul should rest on arena floor (~182), got ${floorY}`);

  engine.onKeyDown('ArrowUp');
  stepSeconds(engine, 0.14);
  const peakY = anyEng.battle!.soulY;
  engine.onKeyUp('ArrowUp');
  assert.ok(peakY < floorY - 8, `Holding ArrowUp in Zack Blue Soul must jump upward (from ${floorY} to ${peakY})`);
});

test('Issue 3: Inventory item discard works in pure logic, Overworld keyboard menu, and canvas tap with [SIM]/[NÃO] confirmation', () => {
  const prot = new Set(['stick']);
  const blocked = discardInventoryItem(['stick', 'monster_candy'], 0, prot);
  assert.equal(blocked.discarded, false);
  assert.deepEqual(blocked.nextInventory, ['stick', 'monster_candy']);

  const ok = discardInventoryItem(['stick', 'monster_candy'], 1, prot);
  assert.equal(ok.discarded, true);
  assert.equal(ok.discardedId, 'monster_candy');
  assert.deepEqual(ok.nextInventory, ['stick']);

  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    mode: string;
    inventory: string[];
    menu: {
      tab: string;
      itemIdx: number;
      itemSubMode: 'list' | 'actions' | 'confirm_drop';
      itemActionIdx: number;
      noticeText: string;
    };
  };
  anyEng.mode = 'overworld';
  anyEng.inventory = ['monster_candy', 'spider_donut'];

  // Open menu -> ITEM -> select spider_donut -> actions
  engine.triggerTouchButton('menu');
  engine.step(1 / 60);
  assert.equal(anyEng.mode, 'menu');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.menu.tab, 'item');

  engine.onKeyDown('ArrowDown');
  engine.step(1 / 60);
  engine.onKeyUp('ArrowDown');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.menu.itemSubMode, 'actions');

  // Move to DESCARTAR (idx 1) -> confirm_drop
  engine.onKeyDown('ArrowRight');
  engine.step(1 / 60);
  engine.onKeyUp('ArrowRight');
  assert.equal(anyEng.menu.itemActionIdx, 1);
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.menu.itemSubMode, 'confirm_drop');

  // Confirm defaults to [NÃO] (idx 1) -> keeps both items
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.deepEqual(anyEng.inventory, ['monster_candy', 'spider_donut']);

  // Enter confirm_drop again -> select [SIM] (idx 0) -> deletes spider_donut
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  engine.onKeyDown('ArrowLeft');
  engine.step(1 / 60);
  engine.onKeyUp('ArrowLeft');
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.deepEqual(anyEng.inventory, ['monster_candy']);
  assert.ok(anyEng.menu.noticeText.includes('descartou'));

  // Canvas tap flow: tap slot 0 (y=26), tap DESCARTAR (210, 150), tap [SIM] (160, 162)
  engine.onCanvasTap(160, 26);
  assert.equal(anyEng.menu.itemSubMode, 'actions');
  engine.onCanvasTap(210, 150);
  engine.step(1 / 60);
  assert.equal(anyEng.menu.itemSubMode, 'confirm_drop');
  engine.onCanvasTap(160, 162);
  engine.step(1 / 60);
  assert.deepEqual(anyEng.inventory, []);
});

test('Issue 4: DEF scaling & enemy damage formula avoid 1-damage collapse in Hotland/CORE while preserving armor mitigation & Blue Karma', () => {
  const lv19Base = getCanonicalStatsForLv(19);
  assert.equal(lv19Base.baseDef, 14, 'Undertale canonical base DEF at LV 19 is 14');

  const baseStats = { ...createInitialStats(), lv: 19, baseAtk: 46, baseDef: 14, armorId: 'bandage' };
  const hatStats = { ...baseStats, armorId: 'cowboy_hat' }; // +12 DEF (total 26)
  const locketStats = { ...baseStats, armorId: 'the_locket' }; // +35 DEF (total 49)

  const knightAtk = ENEMIES.knight_knight.atk; // 16
  const dmgBandage = calculateEnemyDamage(knightAtk, baseStats); // 15
  const dmgHat = calculateEnemyDamage(knightAtk, hatStats); // 11
  const dmgLocket = calculateEnemyDamage(knightAtk, locketStats); // 3
  assert.ok(dmgBandage >= 12, `Expected strong CORE hit on Bandage, got ${dmgBandage}`);
  assert.ok(dmgHat >= 8 && dmgHat < dmgBandage, `Cowboy Hat must mitigate meaningfully (got ${dmgHat})`);
  assert.ok(dmgLocket >= 2 && dmgLocket < dmgHat, `The Locket must mitigate more than Hat without collapsing to 1 (got ${dmgLocket})`);
  assert.equal(BLUE_KARMA_MAX_POOL, 40);
});

test('Issue 5: Existing old LV 12 Genocide save reconciles automatically to LV 19 without erasing inventory, gear, or flags', () => {
  const oldSave: SaveData = {
    version: 1,
    roomId: 'judgement_hall',
    x: 160,
    y: 120,
    facing: 'up',
    stats: {
      name: 'Frisk',
      lv: 12,
      hp: 64,
      maxHp: 64,
      baseAtk: 32,
      baseDef: 32,
      xp: 3800,
      gold: 999,
      weaponId: 'real_knife',
      armorId: 'the_locket',
    },
    inventory: ['butterscotch_pie', 'instant_noodles'],
    dimensionalBox: ['sea_tea'],
    flags: {
      ...createInitialFlags(),
      killsCount: 103,
      killsRuins: 20,
      killsSnowdin: 16,
      killsWaterfall: 18,
      killsHotland: 40,
      torielOutcome: 'killed',
      doggoOutcome: 'killed',
      dogsCoupleOutcome: 'killed',
      lesserDogOutcome: 'killed',
      greaterDogOutcome: 'killed',
      zackOutcome: 'killed',
      madDummyOutcome: 'killed',
      undyneOutcome: 'killed',
      rgOutcome: 'killed',
      muffetOutcome: 'killed',
      mettatonOutcome: 'killed',
      act5Started: true,
    },
    playTimeSeconds: 1200,
    savedAtIso: '2026-01-01T00:00:00.000Z',
  };

  const reconciled = reconcilePlayerProgression(oldSave.stats, oldSave.flags);
  assert.equal(reconciled.lv, 19);
  assert.equal(reconciled.maxHp, 92);
  assert.equal(reconciled.hp, 92);
  assert.equal(reconciled.baseAtk, 46);
  assert.equal(reconciled.baseDef, 14);
  assert.ok(reconciled.xp >= 50000);

  const twice = reconcilePlayerProgression(reconciled, oldSave.flags);
  assert.deepEqual(twice, reconciled);

  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    loadFromSave: (s: SaveData) => void;
    stats: typeof reconciled;
    inventory: string[];
    dimensionalBox: string[];
    roomId: string;
  };
  anyEng.loadFromSave(oldSave);
  assert.equal(anyEng.stats.lv, 19);
  assert.equal(anyEng.stats.hp, 92);
  assert.deepEqual(anyEng.inventory, ['butterscotch_pie', 'instant_noodles']);
  assert.deepEqual(anyEng.dimensionalBox, ['sea_tea']);
  assert.equal(anyEng.stats.weaponId, 'real_knife');
  assert.equal(anyEng.roomId, 'judgement_hall');

  const pacSave = reconcilePlayerProgression(createInitialStats(), createInitialFlags());
  assert.equal(pacSave.lv, 1);
  assert.equal(pacSave.maxHp, 20);
});

test('Issue 6: Alphys Genocide dialogues & calls show evacuation fear/guilt instead of Pacifist cheerfulness/blush', () => {
  const genoFlags = {
    ...createInitialFlags(),
    sparesCount: 0,
    killsCount: 74,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 10,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'killed' as const,
    ruinsCompleted: true,
    snowdinCompleted: true,
    waterfallCompleted: true,
    alphysPhoneUpgraded: true,
  };
  const pacFlags = { ...createInitialFlags(), alphysPhoneUpgraded: true };

  for (const eventId of [
    'post_quiz_show_dialogue',
    'mettaton_cooking_intro',
    'post_cooking_show_dialogue',
    'mettaton_news_intro',
    'post_news_show_dialogue',
    'core_alphys_lost_directions',
  ]) {
    const genLines = getHotlandEventDialogue(eventId, genoFlags);
    const pacLines = getHotlandEventDialogue(eventId, pacFlags);
    assert.ok(genLines && genLines.length > 0, `Missing Genocide lines for ${eventId}`);
    assert.notEqual(
      genLines!.map((l) => l.text).join('\n'),
      pacLines!.map((l) => l.text).join('\n'),
      `${eventId} must differ between Genocide and Pacifist`
    );
    assert.ok(
      !genLines!.some((l) => l.portrait === 'alphys_blush' || l.portrait === 'alphys_excited'),
      `${eventId} must not use blushing/excited Alphys portrait on Genocide`
    );
  }

  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    callAlphysOnPhone: () => void;
    activateTacticalPhoneModule: () => void;
    dialogueQueue: Array<{ text: string; portrait?: string }>;
  };
  anyEng.flags = { ...genoFlags };
  anyEng.callAlphysOnPhone();
  assert.ok(anyEng.dialogueQueue.length >= 1);
  assert.ok(
    anyEng.dialogueQueue.some((l) => /evacua|abrigo|mude|sinal|desligada/i.test(l.text)),
    `Genocide Alphys phone call should sound fearful/evacuating, got: ${anyEng.dialogueQueue.map((l) => l.text).join(' | ')}`
  );

  anyEng.dialogueQueue = [];
  anyEng.activateTacticalPhoneModule();
  assert.ok(anyEng.dialogueQueue.some((l) => /emerg|evacua|bloquei/i.test(l.text)));
});

test('Issue 7: Blue Reset / Death Memory persists across deaths/reloads and varies speeches/flavors/quips', () => {
  resetBlueMemoryForTest();
  assert.equal(loadBlueMemory().deaths, 0);
  const firstSpeech = getBlueRoundSpeech(0, true, 0, -1);

  const d1 = recordBlueDeath();
  const d2 = recordBlueDeath();
  assert.equal(d1.deaths, 1);
  assert.equal(d2.deaths, 2);
  assert.notEqual(d1.lastIntroIdx, d2.lastIntroIdx);

  const retrySpeech1 = getBlueRoundSpeech(0, true, d1.deaths, d1.lastIntroIdx);
  const retrySpeech2 = getBlueRoundSpeech(0, true, d2.deaths, d2.lastIntroIdx);
  assert.notEqual(retrySpeech1, firstSpeech);
  assert.notEqual(retrySpeech2, retrySpeech1);

  const retryFlavor = getBlueFlavorText(0, 2);
  const freshFlavor = getBlueFlavorText(0, 0);
  assert.equal(retryFlavor, '* Blue observa seus movimentos com olhos atentos.');
  assert.equal(freshFlavor, '* Blue observa seus movimentos com olhos atentos.');

  resetBlueMemoryForTest();
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: { hp: number; maxHp: number; weaponId: string; armorId: string; lv: number; baseAtk: number; baseDef: number; xp: number; gold: number; name: string };
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: { subPhase: string; enemySpeech: string; bluePm: BlueProjectileManager; blueSoul: { x: number; y: number }; invulnTimer: number } | null;
    mode: string;
  };
  anyEng.flags = { ...createInitialFlags(), killsCount: 100, sparesCount: 0, zackOutcome: 'killed', act5Started: true };
  anyEng.stats = { ...createInitialStats(), lv: 19, hp: 1, maxHp: 92, baseAtk: 46, baseDef: 14, xp: 56000, weaponId: 'real_knife', armorId: 'the_locket' };
  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  const initialSpeech = anyEng.battle!.enemySpeech;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  anyEng.battle!.bluePm.spawnBone(anyEng.battle!.blueSoul.x, anyEng.battle!.blueSoul.y, 12, 12, 0, 0, 2, 'white');
  anyEng.battle!.invulnTimer = 0;
  engine.step(1 / 60);
  assert.equal(anyEng.mode, 'gameover');
  assert.equal(loadBlueMemory().deaths, 1);

  anyEng.stats.hp = 92;
  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  assert.notEqual(anyEng.battle!.enemySpeech, initialSpeech);
  assert.equal(
    anyEng.battle!.enemySpeech,
    'Olha só, voltou! Sentiu saudade ou só tropeçou na linha do tempo?'
  );
  resetBlueMemoryForTest();
});

test('Issue 8: Eating healing food (butterscotch_pie, legendary_hero) in blue_boss heals, consumes 1 item, and advances round without infinite replay', () => {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: { hp: number; maxHp: number; weaponId: string; armorId: string; lv: number; baseAtk: number; baseDef: number; xp: number; gold: number; name: string };
    inventory: string[];
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: {
      subPhase: string;
      mainIdx: number;
      subIdx: number;
      blueRound: number;
      bluePattern: { duration?: number } | null;
      blueKarma: number;
    } | null;
  };
  const bState = () => anyEng.battle!;
  anyEng.flags = { ...createInitialFlags(), killsCount: 100, sparesCount: 0, zackOutcome: 'killed', act5Started: true };
  anyEng.stats = { ...createInitialStats(), lv: 19, hp: 92, maxHp: 92, baseAtk: 46, baseDef: 14, xp: 56000, weaponId: 'real_knife', armorId: 'the_locket' };
  anyEng.inventory = ['butterscotch_pie', 'legendary_hero'];

  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  // Clear Round 0 speech + Round 0 dodge + postIntroAttack -> Round 1 menu
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  const dur0 = (bState().bluePattern?.duration ?? 9.2) + 0.2;
  for (let i = 0; i < Math.ceil(dur0 / (1 / 60)) && bState().subPhase === 'dodge'; i++) {
    anyEng.stats.hp = 92;
    bState().blueKarma = 0;
    engine.step(1 / 60);
  }
  while (bState().subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  assert.equal(bState().blueRound, 1);

  // Eat butterscotch_pie
  anyEng.stats.hp = 30;
  bState().mainIdx = 2;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(bState().subPhase, 'item_list');
  bState().subIdx = 0;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.stats.hp, 92, 'butterscotch_pie should heal to full HP');
  assert.deepEqual(anyEng.inventory, ['legendary_hero'], 'butterscotch_pie must be consumed once');

  // Survive dodge phase -> must advance to Round 2
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  while (bState().subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  if (bState().subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  const dur1 = (bState().bluePattern?.duration ?? 9.5) + 0.2;
  for (let i = 0; i < Math.ceil(dur1 / (1 / 60)) && bState().subPhase === 'dodge'; i++) {
    anyEng.stats.hp = 92;
    bState().blueKarma = 0;
    engine.step(1 / 60);
  }
  assert.equal(bState().blueRound, 2, 'Round 1 must advance to Round 2 after surviving heal turn');

  // Eat legendary_hero on Round 2 -> heals +42, consumes, advances to Round 3
  anyEng.stats.hp = 40;
  bState().mainIdx = 2;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  bState().subIdx = 0;
  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  assert.equal(anyEng.stats.hp, 40 + (ITEMS.legendary_hero.healAmount ?? 42));
  assert.deepEqual(anyEng.inventory, []);

  engine.triggerTouchButton('confirm');
  engine.step(1 / 60);
  if (bState().subPhase === 'enemy_speech') {
    engine.triggerTouchButton('confirm');
    engine.step(1 / 60);
  }
  const dur2 = (bState().bluePattern?.duration ?? 9.5) + 0.2;
  for (let i = 0; i < Math.ceil(dur2 / (1 / 60)) && bState().subPhase === 'dodge'; i++) {
    anyEng.stats.hp = 92;
    bState().blueKarma = 0;
    engine.step(1 / 60);
  }
  assert.equal(bState().blueRound, 3, 'Round 2 must advance to Round 3 after surviving second heal turn');
});
