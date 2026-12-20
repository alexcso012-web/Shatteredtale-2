import { getStoryRouteTone, type StoryRouteTone } from './rules';
import type { DialogueLine, StoryFlags, TileType } from './types';

// =============================================================================
// SHATTEREDTALE V3.4 — MÓDULO CENTRAL DA EXPANSÃO E CORREÇÃO DE WATERFALL
// =============================================================================
// Funções puras, mapas lógicos e físicas testáveis sem DOM para os 7 conteúdos
// obrigatórios corrigidos:
//   1. Perseguição expandida da Undyne (5 segmentos jogáveis + perigos reais)
//   2. Casa da Undyne em Waterfall (Blook Acres, 6 zonas + 1ª visita Blue/Zack)
//   3. Câmara escondida atrás da cachoeira (mecanismo de 3 runas + segredo)
//   4. Labirinto real dos cogumelos luminosos (30x20, bifurcações, becos, escuro)
//   5. Travessia navegável real pelo rio (barco controlável, correnteza, POIs)
//   6. Encontro especial musical de Shyren (todos os 6 ACTs + consequências)
//   7. Blook Acres e Fazenda de Caracóis (corrida visual interativa em tempo real)
// =============================================================================

// =============================================================================
// 1. ENCONTRO ESPECIAL DE SHYREN (6 ACTs OBRIGATÓRIOS + RITMO + TENSÃO)
// =============================================================================
export interface ShyrenSpecialState {
  route: StoryRouteTone;
  confidence: number; // 0..100
  tension: number; // 0..100 (quanto menor, mais calmo o padrão musical)
  intensity: number; // 1..3 (intensidade sonora / ritmo)
  harmonyStreak: number;
  beatStep: number; // 0..3 compasso musical
  napstaJoined: boolean;
  mettatonMentioned: boolean;
  musicTalked: boolean;
  crowdCount: number;
  finished: boolean;
  outcome: 'none' | 'harmonized' | 'spared' | 'fled' | 'killed';
  lastFeedback: string;
}

export type ShyrenActId =
  | 'check'
  | 'listen'
  | 'compliment'
  | 'sing'
  | 'rhythm'
  | 'encourage'
  | 'talk_music';

export const SHYREN_REQUIRED_ACTS: readonly Exclude<ShyrenActId, 'check'>[] = [
  'listen',
  'compliment',
  'sing',
  'rhythm',
  'encourage',
  'talk_music',
] as const;

export function createShyrenSpecialState(flags: StoryFlags): ShyrenSpecialState {
  const route = getStoryRouteTone(flags);
  return {
    route,
    confidence: route === 'genocide' ? 0 : route === 'neutral' ? 15 : 20,
    tension: route === 'genocide' ? 95 : route === 'neutral' ? 58 : 45,
    intensity: route === 'genocide' ? 3 : 2,
    harmonyStreak: 0,
    beatStep: 0,
    napstaJoined: false,
    mettatonMentioned: false,
    musicTalked: false,
    crowdCount: 0,
    finished: false,
    outcome: 'none',
    lastFeedback:
      route === 'genocide'
        ? '* Shyren recua contra a parede úmida. O ar da gruta parece pesado demais para música.'
        : '* Shyren se esconde atrás de um cristal brilhante, cantarolando uma nota tímida.',
  };
}

export function applyShyrenSpecialAct(
  state: ShyrenSpecialState,
  actId: ShyrenActId
): { state: ShyrenSpecialState; lines: DialogueLine[]; canSpare: boolean } {
  const next: ShyrenSpecialState = { ...state };
  const lines: DialogueLine[] = [];

  if (state.route === 'genocide') {
    next.tension = Math.min(100, next.tension + 10);
    next.intensity = 3;
    next.lastFeedback = '* O silêncio sufoca qualquer melodia.';
    if (actId === 'check') {
      lines.push({
        text: '* SHYREN — ATK 9 DEF 5. Ela mal consegue segurar a própria voz diante do que você fez em Waterfall.',
        voice: 'narrator',
      });
    } else if (actId === 'listen') {
      next.outcome = 'fled';
      next.finished = true;
      lines.push({
        text: '* Você permanece em silêncio absoluto. Shyren estremece e desliza rapidamente para o fundo do lago escuro.',
        voice: 'narrator',
      });
    } else {
      lines.push({
        text: '* Sua tentativa não encontra eco aqui. Shyren cobre o rosto, assustada com a própria voz.',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...P-por favor... não chega mais perto..."',
        speaker: 'Shyren',
        voice: 'monster',
      });
    }
    return { state: next, lines, canSpare: next.finished };
  }

  switch (actId) {
    case 'check':
      lines.push({
        text: `* SHYREN — Confiança ${next.confidence}% | Tensão ${next.tension}%. Adora cantar perto dos cristais; Napstablook às vezes acompanha da margem.`,
        voice: 'narrator',
      });
      break;
    case 'listen':
      // Ouvir acalma bastante a tensão sem exigir nota imediata
      next.tension = Math.max(0, next.tension - 24);
      next.confidence = Math.min(100, next.confidence + 16);
      next.intensity = Math.max(1, next.intensity - 1);
      lines.push({
        text: '* Você fecha os olhos e apenas ouve o eco suave. Sem pressão, Shyren solta o ar e acerta uma frase inteira sem tremer.',
        voice: 'narrator',
      });
      next.lastFeedback = '* Shyren percebe que você está realmente escutando.';
      break;
    case 'compliment':
      // Elogiar aumenta confiança e destrava reação tímida
      next.confidence = Math.min(100, next.confidence + 22);
      next.tension = Math.max(0, next.tension - 12);
      next.crowdCount = Math.min(6, next.crowdCount + 1);
      lines.push({
        text: '* Você elogia o timbre cristalino dela. Shyren cora e até os cristais vibram mais macio!',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...E-eu? Achei que parecia só... água pingando numa lata..."',
        speaker: 'Shyren',
        voice: 'monster',
      });
      next.lastFeedback = '* Shyren sorri discretamente com o elogio.';
      break;
    case 'sing':
      // Cantar junto sobe forte se já ouviu/acalmou; senão gera um pequeno nervosismo
      if (next.confidence >= 30 || next.tension <= 45) {
        next.confidence = Math.min(100, next.confidence + 28);
        next.tension = Math.max(0, next.tension - 14);
        next.harmonyStreak += 2;
        next.beatStep = (next.beatStep + 1) % 4;
        next.crowdCount = Math.min(6, next.crowdCount + 2);
        if (next.harmonyStreak >= 2 && !next.napstaJoined) {
          next.napstaJoined = true;
          lines.push({
            text: '* Sua voz encontra a dela em segunda harmonia! Da margem, uma batida grave entra no tempo: Napstablook veio acompanhar!',
            voice: 'narrator',
          });
          lines.push({
            text: '* oh... desculpa se atrapalhei... achei que precisava de um baixo pra essa parte...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          });
        } else {
          lines.push({
            text: '* Você canta junto em tom suave! As ondas refletem notas turquesa por todo o teto.',
            voice: 'narrator',
          });
        }
        next.lastFeedback = '* O dueto ressoa limpo pelos cristais!';
      } else {
        next.confidence = Math.min(100, next.confidence + 10);
        next.tension = Math.min(100, next.tension + 10);
        lines.push({
          text: '* Você tenta cantar alto cedo demais e Shyren desafina assustada! Tente ouvir ou elogiar antes.',
          voice: 'narrator',
        });
        next.lastFeedback = '* Ela ainda está tímida para um dueto.';
      }
      break;
    case 'rhythm':
      // Acompanhar o ritmo avança o compasso e reduz drasticamente a intensidade hostil
      next.beatStep = (next.beatStep + 1) % 4;
      next.harmonyStreak += 1;
      next.confidence = Math.min(100, next.confidence + 20);
      next.tension = Math.max(0, next.tension - 18);
      next.intensity = next.tension <= 30 ? 1 : 2;
      lines.push({
        text: `* Você acompanha o compasso (${next.beatStep + 1}/4) batendo de leve no joelho. As notas de Shyren ficam redondas e fáceis de acompanhar!`,
        voice: 'narrator',
      });
      next.lastFeedback = `* Compasso alinhado (${next.beatStep + 1}/4)!`;
      break;
    case 'encourage':
      // Incentivar dá salto de confiança e baixa tensão moderadamente
      next.confidence = Math.min(100, next.confidence + 24);
      next.tension = Math.max(0, next.tension - 10);
      next.crowdCount = Math.min(6, next.crowdCount + 1);
      lines.push({
        text: '* Você diz que um palco pequeno não torna uma voz pequena — que até Aaron está aplaudindo nas sombras!',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...O-obrigada! Vou tentar não me esconder tanto atrás da pedra!"',
        speaker: 'Shyren',
        voice: 'monster',
      });
      next.lastFeedback = '* Shyren ergue o queixo, mais segura!';
      break;
    case 'talk_music':
      // Conversar sobre música destrava conexão direta com Napstablook e Mettaton
      next.musicTalked = true;
      next.mettatonMentioned = true;
      next.confidence = Math.min(100, next.confidence + 18);
      next.tension = Math.max(0, next.tension - 16);
      lines.push({
        text: '* Você conversa sobre melodias calmas e sobre os shows brilhantes de Mettaton em Hotland.',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...M-Mettaton...? Eu assistia aos ensaios com o Napstablook... talvez um dia eu divida um palco com alguém sem tremer."',
        speaker: 'Shyren',
        voice: 'monster',
      });
      next.lastFeedback = '* Vocês descobriram um gosto musical em comum (Napstablook & Mettaton)!';
      break;
  }

  const canSpare = next.confidence >= 80;
  if (canSpare && (!next.finished || (actId === 'sing' && next.outcome === 'spared'))) {
    next.finished = true;
    next.outcome = next.napstaJoined || next.harmonyStreak >= 2 ? 'harmonized' : 'spared';
    next.intensity = 1;
    next.lastFeedback = '* O mini recital de Shyren brilha por toda a caverna!';
  }
  return { state: next, lines, canSpare };
}

export function shouldFilterShyrenFromRandomPool(flags: StoryFlags): boolean {
  if (flags.wfShyrenSpecialDone) return true;
  const o = flags.wfShyrenOutcome;
  return o === 'harmonized' || o === 'spared' || o === 'killed';
}

// =============================================================================
// 2. TRAVESSIA NAVEGÁVEL PELO RIO SUBTERRÂNEO (FÍSICA REAL DE BARCO)
// =============================================================================
export const RIVER_MAP_W = 30;
export const RIVER_MAP_H = 20;

export interface RiverObstacle {
  id: string;
  kind: 'rock' | 'log';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RiverPoi {
  id: 'islet' | 'echo' | 'cove';
  label: string;
  x: number;
  y: number;
  radius: number;
  flag: 'wfRiverPoiIslet' | 'wfRiverPoiEcho' | 'wfRiverPoiCove';
}

export const RIVER_WATER_BOUNDS = {
  minX: 32,
  maxX: 436,
  minY: 34,
  maxY: 228,
} as const;

export const RIVER_PIER_DOCK = {
  x: 196,
  y: 214,
  w: 88,
  h: 22,
} as const;

export const RIVER_OBSTACLES: readonly RiverObstacle[] = [
  // Pedras e troncos reais criando canal calmo a oeste, corredeira central e enseada leste
  { id: 'rock_w1', kind: 'rock', x: 118, y: 120, w: 26, h: 22 },
  { id: 'log_w2', kind: 'log', x: 76, y: 170, w: 38, h: 14 },
  { id: 'rock_c1', kind: 'rock', x: 204, y: 146, w: 24, h: 20 },
  { id: 'log_c2', kind: 'log', x: 256, y: 108, w: 38, h: 14 },
  { id: 'rock_c3', kind: 'rock', x: 162, y: 74, w: 26, h: 20 },
  { id: 'rock_e1', kind: 'rock', x: 322, y: 162, w: 26, h: 22 },
  { id: 'rock_e2', kind: 'rock', x: 334, y: 80, w: 24, h: 20 },
  { id: 'log_n1', kind: 'log', x: 262, y: 54, w: 32, h: 14 },
] as const;

export const RIVER_POIS: readonly RiverPoi[] = [
  { id: 'islet', label: 'Ilhota Antiga', x: 64, y: 92, radius: 26, flag: 'wfRiverPoiIslet' },
  { id: 'echo', label: 'Arco do Eco', x: 228, y: 52, radius: 26, flag: 'wfRiverPoiEcho' },
  { id: 'cove', label: 'Enseada Cristalina', x: 396, y: 76, radius: 30, flag: 'wfRiverPoiCove' },
] as const;

export interface RiverBoatState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hitCooldown: number;
  hitsTaken: number;
  distanceTraveled: number;
  facingX: number;
  facingY: number;
}

export function createRiverBoatState(): RiverBoatState {
  return {
    active: true,
    x: 232,
    y: 212,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    hitCooldown: 0,
    hitsTaken: 0,
    distanceTraveled: 0,
    facingX: 0,
    facingY: -1,
  };
}

/** Vetor de correnteza do rio (forte no canal central, suave a oeste, puxa p/ fora na enseada leste). */
export function getRiverCurrentAt(x: number, y: number): { cx: number; cy: number; rapids: boolean } {
  if (x >= 170 && x <= 290 && y >= 55 && y <= 190) {
    // Corredeira central mais forte rumo ao sudoeste/sul
    return { cx: -22, cy: 14, rapids: true };
  }
  if (x > 330) {
    // Enseada leste exige remar contra leve refluxo
    return { cx: -14, cy: 8, rapids: false };
  }
  // Canal oeste calmo com leve deriva sul
  return { cx: 6, cy: 6, rapids: false };
}

export function stepRiverBoat(
  boat: RiverBoatState,
  inputX: number,
  inputY: number,
  dt: number
): {
  boat: RiverBoatState;
  hitObstacle: RiverObstacle | null;
  discoveredPoi: RiverPoi | null;
  atPierDock: boolean;
} {
  const next: RiverBoatState = { ...boat };
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  if (next.hitCooldown > 0) next.hitCooldown = Math.max(0, next.hitCooldown - clampedDt);

  const cur = getRiverCurrentAt(next.x, next.y);
  const thrust = 92;
  next.vx = (next.vx + inputX * thrust * clampedDt) * 0.90 + cur.cx * clampedDt * 1.4;
  next.vy = (next.vy + inputY * thrust * clampedDt) * 0.90 + cur.cy * clampedDt * 1.4;

  // Limite máximo de velocidade
  const spd = Math.hypot(next.vx, next.vy);
  const maxSpd = 88;
  if (spd > maxSpd) {
    next.vx = (next.vx / spd) * maxSpd;
    next.vy = (next.vy / spd) * maxSpd;
  }

  if (Math.hypot(inputX, inputY) > 0.1) {
    next.facingX = inputX;
    next.facingY = inputY;
    next.angle = Math.atan2(inputY, inputX);
  }

  const prevX = next.x;
  const prevY = next.y;
  let tryX = Math.max(RIVER_WATER_BOUNDS.minX, Math.min(RIVER_WATER_BOUNDS.maxX, next.x + next.vx * clampedDt));
  let tryY = Math.max(RIVER_WATER_BOUNDS.minY, Math.min(RIVER_WATER_BOUNDS.maxY, next.y + next.vy * clampedDt));

  let hitObstacle: RiverObstacle | null = null;
  const half = 9;
  for (const obs of RIVER_OBSTACLES) {
    const overlap =
      tryX + half > obs.x &&
      tryX - half < obs.x + obs.w &&
      tryY + half > obs.y &&
      tryY - half < obs.y + obs.h;
    if (overlap) {
      hitObstacle = obs;
      // Empurra suavemente para fora da rocha/tronco com pequeno rebote
      const ocx = obs.x + obs.w / 2;
      const ocy = obs.y + obs.h / 2;
      const nx = tryX - ocx;
      const ny = tryY - ocy;
      if (Math.abs(nx) / (obs.w / 2) > Math.abs(ny) / (obs.h / 2)) {
        tryX = nx >= 0 ? obs.x + obs.w + half + 1 : obs.x - half - 1;
        next.vx = nx >= 0 ? 30 : -30;
      } else {
        tryY = ny >= 0 ? obs.y + obs.h + half + 1 : obs.y - half - 1;
        next.vy = ny >= 0 ? 30 : -30;
      }
      if (next.hitCooldown <= 0) {
        next.hitsTaken += 1;
        next.hitCooldown = 0.65;
      }
      break;
    }
  }

  next.x = Math.max(RIVER_WATER_BOUNDS.minX, Math.min(RIVER_WATER_BOUNDS.maxX, tryX));
  next.y = Math.max(RIVER_WATER_BOUNDS.minY, Math.min(RIVER_WATER_BOUNDS.maxY, tryY));
  next.distanceTraveled += Math.hypot(next.x - prevX, next.y - prevY);

  let discoveredPoi: RiverPoi | null = null;
  for (const poi of RIVER_POIS) {
    if (Math.hypot(next.x - poi.x, next.y - poi.y) <= poi.radius) {
      discoveredPoi = poi;
      break;
    }
  }

  const atPierDock =
    next.x >= RIVER_PIER_DOCK.x &&
    next.x <= RIVER_PIER_DOCK.x + RIVER_PIER_DOCK.w &&
    next.y >= RIVER_PIER_DOCK.y &&
    next.y <= RIVER_PIER_DOCK.y + RIVER_PIER_DOCK.h + 18;

  return { boat: next, hitObstacle, discoveredPoi, atPierDock };
}

export const RIVER_LANES = [
  { id: 0, name: 'Canal Oeste (calmo)', desc: 'Águas tranquilas, ótimo para apreciar a ilhota antiga.' },
  { id: 1, name: 'Corrente Central (rápida)', desc: 'Mais veloz, com troncos flutuantes e espuma.' },
  { id: 2, name: 'Enseada Leste (escondida)', desc: 'Passa sob arco de cristais onde algo cintila na água.' },
] as const;

export function getRiverCrossingOutcome(flags: StoryFlags, lane: number): {
  laneName: string;
  foundSecret: boolean;
  message: string;
} {
  const tone = getStoryRouteTone(flags);
  const info = RIVER_LANES[Math.max(0, Math.min(2, lane))];
  if (tone === 'genocide') {
    return {
      laneName: info.name,
      foundSecret: lane === 2 && !flags.wfRiverSecretFound,
      message:
        lane === 2
          ? '* A balsa raspa nas pedras da enseada vazia. Só restou uma pérola fria esquecida entre o musgo.'
          : '* O rio corre silencioso e escuro. Nenhum peixe ou vagalume acompanha a balsa hoje.',
    };
  }
  if (lane === 2) {
    return {
      laneName: info.name,
      foundSecret: true,
      message: '* Você rema contra a correnteza suave até a enseada sob os cristais! Um brilho suave repousa na margem rasa.',
    };
  }
  if (lane === 1) {
    return {
      laneName: info.name,
      foundSecret: false,
      message: '* A corrente central embala a balsa rápido entre pedras e espuma azulada! Emoção pura!',
    };
  }
  return {
    laneName: info.name,
    foundSecret: false,
    message: '* O canal oeste desliza devagar sob raízes iluminadas. Pequenos vagalumes flutuam junto ao remo.',
  };
}

// =============================================================================
// 3. LABIRINTO REAL DOS COGUMELOS LUMINOSOS (30x20, BIFURCAÇÕES, BECOS, ESCURO)
// =============================================================================
// '#' = parede sólida (22)
// '.' = chão caminhável (21)
// '=' = passarela de madeira (25)
// '~' = poça bioluminescente / junco (26)
// 'E' = entrada oeste (21)
// 'X' = saída nordeste para Vila Temmie (21) — NÃO alinhada com a entrada!
// 'S' = alcova secreta (27)
//
// Topologia verificada via BFS em analyzeMazeGraph():
//  - >= 4 bifurcações reais (grau >= 3)
//  - >= 2 becos sem saída reais
//  - >= 3 caminhos distintos de E até X
//  - Zero atalho reto horizontal de E para X
export const MUSHROOM_MAZE_W = 30;
export const MUSHROOM_MAZE_H = 20;

const RAW_MAZE_ROWS: readonly string[] = [
  '#######################XX#####', // 0  (saída em x=23,24)
  '####.######...#########..#####', // 1
  '###...####..#...#######..#####', // 2
  '###.#.###..####...#####..##S##', // 3  (alcova secreta em x=27,y=3!)
  '###.#.....#######..####..##.##', // 4
  '###.#####.###...##.......##.##', // 5
  '###.#####.###.#.######.####.##', // 6
  '#...##....###.#...####.####.##', // 7
  '#.####.##.###.###.####.####.##', // 8
  '#.####.##.....###......##...##', // 9
  'E.####.######.###.######..#.##', // 10 (entrada em x=0,y=10..11)
  'E......######.....##.....##.##', // 11
  '#####.##.####.###.##.###.##.##', // 12
  '###...##.####.###.##.###....##', // 13
  '###.####......###.##.######.##', // 14
  '###.####.###.####.##.######.##', // 15
  '##..####.###......##........##', // 16
  '##.#####.##########..######.##', // 17
  '##...................######.##', // 18
  '##############################', // 19
];

export function buildMushroomMazeGrid(): TileType[][] {
  return RAW_MAZE_ROWS.map((row) =>
    row.split('').map((ch): TileType => {
      if (ch === '#') return 22;
      if (ch === 'S') return 27;
      if (ch === 'E' || ch === 'X') return 21;
      return 21;
    })
  );
}

export interface MazeMushroomDef {
  bit: number;
  x: number;
  y: number;
  mode: 'toggle' | 'pulse' | 'steady';
  color: string;
}

export const MAZE_MUSHROOMS: readonly MazeMushroomDef[] = [
  { bit: 0, x: 48, y: 120, mode: 'toggle', color: '#45f7e8' },   // Norte-oeste (chave!)
  { bit: 1, x: 96, y: 176, mode: 'pulse', color: '#78aaff' },   // Centro-oeste
  { bit: 2, x: 208, y: 176, mode: 'toggle', color: '#45f7e8' },  // Centro (chave!)
  { bit: 3, x: 192, y: 288, mode: 'pulse', color: '#8effb3' },   // Sul
  { bit: 4, x: 352, y: 80, mode: 'toggle', color: '#45f7e8' },   // Leste-norte (chave!)
  { bit: 5, x: 384, y: 256, mode: 'pulse', color: '#b58eff' },   // Leste-sul
] as const;

export const MAZE_KEY_BITS = (1 << 0) | (1 << 2) | (1 << 4);
export const MAZE_ALL_BITS = (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3) | (1 << 4) | (1 << 5);

export function toggleMazeMushroom(currentMask: number, bitIndex: number): {
  mask: number;
  pathRevealed: boolean;
  fullyLit: boolean;
  litCount: number;
} {
  const bit = 1 << Math.max(0, Math.min(5, bitIndex));
  const mask = currentMask ^ bit;
  let litCount = 0;
  for (let i = 0; i < 6; i++) if (mask & (1 << i)) litCount++;
  const pathRevealed = (mask & MAZE_KEY_BITS) === MAZE_KEY_BITS;
  const fullyLit = (mask & MAZE_ALL_BITS) === MAZE_ALL_BITS;
  return { mask, pathRevealed, fullyLit, litCount };
}

/** Analisador BFS real da topologia do labirinto (usado por testes automatizados). */
export function analyzeMazeGraph() {
  const walkable = (x: number, y: number) =>
    y >= 0 && y < MUSHROOM_MAZE_H && x >= 0 && x < MUSHROOM_MAZE_W && RAW_MAZE_ROWS[y][x] !== '#';
  const entry = { x: 0, y: 10 };
  const exit = { x: 23, y: 0 };
  const secret = { x: 27, y: 3 };
  const visited = new Set<string>();
  const q: Array<{ x: number; y: number }> = [entry];
  visited.add(`${entry.x},${entry.y}`);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length > 0) {
    const cur = q.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const k = `${nx},${ny}`;
      if (walkable(nx, ny) && !visited.has(k)) {
        visited.add(k);
        q.push({ x: nx, y: ny });
      }
    }
  }
  let bifurcations = 0;
  let deadEnds = 0;
  for (const key of visited) {
    const [x, y] = key.split(',').map(Number);
    let deg = 0;
    for (const [dx, dy] of dirs) {
      if (walkable(x + dx, y + dy)) deg++;
    }
    if (deg >= 3) bifurcations++;
    const isSpecial =
      (x === 0 && (y === 10 || y === 11)) ||
      (y === 0 && (x === 23 || x === 24)) ||
      (x === secret.x && y === secret.y);
    if (deg === 1 && !isSpecial) deadEnds++;
  }
  // Verificar que não existe linha reta horizontal de entrada até saída
  let straightLineClear = true;
  for (let x = 0; x < MUSHROOM_MAZE_W; x++) {
    if (!walkable(x, 10)) {
      straightLineClear = false;
      break;
    }
  }
  // Verificar pelo menos 3 caminhos independentes (bloqueando nós intermediários distintos)
  const canReach = (blocked: Set<string>) => {
    const seen = new Set<string>([`${entry.x},${entry.y}`]);
    const qq: Array<{ x: number; y: number }> = [entry];
    while (qq.length > 0) {
      const c = qq.shift()!;
      if (c.x === exit.x && c.y === exit.y) return true;
      for (const [dx, dy] of dirs) {
        const nx = c.x + dx;
        const ny = c.y + dy;
        const k = `${nx},${ny}`;
        if (walkable(nx, ny) && !blocked.has(k) && !seen.has(k)) {
          seen.add(k);
          qq.push({ x: nx, y: ny });
        }
      }
    }
    return false;
  };
  const altPath1 = canReach(new Set(['6,10'])); // bloqueia caminho centro/sul, exige norte
  const altPath2 = canReach(new Set(['12,5', '17,5'])); // bloqueia arco norte superior
  const altPath3 = canReach(new Set(['12,11', '18,11'])); // bloqueia corredor central
  return {
    reachableCount: visited.size,
    exitReachable: visited.has(`${exit.x},${exit.y}`),
    secretReachable: visited.has(`${secret.x},${secret.y}`),
    entryExitMisaligned: entry.y !== exit.y && entry.x !== exit.x,
    straightLineClear,
    bifurcations,
    deadEnds,
    distinctPathsCount: (altPath1 ? 1 : 0) + (altPath2 ? 1 : 0) + (altPath3 ? 1 : 0),
  };
}

// =============================================================================
// 4. PERSEGUIÇÃO DA UNDYNE (5 SEGMENTOS: PERIGOS DINÂMICOS E PLATAFORMAS)
// =============================================================================
export interface ChaseSpearZone {
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  phase: number;
  warnWindow: number;
  strikeWindow: number;
}

export interface UnstablePlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  phase: number;
}

export const CHASE_SPEAR_ZONES: Record<string, readonly ChaseSpearZone[]> = {
  waterfall_chase_crystals: [
    { x: 112, y: 96, w: 32, h: 64, period: 2.6, phase: 0.0, warnWindow: 0.7, strikeWindow: 0.55 },
    { x: 208, y: 96, w: 32, h: 64, period: 2.6, phase: 0.9, warnWindow: 0.7, strikeWindow: 0.55 },
    { x: 304, y: 96, w: 32, h: 64, period: 2.4, phase: 1.7, warnWindow: 0.65, strikeWindow: 0.5 },
  ],
  waterfall_chase_bridge: [
    { x: 96, y: 100, w: 28, h: 52, period: 2.3, phase: 0.0, warnWindow: 0.6, strikeWindow: 0.5 },
    { x: 184, y: 100, w: 28, h: 52, period: 2.2, phase: 0.8, warnWindow: 0.6, strikeWindow: 0.5 },
    { x: 272, y: 100, w: 28, h: 52, period: 2.1, phase: 1.4, warnWindow: 0.58, strikeWindow: 0.48 },
    { x: 356, y: 100, w: 28, h: 52, period: 2.0, phase: 0.3, warnWindow: 0.55, strikeWindow: 0.48 },
  ],
  waterfall_chase_ravine: [
    { x: 148, y: 100, w: 34, h: 56, period: 2.4, phase: 0.4, warnWindow: 0.65, strikeWindow: 0.52 },
    { x: 284, y: 100, w: 34, h: 56, period: 2.1, phase: 1.3, warnWindow: 0.6, strikeWindow: 0.5 },
  ],
};

export const CHASE_UNSTABLE_PLATFORMS: readonly UnstablePlatform[] = [
  { x: 128, y: 112, w: 48, h: 32, period: 3.6, phase: 0.0 },
  { x: 208, y: 112, w: 48, h: 32, period: 3.6, phase: 1.6 },
  { x: 288, y: 112, w: 48, h: 32, period: 3.4, phase: 0.8 },
] as const;

export function getSpearZonePhase(
  zone: ChaseSpearZone,
  time: number,
  genocide: boolean
): 'idle' | 'warn' | 'strike' {
  const speed = genocide ? 1.25 : 1.0;
  const p = ((time * speed + zone.phase) % zone.period + zone.period) % zone.period;
  if (p < zone.warnWindow) return 'warn';
  if (p < zone.warnWindow + zone.strikeWindow) return 'strike';
  return 'idle';
}

export function getPlatformState(
  plat: UnstablePlatform,
  time: number,
  genocide: boolean
): 'solid' | 'shaking' | 'gone' {
  const speed = genocide ? 1.2 : 1.0;
  const p = ((time * speed + plat.phase) % plat.period + plat.period) % plat.period;
  if (p < plat.period * 0.48) return 'solid';
  if (p < plat.period * 0.72) return 'shaking';
  return 'gone';
}

// =============================================================================
// 5. MECANISMO ANTIGO DA CÂMARA ESCONDIDA ATRÁS DA CACHOEIRA
// =============================================================================
export function isSecretChamberPuzzleComplete(flags: StoryFlags): boolean {
  return Boolean(flags.wfSecretSwitch1 && flags.wfSecretSwitch2 && flags.wfSecretSwitch3);
}

// =============================================================================
// 6. ARQUIVO DAS INSCRIÇÕES ANTIGAS (6 FRAGMENTOS)
// =============================================================================
export function countBits(mask: number): number {
  let n = 0;
  let v = mask | 0;
  while (v > 0) {
    n += v & 1;
    v >>= 1;
  }
  return n;
}

export const ANCIENT_INSCRIPTION_BITS = {
  war: 0,
  delta: 1,
  history: 2,
  barrier: 3,
  before: 4,
  aftermath: 5,
} as const;

export function countInscriptionsRead(flags: StoryFlags): number {
  return countBits(Number(flags.wfInscriptionsReadMask ?? 0));
}

// =============================================================================
// 7. CORRIDA VISUAL INTERATIVA DE CARACÓIS (MINIJOGO EM TEMPO REAL)
// =============================================================================
export type SnailLaneChoice = 'steady' | 'cheer' | 'sprint';

export interface SnailRunner {
  name: string;
  color: string;
  shellColor: string;
  progress: number; // 0..100
  speed: number;
  tuckedTimer: number; // >0 = recolhido na concha
  isPlayer: boolean;
}

export interface SnailRaceState {
  phase: 'countdown' | 'running' | 'finished';
  countdown: number;
  elapsed: number;
  runners: [SnailRunner, SnailRunner, SnailRunner];
  cheerCooldown: number;
  cheerCount: number;
  overpushCount: number;
  winnerIdx: number;
  playerWon: boolean;
  goldReward: number;
  resultMessage: string;
}

export function createSnailRaceState(): SnailRaceState {
  return {
    phase: 'countdown',
    countdown: 2.2,
    elapsed: 0,
    runners: [
      { name: 'Tropeço', color: '#ff8a8a', shellColor: '#b33939', progress: 0, speed: 12.2, tuckedTimer: 0, isPlayer: false },
      { name: 'Relâmpago', color: '#78e8ff', shellColor: '#226b9a', progress: 0, speed: 11.4, tuckedTimer: 0, isPlayer: true },
      { name: 'Musgo', color: '#95ff9e', shellColor: '#2f7a38', progress: 0, speed: 12.0, tuckedTimer: 0, isPlayer: false },
    ],
    cheerCooldown: 0,
    cheerCount: 0,
    overpushCount: 0,
    winnerIdx: -1,
    playerWon: false,
    goldReward: 0,
    resultMessage: '',
  };
}

export function applySnailRaceCheer(
  race: SnailRaceState,
  kind: 'gentle' | 'push'
): SnailRaceState {
  if (race.phase !== 'running' || race.cheerCooldown > 0) return race;
  const runners = race.runners.map((r) => ({ ...r })) as [SnailRunner, SnailRunner, SnailRunner];
  const p = runners[1];
  if (kind === 'gentle') {
    p.progress = Math.min(100, p.progress + 5.8);
    p.tuckedTimer = 0;
    return {
      ...race,
      runners,
      cheerCount: race.cheerCount + 1,
      cheerCooldown: 0.35,
    };
  }
  // Acelerar demais assusta o caracol depois de abusar
  const overpush = race.overpushCount + 1;
  if (overpush % 3 === 0) {
    p.tuckedTimer = 1.05;
  } else {
    p.progress = Math.min(100, p.progress + 8.4);
  }
  return {
    ...race,
    runners,
    overpushCount: overpush,
    cheerCooldown: 0.35,
  };
}

export function stepSnailRace(
  race: SnailRaceState,
  dt: number,
  previousWins: number
): SnailRaceState {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  if (race.phase === 'finished') return race;
  if (race.phase === 'countdown') {
    const nextCd = race.countdown - clampedDt;
    if (nextCd <= 0) {
      return { ...race, phase: 'running', countdown: 0 };
    }
    return { ...race, countdown: nextCd };
  }

  const elapsed = race.elapsed + clampedDt;
  const cheerCooldown = Math.max(0, race.cheerCooldown - clampedDt);
  const runners = race.runners.map((r, idx) => {
    const next = { ...r };
    if (next.tuckedTimer > 0) {
      next.tuckedTimer = Math.max(0, next.tuckedTimer - clampedDt);
      return next;
    }
    const wave = 1 + Math.sin(elapsed * (idx + 1.8) + idx * 2.1) * 0.16;
    next.progress = Math.min(100, next.progress + next.speed * wave * clampedDt);
    return next;
  }) as [SnailRunner, SnailRunner, SnailRunner];

  const winnerIdx = runners.findIndex((r) => r.progress >= 100);
  if (winnerIdx >= 0) {
    const playerWon = winnerIdx === 1;
    const goldReward = playerWon ? (previousWins === 0 ? 25 : 15) : 5;
    const winnerName = runners[winnerIdx].name;
    return {
      ...race,
      phase: 'finished',
      elapsed,
      cheerCooldown,
      runners,
      winnerIdx,
      playerWon,
      goldReward,
      resultMessage: playerWon
        ? `* Vitória de ${winnerName} em ${elapsed.toFixed(1)}s! (+${goldReward}G${previousWins === 0 ? ' + Pedaço de Torta de Caracol!' : ''})`
        : `* ${winnerName} cruzou primeiro (${elapsed.toFixed(1)}s)! Mas seu caracol levou ${goldReward}G de consolação!`,
    };
  }

  return { ...race, elapsed, cheerCooldown, runners };
}

export function resolveSnailRace(choice: SnailLaneChoice, previousWins: number): {
  won: boolean;
  timeSeconds: number;
  goldReward: number;
  message: string;
} {
  const won = choice === 'cheer' || (choice === 'steady' && previousWins >= 1);
  if (won) {
    return {
      won: true,
      timeSeconds: choice === 'cheer' ? 14.2 : 15.8,
      goldReward: previousWins === 0 ? 25 : 15,
      message:
        choice === 'cheer'
          ? '* Sua torcida suave motiva o caracol! Ele desliza com elegância e cruza a linha primeiro! (+Ouro)'
          : '* Ritmo constante vence a pressa! Seu caracol cruza a faixa de musgo na liderança! (+Ouro)',
    };
  }
  if (choice === 'sprint') {
    return {
      won: false,
      timeSeconds: 19.4,
      goldReward: 5,
      message: '* Você gritou "VAI RÁPIDO!" — o caracol se assustou e recolheu na concha por dois segundos. Mas valeu a risada! (+5G de consolação)',
    };
  }
  return {
    won: false,
    timeSeconds: 16.9,
    goldReward: 8,
    message: '* Por um fio de antena! Ele chegou em segundo lugar, bem satisfeito com o alface de prêmio. (+8G)',
  };
}

// =============================================================================
// 9. MEMÓRIAS DAS FLORES ECOANTES
// =============================================================================
export function countEchoMemoriesRead(flags: StoryFlags): number {
  return countBits(Number(flags.wfEchoMemoriesReadMask ?? 0));
}

// =============================================================================
// 10 & 11. CONDIÇÕES DE ROTA & CASA DE UNDYNE EM WATERFALL (BLOOK ACRES)
// =============================================================================
export function isWaterfallGenocide(flags: StoryFlags): boolean {
  return getStoryRouteTone(flags) === 'genocide';
}

export function isBlookAcresEvacuated(flags: StoryFlags): boolean {
  return isWaterfallGenocide(flags) || flags.undyneOutcome === 'killed';
}

export function isUndyneHouseUnlocked(flags: StoryFlags): boolean {
  const tone = getStoryRouteTone(flags);
  if (tone === 'genocide') return false;
  if (flags.undyneOutcome !== 'spared' || !flags.undyneBossDone) return false;
  if (flags.zackOutcome === 'killed') return false;
  if (tone === 'pacifist') return true;
  return Boolean(
    flags.wfUndyneHouseUnlocked ||
      (flags.kidCliffSaved && flags.killsCount === 0) ||
      (flags.blueUndyneBond >= 2 && flags.killsCount <= 1)
  );
}

export function canStartUndyneHouseFirstVisit(flags: StoryFlags): boolean {
  return isUndyneHouseUnlocked(flags) && !flags.wfUndyneHouseVisited;
}

export function isUndyneHousePostVisitBlueZackPresent(flags: StoryFlags): boolean {
  return isUndyneHouseUnlocked(flags) && Boolean(flags.wfUndyneHouseVisited) && !isWaterfallGenocide(flags);
}

export function computeUndyneHouseBondDelta(
  flags: StoryFlags,
  outcome: StoryFlags['wfUndyneHouseOutcome']
): number {
  if (flags.wfUndyneHouseBondGranted) return 0;
  if (!isUndyneHouseUnlocked(flags)) return 0;
  if (outcome === 'surprising_feast' || outcome === 'blue_saved_dinner') return 1;
  return 1;
}

export function getWaterfallV34StatusSummary(flags: StoryFlags) {
  return {
    route: getStoryRouteTone(flags),
    shyrenSpecialDone: Boolean(flags.wfShyrenSpecialDone),
    shyrenOutcome: flags.wfShyrenOutcome ?? 'none',
    riverCrossed: Boolean(flags.wfRiverCrossed),
    riverSecretFound: Boolean(flags.wfRiverSecretFound),
    riverPoisFound:
      (flags.wfRiverPoiIslet ? 1 : 0) + (flags.wfRiverPoiEcho ? 1 : 0) + (flags.wfRiverPoiCove ? 1 : 0),
    mazeSolved: Boolean(flags.wfMazeSolved),
    mazeSecretFound: Boolean(flags.wfMazeSecretFound),
    temmieShortcutFound: Boolean(flags.wfTemmieShortcutFound),
    secretChamberFound: Boolean(flags.wfSecretChamberFound),
    secretPuzzleSolved: Boolean(flags.wfSecretPuzzleSolved),
    inscriptionsRead: countInscriptionsRead(flags),
    echoMemoriesRead: countEchoMemoriesRead(flags),
    chaseSegmentsCompleted:
      (flags.wfChaseSeg2Done ? 1 : 0) +
      (flags.wfChaseSeg3Done ? 1 : 0) +
      (flags.wfChaseSeg4Done ? 1 : 0) +
      (flags.wfChaseRavineDone ? 1 : 0),
    chaseRavineDone: Boolean(flags.wfChaseRavineDone),
    blookAcresEvacuated: isBlookAcresEvacuated(flags),
    snailWins: Number(flags.wfSnailRaceWins ?? 0),
    undyneHouseUnlocked: isUndyneHouseUnlocked(flags),
    undyneHouseVisited: Boolean(flags.wfUndyneHouseVisited),
    undyneHouseActivityDone: Boolean(flags.wfUndyneHouseActivityDone),
  };
}

// =============================================================================
// 12. OS TRÊS MINIGAMES REAIS DA CASA DE UNDYNE (PUROS E TESTÁVEIS EM NODE)
// =============================================================================
export function areAllUndyneHouseMinigamesDone(flags: StoryFlags): boolean {
  return Boolean(flags.wfUhMg1Done && flags.wfUhMg2Done && flags.wfUhMg3Done);
}

// --- MINIGAME 1: DESAFIO DE PRECISÃO (3 TENTATIVAS, ZONAS DE PONTUAÇÃO) ---
export interface PrecisionGameState {
  phase: 'playing' | 'feedback' | 'done';
  attempt: number; // 1..3
  maxAttempts: 3;
  cursor: number; // 0..100
  dir: 1 | -1;
  speed: number;
  timer: number;
  score: number;
  lastPoints: number;
  lastLabel: string;
  feedbackTimer: number;
  hits: number[];
  tier: 'none' | 'bad' | 'ok' | 'great';
}

export function createPrecisionGameState(): PrecisionGameState {
  return {
    phase: 'playing',
    attempt: 1,
    maxAttempts: 3,
    cursor: 10,
    dir: 1,
    speed: 62,
    timer: 4.5,
    score: 0,
    lastPoints: 0,
    lastLabel: '',
    feedbackTimer: 0,
    hits: [],
    tier: 'none',
  };
}

export function stepPrecisionGame(state: PrecisionGameState, dt: number): PrecisionGameState {
  const cdt = Math.min(0.05, Math.max(0, dt));
  if (state.phase === 'done') return state;
  if (state.phase === 'feedback') {
    const left = state.feedbackTimer - cdt;
    if (left <= 0) {
      if (state.attempt >= state.maxAttempts) {
        const tier = state.score >= 220 ? 'great' : state.score >= 100 ? 'ok' : 'bad';
        return { ...state, phase: 'done', feedbackTimer: 0, tier };
      }
      return {
        ...state,
        phase: 'playing',
        attempt: state.attempt + 1,
        cursor: state.attempt % 2 === 1 ? 90 : 12,
        dir: state.attempt % 2 === 1 ? -1 : 1,
        speed: 62 + state.attempt * 14,
        timer: 4.5,
        feedbackTimer: 0,
      };
    }
    return { ...state, feedbackTimer: left };
  }
  let cursor = state.cursor + state.dir * state.speed * cdt;
  let dir = state.dir;
  if (cursor >= 96) {
    cursor = 96;
    dir = -1;
  } else if (cursor <= 4) {
    cursor = 4;
    dir = 1;
  }
  const timer = state.timer - cdt;
  if (timer <= 0) {
    return {
      ...state,
      phase: 'feedback',
      cursor,
      dir,
      timer: 0,
      lastPoints: 0,
      lastLabel: 'TEMPO ESGOTADO!',
      feedbackTimer: 1.0,
      hits: [...state.hits, 0],
    };
  }
  return { ...state, cursor, dir, timer };
}

export function firePrecisionAttempt(state: PrecisionGameState): PrecisionGameState {
  if (state.phase !== 'playing') return state;
  const dist = Math.abs(state.cursor - 50);
  let pts = 0;
  let label = 'ERROU!';
  if (dist <= 9) {
    pts = 100;
    label = 'NO ALVO!! (+100)';
  } else if (dist <= 20) {
    pts = 50;
    label = 'BOM TIRO! (+50)';
  } else if (dist <= 32) {
    pts = 25;
    label = 'DE RASPÃO (+25)';
  }
  return {
    ...state,
    phase: 'feedback',
    score: state.score + pts,
    lastPoints: pts,
    lastLabel: label,
    feedbackTimer: 1.05,
    hits: [...state.hits, pts],
  };
}

// --- MINIGAME 2: DESASTRE CULINÁRIO (3 ETAPAS + SALVAMENTO DO BLUE) ---
export interface CookingGameState {
  stage: 'ingredients' | 'mix' | 'cook' | 'blue_save' | 'done';
  selectedIdx: number; // 0..2
  ingredientScore: number;
  mixCursor: number; // 0..100
  mixDir: 1 | -1;
  mixHitsDone: number;
  mixTotal: 4;
  mixScore: number;
  heat: number; // 0..100
  heatSpeed: number;
  cookScore: number;
  blueSaved: boolean;
  totalScore: number;
  tier: 'none' | 'disaster' | 'decent' | 'excellent';
  statusText: string;
}

export const COOKING_INGREDIENTS = [
  { name: 'Tomate fresco + ervas', bonus: 35, desc: 'Clássico seguro!' },
  { name: 'Pimenta azul de Waterfall', bonus: 20, desc: 'Picante mas possível!' },
  { name: 'Sopa instantânea + lança?', bonus: 5, desc: 'Ideia MUITO da Undyne!' },
] as const;

export function createCookingGameState(): CookingGameState {
  return {
    stage: 'ingredients',
    selectedIdx: 0,
    ingredientScore: 0,
    mixCursor: 10,
    mixDir: 1,
    mixHitsDone: 0,
    mixTotal: 4,
    mixScore: 0,
    heat: 12,
    heatSpeed: 28,
    cookScore: 0,
    blueSaved: false,
    totalScore: 0,
    tier: 'none',
    statusText: 'Escolha os ingredientes [←/→] e confirme [Z]!',
  };
}

export function moveCookingChoice(state: CookingGameState, delta: -1 | 1): CookingGameState {
  if (state.stage !== 'ingredients') return state;
  const idx = (state.selectedIdx + delta + 3) % 3;
  return { ...state, selectedIdx: idx };
}

export function stepCookingGame(state: CookingGameState, dt: number): CookingGameState {
  const cdt = Math.min(0.05, Math.max(0, dt));
  if (state.stage === 'mix') {
    let cur = state.mixCursor + state.mixDir * (68 + state.mixHitsDone * 10) * cdt;
    let dir = state.mixDir;
    if (cur >= 96) {
      cur = 96;
      dir = -1;
    } else if (cur <= 4) {
      cur = 4;
      dir = 1;
    }
    return { ...state, mixCursor: cur, mixDir: dir };
  }
  if (state.stage === 'cook') {
    const heat = Math.min(100, state.heat + state.heatSpeed * cdt);
    if (heat >= 92) {
      return {
        ...state,
        heat,
        stage: 'blue_save',
        statusText: 'FUMAÇA! [Z] Deixar Blue salvar o fogo | [X] Tentar sozinha!',
      };
    }
    return { ...state, heat };
  }
  return state;
}

export function confirmCookingAction(state: CookingGameState, cancelPressed = false): CookingGameState {
  if (state.stage === 'ingredients') {
    const chosen = COOKING_INGREDIENTS[state.selectedIdx];
    return {
      ...state,
      stage: 'mix',
      ingredientScore: chosen.bonus,
      mixCursor: 10,
      mixDir: 1,
      statusText: `Etapa 2/3: Misture na zona verde! (${0}/${state.mixTotal})`,
    };
  }
  if (state.stage === 'mix') {
    const inSweet = Math.abs(state.mixCursor - 50) <= 17;
    const add = inSweet ? 15 : 4;
    const done = state.mixHitsDone + 1;
    if (done >= state.mixTotal) {
      return {
        ...state,
        mixHitsDone: done,
        mixScore: state.mixScore + add,
        stage: 'cook',
        heat: 10,
        statusText: 'Etapa 3/3: Aperte [Z] na zona dourada (60–82)!',
      };
    }
    return {
      ...state,
      mixHitsDone: done,
      mixScore: state.mixScore + add,
      statusText: `${inSweet ? 'Perfeito!' : 'Respingou!'} Mistura ${done}/${state.mixTotal}`,
    };
  }
  if (state.stage === 'cook') {
    const ideal = state.heat >= 58 && state.heat <= 84;
    const warm = state.heat >= 38 && state.heat <= 91;
    const cookScore = ideal ? 40 : warm ? 22 : 5;
    const total = state.ingredientScore + state.mixScore + cookScore;
    const tier = total >= 95 ? 'excellent' : total >= 55 ? 'decent' : 'disaster';
    return {
      ...state,
      cookScore,
      totalScore: total,
      tier,
      stage: 'done',
      statusText:
        tier === 'excellent'
          ? 'PRATO EXCELENTE!'
          : tier === 'decent'
          ? 'PRATO RAZOÁVEL!'
          : 'DESASTRE CULINÁRIO!',
    };
  }
  if (state.stage === 'blue_save') {
    const saved = !cancelPressed;
    const cookScore = saved ? 24 : 0;
    const total = state.ingredientScore + state.mixScore + cookScore;
    const tier = saved ? (total >= 95 ? 'excellent' : 'decent') : total >= 55 ? 'decent' : 'disaster';
    return {
      ...state,
      blueSaved: saved,
      cookScore,
      totalScore: total,
      tier,
      stage: 'done',
      statusText: saved ? 'BLUE SALVOU O JANTAR!' : 'PANELA CHAMUSCADA!',
    };
  }
  return state;
}

// --- MINIGAME 3: TREINAMENTO EM EQUIPE (ESQUIVA + ALVOS EM EQUIPE) ---
export interface TeamHazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
}

export interface TeamTarget {
  x: number;
  y: number;
  active: boolean;
}

export interface TeamTrainingState {
  stage: 'dodge' | 'targets' | 'done';
  blueJoined: boolean;
  timer: number;
  px: number; // arena 0..220
  py: number; // arena 0..88
  invuln: number;
  score: number;
  hitsTaken: number;
  targetsHit: number;
  hazards: TeamHazard[];
  target: TeamTarget;
  spawnTimer: number;
  tier: 'none' | 'fail' | 'mid' | 'success';
  callout: string;
}

export function createTeamTrainingState(blueJoined: boolean): TeamTrainingState {
  return {
    stage: 'dodge',
    blueJoined,
    timer: 7.0,
    px: 108,
    py: 44,
    invuln: 0,
    score: 50,
    hitsTaken: 0,
    targetsHit: 0,
    hazards: [{ x: 224, y: 20, vx: -86, vy: 0, w: 18, h: 6 }],
    target: { x: 164, y: 36, active: false },
    spawnTimer: 1.0,
    tier: 'none',
    callout: 'Etapa 1/2: Desvie das lanças simuladas!',
  };
}

export function stepTeamTraining(
  state: TeamTrainingState,
  inputX: number,
  inputY: number,
  actionPressed: boolean,
  dt: number
): TeamTrainingState {
  const cdt = Math.min(0.05, Math.max(0, dt));
  if (state.stage === 'done') return state;

  const px = Math.max(8, Math.min(212, state.px + inputX * 105 * cdt));
  const py = Math.max(8, Math.min(80, state.py + inputY * 95 * cdt));
  const invuln = Math.max(0, state.invuln - cdt);
  const timer = state.timer - cdt;

  if (state.stage === 'dodge') {
    let spawnTimer = state.spawnTimer - cdt;
    let hazards = state.hazards
      .map((h) => ({ ...h, x: h.x + h.vx * cdt, y: h.y + h.vy * cdt }))
      .filter((h) => h.x > -30 && h.x < 250 && h.y > -20 && h.y < 110);
    if (spawnTimer <= 0) {
      const idx = Math.floor((state.timer * 13) % 4);
      const fromLeft = idx % 2 === 0;
      hazards.push({
        x: fromLeft ? -16 : 228,
        y: 12 + idx * 18,
        vx: fromLeft ? 92 : -92,
        vy: 0,
        w: 18,
        h: 6,
      });
      spawnTimer = state.blueJoined ? 1.05 : 0.85;
    }
    let score = state.score;
    let hitsTaken = state.hitsTaken;
    let nextInvuln = invuln;
    if (invuln <= 0) {
      for (const h of hazards) {
        if (px + 6 > h.x && px - 6 < h.x + h.w && py + 6 > h.y && py - 6 < h.y + h.h) {
          score = Math.max(0, score - 10);
          hitsTaken += 1;
          nextInvuln = 0.75;
          break;
        }
      }
    }
    if (timer <= 0) {
      return {
        ...state,
        stage: 'targets',
        timer: 8.5,
        px,
        py,
        invuln: 0,
        score,
        hitsTaken,
        hazards: [],
        target: { x: 170, y: 24, active: true },
        callout: 'Etapa 2/2: Toque ou aperte [Z] nos alvos da equipe!',
      };
    }
    return { ...state, px, py, invuln: nextInvuln, timer, score, hitsTaken, hazards, spawnTimer };
  }

  // Stage 2: targets
  let target = { ...state.target };
  let targetsHit = state.targetsHit;
  let score = state.score;
  const dist = Math.hypot(px - target.x, py - target.y);
  if (target.active && (dist <= 16 || (actionPressed && dist <= 32))) {
    targetsHit += 1;
    score += 15;
    const spots = [
      { x: 40, y: 24 },
      { x: 180, y: 62 },
      { x: 112, y: 20 },
      { x: 52, y: 64 },
      { x: 172, y: 26 },
      { x: 110, y: 62 },
    ];
    const nextSpot = spots[targetsHit % spots.length];
    target = { ...nextSpot, active: true };
  }
  if (timer <= 0 || targetsHit >= 5) {
    const tier = score >= 85 ? 'success' : score >= 45 ? 'mid' : 'fail';
    return {
      ...state,
      stage: 'done',
      px,
      py,
      timer: Math.max(0, timer),
      score,
      targetsHit,
      target: { ...target, active: false },
      tier,
      callout:
        tier === 'success'
          ? 'TREINO DE ELITE CONCLUÍDO!'
          : tier === 'mid'
          ? 'BOM TRABALHO EM EQUIPE!'
          : 'PRECISA DE MAIS TREINO!',
    };
  }
  return { ...state, px, py, timer, score, targetsHit, target };
}
