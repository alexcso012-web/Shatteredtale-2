import type { DialogueLine, StoryFlags } from './types';
import type { StoryRouteTone } from './rules';
import { bond } from './routeScenes';

const say = (text: string) => ({ text, voice: 'blue', speaker: 'Blue', portrait: 'blue_serious' }) as DialogueLine;

/** Blue faz as contas antes do julgamento original. */
export function judgementHistory(eventId: string, f: StoryFlags, tone: StoryRouteTone, lines: DialogueLine[]): DialogueLine[] {
  if (eventId !== 'judgement_hall_confrontation' || !lines.length) return lines;
  const count = say(`* "Fiz as contas, pirralha. Poupados: ${f.sparesCount}. Que não voltaram: ${f.killsCount}."`);
  const verdict =
    tone === 'genocide' ? '* "Eu lembro de cada reinício. Em nenhum deles isso deixou de ser escolha sua."'
    : f.killsCount === 0 ? '* "Ninguém virou pó. Em todos os reinícios, essa é a parte que eu não queria esquecer."'
    : bond(f) === 'forte' ? '* "Teve gente que você salvou. Isso conta. Não apaga o resto."'
    : '* "Dá pra reiniciar a linha do tempo. Eu continuo lembrando."';
  return [count, say(verdict), ...lines];
}

export function creditsCard(f: StoryFlags, route: 'neutral' | 'genocide'): string {
  const total = `Poupados: ${f.sparesCount} · Caídos: ${f.killsCount}`;
  return route === 'genocide' ? `SHATTEREDTALE · Rota Genocida · ${total}` : `* SHATTEREDTALE — Rota Neutra. ${total}. Obrigado por jogar.`;
}
