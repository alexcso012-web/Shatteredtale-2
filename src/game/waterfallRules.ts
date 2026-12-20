import type { EnemyId, BattleBullet } from './types';
import type { StoryRouteTone } from './rules';

// Fontes: Undertale Wiki (Undyne/In battle, Undyne the Undying), gameplay.tips (Sparing Guide),
// arrpeegeez (walkthrough Pacifista). Aaron/Woshua/Moldbygg/Shyren coincidem nas fontes.
export interface WaterBattle {
  enemyId: EnemyId; spareable: boolean; messageText: string; subPhase: string; onWinAction?: string;
  turnNumber: number; snow?: Record<string, number | boolean>;
}
const msg = (b: WaterBattle, t: string) => { b.messageText = t; b.subPhase = 'message'; };
const num = (b: WaterBattle, k: string) => Number(b.snow![k] ?? 0);

/** MERCY individual de Waterfall. Retorna true se tratou o ACT. */
export function waterfallAct(b: WaterBattle, act: string, tone: StoryRouteTone): boolean {
  b.snow ??= {};
  const s = b.snow;
  switch (b.enemyId) {
    case 'aaron':
      if (act === 'flex') {
        s.flexes = num(b, 'flexes') + 1;
        if (s.flexes >= 3) { b.spareable = true; msg(b, '* Você e Aaron flexionam juntos. Ele se cansa de tanto exibir e perde a vontade de lutar.'); }
        else msg(b, s.flexes === 1 ? '* Você flexiona. Aaron fica impressionado e flexiona de volta.' : '* A disputa de músculos esquenta. Aaron transpira, orgulhoso.');
        return true;
      }
      if (act === 'shoo') { msg(b, '* Você tenta espantar Aaron. Ele acha que é um desafio.'); return true; }
      return false;
    case 'woshua':
      if (act === 'clean') { s.cleaned = true; msg(b, '* Você se deixa lavar. Woshua solta espuma verde: toque nela durante o ataque!'); return true; }
      if (act === 'touch') { msg(b, '* Você toca em Woshua. Ele se encolhe: "Sujo! Sujo!"'); return true; }
      return false;
    case 'moldbygg':
      if (act === 'unhug') { b.spareable = true; msg(b, '* Você solta Moldbygg. Aliviado, ele deixa de se agarrar a você.'); return true; }
      if (act === 'hug') { s.hugged = true; msg(b, '* Você abraça Moldbygg. Ele gruda ainda mais. Talvez seja melhor soltar.'); return true; }
      return false;
    case 'shyren':
      if (act === 'hum') {
        s.hums = num(b, 'hums') + 1;
        if (s.hums >= 5) { b.spareable = true; msg(b, '* Shyren canta com você. Uma plateia se junta: o mini concerto termina e ela já não quer lutar.'); }
        else msg(b, ['* Você cantarola. Shyren desafina, tímida.', '* Ela acompanha em voz baixa.', '* Os dois combinam melhor.', '* Shyren sorri e canta mais alto.'][s.hums - 1]);
        return true;
      }
      if (act === 'dance') { msg(b, '* Você dança. Shyren esconde o rosto, envergonhada.'); return true; }
      return false;
    case 'mad_dummy':
      if (b.turnNumber >= 8) { b.messageText = '* Mad Dummy cansa de brigar e vai embora, ainda irritado.'; b.subPhase = 'end_wait'; b.onWinAction = 'fled'; return true; }
      return false;
    case 'undyne_boss':
      if (tone === 'genocide' && act !== 'check' && act !== 'challenge') { msg(b, '* Undyne não ouve. Ela só olha para o que você deixou para trás.'); return true; }
      return false;
    default:
      return false;
  }
}

/** Woshua: tocar a espuma verde depois de Clean libera MERCY (cura 5, como a original). */
export function pelletHeal(b: WaterBattle & { vegDinner?: boolean }): number {
  if (b.enemyId === 'woshua') { if (b.snow?.cleaned) b.spareable = true; return 5; }
  return -1; // não é do Waterfall
}

/** Undyne the Undying (Genocida): anéis de 7 lanças convergentes, rajada contínua e fogo cruzado. */
export function undyingPatterns(turn: number, route: StoryRouteTone): BattleBullet[] {
  const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;
  const mk = (x: number, y: number, vx: number, vy: number, delay: number, extra: Partial<BattleBullet> = {}): BattleBullet =>
    ({ kind: 'spear', x, y, vx, vy, delay, radius: 5, damage: 8, age: 0, maxAge: delay + 2.8, color: '#ffd23a', ...extra } as BattleBullet);
  const fast = route === 'genocide' ? 1 : 0.9, p = turn % 3;
  if (p === 0) // dois anéis de sete lanças + lança horizontal fechando bordas
    return [
      ...[0, 1].flatMap((r) => Array.from({ length: 7 }, (_, k) => {
        const t = (k / 7) * Math.PI * 2 + r * 0.45;
        return mk(CX + Math.cos(t) * 78, CY + Math.sin(t) * 62, -Math.cos(t) * 76 * fast, -Math.sin(t) * 76 * fast, 0.5 + r * 1.3);
      })),
      mk(L - 10, T + 10, 118 * fast, 0, 0.9),
      mk(L + W + 10, T + H - 10, -118 * fast, 0, 1.55),
    ];
  if (p === 1) // rajada contínua dos dois lados varrendo topo, meio e base
    return Array.from({ length: 10 }, (_, i) => {
      const fromRight = i % 2 === 0;
      const bandY = T + 9 + ((i * 23) % (H - 18));
      return mk(fromRight ? L + W + 10 : L - 10, bandY, (fromRight ? -125 : 118) * fast, 0, 0.3 + i * 0.3);
    });
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const s = i % 2 ? 1 : -1;
    const laneY = T + 10 + (i % 4) * 20;
    return mk(CX + s * 80, laneY, -s * 68 * fast, 0, 0.3 + i * 0.42, { accelX: -s * 72 });
  });
}

const AL = 102, AT = 104, AW = 116, AH = 84, ACX = 160, ACY = 146;
const wk = (kind: BattleBullet['kind'], x: number, y: number, vx: number, vy: number, delay: number, life: number, extra: Partial<BattleBullet> = {}): BattleBullet =>
  ({ kind, x, y, vx, vy, delay, radius: 4, damage: 5, age: 0, maxAge: delay + life, ...extra } as BattleBullet);

/** Alma verde: setas vindas dos quatro lados; o escudo (setas do teclado/D-pad) precisa apontar para o lado certo. */
export function greenArrows(turn: number, speed = 90, n = 8): BattleBullet[] {
  const sides = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  return Array.from({ length: n }, (_, i) => {
    const [dx, dy] = sides[(i * 3 + turn) % 4];
    return wk('spear', ACX + dx * 78, ACY + dy * 62, -dx * speed, -dy * speed, 0.5 + i * 0.42, 2.2, { radius: 4, damage: 6, green: true, color: '#7cff7c' } as any);
  });
}

/** Ataques próprios dos monstros de Waterfall (arena: x 102–218, y 104–188). */
export function waterfallPatterns(
  id: EnemyId,
  turn: number,
  o: { cleaned?: boolean; shyrenConfidence?: number; shyrenTension?: number; shyrenBeat?: number } = {}
): BattleBullet[] | null {
  const a = turn % 2 === 0;
  switch (id) {
    case 'aaron': // halteres lançados em arco e ondas de "flexão"
      return a
        ? [0, 1, 2].map((i) => { const s = i % 2 ? 1 : -1; return wk('dumbbell', ACX + s * 76, AT + AH - 6, -s * (34 + i * 8), -100, 0.3 + i * 0.6, 3.4, { gravity: 150, bounce: true, radius: 6, damage: 6 }); })
        : [0, 1, 2, 3].map((i) => wk('dumbbell', AL + 14 + i * 29, AT + AH + 8, 0, -78, 0.3 + i * 0.4, 2.6, { waveAmp: 8, waveFreq: 6, waveAxis: 'x', radius: 5 }));
    case 'woshua': { // espuma: bolhas subindo e uma varredura de sabão
      const out = a
        ? [0, 1, 2, 3].map((i) => wk('bubble', AL + 14 + i * 29, AT + AH + 8, 0, -44, 0.2 + i * 0.45, 3.4, { waveAmp: 14, waveFreq: 3, waveAxis: 'x', radius: 5 }))
        : [0, 1, 2, 3, 4].filter((r) => r !== (turn >> 1) % 5).map((r) => wk('bubble', AL - 8, AT + 8 + r * 16, 58, 0, 0.4, 3.2, { radius: 5 }));
      if (o.cleaned) out.push(wk('heal_pellet', AL + 20 + ((turn * 41) % 76), AT - 8, 0, 34, 0.6, 3, { radius: 4, damage: 0, color: '#38ff6a' }));
      return out;
    }
    case 'moldbygg': // gelatina: grandes, lentas, que se esticam e voltam (diferente de Moldsmal)
      return a
        ? [0, 1].map((i) => wk('blob', AL + 30 + i * 56, AT - 8, 0, 34, 0.3 + i * 0.8, 3.6, { radius: 8, waveAmp: 22, waveFreq: 2.2, waveAxis: 'x', color: '#7fd36b' }))
        : [0, 1, 2].flatMap((i) => [wk('blob', AL - 8, AT + 16 + i * 26, 78, 0, 0.3 + i * 0.5, 3, { radius: 6, accelX: -60, color: '#7fd36b' }), wk('blob', AL + AW + 8, AT + 29 + i * 26 - 13, -78, 0, 0.3 + i * 0.5, 3, { radius: 6, accelX: 60, color: '#7fd36b' })]);
    case 'shyren': { // notas musicais sincronizadas com o compasso, confiança e tensão
      const conf = Math.max(0, Math.min(100, o.shyrenConfidence ?? 20));
      const tension = Math.max(0, Math.min(100, o.shyrenTension ?? 50));
      const beat = (o.shyrenBeat ?? turn) % 4;
      const calm = conf >= 65 && tension <= 35;
      const speedScale = calm ? 0.78 : tension >= 70 ? 1.24 : 1.0;
      const color = calm ? '#7ef9ff' : tension >= 70 ? '#ff6b9a' : '#8fd3ff';
      const damage = calm ? 3 : tension >= 70 ? 7 : 5;
      if (beat === 0 || beat === 2) {
        // Onda melódica horizontal no compasso de 4 tempos
        const count = calm ? 4 : tension >= 70 ? 8 : 6;
        return Array.from({ length: count }, (_, i) =>
          wk('note', AL + AW + 8, AT + 14 + ((i * 2 + beat) % 4) * 18, -68 * speedScale, 0, 0.25 + i * (calm ? 0.48 : 0.34), 3.3, {
            waveAmp: calm ? 10 : 18,
            waveFreq: calm ? 3.5 : 5.5,
            waveAxis: 'y',
            radius: 4,
            damage,
            color,
          })
        );
      }
      // Acordes verticais cadenciados
      const cols = calm ? [0, 2, 3] : [0, 1, 2, 3];
      return cols.flatMap((c) =>
        [0, 0.38, 0.76, 1.52].slice(0, calm ? 2 : 3 + (c % 2)).map((d, k) =>
          wk('note', AL + 14 + c * 29, AT - 8, 0, 62 * speedScale, 0.25 + d + k * 0.05, 2.7, {
            radius: 4,
            damage,
            color,
          })
        )
      );
    }
    case 'mad_dummy': // pellets lançados pelos bonecos, que quicam nas paredes
      if (!a) return [0, 1, 2].map((i) => wk('pellet', AL + 14 + i * 44, AT + AH + 6, (i - 1) * 34, -82, 0.3 + i * 0.6, 4, { bounce: true, radius: 4, damage: 6 }));
      return [0, 1, 2, 3].map((i) => { const s = i % 2 ? 1 : -1, x = ACX + s * 70, y = AT + 6, vx = -s * (44 + i * 8), vy = 70; return wk('pellet', x, y, vx, vy, 0.3 + i * 0.55, 4, { bounce: true, radius: 4, damage: 6 }); });
    default:
      return null;
  }
}
