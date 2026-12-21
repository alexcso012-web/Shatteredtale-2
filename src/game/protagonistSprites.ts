// Sprites oficiais V4.3 de Frisk e Blue para exploração (overworld).
// Matrizes pixel-a-pixel completas (sem espelhamento preguiçoso da frente),
// incorporadas diretamente ao código/HTML final sem imagens externas.
//
// Frisk: 18 x 24 px (cabelo castanho arredondado, suéter azul com 2 listras rosas,
//        calça azul-escura com barra, sapatos marrons).
// Blue:  18 x 26 px (cabelo azul espetado, orelhas de lobo brancas c/ interior rosa,
//        moletom azul com zíper branco fino e barra branca, camiseta branca no colarinho,
//        shorts pretos com listra lateral branca, chinelos rosa). SEM cauda e SEM acessórios extras.

export type ProtagonistName = 'frisk' | 'blue';
export type SpriteDirection = 'down' | 'up' | 'left' | 'right';
export type SpriteStep = -1 | 0 | 1;

export interface ProtagonistSheet {
  width: number;
  height: number;
  shadowWidth: number;
  palette: Record<string, string>;
  frames: Record<SpriteDirection, Record<'idle' | 'walkA' | 'walkB', readonly string[]>>;
}

function assertSpriteRows(rows: readonly string[], w: number, h: number): readonly string[] {
  if (rows.length !== h) {
    throw new Error(`Expected ${h} rows, got ${rows.length}`);
  }
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].length !== w) {
      throw new Error(`Row ${i} expected width ${w}, got ${rows[i].length}: "${rows[i]}"`);
    }
  }
  return rows;
}

const FRISK_PALETTE: Record<string, string> = {
  o: '#110a08', // contorno escuro / olhos fechados
  m: '#4a2515', // boca suave
  h: '#6b3e1c', // cabelo castanho base
  H: '#a06434', // brilho quente do cabelo
  d: '#45240e', // sombra do cabelo / franja
  s: '#ffd2a6', // pele
  S: '#e4a678', // sombra da pele
  b: '#129cf0', // suéter azul
  B: '#36c2ff', // brilho do suéter
  c: '#0b70b8', // sombra do suéter / costura
  p: '#ff3898', // listra rosa
  P: '#d41d74', // sombra da listra rosa
  l: '#1c326e', // calça azul-escura
  L: '#2f4fa0', // barra / brilho da calça
  n: '#111d45', // sombra da calça
  k: '#522f1c', // sapato marrom
  K: '#2f190d', // sola / sombra do sapato
  u: '#75462b', // brilho do sapato
};

// -----------------------------------------------------------------------------
// FRISK — 18 x 24 px
// -----------------------------------------------------------------------------
const FRISK_DOWN_IDLE = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssmmssssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbbcbo.',
  '.obcpPPPPPPPPpcbo.',
  '.osocbbccccbbcoso.',
  '..ooooollllooooo..',
  '...ollloonolllo...',
  '...ollLo..oLllo...',
  '...oLLLo..oLLLo...',
  '..okkkuo..oukkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_DOWN_WALK_A = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssmmssssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.osocbbbbbbbbbcbo.',
  '.oo.cpPPPPPPPPcbo.',
  '....ocbccccbbcoso.',
  '...oollllllllooo..',
  '...ollLoonolllo...',
  '..okkkuo..oLllo...',
  '..oKKKKo..oLLLo...',
  '...oooo...oukkko..',
  '..........oKKKKo..',
], 18, 24);

const FRISK_DOWN_WALK_B = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssmmssssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbcoso.',
  '.obcpPPPPPPPPc.oo.',
  '.osocbbccccbco....',
  '..ooolllllllloo...',
  '...olllonooLLlo...',
  '...oLLLo..oukko...',
  '...oLLLo..oKKKKo..',
  '..okkkuo...oooo...',
  '..oKKKKo..........',
], 18, 24);

const FRISK_UP_IDLE = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhhhhhhhhhhhho.',
  'ohhhhhhhhhhhhhhhho',
  'ohhdhhhhhhHhhhddho',
  'ohhdhhhhhhhhhhddho',
  'ohhdhdhhddhhdhddho',
  'ohddhddddddddhddho',
  '.ohddddddddddddho.',
  '..oooBBBBBBBBooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbbcbo.',
  '.obcpPPPPPPPPpcbo.',
  '.osocbbccccbbcoso.',
  '..ooooollllooooo..',
  '...ollloonolllo...',
  '...ollLo..oLllo...',
  '...oLLLo..oLLLo...',
  '..okkkuo..oukkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_UP_WALK_A = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhhhhhhhhhhhho.',
  'ohhhhhhhhhhhhhhhho',
  'ohhdhhhhhhHhhhddho',
  'ohhdhhhhhhhhhhddho',
  'ohhdhdhhddhhdhddho',
  'ohddhddddddddhddho',
  '.ohddddddddddddho.',
  '..oooBBBBBBBBooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.osocbbbbbbbbbcbo.',
  '.oo.cpPPPPPPPPcbo.',
  '....ocbccccbbcoso.',
  '...oollllllllooo..',
  '...ollLoonolllo...',
  '..okkkuo..oLllo...',
  '..oKKKKo..oLLLo...',
  '...oooo...oukkko..',
  '..........oKKKKo..',
], 18, 24);

const FRISK_UP_WALK_B = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHhhhhhhHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhhhhhhhhhhhho.',
  'ohhhhhhhhhhhhhhhho',
  'ohhdhhhhhhHhhhddho',
  'ohhdhhhhhhhhhhddho',
  'ohhdhdhhddhhdhddho',
  'ohddhddddddddhddho',
  '.ohddddddddddddho.',
  '..oooBBBBBBBBooo..',
  '..ooBBbbbbbbBBoo..',
  '.oBbbBBBBBBBBbbBo.',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbcoso.',
  '.obcpPPPPPPPPc.oo.',
  '.osocbbccccbco....',
  '..ooolllllllloo...',
  '...olllonooLLlo...',
  '...oLLLo..oukko...',
  '...oLLLo..oKKKKo..',
  '..okkkuo...oooo...',
  '..oKKKKo..........',
], 18, 24);

// Perfil esquerdo (vista lateral genuína, franja para esquerda, bob curvo atrás, sapato apontando esquerda)
const FRISK_LEFT_IDLE = assertSpriteRows([
  '.....ooooooo......',
  '...ooHhhhhhHoo....',
  '..oHHhhHHhhhHho...',
  '..oHhhhhhhhhhHho..',
  '.ohhhHhhhhhhhhhho.',
  '.ohhddhhhhhhhhhho.',
  '.oSdshhhhhhhHdhho.',
  '.osssshhhhhhddhho.',
  '.osooShhhhhhddhho.',
  '.osssshhdddddhdho.',
  '..oSSssmdldddooo..'.replace('l', 'd'),
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbBBoo....',
  '....obpPppPPbo....',
  '....obcbcbcbbo....',
  '....obpPppPPbo....',
  '....ocbosobcco....',
  '.....oolllloo.....',
  '.....olLLlllo.....',
  '.....ollLlllo.....',
  '.....oLLLLLlo.....',
  '...ookkkkkuoo.....',
  '...oKKKKKKKKo.....',
], 18, 24);

const FRISK_LEFT_WALK_A = assertSpriteRows([
  '.....ooooooo......',
  '...ooHhhhhhHoo....',
  '..oHHhhHHhhhHho...',
  '..oHhhhhhhhhhHho..',
  '.ohhhHhhhhhhhhhho.',
  '.ohhddhhhhhhhhhho.',
  '.oSdshhhhhhhHdhho.',
  '.osssshhhhhhddhho.',
  '.osooShhhhhhddhho.',
  '.osssshhdddddhdho.',
  '..oSSssmddlddooo..'.replace('l', 'd'),
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbbBo.....',
  '...obpPppPPpbo....',
  '..obcbcbobcbcco...',
  '..osocpPppPPcoso..',
  '...ooocbcccbooo...',
  '....oolllllloo....',
  '...ollloonlllo....',
  '...oLLLo..oLLLo...',
  '...oLLLo..oLLLo...',
  '..oukko...oukkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_LEFT_WALK_B = assertSpriteRows([
  '.....ooooooo......',
  '...ooHhhhhhHoo....',
  '..oHHhhHHhhhHho...',
  '..oHhhhhhhhhhHho..',
  '.ohhhHhhhhhhhhhho.',
  '.ohhddhhhhhhhhhho.',
  '.oSdshhhhhhhHdhho.',
  '.osssshhhhhhddhho.',
  '.osooShhhhhhddhho.',
  '.osssshhdddddhdho.',
  '..oSSssmdddddooo..',
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbbBo.....',
  '....obpPppPPbo....',
  '....ocbbcbcbbo....',
  '....ocbpPppPso....',
  '.....ocbcccbo.....',
  '.....oolllloo.....',
  '....olllo.olllo...',
  '...oLLLo..oLLLo...',
  '...oLLLo...oLLLo..',
  '..oukko...oukkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

// Perfil direito (vista lateral genuína, franja para direita, bob curvo atrás, sapato apontando direita)
const FRISK_RIGHT_IDLE = assertSpriteRows([
  '......ooooooo.....',
  '....ooHhhhhhHoo...',
  '...ohHhhhHHhhHHo..',
  '..ohHhhhhhhhhhHo..',
  '.ohhhhhhhhhhHhhho.',
  '.ohhhhhhhhhhddhho.',
  '.ohhdHhhhhhhhsdSo.',
  '.ohhddhhhhhhsssso.',
  '.ohhddhhhhhhSooso.',
  '.ohdhdddddhhsssso.',
  '..ooodddddmssSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '....ooBBbbbbBo....',
  '....obPPppPpbo....',
  '....obcbcbcbbo....',
  '....obPPppPpbo....',
  '....occbosobco....',
  '.....oolllloo.....',
  '.....olllLLlo.....',
  '.....olllLllo.....',
  '.....olLLLLLo.....',
  '.....ooukkkkoo....',
  '.....oKKKKKKKKo...',
], 18, 24);

const FRISK_RIGHT_WALK_A = assertSpriteRows([
  '......ooooooo.....',
  '....ooHhhhhhHoo...',
  '...ohHhhhHHhhHHo..',
  '..ohHhhhhhhhhhHo..',
  '.ohhhhhhhhhhHhhho.',
  '.ohhhhhhhhhhddhho.',
  '.ohhdHhhhhhhhsdSo.',
  '.ohhddhhhhhhsssso.',
  '.ohhddhhhhhhSooso.',
  '.ohdhdddddhhsssso.',
  '..ooodddddmssSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '.....oBbbbbbBo....',
  '....obpPPppPpbo...',
  '...occbcbobcbcbo..',
  '..osocPPppPpcoso..',
  '...ooobcccbcooo...',
  '....oolllllloo....',
  '....olllnoolllo...',
  '...oLLLo..oLLLo...',
  '...oLLLo..oLLLo...',
  '..okkkuo...okkku..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_RIGHT_WALK_B = assertSpriteRows([
  '......ooooooo.....',
  '....ooHhhhhhHoo...',
  '...ohHhhhHHhhHHo..',
  '..ohHhhhhhhhhhHo..',
  '.ohhhhhhhhhhHhhho.',
  '.ohhhhhhhhhhddhho.',
  '.ohhdHhhhhhhhsdSo.',
  '.ohhddhhhhhhsssso.',
  '.ohhddhhhhhhSooso.',
  '.ohdhdddddhhsssso.',
  '..ooodddddmssSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '.....oBbbbbbBo....',
  '....obPPppPpbo....',
  '....obbcbcbbco....',
  '....osPppPpbco....',
  '.....obcccbco.....',
  '.....oolllloo.....',
  '...olllo.olllo....',
  '...oLLLo..oLLLo...',
  '..oLLLo...oLLLo...',
  '..okkkuo...okkku..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

// -----------------------------------------------------------------------------
// BLUE — 18 x 26 px
// (Orelhas de lobo BRANCAS simétricas c/ interior ROSA, cabelo azul espetado,
//  moletom azul c/ zíper branco fino e barra branca, camiseta branca no colarinho,
//  shorts pretos c/ listra lateral branca, pernas à mostra, chinelos rosa. ZERO cauda!)
// -----------------------------------------------------------------------------
const BLUE_PALETTE: Record<string, string> = {
  o: '#100b18', // contorno escuro / olhos
  m: '#5a3228', // sorriso suave
  e: '#ffffff', // orelha branca / camiseta branca / listra branca do shorts / esclera
  E: '#cfd9ea', // sombra branca da orelha
  i: '#ff96b4', // interior rosa da orelha
  I: '#ffd4e1', // brilho rosa da orelha
  h: '#1972db', // cabelo azul base
  H: '#44a3ff', // brilho do cabelo azul
  d: '#0e4594', // sombra do cabelo azul
  s: '#ffd4ae', // pele
  S: '#e4a77d', // sombra da pele
  j: '#155cd4', // moletom azul base
  J: '#3182f5', // brilho do moletom / capuz
  n: '#0c3a8c', // sombra do moletom / dobras
  w: '#f2f6ff', // zíper branco / barra do moletom
  W: '#c3cde0', // sombra da barra / zíper
  k: '#1a1a22', // shorts preto base
  K: '#2f2f3c', // destaque do shorts
  f: '#ff96b4', // chinelo rosa base
  F: '#db6389', // sombra/sola do chinelo rosa
  r: '#ffc7d8', // brilho do chinelo rosa
};

const BLUE_DOWN_IDLE = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeEo.ohHo.oEeo...',
  '.oeiioHhhHoiieo...',
  '.oEIihhhhhhiIEo...',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdssSssSsdhHo..',
  '..odsssssssssdo...',
  '..odsEossssoEdo...',
  '..odsssosssosdo...',
  '...oSSssmmSSSo....',
  '...ooJnoeeonJoo...',
  '..oJJjnoeeonjJJo..',
  '.oJJjjnoewonjjJJo.',
  '.oJjjjjnjwnjjjjJo.',
  '.ojjjjnjjwjjnjjjo.',
  '.ojjjsnjjwnjsjjjo.',
  '.oJnnjnjjwnjnjnJo.',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..oekkkko.okkkeo..',
  '...osSso...osSso..',
  '..orrrfo..ofrrro..',
  '..oFFFFo..oFFFFo..',
], 18, 26);

// Corrigindo os olhos relaxados (2px de largura cada, bem espaçados com esclera branca!)
const BLUE_DOWN_FACE_ROWS = {
  r8: '..odsssssssssdo...',
  r9: '..odEoosssoosEdo..',
  r10: '..odsSSssSSssdo...',
  r11: '...oSSssmmssSo....',
} as const;

const BLUE_DOWN_IDLE_V2 = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeEo.ohHo.oEeo...',
  '.oeiioHhhHoiieo...',
  '.oEIihhhhhhiIEo...',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdssSssSsdhHo..',
  BLUE_DOWN_FACE_ROWS.r8,
  BLUE_DOWN_FACE_ROWS.r9,
  BLUE_DOWN_FACE_ROWS.r10,
  BLUE_DOWN_FACE_ROWS.r11,
  '...ooJnoeeonJoo...',
  '..oJJjnoeeonjJJo..',
  '.oJJjjnowwonjjJJo.',
  '.oJjjjjnjwnjjjjJo.',
  '.ojjjjnjjwnjjjjjo.',
  '.ojjjsnjjwnjsjjjo.',
  '.oJnnjnjjWnjnjnJo.',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..oekkkko.okkkeo..',
  '...osSso...osSso..',
  '..orrrfo..ofrrro..',
  '..oFFFFo..oFFFFo..',
], 18, 26);

const BLUE_DOWN_WALK_A = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeEo.ohHo.oEeo...',
  '.oeiioHhhHoiieo...',
  '.oEIihhhhhhiIEo...',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdssSssSsdhHo..',
  BLUE_DOWN_FACE_ROWS.r8,
  BLUE_DOWN_FACE_ROWS.r9,
  BLUE_DOWN_FACE_ROWS.r10,
  BLUE_DOWN_FACE_ROWS.r11,
  '...ooJnoeeonJoo...',
  '..oJJjnoeeonjJJo..',
  '.oJJjjnowwonjjJJo.',
  '.oJjjjjnjwnjjjjJo.',
  '.osjnjnjjwnjjjjjo.',
  '.oo.onnjjwnjnjjso.',
  '...oonnnjWnjnnno..',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..osSso...okkkeo..',
  '..orrffo...osSso..',
  '..oFFFFo..ofrrro..',
  '...oooo...oFFFFo..',
], 18, 26);

const BLUE_DOWN_WALK_B = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeEo.ohHo.oEeo...',
  '.oeiioHhhHoiieo...',
  '.oEIihhhhhhiIEo...',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdssSssSsdhHo..',
  BLUE_DOWN_FACE_ROWS.r8,
  BLUE_DOWN_FACE_ROWS.r9,
  BLUE_DOWN_FACE_ROWS.r10,
  BLUE_DOWN_FACE_ROWS.r11,
  '...ooJnoeeonJoo...',
  '..oJJjnoeeonjJJo..',
  '.oJJjjnowwonjjJJo.',
  '.oJjjjjnjwnjjjjJo.',
  '.ojjjjnjjwnjnjjso.',
  '.osjnjnjjwnno.oo..',
  '..onnnjjWnjnno....',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..oekkkko..osSso..',
  '...osSso..ofrrro..',
  '..orrffo..oFFFFo..',
  '..oFFFFo...oooo...',
], 18, 26);

// Costas de Blue: capuz azul caído nas costas, SEM zíper, orelhas brancas simétricas vistas por trás!
const BLUE_UP_IDLE = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeeo.ohHo.oeeo...',
  '.oeEEoHhhHoEEeo...',
  '.oEehhhhhhheEo....',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdhhhhhhhdhHo..',
  '..odhhhdhhdhhdo...',
  '..odddhhhhddhdo...',
  '...ooddddddoodo...',
  '...oooJJJJJooo....',
  '..ooJJJjjjJJJoo...',
  '.oJJJjjjnnjjJJJo..',
  '.oJJjjjJnnJjjJJo..',
  '.oJjjjjnJJnjjjjJo.',
  '.ojjjjjnjjnjjjjjo.',
  '.ojjjjnnjjnnjjjjo.',
  '.oJnnnnjnnjnnnnJo.',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..oekkkko.okkkeo..',
  '...osSso...osSso..',
  '..offffo..offffo..',
  '..oFFFFo..oFFFFo..',
], 18, 26);

const BLUE_UP_WALK_A = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeeo.ohHo.oeeo...',
  '.oeEEoHhhHoEEeo...',
  '.oEehhhhhhheEo....',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdhhhhhhhdhHo..',
  '..odhhhdhhdhhdo...',
  '..odddhhhhddhdo...',
  '...ooddddddoodo...',
  '...oooJJJJJooo....',
  '..ooJJJjjjJJJoo...',
  '.oJJJjjjnnjjJJJo..',
  '.oJJjjjJnnJjjJJo..',
  '.oJjjjjnJJnjjjjJo.',
  '.osjnjjnjjnjjjjjo.',
  '.oo.onnjnnjnnjjso.',
  '...oonnnjnnjnnno..',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..osSso...okkkeo..',
  '..offffo...osSso..',
  '..oFFFFo..offffo..',
  '...oooo...oFFFFo..',
], 18, 26);

const BLUE_UP_WALK_B = assertSpriteRows([
  '..oo...oo...oo....',
  '.oeeo.ohHo.oeeo...',
  '.oeEEoHhhHoEEeo...',
  '.oEehhhhhhheEo....',
  '..oHHhHHhhHHhHo...',
  '.ohhhHhhhhHhhhho..',
  '..oHhdhhhhhdhHo...',
  '.oHhdhhhhhhhdhHo..',
  '..odhhhdhhdhhdo...',
  '..odddhhhhddhdo...',
  '...ooddddddoodo...',
  '...oooJJJJJooo....',
  '..ooJJJjjjJJJoo...',
  '.oJJJjjjnnjjJJJo..',
  '.oJJjjjJnnJjjJJo..',
  '.oJjjjjnJJnjjjjJo.',
  '.ojjjjjnjjnjnjjso.',
  '.osjnjnnjjnnno.oo.',
  '..onnnjnnjnnno....',
  '..oowwwwwwwwwwoo..',
  '..oekkkko.okkkeo..',
  '..oekkKko.okKkeo..',
  '..oekkkko..osSso..',
  '...osSso..offffo..',
  '..offffo..oFFFFo..',
  '..oFFFFo...oooo...',
], 18, 26);

// Perfil esquerdo genuíno: orelha branca c/ interior rosa, cabelo espetado atrás,
// capuz azul caído nas costas, zíper branco fino na frente, listra branca no shorts, chinelo rosa!
const BLUE_LEFT_IDLE = assertSpriteRows([
  '......ooo.........',
  '.....oeiEo........',
  '....oeIhHEo.......',
  '....oEihhhho......',
  '...oHHhhHhhHoo....',
  '..ohhhHhhhhhHho...',
  '...odhhhhhHhdho...',
  '..oSdsshhhHhdhho..',
  '..osssshhhhddho...',
  '..oEosshhhhdhho...',
  '..omssshhddhhdo...',
  '...oSSsodddooo....',
  '....oeojJJJJoo....',
  '....owojJJjjJJo...',
  '....owojjjjnnJo...',
  '....owojjJjjnjo...',
  '....owojjjsnjo....',
  '....oWnjnnjjoo....',
  '....owwwwwWWo.....',
  '....okkkeKKko.....',
  '....okkkeKKko.....',
  '....okkkeKKko.....',
  '.....osSSso.......',
  '.....osSSso.......',
  '...oorrrffo.......',
  '...oFFFFFFo.......',
], 18, 26);

const BLUE_LEFT_WALK_A = assertSpriteRows([
  '......ooo.........',
  '.....oeiEo........',
  '....oeIhHEo.......',
  '....oEihhhho......',
  '...oHHhhHhhHoo....',
  '..ohhhHhhhhhHho...',
  '...odhhhhhHhdho...',
  '..oSdsshhhHhdhho..',
  '..osssshhhhddho...',
  '..oEosshhhhdhho...',
  '..omssshhddhhdo...',
  '...oSSsodddooo....',
  '....oeojJJJJoo....',
  '....owojJJjjJJo...',
  '...owojjjjjnnJo...',
  '...owojjJjjjnjo...',
  '..osowjjsjjnjo....',
  '...oWnjnnjjjoo....',
  '....owwwwwWWo.....',
  '...okkkeokKKko....',
  '...okkke.okKko....',
  '..osSso...osSso...',
  '..osSso...osSso...',
  '.orrffo...orrffo..',
  '.oFFFFo...oFFFFo..',
  '.oooooo...oooooo..',
], 18, 26);

const BLUE_LEFT_WALK_B = assertSpriteRows([
  '......ooo.........',
  '.....oeiEo........',
  '....oeIhHEo.......',
  '....oEihhhho......',
  '...oHHhhHhhHoo....',
  '..ohhhHhhhhhHho...',
  '...odhhhhhHhdho...',
  '..oSdsshhhHhdhho..',
  '..osssshhhhddho...',
  '..oEosshhhhdhho...',
  '..omssshhddhhdo...',
  '...oSSsodddooo....',
  '....oeojJJJJoo....',
  '....owojJJjjJJo...',
  '....owojjjjnnJo...',
  '....owojjjJjnjo...',
  '....owojjnnjso....',
  '....oWnjnnjooo....',
  '....owwwwwWWo.....',
  '....okkeokkkko....',
  '...okkke..okKko...',
  '..osSso...osSso...',
  '..osSso...osSso...',
  '.orrffo...orrffo..',
  '.oFFFFo...oFFFFo..',
  '.oooooo...oooooo..',
], 18, 26);

// Perfil direito genuíno (cabelo espetado atrás à esquerda, rosto/zíper fino/chinelo rosa à direita!)
const BLUE_RIGHT_IDLE = assertSpriteRows([
  '.........ooo......',
  '........oEieo.....',
  '.......oEHhIeo....',
  '......ohhhhiEo....',
  '....ooHhhHhhHHo...',
  '...ohHhhhhhHhhho..',
  '...ohdhHhhhhhdo...',
  '..ohhdhHhhhssdSo..',
  '...ohddhhhhsssso..',
  '...ohhdhhhhsoEso..',
  '...odhhddhhssmo...',
  '....ooodddosSSo...',
  '....ooJJJJjoeo....',
  '...oJJjjJJjowo....',
  '...oJnnjjjjowo....',
  '...ojnjjJjjowo....',
  '....ojnsjjjowo....',
  '....oojjnnjnWo....',
  '.....oWWwwwwwo....',
  '.....okKKekkko....',
  '.....okKKekkko....',
  '.....okKKekkko....',
  '.......osSSso.....',
  '.......osSSso.....',
  '.......offrrroo...',
  '.......oFFFFFFo...',
], 18, 26);

const BLUE_RIGHT_WALK_A = assertSpriteRows([
  '.........ooo......',
  '........oEieo.....',
  '.......oEHhIeo....',
  '......ohhhhiEo....',
  '....ooHhhHhhHHo...',
  '...ohHhhhhhHhhho..',
  '...ohdhHhhhhhdo...',
  '..ohhdhHhhhssdSo..',
  '...ohddhhhhsssso..',
  '...ohhdhhhhsoEso..',
  '...odhhddhhssmo...',
  '....ooodddosSSo...',
  '....ooJJJJjoeo....',
  '...oJJjjJJjowo....',
  '...oJnnjjjjjowo...',
  '...ojnjjjJjjowo...',
  '....ojnjjsjwoso...',
  '....oojjjnnjnWo...',
  '.....oWWwwwwwo....',
  '....okKKkoekkko...',
  '....okKko.ekkko...',
  '...osSso...osSso..',
  '...osSso...osSso..',
  '..offrro...offrro.',
  '..oFFFFo...oFFFFo.',
  '..oooooo...oooooo.',
], 18, 26);

const BLUE_RIGHT_WALK_B = assertSpriteRows([
  '.........ooo......',
  '........oEieo.....',
  '.......oEHhIeo....',
  '......ohhhhiEo....',
  '....ooHhhHhhHHo...',
  '...ohHhhhhhHhhho..',
  '...ohdhHhhhhhdo...',
  '..ohhdhHhhhssdSo..',
  '...ohddhhhhsssso..',
  '...ohhdhhhhsoEso..',
  '...odhhddhhssmo...',
  '....ooodddosSSo...',
  '....ooJJJJjoeo....',
  '...oJJjjJJjowo....',
  '...oJnnjjjjowo....',
  '...ojnjJjjjowo....',
  '....osjnnjjowo....',
  '....ooojnnjnWo....',
  '.....oWWwwwwwo....',
  '....okkkkoekko....',
  '...okKko..ekkko...',
  '...osSso...osSso..',
  '...osSso...osSso..',
  '..offrro...offrro.',
  '..oFFFFo...oFFFFo.',
  '..oooooo...oooooo.',
], 18, 26);

void BLUE_DOWN_IDLE;

export const PROTAGONIST_SHEETS: Record<ProtagonistName, ProtagonistSheet> = {
  frisk: {
    width: 18,
    height: 24,
    shadowWidth: 12,
    palette: FRISK_PALETTE,
    frames: {
      down: { idle: FRISK_DOWN_IDLE, walkA: FRISK_DOWN_WALK_A, walkB: FRISK_DOWN_WALK_B },
      up: { idle: FRISK_UP_IDLE, walkA: FRISK_UP_WALK_A, walkB: FRISK_UP_WALK_B },
      left: { idle: FRISK_LEFT_IDLE, walkA: FRISK_LEFT_WALK_A, walkB: FRISK_LEFT_WALK_B },
      right: { idle: FRISK_RIGHT_IDLE, walkA: FRISK_RIGHT_WALK_A, walkB: FRISK_RIGHT_WALK_B },
    },
  },
  blue: {
    width: 18,
    height: 26,
    shadowWidth: 14,
    palette: BLUE_PALETTE,
    frames: {
      down: { idle: BLUE_DOWN_IDLE_V2, walkA: BLUE_DOWN_WALK_A, walkB: BLUE_DOWN_WALK_B },
      up: { idle: BLUE_UP_IDLE, walkA: BLUE_UP_WALK_A, walkB: BLUE_UP_WALK_B },
      left: { idle: BLUE_LEFT_IDLE, walkA: BLUE_LEFT_WALK_A, walkB: BLUE_LEFT_WALK_B },
      right: { idle: BLUE_RIGHT_IDLE, walkA: BLUE_RIGHT_WALK_A, walkB: BLUE_RIGHT_WALK_B },
    },
  },
};

export function normalizeSpriteDirection(view: string): SpriteDirection {
  if (view === 'up' || view === 'left' || view === 'right' || view === 'down') return view;
  return 'down';
}

export function normalizeSpriteFrame(step: number): 'idle' | 'walkA' | 'walkB' {
  if (step > 0) return 'walkA';
  if (step < 0) return 'walkB';
  return 'idle';
}

/**
 * Desenha o sprite oficial V4.3 de Frisk ou Blue diretamente na grade de pixels lógica.
 * Os pés ficam rigorosamente alinhados em `bottom - 1` (zero flutuação ou afundamento).
 */
export function drawProtagonistSprite(
  ctx: CanvasRenderingContext2D,
  name: ProtagonistName,
  cx: number,
  bottom: number,
  view = 'down',
  step = 0
): boolean {
  const sheet = PROTAGONIST_SHEETS[name];
  if (!sheet) return false;
  const dir = normalizeSpriteDirection(view);
  const frameKey = normalizeSpriteFrame(step);
  const rows = sheet.frames[dir][frameKey];

  const halfW = Math.floor(sheet.width / 2);
  const left = Math.round(cx) - halfW;
  const top = Math.round(bottom) - sheet.height;

  // Sombra proporcional centralizada sob os pés (sempre ancorada ao chão!)
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  const shadowLeft = Math.round(cx) - Math.floor(sheet.shadowWidth / 2);
  ctx.fillRect(shadowLeft, Math.round(bottom) - 1, sheet.shadowWidth, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(shadowLeft + 1, Math.round(bottom) - 2, sheet.shadowWidth - 2, 1);

  // Movimento sutil de 1px do tronco/cabelo/orelhas exclusivamente durante a caminhada
  // (pés permanecem 100% firmes na altura do chão — idle 100% estável).
  const subtleLiftY = frameKey === 'idle' ? 0 : -1;
  const hairSplitY = name === 'blue' ? 11 : 10;
  const bodySplitY = sheet.height - 6;

  // Mescla trechos horizontais da mesma cor para máxima nitidez e performance
  for (let y = 0; y < sheet.height; y++) {
    const row = rows[y];
    const drawY =
      y < hairSplitY
        ? top + y + subtleLiftY
        : y < bodySplitY
        ? top + y + (name === 'blue' && frameKey !== 'idle' ? subtleLiftY : 0)
        : top + y;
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
      ctx.fillRect(left + x, drawY, runEnd - x, 1);
      x = runEnd;
    }
  }
  return true;
}
