import assert from 'node:assert/strict';
import test from 'node:test';
import { drawArt } from './pixelArt';
import {
  drawProtagonistSprite,
  PROTAGONIST_SHEETS,
  type SpriteDirection,
} from './protagonistSprites';
import { drawBlueWalking, drawFrisk, drawRoomObject } from './sprites';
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
    set fillStyle(v: string) {
      fillStyle = v;
    },
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push({ x, y, w, h, color: fillStyle });
    },
  } as unknown as CanvasRenderingContext2D;
  return { ctx, rects };
}

function solidBounds(rects: RectCall[]) {
  const solid = rects.filter((r) => !r.color.startsWith('rgba('));
  assert.ok(solid.length > 0, 'Sprite must draw visible opaque pixels');
  const minX = Math.min(...solid.map((r) => r.x));
  const maxX = Math.max(...solid.map((r) => r.x + r.w));
  const minY = Math.min(...solid.map((r) => r.y));
  const maxY = Math.max(...solid.map((r) => r.y + r.h));
  return { minX, maxX, minY, maxY, solid };
}

function rectSignature(rects: RectCall[]) {
  return rects.map((r) => `${r.x},${r.y},${r.w},${r.h},${r.color}`).join('|');
}

const DIRECTIONS: SpriteDirection[] = ['down', 'up', 'left', 'right'];

test('V4.3 sprites: matrix integrity, exact dimensions, and palette fidelity for Frisk and Blue', () => {
  assert.equal(PROTAGONIST_SHEETS.frisk.width, 18);
  assert.equal(PROTAGONIST_SHEETS.frisk.height, 24);
  assert.equal(PROTAGONIST_SHEETS.blue.width, 18);
  assert.equal(PROTAGONIST_SHEETS.blue.height, 26);

  for (const name of ['frisk', 'blue'] as const) {
    const sh = PROTAGONIST_SHEETS[name];
    for (const dir of DIRECTIONS) {
      for (const fk of ['idle', 'walkA', 'walkB'] as const) {
        const rows = sh.frames[dir][fk];
        assert.equal(rows.length, sh.height, `${name}.${dir}.${fk} height`);
        for (let y = 0; y < rows.length; y++) {
          assert.equal(rows[y].length, sh.width, `${name}.${dir}.${fk} row ${y} width`);
          for (const ch of rows[y]) {
            assert.ok(
              ch === '.' || ch in sh.palette,
              `${name}.${dir}.${fk} row ${y} unknown char "${ch}"`
            );
          }
        }
      }
    }
  }

  // Palette checks against official references
  assert.equal(PROTAGONIST_SHEETS.frisk.palette.h, '#6b3e1c');
  assert.equal(PROTAGONIST_SHEETS.frisk.palette.b, '#129cf0');
  assert.equal(PROTAGONIST_SHEETS.frisk.palette.p, '#ff3898');
  assert.equal(PROTAGONIST_SHEETS.frisk.palette.l, '#1c326e');
  assert.equal(PROTAGONIST_SHEETS.frisk.palette.k, '#522f1c');

  assert.equal(PROTAGONIST_SHEETS.blue.palette.h, '#1972db');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.e, '#ffffff');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.i, '#ff96b4');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.j, '#155cd4');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.w, '#f2f6ff');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.k, '#1a1a22');
  assert.equal(PROTAGONIST_SHEETS.blue.palette.f, '#ff96b4');
});

test('V4.3 sprites: all 4 directions are genuinely distinct (not mirrored front) and all walk cycles animate', () => {
  for (const name of ['frisk', 'blue'] as const) {
    const sh = PROTAGONIST_SHEETS[name];
    const downIdle = sh.frames.down.idle.join('\n');
    const upIdle = sh.frames.up.idle.join('\n');
    const leftIdle = sh.frames.left.idle.join('\n');
    const rightIdle = sh.frames.right.idle.join('\n');

    assert.notEqual(downIdle, upIdle, `${name}: up must differ from down`);
    assert.notEqual(downIdle, leftIdle, `${name}: left must differ from down`);
    assert.notEqual(downIdle, rightIdle, `${name}: right must differ from down`);
    assert.notEqual(leftIdle, rightIdle, `${name}: left and right must face opposite sides`);

    // Back view must contain zero face skin pixels in the head region
    const headEnd = name === 'blue' ? 11 : 10;
    for (let y = 0; y < headEnd; y++) {
      assert.equal(
        sh.frames.up.idle[y].includes('s') || sh.frames.up.idle[y].includes('S'),
        false,
        `${name} back view row ${y} must not show front face skin`
      );
    }

    // Blue back view must NOT show front white zipper/undershirt
    if (name === 'blue') {
      for (let y = 12; y <= 18; y++) {
        assert.equal(
          sh.frames.up.idle[y].includes('w') || sh.frames.up.idle[y].includes('e'),
          false,
          `Blue back view row ${y} must not show front white shirt/zipper`
        );
      }
      // Blue back view ears must NOT show pink inner face
      for (let y = 0; y <= 4; y++) {
        assert.equal(
          sh.frames.up.idle[y].includes('i') || sh.frames.up.idle[y].includes('I'),
          false,
          `Blue back view ear row ${y} should show white ear back`
        );
      }
    }

    // Every direction has 3 distinct frames (idle, walkA, walkB)
    for (const dir of DIRECTIONS) {
      const idle = sh.frames[dir].idle.join('\n');
      const walkA = sh.frames[dir].walkA.join('\n');
      const walkB = sh.frames[dir].walkB.join('\n');
      assert.notEqual(idle, walkA, `${name}.${dir}: walkA must differ from idle`);
      assert.notEqual(idle, walkB, `${name}.${dir}: walkB must differ from idle`);
      assert.notEqual(walkA, walkB, `${name}.${dir}: walkA must differ from walkB`);
    }
  }
});

test('V4.3 sprites: grounded feet, proportional shadows, zero tail on Blue, and stable idle', () => {
  const cx = 100;
  const bottom = 120;

  for (const name of ['frisk', 'blue'] as const) {
    const sh = PROTAGONIST_SHEETS[name];
    for (const dir of DIRECTIONS) {
      for (const step of [0, 1, -1] as const) {
        const { ctx, rects } = makeMockCtx();
        const ok = drawArt(ctx, name, cx, bottom, dir, step, 5);
        assert.equal(ok, true);
        const { minX, maxX, minY, maxY } = solidBounds(rects);

        // Strictly inside expected bounds (zero stray tail/pixels extending outside!)
        assert.ok(minX >= cx - Math.floor(sh.width / 2), `${name}.${dir}.${step} minX ${minX}`);
        assert.ok(maxX <= cx + Math.ceil(sh.width / 2), `${name}.${dir}.${step} maxX ${maxX}`);
        assert.ok(minY >= bottom - sh.height - 1, `${name}.${dir}.${step} minY ${minY}`);
        // Feet strictly planted at ground line `bottom` (no floating, no sinking)
        assert.equal(maxY, bottom, `${name}.${dir}.${step} feet must touch bottom=${bottom}`);

        // Shadow directly centered under feet
        const shadows = rects.filter((r) => r.color.startsWith('rgba('));
        assert.ok(shadows.length >= 1, `${name} must draw ground shadow`);
        assert.equal(shadows[0].y, bottom - 1);
      }
    }
  }

  // Blue NPC rendered through drawRoomObject must have rock-solid idle across timestamps
  const blueNpc: RoomObject = {
    id: 'blue_test_npc',
    x: 64,
    y: 80,
    w: 16,
    h: 16,
    sprite: 'blue_npc',
    solid: true,
    onInteractId: 'blue_test_interact',
  };
  const sigs = [0, 0.5, 1.25, 2.5, 4.1].map((t) => {
    const { ctx, rects } = makeMockCtx();
    drawRoomObject(ctx, blueNpc, t);
    const { maxY } = solidBounds(rects);
    assert.equal(maxY, blueNpc.y + 18, `blue_npc feet must stay glued to floor at t=${t}`);
    return rectSignature(rects);
  });
  assert.ok(sigs.every((s) => s === sigs[0]), 'blue_npc idle must remain completely stable (no jitter/bob)');

  // Blue walking matches Blue NPC visual identity & stays strictly grounded
  const walkIdle = makeMockCtx();
  drawBlueWalking(walkIdle.ctx, blueNpc.x + 8, blueNpc.y + 18, 'down', 0, 1.7);
  assert.equal(rectSignature(walkIdle.rects), sigs[0], 'Blue walking idle and Blue NPC must be pixel-identical');

  const walkStep = makeMockCtx();
  drawBlueWalking(walkStep.ctx, blueNpc.x + 8, blueNpc.y + 18, 'right', Math.PI / 2, 1.7);
  assert.equal(solidBounds(walkStep.rects).maxY, blueNpc.y + 18);
  assert.notEqual(rectSignature(walkStep.rects), sigs[0]);

  // Frisk via drawFrisk alternates crisply and settles to exact idle at walkPhase=0
  const fIdle = makeMockCtx();
  drawFrisk(fIdle.ctx, 40, 60, 'down', 0);
  const fDirect = makeMockCtx();
  drawProtagonistSprite(fDirect.ctx, 'frisk', 48, 76, 'down', 0);
  assert.equal(rectSignature(fIdle.rects), rectSignature(fDirect.rects));

  const fStepA = makeMockCtx();
  drawFrisk(fStepA.ctx, 40, 60, 'down', Math.PI / 16);
  const fStepB = makeMockCtx();
  drawFrisk(fStepB.ctx, 40, 60, 'down', (3 * Math.PI) / 16);
  assert.notEqual(rectSignature(fIdle.rects), rectSignature(fStepA.rects));
  assert.notEqual(rectSignature(fStepA.rects), rectSignature(fStepB.rects));

  // Other characters remain fully intact in drawArt
  for (const other of ['toriel', 'flowey', 'zack', 'undyne', 'alphys', 'mettaton', 'asgore']) {
    const o = makeMockCtx();
    assert.equal(drawArt(o.ctx, other, 100, 120), true, `${other} must still render via drawArt`);
    assert.ok(o.rects.length > 0);
  }
});
