// Sprites de exploração desenhados pixel a pixel. Cada linha é a metade esquerda (8 px), espelhada.
import { drawProtagonistSprite } from './protagonistSprites';
import { drawZackSprite } from './zackSprite';
import { drawRoyalCastSprite } from './royalCastSprites';
import { drawSupportingCastSprite } from './supportingCastSprites';
import { OVERWORLD_MAIN_CAST_SPRITES, drawSpriteAsset } from './spriteAssets';

type Art = { c: Record<string, string>; r: string; fix?: [number, number, string][] };
const base = { s: '#f4c48a', S: '#d89a66', e: '#24131c', w: '#ffffff' };

const ART: Record<string, Art> = {
  frisk: { c: { ...base, h: '#5a341c', H: '#8a572c', b: '#3b5fb8', B: '#2a438a', m: '#d0508f', l: '#31448a', k: '#6b3a1f' },
    r: '....hhhh ..hhHHHh .hhHHhhh .hhhhhhh .hhsshsh .hsssSss .hsseess .hssssss ..SssssS ....SsSe ...bbbSS ..bbbbbb .sbmmmmm .sbbbbbb .sbmmmmm .SBbbbbb ...lllll ...lll.. ...kkk.. ..kkkk..' },
  toriel: { c: { ...base, f: '#faf6f0', F: '#d5cadf', n: '#efe3c6', N: '#c7b493', p: '#6d3ca8', P: '#482475', g: '#f2ca52', e: '#2d1b24', b: '#e8b5c2' },
    r: '..Nn.... ..nnN... ...nffff ..ffffff .Fffffff .FFfFeef .FFffbff .FFFffff ..FFffFF ...ppfff ..pppwww .ppppwgw pPpppwgg pPppppwg pPPppppw fPPppppp .PPppppp .PPppppp .Ppppppp PPpppppp .PPPPPPP ...f.f..' },
  flowey: { c: { y: '#ffd42a', Y: '#e09a12', w: '#fff6dc', e: '#1a1420', g: '#3fae4a', G: '#24702f' },
    r: '......yy ...yy.yy ..yyyyYY ..yyywww .yYYwwww yyywweww yyywweww .yYwwwww ..Ywewww .yyywwee .yyYYwww ..yy..YY .......g .ggg...g .GGggg.g ...GGggg .....GGg ......Gg' },
  blue: { c: { ...base, h: '#1e1b2e', H: '#3d3866', i: '#e8a0b0', j: '#4f74b8', J: '#34528a', c: '#5ff0ff', l: '#2a2c3c', k: '#d8d8e4' },
    r: '.h...... .hh..... .hih.... .hiHhhhh .hhHHhhh hhhhhhhh hhhshhsh .hssssss .hsseess ..ssssss ..SsssSe ...JJJSS ..jjjJwj .jjjjjwj .jJjjjjj .jJjJJJJ .sJjjjjj ...lllll ...lll.. ...kkk.. ..kkkk..' },
  zack: { c: { ...base, h: '#3a2618', H: '#6b4a2e', a: '#c9d2e0', A: '#7d89a3', g: '#e8c255', r: '#e8413a', R: '#a3232a', l: '#3c4256', k: '#8a94ac' },
    r: '.....hhh ...hhHHH ..hHHHhh .hhHhhhh .hhhsshh .hsssSss .hsseess .hssswes ..Ssssss ...SsSee ...rrrrr ..ArRRrr .aaaArRR aaAaaaag aAAaaagg .sAaaaaa .saAAAAA ...lllll ...lll.. ..kkkk.. ..AAAA..' },
  undyne: { c: { s: '#4fb4dc', S: '#2f7fae', e: '#ffe24a', w: '#ffffff', h: '#e0362f', H: '#ff7a45', a: '#566284', A: '#333d5c', g: '#aab6d4', d: '#141019', l: '#2b3048', k: '#8d99b8' },
    r: '.....hhh ...hhHHH ..hHHhhh .hhHhhhh .hhsssss .hsssSSs .hsseess hhsssees hh.sssss h...Swdw ...aASSS .ggaaAAA gggAaaag ggAAaaaa .sAAaaaa .sSAaAAA ..sAgggg ...lllll ...lll.. ...aaa.. ..kkkk..' },
  alphys: { c: { s: '#f2d24e', S: '#c99a2a', e: '#1c1620', w: '#ffffff', g: '#4a4458', c: '#eef0f6', C: '#b9bfd0', m: '#c85a5a', p: '#e88aa0' },
    r: '......SS ....SsSs ..SSssss .Sssssss .sgggggs .sgwwwgg .sgwewgs .sgggggs .SsspsSS ..Sssmww ...SSsss ..cccSss .ccccCmm .cCccCmm .cCccCcm .sCccCcc ..CccCcc ..cccccc ...SS... ..sss...' },
  mettaton: { c: { ...base, h: '#171522', H: '#4a4468', p: '#ff4fa8', P: '#b52a74', y: '#ffe04a', m: '#c8ccda', d: '#2c2a3a', s: '#f6eef4', S: '#c9bccc' },
    r: '....hhhh ..hhHHhh .hhHHhhh .hhhhhhh .hhhhhss .hhhsSss .hhseess .hhsssss ..h.SsPs ......Sd pp..ddmm pppPmddm .PPmmyyd .d.dmppd .d..dppd .m..mmmm ....pppp ....dd.. ....dd.. ...ppp.. ..ppp... ..P.....' },
  asgore: { c: { ...base, b: '#f2b632', B: '#c67f1c', f: '#f7f1ea', F: '#d3c6c2', n: '#e6d6b0', g: '#ffd83d', p: '#63308c', P: '#40205e', a: '#8b93ab', e: '#7a1f22' },
    r: '.nn..... nn...g.g n....ggg nn..bbbb .nnbbbbb ..bbffff ..bffeef .bbfffFf .bbbfFFF bbbbbbff bBbbbbbb aaBbbbbb aaaaBbbb ppaaaBBB pPpaaaag pPppaagg pPpppaag pPppppaa PPpppppa PPpppppp PPPpppPP ...aaa.. ..aaaa..' },
};

export function drawArt(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  bottom: number,
  view = 'down',
  step = 0,
  tailWag = 0
): boolean {
  const mainSpec = OVERWORLD_MAIN_CAST_SPRITES[name];
  if (mainSpec && (view === 'down' || !view)) {
    const stepLift = step !== 0 ? -1 : 0;
    if (
      drawSpriteAsset(ctx, mainSpec.key, cx, bottom + stepLift, {
        maxWidth: mainSpec.maxW,
        maxHeight: mainSpec.maxH,
        anchor: 'bottom',
        shadow: mainSpec.shadow ?? true,
        shadowWidth: Math.round(mainSpec.maxW * 0.66),
      })
    ) {
      return true;
    }
  }
  if (name === 'frisk' || name === 'blue') {
    return drawProtagonistSprite(ctx, name, cx, bottom, view, step);
  }
  if (name === 'zack') {
    return drawZackSprite(ctx, cx, bottom, view, step);
  }
  if (name === 'toriel' || name === 'undyne' || name === 'asgore') {
    return drawRoyalCastSprite(ctx, name, cx, bottom, view, step);
  }
  if (name === 'flowey' || name === 'alphys' || name === 'mettaton') {
    return drawSupportingCastSprite(ctx, name, cx, bottom, view, step);
  }
  const art = ART[name];
  if (!art) return false;
  const rows = art.r.split(' ').map((half) => [...half, ...[...half].reverse()]);
  if (name === 'frisk' && view === 'up')
    for (let y = 0; y < 10; y++) rows[y] = rows[y].map((p) => ('sSe'.includes(p) ? 'h' : p));
  if (name === 'frisk' && (view === 'left' || view === 'right'))
    rows[6] = rows[6].map((p, x) => (p === 'e' && (view === 'left' ? x > 7 : x < 8) ? 's' : p));
  if (name === 'blue') {
    if (view === 'up') {
      // Back of head & hoodie (keep pointed wolf ears & dark hair visible)
      for (let y = 4; y < 11; y++) {
        if (rows[y]) rows[y] = rows[y].map((p) => ('sSe'.includes(p) ? 'h' : p));
      }
      for (let y = 11; y < 17; y++) {
        if (rows[y]) rows[y] = rows[y].map((p) => (p === 'w' ? 'j' : p));
      }
    } else if (view === 'left' || view === 'right') {
      const hideRightEye = view === 'left';
      if (rows[8]) {
        rows[8] = rows[8].map((p, x) => (p === 'e' && (hideRightEye ? x > 7 : x < 8) ? 's' : p));
      }
      // Subtle cyan glint on visible eye
      const eyeX = hideRightEye ? 3 : 12;
      if (rows[8]?.[eyeX] === 'e') rows[8][eyeX] = 'c';
    }
    if (step) {
      // Alternate both legs and shoes for crisp stride
      for (let y = rows.length - 3; y < rows.length; y++) {
        if (rows[y]) rows[y] = rows[y].map((p, x) => ((step > 0 ? x < 8 : x >= 8) ? '.' : p));
      }
    }
  }
  if (name === 'undyne') { rows[6][9] = 'd'; rows[6][10] = 'd'; rows[7][9] = 'd'; rows[7][10] = 'd'; rows[5][11] = 'd'; }
  if (step && name !== 'blue') rows[rows.length - 1] = rows[rows.length - 1].map((p, x) => ((step > 0 ? x < 8 : x >= 8) ? '.' : p));
  const left = Math.round(cx) - 8;
  const top = Math.round(bottom) - rows.length;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(left + 2, top + rows.length - 1, 12, 2);
  // On 'up' or 'right'/'left', draw wolf tail behind or offset cleanly
  const drawTail = (offsetX: number, offsetY: number) => {
    for (const [color, x, y, w, h] of [
      ['#120c18', 13, 12, 6, 7],
      ['#2b2745', 14, 14, 3, 4],
      ['#3d3866', 15, 13, 3, 3],
      ['#d8d8e4', 16, 13, 2, 2],
    ] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(left + x + offsetX, top + y + offsetY, w, h);
    }
  };
  const wagY = Math.round(tailWag);
  if (name === 'blue' && view === 'left') {
    // Facing left -> tail streams nicely out the right side behind Blue
    drawTail(1, wagY);
  }
  const solid = (x: number, y: number) => !!art.c[rows[y]?.[x] ?? '.'];
  for (let y = -1; y <= rows.length; y++)
    for (let x = -1; x <= 16; x++) {
      const color = solid(x, y) ? art.c[rows[y][x]]
        : solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) ? '#120c18' : '';
      if (color) { ctx.fillStyle = color; ctx.fillRect(left + x, top + y, 1, 1); }
    }
  if (name === 'blue') {
    if (view === 'right') {
      // Facing right -> mirror tail to left back
      for (const [color, x, y, w, h] of [
        ['#120c18', -3, 12, 6, 7],
        ['#2b2745', -1, 14, 3, 4],
        ['#3d3866', -2, 13, 3, 3],
        ['#d8d8e4', -2, 13, 2, 2],
      ] as const) {
        ctx.fillStyle = color;
        ctx.fillRect(left + x, top + y + wagY, w, h);
      }
    } else if (view === 'up') {
      // Centered bushy tail peeking over lower back of hoodie
      for (const [color, x, y, w, h] of [
        ['#120c18', 5, 13, 6, 6],
        ['#2b2745', 6, 14, 4, 4],
        ['#3d3866', 6, 13, 4, 3],
        ['#d8d8e4', 7, 13, 2, 2],
      ] as const) {
        ctx.fillStyle = color;
        ctx.fillRect(left + x + Math.round(tailWag), top + y, w, h);
      }
    } else if (view === 'down') {
      drawTail(0, wagY);
    }
  }
  return true;
}
