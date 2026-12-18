export type JoystickCardinal = 'up' | 'down' | 'left' | 'right';

export interface JoystickVector {
  /** Normalized horizontal axis (-1..1) with deadzone rescaling */
  x: number;
  /** Normalized vertical axis (-1..1) with deadzone rescaling */
  y: number;
  /** Visual horizontal offset for the knob in pixels (clamped to maxRadius) */
  knobX: number;
  /** Visual vertical offset for the knob in pixels (clamped to maxRadius) */
  knobY: number;
  /** Gradual movement intensity (0..1) */
  magnitude: number;
  /** Angle in radians (-PI..PI) */
  angle: number;
  /** True when displacement exceeds deadzone */
  active: boolean;
}

export const DEFAULT_JOYSTICK_DEADZONE = 0.14;
export const DEFAULT_JOYSTICK_MENU_THRESHOLD = 0.55;

/**
 * Computes a smooth, 360-degree analog joystick vector from pointer delta
 * relative to the circular base center.
 */
export function computeJoystickVector(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = DEFAULT_JOYSTICK_DEADZONE
): JoystickVector {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(maxRadius) || maxRadius <= 0) {
    return { x: 0, y: 0, knobX: 0, knobY: 0, magnitude: 0, angle: 0, active: false };
  }

  const clampedDz = Math.max(0, Math.min(0.9, deadzone));
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6) {
    return { x: 0, y: 0, knobX: 0, knobY: 0, magnitude: 0, angle: 0, active: false };
  }

  const dirX = dx / dist;
  const dirY = dy / dist;
  const angle = Math.atan2(dy, dx);
  const clampedDist = Math.min(dist, maxRadius);
  const knobX = dirX * clampedDist;
  const knobY = dirY * clampedDist;
  const rawNorm = Math.min(1, dist / maxRadius);

  if (rawNorm <= clampedDz) {
    return { x: 0, y: 0, knobX, knobY, magnitude: 0, angle, active: false };
  }

  const scaled = Math.min(1, (rawNorm - clampedDz) / (1 - clampedDz));
  return {
    x: dirX * scaled,
    y: dirY * scaled,
    knobX,
    knobY,
    magnitude: scaled,
    angle,
    active: true,
  };
}

/**
 * Maps an analog joystick vector to a discrete cardinal direction for menu navigation
 * when intensity exceeds the given threshold.
 */
export function getJoystickCardinal(
  x: number,
  y: number,
  threshold = DEFAULT_JOYSTICK_MENU_THRESHOLD
): JoystickCardinal | null {
  const mag = Math.hypot(x, y);
  if (mag < threshold) return null;
  if (Math.abs(x) >= Math.abs(y)) {
    return x < 0 ? 'left' : 'right';
  }
  return y < 0 ? 'up' : 'down';
}
