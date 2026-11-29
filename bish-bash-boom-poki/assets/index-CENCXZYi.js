(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();class Tc{gameplayActive=!1;loadingFinishedSent=!1;initStarted=!1;async init(){if(!this.initStarted){this.initStarted=!0;try{window.PokiSDK?.init&&await Promise.race([window.PokiSDK.init().catch(()=>{}),new Promise(t=>window.setTimeout(t,2500))])}catch{}}}gameLoadingFinished(){if(!this.loadingFinishedSent){this.loadingFinishedSent=!0;try{window.PokiSDK?.gameLoadingFinished?.()}catch{}}}gameplayStart(){if(!this.gameplayActive){this.gameplayActive=!0;try{window.PokiSDK?.gameplayStart?.(),window.CrazyGames?.SDK?.game?.gameplayStart?.()}catch{}}}gameplayStop(){if(this.gameplayActive){this.gameplayActive=!1;try{window.PokiSDK?.gameplayStop?.(),window.CrazyGames?.SDK?.game?.gameplayStop?.()}catch{}}}happytime(){try{window.CrazyGames?.SDK?.game?.happytime?.()}catch{}}isPlatformAudioMuted(){try{return new URLSearchParams(window.location.search).get("muteAudio")==="true"?!0:window.CrazyGames?.SDK?.game?.settings?.muteAudio===!0}catch{return!1}}onPlatformMuteChange(t){try{window.CrazyGames?.SDK?.game?.addSettingsChangeListener?.(e=>{t(e.muteAudio===!0)})}catch{}}async commercialBreak(){this.gameplayStop();try{if(window.PokiSDK?.commercialBreak){await window.PokiSDK.commercialBreak();return}window.CrazyGames?.SDK?.ad?.requestAd&&await new Promise(t=>{window.CrazyGames.SDK.ad.requestAd("midgame",{adFinished:()=>t(),adError:()=>t()})})}catch{}}async requestRewardedAd(){this.gameplayStop();try{if(window.PokiSDK?.rewardedBreak)return await window.PokiSDK.rewardedBreak();if(window.CrazyGames?.SDK?.ad?.requestAd)return await new Promise(t=>{window.CrazyGames.SDK.ad.requestAd("rewarded",{adFinished:()=>t(!0),adError:()=>t(!1)})})}catch{return!1}return!0}async createInviteUrl(t){try{if(window.PokiSDK?.shareableURL)return await window.PokiSDK.shareableURL({room:t});if(window.CrazyGames?.SDK?.game?.inviteLink)return window.CrazyGames.SDK.game.inviteLink({room:t})}catch{}const e=new URL(window.location.href);return e.searchParams.set("room",t),e.toString()}getRoomParam(){try{const t=window.PokiSDK?.getURLParam?.("room");return t||new URLSearchParams(window.location.search).get("room")}catch{return null}}readStorage(t){try{return window.localStorage.getItem(t)}catch{return null}}writeStorage(t,e){try{window.localStorage.setItem(t,e)}catch{}}}const Jt=new Tc,ao="bbb_audio_prefs_v1";class Ac{ctx=null;bgm=null;bgmModeScale=.24;adPaused=!1;platformMuted=!1;lastBounceAt=0;prefs;constructor(){this.prefs=this.loadPrefs(),this.platformMuted=Jt.isPlatformAudioMuted(),Jt.onPlatformMuteChange(t=>this.setPlatformMuted(t)),document.addEventListener("visibilitychange",()=>{document.hidden?(this.bgm?.pause(),this.ctx?.suspend().catch(()=>{})):this.syncAudioState()})}loadPrefs(){const t=Jt.readStorage(ao);if(t)try{const e=JSON.parse(t);return{musicOn:e.musicOn!==!1,sfxOn:e.sfxOn!==!1,musicVolume:typeof e.musicVolume=="number"?Math.max(0,Math.min(1,e.musicVolume)):.75}}catch{}return{musicOn:!0,sfxOn:!0,musicVolume:.75}}savePrefs(){Jt.writeStorage(ao,JSON.stringify(this.prefs))}get effectiveMusicOn(){return this.prefs.musicOn&&this.prefs.musicVolume>0&&!this.platformMuted&&!this.adPaused&&!document.hidden}get effectiveSfxOn(){return this.prefs.sfxOn&&!this.platformMuted&&!this.adPaused&&!document.hidden}get effectiveBgmVolume(){return Math.max(0,Math.min(1,this.bgmModeScale*this.prefs.musicVolume))}syncAudioState(){this.effectiveSfxOn?this.ctx?.resume().catch(()=>{}):this.ctx?.suspend().catch(()=>{}),this.bgm&&(this.effectiveMusicOn?(this.bgm.volume=this.effectiveBgmVolume,this.bgm.paused&&this.bgm.play().catch(()=>{})):this.bgm.pause())}setPlatformMuted(t){this.platformMuted=t,this.syncAudioState()}unlock(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;t&&(this.ctx=new t)}this.ensureBgmPlaying(),this.syncAudioState()}ensureBgmPlaying(){if(this.effectiveMusicOn){if(!this.bgm){const t=new Audio("./bgm.mp3");t.loop=!0,t.preload="none",t.volume=this.effectiveBgmVolume,this.bgm=t}this.bgm.volume=this.effectiveBgmVolume,this.bgm.paused&&this.bgm.play().catch(()=>{})}}setBgmMode(t){this.bgmModeScale=t==="frenzy"?.5:t==="play"?.4:.26,this.bgm&&this.effectiveMusicOn&&(this.bgm.volume=this.effectiveBgmVolume)}setAdPaused(t){this.adPaused=t,this.syncAudioState()}setMusicEnabled(t){this.prefs.musicOn=t,t&&this.prefs.musicVolume<=0&&(this.prefs.musicVolume=.5),this.savePrefs(),t&&this.ensureBgmPlaying(),this.syncAudioState()}setMusicVolume(t){const e=Math.max(0,Math.min(1,t));e<=0?this.prefs.musicOn=!1:(this.prefs.musicOn=!0,this.prefs.musicVolume=e),this.savePrefs(),this.prefs.musicOn&&this.ensureBgmPlaying(),this.syncAudioState()}setSfxEnabled(t){this.prefs.sfxOn=t,this.savePrefs(),this.syncAudioState()}ready(){return!this.effectiveSfxOn||!this.ctx?null:this.ctx.state!=="running"?(this.ctx.resume().catch(()=>{}),null):this.ctx}playPlasticClack(t=.6){const e=this.ready();if(!e)return;const n=e.currentTime;if(n-this.lastBounceAt<.035)return;this.lastBounceAt=n;const i=e.createOscillator(),r=e.createGain();i.type="triangle";const a=260+Math.random()*140;i.frequency.setValueAtTime(a*1.4,n),i.frequency.exponentialRampToValueAtTime(a*.65,n+.055);const o=Math.min(.16,.04+t*.11);r.gain.setValueAtTime(o,n),r.gain.exponentialRampToValueAtTime(.001,n+.065),i.connect(r),r.connect(e.destination),i.start(n),i.stop(n+.07)}playBoing(t=!1,e=!1){const n=this.ready();if(!n)return;const i=n.currentTime,r=n.createOscillator(),a=n.createGain();r.type=e?"sawtooth":"sine";const o=e?150:t?260:210,l=e?320:t?640:480;r.frequency.setValueAtTime(o,i),r.frequency.exponentialRampToValueAtTime(l,i+.14),a.gain.setValueAtTime(e?.12:.16,i),a.gain.exponentialRampToValueAtTime(.001,i+.18),r.connect(a),a.connect(n.destination),r.start(i),r.stop(i+.19)}playScorePop(t,e=!1){const n=this.ready();if(!n)return;const i=n.currentTime,r=[0,2,4,7,9,12,14,16,19,21,24],a=Math.min(r.length-1,Math.max(0,t-1)),o=440*Math.pow(2,r[a]/12);(e?[o,o*1.25,o*1.5]:[o,o*1.5]).forEach((c,h)=>{const u=n.createOscillator(),d=n.createGain();u.type=e?"triangle":"sine";const f=i+h*.045;u.frequency.setValueAtTime(c,f),d.gain.setValueAtTime(e?.18:.14,f),d.gain.exponentialRampToValueAtTime(.001,f+(e?.3:.18)),u.connect(d),d.connect(n.destination),u.start(f),u.stop(f+(e?.32:.2))})}playExplosion(){const t=this.ready();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="sawtooth",n.frequency.setValueAtTime(140,e),n.frequency.exponentialRampToValueAtTime(32,e+.38),i.gain.setValueAtTime(.28,e),i.gain.exponentialRampToValueAtTime(.001,e+.42),n.connect(i),i.connect(t.destination),n.start(e),n.stop(e+.44);const r=Math.floor(t.sampleRate*.32),a=t.createBuffer(1,r,t.sampleRate),o=a.getChannelData(0);for(let u=0;u<r;u++)o[u]=(Math.random()*2-1)*(1-u/r);const l=t.createBufferSource();l.buffer=a;const c=t.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(900,e);const h=t.createGain();h.gain.setValueAtTime(.22,e),h.gain.exponentialRampToValueAtTime(.001,e+.32),l.connect(c),c.connect(h),h.connect(t.destination),l.start(e)}playChunkyClick(t=1){const e=this.ready();if(!e)return;const n=e.currentTime,i=e.createOscillator(),r=e.createGain();i.type="square",i.frequency.setValueAtTime(920*t,n),i.frequency.exponentialRampToValueAtTime(180*t,n+.045),r.gain.setValueAtTime(.22,n),r.gain.exponentialRampToValueAtTime(.001,n+.055),i.connect(r),r.connect(e.destination),i.start(n),i.stop(n+.06);const a=e.createOscillator(),o=e.createGain();a.type="sine",a.frequency.setValueAtTime(190*t,n),a.frequency.exponentialRampToValueAtTime(65,n+.075),o.gain.setValueAtTime(.25,n),o.gain.exponentialRampToValueAtTime(.001,n+.085),a.connect(o),o.connect(e.destination),a.start(n),a.stop(n+.09)}playTimesUp(){const t=this.ready();if(!t)return;const e=t.currentTime;for(const n of[220,277.18,329.63]){const i=t.createOscillator(),r=t.createGain();i.type="sawtooth",i.frequency.setValueAtTime(n,e),i.frequency.linearRampToValueAtTime(n*.92,e+.55);const a=t.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(1100,e),r.gain.setValueAtTime(.11,e),r.gain.exponentialRampToValueAtTime(.001,e+.6),i.connect(a),a.connect(r),r.connect(t.destination),i.start(e),i.stop(e+.62)}}playCoinChime(){const t=this.ready();if(!t)return;const e=t.currentTime;[880,1174.66,1567.98].forEach((n,i)=>{const r=t.createOscillator(),a=t.createGain();r.type="triangle";const o=e+i*.055;r.frequency.setValueAtTime(n,o),a.gain.setValueAtTime(.15,o),a.gain.exponentialRampToValueAtTime(.001,o+.22),r.connect(a),a.connect(t.destination),r.start(o),r.stop(o+.24)})}playBannerStinger(t){const e=this.ready();if(!e)return;const n=e.currentTime;(t==="ready"?[330,440]:t==="brawl"?[440,554.37,659.25,880]:t==="ffa"?[523.25,659.25,783.99,1046.5]:[660]).forEach((r,a)=>{const o=e.createOscillator(),l=e.createGain();o.type=t==="countdown"?"sine":"triangle";const c=n+a*.06;o.frequency.setValueAtTime(r,c),l.gain.setValueAtTime(t==="countdown"?.14:.16,c),l.gain.exponentialRampToValueAtTime(.001,c+(t==="countdown"?.12:.28)),o.connect(l),l.connect(e.destination),o.start(c),o.stop(c+.3)})}}const _n=4.45,he=3.45,oo=.72,Cl=.72,Cc=.78,Ni=60,zs=14,lo=5,Rc=15,wt=[{id:0,name:"BULLY",colourName:"RED",hex:"#f02438",hexNum:15737912,rimHex:"#ff4759",emblem:"star",mascotImg:"./char-red-idle.webp?v=3",mascotSprites:{idle:"./char-red-idle.webp?v=3",smug:"./char-red-smug.webp?v=3",panic:"./char-red-panic.webp?v=3",soot:"./char-red-soot.webp?v=3",cheer:"./char-red-cheer.webp?v=3"},mascotAltSprites:{idle:"./char-red-idle-alt.webp?v=3",smug:"./char-red-smug-alt.webp?v=3",panic:"./char-red-panic-alt.webp?v=3"},x:-_n,z:-_n,personality:"bully",isHuman:!1},{id:1,name:"SNIPER",colourName:"YELLOW",hex:"#ffe814",hexNum:16771092,rimHex:"#fff04d",emblem:"crown",mascotImg:"./char-yellow-idle.webp?v=3",mascotSprites:{idle:"./char-yellow-idle.webp?v=3",smug:"./char-yellow-smug.webp?v=3",panic:"./char-yellow-panic.webp?v=3",soot:"./char-yellow-soot.webp?v=3",cheer:"./char-yellow-cheer.webp?v=3"},mascotAltSprites:{idle:"./char-yellow-idle-alt.webp?v=3",smug:"./char-yellow-smug-alt.webp?v=3",panic:"./char-yellow-panic-alt.webp?v=3"},x:_n,z:-_n,personality:"sniper",isHuman:!1},{id:2,name:"YOU",colourName:"GREEN",hex:"#72e014",hexNum:7528468,rimHex:"#92f533",emblem:"skull",mascotImg:"./char-green-idle.webp?v=3",mascotSprites:{idle:"./char-green-idle.webp?v=3",smug:"./char-green-smug.webp?v=3",panic:"./char-green-panic.webp?v=3",soot:"./char-green-soot.webp?v=3",cheer:"./char-green-cheer.webp?v=3"},mascotAltSprites:{idle:"./char-green-idle-alt.webp?v=3",smug:"./char-green-smug-alt.webp?v=3",panic:"./char-green-panic-alt.webp?v=3"},x:-_n,z:_n,personality:"human",isHuman:!0},{id:3,name:"CHAOS",colourName:"BLUE",hex:"#00b4ff",hexNum:46335,rimHex:"#38cbff",emblem:"bolt",mascotImg:"./char-blue-idle.webp?v=3",mascotSprites:{idle:"./char-blue-idle.webp?v=3",smug:"./char-blue-smug.webp?v=3",panic:"./char-blue-panic.webp?v=3",soot:"./char-blue-soot.webp?v=3",cheer:"./char-blue-cheer.webp?v=3"},mascotAltSprites:{idle:"./char-blue-idle-alt.webp?v=3",smug:"./char-blue-smug-alt.webp?v=3",panic:"./char-blue-panic-alt.webp?v=3"},x:_n,z:_n,personality:"chaos",isHuman:!1}],Br={0:[1,2],1:[0,3],2:[0,3],3:[1,2]},_i={0:3,1:2,2:1,3:0};function Pc(s,t){return _i[s]===t}function kr(s,t){const e=Br[s];return t?[e[0],e[1],_i[s]]:[e[0],e[1]]}function er(s){return s>=18?6:s>=13?5:s>=9?4:s>=5?3:s>=2?2:1}function Lc(s){const t=[0,2,5,9,13,18];for(let e=0;e<t.length-1;e++)if(s<t[e+1]){const n=t[e+1]-t[e];return{current:s-t[e],nextAt:n,ratio:(s-t[e])/n}}return{current:1,nextAt:1,ratio:1}}const In=[{id:"standard",label:"CLASSIC BRAWL",description:"Pure 60-second arena chaos"},{id:"gold_rush",label:"GOLD RUSH!",description:"Extra 2× Golden Balls drop in!"},{id:"bomb_blitz",label:"BOMB BLITZ!",description:"Faster hot-potato bomb drops!"}];class Ic{cooldowns={0:1.2,1:1.35,2:1.25,3:1.15};reset(){this.cooldowns={0:1.15,1:1.35,2:1.22,3:1.1}}update(t,e,n=.25,i){if(!t.isPlayable()||t.awaitingFirstFlick)return;const r=Math.max(0,Math.min(1,n));for(const a of wt){if(a.id===t.humanPitId||i&&i.has(a.id))continue;const o=a.id;if(t.players[o].stunTimer>0||(this.cooldowns[o]-=e,this.cooldowns[o]>0))continue;const c=t.balls.filter(_=>_.pitId===o&&_.state==="in_pit");if(c.length===0){this.cooldowns[o]=.45;continue}const h=this.pickMove(t,o,c,r);h&&t.launchBall(h.ball.id,o,h.target);const u=1-r*.34,d=t.phase==="frenzy"?.78:t.phase==="ffa1"?.86:1,f=a.personality==="chaos"?t.rng.range(1.08,1.68):a.personality==="sniper"?t.rng.range(1.16,1.78):t.rng.range(1.12,1.72),g=c.length>=9?.8:1;this.cooldowns[o]=f*u*d*g}}pickMove(t,e,n,i){const r=kr(e,t.diagonalsOpen),a=wt[e].personality,o=n.find(g=>g.kind==="bomb");if(o){const g=o.noReturnTimer>0&&o.lastSenderPit!==null?r.filter(_=>_!==o.lastSenderPit):r;if(g.length>0){const _=this.pickLeaderOrRandom(t,g,a==="bully"?.85:.55);return{ball:o,target:_}}}const l=n.find(g=>g.kind==="golden");if(l)return{ball:l,target:this.pickLeaderOrRandom(t,r,.5)};const h=(a==="bully"?.22:a==="chaos"?.24:.16)*(1-i*.65);if(t.rng.next()<h){const g=t.rng.pick(n),_=r.filter(m=>m!==g.targetPit);if(_.length>0)return{ball:g,target:t.rng.pick(_)}}const u=n.filter(g=>g.targetPit!==null&&r.includes(g.targetPit));if(u.length>0){const g=t.rng.pick(u);return{ball:g,target:g.targetPit}}const d=t.rng.pick(n),f=this.pickLeaderOrRandom(t,r,.5);return{ball:d,target:f}}pickLeaderOrRandom(t,e,n){if(t.rng.next()<n){let i=e[0],r=-1;for(const a of e){const o=t.players[a].score;o>r&&(r=o,i=a)}return i}return t.rng.pick(e)}}const Zn=[{id:"bronze",name:"BRONZE",icon:"🥉",minTrophies:0,color:"#e39652"},{id:"silver",name:"SILVER",icon:"🥈",minTrophies:100,color:"#d4e2f7"},{id:"gold",name:"GOLD",icon:"🥇",minTrophies:250,color:"#ffe033"},{id:"platinum",name:"PLATINUM",icon:"💎",minTrophies:450,color:"#5ce8ff"},{id:"diamond",name:"DIAMOND",icon:"👑",minTrophies:700,color:"#c47dff"},{id:"legend",name:"BOOM LEGEND",icon:"🔥",minTrophies:1e3,color:"#ff4759"}],Hs=[{id:"cobalt",name:"GAME SHOW",cost:0,previewGrad:"linear-gradient(135deg, #224db8, #0d2057)",bgHex:793418,floorCenter:"#224db8",floorMid:"#14307c",floorEdge:"#08143b",rayColor:"rgba(130, 195, 255, 0.055)",ringColor:"rgba(160, 212, 255, 0.12)",pitBedHex:857910,collarHex:1451862},{id:"lava",name:"LAVA PIT",cost:200,previewGrad:"linear-gradient(135deg, #c92a14, #3d0c08)",bgHex:2361350,floorCenter:"#8f220e",floorMid:"#4f100a",floorEdge:"#1c0504",rayColor:"rgba(255, 145, 50, 0.065)",ringColor:"rgba(255, 160, 70, 0.14)",pitBedHex:2034185,collarHex:3872016},{id:"neon",name:"CYBER ARCADE",cost:400,previewGrad:"linear-gradient(135deg, #6214b8, #120933)",bgHex:1115950,floorCenter:"#4b1699",floorMid:"#240b59",floorEdge:"#0c0424",rayColor:"rgba(210, 110, 255, 0.06)",ringColor:"rgba(90, 235, 255, 0.16)",pitBedHex:1116713,collarHex:2495570},{id:"candy",name:"CANDY POP",cost:600,previewGrad:"linear-gradient(135deg, #ff4d94, #5c166b)",bgHex:2820925,floorCenter:"#b82574",floorMid:"#681554",floorEdge:"#270833",rayColor:"rgba(255, 190, 230, 0.07)",ringColor:"rgba(255, 225, 140, 0.16)",pitBedHex:2165296,collarHex:4527705}],Rl=[{id:"plastic",name:"TOY GLOSS",cost:0,desc:"Classic glossy ball-pit spheres"},{id:"chrome",name:"CHROME PINBALL",cost:250,desc:"Metallic mirror-shine spheres"},{id:"neon",name:"NEON PULSE",cost:450,desc:"Electric arcade glow rims"},{id:"billiard",name:"POOL PRO",cost:650,desc:"Crisp white-ringed pool balls"}],co="bbb_meta_profile_v2";function ho(){return[{id:"q_matches",kind:"matches",label:"Score 20 colour matches",target:20,progress:0,reward:120,claimed:!1},{id:"q_bombs",kind:"bombs",label:"Pass 4 hot-potato bombs",target:4,progress:0,reward:150,claimed:!1},{id:"q_streak",kind:"streak",label:"Hit a 5+ match streak",target:5,progress:0,reward:180,claimed:!1}]}function Dc(s,t){const e=`q_${s}_${Date.now()}_${Math.floor(Math.random()*999)}`;if(s==="matches"){const n=25+t*10;return{id:e,kind:s,label:`Score ${n} colour matches`,target:n,progress:0,reward:140+t*25,claimed:!1}}if(s==="bombs"){const n=5+t*2;return{id:e,kind:s,label:`Pass ${n} hot-potato bombs`,target:n,progress:0,reward:160+t*25,claimed:!1}}if(s==="streak"){const n=Math.min(12,6+t*2);return{id:e,kind:s,label:`Hit a ${n}+ match streak`,target:n,progress:0,reward:190+t*30,claimed:!1}}return s==="sweeps"?{id:e,kind:s,label:"Score a Clean Sweep",target:1,progress:0,reward:220,claimed:!1}:{id:e,kind:"wins",label:"Win 1st Place in a Brawl",target:1,progress:0,reward:250,claimed:!1}}function zr(s){let t=Zn[0],e=Zn[1];for(let i=0;i<Zn.length;i++)s>=Zn[i].minTrophies&&(t=Zn[i],e=Zn[i+1]??null);if(!e)return{tier:t,nextTier:null,progressRatio:1};const n=e.minTrophies-t.minTrophies;return{tier:t,nextTier:e,progressRatio:Math.max(0,Math.min(1,(s-t.minTrophies)/n))}}class Uc{profile;constructor(){this.profile=this.load()}load(){const t=Jt.readStorage(co);if(t)try{const e=JSON.parse(t);return{coins:typeof e.coins=="number"?e.coins:100,trophies:typeof e.trophies=="number"?e.trophies:0,wins:typeof e.wins=="number"?e.wins:0,gamesPlayed:typeof e.gamesPlayed=="number"?e.gamesPlayed:0,bestScore:typeof e.bestScore=="number"?e.bestScore:0,selectedPit:e.selectedPit??2,selectedArena:e.selectedArena??"cobalt",selectedBallStyle:e.selectedBallStyle??"plastic",unlockedArenas:Array.isArray(e.unlockedArenas)?e.unlockedArenas:["cobalt"],unlockedBallStyles:Array.isArray(e.unlockedBallStyles)?e.unlockedBallStyles:["plastic"],quests:Array.isArray(e.quests)&&e.quests.length===3?e.quests:ho()}}catch{}return{coins:100,trophies:0,wins:0,gamesPlayed:0,bestScore:0,selectedPit:2,selectedArena:"cobalt",selectedBallStyle:"plastic",unlockedArenas:["cobalt"],unlockedBallStyles:["plastic"],quests:ho()}}save(){Jt.writeStorage(co,JSON.stringify(this.profile))}recordMatchResult(t){const e=zr(this.profile.trophies).tier,n=[0,80,50,30,20],i=[0,30,15,5,-5],r=n[t.rank]??20,a=i[t.rank]??0;this.profile.coins+=r,this.profile.trophies=Math.max(0,this.profile.trophies+a),this.profile.gamesPlayed++,t.rank===1&&this.profile.wins++,t.finalScore>this.profile.bestScore&&(this.profile.bestScore=t.finalScore);for(const c of this.profile.quests)c.claimed||(c.kind==="matches"?c.progress=Math.min(c.target,c.progress+t.matches):c.kind==="bombs"?c.progress=Math.min(c.target,c.progress+t.bombEscapes):c.kind==="streak"?c.progress=Math.max(c.progress,Math.min(c.target,t.maxStreak)):c.kind==="sweeps"?c.progress=Math.min(c.target,c.progress+t.cleanSweeps):c.kind==="wins"&&t.rank===1&&(c.progress=Math.min(c.target,c.progress+1)));const o=zr(this.profile.trophies).tier,l=o.minTrophies>e.minTrophies?o:null;return this.save(),{rank:t.rank,baseCoins:r,trophyDelta:a,rankUpTo:l,doubled:!1}}addBonusCoins(t){this.profile.coins+=t,this.save()}claimQuest(t){const e=this.profile.quests.findIndex(c=>c.id===t);if(e===-1)return 0;const n=this.profile.quests[e];if(n.claimed||n.progress<n.target)return 0;const i=n.reward;this.profile.coins+=i;const r=["matches","bombs","streak","wins","sweeps"],a=new Set(this.profile.quests.filter((c,h)=>h!==e).map(c=>c.kind)),o=r.filter(c=>!a.has(c)),l=o.length>0?o[(e+this.profile.gamesPlayed)%o.length]:r[(e+this.profile.gamesPlayed+1)%r.length];return this.profile.quests[e]=Dc(l,Math.min(4,Math.floor(this.profile.gamesPlayed/4)+1)),this.save(),i}countClaimableQuests(){return this.profile.quests.filter(t=>!t.claimed&&t.progress>=t.target).length}selectPit(t){this.profile.selectedPit=t,this.save()}selectOrBuyArena(t){if(this.profile.selectedArena===t)return!1;if(this.profile.unlockedArenas.includes(t))return this.profile.selectedArena=t,this.save(),!0;const e=Hs.find(n=>n.id===t);return!e||this.profile.coins<e.cost?!1:(this.profile.coins-=e.cost,this.profile.unlockedArenas.push(t),this.profile.selectedArena=t,this.save(),!0)}selectOrBuyBallStyle(t){if(this.profile.selectedBallStyle===t)return!1;if(this.profile.unlockedBallStyles.includes(t))return this.profile.selectedBallStyle=t,this.save(),!0;const e=Rl.find(n=>n.id===t);return!e||this.profile.coins<e.cost?!1:(this.profile.coins-=e.cost,this.profile.unlockedBallStyles.push(t),this.profile.selectedBallStyle=t,this.save(),!0)}}var nr={exports:{}},ir={exports:{}},uo;function Nc(){return uo||(uo=1,(function(s){var t=Object.prototype.hasOwnProperty,e="~";function n(){}Object.create&&(n.prototype=Object.create(null),new n().__proto__||(e=!1));function i(l,c,h){this.fn=l,this.context=c,this.once=h||!1}function r(l,c,h,u,d){if(typeof h!="function")throw new TypeError("The listener must be a function");var f=new i(h,u||l,d),g=e?e+c:c;return l._events[g]?l._events[g].fn?l._events[g]=[l._events[g],f]:l._events[g].push(f):(l._events[g]=f,l._eventsCount++),l}function a(l,c){--l._eventsCount===0?l._events=new n:delete l._events[c]}function o(){this._events=new n,this._eventsCount=0}o.prototype.eventNames=function(){var c=[],h,u;if(this._eventsCount===0)return c;for(u in h=this._events)t.call(h,u)&&c.push(e?u.slice(1):u);return Object.getOwnPropertySymbols?c.concat(Object.getOwnPropertySymbols(h)):c},o.prototype.listeners=function(c){var h=e?e+c:c,u=this._events[h];if(!u)return[];if(u.fn)return[u.fn];for(var d=0,f=u.length,g=new Array(f);d<f;d++)g[d]=u[d].fn;return g},o.prototype.listenerCount=function(c){var h=e?e+c:c,u=this._events[h];return u?u.fn?1:u.length:0},o.prototype.emit=function(c,h,u,d,f,g){var _=e?e+c:c;if(!this._events[_])return!1;var m=this._events[_],p=arguments.length,E,b;if(m.fn){switch(m.once&&this.removeListener(c,m.fn,void 0,!0),p){case 1:return m.fn.call(m.context),!0;case 2:return m.fn.call(m.context,h),!0;case 3:return m.fn.call(m.context,h,u),!0;case 4:return m.fn.call(m.context,h,u,d),!0;case 5:return m.fn.call(m.context,h,u,d,f),!0;case 6:return m.fn.call(m.context,h,u,d,f,g),!0}for(b=1,E=new Array(p-1);b<p;b++)E[b-1]=arguments[b];m.fn.apply(m.context,E)}else{var M=m.length,P;for(b=0;b<M;b++)switch(m[b].once&&this.removeListener(c,m[b].fn,void 0,!0),p){case 1:m[b].fn.call(m[b].context);break;case 2:m[b].fn.call(m[b].context,h);break;case 3:m[b].fn.call(m[b].context,h,u);break;case 4:m[b].fn.call(m[b].context,h,u,d);break;default:if(!E)for(P=1,E=new Array(p-1);P<p;P++)E[P-1]=arguments[P];m[b].fn.apply(m[b].context,E)}}return!0},o.prototype.on=function(c,h,u){return r(this,c,h,u,!1)},o.prototype.once=function(c,h,u){return r(this,c,h,u,!0)},o.prototype.removeListener=function(c,h,u,d){var f=e?e+c:c;if(!this._events[f])return this;if(!h)return a(this,f),this;var g=this._events[f];if(g.fn)g.fn===h&&(!d||g.once)&&(!u||g.context===u)&&a(this,f);else{for(var _=0,m=[],p=g.length;_<p;_++)(g[_].fn!==h||d&&!g[_].once||u&&g[_].context!==u)&&m.push(g[_]);m.length?this._events[f]=m.length===1?m[0]:m:a(this,f)}return this},o.prototype.removeAllListeners=function(c){var h;return c?(h=e?e+c:c,this._events[h]&&a(this,h)):(this._events=new n,this._eventsCount=0),this},o.prototype.off=o.prototype.removeListener,o.prototype.addListener=o.prototype.on,o.prefixed=e,o.EventEmitter=o,s.exports=o})(ir)),ir.exports}var fo;function Oc(){return fo||(fo=1,(function(s){var t=Nc();function e(C,x,v,y){Object.defineProperty(C,x,{get:v,set:y,enumerable:!0,configurable:!0})}e(s.exports,"DefaultSignalingURL",function(){return M}),e(s.exports,"DefaultRTCConfiguration",function(){return P}),e(s.exports,"DefaultDataChannels",function(){return R}),e(s.exports,"Network",function(){return b});const n=5e3,i="turn:turn.rtc.poki.com";class r{signaling;cachedCredentials;cachedCredentialsExpireAt;runningPromise;constructor(x){this.signaling=x,this.cachedCredentialsExpireAt=0}async fillCredentials(x){const v=JSON.parse(JSON.stringify(x));if(x.testproxyURL!==void 0||!(v.iceServers?.some(D=>D.urls===i||D.urls.includes(i))??!1)||v.iceServers===void 0)return v;this.runningPromise===void 0&&(this.runningPromise=new Promise(D=>{if(this.cachedCredentials!=null&&this.cachedCredentialsExpireAt>performance.now()){D(this.cachedCredentials);return}const F=setTimeout(()=>{D({type:"credentials"}),this.cachedCredentials={type:"credentials"},this.cachedCredentialsExpireAt=performance.now()+n},n);this.signaling.request({type:"credentials"}).then(V=>{V.type==="credentials"&&(this.cachedCredentials=V,this.cachedCredentialsExpireAt=performance.now()+((V.lifetime??0)-60)*1e3,clearTimeout(F),D(V))}).catch(()=>{clearTimeout(F),D({type:"credentials"}),this.cachedCredentials={type:"credentials"},this.cachedCredentialsExpireAt=performance.now()+n})}));const A=await this.runningPromise;return this.runningPromise=void 0,A.url===void 0||v.iceServers.forEach(D=>{(D.urls===i||D.urls.includes(i))&&(D.urls=A.url??"",D.username=A.username,D.credential=A.credential)}),v}}var a={};a=JSON.parse(`{"name":"@poki/netlib","version":"0.0.21","license":"ISC","source":"lib/index.ts","main":"dist/netlib.js","types":"dist/index.d.ts","legacy":"dist/legacy.js","sideEffects":["lib/legacy.ts"],"targets":{"types":{"source":"lib/index.ts"},"main":{"source":"lib/index.ts"},"legacy":{"source":"lib/legacy.ts","context":"browser","outputFormat":"global","engines":{"browsers":"supports es6-module"},"includeNodeModules":true}},"files":["dist/*"],"scripts":{"prepare":"yarn build","build":"parcel build","lint":"ts-standard --fix","cucumber":"cucumber-js --require 'features/support/**/*.ts' --require-module ts-node/register --order random --retry 2 --retry-tag-filter flakey","watch":"parcel --no-hmr example/index.html"},"dependencies":{"eventemitter3":"^5.0.4"},"devDependencies":{"@cucumber/cucumber":"^13.2.1","@parcel/packager-ts":"^2.16.4","@parcel/transformer-typescript-types":"^2.16.4","@roamhq/wrtc":"^0.10.0","@types/node-fetch":"^2.6.11","@types/ws":"^8.18.1","node-fetch":"=2.7.0","parcel":"^2.16.4","ts-node":"^10.9.2","ts-standard":"^12.0.2","typescript":"^6.0.3","ws":"^8.21.3"},"engines":{"node":">=14"},"browserslist":["defaults","not IE 11"],"packageManager":"yarn@1.22.19+sha1.4ba7fc5c6e704fce2066ecbfb0b0d8976fe62447"}`);class o extends t.EventEmitter{network;url;ws;reconnectAttempt;reconnecting;receivedID;receivedSecret;currentLobby;currentLobbyInfo;currentLeader;currentTerm;connections;replayQueue;requests;pingInterval;messageQueue;constructor(x,v,y){super(),this.network=x,this.reconnectAttempt=0,this.reconnecting=!1,this.currentTerm=0,this.requests=new Map,this.messageQueue=Promise.resolve(),this.url=y,this.connections=v,this.replayQueue=new Map,this.ws=this.connect(),this.pingInterval=setInterval(()=>{this.ping()},5e3)}connect(){const x=new WebSocket(this.url),v=()=>{this.reconnectAttempt=0,this.reconnecting=!1,this.send({type:"hello",game:this.network.gameID,id:this.receivedID,secret:this.receivedSecret,version:a.version})},y=F=>{const V=new l("socket-error","unexpected websocket error",F);this.network._onSignalingError(V),x.readyState===WebSocket.CLOSED&&(this.reconnecting=!1,x.removeEventListener("open",v),x.removeEventListener("error",y),x.removeEventListener("message",A),x.removeEventListener("close",D),setTimeout(()=>{this.reconnect()},100))},A=F=>this.enqueueSignalingMessage(F.data),D=()=>{if(!this.network.closing){const F=new l("socket-error","signaling socket closed");this.network._onSignalingError(F)}x.removeEventListener("open",v),x.removeEventListener("error",y),x.removeEventListener("message",A),x.removeEventListener("close",D),setTimeout(()=>{this.reconnect()},100)};return x.addEventListener("open",v),x.addEventListener("error",y),x.addEventListener("message",A),x.addEventListener("close",D),x}reconnect(){if(!(this.reconnecting||this.network.closing)){if(this.close(),this.requests.forEach(x=>x.reject(new l("socket-error","signaling socket closed"))),this.requests.clear(),this.reconnectAttempt>42){this.network.emit("failed"),this.network._onSignalingError(new l("socket-error","giving up on reconnecting to signaling server"));return}this.event("signaling","attempt-reconnect"),this.reconnecting=!0,setTimeout(()=>{this.ws=this.connect()},Math.random()*100*this.reconnectAttempt),this.reconnectAttempt+=1}}close(){this.pingInterval!==void 0&&(clearInterval(this.pingInterval),this.pingInterval=void 0),this.ws.close()}async request(x){return await new Promise((v,y)=>{if(this.ws.readyState!==WebSocket.OPEN){y(new l("socket-error","signaling socket not open"));return}const A=Math.random().toString(36).slice(2);x.rid=A,this.network.log("requesting signaling packet:",x.type);const D=JSON.stringify(x);this.requests.set(A,{resolve:v,reject:y,type:x.type}),this.ws.send(D)})}send(x){if(this.ws.readyState===WebSocket.OPEN){this.network.log("sending signaling packet:",x.type);const v=JSON.stringify(x);this.ws.send(v)}}ping(){if(this.ws.readyState===WebSocket.OPEN){const x=JSON.stringify({type:"ping"});this.ws.send(x)}}enqueueSignalingMessage(x){const v=this.parseSignalingPacket(x);if(v==null)return;this.resolveImmediateRequest(v);const y=this.handleSignalingMessage.bind(this,v);this.messageQueue=this.messageQueue.then(y,y),this.messageQueue.catch(A=>{})}parseSignalingPacket(x){try{const v=JSON.parse(x);return this.network.log("signaling packet received:",v.type),v}catch(v){const y=new l("unknown-error",v);this.network._onSignalingError(y)}}resolveImmediateRequest(x){if(x.rid===void 0)return;const v=this.requests.get(x.rid);v?.type==="credentials"&&(this.requests.delete(x.rid),this.resolveRequest(x,v))}resolveRequest(x,v){x.type==="error"?v.reject(new l("server-error",x.message,void 0,x.code)):v.resolve(x)}async handleSignalingMessage(x){try{if(x.rid!==void 0){const v=this.requests.get(x.rid);v!=null&&(this.requests.delete(x.rid),this.resolveRequest(x,v))}switch(x.type){case"error":{const v=new l("server-error",x.message,void 0,x.code);if(this.network._onSignalingError(v),x.code==="missing-recipient"&&x.error?.recipient!==void 0){const y=x.error?.recipient;this.connections.has(y)&&(this.network.log("cleaning up missing recipient",y),this.connections.get(y)?.close("missing-recipient"))}else x.code==="reconnect-failed"&&this.network.close("reconnect failed")}break;case"welcome":if(this.receivedID!==void 0){this.network.log("signaling reconnected"),this.network.emit("signalingreconnected");return}if(x.id==="")throw new Error("missing id on received welcome packet");this.receivedID=x.id,this.receivedSecret=x.secret,this.network.emit("ready"),this.network._prefetchTURNCredentials();break;case"joined":{const v=x.lobbyInfo.code;if(v==="")throw new Error("missing lobby on received connect packet");this.currentLobby=v,this.currentLeader=x.lobbyInfo.leader,this.currentTerm=x.lobbyInfo.term,this.network.emit("lobby",v,x.lobbyInfo),this.currentLeader!==void 0&&this.network.emit("leader",this.currentLeader)}break;case"leader":if(this.currentLobby===void 0)return;x.term>this.currentTerm&&(this.currentLeader=x.leader,this.currentTerm=x.term,this.network.emit("leader",x.leader));break;case"lobbyUpdated":if(this.currentLobby===void 0)return;this.currentLobbyInfo=x.lobbyInfo,this.network.emit("lobbyUpdated",x.lobbyInfo.code,x.lobbyInfo);break;case"left":this.currentLobby=void 0,this.currentLeader=void 0,this.currentLobbyInfo=void 0,this.network.emit("left");break;case"connect":if(this.receivedID===x.id)return;await this.network._addPeer(x.id,x.polite);for(const v of this.replayQueue.get(x.id)??[])await this.connections.get(x.id)?._onSignalingMessage(v);this.replayQueue.delete(x.id);break;case"disconnect":this.connections.has(x.id)&&this.connections.get(x.id)?.close();break;case"candidate":case"description":if(this.connections.has(x.source))await this.connections.get(x.source)?._onSignalingMessage(x);else{const v=this.replayQueue.get(x.source)??[];v.push(x),this.replayQueue.set(x.source,v)}break;case"credentials":this.emit("credentials",x);break;case"ping":break}}catch(v){const y=new l("unknown-error",v);this.network._onSignalingError(y)}}async event(x,v,y){return await new Promise(A=>{setTimeout(()=>{this.send({type:"event",game:this.network.gameID,lobby:this.currentLobby,peer:this.network.id,category:x,action:v,data:y}),A()},0)})}}class l{type;message;event;code;constructor(x,v,y,A){this.type=x,this.message=v,this.event=y,this.code=A}toString(){return`[${this.type}: ${this.message}]`}}const c=500,h=50,u="ping",d="pong";class f{peer;control;window;lastPingSentAt;last;average;jitter;max;min;constructor(x,v){this.peer=x,this.control=v,this.window=[],this.lastPingSentAt=0,this.last=0,this.average=0,this.jitter=0,this.max=0,this.min=0,v!==void 0&&(this.ping(),v.addEventListener("message",y=>this.onMessage(y.data)))}ping(){this.lastPingSentAt=performance.now(),this.control?.readyState==="open"&&this.control?.send(u)}onMessage(x){if(x===u){this.control?.readyState==="open"&&this.control?.send(d);return}if(x!==d)return;const y=performance.now()-this.lastPingSentAt;this.window.unshift(y),this.window.length>h&&this.window.pop(),this.last=y,this.max=Math.max(...this.window),this.min=Math.min(...this.window),this.average=this.window.reduce((A,D)=>A+D,0)/this.window.length,this.window.length>1&&(this.jitter=this.window.slice(1).map((A,D)=>Math.abs(A-this.window[D])).reduce((A,D)=>A+D,0)/(this.window.length-1)),setTimeout(()=>this.ping(),Math.max(c-y,0))}}const g=1e3,_=8e3,m=[10,25,50,75,100];class p{network;signaling;id;config;polite;conn;makingOffer;ignoreOffer;isSettingRemoteAnswerPending;pendingRemoteCandidates;opened;closing;reconnecting;abortReconnectionAt;allowNextManualRestartIceAt;latency;lastMessageReceivedAt;politenessTimeout;reportLatencyEventTimeouts;checkStateInterval;channels;testSessionWrapper;constructor(x,v,y,A,D){this.network=x,this.signaling=v,this.id=y,this.config=A,this.polite=D,this.makingOffer=!1,this.ignoreOffer=!1,this.isSettingRemoteAnswerPending=!1,this.pendingRemoteCandidates=[],this.opened=!1,this.closing=!1,this.reconnecting=!1,this.abortReconnectionAt=0,this.allowNextManualRestartIceAt=0,this.latency=new f(this),this.lastMessageReceivedAt=0,this.reportLatencyEventTimeouts=[],this.channels={},this.network.log("creating peer"),this.testSessionWrapper=void 0,this.conn=new RTCPeerConnection(A),A.testproxyURL===void 0?this.conn.addEventListener("icecandidate",V=>{const q=V.candidate;q!==null&&v.send({type:"candidate",source:this.network.id,recipient:this.id,candidate:q})}):this.testSessionWrapper=E,this.conn.addEventListener("negotiationneeded",()=>{this.politenessTimeout=setTimeout(()=>{this.handleNegotiationNeeded()},this.polite?100:0)}),this.checkStateInterval=setInterval(()=>{this.checkState()},500),this.conn.addEventListener("signalingstatechange",()=>this.checkState()),this.conn.addEventListener("connectionstatechange",()=>this.checkState()),this.conn.addEventListener("iceconnectionstatechange",()=>this.checkState()),this.network.emit("connecting",this);let F=0;for(const V in this.network.dataChannels){const q=this.conn.createDataChannel(V,{...this.network.dataChannels[V],id:F++,negotiated:!0});q.binaryType="arraybuffer",q.addEventListener("error",G=>this.onError(G)),q.addEventListener("closing",()=>this.checkState()),q.addEventListener("close",()=>this.checkState()),q.addEventListener("open",()=>{if(!this.opened&&!Object.values(this.channels).some(G=>G.readyState!=="open")){"control"in this.channels&&(this.latency=new f(this,this.channels.control)),this.politenessTimeout!==void 0&&clearTimeout(this.politenessTimeout),this.signaling.send({type:"connected",id:this.id}),this.opened=!0,this.network.emit("connected",this),this.signaling.event("rtc","connected",{target:this.id});for(const G of m)this.reportLatencyEventTimeouts.push(setTimeout(()=>{this.signaling.event("rtc",`avg-latency-at-${G}s`,{target:this.id,latency:`${this.latency.average}`})},G*1e3))}}),q.addEventListener("message",G=>{this.lastMessageReceivedAt=performance.now(),V!=="control"&&this.network.emit("message",this,V,G.data)}),this.channels[V]=q}}close(x){if(!this.closing){this.closing=!0,this.signaling.send({type:"disconnected",id:this.id,reason:x??"normal closure"}),Object.values(this.channels).forEach(v=>v.close()),this.conn.close(),this.network._removePeer(this),this.checkStateInterval!=null&&clearInterval(this.checkStateInterval);for(const v of this.reportLatencyEventTimeouts)clearTimeout(v);this.reportLatencyEventTimeouts.length=0,this.opened&&(this.network.emit("disconnected",this),this.signaling.event("rtc","disconnected",{target:this.id,reason:x??"",reconnecting:this.reconnecting?"true":"false"}))}}checkState(){const x=performance.now(),v=this.conn.connectionState??this.conn.iceConnectionState;if(!this.closing){if(!this.opened){v==="failed"&&this.close("connecting failed");return}if(Object.values(this.channels).some(y=>y.readyState!=="open")&&this.close("data channel closed"),!this.reconnecting&&(v==="disconnected"||v==="failed")?(this.reconnecting=!0,this.abortReconnectionAt=x+_,this.network.emit("reconnecting",this),this.signaling.event("rtc","attempt-reconnect",{target:this.id})):this.reconnecting&&v==="connected"?(this.reconnecting=!1,this.network.emit("reconnected",this),this.signaling.event("rtc","attempt-reconnected",{target:this.id})):this.reconnecting&&x>this.abortReconnectionAt&&this.close("reconnection timed out"),!this.reconnecting&&"control"in this.channels){const y=this.lastMessageReceivedAt;y!==0&&x-y>g&&x>this.allowNextManualRestartIceAt&&(this.allowNextManualRestartIceAt=x+1e4,this.conn.restartIce())}}}async handleNegotiationNeeded(){try{if(this.closing)return;this.makingOffer=!0,await this.conn.setLocalDescription();const x=this.conn.localDescription;x!=null&&(await this.testSessionWrapper?.(x,this.config,this.network.id,this.id),this.signaling.send({type:"description",source:this.network.id,recipient:this.id,description:x}))}catch(x){const v=new l("unknown-error",x);this.network._onSignalingError(v)}finally{this.makingOffer=!1}}onError(x){this.network.emit("rtcerror",x),this.network.listenerCount("rtcerror")===0&&console.error("rtcerror not handled:",x),this.checkState(),this.signaling.event("rtc","error",{target:this.id,error:JSON.stringify(x)})}async addIceCandidate(x){try{await this.conn.addIceCandidate(x)}catch(v){if(!this.ignoreOffer)throw v}}async drainPendingCandidates(){const x=this.pendingRemoteCandidates.splice(0);for(const v of x)await this.addIceCandidate(v)}async _onSignalingMessage(x){switch(x.type){case"candidate":if(x.candidate!=null){if(this.conn.remoteDescription==null){this.ignoreOffer||this.pendingRemoteCandidates.push(x.candidate);return}await this.addIceCandidate(x.candidate)}break;case"description":{const{description:v}=x,y=!this.makingOffer&&(this.conn.signalingState==="stable"||this.isSettingRemoteAnswerPending),A=v.type==="offer"&&!y;if(this.ignoreOffer=!this.polite&&A,this.ignoreOffer)return;if(v.type==="answer"&&this.conn.signalingState!=="have-local-offer"){this.network.log("ignoring stale remote answer from",this.id,"in state",this.conn.signalingState);return}this.isSettingRemoteAnswerPending=v.type==="answer";try{await this.conn.setRemoteDescription(v)}finally{this.isSettingRemoteAnswerPending=!1}if(await this.drainPendingCandidates(),v.type==="offer"){await this.conn.setLocalDescription();const D=this.conn.localDescription;D!=null&&(await this.testSessionWrapper?.(D,this.config,this.network.id,this.id),this.signaling.send({type:"description",source:this.network.id,recipient:this.id,description:D}))}}break}}send(x,v){if(!(x in this.channels))throw new Error("unknown channel "+x);const y=this.channels[x];y.readyState==="open"&&y.send(v)}get maxMessageSize(){return this.conn.sctp?.maxMessageSize??null}toString(){return`[Peer: ${this.id}]`}}async function E(C,x,v,y){if(x.testproxyURL===void 0)return;let A=C.sdp.split(`\r
`);A=A.filter(D=>!D.startsWith("a=candidate")||D.includes("127.0.0.1")&&D.includes("udp"));for(let D=0;D<A.length;D++){const F=A[D];if(F.startsWith("a=candidate")&&F.includes("127.0.0.1")){const V=F.split("127.0.0.1 ").pop()?.split(" ")[0];if(V!=null){const G=await(await fetch(`${x.testproxyURL}/create?id=${v+y}&port=${V}`)).text();A[D]=F.replaceAll(` ${V} `,` ${G} `)}}}C.sdp=A.join(`\r
`)}class b extends t.EventEmitter{gameID;peerConfig;_closing;peers;signaling;credentials;dataChannels;log;unloadListener;constructor(x,v=P,y=M){super(),this.gameID=x,this.peerConfig=v,this._closing=!1,this.dataChannels=R,this.log=(...A)=>{},this.peers=new Map,this.signaling=new o(this,this.peers,y),this.credentials=new r(this.signaling),this.unloadListener=()=>this.close(),typeof window<"u"&&window.addEventListener("unload",this.unloadListener)}async list(x,v,y){if(this._closing||this.signaling.receivedID===void 0)return[];const A=x!=null?JSON.stringify(x):void 0,D=v!=null?JSON.stringify(v):void 0,F=await this.signaling.request({type:"list",filter:A,sort:D,limit:y});return F.type==="lobbies"?F.lobbies:[]}async getPlayerCounts(x){if(this._closing||this.signaling.receivedID===void 0)throw new Error("network is closing or not connected");const v=await this.signaling.request({type:"getPlayerCounts",filter:x!=null?JSON.stringify(x):void 0});if(v.type==="playerCounts")return v.counts;throw new Error("unexpected player counts response")}async create(x){if(this._closing||this.signaling.receivedID===void 0)return"";const v=await this.signaling.request({type:"create",...x});return v.type==="joined"?v.lobbyInfo.code:""}async join(x,v){if(this._closing||this.signaling.receivedID===void 0)return;const y=await this.signaling.request({type:"join",lobby:x,password:v});if(y.type==="joined")return y.lobbyInfo}async joinOrCreate(x){if(this._closing||this.signaling.receivedID===void 0)return;const v=await this.signaling.request({type:"joinOrCreate",...x,filter:x?.filter!=null?JSON.stringify(x.filter):void 0});if(v.type==="joined")return v.lobbyInfo}async setLobbySettings(x){return this._closing||this.signaling.receivedID===void 0?new Error("network is closing or not connected"):(await this.signaling.request({type:"lobbyUpdate",...x}),!0)}async leave(){this._closing||this.signaling.receivedID===void 0||this.signaling.currentLobby===void 0||(await this.signaling.request({type:"leave"}),this.peers.forEach(x=>x.close("left lobby")))}close(x){this._closing||this.signaling.receivedID===void 0||(this._closing=!0,this.emit("close",x),this.id!==""&&this.signaling.send({type:"close",id:this.id,reason:x??"normal closure"}),this.peers.forEach(v=>v.close(x)),this.signaling.close(),typeof window<"u"&&window.removeEventListener("unload",this.unloadListener))}send(x,v,y){if(!(x in this.dataChannels))throw new Error("unknown channel "+x);this.peers.has(v)&&this.peers.get(v)?.send(x,y)}broadcast(x,v){if(!(x in this.dataChannels))throw new Error("unknown channel "+x);this.peers.forEach(y=>y.send(x,v))}async _addPeer(x,v){if(this.peers.has(x))return;const y=await this.credentials.fillCredentials(this.peerConfig);if(this.peers.has(x))return;y.iceServers=y.iceServers?.filter(D=>!(D.urls.includes("turn:")&&D.username===void 0));const A=new p(this,this.signaling,x,y,v);this.peers.set(x,A)}_removePeer(x){return this.peers.delete(x.id)}_prefetchTURNCredentials(){this.credentials.fillCredentials(this.peerConfig).catch(()=>{})}_onSignalingError(x){this.emit("signalingerror",x),this.listenerCount("signalingerror")===0&&console.error("signallingerror not handled:",x),this.signaling.event("signaling","error",{error:JSON.stringify(x)})}_forceReconnectSignaling(){this.signaling.close()}get id(){return this.signaling.receivedID??""}get closing(){return this._closing}get size(){return this.peers.size}get currentLobby(){return this.signaling.currentLobby}get currentLobbyInfo(){return this.signaling.currentLobbyInfo}get currentLeader(){return this.signaling.currentLeader}}const M="wss://netlib.poki.io/v0/signaling",P={iceServers:[{urls:["stun:stun.l.google.com:19302"]},{urls:i}]},R={reliable:{ordered:!0},unreliable:{ordered:!0,maxRetransmits:0},control:{ordered:!1}}})(nr)),nr.exports}var Fc=Oc();const Bc="b15b45b0-0001-4b88-9a21-5a99f0b00101";function kc(s){const t=s.kind==="normal"?"n":s.kind==="giant"?"g":s.kind==="bomb"?"b":"x",e=s.state==="dropping"?"d":s.state==="in_pit"?"i":"f",n={id:s.id,k:t,tp:s.targetPit,p:s.pitId,lx:Math.round(s.lx*100)/100,lz:Math.round(s.lz*100)/100,y:Math.round(s.y*100)/100,r:s.radius,st:e,fu:Math.round(s.fuseRemaining*100)/100,fm:s.fuseMax,ls:s.lastSenderPit,nr:Math.round(s.noReturnTimer*100)/100,sq:Math.round(s.squash*100)/100,rx:Math.round(s.rotX*100)/100,rz:Math.round(s.rotZ*100)/100};if(s.flight){const i=s.flight;n.f=[i.fromPit,i.toPit,Math.round(i.startX*100)/100,Math.round(i.startZ*100)/100,Math.round(i.endX*100)/100,Math.round(i.endZ*100)/100,Math.round(i.t*1e3)/1e3,i.duration,i.arcHeight]}return n}function zc(s){const t=s.k==="n"?"normal":s.k==="g"?"giant":s.k==="b"?"bomb":"golden",e=s.st==="d"?"dropping":s.st==="i"?"in_pit":"flying",n={id:s.id,kind:t,targetPit:s.tp,pitId:s.p,lx:s.lx,lz:s.lz,vx:0,vz:0,y:s.y,vy:0,radius:s.r,mass:t==="giant"?2.2:1,state:e,fuseRemaining:s.fu,fuseMax:s.fm,lastSenderPit:s.ls??null,noReturnTimer:s.nr??0,squash:s.sq,rotX:s.rx,rotZ:s.rz,age:0};return s.f&&(n.flight={fromPit:s.f[0],toPit:s.f[1],startX:s.f[2],startZ:s.f[3],endX:s.f[4],endZ:s.f[5],t:s.f[6],duration:s.f[7],arcHeight:s.f[8],throwerPit:s.f[0],isDiagonal:s.f[0]+s.f[1]===3,diagonalsWereOpen:s.f[0]+s.f[1]===3}),n}class Hc{constructor(t){this.cb=t}net=null;countdownTimer=null;hostId=null;connectToken=0;state={status:"idle",roomCode:null,isHost:!1,myPeerId:null,mySeat:2,seats:[null,null,null,null],countdown:5};get isActive(){return this.state.status==="lobby"||this.state.status==="playing"}get isHost(){return this.state.isHost}getHumanSeatSet(){const t=new Set;for(let e=0;e<4;e++)this.state.seats[e]!==null&&t.add(e);return t}emitLobby(){this.cb.onLobbyChange({...this.state,seats:[...this.state.seats]})}clearCountdown(){this.countdownTimer!==null&&(window.clearInterval(this.countdownTimer),this.countdownTimer=null)}async connectAndMatchmake(t){this.disconnect();const e=++this.connectToken;this.state={status:"connecting",roomCode:t?t.toUpperCase():null,isHost:!1,myPeerId:null,mySeat:2,seats:[null,null,null,null],countdown:5},this.emitLobby();let n=null;try{if(n=new Fc.Network(Bc),n.log=()=>{},this.net=n,await new Promise((i,r)=>{const a=window.setTimeout(()=>r(new Error("Signaling timeout")),7e3);n.once("ready",()=>{window.clearTimeout(a),i()}),n.once("signalingerror",o=>{window.clearTimeout(a),r(new Error(o?.message||"Signaling error"))})}),e!==this.connectToken||this.net!==n){try{n.close("stale")}catch{}return}if(this.bindNetworkEvents(n),this.state.myPeerId=n.id,t&&t.trim().length>0){const i=t.trim().toLowerCase(),r=await n.join(i);if(e!==this.connectToken||this.net!==n)return;if(!r)throw new Error(`Room "${i.toUpperCase()}" not found`);this.onEnteredLobby(r.code,n)}else{const i=await n.joinOrCreate({maxPlayers:4,codeFormat:"short",codeLength:4});if(e!==this.connectToken||this.net!==n)return;if(i)this.onEnteredLobby(i.code,n);else{const r=await n.create({public:!0,maxPlayers:4,codeFormat:"short",codeLength:4});if(e!==this.connectToken||this.net!==n)return;this.onEnteredLobby(r,n)}}}catch(i){if(e!==this.connectToken)return;this.disconnect(),this.state.status="error",this.state.errorMsg=i instanceof Error?i.message:"Could not connect to lobby",this.emitLobby()}}onEnteredLobby(t,e){const n=!e.currentLeader||e.currentLeader===e.id;this.hostId=e.currentLeader||e.id,this.state.status="lobby",this.state.roomCode=t.toUpperCase(),this.state.isHost=n,this.state.countdown=5,n?(this.state.seats=[null,null,e.id,null],this.state.mySeat=2,this.startLobbyCountdown(),this.broadcastRoster()):this.state.seats=[null,null,null,null],this.emitLobby()}bindNetworkEvents(t){t.on("connected",e=>{if(this.net!==t||!this.state.isHost||this.state.status!=="lobby")return;const n=[0,1,3,2];if(this.state.seats.indexOf(e.id)===-1){const r=n.find(a=>this.state.seats[a]===null);r!==void 0&&(this.state.seats[r]=e.id)}this.state.countdown=Math.max(this.state.countdown,3),this.broadcastRoster(),this.emitLobby()}),t.on("disconnected",e=>{if(this.net===t)if(this.state.isHost){const n=this.state.seats.indexOf(e.id);n!==-1&&(this.state.seats[n]=null,this.broadcastRoster(),this.emitLobby())}else e.id===this.hostId&&(this.disconnect(),this.cb.onHostDisconnected())}),t.on("leader",e=>{this.net===t&&(this.hostId=e,e===t.id&&!this.state.isHost&&(this.state.status==="playing"?(this.disconnect(),this.cb.onHostDisconnected()):(this.state.isHost=!0,this.state.seats=this.state.seats.map(n=>n===t.id||n!==null&&t.peers.has(n)?n:null),this.state.seats.includes(t.id)||(this.state.seats[2]=t.id,this.state.mySeat=2),this.startLobbyCountdown(),this.broadcastRoster(),this.emitLobby())))}),t.on("message",(e,n,i)=>{if(this.net!==t||typeof i!="string")return;let r;try{r=JSON.parse(i)}catch{return}if(r.t==="roster"&&!this.state.isHost){this.hostId=e.id,this.state.seats=r.seats,this.state.countdown=r.countdown;const a=r.seats.indexOf(t.id);a!==-1&&(this.state.mySeat=a),this.emitLobby()}else if(r.t==="start"&&!this.state.isHost){this.hostId=e.id,this.state.seats=r.seats;const a=r.seats.indexOf(t.id);this.state.mySeat=a!==-1?a:0,this.state.status="playing",this.emitLobby(),this.cb.onMatchStart(r.seed,r.twistIndex,this.state.mySeat,r.seats,!1)}else if(r.t==="launch"&&this.state.isHost){const a=this.state.seats.indexOf(e.id);a!==-1&&this.cb.onClientLaunch(a,r.ballId,r.toPit)}else r.t==="snap"&&!this.state.isHost?this.cb.onSnapshot(r):r.t==="events"&&!this.state.isHost&&this.cb.onEvents(r.events)})}startLobbyCountdown(){this.clearCountdown(),this.state.countdown=5,this.countdownTimer=window.setInterval(()=>{if(!this.state.isHost||this.state.status!=="lobby"){this.clearCountdown();return}this.state.countdown=Math.max(0,this.state.countdown-1),this.broadcastRoster(),this.emitLobby(),this.state.countdown<=0&&this.hostStartMatch()},1e3)}hostStartMatch(){if(!this.state.isHost||!this.net)return;this.clearCountdown(),this.state.status="playing",this.net.setLobbySettings({public:!1}).catch(()=>{});const t=Math.floor(Math.random()*4294967295),e=1+Math.floor(Math.random()*2),n={t:"start",seed:t,twistIndex:e,seats:[...this.state.seats]};this.broadcastReliable(n),this.emitLobby(),this.cb.onMatchStart(t,e,this.state.mySeat,[...this.state.seats],!0)}sendLaunchToHost(t,e){if(!this.net||this.state.isHost||!this.hostId)return;const n={t:"launch",ballId:t,toPit:e};try{this.net.send("reliable",this.hostId,JSON.stringify(n))}catch{}}broadcastSnapshot(t){if(!(!this.net||!this.state.isHost||this.net.peers.size===0))try{this.net.broadcast("unreliable",JSON.stringify(t))}catch{}}broadcastEvents(t){!this.net||!this.state.isHost||this.net.peers.size===0||t.length===0||this.broadcastReliable({t:"events",events:t})}broadcastRoster(){this.broadcastReliable({t:"roster",seats:[...this.state.seats],countdown:this.state.countdown,started:this.state.status==="playing"})}broadcastReliable(t){if(!(!this.net||this.net.peers.size===0))try{this.net.broadcast("reliable",JSON.stringify(t))}catch{}}disconnect(){this.connectToken++,this.clearCountdown();const t=this.net;if(this.net=null,this.hostId=null,t)try{t.leave().catch(()=>{}),t.close("user_left")}catch{}this.state={status:"idle",roomCode:null,isHost:!1,myPeerId:null,mySeat:2,seats:[null,null,null,null],countdown:5}}}class po{state;constructor(t){this.state=t>>>0}next(){this.state|=0,this.state=this.state+1831565813|0;let t=Math.imul(this.state^this.state>>>15,1|this.state);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}range(t,e){return t+this.next()*(e-t)}int(t,e){return Math.floor(this.range(t,e+1))}pick(t){return t[Math.floor(this.next()*t.length)]}}function Vc(){const s=new Date,t=s.getFullYear(),e=String(s.getMonth()+1).padStart(2,"0"),n=String(s.getDate()).padStart(2,"0");return`${t}-${e}-${n}`}function Gc(s){let t=2166136261;for(let e=0;e<s.length;e++)t^=s.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0}class Wc{config;rng;phase="idle";introTimer=0;elapsed=0;diagonalsOpen=!1;ffaWarningSeconds=0;frenzyDuration=20;balls=[];players=[];events=[];grabbedBallId=null;humanPitId=2;nextBallId=1;dropTimer=0;initialDropsRemaining=0;initialDropInterval=0;lastWarningSec=-1;lastEndSec=-1;bombCooldown=8;waveIndex=0;introStepIndex=0;timesUpTimer=0;awaitingFirstFlick=!1;constructor(t){this.config=t,this.humanPitId=t.humanPitId,this.rng=new po(t.seed),this.resetPlayers()}resetPlayers(){this.players=wt.map(t=>({pitId:t.id,score:0,streak:0,maxStreak:0,multiplier:1,correctDeliveries:0,forwards:0,sabotages:0,bombEscapes:0,closeCalls:0,cleanSweeps:0,bombsTaken:0,overflows:0,stunTimer:0,throwCooldown:0,rimFlash:0,rimFlashColour:t.hex,rimRecoil:0}))}startMatch(t,e=!1){if(this.config=t,this.humanPitId=t.humanPitId,this.rng=new po(t.seed),this.balls=[],this.events=[],this.grabbedBallId=null,this.awaitingFirstFlick=e,this.nextBallId=1,this.elapsed=0,this.introTimer=0,this.diagonalsOpen=!1,this.ffaWarningSeconds=0,this.frenzyDuration=this.rng.int(18,25),this.dropTimer=1.9,this.initialDropsRemaining=lo,this.initialDropInterval=0,this.lastWarningSec=-1,this.lastEndSec=-1,this.bombCooldown=.6,this.waveIndex=0,this.introStepIndex=0,this.timesUpTimer=0,this.resetPlayers(),e){const n=Br[this.humanPitId][0];this.spawnBallInPit(this.humanPitId,"normal",n,4.5),this.phase="warmup";return}this.phase="intro_boingers",this.events.push({type:"intro_step",step:"boingers"})}isPlayable(){return this.phase==="warmup"||this.phase==="pressure"||this.phase==="ffa1"||this.phase==="chaos"||this.phase==="frenzy"}getTimeRemaining(){return Math.max(0,Ni-this.elapsed)}getPitLoadCount(t){let e=0;for(const n of this.balls)n.pitId===t&&n.state!=="flying"&&(e+=1);return e}drainEvents(){const t=this.events;return this.events=[],t}step(t){const e=Math.min(t,.05);for(const n of this.players)n.stunTimer>0&&(n.stunTimer=Math.max(0,n.stunTimer-e)),n.throwCooldown>0&&(n.throwCooldown=Math.max(0,n.throwCooldown-e)),n.rimFlash>0&&(n.rimFlash=Math.max(0,n.rimFlash-e*2.2)),n.rimRecoil>0&&(n.rimRecoil=Math.max(0,n.rimRecoil-e*5.5));if(this.phase==="idle"||this.phase==="finished"){this.stepBallPhysics(e);return}if(this.phase==="times_up"){this.timesUpTimer+=e,this.stepBallPhysics(e),this.timesUpTimer>=1.8&&this.finishMatch();return}if(this.phase==="intro_boingers"||this.phase==="intro_balls"||this.phase==="intro_brawl"){this.stepIntro(e),this.stepBallPhysics(e);return}if(this.awaitingFirstFlick){this.stepBallPhysics(e);return}if(this.elapsed+=e,this.elapsed>=Ni){this.elapsed=Ni,this.phase="times_up",this.diagonalsOpen=!1,this.ffaWarningSeconds=0,this.timesUpTimer=0,this.events.push({type:"times_up"});return}this.updatePhaseAndWarnings(),this.stepSpawning(e),this.stepBallPhysics(e),this.stepBombs(e)}stepIntro(t){this.introTimer+=t,this.initialDropsRemaining>0&&(this.initialDropInterval-=t,this.initialDropInterval<=0&&(this.spawnSymmetricWave("normal"),this.initialDropsRemaining--,this.initialDropInterval=.16)),this.introStepIndex===0&&this.introTimer>=.55?(this.introStepIndex=1,this.phase="intro_balls",this.events.push({type:"intro_step",step:"balls"})):this.introStepIndex===1&&this.introTimer>=1.15?(this.introStepIndex=2,this.phase="intro_brawl",this.events.push({type:"intro_step",step:"brawl"})):this.introStepIndex===2&&this.introTimer>=1.72&&this.setPhase("warmup","WARM-UP",!1)}updatePhaseAndWarnings(){const n=Ni-this.frenzyDuration;let i=0;this.elapsed>=21&&this.elapsed<24?i=Math.ceil(24-this.elapsed):this.elapsed>=n-3&&this.elapsed<n&&n>33&&(i=Math.ceil(n-this.elapsed)),this.ffaWarningSeconds=i,i>0&&i!==this.lastWarningSec?(this.lastWarningSec=i,this.events.push({type:"countdown_tick",seconds:i,reason:"ffa"})):i===0&&(this.lastWarningSec=-1);const r=Math.ceil(Ni-this.elapsed);r<=5&&r>=1&&r!==this.lastEndSec&&(this.lastEndSec=r,this.events.push({type:"countdown_tick",seconds:r,reason:"end"})),this.elapsed<12?this.setPhase("warmup","WARM-UP",!1):this.elapsed<24?this.setPhase("pressure","BOMBS LIVE",!1):this.elapsed<33?this.setPhase("ffa1","⚡ FREE FOR ALL!",!0):this.elapsed<n?this.setPhase("chaos","LOCKED!",!1):this.setPhase("frenzy","🔥 FINAL FRENZY!",!0)}setPhase(t,e,n){this.phase!==t&&(this.phase=t,this.diagonalsOpen=n,this.events.push({type:"phase_change",phase:t,label:e,diagonalsOpen:n}))}stepSpawning(t){let e=2.6;if(this.phase==="pressure"?e=2.2:this.phase==="ffa1"?e=1.9:this.phase==="chaos"?e=1.75:this.phase==="frenzy"&&(e=1.45),this.dropTimer-=t,this.dropTimer<=0){this.dropTimer=e;const i=this.config.twist.id==="gold_rush"?.24:.1,r=this.elapsed>=10&&this.rng.next()<i;this.spawnSymmetricWave(r?"golden":"normal")}if(this.elapsed>=12&&(this.bombCooldown-=t,this.bombCooldown<=0)){const n=this.config.twist.id==="bomb_blitz";this.bombCooldown=this.phase==="frenzy"?n?6.5:8.5:n?8.5:11.5,this.spawnBombFair()}}spawnSymmetricWave(t){const n=(this.diagonalsOpen||this.elapsed>=22)&&(this.waveIndex%3===2||this.rng.next()<.34)?2:this.rng.next()<.5?0:1;this.waveIndex++;for(let i=0;i<4;i++){const r=i,a=t==="normal"?n===2?_i[r]:Br[r][n]:null;this.spawnBallInPit(r,t,a,7.2+this.rng.range(0,1.8))}}spawnBombFair(){const t=this.phase==="frenzy"?2:1,e=this.rng.int(0,3),n=t===2?[e,_i[e]]:[e];for(const i of n)this.balls.some(a=>a.pitId===i&&a.state!=="flying"&&a.kind==="bomb")||this.spawnBallInPit(i,"bomb",null,8.2)}spawnBallInPit(t,e,n,i){const r=this.rng.range(0,Math.PI*2),a=this.rng.range(.15,he*.56),o=e==="bomb"?Cc:Cl,l=e==="bomb"?1.25:1,c={id:this.nextBallId++,kind:e,targetPit:n,pitId:t,lx:Math.cos(r)*a,lz:Math.sin(r)*a,vx:this.rng.range(-3.8,3.8),vz:this.rng.range(-3.8,3.8),y:i,vy:0,radius:o,mass:l,state:"dropping",fuseRemaining:e==="bomb"?5.2:0,fuseMax:e==="bomb"?5.2:0,lastSenderPit:null,noReturnTimer:0,squash:0,rotX:this.rng.range(0,Math.PI*2),rotZ:this.rng.range(0,Math.PI*2),age:0};return this.balls.push(c),this.events.push({type:"ball_drop",pitId:t,ballId:c.id,kind:e}),this.checkOverflow(t),c}launchBall(t,e,n){if(!this.isPlayable()||e===n)return!1;const i=this.players[e];if(i.stunTimer>0||i.throwCooldown>0)return!1;const r=Pc(e,n);if(r&&!this.diagonalsOpen)return!1;const a=this.balls.find(d=>d.id===t&&d.pitId===e&&(d.state==="in_pit"||d.state==="dropping"&&d.y<=2.4));if(!a)return!1;if(a.state==="dropping"&&(a.state="in_pit",a.y=a.radius,a.vy=0),a.kind==="bomb"){if(a.noReturnTimer>0&&a.lastSenderPit===n)return!1;if(i.bombEscapes++,a.fuseRemaining<=1.15){i.closeCalls++;const d=35;i.score+=d,this.events.push({type:"score_popup",pitId:e,worldX:wt[e].x,worldZ:wt[e].z,text:`+${d}`,subtext:"CLOSE CALL!",colour:"#ff9a3c",big:!0})}a.fuseRemaining=Math.max(1.05,a.fuseRemaining-.45),a.lastSenderPit=e,a.noReturnTimer=1.25}i.rimRecoil=.75,i.throwCooldown=.14,this.grabbedBallId===a.id&&(this.grabbedBallId=null);const o=wt[e],l=wt[n],c=this.rng.range(0,Math.PI*2),h=this.rng.range(.2,he*.48);return a.state="flying",a.squash=-.15,a.flight={fromPit:e,toPit:n,startX:o.x+a.lx,startZ:o.z+a.lz,endX:l.x+Math.cos(c)*h,endZ:l.z+Math.sin(c)*h,t:0,duration:r?.4:.32,arcHeight:r?3.1:2.25,throwerPit:e,isDiagonal:r,diagonalsWereOpen:this.diagonalsOpen},this.events.push({type:"ball_launch",fromPit:e,toPit:n,ballId:a.id,kind:a.kind,isDiagonal:r}),this.balls.filter(d=>d.pitId===e&&d.state!=="flying").length===0&&!this.awaitingFirstFlick&&(i.cleanSweeps++,i.streak+=2,i.maxStreak=Math.max(i.maxStreak,i.streak),i.multiplier=er(i.streak),i.score+=100,i.rimFlash=1,i.rimFlashColour="#ffffff",this.events.push({type:"clean_sweep",pitId:e,worldX:o.x,worldZ:o.z}),this.events.push({type:"score_popup",pitId:e,worldX:o.x,worldZ:o.z-.8,text:"+100",subtext:"CLEAN SWEEP!",colour:"#7cffb2",big:!0})),this.awaitingFirstFlick&&e===this.humanPitId&&(this.awaitingFirstFlick=!1,this.phase="intro_boingers",this.introTimer=0,this.introStepIndex=0,this.initialDropsRemaining=lo,this.initialDropInterval=.1,this.events.push({type:"intro_step",step:"boingers"})),!0}resolveBallArrival(t){const e=t.flight,n=this.players[e.throwerPit],i=e.toPit,r=wt[i],a=e.endX,o=e.endZ;if(t.kind==="bomb"){t.state="in_pit",t.pitId=i,t.lx=a-r.x,t.lz=o-r.z,t.y=0,t.vy=0,t.vx=this.rng.range(-2.2,2.2),t.vz=this.rng.range(-2.2,2.2),t.squash=.2,t.flight=void 0,this.checkOverflow(i);return}const l=t.kind==="golden";if(l||t.targetPit===i){n.correctDeliveries++,n.streak++,n.maxStreak=Math.max(n.maxStreak,n.streak),n.multiplier=er(n.streak);const u=(e.isDiagonal?40:25)*(l?2:1)*n.multiplier;n.score+=u,this.players[i].rimFlash=.85,this.players[i].rimFlashColour=l?"#ffe033":r.hex,this.removeBall(t.id),this.events.push({type:"ball_pop",worldX:a,worldZ:o,hex:l?"#ffe033":r.hex,isGolden:l}),this.events.push({type:"score_popup",pitId:n.pitId,worldX:a,worldZ:o,text:`+${u}`,subtext:l?"2× GOLDEN!":n.multiplier>1?`×${n.multiplier}${e.isDiagonal?" SNIPE!":""}`:e.isDiagonal?"SNIPE!":void 0,colour:l?"#ffe033":r.hex,big:l||n.multiplier>=3});return}!e.diagonalsWereOpen&&t.targetPit===_i[e.fromPit]?(n.forwards++,n.score+=5,this.events.push({type:"score_popup",pitId:n.pitId,worldX:a,worldZ:o,text:"+5",subtext:"PASS",colour:"#a8d8ff"})):(n.sabotages++,n.streak=Math.max(0,n.streak-4),n.multiplier=er(n.streak),this.events.push({type:"score_popup",pitId:n.pitId,worldX:a,worldZ:o,text:"DUMP!",subtext:n.multiplier>1?`×${n.multiplier}`:"STREAK DROP",colour:"#ff6b6b"})),t.state="in_pit",t.pitId=i,this.players[i].rimRecoil=.9,t.lx=a-r.x,t.lz=o-r.z,t.y=.05,t.vy=2.8,t.vx=this.rng.range(-4.2,4.2),t.vz=this.rng.range(-4.2,4.2),t.squash=.2,t.flight=void 0;for(const h of this.balls)if(h.id!==t.id&&h.pitId===i&&h.state==="in_pit"){const u=h.lx-t.lx,d=h.lz-t.lz,f=Math.hypot(u,d)||.01;if(f<2.6){const g=(1-f/2.6)*3.6;h.vx+=u/f*g,h.vz+=d/f*g,h.y<.05&&(h.vy=1.4+g*.45)}}this.checkOverflow(i)}checkOverflow(t){if(!this.isPlayable()||this.getPitLoadCount(t)<zs)return;const n=this.players[t];n.overflows++,n.streak=0,n.multiplier=1,n.stunTimer=.85,n.rimFlash=1,n.rimFlashColour="#ff2a4b";const i=wt[t];this.events.push({type:"overflow",pitId:t,worldX:i.x,worldZ:i.z}),this.events.push({type:"score_popup",pitId:t,worldX:i.x,worldZ:i.z,text:"OVERFLOW!",subtext:"STUNNED",colour:"#ff3b4e",big:!0});const r=this.balls.filter(a=>a.pitId===t&&a.state!=="flying"&&a.kind==="normal").sort((a,o)=>o.age-a.age);for(let a=0;a<Math.min(3,r.length);a++)this.removeBall(r[a].id)}stepBombs(t){const e=[];for(const n of this.balls)n.kind!=="bomb"||n.state==="flying"||(n.noReturnTimer>0&&(n.noReturnTimer=Math.max(0,n.noReturnTimer-t)),n.fuseRemaining-=t,n.fuseRemaining<=0&&e.push(n));for(const n of e){const i=n.pitId,r=wt[i],a=r.x+n.lx,o=r.z+n.lz;this.removeBall(n.id);const l=this.players[i];l.bombsTaken++,l.streak=0,l.multiplier=1,l.stunTimer=.9,l.rimFlash=1,l.rimFlashColour="#ff6a00";for(const h of this.balls)if(h.pitId===i&&h.state==="in_pit"){const u=h.lx-n.lx,d=h.lz-n.lz,f=Math.hypot(u,d)||.01;h.vx+=u/f*6,h.vz+=d/f*6,h.vy=2.4}this.events.push({type:"bomb_explode",pitId:i,worldX:a,worldZ:o}),this.events.push({type:"score_popup",pitId:i,worldX:a,worldZ:o,text:"BOOM!",subtext:"+3 BALLS",colour:"#ff7b29",big:!0});const c=[0,1,2,3].filter(h=>h!==i);for(let h=0;h<3;h++)this.spawnBallInPit(i,"normal",this.rng.pick(c),5.5+h*.8)}}stepBallPhysics(t){const n=[];for(const i of this.balls){if(i.age+=t,i.squash*=Math.pow(4e-4,t),i.state==="flying"&&i.flight){i.flight.t+=t/i.flight.duration,i.rotX+=t*10,i.rotZ+=t*6,i.flight.t>=1&&n.push(i);continue}if(i.y>0||i.vy!==0){if(i.vy-=28*t,i.y+=i.vy*t,i.y<=0)if(i.y=0,Math.abs(i.vy)>1.8){const o=Math.min(1,Math.abs(i.vy)/14);i.vy=-i.vy*.56,i.squash=.14+o*.12,i.state==="dropping"&&(i.state="in_pit");const l=wt[i.pitId];this.events.push({type:"ball_bounce",pitId:i.pitId,worldX:l.x+i.lx,worldZ:l.z+i.lz,intensity:o})}else i.vy=0,i.state==="dropping"&&(i.state="in_pit")}else i.state==="dropping"&&(i.state="in_pit");if(i.id===this.grabbedBallId&&i.state==="in_pit")i.vx*=Math.pow(.002,t),i.vz*=Math.pow(.002,t);else{i.lx+=i.vx*t,i.lz+=i.vz*t;const o=Math.pow(.68,t);if(i.vx*=o,i.vz*=o,Math.hypot(i.vx,i.vz)<.85&&i.state==="in_pit"){const c=i.age*1.4+i.id*1.7;i.vx+=Math.cos(c)*2.4*t,i.vz+=Math.sin(c)*2.4*t}}i.rotX+=i.vz*t*1.35/Math.max(.2,i.radius),i.rotZ-=i.vx*t*1.35/Math.max(.2,i.radius);const r=he-i.radius-.16,a=Math.hypot(i.lx,i.lz);if(a>r&&a>1e-4){const o=i.lx/a,l=i.lz/a;i.lx=o*r,i.lz=l*r;const c=i.vx*o+i.vz*l;if(c>0&&(i.vx-=1.88*c*o,i.vz-=1.88*c*l,c>2.4&&i.y<.05&&(i.vy=Math.min(2.4,c*.35)),c>2.2)){const h=wt[i.pitId];this.events.push({type:"rim_hit",pitId:i.pitId,worldX:h.x+o*he,worldZ:h.z+l*he,hex:h.rimHex})}}}for(let i=0;i<2;i++)for(let r=0;r<4;r++){const a=this.balls.filter(o=>o.pitId===r&&o.state!=="flying"&&o.y<.9);for(let o=0;o<a.length;o++){const l=a[o];for(let c=o+1;c<a.length;c++){const h=a[c],u=h.lx-l.lx,d=h.lz-l.lz,f=u*u+d*d,g=l.radius+h.radius+.02;if(f<g*g){let _=1,m=0,p=0;f>1e-8&&(p=Math.sqrt(f),_=u/p,m=d/p);const E=g-p,b=l.mass+h.mass,M=h.mass/b,P=l.mass/b;l.lx-=_*E*M,l.lz-=m*E*M,h.lx+=_*E*P,h.lz+=m*E*P;for(const R of[l,h]){const C=he-R.radius-.16,x=Math.hypot(R.lx,R.lz);x>C&&x>1e-4&&(R.lx=R.lx/x*C,R.lz=R.lz/x*C)}if(i===0){const R=h.vx-l.vx,C=h.vz-l.vz,x=R*_+C*m;if(x<0){const v=-1.92*x/(1/l.mass+1/h.mass);l.vx-=v/l.mass*_,l.vz-=v/l.mass*m,h.vx+=v/h.mass*_,h.vz+=v/h.mass*m}}}}}}for(const i of n)this.resolveBallArrival(i)}removeBall(t){this.grabbedBallId===t&&(this.grabbedBallId=null);const e=this.balls.findIndex(n=>n.id===t);e!==-1&&this.balls.splice(e,1)}finishMatch(){this.phase="finished",this.diagonalsOpen=!1,this.ffaWarningSeconds=0;const t=this.players.map(e=>{const n=wt[e.pitId],i=this.balls.filter(l=>l.pitId===e.pitId&&l.state!=="flying").length,r=i*Rc,a=Math.max(0,e.score-r),o=e.pitId===this.humanPitId;return{pitId:e.pitId,name:o?"YOU":n.name==="YOU"?"BOT":n.name,colourName:n.colourName,hex:n.hex,isHuman:o,rawScore:e.score,remainingBalls:i,ballPenalty:r,finalScore:a,correctDeliveries:e.correctDeliveries,maxStreak:e.maxStreak,bombEscapes:e.bombEscapes,cleanSweeps:e.cleanSweeps,rank:1}});t.sort((e,n)=>n.finalScore-e.finalScore),t.forEach((e,n)=>{e.rank=n+1}),this.events.push({type:"match_end",rankings:t})}buildNetworkSnapshot(){return{t:"snap",phase:this.phase,time:Math.round(this.elapsed*100)/100,diag:this.diagonalsOpen,players:this.players.map(t=>[t.score,t.streak,t.multiplier,Math.round(t.stunTimer*100)/100,Math.round(t.rimRecoil*100)/100]),balls:this.balls.map(kc)}}applyNetworkSnapshot(t){this.phase=t.phase,this.elapsed=t.time,this.diagonalsOpen=t.diag;for(let e=0;e<4;e++){const n=this.players[e],i=t.players[e];!n||!i||(n.score=i[0],n.streak=i[1],n.multiplier=i[2],n.stunTimer=i[3],n.rimRecoil=i[4])}this.balls=t.balls.map(zc)}stepClientVisuals(t){const e=Math.min(t,.05);for(const n of this.players)n.rimFlash>0&&(n.rimFlash=Math.max(0,n.rimFlash-e*2.2)),n.rimRecoil>0&&(n.rimRecoil=Math.max(0,n.rimRecoil-e*3.6));for(const n of this.balls)n.state==="flying"&&n.flight&&(n.flight.t=Math.min(1,n.flight.t+e/n.flight.duration)),Math.abs(n.squash)>.005&&(n.squash*=Math.pow(.06,e))}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ua="174",Xc=0,mo=1,qc=2,Pl=1,Ll=2,hn=3,Rn=0,Ie=1,Ae=2,An=0,xi=1,Hr=2,go=3,vo=4,$c=5,Vn=100,Yc=101,Zc=102,Kc=103,Jc=104,jc=200,Qc=201,th=202,eh=203,Vr=204,Gr=205,nh=206,ih=207,sh=208,rh=209,ah=210,oh=211,lh=212,ch=213,hh=214,Wr=0,Xr=1,qr=2,Si=3,$r=4,Yr=5,Zr=6,Kr=7,Il=0,uh=1,dh=2,Cn=0,fh=1,ph=2,mh=3,Dl=4,gh=5,vh=6,_h=7,Ul=300,bi=301,wi=302,Jr=303,jr=304,Zs=306,Ki=1e3,dn=1001,Qr=1002,Ke=1003,xh=1004,os=1005,Qe=1006,sr=1007,Wn=1008,gn=1009,Nl=1010,Ol=1011,Ji=1012,Na=1013,Xn=1014,fn=1015,ns=1016,Oa=1017,Fa=1018,Ei=1020,Fl=35902,Bl=1021,kl=1022,Ze=1023,zl=1024,Hl=1025,yi=1026,Ti=1027,Vl=1028,Ba=1029,Gl=1030,ka=1031,za=1033,Us=33776,Ns=33777,Os=33778,Fs=33779,ta=35840,ea=35841,na=35842,ia=35843,sa=36196,ra=37492,aa=37496,oa=37808,la=37809,ca=37810,ha=37811,ua=37812,da=37813,fa=37814,pa=37815,ma=37816,ga=37817,va=37818,_a=37819,xa=37820,ya=37821,Bs=36492,Ma=36494,Sa=36495,Wl=36283,ba=36284,wa=36285,Ea=36286,yh=3200,Mh=3201,Xl=0,Sh=1,Tn="",Se="srgb",Ai="srgb-linear",Vs="linear",Qt="srgb",Kn=7680,_o=519,bh=512,wh=513,Eh=514,ql=515,Th=516,Ah=517,Ch=518,Rh=519,Ta=35044,xo="300 es",pn=2e3,Gs=2001;class Pi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const ye=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let yo=1234567;const Xi=Math.PI/180,ji=180/Math.PI;function tn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ye[s&255]+ye[s>>8&255]+ye[s>>16&255]+ye[s>>24&255]+"-"+ye[t&255]+ye[t>>8&255]+"-"+ye[t>>16&15|64]+ye[t>>24&255]+"-"+ye[e&63|128]+ye[e>>8&255]+"-"+ye[e>>16&255]+ye[e>>24&255]+ye[n&255]+ye[n>>8&255]+ye[n>>16&255]+ye[n>>24&255]).toLowerCase()}function Ft(s,t,e){return Math.max(t,Math.min(e,s))}function Ha(s,t){return(s%t+t)%t}function Ph(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Lh(s,t,e){return s!==t?(e-s)/(t-s):0}function qi(s,t,e){return(1-e)*s+e*t}function Ih(s,t,e,n){return qi(s,t,1-Math.exp(-e*n))}function Dh(s,t=1){return t-Math.abs(Ha(s,t*2)-t)}function Uh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Nh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Oh(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Fh(s,t){return s+Math.random()*(t-s)}function Bh(s){return s*(.5-Math.random())}function kh(s){s!==void 0&&(yo=s);let t=yo+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function zh(s){return s*Xi}function Hh(s){return s*ji}function Vh(s){return(s&s-1)===0&&s!==0}function Gh(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Wh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Xh(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),g=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*g,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*g,o*c);break;case"ZYZ":s.set(l*g,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ye(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function jt(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Dn={DEG2RAD:Xi,RAD2DEG:ji,generateUUID:tn,clamp:Ft,euclideanModulo:Ha,mapLinear:Ph,inverseLerp:Lh,lerp:qi,damp:Ih,pingpong:Dh,smoothstep:Uh,smootherstep:Nh,randInt:Oh,randFloat:Fh,randFloatSpread:Bh,seededRandom:kh,degToRad:zh,radToDeg:Hh,isPowerOfTwo:Vh,ceilPowerOfTwo:Gh,floorPowerOfTwo:Wh,setQuaternionFromProperEuler:Xh,normalize:jt,denormalize:Ye};class ht{constructor(t=0,e=0){ht.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ft(this.x,t.x,e.x),this.y=Ft(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ft(this.x,t,e),this.y=Ft(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ft(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ft(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ut{constructor(t,e,n,i,r,a,o,l,c){Ut.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],_=i[0],m=i[3],p=i[6],E=i[1],b=i[4],M=i[7],P=i[2],R=i[5],C=i[8];return r[0]=a*_+o*E+l*P,r[3]=a*m+o*b+l*R,r[6]=a*p+o*M+l*C,r[1]=c*_+h*E+u*P,r[4]=c*m+h*b+u*R,r[7]=c*p+h*M+u*C,r[2]=d*_+f*E+g*P,r[5]=d*m+f*b+g*R,r[8]=d*p+f*M+g*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(i*c-h*n)*_,t[2]=(o*n-i*a)*_,t[3]=d*_,t[4]=(h*e-i*l)*_,t[5]=(i*r-o*e)*_,t[6]=f*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(rr.makeScale(t,e)),this}rotate(t){return this.premultiply(rr.makeRotation(-t)),this}translate(t,e){return this.premultiply(rr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const rr=new Ut;function $l(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ws(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function qh(){const s=Ws("canvas");return s.style.display="block",s}const Mo={};function zn(s){s in Mo||(Mo[s]=!0,console.warn(s))}function $h(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Yh(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Zh(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const So=new Ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bo=new Ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Kh(){const s={enabled:!0,workingColorSpace:Ai,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Qt&&(i.r=mn(i.r),i.g=mn(i.g),i.b=mn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Qt&&(i.r=Mi(i.r),i.g=Mi(i.g),i.b=Mi(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Tn?Vs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ai]:{primaries:t,whitePoint:n,transfer:Vs,toXYZ:So,fromXYZ:bo,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Se},outputColorSpaceConfig:{drawingBufferColorSpace:Se}},[Se]:{primaries:t,whitePoint:n,transfer:Qt,toXYZ:So,fromXYZ:bo,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Se}}}),s}const qt=Kh();function mn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Mi(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Jn;class Jh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Jn===void 0&&(Jn=Ws("canvas")),Jn.width=t.width,Jn.height=t.height;const n=Jn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Jn}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ws("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=mn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(mn(e[n]/255)*255):e[n]=mn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let jh=0;class Va{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=tn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(ar(i[a].image)):r.push(ar(i[a]))}else r=ar(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function ar(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Jh.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Qh=0;class Ce extends Pi{constructor(t=Ce.DEFAULT_IMAGE,e=Ce.DEFAULT_MAPPING,n=dn,i=dn,r=Qe,a=Wn,o=Ze,l=gn,c=Ce.DEFAULT_ANISOTROPY,h=Tn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=tn(),this.name="",this.source=new Va(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ht(0,0),this.repeat=new ht(1,1),this.center=new ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ut,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ul)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ki:t.x=t.x-Math.floor(t.x);break;case dn:t.x=t.x<0?0:1;break;case Qr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ki:t.y=t.y-Math.floor(t.y);break;case dn:t.y=t.y<0?0:1;break;case Qr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ce.DEFAULT_IMAGE=null;Ce.DEFAULT_MAPPING=Ul;Ce.DEFAULT_ANISOTROPY=1;class te{constructor(t=0,e=0,n=0,i=1){te.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,M=(f+1)/2,P=(p+1)/2,R=(h+d)/4,C=(u+_)/4,x=(g+m)/4;return b>M&&b>P?b<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(b),i=R/n,r=C/n):M>P?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=R/i,r=x/i):P<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(P),n=C/r,i=x/r),this.set(n,i,r,e),this}let E=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(E)<.001&&(E=1),this.x=(m-g)/E,this.y=(u-_)/E,this.z=(d-h)/E,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ft(this.x,t.x,e.x),this.y=Ft(this.y,t.y,e.y),this.z=Ft(this.z,t.z,e.z),this.w=Ft(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ft(this.x,t,e),this.y=Ft(this.y,t,e),this.z=Ft(this.z,t,e),this.w=Ft(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ft(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class tu extends Pi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new te(0,0,t,e),this.scissorTest=!1,this.viewport=new te(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qe,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ce(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new Va(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class qn extends tu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Yl extends Ce{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class eu extends Ce{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class is{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const d=r[a+0],f=r[a+1],g=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=_;return}if(u!==_||l!==d||c!==f||h!==g){let m=1-o;const p=l*d+c*f+h*g+u*_,E=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){const P=Math.sqrt(b),R=Math.atan2(P,p*E);m=Math.sin(m*R)/P,o=Math.sin(o*R)/P}const M=o*E;if(l=l*m+d*M,c=c*m+f*M,h=h*m+g*M,u=u*m+_*M,m===1-o){const P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ft(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(t=0,e=0,n=0){L.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(wo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(wo.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ft(this.x,t.x,e.x),this.y=Ft(this.y,t.y,e.y),this.z=Ft(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ft(this.x,t,e),this.y=Ft(this.y,t,e),this.z=Ft(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ft(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return or.copy(this).projectOnVector(t),this.sub(or)}reflect(t){return this.sub(or.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ft(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const or=new L,wo=new is;class ss{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(We.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(We.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=We.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,We):We.fromBufferAttribute(r,a),We.applyMatrix4(t.matrixWorld),this.expandByPoint(We);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ls.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ls.copy(n.boundingBox)),ls.applyMatrix4(t.matrixWorld),this.union(ls)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,We),We.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Oi),cs.subVectors(this.max,Oi),jn.subVectors(t.a,Oi),Qn.subVectors(t.b,Oi),ti.subVectors(t.c,Oi),xn.subVectors(Qn,jn),yn.subVectors(ti,Qn),Un.subVectors(jn,ti);let e=[0,-xn.z,xn.y,0,-yn.z,yn.y,0,-Un.z,Un.y,xn.z,0,-xn.x,yn.z,0,-yn.x,Un.z,0,-Un.x,-xn.y,xn.x,0,-yn.y,yn.x,0,-Un.y,Un.x,0];return!lr(e,jn,Qn,ti,cs)||(e=[1,0,0,0,1,0,0,0,1],!lr(e,jn,Qn,ti,cs))?!1:(hs.crossVectors(xn,yn),e=[hs.x,hs.y,hs.z],lr(e,jn,Qn,ti,cs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,We).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(We).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(rn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const rn=[new L,new L,new L,new L,new L,new L,new L,new L],We=new L,ls=new ss,jn=new L,Qn=new L,ti=new L,xn=new L,yn=new L,Un=new L,Oi=new L,cs=new L,hs=new L,Nn=new L;function lr(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Nn.fromArray(s,r);const o=i.x*Math.abs(Nn.x)+i.y*Math.abs(Nn.y)+i.z*Math.abs(Nn.z),l=t.dot(Nn),c=e.dot(Nn),h=n.dot(Nn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const nu=new ss,Fi=new L,cr=new L;class Ga{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):nu.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fi.subVectors(t,this.center);const e=Fi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Fi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(cr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fi.copy(t.center).add(cr)),this.expandByPoint(Fi.copy(t.center).sub(cr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const an=new L,hr=new L,us=new L,Mn=new L,ur=new L,ds=new L,dr=new L;class Zl{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,an)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=an.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(an.copy(this.origin).addScaledVector(this.direction,e),an.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){hr.copy(t).add(e).multiplyScalar(.5),us.copy(e).sub(t).normalize(),Mn.copy(this.origin).sub(hr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(us),o=Mn.dot(this.direction),l=-Mn.dot(us),c=Mn.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(hr).addScaledVector(us,d),f}intersectSphere(t,e){an.subVectors(t.center,this.origin);const n=an.dot(this.direction),i=an.dot(an)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,an)!==null}intersectTriangle(t,e,n,i,r){ur.subVectors(e,t),ds.subVectors(n,t),dr.crossVectors(ur,ds);let a=this.direction.dot(dr),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Mn.subVectors(this.origin,t);const l=o*this.direction.dot(ds.crossVectors(Mn,ds));if(l<0)return null;const c=o*this.direction.dot(ur.cross(Mn));if(c<0||l+c>a)return null;const h=-o*Mn.dot(dr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ie{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,g,_,m){ie.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,g,_,m)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ie().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/ei.setFromMatrixColumn(t,0).length(),r=1/ei.setFromMatrixColumn(t,1).length(),a=1/ei.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,g=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d+_*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d-_*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,g=o*h,_=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-_*u}else if(t.order==="XZY"){const d=a*l,f=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(iu,t,su)}lookAt(t,e,n){const i=this.elements;return Ue.subVectors(t,e),Ue.lengthSq()===0&&(Ue.z=1),Ue.normalize(),Sn.crossVectors(n,Ue),Sn.lengthSq()===0&&(Math.abs(n.z)===1?Ue.x+=1e-4:Ue.z+=1e-4,Ue.normalize(),Sn.crossVectors(n,Ue)),Sn.normalize(),fs.crossVectors(Ue,Sn),i[0]=Sn.x,i[4]=fs.x,i[8]=Ue.x,i[1]=Sn.y,i[5]=fs.y,i[9]=Ue.y,i[2]=Sn.z,i[6]=fs.z,i[10]=Ue.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],E=n[3],b=n[7],M=n[11],P=n[15],R=i[0],C=i[4],x=i[8],v=i[12],y=i[1],A=i[5],D=i[9],F=i[13],V=i[2],q=i[6],G=i[10],K=i[14],W=i[3],rt=i[7],nt=i[11],tt=i[15];return r[0]=a*R+o*y+l*V+c*W,r[4]=a*C+o*A+l*q+c*rt,r[8]=a*x+o*D+l*G+c*nt,r[12]=a*v+o*F+l*K+c*tt,r[1]=h*R+u*y+d*V+f*W,r[5]=h*C+u*A+d*q+f*rt,r[9]=h*x+u*D+d*G+f*nt,r[13]=h*v+u*F+d*K+f*tt,r[2]=g*R+_*y+m*V+p*W,r[6]=g*C+_*A+m*q+p*rt,r[10]=g*x+_*D+m*G+p*nt,r[14]=g*v+_*F+m*K+p*tt,r[3]=E*R+b*y+M*V+P*W,r[7]=E*C+b*A+M*q+P*rt,r[11]=E*x+b*D+M*G+P*nt,r[15]=E*v+b*F+M*K+P*tt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*l*u-i*c*u-r*o*d+n*c*d+i*o*f-n*l*f)+_*(+e*l*f-e*c*d+r*a*d-i*a*f+i*c*h-r*l*h)+m*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-i*o*h-e*l*u+e*o*d+i*a*u-n*a*d+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],_=t[13],m=t[14],p=t[15],E=u*m*c-_*d*c+_*l*f-o*m*f-u*l*p+o*d*p,b=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,M=h*_*c-g*u*c+g*o*f-a*_*f-h*o*p+a*u*p,P=g*u*l-h*_*l-g*o*d+a*_*d+h*o*m-a*u*m,R=e*E+n*b+i*M+r*P;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/R;return t[0]=E*C,t[1]=(_*d*r-u*m*r-_*i*f+n*m*f+u*i*p-n*d*p)*C,t[2]=(o*m*r-_*l*r+_*i*c-n*m*c-o*i*p+n*l*p)*C,t[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*f-n*l*f)*C,t[4]=b*C,t[5]=(h*m*r-g*d*r+g*i*f-e*m*f-h*i*p+e*d*p)*C,t[6]=(g*l*r-a*m*r-g*i*c+e*m*c+a*i*p-e*l*p)*C,t[7]=(a*d*r-h*l*r+h*i*c-e*d*c-a*i*f+e*l*f)*C,t[8]=M*C,t[9]=(g*u*r-h*_*r-g*n*f+e*_*f+h*n*p-e*u*p)*C,t[10]=(a*_*r-g*o*r+g*n*c-e*_*c-a*n*p+e*o*p)*C,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*C,t[12]=P*C,t[13]=(h*_*i-g*u*i+g*n*d-e*_*d-h*n*m+e*u*m)*C,t[14]=(g*o*i-a*_*i-g*n*l+e*_*l+a*n*m-e*o*m)*C,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*d+e*o*d)*C,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,_=a*h,m=a*u,p=o*u,E=l*c,b=l*h,M=l*u,P=n.x,R=n.y,C=n.z;return i[0]=(1-(_+p))*P,i[1]=(f+M)*P,i[2]=(g-b)*P,i[3]=0,i[4]=(f-M)*R,i[5]=(1-(d+p))*R,i[6]=(m+E)*R,i[7]=0,i[8]=(g+b)*C,i[9]=(m-E)*C,i[10]=(1-(d+_))*C,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=ei.set(i[0],i[1],i[2]).length();const a=ei.set(i[4],i[5],i[6]).length(),o=ei.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Xe.copy(this);const c=1/r,h=1/a,u=1/o;return Xe.elements[0]*=c,Xe.elements[1]*=c,Xe.elements[2]*=c,Xe.elements[4]*=h,Xe.elements[5]*=h,Xe.elements[6]*=h,Xe.elements[8]*=u,Xe.elements[9]*=u,Xe.elements[10]*=u,e.setFromRotationMatrix(Xe),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=pn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i);let f,g;if(o===pn)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Gs)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=pn){const l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),d=(e+t)*c,f=(n+i)*h;let g,_;if(o===pn)g=(a+r)*u,_=-2*u;else if(o===Gs)g=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ei=new L,Xe=new ie,iu=new L(0,0,0),su=new L(1,1,1),Sn=new L,fs=new L,Ue=new L,Eo=new ie,To=new is;class en{constructor(t=0,e=0,n=0,i=en.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Ft(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ft(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ft(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ft(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ft(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ft(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Eo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Eo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return To.setFromEuler(this),this.setFromQuaternion(To,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}en.DEFAULT_ORDER="XYZ";class Wa{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let ru=0;const Ao=new L,ni=new is,on=new ie,ps=new L,Bi=new L,au=new L,ou=new is,Co=new L(1,0,0),Ro=new L(0,1,0),Po=new L(0,0,1),Lo={type:"added"},lu={type:"removed"},ii={type:"childadded",child:null},fr={type:"childremoved",child:null};class ve extends Pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=tn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ve.DEFAULT_UP.clone();const t=new L,e=new en,n=new is,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ie},normalMatrix:{value:new Ut}}),this.matrix=new ie,this.matrixWorld=new ie,this.matrixAutoUpdate=ve.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ni.setFromAxisAngle(t,e),this.quaternion.multiply(ni),this}rotateOnWorldAxis(t,e){return ni.setFromAxisAngle(t,e),this.quaternion.premultiply(ni),this}rotateX(t){return this.rotateOnAxis(Co,t)}rotateY(t){return this.rotateOnAxis(Ro,t)}rotateZ(t){return this.rotateOnAxis(Po,t)}translateOnAxis(t,e){return Ao.copy(t).applyQuaternion(this.quaternion),this.position.add(Ao.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Co,t)}translateY(t){return this.translateOnAxis(Ro,t)}translateZ(t){return this.translateOnAxis(Po,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(on.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ps.copy(t):ps.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Bi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?on.lookAt(Bi,ps,this.up):on.lookAt(ps,Bi,this.up),this.quaternion.setFromRotationMatrix(on),i&&(on.extractRotation(i.matrixWorld),ni.setFromRotationMatrix(on),this.quaternion.premultiply(ni.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Lo),ii.child=t,this.dispatchEvent(ii),ii.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(lu),fr.child=t,this.dispatchEvent(fr),fr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),on.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),on.multiply(t.parent.matrixWorld)),t.applyMatrix4(on),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Lo),ii.child=t,this.dispatchEvent(ii),ii.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bi,t,au),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bi,ou,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}ve.DEFAULT_UP=new L(0,1,0);ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const qe=new L,ln=new L,pr=new L,cn=new L,si=new L,ri=new L,Io=new L,mr=new L,gr=new L,vr=new L,_r=new te,xr=new te,yr=new te;class He{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),qe.subVectors(t,e),i.cross(qe);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){qe.subVectors(i,e),ln.subVectors(n,e),pr.subVectors(t,e);const a=qe.dot(qe),o=qe.dot(ln),l=qe.dot(pr),c=ln.dot(ln),h=ln.dot(pr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,cn)===null?!1:cn.x>=0&&cn.y>=0&&cn.x+cn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,cn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,cn.x),l.addScaledVector(a,cn.y),l.addScaledVector(o,cn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return _r.setScalar(0),xr.setScalar(0),yr.setScalar(0),_r.fromBufferAttribute(t,e),xr.fromBufferAttribute(t,n),yr.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(_r,r.x),a.addScaledVector(xr,r.y),a.addScaledVector(yr,r.z),a}static isFrontFacing(t,e,n,i){return qe.subVectors(n,e),ln.subVectors(t,e),qe.cross(ln).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qe.subVectors(this.c,this.b),ln.subVectors(this.a,this.b),qe.cross(ln).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return He.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return He.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return He.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return He.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return He.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;si.subVectors(i,n),ri.subVectors(r,n),mr.subVectors(t,n);const l=si.dot(mr),c=ri.dot(mr);if(l<=0&&c<=0)return e.copy(n);gr.subVectors(t,i);const h=si.dot(gr),u=ri.dot(gr);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(si,a);vr.subVectors(t,r);const f=si.dot(vr),g=ri.dot(vr);if(g>=0&&f<=g)return e.copy(r);const _=f*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(ri,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Io.subVectors(r,i),o=(u-h)/(u-h+(f-g)),e.copy(i).addScaledVector(Io,o);const p=1/(m+_+d);return a=_*p,o=d*p,e.copy(n).addScaledVector(si,a).addScaledVector(ri,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Kl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},bn={h:0,s:0,l:0},ms={h:0,s:0,l:0};function Mr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class It{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Se){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,qt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,qt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=qt.workingColorSpace){if(t=Ha(t,1),e=Ft(e,0,1),n=Ft(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Mr(a,r,t+1/3),this.g=Mr(a,r,t),this.b=Mr(a,r,t-1/3)}return qt.toWorkingColorSpace(this,i),this}setStyle(t,e=Se){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Se){const n=Kl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=mn(t.r),this.g=mn(t.g),this.b=mn(t.b),this}copyLinearToSRGB(t){return this.r=Mi(t.r),this.g=Mi(t.g),this.b=Mi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Se){return qt.fromWorkingColorSpace(Me.copy(this),t),Math.round(Ft(Me.r*255,0,255))*65536+Math.round(Ft(Me.g*255,0,255))*256+Math.round(Ft(Me.b*255,0,255))}getHexString(t=Se){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=qt.workingColorSpace){qt.fromWorkingColorSpace(Me.copy(this),e);const n=Me.r,i=Me.g,r=Me.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=qt.workingColorSpace){return qt.fromWorkingColorSpace(Me.copy(this),e),t.r=Me.r,t.g=Me.g,t.b=Me.b,t}getStyle(t=Se){qt.fromWorkingColorSpace(Me.copy(this),t);const e=Me.r,n=Me.g,i=Me.b;return t!==Se?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(bn),this.setHSL(bn.h+t,bn.s+e,bn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(bn),t.getHSL(ms);const n=qi(bn.h,ms.h,e),i=qi(bn.s,ms.s,e),r=qi(bn.l,ms.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Me=new It;It.NAMES=Kl;let cu=0;class Li extends Pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=tn(),this.name="",this.type="Material",this.blending=xi,this.side=Rn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vr,this.blendDst=Gr,this.blendEquation=Vn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=Si,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_o,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Kn,this.stencilZFail=Kn,this.stencilZPass=Kn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==xi&&(n.blending=this.blending),this.side!==Rn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vr&&(n.blendSrc=this.blendSrc),this.blendDst!==Gr&&(n.blendDst=this.blendDst),this.blendEquation!==Vn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Si&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==_o&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Kn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Kn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Kn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ee extends Li{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.combine=Il,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const fe=new L,gs=new ht;let hu=0;class Je{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ta,this.updateRanges=[],this.gpuType=fn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)gs.fromBufferAttribute(this,e),gs.applyMatrix3(t),this.setXY(e,gs.x,gs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyMatrix3(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyMatrix4(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyNormalMatrix(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.transformDirection(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ye(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=jt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ye(e,this.array)),e}setX(t,e){return this.normalized&&(e=jt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ye(e,this.array)),e}setY(t,e){return this.normalized&&(e=jt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ye(e,this.array)),e}setZ(t,e){return this.normalized&&(e=jt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ye(e,this.array)),e}setW(t,e){return this.normalized&&(e=jt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array),i=jt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array),i=jt(i,this.array),r=jt(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ta&&(t.usage=this.usage),t}}class Jl extends Je{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class jl extends Je{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ee extends Je{constructor(t,e,n){super(new Float32Array(t),e,n)}}let uu=0;const ke=new ie,Sr=new ve,ai=new L,Ne=new ss,ki=new ss,ge=new L;class Re extends Pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uu++}),this.uuid=tn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($l(t)?jl:Jl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ut().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ke.makeRotationFromQuaternion(t),this.applyMatrix4(ke),this}rotateX(t){return ke.makeRotationX(t),this.applyMatrix4(ke),this}rotateY(t){return ke.makeRotationY(t),this.applyMatrix4(ke),this}rotateZ(t){return ke.makeRotationZ(t),this.applyMatrix4(ke),this}translate(t,e,n){return ke.makeTranslation(t,e,n),this.applyMatrix4(ke),this}scale(t,e,n){return ke.makeScale(t,e,n),this.applyMatrix4(ke),this}lookAt(t){return Sr.lookAt(t),Sr.updateMatrix(),this.applyMatrix4(Sr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ai).negate(),this.translate(ai.x,ai.y,ai.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ee(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ss);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Ne.setFromBufferAttribute(r),this.morphTargetsRelative?(ge.addVectors(this.boundingBox.min,Ne.min),this.boundingBox.expandByPoint(ge),ge.addVectors(this.boundingBox.max,Ne.max),this.boundingBox.expandByPoint(ge)):(this.boundingBox.expandByPoint(Ne.min),this.boundingBox.expandByPoint(Ne.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ga);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(Ne.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];ki.setFromBufferAttribute(o),this.morphTargetsRelative?(ge.addVectors(Ne.min,ki.min),Ne.expandByPoint(ge),ge.addVectors(Ne.max,ki.max),Ne.expandByPoint(ge)):(Ne.expandByPoint(ki.min),Ne.expandByPoint(ki.max))}Ne.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)ge.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(ge));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ge.fromBufferAttribute(o,c),l&&(ai.fromBufferAttribute(t,c),ge.add(ai)),i=Math.max(i,n.distanceToSquared(ge))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Je(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let x=0;x<n.count;x++)o[x]=new L,l[x]=new L;const c=new L,h=new L,u=new L,d=new ht,f=new ht,g=new ht,_=new L,m=new L;function p(x,v,y){c.fromBufferAttribute(n,x),h.fromBufferAttribute(n,v),u.fromBufferAttribute(n,y),d.fromBufferAttribute(r,x),f.fromBufferAttribute(r,v),g.fromBufferAttribute(r,y),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const A=1/(f.x*g.y-g.x*f.y);isFinite(A)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(A),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(A),o[x].add(_),o[v].add(_),o[y].add(_),l[x].add(m),l[v].add(m),l[y].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let x=0,v=E.length;x<v;++x){const y=E[x],A=y.start,D=y.count;for(let F=A,V=A+D;F<V;F+=3)p(t.getX(F+0),t.getX(F+1),t.getX(F+2))}const b=new L,M=new L,P=new L,R=new L;function C(x){P.fromBufferAttribute(i,x),R.copy(P);const v=o[x];b.copy(v),b.sub(P.multiplyScalar(P.dot(v))).normalize(),M.crossVectors(R,v);const A=M.dot(l[x])<0?-1:1;a.setXYZW(x,b.x,b.y,b.z,A)}for(let x=0,v=E.length;x<v;++x){const y=E[x],A=y.start,D=y.count;for(let F=A,V=A+D;F<V;F+=3)C(t.getX(F+0)),C(t.getX(F+1)),C(t.getX(F+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),_=t.getX(d+1),m=t.getX(d+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ge.fromBufferAttribute(t,e),ge.normalize(),t.setXYZ(e,ge.x,ge.y,ge.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Je(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Re,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Do=new ie,On=new Zl,vs=new Ga,Uo=new L,_s=new L,xs=new L,ys=new L,br=new L,Ms=new L,No=new L,Ss=new L;class Bt extends ve{constructor(t=new Re,e=new Ee){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Ms.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(br.fromBufferAttribute(u,t),a?Ms.addScaledVector(br,h):Ms.addScaledVector(br.sub(e),h))}e.add(Ms)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),vs.copy(n.boundingSphere),vs.applyMatrix4(r),On.copy(t.ray).recast(t.near),!(vs.containsPoint(On.origin)===!1&&(On.intersectSphere(vs,Uo)===null||On.origin.distanceToSquared(Uo)>(t.far-t.near)**2))&&(Do.copy(r).invert(),On.copy(t.ray).applyMatrix4(Do),!(n.boundingBox!==null&&On.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,On)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],E=Math.max(m.start,f.start),b=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,P=b;M<P;M+=3){const R=o.getX(M),C=o.getX(M+1),x=o.getX(M+2);i=bs(this,p,t,n,c,h,u,R,C,x),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const E=o.getX(m),b=o.getX(m+1),M=o.getX(m+2);i=bs(this,a,t,n,c,h,u,E,b,M),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],E=Math.max(m.start,f.start),b=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,P=b;M<P;M+=3){const R=M,C=M+1,x=M+2;i=bs(this,p,t,n,c,h,u,R,C,x),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const E=m,b=m+1,M=m+2;i=bs(this,a,t,n,c,h,u,E,b,M),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function du(s,t,e,n,i,r,a,o){let l;if(t.side===Ie?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Rn,o),l===null)return null;Ss.copy(o),Ss.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Ss);return c<e.near||c>e.far?null:{distance:c,point:Ss.clone(),object:s}}function bs(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,_s),s.getVertexPosition(l,xs),s.getVertexPosition(c,ys);const h=du(s,t,e,n,_s,xs,ys,No);if(h){const u=new L;He.getBarycoord(No,_s,xs,ys,u),i&&(h.uv=He.getInterpolatedAttribute(i,o,l,c,u,new ht)),r&&(h.uv1=He.getInterpolatedAttribute(r,o,l,c,u,new ht)),a&&(h.normal=He.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new L,materialIndex:0};He.getNormal(_s,xs,ys,d.normal),h.face=d,h.barycoord=u}return h}class Ii extends Re{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(u,2));function g(_,m,p,E,b,M,P,R,C,x,v){const y=M/C,A=P/x,D=M/2,F=P/2,V=R/2,q=C+1,G=x+1;let K=0,W=0;const rt=new L;for(let nt=0;nt<G;nt++){const tt=nt*A-F;for(let at=0;at<q;at++){const xt=at*y-D;rt[_]=xt*E,rt[m]=tt*b,rt[p]=V,c.push(rt.x,rt.y,rt.z),rt[_]=0,rt[m]=0,rt[p]=R>0?1:-1,h.push(rt.x,rt.y,rt.z),u.push(at/C),u.push(1-nt/x),K+=1}}for(let nt=0;nt<x;nt++)for(let tt=0;tt<C;tt++){const at=d+tt+q*nt,xt=d+tt+q*(nt+1),B=d+(tt+1)+q*(nt+1),j=d+(tt+1)+q*nt;l.push(at,xt,j),l.push(xt,B,j),W+=6}o.addGroup(f,W,v),f+=W,d+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ii(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ci(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Te(s){const t={};for(let e=0;e<s.length;e++){const n=Ci(s[e]);for(const i in n)t[i]=n[i]}return t}function fu(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Ql(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:qt.workingColorSpace}const pu={clone:Ci,merge:Te};var mu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class vn extends Li{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mu,this.fragmentShader=gu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ci(t.uniforms),this.uniformsGroups=fu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class tc extends ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ie,this.projectionMatrix=new ie,this.projectionMatrixInverse=new ie,this.coordinateSystem=pn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const wn=new L,Oo=new ht,Fo=new ht;class ze extends tc{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ji*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Xi*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ji*2*Math.atan(Math.tan(Xi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(wn.x,wn.y).multiplyScalar(-t/wn.z),wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(wn.x,wn.y).multiplyScalar(-t/wn.z)}getViewSize(t,e){return this.getViewBounds(t,Oo,Fo),e.subVectors(Fo,Oo)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Xi*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const oi=-90,li=1;class vu extends ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new ze(oi,li,t,e);i.layers=this.layers,this.add(i);const r=new ze(oi,li,t,e);r.layers=this.layers,this.add(r);const a=new ze(oi,li,t,e);a.layers=this.layers,this.add(a);const o=new ze(oi,li,t,e);o.layers=this.layers,this.add(o);const l=new ze(oi,li,t,e);l.layers=this.layers,this.add(l);const c=new ze(oi,li,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===pn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Gs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class ec extends Ce{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:bi,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class _u extends qn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new ec(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Qe}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ii(5,5,5),r=new vn({name:"CubemapFromEquirect",uniforms:Ci(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ie,blending:An});r.uniforms.tEquirect.value=e;const a=new Bt(i,r),o=e.minFilter;return e.minFilter===Wn&&(e.minFilter=Qe),new vu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class $e extends ve{constructor(){super(),this.isGroup=!0,this.type="Group"}}const xu={type:"move"};class wr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(xu)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new $e;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Bo extends ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new en,this.environmentIntensity=1,this.environmentRotation=new en,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class yu{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ta,this.updateRanges=[],this.version=0,this.uuid=tn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=tn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=tn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const we=new L;class Xs{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Ye(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=jt(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=jt(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=jt(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=jt(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=jt(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Ye(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Ye(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Ye(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Ye(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array),i=jt(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=jt(e,this.array),n=jt(n,this.array),i=jt(i,this.array),r=jt(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new Je(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Xs(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class nc extends Li{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ci;const zi=new L,hi=new L,ui=new L,di=new ht,Hi=new ht,ic=new ie,ws=new L,Vi=new L,Es=new L,ko=new ht,Er=new ht,zo=new ht;class Ho extends ve{constructor(t=new nc){if(super(),this.isSprite=!0,this.type="Sprite",ci===void 0){ci=new Re;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new yu(e,5);ci.setIndex([0,1,2,0,2,3]),ci.setAttribute("position",new Xs(n,3,0,!1)),ci.setAttribute("uv",new Xs(n,2,3,!1))}this.geometry=ci,this.material=t,this.center=new ht(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),hi.setFromMatrixScale(this.matrixWorld),ic.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ui.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&hi.multiplyScalar(-ui.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;Ts(ws.set(-.5,-.5,0),ui,a,hi,i,r),Ts(Vi.set(.5,-.5,0),ui,a,hi,i,r),Ts(Es.set(.5,.5,0),ui,a,hi,i,r),ko.set(0,0),Er.set(1,0),zo.set(1,1);let o=t.ray.intersectTriangle(ws,Vi,Es,!1,zi);if(o===null&&(Ts(Vi.set(-.5,.5,0),ui,a,hi,i,r),Er.set(0,1),o=t.ray.intersectTriangle(ws,Es,Vi,!1,zi),o===null))return;const l=t.ray.origin.distanceTo(zi);l<t.near||l>t.far||e.push({distance:l,point:zi.clone(),uv:He.getInterpolation(zi,ws,Vi,Es,ko,Er,zo,new ht),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Ts(s,t,e,n,i,r){di.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Hi.x=r*di.x-i*di.y,Hi.y=i*di.x+r*di.y):Hi.copy(di),s.copy(t),s.x+=Hi.x,s.y+=Hi.y,s.applyMatrix4(ic)}const Tr=new L,Mu=new L,Su=new Ut;class En{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Tr.subVectors(n,e).cross(Mu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Tr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Su.getNormalMatrix(t),i=this.coplanarPoint(Tr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Fn=new Ga,As=new L;class Xa{constructor(t=new En,e=new En,n=new En,i=new En,r=new En,a=new En){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=pn){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],d=i[7],f=i[8],g=i[9],_=i[10],m=i[11],p=i[12],E=i[13],b=i[14],M=i[15];if(n[0].setComponents(l-r,d-c,m-f,M-p).normalize(),n[1].setComponents(l+r,d+c,m+f,M+p).normalize(),n[2].setComponents(l+a,d+h,m+g,M+E).normalize(),n[3].setComponents(l-a,d-h,m-g,M-E).normalize(),n[4].setComponents(l-o,d-u,m-_,M-b).normalize(),e===pn)n[5].setComponents(l+o,d+u,m+_,M+b).normalize();else if(e===Gs)n[5].setComponents(o,u,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Fn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Fn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Fn)}intersectsSprite(t){return Fn.center.set(0,0,0),Fn.radius=.7071067811865476,Fn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Fn)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(As.x=i.normal.x>0?t.max.x:t.min.x,As.y=i.normal.y>0?t.max.y:t.min.y,As.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(As)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ks extends Ce{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class sc extends Ce{constructor(t,e,n,i,r,a,o,l,c,h=yi){if(h!==yi&&h!==Ti)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===yi&&(n=Xn),n===void 0&&h===Ti&&(n=Ei),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ke,this.minFilter=l!==void 0?l:Ke,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Va(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class nn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new ht:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new L,i=[],r=[],a=[],o=new L,l=new ie;for(let f=0;f<=t;f++){const g=f/t;i[f]=this.getTangentAt(g,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(Ft(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Ft(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(i[g],f*g)),a[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class qa extends nn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ht){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class bu extends qa{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function $a(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const Cs=new L,Ar=new $a,Cr=new $a,Rr=new $a;class rc extends nn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Cs.subVectors(i[0],i[1]).add(i[0]),c=Cs);const u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Cs.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Cs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),Ar.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,_,m),Cr.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,_,m),Rr.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(Ar.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Cr.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Rr.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Ar.calc(l),Cr.calc(l),Rr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Vo(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function wu(s,t){const e=1-s;return e*e*t}function Eu(s,t){return 2*(1-s)*s*t}function Tu(s,t){return s*s*t}function $i(s,t,e,n){return wu(s,t)+Eu(s,e)+Tu(s,n)}function Au(s,t){const e=1-s;return e*e*e*t}function Cu(s,t){const e=1-s;return 3*e*e*s*t}function Ru(s,t){return 3*(1-s)*s*s*t}function Pu(s,t){return s*s*s*t}function Yi(s,t,e,n,i){return Au(s,t)+Cu(s,e)+Ru(s,n)+Pu(s,i)}class ac extends nn{constructor(t=new ht,e=new ht,n=new ht,i=new ht){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ht){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Yi(t,i.x,r.x,a.x,o.x),Yi(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Lu extends nn{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Yi(t,i.x,r.x,a.x,o.x),Yi(t,i.y,r.y,a.y,o.y),Yi(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class oc extends nn{constructor(t=new ht,e=new ht){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ht){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ht){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Iu extends nn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lc extends nn{constructor(t=new ht,e=new ht,n=new ht){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ht){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set($i(t,i.x,r.x,a.x),$i(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ya extends nn{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set($i(t,i.x,r.x,a.x),$i(t,i.y,r.y,a.y),$i(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class cc extends nn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ht){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Vo(o,l.x,c.x,h.x,u.x),Vo(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ht().fromArray(i))}return this}}var Aa=Object.freeze({__proto__:null,ArcCurve:bu,CatmullRomCurve3:rc,CubicBezierCurve:ac,CubicBezierCurve3:Lu,EllipseCurve:qa,LineCurve:oc,LineCurve3:Iu,QuadraticBezierCurve:lc,QuadraticBezierCurve3:Ya,SplineCurve:cc});class Du extends nn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Aa[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Aa[i.type]().fromJSON(i))}return this}}class Go extends Du{constructor(t){super(),this.type="Path",this.currentPoint=new ht,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new oc(this.currentPoint.clone(),new ht(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new lc(this.currentPoint.clone(),new ht(t,e),new ht(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new ac(this.currentPoint.clone(),new ht(t,e),new ht(n,i),new ht(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new cc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new qa(t,e,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Za extends Re{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new L,h=new ht;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ee(a,3)),this.setAttribute("normal",new ee(o,3)),this.setAttribute("uv",new ee(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Za(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class pi extends Re{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const _=[],m=n/2;let p=0;E(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(d,3)),this.setAttribute("uv",new ee(f,2));function E(){const M=new L,P=new L;let R=0;const C=(e-t)/n;for(let x=0;x<=r;x++){const v=[],y=x/r,A=y*(e-t)+t;for(let D=0;D<=i;D++){const F=D/i,V=F*l+o,q=Math.sin(V),G=Math.cos(V);P.x=A*q,P.y=-y*n+m,P.z=A*G,u.push(P.x,P.y,P.z),M.set(q,C,G).normalize(),d.push(M.x,M.y,M.z),f.push(F,1-y),v.push(g++)}_.push(v)}for(let x=0;x<i;x++)for(let v=0;v<r;v++){const y=_[v][x],A=_[v+1][x],D=_[v+1][x+1],F=_[v][x+1];(t>0||v!==0)&&(h.push(y,A,F),R+=3),(e>0||v!==r-1)&&(h.push(A,D,F),R+=3)}c.addGroup(p,R,0),p+=R}function b(M){const P=g,R=new ht,C=new L;let x=0;const v=M===!0?t:e,y=M===!0?1:-1;for(let D=1;D<=i;D++)u.push(0,m*y,0),d.push(0,y,0),f.push(.5,.5),g++;const A=g;for(let D=0;D<=i;D++){const V=D/i*l+o,q=Math.cos(V),G=Math.sin(V);C.x=v*G,C.y=m*y,C.z=v*q,u.push(C.x,C.y,C.z),d.push(0,y,0),R.x=q*.5+.5,R.y=G*.5*y+.5,f.push(R.x,R.y),g++}for(let D=0;D<i;D++){const F=P+D,V=A+D;M===!0?h.push(V,V+1,F):h.push(V+1,V,F),x+=3}c.addGroup(p,x,M===!0?1:2),p+=x}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new pi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ca extends Go{constructor(t){super(t),this.uuid=tn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Go().fromJSON(i))}return this}}class Uu{static triangulate(t,e,n=2){const i=e&&e.length,r=i?e[0]*n:t.length;let a=hc(t,0,r,n,!0);const o=[];if(!a||a.next===a.prev)return o;let l,c,h,u,d,f,g;if(i&&(a=ku(t,e,a,n)),t.length>80*n){l=h=t[0],c=u=t[1];for(let _=n;_<r;_+=n)d=t[_],f=t[_+1],d<l&&(l=d),f<c&&(c=f),d>h&&(h=d),f>u&&(u=f);g=Math.max(h-l,u-c),g=g!==0?32767/g:0}return Qi(a,o,n,l,c,g,0),o}}function hc(s,t,e,n,i){let r,a;if(i===Ku(s,t,e,n)>0)for(r=t;r<e;r+=n)a=Wo(r,s[r],s[r+1],a);else for(r=e-n;r>=t;r-=n)a=Wo(r,s[r],s[r+1],a);return a&&Js(a,a.next)&&(es(a),a=a.next),a}function $n(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Js(e,e.next)||oe(e.prev,e,e.next)===0)){if(es(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Qi(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Wu(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?Ou(s,n,i,r):Nu(s)){t.push(l.i/e|0),t.push(s.i/e|0),t.push(c.i/e|0),es(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Fu($n(s),t,e),Qi(s,t,e,n,i,r,2)):a===2&&Bu(s,t,e,n,i,r):Qi($n(s),t,e,n,i,r,1);break}}}function Nu(s){const t=s.prev,e=s,n=s.next;if(oe(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=i<r?i<a?i:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=i>r?i>a?i:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&mi(i,o,r,l,a,c,g.x,g.y)&&oe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Ou(s,t,e,n){const i=s.prev,r=s,a=s.next;if(oe(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,_=o>l?o>c?o:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,p=Ra(f,g,t,e,n),E=Ra(_,m,t,e,n);let b=s.prevZ,M=s.nextZ;for(;b&&b.z>=p&&M&&M.z<=E;){if(b.x>=f&&b.x<=_&&b.y>=g&&b.y<=m&&b!==i&&b!==a&&mi(o,h,l,u,c,d,b.x,b.y)&&oe(b.prev,b,b.next)>=0||(b=b.prevZ,M.x>=f&&M.x<=_&&M.y>=g&&M.y<=m&&M!==i&&M!==a&&mi(o,h,l,u,c,d,M.x,M.y)&&oe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=_&&b.y>=g&&b.y<=m&&b!==i&&b!==a&&mi(o,h,l,u,c,d,b.x,b.y)&&oe(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;M&&M.z<=E;){if(M.x>=f&&M.x<=_&&M.y>=g&&M.y<=m&&M!==i&&M!==a&&mi(o,h,l,u,c,d,M.x,M.y)&&oe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Fu(s,t,e){let n=s;do{const i=n.prev,r=n.next.next;!Js(i,r)&&uc(i,n,n.next,r)&&ts(i,r)&&ts(r,i)&&(t.push(i.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),es(n),es(n.next),n=s=r),n=n.next}while(n!==s);return $n(n)}function Bu(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&$u(a,o)){let l=dc(a,o);a=$n(a,a.next),l=$n(l,l.next),Qi(a,t,e,n,i,r,0),Qi(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function ku(s,t,e,n){const i=[];let r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=hc(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(qu(c));for(i.sort(zu),r=0;r<i.length;r++)e=Hu(i[r],e);return e}function zu(s,t){return s.x-t.x}function Hu(s,t){const e=Vu(s,t);if(!e)return t;const n=dc(e,s);return $n(n,n.next),$n(e,e.next)}function Vu(s,t){let e=t,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const d=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,i=e.x<e.next.x?e:e.next,d===r))return i}e=e.next}while(e!==t);if(!i)return null;const o=i,l=i.x,c=i.y;let h=1/0,u;e=i;do r>=e.x&&e.x>=l&&r!==e.x&&mi(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),ts(e,s)&&(u<h||u===h&&(e.x>i.x||e.x===i.x&&Gu(i,e)))&&(i=e,h=u)),e=e.next;while(e!==o);return i}function Gu(s,t){return oe(s.prev,s,t.prev)<0&&oe(t.next,s,s.next)<0}function Wu(s,t,e,n){let i=s;do i.z===0&&(i.z=Ra(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Xu(i)}function Xu(s){let t,e,n,i,r,a,o,l,c=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(i=e,e=e.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;e=n}r.nextZ=null,c*=2}while(a>1);return s}function Ra(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function qu(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function mi(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function $u(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Yu(s,t)&&(ts(s,t)&&ts(t,s)&&Zu(s,t)&&(oe(s.prev,s,t.prev)||oe(s,t.prev,t))||Js(s,t)&&oe(s.prev,s,s.next)>0&&oe(t.prev,t,t.next)>0)}function oe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Js(s,t){return s.x===t.x&&s.y===t.y}function uc(s,t,e,n){const i=Ps(oe(s,t,e)),r=Ps(oe(s,t,n)),a=Ps(oe(e,n,s)),o=Ps(oe(e,n,t));return!!(i!==r&&a!==o||i===0&&Rs(s,e,t)||r===0&&Rs(s,n,t)||a===0&&Rs(e,s,n)||o===0&&Rs(e,t,n))}function Rs(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Ps(s){return s>0?1:s<0?-1:0}function Yu(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&uc(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function ts(s,t){return oe(s.prev,s,s.next)<0?oe(s,t,s.next)>=0&&oe(s,s.prev,t)>=0:oe(s,t,s.prev)<0||oe(s,s.next,t)<0}function Zu(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function dc(s,t){const e=new Pa(s.i,s.x,s.y),n=new Pa(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Wo(s,t,e,n){const i=new Pa(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function es(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Pa(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Ku(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Zi{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Zi.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];Xo(t),qo(n,t);let a=t.length;e.forEach(Xo);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,qo(n,e[l]);const o=Uu.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Xo(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function qo(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Ri extends Re{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const E=p*d-a;for(let b=0;b<c;b++){const M=b*u-r;g.push(M,-E,0),_.push(0,0,1),m.push(b/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let E=0;E<o;E++){const b=E+c*p,M=E+c*(p+1),P=E+1+c*(p+1),R=E+1+c*p;f.push(b,M,R),f.push(M,P,R)}this.setIndex(f),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(_,3)),this.setAttribute("uv",new ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ri(t.width,t.height,t.widthSegments,t.heightSegments)}}class un extends Re{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const d=(e-t)/i,f=new L,g=new ht;for(let _=0;_<=i;_++){for(let m=0;m<=n;m++){const p=r+m/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let _=0;_<i;_++){const m=_*(n+1);for(let p=0;p<n;p++){const E=p+m,b=E,M=E+n+1,P=E+n+2,R=E+1;o.push(b,M,R),o.push(M,P,R)}}this.setIndex(o),this.setAttribute("position",new ee(l,3)),this.setAttribute("normal",new ee(c,3)),this.setAttribute("uv",new ee(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new un(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class qs extends Re{constructor(t=new Ca([new ht(0,.5),new ht(-.5,-.5),new ht(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],i=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new ee(i,3)),this.setAttribute("normal",new ee(r,3)),this.setAttribute("uv",new ee(a,2));function c(h){const u=i.length/3,d=h.extractPoints(e);let f=d.shape;const g=d.holes;Zi.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){const E=g[m];Zi.isClockWise(E)===!0&&(g[m]=E.reverse())}const _=Zi.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){const E=g[m];f=f.concat(E)}for(let m=0,p=f.length;m<p;m++){const E=f[m];i.push(E.x,E.y,0),r.push(0,0,1),a.push(E.x,E.y)}for(let m=0,p=_.length;m<p;m++){const E=_[m],b=E[0]+u,M=E[1]+u,P=E[2]+u;n.push(b,M,P),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Ju(e,t)}static fromJSON(t,e){const n=[];for(let i=0,r=t.shapes.length;i<r;i++){const a=e[t.shapes[i]];n.push(a)}return new qs(n,t.curveSegments)}}function Ju(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){const i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}class $s extends Re{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new L,d=new L,f=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const E=[],b=p/n;let M=0;p===0&&a===0?M=.5/e:p===n&&l===Math.PI&&(M=-.5/e);for(let P=0;P<=e;P++){const R=P/e;u.x=-t*Math.cos(i+R*r)*Math.sin(a+b*o),u.y=t*Math.cos(a+b*o),u.z=t*Math.sin(i+R*r)*Math.sin(a+b*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),m.push(R+M,1-b),E.push(c++)}h.push(E)}for(let p=0;p<n;p++)for(let E=0;E<e;E++){const b=h[p][E+1],M=h[p][E],P=h[p+1][E],R=h[p+1][E+1];(p!==0||a>0)&&f.push(b,M,R),(p!==n-1||l<Math.PI)&&f.push(M,P,R)}this.setIndex(f),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(_,3)),this.setAttribute("uv",new ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class gi extends Re{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new L,u=new L,d=new L;for(let f=0;f<=n;f++)for(let g=0;g<=i;g++){const _=g/i*r,m=f/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(_),u.y=(t+e*Math.cos(m))*Math.sin(_),u.z=e*Math.sin(m),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(g/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=i;g++){const _=(i+1)*f+g-1,m=(i+1)*(f-1)+g-1,p=(i+1)*(f-1)+g,E=(i+1)*f+g;a.push(_,m,E),a.push(m,p,E)}this.setIndex(a),this.setAttribute("position",new ee(o,3)),this.setAttribute("normal",new ee(l,3)),this.setAttribute("uv",new ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gi(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ys extends Re{constructor(t=new Ya(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new L,l=new L,c=new ht;let h=new L;const u=[],d=[],f=[],g=[];_(),this.setIndex(g),this.setAttribute("position",new ee(u,3)),this.setAttribute("normal",new ee(d,3)),this.setAttribute("uv",new ee(f,2));function _(){for(let b=0;b<e;b++)m(b);m(r===!1?e:0),E(),p()}function m(b){h=t.getPointAt(b/e,h);const M=a.normals[b],P=a.binormals[b];for(let R=0;R<=i;R++){const C=R/i*Math.PI*2,x=Math.sin(C),v=-Math.cos(C);l.x=v*M.x+x*P.x,l.y=v*M.y+x*P.y,l.z=v*M.z+x*P.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let b=1;b<=e;b++)for(let M=1;M<=i;M++){const P=(i+1)*(b-1)+(M-1),R=(i+1)*b+(M-1),C=(i+1)*b+M,x=(i+1)*(b-1)+M;g.push(P,R,x),g.push(R,C,x)}}function E(){for(let b=0;b<=e;b++)for(let M=0;M<=i;M++)c.x=b/e,c.y=M/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Ys(new Aa[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class Le extends Li{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new It(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xl,this.normalScale=new ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class fc extends Le{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ht(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ft(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new It(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new It(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new It(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class ju extends Li{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=yh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Qu extends Li{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Ka extends ve{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new It(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class td extends Ka{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new It(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Pr=new ie,$o=new L,Yo=new L;class pc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ht(512,512),this.map=null,this.mapPass=null,this.matrix=new ie,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Xa,this._frameExtents=new ht(1,1),this._viewportCount=1,this._viewports=[new te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;$o.setFromMatrixPosition(t.matrixWorld),e.position.copy($o),Yo.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Yo),e.updateMatrixWorld(),Pr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Pr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Pr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Zo=new ie,Gi=new L,Lr=new L;class ed extends pc{constructor(){super(new ze(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ht(4,2),this._viewportCount=6,this._viewports=[new te(2,1,1,1),new te(0,1,1,1),new te(3,1,1,1),new te(1,1,1,1),new te(3,0,1,1),new te(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Gi.setFromMatrixPosition(t.matrixWorld),n.position.copy(Gi),Lr.copy(n.position),Lr.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Lr),n.updateMatrixWorld(),i.makeTranslation(-Gi.x,-Gi.y,-Gi.z),Zo.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zo)}}class Ko extends Ka{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new ed}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Ja extends tc{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class nd extends pc{constructor(){super(new Ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class id extends Ka{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.target=new ve,this.shadow=new nd}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class sd extends ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}const Jo=new ie;class rd{constructor(t,e,n=0,i=1/0){this.ray=new Zl(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Wa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Jo.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Jo),this}intersectObject(t,e=!0,n=[]){return La(t,this,n,e),n.sort(jo),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)La(t[i],this,n,e);return n.sort(jo),n}}function jo(s,t){return s.distance-t.distance}function La(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)La(r[a],t,e,!0)}}function Qo(s,t,e,n){const i=ad(n);switch(e){case Bl:return s*t;case zl:return s*t;case Hl:return s*t*2;case Vl:return s*t/i.components*i.byteLength;case Ba:return s*t/i.components*i.byteLength;case Gl:return s*t*2/i.components*i.byteLength;case ka:return s*t*2/i.components*i.byteLength;case kl:return s*t*3/i.components*i.byteLength;case Ze:return s*t*4/i.components*i.byteLength;case za:return s*t*4/i.components*i.byteLength;case Us:case Ns:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Os:case Fs:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ea:case ia:return Math.max(s,16)*Math.max(t,8)/4;case ta:case na:return Math.max(s,8)*Math.max(t,8)/2;case sa:case ra:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case aa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case la:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ca:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ha:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case ua:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case da:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case fa:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case pa:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ma:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case ga:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case va:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case _a:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case xa:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case ya:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Bs:case Ma:case Sa:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Wl:case ba:return Math.ceil(s/4)*Math.ceil(t/4)*8;case wa:case Ea:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ad(s){switch(s){case gn:case Nl:return{byteLength:1,components:1};case Ji:case Ol:case ns:return{byteLength:2,components:1};case Oa:case Fa:return{byteLength:2,components:4};case Xn:case Na:case fn:return{byteLength:4,components:1};case Fl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ua}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ua);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function mc(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function od(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],_=u[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const _=u[f];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var ld=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,hd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ud=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,fd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,md=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,vd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_d=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Md=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Sd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,bd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,wd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ed=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Td=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ad=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Cd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Rd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Pd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ld=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Id=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Dd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ud=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Nd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Od=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Fd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bd="gl_FragColor = linearToOutputTexel( gl_FragColor );",kd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,zd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Hd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Vd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Gd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Xd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$d=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Kd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,tf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,ef=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,sf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,af=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,of=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,cf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,uf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,df=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ff=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_f=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Mf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Sf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,bf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ef=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Af=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Cf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Lf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,If=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Df=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Uf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Of=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ff=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Bf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,kf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Hf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Xf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,$f=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Yf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Kf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,jf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ep=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,np=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ip=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,sp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ap=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,op=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const lp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,up=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,mp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,gp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,vp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,_p=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,xp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Mp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,bp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ep=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ap=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Rp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Pp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ip=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Dp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Up=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Np=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Op=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Fp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,zp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Hp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ot={alphahash_fragment:ld,alphahash_pars_fragment:cd,alphamap_fragment:hd,alphamap_pars_fragment:ud,alphatest_fragment:dd,alphatest_pars_fragment:fd,aomap_fragment:pd,aomap_pars_fragment:md,batching_pars_vertex:gd,batching_vertex:vd,begin_vertex:_d,beginnormal_vertex:xd,bsdfs:yd,iridescence_fragment:Md,bumpmap_pars_fragment:Sd,clipping_planes_fragment:bd,clipping_planes_pars_fragment:wd,clipping_planes_pars_vertex:Ed,clipping_planes_vertex:Td,color_fragment:Ad,color_pars_fragment:Cd,color_pars_vertex:Rd,color_vertex:Pd,common:Ld,cube_uv_reflection_fragment:Id,defaultnormal_vertex:Dd,displacementmap_pars_vertex:Ud,displacementmap_vertex:Nd,emissivemap_fragment:Od,emissivemap_pars_fragment:Fd,colorspace_fragment:Bd,colorspace_pars_fragment:kd,envmap_fragment:zd,envmap_common_pars_fragment:Hd,envmap_pars_fragment:Vd,envmap_pars_vertex:Gd,envmap_physical_pars_fragment:tf,envmap_vertex:Wd,fog_vertex:Xd,fog_pars_vertex:qd,fog_fragment:$d,fog_pars_fragment:Yd,gradientmap_pars_fragment:Zd,lightmap_pars_fragment:Kd,lights_lambert_fragment:Jd,lights_lambert_pars_fragment:jd,lights_pars_begin:Qd,lights_toon_fragment:ef,lights_toon_pars_fragment:nf,lights_phong_fragment:sf,lights_phong_pars_fragment:rf,lights_physical_fragment:af,lights_physical_pars_fragment:of,lights_fragment_begin:lf,lights_fragment_maps:cf,lights_fragment_end:hf,logdepthbuf_fragment:uf,logdepthbuf_pars_fragment:df,logdepthbuf_pars_vertex:ff,logdepthbuf_vertex:pf,map_fragment:mf,map_pars_fragment:gf,map_particle_fragment:vf,map_particle_pars_fragment:_f,metalnessmap_fragment:xf,metalnessmap_pars_fragment:yf,morphinstance_vertex:Mf,morphcolor_vertex:Sf,morphnormal_vertex:bf,morphtarget_pars_vertex:wf,morphtarget_vertex:Ef,normal_fragment_begin:Tf,normal_fragment_maps:Af,normal_pars_fragment:Cf,normal_pars_vertex:Rf,normal_vertex:Pf,normalmap_pars_fragment:Lf,clearcoat_normal_fragment_begin:If,clearcoat_normal_fragment_maps:Df,clearcoat_pars_fragment:Uf,iridescence_pars_fragment:Nf,opaque_fragment:Of,packing:Ff,premultiplied_alpha_fragment:Bf,project_vertex:kf,dithering_fragment:zf,dithering_pars_fragment:Hf,roughnessmap_fragment:Vf,roughnessmap_pars_fragment:Gf,shadowmap_pars_fragment:Wf,shadowmap_pars_vertex:Xf,shadowmap_vertex:qf,shadowmask_pars_fragment:$f,skinbase_vertex:Yf,skinning_pars_vertex:Zf,skinning_vertex:Kf,skinnormal_vertex:Jf,specularmap_fragment:jf,specularmap_pars_fragment:Qf,tonemapping_fragment:tp,tonemapping_pars_fragment:ep,transmission_fragment:np,transmission_pars_fragment:ip,uv_pars_fragment:sp,uv_pars_vertex:rp,uv_vertex:ap,worldpos_vertex:op,background_vert:lp,background_frag:cp,backgroundCube_vert:hp,backgroundCube_frag:up,cube_vert:dp,cube_frag:fp,depth_vert:pp,depth_frag:mp,distanceRGBA_vert:gp,distanceRGBA_frag:vp,equirect_vert:_p,equirect_frag:xp,linedashed_vert:yp,linedashed_frag:Mp,meshbasic_vert:Sp,meshbasic_frag:bp,meshlambert_vert:wp,meshlambert_frag:Ep,meshmatcap_vert:Tp,meshmatcap_frag:Ap,meshnormal_vert:Cp,meshnormal_frag:Rp,meshphong_vert:Pp,meshphong_frag:Lp,meshphysical_vert:Ip,meshphysical_frag:Dp,meshtoon_vert:Up,meshtoon_frag:Np,points_vert:Op,points_frag:Fp,shadow_vert:Bp,shadow_frag:kp,sprite_vert:zp,sprite_frag:Hp},st={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ut}},envmap:{envMap:{value:null},envMapRotation:{value:new Ut},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ut},normalScale:{value:new ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0},uvTransform:{value:new Ut}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}}},je={basic:{uniforms:Te([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Ot.meshbasic_vert,fragmentShader:Ot.meshbasic_frag},lambert:{uniforms:Te([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new It(0)}}]),vertexShader:Ot.meshlambert_vert,fragmentShader:Ot.meshlambert_frag},phong:{uniforms:Te([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30}}]),vertexShader:Ot.meshphong_vert,fragmentShader:Ot.meshphong_frag},standard:{uniforms:Te([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ot.meshphysical_vert,fragmentShader:Ot.meshphysical_frag},toon:{uniforms:Te([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new It(0)}}]),vertexShader:Ot.meshtoon_vert,fragmentShader:Ot.meshtoon_frag},matcap:{uniforms:Te([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Ot.meshmatcap_vert,fragmentShader:Ot.meshmatcap_frag},points:{uniforms:Te([st.points,st.fog]),vertexShader:Ot.points_vert,fragmentShader:Ot.points_frag},dashed:{uniforms:Te([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ot.linedashed_vert,fragmentShader:Ot.linedashed_frag},depth:{uniforms:Te([st.common,st.displacementmap]),vertexShader:Ot.depth_vert,fragmentShader:Ot.depth_frag},normal:{uniforms:Te([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Ot.meshnormal_vert,fragmentShader:Ot.meshnormal_frag},sprite:{uniforms:Te([st.sprite,st.fog]),vertexShader:Ot.sprite_vert,fragmentShader:Ot.sprite_frag},background:{uniforms:{uvTransform:{value:new Ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ot.background_vert,fragmentShader:Ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ut}},vertexShader:Ot.backgroundCube_vert,fragmentShader:Ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ot.cube_vert,fragmentShader:Ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ot.equirect_vert,fragmentShader:Ot.equirect_frag},distanceRGBA:{uniforms:Te([st.common,st.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ot.distanceRGBA_vert,fragmentShader:Ot.distanceRGBA_frag},shadow:{uniforms:Te([st.lights,st.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:Ot.shadow_vert,fragmentShader:Ot.shadow_frag}};je.physical={uniforms:Te([je.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ut},clearcoatNormalScale:{value:new ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ut},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ut},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ut},transmissionSamplerSize:{value:new ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ut},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ut},anisotropyVector:{value:new ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ut}}]),vertexShader:Ot.meshphysical_vert,fragmentShader:Ot.meshphysical_frag};const Ls={r:0,b:0,g:0},Bn=new en,Vp=new ie;function Gp(s,t,e,n,i,r,a){const o=new It(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(b){let M=b.isScene===!0?b.background:null;return M&&M.isTexture&&(M=(b.backgroundBlurriness>0?e:t).get(M)),M}function _(b){let M=!1;const P=g(b);P===null?p(o,l):P&&P.isColor&&(p(P,1),M=!0);const R=s.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,a):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(b,M){const P=g(M);P&&(P.isCubeTexture||P.mapping===Zs)?(h===void 0&&(h=new Bt(new Ii(1,1,1),new vn({name:"BackgroundCubeMaterial",uniforms:Ci(je.backgroundCube.uniforms),vertexShader:je.backgroundCube.vertexShader,fragmentShader:je.backgroundCube.fragmentShader,side:Ie,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,C,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Bn.copy(M.backgroundRotation),Bn.x*=-1,Bn.y*=-1,Bn.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(Bn.y*=-1,Bn.z*=-1),h.material.uniforms.envMap.value=P,h.material.uniforms.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Vp.makeRotationFromEuler(Bn)),h.material.toneMapped=qt.getTransfer(P.colorSpace)!==Qt,(u!==P||d!==P.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=P,d=P.version,f=s.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):P&&P.isTexture&&(c===void 0&&(c=new Bt(new Ri(2,2),new vn({name:"BackgroundMaterial",uniforms:Ci(je.background.uniforms),vertexShader:je.background.vertexShader,fragmentShader:je.background.fragmentShader,side:Rn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=P,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=qt.getTransfer(P.colorSpace)!==Qt,P.matrixAutoUpdate===!0&&P.updateMatrix(),c.material.uniforms.uvTransform.value.copy(P.matrix),(u!==P||d!==P.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=P,d=P.version,f=s.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function p(b,M){b.getRGB(Ls,Ql(s)),n.buffers.color.setClear(Ls.r,Ls.g,Ls.b,M,a)}function E(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,M=1){o.set(b),l=M,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,p(o,l)},render:_,addToRenderList:m,dispose:E}}function Wp(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(y,A,D,F,V){let q=!1;const G=u(F,D,A);r!==G&&(r=G,c(r.object)),q=f(y,F,D,V),q&&g(y,F,D,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,M(y,A,D,F),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(y){return s.bindVertexArray(y)}function h(y){return s.deleteVertexArray(y)}function u(y,A,D){const F=D.wireframe===!0;let V=n[y.id];V===void 0&&(V={},n[y.id]=V);let q=V[A.id];q===void 0&&(q={},V[A.id]=q);let G=q[F];return G===void 0&&(G=d(l()),q[F]=G),G}function d(y){const A=[],D=[],F=[];for(let V=0;V<e;V++)A[V]=0,D[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:D,attributeDivisors:F,object:y,attributes:{},index:null}}function f(y,A,D,F){const V=r.attributes,q=A.attributes;let G=0;const K=D.getAttributes();for(const W in K)if(K[W].location>=0){const nt=V[W];let tt=q[W];if(tt===void 0&&(W==="instanceMatrix"&&y.instanceMatrix&&(tt=y.instanceMatrix),W==="instanceColor"&&y.instanceColor&&(tt=y.instanceColor)),nt===void 0||nt.attribute!==tt||tt&&nt.data!==tt.data)return!0;G++}return r.attributesNum!==G||r.index!==F}function g(y,A,D,F){const V={},q=A.attributes;let G=0;const K=D.getAttributes();for(const W in K)if(K[W].location>=0){let nt=q[W];nt===void 0&&(W==="instanceMatrix"&&y.instanceMatrix&&(nt=y.instanceMatrix),W==="instanceColor"&&y.instanceColor&&(nt=y.instanceColor));const tt={};tt.attribute=nt,nt&&nt.data&&(tt.data=nt.data),V[W]=tt,G++}r.attributes=V,r.attributesNum=G,r.index=F}function _(){const y=r.newAttributes;for(let A=0,D=y.length;A<D;A++)y[A]=0}function m(y){p(y,0)}function p(y,A){const D=r.newAttributes,F=r.enabledAttributes,V=r.attributeDivisors;D[y]=1,F[y]===0&&(s.enableVertexAttribArray(y),F[y]=1),V[y]!==A&&(s.vertexAttribDivisor(y,A),V[y]=A)}function E(){const y=r.newAttributes,A=r.enabledAttributes;for(let D=0,F=A.length;D<F;D++)A[D]!==y[D]&&(s.disableVertexAttribArray(D),A[D]=0)}function b(y,A,D,F,V,q,G){G===!0?s.vertexAttribIPointer(y,A,D,V,q):s.vertexAttribPointer(y,A,D,F,V,q)}function M(y,A,D,F){_();const V=F.attributes,q=D.getAttributes(),G=A.defaultAttributeValues;for(const K in q){const W=q[K];if(W.location>=0){let rt=V[K];if(rt===void 0&&(K==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),K==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),rt!==void 0){const nt=rt.normalized,tt=rt.itemSize,at=t.get(rt);if(at===void 0)continue;const xt=at.buffer,B=at.type,j=at.bytesPerElement,ft=B===s.INT||B===s.UNSIGNED_INT||rt.gpuType===Na;if(rt.isInterleavedBufferAttribute){const it=rt.data,Tt=it.stride,$t=rt.offset;if(it.isInstancedInterleavedBuffer){for(let Ct=0;Ct<W.locationSize;Ct++)p(W.location+Ct,it.meshPerAttribute);y.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let Ct=0;Ct<W.locationSize;Ct++)m(W.location+Ct);s.bindBuffer(s.ARRAY_BUFFER,xt);for(let Ct=0;Ct<W.locationSize;Ct++)b(W.location+Ct,tt/W.locationSize,B,nt,Tt*j,($t+tt/W.locationSize*Ct)*j,ft)}else{if(rt.isInstancedBufferAttribute){for(let it=0;it<W.locationSize;it++)p(W.location+it,rt.meshPerAttribute);y.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let it=0;it<W.locationSize;it++)m(W.location+it);s.bindBuffer(s.ARRAY_BUFFER,xt);for(let it=0;it<W.locationSize;it++)b(W.location+it,tt/W.locationSize,B,nt,tt*j,tt/W.locationSize*it*j,ft)}}else if(G!==void 0){const nt=G[K];if(nt!==void 0)switch(nt.length){case 2:s.vertexAttrib2fv(W.location,nt);break;case 3:s.vertexAttrib3fv(W.location,nt);break;case 4:s.vertexAttrib4fv(W.location,nt);break;default:s.vertexAttrib1fv(W.location,nt)}}}}E()}function P(){x();for(const y in n){const A=n[y];for(const D in A){const F=A[D];for(const V in F)h(F[V].object),delete F[V];delete A[D]}delete n[y]}}function R(y){if(n[y.id]===void 0)return;const A=n[y.id];for(const D in A){const F=A[D];for(const V in F)h(F[V].object),delete F[V];delete A[D]}delete n[y.id]}function C(y){for(const A in n){const D=n[A];if(D[y.id]===void 0)continue;const F=D[y.id];for(const V in F)h(F[V].object),delete F[V];delete D[y.id]}}function x(){v(),a=!0,r!==i&&(r=i,c(r.object))}function v(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:x,resetDefaultState:v,dispose:P,releaseStatesOfGeometry:R,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:m,disableUnusedAttributes:E}}function Xp(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*d[_];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function qp(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(C){return!(C!==Ze&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){const x=C===ns&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==gn&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==fn&&!x)}function l(C){if(C==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),E=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,R=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:E,maxVaryings:b,maxFragmentUniforms:M,vertexTextures:P,maxSamples:R}}function $p(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new En,o=new Ut,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{const E=r?0:n,b=E*4;let M=p.clippingState||null;l.value=M,M=h(g,d,b,f);for(let P=0;P!==b;++P)M[P]=e[P];p.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=E}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=f+_*4,E=d.matrixWorldInverse;o.getNormalMatrix(E),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,M=f;b!==_;++b,M+=4)a.copy(u[b]).applyMatrix4(E,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Yp(s){let t=new WeakMap;function e(a,o){return o===Jr?a.mapping=bi:o===jr&&(a.mapping=wi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Jr||o===jr)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new _u(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const vi=4,tl=[.125,.215,.35,.446,.526,.582],Gn=20,Ir=new Ja,el=new It;let Dr=null,Ur=0,Nr=0,Or=!1;const Hn=(1+Math.sqrt(5))/2,fi=1/Hn,nl=[new L(-Hn,fi,0),new L(Hn,fi,0),new L(-fi,0,Hn),new L(fi,0,Hn),new L(0,Hn,-fi),new L(0,Hn,fi),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Zp=new L;class Ia{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=Zp}=r;Dr=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),Or=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Dr,Ur,Nr),this._renderer.xr.enabled=Or,t.scissorTest=!1,Is(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===bi||t.mapping===wi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Dr=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),Or=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Qe,minFilter:Qe,generateMipmaps:!1,type:ns,format:Ze,colorSpace:Ai,depthBuffer:!1},i=il(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=il(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Kp(r)),this._blurMaterial=Jp(r,t,e)}return i}_compileMaterial(t){const e=new Bt(this._lodPlanes[0],t);this._renderer.compile(e,Ir)}_sceneToCubeUV(t,e,n,i,r){const l=new ze(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(el),u.toneMapping=Cn,u.autoClear=!1;const g=new Ee({name:"PMREM.Background",side:Ie,depthWrite:!1,depthTest:!1}),_=new Bt(new Ii,g);let m=!1;const p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(el),m=!0);for(let E=0;E<6;E++){const b=E%3;b===0?(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[E],r.y,r.z)):b===1?(l.up.set(0,0,c[E]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[E],r.z)):(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[E]));const M=this._cubeSize;Is(i,b*M,E>2?M:0,M,M),u.setRenderTarget(i),m&&u.render(_,l),u.render(t,l)}_.geometry.dispose(),_.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===bi||t.mapping===wi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=rl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sl());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Bt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Is(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Ir)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=nl[(i-r-1)%nl.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Bt(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Gn-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):Gn;m>Gn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Gn}`);const p=[];let E=0;for(let C=0;C<Gn;++C){const x=C/_,v=Math.exp(-x*x/2);p.push(v),C===0?E+=v:C<m&&(E+=2*v)}for(let C=0;C<p.length;C++)p[C]=p[C]/E;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:b}=this;d.dTheta.value=g,d.mipInt.value=b-n;const M=this._sizeLods[i],P=3*M*(i>b-vi?i-b+vi:0),R=4*(this._cubeSize-M);Is(e,P,R,3*M,2*M),l.setRenderTarget(e),l.render(u,Ir)}}function Kp(s){const t=[],e=[],n=[];let i=s;const r=s-vi+1+tl.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-vi?l=tl[a-s+vi-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,m=2,p=1,E=new Float32Array(_*g*f),b=new Float32Array(m*g*f),M=new Float32Array(p*g*f);for(let R=0;R<f;R++){const C=R%3*2/3-1,x=R>2?0:-1,v=[C,x,0,C+2/3,x,0,C+2/3,x+1,0,C,x,0,C+2/3,x+1,0,C,x+1,0];E.set(v,_*g*R),b.set(d,m*g*R);const y=[R,R,R,R,R,R];M.set(y,p*g*R)}const P=new Re;P.setAttribute("position",new Je(E,_)),P.setAttribute("uv",new Je(b,m)),P.setAttribute("faceIndex",new Je(M,p)),t.push(P),i>vi&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function il(s,t,e){const n=new qn(s,t,e);return n.texture.mapping=Zs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Is(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Jp(s,t,e){const n=new Float32Array(Gn),i=new L(0,1,0);return new vn({name:"SphericalGaussianBlur",defines:{n:Gn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ja(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function sl(){return new vn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ja(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function rl(){return new vn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ja(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function ja(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function jp(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Jr||l===jr,h=l===bi||l===wi;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Ia(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Ia(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Qp(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&zn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function tm(s,t,e,n){const i={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete i[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)t.update(d[f],s.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const E=f.array;_=f.version;for(let b=0,M=E.length;b<M;b+=3){const P=E[b+0],R=E[b+1],C=E[b+2];d.push(P,R,R,C,C,P)}}else if(g!==void 0){const E=g.array;_=g.version;for(let b=0,M=E.length/3-1;b<M;b+=3){const P=b+0,R=b+1,C=b+2;d.push(P,R,R,C,C,P)}}else return;const m=new($l(d)?jl:Jl)(d,1);m.version=_;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function em(s,t,e){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,g){g!==0&&(s.drawElementsInstanced(n,f,r,d*a,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,g);let p=0;for(let E=0;E<g;E++)p+=f[E]*_[E];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function nm(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function im(s,t,e){const n=new WeakMap,i=new te;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let y=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var f=y;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],E=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let M=0;g===!0&&(M=1),_===!0&&(M=2),m===!0&&(M=3);let P=o.attributes.position.count*M,R=1;P>t.maxTextureSize&&(R=Math.ceil(P/t.maxTextureSize),P=t.maxTextureSize);const C=new Float32Array(P*R*4*u),x=new Yl(C,P,R,u);x.type=fn,x.needsUpdate=!0;const v=M*4;for(let A=0;A<u;A++){const D=p[A],F=E[A],V=b[A],q=P*R*4*A;for(let G=0;G<D.count;G++){const K=G*v;g===!0&&(i.fromBufferAttribute(D,G),C[q+K+0]=i.x,C[q+K+1]=i.y,C[q+K+2]=i.z,C[q+K+3]=0),_===!0&&(i.fromBufferAttribute(F,G),C[q+K+4]=i.x,C[q+K+5]=i.y,C[q+K+6]=i.z,C[q+K+7]=0),m===!0&&(i.fromBufferAttribute(V,G),C[q+K+8]=i.x,C[q+K+9]=i.y,C[q+K+10]=i.z,C[q+K+11]=V.itemSize===4?i.w:1)}}d={count:u,texture:x,size:new ht(P,R)},n.set(o,d),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",_),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function sm(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const gc=new Ce,al=new sc(1,1),vc=new Yl,_c=new eu,xc=new ec,ol=[],ll=[],cl=new Float32Array(16),hl=new Float32Array(9),ul=new Float32Array(4);function Di(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=ol[i];if(r===void 0&&(r=new Float32Array(i),ol[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function pe(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function me(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function js(s,t){let e=ll[t];e===void 0&&(e=new Int32Array(t),ll[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function rm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function am(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pe(e,t))return;s.uniform2fv(this.addr,t),me(e,t)}}function om(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(pe(e,t))return;s.uniform3fv(this.addr,t),me(e,t)}}function lm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pe(e,t))return;s.uniform4fv(this.addr,t),me(e,t)}}function cm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(pe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),me(e,t)}else{if(pe(e,n))return;ul.set(n),s.uniformMatrix2fv(this.addr,!1,ul),me(e,n)}}function hm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(pe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),me(e,t)}else{if(pe(e,n))return;hl.set(n),s.uniformMatrix3fv(this.addr,!1,hl),me(e,n)}}function um(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(pe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),me(e,t)}else{if(pe(e,n))return;cl.set(n),s.uniformMatrix4fv(this.addr,!1,cl),me(e,n)}}function dm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function fm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pe(e,t))return;s.uniform2iv(this.addr,t),me(e,t)}}function pm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pe(e,t))return;s.uniform3iv(this.addr,t),me(e,t)}}function mm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pe(e,t))return;s.uniform4iv(this.addr,t),me(e,t)}}function gm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function vm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pe(e,t))return;s.uniform2uiv(this.addr,t),me(e,t)}}function _m(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pe(e,t))return;s.uniform3uiv(this.addr,t),me(e,t)}}function xm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pe(e,t))return;s.uniform4uiv(this.addr,t),me(e,t)}}function ym(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(al.compareFunction=ql,r=al):r=gc,e.setTexture2D(t||r,i)}function Mm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||_c,i)}function Sm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||xc,i)}function bm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||vc,i)}function wm(s){switch(s){case 5126:return rm;case 35664:return am;case 35665:return om;case 35666:return lm;case 35674:return cm;case 35675:return hm;case 35676:return um;case 5124:case 35670:return dm;case 35667:case 35671:return fm;case 35668:case 35672:return pm;case 35669:case 35673:return mm;case 5125:return gm;case 36294:return vm;case 36295:return _m;case 36296:return xm;case 35678:case 36198:case 36298:case 36306:case 35682:return ym;case 35679:case 36299:case 36307:return Mm;case 35680:case 36300:case 36308:case 36293:return Sm;case 36289:case 36303:case 36311:case 36292:return bm}}function Em(s,t){s.uniform1fv(this.addr,t)}function Tm(s,t){const e=Di(t,this.size,2);s.uniform2fv(this.addr,e)}function Am(s,t){const e=Di(t,this.size,3);s.uniform3fv(this.addr,e)}function Cm(s,t){const e=Di(t,this.size,4);s.uniform4fv(this.addr,e)}function Rm(s,t){const e=Di(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Pm(s,t){const e=Di(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Lm(s,t){const e=Di(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Im(s,t){s.uniform1iv(this.addr,t)}function Dm(s,t){s.uniform2iv(this.addr,t)}function Um(s,t){s.uniform3iv(this.addr,t)}function Nm(s,t){s.uniform4iv(this.addr,t)}function Om(s,t){s.uniform1uiv(this.addr,t)}function Fm(s,t){s.uniform2uiv(this.addr,t)}function Bm(s,t){s.uniform3uiv(this.addr,t)}function km(s,t){s.uniform4uiv(this.addr,t)}function zm(s,t,e){const n=this.cache,i=t.length,r=js(e,i);pe(n,r)||(s.uniform1iv(this.addr,r),me(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||gc,r[a])}function Hm(s,t,e){const n=this.cache,i=t.length,r=js(e,i);pe(n,r)||(s.uniform1iv(this.addr,r),me(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||_c,r[a])}function Vm(s,t,e){const n=this.cache,i=t.length,r=js(e,i);pe(n,r)||(s.uniform1iv(this.addr,r),me(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||xc,r[a])}function Gm(s,t,e){const n=this.cache,i=t.length,r=js(e,i);pe(n,r)||(s.uniform1iv(this.addr,r),me(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||vc,r[a])}function Wm(s){switch(s){case 5126:return Em;case 35664:return Tm;case 35665:return Am;case 35666:return Cm;case 35674:return Rm;case 35675:return Pm;case 35676:return Lm;case 5124:case 35670:return Im;case 35667:case 35671:return Dm;case 35668:case 35672:return Um;case 35669:case 35673:return Nm;case 5125:return Om;case 36294:return Fm;case 36295:return Bm;case 36296:return km;case 35678:case 36198:case 36298:case 36306:case 35682:return zm;case 35679:case 36299:case 36307:return Hm;case 35680:case 36300:case 36308:case 36293:return Vm;case 36289:case 36303:case 36311:case 36292:return Gm}}class Xm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=wm(e.type)}}class qm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Wm(e.type)}}class $m{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Fr=/(\w+)(\])?(\[|\.)?/g;function dl(s,t){s.seq.push(t),s.map[t.id]=t}function Ym(s,t,e){const n=s.name,i=n.length;for(Fr.lastIndex=0;;){const r=Fr.exec(n),a=Fr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){dl(e,c===void 0?new Xm(o,s,t):new qm(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new $m(o),dl(e,u)),e=u}}}class ks{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);Ym(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function fl(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Zm=37297;let Km=0;function Jm(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const pl=new Ut;function jm(s){qt._getMatrix(pl,qt.workingColorSpace,s);const t=`mat3( ${pl.elements.map(e=>e.toFixed(4))} )`;switch(qt.getTransfer(s)){case Vs:return[t,"LinearTransferOETF"];case Qt:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function ml(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+Jm(s.getShaderSource(t),a)}else return i}function Qm(s,t){const e=jm(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function tg(s,t){let e;switch(t){case fh:e="Linear";break;case ph:e="Reinhard";break;case mh:e="Cineon";break;case Dl:e="ACESFilmic";break;case vh:e="AgX";break;case _h:e="Neutral";break;case gh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ds=new L;function eg(){qt.getLuminanceCoefficients(Ds);const s=Ds.x.toFixed(4),t=Ds.y.toFixed(4),e=Ds.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ng(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Wi).join(`
`)}function ig(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function sg(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Wi(s){return s!==""}function gl(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function vl(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const rg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Da(s){return s.replace(rg,og)}const ag=new Map;function og(s,t){let e=Ot[t];if(e===void 0){const n=ag.get(t);if(n!==void 0)e=Ot[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Da(e)}const lg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _l(s){return s.replace(lg,cg)}function cg(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function xl(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function hg(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Pl?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Ll?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===hn&&(t="SHADOWMAP_TYPE_VSM"),t}function ug(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case bi:case wi:t="ENVMAP_TYPE_CUBE";break;case Zs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function dg(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case wi:t="ENVMAP_MODE_REFRACTION";break}return t}function fg(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Il:t="ENVMAP_BLENDING_MULTIPLY";break;case uh:t="ENVMAP_BLENDING_MIX";break;case dh:t="ENVMAP_BLENDING_ADD";break}return t}function pg(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function mg(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=hg(e),c=ug(e),h=dg(e),u=fg(e),d=pg(e),f=ng(e),g=ig(r),_=i.createProgram();let m,p,E=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Wi).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Wi).join(`
`),p.length>0&&(p+=`
`)):(m=[xl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Wi).join(`
`),p=[xl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Cn?"#define TONE_MAPPING":"",e.toneMapping!==Cn?Ot.tonemapping_pars_fragment:"",e.toneMapping!==Cn?tg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ot.colorspace_pars_fragment,Qm("linearToOutputTexel",e.outputColorSpace),eg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Wi).join(`
`)),a=Da(a),a=gl(a,e),a=vl(a,e),o=Da(o),o=gl(o,e),o=vl(o,e),a=_l(a),o=_l(o),e.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===xo?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const b=E+m+a,M=E+p+o,P=fl(i,i.VERTEX_SHADER,b),R=fl(i,i.FRAGMENT_SHADER,M);i.attachShader(_,P),i.attachShader(_,R),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function C(A){if(s.debug.checkShaderErrors){const D=i.getProgramInfoLog(_).trim(),F=i.getShaderInfoLog(P).trim(),V=i.getShaderInfoLog(R).trim();let q=!0,G=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(q=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,P,R);else{const K=ml(i,P,"vertex"),W=ml(i,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+K+`
`+W)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(F===""||V==="")&&(G=!1);G&&(A.diagnostics={runnable:q,programLog:D,vertexShader:{log:F,prefix:m},fragmentShader:{log:V,prefix:p}})}i.deleteShader(P),i.deleteShader(R),x=new ks(i,_),v=sg(i,_)}let x;this.getUniforms=function(){return x===void 0&&C(this),x};let v;this.getAttributes=function(){return v===void 0&&C(this),v};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(_,Zm)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Km++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=P,this.fragmentShader=R,this}let gg=0;class vg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new _g(t),e.set(t,n)),n}}class _g{constructor(t){this.id=gg++,this.code=t,this.usedTimes=0}}function xg(s,t,e,n,i,r,a){const o=new Wa,l=new vg,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(v){return c.add(v),v===0?"uv":`uv${v}`}function m(v,y,A,D,F){const V=D.fog,q=F.geometry,G=v.isMeshStandardMaterial?D.environment:null,K=(v.isMeshStandardMaterial?e:t).get(v.envMap||G),W=K&&K.mapping===Zs?K.image.height:null,rt=g[v.type];v.precision!==null&&(f=i.getMaxPrecision(v.precision),f!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",f,"instead."));const nt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,tt=nt!==void 0?nt.length:0;let at=0;q.morphAttributes.position!==void 0&&(at=1),q.morphAttributes.normal!==void 0&&(at=2),q.morphAttributes.color!==void 0&&(at=3);let xt,B,j,ft;if(rt){const Kt=je[rt];xt=Kt.vertexShader,B=Kt.fragmentShader}else xt=v.vertexShader,B=v.fragmentShader,l.update(v),j=l.getVertexShaderID(v),ft=l.getFragmentShaderID(v);const it=s.getRenderTarget(),Tt=s.state.buffers.depth.getReversed(),$t=F.isInstancedMesh===!0,Ct=F.isBatchedMesh===!0,ue=!!v.map,ae=!!v.matcap,kt=!!K,I=!!v.aoMap,Oe=!!v.lightMap,zt=!!v.bumpMap,Ht=!!v.normalMap,St=!!v.displacementMap,se=!!v.emissiveMap,Mt=!!v.metalnessMap,T=!!v.roughnessMap,S=v.anisotropy>0,k=v.clearcoat>0,Y=v.dispersion>0,J=v.iridescence>0,$=v.sheen>0,yt=v.transmission>0,ct=S&&!!v.anisotropyMap,mt=k&&!!v.clearcoatMap,Gt=k&&!!v.clearcoatNormalMap,et=k&&!!v.clearcoatRoughnessMap,gt=J&&!!v.iridescenceMap,At=J&&!!v.iridescenceThicknessMap,Rt=$&&!!v.sheenColorMap,vt=$&&!!v.sheenRoughnessMap,Vt=!!v.specularMap,Nt=!!v.specularColorMap,ne=!!v.specularIntensityMap,U=yt&&!!v.transmissionMap,ot=yt&&!!v.thicknessMap,X=!!v.gradientMap,Z=!!v.alphaMap,dt=v.alphaTest>0,ut=!!v.alphaHash,Dt=!!v.extensions;let le=Cn;v.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(le=s.toneMapping);const xe={shaderID:rt,shaderType:v.type,shaderName:v.name,vertexShader:xt,fragmentShader:B,defines:v.defines,customVertexShaderID:j,customFragmentShaderID:ft,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:f,batching:Ct,batchingColor:Ct&&F._colorsTexture!==null,instancing:$t,instancingColor:$t&&F.instanceColor!==null,instancingMorph:$t&&F.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:it===null?s.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:Ai,alphaToCoverage:!!v.alphaToCoverage,map:ue,matcap:ae,envMap:kt,envMapMode:kt&&K.mapping,envMapCubeUVHeight:W,aoMap:I,lightMap:Oe,bumpMap:zt,normalMap:Ht,displacementMap:d&&St,emissiveMap:se,normalMapObjectSpace:Ht&&v.normalMapType===Sh,normalMapTangentSpace:Ht&&v.normalMapType===Xl,metalnessMap:Mt,roughnessMap:T,anisotropy:S,anisotropyMap:ct,clearcoat:k,clearcoatMap:mt,clearcoatNormalMap:Gt,clearcoatRoughnessMap:et,dispersion:Y,iridescence:J,iridescenceMap:gt,iridescenceThicknessMap:At,sheen:$,sheenColorMap:Rt,sheenRoughnessMap:vt,specularMap:Vt,specularColorMap:Nt,specularIntensityMap:ne,transmission:yt,transmissionMap:U,thicknessMap:ot,gradientMap:X,opaque:v.transparent===!1&&v.blending===xi&&v.alphaToCoverage===!1,alphaMap:Z,alphaTest:dt,alphaHash:ut,combine:v.combine,mapUv:ue&&_(v.map.channel),aoMapUv:I&&_(v.aoMap.channel),lightMapUv:Oe&&_(v.lightMap.channel),bumpMapUv:zt&&_(v.bumpMap.channel),normalMapUv:Ht&&_(v.normalMap.channel),displacementMapUv:St&&_(v.displacementMap.channel),emissiveMapUv:se&&_(v.emissiveMap.channel),metalnessMapUv:Mt&&_(v.metalnessMap.channel),roughnessMapUv:T&&_(v.roughnessMap.channel),anisotropyMapUv:ct&&_(v.anisotropyMap.channel),clearcoatMapUv:mt&&_(v.clearcoatMap.channel),clearcoatNormalMapUv:Gt&&_(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(v.clearcoatRoughnessMap.channel),iridescenceMapUv:gt&&_(v.iridescenceMap.channel),iridescenceThicknessMapUv:At&&_(v.iridescenceThicknessMap.channel),sheenColorMapUv:Rt&&_(v.sheenColorMap.channel),sheenRoughnessMapUv:vt&&_(v.sheenRoughnessMap.channel),specularMapUv:Vt&&_(v.specularMap.channel),specularColorMapUv:Nt&&_(v.specularColorMap.channel),specularIntensityMapUv:ne&&_(v.specularIntensityMap.channel),transmissionMapUv:U&&_(v.transmissionMap.channel),thicknessMapUv:ot&&_(v.thicknessMap.channel),alphaMapUv:Z&&_(v.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Ht||S),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!q.attributes.uv&&(ue||Z),fog:!!V,useFog:v.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Tt,skinning:F.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:at,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&A.length>0,shadowMapType:s.shadowMap.type,toneMapping:le,decodeVideoTexture:ue&&v.map.isVideoTexture===!0&&qt.getTransfer(v.map.colorSpace)===Qt,decodeVideoTextureEmissive:se&&v.emissiveMap.isVideoTexture===!0&&qt.getTransfer(v.emissiveMap.colorSpace)===Qt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Ae,flipSided:v.side===Ie,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Dt&&v.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Dt&&v.extensions.multiDraw===!0||Ct)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return xe.vertexUv1s=c.has(1),xe.vertexUv2s=c.has(2),xe.vertexUv3s=c.has(3),c.clear(),xe}function p(v){const y=[];if(v.shaderID?y.push(v.shaderID):(y.push(v.customVertexShaderID),y.push(v.customFragmentShaderID)),v.defines!==void 0)for(const A in v.defines)y.push(A),y.push(v.defines[A]);return v.isRawShaderMaterial===!1&&(E(y,v),b(y,v),y.push(s.outputColorSpace)),y.push(v.customProgramCacheKey),y.join()}function E(v,y){v.push(y.precision),v.push(y.outputColorSpace),v.push(y.envMapMode),v.push(y.envMapCubeUVHeight),v.push(y.mapUv),v.push(y.alphaMapUv),v.push(y.lightMapUv),v.push(y.aoMapUv),v.push(y.bumpMapUv),v.push(y.normalMapUv),v.push(y.displacementMapUv),v.push(y.emissiveMapUv),v.push(y.metalnessMapUv),v.push(y.roughnessMapUv),v.push(y.anisotropyMapUv),v.push(y.clearcoatMapUv),v.push(y.clearcoatNormalMapUv),v.push(y.clearcoatRoughnessMapUv),v.push(y.iridescenceMapUv),v.push(y.iridescenceThicknessMapUv),v.push(y.sheenColorMapUv),v.push(y.sheenRoughnessMapUv),v.push(y.specularMapUv),v.push(y.specularColorMapUv),v.push(y.specularIntensityMapUv),v.push(y.transmissionMapUv),v.push(y.thicknessMapUv),v.push(y.combine),v.push(y.fogExp2),v.push(y.sizeAttenuation),v.push(y.morphTargetsCount),v.push(y.morphAttributeCount),v.push(y.numDirLights),v.push(y.numPointLights),v.push(y.numSpotLights),v.push(y.numSpotLightMaps),v.push(y.numHemiLights),v.push(y.numRectAreaLights),v.push(y.numDirLightShadows),v.push(y.numPointLightShadows),v.push(y.numSpotLightShadows),v.push(y.numSpotLightShadowsWithMaps),v.push(y.numLightProbes),v.push(y.shadowMapType),v.push(y.toneMapping),v.push(y.numClippingPlanes),v.push(y.numClipIntersection),v.push(y.depthPacking)}function b(v,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),v.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),v.push(o.mask)}function M(v){const y=g[v.type];let A;if(y){const D=je[y];A=pu.clone(D.uniforms)}else A=v.uniforms;return A}function P(v,y){let A;for(let D=0,F=h.length;D<F;D++){const V=h[D];if(V.cacheKey===y){A=V,++A.usedTimes;break}}return A===void 0&&(A=new mg(s,y,v,r),h.push(A)),A}function R(v){if(--v.usedTimes===0){const y=h.indexOf(v);h[y]=h[h.length-1],h.pop(),v.destroy()}}function C(v){l.remove(v)}function x(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:M,acquireProgram:P,releaseProgram:R,releaseShaderCache:C,programs:h,dispose:x}}function yg(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function Mg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function yl(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Ml(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,d,f,g,_,m){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},s[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),t++,p}function o(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function l(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||Mg),n.length>1&&n.sort(d||yl),i.length>1&&i.sort(d||yl)}function h(){for(let u=t,d=s.length;u<d;u++){const f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Sg(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new Ml,s.set(n,[a])):i>=r.length?(a=new Ml,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function bg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new It};break;case"SpotLight":e={position:new L,direction:new L,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function wg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let Eg=0;function Tg(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Ag(s){const t=new bg,e=wg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);const i=new L,r=new ie,a=new ie;function o(c){let h=0,u=0,d=0;for(let v=0;v<9;v++)n.probe[v].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,E=0,b=0,M=0,P=0,R=0,C=0;c.sort(Tg);for(let v=0,y=c.length;v<y;v++){const A=c[v],D=A.color,F=A.intensity,V=A.distance,q=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)h+=D.r*F,u+=D.g*F,d+=D.b*F;else if(A.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(A.sh.coefficients[G],F);C++}else if(A.isDirectionalLight){const G=t.get(A);if(G.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const K=A.shadow,W=e.get(A);W.shadowIntensity=K.intensity,W.shadowBias=K.bias,W.shadowNormalBias=K.normalBias,W.shadowRadius=K.radius,W.shadowMapSize=K.mapSize,n.directionalShadow[f]=W,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=A.shadow.matrix,E++}n.directional[f]=G,f++}else if(A.isSpotLight){const G=t.get(A);G.position.setFromMatrixPosition(A.matrixWorld),G.color.copy(D).multiplyScalar(F),G.distance=V,G.coneCos=Math.cos(A.angle),G.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),G.decay=A.decay,n.spot[_]=G;const K=A.shadow;if(A.map&&(n.spotLightMap[P]=A.map,P++,K.updateMatrices(A),A.castShadow&&R++),n.spotLightMatrix[_]=K.matrix,A.castShadow){const W=e.get(A);W.shadowIntensity=K.intensity,W.shadowBias=K.bias,W.shadowNormalBias=K.normalBias,W.shadowRadius=K.radius,W.shadowMapSize=K.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=q,M++}_++}else if(A.isRectAreaLight){const G=t.get(A);G.color.copy(D).multiplyScalar(F),G.halfWidth.set(A.width*.5,0,0),G.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=G,m++}else if(A.isPointLight){const G=t.get(A);if(G.color.copy(A.color).multiplyScalar(A.intensity),G.distance=A.distance,G.decay=A.decay,A.castShadow){const K=A.shadow,W=e.get(A);W.shadowIntensity=K.intensity,W.shadowBias=K.bias,W.shadowNormalBias=K.normalBias,W.shadowRadius=K.radius,W.shadowMapSize=K.mapSize,W.shadowCameraNear=K.camera.near,W.shadowCameraFar=K.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=q,n.pointShadowMatrix[g]=A.shadow.matrix,b++}n.point[g]=G,g++}else if(A.isHemisphereLight){const G=t.get(A);G.skyColor.copy(A.color).multiplyScalar(F),G.groundColor.copy(A.groundColor).multiplyScalar(F),n.hemi[p]=G,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const x=n.hash;(x.directionalLength!==f||x.pointLength!==g||x.spotLength!==_||x.rectAreaLength!==m||x.hemiLength!==p||x.numDirectionalShadows!==E||x.numPointShadows!==b||x.numSpotShadows!==M||x.numSpotMaps!==P||x.numLightProbes!==C)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=M+P-R,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=C,x.directionalLength=f,x.pointLength=g,x.spotLength=_,x.rectAreaLength=m,x.hemiLength=p,x.numDirectionalShadows=E,x.numPointShadows=b,x.numSpotShadows=M,x.numSpotMaps=P,x.numLightProbes=C,n.version=Eg++)}function l(c,h){let u=0,d=0,f=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,E=c.length;p<E;p++){const b=c[p];if(b.isDirectionalLight){const M=n.directional[u];M.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(i),M.direction.transformDirection(m),u++}else if(b.isSpotLight){const M=n.spot[f];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(i),M.direction.transformDirection(m),f++}else if(b.isRectAreaLight){const M=n.rectArea[g];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),M.halfWidth.set(b.width*.5,0,0),M.halfHeight.set(0,b.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),g++}else if(b.isPointLight){const M=n.point[d];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(m),d++}else if(b.isHemisphereLight){const M=n.hemi[_];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:n}}function Sl(s){const t=new Ag(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Cg(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Sl(s),t.set(i,[o])):r>=a.length?(o=new Sl(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const Rg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Pg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Lg(s,t,e){let n=new Xa;const i=new ht,r=new ht,a=new te,o=new ju({depthPacking:Mh}),l=new Qu,c={},h=e.maxTextureSize,u={[Rn]:Ie,[Ie]:Rn,[Ae]:Ae},d=new vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ht},radius:{value:4}},vertexShader:Rg,fragmentShader:Pg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new Re;g.setAttribute("position",new Je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Bt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pl;let p=this.type;this.render=function(R,C,x){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||R.length===0)return;const v=s.getRenderTarget(),y=s.getActiveCubeFace(),A=s.getActiveMipmapLevel(),D=s.state;D.setBlending(An),D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const F=p!==hn&&this.type===hn,V=p===hn&&this.type!==hn;for(let q=0,G=R.length;q<G;q++){const K=R[q],W=K.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const rt=W.getFrameExtents();if(i.multiply(rt),r.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/rt.x),i.x=r.x*rt.x,W.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/rt.y),i.y=r.y*rt.y,W.mapSize.y=r.y)),W.map===null||F===!0||V===!0){const tt=this.type!==hn?{minFilter:Ke,magFilter:Ke}:{};W.map!==null&&W.map.dispose(),W.map=new qn(i.x,i.y,tt),W.map.texture.name=K.name+".shadowMap",W.camera.updateProjectionMatrix()}s.setRenderTarget(W.map),s.clear();const nt=W.getViewportCount();for(let tt=0;tt<nt;tt++){const at=W.getViewport(tt);a.set(r.x*at.x,r.y*at.y,r.x*at.z,r.y*at.w),D.viewport(a),W.updateMatrices(K,tt),n=W.getFrustum(),M(C,x,W.camera,K,this.type)}W.isPointLightShadow!==!0&&this.type===hn&&E(W,x),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(v,y,A)};function E(R,C){const x=t.update(_);d.defines.VSM_SAMPLES!==R.blurSamples&&(d.defines.VSM_SAMPLES=R.blurSamples,f.defines.VSM_SAMPLES=R.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new qn(i.x,i.y)),d.uniforms.shadow_pass.value=R.map.texture,d.uniforms.resolution.value=R.mapSize,d.uniforms.radius.value=R.radius,s.setRenderTarget(R.mapPass),s.clear(),s.renderBufferDirect(C,null,x,d,_,null),f.uniforms.shadow_pass.value=R.mapPass.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,s.setRenderTarget(R.map),s.clear(),s.renderBufferDirect(C,null,x,f,_,null)}function b(R,C,x,v){let y=null;const A=x.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(A!==void 0)y=A;else if(y=x.isPointLight===!0?l:o,s.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const D=y.uuid,F=C.uuid;let V=c[D];V===void 0&&(V={},c[D]=V);let q=V[F];q===void 0&&(q=y.clone(),V[F]=q,C.addEventListener("dispose",P)),y=q}if(y.visible=C.visible,y.wireframe=C.wireframe,v===hn?y.side=C.shadowSide!==null?C.shadowSide:C.side:y.side=C.shadowSide!==null?C.shadowSide:u[C.side],y.alphaMap=C.alphaMap,y.alphaTest=C.alphaTest,y.map=C.map,y.clipShadows=C.clipShadows,y.clippingPlanes=C.clippingPlanes,y.clipIntersection=C.clipIntersection,y.displacementMap=C.displacementMap,y.displacementScale=C.displacementScale,y.displacementBias=C.displacementBias,y.wireframeLinewidth=C.wireframeLinewidth,y.linewidth=C.linewidth,x.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const D=s.properties.get(y);D.light=x}return y}function M(R,C,x,v,y){if(R.visible===!1)return;if(R.layers.test(C.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&y===hn)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,R.matrixWorld);const F=t.update(R),V=R.material;if(Array.isArray(V)){const q=F.groups;for(let G=0,K=q.length;G<K;G++){const W=q[G],rt=V[W.materialIndex];if(rt&&rt.visible){const nt=b(R,rt,v,y);R.onBeforeShadow(s,R,C,x,F,nt,W),s.renderBufferDirect(x,null,F,nt,R,W),R.onAfterShadow(s,R,C,x,F,nt,W)}}}else if(V.visible){const q=b(R,V,v,y);R.onBeforeShadow(s,R,C,x,F,q,null),s.renderBufferDirect(x,null,F,q,R,null),R.onAfterShadow(s,R,C,x,F,q,null)}}const D=R.children;for(let F=0,V=D.length;F<V;F++)M(D[F],C,x,v,y)}function P(R){R.target.removeEventListener("dispose",P);for(const x in c){const v=c[x],y=R.target.uuid;y in v&&(v[y].dispose(),delete v[y])}}}const Ig={[Wr]:Xr,[qr]:Zr,[$r]:Kr,[Si]:Yr,[Xr]:Wr,[Zr]:qr,[Kr]:$r,[Yr]:Si};function Dg(s,t){function e(){let U=!1;const ot=new te;let X=null;const Z=new te(0,0,0,0);return{setMask:function(dt){X!==dt&&!U&&(s.colorMask(dt,dt,dt,dt),X=dt)},setLocked:function(dt){U=dt},setClear:function(dt,ut,Dt,le,xe){xe===!0&&(dt*=le,ut*=le,Dt*=le),ot.set(dt,ut,Dt,le),Z.equals(ot)===!1&&(s.clearColor(dt,ut,Dt,le),Z.copy(ot))},reset:function(){U=!1,X=null,Z.set(-1,0,0,0)}}}function n(){let U=!1,ot=!1,X=null,Z=null,dt=null;return{setReversed:function(ut){if(ot!==ut){const Dt=t.get("EXT_clip_control");ot?Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.ZERO_TO_ONE_EXT):Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.NEGATIVE_ONE_TO_ONE_EXT);const le=dt;dt=null,this.setClear(le)}ot=ut},getReversed:function(){return ot},setTest:function(ut){ut?it(s.DEPTH_TEST):Tt(s.DEPTH_TEST)},setMask:function(ut){X!==ut&&!U&&(s.depthMask(ut),X=ut)},setFunc:function(ut){if(ot&&(ut=Ig[ut]),Z!==ut){switch(ut){case Wr:s.depthFunc(s.NEVER);break;case Xr:s.depthFunc(s.ALWAYS);break;case qr:s.depthFunc(s.LESS);break;case Si:s.depthFunc(s.LEQUAL);break;case $r:s.depthFunc(s.EQUAL);break;case Yr:s.depthFunc(s.GEQUAL);break;case Zr:s.depthFunc(s.GREATER);break;case Kr:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Z=ut}},setLocked:function(ut){U=ut},setClear:function(ut){dt!==ut&&(ot&&(ut=1-ut),s.clearDepth(ut),dt=ut)},reset:function(){U=!1,X=null,Z=null,dt=null,ot=!1}}}function i(){let U=!1,ot=null,X=null,Z=null,dt=null,ut=null,Dt=null,le=null,xe=null;return{setTest:function(Kt){U||(Kt?it(s.STENCIL_TEST):Tt(s.STENCIL_TEST))},setMask:function(Kt){ot!==Kt&&!U&&(s.stencilMask(Kt),ot=Kt)},setFunc:function(Kt,Ve,sn){(X!==Kt||Z!==Ve||dt!==sn)&&(s.stencilFunc(Kt,Ve,sn),X=Kt,Z=Ve,dt=sn)},setOp:function(Kt,Ve,sn){(ut!==Kt||Dt!==Ve||le!==sn)&&(s.stencilOp(Kt,Ve,sn),ut=Kt,Dt=Ve,le=sn)},setLocked:function(Kt){U=Kt},setClear:function(Kt){xe!==Kt&&(s.clearStencil(Kt),xe=Kt)},reset:function(){U=!1,ot=null,X=null,Z=null,dt=null,ut=null,Dt=null,le=null,xe=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,E=null,b=null,M=null,P=null,R=null,C=new It(0,0,0),x=0,v=!1,y=null,A=null,D=null,F=null,V=null;const q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,K=0;const W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=K>=2);let rt=null,nt={};const tt=s.getParameter(s.SCISSOR_BOX),at=s.getParameter(s.VIEWPORT),xt=new te().fromArray(tt),B=new te().fromArray(at);function j(U,ot,X,Z){const dt=new Uint8Array(4),ut=s.createTexture();s.bindTexture(U,ut),s.texParameteri(U,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(U,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Dt=0;Dt<X;Dt++)U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY?s.texImage3D(ot,0,s.RGBA,1,1,Z,0,s.RGBA,s.UNSIGNED_BYTE,dt):s.texImage2D(ot+Dt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,dt);return ut}const ft={};ft[s.TEXTURE_2D]=j(s.TEXTURE_2D,s.TEXTURE_2D,1),ft[s.TEXTURE_CUBE_MAP]=j(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),ft[s.TEXTURE_2D_ARRAY]=j(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),ft[s.TEXTURE_3D]=j(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),it(s.DEPTH_TEST),a.setFunc(Si),zt(!1),Ht(mo),it(s.CULL_FACE),I(An);function it(U){h[U]!==!0&&(s.enable(U),h[U]=!0)}function Tt(U){h[U]!==!1&&(s.disable(U),h[U]=!1)}function $t(U,ot){return u[U]!==ot?(s.bindFramebuffer(U,ot),u[U]=ot,U===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ot),U===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ot),!0):!1}function Ct(U,ot){let X=f,Z=!1;if(U){X=d.get(ot),X===void 0&&(X=[],d.set(ot,X));const dt=U.textures;if(X.length!==dt.length||X[0]!==s.COLOR_ATTACHMENT0){for(let ut=0,Dt=dt.length;ut<Dt;ut++)X[ut]=s.COLOR_ATTACHMENT0+ut;X.length=dt.length,Z=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,Z=!0);Z&&s.drawBuffers(X)}function ue(U){return g!==U?(s.useProgram(U),g=U,!0):!1}const ae={[Vn]:s.FUNC_ADD,[Yc]:s.FUNC_SUBTRACT,[Zc]:s.FUNC_REVERSE_SUBTRACT};ae[Kc]=s.MIN,ae[Jc]=s.MAX;const kt={[jc]:s.ZERO,[Qc]:s.ONE,[th]:s.SRC_COLOR,[Vr]:s.SRC_ALPHA,[ah]:s.SRC_ALPHA_SATURATE,[sh]:s.DST_COLOR,[nh]:s.DST_ALPHA,[eh]:s.ONE_MINUS_SRC_COLOR,[Gr]:s.ONE_MINUS_SRC_ALPHA,[rh]:s.ONE_MINUS_DST_COLOR,[ih]:s.ONE_MINUS_DST_ALPHA,[oh]:s.CONSTANT_COLOR,[lh]:s.ONE_MINUS_CONSTANT_COLOR,[ch]:s.CONSTANT_ALPHA,[hh]:s.ONE_MINUS_CONSTANT_ALPHA};function I(U,ot,X,Z,dt,ut,Dt,le,xe,Kt){if(U===An){_===!0&&(Tt(s.BLEND),_=!1);return}if(_===!1&&(it(s.BLEND),_=!0),U!==$c){if(U!==m||Kt!==v){if((p!==Vn||M!==Vn)&&(s.blendEquation(s.FUNC_ADD),p=Vn,M=Vn),Kt)switch(U){case xi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Hr:s.blendFunc(s.ONE,s.ONE);break;case go:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case vo:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case xi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Hr:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case go:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case vo:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}E=null,b=null,P=null,R=null,C.set(0,0,0),x=0,m=U,v=Kt}return}dt=dt||ot,ut=ut||X,Dt=Dt||Z,(ot!==p||dt!==M)&&(s.blendEquationSeparate(ae[ot],ae[dt]),p=ot,M=dt),(X!==E||Z!==b||ut!==P||Dt!==R)&&(s.blendFuncSeparate(kt[X],kt[Z],kt[ut],kt[Dt]),E=X,b=Z,P=ut,R=Dt),(le.equals(C)===!1||xe!==x)&&(s.blendColor(le.r,le.g,le.b,xe),C.copy(le),x=xe),m=U,v=!1}function Oe(U,ot){U.side===Ae?Tt(s.CULL_FACE):it(s.CULL_FACE);let X=U.side===Ie;ot&&(X=!X),zt(X),U.blending===xi&&U.transparent===!1?I(An):I(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);const Z=U.stencilWrite;o.setTest(Z),Z&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),se(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?it(s.SAMPLE_ALPHA_TO_COVERAGE):Tt(s.SAMPLE_ALPHA_TO_COVERAGE)}function zt(U){y!==U&&(U?s.frontFace(s.CW):s.frontFace(s.CCW),y=U)}function Ht(U){U!==Xc?(it(s.CULL_FACE),U!==A&&(U===mo?s.cullFace(s.BACK):U===qc?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Tt(s.CULL_FACE),A=U}function St(U){U!==D&&(G&&s.lineWidth(U),D=U)}function se(U,ot,X){U?(it(s.POLYGON_OFFSET_FILL),(F!==ot||V!==X)&&(s.polygonOffset(ot,X),F=ot,V=X)):Tt(s.POLYGON_OFFSET_FILL)}function Mt(U){U?it(s.SCISSOR_TEST):Tt(s.SCISSOR_TEST)}function T(U){U===void 0&&(U=s.TEXTURE0+q-1),rt!==U&&(s.activeTexture(U),rt=U)}function S(U,ot,X){X===void 0&&(rt===null?X=s.TEXTURE0+q-1:X=rt);let Z=nt[X];Z===void 0&&(Z={type:void 0,texture:void 0},nt[X]=Z),(Z.type!==U||Z.texture!==ot)&&(rt!==X&&(s.activeTexture(X),rt=X),s.bindTexture(U,ot||ft[U]),Z.type=U,Z.texture=ot)}function k(){const U=nt[rt];U!==void 0&&U.type!==void 0&&(s.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Y(){try{s.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function J(){try{s.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{s.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function yt(){try{s.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ct(){try{s.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function mt(){try{s.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Gt(){try{s.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function et(){try{s.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function gt(){try{s.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function At(){try{s.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Rt(U){xt.equals(U)===!1&&(s.scissor(U.x,U.y,U.z,U.w),xt.copy(U))}function vt(U){B.equals(U)===!1&&(s.viewport(U.x,U.y,U.z,U.w),B.copy(U))}function Vt(U,ot){let X=c.get(ot);X===void 0&&(X=new WeakMap,c.set(ot,X));let Z=X.get(U);Z===void 0&&(Z=s.getUniformBlockIndex(ot,U.name),X.set(U,Z))}function Nt(U,ot){const Z=c.get(ot).get(U);l.get(ot)!==Z&&(s.uniformBlockBinding(ot,Z,U.__bindingPointIndex),l.set(ot,Z))}function ne(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},rt=null,nt={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,E=null,b=null,M=null,P=null,R=null,C=new It(0,0,0),x=0,v=!1,y=null,A=null,D=null,F=null,V=null,xt.set(0,0,s.canvas.width,s.canvas.height),B.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:it,disable:Tt,bindFramebuffer:$t,drawBuffers:Ct,useProgram:ue,setBlending:I,setMaterial:Oe,setFlipSided:zt,setCullFace:Ht,setLineWidth:St,setPolygonOffset:se,setScissorTest:Mt,activeTexture:T,bindTexture:S,unbindTexture:k,compressedTexImage2D:Y,compressedTexImage3D:J,texImage2D:gt,texImage3D:At,updateUBOMapping:Vt,uniformBlockBinding:Nt,texStorage2D:Gt,texStorage3D:et,texSubImage2D:$,texSubImage3D:yt,compressedTexSubImage2D:ct,compressedTexSubImage3D:mt,scissor:Rt,viewport:vt,reset:ne}}function Ug(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ht,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,S){return f?new OffscreenCanvas(T,S):Ws("canvas")}function _(T,S,k){let Y=1;const J=Mt(T);if((J.width>k||J.height>k)&&(Y=k/Math.max(J.width,J.height)),Y<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const $=Math.floor(Y*J.width),yt=Math.floor(Y*J.height);u===void 0&&(u=g($,yt));const ct=S?g($,yt):u;return ct.width=$,ct.height=yt,ct.getContext("2d").drawImage(T,0,0,$,yt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+$+"x"+yt+")."),ct}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),T;return T}function m(T){return T.generateMipmaps}function p(T){s.generateMipmap(T)}function E(T){return T.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?s.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(T,S,k,Y,J=!1){if(T!==null){if(s[T]!==void 0)return s[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let $=S;if(S===s.RED&&(k===s.FLOAT&&($=s.R32F),k===s.HALF_FLOAT&&($=s.R16F),k===s.UNSIGNED_BYTE&&($=s.R8)),S===s.RED_INTEGER&&(k===s.UNSIGNED_BYTE&&($=s.R8UI),k===s.UNSIGNED_SHORT&&($=s.R16UI),k===s.UNSIGNED_INT&&($=s.R32UI),k===s.BYTE&&($=s.R8I),k===s.SHORT&&($=s.R16I),k===s.INT&&($=s.R32I)),S===s.RG&&(k===s.FLOAT&&($=s.RG32F),k===s.HALF_FLOAT&&($=s.RG16F),k===s.UNSIGNED_BYTE&&($=s.RG8)),S===s.RG_INTEGER&&(k===s.UNSIGNED_BYTE&&($=s.RG8UI),k===s.UNSIGNED_SHORT&&($=s.RG16UI),k===s.UNSIGNED_INT&&($=s.RG32UI),k===s.BYTE&&($=s.RG8I),k===s.SHORT&&($=s.RG16I),k===s.INT&&($=s.RG32I)),S===s.RGB_INTEGER&&(k===s.UNSIGNED_BYTE&&($=s.RGB8UI),k===s.UNSIGNED_SHORT&&($=s.RGB16UI),k===s.UNSIGNED_INT&&($=s.RGB32UI),k===s.BYTE&&($=s.RGB8I),k===s.SHORT&&($=s.RGB16I),k===s.INT&&($=s.RGB32I)),S===s.RGBA_INTEGER&&(k===s.UNSIGNED_BYTE&&($=s.RGBA8UI),k===s.UNSIGNED_SHORT&&($=s.RGBA16UI),k===s.UNSIGNED_INT&&($=s.RGBA32UI),k===s.BYTE&&($=s.RGBA8I),k===s.SHORT&&($=s.RGBA16I),k===s.INT&&($=s.RGBA32I)),S===s.RGB&&k===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),S===s.RGBA){const yt=J?Vs:qt.getTransfer(Y);k===s.FLOAT&&($=s.RGBA32F),k===s.HALF_FLOAT&&($=s.RGBA16F),k===s.UNSIGNED_BYTE&&($=yt===Qt?s.SRGB8_ALPHA8:s.RGBA8),k===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),k===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function M(T,S){let k;return T?S===null||S===Xn||S===Ei?k=s.DEPTH24_STENCIL8:S===fn?k=s.DEPTH32F_STENCIL8:S===Ji&&(k=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Xn||S===Ei?k=s.DEPTH_COMPONENT24:S===fn?k=s.DEPTH_COMPONENT32F:S===Ji&&(k=s.DEPTH_COMPONENT16),k}function P(T,S){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==Ke&&T.minFilter!==Qe?Math.log2(Math.max(S.width,S.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?S.mipmaps.length:1}function R(T){const S=T.target;S.removeEventListener("dispose",R),x(S),S.isVideoTexture&&h.delete(S)}function C(T){const S=T.target;S.removeEventListener("dispose",C),y(S)}function x(T){const S=n.get(T);if(S.__webglInit===void 0)return;const k=T.source,Y=d.get(k);if(Y){const J=Y[S.__cacheKey];J.usedTimes--,J.usedTimes===0&&v(T),Object.keys(Y).length===0&&d.delete(k)}n.remove(T)}function v(T){const S=n.get(T);s.deleteTexture(S.__webglTexture);const k=T.source,Y=d.get(k);delete Y[S.__cacheKey],a.memory.textures--}function y(T){const S=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(S.__webglFramebuffer[Y]))for(let J=0;J<S.__webglFramebuffer[Y].length;J++)s.deleteFramebuffer(S.__webglFramebuffer[Y][J]);else s.deleteFramebuffer(S.__webglFramebuffer[Y]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[Y])}else{if(Array.isArray(S.__webglFramebuffer))for(let Y=0;Y<S.__webglFramebuffer.length;Y++)s.deleteFramebuffer(S.__webglFramebuffer[Y]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Y=0;Y<S.__webglColorRenderbuffer.length;Y++)S.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[Y]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const k=T.textures;for(let Y=0,J=k.length;Y<J;Y++){const $=n.get(k[Y]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(k[Y])}n.remove(T)}let A=0;function D(){A=0}function F(){const T=A;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),A+=1,T}function V(T){const S=[];return S.push(T.wrapS),S.push(T.wrapT),S.push(T.wrapR||0),S.push(T.magFilter),S.push(T.minFilter),S.push(T.anisotropy),S.push(T.internalFormat),S.push(T.format),S.push(T.type),S.push(T.generateMipmaps),S.push(T.premultiplyAlpha),S.push(T.flipY),S.push(T.unpackAlignment),S.push(T.colorSpace),S.join()}function q(T,S){const k=n.get(T);if(T.isVideoTexture&&St(T),T.isRenderTargetTexture===!1&&T.version>0&&k.__version!==T.version){const Y=T.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{B(k,T,S);return}}e.bindTexture(s.TEXTURE_2D,k.__webglTexture,s.TEXTURE0+S)}function G(T,S){const k=n.get(T);if(T.version>0&&k.__version!==T.version){B(k,T,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,k.__webglTexture,s.TEXTURE0+S)}function K(T,S){const k=n.get(T);if(T.version>0&&k.__version!==T.version){B(k,T,S);return}e.bindTexture(s.TEXTURE_3D,k.__webglTexture,s.TEXTURE0+S)}function W(T,S){const k=n.get(T);if(T.version>0&&k.__version!==T.version){j(k,T,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture,s.TEXTURE0+S)}const rt={[Ki]:s.REPEAT,[dn]:s.CLAMP_TO_EDGE,[Qr]:s.MIRRORED_REPEAT},nt={[Ke]:s.NEAREST,[xh]:s.NEAREST_MIPMAP_NEAREST,[os]:s.NEAREST_MIPMAP_LINEAR,[Qe]:s.LINEAR,[sr]:s.LINEAR_MIPMAP_NEAREST,[Wn]:s.LINEAR_MIPMAP_LINEAR},tt={[bh]:s.NEVER,[Rh]:s.ALWAYS,[wh]:s.LESS,[ql]:s.LEQUAL,[Eh]:s.EQUAL,[Ch]:s.GEQUAL,[Th]:s.GREATER,[Ah]:s.NOTEQUAL};function at(T,S){if(S.type===fn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Qe||S.magFilter===sr||S.magFilter===os||S.magFilter===Wn||S.minFilter===Qe||S.minFilter===sr||S.minFilter===os||S.minFilter===Wn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(T,s.TEXTURE_WRAP_S,rt[S.wrapS]),s.texParameteri(T,s.TEXTURE_WRAP_T,rt[S.wrapT]),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,rt[S.wrapR]),s.texParameteri(T,s.TEXTURE_MAG_FILTER,nt[S.magFilter]),s.texParameteri(T,s.TEXTURE_MIN_FILTER,nt[S.minFilter]),S.compareFunction&&(s.texParameteri(T,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(T,s.TEXTURE_COMPARE_FUNC,tt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Ke||S.minFilter!==os&&S.minFilter!==Wn||S.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");s.texParameterf(T,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function xt(T,S){let k=!1;T.__webglInit===void 0&&(T.__webglInit=!0,S.addEventListener("dispose",R));const Y=S.source;let J=d.get(Y);J===void 0&&(J={},d.set(Y,J));const $=V(S);if($!==T.__cacheKey){J[$]===void 0&&(J[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,k=!0),J[$].usedTimes++;const yt=J[T.__cacheKey];yt!==void 0&&(J[T.__cacheKey].usedTimes--,yt.usedTimes===0&&v(S)),T.__cacheKey=$,T.__webglTexture=J[$].texture}return k}function B(T,S,k){let Y=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(Y=s.TEXTURE_3D);const J=xt(T,S),$=S.source;e.bindTexture(Y,T.__webglTexture,s.TEXTURE0+k);const yt=n.get($);if($.version!==yt.__version||J===!0){e.activeTexture(s.TEXTURE0+k);const ct=qt.getPrimaries(qt.workingColorSpace),mt=S.colorSpace===Tn?null:qt.getPrimaries(S.colorSpace),Gt=S.colorSpace===Tn||ct===mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let et=_(S.image,!1,i.maxTextureSize);et=se(S,et);const gt=r.convert(S.format,S.colorSpace),At=r.convert(S.type);let Rt=b(S.internalFormat,gt,At,S.colorSpace,S.isVideoTexture);at(Y,S);let vt;const Vt=S.mipmaps,Nt=S.isVideoTexture!==!0,ne=yt.__version===void 0||J===!0,U=$.dataReady,ot=P(S,et);if(S.isDepthTexture)Rt=M(S.format===Ti,S.type),ne&&(Nt?e.texStorage2D(s.TEXTURE_2D,1,Rt,et.width,et.height):e.texImage2D(s.TEXTURE_2D,0,Rt,et.width,et.height,0,gt,At,null));else if(S.isDataTexture)if(Vt.length>0){Nt&&ne&&e.texStorage2D(s.TEXTURE_2D,ot,Rt,Vt[0].width,Vt[0].height);for(let X=0,Z=Vt.length;X<Z;X++)vt=Vt[X],Nt?U&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,vt.width,vt.height,gt,At,vt.data):e.texImage2D(s.TEXTURE_2D,X,Rt,vt.width,vt.height,0,gt,At,vt.data);S.generateMipmaps=!1}else Nt?(ne&&e.texStorage2D(s.TEXTURE_2D,ot,Rt,et.width,et.height),U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,et.width,et.height,gt,At,et.data)):e.texImage2D(s.TEXTURE_2D,0,Rt,et.width,et.height,0,gt,At,et.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Nt&&ne&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ot,Rt,Vt[0].width,Vt[0].height,et.depth);for(let X=0,Z=Vt.length;X<Z;X++)if(vt=Vt[X],S.format!==Ze)if(gt!==null)if(Nt){if(U)if(S.layerUpdates.size>0){const dt=Qo(vt.width,vt.height,S.format,S.type);for(const ut of S.layerUpdates){const Dt=vt.data.subarray(ut*dt/vt.data.BYTES_PER_ELEMENT,(ut+1)*dt/vt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,ut,vt.width,vt.height,1,gt,Dt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,vt.width,vt.height,et.depth,gt,vt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Rt,vt.width,vt.height,et.depth,0,vt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Nt?U&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,vt.width,vt.height,et.depth,gt,At,vt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,X,Rt,vt.width,vt.height,et.depth,0,gt,At,vt.data)}else{Nt&&ne&&e.texStorage2D(s.TEXTURE_2D,ot,Rt,Vt[0].width,Vt[0].height);for(let X=0,Z=Vt.length;X<Z;X++)vt=Vt[X],S.format!==Ze?gt!==null?Nt?U&&e.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,vt.width,vt.height,gt,vt.data):e.compressedTexImage2D(s.TEXTURE_2D,X,Rt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Nt?U&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,vt.width,vt.height,gt,At,vt.data):e.texImage2D(s.TEXTURE_2D,X,Rt,vt.width,vt.height,0,gt,At,vt.data)}else if(S.isDataArrayTexture)if(Nt){if(ne&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ot,Rt,et.width,et.height,et.depth),U)if(S.layerUpdates.size>0){const X=Qo(et.width,et.height,S.format,S.type);for(const Z of S.layerUpdates){const dt=et.data.subarray(Z*X/et.data.BYTES_PER_ELEMENT,(Z+1)*X/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Z,et.width,et.height,1,gt,At,dt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,gt,At,et.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Rt,et.width,et.height,et.depth,0,gt,At,et.data);else if(S.isData3DTexture)Nt?(ne&&e.texStorage3D(s.TEXTURE_3D,ot,Rt,et.width,et.height,et.depth),U&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,gt,At,et.data)):e.texImage3D(s.TEXTURE_3D,0,Rt,et.width,et.height,et.depth,0,gt,At,et.data);else if(S.isFramebufferTexture){if(ne)if(Nt)e.texStorage2D(s.TEXTURE_2D,ot,Rt,et.width,et.height);else{let X=et.width,Z=et.height;for(let dt=0;dt<ot;dt++)e.texImage2D(s.TEXTURE_2D,dt,Rt,X,Z,0,gt,At,null),X>>=1,Z>>=1}}else if(Vt.length>0){if(Nt&&ne){const X=Mt(Vt[0]);e.texStorage2D(s.TEXTURE_2D,ot,Rt,X.width,X.height)}for(let X=0,Z=Vt.length;X<Z;X++)vt=Vt[X],Nt?U&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,gt,At,vt):e.texImage2D(s.TEXTURE_2D,X,Rt,gt,At,vt);S.generateMipmaps=!1}else if(Nt){if(ne){const X=Mt(et);e.texStorage2D(s.TEXTURE_2D,ot,Rt,X.width,X.height)}U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,gt,At,et)}else e.texImage2D(s.TEXTURE_2D,0,Rt,gt,At,et);m(S)&&p(Y),yt.__version=$.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function j(T,S,k){if(S.image.length!==6)return;const Y=xt(T,S),J=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,T.__webglTexture,s.TEXTURE0+k);const $=n.get(J);if(J.version!==$.__version||Y===!0){e.activeTexture(s.TEXTURE0+k);const yt=qt.getPrimaries(qt.workingColorSpace),ct=S.colorSpace===Tn?null:qt.getPrimaries(S.colorSpace),mt=S.colorSpace===Tn||yt===ct?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const Gt=S.isCompressedTexture||S.image[0].isCompressedTexture,et=S.image[0]&&S.image[0].isDataTexture,gt=[];for(let Z=0;Z<6;Z++)!Gt&&!et?gt[Z]=_(S.image[Z],!0,i.maxCubemapSize):gt[Z]=et?S.image[Z].image:S.image[Z],gt[Z]=se(S,gt[Z]);const At=gt[0],Rt=r.convert(S.format,S.colorSpace),vt=r.convert(S.type),Vt=b(S.internalFormat,Rt,vt,S.colorSpace),Nt=S.isVideoTexture!==!0,ne=$.__version===void 0||Y===!0,U=J.dataReady;let ot=P(S,At);at(s.TEXTURE_CUBE_MAP,S);let X;if(Gt){Nt&&ne&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ot,Vt,At.width,At.height);for(let Z=0;Z<6;Z++){X=gt[Z].mipmaps;for(let dt=0;dt<X.length;dt++){const ut=X[dt];S.format!==Ze?Rt!==null?Nt?U&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt,0,0,ut.width,ut.height,Rt,ut.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt,Vt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Nt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt,0,0,ut.width,ut.height,Rt,vt,ut.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt,Vt,ut.width,ut.height,0,Rt,vt,ut.data)}}}else{if(X=S.mipmaps,Nt&&ne){X.length>0&&ot++;const Z=Mt(gt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ot,Vt,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(et){Nt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,gt[Z].width,gt[Z].height,Rt,vt,gt[Z].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Vt,gt[Z].width,gt[Z].height,0,Rt,vt,gt[Z].data);for(let dt=0;dt<X.length;dt++){const Dt=X[dt].image[Z].image;Nt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt+1,0,0,Dt.width,Dt.height,Rt,vt,Dt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt+1,Vt,Dt.width,Dt.height,0,Rt,vt,Dt.data)}}else{Nt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,Rt,vt,gt[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Vt,Rt,vt,gt[Z]);for(let dt=0;dt<X.length;dt++){const ut=X[dt];Nt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt+1,0,0,Rt,vt,ut.image[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,dt+1,Vt,Rt,vt,ut.image[Z])}}}m(S)&&p(s.TEXTURE_CUBE_MAP),$.__version=J.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function ft(T,S,k,Y,J,$){const yt=r.convert(k.format,k.colorSpace),ct=r.convert(k.type),mt=b(k.internalFormat,yt,ct,k.colorSpace),Gt=n.get(S),et=n.get(k);if(et.__renderTarget=S,!Gt.__hasExternalTextures){const gt=Math.max(1,S.width>>$),At=Math.max(1,S.height>>$);J===s.TEXTURE_3D||J===s.TEXTURE_2D_ARRAY?e.texImage3D(J,$,mt,gt,At,S.depth,0,yt,ct,null):e.texImage2D(J,$,mt,gt,At,0,yt,ct,null)}e.bindFramebuffer(s.FRAMEBUFFER,T),Ht(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,J,et.__webglTexture,0,zt(S)):(J===s.TEXTURE_2D||J>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,J,et.__webglTexture,$),e.bindFramebuffer(s.FRAMEBUFFER,null)}function it(T,S,k){if(s.bindRenderbuffer(s.RENDERBUFFER,T),S.depthBuffer){const Y=S.depthTexture,J=Y&&Y.isDepthTexture?Y.type:null,$=M(S.stencilBuffer,J),yt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=zt(S);Ht(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ct,$,S.width,S.height):k?s.renderbufferStorageMultisample(s.RENDERBUFFER,ct,$,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,$,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,yt,s.RENDERBUFFER,T)}else{const Y=S.textures;for(let J=0;J<Y.length;J++){const $=Y[J],yt=r.convert($.format,$.colorSpace),ct=r.convert($.type),mt=b($.internalFormat,yt,ct,$.colorSpace),Gt=zt(S);k&&Ht(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Gt,mt,S.width,S.height):Ht(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Gt,mt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,mt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Tt(T,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,T),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(S.depthTexture);Y.__renderTarget=S,(!Y.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),q(S.depthTexture,0);const J=Y.__webglTexture,$=zt(S);if(S.depthTexture.format===yi)Ht(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,J,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,J,0);else if(S.depthTexture.format===Ti)Ht(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,J,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,J,0);else throw new Error("Unknown depthTexture format")}function $t(T){const S=n.get(T),k=T.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==T.depthTexture){const Y=T.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),Y){const J=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,Y.removeEventListener("dispose",J)};Y.addEventListener("dispose",J),S.__depthDisposeCallback=J}S.__boundDepthTexture=Y}if(T.depthTexture&&!S.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");Tt(S.__webglFramebuffer,T)}else if(k){S.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[Y]),S.__webglDepthbuffer[Y]===void 0)S.__webglDepthbuffer[Y]=s.createRenderbuffer(),it(S.__webglDepthbuffer[Y],T,!1);else{const J=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,J,s.RENDERBUFFER,$)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),it(S.__webglDepthbuffer,T,!1);else{const Y=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,Y,s.RENDERBUFFER,J)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ct(T,S,k){const Y=n.get(T);S!==void 0&&ft(Y.__webglFramebuffer,T,T.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),k!==void 0&&$t(T)}function ue(T){const S=T.texture,k=n.get(T),Y=n.get(S);T.addEventListener("dispose",C);const J=T.textures,$=T.isWebGLCubeRenderTarget===!0,yt=J.length>1;if(yt||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=S.version,a.memory.textures++),$){k.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(S.mipmaps&&S.mipmaps.length>0){k.__webglFramebuffer[ct]=[];for(let mt=0;mt<S.mipmaps.length;mt++)k.__webglFramebuffer[ct][mt]=s.createFramebuffer()}else k.__webglFramebuffer[ct]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){k.__webglFramebuffer=[];for(let ct=0;ct<S.mipmaps.length;ct++)k.__webglFramebuffer[ct]=s.createFramebuffer()}else k.__webglFramebuffer=s.createFramebuffer();if(yt)for(let ct=0,mt=J.length;ct<mt;ct++){const Gt=n.get(J[ct]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=s.createTexture(),a.memory.textures++)}if(T.samples>0&&Ht(T)===!1){k.__webglMultisampledFramebuffer=s.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let ct=0;ct<J.length;ct++){const mt=J[ct];k.__webglColorRenderbuffer[ct]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,k.__webglColorRenderbuffer[ct]);const Gt=r.convert(mt.format,mt.colorSpace),et=r.convert(mt.type),gt=b(mt.internalFormat,Gt,et,mt.colorSpace,T.isXRRenderTarget===!0),At=zt(T);s.renderbufferStorageMultisample(s.RENDERBUFFER,At,gt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.RENDERBUFFER,k.__webglColorRenderbuffer[ct])}s.bindRenderbuffer(s.RENDERBUFFER,null),T.depthBuffer&&(k.__webglDepthRenderbuffer=s.createRenderbuffer(),it(k.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),at(s.TEXTURE_CUBE_MAP,S);for(let ct=0;ct<6;ct++)if(S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)ft(k.__webglFramebuffer[ct][mt],T,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,mt);else ft(k.__webglFramebuffer[ct],T,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);m(S)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(yt){for(let ct=0,mt=J.length;ct<mt;ct++){const Gt=J[ct],et=n.get(Gt);e.bindTexture(s.TEXTURE_2D,et.__webglTexture),at(s.TEXTURE_2D,Gt),ft(k.__webglFramebuffer,T,Gt,s.COLOR_ATTACHMENT0+ct,s.TEXTURE_2D,0),m(Gt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let ct=s.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ct=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ct,Y.__webglTexture),at(ct,S),S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)ft(k.__webglFramebuffer[mt],T,S,s.COLOR_ATTACHMENT0,ct,mt);else ft(k.__webglFramebuffer,T,S,s.COLOR_ATTACHMENT0,ct,0);m(S)&&p(ct),e.unbindTexture()}T.depthBuffer&&$t(T)}function ae(T){const S=T.textures;for(let k=0,Y=S.length;k<Y;k++){const J=S[k];if(m(J)){const $=E(T),yt=n.get(J).__webglTexture;e.bindTexture($,yt),p($),e.unbindTexture()}}}const kt=[],I=[];function Oe(T){if(T.samples>0){if(Ht(T)===!1){const S=T.textures,k=T.width,Y=T.height;let J=s.COLOR_BUFFER_BIT;const $=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,yt=n.get(T),ct=S.length>1;if(ct)for(let mt=0;mt<S.length;mt++)e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let mt=0;mt<S.length;mt++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(J|=s.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(J|=s.STENCIL_BUFFER_BIT)),ct){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,yt.__webglColorRenderbuffer[mt]);const Gt=n.get(S[mt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Gt,0)}s.blitFramebuffer(0,0,k,Y,0,0,k,Y,J,s.NEAREST),l===!0&&(kt.length=0,I.length=0,kt.push(s.COLOR_ATTACHMENT0+mt),T.depthBuffer&&T.resolveDepthBuffer===!1&&(kt.push($),I.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,I)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,kt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ct)for(let mt=0;mt<S.length;mt++){e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,yt.__webglColorRenderbuffer[mt]);const Gt=n.get(S[mt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,Gt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const S=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function zt(T){return Math.min(i.maxSamples,T.samples)}function Ht(T){const S=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function St(T){const S=a.render.frame;h.get(T)!==S&&(h.set(T,S),T.update())}function se(T,S){const k=T.colorSpace,Y=T.format,J=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||k!==Ai&&k!==Tn&&(qt.getTransfer(k)===Qt?(Y!==Ze||J!==gn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),S}function Mt(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=D,this.setTexture2D=q,this.setTexture2DArray=G,this.setTexture3D=K,this.setTextureCube=W,this.rebindTextures=Ct,this.setupRenderTarget=ue,this.updateRenderTargetMipmap=ae,this.updateMultisampleRenderTarget=Oe,this.setupDepthRenderbuffer=$t,this.setupFrameBufferTexture=ft,this.useMultisampledRTT=Ht}function Ng(s,t){function e(n,i=Tn){let r;const a=qt.getTransfer(i);if(n===gn)return s.UNSIGNED_BYTE;if(n===Oa)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Fa)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Fl)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Nl)return s.BYTE;if(n===Ol)return s.SHORT;if(n===Ji)return s.UNSIGNED_SHORT;if(n===Na)return s.INT;if(n===Xn)return s.UNSIGNED_INT;if(n===fn)return s.FLOAT;if(n===ns)return s.HALF_FLOAT;if(n===Bl)return s.ALPHA;if(n===kl)return s.RGB;if(n===Ze)return s.RGBA;if(n===zl)return s.LUMINANCE;if(n===Hl)return s.LUMINANCE_ALPHA;if(n===yi)return s.DEPTH_COMPONENT;if(n===Ti)return s.DEPTH_STENCIL;if(n===Vl)return s.RED;if(n===Ba)return s.RED_INTEGER;if(n===Gl)return s.RG;if(n===ka)return s.RG_INTEGER;if(n===za)return s.RGBA_INTEGER;if(n===Us||n===Ns||n===Os||n===Fs)if(a===Qt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Us)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ns)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Os)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Us)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ns)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Os)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ta||n===ea||n===na||n===ia)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ta)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ea)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===na)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ia)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===sa||n===ra||n===aa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===sa||n===ra)return a===Qt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===aa)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===oa||n===la||n===ca||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===va||n===_a||n===xa||n===ya)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===oa)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===la)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ca)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ha)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ua)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===da)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fa)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===pa)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ma)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ga)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===va)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_a)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===xa)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ya)return a===Qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bs||n===Ma||n===Sa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Bs)return a===Qt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ma)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Wl||n===ba||n===wa||n===Ea)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Bs)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ba)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ea)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ei?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const Og=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Fg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Bg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Ce,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new vn({vertexShader:Og,fragmentShader:Fg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Bt(new Ri(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class kg extends Pi{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const _=new Bg,m=e.getContextAttributes();let p=null,E=null;const b=[],M=[],P=new ht;let R=null;const C=new ze;C.viewport=new te;const x=new ze;x.viewport=new te;const v=[C,x],y=new sd;let A=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(B){let j=b[B];return j===void 0&&(j=new wr,b[B]=j),j.getTargetRaySpace()},this.getControllerGrip=function(B){let j=b[B];return j===void 0&&(j=new wr,b[B]=j),j.getGripSpace()},this.getHand=function(B){let j=b[B];return j===void 0&&(j=new wr,b[B]=j),j.getHandSpace()};function F(B){const j=M.indexOf(B.inputSource);if(j===-1)return;const ft=b[j];ft!==void 0&&(ft.update(B.inputSource,B.frame,c||a),ft.dispatchEvent({type:B.type,data:B.inputSource}))}function V(){i.removeEventListener("select",F),i.removeEventListener("selectstart",F),i.removeEventListener("selectend",F),i.removeEventListener("squeeze",F),i.removeEventListener("squeezestart",F),i.removeEventListener("squeezeend",F),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",q);for(let B=0;B<b.length;B++){const j=M[B];j!==null&&(M[B]=null,b[B].disconnect(j))}A=null,D=null,_.reset(),t.setRenderTarget(p),f=null,d=null,u=null,i=null,E=null,xt.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(B){r=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(B){o=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(B){c=B},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(B){if(i=B,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",F),i.addEventListener("selectstart",F),i.addEventListener("selectend",F),i.addEventListener("squeeze",F),i.addEventListener("squeezestart",F),i.addEventListener("squeezeend",F),i.addEventListener("end",V),i.addEventListener("inputsourceschange",q),m.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(P),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ft=null,it=null,Tt=null;m.depth&&(Tt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ft=m.stencil?Ti:yi,it=m.stencil?Ei:Xn);const $t={colorFormat:e.RGBA8,depthFormat:Tt,scaleFactor:r};u=new XRWebGLBinding(i,e),d=u.createProjectionLayer($t),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),E=new qn(d.textureWidth,d.textureHeight,{format:Ze,type:gn,depthTexture:new sc(d.textureWidth,d.textureHeight,it,void 0,void 0,void 0,void 0,void 0,void 0,ft),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const ft={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,ft),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),E=new qn(f.framebufferWidth,f.framebufferHeight,{format:Ze,type:gn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),xt.setContext(i),xt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function q(B){for(let j=0;j<B.removed.length;j++){const ft=B.removed[j],it=M.indexOf(ft);it>=0&&(M[it]=null,b[it].disconnect(ft))}for(let j=0;j<B.added.length;j++){const ft=B.added[j];let it=M.indexOf(ft);if(it===-1){for(let $t=0;$t<b.length;$t++)if($t>=M.length){M.push(ft),it=$t;break}else if(M[$t]===null){M[$t]=ft,it=$t;break}if(it===-1)break}const Tt=b[it];Tt&&Tt.connect(ft)}}const G=new L,K=new L;function W(B,j,ft){G.setFromMatrixPosition(j.matrixWorld),K.setFromMatrixPosition(ft.matrixWorld);const it=G.distanceTo(K),Tt=j.projectionMatrix.elements,$t=ft.projectionMatrix.elements,Ct=Tt[14]/(Tt[10]-1),ue=Tt[14]/(Tt[10]+1),ae=(Tt[9]+1)/Tt[5],kt=(Tt[9]-1)/Tt[5],I=(Tt[8]-1)/Tt[0],Oe=($t[8]+1)/$t[0],zt=Ct*I,Ht=Ct*Oe,St=it/(-I+Oe),se=St*-I;if(j.matrixWorld.decompose(B.position,B.quaternion,B.scale),B.translateX(se),B.translateZ(St),B.matrixWorld.compose(B.position,B.quaternion,B.scale),B.matrixWorldInverse.copy(B.matrixWorld).invert(),Tt[10]===-1)B.projectionMatrix.copy(j.projectionMatrix),B.projectionMatrixInverse.copy(j.projectionMatrixInverse);else{const Mt=Ct+St,T=ue+St,S=zt-se,k=Ht+(it-se),Y=ae*ue/T*Mt,J=kt*ue/T*Mt;B.projectionMatrix.makePerspective(S,k,Y,J,Mt,T),B.projectionMatrixInverse.copy(B.projectionMatrix).invert()}}function rt(B,j){j===null?B.matrixWorld.copy(B.matrix):B.matrixWorld.multiplyMatrices(j.matrixWorld,B.matrix),B.matrixWorldInverse.copy(B.matrixWorld).invert()}this.updateCamera=function(B){if(i===null)return;let j=B.near,ft=B.far;_.texture!==null&&(_.depthNear>0&&(j=_.depthNear),_.depthFar>0&&(ft=_.depthFar)),y.near=x.near=C.near=j,y.far=x.far=C.far=ft,(A!==y.near||D!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),A=y.near,D=y.far),C.layers.mask=B.layers.mask|2,x.layers.mask=B.layers.mask|4,y.layers.mask=C.layers.mask|x.layers.mask;const it=B.parent,Tt=y.cameras;rt(y,it);for(let $t=0;$t<Tt.length;$t++)rt(Tt[$t],it);Tt.length===2?W(y,C,x):y.projectionMatrix.copy(C.projectionMatrix),nt(B,y,it)};function nt(B,j,ft){ft===null?B.matrix.copy(j.matrixWorld):(B.matrix.copy(ft.matrixWorld),B.matrix.invert(),B.matrix.multiply(j.matrixWorld)),B.matrix.decompose(B.position,B.quaternion,B.scale),B.updateMatrixWorld(!0),B.projectionMatrix.copy(j.projectionMatrix),B.projectionMatrixInverse.copy(j.projectionMatrixInverse),B.isPerspectiveCamera&&(B.fov=ji*2*Math.atan(1/B.projectionMatrix.elements[5]),B.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(B){l=B,d!==null&&(d.fixedFoveation=B),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=B)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let tt=null;function at(B,j){if(h=j.getViewerPose(c||a),g=j,h!==null){const ft=h.views;f!==null&&(t.setRenderTargetFramebuffer(E,f.framebuffer),t.setRenderTarget(E));let it=!1;ft.length!==y.cameras.length&&(y.cameras.length=0,it=!0);for(let Ct=0;Ct<ft.length;Ct++){const ue=ft[Ct];let ae=null;if(f!==null)ae=f.getViewport(ue);else{const I=u.getViewSubImage(d,ue);ae=I.viewport,Ct===0&&(t.setRenderTargetTextures(E,I.colorTexture,d.ignoreDepthValues?void 0:I.depthStencilTexture),t.setRenderTarget(E))}let kt=v[Ct];kt===void 0&&(kt=new ze,kt.layers.enable(Ct),kt.viewport=new te,v[Ct]=kt),kt.matrix.fromArray(ue.transform.matrix),kt.matrix.decompose(kt.position,kt.quaternion,kt.scale),kt.projectionMatrix.fromArray(ue.projectionMatrix),kt.projectionMatrixInverse.copy(kt.projectionMatrix).invert(),kt.viewport.set(ae.x,ae.y,ae.width,ae.height),Ct===0&&(y.matrix.copy(kt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),it===!0&&y.cameras.push(kt)}const Tt=i.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&u){const Ct=u.getDepthInformation(ft[0]);Ct&&Ct.isValid&&Ct.texture&&_.init(t,Ct,i.renderState)}}for(let ft=0;ft<b.length;ft++){const it=M[ft],Tt=b[ft];it!==null&&Tt!==void 0&&Tt.update(it,j,c||a)}tt&&tt(B,j),j.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:j}),g=null}const xt=new mc;xt.setAnimationLoop(at),this.setAnimationLoop=function(B){tt=B},this.dispose=function(){}}}const kn=new en,zg=new ie;function Hg(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Ql(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,E,b,M){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,M)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,E,b):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ie&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ie&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const E=t.get(p),b=E.envMap,M=E.envMapRotation;b&&(m.envMap.value=b,kn.copy(M),kn.x*=-1,kn.y*=-1,kn.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(kn.y*=-1,kn.z*=-1),m.envMapRotation.value.setFromMatrix4(zg.makeRotationFromEuler(kn)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,E,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*E,m.scale.value=b*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,E){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ie&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=E.texture,m.transmissionSamplerSize.value.set(E.width,E.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const E=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(E.matrixWorld),m.nearDistance.value=E.shadow.camera.near,m.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Vg(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(E,b){const M=b.program;n.uniformBlockBinding(E,M)}function c(E,b){let M=i[E.id];M===void 0&&(g(E),M=h(E),i[E.id]=M,E.addEventListener("dispose",m));const P=b.program;n.updateUBOMapping(E,P);const R=t.render.frame;r[E.id]!==R&&(d(E),r[E.id]=R)}function h(E){const b=u();E.__bindingPointIndex=b;const M=s.createBuffer(),P=E.__size,R=E.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,P,R),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,b,M),M}function u(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(E){const b=i[E.id],M=E.uniforms,P=E.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let R=0,C=M.length;R<C;R++){const x=Array.isArray(M[R])?M[R]:[M[R]];for(let v=0,y=x.length;v<y;v++){const A=x[v];if(f(A,R,v,P)===!0){const D=A.__offset,F=Array.isArray(A.value)?A.value:[A.value];let V=0;for(let q=0;q<F.length;q++){const G=F[q],K=_(G);typeof G=="number"||typeof G=="boolean"?(A.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,D+V,A.__data)):G.isMatrix3?(A.__data[0]=G.elements[0],A.__data[1]=G.elements[1],A.__data[2]=G.elements[2],A.__data[3]=0,A.__data[4]=G.elements[3],A.__data[5]=G.elements[4],A.__data[6]=G.elements[5],A.__data[7]=0,A.__data[8]=G.elements[6],A.__data[9]=G.elements[7],A.__data[10]=G.elements[8],A.__data[11]=0):(G.toArray(A.__data,V),V+=K.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,D,A.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(E,b,M,P){const R=E.value,C=b+"_"+M;if(P[C]===void 0)return typeof R=="number"||typeof R=="boolean"?P[C]=R:P[C]=R.clone(),!0;{const x=P[C];if(typeof R=="number"||typeof R=="boolean"){if(x!==R)return P[C]=R,!0}else if(x.equals(R)===!1)return x.copy(R),!0}return!1}function g(E){const b=E.uniforms;let M=0;const P=16;for(let C=0,x=b.length;C<x;C++){const v=Array.isArray(b[C])?b[C]:[b[C]];for(let y=0,A=v.length;y<A;y++){const D=v[y],F=Array.isArray(D.value)?D.value:[D.value];for(let V=0,q=F.length;V<q;V++){const G=F[V],K=_(G),W=M%P,rt=W%K.boundary,nt=W+rt;M+=rt,nt!==0&&P-nt<K.storage&&(M+=P-nt),D.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=M,M+=K.storage}}}const R=M%P;return R>0&&(M+=P-R),E.__size=M,E.__cache={},this}function _(E){const b={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(b.boundary=4,b.storage=4):E.isVector2?(b.boundary=8,b.storage=8):E.isVector3||E.isColor?(b.boundary=16,b.storage=12):E.isVector4?(b.boundary=16,b.storage=16):E.isMatrix3?(b.boundary=48,b.storage=48):E.isMatrix4?(b.boundary=64,b.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),b}function m(E){const b=E.target;b.removeEventListener("dispose",m);const M=a.indexOf(b.__bindingPointIndex);a.splice(M,1),s.deleteBuffer(i[b.id]),delete i[b.id],delete r[b.id]}function p(){for(const E in i)s.deleteBuffer(i[E]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}class Gg{constructor(t={}){const{canvas:e=qh(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const E=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Se,this.toneMapping=Cn,this.toneMappingExposure=1;const M=this;let P=!1,R=0,C=0,x=null,v=-1,y=null;const A=new te,D=new te;let F=null;const V=new It(0);let q=0,G=e.width,K=e.height,W=1,rt=null,nt=null;const tt=new te(0,0,G,K),at=new te(0,0,G,K);let xt=!1;const B=new Xa;let j=!1,ft=!1;this.transmissionResolutionScale=1;const it=new ie,Tt=new ie,$t=new L,Ct=new te,ue={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ae=!1;function kt(){return x===null?W:1}let I=n;function Oe(w,N){return e.getContext(w,N)}try{const w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ua}`),e.addEventListener("webglcontextlost",Z,!1),e.addEventListener("webglcontextrestored",dt,!1),e.addEventListener("webglcontextcreationerror",ut,!1),I===null){const N="webgl2";if(I=Oe(N,w),I===null)throw Oe(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let zt,Ht,St,se,Mt,T,S,k,Y,J,$,yt,ct,mt,Gt,et,gt,At,Rt,vt,Vt,Nt,ne,U;function ot(){zt=new Qp(I),zt.init(),Nt=new Ng(I,zt),Ht=new qp(I,zt,t,Nt),St=new Dg(I,zt),Ht.reverseDepthBuffer&&d&&St.buffers.depth.setReversed(!0),se=new nm(I),Mt=new yg,T=new Ug(I,zt,St,Mt,Ht,Nt,se),S=new Yp(M),k=new jp(M),Y=new od(I),ne=new Wp(I,Y),J=new tm(I,Y,se,ne),$=new sm(I,J,Y,se),Rt=new im(I,Ht,T),et=new $p(Mt),yt=new xg(M,S,k,zt,Ht,ne,et),ct=new Hg(M,Mt),mt=new Sg,Gt=new Cg(zt),At=new Gp(M,S,k,St,$,f,l),gt=new Lg(M,$,Ht),U=new Vg(I,se,Ht,St),vt=new Xp(I,zt,se),Vt=new em(I,zt,se),se.programs=yt.programs,M.capabilities=Ht,M.extensions=zt,M.properties=Mt,M.renderLists=mt,M.shadowMap=gt,M.state=St,M.info=se}ot();const X=new kg(M,I);this.xr=X,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const w=zt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=zt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(w){w!==void 0&&(W=w,this.setSize(G,K,!1))},this.getSize=function(w){return w.set(G,K)},this.setSize=function(w,N,z=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=w,K=N,e.width=Math.floor(w*W),e.height=Math.floor(N*W),z===!0&&(e.style.width=w+"px",e.style.height=N+"px"),this.setViewport(0,0,w,N)},this.getDrawingBufferSize=function(w){return w.set(G*W,K*W).floor()},this.setDrawingBufferSize=function(w,N,z){G=w,K=N,W=z,e.width=Math.floor(w*z),e.height=Math.floor(N*z),this.setViewport(0,0,w,N)},this.getCurrentViewport=function(w){return w.copy(A)},this.getViewport=function(w){return w.copy(tt)},this.setViewport=function(w,N,z,H){w.isVector4?tt.set(w.x,w.y,w.z,w.w):tt.set(w,N,z,H),St.viewport(A.copy(tt).multiplyScalar(W).round())},this.getScissor=function(w){return w.copy(at)},this.setScissor=function(w,N,z,H){w.isVector4?at.set(w.x,w.y,w.z,w.w):at.set(w,N,z,H),St.scissor(D.copy(at).multiplyScalar(W).round())},this.getScissorTest=function(){return xt},this.setScissorTest=function(w){St.setScissorTest(xt=w)},this.setOpaqueSort=function(w){rt=w},this.setTransparentSort=function(w){nt=w},this.getClearColor=function(w){return w.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor(...arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha(...arguments)},this.clear=function(w=!0,N=!0,z=!0){let H=0;if(w){let O=!1;if(x!==null){const Q=x.texture.format;O=Q===za||Q===ka||Q===Ba}if(O){const Q=x.texture.type,lt=Q===gn||Q===Xn||Q===Ji||Q===Ei||Q===Oa||Q===Fa,pt=At.getClearColor(),_t=At.getClearAlpha(),Pt=pt.r,Lt=pt.g,bt=pt.b;lt?(g[0]=Pt,g[1]=Lt,g[2]=bt,g[3]=_t,I.clearBufferuiv(I.COLOR,0,g)):(_[0]=Pt,_[1]=Lt,_[2]=bt,_[3]=_t,I.clearBufferiv(I.COLOR,0,_))}else H|=I.COLOR_BUFFER_BIT}N&&(H|=I.DEPTH_BUFFER_BIT),z&&(H|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Z,!1),e.removeEventListener("webglcontextrestored",dt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),At.dispose(),mt.dispose(),Gt.dispose(),Mt.dispose(),S.dispose(),k.dispose(),$.dispose(),ne.dispose(),U.dispose(),yt.dispose(),X.dispose(),X.removeEventListener("sessionstart",Qa),X.removeEventListener("sessionend",to),Pn.stop()};function Z(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const w=se.autoReset,N=gt.enabled,z=gt.autoUpdate,H=gt.needsUpdate,O=gt.type;ot(),se.autoReset=w,gt.enabled=N,gt.autoUpdate=z,gt.needsUpdate=H,gt.type=O}function ut(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Dt(w){const N=w.target;N.removeEventListener("dispose",Dt),le(N)}function le(w){xe(w),Mt.remove(w)}function xe(w){const N=Mt.get(w).programs;N!==void 0&&(N.forEach(function(z){yt.releaseProgram(z)}),w.isShaderMaterial&&yt.releaseShaderCache(w))}this.renderBufferDirect=function(w,N,z,H,O,Q){N===null&&(N=ue);const lt=O.isMesh&&O.matrixWorld.determinant()<0,pt=yc(w,N,z,H,O);St.setMaterial(H,lt);let _t=z.index,Pt=1;if(H.wireframe===!0){if(_t=J.getWireframeAttribute(z),_t===void 0)return;Pt=2}const Lt=z.drawRange,bt=z.attributes.position;let Wt=Lt.start*Pt,Yt=(Lt.start+Lt.count)*Pt;Q!==null&&(Wt=Math.max(Wt,Q.start*Pt),Yt=Math.min(Yt,(Q.start+Q.count)*Pt)),_t!==null?(Wt=Math.max(Wt,0),Yt=Math.min(Yt,_t.count)):bt!=null&&(Wt=Math.max(Wt,0),Yt=Math.min(Yt,bt.count));const de=Yt-Wt;if(de<0||de===1/0)return;ne.setup(O,H,pt,z,_t);let ce,Xt=vt;if(_t!==null&&(ce=Y.get(_t),Xt=Vt,Xt.setIndex(ce)),O.isMesh)H.wireframe===!0?(St.setLineWidth(H.wireframeLinewidth*kt()),Xt.setMode(I.LINES)):Xt.setMode(I.TRIANGLES);else if(O.isLine){let Et=H.linewidth;Et===void 0&&(Et=1),St.setLineWidth(Et*kt()),O.isLineSegments?Xt.setMode(I.LINES):O.isLineLoop?Xt.setMode(I.LINE_LOOP):Xt.setMode(I.LINE_STRIP)}else O.isPoints?Xt.setMode(I.POINTS):O.isSprite&&Xt.setMode(I.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)zn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Xt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(zt.get("WEBGL_multi_draw"))Xt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Et=O._multiDrawStarts,_e=O._multiDrawCounts,Zt=O._multiDrawCount,Ge=_t?Y.get(_t).bytesPerElement:1,Yn=Mt.get(H).currentProgram.getUniforms();for(let De=0;De<Zt;De++)Yn.setValue(I,"_gl_DrawID",De),Xt.render(Et[De]/Ge,_e[De])}else if(O.isInstancedMesh)Xt.renderInstances(Wt,de,O.count);else if(z.isInstancedBufferGeometry){const Et=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,_e=Math.min(z.instanceCount,Et);Xt.renderInstances(Wt,de,_e)}else Xt.render(Wt,de)};function Kt(w,N,z){w.transparent===!0&&w.side===Ae&&w.forceSinglePass===!1?(w.side=Ie,w.needsUpdate=!0,as(w,N,z),w.side=Rn,w.needsUpdate=!0,as(w,N,z),w.side=Ae):as(w,N,z)}this.compile=function(w,N,z=null){z===null&&(z=w),p=Gt.get(z),p.init(N),b.push(p),z.traverseVisible(function(O){O.isLight&&O.layers.test(N.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),w!==z&&w.traverseVisible(function(O){O.isLight&&O.layers.test(N.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const H=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const Q=O.material;if(Q)if(Array.isArray(Q))for(let lt=0;lt<Q.length;lt++){const pt=Q[lt];Kt(pt,z,O),H.add(pt)}else Kt(Q,z,O),H.add(Q)}),p=b.pop(),H},this.compileAsync=function(w,N,z=null){const H=this.compile(w,N,z);return new Promise(O=>{function Q(){if(H.forEach(function(lt){Mt.get(lt).currentProgram.isReady()&&H.delete(lt)}),H.size===0){O(w);return}setTimeout(Q,10)}zt.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Ve=null;function sn(w){Ve&&Ve(w)}function Qa(){Pn.stop()}function to(){Pn.start()}const Pn=new mc;Pn.setAnimationLoop(sn),typeof self<"u"&&Pn.setContext(self),this.setAnimationLoop=function(w){Ve=w,X.setAnimationLoop(w),w===null?Pn.stop():Pn.start()},X.addEventListener("sessionstart",Qa),X.addEventListener("sessionend",to),this.render=function(w,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(N),N=X.getCamera()),w.isScene===!0&&w.onBeforeRender(M,w,N,x),p=Gt.get(w,b.length),p.init(N),b.push(p),Tt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),B.setFromProjectionMatrix(Tt),ft=this.localClippingEnabled,j=et.init(this.clippingPlanes,ft),m=mt.get(w,E.length),m.init(),E.push(m),X.enabled===!0&&X.isPresenting===!0){const Q=M.xr.getDepthSensingMesh();Q!==null&&Qs(Q,N,-1/0,M.sortObjects)}Qs(w,N,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(rt,nt),ae=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,ae&&At.addToRenderList(m,w),this.info.render.frame++,j===!0&&et.beginShadows();const z=p.state.shadowsArray;gt.render(z,w,N),j===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const H=m.opaque,O=m.transmissive;if(p.setupLights(),N.isArrayCamera){const Q=N.cameras;if(O.length>0)for(let lt=0,pt=Q.length;lt<pt;lt++){const _t=Q[lt];no(H,O,w,_t)}ae&&At.render(w);for(let lt=0,pt=Q.length;lt<pt;lt++){const _t=Q[lt];eo(m,w,_t,_t.viewport)}}else O.length>0&&no(H,O,w,N),ae&&At.render(w),eo(m,w,N);x!==null&&C===0&&(T.updateMultisampleRenderTarget(x),T.updateRenderTargetMipmap(x)),w.isScene===!0&&w.onAfterRender(M,w,N),ne.resetDefaultState(),v=-1,y=null,b.pop(),b.length>0?(p=b[b.length-1],j===!0&&et.setGlobalState(M.clippingPlanes,p.state.camera)):p=null,E.pop(),E.length>0?m=E[E.length-1]:m=null};function Qs(w,N,z,H){if(w.visible===!1)return;if(w.layers.test(N.layers)){if(w.isGroup)z=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(N);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||B.intersectsSprite(w)){H&&Ct.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Tt);const lt=$.update(w),pt=w.material;pt.visible&&m.push(w,lt,pt,z,Ct.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||B.intersectsObject(w))){const lt=$.update(w),pt=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ct.copy(w.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),Ct.copy(lt.boundingSphere.center)),Ct.applyMatrix4(w.matrixWorld).applyMatrix4(Tt)),Array.isArray(pt)){const _t=lt.groups;for(let Pt=0,Lt=_t.length;Pt<Lt;Pt++){const bt=_t[Pt],Wt=pt[bt.materialIndex];Wt&&Wt.visible&&m.push(w,lt,Wt,z,Ct.z,bt)}}else pt.visible&&m.push(w,lt,pt,z,Ct.z,null)}}const Q=w.children;for(let lt=0,pt=Q.length;lt<pt;lt++)Qs(Q[lt],N,z,H)}function eo(w,N,z,H){const O=w.opaque,Q=w.transmissive,lt=w.transparent;p.setupLightsView(z),j===!0&&et.setGlobalState(M.clippingPlanes,z),H&&St.viewport(A.copy(H)),O.length>0&&rs(O,N,z),Q.length>0&&rs(Q,N,z),lt.length>0&&rs(lt,N,z),St.buffers.depth.setTest(!0),St.buffers.depth.setMask(!0),St.buffers.color.setMask(!0),St.setPolygonOffset(!1)}function no(w,N,z,H){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[H.id]===void 0&&(p.state.transmissionRenderTarget[H.id]=new qn(1,1,{generateMipmaps:!0,type:zt.has("EXT_color_buffer_half_float")||zt.has("EXT_color_buffer_float")?ns:gn,minFilter:Wn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qt.workingColorSpace}));const Q=p.state.transmissionRenderTarget[H.id],lt=H.viewport||A;Q.setSize(lt.z*M.transmissionResolutionScale,lt.w*M.transmissionResolutionScale);const pt=M.getRenderTarget();M.setRenderTarget(Q),M.getClearColor(V),q=M.getClearAlpha(),q<1&&M.setClearColor(16777215,.5),M.clear(),ae&&At.render(z);const _t=M.toneMapping;M.toneMapping=Cn;const Pt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),p.setupLightsView(H),j===!0&&et.setGlobalState(M.clippingPlanes,H),rs(w,z,H),T.updateMultisampleRenderTarget(Q),T.updateRenderTargetMipmap(Q),zt.has("WEBGL_multisampled_render_to_texture")===!1){let Lt=!1;for(let bt=0,Wt=N.length;bt<Wt;bt++){const Yt=N[bt],de=Yt.object,ce=Yt.geometry,Xt=Yt.material,Et=Yt.group;if(Xt.side===Ae&&de.layers.test(H.layers)){const _e=Xt.side;Xt.side=Ie,Xt.needsUpdate=!0,io(de,z,H,ce,Xt,Et),Xt.side=_e,Xt.needsUpdate=!0,Lt=!0}}Lt===!0&&(T.updateMultisampleRenderTarget(Q),T.updateRenderTargetMipmap(Q))}M.setRenderTarget(pt),M.setClearColor(V,q),Pt!==void 0&&(H.viewport=Pt),M.toneMapping=_t}function rs(w,N,z){const H=N.isScene===!0?N.overrideMaterial:null;for(let O=0,Q=w.length;O<Q;O++){const lt=w[O],pt=lt.object,_t=lt.geometry,Pt=H===null?lt.material:H,Lt=lt.group;pt.layers.test(z.layers)&&io(pt,N,z,_t,Pt,Lt)}}function io(w,N,z,H,O,Q){w.onBeforeRender(M,N,z,H,O,Q),w.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(M,N,z,H,w,Q),O.transparent===!0&&O.side===Ae&&O.forceSinglePass===!1?(O.side=Ie,O.needsUpdate=!0,M.renderBufferDirect(z,N,H,O,w,Q),O.side=Rn,O.needsUpdate=!0,M.renderBufferDirect(z,N,H,O,w,Q),O.side=Ae):M.renderBufferDirect(z,N,H,O,w,Q),w.onAfterRender(M,N,z,H,O,Q)}function as(w,N,z){N.isScene!==!0&&(N=ue);const H=Mt.get(w),O=p.state.lights,Q=p.state.shadowsArray,lt=O.state.version,pt=yt.getParameters(w,O.state,Q,N,z),_t=yt.getProgramCacheKey(pt);let Pt=H.programs;H.environment=w.isMeshStandardMaterial?N.environment:null,H.fog=N.fog,H.envMap=(w.isMeshStandardMaterial?k:S).get(w.envMap||H.environment),H.envMapRotation=H.environment!==null&&w.envMap===null?N.environmentRotation:w.envMapRotation,Pt===void 0&&(w.addEventListener("dispose",Dt),Pt=new Map,H.programs=Pt);let Lt=Pt.get(_t);if(Lt!==void 0){if(H.currentProgram===Lt&&H.lightsStateVersion===lt)return ro(w,pt),Lt}else pt.uniforms=yt.getUniforms(w),w.onBeforeCompile(pt,M),Lt=yt.acquireProgram(pt,_t),Pt.set(_t,Lt),H.uniforms=pt.uniforms;const bt=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(bt.clippingPlanes=et.uniform),ro(w,pt),H.needsLights=Sc(w),H.lightsStateVersion=lt,H.needsLights&&(bt.ambientLightColor.value=O.state.ambient,bt.lightProbe.value=O.state.probe,bt.directionalLights.value=O.state.directional,bt.directionalLightShadows.value=O.state.directionalShadow,bt.spotLights.value=O.state.spot,bt.spotLightShadows.value=O.state.spotShadow,bt.rectAreaLights.value=O.state.rectArea,bt.ltc_1.value=O.state.rectAreaLTC1,bt.ltc_2.value=O.state.rectAreaLTC2,bt.pointLights.value=O.state.point,bt.pointLightShadows.value=O.state.pointShadow,bt.hemisphereLights.value=O.state.hemi,bt.directionalShadowMap.value=O.state.directionalShadowMap,bt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,bt.spotShadowMap.value=O.state.spotShadowMap,bt.spotLightMatrix.value=O.state.spotLightMatrix,bt.spotLightMap.value=O.state.spotLightMap,bt.pointShadowMap.value=O.state.pointShadowMap,bt.pointShadowMatrix.value=O.state.pointShadowMatrix),H.currentProgram=Lt,H.uniformsList=null,Lt}function so(w){if(w.uniformsList===null){const N=w.currentProgram.getUniforms();w.uniformsList=ks.seqWithValue(N.seq,w.uniforms)}return w.uniformsList}function ro(w,N){const z=Mt.get(w);z.outputColorSpace=N.outputColorSpace,z.batching=N.batching,z.batchingColor=N.batchingColor,z.instancing=N.instancing,z.instancingColor=N.instancingColor,z.instancingMorph=N.instancingMorph,z.skinning=N.skinning,z.morphTargets=N.morphTargets,z.morphNormals=N.morphNormals,z.morphColors=N.morphColors,z.morphTargetsCount=N.morphTargetsCount,z.numClippingPlanes=N.numClippingPlanes,z.numIntersection=N.numClipIntersection,z.vertexAlphas=N.vertexAlphas,z.vertexTangents=N.vertexTangents,z.toneMapping=N.toneMapping}function yc(w,N,z,H,O){N.isScene!==!0&&(N=ue),T.resetTextureUnits();const Q=N.fog,lt=H.isMeshStandardMaterial?N.environment:null,pt=x===null?M.outputColorSpace:x.isXRRenderTarget===!0?x.texture.colorSpace:Ai,_t=(H.isMeshStandardMaterial?k:S).get(H.envMap||lt),Pt=H.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Lt=!!z.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),bt=!!z.morphAttributes.position,Wt=!!z.morphAttributes.normal,Yt=!!z.morphAttributes.color;let de=Cn;H.toneMapped&&(x===null||x.isXRRenderTarget===!0)&&(de=M.toneMapping);const ce=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Xt=ce!==void 0?ce.length:0,Et=Mt.get(H),_e=p.state.lights;if(j===!0&&(ft===!0||w!==y)){const be=w===y&&H.id===v;et.setState(H,w,be)}let Zt=!1;H.version===Et.__version?(Et.needsLights&&Et.lightsStateVersion!==_e.state.version||Et.outputColorSpace!==pt||O.isBatchedMesh&&Et.batching===!1||!O.isBatchedMesh&&Et.batching===!0||O.isBatchedMesh&&Et.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Et.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Et.instancing===!1||!O.isInstancedMesh&&Et.instancing===!0||O.isSkinnedMesh&&Et.skinning===!1||!O.isSkinnedMesh&&Et.skinning===!0||O.isInstancedMesh&&Et.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Et.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Et.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Et.instancingMorph===!1&&O.morphTexture!==null||Et.envMap!==_t||H.fog===!0&&Et.fog!==Q||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==et.numPlanes||Et.numIntersection!==et.numIntersection)||Et.vertexAlphas!==Pt||Et.vertexTangents!==Lt||Et.morphTargets!==bt||Et.morphNormals!==Wt||Et.morphColors!==Yt||Et.toneMapping!==de||Et.morphTargetsCount!==Xt)&&(Zt=!0):(Zt=!0,Et.__version=H.version);let Ge=Et.currentProgram;Zt===!0&&(Ge=as(H,N,O));let Yn=!1,De=!1,Ui=!1;const re=Ge.getUniforms(),Fe=Et.uniforms;if(St.useProgram(Ge.program)&&(Yn=!0,De=!0,Ui=!0),H.id!==v&&(v=H.id,De=!0),Yn||y!==w){St.buffers.depth.getReversed()?(it.copy(w.projectionMatrix),Yh(it),Zh(it),re.setValue(I,"projectionMatrix",it)):re.setValue(I,"projectionMatrix",w.projectionMatrix),re.setValue(I,"viewMatrix",w.matrixWorldInverse);const Pe=re.map.cameraPosition;Pe!==void 0&&Pe.setValue(I,$t.setFromMatrixPosition(w.matrixWorld)),Ht.logarithmicDepthBuffer&&re.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&re.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,De=!0,Ui=!0)}if(O.isSkinnedMesh){re.setOptional(I,O,"bindMatrix"),re.setOptional(I,O,"bindMatrixInverse");const be=O.skeleton;be&&(be.boneTexture===null&&be.computeBoneTexture(),re.setValue(I,"boneTexture",be.boneTexture,T))}O.isBatchedMesh&&(re.setOptional(I,O,"batchingTexture"),re.setValue(I,"batchingTexture",O._matricesTexture,T),re.setOptional(I,O,"batchingIdTexture"),re.setValue(I,"batchingIdTexture",O._indirectTexture,T),re.setOptional(I,O,"batchingColorTexture"),O._colorsTexture!==null&&re.setValue(I,"batchingColorTexture",O._colorsTexture,T));const Be=z.morphAttributes;if((Be.position!==void 0||Be.normal!==void 0||Be.color!==void 0)&&Rt.update(O,z,Ge),(De||Et.receiveShadow!==O.receiveShadow)&&(Et.receiveShadow=O.receiveShadow,re.setValue(I,"receiveShadow",O.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(Fe.envMap.value=_t,Fe.flipEnvMap.value=_t.isCubeTexture&&_t.isRenderTargetTexture===!1?-1:1),H.isMeshStandardMaterial&&H.envMap===null&&N.environment!==null&&(Fe.envMapIntensity.value=N.environmentIntensity),De&&(re.setValue(I,"toneMappingExposure",M.toneMappingExposure),Et.needsLights&&Mc(Fe,Ui),Q&&H.fog===!0&&ct.refreshFogUniforms(Fe,Q),ct.refreshMaterialUniforms(Fe,H,W,K,p.state.transmissionRenderTarget[w.id]),ks.upload(I,so(Et),Fe,T)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ks.upload(I,so(Et),Fe,T),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&re.setValue(I,"center",O.center),re.setValue(I,"modelViewMatrix",O.modelViewMatrix),re.setValue(I,"normalMatrix",O.normalMatrix),re.setValue(I,"modelMatrix",O.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){const be=H.uniformsGroups;for(let Pe=0,tr=be.length;Pe<tr;Pe++){const Ln=be[Pe];U.update(Ln,Ge),U.bind(Ln,Ge)}}return Ge}function Mc(w,N){w.ambientLightColor.needsUpdate=N,w.lightProbe.needsUpdate=N,w.directionalLights.needsUpdate=N,w.directionalLightShadows.needsUpdate=N,w.pointLights.needsUpdate=N,w.pointLightShadows.needsUpdate=N,w.spotLights.needsUpdate=N,w.spotLightShadows.needsUpdate=N,w.rectAreaLights.needsUpdate=N,w.hemisphereLights.needsUpdate=N}function Sc(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return x},this.setRenderTargetTextures=function(w,N,z){Mt.get(w.texture).__webglTexture=N,Mt.get(w.depthTexture).__webglTexture=z;const H=Mt.get(w);H.__hasExternalTextures=!0,H.__autoAllocateDepthBuffer=z===void 0,H.__autoAllocateDepthBuffer||zt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),H.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,N){const z=Mt.get(w);z.__webglFramebuffer=N,z.__useDefaultFramebuffer=N===void 0};const bc=I.createFramebuffer();this.setRenderTarget=function(w,N=0,z=0){x=w,R=N,C=z;let H=!0,O=null,Q=!1,lt=!1;if(w){const _t=Mt.get(w);if(_t.__useDefaultFramebuffer!==void 0)St.bindFramebuffer(I.FRAMEBUFFER,null),H=!1;else if(_t.__webglFramebuffer===void 0)T.setupRenderTarget(w);else if(_t.__hasExternalTextures)T.rebindTextures(w,Mt.get(w.texture).__webglTexture,Mt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const bt=w.depthTexture;if(_t.__boundDepthTexture!==bt){if(bt!==null&&Mt.has(bt)&&(w.width!==bt.image.width||w.height!==bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(w)}}const Pt=w.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(lt=!0);const Lt=Mt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Lt[N])?O=Lt[N][z]:O=Lt[N],Q=!0):w.samples>0&&T.useMultisampledRTT(w)===!1?O=Mt.get(w).__webglMultisampledFramebuffer:Array.isArray(Lt)?O=Lt[z]:O=Lt,A.copy(w.viewport),D.copy(w.scissor),F=w.scissorTest}else A.copy(tt).multiplyScalar(W).floor(),D.copy(at).multiplyScalar(W).floor(),F=xt;if(z!==0&&(O=bc),St.bindFramebuffer(I.FRAMEBUFFER,O)&&H&&St.drawBuffers(w,O),St.viewport(A),St.scissor(D),St.setScissorTest(F),Q){const _t=Mt.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+N,_t.__webglTexture,z)}else if(lt){const _t=Mt.get(w.texture),Pt=N;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,_t.__webglTexture,z,Pt)}else if(w!==null&&z!==0){const _t=Mt.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,_t.__webglTexture,z)}v=-1},this.readRenderTargetPixels=function(w,N,z,H,O,Q,lt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pt=Mt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&lt!==void 0&&(pt=pt[lt]),pt){St.bindFramebuffer(I.FRAMEBUFFER,pt);try{const _t=w.texture,Pt=_t.format,Lt=_t.type;if(!Ht.textureFormatReadable(Pt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ht.textureTypeReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=w.width-H&&z>=0&&z<=w.height-O&&I.readPixels(N,z,H,O,Nt.convert(Pt),Nt.convert(Lt),Q)}finally{const _t=x!==null?Mt.get(x).__webglFramebuffer:null;St.bindFramebuffer(I.FRAMEBUFFER,_t)}}},this.readRenderTargetPixelsAsync=async function(w,N,z,H,O,Q,lt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pt=Mt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&lt!==void 0&&(pt=pt[lt]),pt){const _t=w.texture,Pt=_t.format,Lt=_t.type;if(!Ht.textureFormatReadable(Pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ht.textureTypeReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(N>=0&&N<=w.width-H&&z>=0&&z<=w.height-O){St.bindFramebuffer(I.FRAMEBUFFER,pt);const bt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,bt),I.bufferData(I.PIXEL_PACK_BUFFER,Q.byteLength,I.STREAM_READ),I.readPixels(N,z,H,O,Nt.convert(Pt),Nt.convert(Lt),0);const Wt=x!==null?Mt.get(x).__webglFramebuffer:null;St.bindFramebuffer(I.FRAMEBUFFER,Wt);const Yt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await $h(I,Yt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,bt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Q),I.deleteBuffer(bt),I.deleteSync(Yt),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,N=null,z=0){w.isTexture!==!0&&(zn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),N=arguments[0]||null,w=arguments[1]);const H=Math.pow(2,-z),O=Math.floor(w.image.width*H),Q=Math.floor(w.image.height*H),lt=N!==null?N.x:0,pt=N!==null?N.y:0;T.setTexture2D(w,0),I.copyTexSubImage2D(I.TEXTURE_2D,z,0,0,lt,pt,O,Q),St.unbindTexture()};const wc=I.createFramebuffer(),Ec=I.createFramebuffer();this.copyTextureToTexture=function(w,N,z=null,H=null,O=0,Q=null){w.isTexture!==!0&&(zn("WebGLRenderer: copyTextureToTexture function signature has changed."),H=arguments[0]||null,w=arguments[1],N=arguments[2],Q=arguments[3]||0,z=null),Q===null&&(O!==0?(zn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=O,O=0):Q=0);let lt,pt,_t,Pt,Lt,bt,Wt,Yt,de;const ce=w.isCompressedTexture?w.mipmaps[Q]:w.image;if(z!==null)lt=z.max.x-z.min.x,pt=z.max.y-z.min.y,_t=z.isBox3?z.max.z-z.min.z:1,Pt=z.min.x,Lt=z.min.y,bt=z.isBox3?z.min.z:0;else{const Be=Math.pow(2,-O);lt=Math.floor(ce.width*Be),pt=Math.floor(ce.height*Be),w.isDataArrayTexture?_t=ce.depth:w.isData3DTexture?_t=Math.floor(ce.depth*Be):_t=1,Pt=0,Lt=0,bt=0}H!==null?(Wt=H.x,Yt=H.y,de=H.z):(Wt=0,Yt=0,de=0);const Xt=Nt.convert(N.format),Et=Nt.convert(N.type);let _e;N.isData3DTexture?(T.setTexture3D(N,0),_e=I.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(T.setTexture2DArray(N,0),_e=I.TEXTURE_2D_ARRAY):(T.setTexture2D(N,0),_e=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,N.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,N.unpackAlignment);const Zt=I.getParameter(I.UNPACK_ROW_LENGTH),Ge=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Yn=I.getParameter(I.UNPACK_SKIP_PIXELS),De=I.getParameter(I.UNPACK_SKIP_ROWS),Ui=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,ce.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ce.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Pt),I.pixelStorei(I.UNPACK_SKIP_ROWS,Lt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,bt);const re=w.isDataArrayTexture||w.isData3DTexture,Fe=N.isDataArrayTexture||N.isData3DTexture;if(w.isDepthTexture){const Be=Mt.get(w),be=Mt.get(N),Pe=Mt.get(Be.__renderTarget),tr=Mt.get(be.__renderTarget);St.bindFramebuffer(I.READ_FRAMEBUFFER,Pe.__webglFramebuffer),St.bindFramebuffer(I.DRAW_FRAMEBUFFER,tr.__webglFramebuffer);for(let Ln=0;Ln<_t;Ln++)re&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Mt.get(w).__webglTexture,O,bt+Ln),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Mt.get(N).__webglTexture,Q,de+Ln)),I.blitFramebuffer(Pt,Lt,lt,pt,Wt,Yt,lt,pt,I.DEPTH_BUFFER_BIT,I.NEAREST);St.bindFramebuffer(I.READ_FRAMEBUFFER,null),St.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(O!==0||w.isRenderTargetTexture||Mt.has(w)){const Be=Mt.get(w),be=Mt.get(N);St.bindFramebuffer(I.READ_FRAMEBUFFER,wc),St.bindFramebuffer(I.DRAW_FRAMEBUFFER,Ec);for(let Pe=0;Pe<_t;Pe++)re?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Be.__webglTexture,O,bt+Pe):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Be.__webglTexture,O),Fe?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,be.__webglTexture,Q,de+Pe):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,be.__webglTexture,Q),O!==0?I.blitFramebuffer(Pt,Lt,lt,pt,Wt,Yt,lt,pt,I.COLOR_BUFFER_BIT,I.NEAREST):Fe?I.copyTexSubImage3D(_e,Q,Wt,Yt,de+Pe,Pt,Lt,lt,pt):I.copyTexSubImage2D(_e,Q,Wt,Yt,Pt,Lt,lt,pt);St.bindFramebuffer(I.READ_FRAMEBUFFER,null),St.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Fe?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(_e,Q,Wt,Yt,de,lt,pt,_t,Xt,Et,ce.data):N.isCompressedArrayTexture?I.compressedTexSubImage3D(_e,Q,Wt,Yt,de,lt,pt,_t,Xt,ce.data):I.texSubImage3D(_e,Q,Wt,Yt,de,lt,pt,_t,Xt,Et,ce):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Q,Wt,Yt,lt,pt,Xt,Et,ce.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Q,Wt,Yt,ce.width,ce.height,Xt,ce.data):I.texSubImage2D(I.TEXTURE_2D,Q,Wt,Yt,lt,pt,Xt,Et,ce);I.pixelStorei(I.UNPACK_ROW_LENGTH,Zt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ge),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Yn),I.pixelStorei(I.UNPACK_SKIP_ROWS,De),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ui),Q===0&&N.generateMipmaps&&I.generateMipmap(_e),St.unbindTexture()},this.copyTextureToTexture3D=function(w,N,z=null,H=null,O=0){return w.isTexture!==!0&&(zn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,H=arguments[1]||null,w=arguments[2],N=arguments[3],O=arguments[4]||0),zn('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,N,z,H,O)},this.initRenderTarget=function(w){Mt.get(w).__webglFramebuffer===void 0&&T.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?T.setTextureCube(w,0):w.isData3DTexture?T.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?T.setTexture2DArray(w,0):T.setTexture2D(w,0),St.unbindTexture()},this.resetState=function(){R=0,C=0,x=null,St.reset(),ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=qt._getUnpackColorSpace()}}class Wg{constructor(t,e,n,i){this.domElement=t,this.arena=e,this.sim=n,this.onLaunchRequest=i,t.addEventListener("pointerdown",this.onPointerDown),t.addEventListener("pointerleave",this.onPointerLeave),t.addEventListener("touchstart",this.preventTouchDefault,{passive:!1}),t.addEventListener("touchmove",this.preventTouchDefault,{passive:!1}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp),window.addEventListener("keydown",this.onKeyDown)}raycaster=new rd;groundPlane=new En(new L(0,1,0),-.5);pointerNDC=new ht;hitPoint=new L;activePointerId=null;activePointerType="mouse";grabbedBallId=null;hoveredBallId=null;grabStartWorld=new L;currentTarget=null;blockedBombTarget=null;cursorEl=document.getElementById("arcade-cursor");requestLaunch(t,e,n){return this.onLaunchRequest?this.onLaunchRequest(t,e,n):this.sim.launchBall(t,e,n)}onKeyDown=t=>{if(!this.sim.isPlayable())return;const e=this.sim.humanPitId;if(this.sim.players[e].stunTimer>0)return;let n=0,i=0;switch(t.code){case"KeyW":case"ArrowUp":i=-1;break;case"KeyS":case"ArrowDown":i=1;break;case"KeyA":case"ArrowLeft":n=-1;break;case"KeyD":case"ArrowRight":n=1;break;default:return}t.preventDefault();const r=this.sim.balls.filter(l=>this.isBallGrabbable(l,e));if(r.length===0)return;let a=this.hoveredBallId!==null?r.find(l=>l.id===this.hoveredBallId):void 0;if(a||(a=r.find(l=>l.kind==="bomb")??r.sort((l,c)=>Math.hypot(l.lx,l.lz)-Math.hypot(c.lx,c.lz))[0]),!a)return;a.state==="dropping"&&(a.state="in_pit",a.y=a.radius,a.vy=0);const o=this.resolveTarget(a,n,i,.5);o!==null&&this.requestLaunch(a.id,e,o)};preventTouchDefault=t=>{this.sim.isPlayable()&&t.preventDefault()};isBallGrabbable(t,e){return t.pitId!==e?!1:t.state==="in_pit"||t.state==="dropping"&&t.y<=2.4}findNearestGrabbableBall(t,e,n=!1){const i=wt[e],r=n?2:1.85;if(Math.hypot(t.x-i.x,t.z-i.z)>he+r)return null;let o=null,l=r;for(const c of this.sim.balls){if(!this.isBallGrabbable(c,e))continue;const h=i.x+c.lx,u=i.z+c.lz,d=Math.hypot(t.x-h,t.z-u)-(c.kind==="bomb"?.45:0);d<l&&(l=d,o=c)}return o}hideCustomCursor(){this.domElement.classList.remove("custom-cursor-active"),this.cursorEl?.classList.add("hidden"),this.arena.setHoverBall(null)}onPointerLeave=()=>{this.grabbedBallId===null&&this.hideCustomCursor()};getWorldPoint(t){const e=this.domElement.getBoundingClientRect();return e.width<=0||e.height<=0?null:(this.pointerNDC.x=(t.clientX-e.left)/e.width*2-1,this.pointerNDC.y=-((t.clientY-e.top)/e.height)*2+1,this.raycaster.setFromCamera(this.pointerNDC,this.arena.camera),this.raycaster.ray.intersectPlane(this.groundPlane,this.hitPoint))}resolveTarget(t,e,n,i){const r=Math.hypot(e,n);if(r<i)return null;const a=this.sim.humanPitId,o=e/r,l=n/r,c=wt[a];if(!this.sim.diagonalsOpen){const f=wt[_i[a]],g=f.x-c.x,_=f.z-c.z,m=Math.hypot(g,_)||1;if((o*g+l*_)/m>.86)return null}let h=kr(a,this.sim.diagonalsOpen);t.kind==="bomb"&&t.noReturnTimer>0&&t.lastSenderPit!==null&&(h=h.filter(f=>f!==t.lastSenderPit));let u=null,d=.35;for(const f of h){const g=wt[f],_=g.x-c.x,m=g.z-c.z,p=Math.hypot(_,m)||1,E=(o*_+l*m)/p;E>d&&(d=E,u=f)}return u}onPointerDown=t=>{if(this.activePointerId!==null||t.pointerType==="mouse"&&t.button!==0||!this.sim.isPlayable())return;const e=this.sim.humanPitId;if(this.sim.players[e].stunTimer>0)return;const n=this.getWorldPoint(t);if(!n)return;const i=t.pointerType==="touch",r=this.findNearestGrabbableBall(n,e,i);if(r){r.state==="dropping"&&(r.state="in_pit",r.y=r.radius,r.vy=0),this.activePointerId=t.pointerId,this.activePointerType=t.pointerType;try{this.domElement.setPointerCapture(t.pointerId)}catch{}this.grabbedBallId=r.id,this.sim.grabbedBallId=r.id,this.grabStartWorld.copy(n),this.currentTarget=null,this.blockedBombTarget=null,this.arena.setHoverBall(null),this.arena.setAimPreview(r,0,0),t.pointerType==="mouse"&&this.cursorEl&&this.cursorEl.classList.add("grabbing")}};onPointerMove=t=>{const e=this.sim.humanPitId,n=this.sim.isPlayable()&&this.sim.players[e].stunTimer<=0;if(t.pointerType==="mouse"){const u=t.target===this.domElement||this.grabbedBallId!==null;if(n&&u&&this.cursorEl){if(this.domElement.classList.add("custom-cursor-active"),this.cursorEl.classList.remove("hidden"),this.cursorEl.style.transform=`translate3d(${t.clientX}px, ${t.clientY}px, 0)`,this.grabbedBallId===null){const d=this.getWorldPoint(t),f=d?this.findNearestGrabbableBall(d,e):null;this.hoveredBallId=f?f.id:null,this.arena.setHoverBall(f),this.cursorEl.classList.toggle("locked",f!==null&&f.kind!=="bomb"),this.cursorEl.classList.toggle("bomb-lock",f!==null&&f.kind==="bomb"),this.cursorEl.classList.remove("grabbing")}}else this.grabbedBallId===null&&this.hideCustomCursor()}if(this.grabbedBallId===null||t.pointerId!==this.activePointerId)return;if(!n){this.clearGrab();return}const i=this.sim.balls.find(u=>u.id===this.grabbedBallId&&this.isBallGrabbable(u,e));if(!i){this.clearGrab();return}const r=this.getWorldPoint(t);if(!r)return;const a=r.x-this.grabStartWorld.x,o=r.z-this.grabStartWorld.z,l=Math.hypot(a,o);if(this.blockedBombTarget=null,i.kind==="bomb"&&i.noReturnTimer>0&&i.lastSenderPit!==null&&l>=.45){const u=wt[i.lastSenderPit],d=wt[e],f=u.x-d.x,g=u.z-d.z,_=Math.hypot(f,g)||1;(a/l*f+o/l*g)/_>.72&&(this.blockedBombTarget=i.lastSenderPit)}const c=this.activePointerType==="touch"?.55:.52,h=this.resolveTarget(i,a,o,c);if(h!==null&&this.requestLaunch(i.id,e,h)){this.clearGrab();return}this.currentTarget=l>=.14?this.resolveTarget(i,a,o,.14):null,this.arena.setAimPreview(i,a,o)};onPointerUp=t=>{if(this.grabbedBallId===null||t.pointerId!==this.activePointerId)return;const e=this.sim.humanPitId,n=this.sim.balls.find(r=>r.id===this.grabbedBallId&&this.isBallGrabbable(r,e));let i=this.currentTarget;if(i===null&&n){const r=this.getWorldPoint(t);if(r){const a=r.x-this.grabStartWorld.x,o=r.z-this.grabStartWorld.z;i=this.resolveTarget(n,a,o,.14)}}if(i!==null)this.requestLaunch(this.grabbedBallId,e,i);else if(n&&n.kind==="bomb")if(this.blockedBombTarget!==null){const r=wt[e];this.sim.events.push({type:"score_popup",pitId:e,worldX:r.x,worldZ:r.z-.5,text:"NO RETURN!",colour:"#ff4759"})}else{let r=kr(e,this.sim.diagonalsOpen);n.noReturnTimer>0&&n.lastSenderPit!==null&&(r=r.filter(a=>a!==n.lastSenderPit)),r.length>0&&(r.sort((a,o)=>this.sim.players[o].score-this.sim.players[a].score),this.requestLaunch(n.id,e,r[0]))}this.clearGrab()};validateGrab(){const t=this.sim.humanPitId;if(!this.sim.isPlayable()){this.hideCustomCursor(),this.grabbedBallId!==null&&this.clearGrab();return}if(this.grabbedBallId===null)return;if(this.sim.players[t].stunTimer>0){this.clearGrab();return}this.sim.balls.find(n=>n.id===this.grabbedBallId&&this.isBallGrabbable(n,t))||this.clearGrab()}clearGrab(){this.activePointerId=null,this.grabbedBallId=null,this.sim.grabbedBallId=null,this.currentTarget=null,this.blockedBombTarget=null,this.arena.setAimPreview(null),this.cursorEl?.classList.remove("grabbing"),this.sim.isPlayable()||this.hideCustomCursor()}}const bl=["#ff3b4e","#ffe814","#00b4ff","#72e014","#ff66cc","#ffffff"];class Xg{canvas;ctx;dpr=1;width=0;height=0;time=0;sweats=[];smokes=[];confetti=[];sparkles=[];spawnAccum=new Map;constructor(t){this.canvas=t;const e=t.getContext("2d");if(!e)throw new Error("2D context unavailable for MascotFXCanvas");this.ctx=e,window.addEventListener("resize",this.resize),this.resize()}resize=()=>{this.dpr=Math.min(window.devicePixelRatio||1,2),this.width=window.innerWidth,this.height=window.innerHeight,this.canvas.width=Math.round(this.width*this.dpr),this.canvas.height=Math.round(this.height*this.dpr),this.canvas.style.width=`${this.width}px`,this.canvas.style.height=`${this.height}px`,this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0)};clear(){this.sweats.length=0,this.smokes.length=0,this.confetti.length=0,this.sparkles.length=0,this.spawnAccum.clear(),this.ctx.clearRect(0,0,this.width,this.height)}updateAndDraw(t,e){const n=Math.min(e,.05);this.time+=n,this.ctx.clearRect(0,0,this.width,this.height);for(const r of t)r.mood==="panic"?this.tickSpawner(r.id,n,.24,()=>this.spawnSweat(r)):r.mood==="soot"?this.tickSpawner(r.id,n,.14,()=>this.spawnSmoke(r)):r.mood==="cheer"?this.tickSpawner(r.id,n,.065,()=>this.spawnConfetti(r)):r.mood==="smug"&&this.tickSpawner(r.id,n,.34,()=>this.spawnSparkle(r));this.updateSmoke(n);for(const r of t)r.mood==="soot"?this.drawOrbitingDizzyStars(r):r.mood==="smug"&&this.drawComicHypeLines(r);this.updateSweat(n),this.updateSparkles(n),this.updateConfetti(n)}tickSpawner(t,e,n,i){const r=(this.spawnAccum.get(t)??n*.8)+e;r>=n?(this.spawnAccum.set(t,r-n),i()):this.spawnAccum.set(t,r)}spawnSweat(t){if(this.sweats.length>40)return;const e=Math.random()<.5?-1:1;this.sweats.push({x:t.x+e*(t.radius*(.62+Math.random()*.22)),y:t.y-t.radius*(.32+Math.random()*.28),vx:e*(48+Math.random()*44),vy:-(52+Math.random()*42),size:6.5+Math.random()*3.5,life:0,maxLife:.62+Math.random()*.2})}spawnSmoke(t){if(this.smokes.length>60)return;const e=(Math.random()-.5)*t.radius*.72;this.smokes.push({x:t.x+e,y:t.y-t.radius*.68,vx:(Math.random()-.5)*14,vy:-(42+Math.random()*26),radius:8+Math.random()*5,grow:18+Math.random()*10,wobblePhase:Math.random()*Math.PI*2,life:0,maxLife:1.05+Math.random()*.35,darkness:Math.random()*.35})}spawnConfetti(t){if(!(this.confetti.length>140))for(let e=0;e<2;e++){const n=-Math.PI/2+(Math.random()-.5)*1.45,i=95+Math.random()*125;this.confetti.push({x:t.x+(Math.random()-.5)*t.radius*.8,y:t.y-t.radius*.45,vx:Math.cos(n)*i,vy:Math.sin(n)*i,w:6+Math.random()*4.5,h:9+Math.random()*5,color:bl[Math.floor(Math.random()*bl.length)],rot:Math.random()*Math.PI*2,vRot:(Math.random()-.5)*9,flip:Math.random()*Math.PI*2,vFlip:7+Math.random()*8,swayPhase:Math.random()*Math.PI*2,life:0,maxLife:1.15+Math.random()*.45})}}spawnSparkle(t){if(this.sparkles.length>32)return;const e=-Math.PI*.75+Math.random()*Math.PI*.9,n=t.radius*(.9+Math.random()*.38);this.sparkles.push({x:t.x+Math.cos(e)*n,y:t.y+Math.sin(e)*n,size:7+Math.random()*5,life:0,maxLife:.48+Math.random()*.22,rot:Math.random()*.5})}updateSmoke(t){const e=this.ctx;for(let n=this.smokes.length-1;n>=0;n--){const i=this.smokes[n];if(i.life+=t,i.life>=i.maxLife){this.smokes.splice(n,1);continue}const r=i.life/i.maxLife;i.x+=(i.vx+Math.sin(this.time*5+i.wobblePhase)*16)*t,i.y+=i.vy*t,i.vy*=Math.pow(.45,t);const a=i.radius+i.grow*r,o=r<.2?r/.2*.82:(1-(r-.2)/.8)*.82,l=Math.round(215-i.darkness*90-(1-r)*45);e.save(),e.globalAlpha=Math.max(0,o),e.fillStyle=`rgb(${l}, ${l+4}, ${Math.min(255,l+12)})`,e.beginPath(),e.arc(i.x,i.y,a,0,Math.PI*2),e.arc(i.x-a*.52,i.y+a*.16,a*.68,0,Math.PI*2),e.arc(i.x+a*.52,i.y+a*.14,a*.64,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 255, 255, ${.28*(1-r)})`,e.beginPath(),e.arc(i.x-a*.18,i.y-a*.22,a*.48,0,Math.PI*2),e.fill(),e.restore()}}drawOrbitingDizzyStars(t){const e=this.ctx,n=t.x,i=t.y-t.radius*.86,r=t.radius*.92,a=t.radius*.26,o=-.08;e.save(),e.translate(n,i),e.rotate(o),e.strokeStyle="rgba(255, 218, 60, 0.55)",e.lineWidth=2.4,e.setLineDash([7,6]),e.lineDashOffset=-this.time*42,e.beginPath(),e.ellipse(0,0,r,a,0,0,Math.PI*2),e.stroke(),e.setLineDash([]);const l=3;for(let c=0;c<l;c++){const h=this.time*4.4+c*Math.PI*2/l,u=Math.cos(h)*r,d=Math.sin(h)*a,f=.5+.5*Math.sin(h),g=7+f*5.5;e.save(),e.translate(u,d),e.rotate(this.time*3.5+c),e.globalAlpha=.62+f*.38,this.drawCartoonStar(e,g),e.restore()}e.restore()}drawCartoonStar(t,e){t.beginPath();for(let n=0;n<10;n++){const i=n*Math.PI/5-Math.PI/2,r=n%2===0?e:e*.46,a=Math.cos(i)*r,o=Math.sin(i)*r;n===0?t.moveTo(a,o):t.lineTo(a,o)}t.closePath(),t.fillStyle="#ffe442",t.fill(),t.lineWidth=2,t.strokeStyle="#18223d",t.stroke()}drawComicHypeLines(t){const e=this.ctx,n=.78+.28*Math.sin(this.time*13),i=t.x>this.width*.65,r=i?-1:1,a=t.x+r*t.radius*.78,o=t.y-t.radius*.78;e.save(),e.translate(a,o),i&&e.scale(-1,1);const l=[-1.18,-.78,-.38];for(const c of l){e.save(),e.rotate(c);const h=14*n;e.beginPath(),e.moveTo(0,-1.8),e.lineTo(h,-4.2),e.lineTo(h+2.5,0),e.lineTo(h,4.2),e.lineTo(0,1.8),e.closePath(),e.fillStyle="#ffe033",e.fill(),e.lineWidth=2,e.strokeStyle="#151e38",e.stroke(),e.restore()}e.restore()}updateSweat(t){const e=this.ctx;for(let n=this.sweats.length-1;n>=0;n--){const i=this.sweats[n];if(i.life+=t,i.life>=i.maxLife){this.sweats.splice(n,1);continue}i.vy+=260*t,i.x+=i.vx*t,i.y+=i.vy*t;const r=i.life/i.maxLife,a=r<.15?r/.15:1-(r-.15)/.85,o=Math.atan2(i.vy,i.vx)-Math.PI/2,l=i.size*(.75+.35*Math.sin(r*Math.PI));e.save(),e.globalAlpha=Math.max(0,a),e.translate(i.x,i.y),e.rotate(o);const c=e.createRadialGradient(-l*.2,-l*.1,1,0,0,l*1.3);c.addColorStop(0,"#c8f6ff"),c.addColorStop(.45,"#29c4ff"),c.addColorStop(1,"#0072e6"),e.beginPath(),e.moveTo(0,-l*1.45),e.bezierCurveTo(l*.95,-l*.1,l*.95,l*.9,0,l*.9),e.bezierCurveTo(-l*.95,l*.9,-l*.95,-l*.1,0,-l*1.45),e.closePath(),e.fillStyle=c,e.fill(),e.lineWidth=1.8,e.strokeStyle="#0a254d",e.stroke(),e.fillStyle="#ffffff",e.beginPath(),e.ellipse(-l*.24,l*.1,l*.18,l*.32,-.25,0,Math.PI*2),e.fill(),e.restore()}}updateSparkles(t){const e=this.ctx;for(let n=this.sparkles.length-1;n>=0;n--){const i=this.sparkles[n];if(i.life+=t,i.life>=i.maxLife){this.sparkles.splice(n,1);continue}const r=i.life/i.maxLife,a=Math.sin(r*Math.PI),o=i.size*a;e.save(),e.translate(i.x,i.y),e.rotate(i.rot+r*.8),e.beginPath();for(let l=0;l<8;l++){const c=l*Math.PI/4,h=l%2===0?o:o*.28,u=Math.cos(c)*h,d=Math.sin(c)*h;l===0?e.moveTo(u,d):e.lineTo(u,d)}e.closePath(),e.fillStyle="#fff9c4",e.fill(),e.lineWidth=1.4,e.strokeStyle="#ffb300",e.stroke(),e.restore()}}updateConfetti(t){const e=this.ctx;for(let n=this.confetti.length-1;n>=0;n--){const i=this.confetti[n];if(i.life+=t,i.life>=i.maxLife){this.confetti.splice(n,1);continue}i.vy+=210*t,i.vx*=Math.pow(.32,t),i.x+=(i.vx+Math.sin(this.time*7+i.swayPhase)*28)*t,i.y+=i.vy*t,i.rot+=i.vRot*t,i.flip+=i.vFlip*t;const r=i.life/i.maxLife,a=r>.72?(1-r)/.28:1,o=Math.max(.18,Math.abs(Math.cos(i.flip)));e.save(),e.globalAlpha=Math.max(0,a),e.translate(i.x,i.y),e.rotate(i.rot),e.scale(o,1),e.fillStyle=i.color,e.strokeStyle="rgba(14, 22, 46, 0.45)",e.lineWidth=1.1,e.beginPath(),typeof e.roundRect=="function"?e.roundRect(-i.w/2,-i.h/2,i.w,i.h,2):e.rect(-i.w/2,-i.h/2,i.w,i.h),e.fill(),e.stroke(),e.restore()}}}function qg(s,t,e,n,i){if(s.save(),s.translate(e,n),s.beginPath(),t==="star"){for(let r=0;r<10;r++){const a=r*Math.PI/5-Math.PI/2,o=r%2===0?i:i*.45,l=Math.cos(a)*o,c=Math.sin(a)*o;r===0?s.moveTo(l,c):s.lineTo(l,c)}s.closePath(),s.fill()}else t==="bolt"?(s.moveTo(i*.16,-i),s.lineTo(-i*.62,i*.08),s.lineTo(-i*.04,i*.08),s.lineTo(-i*.22,i),s.lineTo(i*.62,-i*.12),s.lineTo(i*.04,-i*.12),s.closePath(),s.fill()):t==="crown"?(s.moveTo(-i*.82,i*.55),s.lineTo(-i*.9,-i*.45),s.lineTo(-i*.38,i*.05),s.lineTo(0,-i*.72),s.lineTo(i*.38,i*.05),s.lineTo(i*.9,-i*.45),s.lineTo(i*.82,i*.55),s.closePath(),s.fill()):(s.arc(0,-i*.12,i*.66,Math.PI*.82,Math.PI*2.18),s.lineTo(i*.4,i*.66),s.lineTo(-i*.4,i*.66),s.closePath(),s.fill(),s.globalCompositeOperation="destination-out",s.beginPath(),s.arc(-i*.24,-i*.06,i*.17,0,Math.PI*2),s.arc(i*.24,-i*.06,i*.17,0,Math.PI*2),s.fill());s.restore()}function $g(s){const n=document.createElement("canvas");n.width=512,n.height=256;const i=n.getContext("2d");i.fillStyle=s.hex,i.fillRect(0,0,512,256),i.strokeStyle="rgba(0, 0, 0, 0.18)",i.lineWidth=4,i.beginPath(),i.moveTo(0,256*.5),i.lineTo(512,256*.5),i.stroke();for(const l of[0,512*.5])i.beginPath(),i.moveTo(l,0),i.lineTo(l,256),i.stroke();const r=document.createElement("canvas");r.width=128,r.height=128;const a=r.getContext("2d");a.fillStyle=s.colourName==="YELLOW"?"rgba(130, 88, 0, 0.28)":"rgba(255, 255, 255, 0.34)",qg(a,s.emblem,64,64,34);for(const l of[.125,.375,.625,.875]){const c=512*l,h=256*.5;i.strokeStyle=s.colourName==="YELLOW"?"rgba(130, 88, 0, 0.22)":"rgba(255, 255, 255, 0.22)",i.lineWidth=3.5,i.beginPath(),i.arc(c,h,38,0,Math.PI*2),i.stroke(),i.drawImage(r,c-54,h-54,108,108)}const o=new Ks(n);return o.colorSpace=Se,o.wrapS=Ki,o.wrapT=dn,o.needsUpdate=!0,{map:o}}function Yg(){const s=document.createElement("canvas");s.width=512,s.height=256;const t=s.getContext("2d"),e=()=>{t.fillStyle="#1b202e",t.fillRect(0,0,512,256),t.strokeStyle="#0e111a",t.lineWidth=5,t.beginPath(),t.moveTo(0,128),t.lineTo(512,128),t.stroke()};e();const n=new Ks(s);n.colorSpace=Se,n.wrapS=Ki,n.wrapT=dn;const i=new Image;return i.onload=()=>{e();const r=86;for(const a of[.125,.375,.625,.875]){const o=512*a;t.drawImage(i,o-r*.5,128-r*.5,r,r)}n.needsUpdate=!0},i.src="./skull.webp",n.needsUpdate=!0,n}function Zg(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),n=128/2,i=e.createRadialGradient(n,n,2,n,n,n);i.addColorStop(0,"rgba(255, 255, 255, 1)"),i.addColorStop(.22,"rgba(255, 240, 120, 0.95)"),i.addColorStop(.52,"rgba(255, 115, 20, 0.65)"),i.addColorStop(1,"rgba(255, 40, 0, 0)"),e.fillStyle=i,e.fillRect(0,0,128,128),e.save(),e.translate(n,n),e.fillStyle="rgba(255, 255, 230, 0.85)";for(let a=0;a<4;a++)e.rotate(Math.PI/4),e.beginPath(),e.ellipse(0,0,34,4.5,0,0,Math.PI*2),e.fill();e.restore();const r=new Ks(t);return r.colorSpace=Se,r}function wl(s){const e=document.createElement("canvas");e.width=1024,e.height=1024;const n=e.getContext("2d"),i=1024/2,r=s?.floorCenter??"#224db8",a=s?.floorMid??"#14307c",o=s?.floorEdge??"#08143b",l=s?.rayColor??"rgba(130, 195, 255, 0.055)",c=s?.ringColor??"rgba(160, 212, 255, 0.12)",h=n.createRadialGradient(i,i,30,i,i,1024*.68);h.addColorStop(0,r),h.addColorStop(.55,a),h.addColorStop(1,o),n.fillStyle=h,n.fillRect(0,0,1024,1024),n.save(),n.translate(i,i);const u=16;for(let f=0;f<u;f++){const g=f*Math.PI*2/u,_=g+Math.PI/u;n.beginPath(),n.moveTo(0,0),n.arc(0,0,1024*.72,g,_),n.closePath(),n.fillStyle=f%2===0?l:"rgba(0, 0, 0, 0)",n.fill()}n.restore(),n.strokeStyle=c,n.lineWidth=3;for(const f of[125,270,415])n.beginPath(),n.arc(i,i,f,0,Math.PI*2),n.stroke();n.strokeStyle="rgba(255, 212, 38, 0.16)",n.lineWidth=4,n.beginPath(),n.arc(i,i,138,0,Math.PI*2),n.stroke();const d=new Ks(e);return d.colorSpace=Se,d}function Kg(s,t,e){let n=s,i=0,r=[180,400];switch(t){case"RED":n=16720956,i=3867660,r=[150,340];break;case"YELLOW":n=16770068,i=3680256,r=[180,380];break;case"GREEN":n=7004180,i=929796,r=[200,420];break;case"BLUE":n=696063,i=269892,r=[220,460];break}return new fc({color:n,map:e,emissive:i,emissiveIntensity:.22,roughness:.22,metalness:.08,clearcoat:1,clearcoatRoughness:.14,iridescence:.78,iridescenceIOR:1.36,iridescenceThicknessRange:r,envMapIntensity:1.15})}function Jg(){return new fc({color:16766758,emissive:7030016,emissiveIntensity:.45,roughness:.14,metalness:.82,clearcoat:1,clearcoatRoughness:.08,iridescence:.9,iridescenceIOR:1.4,iridescenceThicknessRange:[160,380],envMapIntensity:1.45})}function jg(s){return new vn({uniforms:{uMap:{value:s},uHeat:{value:0}},vertexShader:`
      varying vec3 vViewNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vViewNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform sampler2D uMap;
      uniform float uHeat;
      varying vec3 vViewNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vViewNormal);
        vec3 toLightW = vec3(0.0, 12.5, 0.0) - vWorldPos;
        vec3 L = normalize(vec3(toLightW.x, -toLightW.z, toLightW.y));
        vec3 toEyeW = vec3(0.0, 22.0, 0.0) - vWorldPos;
        vec3 V = normalize(vec3(toEyeW.x, -toEyeW.z, toEyeW.y));
        float shade = smoothstep(-0.55, 0.88, dot(N, L));

        vec3 base = mix(vec3(0.08, 0.10, 0.16), vec3(0.22, 0.26, 0.35), shade);
        vec3 tex = texture2D(uMap, vUv).rgb;
        vec3 col = mix(base, tex * (0.72 + 0.42 * shade), 0.78);

        // Cool steel rim highlight
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.8);
        col += vec3(0.45, 0.55, 0.75) * fresnel * 0.35;

        // Soft glossy studio sheen under the real overhead arena spotlight
        vec3 H = normalize(L + V);
        col += vec3(1.0) * (pow(max(0.0, dot(N, H)), 18.0) * 0.38 + pow(max(0.0, dot(N, H)), 64.0) * 0.36);

        // Urgent fiery heat glow as fuse runs out
        col += vec3(1.0, 0.26, 0.05) * uHeat * (0.28 + 0.55 * fresnel);

        gl_FragColor = vec4(col, 1.0);
      }
    `})}class Qg{constructor(t){this.container=t,this.scene=new Bo,this.scene.background=new It(793418);const e=t.clientWidth||window.innerWidth,n=t.clientHeight||window.innerHeight;this.camera=new Ja(-10,10,10,-10,.5,60),this.camera.up.set(0,0,-1),this.camera.position.copy(this.baseCamPos),this.camera.lookAt(0,0,0),this.renderer=new Gg({antialias:!0,powerPreference:"high-performance"}),this.renderer.setClearColor(793418,1),this.renderer.setSize(e,n),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Ll,this.renderer.toneMapping=Dl,this.renderer.toneMappingExposure=1.02,t.appendChild(this.renderer.domElement),this.initStudioEnv(),this.initMaterials(),this.initLights(),this.buildArena(),this.buildAimPreview(),window.addEventListener("resize",this.handleResize),this.handleResize()}renderer;scene;camera;ballVisuals=new Map;particles=[];ripples=[];rippleGeo=new un(.76,1,32);floorMaterial;pitFloorMaterials=[];pitCollarMaterials=[];pitGroups=[];pitRimMaterials=[];pitInnerGlowMaterials=[];pitFillMeshes=[];pitLastFillCount=[-1,-1,-1,-1];diagonalRailMeshes=[];diagonalDashGroups=[];diagonalRailMaterials=[];centerCoreMat;centerRingMesh;centerLight;bombLightPool=[];aimGroup=new $e;aimSelectRing;hoverRing;hoverRingMat;aimChevron;aimFlickX=0;aimFlickZ=0;sphereGeo=new $s(1,44,34);shadowGeo=new Za(1,24);particleGeo=new $s(.15,10,8);sparkMaterials=[new Ee({color:16777215}),new Ee({color:16770125}),new Ee({color:16738842})];burstMaterialCache=new Map;shadowMat=new Ee({color:0,transparent:!0,opacity:.22,depthWrite:!1});plasticMaterials=[];goldenMaterial;trailMaterials=new Map;bombTexture;sparkTexture;shakeAmount=0;baseCamPos=new L(0,26,0);clockTime=0;viewportW=window.innerWidth;viewportH=window.innerHeight;projVec=new L;initStudioEnv(){const t=new Ia(this.renderer),e=new Bo;e.background=new It(726582);const n=[[16774628,[-9,10,-7],[11,7]],[13428991,[10,9,6],[10,7]],[16777215,[0,14,0],[6,6]],[16769202,[8,6,-9],[8,5]],[10275071,[-9,5,8],[8,5]]];for(const[r,a,[o,l]]of n){const c=new Bt(new Ri(o,l),new Ee({color:r,side:Ae}));c.position.set(a[0],a[1],a[2]),c.lookAt(0,0,0),e.add(c)}const i=t.fromScene(e,.045);this.scene.environment=i.texture,t.dispose()}initMaterials(){this.plasticMaterials=wt.map(t=>{const{map:e}=$g(t);return Kg(t.hexNum,t.colourName,e)}),this.goldenMaterial=Jg(),this.bombTexture=Yg(),this.sparkTexture=Zg()}initLights(){const t=new td(14478079,791332,.6);this.scene.add(t);const e=new id(16777215,1.55);e.position.set(-7.5,19,-6.5),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.camera.near=4,e.shadow.camera.far=42;const n=12.5;e.shadow.camera.left=-n,e.shadow.camera.right=n,e.shadow.camera.top=n,e.shadow.camera.bottom=-n,e.shadow.bias=-5e-4,this.scene.add(e),this.centerLight=new Ko(16765990,.4,14,1.6),this.centerLight.position.set(0,1.6,0),this.scene.add(this.centerLight);for(let i=0;i<2;i++){const r=new Ko(16742178,0,4.2,2);r.position.set(0,-10,0),this.scene.add(r),this.bombLightPool.push(r)}}buildArena(){const t=wl();this.floorMaterial=new Le({map:t,roughness:.85,metalness:.1});const e=new Bt(new Ri(42,42),this.floorMaterial);e.rotation.x=-Math.PI/2,e.position.y=-.04,e.receiveShadow=!0,this.scene.add(e);const n=[[0,1],[1,3],[3,2],[2,0]];for(const[a,o]of n)this.buildAdjacentLane(wt[a],wt[o]);this.buildDiagonalLane(wt[0],wt[3]),this.buildDiagonalLane(wt[1],wt[2]);const i=new Bt(new pi(1.75,1.92,.34,40),new Le({color:1450038,roughness:.42,metalness:.5}));i.position.y=.14,i.receiveShadow=!0,this.scene.add(i),this.centerCoreMat=new Le({color:2042952,emissive:new It(1450555),emissiveIntensity:.65,roughness:.3,metalness:.35});const r=new Bt(new pi(1.48,1.48,.38,40),this.centerCoreMat);r.position.y=.16,this.scene.add(r),this.centerRingMesh=new Bt(new gi(1.58,.12,14,48),new Le({color:6058915,emissive:new It(3163504),emissiveIntensity:.6,roughness:.25,metalness:.6})),this.centerRingMesh.rotation.x=Math.PI/2,this.centerRingMesh.position.y=.36,this.scene.add(this.centerRingMesh);for(const a of wt){const o=new $e;o.position.set(a.x,0,a.z),this.pitGroups.push(o);const l=new Le({color:857910,roughness:.72,metalness:.14});this.pitFloorMaterials.push(l);const c=new Bt(new pi(he,he,.12,60),l);c.position.y=-.05,c.receiveShadow=!0,o.add(c);const h=new Bt(new un(.95,1.06,40),new Ee({color:a.hexNum,transparent:!0,opacity:.14,depthWrite:!1}));h.rotation.x=-Math.PI/2,h.position.y=.02,h.renderOrder=1,o.add(h);const u=new Ee({color:a.hexNum,transparent:!0,opacity:a.isHuman?.22:.12,depthWrite:!1});this.pitInnerGlowMaterials.push(u);const d=new Bt(new un(he-.44,he-.08,60),u);d.rotation.x=-Math.PI/2,d.position.y=.03,d.renderOrder=2,o.add(d);const f=new Bt(new un(he-.34,he-.1,48,1,Math.PI/2,.01),new Ee({color:a.hexNum,transparent:!0,opacity:.55,side:Ae,depthWrite:!1}));f.rotation.x=-Math.PI/2,f.position.y=.04,f.renderOrder=3,this.pitFillMeshes.push(f),o.add(f);const g=new Le({color:1451862,roughness:.42,metalness:.45});this.pitCollarMaterials.push(g);const _=new Bt(new gi(he+.12,.38,18,64),g);_.rotation.x=Math.PI/2,_.position.y=.24,_.castShadow=!0,_.receiveShadow=!0,o.add(_);const m=new Le({color:a.hexNum,emissive:new It(a.hexNum),emissiveIntensity:a.isHuman?.55:.38,roughness:.26,metalness:.1});this.pitRimMaterials.push(m);const p=new Bt(new gi(he+.04,.24,18,64),m);p.rotation.x=Math.PI/2,p.position.y=oo*.62,p.castShadow=!0,o.add(p);const E=new Ii(.11,.1,.52),b=new Le({color:726323,roughness:.5});for(let M=0;M<12;M++){const P=M/12*Math.PI*2,R=new Bt(E,b);R.position.set(Math.cos(P)*(he+.04),oo*.88,Math.sin(P)*(he+.04)),R.rotation.y=-P+Math.PI/2,o.add(R)}this.scene.add(o)}}buildAdjacentLane(t,e){}buildDiagonalLane(t,e){const n=e.x-t.x,i=e.z-t.z,a=Math.hypot(n,i)-he*1.9,o=(t.x+e.x)/2,l=(t.z+e.z)/2,c=Math.atan2(n,i),h=new Le({color:16770125,emissive:new It(16758784),emissiveIntensity:1.1,transparent:!0,opacity:.78,roughness:.25,depthWrite:!1});this.diagonalRailMaterials.push(h);const u=new Ca;u.moveTo(0,.34),u.lineTo(.42,-.14),u.lineTo(.24,-.28),u.lineTo(0,0),u.lineTo(-.24,-.28),u.lineTo(-.42,-.14),u.closePath();const d=new qs(u),f=new $e;f.position.set(o,.04,l),f.rotation.y=c,f.visible=!1;const g=[-a*.38,-a*.24,a*.24,a*.38];for(const m of g){const p=new Bt(d,h);p.rotation.x=-Math.PI/2,m<0&&(p.rotation.z=Math.PI),p.position.set(0,0,m),p.renderOrder=2,f.add(p)}this.diagonalRailMeshes.push(f),this.scene.add(f);const _=new $e;_.visible=!1,this.diagonalDashGroups.push(_)}buildAimPreview(){this.aimSelectRing=new Bt(new un(.8,.98,32),new Ee({color:16777215,transparent:!0,opacity:.9,side:Ae,depthWrite:!1})),this.aimSelectRing.rotation.x=-Math.PI/2,this.aimSelectRing.position.y=.12,this.aimSelectRing.renderOrder=5,this.aimSelectRing.visible=!1,this.aimGroup.add(this.aimSelectRing),this.hoverRingMat=new Ee({color:16769075,transparent:!0,opacity:.78,side:Ae,depthWrite:!1}),this.hoverRing=new Bt(new un(.82,1.08,28),this.hoverRingMat),this.hoverRing.rotation.x=-Math.PI/2,this.hoverRing.position.y=.11,this.hoverRing.renderOrder=4,this.hoverRing.visible=!1,this.aimGroup.add(this.hoverRing);const t=new Ca;t.moveTo(0,.42),t.lineTo(-.32,-.18),t.lineTo(0,-.02),t.lineTo(.32,-.18),t.closePath();const e=new qs(t);this.aimChevron=new Bt(e,new Ee({color:16777215,transparent:!0,opacity:.92,side:Ae,depthWrite:!1})),this.aimChevron.rotation.x=-Math.PI/2,this.aimChevron.position.y=.72,this.aimChevron.renderOrder=6,this.aimChevron.visible=!1,this.aimGroup.add(this.aimChevron),this.scene.add(this.aimGroup)}setAimPreview(t,e=0,n=0){if(this.aimFlickX=e,this.aimFlickZ=n,!t){this.aimSelectRing.visible=!1,this.aimChevron.visible=!1;return}const i=wt[t.pitId],r=i.x+t.lx,a=i.z+t.lz;this.aimSelectRing.visible=!0,this.aimSelectRing.position.set(r,.12,a);const o=t.radius*1.32;this.aimSelectRing.scale.set(o,o,1);const l=Math.hypot(e,n);if(l<.25){this.aimChevron.visible=!1;return}const c=e/l,h=n/l;this.aimChevron.visible=!0,this.aimChevron.position.set(r+c*(t.radius+.55),.72,a+h*(t.radius+.55)),this.aimChevron.rotation.set(-Math.PI/2,0,Math.atan2(-c,-h))}setHoverBall(t){if(!t){this.hoverRing.visible=!1;return}const e=wt[t.pitId];this.hoverRing.visible=!0,this.hoverRing.position.set(e.x+t.lx,.11,e.z+t.lz);const n=t.radius*1.38;this.hoverRing.scale.set(n,n,1),this.hoverRingMat.color.setHex(t.kind==="bomb"?16729945:16769075)}setArenaTheme(t){const e=Hs.find(i=>i.id===t)??Hs[0];this.scene.background=new It(e.bgHex),this.renderer.setClearColor(e.bgHex,1);const n=this.floorMaterial.map;this.floorMaterial.map=wl(e),this.floorMaterial.needsUpdate=!0,n?.dispose();for(const i of this.pitFloorMaterials)i.color.setHex(e.pitBedHex);for(const i of this.pitCollarMaterials)i.color.setHex(e.collarHex)}setBallStyle(t){for(const e of this.plasticMaterials)t==="chrome"?(e.metalness=.84,e.roughness=.12,e.clearcoat=1,e.clearcoatRoughness=.08,e.iridescence=.45,e.emissiveIntensity=.12):t==="neon"?(e.metalness=.16,e.roughness=.18,e.clearcoat=1,e.clearcoatRoughness=.12,e.iridescence=1,e.emissiveIntensity=.65):t==="billiard"?(e.metalness=.04,e.roughness=.09,e.clearcoat=1,e.clearcoatRoughness=.04,e.iridescence=.2,e.emissiveIntensity=.18):(e.metalness=.08,e.roughness=.22,e.clearcoat=1,e.clearcoatRoughness=.14,e.iridescence=.78,e.emissiveIntensity=.22),e.needsUpdate=!0}clearEffects(){for(const t of this.particles)this.scene.remove(t.mesh),t.sharedMat||t.mesh.material.dispose();this.particles.length=0;for(const t of this.ripples)this.scene.remove(t.mesh),t.mesh.material.dispose();this.ripples.length=0,this.shakeAmount=0,this.camera.position.copy(this.baseCamPos);for(const t of this.bombLightPool)t.intensity=0}spawnRipple(t,e,n,i=!1){if(this.ripples.length>28)return;const r=i?.72:.48,a=new Ee({color:n,transparent:!0,opacity:r,side:Ae,depthWrite:!1}),o=new Bt(this.rippleGeo,a);o.rotation.x=-Math.PI/2,o.position.set(t,.05,e),o.renderOrder=4;const l=i?.55:.32;o.scale.setScalar(l),this.scene.add(o),this.ripples.push({mesh:o,life:0,maxLife:i?.42:.28,startScale:l,endScale:i?2.6:1.35,initialOpacity:r})}triggerShake(t){this.shakeAmount=Math.max(this.shakeAmount,t)}spawnBurst(t,e,n,i=14,r=!1){if(this.particles.length>=180)return;let a=this.burstMaterialCache.get(n);if(!a){const l=new It(n);a=new Le({color:l,emissive:l,emissiveIntensity:.65,roughness:.2}),this.burstMaterialCache.set(n,a)}const o=Math.min(i,180-this.particles.length);for(let l=0;l<o;l++){const c=new Bt(this.particleGeo,a),h=r?1.1+Math.random()*1.2:.65+Math.random()*.8;c.scale.setScalar(h),c.position.set(t,.6,e),this.scene.add(c);const u=Math.random()*Math.PI*2,d=(r?5.5:3.4)+Math.random()*4.5;this.particles.push({mesh:c,sharedMat:!0,vx:Math.cos(u)*d,vy:(r?5.5:3.5)+Math.random()*4.5,vz:Math.sin(u)*d,life:0,maxLife:.45+Math.random()*.35,rotSpeed:(Math.random()-.5)*12})}}sync(t,e){this.clockTime+=e;const n=t.diagonalsOpen,i=t.ffaWarningSeconds>0,r=.5+.5*Math.sin(this.clockTime*(i?16:6));for(let c=0;c<this.diagonalRailMeshes.length;c++)this.diagonalRailMeshes[c].visible=n,this.diagonalDashGroups[c].visible=!n,n&&(this.diagonalRailMaterials[c].emissiveIntensity=1.15+r*.55);const a=this.centerRingMesh.material;n?(this.centerCoreMat.color.setHex(4009480),this.centerCoreMat.emissive.setHex(10383616),this.centerCoreMat.emissiveIntensity=.85+r*.45,a.color.setHex(16765990),a.emissive.setHex(16756736),a.emissiveIntensity=1.4+r*.4,this.centerLight.intensity=2.2+r*.8,this.centerRingMesh.rotation.z+=e*3.2):i?(this.centerCoreMat.color.setHex(3810570),this.centerCoreMat.emissive.setHex(12082176),this.centerCoreMat.emissiveIntensity=.6+r*.9,a.color.setHex(16756262),a.emissive.setHex(16742144),a.emissiveIntensity=1+r*.8,this.centerLight.intensity=1.2+r*1.2,this.centerRingMesh.rotation.z+=e*5.5):(this.centerCoreMat.color.setHex(1779520),this.centerCoreMat.emissive.setHex(1318968),this.centerCoreMat.emissiveIntensity=.55,a.color.setHex(6058915),a.emissive.setHex(3031659),a.emissiveIntensity=.5,this.centerLight.intensity=.35,this.centerRingMesh.rotation.z+=e*.35);for(let c=0;c<4;c++){const h=c,u=t.players[h],d=wt[h],f=t.getPitLoadCount(h),g=f>=zs-3,_=1+Math.sin(u.rimRecoil*Math.PI)*.038;if(this.pitGroups[c].scale.set(_,1,_),g&&t.isPlayable()?this.pitGroups[c].position.set(d.x+Math.sin(this.clockTime*48+c*2)*.065,0,d.z+Math.cos(this.clockTime*54+c)*.065):this.pitGroups[c].position.set(d.x,0,d.z),f!==this.pitLastFillCount[c]){this.pitLastFillCount[c]=f;const b=Math.min(1,f/zs),M=this.pitFillMeshes[c];M.geometry.dispose(),M.geometry=new un(he-.34,he-.1,48,1,Math.PI/2,Math.max(.01,b*Math.PI*2)),M.visible=f>0}const m=this.pitFillMeshes[c].material;m.color.setHex(g?16777215:d.hexNum),m.opacity=g?.52+.42*Math.sin(this.clockTime*18):.46;const p=h===t.humanPitId,E=this.pitRimMaterials[c];if(u.rimFlash>.02)E.emissive.set(u.rimFlashColour),E.emissiveIntensity=.5+u.rimFlash*1.4;else if(g){const b=.5+.5*Math.sin(this.clockTime*16);E.emissive.setHex(d.hexNum),E.emissiveIntensity=.35+b*.95}else E.emissive.setHex(d.hexNum),E.emissiveIntensity=p?.58:.36;this.pitInnerGlowMaterials[c].opacity=g?.28+.24*Math.sin(this.clockTime*16):p?.22:.12}const o=new Set;let l=0;for(const c of this.bombLightPool)c.intensity=0;for(const c of t.balls){o.add(c.id);let h=this.ballVisuals.get(c.id);h||(h=this.createBallVisual(c),this.ballVisuals.set(c.id,h));let u,d,f;if(c.state==="flying"&&c.flight){const M=Math.min(1,Math.max(0,c.flight.t));u=Dn.lerp(c.flight.startX,c.flight.endX,M),d=Dn.lerp(c.flight.startZ,c.flight.endZ,M),f=c.radius+Math.sin(M*Math.PI)*c.flight.arcHeight;const P=Math.max(0,M-.32);if(M-P>.03){if(!h.trailDots){const R=c.kind==="bomb"?"#ff6a2b":c.kind==="golden"?"#ffe033":wt[c.targetPit??0].hex;let C=this.trailMaterials.get(R);C||(C=new Ee({color:R,transparent:!0,opacity:.52,depthWrite:!1}),this.trailMaterials.set(R,C)),h.trailDots=[];for(let x=0;x<6;x++){const v=new Bt(this.particleGeo,C);this.scene.add(v),h.trailDots.push(v)}}for(let R=0;R<h.trailDots.length;R++){const C=(R+1)/(h.trailDots.length+1),x=Dn.lerp(P,M,C),v=h.trailDots[R];v.visible=!0,v.position.set(Dn.lerp(c.flight.startX,c.flight.endX,x),c.radius+Math.sin(x*Math.PI)*c.flight.arcHeight,Dn.lerp(c.flight.startZ,c.flight.endZ,x)),v.scale.setScalar(c.radius*(1.1+C*1.45))}}}else{if(h.trailDots)for(const P of h.trailDots)P.visible=!1;const M=wt[c.pitId];u=M.x+c.lx,d=M.z+c.lz,f=c.radius+c.y}h.group.position.set(u,f,d),h.mesh.rotation.set(c.rotX,0,c.rotZ),t.grabbedBallId===c.id&&this.aimSelectRing.visible&&this.setAimPreview(c,this.aimFlickX,this.aimFlickZ);const g=Math.max(0,f-c.radius),_=1+Math.min(.32,g*.085),m=Dn.clamp(c.squash*.24,-.07,.12),p=c.radius*_*(1-m),E=c.radius*_*(1+m*.6);h.mesh.scale.set(E,p,E);const b=Math.max(.2,1-g*.22);if(h.shadow.position.set(u,.03,d),h.shadow.scale.setScalar(c.radius*.88*b),c.kind==="bomb"&&h.bombRig&&h.fuseSpark&&h.bombShader&&h.fuseCurve&&h.fuseMesh){const M=Math.max(.1,Math.min(1,c.fuseRemaining/Math.max(.1,c.fuseMax))),P=1-M,R=9+P*28,C=.5+.5*Math.sin(this.clockTime*R);h.bombShader.uniforms.uHeat.value=P*.95*C+(c.fuseRemaining<1.35?.5:0),h.mesh.rotation.set(c.rotX,0,c.rotZ),h.bombRig.rotation.set(Math.sin(c.rotX*.5)*.14,Math.sin(this.clockTime*3.8)*.16,Math.sin(c.rotZ*.5)*.14);const x=h.fuseCurve.getPoint(M);if(h.fuseSpark.position.copy(x),l<this.bombLightPool.length){const y=this.bombLightPool[l++];h.fuseSpark.getWorldPosition(this.projVec),y.position.copy(this.projVec),y.intensity=1.5+C*1.5}const v=Math.round(M*20);if(v!==h.lastBurnBucket){h.lastBurnBucket=v;const y=[],A=8;for(let F=0;F<=A;F++)y.push(h.fuseCurve.getPoint(F/A*M));const D=new rc(y);h.fuseMesh.geometry.dispose(),h.fuseMesh.geometry=new Ys(D,10,.065,10,!1)}if(e>0){const y=.62+C*.34+Math.random()*.14;if(h.fuseSpark.scale.set(y,y,1),h.fuseSpark.material.rotation=this.clockTime*9,this.particles.length<180&&Math.random()<.72+P*.25){h.fuseSpark.getWorldPosition(this.projVec);const A=this.sparkMaterials[Math.floor(Math.random()*this.sparkMaterials.length)],D=new Bt(this.particleGeo,A);D.scale.set(.28,.28,.85),D.position.copy(this.projVec),this.scene.add(D);const F=Math.random()*Math.PI*2,V=2.6+Math.random()*3.8;this.particles.push({mesh:D,sharedMat:!0,vx:Math.cos(F)*V,vy:3+Math.random()*3,vz:Math.sin(F)*V,life:0,maxLife:.2,rotSpeed:16})}}}}for(const[c,h]of this.ballVisuals.entries())if(!o.has(c)){if(this.scene.remove(h.group),this.scene.remove(h.shadow),h.trailDots){for(const u of h.trailDots)this.scene.remove(u);h.trailDots=void 0}h.bombRig&&h.bombRig.traverse(u=>{u instanceof Bt?(u.geometry.dispose(),Array.isArray(u.material)?u.material.forEach(d=>d.dispose()):u.material.dispose()):u instanceof Ho&&u.material.dispose()}),h.bombShader&&h.bombShader.dispose(),this.ballVisuals.delete(c)}if(e>0){const c=Math.pow(.08,e);for(let h=this.particles.length-1;h>=0;h--){const u=this.particles[h];if(u.life+=e,u.life>=u.maxLife){this.scene.remove(u.mesh),u.sharedMat||u.mesh.material.dispose(),this.particles.splice(h,1);continue}u.vy-=18*e,u.mesh.position.x+=u.vx*e,u.mesh.position.y=Math.max(.08,u.mesh.position.y+u.vy*e),u.mesh.position.z+=u.vz*e,u.mesh.rotation.x+=u.rotSpeed*e,u.mesh.scale.multiplyScalar(c)}for(let h=this.ripples.length-1;h>=0;h--){const u=this.ripples[h];if(u.life+=e,u.life>=u.maxLife){this.scene.remove(u.mesh),u.mesh.material.dispose(),this.ripples.splice(h,1);continue}const d=u.life/u.maxLife,f=1-Math.pow(1-d,3);u.mesh.scale.setScalar(Dn.lerp(u.startScale,u.endScale,f)),u.mesh.material.opacity=(1-d)*u.initialOpacity}this.shakeAmount>.002?(this.camera.position.set(this.baseCamPos.x+(Math.random()-.5)*this.shakeAmount,this.baseCamPos.y,this.baseCamPos.z+(Math.random()-.5)*this.shakeAmount),this.shakeAmount*=Math.pow(5e-4,e)):(this.shakeAmount=0,this.camera.position.copy(this.baseCamPos))}this.renderer.render(this.scene,this.camera)}createBallVisual(t){const e=new $e;let n,i;t.kind==="bomb"?(n=jg(this.bombTexture),i=n):t.kind==="golden"?i=this.goldenMaterial:i=this.plasticMaterials[t.targetPit??0];const r=new Bt(this.sphereGeo,i);r.castShadow=!0,r.receiveShadow=!0,e.add(r);let a,o,l,c;if(t.kind==="bomb"){a=new $e;const u=new $e;u.position.set(t.radius*.46,t.radius*.56,-t.radius*.42),u.rotation.set(-.5,0,-.72);const d=new Bt(new pi(.2,.28,.2,24),new Le({color:14228516,roughness:.24,metalness:.22}));u.add(d);const f=new Bt(new gi(.22,.035,10,24),new Le({color:3818328,roughness:.3,metalness:.75}));f.rotation.x=Math.PI/2,f.position.y=-.08,u.add(f),l=new Ya(new L(0,.08,0),new L(.14,.5,-.05),new L(.52,.56,-.18)),o=new Bt(new Ys(l,14,.065,10,!1),new Le({color:14267260,roughness:.85})),u.add(o);const g=new nc({map:this.sparkTexture,transparent:!0,blending:Hr,depthWrite:!1});c=new Ho(g),c.position.copy(l.getPoint(1)),c.scale.set(.7,.7,1),u.add(c),a.add(u),e.add(a)}const h=new Bt(this.shadowGeo,this.shadowMat);return h.rotation.x=-Math.PI/2,h.position.y=.03,this.scene.add(e),this.scene.add(h),{group:e,mesh:r,shadow:h,bombRig:a,fuseMesh:o,fuseCurve:l,fuseSpark:c,bombShader:n,lastBurnBucket:20,kind:t.kind,targetPit:t.targetPit}}projectWorldToScreen(t,e,n){return this.projVec.set(t,e,n).project(this.camera),{x:(this.projVec.x*.5+.5)*this.viewportW,y:(-this.projVec.y*.5+.5)*this.viewportH}}handleResize=()=>{const t=this.container.clientWidth||window.innerWidth,e=this.container.clientHeight||window.innerHeight;this.viewportW=t,this.viewportH=e;const n=t/e,i=n<1.05?9.6/Math.max(.55,n):9.15,r=i*n;this.camera.left=-r,this.camera.right=r,this.camera.top=i,this.camera.bottom=-i,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e)};getPitScreenAnchor(t){const e=wt[t],n=e.x<0?-1:1,i=e.z<0?-1:1;return this.projectWorldToScreen(e.x+n*(he*.88+.62),.4,e.z+i*(he*.56))}getCenterHubScreenAnchor(){return this.projectWorldToScreen(0,.4,0)}}const El="bbb_teach_bomb_v1",Tl="bbb_teach_ffa_v1",Al="bbb_teach_flick_v1";class t0{arena;sim;bots=new Ic;sfx=new Ac;meta=new Uc;input;mascotFx;hudEl=document.getElementById("hud");timerRingEl=document.getElementById("timer-ring");timerTextEl=document.getElementById("timer-text");streakCardEl=document.getElementById("streak-card");streakCountEl=document.getElementById("streak-count");multBadgeEl=document.getElementById("mult-badge");streakFillEl=document.getElementById("streak-fill");pitHudLayer=document.getElementById("pit-hud-layer");popupLayer=document.getElementById("popup-layer");centerHubEl=document.getElementById("center-hub-msg");hubIconEl=document.getElementById("hub-icon");hubTextEl=document.getElementById("hub-text");centerBurstEl=document.getElementById("center-burst");teachOverlayEl=document.getElementById("teach-overlay");startOverlay=document.getElementById("start-overlay");metaTopBarEl=document.getElementById("meta-top-bar");multiOverlay=document.getElementById("multi-overlay");drawerOverlay=document.getElementById("drawer-overlay");settingsOverlay=document.getElementById("settings-overlay");resultsOverlay=document.getElementById("results-overlay");firstFlickLayer=document.getElementById("first-flick-layer");firstFlickLine=document.getElementById("first-flick-line");firstFlickHand=document.getElementById("first-flick-hand");matchesCompleted=0;hasEnteredMatch=!1;net;isOnlineHost=!1;isOnlineClient=!1;lastNetSnapAt=0;pitBadgeEls=[];pitMoodOverrides=[{mood:"idle",until:0},{mood:"idle",until:0},{mood:"idle",until:0},{mood:"idle",until:0}];pitCurrentMood=["idle","idle","idle","idle"];pitCurrentSrc=["","","",""];pitEyeNextAt=[2200,3100,2700,3800];pitEyeEndAt=[0,0,0,0];hubOverrideUntil=0;burstTimeout=null;hubPopTimer=null;multPopTimer=null;boingTimers=[null,null,null,null];pickerWinkTimers=[null,null,null,null];pickerWinkDelayTimers=[null,null,null,null];pausedForTeach=!1;pausedForSettings=!1;pauseStartedAt=null;teachOpenedAt=0;seenBombTeach=Jt.readStorage(El)==="1";seenFfaTeach=Jt.readStorage(Tl)==="1";seenFirstFlick=Jt.readStorage(Al)==="1";lastMult=1;hitstopTimer=0;lastFrameTime=performance.now();activeMode="solo";activeDrawerTab="quests";lastRewardSummary=null;constructor(){const t=document.getElementById("canvas-wrap");this.arena=new Qg(t),this.arena.setArenaTheme(this.meta.profile.selectedArena),this.arena.setBallStyle(this.meta.profile.selectedBallStyle);const e=this.makeMatchConfig("solo");this.sim=new Wc(e),this.net=new Hc({onLobbyChange:n=>this.renderMultiLobby(n),onMatchStart:(n,i,r,a,o)=>{this.isOnlineHost=o,this.isOnlineClient=!o,this.multiOverlay.classList.add("hidden");const l=In[i%In.length]??In[1];this.startNewMatch({seed:n,isDaily:!1,humanPitId:r,mode:"multiplayer",twist:l},!0)},onClientLaunch:(n,i,r)=>{this.isOnlineHost&&this.sim.launchBall(i,n,r)},onSnapshot:n=>{this.isOnlineClient&&this.sim.applyNetworkSnapshot(n)},onEvents:n=>{this.isOnlineClient&&this.handleEvents(n)},onHostDisconnected:()=>{this.isOnlineHost=!1,this.isOnlineClient=!1,this.resultsOverlay.classList.contains("hidden")&&(this.returnToHome(),this.fireCenterBurst("HOST LEFT","#ff4759",{durationMs:1200}))}}),this.input=new Wg(this.arena.renderer.domElement,this.arena,this.sim,(n,i,r)=>this.isOnlineClient?(this.net.sendLaunchToHost(n,r),!0):this.sim.launchBall(n,i,r)),this.mascotFx=new Xg(document.getElementById("mascot-fx-canvas")),this.preloadMascotSprites(),this.buildPitBadges(),this.bindUI(),this.refreshHomeMetaUI(),this.updateMetaBarVisibility(),this.spawnTitleShowcaseBalls(),this.arena.sync(this.sim,0),this.runBootLoader(),window.addEventListener("resize",()=>{this.sim.phase!=="idle"&&this.syncHudPositions()}),requestAnimationFrame(this.loop)}runBootLoader(){const t=document.getElementById("boot-loader");if(!t){Jt.gameLoadingFinished();return}const e=document.getElementById("boot-bomb-svg"),n=document.getElementById("boot-fuse-path"),i=document.getElementById("boot-spark"),r=document.getElementById("boot-bar-fill"),a=document.getElementById("boot-fx-canvas"),o=a?a.getContext("2d"):null,l=n?n.getTotalLength():0,c=Math.min(window.devicePixelRatio||1,2);(()=>{a&&(a.width=Math.round(window.innerWidth*c),a.height=Math.round(window.innerHeight*c),o?.setTransform(c,0,0,c,0,0))})();const u=[],d=[];let f=.22,g=.05,_=!1,m=!1,p=0,E=window.innerWidth*.5,b=window.innerHeight*.5;const M=performance.now();let P=M;const R=["#ffffff","#fff27a","#ffae26","#ff5a14"],C=["rgba(18, 20, 28, 0.92)","rgba(32, 36, 48, 0.86)","rgba(10, 12, 18, 0.95)"],x=(nt,tt)=>{if(!e)return{x:window.innerWidth*.5,y:window.innerHeight*.5};const at=e.getBoundingClientRect();return{x:at.left+nt/140*at.width,y:at.top+tt/140*at.height}},v=(nt,tt)=>{for(let at=0;at<4;at++){const xt=Math.random()*Math.PI*2,B=70+Math.random()*190;u.push({x:nt,y:tt,vx:Math.cos(xt)*B,vy:Math.sin(xt)*B-55,life:0,maxLife:.18+Math.random()*.22,size:1.8+Math.random()*2.4,color:R[Math.floor(Math.random()*R.length)]})}Math.random()<.55&&d.push({x:nt+(Math.random()-.5)*6,y:tt-4,vx:(Math.random()-.5)*18,vy:-28-Math.random()*26,r:4+Math.random()*5,grow:22,life:0,maxLife:.45+Math.random()*.25,shade:"rgba(65, 72, 92, 0.42)"})},y=()=>{m=!0,p=0;const nt=x(70,84);E=nt.x,b=nt.y;for(let tt=0;tt<72;tt++){const at=Math.random()*Math.PI*2,xt=160+Math.random()*560;u.push({x:E+(Math.random()-.5)*18,y:b+(Math.random()-.5)*18,vx:Math.cos(at)*xt,vy:Math.sin(at)*xt-40,life:0,maxLife:.38+Math.random()*.46,size:2.4+Math.random()*3.8,color:R[Math.floor(Math.random()*R.length)]})}for(let tt=0;tt<30;tt++){const at=tt/30*Math.PI*2+(Math.random()-.5)*.3,xt=Math.random()*36,B=85+Math.random()*260;d.push({x:E+Math.cos(at)*xt,y:b+Math.sin(at)*xt,vx:Math.cos(at)*B,vy:Math.sin(at)*B-35,r:24+Math.random()*34,grow:95+Math.random()*75,life:0,maxLife:.58+Math.random()*.36,shade:C[tt%C.length]})}t.classList.add("exploding"),Jt.gameLoadingFinished(),window.setTimeout(()=>{t.classList.add("clearing");const tt=Jt.getRoomParam();tt&&this.openMultiLobby(tt)},110)},A=nt=>{const tt=Math.max(0,Math.min(1,nt));if(r&&(r.style.width=`${Math.round(8+tt*92)}%`),n&&(n.style.strokeDashoffset=String(tt*100),l>0)){const at=n.getPointAtLength(l*(1-tt));return i&&i.setAttribute("transform",`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`),x(at.x,at.y)}return x(114,48)},D=["./skull.webp","./logo.webp","./coin.webp","./char-green-smug.webp?v=3","./char-red-idle.webp?v=3","./char-yellow-idle.webp?v=3","./char-green-idle.webp?v=3","./char-blue-idle.webp?v=3"];let F=0;const V=D.map(nt=>new Promise(tt=>{const at=new Image,xt=()=>{F++,f=Math.max(f,.22+F/D.length*.58),tt()};at.onload=xt,at.onerror=xt,at.src=nt})),q=(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{f=Math.max(f,.92)}),G=Jt.init(),K=new Promise(nt=>window.setTimeout(nt,3500));Promise.race([Promise.all([...V,q,G]),K]).then(()=>{f=1,_=!0});let W=!1;const rt=nt=>{const tt=Math.max(.008,Math.min(.05,(nt-P)/1e3));P=nt;let at={x:E,y:b};if(m)p+=tt;else{const B=nt-M>=680,j=_&&B?1:Math.min(f,.9);g+=(j-g)*.14,_&&B&&g>.95&&(g=1),at=A(g),v(at.x,at.y),g>=1&&!W&&(W=!0,t.classList.add("igniting"),window.setTimeout(y,85))}if(o){if(o.clearRect(0,0,window.innerWidth,window.innerHeight),!m){const xt=26+Math.random()*10,B=o.createRadialGradient(at.x,at.y,2,at.x,at.y,xt);B.addColorStop(0,"rgba(255, 255, 255, 0.95)"),B.addColorStop(.32,"rgba(255, 224, 64, 0.85)"),B.addColorStop(.68,"rgba(255, 92, 20, 0.42)"),B.addColorStop(1,"rgba(255, 60, 10, 0)"),o.fillStyle=B,o.beginPath(),o.arc(at.x,at.y,xt,0,Math.PI*2),o.fill()}for(let xt=d.length-1;xt>=0;xt--){const B=d[xt];if(B.life+=tt,B.life>=B.maxLife){d.splice(xt,1);continue}const j=B.life/B.maxLife;B.x+=B.vx*tt,B.y+=B.vy*tt,B.vx*=Math.pow(.18,tt),B.vy=B.vy*Math.pow(.28,tt)-18*tt;const ft=B.r+B.grow*j,it=j<.16?j/.16:Math.max(0,1-(j-.16)/.84);o.save(),o.globalAlpha=it,o.fillStyle=B.shade,o.beginPath(),o.arc(B.x,B.y,ft,0,Math.PI*2),o.fill(),o.restore()}if(m&&p<.34){const xt=p/.34,j=28+Math.max(window.innerWidth,window.innerHeight)*.42*Math.pow(xt,.55),ft=Math.max(0,1-xt*xt),it=o.createRadialGradient(E,b,4,E,b,j);it.addColorStop(0,`rgba(255, 255, 255, ${ft})`),it.addColorStop(.28,`rgba(255, 232, 82, ${ft*.95})`),it.addColorStop(.62,`rgba(255, 96, 20, ${ft*.72})`),it.addColorStop(1,"rgba(255, 40, 10, 0)"),o.fillStyle=it,o.beginPath(),o.arc(E,b,j,0,Math.PI*2),o.fill()}o.lineCap="round";for(let xt=u.length-1;xt>=0;xt--){const B=u[xt];if(B.life+=tt,B.life>=B.maxLife){u.splice(xt,1);continue}const j=B.x,ft=B.y;B.x+=B.vx*tt,B.y+=B.vy*tt,B.vx*=Math.pow(.32,tt),B.vy+=420*tt;const it=Math.max(0,1-B.life/B.maxLife);o.save(),o.globalAlpha=it,o.strokeStyle=B.color,o.lineWidth=B.size*it+.8,o.beginPath(),o.moveTo(j,ft),o.lineTo(B.x,B.y),o.stroke(),o.restore()}}if(m&&p>.95&&u.length===0&&d.length===0){t.remove();return}requestAnimationFrame(rt)};A(g),requestAnimationFrame(rt)}preloadMascotSprites(){for(const t of wt){for(const e of Object.values(t.mascotSprites)){const n=new Image;n.src=e}if(t.mascotAltSprites)for(const e of Object.values(t.mascotAltSprites)){if(!e)continue;const n=new Image;n.src=e}}}spawnTitleShowcaseBalls(){this.sim.balls=[];let t=9e3;for(let e=0;e<4;e++){const n=[0,1,2,3].filter(i=>i!==e);for(let i=0;i<5;i++){const r=i/5*Math.PI*2+e*.4;this.sim.balls.push({id:t++,kind:"normal",targetPit:n[i%n.length],pitId:e,lx:Math.cos(r)*1.55,lz:Math.sin(r)*1.55,vx:(Math.random()-.5)*2.2,vz:(Math.random()-.5)*2.2,y:2+i*.55,vy:0,radius:Cl,mass:1,state:"dropping",fuseRemaining:5,fuseMax:5,lastSenderPit:null,noReturnTimer:0,squash:0,rotX:Math.random()*6,rotZ:Math.random()*6,age:0})}}}buildPitBadges(){this.pitHudLayer.innerHTML="",this.pitBadgeEls=wt.map(t=>{const e=document.createElement("div");return e.className=`pit-badge${t.id===this.meta.profile.selectedPit?" is-human":""}`,e.style.setProperty("--pit-color",t.hex),e.innerHTML=`
        <div class="pit-mascot-wrap">
          <img class="pit-mascot" src="${t.mascotImg}" alt="${t.name}" />
        </div>
        <div class="pit-score" data-score>0</div>
      `,this.pitHudLayer.appendChild(e),e})}bindUI(){document.querySelectorAll("#brawler-picker .brawler-slot").forEach(a=>{a.addEventListener("click",()=>{this.sfx.unlock(),this.sfx.playChunkyClick(1.1);const o=Number(a.dataset.pit);this.meta.selectPit(o),this.refreshHomeMetaUI(),this.triggerPickerWink(o)})}),document.getElementById("btn-quick-brawl").addEventListener("click",()=>{this.sfx.unlock(),this.isOnlineHost=!1,this.isOnlineClient=!1,this.net.disconnect(),this.startNewMatch(this.makeMatchConfig("solo"))}),document.getElementById("btn-multiplayer").addEventListener("click",()=>{this.sfx.unlock(),this.openMultiLobby()}),document.getElementById("btn-multi-close").addEventListener("click",()=>{this.sfx.unlock(),this.net.disconnect(),this.isOnlineHost=!1,this.isOnlineClient=!1,this.multiOverlay.classList.add("hidden")}),document.getElementById("btn-copy-invite").addEventListener("click",async()=>{const a=this.net.state.roomCode;if(!a)return;const o=document.getElementById("btn-copy-invite"),l=await Jt.createInviteUrl(a.toLowerCase());try{await navigator.clipboard.writeText(l),o.textContent="COPIED!"}catch{o.textContent=`CODE: ${a}`}this.sfx.playCoinChime(),window.setTimeout(()=>{o.textContent="COPY INVITE"},1800)});const t=()=>{const a=document.getElementById("multi-join-input"),o=a.value.trim();o&&(this.sfx.unlock(),a.value="",this.net.connectAndMatchmake(o))};document.getElementById("btn-join-code").addEventListener("click",t),document.getElementById("multi-join-input").addEventListener("keydown",a=>{a.code==="Enter"&&t()}),document.getElementById("btn-multi-start").addEventListener("click",()=>{this.sfx.unlock(),this.net.state.status==="lobby"&&this.net.isHost?this.net.hostStartMatch():(this.net.disconnect(),this.isOnlineHost=!1,this.isOnlineClient=!1,this.multiOverlay.classList.add("hidden"),this.startNewMatch(this.makeMatchConfig("multiplayer"),!0))}),document.getElementById("btn-play-again").addEventListener("click",async()=>{const a=document.getElementById("btn-play-again");if(!a.disabled){a.disabled=!0,this.sfx.unlock(),this.matchesCompleted++;try{if(this.matchesCompleted%2===0){this.sfx.setAdPaused(!0);try{await Jt.commercialBreak()}finally{this.sfx.setAdPaused(!1)}}this.activeMode==="multiplayer"?(this.net.disconnect(),this.isOnlineHost=!1,this.isOnlineClient=!1,this.resultsOverlay.classList.add("hidden"),this.openMultiLobby()):this.startNewMatch(this.makeMatchConfig(this.activeMode))}finally{a.disabled=!1}}}),document.getElementById("btn-results-home").addEventListener("click",()=>{this.sfx.unlock(),this.returnToHome()}),document.getElementById("btn-settings-menu").addEventListener("click",()=>{this.sfx.unlock(),this.returnToHome()}),document.getElementById("btn-double-coins").addEventListener("click",async()=>{const a=this.lastRewardSummary;if(!a||a.doubled)return;const o=document.getElementById("btn-double-coins");o.disabled=!0,this.sfx.setAdPaused(!0);let l=!1;try{l=await Jt.requestRewardedAd()}finally{this.sfx.setAdPaused(!1)}l&&this.lastRewardSummary===a&&!a.doubled?(a.doubled=!0,this.meta.addBonusCoins(a.baseCoins),this.sfx.playCoinChime(),this.renderRewardRibbon(),this.refreshHomeMetaUI(),o.querySelector(".mode-title").textContent="✓ DOUBLED!"):this.lastRewardSummary===a&&(o.disabled=!1)}),document.getElementById("btn-open-quests").addEventListener("click",()=>{this.sfx.unlock(),this.openDrawer("quests")}),document.getElementById("btn-open-style").addEventListener("click",()=>{this.sfx.unlock(),this.openDrawer("arenas")}),document.getElementById("btn-drawer-close").addEventListener("click",()=>{this.drawerOverlay.classList.add("hidden")}),document.querySelectorAll(".drawer-tabs .tab-btn").forEach(a=>{a.addEventListener("click",()=>{this.activeDrawerTab=a.dataset.tab||"quests",this.renderDrawer()})});const e=()=>{this.sfx.unlock();const a=this.sim.phase!=="idle"&&this.sim.phase!=="finished",o=this.isOnlineHost||this.isOnlineClient;a&&(this.input.clearGrab(),this.input.hideCustomCursor(),o||(!this.pausedForSettings&&!this.pausedForTeach&&(this.pauseStartedAt=performance.now()),this.pausedForSettings=!0,Jt.gameplayStop())),document.getElementById("btn-settings-menu").classList.toggle("hidden",!a),this.refreshSettingsUI(),this.settingsOverlay.classList.remove("hidden")},n=()=>{this.settingsOverlay.classList.add("hidden");const a=this.pausedForSettings;this.pausedForSettings=!1,this.shiftTimersAfterPause(),this.lastFrameTime=performance.now(),a&&this.sim.phase!=="idle"&&this.sim.phase!=="finished"&&Jt.gameplayStart()};document.getElementById("home-settings-btn").addEventListener("click",e),document.getElementById("hud-settings-btn").addEventListener("click",e),document.getElementById("btn-settings-close").addEventListener("click",n),document.getElementById("btn-toggle-music").addEventListener("click",()=>{this.sfx.unlock(),this.sfx.setMusicEnabled(!this.sfx.prefs.musicOn),this.refreshSettingsUI()}),document.getElementById("btn-toggle-sfx").addEventListener("click",()=>{this.sfx.unlock();const a=!this.sfx.prefs.sfxOn;this.sfx.setSfxEnabled(a),a&&this.sfx.playChunkyClick(1.1),this.refreshSettingsUI()}),document.querySelectorAll("#music-bars .mq-bar-seg").forEach(a=>{a.addEventListener("click",()=>{this.sfx.unlock();const o=Number(a.dataset.vol);this.sfx.setMusicVolume(o),this.sfx.playChunkyClick(.95+o*.25),this.refreshSettingsUI()})});const i=document.getElementById("music-vol-slider");i.addEventListener("pointerdown",()=>this.sfx.unlock()),i.addEventListener("input",()=>{this.sfx.unlock(),this.sfx.setMusicVolume(Number(i.value)/100),this.refreshSettingsUI()}),document.getElementById("btn-free-coins").addEventListener("click",async()=>{const a=document.getElementById("btn-free-coins");if(a.disabled)return;a.disabled=!0,this.sfx.setAdPaused(!0);let o=!1;try{o=await Jt.requestRewardedAd()}finally{this.sfx.setAdPaused(!1)}if(o){this.meta.addBonusCoins(100),this.sfx.playCoinChime(),this.refreshHomeMetaUI(),this.renderDrawer();const l=a.querySelector("span");l&&(l.textContent="+100 ADDED!"),window.setTimeout(()=>{l&&(l.textContent="WATCH AD FOR +100"),a.disabled=!1},1600)}else a.disabled=!1});const r=a=>{this.pausedForTeach&&(performance.now()-this.teachOpenedAt<220||(a&&a.stopPropagation(),this.pausedForTeach=!1,this.teachOverlayEl.classList.add("hidden"),this.shiftTimersAfterPause(),this.lastFrameTime=performance.now()))};this.teachOverlayEl.addEventListener("pointerdown",r),this.teachOverlayEl.addEventListener("click",r),window.addEventListener("keydown",a=>{if(!this.settingsOverlay.classList.contains("hidden")&&a.code==="Escape"){n();return}this.pausedForTeach&&(a.code==="Space"||a.code==="Enter"||a.code==="Escape")&&r(a)})}getPickerRestSrc(t){return t===2?wt[t].mascotSprites.smug:wt[t].mascotSprites.idle}getPickerWinkSrc(t){return t===2?wt[t].mascotAltSprites?.smug??wt[t].mascotSprites.smug:wt[t].mascotAltSprites?.idle??wt[t].mascotSprites.idle}triggerPickerWink(t){document.querySelectorAll("#brawler-picker .brawler-slot").forEach(n=>{const i=Number(n.dataset.pit),r=n.querySelector("img");r&&(this.pickerWinkDelayTimers[i]!==null&&(window.clearTimeout(this.pickerWinkDelayTimers[i]),this.pickerWinkDelayTimers[i]=null),this.pickerWinkTimers[i]!==null&&(window.clearTimeout(this.pickerWinkTimers[i]),this.pickerWinkTimers[i]=null),n.classList.remove("winking"),r.src=this.getPickerRestSrc(i),i===t&&(this.pickerWinkDelayTimers[i]=window.setTimeout(()=>{this.pickerWinkDelayTimers[i]=null,r.src=this.getPickerWinkSrc(i),n.offsetWidth,n.classList.add("winking"),this.pickerWinkTimers[i]=window.setTimeout(()=>{r.src=this.getPickerRestSrc(i),n.classList.remove("winking"),this.pickerWinkTimers[i]=null},420)},500)))})}refreshSettingsUI(){const{musicOn:t,sfxOn:e,musicVolume:n}=this.sfx.prefs,i=document.getElementById("btn-toggle-music");i.classList.toggle("on",t),i.setAttribute("aria-checked",String(t));const r=document.getElementById("btn-toggle-sfx");r.classList.toggle("on",e),r.setAttribute("aria-checked",String(e));const a=t?n:0,o=Math.round(a*100);document.getElementById("music-vol-label").textContent=`${o}%`;const l=document.getElementById("music-vol-slider");l&&(l.value=String(o),l.classList.toggle("muted",a<=0));const c=[.01,.26,.51,.76];document.querySelectorAll("#music-bars .mq-bar-seg").forEach((h,u)=>{h.classList.toggle("lit",a>=c[u])})}refreshHomeMetaUI(){const t=this.meta.profile,{tier:e,progressRatio:n}=zr(t.trophies),i=document.querySelector("#rank-icon path");i&&i.setAttribute("fill",e.color);const r=document.getElementById("rank-name");r.textContent=e.name,r.style.color=e.color,document.getElementById("rank-trophies").textContent=String(t.trophies),document.getElementById("rank-fill").style.width=`${Math.round(n*100)}%`,document.getElementById("home-coins").textContent=String(t.coins),document.getElementById("drawer-coins").textContent=String(t.coins);const a=this.meta.countClaimableQuests(),o=document.getElementById("quest-notif");o.textContent=String(a),o.classList.toggle("hidden",a===0)}updateMetaBarVisibility(){if(this.sim.phase!=="idle"&&this.sim.phase!=="finished"){this.metaTopBarEl.classList.add("hidden");return}this.metaTopBarEl.classList.remove("hidden");const e=!this.resultsOverlay.classList.contains("hidden"),n=e||this.meta.profile.gamesPlayed>0||this.hasEnteredMatch;document.getElementById("home-rank-pill").classList.toggle("hidden",!n),document.getElementById("home-coin-pill").classList.toggle("hidden",!n),document.getElementById("btn-open-quests").classList.toggle("hidden",!n),document.getElementById("btn-open-style").classList.toggle("hidden",!n),document.getElementById("home-settings-btn").classList.toggle("hidden",e)}openDrawer(t){this.activeDrawerTab=t,this.drawerOverlay.classList.remove("hidden"),this.renderDrawer()}renderDrawer(){document.getElementById("drawer-coins").textContent=String(this.meta.profile.coins),document.querySelectorAll(".drawer-tabs .tab-btn").forEach(e=>{e.classList.toggle("active",e.dataset.tab===this.activeDrawerTab)});const t=document.getElementById("drawer-body");if(this.activeDrawerTab==="quests"){t.innerHTML=this.meta.profile.quests.map(e=>{const n=Math.min(100,Math.round(e.progress/e.target*100)),i=e.progress>=e.target;return`
            <div class="quest-row">
              <div class="quest-info">
                <div class="quest-title">${e.label}</div>
                <div class="quest-bar"><div class="quest-fill" style="width:${n}%"></div></div>
                <div class="quest-prog">${e.progress} / ${e.target}</div>
              </div>
              <button class="claim-btn ${i?"ready":"pending"}" data-claim="${e.id}" ${i?"":"disabled"}>
                ${i?`CLAIM +${e.reward} 🪙`:`+${e.reward} 🪙`}
              </button>
            </div>`}).join(""),t.querySelectorAll("[data-claim]").forEach(e=>{e.addEventListener("click",()=>{this.meta.claimQuest(e.dataset.claim)>0&&(this.sfx.playCoinChime(),this.refreshHomeMetaUI(),this.renderDrawer())})});return}if(this.activeDrawerTab==="arenas"){t.innerHTML=`<div class="shop-grid">${Hs.map(e=>{const n=this.meta.profile.unlockedArenas.includes(e.id),i=this.meta.profile.selectedArena===e.id;return`
          <button class="shop-card${i?" equipped":""}" data-arena="${e.id}">
            <div class="shop-swatch" style="background:${e.previewGrad}"></div>
            <div class="shop-name">${e.name}</div>
            <div class="shop-status">${i?"✓ EQUIPPED":n?"TAP TO EQUIP":`UNLOCK • ${e.cost} 🪙`}</div>
          </button>`}).join("")}</div>`,t.querySelectorAll("[data-arena]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.arena;this.meta.selectOrBuyArena(n)&&(this.arena.setArenaTheme(n),this.sfx.playCoinChime(),this.refreshHomeMetaUI(),this.renderDrawer())})});return}t.innerHTML=`<div class="shop-grid">${Rl.map(e=>{const n=this.meta.profile.unlockedBallStyles.includes(e.id),i=this.meta.profile.selectedBallStyle===e.id,r=e.id==="plastic"?"":` ${e.id}`;return`
        <button class="shop-card${i?" equipped":""}" data-ballstyle="${e.id}">
          <div class="ball-swatch-row">
            <span class="orb-preview${r}" style="--orb-c:#f02438"></span>
            <span class="orb-preview${r}" style="--orb-c:#ffe814"></span>
            <span class="orb-preview${r}" style="--orb-c:#72e014"></span>
            <span class="orb-preview${r}" style="--orb-c:#00b4ff"></span>
          </div>
          <div class="shop-name">${e.name}</div>
          <div class="quest-prog">${e.desc}</div>
          <div class="shop-status">${i?"✓ EQUIPPED":n?"TAP TO EQUIP":`UNLOCK • ${e.cost} 🪙`}</div>
        </button>`}).join("")}</div>`,t.querySelectorAll("[data-ballstyle]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.ballstyle;this.meta.selectOrBuyBallStyle(n)&&(this.arena.setBallStyle(n),this.sfx.playCoinChime(),this.refreshHomeMetaUI(),this.renderDrawer())})})}shiftTimersAfterPause(){if(this.pausedForTeach||this.pausedForSettings||this.pauseStartedAt===null)return;const t=Math.max(0,performance.now()-this.pauseStartedAt);this.pauseStartedAt=null,this.hubOverrideUntil>0&&(this.hubOverrideUntil+=t);for(let e=0;e<4;e++)this.pitMoodOverrides[e].until>0&&(this.pitMoodOverrides[e].until+=t),this.pitEyeNextAt[e]>0&&(this.pitEyeNextAt[e]+=t),this.pitEyeEndAt[e]>0&&(this.pitEyeEndAt[e]+=t)}clearTransientUI(){this.burstTimeout!==null&&(window.clearTimeout(this.burstTimeout),this.burstTimeout=null),this.centerBurstEl.classList.add("hidden"),this.hubPopTimer!==null&&(window.clearTimeout(this.hubPopTimer),this.hubPopTimer=null),this.multPopTimer!==null&&(window.clearTimeout(this.multPopTimer),this.multPopTimer=null);for(let t=0;t<4;t++)this.boingTimers[t]!==null&&(window.clearTimeout(this.boingTimers[t]),this.boingTimers[t]=null),this.pickerWinkDelayTimers[t]!==null&&(window.clearTimeout(this.pickerWinkDelayTimers[t]),this.pickerWinkDelayTimers[t]=null),this.pickerWinkTimers[t]!==null&&(window.clearTimeout(this.pickerWinkTimers[t]),this.pickerWinkTimers[t]=null),this.pitBadgeEls[t]?.classList.remove("boing");document.querySelectorAll("#brawler-picker .brawler-slot").forEach(t=>{const e=Number(t.dataset.pit);t.classList.remove("winking");const n=t.querySelector("img");n&&(n.src=this.getPickerRestSrc(e))}),this.popupLayer.innerHTML="",this.firstFlickLayer.classList.add("hidden"),this.arena.clearEffects()}openMultiLobby(t){this.multiOverlay.classList.remove("hidden"),this.net.connectAndMatchmake(t)}renderMultiLobby(t){const e=document.getElementById("multi-status"),n=document.getElementById("multi-room-code"),i=document.getElementById("multi-code-bar"),r=document.getElementById("btn-multi-start");if(t.status==="connecting")e.textContent="CONNECTING TO POKI ROOM...",n.textContent=t.roomCode||"----",i.classList.remove("hidden"),r.classList.add("hidden");else if(t.status==="lobby"){const a=t.seats.filter(o=>o!==null).length;e.textContent=t.isHost?`${a}/4 PLAYERS · AUTO-START IN ${t.countdown}s`:`${a}/4 PLAYERS · WAITING FOR HOST (${t.countdown}s)`,n.textContent=t.roomCode||"----",i.classList.remove("hidden"),r.classList.toggle("hidden",!t.isHost),r.querySelector(".mode-title").textContent="START NOW"}else t.status==="error"&&(e.textContent=t.errorMsg?`${t.errorMsg.toUpperCase()} — PLAY VS BOTS`:"OFFLINE — PLAY VS BOTS",i.classList.add("hidden"),r.classList.remove("hidden"),r.querySelector(".mode-title").textContent="PLAY VS BOTS");document.querySelectorAll("#multi-seats-grid .multi-seat").forEach(a=>{const o=Number(a.dataset.seat),l=t.seats[o],c=l!==null&&l===t.myPeerId,h=l!==null&&!c;a.classList.toggle("is-you",c),a.classList.toggle("is-human",h);const u=a.querySelector(".seat-tag");u&&(u.textContent=c?"YOU":h?"PLAYER":"BOT")})}returnToHome(){Jt.gameplayStop(),this.net.disconnect(),this.isOnlineHost=!1,this.isOnlineClient=!1,this.clearTransientUI(),this.multiOverlay.classList.add("hidden"),this.drawerOverlay.classList.add("hidden"),this.settingsOverlay.classList.add("hidden"),this.resultsOverlay.classList.add("hidden"),this.hudEl.classList.add("hidden"),this.pitHudLayer.classList.add("hidden"),this.centerHubEl.classList.add("hidden"),this.teachOverlayEl.classList.add("hidden"),this.pausedForTeach=!1,this.pausedForSettings=!1,this.pauseStartedAt=null,this.lastRewardSummary=null,this.input.clearGrab(),this.mascotFx.clear(),this.sim.phase="idle",this.sim.awaitingFirstFlick=!1,this.sim.diagonalsOpen=!1,this.sim.ffaWarningSeconds=0,this.sim.events=[];for(const t of this.sim.players)t.rimFlash=0,t.rimRecoil=0;this.sfx.setBgmMode("menu"),this.spawnTitleShowcaseBalls(),this.refreshHomeMetaUI(),this.startOverlay.classList.remove("hidden"),this.updateMetaBarVisibility()}makeMatchConfig(t){if(t==="daily"){const r=Vc();return{seed:Gc(`BISH_BASH_BOOM_${r}`),isDaily:!0,dailyDateStr:r,humanPitId:2,mode:t,twist:In[0]}}const e=t==="solo"?2:Math.floor(Math.random()*4),n=Math.floor(Math.random()*4294967295),i=t==="multiplayer"?In[1+Math.floor(Math.random()*(In.length-1))]:In[0];return{seed:n,isDaily:!1,humanPitId:e,mode:t,twist:i}}startNewMatch(t,e=!1){this.hasEnteredMatch=!0,this.activeMode=t.mode,this.startOverlay.classList.add("hidden"),this.multiOverlay.classList.add("hidden"),this.drawerOverlay.classList.add("hidden"),this.resultsOverlay.classList.add("hidden"),this.metaTopBarEl.classList.add("hidden"),this.hudEl.classList.remove("hidden"),this.pitHudLayer.classList.remove("hidden"),this.centerHubEl.classList.remove("hidden"),this.clearTransientUI(),this.lastMult=1,this.hitstopTimer=0,this.hubOverrideUntil=0,this.pausedForTeach=!1,this.pausedForSettings=!1,this.pauseStartedAt=null,this.lastRewardSummary=null,this.settingsOverlay.classList.add("hidden"),this.teachOverlayEl.classList.add("hidden"),this.mascotFx.clear();const n=performance.now();for(let i=0;i<4;i++){this.pitMoodOverrides[i]={mood:"idle",until:0},this.pitCurrentMood[i]="idle",this.pitCurrentSrc[i]=wt[i].mascotSprites.idle,this.pitEyeEndAt[i]=0,this.pitEyeNextAt[i]=n+1800+i*750+Math.random()*900;const r=this.pitBadgeEls[i];if(r){r.classList.toggle("is-human",i===t.humanPitId);const a=r.querySelector(".pit-mascot");a&&(a.src=wt[i].mascotSprites.idle),r.classList.remove("mood-panic","mood-smug","mood-soot","mood-cheer","danger")}}this.input.clearGrab(),this.bots.reset(),this.sim.startMatch(t,!e&&!this.seenFirstFlick),this.sfx.setBgmMode("play"),Jt.gameplayStart()}fireCenterBurst(t,e="#ffe033",n={}){this.burstTimeout!==null&&window.clearTimeout(this.burstTimeout),this.centerBurstEl.className="center-burst hidden",this.centerBurstEl.offsetWidth,this.centerBurstEl.textContent=t,this.centerBurstEl.style.color=e,this.centerBurstEl.className=`center-burst${n.isNum?" countdown-num":""}${n.hold?" hold":""}`;const i=n.durationMs??(n.hold?1750:560);this.burstTimeout=window.setTimeout(()=>{this.centerBurstEl.classList.add("hidden")},i)}flashCenterHub(t,e,n="#ffe033",i=1100){this.hubIconEl.textContent=t,this.hubTextEl.textContent=e,this.hubTextEl.style.color=n,this.hubOverrideUntil=performance.now()+i,this.centerHubEl.classList.remove("pop"),this.centerHubEl.offsetWidth,this.centerHubEl.classList.add("pop"),this.hubPopTimer!==null&&window.clearTimeout(this.hubPopTimer),this.hubPopTimer=window.setTimeout(()=>{this.centerHubEl.classList.remove("pop"),this.hubPopTimer=null},220)}bounceMascot(t){const e=this.pitBadgeEls[t];e&&(e.classList.add("boing"),this.boingTimers[t]!==null&&window.clearTimeout(this.boingTimers[t]),this.boingTimers[t]=window.setTimeout(()=>{e.classList.remove("boing"),this.boingTimers[t]=null},180))}setMascotMoodOverride(t,e,n){const i=performance.now(),r=this.pitMoodOverrides[t];r.mood==="soot"&&i<r.until&&e!=="soot"||(this.pitMoodOverrides[t]={mood:e,until:i+n})}spawnScorePopup(t,e,n,i,r,a=!1){const o=this.arena.projectWorldToScreen(t,1,e),l=document.createElement("div");l.className=`score-popup${a?" big":""}`,l.style.left=`${o.x}px`,l.style.top=`${o.y}px`,l.style.color=i,l.innerHTML=`<div class="pop-main">${n}</div>${r?`<div class="pop-sub">${r}</div>`:""}`,this.popupLayer.appendChild(l),window.setTimeout(()=>l.remove(),920)}handleEvents(t){const e=this.sim.humanPitId;for(const n of t)switch(n.type){case"intro_step":n.step==="boingers"?(this.fireCenterBurst("BISH!","#00c8ff",{durationMs:540}),this.flashCenterHub("⚡",this.sim.config.twist.label,"#ffe033",900),this.sfx.playChunkyClick(.95)):n.step==="balls"?(this.fireCenterBurst("BASH!","#ffe033",{durationMs:540}),this.sfx.playChunkyClick(1.1)):(this.fireCenterBurst("BOOM!","#72e014",{durationMs:680}),this.flashCenterHub("🔥","GO!","#72e014",750),this.sfx.playBannerStinger("brawl"),this.arena.triggerShake(.38));break;case"times_up":Jt.gameplayStop(),this.sfx.setBgmMode("menu"),this.input.clearGrab(),this.fireCenterBurst("TIME'S UP!","#ff3b4e",{hold:!0,durationMs:1750}),this.flashCenterHub("🏁","TIME'S UP!","#ff3b4e",1750),this.sfx.playTimesUp(),this.arena.triggerShake(.45);break;case"phase_change":n.phase==="ffa1"?(this.flashCenterHub("⚡","FREE FOR ALL!","#ffe033",1400),this.sfx.playBannerStinger("ffa"),this.arena.triggerShake(.35),this.seenFfaTeach||(this.seenFfaTeach=!0,Jt.writeStorage(Tl,"1"),this.fireCenterBurst("DIAGONALS OPEN!","#ffe033",{durationMs:1100}))):n.phase==="frenzy"?(this.sfx.setBgmMode("frenzy"),this.flashCenterHub("🔥","FINAL FRENZY!","#ffae26",1400),this.sfx.playBannerStinger("ffa"),this.arena.triggerShake(.4)):n.phase==="pressure"&&this.flashCenterHub("💣","BOMB DROP!","#ff7b29",1200);break;case"countdown_tick":this.sfx.playBannerStinger("countdown"),n.reason==="ffa"?this.flashCenterHub("⚡",`OPEN IN ${n.seconds}`,"#ffe033",850):this.flashCenterHub("⏱",`${n.seconds}!`,"#ff4759",800);break;case"ball_drop":n.kind==="bomb"&&this.flashCenterHub("💣","BOMB DROP!","#ff6a2b",950);break;case"ball_bounce":this.sim.phase!=="idle"&&this.sim.phase!=="finished"&&(this.sfx.playPlasticClack(n.intensity),n.intensity>.35&&this.arena.spawnRipple(n.worldX,n.worldZ,wt[n.pitId].rimHex,!1));break;case"rim_hit":this.sim.phase!=="idle"&&this.sim.phase!=="finished"&&this.arena.spawnBurst(n.worldX,n.worldZ,n.hex,4,!1);break;case"ball_launch":this.bounceMascot(n.fromPit),(n.kind==="bomb"||this.sim.players[n.fromPit].multiplier>=4)&&this.setMascotMoodOverride(n.fromPit,"smug",1400),n.fromPit===e&&this.sfx.playBoing(n.isDiagonal,n.kind==="bomb");break;case"ball_pop":this.arena.spawnBurst(n.worldX,n.worldZ,n.hex,16,!1),this.arena.spawnRipple(n.worldX,n.worldZ,n.hex,!1),this.sfx.playScorePop(this.sim.players[e].streak,!1);break;case"bomb_explode":this.hitstopTimer=.04,this.setMascotMoodOverride(n.pitId,"soot",3200),this.arena.spawnBurst(n.worldX,n.worldZ,"#ff6a00",28,!0),this.arena.spawnRipple(n.worldX,n.worldZ,"#ff5500",!0),this.arena.triggerShake(.85),this.sfx.playExplosion();break;case"overflow":this.setMascotMoodOverride(n.pitId,"panic",1600),this.arena.triggerShake(.45),this.sfx.playExplosion();break;case"clean_sweep":this.hitstopTimer=.035,this.setMascotMoodOverride(n.pitId,"cheer",1800),this.arena.spawnBurst(n.worldX,n.worldZ,"#7cffb2",26,!0),this.arena.spawnRipple(n.worldX,n.worldZ,"#7cffb2",!0),this.sfx.playScorePop(10,!0),n.pitId===e&&Jt.happytime();break;case"score_popup":this.spawnScorePopup(n.worldX,n.worldZ,n.text,n.colour,n.subtext,n.big);break;case"match_end":this.showResults(n.rankings);break}}syncHudPositions(){const t=this.arena.getCenterHubScreenAnchor();this.centerHubEl.style.left=`${t.x}px`,this.centerHubEl.style.top=`${t.y}px`;for(let e=0;e<4;e++){const n=this.arena.getPitScreenAnchor(e),i=this.pitBadgeEls[e];i.style.left=`${n.x}px`,i.style.top=`${n.y}px`}}updateHUD(){const t=Math.ceil(this.sim.getTimeRemaining());this.timerTextEl.textContent=String(t),this.timerRingEl.classList.toggle("urgent",t<=10&&this.sim.isPlayable()),this.timerRingEl.classList.toggle("ffa",this.sim.diagonalsOpen),this.syncHudPositions(),performance.now()>this.hubOverrideUntil&&this.sim.isPlayable()&&(this.sim.diagonalsOpen?(this.hubIconEl.textContent=this.sim.phase==="frenzy"?"🔥":"⚡",this.hubTextEl.textContent=this.sim.phase==="frenzy"?"FRENZY!":"ALL OPEN",this.hubTextEl.style.color="#ffe033"):(this.hubIconEl.textContent="🔒",this.hubTextEl.textContent="LOCKED",this.hubTextEl.style.color="#a6bcf0"));const e=this.sim.players[this.sim.humanPitId];this.streakCountEl.textContent=`${e.streak} STREAK`,this.multBadgeEl.textContent=`×${e.multiplier}`,this.streakCardEl.classList.toggle("hot",e.multiplier>=3&&e.multiplier<5),this.streakCardEl.classList.toggle("blazing",e.multiplier>=5),e.multiplier>this.lastMult&&(this.multBadgeEl.classList.add("pop"),this.multPopTimer!==null&&window.clearTimeout(this.multPopTimer),this.multPopTimer=window.setTimeout(()=>{this.multBadgeEl.classList.remove("pop"),this.multPopTimer=null},180)),this.lastMult=e.multiplier;const n=Lc(e.streak);this.streakFillEl.style.width=`${Math.round(n.ratio*100)}%`;const i=performance.now();for(let r=0;r<4;r++){const a=r,o=this.pitBadgeEls[r],l=this.sim.players[a],c=this.sim.getPitLoadCount(a),h=this.sim.balls.some(E=>E.pitId===a&&E.state!=="flying"&&E.kind==="bomb"),u=c>=zs-3;let d="idle";const f=this.pitMoodOverrides[r];i<f.until?d=f.mood:h||u?d="panic":l.multiplier>=4&&(d="smug"),o.classList.toggle("danger",u&&d==="panic"),d==="panic"&&this.pitCurrentMood[r]!=="panic"&&(this.pitEyeNextAt[r]=Math.min(this.pitEyeNextAt[r],i+320));const g=a===2&&d==="idle"?void 0:wt[a].mascotAltSprites?.[d];let _=!1;if(g){if(i>=this.pitEyeNextAt[r]){const E=d==="panic"?220:280,b=d==="panic"?650+Math.random()*550:2400+Math.random()*2400;this.pitEyeEndAt[r]=i+E,this.pitEyeNextAt[r]=this.pitEyeEndAt[r]+b}_=i<this.pitEyeEndAt[r]}const m=_&&g?g:wt[a].mascotSprites[d];if(d!==this.pitCurrentMood[r]||m!==this.pitCurrentSrc[r]){this.pitCurrentMood[r]=d,this.pitCurrentSrc[r]=m;const E=o.querySelector(".pit-mascot");E.src=m,o.classList.toggle("mood-panic",d==="panic"),o.classList.toggle("mood-smug",d==="smug"),o.classList.toggle("mood-soot",d==="soot"),o.classList.toggle("mood-cheer",d==="cheer")}const p=o.querySelector("[data-score]");p.textContent=String(l.score)}}renderRewardRibbon(){const t=this.lastRewardSummary,e=document.getElementById("reward-ribbon");if(!t){e.innerHTML="";return}const n=t.doubled?t.baseCoins*2:t.baseCoins,i=t.trophyDelta>=0?`+${t.trophyDelta}`:`${t.trophyDelta}`,r='<svg class="chip-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v5a6 6 0 0 1-12 0V4z" fill="#ffe033" stroke="#09122e" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 15v4M8 19h8" fill="none" stroke="#ffe033" stroke-width="2.2" stroke-linecap="round"/></svg>';e.innerHTML=`
      <span class="reward-chip"><img class="coin-img small" src="./coin.webp" alt="" /><span>+${n}</span></span>
      <span class="reward-chip">${r}<span>${i}</span></span>
      ${t.rankUpTo?`<span class="reward-chip rankup">RANK UP: ${t.rankUpTo.name}!</span>`:""}
    `}showResults(t){this.input.clearGrab(),this.mascotFx.clear(),this.centerHubEl.classList.add("hidden");const e=this.sim.humanPitId,n=t.map(u=>{const d=u.pitId===e,f=wt[u.pitId];return{...u,isHuman:d,name:d?"YOU":f.name==="YOU"?"PLAYER":f.name}}),i=n.find(u=>u.isHuman)??n[0],r=document.getElementById("results-headline"),a=document.getElementById("podium-pillars");if(i.rank===1?(r.textContent="BISH BASH CHAMPION!",r.style.color="#ffe033",this.sfx.playCoinChime(),Jt.happytime()):i.rank===2?(r.textContent="2ND PLACE!",r.style.color="#e6f0ff"):(r.textContent=`#${i.rank} — REMATCH!`,r.style.color="#ff7b6b"),this.lastRewardSummary=this.meta.recordMatchResult({rank:i.rank,finalScore:i.finalScore,matches:i.correctDeliveries??0,bombEscapes:i.bombEscapes??0,maxStreak:i.maxStreak??0,cleanSweeps:i.cleanSweeps??0}),this.sim.config.isDaily&&this.sim.config.dailyDateStr){const u=`bbb_daily_${this.sim.config.dailyDateStr}`,d=Number(Jt.readStorage(u)||"0");i.finalScore>d&&Jt.writeStorage(u,String(i.finalScore))}const o=document.getElementById("btn-double-coins");o.disabled=!1;const l='<svg class="btn-play-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="#ffffff" stroke="#09122e" stroke-width="2.4"/><polygon points="10,8.5 16.5,12 10,15.5" fill="#09122e"/></svg>';o.querySelector(".mode-title").innerHTML=`${l}<span>2× COINS (+${this.lastRewardSummary.baseCoins})</span>`,this.renderRewardRibbon(),this.refreshHomeMetaUI();const c=[n[1],n[0],n[2],n[3]].filter(Boolean),h=["1ST","2ND","3RD","4TH"];a.innerHTML=c.map(u=>{const d=wt[u.pitId],f=u.rank===1?"cheer":u.rank===2?"smug":u.rank===3?"idle":"soot";return`
        <div class="pillar-col rank-${u.rank} mood-${f}" data-podium-mood="${f}" data-podium-id="podium-${u.pitId}" style="--p-color:${u.hex}">
          <div class="pit-mascot-wrap">
            <img class="pillar-mascot" src="${d.mascotSprites[f]}" alt="${u.name}" />
          </div>
          <div class="pillar-block">
            <div class="pillar-medal rank-badge-${u.rank}">${h[u.rank-1]}</div>
            <div class="pillar-name">${u.name}</div>
            <div class="pillar-score">${u.finalScore}</div>
            <div class="pillar-pen">${u.ballPenalty>0?`−${u.ballPenalty} left`:"Clean!"}</div>
          </div>
        </div>`}).join(""),this.resultsOverlay.classList.remove("hidden"),this.updateMetaBarVisibility()}checkFirstBombInHumanPit(){if(this.seenBombTeach||!this.sim.isPlayable())return;const t=this.sim.humanPitId,e=this.sim.balls.find(i=>i.kind==="bomb"&&i.pitId===t&&(i.state==="in_pit"||i.state==="dropping"&&i.y<=2.4));if(!e)return;this.seenBombTeach=!0,Jt.writeStorage(El,"1");const n=wt[t];this.spawnScorePopup(n.x+e.lx,n.z+e.lz-.9,"FLICK BOMB!","#ff4759","TAP OR FLICK OUT!",!0),this.flashCenterHub("!","HOT POTATO!","#ff4759",1400)}collectMascotFxAnchors(){const t=[];if(!this.resultsOverlay.classList.contains("hidden"))return this.resultsOverlay.querySelectorAll("[data-podium-mood]").forEach(n=>{const i=n.querySelector(".pillar-mascot");if(!i)return;const r=i.getBoundingClientRect();r.width<=0||t.push({id:n.dataset.podiumId||"podium",x:r.left+r.width*.5,y:r.top+r.height*.5,radius:(i.offsetHeight||r.height)*.5,mood:n.dataset.podiumMood||"idle"})}),t;if(this.sim.phase!=="idle"&&!this.pitHudLayer.classList.contains("hidden"))for(let e=0;e<4;e++){const n=this.pitBadgeEls[e]?.querySelector(".pit-mascot");if(!n)continue;const i=n.getBoundingClientRect();i.width<=0||t.push({id:`pit-${e}`,x:i.left+i.width*.5,y:i.top+i.height*.5,radius:(n.offsetHeight||i.height)*.5,mood:this.pitCurrentMood[e]})}return t}updateOnboardingCue(){if(this.sim.phase==="idle"||this.sim.phase==="finished"){this.firstFlickLayer.classList.add("hidden");return}const t=this.sim.humanPitId,e=wt[t];if(this.sim.awaitingFirstFlick&&!this.pausedForSettings&&!this.pausedForTeach){const n=this.sim.balls.find(i=>i.pitId===t&&i.state==="in_pit"&&i.targetPit!==null);if(n&&n.targetPit!==null){const i=wt[n.targetPit],r=this.arena.projectWorldToScreen(e.x,.7,e.z),a=this.arena.projectWorldToScreen(i.x,.7,i.z),o=a.x-r.x,l=a.y-r.y,c=Math.hypot(o,l)||1,h=o/c,u=l/c,d=r.x+h*44,f=r.y+u*44,g=a.x-h*18,_=a.y-u*18;this.firstFlickLine.setAttribute("x1",String(d)),this.firstFlickLine.setAttribute("y1",String(f)),this.firstFlickLine.setAttribute("x2",String(g)),this.firstFlickLine.setAttribute("y2",String(_)),this.firstFlickLine.setAttribute("stroke",i.hex);const m=performance.now()%1350/1350,p=m<.7?m/.7:1,E=1-Math.pow(1-p,2),b=r.x+(g-r.x)*E,M=r.y+(_-r.y)*E;this.firstFlickHand.style.left=`${b}px`,this.firstFlickHand.style.top=`${M}px`,this.firstFlickHand.style.opacity=m>.85?String((1-m)/.15):"1",this.firstFlickLayer.classList.remove("hidden")}else this.firstFlickLayer.classList.add("hidden")}else!this.seenFirstFlick&&this.sim.phase==="intro_boingers"&&(this.seenFirstFlick=!0,Jt.writeStorage(Al,"1")),this.firstFlickLayer.classList.add("hidden")}loop=t=>{const e=Math.max(0,Math.min(.05,(t-this.lastFrameTime)/1e3));if(this.lastFrameTime=t,this.hitstopTimer>0){this.hitstopTimer=Math.max(0,this.hitstopTimer-e),this.arena.sync(this.sim,0),this.mascotFx.updateAndDraw(this.collectMascotFxAnchors(),0),requestAnimationFrame(this.loop);return}const n=this.pausedForTeach||this.pausedForSettings;if(!n){if(this.isOnlineClient){this.sim.stepClientVisuals(e);const i=this.sim.drainEvents();i.length>0&&this.handleEvents(i)}else{this.sim.step(e);const i=Math.min(1,this.meta.profile.trophies/1200),r=this.isOnlineHost?this.net.getHumanSeatSet():void 0;this.bots.update(this.sim,e,i,r);const a=this.sim.drainEvents();this.handleEvents(a),this.isOnlineHost&&(this.net.broadcastEvents(a),this.sim.phase!=="finished"&&this.sim.phase!=="idle"&&t-this.lastNetSnapAt>=50&&(this.lastNetSnapAt=t,this.net.broadcastSnapshot(this.sim.buildNetworkSnapshot())))}this.input.validateGrab(),this.checkFirstBombInHumanPit(),this.updateOnboardingCue()}this.arena.sync(this.sim,n?0:e),!n&&this.sim.phase!=="idle"&&this.sim.phase!=="finished"&&this.updateHUD(),this.mascotFx.updateAndDraw(this.collectMascotFxAnchors(),n?0:e),requestAnimationFrame(this.loop)}}new t0;
