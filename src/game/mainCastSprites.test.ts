import test from 'node:test';
import assert from 'node:assert/strict';
import { ROYAL_CAST_SHEETS, drawRoyalCastSprite } from './royalCastSprites';
import { SUPPORTING_CAST_SHEETS, drawSupportingCastSprite } from './supportingCastSprites';
import { PROTAGONIST_SHEETS } from './protagonistSprites';
import { ZACK_SPRITE_SHEET } from './zackSprite';
import { OFFICIAL_BATTLE_ART } from './officialBattleArt';
import { drawArt } from './pixelArt';
import {
  drawToriel,
  drawFlowey,
  drawRoomObject,
  drawAwakeningPoseSprite,
  drawBattleSprite,
  drawPortrait,
  type AwakeningPose,
} from './sprites';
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
    globalAlpha: 1,
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push({ x, y, w, h, color: String(state.fillStyle) });
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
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
  undyne: { sheet: ROYAL_CAST_SHEETS.undyne, w: 26, h: 29 },
  asgore: { sheet: ROYAL_CAST_SHEETS.asgore, w: 30, h: 34 },
  flowey: { sheet: SUPPORTING_CAST_SHEETS.flowey, w: 18, h: 20 },
  alphys: { sheet: SUPPORTING_CAST_SHEETS.alphys, w: 20, h: 22 },
  mettaton: { sheet: SUPPORTING_CAST_SHEETS.mettaton, w: 24, h: 30 },
} as const;

test('Reforma Visual: hierarquia oficial de alturas preservada', () => {
  assert.ok(SUPPORTING_CAST_SHEETS.flowey.height < SUPPORTING_CAST_SHEETS.alphys.height);
  assert.ok(SUPPORTING_CAST_SHEETS.alphys.height < PROTAGONIST_SHEETS.frisk.height);
  assert.ok(PROTAGONIST_SHEETS.frisk.height < PROTAGONIST_SHEETS.blue.height);
  assert.ok(PROTAGONIST_SHEETS.blue.height < ZACK_SPRITE_SHEET.height);
  assert.ok(ZACK_SPRITE_SHEET.height < ROYAL_CAST_SHEETS.undyne.height);
  assert.ok(ROYAL_CAST_SHEETS.undyne.height < ROYAL_CAST_SHEETS.toriel.height);
  assert.equal(ROYAL_CAST_SHEETS.toriel.height, SUPPORTING_CAST_SHEETS.mettaton.height);
  assert.ok(ROYAL_CAST_SHEETS.toriel.height < ROYAL_CAST_SHEETS.asgore.height);
});

test('todos os 6 sprites principais têm dimensões exatas, paletas válidas e base ancorada no chão', () => {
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

test('todos os 6 sprites principais possuem 4 direções distintas e 3 quadros distintos por direção', () => {
  for (const [name, { sheet }] of Object.entries(ALL_NEW)) {
    const dirIdleKeys = new Set(DIRS.map((d) => sheet.frames[d].idle.join('\n')));
    assert.equal(dirIdleKeys.size, 4, `${name} must have 4 distinct directions`);
    for (const d of DIRS) {
      const frameKeys = new Set(FRAMES.map((f) => sheet.frames[d][f].join('\n')));
      assert.equal(frameKeys.size, 3, `${name} ${d} must have 3 distinct frames`);
    }
  }
});

test('assimetria da Undyne: tapa-olho preto no olho esquerdo (direita da tela) e olho direito branco + lança ciano', () => {
  const und = ROYAL_CAST_SHEETS.undyne;
  const downEyeRow = und.frames.down.idle[9];
  const leftSide = downEyeRow.slice(0, 13);
  const rightSide = downEyeRow.slice(13);
  assert.ok(leftSide.includes('m'), 'Undyne down viewer-left should show white fierce right eye');
  assert.ok(!rightSide.includes('m'), 'Undyne down viewer-right should be covered by black eyepatch');
  assert.ok(und.frames.left.idle.some((r) => r.includes('m')), 'Undyne left profile should show white right eye');
  assert.ok(!und.frames.right.idle.slice(6, 10).some((r) => r.includes('m')), 'Undyne right profile should show eyepatch on eye row');
  // Lança azul-ciano presente no lado esquerdo do observador na vista frontal
  assert.ok(und.frames.down.idle.some((r) => r.slice(0, 5).includes('C') || r.slice(0, 5).includes('c')));
});

test('assimetria de Mettaton EX: franja preta cobre olho direito (esquerda da tela), olho esquerdo visível à direita', () => {
  const mtt = SUPPORTING_CAST_SHEETS.mettaton;
  const downHead = mtt.frames.down.idle.slice(5, 8);
  const hasFace = (s: string) => s.includes('s') || s.includes('S');
  // Esquerda do observador (x < 10) coberta pela franja preta; direita revela olho no rosto metálico
  assert.ok(!downHead.some((r) => hasFace(r.slice(0, 10))), 'Mettaton viewer-left eye should be hidden under bangs');
  assert.ok(downHead.some((r) => r.slice(11, 18).includes('o') && r.slice(11, 18).includes('s')), 'Mettaton viewer-right eye should be visible');
  assert.ok(mtt.frames.right.idle.slice(5, 10).some((r) => r.includes('o') && r.includes('s')));
  // Botas de salto alto rosa-choque na base
  assert.ok(mtt.frames.down.idle[26].includes('p') || mtt.frames.down.idle[26].includes('P'));
});

test('drawArt delega todos os 6 sprites principais e funções diretas retornam true', () => {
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

test('drawToriel, drawFlowey e drawRoomObject mantêm todos os 6 NPCs ancorados sem idleBob', () => {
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

test('drawAwakeningPoseSprite usa sprites oficiais atualizados, contornos, respiração e 5 poses distintas', () => {
  const poses: AwakeningPose[] = ['kneeling', 'reaching', 'relieved', 'helping_up', 'standing'];
  const whoList = ['toriel', 'asgore', 'blue', 'zack', 'undyne', 'alphys', 'frisk'] as const;
  const expectedOutline: Record<(typeof whoList)[number], string> = {
    toriel: '#2c1824',
    asgore: '#1e1424',
    blue: '#181426',
    zack: '#1a1218',
    undyne: '#161426',
    alphys: '#1a1622',
    frisk: '#2c181d',
  };
  for (const who of whoList) {
    const outputs = poses.map((pose) => {
      const m = makeMockCtx();
      drawAwakeningPoseSprite(m.ctx, who, 120, 140, pose, 0);
      assert.ok(m.rects.length > 25, `${who} ${pose} must draw detailed pixel art`);
      assert.ok(
        m.rects.some((r) => r.color.toLowerCase() === expectedOutline[who]),
        `${who} ${pose} must use official outline ${expectedOutline[who]}`
      );
      if (who === 'zack') {
        assert.ok(
          m.rects.some((r) => r.color.toLowerCase() === ZACK_SPRITE_SHEET.palette.R.toLowerCase()),
          'Zack must keep official red scarf color'
        );
      }
      if (who === 'undyne') {
        // Olho direito branco fica à esquerda da tela; direita (x >= 121) permanece com tapa-olho escuro
        assert.ok(
          !m.rects.some((r) => r.color.toLowerCase() === '#f8f8fc' && r.x >= 121 && r.y >= 115 && r.y <= 125),
          `Undyne ${pose} must preserve black eyepatch on left eye (viewer right)`
        );
      }
      return JSON.stringify(m.rects);
    });
    assert.equal(new Set(outputs).size, 5, `${who} must render 5 distinct awakening poses`);

    const artM = makeMockCtx();
    drawArt(artM.ctx, who, 120, 140, 'down', 0);
    const awkM = makeMockCtx();
    drawAwakeningPoseSprite(awkM.ctx, who, 120, 140, 'standing', 0);
    assert.deepEqual(awkM.rects, artM.rects, `${who} standing pose must match official drawArt`);
  }

  const friskM = makeMockCtx();
  drawAwakeningPoseSprite(friskM.ctx, 'frisk', 160, 122, 'helping_up', 0);
  const zackM = makeMockCtx();
  drawAwakeningPoseSprite(zackM.ctx, 'zack', 186, 118, 'helping_up', 0);
  const friskRightEdge = Math.max(...friskM.rects.map((r) => r.x + r.w));
  const zackLeftEdge = Math.min(...zackM.rects.map((r) => r.x));
  assert.ok(friskRightEdge >= zackLeftEdge - 2, `Frisk (${friskRightEdge}) and Zack (${zackLeftEdge}) hands should meet`);

  const b0 = makeMockCtx();
  const b1 = makeMockCtx();
  drawAwakeningPoseSprite(b0.ctx, 'toriel', 118, 118, 'kneeling', (1.5 * Math.PI - 11.8) / 2.4);
  drawAwakeningPoseSprite(b1.ctx, 'toriel', 118, 118, 'kneeling', (0.5 * Math.PI - 11.8) / 2.4);
  assert.notDeepEqual(b0.rects, b1.rects, 'breathing oscillation must remain active');
});

test('drawArt renderiza 4 direções distintas e 3 quadros distintos para todos os 6 personagens', () => {
  for (const name of Object.keys(ALL_NEW)) {
    const dirOutputs = new Set<string>();
    for (const d of DIRS) {
      const frameOutputs = new Set<string>();
      for (const step of [0, 1, -1] as const) {
        const m = makeMockCtx();
        assert.equal(drawArt(m.ctx, name, 100, 100, d, step), true);
        const key = JSON.stringify(m.rects);
        frameOutputs.add(key);
        if (step === 0) dirOutputs.add(key);
      }
      assert.equal(frameOutputs.size, 3, `${name} ${d} must actually render 3 distinct frames`);
    }
    assert.equal(dirOutputs.size, 4, `${name} must actually render 4 distinct directions`);
  }
});

test('chifres de Asgore conectados à cabeça/coroa sem lacunas flutuantes', () => {
  const asg = ROYAL_CAST_SHEETS.asgore;
  for (const d of ['down', 'up'] as const) {
    for (const f of FRAMES) {
      const rows = asg.frames[d][f];
      const row4 = rows[4];
      assert.ok(row4.slice(5, 25).indexOf('..') === -1, `Asgore ${d} ${f} row 4 must have no gap disconnecting horns`);
    }
  }
});

test('matrizes oficiais de batalha e retratos renderizam todos os 9 personagens sem erros', () => {
  const ids = ['frisk', 'blue', 'zack', 'toriel', 'undyne', 'asgore', 'flowey', 'alphys', 'mettaton'] as const;
  for (const id of ids) {
    const art = OFFICIAL_BATTLE_ART[id];
    assert.equal(art.rows.length, art.height, `${id} battle height`);
    for (let y = 0; y < art.height; y++) {
      assert.equal(art.rows[y].length, art.width, `${id} battle row ${y} width`);
    }
  }
  const enemies = [
    'flowey_tutorial',
    'toriel_boss',
    'blue_boss',
    'zack_boss',
    'undyne_boss',
    'mettaton_boss',
    'mettaton_neo',
    'asgore_boss',
  ] as const;
  for (const enemy of enemies) {
    const m = makeMockCtx();
    drawBattleSprite(m.ctx, enemy, 160, 80, 1.2, 0, false, 'normal');
    assert.ok(m.rects.length > 50, `${enemy} battle sprite should render full matrix`);
  }
  for (const p of ['frisk', 'blue_calm', 'zack_determined', 'toriel_warm', 'undyne_fierce', 'asgore_calm', 'flowey_wicked', 'alphys_shy', 'mettaton_ex'] as const) {
    const m = makeMockCtx();
    drawPortrait(m.ctx, p, 20, 150, 0.5);
    assert.ok(m.rects.length > 20, `${p} portrait should render`);
  }
});
