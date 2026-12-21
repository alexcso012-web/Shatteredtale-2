import type { BattleBullet, DialogueLine } from './types';
import type { StoryRouteTone } from './rules';
import type { BattleSpeechMood } from './battleSpeech';

// =============================================================================
// SHATTEREDTALE V3.3 — SISTEMA DEDICADO DAS BATALHAS DE ZACK
// =============================================================================
// Escopo estrito:
//   - Exatamente 4 poderes canônicos de Zack:
//     1. Ossos normais (brancos)
//     2. Ossos azuis (fique imóvel)
//     3. Ossos laranjas (mantenha-se em movimento)
//     4. Manipulação da alma azul (gravidade / pulos)
//   - ZERO conhecimento sobre resets, Gaster ou anomalias temporais.
//   - Rota Pacifista (e Neutra não-genocida): 12 rounds principais, HP 300,
//     ATK 10, DEF 5, captura em dano fatal (1 HP) com persistência de
//     capturas e opção de pular após 3 capturas (sem recompensas indevidas).
//   - Rota Genocida: 13 rounds principais, HP 440, ATK 14, DEF 8, sem captura,
//     sem proteção de 1 HP, sem pular, sem piadas/flertes/rendição.
// =============================================================================

export interface ArenaBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ZACK_BASE_ARENA: ArenaBox = { x: 102, y: 104, w: 116, h: 84 };

export const ZACK_PACIFIST_STATS = {
  hp: 300,
  maxHp: 300,
  atk: 10,
  def: 5,
  rounds: 12,
  difficultyLabel: '4/10 → 7/10',
} as const;

export const ZACK_GENOCIDE_STATS = {
  hp: 440,
  maxHp: 440,
  atk: 14,
  def: 8,
  rounds: 14,
  difficultyLabel: '9/10',
} as const;

export const ZACK_CAPTURES_FOR_SKIP = 3;

export const ZACK_COLORS = {
  white: '#ffffff',
  blue: '#38b6ff',
  orange: '#ff9632',
} as const;

export type ZackRule = 'normal' | 'blue' | 'orange';
export type ZackActionKind =
  | 'check'
  | 'talk'
  | 'compliment'
  | 'flirt'
  | 'challenge'
  | 'fight'
  | 'item'
  | 'mercy'
  | 'none';

export interface ZackBoneEvent {
  spawnAt: number; // segundos desde o início do round
  telegraph: number; // duração do aviso antes de mover/ativar
  life: number; // tempo ativo após o aviso
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rule: ZackRule;
  damage: number;
  waveAmp?: number;
  waveFreq?: number;
  waveAxis?: 'x' | 'y';
  accelX?: number;
  accelY?: number;
  bounce?: boolean;
  label?: string;
}

export interface ZackSoulSwitch {
  at: number;
  mode: 'red' | 'blue';
}

export interface ZackArenaKeyframe {
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ZackRoundDef {
  index: number; // 0-based
  number: number; // 1-based
  title: string;
  duration: number;
  initialSoulMode: 'red' | 'blue';
  soulSwitches?: ZackSoulSwitch[];
  arenaKeyframes?: ZackArenaKeyframe[];
  interruptAt?: number; // Pacifista Round 9
  interruptSpeech?: string;
  introLine: string;
  introMood: BattleSpeechMood;
  extraIntroLines?: string[];
  events: ZackBoneEvent[];
  postRoundFlag?: 'round9_interrupted' | 'round12_cleared' | 'round13_cleared' | 'round14_cleared';
  hint?: string;
}

export interface ZackBattleRuntime {
  route: StoryRouteTone;
  isGenocide: boolean;
  roundIndex: number; // 0-based round atual (ou próximo)
  roundElapsed: number;
  spawnCursor: number; // índice próximo evento em activeRound.events
  activeRound: ZackRoundDef | null;
  interruptedThisRound: boolean;
  lastAction: ZackActionKind;
  actionCounts: Record<string, number>;
  hitsTakenThisRound: number;
  totalHitsTaken: number;
  attackedOnce: boolean;
  attackCount: number;
  usedItemCount: number;
  respectShown: boolean;
  provoked: boolean;
  flustered: boolean;
  round9Interrupted: boolean;
  round12Cleared: boolean;
  round13Cleared: boolean;
  round14Cleared: boolean;
  falseMercyTriggered: boolean;
  falseMercyChoice: 'none' | 'fight' | 'mercy';
  usedLines: string[];
  currentArena: ArenaBox;
  pendingSpeech: string | null;
  pendingMood: BattleSpeechMood | null;
  captureDialogueIndex: number;
  captureOptionsOpen: boolean;
  captureCountAtStart: number;
  captureChoiceIdx: number;
  captureActiveLines: string[];
  lastRoundDodgedClean: boolean;
  openingShown: boolean;
}

export function createZackBattleRuntime(route: StoryRouteTone, captures: number): ZackBattleRuntime {
  const isGenocide = route === 'genocide';
  return {
    route,
    isGenocide,
    roundIndex: 0,
    roundElapsed: 0,
    spawnCursor: 0,
    activeRound: null,
    interruptedThisRound: false,
    lastAction: 'none',
    actionCounts: {},
    hitsTakenThisRound: 0,
    totalHitsTaken: 0,
    attackedOnce: false,
    attackCount: 0,
    usedItemCount: 0,
    respectShown: false,
    provoked: false,
    flustered: false,
    round9Interrupted: false,
    round12Cleared: false,
    round13Cleared: false,
    round14Cleared: false,
    falseMercyTriggered: false,
    falseMercyChoice: 'none',
    usedLines: [],
    currentArena: { ...ZACK_BASE_ARENA },
    pendingSpeech: null,
    pendingMood: null,
    captureDialogueIndex: 0,
    captureOptionsOpen: false,
    captureCountAtStart: Math.max(0, Math.floor(captures)),
    captureChoiceIdx: 0,
    captureActiveLines: [],
    lastRoundDodgedClean: false,
    openingShown: false,
  };
}

export function getZackStatsForRoute(route: StoryRouteTone) {
  return route === 'genocide' ? ZACK_GENOCIDE_STATS : ZACK_PACIFIST_STATS;
}

export function isZackCaptureAllowed(route: StoryRouteTone): boolean {
  return route !== 'genocide';
}

// =============================================================================
// CONSTRUTORES DE OSSOS (ESTILO LIMPO, JUSTO, LEGÍVEL)
// =============================================================================
const L = ZACK_BASE_ARENA.x; // 102
const T = ZACK_BASE_ARENA.y; // 104
const W = ZACK_BASE_ARENA.w; // 116
const H = ZACK_BASE_ARENA.h; // 84
const R = L + W; // 218
const B = T + H; // 188
const CX = L + W / 2; // 160
const CY = T + H / 2; // 146

function colorForRule(rule: ZackRule): string {
  return rule === 'blue' ? ZACK_COLORS.blue : rule === 'orange' ? ZACK_COLORS.orange : ZACK_COLORS.white;
}

function bone(
  spawnAt: number,
  x: number,
  y: number,
  vx: number,
  vy: number,
  w: number,
  h: number,
  rule: ZackRule = 'normal',
  damage = 10,
  life = 3.2,
  telegraph = 0.5,
  extra: Partial<ZackBoneEvent> = {}
): ZackBoneEvent {
  return { spawnAt, telegraph, life, x, y, vx, vy, w, h, rule, damage, ...extra };
}

/** Cria um par de ossos verticais (topo + base) deixando uma abertura justa em `gapY`. */
function boneGateFromSide(
  ev: ZackBoneEvent[],
  spawnAt: number,
  fromLeft: boolean,
  speed: number,
  gapY: number,
  gapH: number,
  damage: number,
  rule: ZackRule = 'normal',
  width = 8,
  telegraph = 0.52
): void {
  const sx = fromLeft ? L - 8 : R + 8;
  const vx = fromLeft ? speed : -speed;
  const life = Math.max(2.2, (W + 46) / Math.max(20, speed));
  const topH = Math.max(0, gapY - gapH / 2 - T);
  const botTop = gapY + gapH / 2;
  const botH = Math.max(0, B - botTop);
  if (topH >= 8) {
    ev.push(bone(spawnAt, sx, T + topH / 2, vx, 0, width, topH, rule, damage, life, telegraph));
  }
  if (botH >= 8) {
    ev.push(bone(spawnAt, sx, botTop + botH / 2, vx, 0, width, botH, rule, damage, life, telegraph));
  }
}

/** Cria uma varredura vertical completa (azul = pare, laranja = mova). */
function colorSweep(
  ev: ZackBoneEvent[],
  spawnAt: number,
  fromLeft: boolean,
  speed: number,
  rule: 'blue' | 'orange',
  damage: number,
  height = H - 6,
  telegraph = 0.58
): void {
  const sx = fromLeft ? L - 9 : R + 9;
  const vx = fromLeft ? speed : -speed;
  const life = Math.max(2.2, (W + 50) / Math.max(20, speed));
  ev.push(bone(spawnAt, sx, CY, vx, 0, 9, height, rule, damage, life, telegraph));
}

/** Cria um osso de salto saindo do chão para alma azul. */
function lowJumpBone(
  ev: ZackBoneEvent[],
  spawnAt: number,
  fromLeft: boolean,
  speed: number,
  height: number,
  damage: number,
  rule: ZackRule = 'normal',
  width = 8,
  telegraph = 0.45
): void {
  const sx = fromLeft ? L - 8 : R + 8;
  const vx = fromLeft ? speed : -speed;
  const life = Math.max(2.2, (W + 48) / Math.max(20, speed));
  ev.push(bone(spawnAt, sx, B - height / 2, vx, 0, width, height, rule, damage, life, telegraph));
}

/** Cria um osso descendo do topo ou subindo da base (corredor horizontal). */
function verticalBone(
  ev: ZackBoneEvent[],
  spawnAt: number,
  x: number,
  fromTop: boolean,
  speed: number,
  w: number,
  h: number,
  damage: number,
  rule: ZackRule = 'normal',
  telegraph = 0.48
): void {
  const sy = fromTop ? T - 8 : B + 8;
  const vy = fromTop ? speed : -speed;
  const life = Math.max(2.0, (H + 46) / Math.max(20, speed));
  ev.push(bone(spawnAt, x, sy, 0, vy, w, h, rule, damage, life, telegraph));
}

export function zackEventToBullet(ev: ZackBoneEvent): BattleBullet {
  return {
    kind: 'bone',
    shape: 'bone',
    x: ev.x,
    y: ev.y,
    vx: ev.vx,
    vy: ev.vy,
    w: ev.w,
    h: ev.h,
    radius: Math.max(3, Math.min(ev.w, ev.h) / 2),
    damage: ev.damage,
    age: 0,
    delay: ev.telegraph,
    maxAge: ev.telegraph + ev.life,
    rule: ev.rule === 'normal' ? undefined : ev.rule,
    color: colorForRule(ev.rule),
    waveAmp: ev.waveAmp,
    waveFreq: ev.waveFreq,
    waveAxis: ev.waveAxis,
    accelX: ev.accelX,
    accelY: ev.accelY,
    bounce: ev.bounce,
  };
}

export function interpolateZackArena(
  keyframes: ZackArenaKeyframe[] | undefined,
  elapsed: number
): ArenaBox {
  if (!keyframes || keyframes.length === 0) return { ...ZACK_BASE_ARENA };
  if (elapsed <= keyframes[0].at) {
    const k = keyframes[0];
    return { x: k.x, y: k.y, w: k.w, h: k.h };
  }
  const last = keyframes[keyframes.length - 1];
  if (elapsed >= last.at) {
    return { x: last.x, y: last.y, w: last.w, h: last.h };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (elapsed >= a.at && elapsed <= b.at) {
      const span = Math.max(0.001, b.at - a.at);
      const t = (elapsed - a.at) / span;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        w: a.w + (b.w - a.w) * t,
        h: a.h + (b.h - a.h) * t,
      };
    }
  }
  return { ...ZACK_BASE_ARENA };
}

// =============================================================================
// 12 ROUNDS PACIFISTAS (4/10 → 7/10, ~173s puro desvio / ~3.5–4.5 min total)
// =============================================================================
function buildPacifistRounds(): ZackRoundDef[] {
  const D = ZACK_PACIFIST_STATS.atk; // 10
  const rounds: ZackRoundDef[] = [];

  // ROUND 1 — Aquecimento (11.0s)
  {
    const ev: ZackBoneEvent[] = [];
    const heights = [18, 22, 16, 26, 20, 24, 18, 22];
    heights.forEach((h, i) => {
      lowJumpBone(ev, 0.3 + i * 1.0, i % 2 === 0, 44 + (i % 2) * 4, h, D, 'normal', 7, 0.5);
    });
    // Último osso bem mais lento e cômico
    lowJumpBone(ev, 8.4, true, 24, 20, D, 'normal', 9, 0.6);
    rounds.push({
      index: 0,
      number: 1,
      title: 'Aquecimento',
      duration: 11.0,
      initialSoulMode: 'red',
      introLine: 'Vamos começar leve! Mostra que você acompanha o ritmo dos meus ossos!',
      introMood: 'proud',
      events: ev,
      hint: 'OSSOS BRANCOS = DESVIE',
    });
  }

  // ROUND 2 — A primeira regra (12.0s)
  {
    const ev: ZackBoneEvent[] = [];
    boneGateFromSide(ev, 0.3, true, 48, CY - 10, 38, D, 'normal', 8);
    boneGateFromSide(ev, 1.8, false, 50, CY + 12, 32, D, 'normal', 8);
    boneGateFromSide(ev, 3.3, true, 52, CY - 2, 38, D, 'normal', 8);
    boneGateFromSide(ev, 4.9, false, 54, CY - 14, 30, D, 'normal', 8);
    boneGateFromSide(ev, 6.5, true, 54, CY + 10, 36, D, 'normal', 8);
    // Fecho com osso maior
    lowJumpBone(ev, 8.4, false, 40, 36, D, 'normal', 11, 0.65);
    rounds.push({
      index: 1,
      number: 2,
      title: 'A primeira regra',
      duration: 12.0,
      initialSoulMode: 'red',
      introLine: 'A primeira regra de um duelo justo: sempre existe uma abertura se você olhar bem!',
      introMood: 'talking',
      events: ev,
    });
  }

  // ROUND 3 — O primeiro salto (14.0s) — INTRODUÇÃO DA ALMA AZUL
  {
    const ev: ZackBoneEvent[] = [];
    // Começa com explicação clara antes de exigir domínio
    lowJumpBone(ev, 1.4, true, 42, 16, D, 'normal', 7, 0.65);
    lowJumpBone(ev, 3.0, false, 44, 18, D, 'normal', 7, 0.6);
    lowJumpBone(ev, 4.5, true, 48, 22, D, 'normal', 7, 0.55);
    lowJumpBone(ev, 6.0, false, 50, 16, D, 'normal', 7, 0.55);
    lowJumpBone(ev, 7.3, true, 52, 26, D, 'normal', 8, 0.55);
    lowJumpBone(ev, 8.9, false, 46, 18, D, 'normal', 7, 0.55);
    // Controle da altura do pulo no final (toca-e-solta vs segura)
    lowJumpBone(ev, 10.2, true, 50, 14, D, 'normal', 7, 0.5);
    ev.push(bone(10.2, L - 8, B - 48, 50, 0, 7, 22, 'normal', D, 3.2, 0.5));
    lowJumpBone(ev, 11.7, false, 46, 28, D, 'normal', 8, 0.55);
    rounds.push({
      index: 2,
      number: 3,
      title: 'O primeiro salto',
      duration: 14.0,
      initialSoulMode: 'blue',
      introLine: 'Agora o meu truque favorito: ALMA AZUL! A gravidade puxou você — aperte [↑ / Z] pra pular e solte pra um pulo curtinho!',
      introMood: 'happy',
      events: ev,
      hint: 'ALMA AZUL: ▲/Z PULA',
    });
  }

  // ROUND 4 — Azul e laranja (13.5s) — INTRODUÇÃO DOS OSSOS AZUIS E LARANJAS
  {
    const ev: ZackBoneEvent[] = [];
    colorSweep(ev, 0.8, true, 46, 'blue', D, H - 6, 0.72);
    colorSweep(ev, 2.9, false, 48, 'orange', D, H - 6, 0.72);
    colorSweep(ev, 5.0, true, 52, 'blue', D, H - 6, 0.65);
    colorSweep(ev, 6.9, false, 54, 'orange', D, H - 6, 0.65);
    // Curta combinação final
    boneGateFromSide(ev, 8.9, true, 52, CY, 36, D, 'normal', 8, 0.55);
    colorSweep(ev, 10.3, false, 54, 'blue', D, H - 6, 0.62);
    colorSweep(ev, 11.6, true, 56, 'orange', D, H - 6, 0.58);
    rounds.push({
      index: 3,
      number: 4,
      title: 'Azul e laranja',
      duration: 13.5,
      initialSoulMode: 'red',
      introLine: 'Regra de ouro da Guarda Real: osso AZUL você fica PARADINHA. Osso LARANJA você continua se MEXENDO!',
      introMood: 'proud',
      events: ev,
      hint: 'AZUL=PARE | LARANJA=MOVA',
    });
  }

  // ROUND 5 — O recruta orgulhoso (14.0s)
  {
    const ev: ZackBoneEvent[] = [];
    const heights = [18, 30, 22, 32, 16, 26];
    heights.forEach((h, i) => {
      lowJumpBone(ev, 0.4 + i * 1.15, i % 2 === 0, 56, h, D, 'normal', 8, 0.48);
      if (i === 1) colorSweep(ev, 2.2, false, 58, 'blue', D, H - 8, 0.62);
      if (i === 3) colorSweep(ev, 5.2, true, 60, 'orange', D, H - 8, 0.6);
    });
    // Obstáculos combinados no trecho final
    lowJumpBone(ev, 8.1, true, 54, 24, D, 'normal', 8, 0.5);
    colorSweep(ev, 9.2, false, 58, 'blue', D, H - 8, 0.62);
    colorSweep(ev, 10.6, true, 60, 'orange', D, H - 8, 0.58);
    lowJumpBone(ev, 11.9, false, 56, 26, D, 'normal', 8, 0.48);
    rounds.push({
      index: 4,
      number: 5,
      title: 'O recruta orgulhoso',
      duration: 14.0,
      initialSoulMode: 'blue',
      introLine: 'Só duas semanas na Guarda Real e a Undyne já me deu uma bronca por inventar combinações demais!',
      introMood: 'proud',
      events: ev,
    });
  }

  // ROUND 6 — A formação da Guarda (14.5s)
  {
    const ev: ZackBoneEvent[] = [];
    const gaps = [CY - 18, CY + 14, CY - 8, CY + 18, CY - 14, CY];
    gaps.forEach((g, i) => {
      boneGateFromSide(ev, 0.35 + i * 1.5, i % 2 === 0, 58 + i * 2, g, 32, D, 'normal', 8, 0.5);
      if (i === 2) colorSweep(ev, 4.1, false, 60, 'blue', D, H - 8, 0.62);
      if (i === 4) colorSweep(ev, 7.1, true, 60, 'blue', D, H - 8, 0.62);
    });
    // Sequência laranja final
    colorSweep(ev, 9.6, false, 64, 'orange', D, H - 8, 0.56);
    colorSweep(ev, 10.9, true, 66, 'orange', D, H - 8, 0.54);
    colorSweep(ev, 12.2, false, 68, 'orange', D, H - 8, 0.52);
    rounds.push({
      index: 5,
      number: 6,
      title: 'A formação da Guarda',
      duration: 14.5,
      initialSoulMode: 'red',
      introLine: 'Formação padrão da Guarda de Snowdin! Acha a brecha, respeita as cores e segue firme!',
      introMood: 'proud',
      events: ev,
    });
  }

  // ROUND 7 — A criatividade de Zack (15.0s)
  {
    const ev: ZackBoneEvent[] = [];
    // Ossos brancos variados
    boneGateFromSide(ev, 0.3, true, 56, CY - 12, 34, D, 'normal', 7, 0.48);
    boneGateFromSide(ev, 1.7, false, 58, CY + 12, 34, D, 'normal', 7, 0.48);
    // Ossos azuis em diagonal (trajetória diagonal de blocos limpos)
    ev.push(bone(3.0, L - 6, T + 14, 52, 26, 10, 10, 'blue', D, 3.0, 0.5));
    ev.push(bone(3.45, R + 6, T + 14, -52, 26, 10, 10, 'blue', D, 3.0, 0.5));
    ev.push(bone(3.9, L - 6, B - 14, 52, -26, 10, 10, 'blue', D, 3.0, 0.5));
    // Ondas laranjas
    colorSweep(ev, 5.2, true, 62, 'orange', D, H - 8, 0.54);
    colorSweep(ev, 6.4, false, 64, 'orange', D, H - 8, 0.54);
    // Corredor seguro móvel
    for (let i = 0; i < 6; i++) {
      const gy = CY + Math.round(Math.sin(i * 0.9) * 18);
      boneGateFromSide(ev, 7.6 + i * 0.95, i % 2 === 0, 62, gy, 34, D, 'normal', 7, 0.46);
    }
    rounds.push({
      index: 6,
      number: 7,
      title: 'A criatividade de Zack',
      duration: 15.0,
      initialSoulMode: 'red',
      introLine: 'O Blue vive dizendo que eu penso demais nos meus ataques... mas aposto que você nunca viu um treino igual a esse!',
      introMood: 'happy',
      events: ev,
    });
  }

  // ROUND 8 — A prova de resistência (16.0s)
  {
    const ev: ZackBoneEvent[] = [];
    // Pulos curtos e longos alternados
    lowJumpBone(ev, 0.3, true, 58, 16, D, 'normal', 7, 0.46);
    ev.push(bone(0.3, L - 8, B - 48, 58, 0, 7, 20, 'normal', D, 3.2, 0.46));
    lowJumpBone(ev, 1.5, false, 60, 28, D, 'normal', 8, 0.46);
    lowJumpBone(ev, 2.75, true, 62, 18, D, 'normal', 7, 0.44);
    colorSweep(ev, 4.0, false, 62, 'blue', D, H - 6, 0.56);
    colorSweep(ev, 5.2, true, 64, 'orange', D, H - 6, 0.52);
    lowJumpBone(ev, 6.45, false, 64, 26, D, 'normal', 8, 0.44);
    lowJumpBone(ev, 7.45, true, 66, 20, D, 'normal', 7, 0.44);
    colorSweep(ev, 8.6, true, 64, 'blue', D, H - 6, 0.54);
    colorSweep(ev, 9.7, false, 68, 'orange', D, H - 6, 0.52);
    // Fecho com intervalos mais curtos
    lowJumpBone(ev, 10.9, true, 68, 22, D, 'normal', 7, 0.42);
    lowJumpBone(ev, 11.75, false, 70, 28, D, 'normal', 8, 0.42);
    lowJumpBone(ev, 12.6, true, 70, 18, D, 'normal', 7, 0.42);
    colorSweep(ev, 13.7, false, 66, 'blue', D, H - 6, 0.52);
    rounds.push({
      index: 7,
      number: 8,
      title: 'A prova de resistência',
      duration: 16.0,
      initialSoulMode: 'blue',
      introLine: 'Você ainda tá de pé?! Ok, vamos testar esse fôlego de verdade!',
      introMood: 'proud',
      events: ev,
    });
  }

  // ROUND 9 — O ataque especial (13.0s) — AUTO-INTERROMPIDO EM 9.2s!
  {
    const ev: ZackBoneEvent[] = [];
    // Combina os 4 poderes e fecha a arena progressivamente
    lowJumpBone(ev, 0.4, true, 60, 22, D, 'normal', 8, 0.5);
    colorSweep(ev, 1.5, false, 62, 'blue', D, H - 6, 0.56);
    lowJumpBone(ev, 2.9, false, 62, 24, D, 'normal', 8, 0.48);
    colorSweep(ev, 4.0, true, 64, 'orange', D, H - 6, 0.52);
    // Ossos laterais e superiores começam a fechar
    boneGateFromSide(ev, 5.4, true, 54, CY, 30, D, 'normal', 9, 0.5);
    boneGateFromSide(ev, 5.4, false, 54, CY, 30, D, 'normal', 9, 0.5);
    verticalBone(ev, 6.9, L + 22, true, 40, 10, 24, D, 'blue', 0.55);
    verticalBone(ev, 6.9, R - 22, true, 40, 10, 24, D, 'blue', 0.55);
    // Formação final se fecha... e Zack PARA antes de ferir Frisk!
    ev.push(bone(8.1, L + 4, CY, 24, 0, 10, H - 8, 'normal', D, 3.2, 0.6));
    ev.push(bone(8.1, R - 4, CY, -24, 0, 10, H - 8, 'normal', D, 3.2, 0.6));
    rounds.push({
      index: 8,
      number: 9,
      title: 'O ataque especial',
      duration: 13.0,
      initialSoulMode: 'blue',
      soulSwitches: [{ at: 5.0, mode: 'red' }],
      arenaKeyframes: [
        { at: 0, x: L, y: T, w: W, h: H },
        { at: 5.0, x: L, y: T, w: W, h: H },
        { at: 9.0, x: L + 22, y: T + 12, w: W - 44, h: H - 24 },
        { at: 9.5, x: L, y: T, w: W, h: H },
      ],
      interruptAt: 9.2,
      interruptSpeech: '...Espera. Isso poderia machucar você de verdade. Hm. Talvez eu tenha exagerado.',
      postRoundFlag: 'round9_interrupted',
      introLine: 'Atenção total! A FORMAÇÃO DEFINITIVA DOS OSSOS!!',
      introMood: 'proud',
      events: ev,
      hint: 'ATAQUE ESPECIAL!',
    });
  }

  // ROUND 10 — O combate sério (16.0s) — alterna alma vermelha e azul + 3 ondas
  {
    const ev: ZackBoneEvent[] = [];
    // Onda 1 (Vermelha)
    boneGateFromSide(ev, 0.3, true, 64, CY - 16, 30, D, 'normal', 8, 0.44);
    boneGateFromSide(ev, 1.35, false, 66, CY + 14, 30, D, 'normal', 8, 0.44);
    colorSweep(ev, 2.5, true, 66, 'orange', D, H - 6, 0.5);
    // Onda 2 (Azul)
    lowJumpBone(ev, 4.4, false, 64, 24, D, 'normal', 8, 0.44);
    colorSweep(ev, 5.5, true, 66, 'blue', D, H - 6, 0.54);
    lowJumpBone(ev, 6.7, true, 66, 26, D, 'normal', 8, 0.44);
    colorSweep(ev, 7.9, false, 68, 'orange', D, H - 6, 0.5);
    // Onda 3 (Vermelha — 3 brechas diferentes!)
    boneGateFromSide(ev, 9.8, true, 68, CY + 18, 28, D, 'normal', 8, 0.44);
    boneGateFromSide(ev, 10.95, false, 70, CY - 18, 28, D, 'normal', 8, 0.44);
    boneGateFromSide(ev, 12.1, true, 72, CY, 28, D, 'normal', 8, 0.44);
    colorSweep(ev, 13.4, false, 68, 'blue', D, H - 6, 0.5);
    rounds.push({
      index: 9,
      number: 10,
      title: 'O combate sério',
      duration: 16.0,
      initialSoulMode: 'red',
      soulSwitches: [
        { at: 4.1, mode: 'blue' },
        { at: 9.4, mode: 'red' },
      ],
      introLine: 'Ok, sem exageros perigosos — só técnica pura! Vamos ver você se adaptar às mudanças!',
      introMood: 'talking',
      events: ev,
    });
  }

  // ROUND 11 — A última formação (16.5s)
  {
    const ev: ZackBoneEvent[] = [];
    // Ossos do topo e dos lados combinando os 4 poderes
    verticalBone(ev, 0.4, L + 28, true, 46, 9, 28, D, 'normal', 0.48);
    verticalBone(ev, 0.4, R - 28, true, 46, 9, 28, D, 'normal', 0.48);
    colorSweep(ev, 1.8, true, 66, 'blue', D, H - 6, 0.54);
    boneGateFromSide(ev, 3.2, false, 68, CY - 10, 30, D, 'normal', 8, 0.44);
    colorSweep(ev, 4.5, true, 70, 'orange', D, H - 6, 0.5);
    // Troca para alma azul
    lowJumpBone(ev, 6.2, true, 66, 22, D, 'normal', 8, 0.44);
    verticalBone(ev, 7.0, CX, true, 48, 10, 26, D, 'orange', 0.5);
    lowJumpBone(ev, 8.2, false, 68, 28, D, 'normal', 8, 0.44);
    colorSweep(ev, 9.5, true, 68, 'blue', D, H - 6, 0.52);
    // Reta final mais veloz e justa
    lowJumpBone(ev, 11.0, false, 72, 20, D, 'normal', 7, 0.42);
    lowJumpBone(ev, 11.9, true, 74, 24, D, 'normal', 7, 0.42);
    colorSweep(ev, 13.0, false, 74, 'orange', D, H - 6, 0.48);
    lowJumpBone(ev, 14.0, true, 72, 22, D, 'normal', 7, 0.42);
    rounds.push({
      index: 10,
      number: 11,
      title: 'A última formação',
      duration: 16.5,
      initialSoulMode: 'red',
      soulSwitches: [{ at: 5.9, mode: 'blue' }],
      introLine: 'Tudo o que eu treinei nessas duas semanas — de cima, dos lados, azul e laranja!',
      introMood: 'proud',
      events: ev,
    });
  }

  // ROUND 12 — O último esforço (17.5s) — sobrevivendo, Zack abaixa os ossos e fica POUPÁVEL!
  {
    const ev: ZackBoneEvent[] = [];
    // Ondas brancas
    boneGateFromSide(ev, 0.35, true, 66, CY + 10, 32, D, 'normal', 8, 0.46);
    boneGateFromSide(ev, 1.55, false, 68, CY - 10, 32, D, 'normal', 8, 0.46);
    // Sequência azul-laranja
    colorSweep(ev, 3.0, true, 68, 'blue', D, H - 6, 0.54);
    colorSweep(ev, 4.3, false, 70, 'orange', D, H - 6, 0.5);
    colorSweep(ev, 5.6, true, 70, 'blue', D, H - 6, 0.52);
    // Corredor se fechando suavemente
    for (let i = 0; i < 4; i++) {
      const gap = Math.max(24, 38 - i * 4);
      boneGateFromSide(ev, 7.1 + i * 1.15, i % 2 === 0, 68, CY + (i % 2 ? -6 : 6), gap, D, 'normal', 8, 0.45);
    }
    // Pausa cômica e o último osso bem lento!
    ev.push(bone(12.8, R + 8, B - 12, -22, 0, 12, 16, 'normal', D, 4.6, 0.7));
    rounds.push({
      index: 11,
      number: 12,
      title: 'O último esforço',
      duration: 17.5,
      initialSoulMode: 'red',
      arenaKeyframes: [
        { at: 0, x: L, y: T, w: W, h: H },
        { at: 7.0, x: L, y: T, w: W, h: H },
        { at: 11.4, x: L + 14, y: T + 8, w: W - 28, h: H - 16 },
        { at: 12.6, x: L, y: T, w: W, h: H },
      ],
      postRoundFlag: 'round12_cleared',
      introLine: '*Huff... huff...* Tá bom! Meu último esforço — só mais um pouquinho!',
      introMood: 'flustered',
      events: ev,
      hint: 'ÚLTIMO ESFORÇO!',
    });
  }

  return rounds;
}

// =============================================================================
// 13 ROUNDS GENOCIDAS (9/10, ~224.5s puro desvio / ~4.5–5.5 min total)
// =============================================================================
function buildGenocideRounds(): ZackRoundDef[] {
  const D = ZACK_GENOCIDE_STATS.atk; // 14
  const rounds: ZackRoundDef[] = [];

  // ROUND 1 — Sem brincadeiras (13.0s)
  // Inicia com alma azul para compatibilidade com a mecânica de gravidade desde o começo
  {
    const ev: ZackBoneEvent[] = [];
    lowJumpBone(ev, 0.3, true, 72, 22, D, 'normal', 8, 0.4);
    lowJumpBone(ev, 0.95, false, 74, 26, D, 'normal', 8, 0.4);
    colorSweep(ev, 1.9, true, 78, 'orange', D, H - 6, 0.48);
    colorSweep(ev, 3.65, false, 78, 'blue', D, H - 6, 0.48);
    lowJumpBone(ev, 5.1, true, 78, 28, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 5.75, false, 80, 20, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 6.55, true, 80, 24, D, 'normal', 8, 0.38);
    colorSweep(ev, 7.6, true, 80, 'blue', D, H - 6, 0.48);
    colorSweep(ev, 8.65, false, 82, 'orange', D, H - 6, 0.46);
    lowJumpBone(ev, 9.8, false, 82, 26, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 10.6, true, 82, 22, D, 'normal', 8, 0.38);
    rounds.push({
      index: 0,
      number: 1,
      title: 'O irmão de alguém',
      duration: 13.0,
      initialSoulMode: 'blue',
      introLine: '...',
      extraIntroLines: [
        'Você sabe...',
        'Eu estava esperando que a gente não precisasse chegar a isso.',
        'Meu irmão sempre dizia que eu falava demais.',
        'Então vou tentar ser breve.',
        'Pare. Por favor.',
      ],
      introMood: 'sad',
      events: ev,
      hint: 'AZUL=PARE | LARANJA=MOVA',
    });
  }

  // ROUND 2 — A Guarda Real (14.0s)
  {
    const ev: ZackBoneEvent[] = [];
    for (let i = 0; i < 4; i++) {
      boneGateFromSide(ev, 0.3 + i * 1.45, i % 2 === 0, 74 + i * 2, CY + (i % 2 ? -12 : 12), 28, D, 'normal', 8, 0.42);
      if (i % 2 === 0) {
        ev.push(bone(0.95 + i * 1.45, CX, T - 8, 0, 62, 10, 28, 'orange', D, 2.4, 0.45));
      } else {
        colorSweep(ev, 1.0 + i * 1.45, false, 78, 'blue', D, H - 6, 0.48);
      }
    }
    // Corredor estreito no final
    for (let i = 0; i < 4; i++) {
      boneGateFromSide(ev, 6.7 + i * 1.15, i % 2 === 0, 78, CY + (i - 1.5) * 6, 22, D, 'normal', 8, 0.4);
    }
    rounds.push({
      index: 1,
      number: 2,
      title: 'Guarda Real',
      duration: 14.0,
      initialSoulMode: 'red',
      introLine: 'Eu treinei bastante para chegar até aqui.',
      extraIntroLines: [
        'Não foi fácil.',
        'Mas ser um Guarda Real significa proteger as pessoas.',
        'E é exatamente isso que vou fazer.',
      ],
      introMood: 'angry',
      events: ev,
    });
  }

  // ROUND 3 — Ossos em formação (15.5s)
  {
    const ev: ZackBoneEvent[] = [];
    const vertXs = [L + 20, L + 92, L + 38, L + 78, L + 26, L + 90];
    for (let i = 0; i < 6; i++) {
      const gx = vertXs[i];
      verticalBone(ev, 0.3 + i * 1.22, gx, i % 2 === 0, 42 + i * 1.5, 10, 32, D, 'normal', 0.58);
      boneGateFromSide(ev, 0.82 + i * 1.22, i % 2 === 1, 70, CY + (i % 2 ? -14 : 14), 28, D, 'normal', 8, 0.48);
    }
    // Fecho com brecha azul exigente mas justa (sem cruzamento azul × normal)
    colorSweep(ev, 8.2, true, 76, 'blue', D, H - 6, 0.56);
    ev.push(bone(9.5, L - 8, CY - 16, 70, 0, 10, 26, 'normal', D, 2.8, 0.5));
    colorSweep(ev, 10.6, false, 78, 'orange', D, H - 6, 0.54);
    boneGateFromSide(ev, 12.0, true, 76, CY + 10, 26, D, 'normal', 8, 0.46);
    colorSweep(ev, 13.45, false, 78, 'blue', D, H - 6, 0.54);
    rounds.push({
      index: 2,
      number: 3,
      title: 'Movimento!',
      duration: 16.2,
      initialSoulMode: 'red',
      introLine: 'Ah, sim! Essa parte é importante!',
      extraIntroLines: [
        'O azul exige calma.',
        'O laranja exige movimento.',
        'Não se preocupe. Eu não vou facilitar só porque expliquei!',
      ],
      introMood: 'angry',
      events: ev,
    });
  }

  // ROUND 4 — A alma sob pressão (15.5s)
  {
    const ev: ZackBoneEvent[] = [];
    lowJumpBone(ev, 0.3, true, 74, 24, D, 'normal', 8, 0.4);
    ev.push(bone(1.2, L + 28, B - 12, 0, 0, 12, 22, 'blue', D, 1.5, 0.45));
    lowJumpBone(ev, 2.0, false, 78, 30, D, 'normal', 8, 0.4);
    colorSweep(ev, 3.3, true, 80, 'orange', D, H - 6, 0.48);
    lowJumpBone(ev, 4.6, false, 80, 18, D, 'normal', 8, 0.4);
    lowJumpBone(ev, 5.5, true, 82, 32, D, 'normal', 8, 0.4);
    colorSweep(ev, 6.9, false, 82, 'blue', D, H - 6, 0.48);
    lowJumpBone(ev, 8.2, true, 84, 26, D, 'normal', 8, 0.38);
    colorSweep(ev, 9.3, true, 84, 'orange', D, H - 6, 0.46);
    lowJumpBone(ev, 10.6, false, 84, 20, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 11.4, true, 86, 30, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 12.6, false, 84, 24, D, 'normal', 8, 0.38);
    rounds.push({
      index: 3,
      number: 4,
      title: 'Criatividade',
      duration: 15.5,
      initialSoulMode: 'blue',
      introLine: 'Meu irmão sempre foi melhor em improvisar.',
      extraIntroLines: [
        'Mas eu também tenho minhas próprias ideias!',
        'E algumas delas são... bem dolorosas.',
      ],
      introMood: 'angry',
      events: ev,
      hint: 'ALMA AZUL: ▲/Z PULA',
    });
  }

  // ROUND 5 — A primeira hesitação (16.0s)
  {
    const ev: ZackBoneEvent[] = [];
    // Formação circular fechando lentamente
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ev.push(
        bone(
          0.4 + k * 0.08,
          CX + Math.cos(a) * 56,
          CY + Math.sin(a) * 40,
          -Math.cos(a) * 18,
          -Math.sin(a) * 14,
          9,
          9,
          k % 2 === 0 ? 'normal' : 'blue',
          D,
          2.6,
          0.55
        )
      );
    }
    // Alternância rápida azul / laranja
    colorSweep(ev, 3.4, true, 82, 'blue', D, H - 6, 0.46);
    colorSweep(ev, 4.4, false, 84, 'orange', D, H - 6, 0.44);
    colorSweep(ev, 5.4, true, 84, 'blue', D, H - 6, 0.44);
    colorSweep(ev, 6.4, false, 86, 'orange', D, H - 6, 0.44);
    // Ossos brancos em diagonal
    for (let i = 0; i < 6; i++) {
      const left = i % 2 === 0;
      ev.push(bone(7.8 + i * 0.85, left ? L - 8 : R + 8, T + 12, left ? 72 : -72, 42, 9, 9, 'normal', D, 2.8, 0.42));
      ev.push(bone(7.8 + i * 0.85, left ? R + 8 : L - 8, B - 12, left ? -72 : 72, -42, 9, 9, 'normal', D, 2.8, 0.42));
    }
    colorSweep(ev, 13.4, true, 82, 'blue', D, H - 6, 0.48);
    rounds.push({
      index: 4,
      number: 5,
      title: 'Não vou desistir',
      duration: 16.0,
      initialSoulMode: 'red',
      introLine: 'Eu sei que você pode continuar.',
      extraIntroLines: [
        'Mas isso não significa que deve.',
        'Ainda dá tempo de parar.',
        'Eu não quero precisar machucar você.',
      ],
      introMood: 'sad',
      events: ev,
    });
  }

  // ROUND 6 — O que restou (16.5s)
  {
    const ev: ZackBoneEvent[] = [];
    for (let i = 0; i < 5; i++) {
      lowJumpBone(ev, 0.3 + i * 1.15, i % 2 === 0, 78 + i * 2, 20 + (i % 3) * 6, D, 'normal', 8, 0.4);
    }
    // Azul e laranja simultâneos em trajetos diferentes
    ev.push(bone(6.2, L - 8, B - 16, 78, 0, 10, 26, 'blue', D, 2.8, 0.48));
    ev.push(bone(6.2, R + 8, T + 22, -78, 0, 10, 32, 'orange', D, 2.8, 0.48));
    // Ondas sucessivas
    lowJumpBone(ev, 8.2, true, 82, 18, D, 'normal', 7, 0.38);
    lowJumpBone(ev, 9.0, false, 84, 28, D, 'normal', 8, 0.38);
    colorSweep(ev, 10.1, true, 84, 'blue', D, H - 6, 0.46);
    lowJumpBone(ev, 11.4, false, 84, 24, D, 'normal', 8, 0.38);
    colorSweep(ev, 12.6, false, 86, 'orange', D, H - 6, 0.44);
    lowJumpBone(ev, 13.8, true, 86, 28, D, 'normal', 8, 0.38);
    rounds.push({
      index: 5,
      number: 6,
      title: 'Treinamento',
      duration: 16.5,
      initialSoulMode: 'blue',
      introLine: 'A Guarda Real não é só força.',
      extraIntroLines: [
        'É disciplina! Atenção! Responsabilidade!',
        'Undyne me ensinou que hesitar pode custar a vida de alguém.',
        'Então... desculpe. Não posso hesitar agora.',
      ],
      introMood: 'angry',
      events: ev,
    });
  }

  // ROUND 7 — Não vou recuar (18.2s)
  {
    const ev: ZackBoneEvent[] = [];
    for (let i = 0; i < 6; i++) {
      const gy = CY + (i % 2 === 0 ? -16 : 16);
      boneGateFromSide(ev, 0.3 + i * 1.15, i % 2 === 0, 80 + i * 2, gy, 24, D, 'normal', 8, 0.4);
    }
    // Pares azul/laranja rápidos (sem cruzamento azul × laranja ou azul × normal dentro da arena)
    colorSweep(ev, 7.6, true, 84, 'blue', D, H - 6, 0.46);
    colorSweep(ev, 8.95, false, 86, 'orange', D, H - 6, 0.44);
    colorSweep(ev, 10.05, true, 86, 'orange', D, H - 6, 0.44);
    colorSweep(ev, 11.4, false, 88, 'blue', D, H - 6, 0.44);
    // Pequenas brechas brancas no final (entram após o osso azul sair da borda esquerda)
    for (let i = 0; i < 4; i++) {
      boneGateFromSide(ev, 13.05 + i * 0.95, i % 2 === 0, 86, CY + (i % 2 ? -10 : 10), 22, D, 'normal', 8, 0.38);
    }
    rounds.push({
      index: 6,
      number: 7,
      title: 'O irmão do Blue',
      duration: 18.2,
      initialSoulMode: 'red',
      introLine: 'Blue...',
      extraIntroLines: [
        'Ele provavelmente tentaria fazer uma piada agora.',
        'Algo horrível. Daquelas que fazem você querer sair da sala.',
        '...',
        'Eu queria que ele estivesse aqui.',
        'Ele saberia o que fazer.',
      ],
      introMood: 'sad',
      events: ev,
    });
  }

  // ROUND 8 — O juramento (17.5s)
  {
    const ev: ZackBoneEvent[] = [];
    // Barreiras móveis de ossos com abertura justa
    for (let i = 0; i < 4; i++) {
      boneGateFromSide(ev, 0.4 + i * 1.8, i % 2 === 0, 74, CY + (i % 2 ? -14 : 14), 26, D, 'normal', 11, 0.46);
      ev.push(bone(1.25 + i * 1.8, CX + (i % 2 ? -18 : 18), B - 14, 0, 0, 10, 26, 'blue', D, 1.4, 0.48));
    }
    // Laranja punindo hesitação
    colorSweep(ev, 8.2, true, 86, 'orange', D, H - 6, 0.44);
    colorSweep(ev, 9.2, false, 88, 'orange', D, H - 6, 0.44);
    // Aberturas estreitas finais
    for (let i = 0; i < 5; i++) {
      lowJumpBone(ev, 10.6 + i * 0.95, i % 2 === 0, 86, 20 + (i % 2) * 10, D, 'normal', 8, 0.38);
      if (i === 2) colorSweep(ev, 12.2, true, 84, 'blue', D, H - 6, 0.46);
    }
    rounds.push({
      index: 7,
      number: 8,
      title: 'Responsabilidade',
      duration: 17.5,
      initialSoulMode: 'blue',
      introLine: 'Eu não sou o mais forte daqui.',
      extraIntroLines: [
        'Nunca fui.',
        'Mas alguém precisa ficar para trás e proteger os outros.',
        'E eu escolhi ser essa pessoa.',
      ],
      introMood: 'angry',
      events: ev,
    });
  }

  // ROUND 9 — O limite (21.0s) — alternância azul/vermelha justa (sem overlap azul×normal nem sweep durante troca de alma)
  {
    const ev: ZackBoneEvent[] = [];
    // Multidirecional rápido (vermelha)
    boneGateFromSide(ev, 0.3, true, 82, CY - 14, 26, D, 'normal', 8, 0.44);
    verticalBone(ev, 1.25, CX, true, 54, 10, 30, D, 'orange', 0.48);
    boneGateFromSide(ev, 2.15, false, 84, CY + 14, 26, D, 'normal', 8, 0.44);
    colorSweep(ev, 3.6, true, 84, 'blue', D, H - 6, 0.5);
    // Alma azul (troca após o sweep azul sair completamente da arena em ~5.68s)
    lowJumpBone(ev, 6.45, true, 78, 22, D, 'normal', 8, 0.44);
    lowJumpBone(ev, 7.5, false, 80, 26, D, 'normal', 8, 0.44);
    colorSweep(ev, 8.75, false, 84, 'orange', D, H - 6, 0.48);
    lowJumpBone(ev, 10.3, true, 82, 24, D, 'normal', 8, 0.44);
    colorSweep(ev, 11.4, true, 84, 'blue', D, H - 6, 0.48);
    // Volta pra vermelha (após o sweep azul sair completamente da arena em ~13.46s)
    boneGateFromSide(ev, 14.0, false, 86, CY, 26, D, 'normal', 8, 0.44);
    colorSweep(ev, 15.45, true, 86, 'orange', D, H - 6, 0.46);
    boneGateFromSide(ev, 16.8, true, 86, CY - 14, 26, D, 'normal', 8, 0.44);
    boneGateFromSide(ev, 18.0, false, 88, CY + 14, 26, D, 'normal', 8, 0.44);
    rounds.push({
      index: 8,
      number: 9,
      title: 'Justiça',
      duration: 21.0,
      initialSoulMode: 'red',
      soulSwitches: [
        { at: 6.0, mode: 'blue' },
        { at: 13.75, mode: 'red' },
      ],
      introLine: 'Eu acreditava que ser um herói significava derrotar pessoas ruins.',
      extraIntroLines: [
        'Mas Undyne me ensinou que proteger alguém é muito mais importante.',
        'Então não importa quantas vezes você me derrube.',
        'Eu vou continuar tentando.',
      ],
      introMood: 'angry',
      events: ev,
    });
  }

  // ROUND 10 — Formação de contenção (21.0s) — arena reduz progressivamente e abre no final!
  {
    const ev: ZackBoneEvent[] = [];
    const gateTimes = [0.4, 2.05, 4.35, 6.0, 7.65, 9.3];
    for (let i = 0; i < 6; i++) {
      boneGateFromSide(ev, gateTimes[i], i % 2 === 0, 80, CY + (i % 2 ? -10 : 10), Math.max(22, 30 - i * 1.5), D, 'normal', 9, 0.42);
      if (i === 1) colorSweep(ev, 3.65, true, 84, 'blue', D, H - 10, 0.46);
      if (i === 3) colorSweep(ev, 6.8, true, 84, 'orange', D, H - 10, 0.46);
    }
    // Bloqueio dentro da arena reduzida
    colorSweep(ev, 11.4, true, 84, 'blue', D, H - 18, 0.46);
    colorSweep(ev, 12.75, false, 86, 'orange', D, H - 18, 0.44);
    verticalBone(ev, 13.9, CX, true, 66, 12, 34, D, 'normal', 0.42);
    // Abertura repentina final!
    boneGateFromSide(ev, 16.2, true, 90, CY, 34, D, 'normal', 8, 0.4);
    colorSweep(ev, 17.5, false, 88, 'orange', D, H - 6, 0.44);
    rounds.push({
      index: 9,
      number: 10,
      title: 'Último aviso',
      duration: 21.0,
      initialSoulMode: 'red',
      arenaKeyframes: [
        { at: 0, x: L, y: T, w: W, h: H },
        { at: 10.1, x: L + 18, y: T + 12, w: W - 36, h: H - 24 },
        { at: 15.5, x: L + 18, y: T + 12, w: W - 36, h: H - 24 },
        { at: 15.9, x: L, y: T, w: W, h: H },
      ],
      introLine: 'Eu estou falando sério.',
      extraIntroLines: [
        'Não quero que isso termine assim.',
        'Mas não vou deixar você passar.',
        'Não enquanto ainda puder lutar.',
      ],
      introMood: 'angry',
      events: ev,
      hint: 'ARENA FECHANDO!',
    });
  }

  // ROUND 11 — O último pedido (21.2s)
  {
    const ev: ZackBoneEvent[] = [];
    for (let i = 0; i < 8; i++) {
      const sp = 0.35 + i * 1.05 + (i >= 6 ? 1.2 : 0);
      lowJumpBone(ev, sp, i % 2 === 0, 84 + i * 1.5, 18 + (i % 3) * 6, D, 'normal', 8, 0.38);
      if (i === 2) colorSweep(ev, 3.0, false, 86, 'orange', D, H - 6, 0.44);
      if (i === 5) colorSweep(ev, 6.2, false, 86, 'blue', D, H - 6, 0.44);
    }
    // Reta final intensa e justa (sem cruzamento azul × normal dentro da arena)
    colorSweep(ev, 10.8, true, 88, 'orange', D, H - 6, 0.44);
    lowJumpBone(ev, 11.9, false, 88, 28, D, 'normal', 8, 0.38);
    colorSweep(ev, 13.0, false, 88, 'blue', D, H - 6, 0.44);
    lowJumpBone(ev, 14.65, true, 90, 24, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 15.55, false, 90, 30, D, 'normal', 8, 0.38);
    colorSweep(ev, 16.75, true, 90, 'orange', D, H - 6, 0.42);
    lowJumpBone(ev, 17.95, true, 90, 22, D, 'normal', 8, 0.38);
    rounds.push({
      index: 10,
      number: 11,
      title: 'Eu acredito em você',
      duration: 21.2,
      initialSoulMode: 'blue',
      introLine: 'Sabe o que é estranho?',
      extraIntroLines: [
        'Mesmo depois de tudo...',
        'Ainda acho que existe alguma coisa boa aí dentro.',
        'Talvez eu seja ingênuo.',
        'Mas não quero deixar de acreditar nas pessoas.',
      ],
      introMood: 'sad',
      events: ev,
    });
  }

  // ROUND 12 — A determinação do recruta (22.2s)
  {
    const ev: ZackBoneEvent[] = [];
    // Mistura de barreiras, alma azul precisa e pausas breves em vermelha
    boneGateFromSide(ev, 0.35, true, 84, CY - 14, 24, D, 'normal', 9, 0.4);
    colorSweep(ev, 1.75, false, 86, 'blue', D, H - 6, 0.44);
    // Troca para azul após o osso azul sair completamente da arena (~3.74s)
    lowJumpBone(ev, 4.3, true, 86, 28, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 5.2, false, 88, 20, D, 'normal', 8, 0.38);
    colorSweep(ev, 6.3, true, 88, 'orange', D, H - 6, 0.44);
    lowJumpBone(ev, 7.5, false, 88, 30, D, 'normal', 8, 0.38);
    // Breve pausa vermelha (após #6 sair da arena em ~9.38s)
    boneGateFromSide(ev, 9.75, true, 88, CY + 12, 24, D, 'normal', 9, 0.38);
    verticalBone(ev, 10.75, CX - 18, true, 66, 10, 32, D, 'orange', 0.42);
    verticalBone(ev, 10.75, CX + 18, false, 66, 10, 32, D, 'blue', 0.42);
    // Retorna pra azul no desfecho longo (após os ossos verticais saírem em ~12.86s)
    lowJumpBone(ev, 13.35, true, 90, 22, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 14.2, false, 90, 28, D, 'normal', 8, 0.38);
    colorSweep(ev, 15.35, false, 90, 'blue', D, H - 6, 0.44);
    lowJumpBone(ev, 17.0, true, 90, 24, D, 'normal', 8, 0.38);
    colorSweep(ev, 18.2, true, 90, 'orange', D, H - 6, 0.42);
    lowJumpBone(ev, 19.4, false, 92, 26, D, 'normal', 8, 0.38);
    rounds.push({
      index: 11,
      number: 12,
      title: 'Não precisa terminar assim',
      duration: 22.2,
      initialSoulMode: 'red',
      soulSwitches: [
        { at: 4.0, mode: 'blue' },
        { at: 9.6, mode: 'red' },
        { at: 13.15, mode: 'blue' },
      ],
      introLine: 'Você já conseguiu chegar até aqui.',
      extraIntroLines: [
        'Já provou que é forte.',
        'Então por que continuar?',
        'Não precisa provar mais nada.',
        'Podemos parar agora.',
      ],
      introMood: 'sad',
      events: ev,
    });
  }

  // ROUND 13 — O último ataque (22.5s) — exausto, mas AINDA DE PÉ!
  {
    const ev: ZackBoneEvent[] = [];
    // Fase 1: Contenção vermelha
    boneGateFromSide(ev, 0.35, true, 86, CY - 12, 24, D, 'normal', 9, 0.4);
    boneGateFromSide(ev, 1.45, false, 88, CY + 12, 24, D, 'normal', 9, 0.4);
    colorSweep(ev, 2.7, true, 88, 'blue', D, H - 10, 0.44);
    colorSweep(ev, 4.1, false, 90, 'orange', D, H - 10, 0.44);
    // Fase 2: Alma azul estendida (troca após o sweep laranja sair da arena em ~5.85s)
    lowJumpBone(ev, 6.25, true, 86, 22, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 7.05, false, 88, 30, D, 'normal', 8, 0.38);
    colorSweep(ev, 8.15, true, 88, 'orange', D, H - 10, 0.42);
    lowJumpBone(ev, 9.25, false, 90, 26, D, 'normal', 8, 0.38);
    colorSweep(ev, 10.45, false, 90, 'blue', D, H - 10, 0.44);
    lowJumpBone(ev, 11.75, true, 90, 24, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 12.6, false, 92, 30, D, 'normal', 8, 0.38);
    // Fase 3: Alternância final de pulos e deslocamentos rápidos (sem cruzamento azul × laranja na arena)
    colorSweep(ev, 13.85, true, 90, 'orange', D, H - 10, 0.42);
    colorSweep(ev, 15.25, false, 92, 'blue', D, H - 10, 0.42);
    lowJumpBone(ev, 16.45, true, 92, 20, D, 'normal', 8, 0.36);
    lowJumpBone(ev, 17.3, false, 94, 28, D, 'normal', 8, 0.36);
    colorSweep(ev, 18.45, true, 92, 'orange', D, H - 10, 0.4);
    lowJumpBone(ev, 19.65, false, 92, 26, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 20.55, true, 90, 22, D, 'normal', 8, 0.38);
    rounds.push({
      index: 12,
      number: 13,
      title: 'Minha última tentativa',
      duration: 23.0,
      initialSoulMode: 'red',
      arenaKeyframes: [
        { at: 0, x: L, y: T, w: W, h: H },
        { at: 2.5, x: L + 12, y: T + 6, w: W - 24, h: H - 12 },
        { at: 19.0, x: L + 12, y: T + 6, w: W - 24, h: H - 12 },
        { at: 20.5, x: L, y: T, w: W, h: H },
      ],
      soulSwitches: [{ at: 6.15, mode: 'blue' }],
      postRoundFlag: 'round13_cleared',
      introLine: '...',
      extraIntroLines: [
        'Eu estou cansado.',
        'Mas ainda não terminei.',
        'Eu prometi proteger as pessoas.',
        'E não vou quebrar essa promessa.',
      ],
      introMood: 'angry',
      events: ev,
      hint: 'ÚLTIMA TENTATIVA!',
    });
  }

  // ROUND 14 — Você ainda pode escolher (24.5s) — clímax antes da Falsa Escolha de Mercy!
  {
    const ev: ZackBoneEvent[] = [];
    // Onda 1: Aberturas cruzadas + cores alternadas (sem cruzamento laranja × azul na arena)
    boneGateFromSide(ev, 0.35, true, 88, CY - 14, 24, D, 'normal', 9, 0.4);
    boneGateFromSide(ev, 1.35, false, 90, CY + 14, 24, D, 'normal', 9, 0.4);
    colorSweep(ev, 2.5, true, 90, 'orange', D, H - 8, 0.42);
    colorSweep(ev, 3.85, false, 92, 'blue', D, H - 8, 0.42);
    // Onda 2: Alma azul precisa com saltos altos e baixos (troca após azul sair em ~5.55s)
    lowJumpBone(ev, 5.95, true, 88, 22, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 6.75, false, 90, 30, D, 'normal', 8, 0.38);
    colorSweep(ev, 7.85, true, 90, 'blue', D, H - 8, 0.42);
    lowJumpBone(ev, 9.25, false, 92, 26, D, 'normal', 8, 0.38);
    colorSweep(ev, 10.35, false, 92, 'orange', D, H - 8, 0.42);
    // Onda 3: Formação vertical + varredura final (troca após laranja sair em ~12.05s)
    verticalBone(ev, 12.45, CX - 20, true, 68, 10, 36, D, 'normal', 0.42);
    verticalBone(ev, 12.45, CX + 20, false, 68, 10, 36, D, 'normal', 0.42);
    colorSweep(ev, 13.95, true, 92, 'orange', D, H - 8, 0.42);
    colorSweep(ev, 15.25, false, 92, 'blue', D, H - 8, 0.42);
    // Onda 4: Último esforço antes de Zack cair exausto (troca após azul sair em ~16.99s)
    lowJumpBone(ev, 17.45, true, 92, 24, D, 'normal', 8, 0.38);
    lowJumpBone(ev, 18.35, false, 94, 30, D, 'normal', 8, 0.38);
    colorSweep(ev, 19.55, true, 92, 'orange', D, H - 8, 0.4);
    lowJumpBone(ev, 20.75, false, 90, 22, D, 'normal', 8, 0.38);
    rounds.push({
      index: 13,
      number: 14,
      title: 'Você ainda pode escolher',
      duration: 24.5,
      initialSoulMode: 'red',
      arenaKeyframes: [
        { at: 0, x: L, y: T, w: W, h: H },
        { at: 2.5, x: L + 12, y: T + 6, w: W - 24, h: H - 12 },
        { at: 20.0, x: L + 12, y: T + 6, w: W - 24, h: H - 12 },
        { at: 22.0, x: L, y: T, w: W, h: H },
      ],
      soulSwitches: [
        { at: 5.85, mode: 'blue' },
        { at: 12.35, mode: 'red' },
        { at: 17.25, mode: 'blue' },
      ],
      postRoundFlag: 'round14_cleared',
      introLine: '...',
      extraIntroLines: [
        'Eu não sei se consigo continuar por muito mais tempo.',
        'Mas ainda quero acreditar que existe outra saída.',
        'Então... por favor.',
        'Me mostre que eu não estava errado.',
      ],
      introMood: 'sad',
      events: ev,
      hint: 'ÚLTIMO ROUND!',
    });
  }

  return rounds;
}

const PACIFIST_ROUNDS = buildPacifistRounds();
const GENOCIDE_ROUNDS = buildGenocideRounds();

export function getZackRoundsForRoute(route: StoryRouteTone): ZackRoundDef[] {
  return route === 'genocide' ? GENOCIDE_ROUNDS : PACIFIST_ROUNDS;
}

export function getZackRound(route: StoryRouteTone, roundIndex: number): ZackRoundDef {
  const list = getZackRoundsForRoute(route);
  if (roundIndex < list.length) return list[roundIndex];
  // Após sobreviver ao último round (Genocida enquanto Zack ainda tem HP, ou Pacifista antes de poupar)
  const last = list[list.length - 1];
  if (route === 'genocide') {
    // Mantém um ciclo justo de resistência enquanto Frisk não o derrotar
    return list[Math.max(0, list.length - 3 + ((roundIndex - list.length) % 3))];
  }
  return {
    ...last,
    index: roundIndex,
    number: roundIndex + 1,
    title: 'Trégua',
    duration: 5.0,
    initialSoulMode: 'red',
    arenaKeyframes: undefined,
    soulSwitches: undefined,
    interruptAt: undefined,
    postRoundFlag: 'round12_cleared',
    introLine: '*Huff...* Já chega por mim! Agora é com você — pode escolher POUPAR se quiser!',
    introMood: 'happy',
    events: [bone(1.8, R + 8, B - 12, -22, 0, 10, 14, 'normal', 1, 4.2, 0.7)],
  };
}

export function getZackTotalDodgeDuration(route: StoryRouteTone): number {
  return getZackRoundsForRoute(route).reduce((sum, r) => sum + r.duration, 0);
}

// =============================================================================
// ABERTURA GENOCIDA (8 LINHAS DE ZACK + COMENTÁRIO DA CHARA)
// =============================================================================
export const ZACK_GENOCIDE_OPENING_LINES: DialogueLine[] = [
  { text: '* ...Então é verdade.', speaker: 'Zack', portrait: 'zack_shocked', voice: 'zack' },
  { text: '* Snowdin está vazia. Os moradores se trancaram... e os cães da patrulha não voltaram.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Eu sou da Guarda Real há duas semanas. Achei que treinar ataques legais já era o bastante.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Eu gosto do meu irmão. Eu gosto dessa cidade. E ainda quero acreditar que qualquer um pode mudar.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* ...Mas eu não posso fechar os olhos e fingir que nada aconteceu.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Você não vai me convencer com sorrisos fáceis. Eu não confio em você agora.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Se eu tiver que convencer você na força pra proteger quem sobrou... que seja.', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Não importa o que aconteça... vou proteger Snowdin!', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
  { text: '* Olha só. O pequeno guarda resolveu levar o trabalho a sério.', speaker: 'Chara', voice: 'narrator' },
];

// =============================================================================
// SISTEMA DE DIÁLOGOS REATIVOS COM PRIORIDADE (ZERO REPETIÇÃO / ZERO LORE PROIBIDO)
// =============================================================================
function pickUnused(rt: ZackBattleRuntime, candidates: string[]): string {
  for (const c of candidates) {
    if (!rt.usedLines.includes(c)) {
      rt.usedLines.push(c);
      return c;
    }
  }
  const fallback = candidates[rt.usedLines.length % candidates.length] ?? '';
  return fallback;
}

export interface ZackActResult {
  messageText: string;
  enemySpeech: string;
  mood: BattleSpeechMood;
  spareableNow?: boolean;
}

export function handleZackAct(rt: ZackBattleRuntime, actId: string): ZackActResult {
  rt.actionCounts[actId] = (rt.actionCounts[actId] ?? 0) + 1;
  const count = rt.actionCounts[actId];
  rt.lastAction = (['check', 'talk', 'compliment', 'flirt', 'challenge'].includes(actId)
    ? actId
    : 'talk') as ZackActionKind;

  if (rt.isGenocide) {
    if (actId === 'talk') {
      const msg =
        rt.roundIndex >= 10
          ? '* Você tenta falar. Zack respira fundo, firme, sem baixar os ossos.'
          : '* Você tenta conversar. Zack não desvia o olhar do seu coração.';
      const speech =
        rt.roundIndex >= 10
          ? pickUnused(rt, [
              'Se você quer mesmo conversar... abaixe essa arma primeiro. Eu não vou apostar o resto de Snowdin em palavras vazias.',
              'Eu ainda quero acreditar que você pode voltar atrás... mas não vou abrir a guarda.',
            ])
          : rt.roundIndex >= 4
          ? pickUnused(rt, [
              'Não adianta falar manso agora. Eu vi o silêncio na praça.',
              'Eu ouvi o que você fez antes de chegar aqui. Se quiser provar algo, pare de lutar.',
            ])
          : pickUnused(rt, [
              'Eu não confio em você. Não hoje.',
              'Palavras não trazem de volta quem não voltou para casa.',
            ]);
      return { messageText: msg, enemySpeech: speech, mood: 'angry' };
    }
    if (actId === 'compliment') {
      return {
        messageText: '* Você elogia a postura de Zack. O rosto dele permanece sério e fechado.',
        enemySpeech: pickUnused(rt, [
          'Não quero elogios agora. Não depois do que você fez em Snowdin.',
          'Guarde isso. Eu estou lutando pra proteger o que sobrou.',
        ]),
        mood: 'angry',
      };
    }
    if (actId === 'flirt') {
      return {
        messageText: '* Você tenta flertar. Zack não sorri nem por um segundo.',
        enemySpeech: pickUnused(rt, [
          'Não brinque comigo agora.',
          'Isso não é engraçado. Não há ninguém rindo em Snowdin hoje.',
        ]),
        mood: 'angry',
      };
    }
    // challenge
    rt.provoked = true;
    return {
      messageText: '* Você desafia Zack sem recuar. A postura dele se firma ainda mais.',
      enemySpeech: pickUnused(rt, [
        'Você quer um duelo de verdade? Então não vou me segurar nem um pouco.',
        'Eu vou segurar essa linha até o fim!',
      ]),
      mood: 'angry',
    };
  }

  // PACIFISTA / NEUTRA
  if (actId === 'talk') {
    if (count >= 4) {
      return {
        messageText: '* Você continua conversando animadamente com Zack no meio do duelo!',
        enemySpeech: pickUnused(rt, [
          'Ei, você fala quase tanto quanto eu! Mas ei... eu tô gostando disso.',
          'O Blue ia rir se visse a gente batendo papo no meio de um ataque da Guarda!',
        ]),
        mood: 'happy',
      };
    }
    if (count === 1) {
      return {
        messageText: '* Você conversa com Zack sobre a Guarda Real. Ele se ilumina na hora!',
        enemySpeech: 'Duas semanas de cargo! É pouco, eu sei, mas eu quero deixar o Blue e a Undyne orgulhosos!',
        mood: 'proud',
      };
    }
    if (count === 2) {
      return {
        messageText: '* Você pergunta sobre Blue. Zack suspira, mas sorri com carinho.',
        enemySpeech: 'O Blue é o melhor irmão do mundo! Preguiçoso que dói, claro... mas é incrível quando importa.',
        mood: 'happy',
      };
    }
    return {
      messageText: '* Você escuta atentamente Zack falar sobre os planos dele em Snowdin.',
      enemySpeech: 'Ei... você realmente presta atenção no que eu falo, né? Eu acho que qualquer pessoa pode escolher fazer o bem.',
      mood: 'happy',
    };
  }

  if (actId === 'compliment') {
    rt.respectShown = true;
    if (count === 1) {
      return {
        messageText: '* Você elogia a criatividade dos ossos azuis e laranjas! Zack quase perde o ritmo!',
        enemySpeech: 'E-ei! Para com isso... quer dizer, OBRIGADO! Eu treinei um tempão pra acertar esse ângulo!',
        mood: 'flustered',
      };
    }
    if (count === 2) {
      return {
        messageText: '* Você diz que Zack tem potencial para ser um grande guarda. Ele estufa o peito!',
        enemySpeech: 'Hah! Até a Undyne vai ouvir falar desse duelo! Espera... onde eu coloquei o próximo osso mesmo?',
        mood: 'proud',
      };
    }
    return {
      messageText: '* Você elogia a dedicação de Zack. Ele dá uma risada sem graça.',
      enemySpeech: 'Se continuar me elogiando assim, eu vou acabar esquecendo que devia capturar você!',
      mood: 'flustered',
    };
  }

  if (actId === 'flirt') {
    rt.flustered = true;
    if (count === 1) {
      return {
        messageText: '* Você elogia o cachecol vermelho e dá um sorriso charmoso. Zack cora forte!',
        enemySpeech: 'P-PERAÍ! Eu sou um membro da Guarda Real! Não é pra ficar falando coisa assim no meio do turno!',
        mood: 'flustered',
      };
    }
    if (count === 2) {
      return {
        messageText: '* Você flerta de novo! Zack quase deixa um osso azul cair no pé.',
        enemySpeech: 'H-ei! O que o Blue ia dizer se visse eu vermelho igual meu cachecol?! Foca no duelo!',
        mood: 'flustered',
      };
    }
    return {
      messageText: '* Você pisca com confiança. Zack abana o rosto com a luva.',
      enemySpeech: 'Tá bom, tá bom, você venceu no charme! Só... não conta pra Undyne, beleza?',
      mood: 'flustered',
    };
  }

  // challenge
  rt.respectShown = true;
  rt.provoked = true;
  if (count === 1) {
    return {
      messageText: '* Você desafia Zack com honra! Os olhos dele brilham de empolgação!',
      enemySpeech: 'ISSO AÍ! Agora sim estamos falando a mesma língua! Um duelo justo e honrado!',
      mood: 'proud',
    };
  }
  return {
    messageText: '* Você mantém a postura firme e respeita o duelo. Zack sorri determinado.',
    enemySpeech: pickUnused(rt, [
      'Adoro gente que leva um desafio a sério! Prepara que vou caprichar!',
      'Honra acima de tudo! Mostra seu melhor salto!',
    ]),
    mood: 'proud',
  };
}

export function recordZackFightAttempt(rt: ZackBattleRuntime): { speech: string; mood: BattleSpeechMood } {
  rt.attackCount += 1;
  rt.lastAction = 'fight';
  if (rt.isGenocide) {
    return {
      speech: pickUnused(rt, [
        'Eu não vou cair antes de proteger este lugar.',
        'Cada golpe seu só confirma o que eu precisava impedir!',
        'Ainda estou de pé!',
      ]),
      mood: 'angry',
    };
  }
  if (!rt.attackedOnce) {
    rt.attackedOnce = true;
    return {
      speech: 'Ei! Ai... calma aí! Isso machucou de verdade! Achei que a gente estava só num duelo justo...',
      mood: 'shocked',
    };
  }
  return {
    speech: pickUnused(rt, [
      'Ei... não precisa bater com tanta força! Podemos resolver isso de outro jeito!',
      'Ai... eu ainda acredito que você não quer me machucar de verdade.',
    ]),
    mood: 'sad',
  };
}

export function recordZackItemUsed(rt: ZackBattleRuntime): { speech: string; mood: BattleSpeechMood } {
  rt.usedItemCount += 1;
  rt.lastAction = 'item';
  if (rt.isGenocide) {
    return {
      speech: pickUnused(rt, [
        'Recupere o fôlego o quanto quiser. Eu continuo aqui.',
        'Não faz diferença. Eu não vou abrir o caminho.',
      ]),
      mood: 'angry',
    };
  }
  return {
    speech: pickUnused(rt, [
      'Oh! Pode comer com calma! Duelo justo significa deixar você recuperar o fôlego!',
      'Que cheiro bom! Depois me conta onde você comprou isso em Snowdin!',
    ]),
    mood: 'happy',
  };
}

export function recordZackMercyAttempt(rt: ZackBattleRuntime): { speech: string; mood: BattleSpeechMood } {
  rt.lastAction = 'mercy';
  if (rt.isGenocide) {
    return {
      speech: pickUnused(rt, [
        'Se você quer mesmo mostrar piedade... abaixe a arma e saia daqui.',
        'Eu não confio em um botão amarelo agora.',
      ]),
      mood: 'angry',
    };
  }
  return {
    speech: pickUnused(rt, [
      'Hehe, ainda não! Primeiro aguenta até o final do meu treino especial!',
      'Quase lá! Continua desviando e mostrando esse espírito justo!',
    ]),
    mood: 'proud',
  };
}

export function selectZackRoundSpeech(
  rt: ZackBattleRuntime,
  round: ZackRoundDef,
  playerHpRatio: number
): { speech: string; mood: BattleSpeechMood } {
  // Prioridade 1: marcos narrativos obrigatórios de rounds específicos
  if (!rt.isGenocide && (round.number === 3 || round.number === 4 || round.number === 9 || round.number === 12)) {
    return { speech: round.introLine, mood: round.introMood };
  }
  if (rt.isGenocide && round.number === 14) {
    return { speech: round.introLine, mood: 'sad' };
  }

  // Prioridade 2: reação pendente de ação recente (FIGHT / ITEM / ACT / MERCY)
  if (rt.pendingSpeech) {
    const speech = rt.pendingSpeech;
    const mood = rt.pendingMood ?? (rt.isGenocide ? 'angry' : 'proud');
    rt.pendingSpeech = null;
    rt.pendingMood = null;
    rt.lastAction = 'none';
    return { speech, mood };
  }

  // Prioridade 3: reação a HP baixo
  if (playerHpRatio <= 0.3 && !rt.usedLines.includes(rt.isGenocide ? 'geno_low_hp' : 'pac_low_hp')) {
    rt.usedLines.push(rt.isGenocide ? 'geno_low_hp' : 'pac_low_hp');
    if (rt.isGenocide) {
      return {
        speech: 'Você está no limite... Ainda dá tempo de recuar!',
        mood: 'sad',
      };
    }
    return {
      speech: 'Ei... você tá com pouco HP! Quer usar um item? Eu não quero te derrubar de verdade!',
      mood: 'shocked',
    };
  }

  // Prioridade 4: comentário após uso de item
  if (rt.lastAction === 'item') {
    rt.lastAction = 'none';
    return {
      speech: rt.isGenocide
        ? 'Pronta? Eu não vou sair daqui.'
        : 'Ótimo, já recuperou energia! Prepara o próximo round!',
      mood: rt.isGenocide ? 'angry' : 'happy',
    };
  }

  // Prioridade 5: elogio / flerte / esquiva limpa em rounds específicos
  if (!rt.isGenocide && round.number === 7 && rt.flustered) {
    return {
      speech: 'E-eu ainda tô um pouco sem graça daquele elogio, tá?! Mas olha a criatividade dessa sequência!',
      mood: 'flustered',
    };
  }
  if (!rt.isGenocide && rt.lastRoundDodgedClean && round.number >= 5 && round.number % 2 === 0) {
    rt.lastRoundDodgedClean = false;
    return {
      speech: pickUnused(rt, [
        'UOU! Você desviou de tudo sem levar um arranhão! O Blue ia aplaudir!',
        'Que reflexo! Já posso anotar no meu relatório pra Undyne!',
      ]),
      mood: 'proud',
    };
  }

  // Prioridade 6: fala padrão exclusiva do round
  return { speech: round.introLine, mood: round.introMood };
}

export function getZackPostRoundFlavor(rt: ZackBattleRuntime, round: ZackRoundDef): string {
  if (rt.isGenocide) {
    if (round.number >= 14) {
      return '* ...Zack está exausto. Ele baixa os ossos por um segundo e olha diretamente para você.';
    }
    return `* Round ${Math.min(14, round.number)}/14 — ${round.title}. Zack mantém a guarda firme.`;
  }
  if (round.number === 9 && rt.round9Interrupted) {
    return '* Zack recolheu o ataque especial a tempo. Ele parece um pouco envergonhado pelo susto.';
  }
  if (round.number >= 12 && rt.round12Cleared) {
    return '* Zack abaixou os ossos e sorri exausto! Agora você pode escolher POUPAR.';
  }
  return `* Round ${round.number}/12 — ${round.title}. Zack aguarda o próximo movimento!`;
}

// =============================================================================
// CAPTURA PACIFISTA (PERSISTENTE + OPÇÃO DE PULAR APÓS 3 CAPTURAS)
// =============================================================================
export function getZackCaptureLines(captureCount: number): string[] {
  if (captureCount <= 1) {
    return [
      '* ...OPA! PARA TUDO! Você quase caiu! Eu segurei o golpe no último segundo!',
      '* Ei, tá tudo bem? Desculpa, eu exagerei mesmo... você ficou só com 1 HP.',
      '* Como Guarda Real, eu te "capturo" oficialmente! Mas pode descansar e tentar de novo — sem pressa!',
    ];
  }
  if (captureCount === 2) {
    return [
      '* Eita! De novo quase que você cai! Ainda bem que parei meus ossos a tempo!',
      '* Você tá bem mesmo? Deixei um cobertor e água no posto de vigia pra quando quiser descansar.',
      '* Captura número 2! Quer tentar de novo? Eu prometo torcer por você!',
    ];
  }
  return [
    `* ...Captura número ${captureCount}! Ei, você tem mesmo muita coragem de continuar tentando.`,
    '* Não quero te obrigar a sofrer se esse treino tiver ficado pesado demais pra você.',
    '* Se quiser, você pode tentar de novo... ou eu deixo você pular essa batalha sem ganhar recompensas de vitória.',
  ];
}

export function getZackCaptureChoices(captureCount: number): Array<{ id: 'retry' | 'skip' | 'exit'; label: string }> {
  if (captureCount >= ZACK_CAPTURES_FOR_SKIP) {
    return [
      { id: 'retry', label: 'Tentar de novo' },
      { id: 'skip', label: 'Pular batalha (sem recompensa)' },
      { id: 'exit', label: 'Voltar à arena' },
    ];
  }
  return [
    { id: 'retry', label: 'Tentar de novo' },
    { id: 'exit', label: 'Voltar à arena' },
  ];
}

export function getZackSkippedPostDialogue(): DialogueLine[] {
  return [
    {
      text: '* Tudo bem... eu deixo você seguir em frente dessa vez.',
      speaker: 'Zack',
      portrait: 'zack_happy',
      voice: 'zack',
    },
    {
      text: '* Não conta como vitória oficial da Guarda Real, tá? E sem prêmio em ouro — só respeito pela sua teimosia!',
      speaker: 'Zack',
      portrait: 'zack_proud',
      voice: 'zack',
    },
    {
      text: '* ...ei, sem vergonha nisso. o importante é você continuar inteira. waterfall tá logo adiante.',
      speaker: 'Blue Natsuki',
      portrait: 'blue_calm',
      voice: 'blue',
    },
  ];
}

export const ZACK_GENOCIDE_EXHAUSTED_SPEECH = '...Eu não vou deixar você passar.';
export const ZACK_PACIFIST_FINAL_SPEECH = '*Huff...* Pronto! Eu abaixo meus ossos... você venceu o meu treino de verdade!';

// V4.0 — Conversa especial após o Round 14 (Falsa escolha de Mercy na Genocida)
export const ZACK_GENOCIDE_FALSE_MERCY_LINES: readonly string[] = [
  '...Ugh...',
  'Eu... não consigo mais...',
  'Você é realmente forte.',
  'Mais forte do que eu esperava.',
  'Mas sabe...',
  'Eu ainda acho que existe alguma coisa boa em você.',
  'Talvez esteja escondida.',
  'Talvez você tenha esquecido como encontrar.',
  'Mas eu acredito que ainda existe.',
  'Eu passei tanto tempo tentando agir como a Undyne...',
  'Tentando ser mais agressivo. Mais assustador. Mais forte.',
  'Achei que precisava ser assim para proteger todo mundo.',
  'Mas isso não sou eu.',
  'Eu não quero vencer porque sou capaz de machucar alguém.',
  'Quero vencer porque acredito que as pessoas podem mudar.',
  'E eu ainda acredito nisso.',
  'Mesmo em você.',
  'Então...',
  'Você ainda pode escolher.',
];

export const ZACK_GENOCIDE_MERCY_HOPE_LINES: readonly string[] = [
  '...Você...',
  'Você escolheu parar?',
  '...',
  'Então... obrigado.',
  'Eu sabia que ainda podia existir uma escolha diferente.',
];

export const ZACK_GENOCIDE_FAREWELL_LINES: readonly string[] = [
  '...',
  'Então... é isso.',
  'Eu queria ter conseguido.',
  'Queria ter protegido todo mundo.',
  'Undyne...',
  'Desculpa por não ter conseguido ficar ao seu lado.',
  'E Blue...',
  'Desculpa...',
  'Eu ainda achava que você podia...',
  'Mudar...',
];

