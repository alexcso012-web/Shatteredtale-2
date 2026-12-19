import type { BattleBullet, EnemyId } from './types';

// Arena: x 102–218, y 104–188.
const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;
const mk = (kind: BattleBullet['kind'], x: number, y: number, vx: number, vy: number, delay: number, life: number, extra: Partial<BattleBullet> = {}): BattleBullet =>
  ({ kind, x, y, vx, vy, delay, radius: 4, damage: 5, age: 0, maxAge: delay + life, ...extra });
const aim = (x: number, y: number, s: number) => { const d = Math.hypot(CX - x, CY - y) || 1; return [((CX - x) / d) * s, ((CY - y) / d) * s] as const; };

export function snowdinPatterns(id: EnemyId, turn: number, o: { provoked?: boolean } = {}): BattleBullet[] | null {
  const a = turn % 2 === 0, m = o.provoked ? 1.2 : 1;
  switch (id) {
    case 'snowdrake': case 'chilldrake': {
      const c = id === 'snowdrake';
      return a
        ? [0, 1, 2, 3].map((i) => { const s = i % 2 ? 1 : -1; return mk('ice', CX + s * 74, T + H - 4, -s * (30 + i * 6) * m, -92, 0.3 + i * 0.5, 3.2, { gravity: 150, radius: 4, color: c ? '#bfe9ff' : '#9fd0ff' }); })
        : [0, 1, 2].flatMap((r) => [0, 1].map((k) => mk('ice', k ? L - 6 : L + W + 6, T + 14 + r * 26, (k ? 1 : -1) * (c ? 58 : 70) * m, (r - 1) * 14, 0.3 + r * 0.45 + k * 0.2, 3, { color: c ? '#bfe9ff' : '#9fd0ff' })));
    }
    case 'icecap':
      return a
        ? [0, 1, 2].map((i) => mk('crystal', L + 20 + i * 38, T + H + 4, 0, -105, 0.3 + i * 0.55, 3.2, { gravity: 150, radius: 4 }))
        : [0, 1, 2, 3].flatMap((i) => [mk('crystal', L - 6, T + 8, 56, 0, 0.3 + i * 0.5, 3.4, { radius: 5, waveAmp: i % 2 ? 0 : 0 }), mk('crystal', L - 6, T + H - 8, 56, 0, 0.3 + i * 0.5, 3.4, { radius: 5 })].map((b, k) => ({ ...b, y: k ? b.y - (i % 2) * 22 : b.y + (i % 2) * 22 })));
    case 'doggo':
      return [mk('blade', L - 10, CY + (a ? -10 : 12), 150, 0, 0.7, 1.6, { radius: 6, damage: 6, rule: 'blue', color: '#38b6ff' })];
    case 'dogamy_dogaressa':
      return a
        ? [
            // Machados cruzados em tempo justo (dois pares que descem dos lados opostos formando o coração central)
            mk('blade', L + 6, T + 8, 28, 34, 0.35, 2.8, { radius: 8, damage: 5, color: '#dce4f2' }),
            mk('blade', L + W - 6, T + 8, -28, 34, 0.35, 2.8, { radius: 8, damage: 5, color: '#dce4f2' }),
            mk('blade', L + 10, T + 26, 22, 18, 1.35, 2.6, { radius: 7.5, damage: 5, color: '#f2c177' }),
            mk('blade', L + W - 10, T + 26, -22, 18, 1.35, 2.6, { radius: 7.5, damage: 5, color: '#f2c177' }),
          ]
        : Array.from({ length: 8 }, (_, k) => {
            const t = (k / 8) * Math.PI * 2;
            const blue = k % 2 === 0;
            return mk('ring', CX + Math.cos(t) * 60, CY + Math.sin(t) * 42, -Math.cos(t) * 28, -Math.sin(t) * 28, 0.55, 3.2, {
              radius: 3.8,
              damage: 5,
              color: blue ? '#38b6ff' : '#ff6aa0',
              rule: blue ? 'blue' : undefined,
            });
          });
    case 'lesser_dog':
      return a
        ? [mk('paw', L + W + 6, T + H - 8, -46, -70, 0.4, 3, { gravity: 150, bounce: true, radius: 6 })]
        : [mk('spear', L - 8, CY - 12, 120, 0, 0.5, 1.8, { radius: 5, rule: 'blue', color: '#38b6ff' }), mk('spear', L + W + 8, CY + 12, -120, 0, 1.6, 1.8, { radius: 5, color: '#ffffff' })];
    case 'greater_dog':
      return a
        ? [0, 1, 2, 3].map((i) => mk('spear', L - 8, T + 14 + (i % 3) * 26, 100, 0, 0.3 + i * 0.6, 2, { radius: 5, rule: i % 2 ? 'blue' : undefined, color: i % 2 ? '#38b6ff' : '#ffffff' }))
        : [mk('paw', CX, T + H - 6, 0, 0, 0.2, 3.2, { radius: 5, damage: 0, color: '#bbbbbb' })];
    default:
      return null;
  }
}
