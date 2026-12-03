import { Network } from '@poki/netlib';
import type { BallEntity, GameEvent, PitId, RoundPhase } from './types';
import { isNetMessage } from './protocol';

/**
 * Public submission demo namespace. Netlib works independently of the portal SDK.
 * Set VITE_NETLIB_GAME_ID to the assigned ID when onboarding with a publisher.
 */
const NETLIB_GAME_ID = import.meta.env.VITE_NETLIB_GAME_ID || 'b15b45b0-0001-4b88-9a21-5a99f0b00101';

export interface CompactBall {
  id: number;
  k: 'n' | 'g' | 'b' | 'x'; // normal, giant, bomb, golden
  tp: PitId | null;
  p: PitId;
  lx: number;
  lz: number;
  y: number;
  r: number;
  st: 'd' | 'i' | 'f'; // dropping, in_pit, flying
  f?: [PitId, PitId, number, number, number, number, number, number, number]; // from, to, sx, sz, ex, ez, t, dur, arc
  fu: number;
  fm: number;
  ls: PitId | null; // lastSenderPit
  nr: number; // noReturnTimer
  sq: number;
  rx: number;
  rz: number;
}

export interface NetSnapshot {
  t: 'snap';
  phase: RoundPhase;
  time: number;
  diag: boolean;
  players: [number, number, number, number, number][]; // [score, streak, mult, stun, rimRecoil]
  balls: CompactBall[];
}

export type NetMessage =
  | { t: 'hello' }
  | { t: 'roster'; seats: (string | null)[]; status: 'lobby' | 'playing' | 'results'; round: number; paused: boolean }
  | { t: 'start'; seed: number; twistIndex: number; seats: (string | null)[]; round: number }
  | { t: 'launch'; ballId: number; toPit: PitId; round: number }
  | (NetSnapshot & { round: number })
  | { t: 'events'; events: GameEvent[]; round: number }
  | { t: 'pause' | 'ping'; paused: boolean; round: number }
  | { t: 'rematch'; round: number }
  | { t: 'reject'; reason: 'started' | 'full' };

export interface LobbyState {
  status: 'idle' | 'connecting' | 'lobby' | 'playing' | 'results' | 'error';
  roomCode: string | null;
  isHost: boolean;
  myPeerId: string | null;
  mySeat: PitId;
  seats: (string | null)[]; // length 4; null = bot
  countdown: number;
  errorMsg?: string;
}

export interface MultiplayerCallbacks {
  onLobbyChange: (state: LobbyState) => void;
  onMatchStart: (seed: number, twistIndex: number, mySeat: PitId, seats: (string | null)[], isHost: boolean) => void;
  onClientLaunch: (seat: PitId, ballId: number, toPit: PitId) => void;
  onSnapshot: (snap: NetSnapshot) => void;
  onEvents: (events: GameEvent[]) => void;
  onHostDisconnected: () => void;
  onReturnToLobby: () => void;
  onHostPause: (paused: boolean, reason: string) => void;
}

export function packBall(b: BallEntity): CompactBall {
  const k = b.kind === 'normal' ? 'n' : b.kind === 'giant' ? 'g' : b.kind === 'bomb' ? 'b' : 'x';
  const st = b.state === 'dropping' ? 'd' : b.state === 'in_pit' ? 'i' : 'f';
  const out: CompactBall = {
    id: b.id,
    k,
    tp: b.targetPit,
    p: b.pitId,
    lx: Math.round(b.lx * 100) / 100,
    lz: Math.round(b.lz * 100) / 100,
    y: Math.round(b.y * 100) / 100,
    r: b.radius,
    st,
    fu: Math.round(b.fuseRemaining * 100) / 100,
    fm: b.fuseMax,
    ls: b.lastSenderPit,
    nr: Math.round(b.noReturnTimer * 100) / 100,
    sq: Math.round(b.squash * 100) / 100,
    rx: Math.round(b.rotX * 100) / 100,
    rz: Math.round(b.rotZ * 100) / 100,
  };
  if (b.flight) {
    const fl = b.flight;
    out.f = [
      fl.fromPit,
      fl.toPit,
      Math.round(fl.startX * 100) / 100,
      Math.round(fl.startZ * 100) / 100,
      Math.round(fl.endX * 100) / 100,
      Math.round(fl.endZ * 100) / 100,
      Math.round(fl.t * 1000) / 1000,
      fl.duration,
      fl.arcHeight,
    ];
  }
  return out;
}

export function unpackBall(c: CompactBall): BallEntity {
  const kind = c.k === 'n' ? 'normal' : c.k === 'g' ? 'giant' : c.k === 'b' ? 'bomb' : 'golden';
  const state = c.st === 'd' ? 'dropping' : c.st === 'i' ? 'in_pit' : 'flying';
  const ball: BallEntity = {
    id: c.id,
    kind,
    targetPit: c.tp,
    pitId: c.p,
    lx: c.lx,
    lz: c.lz,
    vx: 0,
    vz: 0,
    y: c.y,
    vy: 0,
    radius: c.r,
    mass: kind === 'giant' ? 2.2 : 1,
    state,
    fuseRemaining: c.fu,
    fuseMax: c.fm,
    lastSenderPit: c.ls ?? null,
    noReturnTimer: c.nr ?? 0,
    squash: c.sq,
    rotX: c.rx,
    rotZ: c.rz,
    age: 0,
  };
  if (c.f) {
    ball.flight = {
      fromPit: c.f[0],
      toPit: c.f[1],
      startX: c.f[2],
      startZ: c.f[3],
      endX: c.f[4],
      endZ: c.f[5],
      t: c.f[6],
      duration: c.f[7],
      arcHeight: c.f[8],
      throwerPit: c.f[0],
      isDiagonal: c.f[0] + c.f[1] === 3,
      diagonalsWereOpen: c.f[0] + c.f[1] === 3,
    };
  }
  return ball;
}

export class MultiplayerClient {
  private net: Network | null = null;
  private hostId: string | null = null;
  private connectToken = 0;
  private round = 0;
  private paused = false;
  private watchdog: number | null = null;
  private joinTimer: number | null = null;
  private lastHostAt = 0;
  private rematchPending = false;
  public state: LobbyState = this.emptyState();

  constructor(private cb: MultiplayerCallbacks, private makeNetwork = () => new Network(NETLIB_GAME_ID)) {}

  private emptyState(): LobbyState {
    return { status: 'idle', roomCode: null, isHost: false, myPeerId: null, mySeat: 2,
      seats: [null, null, null, null], countdown: -1 };
  }

  public get isActive(): boolean {
    return ['lobby', 'playing', 'results'].includes(this.state.status);
  }

  public get isHost(): boolean { return this.state.isHost; }

  public getHumanSeatSet(): Set<PitId> {
    return new Set(this.state.seats.flatMap((id, i) => id === null ? [] : [i as PitId]));
  }

  private emitLobby(): void {
    this.cb.onLobbyChange({ ...this.state, seats: [...this.state.seats] });
  }

  private clearJoinTimer(): void {
    if (this.joinTimer !== null) window.clearTimeout(this.joinTimer);
    this.joinTimer = null;
  }

  private fail(message: string): void {
    this.disconnect();
    this.state.status = 'error';
    this.state.errorMsg = message;
    this.emitLobby();
  }

  private async withTimeout<T>(operation: Promise<T>, ms = 10000): Promise<T> {
    let timer: number | undefined;
    try {
      return await Promise.race([operation, new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('Connection timed out. Please retry.')), ms);
      })]);
    } finally {
      if (timer !== undefined) window.clearTimeout(timer);
    }
  }

  public async connectAndMatchmake(joinCode?: string): Promise<void> {
    this.disconnect();
    const code = joinCode?.trim().toUpperCase();
    if (code && !/^[A-Z0-9]{4}$/.test(code)) {
      this.fail('Enter a four-character room code.');
      return;
    }
    const token = ++this.connectToken;
    this.state.status = 'connecting';
    this.state.roomCode = code || null;
    this.emitLobby();
    let net: Network | null = null;
    try {
      net = this.makeNetwork();
      net.log = () => {};
      this.net = net;
      await this.withTimeout(new Promise<void>((resolve, reject) => {
        net!.once('ready', () => {
          if (token !== this.connectToken || this.net !== net) net!.close('stale');
          resolve();
        });
        net!.once('signalingerror', reject);
      }), 7000);
      if (token !== this.connectToken || this.net !== net) {
        net.close('stale');
        return;
      }
      this.bindNetworkEvents(net);
      this.state.myPeerId = net.id;
      const info = await this.withTimeout(code ? net.join(code) : net.joinOrCreate({
        maxPlayers: 4, codeFormat: 'short', codeLength: 4, canUpdateBy: 'leader',
        customData: { bbbProtocol: 2 }, filter: { bbbProtocol: 2 },
      }));
      if (token !== this.connectToken || this.net !== net) return;
      if (!info) throw new Error('Room unavailable. Check the code or create a new room.');
      if (info.customData?.bbbProtocol !== 2) throw new Error('Room version mismatch. Please refresh and try again.');
      this.onEnteredLobby(info.code, net);
    } catch (error) {
      if (token !== this.connectToken) return;
      const message = error && typeof error === 'object' && 'message' in error
        ? String(error.message) : 'Could not connect. Please retry.';
      this.fail(message);
    }
  }

  private onEnteredLobby(code: string, net: Network): void {
    this.state.myPeerId = net.id;
    this.hostId = net.currentLeader || net.id;
    this.state.roomCode = code;
    this.state.isHost = this.hostId === net.id;
    this.lastHostAt = Date.now();
    if (this.state.isHost) {
      this.state.status = 'lobby';
      this.state.seats = [null, null, net.id, null];
      this.state.mySeat = 2;
      // A peer may have connected between the joined response and this callback.
      for (const peer of net.peers.values()) this.assignSeat(peer.id);
      this.broadcastRoster();
    } else {
      // Do not expose START or a fake 0-player lobby before the host assigns a seat.
      this.state.status = 'connecting';
      this.sendHost({ t: 'hello' });
      this.joinTimer = window.setTimeout(() => {
        if (this.net === net && this.state.status === 'connecting') {
          this.fail('Host did not respond. Retry the room code.');
        }
      }, 10000);
    }
    this.watchdog = window.setInterval(() => {
      if (this.net !== net || !this.isActive) return;
      if (this.isHost) {
        this.broadcastReliable({ t: 'ping', round: this.round, paused: this.paused });
      } else if (this.state.status === 'playing') {
        const silence = Date.now() - this.lastHostAt;
        if (silence > (this.paused ? 120000 : 20000)) {
          this.disconnect();
          this.cb.onHostDisconnected();
        } else if (silence > 4000 && !this.paused) {
          this.cb.onHostPause(true, 'Connection interrupted. Waiting for host…');
        }
      }
    }, 1000);
    this.emitLobby();
  }

  private assignSeat(id: string): boolean {
    if (this.state.seats.includes(id)) return true;
    const seat = ([0, 1, 3, 2] as PitId[]).find(i => this.state.seats[i] === null);
    if (seat === undefined) return false;
    this.state.seats[seat] = id;
    return true;
  }

  private welcomePeer(id: string): void {
    if (!this.net || !this.isHost) return;
    if (!this.state.seats.includes(id) && this.state.status !== 'lobby') {
      this.sendTo(id, { t: 'reject', reason: 'started' });
      return;
    }
    if (!this.assignSeat(id)) {
      this.sendTo(id, { t: 'reject', reason: 'full' });
      return;
    }
    this.broadcastRoster();
    this.emitLobby();
  }

  private bindNetworkEvents(net: Network): void {
    net.on('connected', peer => {
      if (this.net !== net) return;
      if (this.isHost) this.welcomePeer(peer.id);
      else if (peer.id === this.hostId) this.sendHost({ t: 'hello' });
    });
    net.on('disconnected', peer => {
      if (this.net !== net) return;
      if (this.isHost) {
        const seat = this.state.seats.indexOf(peer.id);
        if (seat !== -1) {
          this.state.seats[seat] = null;
          this.broadcastRoster();
          this.emitLobby();
        }
      } else if (peer.id === this.hostId) this.handleHostExit();
    });
    net.on('leader', id => {
      if (this.net !== net || this.state.status === 'connecting') return;
      if (this.hostId === id) return;
      // Lobby leadership can migrate. A running match cannot safely migrate from visual snapshots.
      if (this.state.status === 'playing') {
        this.handleHostExit();
        return;
      }
      this.hostId = id;
      this.state.isHost = id === net.id;
      if (this.isHost) {
        this.state.seats = this.state.seats.map(peerId =>
          peerId === net.id || (peerId !== null && net.peers.has(peerId)) ? peerId : null);
        this.assignSeat(net.id);
        this.state.mySeat = this.state.seats.indexOf(net.id) as PitId;
        this.broadcastRoster();
      } else this.sendHost({ t: 'hello' });
      this.emitLobby();
    });
    net.on('failed', () => {
      if (this.net !== net) return;
      if (this.state.status === 'playing') this.handleHostExit();
      else this.fail('Connection lost. Please retry.');
    });
    // Netlib reconnects transient signaling failures itself; keep a handler installed.
    net.on('signalingerror', () => {});
    net.on('message', (peer, _channel, raw) => {
      if (this.net !== net || typeof raw !== 'string' || raw.length > 256000) return;
      let parsed: unknown;
      try { parsed = JSON.parse(raw); } catch { return; }
      if (!isNetMessage(parsed)) return;
      const msg = parsed;
      if (this.isHost) {
        if (msg.t === 'hello') this.welcomePeer(peer.id);
        if (!this.state.seats.includes(peer.id)) return;
        if (msg.t === 'launch' && msg.round === this.round && this.state.status === 'playing' && !this.paused) {
          this.cb.onClientLaunch(this.state.seats.indexOf(peer.id) as PitId, msg.ballId, msg.toPit);
        } else if (msg.t === 'rematch' && msg.round === this.round && this.state.status === 'results') {
          this.returnGroupToLobby();
        }
        return;
      }
      // Never let a roster/start packet nominate its own sender as the host.
      if (peer.id !== this.hostId) return;
      this.lastHostAt = Date.now();
      if (msg.t === 'reject') {
        this.fail(msg.reason === 'started' ? 'This match has started. Try again after the round.' : 'This room is full.');
      } else if (msg.t === 'roster') {
        const seat = msg.seats.indexOf(net.id);
        if (seat === -1 || !msg.seats.includes(this.hostId)) return;
        if (msg.round < this.round) return;
        const wasInMatch = this.state.status === 'playing' || this.state.status === 'results';
        this.state.seats = [...msg.seats];
        this.state.mySeat = seat as PitId;
        this.round = msg.round;
        // A roster is not a substitute for a start packet.
        if (this.state.status === 'connecting' && msg.status !== 'lobby') {
          this.fail('This match has started. Try again after the round.');
          return;
        }
        if (msg.status !== 'results' || this.state.status !== 'playing') this.state.status = msg.status;
        this.clearJoinTimer();
        if (wasInMatch && msg.status === 'lobby') this.cb.onReturnToLobby();
        this.emitLobby();
      } else if (msg.t === 'start') {
        if (msg.round <= this.round || this.state.status !== 'lobby') return;
        const seat = msg.seats.indexOf(net.id);
        if (seat === -1 || !msg.seats.includes(this.hostId)) return;
        this.round = msg.round;
        this.state.seats = [...msg.seats];
        this.state.mySeat = seat as PitId;
        this.state.status = 'playing';
        this.paused = false;
        this.rematchPending = false;
        this.cb.onMatchStart(msg.seed, msg.twistIndex, seat as PitId, msg.seats, false);
        this.cb.onHostPause(false, '');
        this.emitLobby();
      } else if ('round' in msg && msg.round === this.round) {
        if (msg.t === 'pause' || msg.t === 'ping') {
          this.paused = msg.paused;
          this.cb.onHostPause(msg.paused && this.state.status === 'playing', 'Host switched away. Resuming when they return…');
        } else if (msg.t === 'snap' && this.state.status === 'playing') {
          this.cb.onSnapshot(msg);
        } else if (msg.t === 'events' && this.state.status === 'playing') {
          this.cb.onEvents(msg.events);
        }
      }
    });
  }

  private handleHostExit(): void {
    // Preserve the podium and allow the elected successor to keep the group together.
    if (this.state.status === 'results' || this.state.status === 'lobby') return;
    this.disconnect();
    this.cb.onHostDisconnected();
  }

  public setHostPaused(paused: boolean): void {
    if (!this.isHost || this.state.status !== 'playing' || this.paused === paused) return;
    this.paused = paused;
    this.broadcastReliable({ t: 'pause', paused, round: this.round });
    this.cb.onHostPause(paused, 'Host switched away. Resuming when they return…');
  }

  public markMatchFinished(): void {
    if (this.state.status !== 'playing') return;
    this.state.status = 'results';
    this.paused = false;
    this.cb.onHostPause(false, '');
    // An early rematch request waits until this peer has received its final results.
    if (this.rematchPending) this.requestRematch();
  }

  public requestRematch(): void {
    if (this.state.status !== 'results') return;
    this.rematchPending = true;
    if (this.isHost) this.returnGroupToLobby();
    else this.sendHost({ t: 'rematch', round: this.round });
  }

  private returnGroupToLobby(): void {
    if (!this.net || !this.isHost || this.state.status !== 'results') return;
    this.state.status = 'lobby';
    this.rematchPending = false;
    this.paused = false;
    this.cb.onReturnToLobby();
    this.broadcastRoster();
    this.emitLobby();
    this.net.setLobbySettings({ public: true }).catch(() => {});
  }

  public hostStartMatch(): void {
    if (!this.net || !this.isHost || this.state.status !== 'lobby') return;
    this.state.status = 'playing';
    this.round++;
    this.paused = false;
    this.rematchPending = false;
    this.net.setLobbySettings({ public: false }).catch(() => {});
    const seed = Math.floor(Math.random() * 0xffffffff);
    const twistIndex = 1 + Math.floor(Math.random() * 2);
    this.broadcastReliable({ t: 'start', seed, twistIndex, seats: [...this.state.seats], round: this.round });
    this.cb.onMatchStart(seed, twistIndex, this.state.mySeat, [...this.state.seats], true);
    this.emitLobby();
  }

  public sendLaunchToHost(ballId: number, toPit: PitId): void {
    if (this.state.status === 'playing' && !this.paused) this.sendHost({ t: 'launch', ballId, toPit, round: this.round });
  }

  public broadcastSnapshot(snap: NetSnapshot): void {
    if (this.isHost) this.broadcast('unreliable', { ...snap, round: this.round });
  }

  public broadcastEvents(events: GameEvent[]): void {
    if (this.isHost && events.length) this.broadcastReliable({ t: 'events', events, round: this.round });
  }

  private broadcastRoster(): void {
    if (!this.isActive) return;
    this.broadcastReliable({ t: 'roster', seats: [...this.state.seats], status: this.state.status as 'lobby' | 'playing' | 'results', round: this.round, paused: this.paused });
  }

  private sendTo(id: string, msg: NetMessage): void {
    try { this.net?.send('reliable', id, JSON.stringify(msg)); } catch { /* watchdog handles lost peers */ }
  }

  private sendHost(msg: NetMessage): void {
    if (this.hostId) this.sendTo(this.hostId, msg);
  }

  private broadcast(channel: string, msg: NetMessage): void {
    try { this.net?.broadcast(channel, JSON.stringify(msg)); } catch { /* watchdog handles lost peers */ }
  }

  private broadcastReliable(msg: NetMessage): void { this.broadcast('reliable', msg); }

  public disconnect(): void {
    this.connectToken++;
    this.clearJoinTimer();
    if (this.watchdog !== null) window.clearInterval(this.watchdog);
    this.watchdog = null;
    const oldNet = this.net;
    this.net = null;
    this.hostId = null;
    this.round = 0;
    this.paused = false;
    this.rematchPending = false;
    if (oldNet) {
      try { oldNet.close('user_left'); } catch { /* already closed */ }
    }
    this.state = this.emptyState();
  }
}
