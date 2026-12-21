import assert from 'node:assert/strict';
import test from 'node:test';
import { ZACK_SPRITE_SHEET, drawZackSprite, type ZackDirection, type ZackFrameKey } from './zackSprite';
import { PROTAGONIST_SHEETS, drawProtagonistSprite } from './protagonistSprites';
import { drawArt } from './pixelArt';
import { drawRoomObject, drawZackWalking, drawBlueWalking, drawFrisk } from './sprites';
import { createInitialFlags } from './constants';
import { buildSnowdinRooms } from './maps/snowdinMaps';
import { buildWaterfallRooms } from './maps/waterfallMaps';
import { buildNewHomeRooms } from './maps/newHomeMaps';
import type { RoomObject } from './types';

interface RectCall {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function makeMockCtx() {
  const rects: RectCall[] = [];
  let fillStyle = '#000000';
  const ctx = {
    get fillStyle() {
      return fillStyle;
    },
    set fillStyle(val: string) {
      fillStyle = String(val);
    },
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push({ x, y, w, h, color: fillStyle });
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    ellipse() {},
    fill() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    rotate() {},
  } as unknown as CanvasRenderingContext2D;
  return { ctx, rects };
}

function sig(rects: RectCall[]): string {
  return rects.map((r) => `${r.x},${r.y},${r.w},${r.h}:${r.color}`).join('|');
}

function solidBounds(rects: RectCall[]) {
  const solids = rects.filter((r) => !r.color.startsWith('rgba('));
  assert.ok(solids.length > 0, 'expected solid pixels');
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const r of solids) {
    minX = Math.min(minX, r.x);
    maxX = Math.max(maxX, r.x + r.w);
    minY = Math.min(minY, r.y);
    maxY = Math.max(maxY, r.y + r.h);
  }
  return { minX, maxX, minY, maxY };
}

const DIRS: ZackDirection[] = ['down', 'up', 'left', 'right'];
const FRAMES: ZackFrameKey[] = ['idle', 'walkA', 'walkB'];

test('V4.4 Zack sprite: exact dimensions, official human Royal Guard palette, and valid matrices', () => {
  const s = ZACK_SPRITE_SHEET;
  assert.equal(s.width, 20);
  assert.equal(s.height, 27);
  assert.equal(s.shadowWidth, 14);

  // Required official palette colors present
  assert.equal(s.palette.h, '#5b331d'); // cabelo castanho
  assert.equal(s.palette.s, '#ffd8b8'); // pele clara humana
  assert.equal(s.palette.r, '#c91f28'); // cachecol vermelho
  assert.equal(s.palette.w, '#f3f6fa'); // armadura branca
  assert.equal(s.palette.g, '#f2c43a'); // detalhes dourados
  assert.equal(s.palette.k, '#3d424d'); // botas/manoplas escuras

  for (const d of DIRS) {
    for (const f of FRAMES) {
      const rows = s.frames[d][f];
      assert.equal(rows.length, 27, `${d}.${f} height`);
      for (let y = 0; y < rows.length; y++) {
        assert.equal(rows[y].length, 20, `${d}.${f} row ${y} width`);
        for (const ch of rows[y]) {
          assert.ok(ch === '.' || ch in s.palette, `unknown glyph '${ch}' in ${d}.${f}:${y}`);
        }
      }
    }
  }

  // Front view has symmetric 1px vertical eyes at x=7 and x=12
  for (const eyeRow of [8, 9]) {
    assert.equal(s.frames.down.idle[eyeRow][7], 'o');
    assert.equal(s.frames.down.idle[eyeRow][12], 'o');
    assert.equal(s.frames.down.idle[eyeRow][6], 's');
    assert.equal(s.frames.down.idle[eyeRow][8], 's');
    assert.equal(s.frames.down.idle[eyeRow][11], 's');
    assert.equal(s.frames.down.idle[eyeRow][13], 's');
  }
});

test('V4.4 Zack sprite: 4 genuinely distinct directions and real walk animation frames', () => {
  const s = ZACK_SPRITE_SHEET;
  const idleFront = s.frames.down.idle.join('\n');
  const idleBack = s.frames.up.idle.join('\n');
  const idleLeft = s.frames.left.idle.join('\n');
  const idleRight = s.frames.right.idle.join('\n');

  // All 4 views distinct (not a mirrored front copy)
  assert.equal(new Set([idleFront, idleBack, idleLeft, idleRight]).size, 4);

  // Back view hides skin/eyes completely (pure hair + scarf + armor)
  const backHead = s.frames.up.idle.slice(0, 11).join('');
  assert.ok(!backHead.includes('s') && !backHead.includes('S'), 'back head must not show skin/face');

  // Every direction has 3 distinct frames (idle, walkA, walkB)
  for (const d of DIRS) {
    const a = s.frames[d].idle.join('\n');
    const b = s.frames[d].walkA.join('\n');
    const c = s.frames[d].walkB.join('\n');
    assert.equal(new Set([a, b, c]).size, 3, `${d} must have 3 distinct animation frames`);
  }

  // Left and right profiles are genuinely oriented (not identical)
  const frontCountLeft = s.frames.left.idle.slice(6, 10).map((r) => r.indexOf('s')).filter((i) => i >= 0);
  const frontCountRight = s.frames.right.idle.slice(6, 10).map((r) => r.indexOf('s')).filter((i) => i >= 0);
  assert.ok(frontCountLeft.every((i) => i < 10), 'left profile face sits on left side');
  assert.ok(frontCountRight.every((i) => i >= 10), 'right profile face sits on right side');
});

test('V4.4 Zack sprite: grounded feet, stable idle, walk helper, and drawArt delegation', () => {
  const cx = 100;
  const bottom = 140;

  for (const d of DIRS) {
    for (const step of [-1, 0, 1] as const) {
      const a = makeMockCtx();
      assert.equal(drawArt(a.ctx, 'zack', cx, bottom, d, step), true);
      const b = makeMockCtx();
      drawZackSprite(b.ctx, cx, bottom, d, step);
      assert.equal(sig(a.rects), sig(b.rects), `drawArt('zack') must delegate to drawZackSprite for ${d}.${step}`);

      const bounds = solidBounds(a.rects);
      assert.equal(bounds.maxY, bottom, `Zack feet must touch bottom=${bottom} for ${d}.${step}`);
      const shadows = a.rects.filter((r) => r.color.startsWith('rgba('));
      assert.ok(shadows.length >= 1, 'Zack must render a ground shadow');
      assert.equal(shadows[0].y, bottom - 1);
    }
  }

  // zack_npc idle via drawRoomObject is rock-solid across time (zero vertical jitter)
  const zackNpc: RoomObject = {
    id: 'zack_test_npc',
    x: 64,
    y: 80,
    w: 16,
    h: 22,
    sprite: 'zack_npc',
    solid: true,
    onInteractId: 'talk_zack_puzzle',
  };
  const idleSigs = [0, 0.3, 0.9, 1.7, 3.4].map((t) => {
    const m = makeMockCtx();
    drawRoomObject(m.ctx, zackNpc, t);
    assert.equal(solidBounds(m.rects).maxY, zackNpc.y + 18);
    return sig(m.rects);
  });
  assert.ok(idleSigs.every((s) => s === idleSigs[0]), 'zack_npc idle must stay completely stable');

  // Optional facing + walkPhase on RoomObject animates Zack cleanly
  const leftWalkA = makeMockCtx();
  drawRoomObject(leftWalkA.ctx, { ...zackNpc, facing: 'left', walkPhase: Math.PI / 2 }, 1.0);
  const leftWalkB = makeMockCtx();
  drawRoomObject(leftWalkB.ctx, { ...zackNpc, facing: 'left', walkPhase: (3 * Math.PI) / 2 }, 1.0);
  const rightIdle = makeMockCtx();
  drawRoomObject(rightIdle.ctx, { ...zackNpc, facing: 'right', walkPhase: 0 }, 1.0);

  assert.notEqual(sig(leftWalkA.rects), sig(leftWalkB.rects));
  assert.notEqual(sig(rightIdle.rects), idleSigs[0]);
  assert.equal(solidBounds(leftWalkA.rects).maxY, zackNpc.y + 18);

  // drawZackWalking matches drawArt idle and steps cleanly
  const zwIdle = makeMockCtx();
  drawZackWalking(zwIdle.ctx, zackNpc.x + 8, zackNpc.y + 18, 'down', 0);
  assert.equal(sig(zwIdle.rects), idleSigs[0]);
  const zwMove = makeMockCtx();
  drawZackWalking(zwMove.ctx, zackNpc.x + 8, zackNpc.y + 18, 'right', Math.PI / 2);
  assert.equal(solidBounds(zwMove.rects).maxY, zackNpc.y + 18);
  assert.notEqual(sig(zwMove.rects), idleSigs[0]);
});

test('V4.4 Zack integration: real maps spawn zack_npc with intact collisions and Frisk/Blue stay untouched', () => {
  const flags = createInitialFlags();
  const allRooms = {
    ...buildSnowdinRooms(flags),
    ...buildWaterfallRooms(flags),
    ...buildNewHomeRooms(flags),
  };

  let foundCount = 0;
  for (const [roomId, room] of Object.entries(allRooms)) {
    const zacks = room.objects.filter((o) => o.sprite === 'zack_npc');
    if (zacks.length > 0) {
      foundCount += zacks.length;
      for (const z of zacks) {
        assert.equal(z.solid, true, `${roomId}:${z.id} must preserve solid collision`);
        assert.ok(z.onInteractId.length > 0, `${roomId}:${z.id} must preserve interaction id`);
        const m = makeMockCtx();
        drawRoomObject(m.ctx, z, 0.5);
        assert.equal(solidBounds(m.rects).maxY, z.y + 18, `${roomId}:${z.id} anchored on floor`);
      }
    }
  }
  assert.ok(foundCount >= 7, `expected at least 7 active Zack map spawns, found ${foundCount}`);

  // Frisk and Blue remain 100% intact with their official V4.3 sheets
  assert.equal(PROTAGONIST_SHEETS.frisk.width, 18);
  assert.equal(PROTAGONIST_SHEETS.frisk.height, 24);
  assert.equal(PROTAGONIST_SHEETS.blue.width, 18);
  assert.equal(PROTAGONIST_SHEETS.blue.height, 26);

  const f1 = makeMockCtx();
  drawFrisk(f1.ctx, 40, 60, 'down', 0);
  const f2 = makeMockCtx();
  drawProtagonistSprite(f2.ctx, 'frisk', 48, 76, 'down', 0);
  assert.equal(sig(f1.rects), sig(f2.rects));

  const b1 = makeMockCtx();
  drawBlueWalking(b1.ctx, 80, 100, 'right', 0, 1.0);
  const b2 = makeMockCtx();
  drawProtagonistSprite(b2.ctx, 'blue', 80, 100, 'right', 0);
  assert.equal(sig(b1.rects), sig(b2.rects));

  // Verify Zack is taller than Frisk and Blue (15yo human teenager proportions)
  const zB = makeMockCtx();
  drawArt(zB.ctx, 'zack', 100, 120, 'down', 0);
  const bB = makeMockCtx();
  drawArt(bB.ctx, 'blue', 100, 120, 'down', 0);
  const fB = makeMockCtx();
  drawArt(fB.ctx, 'frisk', 100, 120, 'down', 0);
  assert.ok(solidBounds(zB.rects).minY < solidBounds(bB.rects).minY, 'Zack taller than Blue');
  assert.ok(solidBounds(bB.rects).minY < solidBounds(fB.rects).minY, 'Blue taller than Frisk');
});
