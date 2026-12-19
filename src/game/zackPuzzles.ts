import type { DialogueLine, StoryFlags } from './types';
import type { RoomObject } from './types';

const SEQ = ['zp_a', 'zp_b', 'zp_l'];
const LAMPS: Record<string, number> = { zp_1: 0b0011, zp_2: 0b0110, zp_3: 0b1010 };
const NAMES: Record<string, string> = { zp_a: 'AZUL', zp_b: 'BRANCA', zp_l: 'LARANJA' };

const say = (text: string, voice = 'narrator', onCompleteAction?: string) =>
  ({ text, voice, onCompleteAction }) as DialogueLine;

export function zackObjects(flags: StoryFlags, puzzle: 1 | 2): RoomObject[] {
  if (flags.zackOutcome === 'killed') return [];
  const obj = (id: string, x: number, y: number, sprite: string) =>
    ({ id, x, y, w: 16, h: 16, solid: false, sprite, onInteractId: id }) as RoomObject;
  if (puzzle === 1) {
    const step = flags.zackSeqStep ?? 0;
    const lit = (id: string) => (flags.zackSeqSolved || SEQ.indexOf(id) < step ? '_on' : '');
    return [
      obj('zp_rules', 120, 132, 'zp_sign'),
      obj('zp_l', 150, 132, 'zp_orange' + lit('zp_l')),
      obj('zp_a', 190, 132, 'zp_blue' + lit('zp_a')),
      obj('zp_b', 230, 132, 'zp_white' + lit('zp_b')),
    ];
  }
  const mask = flags.zackLampsSolved ? 0b1111 : (flags.zackLamps ?? 0);
  return [
    obj('zp_rules2', 120, 208, 'zp_sign'),
    ...[0, 1, 2, 3].map((i) => ({ ...obj('zp_lamp' + i, 150 + i * 26, 200, mask & (1 << i) ? 'zp_lamp_on' : 'zp_lamp_off'), onInteractId: 'zp_rules2' })),
    ...['zp_1', 'zp_2', 'zp_3'].map((id, i) => obj(id, 150 + i * 36, 228, 'zp_white')),
  ];
}

export function zackEvent(id: string, flags: StoryFlags): DialogueLine[] | null {
  const hurt = flags.killsCount > 0;
  if (id === 'zp_rules') {
    if (flags.zackSeqSolved)
      return [say('* "Você seguiu a ronda certinha. Eu sabia que dava pra ler as pistas!"', 'zack'), say('* "Eu chutei três vezes. E fui eu que vi ele escrever."', 'blue')];
    return [
      say(hurt ? '* "Tem gente sumindo da floresta... Ainda assim, regra é regra. Faça a ronda."' : '* "RONDA DA GUARDA! Três placas, uma ordem. Pense antes de pisar!"', 'zack'),
      say('* 1. A branca não abre a ronda. 2. A laranja vem logo depois da branca. 3. A azul não fecha a ronda.'),
      say('* "Ele passou a noite numerando as regras. Todas as três."', 'blue'),
    ];
  }
  if (id === 'zp_rules2') {
    if (flags.zackLampsSolved)
      return [say('* "As quatro luzes! Agora a patrulha enxerga o caminho de volta."', 'zack'), say('* "Ótimo. Posso cochilar com a luz acesa."', 'blue')];
    return [
      say('* "PROVA DAS LANTERNAS! Acenda as quatro luzes para liberar a trilha até a cidade. Cada botão inverte duas delas!"', 'zack'),
      say('* Da esquerda para a direita: botão 1 = lanternas 1 e 2; botão 2 = 2 e 3; botão 3 = 2 e 4.'),
    ];
  }
  if (SEQ.includes(id))
    return flags.zackSeqSolved ? [say('* A placa já brilha. A ronda está completa.')] : [say(`* Você pisa na placa ${NAMES[id]}.`, 'narrator', id)];
  if (id in LAMPS)
    return flags.zackLampsSolved ? [say('* O mecanismo está travado com tudo aceso.')] : [say(`* Você aperta o botão ${id.slice(-1)}.`, 'narrator', id)];
  return null;
}

/** Aplica um passo e devolve o retorno. Errar nunca trava: basta tentar de novo. */
export function applyZack(flags: StoryFlags, id: string): DialogueLine[] {
  if (SEQ.includes(id) && !flags.zackSeqSolved) {
    const step = flags.zackSeqStep ?? 0;
    if (SEQ[step] !== id) {
      flags.zackSeqStep = 0;
      return [say('* BZZT! As placas apagam. A ronda recomeça.'), say('* "Quase! Releia a regra 2 e tente outra vez."', 'zack')];
    }
    flags.zackSeqStep = step + 1;
    if (step + 1 < SEQ.length) return [say('* Clique! A placa permanece acesa.')];
    flags.zackSeqSolved = true;
    return [say('* "RONDA PERFEITA! Você parou para pensar. Isso é coisa de guarda de verdade."', 'zack'), say('* "Cuidado, humano. Daqui a pouco ele te dá um cachecol."', 'blue')];
  }
  if (id in LAMPS && !flags.zackLampsSolved) {
    flags.zackLamps = (flags.zackLamps ?? 0) ^ LAMPS[id];
    if (flags.zackLamps !== 0b1111) return [say('* As lanternas mudam. Apertar de novo desfaz a jogada.')];
    flags.zackLampsSolved = true;
    return [say('* "VOCÊ ACENDEU TUDO! Vou anotar: recruta honorário... em observação."', 'zack')];
  }
  return [];
}
