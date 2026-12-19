import type { BattleBullet, EnemyId } from './types';
import type { StoryRouteTone } from './rules';

// Fontes: arrpeegeez (walkthrough Pacifista), wikiHow/Kiwix (Royal Guards), Steam Community e CyberPost (Muffet),
// Undertale Wiki (Encounter/Flee, Watercooler). Mettaton EX não foi pesquisado a fundo: mantém a audiência atual.
export interface HotBattle {
  enemyId: EnemyId; spareable: boolean; messageText: string; subPhase: string; onWinAction?: string;
  turnNumber: number; snow?: Record<string, number | boolean>;
}
const msg = (b: HotBattle, t: string) => { b.messageText = t; b.subPhase = 'message'; };
const num = (b: HotBattle, k: string) => Number(b.snow![k] ?? 0);

export function hotlandAct(b: HotBattle, act: string, tone: StoryRouteTone, wallet = { gold: 0 }): boolean {
  b.snow ??= {};
  const s = b.snow;
  switch (b.enemyId) {
    case 'vulkin':
      if (act === 'hug') { b.spareable = true; msg(b, '* Você abraça Vulkin. Ele fica radiante e perde a vontade de lutar.'); return true; }
      if (act === 'encourage') { msg(b, '* Você o encoraja. Vulkin sorri e solta um trovão de pura alegria. Quase aquece demais.'); return true; }
      return false;
    case 'tsunderplane':
      if (act === 'approach') { s.approached = true; msg(b, '* Você se aproxima. Tsunderplane finge não se importar, mas não se afasta.'); return true; }
      if (act === 'flirt') {
        if (s.approached) { b.spareable = true; msg(b, '* Você flerta. Tsunderplane fica vermelha: "N-não é como se eu gostasse de você!"'); }
        else msg(b, '* Você flerta. Tsunderplane se esquiva, desconfiada. Aproxime-se primeiro.');
        return true;
      }
      return false;
    case 'pyrope':
      if (act === 'heat_up') { s.heat = num(b, 'heat') + 1; if (s.heat >= 2) { b.spareable = true; msg(b, '* Pyrope está tão aquecida que se deixa levar pela festa. Não quer mais lutar.'); } else msg(b, '* Você esquenta o ambiente. Pyrope sorri e brilha mais.'); return true; }
      if (act === 'cool_down') { s.heat = Math.max(0, num(b, 'heat') - 1); b.spareable = false; msg(b, '* Você esfria Pyrope. Ela murcha e fica de mau humor.'); return true; }
      return false;
    case 'royal_guards':
      if (act === 'clean_armor') { s.cleaned = true; msg(b, '* Você limpa a armadura de RG 02. Ele fica envergonhado, e RG 01 estranha o clima.'); return true; }
      if (act === 'whisper') {
        if (s.cleaned) { b.spareable = true; msg(b, '* Você sussurra para RG 01. Os dois guardas se olham e combinam de tomar um sorvete depois.'); }
        else msg(b, '* RG 01 não entende o sussurro. RG 02 está distraído demais para ajudar.');
        return true;
      }
      if (act === 'mention_zack') { s.zack = true; msg(b, '* Você cita Zack. RG 02 fica orgulhoso, RG 01 revira os olhos: "O recruta que fala demais...". Isso não os convence sozinho.'); return true; }
      return false;
    case 'muffet_boss':
      if (act === 'struggle') { s.struggles = num(b, 'struggles') + 1; msg(b, s.struggles >= 3 ? '* Você se debate. Muffet ri e oferece um desconto no próximo pagamento.' : '* Você se debate na teia. Não adianta nada.'); return true; }
      if (act === 'pay') {
        const base = 30 + num(b, 'pays') * 30, cost = s.struggles && num(b, 'struggles') >= 3 ? Math.ceil(base / 2) : base;
        if (wallet.gold < cost) { msg(b, `* Você não tem ${cost}G. Muffet não aceita fiado.`); return true; }
        wallet.gold -= cost; s.pays = num(b, 'pays') + 1; s.paid = true; if (num(b, 'struggles') >= 3) s.struggles = 0;
        msg(b, `* Você paga ${cost}G. Muffet fica satisfeita e pega leve no próximo ataque.`);
        return true;
      }
      return false;
    default:
      return false;
  }
}

/** Muffet: telegrama chega no turno 17 (Pacifista/Neutra), igual ao original. Na Genocida ela luta até o fim. */
export function muffetTelegram(b: HotBattle, tone: StoryRouteTone): boolean {
  if (b.enemyId !== 'muffet_boss' || tone === 'genocide' || b.turnNumber < 17) return false;
  b.messageText = '* Um telegrama chega das aranhas das Ruínas! Muffet lê, sorri de lado e deixa você passar.';
  b.subPhase = 'end_wait';
  b.onWinAction = 'fled';
  return true;
}

const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;
const mk = (kind: BattleBullet['kind'], x: number, y: number, vx: number, vy: number, delay: number, life: number, extra: Partial<BattleBullet> = {}): BattleBullet =>
  ({ kind, x, y, vx, vy, delay, radius: 4, damage: 6, age: 0, maxAge: delay + life, ...extra } as BattleBullet);

/** Ataques de Hotland (sem ossos). */
export function hotlandPatterns(id: EnemyId, turn: number): BattleBullet[] | null {
  const a = turn % 2 === 0;
  switch (id) {
    case 'vulkin': // erupções em arco e ondas de calor com passagem
      return a
        ? [0, 1, 2, 3].map((i) => mk('lava', L + 14 + i * 29, T + H + 6, (i % 2 ? 1 : -1) * 18, -112, 0.3 + i * 0.5, 3.2, { gravity: 150, radius: 5, color: '#ff7a2a' }))
        : [0, 1, 2, 3, 4].filter((r) => r !== (turn >> 1) % 5).map((r) => mk('lava', L - 8, T + 8 + r * 16, 66, 0, 0.5, 3, { radius: 5, color: '#ff7a2a' }));
    case 'tsunderplane': // aproxima e recua; entrada em curva
      return a
        ? [0, 1, 2].map((i) => { const s = i % 2 ? 1 : -1; return mk('plane', CX + s * 82, T + 12 + i * 26, -s * 78, 0, 0.3 + i * 0.6, 3.4, { accelX: s * 64, radius: 5 }); })
        : [0, 1, 2, 3].map((i) => mk('plane', L + 14 + i * 29, T - 8, 0, 62, 0.3 + i * 0.5, 2.6, { waveAmp: 20, waveFreq: 3, waveAxis: 'x', radius: 5 }));
    case 'pyrope': // bomba que cai e explode em fogo radial
      return a
        ? [0, 1].flatMap((i) => {
            const x = L + 30 + i * 56, d = 0.3 + i * 0.9, fall = 1.0, y = T - 8 + 70 * fall;
            return [mk('bomb', x, T - 8, 0, 70, d, fall, { radius: 5 }), ...Array.from({ length: 6 }, (_, k) => { const t = (k / 6) * Math.PI * 2; return mk('fire', x, y, Math.cos(t) * 52, Math.sin(t) * 52, d + fall, 1.6, { radius: 3 }); })];
          })
        : [0, 1, 2, 3].map((i) => mk('fire', i % 2 ? L - 8 : L + W + 8, T + 12 + i * 20, (i % 2 ? 1 : -1) * 70, 0, 0.3 + i * 0.5, 3, { waveAmp: 10, waveFreq: 4, waveAxis: 'y', radius: 4 }));
    case 'royal_guards': // RG 02 (lâminas, da esquerda) e RG 01 (lanças, da direita) coordenados
      return a
        ? [0, 1, 2].flatMap((i) => [mk('blade', L - 8, T + 12 + i * 28, 96, 0, 0.3 + i * 0.7, 2.2, { radius: 5, color: '#cfd8e8' }), mk('spear', L + W + 8, T + 26 + i * 28 - 14, -96, 0, 0.65 + i * 0.7, 2.2, { radius: 5, color: '#9fb4ff' })])
        : [0, 1, 2, 3].map((i) => mk(i % 2 ? 'spear' : 'blade', i % 2 ? L + W + 8 : L - 8, CY - 10 + (i < 2 ? -14 : 14), (i % 2 ? -1 : 1) * 118, 0, 0.5 + (i >> 1) * 1.1, 1.8, { radius: 5 }));
    default:
      return null;
  }
}
