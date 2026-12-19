import { SpeakerVoice } from './types';

type MusicTrack =
  | 'none'
  | 'ruins'
  | 'home'
  | 'tense'
  | 'flowey'
  | 'battle'
  | 'boss'
  | 'snowdin'
  | 'town'
  | 'grillbys'
  | 'zack'
  | 'waterfall'
  | 'undyne'
  | 'gaster'
  | 'hotland'
  | 'lab'
  | 'mettaton'
  | 'muffet'
  | 'core'
  | 'date'
  | 'true_lab'
  | 'new_home'
  | 'judgement'
  | 'blue_boss'
  | 'asgore'
  | 'omega_flowey'
  | 'asriel_hopes'
  | 'his_theme'
  | 'surface_sunset'
  | 'credits'
  | 'chara_void';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private muted = false;
  private currentTrack: MusicTrack = 'none';
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private musicMaster: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || !this.unlocked) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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
      this.musicMaster.gain.setValueAtTime(1, ctx.currentTime);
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
    this.unlocked = true;
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopMusicLoop();
    } else if (this.currentTrack !== 'none') {
      const track = this.currentTrack;
      this.currentTrack = 'none';
      this.playMusic(track);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public fadeToSilence(durationMs = 350): void {
    this.currentTrack = 'none';
    const ctx = this.ctx;
    if (!ctx || !this.musicMaster) {
      this.stopMusicLoop();
      return;
    }
    try {
      const now = ctx.currentTime;
      const g = this.musicMaster.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, durationMs / 1000));
    } catch {
      // Ignore scheduling errors
    }
    window.setTimeout(() => {
      if (this.currentTrack === 'none') this.stopMusicLoop();
    }, durationMs);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.05,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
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
    if (!ctx || this.muted || freq <= 0) return;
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
    if (!ctx || this.muted) return;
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
    if (!ctx || this.muted) return;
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
    if (this.muted) return;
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

  private stopMusicLoop(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public playMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.stepTimer !== null) return;
    this.currentTrack = track;
    this.stopMusicLoop();
    if (this.muted || track === 'none' || typeof window === 'undefined') return;

    this.stepIndex = 0;

    // Restaura ganho mestre ao iniciar nova trilha após um fadeToSilence
    if (this.ctx && this.musicMaster) {
      try {
        const now = this.ctx.currentTime;
        this.musicMaster.gain.cancelScheduledValues(now);
        this.musicMaster.gain.setValueAtTime(1, now);
      } catch {
        // Ignore
      }
    }

    // Faixas e assinaturas originais
    const patterns: Record<Exclude<MusicTrack, 'none'>, { tempoMs: number; notes: number[]; wave: OscillatorType; vol: number }> = {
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

    // REGRA ABSOLUTA: a música de Blue Genocida permanece 100% idêntica ao original
    // (monofônica, square crua, sem filtro, sem harmonia, sem baixo, sem bateria).
    if (track === 'blue_boss') {
      this.stepTimer = window.setInterval(() => {
        if (this.muted) return;
        const freq = p.notes[this.stepIndex % p.notes.length];
        this.stepIndex++;
        if (freq > 0) {
          this.playTone(freq, (p.tempoMs / 1000) * 0.85, p.wave, p.vol);
        }
      }, p.tempoMs);
      return;
    }

    const drumTracks = new Set<MusicTrack>([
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
    const ambientTracks = new Set<MusicTrack>([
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
    const intenseTracks = new Set<MusicTrack>([
      'boss',
      'undyne',
      'core',
      'asgore',
      'omega_flowey',
      'asriel_hopes',
      'mettaton',
      'muffet',
    ]);
    // Motivo original "Fissura" (quinta + terça menor sutil em oitava superior) para dar identidade própria a Shatteredtale
    const fissuraCounter: Partial<Record<MusicTrack, number[]>> = {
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
        // Voz principal aquecida com filtro low-pass e envelope suave
        this.playPolyVoice(freq, stepSec * (isAmbient ? 1.55 : 0.92), p.wave, p.vol * 0.95, leadCutoff, isAmbient ? 0.045 : 0.01);

        // Dobra em harmonia sutil (oitava/quinta) para encorpar o arranjo sem saturar
        if (isAmbient && idx % 2 === 0) {
          this.playPolyVoice(freq * 1.5, stepSec * 2.1, 'sine', p.vol * 0.28, 1100, 0.08, -4);
        } else if (isIntense && idx % 2 === 0) {
          this.playPolyVoice(freq * 0.5, stepSec * 0.88, 'triangle', p.vol * 0.42, 900, 0.012, 3);
        }
      }

      // Contramelodia autoral "Fissura" nos mapas centrais
      if (counterSeq && idx % 2 === 1) {
        const cf = counterSeq[Math.floor(idx / 2) % counterSeq.length];
        if (cf > 0) {
          this.playPolyVoice(cf, stepSec * 1.35, 'triangle', p.vol * 0.34, 1750, 0.025, 5);
        }
      }

      // Baixo em pulso nos tempos fortes
      if (!isAmbient && idx % 4 === 0) {
        const root = p.notes[idx % p.notes.length] || p.notes[0];
        if (root > 0) {
          this.playPolyVoice(root * 0.25 < 55 ? root * 0.5 : root * 0.25, stepSec * 2.8, 'triangle', p.vol * 0.72, 420, 0.018);
        }
      } else if (isAmbient && idx % 8 === 0) {
        const padRoot = p.notes[idx % p.notes.length] || p.notes[0];
        if (padRoot > 0) {
          this.playPolyVoice(padRoot * 0.5, stepSec * 5.2, 'sine', p.vol * 0.45, 520, 0.14);
        }
      }

      // Percussão leve apenas em faixas ativas e batalhas
      if (hasDrums) {
        if (idx % 4 === 0) this.playKick(isIntense ? 0.042 : 0.03);
        if (idx % 2 === 1) this.playHat(isIntense ? 0.014 : 0.009, 0.035);
      }
    }, p.tempoMs);
  }
}

export const audio = new SoundEngine();
