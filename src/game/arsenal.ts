import type { BattleBullet, EnemyId } from './types';
import type { StoryRouteTone } from './rules';

// Padrões exclusivos, alternados com os originais. Arena: x 102–218, y 104–188.
const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;

const shot = (kind: BattleBullet['kind'], x: number, y: number, vx: number, vy: number, delay = 0, extra: Partial<BattleBullet> = {}): BattleBullet =>
  ({ kind, x, y, vx, vy, delay, radius: 4, damage: 5, age: 0, maxAge: delay + 2.8, ...extra });

/** Colunas caindo com uma brecha de duas colunas que anda uma casa por onda. */
function lanes(kind: BattleBullet['kind'], waves: number, speed: number, gapStart: number, extra: Partial<BattleBullet> = {}): BattleBullet[] {
  const out: BattleBullet[] = [];
  for (let w = 0; w < waves; w++) {
    const gap = (gapStart + w) % 5;
    for (let c = 0; c < 6; c++)
      if (c !== gap && c !== gap + 1) out.push(shot(kind, L + 10 + c * 19, T - 10, 0, speed, 0.4 + w * 0.8, extra));
  }
  return out;
}

/** Tiros que miram o centro a partir de um círculo, um de cada vez. */
function converge(kind: BattleBullet['kind'], n: number, speed: number, gap: number, turn: number, extra: Partial<BattleBullet> = {}): BattleBullet[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) * Math.PI * 2 * 3) / 8;
    return shot(kind, CX + Math.cos(a) * 80, CY + Math.sin(a) * 66, -Math.cos(a) * speed, -Math.sin(a) * speed, 0.5 + i * gap, extra);
  });
}

function zack(turn: number, fast: number): BattleBullet[] {
  const bone = (i: number, vertical: boolean, side: number): BattleBullet => {
    const rule = (i + (turn >> 1)) % 2 ? 'orange' : 'blue';
    const extra: Partial<BattleBullet> = { shape: 'bone', rule, w: vertical ? 8 : W, h: vertical ? H : 8, damage: 6, color: rule === 'blue' ? '#38b6ff' : '#ffa52a' };
    const v = 80 * fast, d = 0.4 + i * (0.85 / fast);
    return vertical
      ? shot('bone', side > 0 ? L - 12 : L + W + 12, CY, side * v, 0, d, extra)
      : shot('bone', CX, side > 0 ? T - 12 : T + H + 12, 0, side * v, d, extra);
  };
  const cross = turn % 4 === 3;
  return Array.from({ length: 4 }, (_, i) => bone(i, !cross || i % 2 === 0, turn % 4 === 1 ? 1 : i % 2 ? -1 : 1));
}

function undyne(turn: number, fast: number): BattleBullet[] {
  const blue = { color: '#38e0ff', damage: 7 };
  const p = (turn >> 1) % 3;
  if (p === 0) return converge('spear', 8, 105 * fast, 0.36 / fast, turn, blue);
  if (p === 1) return lanes('spear', 3, 92 * fast, turn % 5, blue);
  // Investida: lanças dos dois lados, alternando alturas, que aceleram.
  return Array.from({ length: 7 }, (_, i) => {
    const side = i % 2 ? -1 : 1;
    return shot('spear', CX - side * 80, T + 12 + ((i * 3) % 4) * 20, side * 55 * fast, 0, 0.4 + i * 0.36, { ...blue, accelX: side * 110 });
  });
}

type Style = [BattleBullet['kind'], 'rain' | 'converge' | 'swoop' | 'weave', number, number];
/** [visual, movimento, quantidade, velocidade] */
const STYLE: Partial<Record<EnemyId, Style>> = {
  froggit: ['frog', 'swoop', 4, 48], whimsun: ['moth', 'weave', 5, 38], moldsmal: ['blob', 'weave', 4, 34], loox: ['ring', 'converge', 5, 58],
  vegetoid: ['carrot', 'rain', 2, 56], napstablook: ['tear', 'weave', 6, 44], snowdrake: ['ice', 'swoop', 5, 56], icecap: ['crystal', 'converge', 6, 60],
  chilldrake: ['ice', 'weave', 6, 52], doggo: ['blade', 'swoop', 4, 66], lesser_dog: ['paw', 'converge', 5, 56], greater_dog: ['paw', 'rain', 3, 66],
  dogamy_dogaressa: ['blade', 'swoop', 6, 68], aaron: ['dumbbell', 'swoop', 5, 68], woshua: ['bubble', 'rain', 3, 58], moldbygg: ['blob', 'rain', 2, 52],
  shyren: ['note', 'weave', 7, 54], vulkin: ['lava', 'rain', 3, 72], tsunderplane: ['plane', 'weave', 6, 66], pyrope: ['fire', 'converge', 7, 68],
  final_froggit: ['frog', 'converge', 8, 74], knight_knight: ['sun_orb', 'rain', 3, 76], madjick: ['magic_orb', 'converge', 8, 76],
  amalgamate_endogeny: ['amalgamate_wave', 'weave', 8, 62],
  toriel_boss: ['fire', 'weave', 8, 50], mettaton_boss: ['bomb', 'rain', 3, 72], asgore_boss: ['fire', 'converge', 10, 84], asriel_boss: ['star_blazing', 'rain', 4, 88],
};

export function arsenal(id: EnemyId, turn: number, route: StoryRouteTone): BattleBullet[] | null {
  if (turn % 2 === 0) return null; // turnos pares mantêm o padrão original
  const fast = (route === 'genocide' ? 1.18 : 1) * (turn >= 5 ? 1.08 : 1);
  if (id === 'zack_boss') return zack(turn, fast);
  if (id === 'undyne_boss') return undyne(turn, fast);
  const style = STYLE[id];
  if (!style) return null;
  const [kind, move, n, base] = style;
  const speed = base * fast;
  if (move === 'rain') return lanes(kind, n, speed, turn % 5);
  if (move === 'converge') return converge(kind, n, speed, 0.34, turn);
  return Array.from({ length: n }, (_, i) => {
    const side = (i + (turn >> 1)) % 2 ? 1 : -1;
    const y = T + 14 + ((i * 2 + turn) % 4) * 19;
    return move === 'swoop'
      ? shot(kind, CX + side * 76, T - 6, -side * speed, speed * 0.9, 0.3 + i * 0.45, { accelY: -speed * 0.8 })
      : shot(kind, CX + side * 76, y, -side * speed, 0, 0.3 + i * 0.4, { waveAmp: 34, waveFreq: 5, waveAxis: 'y', maxAge: 6 });
  });
}
