import type { BattleBullet, EnemyId } from './types';

// Padrões próprios dos monstros das Ruínas. Arena: x 102–218, y 104–188.
const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;
type Opt = { provoked?: boolean; dinner?: boolean };

const mk = (kind: BattleBullet['kind'], x: number, y: number, vx: number, vy: number, delay: number, life: number, extra: Partial<BattleBullet> = {}): BattleBullet =>
  ({ kind, x, y, vx, vy, delay, radius: 4, damage: 4, age: 0, maxAge: delay + life, ...extra });
const aim = (x: number, y: number, speed: number) => { const d = Math.hypot(CX - x, CY - y) || 1; return [((CX - x) / d) * speed, ((CY - y) / d) * speed] as const; };

export function ruinsPatterns(id: EnemyId, turn: number, o: Opt = {}): BattleBullet[] | null {
  const a = turn % 2 === 0;
  switch (id) {
    case 'froggit':
      return a
        ? [0, 1, 2, 3].map((i) => { const x = L + 14 + i * 29; const [vx, vy] = aim(x, T - 8, 42); return mk('fly', x, T - 8, vx, vy, 0.3 + i * 0.4, 3, { radius: 3, color: '#cfd8e0' }); })
        : [mk('frog', L - 4, T + H - 8, 46, -95, 0.4, 3.2, { radius: 5, gravity: 170, bounce: true, color: '#7bd86a' }),
           mk('frog', L + W + 4, T + H - 8, -40, -85, 1.4, 3, { radius: 5, gravity: 170, bounce: true, color: '#7bd86a' })];
    case 'whimsun':
      return a
        ? Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return mk('moth', CX + Math.cos(t) * 50, CY + Math.sin(t) * 38, -Math.sin(t) * 36 - Math.cos(t) * 6, Math.cos(t) * 28 - Math.sin(t) * 5, 0.5, 2.6, { radius: 3, color: '#dfe6ff' }); })
        : [0, 1, 2].flatMap((r) => [-1, 1].map((s) => mk('moth', CX - s * 76, T + 14 + r * 26, s * 52, 0, 0.3 + r * 0.45, 3, { radius: 3, waveAmp: 6, waveFreq: 5, waveAxis: 'y', color: '#dfe6ff' })));
    case 'moldsmal':
      return a
        ? [0, 1, 2, 3].map((i) => mk('blob', L + 14 + i * 29, T - 8, 0, 46, 0.2 + i * 0.5, 3.2, { waveAmp: 16, waveFreq: 4, waveAxis: 'x' }))
        : [0, 1].flatMap((i) => {
            const x = L + 30 + i * 56, d = 0.3 + i * 0.7, hit = 0.9;
            const y = T - 8 + 55 * hit;
            return [mk('blob', x, T - 8, 0, 55, d, hit, { radius: 5 }),
              ...Array.from({ length: 6 }, (_, k) => { const t = (k / 6) * Math.PI * 2; return mk('blob', x, y, Math.cos(t) * 42, Math.sin(t) * 42, d + hit, 1.8, { radius: 2.5 }); })];
          });
    case 'loox': {
      const m = o.provoked ? 1.25 : 1, n = o.provoked ? 5 : 4;
      return a
        ? Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1; return mk('ring', CX - s * 76, T + 14 + (i * 21) % 64, s * 55 * m, 30 * m, 0.3 + i * 0.45, 3.4, { bounce: true, accelX: s * 22, radius: 4 }); })
        : Array.from({ length: o.provoked ? 4 : 3 }, (_, i) => { const s = i % 2 ? 1 : -1; return mk('ring', CX - s * 80, T + 14 + i * 24, s * 58 * m, 0, 0.3 + i * 0.5, 3.4, { waveAmp: 14, waveFreq: 4, waveAxis: 'y', radius: 5 }); });
    }
    case 'vegetoid': {
      const out = a
        ? [0, 1, 2].map((i) => mk('blob', L + 20 + i * 38, T - 8, 0, 30, 0.2 + i * 0.5, 3.4, { gravity: 120, bounce: true, color: '#5fbf5a', radius: 4 }))
        : [0, 1, 2, 3].map((i) => mk('carrot', L + 14 + i * 29, T - 10, 0, 58, 0.2 + i * 0.45, 2.4, { color: '#ff9a2a' }));
      if (o.dinner) out.push(mk('heal_pellet', L + 20 + ((turn * 37) % 76), T - 8, 0, 30, 0.6, 3, { radius: 4, damage: 0, color: '#38ff6a' }));
      return out;
    }
    case 'napstablook':
      return a
        ? [-1, 1].flatMap((s, k) => [0, 1, 2].map((i) => mk('tear', CX + s * 60, T - 8, 0, 46, 0.2 + i * 0.5 + k * 0.25, 3, { waveAmp: 22, waveFreq: 3.5, waveAxis: 'x', radius: 3, color: '#9ad7ff' })))
        : [0, 1].flatMap((i) => { // lágrima comprida: corre até a parede e despenca em direção à alma
            const s = i ? 1 : -1, d = 0.3 + i * 1.0, run = 0.75;
            const wx = CX + s * 58 + s * 70 * 0 , fx = CX - s * 76 + s * 70 * run;
            const [vx, vy] = aim(fx, T + 10, 62);
            return [mk('tear', CX - s * 76, T + 10, s * 70, 0, d, run, { radius: 3, color: '#9ad7ff' }), mk('tear', fx, T + 10, vx, vy, d + run, 2.2, { radius: 4, color: '#9ad7ff' })];
          });
    default:
      return null;
  }
}
