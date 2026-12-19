import type { StoryRouteTone } from './rules';

// Fontes: Undertale Wiki (Mettaton EX), Steam Community, TV Tropes.
// Luta termina em ~10.000 de audiência (12.000 com todos os membros); Pose rende mais com HP baixo;
// Boast rende sem dano (+750) / perde com dano (-150); Heel Turn rende com dano (+950) / perde sem (-180).
export const EX_GOAL = 10000;
export const EX_INSTANT_GOAL = 12000;

export interface ExState {
  exRatings: number;
  exBoast?: boolean;
  exHeel?: boolean;
  exHit?: boolean;
  exResolvedThisTurn?: boolean;
  spareable: boolean;
  messageText: string;
  turnNumber?: number;
  exLimbs?: number;
}

/** Resolve o resultado do turno anterior (Boast/Heel Turn) e aplica a queda lenta da audiência. */
export function exResolve(b: ExState): string {
  let note = '';
  if (b.exBoast) {
    if (b.exHit) {
      b.exRatings -= 150;
      note = ' Você levou dano: o Boast desandou (-150).';
    } else {
      b.exRatings += 750;
      note = ' Boast sem dano: a plateia vibra (+750)!';
    }
  } else if (b.exHeel) {
    if (b.exHit) {
      b.exRatings += 950;
      note = ' O Heel Turn funcionou: a plateia adora o drama (+950)!';
    } else {
      b.exRatings -= 180;
      note = ' Heel Turn sem ser atingido: a plateia achou sem graça (-180).';
    }
  }
  b.exBoast = false;
  b.exHeel = false;
  b.exHit = false;
  b.exRatings = Math.max(1000, Math.min(EX_INSTANT_GOAL, b.exRatings - 220));
  b.exLimbs = Math.min(4, Math.floor((b.turnNumber ?? 0) / 3));
  return note;
}

export function checkExSpareThreshold(b: ExState, tone: StoryRouteTone): boolean {
  if (tone === 'genocide') return false;
  const limbsOff = (b.exLimbs ?? 0) >= 2;
  const needed = limbsOff ? EX_GOAL : EX_INSTANT_GOAL;
  return b.exRatings >= needed;
}

/** Chamada ao fim do turno de esquiva para sincronizar IBOPE imediatamente (evita queda surpresa ao escolher o próximo AGIR). */
export function exResolveEndOfDodge(b: ExState, tone: StoryRouteTone): string {
  const note = exResolve(b);
  b.exResolvedThisTurn = true;
  if (checkExSpareThreshold(b, tone)) {
    b.spareable = true;
    return `*${note || ' A audiência respira em suspense (-220 IBOPE).'} [IBOPE: ${b.exRatings} — PRONTO PARA POUPAR!]`;
  }
  const needed = (b.exLimbs ?? 0) >= 2 ? EX_GOAL : EX_INSTANT_GOAL;
  return note
    ? `*${note} [IBOPE: ${b.exRatings}/${needed}]`
    : `* A plateia exige mais show (-220 IBOPE). [IBOPE: ${b.exRatings}/${needed}]`;
}

export function exAct(b: ExState, act: string, hpRatio: number, tone: StoryRouteTone): string {
  // Só resolve aqui se não tiver sido resolvido no fim da rodada de esquiva (mantém compatibilidade com testes unitários).
  let text = b.exResolvedThisTurn ? '' : exResolve(b);
  b.exResolvedThisTurn = false;
  if (act === 'pose') {
    const gain = Math.round(120 + 680 * (1 - hpRatio));
    b.exRatings += gain;
    text = `* Você faz uma pose dramática para as câmeras! (+${gain} IBOPE).` + text;
  } else if (act === 'boast') {
    b.exBoast = true;
    text = '* Você se exibe! Se desviar sem dano neste turno, o IBOPE dispara (+750).' + text;
  } else if (act === 'heel_turn') {
    b.exHeel = true;
    text = '* Você assume o papel de vilão! Se levar dano neste turno, a plateia vai ao delírio (+950).' + text;
  } else {
    text = '* Mettaton EX ajusta o ângulo da câmera e sorri com charme estelar.' + text;
  }
  b.exRatings = Math.max(1000, Math.min(EX_INSTANT_GOAL, b.exRatings));
  const needed = (b.exLimbs ?? 0) >= 2 ? EX_GOAL : EX_INSTANT_GOAL;
  if (b.exRatings >= needed && tone !== 'genocide') {
    b.spareable = true;
    text += ` (IBOPE ${b.exRatings}!! A plateia está em êxtase — você pode POUPAR Mettaton EX!)`;
  } else {
    text += ` [IBOPE: ${b.exRatings}/${needed}]`;
  }
  return text;
}

/**
 * Avança o placar exibido do Mettaton EX estritamente de 1 em 1 unidade (sem saltos de 100/200).
 * Retorna o novo valor exibido e o acumulador restante para o próximo frame.
 */
export function tickDisplayedRatings(
  real: number,
  displayed: number,
  accum: number,
  dt: number,
  ratePerSec = 180
): { displayed: number; accum: number } {
  const target = Math.round(real);
  let cur = Math.round(displayed);
  if (cur === target) return { displayed: cur, accum: 0 };
  const safeRate = Math.max(1, ratePerSec);
  const stepInterval = 1 / safeRate;
  let nextAccum = Math.max(0, accum) + Math.max(0, dt);
  const dir = target > cur ? 1 : -1;
  while (nextAccum >= stepInterval && cur !== target) {
    nextAccum -= stepInterval;
    cur += dir;
  }
  if (cur === target) nextAccum = 0;
  return { displayed: cur, accum: nextAccum };
}

