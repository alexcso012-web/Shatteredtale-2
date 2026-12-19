import type { BattleBullet, EnemyId } from './types';
import { checkBulletOverlapSoul, doesBulletHurtSoul, StoryRouteTone } from './rules';

// Arena: x 102–218, y 104–188. Alma começa em (160, 146).
const L = 102, T = 104, W = 116, H = 84, CX = 160, CY = 146;

const bone = (x: number, y: number, vx: number, vy: number, w: number, h: number, delay: number, rule?: 'blue' | 'orange'): BattleBullet =>
  ({ kind: 'bone', shape: 'bone', x, y, vx, vy, w, h, delay, radius: 4, damage: rule ? 4 : 5, rule, age: 0, maxAge: delay + 3.6,
     color: rule === 'blue' ? '#38b6ff' : rule === 'orange' ? '#ffa52a' : '#ffffff' } as BattleBullet);

/** Parede de ossos brancos vinda da direita/esquerda, com uma passagem. */
const wall = (gapY: number, gap: number, speed: number, delay: number, fromLeft = false): BattleBullet[] => {
  const x = fromLeft ? L - 10 : L + W + 10, vx = (fromLeft ? 1 : -1) * speed;
  const top = Math.max(8, gapY - gap / 2 - T), bottom = Math.max(8, T + H - (gapY + gap / 2));
  return [bone(x, T + top / 2, vx, 0, 8, top, delay), bone(x, T + H - bottom / 2, vx, 0, 8, bottom, delay)];
};
/** Barra de altura total: azul (fique parado) ou laranja (continue se movendo). */
const bar = (rule: 'blue' | 'orange', speed: number, delay: number, fromLeft = false) =>
  bone(fromLeft ? L - 10 : L + W + 10, CY, (fromLeft ? 1 : -1) * speed, 0, 8, H, delay, rule);

const GAPS = [-20, 18, -8, 20, -18, 8];

/**
 * Zack, em quatro fases à maneira do Papyrus, mas com a assinatura própria dele:
 * 0 paredes brancas → 1 azuis (parar) → 2 laranjas (mover) → 3 mistura e varreduras.
 * Na Genocida assume uma cadência Médio–Difícil com 6 padrões agressivos,
 * combinações rápidas de ossos Azuis/Laranjas, ondas baixas para Alma Azul e pressão dupla.
 */
export function zackBattle(turn: number, route: StoryRouteTone, kills: number): BattleBullet[] {
  if (route === 'genocide') {
    const mode = turn % 6;
    const speed = 104 * (1 + Math.min(turn, 10) * 0.02);
    const out: BattleBullet[] = [];
    const genoBone = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      w: number,
      h: number,
      delay: number,
      rule?: 'blue' | 'orange',
      bounce = false
    ): BattleBullet => ({
      kind: 'bone',
      shape: 'bone',
      x,
      y,
      vx,
      vy,
      w,
      h,
      delay,
      bounce,
      radius: 4,
      damage: rule ? 7 : 8,
      rule,
      age: 0,
      maxAge: delay + 3.6,
      color: rule === 'blue' ? '#38b6ff' : rule === 'orange' ? '#ffa52a' : '#ffffff',
    });

    if (mode === 0) {
      // Jumpable rising/falling floor & ceiling bones + Blue -> Orange finisher
      const heights = [24, 34, 22, 36];
      for (let i = 0; i < 4; i++) {
        const d = 0.25 + i * 0.5;
        const bh = heights[i];
        const fromLeft = i % 2 === 1;
        out.push(
          genoBone(
            fromLeft ? L - 10 : L + W + 10,
            T + H - bh / 2,
            (fromLeft ? 1 : -1) * speed,
            0,
            8,
            bh,
            d
          )
        );
        // Overhead bone guarding high jump cheese (covers CY on i=1 so stillSoul gets hit)
        const topH = i === 1 ? 42 : 26;
        out.push(
          genoBone(
            fromLeft ? L - 10 : L + W + 10,
            T + topH / 2,
            (fromLeft ? 1 : -1) * speed,
            0,
            8,
            topH,
            d
          )
        );
      }
      out.push(genoBone(L + W + 12, CY, -speed * 1.05, 0, 9, H, 2.3, 'blue'));
      out.push(genoBone(L - 12, CY, speed * 1.05, 0, 9, H, 2.8, 'orange'));
    } else if (mode === 1) {
      // Rapid alternating Blue & Orange rhythm drills + horizontal Orange sweep
      const seq: Array<'blue' | 'orange'> = ['blue', 'orange', 'blue', 'orange', 'blue', 'orange'];
      for (let i = 0; i < seq.length; i++) {
        const fromLeft = i % 2 === 1;
        out.push(
          genoBone(
            fromLeft ? L - 12 : L + W + 12,
            CY,
            (fromLeft ? 1 : -1) * (speed * 1.08),
            0,
            9,
            H - 2,
            0.25 + i * 0.48,
            seq[i]
          )
        );
      }
      out.push(genoBone(CX, T - 10, 0, 72, W, 8, 1.35, 'orange'));
      out.push(genoBone(CX, T + H + 10, 0, -72, W, 8, 3.05, 'blue'));
    } else if (mode === 2) {
      // Escalating floor waves + mid Blue/Orange traps
      const floorHeights = [18, 28, 36, 24, 34];
      for (let i = 0; i < floorHeights.length; i++) {
        const d = 0.25 + i * 0.44;
        const bh = floorHeights[i];
        out.push(genoBone(L + W + 12, T + H - bh / 2, -speed * 1.06, 0, 8, bh, d));
        if (i === 1 || i === 3) {
          out.push(
            genoBone(L - 12, CY, speed * 0.96, 0, 9, H, d + 0.18, i === 1 ? 'orange' : 'blue')
          );
        }
      }
      out.push(genoBone(CX, T - 10, 0, 68, W, 8, 2.25, 'orange'));
    } else if (mode === 3) {
      // Scissor pinch: top/bottom white corridors + cross orange & blue cadence
      for (let i = 0; i < 4; i++) {
        const d = 0.25 + i * 0.54;
        const gy = CY + (i % 2 === 0 ? 18 : -16);
        const top = Math.max(8, gy - 13 - T);
        const bot = Math.max(8, T + H - (gy + 13));
        const fromLeft = i % 2 === 1;
        out.push(
          genoBone(fromLeft ? L - 10 : L + W + 10, T + top / 2, (fromLeft ? 1 : -1) * speed, 0, 8, top, d),
          genoBone(fromLeft ? L - 10 : L + W + 10, T + H - bot / 2, (fromLeft ? 1 : -1) * speed, 0, 8, bot, d)
        );
      }
      out.push(genoBone(L - 12, CY, speed * 1.04, 0, 9, H, 1.05, 'blue'));
      out.push(genoBone(L + W + 12, CY, -speed * 1.04, 0, 9, H, 2.15, 'orange'));
      out.push(genoBone(CX, T - 10, 0, 70, W, 8, 2.65, 'orange'));
    } else if (mode === 4) {
      // Bouncing white threat + fast Blue/Orange/White/Orange/Blue combo
      out.push(genoBone(L + 14, T + 12, 74, 58, 10, 10, 0.2, undefined, true));
      out.push(genoBone(L + W - 14, T + 12, -74, 54, 10, 10, 0.45, undefined, true));
      const rules: Array<'blue' | 'orange' | undefined> = ['orange', 'blue', undefined, 'orange', 'blue'];
      for (let i = 0; i < rules.length; i++) {
        const d = 0.35 + i * 0.5;
        const r = rules[i];
        const fromLeft = i % 2 === 0;
        if (r) {
          out.push(genoBone(fromLeft ? L - 10 : L + W + 10, CY, (fromLeft ? 1 : -1) * (speed * 1.05), 0, 9, H, d, r));
        } else {
          out.push(genoBone(L + W + 12, T + H - 17, -speed * 1.1, 0, 8, 34, d));
          out.push(genoBone(L - 12, T + 18, speed * 1.1, 0, 8, 36, d));
        }
      }
    } else {
      // Mode 5: Full pressure storm — double wave walls + alternating Blue/Orange barriers
      for (let i = 0; i < 6; i++) {
        const d = 0.22 + i * 0.44;
        if (i % 2 === 0) {
          const gy = CY + (i === 2 ? -10 : 16);
          const top = Math.max(8, gy - 13 - T);
          const bot = Math.max(8, T + H - (gy + 13));
          out.push(
            genoBone(L + W + 10, T + top / 2, -speed * 1.08, 0, 8, top, d),
            genoBone(L + W + 10, T + H - bot / 2, -speed * 1.08, 0, 8, bot, d)
          );
        } else {
          const rule: 'blue' | 'orange' = i === 3 ? 'blue' : 'orange';
          out.push(genoBone(L - 12, CY, speed * 1.08, 0, 9, H, d, rule));
        }
      }
      out.push(genoBone(CX, T - 10, 0, 74, W, 8, 2.7, 'blue'));
    }

    return out;
  }

  // Pacifist/Neutral remake: preserves Papyrus-style progression (0-1 white -> 2-3 blue -> 4-5 orange -> 6+ mix)
  // while adding real Blue Soul gravity jump waves on odd turns (1, 3, 5, 7...)!
  const phase = Math.min(3, turn >> 1);
  const isBlueSoulTurn = turn % 2 === 1;
  const speed = 78 * (kills > 0 ? 1.08 : 1) * (1 + Math.min(turn, 10) * 0.015);
  const out: BattleBullet[] = [];

  if (isBlueSoulTurn) {
    // Jumpable floor bone waves + phase-matched rule bars (white / blue / orange / mix)
    const heights = [20, 28, 22, 30];
    for (let i = 0; i < heights.length; i++) {
      const h = heights[i];
      const fromLeft = phase === 3 && i % 2 === 1;
      out.push(bone(fromLeft ? L - 10 : L + W + 10, T + H - h / 2, (fromLeft ? 1 : -1) * speed * 0.96, 0, 8, h, 0.35 + i * 0.72));
    }
    // Tall wall or rule bar ensuring standing still at center always requires dodging/jumping
    if (phase === 0) {
      out.push(...wall(CY - 18, 34, speed, 1.8, false));
    } else if (phase === 1) {
      out.push(...wall(CY - 16, 34, speed, 1.2, false));
      out.push(bar('blue', speed * 0.92, 2.75, false));
    } else if (phase === 2) {
      out.push(...wall(CY + 16, 34, speed, 1.2, false));
      out.push(bar('orange', speed * 0.95, 2.75, true));
    } else {
      out.push(...wall(CY - 14, 34, speed, 1.1, false));
      out.push(bar('blue', speed * 0.92, 2.25, false));
      out.push(bar('orange', speed * 0.96, 3.05, true));
    }
    return out;
  }

  // Even turns: Red Soul signature bone corridors & Blue/Orange rhythm sweeps
  const step = 0.8, gap = 35, n = 5;
  for (let i = 0; i < n; i++) {
    const d = 0.4 + i * step, left = phase === 3 && i % 3 === 2;
    const gy = CY + GAPS[(i + turn) % GAPS.length];
    const kind = phase === 0 ? 'wall' : phase === 1 ? (i % 2 ? 'blue' : 'wall') : phase === 2 ? (i % 2 ? 'orange' : 'wall')
      : (['wall', 'blue', 'orange', 'wall', 'blue', 'orange'][i]);
    if (kind === 'wall') out.push(...wall(gy, gap, speed, d, left));
    else out.push(bar(kind as 'blue' | 'orange', speed, d, left));
  }
  if (phase === 3) {
    out.push(bone(CX, T - 8, 0, 58, W, 8, 0.4 + (n - 1) * step, 'orange'));
  }
  return out;
}

const HARMLESS_BY_DESIGN = new Set<EnemyId>([
  'doggo',
  'dummy',
  'flowey_tutorial',
  'blue_boss',
  'mettaton_neo',
] as EnemyId[]);

const TOUGHEN = new Set<EnemyId>([
  'froggit', 'whimsun', 'moldsmal', 'loox', 'vegetoid', 'napstablook', 'toriel_boss',
  'snowdrake', 'icecap', 'chilldrake', 'dogamy_dogaressa', 'lesser_dog', 'greater_dog', 'zack_boss',
  'aaron', 'woshua', 'moldbygg', 'shyren', 'mad_dummy', 'undyne_boss',
  'vulkin', 'tsunderplane', 'pyrope', 'royal_guards', 'muffet_boss',
  'final_froggit', 'knight_knight', 'madjick', 'mettaton_boss',
  'asgore_boss', 'omega_flowey_boss', 'asriel_boss', 'amalgamate_endogeny',
] as EnemyId[]);

const ENEMY_THEME: Partial<Record<EnemyId, { kind: BattleBullet['kind']; color: string; shape?: 'bone'; w?: number; h?: number }>> = {
  froggit: { kind: 'fly', color: '#cfd8e0' },
  whimsun: { kind: 'moth', color: '#dfe6ff' },
  moldsmal: { kind: 'blob', color: '#a8e6b4' },
  loox: { kind: 'ring', color: '#ffd98a' },
  vegetoid: { kind: 'carrot', color: '#ff9a2a' },
  napstablook: { kind: 'tear', color: '#9ad7ff' },
  toriel_boss: { kind: 'fire', color: '#ff9b54' },
  snowdrake: { kind: 'ice', color: '#bfe9ff' },
  icecap: { kind: 'crystal', color: '#a6e8ff' },
  chilldrake: { kind: 'ice', color: '#9fd0ff' },
  dogamy_dogaressa: { kind: 'blade', color: '#dce4f2' },
  lesser_dog: { kind: 'paw', color: '#e6e8f0' },
  greater_dog: { kind: 'spear', color: '#ffffff' },
  zack_boss: { kind: 'bone', color: '#ffffff', shape: 'bone', w: 7, h: 12 },
  aaron: { kind: 'dumbbell', color: '#c4d7ff' },
  woshua: { kind: 'bubble', color: '#9be7ff' },
  moldbygg: { kind: 'blob', color: '#7fd36b' },
  shyren: { kind: 'note', color: '#8ad8ff' },
  mad_dummy: { kind: 'pellet', color: '#ffdf88' },
  undyne_boss: { kind: 'spear', color: '#38e0ff' },
  vulkin: { kind: 'lava', color: '#ff7a2a' },
  tsunderplane: { kind: 'plane', color: '#ff9ec2' },
  pyrope: { kind: 'fire', color: '#ff6e2a' },
  royal_guards: { kind: 'spear', color: '#b4c6ff' },
  muffet_boss: { kind: 'spider', color: '#e29eff' },
  final_froggit: { kind: 'frog', color: '#a8f0b8' },
  knight_knight: { kind: 'sun_orb', color: '#ffd966' },
  madjick: { kind: 'magic_orb', color: '#5cf2ff' },
  mettaton_boss: { kind: 'bomb', color: '#ff66b2' },
  amalgamate_endogeny: { kind: 'amalgamate_wave', color: '#e8e8f2' },
  asgore_boss: { kind: 'fire', color: '#ffaa38' },
  omega_flowey_boss: { kind: 'pellet', color: '#ffffff' },
  asriel_boss: { kind: 'star_blazing', color: '#ffe44d' },
};

export interface PassiveCheckTarget {
  name: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

const RED_PASSIVE_TARGETS: PassiveCheckTarget[] = [
  { name: 'still_center', startX: CX, startY: CY, dx: 0, dy: 0 },
  { name: 'still_left', startX: L + 8, startY: CY, dx: 0, dy: 0 },
  { name: 'still_right', startX: L + W - 8, startY: CY, dx: 0, dy: 0 },
  { name: 'still_top_left', startX: L + 8, startY: T + 8, dx: 0, dy: 0 },
  { name: 'still_top_right', startX: L + W - 8, startY: T + 8, dx: 0, dy: 0 },
  { name: 'still_bottom_left', startX: L + 8, startY: T + H - 8, dx: 0, dy: 0 },
  { name: 'still_bottom_right', startX: L + W - 8, startY: T + H - 8, dx: 0, dy: 0 },
  { name: 'hold_left', startX: CX, startY: CY, dx: -1, dy: 0 },
  { name: 'hold_right', startX: CX, startY: CY, dx: 1, dy: 0 },
  { name: 'hold_up', startX: CX, startY: CY, dx: 0, dy: -1 },
  { name: 'hold_down', startX: CX, startY: CY, dx: 0, dy: 1 },
];

const PURPLE_PASSIVE_TARGETS: PassiveCheckTarget[] = [
  { name: 'purple_mid_still', startX: CX, startY: CY, dx: 0, dy: 0 },
  { name: 'purple_top_still', startX: CX, startY: T + 18, dx: 0, dy: 0 },
  { name: 'purple_bot_still', startX: CX, startY: T + H - 18, dx: 0, dy: 0 },
  { name: 'purple_mid_left', startX: CX, startY: CY, dx: -1, dy: 0 },
  { name: 'purple_mid_right', startX: CX, startY: CY, dx: 1, dy: 0 },
];

/** Simula um projétil contra uma estratégia passiva na mesma física do engine (dt = 1/30). */
export function simulatePassiveTarget(
  shots: BattleBullet[],
  target: PassiveCheckTarget,
  soulSpeed = 74,
  duration = 4.2
): { hitCount: number; endX: number; endY: number } {
  const clones = shots.map((s) => ({ ...s, age: 0 }));
  let sx = target.startX;
  let sy = target.startY;
  const dt = 1 / 30;
  let hitCount = 0;
  let invuln = 0;

  let dirX = target.dx;
  let dirY = target.dy;
  if (dirX !== 0 && dirY !== 0) {
    dirX *= 0.7071;
    dirY *= 0.7071;
  }
  const soulMoving = Math.abs(dirX) > 0.01 || Math.abs(dirY) > 0.01;

  for (let elapsed = 0; elapsed < duration; elapsed += dt) {
    invuln = Math.max(0, invuln - dt);
    sx = Math.max(L + 6, Math.min(L + W - 6, sx + dirX * soulSpeed * dt));
    sy = Math.max(T + 6, Math.min(T + H - 6, sy + dirY * soulSpeed * dt));

    for (const bul of clones) {
      bul.age += dt;
      const delay = bul.delay ?? 0;
      if (bul.age < delay || bul.age >= bul.maxAge) continue;
      const activeAge = bul.age - delay;
      if (bul.homing && activeAge < 1.2) {
        const hx = sx - bul.x;
        const hy = sy - bul.y;
        const hd = Math.hypot(hx, hy) || 1;
        bul.vx += (hx / hd) * 48 * dt;
        bul.vy += (hy / hd) * 48 * dt;
      }
      if (bul.accelX) bul.vx += bul.accelX * dt;
      if (bul.accelY) bul.vy += bul.accelY * dt;
      if (bul.gravity) bul.vy += bul.gravity * dt;
      let waveDx = 0;
      let waveDy = 0;
      if (bul.waveAmp && bul.waveFreq) {
        const wv = Math.cos(activeAge * bul.waveFreq) * bul.waveAmp;
        if (bul.waveAxis === 'y') waveDy = wv;
        else waveDx = wv;
      }
      bul.x += (bul.vx + waveDx) * dt;
      bul.y += (bul.vy + waveDy) * dt;

      if (bul.bounce) {
        if (bul.x < L + 4) { bul.x = L + 4; bul.vx = Math.abs(bul.vx); }
        else if (bul.x > L + W - 4) { bul.x = L + W - 4; bul.vx = -Math.abs(bul.vx); }
        if (bul.y > T + H - 4) { bul.y = T + H - 4; bul.vy = -Math.abs(bul.vy) * 0.9; }
        if (bul.y < T + 4) { bul.y = T + 4; bul.vy = Math.abs(bul.vy); }
      }

      if (
        bul.kind !== 'heal_pellet' &&
        bul.damage > 0 &&
        invuln <= 0 &&
        checkBulletOverlapSoul(bul, sx, sy) &&
        doesBulletHurtSoul(bul.rule, soulMoving)
      ) {
        hitCount += 1;
        invuln = 0.95;
      }
    }
  }
  return { hitCount, endX: sx, endY: sy };
}

/** O jogador parado no centro leva dano? Orange sempre pune; azul nunca; dano 0 não conta. */
export function hitsStillSoul(shots: BattleBullet[], sx = CX, sy = CY): boolean {
  return simulatePassiveTarget(shots, { name: 'check', startX: sx, startY: sy, dx: 0, dy: 0 }, 74, 4.2).hitCount > 0;
}

/**
 * Refinamento de cobertura e ritmo (NUNCA altera blue_boss ou mettaton_neo):
 * - Escala suave por rota (Pacifista < Neutro < Genocida) sem acelerar demais janelas de leitura
 * - Quando um turno deixa corredores 100% passivos sem exigir leitura, adiciona poucas varreduras
 *   rítmicas com o projétil/cor/identidade temática do próprio inimigo (nunca anéis genéricos).
 */
export function toughen(
  shots: BattleBullet[],
  id: EnemyId,
  turn: number,
  o: { redSoul: boolean; harmless?: boolean; route: StoryRouteTone }
): BattleBullet[] {
  // Blindagem explícita: Blue Genocida e Mettaton NEO nunca são modificados por toughen().
  if (id === 'blue_boss' || id === 'mettaton_neo') return shots;
  if (HARMLESS_BY_DESIGN.has(id) || !TOUGHEN.has(id) || o.harmless || !shots.length) return shots;
  if (shots.some((s) => (s as BattleBullet & { green?: boolean }).green)) return shots;
  if (id === 'greater_dog' && turn % 2 === 1) return shots;

  const isBoss = id.endsWith('_boss') || id === 'amalgamate_endogeny' || id === 'royal_guards';
  const routeMult = o.route === 'genocide' ? 1.12 : o.route === 'neutral' ? 1.05 : 1.0;
  const baseBoost = isBoss ? 1.0 : 1.06;
  const boost = baseBoost * routeMult;

  const out = shots.map((s) => ({
    ...s,
    vx: s.vx * boost,
    vy: s.vy * boost,
    damage: o.route === 'genocide' && s.damage > 0 && s.damage < 14 ? s.damage + 1 : s.damage,
  }));

  const isPurple = !o.redSoul && id === 'muffet_boss';
  if (!o.redSoul && !isPurple) return out; // Yellow Soul mantém espaçamento justo de tiro

  const targets = isPurple ? PURPLE_PASSIVE_TARGETS : RED_PASSIVE_TARGETS;
  const speed = isPurple ? 84 : 74;
  let remaining = targets
    .map((t) => ({ t, sim: simulatePassiveTarget(out, t, speed, 4.2) }))
    .filter((entry) => entry.sim.hitCount === 0);

  if (remaining.length === 0) return out;

  const theme = ENEMY_THEME[id];
  const sample = out.find((s) => s.kind !== 'heal_pellet' && !s.rule && s.damage > 0) ?? out[0];
  const baseKind: BattleBullet['kind'] = theme?.kind ?? (sample.kind === 'heal_pellet' ? 'pellet' : sample.kind);
  const baseColor = theme?.color ?? sample.color ?? '#ffffff';
  const baseDmg = Math.max(4, sample.damage || 5);
  const sweepSpeed = (isBoss ? 84 : 76) * (o.route === 'genocide' ? 1.08 : 1);

  const buildThemedSweep = (
    pt: { x: number; y: number },
    missedList: Array<{ sim: { endX: number; endY: number } }>,
    idx: number
  ): BattleBullet => {
    const delay = 0.72 + idx * 0.42;
    if (isPurple) {
      const fromLeft = (turn + idx) % 2 === 0;
      return {
        kind: baseKind,
        color: baseColor,
        x: fromLeft ? L - 10 : L + W + 10,
        y: pt.y,
        vx: (fromLeft ? 1 : -1) * sweepSpeed,
        vy: 0,
        radius: 4.5,
        damage: baseDmg,
        delay,
        age: 0,
        maxAge: delay + 2.8,
      };
    }

    const sameRow = missedList.filter((m) => Math.abs(m.sim.endY - pt.y) <= 8).length;
    const sameCol = missedList.filter((m) => Math.abs(m.sim.endX - pt.x) <= 8).length;
    let sx: number;
    let sy: number;
    let vx: number;
    let vy: number;

    if (sameRow >= 2) {
      const fromLeft = pt.x >= CX || (turn + idx) % 2 === 0;
      sx = fromLeft ? L - 10 : L + W + 10;
      sy = pt.y;
      vx = (fromLeft ? 1 : -1) * sweepSpeed;
      vy = 0;
    } else if (sameCol >= 2) {
      sx = pt.x;
      sy = T - 10;
      vx = 0;
      vy = sweepSpeed;
    } else {
      const fromTop = (idx + turn) % 2 === 0;
      const fromLeft = pt.x > CX;
      sx = fromTop ? pt.x + (fromLeft ? -22 : 22) : fromLeft ? L - 10 : L + W + 10;
      sy = fromTop ? T - 10 : pt.y + (idx % 2 === 0 ? -12 : 12);
      const dx = pt.x - sx;
      const dy = pt.y - sy;
      const dist = Math.hypot(dx, dy) || 1;
      vx = (dx / dist) * sweepSpeed;
      vy = (dy / dist) * sweepSpeed;
    }

    return {
      kind: baseKind,
      color: baseColor,
      shape: theme?.shape,
      w: theme?.w,
      h: theme?.h,
      x: sx,
      y: sy,
      vx,
      vy,
      radius: Math.min(5, Math.max(3.5, sample.radius || 4)),
      damage: baseDmg,
      delay,
      age: 0,
      maxAge: delay + 2.8,
    };
  };

  const result = [...out];
  let count = 0;
  while (remaining.length > 0 && count < 6) {
    const pt = { x: remaining[0].sim.endX, y: remaining[0].sim.endY };
    result.push(buildThemedSweep(pt, remaining, count));
    count += 1;
    remaining = targets
      .map((t) => ({ t, sim: simulatePassiveTarget(result, t, speed, 4.2) }))
      .filter((entry) => entry.sim.hitCount === 0);
  }

  return result;
}


