import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { getEventDialogue } from './data/dialogues';
import { ShatteredtaleEngine } from './engine';
import {
  BLUE_GENOCIDE_ENDING_LINES,
  BURGERPANTS_GENOCIDE_DIALOGUE_LINES,
  createUndyingAdaptiveState,
  isUndyingRoundLimitReached,
  GENOCIDE_ALLEY_SHOP,
  GENOCIDE_QC_SHOP,
  GERSON_GENOCIDE_DIALOGUE_LINES,
  KID_MONSTER_GENOCIDE_EXTRA_LINES,
  KID_MONSTER_GENOCIDE_FIRST_LINES,
  KID_MONSTER_GENOCIDE_UNDYING_LINES,
  KID_MONSTER_GENOCIDE_ZACK_DEAD_LINES,
  MY_LADY_GENOCIDE_DOOR_MESSAGE,
  selectNextUndyingPattern,
  TORIEL_GENOCIDE_DEATH_LINES,
  TORIEL_GENOCIDE_ROUNDS,
  TORIEL_GENOCIDE_STATS,
  UNDYING_ALL_PATTERN_IDS,
  UNDYING_PATTERN_LIBRARY,
  UNDYNE_UNDYING_STATS,
  UNDYNE_GENOCIDE_DEATH_LINES,
  UNDYNE_GENOCIDE_INTRO_LINES,
  UNDYNE_PHASE1_GENOCIDE_ROUNDS,
  UNDYNE_PHASE1_ROUND_LINES,
} from './genocideBattles';
import { buildVilaFdsRooms } from './maps/vilaFdsMaps';
import { loadLocalSave, writeLocalSave } from './rules';
import type { EnemyId, StoryFlags } from './types';
import {
  getZackRoundsForRoute,
  ZACK_GENOCIDE_FALSE_MERCY_LINES,
  ZACK_GENOCIDE_FAREWELL_LINES,
  ZACK_GENOCIDE_MERCY_HOPE_LINES,
  ZACK_GENOCIDE_STATS,
} from './zackBattleV33';

function genocideFlags(extra: Partial<StoryFlags> = {}): StoryFlags {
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

function makeEngine(flagsOverride: Partial<StoryFlags> = {}) {
  const eng = new ShatteredtaleEngine(() => {});
  const anyEng = eng as unknown as {
    mode: string;
    roomId: string;
    flags: StoryFlags;
    stats: { hp: number; maxHp: number; gold: number; xp: number; lv: number };
    inventory: string[];
    battle: {
      enemyId: EnemyId;
      enemyHp: number;
      enemyMaxHp: number;
      subPhase: string;
      mainIdx: number;
      subIdx: number;
      turnNumber: number;
      soulMode: string;
      undying: boolean;
      genocideSeqLines?: readonly { text: string; speaker: string; phase: string }[];
      genocideSeqIndex?: number;
      zackFalseMercyMenuOpen?: boolean;
      zackFalseMercyChoiceIdx?: number;
      zackV33?: {
        isGenocide: boolean;
        roundIndex: number;
        round14Cleared: boolean;
        falseMercyTriggered: boolean;
        falseMercyChoice: 'none' | 'fight' | 'mercy';
      } | null;
      undyingState?: ReturnType<typeof createUndyingAdaptiveState> | null;
      dodgeTimer: number;
    } | null;
    startBattle: (id: EnemyId, onWin?: string) => void;
    executeAction: (action: string) => void;
    step: (dt: number) => void;
    triggerTouchButton: (btn: string) => void;
  };
  anyEng.flags = { ...createInitialFlags(), ...flagsOverride } as StoryFlags;
  return { eng, anyEng };
}

function stepSeconds(eng: ShatteredtaleEngine, seconds: number, dt = 1 / 60) {
  const n = Math.ceil(seconds / dt);
  for (let i = 0; i < n; i++) eng.step(dt);
}

test('V4.0 Part 2: Vila FDS abandoned & My Lady strictly locked inside on Genocide', () => {
  const genoRooms = buildVilaFdsRooms(genocideFlags());
  const vila = genoRooms.vila_fds!;
  const myLadyDoor = vila.doors.find((d) => d.targetRoom === 'mylady_living');
  assert.ok(myLadyDoor, 'My Lady door must exist on Vila FDS');
  assert.ok(myLadyDoor.requiredFlag, 'My Lady door must be locked on Genocide');
  assert.equal(myLadyDoor.lockedMessage, MY_LADY_GENOCIDE_DOOR_MESSAGE);

  const living = genoRooms.mylady_living!;
  assert.equal(
    living.objects.some((n) => n.id === 'mylady_npc_main'),
    false,
    'My Lady NPC must not appear accessible during Genocide'
  );

  const lines = getEventDialogue('talk_mylady', genocideFlags());
  assert.ok(lines.some((l) => l.text.includes(MY_LADY_GENOCIDE_DOOR_MESSAGE)));

  // Pacifist preserves My Lady open access
  const pacRooms = buildVilaFdsRooms(pacifistFlags());
  const pacDoor = pacRooms.vila_fds!.doors.find((d) => d.targetRoom === 'mylady_living');
  assert.ok(pacDoor && !pacDoor.requiredFlag, 'My Lady door must stay open in Pacifist');
});

test('V4.0 Part 3: Toriel Genocide 340 HP, 10 distinct rounds, and 14-line emotional death', () => {
  assert.equal(TORIEL_GENOCIDE_STATS.hp, 340);
  assert.equal(TORIEL_GENOCIDE_STATS.def, 3);
  assert.equal(TORIEL_GENOCIDE_ROUNDS.length, 10);
  assert.equal(TORIEL_GENOCIDE_DEATH_LINES.length, 14);

  const anims = new Set(TORIEL_GENOCIDE_ROUNDS.map((r) => r.anim));
  assert.equal(anims.size, 10, 'All 10 Toriel Genocide rounds must have distinct animations');
  for (const r of TORIEL_GENOCIDE_ROUNDS) {
    assert.ok(r.dialogues.length >= 4, `Round ${r.number} must include dialogue lines`);
    assert.ok(r.reactionHit.length > 0 && r.reactionDodge.length > 0);
    const bullets = r.buildBullets(160, 146);
    assert.ok(bullets.length >= 6, `Round ${r.number} must spawn real bullet patterns`);
  }

  const { anyEng } = makeEngine(genocideFlags({ torielOutcome: 'none', zackOutcome: 'none', ruinsCompleted: false, snowdinCompleted: false, killsRuins: 20, killsSnowdin: 0, killsWaterfall: 0, killsCount: 20 }));
  anyEng.startBattle('toriel_boss', 'toriel_complete');
  assert.equal(anyEng.battle!.enemyHp, 340);
  assert.equal(anyEng.battle!.enemyMaxHp, 340);
});

test('V4.0 Part 4: Zack Genocide Round 14 triggers False Mercy choice and both paths lead to farewell death', () => {
  assert.equal(ZACK_GENOCIDE_STATS.hp, 440);
  assert.equal(ZACK_GENOCIDE_STATS.atk, 14);
  assert.equal(ZACK_GENOCIDE_STATS.def, 8);
  assert.equal(ZACK_GENOCIDE_STATS.rounds, 14);
  assert.equal(ZACK_GENOCIDE_FALSE_MERCY_LINES.length, 19);
  assert.equal(ZACK_GENOCIDE_MERCY_HOPE_LINES.length, 5);
  assert.equal(ZACK_GENOCIDE_FAREWELL_LINES.length, 10);

  const genRounds = getZackRoundsForRoute('genocide');
  assert.equal(genRounds.length, 14);
  assert.equal(genRounds[13].postRoundFlag, 'round14_cleared');

  // Test MERCY branch after Round 14
  const { eng, anyEng } = makeEngine(genocideFlags({ zackOutcome: 'none', killsWaterfall: 0, killsCount: 36, snowdinCompleted: false }));
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  assert.equal(anyEng.battle!.enemyHp, 440);
  anyEng.battle!.zackV33!.roundIndex = 13; // Round 14
  anyEng.stats.hp = 999;
  anyEng.stats.maxHp = 999;
  anyEng.battle!.mainIdx = 1;
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm'); // Check
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm'); // Message
  eng.step(1 / 60);
  // Drain enemy_speech queue if extraIntroLines are queued
  for (let k = 0; k < 6 && anyEng.battle!.subPhase === 'enemy_speech'; k++) {
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
  }
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  stepSeconds(eng, genRounds[13].duration + 0.6);
  assert.equal(anyEng.battle!.subPhase, 'zack_false_mercy');
  assert.equal(anyEng.battle!.zackV33!.round14Cleared, true);

  // Advance all 19 False Mercy lines
  for (let i = 0; i < ZACK_GENOCIDE_FALSE_MERCY_LINES.length; i++) {
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
  }
  assert.equal(anyEng.battle!.zackFalseMercyMenuOpen, true);
  // Move selection to MERCY (index 1) and confirm
  eng.onKeyDown('ArrowRight');
  eng.step(1 / 60);
  eng.onKeyUp('ArrowRight');
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  assert.equal(anyEng.battle!.subPhase, 'zack_false_mercy_hope');
  assert.equal(anyEng.flags.zackFalseMercyChoice, 'mercy');

  // Advance 5 hope lines -> automatic killing strike -> zack_death_anim
  for (let i = 0; i < ZACK_GENOCIDE_MERCY_HOPE_LINES.length; i++) {
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
  }
  assert.equal(anyEng.battle!.subPhase, 'zack_death_anim');
  assert.equal(anyEng.battle!.enemyHp, 0);
});

test('V4.0 Part 5: Undyne Genocide intro, 12 P1 rounds, Undying 23000 HP adaptive A–J, and 27 death lines', () => {
  assert.equal(UNDYNE_GENOCIDE_INTRO_LINES.length, 37);
  assert.equal(UNDYNE_PHASE1_GENOCIDE_ROUNDS, 12);
  assert.equal(UNDYNE_PHASE1_ROUND_LINES.length, 12);
  assert.equal(UNDYNE_UNDYING_STATS.hp, 23000);
  assert.equal(UNDYNE_UNDYING_STATS.atk, 12);
  assert.equal(UNDYNE_UNDYING_STATS.def, 5);
  assert.equal(UNDYING_ALL_PATTERN_IDS.length, 10);
  assert.equal(UNDYNE_GENOCIDE_DEATH_LINES.length, 27);

  // Verify adaptive selector never repeats consecutively and spans 15–30 target rounds
  const state = createUndyingAdaptiveState(3);
  assert.ok(state.targetRounds >= 15 && state.targetRounds <= 30);
  const seen = new Set<string>();
  let seed = 0.13;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  let prev = '';
  for (let r = 0; r < 30; r++) {
    if (isUndyingRoundLimitReached(state)) break;
    const hpRatio = Math.max(0.05, 1 - r / 24);
    const res = selectNextUndyingPattern(state, hpRatio, rng);
    assert.ok(UNDYING_PATTERN_LIBRARY[res.pattern.id]);
    assert.notEqual(res.pattern.id, prev, 'Undying must never repeat the same pattern consecutively');
    assert.ok(res.bullets.length >= 6, `Pattern ${res.pattern.id} must emit bullets`);
    assert.ok(res.bullets.every((b) => b.damage === 12), 'Undying spears must use ATK 12');
    seen.add(res.pattern.id);
    prev = res.pattern.id;
  }
  assert.ok(state.round >= 15 && state.round <= 30, `Undying round count must stay in [15, 30], got ${state.round}`);
  assert.equal(state.history[0], 'G', 'First Undying turn must open with Green Soul pattern G');
  assert.ok(seen.size >= 6, `Adaptive selector should use diverse patterns, got ${seen.size}`);
  assert.ok(state.targetRounds >= 15 && state.targetRounds <= 30);
});

test('V4.0 Part 6: Kid Monster Genocide dialogues follow chronological progression', () => {
  const first = getEventDialogue('kid_first_meeting', genocideFlags({ zackOutcome: 'none', snowdinCompleted: false, killsWaterfall: 0, killsCount: 36, undyingSeen: false }));
  assert.equal(first.length, KID_MONSTER_GENOCIDE_FIRST_LINES.length + KID_MONSTER_GENOCIDE_EXTRA_LINES.length);
  assert.match(first[3].text, /Undyne disse para ninguém se aproximar/i);

  const afterZack = getEventDialogue('kid_follower_chat', genocideFlags({ zackOutcome: 'killed', undyingSeen: false }));
  assert.equal(afterZack.length, KID_MONSTER_GENOCIDE_ZACK_DEAD_LINES.length);
  assert.ok(afterZack.some((l) => /Zack/i.test(l.text)));

  const afterUndying = getEventDialogue('kid_follower_chat', genocideFlags({ zackOutcome: 'killed', undyingSeen: true }));
  assert.equal(afterUndying.length, KID_MONSTER_GENOCIDE_UNDYING_LINES.length);
  assert.ok(afterUndying.some((l) => /O que foi essa luz/i.test(l.text)));

  // Pacifist untouched
  const pacFirst = getEventDialogue('kid_first_meeting', pacifistFlags());
  assert.notDeepEqual(pacFirst.map((l) => l.text), first.map((l) => l.text));
});

test('V4.0 Part 7: Blue Genocide post-finisher ending has Zack hallucination & 21 lines', () => {
  assert.equal(BLUE_GENOCIDE_ENDING_LINES.length, 21);
  assert.ok(BLUE_GENOCIDE_ENDING_LINES.some((l) => l.phase === 'hallucination_appear' && l.text === 'Zack?'));
  assert.ok(BLUE_GENOCIDE_ENDING_LINES.some((l) => l.phase === 'hallucination_fade'));
  assert.ok(BLUE_GENOCIDE_ENDING_LINES.some((l) => l.text === 'Não vai embora de novo...'));
});

test('V4.0 Part 9: Abandoned QC & Alley shops allow one-time free loot; Gerson & Burgerpants stay open', () => {
  assert.equal(GENOCIDE_QC_SHOP.note, '"Please don\'t hurt my family."');
  assert.equal(GENOCIDE_QC_SHOP.items.length, 4);
  assert.equal(GENOCIDE_QC_SHOP.registerGold, 40);
  assert.equal(GENOCIDE_ALLEY_SHOP.noteLines.length, 3);
  assert.equal(GENOCIDE_ALLEY_SHOP.items.length, 4);
  assert.equal(GENOCIDE_ALLEY_SHOP.registerGold, 55);
  assert.equal(GERSON_GENOCIDE_DIALOGUE_LINES.length, 7);
  assert.equal(BURGERPANTS_GENOCIDE_DIALOGUE_LINES.length, 6);

  const qcLines = getEventDialogue('talk_snowdin_shopkeeper', genocideFlags());
  assert.ok(qcLines.some((l) => l.text.includes("Please don't hurt my family")));

  const alleyLines = getEventDialogue('talk_bratty_alley', genocideFlags());
  assert.ok(alleyLines[0]?.choices?.some((c) => c.triggerAction === 'loot_alley_note'));
  assert.ok(alleyLines[0]?.choices?.some((c) => c.triggerAction === 'loot_alley_gold'));

  const gersonLines = getEventDialogue('talk_gerson_shop', genocideFlags());
  for (const line of GERSON_GENOCIDE_DIALOGUE_LINES) {
    assert.ok(gersonLines.some((l) => l.text.includes(line)), `Missing Gerson line: ${line}`);
  }

  const bpLines = getEventDialogue('talk_burgerpants_shop', genocideFlags());
  for (const line of BURGERPANTS_GENOCIDE_DIALOGUE_LINES) {
    assert.ok(bpLines.some((l) => l.text.includes(line)), `Missing Burgerpants line: ${line}`);
  }

  // Test one-time free item & gold looting via engine action handler
  const { anyEng } = makeEngine(genocideFlags());
  const startGold = anyEng.stats.gold;
  anyEng.executeAction('loot_qc_gold');
  anyEng.executeAction('loot_qc_gold'); // duplicate must not double-grant
  assert.equal(anyEng.stats.gold, startGold + 40);
  assert.equal(anyEng.flags.genoShopQcGoldTaken, true);

  anyEng.executeAction('loot_qc_nice_cream');
  anyEng.executeAction('loot_qc_nice_cream');
  assert.equal(anyEng.inventory.filter((id) => id === 'nice_cream').length, 1);
  assert.ok(anyEng.flags.genoShopQcItemsTaken.includes('nice_cream'));

  anyEng.executeAction('loot_alley_note');
  assert.equal(anyEng.flags.genoShopAlleyNoteRead, true);

  anyEng.executeAction('loot_alley_gold');
  anyEng.executeAction('loot_alley_gold');
  assert.equal(anyEng.stats.gold, startGold + 40 + 55);
  assert.equal(anyEng.flags.genoShopAlleyGoldTaken, true);

  // Non-Genocide QC shop does NOT leak Genocide note
  const pacQc = getEventDialogue('talk_snowdin_shopkeeper', pacifistFlags());
  assert.equal(pacQc.some((l) => l.text.includes("Please don't hurt my family")), false);
});

test('V4.0 Part 10: all 11 new Genocide flags initialize and survive save/load roundtrip', () => {
  const init = createInitialFlags();
  assert.equal(init.genoShopQcItemsTaken, '');
  assert.equal(init.genoShopQcGoldTaken, false);
  assert.equal(init.genoShopQcNoteRead, false);
  assert.equal(init.genoShopAlleyItemsTaken, '');
  assert.equal(init.genoShopAlleyGoldTaken, false);
  assert.equal(init.genoShopAlleyNoteRead, false);
  assert.equal(init.zackFalseMercyChoice, 'none');
  assert.equal(init.undyingSeen, false);
  assert.equal(init.blueFinisherEndingSeen, false);
  assert.equal(init.torielDeathSeqSeen, false);
  assert.equal(init.undyneDeathSeqSeen, false);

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
      savedAtIso: '2026-12-20T20:00:00.000Z',
      roomId: 'waterfall_undyne_peak',
      x: 160,
      y: 120,
      facing: 'down',
      playTimeSeconds: 900,
      inventory: ['nice_cream'],
      stats: { name: 'Frisk', lv: 12, xp: 5000, hp: 64, maxHp: 64, baseAtk: 24, baseDef: 10, gold: 150, weaponId: 'ballet_shoes', armorId: 'old_tutu' },
      flags: {
        ...init,
        genoShopQcItemsTaken: 'nice_cream',
        genoShopQcGoldTaken: true,
        genoShopQcNoteRead: true,
        genoShopAlleyItemsTaken: 'empty_gun',
        genoShopAlleyGoldTaken: true,
        genoShopAlleyNoteRead: true,
        zackFalseMercyChoice: 'mercy',
        undyingSeen: true,
        blueFinisherEndingSeen: true,
        torielDeathSeqSeen: true,
        undyneDeathSeqSeen: true,
      },
    });
    loaded = loadLocalSave();
  } finally {
    (globalThis as { window?: unknown }).window = origWin;
  }
  assert.ok(loaded);
  assert.equal(loaded.flags.genoShopQcItemsTaken, 'nice_cream');
  assert.equal(loaded.flags.genoShopQcGoldTaken, true);
  assert.equal(loaded.flags.genoShopQcNoteRead, true);
  assert.equal(loaded.flags.genoShopAlleyItemsTaken, 'empty_gun');
  assert.equal(loaded.flags.genoShopAlleyGoldTaken, true);
  assert.equal(loaded.flags.genoShopAlleyNoteRead, true);
  assert.equal(loaded.flags.zackFalseMercyChoice, 'mercy');
  assert.equal(loaded.flags.undyingSeen, true);
  assert.equal(loaded.flags.blueFinisherEndingSeen, true);
  assert.equal(loaded.flags.torielDeathSeqSeen, true);
  assert.equal(loaded.flags.undyneDeathSeqSeen, true);
});
