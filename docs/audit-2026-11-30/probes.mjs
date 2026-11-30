// Run from the game root: node docs/audit-2026-11-30/probes.mjs
// Writes temporary bundles only; does not change the game or contact networking services.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = await mkdtemp(join(tmpdir(), 'bbb-audit-'));
const outfile = join(dir, 'game.mjs');
await build({ stdin: { contents: `
 export {BrawlSimulation} from './src/game/simulation';
 export {BotController} from './src/game/bots';
 export {ROUND_TWISTS,getValidTargets} from './src/game/constants';
 export {MultiplayerClient} from './src/game/net';
 export {PlatformSDK} from './src/game/sdk';
`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', outfile,
define: { 'import.meta.env': JSON.stringify({ DEV: false }) } });
const { BrawlSimulation, BotController, ROUND_TWISTS, getValidTargets, MultiplayerClient, PlatformSDK } = await import(pathToFileURL(outfile));

let finished = 0, peakBalls = 0;
for (let seed = 1; seed <= 60; seed++) {
 const config = { seed, isDaily: false, humanPitId: 2, mode: 'multiplayer', twist: ROUND_TWISTS[seed % 3] };
 const sim = new BrawlSimulation(config);
 sim.startMatch(config);
 const bots = new BotController();
 let ends = 0;
 for (let frame = 0; frame < 4200; frame++) {
  sim.step(1 / 60);
  bots.update(sim, 1 / 60, 0.25);
  const ball = sim.balls.find(b => b.pitId === 2 && b.state === 'in_pit');
  if (ball) sim.launchBall(ball.id, 2, ball.targetPit ?? getValidTargets(2, sim.diagonalsOpen)[0]);
  for (const b of sim.balls) assert([b.lx, b.lz, b.y, b.fuseRemaining].every(Number.isFinite));
  peakBalls = Math.max(peakBalls, sim.balls.length);
  for (const e of sim.drainEvents()) if (e.type === 'match_end') {
   ends++;
   assert.equal(e.rankings.length, 4);
   assert(e.rankings.every(r => Number.isFinite(r.finalScore)));
  }
 }
 assert.equal(sim.phase, 'finished');
 assert.equal(ends, 1);
 finished++;
}
console.log(JSON.stringify({ simulatedRounds: 60, finished, finiteResults: true, peakBalls }));

let accepted = false;
const callbacks = { onLobbyChange() {}, onMatchStart() {}, onClientLaunch() {}, onSnapshot() { accepted = true; }, onEvents() {}, onHostDisconnected() {} };
const client = new MultiplayerClient(callbacks);
const handlers = {};
const fakeNet = { id: 'me', on(name, fn) { handlers[name] = fn; } };
client.net = fakeNet;
client.hostId = 'real-host';
client.bindNetworkEvents(fakeNet);
handlers.message({ id: 'other-client' }, 'reliable', JSON.stringify({ t: 'snap', phase: 'finished', players: [], balls: [] }));
console.log(JSON.stringify({ nonHostSnapshotAccepted: accepted }));
let nullMessageThrows = false;
try { handlers.message({ id: 'other-client' }, 'reliable', 'null'); } catch { nullMessageThrows = true; }
console.log(JSON.stringify({ nullMessageThrows }));

const config = { seed: 1, isDaily: false, humanPitId: 2, mode: 'solo', twist: ROUND_TWISTS[0] };
const sim = new BrawlSimulation(config);
sim.startMatch(config, true);
sim.balls[0].state = 'in_pit';
sim.balls[0].y = sim.balls[0].radius;
let invalidDestinationThrows = false;
try { sim.launchBall(sim.balls[0].id, 2, 99); } catch { invalidDestinationThrows = true; }
console.log(JSON.stringify({ invalidDestinationThrows }));

globalThis.window = {};
console.log(JSON.stringify({ rewardGrantedWithoutSDK: await new PlatformSDK().requestRewardedAd() }));
