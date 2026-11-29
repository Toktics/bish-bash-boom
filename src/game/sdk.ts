/**
 * Platform SDK Adapter (Poki & CrazyGames ready, zero external dependency).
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
        game?: {
          gameplayStart?: () => void;
          gameplayStop?: () => void;
          happytime?: () => void;
          inviteLink?: (params: Record<string, string>) => string;
          settings?: { muteAudio?: boolean; disableChat?: boolean };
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
  private initStarted = false;

  /**
   * Poki SDK v2 mandatory async init with fail-safe timeout so offline/adblock builds still boot cleanly.
   */
  public async init(): Promise<void> {
    if (this.initStarted) return;
    this.initStarted = true;
    try {
      if (window.PokiSDK?.init) {
        await Promise.race([
          window.PokiSDK.init().catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
        ]);
      }
    } catch {
      // Safe local / ad-blocker fallback
    }
  }

  public gameLoadingFinished(): void {
    if (this.loadingFinishedSent) return;
    this.loadingFinishedSent = true;
    try {
      window.PokiSDK?.gameLoadingFinished?.();
    } catch {
      // Safe local fallback
    }
  }

  public gameplayStart(): void {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    try {
      window.PokiSDK?.gameplayStart?.();
      window.CrazyGames?.SDK?.game?.gameplayStart?.();
    } catch {
      // Safe local fallback
    }
  }

  public gameplayStop(): void {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    try {
      window.PokiSDK?.gameplayStop?.();
      window.CrazyGames?.SDK?.game?.gameplayStop?.();
    } catch {
      // Safe local fallback
    }
  }

  public happytime(): void {
    try {
      window.CrazyGames?.SDK?.game?.happytime?.();
    } catch {
      // Safe local fallback
    }
  }

  public isPlatformAudioMuted(): boolean {
    try {
      if (new URLSearchParams(window.location.search).get('muteAudio') === 'true') {
        return true;
      }
      return window.CrazyGames?.SDK?.game?.settings?.muteAudio === true;
    } catch {
      return false;
    }
  }

  public onPlatformMuteChange(cb: (muted: boolean) => void): void {
    try {
      window.CrazyGames?.SDK?.game?.addSettingsChangeListener?.((s) => {
        cb(s.muteAudio === true);
      });
    } catch {
      // Safe local fallback
    }
  }

  public async commercialBreak(): Promise<void> {
    this.gameplayStop();
    try {
      if (window.PokiSDK?.commercialBreak) {
        await window.PokiSDK.commercialBreak();
        return;
      }
      if (window.CrazyGames?.SDK?.ad?.requestAd) {
        await new Promise<void>((resolve) => {
          window.CrazyGames!.SDK!.ad!.requestAd!('midgame', {
            adFinished: () => resolve(),
            adError: () => resolve(),
          });
        });
      }
    } catch {
      // Safe local/ad-blocker fallback
    }
  }

  public async requestRewardedAd(): Promise<boolean> {
    this.gameplayStop();
    try {
      if (window.PokiSDK?.rewardedBreak) {
        return await window.PokiSDK.rewardedBreak();
      }
      if (window.CrazyGames?.SDK?.ad?.requestAd) {
        return await new Promise<boolean>((resolve) => {
          window.CrazyGames!.SDK!.ad!.requestAd!('rewarded', {
            adFinished: () => resolve(true),
            adError: () => resolve(false),
          });
        });
      }
    } catch {
      return false;
    }
    // Local prototype preview: simulate instant rewarded claim
    return true;
  }

  public async createInviteUrl(roomCode: string): Promise<string> {
    try {
      if (window.PokiSDK?.shareableURL) {
        return await window.PokiSDK.shareableURL({ room: roomCode });
      }
      if (window.CrazyGames?.SDK?.game?.inviteLink) {
        return window.CrazyGames.SDK.game.inviteLink({ room: roomCode });
      }
    } catch {
      // Fall through to local shareable URL
    }
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomCode);
    return url.toString();
  }

  public getRoomParam(): string | null {
    try {
      const pokiRoom = window.PokiSDK?.getURLParam?.('room');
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
