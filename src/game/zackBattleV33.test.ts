import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { ENEMIES } from './data/enemies';
import { getEventDialogue } from './data/dialogues';
import { ShatteredtaleEngine } from './engine';
import { determineChapterOutcome, isEligibleForTrueLab, loadLocalSave, writeLocalSave } from './rules';
import type { EnemyId, StoryFlags } from './types';
import {
  createZackBattleRuntime,
  getZackCaptureChoices,
  getZackCaptureLines,
  getZackRound,
  getZackRoundsForRoute,
  getZackSkippedPostDialogue,
  getZackStatsForRoute,
  getZackTotalDodgeDuration,
  handleZackAct,
  interpolateZackArena,
  isZackCaptureAllowed,
  recordZackFightAttempt,
  recordZackItemUsed,
  recordZackMercyAttempt,
  selectZackRoundSpeech,
  ZACK_BASE_ARENA,
  ZACK_CAPTURES_FOR_SKIP,
  ZACK_GENOCIDE_EXHAUSTED_SPEECH,
  ZACK_GENOCIDE_FALSE_MERCY_LINES,
  ZACK_GENOCIDE_FAREWELL_LINES,
  ZACK_GENOCIDE_MERCY_HOPE_LINES,
  ZACK_GENOCIDE_OPENING_LINES,
  ZACK_GENOCIDE_STATS,
  ZACK_PACIFIST_STATS,
  zackEventToBullet,
} from './zackBattleV33';

function makeEngine(flagsOverride: Partial<StoryFlags> = {}) {
  const eng = new ShatteredtaleEngine(() => {});
  const anyEng = eng as unknown as {
    mode: string;
    roomId: string;
    playerX: number;
    playerY: number;
    flags: StoryFlags;
    stats: { hp: number; maxHp: number; gold: number; xp: number; lv: number };
    inventory: string[];
    battle: {
      enemyId: EnemyId;
      enemyHp: number;
      enemyMaxHp: number;
      spareable: boolean;
      subPhase: string;
      mainIdx: number;
      subIdx: number;
      turnNumber: number;
      soulMode: string;
      soulX: number;
      soulY: number;
      invulnTimer: number;
      dodgeTimer: number;
      enemySpeech: string;
      messageText: string;
      flavorText: string;
      bullets: Array<{
        x: number;
        y: number;
        vx: number;
        vy: number;
        w?: number;
        h?: number;
        damage: number;
        rule?: string;
        kind: string;
        shape?: string;
        age: number;
        maxAge: number;
        delay?: number;
      }>;
      zackV33?: ReturnType<typeof createZackBattleRuntime> | null;
    } | null;
    startBattle: (id: EnemyId, onWin?: string) => void;
    resolveBattleVictory: (outcome: 'spared' | 'killed') => void;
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

test('Zack V3.3: calibrated stats match spec for both routes', () => {
  const pac = getZackStatsForRoute('pacifist');
  const gen = getZackStatsForRoute('genocide');
  assert.ok(pac.hp >= 290 && pac.hp <= 320, `Pacifist HP should be 290–320, got ${pac.hp}`);
  assert.equal(pac.atk, 10);
  assert.equal(pac.def, 5);
  assert.equal(pac.rounds, 12);

  assert.ok(gen.hp >= 420 && gen.hp <= 460, `Genocide HP should be 420–460, got ${gen.hp}`);
  assert.equal(gen.atk, 14);
  assert.equal(gen.def, 8);
  assert.equal(gen.rounds, 14);

  assert.equal(ENEMIES.zack_boss.hp, pac.hp);
  assert.equal(ENEMIES.zack_boss.atk, pac.atk);
  assert.equal(ENEMIES.zack_boss.def, pac.def);

  const actIds = ENEMIES.zack_boss.acts.map((a) => a.id);
  for (const id of ['check', 'talk', 'compliment', 'flirt', 'challenge']) {
    assert.ok(actIds.includes(id), `Missing required ACT option: ${id}`);
  }
});

test('Zack V3.3: all 12 Pacifist & 14 Genocide rounds use only the 4 canon powers and fit target durations', () => {
  const pacRounds = getZackRoundsForRoute('pacifist');
  const genRounds = getZackRoundsForRoute('genocide');
  assert.equal(pacRounds.length, 12);
  assert.equal(genRounds.length, 14);

  const pacTotal = getZackTotalDodgeDuration('pacifist');
  const genTotal = getZackTotalDodgeDuration('genocide');
  // Pure dodge time + ~5s player turn/dialogue pacing lands squarely inside 3–5 min (Pacifist) and 4–6 min (Genocide)
  assert.ok(pacTotal >= 150 && pacTotal <= 220, `Pacifist dodge sum out of target range: ${pacTotal}s`);
  assert.ok(genTotal >= 195 && genTotal <= 310, `Genocide dodge sum out of target range: ${genTotal}s`);
  assert.ok(genTotal > pacTotal, 'Genocide total duration must exceed Pacifist');

  for (const [label, list] of [
    ['pacifist', pacRounds],
    ['genocide', genRounds],
  ] as const) {
    for (const r of list) {
      assert.ok(r.events.length >= 6, `${label} round ${r.number} must have substantive pattern events`);
      assert.ok(r.initialSoulMode === 'red' || r.initialSoulMode === 'blue');
      for (const sw of r.soulSwitches ?? []) {
        assert.ok(sw.mode === 'red' || sw.mode === 'blue');
        assert.ok(sw.at > 0 && sw.at < r.duration);
      }
      for (const ev of r.events) {
        const bul = zackEventToBullet(ev);
        assert.equal(bul.kind, 'bone', `${label} R${r.number}: Zack only uses bones`);
        assert.equal(bul.shape, 'bone');
        assert.ok(
          bul.rule === undefined || bul.rule === 'blue' || bul.rule === 'orange',
          `Illegal bullet rule: ${bul.rule}`
        );
        assert.ok(ev.spawnAt >= 0 && ev.spawnAt < r.duration);
        assert.ok(ev.telegraph >= 0.35, `Fair telegraph required in ${label} R${r.number}`);
        assert.ok(Number.isFinite(ev.x) && Number.isFinite(ev.y) && Number.isFinite(ev.vx) && Number.isFinite(ev.vy));
        assert.ok(ev.w > 0 && ev.h > 0 && ev.damage > 0);
      }
    }
  }

  // Round 3 Pacifist introduces blue soul + explanation
  assert.equal(pacRounds[2].initialSoulMode, 'blue');
  assert.match(pacRounds[2].introLine, /ALMA AZUL/i);
  // Round 4 Pacifist introduces blue & orange rules
  assert.ok(pacRounds[3].events.some((e) => e.rule === 'blue'));
  assert.ok(pacRounds[3].events.some((e) => e.rule === 'orange'));
  // Round 9 Pacifist announces Formação Definitiva and self-interrupts before hurting Frisk
  assert.match(pacRounds[8].introLine, /FORMAÇÃO DEFINITIVA/i);
  assert.ok(pacRounds[8].interruptAt && pacRounds[8].interruptAt < pacRounds[8].duration);
  assert.match(pacRounds[8].interruptSpeech ?? '', /machucar você de verdade/i);
  // Round 12 Pacifist ends with a slow comical final bone
  const lastPacBone = pacRounds[11].events[pacRounds[11].events.length - 1];
  assert.ok(Math.abs(lastPacBone.vx) <= 28, 'Pacifist R12 final bone must be slow/comical');

  // Genocide Round 1 starts tough (white + blue + orange), Round 10 shrinks arena & opens finale, Round 13 exhausted
  assert.ok(genRounds[0].events.some((e) => e.rule === 'blue'));
  assert.ok(genRounds[0].events.some((e) => e.rule === 'orange'));
  assert.ok(genRounds[9].arenaKeyframes && genRounds[9].arenaKeyframes.length >= 4);
  const shrunk = interpolateZackArena(genRounds[9].arenaKeyframes, 10.5);
  const reopened = interpolateZackArena(genRounds[9].arenaKeyframes, 16.0);
  assert.ok(shrunk.w < ZACK_BASE_ARENA.w, 'Genocide R10 must shrink arena during containment');
  assert.equal(reopened.w, ZACK_BASE_ARENA.w, 'Genocide R10 must reopen arena at finale');
  assert.equal(genRounds[12].postRoundFlag, 'round13_cleared');
  assert.equal(genRounds[13].postRoundFlag, 'round14_cleared');
  assert.equal(ZACK_GENOCIDE_FALSE_MERCY_LINES.length, 19);
  assert.equal(ZACK_GENOCIDE_MERCY_HOPE_LINES.length, 5);
  assert.equal(ZACK_GENOCIDE_FAREWELL_LINES.length, 10);
});

test('Zack V3.3: strict canon lore audit — zero mentions of resets, Gaster, or temporal anomalies', () => {
  const forbidden = /\b(reset|resets|reiniciar|gaster|anomalia|anomalias|linha do tempo|timeline|save|load)\b/i;
  const collected: string[] = [];

  for (const r of [...getZackRoundsForRoute('pacifist'), ...getZackRoundsForRoute('genocide')]) {
    collected.push(r.title, r.introLine);
    if (r.interruptSpeech) collected.push(r.interruptSpeech);
  }
  for (const l of ZACK_GENOCIDE_OPENING_LINES) collected.push(l.text);
  for (const l of getZackSkippedPostDialogue()) collected.push(l.text);
  for (const c of [1, 2, 3, 4]) collected.push(...getZackCaptureLines(c));
  collected.push(ZACK_GENOCIDE_EXHAUSTED_SPEECH);
  collected.push(
    ...ZACK_GENOCIDE_FALSE_MERCY_LINES,
    ...ZACK_GENOCIDE_MERCY_HOPE_LINES,
    ...ZACK_GENOCIDE_FAREWELL_LINES
  );

  for (const route of ['pacifist', 'genocide'] as const) {
    const rt = createZackBattleRuntime(route, 0);
    for (const act of ['talk', 'compliment', 'flirt', 'challenge']) {
      for (let i = 0; i < 4; i++) {
        const res = handleZackAct(rt, act);
        collected.push(res.messageText, res.enemySpeech);
      }
    }
    collected.push(recordZackFightAttempt(rt).speech, recordZackFightAttempt(rt).speech);
    collected.push(recordZackItemUsed(rt).speech, recordZackMercyAttempt(rt).speech);
  }

  for (const line of collected) {
    assert.equal(forbidden.test(line), false, `Forbidden lore leaked in Zack dialogue: "${line}"`);
  }
});

test('Zack V3.3: Genocide opening has 8 Zack lines + Chara commentary', () => {
  const flags = {
    ...createInitialFlags(),
    killsCount: 36,
    sparesCount: 0,
    killsRuins: 20,
    killsSnowdin: 16,
    torielOutcome: 'killed' as const,
    ruinsCompleted: true,
  };
  const lines = getEventDialogue('zack_boss_confrontation', flags);
  assert.equal(lines.length, 9);
  assert.equal(lines[0].speaker, 'Zack');
  assert.match(lines[0].text, /Então é verdade/i);
  assert.match(lines[7].text, /vou proteger Snowdin/i);
  assert.equal(lines[8].speaker, 'Chara');
  assert.match(lines[8].text, /pequeno guarda resolveu levar o trabalho a sério/i);
  assert.equal(lines[8].onCompleteAction, 'start_zack_boss_battle');
});

test('Zack V3.3: reactive priority dialogues differ cleanly between Pacifist and Genocide', () => {
  const pacRt = createZackBattleRuntime('pacifist', 0);
  const pacFlirt = handleZackAct(pacRt, 'flirt');
  assert.equal(pacFlirt.mood, 'flustered');
  const pacFight1 = recordZackFightAttempt(pacRt);
  assert.equal(pacFight1.mood, 'shocked');
  assert.doesNotMatch(pacFight1.speech, /monstro|malvada|assassina/i);

  // Pending speech overrides generic round intro when not a milestone round
  pacRt.pendingSpeech = pacFight1.speech;
  pacRt.pendingMood = pacFight1.mood;
  const round2Speech = selectZackRoundSpeech(pacRt, getZackRound('pacifist', 1), 1.0);
  assert.equal(round2Speech.speech, pacFight1.speech);
  assert.equal(pacRt.pendingSpeech, null);

  // Genocide NEVER jokes, flirts, shows pride from compliments, or surrenders
  const genRt = createZackBattleRuntime('genocide', 0);
  for (const act of ['talk', 'compliment', 'flirt', 'challenge']) {
    const res = handleZackAct(genRt, act);
    assert.equal(res.mood, 'angry', `Genocide ACT ${act} must stay serious/angry`);
    assert.doesNotMatch(res.enemySpeech, /haha|hehe|obrigado|charme|honra acima/i);
  }
  assert.equal(isZackCaptureAllowed('pacifist'), true);
  assert.equal(isZackCaptureAllowed('genocide'), false);
});

test('Zack V3.3: Pacifist Round 9 self-interruption disarms bullets and sets flag', () => {
  const { eng, anyEng } = makeEngine({ killsCount: 0, sparesCount: 2 });
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  anyEng.battle!.zackV33!.roundIndex = 8; // Round 9 (0-based 8)
  anyEng.stats.hp = 999;
  anyEng.stats.maxHp = 999;
  // Enter dodge phase directly through ACT -> message -> enemy_speech -> dodge
  anyEng.battle!.mainIdx = 1;
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm'); // Check
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm'); // Advance message
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm'); // Advance enemy_speech
  eng.step(1 / 60);
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  stepSeconds(eng, 9.6);
  assert.equal(anyEng.battle!.zackV33!.interruptedThisRound, true);
  assert.equal(anyEng.battle!.zackV33!.round9Interrupted, true);
  assert.match(anyEng.battle!.enemySpeech, /machucar você de verdade/i);
  assert.ok(anyEng.battle!.bullets.every((b) => b.damage === 0), 'Interrupted Round 9 bones must deal 0 damage');
});

test('Zack V3.3: Pacifist Round 12 survival unlocks spare peacefully', () => {
  const { eng, anyEng } = makeEngine({ killsCount: 0, sparesCount: 2 });
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  anyEng.battle!.zackV33!.roundIndex = 11; // Round 12
  anyEng.stats.hp = 999;
  anyEng.stats.maxHp = 999;
  anyEng.battle!.mainIdx = 1;
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  stepSeconds(eng, 18.0);
  assert.equal(anyEng.battle!.subPhase, 'menu');
  assert.equal(anyEng.battle!.zackV33!.round12Cleared, true);
  assert.equal(anyEng.battle!.spareable, true);
});

test('Zack V3.3: Genocide Round 13 survival keeps Zack standing until HP reaches 0', () => {
  const { eng, anyEng } = makeEngine({
    killsCount: 36,
    sparesCount: 0,
    killsRuins: 20,
    killsSnowdin: 16,
    torielOutcome: 'killed',
    ruinsCompleted: true,
  });
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  assert.equal(anyEng.battle!.enemyHp, ZACK_GENOCIDE_STATS.hp);
  anyEng.battle!.zackV33!.roundIndex = 12; // Round 13
  anyEng.stats.hp = 999;
  anyEng.stats.maxHp = 999;
  anyEng.battle!.mainIdx = 1;
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);
  for (let k = 0; k < 8 && anyEng.battle!.subPhase === 'enemy_speech'; k++) {
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
  }
  assert.equal(anyEng.battle!.subPhase, 'dodge');
  stepSeconds(eng, 23.5);
  assert.equal(anyEng.battle!.subPhase, 'menu');
  assert.equal(anyEng.battle!.zackV33!.round13Cleared, true);
  assert.equal(anyEng.battle!.spareable, false);
  assert.equal(anyEng.battle!.enemySpeech, ZACK_GENOCIDE_EXHAUSTED_SPEECH);
  assert.equal(anyEng.battle!.enemyHp, ZACK_GENOCIDE_STATS.hp);
});

test('Zack V3.3: Pacifist fatal hit triggers capture at 1 HP, persists count, unlocks skip at 3, and grants ZERO undue rewards', () => {
  const { eng, anyEng } = makeEngine({ killsCount: 0, sparesCount: 2, zackCaptures: 0 });
  const initialGold = anyEng.stats.gold;
  const initialXp = anyEng.stats.xp;
  const initialSpares = anyEng.flags.sparesCount;

  // Simulate 3 fatal hits in Pacifist
  for (let cap = 1; cap <= ZACK_CAPTURES_FOR_SKIP; cap++) {
    anyEng.startBattle('zack_boss', 'zack_boss_complete');
    anyEng.stats.hp = 1;
    anyEng.battle!.subPhase = 'dodge';
    anyEng.battle!.dodgeTimer = 5;
    anyEng.battle!.invulnTimer = 0;
    anyEng.battle!.zackV33!.activeRound = getZackRound('pacifist', 0);
    anyEng.battle!.bullets = [
      {
        x: anyEng.battle!.soulX,
        y: anyEng.battle!.soulY,
        vx: 0,
        vy: 0,
        w: 16,
        h: 16,
        damage: 10,
        kind: 'bone',
        shape: 'bone',
        age: 1,
        maxAge: 5,
        delay: 0,
      },
    ];
    eng.step(1 / 60);
    assert.equal(anyEng.mode, 'battle', 'Pacifist Frisk must NEVER Game Over against Zack');
    assert.equal(anyEng.stats.hp, 1, 'Frisk must be left at 1 HP on Zack capture');
    assert.equal(anyEng.battle!.subPhase, 'zack_capture');
    assert.equal(anyEng.flags.zackCaptures, cap);
    const choices = getZackCaptureChoices(cap);
    assert.equal(choices.some((c) => c.id === 'skip'), cap >= 3);
  }

  // Advance capture dialogue lines and pick 'skip'
  const lineCount = anyEng.battle!.zackV33!.captureActiveLines.length;
  for (let i = 0; i < lineCount; i++) {
    eng.triggerTouchButton('confirm');
    eng.step(1 / 60);
  }
  assert.equal(anyEng.battle!.zackV33!.captureOptionsOpen, true);
  // Move down to index 1 ('skip') and confirm
  eng.onKeyDown('ArrowDown');
  eng.step(1 / 60);
  eng.onKeyUp('ArrowDown');
  eng.triggerTouchButton('confirm');
  eng.step(1 / 60);

  assert.equal(anyEng.flags.zackBossDone, true);
  assert.equal(anyEng.flags.zackBattleSkipped, true);
  assert.equal(anyEng.flags.zackOutcome, 'none', 'Skip MUST NOT mark Zack as spared or killed');
  assert.equal(anyEng.stats.gold, initialGold, 'Skip MUST NOT award gold');
  assert.equal(anyEng.stats.xp, initialXp, 'Skip MUST NOT award XP');
  assert.equal(anyEng.flags.sparesCount, initialSpares, 'Skip MUST NOT increment sparesCount');
  assert.equal(isEligibleForTrueLab({ ...anyEng.flags, torielOutcome: 'spared', undyneOutcome: 'spared', mettatonOutcome: 'spared', blueUndyneDateDone: true, alphysLabVisited: true }), false);
  assert.equal(determineChapterOutcome({ ...anyEng.flags, snowdinCompleted: true, torielOutcome: 'spared' }), 'neutral');
});

test('Zack V3.3: Genocide fatal hit causes normal Game Over (NO capture, NO 1-HP protection)', () => {
  const { eng, anyEng } = makeEngine({
    killsCount: 36,
    sparesCount: 0,
    killsRuins: 20,
    killsSnowdin: 16,
    torielOutcome: 'killed',
    ruinsCompleted: true,
    zackCaptures: 5, // Even with prior captures in another route/state!
  });
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  anyEng.stats.hp = 1;
  anyEng.battle!.subPhase = 'dodge';
  anyEng.battle!.dodgeTimer = 5;
  anyEng.battle!.invulnTimer = 0;
  anyEng.battle!.zackV33!.activeRound = getZackRound('genocide', 0);
  anyEng.battle!.bullets = [
    {
      x: anyEng.battle!.soulX,
      y: anyEng.battle!.soulY,
      vx: 0,
      vy: 0,
      w: 16,
      h: 16,
      damage: 14,
      kind: 'bone',
      shape: 'bone',
      age: 1,
      maxAge: 5,
      delay: 0,
    },
  ];
  eng.step(1 / 60);
  assert.equal(anyEng.mode, 'gameover', 'Genocide Zack must be able to kill Frisk normally');
  assert.equal(anyEng.stats.hp, 0);
  assert.equal(anyEng.flags.zackCaptures, 5, 'Genocide death must NOT increment zackCaptures');
});

test('Zack V3.3: save/load preserves zackCaptures & zackBattleSkipped and resets transient battle state', () => {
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
    const flags = { ...createInitialFlags(), zackCaptures: 3, zackBattleSkipped: true };
    writeLocalSave({
      version: 1,
      savedAtIso: '2026-12-19T20:00:00.000Z',
      roomId: 'snowdin_zack_arena',
      x: 160,
      y: 120,
      facing: 'right',
      playTimeSeconds: 123,
      inventory: [],
      stats: { name: 'Frisk', lv: 1, xp: 0, hp: 20, maxHp: 20, baseAtk: 0, baseDef: 0, gold: 0, weaponId: 'stick', armorId: 'bandage' },
      flags,
    });
    loaded = loadLocalSave();
  } finally {
    (globalThis as { window?: unknown }).window = origWin;
  }
  assert.equal(loaded?.flags.zackCaptures, 3);
  assert.equal(loaded?.flags.zackBattleSkipped, true);

  const { anyEng } = makeEngine();
  anyEng.startBattle('zack_boss', 'zack_boss_complete');
  assert.equal(anyEng.battle!.enemyHp, ZACK_PACIFIST_STATS.hp);
  assert.equal(anyEng.battle!.zackV33!.roundIndex, 0);
  assert.equal(anyEng.battle!.zackV33!.round9Interrupted, false);
  assert.equal(anyEng.battle!.zackV33!.hitsTakenThisRound, 0);
});

test('Zack V4.2: Genocide fairness audit — zero inside-arena blue×normal crossings & clean soul-switch windows on R3, R7, R9, R10–R14', () => {
  const genRounds = getZackRoundsForRoute('genocide');
  const auditedIndices = [2, 6, 8, 9, 10, 11, 12, 13]; // R3, R7, R9, R10, R11, R12, R13, R14

  for (const idx of auditedIndices) {
    const r = genRounds[idx];
    for (let i = 0; i < r.events.length; i++) {
      for (let j = i + 1; j < r.events.length; j++) {
        const a = r.events[i];
        const b = r.events[j];
        const pair = [a.rule, b.rule].sort().join('+');
        if (pair !== 'blue+normal') continue;
        if (a.vx === 0 || b.vx === 0 || a.vx === b.vx) continue;
        const ta = a.spawnAt + a.telegraph;
        const tb = b.spawnAt + b.telegraph;
        const tCross = (b.x - b.vx * tb - a.x + a.vx * ta) / (a.vx - b.vx);
        if (tCross < Math.max(ta, tb) || tCross > Math.min(ta + a.life, tb + b.life)) continue;
        const xCross = a.x + a.vx * (tCross - ta);
        const arena = interpolateZackArena(r.arenaKeyframes, tCross);
        const yOverlap = Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 7.2;
        if (yOverlap) {
          assert.ok(
            xCross < arena.x || xCross > arena.x + arena.w,
            `Genocide R${r.number}: blue×normal crossing inside arena at t=${tCross.toFixed(2)}s x=${xCross.toFixed(1)}`
          );
        }
      }
    }
    for (const sw of r.soulSwitches ?? []) {
      const arena = interpolateZackArena(r.arenaKeyframes, sw.at);
      for (let i = 0; i < r.events.length; i++) {
        const e = r.events[i];
        const ta = e.spawnAt + e.telegraph;
        const tEnter =
          e.vx !== 0
            ? ta + Math.max(0, e.vx > 0 ? (arena.x - (e.x + e.w / 2 + 3.6)) / e.vx : (arena.x + arena.w - (e.x - e.w / 2 - 3.6)) / e.vx)
            : ta + Math.max(0, e.vy > 0 ? (arena.y - (e.y + e.h / 2 + 3.6)) / e.vy : (arena.y + arena.h - (e.y - e.h / 2 - 3.6)) / e.vy);
        const tExit =
          e.vx !== 0
            ? ta + (e.vx > 0 ? (arena.x + arena.w - (e.x - e.w / 2 - 3.6)) / e.vx : (arena.x - (e.x + e.w / 2 + 3.6)) / e.vx)
            : ta + (e.vy > 0 ? (arena.y + arena.h - (e.y - e.h / 2 - 3.6)) / e.vy : (arena.y - (e.y + e.h / 2 + 3.6)) / e.vy);
        assert.ok(
          !(tExit > sw.at - 0.1 && tEnter < sw.at + 0.4),
          `Genocide R${r.number}: soulSwitch at ${sw.at}s overlaps #${i} (${e.rule}) [${tEnter.toFixed(2)}..${tExit.toFixed(2)}]`
        );
      }
    }
  }
});

