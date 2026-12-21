// Poses oficiais da cena de despertar (Shatteredtale V4.6 — Finalização da Etapa 2).
// Compõe cada personagem diretamente a partir das matrizes e paletas oficiais V4.3–V4.5
// (Frisk, Blue, Zack, Toriel, Asgore, Undyne e Alphys), preservando integralmente todas
// as poses emocionais (kneeling, reaching, relieved, helping_up, standing), posições,
// gestos, sombras e animação de respiração — sem blocos procedurais antigos.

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
    outline: '#110a08',
    splitRow: 18,
    kneeDrop: 4,
    armMain: '#1fa6f2',
    armShade: '#1576bd',
    hand: '#f5c79e',
    handShade: '#d99e70',
    legMain: '#24345c',
    legShade: '#172240',
    shoe: '#5e371f',
    shoeShade: '#3d2212',
    armYOffset: 13,
    eyeMarks: [
      { x: 6, y: 8, w: 2, color: '#1a1118', eraseColor: '#f5c79e' },
      { x: 11, y: 8, w: 2, color: '#1a1118', eraseColor: '#f5c79e' },
    ],
    heartHandOffset: { dx: -2, dy: 14 },
    shadowRadius: 8.5,
  },
  blue: {
    outline: '#100b18',
    splitRow: 19,
    kneeDrop: 5,
    armMain: '#2c76e0',
    armShade: '#1b4ea3',
    hand: '#f5c9a4',
    handShade: '#d69e74',
    legMain: '#1f212e',
    legShade: '#131520',
    shoe: '#f49cbb',
    shoeShade: '#c96f90',
    armYOffset: 14,
    eyeMarks: [
      { x: 6, y: 9, w: 2, color: '#1a1426', eraseColor: '#f5c9a4' },
      { x: 11, y: 9, w: 2, color: '#1a1426', eraseColor: '#f5c9a4' },
    ],
    heartHandOffset: { dx: -2, dy: 15 },
    shadowRadius: 8.5,
  },
  zack: {
    outline: '#110b0a',
    splitRow: 20,
    kneeDrop: 5,
    armMain: '#e6ecf4',
    armShade: '#aeb8cc',
    hand: '#3a4254', // luvas escuras oficiais da Guarda Real
    handShade: '#212633',
    legMain: '#3e4659',
    legShade: '#252b38',
    shoe: '#212633',
    shoeShade: '#13161f',
    armYOffset: 14,
    eyeMarks: [
      { x: 7, y: 8, w: 2, color: '#1a1420', eraseColor: '#f5c9a4' },
      { x: 12, y: 8, w: 2, color: '#1a1420', eraseColor: '#f5c9a4' },
    ],
    heartHandOffset: { dx: -2, dy: 15 },
    shadowRadius: 8.5,
  },
  toriel: {
    outline: '#160d1c',
    splitRow: 24,
    kneeDrop: 5,
    armMain: '#6836a3',
    armShade: '#431e70',
    hand: '#faf7f2',
    handShade: '#cfc2cc',
    legMain: '#6836a3',
    legShade: '#431e70',
    shoe: '#faf7f2',
    shoeShade: '#cfc2cc',
    armYOffset: 16,
    eyeMarks: [
      { x: 8, y: 8, w: 1, color: '#5c182a', eraseColor: '#faf7f2' },
      { x: 12, y: 8, w: 1, color: '#5c182a', eraseColor: '#faf7f2' },
    ],
    heartHandOffset: { dx: -4, dy: 17 },
    shadowRadius: 9,
  },
  asgore: {
    outline: '#130b1a',
    splitRow: 25,
    kneeDrop: 6,
    armMain: '#622b8c',
    armShade: '#3a1656',
    hand: '#f7f3ed',
    handShade: '#d9cfc7',
    legMain: '#69738c',
    legShade: '#383e52',
    shoe: '#383e52',
    shoeShade: '#c48618',
    armYOffset: 16,
    eyeMarks: [
      { x: 10, y: 9, w: 1, color: '#5c2418', eraseColor: '#f7f3ed' },
      { x: 13, y: 9, w: 1, color: '#5c2418', eraseColor: '#f7f3ed' },
    ],
    heartHandOffset: { dx: -2, dy: 18 },
    shadowRadius: 12,
  },
  undyne: {
    outline: '#110c19',
    splitRow: 21,
    kneeDrop: 5,
    armMain: '#465475',
    armShade: '#283148',
    hand: '#3eace0',
    handShade: '#2472a6',
    legMain: '#465475',
    legShade: '#283148',
    shoe: '#283148',
    shoeShade: '#192030',
    armYOffset: 15,
    // Apenas olho direito (esquerda do observador); o tapa-olho preto esquerdo permanece intacto!
    eyeMarks: [{ x: 8, y: 9, w: 2, color: '#110c19', eraseColor: '#3eace0' }],
    heartHandOffset: { dx: -2, dy: 16 },
    shadowRadius: 8.5,
  },
  alphys: {
    outline: '#15121c',
    splitRow: 17,
    kneeDrop: 4,
    armMain: '#f7f8fc',
    armShade: '#c6cddb',
    hand: '#f2d34e',
    handShade: '#c99b24',
    legMain: '#f2d34e',
    legShade: '#c99b24',
    shoe: '#c99b24',
    shoeShade: '#9e7514',
    armYOffset: 12,
    eyeMarks: [], // olhos por trás dos óculos redondos preservados com brilho branco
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
      // Ao estender um braço para o lado, limpa apenas o braço pendente daquela lateral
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
  // Contorno externo
  px(ctx, lx - 1, groundY - 5, width + 2, 5, rig.outline);
  // Base dobrada / manto apoiado no chão
  px(ctx, lx, groundY - 4, width, 3, rig.legMain);
  px(ctx, lx, groundY - 2, width, 1, rig.legShade);
  // Sombra da dobra entre os joelhos
  px(ctx, cx - 1, groundY - 4, 2, 3, robe ? rig.legShade : rig.outline);
  // Pontas dos pés / botas / chinelos recolhidos atrás ou à frente
  px(ctx, lx + 1, groundY - 2, 4, 1, rig.shoe);
  px(ctx, lx + width - 5, groundY - 2, 4, 1, rig.shoe);
  if (robe) {
    px(ctx, lx + 2, groundY - 4, width - 4, 1, '#f4f0f7');
  }
}

function drawHalfRisenLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  dir: -1 | 1,
  rig: CharacterRig
): void {
  // Perna dianteira apoiada no joelho/pé para impulsionar; traseira fletida
  const frontX = dir > 0 ? cx + 1 : cx - 5;
  const backX = dir > 0 ? cx - 6 : cx + 2;
  // Perna traseira ajoelhada
  px(ctx, backX - 1, groundY - 5, 6, 5, rig.outline);
  px(ctx, backX, groundY - 4, 4, 3, rig.legShade);
  px(ctx, backX, groundY - 2, 4, 1, rig.shoeShade);
  // Perna dianteira apoiada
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
  // Manga / armadura com contorno escuro nítido
  if (dir > 0) {
    px(ctx, shoulderX - 1, shoulderY - 1, 6, 5, rig.outline);
    px(ctx, shoulderX, shoulderY, 4, 2, rig.armMain);
    px(ctx, shoulderX, shoulderY + 2, 4, 1, rig.armShade);
    // Antebraço e mão estendida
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
  // Olhos suaves / fechados de alívio (mantém óculos da Alphys e tapa-olho da Undyne)
  for (const m of rig.eyeMarks) {
    if (who === 'zack') {
      // Zack tem olhos verticais de 2px; suaviza em arco fechado de 1px na base do olho
      px(ctx, left + m.x, top + m.y, 1, 2, m.eraseColor);
      px(ctx, left + m.x, top + m.y + 1, 1, 1, m.color);
    } else {
      px(ctx, left + m.x, top + m.y, m.w, 1, m.color);
    }
  }
  // Mão relaxada dobrada desde o ombro esquerdo até o peito em sinal de alívio
  const hx = cx + rig.heartHandOffset.dx;
  const hy = top + rig.heartHandOffset.dy;
  // Pequena dobra de manga ligando ao ombro
  px(ctx, hx - 2, hy + 1, 3, 2, rig.armShade);
  // Mão/luva/pata apoiada suavemente no peito
  px(ctx, hx - 1, hy - 1, 4, 3, rig.outline);
  px(ctx, hx, hy, 2, 1, rig.hand);
  px(ctx, hx, hy + 1, 2, 1, rig.handShade);
}

/**
 * Desenha uma pose oficial da cena de despertar usando diretamente os sprites V4.3–V4.5.
 * Mantém exatamente a assinatura, posições, gestos emocionais, respiração e sombras da cena.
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

  // Sombra proporcional fixa no chão (usa o mesmo contrato elíptico da cena original)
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
    // Frisk acordando sentado sobre as flores douradas: olhos suavemente semicerrados
    if (who === 'frisk') {
      px(ctx, left + 6, top + 8, 2, 1, '#1a1118');
      px(ctx, left + 11, top + 8, 2, 1, '#1a1118');
    }
    return;
  }

  // reaching / helping_up: orientados na direção de Frisk (centro x = 160)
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
