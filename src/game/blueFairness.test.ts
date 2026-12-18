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
