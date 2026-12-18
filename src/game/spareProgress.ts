import type { EnemyId } from './types';

/**
 * Inimigos comuns: cada entrada é uma etapa intermediária. MERCY só abre no ACT
 * correto seguinte à última etapa, sempre com um turno defensivo entre eles.
 * Chefes, boneco, Napstablook, Mad Dummy, RG e Muffet mantêm regras próprias.
 */
export const SPARE_STAGES: Partial<Record<EnemyId, string[]>> = {
  final_froggit: ['* Final Froggit medita sobre sua atitude.', '* Ele fecha os olhos. Sua sinceridade será posta à prova mais uma vez.'],
  knight_knight: ['* Knight Knight boceja pela primeira vez.', '* A maça pesa. As pálpebras também.'],
  madjick: ['* Os orbes de Madjick giram mais devagar.', '* Madjick observa você por baixo do chapéu, intrigado.'],
  amalgamate_endogeny: ['* Várias caudas abanam, fora de sincronia.', '* A massa se deita um instante. Ainda quer brincar.'],
};

export interface SpareGateState {
  enemyId: EnemyId;
  spareable: boolean;
  spareProgress?: number;
  messageText: string;
}

/** Chamar após um ACT; só intercepta o ACT que acabou de liberar MERCY. */
export function gateSpare(b: SpareGateState, wasSpareable: boolean, distrust = false): void {
  if (wasSpareable || !b.spareable) return;
  const own = SPARE_STAGES[b.enemyId];
  const stages = own && distrust ? [...own, '* Ele hesita: soube do que você fez com outros. Precisa de mais um gesto.'] : own;
  const done = b.spareProgress ?? 0;
  if (!stages || done >= stages.length) return;
  b.spareable = false;
  b.messageText = stages[done];
  b.spareProgress = done + 1;
}
