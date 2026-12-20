import type { DialogueLine, EnemyId, StoryFlags } from './types';
import type { StoryRouteTone } from './rules';

const say = (voice: string, text: string) => ({ voice, text }) as DialogueLine;
const phone = say('narrator', '* (Uma mensagem chega no celular.)');

/** Laço com os amigos: poupar aproxima, matar pesa o dobro. */
export const bond = (f: StoryFlags) => (f.sparesCount - 2 * f.killsCount >= 3 ? 'forte' : f.killsCount > 0 ? 'abalado' : 'novo');

type Scene = Record<StoryRouteTone, DialogueLine[]>;

function sceneFor(region: string, f: StoryFlags): Scene | null {
  const warm = bond(f) === 'forte';
  if (region === 'snowdin' && f.zackBossDone) {
    const z = f.zackOutcome !== 'killed';
    return {
      pacifist: [say('zack', '"Jantar lá em casa depois! Já contei você na mesa."'), say('blue', warm ? '"Ele fez um prato com seu nome. Literalmente. De macarrão."' : '"Aceita. Ele não aceita não."')],
      neutral: z
        ? [say('zack', '"Contei os moradores hoje. Contei duas vezes."'), say('blue', '"Ele não dormiu. Pensa nisso no caminho."')]
        : [say('blue', '"O cachecol dele ficou na neve. Não tenho nada pra rir hoje."')],
      genocide: z ? [say('zack', '"Levei as crianças pra longe. Se quiser parar, eu volto pra conversar."'), say('blue', '"Ele ainda espera. Eu não."')]
        : [say('blue', '"O cachecol dele ficou aqui. Não tenho piada pra isso."')],
    };
  }
  if (region === 'waterfall' && f.undyneOutcome === 'spared')
    return {
      pacifist: [say('undyne', warm ? '"Separei uma lança de treino pra você. Não espalha."' : '"Treino amanhã. Sem desculpa!"'), say('undyne', '"E avisa o preguiçoso que ele pode vir junto. Se quiser."')],
      neutral: [say('undyne', '"Você me poupou. Outros não tiveram isso. Não vou esquecer nenhum dos dois."')],
      genocide: [say('undyne', '"Ainda estou respirando. Enquanto eu estiver, ninguém fica pra trás."')],
    };
  if (region === 'hotland' && f.waterfallCompleted)
    return {
      pacifist: [say('alphys', '"O B-blue me mandou mensagem. A primeira em muito tempo... obrigada."')],
      neutral: [say('alphys', '"Alguns sensores pararam de responder. Eu fico atualizando a tela."')],
      genocide: [say('alphys', '"Abri o laboratório como abrigo. P-por favor, não venha."')],
    };
  if (region === 'home' && f.hotlandCompleted)
    return {
      pacifist: [say('blue', warm ? '"Chega lá inteiro. Tem gente esperando você. Eu incluso."' : '"Quase lá. Não estraga agora, hein."')],
      neutral: [say('blue', '"Antes do salão, pensa em cada nome. Eu vou perguntar."')],
      genocide: [say('blue', '"Eu lembro das outras vezes. Te espero no salão."')],
    };
  return null;
}

/** Cena única por região, no primeiro salvamento em que os personagens já podem falar. */
export function routeScene(eventId: string, f: StoryFlags, tone: StoryRouteTone, lines: DialogueLine[]): DialogueLine[] {
  if (!eventId.startsWith('save_')) return lines;
  const region = /snowdin/.test(eventId) ? 'snowdin' : /waterfall|undyne/.test(eventId) ? 'waterfall' :
    /hotland|muffet|mtt|core|lab/.test(eventId) ? 'hotland' : /new_home|coffins|throne/.test(eventId) ? 'home' : '';
  const seen = f.seenScenes ?? '';
  const scene = region && !seen.includes(region) ? sceneFor(region, f) : null;
  if (!scene) return lines;
  f.seenScenes = `${seen},${region}`;
  return [...lines, phone, ...scene[tone]];
}

export function encounterLine(id: EnemyId, f: StoryFlags, tone: StoryRouteTone): string | null {
  if (id === 'dummy' || id === 'flowey_tutorial') return null;
  const boss = id.endsWith('_boss');
  if (tone === 'genocide') return boss ? '* Desta vez não há ensaio. É para valer.' : '* Ele treme. Sabe o que você tem feito.';
  if (tone === 'neutral' && f.killsCount >= 3) return boss ? '* Os boatos sobre você chegaram antes.' : '* Ele hesita ao ver o pó nas suas mãos.';
  if (tone === 'pacifist' && bond(f) === 'forte') return boss ? '* Dizem que você sabe ouvir.' : '* Ele já ouviu falar da sua gentileza.';
  return null;
}
