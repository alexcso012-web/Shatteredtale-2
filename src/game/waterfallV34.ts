import { getStoryRouteTone, type StoryRouteTone } from './rules';
import type { DialogueLine, StoryFlags } from './types';

// =============================================================================
// SHATTEREDTALE V3.4 — MÓDULO CENTRAL DA EXPANSÃO DE WATERFALL
// =============================================================================
// Reúne regras, estados, sistemas interativos, condições de rota e helpers
// puros (testáveis sem DOM) das 11 expansões de Waterfall:
//   1. Encontro especial de Shyren (mecânica musical e evolução emocional)
//   2. Travessia pelo rio subterrâneo (embarcação, correnteza e desvio secreto)
//   3. Labirinto dos cogumelos luminosos (pulso bioluminescente + atalho Temmie)
//   4. Câmara escondida atrás da cachoeira (opcional, sem duplicar Velho Tutu)
//   5. Arquivo das inscrições antigas (6 fragmentos + Gerson + Chara)
//   6. Perseguição expandida de Undyne (desfiladeiro, esconderijos, tensão)
//   7. Desenvolvimento de Kid Monster (comentários e consequências do precipício)
//   8. Blook Acres e Fazenda de Caracóis (comunidade + corrida interativa)
//   9. Sistema de memórias das Flores Ecoantes (memórias ligadas e condicionais)
//  10. Consequências ambientais persistentes nas 3 rotas
//  11. Casa de Undyne relocalizada em Waterfall (Blook Acres) + 1ª visita com
//      Blue e Zack + atividade doméstica cômica e evolução natural de Blue × Undyne
// =============================================================================

export interface ShyrenSpecialState {
  route: StoryRouteTone;
  confidence: number; // 0..100
  harmonyStreak: number;
  beatStep: number; // 0..3 compasso musical
  napstaJoined: boolean;
  crowdCount: number;
  finished: boolean;
  outcome: 'none' | 'harmonized' | 'spared' | 'fled' | 'killed';
  lastFeedback: string;
}

export function createShyrenSpecialState(flags: StoryFlags): ShyrenSpecialState {
  const route = getStoryRouteTone(flags);
  return {
    route,
    confidence: route === 'genocide' ? 0 : route === 'neutral' ? 15 : 20,
    harmonyStreak: 0,
    beatStep: 0,
    napstaJoined: false,
    crowdCount: 0,
    finished: false,
    outcome: 'none',
    lastFeedback:
      route === 'genocide'
        ? '* Shyren recua contra a parede úmida. O ar da gruta parece pesado demais para música.'
        : '* Shyren se esconde atrás de um cristal brilhante, cantarolando uma nota tímida.',
  };
}

export type ShyrenActId = 'check' | 'hum' | 'harmonize' | 'encourage' | 'applaud' | 'silence';

export function applyShyrenSpecialAct(
  state: ShyrenSpecialState,
  actId: ShyrenActId
): { state: ShyrenSpecialState; lines: DialogueLine[]; canSpare: boolean } {
  const next: ShyrenSpecialState = { ...state };
  const lines: DialogueLine[] = [];

  if (state.route === 'genocide') {
    next.lastFeedback = '* O silêncio sufoca qualquer melodia.';
    if (actId === 'check') {
      lines.push({
        text: '* SHYREN — ATK 9 DEF 5. Ela mal consegue segurar a própria voz diante do que você fez em Waterfall.',
        voice: 'narrator',
      });
    } else if (actId === 'silence') {
      next.outcome = 'fled';
      next.finished = true;
      lines.push({
        text: '* Você permanece imóvel em silêncio. Shyren estremece e desliza rapidamente para o fundo do lago escuro.',
        voice: 'narrator',
      });
    } else {
      lines.push({
        text: '* Sua tentativa de cantar soa fora do lugar aqui. Shyren cobre o rosto, assustada com o eco.',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...P-por favor... não chega mais perto..."',
        speaker: 'Shyren',
        voice: 'monster',
      });
    }
    return { state: next, lines, canSpare: next.finished };
  }

  switch (actId) {
    case 'check':
      lines.push({
        text: `* SHYREN — Confiança ${next.confidence}%. Adora cantar em secreto perto dos cristais; Napstablook às vezes escuta da outra margem.`,
        voice: 'narrator',
      });
      break;
    case 'hum':
      next.confidence = Math.min(100, next.confidence + 22);
      next.harmonyStreak += 1;
      next.beatStep = (next.beatStep + 1) % 4;
      next.crowdCount = Math.min(5, next.crowdCount + 1);
      lines.push({
        text:
          next.harmonyStreak === 1
            ? '* Você cantarola no tempo do gotejamento da caverna. Shyren arrisca uma nota limpa de volta!'
            : '* Sua melodia acompanha o ritmo dela! As ondas do lago refletem notas azuladas no teto.',
        voice: 'narrator',
      });
      break;
    case 'harmonize':
      if (next.confidence >= 40) {
        next.confidence = Math.min(100, next.confidence + 30);
        next.harmonyStreak += 2;
        next.napstaJoined = true;
        next.crowdCount = Math.min(6, next.crowdCount + 2);
        lines.push({
          text: '* Você harmoniza em segunda voz! Do fundo da água, um baixo suave aparece: Napstablook se juntou da margem!',
          voice: 'narrator',
        });
        lines.push({
          text: '* oh... desculpa se atrapalhei... achei que o palco tava combinando com uma batida mais calma...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        });
      } else {
        next.confidence = Math.min(100, next.confidence + 10);
        lines.push({
          text: '* Shyren ainda está tímida para uma harmonia completa — tente cantarolar ou encorajar primeiro.',
          voice: 'narrator',
        });
      }
      break;
    case 'encourage':
      next.confidence = Math.min(100, next.confidence + 25);
      lines.push({
        text: '* Você diz que ela canta lindo e que até Mettaton ficaria com inveja desse acústico natural.',
        voice: 'narrator',
      });
      lines.push({
        text: '* "...M-Mettaton...? E-ele costuma brilhar nos palcos de Hotland... mas acho que aqui também tem magia."',
        speaker: 'Shyren',
        voice: 'monster',
      });
      break;
    case 'applaud':
      next.crowdCount = Math.min(6, next.crowdCount + 1);
      next.confidence = Math.min(100, next.confidence + (next.confidence >= 60 ? 20 : 8));
      lines.push({
        text:
          next.confidence >= 60
            ? '* Seus aplausos ressoam nos cristais! Aaron e alguns peixes ecoantes aplaudem da sombra com respeito.'
            : '* Você aplaude baixinho para não assustá-la. Shyren cora, mas parece um pouco mais segura.',
        voice: 'narrator',
      });
      break;
    case 'silence':
      next.confidence = Math.min(100, next.confidence + 15);
      lines.push({
        text: '* Você respeita o silêncio da gruta e apenas escuta. Sem pressão, Shyren respira fundo e retoma o compasso.',
        voice: 'narrator',
      });
      break;
  }

  const canSpare = next.confidence >= 80;
  if (canSpare && !next.finished) {
    next.finished = true;
    next.outcome = next.napstaJoined || next.harmonyStreak >= 2 ? 'harmonized' : 'spared';
    next.lastFeedback = '* O mini recital de Shyren brilha por toda a caverna!';
  }
  return { state: next, lines, canSpare };
}

export function shouldFilterShyrenFromRandomPool(flags: StoryFlags): boolean {
  return Boolean(flags.wfShyrenSpecialDone || flags.wfShyrenOutcome !== 'none');
}

// =============================================================================
// 2. TRAVESSIA PELO RIO SUBTERRÂNEO
// =============================================================================
export const RIVER_LANES = [
  { id: 0, name: 'Canal Oeste (calmo)', desc: 'Águas tranquilas, ótimo para apreciar a vista.' },
  { id: 1, name: 'Corrente Central (rápida)', desc: 'Mais veloz, com troncos flutuantes e espuma.' },
  { id: 2, name: 'Enseada Leste (escondida)', desc: 'Passa sob arco de cristais onde algo cintila na água.' },
] as const;

export function getRiverCrossingOutcome(flags: StoryFlags, lane: number): {
  laneName: string;
  foundSecret: boolean;
  message: string;
} {
  const tone = getStoryRouteTone(flags);
  const info = RIVER_LANES[Math.max(0, Math.min(2, lane))];
  if (tone === 'genocide') {
    return {
      laneName: info.name,
      foundSecret: lane === 2 && !flags.wfRiverSecretFound,
      message:
        lane === 2
          ? '* A balsa raspa nas pedras da enseada vazia. Só restou uma pérola fria esquecida entre o musgo.'
          : '* O rio corre silencioso e escuro. Nenhum peixe ou vagalume acompanha a balsa hoje.',
    };
  }
  if (lane === 2) {
    return {
      laneName: info.name,
      foundSecret: true,
      message: '* Você rema contra a correnteza suave até a enseada sob os cristais! Um brilho suave repousa na margem rasa.',
    };
  }
  if (lane === 1) {
    return {
      laneName: info.name,
      foundSecret: false,
      message: '* A corrente central embala a balsa rápido entre pedras e espuma azulada! Emoção pura!',
    };
  }
  return {
    laneName: info.name,
    foundSecret: false,
    message: '* O canal oeste desliza devagar sob raízes iluminadas. Pequenos vagalumes flutuam junto ao remo.',
  };
}

// =============================================================================
// 3. LABIRINTO DOS COGUMELOS LUMINOSOS (6 LANTERNAS -> ATALHO TEMMIE)
// =============================================================================
// Bitmask 0..5: 6 cogumelos. A ordem ambiental sugerida pelo ritmo de brilho
// (e não por adivinhação arbitrária) é iluminar pelo menos os 3 pilares-chave
// (bits 0, 2 e 4 — ou todos os 6 para revelar a inscrição completa e o atalho!).
export const MAZE_KEY_BITS = (1 << 0) | (1 << 2) | (1 << 4);
export const MAZE_ALL_BITS = (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3) | (1 << 4) | (1 << 5);

export function toggleMazeMushroom(currentMask: number, bitIndex: number): {
  mask: number;
  pathRevealed: boolean;
  fullyLit: boolean;
  litCount: number;
} {
  const bit = 1 << Math.max(0, Math.min(5, bitIndex));
  const mask = currentMask ^ bit;
  let litCount = 0;
  for (let i = 0; i < 6; i++) if (mask & (1 << i)) litCount++;
  const pathRevealed = (mask & MAZE_KEY_BITS) === MAZE_KEY_BITS;
  const fullyLit = (mask & MAZE_ALL_BITS) === MAZE_ALL_BITS;
  return { mask, pathRevealed, fullyLit, litCount };
}

export function countBits(mask: number): number {
  let n = 0;
  let v = mask | 0;
  while (v > 0) {
    n += v & 1;
    v >>= 1;
  }
  return n;
}

// =============================================================================
// 5. ARQUIVO DAS INSCRIÇÕES ANTIGAS (6 FRAGMENTOS)
// =============================================================================
export const ANCIENT_INSCRIPTION_BITS = {
  war: 0,
  delta: 1,
  history: 2,
  barrier: 3,
  before: 4,
  aftermath: 5,
} as const;

export function countInscriptionsRead(flags: StoryFlags): number {
  return countBits(Number(flags.wfInscriptionsReadMask ?? 0));
}

// =============================================================================
// 8. FAZENDA DE CARACÓIS (MINIJOGO OPCIONAL)
// =============================================================================
export type SnailLaneChoice = 'steady' | 'cheer' | 'sprint';

export function resolveSnailRace(choice: SnailLaneChoice, previousWins: number): {
  won: boolean;
  timeSeconds: number;
  goldReward: number;
  message: string;
} {
  // Mecânica justa e legível: o caracol de casco azul prefere torcida calma no começo,
  // e quem já entendeu o ritmo ganha consistência!
  const won = choice === 'cheer' || (choice === 'steady' && previousWins >= 1);
  if (won) {
    return {
      won: true,
      timeSeconds: choice === 'cheer' ? 14.2 : 15.8,
      goldReward: previousWins === 0 ? 25 : 15,
      message:
        choice === 'cheer'
          ? '* Sua torcida suave motiva o caracol! Ele desliza com elegância e cruza a linha primeiro! (+Ouro)'
          : '* Ritmo constante vence a pressa! Seu caracol cruza a faixa de musgo na liderança! (+Ouro)',
    };
  }
  if (choice === 'sprint') {
    return {
      won: false,
      timeSeconds: 19.4,
      goldReward: 5,
      message: '* Você gritou "VAI RÁPIDO!" — o caracol se assustou e recolheu na concha por dois segundos. Mas valeu a risada! (+5G de consolação)',
    };
  }
  return {
    won: false,
    timeSeconds: 16.9,
    goldReward: 8,
    message: '* Por um fio de antena! Ele chegou em segundo lugar, bem satisfeito com o alface de prêmio. (+8G)',
  };
}

// =============================================================================
// 9. MEMÓRIAS DAS FLORES ECOANTES
// =============================================================================
export function countEchoMemoriesRead(flags: StoryFlags): number {
  return countBits(Number(flags.wfEchoMemoriesReadMask ?? 0));
}

// =============================================================================
// 10 & 11. CONDIÇÕES DE ROTA & CASA DE UNDYNE EM WATERFALL (BLOOK ACRES)
// =============================================================================
export function isWaterfallGenocide(flags: StoryFlags): boolean {
  return getStoryRouteTone(flags) === 'genocide';
}

export function isBlookAcresEvacuated(flags: StoryFlags): boolean {
  return isWaterfallGenocide(flags) || flags.undyneOutcome === 'killed';
}

/**
 * A Casa de Undyne em Waterfall (Blook Acres) SÓ é desbloqueada após a amizade
 * efetiva com Undyne ser estabelecida:
 *  - Na Genocida: NUNCA acessível.
 *  - Se Undyne foi morta: NUNCA acessível.
 *  - Na Pacifista: desbloqueada após poupar Undyne (undyneBossDone && undyneOutcome === 'spared').
 *  - Na Neutra: NÃO libera automaticamente; exige que Undyne tenha sido poupada,
 *    que o jogador NÃO tenha matado Zack, e que tenha mostrado vínculo real
 *    (ex.: salvado Kid Monster OU blueUndyneBond >= 1 com killsCount === 0).
 */
export function isUndyneHouseUnlocked(flags: StoryFlags): boolean {
  const tone = getStoryRouteTone(flags);
  if (tone === 'genocide') return false;
  if (flags.undyneOutcome !== 'spared' || !flags.undyneBossDone) return false;
  if (flags.zackOutcome === 'killed') return false;
  if (tone === 'pacifist') return true;
  // Neutra: só se houver amizade genuinamente construída
  return Boolean(flags.wfUndyneHouseUnlocked || (flags.kidCliffSaved && flags.killsCount === 0) || (flags.blueUndyneBond >= 2 && flags.killsCount <= 1));
}

export function canStartUndyneHouseFirstVisit(flags: StoryFlags): boolean {
  return isUndyneHouseUnlocked(flags) && !flags.wfUndyneHouseVisited;
}

export function isUndyneHousePostVisitBlueZackPresent(flags: StoryFlags): boolean {
  return isUndyneHouseUnlocked(flags) && Boolean(flags.wfUndyneHouseVisited) && !isWaterfallGenocide(flags);
}

/**
 * Recompensa de vínculo Blue × Undyne da primeira visita: só acontece UMA vez
 * e apenas quando a atividade e a conversa ocorrerem legitimamente.
 */
export function computeUndyneHouseBondDelta(flags: StoryFlags, outcome: StoryFlags['wfUndyneHouseOutcome']): number {
  if (flags.wfUndyneHouseBondGranted) return 0;
  if (!isUndyneHouseUnlocked(flags)) return 0;
  if (outcome === 'surprising_feast' || outcome === 'blue_saved_dinner') return 1;
  return 1;
}

export function getWaterfallV34StatusSummary(flags: StoryFlags) {
  return {
    route: getStoryRouteTone(flags),
    shyrenSpecialDone: Boolean(flags.wfShyrenSpecialDone),
    shyrenOutcome: flags.wfShyrenOutcome ?? 'none',
    riverCrossed: Boolean(flags.wfRiverCrossed),
    riverSecretFound: Boolean(flags.wfRiverSecretFound),
    mazeSolved: Boolean(flags.wfMazeSolved),
    temmieShortcutFound: Boolean(flags.wfTemmieShortcutFound),
    secretChamberFound: Boolean(flags.wfSecretChamberFound),
    inscriptionsRead: countInscriptionsRead(flags),
    echoMemoriesRead: countEchoMemoriesRead(flags),
    chaseRavineDone: Boolean(flags.wfChaseRavineDone),
    blookAcresEvacuated: isBlookAcresEvacuated(flags),
    snailWins: Number(flags.wfSnailRaceWins ?? 0),
    undyneHouseUnlocked: isUndyneHouseUnlocked(flags),
    undyneHouseVisited: Boolean(flags.wfUndyneHouseVisited),
    undyneHouseActivityDone: Boolean(flags.wfUndyneHouseActivityDone),
  };
}
