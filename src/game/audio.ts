import {
  LegacyMusicTrack,
  MUSIC_MANIFEST,
  MUSIC_PRIORITY,
  MusicLayerName,
  MusicTrack,
} from './musicManifest';
import { SpeakerVoice } from './types';

export type { MusicTrack };

export type AudioPlaybackSource = 'external' | 'fallback_synth' | 'none';

export interface PlayMusicOptions {
  fadeMs?: number;
  forceRestart?: boolean;
  layer?: MusicLayerName;
  basePath?: string;
}

interface ActiveLayerEntry {
  source: string;
  track: MusicTrack;
  layer: MusicLayerName;
  priority: number;
  fadeMs?: number;
}

const AUDIO_PREFS_KEY = 'shatteredtale_audio_prefs_v3';
const DEFAULT_MUSIC_VOLUME = 0.7;
const DEFAULT_SFX_VOLUME = 0.85;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function resolveLegacyFallback(track: MusicTrack): LegacyMusicTrack {
  if (track === 'none') return 'none';
  return MUSIC_MANIFEST[track]?.replacesLegacy ?? 'tense';
}

function getTrackLayer(track: MusicTrack, explicit?: MusicLayerName): MusicLayerName {
  if (explicit) return explicit;
  if (track === 'none') return 'ambient';
  return MUSIC_MANIFEST[track]?.layer ?? 'ambient';
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private muted = false;
  private musicVolume = DEFAULT_MUSIC_VOLUME;
  private sfxVolume = DEFAULT_SFX_VOLUME;

  private currentTrack: MusicTrack = 'none';
  private activeLayer: MusicLayerName = 'ambient';
  private playbackSource: AudioPlaybackSource = 'none';
  private ambientTrack: MusicTrack = 'none';
  private sceneLayers = new Map<string, ActiveLayerEntry>();

  private stepTimer: number | null = null;
  private stepIndex = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private musicMaster: GainNode | null = null;

  private htmlAudio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private fadeOutTimer: number | null = null;
  private missingUrls = new Set<string>();
  private externalBasePath = './audio';
  private playToken = 0;

  constructor() {
    this.loadPreferences();
  }

  private loadPreferences(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{
        muted: boolean;
        musicVolume: number;
        sfxVolume: number;
      }>;
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.musicVolume === 'number') this.musicVolume = clamp01(parsed.musicVolume);
      if (typeof parsed.sfxVolume === 'number') this.sfxVolume = clamp01(parsed.sfxVolume);
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  private savePreferences(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          muted: this.muted,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  public setExternalBasePath(basePath: string): void {
    this.externalBasePath = basePath.replace(/\/+$/, '') || './audio';
  }

  public getExternalBasePath(): string {
    return this.externalBasePath;
  }

  public clearMissingCache(): void {
    this.missingUrls.clear();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = clamp01(volume);
    this.savePreferences();
    this.applyCurrentMusicVolume();
  }

  public setSfxVolume(volume: number): void {
    this.sfxVolume = clamp01(volume);
    this.savePreferences();
  }

  public getActiveTrack(): MusicTrack {
    return this.currentTrack;
  }

  public getActiveLayer(): MusicLayerName {
    return this.activeLayer;
  }

  public getTrackSource(): AudioPlaybackSource {
    return this.playbackSource;
  }

  public getAmbientTrack(): MusicTrack {
    return this.ambientTrack;
  }

  public hasSceneLayer(source?: string): boolean {
    if (source) return this.sceneLayers.has(source);
    return this.sceneLayers.size > 0;
  }

  private applyCurrentMusicVolume(): void {
    const effective = this.muted ? 0 : this.musicVolume;
    if (this.htmlAudio) {
      try {
        this.htmlAudio.volume = effective;
      } catch {
        // Ignore restricted audio element errors
      }
    }
    if (this.ctx && this.musicMaster) {
      try {
        const now = this.ctx.currentTime;
        this.musicMaster.gain.cancelScheduledValues(now);
        this.musicMaster.gain.setValueAtTime(Math.max(0.0001, effective), now);
      } catch {
        // Ignore scheduling errors
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || !this.unlocked) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureMusicMaster(ctx: AudioContext): GainNode {
    if (!this.musicMaster) {
      this.musicMaster = ctx.createGain();
      this.musicMaster.gain.setValueAtTime(
        Math.max(0.0001, this.muted ? 0 : this.musicVolume),
        ctx.currentTime
      );
      this.musicMaster.connect(ctx.destination);
    }
    return this.musicMaster;
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.noiseBuffer;
  }

  public unlock(): void {
    if (!this.unlocked) {
      this.unlocked = true;
    }
    this.ensureContext();
    // Se já houver uma trilha selecionada aguardando desbloqueio no mobile/desktop, retoma agora.
    if (!this.muted && this.currentTrack !== 'none' && this.playbackSource === 'none') {
      const desired = this.currentTrack;
      const layer = this.activeLayer;
      this.startTrackInternal(desired, { layer, forceRestart: true, fadeMs: 250 });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.savePreferences();
    if (mute) {
      this.stopAllMusicImmediate();
      this.playbackSource = 'none';
    } else if (this.currentTrack !== 'none') {
      this.startTrackInternal(this.currentTrack, {
        layer: this.activeLayer,
        forceRestart: true,
        fadeMs: 200,
      });
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private clearFadeTimers(): void {
    if (this.fadeTimer !== null) {
      if (typeof window !== 'undefined') window.clearInterval(this.fadeTimer);
      else clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.fadeOutTimer !== null) {
      if (typeof window !== 'undefined') window.clearTimeout(this.fadeOutTimer);
      else clearTimeout(this.fadeOutTimer);
      this.fadeOutTimer = null;
    }
  }

  private stopHtmlAudio(): void {
    if (this.htmlAudio) {
      try {
        this.htmlAudio.onended = null;
        this.htmlAudio.ontimeupdate = null;
        this.htmlAudio.onerror = null;
        this.htmlAudio.pause();
        this.htmlAudio.currentTime = 0;
      } catch {
        // Ignore media teardown errors
      }
      this.htmlAudio = null;
    }
  }

  private stopMusicLoop(): void {
    if (this.stepTimer !== null) {
      if (typeof window !== 'undefined') window.clearInterval(this.stepTimer);
      else clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private stopAllMusicImmediate(): void {
    this.playToken++;
    this.clearFadeTimers();
    this.stopHtmlAudio();
    this.stopMusicLoop();
  }

  public fadeToSilence(durationMs = 350): void {
    this.sceneLayers.clear();
    this.ambientTrack = 'none';
    this.currentTrack = 'none';
    this.activeLayer = 'ambient';
    this.playbackSource = 'none';
    this.playToken++;
    this.clearFadeTimers();

    const ms = Math.max(40, durationMs);
    const activeHtml = this.htmlAudio;
    const startHtmlVol = activeHtml ? activeHtml.volume : 0;

    if (this.ctx && this.musicMaster) {
      try {
        const now = this.ctx.currentTime;
        const g = this.musicMaster.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(0.0001, g.value), now);
        g.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      } catch {
        // Ignore scheduling errors
      }
    }

    if (activeHtml && typeof window !== 'undefined') {
      const steps = 8;
      let step = 0;
      this.fadeTimer = window.setInterval(() => {
        step++;
        const ratio = Math.max(0, 1 - step / steps);
        try {
          activeHtml.volume = clamp01(startHtmlVol * ratio);
        } catch {
          // Ignore
        }
        if (step >= steps) this.clearFadeTimers();
      }, Math.max(16, Math.floor(ms / steps)));
    }

    if (typeof window !== 'undefined') {
      this.fadeOutTimer = window.setTimeout(() => {
        if (this.currentTrack === 'none') {
          this.stopHtmlAudio();
          this.stopMusicLoop();
        }
      }, ms + 20);
    } else {
      this.stopHtmlAudio();
      this.stopMusicLoop();
    }
  }

  // === SISTEMA DE CAMADAS COM PRIORIDADE (V3.0) ===

  private resolveEffectiveLayer(): { track: MusicTrack; layer: MusicLayerName; fadeMs?: number } {
    let best: ActiveLayerEntry | null = null;
    for (const entry of this.sceneLayers.values()) {
      if (!best || entry.priority >= best.priority) {
        best = entry;
      }
    }
    if (best) {
      return { track: best.track, layer: best.layer, fadeMs: best.fadeMs };
    }
    return { track: this.ambientTrack, layer: 'ambient' };
  }

  private applyEffectiveLayer(options?: PlayMusicOptions): void {
    const resolved = this.resolveEffectiveLayer();
    if (resolved.track === 'none') {
      this.sceneLayers.size === 0 && (this.ambientTrack = 'none');
      this.stopAllMusicImmediate();
      this.currentTrack = 'none';
      this.activeLayer = 'ambient';
      this.playbackSource = 'none';
      return;
    }
    if (
      !options?.forceRestart &&
      this.currentTrack === resolved.track &&
      this.playbackSource !== 'none'
    ) {
      this.activeLayer = resolved.layer;
      return;
    }
    this.startTrackInternal(resolved.track, {
      ...options,
      layer: resolved.layer,
      fadeMs: options?.fadeMs ?? resolved.fadeMs ?? 380,
    });
  }

  /** Atualiza a trilha ambiente da sala sem interromper cenas/personagens/batalhas ativas. */
  public setAmbient(track: MusicTrack, options?: PlayMusicOptions): void {
    this.ambientTrack = track;
    if (this.sceneLayers.size > 0) {
      // Uma camada de prioridade maior (personagem/cutscene/batalha/chefe/final) continua tocando.
      return;
    }
    this.applyEffectiveLayer(options);
  }

  /** Ativa uma trilha em uma camada de cena (diálogo, personagem, cutscene, batalha, chefe, pausa). */
  public pushSceneTrack(
    track: MusicTrack,
    source: string,
    options?: PlayMusicOptions
  ): void {
    if (track === 'none') {
      this.clearSceneTrack(source, options);
      return;
    }
    const layer = getTrackLayer(track, options?.layer);
    this.sceneLayers.set(source, {
      source,
      track,
      layer,
      priority: MUSIC_PRIORITY[layer],
      fadeMs: options?.fadeMs,
    });
    this.applyEffectiveLayer(options);
  }

  /** Remove uma camada de cena e restaura suavemente a trilha subjacente (ex.: ambiente da sala). */
  public clearSceneTrack(source: string, options?: PlayMusicOptions): void {
    if (!this.sceneLayers.has(source)) return;
    this.sceneLayers.delete(source);
    this.applyEffectiveLayer(options);
  }

  public clearAllSceneLayers(options?: PlayMusicOptions): void {
    this.sceneLayers.clear();
    this.applyEffectiveLayer(options);
  }

  /** API compatível com V2.3 — gerencia trilha direta ou silêncio completo. */
  public playMusic(track: MusicTrack, options?: PlayMusicOptions): void {
    if (track === 'none') {
      this.sceneLayers.clear();
      this.ambientTrack = 'none';
      this.currentTrack = 'none';
      this.activeLayer = 'ambient';
      this.playbackSource = 'none';
      this.stopAllMusicImmediate();
      return;
    }
    const layer = getTrackLayer(track, options?.layer);
    if (layer === 'ambient') {
      this.ambientTrack = track;
      this.applyEffectiveLayer(options);
      return;
    }
    // Camadas explícitas via playMusic usam a chave 'direct' para não vazar entre modos.
    this.sceneLayers.set('direct', {
      source: 'direct',
      track,
      layer,
      priority: MUSIC_PRIORITY[layer],
      fadeMs: options?.fadeMs,
    });
    this.applyEffectiveLayer(options);
  }

  private getCandidateUrls(track: Exclude<MusicTrack, 'none'>, basePath?: string): string[] {
    const def = MUSIC_MANIFEST[track];
    if (!def) return [];
    const root = (basePath ?? this.externalBasePath).replace(/\/+$/, '');
    return [`${root}/${def.altFilename}`, `${root}/${def.filename}`];
  }

  private startTrackInternal(track: MusicTrack, options?: PlayMusicOptions): void {
    this.stopAllMusicImmediate();
    const token = this.playToken;

    this.currentTrack = track;
    this.activeLayer = getTrackLayer(track, options?.layer);
    if (track === 'none' || this.muted) {
      this.playbackSource = 'none';
      return;
    }

    if (typeof window === 'undefined') {
      this.playbackSource = 'none';
      return;
    }

    // Tenta carregar faixa real externa (.ogg / .mp3). Se indisponível, cai no sintetizador legado com segurança.
    const candidates = this.getCandidateUrls(track, options?.basePath).filter(
      (url) => !this.missingUrls.has(url)
    );
    if (candidates.length > 0 && typeof Audio !== 'undefined') {
      this.tryPlayExternalChain(track, candidates, 0, token, options?.fadeMs ?? 380);
      return;
    }

    this.startLegacyFallbackSynth(track);
  }

  private tryPlayExternalChain(
    track: Exclude<MusicTrack, 'none'>,
    urls: string[],
    index: number,
    token: number,
    fadeMs: number
  ): void {
    if (token !== this.playToken || this.muted || this.currentTrack !== track) return;
    if (index >= urls.length) {
      this.startLegacyFallbackSynth(track);
      return;
    }

    const url = urls[index];
    const def = MUSIC_MANIFEST[track];
    let el: HTMLAudioElement;
    try {
      el = new Audio(url);
    } catch {
      this.missingUrls.add(url);
      this.tryPlayExternalChain(track, urls, index + 1, token, fadeMs);
      return;
    }

    el.preload = 'auto';
    el.loop = Boolean(def?.loop);
    el.volume = 0;

    let settled = false;
    const failAndNext = () => {
      if (settled) return;
      settled = true;
      this.missingUrls.add(url);
      try {
        el.onended = null;
        el.ontimeupdate = null;
        el.onerror = null;
        el.pause();
      } catch {
        // Ignore
      }
      if (this.htmlAudio === el) this.htmlAudio = null;
      this.tryPlayExternalChain(track, urls, index + 1, token, fadeMs);
    };

    el.onerror = failAndNext;

    if (def?.loop && (def.loopStart || def.loopEnd)) {
      el.ontimeupdate = () => {
        if (this.htmlAudio !== el) return;
        const end = def.loopEnd ?? (Number.isFinite(el.duration) && el.duration > 0 ? el.duration - 0.05 : 0);
        if (end > 0 && el.currentTime >= end) {
          el.currentTime = Math.max(0, def.loopStart ?? 0);
        }
      };
    }

    el.onended = () => {
      if (this.htmlAudio !== el) return;
      if (def?.loop) {
        el.currentTime = Math.max(0, def.loopStart ?? 0);
        el.play().catch(() => {});
      } else {
        // Faixa não-looping (ex.: entrada de personagem) terminou: volta suavemente para a trilha anterior.
        this.htmlAudio = null;
        this.playbackSource = 'none';
        if (this.sceneLayers.has('dialogue')) {
          this.clearSceneTrack('dialogue', { fadeMs: 320 });
        }
      }
    };

    this.htmlAudio = el;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (token !== this.playToken || this.muted || this.currentTrack !== track) {
            try {
              el.pause();
              el.currentTime = 0;
            } catch {
              // Ignore
            }
            return;
          }
          settled = true;
          this.playbackSource = 'external';
          this.fadeInHtmlAudio(el, fadeMs);
        })
        .catch(() => {
          failAndNext();
        });
    } else {
      settled = true;
      this.playbackSource = 'external';
      this.fadeInHtmlAudio(el, fadeMs);
    }
  }

  private fadeInHtmlAudio(el: HTMLAudioElement, fadeMs: number): void {
    const target = this.muted ? 0 : this.musicVolume;
    if (fadeMs <= 40 || typeof window === 'undefined') {
      el.volume = target;
      return;
    }
    this.clearFadeTimers();
    const steps = 10;
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      if (this.htmlAudio !== el) {
        this.clearFadeTimers();
        return;
      }
      step++;
      const currentTarget = this.muted ? 0 : this.musicVolume;
      try {
        el.volume = clamp01(currentTarget * (step / steps));
      } catch {
        // Ignore
      }
      if (step >= steps) this.clearFadeTimers();
    }, Math.max(16, Math.floor(fadeMs / steps)));
  }

  // === EFEITOS SONOROS (controlados por sfxVolume) ===

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.05,
    slideTo?: number,
    isMusic = false
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const scale = isMusic ? this.musicVolume : this.sfxVolume;
    if (scale <= 0.001) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(Math.max(0.0002, volume * scale), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(isMusic ? this.ensureMusicMaster(ctx) : ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }

  private playPolyVoice(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    cutoffHz: number,
    attack = 0.012,
    detune = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || freq <= 0 || this.musicVolume <= 0.001) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (detune !== 0) osc.detune.setValueAtTime(detune, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, now);
      filter.Q.setValueAtTime(1.1, now);
      const peak = Math.max(0.0002, volume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + Math.min(attack, duration * 0.35));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ensureMusicMaster(ctx));
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }

  private playKick(volume: number): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || this.musicVolume <= 0.001) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(this.ensureMusicMaster(ctx));
      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      // Ignore
    }
  }

  private playHat(volume: number, length = 0.04): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || this.musicVolume <= 0.001) return;
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.ensureNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5200, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ensureMusicMaster(ctx));
      src.start(now);
      src.stop(now + length + 0.01);
    } catch {
      // Ignore
    }
  }

  public playVoiceBlip(voice: SpeakerVoice = 'narrator'): void {
    if (this.muted || this.sfxVolume <= 0.001) return;
    switch (voice) {
      case 'toriel':
        this.playTone(240 + Math.random() * 25, 0.045, 'triangle', 0.055);
        break;
      case 'flowey':
        this.playTone(540 + Math.random() * 80, 0.038, 'square', 0.035);
        break;
      case 'chara':
        this.playTone(170 + Math.random() * 18, 0.04, 'sawtooth', 0.025);
        break;
      case 'napstablook':
        this.playTone(300 + Math.random() * 20, 0.06, 'sine', 0.045);
        break;
      case 'monster':
        this.playTone(380 + Math.random() * 60, 0.04, 'square', 0.035);
        break;
      case 'blue':
        this.playTone(135 + Math.random() * 14, 0.045, 'triangle', 0.055);
        break;
      case 'zack':
        this.playTone(490 + Math.random() * 45, 0.04, 'square', 0.045);
        break;
      case 'grillby':
        this.playTone(210 + Math.random() * 40, 0.05, 'sine', 0.028);
        break;
      case 'dog':
        this.playTone(340 + Math.random() * 70, 0.035, 'sawtooth', 0.032);
        break;
      case 'undyne':
        this.playTone(260 + Math.random() * 55, 0.042, 'sawtooth', 0.045);
        break;
      case 'kid':
        this.playTone(580 + Math.random() * 50, 0.035, 'triangle', 0.048);
        break;
      case 'gaster':
        this.playTone(95 + Math.random() * 60, 0.055, 'sine', 0.04, 70);
        break;
      case 'alphys':
        this.playTone(560 + Math.random() * 90, 0.032, 'square', 0.03);
        break;
      case 'mettaton':
        this.playTone(310 + Math.random() * 140, 0.045, 'sawtooth', 0.038);
        break;
      case 'muffet':
        this.playTone(680 + Math.random() * 75, 0.035, 'triangle', 0.045);
        break;
      case 'guard':
        this.playTone(230 + Math.random() * 45, 0.045, 'square', 0.036);
        break;
      case 'asgore':
        this.playTone(125 + Math.random() * 20, 0.055, 'triangle', 0.06);
        break;
      case 'asriel':
        this.playTone(460 + Math.random() * 60, 0.042, 'triangle', 0.048);
        break;
      case 'amalgamate':
        this.playTone(90 + Math.random() * 140, 0.05, 'sawtooth', 0.03, 55);
        break;
      case 'mylady':
        this.playTone(345 + Math.random() * 45, 0.042, 'triangle', 0.048);
        break;
      default:
        this.playTone(420 + Math.random() * 30, 0.03, 'square', 0.025);
        break;
    }
  }

  public playMoveCursor(): void {
    this.playTone(620, 0.035, 'square', 0.035);
  }

  public playConfirm(): void {
    this.playTone(760, 0.05, 'square', 0.045, 920);
  }

  public playCancel(): void {
    this.playTone(380, 0.05, 'square', 0.035, 260);
  }

  public playSave(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.12, 'triangle', 0.06), i * 65);
    });
  }

  public playHeal(): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.11, 'sine', 0.06), i * 55);
    });
  }

  public playHurt(): void {
    this.playTone(180, 0.16, 'sawtooth', 0.08, 65);
  }

  public playAttackSlash(): void {
    this.playTone(900, 0.14, 'sawtooth', 0.07, 140);
  }

  public playEnemyHit(): void {
    this.playTone(140, 0.18, 'square', 0.08, 55);
  }

  public playSpare(): void {
    this.playTone(587.33, 0.1, 'triangle', 0.05);
    setTimeout(() => this.playTone(880, 0.18, 'triangle', 0.05), 80);
  }

  public playPuzzleClick(): void {
    this.playTone(460, 0.06, 'square', 0.05, 680);
  }

  public playEncounterAlert(): void {
    this.playTone(740, 0.07, 'square', 0.06);
    setTimeout(() => this.playTone(987, 0.09, 'square', 0.06), 75);
  }

  public playGlitch(): void {
    this.playTone(120 + Math.random() * 400, 0.08, 'sawtooth', 0.05, 70);
  }

  public playBlueDash(): void {
    this.playTone(320, 0.12, 'sine', 0.055, 620);
  }

  public playMagicSpawn(): void {
    this.playTone(580, 0.07, 'triangle', 0.04, 880);
  }

  public playBlueBlaster(): void {
    this.playTone(195, 0.25, 'sawtooth', 0.065, 52);
    this.playTone(98, 0.22, 'square', 0.035, 38);
  }

  public playBlueSlam(): void {
    this.playTone(96, 0.2, 'sawtooth', 0.09, 38);
  }

  // === FALLBACK LEGADO (usado somente quando o arquivo externo .ogg/.mp3 não estiver presente) ===

  private startLegacyFallbackSynth(requestedTrack: Exclude<MusicTrack, 'none'>): void {
    const track = resolveLegacyFallback(requestedTrack);
    if (track === 'none' || this.muted || typeof window === 'undefined') {
      this.playbackSource = 'none';
      return;
    }

    this.playbackSource = 'fallback_synth';
    this.stepIndex = 0;

    // Restaura ganho mestre respeitando musicVolume atual
    if (this.ctx && this.musicMaster) {
      try {
        const now = this.ctx.currentTime;
        this.musicMaster.gain.cancelScheduledValues(now);
        this.musicMaster.gain.setValueAtTime(Math.max(0.0001, this.musicVolume), now);
      } catch {
        // Ignore
      }
    }

    const patterns: Record<
      Exclude<LegacyMusicTrack, 'none'>,
      { tempoMs: number; notes: number[]; wave: OscillatorType; vol: number }
    > = {
      ruins: {
        tempoMs: 280,
        wave: 'triangle',
        vol: 0.028,
        notes: [329.63, 392.0, 440.0, 493.88, 392.0, 440.0, 329.63, 293.66, 329.63, 392.0, 523.25, 493.88, 440.0, 392.0, 329.63, 0],
      },
      home: {
        tempoMs: 360,
        wave: 'sine',
        vol: 0.032,
        notes: [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23, 261.63, 329.63, 493.88, 392.0, 349.23, 329.63, 293.66, 0],
      },
      tense: {
        tempoMs: 320,
        wave: 'triangle',
        vol: 0.025,
        notes: [220, 0, 233.08, 0, 220, 261.63, 207.65, 0],
      },
      flowey: {
        tempoMs: 200,
        wave: 'square',
        vol: 0.02,
        notes: [523.25, 659.25, 587.33, 659.25, 523.25, 659.25, 783.99, 659.25],
      },
      battle: {
        tempoMs: 165,
        wave: 'square',
        vol: 0.022,
        notes: [329.63, 329.63, 440, 392, 329.63, 293.66, 329.63, 493.88, 440, 392, 349.23, 329.63, 293.66, 261.63, 293.66, 329.63],
      },
      boss: {
        tempoMs: 145,
        wave: 'square',
        vol: 0.024,
        notes: [293.66, 349.23, 440, 587.33, 523.25, 440, 392, 349.23, 293.66, 349.23, 440, 523.25, 493.88, 440, 392, 329.63],
      },
      snowdin: {
        tempoMs: 250,
        wave: 'triangle',
        vol: 0.028,
        notes: [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 587.33, 0, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 0],
      },
      town: {
        tempoMs: 230,
        wave: 'triangle',
        vol: 0.03,
        notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 392.0, 0],
      },
      grillbys: {
        tempoMs: 310,
        wave: 'sine',
        vol: 0.03,
        notes: [293.66, 349.23, 440.0, 523.25, 493.88, 440.0, 349.23, 329.63, 293.66, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23, 0],
      },
      zack: {
        tempoMs: 140,
        wave: 'square',
        vol: 0.022,
        notes: [392.0, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 587.33, 523.25, 493.88, 440.0, 523.25, 659.25, 587.33, 493.88, 440.0],
      },
      waterfall: {
        tempoMs: 300,
        wave: 'sine',
        vol: 0.032,
        notes: [220.0, 261.63, 329.63, 392.0, 329.63, 293.66, 246.94, 0, 220.0, 261.63, 349.23, 440.0, 392.0, 329.63, 261.63, 0],
      },
      undyne: {
        tempoMs: 130,
        wave: 'sawtooth',
        vol: 0.022,
        notes: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 329.63, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88],
      },
      gaster: {
        tempoMs: 260,
        wave: 'triangle',
        vol: 0.026,
        notes: [233.08, 246.94, 293.66, 246.94, 220.0, 233.08, 261.63, 233.08],
      },
      hotland: {
        tempoMs: 195,
        wave: 'triangle',
        vol: 0.028,
        notes: [261.63, 311.13, 392.0, 466.16, 392.0, 349.23, 311.13, 293.66, 261.63, 349.23, 466.16, 523.25, 466.16, 392.0, 349.23, 311.13],
      },
      lab: {
        tempoMs: 220,
        wave: 'square',
        vol: 0.022,
        notes: [392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66, 329.63, 392.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63, 0],
      },
      mettaton: {
        tempoMs: 135,
        wave: 'square',
        vol: 0.024,
        notes: [440.0, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25, 440.0, 587.33, 698.46, 659.25, 587.33, 523.25, 493.88, 523.25],
      },
      muffet: {
        tempoMs: 145,
        wave: 'triangle',
        vol: 0.03,
        notes: [329.63, 392.0, 493.88, 659.25, 622.25, 493.88, 392.0, 329.63, 349.23, 440.0, 523.25, 659.25, 587.33, 493.88, 440.0, 392.0],
      },
      core: {
        tempoMs: 140,
        wave: 'sawtooth',
        vol: 0.02,
        notes: [293.66, 440.0, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 392.0, 329.63],
      },
      date: {
        tempoMs: 240,
        wave: 'sine',
        vol: 0.032,
        notes: [329.63, 392.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0, 349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 0],
      },
      true_lab: {
        tempoMs: 290,
        wave: 'sine',
        vol: 0.026,
        notes: [220.0, 233.08, 0, 196.0, 207.65, 0, 246.94, 185.0],
      },
      new_home: {
        tempoMs: 310,
        wave: 'triangle',
        vol: 0.032,
        notes: [349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 329.63, 293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66, 0],
      },
      judgement: {
        tempoMs: 340,
        wave: 'sine',
        vol: 0.028,
        notes: [261.63, 0, 329.63, 392.0, 0, 349.23, 329.63, 0],
      },
      blue_boss: {
        tempoMs: 120,
        wave: 'square',
        vol: 0.024,
        notes: [293.66, 293.66, 587.33, 440.0, 0, 415.3, 392.0, 349.23, 293.66, 349.23, 392.0, 523.25, 493.88, 440.0, 392.0, 349.23],
      },
      asgore: {
        tempoMs: 145,
        wave: 'sawtooth',
        vol: 0.024,
        notes: [246.94, 293.66, 369.99, 493.88, 440.0, 369.99, 329.63, 293.66, 246.94, 329.63, 392.0, 493.88, 440.0, 392.0, 369.99, 329.63],
      },
      omega_flowey: {
        tempoMs: 115,
        wave: 'sawtooth',
        vol: 0.024,
        notes: [220.0, 440.0, 233.08, 466.16, 246.94, 493.88, 207.65, 523.25, 196.0, 587.33, 185.0, 622.25],
      },
      asriel_hopes: {
        tempoMs: 135,
        wave: 'square',
        vol: 0.025,
        notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88],
      },
      his_theme: {
        tempoMs: 360,
        wave: 'sine',
        vol: 0.036,
        notes: [392.0, 587.33, 523.25, 392.0, 493.88, 523.25, 587.33, 0, 392.0, 587.33, 523.25, 392.0, 493.88, 440.0, 392.0, 0],
      },
      surface_sunset: {
        tempoMs: 320,
        wave: 'triangle',
        vol: 0.032,
        notes: [329.63, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 329.63, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 0],
      },
      credits: {
        tempoMs: 200,
        wave: 'triangle',
        vol: 0.03,
        notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25],
      },
      chara_void: {
        tempoMs: 420,
        wave: 'sine',
        vol: 0.02,
        notes: [130.81, 0, 0, 123.47, 0, 0, 116.54, 0],
      },
    };

    const p = patterns[track];

    // Fallback legado de blue_boss preservado enquanto audio/blue_boss.(ogg|mp3) não é fornecido.
    // Assim que o arquivo externo for adicionado em public/audio/, o motor reproduzirá a composição completa de 5 seções.
    if (track === 'blue_boss') {
      this.stepTimer = window.setInterval(() => {
        if (this.muted) return;
        const freq = p.notes[this.stepIndex % p.notes.length];
        this.stepIndex++;
        if (freq > 0) {
          this.playTone(freq, (p.tempoMs / 1000) * 0.85, p.wave, p.vol, undefined, true);
        }
      }, p.tempoMs);
      return;
    }

    const drumTracks = new Set<LegacyMusicTrack>([
      'battle',
      'boss',
      'zack',
      'undyne',
      'hotland',
      'mettaton',
      'muffet',
      'core',
      'asgore',
      'omega_flowey',
      'asriel_hopes',
      'credits',
    ]);
    const ambientTracks = new Set<LegacyMusicTrack>([
      'home',
      'tense',
      'true_lab',
      'judgement',
      'his_theme',
      'surface_sunset',
      'chara_void',
      'gaster',
      'grillbys',
    ]);
    const intenseTracks = new Set<LegacyMusicTrack>([
      'boss',
      'undyne',
      'core',
      'asgore',
      'omega_flowey',
      'asriel_hopes',
      'mettaton',
      'muffet',
    ]);
    const fissuraCounter: Partial<Record<LegacyMusicTrack, number[]>> = {
      ruins: [0, 493.88, 0, 587.33, 0, 523.25, 0, 493.88],
      snowdin: [0, 587.33, 0, 739.99, 0, 659.25, 0, 587.33],
      waterfall: [0, 329.63, 0, 440.0, 0, 392.0, 0, 329.63],
      hotland: [0, 392.0, 0, 523.25, 0, 466.16, 0, 392.0],
      new_home: [0, 523.25, 0, 659.25, 0, 587.33, 0, 523.25],
      asriel_hopes: [587.33, 0, 783.99, 0, 880.0, 0, 783.99, 0],
    };

    const hasDrums = drumTracks.has(track);
    const isAmbient = ambientTracks.has(track);
    const isIntense = intenseTracks.has(track);
    const leadCutoff = isAmbient ? 1400 : isIntense ? 2400 : 1950;
    const stepSec = p.tempoMs / 1000;
    const counterSeq = fissuraCounter[track];

    this.stepTimer = window.setInterval(() => {
      if (this.muted) return;
      const idx = this.stepIndex;
      const freq = p.notes[idx % p.notes.length];
      this.stepIndex++;

      if (freq > 0) {
        this.playPolyVoice(
          freq,
          stepSec * (isAmbient ? 1.55 : 0.92),
          p.wave,
          p.vol * 0.95,
          leadCutoff,
          isAmbient ? 0.045 : 0.01
        );

        if (isAmbient && idx % 2 === 0) {
          this.playPolyVoice(freq * 1.5, stepSec * 2.1, 'sine', p.vol * 0.28, 1100, 0.08, -4);
        } else if (isIntense && idx % 2 === 0) {
          this.playPolyVoice(freq * 0.5, stepSec * 0.88, 'triangle', p.vol * 0.42, 900, 0.012, 3);
        }
      }

      if (counterSeq && idx % 2 === 1) {
        const cf = counterSeq[Math.floor(idx / 2) % counterSeq.length];
        if (cf > 0) {
          this.playPolyVoice(cf, stepSec * 1.35, 'triangle', p.vol * 0.34, 1750, 0.025, 5);
        }
      }

      if (!isAmbient && idx % 4 === 0) {
        const root = p.notes[idx % p.notes.length] || p.notes[0];
        if (root > 0) {
          this.playPolyVoice(
            root * 0.25 < 55 ? root * 0.5 : root * 0.25,
            stepSec * 2.8,
            'triangle',
            p.vol * 0.72,
            420,
            0.018
          );
        }
      } else if (isAmbient && idx % 8 === 0) {
        const padRoot = p.notes[idx % p.notes.length] || p.notes[0];
        if (padRoot > 0) {
          this.playPolyVoice(padRoot * 0.5, stepSec * 5.2, 'sine', p.vol * 0.45, 520, 0.14);
        }
      }

      if (hasDrums) {
        if (idx % 4 === 0) this.playKick(isIntense ? 0.042 : 0.03);
        if (idx % 2 === 1) this.playHat(isIntense ? 0.014 : 0.009, 0.035);
      }
    }, p.tempoMs);
  }

  public playShyrenChord(
    confidence: number,
    tension: number,
    beatStep: number,
    actId: string
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const baseRoots = [261.63, 293.66, 329.63, 392.0];
    const root = baseRoots[Math.abs(beatStep) % baseRoots.length];
    const isTense = tension > 60 || actId === 'check';
    const notes =
      actId === 'sing' || confidence >= 65
        ? [root, root * 1.25, root * 1.5, root * 2]
        : actId === 'rhythm'
        ? [root * 0.5, root, root * 1.5]
        : isTense
        ? [root, root * 1.189, root * 1.498]
        : [root, root * 1.25, root * 1.5];
    const now = ctx.currentTime;
    const vol = 0.045 * this.sfxVolume;
    notes.forEach((freq, i) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, vol), now + i * 0.055 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.45);
      } catch {
        // Ignore transient oscillator failures
      }
    });
  }
}

export const audio = new SoundEngine();
