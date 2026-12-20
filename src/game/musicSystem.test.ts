import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { audio } from './audio';
import {
  LEITMOTIFS,
  MUSIC_MANIFEST,
  MUSIC_MANIFEST_LIST,
  MUSIC_PRIORITY,
  ROOM_MUSIC_OVERRIDES,
  resolveBattleMusic,
  resolveEventMusic,
  resolveRoomAmbientMusic,
} from './musicManifest';

function sha256(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('Manifesto V3.0: IDs, arquivos, camadas, loops e prompts íntegros', () => {
  const seenIds = new Set<string>();
  const seenFiles = new Set<string>();
  const seenAltFiles = new Set<string>();

  assert.ok(MUSIC_MANIFEST_LIST.length >= 50, 'Manifesto deve cobrir as principais faixas do jogo');
  assert.ok(LEITMOTIFS.length >= 10, 'Deve documentar as famílias de leitmotifs originais');

  for (const t of MUSIC_MANIFEST_LIST) {
    assert.ok(!seenIds.has(t.id), `ID duplicado: ${t.id}`);
    assert.ok(!seenFiles.has(t.filename), `Filename duplicado: ${t.filename}`);
    assert.ok(!seenAltFiles.has(t.altFilename), `Alt filename duplicado: ${t.altFilename}`);
    seenIds.add(t.id);
    seenFiles.add(t.filename);
    seenAltFiles.add(t.altFilename);

    assert.equal(t.priority, MUSIC_PRIORITY[t.layer], `Prioridade incoerente em ${t.id}`);
    assert.ok(t.title.trim().length > 0, `Título vazio em ${t.id}`);
    assert.ok(t.durationTargetSec > 10, `Duração alvo inválida em ${t.id}`);
    assert.ok(t.bpm >= 40 && t.bpm <= 220, `BPM fora do intervalo em ${t.id}`);
    assert.ok(t.lyriaPrompt.trim().length > 40, `Prompt Lyria ausente/curto em ${t.id}`);

    if (t.loopStart !== undefined) {
      assert.ok(t.loop, `loopStart definido em faixa não-looping: ${t.id}`);
      assert.ok(t.loopStart >= 0 && t.loopStart < t.durationTargetSec, `loopStart inválido em ${t.id}`);
    }
    if (t.loopEnd !== undefined && t.loopStart !== undefined) {
      assert.ok(t.loopEnd > t.loopStart, `loopEnd <= loopStart em ${t.id}`);
    }
  }

  // Confirma separação de leitmotif e 5 seções em blue_boss
  const blueBoss = MUSIC_MANIFEST.blue_boss;
  assert.equal(blueBoss.leitmotif, 'blue_genocide');
  assert.notEqual(MUSIC_MANIFEST.blue_theme.leitmotif, 'blue_genocide');
  assert.notEqual(MUSIC_MANIFEST.blue_appearance.leitmotif, 'blue_genocide');
  assert.notEqual(MUSIC_MANIFEST.blue_calm.leitmotif, 'blue_genocide');
  assert.notEqual(MUSIC_MANIFEST.blue_emotional.leitmotif, 'blue_genocide');
  assert.match(blueBoss.lyriaPrompt, /5-section/i);
  assert.match(blueBoss.lyriaPrompt, /Intro/i);
  assert.match(blueBoss.lyriaPrompt, /Development/i);
  assert.match(blueBoss.lyriaPrompt, /Intensity buildup/i);
  assert.match(blueBoss.lyriaPrompt, /Climax/i);
  assert.match(blueBoss.lyriaPrompt, /Concluding section/i);
  assert.match(blueBoss.lyriaPrompt, /zero similarity/i);
});

test('Resolução por rota, personagens, chefes e elites sem colisão', () => {
  // Blue fora do Genocídio vs Blue Genocida
  assert.equal(resolveEventMusic('blue_first_encounter', {}), 'blue_appearance');
  assert.equal(resolveEventMusic('blue_first_encounter', { route: 'genocide' }), 'blue_emotional');
  assert.equal(resolveEventMusic('talk_blue_grillbys', {}), 'blue_calm');
  assert.equal(resolveEventMusic('talk_blue_grillbys', { zackOutcome: 'killed' }), 'blue_emotional');
  assert.equal(resolveEventMusic('blue_undyne_date_scene', {}), 'blue_undyne_date');
  assert.equal(resolveBattleMusic({ enemyId: 'blue_boss' }), 'blue_boss');
  assert.notEqual(resolveEventMusic('blue_first_encounter', {}), 'blue_boss');
  assert.notEqual(resolveEventMusic('brothers_bridge_cutscene', {}), 'blue_boss');

  // Undyne normal vs Undying vs aparição vs casa
  assert.equal(resolveEventMusic('undyne_tall_grass_ambush', {}), 'undyne_appearance');
  assert.equal(resolveEventMusic('undyne_peak_confrontation', {}), 'undyne_chase');
  assert.equal(resolveEventMusic('talk_undyne_house', {}), 'undyne_house');
  assert.equal(resolveBattleMusic({ enemyId: 'undyne_boss', undying: false }), 'undyne');
  assert.equal(resolveBattleMusic({ enemyId: 'undyne_boss', undying: true }), 'undyne_undying');

  // Mettaton Show vs EX vs NEO
  assert.equal(resolveBattleMusic({ enemyId: 'mettaton_boss', showKind: 'cooking' }), 'mettaton_show');
  assert.equal(resolveBattleMusic({ enemyId: 'mettaton_boss' }), 'mettaton_ex_boss');
  assert.equal(resolveBattleMusic({ enemyId: 'mettaton_neo' }), 'mettaton_neo');

  // Elites e lutas que antes compartilhavam faixas genéricas
  assert.equal(resolveBattleMusic({ enemyId: 'royal_guards' }), 'royal_guards_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'amalgamate_endogeny' }), 'endogeny_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'final_froggit' }), 'final_froggit_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'knight_knight' }), 'knight_knight_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'madjick' }), 'madjick_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'napstablook' }), 'napstablook_theme');
  assert.equal(resolveBattleMusic({ enemyId: 'toriel_boss' }), 'toriel_battle');
  assert.equal(resolveBattleMusic({ enemyId: 'asriel_boss', asrielPhase: 1 }), 'asriel_hopes');
  assert.equal(resolveBattleMusic({ enemyId: 'asriel_boss', asrielPhase: 2 }), 'asriel_phase2');

  // Flowey inocente vs ameaçador
  assert.equal(resolveEventMusic('flowey_first_encounter', {}), 'flowey');
  assert.equal(resolveEventMusic('flowey_first_encounter', { route: 'genocide' }), 'flowey_menace');
  assert.equal(resolveEventMusic('flowey_hotland_cameo', {}), 'flowey_menace');
  assert.equal(resolveEventMusic('flowey_waterfall_shore', {}), 'flowey_menace');

  // Salas que antes compartilhavam home/town + atmosfera Genocida
  assert.equal(ROOM_MUSIC_OVERRIDES.snowdin_inn, 'snowdin_inn');
  assert.equal(ROOM_MUSIC_OVERRIDES.snowdin_brothers_house, 'brothers_house');
  assert.equal(ROOM_MUSIC_OVERRIDES.snowdin_undyne_house, 'undyne_house');
  assert.equal(ROOM_MUSIC_OVERRIDES.waterfall_temmie_village, 'temmie_village');
  assert.equal(ROOM_MUSIC_OVERRIDES.mtt_resort_lobby, 'mtt_resort');
  assert.equal(resolveRoomAmbientMusic('snowdin_inn', 'home', {}), 'snowdin_inn');
  assert.equal(resolveRoomAmbientMusic('snowdin_town', 'town', { genocideActive: true }), 'genocide_ambient');
  assert.equal(resolveRoomAmbientMusic('judgement_hall', 'judgement', { genocideActive: true }), 'judgement');
  assert.equal(resolveRoomAmbientMusic('ruins_end_flowey', 'none', { genocideActive: true }), 'none');
});

test('Motor de áudio V3.0: prioridades, zero duplicação, fade/loop, volumes e fallback', async () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevAudio = (globalThis as { Audio?: unknown }).Audio;
  const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;

  const storageData = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => storageData.get(k) ?? null,
    setItem: (k: string, v: string) => void storageData.set(k, v),
    removeItem: (k: string) => void storageData.delete(k),
  };

  interface MockEl {
    src: string;
    loop: boolean;
    volume: number;
    paused: boolean;
    currentTime: number;
    preload: string;
    onended: (() => void) | null;
    ontimeupdate: (() => void) | null;
    onerror: (() => void) | null;
    pause: () => void;
    play: () => Promise<void>;
  }
  const created: MockEl[] = [];
  let shouldReject = false;

  class MockAudio implements MockEl {
    public src: string;
    public loop = false;
    public volume = 1;
    public paused = false;
    public currentTime = 0;
    public preload = 'auto';
    public onended: (() => void) | null = null;
    public ontimeupdate: (() => void) | null = null;
    public onerror: (() => void) | null = null;
    constructor(url: string) {
      this.src = url;
      created.push(this);
    }
    public pause(): void {
      this.paused = true;
    }
    public play(): Promise<void> {
      if (shouldReject) return Promise.reject(new Error('404'));
      this.paused = false;
      return Promise.resolve();
    }
  }

  (globalThis as { localStorage?: unknown }).localStorage = mockStorage;
  (globalThis as { Audio?: unknown }).Audio = MockAudio;
  (globalThis as { window?: unknown }).window = {
    setInterval,
    clearInterval,
    setTimeout,
    clearTimeout,
  };

  try {
    audio.clearMissingCache();
    audio.setMuted(false);
    audio.setMusicVolume(1.5);
    assert.equal(audio.getMusicVolume(), 1);
    audio.setSfxVolume(-0.2);
    assert.equal(audio.getSfxVolume(), 0);
    audio.setMusicVolume(0.6);
    audio.setSfxVolume(0.8);

    // 1. Ambiente entra primeiro
    audio.setAmbient('snowdin', { fadeMs: 0 });
    await Promise.resolve();
    assert.equal(audio.getActiveTrack(), 'snowdin');
    assert.equal(audio.getTrackSource(), 'external');
    const firstEl = created[created.length - 1];
    assert.equal(firstEl.loop, true);

    // 2. Aparição de personagem (não-looping) assume prioridade e pausa o anterior (sem reprodução dupla)
    audio.pushSceneTrack('blue_appearance', 'dialogue', { fadeMs: 0 });
    await Promise.resolve();
    assert.equal(firstEl.paused, true, 'Trilha anterior deve ser pausada ao iniciar nova');
    assert.equal(audio.getActiveTrack(), 'blue_appearance');
    assert.equal(audio.getActiveLayer(), 'character');
    const appearanceEl = created[created.length - 1];
    assert.equal(appearanceEl.loop, false);

    // 3. Mudança de sala (setAmbient) NÃO pode interromper música de personagem ativa
    audio.setAmbient('town', { fadeMs: 0 });
    await Promise.resolve();
    assert.equal(audio.getActiveTrack(), 'blue_appearance');
    assert.equal(audio.getAmbientTrack(), 'town');

    // 4. Fim de faixa não-looping restaura automaticamente o novo ambiente ('town')
    appearanceEl.onended?.();
    await Promise.resolve();
    assert.equal(audio.getActiveTrack(), 'town');
    assert.equal(audio.getActiveLayer(), 'ambient');

    // 5. Batalha de chefe sobrepõe diálogo; sair da batalha restaura ambiente
    audio.pushSceneTrack('blue_calm', 'dialogue', { fadeMs: 0 });
    audio.pushSceneTrack('blue_boss', 'battle', { fadeMs: 0 });
    await Promise.resolve();
    assert.equal(audio.getActiveTrack(), 'blue_boss');
    assert.equal(audio.getActiveLayer(), 'boss');
    audio.clearSceneTrack('battle', { fadeMs: 0 });
    audio.clearSceneTrack('dialogue', { fadeMs: 0 });
    await Promise.resolve();
    assert.equal(audio.getActiveTrack(), 'town');

    // 6. Mute / unmute e persistência
    audio.toggleMute();
    assert.equal(audio.isMuted(), true);
    assert.equal(audio.getTrackSource(), 'none');
    audio.toggleMute();
    await Promise.resolve();
    assert.equal(audio.isMuted(), false);
    assert.equal(audio.getActiveTrack(), 'town');

    // 7. Fallback seguro quando arquivos externos falham (sem crash)
    audio.clearMissingCache();
    shouldReject = true;
    audio.playMusic('ruins', { fadeMs: 0, forceRestart: true });
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(audio.getActiveTrack(), 'ruins');
    assert.equal(audio.getTrackSource(), 'fallback_synth');

    audio.playMusic('none');
    assert.equal(audio.getActiveTrack(), 'none');
  } finally {
    audio.playMusic('none');
    audio.clearMissingCache();
    (globalThis as { window?: unknown }).window = prevWindow;
    (globalThis as { Audio?: unknown }).Audio = prevAudio;
    (globalThis as { localStorage?: unknown }).localStorage = prevStorage;
  }
});

test('Preservação absoluta dos arquivos críticos de Blue Genocida', () => {
  assert.equal(
    sha256('src/game/blueBattle.ts'),
    '81b6450f1eae66f98dd7cdf493eb6c750cb04fe0827d1a1cb750523ea0b45708',
    'blueBattle.ts NÃO pode mudar'
  );
  assert.equal(
    sha256('src/game/blueFairness.test.ts'),
    '8c175e3d2fe34954fac9b400d1c537c17f4601e385605792eae5e0d795829e10',
    'blueFairness.test.ts NÃO pode mudar'
  );
  assert.equal(
    sha256('src/game/data/newHomeDialogues.ts'),
    '5414ca0caf7646c32419832b3e517881db808926e341f14f0e47509660ab270c',
    'newHomeDialogues.ts NÃO pode mudar'
  );
  assert.equal(
    sha256('src/game/arsenal.ts'),
    'b7b9e78c5f99767b080ebea3c6978f4cc845887f1168418675012eeb75322811',
    'arsenal.ts NÃO pode mudar'
  );
  assert.equal(
    sha256('src/game/difficulty.ts'),
    '73a1341b8f97c88bb9b36523096569bd5d7a3646c1182bfa98c40522cfaf2376',
    'difficulty.ts NÃO pode mudar'
  );
});
