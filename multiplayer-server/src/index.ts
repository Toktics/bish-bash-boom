/**
 * Bish Bash Boom! — Cloudflare Workers + Durable Objects 4P Multiplayer Server
 * Zero external dependencies, zero Poki references, owned 100% by SnappyFoxGames.
 *
 * Endpoints:
 *   POST /matchmake        -> { code } (joins an open public room with <4 players or creates a new 4-char room)
 *   POST /create           -> { code } (creates a fresh 4-char room)
 *   GET  /room/:code (WS)  -> WebSocket connection into RoomDO(:code)
 *   GET  /health           -> { ok: true }
 */

export interface Env {
  ROOMS: DurableObjectNamespace;
  MATCHMAKER: DurableObjectNamespace;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeRoomCode(): string {
  let code = '';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return code;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/health') {
      return jsonResponse({ ok: true, service: 'bbb-multi' });
    }

    if (path === '/matchmake' && request.method === 'POST') {
      const mmId = env.MATCHMAKER.idFromName('global');
      const mm = env.MATCHMAKER.get(mmId);
      const res = await mm.fetch('https://internal/matchmake', { method: 'POST' });
      return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });
    }

    if (path === '/create' && request.method === 'POST') {
      const code = makeRoomCode();
      return jsonResponse({ code });
    }

    const roomMatch = path.match(/^\/room\/([A-Za-z0-9]{2,8})$/);
    if (roomMatch) {
      const code = roomMatch[1].toUpperCase();
      const roomId = env.ROOMS.idFromName(code);
      const room = env.ROOMS.get(roomId);
      const fwdUrl = new URL(request.url);
      fwdUrl.searchParams.set('code', code);
      return room.fetch(new Request(fwdUrl.toString(), request));
    }

    return jsonResponse({ error: 'Not found' }, 404);
  },
};

/**
 * Singleton Matchmaker Durable Object: tracks open public rooms with <4 players.
 */
export class MatchmakerDO implements DurableObject {
  private openRooms = new Map<string, { players: number; updatedAt: number }>();

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const now = Date.now();

    // Prune stale rooms older than 3 minutes
    for (const [code, info] of this.openRooms.entries()) {
      if (now - info.updatedAt > 180_000 || info.players <= 0 || info.players >= 4) {
        this.openRooms.delete(code);
      }
    }

    if (url.pathname === '/report' && request.method === 'POST') {
      const data = (await request.json()) as { code: string; players: number; isPublic: boolean };
      if (!data.isPublic || data.players <= 0 || data.players >= 4) {
        this.openRooms.delete(data.code);
      } else {
        this.openRooms.set(data.code, { players: data.players, updatedAt: now });
      }
      return jsonResponse({ ok: true });
    }

    if (url.pathname === '/matchmake' && request.method === 'POST') {
      for (const [code, info] of this.openRooms.entries()) {
        if (info.players > 0 && info.players < 4) {
          return jsonResponse({ code, created: false });
        }
      }
      const code = makeRoomCode();
      this.openRooms.set(code, { players: 1, updatedAt: now });
      return jsonResponse({ code, created: true });
    }

    return jsonResponse({ error: 'Not found' }, 404);
  }
}

interface PeerConn {
  id: string;
  ws: WebSocket;
}

/**
 * Per-room Durable Object: authoritative WebSocket relay + deterministic leader election for up to 4 players.
 */
export class RoomDO implements DurableObject {
  private peers = new Map<string, PeerConn>();
  private leaderId: string | null = null;
  private isPublic = true;
  private roomCode = '';

  constructor(private state: DurableObjectState, private env: Env) {}

  private async reportToMatchmaker(): Promise<void> {
    if (!this.roomCode) return;
    try {
      const mm = this.env.MATCHMAKER.get(this.env.MATCHMAKER.idFromName('global'));
      await mm.fetch('https://internal/report', {
        method: 'POST',
        body: JSON.stringify({
          code: this.roomCode,
          players: this.peers.size,
          isPublic: this.isPublic,
        }),
      });
    } catch {
      // Non-fatal
    }
  }

  private sendJson(ws: WebSocket, payload: unknown): void {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // Ignore closed socket
    }
  }

  private broadcastSys(payload: unknown, excludeId?: string): void {
    const raw = JSON.stringify(payload);
    for (const [id, p] of this.peers) {
      if (id === excludeId) continue;
      try {
        p.ws.send(raw);
      } catch {
        // Ignore closed socket
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return jsonResponse({ error: 'Expected WebSocket upgrade' }, 426);
    }

    const url = new URL(request.url);
    const code = (url.searchParams.get('code') || '').toUpperCase();
    const isCreate = url.searchParams.get('create') === '1';
    if (code) this.roomCode = code;

    if (this.peers.size >= 4) {
      return jsonResponse({ error: 'room-full' }, 409);
    }

    if (!isCreate && this.peers.size === 0 && url.searchParams.get('strict') === '1') {
      return jsonResponse({ error: 'lobby-not-found' }, 404);
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const peerId = crypto.randomUUID().slice(0, 12);
    const conn: PeerConn = { id: peerId, ws: server };

    if (this.peers.size === 0) {
      this.isPublic = url.searchParams.get('public') !== '0';
      this.leaderId = peerId;
    }

    const existingIds = [...this.peers.keys()];
    this.peers.set(peerId, conn);

    // Send welcome with self id, current leader, and existing peer IDs
    this.sendJson(server, {
      sys: 'welcome',
      id: peerId,
      code: this.roomCode,
      leader: this.leaderId,
      peers: existingIds,
    });

    // Notify existing peers of the newcomer
    this.broadcastSys({ sys: 'peer_join', id: peerId }, peerId);
    void this.reportToMatchmaker();

    server.addEventListener('message', (ev) => {
      if (typeof ev.data !== 'string') return;
      let frame: { sys?: string; to?: string | null; ch?: string; data?: string; public?: boolean };
      try {
        frame = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (frame.sys === 'settings' && peerId === this.leaderId) {
        if (typeof frame.public === 'boolean') {
          this.isPublic = frame.public;
          void this.reportToMatchmaker();
        }
        return;
      }

      if (frame.sys === 'relay' && typeof frame.data === 'string') {
        const out = JSON.stringify({
          sys: 'msg',
          from: peerId,
          ch: frame.ch || 'reliable',
          data: frame.data,
        });
        if (frame.to) {
          const target = this.peers.get(frame.to);
          if (target) {
            try { target.ws.send(out); } catch { /* ignore */ }
          }
        } else {
          for (const [id, p] of this.peers) {
            if (id === peerId) continue;
            try { p.ws.send(out); } catch { /* ignore */ }
          }
        }
      }
    });

    const handleClose = () => {
      if (!this.peers.has(peerId)) return;
      this.peers.delete(peerId);
      this.broadcastSys({ sys: 'peer_leave', id: peerId });

      if (this.leaderId === peerId) {
        const nextLeader = this.peers.keys().next().value ?? null;
        this.leaderId = nextLeader;
        if (nextLeader) {
          this.broadcastSys({ sys: 'leader', leader: nextLeader });
        }
      }
      if (this.peers.size === 0) {
        this.isPublic = true;
      }
      void this.reportToMatchmaker();
    };

    server.addEventListener('close', handleClose);
    server.addEventListener('error', handleClose);

    return new Response(null, { status: 101, webSocket: client });
  }
}
