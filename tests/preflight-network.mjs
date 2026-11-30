// Optional real WebRTC check. Install @roamhq/wrtc in a temporary tools directory,
// then set BBB_WRTC_MODULE to its lib/index.js path. Uses a temporary private room.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { default: wrtc } = await import(pathToFileURL(process.env.BBB_WRTC_MODULE));
Object.assign(globalThis, { RTCPeerConnection: wrtc.RTCPeerConnection, RTCSessionDescription: wrtc.RTCSessionDescription, RTCIceCandidate: wrtc.RTCIceCandidate });
globalThis.window = { setTimeout, clearTimeout, setInterval, clearInterval, addEventListener() {}, removeEventListener() {} };
const outfile = join(await mkdtemp(join(tmpdir(), 'bbb-live-')), 'game.mjs');
await build({ stdin: { contents: `export {Network} from '@poki/netlib'; export {MultiplayerClient} from './src/game/net'; export {BrawlSimulation} from './src/game/simulation'; export {BotController} from './src/game/bots'; export {ROUND_TWISTS,getValidTargets} from './src/game/constants';`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', outfile, define: { 'import.meta.env': JSON.stringify({ DEV: false }) } });
const { Network, MultiplayerClient, BrawlSimulation, BotController, ROUND_TWISTS, getValidTargets } = await import(pathToFileURL(outfile));
const peers = [], evidence = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(predicate, label, timeout = 15000) {
  const start = Date.now();
  while (!predicate()) { if (Date.now() - start > timeout) throw Error(`Timed out: ${label}; ${JSON.stringify(peers.map(p=>({name:p.name,state:p.client.state})))}`); await sleep(20); }
}
async function connect(name, code, privateHost = false) {
  const p = { name, sim: null, paused: false, ends: 0, snapshots: 0, launches: 0, client: null, bots: new BotController() };
  p.client = new MultiplayerClient({
    onLobbyChange() {}, onHostDisconnected() { p.hostExited = true; },
    onHostPause(paused, reason) { p.paused = paused; p.pauseReason = reason; },
    onReturnToLobby() { p.returned = true; p.sim = null; },
    onMatchStart(seed, twist, humanPitId) {
      p.sim = new BrawlSimulation({seed,twist:ROUND_TWISTS[twist],humanPitId,isDaily:false,mode:'multiplayer'});
      p.sim.startMatch(p.sim.config); p.bots.reset();
    },
    onClientLaunch(seat, ballId, target) { if (p.sim.launchBall(ballId,seat,target)) p.launches++; },
    onSnapshot(snap) { p.snapshots++; p.sim?.applyNetworkSnapshot(snap); },
    onEvents(events) { const end=events.find(e=>e.type==='match_end'); if(end) { p.rankings=end.rankings; p.ends++; p.client.markMatchFinished(); } },
  }, () => {
    // NODE_ENV=test enables Netlib's explicit SDP offer/answer support for native wrtc.
    const net = new Network('b15b45b0-0001-4b88-9a21-5a99f0b00101', undefined, 'wss://netlib.poki.io/v0/signaling');
    if (process.env.BBB_NET_DEBUG) {
      Object.defineProperty(net, 'log', { get: () => (...args) => console.error(name, ...args), set() {} });
      net.on('rtcerror', e => console.error(name, 'RTC', e));
      net.on('signalingerror', e => console.error(name, 'signaling', e));
    }
    if (privateHost) net.joinOrCreate = async () => ({ code: await net.create({public:false,maxPlayers:4,codeFormat:'short',codeLength:4,canUpdateBy:'leader',customData:{bbbProtocol:2}}), customData:{bbbProtocol:2} });
    return net;
  });
  peers.push(p); await p.client.connectAndMatchmake(code); return p;
}
let tick, drive;
try {
  const host=await connect('host',undefined,true),code=host.client.state.roomCode;
  assert(code);const a=await connect('guest-a',code.toLowerCase());const humans=[host,a];
  const botLaunches=[0,0,0,0];
  tick=setInterval(()=>{
    if(!host.sim||host.paused||host.client.state.status!=='playing')return;
    host.sim.step(1/60);host.bots.update(host.sim,1/60,.25,host.client.getHumanSeatSet());
    const events=host.sim.drainEvents();
    for(const e of events)if(e.type==='ball_launch'&&!host.client.getHumanSeatSet().has(e.fromPit))botLaunches[e.fromPit]++;
    host.client.broadcastEvents(events);
    const end=events.find(e=>e.type==='match_end');
    if(end){host.rankings=end.rankings;host.ends++;host.client.markMatchFinished();}
    else if(!host.lastSnapshotAt||Date.now()-host.lastSnapshotAt>=50){host.lastSnapshotAt=Date.now();host.client.broadcastSnapshot(host.sim.buildNetworkSnapshot());}
    for(const p of humans.slice(1))if(!p.paused)p.sim?.stepClientVisuals(1/60);
  },16);
  drive=setInterval(()=>{
    if(host.paused||host.client.state.status!=='playing')return;
    for(const p of humans){
      if(p.client.state.status!=='playing'||!p.sim)continue;
      const ball=p.sim.balls.find(b=>b.pitId===p.sim.humanPitId&&b.state==='in_pit'&&b.kind==='bomb')
        ??p.sim.balls.find(b=>b.pitId===p.sim.humanPitId&&b.state==='in_pit');
      if(!ball)continue;
      const targets=getValidTargets(p.sim.humanPitId,p.sim.diagonalsOpen).filter(t=>!(ball.kind==='bomb'&&ball.noReturnTimer>0&&ball.lastSenderPit===t));
      const target=targets.includes(ball.targetPit)?ball.targetPit:targets[0];if(target===undefined)continue;
      if(p===host)host.sim.launchBall(ball.id,p.sim.humanPitId,target);else p.client.sendLaunchToHost(ball.id,target);
    }
  },140);
  for(const count of [2,3,4]) {
    if(count>2)humans.push(await connect(`guest-${count-1}`,code));
    await until(()=>humans.every(p=>p.client.state.status==='lobby'&&p.client.getHumanSeatSet().size===count),`${count}-player roster`);
    if(count===4){const fifth=await connect('fifth',code);assert.equal(fifth.client.state.status,'error');assert.match(fifth.client.state.errorMsg,/full/i);fifth.client.disconnect();}
    const ends=humans.map(p=>p.ends+1);host.client.hostStartMatch();
    await until(()=>humans.every(p=>p.client.state.status==='playing'),`${count}-player start`);
    if(count===2){
      await until(()=>host.sim.elapsed>2,'initial shared play');
      host.client.setHostPaused(true);await until(()=>a.paused,'explicit pause');
      const before=host.sim.elapsed;await sleep(250);assert.equal(host.sim.elapsed,before);
      host.client.setHostPaused(false);await until(()=>!a.paused,'explicit resume');
      const late=await connect('late',code);await until(()=>late.client.state.status==='error','late rejection');assert.match(late.client.state.errorMsg,/started/);late.client.disconnect();
      const net=host.client.net,original=net.broadcast;net.broadcast=()=>{};
      await until(()=>a.paused&&/interrupted/i.test(a.pauseReason),'silent connection loss detection',8000);
      net.broadcast=original;await until(()=>!a.paused,'connection recovery');
      evidence.push({check:'shared pause/resume, late-join rejection and recovery from missing host traffic',passed:true});
    }
    await until(()=>humans.every((p,i)=>p.ends===ends[i]),`${count}-player complete round`,75000);
    assert(humans.every(p=>JSON.stringify(p.rankings)===JSON.stringify(host.rankings)));
    assert(humans.every(p=>host.rankings.find(r=>r.pitId===p.client.state.mySeat).correctDeliveries>0));
    evidence.push({check:`${count}-human complete round at 60 simulation ticks and 20 Hz snapshots`,passed:true,rankings:host.rankings.map(r=>({pit:r.pitId,score:r.finalScore,deliveries:r.correctDeliveries})),botSeats:[0,1,2,3].filter(i=>!host.client.getHumanSeatSet().has(i)),botLaunches:[...botLaunches]});
    a.client.requestRematch();await until(()=>humans.every(p=>p.client.state.status==='lobby'&&p.client.state.roomCode===code&&p.client.getHumanSeatSet().size===count),`${count}-player same-room rematch`);
  }
  host.client.hostStartMatch();await until(()=>humans.every(p=>p.client.state.status==='playing'),'fourth round start');
  await until(()=>host.sim.elapsed>2,'fourth round progress');
  const leaver=humans.pop(),seat=leaver.client.state.mySeat,previous=botLaunches[seat];leaver.client.disconnect();
  await until(()=>host.client.getHumanSeatSet().size===3&&botLaunches[seat]>previous,'real bot takeover',12000);
  evidence.push({check:'guest departure handed seat to an active bot during play',passed:true,seat});
  host.client.disconnect();await until(()=>humans.slice(1).every(p=>p.hostExited),'host exit recovery');
  const leader=await connect('lobby-host',undefined,true),room=leader.client.state.roomCode;
  const x=await connect('lobby-a',room),y=await connect('lobby-b',room);
  await until(()=>[leader,x,y].every(p=>p.client.getHumanSeatSet().size===3),'leadership test roster');
  leader.client.disconnect();
  await until(()=>[x,y].every(p=>p.client.state.status==='lobby'&&p.client.getHumanSeatSet().size===2)&&[x,y].filter(p=>p.client.isHost).length===1,'lobby leadership and follower roster');
  evidence.push({check:'active host exit recovers; waiting-room leadership preserves remaining group',passed:true});
  const report={passed:true,context:'Real native WebRTC peers on one computer, hosted signaling, paced simulation; not cross-network physical mobile.',room:code,evidence};
  if(process.env.BBB_EVIDENCE_OUTPUT)await writeFile(process.env.BBB_EVIDENCE_OUTPUT,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}catch(error){console.error(error);process.exitCode=1;}
finally{clearInterval(tick);clearInterval(drive);for(const p of peers)p.client.disconnect();await sleep(500);process.exit(process.exitCode||0);}
