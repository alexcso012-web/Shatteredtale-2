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
  { id: 'choc', name: 'Gotas de Chocolate', price: 15, note: 'o favorito do Zack antes de ele reclamar do excesso' },
  { id: 'cinnamon', name: 'Canela Quentinha', price: 15, note: 'com aroma que lembra o forno da cidade' },
  { id: 'star', name: 'Estrela de Baunilha', price: 15, note: 'cortado meio torto, mas assado no ponto' },
] as const;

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
// MINIGAME 3: DATE TERRACE — 3 PLAYABLE MINIGAMES
// =========================================================================

/** 3A: Tea & Aim (hit moving cups with a steady cursor). */
export interface DateTeaState {
  targetX: number; // 0..1
  targetDir: number;
  cursorX: number; // 0..1
  shotsLeft: number;
  hits: number;
  timer: number;
  feedback: string;
  done: boolean;
}

export function createDateTeaState(): DateTeaState {
  return {
    targetX: 0.25,
    targetDir: 1,
    cursorX: 0.5,
    shotsLeft: 5,
    hits: 0,
    timer: 0,
    feedback: 'Mire no bule e aperte Z/Enter ou clique!',
    done: false,
  };
}

export function stepDateTea(state: DateTeaState, dt: number): DateTeaState {
  if (state.done) return state;
  let targetX = state.targetX + state.targetDir * dt * 0.62;
  let targetDir = state.targetDir;
  if (targetX > 0.88) { targetX = 0.88; targetDir = -1; }
  if (targetX < 0.12) { targetX = 0.12; targetDir = 1; }
  return { ...state, targetX, targetDir, timer: state.timer + dt };
}

export function shootDateTea(state: DateTeaState): DateTeaState {
  if (state.done) return state;
  const dist = Math.abs(state.cursorX - state.targetX);
  const hit = dist <= 0.12;
  const hits = state.hits + (hit ? 1 : 0);
  const shotsLeft = state.shotsLeft - 1;
  return {
    ...state,
    hits,
    shotsLeft,
    done: shotsLeft <= 0,
    feedback: hit ? 'Na mosca! Undyne vibrou!' : 'Quase! A espuma respingou!',
  };
}

/** 3B: Zack's Spaghetti (multi-step ingredient + heat + glitter). */
export interface DatePastaState {
  step: number; // 0..2: 0=molho, 1=fogo, 2=toque final
  heatX: number; // 0..1 oscillating gauge
  heatDir: number;
  score: number;
  feedback: string;
  done: boolean;
}

export function createDatePastaState(): DatePastaState {
  return {
    step: 0,
    heatX: 0.1,
    heatDir: 1,
    score: 0,
    feedback: 'Passo 1/3: Acerte o centro para dosar o molho!',
    done: false,
  };
}

export function stepDatePasta(state: DatePastaState, dt: number): DatePastaState {
  if (state.done) return state;
  const speed = 0.72 + state.step * 0.16;
  let heatX = state.heatX + state.heatDir * dt * speed;
  let heatDir = state.heatDir;
  if (heatX > 0.96) { heatX = 0.96; heatDir = -1; }
  if (heatX < 0.04) { heatX = 0.04; heatDir = 1; }
  return { ...state, heatX, heatDir };
}

export function triggerDatePasta(state: DatePastaState): DatePastaState {
  if (state.done) return state;
  const dist = Math.abs(state.heatX - 0.5);
  const gain = dist <= 0.13 ? 40 : dist <= 0.25 ? 25 : 10;
  const nextStep = state.step + 1;
  const labels = [
    'Passo 2/3: Regule o fogo da panela!',
    'Passo 3/3: Pitada de glitter comestível (ou não)!',
    'Prato pronto!',
  ];
  const msg = dist <= 0.13 ? 'No ponto!' : dist <= 0.25 ? 'Ficou bom!' : 'Um pouco... chamuscado!';
  return {
    ...state,
    step: nextStep,
    score: state.score + gain,
    done: nextStep >= 3,
    feedback: `${msg} ${labels[Math.min(nextStep, 2)]}`,
  };
}

/** 3C: Mettaton Surprise Show-Crash (hit timing beats while Blue cuts cable). */
export interface DateMettatonState {
  wave: number; // 0..3
  cableProgress: number; // 0..100
  barX: number; // 0..1
  barDir: number;
  score: number;
  feedback: string;
  done: boolean;
}

export function createDateMettatonState(): DateMettatonState {
  return {
    wave: 0,
    cableProgress: 0,
    barX: 0.15,
    barDir: 1,
    score: 0,
    feedback: 'Pose na hora certa para distrair as câmeras!',
    done: false,
  };
}

export function stepDateMettaton(state: DateMettatonState, dt: number): DateMettatonState {
  if (state.done) return state;
  let barX = state.barX + state.barDir * dt * (0.85 + state.wave * 0.12);
  let barDir = state.barDir;
  if (barX > 0.94) { barX = 0.94; barDir = -1; }
  if (barX < 0.06) { barX = 0.06; barDir = 1; }
  return { ...state, barX, barDir };
}

export function triggerDateMettaton(state: DateMettatonState): DateMettatonState {
  if (state.done) return state;
  const dist = Math.abs(state.barX - 0.5);
  const hit = dist <= 0.18;
  const cableProgress = Math.min(100, state.cableProgress + (hit ? 30 : 20));
  const wave = state.wave + 1;
  const done = wave >= 4 || cableProgress >= 100;
  return {
    ...state,
    wave,
    cableProgress,
    score: state.score + (hit ? 35 : 15),
    done,
    feedback: done
      ? 'Blue cortou o cabo! As luzes apagaram!'
      : hit
        ? 'Pose épica! Blue ganhou tempo no cabo!'
        : 'Mettaton piscou, mas Blue continua cortando!',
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
