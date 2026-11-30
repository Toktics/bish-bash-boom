import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const out = join(await mkdtemp(join(tmpdir(), 'bbb-tests-')), 'game.mjs');
await build({ stdin: { contents: `
 export { BrawlSimulation } from './src/game/simulation';
 export { BotController } from './src/game/bots';
 export { MultiplayerClient } from './src/game/net';
 export { PlatformSDK } from './src/game/sdk';
 export { MetaManager } from './src/game/meta';
 export { ROUND_TWISTS,getValidTargets } from './src/game/constants';
 export { isNetMessage } from './src/game/protocol';
 export { BrawlInput } from './src/render/input';
`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', outfile: out,
 define: { 'import.meta.env': JSON.stringify({ DEV: false, VITE_PLATFORM: 'demo' }) } });
const { BrawlSimulation, BotController, MultiplayerClient, PlatformSDK, MetaManager, ROUND_TWISTS, getValidTargets, isNetMessage, BrawlInput } = await import(pathToFileURL(out));
globalThis.window = { setTimeout, clearTimeout, setInterval, clearInterval, location: { href: 'https://example.com/game/?preview=1', search: '?preview=1' } };

class FakeNetwork extends EventEmitter {
  constructor(id, leader = id) {
    super(); this.id = id; this.currentLeader = leader; this.peers = new Map(); this.sent = [];
    queueMicrotask(() => this.emit('ready'));
  }
  async join(code) { this.joinedCode = code; return { code, customData: { bbbProtocol: 2 } }; }
  async joinOrCreate() { return { code: 'ABCD', customData: { bbbProtocol: 2 } }; }
  async setLobbySettings(settings) { this.settings = settings; return true; }
  broadcast(channel, raw) { this.sent.push({ channel, msg: JSON.parse(raw) }); }
  send(channel, id, raw) { this.sent.push({ channel, id, msg: JSON.parse(raw) }); }
  close() { this.closed = true; }
  receive(id, msg) { this.emit('message', { id }, 'reliable', typeof msg === 'string' ? msg : JSON.stringify(msg)); }
  connect(id) { this.peers.set(id, { id }); this.emit('connected', { id }); }
}

async function fixture(id = 'host', leader = id, joinCode) {
  const net = new FakeNetwork(id, leader), calls = [];
  const cb = Object.fromEntries(['onLobbyChange','onMatchStart','onClientLaunch','onSnapshot','onEvents','onHostDisconnected','onReturnToLobby','onHostPause'].map(name => [name, (...args) => calls.push({ name, args })]));
  const client = new MultiplayerClient(cb, () => net);
  await client.connectAndMatchmake(joinCode);
  return { client, net, calls };
}

test('friend codes preserve canonical uppercase and structured failures remain useful', async () => {
  const f = await fixture('guest', 'host', ' abcd ');
  assert.equal(f.net.joinedCode, 'ABCD');
  f.client.disconnect();
  const bad = new FakeNetwork('bad');
  bad.join = async () => { throw { message: 'lobby not found' }; };
  const client = new MultiplayerClient({ onLobbyChange() {} }, () => bad);
  await client.connectAndMatchmake('WXYZ');
  assert.equal(client.state.errorMsg, 'lobby not found');
});

test('three human seats leave exactly one bot, which takes over a departed seat', async () => {
  const f = await fixture();
  f.net.connect('red'); f.net.connect('yellow');
  assert.deepEqual([...f.client.getHumanSeatSet()].sort(), [0, 1, 2]);
  const cfg = { seed: 3, humanPitId: 2, mode: 'multiplayer', isDaily: false, twist: ROUND_TWISTS[1] };
  const sim = new BrawlSimulation(cfg); sim.startMatch(cfg, true); sim.awaitingFirstFlick = false;
  const prototype = sim.balls[0];
  sim.balls = [0,1,2,3].map(pitId => ({ ...prototype, id: pitId + 1, pitId, state: 'in_pit', targetPit: getValidTargets(pitId, false)[0] }));
  const acted = [];
  sim.launchBall = (_id, from) => { acted.push(from); return true; };
  const bots = new BotController(); bots.update(sim, 2, 0.25, f.client.getHumanSeatSet());
  assert.deepEqual(acted, [3]);
  f.net.peers.delete('red'); f.net.emit('disconnected', { id: 'red' });
  acted.length = 0; bots.reset(); bots.update(sim, 2, 0.25, f.client.getHumanSeatSet());
  assert.deepEqual(acted.sort(), [0,3]);
  f.client.disconnect();
});

test('only the host can start or send authoritative data; malformed payloads are ignored', async () => {
  const f = await fixture('guest', 'host', 'ABCD');
  const seats = ['guest', null, 'host', null];
  const roster = { t: 'roster', seats, status: 'lobby', round: 0, paused: false };
  f.net.receive('attacker', roster); assert.equal(f.client.state.status, 'connecting');
  f.net.receive('host', roster); assert.equal(f.client.state.status, 'lobby');
  const start = { t: 'start', seed: 1, twistIndex: 1, seats, round: 1 };
  f.net.receive('attacker', start); assert.equal(f.client.state.status, 'lobby');
  f.net.receive('host', start); assert.equal(f.client.state.status, 'playing');
  for (const raw of ['null', '[]', '{', '{"t":"snap","round":1}', '{"t":"events","round":1,"events":[{}]}']) assert.doesNotThrow(() => f.net.receive('host', raw));
  const snap = { t:'snap', round:1, phase:'pressure', time:5, diag:false, players:Array.from({length:4},()=>[0,0,1,0,0]), balls:[] };
  f.net.receive('attacker', snap);
  assert.equal(f.calls.filter(c => c.name === 'onSnapshot').length, 0);
  f.net.receive('host', snap);
  assert.equal(f.calls.filter(c => c.name === 'onSnapshot').length, 1);
  f.net.receive('host', { ...snap, round: 0 });
  assert.equal(f.calls.filter(c => c.name === 'onSnapshot').length, 1);
  f.client.disconnect();
});

test('rematch retains the room and seats; late arrivals are rejected', async () => {
  const f = await fixture(); f.net.connect('guest'); f.client.hostStartMatch();
  f.net.connect('late');
  assert(f.net.sent.some(p => p.id === 'late' && p.msg.t === 'reject' && p.msg.reason === 'started'));
  assert.equal(f.client.state.seats.includes('late'), false);
  f.client.markMatchFinished();
  const before = [...f.client.state.seats];
  f.net.receive('guest', { t: 'rematch', round: 1 });
  assert.equal(f.client.state.status, 'lobby');
  assert.equal(f.client.state.roomCode, 'ABCD');
  assert.deepEqual(f.client.state.seats, before);
  assert.equal(f.net.closed, undefined);
  assert(f.calls.some(c => c.name === 'onReturnToLobby'));
  f.client.hostStartMatch();
  assert.equal(f.net.sent.filter(p => p.msg.t === 'start').at(-1).msg.round, 2);
  f.client.disconnect();
});

test('host pause blocks launches and resumes; invalid destinations never reach simulation', async () => {
  const f = await fixture(); f.net.connect('guest'); f.client.hostStartMatch();
  f.client.setHostPaused(true);
  f.net.receive('guest', { t:'launch', round:1, ballId:1, toPit:1 });
  assert.equal(f.calls.filter(c => c.name === 'onClientLaunch').length, 0);
  f.client.setHostPaused(false);
  f.net.receive('guest', { t:'launch', round:1, ballId:1, toPit:99 });
  assert.equal(f.calls.filter(c => c.name === 'onClientLaunch').length, 0);
  f.net.receive('guest', { t:'launch', round:1, ballId:1, toPit:1 });
  assert.equal(f.calls.filter(c => c.name === 'onClientLaunch').length, 1);
  assert.deepEqual(f.net.sent.filter(p => p.msg.t === 'pause').map(p => p.msg.paused), [true,false]);
  f.client.disconnect();
});

test('lobby leadership survives host exit without moving rooms', async () => {
  const f = await fixture('guest','host','ABCD');
  f.net.receive('host',{ t:'roster',seats:['guest',null,'host',null],status:'lobby',round:0,paused:false });
  f.net.emit('disconnected',{ id:'host' });
  f.net.currentLeader = 'guest'; f.net.emit('leader','guest');
  assert.equal(f.client.isHost,true); assert.equal(f.client.state.status,'lobby');
  assert.equal(f.client.state.seats.includes('host'),false);
  assert.equal(f.client.state.roomCode,'ABCD'); f.client.disconnect();
});

test('60 complete simulation rounds emit valid protocol data and finite rankings', () => {
  for (let seed=1; seed<=60; seed++) {
    const cfg={seed,isDaily:false,humanPitId:2,mode:'solo',twist:ROUND_TWISTS[seed%3]};
    const sim=new BrawlSimulation(cfg);sim.startMatch(cfg);const bots=new BotController();let ends=0;
    assert.equal(sim.launchBall(1,2,99),false);
    for(let frame=0;frame<4200;frame++) {
      sim.step(1/60);bots.update(sim,1/60,0.25);
      const ball=sim.balls.find(b=>b.pitId===2&&b.state==='in_pit');
      if(ball)sim.launchBall(ball.id,2,ball.targetPit??getValidTargets(2,sim.diagonalsOpen)[0]);
      const events=sim.drainEvents();
      assert(isNetMessage({t:'events',round:1,events}),JSON.stringify(events));
      ends+=events.filter(e=>e.type==='match_end').length;
      if(frame%15===0)assert(isNetMessage({...sim.buildNetworkSnapshot(),round:1}));
    }
    assert.equal(sim.phase,'finished');assert.equal(ends,1);
  }
});

test('demo grants no ad rewards and production query cannot unlock cosmetics', async () => {
  const sdk=new PlatformSDK('demo'); await sdk.init();
  assert.equal(await sdk.requestRewardedAd(),false);assert.equal(sdk.canShowRewardedAd,false);
  assert.equal(new MetaManager().isPreviewMode,false);
  assert.equal(new URL(await sdk.createInviteUrl('ABCD')).searchParams.get('room'),'ABCD');
  assert.equal(new URL(await sdk.createInviteUrl('ABCD')).searchParams.has('preview'),false);
});

test('Poki ads reward only success, lock overlapping requests and suppress gameplay events', async () => {
  let resolveAd, starts=0;
  window.PokiSDK={init:async()=>{},gameplayStart:()=>starts++,rewardedBreak:()=>new Promise(resolve=>resolveAd=resolve)};
  const sdk=new PlatformSDK('poki'); await sdk.init();
  const pending=sdk.requestRewardedAd();
  assert.equal(sdk.isAdActive,true);sdk.gameplayStart();assert.equal(starts,0);
  assert.equal(await sdk.requestRewardedAd(),false);
  resolveAd(false);assert.equal(await pending,false);
  window.PokiSDK.rewardedBreak=async()=>true;assert.equal(await sdk.requestRewardedAd(),true);
  window.PokiSDK.rewardedBreak=async()=>{throw Error('blocked')};assert.equal(await sdk.requestRewardedAd(),false);
  assert.equal(sdk.isAdActive,false); delete window.PokiSDK;
});

test('CrazyGames initializes before integration and reads platform invites and mute changes', async () => {
  let initialized=false, room, joinListener, settingsListener;
  window.CrazyGames={SDK:{init:async()=>{initialized=true},game:{
    loadingStart:()=>assert(initialized), getInviteParam:()=> 'ABCD', isInstantMultiplayer:true,
    updateRoom:r=>room=r,addJoinRoomListener:cb=>joinListener=cb,addSettingsChangeListener:cb=>settingsListener=cb,
  }}};
  const sdk=new PlatformSDK('crazygames');let muted=false, invited;
  sdk.onPlatformMuteChange(m=>muted=m);sdk.onJoinRoom(code=>invited=code);await sdk.init();
  assert.equal(sdk.getRoomParam(),'ABCD');assert(sdk.isInstantMultiplayer());
  sdk.updateRoom('ABCD',true);assert.equal(room.roomId,'ABCD');
  joinListener({room:'WXYZ'});assert.equal(invited,'WXYZ');settingsListener({muteAudio:true});assert(muted);
  delete window.CrazyGames;
});

test('loading finish is delivered once even when the game loads before SDK initialization', async () => {
  let finish=0, resolveInit;
  window.PokiSDK={init:()=>new Promise(resolve=>resolveInit=resolve),gameLoadingFinished:()=>finish++};
  const sdk=new PlatformSDK('poki'), pending=sdk.init();
  sdk.gameLoadingFinished();assert.equal(finish,0);
  resolveInit();await pending;assert.equal(finish,1);
  sdk.gameLoadingFinished();assert.equal(finish,1);delete window.PokiSDK;
});

test('room updates wait for an advertisement to finish', async () => {
  let callbacks, updates=0;
  window.CrazyGames={SDK:{init:async()=>{},game:{updateRoom:()=>updates++},ad:{requestAd:(_kind,cb)=>callbacks=cb}}};
  const sdk=new PlatformSDK('crazygames');await sdk.init();
  const pending=sdk.requestRewardedAd();sdk.updateRoom('ABCD',true);assert.equal(updates,0);
  callbacks.adFinished();assert.equal(await pending,true);assert.equal(updates,1);
  delete window.CrazyGames;
});

test('paused keyboard input cannot launch a ball and pointer cancellation never flicks it', () => {
  const handlers={};
  globalThis.document={getElementById:()=>null};
  globalThis.HTMLInputElement=class {};
  globalThis.HTMLTextAreaElement=class {};
  window.addEventListener=(name,cb)=>handlers[name]=cb;
  const cfg={seed:1,isDaily:false,humanPitId:2,mode:'solo',twist:ROUND_TWISTS[0]};
  const sim=new BrawlSimulation(cfg);sim.startMatch(cfg,true);sim.balls[0].state='in_pit';
  let blocked=true, launches=0;
  const input=new BrawlInput({addEventListener(){}},{setAimPreview(){}},sim,()=>{launches++;return true},()=>blocked);
  const key={code:'ArrowUp',target:{},preventDefault(){}};
  handlers.keydown(key);assert.equal(launches,0);
  blocked=false;handlers.keydown(key);assert.equal(launches,1);
  handlers.keydown({...key,target:new HTMLInputElement()});assert.equal(launches,1);
  input.grabbedBallId=sim.balls[0].id;input.activePointerId=1;
  handlers.pointercancel({type:'pointercancel',pointerId:1});
  assert.equal(launches,1);assert.equal(input.grabbedBallId,null);
  delete globalThis.document;delete globalThis.HTMLInputElement;delete globalThis.HTMLTextAreaElement;
  delete window.addEventListener;
});
