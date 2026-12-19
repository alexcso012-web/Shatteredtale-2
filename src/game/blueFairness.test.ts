import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUE_CHECK_REPLY,
  BLUE_DIALOGUES,
  BLUE_ITEM_REPLY,
  BLUE_MARGIN,
  BLUE_ROUND_1_OVERRIDE,
  BLUE_SCALE,
  BLUE_SOUL_SPEED,
  BlueProjectileManager,
  createBlueRoundPattern,
  getBlueDeathSequence,
  getBlueRoundSpeech,
  recordBlueDeath,
  resetBlueMemoryForTest,
  scaleBlueBox,
  stepBlueSoulWithManager,
  type BlueSoulMode,
  type BlueSoulState,
  type BlueWallDir,
} from './blueBattle';
import { getNewHomeEventDialogue } from './data/newHomeDialogues';
import { ShatteredtaleEngine } from './engine';
import { computeJoystickVector, getJoystickCardinal } from './joystick';
import { createInitialFlags, createInitialStats } from './constants';
import type { EnemyId } from './types';

interface SimState {
  soul: BlueSoulState;
  soulMode: BlueSoulMode;
  pm: BlueProjectileManager;
  hits: number;
  firstHitSource?: string;
}

function clonePM(pm: BlueProjectileManager): BlueProjectileManager {
  const n = new BlueProjectileManager();
  n.playAudio = false;
  n.curKind = pm.curKind;
  n.lastHit = pm.lastHit ? { ...pm.lastHit } : null;
  n.items = pm.items.map((x) => ({ ...x }));
  n.beams = pm.beams.map((x) => ({ ...x }));
  n.shields = pm.shields.map((x) => ({ ...x }));
  n.platforms = pm.platforms.map((x) => ({ ...x }));
  n.bladeTelegraphs = pm.bladeTelegraphs.map((x) => ({ ...x }));
  n.wallSlams = pm.wallSlams.map((x) => ({ ...x }));
  return n;
}

function hazardScore(s: SimState, box: { x: number; y: number; w: number; h: number }): number {
  let minD = 999;
  const { x, y } = s.soul;
  for (const p of s.pm.items) {
    if (p.kind === 'blue' && !s.soul.moving) continue;
    if (p.kind === 'orange' && s.soul.moving) continue;
    const d = Math.hypot(x - p.x, y - p.y) - Math.max(p.w, p.h) * 0.3;
    if (d < minD) minD = d;
  }
  const wallD = Math.min(x - box.x, box.x + box.w - x, y - box.y, box.y + box.h - y);
  return Math.min(minD, 30) + Math.min(wallD, 15) * 0.25;
}

const RED_ACTIONS = [
  { moveX: 0, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: -1, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: 1, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: 0, moveY: -1, jumpHeld: false, focusing: false },
  { moveX: 0, moveY: 1, jumpHeld: false, focusing: false },
  { moveX: -0.707, moveY: -0.707, jumpHeld: false, focusing: false },
  { moveX: 0.707, moveY: -0.707, jumpHeld: false, focusing: false },
  { moveX: -0.707, moveY: 0.707, jumpHeld: false, focusing: false },
  { moveX: 0.707, moveY: 0.707, jumpHeld: false, focusing: false },
];

const BLUE_ACTIONS = [
  { moveX: 0, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: -1, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: 1, moveY: 0, jumpHeld: false, focusing: false },
  { moveX: 0, moveY: 0, jumpHeld: true, focusing: false },
  { moveX: -1, moveY: 0, jumpHeld: true, focusing: false },
  { moveX: 1, moveY: 0, jumpHeld: true, focusing: false },
];

function beamSearchRound(round: number, fps: number, beamWidth = 48): { hits: number; firstHitSource?: string } {
  const pat = createBlueRoundPattern(round);
  const box = scaleBlueBox(pat.boxSize.w, pat.boxSize.h);
  const dt = 1 / fps;
  const pm0 = new BlueProjectileManager();
  pm0.playAudio = false;
  const soul0: BlueSoulState = {
    x: box.x + box.w / 2,
    y: pat.soulMode === 'blue' ? box.y + box.h - BLUE_MARGIN : box.y + box.h / 2,
    vy: 0,
    grounded: pat.soulMode === 'blue',
    moving: false,
  };
  pat.init?.(box, pm0, soul0);
  let beam: SimState[] = [{ soul: soul0, soulMode: pat.soulMode, pm: pm0, hits: 0 }];
  const subPerStep = Math.max(1, Math.round(fps / 20));
  const totalFrames = Math.ceil(pat.duration / dt);

  for (let frame = 0; frame < totalFrames; frame += subPerStep) {
    const kMax = Math.min(subPerStep, totalFrames - frame);
    const next: Array<{ s: SimState; score: number }> = [];
    const seen = new Set<string>();
    for (const base of beam) {
      const actions = base.soulMode === 'blue' ? BLUE_ACTIONS : RED_ACTIONS;
      for (const act of actions) {
        const s: SimState = {
          soul: { ...base.soul },
          soulMode: base.soulMode,
          pm: clonePM(base.pm),
          hits: base.hits,
          firstHitSource: base.firstHitSource,
        };
        let hitW = false;
        for (let k = 0; k < kMax; k++) {
          const prevT = (frame + k) * dt;
          pat.update(dt, prevT, box, s.pm, s.soul, {
            setSoulMode: (m) => {
              if (s.soulMode !== m) {
                s.soulMode = m;
                s.soul.vy = 0;
                s.soul.grounded = false;
              }
            },
            playAudio: false,
          });
          s.pm.update(dt, box, s.soul, { playAudio: false });
          stepBlueSoulWithManager(dt, box, s.soul, s.soulMode, s.pm, act);
          if (s.pm.checkCollisions(s.soul, box) > 0 && !hitW) {
            s.hits += 1;
            if (!s.firstHitSource) s.firstHitSource = s.pm.lastHit?.source;
            hitW = true;
          }
        }
        const key = `${Math.round(s.soul.x / 5)}_${Math.round(s.soul.y / 5)}_${Math.round(s.soul.vy / 40)}_${s.soulMode}_${s.hits}`;
        if (seen.has(key)) continue;
        seen.add(key);
        next.push({ s, score: -s.hits * 10000 + hazardScore(s, box) });
      }
    }
    next.sort((a, b) => b.score - a.score);
    beam = next.slice(0, beamWidth).map((c) => c.s);
  }
  return { hits: beam[0].hits, firstHitSource: beam[0].firstHitSource };
}

test('Wall Slams: standing still still takes damage, prompt escape clears all 4 directions at 30/60/75/120 FPS', () => {
  const dirs: BlueWallDir[] = ['down', 'up', 'left', 'right'];
  for (const dir of dirs) {
    for (const fps of [30, 60, 75, 120]) {
      const dt = 1 / fps;
      const box = scaleBlueBox(235, 175);

      // Failing to react properly must still be punished (holding jump on 'up', idling on 'down'/'left'/'right')
      const pmIdle = new BlueProjectileManager();
      pmIdle.playAudio = false;
      const soulIdle: BlueSoulState = { x: box.x + box.w / 2, y: box.y + box.h / 2, vy: 0, grounded: false, moving: false };
      pmIdle.spawnWallSlam(dir, 0.38, 0.24, 35 * BLUE_SCALE, 6);
      let idleHits = 0;
      for (let t = 0; t < 0.7; t += dt) {
        pmIdle.update(dt, box, soulIdle, { playAudio: false });
        stepBlueSoulWithManager(dt, box, soulIdle, 'blue', pmIdle, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
        if (pmIdle.checkCollisions(soulIdle, box) > 0) idleHits++;
      }
      if (dir !== 'up') {
        assert.ok(idleHits > 0, `Standing still on ${dir} slam @ ${fps}FPS must still take damage`);
      }

      // Prompt escape must clear cleanly with 0 hits
      const pmEsc = new BlueProjectileManager();
      pmEsc.playAudio = false;
      const soulEsc: BlueSoulState = { x: box.x + box.w / 2, y: box.y + box.h / 2, vy: 0, grounded: false, moving: false };
      pmEsc.spawnWallSlam(dir, 0.38, 0.24, 35 * BLUE_SCALE, 6);
      let escHits = 0;
      for (let t = 0; t < 0.7; t += dt) {
        const ws = pmEsc.wallSlams[0];
        const escaping = ws ? ws.timer >= ws.warnTime : true;
        pmEsc.update(dt, box, soulEsc, { playAudio: false });
        stepBlueSoulWithManager(dt, box, soulEsc, 'blue', pmEsc, {
          moveX: escaping ? (dir === 'left' ? 1 : dir === 'right' ? -1 : 0) : 0,
          moveY: 0,
          jumpHeld: escaping && dir === 'down',
          focusing: false,
        });
        if (pmEsc.checkCollisions(soulEsc, box) > 0) escHits++;
      }
      assert.equal(escHits, 0, `Prompt escape on ${dir} slam @ ${fps}FPS must take 0 hits`);
    }
  }
});

test('Blue Fairness Solver: Rounds 10, 17, 18, 22, 23, 24, and 26 are solvable with 0 hits', () => {
  for (const r of [10, 24, 26]) {
    const res = beamSearchRound(r, 60, 64);
    assert.equal(res.hits, 0, `Round ${r} @ 60FPS should be solvable with 0 hits (got ${res.hits}, first=${res.firstHitSource})`);
  }
  for (const r of [17, 18, 22, 23]) {
    for (const fps of [30, 60, 75, 120]) {
      const res = beamSearchRound(r, fps, 64);
      assert.equal(res.hits, 0, `Round ${r} @ ${fps}FPS should be solvable with 0 hits (got ${res.hits}, first=${res.firstHitSource})`);
    }
  }
});

test('Fixed-timestep engine consistency: Rounds 22 & 23 produce identical spawns and soul position at 30/60/75/120 FPS', () => {
  for (const round of [22, 23]) {
    const results: Array<{ fps: number; bones: number; beams: number; slams: number; blades: number; x: number; y: number }> = [];
    for (const fps of [30, 60, 75, 120]) {
      const engine = new ShatteredtaleEngine(() => {});
      const anyEng = engine as unknown as {
        flags: ReturnType<typeof createInitialFlags>;
        stats: ReturnType<typeof createInitialStats>;
        startBattle: (id: EnemyId, onWin?: string) => void;
        startDodgePhase: () => void;
        battle: {
          blueRound: number;
          bluePm: BlueProjectileManager;
          blueSoul: BlueSoulState;
          blueKarma: number;
          subPhase: string;
        };
      };
      anyEng.flags = { ...createInitialFlags(), killsCount: 100, zackOutcome: 'killed', act5Started: true };
      anyEng.stats = { ...createInitialStats(), lv: 19, hp: 92, maxHp: 92 };
      anyEng.startBattle('blue_boss', 'blue_boss_complete');
      anyEng.battle.blueRound = round;
      anyEng.startDodgePhase();

      const seenBones = new Set<object>();
      const seenBeams = new Set<object>();
      const seenSlams = new Set<object>();
      const seenBlades = new Set<object>();
      const dt = 1 / fps;
      const frames = Math.round(4.0 * fps);
      for (let i = 0; i < frames; i++) {
        anyEng.stats.hp = 92;
        anyEng.battle.blueKarma = 0;
        engine.step(dt);
        for (const it of anyEng.battle.bluePm.items) seenBones.add(it);
        for (const bm of anyEng.battle.bluePm.beams) seenBeams.add(bm);
        for (const ws of anyEng.battle.bluePm.wallSlams) seenSlams.add(ws);
        for (const bt of anyEng.battle.bluePm.bladeTelegraphs) seenBlades.add(bt);
      }
      results.push({
        fps,
        bones: seenBones.size,
        beams: seenBeams.size,
        slams: seenSlams.size,
        blades: seenBlades.size,
        x: Number(anyEng.battle.blueSoul.x.toFixed(3)),
        y: Number(anyEng.battle.blueSoul.y.toFixed(3)),
      });
    }
    const base = results[0];
    for (const r of results.slice(1)) {
      assert.equal(r.bones, base.bones, `R${round} bones differ: ${r.fps}FPS=${r.bones} vs 30FPS=${base.bones}`);
      assert.equal(r.beams, base.beams, `R${round} beams differ: ${r.fps}FPS=${r.beams} vs 30FPS=${base.beams}`);
      assert.equal(r.slams, base.slams, `R${round} slams differ: ${r.fps}FPS=${r.slams} vs 30FPS=${base.slams}`);
      assert.equal(r.blades, base.blades, `R${round} blades differ: ${r.fps}FPS=${r.blades} vs 30FPS=${base.blades}`);
      assert.ok(Math.abs(r.x - base.x) < 0.05 && Math.abs(r.y - base.y) < 0.05, `R${round} soul pos drift at ${r.fps}FPS`);
    }
  }
});

test('Verbatim Blue Last Breath Phase 1 dialogues, all 12 death variations without repetition, and no old kill-count lines', () => {
  assert.equal(BLUE_DIALOGUES.introSequence.length, 9);
  assert.equal(BLUE_DIALOGUES.deathReencounterDialogues.length, 12);
  assert.equal(BLUE_DIALOGUES.dodgeDialogues.early.length, 8);
  assert.equal(BLUE_DIALOGUES.dodgeDialogues.mid.length, 9);
  assert.equal(BLUE_DIALOGUES.dodgeDialogues.late.length, 7);
  assert.equal(BLUE_DIALOGUES.flavorTexts.length, 8);
  assert.equal(BLUE_DIALOGUES.talkDialogues.length, 4);
  assert.equal(BLUE_DIALOGUES.mercyReactions.length, 3);
  assert.equal(BLUE_DIALOGUES.preBattleSpeech.length, 3);
  assert.equal(BLUE_DIALOGUES.postIntroAttack.length, 2);
  assert.equal(BLUE_DIALOGUES.victoryEnding.length, 4);
  assert.equal(BLUE_CHECK_REPLY, 'Hm. Analisando minhas estatísticas? Não vai te salvar.');
  assert.equal(BLUE_ITEM_REPLY, 'Aproveite enquanto pode. Ainda não terminamos.');
  assert.equal(getBlueRoundSpeech(1), BLUE_ROUND_1_OVERRIDE);

  // Cycle all 12 death variations with no repetition and no appended death counts
  resetBlueMemoryForTest();
  const seen = new Set<string>();
  for (let i = 1; i <= 12; i++) {
    const mem = recordBlueDeath();
    const seq = getBlueDeathSequence(mem.deaths, mem.lastIntroIdx);
    const joined = seq.map((l) => l.text).join('|');
    assert.ok(!seen.has(joined), `Death variation #${i} repeated before exhausting all 12`);
    assert.ok(!/mortes até aqui|derrotas nesse mesmo corredor/i.test(joined), `Death line #${i} must not append kill/death count`);
    seen.add(joined);
  }
  assert.equal(seen.size, 12);
  resetBlueMemoryForTest();

  // Judgement Hall genocide confrontation uses exact HTML introSequence + choiceQuestion + preBattleSpeech
  const genoFlags = {
    ...createInitialFlags(),
    killsCount: 100,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'killed' as const,
    mettatonOutcome: 'killed' as const,
    act5Started: true,
  };
  const hall = getNewHomeEventDialogue('judgement_hall_confrontation', genoFlags);
  assert.ok(hall && hall.length === 10);
  assert.equal(hall[0].text, '...Então você realmente chegou até aqui.');
  assert.equal(hall[9].text, 'Você realmente quer isso?');
  assert.deepEqual(
    hall[9].choices?.map((c) => c.label),
    ['Sim.', 'Não.']
  );
  assert.ok(!hall.some((l) => /esvaziar o Subterrâneo|Você apagou Snowdin/i.test(l.text)));

  const postBlue = getNewHomeEventDialogue('post_blue_genocide_dialogue', genoFlags);
  assert.ok(postBlue && postBlue.length === 5);
  assert.equal(postBlue[0].text, '...Heh. Então... no fim das contas... você conseguiu.');
  assert.equal(postBlue[3].text, 'Mas... não acabou...');

  // Ensure no Phase 2 cutscene strings are exported from BLUE_DIALOGUES
  assert.equal('charaPhase2Lines' in BLUE_DIALOGUES, false);
  assert.equal('bluePhase2Cutscene' in BLUE_DIALOGUES, false);
  assert.equal('gasterPhase2Cutscene' in BLUE_DIALOGUES, false);
});

test('Analog Virtual Joystick math: deadzone, gradual 360° intensity, clamping, menu threshold & engine analog movement', () => {
  const maxR = 33;
  // Center / inside deadzone
  const c = computeJoystickVector(0, 0, maxR);
  assert.equal(c.active, false);
  assert.equal(c.magnitude, 0);

  const dz = computeJoystickVector(3, 2, maxR);
  assert.equal(dz.active, false);
  assert.equal(dz.x, 0);
  assert.equal(dz.y, 0);

  // Half displacement produces gradual intensity (0 < mag < 1)
  const half = computeJoystickVector(maxR * 0.57, 0, maxR);
  assert.equal(half.active, true);
  assert.ok(half.magnitude > 0.4 && half.magnitude < 0.6, `Expected ~0.5, got ${half.magnitude}`);
  assert.ok(half.x > 0.4 && half.x < 0.6);
  assert.equal(Math.abs(half.y) < 1e-6, true);

  // Diagonal 45° clamped to maxR with unit magnitude 1
  const diag = computeJoystickVector(100, 100, maxR);
  assert.ok(Math.abs(diag.magnitude - 1) < 1e-6);
  assert.ok(Math.abs(Math.hypot(diag.knobX, diag.knobY) - maxR) < 1e-6);
  assert.ok(Math.abs(diag.x - Math.SQRT1_2) < 1e-4);
  assert.ok(Math.abs(diag.y - Math.SQRT1_2) < 1e-4);

  // Menu cardinal threshold
  assert.equal(getJoystickCardinal(0.2, 0.1), null);
  assert.equal(getJoystickCardinal(0.8, 0.1), 'right');
  assert.equal(getJoystickCardinal(-0.1, -0.8), 'up');

  // Engine applies fractional analog speed proportionally in Blue battle
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: ReturnType<typeof createInitialStats>;
    startBattle: (id: EnemyId, onWin?: string) => void;
    startDodgePhase: () => void;
    battle: { blueRound: number; bluePm: BlueProjectileManager; blueSoul: BlueSoulState; blueSoulMode: BlueSoulMode };
  };
  anyEng.flags = { ...createInitialFlags(), killsCount: 100, zackOutcome: 'killed', act5Started: true };
  anyEng.stats = { ...createInitialStats(), lv: 19, hp: 92, maxHp: 92 };
  anyEng.startBattle('blue_boss', 'blue_boss_complete');
  anyEng.battle.blueRound = 10; // red soul mode
  anyEng.startDodgePhase();
  anyEng.battle.bluePm.clear();

  const x0 = anyEng.battle.blueSoul.x;
  engine.setTouchDpad(0.5, 0);
  for (let i = 0; i < 6; i++) engine.step(1 / 60);
  const halfDist = anyEng.battle.blueSoul.x - x0;
  engine.setTouchDpad(0, 0);

  const x1 = anyEng.battle.blueSoul.x;
  engine.setTouchDpad(1, 0);
  for (let i = 0; i < 6; i++) engine.step(1 / 60);
  const fullDist = anyEng.battle.blueSoul.x - x1;
  engine.setTouchDpad(0, 0);

  assert.ok(halfDist > 3 && halfDist < BLUE_SOUL_SPEED * 0.08, `Expected half analog speed (~5.07px), got ${halfDist}`);
  assert.ok(Math.abs(fullDist / halfDist - 2) < 0.05, `Full stick (${fullDist}) should move ~2x faster than half stick (${halfDist})`);
});

test('Death re-encounter skips initial intro and plays only the matching death variation directly into Round 0', () => {
  const genoFlags = {
    ...createInitialFlags(),
    killsCount: 100,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    torielOutcome: 'killed' as const,
    zackOutcome: 'killed' as const,
    undyneOutcome: 'killed' as const,
    mettatonOutcome: 'killed' as const,
    act5Started: true,
  };

  resetBlueMemoryForTest();
  // First encounter (deaths === 0): plays introSequence + choiceQuestion
  const first = getNewHomeEventDialogue('judgement_hall_confrontation', genoFlags);
  assert.ok(first && first.length === 10);
  assert.equal(first[0].text, BLUE_DIALOGUES.introSequence[0].text);
  assert.equal(first[9].text, BLUE_DIALOGUES.choiceQuestion.text);

  // Deaths 1..12: MUST skip introSequence, choiceQuestion, and preBattleSpeech completely
  for (let d = 1; d <= 12; d++) {
    const mem = recordBlueDeath();
    const expected = BLUE_DIALOGUES.deathReencounterDialogues[d - 1];
    assert.equal(mem.deaths, d);
    const reenc = getNewHomeEventDialogue('judgement_hall_confrontation', genoFlags);
    assert.ok(reenc && reenc.length === expected.length, `Death #${d} length mismatch`);
    for (let i = 0; i < expected.length; i++) {
      assert.equal(reenc[i].text, expected[i].text, `Death #${d} line ${i} mismatch`);
    }
    assert.equal(reenc[reenc.length - 1].onCompleteAction, 'start_blue_boss_battle');
    assert.ok(!reenc.some((l) => l.text === BLUE_DIALOGUES.introSequence[0].text));
    assert.ok(!reenc.some((l) => l.text === BLUE_DIALOGUES.choiceQuestion.text));
    assert.ok(!reenc.some((l) => l.text === BLUE_DIALOGUES.preBattleSpeech[0].text));
  }

  // Triggering start_blue_boss_battle after death enters Round 0 dodge immediately (no duplicate speech!)
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: ReturnType<typeof createInitialStats>;
    executeAction: (action: string) => void;
    battle: {
      enemyId: string;
      subPhase: string;
      blueRound: number;
      blueSpeechQueue: string[];
    } | null;
  };
  anyEng.flags = { ...genoFlags };
  anyEng.stats = { ...createInitialStats(), lv: 19, hp: 92, maxHp: 92 };
  anyEng.executeAction('start_blue_boss_battle');
  assert.ok(anyEng.battle && anyEng.battle.enemyId === 'blue_boss');
  assert.equal(anyEng.battle.subPhase, 'dodge');
  assert.equal(anyEng.battle.blueRound, 0);
  assert.equal(anyEng.battle.blueSpeechQueue.length, 0);

  resetBlueMemoryForTest();
});

test('Human-fairness geometry invariants across Rounds 0-26: no slam overlap, no skipped gap index, and no >75% horizontal jump', () => {
  const dt = 1 / 120;
  for (let r = 0; r <= 26; r++) {
    const pat = createBlueRoundPattern(r);
    const box = scaleBlueBox(pat.boxSize.w, pat.boxSize.h);
    const pm = new BlueProjectileManager();
    pm.playAudio = false;
    const soul: BlueSoulState = {
      x: box.x + box.w / 2,
      y: pat.soulMode === 'blue' ? box.y + box.h - BLUE_MARGIN : box.y + box.h / 2,
      vy: 0,
      grounded: pat.soulMode === 'blue',
      moving: false,
    };
    pat.init?.(box, pm, soul);
    const slams: Array<{ t: number; end: number; dir: string }> = [];
    const seenSlams = new Set<object>();
    const hWalls: Array<{ t: number; gapX: number; gapW: number }> = [];

    const total = Math.ceil(pat.duration / dt);
    for (let i = 0; i < total; i++) {
      const t = i * dt;
      const prevItems = pm.items.length;
      pat.update(dt, t, box, pm, soul, { playAudio: false });
      const added = pm.items.slice(prevItems);
      if (added.length === 2 && Math.abs(added[0].vy) > 0 && Math.abs(added[0].vx) < 1) {
        const sorted = [...added].sort((a, b) => a.x - b.x);
        const l = sorted[0].x + sorted[0].w / 2;
        const ri = sorted[1].x - sorted[1].w / 2;
        const gapW = ri - l;
        if (gapW > 10 && gapW < box.w - 10) {
          hWalls.push({ t, gapX: (l + ri) / 2, gapW });
        }
      }
      for (const ws of pm.wallSlams) {
        if (!seenSlams.has(ws)) {
          seenSlams.add(ws);
          slams.push({ t, end: t + ws.warnTime + ws.activeTime, dir: ws.dir });
        }
      }
      pm.update(dt, box, soul, { playAudio: false });
    }

    for (let i = 1; i < slams.length; i++) {
      const gap = slams[i].t - slams[i - 1].end;
      assert.ok(
        gap >= 0.08,
        `Round ${r} wall slam overlap/too-tight gap=${gap.toFixed(3)}s (${slams[i - 1].dir}->${slams[i].dir})`
      );
    }

    for (let i = 1; i < hWalls.length; i++) {
      const prev = hWalls[i - 1];
      const cur = hWalls[i];
      const deltaT = cur.t - prev.t;
      if (deltaT < 0.05 || deltaT > 1.2) continue;
      const minDist = Math.max(0, Math.abs(cur.gapX - prev.gapX) - (cur.gapW + prev.gapW) / 2 + 4.5);
      const ratio = minDist / (BLUE_SOUL_SPEED * deltaT);
      assert.ok(
        ratio < 0.75,
        `Round ${r} horizontal gap jump too tight at t=${prev.t.toFixed(2)}->${cur.t.toFixed(2)}s (${(ratio * 100).toFixed(0)}%)`
      );
    }
  }
});

test('Blue soul responsiveness: coyote time and jump buffer trigger instant jumps for mobile & keyboard', () => {
  const box = scaleBlueBox(280, 165);
  const pm = new BlueProjectileManager();
  pm.playAudio = false;
  const dt = 1 / 60;

  // Coyote time: walking off a platform gives a short grace window to still jump
  const soulCoyote: BlueSoulState = { x: box.x + box.w / 2, y: box.y + box.h / 2, vy: 0, grounded: true, moving: false };
  // One frame after becoming ungrounded (grounded=false, within 0.07s coyote window)
  stepBlueSoulWithManager(dt, box, soulCoyote, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
  assert.equal(soulCoyote.grounded, false);
  assert.ok((soulCoyote.coyoteTimer ?? 0) > 0, 'Coyote timer must stay active right after leaving ground');
  stepBlueSoulWithManager(dt, box, soulCoyote, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: true, focusing: false });
  assert.ok(soulCoyote.vy < -100, `Coyote jump should launch upward (got vy=${soulCoyote.vy})`);

  // Jump buffer: pressing jump slightly before landing triggers jump on landing frame
  const soulBuf: BlueSoulState = {
    x: box.x + box.w / 2,
    y: box.y + box.h - BLUE_MARGIN - 3,
    vy: 140,
    grounded: false,
    moving: false,
  };
  // Tap jump in mid-air just above the floor
  stepBlueSoulWithManager(dt, box, soulBuf, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: true, focusing: false });
  // Release just before touching floor; buffer should still fire on landing
  const floorY = box.y + box.h - BLUE_MARGIN;
  stepBlueSoulWithManager(dt, box, soulBuf, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
  let minY = soulBuf.y;
  let minVy = soulBuf.vy;
  for (let i = 0; i < 4; i++) {
    stepBlueSoulWithManager(dt, box, soulBuf, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
    if (soulBuf.y < minY) minY = soulBuf.y;
    if (soulBuf.vy < minVy) minVy = soulBuf.vy;
  }
  assert.ok(minVy < -20 && minY < floorY - 0.5, `Buffered jump should fire on landing (minVy=${minVy}, minY=${minY}, floorY=${floorY})`);
});

test('Suspect rounds R6, R7, and R10 stay punishing when idle yet comfortably human-reactable', () => {
  const dt = 1 / 120;
  // R6 & R7: floor bone cadence >= 0.62s and standing still takes real damage
  for (const r of [6, 7]) {
    const pat = createBlueRoundPattern(r);
    const box = scaleBlueBox(pat.boxSize.w, pat.boxSize.h);
    const pm = new BlueProjectileManager();
    pm.playAudio = false;
    const soul: BlueSoulState = {
      x: box.x + box.w / 2,
      y: box.y + box.h - BLUE_MARGIN,
      vy: 0,
      grounded: true,
      moving: false,
    };
    pat.init?.(box, pm, soul);
    let hits = 0;
    let inv = 0;
    for (let i = 0; i < Math.ceil(pat.duration / dt); i++) {
      const t = i * dt;
      pat.update(dt, t, box, pm, soul, { playAudio: false });
      pm.update(dt, box, soul, { playAudio: false });
      stepBlueSoulWithManager(dt, box, soul, 'blue', pm, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
      if (inv > 0) inv -= dt;
      else if (pm.checkCollisions(soul, box) > 0) {
        hits++;
        inv = 0.12;
      }
    }
    assert.ok(hits >= 4, `Round ${r} should still punish standing still (got ${hits} hits)`);
  }

  // R10: 3-bone trios have >= 0.40s spacing between walls, +180ms reaction ratio <= 0.50, and punish standing still
  const pat10 = createBlueRoundPattern(10);
  const box10 = scaleBlueBox(pat10.boxSize.w, pat10.boxSize.h);
  const pm10 = new BlueProjectileManager();
  pm10.playAudio = false;
  const soul10: BlueSoulState = { x: box10.x + box10.w / 2, y: box10.y + box10.h / 2, vy: 0, grounded: false, moving: false };
  let idleHits10 = 0;
  let inv10 = 0;
  let trioCount = 0;
  for (let i = 0; i < Math.ceil(pat10.duration / dt); i++) {
    const t = i * dt;
    const prev = pm10.items.length;
    pat10.update(dt, t, box10, pm10, soul10, { playAudio: false });
    const added = pm10.items.slice(prev);
    if (added.length === 6) {
      trioCount++;
      const walls = [0, 1, 2].map((p) => {
        const pair = added.slice(p * 2, p * 2 + 2).sort((a, b) => a.y - b.y);
        const top = pair[0].y + pair[0].h / 2;
        const bot = pair[1].y - pair[1].h / 2;
        return { gapY: (top + bot) / 2, gapH: bot - top, speed: Math.abs(pair[0].vx), x0: pair[0].x };
      });
      const wallDt = Math.abs(walls[1].x0 - walls[0].x0) / walls[0].speed;
      assert.ok(wallDt >= 0.4, `R10 trio ${trioCount} wall spacing too fast: ${wallDt.toFixed(2)}s`);
      for (let p = 1; p < 3; p++) {
        const a = walls[p - 1];
        const b = walls[p];
        const dist = Math.max(0, Math.abs(b.gapY - a.gapY) - (a.gapH + b.gapH) / 2 + 9);
        const reactRatio = dist / (BLUE_SOUL_SPEED * Math.max(0.05, wallDt - 0.18));
        assert.ok(reactRatio <= 0.5, `R10 trio ${trioCount} p${p - 1}->${p} +180ms ratio too high: ${(reactRatio * 100).toFixed(0)}%`);
      }
    }
    pm10.update(dt, box10, soul10, { playAudio: false });
    stepBlueSoulWithManager(dt, box10, soul10, 'red', pm10, { moveX: 0, moveY: 0, jumpHeld: false, focusing: false });
    if (inv10 > 0) inv10 -= dt;
    else if (pm10.checkCollisions(soul10, box10) > 0) {
      idleHits10++;
      inv10 = 0.12;
    }
  }
  assert.equal(trioCount, 8);
  assert.ok(idleHits10 >= 6, `Round 10 should still punish standing still (got ${idleHits10} hits)`);
});

test('Round 7 platforms never overlap vertically and Round 12 wall crossings arrive synchronized within human speed', () => {
  const dt = 1 / 120;

  // Round 7: no two horizontally overlapping platforms share the same height
  const pat7 = createBlueRoundPattern(7);
  const box7 = scaleBlueBox(pat7.boxSize.w, pat7.boxSize.h);
  const pm7 = new BlueProjectileManager();
  pm7.playAudio = false;
  const soul7: BlueSoulState = {
    x: box7.x + box7.w / 2,
    y: box7.y + box7.h - BLUE_MARGIN,
    vy: 0,
    grounded: true,
    moving: false,
  };
  pat7.init?.(box7, pm7, soul7);
  for (let i = 0; i < Math.ceil(pat7.duration / dt); i++) {
    pat7.update(dt, i * dt, box7, pm7, soul7, { playAudio: false });
    pm7.update(dt, box7, soul7, { playAudio: false });
    for (let a = 0; a < pm7.platforms.length; a++) {
      for (let b = a + 1; b < pm7.platforms.length; b++) {
        const pa = pm7.platforms[a];
        const pb = pm7.platforms[b];
        if (Math.abs(pa.x - pb.x) < (pa.w + pb.w) / 2) {
          const dy = Math.abs(pa.y - pb.y);
          assert.ok(
            dy >= 30 * BLUE_SCALE,
            `Round 7 platforms overlapped vertically at t=${(i * dt).toFixed(2)}s (dy=${dy.toFixed(1)}px)`
          );
        }
      }
    }
  }

  // Round 12: every wave arrives synchronized (|arrX - arrY| < 0.02s) with fair +180ms travel ratio
  const pat12 = createBlueRoundPattern(12);
  const box12 = scaleBlueBox(pat12.boxSize.w, pat12.boxSize.h);
  const pm12 = new BlueProjectileManager();
  pm12.playAudio = false;
  const soul12: BlueSoulState = {
    x: box12.x + box12.w / 2,
    y: box12.y + box12.h / 2,
    vy: 0,
    grounded: false,
    moving: false,
  };
  let prevX = box12.x + box12.w / 2;
  let prevY = box12.y + box12.h / 2;
  let prevArr = 0;
  let waveCount = 0;
  for (let i = 0; i < Math.ceil(pat12.duration / dt); i++) {
    const t = i * dt;
    const prevLen = pm12.items.length;
    pat12.update(dt, t, box12, pm12, soul12, { playAudio: false });
    const added = pm12.items.slice(prevLen);
    if (added.length === 4) {
      waveCount++;
      const vPair = added.filter((b) => Math.abs(b.vx) > 0).sort((a, b) => a.y - b.y);
      const hPair = added.filter((b) => Math.abs(b.vy) > 0).sort((a, b) => a.x - b.x);
      const gx = (hPair[0].x + hPair[0].w / 2 + (hPair[1].x - hPair[1].w / 2)) / 2;
      const gy = (vPair[0].y + vPair[0].h / 2 + (vPair[1].y - vPair[1].h / 2)) / 2;
      const tArrX = t + (gx - vPair[0].x) / vPair[0].vx;
      const tArrY = t + (gy - hPair[0].y) / hPair[0].vy;
      assert.ok(Math.abs(tArrX - tArrY) < 0.02, `R12 wave ${waveCount} walls desynced: ${Math.abs(tArrX - tArrY).toFixed(3)}s`);
      const dT = Math.min(tArrX, tArrY) - prevArr;
      const dist = Math.hypot(gx - prevX, gy - prevY);
      const edgeRatio = Math.max(0, dist - 22) / (BLUE_SOUL_SPEED * Math.max(0.05, dT - 0.18));
      assert.ok(edgeRatio <= 0.55, `R12 wave ${waveCount} too tight: ${(edgeRatio * 100).toFixed(0)}%`);
      prevX = gx;
      prevY = gy;
      prevArr = Math.max(tArrX, tArrY);
    }
    pm12.update(dt, box12, soul12, { playAudio: false });
  }
  assert.ok(waveCount >= 8, `Expected at least 8 waves in Round 12, got ${waveCount}`);
});

test('Blue Karma (KR) continues draining during menus, speech, and after healing, never killing on its own (stops at 1 HP)', () => {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: ReturnType<typeof createInitialFlags>;
    stats: ReturnType<typeof createInitialStats>;
    startBattle: (id: EnemyId, onWin?: string) => void;
    battle: {
      subPhase: string;
      blueKarma: number;
      blueKarmaTimer: number;
    };
  };
  anyEng.flags = { ...createInitialFlags(), killsCount: 100, zackOutcome: 'killed', act5Started: true };
  anyEng.stats = { ...createInitialStats(), lv: 19, hp: 50, maxHp: 92 };
  anyEng.startBattle('blue_boss', 'blue_boss_complete');

  // Menu phase: KR must drain just like in Sans fight
  anyEng.battle.subPhase = 'menu';
  anyEng.battle.blueKarma = 10;
  anyEng.battle.blueKarmaTimer = 0;
  for (let i = 0; i < 60; i++) engine.step(1 / 60); // 1 second
  assert.ok(anyEng.battle.blueKarma < 10, `KR should drain during menu (still ${anyEng.battle.blueKarma})`);
  assert.ok(anyEng.stats.hp < 50, `HP should drain with KR during menu (still ${anyEng.stats.hp})`);

  // Enemy speech phase: KR keeps draining (e.g., player healed while KR active)
  anyEng.stats.hp = 85;
  const krAfterHeal = anyEng.battle.blueKarma;
  anyEng.battle.subPhase = 'enemy_speech';
  for (let i = 0; i < 60; i++) engine.step(1 / 60);
  assert.ok(anyEng.battle.blueKarma < krAfterHeal, 'KR must keep draining after healing and during enemy_speech');
  assert.ok(anyEng.stats.hp < 85, 'Healing while KR is active must still lose HP to remaining KR');

  // Safety net: KR must NEVER kill on its own — stops at 1 HP and clears remaining KR
  anyEng.stats.hp = 4;
  anyEng.battle.blueKarma = 12;
  anyEng.battle.subPhase = 'menu';
  for (let i = 0; i < 180; i++) engine.step(1 / 60); // 3 seconds
  assert.equal(anyEng.stats.hp, 1, 'KR must stop at 1 HP and never drop to 0');
  assert.equal(anyEng.battle.blueKarma, 0, 'KR must clear once HP reaches 1');

  // end_wait phase: KR stops draining once battle is ending
  anyEng.stats.hp = 30;
  anyEng.battle.blueKarma = 8;
  anyEng.battle.subPhase = 'end_wait';
  for (let i = 0; i < 60; i++) engine.step(1 / 60);
  assert.equal(anyEng.stats.hp, 30, 'KR should not drain during end_wait');
  assert.equal(anyEng.battle.blueKarma, 8);
});



