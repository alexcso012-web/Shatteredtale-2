import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_JOYSTICK_MENU_THRESHOLD,
  computeJoystickVector,
  getJoystickCardinal,
  type JoystickCardinal,
} from '../game/joystick';

interface TouchControlsProps {
  onDpadChange: (x: number, y: number) => void;
  onDirectionPress: (dir: JoystickCardinal) => void;
  onButtonPress: (btn: 'confirm' | 'cancel' | 'menu') => void;
  onButtonHold?: (btn: 'confirm' | 'cancel', held: boolean) => void;
}

const BASE_SIZE_PX = 112;
const KNOB_SIZE_PX = 46;
const MAX_TRAVEL_RADIUS = (BASE_SIZE_PX - KNOB_SIZE_PX) / 2;
// Lower deadzone + snappy gain curve so mobile dodging engages immediately like hardware keys
const MOBILE_DEADZONE = 0.06;
const MOBILE_GAIN = 1.32;

export const TouchControls: React.FC<TouchControlsProps> = ({
  onDpadChange,
  onDirectionPress,
  onButtonPress,
  onButtonHold,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const cachedRectRef = useRef<{ cx: number; cy: number; radius: number } | null>(null);
  const activePointerId = useRef<number | null>(null);
  const activeDirRef = useRef<JoystickCardinal | null>(null);
  const repeatTimeoutRef = useRef<number | null>(null);
  const repeatIntervalRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const callbacksRef = useRef({ onDpadChange, onButtonHold, onDirectionPress });
  callbacksRef.current = { onDpadChange, onButtonHold, onDirectionPress };

  const setKnobTransform = (x: number, y: number) => {
    const knob = knobRef.current;
    if (knob) {
      knob.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  };

  const clearTimers = () => {
    if (repeatTimeoutRef.current !== null) {
      window.clearTimeout(repeatTimeoutRef.current);
      repeatTimeoutRef.current = null;
    }
    if (repeatIntervalRef.current !== null) {
      window.clearInterval(repeatIntervalRef.current);
      repeatIntervalRef.current = null;
    }
  };

  useEffect(() => {
    const invalidateRect = () => {
      cachedRectRef.current = null;
    };
    window.addEventListener('resize', invalidateRect);
    window.addEventListener('orientationchange', invalidateRect);
    return () => {
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('orientationchange', invalidateRect);
      clearTimers();
      callbacksRef.current.onDpadChange(0, 0);
      callbacksRef.current.onButtonHold?.('confirm', false);
      callbacksRef.current.onButtonHold?.('cancel', false);
    };
  }, []);

  const setMenuDir = (nextDir: JoystickCardinal | null) => {
    if (activeDirRef.current === nextDir) return;
    activeDirRef.current = nextDir;
    clearTimers();

    if (nextDir) {
      callbacksRef.current.onDirectionPress(nextDir);
      repeatTimeoutRef.current = window.setTimeout(() => {
        repeatIntervalRef.current = window.setInterval(() => {
          if (activeDirRef.current) {
            callbacksRef.current.onDirectionPress(activeDirRef.current);
          }
        }, 160);
      }, 240);
    }
  };

  const refreshRect = () => {
    const el = baseRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cached = {
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      radius: rect.width > 0 ? Math.min(MAX_TRAVEL_RADIUS, rect.width * 0.31) : MAX_TRAVEL_RADIUS,
    };
    cachedRectRef.current = cached;
    return cached;
  };

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const geom = cachedRectRef.current ?? refreshRect();
    if (!geom) return;
    const vec = computeJoystickVector(clientX - geom.cx, clientY - geom.cy, geom.radius, MOBILE_DEADZONE);

    let outX = vec.x;
    let outY = vec.y;
    if (vec.active) {
      const boosted = Math.min(1, vec.magnitude * MOBILE_GAIN);
      const scale = boosted / vec.magnitude;
      outX = vec.x * scale;
      outY = vec.y * scale;
    }

    setKnobTransform(vec.knobX, vec.knobY);
    callbacksRef.current.onDpadChange(outX, outY);
    setMenuDir(getJoystickCardinal(vec.x, vec.y, DEFAULT_JOYSTICK_MENU_THRESHOLD));
  };

  const resetStick = () => {
    activePointerId.current = null;
    cachedRectRef.current = null;
    setIsDragging(false);
    setKnobTransform(0, 0);
    callbacksRef.current.onDpadChange(0, 0);
    setMenuDir(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== null && activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    activePointerId.current = e.pointerId;
    refreshRect();
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events without capture
    }
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    resetStick();
  };

  return (
    <div
      className="relative z-10 flex w-full max-w-[540px] items-center justify-between px-4 pt-3 pb-2 md:[@media(hover:hover)_and_(pointer:fine)]:hidden select-none"
      aria-label="Controles de toque"
    >
      {/* True 360-degree analog virtual joystick */}
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={resetStick}
        data-testid="touch-dpad"
        className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-2 border-cyan-400/50 bg-[#120d1b]/95 shadow-[inset_0_0_18px_rgba(56,182,255,0.12)] touch-none"
        role="slider"
        aria-label="Joystick analógico"
        aria-valuetext={isDragging ? 'ativo' : 'centro'}
        tabIndex={-1}
      >
        {/* Inner range guide ring */}
        <div className="pointer-events-none h-16 w-16 rounded-full border border-purple-400/25" />
        {/* Center anchor dot */}
        <div className="pointer-events-none absolute h-2 w-2 rounded-full bg-cyan-300/25" />

        {/* Movable analog stick knob (direct DOM transform for zero-latency drag) */}
        <div
          ref={knobRef}
          data-testid="joystick-knob"
          className={`pointer-events-none absolute h-[46px] w-[46px] rounded-full border-2 shadow-[0_3px_10px_rgba(0,0,0,0.65)] will-change-transform ${
            isDragging
              ? 'border-cyan-300 bg-[#23324d] shadow-[0_0_14px_rgba(56,182,255,0.55)]'
              : 'border-purple-300/80 bg-[#231932] transition-transform duration-150 ease-out'
          }`}
          style={{
            transform: 'translate3d(0px, 0px, 0)',
          }}
        >
          <div className="absolute inset-2 rounded-full border border-white/15 bg-white/5" />
        </div>
      </div>

      {/* Action Buttons: Menu, X (Foco/Cancelar), Z (Pular/Atirar/Confirmar) */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => {
            e.preventDefault();
            onButtonPress('menu');
          }}
          data-testid="touch-menu"
          aria-label="Menu"
          className="flex h-11 w-14 items-center justify-center rounded-lg border border-stone-500 bg-[#1a1224] font-pixel text-[10px] text-stone-200 active:bg-stone-700 touch-none"
        >
          MENU
        </button>

        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => {
            e.preventDefault();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            onButtonPress('cancel');
            onButtonHold?.('cancel', true);
          }}
          onPointerUp={() => onButtonHold?.('cancel', false)}
          onPointerCancel={() => onButtonHold?.('cancel', false)}
          onLostPointerCapture={() => onButtonHold?.('cancel', false)}
          data-testid="touch-cancel"
          aria-label="Cancelar"
          className="flex h-13 w-13 items-center justify-center rounded-full border-2 border-purple-400 bg-[#1e132b] font-pixel text-sm text-purple-200 active:bg-purple-800 touch-none"
        >
          X
        </button>

        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => {
            e.preventDefault();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            onButtonPress('confirm');
            onButtonHold?.('confirm', true);
          }}
          onPointerUp={() => onButtonHold?.('confirm', false)}
          onPointerCancel={() => onButtonHold?.('confirm', false)}
          onLostPointerCapture={() => onButtonHold?.('confirm', false)}
          data-testid="touch-confirm"
          aria-label="Interagir"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-yellow-400 bg-[#261812] font-pixel text-base text-yellow-300 active:bg-yellow-700/40 touch-none"
        >
          Z
        </button>
      </div>
    </div>
  );
};
