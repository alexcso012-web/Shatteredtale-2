import type { DialogueLine, StoryFlags } from './types';
import type { StoryRouteTone } from './rules';

const NAMES: Record<string, string> = {
  froggit: 'Froggit', whimsun: 'Whimsun', moldsmal: 'Moldsmal', loox: 'Loox', vegetoid: 'Vegetoid', snowdrake: 'Snowdrake', icecap: 'Ice Cap',
  chilldrake: 'Chilldrake', doggo: 'Doggo', lesser_dog: 'Lesser Dog', greater_dog: 'Greater Dog', aaron: 'Aaron', woshua: 'Woshua',
  moldbygg: 'Moldbygg', shyren: 'Shyren', vulkin: 'Vulkin', tsunderplane: 'Tsunderplane', pyrope: 'Pyrope',
};

/** Registro de consequências: guarda quem caiu e quem foi poupado (ids separados por vírgula). */
export function recordFate(flags: StoryFlags, id: string, fate: 'killed' | 'spared'): void {
  const key = fate === 'killed' ? 'killedLog' : 'sparedLog';
  flags[key] = flags[key] ? `${flags[key]},${id}` : id;
}

const names = (log: string | undefined) => (log ?? '').split(',').filter((id) => NAMES[id]).map((id) => NAMES[id]);
const say = (voice: string, text: string) => ({ voice, text }) as DialogueLine;

type Who = 'blue' | 'zack' | 'undyne' | 'alphys';
function reaction(who: Who, flags: StoryFlags, tone: StoryRouteTone): string {
  const dead = names(flags.killedLog).pop();
  const spared = names(flags.sparedLog).pop();
  if (tone === 'genocide')
    return {
      blue: '"Eu já vi muita coisa se repetir. Desta vez eu não vou fingir que é piada."',
      zack: '"Eu ainda acredito que você pode parar. Mas não vou sair da frente de ninguém."',
      undyne: '"A Guarda está tirando todo mundo daqui. Você vai ter que passar por mim."',
      alphys: '"A-as câmeras... eu vi. Por favor, não chegue mais perto."',
    }[who];
  if (tone === 'neutral') {
    if (dead)
      return {
        blue: `"${dead} não voltou pra casa. Eu reparei. Quer me contar o motivo?"`,
        zack: `"Ouvi falar de ${dead}. Todo mundo pode mudar... mas isso começa por admitir."`,
        undyne: `"Estão procurando por ${dead}. Estou de olho em você."`,
        alphys: `"O sinal de ${dead} sumiu... e-eu não sei o que pensar."`,
      }[who];
    return {
      blue: '"Você tá com cara de quem fez escolhas difíceis. Senta um pouco."',
      zack: '"Ainda dá tempo de escolher melhor o próximo passo. Eu ajudo."',
      undyne: '"Ainda não decidi se confio em você."',
      alphys: '"H-há coisas nos registros que não combinam... toma cuidado."',
    }[who];
  }
  const thanks = spared ? `${spared} disse que você teve paciência. ` : '';
  return {
    blue: flags.waterfallCompleted ? `"${thanks}E... a Undyne perguntou de mim? Só curiosidade."` : `"${thanks}Sobrou um pouco de ketchup de confiança pra você."`,
    zack: `"${thanks}Eu sabia que dava pra resolver conversando!"`,
    undyne: flags.waterfallCompleted ? `"${thanks}Aquele preguiçoso ri diferente quando você tá por perto. Não conta pra ele."` : `"${thanks}Você é mais teimoso que eu!"`,
    alphys: `"${thanks}I-isso vai direto pro meu caderno. O de ciência! Só o de ciência."`,
  }[who];
}

const CIVILIANS = ['talk_hotland_vendor', 'talk_burgerpants_shop', 'talk_resort_guest', 'talk_new_home_story_2'];

export function routeDialogue(eventId: string, flags: StoryFlags, tone: StoryRouteTone, lines: DialogueLine[]): DialogueLine[] {
  // Evacuação: só substitui conversas sem ação ou escolha, para nunca travar a progressão.
  if (tone === 'genocide' && (CIVILIANS.includes(eventId) || /bunny|town_kid|townsfolk/.test(eventId)) && lines.every((l) => !l.onCompleteAction && !('choices' in l)))
    return [say('narrator', '* Um bilhete apressado: "Fomos com a evacuação. Não nos procure."')];
  const who = (['blue', 'zack', 'undyne', 'alphys'] as const).find((w) => eventId.startsWith('talk_') && eventId.includes(w));
  const curatedBlue =
    eventId === 'talk_blue_gauntlet' ||
    eventId === 'talk_blue_entry_followup' ||
    eventId === 'talk_blue_wish_cavern' ||
    eventId === 'talk_blue_post_judgement';
  if (
    !who ||
    !lines.length ||
    eventId.includes('limbo') ||
    (who === 'zack' && flags.zackOutcome === 'killed') ||
    (who === 'undyne' && flags.undyneOutcome === 'killed') ||
    (eventId === 'talk_undyne_house' && flags.undyneOutcome !== 'spared') ||
    (curatedBlue && (tone === 'genocide' || flags.zackOutcome === 'killed')) ||
    lines.some((l) => 'choices' in l && Boolean(l.choices && l.choices.length > 0))
  )
    return lines;
  return [...lines, say(who, reaction(who, flags, tone))];
}

/** Na Neutra, quem já viu violência demais desconfia e pede mais um gesto. */
export const distrusts = (flags: StoryFlags, tone: StoryRouteTone) => tone === 'neutral' && flags.killsCount >= 3;
