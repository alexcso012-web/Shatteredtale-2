import React from 'react';
import { Act5Route } from '../game/rules';
import { EngineSnapshot } from '../game/types';

interface TitleScreenProps {
  snapshot: EngineSnapshot;
  onNewGame: () => void;
  onContinue: () => void;
  onStartSnowdin: () => void;
  onStartWaterfall: () => void;
  onStartHotland: () => void;
  onStartAct5: (preset: Act5Route | 'truelab') => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  snapshot,
  onNewGame,
  onContinue,
  onStartSnowdin,
  onStartWaterfall,
  onStartHotland,
  onStartAct5,
}) => {
  const { hasSave, saveSummary } = snapshot;

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-between bg-[#08060c] px-6 py-10 text-stone-100">
      {/* Subtle Ruins Archway Silhouette Backdrop */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M120 600 L120 210 Q400 20 680 210 L680 600"
          fill="none"
          stroke="#48265c"
          strokeWidth="6"
        />
        <path
          d="M180 600 L180 240 Q400 90 620 240 L620 600"
          fill="none"
          stroke="#2f173d"
          strokeWidth="4"
        />
        {/* Reality crack line */}
        <path
          d="M520 40 L488 135 L515 190 L470 280"
          fill="none"
          stroke="#9b4dca"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
      </svg>

      <div className="h-4" aria-hidden="true" />

      {/* Focal Emblem & Actions */}
      <main className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Custom Shatteredtale Emblem SVG */}
        <div className="mb-6 flex flex-col items-center">
          <svg
            width="64"
            height="64"
            viewBox="0 0 32 32"
            className="mb-5"
            aria-hidden="true"
          >
            {/* Left shattered half of crimson SOUL */}
            <path
              d="M5 9 H11 V11 H14 V15 L12 19 L15 24 L14 27 L9 22 L5 17 Z"
              fill="#ff2233"
            />
            {/* Right shattered half slightly offset */}
            <path
              d="M18 10 H21 V8 H27 V16 L22 22 L17 26 L18 22 L15 18 L17 14 Z"
              fill="#ff2233"
            />
            {/* Violet fracture spark */}
            <path d="M15 6 L14 14 L17 19 L15 28" stroke="#e5b8ff" strokeWidth="1.5" fill="none" />
          </svg>

          <h1 className="font-pixel text-3xl tracking-wider text-white sm:text-5xl">
            SHATTEREDTALE
          </h1>
          <p className="mt-3 text-sm tracking-widest text-purple-300/90 sm:text-base">
            Jogo Completo · V2.3 · Atos 1–5 (Ruínas até New Home & Desfecho)
          </p>
        </div>

        {/* Save Summary when present */}
        {hasSave && saveSummary && (
          <div className="mb-6 border border-purple-500/35 bg-[#120c1a] px-5 py-3 text-xs text-stone-300 tabular-nums">
            <span className="text-yellow-300">{saveSummary.roomName}</span>
            <span className="mx-2 text-stone-500">·</span>
            <span>LV {saveSummary.lv}</span>
            <span className="mx-2 text-stone-500">·</span>
            <span>{formatDuration(saveSummary.playTimeSeconds)}</span>
          </div>
        )}

        {/* Primary Menu Actions (max 3 prominent CTAs) */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {hasSave ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onContinue}
                className="min-w-[164px] cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-3 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={() => onStartAct5('true_pacifist')}
                className="min-w-[164px] cursor-pointer border-2 border-amber-400 bg-[#1f170c] px-5 py-3 font-pixel text-sm text-amber-200 transition-colors hover:bg-amber-400/15 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                Ato 5: New Home
              </button>
              <button
                type="button"
                onClick={onNewGame}
                className="min-w-[164px] cursor-pointer border-2 border-stone-500 bg-[#120c1a] px-5 py-3 font-pixel text-sm text-stone-200 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap"
              >
                Novo Jogo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onNewGame}
                className="min-w-[168px] cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-3.5 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap"
              >
                Começar Jornada
              </button>
              <button
                type="button"
                onClick={() => onStartAct5('truelab')}
                className="min-w-[168px] cursor-pointer border-2 border-amber-400 bg-[#1f170c] px-5 py-3.5 font-pixel text-sm text-amber-200 transition-colors hover:bg-amber-400/15 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                Ato 5: Desfecho
              </button>
              <button
                type="button"
                onClick={onStartHotland}
                className="min-w-[168px] cursor-pointer border-2 border-orange-400 bg-[#24100d] px-5 py-3.5 font-pixel text-sm text-orange-300 transition-colors hover:bg-orange-400/15 focus-visible:outline-2 focus-visible:outline-orange-300 whitespace-nowrap"
              >
                Ato 4: Hotland
              </button>
            </>
          )}
        </div>

        {/* Quiet chapter/route jump links */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-stone-400">
          <button
            type="button"
            onClick={onStartSnowdin}
            className="cursor-pointer text-sky-300/80 underline-offset-4 hover:text-sky-200 hover:underline"
          >
            Ato 2: Snowdin
          </button>
          <button
            type="button"
            onClick={onStartWaterfall}
            className="cursor-pointer text-cyan-300/80 underline-offset-4 hover:text-cyan-200 hover:underline"
          >
            Ato 3: Waterfall
          </button>
          {hasSave && (
            <button
              type="button"
              onClick={onStartHotland}
              className="cursor-pointer text-orange-300/80 underline-offset-4 hover:text-orange-200 hover:underline"
            >
              Ato 4: Hotland
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartAct5('truelab')}
            className="cursor-pointer text-emerald-300/80 underline-offset-4 hover:text-emerald-200 hover:underline"
          >
            True Lab
          </button>
          <button
            type="button"
            onClick={() => onStartAct5('neutral')}
            className="cursor-pointer text-amber-200/80 underline-offset-4 hover:text-amber-100 hover:underline"
          >
            New Home (Neutro)
          </button>
          <button
            type="button"
            onClick={() => onStartAct5('genocide')}
            className="cursor-pointer text-red-400/80 underline-offset-4 hover:text-red-300 hover:underline"
          >
            New Home (Genocídio)
          </button>
        </div>
      </main>

      {/* Clean Single-Line Control Hint */}
      <footer className="relative z-10 text-center text-xs text-stone-400">
        WASD / Setas Mover · Z / Enter Interagir · X Cancelar · C Menu · Esc Pausar
      </footer>
    </div>
  );
};
