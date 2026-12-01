import '@fontsource/luckiest-guy/latin-400.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-800.css';
import '@fontsource/outfit/latin-900.css';
import { SoundFX } from './audio/sfx';
import { analyticsEvent, analyticsInit } from './game/analytics';
import { BotController } from './game/bots';
import {
  BALL_RADIUS,
  MAX_PIT_CAPACITY,
  nextMultiplierProgress,
  PITS,
  ROUND_TWISTS,
} from './game/constants';
import {
  ARENA_THEMES,
  BALL_STYLES,
  getLeagueForTrophies,
  MetaManager,
  type RoundRewardSummary,
} from './game/meta';
import { MultiplayerClient, type LobbyState } from './game/net';
import { getTodayDateString, hashStringToSeed } from './game/rng';
import { sdk } from './game/sdk';
import { BrawlSimulation } from './game/simulation';
import type { GameEvent, MascotMood, MatchConfig, PitId, PlayerRanking } from './game/types';
import { BrawlInput } from './render/input';
import { MascotFXCanvas, type MascotAnchor } from './render/mascotFx';
import { ArenaScene } from './render/scene';

const TEACH_BOMB_KEY = 'bbb_teach_bomb_v1';
const TEACH_FFA_KEY = 'bbb_teach_ffa_v1';
const TEACH_FLICK_KEY = 'bbb_teach_flick_v1';

class BishBashBoomApp {
  private arena: ArenaScene;
  private sim: BrawlSimulation;
  private bots = new BotController();
  private sfx = new SoundFX();
  private meta = new MetaManager();
  private input: BrawlInput;
  private mascotFx: MascotFXCanvas;

  // DOM elements
  private hudEl = document.getElementById('hud')!;
  private timerRingEl = document.getElementById('timer-ring')!;
  private timerTextEl = document.getElementById('timer-text')!;
  private streakCardEl = document.getElementById('streak-card')!;
  private streakCountEl = document.getElementById('streak-count')!;
  private multBadgeEl = document.getElementById('mult-badge')!;
  private streakFillEl = document.getElementById('streak-fill')!;
  private pitHudLayer = document.getElementById('pit-hud-layer')!;
  private popupLayer = document.getElementById('popup-layer')!;
  private centerHubEl = document.getElementById('center-hub-msg')!;
  private hubIconEl = document.getElementById('hub-icon')!;
  private hubTextEl = document.getElementById('hub-text')!;
  private centerBurstEl = document.getElementById('center-burst')!;
  private teachOverlayEl = document.getElementById('teach-overlay')!;
  private startOverlay = document.getElementById('start-overlay')!;
  private metaTopBarEl = document.getElementById('meta-top-bar')!;
  private multiOverlay = document.getElementById('multi-overlay')!;
  private drawerOverlay = document.getElementById('drawer-overlay')!;
  private settingsOverlay = document.getElementById('settings-overlay')!;
  private resultsOverlay = document.getElementById('results-overlay')!;
  private firstFlickLayer = document.getElementById('first-flick-layer')!;
  private firstFlickLine = document.getElementById('first-flick-line') as unknown as SVGLineElement;
  private firstFlickHand = document.getElementById('first-flick-hand')!;
  private hasEnteredMatch = false;
  private net!: MultiplayerClient;
  private isOnlineHost = false;
  private isOnlineClient = false;
  private lastNetSnapAt = 0;

  private pitBadgeEls: HTMLElement[] = [];
  private pitMoodOverrides: { mood: MascotMood; until: number }[] = [
    { mood: 'idle', until: 0 },
    { mood: 'idle', until: 0 },
    { mood: 'idle', until: 0 },
    { mood: 'idle', until: 0 },
  ];
  private pitCurrentMood: MascotMood[] = ['idle', 'idle', 'idle', 'idle'];
  private pitCurrentSrc: string[] = ['', '', '', ''];
  private pitEyeNextAt: number[] = [2200, 3100, 2700, 3800];
  private pitEyeEndAt: number[] = [0, 0, 0, 0];

  private hubOverrideUntil = 0;
  private burstTimeout: number | null = null;
  private hubPopTimer: number | null = null;
  private multPopTimer: number | null = null;
  private boingTimers: (number | null)[] = [null, null, null, null];
  private pickerWinkTimers: (number | null)[] = [null, null, null, null];
  private pickerWinkDelayTimers: (number | null)[] = [null, null, null, null];
  private pausedForTeach = false;
  private pausedForSettings = false;
  private pausedForNetwork = false;
  private pauseStartedAt: number | null = null;
  private teachOpenedAt = 0;
  private seenBombTeach = sdk.readStorage(TEACH_BOMB_KEY) === '1';
  private seenFfaTeach = sdk.readStorage(TEACH_FFA_KEY) === '1';
  private seenFirstFlick = sdk.readStorage(TEACH_FLICK_KEY) === '1';
  private lastMult = 1;
  private lastFrameTime = performance.now();
  private cachedPitMascotRects: ({ x: number; y: number; radius: number } | null)[] = [null, null, null, null];

  private activeMode: MatchConfig['mode'] = 'solo';
  private activeDrawerTab: 'quests' | 'arenas' | 'balls' = 'quests';
  private lastRewardSummary: RoundRewardSummary | null = null;

  constructor() {
    analyticsInit();
    const canvasWrap = document.getElementById('canvas-wrap')!;
    this.arena = new ArenaScene(canvasWrap);
    this.arena.setArenaTheme(this.meta.profile.selectedArena);
    this.arena.setBallStyle(this.meta.profile.selectedBallStyle);

    const initialConfig = this.makeMatchConfig('solo');
    this.sim = new BrawlSimulation(initialConfig);
    this.net = new MultiplayerClient({
      onLobbyChange: (st) => {
        this.renderMultiLobby(st);
        sdk.updateRoom(st.roomCode, st.status === 'lobby');
      },
      onReturnToLobby: () => this.returnToGroupLobby(),
      onHostPause: (paused, reason) => this.setNetworkPause(paused, reason),
      onMatchStart: (seed, twistIndex, mySeat, _seats, isHost) => {
        this.isOnlineHost = isHost;
        this.isOnlineClient = !isHost;
        this.multiOverlay.classList.add('hidden');
        const twist = ROUND_TWISTS[twistIndex % ROUND_TWISTS.length] ?? ROUND_TWISTS[1];
        this.startNewMatch(
          {
            seed,
            isDaily: false,
            humanPitId: mySeat,
            mode: 'multiplayer',
            twist,
          },
          true
        );
      },
      onClientLaunch: (seat, ballId, toPit) => {
        if (this.isOnlineHost) {
          this.sim.launchBall(ballId, seat, toPit);
        }
      },
      onSnapshot: (snap) => {
        if (this.isOnlineClient) {
          this.sim.applyNetworkSnapshot(snap);
        }
      },
      onEvents: (events) => {
        if (this.isOnlineClient) {
          this.handleEvents(events);
        }
      },
      onHostDisconnected: () => {
        this.isOnlineHost = false;
        this.isOnlineClient = false;
        // Never yank a Remote Client off the Podium if the match already finished!
        if (!this.resultsOverlay.classList.contains('hidden')) return;
        this.returnToHome();
        this.fireCenterBurst('HOST LEFT', '#ff4759', { durationMs: 1200 });
      },
    });
    this.input = new BrawlInput(this.arena.renderer.domElement, this.arena, this.sim, (ballId, fromPit, toPit) => {
      if (this.isInputBlocked()) return false;
      if (this.isOnlineClient) {
        this.net.sendLaunchToHost(ballId, toPit);
        return true;
      }
      return this.sim.launchBall(ballId, fromPit, toPit);
    }, () => this.isInputBlocked());
    this.mascotFx = new MascotFXCanvas(
      document.getElementById('mascot-fx-canvas') as HTMLCanvasElement
    );

    this.preloadMascotSprites();
    this.buildPitBadges();
    this.bindUI();
    document.getElementById('btn-network-leave')!.addEventListener('click', () => this.returnToHome());
    document.addEventListener('click', e => {
      if (sdk.isAdActive) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    sdk.onJoinRoom(code => this.openMultiLobby(code));
    document.addEventListener('visibilitychange', () => {
      if (this.isOnlineHost) this.net.setHostPaused(document.hidden);
      this.lastFrameTime = performance.now();
      if (document.hidden) this.input.clearGrab();
      this.syncGameplayEvent();
    });
    window.addEventListener('pagehide', () => this.net.disconnect());
    window.addEventListener('pageshow', event => { if (event.persisted) this.returnToHome(); });
    this.refreshHomeMetaUI();
    this.updateMetaBarVisibility();
    this.spawnTitleShowcaseBalls();

    if (import.meta.env.DEV && this.meta.isPreviewMode) {
      void import('./dev/preview').then(({ mountPreview }) => mountPreview(this.meta, this.arena));
    }

    // Render frame 0 synchronously so there is NEVER a blank WebGL flash before first rAF!
    this.arena.sync(this.sim, 0);

    // Run Poki Bomb-Fuse Loader until fonts + core sprites are decoded, then BOOM-reveal Home!
    this.runBootLoader();

    // Re-align HUD anchors on resize even while paused
    window.addEventListener('resize', () => {
      this.cachedPitMascotRects = [null, null, null, null];
      if (this.sim.phase !== 'idle') {
        this.syncHudPositions();
      }
    });

    requestAnimationFrame(this.loop);
  }

  private runBootLoader(): void {
    const loader = document.getElementById('boot-loader');
    if (!loader) {
      sdk.gameLoadingFinished();
      return;
    }

    const bombSvg = document.getElementById('boot-bomb-svg') as SVGSVGElement | null;
    const fusePath = document.getElementById('boot-fuse-path') as SVGPathElement | null;
    const sparkEl = document.getElementById('boot-spark');
    const barFill = document.getElementById('boot-bar-fill') as HTMLElement | null;
    const fxCanvas = document.getElementById('boot-fx-canvas') as HTMLCanvasElement | null;
    const ctx = fxCanvas ? fxCanvas.getContext('2d') : null;
    const totalLen = fusePath ? fusePath.getTotalLength() : 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeFx = () => {
      if (!fxCanvas) return;
      fxCanvas.width = Math.round(window.innerWidth * dpr);
      fxCanvas.height = Math.round(window.innerHeight * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeFx();

    interface SparkP {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      color: string;
    }
    interface SmokeP {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      grow: number;
      life: number;
      maxLife: number;
      shade: string;
    }

    const sparks: SparkP[] = [];
    const smokes: SmokeP[] = [];
    let targetProgress = 0.22;
    let displayProgress = 0.05;
    let assetsReady = false;
    let detonated = false;
    let blastTime = 0;
    let blastX = window.innerWidth * 0.5;
    let blastY = window.innerHeight * 0.5;
    const bootStartedAt = performance.now();
    let lastFrameAt = bootStartedAt;

    const sparkColors = ['#ffffff', '#fff27a', '#ffae26', '#ff5a14'];
    const smokeShades = ['rgba(18, 20, 28, 0.92)', 'rgba(32, 36, 48, 0.86)', 'rgba(10, 12, 18, 0.95)'];

    const getSvgPointInScreen = (sx: number, sy: number): { x: number; y: number } => {
      if (!bombSvg) return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
      const r = bombSvg.getBoundingClientRect();
      return {
        x: r.left + (sx / 140) * r.width,
        y: r.top + (sy / 140) * r.height,
      };
    };

    const emitFuseSparks = (tx: number, ty: number) => {
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 190;
        sparks.push({
          x: tx,
          y: ty,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 55,
          life: 0,
          maxLife: 0.18 + Math.random() * 0.22,
          size: 1.8 + Math.random() * 2.4,
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        });
      }
      if (Math.random() < 0.55) {
        smokes.push({
          x: tx + (Math.random() - 0.5) * 6,
          y: ty - 4,
          vx: (Math.random() - 0.5) * 18,
          vy: -28 - Math.random() * 26,
          r: 4 + Math.random() * 5,
          grow: 22,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          shade: 'rgba(65, 72, 92, 0.42)',
        });
      }
    };

    const triggerExplosion = () => {
      detonated = true;
      blastTime = 0;
      const center = getSvgPointInScreen(70, 84);
      blastX = center.x;
      blastY = center.y;

      // 72 blazing sparks & embers shooting outward in 360°
      for (let i = 0; i < 72; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 160 + Math.random() * 560;
        sparks.push({
          x: blastX + (Math.random() - 0.5) * 18,
          y: blastY + (Math.random() - 0.5) * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.46,
          size: 2.4 + Math.random() * 3.8,
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        });
      }

      // 30 billowing black/charcoal smoke clouds that bloom outward and clear away to reveal the game!
      for (let i = 0; i < 30; i++) {
        const ang = (i / 30) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const dist = Math.random() * 36;
        const spd = 85 + Math.random() * 260;
        smokes.push({
          x: blastX + Math.cos(ang) * dist,
          y: blastY + Math.sin(ang) * dist,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          r: 24 + Math.random() * 34,
          grow: 95 + Math.random() * 75,
          life: 0,
          maxLife: 0.58 + Math.random() * 0.36,
          shade: smokeShades[i % smokeShades.length],
        });
      }

      loader.classList.add('exploding');
      sdk.gameLoadingFinished();
      window.setTimeout(() => {
        loader.classList.add('clearing');
        // Defer ?room=CODE auto-join until AFTER Poki sdk.init() & gameLoadingFinished()!
        const inviteRoom = sdk.getRoomParam();
        if (inviteRoom) {
          this.openMultiLobby(inviteRoom);
        }
      }, 110);
    };

    const setFuseVisual = (p: number): { x: number; y: number } => {
      const clamped = Math.max(0, Math.min(1, p));
      if (barFill) barFill.style.width = `${Math.round(8 + clamped * 92)}%`;
      if (fusePath) {
        // Positive dashoffset shrinks the visible rope cleanly from outer tip (100) back to brass cap (0) with zero stub!
        fusePath.style.strokeDashoffset = String(clamped * 100);
        if (totalLen > 0) {
          const pt = fusePath.getPointAtLength(totalLen * (1 - clamped));
          if (sparkEl) {
            sparkEl.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
          }
          return getSvgPointInScreen(pt.x, pt.y);
        }
      }
      return getSvgPointInScreen(114, 48);
    };

    // Wait for fonts + core home images (with hard failsafe so slow networks never hang)
    const coreImgs = [
      './skull.webp',
      './logo.webp',
      './coin.webp',
      './char-green-smug.webp?v=3',
      './char-red-idle.webp?v=3',
      './char-yellow-idle.webp?v=3',
      './char-green-idle.webp?v=3',
      './char-blue-idle.webp?v=3',
    ];
    let loadedImgs = 0;
    const imgPromises = coreImgs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          const done = () => {
            loadedImgs++;
            targetProgress = Math.max(targetProgress, 0.22 + (loadedImgs / coreImgs.length) * 0.58);
            resolve();
          };
          img.onload = done;
          img.onerror = done;
          img.src = src;
        })
    );

    const fontPromise = (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      targetProgress = Math.max(targetProgress, 0.92);
    });

    const sdkInitPromise = sdk.init().then(() => {
      this.updateAdButtons();
      if (!sdk.getRoomParam() && sdk.isInstantMultiplayer()) this.openMultiLobby();
    });

    const failsafe = new Promise<void>((resolve) => window.setTimeout(resolve, 3500));

    Promise.race([Promise.all([...imgPromises, fontPromise, sdkInitPromise]), failsafe]).then(() => {
      targetProgress = 1;
      assetsReady = true;
    });

    let igniting = false;

    const tickBoot = (now: number) => {
      const dt = Math.max(0.008, Math.min(0.05, (now - lastFrameAt) / 1000));
      lastFrameAt = now;

      let tipScreen = { x: blastX, y: blastY };

      if (!detonated) {
        const elapsed = now - bootStartedAt;
        const minBurnDone = elapsed >= 680;
        const goal = assetsReady && minBurnDone ? 1 : Math.min(targetProgress, 0.9);
        displayProgress += (goal - displayProgress) * 0.14;
        if (assetsReady && minBurnDone && displayProgress > 0.95) {
          displayProgress = 1;
        }
        tipScreen = setFuseVisual(displayProgress);
        emitFuseSparks(tipScreen.x, tipScreen.y);

        if (displayProgress >= 1 && !igniting) {
          igniting = true;
          loader.classList.add('igniting');
          window.setTimeout(triggerExplosion, 85);
        }
      } else {
        blastTime += dt;
      }

      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // Soft glowing flame halo directly on the burning fuse tip
        if (!detonated) {
          const glowR = 26 + Math.random() * 10;
          const g = ctx.createRadialGradient(tipScreen.x, tipScreen.y, 2, tipScreen.x, tipScreen.y, glowR);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          g.addColorStop(0.32, 'rgba(255, 224, 64, 0.85)');
          g.addColorStop(0.68, 'rgba(255, 92, 20, 0.42)');
          g.addColorStop(1, 'rgba(255, 60, 10, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tipScreen.x, tipScreen.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Billowing black/charcoal smoke clouds
        for (let i = smokes.length - 1; i >= 0; i--) {
          const s = smokes[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            smokes.splice(i, 1);
            continue;
          }
          const t = s.life / s.maxLife;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= Math.pow(0.18, dt);
          s.vy = s.vy * Math.pow(0.28, dt) - 18 * dt;
          const rad = s.r + s.grow * t;
          const alpha = t < 0.16 ? t / 0.16 : Math.max(0, 1 - (t - 0.16) / 0.84);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.shade;
          ctx.beginPath();
          ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Blazing fireball flash at the moment of detonation
        if (detonated && blastTime < 0.34) {
          const bt = blastTime / 0.34;
          const maxR = Math.max(window.innerWidth, window.innerHeight) * 0.42;
          const r = 28 + maxR * Math.pow(bt, 0.55);
          const alpha = Math.max(0, 1 - bt * bt);
          const fg = ctx.createRadialGradient(blastX, blastY, 4, blastX, blastY, r);
          fg.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          fg.addColorStop(0.28, `rgba(255, 232, 82, ${alpha * 0.95})`);
          fg.addColorStop(0.62, `rgba(255, 96, 20, ${alpha * 0.72})`);
          fg.addColorStop(1, 'rgba(255, 40, 10, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(blastX, blastY, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crackling sparkler streaks & explosion embers
        ctx.lineCap = 'round';
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          const prevX = p.x;
          const prevY = p.y;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= Math.pow(0.32, dt);
          p.vy += 420 * dt;
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * alpha + 0.8;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (detonated && blastTime > 0.95 && sparks.length === 0 && smokes.length === 0) {
        loader.remove();
        return;
      }
      requestAnimationFrame(tickBoot);
    };

    setFuseVisual(displayProgress);
    requestAnimationFrame(tickBoot);
  }

  private preloadMascotSprites(): void {
    for (const pit of PITS) {
      for (const src of Object.values(pit.mascotSprites)) {
        const img = new Image();
        img.src = src;
      }
      if (pit.mascotAltSprites) {
        for (const src of Object.values(pit.mascotAltSprites)) {
          if (!src) continue;
          const img = new Image();
          img.src = src;
        }
      }
    }
  }

  private spawnTitleShowcaseBalls(): void {
    this.sim.balls = [];
    let id = 9000;
    for (let pit = 0; pit < 4; pit++) {
      const others = ([0, 1, 2, 3] as PitId[]).filter((p) => p !== pit);
      for (let k = 0; k < 5; k++) {
        const angle = (k / 5) * Math.PI * 2 + pit * 0.4;
        this.sim.balls.push({
          id: id++,
          kind: 'normal',
          targetPit: others[k % others.length],
          pitId: pit as PitId,
          lx: Math.cos(angle) * 1.55,
          lz: Math.sin(angle) * 1.55,
          vx: (Math.random() - 0.5) * 2.2,
          vz: (Math.random() - 0.5) * 2.2,
          y: 2 + k * 0.55,
          vy: 0,
          radius: BALL_RADIUS,
          mass: 1,
          state: 'dropping',
          fuseRemaining: 5,
          fuseMax: 5,
          lastSenderPit: null,
          noReturnTimer: 0,
          squash: 0,
          rotX: Math.random() * 6,
          rotZ: Math.random() * 6,
          age: 0,
        });
      }
    }
  }

  private buildPitBadges(): void {
    this.pitHudLayer.innerHTML = '';
    this.pitBadgeEls = PITS.map((pit) => {
      const el = document.createElement('div');
      el.className = `pit-badge${pit.id === this.meta.profile.selectedPit ? ' is-human' : ''}`;
      el.style.setProperty('--pit-color', pit.hex);
      el.innerHTML = `
        <div class="pit-mascot-wrap">
          <img class="pit-mascot" src="${pit.mascotImg}" alt="${pit.name}" />
        </div>
        <div class="pit-score" data-score>0</div>
      `;
      this.pitHudLayer.appendChild(el);
      return el;
    });
  }

  private bindUI(): void {
    // Brawler picker on Home Hub (with one-time wink animation on select)
    document.querySelectorAll<HTMLButtonElement>('#brawler-picker .brawler-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sfx.unlock();
        this.sfx.playChunkyClick(1.1);
        const pitId = Number(btn.dataset.pit) as PitId;
        this.meta.selectPit(pitId);
        this.refreshHomeMetaUI();
        this.triggerPickerWink(pitId);
      });
    });

    document.getElementById('btn-quick-brawl')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.isOnlineHost = false;
      this.isOnlineClient = false;
      this.net.disconnect();
      this.startNewMatch(this.makeMatchConfig('solo'));
    });

    document.getElementById('btn-multiplayer')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.openMultiLobby();
    });

    document.getElementById('btn-multi-close')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.net.disconnect();
      this.isOnlineHost = false;
      this.isOnlineClient = false;
      this.multiOverlay.classList.add('hidden');
    });

    document.getElementById('btn-copy-invite')!.addEventListener('click', async () => {
      const code = this.net.state.roomCode;
      if (!code) return;
      const btn = document.getElementById('btn-copy-invite')!;
      const url = await sdk.createInviteUrl(code);
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = 'COPIED!';
      } catch {
        btn.textContent = `CODE: ${code}`;
      }
      this.sfx.playCoinChime();
      window.setTimeout(() => {
        btn.textContent = 'COPY INVITE';
      }, 1800);
    });

    const joinByCode = () => {
      const input = document.getElementById('multi-join-input') as HTMLInputElement;
      const code = input.value.trim();
      if (!code) return;
      this.sfx.unlock();
      input.value = '';
      this.net.connectAndMatchmake(code);
    };
    document.getElementById('btn-join-code')!.addEventListener('click', joinByCode);
    document.getElementById('multi-join-input')!.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') joinByCode();
    });

    document.getElementById('btn-multi-start')!.addEventListener('click', () => {
      this.sfx.unlock();
      if (this.net.state.status === 'lobby' && this.net.isHost) {
        this.net.hostStartMatch();
      } else {
        // Offline / signaling error fallback: launch local 4P Twist Brawl vs bots immediately!
        this.net.disconnect();
        this.isOnlineHost = false;
        this.isOnlineClient = false;
        this.multiOverlay.classList.add('hidden');
        this.startNewMatch(this.makeMatchConfig('multiplayer'), true);
      }
    });

    document.getElementById('btn-play-again')!.addEventListener('click', async () => {
      const btn = document.getElementById('btn-play-again') as HTMLButtonElement;
      if (btn.disabled) return;
      btn.disabled = true;
      this.sfx.unlock();
      try {
        if (this.activeMode === 'multiplayer' && this.net.isActive) {
          this.net.requestRematch();
        } else {
          this.sfx.setAdPaused(true);
          try {
            await sdk.commercialBreak();
          } finally {
            this.sfx.setAdPaused(false);
            this.syncGameplayEvent();
          }
          this.startNewMatch(this.makeMatchConfig(this.activeMode));
        }
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('btn-results-home')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.returnToHome();
    });

    document.getElementById('btn-settings-menu')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.returnToHome();
    });

    // Rewarded Ad 2x Coins button on Podium (safe against async navigation races + pauses audio during ad)
    document.getElementById('btn-double-coins')!.addEventListener('click', async () => {
      const summary = this.lastRewardSummary;
      if (!summary || summary.doubled) return;
      const btn = document.getElementById('btn-double-coins') as HTMLButtonElement;
      btn.disabled = true;
      this.sfx.setAdPaused(true);
      let ok = false;
      try {
        ok = await sdk.requestRewardedAd();
      } finally {
        this.sfx.setAdPaused(false);
        this.syncGameplayEvent();
      }
      if (ok && this.lastRewardSummary === summary && !summary.doubled) {
        summary.doubled = true;
        this.meta.addBonusCoins(summary.baseCoins);
        this.sfx.playCoinChime();
        this.renderRewardRibbon();
        this.refreshHomeMetaUI();
        btn.querySelector('.mode-title')!.textContent = '✓ DOUBLED!';
      } else if (this.lastRewardSummary === summary) {
        btn.disabled = false;
      }
    });

    // Quests & Style Drawer
    document.getElementById('btn-open-quests')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.openDrawer('quests');
    });
    document.getElementById('btn-open-style')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.openDrawer('arenas');
    });
    document.getElementById('btn-drawer-close')!.addEventListener('click', () => {
      this.drawerOverlay.classList.add('hidden');
    });
    document.querySelectorAll<HTMLButtonElement>('.drawer-tabs .tab-btn').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.activeDrawerTab = (tab.dataset.tab as 'quests' | 'arenas' | 'balls') || 'quests';
        this.renderDrawer();
      });
    });

    // Settings Cog (Home Hub & In-Game HUD)
    const openSettings = () => {
      this.sfx.unlock();
      const inActiveMatch = this.sim.phase !== 'idle' && this.sim.phase !== 'finished';
      const isOnline = this.isOnlineHost || this.isOnlineClient;
      if (inActiveMatch) {
        sdk.gameplayStop();
        this.input.clearGrab();
        this.input.hideCustomCursor();
        // Never freeze an online multiplayer match when adjusting audio settings!
        if (!isOnline) {
          if (!this.pausedForSettings && !this.pausedForTeach) {
            this.pauseStartedAt = performance.now();
          }
          this.pausedForSettings = true;
          sdk.gameplayStop();
        }
      }
      document.getElementById('btn-settings-menu')!.classList.toggle('hidden', !inActiveMatch);
      this.refreshSettingsUI();
      this.settingsOverlay.classList.remove('hidden');
    };
    const closeSettings = () => {
      this.settingsOverlay.classList.add('hidden');
      this.pausedForSettings = false;
      this.shiftTimersAfterPause();
      this.lastFrameTime = performance.now();
      this.syncGameplayEvent();
    };
    document.getElementById('home-settings-btn')!.addEventListener('click', openSettings);
    document.getElementById('hud-settings-btn')!.addEventListener('click', openSettings);
    document.getElementById('btn-settings-close')!.addEventListener('click', closeSettings);

    document.getElementById('btn-toggle-music')!.addEventListener('click', () => {
      this.sfx.unlock();
      this.sfx.setMusicEnabled(!this.sfx.prefs.musicOn);
      this.refreshSettingsUI();
    });
    document.getElementById('btn-toggle-sfx')!.addEventListener('click', () => {
      this.sfx.unlock();
      const next = !this.sfx.prefs.sfxOn;
      this.sfx.setSfxEnabled(next);
      if (next) this.sfx.playChunkyClick(1.1);
      this.refreshSettingsUI();
    });
    document.querySelectorAll<HTMLButtonElement>('#music-bars .mq-bar-seg').forEach((bar) => {
      bar.addEventListener('click', () => {
        this.sfx.unlock();
        const targetVol = Number(bar.dataset.vol);
        this.sfx.setMusicVolume(targetVol);
        this.sfx.playChunkyClick(0.95 + targetVol * 0.25);
        this.refreshSettingsUI();
      });
    });
    const volSlider = document.getElementById('music-vol-slider') as HTMLInputElement;
    volSlider.addEventListener('pointerdown', () => this.sfx.unlock());
    volSlider.addEventListener('input', () => {
      this.sfx.unlock();
      this.sfx.setMusicVolume(Number(volSlider.value) / 100);
      this.refreshSettingsUI();
    });

    // Free +100 Coins Rewarded Ad button inside Shop/Quests Drawer
    document.getElementById('btn-free-coins')!.addEventListener('click', async () => {
      const btn = document.getElementById('btn-free-coins') as HTMLButtonElement;
      if (btn.disabled) return;
      btn.disabled = true;
      this.sfx.setAdPaused(true);
      let ok = false;
      try {
        ok = await sdk.requestRewardedAd();
      } finally {
        this.sfx.setAdPaused(false);
        this.syncGameplayEvent();
      }
      if (ok) {
        this.meta.addBonusCoins(100);
        this.sfx.playCoinChime();
        this.refreshHomeMetaUI();
        this.renderDrawer();
        const label = btn.querySelector('span');
        if (label) label.textContent = '+100 ADDED!';
        window.setTimeout(() => {
          if (label) label.textContent = 'WATCH AD FOR +100';
          btn.disabled = false;
        }, 1600);
      } else {
        btn.disabled = false;
      }
    });

    const dismissTeach = (e?: Event) => {
      if (!this.pausedForTeach) return;
      if (performance.now() - this.teachOpenedAt < 220) return;
      if (e) e.stopPropagation();
      this.pausedForTeach = false;
      this.teachOverlayEl.classList.add('hidden');
      this.shiftTimersAfterPause();
      this.lastFrameTime = performance.now();
    };
    this.teachOverlayEl.addEventListener('pointerdown', dismissTeach);
    this.teachOverlayEl.addEventListener('click', dismissTeach);
    window.addEventListener('keydown', (e) => {
      if (sdk.isAdActive) return;
      if (!this.settingsOverlay.classList.contains('hidden') && e.code === 'Escape') {
        closeSettings();
        return;
      }
      if (e.code === 'Escape' && this.sim.phase !== 'idle' && this.sim.phase !== 'finished') {
        openSettings();
        return;
      }
      if (this.pausedForTeach && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape')) {
        dismissTeach(e);
      }
    });
  }

  private getPickerRestSrc(pitId: PitId): string {
    // Green uses its matching smug open-eye <-> smug wink pair on the Home Hub selector
    return pitId === 2 ? PITS[pitId].mascotSprites.smug : PITS[pitId].mascotSprites.idle;
  }

  private getPickerWinkSrc(pitId: PitId): string {
    if (pitId === 2) {
      return PITS[pitId].mascotAltSprites?.smug ?? PITS[pitId].mascotSprites.smug;
    }
    return PITS[pitId].mascotAltSprites?.idle ?? PITS[pitId].mascotSprites.idle;
  }

  private triggerPickerWink(pitId: PitId): void {
    const slots = document.querySelectorAll<HTMLButtonElement>('#brawler-picker .brawler-slot');
    slots.forEach((slot) => {
      const id = Number(slot.dataset.pit) as PitId;
      const img = slot.querySelector('img') as HTMLImageElement | null;
      if (!img) return;
      if (this.pickerWinkDelayTimers[id] !== null) {
        window.clearTimeout(this.pickerWinkDelayTimers[id]!);
        this.pickerWinkDelayTimers[id] = null;
      }
      if (this.pickerWinkTimers[id] !== null) {
        window.clearTimeout(this.pickerWinkTimers[id]!);
        this.pickerWinkTimers[id] = null;
      }
      slot.classList.remove('winking');
      img.src = this.getPickerRestSrc(id);
      if (id === pitId) {
        // Wait 0.5s after selecting so the player's eyes settle on the brawler before the wink!
        this.pickerWinkDelayTimers[id] = window.setTimeout(() => {
          this.pickerWinkDelayTimers[id] = null;
          img.src = this.getPickerWinkSrc(id);
          void slot.offsetWidth;
          slot.classList.add('winking');
          this.pickerWinkTimers[id] = window.setTimeout(() => {
            img.src = this.getPickerRestSrc(id);
            slot.classList.remove('winking');
            this.pickerWinkTimers[id] = null;
          }, 420);
        }, 500);
      }
    });
  }

  private refreshSettingsUI(): void {
    const { musicOn, sfxOn, musicVolume } = this.sfx.prefs;
    const mBtn = document.getElementById('btn-toggle-music')!;
    mBtn.classList.toggle('on', musicOn);
    mBtn.setAttribute('aria-checked', String(musicOn));

    const sBtn = document.getElementById('btn-toggle-sfx')!;
    sBtn.classList.toggle('on', sfxOn);
    sBtn.setAttribute('aria-checked', String(sfxOn));

    const effVol = musicOn ? musicVolume : 0;
    const pct = Math.round(effVol * 100);
    document.getElementById('music-vol-label')!.textContent = `${pct}%`;

    const slider = document.getElementById('music-vol-slider') as HTMLInputElement | null;
    if (slider) {
      slider.value = String(pct);
      slider.classList.toggle('muted', effVol <= 0);
    }

    const thresholds = [0.01, 0.26, 0.51, 0.76];
    document.querySelectorAll<HTMLButtonElement>('#music-bars .mq-bar-seg').forEach((bar, idx) => {
      bar.classList.toggle('lit', effVol >= thresholds[idx]);
    });
  }

  private refreshHomeMetaUI(): void {
    const p = this.meta.profile;
    const { tier, progressRatio } = getLeagueForTrophies(p.trophies);

    const shieldPath = document.querySelector('#rank-icon path') as SVGPathElement | null;
    if (shieldPath) shieldPath.setAttribute('fill', tier.color);
    const rankName = document.getElementById('rank-name')!;
    rankName.textContent = tier.name;
    rankName.style.color = tier.color;
    document.getElementById('rank-trophies')!.textContent = String(p.trophies);
    (document.getElementById('rank-fill') as HTMLElement).style.width = `${Math.round(progressRatio * 100)}%`;

    document.getElementById('home-coins')!.textContent = String(p.coins);
    document.getElementById('drawer-coins')!.textContent = String(p.coins);

    const claimable = this.meta.countClaimableQuests();
    const notif = document.getElementById('quest-notif')!;
    notif.textContent = String(claimable);
    notif.classList.toggle('hidden', claimable === 0);
  }

  private updateMetaBarVisibility(): void {
    const inActiveMatch = this.sim.phase !== 'idle' && this.sim.phase !== 'finished';
    if (inActiveMatch) {
      this.metaTopBarEl.classList.add('hidden');
      return;
    }

    this.metaTopBarEl.classList.remove('hidden');
    const onResults = !this.resultsOverlay.classList.contains('hidden');
    const showFullMeta =
      onResults || this.meta.isPreviewMode || this.meta.profile.gamesPlayed > 0 || this.hasEnteredMatch;

    document.getElementById('home-rank-pill')!.classList.toggle('hidden', !showFullMeta);
    document.getElementById('home-coin-pill')!.classList.toggle('hidden', !showFullMeta);
    document.getElementById('btn-open-quests')!.classList.toggle('hidden', !showFullMeta);
    document.getElementById('btn-open-style')!.classList.toggle('hidden', !showFullMeta);
    document.getElementById('home-settings-btn')!.classList.toggle('hidden', onResults);
  }

  private openDrawer(tab: 'quests' | 'arenas' | 'balls'): void {
    this.activeDrawerTab = tab;
    this.drawerOverlay.classList.remove('hidden');
    this.renderDrawer();
  }

  private renderDrawer(): void {
    document.getElementById('drawer-coins')!.textContent = String(this.meta.profile.coins);
    document.querySelectorAll<HTMLButtonElement>('.drawer-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeDrawerTab);
    });

    const body = document.getElementById('drawer-body')!;
    if (this.activeDrawerTab === 'quests') {
      body.innerHTML = this.meta.profile.quests
        .map((q) => {
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          const ready = q.progress >= q.target;
          return `
            <div class="quest-row">
              <div class="quest-info">
                <div class="quest-title">${q.label}</div>
                <div class="quest-bar"><div class="quest-fill" style="width:${pct}%"></div></div>
                <div class="quest-prog">${q.progress} / ${q.target}</div>
              </div>
              <button class="claim-btn ${ready ? 'ready' : 'pending'}" data-claim="${q.id}" ${ready ? '' : 'disabled'}>
                ${ready ? `CLAIM +${q.reward} 🪙` : `+${q.reward} 🪙`}
              </button>
            </div>`;
        })
        .join('');

      body.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const reward = this.meta.claimQuest(btn.dataset.claim!);
          if (reward > 0) {
            this.sfx.playCoinChime();
            this.refreshHomeMetaUI();
            this.renderDrawer();
          }
        });
      });
      return;
    }

    if (this.activeDrawerTab === 'arenas') {
      body.innerHTML = `<div class="shop-grid">${ARENA_THEMES.map((t) => {
        const unlocked = this.meta.profile.unlockedArenas.includes(t.id);
        const equipped = this.meta.profile.selectedArena === t.id;
        return `
          <button class="shop-card${equipped ? ' equipped' : ''}" data-arena="${t.id}">
            <div class="shop-swatch" style="background:${t.previewGrad}"></div>
            <div class="shop-name">${t.name}</div>
            <div class="shop-status">${
              equipped
                ? '✓ EQUIPPED'
                : unlocked
                  ? 'TAP TO EQUIP'
                  : `UNLOCK • ${t.cost} <img class="coin-img small" src="./coin.webp" alt="" />`
            }</div>
          </button>`;
      }).join('')}</div>`;

      body.querySelectorAll<HTMLButtonElement>('[data-arena]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.arena as typeof this.meta.profile.selectedArena;
          if (this.meta.selectOrBuyArena(id)) {
            this.arena.setArenaTheme(id);
            this.sfx.playCoinChime();
            this.refreshHomeMetaUI();
            this.renderDrawer();
          }
        });
      });
      return;
    }

    body.innerHTML = `<div class="shop-grid">${BALL_STYLES.map((s) => {
      const unlocked = this.meta.profile.unlockedBallStyles.includes(s.id);
      const equipped = this.meta.profile.selectedBallStyle === s.id;
      const orbCls = s.id === 'plastic' ? '' : ` ${s.id}`;
      return `
        <button class="shop-card${equipped ? ' equipped' : ''}" data-ballstyle="${s.id}">
          <div class="ball-swatch-row">
            <span class="orb-preview${orbCls}" style="--orb-c:#f02438"></span>
            <span class="orb-preview${orbCls}" style="--orb-c:#ffe814"></span>
            <span class="orb-preview${orbCls}" style="--orb-c:#72e014"></span>
            <span class="orb-preview${orbCls}" style="--orb-c:#00b4ff"></span>
          </div>
          <div class="shop-name">${s.name}</div>
          <div class="quest-prog">${s.desc}</div>
          <div class="shop-status">${
            equipped
              ? '✓ EQUIPPED'
              : unlocked
                ? 'TAP TO EQUIP'
                : `UNLOCK • ${s.cost} <img class="coin-img small" src="./coin.webp" alt="" />`
          }</div>
        </button>`;
    }).join('')}</div>`;

    body.querySelectorAll<HTMLButtonElement>('[data-ballstyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ballstyle as typeof this.meta.profile.selectedBallStyle;
        if (this.meta.selectOrBuyBallStyle(id)) {
          this.arena.setBallStyle(id);
          this.sfx.playCoinChime();
          this.refreshHomeMetaUI();
          this.renderDrawer();
        }
      });
    });
  }

  private shiftTimersAfterPause(): void {
    if (this.pausedForTeach || this.pausedForSettings || this.pausedForNetwork) return;
    if (this.pauseStartedAt === null) return;
    const pausedMs = Math.max(0, performance.now() - this.pauseStartedAt);
    this.pauseStartedAt = null;
    if (this.hubOverrideUntil > 0) this.hubOverrideUntil += pausedMs;
    for (let i = 0; i < 4; i++) {
      if (this.pitMoodOverrides[i].until > 0) this.pitMoodOverrides[i].until += pausedMs;
      if (this.pitEyeNextAt[i] > 0) this.pitEyeNextAt[i] += pausedMs;
      if (this.pitEyeEndAt[i] > 0) this.pitEyeEndAt[i] += pausedMs;
    }
  }

  private clearTransientUI(): void {
    if (this.burstTimeout !== null) {
      window.clearTimeout(this.burstTimeout);
      this.burstTimeout = null;
    }
    this.centerBurstEl.classList.add('hidden');
    if (this.hubPopTimer !== null) {
      window.clearTimeout(this.hubPopTimer);
      this.hubPopTimer = null;
    }
    if (this.multPopTimer !== null) {
      window.clearTimeout(this.multPopTimer);
      this.multPopTimer = null;
    }
    for (let i = 0; i < 4; i++) {
      if (this.boingTimers[i] !== null) {
        window.clearTimeout(this.boingTimers[i]!);
        this.boingTimers[i] = null;
      }
      if (this.pickerWinkDelayTimers[i] !== null) {
        window.clearTimeout(this.pickerWinkDelayTimers[i]!);
        this.pickerWinkDelayTimers[i] = null;
      }
      if (this.pickerWinkTimers[i] !== null) {
        window.clearTimeout(this.pickerWinkTimers[i]!);
        this.pickerWinkTimers[i] = null;
      }
      this.pitBadgeEls[i]?.classList.remove('boing');
    }
    document.querySelectorAll<HTMLButtonElement>('#brawler-picker .brawler-slot').forEach((slot) => {
      const id = Number(slot.dataset.pit) as PitId;
      slot.classList.remove('winking');
      const img = slot.querySelector('img') as HTMLImageElement | null;
      if (img) img.src = this.getPickerRestSrc(id);
    });
    this.popupLayer.innerHTML = '';
    this.firstFlickLayer.classList.add('hidden');
    this.arena.clearEffects();
  }


  private openMultiLobby(joinCode?: string): void {
    if (this.sim.phase !== 'idle') this.returnToHome();
    this.multiOverlay.classList.remove('hidden');
    this.net.connectAndMatchmake(joinCode);
  }

  private isInputBlocked(): boolean {
    return this.pausedForTeach || this.pausedForSettings || this.pausedForNetwork || document.hidden || sdk.isAdActive
      || !this.settingsOverlay.classList.contains('hidden') || !this.multiOverlay.classList.contains('hidden');
  }

  private syncGameplayEvent(): void {
    if (this.sim.phase !== 'idle' && this.sim.phase !== 'finished' && this.sim.phase !== 'times_up' && !this.isInputBlocked()) {
      sdk.gameplayStart();
    } else sdk.gameplayStop();
  }

  private setNetworkPause(paused: boolean, reason: string): void {
    if (paused && !this.pausedForNetwork && this.pauseStartedAt === null) this.pauseStartedAt = performance.now();
    this.pausedForNetwork = paused;
    document.getElementById('network-pause')!.classList.toggle('hidden', !paused);
    document.getElementById('network-pause-reason')!.textContent = reason;
    if (paused && this.sim.phase !== 'idle' && this.sim.phase !== 'finished') this.updateHUD();
    this.sfx.setMatchPaused(paused);
    if (paused) this.input.clearGrab();
    else this.shiftTimersAfterPause();
    this.lastFrameTime = performance.now();
    this.syncGameplayEvent();
  }

  private returnToGroupLobby(): void {
    this.returnToHome(true);
    this.multiOverlay.classList.remove('hidden');
  }

  private updateAdButtons(): void {
    document.getElementById('btn-free-coins')!.classList.toggle('hidden', !sdk.canShowRewardedAd);
    document.getElementById('btn-double-coins')!.classList.toggle('hidden', !sdk.canShowRewardedAd);
  }

  private renderMultiLobby(st: LobbyState): void {
    const statusEl = document.getElementById('multi-status')!;
    const codeEl = document.getElementById('multi-room-code')!;
    const codeBar = document.getElementById('multi-code-bar')!;
    const startBtn = document.getElementById('btn-multi-start') as HTMLButtonElement;

    if (st.status === 'connecting') {
      statusEl.textContent = 'CONNECTING TO ROOM...';
      codeEl.textContent = st.roomCode || '----';
      codeBar.classList.remove('hidden');
      startBtn.classList.add('hidden');
    } else if (st.status === 'lobby') {
      const humanCount = st.seats.filter((s) => s !== null).length;
      statusEl.textContent = st.isHost
        ? `${humanCount}/4 PLAYERS · ${4 - humanCount} BOT${humanCount === 3 ? ' FILLS' : 'S FILL'} EMPTY SEATS`
        : `${humanCount}/4 PLAYERS · WAITING FOR HOST`;
      codeEl.textContent = st.roomCode || '----';
      codeBar.classList.remove('hidden');
      startBtn.classList.toggle('hidden', !st.isHost);
      startBtn.querySelector('.mode-title')!.textContent = 'START MATCH';
    } else if (st.status === 'error') {
      statusEl.textContent = st.errorMsg ? `${st.errorMsg.toUpperCase()} — PLAY VS BOTS` : 'OFFLINE — PLAY VS BOTS';
      codeBar.classList.add('hidden');
      startBtn.classList.remove('hidden');
      startBtn.querySelector('.mode-title')!.textContent = 'PLAY VS BOTS';
    }

    document.querySelectorAll<HTMLElement>('#multi-seats-grid .multi-seat').forEach((el) => {
      const idx = Number(el.dataset.seat);
      const peerId = st.seats[idx];
      const isYou = peerId !== null && peerId === st.myPeerId;
      const isHuman = peerId !== null && !isYou;
      el.classList.toggle('is-you', isYou);
      el.classList.toggle('is-human', isHuman);
      const tag = el.querySelector('.seat-tag');
      if (tag) {
        tag.textContent = isYou ? 'YOU' : isHuman ? 'PLAYER' : 'BOT';
      }
    });
  }

  private returnToHome(keepRoom = false): void {
    sdk.gameplayStop();
    if (!keepRoom) {
      this.net.disconnect();
      sdk.updateRoom(null, false);
    }
    this.sim.phase = 'idle';
    this.setNetworkPause(false, '');
    this.isOnlineHost = false;
    this.isOnlineClient = false;
    this.clearTransientUI();
    this.multiOverlay.classList.add('hidden');
    this.drawerOverlay.classList.add('hidden');
    this.settingsOverlay.classList.add('hidden');
    this.resultsOverlay.classList.add('hidden');
    this.hudEl.classList.add('hidden');
    this.pitHudLayer.classList.add('hidden');
    this.centerHubEl.classList.add('hidden');
    this.teachOverlayEl.classList.add('hidden');
    this.pausedForTeach = false;
    this.pausedForSettings = false;
    this.pauseStartedAt = null;
    this.lastRewardSummary = null;
    this.input.clearGrab();
    this.mascotFx.clear();
    this.sim.phase = 'idle';
    this.sim.awaitingFirstFlick = false;
    this.sim.diagonalsOpen = false;
    this.sim.ffaWarningSeconds = 0;
    this.sim.events = [];
    for (const p of this.sim.players) {
      p.rimFlash = 0;
      p.rimRecoil = 0;
    }
    this.sfx.setBgmMode('menu');
    this.spawnTitleShowcaseBalls();
    this.refreshHomeMetaUI();
    this.startOverlay.classList.remove('hidden');
    this.updateMetaBarVisibility();
  }

  private makeMatchConfig(mode: MatchConfig['mode']): MatchConfig {
    if (mode === 'daily') {
      const dateStr = getTodayDateString();
      const seed = hashStringToSeed(`BISH_BASH_BOOM_${dateStr}`);
      return { seed, isDaily: true, dailyDateStr: dateStr, humanPitId: 2, mode, twist: ROUND_TWISTS[0] };
    }
    // Solo Play always starts as Green (Pit 2) to match the Solo Play card!
    const humanPitId: PitId = mode === 'solo' ? 2 : (Math.floor(Math.random() * 4) as PitId);
    const seed = Math.floor(Math.random() * 0xffffffff);
    const twist =
      mode === 'multiplayer'
        ? ROUND_TWISTS[1 + Math.floor(Math.random() * (ROUND_TWISTS.length - 1))]
        : ROUND_TWISTS[0];
    return { seed, isDaily: false, humanPitId, mode, twist };
  }

  private startNewMatch(config: MatchConfig, skipFirstFlick = false): void {
    analyticsEvent('game_start', { mode: config.mode });
    this.hasEnteredMatch = true;
    this.activeMode = config.mode;
    this.startOverlay.classList.add('hidden');
    this.multiOverlay.classList.add('hidden');
    this.drawerOverlay.classList.add('hidden');
    this.resultsOverlay.classList.add('hidden');
    this.metaTopBarEl.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    this.pitHudLayer.classList.remove('hidden');
    this.centerHubEl.classList.remove('hidden');

    this.clearTransientUI();
    this.cachedPitMascotRects = [null, null, null, null];
    this.lastMult = 1;
    this.hubOverrideUntil = 0;
    this.pausedForTeach = false;
    this.pausedForSettings = false;
    this.pauseStartedAt = null;
    this.lastRewardSummary = null;
    this.settingsOverlay.classList.add('hidden');
    this.teachOverlayEl.classList.add('hidden');
    this.mascotFx.clear();

    const now = performance.now();
    for (let i = 0; i < 4; i++) {
      this.pitMoodOverrides[i] = { mood: 'idle', until: 0 };
      this.pitCurrentMood[i] = 'idle';
      this.pitCurrentSrc[i] = PITS[i].mascotSprites.idle;
      this.pitEyeEndAt[i] = 0;
      this.pitEyeNextAt[i] = now + 1800 + i * 750 + Math.random() * 900;
      const el = this.pitBadgeEls[i];
      if (el) {
        el.classList.toggle('is-human', i === config.humanPitId);
        const imgEl = el.querySelector('.pit-mascot') as HTMLImageElement | null;
        if (imgEl) {
          imgEl.src = PITS[i].mascotSprites.idle;
          imgEl.alt = i === config.humanPitId ? 'YOU' : PITS[i].colourName;
        }
        el.classList.remove('mood-panic', 'mood-smug', 'mood-soot', 'mood-cheer', 'danger');
      }
    }

    this.input.clearGrab();
    this.bots.reset();
    this.sim.startMatch(config, !skipFirstFlick && !this.seenFirstFlick);
    this.sfx.setBgmMode('play');
    this.syncGameplayEvent();
    if (this.isOnlineHost) this.net.setHostPaused(document.hidden);
  }

  private fireCenterBurst(
    text: string,
    color = '#ffe033',
    opts: { isNum?: boolean; hold?: boolean; durationMs?: number } = {}
  ): void {
    if (this.burstTimeout !== null) window.clearTimeout(this.burstTimeout);
    // Restart the animation without reading layout synchronously.
    this.centerBurstEl.textContent = text;
    this.centerBurstEl.style.color = color;
    this.centerBurstEl.className = `center-burst${opts.isNum ? ' countdown-num' : ''}${
      opts.hold ? ' hold' : ''
    }`;
    for (const animation of this.centerBurstEl.getAnimations()) { animation.currentTime = 0; animation.play(); }
    const ms = opts.durationMs ?? (opts.hold ? 1750 : 560);
    this.burstTimeout = window.setTimeout(() => {
      this.centerBurstEl.classList.add('hidden');
    }, ms);
  }

  private flashCenterHub(icon: string, text: string, color = '#ffe033', holdMs = 1100): void {
    this.hubIconEl.textContent = icon;
    this.hubTextEl.textContent = text;
    this.hubTextEl.style.color = color;
    this.hubOverrideUntil = performance.now() + holdMs;
    this.centerHubEl.classList.add('pop');
    if (this.hubPopTimer !== null) window.clearTimeout(this.hubPopTimer);
    this.hubPopTimer = window.setTimeout(() => {
      this.centerHubEl.classList.remove('pop');
      this.hubPopTimer = null;
    }, 220);
  }

  private bounceMascot(pitId: PitId): void {
    const el = this.pitBadgeEls[pitId];
    if (!el) return;
    el.classList.add('boing');
    if (this.boingTimers[pitId] !== null) window.clearTimeout(this.boingTimers[pitId]!);
    this.boingTimers[pitId] = window.setTimeout(() => {
      el.classList.remove('boing');
      this.boingTimers[pitId] = null;
    }, 180);
  }

  private setMascotMoodOverride(pitId: PitId, mood: MascotMood, durationMs: number): void {
    const now = performance.now();
    const cur = this.pitMoodOverrides[pitId];
    // Never let a lower-priority panic/smug/overflow override interrupt an active bomb soot blast!
    if (cur.mood === 'soot' && now < cur.until && mood !== 'soot') return;
    this.pitMoodOverrides[pitId] = { mood, until: now + durationMs };
  }

  private spawnScorePopup(
    worldX: number,
    worldZ: number,
    text: string,
    colour: string,
    subtext?: string,
    big = false
  ): void {
    const pos = this.arena.projectWorldToScreen(worldX, 1.0, worldZ);
    const el = document.createElement('div');
    el.className = `score-popup${big ? ' big' : ''}`;
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;
    el.style.color = colour;
    const main = document.createElement('div');
    main.className = 'pop-main';
    main.textContent = text;
    el.appendChild(main);
    if (subtext) {
      const sub = document.createElement('div');
      sub.className = 'pop-sub';
      sub.textContent = subtext;
      el.appendChild(sub);
    }
    this.popupLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 920);
  }

  private handleEvents(events: GameEvent[]): void {
    const humanId = this.sim.humanPitId;
    for (const ev of events) {
      switch (ev.type) {
        case 'intro_step':
          if (ev.step === 'boingers') {
            this.fireCenterBurst('BISH!', '#00c8ff', { durationMs: 540 });
            this.flashCenterHub('⚡', this.sim.config.twist.label, '#ffe033', 900);
            this.sfx.playChunkyClick(0.95);
          } else if (ev.step === 'balls') {
            this.fireCenterBurst('BASH!', '#ffe033', { durationMs: 540 });
            this.sfx.playChunkyClick(1.1);
          } else {
            this.fireCenterBurst('BOOM!', '#72e014', { durationMs: 680 });
            this.flashCenterHub('🔥', 'GO!', '#72e014', 750);
            this.sfx.playBannerStinger('brawl');
            this.arena.triggerShake(0.38);
          }
          break;

        case 'times_up':
          sdk.gameplayStop();
          this.sfx.setBgmMode('menu');
          this.input.clearGrab();
          this.fireCenterBurst("TIME'S UP!", '#ff3b4e', { hold: true, durationMs: 1750 });
          this.flashCenterHub('🏁', "TIME'S UP!", '#ff3b4e', 1750);
          this.sfx.playTimesUp();
          this.arena.triggerShake(0.45);
          break;

        case 'phase_change':
          if (ev.phase === 'ffa1') {
            this.flashCenterHub('⚡', 'FREE FOR ALL!', '#ffe033', 1400);
            this.sfx.playBannerStinger('ffa');
            this.arena.triggerShake(0.35);
            if (!this.seenFfaTeach) {
              this.seenFfaTeach = true;
              sdk.writeStorage(TEACH_FFA_KEY, '1');
              this.fireCenterBurst('DIAGONALS OPEN!', '#ffe033', { durationMs: 1100 });
            }
          } else if (ev.phase === 'frenzy') {
            this.sfx.setBgmMode('frenzy');
            this.flashCenterHub('🔥', 'FINAL FRENZY!', '#ffae26', 1400);
            this.sfx.playBannerStinger('ffa');
            this.arena.triggerShake(0.4);
          } else if (ev.phase === 'pressure') {
            this.flashCenterHub('💣', 'BOMB DROP!', '#ff7b29', 1200);
          }
          break;

        case 'countdown_tick':
          this.sfx.playBannerStinger('countdown');
          if (ev.reason === 'ffa') {
            this.flashCenterHub('⚡', `OPEN IN ${ev.seconds}`, '#ffe033', 850);
          } else {
            this.flashCenterHub('⏱', `${ev.seconds}!`, '#ff4759', 800);
          }
          break;

        case 'ball_drop':
          if (ev.kind === 'bomb') {
            this.flashCenterHub('💣', 'BOMB DROP!', '#ff6a2b', 950);
          }
          break;

        case 'ball_bounce':
          if (this.sim.phase !== 'idle' && this.sim.phase !== 'finished') {
            this.sfx.playPlasticClack(ev.intensity);
            if (ev.intensity > 0.35) {
              this.arena.spawnRipple(ev.worldX, ev.worldZ, PITS[ev.pitId].rimHex, false);
            }
          }
          break;

        case 'rim_hit':
          if (this.sim.phase !== 'idle' && this.sim.phase !== 'finished') {
            this.arena.spawnBurst(ev.worldX, ev.worldZ, ev.hex, 4, false);
          }
          break;

        case 'ball_launch':
          this.bounceMascot(ev.fromPit);
          if (ev.kind === 'bomb' || this.sim.players[ev.fromPit].multiplier >= 4) {
            this.setMascotMoodOverride(ev.fromPit, 'smug', 1400);
          }
          if (ev.fromPit === humanId) {
            this.sfx.playBoing(ev.isDiagonal, ev.kind === 'bomb');
          }
          break;

        case 'ball_pop':
          this.arena.spawnBurst(ev.worldX, ev.worldZ, ev.hex, 16, false);
          this.arena.spawnRipple(ev.worldX, ev.worldZ, ev.hex, false);
          this.sfx.playScorePop(this.sim.players[humanId].streak, false);
          break;

        case 'bomb_explode':
          this.setMascotMoodOverride(ev.pitId, 'soot', 3200);
          this.arena.spawnBurst(ev.worldX, ev.worldZ, '#ff6a00', 28, true);
          this.arena.spawnRipple(ev.worldX, ev.worldZ, '#ff5500', true);
          this.arena.triggerShake(0.85);
          this.sfx.playExplosion();
          break;

        case 'overflow':
          this.setMascotMoodOverride(ev.pitId, 'panic', 1600);
          this.arena.triggerShake(0.45);
          this.sfx.playExplosion();
          break;

        case 'clean_sweep':
          this.setMascotMoodOverride(ev.pitId, 'cheer', 1800);
          this.arena.spawnBurst(ev.worldX, ev.worldZ, '#7cffb2', 26, true);
          this.arena.spawnRipple(ev.worldX, ev.worldZ, '#7cffb2', true);
          this.sfx.playScorePop(10, true);
          if (ev.pitId === humanId) sdk.happytime();
          break;

        case 'score_popup':
          this.spawnScorePopup(ev.worldX, ev.worldZ, ev.text, ev.colour, ev.subtext, ev.big);
          break;

        case 'match_end':
          this.net.markMatchFinished();
          this.showResults(ev.rankings);
          break;
      }
    }
  }

  private positionHud(element: HTMLElement, x: number, y: number): void {
    const left = `${Math.round(x * 100) / 100}px`;
    const top = `${Math.round(y * 100) / 100}px`;
    if (element.style.left !== left) element.style.left = left;
    if (element.style.top !== top) element.style.top = top;
  }

  private syncHudPositions(): void {
    const centerPos = this.arena.getCenterHubScreenAnchor();
    this.positionHud(this.centerHubEl, centerPos.x, centerPos.y);

    for (let i = 0; i < 4; i++) {
      const anchor = this.arena.getPitScreenAnchor(i as PitId);
      const el = this.pitBadgeEls[i];
      this.positionHud(el, anchor.x, anchor.y);
    }
  }

  private updateHUD(): void {
    const rem = Math.ceil(this.sim.getTimeRemaining());
    if (this.timerTextEl.textContent !== String(rem)) this.timerTextEl.textContent = String(rem);
    this.timerRingEl.classList.toggle('urgent', rem <= 10 && this.sim.isPlayable());
    this.timerRingEl.classList.toggle('ffa', this.sim.diagonalsOpen);

    this.syncHudPositions();

    if (performance.now() > this.hubOverrideUntil && this.sim.isPlayable()) {
      if (this.sim.diagonalsOpen) {
        const icon = this.sim.phase === 'frenzy' ? '🔥' : '⚡';
        const text = this.sim.phase === 'frenzy' ? 'FRENZY!' : 'ALL OPEN';
        if (this.hubIconEl.textContent !== icon) this.hubIconEl.textContent = icon;
        if (this.hubTextEl.textContent !== text) this.hubTextEl.textContent = text;
        this.hubTextEl.style.color = '#ffe033';
      } else {
        if (this.hubIconEl.textContent !== '🔒') this.hubIconEl.textContent = '🔒';
        if (this.hubTextEl.textContent !== 'LOCKED') this.hubTextEl.textContent = 'LOCKED';
        this.hubTextEl.style.color = '#a6bcf0';
      }
    }

    const human = this.sim.players[this.sim.humanPitId];
    if (this.streakCountEl.textContent !== `${human.streak} STREAK`) this.streakCountEl.textContent = `${human.streak} STREAK`;
    if (this.multBadgeEl.textContent !== `×${human.multiplier}`) this.multBadgeEl.textContent = `×${human.multiplier}`;
    this.streakCardEl.classList.toggle('hot', human.multiplier >= 3 && human.multiplier < 5);
    this.streakCardEl.classList.toggle('blazing', human.multiplier >= 5);

    if (human.multiplier > this.lastMult) {
      this.multBadgeEl.classList.add('pop');
      if (this.multPopTimer !== null) window.clearTimeout(this.multPopTimer);
      this.multPopTimer = window.setTimeout(() => {
        this.multBadgeEl.classList.remove('pop');
        this.multPopTimer = null;
      }, 180);
    }
    this.lastMult = human.multiplier;

    const prog = nextMultiplierProgress(human.streak);
    this.streakFillEl.style.width = `${Math.round(prog.ratio * 100)}%`;

    const nowMs = performance.now();
    for (let i = 0; i < 4; i++) {
      const pitId = i as PitId;
      const el = this.pitBadgeEls[i];

      const p = this.sim.players[pitId];
      const load = this.sim.getPitLoadCount(pitId);
      const hasBomb = this.sim.balls.some(
        (b) => b.pitId === pitId && b.state !== 'flying' && b.kind === 'bomb'
      );
      const danger = load >= MAX_PIT_CAPACITY - 3;

      let mood: MascotMood = 'idle';
      const ov = this.pitMoodOverrides[i];
      if (nowMs < ov.until) {
        mood = ov.mood;
      } else if (hasBomb || danger) {
        mood = 'panic';
      } else if (p.multiplier >= 4) {
        mood = 'smug';
      }

      el.classList.toggle('danger', danger && mood === 'panic');

      if (mood === 'panic' && this.pitCurrentMood[i] !== 'panic') {
        this.pitEyeNextAt[i] = Math.min(this.pitEyeNextAt[i], nowMs + 320);
      }

      // On Green (pit 2), idle-alt is the Home Hub select wink (finger-gun), so skip in-game idle swap
      const altSrc =
        pitId === 2 && mood === 'idle' ? undefined : PITS[pitId].mascotAltSprites?.[mood];
      let useAlt = false;
      if (altSrc) {
        if (nowMs >= this.pitEyeNextAt[i]) {
          const holdMs = mood === 'panic' ? 220 : 280;
          const gapMs = mood === 'panic' ? 650 + Math.random() * 550 : 2400 + Math.random() * 2400;
          this.pitEyeEndAt[i] = nowMs + holdMs;
          this.pitEyeNextAt[i] = this.pitEyeEndAt[i] + gapMs;
        }
        useAlt = nowMs < this.pitEyeEndAt[i];
      }

      const desiredSrc = useAlt && altSrc ? altSrc : PITS[pitId].mascotSprites[mood];
      if (mood !== this.pitCurrentMood[i] || desiredSrc !== this.pitCurrentSrc[i]) {
        this.pitCurrentMood[i] = mood;
        this.pitCurrentSrc[i] = desiredSrc;
        const imgEl = el.querySelector('.pit-mascot') as HTMLImageElement;
        imgEl.src = desiredSrc;
        el.classList.toggle('mood-panic', mood === 'panic');
        el.classList.toggle('mood-smug', mood === 'smug');
        el.classList.toggle('mood-soot', mood === 'soot');
        el.classList.toggle('mood-cheer', mood === 'cheer');
      }

      const scoreEl = el.querySelector('[data-score]')!;
      if (scoreEl.textContent !== String(p.score)) scoreEl.textContent = String(p.score);
    }
  }

  private renderRewardRibbon(): void {
    const r = this.lastRewardSummary;
    const ribbon = document.getElementById('reward-ribbon')!;
    if (!r) {
      ribbon.innerHTML = '';
      return;
    }
    const totalCoins = r.doubled ? r.baseCoins * 2 : r.baseCoins;
    const tSign = r.trophyDelta >= 0 ? `+${r.trophyDelta}` : `${r.trophyDelta}`;
    const trophySvg = `<svg class="chip-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v5a6 6 0 0 1-12 0V4z" fill="#ffe033" stroke="#09122e" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 15v4M8 19h8" fill="none" stroke="#ffe033" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    ribbon.innerHTML = `
      <span class="reward-chip"><img class="coin-img small" src="./coin.webp" alt="" /><span>+${totalCoins}</span></span>
      <span class="reward-chip">${trophySvg}<span>${tSign}</span></span>
      ${r.rankUpTo ? `<span class="reward-chip rankup">RANK UP: ${r.rankUpTo.name}!</span>` : ''}
    `;
  }

  private showResults(rankings: PlayerRanking[]): void {
    this.updateAdButtons();
    this.input.clearGrab();
    this.mascotFx.clear();
    this.centerHubEl.classList.add('hidden');

    // Recompute local isHuman & display name so Remote Clients ALWAYS see their own rank, coins & YOU badge!
    const localHumanPit = this.sim.humanPitId;
    const localRankings = rankings.map((r) => {
      const isMe = r.pitId === localHumanPit;
      const cfg = PITS[r.pitId];
      return {
        ...r,
        isHuman: isMe,
        name: isMe ? 'YOU' : cfg.name === 'YOU' ? 'PLAYER' : cfg.name,
      };
    });

    const humanRank = localRankings.find((r) => r.isHuman) ?? localRankings[0];
    const headline = document.getElementById('results-headline')!;
    const pillarsEl = document.getElementById('podium-pillars')!;

    if (humanRank.rank === 1) {
      headline.textContent = 'BISH BASH CHAMPION!';
      headline.style.color = '#ffe033';
      this.sfx.playCoinChime();
      sdk.happytime();
    } else if (humanRank.rank === 2) {
      headline.textContent = '2ND PLACE!';
      headline.style.color = '#e6f0ff';
    } else {
      headline.textContent = `#${humanRank.rank} — REMATCH!`;
      headline.style.color = '#ff7b6b';
    }

    this.lastRewardSummary = this.meta.recordMatchResult({
      rank: humanRank.rank,
      finalScore: humanRank.finalScore,
      matches: humanRank.correctDeliveries ?? 0,
      bombEscapes: humanRank.bombEscapes ?? 0,
      maxStreak: humanRank.maxStreak ?? 0,
      cleanSweeps: humanRank.cleanSweeps ?? 0,
    });

    if (this.sim.config.isDaily && this.sim.config.dailyDateStr) {
      const dKey = `bbb_daily_${this.sim.config.dailyDateStr}`;
      const prevDaily = Number(sdk.readStorage(dKey) || '0');
      if (humanRank.finalScore > prevDaily) {
        sdk.writeStorage(dKey, String(humanRank.finalScore));
      }
    }

    const doubleBtn = document.getElementById('btn-double-coins') as HTMLButtonElement;
    doubleBtn.disabled = false;
    const playSvg = `<svg class="btn-play-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="#ffffff" stroke="#09122e" stroke-width="2.4"/><polygon points="10,8.5 16.5,12 10,15.5" fill="#09122e"/></svg>`;
    doubleBtn.querySelector('.mode-title')!.innerHTML = `${playSvg}<span>2× COINS (+${this.lastRewardSummary.baseCoins})</span>`;
    this.renderRewardRibbon();
    this.refreshHomeMetaUI();

    const visualOrder = [localRankings[1], localRankings[0], localRankings[2], localRankings[3]].filter(Boolean);
    const rankLabels = ['1ST', '2ND', '3RD', '4TH'];

    pillarsEl.innerHTML = visualOrder
      .map((r) => {
        const pitCfg = PITS[r.pitId];
        const podiumMood: MascotMood =
          r.rank === 1 ? 'cheer' : r.rank === 2 ? 'smug' : r.rank === 3 ? 'idle' : 'soot';
        return `
        <div class="pillar-col rank-${r.rank} mood-${podiumMood}" data-podium-mood="${podiumMood}" data-podium-id="podium-${r.pitId}" style="--p-color:${r.hex}">
          <div class="pit-mascot-wrap">
            <img class="pillar-mascot" src="${pitCfg.mascotSprites[podiumMood]}" alt="${r.name}" />
          </div>
          <div class="pillar-block">
            <div class="pillar-medal rank-badge-${r.rank}">${rankLabels[r.rank - 1]}</div>
            <div class="pillar-name">${r.name}</div>
            <div class="pillar-score">${r.finalScore}</div>
            <div class="pillar-pen">${r.ballPenalty > 0 ? `−${r.ballPenalty} left` : 'Clean!'}</div>
          </div>
        </div>`;
      })
      .join('');

    this.resultsOverlay.classList.remove('hidden');
    this.updateMetaBarVisibility();
  }

  private checkFirstBombInHumanPit(): void {
    if (this.seenBombTeach || !this.sim.isPlayable()) return;
    const humanId = this.sim.humanPitId;
    const bomb = this.sim.balls.find(
      (b) =>
        b.kind === 'bomb' &&
        b.pitId === humanId &&
        (b.state === 'in_pit' || (b.state === 'dropping' && b.y <= 2.4))
    );
    if (!bomb) return;

    this.seenBombTeach = true;
    sdk.writeStorage(TEACH_BOMB_KEY, '1');
    const cfg = PITS[humanId];
    // Non-blocking floating callout so the player is NEVER frozen or blocked from flicking the bomb!
    this.spawnScorePopup(
      cfg.x + bomb.lx,
      cfg.z + bomb.lz - 0.9,
      'FLICK BOMB!',
      '#ff4759',
      'TAP OR FLICK OUT!',
      true
    );
    this.flashCenterHub('!', 'HOT POTATO!', '#ff4759', 1400);
  }

  private collectMascotFxAnchors(): MascotAnchor[] {
    const anchors: MascotAnchor[] = [];
    if (!this.resultsOverlay.classList.contains('hidden')) {
      const cols = this.resultsOverlay.querySelectorAll<HTMLElement>('[data-podium-mood]');
      cols.forEach((col) => {
        const img = col.querySelector<HTMLElement>('.pillar-mascot');
        if (!img) return;
        const rect = img.getBoundingClientRect();
        if (rect.width <= 0) return;
        anchors.push({
          id: col.dataset.podiumId || 'podium',
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          radius: rect.height * 0.5,
          mood: (col.dataset.podiumMood as MascotMood) || 'idle',
        });
      });
      return anchors;
    }

    if (this.sim.phase !== 'idle' && !this.pitHudLayer.classList.contains('hidden')) {
      for (let i = 0; i < 4; i++) {
        let cached = this.cachedPitMascotRects[i];
        if (!cached) {
          const img = this.pitBadgeEls[i]?.querySelector<HTMLElement>('.pit-mascot');
          if (!img) continue;
          const rect = img.getBoundingClientRect();
          if (rect.width <= 0) continue;
          cached = {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5,
            radius: rect.height * 0.5,
          };
          this.cachedPitMascotRects[i] = cached;
        }
        anchors.push({
          id: `pit-${i}`,
          x: cached.x,
          y: cached.y,
          radius: cached.radius,
          mood: this.pitCurrentMood[i],
        });
      }
    }
    return anchors;
  }

  private updateOnboardingCue(): void {
    if (this.sim.phase === 'idle' || this.sim.phase === 'finished') {
      this.firstFlickLayer.classList.add('hidden');
      return;
    }
    const humanId = this.sim.humanPitId;
    const humanCfg = PITS[humanId];

    // Real In-Game Interactive First-Flick Hand (stepped cleanly off ball, landing inside target trampoline!)
    if (this.sim.awaitingFirstFlick && !this.pausedForSettings && !this.pausedForTeach) {
      const ball = this.sim.balls.find(
        (b) => b.pitId === humanId && b.state === 'in_pit' && b.targetPit !== null
      );
      if (ball && ball.targetPit !== null) {
        const toCfg = PITS[ball.targetPit];
        // Detached from the ball's bob/drift: rock-steady line centred along the pit-to-pit lane!
        const fromPt = this.arena.projectWorldToScreen(humanCfg.x, 0.7, humanCfg.z);
        const toPt = this.arena.projectWorldToScreen(toCfg.x, 0.7, toCfg.z);
        const dx = toPt.x - fromPt.x;
        const dy = toPt.y - fromPt.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;

        // Step cleanly off the start pit centre (+44px) and land clearly inside the target trampoline zone (-18px)
        const startX = fromPt.x + ux * 44;
        const startY = fromPt.y + uy * 44;
        const endX = toPt.x - ux * 18;
        const endY = toPt.y - uy * 18;

        this.firstFlickLine.setAttribute('x1', String(startX));
        this.firstFlickLine.setAttribute('y1', String(startY));
        this.firstFlickLine.setAttribute('x2', String(endX));
        this.firstFlickLine.setAttribute('y2', String(endY));
        this.firstFlickLine.setAttribute('stroke', toCfg.hex);

        const phase = (performance.now() % 1350) / 1350;
        const t = phase < 0.7 ? phase / 0.7 : 1;
        const ease = 1 - Math.pow(1 - t, 2);
        const hx = fromPt.x + (endX - fromPt.x) * ease;
        const hy = fromPt.y + (endY - fromPt.y) * ease;
        this.firstFlickHand.style.left = `${hx}px`;
        this.firstFlickHand.style.top = `${hy}px`;
        this.firstFlickHand.style.opacity = phase > 0.85 ? String((1 - phase) / 0.15) : '1';
        this.firstFlickLayer.classList.remove('hidden');
      } else {
        this.firstFlickLayer.classList.add('hidden');
      }
    } else {
      if (!this.seenFirstFlick && this.sim.phase === 'intro_boingers') {
        this.seenFirstFlick = true;
        sdk.writeStorage(TEACH_FLICK_KEY, '1');
      }
      this.firstFlickLayer.classList.add('hidden');
    }
  }

  private loop = (now: number): void => {
    const dt = Math.max(0, Math.min(0.05, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    // Batch DOM reads before gameplay/HUD writes to avoid a layout flush after every update.
    const fxAnchors = this.collectMascotFxAnchors();

    const isPaused = this.pausedForTeach || this.pausedForSettings || this.pausedForNetwork;
    if (!isPaused) {
      if (this.isOnlineClient) {
        // Remote client: smoothly interpolate flights between 20 Hz host snapshots & drain local UI popups (e.g. NO RETURN!)
        this.sim.stepClientVisuals(dt);
        const localEvents = this.sim.drainEvents();
        if (localEvents.length > 0) this.handleEvents(localEvents);
      } else {
        this.sim.step(dt);
        const diff = Math.min(1, this.meta.profile.trophies / 1200);
        const humanSeats = this.isOnlineHost ? this.net.getHumanSeatSet() : undefined;
        this.bots.update(this.sim, dt, diff, humanSeats);
        const events = this.sim.drainEvents();
        this.handleEvents(events);
        if (this.isOnlineHost) {
          this.net.broadcastEvents(events);
          if (this.sim.phase !== 'finished' && this.sim.phase !== 'idle' && now - this.lastNetSnapAt >= 50) {
            this.lastNetSnapAt = now;
            this.net.broadcastSnapshot(this.sim.buildNetworkSnapshot());
          }
        }
      }
      this.input.validateGrab();
      this.checkFirstBombInHumanPit();
      this.updateOnboardingCue();
    }
    this.arena.sync(this.sim, isPaused ? 0 : dt);

    if (!isPaused && this.sim.phase !== 'idle' && this.sim.phase !== 'finished') {
      this.updateHUD();
    }

    this.mascotFx.updateAndDraw(fxAnchors, isPaused ? 0 : dt);
    requestAnimationFrame(this.loop);
  };
}

new BishBashBoomApp();
