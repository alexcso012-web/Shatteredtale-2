// Sprites oficiais atualizados de Frisk e Blue para exploração (overworld).
// Matrizes pixel-a-pixel completas em 4 direções (down, up, left, right) e 3 quadros
// (idle, walkA, walkB), fiéis às referências oficiais aprovadas para Shatteredtale.
//
// Frisk: 18 x 24 px (bob castanho quente sombreado, olhos fechados gentis e sorriso,
//        suéter azul-celeste com 2 listras magenta-roxa, shorts marrom com barra dobrada,
//        sapatos marrom-escuro).
// Blue:  22 x 26 px (cabelo azul royal espetado, orelhas brancas com interior rosa,
//        moletom azul aberto com zíper, camiseta branca, punhos/barra cinza,
//        shorts preto com listra lateral branca, cauda azul peluda, pantufas rosa).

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
  o: '#2c181d', // contorno escuro / olhos fechados / sorriso
  h: '#734029', // cabelo castanho base
  H: '#9c5b38', // brilho quente do cabelo
  d: '#4e271c', // sombra do cabelo / franja
  s: '#f8cc92', // pele pêssego
  S: '#df9e6e', // sombra da pele
  b: '#3b9be0', // suéter azul-celeste
  B: '#63b8f2', // brilho do suéter
  c: '#296ea8', // sombra / gola / punho / barra do suéter
  p: '#cc44d4', // listra magenta-roxa
  P: '#9c2da8', // sombra da listra magenta
  l: '#6d4d35', // shorts marrom
  L: '#8d6847', // barra dobrada do shorts
  n: '#493122', // sombra do shorts
  k: '#523228', // sapato marrom
  K: '#321c18', // sola / sombra do sapato
};

// -----------------------------------------------------------------------------
// FRISK — 18 x 24 px
// -----------------------------------------------------------------------------
const FRISK_DOWN_IDLE = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssoossssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBcbbbbbbccoo..',
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbbcbo.',
  '.obcpPPPPPPPPpcbo.',
  '.osoccccccccccoso.',
  '..ooollllllllooo..',
  '...olllonolllo....',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkkko..okkkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_DOWN_WALK_A = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssoossssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBcbbbbbbccoo..',
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.osocbbbbbbbbbcbo.',
  '.oo.cpPPPPPPPPcbo.',
  '....occcccccccoso.',
  '...oollllllllooo..',
  '...oLLLo..olllo...',
  '...osSso..oLLLo...',
  '..okkkko..osSso...',
  '..oKKKKo..okkkko..',
  '...oooo...oKKKKo..',
], 18, 24);

const FRISK_DOWN_WALK_B = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
  '..oHhhHHhhHHhhHo..',
  '.oHHhhHhhhhHhhHHo.',
  '.ohhhHhhhhhhHhhho.',
  'ohhhhdhddddhdhhhho',
  'ohhdhdsSssSsdhdhho',
  'ohhdssssssssssdhho',
  'ohhdsoossssoosdhho',
  'ohhdssssssssssdhho',
  '.ohdssssoossssdho.',
  '..oooSSSSSSSSooo..',
  '..ooBcbbbbbbccoo..',
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbcoso.',
  '.obcpPPPPPPPPc.oo.',
  '.osoccccccccco....',
  '..ooolllllllloo...',
  '...olllo..oLLLo...',
  '...oLLLo..osSso...',
  '...osSso..okkkko..',
  '..okkkko..oKKKKo..',
  '..oKKKKo...oooo...',
], 18, 24);

const FRISK_UP_IDLE = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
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
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbbcbo.',
  '.obcpPPPPPPPPpcbo.',
  '.osoccccccccccoso.',
  '..ooollllllllooo..',
  '...olllonolllo....',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkkko..okkkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

const FRISK_UP_WALK_A = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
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
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.osocbbbbbbbbbcbo.',
  '.oo.cpPPPPPPPPcbo.',
  '....occcccccccoso.',
  '...oollllllllooo..',
  '...oLLLo..olllo...',
  '...osSso..oLLLo...',
  '..okkkko..osSso...',
  '..oKKKKo..okkkko..',
  '...oooo...oKKKKo..',
], 18, 24);

const FRISK_UP_WALK_B = assertSpriteRows([
  '.....oooooooo.....',
  '...ooHHhhhhHHoo...',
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
  '.oBbBBBBBBBBbbBo..',
  '.obppppppppppppbo.',
  '.obcbbbbbbbbbcoso.',
  '.obcpPPPPPPPPc.oo.',
  '.osoccccccccco....',
  '..ooolllllllloo...',
  '...olllo..oLLLo...',
  '...oLLLo..osSso...',
  '...osSso..okkkko..',
  '..okkkko..oKKKKo..',
  '..oKKKKo...oooo...',
], 18, 24);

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
  '..oSSssodddddooo..',
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbBBoo....',
  '....obpPppPPbo....',
  '....obcbcbcbbo....',
  '....obpPppPPbo....',
  '....ocbosobcco....',
  '.....oolllloo.....',
  '.....ollllllo.....',
  '.....oLLLLLlo.....',
  '.....osSSSso......',
  '...ookkkkkooo.....',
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
  '..oSSssodddddooo..',
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbbBo.....',
  '...obpPppPPpbo....',
  '..obcbcbobcbcco...',
  '..osocpPppPPcoso..',
  '...oooccccccooo...',
  '....oolllllloo....',
  '...ollloonlllo....',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkko...okkkko..',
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
  '..oSSssodddddooo..',
  '...oooSSSddooo....',
  '.....oBBBBBoo.....',
  '....oBbbbbbBo.....',
  '....obpPppPPbo....',
  '....ocbbcbcbbo....',
  '....ocbpPppPso....',
  '.....occcccco.....',
  '.....oolllloo.....',
  '....olllo.olllo...',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkko...okkkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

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
  '..ooodddddossSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '....ooBBbbbbBo....',
  '....obPPppPpbo....',
  '....obcbcbcbbo....',
  '....obPPppPpbo....',
  '....occbosobco....',
  '.....oolllloo.....',
  '.....ollllllo.....',
  '.....olLLLLLo.....',
  '......osSSSso.....',
  '.....oookkkkkoo...',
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
  '..ooodddddossSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '.....oBbbbbbBo....',
  '....obpPPppPpbo...',
  '...occbcbobcbcbo..',
  '..osocPPppPpcoso..',
  '...oooccccccooo...',
  '....oolllllloo....',
  '....olllnoolllo...',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkko...okkkko..',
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
  '..ooodddddossSSo..',
  '....oooddSSSooo...',
  '.....ooBBBBBo.....',
  '.....oBbbbbbBo....',
  '....obPPppPpbo....',
  '....obbcbcbbco....',
  '....osPppPpbco....',
  '.....occcccco.....',
  '.....oolllloo.....',
  '...olllo.olllo....',
  '...oLLLo..oLLLo...',
  '...osSso..osSso...',
  '..okkko...okkkko..',
  '..oKKKKo..oKKKKo..',
], 18, 24);

// -----------------------------------------------------------------------------
// BLUE — 22 x 26 px
// (Orelhas brancas com interior rosa, cabelo azul espetado, moletom azul aberto
//  com zíper e cordões brancos, camiseta branca, barra/punhos cinza,
//  shorts preto com listras laterais brancas, cauda azul peluda, pantufas rosa!)
// -----------------------------------------------------------------------------
const BLUE_PALETTE: Record<string, string> = {
  o: '#181426', // contorno escuro / olhos
  h: '#246cd8', // cabelo / cauda azul base
  H: '#4898f2', // brilho do cabelo / cauda
  d: '#16469c', // sombra do cabelo / cauda
  e: '#f8f8fc', // orelha branca / camiseta / zíper / listra shorts / esclera
  E: '#cbd4e4', // sombra branca
  i: '#f6a0b4', // interior rosa da orelha
  I: '#d87892', // sombra rosa da orelha
  s: '#f8cfa6', // pele
  S: '#dfa178', // sombra da pele
  j: '#245cd4', // moletom azul base
  J: '#4888f0', // brilho do moletom / capuz
  n: '#153a90', // sombra do moletom
  w: '#9aa4b4', // barra / punho cinza
  W: '#6d7686', // sombra cinza
  k: '#22222a', // shorts preto
  K: '#3b3b48', // brilho shorts
  f: '#f49cb8', // pantufa rosa
  F: '#cc6b8c', // sola pantufa
  r: '#ffc8d8', // brilho pantufa
};

const BLUE_DOWN_IDLE = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeEo.ohHo.oEeo.....',
  '...oeiioHhhHoiieo.....',
  '...oEIihhhhhhiIEo.....',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdssSssSsdhHo....',
  '....odsssssssssdo.....',
  '....odEoosssoosEdo....',
  '....odsSSssSSssdo.....',
  '.....oSSssoossSo......',
  '.....ooJnoeeonJoo.....',
  '....oJJjnoeeonjJJo....',
  '...oJJjjneewenjjJJo...',
  '...oJjjjnjewenjnjJo...',
  '...ojjjjnjjwnjjnjjo...',
  '...oWjjjnjjwnjjjWWo...',
  '...osonjnjjwnjnjoso...',
  '....oowwwwwwwwwwoo.o..',
  '....oekkkko.okkkeoHo..',
  '....oekkKko.okKkeHho..',
  '....oekkkko.okkkdhdo..',
  '.....osSso...osSsooo..',
  '....orrrfo..ofrrro....',
  '....oFFFFo..oFFFFo....',
], 22, 26);

const BLUE_DOWN_WALK_A = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeEo.ohHo.oEeo.....',
  '...oeiioHhhHoiieo.....',
  '...oEIihhhhhhiIEo.....',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdssSssSsdhHo....',
  '....odsssssssssdo.....',
  '....odEoosssoosEdo....',
  '....odsSSssSSssdo.....',
  '.....oSSssoossSo......',
  '.....ooJnoeeonJoo.....',
  '....oJJjnoeeonjJJo....',
  '...oJJjjneewenjjJJo...',
  '...oJjjjnjewenjnjJo...',
  '...osnjjnjjwnjjnjjo...',
  '...oo.njnjjwnjjjWWo...',
  '.....onnnyywnjnjoso...',
  '....oowwwwwwwwwwoo.o..',
  '....oekkkko.okkkeoHo..',
  '....oekkKko.okKkeHho..',
  '....osSso...okkkdhdo..',
  '....orrffo...osSsooo..',
  '....oFFFFo..ofrrro....',
  '.....oooo...oFFFFo....',
], 22, 26);

const BLUE_DOWN_WALK_B = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeEo.ohHo.oEeo.....',
  '...oeiioHhhHoiieo.....',
  '...oEIihhhhhhiIEo.....',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdssSssSsdhHo....',
  '....odsssssssssdo.....',
  '....odEoosssoosEdo....',
  '....odsSSssSSssdo.....',
  '.....oSSssoossSo......',
  '.....ooJnoeeonJoo.....',
  '....oJJjnoeeonjJJo....',
  '...oJJjjneewenjjJJo...',
  '...oJjjjnjewenjnjJo...',
  '...ojjjjnjjwnjnjjso...',
  '...oWjjjnjjwnjno.oo...',
  '...osonjnjjwnnno..oo..',
  '....oowwwwwwwwwwooHo..',
  '....oekkkko.okkkeHho..',
  '....oekkKko.okKkdhdo..',
  '....oekkkko..osSsooo..',
  '.....osSso..ofrrro....',
  '....orrffo..oFFFFo....',
  '....oFFFFo...oooo.....',
], 22, 26);

const BLUE_UP_IDLE = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeeo.ohHo.oeeo.....',
  '...oeEEoHhhHoEEeo.....',
  '...oEehhhhhhheEo......',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdhhhhhhhdhHo....',
  '....odhhhdhhdhhdo.....',
  '....odddhhhhddhdo.....',
  '.....ooddddddoodo.....',
  '.....oooJJJJJooo......',
  '....ooJJJjjjJJJoo.....',
  '...oJJJjjjnnjjJJJo....',
  '...oJJjjjJnnJjjJJo....',
  '...oJjjjjnJJnjjjjJo...',
  '...ojjjjjnjjnjjjjjo...',
  '...oWjjjnnjjnnjjWWo...',
  '...osonnnjnnjnnjoso...',
  '....oowwwwwwwwHhoo....',
  '....oekkkko.oHhhHo....',
  '....oekkKko.oHhhdo....',
  '....oekkkko..oddo.....',
  '.....osSso...osSso....',
  '....offffo..offffo....',
  '....oFFFFo..oFFFFo....',
], 22, 26);

const BLUE_UP_WALK_A = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeeo.ohHo.oeeo.....',
  '...oeEEoHhhHoEEeo.....',
  '...oEehhhhhhheEo......',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdhhhhhhhdhHo....',
  '....odhhhdhhdhhdo.....',
  '....odddhhhhddhdo.....',
  '.....ooddddddoodo.....',
  '.....oooJJJJJooo......',
  '....ooJJJjjjJJJoo.....',
  '...oJJJjjjnnjjJJJo....',
  '...oJJjjjJnnJjjJJo....',
  '...oJjjjjnJJnjjjjJo...',
  '...osnjjnjjnjjjjjjo...',
  '...oo.nnjnnjnnjjWWo...',
  '.....onnnjnnjnnjoso...',
  '....oowwwwwwwwHhoo....',
  '....oekkkko.oHhhHo....',
  '....oekkKko.oHhhdo....',
  '....osSso...odddo.....',
  '....offffo...osSso....',
  '....oFFFFo..offffo....',
  '.....oooo...oFFFFo....',
], 22, 26);

const BLUE_UP_WALK_B = assertSpriteRows([
  '....oo...oo...oo......',
  '...oeeo.ohHo.oeeo.....',
  '...oeEEoHhhHoEEeo.....',
  '...oEehhhhhhheEo......',
  '....oHHhHHhhHHhHo.....',
  '...ohhhHhhhhHhhhho....',
  '....oHhdhhhhhdhHo.....',
  '...oHhdhhhhhhhdhHo....',
  '....odhhhdhhdhhdo.....',
  '....odddhhhhddhdo.....',
  '.....ooddddddoodo.....',
  '.....oooJJJJJooo......',
  '....ooJJJjjjJJJoo.....',
  '...oJJJjjjnnjjJJJo....',
  '...oJJjjjJnnJjjJJo....',
  '...oJjjjjnJJnjjjjJo...',
  '...ojjjjjnjjnjnjjso...',
  '...oWjjjnnjjnnno.oo...',
  '...osonnnjnnjno..oo...',
  '....oowwwwwwwwooHHo...',
  '....oekkkko.okHhhdo...',
  '....oekkKko.oHhhddo...',
  '....oekkkko..osSso....',
  '.....osSso..offffo....',
  '....offffo..oFFFFo....',
  '....oFFFFo...oooo.....',
], 22, 26);

// Perfil esquerdo: cauda azul peluda sai para trás (direita)!
const BLUE_LEFT_IDLE = assertSpriteRows([
  '........ooo...........',
  '.......oeiEo..........',
  '......oeIhHEo.........',
  '......oEihhhho........',
  '.....oHHhhHhhHoo......',
  '....ohhhHhhhhhHho.....',
  '.....odhhhhhHhdho.....',
  '....oSdsshhhHhdhho....',
  '....osssshhhhddho.....',
  '....oEosshhhhdhho.....',
  '....oossshhddhhdo.....',
  '.....oSSsodddooo......',
  '......oeojJJJJoo......',
  '......owojJJjjJJo.....',
  '......owojjjjnnJo.....',
  '......owojjJjjnjo.....',
  '......owojjjsnjo......',
  '......oWnjnnjjoo.oo...',
  '......owwwwwWWo.oHHo..',
  '......okkkeKKko.oHho..',
  '......okkkeKKkoohddo..',
  '......okkkeKKkooooo...',
  '.......osSSso.........',
  '.......osSSso.........',
  '.....oorrrffo.........',
  '.....oFFFFFFo.........',
], 22, 26);

const BLUE_LEFT_WALK_A = assertSpriteRows([
  '........ooo...........',
  '.......oeiEo..........',
  '......oeIhHEo.........',
  '......oEihhhho........',
  '.....oHHhhHhhHoo......',
  '....ohhhHhhhhhHho.....',
  '.....odhhhhhHhdho.....',
  '....oSdsshhhHhdhho....',
  '....osssshhhhddho.....',
  '....oEosshhhhdhho.....',
  '....oossshhddhhdo.....',
  '.....oSSsodddooo......',
  '......oeojJJJJoo......',
  '......owojJJjjJJo.....',
  '.....owojjjjjnnJo.....',
  '.....owojjJjjjnjo.....',
  '....osowjjsjjnjo.oo...',
  '.....oWnjnnjjjoooHHo..',
  '......owwwwwWWo.oHho..',
  '.....okkkeokKKkoohdo..',
  '.....okkke.okKkoooo...',
  '....osSso...osSso.....',
  '....osSso...osSso.....',
  '...orrffo...orrffo....',
  '...oFFFFo...oFFFFo....',
  '...oooooo...oooooo....',
], 22, 26);

const BLUE_LEFT_WALK_B = assertSpriteRows([
  '........ooo...........',
  '.......oeiEo..........',
  '......oeIhHEo.........',
  '......oEihhhho........',
  '.....oHHhhHhhHoo......',
  '....ohhhHhhhhhHho.....',
  '.....odhhhhhHhdho.....',
  '....oSdsshhhHhdhho....',
  '....osssshhhhddho.....',
  '....oEosshhhhdhho.....',
  '....oossshhddhhdo.....',
  '.....oSSsodddooo......',
  '......oeojJJJJoo......',
  '......owojJJjjJJo.....',
  '......owojjjjnnJo.....',
  '......owojjjJjnjo.....',
  '......owojjnnjso..oo..',
  '......oWnjnnjooo.oHHo.',
  '......owwwwwWWo..oHho.',
  '......okkeokkkkoohddo.',
  '.....okkke..okKkoooo..',
  '....osSso...osSso.....',
  '....osSso...osSso.....',
  '...orrffo...orrffo....',
  '...oFFFFo...oFFFFo....',
  '...oooooo...oooooo....',
], 22, 26);

// Perfil direito: cauda azul peluda sai para trás (esquerda)!
const BLUE_RIGHT_IDLE = assertSpriteRows([
  '...........ooo........',
  '..........oEieo.......',
  '.........oEHhIeo......',
  '........ohhhhiEo......',
  '......ooHhhHhhHHo.....',
  '.....ohHhhhhhHhhho....',
  '.....ohdhHhhhhhdo.....',
  '....ohhdhHhhhssdSo....',
  '.....ohddhhhhsssso....',
  '.....ohhdhhhhsoEso....',
  '.....odhhddhhssoso....',
  '......ooodddosSSo.....',
  '......ooJJJJjoeo......',
  '.....oJJjjJJjowo......',
  '.....oJnnjjjjowo......',
  '.....ojnjjJjjowo......',
  '......ojnsjjjowo......',
  '...oo.oojjnnjnWo......',
  '..oHHo.oWWwwwwwo......',
  '..oHho.okKKekkko......',
  '..oddoookKKekkko......',
  '...oooo.okKekkko......',
  '.........osSSso.......',
  '.........osSSso.......',
  '.........offrrroo.....',
  '.........oFFFFFFo.....',
], 22, 26);

const BLUE_RIGHT_WALK_A = assertSpriteRows([
  '...........ooo........',
  '..........oEieo.......',
  '.........oEHhIeo......',
  '........ohhhhiEo......',
  '......ooHhhHhhHHo.....',
  '.....ohHhhhhhHhhho....',
  '.....ohdhHhhhhhdo.....',
  '....ohhdhHhhhssdSo....',
  '.....ohddhhhhsssso....',
  '.....ohhdhhhhsoEso....',
  '.....odhhddhhssoso....',
  '......ooodddosSSo.....',
  '......ooJJJJjoeo......',
  '.....oJJjjJJjowo......',
  '.....oJnnjjjjjowo.....',
  '.....ojnjjjJjjowo.....',
  '...oo.ojnjjsjwoso.....',
  '..oHHooojjjnnjnWo.....',
  '..oHho.oWWwwwwwo......',
  '..oddoookKkoekkko.....',
  '...ooooookKko.ekkko...',
  '.....osSso...osSso....',
  '.....osSso...osSso....',
  '....offrro...offrro...',
  '....oFFFFo...oFFFFo...',
  '....oooooo...oooooo...',
], 22, 26);

const BLUE_RIGHT_WALK_B = assertSpriteRows([
  '...........ooo........',
  '..........oEieo.......',
  '.........oEHhIeo......',
  '........ohhhhiEo......',
  '......ooHhhHhhHHo.....',
  '.....ohHhhhhhHhhho....',
  '.....ohdhHhhhhhdo.....',
  '....ohhdhHhhhssdSo....',
  '.....ohddhhhhsssso....',
  '.....ohhdhhhhsoEso....',
  '.....odhhddhhssoso....',
  '......ooodddosSSo.....',
  '......ooJJJJjoeo......',
  '.....oJJjjJJjowo......',
  '.....oJnnjjjjowo......',
  '.....ojnjJjjjowo......',
  '..oo..osjnnjjowo......',
  '.oHHo.ooojnnjnWo......',
  '.oHho..oWWwwwwwo......',
  '.oddhoookkkkoekko.....',
  '..oooo.okKko..ekkko...',
  '.....osSso...osSso....',
  '.....osSso...osSso....',
  '....offrro...offrro...',
  '....oFFFFo...oFFFFo...',
  '....oooooo...oooooo...',
], 22, 26);

// Fix single typo 'y' in BLUE_DOWN_WALK_A row 18
const BLUE_DOWN_WALK_A_FIXED = assertSpriteRows(
  BLUE_DOWN_WALK_A.map((r) => r.replace(/y/g, 'j')),
  22,
  26
);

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
    width: 22,
    height: 26,
    shadowWidth: 14,
    palette: BLUE_PALETTE,
    frames: {
      down: { idle: BLUE_DOWN_IDLE, walkA: BLUE_DOWN_WALK_A_FIXED, walkB: BLUE_DOWN_WALK_B },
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
 * Desenha o sprite oficial atualizado de Frisk ou Blue diretamente na grade de pixels lógica.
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

  // Sombra proporcional centralizada sob os pés (sempre ancorada ao chão)
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  const shadowLeft = Math.round(cx) - Math.floor(sheet.shadowWidth / 2);
  ctx.fillRect(shadowLeft, Math.round(bottom) - 1, sheet.shadowWidth, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(shadowLeft + 1, Math.round(bottom) - 2, sheet.shadowWidth - 2, 1);

  const subtleLiftY = frameKey === 'idle' ? 0 : -1;
  const hairSplitY = name === 'blue' ? 11 : 10;
  const bodySplitY = sheet.height - 6;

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
