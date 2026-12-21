import test from 'node:test';
import assert from 'node:assert/strict';
import { ROYAL_CAST_SHEETS, drawRoyalCastSprite } from './royalCastSprites';
import { SUPPORTING_CAST_SHEETS, drawSupportingCastSprite } from './supportingCastSprites';
import { PROTAGONIST_SHEETS } from './protagonistSprites';
import { ZACK_SPRITE_SHEET } from './zackSprite';
import { drawArt } from './pixelArt';
import { drawToriel, drawFlowey, drawRoomObject, drawAwakeningPoseSprite, type AwakeningPose } from './sprites';
import type { RoomObject } from './types';

interface RecordedRect {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function makeMockCtx() {
  const rects: RecordedRect[] = [];
  const state = {
    fillStyle: '#000000',
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push({ x, y, w, h, color: String(state.fillStyle) });
    },
    beginPath() {},
    ellipse() {},
    arc() {},
    fill() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
  };
  return { ctx: state as unknown as CanvasRenderingContext2D, rects };
}

const DIRS = ['down', 'up', 'left', 'right'] as const;
const FRAMES = ['idle', 'walkA', 'walkB'] as const;
const ALL_NEW = {
  toriel: { sheet: ROYAL_CAST_SHEETS.toriel, w: 22, h: 30 },
  undyne: { sheet: ROYAL_CAST_SHEETS.undyne, w: 22, h: 29 },
  asgore: { sheet: ROYAL_CAST_SHEETS.asgore, w: 26, h: 34 },
  flowey: { sheet: SUPPORTING_CAST_SHEETS.flowey, w: 18, h: 20 },
  alphys: { sheet: SUPPORTING_CAST_SHEETS.alphys, w: 18, h: 22 },
  mettaton: { sheet: SUPPORTING_CAST_SHEETS.mettaton, w: 20, h: 30 },
} as const;

test('V4.5 height hierarchy matches official specification', () => {
  assert.ok(SUPPORTING_CAST_SHEETS.flowey.height < SUPPORTING_CAST_SHEETS.alphys.height);
  assert.ok(SUPPORTING_CAST_SHEETS.alphys.height < PROTAGONIST_SHEETS.frisk.height);
  assert.ok(PROTAGONIST_SHEETS.frisk.height < PROTAGONIST_SHEETS.blue.height);
  assert.ok(PROTAGONIST_SHEETS.blue.height < ZACK_SPRITE_SHEET.height);
  assert.ok(ZACK_SPRITE_SHEET.height < ROYAL_CAST_SHEETS.undyne.height);
  assert.ok(ROYAL_CAST_SHEETS.undyne.height < ROYAL_CAST_SHEETS.toriel.height);
  assert.equal(ROYAL_CAST_SHEETS.toriel.height, SUPPORTING_CAST_SHEETS.mettaton.height);
  assert.ok(ROYAL_CAST_SHEETS.toriel.height < ROYAL_CAST_SHEETS.asgore.height);
});

test('all 6 main cast sheets have exact dimensions, valid palettes, and grounded bottom rows', () => {
  for (const [name, { sheet, w, h }] of Object.entries(ALL_NEW)) {
    assert.equal(sheet.width, w, `${name} width`);
    assert.equal(sheet.height, h, `${name} height`);
    for (const d of DIRS) {
      for (const f of FRAMES) {
        const rows = sheet.frames[d][f];
        assert.equal(rows.length, h, `${name} ${d} ${f} row count`);
        for (let r = 0; r < h; r++) {
          assert.equal(rows[r].length, w, `${name} ${d} ${f} row ${r} width`);
          for (const ch of rows[r]) {
            if (ch !== '.') {
              assert.ok(sheet.palette[ch], `${name} ${d} ${f} row ${r} unknown color key "${ch}"`);
            }
          }
        }
        assert.ok(rows[h - 1].replace(/\./g, '').length > 0, `${name} ${d} ${f} bottom row must be grounded`);
      }
    }
  }
});

test('all 6 main cast sheets have 4 distinct directions and 3 distinct frames per direction', () => {
  for (const [name, { sheet }] of Object.entries(ALL_NEW)) {
    const dirIdleKeys = new Set(DIRS.map((d) => sheet.frames[d].idle.join('\n')));
    assert.equal(dirIdleKeys.size, 4, `${name} must have 4 distinct directions`);
    for (const d of DIRS) {
      const frameKeys = new Set(FRAMES.map((f) => sheet.frames[d][f].join('\n')));
      assert.equal(frameKeys.size, 3, `${name} ${d} must have 3 distinct frames`);
    }
  }
});

test('Undyne eyepatch asymmetry: left eye (viewer right) covered, right eye golden', () => {
  const und = ROYAL_CAST_SHEETS.undyne;
  const downEyeRow = und.frames.down.idle[9];
  const leftSide = downEyeRow.slice(0, 11);
  const rightSide = downEyeRow.slice(11);
  assert.ok(leftSide.includes('e'), 'Undyne down viewer-left should show golden right eye');
  assert.ok(!rightSide.includes('e'), 'Undyne down viewer-right should be covered by black eyepatch');
  assert.ok(und.frames.left.idle.some((r) => r.includes('e')), 'Undyne left profile should show golden right eye');
  assert.ok(!und.frames.right.idle.some((r) => r.includes('e')), 'Undyne right profile should show eyepatch, not golden eye');
});

test('Mettaton EX bangs asymmetry: right eye covered (viewer left), pink eye on viewer right', () => {
  const mtt = SUPPORTING_CAST_SHEETS.mettaton;
  const downHead = mtt.frames.down.idle.slice(5, 10);
  const hasPink = (s: string) => s.includes('p') || s.includes('P');
  assert.ok(!downHead.some((r) => hasPink(r.slice(0, 9))), 'Mettaton viewer-left eye should be hidden under bangs');
  assert.ok(downHead.some((r) => hasPink(r.slice(9, 14))), 'Mettaton viewer-right pink eye should be visible');
  assert.ok(!mtt.frames.left.idle.slice(5, 10).some(hasPink), 'Mettaton left profile hides eye under bangs');
  assert.ok(mtt.frames.right.idle.slice(5, 10).some(hasPink), 'Mettaton right profile reveals pink eye');
});

test('drawArt delegates all 6 main cast sprites and direct draw helpers return true', () => {
  for (const name of Object.keys(ALL_NEW)) {
    const { ctx, rects } = makeMockCtx();
    assert.equal(drawArt(ctx, name, 100, 100, 'down', 0), true, `drawArt(${name})`);
    assert.ok(rects.length > 20, `${name} should draw multi-span pixel art`);
  }
  const r1 = makeMockCtx();
  assert.equal(drawRoyalCastSprite(r1.ctx, 'toriel', 50, 80, 'left', 1), true);
  assert.ok(r1.rects.length > 20);
  const r2 = makeMockCtx();
  assert.equal(drawSupportingCastSprite(r2.ctx, 'mettaton', 50, 80, 'right', -1), true);
  assert.ok(r2.rects.length > 20);
});

test('drawToriel, drawFlowey, and drawRoomObject keep all 6 NPCs grounded with zero idleBob', () => {
  const t0 = makeMockCtx();
  drawToriel(t0.ctx, 40, 60, 'left', 0);
  const t1 = makeMockCtx();
  drawToriel(t1.ctx, 40, 60, 'right', 0);
  assert.notDeepEqual(t0.rects, t1.rects, 'drawToriel must respect facing direction');

  const f0 = makeMockCtx();
  drawFlowey(f0.ctx, 40, 60, 0);
  const f1 = makeMockCtx();
  drawFlowey(f1.ctx, 40, 60, 0.7);
  const minY0 = Math.max(...f0.rects.map((r) => r.y + r.h));
  const minY1 = Math.max(...f1.rects.map((r) => r.y + r.h));
  assert.equal(minY0, minY1, 'drawFlowey bottom ground anchor must remain fixed');

  const castNpcs: RoomObject['sprite'][] = [
    'toriel',
    'flowey',
    'undyne_npc',
    'alphys_npc',
    'mettaton_ex_npc',
    'asgore_npc',
  ];
  for (const sprite of castNpcs) {
    const obj: RoomObject = { id: `test_${sprite}`, x: 50, y: 60, w: 18, h: 24, solid: true, sprite, onInteractId: '' };
    const a = makeMockCtx();
    const b = makeMockCtx();
    drawRoomObject(a.ctx, obj, 0.0);
    drawRoomObject(b.ctx, obj, 1.8);
    assert.deepEqual(a.rects, b.rects, `${sprite} must have zero idleBob in drawRoomObject`);
  }
});

test('drawAwakeningPoseSprite preserves all 5 poses and removes legacy orange Zack palette', () => {
  const poses: AwakeningPose[] = ['kneeling', 'reaching', 'relieved', 'helping_up', 'standing'];
  const whoList = ['toriel', 'asgore', 'blue', 'zack', 'undyne', 'alphys', 'frisk'] as const;
  for (const who of whoList) {
    const outputs = poses.map((pose) => {
      const m = makeMockCtx();
      drawAwakeningPoseSprite(m.ctx, who, 120, 140, pose, 0);
      assert.ok(m.rects.length > 5, `${who} ${pose} must draw`);
      if (who === 'zack') {
        assert.ok(
          !m.rects.some((r) => r.color.toLowerCase() === '#ff7043'),
          'Zack awakening pose must not use legacy orange #ff7043'
        );
      }
      return JSON.stringify(m.rects);
    });
    assert.ok(new Set(outputs).size >= 3, `${who} must render distinct awakening poses`);
  }
});

test('Asgore horns are connected to head/crown without floating gaps', () => {
  const asg = ROYAL_CAST_SHEETS.asgore;
  for (const d of ['down', 'up'] as const) {
    for (const f of FRAMES) {
      const rows = asg.frames[d][f];
      // Row 4 connects both horn columns (left cols 4..6 and right cols 17..19) with mane/crown
      const row4 = rows[4];
      assert.ok(row4.slice(4, 20).indexOf('..') === -1, `Asgore ${d} ${f} row 4 must have no gap disconnecting horns`);
    }
  }
});
