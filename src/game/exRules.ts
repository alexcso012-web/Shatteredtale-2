import type { StoryRouteTone } from './rules';

// Fontes: Undertale Wiki (Mettaton EX), Steam Community (vários tópicos), techstory.in, TV Tropes.
// Confirmado: a luta termina em ~10.000 de audiência; Pose rende mais com HP baixo; Boast rende se NÃO levar dano no turno
// (levar dano custa 100); Heel Turn rende quando LEVA dano; a audiência cai devagar; Mettaton perde membros ao longo da luta.
export const EX_GOAL = 10000;
export interface ExState {
  exRatings: number; exBoast?: boolean; exHeel?: boolean; exHit?: boolean;
  spareable: boolean; messageText: string; turnNumber?: number; exLimbs?: number;
}

/** Resolve o resultado do turno anterior (Boast/Heel Turn) e aplica a queda lenta da audiência. */
export function exResolve(b: ExState): string {
  let note = '';
  if (b.exBoast) {
    if (b.exHit) { b.exRatings -= 100; note = ' Você levou dano: o Boast desandou (-100).'; } else { b.exRatings += 900; note = ' Boast sem dano: a plateia vibra (+900)!'; }
  } else if (b.exHeel) {
    if (b.exHit) { b.exRatings += 1200; note = ' O Heel Turn funcionou: a plateia adora o drama (+1200)!'; } else { b.exRatings -= 150; note = ' Heel Turn sem ser atingido: a plateia achou sem graça (-150).'; }
  }
  b.exBoast = false; b.exHeel = false; b.exHit = false;
  b.exRatings = Math.max(1000, Math.min(12000, b.exRatings - 150)); // queda lenta
  b.exLimbs = Math.min(4, Math.floor((b.turnNumber ?? 0) / 4)); // braços e depois pernas vão caindo
  return note;
}

export function exAct(b: ExState, act: string, hpRatio: number, tone: StoryRouteTone): string {
  let text = exResolve(b);
  if (act === 'pose') { const gain = Math.round(100 + 700 * (1 - hpRatio)); b.exRatings += gain; text = `* Você faz uma pose. Quanto mais machucado, mais a plateia ama (+${gain}).` + text; }
  else if (act === 'boast') { b.exBoast = true; text = '* Você se exibe! Se não for atingido neste turno, a audiência explode.' + text; }
  else if (act === 'heel_turn') { b.exHeel = true; text = '* Você vira o vilão. Se for atingido neste turno, a audiência explode.' + text; }
  else text = '* Mettaton observa você com um sorriso de câmera.' + text;
  b.exRatings = Math.max(1000, Math.min(12000, b.exRatings));
  if (b.exRatings >= EX_GOAL && tone !== 'genocide') { b.spareable = true; text += ' (A audiência está em êxtase: você pode POUPAR Mettaton EX!)'; }
  return text;
}
