import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, SAVE_STORAGE_KEY } from './constants';
import { ENEMIES } from './data/enemies';
import { ShatteredtaleEngine } from './engine';
import {
  applyUndyingDamageMultiplier,
  createUndyingAdaptiveState,
  UNDYNE_UNDYING_STATS,
} from './genocideBattles';
import { calculateFightDamage } from './rules';
import {
  getSlotStorageKey,
  loadSaveSlot,
  setActiveSaveSlot,
  writeSaveSlot,
  type SaveSlotId,
} from './storyMemory';
import type { BattleBullet, EnemyId, PlayerStats, SaveData, StoryFlags } from './types';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
  };
}

function withMockLocalStorage(fn: () => void) {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const mockStorage = createMemoryStorage();
  (globalThis as { window?: unknown }).window = {
    localStorage: mockStorage,
    dispatchEvent: () => true,
    setInterval: () => 0,
    clearInterval: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
  };
  try {
    fn();
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
}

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

function neutralFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
  return {
    ...createInitialFlags(),
    killsCount: 4,
    sparesCount: 6,
    ruinsCompleted: true,
    snowdinCompleted: true,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    ...extra,
  };
}

function pacifistFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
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

function makeBaseStats(overrides: Partial<PlayerStats> = {}): PlayerStats {
  return {
    name: 'FRISK',
    lv: 10,
    hp: 60,
    maxHp: 60,
    baseAtk: 18,
    baseDef: 10,
    xp: 2400,
    gold: 350,
    weaponId: 'ballet_shoes',
    armorId: 'old_tutu',
    ...overrides,
  };
}

function makeSave(
  slotId: SaveSlotId,
  flags: StoryFlags,
  overrides: Partial<SaveData> = {}
): SaveData {
  return {
    version: 3,
    slotId,
    roomId: 'waterfall_undyne_peak',
    x: 160,
    y: 120,
    facing: 'right',
    stats: makeBaseStats(),
    inventory: ['cinnabun', 'snowman_piece', 'astronaut_food'],
    dimensionalBox: ['glamburger'],
    flags: { ...flags },
    playTimeSeconds: 1842,
    savedAtIso: '2026-12-20T12:00:00.000Z',
    ...overrides,
  };
}

type AnyEngine = {
  mode: string;
  activeSlot: SaveSlotId;
  roomId: string;
  playerX: number;
  playerY: number;
  inventory: string[];
  flags: StoryFlags;
  stats: PlayerStats;
  battle: {
    enemyId: EnemyId;
    enemyHp: number;
    enemyMaxHp: number;
    subPhase: string;
    mood: string;
    mainIdx: number;
    subIdx: number;
    undying?: boolean;
    undyingState?: ReturnType<typeof createUndyingAdaptiveState> | null;
    enemySpeech: string;
    flavorText: string;
    targetCursor: number;
    lastDamage: number;
    slashTimer: number;
    transformTimer?: number;
    dodgeTimer: number;
    invulnTimer: number;
    soulX: number;
    soulY: number;
    soulMode: string;
    bullets: BattleBullet[];
    postSpeechToMenu?: boolean;
  } | null;
  startBattle: (id: EnemyId, onWin?: string) => void;
  beginEnemyTurn: () => void;
  resolveBattleVictory: (outcome: 'spared' | 'killed') => void;
  concludeUndyingBattle: () => void;
  switchSaveSlot: (slot: SaveSlotId) => boolean;
  continueGame: () => boolean;
  retryAfterGameOver: () => void;
  step: (dt: number) => void;
  triggerTouchButton: (btn: string) => void;
};

function makeEngine(flags: StoryFlags, stats: PlayerStats = makeBaseStats()) {
  const eng = new ShatteredtaleEngine(() => {});
  const anyEng = eng as unknown as AnyEngine;
  anyEng.flags = { ...flags };
  anyEng.stats = { ...stats };
  return { eng, anyEng };
}

function triggerLethalHitOnSoul(eng: ShatteredtaleEngine, anyEng: AnyEngine) {
  const b = anyEng.battle!;
  b.subPhase = 'dodge';
  b.dodgeTimer = 5.0;
  b.invulnTimer = 0;
  b.soulX = 160;
  b.soulY = 146;
  b.bullets = [
    {
      kind: 'spear',
      x: 160,
      y: 146,
      vx: 0,
      vy: 0,
      delay: 0,
      radius: 12,
      damage: 999,
      age: 0.1,
      maxAge: 5.0,
      color: '#58f2ff',
    },
  ];
  eng.step(1 / 60);
}

function stepSeconds(eng: ShatteredtaleEngine, seconds: number, dt = 1 / 60) {
  const n = Math.ceil(seconds / dt);
  for (let i = 0; i < n; i++) eng.step(dt);
}

function performPlayerAttack(eng: ShatteredtaleEngine, anyEng: AnyEngine, cursor = 0.5) {
  const b = anyEng.battle!;
  assert.equal(b.subPhase, 'menu');
  b.mainIdx = 0; // FIGHT
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  assert.equal(b.subPhase, 'fight_target');
  b.targetCursor = cursor;
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  assert.equal(b.subPhase, 'fight_anim');
}

test('Undyne smart retry: initial flag is false and independent from undyingSeen', () => {
  const init = createInitialFlags();
  assert.equal(init.undyneUndyingDeathRegistered, false);
  assert.equal(init.undyingSeen, false);
});

test('Undyne smart retry: first attempt runs Phase 1 normally, dying in Phase 1 does NOT register flag', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');
    const flags = genoFlags({ undyingSeen: false, undyneUndyingDeathRegistered: false });
    writeSaveSlot('slot_1', makeSave('slot_1', flags));
    const { eng, anyEng } = makeEngine(flags);

    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    assert.equal(anyEng.battle!.subPhase, 'menu');
    assert.equal(anyEng.battle!.enemySpeech, '');
    assert.equal(Boolean(anyEng.battle!.undying), false);
    assert.equal(anyEng.battle!.enemyMaxHp, ENEMIES.undyne_boss.maxHp);

    // First attack deals NORMAL damage (not instant-kill)
    performPlayerAttack(eng, anyEng, 0.5);
    assert.ok(anyEng.battle!.lastDamage > 0 && anyEng.battle!.lastDamage < ENEMIES.undyne_boss.maxHp);
    assert.ok(anyEng.battle!.enemyHp > 0);

    // Die in Phase 1
    triggerLethalHitOnSoul(eng, anyEng);
    assert.equal(anyEng.mode, 'gameover');
    assert.equal(anyEng.flags.undyneUndyingDeathRegistered, false);
    assert.equal(loadSaveSlot('slot_1')!.flags.undyneUndyingDeathRegistered, false);
  });
});

test('Undyne smart retry: full flow — Phase 2 death persists to active slot only, retry kills P1 in 1 hit, P2 intact, victory clears flag', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');
    const gFlags = genoFlags({ undyingSeen: false, undyneUndyingDeathRegistered: false });
    const slot1Save = makeSave('slot_1', gFlags, { roomId: 'waterfall_undyne_peak', x: 142, y: 98 });
    const slot2Save = makeSave('slot_2', pacifistFlags({ undyneUndyingDeathRegistered: false }), {
      roomId: 'snowdin_town',
      inventory: ['nice_cream'],
    });
    const slot3Save = makeSave('slot_3', neutralFlags({ undyneUndyingDeathRegistered: false }), {
      roomId: 'ruins_entrance',
      inventory: ['pie'],
    });
    writeSaveSlot('slot_1', slot1Save);
    writeSaveSlot('slot_2', slot2Save);
    writeSaveSlot('slot_3', slot3Save);

    const slot2Before = (globalThis as { window: { localStorage: Storage } }).window.localStorage.getItem(
      getSlotStorageKey('slot_2')
    );
    const slot3Before = (globalThis as { window: { localStorage: Storage } }).window.localStorage.getItem(
      getSlotStorageKey('slot_3')
    );

    const { eng, anyEng } = makeEngine(gFlags);
    anyEng.switchSaveSlot('slot_1');

    // Start battle and simulate reaching Phase 2 (Undyne the Undying)
    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    anyEng.battle!.undying = true;
    anyEng.battle!.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
    anyEng.battle!.enemyHp = UNDYNE_UNDYING_STATS.maxHp;
    anyEng.flags.undyingSeen = true;

    // Die in Phase 2
    triggerLethalHitOnSoul(eng, anyEng);
    assert.equal(anyEng.mode, 'gameover');
    assert.equal(anyEng.flags.undyneUndyingDeathRegistered, true);

    // Active save slot updated while preserving all player data
    const saved1AfterDeath = loadSaveSlot('slot_1')!;
    assert.equal(saved1AfterDeath.flags.undyneUndyingDeathRegistered, true);
    assert.equal(saved1AfterDeath.roomId, 'waterfall_undyne_peak');
    assert.equal(saved1AfterDeath.x, 142);
    assert.equal(saved1AfterDeath.y, 98);
    assert.deepEqual(saved1AfterDeath.inventory, ['cinnabun', 'snowman_piece', 'astronaut_food']);
    assert.equal(saved1AfterDeath.stats.gold, 350);
    assert.equal(saved1AfterDeath.stats.hp, 60);
    assert.equal(saved1AfterDeath.playTimeSeconds, 1842);

    // Other save slots completely untouched
    const slot2After = (globalThis as { window: { localStorage: Storage } }).window.localStorage.getItem(
      getSlotStorageKey('slot_2')
    );
    const slot3After = (globalThis as { window: { localStorage: Storage } }).window.localStorage.getItem(
      getSlotStorageKey('slot_3')
    );
    assert.equal(slot2After, slot2Before);
    assert.equal(slot3After, slot3Before);

    // Retry after Game Over reloads checkpoint and preserves flag
    anyEng.retryAfterGameOver();
    assert.equal(anyEng.mode, 'overworld');
    assert.equal(anyEng.flags.undyneUndyingDeathRegistered, true);
    assert.equal(anyEng.stats.hp, 60);
    assert.deepEqual(anyEng.inventory, ['cinnabun', 'snowman_piece', 'astronaut_food']);

    // Simulated browser reload: fresh engine continues from active slot
    const reloaded = makeEngine(createInitialFlags());
    assert.equal(reloaded.anyEng.continueGame(), true);
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, true);

    // Start second attempt against Undyne Genocide
    reloaded.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    assert.equal(Boolean(reloaded.anyEng.battle!.undying), false, 'Retry must still start in Phase 1');
    assert.equal(reloaded.anyEng.battle!.subPhase, 'enemy_speech');
    assert.equal(reloaded.anyEng.battle!.enemySpeech, 'Vamos logo com isso!');
    assert.equal(reloaded.anyEng.battle!.postSpeechToMenu, true);

    // Advance speech bubble -> lands on battle menu
    reloaded.eng.triggerTouchButton('confirm');
    reloaded.eng.step(1 / 60);
    assert.equal(reloaded.anyEng.battle!.subPhase, 'menu');
    assert.equal(reloaded.anyEng.battle!.postSpeechToMenu, false);

    // Dying in Phase 1 AFTER retry is unlocked must KEEP retry flag active
    triggerLethalHitOnSoul(reloaded.eng, reloaded.anyEng);
    assert.equal(reloaded.anyEng.mode, 'gameover');
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, true);
    assert.equal(loadSaveSlot('slot_1')!.flags.undyneUndyingDeathRegistered, true);

    // Retry again, start Undyne, advance intro speech, land FIRST attack
    reloaded.anyEng.retryAfterGameOver();
    reloaded.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    reloaded.eng.triggerTouchButton('confirm');
    reloaded.eng.step(1 / 60);
    assert.equal(reloaded.anyEng.battle!.subPhase, 'menu');

    const p1HpBeforeHit = reloaded.anyEng.battle!.enemyHp;
    performPlayerAttack(reloaded.eng, reloaded.anyEng, 0.2);
    assert.equal(reloaded.anyEng.battle!.lastDamage, p1HpBeforeHit, 'First attack must defeat Phase 1 instantly');
    assert.equal(reloaded.anyEng.battle!.enemyHp, 0);

    // Wait for slash anim -> enters normal transform sequence
    stepSeconds(reloaded.eng, 0.6);
    assert.equal(reloaded.anyEng.battle!.subPhase, 'transform');
    assert.equal(Boolean(reloaded.anyEng.battle!.undying), false);
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, true, 'Flag stays active during transform');

    // Complete 6s transformation -> Phase 2 spawns intact (23000 HP, ATK 12, DEF 5)
    stepSeconds(reloaded.eng, 6.2);
    assert.equal(reloaded.anyEng.battle!.subPhase, 'menu');
    assert.equal(reloaded.anyEng.battle!.undying, true);
    assert.equal(reloaded.anyEng.battle!.enemyMaxHp, UNDYNE_UNDYING_STATS.maxHp);
    assert.equal(reloaded.anyEng.battle!.enemyHp, UNDYNE_UNDYING_STATS.maxHp);
    assert.equal(reloaded.anyEng.flags.undyingSeen, true);
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, true);

    // Attacking Phase 2 MUST apply the 21x Undying rule (and NOT Phase 1's instant kill!)
    performPlayerAttack(reloaded.eng, reloaded.anyEng, 0.5);
    const actualAccuracy = Math.max(
      0.05,
      1 - Math.abs(reloaded.anyEng.battle!.targetCursor - 0.5) * 2
    );
    const baseExpectedDmg = calculateFightDamage(
      reloaded.anyEng.stats,
      UNDYNE_UNDYING_STATS.def,
      actualAccuracy
    );
    const expectedDmg = applyUndyingDamageMultiplier(baseExpectedDmg);
    assert.ok(baseExpectedDmg * 21 >= 600, `Expected base ${baseExpectedDmg} * 21 >= 600`);
    assert.equal(expectedDmg, baseExpectedDmg * 21);
    assert.equal(reloaded.anyEng.battle!.lastDamage, expectedDmg);
    assert.equal(reloaded.anyEng.battle!.enemyHp, UNDYNE_UNDYING_STATS.maxHp - expectedDmg);
    assert.ok(reloaded.anyEng.battle!.enemyHp > 20000);
    // Advancing fight_anim must NEVER re-apply the multiplier
    stepSeconds(reloaded.eng, 0.3);
    assert.equal(reloaded.anyEng.battle!.lastDamage, expectedDmg);
    assert.equal(reloaded.anyEng.battle!.enemyHp, UNDYNE_UNDYING_STATS.maxHp - expectedDmg);

    // Dying AGAIN in Phase 2 keeps retry flag registered
    triggerLethalHitOnSoul(reloaded.eng, reloaded.anyEng);
    assert.equal(reloaded.anyEng.mode, 'gameover');
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, true);
    assert.equal(loadSaveSlot('slot_1')!.flags.undyneUndyingDeathRegistered, true);

    // Definitive victory clears retry flag while preserving undyingSeen & undyneOutcome
    reloaded.anyEng.retryAfterGameOver();
    reloaded.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    reloaded.anyEng.battle!.undying = true;
    reloaded.anyEng.battle!.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
    reloaded.anyEng.flags.undyingSeen = true;
    reloaded.anyEng.concludeUndyingBattle();
    assert.equal(reloaded.anyEng.battle!.subPhase, 'undyne_death_seq');
    reloaded.anyEng.resolveBattleVictory('killed');
    assert.equal(reloaded.anyEng.flags.undyneUndyingDeathRegistered, false);
    assert.equal(reloaded.anyEng.flags.undyingSeen, true);
    assert.equal(reloaded.anyEng.flags.undyneDeathSeqSeen, true);
    assert.equal(reloaded.anyEng.flags.undyneOutcome, 'killed');
    assert.equal(loadSaveSlot('slot_1')!.flags.undyneUndyingDeathRegistered, false);
    assert.ok(
      (globalThis as { window: { localStorage: Storage } }).window.localStorage.getItem(SAVE_STORAGE_KEY) !== null
    );
  });
});

test('Undyne smart retry: slot_2 isolation keeps slot_1 and slot_3 untouched', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_2');
    writeSaveSlot('slot_1', makeSave('slot_1', genoFlags({ undyneUndyingDeathRegistered: false })));
    writeSaveSlot('slot_2', makeSave('slot_2', genoFlags({ undyneUndyingDeathRegistered: false })));
    writeSaveSlot('slot_3', makeSave('slot_3', genoFlags({ undyneUndyingDeathRegistered: false })));

    const storage = (globalThis as { window: { localStorage: Storage } }).window.localStorage;
    const s1Before = storage.getItem(getSlotStorageKey('slot_1'));
    const s3Before = storage.getItem(getSlotStorageKey('slot_3'));

    const { eng, anyEng } = makeEngine(genoFlags());
    anyEng.switchSaveSlot('slot_2');
    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    anyEng.battle!.undying = true;
    anyEng.battle!.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
    anyEng.battle!.enemyHp = UNDYNE_UNDYING_STATS.maxHp;

    triggerLethalHitOnSoul(eng, anyEng);
    assert.equal(loadSaveSlot('slot_2')!.flags.undyneUndyingDeathRegistered, true);
    assert.equal(storage.getItem(getSlotStorageKey('slot_1')), s1Before);
    assert.equal(storage.getItem(getSlotStorageKey('slot_3')), s3Before);
  });
});

test('Undyne smart retry: Neutral, Pacifist, and other bosses are completely unaffected', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');

    // Neutral Undyne: even if flag were somehow set, no special line, no instant kill, no death registration
    const nFlags = neutralFlags({ undyneUndyingDeathRegistered: true });
    writeSaveSlot('slot_1', makeSave('slot_1', nFlags));
    const neut = makeEngine(nFlags);
    neut.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    assert.equal(neut.anyEng.battle!.subPhase, 'menu');
    assert.equal(neut.anyEng.battle!.enemySpeech, '');
    performPlayerAttack(neut.eng, neut.anyEng, 0.5);
    assert.ok(neut.anyEng.battle!.enemyHp > 0, 'Neutral Undyne must not be instant-killed');

    // Pacifist Undyne: completely unaffected
    const pFlags = pacifistFlags({ undyneUndyingDeathRegistered: true });
    const pac = makeEngine(pFlags);
    pac.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    assert.equal(pac.anyEng.battle!.subPhase, 'menu');
    assert.equal(pac.anyEng.battle!.enemySpeech, '');
    performPlayerAttack(pac.eng, pac.anyEng, 0.5);
    assert.ok(pac.anyEng.battle!.enemyHp > 0, 'Pacifist Undyne must not be instant-killed');

    // Other boss in Genocide (e.g., muffet_boss): dying never sets flag, and existing flag never instant-kills
    const gFlags = genoFlags({ undyneUndyingDeathRegistered: false });
    writeSaveSlot('slot_1', makeSave('slot_1', gFlags));
    const other = makeEngine(gFlags);
    other.anyEng.startBattle('muffet_boss', 'muffet_complete');
    triggerLethalHitOnSoul(other.eng, other.anyEng);
    assert.equal(other.anyEng.mode, 'gameover');
    assert.equal(other.anyEng.flags.undyneUndyingDeathRegistered, false);

    const otherWithFlag = makeEngine(genoFlags({ undyneUndyingDeathRegistered: true }));
    otherWithFlag.anyEng.startBattle('muffet_boss', 'muffet_complete');
    assert.equal(otherWithFlag.anyEng.battle!.subPhase, 'menu');
    assert.equal(otherWithFlag.anyEng.battle!.enemySpeech, '');
    performPlayerAttack(otherWithFlag.eng, otherWithFlag.anyEng, 0.5);
    assert.ok(otherWithFlag.anyEng.battle!.enemyHp > 0, 'Other bosses must never inherit Undyne instant-kill');
  });
});

test('Undyne smart retry: ACT before attacking on retry keeps special speech line', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');
    const gFlags = genoFlags({ undyneUndyingDeathRegistered: true });
    const { eng, anyEng } = makeEngine(gFlags);

    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
    assert.equal(anyEng.battle!.subPhase, 'menu');

    anyEng.beginEnemyTurn();
    assert.equal(anyEng.battle!.subPhase, 'enemy_speech');
    assert.equal(anyEng.battle!.enemySpeech, 'Vamos logo com isso!');
  });
});

test('Undyne smart retry: undyingSeen alone NEVER unlocks retry', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');
    const gFlags = genoFlags({ undyingSeen: true, undyneUndyingDeathRegistered: false });
    const { eng, anyEng } = makeEngine(gFlags);

    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    assert.equal(anyEng.battle!.subPhase, 'menu');
    assert.equal(anyEng.battle!.enemySpeech, '');
    performPlayerAttack(eng, anyEng, 0.5);
    assert.ok(anyEng.battle!.enemyHp > 0, 'undyingSeen alone must not trigger instant kill');
  });
});

test('Undyne the Undying 21x damage rule: exact table and 600-666 floor', () => {
  // Below 600 after x21 -> random integer in [600, 666]
  for (const low of [10, 20, 28]) {
    assert.equal(applyUndyingDamageMultiplier(low, () => 0), 600);
    assert.equal(applyUndyingDamageMultiplier(low, () => 0.5), 633);
    assert.equal(applyUndyingDamageMultiplier(low, () => 0.999999), 666);
    assert.equal(applyUndyingDamageMultiplier(low, () => 1), 666);
    for (let i = 0; i < 40; i++) {
      const val = applyUndyingDamageMultiplier(low);
      assert.ok(Number.isInteger(val) && val >= 600 && val <= 666, `low=${low} -> ${val}`);
    }
  }

  // At or above 600 after x21 -> exact base * 21 (never replaced by 600-666)
  const exactCases: Array<[number, number]> = [
    [29, 609],
    [30, 630],
    [40, 840],
    [50, 1050],
    [66, 1386],
    [70, 1470],
    [100, 2100],
  ];
  for (const [base, expected] of exactCases) {
    assert.equal(applyUndyingDamageMultiplier(base, () => 0), expected, `base=${base} rng=0`);
    assert.equal(applyUndyingDamageMultiplier(base, () => 0.99), expected, `base=${base} rng=0.99`);
  }
});

test('Undyne the Undying 21x damage rule: engine integration, single application, no leak to other targets', () => {
  withMockLocalStorage(() => {
    setActiveSaveSlot('slot_1');
    const gFlags = genoFlags({ undyingSeen: false, undyneUndyingDeathRegistered: false });

    // Case A: Exact 66 base damage -> 1386 applied and displayed (23000 -> 21614)
    // Choose stats/weapon where baseDmg at targetCursor ~0.524 is 66 (atk - 2 = 30 -> round(30*2.2) = 66)
    const exact66Stats = makeBaseStats({
      baseAtk: 32,
      weaponId: 'none',
    });
    const { eng, anyEng } = makeEngine(gFlags, exact66Stats);
    anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    anyEng.battle!.undying = true;
    anyEng.battle!.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
    anyEng.battle!.enemyHp = UNDYNE_UNDYING_STATS.maxHp;

    performPlayerAttack(eng, anyEng, 0.5);
    const acc = Math.max(0.05, 1 - Math.abs(anyEng.battle!.targetCursor - 0.5) * 2);
    const base = calculateFightDamage(anyEng.stats, UNDYNE_UNDYING_STATS.def, acc);
    assert.equal(base, 66, `Expected normal damage 66, got ${base}`);
    assert.equal(anyEng.battle!.lastDamage, 1386);
    assert.equal(anyEng.battle!.enemyHp, 23000 - 1386);

    // Ensure fight_anim completes cleanly without multiplying again
    stepSeconds(eng, 0.6);
    assert.equal(anyEng.battle!.lastDamage, 1386);
    assert.equal(anyEng.battle!.enemyHp, 23000 - 1386);
    if (anyEng.battle!.subPhase === 'enemy_speech') {
      eng.triggerTouchButton('confirm');
      eng.step(1 / 60);
    }
    assert.equal(anyEng.battle!.subPhase, 'dodge');
    // Undyne's own spear damage to the player stays at ATK 12 (never x21!)
    assert.ok(
      anyEng.battle!.bullets.length > 0 && anyEng.battle!.bullets.every((bl) => bl.damage === 12),
      'Undyne Phase 2 bullet damage must stay at 12, never x21'
    );

    // Case B: Low base damage in Phase 2 -> clamped to random [600, 666]
    const lowStats = makeBaseStats({ baseAtk: 12, weaponId: 'none' });
    const lowEng = makeEngine(gFlags, lowStats);
    lowEng.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    lowEng.anyEng.battle!.undying = true;
    lowEng.anyEng.battle!.enemyMaxHp = UNDYNE_UNDYING_STATS.maxHp;
    lowEng.anyEng.battle!.enemyHp = UNDYNE_UNDYING_STATS.maxHp;
    performPlayerAttack(lowEng.eng, lowEng.anyEng, 0.1);
    const lowAcc = Math.max(0.05, 1 - Math.abs(lowEng.anyEng.battle!.targetCursor - 0.5) * 2);
    const lowBase = calculateFightDamage(lowEng.anyEng.stats, UNDYNE_UNDYING_STATS.def, lowAcc);
    assert.ok(lowBase * 21 < 600, `Expected lowBase ${lowBase} * 21 < 600`);
    assert.ok(
      lowEng.anyEng.battle!.lastDamage >= 600 && lowEng.anyEng.battle!.lastDamage <= 666,
      `Expected [600, 666], got ${lowEng.anyEng.battle!.lastDamage}`
    );
    assert.equal(
      lowEng.anyEng.battle!.enemyHp,
      UNDYNE_UNDYING_STATS.maxHp - lowEng.anyEng.battle!.lastDamage
    );

    // Case C: Lethal blow in Phase 2 clamps HP to 0 (no negative HP) and enters undyne_death_seq
    anyEng.battle!.subPhase = 'menu';
    anyEng.battle!.enemyHp = 500;
    performPlayerAttack(eng, anyEng, 0.5);
    assert.equal(anyEng.battle!.lastDamage, 1386);
    assert.equal(anyEng.battle!.enemyHp, 0);
    stepSeconds(eng, 0.6);
    assert.equal(anyEng.battle!.subPhase, 'undyne_death_seq');

    // Case D: Phase 1 Undyne does NOT get x21
    const p1 = makeEngine(gFlags, exact66Stats);
    p1.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    performPlayerAttack(p1.eng, p1.anyEng, 0.5);
    const p1Acc = Math.max(0.05, 1 - Math.abs(p1.anyEng.battle!.targetCursor - 0.5) * 2);
    const p1Expected = calculateFightDamage(p1.anyEng.stats, ENEMIES.undyne_boss.def, p1Acc);
    assert.equal(p1.anyEng.battle!.lastDamage, p1Expected);
    assert.ok(p1.anyEng.battle!.lastDamage < 200);

    // Case E: Neutral & Pacifist Undyne and other Genocide bosses do NOT get x21
    const neut = makeEngine(neutralFlags(), exact66Stats);
    neut.anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
    neut.anyEng.battle!.undying = true; // guard test: even if flag forced, non-genocide must not multiply
    neut.anyEng.battle!.enemyMaxHp = 5000;
    neut.anyEng.battle!.enemyHp = 5000;
    performPlayerAttack(neut.eng, neut.anyEng, 0.5);
    assert.equal(neut.anyEng.battle!.lastDamage, 66);

    const otherBoss = makeEngine(gFlags, exact66Stats);
    otherBoss.anyEng.startBattle('muffet_boss', 'muffet_complete');
    performPlayerAttack(otherBoss.eng, otherBoss.anyEng, 0.5);
    const otherAcc = Math.max(0.05, 1 - Math.abs(otherBoss.anyEng.battle!.targetCursor - 0.5) * 2);
    const otherExpected = calculateFightDamage(otherBoss.anyEng.stats, ENEMIES.muffet_boss.def, otherAcc);
    assert.equal(otherBoss.anyEng.battle!.lastDamage, otherExpected);
    assert.ok(otherBoss.anyEng.battle!.lastDamage < 200);
  });
});
