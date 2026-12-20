import React from 'react';
import { EngineSnapshot } from '../game/types';

interface GameModalsProps {
  snapshot: EngineSnapshot;
  onResume: () => void;
  onToggleMute: () => void;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  onRetryGameOver: () => void;
  onReturnToTitle: () => void;
  onContinueSave: () => void;
  onNewGame: () => void;
  onOpenMemoryDebug?: () => void;
}

function formatDuration(sec: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameModals: React.FC<GameModalsProps> = ({
  snapshot,
  onResume,
  onToggleMute,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onRetryGameOver,
  onReturnToTitle,
  onContinueSave,
  onNewGame,
  onOpenMemoryDebug,
}) => {
  if (snapshot.mode === 'paused') {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 px-4"
        role="dialog"
        aria-modal="true"
        aria-label="Jogo Pausado"
      >
        <div className="w-full max-w-sm border-2 border-white bg-[#0d0914] p-6 text-center">
          <h2 className="font-pixel text-xl text-white">JOGO PAUSADO</h2>
          <p className="mt-2 text-xs text-stone-400">{snapshot.roomName}</p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onResume}
              className="cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-4 py-2.5 font-pixel text-sm text-yellow-300 hover:bg-yellow-400/15"
            >
              Continuar
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="cursor-pointer border border-stone-500 bg-[#120c1a] px-4 py-2.5 text-xs text-stone-200 hover:border-white"
            >
              {snapshot.muted ? 'Áudio: Desligado' : 'Áudio: Ligado'}
            </button>
            <div className="space-y-2.5 border border-purple-500/30 bg-[#120c1a] px-4 py-3 text-left text-xs text-stone-300">
              <label className="flex flex-col gap-1">
                <span className="flex items-center justify-between tabular-nums">
                  <span>Volume da Música</span>
                  <span className="text-yellow-300">{Math.round((snapshot.musicVolume ?? 0.7) * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round((snapshot.musicVolume ?? 0.7) * 100)}
                  onChange={(e) => onMusicVolumeChange(Number(e.target.value) / 100)}
                  className="h-1.5 w-full cursor-pointer accent-yellow-400"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="flex items-center justify-between tabular-nums">
                  <span>Volume dos Efeitos</span>
                  <span className="text-cyan-300">{Math.round((snapshot.sfxVolume ?? 0.85) * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round((snapshot.sfxVolume ?? 0.85) * 100)}
                  onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
                  className="h-1.5 w-full cursor-pointer accent-cyan-400"
                />
              </label>
            </div>
            {onOpenMemoryDebug && (
              <button
                type="button"
                onClick={onOpenMemoryDebug}
                className="cursor-pointer border border-cyan-500/40 bg-[#0d1420] px-4 py-2 text-[11px] text-cyan-300 hover:border-cyan-300"
              >
                Memória Narrativa (Dev)
              </button>
            )}
            <button
              type="button"
              onClick={onReturnToTitle}
              className="cursor-pointer border border-stone-600 bg-[#120c1a] px-4 py-2.5 text-xs text-stone-300 hover:border-white"
            >
              Voltar ao Título
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (snapshot.mode === 'gameover') {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#08060c] px-4"
        role="dialog"
        aria-modal="true"
        aria-label="Fim de Jogo"
      >
        <div className="w-full max-w-md border-2 border-red-500/80 bg-[#0d0810] p-7 text-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 32 32"
            className="mx-auto mb-4"
            aria-hidden="true"
          >
            <path d="M4 9 L12 10 L13 18 L8 24 L4 16 Z" fill="#ff2233" />
            <path d="M19 8 L27 11 L24 20 L18 25 L16 17 Z" fill="#ff2233" />
          </svg>
          <h2 className="font-pixel text-2xl text-red-400">FIM DE JOGO</h2>
          <p className="mt-3 text-sm text-stone-300">
            Frisk... não perca a esperança. Mantenha sua determinação!
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              data-start="true"
              onClick={onRetryGameOver}
              className="cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-2.5 font-pixel text-xs text-yellow-300 hover:bg-yellow-400/15"
            >
              Tentar Novamente
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="cursor-pointer border border-stone-500 bg-[#120c1a] px-5 py-2.5 font-pixel text-xs text-stone-200 hover:border-white"
            >
              Título
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (snapshot.mode === 'chapter_end' && snapshot.endingSummary) {
    const sum = snapshot.endingSummary;
    const isAct5 = sum.chapter === 5;
    const isAct4 = sum.chapter === 4;
    const isAct3 = sum.chapter === 3;
    const isAct2 = sum.chapter === 2;
    const act5Route = sum.act5Route ?? 'neutral';
    const neutralInfo = isAct5 && act5Route === 'neutral' ? sum.neutralEnding : undefined;
    const outcomeTitle = isAct5
      ? act5Route === 'true_pacifist'
        ? 'Final Pacifista Verdadeiro — Um Novo Amanhecer'
        : act5Route === 'genocide'
          ? 'Final Genocida — O Vazio Absoluto'
          : neutralInfo
            ? `Final Neutro — ${neutralInfo.title}`
            : 'Final Neutro — Além da Barreira'
      : sum.outcome === 'pacifist'
        ? 'Caminho da Compaixão'
        : sum.outcome === 'aggressive'
          ? 'Caminho das Cinzas'
          : 'Caminho Incerto';

    const outcomeDesc = isAct5
      ? act5Route === 'true_pacifist'
        ? `A Barreira foi destruída para sempre após o resgate de Asriel Dreemurr. Ao pôr do sol na superfície, Frisk escolheu ${
            sum.torielStayChoice === 'stay'
              ? 'ficar ao lado de Toriel e dos amigos em uma nova vida.'
              : 'seguir seu próprio caminho levando consigo a memória de todos.'
          }`
        : act5Route === 'genocide'
          ? `Blue Natsuki, Asgore e Flowey caíram diante do seu LV absoluto. No fim do vazio, Chara encerrou este mundo após sua decisão (${
              sum.genocideCharaChoice === 'erase' ? 'APAGAR' : 'RECUSAR'
            }).`
          : neutralInfo
            ? neutralInfo.summaryText
            : `Após derrotar Omega Flowey com a ajuda das seis almas humanas, você cruzou a Barreira — mas ela permanece intacta. Blue ligou contando o destino de Toriel (${
                sum.torielOutcome === 'spared' ? 'viva' : 'caída'
              }), Zack (${sum.zackOutcome === 'spared' ? 'vivo' : 'caído'}) e Undyne (${
                sum.undyneOutcome === 'spared' ? 'viva' : 'caída'
              }).`
      : isAct4
      ? sum.mettatonOutcome === 'killed'
        ? 'As luzes do CORE se apagaram após a batalha final contra Mettaton EX. Diante do elevador da Capital, a Sala do Julgamento aguarda no Ato 5.'
        : sum.blueUndyneDateDone
          ? 'Você conquistou o público inteiro no show de Mettaton EX, ajudou Alphys nos bastidores e aproximou Blue e Undyne no terraço do MTT Resort. Agora, apenas a Sala do Julgamento (Ato 5) resta adiante.'
          : 'Você superou os desafios de Hotland, as teias de Muffet e os refletores do CORE ao lado de Alphys. Diante do elevador da Capital, o Ato 5 aguarda.'
      : isAct3
        ? sum.undyneOutcome === 'spared'
          ? sum.blueUndyneBond > 0
            ? 'Você conquistou o respeito da Capitã Undyne, descobriu ecos de segredos entre Blue e a Guarda Real e abriu o portão de Hotland sem derramar sangue.'
            : 'Você resistiu às lanças de Undyne com determinação, ganhou o respeito dela na fronteira e alcançou as portas luminosas de Hotland.'
          : 'As águas de Waterfall guardam o silêncio após o embate final no Pico. Diante de você, o calor distante de Hotland já começa a subir.'
        : isAct2
          ? sum.zackOutcome === 'spared'
            ? 'Você conquistou o respeito de Zack, ouviu as dúvidas silenciosas de Blue no Grillby\'s e chegou à fronteira nevada de Waterfall sem perder sua humanidade.'
            : 'A névoa de Snowdin se fechou atrás de você, deixando silêncio e um cachecol vermelho na neve. As águas de Waterfall aguardam adiante.'
          : sum.torielOutcome === 'spared'
            ? 'Você atravessou o portão das Ruínas sem tirar a vida de Toriel. O mundo além da porta guarda fissuras ainda maiores.'
            : 'O portão das Ruínas se abriu atrás de você, deixando silêncio e poeira para trás. A jornada pelo Subterrâneo quebrado apenas começou.';

    const borderAccent = isAct5
      ? act5Route === 'true_pacifist'
        ? 'border-yellow-400/80 bg-[#14101f]'
        : act5Route === 'genocide'
          ? 'border-red-600/80 bg-[#12060a]'
          : 'border-cyan-400/80 bg-[#0b131f]'
      : 'border-cyan-400/80 bg-[#0b131f]';

    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#08060c] px-4"
        role="dialog"
        aria-modal="true"
        aria-label={
          isAct5
            ? 'Shatteredtale Concluído'
            : isAct4
              ? 'Ato 4 Concluído'
              : isAct3
                ? 'Ato 3 Concluído'
                : isAct2
                  ? 'Ato 2 Concluído'
                  : 'Capítulo 1 Concluído'
        }
      >
        <div className={`w-full max-w-lg border-2 p-7 text-center ${borderAccent}`}>
          <p className="text-xs tracking-widest text-cyan-300">SHATTEREDTALE</p>
          <h2 className="mt-2 font-pixel text-xl text-yellow-300 sm:text-2xl">
            {isAct5
              ? 'Fim do Ato 5: O Desfecho Final'
              : isAct4
                ? 'Fim do Ato 4: Hotland & CORE'
                : isAct3
                  ? 'Fim do Ato 3: Waterfall'
                  : isAct2
                    ? 'Fim do Ato 2: Snowdin'
                    : 'Fim do Capítulo 1: As Ruínas'}
          </h2>
          <p className="mt-3 text-sm font-semibold text-white">{outcomeTitle}</p>
          {neutralInfo && (
            <p className="mt-1 text-[11px] text-cyan-200/90">{neutralInfo.subtitle}</p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-stone-300">{outcomeDesc}</p>

          {neutralInfo && (
            <div className="mt-4 space-y-1 border border-cyan-500/30 bg-[#0b101b] p-3 text-left font-mono text-[11px] text-stone-200">
              <div>
                <span className="text-cyan-300">Governante:</span> {neutralInfo.ruler}
              </div>
              <div>
                <span className="text-cyan-300">Barreira:</span> Intacta (monstros ainda no Subterrâneo)
              </div>
              <div>
                <span className="text-emerald-300">Vivos:</span> {neutralInfo.alive.join(', ') || '—'}
              </div>
              <div>
                <span className="text-rose-300">Caídos:</span> {neutralInfo.dead.join(', ') || 'Nenhum chefe'}
              </div>
              <div>
                <span className="text-amber-300">Abates:</span> {neutralInfo.commonKills} comuns · {neutralInfo.bossKills} chefes
              </div>
              <div>
                <span className="text-purple-300">Escolhas:</span> Asgore=
                {neutralInfo.asgorePlayerChoice === 'spare'
                  ? 'Poupado'
                  : neutralInfo.asgorePlayerChoice === 'kill'
                    ? 'Finalizado'
                    : '—'}{' '}
                · Flowey=
                {neutralInfo.floweyEndChoice === 'spared'
                  ? 'Poupado'
                  : neutralInfo.floweyEndChoice === 'killed'
                    ? 'Destruído'
                    : '—'}
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-3 gap-2 border border-purple-500/30 bg-[#0b0710] p-3 text-xs tabular-nums">
            <div>
              <div className="text-stone-400">LV</div>
              <div className="mt-1 font-pixel text-sm text-white">{sum.lv}</div>
            </div>
            <div>
              <div className="text-stone-400">Poupados</div>
              <div className="mt-1 font-pixel text-sm text-emerald-400">{sum.sparesCount}</div>
            </div>
            <div>
              <div className="text-stone-400">Tempo</div>
              <div className="mt-1 font-pixel text-sm text-yellow-300">
                {formatDuration(sum.playTimeSeconds)}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {snapshot.hasSave && (
              <button
                type="button"
                data-start="true"
                onClick={onContinueSave}
                className="cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-4 py-2.5 font-pixel text-xs text-yellow-300 hover:bg-yellow-400/15"
              >
                Carregar Último Save
              </button>
            )}
            <button
              type="button"
              onClick={onNewGame}
              className="cursor-pointer border border-purple-400 bg-[#140d1f] px-4 py-2.5 font-pixel text-xs text-purple-200 hover:bg-purple-400/15"
            >
              Jogar Novamente
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="cursor-pointer border border-stone-600 bg-[#120c1a] px-4 py-2.5 font-pixel text-xs text-stone-300 hover:border-white"
            >
              Título
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
