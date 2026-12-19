import type { BattleBullet, EnemyId } from './types';
import type { StoryRouteTone } from './rules';

// Padrões de suporte temáticos (nunca substituem a identidade dos chefes no engine).
// Arena: x 102–218, y 104–188.
const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;

const shot = (
  kind: BattleBullet['kind'],
  x: number,
  y: number,
  vx: number,
  vy: number,
  delay = 0,
  extra: Partial<BattleBullet> = {}
): BattleBullet => ({
  kind,
  x,
  y,
  vx,
  vy,
  delay,
  radius: 4,
  damage: 5,
  age: 0,
  maxAge: delay + 2.8,
  ...extra,
});

/** Colunas caindo com brecha móvel de duas colunas. */
function lanes(
  kind: BattleBullet['kind'],
  waves: number,
  speed: number,
  gapStart: number,
  extra: Partial<BattleBullet> = {}
): BattleBullet[] {
  const out: BattleBullet[] = [];
  for (let w = 0; w < waves; w++) {
    const gap = (gapStart + w) % 5;
    for (let c = 0; c < 6; c++) {
      if (c !== gap && c !== gap + 1) {
        out.push(shot(kind, L + 10 + c * 19, T - 10, 0, speed, 0.4 + w * 0.8, extra));
      }
    }
  }
  return out;
}

/** Tiros que miram o centro a partir de um círculo, em cadência legível. */
function converge(
  kind: BattleBullet['kind'],
  n: number,
  speed: number,
  gap: number,
  turn: number,
  extra: Partial<BattleBullet> = {}
): BattleBullet[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) * Math.PI * 2 * 3) / 8;
    return shot(
      kind,
      CX + Math.cos(a) * 80,
      CY + Math.sin(a) * 66,
      -Math.cos(a) * speed,
      -Math.sin(a) * speed,
      0.5 + i * gap,
      extra
    );
  });
}

function zack(turn: number, fast: number): BattleBullet[] {
  const bone = (i: number, vertical: boolean, side: number): BattleBullet => {
    const rule = (i + (turn >> 1)) % 2 ? 'orange' : 'blue';
    const extra: Partial<BattleBullet> = {
      shape: 'bone',
      rule,
      w: vertical ? 8 : W,
      h: vertical ? H : 8,
      damage: 6,
      color: rule === 'blue' ? '#38b6ff' : '#ffa52a',
    };
    const v = 80 * fast;
    const d = 0.4 + i * (0.85 / fast);
    return vertical
      ? shot('bone', side > 0 ? L - 12 : L + W + 12, CY, side * v, 0, d, extra)
      : shot('bone', CX, side > 0 ? T - 12 : T + H + 12, 0, side * v, d, extra);
  };
  const cross = turn % 4 === 3;
  return Array.from({ length: 4 }, (_, i) =>
    bone(i, !cross || i % 2 === 0, turn % 4 === 1 ? 1 : i % 2 ? -1 : 1)
  );
}

function undyne(turn: number, fast: number): BattleBullet[] {
  const blue = { color: '#38e0ff', damage: 7 };
  const p = (turn >> 1) % 3;
  if (p === 0) return converge('spear', 8, 105 * fast, 0.36 / fast, turn, blue);
  if (p === 1) return lanes('spear', 3, 92 * fast, turn % 5, blue);
  return Array.from({ length: 7 }, (_, i) => {
    const side = i % 2 ? -1 : 1;
    return shot('spear', CX - side * 80, T + 12 + ((i * 3) % 4) * 20, side * 55 * fast, 0, 0.4 + i * 0.36, {
      ...blue,
      accelX: side * 110,
    });
  });
}

// Chefes & elites de CORE têm assinaturas de suporte próprias em vez de templates genéricos.
function torielSupport(turn: number, fast: number): BattleBullet[] {
  const out: BattleBullet[] = [];
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = T + 14 + ((i + turn) % 4) * 18;
    out.push(
      shot('fire', CX + side * 74, y, -side * 52 * fast, 8, 0.35 + i * 0.42, {
        color: '#ff9b54',
        waveAmp: 12,
        waveFreq: 3.4,
        waveAxis: 'y',
        damage: 5,
      })
    );
  }
  return out;
}

function mettatonSupport(turn: number, fast: number): BattleBullet[] {
  const out: BattleBullet[] = [];
  for (let i = 0; i < 5; i++) {
    const left = (i + turn) % 2 === 0;
    out.push(
      shot('bomb', left ? L - 8 : L + W + 8, T + 18 + (i % 3) * 24, (left ? 1 : -1) * 62 * fast, 0, 0.35 + i * 0.5, {
        color: '#ff66b2',
        radius: 5,
        damage: 6,
      })
    );
  }
  out.push(shot('bomb', CX, T - 10, 0, 56 * fast, 1.1, { color: '#ffe44d', radius: 5, damage: 6 }));
  return out;
}

function asgoreSupport(turn: number, fast: number): BattleBullet[] {
  const out: BattleBullet[] = [];
  // Varredura de tridente azul/laranja + leque de chamas douradas
  const blueFirst = turn % 2 === 0;
  out.push(
    shot('spear', L - 10, CY, 92 * fast, 0, 0.45, {
      rule: blueFirst ? 'blue' : 'orange',
      color: blueFirst ? '#38b6ff' : '#ffa52a',
      shape: 'bone',
      w: 8,
      h: H,
      damage: 7,
    }),
    shot('spear', L + W + 10, CY, -92 * fast, 0, 1.45, {
      rule: blueFirst ? 'orange' : 'blue',
      color: blueFirst ? '#ffa52a' : '#38b6ff',
      shape: 'bone',
      w: 8,
      h: H,
      damage: 7,
    })
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + turn * 0.4;
    out.push(
      shot('fire', CX + Math.cos(a) * 76, CY + Math.sin(a) * 60, -Math.cos(a) * 64 * fast, -Math.sin(a) * 64 * fast, 2.0 + i * 0.18, {
        color: '#ffaa38',
        damage: 6,
      })
    );
  }
  return out;
}

function asrielSupport(turn: number, fast: number): BattleBullet[] {
  const out: BattleBullet[] = [];
  const colors = ['#ff6ad5', '#5ce1ff', '#ffe44d', '#8fff7d'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + turn * 0.35;
    out.push(
      shot('star_blazing', CX + Math.cos(a) * 74, CY + Math.sin(a) * 58, -Math.cos(a) * 78 * fast, -Math.sin(a) * 78 * fast, 0.3 + i * 0.22, {
        color: colors[i % colors.length],
        radius: 4.5,
        damage: 7,
      })
    );
  }
  return out;
}

function endogenySupport(turn: number, fast: number): BattleBullet[] {
  return Array.from({ length: 6 }, (_, i) => {
    const side = (i + turn) % 2 === 0 ? 1 : -1;
    return shot('amalgamate_wave', CX - side * 74, T + 16 + (i % 3) * 26, side * 52 * fast, 0, 0.35 + i * 0.42, {
      color: '#e8e8f2',
      waveAmp: 18,
      waveFreq: 3.8,
      waveAxis: 'y',
      radius: 4.5,
      damage: 5,
    });
  });
}

function coreEliteSupport(id: EnemyId, turn: number, fast: number): BattleBullet[] {
  if (id === 'final_froggit') {
    return [0, 1, 2, 3].map((i) => {
      const fromLeft = (i + turn) % 2 === 0;
      return shot('frog', fromLeft ? L - 6 : L + W + 6, T + H - 10, (fromLeft ? 54 : -54) * fast, -108, 0.35 + i * 0.55, {
        gravity: 175,
        bounce: true,
        radius: 5,
        color: '#a8f0b8',
        damage: 6,
      });
    });
  }
  if (id === 'knight_knight') {
    return Array.from({ length: 6 }, (_, i) => {
      const x = L + 16 + i * 18;
      return shot('sun_orb', x, T - 10, (i % 2 === 0 ? 16 : -16), 62 * fast, 0.3 + i * 0.38, {
        color: '#ffd966',
        radius: 5,
        damage: 7,
      });
    });
  }
  // madjick
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + turn * 0.5;
    return shot('magic_orb', CX + Math.cos(a) * 68, CY + Math.sin(a) * 52, -Math.cos(a) * 56 * fast, -Math.sin(a) * 56 * fast, 0.35 + i * 0.25, {
      color: '#5cf2ff',
      radius: 4.5,
      damage: 6,
    });
  });
}

type Style = [BattleBullet['kind'], 'rain' | 'converge' | 'swoop' | 'weave', number, number];
/** Suporte apenas para inimigos comuns quando consultado diretamente. */
const STYLE: Partial<Record<EnemyId, Style>> = {
  froggit: ['frog', 'swoop', 4, 48],
  whimsun: ['moth', 'weave', 5, 38],
  moldsmal: ['blob', 'weave', 4, 34],
  loox: ['ring', 'converge', 5, 58],
  vegetoid: ['carrot', 'rain', 2, 56],
  napstablook: ['tear', 'weave', 6, 44],
  snowdrake: ['ice', 'swoop', 5, 56],
  icecap: ['crystal', 'converge', 6, 60],
  chilldrake: ['ice', 'weave', 6, 52],
  doggo: ['blade', 'swoop', 4, 66],
  lesser_dog: ['paw', 'converge', 5, 56],
  greater_dog: ['paw', 'rain', 3, 66],
  dogamy_dogaressa: ['blade', 'swoop', 6, 68],
  aaron: ['dumbbell', 'swoop', 5, 68],
  woshua: ['bubble', 'rain', 3, 58],
  moldbygg: ['blob', 'rain', 2, 52],
  shyren: ['note', 'weave', 7, 54],
  vulkin: ['lava', 'rain', 3, 72],
  tsunderplane: ['plane', 'weave', 6, 66],
  pyrope: ['fire', 'converge', 7, 68],
};

/**
 * Reservado exclusivamente a chefes cuja identidade vive em enemies.ts.
 * O engine não chama arsenal() para sobrescrever os turnos desses personagens.
 */
export const SIGNATURE_BOSS_AND_ELITE_IDS = new Set<EnemyId>([
  'toriel_boss',
  'undyne_boss',
  'mettaton_boss',
  'asgore_boss',
  'asriel_boss',
  'amalgamate_endogeny',
  'final_froggit',
  'knight_knight',
  'madjick',
]);

export function arsenal(id: EnemyId, turn: number, route: StoryRouteTone): BattleBullet[] | null {
  if (id === 'blue_boss' || id === 'mettaton_neo') return null; // Intocáveis / próprios
  if (turn % 2 === 0) return null;
  const fast = (route === 'genocide' ? 1.15 : 1) * (turn >= 5 ? 1.06 : 1);
  if (id === 'zack_boss') return zack(turn, fast);
  if (id === 'undyne_boss') return undyne(turn, fast);
  if (id === 'toriel_boss') return torielSupport(turn, fast);
  if (id === 'mettaton_boss') return mettatonSupport(turn, fast);
  if (id === 'asgore_boss') return asgoreSupport(turn, fast);
  if (id === 'asriel_boss') return asrielSupport(turn, fast);
  if (id === 'amalgamate_endogeny') return endogenySupport(turn, fast);
  if (id === 'final_froggit' || id === 'knight_knight' || id === 'madjick') {
    return coreEliteSupport(id, turn, fast);
  }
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
      : shot(kind, CX + side * 76, y, -side * speed, 0, 0.3 + i * 0.4, {
          waveAmp: 34,
          waveFreq: 5,
          waveAxis: 'y',
          maxAge: 6,
        });
  });
}
