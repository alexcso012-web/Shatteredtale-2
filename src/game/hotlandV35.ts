import type { RoomId, StoryFlags } from './types';
import { getStoryRouteTone } from './rules';

// =========================================================================
// SHATTEREDTALE V3.5 — REGRAS PURAS, PUZZLES E MINIGAMES DE HOTLAND & CORE
// =========================================================================

/** Exact sequence for the 4 Foundry thermal valves (0..3). */
export const FOUNDRY_VALVE_ORDER: readonly number[] = [2, 0, 3, 1];
export const FOUNDRY_VALVE_NAMES: readonly string[] = ['Alfa', 'Beta', 'Gama', 'Delta'];

/** Exact sequence for synchronized Transport elevators (0..2). */
export const TRANSPORT_ELEV_ORDER: readonly number[] = [1, 0, 2];

/** Exact sequence for CORE cooling duct vents (0..2). */
export const CORE_COOLING_ORDER: readonly number[] = [2, 0, 1];

/**
 * Coupled 4-node Energy Distribution Grid.
 * Toggling node i flips itself and coupled neighbors so every node matters.
 * Target: all 4 nodes powered (0b1111 = 15).
 */
export const ENERGY_TARGET_MASK = 0b1111;
export const ENERGY_COUPLE_MASKS: readonly number[] = [
  0b0011, // Node 0 toggles 0 & 1
  0b0111, // Node 1 toggles 0, 1 & 2
  0b1110, // Node 2 toggles 1, 2 & 3
  0b1100, // Node 3 toggles 2 & 3
];

export function toggleEnergyNode(mask: number, idx: number): number {
  if (idx < 0 || idx >= ENERGY_COUPLE_MASKS.length) return mask & 0b1111;
  return (mask ^ ENERGY_COUPLE_MASKS[idx]) & 0b1111;
}

export function isEnergyGridSolved(mask: number): boolean {
  return (mask & ENERGY_TARGET_MASK) === ENERGY_TARGET_MASK;
}

/** Verify a sequence step (returns next step, solved boolean, and whether input reset). */
export function advanceOrderPuzzle(
  currentStep: number,
  pressedIdx: number,
  order: readonly number[]
): { nextStep: number; solved: boolean; reset: boolean } {
  if (currentStep >= order.length) {
    return { nextStep: order.length, solved: true, reset: false };
  }
  if (order[currentStep] === pressedIdx) {
    const nextStep = currentStep + 1;
    return { nextStep, solved: nextStep >= order.length, reset: false };
  }
  return { nextStep: 0, solved: false, reset: true };
}

/** Strict Pacifist check shared by Blue's Hotland events (Cookie Stand & Walk). */
export function isStrictPacifistForBlue(flags: StoryFlags): boolean {
  const tone = getStoryRouteTone(flags);
  if (tone !== 'pacifist') return false;
  if (flags.killsCount > 0) return false;
  if (flags.torielOutcome === 'killed' || flags.zackOutcome === 'killed' || flags.undyneOutcome === 'killed') {
    return false;
  }
  return true;
}

export function isHotlandBlueCookieEligible(flags: StoryFlags): boolean {
  return isStrictPacifistForBlue(flags);
}

export function isHotlandBlueWalkEligible(flags: StoryFlags): boolean {
  if (!isStrictPacifistForBlue(flags)) return false;
  if (flags.hlBlueWalkDone) return false;
  return true;
}

/**
 * STRICT Genocide rule: Alphys is NEVER friendly and NEVER helps solve puzzles
 * on Genocide. She refuses calls or hangs up fearfully.
 */
export function isAlphysHelpfulInHotland(flags: StoryFlags): boolean {
  const tone = getStoryRouteTone(flags);
  if (tone === 'genocide') return false;
  return true;
}

/** Count distinct Blue cookie dialogue topics visited (bits 0..6 = 7 topics). */
export function countCookieTopics(mask: number): number {
  let count = 0;
  for (let i = 0; i < 7; i++) {
    if ((mask & (1 << i)) !== 0) count++;
  }
  return count;
}

export const BLUE_COOKIE_TOPICS_FULL_MASK = 0b1111111; // 7 topics

export const BLUE_COOKIE_FLAVORS = [
  {
    id: 'choc',
    itemId: 'blue_cookie_choc',
    name: 'Gotas de Chocolate',
    price: 15,
    note: 'o favorito do Zack antes de ele reclamar do excesso',
  },
  {
    id: 'cinnamon',
    itemId: 'blue_cookie_cinnamon',
    name: 'Canela Quentinha',
    price: 15,
    note: 'com aroma que lembra o forno da cidade',
  },
  {
    id: 'star',
    itemId: 'blue_cookie_star',
    name: 'Estrela de Baunilha',
    price: 15,
    note: 'cortado meio torto, mas assado no ponto',
  },
] as const;

/**
 * Safely migrate legacy saves that contain `'blue_cookie'` without deleting
 * any item or touching unrelated inventory slots.
 */
export function normalizeLegacyBlueCookies(inventory: string[]): {
  inventory: string[];
  migrated: number;
} {
  let migrated = 0;
  const next = inventory.map((item) => {
    if (item === 'blue_cookie') {
      migrated++;
      return 'blue_cookie_choc';
    }
    return item;
  });
  return { inventory: next, migrated };
}

/** Coordinates on the east side of `hotland_blue_walk` where Blue triggers his shortcut to Grillby's. */
export const BLUE_WALK_SHORTCUT_POS = { x: 344, y: 120 } as const;

export interface BlueHotlandWalkState {
  active: boolean;
  blueX: number;
  blueY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  phase: number;
  chatterStage: number;
  waitingForPlayer: boolean;
  arrived: boolean;
}

export function createBlueHotlandWalkState(startX = 200, startY = 96): BlueHotlandWalkState {
  return {
    active: true,
    blueX: startX,
    blueY: startY,
    facing: 'right',
    phase: 0,
    chatterStage: 0,
    waitingForPlayer: false,
    arrived: false,
  };
}

/** Advance Blue physically toward the Hotland overlook shortcut, waiting if Frisk falls behind. */
export function stepBlueHotlandWalk(
  state: BlueHotlandWalkState,
  playerX: number,
  playerY: number,
  dt: number
): BlueHotlandWalkState {
  if (!state.active || state.arrived) return state;
  const s: BlueHotlandWalkState = { ...state };
  const targetX = BLUE_WALK_SHORTCUT_POS.x;
  const targetY = BLUE_WALK_SHORTCUT_POS.y;
  const dx = targetX - s.blueX;
  const dy = targetY - s.blueY;
  const distToGoal = Math.hypot(dx, dy);
  const distToPlayer = Math.hypot(playerX - s.blueX, playerY - s.blueY);

  // Trigger "BUFF!" shortcut once both Blue and Frisk reach the exit zone
  if (distToGoal <= 14 && Math.hypot(playerX - targetX, playerY - targetY) <= 34) {
    s.arrived = true;
    s.phase = 0;
    s.waitingForPlayer = false;
    return s;
  }

  // Wait naturally for Frisk if too far behind so the walk feels shared
  if (distToPlayer > 72 && distToGoal > 14) {
    s.waitingForPlayer = true;
    s.phase = 0;
    const pdx = playerX - s.blueX;
    const pdy = playerY - s.blueY;
    s.facing = Math.abs(pdx) > Math.abs(pdy) ? (pdx < 0 ? 'left' : 'right') : pdy < 0 ? 'up' : 'down';
    return s;
  }

  s.waitingForPlayer = false;
  if (distToGoal > 6) {
    const speed = 44;
    const step = Math.min(distToGoal, speed * dt);
    s.blueX += (dx / distToGoal) * step;
    s.blueY += (dy / distToGoal) * step;
    s.phase += dt * 9;
    s.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    if (s.blueX >= 250 && s.chatterStage < 1) s.chatterStage = 1;
    if (s.blueX >= 312 && s.chatterStage < 2) s.chatterStage = 2;
  } else {
    s.phase = 0;
    s.facing = 'left';
  }
  return s;
}

/** Determine Toriel friendship story variant honestly from save state. */
export function getBlueTorielStoryVariant(flags: StoryFlags): 'alive' | 'dead' {
  if (flags.torielOutcome === 'killed') return 'dead';
  return 'alive';
}

/** Thermal platform safe-cycle calculation (2.4s safe, 1.2s warning, 1.4s lava flare). */
export const THERMAL_CYCLE_DURATION = 5.0;
export type ThermalPhase = 'safe' | 'warn' | 'hot';

export function getThermalPhase(timer: number, offset = 0): ThermalPhase {
  const t = ((timer + offset) % THERMAL_CYCLE_DURATION + THERMAL_CYCLE_DURATION) % THERMAL_CYCLE_DURATION;
  if (t < 2.5) return 'safe';
  if (t < 3.6) return 'warn';
  return 'hot';
}

/** Security laser corridor cycle (fair alternating gates). */
export function isSecurityLaserActive(timer: number, lane: number): boolean {
  const period = 3.2;
  const phase = ((timer + lane * 0.9) % period + period) % period;
  return phase >= 1.9;
}

// =========================================================================
// MINIGAME 1: METTATON MUSICAL SHOW (COLORED TILE RHYTHM/MEMORY)
// =========================================================================

export type MusicalTileColor = 'pink' | 'cyan' | 'yellow' | 'green';

export const MUSICAL_COLORS: readonly MusicalTileColor[] = ['pink', 'cyan', 'yellow', 'green'];

export const MUSICAL_COLOR_HEX: Record<MusicalTileColor, { base: string; lit: string; label: string }> = {
  pink: { base: '#8c2058', lit: '#ff5cb8', label: 'ROSA' },
  cyan: { base: '#1a5a78', lit: '#5ef2ff', label: 'CIANO' },
  yellow: { base: '#8c7216', lit: '#ffe84d', label: 'AMARELO' },
  green: { base: '#1e6b3f', lit: '#64ff9e', label: 'VERDE' },
};

export interface MusicalShowState {
  phase: 'intro' | 'demo' | 'input' | 'round_clear' | 'done';
  round: number; // 0..2 (3 escalating rounds)
  sequence: number[]; // indices 0..3
  demoIdx: number;
  demoTimer: number;
  inputIdx: number;
  activeTile: number; // -1 none
  activeTimer: number;
  crowd: number; // 0..100
  mistakes: number;
  score: number;
  cursor: number; // 0..3 for keyboard
  feedback: string;
}

export const MUSICAL_ROUND_SEQUENCES: readonly (readonly number[])[] = [
  [0, 1, 2],           // Round 1: 3 beats
  [1, 3, 0, 2],        // Round 2: 4 beats
  [2, 0, 3, 1, 2, 0],  // Round 3: 6 beats
];

export function createMusicalShowState(): MusicalShowState {
  return {
    phase: 'intro',
    round: 0,
    sequence: [...MUSICAL_ROUND_SEQUENCES[0]],
    demoIdx: 0,
    demoTimer: 0.7,
    inputIdx: 0,
    activeTile: -1,
    activeTimer: 0,
    crowd: 52,
    mistakes: 0,
    score: 0,
    cursor: 0,
    feedback: 'Prepare-se para os refletores!',
  };
}

export function stepMusicalShow(state: MusicalShowState, dt: number): MusicalShowState {
  const s = { ...state };
  if (s.activeTimer > 0) {
    s.activeTimer = Math.max(0, s.activeTimer - dt);
    if (s.activeTimer === 0 && s.phase !== 'demo') s.activeTile = -1;
  }
  if (s.phase === 'intro') {
    s.demoTimer -= dt;
    if (s.demoTimer <= 0) {
      s.phase = 'demo';
      s.demoIdx = 0;
      s.demoTimer = 0.55;
      s.activeTile = s.sequence[0];
      s.feedback = 'Observe a coreografia das luzes!';
    }
  } else if (s.phase === 'demo') {
    s.demoTimer -= dt;
    if (s.demoTimer <= 0) {
      s.demoIdx++;
      if (s.demoIdx >= s.sequence.length) {
        s.phase = 'input';
        s.inputIdx = 0;
        s.activeTile = -1;
        s.feedback = 'Sua vez! Repita a sequência nos painéis!';
      } else {
        s.activeTile = s.sequence[s.demoIdx];
        s.demoTimer = Math.max(0.36, 0.56 - s.round * 0.06);
      }
    }
  } else if (s.phase === 'round_clear') {
    s.demoTimer -= dt;
    if (s.demoTimer <= 0) {
      if (s.round + 1 >= MUSICAL_ROUND_SEQUENCES.length) {
        s.phase = 'done';
        s.feedback = 'Cortinas fechando!';
      } else {
        s.round++;
        s.sequence = [...MUSICAL_ROUND_SEQUENCES[s.round]];
        s.demoIdx = 0;
        s.phase = 'demo';
        s.demoTimer = 0.6;
        s.activeTile = s.sequence[0];
        s.feedback = `Ato ${s.round + 1}! Siga o ritmo!`;
      }
    }
  }
  return s;
}

export function pressMusicalTile(state: MusicalShowState, tileIdx: number): { state: MusicalShowState; correct: boolean; finished: boolean } {
  if (state.phase !== 'input') return { state, correct: false, finished: false };
  const s: MusicalShowState = { ...state, activeTile: tileIdx, activeTimer: 0.25, cursor: tileIdx };
  const expected = s.sequence[s.inputIdx];
  if (tileIdx === expected) {
    s.score += 120 + s.round * 40;
    s.crowd = Math.min(100, s.crowd + 8);
    s.inputIdx++;
    if (s.inputIdx >= s.sequence.length) {
      s.phase = 'round_clear';
      s.demoTimer = 0.9;
      s.feedback = s.round + 1 >= MUSICAL_ROUND_SEQUENCES.length ? 'Finale espetacular!' : 'Aplausos! Próximo ato!';
      return { state: s, correct: true, finished: s.round + 1 >= MUSICAL_ROUND_SEQUENCES.length };
    }
    s.feedback = 'Perfeito! Continue!';
    return { state: s, correct: true, finished: false };
  }
  s.mistakes++;
  s.crowd = Math.max(15, s.crowd - 12);
  s.score = Math.max(0, s.score - 30);
  s.inputIdx = 0;
  s.phase = 'demo';
  s.demoIdx = 0;
  s.demoTimer = 0.65;
  s.activeTile = s.sequence[0];
  s.feedback = 'Fora de passo! Mettaton repete o compasso!';
  return { state: s, correct: false, finished: false };
}

export function getMusicalTier(score: number, mistakes: number): 'low' | 'mid' | 'high' {
  if (mistakes <= 1 && score >= 1500) return 'high';
  if (score >= 900) return 'mid';
  return 'low';
}

// =========================================================================
// MINIGAME 2: ART CLUB INTERACTIVE 6x6 CANVAS EASEL
// =========================================================================

export const ART_PALETTE: readonly string[] = [
  '#221b2c', // deep ink
  '#f4f0e8', // chalk
  '#ff5a7a', // coral
  '#ffca3a', // amber
  '#45d9c6', // cyan
  '#6b5bff', // indigo
];

export interface ArtCanvasState {
  grid: number[]; // length 36, palette indices
  cursorX: number; // 0..5
  cursorY: number; // 0..5
  colorIdx: number; // 0..5
  paintedCount: number;
}

export function createArtCanvasState(): ArtCanvasState {
  return {
    grid: new Array<number>(36).fill(1),
    cursorX: 2,
    cursorY: 2,
    colorIdx: 2,
    paintedCount: 0,
  };
}

export function paintArtCell(state: ArtCanvasState, x: number, y: number, colorIdx = state.colorIdx): ArtCanvasState {
  if (x < 0 || x > 5 || y < 0 || y > 5) return state;
  const idx = y * 6 + x;
  const grid = [...state.grid];
  grid[idx] = colorIdx;
  const paintedCount = grid.filter((c) => c !== 1).length;
  return { ...state, grid, cursorX: x, cursorY: y, colorIdx, paintedCount };
}

export function evaluateArtCanvas(state: ArtCanvasState): 'harmony' | 'bold' | 'abstract' {
  const counts = [0, 0, 0, 0, 0, 0];
  for (const c of state.grid) counts[c]++;
  const warm = counts[2] + counts[3];
  const cool = counts[4] + counts[5];
  if (warm >= 4 && cool >= 4 && Math.abs(warm - cool) <= 5) return 'harmony';
  if (warm > cool + 4) return 'bold';
  return 'abstract';
}

// =========================================================================
// MINIGAME 3: DATE TERRACE — 3 DISTINCT PLAYABLE MINIGAMES
// =========================================================================

/** 3A: Tea & Aim (2D bouncing teacup target with wind drift & saucer reticle). */
export interface DateTeaState {
  targetX: number; // 0..1
  targetY: number; // 0..1
  targetDirX: number;
  targetDirY: number;
  cursorX: number; // 0..1
  cursorY: number; // 0..1
  shotsLeft: number;
  hits: number;
  streak: number;
  lastHit: boolean | null;
  lastHitTimer: number;
  timer: number;
  feedback: string;
  done: boolean;
}

export function createDateTeaState(): DateTeaState {
  return {
    targetX: 0.28,
    targetY: 0.45,
    targetDirX: 1,
    targetDirY: 0.65,
    cursorX: 0.5,
    cursorY: 0.5,
    shotsLeft: 5,
    hits: 0,
    streak: 0,
    lastHit: null,
    lastHitTimer: 0,
    timer: 0,
    feedback: 'Mire na xícara voadora! [Setas/Toque + Z]',
    done: false,
  };
}

export function stepDateTea(state: DateTeaState, dt: number): DateTeaState {
  if (state.done) return state;
  const speed = 0.54 + Math.min(0.28, state.hits * 0.06);
  let targetX = state.targetX + state.targetDirX * dt * speed;
  let targetY = state.targetY + state.targetDirY * dt * (speed * 0.55);
  let targetDirX = state.targetDirX;
  let targetDirY = state.targetDirY;
  if (targetX > 0.88) { targetX = 0.88; targetDirX = -1; }
  if (targetX < 0.12) { targetX = 0.12; targetDirX = 1; }
  if (targetY > 0.82) { targetY = 0.82; targetDirY = -Math.abs(targetDirY); }
  if (targetY < 0.18) { targetY = 0.18; targetDirY = Math.abs(targetDirY); }
  return {
    ...state,
    targetX,
    targetY,
    targetDirX,
    targetDirY,
    lastHitTimer: Math.max(0, state.lastHitTimer - dt),
    timer: state.timer + dt,
  };
}

export function shootDateTea(state: DateTeaState): DateTeaState {
  if (state.done) return state;
  const dist = Math.hypot(state.cursorX - state.targetX, (state.cursorY - state.targetY) * 0.85);
  const hit = dist <= 0.16;
  const streak = hit ? state.streak + 1 : 0;
  const hits = state.hits + (hit ? 1 : 0);
  const shotsLeft = state.shotsLeft - 1;
  const feedback = hit
    ? streak >= 3
      ? 'SEQUÊNCIA ÉPICA! Undyne gritou "NGAHHH!"'
      : 'Na mosca! Blue ergueu o polegar!'
    : 'Respingou chá no terraço! Tenta de novo!';
  return {
    ...state,
    hits,
    streak,
    shotsLeft,
    lastHit: hit,
    lastHitTimer: 0.45,
    done: shotsLeft <= 0,
    feedback,
  };
}

/** 3B: Zack's Spaghetti (3 distinct stages: 0=pick ingredient, 1=heat gauge, 2=stir rhythm!). */
export const DATE_PASTA_INGREDIENTS = [
  { id: 'sauce', label: 'Molho Caseiro', bonus: 35, reaction: 'Clássico! O cheiro ficou ótimo!' },
  { id: 'pepper', label: 'Pimenta Vulcão', bonus: 30, reaction: 'Undyne APROVOU o fogo!' },
  { id: 'glitter', label: 'Glitter do Zack', bonus: 25, reaction: 'Blue: "...por quê?" Undyne: "BRILHA!"' },
] as const;

export interface DatePastaState {
  step: number; // 0=ingredient picker, 1=heat gauge, 2=stir pot rhythm
  ingredientIdx: number; // 0..2
  chosenIngredient: string;
  heatX: number; // 0..1 oscillating gauge
  heatDir: number;
  stirProgress: number; // 0..100
  stirTimeLeft: number; // seconds
  score: number;
  feedback: string;
  done: boolean;
}

export function createDatePastaState(): DatePastaState {
  return {
    step: 0,
    ingredientIdx: 0,
    chosenIngredient: '',
    heatX: 0.1,
    heatDir: 1,
    stirProgress: 0,
    stirTimeLeft: 4.5,
    score: 0,
    feedback: 'Passo 1/3: Escolha o ingrediente secreto!',
    done: false,
  };
}

export function stepDatePasta(state: DatePastaState, dt: number): DatePastaState {
  if (state.done) return state;
  if (state.step === 1) {
    let heatX = state.heatX + state.heatDir * dt * 0.92;
    let heatDir = state.heatDir;
    if (heatX > 0.96) { heatX = 0.96; heatDir = -1; }
    if (heatX < 0.04) { heatX = 0.04; heatDir = 1; }
    return { ...state, heatX, heatDir };
  }
  if (state.step === 2) {
    const stirTimeLeft = Math.max(0, state.stirTimeLeft - dt);
    const stirProgress = Math.max(0, state.stirProgress - dt * 10);
    if (stirTimeLeft <= 0) {
      const stirBonus = stirProgress >= 75 ? 40 : stirProgress >= 45 ? 25 : 10;
      return {
        ...state,
        stirTimeLeft: 0,
        stirProgress,
        score: state.score + stirBonus,
        done: true,
        feedback: stirProgress >= 75 ? 'Al dente impecável! Zack ia chorar de orgulho!' : 'Um pouco empelotado, mas comestível!',
      };
    }
    return { ...state, stirTimeLeft, stirProgress };
  }
  return state;
}

export function triggerDatePasta(state: DatePastaState): DatePastaState {
  if (state.done) return state;
  if (state.step === 0) {
    const ing = DATE_PASTA_INGREDIENTS[state.ingredientIdx] ?? DATE_PASTA_INGREDIENTS[0];
    return {
      ...state,
      step: 1,
      chosenIngredient: ing.id,
      score: state.score + ing.bonus,
      feedback: `${ing.reaction} Passo 2/3: Fogo no verde!`,
    };
  }
  if (state.step === 1) {
    const dist = Math.abs(state.heatX - 0.5);
    const gain = dist <= 0.14 ? 40 : dist <= 0.27 ? 25 : 12;
    const msg = dist <= 0.14 ? 'Temperatura PERFEITA!' : dist <= 0.27 ? 'Quase no ponto!' : 'Fumaça azul!';
    return {
      ...state,
      step: 2,
      score: state.score + gain,
      stirProgress: 20,
      stirTimeLeft: 4.5,
      feedback: `${msg} Passo 3/3: Aperte [Z/Clique] pra mexer!`,
    };
  }
  // Step 2: Stir the boiling pot!
  const nextStir = Math.min(100, state.stirProgress + 18);
  if (nextStir >= 100) {
    return {
      ...state,
      stirProgress: 100,
      score: state.score + 40,
      done: true,
      feedback: 'Espaguete lendário pronto antes de explodir!',
    };
  }
  return {
    ...state,
    stirProgress: nextStir,
    feedback: nextStir >= 65 ? 'Quase lá! Continua mexendo!' : 'Mexe rápido antes que grude!',
  };
}

/** 3C: Mettaton Surprise Show-Crash (dodge sweeping camera spotlight while Blue cuts the cable). */
export interface DateMettatonState {
  friskX: number; // 0..1 position hiding behind terrace props
  spotX: number; // 0..1 sweeping spotlight center
  spotDir: number;
  spotW: number; // half-width
  cableProgress: number; // 0..100
  caughtFlash: number; // seconds
  timeLeft: number; // max duration safety
  score: number;
  feedback: string;
  done: boolean;
}

export function createDateMettatonState(): DateMettatonState {
  return {
    friskX: 0.22,
    spotX: 0.72,
    spotDir: -1,
    spotW: 0.13,
    cableProgress: 0,
    caughtFlash: 0,
    timeLeft: 12,
    score: 0,
    feedback: 'Desvie do holofote [←/→] e corte o cabo [Z/Clique]!',
    done: false,
  };
}

export function stepDateMettaton(state: DateMettatonState, dt: number): DateMettatonState {
  if (state.done) return state;
  let spotX = state.spotX + state.spotDir * dt * 0.62;
  let spotDir = state.spotDir;
  if (spotX > 0.86) { spotX = 0.86; spotDir = -1; }
  if (spotX < 0.14) { spotX = 0.14; spotDir = 1; }
  const timeLeft = Math.max(0, state.timeLeft - dt);
  const caughtFlash = Math.max(0, state.caughtFlash - dt);
  if (timeLeft <= 0) {
    return {
      ...state,
      spotX,
      spotDir,
      timeLeft: 0,
      caughtFlash,
      done: true,
      feedback: 'Blue puxou o cabo na marra! As luzes piscaram!',
    };
  }
  return { ...state, spotX, spotDir, timeLeft, caughtFlash };
}

export function triggerDateMettaton(state: DateMettatonState): DateMettatonState {
  if (state.done) return state;
  const inSpotlight = Math.abs(state.friskX - state.spotX) <= state.spotW;
  if (inSpotlight) {
    return {
      ...state,
      caughtFlash: 0.35,
      score: Math.max(0, state.score - 5),
      cableProgress: Math.min(100, state.cableProgress + 8),
      feedback: 'No foco da câmera! Mova para longe da luz rosa!',
    };
  }
  const cableProgress = Math.min(100, state.cableProgress + 22);
  const done = cableProgress >= 100;
  return {
    ...state,
    cableProgress,
    score: state.score + 26,
    done,
    feedback: done
      ? 'CLICK! Blue cortou o cabo! Silêncio abençoado!'
      : 'Fora do foco! Blue ganhou mais um pedaço do cabo!',
  };
}

export function getDateMgTier(score: number): 'chaos' | 'fun' | 'great' {
  if (score >= 95) return 'great';
  if (score >= 60) return 'fun';
  return 'chaos';
}

// =========================================================================
// PUSHABLE CRATE SOLVER (TRANSPORT COMPLEX & SECURITY GAUNTLET)
// =========================================================================

export interface PushCrate {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export function getDefaultTransportCrates(): PushCrate[] {
  return [
    { id: 'crate_a', x: 7, y: 5, targetX: 11, targetY: 5 },
    { id: 'crate_b', x: 7, y: 8, targetX: 11, targetY: 8 },
  ];
}

export function getDefaultSecurityCrates(): PushCrate[] {
  return [
    { id: 'sec_crate', x: 6, y: 6, targetX: 10, targetY: 6 },
  ];
}

export function areCratesOnTargets(crates: PushCrate[]): boolean {
  return crates.length > 0 && crates.every((c) => c.x === c.targetX && c.y === c.targetY);
}

/** Room IDs belonging to Hotland / CORE V3.5 expansion for contextual Alphys calls. */
export const HOTLAND_V35_ROOMS: readonly RoomId[] = [
  'hotland_foundry_valves',
  'hotland_foundry_platforms',
  'hotland_foundry_machines',
  'hotland_transport_hub',
  'hotland_art_club',
  'hotland_transport_crates',
  'hotland_transport_elevators',
  'hotland_market_district',
  'hotland_research_wing',
  'hotland_blue_walk',
  'hotland_energy_grid',
  'hotland_musical_stage',
  'hotland_security_gauntlet',
  'core_cooling_duct',
  'core_archive_room',
];
