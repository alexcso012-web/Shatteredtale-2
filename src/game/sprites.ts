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
      // Ruins stone floor
      px(ctx, x, y, 16, 16, checker ? COLORS.ruinsFloor : COLORS.ruinsFloorAlt);
      if ((tx * 7 + ty * 13) % 5 === 0) {
        px(ctx, x + 3, y + 4, 4, 2, COLORS.ruinsFloorAccent);
        px(ctx, x + 9, y + 11, 3, 2, COLORS.ruinsFloorAccent);
      }
      break;
    }
    case 1: {
      // Purple Ruins brick wall
      px(ctx, x, y, 16, 16, COLORS.ruinsWallMid);
      px(ctx, x, y, 16, 2, COLORS.ruinsWallLight);
      px(ctx, x, y + 14, 16, 2, COLORS.ruinsWallDark);
      px(ctx, x + 7, y + 2, 1, 6, COLORS.ruinsWallDark);
      px(ctx, x, y + 8, 16, 1, COLORS.ruinsWallDark);
      px(ctx, x + 15, y + 9, 1, 5, COLORS.ruinsWallDark);
      break;
    }
    case 2: {
      // Autumn leaves / mossy Ruins path
      px(ctx, x, y, 16, 16, COLORS.ruinsFloor);
      px(ctx, x + 2, y + 3, 5, 4, COLORS.leavesRed);
      px(ctx, x + 8, y + 8, 5, 4, COLORS.leavesGold);
      px(ctx, x + 4, y + 10, 3, 3, COLORS.leavesRed);
      px(ctx, x + 10, y + 2, 3, 3, COLORS.leavesGold);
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
      // Snowdin snow floor
      px(ctx, x, y, 16, 16, checker ? COLORS.snowBase : '#e1ecfd');
      if ((tx * 5 + ty * 11) % 7 === 0) {
        px(ctx, x + 4, y + 5, 3, 2, COLORS.snowShade);
        px(ctx, x + 10, y + 11, 2, 2, '#ffffff');
      }
      break;
    }
    case 14: {
      // Snowdin packed snow trail
      px(ctx, x, y, 16, 16, checker ? COLORS.snowTrail : '#c1d4f0');
      px(ctx, x + 3, y + 3, 3, 2, '#9fb6db');
      px(ctx, x + 10, y + 10, 3, 2, '#9fb6db');
      break;
    }
    case 15: {
      // Frozen reflective ice floor
      px(ctx, x, y, 16, 16, COLORS.iceLight);
      px(ctx, x + 2, y + 2, 5, 2, '#ffffff');
      px(ctx, x + 7, y + 10, 6, 2, COLORS.iceDark);
      px(ctx, x, y + 15, 16, 1, COLORS.iceDark);
      break;
    }
    case 16: {
      // Snow-covered pine tree wall (layered evergreen canopy with snow caps)
      px(ctx, x, y, 16, 16, '#132620');
      // Bottom pine tier
      px(ctx, x + 1, y + 9, 14, 5, COLORS.pineDark);
      px(ctx, x + 2, y + 9, 12, 2, '#bdd4f2');
      // Middle pine tier
      px(ctx, x + 3, y + 5, 10, 5, COLORS.pineMid);
      px(ctx, x + 3, y + 5, 10, 2, COLORS.pineSnow);
      // Top pine crown
      px(ctx, x + 5, y + 1, 6, 4, COLORS.pineMid);
      px(ctx, x + 6, y + 0, 4, 3, '#ffffff');
      px(ctx, x + 5, y + 2, 6, 1, COLORS.pineSnow);
      // Dark trunk hint at bottom center
      px(ctx, x + 6, y + 14, 4, 2, '#3d281a');
      break;
    }
    case 17: {
      // Frozen river / icy gorge
      px(ctx, x, y, 16, 16, COLORS.riverDeep);
      const shimmer = Math.floor((time * 2 + tx) % 4);
      px(ctx, x + 2 + shimmer * 2, y + 4, 6, 1, COLORS.riverIce);
      px(ctx, x + 6 - shimmer, y + 11, 5, 1, '#79a6e8');
      break;
    }
    case 18: {
      // Wooden Snowdin bridge planks
      px(ctx, x, y, 16, 16, COLORS.woodBridge);
      px(ctx, x, y + 3, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y + 8, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y + 13, 16, 1, COLORS.woodBridgeAlt);
      px(ctx, x, y, 16, 1, '#dce9fc');
      break;
    }
    case 19: {
      // Snowdin wooden cabin wall
      px(ctx, x, y, 16, 16, COLORS.cabinWall);
      px(ctx, x, y, 16, 4, '#e6f0ff');
      px(ctx, x, y + 7, 16, 1, '#3d2418');
      px(ctx, x, y + 13, 16, 3, COLORS.cabinTrim);
      break;
    }
    case 20: {
      // Grillby's / Inn warm wood floor
      px(ctx, x, y, 16, 16, checker ? COLORS.tavernFloor : '#3c231a');
      px(ctx, x, y + 7, 16, 1, '#2b1811');
      break;
    }
    case 21: {
      // Waterfall dark slate cavern floor
      px(ctx, x, y, 16, 16, checker ? COLORS.wfStone : COLORS.wfStoneAlt);
      if ((tx * 5 + ty * 3) % 7 === 0) {
        px(ctx, x + 5, y + 7, 2, 1, '#25395e');
        px(ctx, x + 9, y + 11, 2, 1, '#2d4775');
      }
      break;
    }
    case 22: {
      // Waterfall deep glowing cavern wall
      px(ctx, x, y, 16, 16, COLORS.wfWall);
      px(ctx, x, y, 16, 4, COLORS.wfWallTop);
      px(ctx, x, y + 14, 16, 2, '#060c1a');
      if ((tx + ty) % 3 === 0) {
        px(ctx, x + 5, y + 7, 3, 2, '#1f4978');
        px(ctx, x + 6, y + 7, 1, 1, '#58cfff');
      }
      break;
    }
    case 23: {
      // Animated bioluminescent shallow water
      px(ctx, x, y, 16, 16, COLORS.wfWaterDark);
      const shimmer = Math.floor((time * 2.6 + tx + ty * 0.5) % 4);
      px(ctx, x + 2 + shimmer * 2, y + 4, 5, 1, COLORS.wfWaterGlow);
      px(ctx, x + 7 - shimmer, y + 11, 6, 1, '#3196c4');
      break;
    }
    case 24: {
      // Rushing chasm / waterfall basin (solid)
      px(ctx, x, y, 16, 16, '#05152e');
      const flow = Math.floor((time * 7 + ty * 3) % 8);
      px(ctx, x + 3, y + flow, 2, 4, '#2b86bd');
      px(ctx, x + 10, y + ((flow + 4) % 8), 2, 4, '#5cf2ff');
      break;
    }
    case 25: {
      // Damp wooden boardwalk over Waterfall pools
      px(ctx, x, y, 16, 16, COLORS.wfBoardwalk);
      px(ctx, x, y + 4, 16, 1, COLORS.wfBoardwalkAlt);
      px(ctx, x, y + 9, 16, 1, COLORS.wfBoardwalkAlt);
      px(ctx, x, y + 14, 16, 1, '#241a24');
      px(ctx, x + 2, y + 2, 1, 1, '#6e6485');
      px(ctx, x + 13, y + 11, 1, 1, '#6e6485');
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
      }
      break;
    }
    case 27: {
      // Luminous lotus bridge from Bridge Seeds
      px(ctx, x, y, 16, 16, COLORS.wfWaterDark);
      px(ctx, x + 1, y + 1, 14, 14, COLORS.wfLotus);
      px(ctx, x + 3, y + 3, 10, 10, '#62f2c8');
      px(ctx, x + 6, y + 6, 4, 4, '#e0fff6');
      break;
    }
    case 28: {
      // Gaster Limbo monochrome floor
      px(ctx, x, y, 16, 16, checker ? '#15151a' : '#101014');
      if ((tx + ty) % 5 === 0) {
        px(ctx, x + 7, y + 7, 2, 2, '#282830');
      }
      break;
    }
    case 29: {
      // Hotland industrial steel catwalk floor
      px(ctx, x, y, 16, 16, checker ? COLORS.hotlandFloor : COLORS.hotlandFloorAlt);
      px(ctx, x, y + 15, 16, 1, '#260d0b');
      if ((tx + ty) % 4 === 0) {
        px(ctx, x + 2, y + 2, 2, 2, '#6e3229');
        px(ctx, x + 12, y + 11, 2, 2, '#6e3229');
      }
      break;
    }
    case 30: {
      // Hotland bubbling magma chasm (solid)
      px(ctx, x, y, 16, 16, COLORS.hotlandLava);
      const pulse = Math.floor((time * 3 + tx + ty) % 4);
      px(ctx, x + 2 + pulse * 2, y + 4, 5, 2, COLORS.hotlandLavaGlow);
      px(ctx, x + 7 - pulse, y + 10, 4, 2, '#ffe44d');
      break;
    }
    case 31: {
      // Hotland steel crimson wall
      px(ctx, x, y, 16, 16, COLORS.hotlandWall);
      px(ctx, x, y, 16, 3, '#522227');
      px(ctx, x, y + 14, 16, 2, '#140608');
      px(ctx, x + 6, y + 6, 4, 4, '#451c20');
      break;
    }
    case 32: {
      // Hotland steam vent metal grate
      px(ctx, x, y, 16, 16, COLORS.hotlandVent);
      for (let gy = 2; gy <= 12; gy += 4) {
        px(ctx, x + 2, y + gy, 12, 2, '#241418');
      }
      if (Math.sin(time * 5 + tx) > 0.75) {
        px(ctx, x + 5, y + 3, 6, 2, 'rgba(255,255,255,0.4)');
      }
      break;
    }
    case 33: {
      // Active red laser barrier (solid!)
      px(ctx, x, y, 16, 16, COLORS.hotlandFloorAlt);
      const beamColor = Math.sin(time * 18) > 0 ? '#ff3344' : '#ff8899';
      px(ctx, x + 6, y, 4, 16, beamColor);
      px(ctx, x + 7, y, 2, 16, '#ffffff');
      break;
    }
    case 34: {
      // MTT Resort marble / studio tile
      px(ctx, x, y, 16, 16, checker ? COLORS.resortMarble : COLORS.resortMarbleAlt);
      if ((tx * 3 + ty) % 5 === 0) {
        px(ctx, x + 3, y + 4, 4, 1, '#6e4e7d');
      }
      break;
    }
    case 35: {
      // CORE glowing cyber grid floor
      px(ctx, x, y, 16, 16, checker ? COLORS.coreFloor : '#112547');
      px(ctx, x, y, 16, 1, COLORS.coreGrid);
      px(ctx, x, y, 1, 16, COLORS.coreGrid);
      if ((tx + ty) % 4 === 0) {
        px(ctx, x + 6, y + 6, 4, 4, '#24588f');
      }
      break;
    }
    case 36: {
      // CORE dark cyber wall
      px(ctx, x, y, 16, 16, COLORS.coreWall);
      px(ctx, x, y, 16, 3, '#1f4478');
      px(ctx, x, y + 14, 16, 2, '#040a17');
      if ((tx + ty) % 2 === 0) {
        px(ctx, x + 6, y + 6, 4, 3, '#38b6ff');
      }
      break;
    }
    case 37: {
      // True Lab dark cold metal floor
      px(ctx, x, y, 16, 16, checker ? COLORS.trueLabFloor : '#11161f');
      px(ctx, x, y + 15, 16, 1, '#090c12');
      if ((tx + ty) % 5 === 0) {
        px(ctx, x + 4, y + 4, 3, 2, '#1f2b3a');
      }
      break;
    }
    case 38: {
      // True Lab dark reinforced wall
      px(ctx, x, y, 16, 16, COLORS.trueLabWall);
      px(ctx, x, y, 16, 3, '#334154');
      px(ctx, x, y + 14, 16, 2, '#07090d');
      break;
    }
    case 39: {
      // New Home pale gray cobblestone / marble floor
      px(ctx, x, y, 16, 16, checker ? COLORS.newHomeFloor : COLORS.newHomeFloorAlt);
      px(ctx, x, y + 15, 16, 1, '#2d313d');
      px(ctx, x + 15, y, 1, 16, '#2d313d');
      break;
    }
    case 40: {
      // New Home gray architectural wall / arch
      px(ctx, x, y, 16, 16, COLORS.newHomeWall);
      px(ctx, x, y, 16, 3, '#575d6e');
      px(ctx, x, y + 14, 16, 2, '#14171f');
      break;
    }
    case 41: {
      // Asgore's House gray-gold floor
      px(ctx, x, y, 16, 16, checker ? '#4f5461' : '#454954');
      px(ctx, x, y + 15, 16, 1, '#31343d');
      break;
    }
    case 42: {
      // Asgore's House gray-gold wall
      px(ctx, x, y, 16, 16, '#2b2e38');
      px(ctx, x, y, 16, 3, '#636878');
      px(ctx, x, y + 14, 16, 2, '#16181f');
      break;
    }
    case 43: {
      // Asgore's House warm golden amber rug
      px(ctx, x, y, 16, 16, checker ? '#8f722e' : '#7d6224');
      if (tx % 2 === 0) {
        px(ctx, x + 3, y + 3, 10, 10, '#a68737');
      }
      break;
    }
    case 44: {
      // Judgement Hall sunlit golden & gray floor
      const sunBand = tx % 4 === 1 || tx % 4 === 2;
      px(ctx, x, y, 16, 16, sunBand ? COLORS.judgementGoldFloor : '#4a4e5c');
      px(ctx, x, y + 15, 16, 1, sunBand ? '#967c33' : '#2e313b');
      break;
    }
    case 45: {
      // Judgement Hall tall golden pillar/wall
      px(ctx, x, y, 16, 16, COLORS.judgementPillar);
      px(ctx, x + 2, y, 12, 16, '#8f7934');
      px(ctx, x + 5, y + 2, 6, 12, '#d4b550');
      px(ctx, x, y + 14, 16, 2, '#2b2310');
      break;
    }
    case 46: {
      // Throne Room golden flower bed border
      px(ctx, x, y, 16, 16, checker ? '#4c5434' : '#3e4729');
      if ((tx * 5 + ty * 3) % 3 === 0) {
        px(ctx, x + 4, y + 5, 4, 4, '#ffdf38');
        px(ctx, x + 9, y + 9, 3, 3, '#ffdf38');
      }
      break;
    }
    case 47: {
      // Barrier white-gold radiant floor
      px(ctx, x, y, 16, 16, checker ? COLORS.barrierFloor : '#aeb2bf');
      if ((tx + ty) % 3 === 0) {
        px(ctx, x + 5, y + 5, 6, 6, '#e3e7f2');
      }
      break;
    }
    case 48: {
      // Surface lush sunlit grass
      px(ctx, x, y, 16, 16, checker ? COLORS.surfaceGrass : COLORS.surfaceGrassAlt);
      if ((tx + ty) % 4 === 0) {
        px(ctx, x + 3, y + 6, 2, 2, '#99f073');
        px(ctx, x + 10, y + 11, 2, 2, '#ffe44d');
      }
      break;
    }
    case 49: {
      // Surface horizon cliff edge (solid)
      px(ctx, x, y, 16, 16, '#d97852');
      px(ctx, x, y, 16, 7, '#ffad66');
      px(ctx, x, y + 12, 16, 4, '#3d592d');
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
  const sw = Math.sin(walkPhase * 8);
  if (drawArt(ctx, 'frisk', x + 8, y + 16, facing, sw > 0.3 ? 1 : sw < -0.3 ? -1 : 0)) return;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const step = Math.sin(walkPhase * 8) > 0.3 ? 1 : Math.sin(walkPhase * 8) < -0.3 ? -1 : 0;

  // Shadow
  px(ctx, rx + 2, ry + 14, 12, 2, 'rgba(0,0,0,0.45)');

  // Hair
  px(ctx, rx + 3, ry - 4, 10, 8, '#4a2c18');
  px(ctx, rx + 2, ry - 2, 12, 6, '#4a2c18');

  // Face
  if (facing !== 'up') {
    px(ctx, rx + 4, ry + 1, 8, 5, '#f4c76b');
    if (facing === 'down') {
      px(ctx, rx + 5, ry + 3, 2, 1, '#3b2110');
      px(ctx, rx + 9, ry + 3, 2, 1, '#3b2110');
    } else if (facing === 'left') {
      px(ctx, rx + 4, ry + 3, 2, 1, '#3b2110');
    } else {
      px(ctx, rx + 10, ry + 3, 2, 1, '#3b2110');
    }
  }

  // Sweater (Blue with violet/magenta stripes)
  px(ctx, rx + 3, ry + 6, 10, 6, '#3955a3');
  px(ctx, rx + 3, ry + 8, 10, 2, '#c44b8f');
  // Arms
  px(ctx, rx + 2, ry + 7 + (step === 1 ? 1 : 0), 1, 4, '#3955a3');
  px(ctx, rx + 13, ry + 7 + (step === -1 ? 1 : 0), 1, 4, '#3955a3');

  // Shorts & Boots
  px(ctx, rx + 4, ry + 12, 3, 2 + (step === 1 ? 1 : 0), '#3b2110');
  px(ctx, rx + 9, ry + 12, 3, 2 + (step === -1 ? 1 : 0), '#3b2110');
}

export function drawToriel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Direction,
  walkPhase: number,
  anxious = false
): void {
  if (drawArt(ctx, 'toriel', x + 9, y + 19 - (Math.sin(walkPhase * 7) > 0.3 ? 1 : 0))) return;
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
  if (drawArt(ctx, 'flowey', x + 8, y + 16 + (Math.sin(time * 3) > 0 ? 0 : 1))) return;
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
  if (art && drawArt(ctx, art[0], obj.x + art[1], obj.y + art[2] + (Math.sin(time * 2) > 0 ? 0 : 1))) return;
  const { x, y, w, h, sprite } = obj;
  switch (sprite) {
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
    case 'spider_web':
      px(ctx, x, y, w, h, 'rgba(235, 225, 245, 0.16)');
      ctx.strokeStyle = '#d9cfe8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y);
      ctx.lineTo(x, y + h);
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2, y + h);
      ctx.stroke();
      break;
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
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#d4d0c8');
      px(ctx, x + 3, y + 3, 4, 3, '#333');
      px(ctx, x + 9, y + 3, 4, 3, '#333');
      px(ctx, x + 3, y + 9, 10, 4, '#444');
      break;
    case 'fridge':
      px(ctx, x + 2, y, w - 4, h, '#e8e6e1');
      px(ctx, x + 2, y + 6, w - 4, 1, '#999');
      px(ctx, x + 4, y + 2, 1, 3, '#777');
      break;
    case 'sink':
      px(ctx, x + 1, y + 2, w - 2, h - 3, '#d4d0c8');
      px(ctx, x + 3, y + 4, w - 6, 5, '#8fa8bd');
      break;
    case 'bed':
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#69412b');
      px(ctx, x + 2, y + 2, w - 4, 6, '#f2e8d5');
      px(ctx, x + 2, y + 8, w - 4, h - 10, '#8c3142');
      break;
    case 'table_pie':
      px(ctx, x + 1, y + 2, w - 2, h - 4, '#7d4d30');
      px(ctx, x + 5, y + 4, 6, 5, '#f0c869');
      break;
    case 'ribbon_sparkle':
    case 'knife_sparkle': {
      const blink = Math.sin(time * 6) > 0;
      px(ctx, x + 5, y + 5, 6, 6, blink ? '#ffe44d' : '#ff85d0');
      px(ctx, x + 7, y + 3, 2, 10, '#ffffff');
      px(ctx, x + 3, y + 7, 10, 2, '#ffffff');
      break;
    }
    case 'crack_lore': {
      const pulse = Math.sin(time * 4) > 0;
      const glow = pulse ? '#e5b8ff' : '#9b4dca';
      // Jagged dimensional fissure directly on ground (no square backdrop)
      px(ctx, x + 10, y + 2, 2, 4, '#1a0c26');
      px(ctx, x + 8, y + 5, 3, 5, '#1a0c26');
      px(ctx, x + 11, y + 9, 2, 6, '#1a0c26');
      px(ctx, x + 9, y + 14, 3, 5, '#1a0c26');
      px(ctx, x + 11, y + 3, 1, 3, glow);
      px(ctx, x + 9, y + 6, 2, 4, glow);
      px(ctx, x + 12, y + 10, 1, 4, glow);
      px(ctx, x + 6, y + 10, 4, 1, pulse ? '#7de0ff' : glow);
      px(ctx, x + 13, y + 7, 3, 1, glow);
      break;
    }
    case 'flowey':
      drawFlowey(ctx, x, y, time, 'smug');
      break;
    case 'toriel':
      drawToriel(ctx, x, y, 'down', 0, false);
      break;
    case 'blue_npc': {
      // Blue Natsuki: human boy with wolf ears & tail, blue hoodie, cyan eye accent
      px(ctx, x + 2, y + 16, 12, 2, 'rgba(0,0,0,0.4)');
      // Wolf tail wagging slightly
      const wag = Math.round(Math.sin(time * 3) * 1);
      px(ctx, x + 12, y + 11 + wag, 4, 3, '#4c658f');
      // Wolf ears
      px(ctx, x + 3, y - 5, 3, 5, '#4c658f');
      px(ctx, x + 10, y - 5, 3, 5, '#4c658f');
      // Hair & head
      px(ctx, x + 3, y - 2, 10, 8, '#283652');
      px(ctx, x + 4, y + 1, 8, 5, '#f2d9c2');
      px(ctx, x + 5, y + 3, 2, 1, '#1a2336');
      px(ctx, x + 9, y + 3, 2, 2, '#38b6ff'); // glowing cyan eye
      // Blue hoodie + fur collar
      px(ctx, x + 2, y + 6, 12, 7, '#2759a8');
      px(ctx, x + 4, y + 6, 8, 2, '#dce9fc');
      // Shorts / sneakers
      px(ctx, x + 4, y + 13, 3, 4, '#1b2233');
      px(ctx, x + 9, y + 13, 3, 4, '#1b2233');
      break;
    }
    case 'zack_npc': {
      // Zack: younger brother in Royal Guard armor & flowing bright red scarf!
      px(ctx, x + 2, y + 16, 12, 2, 'rgba(0,0,0,0.4)');
      // Flowing red scarf tail
      const flutter = Math.round(Math.sin(time * 5) * 1);
      px(ctx, x + 12, y + 6 + flutter, 4, 5, '#e84338');
      // Hair / ears
      px(ctx, x + 4, y - 3, 8, 4, '#3a2b28');
      px(ctx, x + 4, y, 8, 6, '#f4dec8');
      px(ctx, x + 5, y + 2, 2, 1, '#261a18');
      px(ctx, x + 9, y + 2, 2, 1, '#261a18');
      // Red scarf & Royal Guard armor chestplate
      px(ctx, x + 3, y + 5, 10, 3, '#e84338');
      px(ctx, x + 3, y + 8, 10, 5, '#e6eaf2');
      px(ctx, x + 6, y + 9, 4, 2, '#ffe44d');
      // Red gloves & boots
      px(ctx, x + 1, y + 8, 2, 4, '#e84338');
      px(ctx, x + 13, y + 8, 2, 4, '#e84338');
      px(ctx, x + 4, y + 13, 3, 4, '#d13026');
      px(ctx, x + 9, y + 13, 3, 4, '#d13026');
      break;
    }
    case 'doggo_npc':
      px(ctx, x + 2, y + 2, 14, 14, '#f2f2f7');
      px(ctx, x + 4, y - 1, 3, 4, '#d4d4df');
      px(ctx, x + 11, y - 1, 3, 4, '#d4d4df');
      px(ctx, x + 4, y + 4, 10, 3, '#1f1c29'); // shades
      px(ctx, x + 5, y + 10, 8, 6, '#3b588f');
      break;
    case 'lesser_dog_npc':
      px(ctx, x + 3, y + 2, 12, 14, '#dfe6f2');
      px(ctx, x + 5, y - 1, 8, 6, '#ffffff');
      px(ctx, x + 6, y + 1, 2, 2, '#222');
      px(ctx, x + 10, y + 1, 2, 2, '#222');
      px(ctx, x + 4, y + 8, 10, 8, '#90a4c2');
      break;
    case 'dogs_couple_npc':
      // Twin cloaked royal guard dogs
      px(ctx, x + 1, y + 2, 10, 14, '#d67890');
      px(ctx, x + 13, y + 2, 10, 14, '#6b87b8');
      px(ctx, x + 3, y + 4, 6, 4, '#ffffff');
      px(ctx, x + 15, y + 4, 6, 4, '#ffffff');
      break;
    case 'greater_dog_npc':
      px(ctx, x + 1, y + 2, 22, 18, '#cfd9eb');
      px(ctx, x + 6, y - 2, 12, 8, '#ffffff');
      px(ctx, x + 8, y + 1, 2, 2, '#222');
      px(ctx, x + 14, y + 1, 2, 2, '#222');
      px(ctx, x + 10, y + 4, 4, 2, '#ff7788');
      break;
    case 'grillby_npc': {
      const flicker = Math.sin(time * 8) > 0 ? 1 : 0;
      px(ctx, x + 4, y - 2 - flicker, 10, 10, '#ff9632');
      px(ctx, x + 6, y - 4, 6, 4, '#ffe44d');
      px(ctx, x + 5, y + 3, 3, 2, '#ffffff');
      px(ctx, x + 10, y + 3, 3, 2, '#ffffff');
      px(ctx, x + 3, y + 8, 12, 12, '#1c1824');
      px(ctx, x + 7, y + 8, 4, 8, '#ffffff');
      break;
    }
    case 'shopkeeper_npc':
    case 'innkeeper_npc':
    case 'town_bunny':
      px(ctx, x + 4, y - 4, 3, 6, '#e8d7c5');
      px(ctx, x + 9, y - 4, 3, 6, '#e8d7c5');
      px(ctx, x + 4, y + 2, 8, 6, '#f7ebde');
      px(ctx, x + 3, y + 8, 10, 9, sprite === 'shopkeeper_npc' ? '#9e4762' : '#4a7a9c');
      break;
    case 'town_bear':
      px(ctx, x + 2, y, 14, 8, '#7a5138');
      px(ctx, x + 2, y + 8, 14, 11, '#3d7052');
      break;
    case 'town_kid':
      px(ctx, x + 4, y + 1, 8, 7, '#f2c849');
      px(ctx, x + 3, y + 8, 10, 8, '#d97b29');
      break;
    case 'snowman':
      px(ctx, x + 3, y + 10, 12, 10, '#ffffff');
      px(ctx, x + 5, y + 3, 8, 8, '#ffffff');
      px(ctx, x + 7, y + 5, 1, 1, '#222');
      px(ctx, x + 10, y + 5, 1, 1, '#222');
      px(ctx, x + 8, y + 7, 3, 1, '#ff7722');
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
      px(ctx, x + 1, y + 4, w - 2, h - 4, '#6e452d');
      px(ctx, x, y, w, 6, '#e6f0ff');
      px(ctx, x + 4, y + 8, w - 8, 10, '#24150e');
      break;
    case 'counter':
      px(ctx, x, y, w, h, '#693c26');
      px(ctx, x + 2, y + 2, w - 4, 4, '#8f573b');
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
      px(ctx, x + 2, y + 12, w - 4, 6, '#27739e');
      px(ctx, x + 5, y + 2 + bob, w - 10, 12, '#fff5cc');
      px(ctx, x + 10, y - 3 + bob, 4, 5, '#8ee86b');
      px(ctx, x + 8, y + 6 + bob, 2, 2, '#222');
      px(ctx, x + 13, y + 6 + bob, 2, 2, '#222');
      break;
    }
    case 'temmie_npc':
      px(ctx, x + 3, y + 2, 12, 9, '#ffffff');
      px(ctx, x + 2, y + 1, 3, 4, '#d9d9e6');
      px(ctx, x + 13, y + 1, 3, 4, '#d9d9e6');
      px(ctx, x + 5, y + 5, 2, 2, '#222');
      px(ctx, x + 11, y + 5, 2, 2, '#222');
      px(ctx, x + 4, y + 11, 10, 7, '#3d70d6');
      px(ctx, x + 4, y + 13, 10, 2, '#ffe44d');
      break;
    case 'mad_dummy_npc':
      px(ctx, x + 6, y + 15, 6, 6, '#6b4e35');
      px(ctx, x + 2, y + 6, 14, 10, '#e0ba84');
      px(ctx, x + 4, y - 1, 10, 8, '#f0d29c');
      px(ctx, x + 5, y + 2, 3, 2, '#c91c2b');
      px(ctx, x + 10, y + 2, 3, 2, '#c91c2b');
      break;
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
      // Rock cavern lip at top + layered falling water + splash mist at pool
      px(ctx, x - 2, y - 2, w + 4, 5, '#0c1221');
      px(ctx, x, y + 2, w, h - 4, '#155088');
      px(ctx, x + 3, y + 2, w - 6, h - 4, '#1e71b8');
      // Top white crest
      px(ctx, x + 1, y + 1, w - 2, 3, '#a6f3ff');
      const offset = Math.floor((time * 24) % 8);
      for (let rx = 2; rx < w - 3; rx += 5) {
        px(ctx, x + rx, y + 3 + offset, 2, Math.max(4, h - 10 - offset), '#5cc9f5');
        px(ctx, x + rx + 2, y + 3 + ((offset + 4) % 8), 1, Math.max(4, h - 12), '#d4fbff');
      }
      // Frothy splash foam at bottom pool
      const foam = Math.floor(Math.sin(time * 8) * 1.5);
      px(ctx, x - 3, y + h - 5, w + 6, 4, '#5cc9f5');
      px(ctx, x - 1 + foam, y + h - 6, w + 2, 3, '#d4fbff');
      break;
    }
    case 'alphys_npc': {
      px(ctx, x + 2, y + 17, 14, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 3, y - 2, 12, 9, '#f2d94e'); // yellow reptile head
      px(ctx, x + 4, y + 1, 10, 3, '#ffffff'); // glasses frame
      px(ctx, x + 5, y + 2, 3, 2, '#222');
      px(ctx, x + 10, y + 2, 3, 2, '#222');
      px(ctx, x + 2, y + 6, 14, 11, '#f4f4f8'); // white lab coat
      px(ctx, x + 5, y + 8, 8, 2, '#d1d5e0');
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
      px(ctx, x + 3, y + 18, 12, 2, 'rgba(0,0,0,0.4)');
      px(ctx, x + 4, y - 2, 10, 9, '#d6b8eb'); // lavender face
      px(ctx, x + 2, y - 4, 4, 4, '#ff4d6d'); // hair bows
      px(ctx, x + 12, y - 4, 4, 4, '#ff4d6d');
      px(ctx, x + 6, y + 1, 2, 2, '#1e1129');
      px(ctx, x + 10, y + 1, 2, 2, '#1e1129');
      px(ctx, x + 8, y + 0, 2, 1, '#1e1129');
      px(ctx, x + 3, y + 7, 12, 11, '#78264b'); // dress
      break;
    }
    case 'rg_guard_npc': {
      px(ctx, x + 1, y + 17, 22, 3, 'rgba(0,0,0,0.4)');
      px(ctx, x + 1, y + 1, 10, 17, '#aebcd4');
      px(ctx, x + 13, y + 1, 10, 17, '#c7d3eb');
      px(ctx, x + 3, y - 2, 6, 4, '#e33b3b'); // helmet plume 1
      px(ctx, x + 15, y - 2, 6, 4, '#44b8ff'); // helmet plume 2
      break;
    }
    case 'resort_npc': {
      px(ctx, x + 3, y - 1, 12, 8, '#f0a848');
      px(ctx, x + 5, y + 2, 2, 2, '#1f1712');
      px(ctx, x + 10, y + 2, 2, 2, '#1f1712');
      px(ctx, x + 3, y + 7, 12, 11, '#4a3052');
      px(ctx, x + 5, y + 7, 8, 2, '#ffe44d');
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
      px(ctx, gx + 13, y + 14, 3, 3, '#5c182a');
      px(ctx, gx + 22, y + 14, 3, 3, '#5c182a');
      px(ctx, gx + 16, y + 21, 6, 2, '#5c182a');
    } else if (portrait === 'toriel_worried' || portrait === 'toriel_anxious') {
      px(ctx, gx + 12, y + 12, 4, 1, '#7a6985');
      px(ctx, gx + 22, y + 12, 4, 1, '#7a6985');
      px(ctx, gx + 13, y + 15, 3, 3, '#5c182a');
      px(ctx, gx + 22, y + 15, 3, 3, '#5c182a');
      px(ctx, gx + 17, y + 22, 4, 2, '#5c182a');
    } else if (portrait === 'toriel_shocked') {
      px(ctx, gx + 13, y + 14, 4, 4, '#5c182a');
      px(ctx, gx + 21, y + 14, 4, 4, '#5c182a');
      px(ctx, gx + 17, y + 21, 4, 4, '#5c182a');
    } else {
      // sad / determined
      px(ctx, gx + 13, y + 15, 3, 2, '#5c182a');
      px(ctx, gx + 22, y + 15, 3, 2, '#5c182a');
      px(ctx, gx + 16, y + 22, 6, 1, '#5c182a');
    }
    return;
  }

  if (portrait.startsWith('chara')) {
    // Ghostly Chara portrait
    px(ctx, gx + 9, y + 5, 20, 16, '#5c3c24');
    px(ctx, gx + 11, y + 10, 16, 14, '#ede2d0');
    px(ctx, gx + 11, y + 24, 16, 12, '#4d8c4d');
    px(ctx, gx + 11, y + 28, 16, 3, '#e8e089');
    const eyeColor = portrait === 'chara_cold' ? '#d92638' : '#5e1724';
    px(ctx, gx + 14, y + 15, 2, 3, eyeColor);
    px(ctx, gx + 22, y + 15, 2, 3, eyeColor);
    px(ctx, gx + 13, y + 19, 2, 1, '#e88b94');
    px(ctx, gx + 23, y + 19, 2, 1, '#e88b94');
    px(ctx, gx + 16, y + 21, 6, 1, '#4d1a22');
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
    px(ctx, gx + 11, y + 6, 4, 5, '#e6b83c');
    px(ctx, gx + 23, y + 6, 4, 5, '#e6b83c');
    px(ctx, gx + 10, y + 10, 18, 15, '#f2c849');
    px(ctx, gx + 10, y + 25, 18, 11, '#e6952e');
    px(ctx, gx + 10, y + 29, 18, 3, '#a35b1d');
    px(ctx, gx + 14, y + 15, 3, 3, '#1e1b18');
    px(ctx, gx + 21, y + 15, 3, 3, '#1e1b18');
    px(ctx, gx + 16, y + 21, 6, portrait === 'kid_worried' ? 2 : 3, '#1e1b18');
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

  // Snowdin shopkeeper / townsfolk fallback portrait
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
      px(ctx, x - 5, y + 14, 10, 18, '#6b4e35');
      px(ctx, x - 14, y - 4, 28, 20, '#d9c598');
      px(ctx, x - 10, y - 22, 20, 18, '#e8d7ad');
      px(ctx, x - 6, y - 15, 3, 4, '#3b2c1a');
      px(ctx, x + 3, y - 15, 3, 4, '#3b2c1a');
      px(ctx, x - 4, y - 8, 8, 2, '#3b2c1a');
      break;
    }
    case 'froggit': {
      px(ctx, x - 18, y - 6, 36, 26, '#f4f4f6');
      px(ctx, x - 14, y - 16, 10, 10, '#ffffff');
      px(ctx, x + 4, y - 16, 10, 10, '#ffffff');
      px(ctx, x - 10, y - 12, 3, 3, '#111');
      px(ctx, x + 7, y - 12, 3, 3, '#111');
      px(ctx, x - 10, y + 8, 20, 3, '#999');
      px(ctx, x - 24, y + 14, 10, 8, '#ddd');
      px(ctx, x + 14, y + 14, 10, 8, '#ddd');
      break;
    }
    case 'whimsun': {
      const flap = Math.sin(time * 12) * 4;
      px(ctx, x - 26, y - 10 + flap, 16, 14, '#d9d0eb');
      px(ctx, x + 10, y - 10 + flap, 16, 14, '#d9d0eb');
      px(ctx, x - 10, y - 16, 20, 28, '#f5f2fc');
      px(ctx, x - 5, y - 8, 3, 4, '#241c33');
      px(ctx, x + 2, y - 8, 3, 4, '#241c33');
      px(ctx, x - 3, y + 2, 6, 2, '#241c33');
      break;
    }
    case 'moldsmal': {
      const squish = Math.sin(time * 4) * 3;
      px(ctx, x - 18 - squish, y - 4 + squish, 36 + squish * 2, 24 - squish, '#8dd4b0');
      px(ctx, x - 12, y - 12 + squish, 24, 10, '#a6e8c7');
      px(ctx, x - 6, y + 2, 3, 3, '#2d5c45');
      px(ctx, x + 3, y + 2, 3, 3, '#2d5c45');
      break;
    }
    case 'loox': {
      px(ctx, x - 16, y - 16, 32, 34, '#e6b89c');
      px(ctx, x - 12, y - 24, 4, 8, '#c98e6b');
      px(ctx, x + 8, y - 24, 4, 8, '#c98e6b');
      px(ctx, x - 10, y - 8, 20, 14, '#ffffff');
      px(ctx, x - 4, y - 4, 8, 8, '#1f1512');
      px(ctx, x - 8, y + 10, 16, 3, '#1f1512');
      break;
    }
    case 'vegetoid': {
      px(ctx, x - 10, y - 28, 6, 10, '#44b855');
      px(ctx, x + 2, y - 28, 6, 10, '#44b855');
      px(ctx, x - 14, y - 18, 28, 36, '#f29a38');
      px(ctx, x - 8, y - 8, 4, 4, '#2b1908');
      px(ctx, x + 4, y - 8, 4, 4, '#2b1908');
      px(ctx, x - 6, y + 4, 12, 4, '#2b1908');
      break;
    }
    case 'napstablook': {
      px(ctx, x - 16, y - 22, 32, 42, '#f2f2fa');
      px(ctx, x - 16, y + 20, 8, 6, '#f2f2fa');
      px(ctx, x - 4, y + 20, 8, 6, '#f2f2fa');
      px(ctx, x + 8, y + 20, 8, 6, '#f2f2fa');
      px(ctx, x - 8, y - 8, 4, 5, '#191624');
      px(ctx, x + 4, y - 8, 4, 5, '#191624');
      px(ctx, x - 7, y - 2, 2, 16, '#75afff');
      px(ctx, x + 5, y - 2, 2, 16, '#75afff');
      if (spareable) {
        // Dapper top hat!
        px(ctx, x - 12, y - 26, 24, 4, '#2b2538');
        px(ctx, x - 8, y - 38, 16, 12, '#3d344f');
      }
      break;
    }
    case 'toriel_boss': {
      // Grand Boss Toriel sprite
      // Ears
      px(ctx, x - 26, y - 26, 8, 26, '#e8e3f0');
      px(ctx, x + 18, y - 26, 8, 26, '#e8e3f0');
      // Horns
      px(ctx, x - 14, y - 40, 6, 10, '#d6cfb8');
      px(ctx, x + 8, y - 40, 6, 10, '#d6cfb8');
      // Head
      px(ctx, x - 18, y - 32, 36, 26, '#ffffff');
      px(ctx, x - 10, y - 22, 5, 5, '#5c182a');
      px(ctx, x + 5, y - 22, 5, 5, '#5c182a');
      px(ctx, x - 6, y - 12, 12, 2, '#5c182a');
      // Robe
      px(ctx, x - 24, y - 6, 48, 36, '#5b2a82');
      px(ctx, x - 16, y - 6, 32, 10, '#f2eef7');
      // Delta Rune
      px(ctx, x - 6, y + 8, 12, 8, '#e0d6ed');
      px(ctx, x - 2, y + 18, 4, 6, '#e0d6ed');
      // Fire glow in palms when attacking
      if (mood === 'attacking') {
        px(ctx, x - 34, y + 4, 8, 8, '#ff9632');
        px(ctx, x + 26, y + 4, 8, 8, '#ff9632');
      }
      break;
    }
    case 'snowdrake': {
      px(ctx, x - 18, y - 10, 36, 30, '#e6f4ff');
      px(ctx, x - 26, y - 4, 10, 14, '#b8dcf5');
      px(ctx, x + 16, y - 4, 10, 14, '#b8dcf5');
      px(ctx, x - 8, y - 20, 16, 12, '#ffffff');
      px(ctx, x - 4, y - 15, 3, 3, '#1a2736');
      px(ctx, x + 2, y - 15, 3, 3, '#1a2736');
      px(ctx, x - 4, y - 10, 8, 3, '#ffaa33');
      break;
    }
    case 'icecap':
    case 'chilldrake': {
      const capColor = enemyId === 'chilldrake' ? '#7cd4ff' : '#d6f2ff';
      px(ctx, x - 14, y - 2, 28, 24, '#c4d8f2');
      px(ctx, x - 20, y - 16, 40, 14, capColor);
      px(ctx, x - 8, y - 30, 16, 14, capColor);
      px(ctx, x - 7, y + 4, 4, 3, enemyId === 'chilldrake' ? '#111118' : '#24344d');
      px(ctx, x + 3, y + 4, 4, 3, enemyId === 'chilldrake' ? '#111118' : '#24344d');
      break;
    }
    case 'doggo': {
      px(ctx, x - 18, y - 6, 36, 32, '#415f96');
      px(ctx, x - 14, y - 26, 28, 22, '#ffffff');
      px(ctx, x - 12, y - 34, 6, 8, '#e3e8f2');
      px(ctx, x + 6, y - 34, 6, 8, '#e3e8f2');
      px(ctx, x - 12, y - 20, 24, 6, '#181521'); // cool shades
      px(ctx, x - 3, y - 10, 6, 3, '#222');
      break;
    }
    case 'lesser_dog': {
      const neckExtra =
        mood === 'pet_1' ? 8 : mood === 'pet_2' ? 18 : mood === 'pet_3' ? 30 : 0;
      px(ctx, x - 16, y - 4, 32, 28, '#95a9c9');
      px(ctx, x - 6, y - 12 - neckExtra, 12, 10 + neckExtra, '#ffffff');
      px(ctx, x - 12, y - 28 - neckExtra, 24, 18, '#ffffff');
      px(ctx, x - 6, y - 22 - neckExtra, 3, 3, '#1f1c26');
      px(ctx, x + 3, y - 22 - neckExtra, 3, 3, '#1f1c26');
      px(ctx, x - 2, y - 16 - neckExtra, 4, 3, '#ff6688');
      break;
    }
    case 'dogamy_dogaressa': {
      // Twin armored dogs side by side
      px(ctx, x - 30, y - 16, 24, 36, '#cc6885');
      px(ctx, x + 6, y - 16, 24, 36, '#5c78ad');
      px(ctx, x - 26, y - 26, 16, 14, '#ffffff');
      px(ctx, x + 10, y - 26, 16, 14, '#ffffff');
      px(ctx, x - 22, y - 21, 3, 3, '#1a1721');
      px(ctx, x + 15, y - 21, 3, 3, '#1a1721');
      break;
    }
    case 'greater_dog': {
      px(ctx, x - 28, y - 12, 56, 40, '#c7d3e6');
      px(ctx, x - 14, y - 28, 28, 20, '#ffffff');
      px(ctx, x - 7, y - 22, 4, 4, '#222');
      px(ctx, x + 3, y - 22, 4, 4, '#222');
      px(ctx, x - 3, y - 15, 6, 4, '#ff6b85');
      break;
    }
    case 'zack_boss': {
      // Zack Heroic Boss Battle Sprite!
      const flutter = Math.round(Math.sin(time * 6) * 3);
      // Scarf tails
      px(ctx, x + 16, y - 8 + flutter, 18, 8, '#e84338');
      px(ctx, x + 22, y + flutter, 12, 6, '#c72c22');
      // Hair & head
      px(ctx, x - 12, y - 34, 24, 10, '#3a2b28');
      px(ctx, x - 10, y - 26, 20, 16, '#f4dec8');
      px(ctx, x - 6, y - 20, 4, 4, '#241a18');
      px(ctx, x + 2, y - 20, 4, 4, '#241a18');
      px(ctx, x - 5, y - 13, 10, 2, '#241a18');
      // Red scarf & Royal Guard armor
      px(ctx, x - 16, y - 10, 32, 8, '#e84338');
      px(ctx, x - 18, y - 2, 36, 26, '#e6eaf2');
      px(ctx, x - 8, y + 4, 16, 5, '#ffe44d');
      // Boots & gloves
      px(ctx, x - 26, y + 2, 8, 10, '#e84338');
      px(ctx, x + 18, y + 2, 8, 10, '#e84338');
      // Raised glowing cyan/orange bone in hand!
      px(ctx, x - 32, y - 18, 4, 24, mood === 'attacking' ? '#38b6ff' : '#ffffff');
      px(ctx, x - 35, y - 20, 10, 4, mood === 'attacking' ? '#38b6ff' : '#ffffff');
      break;
    }
    case 'aaron': {
      const flex = Math.round(Math.sin(time * 5) * 2);
      px(ctx, x - 14, y - 18, 28, 38, '#a6d0f5');
      px(ctx, x - 26, y - 12 - flex, 12, 12, '#7db2e3');
      px(ctx, x + 14, y - 12 - flex, 12, 12, '#7db2e3');
      px(ctx, x - 12, y - 28, 24, 12, '#cce6ff');
      px(ctx, x - 6, y - 22, 3, 3, '#1a2736');
      px(ctx, x + 3, y - 22, 3, 2, '#1a2736'); // wink
      break;
    }
    case 'woshua': {
      px(ctx, x - 18, y - 10, 36, 28, '#eaf8ff');
      px(ctx, x - 12, y - 18, 24, 10, '#8fe3ff');
      px(ctx, x - 6, y - 26, 10, 8, '#ffe44d'); // duck/bird on head
      px(ctx, x - 7, y + 2, 4, 4, '#1c3b52');
      px(ctx, x + 3, y + 2, 4, 4, '#1c3b52');
      break;
    }
    case 'moldbygg': {
      const wob = Math.round(Math.sin(time * 5) * 3);
      px(ctx, x - 18 - wob, y + 2, 36 + wob * 2, 20, '#5fd6b5');
      px(ctx, x - 14 + wob, y - 14, 28 - wob * 2, 18, '#85f2d4');
      px(ctx, x - 6, y - 6, 4, 4, '#17473a');
      px(ctx, x + 2, y - 6, 4, 4, '#17473a');
      break;
    }
    case 'shyren': {
      px(ctx, x - 14, y - 20, 28, 26, '#90d5f5');
      px(ctx, x - 22, y - 6, 8, 12, '#62b3db');
      px(ctx, x + 14, y - 6, 8, 12, '#62b3db');
      px(ctx, x - 6, y - 12, 3, 3, '#1d2d45');
      px(ctx, x + 3, y - 12, 3, 3, '#1d2d45');
      px(ctx, x - 12, y + 8, 24, 14, '#5496ba');
      break;
    }
    case 'mad_dummy': {
      px(ctx, x - 8, y + 14, 16, 16, '#6b4e35');
      px(ctx, x - 18, y - 4, 36, 20, '#e3be86');
      px(ctx, x - 12, y - 24, 24, 20, '#f2d5a0');
      px(ctx, x - 8, y - 16, 5, 4, '#c91c2b');
      px(ctx, x + 3, y - 16, 5, 4, '#c91c2b');
      px(ctx, x - 7, y - 8, 14, 4, '#3b2416');
      break;
    }
    case 'undyne_boss': {
      // Undyne Captain Boss Sprite with glowing cyan spear!
      const hairWave = Math.round(Math.sin(time * 7) * 3);
      // Flowing red ponytail
      px(ctx, x + 14, y - 34 + hairWave, 14, 20, '#c72a2a');
      px(ctx, x + 22, y - 24 + hairWave, 10, 14, '#e33b3b');
      // Head & hair
      px(ctx, x - 12, y - 36, 24, 10, '#e33b3b');
      px(ctx, x - 11, y - 28, 22, 18, '#4ea6db');
      px(ctx, x - 8, y - 22, 8, 6, '#141724'); // eyepatch
      px(ctx, x - 10, y - 23, 20, 2, '#141724'); // strap
      px(ctx, x + 3, y - 21, 5, 5, '#ffe44d'); // glowing fierce eye
      px(ctx, x + 5, y - 19, 2, 2, '#141724');
      if (mood === 'blush') {
        px(ctx, x - 9, y - 15, 5, 2, '#ff7b9c');
        px(ctx, x + 4, y - 15, 5, 2, '#ff7b9c');
      }
      px(ctx, x - 6, y - 13, 12, 3, '#ffffff');
      // Heavy Guard Armor
      px(ctx, x - 20, y - 10, 40, 32, '#7892b5');
      px(ctx, x - 14, y - 6, 28, 16, '#243c6b');
      px(ctx, x - 6, y - 2, 12, 6, '#5cf2ff');
      // Boots / gauntlets
      px(ctx, x - 26, y - 2, 8, 14, '#5e7699');
      px(ctx, x + 18, y - 2, 8, 14, '#5e7699');
      // Energy Spear held high!
      px(ctx, x - 32, y - 34, 4, 58, mood === 'attacking' ? '#ffe44d' : '#5cf2ff');
      px(ctx, x - 36, y - 40, 12, 8, mood === 'attacking' ? '#ffe44d' : '#5cf2ff');
      break;
    }
    case 'vulkin': {
      px(ctx, x - 18, y - 6, 36, 28, '#cf6b4e');
      px(ctx, x - 12, y - 16, 24, 12, '#ff8833');
      px(ctx, x - 6, y - 22, 12, 6, '#ffe44d');
      px(ctx, x - 7, y + 2, 4, 4, '#24120c');
      px(ctx, x + 3, y + 2, 4, 4, '#24120c');
      px(ctx, x - 4, y + 10, 8, 2, '#24120c');
      break;
    }
    case 'tsunderplane': {
      px(ctx, x - 28, y - 4, 56, 10, '#d8e6f8');
      px(ctx, x - 12, y - 16, 24, 24, '#f5f8fc');
      px(ctx, x - 6, y - 10, 3, 3, '#1f2b3d');
      px(ctx, x + 3, y - 10, 3, 3, '#1f2b3d');
      px(ctx, x - 9, y - 5, 4, 2, '#ff7b9c');
      px(ctx, x + 5, y - 5, 4, 2, '#ff7b9c');
      break;
    }
    case 'pyrope': {
      px(ctx, x - 16, y - 18, 32, 36, '#e89643');
      px(ctx, x - 8, y - 26, 16, 10, '#ffe44d');
      px(ctx, x - 7, y - 6, 5, 5, '#1e1008');
      px(ctx, x + 2, y - 6, 5, 5, '#1e1008');
      px(ctx, x - 8, y + 5, 16, 4, '#1e1008');
      break;
    }
    case 'royal_guards': {
      // RG 01 & RG 02 side-by-side in armor
      px(ctx, x - 34, y - 16, 26, 38, '#9db0cc');
      px(ctx, x + 8, y - 16, 26, 38, '#b4c5e0');
      px(ctx, x - 26, y - 26, 10, 10, '#e33b3b');
      px(ctx, x + 16, y - 26, 10, 10, '#44b8ff');
      px(ctx, x - 28, y - 10, 14, 4, '#161b26');
      px(ctx, x + 14, y - 10, 14, 4, '#161b26');
      break;
    }
    case 'muffet_boss': {
      // Muffet: 6-armed spider baker with teacup!
      px(ctx, x - 30, y - 6, 14, 5, '#d6b8eb');
      px(ctx, x + 16, y - 6, 14, 5, '#d6b8eb');
      px(ctx, x - 28, y + 8, 12, 5, '#d6b8eb');
      px(ctx, x + 16, y + 8, 12, 5, '#d6b8eb');
      px(ctx, x - 14, y - 28, 28, 22, '#e2c7f5');
      px(ctx, x - 18, y - 32, 8, 6, '#ff4d6d');
      px(ctx, x + 10, y - 32, 8, 6, '#ff4d6d');
      px(ctx, x - 8, y - 18, 4, 4, '#1a1126');
      px(ctx, x + 4, y - 18, 4, 4, '#1a1126');
      px(ctx, x - 2, y - 22, 4, 3, '#1a1126');
      px(ctx, x - 18, y - 6, 36, 30, '#78264b');
      break;
    }
    case 'final_froggit': {
      px(ctx, x - 20, y - 8, 40, 28, '#ffffff');
      px(ctx, x - 14, y - 20, 10, 12, '#e6eef8');
      px(ctx, x + 4, y - 20, 10, 12, '#e6eef8');
      px(ctx, x - 10, y - 15, 4, 4, '#152033');
      px(ctx, x + 6, y - 15, 4, 4, '#152033');
      px(ctx, x - 10, y + 10, 20, 3, '#44b8ff');
      break;
    }
    case 'knight_knight': {
      px(ctx, x - 22, y - 18, 44, 42, '#cfd8eb');
      px(ctx, x - 14, y - 32, 28, 16, '#899ec2');
      px(ctx, x + 18, y - 22, 12, 12, '#ffe44d'); // sun mace
      px(ctx, x - 8, y - 22, 16, 4, '#1f283b');
      break;
    }
    case 'madjick': {
      px(ctx, x - 16, y - 24, 32, 44, '#36265c');
      px(ctx, x - 10, y - 16, 20, 14, '#1c1333');
      px(ctx, x - 6, y - 11, 4, 4, '#5cf2ff');
      px(ctx, x + 2, y - 11, 4, 4, '#5cf2ff');
      px(ctx, x + 20, y - 18, 10, 10, '#ffe44d'); // floating orb
      break;
    }
    case 'mettaton_boss': {
      // Mettaton EX glamorous star pose!
      const sway = Math.round(Math.sin(time * 5) * 2);
      px(ctx, x - 16, y - 36 + sway, 32, 18, '#191724'); // spiky glam hair
      px(ctx, x - 12, y - 26 + sway, 24, 16, '#f7f7fc');
      px(ctx, x - 12, y - 28 + sway, 10, 12, '#191724'); // bangs over eye
      px(ctx, x + 3, y - 20 + sway, 4, 4, '#ff66b2');
      // Pink shoulder pads & chestplate with heart core!
      px(ctx, x - 26, y - 10, 52, 14, '#ff66b2');
      px(ctx, x - 14, y - 8, 28, 22, '#242038');
      px(ctx, x - 5, y - 2, 10, 9, '#ff66b2'); // glowing heart core
      // Arms striking dramatic pose
      px(ctx, x - 34, y - 2, 10, 16, '#e0e2eb');
      px(ctx, x + 24, y - 24, 10, 20, '#e0e2eb');
      // Tall boots
      px(ctx, x - 12, y + 14, 9, 18, '#191724');
      px(ctx, x + 3, y + 14, 9, 18, '#191724');
      break;
    }
    case 'amalgamate_endogeny': {
      const melt = Math.round(Math.sin(time * 6) * 2);
      px(ctx, x - 24, y - 14 + melt, 48, 30, '#e8eeff');
      px(ctx, x - 14, y - 28 - melt, 28, 18, '#ffffff');
      px(ctx, x - 8, y - 22, 4, 5, '#191d2b');
      px(ctx, x + 4, y - 22, 4, 5, '#191d2b');
      px(ctx, x - 20, y + 14, 10, 12, '#cfd8f0');
      px(ctx, x + 10, y + 14, 10, 12, '#cfd8f0');
      break;
    }
    case 'blue_boss': {
      const dodgeOffset = mood === 'hurt' ? 22 : Math.round(Math.sin(time * 4) * 2);
      const bx = x + dodgeOffset;
      // Wolf ears & blue hoodie with golden accent
      px(ctx, bx - 12, y - 34, 6, 8, '#3f5278');
      px(ctx, bx + 6, y - 34, 6, 8, '#3f5278');
      px(ctx, bx - 11, y - 26, 22, 18, '#eef3ff'); // Head
      px(ctx, bx - 11, y - 28, 22, 6, '#232838'); // Dark messy hair
      // Glowing cyan/gold half-soul eye!
      px(ctx, bx - 6, y - 19, 4, 4, mood === 'spared' ? '#222' : '#38b6ff');
      px(ctx, bx + 3, y - 19, 4, 4, mood === 'spared' ? '#222' : '#ffe44d');
      px(ctx, bx - 4, y - 12, 8, 2, '#1f2330');
      // Blue jacket + white fur collar + wolf tail
      px(ctx, bx - 18, y - 8, 36, 24, '#24478f');
      px(ctx, bx - 10, y - 8, 20, 6, '#e6eefc');
      px(ctx, bx + 18, y + 8, 10, 6, '#3f5278');
      // Spectral glowing half-soul sword aura when fighting
      if (mood !== 'spared') {
        px(ctx, bx - 30, y - 16, 4, 24, '#5cf2ff');
        px(ctx, bx - 32, y + 4, 8, 3, '#ffe44d');
      }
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
      const floatY = Math.round(Math.sin(time * 3.5) * 3);
      const ay = y + floatY;
      if (mood === 'god') {
        // Radiant Rainbow Angel of Death Wings!
        const hue = Math.floor((time * 120) % 360);
        ctx.fillStyle = `hsla(${hue}, 90%, 65%, 0.45)`;
        ctx.fillRect(x - 78, ay - 36, 46, 54);
        ctx.fillRect(x + 32, ay - 36, 46, 54);
        ctx.fillStyle = `hsla(${(hue + 90) % 360}, 95%, 72%, 0.65)`;
        ctx.fillRect(x - 66, ay - 26, 36, 36);
        ctx.fillRect(x + 30, ay - 26, 36, 36);
      }
      // Crown/Horns + Long Ears + Royal Robe with Delta Rune
      px(ctx, x - 18, ay - 36, 8, 16, '#ffffff');
      px(ctx, x + 10, ay - 36, 8, 16, '#ffffff');
      px(ctx, x - 13, ay - 28, 26, 20, '#ffffff');
      px(ctx, x - 8, ay - 21, 5, 4, '#1b1128');
      px(ctx, x + 3, ay - 21, 5, 4, '#1b1128');
      px(ctx, x - 18, ay - 8, 36, 36, '#1f1633');
      px(ctx, x - 28, ay - 8, 10, 20, '#e8ecff'); // Shoulder pauldrons
      px(ctx, x + 18, ay - 8, 10, 20, '#e8ecff');
      px(ctx, x - 8, ay + 2, 16, 12, '#ffe44d'); // Delta Rune glow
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

  // Falling snow in outdoor Snowdin rooms
  if (
    roomId.startsWith('snowdin_') &&
    roomId !== 'snowdin_shop' &&
    roomId !== 'snowdin_inn' &&
    roomId !== 'snowdin_grillbys' &&
    roomId !== 'snowdin_brothers_house'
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

