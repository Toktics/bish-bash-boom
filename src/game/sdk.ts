/**
 * Platform SDK adapter. The public demo needs no portal SDK or account.
 * Safely wraps localStorage in try/catch for Poki incognito compliance,
 * handles gameplayStart/gameplayStop, shareable invite URLs, and rewarded ad hooks.
 */

declare global {
  interface Window {
    PokiSDK?: {
      init?: () => Promise<void>;
      gameLoadingFinished?: () => void;
      gameplayStart?: () => void;
      gameplayStop?: () => void;
      rewardedBreak?: (onStart?: () => void) => Promise<boolean>;
      commercialBreak?: (onStart?: () => void) => Promise<void>;
      shareableURL?: (params: Record<string, string>) => Promise<string>;
      getURLParam?: (name: string) => string | null;
    };
    CrazyGames?: {
      SDK?: {
        init?: () => Promise<void>;
        game?: {
          gameplayStart?: () => void;
          gameplayStop?: () => void;
          happytime?: () => void;
          inviteLink?: (params: Record<string, string>) => string;
          settings?: { muteAudio?: boolean; disableChat?: boolean };
          loadingStart?: () => void;
          loadingStop?: () => void;
          isInstantMultiplayer?: boolean;
          getInviteParam?: (name: string) => string | null;
          updateRoom?: (room: { roomId: string; isJoinable: boolean; inviteParams: Record<string, string> }) => void;
          leftRoom?: () => void;
          addJoinRoomListener?: (cb: (params: Record<string, string>) => void) => void;
          addSettingsChangeListener?: (cb: (settings: { muteAudio?: boolean }) => void) => void;
        };
        ad?: {
          requestAd?: (
            type: 'rewarded' | 'midgame',
            callbacks: { adFinished?: () => void; adError?: () => void }
          ) => void;
        };
      };
    };
  }
}

export class PlatformSDK {
  private gameplayActive = false;
  private loadingFinishedSent = false;
  private loadingFinishedNotified = false;
  private initPromise: Promise<void> | null = null;
  private ready = false;
  public isAdActive = false;
  private muteListeners: ((muted: boolean) => void)[] = [];
  private joinListeners: ((code: string) => void)[] = [];
  private pendingRoom: { code: string | null; joinable: boolean } | null = null;

  constructor(private platform: string = import.meta.env.VITE_PLATFORM || 'demo') {}

  private get pSdk() {
    if (import.meta.env.VITE_PLATFORM === 'crazygames') return undefined;
    return this.platform === 'poki' && this.ready ? window.PokiSDK : undefined;
  }
  private get cSdk() {
    if (import.meta.env.VITE_PLATFORM === 'poki') return undefined;
    return this.platform === 'crazygames' && this.ready ? window.CrazyGames?.SDK : undefined;
  }
  public get canShowRewardedAd(): boolean { return !!(this.pSdk?.rewardedBreak || this.cSdk?.ad?.requestAd); }

  private async timeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: number | undefined;
    try {
      return await Promise.race([promise, new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('Platform timeout')), ms);
      })]);
    } finally { if (timer !== undefined) window.clearTimeout(timer); }
  }

  private async loadScript(src: string): Promise<void> {
    await this.timeout(new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Platform unavailable'));
      document.head.appendChild(script);
    }), 2500);
  }

  /**
   * Poki SDK v2 mandatory async init with fail-safe timeout so offline/adblock builds still boot cleanly.
   */
  public init(): Promise<void> {
    this.initPromise ??= this.initialize();
    return this.initPromise;
  }

  private async initialize(): Promise<void> {
    try {
      if (import.meta.env.VITE_PLATFORM !== 'crazygames' && this.platform === 'poki') {
        if (!window.PokiSDK) await this.loadScript('https://game-cdn.poki.com/scripts/v2/poki-sdk.js');
        if (!window.PokiSDK?.init) return;
        await this.timeout(window.PokiSDK.init(), 2500);
      } else if (import.meta.env.VITE_PLATFORM !== 'poki' && this.platform === 'crazygames') {
        if (!window.CrazyGames?.SDK) await this.loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js');
        if (!window.CrazyGames?.SDK?.init) return;
        await this.timeout(window.CrazyGames.SDK.init(), 2500);
      } else return;
      this.ready = true;
      this.cSdk?.game?.loadingStart?.();
      this.notifyLoadingFinished();
      if (this.gameplayActive) {
        this.gameplayActive = false;
        this.gameplayStart();
      }
      this.cSdk?.game?.addSettingsChangeListener?.(settings => {
        for (const cb of this.muteListeners) cb(settings.muteAudio === true);
      });
      this.cSdk?.game?.addJoinRoomListener?.(params => {
        if (params.room) for (const cb of this.joinListeners) cb(params.room);
      });
      for (const cb of this.muteListeners) cb(this.isPlatformAudioMuted());
    } catch { /* An unavailable portal must never prevent demo gameplay. */ }
  }

  public gameLoadingFinished(): void {
    if (this.loadingFinishedSent) return;
    this.loadingFinishedSent = true;
    this.notifyLoadingFinished();
  }

  private notifyLoadingFinished(): void {
    if (!this.ready || !this.loadingFinishedSent || this.loadingFinishedNotified) return;
    this.loadingFinishedNotified = true;
    try {
      this.pSdk?.gameLoadingFinished?.();
      this.cSdk?.game?.loadingStop?.();
    } catch {
      // Safe local fallback
    }
  }

  public gameplayStart(): void {
    if (this.gameplayActive || this.isAdActive) return;
    this.gameplayActive = true;
    try {
      this.pSdk?.gameplayStart?.();
      this.cSdk?.game?.gameplayStart?.();
    } catch {
      // Safe local fallback
    }
  }

  public gameplayStop(): void {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    try {
      this.pSdk?.gameplayStop?.();
      this.cSdk?.game?.gameplayStop?.();
    } catch {
      // Safe local fallback
    }
  }

  public happytime(): void {
    if (this.isAdActive) return;
    try {
      this.cSdk?.game?.happytime?.();
    } catch {
      // Safe local fallback
    }
  }

  public isPlatformAudioMuted(): boolean {
    try {
      if (new URLSearchParams(window.location.search).get('muteAudio') === 'true') {
        return true;
      }
      return this.cSdk?.game?.settings?.muteAudio === true;
    } catch {
      return false;
    }
  }

  public onPlatformMuteChange(cb: (muted: boolean) => void): void {
    this.muteListeners.push(cb);
    if (this.ready) cb(this.isPlatformAudioMuted());
  }

  public onJoinRoom(cb: (code: string) => void): void { this.joinListeners.push(cb); }

  public isInstantMultiplayer(): boolean { return this.cSdk?.game?.isInstantMultiplayer === true; }

  public updateRoom(code: string | null, joinable: boolean): void {
    if (this.isAdActive) { this.pendingRoom = { code, joinable }; return; }
    try {
      if (code) this.cSdk?.game?.updateRoom?.({ roomId: code, isJoinable: joinable, inviteParams: { room: code } });
      else this.cSdk?.game?.leftRoom?.();
    } catch { /* platform may be unavailable */ }
  }

  public async commercialBreak(): Promise<void> {
    await this.requestAd(false);
  }

  public async requestRewardedAd(): Promise<boolean> {
    return this.requestAd(true);
  }

  private async requestAd(rewarded: boolean): Promise<boolean> {
    if (this.isAdActive) return false;
    this.gameplayStop();
    this.isAdActive = true;
    try {
      if (rewarded && this.pSdk?.rewardedBreak) return await this.timeout(this.pSdk.rewardedBreak(), 120000) === true;
      if (!rewarded && this.pSdk?.commercialBreak) {
        await this.timeout(this.pSdk.commercialBreak(), 120000);
        return false;
      }
      if (this.cSdk?.ad?.requestAd) {
        return await this.timeout(new Promise<boolean>(resolve => {
          this.cSdk!.ad!.requestAd!(rewarded ? 'rewarded' : 'midgame', {
            adFinished: () => resolve(rewarded), adError: () => resolve(false),
          });
        }), 120000);
      }
    } catch { return false; }
    finally {
      this.isAdActive = false;
      const room = this.pendingRoom;
      this.pendingRoom = null;
      if (room) this.updateRoom(room.code, room.joinable);
    }
    return false;
  }

  public async createInviteUrl(roomCode: string): Promise<string> {
    try {
      if (this.pSdk?.shareableURL) {
        return await this.timeout(this.pSdk.shareableURL({ room: roomCode }), 2500);
      }
      if (this.cSdk?.game?.inviteLink) {
        return this.cSdk.game.inviteLink({ room: roomCode });
      }
    } catch {
      // Fall through to local shareable URL
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('preview');
    url.searchParams.set('room', roomCode);
    return url.toString();
  }

  public getRoomParam(): string | null {
    try {
      const pokiRoom = this.pSdk?.getURLParam?.('room') || this.cSdk?.game?.getInviteParam?.('room');
      if (pokiRoom) return pokiRoom;
      return new URLSearchParams(window.location.search).get('room');
    } catch {
      return null;
    }
  }

  public readStorage(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  public writeStorage(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Incognito / restricted storage safe fallback
    }
  }
}

export const sdk = new PlatformSDK();
