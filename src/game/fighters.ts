// Renderização de batalha e retratos usando as matrizes oficiais de alta fidelidade
// (officialBattleArt.ts) baseadas nas 9 referências visuais aprovadas para Shatteredtale.
// Preserva todos os estados, animações, armas, holofotes, Mettaton NEO, limbs_off,
// Undyne Imortal dourada e a forma divina original do Asriel.

import {
  OFFICIAL_BATTLE_ART,
  renderOfficialBattleMatrix,
  renderOfficialPortraitMatrix,
  type OfficialCastId,
} from './officialBattleArt';
import { BATTLE_ENEMY_SPRITES, drawSpriteAsset } from './spriteAssets';

type Who = 'blue' | 'zack' | 'undyne' | 'toriel' | 'flowey' | 'alphys' | 'mettaton' | 'asgore' | 'asriel';
export type Face = 'neutral' | 'serious' | 'angry' | 'surprised' | 'tired' | 'happy' | 'sad';

// Matriz clássica reservada exclusivamente para Asriel (forma não-divina)
const ASRIEL_PAL: Record<string, string> = {
  q: '#f7f3ee', Q: '#cfc6d6', Z: '#3f8f5a', y: '#ffd42a', l: '#2a2c3c', L: '#454961',
};
const ASRIEL_ART = `............ ............ ............ ........qqqq ......qqqqqq .....qqqqqqq ....qqqqqqqq ...Qqqqqqqqq ..QQqqqqqqqq .QQ.qqqqqqqq .QQ.qqqqqqqq QQ..qqqqqqqq QQ..Qqqqqqqq .....Qqqqqqq ......QQqqqq ........Qqqq .....ZZZZqqq ....ZZZZZZZZ ...ZZZZZZZZZ ...yyyyyyyyy ...ZZZZZZZZZ ...yyyyyyyyy ..qqZZZZZZZZ ..qqZZZZZZZZ .....ZZZZZZZ .....llllLLl .....llllL.. .....llll... .....llll... ....qqqqq... ...qqqqqq... ............`.split(' ');

const asrielRows = () => ASRIEL_ART.map((half) => { const h = half.slice(0, 12); return [...h, ...[...h].reverse()]; });
type Ctx = CanvasRenderingContext2D;

function paintAsriel(ctx: Ctx, left: number, top: number, s: number, x0: number, x1: number, y1: number) {
  const g = asrielRows();
  const on = (x: number, y: number) => !!ASRIEL_PAL[g[y]?.[x] ?? '.'];
  for (let y = 0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const color = on(x, y) ? ASRIEL_PAL[g[y][x]] : on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ? '#0d0812' : '';
      if (color) { ctx.fillStyle = color; ctx.fillRect(left + (x - x0) * s, top + y * s, s, s); }
    }
}

function drawAsrielFace(ctx: Ctx, f: Face, left: number, top: number, s: number) {
  const r = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(left + x * s, top + y * s, w * s, h * s); };
  const ink = '#1a0f18';
  for (const x of [7, 14]) {
    if (f === 'happy') { r(x, 10, 1, 1, ink); r(x + 1, 9, 1, 1, ink); r(x + 2, 10, 1, 1, ink); continue; }
    if (f === 'tired') { r(x, 10, 3, 1, ink); r(x, 12, 3, 1, '#b57a70'); continue; }
    r(x, 9, 3, f === 'surprised' ? 3 : 2, '#ffffff');
    r(x + 1, f === 'surprised' ? 10 : 9, 1, f === 'surprised' ? 1 : 2, ink);
    r(x, f === 'surprised' ? 7 : 8, 3, 1, ink);
  }
  if (f === 'sad') for (const x of [7, 14]) { r(x < 12 ? x + 2 : x, 7, 1, 1, ink); r(x + 1, 8, 1, 1, ink); }
  if (f === 'happy') { r(9, 12, 6, 2, ink); r(10, 12, 4, 1, '#ffffff'); }
  else if (f === 'surprised') r(11, 12, 2, 2, ink);
  else if (f === 'sad') { r(10, 12, 4, 1, ink); r(9, 13, 1, 1, ink); r(14, 13, 1, 1, ink); }
  else r(10, 13, 4, 1, ink);
}

const PORTRAIT_WINDOW: Record<OfficialCastId, { startRow: number; cropRows: number }> = {
  frisk: { startRow: 2, cropRows: 24 },
  blue: { startRow: 0, cropRows: 24 },
  zack: { startRow: 1, cropRows: 24 },
  toriel: { startRow: 1, cropRows: 24 },
  undyne: { startRow: 1, cropRows: 24 },
  asgore: { startRow: 1, cropRows: 28 },
  flowey: { startRow: 0, cropRows: 26 },
  alphys: { startRow: 1, cropRows: 28 },
  mettaton: { startRow: 0, cropRows: 24 },
};

const UNDYING_BATTLE_PAL: Record<string, string> = {
  ...OFFICIAL_BATTLE_ART.undyne.palette,
  a: '#ffe068',
  d: '#d4961c',
  D: '#7a4b10',
  c: '#ffd23a',
  C: '#fff6b0',
  b: '#c48618',
};

const NEO_BATTLE_PAL: Record<string, string> = {
  ...OFFICIAL_BATTLE_ART.mettaton.palette,
  p: '#ff2e63',
  P: '#ff8aa8',
  q: '#7a1230',
  d: '#12101a',
  D: '#38304c',
};

export function drawFighter(
  ctx: Ctx,
  enemyId: string,
  cx: number,
  cy: number,
  time: number,
  hurt: boolean,
  spareable: boolean,
  mood: string
): boolean {
  const who = ({
    blue_boss: 'blue',
    zack_boss: 'zack',
    undyne_boss: 'undyne',
    toriel_boss: 'toriel',
    flowey_tutorial: 'flowey',
    mettaton_boss: 'mettaton',
    mettaton_neo: 'mettaton',
    asgore_boss: 'asgore',
    asriel_boss: 'asriel',
  } as Record<string, Who>)[enemyId];
  if (who === 'asriel' && (mood === 'god' || mood === 'angel' || mood === 'saved')) return false;
  if (!who) return false;

  const isNeo = enemyId === 'mettaton_neo';
  const undying = mood.startsWith('undying');
  const attacking = mood === 'attacking' || mood === 'undying_attack';
  const f: Face = isNeo ? 'serious' : undying ? 'angry' : hurt ? 'surprised' : mood === 'angry' || mood === 'wicked' ? 'angry' : attacking ? 'serious'
    : mood === 'tired' ? 'tired' : spareable || mood === 'blush' ? (who === 'blue' ? 'tired' : 'happy') : 'neutral';

  const bob = attacking ? -2 : Math.sin(time * 2) > 0 ? 0 : 1;
  const centerX = Math.round(cx);
  const bottomY = Math.round(cy) + 32 + bob;
  const left = centerX - 24;
  const top = Math.round(cy) - 32 + bob;
  const r = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(left + x, top + y, w, h);
  };

  if (who === 'asriel') {
    const asrielSpec = BATTLE_ENEMY_SPRITES.asriel_normal;
    if (asrielSpec && drawSpriteAsset(ctx, asrielSpec.key, centerX, bottomY + 2, {
      maxWidth: asrielSpec.maxW,
      maxHeight: asrielSpec.maxH,
      anchor: 'bottom',
    })) {
      return true;
    }
    paintAsriel(ctx, left, top, 2, 0, 24, 32);
    drawAsrielFace(ctx, f, left, top, 2);
    if (attacking) {
      const pulse = 2 + Math.round(Math.abs(Math.sin(time * 9)) * 2);
      for (const side of [-8, 50]) {
        r(side, 30 - pulse, 7, 8, '#7ae0ff');
        r(side + 2, 26 - pulse * 2, 3, 5, '#fff2a0');
      }
    }
    return true;
  }

  const artId = who as OfficialCastId;
  const art = OFFICIAL_BATTLE_ART[artId];
  const spriteLeft = Math.round(centerX - art.width / 2);
  const spriteTop = Math.round(bottomY - art.height);

  if (isNeo) {
    // Aura vermelha dramática de Mettaton NEO + PNG oficial aprovado com fallback para a matriz.
    ctx.fillStyle = `rgba(255,56,96,${0.12 + 0.05 * Math.sin(time * 5)})`;
    ctx.beginPath();
    ctx.arc(centerX, top + 28, 40, 0, Math.PI * 2);
    ctx.fill();
    const neoSpec = BATTLE_ENEMY_SPRITES.mettaton_neo;
    if (neoSpec && drawSpriteAsset(ctx, neoSpec.key, centerX, bottomY + 4, {
      maxWidth: neoSpec.maxW,
      maxHeight: neoSpec.maxH,
      anchor: 'bottom',
    })) {
      return true;
    }
    // Fallback: asas metálicas largas conectadas aos ombros e canhão no braço direito.
    const wingY = Math.round(Math.sin(time * 3) * 1.5);
    // Asa esquerda (ancorada no ombro esquerdo)
    r(-16, 12 + wingY, 24, 5, '#0d0812'); r(-14, 13 + wingY, 20, 3, '#ff2e63');
    r(-11, 17 + wingY, 19, 6, '#0d0812'); r(-9, 18 + wingY, 16, 4, '#242033');
    r(-6, 23 + wingY, 14, 6, '#0d0812'); r(-4, 24 + wingY, 11, 4, '#4c2038');
    // Asa direita (ancorada no ombro direito)
    r(40, 12 + wingY, 24, 5, '#0d0812'); r(42, 13 + wingY, 20, 3, '#ff2e63');
    r(40, 17 + wingY, 19, 6, '#0d0812'); r(41, 18 + wingY, 16, 4, '#242033');
    r(40, 23 + wingY, 14, 6, '#0d0812'); r(41, 24 + wingY, 11, 4, '#4c2038');
    renderOfficialBattleMatrix(ctx, 'mettaton', centerX, bottomY, NEO_BATTLE_PAL);
    // Visor brilhante, núcleo de coração e canhão de braço
    ctx.fillStyle = '#ff2e63';
    ctx.fillRect(spriteLeft + 25, spriteTop + 12, 5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(spriteLeft + 26, spriteTop + 13, 2, 1);
    ctx.fillStyle = Math.sin(time * 7) > 0 ? '#ff2e63' : '#ffe44d';
    ctx.fillRect(spriteLeft + 22, spriteTop + 26, 4, 4);
    r(-6, 30, 13, 7, '#12101a');
    r(-5, 31, 11, 5, '#484d68');
    r(-8, 32, 3, 3, '#ff2e63');
    return true;
  }

  if (undying) {
    // Aura dourada radial pulsante atrás de Undyne a Imortal
    const glow = 0.16 + 0.08 * Math.sin(time * 8);
    ctx.fillStyle = `rgba(255,210,58,${glow})`;
    ctx.beginPath();
    ctx.arc(centerX, top + 34, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,240,140,${glow * 0.7})`;
    ctx.beginPath();
    ctx.arc(centerX, top + 34, 24, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = '#ffd23a';
      ctx.fillRect(left + ((k * 11 + time * 20) % 52), top + 66 - ((time * 40 + k * 17) % 72), 2, 2);
    }
  }

  if (who === 'mettaton' && mood === 'limbs_off') {
    // Mettaton EX sem pernas: núcleo de coração brilhante + faíscas nos encaixes!
    ctx.fillStyle = `rgba(255,79,168,${0.22 + 0.12 * Math.sin(time * 9)})`;
    ctx.fillRect(left - 4, top - 4, 56, 56);
    renderOfficialBattleMatrix(ctx, 'mettaton', centerX, bottomY - 12, undefined, 26);
    const pulse = Math.sin(time * 10) > 0;
    r(18, 28, 12, 10, '#191724');
    r(20, 30, 8, 6, pulse ? '#ff4fa8' : '#ffe44d');
    r(6, 22, 5, 5, '#474354'); r(37, 22, 5, 5, '#474354');
    r(14, 42, 5, 5, '#474354'); r(29, 42, 5, 5, '#474354');
    if (pulse) {
      r(4, 20, 2, 2, '#ffe44d');
      r(40, 24, 2, 2, '#ffe44d');
      r(16, 46, 2, 2, '#5cf2ff');
      r(32, 46, 2, 2, '#ffe44d');
    }
    return true;
  }

  if (who === 'blue') {
    // Brilho sutil atrás da cauda azul peluda quando em batalha
    const wag = Math.round(Math.sin(time * 3.5) * 1.5);
    ctx.fillStyle = 'rgba(72,152,242,0.16)';
    ctx.fillRect(spriteLeft + 28, spriteTop + 36 + wag, 14, 10);
  }

  // Renderiza o sprite PNG oficial aprovado quando disponível (fallback para matriz oficial!)
  const battleSpec = BATTLE_ENEMY_SPRITES[enemyId];
  const drewPng = battleSpec
    ? drawSpriteAsset(ctx, battleSpec.key, centerX, bottomY + 4, {
        maxWidth: battleSpec.maxW,
        maxHeight: battleSpec.maxH,
        anchor: 'bottom',
      })
    : false;
  if (!drewPng) {
    renderOfficialBattleMatrix(
      ctx,
      artId,
      centerX,
      bottomY,
      undying ? UNDYING_BATTLE_PAL : undefined
    );
  }

  // Sobreposições sutis de estado / expressão / magia preservando o design oficial
  if (who === 'blue' && !drewPng) {
    if (attacking || mood === 'angry') {
      // Olho esquerdo brilhando ciano/dourado da meia-alma
      ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? '#5cf2ff' : '#ffe44d';
      ctx.fillRect(spriteLeft + 23, spriteTop + 11, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(spriteLeft + 24, spriteTop + 12, 1, 1);
    } else if (mood === 'tired') {
      ctx.fillStyle = '#f8cfa6';
      ctx.fillRect(spriteLeft + 16, spriteTop + 11, 10, 3);
      ctx.fillStyle = '#181426';
      ctx.fillRect(spriteLeft + 16, spriteTop + 12, 3, 1);
      ctx.fillRect(spriteLeft + 23, spriteTop + 12, 3, 1);
    }
  } else if (who === 'blue' && drewPng && (attacking || mood === 'angry')) {
    ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? 'rgba(92,242,255,0.22)' : 'rgba(255,228,77,0.20)';
    ctx.beginPath();
    ctx.arc(centerX, top + 18, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  if (who === 'mettaton') {
    // Holofotes dinâmicos glamourosos e núcleo de coração pulsante no palco!
    const beat = Math.sin(time * 6) > 0;
    const sweep = Math.round(Math.sin(time * 3.1) * 14);
    ctx.fillStyle = spareable ? 'rgba(255,228,77,0.18)' : 'rgba(255,102,178,0.17)';
    ctx.beginPath();
    ctx.moveTo(left + 24 + sweep, top - 28);
    ctx.lineTo(left - 8, top + 68);
    ctx.lineTo(left + 56, top + 68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(92,242,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(left + 24 - sweep, top - 28);
    ctx.lineTo(left - 14, top + 68);
    ctx.lineTo(left + 62, top + 68);
    ctx.closePath();
    ctx.fill();
    // Pulso luminoso sobre o coração no cinto
    ctx.fillStyle = beat ? 'rgba(255,140,194,0.65)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(spriteLeft + 21, spriteTop + 26, 6, 4);
    if (spareable) {
      ctx.fillStyle = '#ffe44d';
      ctx.fillRect(spriteLeft + 23, spriteTop + 27, 2, 2);
    }
    // Estrelinhas flutuantes no palco
    for (let s = 0; s < 4; s++) {
      const sx = -8 + ((s * 19 + Math.floor(time * 12)) % 64);
      const sy = 6 + ((s * 13 + Math.floor(time * 8)) % 44);
      r(sx, sy, 2, 2, s % 2 === 0 ? '#ffe44d' : '#ff99dd');
    }
  }

  if (who === 'zack') {
    // Ponta do cachecol vermelho tremulando ao vento
    const flutter = Math.round(Math.sin(time * 7) * 1.5);
    ctx.fillStyle = '#e84844';
    ctx.fillRect(spriteLeft + 27, spriteTop + 22 + flutter, 5, 3);
    ctx.fillStyle = '#c8282c';
    ctx.fillRect(spriteLeft + 30, spriteTop + 24 + flutter, 3, 3);
    if (spareable) {
      ctx.fillStyle = 'rgba(255,228,77,0.14)';
      ctx.fillRect(spriteLeft, top + 2, art.width, art.height);
    }
  }

  if (who === 'flowey' && mood === 'wicked') {
    // Expressão ameaçadora sobre o rosto branco
    ctx.fillStyle = '#181018';
    ctx.fillRect(spriteLeft + 14, spriteTop + 10, 2, 4);
    ctx.fillRect(spriteLeft + 20, spriteTop + 10, 2, 4);
    ctx.fillRect(spriteLeft + 13, spriteTop + 16, 10, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(spriteLeft + 14, spriteTop + 17, 2, 1);
    ctx.fillRect(spriteLeft + 18, spriteTop + 17, 2, 1);
    ctx.fillRect(spriteLeft + 21, spriteTop + 17, 1, 1);
  }
  if (who === 'flowey' && mood === 'hesitant') {
    ctx.fillStyle = 'rgba(255,228,77,0.22)';
    ctx.fillRect(spriteLeft + 8, spriteTop + 6, 20, 18);
  }
  if (who === 'undyne' && mood === 'blush') {
    ctx.fillStyle = '#ff7b9c';
    ctx.fillRect(spriteLeft + 20, spriteTop + 16, 3, 2);
    ctx.fillRect(spriteLeft + 28, spriteTop + 16, 3, 2);
  }
  if (who === 'toriel' && (mood === 'sad' || mood === 'tired')) {
    ctx.fillStyle = 'rgba(130, 90, 190, 0.14)';
    ctx.fillRect(spriteLeft + 2, spriteTop + 4, art.width - 4, art.height - 6);
  }
  if (who === 'asgore' && spareable) {
    ctx.fillStyle = 'rgba(255, 228, 77, 0.14)';
    ctx.fillRect(spriteLeft + 2, spriteTop - 2, art.width - 4, art.height);
  }

  if (hurt) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(spriteLeft, spriteTop, art.width, art.height);
  }

  if (attacking) {
    const pulse = 2 + Math.round(Math.abs(Math.sin(time * 9)) * 2);
    if (who === 'blue') { // alma e espada mágica
      r(-8, 26, 8, 8, '#5ff0ff'); r(-6, 28, 4, 4, '#ffffff'); r(-6, 4, 4, 22, '#bff8ff'); r(-10, 24, 12, 3, '#5ff0ff'); r(-9 - pulse, 30, 2, 2, '#5ff0ff');
    } else if (who === 'zack') { // osso erguido, alternando azul e laranja
      const c = Math.floor(time * 2) % 2 ? '#38b6ff' : '#ffa52a';
      r(-4, 2, 5, 40, c); r(-7, 0, 11, 5, c); r(-7, 40, 11, 5, c); r(-4, 38, 10, 7, '#cdd6e4');
    } else if (who === 'toriel' || who === 'flowey') { // chamas ou pétalas mágicas
      const c = who === 'flowey' ? '#ffffff' : '#ff8a3a';
      for (const side of [-8, 50]) { r(side, 30 - pulse, 7, 8, c); r(side + 2, 26 - pulse * 2, 3, 5, '#fff2a0'); }
    } else if (who === 'asgore') { // tridente
      r(-8, -4, 3, 68, '#ff5a3a'); r(-14, -8, 3, 14, '#ff5a3a'); r(-2, -8, 3, 14, '#ff5a3a'); r(-14, 6, 15, 3, '#ffd83d');
    } else if (who === 'mettaton') { // holofotes + laser lateral glam
      for (const side of [-10, 52]) { r(side, 4 + pulse * 2, 6, 6, '#ffe04a'); r(side + 2, 2 + pulse * 2, 2, 10, '#ffffff'); }
      r(-16, 26 - pulse, 10, 3, '#ff4fa8'); r(54, 26 + pulse, 10, 3, '#5cf2ff');
    } else if (who === 'undyne') { // lança energética pronta para ataque
      r(-6, -2, 3, 66, undying ? '#ffd23a' : '#44d0ff');
      r(-8, -6, 7, 6, '#ffffff');
      r(-7, -10, 5, 4, undying ? '#ffd23a' : '#44d0ff');
      r(-6 - pulse, -6, 2, 2, undying ? '#ffe068' : '#44d0ff');
      r(-1 + pulse, -8, 2, 2, undying ? '#ffe068' : '#44d0ff');
    }
  }
  return true;
}

export function drawFighterPortrait(ctx: Ctx, portrait: string, x: number, y: number): boolean {
  const who = portrait.split('_')[0] as Who;
  if (portrait === 'mettaton_box' || portrait === 'asriel_god' || portrait.startsWith('toriel_home')) return false;
  if (who === 'asriel') {
    const faces: Record<string, Face> = {
      serious: 'serious', determined: 'serious', fierce: 'angry', anxious: 'surprised', shocked: 'surprised',
      happy: 'happy', warm: 'happy', sad: 'sad', worried: 'sad',
    };
    paintAsriel(ctx, x + 1, y, 2, 3, 21, 19);
    drawAsrielFace(ctx, faces[portrait.split('_')[1] ?? ''] ?? 'neutral', x - 5, y, 2);
    ctx.fillStyle = '#cfc6d6';
    ctx.fillRect(x + 1, y + 14, 4, 14);
    ctx.fillRect(x + 33, y + 14, 4, 14);
    return true;
  }

  const official = OFFICIAL_BATTLE_ART[who as OfficialCastId];
  if (!official) return false;

  const gold = portrait.endsWith('_undying');
  const win = PORTRAIT_WINDOW[who as OfficialCastId];
  renderOfficialPortraitMatrix(
    ctx,
    who as OfficialCastId,
    x,
    y,
    win.cropRows,
    win.startRow,
    gold ? UNDYING_BATTLE_PAL : undefined
  );

  // Expressões e destaques sutis nos retratos
  if (/blush|flustered/.test(portrait)) {
    ctx.fillStyle = 'rgba(255,127,159,0.75)';
    ctx.fillRect(x + 9, y + 23, 4, 2);
    ctx.fillRect(x + 25, y + 23, 4, 2);
  }
  if (who === 'flowey' && portrait === 'flowey_wicked') {
    ctx.fillStyle = '#181018';
    ctx.fillRect(x + 13, y + 14, 3, 5);
    ctx.fillRect(x + 22, y + 14, 3, 5);
    ctx.fillRect(x + 12, y + 22, 14, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 14, y + 23, 2, 2);
    ctx.fillRect(x + 18, y + 23, 2, 2);
    ctx.fillRect(x + 22, y + 23, 2, 2);
  }
  if (gold) {
    ctx.fillStyle = '#ffe068';
    ctx.fillRect(x + 13, y + 15, 2, 2);
  }
  if (who === 'blue' && /serious|angry|determined/.test(portrait)) {
    ctx.fillStyle = '#5cf2ff';
    ctx.fillRect(x + 22, y + 17, 3, 2);
  }
  if (/sad|worried|hesitant/.test(portrait)) {
    ctx.fillStyle = 'rgba(110, 120, 190, 0.16)';
    ctx.fillRect(x + 1, y + 1, 36, 36);
  }
  if (/angry|fierce/.test(portrait) && !gold) {
    ctx.fillStyle = 'rgba(235, 70, 70, 0.10)';
    ctx.fillRect(x + 1, y + 1, 36, 36);
  }
  return true;
}
