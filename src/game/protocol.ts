import type { NetMessage } from './net';
import type { GameEvent, PitId } from './types';

const phases = new Set(['idle', 'intro_boingers', 'intro_balls', 'intro_brawl', 'warmup', 'pressure', 'ffa1', 'chaos', 'frenzy', 'times_up', 'finished']);
const kinds = new Set(['normal', 'bomb', 'golden', 'giant']);
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const number = (v: unknown, min = -1e6, max = 1e8): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const integer = (v: unknown, min = 0, max = 0xffffffff): v is number => number(v, min, max) && Number.isInteger(v);
export const isPitId = (v: unknown): v is PitId => integer(v, 0, 3);
const nullablePit = (v: unknown) => v === null || isPitId(v);
const text = (v: unknown, max = 160): v is string => typeof v === 'string' && v.length <= max;
const color = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const seats = (v: unknown) => Array.isArray(v) && v.length === 4 && v.every(id => id === null || (text(id, 100) && id.length > 0))
  && new Set(v.filter(id => id !== null)).size === v.filter(id => id !== null).length;
const xy = (v: Record<string, unknown>) => number(v.worldX, -1000, 1000) && number(v.worldZ, -1000, 1000);

function ranking(v: unknown): boolean {
  if (!object(v) || !isPitId(v.pitId) || !integer(v.rank, 1, 4) || !text(v.name) || !text(v.colourName) || !color(v.hex) || typeof v.isHuman !== 'boolean') return false;
  return ['rawScore', 'remainingBalls', 'ballPenalty', 'finalScore', 'correctDeliveries', 'maxStreak', 'bombEscapes', 'cleanSweeps'].every(key => integer(v[key], 0, 1e8));
}

export function isGameEvent(v: unknown): v is GameEvent {
  if (!object(v)) return false;
  switch (v.type) {
    case 'times_up': return true;
    case 'intro_step': return ['boingers', 'balls', 'count_3', 'count_2', 'count_1', 'brawl'].includes(String(v.step));
    case 'phase_change': return phases.has(String(v.phase)) && text(v.label) && typeof v.diagonalsOpen === 'boolean';
    case 'countdown_tick': return integer(v.seconds, 0, 60) && (v.reason === 'ffa' || v.reason === 'end');
    case 'ball_drop': return isPitId(v.pitId) && integer(v.ballId, 1) && kinds.has(String(v.kind));
    case 'ball_bounce': return isPitId(v.pitId) && xy(v) && number(v.intensity, 0, 1e4);
    case 'rim_hit': return isPitId(v.pitId) && xy(v) && color(v.hex);
    case 'ball_launch': return isPitId(v.fromPit) && isPitId(v.toPit) && v.fromPit !== v.toPit && integer(v.ballId, 1) && kinds.has(String(v.kind)) && typeof v.isDiagonal === 'boolean';
    case 'score_popup': return isPitId(v.pitId) && xy(v) && text(v.text) && (v.subtext === undefined || text(v.subtext)) && color(v.colour) && (v.big === undefined || typeof v.big === 'boolean');
    case 'ball_pop': return xy(v) && color(v.hex) && typeof v.isGolden === 'boolean';
    case 'bomb_explode': case 'overflow': case 'clean_sweep': return isPitId(v.pitId) && xy(v);
    case 'match_end': return Array.isArray(v.rankings) && v.rankings.length === 4 && v.rankings.every(ranking)
      && new Set(v.rankings.map(r => r.pitId)).size === 4 && new Set(v.rankings.map(r => r.rank)).size === 4;
    default: return false;
  }
}

function ball(v: unknown): boolean {
  if (!object(v) || !integer(v.id, 1) || !['n', 'g', 'b', 'x'].includes(String(v.k)) || !nullablePit(v.tp) || !isPitId(v.p) || !nullablePit(v.ls)) return false;
  if (!['d', 'i', 'f'].includes(String(v.st)) || !number(v.r, 0.01, 5)) return false;
  if (!['lx', 'lz', 'y', 'fu', 'fm', 'nr', 'sq', 'rx', 'rz'].every(key => number(v[key]))) return false;
  if (v.st !== 'f') return v.f === undefined;
  return Array.isArray(v.f) && v.f.length === 9 && isPitId(v.f[0]) && isPitId(v.f[1])
    && v.f.slice(2).every(n => number(n)) && number(v.f[6], 0, 1) && number(v.f[7], 0.01, 10);
}

export function isNetMessage(v: unknown): v is NetMessage {
  if (!object(v)) return false;
  if (v.t === 'hello') return true;
  if (v.t === 'reject') return v.reason === 'started' || v.reason === 'full';
  if (!integer(v.round)) return false;
  switch (v.t) {
    case 'roster': return seats(v.seats) && ['lobby', 'playing', 'results'].includes(String(v.status)) && typeof v.paused === 'boolean';
    case 'start': return v.round > 0 && integer(v.seed) && integer(v.twistIndex, 0, 2) && seats(v.seats);
    case 'launch': return integer(v.ballId, 1) && isPitId(v.toPit);
    case 'rematch': return true;
    case 'pause': case 'ping': return typeof v.paused === 'boolean';
    case 'events': return Array.isArray(v.events) && v.events.length <= 512 && v.events.every(isGameEvent);
    case 'snap': return phases.has(String(v.phase)) && number(v.time, 0, 60) && typeof v.diag === 'boolean'
      && Array.isArray(v.players) && v.players.length === 4 && v.players.every(p => Array.isArray(p) && p.length === 5 && p.every(n => number(n)))
      && Array.isArray(v.balls) && v.balls.length <= 128 && v.balls.every(ball)
      && new Set(v.balls.map(b => b.id)).size === v.balls.length;
    default: return false;
  }
}
