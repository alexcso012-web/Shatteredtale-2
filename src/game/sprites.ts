import { drawFighter, drawFighterPortrait } from './fighters';
import { drawArt } from './pixelArt';
import { COLORS, TILE_SIZE } from './constants';
import { Direction, EnemyId, PortraitId, RoomObject, TileType } from './types';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  // Volume: luz no topo e sombra na base dos blocos médios (não altera tamanho nem colisão).
  if (w >= 4 && h >= 4 && w <= 40 && h <= 40) {
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.round(x), Math.round(y + h) - 1, Math.round(w), 1);
  }
}

function fillEllipseSafe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation = 0
): void {
  if (typeof ctx.ellipse === 'function') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate(rotation);
  ctx.scale(1, ry / Math.max(0.001, rx));
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function quadCurveSafe(
  ctx: CanvasRenderingContext2D,
  cpx: number,
  cpy: number,
  x: number,
  y: number
): void {
  if (typeof ctx.quadraticCurveTo === 'function') {
    ctx.quadraticCurveTo(cpx, cpy, x, y);
  } else {
    ctx.lineTo(cpx, cpy);
    ctx.lineTo(x, y);
  }
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  tx: number,
  ty: number,
  time: number
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const checker = (tx + ty) % 2 === 0;

  switch (tile) {
    case 0: {
      // Ruins stone floor (beveled flagstones with subtle cracks)
      px(ctx, x, y, 16, 16, checker ? COLORS.ruinsFloor : COLORS.ruinsFloorAlt);
      px(ctx, x, y + 15, 16, 1, 'rgba(0,0,0,0.22)');
      px(ctx, x + 15, y, 1, 16, 'rgba(0,0,0,0.18)');
      px(ctx, x + 1, y + 1, 13, 1, 'rgba(255,210,255,0.06)');
      if ((tx * 7 + ty * 13) % 5 === 0) {
        px(ctx, x + 3, y + 4, 4, 2, COLORS.ruinsFloorAccent);
        px(ctx, x + 9, y + 11, 3, 2, COLORS.ruinsFloorAccent);
      } else if ((tx * 3 + ty * 11) % 9 === 0) {
        px(ctx, x + 4, y + 9, 2, 1, '#1e0e29');
        px(ctx, x + 6, y + 10, 3, 1, '#1e0e29');
      }
      break;
    }
    case 1: {
      // Purple Ruins brick wall (layered relief + bevel highlights)
      px(ctx, x, y, 16, 16, COLORS.ruinsWallMid);
      px(ctx, x, y, 16, 2, COLORS.ruinsWallLight);
      px(ctx, x, y + 2, 16, 1, '#8c54ab');
      px(ctx, x, y + 13, 16, 3, COLORS.ruinsWallDark);
      px(ctx, x + 7, y + 3, 1, 5, COLORS.ruinsWallDark);
      px(ctx, x, y + 8, 16, 1, COLORS.ruinsWallDark);
      px(ctx, x + 15, y + 9, 1, 4, COLORS.ruinsWallDark);
      px(ctx, x + 2, y + 4, 3, 1, 'rgba(255,255,255,0.12)');
      px(ctx, x + 9, y + 10, 4, 1, 'rgba(255,255,255,0.1)');
      if ((tx + ty * 3) % 7 === 0) {
        px(ctx, x + 4, y + 9, 2, 2, '#4a6b48'); // subtle mossy tuft
      }
      break;
    }
    case 2: {
      // Autumn leaves / mossy Ruins path (rich scattered leaf palette)
      px(ctx, x, y, 16, 16, COLORS.ruinsFloor);
      px(ctx, x + 1, y + 2, 6, 4, COLORS.leavesRed);
      px(ctx, x + 2, y + 3, 3, 2, '#b8394c');
      px(ctx, x + 8, y + 7, 6, 5, COLORS.leavesGold);
      px(ctx, x + 9, y + 8, 3, 2, '#f0b84f');
      px(ctx, x + 3, y + 10, 4, 4, COLORS.leavesRed);
      px(ctx, x + 10, y + 2, 4, 3, COLORS.leavesGold);
      break;
    }
    case 3: {
      // Golden flower bed
      px(ctx, x, y, 16, 16, '#233b24');
      const sway = Math.sin(time * 2 + tx + ty) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 3, 4, 4, COLORS.goldenFlowerStem);
      px(ctx, x + 3 + sway, y + 2, 3, 3, COLORS.goldenFlower);
      px(ctx, x + 9, y + 8, 4, 4, COLORS.goldenFlowerStem);
      px(ctx, x + 10 - sway, y + 7, 3, 3, COLORS.goldenFlower);
      px(ctx, x + 4, y + 11, 3, 3, COLORS.goldenFlower);
      break;
    }
    case 4: {
      // Deep chasm / void
      px(ctx, x, y, 16, 16, COLORS.bgVoid);
      break;
    }
    case 5: {
      // Underground water puddle
      px(ctx, x, y, 16, 16, '#1a1c3b');
      const ripple = Math.floor((time * 2 + tx) % 3);
      px(ctx, x + 2 + ripple * 2, y + 5, 5, 1, '#4c67b8');
      px(ctx, x + 6 - ripple, y + 11, 4, 1, '#394f94');
      break;
    }
    case 6: {
      // Active spikes
      px(ctx, x, y, 16, 16, COLORS.ruinsFloorAlt);
      for (let sx = 2; sx <= 10; sx += 8) {
        for (let sy = 2; sy <= 10; sy += 8) {
          px(ctx, x + sx, y + sy + 2, 4, 3, '#7b7485');
          px(ctx, x + sx + 1, y + sy, 2, 3, '#d6cfe0');
        }
      }
      break;
    }
    case 7: {
      // Retracted spikes
      px(ctx, x, y, 16, 16, COLORS.ruinsFloorAlt);
      px(ctx, x + 2, y + 3, 4, 3, '#1e1026');
      px(ctx, x + 10, y + 3, 4, 3, '#1e1026');
      px(ctx, x + 2, y + 11, 4, 3, '#1e1026');
      px(ctx, x + 10, y + 11, 4, 3, '#1e1026');
      break;
    }
    case 8: {
      // Home wooden floor
      px(ctx, x, y, 16, 16, checker ? COLORS.homeFloor : COLORS.homeFloorAlt);
      px(ctx, x, y + 7, 16, 1, '#755739');
      px(ctx, x + 8, y, 1, 16, '#755739');
      break;
    }
    case 9: {
      // Home warm cream/brown wall
      px(ctx, x, y, 16, 16, COLORS.homeWall);
      px(ctx, x, y, 16, 3, '#8f6c56');
      px(ctx, x, y + 13, 16, 3, '#4f3729');
      break;
    }
    case 10: {
      // Home crimson rug
      px(ctx, x, y, 16, 16, COLORS.homeCarpet);
      px(ctx, x + 1, y + 1, 14, 1, '#9c4152');
      px(ctx, x + 1, y + 14, 14, 1, '#9c4152');
      break;
    }
    case 11: {
      // Universal crack anomaly tile (subtle purple/static fissure)
      px(ctx, x, y, 16, 16, COLORS.ruinsFloor);
      const pulse = Math.sin(time * 4 + tx) > 0;
      px(ctx, x + 3, y + 2, 2, 4, COLORS.crackPurple);
      px(ctx, x + 5, y + 6, 3, 3, pulse ? COLORS.crackGlow : COLORS.crackPurple);
      px(ctx, x + 8, y + 9, 2, 5, COLORS.crackPurple);
      break;
    }
    case 12: {
      // Exit grand threshold floor
      px(ctx, x, y, 16, 16, '#23132e');
      px(ctx, x + 2, y + 2, 12, 12, '#2d1a3b');
      px(ctx, x + 7, y + 4, 2, 8, '#53356b');
      break;
    }
    case 13: {
      // Snowdin snow floor (soft drifts & sparkle glint)
      px(ctx, x, y, 16, 16, checker ? COLORS.snowBase : '#dfebfc');
      if ((tx * 5 + ty * 11) % 5 === 0) {
        px(ctx, x + 2, y + 6, 5, 2, COLORS.snowShade);
        px(ctx, x + 10, y + 11, 3, 2, '#f5f9ff');
      }
      if ((tx + ty * 3) % 13 === 0) {
        const twinkle = Math.sin(time * 3 + tx) > 0.4;
        px(ctx, x + 12, y + 3, 2, 2, twinkle ? '#ffffff' : '#c6dbf5');
      }
      break;
    }
    case 14: {
      // Snowdin packed snow trail (trodden boot edge)
      px(ctx, x, y, 16, 16, checker ? COLORS.snowTrail : '#bcd0ed');
      px(ctx, x, y, 16, 1, '#9cb5db');
      px(ctx, x + 2, y + 4, 4, 2, '#9ab2d9');
      px(ctx, x + 9, y + 10, 4, 2, '#9ab2d9');
      px(ctx, x + 6, y + 2, 3, 1, '#e8f1ff');
      break;
    }
    case 15: {
      // Frozen reflective ice floor (crystalline cracks & diagonal shine)
      px(ctx, x, y, 16, 16, checker ? COLORS.iceLight : '#8fd6f7');
      px(ctx, x + 1, y + 2, 6, 2, '#e6f9ff');
      px(ctx, x + 3, y + 4, 4, 1, '#ffffff');
      px(ctx, x + 8, y + 10, 6, 2, COLORS.iceDark);
      px(ctx, x + 11, y + 8, 2, 2, '#d1f3ff');
      px(ctx, x, y + 15, 16, 1, COLORS.iceDark);
      break;
    }
    case 16: {
      // Snow-covered pine tree wall (layered evergreen canopy with snow caps & depth)
      px(ctx, x, y, 16, 16, '#10211c');
      px(ctx, x + 1, y + 9, 14, 5, COLORS.pineDark);
      px(ctx, x + 1, y + 9, 14, 2, '#b8d1f0');
      px(ctx, x + 3, y + 5, 10, 5, COLORS.pineMid);
      px(ctx, x + 3, y + 5, 10, 2, COLORS.pineSnow);
      px(ctx, x + 5, y + 1, 6, 4, COLORS.pineMid);
      px(ctx, x + 6, y, 4, 3, '#ffffff');
      px(ctx, x + 5, y + 2, 6, 1, COLORS.pineSnow);
      px(ctx, x + 6, y + 14, 4, 2, '#3d281a');
      px(ctx, x + 2, y + 12, 2, 1, '#6899d6');
      break;
    }
    case 17: {
      // Frozen river / icy gorge
      px(ctx, x, y, 16, 16, COLORS.riverDeep);
      const shimmer = Math.floor((time * 2.2 + tx) % 4);
      px(ctx, x + 2 + shimmer * 2, y + 3, 6, 1, COLORS.riverIce);
      px(ctx, x + 6 - shimmer, y + 10, 6, 1, '#82b3f5');
      px(ctx, x + 1, y + 14, 14, 1, '#102a52');
      break;
    }
    case 18: {
      // Wooden Snowdin bridge planks (frost edge + iron nails)
      px(ctx, x, y, 16, 16, COLORS.woodBridge);
      px(ctx, x, y + 3, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y + 8, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y + 13, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y, 16, 2, '#dce9fc');
      px(ctx, x + 2, y + 5, 1, 1, '#2a1a12');
      px(ctx, x + 13, y + 5, 1, 1, '#2a1a12');
      px(ctx, x + 2, y + 10, 1, 1, '#2a1a12');
      px(ctx, x + 13, y + 10, 1, 1, '#2a1a12');
      break;
    }
    case 19: {
      // Snowdin wooden cabin wall (layered logs, snow roof overhang, icicles & warm eaves)
      px(ctx, x, y, 16, 16, '#5c3826');
      px(ctx, x, y, 16, 4, '#eef5ff');
      px(ctx, x, y + 3, 16, 1, '#c6dcf7');
      px(ctx, x, y + 4, 16, 1, '#84a5cf');
      if (tx % 3 === 1) {
        px(ctx, x + 3, y + 4, 1, 3, '#d6ebff');
        px(ctx, x + 11, y + 4, 1, 2, '#d6ebff');
      }
      // Rounded log planks with warm highlight & seam shadow
      px(ctx, x, y + 6, 16, 1, '#754932');
      px(ctx, x, y + 8, 16, 1, '#361f14');
      px(ctx, x, y + 10, 16, 1, '#754932');
      px(ctx, x, y + 12, 16, 1, '#361f14');
      px(ctx, x, y + 13, 16, 3, '#2d1a11');
      if ((tx * 3 + ty) % 4 === 0) {
        // Subtle wood knot / vertical corner timber
        px(ctx, x + 14, y + 5, 2, 10, '#42281b');
        px(ctx, x + 13, y + 5, 1, 10, '#6e4530');
      }
      break;
    }
    case 20: {
      // Grillby's / Inn warm oak plank floor (varied plank tones, subtle grain)
      const tone = (tx + ty * 2) % 3 === 0 ? '#573424' : checker ? '#4f2f21' : '#46281c';
      px(ctx, x, y, 16, 16, tone);
      px(ctx, x, y + 7, 16, 1, '#2a160e');
      px(ctx, x, y + 15, 16, 1, '#2a160e');
      px(ctx, x + ((ty % 2) * 8), y, 1, 8, '#311a11');
      px(ctx, x + (((ty + 1) % 2) * 8 + 4) % 16, y + 8, 1, 8, '#311a11');
      px(ctx, x + 2, y + 2, 5, 1, '#6b4230');
      px(ctx, x + 9, y + 10, 4, 1, '#613a29');
      if ((tx + ty) % 5 === 0) px(ctx, x + 6, y + 4, 2, 1, '#3d2217');
      break;
    }
    case 21: {
      // Waterfall dark slate cavern floor (layered flagstones + damp sheen + faint glow pebbles)
      const base = (tx * 7 + ty * 3) % 4 === 0 ? '#18243d' : checker ? COLORS.wfStone : COLORS.wfStoneAlt;
      px(ctx, x, y, 16, 16, base);
      px(ctx, x, y + 15, 16, 1, '#0b1224');
      if ((tx * 5 + ty * 3) % 4 === 0) {
        px(ctx, x + 3, y + 5, 5, 2, '#243a61');
        px(ctx, x + 8, y + 10, 4, 2, '#2d5285');
      }
      if ((tx * 3 + ty * 7) % 9 === 0) {
        const g = Math.sin(time * 2.6 + tx) > 0;
        px(ctx, x + 11, y + 4, 2, 2, g ? '#72eaff' : '#2f8ab5');
      }
      break;
    }
    case 22: {
      // Waterfall deep glowing cavern wall (craggy ridges + sparkling mineral crystals)
      px(ctx, x, y, 16, 16, '#0c1a33');
      px(ctx, x, y, 16, 4, '#1b3661');
      px(ctx, x, y + 4, 16, 1, '#3176ad');
      px(ctx, x + 1, y + 6, 6, 6, '#102445');
      px(ctx, x + 8, y + 7, 7, 6, '#132a4f');
      px(ctx, x, y + 14, 16, 2, '#050b18');
      if ((tx + ty) % 3 === 0) {
        const glow = Math.sin(time * 2.5 + tx * 2) > 0;
        px(ctx, x + 4, y + 7, 4, 4, '#1f4978');
        px(ctx, x + 5, y + 7, 2, 3, glow ? '#85f0ff' : '#40b4e6');
        if (glow) px(ctx, x + 6, y + 6, 1, 1, '#e8fcff');
      }
      break;
    }
    case 23: {
      // Animated bioluminescent shallow water
      px(ctx, x, y, 16, 16, COLORS.wfWaterDark);
      const shimmer = Math.floor((time * 2.8 + tx + ty * 0.5) % 4);
      px(ctx, x + 2 + shimmer * 2, y + 4, 5, 1, COLORS.wfWaterGlow);
      px(ctx, x + 7 - shimmer, y + 10, 6, 1, '#38b6ff');
      px(ctx, x + 12 - shimmer, y + 7, 2, 1, '#a6f3ff');
      break;
    }
    case 24: {
      // Rushing chasm / waterfall basin (solid)
      px(ctx, x, y, 16, 16, '#05142b');
      const flow = Math.floor((time * 8 + ty * 3) % 8);
      px(ctx, x + 2, y + flow, 3, 5, '#2b86bd');
      px(ctx, x + 9, y + ((flow + 4) % 8), 3, 5, '#5cf2ff');
      px(ctx, x + 10, y + ((flow + 5) % 8), 1, 2, '#e6fcff');
      break;
    }
    case 25: {
      // Damp wooden boardwalk over Waterfall pools
      px(ctx, x, y, 16, 16, COLORS.wfBoardwalk);
      px(ctx, x, y + 4, 16, 1, COLORS.wfBoardwalkAlt);
      px(ctx, x, y + 9, 16, 1, COLORS.wfBoardwalkAlt);
      px(ctx, x, y + 14, 16, 1, '#1f1621');
      px(ctx, x + 2, y + 2, 1, 1, '#7a7096');
      px(ctx, x + 13, y + 11, 1, 1, '#7a7096');
      px(ctx, x + 5, y + 6, 5, 1, '#3f6e8c');
      break;
    }
    case 26: {
      // Tall glowing reeds (walkable, hides Undyne shadows)
      px(ctx, x, y, 16, 16, COLORS.wfStone);
      const sway = Math.sin(time * 2.5 + tx + ty) > 0 ? 1 : 0;
      for (let i = 0; i < 4; i++) {
        const rx = x + 2 + i * 3 + (i % 2 === 0 ? sway : 0);
        px(ctx, rx, y + 3, 2, 12, '#0e475c');
        px(ctx, rx, y + 2, 2, 3, COLORS.wfReedLight);
        if (i === 1) px(ctx, rx, y + 1, 1, 1, '#d4fbff');
      }
      break;
    }
    case 27: {
      // Luminous lotus bridge from Bridge Seeds
      px(ctx, x, y, 16, 16, COLORS.wfWaterDark);
      px(ctx, x + 1, y + 1, 14, 14, COLORS.wfLotus);
      px(ctx, x + 3, y + 3, 10, 10, '#62f2c8');
      px(ctx, x + 6, y + 6, 4, 4, '#e0fff6');
      px(ctx, x + 7, y + 1, 2, 2, '#b8ffe9');
      break;
    }
    case 28: {
      // Gaster Limbo monochrome void tile
      px(ctx, x, y, 16, 16, checker ? '#16161c' : '#0f0f14');
      if ((tx + ty) % 5 === 0) {
        px(ctx, x + 7, y + 7, 2, 2, Math.sin(time * 3 + tx) > 0.5 ? '#3a3a4a' : '#24242e');
      }
      break;
    }
    case 29: {
      // Hotland industrial steel catwalk floor (less repetitive plates, warm magma rim light)
      const plate = (tx * 5 + ty * 3) % 5 === 0 ? '#5c2a24' : checker ? '#522520' : '#4a201c';
      px(ctx, x, y, 16, 16, plate);
      px(ctx, x, y, 16, 1, '#854236');
      px(ctx, x, y + 15, 16, 1, '#240c0a');
      px(ctx, x + 15, y, 1, 16, '#2d100d');
      if ((tx + ty) % 4 === 0) {
        px(ctx, x + 2, y + 2, 1, 1, '#a35b49');
        px(ctx, x + 13, y + 2, 1, 1, '#361310');
        px(ctx, x + 2, y + 13, 1, 1, '#361310');
        px(ctx, x + 13, y + 13, 1, 1, '#a35b49');
      }
      if ((tx * 3 + ty * 7) % 9 === 0) {
        px(ctx, x + 4, y + 7, 8, 2, '#3b1815');
      }
      break;
    }
    case 30: {
      // Hotland bubbling magma chasm (solid)
      px(ctx, x, y, 16, 16, COLORS.hotlandLava);
      const pulse = Math.floor((time * 3.5 + tx + ty) % 4);
      px(ctx, x + 2 + pulse * 2, y + 4, 5, 2, COLORS.hotlandLavaGlow);
      px(ctx, x + 7 - pulse, y + 10, 5, 2, '#ffe44d');
      px(ctx, x + 9 - pulse, y + 10, 2, 1, '#ffffff');
      break;
    }
    case 31: {
      // Hotland steel crimson wall (bevel + caution stripe)
      px(ctx, x, y, 16, 16, COLORS.hotlandWall);
      px(ctx, x, y, 16, 3, '#61282e');
      px(ctx, x, y + 14, 16, 2, '#140608');
      px(ctx, x + 5, y + 6, 6, 4, '#4d1f24');
      px(ctx, x + 6, y + 7, 4, 2, '#7d3038');
      if (tx % 3 === 0) px(ctx, x + 2, y + 12, 12, 1, '#b85b33');
      break;
    }
    case 32: {
      // Hotland steam vent metal grate
      px(ctx, x, y, 16, 16, COLORS.hotlandVent);
      for (let gy = 2; gy <= 12; gy += 4) {
        px(ctx, x + 2, y + gy, 12, 2, '#1f1014');
        px(ctx, x + 2, y + gy + 2, 12, 1, '#6e474b');
      }
      if (Math.sin(time * 5 + tx) > 0.65) {
        px(ctx, x + 4, y + 3, 8, 2, 'rgba(255,240,220,0.45)');
      }
      break;
    }
    case 33: {
      // Active red laser barrier (solid!)
      px(ctx, x, y, 16, 16, COLORS.hotlandFloorAlt);
      const beamColor = Math.sin(time * 20) > 0 ? '#ff2940' : '#ff8090';
      px(ctx, x + 5, y, 6, 16, 'rgba(255,50,70,0.35)');
      px(ctx, x + 6, y, 4, 16, beamColor);
      px(ctx, x + 7, y, 2, 16, '#ffffff');
      break;
    }
    case 34: {
      // MTT Resort refined velvet-plum marble floor (soft veins, muted contrast, warm sheen)
      px(ctx, x, y, 16, 16, checker ? '#473054' : '#3d2849');
      px(ctx, x, y + 15, 16, 1, 'rgba(20,10,28,0.35)');
      px(ctx, x + 15, y, 1, 16, 'rgba(20,10,28,0.25)');
      if ((tx * 3 + ty * 2) % 4 === 0) {
        px(ctx, x + 2, y + 3, 6, 1, 'rgba(218, 178, 235, 0.25)');
        px(ctx, x + 6, y + 4, 5, 1, 'rgba(218, 178, 235, 0.16)');
      }
      if ((tx + ty) % 6 === 0) {
        px(ctx, x + 10, y + 11, 3, 1, 'rgba(255, 214, 153, 0.22)');
      }
      break;
    }
    case 35: {
      // CORE glowing cyber grid floor (animated circuit pulses)
      px(ctx, x, y, 16, 16, checker ? COLORS.coreFloor : '#0e1f40');
      px(ctx, x, y, 16, 1, COLORS.coreGrid);
      px(ctx, x, y, 1, 16, COLORS.coreGrid);
      const pulseOn = Math.sin(time * 4 + (tx + ty) * 0.7) > 0.4;
      if ((tx + ty) % 4 === 0) {
        px(ctx, x + 5, y + 5, 6, 6, '#1f4f85');
        px(ctx, x + 6, y + 6, 4, 4, pulseOn ? '#5cf2ff' : '#2c7cc4');
      } else if ((tx * 3 + ty) % 7 === 0) {
        px(ctx, x + 2, y + 8, 12, 1, pulseOn ? '#48b8ff' : '#1b3d6b');
      }
      break;
    }
    case 36: {
      // CORE dark cyber wall (machined steel + glowing data strips)
      px(ctx, x, y, 16, 16, COLORS.coreWall);
      px(ctx, x, y, 16, 3, '#255291');
      px(ctx, x, y + 3, 16, 1, '#58bfff');
      px(ctx, x, y + 14, 16, 2, '#040a17');
      if ((tx + ty) % 2 === 0) {
        const blink = Math.sin(time * 5 + tx * 2 + ty) > 0;
        px(ctx, x + 5, y + 6, 6, 4, '#13284a');
        px(ctx, x + 6, y + 7, 4, 2, blink ? '#66f2ff' : '#2b88d9');
      }
      break;
    }
    case 37: {
      // True Lab damp sterile ceramic floor (wet reflections, subtle grime, floor drain)
      const tileTone = (tx * 3 + ty * 5) % 6 === 0 ? '#19232c' : checker ? '#151e26' : '#111921';
      px(ctx, x, y, 16, 16, tileTone);
      px(ctx, x, y + 15, 16, 1, '#070b0f');
      px(ctx, x + 15, y, 1, 16, '#070b0f');
      if ((tx + ty) % 5 === 0) {
        px(ctx, x + 3, y + 3, 6, 2, 'rgba(110, 175, 170, 0.14)');
      }
      if ((tx * 7 + ty * 11) % 19 === 0) {
        // Subtle floor drain grate
        px(ctx, x + 4, y + 4, 8, 8, '#0b1014');
        px(ctx, x + 5, y + 5, 6, 1, '#2a3b45');
        px(ctx, x + 5, y + 7, 6, 1, '#2a3b45');
        px(ctx, x + 5, y + 9, 6, 1, '#2a3b45');
      }
      break;
    }
    case 38: {
      // True Lab reinforced concrete/steel wall (pipes, subtle rust, dim indicator LED)
      px(ctx, x, y, 16, 16, '#1c2630');
      px(ctx, x, y, 16, 3, '#334554');
      px(ctx, x, y + 3, 16, 1, '#496173');
      px(ctx, x, y + 11, 16, 2, '#151e26');
      px(ctx, x, y + 14, 16, 2, '#06090d');
      if ((tx + ty) % 4 === 0) {
        const led = Math.sin(time * 2.8 + tx) > 0.25 ? '#48e6a8' : '#184035';
        px(ctx, x + 7, y + 6, 2, 2, led);
      } else if (tx % 3 === 0) {
        px(ctx, x + 12, y + 4, 2, 10, '#2a363f');
      }
      break;
    }
    case 39: {
      // New Home pale gray cobblestone / marble floor
      px(ctx, x, y, 16, 16, checker ? COLORS.newHomeFloor : COLORS.newHomeFloorAlt);
      px(ctx, x, y + 15, 16, 1, '#2d313d');
      px(ctx, x + 15, y, 1, 16, '#2d313d');
      if ((tx * 3 + ty) % 7 === 0) px(ctx, x + 3, y + 4, 4, 2, '#73798c');
      break;
    }
    case 40: {
      // New Home gray architectural wall / arch
      px(ctx, x, y, 16, 16, COLORS.newHomeWall);
      px(ctx, x, y, 16, 3, '#62687a');
      px(ctx, x, y + 3, 16, 1, '#393d4a');
      px(ctx, x, y + 14, 16, 2, '#14171f');
      break;
    }
    case 41: {
      // Asgore's House gray-gold floor
      px(ctx, x, y, 16, 16, checker ? '#525766' : '#454954');
      px(ctx, x, y + 15, 16, 1, '#31343d');
      px(ctx, x + 15, y, 1, 16, '#383c47');
      break;
    }
    case 42: {
      // Asgore's House gray-gold wall
      px(ctx, x, y, 16, 16, '#2b2e38');
      px(ctx, x, y, 16, 3, '#72788a');
      px(ctx, x, y + 3, 16, 1, '#a68737');
      px(ctx, x, y + 14, 16, 2, '#16181f');
      break;
    }
    case 43: {
      // Asgore's House warm golden amber rug
      px(ctx, x, y, 16, 16, checker ? '#8f722e' : '#7d6224');
      px(ctx, x, y, 16, 1, '#c9a145');
      if (tx % 2 === 0) {
        px(ctx, x + 3, y + 3, 10, 10, '#a68737');
        px(ctx, x + 6, y + 6, 4, 4, '#d9b555');
      }
      break;
    }
    case 44: {
      // Judgement Hall sunlit cathedral marble floor (diagonal golden sheen + soft tile inlays)
      const sunBand = tx % 4 === 1 || tx % 4 === 2;
      px(ctx, x, y, 16, 16, sunBand ? (checker ? '#d6b24c' : '#c9a441') : (checker ? '#4c5163' : '#434859'));
      px(ctx, x, y + 15, 16, 1, sunBand ? '#8c6f26' : '#2a2d38');
      px(ctx, x + 15, y, 1, 16, sunBand ? '#a88732' : '#303442');
      if (sunBand && (tx + ty) % 2 === 0) {
        px(ctx, x + 2, y + 3, 7, 2, '#fff0b3');
        px(ctx, x + 9, y + 8, 4, 1, '#ffe48a');
      }
      break;
    }
    case 45: {
      // Judgement Hall fluted golden pillar / stained-glass backing
      px(ctx, x, y, 16, 16, '#362e1e');
      px(ctx, x + 1, y, 14, 16, '#7a6328');
      px(ctx, x + 3, y, 10, 16, '#b59238');
      // Fluted highlights & shadows
      px(ctx, x + 4, y + 1, 2, 13, '#ffe07d');
      px(ctx, x + 7, y + 1, 2, 13, '#d4af48');
      px(ctx, x + 10, y + 1, 2, 13, '#f7d56c');
      // Capital & plinth molding
      px(ctx, x, y, 16, 2, '#ffefb0');
      px(ctx, x, y + 13, 16, 3, '#4f3e16');
      px(ctx, x + 1, y + 13, 14, 1, '#c9a441');
      break;
    }
    case 46: {
      // Throne Room golden flower bed border
      px(ctx, x, y, 16, 16, checker ? '#4c5434' : '#3e4729');
      const sway = Math.sin(time * 2 + tx) > 0 ? 1 : 0;
      if ((tx * 5 + ty * 3) % 3 === 0) {
        px(ctx, x + 4 + sway, y + 5, 4, 4, '#ffdf38');
        px(ctx, x + 9 - sway, y + 9, 3, 3, '#ffe97d');
        px(ctx, x + 6, y + 11, 2, 2, '#2a6b31');
      }
      break;
    }
    case 47: {
      // Barrier white-gold radiant floor
      px(ctx, x, y, 16, 16, checker ? COLORS.barrierFloor : '#aeb2bf');
      const glint = Math.sin(time * 4 + tx + ty) > 0.3;
      if ((tx + ty) % 3 === 0) {
        px(ctx, x + 5, y + 5, 6, 6, glint ? '#ffffff' : '#dce2f0');
      }
      break;
    }
    case 48: {
      // Surface golden-hour sunlit meadow grass (organic layered blades + swaying wildflowers)
      const base = (tx * 3 + ty * 5) % 4 === 0 ? '#3f7337' : checker ? '#487f3d' : '#417638';
      px(ctx, x, y, 16, 16, base);
      const sway = Math.sin(time * 2.2 + tx * 0.9 + ty * 0.5) > 0.25 ? 1 : 0;
      if ((tx * 5 + ty * 2) % 3 === 0) {
        px(ctx, x + 2 + sway, y + 4, 1, 4, '#8ad966');
        px(ctx, x + 4, y + 6, 1, 3, '#b4f07a');
        px(ctx, x + 11 - sway, y + 9, 1, 3, '#7ac45c');
      }
      if ((tx * 7 + ty * 3) % 7 === 0) {
        px(ctx, x + 8 + sway, y + 7, 2, 2, tx % 2 === 0 ? '#ffe666' : '#ffabc8');
        px(ctx, x + 8 + sway, y + 8, 1, 1, '#fff9d6');
      }
      break;
    }
    case 49: {
      // Surface overlook rim / warm sunset sky-backdrop tile (sky gradient rendered behind in engine!)
      ctx.fillStyle = 'rgba(255, 168, 92, 0.08)';
      ctx.fillRect(x, y, 16, 16);
      // Warm rim edge where the grassy cliff meets the sunset vista
      if (ty > 0) {
        px(ctx, x, y + 13, 16, 3, '#2f5228');
        px(ctx, x, y + 12, 16, 1, '#a9df6b');
        if (tx % 2 === 0) px(ctx, x + 4, y + 11, 2, 2, '#f7d86c');
      }
      break;
    }
    case 50: {
      // Vila FDS cobblestone street
      px(ctx, x, y, 16, 16, '#43384d');
      const alt = (tx + ty) % 2 === 0;
      px(ctx, x + 1, y + 1, 6, 6, alt ? '#5e506b' : '#534660');
      px(ctx, x + 8, y + 1, 7, 6, alt ? '#534660' : '#655673');
      px(ctx, x + 1, y + 8, 7, 7, alt ? '#594b66' : '#4e415b');
      px(ctx, x + 9, y + 8, 6, 7, alt ? '#665773' : '#594b66');
      px(ctx, x + 2, y + 2, 2, 1, '#7a698a');
      px(ctx, x + 10, y + 9, 2, 1, '#7a698a');
      break;
    }
    case 51: {
      // Vila FDS mossy garden path / muted subterranean turf
      px(ctx, x, y, 16, 16, '#2d4433');
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#314a37' : '#2a4130');
      if ((tx * 7 + ty * 13) % 5 === 0) px(ctx, x + 3, y + 4, 2, 2, '#48704a');
      if ((tx * 11 + ty * 5) % 4 === 0) px(ctx, x + 10, y + 10, 2, 1, '#588253');
      if ((tx * 3 + ty * 9) % 7 === 0) px(ctx, x + 6, y + 12, 1, 1, '#e8d068');
      break;
    }
    case 52: {
      // Vila FDS subterranean canal water (animated shimmer, solid)
      px(ctx, x, y, 16, 16, '#1f4e68');
      const wave = Math.sin(time * 2.4 + tx * 0.9 + ty * 0.7);
      px(ctx, x, y + 2, 16, 3, wave > 0 ? '#2b6f8f' : '#245e7b');
      px(ctx, x + 2, y + 9, 8, 2, wave < 0 ? '#50a6c2' : '#3585a3');
      if ((tx + ty) % 2 === 0) {
        px(ctx, x + 10 + (wave > 0.3 ? 1 : 0), y + 4, 3, 1, '#9be4f5');
      }
      break;
    }
    case 53: {
      // Wooden footbridge planks over canal
      px(ctx, x, y, 16, 16, '#5c3c24');
      for (let py = 0; py < 16; py += 4) {
        px(ctx, x, y + py, 16, 3, py % 8 === 0 ? '#855834' : '#734a2b');
        px(ctx, x + 1, y + py, 14, 1, '#9c6a42');
      }
      px(ctx, x + 2, y + 1, 1, 1, '#3d2514');
      px(ctx, x + 13, y + 9, 1, 1, '#3d2514');
      break;
    }
    case 54: {
      // Soft pastel floor (Whimsun silk sanctuary / My Lady light wood)
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#cbb8d9' : '#bfa9cf');
      px(ctx, x, y + 7, 16, 1, '#a991b8');
      px(ctx, x, y + 15, 16, 1, '#a991b8');
      px(ctx, x + 4, y + 2, 2, 1, '#e0d2eb');
      break;
    }
    case 55: {
      // Cool bathroom / office ceramic tile
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#cad4db' : '#b2c0c9');
      px(ctx, x, y, 16, 1, '#91a1ab');
      px(ctx, x, y, 1, 16, '#91a1ab');
      px(ctx, x + 2, y + 2, 3, 1, '#e6eef2');
      break;
    }
    case 56: {
      // Cozy cream & terracotta woven rug (My Lady / Whimsun / Vila interiors)
      px(ctx, x, y, 16, 16, '#94434b');
      px(ctx, x + 1, y + 1, 14, 14, '#c46f6c');
      px(ctx, x + 3, y + 3, 10, 10, '#e8c4a0');
      px(ctx, x + 6, y + 6, 4, 4, '#a64d57');
      break;
    }
    case 57: {
      // Snowdin Library warm oak hardwood floor
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#784c31' : '#6c432b');
      px(ctx, x, y + 7, 16, 1, '#54331f');
      px(ctx, x, y + 15, 16, 1, '#54331f');
      px(ctx, x + 3, y + 2, 3, 1, '#946242');
      px(ctx, x + 10, y + 10, 3, 1, '#8c5b3d');
      break;
    }
    case 58: {
      // Snowdin Library cozy navy-burgundy reading carpet
      px(ctx, x, y, 16, 16, '#40263b');
      px(ctx, x + 1, y + 1, 14, 14, '#59334a');
      px(ctx, x + 3, y + 3, 10, 10, '#314461');
      px(ctx, x + 6, y + 6, 4, 4, '#d9b56c');
      break;
    }
    case 59: {
      // Snowdin Frozen River deep shimmering water/ice (solid)
      px(ctx, x, y, 16, 16, '#143359');
      const wave = Math.sin(time * 2.2 + tx * 0.8 + ty * 0.6);
      px(ctx, x, y + 2, 16, 3, wave > 0 ? '#1f4f80' : '#183f6b');
      px(ctx, x + 2, y + 9, 9, 2, wave < 0 ? '#57b8e8' : '#2d76ab');
      if ((tx * 3 + ty) % 3 === 0) {
        px(ctx, x + 9 + (wave > 0.2 ? 1 : 0), y + 4, 4, 2, '#b8eeff');
      }
      break;
    }
    case 60: {
      // Secret Glade deep twilight snowdrift floor
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#b7cce8' : '#a8bfde');
      if ((tx * 5 + ty * 7) % 4 === 0) px(ctx, x + 4, y + 5, 3, 1, '#d8e7fa');
      if ((tx * 3 + ty * 11) % 6 === 0) px(ctx, x + 10, y + 11, 2, 1, '#7f9ac2');
      break;
    }
    case 61: {
      // Secret Glade ancient carved frost stone
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#7892b5' : '#6b84a6');
      px(ctx, x, y, 16, 1, '#9cb5d6');
      px(ctx, x + 1, y + 1, 14, 14, '#738db0');
      if ((tx + ty) % 3 === 0) {
        px(ctx, x + 4, y + 4, 8, 8, '#87a5cc');
        px(ctx, x + 6, y + 6, 4, 4, '#b8dbff');
      }
      break;
    }
    case 62: {
      // Zack puzzle courtyard stone-ice pad
      px(ctx, x, y, 16, 16, (tx + ty) % 2 === 0 ? '#c4daf2' : '#b2cce8');
      px(ctx, x, y, 16, 1, '#e8f4ff');
      px(ctx, x, y + 15, 16, 1, '#84a6cc');
      px(ctx, x + 2, y + 2, 2, 1, '#ffffff');
      break;
    }
  }
}

export function drawFrisk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Direction,
  walkPhase: number
): void {
  const isMoving = Math.abs(walkPhase) > 0.001;
  const sw = isMoving ? Math.sin(walkPhase * 8) : 0;
  const step = isMoving ? (sw > 0.35 ? 1 : sw < -0.35 ? -1 : 0) : 0;
  if (drawArt(ctx, 'frisk', x + 8, y + 16, facing, step)) return;
  const rx = Math.round(x);
  const ry = Math.round(y);

  // Shadow
  px(ctx, rx + 2, ry + 14, 12, 2, 'rgba(0,0,0,0.45)');

  // Hair (rounded brown bob)
  px(ctx, rx + 3, ry - 4, 10, 8, '#6b3e1c');
  px(ctx, rx + 2, ry - 2, 12, 6, '#6b3e1c');

  // Face
  if (facing !== 'up') {
    px(ctx, rx + 4, ry + 1, 8, 5, '#ffd2a6');
    if (facing === 'down') {
      px(ctx, rx + 5, ry + 3, 2, 1, '#110a08');
      px(ctx, rx + 9, ry + 3, 2, 1, '#110a08');
    } else if (facing === 'left') {
      px(ctx, rx + 4, ry + 3, 2, 1, '#110a08');
    } else {
      px(ctx, rx + 10, ry + 3, 2, 1, '#110a08');
    }
  }

  // Sweater (Cyan-blue with two pink horizontal stripes)
  px(ctx, rx + 3, ry + 6, 10, 6, '#129cf0');
  px(ctx, rx + 3, ry + 8, 10, 1, '#ff3898');
  px(ctx, rx + 3, ry + 10, 10, 1, '#ff3898');
  // Arms
  px(ctx, rx + 2, ry + 7 + (step === 1 ? 1 : 0), 1, 4, '#129cf0');
  px(ctx, rx + 13, ry + 7 + (step === -1 ? 1 : 0), 1, 4, '#129cf0');

  // Dark navy pants & brown shoes
  px(ctx, rx + 4, ry + 12, 3, 2 + (step === 1 ? 1 : 0), '#1c326e');
  px(ctx, rx + 9, ry + 12, 3, 2 + (step === -1 ? 1 : 0), '#1c326e');
  px(ctx, rx + 3, ry + 14 + (step === 1 ? 1 : 0), 4, 2, '#522f1c');
  px(ctx, rx + 9, ry + 14 + (step === -1 ? 1 : 0), 4, 2, '#522f1c');
}

export function drawToriel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Direction,
  walkPhase: number,
  anxious = false
): void {
  const isMoving = Math.abs(walkPhase) > 0.01;
  const sw = isMoving ? Math.sin(walkPhase * 7) : 0;
  const spriteStep = isMoving ? (sw > 0.3 ? 1 : sw < -0.3 ? -1 : 0) : 0;
  if (drawArt(ctx, 'toriel', x + 9, y + 19, facing, spriteStep)) return;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const step = Math.sin(walkPhase * 7) > 0.3 ? 1 : 0;

  px(ctx, rx + 2, ry + 16, 14, 3, 'rgba(0,0,0,0.45)');

  // Ears & Horns
  px(ctx, rx + 1, ry - 4, 3, 7, '#eae6f0');
  px(ctx, rx + 14, ry - 4, 3, 7, '#eae6f0');
  px(ctx, rx + 4, ry - 9, 2, 3, '#d6cfb8');
  px(ctx, rx + 12, ry - 9, 2, 3, '#d6cfb8');

  // Head
  px(ctx, rx + 4, ry - 7, 10, 8, '#f8f6fc');
  if (facing !== 'up') {
    px(ctx, rx + 6, ry - 3, 2, 2, '#5c182a');
    px(ctx, rx + 10, ry - 3, 2, 2, '#5c182a');
    if (anxious) {
      px(ctx, rx + 5, ry - 5, 3, 1, '#9c8ca8');
      px(ctx, rx + 10, ry - 5, 3, 1, '#9c8ca8');
    }
  }

  // Purple Robe + White Mantle
  px(ctx, rx + 2, ry + 1, 14, 15 + step, '#5b2a82');
  px(ctx, rx + 4, ry + 1, 10, 5, '#f2eef7');
  // Delta Rune accent
  px(ctx, rx + 7, ry + 8, 4, 3, '#e0d6ed');
  px(ctx, rx + 8, ry + 12, 2, 2, '#e0d6ed');
}

export function drawKidMonster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  walkPhase: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const hop = Math.abs(Math.sin(walkPhase * 7)) > 0.45 ? -1 : 0;
  px(ctx, rx + 3, ry + 14, 10, 2, 'rgba(0,0,0,0.4)');
  px(ctx, rx + 5, ry - 2 + hop, 2, 3, '#e6b83c');
  px(ctx, rx + 9, ry - 2 + hop, 2, 3, '#e6b83c');
  px(ctx, rx + 4, ry + hop, 8, 7, '#f2c849');
  px(ctx, rx + 5, ry + 2 + hop, 2, 1, '#222');
  px(ctx, rx + 9, ry + 2 + hop, 2, 1, '#222');
  px(ctx, rx + 3, ry + 7 + hop, 10, 6, '#e6952e');
  px(ctx, rx + 3, ry + 9 + hop, 10, 2, '#a35b1d');
  px(ctx, rx + 5, ry + 13, 2, 2, '#e6b83c');
  px(ctx, rx + 9, ry + 13, 2, 2, '#e6b83c');
}

export function drawFlowey(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  mood: 'smug' | 'wicked' | 'hesitant' = 'smug'
): void {
  const sw = Math.sin(time * 2.2);
  const step = sw > 0.35 ? 1 : sw < -0.35 ? -1 : 0;
  if (drawArt(ctx, 'flowey', x + 8, y + 16, 'down', step)) return;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const sway = Math.round(Math.sin(time * 3) * 1);

  px(ctx, rx + 3, ry + 13, 10, 2, 'rgba(0,0,0,0.4)');
  px(ctx, rx + 7, ry + 9, 2, 5, '#3aa346');
  px(ctx, rx + 5, ry + 11, 2, 1, '#3aa346');
  px(ctx, rx + 9, ry + 11, 2, 1, '#3aa346');

  // Petals
  px(ctx, rx + 3 + sway, ry + 1, 10, 9, '#ffdf38');
  px(ctx, rx + 5 + sway, ry - 1, 6, 12, '#ffdf38');
  // Face
  px(ctx, rx + 5 + sway, ry + 3, 6, 5, '#fff9e6');
  if (mood === 'wicked') {
    px(ctx, rx + 6 + sway, ry + 4, 1, 2, '#000');
    px(ctx, rx + 9 + sway, ry + 4, 1, 2, '#000');
    px(ctx, rx + 6 + sway, ry + 7, 4, 1, '#000');
  } else if (mood === 'hesitant') {
    px(ctx, rx + 6 + sway, ry + 5, 1, 1, '#000');
    px(ctx, rx + 9 + sway, ry + 5, 1, 1, '#000');
    px(ctx, rx + 7 + sway, ry + 7, 2, 1, '#666');
  } else {
    px(ctx, rx + 6 + sway, ry + 4, 1, 1, '#000');
    px(ctx, rx + 9 + sway, ry + 4, 1, 1, '#000');
    px(ctx, rx + 7 + sway, ry + 6, 2, 1, '#000');
  }
}

export function drawBlueWalking(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottom: number,
  facing: Direction,
  walkPhase: number,
  _time: number
): void {
  const isMoving = Math.abs(walkPhase) > 0.01;
  const sw = isMoving ? Math.sin(walkPhase) : 0;
  const step = isMoving ? (sw > 0.3 ? 1 : sw < -0.3 ? -1 : 0) : 0;
  // Mantém os pés sempre firmes na linha do chão (sem flutuação).
  drawArt(ctx, 'blue', cx, bottom, facing, step, 0);
}

export function drawZackWalking(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottom: number,
  facing: Direction,
  walkPhase: number
): void {
  const isMoving = Math.abs(walkPhase) > 0.01;
  const sw = isMoving ? Math.sin(walkPhase) : 0;
  const step = isMoving ? (sw > 0.3 ? 1 : sw < -0.3 ? -1 : 0) : 0;
  // Mantém os pés de Zack sempre firmes na linha do chão (sem flutuação).
  drawArt(ctx, 'zack', cx, bottom, facing, step);
}

export function drawRoomObject(
  ctx: CanvasRenderingContext2D,
  obj: RoomObject,
  time: number
): void {
  const npc: Record<string, [string, number, number]> = {
    toriel: ['toriel', 8, 20], flowey: ['flowey', 8, 16], blue_npc: ['blue', 8, 18], zack_npc: ['zack', 8, 18],
    undyne_npc: ['undyne', 9, 20], alphys_npc: ['alphys', 9, 19], mettaton_ex_npc: ['mettaton', 10, 22], asgore_npc: ['asgore', 12, 30],
  };
  const art = npc[obj.sprite as string];
  if (art) {
    const isCastNpc =
      obj.sprite === 'zack_npc' ||
      obj.sprite === 'toriel' ||
      obj.sprite === 'flowey' ||
      obj.sprite === 'undyne_npc' ||
      obj.sprite === 'alphys_npc' ||
      obj.sprite === 'mettaton_ex_npc' ||
      obj.sprite === 'asgore_npc';
    if (isCastNpc) {
      const isMoving = Math.abs(obj.walkPhase ?? 0) > 0.001;
      const sw = isMoving ? Math.sin(obj.walkPhase!) : 0;
      const step = isMoving ? (sw > 0.3 ? 1 : sw < -0.3 ? -1 : 0) : 0;
      // Elenco principal permanece firme no chão (idleBob = 0) e aceita direção/passo nas cutscenes.
      if (drawArt(ctx, art[0], obj.x + art[1], obj.y + art[2], obj.facing ?? 'down', step)) return;
    } else {
      // Blue NPC permanece com idle estável no chão (sem deslocamento vertical dos pés).
      const idleBob = obj.sprite === 'blue_npc' ? 0 : Math.sin(time * 2) > 0 ? 0 : 1;
      if (drawArt(ctx, art[0], obj.x + art[1], obj.y + art[2] + idleBob)) return;
    }
  }
  const { x, y, w, h, sprite } = obj;
  switch (sprite) {
    case 'human_npc_0':
    case 'human_npc_1':
    case 'human_npc_2':
    case 'human_npc_3':
    case 'human_npc_4':
    case 'human_npc_5': {
      const idx = Math.max(0, Math.min(5, Number(sprite.slice(-1)))) as 0 | 1 | 2 | 3 | 4 | 5;
      const waving = idx === 0 || idx === 2 || idx === 4 || idx === 5;
      const walking = idx === 3;
      drawHumanNpc(ctx, idx, x + Math.max(0, (w - 12) / 2), y + Math.max(0, h - 20), time, walking, waving);
      break;
    }
    case 'save_star': {
      const pulse = Math.sin(time * 5) > 0 ? 1 : 0;
      px(ctx, x + 6, y + 2, 4, 12, '#ffe44d');
      px(ctx, x + 2, y + 6, 12, 4, '#ffe44d');
      px(ctx, x + 4, y + 4, 8, 8, pulse ? '#ffffff' : '#ffcf24');
      break;
    }
    case 'switch_off':
      px(ctx, x + 2, y + 2, 12, 12, '#3d224d');
      px(ctx, x + 4, y + 4, 8, 8, '#c94c68');
      break;
    case 'switch_marked_off':
      px(ctx, x, y, 3, 2, '#ffe44d');
      px(ctx, x + 13, y, 3, 2, '#ffe44d');
      px(ctx, x, y + 14, 3, 2, '#ffe44d');
      px(ctx, x + 13, y + 14, 3, 2, '#ffe44d');
      px(ctx, x + 2, y + 2, 12, 12, '#3d224d');
      px(ctx, x + 4, y + 4, 8, 8, '#c94c68');
      break;
    case 'switch_on':
      px(ctx, x + 2, y + 2, 12, 12, '#3d224d');
      px(ctx, x + 4, y + 5, 8, 7, '#ffe44d');
      break;
    case 'lever_off':
      px(ctx, x + 4, y + 10, 8, 4, '#4c3859');
      px(ctx, x + 5, y + 3, 2, 8, '#b8b0c4');
      px(ctx, x + 4, y + 2, 4, 3, '#c94c68');
      break;
    case 'lever_on':
      px(ctx, x + 4, y + 10, 8, 4, '#4c3859');
      px(ctx, x + 9, y + 3, 2, 8, '#b8b0c4');
      px(ctx, x + 8, y + 2, 4, 3, '#44e064');
      break;
    case 'dummy':
      px(ctx, x + 6, y + 12, 4, 4, '#6b4e35');
      px(ctx, x + 3, y + 5, 10, 7, '#d9c598');
      px(ctx, x + 4, y + 0, 8, 6, '#e8d7ad');
      px(ctx, x + 5, y + 2, 2, 2, '#3b2c1a');
      px(ctx, x + 9, y + 2, 2, 2, '#3b2c1a');
      break;
    case 'candy_pedestal':
      px(ctx, x + 3, y + 4, 10, 11, '#7a598f');
      px(ctx, x + 4, y + 1, 8, 4, '#e6b8cf');
      break;
    case 'rock':
      px(ctx, x + 2, y + 3, 12, 11, '#61576b');
      px(ctx, x + 4, y + 2, 8, 4, '#8a7e96');
      px(ctx, x + 3, y + 11, 10, 3, '#3b3342');
      break;
    case 'napstablook': {
      const floatY = Math.round(Math.sin(time * 2.5) * 1.5);
      px(ctx, x + 3, y + 1 + floatY, 10, 12, '#e8e8f2');
      px(ctx, x + 2, y + 12 + floatY, 3, 3, '#e8e8f2');
      px(ctx, x + 7, y + 12 + floatY, 2, 3, '#e8e8f2');
      px(ctx, x + 11, y + 12 + floatY, 3, 3, '#e8e8f2');
      px(ctx, x + 5, y + 5 + floatY, 2, 2, '#1d1a24');
      px(ctx, x + 9, y + 5 + floatY, 2, 2, '#1d1a24');
      px(ctx, x + 5, y + 7 + floatY, 1, 3, '#72a8f7');
      px(ctx, x + 10, y + 7 + floatY, 1, 3, '#72a8f7');
      break;
    }
    case 'spider_web': {
      // Organic radial cobweb with concentric silk rings and a tiny spider
      const cxW = x + w / 2;
      const cyW = y + h / 2;
      const rad = Math.min(w, h) * 0.48;
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 222, 248, 0.72)';
      ctx.lineWidth = 1;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cxW, cyW);
        ctx.lineTo(cxW + Math.cos(ang) * rad * 1.15, cyW + Math.sin(ang) * rad * 1.15);
        ctx.stroke();
      }
      for (const rMul of [0.32, 0.62, 0.92]) {
        ctx.beginPath();
        for (let a = 0; a <= 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const pxW = cxW + Math.cos(ang) * rad * rMul;
          const pyW = cyW + Math.sin(ang) * rad * rMul;
          if (a === 0) ctx.moveTo(pxW, pyW);
          else ctx.lineTo(pxW, pyW);
        }
        ctx.stroke();
      }
      const spBob = Math.round(Math.sin(time * 3 + x) * 1);
      px(ctx, Math.round(cxW + rad * 0.25), Math.round(cyW - 2 + spBob), 3, 3, '#26142e');
      px(ctx, Math.round(cxW + rad * 0.25) + 1, Math.round(cyW - 1 + spBob), 1, 1, '#ff66b2');
      ctx.restore();
      break;
    }
    case 'froggit_npc': {
      const hop = Math.sin(time * 4) > 0.7 ? -1 : 0;
      px(ctx, x + 2, y + 5 + hop, 12, 9, '#f2f2f2');
      px(ctx, x + 4, y + 3 + hop, 3, 3, '#ffffff');
      px(ctx, x + 9, y + 3 + hop, 3, 3, '#ffffff');
      px(ctx, x + 5, y + 4 + hop, 1, 1, '#111');
      px(ctx, x + 10, y + 4 + hop, 1, 1, '#111');
      px(ctx, x + 5, y + 10 + hop, 6, 2, '#999');
      break;
    }
    case 'sign':
      px(ctx, x + 6, y + 9, 4, 6, '#5c3c24');
      px(ctx, x + 2, y + 2, 12, 8, '#8f643e');
      px(ctx, x + 4, y + 4, 8, 1, '#3d2715');
      px(ctx, x + 4, y + 6, 6, 1, '#3d2715');
      break;
    case 'pillar':
      px(ctx, x + 2, y, 12, h, '#4f2863');
      px(ctx, x + 3, y, 3, h, '#72408c');
      px(ctx, x + 1, y + h - 4, 14, 4, '#361845');
      break;
    case 'dead_tree':
      px(ctx, x + 10, y + 18, 12, 22, '#5c4b59');
      px(ctx, x + 4, y + 6, 24, 14, '#7a3345');
      px(ctx, x + 8, y + 2, 16, 8, '#9e4556');
      break;
    case 'bookshelf':
      px(ctx, x, y, w, h, '#6e492e');
      px(ctx, x + 2, y + 3, w - 4, 4, '#3b2416');
      px(ctx, x + 3, y + 3, 3, 4, '#b84254');
      px(ctx, x + 7, y + 3, 3, 4, '#4c80b8');
      px(ctx, x + 12, y + 3, 4, 4, '#d1a847');
      px(ctx, x + 2, y + 9, w - 4, 4, '#3b2416');
      px(ctx, x + 4, y + 9, 4, 4, '#629c59');
      px(ctx, x + 10, y + 9, 4, 4, '#9e54a8');
      break;
    case 'chair':
      px(ctx, x + 3, y + 2, 10, 12, '#7d4d30');
      px(ctx, x + 4, y + 8, 8, 5, '#a86942');
      break;
    case 'fireplace':
      px(ctx, x, y, w, h, '#5c3c31');
      px(ctx, x + 4, y + 6, w - 8, h - 6, '#1c0f0d');
      px(
        ctx,
        x + 7,
        y + 9 + (Math.sin(time * 9) > 0 ? -1 : 0),
        w - 14,
        h - 10,
        '#ff8822'
      );
      px(ctx, x + 9, y + 11, w - 18, h - 12, '#ffe44d');
      break;
    case 'stove':
      px(ctx, x, y + h - 1, w, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x, y, w, h, '#261e21');
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#ded9cf');
      px(ctx, x + 1, y + 1, w - 2, 2, '#f7f4ee');
      // Burner grates + subtle warm ember
      px(ctx, x + 2, y + 3, 5, 4, '#242024');
      px(ctx, x + 3, y + 4, 3, 2, '#ff6e3a');
      px(ctx, x + 9, y + 3, 5, 4, '#242024');
      px(ctx, x + 10, y + 4, 3, 2, '#3d3940');
      // Oven door, glass window & brass handle
      px(ctx, x + 2, y + 9, w - 4, h - 11, '#b8b2a6');
      px(ctx, x + 4, y + 10, w - 8, 1, '#524b47');
      px(ctx, x + 4, y + 11, w - 8, Math.max(2, h - 14), '#302729');
      px(ctx, x + 5, y + 12, Math.max(2, w - 12), 1, '#854e32');
      // Knobs
      px(ctx, x + 3, y + 8, 2, 1, '#4a3d42');
      px(ctx, x + 7, y + 8, 2, 1, '#4a3d42');
      px(ctx, x + 11, y + 8, 2, 1, '#4a3d42');
      break;
    case 'fridge':
      px(ctx, x + 1, y + h - 1, w - 2, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x + 1, y, w - 2, h, '#28242b');
      px(ctx, x + 2, y + 1, w - 4, h - 2, '#edf0f2');
      px(ctx, x + 2, y + 1, 2, h - 2, '#ffffff');
      px(ctx, x + 2, y + 7, w - 4, 1, '#8c96a3');
      // Chrome handles
      px(ctx, x + 4, y + 3, 1, 3, '#6e7885');
      px(ctx, x + 4, y + 10, 1, 5, '#6e7885');
      // Cute fridge magnets / note
      px(ctx, x + w - 7, y + 9, 3, 4, '#fff2b8');
      px(ctx, x + w - 6, y + 10, 1, 1, '#d94545');
      px(ctx, x + w - 5, y + 3, 2, 2, '#4ea3e8');
      break;
    case 'sink':
      px(ctx, x, y + h - 1, w, 2, 'rgba(0,0,0,0.32)');
      px(ctx, x, y + 1, w, h - 2, '#2a2429');
      px(ctx, x + 1, y + 2, w - 2, h - 4, '#e0dbd2');
      // Porcelain basin + water shimmer
      px(ctx, x + 3, y + 4, w - 6, 5, '#466178');
      px(ctx, x + 4, y + 5, w - 8, 3, '#80b5d9');
      px(ctx, x + 5, y + 5, 3, 1, '#d9f2ff');
      // Chrome faucet
      px(ctx, x + Math.floor(w / 2) - 1, y + 1, 2, 4, '#7d8899');
      px(ctx, x + Math.floor(w / 2) - 2, y + 1, 4, 1, '#c9d4e3');
      // Lower cabinet doors
      px(ctx, x + 2, y + 10, w - 4, Math.max(2, h - 13), '#b5aea3');
      px(ctx, x + Math.floor(w / 2), y + 10, 1, Math.max(2, h - 13), '#59524c');
      break;
    case 'bed':
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#69412b');
      px(ctx, x + 2, y + 2, w - 4, 6, '#f2e8d5');
      px(ctx, x + 2, y + 8, w - 4, h - 10, '#8c3142');
      px(ctx, x + 2, y + 8, w - 4, 2, '#b84f63');
      break;
    case 'toriel_bed':
      px(ctx, x, y, w, h, '#593321');
      px(ctx, x + 2, y + 2, w - 4, 8, '#f5efe6');
      px(ctx, x + 4, y + 3, Math.floor((w - 10) / 2), 5, '#e8dfd1');
      px(ctx, x + Math.floor(w / 2) + 1, y + 3, Math.floor((w - 10) / 2), 5, '#e8dfd1');
      px(ctx, x + 2, y + 10, w - 4, h - 12, '#603578');
      px(ctx, x + 2, y + 10, w - 4, 3, '#8952a8');
      px(ctx, x + 4, y + h - 6, w - 8, 2, '#e3c062');
      break;
    case 'table_pie':
      px(ctx, x + 1, y + 2, w - 2, h - 4, '#7d4d30');
      px(ctx, x + 3, y + 4, w - 6, h - 8, '#a06743');
      px(ctx, x + 6, y + 4, 8, 6, '#f0c869');
      px(ctx, x + 8, y + 5, 4, 3, '#c9883c');
      break;
    case 'mirror':
      px(ctx, x + 1, y, w - 2, h, '#6e492e');
      px(ctx, x + 3, y + 2, w - 6, h - 4, '#92b4cc');
      px(ctx, x + 4, y + 3, 2, h - 8, '#d4ebfa');
      px(ctx, x + 7, y + 5, 2, 3, '#cbe3f5');
      px(ctx, x, y + h - 3, w, 3, '#4f321e');
      break;
    case 'flower_vase':
      px(ctx, x + 4, y + 8, 8, 7, '#d9cfc1');
      px(ctx, x + 5, y + 9, 6, 4, '#9c6e8f');
      px(ctx, x + 6, y + 4, 1, 4, '#4e8a41');
      px(ctx, x + 9, y + 3, 1, 5, '#4e8a41');
      px(ctx, x + 5, y + 2, 3, 3, '#ffd942');
      px(ctx, x + 8, y + 1, 3, 3, '#ffe878');
      break;
    case 'toy_chest':
      px(ctx, x + 1, y + 3, w - 2, h - 4, '#945331');
      px(ctx, x + 1, y + 3, w - 2, 4, '#b86c43');
      px(ctx, x + 2, y + 7, w - 4, 1, '#472512');
      px(ctx, x + Math.floor(w / 2) - 2, y + 6, 4, 3, '#f0c869');
      px(ctx, x + 4, y + 10, 4, 3, '#5798d4');
      px(ctx, x + 11, y + 10, 4, 3, '#d95b6e');
      break;
    case 'family_frame':
      px(ctx, x, y + 1, w, h - 2, '#9e7438');
      px(ctx, x + 2, y + 3, w - 4, h - 6, '#36293d');
      px(ctx, x + 4, y + 5, 4, 5, '#f2ede4');
      px(ctx, x + 10, y + 4, 4, 6, '#e6b85c');
      px(ctx, x + 7, y + 7, 3, 3, '#72b859');
      px(ctx, x + 3, y + h - 4, w - 6, 1, '#d9aa4e');
      break;
    case 'garden_bench':
      px(ctx, x, y + 2, w, 4, '#7d4d30');
      px(ctx, x, y + 7, w, 5, '#99623d');
      px(ctx, x + 2, y + 12, 3, 4, '#472b19');
      px(ctx, x + w - 5, y + 12, 3, 4, '#472b19');
      break;
    case 'watering_can':
      px(ctx, x + 4, y + 6, 8, 7, '#5fa395');
      px(ctx, x + 5, y + 7, 6, 2, '#86ccc0');
      px(ctx, x + 11, y + 7, 4, 2, '#4c8579');
      px(ctx, x + 14, y + 6, 2, 2, '#d8f0ec');
      px(ctx, x + 2, y + 7, 2, 4, '#4c8579');
      break;
    case 'cactus':
      px(ctx, x + 4, y + 12, 8, 6, '#a65c3a');
      px(ctx, x + 3, y + 11, 10, 2, '#c7754e');
      px(ctx, x + 6, y + 3, 4, 9, '#4c9954');
      px(ctx, x + 3, y + 5, 3, 2, '#3d7d44');
      px(ctx, x + 3, y + 3, 2, 3, '#4c9954');
      px(ctx, x + 10, y + 6, 3, 2, '#3d7d44');
      px(ctx, x + 11, y + 4, 2, 3, '#4c9954');
      px(ctx, x + 7, y + 1, 2, 2, '#ff8cb3');
      break;
    case 'pantry':
      px(ctx, x, y, w, h, '#69412b');
      px(ctx, x + 2, y + 3, w - 4, 5, '#3d2417');
      px(ctx, x + 3, y + 4, 3, 4, '#d9534f');
      px(ctx, x + 8, y + 4, 3, 4, '#f0c869');
      px(ctx, x + 13, y + 4, 3, 4, '#7d52a8');
      px(ctx, x + 2, y + 10, w - 4, 5, '#3d2417');
      px(ctx, x + 4, y + 11, 4, 4, '#a6cf82');
      px(ctx, x + 10, y + 11, 4, 4, '#e6d8b8');
      break;
    case 'wardrobe':
      px(ctx, x + 1, y, w - 2, h, '#6e492e');
      px(ctx, x + 3, y + 2, Math.floor((w - 7) / 2), h - 4, '#875c3c');
      px(ctx, x + Math.floor(w / 2) + 1, y + 2, Math.floor((w - 7) / 2), h - 4, '#875c3c');
      px(ctx, x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 2, '#f0c869');
      px(ctx, x + Math.floor(w / 2) + 2, y + Math.floor(h / 2), 1, 2, '#f0c869');
      break;
    case 'diary_desk':
      px(ctx, x, y + 3, w, h - 3, '#73482e');
      px(ctx, x + 2, y + 5, w - 4, 4, '#946243');
      px(ctx, x + 4, y + 3, 7, 5, '#f2e8d5');
      px(ctx, x + 5, y + 4, 5, 1, '#5e3c6e');
      px(ctx, x + 14, y + 2, 3, 4, '#d95b6e');
      px(ctx, x + 2, y + h - 4, 3, 4, '#452818');
      px(ctx, x + w - 5, y + h - 4, 3, 4, '#452818');
      break;
    case 'window_ruins':
      px(ctx, x, y, w, h, '#6e492e');
      px(ctx, x + 2, y + 2, w - 4, h - 4, '#36214d');
      px(ctx, x + 2, y + 2, w - 4, Math.floor((h - 4) / 2), '#523273');
      px(ctx, x + Math.floor(w / 2), y + 2, 1, h - 4, '#6e492e');
      px(ctx, x + 2, y + Math.floor(h / 2), w - 4, 1, '#6e492e');
      px(ctx, x + 4, y + 4, 2, 2, '#e6d39c');
      break;
    case 'lamp_warm': {
      const glow = Math.sin(time * 2.5) > 0 ? 1 : 0;
      px(ctx, x + 3, y + 2, 10, 6, glow ? '#ffe89e' : '#f5d273');
      px(ctx, x + 2, y + 6, 12, 2, '#e0a943');
      px(ctx, x + 7, y + 8, 2, 6, '#5c3c29');
      px(ctx, x + 5, y + 13, 6, 2, '#472c1d');
      break;
    }
    case 'ribbon_sparkle':
    case 'knife_sparkle': {
      const blink = Math.sin(time * 6) > 0;
      px(ctx, x + 5, y + 5, 6, 6, blink ? '#ffe44d' : '#ff85d0');
      px(ctx, x + 7, y + 3, 2, 10, '#ffffff');
      px(ctx, x + 3, y + 7, 10, 2, '#ffffff');
      break;
    }
    case 'crack_lore': {
      // Organic hairline fracture carved directly into stone floor with subtle glow
      const pulse = 0.55 + 0.45 * Math.sin(time * 3.4);
      ctx.save();
      ctx.strokeStyle = '#12081c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 2);
      ctx.lineTo(x + 11, y + 6);
      ctx.lineTo(x + 7, y + 10);
      ctx.lineTo(x + 10, y + 14);
      ctx.lineTo(x + 8, y + 18);
      ctx.stroke();
      ctx.strokeStyle = `rgba(186, 128, 255, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 7, y + 10);
      ctx.lineTo(x + 4, y + 12);
      ctx.moveTo(x + 11, y + 6);
      ctx.lineTo(x + 14, y + 8);
      ctx.stroke();
      px(ctx, x + 5, y + 15, 2, 1, '#3d284d');
      px(ctx, x + 13, y + 11, 1, 1, '#4b315e');
      ctx.restore();
      break;
    }
    case 'flowey':
      drawFlowey(ctx, x, y, time, 'smug');
      break;
    case 'toriel':
      drawToriel(ctx, x, y, 'down', 0, false);
      break;
    case 'blue_npc': {
      // Fallback visual fiel à referência oficial de Blue (sem cauda/acessórios extras).
      px(ctx, x + 2, y + 16, 12, 2, 'rgba(0,0,0,0.42)');
      // Orelhas de lobo brancas com interior rosa
      px(ctx, x + 2, y - 6, 4, 6, '#ffffff');
      px(ctx, x + 3, y - 4, 2, 3, '#ff96b4');
      px(ctx, x + 10, y - 6, 4, 6, '#ffffff');
      px(ctx, x + 11, y - 4, 2, 3, '#ff96b4');
      // Cabelo azul espetado & rosto
      px(ctx, x + 2, y - 3, 12, 6, '#1972db');
      px(ctx, x + 4, y + 1, 8, 5, '#ffd4ae');
      px(ctx, x + 5, y + 2, 2, 1, '#100b18');
      px(ctx, x + 9, y + 2, 2, 1, '#100b18');
      px(ctx, x + 7, y + 4, 2, 1, '#5a3228');
      // Moletom azul com camiseta branca, zíper branco e barra branca
      px(ctx, x + 2, y + 6, 12, 7, '#155cd4');
      px(ctx, x + 6, y + 6, 4, 2, '#ffffff');
      px(ctx, x + 7, y + 8, 2, 4, '#f2f6ff');
      px(ctx, x + 3, y + 12, 10, 1, '#f2f6ff');
      // Shorts pretos com listra branca lateral & chinelos rosa
      px(ctx, x + 4, y + 13, 3, 3, '#1a1a22');
      px(ctx, x + 9, y + 13, 3, 3, '#1a1a22');
      px(ctx, x + 3, y + 13, 1, 3, '#ffffff');
      px(ctx, x + 12, y + 13, 1, 3, '#ffffff');
      px(ctx, x + 4, y + 16, 3, 2, '#ff96b4');
      px(ctx, x + 9, y + 16, 3, 2, '#ff96b4');
      break;
    }
    case 'zack_npc': {
      // Fallback alinhado ao design oficial V4.4 de Zack (15 anos, humano, Guarda Real).
      px(ctx, x + 1, y + 17, 14, 2, 'rgba(0,0,0,0.42)');
      // Cabelo castanho bagunçado e rosto humano claro com olhos verticais
      px(ctx, x + 3, y - 5, 10, 5, '#5b331d');
      px(ctx, x + 4, y, 8, 5, '#ffd8b8');
      px(ctx, x + 5, y + 2, 1, 2, '#110b0a');
      px(ctx, x + 10, y + 2, 1, 2, '#110b0a');
      // Cachecol vermelho com nó/ponta à esquerda dele (direita na tela)
      px(ctx, x + 3, y + 5, 10, 3, '#c91f28');
      px(ctx, x + 11, y + 7, 2, 3, '#e8434a');
      // Armadura branca/cinza-clara com ombreiras, cinto escuro/fivela dourada e barra dourada
      px(ctx, x + 2, y + 8, 12, 5, '#f3f6fa');
      px(ctx, x + 4, y + 11, 8, 1, '#24272f');
      px(ctx, x + 6, y + 11, 4, 1, '#f2c43a');
      px(ctx, x + 3, y + 13, 10, 1, '#c28818');
      // Manoplas escuras, calça cinza e botas escuras
      px(ctx, x + 1, y + 9, 2, 4, '#3d424d');
      px(ctx, x + 13, y + 9, 2, 4, '#3d424d');
      px(ctx, x + 4, y + 14, 3, 2, '#7c8594');
      px(ctx, x + 9, y + 14, 3, 2, '#7c8594');
      px(ctx, x + 4, y + 16, 3, 2, '#24272f');
      px(ctx, x + 9, y + 16, 3, 2, '#24272f');
      break;
    }
    case 'doggo_npc':
      px(ctx, x + 2, y + 16, 14, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x + 1, y + 1, 16, 16, '#0d0812');
      px(ctx, x + 2, y + 2, 14, 14, '#f2f2f7');
      px(ctx, x + 4, y - 2, 3, 5, '#0d0812');
      px(ctx, x + 5, y - 1, 2, 3, '#d4d4df');
      px(ctx, x + 11, y - 2, 3, 5, '#0d0812');
      px(ctx, x + 11, y - 1, 2, 3, '#d4d4df');
      px(ctx, x + 3, y + 4, 12, 3, '#1f1c29'); // shades
      px(ctx, x + 4, y + 4, 4, 1, '#5c6b85');
      px(ctx, x + 7, y + 8, 4, 2, '#222');
      px(ctx, x + 4, y + 10, 10, 6, '#3b588f');
      px(ctx, x + 7, y + 11, 4, 2, '#ffe44d');
      break;
    case 'lesser_dog_npc': {
      const nod = Math.sin(time * 3) > 0.5 ? -1 : 0;
      px(ctx, x + 2, y + 16, 14, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x + 2, y + 1, 14, 16, '#0d0812');
      px(ctx, x + 3, y + 2, 12, 14, '#90a4c2');
      px(ctx, x + 4, y - 2 + nod, 10, 8, '#0d0812');
      px(ctx, x + 5, y - 1 + nod, 8, 6, '#ffffff');
      px(ctx, x + 6, y + 1 + nod, 2, 2, '#1a1721');
      px(ctx, x + 10, y + 1 + nod, 2, 2, '#1a1721');
      px(ctx, x + 8, y + 3 + nod, 2, 2, '#ff6688');
      px(ctx, x + 5, y + 9, 8, 5, '#c7d3e6');
      break;
    }
    case 'dogs_couple_npc':
      // Twin armored royal guard dogs with tiny axes
      px(ctx, x, y + 16, 24, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x, y + 1, 11, 16, '#0d0812');
      px(ctx, x + 1, y + 2, 9, 14, '#d67890');
      px(ctx, x + 2, y + 3, 7, 5, '#ffffff');
      px(ctx, x + 3, y + 4, 2, 2, '#1a1721');
      px(ctx, x + 6, y + 4, 2, 2, '#1a1721');
      px(ctx, x + 12, y + 1, 11, 16, '#0d0812');
      px(ctx, x + 13, y + 2, 9, 14, '#6b87b8');
      px(ctx, x + 14, y + 3, 7, 5, '#ffffff');
      px(ctx, x + 15, y + 4, 2, 2, '#1a1721');
      px(ctx, x + 18, y + 4, 2, 2, '#1a1721');
      break;
    case 'greater_dog_npc': {
      const pant = Math.sin(time * 6) > 0 ? 1 : 0;
      px(ctx, x + 1, y + 19, 22, 3, 'rgba(0,0,0,0.35)');
      px(ctx, x, y + 1, 24, 20, '#0d0812');
      px(ctx, x + 1, y + 2, 22, 18, '#b8c8e0');
      px(ctx, x + 3, y + 4, 18, 12, '#dce5f5');
      px(ctx, x + 5, y - 3, 14, 10, '#0d0812');
      px(ctx, x + 6, y - 2, 12, 8, '#ffffff');
      px(ctx, x + 8, y + 1, 2, 2, '#1a1721');
      px(ctx, x + 14, y + 1, 2, 2, '#1a1721');
      px(ctx, x + 10, y + 4, 4, 2 + pant, '#ff7788');
      break;
    }
    case 'grillby_npc': {
      const flicker = Math.sin(time * 8) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 19, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y - 3 - flicker, 12, 12, '#0d0812');
      px(ctx, x + 4, y - 2 - flicker, 10, 10, '#ff9632');
      px(ctx, x + 6, y - 5 - flicker, 6, 4, '#ffe44d');
      px(ctx, x + 5, y + 2, 3, 2, '#ffffff');
      px(ctx, x + 10, y + 2, 3, 2, '#ffffff');
      px(ctx, x + 2, y + 7, 14, 13, '#0d0812');
      px(ctx, x + 3, y + 8, 12, 11, '#1c1824');
      px(ctx, x + 7, y + 8, 4, 8, '#ffffff');
      px(ctx, x + 8, y + 9, 2, 6, '#383045');
      break;
    }
    case 'shopkeeper_npc':
    case 'innkeeper_npc':
    case 'town_bunny': {
      // Expressive outlined bunny resident with distinct role attire & props
      const bob = Math.sin(time * 2.4 + x) > 0.65 ? -1 : 0;
      const coat = sprite === 'shopkeeper_npc' ? '#9e3e5e' : sprite === 'innkeeper_npc' ? '#3f6f96' : '#5f9449';
      const trim = sprite === 'shopkeeper_npc' ? '#ffe48f' : sprite === 'innkeeper_npc' ? '#e8f4ff' : '#d6f0b4';
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      fillEllipseSafe(ctx, x + 8, y + 17, 6, 2);
      // Tall rounded bunny ears
      px(ctx, x + 3, y - 6 + bob, 3, 7, '#0d0812');
      px(ctx, x + 10, y - 6 + bob, 3, 7, '#0d0812');
      px(ctx, x + 4, y - 5 + bob, 1, 5, '#f0d8d8');
      px(ctx, x + 11, y - 5 + bob, 1, 5, '#f0d8d8');
      // Rounded head
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + 8, y + 4 + bob, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7ede2';
      ctx.beginPath(); ctx.arc(x + 8, y + 4 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
      // Eyes + warm smile + blush
      px(ctx, x + 5, y + 3 + bob, 2, 2, '#2a1c17');
      px(ctx, x + 9, y + 3 + bob, 2, 2, '#2a1c17');
      px(ctx, x + 4, y + 5 + bob, 1, 1, '#f0a6a6');
      px(ctx, x + 11, y + 5 + bob, 1, 1, '#f0a6a6');
      px(ctx, x + 7, y + 6 + bob, 2, 1, '#6e473b');
      // Flared coat / apron body
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 2, y + 8, 12, 9);
      px(ctx, x + 3, y + 9, 10, 7, coat);
      px(ctx, x + 5, y + 9, 6, 6, trim);
      px(ctx, x + 5, y + 10, 6, 1, '#d9b566');
      if (sprite === 'shopkeeper_npc') {
        px(ctx, x + 1, y + 10, 2, 3, '#f7ede2'); // waving paw
      }
      ctx.restore();
      break;
    }
    case 'town_bear': {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      fillEllipseSafe(ctx, x + 9, y + 19, 7, 2);
      // Rounded bear ears + broad cozy silhouette
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + 4, y - 1, 3, 0, Math.PI * 2); ctx.arc(x + 14, y - 1, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a5138';
      ctx.beginPath(); ctx.arc(x + 4, y - 1, 2, 0, Math.PI * 2); ctx.arc(x + 14, y - 1, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 1, y + 8, 16, 11);
      ctx.beginPath(); ctx.arc(x + 9, y + 4, 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#85583c';
      ctx.beginPath(); ctx.arc(x + 9, y + 4, 5.8, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 6, y + 4, 6, 3, '#cfa88c'); // muzzle
      px(ctx, x + 8, y + 4, 2, 1, '#261813'); // nose
      px(ctx, x + 5, y + 2, 2, 2, '#1f1512');
      px(ctx, x + 11, y + 2, 2, 2, '#1f1512');
      px(ctx, x + 2, y + 9, 14, 9, '#396e4f'); // pine sweater
      px(ctx, x + 3, y + 11, 12, 2, '#62a67a');
      px(ctx, x + 5, y + 15, 8, 2, '#d9e6b8');
      ctx.restore();
      break;
    }
    case 'town_kid': {
      const hop = Math.sin(time * 4 + x) > 0.72 ? -1 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      fillEllipseSafe(ctx, x + 8, y + 17, 5, 2);
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 3, y + 7 + hop, 10, 9);
      ctx.beginPath(); ctx.arc(x + 8, y + 3 + hop, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5ca4a';
      ctx.beginPath(); ctx.arc(x + 8, y + 3 + hop, 4, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 5, y + 2 + hop, 2, 2, '#1e1b18');
      px(ctx, x + 9, y + 2 + hop, 2, 2, '#1e1b18');
      px(ctx, x + 6, y + 5 + hop, 4, 1, '#8c5319');
      px(ctx, x + 4, y + 8 + hop, 8, 7, '#d97b29'); // striped shirt
      px(ctx, x + 4, y + 10 + hop, 8, 2, '#ffe44d');
      px(ctx, x + 4, y + 13 + hop, 8, 2, '#5c3c1e');
      ctx.restore();
      break;
    }
    case 'snowman':
      px(ctx, x + 2, y + 19, 14, 2, 'rgba(0,0,0,0.35)');
      px(ctx, x + 2, y + 9, 14, 11, '#0d0812');
      px(ctx, x + 3, y + 10, 12, 9, '#f2f7ff');
      px(ctx, x + 4, y + 2, 10, 9, '#0d0812');
      px(ctx, x + 5, y + 3, 8, 7, '#ffffff');
      px(ctx, x + 7, y + 5, 1, 2, '#222');
      px(ctx, x + 10, y + 5, 1, 2, '#222');
      px(ctx, x + 8, y + 7, 4, 2, '#ff7722');
      break;
    case 'holiday_tree':
      px(ctx, x + 11, y + 26, 6, 10, '#593722');
      px(ctx, x + 2, y + 16, 24, 12, '#1f593b');
      px(ctx, x + 5, y + 8, 18, 10, '#27704a');
      px(ctx, x + 9, y + 2, 10, 8, '#2f8a5a');
      px(ctx, x + 12, y - 2, 4, 4, '#ffe44d');
      px(ctx, x + 6, y + 18, 3, 3, '#ff3344');
      px(ctx, x + 16, y + 14, 3, 3, '#38b6ff');
      px(ctx, x + 2, y + 30, 6, 5, '#427ef5');
      px(ctx, x + 19, y + 30, 6, 5, '#e84338');
      break;
    case 'sentry_booth':
      px(ctx, x, y + h - 1, w, 2, 'rgba(0,0,0,0.38)');
      px(ctx, x, y + 3, w, h - 3, '#2b1910');
      px(ctx, x + 2, y + 6, w - 4, h - 7, '#75482e');
      px(ctx, x + 2, y + 6, 2, h - 7, '#4f2e1c');
      px(ctx, x + w - 4, y + 6, 2, h - 7, '#4f2e1c');
      // Snow-topped pitched roof + icicles
      px(ctx, x - 2, y + 1, w + 4, 6, '#eef5ff');
      px(ctx, x - 2, y + 5, w + 4, 2, '#9ebde0');
      px(ctx, x + 3, y + 7, 1, 2, '#d8eeff');
      px(ctx, x + w - 5, y + 7, 1, 3, '#d8eeff');
      // Warm interior window pocket
      px(ctx, x + 4, y + 9, w - 8, 9, '#211410');
      px(ctx, x + 5, y + 10, w - 10, 2, '#613c28');
      px(ctx, x + 4, y + 18, w - 8, 2, '#9e6a47');
      break;
    case 'counter':
      px(ctx, x, y + h - 1, w, 2, 'rgba(0,0,0,0.36)');
      px(ctx, x, y, w, h, '#2d180e');
      px(ctx, x + 1, y + 1, w - 2, 5, '#a86b49');
      px(ctx, x + 1, y + 1, w - 2, 1, '#c98a63');
      px(ctx, x + 1, y + 6, w - 2, Math.max(2, h - 7), '#6b3e26');
      for (let gx = x + 6; gx < x + w - 4; gx += 12) {
        px(ctx, gx, y + 7, 1, Math.max(2, h - 9), '#4d2a18');
      }
      break;
    case 'zp_sign':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#8f573b');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_blue':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#1d5f9e');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_blue_on':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#38b6ff');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_orange':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#a35a12');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_orange_on':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#ffa52a');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_white':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#8f98a8');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_white_on':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#ffffff');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'zp_lamp_off':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#2b3040');
      px(ctx, x + 4, y + 4, 8, 2, '#454c60');
      break;
    case 'zp_lamp_on':
      px(ctx, x + 2, y + 2, 12, 12, '#10131c');
      px(ctx, x + 3, y + 3, 10, 10, '#ffe45c');
      px(ctx, x + 4, y + 4, 8, 2, '#d4e6ff');
      break;
    case 'snow_lever_off':
      px(ctx, x + 4, y + 10, 8, 4, '#385175');
      px(ctx, x + 5, y + 3, 2, 8, '#d4e6ff');
      px(ctx, x + 4, y + 2, 4, 3, '#38b6ff');
      break;
    case 'snow_lever_on':
      px(ctx, x + 4, y + 10, 8, 4, '#385175');
      px(ctx, x + 9, y + 3, 2, 8, '#d4e6ff');
      px(ctx, x + 8, y + 2, 4, 3, '#44e064');
      break;
    case 'twig':
      px(ctx, x + 2, y + 7, 12, 2, '#694127');
      px(ctx, x + 10, y + 5, 4, 1, '#694127');
      break;
    case 'undyne_npc': {
      // Captain Undyne: fiery red ponytail, eyepatch, steel/blue Guard armor
      px(ctx, x + 2, y + 18, 14, 3, 'rgba(0,0,0,0.45)');
      const sway = Math.round(Math.sin(time * 4) * 1);
      px(ctx, x + 12, y - 6 + sway, 4, 8, '#e33b3b'); // ponytail
      px(ctx, x + 4, y - 4, 10, 9, '#4ea6db'); // blue face
      px(ctx, x + 4, y - 5, 10, 3, '#e33b3b'); // red hair top
      px(ctx, x + 5, y - 1, 3, 2, '#151824'); // eyepatch
      px(ctx, x + 10, y - 1, 2, 2, '#ffe44d'); // fierce eye
      px(ctx, x + 2, y + 5, 14, 10, '#7892b5'); // Royal Guard armor
      px(ctx, x + 4, y + 6, 10, 4, '#243c6b');
      px(ctx, x + 4, y + 15, 4, 4, '#2a374d');
      px(ctx, x + 10, y + 15, 4, 4, '#2a374d');
      break;
    }
    case 'kid_monster_npc':
      drawKidMonster(ctx, x, y, time * 0.4);
      break;
    case 'gaster_npc': {
      const hover = Math.round(Math.sin(time * 2) * 1);
      px(ctx, x + 3, y + 19, 10, 2, 'rgba(0,0,0,0.5)');
      px(ctx, x + 3, y - 4 + hover, 10, 9, '#f0f0f5');
      px(ctx, x + 5, y - 1 + hover, 2, 2, '#0a0a0d');
      px(ctx, x + 9, y - 1 + hover, 2, 2, '#0a0a0d');
      px(ctx, x + 6, y + 1 + hover, 1, 3, '#0a0a0d'); // facial crack
      px(ctx, x + 9, y - 3 + hover, 1, 2, '#0a0a0d');
      px(ctx, x + 2, y + 5 + hover, 12, 14, '#18181f');
      px(ctx, x + 5, y + 7 + hover, 6, 3, '#2d2d38');
      break;
    }
    case 'gaster_door': {
      px(ctx, x, y, w, h, '#2c2c33');
      px(ctx, x + 2, y + 2, w - 4, h - 2, '#5a5a66');
      px(ctx, x + 4, y + 4, w - 8, h - 4, '#9292a1');
      px(ctx, x + 6, y + 6, w - 12, h - 8, '#3d3d47');
      px(ctx, x + w - 9, y + Math.floor(h / 2), 2, 3, '#e0e0ec');
      break;
    }
    case 'echo_flower': {
      const glow = Math.sin(time * 3.5) > 0;
      px(ctx, x + 7, y + 9, 2, 8, '#1b6b63');
      px(ctx, x + 4, y + 2, 8, 8, '#38b6ff');
      px(ctx, x + 5, y + 3, 6, 6, glow ? '#a6f3ff' : '#7de0ff');
      px(ctx, x + 7, y + 5, 2, 2, '#ffffff');
      break;
    }
    case 'glowing_mushroom': {
      const pulse = Math.sin(time * 4) > 0;
      px(ctx, x + 6, y + 8, 4, 7, '#cfd8eb');
      px(ctx, x + 2, y + 2, 12, 7, pulse ? '#5cf2ff' : '#2ea8c9');
      px(ctx, x + 4, y + 4, 2, 2, '#ffffff');
      px(ctx, x + 10, y + 3, 2, 2, '#ffffff');
      break;
    }
    case 'crystal_pillar':
      px(ctx, x + 3, y + 2, w - 6, h - 4, '#2ea8c9');
      px(ctx, x + 5, y, w - 10, h - 2, '#7de0ff');
      px(ctx, x + 6, y + 4, 2, h - 8, '#ffffff');
      break;
    case 'crystal_switch_off':
      px(ctx, x + 3, y + 4, w - 6, h - 6, '#334d75');
      px(ctx, x + 6, y + 2, w - 12, h - 8, '#5579ad');
      break;
    case 'crystal_switch_on': {
      const shimmer = Math.sin(time * 6) > 0;
      px(ctx, x + 3, y + 4, w - 6, h - 6, '#38b6ff');
      px(ctx, x + 6, y + 2, w - 12, h - 8, shimmer ? '#ffffff' : '#85f4ff');
      break;
    }
    case 'bridge_seed':
      px(ctx, x + 3, y + 3, 10, 10, '#1f6b56');
      px(ctx, x + 5, y + 5, 6, 6, '#7bf5cf');
      px(ctx, x + 7, y + 6, 2, 2, '#ffffff');
      break;
    case 'onion_npc': {
      const bob = Math.round(Math.sin(time * 2.4) * 1.5);
      ctx.save();
      ctx.fillStyle = 'rgba(42, 138, 186, 0.55)';
      fillEllipseSafe(ctx, x + w / 2, y + 15, Math.max(6, w / 2 - 1), 3);
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + w / 2, y + 8 + bob, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(x + w / 2, y + 8 + bob, 5.5, 0, Math.PI * 2); ctx.fill();
      // Onion sprout + cheerful eyes
      px(ctx, x + Math.floor(w / 2) - 1, y - 3 + bob, 2, 5, '#5cc94f');
      px(ctx, x + Math.floor(w / 2) + 1, y - 2 + bob, 2, 3, '#97f274');
      px(ctx, x + Math.floor(w / 2) - 3, y + 6 + bob, 2, 2, '#1e1915');
      px(ctx, x + Math.floor(w / 2) + 2, y + 6 + bob, 2, 2, '#1e1915');
      px(ctx, x + Math.floor(w / 2) - 2, y + 9 + bob, 4, 1, '#b89448');
      ctx.restore();
      break;
    }
    case 'temmie_npc': {
      const earBob = Math.sin(time * 5 + x) > 0.6 ? -1 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      fillEllipseSafe(ctx, x + 9, y + 18, 6, 2);
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 3, y + 10, 12, 8);
      ctx.beginPath(); ctx.arc(x + 9, y + 6, 6, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 1, y + 1 + earBob, 4, 5, '#0d0812');
      px(ctx, x + 13, y + 1 + earBob, 4, 5, '#0d0812');
      px(ctx, x + 2, y + 2 + earBob, 2, 3, '#d9d9e6');
      px(ctx, x + 14, y + 2 + earBob, 2, 3, '#d9d9e6');
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x + 9, y + 6, 5, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 4, y + 2, 10, 2, '#cfd3e0'); // bob hair bangs
      px(ctx, x + 6, y + 5, 2, 2, '#1b1a22');
      px(ctx, x + 10, y + 5, 2, 2, '#1b1a22');
      px(ctx, x + 8, y + 8, 2, 1, '#d97b8a');
      px(ctx, x + 4, y + 11, 10, 6, '#3d70d6');
      px(ctx, x + 4, y + 13, 10, 2, '#ffe44d');
      ctx.restore();
      break;
    }
    case 'mad_dummy_npc': {
      const twitch = Math.sin(time * 9) > 0.85 ? 1 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      fillEllipseSafe(ctx, x + 9, y + 20, 5, 2);
      px(ctx, x + 6, y + 15, 6, 6, '#0d0812');
      px(ctx, x + 7, y + 15, 4, 5, '#6b4e35');
      // Cotton-stuffed body with stitched seam
      px(ctx, x + 1 + twitch, y + 6, 16, 10, '#0d0812');
      px(ctx, x + 2 + twitch, y + 7, 14, 8, '#d9af75');
      px(ctx, x + 8 + twitch, y + 8, 1, 6, '#7a5733');
      // Angry head & furrowed brow
      px(ctx, x + 3 - twitch, y - 2, 12, 9, '#0d0812');
      px(ctx, x + 4 - twitch, y - 1, 10, 7, '#f0d29c');
      px(ctx, x + 5 - twitch, y + 2, 3, 2, '#d91a2a');
      px(ctx, x + 10 - twitch, y + 2, 3, 2, '#d91a2a');
      px(ctx, x + 6 - twitch, y + 5, 6, 1, '#5e241b');
      ctx.restore();
      break;
    }
    case 'couch_blue':
      px(ctx, x, y + 2, w, h - 2, '#2957a3');
      px(ctx, x + 3, y, w - 6, 6, '#396ec4');
      px(ctx, x + 4, y + 7, w - 8, 6, '#4d84db');
      break;
    case 'cooking_pot':
      px(ctx, x + 2, y + 5, w - 4, h - 6, '#7a8699');
      px(ctx, x + 4, y + 3, w - 8, 3, '#c4d0e3');
      if (Math.sin(time * 6) > 0) {
        px(ctx, x + 6, y, 2, 2, '#ffe89c');
        px(ctx, x + 10, y - 1, 2, 2, '#ffffff');
      }
      break;
    case 'chess_table':
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#5a5a66');
      for (let cy = 0; cy < 4; cy++) {
        for (let cx = 0; cx < 6; cx++) {
          px(ctx, x + 4 + cx * 4, y + 3 + cy * 3, 4, 3, (cx + cy) % 2 === 0 ? '#f0f0f5' : '#202026');
        }
      }
      px(ctx, x + 8, y + 5, 2, 3, '#111');
      px(ctx, x + 20, y + 8, 2, 3, '#fff');
      break;
    case 'waterfall_cascade': {
      // Craggy stone rim, deep multi-layer falling water, mist & splash basin
      px(ctx, x - 3, y - 2, 4, h + 2, '#0c1529');
      px(ctx, x + w - 1, y - 2, 4, h + 2, '#0c1529');
      px(ctx, x - 2, y - 2, w + 4, 5, '#132542');
      px(ctx, x, y + 2, w, h - 4, '#114478');
      px(ctx, x + 2, y + 2, w - 4, h - 4, '#1d6db5');
      // Glowing crest lip
      px(ctx, x, y + 1, w, 3, '#8beeff');
      px(ctx, x + 2, y + 1, w - 4, 1, '#e8fcff');
      const offset = Math.floor((time * 28) % 10);
      for (let rx = 2; rx < w - 2; rx += 4) {
        const len = Math.max(4, h - 8 - (offset % 6));
        px(ctx, x + rx, y + 3 + (offset % 6), 2, len, rx % 8 === 2 ? '#59ccfa' : '#3594db');
        px(ctx, x + rx + 1, y + 3 + ((offset + 5) % 8), 1, Math.max(4, h - 12), '#d9fcff');
      }
      // Swirling mist puffs & frothy pool basin
      const foam = Math.round(Math.sin(time * 7) * 1.5);
      px(ctx, x - 4, y + h - 5, w + 8, 5, '#2b86bd');
      px(ctx, x - 2 + foam, y + h - 6, w + 4, 3, '#8beeff');
      px(ctx, x + 1 - foam, y + h - 7, w - 2, 2, 'rgba(232,252,255,0.85)');
      break;
    }
    case 'alphys_npc': {
      // Outlined yellow lizard scientist with round glasses, snout & lab coat lapel
      const fidget = Math.sin(time * 3.8) > 0.85 ? 1 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      fillEllipseSafe(ctx, x + 9, y + 18, 6, 2);
      // Lab coat silhouette
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 2, y + 6, 14, 12);
      px(ctx, x + 3, y + 7, 12, 10, '#f4f4fa');
      px(ctx, x + 7, y + 8, 4, 8, '#d4d9e8'); // coat seam
      px(ctx, x + 4, y + 11, 2, 1, '#b8bfd1'); // pocket
      // Rounded yellow head & side spines
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + 9, y + 2, 6, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 2, y + 1, 2, 3, '#c4a82e');
      px(ctx, x + 14, y + 1, 2, 3, '#c4a82e');
      ctx.fillStyle = '#f2d94e';
      ctx.beginPath(); ctx.arc(x + 9, y + 2, 5, 0, Math.PI * 2); ctx.fill();
      // Round glasses + nervous pupils
      px(ctx, x + 4, y + 1, 4, 3, '#ffffff');
      px(ctx, x + 10, y + 1, 4, 3, '#ffffff');
      px(ctx, x + 8, y + 2, 2, 1, '#26211c');
      px(ctx, x + 5 + fidget, y + 2, 2, 1, '#1e1b18');
      px(ctx, x + 11 + fidget, y + 2, 2, 1, '#1e1b18');
      px(ctx, x + 7, y + 5, 4, 1, '#8c7220');
      ctx.restore();
      break;
    }
    case 'mettaton_npc': {
      const glow = Math.sin(time * 6) > 0 ? '#ff66b2' : '#ffe44d';
      px(ctx, x + 4, y + 18, 12, 3, 'rgba(0,0,0,0.45)');
      px(ctx, x + 2, y - 2, 16, 16, '#cfd4e0'); // classic rectangle chassis
      px(ctx, x + 4, y, 12, 10, '#1e1b29');
      px(ctx, x + 6, y + 2, 3, 3, glow);
      px(ctx, x + 11, y + 2, 3, 3, '#ff4d6d');
      px(ctx, x + 5, y + 7, 10, 2, glow);
      px(ctx, x + 9, y + 14, 2, 6, '#7a8096'); // single wheel leg
      px(ctx, x + 6, y + 19, 8, 3, '#2b2e3b');
      break;
    }
    case 'mettaton_ex_npc': {
      px(ctx, x + 3, y + 20, 14, 3, 'rgba(0,0,0,0.45)');
      px(ctx, x + 4, y - 4, 12, 9, '#191724'); // dramatic hair
      px(ctx, x + 5, y - 1, 9, 6, '#f4f4fa');
      px(ctx, x + 10, y + 1, 3, 2, '#ff66b2');
      px(ctx, x + 3, y + 5, 14, 10, '#ff66b2'); // pink armor chest
      px(ctx, x + 6, y + 7, 8, 4, '#242038');
      px(ctx, x + 5, y + 15, 4, 7, '#191724'); // tall boots
      px(ctx, x + 11, y + 15, 4, 7, '#191724');
      break;
    }
    case 'muffet_npc': {
      const sway = Math.sin(time * 3.2) > 0 ? 1 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      fillEllipseSafe(ctx, x + 9, y + 19, 6, 2);
      // Flared skirt + lace hem
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.moveTo(x + 4, y + 10); ctx.lineTo(x + 14, y + 10); ctx.lineTo(x + 16, y + 18); ctx.lineTo(x + 2, y + 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8b2957';
      ctx.beginPath(); ctx.moveTo(x + 5, y + 10); ctx.lineTo(x + 13, y + 10); ctx.lineTo(x + 15, y + 17); ctx.lineTo(x + 3, y + 17); ctx.closePath(); ctx.fill();
      px(ctx, x + 4, y + 16, 10, 1, '#f4d9ec');
      // Slender arms + tiny teacup
      px(ctx, x + 1, y + 8 + sway, 4, 2, '#d8b7ed');
      px(ctx, x + 13, y + 9 - sway, 4, 2, '#d8b7ed');
      px(ctx, x + 16, y + 8 - sway, 3, 2, '#fff5fa');
      // Sculpted hair buns + red ribbons
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + 3, y - 2, 3.2, 0, Math.PI * 2); ctx.arc(x + 15, y - 2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff4d7d';
      ctx.beginPath(); ctx.arc(x + 3, y - 2, 2.2, 0, Math.PI * 2); ctx.arc(x + 15, y - 2, 2.2, 0, Math.PI * 2); ctx.fill();
      // Rounded lilac head
      ctx.fillStyle = '#0d0812';
      ctx.beginPath(); ctx.arc(x + 9, y + 2.5, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5c9f7';
      ctx.beginPath(); ctx.arc(x + 9, y + 2.5, 5.2, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 6, y + 2, 2, 2, '#1f102e');
      px(ctx, x + 10, y + 2, 2, 2, '#1f102e');
      px(ctx, x + 8, y + 0, 2, 1, '#1f102e');
      px(ctx, x + 7, y + 5, 4, 1, '#4a183b');
      ctx.restore();
      break;
    }
    case 'rg_guard_npc': {
      px(ctx, x + 1, y + 18, 22, 3, 'rgba(0,0,0,0.4)');
      // RG 01 (tall armored dragon with red plume)
      px(ctx, x + 1, y, 10, 18, '#0d0812');
      px(ctx, x + 2, y + 1, 8, 16, '#aebcd4');
      px(ctx, x + 3, y + 3, 6, 3, '#1e2230'); // visor
      px(ctx, x + 4, y + 4, 1, 1, '#ff6666');
      px(ctx, x + 7, y + 4, 1, 1, '#ff6666');
      px(ctx, x + 3, y + 9, 6, 2, '#ffe44d'); // chest emblem
      px(ctx, x + 3, y - 3, 6, 4, '#e33b3b');
      // RG 02 (armored rabbit-eared guard with cyan plume)
      px(ctx, x + 13, y, 10, 18, '#0d0812');
      px(ctx, x + 14, y + 1, 8, 16, '#c7d3eb');
      px(ctx, x + 15, y + 3, 6, 3, '#1e2230');
      px(ctx, x + 16, y + 4, 1, 1, '#5cf2ff');
      px(ctx, x + 19, y + 4, 1, 1, '#5cf2ff');
      px(ctx, x + 15, y + 9, 6, 2, '#ffe44d');
      px(ctx, x + 15, y - 3, 6, 4, '#44b8ff');
      break;
    }
    case 'resort_npc': {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      fillEllipseSafe(ctx, x + 9, y + 18, 6, 2);
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 3, y + 7, 12, 11);
      ctx.beginPath(); ctx.arc(x + 9, y + 3, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2ab4b';
      ctx.beginPath(); ctx.arc(x + 9, y + 3, 4.5, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 6, y + 2, 2, 2, '#1f1712');
      px(ctx, x + 10, y + 2, 2, 2, '#1f1712');
      px(ctx, x + 7, y + 5, 4, 1, '#754116');
      px(ctx, x + 4, y + 8, 10, 9, '#573361'); // resort blazer
      px(ctx, x + 6, y + 8, 6, 3, '#ffe470'); // bow tie / collar
      ctx.restore();
      break;
    }
    case 'terminal': {
      px(ctx, x + 1, y + 2, w - 2, h - 2, '#2d374d');
      px(ctx, x + 3, y + 4, w - 6, 8, Math.sin(time * 4) > 0 ? '#5cf2ff' : '#38b6ff');
      px(ctx, x + 4, y + 14, w - 8, 3, '#8999b8');
      break;
    }
    case 'laser_emitter': {
      px(ctx, x + 2, y, w - 4, h, '#3d222b');
      px(ctx, x + 5, y + 4, w - 10, 6, Math.sin(time * 8) > 0 ? '#ff3344' : '#ff99aa');
      break;
    }
    case 'steam_vent': {
      px(ctx, x + 1, y + 2, w - 2, h - 3, '#3c688f');
      px(ctx, x + 3, y, w - 6, 5, '#8ee8ff');
      px(ctx, x + 5, y + 7, w - 10, 6, '#e8f7ff');
      break;
    }
    case 'elevator_door': {
      px(ctx, x, y, w, h, '#243554');
      px(ctx, x + 3, y + 3, w - 6, h - 3, '#4c6d9e');
      px(ctx, x + Math.floor(w / 2) - 1, y + 3, 2, h - 3, '#101c33');
      px(ctx, x + Math.floor(w / 2) - 2, y - 2, 4, 3, '#ffe44d');
      break;
    }
    case 'bomb_prop': {
      const blink = Math.sin(time * 10) > 0;
      px(ctx, x + 2, y + 3, 12, 11, '#262836');
      px(ctx, x + 6, y, 4, 3, '#9aa3b8');
      px(ctx, x + 6, y + 6, 4, 4, blink ? '#ff3344' : '#ffe44d');
      break;
    }
    case 'fanfic_note': {
      px(ctx, x + 2, y + 3, w - 4, h - 4, '#59335e');
      px(ctx, x + 4, y + 1, w - 8, 6, '#ff85c8');
      px(ctx, x + 6, y + 3, 4, 2, '#ffe44d');
      break;
    }
    case 'lab_monitor': {
      px(ctx, x, y, w, h, '#1b2033');
      px(ctx, x + 2, y + 2, w - 4, h - 6, '#143c5e');
      px(ctx, x + 5, y + 5, 12, 6, '#38b6ff');
      px(ctx, x + 22, y + 5, 14, 6, Math.sin(time * 4) > 0 ? '#ff66b2' : '#5cf2ff');
      break;
    }
    case 'date_table': {
      px(ctx, x, y + 4, w, h - 6, '#5c3144');
      px(ctx, x + 2, y + 2, w - 4, 7, '#f7e6f0');
      px(ctx, x + 8, y + 3, 5, 4, '#7bf5cf');
      px(ctx, x + 19, y + 3, 5, 4, '#ffe44d');
      break;
    }
    case 'fountain': {
      px(ctx, x, y + 8, w, h - 8, '#3b5375');
      px(ctx, x + 3, y + 10, w - 6, h - 14, '#5cf2ff');
      px(ctx, x + Math.floor(w / 2) - 4, y + 1, 8, 16, '#ffe44d');
      if (Math.sin(time * 8) > 0) {
        px(ctx, x + Math.floor(w / 2) - 6, y, 12, 3, '#d4fbff');
      }
      break;
    }
    case 'lab_vat': {
      px(ctx, x, y, w, h, '#222b38');
      px(ctx, x + 3, y + 4, w - 6, h - 8, '#2b615f');
      const bubble = Math.round(Math.sin(time * 4 + x) * 2);
      px(ctx, x + 6, y + 8 + bubble, 4, 4, '#7bf5cf');
      px(ctx, x, y + h - 4, w, 4, '#3d4c61');
      break;
    }
    case 'amalgamate_npc': {
      const wobble = Math.round(Math.sin(time * 7) * 1.5);
      px(ctx, x + 3 + wobble, y + 4, 18, 15, '#eef3ff');
      px(ctx, x + 7 - wobble, y + 1, 10, 6, '#eef3ff');
      px(ctx, x + 7 + wobble, y + 8, 2, 2, '#1a2030');
      px(ctx, x + 14 + wobble, y + 8, 2, 2, '#1a2030');
      px(ctx, x + 5, y + 17, 14, 4, '#b8c4e0');
      break;
    }
    case 'power_generator': {
      px(ctx, x, y + 2, w, h - 2, '#2d3748');
      px(ctx, x + 3, y + 5, w - 6, h - 10, '#4a5568');
      const glow = Math.sin(time * 6) > 0 ? '#ffe44d' : '#5cf2ff';
      px(ctx, x + 8, y + 9, 8, 6, glow);
      break;
    }
    case 'coffin': {
      px(ctx, x + 2, y, w - 4, h, '#3d424f');
      px(ctx, x + 4, y + 3, w - 8, h - 6, '#585f70');
      px(ctx, x + 9, y + 9, 4, 4, obj.id.includes('7') ? '#ff2a3c' : '#ffe44d');
      break;
    }
    case 'throne': {
      px(ctx, x, y, w, h, '#5c471b');
      px(ctx, x + 4, y + 2, w - 8, h - 8, '#c99e32');
      px(ctx, x + 6, y + 12, w - 12, h - 12, '#9e2636');
      break;
    }
    case 'asgore_npc': {
      const bob = Math.sin(time * 2) > 0 ? 0 : 1;
      px(ctx, x + 5, y + 1, 14, 4, '#ffe44d'); // Crown
      px(ctx, x + 4, y + 5, 16, 8, '#f5e8d3'); // Horns & mane
      px(ctx, x + 7, y + 5, 10, 6, '#fff8ed');
      px(ctx, x + 2, y + 13 + bob, 20, 14, '#592373'); // Royal cloak
      px(ctx, x + 6, y + 14 + bob, 12, 11, '#858fa6'); // Armor plate
      break;
    }
    case 'vine_barrier': {
      px(ctx, x + 2, y, w - 4, h, '#1f4d28');
      for (let vy = 4; vy < h - 4; vy += 9) {
        px(ctx, x, y + vy, w, 3, '#33753d');
        px(ctx, x + 5, y + vy - 1, 2, 2, '#85e07e');
      }
      break;
    }
    case 'barrier_portal': {
      const shimmer = Math.sin(time * 6) > 0;
      px(ctx, x, y, w, h, shimmer ? '#e8ecfa' : '#cfd6ed');
      px(ctx, x + 4, y + 4, w - 8, h - 8, '#ffffff');
      break;
    }
    case 'soul_capsule': {
      px(ctx, x + 2, y, w - 4, h, '#333b4d');
      px(ctx, x + 4, y + 4, w - 8, h - 10, '#121824');
      const idx = Number(obj.id.replace(/\D+/g, '')) || 1;
      const soulColors = ['#44e0ff', '#ff9632', '#385cff', '#b45cff', '#44e064', '#ffe44d'];
      const col = soulColors[(idx - 1) % soulColors.length];
      px(ctx, x + 6, y + 7, 6, 6, col);
      break;
    }
    case 'nicecream_npc': {
      const hop = Math.sin(time * 4) > 0.6 ? -1 : 0;
      px(ctx, x + 3, y + 15, 10, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 5, y - 4 + hop, 2, 6, '#38b6ff'); // blue bunny ear
      px(ctx, x + 9, y - 4 + hop, 2, 6, '#38b6ff');
      px(ctx, x + 4, y + 2 + hop, 8, 6, '#5cd1ff');
      px(ctx, x + 5, y + 4 + hop, 2, 2, '#14263d');
      px(ctx, x + 9, y + 4 + hop, 2, 2, '#14263d');
      px(ctx, x + 3, y + 8 + hop, 10, 7, '#f7f7fc'); // apron
      px(ctx, x + 5, y + 9 + hop, 6, 3, '#ff6699'); // bow tie
      break;
    }
    case 'bratty_npc': {
      const bob = Math.sin(time * 2.5) > 0 ? 0 : 1;
      px(ctx, x + 2, y + 17, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 4, y + 1 + bob, 10, 7, '#4fa357'); // green alligator head
      px(ctx, x + 6, y + 3 + bob, 2, 2, '#1a2e1c');
      px(ctx, x + 10, y + 3 + bob, 2, 2, '#1a2e1c');
      px(ctx, x + 3, y + 8 + bob, 12, 9, '#ff59a6'); // pink crop top
      px(ctx, x + 4, y + 13 + bob, 10, 4, '#242030');
      break;
    }
    case 'catty_npc': {
      const bob = Math.sin(time * 2.5 + 1.2) > 0 ? 0 : 1;
      px(ctx, x + 2, y + 17, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y - 1 + bob, 3, 4, '#a66bd6'); // cat ears
      px(ctx, x + 11, y - 1 + bob, 3, 4, '#a66bd6');
      px(ctx, x + 4, y + 2 + bob, 10, 7, '#c78ef5');
      px(ctx, x + 6, y + 4 + bob, 2, 2, '#1f1629');
      px(ctx, x + 10, y + 4 + bob, 2, 2, '#1f1629');
      px(ctx, x + 3, y + 9 + bob, 12, 8, '#38b6ff'); // teal hoodie
      break;
    }
    case 'heats_npc': {
      const flicker = Math.sin(time * 9) > 0 ? '#ffe44d' : '#ff7a2a';
      px(ctx, x + 3, y + 16, 10, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 5, y - 3, 6, 4, flicker); // flame hair!
      px(ctx, x + 4, y + 1, 8, 7, '#ff9632');
      px(ctx, x + 5, y + 3, 2, 2, '#24140a');
      px(ctx, x + 9, y + 3, 2, 2, '#24140a');
      px(ctx, x + 3, y + 8, 10, 8, '#4a6b48'); // green shirt
      break;
    }
    case 'burgerpants_npc': {
      px(ctx, x + 3, y + 16, 10, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y - 2, 10, 18, '#0d0812');
      px(ctx, x + 4, y - 1, 8, 4, '#e6b83c'); // MTT hat
      px(ctx, x + 4, y + 3, 8, 6, '#e6c29c');
      px(ctx, x + 5, y + 5, 2, 2, '#1f1812'); // tired eyes
      px(ctx, x + 9, y + 5, 2, 2, '#1f1812');
      px(ctx, x + 3, y + 9, 10, 7, '#d94545'); // red uniform
      px(ctx, x + 6, y + 10, 4, 2, '#ffe44d');
      break;
    }
    case 'gerson_npc': {
      // Classic elder turtle shopkeeper: green shell, round glasses, warm beard
      const blink = Math.sin(time * 1.8) > 0.92 ? 1 : 0;
      px(ctx, x + 1, y + 17, 16, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 1, y + 4, 16, 13, '#0d0812');
      px(ctx, x + 2, y + 5, 14, 11, '#5e442c'); // turtle shell
      px(ctx, x + 4, y + 6, 10, 8, '#7a593a');
      px(ctx, x + 3, y - 1, 12, 9, '#0d0812');
      px(ctx, x + 4, y, 10, 7, '#73a86b'); // green head
      px(ctx, x + 5, y + 2, 8, 3, '#dce4ed'); // glasses
      px(ctx, x + 6, y + 2 + blink, 2, 2 - blink, '#1a2419');
      px(ctx, x + 10, y + 2 + blink, 2, 2 - blink, '#1a2419');
      px(ctx, x + 5, y + 6, 8, 2, '#e3e8df'); // white stubble
      break;
    }
    case 'clam_girl_npc': {
      // Iconic mysterious Waterfall clam-headed NPC hinting at backup timeline
      const pulse = Math.sin(time * 2.4) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 18, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 2, y, 14, 18, '#0d0812');
      px(ctx, x + 3, y + 1, 12, 8, pulse ? '#c7d9e8' : '#b2c8db'); // clam head
      px(ctx, x + 4, y + 4, 10, 2, '#5c6e80'); // shell seam
      px(ctx, x + 6, y + 2, 2, 2, '#1f2630');
      px(ctx, x + 10, y + 2, 2, 2, '#1f2630');
      px(ctx, x + 3, y + 9, 12, 8, '#8fa3b8'); // pale dress
      break;
    }
    case 'river_person_npc': {
      // Cloaked mysterious ferryman drifting on a wooden boat
      const bob = Math.round(Math.sin(time * 2.6) * 1.5);
      px(ctx, x, y + 13 + bob, 24, 6, '#0d0812');
      px(ctx, x + 1, y + 14 + bob, 22, 4, '#6e452d'); // boat
      px(ctx, x + 4, y + 15 + bob, 16, 2, '#8f5d3e');
      px(ctx, x + 6, y - 3 + bob, 12, 18, '#0d0812');
      px(ctx, x + 7, y - 2 + bob, 10, 16, '#2f3547'); // hooded cloak
      px(ctx, x + 9, y + 2 + bob, 6, 4, '#08090f'); // shadowed hood interior
      px(ctx, x + 10, y + 4 + bob, 1, 1, '#5cf2ff'); // faint glint
      px(ctx, x + 13, y + 4 + bob, 1, 1, '#5cf2ff');
      break;
    }
    case 'fuku_fire_npc': {
      // Flame schoolgirl from Hotland!
      const flicker = Math.sin(time * 8) > 0 ? '#ffe44d' : '#ff9632';
      px(ctx, x + 2, y + 17, 12, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y - 3, 10, 20, '#0d0812');
      px(ctx, x + 5, y - 4, 6, 4, flicker);
      px(ctx, x + 4, y, 8, 8, '#44b855'); // green flame head
      px(ctx, x + 5, y + 3, 2, 2, '#142617');
      px(ctx, x + 9, y + 3, 2, 2, '#142617');
      px(ctx, x + 4, y + 8, 8, 8, '#385185'); // sailor uniform
      px(ctx, x + 5, y + 9, 6, 2, '#ff6699');
      break;
    }
    case 'menu_board': {
      // Framed Grillby's chalkboard menu mounted on the wall
      px(ctx, x, y, w, h, '#4f2f1e');
      px(ctx, x + 2, y + 2, w - 4, h - 4, '#1b2620');
      px(ctx, x + 4, y + 4, w - 8, 1, '#ffe48f');
      px(ctx, x + 4, y + 7, Math.max(4, w - 10), 1, '#e8efe9');
      px(ctx, x + 4, y + 10, Math.max(4, w - 12), 1, '#e8efe9');
      break;
    }
    case 'wall_photo': {
      // Warm brass-framed framed photograph on wall
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#c9a145');
      px(ctx, x + 3, y + 3, w - 6, h - 6, '#36506e');
      px(ctx, x + 5, y + 5, 3, 4, '#f2d94e'); // friend 1
      px(ctx, x + w - 8, y + 5, 3, 4, '#44b8ff'); // friend 2
      px(ctx, x + 3, y + h - 5, w - 6, 2, '#69402e');
      break;
    }
    case 'war_plaque': {
      // Carved stone/bronze historical plaque for Gerson's shop
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#3d3326');
      px(ctx, x + 2, y + 2, w - 4, h - 4, '#8f7245');
      px(ctx, x + 4, y + 4, w - 8, 1, '#f2d48f');
      px(ctx, x + 4, y + 7, w - 8, 1, '#3b2b18');
      px(ctx, x + 4, y + 9, Math.max(4, w - 10), 1, '#3b2b18');
      break;
    }
    case 'space_poster': {
      // Deep-space nebula poster for Napstablook's house
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#281e3b');
      px(ctx, x + 2, y + 2, w - 4, h - 4, '#100c24');
      px(ctx, x + 4, y + 5, 4, 4, '#7c52cc');
      px(ctx, x + 5, y + 6, 2, 2, '#ff85d0');
      px(ctx, x + w - 5, y + 4, 1, 1, '#ffffff');
      px(ctx, x + 6, y + h - 5, 1, 1, '#5cf2ff');
      px(ctx, x + w - 6, y + h - 6, 2, 1, '#ffe44d');
      break;
    }
    case 'tea_mug': {
      // Small steaming ceramic teacup on table/counter
      const steam = Math.round(Math.sin(time * 4) * 1);
      px(ctx, x + 3, y + 7, 8, 6, '#0d0812');
      px(ctx, x + 4, y + 8, 6, 4, '#f5efe6');
      px(ctx, x + 10, y + 9, 2, 2, '#f5efe6');
      px(ctx, x + 5, y + 8, 4, 1, '#c9823c');
      px(ctx, x + 6 + steam, y + 4, 1, 2, 'rgba(255,255,255,0.65)');
      px(ctx, x + 8 - steam, y + 3, 1, 2, 'rgba(255,255,255,0.45)');
      break;
    }
    case 'stone_plaque': {
      // Weathered engraved stone monument plaque (Ruins garden / New Home)
      px(ctx, x + 1, y + h - 2, w - 2, 3, 'rgba(0,0,0,0.32)');
      px(ctx, x + 2, y + 1, w - 4, h - 2, '#2d2836');
      px(ctx, x + 3, y + 2, w - 6, h - 4, '#6d697a');
      px(ctx, x + 3, y + 2, w - 6, 1, '#a09cad');
      px(ctx, x + 5, y + 5, Math.max(4, w - 10), 1, '#2f2b38');
      px(ctx, x + 5, y + 8, Math.max(4, w - 12), 1, '#2f2b38');
      break;
    }
    case 'temmie_shop':
    case 'temmie_artist':
    case 'temmie_chef':
    case 'temmie_sleepy':
    case 'temmie_rival': {
      // Five distinct Temmie Village residents with unique silhouettes, colors & accessories
      const bobT = sprite === 'temmie_sleepy' ? 1 : Math.sin(time * 4.5 + x) > 0.65 ? -1 : 0;
      const shirt =
        sprite === 'temmie_shop'
          ? '#d63e6c'
          : sprite === 'temmie_artist'
          ? '#9e4cd6'
          : sprite === 'temmie_chef'
          ? '#e8edf2'
          : sprite === 'temmie_sleepy'
          ? '#465e8c'
          : '#38a87a';
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      fillEllipseSafe(ctx, x + 9, y + 18, 6, 2);
      ctx.fillStyle = '#0d0812';
      ctx.fillRect(x + 3, y + 10, 12, 8);
      ctx.beginPath(); ctx.arc(x + 9, y + 6 + bobT, 5.8, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + 1, y + 1 + bobT, 4, 5, '#0d0812');
      px(ctx, x + 13, y + 1 + bobT, 4, 5, '#0d0812');
      px(ctx, x + 2, y + 2 + bobT, 2, 3, '#dedee8');
      px(ctx, x + 14, y + 2 + bobT, 2, 3, '#dedee8');
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x + 9, y + 6 + bobT, 4.8, 0, Math.PI * 2); ctx.fill();
      if (sprite === 'temmie_artist') {
        px(ctx, x + 4, y - 1 + bobT, 10, 3, '#b8325c'); // beret
      } else if (sprite === 'temmie_chef') {
        px(ctx, x + 5, y - 4 + bobT, 8, 5, '#ffffff'); // chef toque
        px(ctx, x + 4, y + 0 + bobT, 10, 1, '#c8d0db');
      } else if (sprite === 'temmie_rival') {
        px(ctx, x + 3, y + 2 + bobT, 12, 2, '#222638'); // headband
        px(ctx, x + 1, y + 4 + bobT, 3, 1, '#ff4d6d');
      }
      if (sprite === 'temmie_sleepy') {
        px(ctx, x + 5, y + 6 + bobT, 3, 1, '#1b1a22');
        px(ctx, x + 10, y + 6 + bobT, 3, 1, '#1b1a22');
      } else {
        px(ctx, x + 6, y + 5 + bobT, 2, 2, '#1b1a22');
        px(ctx, x + 10, y + 5 + bobT, 2, 2, '#1b1a22');
      }
      px(ctx, x + 4, y + 11, 10, 6, shirt);
      px(ctx, x + 4, y + 13, 10, 2, sprite === 'temmie_shop' ? '#ffe44d' : sprite === 'temmie_chef' ? '#d94545' : '#9eeeff');
      ctx.restore();
      break;
    }
    case 'telescope': {
      px(ctx, x + 6, y + 10, 4, 6, '#594238');
      px(ctx, x + 3, y + 14, 3, 2, '#3d2c25');
      px(ctx, x + 10, y + 14, 3, 2, '#3d2c25');
      px(ctx, x + 3, y + 5, 10, 4, '#c99b44');
      px(ctx, x + 11, y + 3, 4, 5, '#e8c36d');
      px(ctx, x + 14, y + 4, 1, 3, '#a4e8ff');
      px(ctx, x + 2, y + 7, 3, 2, '#7d5b24');
      break;
    }
    case 'crack_portal': {
      const pulse = 0.6 + 0.4 * Math.sin(time * 4.2);
      ctx.save();
      ctx.globalAlpha = pulse;
      px(ctx, x + 6, y + 2, 12, 20, '#3e1a66');
      px(ctx, x + 8, y + 4, 8, 16, '#8f47e6');
      px(ctx, x + 10, y + 6, 4, 12, '#e8c7ff');
      ctx.restore();
      px(ctx, x + 4, y + 18, 4, 2, '#6934a8');
      px(ctx, x + 16, y + 8, 3, 2, '#a366ff');
      break;
    }
    case 'spider_jar': {
      px(ctx, x + 3, y + 3, 8, 10, '#a3d1e6');
      px(ctx, x + 4, y + 6, 6, 6, '#803d6c');
      px(ctx, x + 2, y + 1, 10, 3, '#945238');
      px(ctx, x + 4, y + 4, 2, 4, '#e6f7ff');
      break;
    }
    case 'spider_notice': {
      px(ctx, x + 2, y + 1, 12, 14, '#593c2a');
      px(ctx, x + 3, y + 2, 10, 11, '#f2e0c2');
      px(ctx, x + 5, y + 4, 6, 1, '#5e2c4c');
      px(ctx, x + 5, y + 7, 6, 1, '#5e2c4c');
      px(ctx, x + 5, y + 10, 4, 1, '#5e2c4c');
      px(ctx, x + 7, y + 1, 2, 2, '#c94c6b');
      break;
    }
    case 'loose_brick': {
      px(ctx, x + 1, y + 2, 16, 12, '#4a3554');
      px(ctx, x + 2, y + 4, 14, 9, '#694d78');
      px(ctx, x + 4, y + 3, 10, 9, '#312138');
      px(ctx, x + 5, y + 5, 10, 8, '#785a87');
      px(ctx, x + 12, y + 6, 2, 2, '#ffd86b');
      break;
    }
    case 'chain_lock': {
      for (let cx = 0; cx < obj.w; cx += 6) {
        px(ctx, x + cx, y + 5, 5, 4, '#2f2938');
        px(ctx, x + cx + 1, y + 6, 3, 2, '#9e95b0');
      }
      px(ctx, x + Math.floor(obj.w / 2) - 5, y + 2, 10, 10, '#c7a44a');
      px(ctx, x + Math.floor(obj.w / 2) - 3, y + 4, 6, 6, '#e8cb72');
      px(ctx, x + Math.floor(obj.w / 2) - 1, y + 6, 2, 3, '#4f3a11');
      break;
    }
    case 'chain_broken': {
      px(ctx, x + 2, y + 6, 6, 3, '#575061');
      px(ctx, x + 7, y + 9, 5, 3, '#7b7287');
      px(ctx, x + obj.w - 10, y + 6, 6, 3, '#575061');
      px(ctx, x + obj.w - 14, y + 9, 5, 3, '#7b7287');
      break;
    }
    case 'mylady_npc': {
      const bob = Math.sin(time * 3.1) > 0.35 ? -1 : 0;
      const haloBob = Math.round(Math.sin(time * 4.2) * 1.4);
      // Floating golden angel halo (signature silhouette!)
      px(ctx, x + 4, y - 5 + haloBob, 10, 3, '#c99324');
      px(ctx, x + 5, y - 4 + haloBob, 8, 2, '#ffe97a');
      px(ctx, x + 7, y - 4 + haloBob, 4, 1, '#fffbe0');
      // Soft floor shadow
      px(ctx, x + 4, y + 18, 10, 2, 'rgba(0,0,0,0.28)');
      // Short honey-blonde hair (framing face)
      px(ctx, x + 3, y + 1 + bob, 12, 9, '#d69e42');
      px(ctx, x + 4, y + bob, 10, 3, '#f2cc6f');
      // Warm peach face
      px(ctx, x + 5, y + 4 + bob, 8, 6, '#f5c7a9');
      // Honey-blonde side bangs
      px(ctx, x + 4, y + 4 + bob, 2, 5, '#e8b654');
      px(ctx, x + 12, y + 4 + bob, 2, 5, '#e8b654');
      // Eyes & cozy smile
      px(ctx, x + 6, y + 6 + bob, 2, 2, '#2d2324');
      px(ctx, x + 10, y + 6 + bob, 2, 2, '#2d2324');
      px(ctx, x + 8, y + 8 + bob, 2, 1, '#c46f6a');
      // Cozy cream/burgundy sweater & dark trousers
      px(ctx, x + 4, y + 10 + bob, 10, 6, '#8c374c');
      px(ctx, x + 6, y + 10 + bob, 6, 2, '#f5e6d3');
      px(ctx, x + 5, y + 16, 3, 3, '#2d3247');
      px(ctx, x + 10, y + 16, 3, 3, '#2d3247');
      break;
    }
    case 'whimsun_npc': {
      const hover = Math.round(Math.sin(time * 3.8) * 1.5);
      px(ctx, x + 1, y + 4 + hover, 5, 7, '#e8c4eb');
      px(ctx, x + 10, y + 4 + hover, 5, 7, '#e8c4eb');
      px(ctx, x + 5, y + 3 + hover, 6, 10, '#fff2fa');
      px(ctx, x + 6, y + 6 + hover, 1, 2, '#403147');
      px(ctx, x + 9, y + 6 + hover, 1, 2, '#403147');
      px(ctx, x + 6, y + 1, 1, 3, '#c78ec9');
      px(ctx, x + 9, y + 1, 1, 3, '#c78ec9');
      break;
    }
    case 'moldsmal_npc': {
      const squish = Math.sin(time * 3) > 0.35 ? 1 : 0;
      px(ctx, x + 2 - squish, y + 6 + squish, 12 + squish * 2, 9 - squish, '#4fa694');
      px(ctx, x + 4, y + 4 + squish, 8, 4, '#79cfb9');
      px(ctx, x + 5, y + 9 + squish, 2, 2, '#1f423c');
      px(ctx, x + 9, y + 9 + squish, 2, 2, '#1f423c');
      px(ctx, x + 4, y + 6 + squish, 2, 2, '#b8f7e4');
      break;
    }
    case 'vegetoid_npc': {
      px(ctx, x + 5, y + 1, 6, 4, '#3d9946');
      px(ctx, x + 4, y + 5, 8, 10, '#62ba5b');
      px(ctx, x + 6, y + 7, 2, 2, '#22381f');
      px(ctx, x + 10, y + 7, 2, 2, '#22381f');
      px(ctx, x + 6, y + 11, 5, 2, '#1e4220');
      px(ctx, x + 5, y + 14, 6, 2, '#4a3525');
      break;
    }
    case 'loox_npc': {
      px(ctx, x + 3, y + 2, 10, 12, '#695380');
      px(ctx, x + 4, y + 1, 2, 3, '#4c3a5e');
      px(ctx, x + 10, y + 1, 2, 3, '#4c3a5e');
      px(ctx, x + 5, y + 5, 6, 5, '#fff6eb');
      px(ctx, x + 7, y + 6, 2, 3, '#2d1c3d');
      px(ctx, x + 5, y + 12, 6, 2, '#3d284d');
      px(ctx, x + 4, y + 14, 2, 2, '#4c3a5e');
      px(ctx, x + 10, y + 14, 2, 2, '#4c3a5e');
      break;
    }
    case 'lantern_post': {
      px(ctx, x + 6, y + 6, 3, 18, '#3d3345');
      px(ctx, x + 4, y + 22, 7, 2, '#292230');
      px(ctx, x + 3, y + 2, 9, 6, '#2f2738');
      px(ctx, x + 4, y + 3, 7, 4, '#ffd773');
      ctx.save();
      ctx.fillStyle = `rgba(255, 212, 105, ${(0.14 + 0.06 * Math.sin(time * 3 + x)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x + 7, y + 6, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'village_bench': {
      px(ctx, x + 1, y + 2, obj.w - 2, 5, '#7a5233');
      px(ctx, x + 1, y + 8, obj.w - 2, 4, '#946541');
      px(ctx, x + 3, y + 11, 3, 5, '#3b281c');
      px(ctx, x + obj.w - 6, y + 11, 3, 5, '#3b281c');
      break;
    }
    case 'mailbox_ghost': {
      px(ctx, x + 6, y + 9, 3, 11, '#5e4c44');
      px(ctx, x + 2, y + 3, 12, 8, '#a6bcd1');
      px(ctx, x + 3, y + 2, 10, 3, '#cde0f0');
      px(ctx, x + 4, y + 6, 8, 2, '#415569');
      px(ctx, x + 13, y + 4, 2, 5, '#d94854');
      break;
    }
    case 'street_fountain': {
      px(ctx, x + 2, y + 8, obj.w - 4, obj.h - 10, '#695b78');
      px(ctx, x + 5, y + 10, obj.w - 10, obj.h - 15, '#2b7a9e');
      const sp = Math.sin(time * 5) > 0 ? 1 : 0;
      px(ctx, x + Math.floor(obj.w / 2) - 4, y + 4, 8, 10, '#857794');
      px(ctx, x + Math.floor(obj.w / 2) - 2, y + 1 - sp, 4, 5, '#a6ecff');
      px(ctx, x + Math.floor(obj.w / 2) - 6, y + 11 + sp, 3, 2, '#b8f2ff');
      px(ctx, x + Math.floor(obj.w / 2) + 4, y + 11 + (1 - sp), 3, 2, '#b8f2ff');
      break;
    }
    case 'hammock_bed': {
      px(ctx, x + 1, y + 4, 3, 10, '#614128');
      px(ctx, x + obj.w - 4, y + 4, 3, 10, '#614128');
      px(ctx, x + 4, y + 6, obj.w - 8, 8, '#6fa36d');
      px(ctx, x + 6, y + 8, obj.w - 12, 4, '#a6d69a');
      break;
    }
    case 'tea_table': {
      px(ctx, x + 2, y + 4, obj.w - 4, obj.h - 6, '#754e32');
      px(ctx, x + 3, y + 5, obj.w - 6, obj.h - 10, '#9e6f4c');
      px(ctx, x + 6, y + 6, 4, 4, '#f2e8d8');
      px(ctx, x + obj.w - 10, y + 6, 4, 4, '#f2e8d8');
      break;
    }
    case 'vinyl_player': {
      px(ctx, x + 1, y + 3, obj.w - 2, obj.h - 4, '#4d3a33');
      px(ctx, x + 3, y + 5, 10, 8, '#1e1b24');
      px(ctx, x + 6, y + 7, 4, 4, '#4f96a6');
      px(ctx, x + 14, y + 6, 2, 5, '#c9b79c');
      break;
    }
    case 'planter_box': {
      px(ctx, x + 1, y + 4, obj.w - 2, obj.h - 5, '#6b472c');
      px(ctx, x + 2, y + 5, obj.w - 4, obj.h - 8, '#3d281c');
      for (let gx = 4; gx < obj.w - 4; gx += 6) {
        px(ctx, x + gx, y + 2, 4, 5, '#4c9e47');
        px(ctx, x + gx + 1, y + 1, 2, 2, '#f0d55e');
      }
      break;
    }
    case 'soup_pot': {
      px(ctx, x + 2, y + 5, obj.w - 4, obj.h - 6, '#4f5561');
      px(ctx, x + 4, y + 6, obj.w - 8, 5, '#59b05d');
      px(ctx, x + 5, y + 2 - (Math.sin(time * 4) > 0 ? 1 : 0), 2, 3, 'rgba(230,255,235,0.6)');
      px(ctx, x + 10, y + 1 - (Math.sin(time * 4 + 1) > 0 ? 1 : 0), 2, 3, 'rgba(230,255,235,0.5)');
      break;
    }
    case 'eye_window': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#2e2942');
      px(ctx, x + 3, y + 3, obj.w - 6, obj.h - 6, '#ffe794');
      px(ctx, x + Math.floor(obj.w / 2) - 3, y + 4, 6, 6, '#3c2e54');
      px(ctx, x + Math.floor(obj.w / 2) - 1, y + 5, 2, 2, '#fff5cc');
      break;
    }
    case 'lens_shelf': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#4a3c59');
      px(ctx, x + 3, y + 4, obj.w - 6, 2, '#2e2438');
      px(ctx, x + 4, y + 6, 4, 4, '#9ee8ff');
      px(ctx, x + 10, y + 6, 5, 4, '#d9f2ff');
      px(ctx, x + 17, y + 6, 4, 4, '#ffd985');
      break;
    }
    case 'sofa_cozy': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 4, '#7d3345');
      px(ctx, x + 3, y + 6, obj.w - 6, obj.h - 9, '#b55568');
      px(ctx, x + 2, y + 6, 4, obj.h - 7, '#632534');
      px(ctx, x + obj.w - 6, y + 6, 4, obj.h - 7, '#632534');
      px(ctx, x + 6, y + 4, 8, 5, '#f2d9b6');
      break;
    }
    case 'tv_stand': {
      px(ctx, x + 1, y + obj.h - 8, obj.w - 2, 7, '#5c3c28');
      px(ctx, x + 3, y + 1, obj.w - 6, obj.h - 9, '#24232e');
      px(ctx, x + 5, y + 3, obj.w - 10, obj.h - 13, '#4c7899');
      break;
    }
    case 'dining_table': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 6, '#7a4f30');
      px(ctx, x + 3, y + 3, obj.w - 6, obj.h - 9, '#9e6b43');
      px(ctx, x + 5, y + 5, obj.w - 10, 4, '#f5e8d5');
      px(ctx, x + 3, y + obj.h - 4, 3, 4, '#472c1a');
      px(ctx, x + obj.w - 6, y + obj.h - 4, 3, 4, '#472c1a');
      break;
    }
    case 'couple_frame': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#996d30');
      px(ctx, x + 3, y + 3, obj.w - 6, obj.h - 6, '#2b2038');
      px(ctx, x + 5, y + 5, 4, 5, '#f0be5b');
      px(ctx, x + 11, y + 5, 4, 5, '#8c4c5c');
      px(ctx, x + 8, y + 4, 3, 2, '#ff6e89');
      break;
    }
    case 'key_dish': {
      px(ctx, x + 2, y + 4, 12, 8, '#755033');
      px(ctx, x + 4, y + 5, 8, 5, '#f2e8dc');
      px(ctx, x + 6, y + 6, 4, 2, '#e3be54');
      break;
    }
    case 'double_bed': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#69402e');
      px(ctx, x + 3, y + 4, obj.w - 6, 8, '#f7ece0');
      px(ctx, x + 4, y + 5, 11, 6, '#fffaf2');
      px(ctx, x + obj.w - 15, y + 5, 11, 6, '#fffaf2');
      px(ctx, x + 3, y + 12, obj.w - 6, obj.h - 15, '#96465c');
      px(ctx, x + 3, y + 12, obj.w - 6, 3, '#c77586');
      break;
    }
    case 'bathtub': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 4, '#cfd8e0');
      px(ctx, x + 3, y + 4, obj.w - 6, obj.h - 8, '#9cd9eb');
      px(ctx, x + 5, y + 6, 8, 2, '#e6f9ff');
      px(ctx, x + obj.w - 7, y + 4, 3, 3, '#b8b0a0');
      break;
    }
    case 'vanity_sink': {
      px(ctx, x + 1, y + 1, obj.w - 2, 7, '#a8c8d9');
      px(ctx, x + 2, y + 2, obj.w - 4, 5, '#dff2fa');
      px(ctx, x + 1, y + 8, obj.w - 2, obj.h - 9, '#ebe5dc');
      px(ctx, x + 5, y + 10, obj.w - 10, 5, '#9fd0e3');
      break;
    }
    case 'laundry_basket': {
      px(ctx, x + 2, y + 4, obj.w - 4, obj.h - 5, '#9c784e');
      px(ctx, x + 3, y + 6, obj.w - 6, 2, '#7d5c38');
      px(ctx, x + 4, y + 2, 6, 4, '#f2d9dc');
      px(ctx, x + 8, y + 3, 4, 3, '#cfdced');
      break;
    }
    case 'creator_desk': {
      px(ctx, x + 1, y + 5, obj.w - 2, obj.h - 6, '#6e472d');
      px(ctx, x + 2, y + 6, obj.w - 4, 5, '#946342');
      // Small monitor & notebook
      px(ctx, x + 5, y + 1, 10, 7, '#292938');
      px(ctx, x + 6, y + 2, 8, 5, '#68b2e3');
      px(ctx, x + obj.w - 11, y + 6, 7, 5, '#f2e8d0');
      break;
    }
    case 'whiteboard': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#69707d');
      px(ctx, x + 2, y + 2, obj.w - 4, obj.h - 4, '#f2f5f7');
      px(ctx, x + 4, y + 4, 8, 1, '#c94c5c');
      px(ctx, x + 4, y + 7, 12, 1, '#4c7dc9');
      px(ctx, x + 4, y + 10, 9, 1, '#4c9e64');
      break;
    }
    case 'velvet_box': {
      px(ctx, x + 2, y + 4, 12, 9, '#6e1d36');
      px(ctx, x + 3, y + 3, 10, 4, '#9c2d50');
      px(ctx, x + 6, y + 7, 4, 3, '#f5d25d');
      px(ctx, x + 7, y + 8, 2, 1, '#fff8c2');
      break;
    }
    // --- V3.2 Snowdin Expansion & 5 New Zack Puzzles ---
    case 'librarian_npc': {
      const bob = Math.round(Math.sin(time * 2.2) * 0.6);
      px(ctx, x + 3, y + obj.h - 2, 12, 2, 'rgba(0,0,0,0.4)');
      // Shawl & cozy robe
      px(ctx, x + 3, y + 10 + bob, 12, 8, '#6e3547');
      px(ctx, x + 5, y + 10 + bob, 8, 3, '#e8c994');
      // Head & tiny antlers/tufts
      px(ctx, x + 4, y + 2 + bob, 10, 8, '#c99c77');
      px(ctx, x + 3, y + 0 + bob, 2, 3, '#6e4931');
      px(ctx, x + 13, y + 0 + bob, 2, 3, '#6e4931');
      // Round spectacles
      px(ctx, x + 5, y + 5 + bob, 3, 2, '#d6f0ff');
      px(ctx, x + 10, y + 5 + bob, 3, 2, '#d6f0ff');
      px(ctx, x + 8, y + 5 + bob, 2, 1, '#33221a');
      break;
    }
    case 'angler_npc': {
      const bob = Math.round(Math.sin(time * 2.0) * 0.6);
      px(ctx, x + 2, y + obj.h - 2, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y + 9 + bob, 12, 9, '#395a73');
      px(ctx, x + 4, y + 3 + bob, 10, 6, '#b88c70');
      // Knit beanie & red scarf
      px(ctx, x + 3, y + 0 + bob, 12, 4, '#2f6e5c');
      px(ctx, x + 8, y - 1 + bob, 2, 2, '#f0e2c6');
      px(ctx, x + 4, y + 8 + bob, 10, 2, '#c94949');
      // Tiny fishing rod tip
      px(ctx, x + 14, y + 2 + bob, 1, 10, '#6b472d');
      px(ctx, x + 15, y + 0 + bob, 2, 1, '#6b472d');
      break;
    }
    case 'bookshelf_tall': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#4a2b1c');
      px(ctx, x + 2, y + 2, obj.w - 4, obj.h - 4, '#6e422b');
      const cols = ['#c94c5c', '#4c7dc9', '#52a367', '#e0b34f', '#8d5bc7'];
      for (let row = 0; row < 3; row++) {
        const sy = y + 3 + row * 6;
        px(ctx, x + 3, sy + 4, obj.w - 6, 1, '#3b2115');
        for (let bx = 3; bx < obj.w - 6; bx += 4) {
          px(ctx, x + bx, sy, 3, 4, cols[(bx + row * 2) % cols.length]);
        }
      }
      break;
    }
    case 'bookshelf_small': {
      px(ctx, x + 1, y + 4, obj.w - 2, obj.h - 5, '#4a2b1c');
      px(ctx, x + 2, y + 5, obj.w - 4, obj.h - 7, '#754830');
      const cols = ['#52a367', '#e0b34f', '#c94c5c', '#4c99c9'];
      for (let row = 0; row < 2; row++) {
        const sy = y + 6 + row * 6;
        px(ctx, x + 3, sy + 4, obj.w - 6, 1, '#3b2115');
        for (let bx = 3; bx < obj.w - 6; bx += 4) {
          px(ctx, x + bx, sy, 3, 4, cols[(bx + row) % cols.length]);
        }
      }
      break;
    }
    case 'reading_table': {
      px(ctx, x + 2, y + 10, 4, 10, '#472b1b');
      px(ctx, x + obj.w - 6, y + 10, 4, 10, '#472b1b');
      px(ctx, x + 1, y + 3, obj.w - 2, 10, '#784c31');
      px(ctx, x + 2, y + 4, obj.w - 4, 7, '#996443');
      // Open book & warm mug
      px(ctx, x + 7, y + 5, 11, 5, '#f2eadc');
      px(ctx, x + 12, y + 5, 1, 5, '#a8967c');
      px(ctx, x + obj.w - 11, y + 5, 5, 4, '#5ba6cf');
      break;
    }
    case 'kids_rug_corner': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#3a6e82');
      px(ctx, x + 4, y + 4, obj.w - 8, obj.h - 8, '#5aa1b5');
      // Colorful pillows & picture book
      px(ctx, x + 6, y + 6, 9, 8, '#e8788a');
      px(ctx, x + obj.w - 16, y + 8, 9, 8, '#f0c456');
      px(ctx, x + 18, y + 14, 10, 7, '#f7f2e6');
      px(ctx, x + 20, y + 16, 6, 3, '#52a367');
      break;
    }
    case 'book_stack': {
      px(ctx, x + 2, y + 10, 14, 5, '#3f6fa3');
      px(ctx, x + 4, y + 6, 12, 5, '#bd4859');
      px(ctx, x + 3, y + 2, 11, 5, '#599e63');
      px(ctx, x + 5, y + 3, 7, 1, '#f0eadc');
      break;
    }
    case 'culture_display': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 3, '#4f301e');
      px(ctx, x + 3, y + 4, obj.w - 6, 10, '#8cc8e0');
      px(ctx, x + 6, y + 6, 5, 6, '#e8c44d');
      px(ctx, x + 14, y + 7, 6, 5, '#f0f7ff');
      px(ctx, x + 22, y + 6, 4, 6, '#c94949');
      break;
    }
    case 'fishing_spot': {
      const ripple = Math.sin(time * 3.0) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 4, 16, 10, '#0f2847');
      px(ctx, x + 4, y + 5, 12, 8, '#1b4e7d');
      px(ctx, x + 6 - ripple, y + 8, 8 + ripple * 2, 2, '#9ce8ff');
      // Bobber floating
      px(ctx, x + 9, y + 6 + ripple, 3, 2, '#ff4d4d');
      px(ctx, x + 9, y + 8 + ripple, 3, 1, '#ffffff');
      break;
    }
    case 'tackle_bucket': {
      px(ctx, x + 3, y + 5, 10, 9, '#5e6b78');
      px(ctx, x + 2, y + 4, 12, 3, '#8899ab');
      px(ctx, x + 5, y + 2, 3, 3, '#d9b54e');
      px(ctx, x + 9, y + 3, 2, 2, '#e85d5d');
      break;
    }
    case 'frozen_relic': {
      px(ctx, x + 2, y + 2, 14, 14, '#7fd6ff');
      px(ctx, x + 4, y + 4, 10, 10, '#c4efff');
      px(ctx, x + 7, y + 7, 4, 4, '#f0c44d');
      px(ctx, x + 5, y + 4, 2, 2, '#ffffff');
      break;
    }
    case 'frost_monolith': {
      px(ctx, x + 3, y + 2, 18, 24, '#2a3c59');
      px(ctx, x + 5, y + 4, 14, 20, '#445e85');
      const glow = 0.65 + 0.35 * Math.sin(time * 2.1);
      ctx.fillStyle = `rgba(148, 226, 255, ${glow.toFixed(2)})`;
      ctx.fillRect(x + 10, y + 7, 4, 12);
      ctx.fillRect(x + 8, y + 10, 8, 2);
      break;
    }
    case 'snow_lantern': {
      px(ctx, x + 5, y + 14, 6, 4, '#47362b');
      px(ctx, x + 4, y + 6, 8, 9, '#332822');
      px(ctx, x + 5, y + 7, 6, 6, Math.sin(time * 4) > -0.4 ? '#ffe89c' : '#ffd26b');
      px(ctx, x + 3, y + 4, 10, 2, '#eaf2ff');
      break;
    }
    case 'bulletin_board': {
      px(ctx, x + 2, y + 12, 3, 6, '#593622');
      px(ctx, x + obj.w - 5, y + 12, 3, 6, '#593622');
      px(ctx, x + 1, y + 2, obj.w - 2, 11, '#5e3923');
      px(ctx, x + 2, y + 3, obj.w - 4, 9, '#b58859');
      px(ctx, x + 4, y + 4, 5, 6, '#f5eedc');
      px(ctx, x + 11, y + 5, 5, 5, '#cfe7ff');
      break;
    }
    case 'weathervane_n':
    case 'weathervane_e':
    case 'weathervane_s':
    case 'weathervane_w': {
      px(ctx, x + 3, y + 12, 12, 7, '#6b85a3');
      px(ctx, x + 8, y + 4, 2, 10, '#2c3d54');
      px(ctx, x + 4, y + 3, 10, 9, '#dcebf7');
      if (obj.sprite === 'weathervane_n') {
        px(ctx, x + 8, y + 3, 2, 7, '#e84338');
        px(ctx, x + 6, y + 5, 6, 2, '#e84338');
      } else if (obj.sprite === 'weathervane_s') {
        px(ctx, x + 8, y + 5, 2, 7, '#3885e8');
        px(ctx, x + 6, y + 8, 6, 2, '#3885e8');
      } else if (obj.sprite === 'weathervane_e') {
        px(ctx, x + 6, y + 7, 8, 2, '#e89b38');
        px(ctx, x + 10, y + 5, 2, 6, '#e89b38');
      } else {
        px(ctx, x + 4, y + 7, 8, 2, '#44b868');
        px(ctx, x + 6, y + 5, 2, 6, '#44b868');
      }
      break;
    }
    case 'patrol_dial_0':
    case 'patrol_dial_1':
    case 'patrol_dial_2': {
      px(ctx, x + 1, y + 1, 18, 18, '#3b4a61');
      px(ctx, x + 3, y + 3, 14, 14, '#e6eef7');
      if (obj.sprite === 'patrol_dial_0') {
        // Star emblem
        px(ctx, x + 9, y + 5, 2, 10, '#f2c438');
        px(ctx, x + 5, y + 9, 10, 2, '#f2c438');
      } else if (obj.sprite === 'patrol_dial_1') {
        // Scarf emblem
        px(ctx, x + 5, y + 7, 10, 4, '#e84338');
        px(ctx, x + 11, y + 11, 3, 5, '#e84338');
      } else {
        // Boot emblem
        px(ctx, x + 7, y + 5, 4, 9, '#4a3525');
        px(ctx, x + 7, y + 12, 8, 4, '#4a3525');
      }
      break;
    }
    case 'ice_pad_idle':
    case 'ice_pad_lit':
    case 'ice_pad_crack': {
      const lit = obj.sprite === 'ice_pad_lit';
      px(ctx, x + 1, y + 1, 18, 18, lit ? '#2d93e6' : '#5882a6');
      px(ctx, x + 3, y + 3, 14, 14, lit ? '#7fe8ff' : '#b8def5');
      px(ctx, x + 5, y + 5, 4, 2, '#ffffff');
      if (obj.sprite === 'ice_pad_crack') {
        px(ctx, x + 5, y + 6, 10, 1, '#243a54');
        px(ctx, x + 9, y + 7, 1, 6, '#243a54');
      }
      break;
    }
    case 'bell_cyan':
    case 'bell_gold':
    case 'bell_red':
    case 'bell_green': {
      const col =
        obj.sprite === 'bell_cyan'
          ? '#4cd4ff'
          : obj.sprite === 'bell_gold'
            ? '#ffd44d'
            : obj.sprite === 'bell_red'
              ? '#ff5263'
              : '#52e07d';
      px(ctx, x + 2, y + 2, 14, 3, '#5c3c24');
      px(ctx, x + 4, y + 5, 10, 10, col);
      px(ctx, x + 3, y + 13, 12, 3, col);
      px(ctx, x + 7, y + 16, 4, 2, '#332822');
      px(ctx, x + 6, y + 6, 2, 5, '#ffffff');
      break;
    }
    case 'crate_light':
    case 'crate_med':
    case 'crate_heavy': {
      const c = obj.sprite === 'crate_light' ? '#4a90d9' : obj.sprite === 'crate_med' ? '#e88b38' : '#e6eef5';
      px(ctx, x + 1, y + 2, 18, 16, '#4a301e');
      px(ctx, x + 2, y + 3, 16, 14, c);
      px(ctx, x + 2, y + 9, 16, 2, '#4a301e');
      px(ctx, x + 9, y + 3, 2, 14, '#4a301e');
      break;
    }
    case 'balance_scale': {
      px(ctx, x + 6, y + 18, 12, 3, '#4f3a2b');
      px(ctx, x + 11, y + 4, 2, 15, '#7a5c44');
      px(ctx, x + 2, y + 6, 20, 2, '#d6b05c');
      px(ctx, x + 1, y + 8, 6, 4, '#a6c4e0');
      px(ctx, x + 17, y + 8, 6, 4, '#a6c4e0');
      break;
    }
    case 'honor_medal': {
      px(ctx, x + 4, y + 11, 10, 6, '#593622');
      px(ctx, x + 5, y + 2, 8, 8, '#ffd44d');
      px(ctx, x + 7, y + 4, 4, 4, '#fff6b8');
      break;
    }
    case 'display_shelf': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#5c3621');
      px(ctx, x + 3, y + 4, obj.w - 6, 5, '#e89d58');
      px(ctx, x + 5, y + 12, 6, 6, '#62a8d9');
      px(ctx, x + 14, y + 12, 6, 6, '#d95b6c');
      px(ctx, x + 23, y + 12, 5, 6, '#59bd75');
      break;
    }
    case 'guest_book': {
      px(ctx, x + 2, y + 6, 16, 10, '#6e422b');
      px(ctx, x + 4, y + 3, 12, 8, '#f7efe1');
      px(ctx, x + 6, y + 5, 8, 1, '#3b2e26');
      px(ctx, x + 6, y + 8, 6, 1, '#3b2e26');
      break;
    }
    case 'patrol_crate': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 3, '#543522');
      px(ctx, x + 2, y + 3, obj.w - 4, obj.h - 5, '#8a5d3b');
      px(ctx, x + 2, y + 8, obj.w - 4, 2, '#543522');
      break;
    }
    case 'dog_bowl': {
      px(ctx, x + 2, y + 6, 12, 6, '#b84242');
      px(ctx, x + 4, y + 5, 8, 4, '#d99e57');
      break;
    }
    case 'cookie_stand': {
      // Wooden market awning & Blue's handmade cookie display
      px(ctx, x, y + 8, obj.w, obj.h - 8, '#6e4228');
      px(ctx, x + 2, y + 10, obj.w - 4, 8, '#8d5a38');
      px(ctx, x - 2, y, obj.w + 4, 6, '#34528a');
      for (let i = 0; i < obj.w; i += 8) px(ctx, x + i, y, 4, 6, '#5ff0ff');
      // Cookie packages on counter
      px(ctx, x + 4, y + 6, 7, 5, '#e8b976');
      px(ctx, x + 14, y + 6, 7, 5, '#d99152');
      px(ctx, x + 24, y + 6, 7, 5, '#ffe08a');
      px(ctx, x + 34, y + 6, 6, 5, '#c97e48');
      break;
    }
    case 'cookie_crate': {
      px(ctx, x + 1, y + 2, obj.w - 2, obj.h - 2, '#2d4473');
      px(ctx, x + 3, y + 4, obj.w - 6, obj.h - 6, '#4f74b8');
      px(ctx, x + 5, y + 7, obj.w - 10, 4, '#f2d08f');
      break;
    }
    case 'foundry_valve':
    case 'foundry_valve_on': {
      const on = sprite === 'foundry_valve_on';
      px(ctx, x + 2, y + 2, 16, 16, '#2e2228');
      px(ctx, x + 4, y + 4, 12, 12, on ? '#39c27e' : '#c94c4c');
      px(ctx, x + 8, y + 2, 4, 16, on ? '#9effc8' : '#ff9d7a');
      px(ctx, x + 2, y + 8, 16, 4, on ? '#9effc8' : '#ff9d7a');
      px(ctx, x + 8, y + 8, 4, 4, '#1c1518');
      break;
    }
    case 'foundry_machine':
    case 'foundry_machine_off': {
      const off = sprite === 'foundry_machine_off';
      const pulse = off ? 0 : Math.sin(time * 8) > 0 ? 1 : 0;
      px(ctx, x + 2, y + 2, obj.w - 4, obj.h - 4, '#3d3440');
      px(ctx, x + 4, y + 4, obj.w - 8, 10, '#5a4e60');
      px(ctx, x + 7, y + 7, obj.w - 14, 5, off ? '#45b884' : pulse ? '#ff944d' : '#d9483b');
      px(ctx, x + 4, y + 16, obj.w - 8, 5, '#251e29');
      break;
    }
    case 'push_crate': {
      px(ctx, x + 1, y + 1, obj.w - 2, obj.h - 2, '#593320');
      px(ctx, x + 3, y + 3, obj.w - 6, obj.h - 6, '#c77f3c');
      px(ctx, x + 4, y + 8, obj.w - 8, 2, '#754124');
      px(ctx, x + 7, y + 5, 2, obj.h - 10, '#ffd485');
      break;
    }
    case 'energy_node_off':
    case 'energy_node_on': {
      const on = sprite === 'energy_node_on';
      const pulse = on && Math.sin(time * 6) > 0;
      px(ctx, x + 1, y + 1, 20, 20, '#1e2438');
      px(ctx, x + 4, y + 4, 14, 14, on ? (pulse ? '#7dffdf' : '#35e0c1') : '#5d4766');
      px(ctx, x + 8, y + 8, 6, 6, on ? '#ffffff' : '#2a1f30');
      break;
    }
    case 'art_easel': {
      px(ctx, x + 5, y + 18, 3, 8, '#7a4d2c');
      px(ctx, x + 18, y + 18, 3, 8, '#7a4d2c');
      px(ctx, x + 3, y + 2, 20, 17, '#5a3820');
      px(ctx, x + 5, y + 4, 16, 13, '#f7f3eb');
      // Colorful miniature strokes
      px(ctx, x + 6, y + 6, 6, 4, '#ff5a7a');
      px(ctx, x + 13, y + 7, 6, 5, '#45d9c6');
      px(ctx, x + 8, y + 11, 9, 4, '#ffca3a');
      break;
    }
    case 'art_sculpture': {
      px(ctx, x + 3, y + 18, 16, 7, '#4f4659');
      px(ctx, x + 8, y + 6, 6, 13, '#9ba2b8');
      px(ctx, x + 4, y + 10, 5, 4, '#ff8e52');
      px(ctx, x + 13, y + 4, 5, 6, '#5ff0ff');
      break;
    }
    case 'art_mina_npc': {
      px(ctx, x + 3, y + 2, 12, 8, '#a63c5e'); // Beret/hair
      px(ctx, x + 4, y + 8, 10, 7, '#f5d0b5');
      px(ctx, x + 6, y + 10, 2, 2, '#1f1620');
      px(ctx, x + 10, y + 10, 2, 2, '#1f1620');
      px(ctx, x + 3, y + 15, 12, 7, '#e86a88');
      break;
    }
    case 'art_teo_npc': {
      px(ctx, x + 2, y + 2, 14, 7, '#d97a2b'); // Spiky amber hair
      px(ctx, x + 4, y + 8, 10, 7, '#e8c499');
      px(ctx, x + 6, y + 10, 2, 2, '#1f1620');
      px(ctx, x + 10, y + 10, 2, 2, '#1f1620');
      px(ctx, x + 2, y + 15, 14, 7, '#4b5c82'); // Apron
      break;
    }
    case 'art_luma_npc': {
      px(ctx, x + 3, y + 1, 12, 10, '#4f4199'); // Deep indigo hair
      px(ctx, x + 4, y + 8, 10, 7, '#d8d4f0');
      px(ctx, x + 6, y + 10, 2, 2, '#1c152e');
      px(ctx, x + 10, y + 10, 2, 2, '#1c152e');
      px(ctx, x + 3, y + 15, 12, 7, '#45d9c6'); // Cyan scarf/sweater
      break;
    }
    case 'market_stall_food':
    case 'market_stall_tea': {
      const tea = sprite === 'market_stall_tea';
      px(ctx, x, y + 8, obj.w, obj.h - 8, '#5c3c28');
      px(ctx, x - 2, y, obj.w + 4, 6, tea ? '#3a7a6a' : '#a83c32');
      for (let i = 0; i < obj.w; i += 8) px(ctx, x + i, y, 4, 6, '#fff2d6');
      px(ctx, x + 6, y + 8, 8, 5, tea ? '#64ffca' : '#ffab40');
      px(ctx, x + 18, y + 8, 8, 5, tea ? '#c8ffea' : '#ffe066');
      break;
    }
    case 'cafe_table': {
      px(ctx, x + 2, y + 4, obj.w - 4, obj.h - 6, '#7a4b2e');
      px(ctx, x + 4, y + 6, obj.w - 8, obj.h - 10, '#9e6844');
      px(ctx, x + 7, y + 6, 4, 4, '#fff8e8'); // Mug
      px(ctx, x + obj.w - 11, y + 6, 4, 4, '#ffce6b');
      break;
    }
    case 'jukebox_fancy': {
      const glow = Math.sin(time * 5) > 0;
      px(ctx, x + 2, y + 2, 18, 22, '#6e283b');
      px(ctx, x + 4, y + 4, 14, 10, glow ? '#ffda66' : '#ff914d');
      px(ctx, x + 6, y + 16, 10, 6, '#261822');
      px(ctx, x + 8, y + 18, 6, 2, '#5ff0ff');
      break;
    }
    case 'spider_baker_npc': {
      px(ctx, x + 4, y + 3, 10, 10, '#b584d6');
      px(ctx, x + 6, y + 6, 2, 2, '#1c1026');
      px(ctx, x + 10, y + 6, 2, 2, '#1c1026');
      px(ctx, x + 3, y + 1, 12, 3, '#fff7f0'); // Chef hat
      px(ctx, x + 3, y + 13, 12, 7, '#752b54');
      break;
    }
    case 'guard_helper_npc': {
      px(ctx, x + 4, y + 2, 10, 10, '#9eabc4');
      px(ctx, x + 6, y + 6, 6, 2, '#1a2030');
      px(ctx, x + 3, y + 12, 12, 8, '#697896');
      break;
    }
    case 'resort_bellhop_npc': {
      px(ctx, x + 4, y + 1, 10, 4, '#b83244'); // Bellhop cap
      px(ctx, x + 4, y + 5, 10, 8, '#f0d2b6');
      px(ctx, x + 6, y + 8, 2, 2, '#1f1620');
      px(ctx, x + 10, y + 8, 2, 2, '#1f1620');
      px(ctx, x + 3, y + 13, 12, 7, '#8f2438');
      break;
    }
    case 'music_spot': {
      const pulse = Math.sin(time * 7) > 0;
      px(ctx, x + 2, y + 2, obj.w - 4, obj.h - 4, pulse ? 'rgba(255,92,184,0.45)' : 'rgba(94,242,255,0.45)');
      px(ctx, x + 6, y + 6, obj.w - 12, obj.h - 12, pulse ? '#ffca3a' : '#ffffff');
      break;
    }
    default:
      break;
  }
}

export function drawPortrait(
  ctx: CanvasRenderingContext2D,
  portrait: PortraitId,
  x: number,
  y: number,
  time: number,
  glitch = false
): void {
  if (portrait === 'none') return;
  const gx = glitch && Math.sin(time * 45) > 0.6 ? x + 1 : x;

  // Frame
  px(ctx, gx, y, 38, 38, '#130b1c');
  if (drawFighterPortrait(ctx, portrait, gx, y)) return;

  if (portrait.startsWith('flowey')) {
    px(ctx, gx + 10, y + 6, 18, 18, '#ffdf38');
    px(ctx, gx + 14, y + 3, 10, 24, '#ffdf38');
    px(ctx, gx + 7, y + 10, 24, 10, '#ffdf38');
    px(ctx, gx + 13, y + 9, 12, 12, '#fff9e6');
    px(ctx, gx + 18, y + 26, 3, 10, '#3aa346');
    if (portrait === 'flowey_wicked') {
      px(ctx, gx + 15, y + 12, 2, 4, '#000');
      px(ctx, gx + 21, y + 12, 2, 4, '#000');
      px(ctx, gx + 15, y + 18, 8, 2, '#000');
    } else if (portrait === 'flowey_hesitant' || portrait === 'flowey_shocked') {
      px(ctx, gx + 15, y + 12, 2, 2, '#000');
      px(ctx, gx + 21, y + 12, 2, 2, '#000');
      px(ctx, gx + 17, y + 18, 4, 2, '#333');
    } else {
      px(ctx, gx + 15, y + 12, 2, 3, '#000');
      px(ctx, gx + 21, y + 12, 2, 3, '#000');
      px(ctx, gx + 16, y + 17, 6, 2, '#000');
    }
    return;
  }

  if (portrait.startsWith('toriel')) {
    // Ears
    px(ctx, gx + 5, y + 10, 5, 18, '#e3deeb');
    px(ctx, gx + 28, y + 10, 5, 18, '#e3deeb');
    // Horns
    px(ctx, gx + 11, y + 3, 4, 6, '#d6cfb8');
    px(ctx, gx + 23, y + 3, 4, 6, '#d6cfb8');
    // Face
    px(ctx, gx + 10, y + 7, 18, 22, '#ffffff');
    px(ctx, gx + 12, y + 29, 14, 7, '#5b2a82');

    if (portrait === 'toriel_warm') {
      px(ctx, gx + 13, y + 14, 3, 3, '#3a222b');
      px(ctx, gx + 22, y + 14, 3, 3, '#3a222b');
      px(ctx, gx + 16, y + 21, 6, 2, '#3a222b');
    } else if (portrait === 'toriel_worried' || portrait === 'toriel_anxious') {
      px(ctx, gx + 12, y + 12, 4, 1, '#7a6985');
      px(ctx, gx + 22, y + 12, 4, 1, '#7a6985');
      px(ctx, gx + 13, y + 15, 3, 3, '#3a222b');
      px(ctx, gx + 22, y + 15, 3, 3, '#3a222b');
      px(ctx, gx + 17, y + 22, 4, 2, '#3a222b');
    } else if (portrait === 'toriel_shocked') {
      px(ctx, gx + 13, y + 14, 4, 4, '#3a222b');
      px(ctx, gx + 21, y + 14, 4, 4, '#3a222b');
      px(ctx, gx + 17, y + 21, 4, 4, '#3a222b');
    } else {
      // sad / determined
      px(ctx, gx + 13, y + 15, 3, 2, '#3a222b');
      px(ctx, gx + 22, y + 15, 3, 2, '#3a222b');
      px(ctx, gx + 16, y + 22, 6, 1, '#3a222b');
    }
    return;
  }

  if (portrait.startsWith('chara')) {
    // Enhanced Ghostly Chara portrait (distinct neutral/amused/cold expressions + red glint!)
    px(ctx, gx + 8, y + 4, 22, 17, '#4d301c');
    px(ctx, gx + 9, y + 6, 20, 14, '#6b452a');
    px(ctx, gx + 11, y + 10, 16, 14, '#f5ebd8');
    px(ctx, gx + 11, y + 24, 16, 12, '#4d8c4d');
    px(ctx, gx + 11, y + 28, 16, 3, '#f2e88a');
    const eyeColor = portrait === 'chara_cold' ? '#ff2233' : '#5e1724';
    px(ctx, gx + 14, y + 14, 2, portrait === 'chara_cold' ? 4 : 3, eyeColor);
    px(ctx, gx + 22, y + 14, 2, portrait === 'chara_cold' ? 4 : 3, eyeColor);
    if (portrait === 'chara_cold') {
      px(ctx, gx + 14, y + 15, 1, 1, '#ffffff');
      px(ctx, gx + 22, y + 15, 1, 1, '#ffffff');
    }
    px(ctx, gx + 12, y + 19, 3, 2, '#f09ca8');
    px(ctx, gx + 23, y + 19, 3, 2, '#f09ca8');
    if (portrait === 'chara_amused') {
      px(ctx, gx + 15, y + 21, 8, 2, '#4d1a22');
      px(ctx, gx + 16, y + 22, 6, 1, '#f5ebd8');
    } else if (portrait === 'chara_cold') {
      px(ctx, gx + 15, y + 21, 8, 2, '#ff2233');
    } else {
      px(ctx, gx + 16, y + 21, 6, 1, '#4d1a22');
    }
    return;
  }

  if (portrait === 'temmie') {
    px(ctx, gx + 8, y + 4, 5, 6, '#f5f5fc');
    px(ctx, gx + 25, y + 4, 5, 6, '#f5f5fc');
    px(ctx, gx + 9, y + 8, 20, 17, '#ffffff');
    px(ctx, gx + 10, y + 9, 18, 5, '#474754'); // bowl hair
    px(ctx, gx + 13, y + 16, 3, 3, '#1a1721');
    px(ctx, gx + 22, y + 16, 3, 3, '#1a1721');
    px(ctx, gx + 16, y + 21, 6, 2, '#1a1721');
    px(ctx, gx + 10, y + 25, 18, 11, '#38b6ff');
    px(ctx, gx + 10, y + 29, 18, 3, '#ffe44d');
    return;
  }
  if (portrait === 'nicecream') {
    px(ctx, gx + 10, y + 2, 5, 9, '#38b6ff');
    px(ctx, gx + 23, y + 2, 5, 9, '#38b6ff');
    px(ctx, gx + 9, y + 10, 20, 16, '#5cd1ff');
    px(ctx, gx + 14, y + 15, 3, 3, '#14263d');
    px(ctx, gx + 21, y + 15, 3, 3, '#14263d');
    px(ctx, gx + 15, y + 21, 8, 2, '#14263d');
    px(ctx, gx + 9, y + 26, 20, 10, '#f7f7fc');
    px(ctx, gx + 15, y + 27, 8, 3, '#ff6699');
    return;
  }
  if (portrait === 'bratty') {
    px(ctx, gx + 9, y + 7, 20, 19, '#4fa357');
    px(ctx, gx + 12, y + 13, 4, 4, '#ffe44d');
    px(ctx, gx + 22, y + 13, 4, 4, '#ffe44d');
    px(ctx, gx + 14, y + 15, 2, 2, '#142014');
    px(ctx, gx + 24, y + 15, 2, 2, '#142014');
    px(ctx, gx + 14, y + 21, 10, 2, '#ff59a6');
    px(ctx, gx + 9, y + 26, 20, 10, '#ff59a6');
    return;
  }
  if (portrait === 'catty') {
    px(ctx, gx + 9, y + 3, 5, 6, '#a66bd6');
    px(ctx, gx + 24, y + 3, 5, 6, '#a66bd6');
    px(ctx, gx + 9, y + 8, 20, 18, '#c78ef5');
    px(ctx, gx + 13, y + 14, 4, 4, '#1f1629');
    px(ctx, gx + 21, y + 14, 4, 4, '#1f1629');
    px(ctx, gx + 16, y + 21, 6, 2, '#1f1629');
    px(ctx, gx + 9, y + 26, 20, 10, '#38b6ff');
    return;
  }
  if (portrait === 'heats') {
    px(ctx, gx + 12, y + 2, 14, 7, '#ffe44d');
    px(ctx, gx + 9, y + 8, 20, 18, '#ff9632');
    px(ctx, gx + 13, y + 14, 3, 3, '#24140a');
    px(ctx, gx + 22, y + 14, 3, 3, '#24140a');
    px(ctx, gx + 14, y + 21, 10, 3, '#24140a');
    px(ctx, gx + 9, y + 26, 20, 10, '#4a6b48');
    return;
  }
  if (portrait === 'burgerpants') {
    px(ctx, gx + 8, y + 3, 22, 34, '#0d0812');
    px(ctx, gx + 9, y + 4, 20, 6, '#e6b83c');
    px(ctx, gx + 9, y + 10, 20, 16, '#e6c29c');
    px(ctx, gx + 13, y + 15, 4, 3, '#1f1812');
    px(ctx, gx + 21, y + 15, 4, 3, '#1f1812');
    px(ctx, gx + 14, y + 21, 10, 2, '#5c3c24');
    px(ctx, gx + 9, y + 26, 20, 10, '#d94545');
    return;
  }
  if (portrait === 'gerson') {
    px(ctx, gx + 7, y + 5, 24, 31, '#0d0812');
    px(ctx, gx + 8, y + 6, 22, 20, '#73a86b');
    px(ctx, gx + 10, y + 12, 18, 6, '#dce4ed');
    px(ctx, gx + 13, y + 13, 3, 4, '#1a2419');
    px(ctx, gx + 22, y + 13, 3, 4, '#1a2419');
    px(ctx, gx + 11, y + 21, 16, 4, '#e3e8df');
    px(ctx, gx + 8, y + 26, 22, 10, '#5e442c');
    px(ctx, gx + 13, y + 27, 12, 6, '#7a593a');
    return;
  }
  if (portrait === 'clam_girl') {
    px(ctx, gx + 7, y + 4, 24, 32, '#0d0812');
    px(ctx, gx + 8, y + 5, 22, 21, '#c7d9e8');
    px(ctx, gx + 9, y + 14, 20, 3, '#5c6e80');
    px(ctx, gx + 13, y + 10, 3, 3, '#1f2630');
    px(ctx, gx + 22, y + 10, 3, 3, '#1f2630');
    px(ctx, gx + 9, y + 26, 20, 10, '#8fa3b8');
    return;
  }
  if (portrait === 'river_person') {
    px(ctx, gx + 7, y + 3, 24, 33, '#0d0812');
    px(ctx, gx + 8, y + 4, 22, 32, '#2f3547');
    px(ctx, gx + 11, y + 9, 16, 14, '#090a10');
    px(ctx, gx + 14, y + 15, 2, 2, '#5cf2ff');
    px(ctx, gx + 22, y + 15, 2, 2, '#5cf2ff');
    return;
  }
  if (portrait === 'fuku_fire') {
    px(ctx, gx + 11, y + 1, 16, 8, '#ffe44d');
    px(ctx, gx + 8, y + 6, 22, 30, '#0d0812');
    px(ctx, gx + 9, y + 7, 20, 19, '#44b855');
    px(ctx, gx + 13, y + 13, 3, 4, '#142617');
    px(ctx, gx + 22, y + 13, 3, 4, '#142617');
    px(ctx, gx + 15, y + 20, 8, 2, '#142617');
    px(ctx, gx + 9, y + 26, 20, 10, '#385185');
    px(ctx, gx + 14, y + 27, 10, 3, '#ff6699');
    return;
  }

  if (portrait === 'napstablook') {
    px(ctx, gx + 10, y + 6, 18, 26, '#f0f0f8');
    px(ctx, gx + 14, y + 14, 3, 3, '#1a1721');
    px(ctx, gx + 21, y + 14, 3, 3, '#1a1721');
    px(ctx, gx + 14, y + 18, 2, 8, '#7ab0ff');
    px(ctx, gx + 22, y + 18, 2, 8, '#7ab0ff');
    return;
  }

  if (portrait === 'froggit') {
    px(ctx, gx + 8, y + 11, 22, 18, '#f0f0f0');
    px(ctx, gx + 11, y + 7, 5, 5, '#ffffff');
    px(ctx, gx + 22, y + 7, 5, 5, '#ffffff');
    px(ctx, gx + 13, y + 9, 2, 2, '#111');
    px(ctx, gx + 23, y + 9, 2, 2, '#111');
    px(ctx, gx + 14, y + 22, 10, 2, '#888');
    return;
  }

  if (portrait.startsWith('blue')) {
    // Blue Natsuki portrait: wolf ears + dark hair + blue hoodie + cyan eye!
    px(ctx, gx + 7, y + 2, 6, 10, '#4c658f');
    px(ctx, gx + 25, y + 2, 6, 10, '#4c658f');
    px(ctx, gx + 9, y + 8, 20, 18, '#283652');
    px(ctx, gx + 11, y + 12, 16, 14, '#f2d9c2');
    px(ctx, gx + 8, y + 26, 22, 10, '#2759a8');
    px(ctx, gx + 12, y + 26, 14, 3, '#dce9fc');
    // Eyes
    if (portrait === 'blue_serious') {
      px(ctx, gx + 14, y + 17, 3, 3, '#101521');
      px(ctx, gx + 21, y + 17, 3, 3, '#38b6ff');
      px(ctx, gx + 22, y + 18, 1, 1, '#ffffff');
      px(ctx, gx + 16, y + 23, 6, 1, '#33221c');
    } else if (portrait === 'blue_anxious') {
      px(ctx, gx + 14, y + 16, 3, 3, '#1a2336');
      px(ctx, gx + 21, y + 16, 3, 3, '#38b6ff');
      px(ctx, gx + 16, y + 23, 6, 1, '#5e4338');
    } else if (portrait === 'blue_flustered') {
      // Flustered Blue when Gaster mentions Undyne!
      px(ctx, gx + 12, y + 20, 4, 2, '#f0788c');
      px(ctx, gx + 22, y + 20, 4, 2, '#f0788c');
      px(ctx, gx + 14, y + 16, 3, 3, '#1a2336');
      px(ctx, gx + 21, y + 16, 3, 3, '#38b6ff');
      px(ctx, gx + 17, y + 23, 4, 2, '#5e4338');
    } else {
      px(ctx, gx + 14, y + 16, 3, 3, '#1a2336');
      px(ctx, gx + 21, y + 16, 3, 3, '#38b6ff');
      px(ctx, gx + 15, y + 22, 8, 2, '#4a2f24');
    }
    return;
  }

  if (portrait.startsWith('undyne')) {
    // Undyne portrait: red ponytail, eyepatch, fierce yellow eye, guard collar, subtle blush option
    px(ctx, gx + 24, y + 4, 8, 14, '#c72a2a'); // ponytail
    px(ctx, gx + 9, y + 5, 20, 6, '#e33b3b'); // red hair
    px(ctx, gx + 10, y + 10, 18, 16, '#4ea6db'); // blue scales
    px(ctx, gx + 8, y + 26, 22, 10, '#7892b5'); // armor
    px(ctx, gx + 13, y + 15, 5, 4, '#141724'); // eyepatch
    px(ctx, gx + 12, y + 14, 14, 1, '#141724'); // strap
    px(ctx, gx + 22, y + 15, 4, 4, '#ffe44d'); // glowing yellow eye
    px(ctx, gx + 23, y + 16, 2, 2, '#141724');
    if (portrait === 'undyne_blush') {
      px(ctx, gx + 11, y + 20, 4, 2, '#ff7b9c');
      px(ctx, gx + 23, y + 20, 4, 2, '#ff7b9c');
      px(ctx, gx + 16, y + 22, 6, 2, '#1d2d47');
    } else if (portrait === 'undyne_empathetic') {
      px(ctx, gx + 15, y + 22, 8, 2, '#ffffff');
    } else if (portrait === 'undyne_confident') {
      px(ctx, gx + 14, y + 21, 10, 3, '#ffffff');
    } else {
      px(ctx, gx + 14, y + 21, 10, 3, '#ffffff');
      px(ctx, gx + 16, y + 22, 6, 1, '#1d2d47');
    }
    return;
  }

  if (portrait.startsWith('kid')) {
    // Retrato exclusivo de Monster Kid (lagarto amarelo listrado, sem orelhas de coelho!)
    px(ctx, gx + 6, y + 7, 26, 29, '#0d0812');
    // Cristas pequenas na cabeça
    px(ctx, gx + 10, y + 4, 4, 4, '#d99e26');
    px(ctx, gx + 16, y + 3, 5, 5, '#d99e26');
    px(ctx, gx + 23, y + 4, 4, 4, '#d99e26');
    // Cabeça arredondada e focinho
    px(ctx, gx + 8, y + 8, 22, 16, '#f7cd46');
    px(ctx, gx + 12, y + 16, 16, 8, '#ffe073');
    // Olhos expressivos
    px(ctx, gx + 12, y + 12, 4, portrait === 'kid_worried' ? 4 : 3, '#1e160e');
    px(ctx, gx + 22, y + 12, 4, portrait === 'kid_worried' ? 4 : 3, '#1e160e');
    px(ctx, gx + 13, y + 13, 1, 1, '#ffffff');
    px(ctx, gx + 23, y + 13, 1, 1, '#ffffff');
    // Sorriso ou preocupação
    if (portrait === 'kid_worried') {
      px(ctx, gx + 15, y + 20, 8, 2, '#5c3b14');
    } else {
      px(ctx, gx + 14, y + 19, 10, 3, '#1e160e');
      px(ctx, gx + 15, y + 20, 8, 1, '#ff9aa8');
    }
    // Camiseta listrada clássica sem braços
    px(ctx, gx + 10, y + 24, 18, 11, '#f29224');
    px(ctx, gx + 10, y + 27, 18, 3, '#8f4716');
    px(ctx, gx + 10, y + 32, 18, 2, '#8f4716');
    return;
  }

  if (portrait.startsWith('gaster')) {
    px(ctx, gx + 10, y + 6, 18, 20, '#f2f2f8');
    px(ctx, gx + 11, y + 26, 16, 10, '#18181f');
    px(ctx, gx + 13, y + 14, 4, 4, '#0a0a0d');
    px(ctx, gx + 21, y + 14, 4, 4, '#0a0a0d');
    px(ctx, gx + 15, y + 18, 2, 6, '#0a0a0d'); // lower crack
    px(ctx, gx + 22, y + 9, 2, 5, '#0a0a0d'); // upper crack
    if (portrait === 'gaster_smirk') {
      px(ctx, gx + 15, y + 22, 8, 2, '#0a0a0d');
    } else {
      px(ctx, gx + 16, y + 22, 6, 1, '#0a0a0d');
    }
    return;
  }

  if (portrait === 'waterfall_npc') {
    px(ctx, gx + 10, y + 8, 18, 18, '#38b6ff');
    px(ctx, gx + 12, y + 10, 14, 14, '#92f0ff');
    px(ctx, gx + 15, y + 15, 2, 2, '#152c40');
    px(ctx, gx + 21, y + 15, 2, 2, '#152c40');
    px(ctx, gx + 10, y + 26, 18, 10, '#1c4f7a');
    return;
  }

  if (portrait.startsWith('zack')) {
    // Zack portrait: expressive eyes, confident brow, red scarf & guard armor
    px(ctx, gx + 9, y + 6, 20, 10, '#3a2b28');
    px(ctx, gx + 10, y + 11, 18, 15, '#f4dec8');
    px(ctx, gx + 8, y + 25, 22, 6, '#e84338'); // bright scarf
    px(ctx, gx + 10, y + 31, 18, 6, '#e6eaf2'); // armor
    if (portrait === 'zack_shocked') {
      px(ctx, gx + 13, y + 15, 4, 4, '#241a18');
      px(ctx, gx + 21, y + 15, 4, 4, '#241a18');
      px(ctx, gx + 17, y + 22, 4, 3, '#241a18');
    } else if (portrait === 'zack_determined') {
      px(ctx, gx + 12, y + 13, 5, 2, '#3a2b28');
      px(ctx, gx + 21, y + 13, 5, 2, '#3a2b28');
      px(ctx, gx + 14, y + 16, 3, 3, '#241a18');
      px(ctx, gx + 21, y + 16, 3, 3, '#241a18');
      px(ctx, gx + 15, y + 22, 8, 2, '#241a18');
    } else {
      px(ctx, gx + 14, y + 15, 3, 3, '#241a18');
      px(ctx, gx + 21, y + 15, 3, 3, '#241a18');
      px(ctx, gx + 15, y + 21, 8, 3, '#241a18');
    }
    return;
  }

  if (portrait === 'grillby') {
    px(ctx, gx + 10, y + 6, 18, 22, '#ff9632');
    px(ctx, gx + 14, y + 2, 10, 6, '#ffe44d');
    px(ctx, gx + 13, y + 14, 5, 4, '#ffffff');
    px(ctx, gx + 20, y + 14, 5, 4, '#ffffff');
    px(ctx, gx + 18, y + 15, 2, 1, '#222');
    px(ctx, gx + 11, y + 28, 16, 8, '#1c1824');
    return;
  }

  if (portrait === 'doggo' || portrait === 'lesser_dog' || portrait === 'dog_couple' || portrait === 'greater_dog') {
    px(ctx, gx + 8, y + 8, 22, 20, '#ffffff');
    px(ctx, gx + 9, y + 4, 5, 7, '#dce2f0');
    px(ctx, gx + 24, y + 4, 5, 7, '#dce2f0');
    if (portrait === 'doggo') {
      px(ctx, gx + 10, y + 14, 18, 5, '#1b1824');
    } else {
      px(ctx, gx + 13, y + 14, 3, 3, '#1a1721');
      px(ctx, gx + 22, y + 14, 3, 3, '#1a1721');
    }
    px(ctx, gx + 17, y + 20, 4, 3, '#222');
    return;
  }

  if (portrait.startsWith('alphys')) {
    px(ctx, gx + 10, y + 7, 18, 19, '#f2d94e'); // yellow reptile head
    px(ctx, gx + 9, y + 26, 20, 10, '#f4f4f8'); // lab coat
    px(ctx, gx + 12, y + 12, 14, 5, '#ffffff'); // round glasses
    px(ctx, gx + 14, y + 13, 3, 3, '#1e1b24');
    px(ctx, gx + 21, y + 13, 3, 3, '#1e1b24');
    if (portrait === 'alphys_blush') {
      px(ctx, gx + 11, y + 19, 4, 2, '#ff7b9c');
      px(ctx, gx + 23, y + 19, 4, 2, '#ff7b9c');
    }
    px(ctx, gx + 15, y + 21, 8, portrait === 'alphys_excited' ? 3 : 2, '#33241c');
    return;
  }

  if (portrait === 'mettaton_box') {
    px(ctx, gx + 8, y + 6, 22, 26, '#cfd4e0');
    px(ctx, gx + 11, y + 9, 16, 14, '#1b1826');
    px(ctx, gx + 13, y + 12, 4, 4, '#ff66b2');
    px(ctx, gx + 21, y + 12, 4, 4, '#ffe44d');
    px(ctx, gx + 14, y + 19, 10, 2, '#ff66b2');
    return;
  }

  if (portrait === 'mettaton_ex') {
    px(ctx, gx + 9, y + 5, 20, 12, '#191724'); // glam hair
    px(ctx, gx + 11, y + 11, 16, 14, '#f7f7fc');
    px(ctx, gx + 11, y + 10, 7, 8, '#191724'); // swept bangs
    px(ctx, gx + 20, y + 15, 4, 3, '#ff66b2');
    px(ctx, gx + 15, y + 21, 8, 2, '#191724');
    px(ctx, gx + 9, y + 25, 20, 11, '#ff66b2');
    return;
  }

  if (portrait === 'muffet') {
    px(ctx, gx + 10, y + 8, 18, 18, '#d6b8eb');
    px(ctx, gx + 7, y + 5, 6, 6, '#ff4d6d');
    px(ctx, gx + 25, y + 5, 6, 6, '#ff4d6d');
    px(ctx, gx + 13, y + 14, 3, 3, '#1a1126');
    px(ctx, gx + 22, y + 14, 3, 3, '#1a1126');
    px(ctx, gx + 17, y + 12, 4, 2, '#1a1126');
    px(ctx, gx + 15, y + 21, 8, 2, '#3d1533');
    px(ctx, gx + 9, y + 26, 20, 10, '#78264b');
    return;
  }

  if (portrait === 'rg01' || portrait === 'rg02') {
    px(ctx, gx + 10, y + 6, 18, 22, '#aebcd4');
    px(ctx, gx + 14, y + 2, 10, 5, portrait === 'rg01' ? '#e33b3b' : '#44b8ff');
    px(ctx, gx + 13, y + 14, 12, 4, '#1a2030'); // visor slit
    px(ctx, gx + 9, y + 28, 20, 8, '#6e7f9e');
    return;
  }

  if (portrait === 'hotland_npc') {
    px(ctx, gx + 10, y + 8, 18, 18, '#f0a848');
    px(ctx, gx + 14, y + 14, 3, 3, '#1f1712');
    px(ctx, gx + 21, y + 14, 3, 3, '#1f1712');
    px(ctx, gx + 15, y + 21, 8, 2, '#5c2d16');
    px(ctx, gx + 10, y + 26, 18, 10, '#4a3052');
    return;
  }

  if (portrait === 'mina') {
    px(ctx, gx + 8, y + 4, 22, 10, '#a63c5e'); // Beret
    px(ctx, gx + 10, y + 12, 18, 14, '#f5d0b5');
    px(ctx, gx + 14, y + 16, 3, 3, '#241720');
    px(ctx, gx + 21, y + 16, 3, 3, '#241720');
    px(ctx, gx + 16, y + 22, 6, 2, '#b8425e');
    px(ctx, gx + 9, y + 26, 20, 10, '#e86a88');
    return;
  }

  if (portrait === 'teo') {
    px(ctx, gx + 7, y + 4, 24, 9, '#d97a2b'); // Spiky hair
    px(ctx, gx + 10, y + 12, 18, 14, '#e8c499');
    px(ctx, gx + 14, y + 16, 3, 3, '#1f1620');
    px(ctx, gx + 21, y + 16, 3, 3, '#1f1620');
    px(ctx, gx + 15, y + 22, 8, 2, '#3d2515');
    px(ctx, gx + 9, y + 26, 20, 10, '#4b5c82');
    return;
  }

  if (portrait === 'luma') {
    px(ctx, gx + 8, y + 3, 22, 13, '#4f4199'); // Indigo hair
    px(ctx, gx + 10, y + 12, 18, 14, '#d8d4f0');
    px(ctx, gx + 14, y + 16, 3, 3, '#1c152e');
    px(ctx, gx + 21, y + 16, 3, 3, '#1c152e');
    px(ctx, gx + 16, y + 22, 6, 2, '#4a3d73');
    px(ctx, gx + 9, y + 26, 20, 10, '#45d9c6');
    return;
  }

  if (
    portrait === 'asgore_calm' ||
    portrait === 'asgore_sad' ||
    portrait === 'asgore_fierce' ||
    portrait === 'asgore_warm' ||
    portrait === 'asgore_determined'
  ) {
    px(ctx, gx + 12, y + 2, 14, 4, '#ffe44d'); // Crown
    px(ctx, gx + 7, y + 4, 4, 8, '#e8dcc8'); // Horns
    px(ctx, gx + 27, y + 4, 4, 8, '#e8dcc8');
    px(ctx, gx + 9, y + 8, 20, 18, '#ffdf78'); // Golden mane
    px(ctx, gx + 12, y + 10, 14, 14, '#fff8ed'); // Face
    px(ctx, gx + 14, y + 14, 3, 2, '#1f1812');
    px(ctx, gx + 21, y + 14, 3, 2, '#1f1812');
    px(ctx, gx + 15, y + 20, 8, 2, portrait === 'asgore_calm' || portrait === 'asgore_warm' ? '#3a2b1c' : '#1f1812');
    px(ctx, gx + 8, y + 26, 22, 10, '#592373');
    return;
  }

  if (portrait === 'frisk') {
    px(ctx, gx + 10, y + 4, 18, 12, '#4a2d1b'); // Hair
    px(ctx, gx + 11, y + 12, 16, 13, '#f2ca52'); // Face
    px(ctx, gx + 13, y + 17, 4, 2, '#241811'); // Calm eyes
    px(ctx, gx + 21, y + 17, 4, 2, '#241811');
    px(ctx, gx + 10, y + 25, 18, 11, '#4b6ec7'); // Striped sweater
    px(ctx, gx + 10, y + 29, 18, 3, '#c44da3');
    return;
  }

  if (portrait === 'asriel_kid') {
    px(ctx, gx + 8, y + 4, 5, 12, '#f5f2f7'); // Long floppy ears
    px(ctx, gx + 25, y + 4, 5, 12, '#f5f2f7');
    px(ctx, gx + 11, y + 8, 16, 16, '#ffffff');
    px(ctx, gx + 14, y + 14, 3, 3, '#1a1224');
    px(ctx, gx + 21, y + 14, 3, 3, '#1a1224');
    px(ctx, gx + 16, y + 20, 6, 2, '#3d2a4d');
    px(ctx, gx + 10, y + 24, 18, 12, '#3ea84b');
    px(ctx, gx + 10, y + 28, 18, 3, '#ffe44d');
    return;
  }

  if (portrait === 'asriel_god') {
    px(ctx, gx + 7, y + 3, 5, 14, '#eef2ff');
    px(ctx, gx + 26, y + 3, 5, 14, '#eef2ff');
    px(ctx, gx + 10, y + 7, 18, 18, '#ffffff');
    px(ctx, gx + 12, y + 13, 4, 4, '#1a1026');
    px(ctx, gx + 22, y + 13, 4, 4, '#1a1026');
    px(ctx, gx + 13, y + 18, 2, 4, '#1a1026'); // Cheek marks
    px(ctx, gx + 23, y + 18, 2, 4, '#1a1026');
    px(ctx, gx + 9, y + 25, 20, 11, '#261a3b');
    px(ctx, gx + 15, y + 27, 8, 6, '#ffe44d'); // Delta Rune
    return;
  }

  if (portrait === 'omega_flowey') {
    px(ctx, gx + 6, y + 4, 26, 28, '#2b3828');
    px(ctx, gx + 10, y + 9, 18, 14, '#0c0d12'); // Monitor face
    const flicker = Math.sin(time * 14) > 0;
    px(ctx, gx + 13, y + 12, 4, 4, flicker ? '#ff2a3c' : '#ffe44d');
    px(ctx, gx + 21, y + 12, 4, 4, flicker ? '#ff2a3c' : '#ffe44d');
    px(ctx, gx + 12, y + 19, 14, 3, '#ffffff');
    return;
  }

  if (portrait === 'amalgamate') {
    const melt = Math.round(Math.sin(time * 6) * 1.5);
    px(ctx, gx + 9 + melt, y + 6, 20, 22, '#eef3ff');
    px(ctx, gx + 12 - melt, y + 14, 3, 4, '#1b2033');
    px(ctx, gx + 22 - melt, y + 12, 3, 4, '#1b2033');
    px(ctx, gx + 15, y + 21, 8, 3, '#8894b0');
    return;
  }

  if (portrait === 'snowdin_npc') {
    // Snowdin winter townsfolk (scarf + knit beanie, NO bunny ears)
    px(ctx, gx + 10, y + 3, 18, 8, '#385d8a'); // beanie
    px(ctx, gx + 15, y + 1, 8, 3, '#e8f1ff'); // pom-pom
    px(ctx, gx + 9, y + 10, 20, 15, '#c2d8f2'); // frosty blue-grey face
    px(ctx, gx + 13, y + 15, 3, 3, '#1a2333');
    px(ctx, gx + 22, y + 15, 3, 3, '#1a2333');
    px(ctx, gx + 15, y + 21, 8, 2, '#1a2333');
    px(ctx, gx + 8, y + 24, 22, 5, '#d94c4c'); // red scarf
    px(ctx, gx + 10, y + 29, 18, 7, '#4d6f94');
    return;
  }

  if (portrait === 'town_npc') {
    // Friendly rounded monster villager (NO bunny ears)
    px(ctx, gx + 9, y + 7, 20, 18, '#a6cfa0');
    px(ctx, gx + 12, y + 5, 5, 3, '#729e6c');
    px(ctx, gx + 21, y + 5, 5, 3, '#729e6c');
    px(ctx, gx + 13, y + 13, 3, 3, '#1d2b1c');
    px(ctx, gx + 22, y + 13, 3, 3, '#1d2b1c');
    px(ctx, gx + 15, y + 19, 8, 2, '#1d2b1c');
    px(ctx, gx + 10, y + 25, 18, 11, '#8c6943');
    return;
  }

  if (portrait === 'mylady_warm' || portrait === 'mylady_smug' || portrait === 'mylady_worried' || portrait === 'mylady_happy') {
    // Soft background glow
    px(ctx, gx + 1, y + 1, 36, 36, '#2b1b29');
    // Floating golden angel halo
    px(ctx, gx + 11, y + 2, 16, 4, '#c78c20');
    px(ctx, gx + 13, y + 3, 12, 2, '#ffe878');
    // Short honey-blonde hair (back & sides)
    px(ctx, gx + 8, y + 7, 22, 15, '#c98e38');
    px(ctx, gx + 10, y + 6, 18, 5, '#ebbd59');
    // Warm peach face
    px(ctx, gx + 11, y + 11, 16, 13, '#f7cbb0');
    // Short honey-blonde bangs
    px(ctx, gx + 9, y + 8, 5, 8, '#e3b04d');
    px(ctx, gx + 24, y + 8, 5, 8, '#e3b04d');
    px(ctx, gx + 13, y + 8, 12, 3, '#f2cc6f');
    // Eyes by expression
    if (portrait === 'mylady_happy') {
      px(ctx, gx + 13, y + 15, 4, 1, '#2d2024');
      px(ctx, gx + 21, y + 15, 4, 1, '#2d2024');
      px(ctx, gx + 14, y + 14, 2, 1, '#2d2024');
      px(ctx, gx + 22, y + 14, 2, 1, '#2d2024');
    } else if (portrait === 'mylady_smug') {
      px(ctx, gx + 13, y + 15, 4, 2, '#2d2024');
      px(ctx, gx + 21, y + 15, 4, 2, '#2d2024');
      px(ctx, gx + 13, y + 13, 4, 1, '#8c5c26');
      px(ctx, gx + 21, y + 14, 4, 1, '#8c5c26');
    } else if (portrait === 'mylady_worried') {
      px(ctx, gx + 13, y + 15, 3, 3, '#2d2024');
      px(ctx, gx + 22, y + 15, 3, 3, '#2d2024');
      px(ctx, gx + 12, y + 13, 4, 1, '#8c5c26');
      px(ctx, gx + 22, y + 13, 4, 1, '#8c5c26');
    } else {
      px(ctx, gx + 14, y + 15, 3, 3, '#2d2024');
      px(ctx, gx + 21, y + 15, 3, 3, '#2d2024');
    }
    // Rosy cheeks
    px(ctx, gx + 12, y + 18, 2, 1, '#eb9696');
    px(ctx, gx + 24, y + 18, 2, 1, '#eb9696');
    // Mouth by expression
    if (portrait === 'mylady_worried') {
      px(ctx, gx + 16, y + 21, 6, 1, '#8c4b4b');
    } else if (portrait === 'mylady_smug') {
      px(ctx, gx + 16, y + 20, 6, 1, '#8c4b4b');
      px(ctx, gx + 22, y + 19, 1, 1, '#8c4b4b');
    } else {
      px(ctx, gx + 16, y + 20, 6, 2, '#99474e');
    }
    // Cozy burgundy sweater & cream collar
    px(ctx, gx + 9, y + 25, 20, 12, '#8c374c');
    px(ctx, gx + 13, y + 25, 12, 3, '#f5e6d3');
    return;
  }

  if (portrait === 'whimsun_npc') {
    px(ctx, gx + 1, y + 1, 36, 36, '#1f1629');
    px(ctx, gx + 5, y + 10, 9, 14, '#e3bde8');
    px(ctx, gx + 24, y + 10, 9, 14, '#e3bde8');
    px(ctx, gx + 12, y + 9, 14, 18, '#fff2fa');
    px(ctx, gx + 15, y + 15, 2, 3, '#3b2b42');
    px(ctx, gx + 21, y + 15, 2, 3, '#3b2b42');
    px(ctx, gx + 17, y + 20, 4, 1, '#7a5985');
    return;
  }

  if (portrait === 'moldsmal_npc') {
    px(ctx, gx + 1, y + 1, 36, 36, '#132629');
    px(ctx, gx + 7, y + 12, 24, 18, '#4fa694');
    px(ctx, gx + 11, y + 9, 16, 6, '#79cfb9');
    px(ctx, gx + 13, y + 19, 3, 3, '#1f423c');
    px(ctx, gx + 22, y + 19, 3, 3, '#1f423c');
    px(ctx, gx + 11, y + 13, 3, 3, '#b8f7e4');
    return;
  }

  if (portrait === 'vegetoid_npc') {
    px(ctx, gx + 1, y + 1, 36, 36, '#152416');
    px(ctx, gx + 13, y + 5, 12, 7, '#3d9946');
    px(ctx, gx + 10, y + 12, 18, 19, '#62ba5b');
    px(ctx, gx + 14, y + 17, 3, 3, '#1e331c');
    px(ctx, gx + 21, y + 17, 3, 3, '#1e331c');
    px(ctx, gx + 14, y + 23, 10, 3, '#21421f');
    return;
  }

  if (portrait === 'loox_npc') {
    px(ctx, gx + 1, y + 1, 36, 36, '#1d1629');
    px(ctx, gx + 9, y + 7, 20, 22, '#695380');
    px(ctx, gx + 11, y + 4, 4, 5, '#4c3a5e');
    px(ctx, gx + 23, y + 4, 4, 5, '#4c3a5e');
    px(ctx, gx + 12, y + 12, 14, 10, '#fff6eb');
    px(ctx, gx + 17, y + 14, 4, 6, '#2d1c3d');
    px(ctx, gx + 14, y + 25, 10, 2, '#3d284d');
    return;
  }

  if (portrait === 'librarian') {
    px(ctx, gx + 10, y + 4, 4, 6, '#6e4931');
    px(ctx, gx + 24, y + 4, 4, 6, '#6e4931');
    px(ctx, gx + 10, y + 9, 18, 17, '#c99c77');
    px(ctx, gx + 12, y + 14, 6, 5, '#d6f0ff');
    px(ctx, gx + 20, y + 14, 6, 5, '#d6f0ff');
    px(ctx, gx + 14, y + 16, 2, 2, '#2a1c14');
    px(ctx, gx + 22, y + 16, 2, 2, '#2a1c14');
    px(ctx, gx + 18, y + 16, 2, 1, '#33221a');
    px(ctx, gx + 9, y + 26, 20, 10, '#6e3547');
    px(ctx, gx + 12, y + 26, 14, 3, '#e8c994');
    return;
  }
  if (portrait === 'angler') {
    px(ctx, gx + 9, y + 5, 20, 8, '#2f6e5c');
    px(ctx, gx + 17, y + 2, 4, 4, '#f0e2c6');
    px(ctx, gx + 10, y + 12, 18, 14, '#b88c70');
    px(ctx, gx + 13, y + 16, 3, 3, '#221a14');
    px(ctx, gx + 22, y + 16, 3, 3, '#221a14');
    px(ctx, gx + 14, y + 21, 10, 2, '#69432d');
    px(ctx, gx + 8, y + 26, 22, 10, '#395a73');
    px(ctx, gx + 10, y + 25, 18, 4, '#c94949');
    return;
  }

  // Snowdin bunny shopkeeper portrait (exclusivo para snowdin_shop e personagens coelhos)
  px(ctx, gx + 10, y + 4, 5, 10, '#e8d7c5');
  px(ctx, gx + 23, y + 4, 5, 10, '#e8d7c5');
  px(ctx, gx + 11, y + 12, 16, 15, '#f7ebde');
  px(ctx, gx + 14, y + 17, 3, 3, '#2e221b');
  px(ctx, gx + 21, y + 17, 3, 3, '#2e221b');
  px(ctx, gx + 10, y + 27, 18, 9, portrait === 'snowdin_shop' ? '#9e4762' : '#4a7a9c');
}

export function drawBattleSprite(
  ctx: CanvasRenderingContext2D,
  enemyId: EnemyId,
  cx: number,
  cy: number,
  time: number,
  hurtTimer: number,
  spareable: boolean,
  mood = 'normal'
): void {
  const shakeX = hurtTimer > 0 ? Math.round(Math.sin(time * 60) * 3) : 0;
  const x = cx + shakeX;
  const y = cy + Math.round(Math.sin(time * 2.5) * 2);
  const flash = hurtTimer > 0 && Math.floor(hurtTimer * 20) % 2 === 0;

  if (flash) {
    ctx.globalAlpha = 0.45;
  }

  if (drawFighter(ctx, enemyId, x, y, time, hurtTimer > 0, spareable, mood)) {
    ctx.globalAlpha = 1;
    return;
  }

  switch (enemyId) {
    case 'flowey_tutorial': {
      px(ctx, x - 3, y + 8, 6, 22, '#3aa346');
      px(ctx, x - 16, y - 16, 32, 28, '#ffdf38');
      px(ctx, x - 20, y - 10, 40, 16, '#ffdf38');
      px(ctx, x - 11, y - 11, 22, 20, '#fff9e6');
      if (mood === 'wicked') {
        px(ctx, x - 7, y - 6, 4, 6, '#000');
        px(ctx, x + 3, y - 6, 4, 6, '#000');
        px(ctx, x - 8, y + 3, 16, 4, '#000');
      } else if (mood === 'hesitant') {
        px(ctx, x - 6, y - 4, 3, 3, '#000');
        px(ctx, x + 3, y - 4, 3, 3, '#000');
        px(ctx, x - 4, y + 4, 8, 2, '#444');
      } else {
        px(ctx, x - 6, y - 5, 3, 5, '#000');
        px(ctx, x + 3, y - 5, 3, 5, '#000');
        px(ctx, x - 6, y + 3, 12, 3, '#000');
      }
      break;
    }
    case 'dummy': {
      const wobble = hurtTimer > 0 ? Math.round(Math.sin(time * 50) * 3) : 0;
      px(ctx, x - 7, y + 12, 14, 20, '#0d0812');
      px(ctx, x - 5, y + 14, 10, 16, '#6b4e35');
      px(ctx, x - 16 + wobble, y - 6, 32, 22, '#0d0812');
      px(ctx, x - 14 + wobble, y - 4, 28, 18, '#d9c598');
      px(ctx, x - 12 + wobble, y - 2, 10, 6, '#ede0be');
      px(ctx, x - 12 + wobble, y - 24, 24, 20, '#0d0812');
      px(ctx, x - 10 + wobble, y - 22, 20, 16, '#e8d7ad');
      px(ctx, x - 6 + wobble, y - 16, 4, 5, '#3b2c1a');
      px(ctx, x + 2 + wobble, y - 16, 4, 5, '#3b2c1a');
      px(ctx, x - 5 + wobble, y - 9, 10, spareable ? 3 : 2, spareable ? '#5e4326' : '#3b2c1a');
      break;
    }
    case 'froggit': {
      const hop = mood === 'attacking' ? -3 : Math.round(Math.abs(Math.sin(time * 3)) * 2);
      const fy = y - hop;
      px(ctx, x - 26, fy + 12, 14, 12, '#0d0812');
      px(ctx, x + 12, fy + 12, 14, 12, '#0d0812');
      px(ctx, x - 24, fy + 14, 10, 8, '#cfd4e0');
      px(ctx, x + 14, fy + 14, 10, 8, '#cfd4e0');
      px(ctx, x - 20, fy - 8, 40, 30, '#0d0812');
      px(ctx, x - 18, fy - 6, 36, 26, spareable ? '#fffbe0' : '#f4f4f8');
      px(ctx, x - 14, fy + 10, 28, 8, '#cfd6e3');
      px(ctx, x - 16, fy - 18, 14, 14, '#0d0812');
      px(ctx, x + 2, fy - 18, 14, 14, '#0d0812');
      px(ctx, x - 14, fy - 16, 10, 10, '#ffffff');
      px(ctx, x + 4, fy - 16, 10, 10, '#ffffff');
      px(ctx, x - 10, fy - 12, 3, hurtTimer > 0 ? 5 : 3, '#111');
      px(ctx, x + 7, fy - 12, 3, hurtTimer > 0 ? 5 : 3, '#111');
      px(ctx, x - 11, fy + 4, 22, spareable ? 4 : 3, spareable ? '#7d6833' : '#6f7785');
      if (spareable) {
        px(ctx, x - 14, fy, 4, 2, '#ff99aa');
        px(ctx, x + 10, fy, 4, 2, '#ff99aa');
      }
      break;
    }
    case 'whimsun': {
      const flap = Math.round(Math.sin(time * 12) * 4);
      px(ctx, x - 28, y - 12 + flap, 20, 18, '#0d0812');
      px(ctx, x + 8, y - 12 + flap, 20, 18, '#0d0812');
      px(ctx, x - 26, y - 10 + flap, 16, 14, '#d9d0eb');
      px(ctx, x + 10, y - 10 + flap, 16, 14, '#d9d0eb');
      px(ctx, x - 12, y - 18, 24, 32, '#0d0812');
      px(ctx, x - 10, y - 16, 20, 28, spareable ? '#fff7d6' : '#f5f2fc');
      px(ctx, x - 6, y - 22, 3, 5, '#b8a9d6');
      px(ctx, x + 3, y - 22, 3, 5, '#b8a9d6');
      px(ctx, x - 5, y - 8, 3, hurtTimer > 0 ? 5 : 4, '#241c33');
      px(ctx, x + 2, y - 8, 3, hurtTimer > 0 ? 5 : 4, '#241c33');
      if (!spareable) px(ctx, x - 4, y - 3, 2, 4, '#7ab0ff');
      px(ctx, x - 4, y + 3, 8, 2, spareable ? '#5e4c2a' : '#241c33');
      break;
    }
    case 'moldsmal': {
      const squish = Math.round(Math.sin(time * 4) * 3);
      px(ctx, x - 20 - squish, y - 6 + squish, 40 + squish * 2, 28 - squish, '#0d0812');
      px(ctx, x - 18 - squish, y - 4 + squish, 36 + squish * 2, 24 - squish, spareable ? '#aef2cf' : '#8dd4b0');
      px(ctx, x - 14, y - 14 + squish, 28, 12, '#0d0812');
      px(ctx, x - 12, y - 12 + squish, 24, 10, '#c0f5dc');
      px(ctx, x - 7, y + 1, 4, 4, '#234a37');
      px(ctx, x + 3, y + 1, 4, 4, '#234a37');
      px(ctx, x - 3, y + 8, 6, 2, spareable ? '#1a4f34' : '#3a7a5a');
      break;
    }
    case 'loox': {
      const angry = mood === 'attacking' || mood === 'angry';
      px(ctx, x - 14, y - 26, 8, 12, '#0d0812');
      px(ctx, x + 6, y - 26, 8, 12, '#0d0812');
      px(ctx, x - 12, y - 24, 4, 8, '#c98e6b');
      px(ctx, x + 8, y - 24, 4, 8, '#c98e6b');
      px(ctx, x - 18, y - 18, 36, 38, '#0d0812');
      px(ctx, x - 16, y - 16, 32, 34, '#e6b89c');
      px(ctx, x - 12, y - 10, 24, 18, '#0d0812');
      px(ctx, x - 10, y - 8, 20, 14, '#ffffff');
      px(ctx, x - 4, y - 4 + (angry ? 1 : 0), 8, angry ? 6 : 8, angry ? '#b81d2c' : '#1f1512');
      px(ctx, x - 2, y - 2, 2, 2, '#ffffff');
      px(ctx, x - 8, y + 10, 16, 3, spareable ? '#4a3629' : '#1f1512');
      break;
    }
    case 'vegetoid': {
      px(ctx, x - 12, y - 30, 10, 14, '#0d0812');
      px(ctx, x + 2, y - 30, 10, 14, '#0d0812');
      px(ctx, x - 10, y - 28, 6, 10, '#44b855');
      px(ctx, x + 4, y - 28, 6, 10, '#44b855');
      px(ctx, x - 16, y - 20, 32, 40, '#0d0812');
      px(ctx, x - 14, y - 18, 28, 36, '#f29a38');
      px(ctx, x - 12, y - 16, 10, 30, '#ffb85c');
      px(ctx, x - 8, y - 8, 4, 4, '#2b1908');
      px(ctx, x + 4, y - 8, 4, 4, '#2b1908');
      px(ctx, x - 7, y + 3, 14, spareable ? 5 : 4, '#2b1908');
      px(ctx, x - 5, y + 4, 10, 2, '#ffffff');
      break;
    }
    case 'napstablook': {
      px(ctx, x - 18, y - 24, 36, 48, '#0d0812');
      px(ctx, x - 16, y - 22, 32, 42, '#f2f2fa');
      px(ctx, x - 16, y + 19, 8, 6, '#f2f2fa');
      px(ctx, x - 4, y + 19, 8, 6, '#f2f2fa');
      px(ctx, x + 8, y + 19, 8, 6, '#f2f2fa');
      px(ctx, x - 8, y - 8, 4, 5, '#191624');
      px(ctx, x + 4, y - 8, 4, 5, '#191624');
      px(ctx, x - 7, y - 2, 2, spareable ? 6 : 16, '#75afff');
      px(ctx, x + 5, y - 2, 2, spareable ? 6 : 16, '#75afff');
      if (spareable) {
        px(ctx, x - 14, y - 28, 28, 6, '#0d0812');
        px(ctx, x - 12, y - 26, 24, 4, '#3d344f');
        px(ctx, x - 10, y - 40, 20, 14, '#0d0812');
        px(ctx, x - 8, y - 38, 16, 12, '#4d4163');
        px(ctx, x - 8, y - 29, 16, 3, '#ffe44d');
      }
      break;
    }
    case 'toriel_boss': {
      // Fallback kept rich & outlined
      px(ctx, x - 26, y - 26, 8, 26, '#e8e3f0');
      px(ctx, x + 18, y - 26, 8, 26, '#e8e3f0');
      px(ctx, x - 18, y - 32, 36, 26, '#ffffff');
      px(ctx, x - 24, y - 6, 48, 36, '#5b2a82');
      break;
    }
    case 'snowdrake': {
      const flap = Math.round(Math.sin(time * 5) * 2);
      px(ctx, x - 28, y - 6 + flap, 12, 18, '#0d0812');
      px(ctx, x + 16, y - 6 - flap, 12, 18, '#0d0812');
      px(ctx, x - 26, y - 4 + flap, 10, 14, '#b8dcf5');
      px(ctx, x + 16, y - 4 - flap, 10, 14, '#b8dcf5');
      px(ctx, x - 20, y - 12, 40, 34, '#0d0812');
      px(ctx, x - 18, y - 10, 36, 30, '#e6f4ff');
      px(ctx, x - 10, y - 22, 20, 14, '#0d0812');
      px(ctx, x - 8, y - 20, 16, 12, '#ffffff');
      px(ctx, x - 5, y - 16, 4, 4, '#1a2736');
      px(ctx, x + 2, y - 16, 4, 4, '#1a2736');
      px(ctx, x - 5, y - 10, 10, 4, '#ffaa33');
      if (spareable) px(ctx, x - 10, y - 12, 4, 2, '#ff88aa');
      break;
    }
    case 'icecap':
    case 'chilldrake': {
      const capColor = enemyId === 'chilldrake' ? '#6ccaff' : '#d6f2ff';
      px(ctx, x - 16, y - 4, 32, 28, '#0d0812');
      px(ctx, x - 14, y - 2, 28, 24, '#c4d8f2');
      px(ctx, x - 22, y - 18, 44, 16, '#0d0812');
      px(ctx, x - 20, y - 16, 40, 13, capColor);
      px(ctx, x - 10, y - 32, 20, 16, '#0d0812');
      px(ctx, x - 8, y - 30, 16, 14, capColor);
      px(ctx, x - 2, y - 26, 4, 8, '#ffffff');
      if (enemyId === 'chilldrake') {
        px(ctx, x - 10, y + 2, 20, 5, '#111118'); // sunglasses
        px(ctx, x - 8, y + 3, 5, 2, '#5cf2ff');
      } else {
        px(ctx, x - 7, y + 4, 4, 4, '#24344d');
        px(ctx, x + 3, y + 4, 4, 4, '#24344d');
      }
      px(ctx, x - 5, y + 12, 10, 2, spareable ? '#2c7cc4' : '#24344d');
      break;
    }
    case 'doggo': {
      px(ctx, x - 20, y - 8, 40, 36, '#0d0812');
      px(ctx, x - 18, y - 6, 36, 32, '#415f96');
      px(ctx, x - 14, y + 2, 28, 12, '#2d4570');
      px(ctx, x - 14, y - 36, 8, 10, '#0d0812');
      px(ctx, x + 6, y - 36, 8, 10, '#0d0812');
      px(ctx, x - 12, y - 34, 5, 8, '#e3e8f2');
      px(ctx, x + 7, y - 34, 5, 8, '#e3e8f2');
      px(ctx, x - 16, y - 28, 32, 24, '#0d0812');
      px(ctx, x - 14, y - 26, 28, 21, '#ffffff');
      px(ctx, x - 13, y - 20, 26, 6, '#181521');
      px(ctx, x - 11, y - 19, 8, 2, '#5c6b85');
      px(ctx, x - 3, y - 10, 6, 3, '#222');
      if (mood === 'attacking') {
        px(ctx, x - 30, y - 14, 4, 32, '#38b6ff');
        px(ctx, x - 33, y - 16, 10, 4, '#ffffff');
      }
      break;
    }
    case 'lesser_dog': {
      const neckExtra =
        mood === 'pet_1' ? 8 : mood === 'pet_2' ? 18 : mood === 'pet_3' ? 30 : 0;
      px(ctx, x - 18, y - 6, 36, 32, '#0d0812');
      px(ctx, x - 16, y - 4, 32, 28, '#95a9c9');
      px(ctx, x - 8, y - 12 - neckExtra, 16, 12 + neckExtra, '#0d0812');
      px(ctx, x - 6, y - 12 - neckExtra, 12, 11 + neckExtra, '#ffffff');
      px(ctx, x - 14, y - 30 - neckExtra, 28, 22, '#0d0812');
      px(ctx, x - 12, y - 28 - neckExtra, 24, 18, '#ffffff');
      px(ctx, x - 6, y - 22 - neckExtra, 3, 3, '#1f1c26');
      px(ctx, x + 3, y - 22 - neckExtra, 3, 3, '#1f1c26');
      px(ctx, x - 3, y - 16 - neckExtra, 6, 4, '#ff6688');
      break;
    }
    case 'dogamy_dogaressa': {
      const bob = Math.round(Math.sin(time * 3) * 1.5);
      // Axes
      px(ctx, x - 39, y - 19 + bob, 5, 34, '#0d0812');
      px(ctx, x - 38, y - 18 + bob, 3, 32, '#8b6240');
      px(ctx, x - 45, y - 23 + bob, 12, 14, '#0d0812');
      px(ctx, x - 44, y - 22 + bob, 10, 12, '#dce4f2');
      px(ctx, x + 34, y - 19 - bob, 5, 34, '#0d0812');
      px(ctx, x + 35, y - 18 - bob, 3, 32, '#8b6240');
      px(ctx, x + 33, y - 23 - bob, 12, 14, '#0d0812');
      px(ctx, x + 34, y - 22 - bob, 10, 12, '#dce4f2');
      // Dogaressa
      px(ctx, x - 32, y - 18, 28, 38, '#0d0812');
      px(ctx, x - 30, y - 16, 24, 34, '#cc6885');
      px(ctx, x - 28, y - 28, 20, 18, '#0d0812');
      px(ctx, x - 26, y - 26, 16, 14, '#ffffff');
      px(ctx, x - 22, y - 21, 3, 3, '#1a1721');
      px(ctx, x - 15, y - 21, 3, 3, '#1a1721');
      px(ctx, x - 19, y - 16, 4, 2, '#1a1721');
      // Dogamy
      px(ctx, x + 4, y - 18, 28, 38, '#0d0812');
      px(ctx, x + 6, y - 16, 24, 34, '#5c78ad');
      px(ctx, x + 8, y - 28, 20, 18, '#0d0812');
      px(ctx, x + 10, y - 26, 16, 14, '#ffffff');
      px(ctx, x + 14, y - 21, 3, 3, '#1a1721');
      px(ctx, x + 21, y - 21, 3, 3, '#1a1721');
      px(ctx, x + 17, y - 16, 4, 2, '#1a1721');
      if (spareable) px(ctx, x - 4, y - 28 + bob, 8, 6, '#ff6699');
      break;
    }
    case 'greater_dog': {
      px(ctx, x - 30, y - 14, 60, 44, '#0d0812');
      px(ctx, x - 28, y - 12, 56, 40, '#c7d3e6');
      px(ctx, x - 22, y - 6, 44, 26, '#e3ecfa');
      px(ctx, x - 16, y - 30, 32, 24, '#0d0812');
      px(ctx, x - 14, y - 28, 28, 20, '#ffffff');
      px(ctx, x - 7, y - 22, 4, 4, '#222');
      px(ctx, x + 3, y - 22, 4, 4, '#222');
      px(ctx, x - 3, y - 15, 6, spareable ? 6 : 4, '#ff6b85');
      break;
    }
    case 'zack_boss': {
      // Fallback
      px(ctx, x - 16, y - 10, 32, 8, '#e84338');
      px(ctx, x - 18, y - 2, 36, 26, '#e6eaf2');
      break;
    }
    case 'aaron': {
      const flex = Math.round(Math.sin(time * 5) * 2);
      px(ctx, x - 28, y - 14 - flex, 14, 16, '#0d0812');
      px(ctx, x + 14, y - 14 - flex, 14, 16, '#0d0812');
      px(ctx, x - 26, y - 12 - flex, 12, 12, '#7db2e3');
      px(ctx, x + 14, y - 12 - flex, 12, 12, '#7db2e3');
      px(ctx, x - 16, y - 20, 32, 42, '#0d0812');
      px(ctx, x - 14, y - 18, 28, 38, '#a6d0f5');
      px(ctx, x - 14, y - 30, 28, 16, '#0d0812');
      px(ctx, x - 12, y - 28, 24, 12, '#cce6ff');
      px(ctx, x - 6, y - 22, 3, 3, '#1a2736');
      px(ctx, x + 3, y - 22, 4, 2, '#1a2736');
      px(ctx, x - 5, y - 16, 10, 2, '#2d5c8f');
      break;
    }
    case 'woshua': {
      px(ctx, x - 20, y - 12, 40, 32, '#0d0812');
      px(ctx, x - 18, y - 10, 36, 28, '#eaf8ff');
      px(ctx, x - 14, y - 20, 28, 12, '#0d0812');
      px(ctx, x - 12, y - 18, 24, 10, '#8fe3ff');
      px(ctx, x - 8, y - 28, 14, 10, '#0d0812');
      px(ctx, x - 6, y - 26, 10, 8, '#ffe44d'); // duck
      px(ctx, x - 7, y + 2, 4, 4, '#1c3b52');
      px(ctx, x + 3, y + 2, 4, 4, '#1c3b52');
      if (spareable) px(ctx, x - 10, y - 8, 4, 4, '#ffffff');
      break;
    }
    case 'moldbygg': {
      const wob = Math.round(Math.sin(time * 5) * 3);
      px(ctx, x - 20 - wob, y, 40 + wob * 2, 24, '#0d0812');
      px(ctx, x - 18 - wob, y + 2, 36 + wob * 2, 20, '#5fd6b5');
      px(ctx, x - 16 + wob, y - 16, 32 - wob * 2, 22, '#0d0812');
      px(ctx, x - 14 + wob, y - 14, 28 - wob * 2, 18, '#85f2d4');
      px(ctx, x - 6, y - 6, 4, 4, '#17473a');
      px(ctx, x + 2, y - 6, 4, 4, '#17473a');
      break;
    }
    case 'shyren': {
      const bob = Math.round(Math.sin(time * 4) * 2);
      px(ctx, x - 24, y - 8 + bob, 10, 16, '#0d0812');
      px(ctx, x + 14, y - 8 - bob, 10, 16, '#0d0812');
      px(ctx, x - 22, y - 6 + bob, 8, 12, '#62b3db');
      px(ctx, x + 14, y - 6 - bob, 8, 12, '#62b3db');
      px(ctx, x - 16, y - 22, 32, 46, '#0d0812');
      px(ctx, x - 14, y - 20, 28, 26, '#90d5f5');
      px(ctx, x - 12, y + 6, 24, 16, '#5496ba');
      px(ctx, x - 6, y - 12, 3, 4, '#1d2d45');
      px(ctx, x + 3, y - 12, 3, 4, '#1d2d45');
      if (spareable) {
        px(ctx, x + 18, y - 26 + bob, 4, 6, '#ffe44d');
      }
      break;
    }
    case 'mad_dummy': {
      const shake = mood === 'attacking' ? Math.round(Math.sin(time * 35) * 2) : 0;
      px(ctx, x - 10, y + 12, 20, 20, '#0d0812');
      px(ctx, x - 8, y + 14, 16, 16, '#6b4e35');
      px(ctx, x - 20 + shake, y - 6, 40, 24, '#0d0812');
      px(ctx, x - 18 + shake, y - 4, 36, 20, '#e3be86');
      px(ctx, x - 14 + shake, y - 26, 28, 24, '#0d0812');
      px(ctx, x - 12 + shake, y - 24, 24, 20, '#f2d5a0');
      px(ctx, x - 9 + shake, y - 17, 6, 5, '#c91c2b');
      px(ctx, x + 3 + shake, y - 17, 6, 5, '#c91c2b');
      px(ctx, x - 8 + shake, y - 8, 16, 5, '#3b2416');
      px(ctx, x - 6 + shake, y - 7, 12, 2, '#ffffff');
      break;
    }
    case 'undyne_boss': {
      px(ctx, x - 12, y - 36, 24, 10, '#e33b3b');
      px(ctx, x - 11, y - 28, 22, 18, '#4ea6db');
      px(ctx, x - 20, y - 10, 40, 32, '#7892b5');
      break;
    }
    case 'vulkin': {
      const steam = Math.round(Math.sin(time * 6) * 2);
      px(ctx, x - 20, y - 8, 40, 32, '#0d0812');
      px(ctx, x - 18, y - 6, 36, 28, '#cf6b4e');
      px(ctx, x - 14, y - 18, 28, 14, '#0d0812');
      px(ctx, x - 12, y - 16, 24, 12, '#ff8833');
      px(ctx, x - 6, y - 24 - Math.abs(steam), 12, 6, '#ffe44d');
      px(ctx, x - 7, y + 2, 4, 4, '#24120c');
      px(ctx, x + 3, y + 2, 4, 4, '#24120c');
      px(ctx, x - 5, y + 10, 10, spareable ? 3 : 2, '#24120c');
      if (spareable) { px(ctx, x - 11, y + 6, 4, 2, '#ff88aa'); px(ctx, x + 7, y + 6, 4, 2, '#ff88aa'); }
      break;
    }
    case 'tsunderplane': {
      const sway = Math.round(Math.sin(time * 5) * 2);
      px(ctx, x - 30, y - 6 + sway, 60, 14, '#0d0812');
      px(ctx, x - 28, y - 4 + sway, 56, 10, '#d8e6f8');
      px(ctx, x - 14, y - 18 + sway, 28, 28, '#0d0812');
      px(ctx, x - 12, y - 16 + sway, 24, 24, '#f5f8fc');
      px(ctx, x - 6, y - 10 + sway, 3, 3, '#1f2b3d');
      px(ctx, x + 3, y - 10 + sway, 3, 3, '#1f2b3d');
      px(ctx, x - 10, y - 5 + sway, 5, 2, '#ff7b9c');
      px(ctx, x + 5, y - 5 + sway, 5, 2, '#ff7b9c');
      break;
    }
    case 'pyrope': {
      const flick = Math.sin(time * 12) > 0 ? '#ffe44d' : '#ff7722';
      px(ctx, x - 18, y - 20, 36, 40, '#0d0812');
      px(ctx, x - 16, y - 18, 32, 36, '#e89643');
      px(ctx, x - 10, y - 28, 20, 12, '#0d0812');
      px(ctx, x - 8, y - 26, 16, 10, flick);
      px(ctx, x - 7, y - 6, 5, 5, '#1e1008');
      px(ctx, x + 2, y - 6, 5, 5, '#1e1008');
      px(ctx, x - 8, y + 5, 16, 4, '#1e1008');
      px(ctx, x - 6, y + 6, 12, 2, '#ffdf38');
      break;
    }
    case 'royal_guards': {
      px(ctx, x - 36, y - 18, 30, 42, '#0d0812');
      px(ctx, x + 6, y - 18, 30, 42, '#0d0812');
      px(ctx, x - 34, y - 16, 26, 38, '#9db0cc');
      px(ctx, x + 8, y - 16, 26, 38, '#b4c5e0');
      px(ctx, x - 28, y - 28, 14, 12, '#0d0812');
      px(ctx, x + 14, y - 28, 14, 12, '#0d0812');
      px(ctx, x - 26, y - 26, 10, 10, '#e33b3b');
      px(ctx, x + 16, y - 26, 10, 10, '#44b8ff');
      px(ctx, x - 28, y - 10, 14, 4, '#161b26');
      px(ctx, x + 14, y - 10, 14, 4, '#161b26');
      if (spareable) px(ctx, x - 5, y - 24, 10, 8, '#ff6699');
      break;
    }
    case 'muffet_boss': {
      // True Muffet remake: curved silhouette, round head, sculpted buns with crimson bows,
      // 5 spider eyes, 6 slender articulated arms holding a pouring teapot & cup, flared skirt!
      const sip = Math.sin(time * 3.2) * 2.5;
      const blink = Math.sin(time * 1.4) > 0.96;
      ctx.save();
      // Subtle ambient web halo
      ctx.strokeStyle = 'rgba(216,183,237,0.16)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + Math.cos(a) * 44, y - 6 + Math.sin(a) * 38); ctx.stroke();
      }
      // 6 slender articulated legs & pointed boots
      for (const side of [-1, 1]) {
        ctx.strokeStyle = '#0d0812'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + side * 6, y + 14);
        ctx.lineTo(x + side * 10, y + 28);
        ctx.stroke();
        ctx.strokeStyle = '#d8b7ed'; ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#4f1b3d';
        fillEllipseSafe(ctx, x + side * 11, y + 29, 4.5, 2.5);
      }
      // 6 delicate curved arms (left/right upper, mid, lower)
      const armPairs: Array<[number, number, number, number, number]> = [
        [-10, -2, -26, -14 + sip, -33], // upper left holding teapot
        [10, -2, 26, -10 - sip, 34],   // upper right holding teacup
        [-12, 2, -30, 2 - sip * 0.6, -34], // mid left
        [12, 2, 30, 2 + sip * 0.6, 34],    // mid right
        [-11, 6, -24, 14 + sip * 0.5, -26], // lower left
        [11, 6, 24, 14 - sip * 0.5, 26],    // lower right
      ];
      for (const [x1, y1, mx, my, x2] of armPairs) {
        ctx.strokeStyle = '#0d0812'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + x1, y + y1); quadCurveSafe(ctx, x + mx, y + my - 6, x + x2, y + my); ctx.stroke();
        ctx.strokeStyle = '#e5c9f7'; ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      // Teapot (left hand) & teacup + rising steam (right hand)
      ctx.fillStyle = '#ff6699';
      fillEllipseSafe(ctx, x - 33, y - 16 + sip, 6, 4.5, -0.2);
      ctx.strokeStyle = '#0d0812'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#ffe4ef';
      ctx.beginPath(); ctx.arc(x + 34, y - 11 - sip, 4, 0, Math.PI); ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(x + 32 + Math.round(Math.sin(time * 5)), y - 20 - sip, 2, 4);
      // Flared ruffled burgundy skirt + scalloped lace hem
      ctx.fillStyle = '#0d0812';
      ctx.beginPath();
      ctx.moveTo(x - 9, y + 4);
      ctx.lineTo(x + 9, y + 4);
      quadCurveSafe(ctx, x + 22, y + 12, x + 20, y + 22);
      quadCurveSafe(ctx, x, y + 26, x - 20, y + 22);
      quadCurveSafe(ctx, x - 22, y + 12, x - 9, y + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8b2957';
      ctx.beginPath();
      ctx.moveTo(x - 7, y + 5);
      ctx.lineTo(x + 7, y + 5);
      quadCurveSafe(ctx, x + 19, y + 12, x + 17, y + 20);
      quadCurveSafe(ctx, x, y + 24, x - 17, y + 20);
      quadCurveSafe(ctx, x - 19, y + 12, x - 7, y + 5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffe6f2'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = -15; i <= 15; i += 6) {
        ctx.arc(x + i, y + 20, 3, 0, Math.PI);
      }
      ctx.stroke();
      // Puff blouse torso & waist ribbon
      ctx.fillStyle = '#0d0812';
      fillEllipseSafe(ctx, x, y, 10, 8);
      ctx.fillStyle = '#f8e6f4';
      fillEllipseSafe(ctx, x, y, 8.5, 6.5);
      px(ctx, x - 6, y + 4, 12, 3, '#ff4d7d');
      // Sculpted side hair buns & bright crimson bows
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#0d0812';
        ctx.beginPath(); ctx.arc(x + side * 16, y - 24, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#331c42';
        ctx.beginPath(); ctx.arc(x + side * 16, y - 24, 6.2, 0, Math.PI * 2); ctx.fill();
        // Bow
        ctx.fillStyle = '#ff4d7d';
        ctx.beginPath();
        ctx.moveTo(x + side * 12, y - 29);
        ctx.lineTo(x + side * 20, y - 34);
        ctx.lineTo(x + side * 20, y - 24);
        ctx.closePath(); ctx.fill();
      }
      // Rounded lavender head + dark bangs
      ctx.fillStyle = '#0d0812';
      fillEllipseSafe(ctx, x, y - 19, 15.5, 13.5);
      ctx.fillStyle = '#e8cdf9';
      fillEllipseSafe(ctx, x, y - 19, 13.8, 11.8);
      ctx.fillStyle = '#331c42';
      ctx.beginPath(); ctx.arc(x, y - 22, 13.2, Math.PI, Math.PI * 2); ctx.fill();
      // 5 expressive spider eyes
      if (!blink) {
        const eyePts = [[-6.5, -17, 2.5], [6.5, -17, 2.5], [-2.5, -21, 1.8], [2.5, -21, 1.8], [0, -23.5, 1.5]];
        for (const [ex, ey, er] of eyePts) {
          ctx.fillStyle = '#190e26';
          ctx.beginPath(); ctx.arc(x + ex, y + ey, er, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(x + ex - 1), Math.round(y + ey - 1), 1, 1);
        }
      } else {
        px(ctx, x - 9, y - 17, 5, 1, '#190e26');
        px(ctx, x + 4, y - 17, 5, 1, '#190e26');
      }
      // Rosy blush & sly smile
      ctx.fillStyle = 'rgba(255,102,153,0.45)';
      ctx.fillRect(x - 11, y - 13, 3, 2);
      ctx.fillRect(x + 8, y - 13, 3, 2);
      ctx.strokeStyle = spareable ? '#ff4d88' : '#3d1533';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y - 14, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'final_froggit': {
      px(ctx, x - 22, y - 10, 44, 32, '#0d0812');
      px(ctx, x - 20, y - 8, 40, 28, '#f5f8ff');
      px(ctx, x - 16, y - 22, 14, 16, '#0d0812');
      px(ctx, x + 2, y - 22, 14, 16, '#0d0812');
      px(ctx, x - 14, y - 20, 10, 12, '#e6eef8');
      px(ctx, x + 4, y - 20, 10, 12, '#e6eef8');
      px(ctx, x - 10, y - 15, 4, 4, '#152033');
      px(ctx, x + 6, y - 15, 4, 4, '#152033');
      px(ctx, x - 10, y + 10, 20, 3, '#44b8ff');
      break;
    }
    case 'knight_knight': {
      px(ctx, x - 24, y - 20, 48, 46, '#0d0812');
      px(ctx, x - 22, y - 18, 44, 42, '#cfd8eb');
      px(ctx, x - 16, y - 34, 32, 20, '#0d0812');
      px(ctx, x - 14, y - 32, 28, 16, '#899ec2');
      px(ctx, x + 16, y - 24, 16, 16, '#0d0812');
      px(ctx, x + 18, y - 22, 12, 12, '#ffe44d'); // sun mace
      px(ctx, x - 8, y - 22, 16, 4, '#1f283b');
      if (spareable) px(ctx, x + 4, y - 28, 6, 4, '#85f4ff');
      break;
    }
    case 'madjick': {
      const orbY = Math.round(Math.sin(time * 6) * 4);
      px(ctx, x - 18, y - 26, 36, 48, '#0d0812');
      px(ctx, x - 16, y - 24, 32, 44, '#36265c');
      px(ctx, x - 10, y - 16, 20, 14, '#1c1333');
      px(ctx, x - 6, y - 11, 4, 4, '#5cf2ff');
      px(ctx, x + 2, y - 11, 4, 4, '#5cf2ff');
      px(ctx, x + 18, y - 20 + orbY, 14, 14, '#0d0812');
      px(ctx, x + 20, y - 18 + orbY, 10, 10, '#ffe44d');
      break;
    }
    case 'mettaton_boss': {
      const sway = Math.round(Math.sin(time * 5.2) * 2.5);
      const heartPulse = Math.sin(time * 8) > 0 ? 1 : 0;
      const missingLimbs = mood === 'limbs_off';
      ctx.fillStyle = 'rgba(255, 102, 178, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y - 6, 36 + heartPulse * 3, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, x - 16, y - 36 + sway, 32, 18, '#191724');
      px(ctx, x - 12, y - 26 + sway, 24, 16, '#f7f7fc');
      px(ctx, x - 12, y - 28 + sway, 10, 12, '#191724');
      px(ctx, x + 3, y - 20 + sway, 4, 4, spareable ? '#ffe44d' : '#ff66b2');
      px(ctx, x - 26, y - 10, 52, 14, '#ff66b2');
      px(ctx, x - 14, y - 8, 28, 22, '#242038');
      px(ctx, x - 5 - heartPulse, y - 2 - heartPulse, 10 + heartPulse * 2, 9 + heartPulse * 2, spareable ? '#ffe44d' : '#ff66b2');
      if (!missingLimbs) {
        px(ctx, x - 34, y - 2 - sway, 10, 16, '#e8eaf2');
        px(ctx, x + 24, y - 24 + sway, 10, 20, '#e8eaf2');
        px(ctx, x - 12, y + 14, 9, 18, '#191724');
        px(ctx, x + 3, y + 14, 9, 18, '#191724');
        px(ctx, x - 12, y + 27, 9, 4, '#ff66b2');
        px(ctx, x + 3, y + 27, 9, 4, '#ff66b2');
      } else {
        px(ctx, x - 18, y - 2, 4, 6, '#ffe44d');
        px(ctx, x + 14, y - 2, 4, 6, '#ffe44d');
        px(ctx, x - 10, y + 14, 6, 4, '#9ea4b8');
        px(ctx, x + 4, y + 14, 6, 4, '#9ea4b8');
      }
      break;
    }
    case 'mettaton_neo': {
      const hover = Math.round(Math.sin(time * 3.8) * 1.5);
      const pulse = Math.sin(time * 6) > 0 ? 1 : 0;
      ctx.fillStyle = 'rgba(255, 46, 99, 0.14)';
      ctx.beginPath();
      ctx.arc(x, y - 4 + hover, 34 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      // Asas metálicas pontiagudas
      px(ctx, x - 44, y - 24 + hover, 26, 8, '#191420');
      px(ctx, x - 38, y - 16 + hover, 20, 6, '#331c2e');
      px(ctx, x - 42, y - 22 + hover, 20, 2, '#ff2e63');
      px(ctx, x + 18, y - 24 + hover, 26, 8, '#191420');
      px(ctx, x + 18, y - 16 + hover, 20, 6, '#331c2e');
      px(ctx, x + 22, y - 22 + hover, 20, 2, '#ff2e63');
      // Cabelo / cabeça
      px(ctx, x - 14, y - 34 + hover, 28, 16, '#14111d');
      px(ctx, x - 10, y - 26 + hover, 20, 14, '#e6e4ee');
      px(ctx, x - 10, y - 28 + hover, 10, 11, '#14111d');
      px(ctx, x + 2, y - 20 + hover, 4, 3, '#ff2e63');
      // Ombreiras e torso
      px(ctx, x - 24, y - 12 + hover, 48, 12, '#ff2e63');
      px(ctx, x - 22, y - 10 + hover, 44, 8, '#1f1928');
      px(ctx, x - 13, y - 6 + hover, 26, 20, '#14111d');
      // Núcleo em coração carmesim
      px(ctx, x - 4 - pulse, y - 1 + hover - pulse, 8 + pulse * 2, 7 + pulse * 2, '#ff2e63');
      // Canhão de braço e pernas blindadas
      px(ctx, x - 34, y - 4 + hover, 12, 16, '#231c2d');
      px(ctx, x - 36, y + 6 + hover, 6, 6, '#ff2e63');
      px(ctx, x + 22, y - 2 + hover, 10, 18, '#231c2d');
      px(ctx, x - 11, y + 14 + hover, 8, 18, '#14111d');
      px(ctx, x + 3, y + 14 + hover, 8, 18, '#14111d');
      px(ctx, x - 12, y + 27 + hover, 9, 4, '#ff2e63');
      px(ctx, x + 3, y + 27 + hover, 9, 4, '#ff2e63');
      break;
    }
    case 'amalgamate_endogeny': {
      const melt = Math.round(Math.sin(time * 6) * 2);
      px(ctx, x - 26, y - 16 + melt, 52, 34, '#0d0812');
      px(ctx, x - 24, y - 14 + melt, 48, 30, '#e8eeff');
      px(ctx, x - 16, y - 30 - melt, 32, 22, '#0d0812');
      px(ctx, x - 14, y - 28 - melt, 28, 18, '#ffffff');
      px(ctx, x - 8, y - 22 - melt, 4, 5, '#191d2b');
      px(ctx, x + 4, y - 22 - melt, 4, 5, '#191d2b');
      px(ctx, x - 20, y + 14, 10, 12, '#cfd8f0');
      px(ctx, x + 10, y + 14, 10, 12, '#cfd8f0');
      break;
    }
    case 'blue_boss': {
      const dodgeOffset = mood === 'hurt' ? 22 : Math.round(Math.sin(time * 4) * 2);
      const bx = x + dodgeOffset;
      const wag = Math.round(Math.sin(time * 5) * 3);
      // Wolf tail & ears with inner fur
      px(ctx, bx + 16, y + 6 + wag, 12, 7, '#3f5a87');
      px(ctx, bx + 25, y + 6 + wag, 4, 4, '#dce9fc');
      px(ctx, bx - 13, y - 36, 7, 10, '#3f5a87');
      px(ctx, bx - 11, y - 33, 3, 5, '#b8d0f2');
      px(ctx, bx + 6, y - 36, 7, 10, '#3f5a87');
      px(ctx, bx + 8, y - 33, 3, 5, '#b8d0f2');
      // Human head + messy dark hair
      px(ctx, bx - 12, y - 28, 24, 9, '#1f2b45');
      px(ctx, bx - 11, y - 23, 22, 16, '#f4dcc7');
      // Sans-style dark eye sockets + glowing cyan/gold half-human half-monster soul!
      px(ctx, bx - 8, y - 19, 6, 5, '#101421');
      px(ctx, bx + 2, y - 19, 6, 5, '#101421');
      if (mood !== 'spared') {
        px(ctx, bx - 6, y - 18, 3, 3, mood === 'tired' ? '#70c4ff' : '#38b6ff');
        px(ctx, bx + 4, y - 18, 3, 3, '#ffe44d');
      }
      px(ctx, bx - 4, y - 11, 8, 2, '#1f2330');
      // Signature blue hoodie + white fur collar
      px(ctx, bx - 18, y - 7, 36, 25, '#24478f');
      px(ctx, bx - 11, y - 7, 22, 6, '#edf4ff');
      // Spectral glowing half-soul sword aura when fighting
      if (mood !== 'spared') {
        px(ctx, bx - 32, y - 20, 4, 28, '#5cf2ff');
        px(ctx, bx - 35, y + 6, 10, 3, '#ffe44d');
        px(ctx, bx - 32, y + 9, 4, 6, '#e8eefc');
      }
      break;
    }
    case 'froggit_whimsun': {
      if (mood !== 'only_b') drawBattleSprite(ctx, 'froggit', mood === 'only_a' ? x : x - 28, y + 2, time, hurtTimer, spareable, mood);
      if (mood !== 'only_a') drawBattleSprite(ctx, 'whimsun', mood === 'only_b' ? x : x + 28, y - 4, time, hurtTimer, spareable, mood);
      break;
    }
    case 'snowdrake_icecap': {
      if (mood !== 'only_b') drawBattleSprite(ctx, 'snowdrake', mood === 'only_a' ? x : x - 28, y + 2, time, hurtTimer, spareable, mood);
      if (mood !== 'only_a') drawBattleSprite(ctx, 'icecap', mood === 'only_b' ? x : x + 28, y + 2, time, hurtTimer, spareable, mood);
      break;
    }
    case 'aaron_woshua': {
      if (mood !== 'only_b') drawBattleSprite(ctx, 'aaron', mood === 'only_a' ? x : x - 28, y, time, hurtTimer, spareable, mood);
      if (mood !== 'only_a') drawBattleSprite(ctx, 'woshua', mood === 'only_b' ? x : x + 28, y + 4, time, hurtTimer, spareable, mood);
      break;
    }
    case 'vulkin_tsunderplane': {
      if (mood !== 'only_b') drawBattleSprite(ctx, 'vulkin', mood === 'only_a' ? x : x - 28, y + 6, time, hurtTimer, spareable, mood);
      if (mood !== 'only_a') drawBattleSprite(ctx, 'tsunderplane', mood === 'only_b' ? x : x + 28, y - 4, time, hurtTimer, spareable, mood);
      break;
    }
    case 'asgore_boss': {
      const sway = Math.round(Math.sin(time * 2.5) * 1.5);
      // Tall Royal Cloak, Golden Crown, Horns & Crimson Trident!
      px(ctx, x - 28, y - 14 + sway, 56, 44, '#592373');
      px(ctx, x - 16, y - 36 + sway, 32, 8, '#ffe44d'); // Crown
      px(ctx, x - 24, y - 32 + sway, 8, 12, '#f5e8d3'); // Horns
      px(ctx, x + 16, y - 32 + sway, 8, 12, '#f5e8d3');
      px(ctx, x - 18, y - 28 + sway, 36, 22, '#ffdf78'); // Golden mane
      px(ctx, x - 12, y - 24 + sway, 24, 16, '#fff8ed');
      px(ctx, x - 7, y - 18 + sway, 4, 3, '#222');
      px(ctx, x + 3, y - 18 + sway, 4, 3, '#222');
      px(ctx, x - 14, y - 8 + sway, 28, 24, '#929db8'); // Breastplate
      // Red Trident
      px(ctx, x + 28, y - 38, 4, 70, '#ff2a3c');
      px(ctx, x + 22, y - 42, 16, 4, '#ff2a3c');
      px(ctx, x + 22, y - 50, 3, 8, '#ff2a3c');
      px(ctx, x + 29, y - 52, 3, 10, '#ff2a3c');
      px(ctx, x + 35, y - 50, 3, 8, '#ff2a3c');
      break;
    }
    case 'omega_flowey_boss': {
      // Biomechanical TV-Monitor Nightmare
      const pulse = Math.round(Math.sin(time * 8) * 2);
      px(ctx, x - 48, y - 36, 96, 62, '#243022');
      px(ctx, x - 62, y - 24 + pulse, 16, 44, '#471a26'); // Vine arms
      px(ctx, x + 46, y - 24 - pulse, 16, 44, '#471a26');
      px(ctx, x - 24, y - 30, 48, 28, '#101218'); // CRT screen
      px(ctx, x - 16, y - 22, 10, 10, '#ff2a3c');
      px(ctx, x + 6, y - 22, 10, 10, '#ff2a3c');
      px(ctx, x - 20, y + 4, 40, 20, '#b5283a'); // Jaws
      px(ctx, x - 16, y + 6, 6, 8, '#ffffff');
      px(ctx, x + 10, y + 6, 6, 8, '#ffffff');
      break;
    }
    case 'asriel_boss': {
      const floatY = Math.round(Math.sin(time * 3.2) * 3);
      const ay = y + floatY;
      const hue = Math.floor((time * 130) % 360);

      if (mood === 'saved') {
        // Redeemed young Asriel silhouette with soft golden halo & tears
        ctx.fillStyle = 'rgba(255, 232, 130, 0.22)';
        ctx.beginPath();
        ctx.arc(x, ay - 6, 26, 0, Math.PI * 2);
        ctx.fill();
        px(ctx, x - 14, ay - 22, 5, 16, '#e8ecf8'); // Droopy ears
        px(ctx, x + 9, ay - 22, 5, 16, '#e8ecf8');
        px(ctx, x - 10, ay - 24, 20, 17, '#ffffff'); // Head
        px(ctx, x - 6, ay - 16, 3, 2, '#1b1128'); // Gentle closed eyes
        px(ctx, x + 3, ay - 16, 3, 2, '#1b1128');
        px(ctx, x - 6, ay - 13, 2, 4, '#87bfff'); // Shimmering tears
        px(ctx, x + 4, ay - 13, 2, 4, '#87bfff');
        px(ctx, x - 10, ay - 7, 20, 22, '#2d7a47'); // Green sweater
        px(ctx, x - 10, ay + 1, 20, 5, '#f2d94e'); // Yellow stripe
        px(ctx, x - 7, ay + 15, 5, 8, '#3f2e22');
        px(ctx, x + 2, ay + 15, 5, 8, '#3f2e22');
        break;
      }

      if (mood === 'angel') {
        // PHASE 2 & 3: ANGEL OF DEATH — Massive geometric prismatic wings + radiant halo + floating gauntlets + glowing core!
        const wingBeat = Math.round(Math.sin(time * 4.5) * 5);
        // Layered prismatic cosmic aura behind Angel
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = `hsla(${(hue + r * 65) % 360}, 95%, 65%, ${0.13 - r * 0.03})`;
          ctx.beginPath();
          ctx.arc(x, ay - 6, 54 + r * 14 + Math.sin(time * 4 + r) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Rotating prismatic halo ring
        ctx.strokeStyle = `hsla(${(hue + 90) % 360}, 100%, 78%, 0.65)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(x, ay - 40, 26, 7, Math.sin(time * 2) * 0.08, 0, Math.PI * 2);
        ctx.stroke();
        for (let w = 0; w < 6; w++) {
          const wh = (hue + w * 46) % 360;
          ctx.fillStyle = `hsla(${wh}, 95%, 64%, ${0.82 - w * 0.1})`;
          // Left wing blade
          ctx.beginPath();
          ctx.moveTo(x - 16, ay - 10);
          ctx.lineTo(x - 108 + w * 14, ay - 56 + w * 12 + wingBeat);
          ctx.lineTo(x - 78 + w * 12, ay - 16 + w * 14 + wingBeat);
          ctx.closePath();
          ctx.fill();
          // Right wing blade
          ctx.beginPath();
          ctx.moveTo(x + 16, ay - 10);
          ctx.lineTo(x + 98 - w * 14, ay - 52 + w * 12 + wingBeat);
          ctx.lineTo(x + 74 - w * 12, ay - 18 + w * 14 + wingBeat);
          ctx.closePath();
          ctx.fill();
        }
        // Tapered radiant lower body (floating heart/diamond energy core)
        ctx.fillStyle = `hsla(${(hue + 200) % 360}, 90%, 72%, 0.45)`;
        ctx.beginPath();
        ctx.moveTo(x - 22, ay - 2);
        ctx.lineTo(x + 22, ay - 2);
        ctx.lineTo(x, ay + 46);
        ctx.closePath();
        ctx.fill();
        px(ctx, x - 16, ay - 4, 32, 16, '#140b24');
        px(ctx, x - 10, ay + 2, 20, 12, '#2d1a4d');
        px(ctx, x - 6, ay + 5, 12, 8, `hsl(${hue}, 100%, 76%)`); // Radiant soul core
        // Floating clawed gauntlets
        const hx = Math.round(Math.sin(time * 2.8) * 3);
        px(ctx, x - 54 - hx, ay - 4 - wingBeat, 14, 14, '#ffffff');
        px(ctx, x - 56 - hx, ay + 10 - wingBeat, 3, 6, '#5cf2ff');
        px(ctx, x - 48 - hx, ay + 10 - wingBeat, 3, 7, '#5cf2ff');
        px(ctx, x + 40 + hx, ay - 4 - wingBeat, 14, 14, '#ffffff');
        px(ctx, x + 42 + hx, ay + 10 - wingBeat, 3, 7, '#ff66b2');
        px(ctx, x + 50 + hx, ay + 10 - wingBeat, 3, 6, '#ff66b2');
        // Angel Horned Crowned Head
        px(ctx, x - 20, ay - 44, 6, 18, '#ffffff'); // Sweeping horns
        px(ctx, x - 26, ay - 46, 8, 5, '#e8ecff');
        px(ctx, x + 14, ay - 44, 6, 18, '#ffffff');
        px(ctx, x + 18, ay - 46, 8, 5, '#e8ecff');
        px(ctx, x - 14, ay - 34, 28, 26, '#160d26'); // Shadowed face mask
        px(ctx, x - 11, ay - 31, 22, 20, '#ffffff');
        px(ctx, x - 8, ay - 24, 6, 5, '#0b0612'); // Black sclerae
        px(ctx, x + 2, ay - 24, 6, 5, '#0b0612');
        px(ctx, x - 6, ay - 23, 2, 3, `hsl(${hue}, 100%, 75%)`); // Slit iris
        px(ctx, x + 4, ay - 23, 2, 3, `hsl(${(hue + 180) % 360}, 100%, 75%)`);
        // Dark cheek markings
        px(ctx, x - 10, ay - 18, 2, 5, '#1b1128');
        px(ctx, x + 8, ay - 18, 2, 5, '#1b1128');
        // Golden Delta Rune collar
        px(ctx, x - 18, ay - 9, 36, 5, '#ffe44d');
        px(ctx, x - 5, ay - 4, 10, 6, '#ffe44d');
        break;
      }

      // PHASE 1: GOD OF HYPERDEATH — Tall regal robe, curved horns, cosmic aura, halo, cheek marks, locket & Delta Rune!
      ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.2)`;
      ctx.beginPath();
      ctx.arc(x, ay - 4, 46 + Math.sin(time * 4) * 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `hsla(${(hue + 140) % 360}, 95%, 78%, 0.45)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, ay - 38, 22 + Math.sin(time * 3) * 1.5, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Subtle translucent back wings hinting at Phase 2
      const p1Wing = Math.round(Math.sin(time * 3.5) * 2);
      ctx.fillStyle = `hsla(${(hue + 60) % 360}, 85%, 68%, 0.18)`;
      ctx.beginPath();
      ctx.moveTo(x - 16, ay - 6);
      ctx.lineTo(x - 56, ay - 28 + p1Wing);
      ctx.lineTo(x - 42, ay + 6 + p1Wing);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 16, ay - 6);
      ctx.lineTo(x + 56, ay - 28 + p1Wing);
      ctx.lineTo(x + 42, ay + 6 + p1Wing);
      ctx.closePath();
      ctx.fill();

      // Long swept goat ears behind head
      px(ctx, x - 20, ay - 24, 7, 18, '#cfd6f0');
      px(ctx, x + 13, ay - 24, 7, 18, '#cfd6f0');
      // Curved white horns
      px(ctx, x - 17, ay - 42, 6, 15, '#ffffff');
      px(ctx, x - 21, ay - 45, 7, 5, '#e8ecff');
      px(ctx, x + 11, ay - 42, 6, 15, '#ffffff');
      px(ctx, x + 14, ay - 45, 7, 5, '#e8ecff');
      // Head
      px(ctx, x - 14, ay - 33, 28, 23, '#ffffff');
      // Black sclerae & glowing white slit pupils
      px(ctx, x - 9, ay - 24, 6, 6, '#140b24');
      px(ctx, x + 3, ay - 24, 6, 6, '#140b24');
      px(ctx, x - 7, ay - 23, 2, 4, '#ffffff');
      px(ctx, x + 5, ay - 23, 2, 4, '#ffffff');
      // Dark triangular cheek markings
      px(ctx, x - 11, ay - 17, 3, 4, '#1b1128');
      px(ctx, x + 8, ay - 17, 3, 4, '#1b1128');
      // Slight fanged smirk
      px(ctx, x - 5, ay - 15, 10, 2, '#1b1128');
      px(ctx, x - 4, ay - 14, 2, 2, '#ffffff');
      px(ctx, x + 2, ay - 14, 2, 2, '#ffffff');
      // Wide white shoulder pauldrons & royal robe
      px(ctx, x - 31, ay - 9, 13, 24, '#e8ecff');
      px(ctx, x + 18, ay - 9, 13, 24, '#e8ecff');
      px(ctx, x - 28, ay + 14, 8, 8, '#140b24'); // Dark cuffs
      px(ctx, x + 20, ay + 14, 8, 8, '#140b24');
      px(ctx, x - 18, ay - 10, 36, 40, '#181029'); // Dark violet robe body
      px(ctx, x - 16, ay - 10, 32, 6, '#ffffff'); // High collar trim
      // Heart Locket glow
      px(ctx, x - 3, ay - 4, 6, 6, '#ffe44d');
      px(ctx, x - 2, ay - 3, 4, 4, '#ff4d88');
      // Golden Delta Rune emblem on chest
      px(ctx, x - 10, ay + 5, 20, 3, '#ffe44d');
      px(ctx, x - 6, ay + 9, 12, 3, '#ffe44d');
      px(ctx, x - 3, ay + 13, 6, 3, '#ffe44d');
      // White robe bottom flare
      px(ctx, x - 22, ay + 24, 44, 6, '#2a1c47');
      break;
    }
  }

  ctx.globalAlpha = 1;
}

export function drawSoul(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color = COLORS.soulRed
): void {
  const x = Math.round(cx) - 4;
  const y = Math.round(cy) - 4;
  px(ctx, x + 1, y, 2, 2, color);
  px(ctx, x + 5, y, 2, 2, color);
  px(ctx, x, y + 1, 8, 3, color);
  px(ctx, x + 1, y + 4, 6, 2, color);
  px(ctx, x + 2, y + 6, 4, 1, color);
  px(ctx, x + 3, y + 7, 2, 1, color);
}

export function drawWallShadowsAndDoors(
  ctx: CanvasRenderingContext2D,
  tiles: TileType[][],
  width: number,
  height: number,
  doors: { x: number; y: number; w: number; h: number }[]
): void {
  // Subtle drop shadows beneath wall tiles onto walkable floor below
  ctx.fillStyle = 'rgba(8, 5, 14, 0.34)';
  for (let ty = 0; ty < height - 1; ty++) {
    for (let tx = 0; tx < width; tx++) {
      const t = tiles[ty][tx];
      const below = tiles[ty + 1][tx];
      const isWall =
        t === 1 ||
        t === 9 ||
        t === 16 ||
        t === 19 ||
        t === 22 ||
        t === 31 ||
        t === 36 ||
        t === 38 ||
        t === 40 ||
        t === 42 ||
        t === 45 ||
        t === 49;
      const belowWall =
        below === 1 ||
        below === 9 ||
        below === 16 ||
        below === 19 ||
        below === 22 ||
        below === 31 ||
        below === 36 ||
        below === 38 ||
        below === 40 ||
        below === 42 ||
        below === 45 ||
        below === 49 ||
        below === 4 ||
        below === 17 ||
        below === 24 ||
        below === 30;
      if (isWall && !belowWall) {
        ctx.fillRect(tx * TILE_SIZE, (ty + 1) * TILE_SIZE, TILE_SIZE, 3);
      }
    }
  }

  // Subtle threshold markers at doorway openings
  for (const door of doors) {
    const isTop = door.y <= 4;
    const isBottom = door.y >= height * TILE_SIZE - 22;
    const isLeft = door.x <= 4;
    const isRight = door.x >= width * TILE_SIZE - 22;

    if (isTop) {
      px(ctx, door.x, 0, 3, 16, COLORS.ruinsWallDark);
      px(ctx, door.x + door.w - 3, 0, 3, 16, COLORS.ruinsWallDark);
      ctx.fillStyle = 'rgba(255, 228, 77, 0.14)';
      ctx.fillRect(door.x + 6, 2, Math.max(4, door.w - 12), 4);
    } else if (isBottom) {
      const y = height * TILE_SIZE - 16;
      px(ctx, door.x, y, 3, 16, COLORS.ruinsWallDark);
      px(ctx, door.x + door.w - 3, y, 3, 16, COLORS.ruinsWallDark);
    } else if (isLeft) {
      px(ctx, 0, door.y, 16, 3, COLORS.ruinsWallDark);
      px(ctx, 0, door.y + door.h - 3, 16, 3, COLORS.ruinsWallDark);
    } else if (isRight) {
      const x = width * TILE_SIZE - 16;
      px(ctx, x, door.y, 16, 3, COLORS.ruinsWallDark);
      px(ctx, x, door.y + door.h - 3, 16, 3, COLORS.ruinsWallDark);
    }
  }
}

export function drawAmbientParticles(
  ctx: CanvasRenderingContext2D,
  roomId: string,
  width: number,
  height: number,
  tiles: TileType[][],
  time: number
): void {
  const mapW = width * TILE_SIZE;
  const mapH = height * TILE_SIZE;

  // Drifting autumn leaves in outdoor Ruins rooms
  if (
    roomId === 'ruins_entrance' ||
    roomId === 'ruins_plaza' ||
    roomId === 'ruins_tree_courtyard' ||
    roomId === 'ruins_froggit_hall'
  ) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const seed = i * 47 + 13;
      const pxPos = ((seed * 19 + time * (10 + (i % 3) * 4)) % (mapW - 32)) + 16;
      const pyPos = ((seed * 29 + time * (7 + (i % 2) * 3)) % (mapH - 32)) + 16;
      const sway = Math.sin(time * 2.5 + i) * 3;
      px(
        ctx,
        pxPos + sway,
        pyPos,
        2,
        2,
        i % 2 === 0 ? COLORS.leavesRed : COLORS.leavesGold
      );
    }
  }

  // V3.1 ambient fireflies & dust motes for new Ruins / Vila FDS / My Lady spaces
  if (roomId === 'vila_fds') {
    for (let i = 0; i < 12; i++) {
      const seed = i * 53 + 19;
      const fx = ((seed * 17 + Math.sin(time * 1.1 + i) * 16) % (mapW - 24)) + 12;
      const fy = ((seed * 23 + Math.cos(time * 0.9 + i) * 14) % (mapH - 24)) + 12;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.8 + i * 1.7));
      ctx.fillStyle = `rgba(255, 224, 130, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(Math.abs(fx)), Math.round(Math.abs(fy)), 2, 2);
    }
  } else if (roomId === 'ruins_overlook') {
    for (let i = 0; i < 8; i++) {
      const ox = ((i * 57 + time * 8) % (mapW - 20)) + 10;
      const oy = 78 + ((i * 31 + Math.sin(time * 1.5 + i) * 10) % Math.max(24, mapH - 96));
      ctx.fillStyle = 'rgba(235, 210, 255, 0.38)';
      ctx.fillRect(Math.round(ox), Math.round(oy), 2, 2);
    }
  } else if (roomId === 'ruins_crack_chamber') {
    for (let i = 0; i < 10; i++) {
      const cx = ((i * 41 + Math.sin(time * 1.8 + i) * 12) % (mapW - 24)) + 12;
      const cy = ((i * 37 + time * 6) % (mapH - 24)) + 12;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 118, 255, 0.55)' : 'rgba(255, 220, 255, 0.35)';
      ctx.fillRect(Math.round(Math.abs(cx)), Math.round(Math.abs(cy)), 2, 2);
    }
  } else if (roomId === 'vila_house_moldsmal' || roomId === 'vila_house_vegetoid') {
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 49 + Math.sin(time + i) * 10) % (mapW - 24)) + 12;
      const my = ((i * 29 + time * 5) % (mapH - 24)) + 12;
      ctx.fillStyle = roomId === 'vila_house_moldsmal' ? 'rgba(148, 245, 232, 0.45)' : 'rgba(182, 240, 148, 0.4)';
      ctx.fillRect(Math.round(Math.abs(mx)), Math.round(Math.abs(my)), 2, 2);
    }
  } else if (roomId.startsWith('mylady_')) {
    for (let i = 0; i < 5; i++) {
      const lx = ((i * 53 + Math.sin(time * 0.7 + i) * 8) % (mapW - 28)) + 14;
      const ly = ((i * 41 + Math.cos(time * 0.6 + i) * 8) % (mapH - 28)) + 14;
      ctx.fillStyle = 'rgba(255, 238, 185, 0.25)';
      ctx.fillRect(Math.round(Math.abs(lx)), Math.round(Math.abs(ly)), 1, 1);
    }
  }

  // Falling snow in outdoor Snowdin rooms
  if (
    roomId.startsWith('snowdin_') &&
    roomId !== 'snowdin_shop' &&
    roomId !== 'snowdin_inn' &&
    roomId !== 'snowdin_grillbys' &&
    roomId !== 'snowdin_brothers_house' &&
    roomId !== 'snowdin_undyne_house' &&
    roomId !== 'snowdin_library'
  ) {
    const snowCount = roomId === 'snowdin_zack_arena' ? 22 : 14;
    for (let i = 0; i < snowCount; i++) {
      const seed = i * 53 + 7;
      const sx = ((seed * 23 + time * (14 + (i % 3) * 5)) % (mapW - 16)) + 8;
      const sy = ((seed * 31 + time * (18 + (i % 4) * 4)) % (mapH - 16)) + 8;
      const drift = Math.sin(time * 2 + i) * 4;
      px(ctx, sx + drift, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, '#ffffff');
    }
  }

  // Bioluminescent spores & water mist in Waterfall rooms
  if (roomId.startsWith('waterfall_')) {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const seed = i * 61 + 11;
      const fx = ((seed * 27 + time * (6 + (i % 3) * 2)) % (mapW - 24)) + 12;
      const fy = ((seed * 19 + Math.sin(time * 1.4 + i) * 18) % (mapH - 24)) + 12;
      const alpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 3 + i));
      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(123, 245, 207, ${alpha.toFixed(2)})`
          : `rgba(92, 242, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(fx), Math.round(Math.abs(fy)), 2, 2);
    }
  }

  // Monochrome wisps in Gaster's Limbo
  if (roomId === 'gaster_limbo') {
    for (let i = 0; i < 10; i++) {
      const wx = ((i * 71 + time * 9) % (mapW - 32)) + 16;
      const wy = ((i * 43 + Math.cos(time + i) * 20) % (mapH - 32)) + 16;
      px(ctx, wx, Math.abs(wy), 2, 1, i % 2 === 0 ? '#777788' : '#3b3b44');
    }
  }

  // Hotland rising volcanic heat embers
  if (roomId.startsWith('hotland_') || roomId.startsWith('mtt_')) {
    for (let i = 0; i < 12; i++) {
      const hx = ((i * 59 + Math.sin(time * 2 + i) * 14) % (mapW - 24)) + 12;
      const hy = mapH - ((i * 29 + time * 24) % (mapH - 20)) - 10;
      px(ctx, Math.abs(hx), Math.abs(hy), 2, 2, i % 2 === 0 ? '#ff8822' : '#ffe44d');
    }
  }

  // CORE glowing cyan circuit sparks
  if (roomId.startsWith('core_')) {
    for (let i = 0; i < 14; i++) {
      const cxPos = ((i * 67 + time * 16) % (mapW - 24)) + 12;
      const cyPos = ((i * 41 + Math.sin(time * 3 + i) * 16) % (mapH - 24)) + 12;
      px(ctx, cxPos, Math.abs(cyPos), 2, 2, i % 3 === 0 ? '#ff66b2' : '#5cf2ff');
    }
  }

  // Judgement Hall sunlit golden dust motes & New Home petals
  if (roomId === 'judgement_hall' || roomId === 'throne_room' || roomId === 'surface_overlook') {
    for (let i = 0; i < 12; i++) {
      const mx = ((i * 53 + time * 8) % (mapW - 24)) + 12;
      const my = ((i * 37 + Math.sin(time * 2 + i) * 14) % (mapH - 24)) + 12;
      px(ctx, mx, Math.abs(my), 2, 2, roomId === 'surface_overlook' ? '#ffe08a' : '#fff099');
    }
  }

  // True Lab eerie dark spores
  if (roomId.startsWith('true_lab_')) {
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 61 + time * 5) % (mapW - 24)) + 12;
      const ly = ((i * 43 + Math.cos(time + i) * 12) % (mapH - 24)) + 12;
      px(ctx, lx, Math.abs(ly), 2, 1, i % 2 === 0 ? '#5cf2ff' : '#96a8c4');
    }
  }

  // Warm tavern embers in Grillby's
  if (roomId === 'snowdin_grillbys') {
    for (let i = 0; i < 6; i++) {
      const rise = (time * 16 + i * 6) % 28;
      const ex = 140 + Math.sin(time * 3 + i * 2) * 8;
      const ey = 46 - rise;
      if (ey > 16) {
        px(ctx, ex, ey, 1, 1, rise < 14 ? '#ffe44d' : '#ff8822');
      }
    }
  }

  // Warm embers near Home fireplace
  if (roomId === 'toriel_home_foyer') {
    for (let i = 0; i < 5; i++) {
      const rise = (time * 18 + i * 7) % 24;
      const ex = 74 + Math.sin(time * 3 + i * 2) * 5 + (i % 3) * 4;
      const ey = 36 - rise;
      if (ey > 12) {
        px(ctx, ex, ey, 1, 1, rise < 12 ? '#ffe44d' : '#ff8822');
      }
    }
  }

  // Golden pollen motes drifting softly in Toriel's indoor conservatory
  if (roomId === 'toriel_home_garden') {
    for (let i = 0; i < 12; i++) {
      const pxPos = ((i * 37 + time * (4 + (i % 3))) % (mapW - 24)) + 12;
      const pyPos = ((i * 29 + Math.sin(time * 1.4 + i) * 14) % (mapH - 28)) + 14;
      px(ctx, pxPos, Math.abs(pyPos), 2, 2, i % 3 === 0 ? '#fff6b8' : '#ffd84d');
    }
  }

  // Cozy sunlit dust motes in hallway & Toriel's room
  if (roomId === 'toriel_home_hallway' || roomId === 'toriel_home_toriel_room') {
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 53 + time * 3) % (mapW - 24)) + 12;
      const my = ((i * 31 + Math.cos(time * 1.2 + i) * 8) % (mapH - 24)) + 12;
      px(ctx, mx, Math.abs(my), 1, 1, '#f7e5b7');
    }
  }

  // Subtle purple crack motes near tile === 11 anomalies
  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      if (tiles[ty][tx] === 11) {
        const floatY = (time * 12 + tx * 5 + ty * 3) % 14;
        const alpha = 1 - floatY / 14;
        ctx.fillStyle = `rgba(229, 184, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(
          tx * TILE_SIZE + 5 + Math.round(Math.sin(time * 3 + tx) * 3),
          Math.round(ty * TILE_SIZE + 10 - floatY),
          2,
          2
        );
      }
    }
  }
}

export function drawInteractionHint(
  ctx: CanvasRenderingContext2D,
  targetX: number,
  targetY: number,
  time: number
): void {
  const bob = Math.round(Math.sin(time * 6) * 1.5);
  const bx = Math.round(targetX - 5);
  const by = Math.round(targetY - 13 + bob);
  px(ctx, bx, by, 11, 9, '#120a1c');
  ctx.strokeStyle = '#ffe44d';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, 10, 8);
  ctx.fillStyle = '#ffe44d';
  ctx.font = 'bold 7px monospace';
  ctx.fillText('Z', bx + 3, by + 7);
}

export function drawBattleSlashEffect(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  slashTimer: number,
  damage: number,
  missLabel?: string
): void {
  const progress = Math.max(0, Math.min(1, 1 - slashTimer / 0.45));
  const x1 = cx - 18;
  const y1 = cy - 22;
  const x2 = x1 + 36 * Math.min(1, progress * 1.6);
  const y2 = y1 + 44 * Math.min(1, progress * 1.6);

  ctx.strokeStyle = '#ff2233';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1 + 1, y1);
  ctx.lineTo(x2 + 1, y2);
  ctx.stroke();

  ctx.fillStyle = missLabel ? '#38b6ff' : '#ff2233';
  ctx.font = missLabel ? 'bold 10px monospace' : 'bold 12px monospace';
  const label = missLabel ?? `${damage}`;
  ctx.fillText(label, cx - (missLabel ? 16 : 8), cy - 30 - Math.round(progress * 6));
}

export function drawAsrielKid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Direction,
  walkPhase: number,
  hugging = false,
  crying = false
): void {
  const step = Math.round(Math.sin(walkPhase) * 1.4);
  const bx = Math.round(x);
  const by = Math.round(y);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  fillEllipseSafe(ctx, bx + 8, by + 23, 6, 2.5);
  // Feet & brown pants
  px(ctx, bx + 4, by + 18 + (hugging ? 0 : step), 3, 5, '#463120');
  px(ctx, bx + 9, by + 18 - (hugging ? 0 : step), 3, 5, '#463120');
  // Green & yellow striped sweater
  px(ctx, bx + 3, by + 11, 10, 8, '#369952');
  px(ctx, bx + 3, by + 14, 10, 2, '#f4de4d');
  // Arms (extended left when hugging Frisk)
  if (hugging) {
    px(ctx, bx - 4, by + 11, 8, 3, '#369952');
    px(ctx, bx - 5, by + 12, 2, 2, '#ffffff');
  } else {
    px(ctx, bx + 1, by + 12, 2, 5, '#369952');
    px(ctx, bx + 13, by + 12, 2, 5, '#369952');
  }
  // Droopy white goat ears + rounded head
  px(ctx, bx + 1, by + 2, 3, 8, '#e3e8f2');
  px(ctx, bx + 12, by + 2, 3, 8, '#e3e8f2');
  px(ctx, bx + 3, by + 1, 10, 10, '#ffffff');
  // Face
  if (facing === 'left' || hugging) {
    px(ctx, bx + 4, by + 5, 2, 2, '#1b1128');
    if (crying) px(ctx, bx + 4, by + 7, 1, 3, '#72c6ff');
  } else if (facing === 'right') {
    px(ctx, bx + 10, by + 5, 2, 2, '#1b1128');
    if (crying) px(ctx, bx + 10, by + 7, 1, 3, '#72c6ff');
  } else if (facing === 'down') {
    px(ctx, bx + 5, by + 5, 2, 2, '#1b1128');
    px(ctx, bx + 9, by + 5, 2, 2, '#1b1128');
    if (crying) {
      px(ctx, bx + 5, by + 7, 1, 3, '#72c6ff');
      px(ctx, bx + 10, by + 7, 1, 3, '#72c6ff');
    }
  }
}

/**
 * Animated Pacifist Asgore sprite with breathing, shoulder lift, head tilt,
 * posture changes, animated trident raise/lower, eye glow & colored telegraphs.
 */
export function drawAsgorePacifist(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  hurtTimer: number,
  pose: 'hesitant' | 'calm' | 'fierce' | 'wall' | 'knockback',
  telegraphKind: 'none' | 'cyan_sweep' | 'orange_sweep' | 'fire_hand' | 'flame_wall',
  telegraphTimer: number
): void {
  const breathe = Math.sin(time * 2.2) * 1.4;
  const shoulderLift = Math.round(breathe + (pose === 'wall' ? -3 : pose === 'fierce' ? -1.5 : 0));
  const headTilt = pose === 'hesitant' ? Math.round(Math.sin(time * 1.6) * 1.2) : pose === 'knockback' ? -4 : 0;
  const swayX = pose === 'knockback' ? -10 : Math.round(Math.sin(time * 1.8) * 1.2);
  const flash = hurtTimer > 0 && Math.floor(hurtTimer * 22) % 2 === 0;
  const ax = Math.round(x + swayX);
  const ay = Math.round(y);

  // Colored telegraph aura behind Asgore
  if (telegraphKind !== 'none' && telegraphTimer > 0) {
    const pulse = 0.55 + Math.sin(time * 18) * 0.25;
    const auraColor =
      telegraphKind === 'cyan_sweep'
        ? `rgba(56, 182, 255, ${0.32 * pulse})`
        : telegraphKind === 'orange_sweep'
          ? `rgba(255, 150, 50, ${0.34 * pulse})`
          : telegraphKind === 'flame_wall'
            ? `rgba(255, 72, 42, ${0.42 * pulse})`
            : `rgba(255, 204, 77, ${0.28 * pulse})`;
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.arc(ax, ay - 6, telegraphKind === 'flame_wall' ? 52 : 42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing royal cloak with layered shading
  const capeSway = Math.round(Math.sin(time * 3.1) * 2.2);
  px(ctx, ax - 30 - (pose === 'wall' ? 4 : 0), ay - 14 + shoulderLift, 60 + (pose === 'wall' ? 8 : 0), 46, flash ? '#ffffff' : '#4a1b61');
  px(ctx, ax - 26 + capeSway * 0.4, ay - 10 + shoulderLift, 52, 40, flash ? '#ffffff' : '#5e257a');
  px(ctx, ax - 24, ay - 14 + shoulderLift, 48, 4, '#ffe44d'); // Gold shoulder trim

  // Armored breastplate & pauldrons
  px(ctx, ax - 22, ay - 12 + shoulderLift, 11, 10, '#c2cbde');
  px(ctx, ax + 11, ay - 12 + shoulderLift, 11, 10, '#c2cbde');
  px(ctx, ax - 14, ay - 8 + shoulderLift, 28, 26, '#8f9bb8');
  px(ctx, ax - 10, ay - 5 + shoulderLift, 20, 12, '#b0bcd4');
  // Delta Rune on chest armor
  px(ctx, ax - 7, ay - 1 + shoulderLift, 14, 2, '#ffe44d');
  px(ctx, ax - 4, ay + 2 + shoulderLift, 8, 2, '#ffe44d');
  px(ctx, ax - 2, ay + 5 + shoulderLift, 4, 2, '#ffe44d');

  // Head, mane, horns & crown (slightly tilted in hesitant pose)
  const hx = ax + headTilt;
  const hy = ay + shoulderLift;
  px(ctx, hx - 20, hy - 28, 40, 22, '#f2ca5e'); // Golden mane
  px(ctx, hx - 16, hy - 37, 32, 8, '#ffe44d'); // Crown
  px(ctx, hx - 16, hy - 41, 4, 4, '#ffe44d');
  px(ctx, hx - 2, hy - 42, 4, 5, '#ffe44d');
  px(ctx, hx + 12, hy - 41, 4, 4, '#ffe44d');
  px(ctx, hx - 24, hy - 33, 8, 12, '#f5e8d3'); // Horns
  px(ctx, hx + 16, hy - 33, 8, 12, '#f5e8d3');
  px(ctx, hx - 12, hy - 24, 24, 17, '#fff8ed'); // Face
  px(ctx, hx - 10, hy - 11, 20, 6, '#e3be5d'); // Golden beard
  // Eyes with soft telegraph glow
  const eyeColor =
    telegraphKind === 'cyan_sweep'
      ? '#38d8ff'
      : telegraphKind === 'orange_sweep'
        ? '#ff9632'
        : telegraphKind === 'flame_wall'
          ? '#ff4d2e'
          : pose === 'hesitant'
            ? '#332238'
            : '#22142b';
  px(ctx, hx - 7, hy - 18, 4, pose === 'hesitant' ? 2 : 3, eyeColor);
  px(ctx, hx + 3, hy - 18, 4, pose === 'hesitant' ? 2 : 3, eyeColor);
  if (telegraphKind !== 'none' && telegraphTimer > 0) {
    px(ctx, hx - 6, hy - 18, 2, 2, '#ffffff');
    px(ctx, hx + 4, hy - 18, 2, 2, '#ffffff');
  }

  // Animated Crimson/Telegraphed Trident
  const tridentRaise =
    pose === 'wall'
      ? -12
      : pose === 'fierce'
        ? -6
        : pose === 'knockback'
          ? 12
          : Math.round(Math.sin(time * 2.2) * 2.5);
  const tridentColor =
    telegraphKind === 'cyan_sweep'
      ? '#38d8ff'
      : telegraphKind === 'orange_sweep'
        ? '#ff9632'
        : telegraphKind === 'flame_wall'
          ? '#ffe44d'
          : '#ff2a3c';
  const tx = ax + 29 + (pose === 'knockback' ? 8 : 0);
  const ty = ay - 38 + tridentRaise;
  px(ctx, tx, ty, 4, 70, tridentColor);
  px(ctx, tx - 6, ty - 4, 16, 4, tridentColor);
  px(ctx, tx - 6, ty - 12, 3, 8, tridentColor);
  px(ctx, tx + 1, ty - 14, 3, 10, tridentColor);
  px(ctx, tx + 7, ty - 12, 3, 8, tridentColor);
  if (telegraphKind === 'flame_wall' && telegraphTimer > 0) {
    px(ctx, tx - 9, ty - 15, 22, 16, 'rgba(255, 196, 68, 0.35)');
  }
}

/**
 * Shared breathtaking sunset backdrop used in both surface_overlook and surface_sunset.
 * Guarantees a HUGE, unmistakable glowing sun disc clearly visible ABOVE the horizon line!
 */
export function drawSurfaceBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sunX: number,
  sunY: number,
  sunRadius: number,
  time: number,
  showRays = true
): void {
  // Rich purple -> magenta -> crimson -> amber -> gold sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  skyGrad.addColorStop(0, '#2a1240');
  skyGrad.addColorStop(0.22, '#632059');
  skyGrad.addColorStop(0.45, '#b83254');
  skyGrad.addColorStop(0.68, '#ee6a33');
  skyGrad.addColorStop(0.88, '#ffb247');
  skyGrad.addColorStop(1, '#ffe98a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle fading twilight stars near the upper zenith
  for (let i = 0; i < 16; i++) {
    const sx = (i * 53 + 17) % w;
    const sy = (i * 23 + 5) % Math.max(18, Math.floor(h * 0.28));
    const tw = 0.28 + 0.4 * (0.5 + 0.5 * Math.sin(time * 2.1 + i * 1.9));
    ctx.fillStyle = `rgba(255, 248, 220, ${tw})`;
    px(ctx, sx, sy, 1, 1, `rgba(255, 248, 220, ${tw})`);
  }

  // Radiant light rays fanning behind & around the giant sun disc
  if (showRays) {
    ctx.save();
    ctx.translate(sunX, sunY);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + time * 0.04;
      const spread = 0.09 + (i % 2) * 0.04;
      ctx.fillStyle = `rgba(255, 232, 136, ${0.07 + (i % 3) * 0.025})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang - spread) * w, Math.sin(ang - spread) * w);
      ctx.lineTo(Math.cos(ang + spread) * w, Math.sin(ang + spread) * w);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Wide atmospheric halo around the sun
  const halo = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.6, sunX, sunY, sunRadius * 3.1);
  halo.addColorStop(0, 'rgba(255, 250, 200, 0.72)');
  halo.addColorStop(0.35, 'rgba(255, 198, 92, 0.36)');
  halo.addColorStop(1, 'rgba(255, 120, 48, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius * 3.1, 0, Math.PI * 2);
  ctx.fill();

  // HUGE unmistakable sun disc (drawn cleanly BEFORE distant horizon hills, never hidden behind a tall peak!)
  const disc = ctx.createRadialGradient(sunX, sunY - sunRadius * 0.15, 2, sunX, sunY, sunRadius);
  disc.addColorStop(0, '#fffef0');
  disc.addColorStop(0.55, '#ffe76b');
  disc.addColorStop(1, '#ff9830');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // Warm drifting sunset clouds positioned beside the sun (leaving center disc unobstructed!)
  const cloudDrift = (time * 3.2) % (w + 120);
  const drawCloud = (cx: number, cy: number, cw: number, ch: number, alpha: number) => {
    const x = ((cx + cloudDrift) % (w + 120)) - 60;
    ctx.fillStyle = `rgba(255, 210, 148, ${alpha})`;
    ctx.fillRect(Math.round(x), Math.round(cy), cw, ch);
    ctx.fillRect(Math.round(x + 8), Math.round(cy - 3), Math.max(8, cw - 16), 3);
    ctx.fillStyle = `rgba(255, 245, 204, ${alpha * 0.65})`;
    ctx.fillRect(Math.round(x + 4), Math.round(cy + ch - 1), Math.max(8, cw - 8), 1);
  };
  drawCloud(22, Math.max(18, sunY - 24), 48, 5, 0.34);
  drawCloud(238, Math.max(24, sunY - 12), 54, 6, 0.3);
  drawCloud(112, Math.max(14, sunY - 34), 38, 4, 0.25);

  // Horizon floor base ALWAYS below the sun disc center so the sun dominates the sky
  const ridgeBase = Math.max(sunY + sunRadius * 0.72, h * 0.44);
  // Distant misty mountain range (low silhouettes framing the sun)
  ctx.fillStyle = '#5c244b';
  ctx.beginPath();
  ctx.moveTo(0, ridgeBase + 22);
  ctx.lineTo(0, ridgeBase + 4);
  ctx.lineTo(44, ridgeBase - 8);
  ctx.lineTo(94, ridgeBase + 6);
  ctx.lineTo(132, ridgeBase + 10);
  ctx.lineTo(192, ridgeBase + 10);
  ctx.lineTo(238, ridgeBase - 5);
  ctx.lineTo(286, ridgeBase - 11);
  ctx.lineTo(w, ridgeBase + 3);
  ctx.lineTo(w, ridgeBase + 28);
  ctx.closePath();
  ctx.fill();

  // Golden rim glow hugging the horizon seam
  ctx.fillStyle = 'rgba(255, 208, 102, 0.24)';
  ctx.fillRect(0, Math.round(ridgeBase + 5), w, 6);
}

/**
 * Genuine pixel-art human sprites with varied skin tones, hair, clothing,
 * proportions & simple walk/wave animations (used on surface_overlook & Credits).
 */
export function drawHumanNpc(
  ctx: CanvasRenderingContext2D,
  variant: 0 | 1 | 2 | 3 | 4 | 5,
  x: number,
  y: number,
  time: number,
  walking = false,
  waving = false
): void {
  const configs = [
    { skin: '#f1c29b', hair: '#4a2b1c', shirt: '#3a7bd5', pants: '#2c3e50', tall: false, longHair: false },
    { skin: '#c68652', hair: '#1d1821', shirt: '#d9534f', pants: '#2f3640', tall: true, longHair: true },
    { skin: '#8d5524', hair: '#171219', shirt: '#f0ad4e', pants: '#34495e', tall: false, longHair: false },
    { skin: '#ffdbac', hair: '#b86e30', shirt: '#5cb85c', pants: '#3c4858', tall: true, longHair: false },
    { skin: '#e0ac69', hair: '#2e1d36', shirt: '#9b59b6', pants: '#2d3436', tall: false, longHair: true },
    { skin: '#f5cfa0', hair: '#753820', shirt: '#1abc9c', pants: '#2b3a4a', tall: true, longHair: true },
  ];
  const cfg = configs[variant % configs.length];
  const bx = Math.round(x);
  const by = Math.round(y);
  const bob = walking ? Math.round(Math.abs(Math.sin(time * 7 + variant)) * -1.4) : 0;
  const step = walking ? Math.round(Math.sin(time * 7 + variant) * 1.5) : 0;
  const waveLift = waving ? Math.round(Math.sin(time * 8 + variant) * 2) : 0;
  const torsoH = cfg.tall ? 8 : 6;
  const headY = by + (cfg.tall ? 1 : 3) + bob;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  fillEllipseSafe(ctx, bx + 6, by + 20, 4.5, 1.8);

  // Legs
  px(ctx, bx + 3, by + 15 + step, 2, 5, cfg.pants);
  px(ctx, bx + 7, by + 15 - step, 2, 5, cfg.pants);
  // Shoes
  px(ctx, bx + 3, by + 19 + step, 2, 1, '#1b141a');
  px(ctx, bx + 7, by + 19 - step, 2, 1, '#1b141a');
  // Torso
  px(ctx, bx + 2, headY + 7, 8, torsoH, cfg.shirt);
  // Arms
  px(ctx, bx, headY + 7, 2, 5, cfg.shirt);
  if (waving) {
    px(ctx, bx + 10, headY + 2 + waveLift, 2, 5, cfg.shirt);
    px(ctx, bx + 10, headY + 1 + waveLift, 2, 2, cfg.skin);
  } else {
    px(ctx, bx + 10, headY + 7, 2, 5, cfg.shirt);
  }
  // Head & hair
  px(ctx, bx + 2, headY, 8, 7, cfg.skin);
  px(ctx, bx + 1, headY - 1, 10, 3, cfg.hair);
  if (cfg.longHair) {
    px(ctx, bx + 1, headY + 2, 2, 5, cfg.hair);
    px(ctx, bx + 9, headY + 2, 2, 5, cfg.hair);
  }
  // Eyes
  px(ctx, bx + 4, headY + 3, 1, 2, '#1f1621');
  px(ctx, bx + 7, headY + 3, 1, 2, '#1f1621');
}

export type BlueTorielEmbraceStage =
  | 'none'
  | 'approach'
  | 'turn_toward'
  | 'hand_on_shoulder'
  | 'embrace'
  | 'release_embrace'
  | 'step_back';

/**
 * Physical maternal first-meeting choreography between Toriel and Blue Natsuki.
 * No heart icon replaces the embrace: arms, shoulders, head tilt and spacing animate smoothly.
 */
export function drawTorielEmbraceBlue(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  stage: BlueTorielEmbraceStage,
  time: number
): void {
  const breathe = Math.sin(time * 2.2) * 0.6;
  const cx = Math.round(centerX);
  const gy = Math.round(groundY);

  // Spacing between Toriel (left, taller) and Blue (right, slightly shorter)
  let torX = cx - 22;
  let blueX = cx + 18;
  let armOut = false;
  let embracing = false;
  let blueHandOnTor = false;

  if (stage === 'turn_toward') {
    torX = cx - 24;
    blueX = cx + 22;
  } else if (stage === 'approach') {
    const glide = Math.min(1, 0.5 + 0.5 * Math.sin(time * 2.2));
    torX = cx - 20 + Math.round(glide * 4);
    blueX = cx + 18 - Math.round(glide * 4);
  } else if (stage === 'hand_on_shoulder') {
    torX = cx - 13;
    blueX = cx + 10;
    armOut = true;
  } else if (stage === 'embrace') {
    torX = cx - 6;
    blueX = cx + 4;
    embracing = true;
    blueHandOnTor = true;
  } else if (stage === 'release_embrace') {
    torX = cx - 14;
    blueX = cx + 12;
    armOut = true;
  } else if (stage === 'step_back') {
    torX = cx - 24;
    blueX = cx + 22;
  }

  // Soft ground shadows
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  fillEllipseSafe(ctx, torX, gy + 1, 11, 3);
  fillEllipseSafe(ctx, blueX, gy + 1, 8.5, 2.6);

  // Toriel base (robe/body)
  const tx = torX;
  const ty = gy + Math.round(breathe);
  px(ctx, tx - 8, ty - 22, 16, 22, '#f0e9f7');
  px(ctx, tx - 7, ty - 22, 14, 10, '#5a32a8');
  px(ctx, tx - 4, ty - 19, 8, 12, '#7848cc');
  px(ctx, tx - 2, ty - 18, 4, 4, '#ffe44d'); // Delta rune emblem hint
  // Toriel head & ears
  px(ctx, tx - 6, ty - 33, 12, 11, '#ffffff');
  px(ctx, tx - 8, ty - 32, 3, 9, '#f0e9f7');
  px(ctx, tx + 5, ty - 32, 3, 9, '#f0e9f7');
  // Horns
  px(ctx, tx - 5, ty - 36, 2, 3, '#fff0c8');
  px(ctx, tx + 3, ty - 36, 2, 3, '#fff0c8');
  // Kind gentle eyes (slightly bowed/soft during embrace)
  if (embracing) {
    px(ctx, tx - 3, ty - 28, 3, 1, '#3b2454');
    px(ctx, tx + 1, ty - 28, 3, 1, '#3b2454');
    px(ctx, tx - 1, ty - 25, 3, 1, '#7c3f68');
  } else {
    px(ctx, tx - 3, ty - 29, 2, 2, '#2d1c3d');
    px(ctx, tx + 2, ty - 29, 2, 2, '#2d1c3d');
    px(ctx, tx - 1, ty - 25, 3, 1, '#6f355c');
  }

  // Blue Natsuki base (hoodie/shorts/slippers)
  const bx = blueX;
  const by = gy + Math.round(breathe * 0.8);
  // Legs & slippers
  px(ctx, bx - 4, by - 5, 3, 5, '#1d273b');
  px(ctx, bx + 1, by - 5, 3, 5, '#1d273b');
  px(ctx, bx - 5, by - 1, 4, 2, '#f49cb8');
  px(ctx, bx + 1, by - 1, 4, 2, '#f49cb8');
  // Hoodie torso
  px(ctx, bx - 6, by - 17, 12, 12, '#3d7be0');
  px(ctx, bx - 4, by - 16, 8, 10, '#eef4ff');
  px(ctx, bx - 6, by - 17, 3, 12, '#2e61b8');
  px(ctx, bx + 3, by - 17, 3, 12, '#2e61b8');
  // Head
  px(ctx, bx - 5, by - 26, 10, 9, '#f2f7ff');
  px(ctx, bx - 3, by - 22, 6, 4, '#f2f7ff');
  // Flustered/relieved eyes
  if (embracing) {
    px(ctx, bx - 3, by - 22, 2, 1, '#263859');
    px(ctx, bx + 1, by - 22, 2, 1, '#263859');
    px(ctx, bx - 1, by - 19, 3, 1, '#31496e');
  } else {
    px(ctx, bx - 3, by - 23, 2, 2, '#1f2d47');
    px(ctx, bx + 1, by - 23, 2, 2, '#1f2d47');
    if (stage === 'approach' || stage === 'hand_on_shoulder' || stage === 'release_embrace') {
      px(ctx, bx - 4, by - 20, 2, 1, '#ff99b8');
      px(ctx, bx + 2, by - 20, 2, 1, '#ff99b8');
    }
    px(ctx, bx - 1, by - 19, 3, 1, '#2e466b');
  }
  // Short blue scarf tail
  px(ctx, bx + 4, by - 18, 4, 2, '#6ec5ff');

  // Expressive foreground arms drawn on top so embrace reads cleanly
  if (embracing) {
    // Toriel wraps both white paws gently across Blue's shoulders and upper back
    px(ctx, tx + 2, ty - 20, 11, 4, '#5a32a8');
    px(ctx, tx + 11, ty - 19, 4, 4, '#ffffff');
    px(ctx, tx + 4, ty - 15, 10, 3, '#7848cc');
    px(ctx, tx + 12, ty - 15, 3, 3, '#ffffff');
    // Blue relaxes and brings one hand lightly against Toriel's sleeve
    if (blueHandOnTor) {
      px(ctx, bx - 9, by - 15, 7, 3, '#3d7be0');
      px(ctx, bx - 11, by - 14, 3, 3, '#f2f7ff');
    }
  } else if (armOut) {
    // Toriel gently sets one hand on Blue's shoulder
    px(ctx, tx + 4, ty - 20, 11, 3, '#5a32a8');
    px(ctx, tx + 14, ty - 20, 3, 3, '#ffffff');
    px(ctx, bx - 6, by - 15, 2, 5, '#3d7be0');
  } else {
    px(ctx, tx + 5, ty - 19, 3, 8, '#5a32a8');
    px(ctx, bx - 7, by - 15, 2, 6, '#3d7be0');
  }
}

export type AwakeningPose = 'kneeling' | 'reaching' | 'relieved' | 'helping_up' | 'standing';

/**
 * Dedicated Reunion Awakening poses matching the dialogue ("ajoelhados em volta de Frisk",
 * reaching out, relieved breath, helping Frisk stand back up).
 */
export function drawAwakeningPoseSprite(
  ctx: CanvasRenderingContext2D,
  who: 'toriel' | 'asgore' | 'blue' | 'zack' | 'undyne' | 'alphys' | 'frisk',
  centerX: number,
  groundY: number,
  pose: AwakeningPose,
  time: number
): void {
  const x = Math.round(centerX);
  const breathe = Math.sin(time * 2.4 + x * 0.1) * 0.5;
  const kneeDrop = pose === 'kneeling' ? 6 : pose === 'reaching' ? 5 : pose === 'helping_up' ? 3 : 0;
  const y = Math.round(groundY + breathe);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  fillEllipseSafe(ctx, x, groundY + 1, who === 'asgore' ? 12 : 8.5, 2.8);

  if (who === 'frisk') {
    if (pose === 'kneeling') {
      // Resting/waking seated on golden flowers (paleta oficial V4.3)
      px(ctx, x - 6, y - 4, 12, 4, '#24345c');
      px(ctx, x - 5, y - 12, 10, 8, '#1fa6f2');
      px(ctx, x - 5, y - 10, 10, 2, '#f05ea8');
      px(ctx, x - 5, y - 7, 10, 1, '#f05ea8');
      px(ctx, x - 5, y - 20, 10, 8, '#f5c79e');
      px(ctx, x - 6, y - 21, 12, 4, '#5e371f');
      px(ctx, x - 3, y - 16, 2, 1, '#1a1118');
      px(ctx, x + 2, y - 16, 2, 1, '#1a1118');
    } else if (pose === 'helping_up') {
      // Rising halfway with one arm reaching upward (paleta oficial V4.3)
      px(ctx, x - 4, y - 7, 3, 7, '#24345c');
      px(ctx, x + 1, y - 5, 3, 5, '#24345c');
      px(ctx, x - 5, y - 15, 10, 8, '#1fa6f2');
      px(ctx, x - 5, y - 13, 10, 2, '#f05ea8');
      px(ctx, x - 5, y - 10, 10, 1, '#f05ea8');
      px(ctx, x + 4, y - 18, 3, 6, '#f5c79e');
      px(ctx, x - 5, y - 23, 10, 8, '#f5c79e');
      px(ctx, x - 6, y - 24, 12, 4, '#5e371f');
      px(ctx, x - 3, y - 19, 2, 1, '#1a1118');
      px(ctx, x + 2, y - 19, 2, 1, '#1a1118');
    } else {
      drawArt(ctx, 'frisk', x, y);
    }
    return;
  }

  const palette: Record<
    Exclude<typeof who, 'frisk'>,
    { body: string; trim: string; head: string; leg: string; eye: string; h: number }
  > = {
    toriel: { body: '#6836a3', trim: '#f4f0f7', head: '#faf7f2', leg: '#431e70', eye: '#5c182a', h: 20 },
    asgore: { body: '#622b8c', trim: '#f5cb42', head: '#f7f3ed', leg: '#383e52', eye: '#5c2418', h: 24 },
    blue: { body: '#2c76e0', trim: '#f4f8ff', head: '#f5c9a4', leg: '#1f212e', eye: '#1a1426', h: 16 },
    zack: { body: '#e6ecf4', trim: '#d62834', head: '#f5c9a4', leg: '#3e4659', eye: '#1a1420', h: 18 },
    undyne: { body: '#465475', trim: '#9aa8c4', head: '#3eace0', leg: '#283148', eye: '#ffe24a', h: 19 },
    alphys: { body: '#f7f8fc', trim: '#c6cddb', head: '#f2d34e', leg: '#f2d34e', eye: '#1a1520', h: 15 },
  };
  const p = palette[who];
  const bodyTop = y - p.h + kneeDrop;

  // Kneeling folded legs / standing legs
  if (kneeDrop > 0) {
    px(ctx, x - 7, y - 4, 14, 4, p.leg);
    px(ctx, x - 5, y - 3, 10, 2, who === 'blue' ? '#f49cbb' : p.trim);
  } else {
    px(ctx, x - 4, y - 6, 3, 6, p.leg);
    px(ctx, x + 1, y - 6, 3, 6, p.leg);
    if (who === 'blue') {
      px(ctx, x - 4, y - 2, 3, 2, '#f49cbb'); // chinelos rosa
      px(ctx, x + 1, y - 2, 3, 2, '#f49cbb');
    } else if (who === 'zack') {
      px(ctx, x - 4, y - 2, 3, 2, '#1f2430'); // botas escuras
      px(ctx, x + 1, y - 2, 3, 2, '#1f2430');
    }
  }

  // Torso
  px(ctx, x - 6, bodyTop, 12, p.h - 4 - kneeDrop, p.body);
  px(ctx, x - 3, bodyTop + 1, 6, Math.max(4, p.h - 7 - kneeDrop), p.trim);
  if (who === 'toriel') {
    px(ctx, x - 2, bodyTop + 5, 4, 2, '#f0ca55'); // detalhe dourado da runa
  } else if (who === 'zack') {
    px(ctx, x - 6, bodyTop, 12, 3, '#d62834'); // cachecol vermelho
    px(ctx, x - 6, bodyTop + Math.max(4, p.h - 8 - kneeDrop), 12, 2, '#e8bc4a'); // cinto dourado
  } else if (who === 'asgore') {
    px(ctx, x - 5, bodyTop + 1, 10, Math.max(4, p.h - 8 - kneeDrop), '#69738c'); // peitoral de aço
    px(ctx, x - 3, bodyTop + 2, 6, 2, '#f5cb42'); // brasão dourado
  }

  // Arms based on emotional pose
  if (pose === 'reaching' || pose === 'helping_up') {
    const dir = x > 160 ? -1 : 1;
    px(ctx, x + (dir > 0 ? 5 : -11), bodyTop + 2, 6, 3, p.body);
    px(ctx, x + (dir > 0 ? 10 : -13), bodyTop + 2, 3, 3, p.head);
  } else if (pose === 'relieved') {
    // Hand over heart / relaxed shoulders
    px(ctx, x - 6, bodyTop + 3, 4, 4, p.head);
    px(ctx, x + 4, bodyTop + 4, 3, 5, p.body);
  } else {
    px(ctx, x - 8, bodyTop + 2, 2, 6, p.body);
    px(ctx, x + 6, bodyTop + 2, 2, 6, p.body);
  }

  // Head
  const headY = bodyTop - 10;
  px(ctx, x - 5, headY, 10, 10, p.head);
  if (who === 'toriel' || who === 'asgore') {
    px(ctx, x - 7, headY + 1, 2, 7, who === 'asgore' ? '#ebb543' : p.head);
    px(ctx, x + 5, headY + 1, 2, 7, who === 'asgore' ? '#ebb543' : p.head);
    px(ctx, x - 5, headY - 3, 2, 3, '#f2e6cc');
    px(ctx, x + 3, headY - 3, 2, 3, '#f2e6cc');
    if (who === 'asgore') {
      px(ctx, x - 5, headY - 1, 10, 4, '#ebb543'); // juba loira
      px(ctx, x - 4, headY - 4, 8, 3, '#f5cb42'); // coroa dourada
      px(ctx, x - 1, headY - 3, 2, 2, '#d92838'); // gema rubi
    }
  } else if (who === 'blue') {
    px(ctx, x - 6, headY - 1, 12, 5, '#2b6de0'); // cabelo azul
    px(ctx, x - 5, headY - 4, 3, 3, '#f8fbff'); // orelha de lobo branca
    px(ctx, x - 4, headY - 3, 1, 2, '#f29ab8'); // interior rosa
    px(ctx, x + 2, headY - 4, 3, 3, '#f8fbff');
    px(ctx, x + 3, headY - 3, 1, 2, '#f29ab8');
  } else if (who === 'zack') {
    px(ctx, x - 6, headY - 2, 12, 6, '#59331f'); // cabelo castanho
    px(ctx, x - 4, headY + 3, 2, 1, '#3b2012');
    px(ctx, x + 2, headY + 3, 2, 1, '#3b2012');
  } else if (who === 'undyne') {
    px(ctx, x - 3, headY - 5, 6, 5, '#d9262f'); // rabo de cavalo vermelho
    px(ctx, x + 1, headY + 3, 3, 2, '#110c19'); // tapa-olho no olho esquerdo (direita do observador)
  } else if (who === 'alphys') {
    px(ctx, x - 4, headY + 2, 3, 3, '#3b374a'); // aro esquerdo
    px(ctx, x - 3, headY + 3, 2, 1, '#ffffff'); // brilho óculos
    px(ctx, x + 1, headY + 2, 3, 3, '#3b374a'); // aro direito
    px(ctx, x + 2, headY + 3, 2, 1, '#ffffff');
  }

  // Eyes (soft happy arcs when relieved, alert warm dots when kneeling/reaching)
  if (pose === 'relieved') {
    px(ctx, x - 3, headY + 4, 2, 1, who === 'undyne' ? '#110c19' : p.eye);
    if (who !== 'undyne') px(ctx, x + 1, headY + 4, 2, 1, p.eye);
  } else {
    px(ctx, x - 3, headY + 4, 2, 2, p.eye);
    if (who !== 'undyne') px(ctx, x + 1, headY + 4, 2, 2, p.eye);
  }
}

/** Pixel-art small white dog for the neutral_dog_ruler throne cameo. */
export function drawSmallWhiteDog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  sleeping = true
): void {
  const breathe = Math.round(Math.sin(time * 2.2) * 0.6);
  // Shadow
  px(ctx, x - 11, y + 6, 22, 3, 'rgba(0,0,0,0.45)');
  // Fluffy white body
  px(ctx, x - 10, y - 4 + breathe, 20, 10 - breathe, '#f5f6fa');
  px(ctx, x - 12, y - 2 + breathe, 2, 6, '#e2e6f0');
  px(ctx, x + 10, y - 1 + breathe, 3, 5, '#f5f6fa'); // curled tail
  // Head
  px(ctx, x - 9, y - 10 + breathe, 12, 9, '#ffffff');
  // Pointy ears
  px(ctx, x - 9, y - 13 + breathe, 3, 4, '#ffffff');
  px(ctx, x - 1, y - 13 + breathe, 3, 4, '#ffffff');
  // Paws
  px(ctx, x - 7, y + 4, 4, 3, '#e2e6f0');
  px(ctx, x + 2, y + 4, 4, 3, '#e2e6f0');
  if (sleeping) {
    // Closed peaceful eyes + nose
    px(ctx, x - 6, y - 6 + breathe, 2, 1, '#1e1c26');
    px(ctx, x - 1, y - 6 + breathe, 2, 1, '#1e1c26');
    px(ctx, x - 4, y - 4 + breathe, 2, 1, '#1e1c26');
    // Floating Zzz
    const zy = Math.round((time * 10) % 14);
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0.2, 1 - zy / 14).toFixed(2)})`;
    ctx.font = 'bold 6px monospace';
    ctx.fillText('z', x + 10, y - 8 - zy);
    ctx.fillText('Z', x + 15, y - 14 - zy * 0.7);
  } else {
    px(ctx, x - 6, y - 7 + breathe, 2, 2, '#1e1c26');
    px(ctx, x - 1, y - 7 + breathe, 2, 2, '#1e1c26');
    px(ctx, x - 4, y - 4 + breathe, 2, 2, '#1e1c26');
  }
}

export interface NeutralSceneBeatProfile {
  camX: number;
  camY: number;
  dim: number;
  accent: string;
  mood:
    | 'warm'
    | 'tense'
    | 'rebellion'
    | 'ruins'
    | 'stage'
    | 'royal'
    | 'somber'
    | 'evac'
    | 'call'
    | 'memory'
    | 'bond'
    | 'flowey';
  banner: 'none' | 'rebellion' | 'fallen' | 'spears' | 'shelter' | 'monitors';
  spotlight: 'none' | 'center' | 'left' | 'right' | 'dual' | 'dog' | 'flowey';
}

export const NEUTRAL_SCENE_BEAT_PROFILES: Record<string, NeutralSceneBeatProfile> = {
  call_start: { camX: 0, camY: 0, dim: 0.25, accent: '#38b6ff', mood: 'call', banner: 'none', spotlight: 'left' },
  call_end: { camX: 0, camY: -3, dim: 0.22, accent: '#c9d8ff', mood: 'call', banner: 'none', spotlight: 'center' },
  flowey_after: { camX: 0, camY: 0, dim: 0.5, accent: '#ffe44d', mood: 'flowey', banner: 'none', spotlight: 'flowey' },
  throne_council: { camX: 0, camY: -1, dim: 0.02, accent: '#f2c14e', mood: 'warm', banner: 'none', spotlight: 'center' },
  toriel_peace: { camX: 12, camY: 0, dim: 0, accent: '#f4c842', mood: 'warm', banner: 'none', spotlight: 'left' },
  zack_hope: { camX: -12, camY: 0, dim: 0, accent: '#ff7a66', mood: 'warm', banner: 'none', spotlight: 'right' },
  undyne_salute: { camX: -16, camY: -1, dim: 0.04, accent: '#4a98ff', mood: 'royal', banner: 'spears', spotlight: 'right' },
  blue_undyne_bond: { camX: -4, camY: 0, dim: 0.05, accent: '#38b6ff', mood: 'bond', banner: 'none', spotlight: 'center' },
  blue_undyne_memory: { camX: 10, camY: 2, dim: 0.34, accent: '#38b6ff', mood: 'memory', banner: 'none', spotlight: 'left' },
  tense_hall: { camX: 0, camY: 0, dim: 0.16, accent: '#c94a3e', mood: 'tense', banner: 'none', spotlight: 'none' },
  toriel_worried: { camX: 14, camY: 0, dim: 0.18, accent: '#e6b84d', mood: 'tense', banner: 'none', spotlight: 'left' },
  undyne_betrayed: { camX: -18, camY: -2, dim: 0.18, accent: '#e8413a', mood: 'rebellion', banner: 'spears', spotlight: 'right' },
  undyne_cold: { camX: -14, camY: 1, dim: 0.28, accent: '#6284ad', mood: 'somber', banner: 'none', spotlight: 'right' },
  rebellion_banner: { camX: 0, camY: -2, dim: 0.14, accent: '#e8413a', mood: 'rebellion', banner: 'rebellion', spotlight: 'center' },
  undyne_rebellion: { camX: 0, camY: -3, dim: 0.1, accent: '#ff5247', mood: 'rebellion', banner: 'rebellion', spotlight: 'center' },
  toriel_ruins_exile: { camX: 6, camY: 1, dim: 0.14, accent: '#b86be0', mood: 'ruins', banner: 'none', spotlight: 'left' },
  brothers_visit: { camX: 0, camY: 0, dim: 0.06, accent: '#f4c842', mood: 'ruins', banner: 'none', spotlight: 'center' },
  empty_banner: { camX: 0, camY: 1, dim: 0.28, accent: '#8a8296', mood: 'somber', banner: 'fallen', spotlight: 'center' },
  blue_toriel_maternal: { camX: 4, camY: 1, dim: 0.08, accent: '#d99bff', mood: 'ruins', banner: 'none', spotlight: 'center' },
  undyne_throne: { camX: 0, camY: -2, dim: 0.06, accent: '#4a98ff', mood: 'royal', banner: 'spears', spotlight: 'center' },
  undyne_zack_guard: { camX: -14, camY: 0, dim: 0.1, accent: '#ff7a66', mood: 'royal', banner: 'spears', spotlight: 'right' },
  mettaton_stage: { camX: 0, camY: -1, dim: 0.02, accent: '#ff52b8', mood: 'stage', banner: 'none', spotlight: 'dual' },
  mettaton_alphys: { camX: 16, camY: 1, dim: 0.22, accent: '#ffd659', mood: 'evac', banner: 'monitors', spotlight: 'left' },
  zack_throne: { camX: 0, camY: -1, dim: 0.08, accent: '#ff6e59', mood: 'royal', banner: 'none', spotlight: 'center' },
  zack_blue_throne: { camX: 8, camY: 0, dim: 0.1, accent: '#38b6ff', mood: 'royal', banner: 'none', spotlight: 'center' },
  dog_throne: { camX: 0, camY: 2, dim: 0.04, accent: '#ffe44d', mood: 'warm', banner: 'none', spotlight: 'dog' },
  empty_dark_throne: { camX: 0, camY: 0, dim: 0.4, accent: '#756e87', mood: 'somber', banner: 'fallen', spotlight: 'center' },
  alphys_isolated: { camX: -18, camY: 1, dim: 0.34, accent: '#ffd659', mood: 'evac', banner: 'monitors', spotlight: 'right' },
  empty_throne: { camX: 0, camY: 0, dim: 0.28, accent: '#8a8296', mood: 'somber', banner: 'none', spotlight: 'center' },
  alphys_evac: { camX: 0, camY: 0, dim: 0.16, accent: '#ff9632', mood: 'evac', banner: 'shelter', spotlight: 'center' },
  alphys_evac_mtt: { camX: -8, camY: 0, dim: 0.18, accent: '#ff52b8', mood: 'evac', banner: 'shelter', spotlight: 'right' },
  mixed_call: { camX: 0, camY: 0, dim: 0.18, accent: '#38b6ff', mood: 'call', banner: 'none', spotlight: 'center' },
};

export function resolveNeutralSceneBeatProfile(endingId: string, sceneBeat?: string): NeutralSceneBeatProfile {
  if (sceneBeat && NEUTRAL_SCENE_BEAT_PROFILES[sceneBeat]) {
    return NEUTRAL_SCENE_BEAT_PROFILES[sceneBeat];
  }
  const fallbackByEnding: Record<string, string> = {
    neutral_family: 'throne_council',
    neutral_betrayed_undyne: 'tense_hall',
    neutral_exiled_queen_rebellion: 'rebellion_banner',
    neutral_undyne_ruler: 'undyne_throne',
    neutral_mettaton_ruler: 'mettaton_stage',
    neutral_zack_ruler: 'zack_throne',
    neutral_dog_ruler: 'dog_throne',
    neutral_leaderless: 'empty_throne',
    neutral_alphys_evacuation: 'alphys_evac',
    neutral_mixed_default: 'mixed_call',
  };
  return NEUTRAL_SCENE_BEAT_PROFILES[fallbackByEnding[endingId] ?? 'mixed_call'];
}

/**
 * Renders a dedicated animated pixel-art scene for each V3.9 Neutral ending,
 * dynamically staged by `sceneBeat` and `beatTime`.
 * Strictly avoids drawing dead characters and never depicts a broken Barrier.
 */
export function drawNeutralEndingScene(
  ctx: CanvasRenderingContext2D,
  endingId: string,
  variation: string | undefined,
  time: number,
  alive: Set<string>,
  isFloweyAfterCall: boolean,
  sceneBeat?: string,
  beatTime = 1
): void {
  const effectiveBeat = isFloweyAfterCall ? 'flowey_after' : sceneBeat;
  const profile = resolveNeutralSceneBeatProfile(endingId, effectiveBeat);
  const bt = Math.max(0, beatTime);
  const rawEase = Math.min(1, bt / 0.65);
  const ease = 1 - (1 - rawEase) * (1 - rawEase); // smooth ease-out

  // Base background gradient / palette per ending
  const bgMap: Record<string, { sky: string; floor: string; pillar: string; glow: string }> = {
    neutral_family: { sky: '#18142b', floor: '#382a1e', pillar: '#2b2016', glow: '#f2c14e' },
    neutral_betrayed_undyne: { sky: '#1c1118', floor: '#2b2220', pillar: '#1d1414', glow: '#c94a3e' },
    neutral_exiled_queen_rebellion: { sky: '#1a1026', floor: '#2c1938', pillar: '#3f2252', glow: '#b86be0' },
    neutral_undyne_ruler: { sky: '#101b33', floor: '#1c2b47', pillar: '#121d33', glow: '#4a98ff' },
    neutral_mettaton_ruler: { sky: '#240f2e', floor: '#3b1c47', pillar: '#220f2b', glow: '#ff52b8' },
    neutral_zack_ruler: { sky: '#211418', floor: '#362326', pillar: '#26181a', glow: '#ff6e59' },
    neutral_dog_ruler: { sky: '#1b1626', floor: '#3a2d20', pillar: '#2b2117', glow: '#ffe44d' },
    neutral_leaderless: { sky: '#0e0d14', floor: '#1c1a24', pillar: '#121018', glow: '#666075' },
    neutral_alphys_evacuation: { sky: '#1c1a10', floor: '#2b2619', pillar: '#1e1a12', glow: '#ffd659' },
    neutral_mixed_default: { sky: '#120d1e', floor: '#211a30', pillar: '#161121', glow: '#38b6ff' },
  };
  const pal = isFloweyAfterCall
    ? { sky: '#06040a', floor: '#100c15', pillar: '#0c0810', glow: '#ffe44d' }
    : profile.mood === 'ruins'
      ? { sky: '#21122e', floor: '#331d42', pillar: '#4b2b63', glow: '#d99bff' }
      : profile.mood === 'memory'
        ? { sky: '#0f1626', floor: '#182133', pillar: '#121826', glow: '#38b6ff' }
        : bgMap[endingId] ?? bgMap.neutral_mixed_default;

  ctx.fillStyle = pal.sky;
  ctx.fillRect(0, 0, 320, 128);

  if (isFloweyAfterCall) {
    // Tightening pulsing yellow spotlight on Flowey in pitch dark after the phone call ends
    const pulse = 32 + Math.sin(time * 3.1) * 4 + (1 - ease) * 18;
    ctx.fillStyle = 'rgba(255,228,77,0.11)';
    ctx.beginPath();
    ctx.arc(160, 72, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,228,77,0.05)';
    ctx.beginPath();
    ctx.arc(160, 72, pulse + 18, 0, Math.PI * 2);
    ctx.fill();
    // Subtle dark vignette lines
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let vy = 22; vy < 126; vy += 6) {
      if ((vy + Math.floor(time * 12)) % 18 === 0) ctx.fillRect(0, vy, 320, 1);
    }
    const fy = Math.round(30 + (1 - ease) * 10);
    drawPortrait(ctx, 'flowey_hesitant', 132, fy, 56);
    if (rawEase < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(0.42 * (1 - ease)).toFixed(3)})`;
      ctx.fillRect(0, 0, 320, 128);
    }
    return;
  }

  // Gentle camera drift per sceneBeat (clamped so floor/pillars always cover cleanly)
  const driftX = Math.round(profile.camX * ease + Math.sin(time * 0.7) * 1.4);
  const driftY = Math.round(profile.camY * ease);

  ctx.save();
  ctx.translate(driftX, driftY);

  // Subtle floor horizon & pillars (Barrier always remains sealed in background)
  ctx.fillStyle = pal.floor;
  ctx.fillRect(-32, 92, 384, 52);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(-32, 92, 384, 1);

  // Pillars framing the room
  for (const pxX of [18, 286]) {
    ctx.fillStyle = pal.pillar;
    ctx.fillRect(pxX, 10, 16, 86);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(pxX + 2, 10, 2, 86);
  }

  // Golden carpet
  ctx.fillStyle =
    profile.mood === 'ruins'
      ? '#6e2535'
      : endingId === 'neutral_mettaton_ruler'
        ? '#7a2c6b'
        : endingId === 'neutral_undyne_ruler'
          ? '#244b85'
          : endingId === 'neutral_leaderless' || profile.mood === 'memory'
            ? '#2a2a38'
            : '#7a5c28';
  ctx.fillRect(118, 92, 84, 48);

  // Royal throne silhouette (or Ruins archway / shelter wall depending on sceneBeat!)
  const isRuinsScene =
    profile.mood === 'ruins' ||
    (endingId === 'neutral_exiled_queen_rebellion' && variation === 'toriel_resigns_with_blue');
  const isShelterScene = profile.banner === 'shelter' || endingId === 'neutral_alphys_evacuation';

  if (isRuinsScene) {
    // Quiet Ruins archway with warm hearth glow
    ctx.fillStyle = '#4f2866';
    ctx.fillRect(98, 36, 124, 56);
    ctx.fillStyle = '#261433';
    ctx.fillRect(128, 46, 64, 46);
    ctx.fillStyle = 'rgba(244,200,66,0.14)';
    ctx.fillRect(132, 50, 56, 42);
    // Small teacup glint on maternal beat
    if (effectiveBeat === 'blue_toriel_maternal') {
      ctx.fillStyle = '#fff0d6';
      ctx.fillRect(157, 86, 6, 4);
      const steam = Math.round((time * 8) % 8);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(159, 82 - steam, 1, 3);
      ctx.fillRect(161, 80 - steam * 0.6, 1, 2);
    }
  } else if (!isShelterScene && profile.mood !== 'memory') {
    ctx.fillStyle = '#3b2b1e';
    ctx.fillRect(138, 42, 44, 52);
    ctx.fillStyle = '#a87d2e';
    ctx.fillRect(138, 42, 44, 4);
    ctx.fillRect(136, 68, 48, 26);
    ctx.fillStyle = '#731e2c';
    ctx.fillRect(142, 72, 36, 16);
  }

  // Beat-specific backdrop banners / spears / monitors
  if (profile.banner === 'rebellion') {
    const drop = Math.round(ease * 38);
    ctx.fillStyle = '#8f1d27';
    ctx.fillRect(72, 16, 18, drop);
    ctx.fillRect(230, 16, 18, drop);
    ctx.fillStyle = '#f2b838';
    ctx.fillRect(72, 14, 18, 3);
    ctx.fillRect(230, 14, 18, 3);
  } else if (profile.banner === 'fallen') {
    ctx.fillStyle = '#473647';
    ctx.fillRect(88, 76, 36, 10);
    ctx.fillRect(198, 78, 32, 8);
  } else if (profile.banner === 'spears') {
    const spearRise = Math.round((1 - ease) * 18);
    ctx.fillStyle = '#4a98ff';
    ctx.fillRect(122, 30 + spearRise, 3, 60 - spearRise);
    ctx.fillRect(195, 30 + spearRise, 3, 60 - spearRise);
    ctx.fillStyle = '#a6e3ff';
    ctx.fillRect(121, 26 + spearRise, 5, 6);
    ctx.fillRect(194, 26 + spearRise, 5, 6);
  } else if (profile.banner === 'monitors') {
    ctx.fillStyle = '#18242e';
    ctx.fillRect(58, 38, 48, 30);
    ctx.fillRect(216, 38, 48, 30);
    const flicker = Math.floor(time * 4) % 2 === 0 ? '#48e5d8' : '#266b70';
    ctx.fillStyle = flicker;
    ctx.fillRect(62, 42, 40, 22);
    ctx.fillRect(220, 42, 40, 22);
  }

  // Sealed Barrier hint glow at top center (reminds visually that Barrier is always intact)
  const bPulse = (effectiveBeat === 'call_end' ? 0.14 : 0.08) + Math.sin(time * 1.8) * 0.03;
  ctx.fillStyle = `rgba(210,225,255,${bPulse.toFixed(3)})`;
  ctx.fillRect(108, 12, 104, 22);
  ctx.strokeStyle = effectiveBeat === 'call_end' ? 'rgba(220,235,255,0.48)' : 'rgba(210,225,255,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(108, 12, 104, 22);

  // Beat-specific spotlight beams
  if (profile.spotlight === 'dual') {
    const sweep = Math.sin(time * 2.2) * 26;
    ctx.fillStyle = 'rgba(255,82,184,0.13)';
    ctx.beginPath();
    ctx.moveTo(56, 0);
    ctx.lineTo(132 + sweep, 104);
    ctx.lineTo(188 + sweep, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(130,210,255,0.09)';
    ctx.beginPath();
    ctx.moveTo(264, 0);
    ctx.lineTo(132 - sweep, 104);
    ctx.lineTo(188 - sweep, 104);
    ctx.closePath();
    ctx.fill();
  } else if (profile.spotlight === 'dog') {
    const radius = 34 + Math.sin(time * 2.0) * 3;
    ctx.fillStyle = 'rgba(255,228,77,0.13)';
    ctx.beginPath();
    ctx.arc(160, 74, radius, 0, Math.PI * 2);
    ctx.fill();
  } else if (profile.spotlight === 'left' || profile.spotlight === 'right' || profile.spotlight === 'center') {
    const sx = profile.spotlight === 'left' ? 120 : profile.spotlight === 'right' ? 200 : 160;
    ctx.fillStyle = `${profile.accent}1a`;
    ctx.beginPath();
    ctx.moveTo(sx - 20, 0);
    ctx.lineTo(sx - 48, 108);
    ctx.lineTo(sx + 48, 108);
    ctx.lineTo(sx + 20, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Phone signal wave bars on call_start / mixed_call
  if (effectiveBeat === 'call_start' || effectiveBeat === 'mixed_call') {
    for (let i = 0; i < 4; i++) {
      const h = 4 + Math.abs(Math.sin(time * 5 + i * 0.9)) * 10;
      ctx.fillStyle = `${profile.accent}88`;
      ctx.fillRect(26 + i * 5, 58 - Math.round(h / 2), 3, Math.round(h));
    }
  }

  // Ambient sparkles / embers / leaves / snow-dust based on mood
  const particleCount = profile.mood === 'somber' ? 8 : 12;
  for (let i = 0; i < particleCount; i++) {
    const speed = profile.mood === 'stage' ? 18 : profile.mood === 'rebellion' ? 12 : profile.mood === 'memory' ? 5 : 7;
    const sx = ((i * 37 + Math.round(time * speed)) % 340) - 10;
    const sy = (i * 23 + Math.round(Math.sin(time * 1.4 + i) * 7)) % 88 + 10;
    ctx.fillStyle =
      profile.mood === 'somber'
        ? 'rgba(180,175,200,0.22)'
        : profile.mood === 'ruins'
          ? 'rgba(201,138,44,0.45)'
          : `${profile.accent}55`;
    ctx.fillRect(sx, sy, profile.mood === 'stage' || profile.mood === 'ruins' ? 3 : 2, profile.mood === 'stage' ? 3 : 2);
  }

  // Scene-specific living actors (NEVER render dead characters!)
  const drawActor = (
    who: 'blue' | 'toriel' | 'asgore' | 'undyne' | 'alphys' | 'zack',
    x: number,
    y: number,
    pose: AwakeningPose = 'relieved'
  ) => {
    drawAwakeningPoseSprite(ctx, who, Math.round(x), Math.round(y), pose, time);
  };

  if (effectiveBeat === 'blue_undyne_memory') {
    // Quiet emotional remembrance — NEVER draws Undyne alive!
    if (alive.has('Blue')) drawActor('blue', 132 - (1 - ease) * 14, 94, 'kneeling');
    // Single floating cyan light representing the memory of Undyne
    const floatY = Math.round(Math.sin(time * 1.6) * 4);
    ctx.fillStyle = 'rgba(56,182,255,0.22)';
    ctx.beginPath();
    ctx.arc(192, 68 + floatY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a6e3ff';
    ctx.fillRect(191, 67 + floatY, 2, 2);
  } else if (effectiveBeat === 'blue_undyne_bond') {
    // Only renders Undyne if she is truly alive in this timeline!
    const spread = 24 + (1 - ease) * 20;
    if (alive.has('Blue')) drawActor('blue', 160 - spread, 94);
    if (alive.has('Undyne')) drawActor('undyne', 160 + spread, 92);
    if (alive.has('Toriel') && endingId === 'neutral_family') drawActor('toriel', 96, 92);
    if (alive.has('Zack') && endingId === 'neutral_family') drawActor('zack', 224, 92);
  } else {
    switch (endingId) {
      case 'neutral_family': {
        const slide = (1 - ease) * 12;
        if (alive.has('Toriel')) {
          drawActor('toriel', effectiveBeat === 'toriel_peace' ? 124 : 132 - slide, 92);
        }
        if (alive.has('Blue')) {
          drawActor('blue', effectiveBeat === 'toriel_peace' ? 148 : 158, 94);
        }
        if (alive.has('Zack')) {
          drawActor('zack', effectiveBeat === 'zack_hope' ? 186 : 184 + slide * 0.6, 92);
        }
        if (alive.has('Undyne')) {
          drawActor('undyne', effectiveBeat === 'undyne_salute' ? 196 : 210 + slide, 92);
        }
        break;
      }
      case 'neutral_betrayed_undyne': {
        const gap = effectiveBeat === 'undyne_cold' ? 14 : 0;
        if (alive.has('Toriel')) {
          drawActor('toriel', effectiveBeat === 'toriel_worried' ? 136 : 142 - gap * 0.5, 92, 'kneeling');
        }
        if (alive.has('Undyne')) {
          const ux = effectiveBeat === 'undyne_betrayed' ? 182 - ease * 6 : 194 + gap;
          drawActor('undyne', ux, 92, effectiveBeat === 'undyne_betrayed' ? 'reaching' : 'relieved');
        }
        if (alive.has('Blue')) drawActor('blue', 106 - gap * 0.4, 94);
        break;
      }
      case 'neutral_exiled_queen_rebellion': {
        if (variation === 'undyne_rebellion') {
          if (effectiveBeat === 'toriel_ruins_exile' || effectiveBeat === 'brothers_visit') {
            if (alive.has('Toriel')) drawActor('toriel', 152, 92, 'kneeling');
            if (effectiveBeat === 'brothers_visit') {
              if (alive.has('Blue')) drawActor('blue', 180 + (1 - ease) * 14, 94);
              if (alive.has('Zack')) drawActor('zack', 204 + (1 - ease) * 18, 92);
            }
          } else {
            if (alive.has('Undyne')) drawActor('undyne', 160, 86, 'reaching');
            if (alive.has('Blue')) drawActor('blue', 118, 94);
            if (alive.has('Zack')) drawActor('zack', 202, 94);
          }
        } else {
          // Toriel returned to Ruins with Blue visiting maternally (NO Undyne!)
          if (alive.has('Toriel')) drawActor('toriel', 148, 92, 'relieved');
          if (alive.has('Blue')) {
            const bx = effectiveBeat === 'blue_toriel_maternal' ? 172 : 182 + (1 - ease) * 10;
            drawActor('blue', bx, 94);
          }
          if (effectiveBeat === 'blue_toriel_maternal' && alive.has('Zack')) {
            drawActor('zack', 204, 92);
          }
        }
        break;
      }
      case 'neutral_undyne_ruler': {
        if (alive.has('Undyne')) {
          drawActor('undyne', 160, 84, effectiveBeat === 'undyne_throne' ? 'reaching' : 'relieved');
        }
        if (alive.has('Zack')) {
          drawActor('zack', effectiveBeat === 'undyne_zack_guard' ? 190 : 198, 94);
        }
        if (alive.has('Blue')) drawActor('blue', 122, 94);
        break;
      }
      case 'neutral_mettaton_ruler': {
        if (effectiveBeat !== 'mettaton_alphys') {
          drawPortrait(ctx, 'mettaton_ex', 132, Math.round(30 + (1 - ease) * 8), 56);
        } else {
          drawPortrait(ctx, 'mettaton_ex', 194, 38, 42);
        }
        if (alive.has('Alphys')) {
          drawActor('alphys', effectiveBeat === 'mettaton_alphys' ? 116 : 96, 94);
        }
        if (alive.has('Zack') && effectiveBeat !== 'mettaton_alphys') {
          drawActor('zack', 224, 94);
        }
        break;
      }
      case 'neutral_zack_ruler': {
        const crownBob = Math.round(Math.sin(time * 2.8) * 0.8);
        if (alive.has('Zack')) drawActor('zack', 160, 84);
        if (alive.has('Blue')) {
          const bx = effectiveBeat === 'zack_blue_throne' ? 136 : 124 - (1 - ease) * 10;
          drawActor('blue', bx, 94);
        }
        // Small golden paper crown
        px(ctx, 155, 50 + crownBob, 10, 4, '#ffe44d');
        px(ctx, 155, 48 + crownBob, 2, 2, '#ffe44d');
        px(ctx, 159, 47 + crownBob, 2, 3, '#ffe44d');
        px(ctx, 163, 48 + crownBob, 2, 2, '#ffe44d');
        break;
      }
      case 'neutral_dog_ruler': {
        // Cute sleeping white dog on the golden cushion + tiny crown beside it
        drawSmallWhiteDog(ctx, 160, 74, time, true);
        px(ctx, 174, 76, 8, 4, '#ffe44d');
        px(ctx, 174, 74, 2, 2, '#ffe44d');
        px(ctx, 180, 74, 2, 2, '#ffe44d');
        if (alive.has('Blue')) drawActor('blue', 108, 94);
        break;
      }
      case 'neutral_leaderless': {
        if (effectiveBeat === 'alphys_isolated') {
          if (alive.has('Alphys')) drawActor('alphys', 196, 94, 'kneeling');
          if (alive.has('Blue')) drawActor('blue', 88, 94);
        } else {
          if (alive.has('Blue')) drawActor('blue', 112, 94);
          if (variation === 'harsher' && alive.has('Alphys')) {
            drawActor('alphys', 222, 94, 'kneeling');
          }
        }
        break;
      }
      case 'neutral_alphys_evacuation': {
        // Emergency amber beacons & blast shelter wall
        ctx.fillStyle = '#332c1d';
        ctx.fillRect(72, 34, 176, 62);
        const doorSlide = Math.round(ease * 8);
        ctx.fillStyle = '#241f15';
        ctx.fillRect(74, 36, 12 + doorSlide, 58);
        ctx.fillRect(234 - doorSlide, 36, 12 + doorSlide, 58);
        ctx.fillStyle = Math.floor(time * 2.5) % 2 === 0 ? '#ff9632' : '#663c14';
        ctx.fillRect(84, 42, 8, 8);
        ctx.fillRect(228, 42, 8, 8);
        if (alive.has('Alphys')) {
          drawActor('alphys', effectiveBeat === 'alphys_evac_mtt' ? 142 : 160, 92);
        }
        if (alive.has('Mettaton') && (effectiveBeat === 'alphys_evac_mtt' || effectiveBeat === 'alphys_evac')) {
          drawPortrait(ctx, 'mettaton_ex', effectiveBeat === 'alphys_evac_mtt' ? 174 : 196, 48, 36);
        }
        break;
      }
      default: {
        if (alive.has('Blue')) drawActor('blue', 160, 92);
        break;
      }
    }
  }

  ctx.restore();

  // Gentle mood tint & smooth beat fade-in (never blocks input or harms text readability)
  if (profile.dim > 0) {
    ctx.fillStyle = `rgba(6,4,12,${profile.dim.toFixed(3)})`;
    ctx.fillRect(0, 0, 320, 128);
  }
  if (rawEase < 1) {
    ctx.fillStyle = `rgba(8,6,14,${(0.35 * (1 - ease)).toFixed(3)})`;
    ctx.fillRect(0, 0, 320, 128);
  }
}


