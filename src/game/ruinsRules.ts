import type { EnemyId } from './types';

/** Condições de MERCY individuais das Ruínas (inspiradas no Undertale original). */
export interface RuinsBattle {
  enemyId: EnemyId;
  spareable: boolean;
  messageText: string;
  subPhase: string;
  onWinAction?: string;
  napstaCheerCount: number;
  napstaHat?: boolean;
  napstaSad?: number;
  vegDinner?: boolean;
  dummyTurns?: number;
}

const msg = (b: RuinsBattle, text: string) => { b.messageText = text; b.subPhase = 'message'; };

/** Retorna true quando o ACT foi tratado aqui; false deixa o switch original agir. */
export function ruinsAct(b: RuinsBattle, act: string): boolean {
  switch (b.enemyId) {
    case 'whimsun':
      if (act === 'console') {
        b.messageText = '* Você consola Whimsun. Ele agradece, tímido, e voa para longe.';
        b.subPhase = 'end_wait';
        b.onWinAction = 'fled';
      } else msg(b, '* Você assusta Whimsun. Ele chora e treme, mas não vai embora. Isso não ajudou.');
      return true;
    case 'vegetoid':
      if (act === 'dinner') { b.vegDinner = true; msg(b, '* Vegetoid oferece uma refeição saudável. Pegue o item verde durante o ataque!'); }
      else if (act === 'devour') {
        if (b.spareable) { b.messageText = '* Você devora a refeição de Vegetoid. Ele sorri satisfeito.'; b.subPhase = 'end_wait'; b.onWinAction = 'fled'; }
        else msg(b, '* Você ainda não aceitou a oferta de Vegetoid de verdade.');
      } else msg(b, '* Você conversa com Vegetoid. Ele só quer saber se você comeu direito.');
      return true;
    case 'napstablook':
      if (act === 'cheer') {
        // Nos dois primeiros Cheer, o switch original conta e narra; aqui só tratamos o terceiro e o final.
        if (b.napstaHat) { b.napstaCheerCount += 1; b.spareable = true; msg(b, '* Napstablook sorri de leve. "obrigado... eu vou indo."'); return true; }
        if (b.napstaCheerCount + 1 >= 3) { b.napstaCheerCount += 1; b.napstaHat = true; msg(b, '* Napstablook forma um chapéu com as lágrimas: "Dapper Blook". Ele para de atacar e espera sua resposta.'); return true; }
        return false;
      }
      if (act === 'threaten' || (act === 'flirt' && !b.napstaHat)) { b.napstaSad = 8; msg(b, '* Napstablook fica deprimido. As lágrimas vão cair em dobro por um tempo.'); return true; }
      if (act === 'flirt' && b.napstaHat) { b.spareable = true; msg(b, '* Napstablook fica sem jeito e sorri. "oh... eu vou indo."'); return true; }
      return false;
    case 'dummy':
      b.dummyTurns = (b.dummyTurns ?? 0) + 1;
      if (b.dummyTurns >= 8) { b.messageText = '* O Boneco se cansa de esperar e vai embora.'; b.subPhase = 'end_wait'; b.onWinAction = 'fled'; return true; }
      return false;
    default:
      return false;
  }
}

/** Ao tocar a pastilha verde de Vegetoid depois de Dinner: cura 1 HP e libera MERCY. */
export function vegetoidPellet(b: RuinsBattle): number {
  if (b.enemyId !== 'vegetoid') return 5;
  if (b.vegDinner) b.spareable = true;
  return 1;
}
