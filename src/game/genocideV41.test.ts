import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { getEventDialogue } from './data/dialogues';
import { ENEMIES } from './data/enemies';
import { ShatteredtaleEngine } from './engine';
import {
  createUndyingAdaptiveState,
  isUndyingRoundLimitReached,
  MY_LADY_GENOCIDE_DOOR_MESSAGE,
  selectNextUndyingPattern,
  UNDYNE_GENOCIDE_DEATH_LINES,
  UNDYNE_UNDYING_STATS,
} from './genocideBattles';
import { buildHotlandRooms } from './maps/hotlandMaps';
import { buildSnowdinRooms } from './maps/snowdinMaps';
import { buildVilaFdsRooms } from './maps/vilaFdsMaps';
import { buildWaterfallRooms } from './maps/waterfallMaps';
import {
  checkCollisionAt,
  isNpcEvacuatedInGenocide,
  isObjectVisible,
  loadLocalSave,
  writeLocalSave,
} from './rules';
import type { EnemyId, RoomDef, StoryFlags } from './types';

function genoFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: 55,
    sparesCount: 0,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 19,
    ruinsCompleted: true,
    snowdinCompleted: true,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    ...extra,
  };
}

function pacFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: 0,
    sparesCount: 25,
    ruinsCompleted: true,
    snowdinCompleted: true,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    ...extra,
  };
}

function neutralFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: 5,
    sparesCount: 4,
    ruinsCompleted: true,
    snowdinCompleted: true,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    ...extra,
  };
}

function makeEngine(flagsOverride: Partial<StoryFlags> = {}) {
  const eng = new ShatteredtaleEngine(() => {});
  const anyEng = eng as unknown as {
    mode: string;
    roomId: string;
    playerX: number;
    playerY: number;
    facing: 'up' | 'down' | 'left' | 'right';
    flags: StoryFlags;
    stats: { hp: number; maxHp: number; gold: number; xp: number; lv: number };
    inventory: string[];
    dialogueQueue: { text: string }[];
    battle: {
      enemyId: EnemyId;
      enemyHp: number;
      enemyMaxHp: number;
      subPhase: string;
      undying?: boolean;
      undyingState?: ReturnType<typeof createUndyingAdaptiveState> | null;
      messageText: string;
      bullets: unknown[];
      dodgeTimer: number;
      genocideSeqLines?: readonly { text: string }[];
    } | null;
    startBattle: (id: EnemyId, onWin?: string) => void;
    handleBattleAct: (actId: string) => void;
    startDodgePhase: () => void;
    beginEnemyTurn: () => void;
    executeAction: (action: string) => void;
    getNearbyInteractTarget: (room: RoomDef) => { onInteractId: string } | null;
    step: (dt: number) => void;
  };
  anyEng.flags = { ...createInitialFlags(), ...flagsOverride } as StoryFlags;
  return { eng, anyEng };
}

test('V4.1 Part 2: Undyne the Undying enforces hard 15-30 round limit with zero ghost attacks', () => {
  // Test across many seeds and both low-difficulty / high-difficulty RNG paths
  for (let seed = 0; seed < 16; seed++) {
    const state = createUndyingAdaptiveState(seed);
    assert.ok(state.targetRounds >= 15 && state.targetRounds <= 30);
    let rngVal = (seed * 0.17 + 0.05) % 1;
    const rng = () => {
      rngVal = (rngVal * 9301 + 49297) % 233280 / 233280;
      return rngVal;
    };
    let roundsPlayed = 0;
    for (let safety = 0; safety < 40; safety++) {
      if (isUndyingRoundLimitReached(state)) break;
      const sel = selectNextUndyingPattern(state, Math.max(0.05, 1 - safety / 30), rng);
      assert.ok(sel.bullets.length > 0, 'Active round must spawn pattern bullets');
      roundsPlayed += 1;
    }
    assert.ok(
      roundsPlayed >= UNDYNE_UNDYING_STATS.minRounds && roundsPlayed <= UNDYNE_UNDYING_STATS.maxRounds,
      `Seed ${seed}: expected 15..30 rounds, got ${roundsPlayed}`
    );
    // Calling again after cap returns empty bullets & limitReached=true (no ghost attacks!)
    const extra = selectNextUndyingPattern(state, 0.1, rng);
    assert.equal(extra.limitReached, true);
    assert.equal(extra.bullets.length, 0);
    assert.equal(state.round, roundsPlayed, 'state.round must never exceed cap');
  }

  // Test engine transition into undyne_death_seq on reaching round limit (zero extra turns)
  const { anyEng } = makeEngine(genoFlags({ waterfallCompleted: false }));
  anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
  anyEng.battle!.undying = true;
  anyEng.battle!.enemyMaxHp = 23000;
  anyEng.battle!.enemyHp = 12000;
  const st = createUndyingAdaptiveState(0);
  st.round = st.targetRounds; // Already reached limit
  anyEng.battle!.undyingState = st;

  anyEng.beginEnemyTurn();
  assert.equal(anyEng.battle!.subPhase, 'undyne_death_seq');
  assert.equal(anyEng.battle!.bullets.length, 0);
  assert.equal(anyEng.battle!.enemyHp, 0);
  assert.equal(anyEng.battle!.genocideSeqLines?.length, UNDYNE_GENOCIDE_DEATH_LINES.length);
  assert.equal(anyEng.flags.undyneDeathSeqSeen, true);

  // Also test dodge timer ending exactly at the cap transitions cleanly without extra menu turn
  anyEng.battle!.subPhase = 'dodge';
  anyEng.battle!.dodgeTimer = 0.01;
  anyEng.battle!.enemyHp = 9000;
  anyEng.step(0.05);
  assert.equal(anyEng.battle!.subPhase, 'undyne_death_seq');
  assert.equal(anyEng.battle!.bullets.length, 0);
});

test('V4.1 Part 3, 4 & 5: Centralized evacuation hides NPCs from rendering, collision, and interaction', () => {
  const gFlags = genoFlags();
  const pFlags = pacFlags();

  const snowdin = buildSnowdinRooms(gFlags);
  const waterfall = buildWaterfallRooms(gFlags);
  const hotland = buildHotlandRooms(gFlags);
  const vila = buildVilaFdsRooms(gFlags);

  // Hotland vendor evacuated completely (NO invisible vendor selling products!)
  const hotRoom = Object.values(hotland).find((r): r is RoomDef => Boolean(r && r.objects.some((o) => o.id === 'hot_cat_vendor')))!;
  const vendor = hotRoom.objects.find((o) => o.id === 'hot_cat_vendor')!;
  assert.ok(vendor, 'hot_cat_vendor object definition must stay for Pacifist/Neutral');
  assert.equal(isNpcEvacuatedInGenocide(vendor, gFlags), true);
  assert.equal(isObjectVisible(vendor, gFlags), false);
  assert.equal(isObjectVisible(vendor, pFlags), true);

  // Verify collision & interaction ignore evacuated hot_cat_vendor
  assert.equal(checkCollisionAt(hotRoom, gFlags, vendor.x + 2, vendor.y + 2, 12, 12), false);
  const { anyEng } = makeEngine(gFlags);
  anyEng.roomId = hotRoom.id;
  anyEng.playerX = vendor.x;
  anyEng.playerY = vendor.y + vendor.h + 1;
  anyEng.facing = 'up';
  assert.equal(anyEng.getNearbyInteractTarget(hotRoom), null, 'Evacuated Hotland vendor must NOT be interactable');

  // QC shopkeeper evacuated, counter stays lootable!
  const shopRoom = Object.values(snowdin).find((r) => r.objects.some((o) => o.id === 'shopkeeper_npc'))!;
  const qcNpc = shopRoom.objects.find((o) => o.id === 'shopkeeper_npc')!;
  const qcCounter = shopRoom.objects.find((o) => o.id === 'shop_counter')!;
  assert.equal(isObjectVisible(qcNpc, gFlags), false);
  assert.equal(isObjectVisible(qcCounter, gFlags), true);

  // Bratty & Catty evacuated, alley_sign stays lootable!
  const alleyRoom = Object.values(hotland).find((r) => r.objects.some((o) => o.id === 'alley_bratty_npc'))!;
  assert.equal(isObjectVisible(alleyRoom.objects.find((o) => o.id === 'alley_bratty_npc')!, gFlags), false);
  assert.equal(isObjectVisible(alleyRoom.objects.find((o) => o.id === 'alley_catty_npc')!, gFlags), false);
  assert.equal(isObjectVisible(alleyRoom.objects.find((o) => o.id === 'alley_sign')!, gFlags), true);

  // Temmie Village: ONLY temmie_village_shop_npc remains visible & interactable!
  const temmieRoom = waterfall.waterfall_temmie_village!;
  const temmieIds = temmieRoom.objects
    .filter((o) => o.id.startsWith('temmie_') && o.id.endsWith('_npc'))
    .map((o) => ({ id: o.id, vis: isObjectVisible(o, gFlags) }));
  assert.deepEqual(
    temmieIds.filter((t) => t.vis).map((t) => t.id),
    ['temmie_village_shop_npc']
  );
  const temmieShopDialogue = getEventDialogue('talk_temmie_shop', gFlags);
  assert.match(temmieShopDialogue[0].text, /assustadora/i);
  assert.ok(temmieShopDialogue[0].choices?.some((c) => c.triggerAction === 'buy_temmie_flakes'));
  assert.equal(temmieShopDialogue[0].choices?.some((c) => c.label.includes('FACULDADI')), false);

  // Intentional exceptions remain accessible in Genocide
  const gersonRoom = Object.values(waterfall).find((r) => r.objects.some((o) => o.id === 'gerson_elder_npc'))!;
  assert.equal(isObjectVisible(gersonRoom.objects.find((o) => o.id === 'gerson_elder_npc')!, gFlags), true);
  const kidRoom = Object.values(waterfall).find((r) => r.objects.some((o) => o.id === 'kid_caverns_npc'))!;
  assert.equal(isObjectVisible(kidRoom.objects.find((o) => o.id === 'kid_caverns_npc')!, gFlags), true);
  const resortRoom = Object.values(hotland).find((r) => r.objects.some((o) => o.id === 'resort_cashier_npc'))!;
  assert.equal(isObjectVisible(resortRoom.objects.find((o) => o.id === 'resort_cashier_npc')!, gFlags), true);
  assert.equal(isObjectVisible(resortRoom.objects.find((o) => o.id === 'resort_guest_npc')!, gFlags), false);
  assert.equal(isObjectVisible(resortRoom.objects.find((o) => o.id === 'resort_bellhop')!, gFlags), false);

  // My Lady remains strictly protected in Genocide
  const myLadyDoor = vila.vila_fds!.doors.find((d) => d.targetRoom === 'mylady_living')!;
  assert.ok(myLadyDoor.requiredFlag);
  assert.equal(myLadyDoor.lockedMessage, MY_LADY_GENOCIDE_DOOR_MESSAGE);
  assert.equal(vila.mylady_living!.objects.some((o) => o.id === 'mylady_npc_main'), false);
});

test('V4.1 Part 6: Burgerpants offers ALL 5 products free (0G) & infinite in Genocide, untouched in Pacifist/Neutral', () => {
  const actions = [
    ['purchase_glamburger', 'glamburger', 60],
    ['purchase_starfait', 'starfait', 65],
    ['purchase_legendary_hero', 'legendary_hero', 90],
    ['purchase_empty_gun', 'empty_gun', 85],
    ['purchase_cowboy_hat', 'cowboy_hat', 85],
  ] as const;

  const genoDialogue = getEventDialogue('talk_burgerpants_shop', genoFlags());
  const genoChoices = genoDialogue[genoDialogue.length - 1].choices!;
  assert.equal(genoChoices.length, 6, 'All 5 products + Sair');
  for (const [, ,] of actions) {
    assert.ok(genoChoices.slice(0, 5).every((c) => c.label.includes('0G') && c.label.includes('Ilimitado')));
  }

  // Buy at 0G repeatedly including Legendary Hero x3 and all other 4 products
  const { anyEng } = makeEngine(genoFlags());
  anyEng.stats.gold = 0;
  anyEng.inventory = [];
  anyEng.executeAction('purchase_legendary_hero');
  anyEng.executeAction('purchase_legendary_hero');
  anyEng.executeAction('purchase_legendary_hero');
  anyEng.executeAction('purchase_glamburger');
  anyEng.executeAction('purchase_starfait');
  anyEng.executeAction('purchase_empty_gun');
  anyEng.executeAction('purchase_cowboy_hat');
  anyEng.executeAction('purchase_legendary_hero');
  assert.equal(anyEng.inventory.length, 8);
  assert.equal(anyEng.inventory.filter((id) => id === 'legendary_hero').length, 4);
  assert.equal(anyEng.stats.gold, 0, 'Gold must never be deducted on Genocide Burgerpants');

  // Full inventory check: does NOT lose items or consume gold, informs player
  anyEng.executeAction('purchase_legendary_hero');
  assert.equal(anyEng.inventory.length, 8);
  assert.match(anyEng.dialogueQueue[0].text, /inventário está cheio/i);

  // Free 1 slot -> can immediately buy again infinitely!
  anyEng.inventory.pop();
  anyEng.executeAction('purchase_glamburger');
  assert.equal(anyEng.inventory.length, 8);
  assert.equal(anyEng.inventory[7], 'glamburger');

  // Pacifist & Neutral keep exact original prices and block at 0G
  for (const f of [pacFlags(), neutralFlags()]) {
    const dlg = getEventDialogue('talk_burgerpants_shop', f);
    const ch = dlg[dlg.length - 1].choices!;
    assert.ok(ch[0].label.includes('60G'));
    assert.ok(ch[2].label.includes('90G'));
    const eng2 = makeEngine(f).anyEng;
    eng2.stats.gold = 0;
    eng2.inventory = [];
    eng2.executeAction('purchase_legendary_hero');
    assert.equal(eng2.inventory.length, 0, 'Non-Genocide must block purchase with 0G');
    eng2.stats.gold = 100;
    eng2.executeAction('purchase_legendary_hero');
    assert.equal(eng2.inventory.length, 1);
    assert.equal(eng2.stats.gold, 10, 'Non-Genocide must deduct 90G');
  }
});

test('V4.1 Part 7: CHECK displays accurate Genocide stats for Toriel and both Undyne phases', () => {
  // Toriel Genocide
  const tEng = makeEngine(genoFlags({ torielOutcome: 'none', zackOutcome: 'none', ruinsCompleted: false, snowdinCompleted: false, killsRuins: 20, killsSnowdin: 0, killsWaterfall: 0, killsCount: 20 })).anyEng;
  tEng.startBattle('toriel_boss', 'toriel_complete');
  tEng.handleBattleAct('check');
  assert.match(tEng.battle!.messageText, /HP 340 ATK 9 DEF 3/);

  // Toriel Pacifist untouched
  const tpEng = makeEngine(pacFlags({ torielOutcome: 'none', ruinsCompleted: false, snowdinCompleted: false })).anyEng;
  tpEng.startBattle('toriel_boss', 'toriel_complete');
  tpEng.handleBattleAct('check');
  assert.equal(tpEng.battle!.messageText, ENEMIES.toriel_boss.checkText);

  // Undyne Phase 1 & Undying Phase 2 Genocide
  const uEng = makeEngine(genoFlags({ waterfallCompleted: false })).anyEng;
  uEng.startBattle('undyne_boss', 'undyne_boss_complete');
  uEng.handleBattleAct('check');
  assert.match(uEng.battle!.messageText, /HP 380 ATK 13 DEF 7/);

  uEng.battle!.undying = true;
  uEng.handleBattleAct('check');
  assert.match(uEng.battle!.messageText, /HP 23\.000 ATK 12 DEF 5/);
});

test('V4.1 Part 8 & 10: QC & Alley loot protect against full inventory & survive save/load without restoring evacuated NPCs', () => {
  const { anyEng } = makeEngine(genoFlags());
  anyEng.inventory = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']; // 8/8 full
  anyEng.executeAction('loot_qc_nice_cream');
  assert.equal(anyEng.flags.genoShopQcItemsTaken, '', 'Full inventory must NOT mark loot item taken');
  assert.match(anyEng.dialogueQueue[0].text, /inventário está cheio/i);

  // Free space -> loot once, duplicate blocked
  anyEng.inventory.pop();
  anyEng.executeAction('loot_qc_nice_cream');
  anyEng.executeAction('loot_qc_nice_cream');
  assert.equal(anyEng.inventory.filter((x) => x === 'nice_cream').length, 1);
  assert.equal(anyEng.flags.genoShopQcItemsTaken, 'nice_cream');

  // Save & load roundtrip preserves evacuated Genocide state
  const store = new Map<string, string>();
  const origWin = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    },
  };
  let loaded: ReturnType<typeof loadLocalSave> = null;
  try {
    writeLocalSave({
      version: 1,
      savedAtIso: '2026-12-20T21:15:00.000Z',
      roomId: 'waterfall_temmie_village',
      x: 160,
      y: 120,
      facing: 'up',
      playTimeSeconds: 1200,
      inventory: ['legendary_hero', 'nice_cream'],
      stats: { name: 'Frisk', lv: 15, xp: 9000, hp: 76, maxHp: 76, baseAtk: 30, baseDef: 12, gold: 0, weaponId: 'empty_gun', armorId: 'cowboy_hat' },
      flags: anyEng.flags,
    });
    loaded = loadLocalSave();
  } finally {
    (globalThis as { window?: unknown }).window = origWin;
  }
  assert.ok(loaded);
  assert.equal(loaded.flags.genoShopQcItemsTaken, 'nice_cream');
  const wfRooms = buildWaterfallRooms(loaded.flags);
  const artist = wfRooms.waterfall_temmie_village!.objects.find((o) => o.id === 'temmie_artist_npc')!;
  const shop = wfRooms.waterfall_temmie_village!.objects.find((o) => o.id === 'temmie_village_shop_npc')!;
  assert.equal(isObjectVisible(artist, loaded.flags), false);
  assert.equal(isObjectVisible(shop, loaded.flags), true);
});
