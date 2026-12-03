import { EventEmitter } from 'eventemitter3';

/**
 * Cloudflare Workers + Durable Objects WebSocket transport for CrazyGames builds.
 * Drop-in Network-compatible client with ZERO competitor dependencies or URLs.
 */

const SERVER_BASE = (import.meta.env.VITE_MULTIPLAYER_URL || '').replace(/\/+$/, '');

interface LobbySettings {
  public?: boolean;
  maxPlayers?: number;
  codeFormat?: 'default' | 'short';
  codeLength?: number;
}

interface LobbyListEntry {
  code: string;
  public: boolean;
  playerCount: number;
  maxPlayers: number;
  hasPassword: boolean;
  customData?: Record<string, unknown>;
  leader?: string;
  term: number;
  createdAt: string;
  updatedAt: string;
}

class RemotePeer {
  constructor(
    public readonly id: string,
    private sendFn: (channel: string, data: string) => void
  ) {}
  send(channel: string, data: string): void {
    this.sendFn(channel, data);
  }
}

export class Network extends EventEmitter {
  public readonly gameID: string;
  public readonly peers = new Map<string, RemotePeer>();
  public log: (...data: unknown[]) => void = () => {};

  private ws: WebSocket | null = null;
  private _id = '';
  private _leader: string | null = null;
  private _lobby: string | undefined = undefined;
  private _closing = false;

  constructor(gameID: string) {
    super();
    this.gameID = gameID;
    // Emit 'ready' asynchronously once constructed (matching EventEmitter contract)
    queueMicrotask(() => {
      if (this._closing) return;
      if (!SERVER_BASE) {
        this.emit('signalingerror', { type: 'server-error', message: 'Multiplayer server URL not configured' });
        return;
      }
      this.emit('ready');
    });
  }

  get id(): string {
    return this._id;
  }
  get closing(): boolean {
    return this._closing;
  }
  get size(): number {
    return this.peers.size;
  }
  get currentLobby(): string | undefined {
    return this._lobby;
  }
  get currentLeader(): string | null | undefined {
    return this._leader;
  }

  private toWsUrl(code: string, params: Record<string, string>): string {
    const wsBase = SERVER_BASE.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
    const q = new URLSearchParams(params).toString();
    return `${wsBase}/room/${encodeURIComponent(code.toUpperCase())}${q ? `?${q}` : ''}`;
  }

  private connectRoom(code: string, params: Record<string, string>): Promise<LobbyListEntry> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.toWsUrl(code, params));
      this.ws = ws;
      let settled = false;

      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          try { ws.close(); } catch { /* ignore */ }
          reject(new Error('Room connection timeout'));
        }
      }, 7000);

      ws.addEventListener('message', (ev) => {
        if (typeof ev.data !== 'string') return;
        let frame: { sys?: string; id?: string; code?: string; leader?: string | null; peers?: string[]; from?: string; ch?: string; data?: string };
        try {
          frame = JSON.parse(ev.data);
        } catch {
          return;
        }

        if (frame.sys === 'welcome' && !settled) {
          settled = true;
          window.clearTimeout(timer);
          this._id = frame.id || '';
          this._leader = frame.leader ?? this._id;
          this._lobby = (frame.code || code).toUpperCase();
          this.peers.clear();
          for (const pid of frame.peers || []) {
            this.peers.set(pid, new RemotePeer(pid, (ch, data) => this.send(ch, pid, data)));
          }
          const entry: LobbyListEntry = {
            code: this._lobby,
            public: params.public !== '0',
            playerCount: this.peers.size + 1,
            maxPlayers: 4,
            hasPassword: false,
            customData: { bbbProtocol: 2 },
            leader: this._leader || undefined,
            term: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          resolve(entry);
          // Notify listeners of any already-present peers
          for (const peer of this.peers.values()) {
            this.emit('connected', peer);
          }
          return;
        }

        if (frame.sys === 'peer_join' && frame.id) {
          const peer = new RemotePeer(frame.id, (ch, data) => this.send(ch, frame.id!, data));
          this.peers.set(frame.id, peer);
          this.emit('connected', peer);
        } else if (frame.sys === 'peer_leave' && frame.id) {
          const peer = this.peers.get(frame.id);
          if (peer) {
            this.peers.delete(frame.id);
            this.emit('disconnected', peer);
          }
        } else if (frame.sys === 'leader') {
          this._leader = frame.leader ?? null;
          if (this._leader) this.emit('leader', this._leader);
        } else if (frame.sys === 'msg' && frame.from && typeof frame.data === 'string') {
          const peer =
            this.peers.get(frame.from) ??
            new RemotePeer(frame.from, (ch, data) => this.send(ch, frame.from!, data));
          this.emit('message', peer, frame.ch || 'reliable', frame.data);
        }
      });

      ws.addEventListener('error', () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          reject(new Error('Could not connect to room'));
        }
      });

      ws.addEventListener('close', () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          reject(new Error('Room not found or full'));
          return;
        }
        if (!this._closing) {
          const prev = [...this.peers.values()];
          this.peers.clear();
          for (const p of prev) this.emit('disconnected', p);
          this.emit('close', 'socket_closed');
        }
      });
    });
  }

  public async joinOrCreate(settings?: LobbySettings): Promise<LobbyListEntry | undefined> {
    const res = await fetch(`${SERVER_BASE}/matchmake`, { method: 'POST' });
    if (!res.ok) throw new Error('Matchmaking unavailable');
    const { code, created } = (await res.json()) as { code: string; created: boolean };
    return this.connectRoom(code, {
      create: created ? '1' : '0',
      public: settings?.public === false ? '0' : '1',
    });
  }

  public async create(settings?: LobbySettings): Promise<string> {
    const res = await fetch(`${SERVER_BASE}/create`, { method: 'POST' });
    if (!res.ok) throw new Error('Could not create room');
    const { code } = (await res.json()) as { code: string };
    const entry = await this.connectRoom(code, {
      create: '1',
      public: settings?.public === false ? '0' : '1',
    });
    return entry.code;
  }

  public async join(code: string): Promise<LobbyListEntry | undefined> {
    return this.connectRoom(code.trim().toUpperCase(), { strict: '1' });
  }

  public async setLobbySettings(settings: LobbySettings): Promise<true> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ sys: 'settings', public: settings.public }));
    }
    return true;
  }

  public send(channel: string, peerID: string, data: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ sys: 'relay', to: peerID, ch: channel, data }));
    }
  }

  public broadcast(channel: string, data: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ sys: 'relay', to: null, ch: channel, data }));
    }
  }

  public async leave(): Promise<void> {
    this.close('left');
  }

  public close(_reason?: string): void {
    this._closing = true;
    const sock = this.ws;
    this.ws = null;
    this.peers.clear();
    if (sock) {
      try { sock.close(); } catch { /* ignore */ }
    }
  }
}
