import React, { useMemo } from 'react';
import { SAVE_SLOT_IDS, type SaveSlotId } from '../game/storyMemory';

interface StoryMemoryDebugModalProps {
  open: boolean;
  reportJson: string;
  activeSlot: SaveSlotId;
  onSelectSlot: (slotId: SaveSlotId) => void;
  onClose: () => void;
  onRefresh: () => void;
}

interface ParsedReport {
  saveSchemaVersion?: number;
  slotId?: SaveSlotId;
  route?: {
    current: string;
    completed: boolean;
    history: Array<{ route: string; atStep: number; reason: string }>;
  };
  progression?: Record<string, string | number>;
  optionalActions?: Record<string, string>;
  lostSouls?: Record<
    string,
    {
      status: string;
      rescued: boolean;
      attacksFaced: number;
      completedActs: string[];
      pendingActs: string[];
    }
  >;
  relationships?: Record<
    string,
    {
      met: boolean | 'unknown';
      hugged: boolean;
      stage: string;
      romanceActive: boolean;
      metInEvent?: string;
    }
  >;
  choices?: Record<string, { option: string; route: string; step: number }>;
  characterKnowledge?: Record<string, Record<string, { known: boolean; sourceEventId?: string }>>;
  events?: Record<string, { id: string; label: string; status: string; roomId?: string; outcome?: string; repeatCount: number }>;
  chronologicalLog?: Array<{ seq: number; eventId: string; label: string; roomId?: string; route: string; status: string }>;
  schemaMigration?: { migratedFromVersion: number | null; legacyUnknownFields: string[] } | null;
  neutralDebug?: {
    neutralEndingId: string;
    neutralEnding?: {
      id: string;
      variation?: string;
      title: string;
      ruler: string;
      priorityReason: string;
      barrierStatus: string;
    } | null;
    commonKills: number;
    bossKills: number;
    hasDetailedEncounterLog: boolean;
    enemyEncounterCount: number;
    keyCharacterOutcomes: Record<string, string>;
    asgorePlayerChoice: string;
    floweyEndChoice: string;
    friskUndyneTrust?: { stage: string; trustedAtStep?: number; betrayedAtStep?: number; events: string[] };
    genocideAbortedRegion: string;
    previousNeutralClearsProfile: number;
  };
}

export const StoryMemoryDebugModal: React.FC<StoryMemoryDebugModalProps> = ({
  open,
  reportJson,
  activeSlot,
  onSelectSlot,
  onClose,
  onRefresh,
}) => {
  const report = useMemo<ParsedReport | null>(() => {
    if (!open || !reportJson) return null;
    try {
      return JSON.parse(reportJson) as ParsedReport;
    } catch {
      return null;
    }
  }, [open, reportJson]);

  if (!open) return null;

  const handleExport = () => {
    try {
      const blob = new Blob([reportJson], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shatteredtale-memory-${activeSlot}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback ignored in restricted sandboxes
    }
  };

  const eventEntries = Object.values(report?.events ?? {});
  const completedEvents = eventEntries.filter((e) => e.status === 'completed');
  const pendingActions = Object.entries(report?.optionalActions ?? {}).filter(([, st]) => st === 'pending');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Inspetor de Memória Narrativa"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col border-2 border-cyan-400/80 bg-[#0b0812] text-left text-xs text-stone-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/30 bg-[#120d1f] px-4 py-3">
          <div>
            <h2 className="font-pixel text-sm text-cyan-300">MEMÓRIA NARRATIVA (DEV)</h2>
            <p className="mt-0.5 text-[11px] text-stone-400">
              Schema v{report?.saveSchemaVersion ?? 2} · Slot ativo: {activeSlot} · Atalho: F9 / Shift+M
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="cursor-pointer border border-stone-500 bg-[#171126] px-2.5 py-1 text-[11px] text-stone-200 hover:border-white"
            >
              Atualizar
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="cursor-pointer border border-emerald-400/80 bg-[#0e1f19] px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-emerald-400/15"
            >
              Exportar JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-yellow-400/80 bg-[#1d1424] px-2.5 py-1 text-[11px] text-yellow-300 hover:bg-yellow-400/15"
            >
              Fechar
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 font-mono text-[11px]">
          {/* Save Slots */}
          <section className="flex flex-wrap items-center gap-2 border border-purple-500/30 bg-[#110c1c] p-2.5">
            <span className="text-purple-300">Slots de Save:</span>
            {SAVE_SLOT_IDS.map((sid) => (
              <button
                key={sid}
                type="button"
                onClick={() => onSelectSlot(sid)}
                className={`cursor-pointer border px-2.5 py-1 ${
                  activeSlot === sid
                    ? 'border-yellow-400 bg-yellow-400/15 text-yellow-300'
                    : 'border-stone-600 bg-[#181126] text-stone-300 hover:border-white'
                }`}
              >
                {sid.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </section>

          {report?.schemaMigration?.migratedFromVersion !== null &&
            report?.schemaMigration?.migratedFromVersion !== undefined && (
            <section className="border border-amber-500/40 bg-[#1c150c] p-2.5 text-amber-200">
              Migrado de save v{report.schemaMigration.migratedFromVersion}
              {report.schemaMigration.legacyUnknownFields.length > 0
                ? ` · Campos não registrados preservados como desconhecidos: ${report.schemaMigration.legacyUnknownFields.join(', ')}`
                : ' · Todos os campos preservados.'}
            </section>
          )}

          {/* Route */}
          <section className="grid gap-3 md:grid-cols-2">
            <div className="border border-cyan-500/30 bg-[#0f1320] p-3">
              <div className="mb-1 text-cyan-300">Rota Atual & Histórico</div>
              <div>
                Rota: <span className="text-yellow-300">{report?.route?.current ?? 'undetermined'}</span> (
                {report?.route?.completed ? 'concluída' : 'em andamento'})
              </div>
              <ul className="mt-1.5 space-y-0.5 text-stone-400">
                {(report?.route?.history ?? []).slice(-6).map((h, i) => (
                  <li key={`${h.route}-${i}`}>
                    #{h.atStep} → {h.route} ({h.reason})
                  </li>
                ))}
              </ul>
            </div>

            {/* Progression */}
            <div className="border border-purple-500/30 bg-[#120d1f] p-3">
              <div className="mb-1 text-purple-300">Progressão</div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {Object.entries(report?.progression ?? {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="text-stone-400">{k}:</span>
                    <span className={v === 'completed' ? 'text-emerald-300' : 'text-stone-200'}>{String(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Relationships & Choices */}
          <section className="grid gap-3 md:grid-cols-2">
            <div className="border border-pink-500/30 bg-[#170f1d] p-3">
              <div className="mb-1 text-pink-300">Relacionamentos</div>
              <div className="space-y-1">
                {Object.entries(report?.relationships ?? {}).map(([id, rel]) => (
                  <div key={id} className="border-b border-white/5 pb-1">
                    <span className="text-white">{id}</span> · met={String(rel.met)} · hugged={String(rel.hugged)} ·
                    romance={String(rel.romanceActive)} · <span className="text-yellow-200">{rel.stage}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-amber-500/30 bg-[#17120c] p-3">
              <div className="mb-1 text-amber-300">Escolhas Registradas</div>
              {Object.keys(report?.choices ?? {}).length === 0 ? (
                <div className="text-stone-500">Nenhuma escolha registrada ainda.</div>
              ) : (
                Object.entries(report?.choices ?? {}).map(([id, c]) => (
                  <div key={id}>
                    {id}: <span className="text-yellow-300">{c.option}</span> ({c.route} #{c.step})
                  </div>
                ))
              )}
              <div className="mt-2 text-amber-200">Ações opcionais pendentes:</div>
              <div className="text-stone-400">
                {pendingActions.length ? pendingActions.map(([k]) => k).join(', ') : 'nenhuma'}
              </div>
            </div>
          </section>

          {/* Lost Souls */}
          <section className="border border-emerald-500/30 bg-[#0d1714] p-3">
            <div className="mb-1 text-emerald-300">Almas Perdidas (ACTs Deduplicados)</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(report?.lostSouls ?? {}).map(([gid, ls]) => (
                <div key={gid} className="border border-white/10 bg-black/25 p-2">
                  <div className="text-white">
                    {gid} — {ls.rescued ? 'SALVA' : ls.status} (ataques: {ls.attacksFaced})
                  </div>
                  <div className="text-emerald-300">
                    Feitos: {ls.completedActs.length ? ls.completedActs.join(', ') : '—'}
                  </div>
                  <div className="text-stone-400">
                    Pendentes: {ls.pendingActs.length ? ls.pendingActs.join(', ') : '—'}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* V3.9 Neutral Ending Tree Debug */}
          {report?.neutralDebug && (
            <section className="border border-cyan-400/40 bg-[#0b1322] p-3">
              <div className="mb-1 text-cyan-300">Árvore de Finais Neutros (V3.9)</div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <div>
                    Final resolvido:{' '}
                    <span className="text-yellow-300">{report.neutralDebug.neutralEndingId}</span>
                    {report.neutralDebug.neutralEnding?.variation
                      ? ` (${report.neutralDebug.neutralEnding.variation})`
                      : ''}
                  </div>
                  <div>Governante: {report.neutralDebug.neutralEnding?.ruler ?? '—'}</div>
                  <div>Motivo: {report.neutralDebug.neutralEnding?.priorityReason ?? '—'}</div>
                  <div>
                    Abates: <span className="text-rose-300">{report.neutralDebug.commonKills}</span> comuns ·{' '}
                    <span className="text-amber-300">{report.neutralDebug.bossKills}</span> chefes (log:{' '}
                    {report.neutralDebug.enemyEncounterCount})
                  </div>
                </div>
                <div>
                  <div>
                    Asgore (escolha jogador):{' '}
                    <span className="text-yellow-200">{report.neutralDebug.asgorePlayerChoice}</span>
                  </div>
                  <div>
                    Flowey (escolha final):{' '}
                    <span className="text-yellow-200">{report.neutralDebug.floweyEndChoice}</span>
                  </div>
                  <div>
                    Confiança Frisk–Undyne:{' '}
                    <span className="text-emerald-300">
                      {report.neutralDebug.friskUndyneTrust?.stage ?? 'none'}
                    </span>
                    {report.neutralDebug.friskUndyneTrust?.trustedAtStep !== undefined
                      ? ` (trust@${report.neutralDebug.friskUndyneTrust.trustedAtStep})`
                      : ''}
                    {report.neutralDebug.friskUndyneTrust?.betrayedAtStep !== undefined
                      ? ` (betray@${report.neutralDebug.friskUndyneTrust.betrayedAtStep})`
                      : ''}
                  </div>
                  <div>
                    Genocídio abortado em:{' '}
                    <span className="text-orange-300">{report.neutralDebug.genocideAbortedRegion}</span>
                  </div>
                  <div>
                    Finais neutros no perfil:{' '}
                    <span className="text-cyan-200">{report.neutralDebug.previousNeutralClearsProfile}</span>
                  </div>
                </div>
              </div>
              <div className="mt-2 border-t border-white/10 pt-1.5 text-stone-300">
                Personagens-chave:{' '}
                {Object.entries(report.neutralDebug.keyCharacterOutcomes)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(' · ')}
              </div>
            </section>
          )}

          {/* Character Knowledge */}
          <section className="border border-sky-500/30 bg-[#0d141d] p-3">
            <div className="mb-1 text-sky-300">Conhecimento dos Personagens</div>
            <div className="grid gap-1 sm:grid-cols-2">
              {Object.entries(report?.characterKnowledge ?? {}).map(([charId, facts]) => (
                <div key={charId}>
                  <span className="text-white">{charId}:</span>{' '}
                  <span className="text-stone-300">{Object.keys(facts).join(', ') || '—'}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Events & Log */}
          <section className="border border-stone-500/30 bg-[#111015] p-3">
            <div className="mb-1 text-stone-200">
              Eventos Concluídos ({completedEvents.length}/{eventEntries.length})
            </div>
            <div className="max-h-28 overflow-y-auto text-stone-400">
              {completedEvents.length === 0
                ? 'Nenhum evento concluído.'
                : completedEvents.map((ev) => (
                    <div key={ev.id}>
                      • {ev.id} — {ev.label} {ev.outcome ? `[${ev.outcome}]` : ''}
                    </div>
                  ))}
            </div>
            <div className="mb-1 mt-3 text-stone-200">Log Cronológico (últimos 20)</div>
            <div className="max-h-32 overflow-y-auto text-stone-400">
              {(report?.chronologicalLog ?? []).slice(-20).map((entry) => (
                <div key={`${entry.seq}-${entry.eventId}`}>
                  #{entry.seq} [{entry.route}] {entry.eventId} ({entry.status})
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
