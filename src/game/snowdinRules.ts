import type { EnemyId } from './types';
import type { StoryRouteTone } from './rules';

export interface SnowBattle {
  enemyId: EnemyId;
  spareable: boolean;
  messageText: string;
  subPhase: string;
  onWinAction?: string;
  turnNumber: number;
  provoked?: boolean;
  snow?: Record<string, number | boolean>;
}
const msg = (b: SnowBattle, t: string) => { b.messageText = t; b.subPhase = 'message'; };
const flee = (b: SnowBattle, t: string) => { b.messageText = t; b.subPhase = 'end_wait'; b.onWinAction = 'fled'; };
const n = (b: SnowBattle, k: string) => Number(b.snow![k] ?? 0);

/** Condições individuais de MERCY de Snowdin. Retorna true se tratou o ACT. */
export function snowdinAct(b: SnowBattle, act: string, tone: StoryRouteTone, kills = 0, roll = Math.random()): boolean {
  b.snow ??= {};
  const s = b.snow;
  switch (b.enemyId) {
    case 'snowdrake':
      if (act === 'check') { s.told = true; return false; } // ação neutra: dá chance de contar a piada
      if (act === 'laugh') { if (s.told) { b.spareable = true; msg(b, '* Você ri da piada. Snowdrake se enche de orgulho.'); } else msg(b, '* Snowdrake ainda não contou nada. Dê a ele a chance primeiro.'); return true; }
      if (act === 'heckle') { if (roll < 1 / 6) flee(b, '* Snowdrake fica envergonhado e vai embora.'); else msg(b, '* Você vaia Snowdrake. Ele se irrita, mas continua.'); return true; }
      if (act === 'joke') { msg(b, '* Você conta uma piada. Snowdrake aprecia, mas isso não o convence sozinho.'); return true; }
      return false;
    case 'icecap':
      if (act === 'ignore') { s.ignored = n(b, 'ignored') + 1; if (s.ignored >= 2) { b.spareable = true; msg(b, '* Ice Cap se cansa de chamar atenção. Já não quer lutar.'); } else msg(b, '* Você ignora Ice Cap. Ele ajeita o chapéu, ansioso.'); return true; }
      if (act === 'steal') { if (b.spareable) { s.ice = true; msg(b, '* Você pega o chapéu. Ele derrete! Ice Cap agora é só Ice.'); } else msg(b, '* Ice Cap segura o chapéu com força. Ainda não é a hora.'); return true; }
      return false;
    case 'chilldrake':
      if (act === 'check') {
        s.speech = true;
        return false; // ele aproveita o turno para discursar
      }
      if (act === 'agree') {
        if (s.speech || b.turnNumber >= 1) {
          s.speech = true;
          b.spareable = true;
          msg(b, '* Você ri e concorda com a piada sarcástica de Chilldrake! Ele se ajeita, finalmente se sentindo ouvido.');
        } else {
          s.speech = true;
          msg(b, '* Chilldrake solta uma piada seca sobre "não ligar para nada". Agora ele espera ver se você concorda!');
        }
        return true;
      }
      if (act === 'tease') {
        s.speech = true;
        b.provoked = true;
        msg(b, '* Você provoca Chilldrake. Ele bufou, irritado, mas acabou soltando o discurso mesmo assim.');
        return true;
      }
      if (act === 'joke') {
        s.speech = true;
        msg(b, '* Você conta uma piada ruim. Chilldrake tenta não rir, revira os olhos e devolve uma ainda pior — agora dê razão a ele!');
        return true;
      }
      return false;
    case 'doggo':
      if (act === 'stay_still') { s.armed = true; s.moved = false; msg(b, '* Você fica imóvel. Doggo semicerra os olhos.'); return true; }
      if (act === 'pet') {
        if (s.armed && !s.moved) { b.spareable = true; return false; } // original: afago libera
        s.armed = false; s.fails = n(b, 'fails') + 1;
        if (s.fails >= 2) { b.spareable = true; msg(b, '* Doggo se cansa de desconfiar e deixa você em paz.'); return true; }
        msg(b, '* Doggo achou que você se mexeu. Escolha Ficar Parado, não toque nas setas e só então faça carinho.'); return true;
      }
      return false;
    case 'dogamy_dogaressa':
      if (act === 'roll') { s.rolled = true; return false; }
      if (act === 're_sniff') { if (s.rolled) { s.sniffed = true; msg(b, '* Os dois cheiram você de novo. "Um filhote perdido!"'); } else msg(b, '* Eles já conhecem seu cheiro. Mude-o primeiro.'); return true; }
      if (act === 'pet') {
        if (!s.sniffed) { msg(b, '* Eles rosnam. Ainda não confiam no seu cheiro.'); return true; }
        s.pets = n(b, 'pets') + 1;
        if (s.pets === 1) msg(b, '* Você acaricia Dogamy. Dogaressa espera, com ciúmes.');
        else { b.spareable = true; msg(b, '* Você acaricia Dogaressa. Os dois abanam o rabo.'); }
        return true;
      }
      return false;
    case 'lesser_dog':
      if (act === 'ignore') { msg(b, '* Você ignora Lesser Dog. O pescoço dele murcha, decepcionado.'); return true; }
      return false; // Pet segue a regra original: um afago já basta
    case 'greater_dog': {
      const step = n(b, 'step');
      if (act === 'ignore') { s.ign = n(b, 'ign') + 1; if (s.ign >= 4) { b.spareable = true; msg(b, '* Greater Dog perde o interesse e se deita.'); return true; } }
      const want = ['beckon|ignore', 'pet', 'play', 'pet', 'pet'][step];
      if (want && want.split('|').includes(act)) {
        s.step = step + 1;
        if (s.step >= 5) { b.spareable = true; msg(b, '* Greater Dog está exausto de tanto brincar e carinho.'); }
        else msg(b, ['* Greater Dog te olha animado.', '* Ele se esfrega em você.', '* Vocês brincam! Ele quer mais carinho.', '* Ele fica quase manso.'][step]);
      } else if (act !== 'check') msg(b, `* Greater Dog inclina a cabeça. Ele parece querer ${({ 'beckon|ignore': 'sua atenção ou desprezo', pet: 'carinho', play: 'brincar' } as Record<string, string>)[want] ?? 'mais carinho'}.`);
      return act !== 'check';
    }
    case 'zack_boss': {
      if (act === 'check') return false;
      s.talk = n(b, 'talk') + (act === 'talk' ? 1 : 0);
      if (act === 'challenge') { b.provoked = true; msg(b, '* Você o desafia. Zack sorri: "ISSO! Agora é uma luta de verdade!"'); return true; }
      if (tone === 'genocide') { msg(b, '* Zack não baixa a guarda: "Eu vi o que você fez. Não vou parar."'); return true; }
      const need = kills > 0 ? 3 : 2, late = kills > 0 ? 8 : 6;
      if (act === 'flirt') { msg(b, '* Zack fica vermelho: "Eu... não é pra isso que estamos aqui!"'); return true; }
      if (n(b, 'talk') >= need && b.turnNumber >= late) { b.spareable = true; msg(b, '* Zack abaixa os ossos. Ele já entendeu: você não quer machucar ninguém.'); }
      else msg(b, kills > 0 ? '* Zack ouve, mas está preocupado com o que viu. Precisa de mais tempo.' : '* Zack escuta, animado. Mostre que aguenta mais da luta!');
      return true;
    }
    default:
      return false;
  }
}

export function snowdinMoved(b: SnowBattle) { (b.snow ??= {}).moved = true; }

/** Compara a posição da alma com a do quadro anterior. O início de cada turno zera a referência. */
export function trackSoul(b: SnowBattle & { lastSoulX?: number; lastSoulY?: number }, x: number, y: number): boolean {
  const moved = b.lastSoulX !== undefined && (Math.abs(x - b.lastSoulX) > 0.05 || Math.abs(y - (b.lastSoulY ?? y)) > 0.05);
  b.lastSoulX = x; b.lastSoulY = y;
  if (moved) snowdinMoved(b);
  return moved;
}

/** Rede de segurança: lutas comuns nunca ficam sem saída. */
export function patienceSpare(b: SnowBattle): boolean {
  if (b.enemyId.endsWith('_boss') || b.spareable || b.turnNumber < 14) return false;
  b.spareable = true;
  return true;
}
