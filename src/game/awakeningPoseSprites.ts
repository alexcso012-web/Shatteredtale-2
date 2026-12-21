// Poses oficiais da cena de despertar (Shatteredtale — Reforma Visual).
// Compõe cada personagem diretamente a partir das matrizes e paletas oficiais atualizadas
// (Frisk, Blue, Zack, Toriel, Asgore, Undyne e Alphys), preservando integralmente todas
// as poses emocionais (kneeling, reaching, relieved, helping_up, standing), posições,
// gestos, sombras e animação de respiração.

import { PROTAGONIST_SHEETS } from './protagonistSprites';
import { ZACK_SPRITE_SHEET } from './zackSprite';
import { ROYAL_CAST_SHEETS } from './royalCastSprites';
import { SUPPORTING_CAST_SHEETS } from './supportingCastSprites';
import { drawArt } from './pixelArt';

export type AwakeningWho = 'toriel' | 'asgore' | 'blue' | 'zack' | 'undyne' | 'alphys' | 'frisk';
export type AwakeningPose = 'kneeling' | 'reaching' | 'relieved' | 'helping_up' | 'standing';

interface SheetView {
  width: number;
  height: number;
  palette: Record<string, string>;
  rows: readonly string[];
}

interface CharacterRig {
  outline: string;
  splitRow: number; // última linha (inclusiva) do tronco superior mantido nas poses ajoelhadas
  kneeDrop: number;
  armMain: string;
  armShade: string;
  hand: string;
  handShade: string;
  legMain: string;
  legShade: string;
  shoe: string;
  shoeShade: string;
  armYOffset: number; // offset vertical do ombro a partir do topo do tronco recortado
  eyeMarks: Array<{ x: number; y: number; w: number; color: string; eraseColor: string }>;
  heartHandOffset: { dx: number; dy: number };
  shadowRadius: number;
}

function getOfficialDownIdle(who: AwakeningWho): SheetView {
  switch (who) {
    case 'frisk':
      return {
        width: PROTAGONIST_SHEETS.frisk.width,
        height: PROTAGONIST_SHEETS.frisk.height,
        palette: PROTAGONIST_SHEETS.frisk.palette,
        rows: PROTAGONIST_SHEETS.frisk.frames.down.idle,
      };
    case 'blue':
      return {
        width: PROTAGONIST_SHEETS.blue.width,
        height: PROTAGONIST_SHEETS.blue.height,
        palette: PROTAGONIST_SHEETS.blue.palette,
        rows: PROTAGONIST_SHEETS.blue.frames.down.idle,
      };
    case 'zack':
      return {
        width: ZACK_SPRITE_SHEET.width,
        height: ZACK_SPRITE_SHEET.height,
        palette: ZACK_SPRITE_SHEET.palette,
        rows: ZACK_SPRITE_SHEET.frames.down.idle,
      };
    case 'toriel':
      return {
        width: ROYAL_CAST_SHEETS.toriel.width,
        height: ROYAL_CAST_SHEETS.toriel.height,
        palette: ROYAL_CAST_SHEETS.toriel.palette,
        rows: ROYAL_CAST_SHEETS.toriel.frames.down.idle,
      };
    case 'asgore':
      return {
        width: ROYAL_CAST_SHEETS.asgore.width,
        height: ROYAL_CAST_SHEETS.asgore.height,
        palette: ROYAL_CAST_SHEETS.asgore.palette,
        rows: ROYAL_CAST_SHEETS.asgore.frames.down.idle,
      };
    case 'undyne':
      return {
        width: ROYAL_CAST_SHEETS.undyne.width,
        height: ROYAL_CAST_SHEETS.undyne.height,
        palette: ROYAL_CAST_SHEETS.undyne.palette,
        rows: ROYAL_CAST_SHEETS.undyne.frames.down.idle,
      };
    case 'alphys':
      return {
        width: SUPPORTING_CAST_SHEETS.alphys.width,
        height: SUPPORTING_CAST_SHEETS.alphys.height,
        palette: SUPPORTING_CAST_SHEETS.alphys.palette,
        rows: SUPPORTING_CAST_SHEETS.alphys.frames.down.idle,
      };
  }
}

const RIGS: Record<AwakeningWho, CharacterRig> = {
  frisk: {
    outline: '#2c181d',
    splitRow: 18,
    kneeDrop: 4,
    armMain: '#3b9be0',
    armShade: '#296ea8',
    hand: '#f8cc92',
    handShade: '#df9e6e',
    legMain: '#6d4d35',
    legShade: '#493122',
    shoe: '#523228',
    shoeShade: '#321c18',
    armYOffset: 13,
    eyeMarks: [
      { x: 5, y: 8, w: 2, color: '#2c181d', eraseColor: '#f8cc92' },
      { x: 11, y: 8, w: 2, color: '#2c181d', eraseColor: '#f8cc92' },
    ],
    heartHandOffset: { dx: -2, dy: 14 },
    shadowRadius: 8.5,
  },
  blue: {
    outline: '#181426',
    splitRow: 19,
    kneeDrop: 5,
    armMain: '#245cd4',
    armShade: '#153a90',
    hand: '#f8cfa6',
    handShade: '#dfa178',
    legMain: '#22222a',
    legShade: '#14141a',
    shoe: '#f49cb8',
    shoeShade: '#cc6b8c',
    armYOffset: 14,
    eyeMarks: [
      { x: 7, y: 9, w: 2, color: '#181426', eraseColor: '#f8cfa6' },
      { x: 12, y: 9, w: 2, color: '#181426', eraseColor: '#f8cfa6' },
    ],
    heartHandOffset: { dx: -2, dy: 15 },
    shadowRadius: 9,
  },
  zack: {
    outline: '#1a1218',
    splitRow: 20,
    kneeDrop: 5,
    armMain: '#cfd4de',
    armShade: '#969eab',
    hand: '#3a3e48', // luvas escuras oficiais
    handShade: '#22242c',
    legMain: '#7c828e',
    legShade: '#565c68',
    shoe: '#3a3e48',
    shoeShade: '#22242c',
    armYOffset: 14,
    eyeMarks: [
      { x: 6, y: 8, w: 1, color: '#1a1218', eraseColor: '#f8ccaa' },
      { x: 13, y: 8, w: 1, color: '#1a1218', eraseColor: '#f8ccaa' },
    ],
    heartHandOffset: { dx: -2, dy: 15 },
    shadowRadius: 8.5,
  },
  toriel: {
    outline: '#2c1824',
    splitRow: 24,
    kneeDrop: 5,
    armMain: '#fbf7f2',
    armShade: '#e6dad6',
    hand: '#fbf7f2',
    handShade: '#c9b6bc',
    legMain: '#724496',
    legShade: '#4e2b6c',
    shoe: '#fbf7f2',
    shoeShade: '#c9b6bc',
    armYOffset: 16,
    eyeMarks: [
      { x: 8, y: 8, w: 1, color: '#b81c2c', eraseColor: '#fbf7f2' },
      { x: 13, y: 8, w: 1, color: '#b81c2c', eraseColor: '#fbf7f2' },
    ],
    heartHandOffset: { dx: -4, dy: 17 },
    shadowRadius: 9,
  },
  asgore: {
    outline: '#1e1424',
    splitRow: 25,
    kneeDrop: 6,
    armMain: '#604b8e',
    armShade: '#403064',
    hand: '#f4eee6',
    handShade: '#d8cec4',
    legMain: '#767a8e',
    legShade: '#424658',
    shoe: '#f4eee6',
    shoeShade: '#d8cec4',
    armYOffset: 16,
    eyeMarks: [
      { x: 12, y: 8, w: 2, color: '#303850', eraseColor: '#f4eee6' },
      { x: 16, y: 8, w: 2, color: '#303850', eraseColor: '#f4eee6' },
    ],
    heartHandOffset: { dx: -2, dy: 18 },
    shadowRadius: 12.5,
  },
  undyne: {
    outline: '#161426',
    splitRow: 21,
    kneeDrop: 5,
    armMain: '#383e54',
    armShade: '#222638',
    hand: '#2a80d0',
    handShade: '#1a5090',
    legMain: '#383e54',
    legShade: '#222638',
    shoe: '#222638',
    shoeShade: '#161426',
    armYOffset: 15,
    // Apenas olho direito (esquerda do observador); o tapa-olho preto esquerdo permanece intacto!
    eyeMarks: [{ x: 10, y: 9, w: 2, color: '#161426', eraseColor: '#2a80d0' }],
    heartHandOffset: { dx: -2, dy: 16 },
    shadowRadius: 9.5,
  },
  alphys: {
    outline: '#1a1622',
    splitRow: 17,
    kneeDrop: 4,
    armMain: '#f4f6fa',
    armShade: '#c6d0e0',
    hand: '#f8c62c',
    handShade: '#d49820',
    legMain: '#f8c62c',
    legShade: '#d49820',
    shoe: '#d49820',
    shoeShade: '#a47214',
    armYOffset: 12,
    eyeMarks: [], // olhos atrás dos óculos redondos preservados!
    heartHandOffset: { dx: -2, dy: 14 },
    shadowRadius: 8.5,
  },
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawSlice(
  ctx: CanvasRenderingContext2D,
  sheet: SheetView,
  left: number,
  top: number,
  maxRow: number,
  skipSideArmDir: -1 | 0 | 1 = 0
): void {
  const limit = Math.min(sheet.height - 1, maxRow);
  for (let y = 0; y <= limit; y++) {
    const row = sheet.rows[y];
    let x = 0;
    while (x < sheet.width) {
      if (
        skipSideArmDir !== 0 &&
        y >= 14 &&
        ((skipSideArmDir > 0 && x >= sheet.width - 3) || (skipSideArmDir < 0 && x <= 2))
      ) {
        x += 1;
        continue;
      }
      const ch = row[x];
      const color = sheet.palette[ch];
      if (!color) {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < sheet.width && row[end] === ch) {
        if (
          skipSideArmDir !== 0 &&
          y >= 14 &&
          ((skipSideArmDir > 0 && end >= sheet.width - 3) || (skipSideArmDir < 0 && end <= 2))
        ) {
          break;
        }
        end += 1;
      }
      px(ctx, left + x, top + y, end - x, 1, color);
      x = end;
    }
  }
}

function drawFoldedKneelingLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  width: number,
  rig: CharacterRig,
  robe: boolean
): void {
  const half = Math.floor(width / 2);
  const lx = cx - half;
  px(ctx, lx - 1, groundY - 5, width + 2, 5, rig.outline);
  px(ctx, lx, groundY - 4, width, 3, rig.legMain);
  px(ctx, lx, groundY - 2, width, 1, rig.legShade);
  px(ctx, cx - 1, groundY - 4, 2, 3, robe ? rig.legShade : rig.outline);
  px(ctx, lx + 1, groundY - 2, 4, 1, rig.shoe);
  px(ctx, lx + width - 5, groundY - 2, 4, 1, rig.shoe);
  if (robe) {
    px(ctx, lx + 2, groundY - 4, width - 4, 1, '#9260b4');
  }
}

function drawHalfRisenLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  dir: -1 | 1,
  rig: CharacterRig
): void {
  const frontX = dir > 0 ? cx + 1 : cx - 5;
  const backX = dir > 0 ? cx - 6 : cx + 2;
  px(ctx, backX - 1, groundY - 5, 6, 5, rig.outline);
  px(ctx, backX, groundY - 4, 4, 3, rig.legShade);
  px(ctx, backX, groundY - 2, 4, 1, rig.shoeShade);
  px(ctx, frontX - 1, groundY - 7, 6, 7, rig.outline);
  px(ctx, frontX, groundY - 6, 4, 3, rig.legMain);
  px(ctx, frontX, groundY - 3, 4, 2, rig.shoe);
  px(ctx, frontX, groundY - 1, 4, 1, rig.outline);
}

function drawReachingArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  dir: -1 | 1,
  rig: CharacterRig,
  reachUp: boolean
): void {
  const stepY = reachUp ? -2 : 0;
  if (dir > 0) {
    px(ctx, shoulderX - 1, shoulderY - 1, 6, 5, rig.outline);
    px(ctx, shoulderX, shoulderY, 4, 2, rig.armMain);
    px(ctx, shoulderX, shoulderY + 2, 4, 1, rig.armShade);
    px(ctx, shoulderX + 3, shoulderY - 1 + stepY, 5, 5, rig.outline);
    px(ctx, shoulderX + 4, shoulderY + stepY, 3, 2, rig.hand);
    px(ctx, shoulderX + 4, shoulderY + 2 + stepY, 3, 1, rig.handShade);
  } else {
    px(ctx, shoulderX - 5, shoulderY - 1, 6, 5, rig.outline);
    px(ctx, shoulderX - 4, shoulderY, 4, 2, rig.armMain);
    px(ctx, shoulderX - 4, shoulderY + 2, 4, 1, rig.armShade);
    px(ctx, shoulderX - 8, shoulderY - 1 + stepY, 5, 5, rig.outline);
    px(ctx, shoulderX - 7, shoulderY + stepY, 3, 2, rig.hand);
    px(ctx, shoulderX - 7, shoulderY + 2 + stepY, 3, 1, rig.handShade);
  }
}

function drawRelievedAccent(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  cx: number,
  rig: CharacterRig,
  who: AwakeningWho
): void {
  for (const m of rig.eyeMarks) {
    if (who === 'zack') {
      px(ctx, left + m.x, top + m.y, 1, 2, m.eraseColor);
      px(ctx, left + m.x, top + m.y + 1, 1, 1, m.color);
    } else {
      px(ctx, left + m.x, top + m.y, m.w, 1, m.color);
    }
  }
  const hx = cx + rig.heartHandOffset.dx;
  const hy = top + rig.heartHandOffset.dy;
  px(ctx, hx - 2, hy + 1, 3, 2, rig.armShade);
  px(ctx, hx - 1, hy - 1, 4, 3, rig.outline);
  px(ctx, hx, hy, 2, 1, rig.hand);
  px(ctx, hx, hy + 1, 2, 1, rig.handShade);
}

/**
 * Desenha uma pose oficial da cena de despertar usando diretamente os sprites atualizados.
 */
export function drawOfficialAwakeningPose(
  ctx: CanvasRenderingContext2D,
  who: AwakeningWho,
  centerX: number,
  groundY: number,
  pose: AwakeningPose,
  time: number
): void {
  const x = Math.round(centerX);
  const breathe = Math.sin(time * 2.4 + x * 0.1) * 0.5;
  const y = Math.round(groundY + breathe);
  const sheet = getOfficialDownIdle(who);
  const rig = RIGS[who];
  const halfW = Math.floor(sheet.width / 2);
  const left = x - halfW;
  const fullTop = y - sheet.height;

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 1, rig.shadowRadius, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pose === 'standing') {
    drawArt(ctx, who, x, y, 'down', 0);
    return;
  }

  if (pose === 'relieved') {
    drawArt(ctx, who, x, y, 'down', 0);
    drawRelievedAccent(ctx, left, fullTop, x, rig, who);
    return;
  }

  if (pose === 'kneeling') {
    const legTop = y - 4;
    const top = legTop - rig.splitRow;
    drawFoldedKneelingLegs(ctx, x, y, who === 'asgore' ? 18 : who === 'toriel' ? 16 : 14, rig, who === 'toriel');
    drawSlice(ctx, sheet, left, top, rig.splitRow);
    if (who === 'frisk') {
      px(ctx, left + 5, top + 8, 2, 1, '#2c181d');
      px(ctx, left + 11, top + 8, 2, 1, '#2c181d');
    }
    return;
  }

  const dir: -1 | 1 = who === 'frisk' ? 1 : x > 160 ? -1 : 1;
  const isHelping = pose === 'helping_up';
  const legAnchorOffset = isHelping ? 6 : 4;
  const top = y - legAnchorOffset - rig.splitRow;

  if (isHelping) {
    drawHalfRisenLegs(ctx, x, y, dir, rig);
  } else {
    drawFoldedKneelingLegs(ctx, x, y, who === 'asgore' ? 18 : who === 'toriel' ? 16 : 14, rig, who === 'toriel');
  }

  drawSlice(ctx, sheet, left, top, rig.splitRow, dir);

  const shoulderX = dir > 0 ? left + sheet.width - 4 : left + 4;
  const shoulderY = top + rig.armYOffset;
  drawReachingArm(ctx, shoulderX, shoulderY, dir, rig, who === 'frisk' && isHelping);
}
