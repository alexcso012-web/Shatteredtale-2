// Sprite oficial atualizado do Zack para exploração (overworld).
// Garoto humano da Guarda Real com design oficial aprovado para Shatteredtale:
// cabelo castanho bagunçado/espetado, olhos castanhos determinados com brilho branco,
// cachecol vermelho enrolado com nó e pontas à esquerda dele (direita de quem vê),
// armadura branca/prata com ombreiras, detalhes dourados, cinto preto com fivela dourada,
// mangas e calça cinza média, luvas e botas cinza-chumbo escuras.
//
// Dimensões: 20 x 27 px — 4 direções distintas (down, up, left, right) e 3 quadros (idle, walkA, walkB).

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
  o: '#1a1218', // contorno escuro / olhos
  h: '#6c4028', // cabelo castanho base
  H: '#965d3b', // brilho quente do cabelo
  d: '#462618', // sombra do cabelo / franja
  s: '#f8ccaa', // pele clara
  S: '#d89b78', // sombra da pele
  e: '#ffffff', // brilho branco dos olhos
  r: '#c8282c', // cachecol vermelho base
  R: '#e84844', // brilho do cachecol
  q: '#8c161c', // sombra do cachecol
  w: '#f2f4f8', // armadura / ombreira branca (luz)
  a: '#cfd4de', // armadura prata base
  A: '#969eab', // sombra da armadura
  g: '#f0c446', // dourado (fivela / barra da túnica)
  G: '#be8820', // dourado sombra
  m: '#7c828e', // manga / calça cinza média
  M: '#565c68', // sombra da manga / calça
  k: '#3a3e48', // manoplas / botas / cinto cinza-chumbo
  K: '#22242c', // sola / sombra das botas
  b: '#5c6372', // brilho sutil das botas
};

// -----------------------------------------------------------------------------
// FRENTE (down) — 20 x 27 px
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
  '...odsoessssoesdo...',
  '...odsodssssodsdo...',
  '...oSssssssssssSo...',
  '....oSSsSssSsSSo....',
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
  '...odsoessssoesdo...',
  '...odsodssssodsdo...',
  '...oSssssssssssSo...',
  '....oSSsSssSsSSo....',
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
  '...odsoessssoesdo...',
  '...odsodssssodsdo...',
  '...oSssssssssssSo...',
  '....oSSsSssSsSSo....',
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
// -----------------------------------------------------------------------------
const ZACK_UP_IDLE = assertZackRows([
  '.......oooooo.......',
  '.....ooHHhhHHoo.....',
  '....oHHhHhhHhHHo....',
  '...oHhhHHhhHHhhHo...',
  '..oohhhhhhhhhhhhoo..',
  '..ohhhhhhhhhhhhhho..',
  '...ohhdhhhhhhhddo...',
  '...ohhhhhHHhhhhho...',
  '...ohhdhhhhhhdhho...',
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
  '...ohhdhhhhhhhddo...',
  '...ohhhhhHHhhhhho...',
  '...ohhdhhhhhhdhho...',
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
  '...ohhdhhhhhhhddo...',
  '...ohhhhhHHhhhhho...',
  '...ohhdhhhhhhdhho...',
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
  '...oseshhhhddhdho...',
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
  '...oseshhhhddhdho...',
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
  '...oseshhhhddhdho...',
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
// -----------------------------------------------------------------------------
const ZACK_RIGHT_IDLE = assertZackRows([
  '.......ooooooo......',
  '.....oohHHhhHHoo....',
  '....oohHhHhhHhHHo...',
  '...ooHhhHhhHHhhHo...',
  '...ohhhhhhhHhhhho...',
  '...ohhhhdhhhddhho...',
  '...ohhdhhhhhsdSoo...',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsosoo...',
  '...ohdhddhhhsesoo...',
  '....oddhhddhsSSoo...',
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
  '...ohhdhhhhhsdSoo...',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsosoo...',
  '...ohdhddhhhsesoo...',
  '....oddhhddhsSSoo...',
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
  '...ohhdhhhhhsdSoo...',
  '...ohhddhhhhsssso...',
  '...ohhddhhhhsosoo...',
  '...ohdhddhhhsesoo...',
  '....oddhhddhsSSoo...',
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
 * Desenha o sprite oficial atualizado do Zack diretamente na grade de pixels lógica.
 * Pés firmes em `bottom - 1`, idle totalmente estável (sem jitter).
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

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  const shadowLeft = Math.round(cx) - Math.floor(sheet.shadowWidth / 2);
  ctx.fillRect(shadowLeft, Math.round(bottom) - 1, sheet.shadowWidth, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(shadowLeft + 1, Math.round(bottom) - 2, sheet.shadowWidth - 2, 1);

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
