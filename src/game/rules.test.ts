import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialFlags, createInitialStats } from './constants';
import {
  applyXpAndLevelUp,
  calculateEnemyDamage,
  calculateFightDamage,
  canUnlockBlueUndyneDate,
  checkBulletOverlapSoul,
  checkCollisionAt,
  classifyAct5Route,
  determineChapterOutcome,
  doesBulletHurtSoul,
  getKilledKeyCharacters,
  getSparedKeyCharacters,
  getStoryRouteTone,
  isEligibleForTrueLab,
  isSolidTile,
  navigateGridIndex,
  navigateLinearIndex,
  parseSaveData,
  serializeSaveData,
  swapWithDimensionalBox,
  useInventoryItem,
} from './rules';
import { RoomDef, SaveData } from './types';

test('collision detection respects walls and visible solid objects', () => {
  const room: RoomDef = {
    id: 'ruins_start',
    name: 'Test',
    width: 4,
    height: 4,
    tiles: [
      [1, 1, 1, 1],
      [1, 0, 0, 1],
      [1, 0, 0, 1],
      [1, 1, 1, 1],
    ],
    doors: [],
    objects: [
      {
        id: 'rock',
        x: 32,
        y: 16,
        w: 16,
        h: 16,
        solid: true,
        sprite: 'rock',
        onInteractId: 'rock',
      },
    ],
    triggers: [],
    music: 'none',
  };
  const flags = createInitialFlags();
  // Open floor at (16, 16)
  assert.equal(checkCollisionAt(room, flags, 18, 18, 12, 12), false);
  // Wall at (0, 0)
  assert.equal(checkCollisionAt(room, flags, 4, 4, 12, 12), true);
  // Solid object at (32, 16)
  assert.equal(checkCollisionAt(room, flags, 34, 18, 12, 12), true);
  // Ignored object
  assert.equal(checkCollisionAt(room, flags, 34, 18, 12, 12, ['rock']), false);
});

test('combat damage scales with accuracy and equipment', () => {
  const stats = createInitialStats();
  const centerHit = calculateFightDamage(stats, 4, 0.98);
  const edgeHit = calculateFightDamage(stats, 4, 0.2);
  assert.ok(centerHit > edgeHit);

  const knifeStats = { ...stats, weaponId: 'toy_knife' };
  const knifeHit = calculateFightDamage(knifeStats, 4, 0.98);
  assert.ok(knifeHit > centerHit);

  const dmgBase = calculateEnemyDamage(8, stats);
  const ribbonDmg = calculateEnemyDamage(8, { ...stats, armorId: 'faded_ribbon' });
  assert.ok(ribbonDmg < dmgBase);
});

test('inventory healing caps at maxHp and equipping swaps weapon', () => {
  const stats = { ...createInitialStats(), hp: 14 };
  const inv = ['monster_candy', 'toy_knife'];

  const healRes = useInventoryItem(stats, inv, 0);
  assert.equal(healRes.used, true);
  assert.equal(healRes.nextStats.hp, 20);
  assert.deepEqual(healRes.nextInventory, ['toy_knife']);

  const equipRes = useInventoryItem(healRes.nextStats, healRes.nextInventory, 0);
  assert.equal(equipRes.used, true);
  assert.equal(equipRes.nextStats.weaponId, 'toy_knife');
  assert.deepEqual(equipRes.nextInventory, ['stick']);
});

test('XP leveling increases LV and refills HP across higher thresholds', () => {
  const stats = { ...createInitialStats(), hp: 10 };
  const res = applyXpAndLevelUp(stats, 15);
  assert.equal(res.leveledUp, true);
  assert.equal(res.nextStats.lv, 2);
  assert.equal(res.nextStats.maxHp, 24);
  assert.equal(res.nextStats.hp, 24);

  const highRes = applyXpAndLevelUp(res.nextStats, 200);
  assert.equal(highRes.leveledUp, true);
  assert.equal(highRes.nextStats.lv, 6);
  assert.equal(highRes.nextStats.maxHp, 40);
  assert.equal(highRes.nextStats.hp, 40);
});

test('save serialization roundtrips cleanly and rejects invalid JSON', () => {
  const save: SaveData = {
    version: 1,
    roomId: 'ruins_entrance',
    x: 100,
    y: 120,
    facing: 'up',
    stats: createInitialStats(),
    inventory: ['monster_candy'],
    dimensionalBox: ['glamburger'],
    flags: createInitialFlags(),
    playTimeSeconds: 45,
    savedAtIso: '2026-12-13T20:00:00Z',
  };
  const json = serializeSaveData(save);
  const parsed = parseSaveData(json);
  assert.deepEqual(parsed, save);
  assert.equal(parseSaveData('{bad json'), null);
  assert.equal(parseSaveData(null), null);
});

test('chapter outcome classifies pacifist, neutral, and aggressive correctly for Ruins and Snowdin', () => {
  const f1 = { ...createInitialFlags(), torielOutcome: 'spared' as const, killsCount: 0 };
  assert.equal(determineChapterOutcome(f1), 'pacifist');

  const f2 = { ...createInitialFlags(), torielOutcome: 'spared' as const, killsCount: 1 };
  assert.equal(determineChapterOutcome(f2), 'neutral');

  const f3 = { ...createInitialFlags(), torielOutcome: 'killed' as const, killsCount: 1 };
  assert.equal(determineChapterOutcome(f3), 'aggressive');

  const s1 = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    killsCount: 0,
  };
  assert.equal(determineChapterOutcome(s1), 'pacifist');

  const s2 = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    killsCount: 2,
  };
  assert.equal(determineChapterOutcome(s2), 'neutral');

  const s3 = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    zackOutcome: 'killed' as const,
    killsCount: 1,
  };
  assert.equal(determineChapterOutcome(s3), 'aggressive');
});

test('blue and orange attack rules and bone hitboxes evaluate accurately', () => {
  assert.equal(doesBulletHurtSoul('normal', true), true);
  assert.equal(doesBulletHurtSoul('normal', false), true);
  assert.equal(doesBulletHurtSoul(undefined, false), true);

  // Blue hurts only when moving
  assert.equal(doesBulletHurtSoul('blue', false), false);
  assert.equal(doesBulletHurtSoul('blue', true), true);

  // Orange hurts only when standing still
  assert.equal(doesBulletHurtSoul('orange', true), false);
  assert.equal(doesBulletHurtSoul('orange', false), true);

  const bone = { x: 100, y: 100, radius: 4, shape: 'bone' as const, w: 8, h: 40 };
  assert.equal(checkBulletOverlapSoul(bone, 102, 118), true);
  assert.equal(checkBulletOverlapSoul(bone, 112, 118), false);

  const orb = { x: 100, y: 100, radius: 5 };
  assert.equal(checkBulletOverlapSoul(orb, 106, 100), true);
  assert.equal(checkBulletOverlapSoul(orb, 112, 100), false);
});

test('battle and menu linear & 2D grid navigation wrap cleanly across uneven rows', () => {
  // 4-button battle bar (LUTAR, AGIR, ITEM, POUPAR)
  assert.equal(navigateLinearIndex(0, 4, 1), 1);
  assert.equal(navigateLinearIndex(0, 4, -1), 3);
  assert.equal(navigateLinearIndex(3, 4, 1), 0);

  // 2-column grid with 3 items: [0, 1] on row 0, [2] on row 1
  assert.equal(navigateGridIndex(0, 3, 2, 'right'), 1);
  assert.equal(navigateGridIndex(1, 3, 2, 'left'), 0);
  assert.equal(navigateGridIndex(0, 3, 2, 'down'), 2);
  assert.equal(navigateGridIndex(2, 3, 2, 'up'), 0);
  assert.equal(navigateGridIndex(1, 3, 2, 'down'), 1); // no item below col 1 wraps to top of col 1
  assert.equal(navigateGridIndex(2, 3, 2, 'right'), 2); // solo row 1 stays on 2
});

test('chapter outcome classifies pacifist, neutral, and aggressive correctly for Waterfall', () => {
  const wPacifist = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    waterfallCompleted: true,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    undyneOutcome: 'spared' as const,
    killsCount: 0,
  };
  assert.equal(determineChapterOutcome(wPacifist), 'pacifist');

  const wNeutral = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    waterfallCompleted: true,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    undyneOutcome: 'spared' as const,
    killsCount: 2,
  };
  assert.equal(determineChapterOutcome(wNeutral), 'neutral');

  const wAggressive = {
    ...createInitialFlags(),
    snowdinCompleted: true,
    waterfallCompleted: true,
    undyneOutcome: 'killed' as const,
    killsCount: 1,
  };
  assert.equal(determineChapterOutcome(wAggressive), 'aggressive');
});

test('Waterfall items (zack_pasta and old_tutu) heal and equip armor properly', () => {
  const stats = { ...createInitialStats(), maxHp: 40, hp: 5 };
  const inv = ['zack_pasta', 'old_tutu'];

  const pastaRes = useInventoryItem(stats, inv, 0);
  assert.equal(pastaRes.used, true);
  assert.equal(pastaRes.nextStats.hp, 37);
  assert.deepEqual(pastaRes.nextInventory, ['old_tutu']);

  const tutuRes = useInventoryItem(pastaRes.nextStats, pastaRes.nextInventory, 0);
  assert.equal(tutuRes.used, true);
  assert.equal(tutuRes.nextStats.armorId, 'old_tutu');
  assert.deepEqual(tutuRes.nextInventory, ['bandage']);
});

test('Hotland tiles, Act 4 outcomes, Dimensional Box, and Blue & Undyne Date gating evaluate accurately', () => {
  // Hotland & CORE solid vs walkable tiles
  assert.equal(isSolidTile(29), false); // metal floor
  assert.equal(isSolidTile(30), true); // magma pit
  assert.equal(isSolidTile(31), true); // Hotland wall
  assert.equal(isSolidTile(32), false); // grate catwalk
  assert.equal(isSolidTile(33), true); // active laser
  assert.equal(isSolidTile(34), false); // MTT marble
  assert.equal(isSolidTile(35), false); // CORE floor
  assert.equal(isSolidTile(36), true); // CORE wall

  // Blue & Undyne Date strict gating
  const basePacifist = {
    ...createInitialFlags(),
    killsCount: 0,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    undyneOutcome: 'spared' as const,
    rgOutcome: 'spared' as const,
    muffetOutcome: 'spared' as const,
    blueUndyneBond: 1,
  };
  assert.equal(canUnlockBlueUndyneDate(basePacifist), true);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, killsCount: 1 }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, undyneOutcome: 'killed' }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, zackOutcome: 'killed' }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, torielOutcome: 'killed' }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, muffetOutcome: 'killed' }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, rgOutcome: 'killed' }), false);
  assert.equal(canUnlockBlueUndyneDate({ ...basePacifist, blueUndyneBond: 0, alphysDateRecruited: false }), false);

  // Act 4 chapter outcomes
  assert.equal(
    determineChapterOutcome({
      ...basePacifist,
      hotlandCompleted: true,
      mettatonOutcome: 'spared',
    }),
    'pacifist'
  );
  assert.equal(
    determineChapterOutcome({
      ...basePacifist,
      hotlandCompleted: true,
      mettatonOutcome: 'killed',
      killsCount: 1,
    }),
    'aggressive'
  );

  // Dimensional Box swaps
  const invToBox = swapWithDimensionalBox(['glamburger', 'sea_tea'], ['starfait'], 'inv', 0, 8);
  assert.equal(invToBox.moved, true);
  assert.deepEqual(invToBox.nextInventory, ['sea_tea']);
  assert.deepEqual(invToBox.nextBox, ['starfait', 'glamburger']);

  const boxToInv = swapWithDimensionalBox(invToBox.nextInventory, invToBox.nextBox, 'box', 1, 8);
  assert.equal(boxToInv.moved, true);
  assert.deepEqual(boxToInv.nextInventory, ['sea_tea', 'glamburger']);
  assert.deepEqual(boxToInv.nextBox, ['starfait']);
});

test('Act 5 tiles, True Lab eligibility, route classification, and New Home items work properly', () => {
  // True Lab, New Home, Judgement Hall & Surface tiles
  assert.equal(isSolidTile(37), false); // lab tile
  assert.equal(isSolidTile(38), true); // lab wall
  assert.equal(isSolidTile(39), false); // New Home floor
  assert.equal(isSolidTile(40), true); // New Home wall
  assert.equal(isSolidTile(41), false); // Judgement Hall floor
  assert.equal(isSolidTile(42), true); // Judgement pillar
  assert.equal(isSolidTile(43), false); // Coffin floor
  assert.equal(isSolidTile(44), false); // Throne garden floor
  assert.equal(isSolidTile(45), true); // Throne wall
  assert.equal(isSolidTile(46), false); // Barrier floor
  assert.equal(isSolidTile(47), false); // Surface grass
  assert.equal(isSolidTile(48), false); // Sunset path
  assert.equal(isSolidTile(49), true); // Vine block

  const pacifistReady = {
    ...createInitialFlags(),
    killsCount: 0,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    undyneOutcome: 'spared' as const,
    rgOutcome: 'spared' as const,
    muffetOutcome: 'spared' as const,
    mettatonOutcome: 'spared' as const,
    blueUndyneDateDone: true,
    alphysLabVisited: true,
  };
  assert.equal(isEligibleForTrueLab(pacifistReady), true);
  assert.equal(isEligibleForTrueLab({ ...pacifistReady, killsCount: 1 }), false);
  assert.equal(isEligibleForTrueLab({ ...pacifistReady, blueUndyneDateDone: false }), false);

  // 0-kill without True Lab completed remains Neutral!
  assert.equal(classifyAct5Route(pacifistReady), 'neutral');
  // 0-kill with True Lab completed becomes True Pacifist!
  assert.equal(classifyAct5Route({ ...pacifistReady, trueLabCompleted: true }), 'true_pacifist');

  // Single kill NEVER triggers Genocide!
  assert.equal(classifyAct5Route({ ...pacifistReady, killsCount: 1, torielOutcome: 'killed' }), 'neutral');

  // True Genocide requires high kill count and all major bosses (including RG and Muffet) killed
  const genocideFlags = {
    ...createInitialFlags(),
    killsCount: 94,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    hotlandCompleted: true,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'killed' as const,
    rgOutcome: 'killed' as const,
    muffetOutcome: 'killed' as const,
    mettatonOutcome: 'killed' as const,
  };
  assert.equal(classifyAct5Route(genocideFlags), 'genocide');
  // Missing or spared RG / Muffet breaks Genocide and falls back to Neutral
  assert.equal(classifyAct5Route({ ...genocideFlags, rgOutcome: 'none' as const }), 'neutral');
  assert.equal(classifyAct5Route({ ...genocideFlags, rgOutcome: 'spared' as const }), 'neutral');
  assert.equal(classifyAct5Route({ ...genocideFlags, muffetOutcome: 'none' as const }), 'neutral');
  assert.equal(classifyAct5Route({ ...genocideFlags, muffetOutcome: 'spared' as const }), 'neutral');

  // New Home items: Worn Dagger / Heart Locket / Last Dream
  const stats = { ...createInitialStats(), maxHp: 20, hp: 5 };
  const dreamRes = useInventoryItem(stats, ['last_dream', 'worn_dagger', 'heart_locket'], 0);
  assert.equal(dreamRes.used, true);
  assert.equal(dreamRes.nextStats.hp, 20);
  const daggerRes = useInventoryItem(dreamRes.nextStats, dreamRes.nextInventory, 0);
  assert.equal(daggerRes.nextStats.weaponId, 'worn_dagger');
  const locketRes = useInventoryItem(daggerRes.nextStats, daggerRes.nextInventory, 1);
  assert.equal(locketRes.nextStats.armorId, 'heart_locket');
});

test('story route tone and key character trackers classify pacifist, neutral, and genocide accurately', () => {
  const pacifist = {
    ...createInitialFlags(),
    killsCount: 0,
    torielOutcome: 'spared' as const,
    zackOutcome: 'spared' as const,
    undyneOutcome: 'spared' as const,
  };
  assert.equal(getStoryRouteTone(pacifist), 'pacifist');
  assert.deepEqual(getKilledKeyCharacters(pacifist), []);
  assert.deepEqual(getSparedKeyCharacters(pacifist), ['Toriel', 'Zack', 'Undyne']);

  const neutralMixed = {
    ...createInitialFlags(),
    killsCount: 2,
    torielOutcome: 'spared' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'spared' as const,
  };
  assert.equal(getStoryRouteTone(neutralMixed), 'neutral');
  assert.deepEqual(getKilledKeyCharacters(neutralMixed), ['Zack']);
  assert.deepEqual(getSparedKeyCharacters(neutralMixed), ['Toriel', 'Undyne']);

  // Regra nova: Genocida exige as cotas de cada região (20 e 16) e nenhum monstro poupado.
  const genocideSnowdin = {
    ...createInitialFlags(),
    killsCount: 36,
    killsRuins: 20,
    killsSnowdin: 16,
    ruinsCompleted: true,
    snowdinCompleted: true,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
  };
  assert.equal(getStoryRouteTone(genocideSnowdin), 'genocide');
  assert.deepEqual(getKilledKeyCharacters(genocideSnowdin), ['Toriel', 'Zack']);
});

