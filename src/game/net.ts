import { Network } from '@poki/netlib';
import type { BallEntity, GameEvent, PitId, RoundPhase } from './types';

/**
 * Valid v4 UUID for Bish Bash Boom! on Poki's hosted @poki/netlib signaling & STUN/TURN servers.
 * Swap to the Poki-assigned production Game ID on Poki for Developers submission.
 */
const POKI_NETLIB_GAME_ID = 'b15b45b0-0001-4b88-9a21-5a99f0b00101';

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
  | { t: 'roster'; seats: (string | null)[]; countdown: number; started: boolean }
  | { t: 'start'; seed: number; twistIndex: number; seats: (string | null)[] }
  | { t: 'launch'; ballId: number; toPit: PitId }
  | NetSnapshot
  | { t: 'events'; events: GameEvent[] };

export interface LobbyState {
  status: 'idle' | 'connecting' | 'lobby' | 'playing' | 'error';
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
  private countdownTimer: number | null = null;
  private hostId: string | null = null;
  private connectToken = 0;
  public state: LobbyState = {
    status: 'idle',
    roomCode: null,
    isHost: false,
    myPeerId: null,
    mySeat: 2,
    seats: [null, null, null, null],
    countdown: 5,
  };

  constructor(private cb: MultiplayerCallbacks) {}

  public get isActive(): boolean {
    return this.state.status === 'lobby' || this.state.status === 'playing';
  }

  public get isHost(): boolean {
    return this.state.isHost;
  }

  public getHumanSeatSet(): Set<PitId> {
    const out = new Set<PitId>();
    for (let i = 0; i < 4; i++) {
      if (this.state.seats[i] !== null) out.add(i as PitId);
    }
    return out;
  }

  private emitLobby(): void {
    this.cb.onLobbyChange({ ...this.state, seats: [...this.state.seats] });
  }

  private clearCountdown(): void {
    if (this.countdownTimer !== null) {
      window.clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  public async connectAndMatchmake(joinCode?: string): Promise<void> {
    this.disconnect();
    const token = ++this.connectToken;
    this.state = {
      status: 'connecting',
      roomCode: joinCode ? joinCode.toUpperCase() : null,
      isHost: false,
      myPeerId: null,
      mySeat: 2,
      seats: [null, null, null, null],
      countdown: 5,
    };
    this.emitLobby();

    let net: Network | null = null;
    try {
      net = new Network(POKI_NETLIB_GAME_ID);
      net.log = () => {}; // Keep console clean
      this.net = net;

      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error('Signaling timeout')), 7000);
        net!.once('ready', () => {
          window.clearTimeout(timeout);
          resolve();
        });
        net!.once('signalingerror', (err) => {
          window.clearTimeout(timeout);
          reject(new Error(err?.message || 'Signaling error'));
        });
      });

      if (token !== this.connectToken || this.net !== net) {
        try { net.close('stale'); } catch { /* ignore */ }
        return;
      }

      this.bindNetworkEvents(net);
      this.state.myPeerId = net.id;

      if (joinCode && joinCode.trim().length > 0) {
        const cleanCode = joinCode.trim().toLowerCase();
        const info = await net.join(cleanCode);
        if (token !== this.connectToken || this.net !== net) return;
        if (!info) {
          throw new Error(`Room "${cleanCode.toUpperCase()}" not found`);
        }
        this.onEnteredLobby(info.code, net);
      } else {
        const info = await net.joinOrCreate({
          maxPlayers: 4,
          codeFormat: 'short',
          codeLength: 4,
        });
        if (token !== this.connectToken || this.net !== net) return;
        if (!info) {
          const createdCode = await net.create({
            public: true,
            maxPlayers: 4,
            codeFormat: 'short',
            codeLength: 4,
          });
          if (token !== this.connectToken || this.net !== net) return;
          this.onEnteredLobby(createdCode, net);
        } else {
          this.onEnteredLobby(info.code, net);
        }
      }
    } catch (err) {
      if (token !== this.connectToken) return;
      this.disconnect();
      this.state.status = 'error';
      this.state.errorMsg = err instanceof Error ? err.message : 'Could not connect to lobby';
      this.emitLobby();
    }
  }

  private onEnteredLobby(code: string, net: Network): void {
    const isHost = !net.currentLeader || net.currentLeader === net.id;
    this.hostId = net.currentLeader || net.id;
    this.state.status = 'lobby';
    this.state.roomCode = code.toUpperCase();
    this.state.isHost = isHost;
    this.state.countdown = 5;

    if (isHost) {
      // Host always takes Green (Seat 2) first, then assigns joining peers to 0, 1, 3
      this.state.seats = [null, null, net.id, null];
      this.state.mySeat = 2;
      this.startLobbyCountdown();
      this.broadcastRoster();
    } else {
      this.state.seats = [null, null, null, null];
    }
    this.emitLobby();
  }

  private bindNetworkEvents(net: Network): void {
    net.on('connected', (peer) => {
      if (this.net !== net) return;
      if (!this.state.isHost || this.state.status !== 'lobby') return;
      // Assign first open seat (prefer 0, 1, 3, then 2)
      const order: PitId[] = [0, 1, 3, 2];
      const existing = this.state.seats.indexOf(peer.id);
      if (existing === -1) {
        const openSeat = order.find((s) => this.state.seats[s] === null);
        if (openSeat !== undefined) {
          this.state.seats[openSeat] = peer.id;
        }
      }
      // If room is full (4/4 humans), launch a snappy 3s countdown; otherwise keep waiting comfortably
      const humanCount = this.state.seats.filter((s) => s !== null).length;
      if (humanCount >= 4) {
        this.startLobbyCountdown(3);
      } else if (this.state.countdown > 0) {
        this.state.countdown = Math.max(this.state.countdown, 8);
      }
      this.broadcastRoster();
      this.emitLobby();
    });

    net.on('disconnected', (peer) => {
      if (this.net !== net) return;
      if (this.state.isHost) {
        const seatIdx = this.state.seats.indexOf(peer.id);
        if (seatIdx !== -1) {
          // Hand disconnected seat cleanly back to a Bot!
          this.state.seats[seatIdx] = null;
          this.broadcastRoster();
          this.emitLobby();
        }
      } else if (peer.id === this.hostId) {
        this.disconnect();
        this.cb.onHostDisconnected();
      }
    });

    net.on('leader', (leaderId) => {
      if (this.net !== net) return;
      this.hostId = leaderId;
      if (leaderId === net.id && !this.state.isHost) {
        if (this.state.status === 'playing') {
          this.disconnect();
          this.cb.onHostDisconnected();
        } else {
          this.state.isHost = true;
          // Prune any stale/departed peer IDs from seats so departed host becomes a Bot cleanly
          this.state.seats = this.state.seats.map((id) =>
            id === net.id || (id !== null && net.peers.has(id)) ? id : null
          );
          if (!this.state.seats.includes(net.id)) {
            this.state.seats[2] = net.id;
            this.state.mySeat = 2;
          }
          this.startLobbyCountdown();
          this.broadcastRoster();
          this.emitLobby();
        }
      }
    });

    net.on('message', (peer, _channel, raw) => {
      if (this.net !== net) return;
      if (typeof raw !== 'string') return;
      let msg: NetMessage;
      try {
        msg = JSON.parse(raw) as NetMessage;
      } catch {
        return;
      }

      if (msg.t === 'roster' && !this.state.isHost) {
        this.hostId = peer.id;
        this.state.seats = msg.seats;
        this.state.countdown = msg.countdown;
        const myIdx = msg.seats.indexOf(net.id);
        if (myIdx !== -1) this.state.mySeat = myIdx as PitId;
        this.emitLobby();
      } else if (msg.t === 'start' && !this.state.isHost) {
        this.hostId = peer.id;
        this.state.seats = msg.seats;
        const myIdx = msg.seats.indexOf(net.id);
        this.state.mySeat = (myIdx !== -1 ? myIdx : 0) as PitId;
        this.state.status = 'playing';
        this.emitLobby();
        this.cb.onMatchStart(msg.seed, msg.twistIndex, this.state.mySeat, msg.seats, false);
      } else if (msg.t === 'launch' && this.state.isHost) {
        const seatIdx = this.state.seats.indexOf(peer.id);
        if (seatIdx !== -1) {
          this.cb.onClientLaunch(seatIdx as PitId, msg.ballId, msg.toPit);
        }
      } else if (msg.t === 'snap' && !this.state.isHost) {
        this.cb.onSnapshot(msg);
      } else if (msg.t === 'events' && !this.state.isHost) {
        this.cb.onEvents(msg.events);
      }
    });
  }

  private startLobbyCountdown(seconds = 15): void {
    this.clearCountdown();
    this.state.countdown = seconds;
    this.countdownTimer = window.setInterval(() => {
      if (!this.state.isHost || this.state.status !== 'lobby') {
        this.clearCountdown();
        return;
      }
      this.state.countdown = Math.max(0, this.state.countdown - 1);
      this.broadcastRoster();
      this.emitLobby();
      if (this.state.countdown <= 0) {
        this.hostStartMatch();
      }
    }, 1000);
  }

  /** Called when Host clicks COPY INVITE so friends have unlimited time to join before Host hits START NOW */
  public pauseCountdownForFriends(): void {
    if (!this.state.isHost || this.state.status !== 'lobby') return;
    this.clearCountdown();
    this.state.countdown = -1;
    this.broadcastRoster();
    this.emitLobby();
  }

  public hostStartMatch(): void {
    if (!this.state.isHost || !this.net) return;
    this.clearCountdown();
    this.state.status = 'playing';
    // Lock lobby from new public matchmaking once match begins
    this.net.setLobbySettings({ public: false }).catch(() => {});

    const seed = Math.floor(Math.random() * 0xffffffff);
    const twistIndex = 1 + Math.floor(Math.random() * 2); // Gold Rush or Bomb Blitz!
    const startMsg: NetMessage = {
      t: 'start',
      seed,
      twistIndex,
      seats: [...this.state.seats],
    };
    this.broadcastReliable(startMsg);
    this.emitLobby();
    this.cb.onMatchStart(seed, twistIndex, this.state.mySeat, [...this.state.seats], true);
  }

  public sendLaunchToHost(ballId: number, toPit: PitId): void {
    if (!this.net || this.state.isHost || !this.hostId) return;
    const msg: NetMessage = { t: 'launch', ballId, toPit };
    try {
      this.net.send('reliable', this.hostId, JSON.stringify(msg));
    } catch {
      // Ignore transient send error
    }
  }

  public broadcastSnapshot(snap: NetSnapshot): void {
    if (!this.net || !this.state.isHost || this.net.peers.size === 0) return;
    try {
      this.net.broadcast('unreliable', JSON.stringify(snap));
    } catch {
      // Ignore transient broadcast error
    }
  }

  public broadcastEvents(events: GameEvent[]): void {
    if (!this.net || !this.state.isHost || this.net.peers.size === 0 || events.length === 0) return;
    this.broadcastReliable({ t: 'events', events });
  }

  private broadcastRoster(): void {
    this.broadcastReliable({
      t: 'roster',
      seats: [...this.state.seats],
      countdown: this.state.countdown,
      started: this.state.status === 'playing',
    });
  }

  private broadcastReliable(msg: NetMessage): void {
    if (!this.net || this.net.peers.size === 0) return;
    try {
      this.net.broadcast('reliable', JSON.stringify(msg));
    } catch {
      // Ignore transient broadcast error
    }
  }

  public disconnect(): void {
    this.connectToken++;
    this.clearCountdown();
    const oldNet = this.net;
    this.net = null;
    this.hostId = null;
    if (oldNet) {
      try {
        oldNet.leave().catch(() => {});
        oldNet.close('user_left');
      } catch {
        // Safe cleanup
      }
    }
    this.state = {
      status: 'idle',
      roomCode: null,
      isHost: false,
      myPeerId: null,
      mySeat: 2,
      seats: [null, null, null, null],
      countdown: 5,
    };
  }
}
