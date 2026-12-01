import * as THREE from 'three';
import { currentRenderBudget } from './budget';
import { burnFuse, createPitGauges, FUSE_RADIAL_SEGMENTS, FUSE_STEPS } from './geometry';
import {
  MAX_PIT_CAPACITY,
  PITS,
  PIT_RADIUS,
  PIT_WALL_HEIGHT,
} from '../game/constants';
import { ARENA_THEMES, type ArenaThemeId, type BallStyleId } from '../game/meta';
import type { BrawlSimulation } from '../game/simulation';
import type { BallEntity, PitId } from '../game/types';
import {
  createArenaFloorTexture,
  createBombTexture,
  createPlasticBallTextures,
  createSparkSpriteTexture,
} from './textures';

interface BallVisual {
  group: THREE.Group;
  mesh: THREE.Mesh;
  shadow: THREE.Mesh;
  trailDots?: THREE.Mesh[];
  bombRig?: THREE.Group;
  fuseMesh?: THREE.Mesh;
  fuseCurve?: THREE.QuadraticBezierCurve3;
  fuseSpark?: THREE.Sprite;
  bombShader?: THREE.ShaderMaterial;
  lastBurnBucket?: number;
  kind: BallEntity['kind'];
  targetPit: PitId | null;
}

interface Particle {
  mesh: THREE.Mesh;
  sharedMat: boolean;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

interface FloorRipple {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  initialOpacity: number;
}

/**
 * Real Three.js PBR MeshPhysicalMaterial for balls:
 * - Participates in real PCFSoftShadowMap (balls physically cast & receive shadows on each other!)
 * - Reflects a multi-panel procedural studio environment map (no identical copy-paste light spot!)
 * - Uses Three.js built-in physically-based thin-film iridescence + clearcoat for genuine 3D depth.
 */
function createPhysicalBallMaterial(
  baseHex: number,
  colourName: string,
  emblemMap: THREE.Texture
): THREE.MeshPhysicalMaterial {
  let iridRange: [number, number] = [180, 400];
  let emissiveHex = baseHex;

  switch (colourName) {
    case 'RED':
      iridRange = [150, 340];
      break;
    case 'YELLOW':
      iridRange = [180, 380];
      break;
    case 'GREEN':
      iridRange = [200, 420];
      break;
    case 'BLUE':
      emissiveHex = 0x147eff; // Vivid electric royal blue matching Blue brawler (zero drift!)
      iridRange = [220, 460];
      break;
  }

  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: emblemMap,
    emissive: emissiveHex,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    iridescence: 0.78,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: iridRange,
    envMapIntensity: 1.15,
  });
}

function createGoldenBallMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffd726,
    emissive: 0x6b4500,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.82,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    iridescence: 0.9,
    iridescenceIOR: 1.4,
    iridescenceThicknessRange: [160, 380],
    envMapIntensity: 1.45,
  });
}

/**
 * A1 Premium glossy charcoal toy-bomb shader with glowing heat-pulse as fuse runs down.
 */
function createGlossyBombMaterial(bombMap: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: bombMap },
      uHeat: { value: 0.0 },
    },
    vertexShader: `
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
    `,
    fragmentShader: `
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
    `,
  });
}

export class ArenaScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.OrthographicCamera;

  private ballVisuals = new Map<number, BallVisual>();
  private particles: Particle[] = [];
  private particlePool: Particle[] = [];
  private budget = currentRenderBudget();
  private pitGauges = createPitGauges();
  private ripples: FloorRipple[] = [];
  private rippleGeo = new THREE.RingGeometry(0.76, 1.0, 32);

  private floorMaterial!: THREE.MeshStandardMaterial;
  private pitFloorMaterials: THREE.MeshStandardMaterial[] = [];
  private pitCollarMaterials: THREE.MeshStandardMaterial[] = [];
  private pitGroups: THREE.Group[] = [];
  private pitRimMaterials: THREE.MeshStandardMaterial[] = [];
  private pitInnerGlowMaterials: THREE.MeshBasicMaterial[] = [];
  private pitFillMeshes: THREE.Mesh[] = [];
  private pitLastFillCount: number[] = [-1, -1, -1, -1];
  private diagonalRailMeshes: THREE.Mesh[] = [];
  private diagonalDashGroups: THREE.Group[] = [];
  private diagonalRailMaterials: THREE.MeshStandardMaterial[] = [];
  private centerCoreMat!: THREE.MeshStandardMaterial;
  private centerRingMesh!: THREE.Mesh;
  private centerLight!: THREE.PointLight;
  /** Pre-allocated bomb firelights so adding/removing bombs NEVER triggers WebGL shader recompilation! */
  private bombLightPool: THREE.PointLight[] = [];

  private aimGroup = new THREE.Group();
  private aimSelectRing!: THREE.Mesh;
  private hoverRing!: THREE.Mesh;
  private hoverRingMat!: THREE.MeshBasicMaterial;
  private aimChevron!: THREE.Mesh;
  private aimFlickX = 0;
  private aimFlickZ = 0;

  private sphereGeo = new THREE.SphereGeometry(1, 44, 34);
  private shadowGeo = new THREE.CircleGeometry(1, 24);
  private particleGeo = new THREE.SphereGeometry(0.15, 10, 8);
  private sparkMaterials: THREE.MeshBasicMaterial[] = [
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    new THREE.MeshBasicMaterial({ color: 0xffe44d }),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a }),
  ];
  private burstMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
  private ripplePool: THREE.Mesh[] = [];
  private shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  private plasticMaterials: THREE.MeshPhysicalMaterial[] = [];
  private goldenMaterial!: THREE.MeshPhysicalMaterial;
  private trailMaterials: Map<string, THREE.MeshBasicMaterial> = new Map();
  private bombTexture!: THREE.CanvasTexture;
  private sparkTexture!: THREE.CanvasTexture;

  private shakeAmount = 0;
  private baseCamPos = new THREE.Vector3(0, 26, 0);
  private clockTime = 0;
  private viewportW = window.innerWidth;
  private viewportH = window.innerHeight;
  private projVec = new THREE.Vector3();

  constructor(private container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1b4a);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.5, 60);
    this.camera.up.set(0, 0, -1);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x0c1b4a, 1);
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.budget.pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    container.appendChild(this.renderer.domElement);

    this.initStudioEnv();
    this.initMaterials();
    this.initLights();
    this.buildArena();
    this.buildAimPreview();
    for (let i = 0; i < this.budget.particles; i++) {
      this.particlePool.push({ mesh: new THREE.Mesh(this.particleGeo, this.sparkMaterials[0]), sharedMat: true,
        vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0, rotSpeed: 0 });
    }

    window.addEventListener('resize', this.handleResize);
    this.handleResize();
    this.warmUpBombShaders();
  }

  /**
   * Pre-compile the custom GLSL bomb shader and spark SpriteMaterial at boot
   * so the first bomb spawn never triggers a synchronous Metal/WebGL shader stall on iOS Safari.
   */
  private warmUpBombShaders(): void {
    const warmGroup = new THREE.Group();
    warmGroup.position.set(0, -100, 0);
    const warmBombMat = createGlossyBombMaterial(this.bombTexture);
    const warmBomb = new THREE.Mesh(this.sphereGeo, warmBombMat);
    const warmSpriteMat = new THREE.SpriteMaterial({
      map: this.sparkTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const warmSprite = new THREE.Sprite(warmSpriteMat);
    warmGroup.add(warmBomb, warmSprite);
    this.scene.add(warmGroup);
    this.renderer.compile(this.scene, this.camera);
    this.scene.remove(warmGroup);
    warmBombMat.dispose();
    warmSpriteMat.dispose();
  }

  /**
   * Procedural 4-panel studio softbox environment map (0 KB, zero external HDRI).
   * Gives MeshPhysicalMaterial balls real varied studio reflections from every angle!
   */
  private initStudioEnv(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b1636);

    const panels: [number, [number, number, number], [number, number]][] = [
      [0xfff5e4, [-9, 10, -7], [11, 7]],   // warm key softbox
      [0xcce8ff, [10, 9, 6], [10, 7]],     // cool fill softbox
      [0xffffff, [0, 14, 0], [6, 6]],      // overhead studio ring
      [0xffe0b2, [8, 6, -9], [8, 5]],      // warm accent kicker
      [0x9cc8ff, [-9, 5, 8], [8, 5]],      // cool opposite rim
    ];
    for (const [hex, pos, [pw, ph]] of panels) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide })
      );
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    }

    const rt = pmrem.fromScene(envScene, 0.03);
    this.scene.environment = rt.texture;
    pmrem.dispose();
    envScene.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      }
    });
  }

  private initMaterials(): void {
    this.plasticMaterials = PITS.map((pit) => {
      const { map } = createPlasticBallTextures(pit);
      return createPhysicalBallMaterial(pit.hexNum, pit.colourName, map);
    });
    this.goldenMaterial = createGoldenBallMaterial();

    this.bombTexture = createBombTexture();
    this.sparkTexture = createSparkSpriteTexture();
  }

  private initLights(): void {
    const hemi = new THREE.HemisphereLight(0xdceaff, 0x0c1324, 0.6);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.55);
    key.position.set(-7.5, 19, -6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(this.budget.shadowSize, this.budget.shadowSize);
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 42;
    const d = 12.5;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    this.centerLight = new THREE.PointLight(0xffd426, 0.4, 14, 1.6);
    this.centerLight.position.set(0, 1.6, 0);
    this.scene.add(this.centerLight);

    // Pre-allocate 2 bomb firelights (intensity 0 when unused -> zero runtime shader recompiles!)
    for (let i = 0; i < this.budget.bombLights; i++) {
      const bl = new THREE.PointLight(0xff7722, 0, 4.2, 2);
      bl.position.set(0, -10, 0);
      this.scene.add(bl);
      this.bombLightPool.push(bl);
    }
  }

  private buildArena(): void {
    const floorTex = createArenaFloorTexture();
    this.floorMaterial = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), this.floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Adjacent open lane tracks (always open — crisp glowing teal/blue tracks)
    const adjPairs: [PitId, PitId][] = [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
    ];
    for (const [a, b] of adjPairs) {
      this.buildAdjacentLane(PITS[a], PITS[b]);
    }

    // Diagonal lanes: solid glowing golden bridge when OPEN, dashed locked indicators when CLOSED
    this.buildDiagonalLane(PITS[0], PITS[3]);
    this.buildDiagonalLane(PITS[1], PITS[2]);

    // Center Reactor Hub (hosts live in-game messages!)
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.92, 0.34, 40),
      new THREE.MeshStandardMaterial({
        color: 0x162036,
        roughness: 0.42,
        metalness: 0.5,
      })
    );
    base.position.y = 0.14;
    base.receiveShadow = true;
    this.scene.add(base);

    this.centerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x1f2c48,
      emissive: new THREE.Color(0x16223b),
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.35,
    });
    const centerCore = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.48, 0.38, 40),
      this.centerCoreMat
    );
    centerCore.position.y = 0.16;
    this.scene.add(centerCore);

    this.centerRingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.12, 14, 48),
      new THREE.MeshStandardMaterial({
        color: 0x5c73a3,
        emissive: new THREE.Color(0x304570),
        emissiveIntensity: 0.6,
        roughness: 0.25,
        metalness: 0.6,
      })
    );
    this.centerRingMesh.rotation.x = Math.PI / 2;
    this.centerRingMesh.position.y = 0.36;
    this.scene.add(this.centerRingMesh);

    // 4 BIG identical trampoline circular pits
    for (const pit of PITS) {
      const group = new THREE.Group();
      group.position.set(pit.x, 0, pit.z);
      this.pitGroups.push(group);

      const pitFloorMat = new THREE.MeshStandardMaterial({
        color: 0x0d1736,
        roughness: 0.72,
        metalness: 0.14,
      });
      this.pitFloorMaterials.push(pitFloorMat);
      const pitFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(PIT_RADIUS, PIT_RADIUS, 0.12, 60),
        pitFloorMat
      );
      pitFloor.position.y = -0.05;
      pitFloor.receiveShadow = true;
      group.add(pitFloor);

      // Subtle trampoline center target circle on pit bed
      const bedMark = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.06, 40),
        new THREE.MeshBasicMaterial({
          color: pit.hexNum,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      );
      bedMark.rotation.x = -Math.PI / 2;
      bedMark.position.y = 0.02;
      bedMark.renderOrder = 1;
      group.add(bedMark);

      const innerGlowMat = new THREE.MeshBasicMaterial({
        color: pit.hexNum,
        transparent: true,
        opacity: pit.isHuman ? 0.22 : 0.12,
        depthWrite: false,
      });
      this.pitInnerGlowMaterials.push(innerGlowMat);
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(PIT_RADIUS - 0.44, PIT_RADIUS - 0.08, 60),
        innerGlowMat
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.03;
      innerRing.renderOrder = 2;
      group.add(innerRing);

      // Peripheral fullness gauge arc inside the trampoline edge!
      const fillMesh = new THREE.Mesh(
        this.pitGauges[0],
        new THREE.MeshBasicMaterial({
          color: pit.hexNum,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      fillMesh.rotation.x = -Math.PI / 2;
      fillMesh.position.y = 0.04;
      fillMesh.renderOrder = 3;
      this.pitFillMeshes.push(fillMesh);
      group.add(fillMesh);

      const collarMat = new THREE.MeshStandardMaterial({
        color: 0x162756,
        roughness: 0.42,
        metalness: 0.45,
      });
      this.pitCollarMaterials.push(collarMat);
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(PIT_RADIUS + 0.12, 0.38, 18, 64),
        collarMat
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.24;
      collar.castShadow = true;
      collar.receiveShadow = true;
      group.add(collar);

      const rimMat = new THREE.MeshStandardMaterial({
        color: pit.hexNum,
        emissive: new THREE.Color(pit.hexNum),
        emissiveIntensity: pit.isHuman ? 0.55 : 0.38,
        roughness: 0.26,
        metalness: 0.1,
      });
      this.pitRimMaterials.push(rimMat);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(PIT_RADIUS + 0.04, 0.24, 18, 64),
        rimMat
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = PIT_WALL_HEIGHT * 0.62;
      rim.castShadow = true;
      group.add(rim);

      // Tactile trampoline pad stitch ribs around the rim
      const ribGeo = new THREE.BoxGeometry(0.11, 0.1, 0.52);
      const ribMat = new THREE.MeshStandardMaterial({
        color: 0x0b1533,
        roughness: 0.5,
      });
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.position.set(
          Math.cos(a) * (PIT_RADIUS + 0.04),
          PIT_WALL_HEIGHT * 0.88,
          Math.sin(a) * (PIT_RADIUS + 0.04)
        );
        rib.rotation.y = -a + Math.PI / 2;
        group.add(rib);
      }

      this.scene.add(group);
    }
  }

  private buildAdjacentLane(_a: (typeof PITS)[number], _b: (typeof PITS)[number]): void {
    // Minimalist clean floor (Blumgi style): adjacent pits read naturally without flat green bridge bars
  }

  private buildDiagonalLane(a: (typeof PITS)[number], b: (typeof PITS)[number]): void {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dz);
    const length = dist - PIT_RADIUS * 1.9;
    const midX = (a.x + b.x) / 2;
    const midZ = (a.z + b.z) / 2;
    const angle = Math.atan2(dx, dz);

    // Sleek animated glowing floor chevrons (shown ONLY when Free-For-All is OPEN — zero fake yellow bars!)
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffe44d,
      emissive: new THREE.Color(0xffb800),
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.78,
      roughness: 0.25,
      depthWrite: false,
    });
    this.diagonalRailMaterials.push(mat);

    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.34);
    chevShape.lineTo(0.42, -0.14);
    chevShape.lineTo(0.24, -0.28);
    chevShape.lineTo(0, 0.0);
    chevShape.lineTo(-0.24, -0.28);
    chevShape.lineTo(-0.42, -0.14);
    chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);

    const chevGroup = new THREE.Group();
    chevGroup.position.set(midX, 0.04, midZ);
    chevGroup.rotation.y = angle;
    chevGroup.visible = false;

    const offsets = [-length * 0.38, -length * 0.24, length * 0.24, length * 0.38];
    for (const zOff of offsets) {
      const m = new THREE.Mesh(chevGeo, mat);
      m.rotation.x = -Math.PI / 2;
      if (zOff < 0) m.rotation.z = Math.PI;
      m.position.set(0, 0, zOff);
      m.renderOrder = 2;
      chevGroup.add(m);
    }

    this.diagonalRailMeshes.push(chevGroup as unknown as THREE.Mesh);
    this.scene.add(chevGroup);

    // Clean empty group for locked state (floor stays crisp & uncluttered when locked!)
    const dashGroup = new THREE.Group();
    dashGroup.visible = false;
    this.diagonalDashGroups.push(dashGroup);
  }

  private buildAimPreview(): void {
    this.aimSelectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 0.98, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.aimSelectRing.rotation.x = -Math.PI / 2;
    this.aimSelectRing.position.y = 0.12;
    this.aimSelectRing.renderOrder = 5;
    this.aimSelectRing.visible = false;
    this.aimGroup.add(this.aimSelectRing);

    this.hoverRingMat = new THREE.MeshBasicMaterial({
      color: 0xffe033,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.hoverRing = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.08, 28), this.hoverRingMat);
    this.hoverRing.rotation.x = -Math.PI / 2;
    this.hoverRing.position.y = 0.11;
    this.hoverRing.renderOrder = 4;
    this.hoverRing.visible = false;
    this.aimGroup.add(this.hoverRing);

    const shape = new THREE.Shape();
    shape.moveTo(0, 0.42);
    shape.lineTo(-0.32, -0.18);
    shape.lineTo(0, -0.02);
    shape.lineTo(0.32, -0.18);
    shape.closePath();
    const chevGeo = new THREE.ShapeGeometry(shape);
    this.aimChevron = new THREE.Mesh(
      chevGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.aimChevron.rotation.x = -Math.PI / 2;
    this.aimChevron.position.y = 0.72;
    this.aimChevron.renderOrder = 6;
    this.aimChevron.visible = false;
    this.aimGroup.add(this.aimChevron);

    this.scene.add(this.aimGroup);
  }

  public setAimPreview(ball: BallEntity | null, flickDirX = 0, flickDirZ = 0): void {
    this.aimFlickX = flickDirX;
    this.aimFlickZ = flickDirZ;
    if (!ball) {
      this.aimSelectRing.visible = false;
      this.aimChevron.visible = false;
      return;
    }

    const fromCfg = PITS[ball.pitId];
    const pose = ball.visual ?? ball;
    const bx = fromCfg.x + pose.lx;
    const bz = fromCfg.z + pose.lz;

    this.aimSelectRing.visible = true;
    this.aimSelectRing.position.set(bx, 0.12, bz);
    const s = ball.radius * 1.32;
    this.aimSelectRing.scale.set(s, s, 1);

    const len = Math.hypot(flickDirX, flickDirZ);
    if (len < 0.25) {
      this.aimChevron.visible = false;
      return;
    }

    const nx = flickDirX / len;
    const nz = flickDirZ / len;
    this.aimChevron.visible = true;
    this.aimChevron.position.set(bx + nx * (ball.radius + 0.55), 0.72, bz + nz * (ball.radius + 0.55));
    this.aimChevron.rotation.set(-Math.PI / 2, 0, Math.atan2(-nx, -nz));
  }

  public setHoverBall(ball: BallEntity | null): void {
    if (!ball) {
      this.hoverRing.visible = false;
      return;
    }
    const cfg = PITS[ball.pitId];
    const pose = ball.visual ?? ball;
    this.hoverRing.visible = true;
    this.hoverRing.position.set(cfg.x + pose.lx, 0.11, cfg.z + pose.lz);
    const s = ball.radius * 1.38;
    this.hoverRing.scale.set(s, s, 1);
    this.hoverRingMat.color.setHex(ball.kind === 'bomb' ? 0xff4759 : 0xffe033);
  }

  public setArenaTheme(themeId: ArenaThemeId): void {
    const theme = ARENA_THEMES.find((t) => t.id === themeId) ?? ARENA_THEMES[0];
    this.scene.background = new THREE.Color(theme.bgHex);
    this.renderer.setClearColor(theme.bgHex, 1);
    const oldMap = this.floorMaterial.map;
    this.floorMaterial.map = createArenaFloorTexture(theme);
    this.floorMaterial.needsUpdate = true;
    oldMap?.dispose();

    for (const m of this.pitFloorMaterials) m.color.setHex(theme.pitBedHex);
    for (const m of this.pitCollarMaterials) m.color.setHex(theme.collarHex);
  }

  public setBallStyle(styleId: BallStyleId): void {
    this.plasticMaterials.forEach((mat, idx) => {
      const pit = PITS[idx];
      const oldMap = mat.map;
      const nextMap = createPlasticBallTextures(pit, styleId).map;
      mat.map = nextMap;
      oldMap?.dispose();

      const pitEmissive = pit.colourName === 'BLUE' ? 0x147eff : pit.hexNum;

      if (styleId === 'chrome') {
        mat.color.setHex(0xffffff);
        mat.metalness = 0.9;
        mat.roughness = 0.08;
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.05;
        mat.iridescence = 0.55;
        mat.emissive.setHex(pitEmissive);
        mat.emissiveMap = null;
        mat.emissiveIntensity = 0.14;
      } else if (styleId === 'neon') {
        mat.color.setHex(0xffffff);
        mat.metalness = 0.18;
        mat.roughness = 0.16;
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.08;
        mat.iridescence = 1.0;
        mat.emissive.setHex(0xffffff);
        mat.emissiveMap = nextMap;
        mat.emissiveIntensity = 0.85;
      } else if (styleId === 'billiard') {
        mat.color.setHex(0xffffff);
        mat.metalness = 0.04;
        mat.roughness = 0.06;
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.03;
        mat.iridescence = 0.12;
        mat.emissive.setHex(pitEmissive);
        mat.emissiveMap = null;
        mat.emissiveIntensity = 0.14;
      } else {
        mat.color.setHex(0xffffff);
        mat.metalness = 0.08;
        mat.roughness = 0.22;
        mat.clearcoat = 1.0;
        mat.clearcoatRoughness = 0.14;
        mat.iridescence = 0.78;
        mat.emissive.setHex(pitEmissive);
        mat.emissiveMap = null;
        mat.emissiveIntensity = 0.22;
      }
      mat.needsUpdate = true;
    });
  }

  public clearEffects(): void {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      if (!p.sharedMat) (p.mesh.material as THREE.Material).dispose();
      this.particlePool.push(p);
    }
    this.particles.length = 0;

    for (const rp of this.ripples) {
      this.scene.remove(rp.mesh);
      (rp.mesh.material as THREE.Material).dispose();
    }
    this.ripples.length = 0;

    this.shakeAmount = 0;
    this.camera.position.copy(this.baseCamPos);
    for (const bl of this.bombLightPool) bl.intensity = 0;
  }

  public spawnRipple(worldX: number, worldZ: number, hex: string, big = false): void {
    if (this.ripples.length > 28) return;
    const initialOpacity = big ? 0.72 : 0.48;
    let mesh = this.ripplePool.pop();
    if (mesh) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.set(hex);
      mat.opacity = initialOpacity;
    } else {
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: initialOpacity,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      mesh = new THREE.Mesh(this.rippleGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = 4;
    }
    mesh.position.set(worldX, 0.05, worldZ);
    const startScale = big ? 0.55 : 0.32;
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.ripples.push({
      mesh,
      life: 0,
      maxLife: big ? 0.42 : 0.28,
      startScale,
      endScale: big ? 2.6 : 1.35,
      initialOpacity,
    });
  }

  public triggerShake(amount: number): void {
    this.shakeAmount = Math.max(this.shakeAmount, amount);
  }

  public spawnBurst(worldX: number, worldZ: number, hex: string, count = 14, big = false): void {
    if (this.particlePool.length === 0) return;
    let mat = this.burstMaterialCache.get(hex);
    if (!mat) {
      const color = new THREE.Color(hex);
      mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });
      this.burstMaterialCache.set(hex, mat);
    }
    const allowed = Math.min(count, this.particlePool.length);
    for (let i = 0; i < allowed; i++) {
      const particle = this.particlePool.pop()!;
      const mesh = particle.mesh;
      mesh.material = mat;
      mesh.rotation.set(0, 0, 0);
      const scale = big ? 1.1 + Math.random() * 1.2 : 0.65 + Math.random() * 0.8;
      mesh.scale.setScalar(scale);
      mesh.position.set(worldX, 0.6, worldZ);
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = (big ? 5.5 : 3.4) + Math.random() * 4.5;
      Object.assign(particle, {
        vx: Math.cos(angle) * speed,
        vy: (big ? 5.5 : 3.5) + Math.random() * 4.5,
        vz: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        rotSpeed: (Math.random() - 0.5) * 12,
      });
      this.particles.push(particle);
    }
  }

  public sync(sim: BrawlSimulation, dt: number): void {
    this.clockTime += dt;

    // 1. Diagonal open vs closed lanes + Center Hub glow
    const ffaOpen = sim.diagonalsOpen;
    const warning = sim.ffaWarningSeconds > 0;
    const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * (warning ? 16 : 6));

    for (let i = 0; i < this.diagonalRailMeshes.length; i++) {
      this.diagonalRailMeshes[i].visible = ffaOpen;
      this.diagonalDashGroups[i].visible = !ffaOpen;
      if (ffaOpen) {
        this.diagonalRailMaterials[i].emissiveIntensity = 1.15 + pulse * 0.55;
      }
    }

    const ringMat = this.centerRingMesh.material as THREE.MeshStandardMaterial;
    if (ffaOpen) {
      this.centerCoreMat.color.setHex(0x3d2e08);
      this.centerCoreMat.emissive.setHex(0x9e7100);
      this.centerCoreMat.emissiveIntensity = 0.85 + pulse * 0.45;
      ringMat.color.setHex(0xffd426);
      ringMat.emissive.setHex(0xffb000);
      ringMat.emissiveIntensity = 1.4 + pulse * 0.4;
      this.centerLight.intensity = 2.2 + pulse * 0.8;
      this.centerRingMesh.rotation.z += dt * 3.2;
    } else if (warning) {
      this.centerCoreMat.color.setHex(0x3a250a);
      this.centerCoreMat.emissive.setHex(0xb85c00);
      this.centerCoreMat.emissiveIntensity = 0.6 + pulse * 0.9;
      ringMat.color.setHex(0xffae26);
      ringMat.emissive.setHex(0xff7700);
      ringMat.emissiveIntensity = 1.0 + pulse * 0.8;
      this.centerLight.intensity = 1.2 + pulse * 1.2;
      this.centerRingMesh.rotation.z += dt * 5.5;
    } else {
      this.centerCoreMat.color.setHex(0x1b2740);
      this.centerCoreMat.emissive.setHex(0x142038);
      this.centerCoreMat.emissiveIntensity = 0.55;
      ringMat.color.setHex(0x5c73a3);
      ringMat.emissive.setHex(0x2e426b);
      ringMat.emissiveIntensity = 0.5;
      this.centerLight.intensity = 0.35;
      this.centerRingMesh.rotation.z += dt * 0.35;
    }

    // 2. Pit rim flashes, trampoline physical recoil & peripheral fullness gauge
    for (let i = 0; i < 4; i++) {
      const pitId = i as PitId;
      const player = sim.players[pitId];
      const cfg = PITS[pitId];
      const load = sim.getPitLoadCount(pitId);
      const danger = load >= MAX_PIT_CAPACITY - 3;

      // Physical trampoline ring recoil flex + subtle rattle when near overflow!
      const recoilScale = 1 + Math.sin(player.rimRecoil * Math.PI) * 0.038;
      this.pitGroups[i].scale.set(recoilScale, 1, recoilScale);
      if (danger && sim.isPlayable()) {
        const rattle = 0.065;
        this.pitGroups[i].position.set(
          cfg.x + Math.sin(this.clockTime * 48 + i * 2) * rattle,
          0,
          cfg.z + Math.cos(this.clockTime * 54 + i) * rattle
        );
      } else {
        this.pitGroups[i].position.set(cfg.x, 0, cfg.z);
      }

      // Update peripheral rim fullness arc when load changes
      if (load !== this.pitLastFillCount[i]) {
        this.pitLastFillCount[i] = load;
        const fillMesh = this.pitFillMeshes[i];
        fillMesh.geometry = this.pitGauges[Math.min(MAX_PIT_CAPACITY, load)];
        fillMesh.visible = load > 0;
      }
      // Danger warning lives strictly on the dark pit floor gauge (NEVER shifts the outer ring hue!)
      const fillMat = this.pitFillMeshes[i].material as THREE.MeshBasicMaterial;
      fillMat.color.setHex(danger ? 0xffffff : cfg.hexNum);
      fillMat.opacity = danger ? 0.52 + 0.42 * Math.sin(this.clockTime * 18) : 0.46;

      const isHumanPit = pitId === sim.humanPitId;
      const rimMat = this.pitRimMaterials[i];
      if (player.rimFlash > 0.02) {
        rimMat.emissive.set(player.rimFlashColour);
        rimMat.emissiveIntensity = 0.5 + player.rimFlash * 1.4;
      } else if (danger) {
        // Keep pit ring 100% pure in its OWN colour (so Green never turns yellow!) — strobe brightness only
        const warnPulse = 0.5 + 0.5 * Math.sin(this.clockTime * 16);
        rimMat.emissive.setHex(cfg.hexNum);
        rimMat.emissiveIntensity = 0.35 + warnPulse * 0.95;
      } else {
        rimMat.emissive.setHex(cfg.hexNum);
        rimMat.emissiveIntensity = isHumanPit ? 0.58 : 0.36;
      }

      this.pitInnerGlowMaterials[i].opacity = danger
        ? 0.28 + 0.24 * Math.sin(this.clockTime * 16)
        : isHumanPit
          ? 0.22
          : 0.12;
    }

    // 3. Sync 3D ball meshes (and update pooled bomb lights + live grabbed-ball aim ring)
    const activeIds = new Set<number>();
    let bombLightIdx = 0;
    for (const bl of this.bombLightPool) bl.intensity = 0;

    for (const ball of sim.balls) {
      const pose = ball.visual ?? ball;
      activeIds.add(ball.id);
      let vis = this.ballVisuals.get(ball.id);
      if (!vis) {
        vis = this.createBallVisual(ball);
        this.ballVisuals.set(ball.id, vis);
      }

      let wx: number;
      let wz: number;
      let wy: number;

      if (ball.state === 'flying' && ball.flight) {
        const t = Math.min(1, Math.max(0, ball.visual?.flightT ?? ball.flight.t));
        wx = THREE.MathUtils.lerp(ball.flight.startX, ball.flight.endX, t);
        wz = THREE.MathUtils.lerp(ball.flight.startZ, ball.flight.endZ, t);
        wy = ball.radius + Math.sin(t * Math.PI) * ball.flight.arcHeight;

        // Zero-allocation pooled glowing comet trail (eliminates per-frame TubeGeometry GC churn!)
        const tailStartT = Math.max(0, t - 0.32);
        if (t - tailStartT > 0.03) {
          if (!vis.trailDots) {
            const trailHex =
              ball.kind === 'bomb'
                ? '#ff6a2b'
                : ball.kind === 'golden'
                  ? '#ffe033'
                  : PITS[ball.targetPit ?? 0].hex;
            let tMat = this.trailMaterials.get(trailHex);
            if (!tMat) {
              tMat = new THREE.MeshBasicMaterial({
                color: trailHex,
                transparent: true,
                opacity: 0.52,
                depthWrite: false,
              });
              this.trailMaterials.set(trailHex, tMat);
            }
            vis.trailDots = [];
            for (let s = 0; s < this.budget.trailDots; s++) {
              const dot = new THREE.Mesh(this.particleGeo, tMat);
              this.scene.add(dot);
              vis.trailDots.push(dot);
            }
          }
          for (let s = 0; s < vis.trailDots.length; s++) {
            const frac = (s + 1) / (vis.trailDots.length + 1);
            const st = THREE.MathUtils.lerp(tailStartT, t, frac);
            const dot = vis.trailDots[s];
            dot.visible = true;
            dot.position.set(
              THREE.MathUtils.lerp(ball.flight.startX, ball.flight.endX, st),
              ball.radius + Math.sin(st * Math.PI) * ball.flight.arcHeight,
              THREE.MathUtils.lerp(ball.flight.startZ, ball.flight.endZ, st)
            );
            dot.scale.setScalar(ball.radius * (1.1 + frac * 1.45));
          }
        }
      } else {
        if (vis.trailDots) {
          for (const dot of vis.trailDots) dot.visible = false;
        }
        const pitCfg = PITS[ball.pitId];
        wx = pitCfg.x + pose.lx;
        wz = pitCfg.z + pose.lz;
        wy = ball.radius + pose.y;
      }

      vis.group.position.set(wx, wy, wz);
      vis.mesh.rotation.set(pose.rotX, 0, pose.rotZ);

      // Keep aim ring/chevron glued to grabbed ball even when bumped by collisions
      if (sim.grabbedBallId === ball.id && this.aimSelectRing.visible) {
        this.setAimPreview(ball, this.aimFlickX, this.aimFlickZ);
      }

      const airH = Math.max(0, wy - ball.radius);
      const heightBoost = 1 + Math.min(0.32, airH * 0.085);
      // Tactile rubber bounce-squash on trampoline impact
      const sq = THREE.MathUtils.clamp(ball.squash * 0.24, -0.07, 0.12);
      const sy = ball.radius * heightBoost * (1 - sq);
      const sxz = ball.radius * heightBoost * (1 + sq * 0.6);
      vis.mesh.scale.set(sxz, sy, sxz);

      // Subtle contact AO shadow tucked directly beneath the ball (real directional shadow comes from PCFSoftShadowMap!)
      const heightFactor = Math.max(0.2, 1 - airH * 0.22);
      vis.shadow.position.set(wx, 0.03, wz);
      vis.shadow.scale.setScalar(ball.radius * 0.88 * heightFactor);

      if (ball.kind === 'bomb' && vis.bombRig && vis.fuseSpark && vis.bombShader && vis.fuseCurve && vis.fuseMesh) {
        const burnRatio = Math.max(0.1, Math.min(1, ball.fuseRemaining / Math.max(0.1, ball.fuseMax)));
        const urgency = 1 - burnRatio;
        const flashRate = 9 + urgency * 28;
        const glow = 0.5 + 0.5 * Math.sin(this.clockTime * flashRate);
        vis.bombShader.uniforms.uHeat.value =
          urgency * 0.95 * glow + (ball.fuseRemaining < 1.35 ? 0.5 : 0);

        vis.mesh.rotation.set(pose.rotX, 0, pose.rotZ);
        vis.bombRig.rotation.set(
          Math.sin(pose.rotX * 0.5) * 0.14,
          Math.sin(this.clockTime * 3.8) * 0.16,
          Math.sin(pose.rotZ * 0.5) * 0.14
        );

        const burnBucket = Math.round(burnRatio * FUSE_STEPS);
        const tipPt = vis.fuseCurve.getPoint(burnBucket / FUSE_STEPS);
        vis.fuseSpark.position.copy(tipPt);

        // Assign a pooled PointLight to this bomb (zero scene graph light add/remove!)
        if (bombLightIdx < this.bombLightPool.length) {
          const bl = this.bombLightPool[bombLightIdx++];
          vis.fuseSpark.getWorldPosition(this.projVec);
          bl.position.copy(this.projVec);
          bl.intensity = 1.5 + glow * 1.5;
        }

        if (burnBucket !== vis.lastBurnBucket) {
          vis.lastBurnBucket = burnBucket;
          burnFuse(vis.fuseMesh.geometry, burnBucket);
        }

        if (dt > 0) {
          const flameSize = 0.62 + glow * 0.34 + Math.random() * 0.14;
          vis.fuseSpark.scale.set(flameSize, flameSize, 1);
          (vis.fuseSpark.material as THREE.SpriteMaterial).rotation = this.clockTime * 9;

          if (this.particlePool.length > 0 && Math.random() < (0.72 + urgency * 0.25) * Math.min(1, dt * 60)) {
            vis.fuseSpark.getWorldPosition(this.projVec);
            const sMat = this.sparkMaterials[Math.floor(Math.random() * this.sparkMaterials.length)];
            const particle = this.particlePool.pop()!;
            const sp = particle.mesh;
            sp.material = sMat;
            sp.rotation.set(0, 0, 0);
            sp.scale.set(0.28, 0.28, 0.85);
            sp.position.copy(this.projVec);
            this.scene.add(sp);
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.6 + Math.random() * 3.8;
            Object.assign(particle, {
              vx: Math.cos(ang) * spd,
              vy: 3.0 + Math.random() * 3.0,
              vz: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.2,
              rotSpeed: 16,
            });
            this.particles.push(particle);
          }
        }
      }
    }

    for (const [id, vis] of this.ballVisuals.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(vis.group);
        this.scene.remove(vis.shadow);
        if (vis.trailDots) {
          for (const dot of vis.trailDots) this.scene.remove(dot);
          vis.trailDots = undefined;
        }
        if (vis.bombRig) {
          vis.bombRig.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose();
              if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
              else obj.material.dispose();
            } else if (obj instanceof THREE.Sprite) {
              obj.material.dispose();
            }
          });
        }
        if (vis.bombShader) {
          vis.bombShader.dispose();
        }
        this.ballVisuals.delete(id);
      }
    }

    // 4. Particles (only step & shrink when dt > 0, frame-rate independent)
    if (dt > 0) {
      const shrink = Math.pow(0.08, dt);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.scene.remove(p.mesh);
          if (!p.sharedMat) (p.mesh.material as THREE.Material).dispose();
          this.particlePool.push(p);
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= 18 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rotSpeed * dt;
        p.mesh.scale.multiplyScalar(shrink);
      }

      // 4b. Expanding trampoline floor ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life += dt;
        if (rp.life >= rp.maxLife) {
          this.scene.remove(rp.mesh);
          this.ripplePool.push(rp.mesh);
          this.ripples.splice(i, 1);
          continue;
        }
        const t = rp.life / rp.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        rp.mesh.scale.setScalar(THREE.MathUtils.lerp(rp.startScale, rp.endScale, ease));
        (rp.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * rp.initialOpacity;
      }

      // 5. Camera shake
      if (this.shakeAmount > 0.002) {
        this.camera.position.set(
          this.baseCamPos.x + (Math.random() - 0.5) * this.shakeAmount,
          this.baseCamPos.y,
          this.baseCamPos.z + (Math.random() - 0.5) * this.shakeAmount
        );
        this.shakeAmount *= Math.pow(0.0005, dt);
      } else {
        this.shakeAmount = 0;
        this.camera.position.copy(this.baseCamPos);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  private createBallVisual(ball: BallEntity): BallVisual {
    const group = new THREE.Group();
    let bombShader: THREE.ShaderMaterial | undefined;
    let mat: THREE.Material;

    if (ball.kind === 'bomb') {
      bombShader = createGlossyBombMaterial(this.bombTexture);
      mat = bombShader;
    } else if (ball.kind === 'golden') {
      mat = this.goldenMaterial;
    } else {
      mat = this.plasticMaterials[ball.targetPit ?? 0];
    }

    const mesh = new THREE.Mesh(this.sphereGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    let bombRig: THREE.Group | undefined;
    let fuseMesh: THREE.Mesh | undefined;
    let fuseCurve: THREE.QuadraticBezierCurve3 | undefined;
    let fuseSpark: THREE.Sprite | undefined;

    if (ball.kind === 'bomb') {
      bombRig = new THREE.Group();

      const collarGroup = new THREE.Group();
      collarGroup.position.set(ball.radius * 0.46, ball.radius * 0.56, -ball.radius * 0.42);
      collarGroup.rotation.set(-0.5, 0, -0.72);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.28, 0.2, 24),
        new THREE.MeshStandardMaterial({
          color: 0xd91c24,
          roughness: 0.24,
          metalness: 0.22,
        })
      );
      collarGroup.add(cap);

      const rimMetal = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.035, 10, 24),
        new THREE.MeshStandardMaterial({
          color: 0x3a4358,
          roughness: 0.3,
          metalness: 0.75,
        })
      );
      rimMetal.rotation.x = Math.PI / 2;
      rimMetal.position.y = -0.08;
      collarGroup.add(rimMetal);

      fuseCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.08, 0),
        new THREE.Vector3(0.14, 0.5, -0.05),
        new THREE.Vector3(0.52, 0.56, -0.18)
      );
      fuseMesh = new THREE.Mesh(
        new THREE.TubeGeometry(fuseCurve, FUSE_STEPS, 0.065, FUSE_RADIAL_SEGMENTS, false),
        new THREE.MeshStandardMaterial({
          color: 0xd9b37c,
          roughness: 0.85,
        })
      );
      collarGroup.add(fuseMesh);

      const spriteMat = new THREE.SpriteMaterial({
        map: this.sparkTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      fuseSpark = new THREE.Sprite(spriteMat);
      fuseSpark.position.copy(fuseCurve.getPoint(1));
      fuseSpark.scale.set(0.7, 0.7, 1);
      collarGroup.add(fuseSpark);

      bombRig.add(collarGroup);
      group.add(bombRig);
    }

    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;

    this.scene.add(group);
    this.scene.add(shadow);

    return {
      group,
      mesh,
      shadow,
      bombRig,
      fuseMesh,
      fuseCurve,
      fuseSpark,
      bombShader,
      lastBurnBucket: 20,
      kind: ball.kind,
      targetPit: ball.targetPit,
    };
  }

  public projectWorldToScreen(worldX: number, worldY: number, worldZ: number): { x: number; y: number } {
    this.projVec.set(worldX, worldY, worldZ).project(this.camera);
    return {
      x: (this.projVec.x * 0.5 + 0.5) * this.viewportW,
      y: (-this.projVec.y * 0.5 + 0.5) * this.viewportH,
    };
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.viewportW = w;
    this.viewportH = h;
    this.renderer.setPixelRatio(currentRenderBudget().pixelRatio);
    const aspect = w / h;

    // Tighter frustum so the 4 trampoline pits are BIG and fill the viewport
    const halfH = aspect < 1.05 ? 9.6 / Math.max(0.55, aspect) : 9.15;
    const halfW = halfH * aspect;

    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  /**
   * Anchor each Boinger mascot cleanly OUTSIDE its trampoline ring so zero pixels cover the play zone:
   * - Portrait mobile: Red & Yellow sit directly ABOVE their rings; Green & Blue sit directly BELOW!
   * - Landscape desktop: sit cleanly outside the left/right outer rims!
   */
  public getPitScreenAnchor(pitId: PitId): { x: number; y: number } {
    const p = PITS[pitId];
    const side = p.x < 0 ? -1 : 1;
    const vert = p.z < 0 ? -1 : 1;
    const isPortrait = this.viewportW < this.viewportH;

    if (isPortrait) {
      return this.projectWorldToScreen(
        p.x,
        0.4,
        p.z + vert * (PIT_RADIUS + 1.75)
      );
    }

    return this.projectWorldToScreen(
      p.x + side * (PIT_RADIUS + 1.55),
      0.4,
      p.z + vert * (PIT_RADIUS * 0.42)
    );
  }

  public getCenterHubScreenAnchor(): { x: number; y: number } {
    return this.projectWorldToScreen(0, 0.4, 0);
  }
}
