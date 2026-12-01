import { sdk } from '../game/sdk';

export interface AudioPrefs {
  musicOn: boolean;
  sfxOn: boolean;
  /** 0, 0.25, 0.5, 0.75, or 1.0 (Match Quake 5-stop fader convention) */
  musicVolume: number;
}

const AUDIO_PREFS_KEY = 'bbb_audio_prefs_v1';

/**
 * Zero-dependency Web Audio synthesizer + lazy-loaded 64k Opus / 80k MP3 BGM.
 * Follows the SnappyFoxGames Match Quake channel-split convention:
 * independent MUSIC toggle + 5-stop volume fader + independent SFX toggle + platform mute override.
 */
export class SoundFX {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private bgmModeScale = 0.24;
  private adPaused = false;
  private matchPaused = false;
  private platformMuted = false;
  private lastBounceAt = 0;
  private explosionNoiseBuffer: AudioBuffer | null = null;
  public prefs: AudioPrefs;

  constructor() {
    this.prefs = this.loadPrefs();
    this.platformMuted = sdk.isPlatformAudioMuted();
    sdk.onPlatformMuteChange((m) => this.setPlatformMuted(m));

    // Poki & CrazyGames QA requirement: silence ALL audio when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.bgm?.pause();
        this.ctx?.suspend().catch(() => {});
      } else {
        this.syncAudioState();
      }
    });
  }

  private loadPrefs(): AudioPrefs {
    const raw = sdk.readStorage(AUDIO_PREFS_KEY);
    if (raw) {
      try {
        const p = JSON.parse(raw) as Partial<AudioPrefs>;
        return {
          musicOn: p.musicOn !== false,
          sfxOn: p.sfxOn !== false,
          musicVolume: typeof p.musicVolume === 'number' ? Math.max(0, Math.min(1, p.musicVolume)) : 0.75,
        };
      } catch {
        // fallback
      }
    }
    return { musicOn: true, sfxOn: true, musicVolume: 0.75 };
  }

  private savePrefs(): void {
    sdk.writeStorage(AUDIO_PREFS_KEY, JSON.stringify(this.prefs));
  }

  private get effectiveMusicOn(): boolean {
    return this.prefs.musicOn && this.prefs.musicVolume > 0 && !this.platformMuted && !this.adPaused && !this.matchPaused && !document.hidden;
  }

  private get effectiveSfxOn(): boolean {
    return this.prefs.sfxOn && !this.platformMuted && !this.adPaused && !this.matchPaused && !document.hidden;
  }

  private get effectiveBgmVolume(): number {
    return Math.max(0, Math.min(1, this.bgmModeScale * this.prefs.musicVolume));
  }

  private syncAudioState(): void {
    if (this.effectiveSfxOn) {
      this.ctx?.resume().catch(() => {});
    } else {
      this.ctx?.suspend().catch(() => {});
    }

    if (this.bgm) {
      if (this.effectiveMusicOn) {
        this.bgm.volume = this.effectiveBgmVolume;
        if (this.bgm.paused) this.bgm.play().catch(() => {});
      } else {
        this.bgm.pause();
      }
    }
  }

  public setPlatformMuted(muted: boolean): void {
    this.platformMuted = muted;
    this.syncAudioState();
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    this.ensureBgmPlaying();
    this.syncAudioState();
  }

  /** Lazy-loads compressed 64k MP3 BGM ONLY after user interaction so initial boot adds 0 KB! */
  public ensureBgmPlaying(): void {
    if (!this.effectiveMusicOn) return;
    if (!this.bgm) {
      const audio = new Audio('./bgm.mp3');
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = this.effectiveBgmVolume;
      this.bgm = audio;
    }
    this.bgm.volume = this.effectiveBgmVolume;
    if (this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  public setBgmMode(mode: 'menu' | 'play' | 'frenzy'): void {
    this.bgmModeScale = mode === 'frenzy' ? 0.5 : mode === 'play' ? 0.4 : 0.26;
    if (this.bgm && this.effectiveMusicOn) {
      this.bgm.volume = this.effectiveBgmVolume;
    }
  }

  public setAdPaused(paused: boolean): void {
    this.adPaused = paused;
    this.syncAudioState();
  }

  public setMatchPaused(paused: boolean): void {
    this.matchPaused = paused;
    this.syncAudioState();
  }

  public setMusicEnabled(on: boolean): void {
    this.prefs.musicOn = on;
    if (on && this.prefs.musicVolume <= 0) {
      this.prefs.musicVolume = 0.5;
    }
    this.savePrefs();
    if (on) this.ensureBgmPlaying();
    this.syncAudioState();
  }

  public setMusicVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    if (clamped <= 0) {
      this.prefs.musicOn = false;
    } else {
      this.prefs.musicOn = true;
      this.prefs.musicVolume = clamped;
    }
    this.savePrefs();
    if (this.prefs.musicOn) this.ensureBgmPlaying();
    this.syncAudioState();
  }

  public setSfxEnabled(on: boolean): void {
    this.prefs.sfxOn = on;
    this.savePrefs();
    this.syncAudioState();
  }

  private ready(): AudioContext | null {
    if (!this.effectiveSfxOn || !this.ctx) return null;
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
      return null;
    }
    return this.ctx;
  }

  /** Hollow blow-molded plastic ball clack */
  public playPlasticClack(intensity = 0.6): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastBounceAt < 0.035) return;
    this.lastBounceAt = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 260 + Math.random() * 140;
    osc.frequency.setValueAtTime(baseFreq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.055);

    const vol = Math.min(0.16, 0.04 + intensity * 0.11);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Bouncy launch "boing" */
  public playBoing(isDiagonal = false, isBomb = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isBomb ? 'sawtooth' : 'sine';
    const startF = isBomb ? 150 : isDiagonal ? 260 : 210;
    const endF = isBomb ? 320 : isDiagonal ? 640 : 480;

    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.14);

    gain.gain.setValueAtTime(isBomb ? 0.12 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Ascending streak pop chime (pitch climbs with streak!) */
  public playScorePop(streak: number, isGolden = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Pentatonic pitch climb
    const semis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const idx = Math.min(semis.length - 1, Math.max(0, streak - 1));
    const freq = 440 * Math.pow(2, semis[idx] / 12);

    const notes = isGolden ? [freq, freq * 1.25, freq * 1.5] : [freq, freq * 1.5];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isGolden ? 'triangle' : 'sine';
      const t0 = now + i * 0.045;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(isGolden ? 0.18 : 0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (isGolden ? 0.3 : 0.18));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + (isGolden ? 0.32 : 0.2));
    });
  }

  /** Bomb explosion boom */
  public playExplosion(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.38);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);

    // Filtered noise burst (reuse pre-generated buffer to avoid main-thread GC spikes on iOS Safari)
    if (!this.explosionNoiseBuffer || this.explosionNoiseBuffer.sampleRate !== ctx.sampleRate) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.32);
      const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      this.explosionNoiseBuffer = buf;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = this.explosionNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Chunky mechanical gym-timer click (Caroline Girvan style!) for 3-2-1 countdowns */
  public playChunkyClick(pitchMult = 1.0): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp woody/mechanical click transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(180 * pitchMult, now + 0.045);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    // Punchy low thump underneath for chunkiness
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(190 * pitchMult, now);
    thump.frequency.exponentialRampToValueAtTime(65, now + 0.075);
    tGain.gain.setValueAtTime(0.25, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.09);
  }

  /** Dramatic TIME'S UP! buzzer horn */
  public playTimesUp(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (const freq of [220, 277.18, 329.63]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, now + 0.55);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.62);
    }
  }

  /** Crisp coin / unlock / rank-up chime */
  public playCoinChime(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.15, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  /** Gladiators intro / FREE FOR ALL stinger */
  public playBannerStinger(kind: 'ready' | 'brawl' | 'ffa' | 'countdown'): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const seq =
      kind === 'ready'
        ? [330, 440]
        : kind === 'brawl'
          ? [440, 554.37, 659.25, 880]
          : kind === 'ffa'
            ? [523.25, 659.25, 783.99, 1046.5]
            : [660];

    seq.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'countdown' ? 'sine' : 'triangle';
      const t0 = now + i * 0.06;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(kind === 'countdown' ? 0.14 : 0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (kind === 'countdown' ? 0.12 : 0.28));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }
}
