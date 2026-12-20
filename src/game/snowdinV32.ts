import { StoryFlags } from './types';
import { getStoryRouteTone } from './rules';

export function isSnowdinGenocide(flags: StoryFlags): boolean {
  return getStoryRouteTone(flags) === 'genocide';
}

export function hasAnyDogKilled(flags: StoryFlags): boolean {
  return (
    flags.doggoOutcome === 'killed' ||
    flags.dogsCoupleOutcome === 'killed' ||
    flags.lesserDogOutcome === 'killed' ||
    flags.greaterDogOutcome === 'killed'
  );
}

export function countDogsSpared(flags: StoryFlags): number {
  let n = 0;
  if (flags.doggoOutcome === 'spared') n++;
  if (flags.dogsCoupleOutcome === 'spared') n++;
  if (flags.lesserDogOutcome === 'spared') n++;
  if (flags.greaterDogOutcome === 'spared') n++;
  return n;
}

export function countDogsKilled(flags: StoryFlags): number {
  let n = 0;
  if (flags.doggoOutcome === 'killed') n++;
  if (flags.dogsCoupleOutcome === 'killed') n++;
  if (flags.lesserDogOutcome === 'killed') n++;
  if (flags.greaterDogOutcome === 'killed') n++;
  return n;
}

export function parseCsvSet(raw: unknown): Set<string> {
  if (typeof raw !== 'string' || !raw.trim()) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

export function addCsvEntry(raw: unknown, entry: string): string {
  const set = parseCsvSet(raw);
  set.add(entry);
  return Array.from(set).join(',');
}

export function countLibraryBooksRead(flags: StoryFlags): number {
  return parseCsvSet(flags.snowdinLibraryBooksRead).size;
}

export function countZackNewPuzzlesSolved(flags: StoryFlags): number {
  let n = 0;
  if (flags.zpWindSolved) n++;
  if (flags.zpDialSolved) n++;
  if (flags.zpIceSolved) n++;
  if (flags.zpBellSolved) n++;
  if (flags.zpScaleSolved) n++;
  return n;
}

// =============================================================================
// FISHING SYSTEM (snowdin_frozen_river) — optional, quick, fun, non-grindy
// =============================================================================
export interface FishingCatch {
  id: string;
  name: string;
  kind: 'common' | 'curious' | 'funny' | 'rare';
  goldBonus: number;
  itemId?: string;
  text: string;
}

export const SNOWDIN_FISH_TABLE: FishingCatch[] = [
  {
    id: 'old_boot',
    name: 'Bota Congelada',
    kind: 'funny',
    goldBonus: 0,
    text: '* Você puxa com toda a força... e sai uma bota esquerda tamanho 42 cheia de neve. O pescador jura que não é dele.',
  },
  {
    id: 'ice_sardine',
    name: 'Sardinha Cintilante',
    kind: 'common',
    goldBonus: 4,
    text: '* Uma sardinha prateada salta da água gelada, solta um espirro minúsculo e devolve uma moedinha brilhante (+4G) antes de mergulhar de volta!',
  },
  {
    id: 'lost_mitten',
    name: 'Luva Perdida',
    kind: 'curious',
    goldBonus: 5,
    text: '* Uma luva de lã vermelha com o nome "Z." quase apagado — espera, tem 5G dobrados no pulso para "emergência de chocolate quente".',
  },
  {
    id: 'paper_boat',
    name: 'Barquinho Impermeável',
    kind: 'curious',
    goldBonus: 0,
    text: '* Um barquinho feito com página de revista velha. Dentro está rabiscado: "Se chegar na superfície, me manda um cartão-postal".',
  },
  {
    id: 'soggy_comic',
    name: 'Gibi Encharcado',
    kind: 'funny',
    goldBonus: 3,
    text: '* Um gibi de "Aventuras do Capitão Espaguete". As páginas estão coladas, mas alguém deixou 3G usando de marcador.',
  },
  {
    id: 'bone_icicle',
    name: 'Gelo em Forma de Osso',
    kind: 'funny',
    goldBonus: 6,
    text: '* Um pedacinho de gelo polido em formato suspeitamente familiar de osso. Você guarda como lembrança (+6G de gorjeta do pescador).',
  },
  {
    id: 'frost_crystal',
    name: 'Cristal de Geada',
    kind: 'rare',
    goldBonus: 12,
    itemId: 'river_cocoa',
    text: '* Plim! A linha vibra diferente e surge um cristal azul-prateado que não derrete nas mãos! O pescador vibra e te oferece uma caneca térmica (+12G e Chocolate do Rio)!',
  },
];

export function rollFishingCatch(flags: StoryFlags, seedOverride?: number): FishingCatch {
  const count = Number(flags.snowdinFishCount ?? 0);
  const seen = parseCsvSet(flags.snowdinFishLog);
  const rareAlready = Boolean(flags.snowdinFishRareFound);

  // Guarantee fun variety and ensure rare catch appears smoothly without grinding
  if (!rareAlready && count >= 3 && (seedOverride === undefined || seedOverride % 2 === 0)) {
    return SNOWDIN_FISH_TABLE[SNOWDIN_FISH_TABLE.length - 1];
  }

  const candidates = SNOWDIN_FISH_TABLE.filter((c) => {
    if (c.kind === 'rare' && rareAlready) return false;
    return true;
  });

  if (seedOverride !== undefined) {
    return candidates[Math.abs(seedOverride) % candidates.length];
  }

  const unseen = candidates.filter((c) => !seen.has(c.id));
  if (unseen.length > 0 && count < 6) {
    const pool = unseen.filter((c) => c.kind !== 'rare' || count >= 2);
    if (pool.length > 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

// =============================================================================
// 5 NEW ORIGINAL ZACK PUZZLES — internal logic & solutions ONLY here
// (Never expose solutions in normal dialogues, report, or final message!)
// =============================================================================

export type WindDir = 0 | 1 | 2 | 3; // 0=N, 1=L, 2=S, 3=O
export const WIND_LABELS: Record<WindDir, string> = {
  0: 'Norte',
  1: 'Leste',
  2: 'Sul',
  3: 'Oeste',
};

// Puzzle 1: Bússola dos Ventos Congelados (Orientation & Deduction)
export function windDirToSprite(dir: number): 'weathervane_n' | 'weathervane_e' | 'weathervane_s' | 'weathervane_w' {
  const d = ((Math.floor(dir) % 4) + 4) % 4;
  if (d === 0) return 'weathervane_n';
  if (d === 1) return 'weathervane_e';
  if (d === 2) return 'weathervane_s';
  return 'weathervane_w';
}

export function evaluateWindCompass(a: number, b: number, c: number, d: number): 'none' | 'normal' | 'alt' {
  const na = ((a % 4) + 4) % 4;
  const nb = ((b % 4) + 4) % 4;
  const nc = ((c % 4) + 4) % 4;
  const nd = ((d % 4) + 4) % 4;
  // Standard calibration
  if (na === 3 && nb === 1 && nc === 0 && nd === 1) return 'normal';
  // Alternative reversed underground wind calibration
  if (na === 1 && nb === 3 && nc === 2 && nd === 3) return 'alt';
  return 'none';
}

// Puzzle 2: Cofre da Patrulha (Deductive Elimination — 3 unique emblems)
export const DIAL_EMBLEMS: Record<number, string> = {
  0: 'Estrela',
  1: 'Cachecol',
  2: 'Bota',
};

export function dialToSprite(val: number): 'patrol_dial_0' | 'patrol_dial_1' | 'patrol_dial_2' {
  const v = ((Math.floor(val) % 3) + 3) % 3;
  if (v === 0) return 'patrol_dial_0';
  if (v === 1) return 'patrol_dial_1';
  return 'patrol_dial_2';
}

export function evaluatePatrolVault(d1: number, d2: number, d3: number): boolean {
  return d1 % 3 === 0 && d2 % 3 === 1 && d3 % 3 === 2;
}

// Puzzle 3: Rota do Gelo Fino (Single-visit orthogonal path on 3x2 grid)
// Layout:
//   [1] [2] [3]
//   [4] [5] [6]
const ICE_ADJACENCY: Record<number, number[]> = {
  1: [2, 4],
  2: [1, 3, 5],
  3: [2, 6],
  4: [1, 5],
  5: [2, 4, 6],
  6: [3, 5],
};

export function parseIcePath(raw: unknown): number[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return raw
    .split('-')
    .map((s) => Number(s))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6);
}

export function stepIcePad(
  currentPath: number[],
  pad: number
): { status: 'added' | 'already' | 'invalid' | 'solved_normal' | 'solved_alt'; nextPath: number[] } {
  if (currentPath.length === 0) {
    if (pad !== 1 && pad !== 4) {
      return { status: 'invalid', nextPath: [] };
    }
    return { status: 'added', nextPath: [pad] };
  }
  if (currentPath.includes(pad)) {
    return { status: 'already', nextPath: currentPath };
  }
  const last = currentPath[currentPath.length - 1];
  if (!ICE_ADJACENCY[last]?.includes(pad)) {
    return { status: 'invalid', nextPath: currentPath };
  }
  const nextPath = [...currentPath, pad];
  if (nextPath.length === 6) {
    const start = nextPath[0];
    if (start === 1 && pad === 6) return { status: 'solved_normal', nextPath };
    if (start === 4 && pad === 3) return { status: 'solved_alt', nextPath };
    return { status: 'invalid', nextPath };
  }
  return { status: 'added', nextPath };
}

// Puzzle 4: Eco dos Sinos da Guarda (Memory & Rhythm Sequence)
// A=cyan, B=gold, C=red, D=green
const BELL_TARGET_SEQUENCE = ['red', 'cyan', 'green', 'gold', 'red'] as const;
export type BellColor = (typeof BELL_TARGET_SEQUENCE)[number];

export function stepBellSequence(
  currentStep: number,
  color: BellColor
): { status: 'progress' | 'wrong' | 'solved'; nextStep: number } {
  const safeStep = Math.max(0, Math.min(BELL_TARGET_SEQUENCE.length, Math.floor(currentStep)));
  if (safeStep >= BELL_TARGET_SEQUENCE.length) {
    return { status: 'solved', nextStep: safeStep };
  }
  if (BELL_TARGET_SEQUENCE[safeStep] === color) {
    const next = safeStep + 1;
    if (next >= BELL_TARGET_SEQUENCE.length) {
      return { status: 'solved', nextStep: next };
    }
    return { status: 'progress', nextStep: next };
  }
  return { status: 'wrong', nextStep: 0 };
}

// Puzzle 5: Balança de Suprimentos (Object Relationship / Weight Logic)
// bit 1 = blue (2), bit 2 = orange (3), bit 4 = white (4); optional snow pack = +1
export function computeScaleWeight(mask: number, hasSnowPack: boolean): number {
  let w = 0;
  if (mask & 1) w += 2;
  if (mask & 2) w += 3;
  if (mask & 4) w += 4;
  if (hasSnowPack) w += 1;
  return w;
}

export function evaluateBalanceScale(
  mask: number,
  hasSnowPack: boolean
): 'none' | 'under' | 'over' | 'solved_normal' | 'solved_alt' {
  const w = computeScaleWeight(mask, hasSnowPack);
  if (w === 6) {
    return hasSnowPack ? 'solved_alt' : 'solved_normal';
  }
  if (w === 0) return 'none';
  return w < 6 ? 'under' : 'over';
}

export function applyGenocideBypassForNewSnowdinRooms(flags: StoryFlags): void {
  if (!isSnowdinGenocide(flags)) return;
  flags.zpWindSolved = true;
  flags.zpDialSolved = true;
  flags.zpIceSolved = true;
  flags.zpBellSolved = true;
  flags.zpScaleSolved = true;
}

// Progressive hint selector (0 -> 1 -> 2 capped)
export function bumpHintLevel(flags: StoryFlags, key: 'zpWindHints' | 'zpDialHints' | 'zpIceHints' | 'zpBellHints' | 'zpScaleHints'): number {
  const cur = Number(flags[key] ?? 0);
  const next = Math.min(2, cur + 1);
  flags[key] = next;
  return next;
}
