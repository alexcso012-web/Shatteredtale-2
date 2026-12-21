// Sprite oficial V4.4 do Zack para exploração (overworld).
// Garoto humano (~15 anos) da Guarda Real com uniforme inspirado em Papyrus:
// pele clara, cabelo castanho bagunçado, cachecol vermelho com nó e pontas à esquerda dele,
// armadura branca/cinza-clara com ombreiras, cinto escuro com fivela dourada,
// túnica branca com barra dourada, luvas/manoplas e botas escuras.
//
// Dimensões: 20 x 27 px — 4 direções distintas (down, up, left, right) e 3 quadros (idle, walkA, walkB).
// Incorporado diretamente ao código/HTML final sem imagens externas e sem alterar Frisk/Blue.

export type ZackDirection = 'down' | 'up' | 'left' | 'right';
export type ZackFrameKey = 'idle' | 'walkA' | 'walkB';

export interface ZackSpriteSheet {
  width: number;
  height: number;
  shadowWidth: number;
  palette: Record<string, string>;
  frames: Record<ZackDirection, Record<ZackFrameKey, readonly string[]>>;
}

function assertZackRows(rows: readonly string[], w: number, h: number): readonly string[] {
  if (rows.length !== h) {
    throw new Error(`Zack sprite expected ${h} rows, got ${rows.length}`);
  }
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].length !== w) {
      throw new Error(`Zack row ${i} expected width ${w}, got ${rows[i].length}: "${rows[i]}"`);
    }
  }
  return rows;
}

const ZACK_PALETTE: Record<string, string> = {
  o: '#110b0a', // contorno escuro / olhos verticais
  h: '#5b331d', // cabelo castanho base
  H: '#7d4a2d', // brilho quente do cabelo
  d: '#3a1f12', // sombra do cabelo / franja
  s: '#ffd8b8', // pele clara
  S: '#e2ad86', // sombra da pele
  r: '#c91f28', // cachecol vermelho base
  R: '#e8434a', // brilho do cachecol
  q: '#86131a', // sombra do cachecol
  w: '#f3f6fa', // armadura / ombreira branca (luz)
  a: '#d5dde8', // armadura cinza-clara (base)
  A: '#99a5b8', // sombra da armadura
  g: '#f2c43a', // dourado (fivela / barra da túnica)
  G: '#c28818', // dourado sombra
  m: '#7c8594', // manga / calça cinza média
  M: '#5a6270', // sombra da manga / calça
  k: '#3d424d', // manoplas / botas cinza-escuras
  K: '#24272f', // sola / sombra das botas e cinto
  b: '#5c6372', // brilho sutil das botas / manoplas
};

// -----------------------------------------------------------------------------
// FRENTE (down) — 20 x 27 px
// Olhos verticais simétricos (1x2 px em x=7 e x=12), cachecol vermelho com nó/pontas
// à esquerda do Zack (direita de quem vê), ombreiras brancas, cinto preto c/ fivela
// dourada, túnica branca c/ barra dourada, luvas e botas escuras!
// -----------------------------------------------------------------------------
const ZACK_DOWN_IDLE = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhHhhhhHhhhoo..',
  '..ohhhdhhddhhdhhho..',
  '...odhsSssssSshdo...',
  '...odssssssssssdo...',
  '...odssossssossdo...',
  '...odssossssossdo...',
  '...oSssssssssssSo...',
  '....oSSssssssSSo....',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrqRroawwo.',
  '.owaaowwwaarRqoawAo.',
  '.oAaaowaaaaqraoaAAo.',
  '.omMoowaaaAaaAoomMo.',
  '.oMko.oKKggKKo.okMo.',
  '.okko.owgKKgwo.okko.',
  '.oKKoowwaaawaawoKKo.',
  '..oo.oGwwaawwGoo.oo.',
  '.....oGmmoommgGo....',
  '.....oMmmoommMmo....',
  '.....okbko.okbko....',
  '.....oKKko.okKKo....',
  '.....oooo...oooo....',
], 20, 27);

const ZACK_DOWN_WALK_A = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhHhhhhHhhhoo..',
  '..ohhhdhhddhhdhhho..',
  '...odhsSssssSshdo...',
  '...odssssssssssdo...',
  '...odssossssossdo...',
  '...odssossssossdo...',
  '...oSssssssssssSo...',
  '....oSSssssssSSo....',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrqRroawwo.',
  '.owaaowwwaarRqoawAo.',
  '.okMoowaaaaqraoaAAo.',
  '.oKKo.waaaAaaAoomMo.',
  '..oo..oKKggKKo.okko.',
  '......owgKKgwo.oKKo.',
  '.....owwaaawaawooo..',
  '.....oGwwaawwGoo....',
  '.....oGmmoommGoo....',
  '.....okbko.oMMmo....',
  '.....oKKko.okbko....',
  '.....oooo..oKKko....',
  '...........oooo.....',
], 20, 27);

const ZACK_DOWN_WALK_B = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhHhhhhHhhhoo..',
  '..ohhhdhhddhhdhhho..',
  '...odhsSssssSshdo...',
  '...odssssssssssdo...',
  '...odssossssossdo...',
  '...odssossssossdo...',
  '...oSssssssssssSo...',
  '....oSSssssssSSo....',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrqRroawwo.',
  '.owaaowwwaarRqoawAo.',
  '.oAaaowaaaaqraokMo..',
  '.omMoowaaaAaaA.oKKo.',
  '.okko.oKKggKKo..oo..',
  '.oKKo.owgKKgwo......',
  '..oo.owwaaawaawo....',
  '.....oGwwaawwGoo....',
  '.....oGmmoommGoo....',
  '.....oMMmo.okbko....',
  '.....okbko.oKKko....',
  '.....oKKko.oooo.....',
  '.....oooo...........',
], 20, 27);

// -----------------------------------------------------------------------------
// COSTAS (up) — 20 x 27 px
// Sem rosto, cabelo castanho completo, cachecol cobrindo a nuca com ponta caída à direita,
// armadura traseira branca, cinto escuro e túnica branca com barra dourada!
// -----------------------------------------------------------------------------
const ZACK_UP_IDLE = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhhhhhhhhhhoo..',
  '..ohhhhhhhhhhhhhho..',
  '...ohhdhHhhHhdhho...',
  '...ohhhhhHHhhhhho...',
  '...odhhdhhhhdhhdo...',
  '...odddhhddhhdddo...',
  '...ooddddddddddoo...',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrRrqoawwo.',
  '.owaaowwwaqrqqaawwo.',
  '.oAaaowaaaqrqaaAaAo.',
  '.omMoowaaaqqaaaomMo.',
  '.oMko.oKKKGGKKKoMko.',
  '.okko.oKGGaaGGKokko.',
  '.oKKoowwaaawaawoKKo.',
  '..oo.oGwwaawwGoo.oo.',
  '.....oGmmoommgGo....',
  '.....oMmmoommMmo....',
  '.....okkko.okkko....',
  '.....oKKKo.oKKKo....',
  '.....oKKKo.oKKKo....',
  '.....oooo...oooo....',
], 20, 27);

const ZACK_UP_WALK_A = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhhhhhhhhhhoo..',
  '..ohhhhhhhhhhhhhho..',
  '...ohhdhHhhHhdhho...',
  '...ohhhhhHHhhhhho...',
  '...odhhdhhhhdhhdo...',
  '...odddhhddhhdddo...',
  '...ooddddddddddoo...',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrRrqoawwo.',
  '.owaaowwwaqrqqaawwo.',
  '.okMoowaaaqrqaaAaAo.',
  '.oKKo.waaaqqaaaomMo.',
  '..oo..oKKKGGKKKokko.',
  '......oKGGaaGGKoKKo.',
  '.....owwaaawaawooo..',
  '.....oGwwaawwGoo....',
  '.....oGmmoommGoo....',
  '.....okkko.oMMmo....',
  '.....oKKKo.okkko....',
  '.....oKKKo.oKKKo....',
  '.....oooo..oKKKo....',
  '...........oooo.....',
], 20, 27);

const ZACK_UP_WALK_B = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhhhhhhhhhhoo..',
  '..ohhhhhhhhhhhhhho..',
  '...ohhdhHhhHhdhho...',
  '...ohhhhhHHhhhhho...',
  '...odhhdhhhhdhhdo...',
  '...odddhhddhhdddo...',
  '...ooddddddddddoo...',
  '....oorRRRRRRroo....',
  '..ooaoqRRRRRrqoaoo..',
  '.owwaooqRRrRrqoawwo.',
  '.owaaowwwaqrqqaawwo.',
  '.oAaaowaaaqrqaokMo..',
  '.omMoowaaaqqaa.oKKo.',
  '.okko.oKKKGGKKKooo..',
  '.oKKo.oKGGaaGGKo....',
  '..oo.owwaaawaawo....',
  '.....oGwwaawwGoo....',
  '.....oGmmoommGoo....',
  '.....oMMmo.okkko....',
  '.....okkko.oKKKo....',
  '.....oKKKo.oKKKo....',
  '.....oKKKo.oooo.....',
  '.....oooo...........',
], 20, 27);

// -----------------------------------------------------------------------------
// PERFIL ESQUERDO (left) — 20 x 27 px
// Ombreira branca redonda, peitoral branco projetado à frente, cinto preto com fivela
// dourada na borda frontal, túnica branca limpa com barra dourada, manopla escura ao lado,
// calça cinza e bota escura apontando para a esquerda!
// -----------------------------------------------------------------------------
const ZACK_LEFT_IDLE = assertZackRows([
  '......ooooooo.......',
  '....ooHHhhHHhoo.....',
  '...oHHhHhhHhHhoo....',
  '..ohHhhHHhhHhhHoo...',
  '..ohhhhhHhhhhhhho...',
  '..oohhddhhhdhhhho...',
  '...oSdshhhhhhdhho...',
  '...ossshhhhhddhho...',
  '...ososhhhhhddhho...',
  '...ososhhhhddhdho...',
  '...oSSshhddhhddo....',
  '....ooSSddddooo.....',
  '.....orRRRRRroo.....',
  '.....orRRRRqqRro....',
  '.....owwaaaoqRqo....',
  '....owwwawwwaooo....',
  '....owaaowwwaao.....',
  '....oKKgomMmo.......',
  '....oKggaoomMmo.....',
  '....owwwaaokKko.....',
  '....oGwwaaokKko.....',
  '....oGGGGooKoo......',
  '.....omMMmmo........',
  '.....omMMmmo........',
  '....okbbkko.........',
  '...oKKKKKko.........',
  '...oooooooo.........',
], 20, 27);

const ZACK_LEFT_WALK_A = assertZackRows([
  '......ooooooo.......',
  '....ooHHhhHHhoo.....',
  '...oHHhHhhHhHhoo....',
  '..ohHhhHHhhHhhHoo...',
  '..ohhhhhHhhhhhhho...',
  '..oohhddhhhdhhhho...',
  '...oSdshhhhhhdhho...',
  '...ossshhhhhddhho...',
  '...ososhhhhhddhho...',
  '...ososhhhhddhdho...',
  '...oSSshhddhhddo....',
  '....ooSSddddooo.....',
  '.....orRRRRRroo.....',
  '.....orRRRRqqRro....',
  '.....owwaaaoqRqo....',
  '....owwwawwwaooo....',
  '...omAaaowwwaao.....',
  '...okKgoomMmoo......',
  '...oKggoommMmo......',
  '....owwwaooKKo......',
  '....oGwwaaoKKo......',
  '....oGGGGooGoo......',
  '....omMmoomMmo......',
  '...ommmo..omMmo.....',
  '..okbbko..okbko.....',
  '.oKKKKKo..oKKKKo....',
  '.ooooooo..oooooo....',
], 20, 27);

const ZACK_LEFT_WALK_B = assertZackRows([
  '......ooooooo.......',
  '....ooHHhhHHhoo.....',
  '...oHHhHhhHhHhoo....',
  '..ohHhhHHhhHhhHoo...',
  '..ohhhhhHhhhhhhho...',
  '..oohhddhhhdhhhho...',
  '...oSdshhhhhhdhho...',
  '...ossshhhhhddhho...',
  '...ososhhhhhddhho...',
  '...ososhhhhddhdho...',
  '...oSSshhddhhddo....',
  '....ooSSddddooo.....',
  '.....orRRRRRroo.....',
  '.....orRRRRqqRro....',
  '.....owwaaaoqRqo....',
  '....owwwawwwaooo....',
  '....owaaowwwaao.....',
  '....oKKgomMmoo......',
  '....oKggoomMmo......',
  '....owwwaookKko.....',
  '....oGwwaookKko.....',
  '....oGGGGooGoo......',
  '....omMmoomMmo......',
  '...omMmo..ommmo.....',
  '..okbko...okbbko....',
  '.oKKKKo...oKKKKKo...',
  '.oooooo...ooooooo...',
], 20, 27);

// -----------------------------------------------------------------------------
// PERFIL DIREITO (right) — 20 x 27 px
// Ombreira branca redonda, peitoral branco projetado à frente, cinto preto com fivela
// dourada na borda frontal, túnica branca limpa com barra dourada, manopla escura ao lado,
// calça cinza e bota escura apontando para a direita!
// -----------------------------------------------------------------------------
const ZACK_RIGHT_IDLE = assertZackRows([
  '.......ooooooo......',
  '.....oohHHhhHHoo....',
  '....oohHhHhhHhHHo...',
  '...ooHhhHhhHHhhHo...',
  '...ohhhhhhhHhhhho...',
  '...ohhhhdhhhddhho...',
  '...ohhdhhhhhsdSo....',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsoso....',
  '...ohdhddhhhsoso....',
  '....oddhhddhsSSo....',
  '.....oooddddSSoo....',
  '.....oorRRRRRro.....',
  '....orRqqRRRRro.....',
  '....oqRqwaaawwo.....',
  '....oooawwwawwwo....',
  '.....oaawwwoaawo....',
  '.......omMmoggKo....',
  '.....omMmooaggKo....',
  '.....okKkoawwwo.....',
  '.....okKkoawGwo.....',
  '......ooKooGGGGo....',
  '........ommMMmo.....',
  '........ommMMmo.....',
  '.........okkbbko....',
  '.........okKKKKKo...',
  '.........oooooooo...',
], 20, 27);

const ZACK_RIGHT_WALK_A = assertZackRows([
  '.......ooooooo......',
  '.....oohHHhhHHoo....',
  '....oohHhHhhHhHHo...',
  '...ooHhhHhhHHhhHo...',
  '...ohhhhhhhHhhhho...',
  '...ohhhhdhhhddhho...',
  '...ohhdhhhhhsdSo....',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsoso....',
  '...ohdhddhhhsoso....',
  '....oddhhddhsSSo....',
  '.....oooddddSSoo....',
  '.....oorRRRRRro.....',
  '....orRqqRRRRro.....',
  '....oqRqwaaawwo.....',
  '....oooawwwawwwo....',
  '.....oaawwwoaaAmo...',
  '......oomMmoogKko...',
  '......omMmmooggKo...',
  '.......oKKooawwwo...',
  '.......oKKooawGwo...',
  '.......ooGooGGGGo...',
  '......omMmoomMmo....',
  '.....omMmo..ommmo...',
  '.....okbko..okbbko..',
  '....oKKKKo..oKKKKKo.',
  '....oooooo..ooooooo.',
], 20, 27);

const ZACK_RIGHT_WALK_B = assertZackRows([
  '.......ooooooo......',
  '.....oohHHhhHHoo....',
  '....oohHhHhhHhHHo...',
  '...ooHhhHhhHHhhHo...',
  '...ohhhhhhhHhhhho...',
  '...ohhhhdhhhddhho...',
  '...ohhdhhhhhsdSo....',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsoso....',
  '...ohdhddhhhsoso....',
  '....oddhhddhsSSo....',
  '.....oooddddSSoo....',
  '.....oorRRRRRro.....',
  '....orRqqRRRRro.....',
  '....oqRqwaaawwo.....',
  '....oooawwwawwwo....',
  '.....oaawwwoaawo....',
  '......oomMmoogKko...',
  '.......omMmooggKo...',
  '......okKkooawwo....',
  '......okKkooawGwo...',
  '.......ooGooGGGGo...',
  '......omMmoomMmo....',
  '.....ommmo..omMmo...',
  '....okbbko...okbko..',
  '...oKKKKKo...oKKKKo.',
  '...ooooooo...oooooo.',
], 20, 27);

export const ZACK_SPRITE_SHEET: ZackSpriteSheet = {
  width: 20,
  height: 27,
  shadowWidth: 14,
  palette: ZACK_PALETTE,
  frames: {
    down: { idle: ZACK_DOWN_IDLE, walkA: ZACK_DOWN_WALK_A, walkB: ZACK_DOWN_WALK_B },
    up: { idle: ZACK_UP_IDLE, walkA: ZACK_UP_WALK_A, walkB: ZACK_UP_WALK_B },
    left: { idle: ZACK_LEFT_IDLE, walkA: ZACK_LEFT_WALK_A, walkB: ZACK_LEFT_WALK_B },
    right: { idle: ZACK_RIGHT_IDLE, walkA: ZACK_RIGHT_WALK_A, walkB: ZACK_RIGHT_WALK_B },
  },
};

function normalizeZackDirection(view: string): ZackDirection {
  if (view === 'up' || view === 'left' || view === 'right' || view === 'down') return view;
  return 'down';
}

function normalizeZackFrame(step: number): ZackFrameKey {
  if (step > 0) return 'walkA';
  if (step < 0) return 'walkB';
  return 'idle';
}

/**
 * Desenha o sprite oficial V4.4 de Zack diretamente na grade de pixels lógica.
 * Mantém os pés firmes em `bottom - 1`, idle totalmente estável (sem jitter)
 * e animação de caminhada fluida sem fendas no pescoço/armadura.
 */
export function drawZackSprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottom: number,
  view = 'down',
  step = 0
): boolean {
  const sheet = ZACK_SPRITE_SHEET;
  const dir = normalizeZackDirection(view);
  const frameKey = normalizeZackFrame(step);
  const rows = sheet.frames[dir][frameKey];

  const halfW = Math.floor(sheet.width / 2);
  const left = Math.round(cx) - halfW;
  const top = Math.round(bottom) - sheet.height;

  // Sombra proporcional centralizada sob os pés (sempre ancorada ao chão)
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  const shadowLeft = Math.round(cx) - Math.floor(sheet.shadowWidth / 2);
  ctx.fillRect(shadowLeft, Math.round(bottom) - 1, sheet.shadowWidth, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(shadowLeft + 1, Math.round(bottom) - 2, sheet.shadowWidth - 2, 1);

  // Sem fenda vertical: cada quadro já anima braços, pernas e botas com nitidez 1:1
  for (let y = 0; y < sheet.height; y++) {
    const row = rows[y];
    let x = 0;
    while (x < sheet.width) {
      const ch = row[x];
      const color = sheet.palette[ch];
      if (!color) {
        x += 1;
        continue;
      }
      let runEnd = x + 1;
      while (runEnd < sheet.width && row[runEnd] === ch) runEnd += 1;
      ctx.fillStyle = color;
      ctx.fillRect(left + x, top + y, runEnd - x, 1);
      x = runEnd;
    }
  }
  return true;
}
