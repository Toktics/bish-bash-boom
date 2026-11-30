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
    onHostPause(paused) { p.paused = paused; },
    onReturnToLobby() { p.returned = true; p.sim = null; },
    onMatchStart(seed, twist, humanPitId) {
      p.sim = new BrawlSimulation({seed,twist:ROUND_TWISTS[twist],humanPitId,isDaily:false,mode:'multiplayer'});
      p.sim.startMatch(p.sim.config); p.bots.reset();
    },
    onClientLaunch(seat, ballId, target) { if (p.sim.launchBall(ballId,seat,target)) p.launches++; },
    onSnapshot(snap) { p.snapshots++; p.sim?.applyNetworkSnapshot(snap); },
    onEvents(events) { if (events.some(e=>e.type==='match_end')) { p.ends++; p.client.markMatchFinished(); } },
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
let tick;
try {
  const host = await connect('host', undefined, true), code = host.client.state.roomCode;
  assert(code); const a = await connect('guest-a', code.toLowerCase()), b = await connect('guest-b', code);
  await until(()=>[host,a,b].every(p=>p.client.state.status==='lobby'&&p.client.getHumanSeatSet().size===3),'three-player roster');
  evidence.push({check:'three real WebRTC peers joined by lowercase/uppercase code',code,seats:host.client.state.seats});
  host.client.hostStartMatch(); await until(()=>a.sim&&b.sim,'all peers started');
  tick=setInterval(()=>{
    if(!host.sim||host.paused||host.client.state.status!=='playing') return;
    host.sim.step(0.05);host.bots.update(host.sim,0.05,0.25,host.client.getHumanSeatSet());
    const events=host.sim.drainEvents();host.client.broadcastEvents(events);
    if(events.some(e=>e.type==='match_end')) {host.ends++;host.client.markMatchFinished();}
    else host.client.broadcastSnapshot(host.sim.buildNetworkSnapshot());
  },10);
  await until(()=>a.snapshots>5&&b.snapshots>5,'shared snapshots');
  host.client.setHostPaused(true);await until(()=>a.paused&&b.paused,'shared pause');
  const elapsed=host.sim.elapsed;await sleep(200);assert.equal(host.sim.elapsed,elapsed);
  host.client.setHostPaused(false);await until(()=>!a.paused&&!b.paused,'shared resume');
  evidence.push({check:'shared pause blocks progress and resumes on all peers',passed:true});
  const late=await connect('late-arrival',code);await until(()=>late.client.state.status==='error','ongoing round rejection');
  assert.match(late.client.state.errorMsg,/started/);late.client.disconnect();
  evidence.push({check:'late direct join rejected explicitly',passed:true});
  await until(()=>a.sim.balls.some(ball=>ball.pitId===a.sim.humanPitId&&ball.state==='in_pit'),'guest ball');
  const attempt=setInterval(()=>{const ball=a.sim?.balls.find(ball=>ball.pitId===a.sim.humanPitId&&ball.state==='in_pit');if(ball)a.client.sendLaunchToHost(ball.id,ball.targetPit??getValidTargets(a.sim.humanPitId,a.sim.diagonalsOpen)[0]);},30);
  await until(()=>host.launches>0,'guest input accepted');clearInterval(attempt);
  evidence.push({check:'remote guest input accepted by authoritative host',passed:true});
  await until(()=>host.ends===1&&a.ends===1&&b.ends===1,'one complete shared round',25000);
  evidence.push({check:'all three peers received exactly one match end',ends:[host.ends,a.ends,b.ends],botScore:host.sim.players[3].score});
  assert(host.sim.players[3].score>0);
  a.client.requestRematch();await until(()=>[host,a,b].every(p=>p.client.state.status==='lobby'),'same-room rematch');
  assert([host,a,b].every(p=>p.client.state.roomCode===code&&p.client.getHumanSeatSet().size===3));
  evidence.push({check:'guest requested rematch retains all three players and room',passed:true});
  const fourth=await connect('fourth',code);await until(()=>fourth.client.state.status==='lobby'&&host.client.getHumanSeatSet().size===4,'four-player roster');
  const fifth=await connect('fifth',code);await until(()=>fifth.client.state.status==='error','full-room rejection');
  evidence.push({check:'four-player room accepts fourth and rejects fifth',passed:true,error:fifth.client.state.errorMsg});
  fourth.client.disconnect();await until(()=>host.client.getHumanSeatSet().size===3,'departed guest frees seat');
  host.client.hostStartMatch();await until(()=>a.client.state.status==='playing'&&b.client.state.status==='playing','second round');
  host.client.disconnect();await until(()=>a.hostExited&&b.hostExited,'host exit recovery');
  evidence.push({check:'host exits running match; remaining peers recover explicitly',passed:true});
  const discoveryHost=await connect('public-host'), discoveryGuest=await connect('public-guest');
  await until(()=>discoveryGuest.client.state.status==='lobby'&&discoveryHost.client.getHumanSeatSet().size===2,'public discovery with protocol filter');
  assert.equal(discoveryHost.client.state.roomCode,discoveryGuest.client.state.roomCode);
  evidence.push({check:'public matchmaking discovers compatible build and joins same room',passed:true});
  if(process.env.BBB_EVIDENCE_OUTPUT)await writeFile(process.env.BBB_EVIDENCE_OUTPUT,JSON.stringify({passed:true,evidence},null,2)+'\n');
  console.log(JSON.stringify({passed:true,evidence},null,2));
} catch(error) { console.error(error);process.exitCode=1; }
finally { clearInterval(tick);for(const p of peers)p.client.disconnect();await sleep(500);process.exit(process.exitCode||0); }
