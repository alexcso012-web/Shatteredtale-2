import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause } from 'lucide-react';
import { GameModals } from './components/GameModals';
import { StoryMemoryDebugModal } from './components/StoryMemoryDebugModal';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './game/constants';
import { ShatteredtaleEngine } from './game/engine';
import { type SaveSlotId } from './game/storyMemory';
import { EngineSnapshot } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShatteredtaleEngine | null>(null);

  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);
  const [memoryDebugOpen, setMemoryDebugOpen] = useState(false);
  const [memoryReportJson, setMemoryReportJson] = useState('');
  const [activeSlot, setActiveSlot] = useState<SaveSlotId>('slot_1');

  const refreshMemoryDebug = () => {
    const engine = engineRef.current;
    if (!engine) return;
    setActiveSlot(engine.getActiveSaveSlotId());
    setMemoryReportJson(engine.getStoryMemoryDebugReport());
  };

  useEffect(() => {
    const engine = new ShatteredtaleEngine((nextSnap) => {
      setSnapshot(nextSnap);
    });
    engineRef.current = engine;

    if (canvasRef.current) {
      engine.attachCanvas(canvasRef.current);
    }

    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart');
    const roomParam = params.get('room') as import('./game/types').RoomId | null;
    if (auto === 'truelab') {
      engine.startAct5Chapter('truelab', roomParam ?? undefined);
    } else if (auto === 'newhome_pacifist') {
      engine.startAct5Chapter('true_pacifist', roomParam ?? undefined);
    } else if (auto === 'newhome_neutral') {
      engine.startAct5Chapter('neutral', roomParam ?? undefined);
    } else if (auto === 'newhome_genocide') {
      engine.startAct5Chapter('genocide', roomParam ?? undefined);
    } else if (auto === 'hotland') {
      engine.startHotlandChapter(roomParam ?? undefined);
    } else if (auto === 'waterfall') {
      engine.startWaterfallChapter(roomParam ?? undefined);
    } else if (auto === 'snowdin') {
      engine.startSnowdinChapter(roomParam ?? undefined);
    } else if (auto === '1') {
      engine.startNewGame(true);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F9' || (e.shiftKey && e.code === 'KeyM')) {
        e.preventDefault();
        setMemoryDebugOpen((prev) => {
          const next = !prev;
          if (next) {
            setActiveSlot(engine.getActiveSaveSlotId());
            setMemoryReportJson(engine.getStoryMemoryDebugReport());
          }
          return next;
        });
        return;
      }
      const currentMode = document.body.dataset.mode;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code) ||
        (currentMode !== 'title' && (e.code === 'Enter' || e.code === 'Backspace'))
      ) {
        e.preventDefault();
      }

      if (currentMode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        const snap = engine.getSnapshot();
        if (snap.hasSave) {
          engine.continueGame();
        } else {
          engine.startNewGame(false);
        }
        return;
      }

      engine.onKeyDown(e.code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      engine.onKeyUp(e.code);
    };

    const handleBlur = () => {
      engine.clearInputs();
    };

    const handleFirstGesture = () => {
      engine.unlockAudio();
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true, passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      engine.detachCanvas();
    };
  }, []);

  const currentSnap = snapshot ?? engineRef.current?.getSnapshot();

  const handleNewGame = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    engineRef.current?.startNewGame(false);
    canvasRef.current?.focus();
  };

  const handleContinue = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    engineRef.current?.continueGame();
    canvasRef.current?.focus();
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#08060c] overflow-hidden">
      {/* Compact Perimeter HUD (outside the 320x240 playfield) */}
      {currentSnap &&
        currentSnap.mode !== 'title' &&
        currentSnap.mode !== 'intro' &&
        currentSnap.mode !== 'cutscene' &&
        currentSnap.mode !== 'chapter_end' && (
        <div className="flex w-full max-w-[960px] items-center justify-between px-4 py-2 text-xs text-stone-300">
          <div className="flex items-center gap-3 truncate tabular-nums">
            <span className="font-pixel text-[11px] text-purple-300 truncate">
              {currentSnap.roomName}
            </span>
            <span className="hidden text-stone-500 sm:inline">·</span>
            <span className="hidden text-stone-200 sm:inline">
              LV {currentSnap.stats.lv} · HP {currentSnap.stats.hp}/{currentSnap.stats.maxHp}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentSnap.mode === 'overworld' && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  engineRef.current?.triggerCharaComment();
                }}
                aria-label="Ouvir comentário da Chara"
                className="flex h-8 cursor-pointer items-center gap-1 border border-rose-500/50 bg-[#180b14] px-2 font-pixel text-[10px] text-rose-200 hover:border-rose-300 hover:text-white"
              >
                <span>CHARA</span>
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                engineRef.current?.toggleMute();
              }}
              aria-label={currentSnap.muted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-purple-500/40 bg-[#140e1c] text-stone-200 hover:border-white"
            >
              {currentSnap.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                engineRef.current?.togglePause();
              }}
              aria-label="Pausar jogo"
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-purple-500/40 bg-[#140e1c] text-stone-200 hover:border-white"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Centered 320x240 Nearest-Neighbor Scaled Game Viewport */}
      <div className="relative flex flex-1 w-full items-center justify-center px-2 pb-1 min-h-0">
        <canvas
          ref={canvasRef}
          width={LOGICAL_WIDTH}
          height={LOGICAL_HEIGHT}
          tabIndex={0}
          data-testid="game-canvas"
          onPointerDown={(e) => {
            const canvas = canvasRef.current;
            const engine = engineRef.current;
            if (!canvas || !engine) return;
            const rect = canvas.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
            const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
            engine.onCanvasTap(lx, ly);
            canvas.focus();
          }}
          className="pixel-canvas aspect-[4/3] w-[96vw] h-auto md:w-auto md:h-[min(82vh,calc(92vw*0.75))] border-2 border-purple-900/70 bg-[#08060c] shadow-2xl focus:outline-none"
        />
      </div>

      {/* Mobile Touch Controls */}
      {currentSnap &&
        (currentSnap.mode === 'overworld' ||
          currentSnap.mode === 'dialogue' ||
          currentSnap.mode === 'battle' ||
          currentSnap.mode === 'menu' ||
          currentSnap.mode === 'intro' ||
          currentSnap.mode === 'cutscene') && (
          <TouchControls
            onDpadChange={(x, y) => engineRef.current?.setTouchDpad(x, y)}
            onDirectionPress={(dir) => engineRef.current?.triggerTouchDirection(dir)}
            onButtonPress={(btn) => engineRef.current?.triggerTouchButton(btn)}
            onButtonHold={(btn, held) => engineRef.current?.setTouchButtonHeld(btn, held)}
          />
        )}

      {/* Title Screen */}
      {currentSnap && currentSnap.mode === 'title' && (
        <TitleScreen
          snapshot={currentSnap}
          onNewGame={() => handleNewGame()}
          onContinue={() => handleContinue()}
          onStartSnowdin={() => {
            engineRef.current?.startSnowdinChapter();
            canvasRef.current?.focus();
          }}
          onStartWaterfall={() => {
            engineRef.current?.startWaterfallChapter();
            canvasRef.current?.focus();
          }}
          onStartHotland={() => {
            engineRef.current?.startHotlandChapter();
            canvasRef.current?.focus();
          }}
          onStartAct5={(preset) => {
            engineRef.current?.startAct5Chapter(preset);
            canvasRef.current?.focus();
          }}
        />
      )}

      {/* Pause / Game Over / Chapter Complete Modals */}
      {currentSnap && (
        <GameModals
          snapshot={currentSnap}
          onResume={() => engineRef.current?.togglePause()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onMusicVolumeChange={(v) => engineRef.current?.setMusicVolume(v)}
          onSfxVolumeChange={(v) => engineRef.current?.setSfxVolume(v)}
          onRetryGameOver={() => engineRef.current?.retryAfterGameOver()}
          onReturnToTitle={() => engineRef.current?.returnToTitle()}
          onContinueSave={() => engineRef.current?.continueGame()}
          onNewGame={() => engineRef.current?.startNewGame(false)}
          onOpenMemoryDebug={() => {
            refreshMemoryDebug();
            setMemoryDebugOpen(true);
          }}
        />
      )}

      <StoryMemoryDebugModal
        open={memoryDebugOpen}
        reportJson={memoryReportJson}
        activeSlot={activeSlot}
        onRefresh={refreshMemoryDebug}
        onSelectSlot={(slotId) => {
          engineRef.current?.switchSaveSlot(slotId);
          setActiveSlot(slotId);
          refreshMemoryDebug();
        }}
        onClose={() => setMemoryDebugOpen(false)}
      />
    </div>
  );
}
