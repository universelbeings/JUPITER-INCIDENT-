import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GameAudio } from './audio';
import {
  createAstroFighter,
  createAtmosphereHalo,
  createCabinInterior,
  createCratePickup,
  createEuropaCrashSite,
  createFighterCockpitFrame,
  createKeiEnemy,
  createMarsBaseInterior,
  createMarsBaseStructure,
  createMarsShipTasksInterior,
  createRescueCommander,
  createRocketModel,
  createSquadMember,
  createStarbaseTower,
  createStarshipCabinInterior,
  createStarshipModel,
  createWeaponViewModel,
  type AstroFighterRig,
  type CabinInteriorRig,
  type CockpitFrameRig,
  type KeiActorRig,
  type KeiVariant,
  type MarsBaseInteriorRig,
  type MarsBaseStructureRig,
  type MarsShipTasksRig,
  type RocketRig,
  type SquadActorRig,
  type StarbaseTowerRig,
  type StarshipCabinRig,
  type StarshipRig,
  type WeaponViewRig,
} from './models';
import {
  MultiplayerClient,
  type ServerEvent,
  type ServerKeiSnapshot,
  type ServerRoomPayload,
} from './multiplayer';
import { groundHeightAt, marsGroundHeightAt, andromedaGroundHeightAt } from './terrain';
import { createGameTextures, type GameTextures } from './textures';
import { generateCrewReply } from './crewBrain';
import {
  createAndromedaSampleNode,
  createAndromedaSurfaceScene,
  createCh5InvasionTeaserScene,
  createFlyingCarExterior,
  createFlyingCarInterior,
  createFuturisticCityScene,
  createOrbitalStationBuildScene,
  createSpaceHqHangarInterior,
  createStationLabInterior,
  createWarpStarshipModel,
  createWarpTunnelRig,
  type AndromedaSampleNodeRig,
  type Ch4AndromedaSurfaceRig,
  type Ch4CitySceneRig,
  type Ch4FlyingCarExteriorRig,
  type Ch4FlyingCarInteriorRig,
  type Ch4HqHangarRig,
  type Ch4StationBuildRig,
  type Ch4StationLabRig,
  type Ch4StationModuleId,
  type Ch4WarpShipRig,
  type Ch4WarpTunnelRig,
  type Ch5InvasionTeaserRig,
} from './modelsCh4';
import {
  createCh5GiantLabScene,
  createCh5P2HqScene,
  createCh5P2LaunchEndingScene,
  createCh5P2StoryScene,
  createCh5P3LaserEndingScene,
  createCh5P3StoryScene,
  createCh5SpyAaronScene,
  createCh5TvCommandScene,
  type Ch5GiantLabRig,
  type Ch5P2EndingRig,
  type Ch5P2HqRig,
  type Ch5P2StoryRig,
  type Ch5P3LaserEndingRig,
  type Ch5P3StoryRig,
  type Ch5SpyAaronRig,
  type Ch5TvCommandRig,
} from './modelsCh5';
import {
  createCh6BunkerDropScene,
  createCh6CorridorAndHackScene,
  createCh6EarthStoryScene,
  createCh6GiantLabScene,
  createCh6MothershipInteriorScene,
  createCh6ReturnScene,
  type Ch6BunkerDropRig,
  type Ch6CorridorAndHackRig,
  type Ch6EarthStoryRig,
  type Ch6GiantLabRig,
  type Ch6MothershipInteriorRig,
  type Ch6ReturnSceneRig,
} from './modelsCh6';
import {
  createCh7CityTvScene,
  createCh7SpaceHqScene,
  drawCh7CityTvFrame,
  drawCh7HqTelescopeOverlay,
  drawCh7PaperBlueprint,
  type Ch7CityTvRig,
  type Ch7SpaceHqRig,
} from './modelsCh7';
import {
  CH7_ENDING_DURATION,
  CH7_STORY_DURATION,
  getCh7EndingBeat,
  getCh7FloorHeightAt,
  getCh7StoryBeat,
} from './ch7Story';
import {
  CHAPTER_PROGRESS_STORAGE_KEY,
  completeChapter,
  createInitialChapterProgress,
  isChapterUnlocked,
  resetChapterProgress,
  sanitizeChapterProgress,
  tryUnlockAllWithCode,
} from './chapterProgression';
import {
  COINS_PER_KILL,
  getArmorById,
  getGunById,
  getSkinById,
  STARTER_SLOT_GUNS,
  type WeaponModelStyle,
} from './shopCatalog';
import {
  CREW_MANIFEST,
  GRAPHICS_PRESETS,
  INITIAL_CH2_BASE_TASKS,
  INITIAL_CH2_SHIP_TASKS,
  INITIAL_CH4_HQ_TASKS,
  INITIAL_CH4_SAMPLES,
  INITIAL_CH4_STATION_BUILD_TASKS,
  INITIAL_CH4_STATION_LAB_TASKS,
  INITIAL_CH5_GIANT_LAB_TASKS,
  INITIAL_CH5_P2_HQ_TASKS,
  INITIAL_CH6_LAB_DESTRUCTIBLES,
  INITIAL_CH6_MOTHERSHIP_TASKS,
  INITIAL_CH7_P1_TASKS,
  INITIAL_SHUTTLE_TASKS,
  WEAPONS,
  type AndromedaSampleState,
  type BgmTrackId,
  type Ch2StoryAct,
  type Ch3ReturnAct,
  type Ch3StoryAct,
  type Ch4Part2StoryAct,
  type Ch4StoryAct,
  type Ch4WarpAct,
  type Ch5EasterEggAct,
  type Ch5Part1StoryAct,
  type Ch5Part2EndingAct,
  type Ch5Part2StoryAct,
  type Ch5Part3EndingAct,
  type Ch5Part3StoryAct,
  type Ch5SpyLaunchAct,
  type Ch6BunkerAct,
  type Ch6DestructibleState,
  type Ch6HackNearbyAction,
  type Ch6HackState,
  type Ch6ReturnAct,
  type Ch6StoryAct,
  type Ch7EndingAct,
  type Ch7Part1StoryAct,
  type ChapterId,
  type ChapterProgressState,
  type ChatMessage,
  type ChatTarget,
  type DuelKillFeedEntry,
  type DuelMode,
  type EquippedWeaponHudSummary,
  type GamePhase,
  type GraphicsQualityPreset,
  type GraphicsSettings,
  type HealingItemId,
  type HudState,
  type MultiplayerPlayerState,
  type NearbyCrewmateInfo,
  type PickupKind,
  type RescueAct,
  type ScreenZoomMode,
  type ShopHudState,
  type ShuttleTaskId,
  type ShuttleTaskState,
  type SquadMemberId,
  type SquadScreenLabel,
  type SquadStance,
  type StoryAct,
  type StoryCaption,
  type VoiceChatMode,
  type WeaponAmmoState,
  type WeaponId,
} from './types';
import { VoiceChatManager } from './voiceChat';

export { groundHeightAt };

// Pre-allocated math helpers for zero-GC render loop
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _up = new THREE.Vector3(0, 1, 0);
const _v6 = new THREE.Vector3();
const _bgStart = new THREE.Color(0x0d1b36);
const _bgEnd = new THREE.Color(0x03060d);
const _bgWork = new THREE.Color();

function harmonicTremor(t: number, f1 = 29, f2 = 43): number {
  return Math.sin(t * f1) * 0.62 + Math.cos(t * f2) * 0.38;
}

const MAX_TRACERS = 28;
const MAX_PARTICLES = 48;

interface ActiveKei {
  id: number;
  rig: KeiActorRig;
  hp: number;
  maxHp: number;
  speed: number;
  attackTimer: number;
  hitFlash: number;
  lungeTimer: number;
  dead: boolean;
  deathTimer: number;
  bobSeed: number;
  targetPos?: THREE.Vector3;
}

interface RemotePlayerActor {
  rig: SquadActorRig;
  fighterRig?: AstroFighterRig;
  groundHitProxy: THREE.Mesh;
  groundShieldMesh: THREE.Mesh;
  fighterHitProxy?: THREE.Mesh;
  fighterShieldMesh?: THREE.Mesh;
  state: MultiplayerPlayerState;
  curPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  stridePhase: number;
  flashTimer: number;
  parentScene:
    | 'cabin'
    | 'europa'
    | 'ch2_ship'
    | 'ch2_base'
    | 'mars'
    | 'space_combat'
    | 'ch4_hq'
    | 'andromeda'
    | 'ch4_station_build'
    | 'ch4_station_labs'
    | 'ch5_giant_lab'
    | 'ch5_p2_hq_tasks'
    | 'ch6_mothership'
    | 'ch6_corridor'
    | 'ch6_lab'
    | 'ch7_hq'
    | 'duel_gun';
}

interface ActiveProjectile {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  fromEnemy: boolean;
  damage: number;
  life: number;
}

interface TracerBeam {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface ParticleBurst {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface PickupItem {
  group: THREE.Group;
  kind: PickupKind;
  life: number;
}

interface RiftPortal {
  mesh: THREE.Mesh;
  life: number;
}

interface ExplosionWave {
  ring: THREE.Mesh;
  fireball: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

export class JupiterGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (state: HudState) => void;
  private audio = new GameAudio();

  private renderer!: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: GameTextures;
  private isSoftwareGl = false;

  // Shared pooled geometries & materials to eliminate per-shot GC & GPU buffer churn
  private sharedTracerGeo!: THREE.CylinderGeometry;
  private sharedParticleGeo!: THREE.TetrahedronGeometry;
  private sharedOrbGeo!: THREE.SphereGeometry;
  private sharedExhaustGeo!: THREE.DodecahedronGeometry;
  private sharedRiftGeo!: THREE.RingGeometry;
  private sharedWaveRingGeo!: THREE.RingGeometry;
  private sharedFireballGeo!: THREE.SphereGeometry;
  private orbMaterials = new Map<number, THREE.MeshBasicMaterial>();
  private exhaustPuffs: Array<{ mesh: THREE.Mesh; parent: THREE.Group; life: number; maxLife: number }> = [];
  private explosionWaves: ExplosionWave[] = [];

  private frameId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  // Scene root groups
  private launchGroup = new THREE.Group();
  private orbitGroup = new THREE.Group();
  private spaceGroup = new THREE.Group();
  private europaGroup = new THREE.Group();
  private cabinGroup = new THREE.Group();
  private starbaseGroup = new THREE.Group();
  private starshipCabinGroup = new THREE.Group();
  private marsShipTasksGroup = new THREE.Group();
  private marsBaseInteriorGroup = new THREE.Group();
  private marsSurfaceGroup = new THREE.Group();
  private spaceCombatGroup = new THREE.Group();
  private ch4CityGroup = new THREE.Group();
  private ch4CarInteriorGroup = new THREE.Group();
  private ch4HqHangarGroup = new THREE.Group();
  private ch4WarpTunnelGroup = new THREE.Group();
  private ch4AndromedaGroup = new THREE.Group();
  private ch4StationBuildGroup = new THREE.Group();
  private ch4StationLabGroup = new THREE.Group();
  private ch5TeaserGroup = new THREE.Group();
  private ch5TvGroup = new THREE.Group();
  private ch5GiantLabGroup = new THREE.Group();
  private ch5SpyAaronGroup = new THREE.Group();
  private ch5P2StoryGroup = new THREE.Group();
  private ch5P2HqGroup = new THREE.Group();
  private ch5P2EndingGroup = new THREE.Group();
  private ch5P3StoryGroup = new THREE.Group();
  private ch5P3LaserGroup = new THREE.Group();
  private ch6StoryGroup = new THREE.Group();
  private ch6MothershipGroup = new THREE.Group();
  private ch6BunkerGroup = new THREE.Group();
  private ch6CorridorGroup = new THREE.Group();
  private ch6LabGroup = new THREE.Group();
  private ch6ReturnGroup = new THREE.Group();
  private ch7CityGroup = new THREE.Group();
  private ch7HqGroup = new THREE.Group();
  private duelArenaGroup = new THREE.Group();
  private duelCoverBoxes: Array<{ x: number; z: number; hx: number; hz: number }> = [];
  private duelCoverMeshes: THREE.Mesh[] = [];
  private duelPerimeterRing!: THREE.Mesh;

  private rocketLaunchRig!: RocketRig;
  private gantryArm!: THREE.Object3D;
  private orbitShuttleRig!: RocketRig;
  private marsOrbitStarshipRig!: StarshipRig;
  private orbitSepFlash!: THREE.PointLight;
  private earthOrbitMesh!: THREE.Mesh;
  private cabinRig!: CabinInteriorRig;
  private rocketEuropaRig!: RocketRig;
  private starshipEuropaRig!: StarshipRig;
  private starbaseTowerRig!: StarbaseTowerRig;
  private starshipStackRig!: StarshipRig;
  private starshipCabinRig!: StarshipCabinRig;
  private marsShipTasksRig!: MarsShipTasksRig;
  private marsBaseInteriorRig!: MarsBaseInteriorRig;
  private marsBaseStructureRig!: MarsBaseStructureRig;
  private starshipMarsRig!: StarshipRig;
  private marsReturnFighters: AstroFighterRig[] = [];
  private spaceEarthBackdrop = new THREE.Group();
  private spaceAndromedaBackdrop = new THREE.Group();
  private spaceAndromedaPlanetMesh!: THREE.Mesh;
  private spaceAndromedaGalaxyMesh!: THREE.Mesh;
  private spaceAndromedaStationMesh!: THREE.Group;
  private spaceCombatEarthMesh!: THREE.Mesh;
  private spaceCombatMoonMesh!: THREE.Mesh;
  private ch3OrbitStarshipRig!: StarshipRig;
  private playerStoryFighter!: AstroFighterRig;
  private squadFighters: Map<SquadMemberId, AstroFighterRig> = new Map();
  private squadFighterPositions: Map<SquadMemberId, THREE.Vector3> = new Map();
  private earthHelpFighters: AstroFighterRig[] = [];
  private earthHelpPositions: THREE.Vector3[] = [];
  private earthHelpFireTimers: number[] = [];
  private spaceAsteroids: Array<{ mesh: THREE.Object3D; spinX: number; spinY: number }> = [];
  private spaceKeiPortalRing!: THREE.Mesh;
  private cockpitRig!: CockpitFrameRig;
  private marsDustPoints: THREE.Points | null = null;
  private europaRescueLzGroup!: THREE.Group;
  private geyserVents: THREE.Vector3[] = [];
  private geyserTimer = 0;
  private jupiterMesh!: THREE.Mesh;
  private spaceJupiterMesh!: THREE.Mesh;
  private spaceEuropaMesh!: THREE.Mesh;
  private spaceIoMesh!: THREE.Mesh;
  private spaceGanymedeMesh!: THREE.Mesh;
  private spaceMarsMesh!: THREE.Mesh;
  private spaceEarthRecedingMesh!: THREE.Mesh;
  private spaceRocketRig!: RocketRig;
  private spaceMarsStarshipRig!: StarshipRig;
  private frostPoints: THREE.Points | null = null;
  private commsDish: THREE.Object3D | null = null;
  private europaDrillAuger: THREE.Object3D | null = null;

  private squadActors: Map<SquadMemberId, SquadActorRig> = new Map();
  private squadActorPlanet: 'europa' | 'mars' | 'andromeda' | 'ch6_corridor' | 'ch6_lab' = 'europa';
  private cabinActors: Map<SquadMemberId, SquadActorRig> = new Map();
  private starshipCabinCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private marsShipCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private marsBaseCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch4CarCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch4HqCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch4StationBuildCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch4StationLabCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5TvCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5GiantLabCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5P2WarpCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5P2BrigCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5P2HqCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch5P2EndingCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch6StoryCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch6MothershipCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch6BunkerCrew: Map<SquadMemberId, SquadActorRig> = new Map();
  private ch7HqCrew: Map<SquadMemberId, SquadActorRig> = new Map();

  private ch4CityRig!: Ch4CitySceneRig;
  private ch4FlyingCarExtRig!: Ch4FlyingCarExteriorRig;
  private ch4FlyingCarIntRig!: Ch4FlyingCarInteriorRig;
  private ch4HqHangarRig!: Ch4HqHangarRig;
  private ch4WarpShipSpaceRig!: Ch4WarpShipRig;
  private ch4WarpTunnelRig!: Ch4WarpTunnelRig;
  private ch4AndromedaRig!: Ch4AndromedaSurfaceRig;
  private ch4SampleNodes: AndromedaSampleNodeRig[] = [];
  private ch4StationBuildRig!: Ch4StationBuildRig;
  private ch4StationLabRig!: Ch4StationLabRig;
  private ch5TeaserRig!: Ch5InvasionTeaserRig;
  private ch5TvRig!: Ch5TvCommandRig;
  private ch5GiantLabRig!: Ch5GiantLabRig;
  private ch5SpyAaronRig!: Ch5SpyAaronRig;
  private ch5P2StoryRig!: Ch5P2StoryRig;
  private ch5P2HqRig!: Ch5P2HqRig;
  private ch5P2EndingRig!: Ch5P2EndingRig;
  private ch5P3StoryRig!: Ch5P3StoryRig;
  private ch5P3LaserRig!: Ch5P3LaserEndingRig;
  private ch6StoryRig!: Ch6EarthStoryRig;
  private ch6MothershipRig!: Ch6MothershipInteriorRig;
  private ch6BunkerRig!: Ch6BunkerDropRig;
  private ch6CorridorRig!: Ch6CorridorAndHackRig;
  private ch6LabRig!: Ch6GiantLabRig;
  private ch6ReturnRig!: Ch6ReturnSceneRig;
  private ch7CityRig!: Ch7CityTvRig;
  private ch7HqRig!: Ch7SpaceHqRig;

  private rescueCommanderRig!: SquadActorRig;
  private squadCombatAnchors: Map<SquadMemberId, THREE.Vector3> = new Map();
  private squadFireTimers: Map<SquadMemberId, number> = new Map();
  private remoteActors: Map<string, RemotePlayerActor> = new Map();

  // First-person weapon rigs attached to camera
  private weaponAnchor = new THREE.Group();
  private weaponRigs: Record<WeaponId, WeaponViewRig> = {} as Record<WeaponId, WeaponViewRig>;
  private muzzleLight!: THREE.PointLight;

  // Lighting
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;

  // Game State
  private chapter: ChapterId = 1;
  private phase: GamePhase = 'title';
  private storyTime = 0;
  private storyAct: StoryAct = 'cabin';
  private rescueAct: RescueAct = 'earth_launch';
  private ch2StoryAct: Ch2StoryAct = 'ch2_earth_launch';
  private ch3StoryAct: Ch3StoryAct = 'ch3_mars_colony_title';
  private ch3ReturnAct: Ch3ReturnAct = 'ch3_space_regroup';
  private ch4StoryAct: Ch4StoryAct = 'ch4_city_title';
  private ch4WarpAct: Ch4WarpAct = 'ch4_warp_burn';
  private ch4P2StoryAct: Ch4Part2StoryAct = 'ch4_p2_title_lab';
  private ch5EggAct: Ch5EasterEggAct = 'ch5_armada_gathering';
  private ch5P1StoryAct: Ch5Part1StoryAct = 'ch5_tv_neptune';
  private ch5SpyLaunchAct: Ch5SpyLaunchAct = 'ch5_spy_depart';
  private ch5P2StoryAct: Ch5Part2StoryAct = 'ch5_p2_warp_earth';
  private ch5P2EndingAct: Ch5Part2EndingAct = 'ch5_p2_grab_dab';
  private ch5P3StoryAct: Ch5Part3StoryAct = 'ch5_p3_countdown';
  private ch5P3EndingAct: Ch5Part3EndingAct = 'ch5_p3_open_cannon';
  private ch4SirenPlayed = false;
  private ch5HornPlayed = false;
  private ch5NeptuneBoomPlayed = false;
  private ch5SpySoundPlayed = false;
  private ch5P2Punch1Played = false;
  private ch5P2Punch2Played = false;
  private ch5P2ShotPlayed = false;
  private ch5P2DabPlayed = false;
  private ch5P2LaunchSoundPlayed = false;
  private ch5P3LastCountdown = 11;
  private ch5P3AliensHornPlayed = false;
  private ch5P3HelpSoundPlayed = false;
  private ch5P3DoorSoundPlayed = false;
  private ch5P3LastChargeSec = -1;
  private ch5P3BeamBoomPlayed = false;
  private ch6StoryAct: Ch6StoryAct = 'ch6_title_card';
  private ch6BunkerAct: Ch6BunkerAct = 'ch6_spy_drop';
  private ch6ReturnAct: Ch6ReturnAct = 'ch6_lab_demolished';
  private ch6BreachExplosionPlayed = false;
  private ch6ReturnBoomPlayed = false;
  private ch6Destructibles: Ch6DestructibleState[] = INITIAL_CH6_LAB_DESTRUCTIBLES.map((d) => ({
    ...d,
    position: [...d.position] as [number, number, number],
  }));
  private ch6Hack: Ch6HackState = {
    wireGrabbed: false,
    wirePlugged: false,
    passwordCracked: false,
    gateOpen: false,
    modalOpen: false,
    nearbyAction: null,
  };
  private ch7StoryAct: Ch7Part1StoryAct = 'ch7_title_card';
  private ch7EndingAct: Ch7EndingAct = 'ch7_ship_ready';
  private ch7TvBroadcastMode: 'normal' | 'flicker' | 'analog_horror' | 'telescope_ok' | 'telescope_attack' | 'telescope_lost' = 'normal';
  private ch7FlickerSfxPlayed = false;
  private ch7HorrorSfxPlayed = false;
  private ch7ReturnNormalSfxPlayed = false;
  private ch7TelescopeBoomPlayed = false;
  private ch7TaskAudioStep = 0;
  private rescueSeatYaw = 0;
  private rescueSeatPitch = 0;
  private carSeatYaw = 0;
  private carSeatPitch = 0;
  private ch4Samples: AndromedaSampleState[] = INITIAL_CH4_SAMPLES.map((s) => ({
    ...s,
    position: [...s.position] as [number, number, number],
  }));
  private ch4NearbySample: AndromedaSampleState | null = null;
  private lastStoryCaptionKey = '';
  private exhaustTimer = 0;
  private tasksCompleted = false;
  private tasksCompleteHoldTimer = 0;
  private shuttleTasks: ShuttleTaskState[] = INITIAL_SHUTTLE_TASKS.map((t) => ({
    ...t,
    position: [...t.position] as [number, number, number],
  }));
  private nearbyTask: ShuttleTaskState | null = null;
  private interactHolding = false;
  private taskWorkTimer = 0;
  private taskAudioTimer = 0;

  // Player state
  private playerPos = new THREE.Vector3(0, 1.75, 4);
  private playerVel = new THREE.Vector3();
  private yaw = 0;
  private pitch = 0;
  private onGround = true;
  private health = 100;
  private maxHealth = 100;
  private shield = 50;
  private maxShield = 50;
  private timeSinceHurt = 99;
  private medkits = 1;
  private readonly maxMedkits = 3;
  private shieldCells = 1;
  private readonly maxShieldCells = 3;
  private healFlash = 0;

  private activeWeapon: WeaponId = 'rifle';
  private ammo: Record<WeaponId, WeaponAmmoState> = {
    rifle: { mag: WEAPONS.rifle.magSize, reserve: 160 },
    shotgun: { mag: WEAPONS.shotgun.magSize, reserve: 32 },
    railgun: { mag: WEAPONS.railgun.magSize, reserve: 15 },
    melee: { mag: 1, reserve: 0 },
  };
  private fireCooldown = 0;
  private reloading = false;
  private reloadTimer = 0;
  private recoilOffset = 0;
  private weaponEquipAnim = 0;
  private weaponInspectTimer = 0;
  private meleeSwingTimer = 0;
  private meleeCombo = 0;
  private muzzleFlashTimer = 0;
  private weaponBobPhase = 0;

  // Procedural viewmodel sway, camera springs, recoil & trauma
  private rawLookDx = 0;
  private rawLookDy = 0;
  private swayX = 0;
  private swayY = 0;
  private sprintBlend = 0;
  private wasOnGround = true;
  private landDipSpring = 0;
  private landDipVel = 0;
  private camTrauma = 0;
  private camRecoilPitch = 0;
  private camRecoilYaw = 0;
  private meleeCamPitch = 0;
  private meleeCamRoll = 0;
  private dynamicFovOffset = 0;
  private targetFovOffset = 0;
  private crosshairSpread = 0;
  private squadMoveBlend: Map<SquadMemberId, number> = new Map();
  private squadStridePhase: Map<SquadMemberId, number> = new Map();
  private squadRecoilKick: Map<SquadMemberId, number> = new Map();

  // Combat & Waves
  private wave = 1;
  private totalWaves = 3;
  private endlessMode = false;
  private nextKeiId = 1;
  private keis: ActiveKei[] = [];
  private spawnQueue: KeiVariant[] = [];
  private spawnTimer = 0;
  private waveBreakTimer = 0;
  private waveBanner: string | null = null;
  private waveBannerTimer = 0;
  private remoteEnemiesRemaining = 0;

  private projectiles: ActiveProjectile[] = [];
  private tracers: TracerBeam[] = [];
  private particles: ParticleBurst[] = [];
  private pickups: PickupItem[] = [];
  private rifts: RiftPortal[] = [];

  private kills = 0;
  private shotsFired = 0;
  private shotsHit = 0;
  private score = 0;
  private hitMarkerTimer = 0;
  private killMarkerTimer = 0;
  private damageFlash = 0;
  private radioCallout: { speaker: string; text: string; color: string } | null = null;
  private radioTimer = 0;

  // Interactive Chat, Crew Stances & Voice state
  private chatMessages: ChatMessage[] = [];
  private nearbyCrewmate: NearbyCrewmateInfo | null = null;
  private crewTalkTimers: Map<SquadMemberId, number> = new Map();
  private squadStances: Record<SquadMemberId, SquadStance> = {
    caseoh: 'hold',
    joe: 'hold',
    darrin: 'hold',
    kreekcraft: 'hold',
    oalgo: 'hold',
  };
  private squadPositions: Map<SquadMemberId, THREE.Vector3> = new Map();
  private replyTimeouts: number[] = [];

  // Multiplayer & Voice Chat state
  private mpClient!: MultiplayerClient;
  private voiceChat!: VoiceChatManager;
  private mpEnabled = false;
  private mpPlayerName = 'Astronaut';
  private mpPlayerSuit: SquadMemberId = 'joe';
  private mpRoomState: ServerRoomPayload | null = null;
  private mpError: string | null = null;
  private mpSyncTimer = 0;

  // PvP Duel Arena state
  private duelMode: DuelMode | null = null;
  private duelTargetKills = 5;
  private duelWinnerId: string | null = null;
  private duelWinnerName: string | null = null;
  private duelRespawnLeft = 0;
  private duelSpawnShieldLeft = 0;
  private duelKillFeed: DuelKillFeedEntry[] = [];
  private duelFeedSeq = 1;

  // Performance, Screen Fit & Graphics settings state
  private readonly graphicsStorageKey = 'jupiter_2011_graphics_v1';
  private readonly screenZoomStorageKey = 'jupiter_2011_screen_view_v1';
  private screenZoomMode: ScreenZoomMode = 'normal';
  private graphics: GraphicsSettings = { ...GRAPHICS_PRESETS.high, showFps: false };
  private fpsFrames = 0;
  private fpsAccum = 0;
  private currentFps = 60;
  private lastFrameMs = typeof performance !== 'undefined' ? performance.now() : 0;

  // Armory Shop & Economy state (+13 coins/kill)
  private readonly shopStorageKey = 'jupiter_2011_shop_v1';
  private shop: ShopHudState = {
    coins: 0,
    ownedGunIds: [
      STARTER_SLOT_GUNS.rifle.id,
      STARTER_SLOT_GUNS.shotgun.id,
      STARTER_SLOT_GUNS.railgun.id,
    ],
    ownedArmorIds: ['starter_eva'],
    ownedSkinIds: ['skin_nasa_default'],
    equippedGuns: {
      rifle: STARTER_SLOT_GUNS.rifle.id,
      shotgun: STARTER_SLOT_GUNS.shotgun.id,
      railgun: STARTER_SLOT_GUNS.railgun.id,
    },
    equippedArmorId: 'starter_eva',
    equippedSkinId: 'skin_nasa_default',
  };

  private chapterProgress: ChapterProgressState = createInitialChapterProgress();

  // Input state (Desktop + Mobile Touch)
  private keys: Record<string, boolean> = {};
  private pointerLocked = false;
  private mouseDown = false;
  private draggingLook = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  private touchControlsEnabled = false;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchFiring = false;

  private raycaster = new THREE.Raycaster();
  private hudThrottle = 0;

  constructor(container: HTMLElement, onHudUpdate: (state: HudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.mpClient = new MultiplayerClient(
      (ev) => this.handleServerEvent(ev),
      () => this.emitHud(),
    );
    this.voiceChat = new VoiceChatManager(this.mpClient, () => this.emitHud());
    this.init();
  }

  private detectSoftwareGl(): boolean {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private getLocalDeviceType(): 'pc' | 'mobile' {
    return this.touchControlsEnabled ? 'mobile' : 'pc';
  }

  private loadInitialGraphicsSettings(): GraphicsSettings {
    const fallbackPreset: GraphicsQualityPreset = this.isSoftwareGl
      ? 'low'
      : this.touchControlsEnabled
        ? 'medium'
        : 'high';
    const fallback: GraphicsSettings = { ...GRAPHICS_PRESETS[fallbackPreset], showFps: false };
    try {
      const raw = localStorage.getItem(this.graphicsStorageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<GraphicsSettings>;
      const preset: GraphicsQualityPreset =
        parsed.preset && parsed.preset in GRAPHICS_PRESETS ? parsed.preset : fallbackPreset;
      const base = GRAPHICS_PRESETS[preset];
      return {
        preset,
        renderScale:
          typeof parsed.renderScale === 'number'
            ? Math.max(0.6, Math.min(1.25, parsed.renderScale))
            : base.renderScale,
        shadows: typeof parsed.shadows === 'boolean' ? parsed.shadows : base.shadows,
        bloom: typeof parsed.bloom === 'boolean' ? parsed.bloom : base.bloom,
        particleDensity:
          parsed.particleDensity === 'low' || parsed.particleDensity === 'medium' || parsed.particleDensity === 'high'
            ? parsed.particleDensity
            : base.particleDensity,
        fpsCap: parsed.fpsCap === 30 || parsed.fpsCap === 60 || parsed.fpsCap === 0 ? parsed.fpsCap : base.fpsCap,
        showFps: typeof parsed.showFps === 'boolean' ? parsed.showFps : false,
      };
    } catch {
      return fallback;
    }
  }

  private loadInitialShopState(): ShopHudState {
    const starterIds = [
      STARTER_SLOT_GUNS.rifle.id,
      STARTER_SLOT_GUNS.shotgun.id,
      STARTER_SLOT_GUNS.railgun.id,
    ];
    const fallback: ShopHudState = {
      coins: 0,
      ownedGunIds: [...starterIds],
      ownedArmorIds: ['starter_eva'],
      ownedSkinIds: ['skin_nasa_default'],
      equippedGuns: {
        rifle: STARTER_SLOT_GUNS.rifle.id,
        shotgun: STARTER_SLOT_GUNS.shotgun.id,
        railgun: STARTER_SLOT_GUNS.railgun.id,
      },
      equippedArmorId: 'starter_eva',
      equippedSkinId: 'skin_nasa_default',
    };
    try {
      const raw = localStorage.getItem(this.shopStorageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<ShopHudState>;
      const ownedGunIds = Array.from(
        new Set([...starterIds, ...(Array.isArray(parsed.ownedGunIds) ? parsed.ownedGunIds : [])]),
      );
      const ownedArmorIds = Array.from(
        new Set(['starter_eva', ...(Array.isArray(parsed.ownedArmorIds) ? parsed.ownedArmorIds : [])]),
      );
      const ownedSkinIds = Array.from(
        new Set(['skin_nasa_default', ...(Array.isArray(parsed.ownedSkinIds) ? parsed.ownedSkinIds : [])]),
      );
      const eqGuns = parsed.equippedGuns || fallback.equippedGuns;
      return {
        coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0,
        ownedGunIds,
        ownedArmorIds,
        ownedSkinIds,
        equippedGuns: {
          rifle: ownedGunIds.includes(eqGuns.rifle) ? eqGuns.rifle : STARTER_SLOT_GUNS.rifle.id,
          shotgun: ownedGunIds.includes(eqGuns.shotgun) ? eqGuns.shotgun : STARTER_SLOT_GUNS.shotgun.id,
          railgun: ownedGunIds.includes(eqGuns.railgun) ? eqGuns.railgun : STARTER_SLOT_GUNS.railgun.id,
        },
        equippedArmorId:
          typeof parsed.equippedArmorId === 'string' && ownedArmorIds.includes(parsed.equippedArmorId)
            ? parsed.equippedArmorId
            : 'starter_eva',
        equippedSkinId:
          typeof parsed.equippedSkinId === 'string' && ownedSkinIds.includes(parsed.equippedSkinId)
            ? parsed.equippedSkinId
            : 'skin_nasa_default',
      };
    } catch {
      return fallback;
    }
  }

  private saveShopState(): void {
    try {
      localStorage.setItem(this.shopStorageKey, JSON.stringify(this.shop));
    } catch {
      // Ignore storage restrictions
    }
  }

  private awardKillCoins(): void {
    this.shop.coins += COINS_PER_KILL;
    this.saveShopState();
  }

  private loadInitialChapterProgress(): ChapterProgressState {
    try {
      const raw = localStorage.getItem(CHAPTER_PROGRESS_STORAGE_KEY);
      if (!raw) return createInitialChapterProgress();
      return sanitizeChapterProgress(JSON.parse(raw));
    } catch {
      return createInitialChapterProgress();
    }
  }

  private saveChapterProgress(): void {
    try {
      localStorage.setItem(CHAPTER_PROGRESS_STORAGE_KEY, JSON.stringify(this.chapterProgress));
    } catch {
      // Ignore storage restrictions
    }
  }

  private markChapterCompleted(chapter: ChapterId): void {
    this.chapterProgress = completeChapter(this.chapterProgress, chapter);
    this.saveChapterProgress();
  }

  private ensureChapterUnlockedOrWarn(chapter: ChapterId): boolean {
    if (isChapterUnlocked(this.chapterProgress, chapter)) return true;
    this.pushRadio(
      'System',
      `Chapter ${chapter} is locked. Complete Chapter ${chapter - 1} or enter code 2480 to unlock all chapters.`,
      '#F59E0B',
    );
    this.emitHud();
    return false;
  }

  public unlockAllChaptersWithCode(rawCode: string): boolean {
    const result = tryUnlockAllWithCode(this.chapterProgress, rawCode);
    if (!result.unlocked) return false;
    this.chapterProgress = result.state;
    this.saveChapterProgress();
    this.audio.unlock();
    this.audio.playTaskComplete();
    this.emitHud();
    return true;
  }

  public resetChapterProgression(): void {
    this.chapterProgress = resetChapterProgress();
    this.saveChapterProgress();
    this.emitHud();
  }

  private getSlotSpec(wId: WeaponId): {
    id: string;
    name: string;
    shortName: string;
    damage: number;
    fireRate: number;
    magSize: number;
    maxReserve: number;
    reloadTime: number;
    pellets: number;
    spread: number;
    range: number;
    tracerColor: number;
    accentHex: string;
    modelStyle: WeaponModelStyle | 'melee';
  } {
    if (wId === 'melee') {
      return {
        ...WEAPONS.melee,
        modelStyle: 'melee',
      };
    }
    const gun = getGunById(this.shop.equippedGuns[wId]);
    const shortName = gun.name
      .replace('Desert Eagle', 'Deagle')
      .replace('MK-11 Pulse Rifle', 'Pulse Rifle')
      .replace('Europa Breacher', 'Cryo Shotgun')
      .replace('Jovian Rail Cannon', 'Rail Cannon')
      .slice(0, 16);
    return {
      id: gun.id,
      name: gun.name,
      shortName,
      damage: gun.damage,
      fireRate: gun.fireRate,
      magSize: gun.magSize,
      maxReserve: gun.maxReserve,
      reloadTime: gun.reloadTime,
      pellets: gun.pellets,
      spread: gun.spread,
      range: gun.range,
      tracerColor: gun.tracerColor,
      accentHex: gun.accentHex,
      modelStyle: gun.modelStyle,
    };
  }

  private applyEquippedArmorStats(healBonus = false): void {
    const armor = getArmorById(this.shop.equippedArmorId);
    const prevMaxHp = this.maxHealth;
    const prevMaxShield = this.maxShield;
    this.maxHealth = 100 + armor.bonusHealth;
    this.maxShield = 50 + armor.bonusShield;
    if (healBonus) {
      this.health = Math.min(this.maxHealth, this.health + Math.max(0, this.maxHealth - prevMaxHp));
      this.shield = Math.min(this.maxShield, this.shield + Math.max(0, this.maxShield - prevMaxShield));
    } else {
      this.health = Math.min(this.maxHealth, this.health);
      this.shield = Math.min(this.maxShield, this.shield);
    }
  }

  public buyGun(gunId: string): void {
    const gun = getGunById(gunId);
    if (!gun || gun.price <= 0) return;
    if (this.shop.ownedGunIds.includes(gun.id)) {
      this.equipGun(gun.id);
      return;
    }
    if (this.shop.coins < gun.price) return;
    this.shop.coins -= gun.price;
    this.shop.ownedGunIds = [...this.shop.ownedGunIds, gun.id];
    this.shop.equippedGuns = { ...this.shop.equippedGuns, [gun.slot]: gun.id };
    this.ammo[gun.slot] = { mag: gun.magSize, reserve: Math.min(gun.maxReserve, gun.magSize * 5) };
    this.saveShopState();
    this.rebuildEquippedViewModels();
    this.audio.playPurchase();
    this.emitHud();
  }

  public equipGun(gunId: string): void {
    const gun = getGunById(gunId);
    if (!gun || !this.shop.ownedGunIds.includes(gun.id)) return;
    this.shop.equippedGuns = { ...this.shop.equippedGuns, [gun.slot]: gun.id };
    this.ammo[gun.slot] = {
      mag: gun.magSize,
      reserve: Math.min(gun.maxReserve, Math.max(this.ammo[gun.slot].reserve, gun.magSize * 4)),
    };
    this.reloading = false;
    this.reloadTimer = 0;
    this.weaponEquipAnim = 1.0;
    this.saveShopState();
    this.rebuildEquippedViewModels();
    this.audio.playInspect();
    this.emitHud();
  }

  public buyArmor(armorId: string): void {
    const armor = getArmorById(armorId);
    if (!armor || armor.price <= 0) return;
    if (this.shop.ownedArmorIds.includes(armor.id)) {
      this.equipArmor(armor.id);
      return;
    }
    if (this.shop.coins < armor.price) return;
    this.shop.coins -= armor.price;
    this.shop.ownedArmorIds = [...this.shop.ownedArmorIds, armor.id];
    this.shop.equippedArmorId = armor.id;
    this.applyEquippedArmorStats(true);
    this.saveShopState();
    this.audio.playPurchase();
    this.emitHud();
  }

  public equipArmor(armorId: string): void {
    const armor = getArmorById(armorId);
    if (!armor || !this.shop.ownedArmorIds.includes(armor.id)) return;
    this.shop.equippedArmorId = armor.id;
    this.applyEquippedArmorStats(true);
    this.saveShopState();
    this.audio.playPickup();
    this.emitHud();
  }

  public buySkin(skinId: string): void {
    const skin = getSkinById(skinId);
    if (!skin || skin.price <= 0) return;
    if (this.shop.ownedSkinIds.includes(skin.id)) {
      this.equipSkin(skin.id);
      return;
    }
    if (this.shop.coins < skin.price) return;
    this.shop.coins -= skin.price;
    this.shop.ownedSkinIds = [...this.shop.ownedSkinIds, skin.id];
    this.shop.equippedSkinId = skin.id;
    this.saveShopState();
    this.rebuildEquippedViewModels();
    this.audio.playPurchase();
    this.emitHud();
  }

  public equipSkin(skinId: string): void {
    const skin = getSkinById(skinId);
    if (!skin || !this.shop.ownedSkinIds.includes(skin.id)) return;
    this.shop.equippedSkinId = skin.id;
    this.saveShopState();
    this.rebuildEquippedViewModels();
    this.audio.playInspect();
    this.emitHud();
  }

  public inspectWeapon(): void {
    if (!this.isCombatPhase() || this.isSpaceCombatPhase() || this.reloading) return;
    this.weaponInspectTimer = 2.2;
    this.audio.playInspect();
  }

  private getTargetPixelRatio(): number {
    const baseDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.6);
    return Math.max(0.55, Math.min(2.0, baseDpr * this.graphics.renderScale));
  }

  private ensureComposer(w: number, h: number): void {
    if (this.isSoftwareGl || this.composer) return;
    const composer = new EffectComposer(this.renderer);
    composer.setPixelRatio(this.getTargetPixelRatio());
    composer.setSize(w, h);
    composer.addPass(new RenderPass(this.scene, this.camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5))),
      0.28,
      0.24,
      1.05,
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    this.bloomPass = bloomPass;
    this.composer = composer;
  }

  public getGraphicsSettings(): GraphicsSettings {
    return { ...this.graphics };
  }

  public applyGraphicsSettings(
    update: GraphicsQualityPreset | Partial<GraphicsSettings>,
    persist = true,
  ): void {
    const next: GraphicsSettings =
      typeof update === 'string'
        ? { ...this.graphics, ...GRAPHICS_PRESETS[update] }
        : { ...this.graphics, ...update };
    next.renderScale = Math.max(0.6, Math.min(1.25, Number(next.renderScale) || 1));
    this.graphics = next;

    if (this.renderer) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const pr = this.getTargetPixelRatio();
      this.renderer.setPixelRatio(pr);
      this.renderer.setSize(w, h);

      const wantShadows = next.shadows && !this.isSoftwareGl;
      if (this.renderer.shadowMap.enabled !== wantShadows) {
        this.renderer.shadowMap.enabled = wantShadows;
        if (this.keyLight) {
          this.keyLight.castShadow = wantShadows;
        }
        this.renderer.shadowMap.needsUpdate = true;
      }
      const shadowSize = next.preset === 'ultra' ? 2048 : 1024;
      if (this.keyLight && this.keyLight.shadow.mapSize.width !== shadowSize) {
        this.keyLight.shadow.mapSize.width = shadowSize;
        this.keyLight.shadow.mapSize.height = shadowSize;
        this.keyLight.shadow.map?.dispose();
        this.keyLight.shadow.map = null;
        this.renderer.shadowMap.needsUpdate = true;
      }

      if (next.bloom && !this.isSoftwareGl) {
        this.ensureComposer(w, h);
        this.composer?.setPixelRatio(pr);
        this.composer?.setSize(w, h);
        this.bloomPass?.resolution.set(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
      }
    }

    if (this.scene) {
      this.scene.environmentIntensity =
        next.preset === 'low' ? 0.28 : next.preset === 'medium' ? 0.38 : 0.45;
    }

    if (persist) {
      try {
        localStorage.setItem(this.graphicsStorageKey, JSON.stringify(this.graphics));
      } catch {
        // Ignore storage quota / private mode restrictions
      }
    }
    this.emitHud();
  }

  private get maxTracers(): number {
    return this.graphics.particleDensity === 'low' ? 14 : this.graphics.particleDensity === 'medium' ? 20 : MAX_TRACERS;
  }

  private get maxParticles(): number {
    return this.graphics.particleDensity === 'low' ? 16 : this.graphics.particleDensity === 'medium' ? 32 : MAX_PARTICLES;
  }

  private get particleDensityScale(): number {
    return this.graphics.particleDensity === 'low' ? 0.45 : this.graphics.particleDensity === 'medium' ? 0.72 : 1.0;
  }

  private init(): void {
    this.isSoftwareGl = this.detectSoftwareGl();
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    this.touchControlsEnabled =
      isCoarsePointer || isMobileUa || (!hasFinePointer && navigator.maxTouchPoints > 0) || window.innerWidth < 768;
    this.graphics = this.loadInitialGraphicsSettings();
    this.screenZoomMode = this.loadInitialScreenZoomMode();
    this.shop = this.loadInitialShopState();
    this.chapterProgress = this.loadInitialChapterProgress();
    this.applyEquippedArmorStats(true);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);
    this.scene.fog = new THREE.FogExp2(0x091324, 0.006);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    this.camera = new THREE.PerspectiveCamera(this.getDesiredFov(aspect), aspect, 0.1, 900);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.graphics.preset !== 'low',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.88;
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.graphics.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    if (!this.isSoftwareGl && this.graphics.bloom) {
      this.ensureComposer(w, h);
    }

    // Studio environment map for crisp PBR reflections with restrained IBL intensity
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity =
      this.graphics.preset === 'low' ? 0.28 : this.graphics.preset === 'medium' ? 0.38 : 0.45;
    pmremGenerator.dispose();

    // Shared unit geometries for tracers, particles, orbs, and exhaust
    this.sharedTracerGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    this.sharedTracerGeo.rotateX(Math.PI / 2);
    this.sharedParticleGeo = new THREE.TetrahedronGeometry(0.13, 0);
    this.sharedOrbGeo = new THREE.SphereGeometry(0.26, 8, 8);
    this.sharedExhaustGeo = new THREE.DodecahedronGeometry(1.0, 0);
    this.sharedRiftGeo = new THREE.RingGeometry(0.4, 1.7, 20);
    this.sharedWaveRingGeo = new THREE.RingGeometry(0.65, 1.0, 24);
    this.sharedFireballGeo = new THREE.SphereGeometry(1.0, 14, 10);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createGameTextures(maxAniso);

    this.setupLighting();
    this.buildLaunchScene();
    this.buildCabinScene();
    this.buildOrbitScene();
    this.buildSpaceScene();
    this.buildEuropaScene();
    this.buildStarbaseScene();
    this.buildStarshipCabinScene();
    this.buildMarsShipTasksScene();
    this.buildMarsBaseInteriorScene();
    this.buildMarsSurfaceScene();
    this.buildSpaceCombatScene();
    this.buildCh4Scenes();
    this.buildCh6Scenes();
    this.buildCh7Scenes();
    this.buildDuelArenaScene();
    this.buildPlayerWeapons();

    // Start in Title preview mode showing the Earth Launchpad & Rocket
    this.setSceneVisibility('launch');
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.emitHud();
    this.clock.start();
    this.lastFrameMs = performance.now();
    this.tick();
  }

  private setupLighting(): void {
    this.hemiLight = new THREE.HemisphereLight(0x5b9bd5, 0x0d1526, 0.48);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffdfb8, 1.38);
    this.keyLight.position.set(42, 68, 35);
    this.keyLight.castShadow = !this.isSoftwareGl && this.graphics.shadows;
    const shadowSize = this.graphics.preset === 'ultra' ? 2048 : 1024;
    this.keyLight.shadow.mapSize.width = shadowSize;
    this.keyLight.shadow.mapSize.height = shadowSize;
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 170;
    const d = 52;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    this.rimLight.position.set(-40, 26, -45);
    this.scene.add(this.rimLight);
  }

  private buildLaunchScene(): void {
    this.scene.add(this.launchGroup);

    // Earth launch ground
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.88,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(180, 48), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.launchGroup.add(ground);

    // Launchpad concrete apron
    const padMat = new THREE.MeshStandardMaterial({
      map: this.textures.launchpadMap,
      roughness: 0.75,
      metalness: 0.15,
    });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 0.8, 32), padMat);
    pad.position.y = 0.4;
    pad.receiveShadow = true;
    this.launchGroup.add(pad);

    // Launch Gantry Tower
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.78 });
    const gantry = new THREE.Group();
    gantry.position.set(-7.5, 0.8, -2);
    for (const [gx, gz] of [
      [-1.4, -1.4],
      [1.4, -1.4],
      [-1.4, 1.4],
      [1.4, 1.4],
    ]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 25, 0.45), steelMat);
      col.position.set(gx, 12.5, gz);
      col.castShadow = true;
      gantry.add(col);
    }
    for (let y = 4; y <= 24; y += 5) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 3.2), steelMat);
      brace.position.y = y;
      gantry.add(brace);
    }
    const gantryArmPivot = new THREE.Group();
    gantryArmPivot.position.set(1.2, 15.6, 0);
    const bridgeArm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 1.6), steelMat);
    bridgeArm.position.set(2.6, 0, 4.2);
    gantryArmPivot.add(bridgeArm);
    gantry.add(gantryArmPivot);
    this.gantryArm = gantryArmPivot;

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    );
    beacon.position.set(0, 25.4, 0);
    gantry.add(beacon);
    this.launchGroup.add(gantry);

    // Launchpad perimeter floodlight towers
    const floodMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 1.15,
    });
    for (const [fx, fz] of [
      [13, 10],
      [-13, 10],
      [13, -10],
    ]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 9, 8), steelMat);
      mast.position.set(fx, 4.9, fz);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.4), floodMat);
      lamp.position.set(fx, 9.4, fz);
      lamp.lookAt(0, 4, 0);
      this.launchGroup.add(mast, lamp);
    }

    // Flame trench exhaust deflectors & cryogenic propellant storage tanks
    const deflectorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.25 });
    for (const side of [-1, 1]) {
      const deflector = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 5.2), deflectorMat);
      deflector.position.set(side * 5.8, 1.1, 0);
      deflector.rotation.z = side * -0.42;
      this.launchGroup.add(deflector);
    }
    const tankMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.55 });
    for (const [tx, tz] of [
      [-15, -12],
      [-19, -9],
    ]) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 14), tankMat);
      sphere.position.set(tx, 2.5, tz);
      sphere.castShadow = true;
      this.launchGroup.add(sphere);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 11, 8), steelMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(tx + 5.5, 0.9, tz + 3);
      pipe.rotation.y = -0.45;
      this.launchGroup.add(pipe);
    }

    // Perimeter blast berm segments
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.8, 1.2), deflectorMat);
      wall.position.set(Math.cos(a) * 24, 0.9, Math.sin(a) * 24);
      wall.rotation.y = -a + Math.PI / 2;
      this.launchGroup.add(wall);
    }

    // NASA Space Shuttle stack on pad
    this.rocketLaunchRig = createRocketModel(this.textures, this.isSoftwareGl, { includeStack: true });
    this.rocketLaunchRig.group.position.set(0, 0.8, 0);
    this.launchGroup.add(this.rocketLaunchRig.group);

    // Distant Vehicle Assembly Hangar & Telemetry Radar Mast for extra pad realism
    const hangar = new THREE.Mesh(
      new THREE.BoxGeometry(16, 12, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 }),
    );
    hangar.position.set(34, 6, -32);
    hangar.castShadow = true;
    hangar.receiveShadow = true;
    const hangarDoor = new THREE.Mesh(
      new THREE.BoxGeometry(8, 9, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 }),
    );
    hangarDoor.position.set(34, 4.5, -24.9);
    const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 15, 8), steelMat);
    radarMast.position.set(-28, 7.5, -26);
    const radarHead = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.1, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.75 }),
    );
    radarHead.position.set(-28, 15.2, -26);
    this.launchGroup.add(hangar, hangarDoor, radarMast, radarHead);

    // Star dome
    this.launchGroup.add(this.createStarField(260, 260));
  }

  private buildCabinScene(): void {
    this.scene.add(this.cabinGroup);
    this.cabinRig = createCabinInterior();
    this.cabinGroup.add(this.cabinRig.group);

    // Create 5 crewmates in shuttle flight deck
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      this.cabinGroup.add(rig.group);
      this.cabinActors.set(member.id, rig);
    });
    this.setCabinCrewPose(true);

    // Stars visible outside forward window
    this.cabinGroup.add(this.createStarField(180, 160));
  }

  private setCabinCrewPose(seated: boolean): void {
    const standingSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -2.1, z: -1.1, yaw: Math.PI * 0.85 },
      joe: { x: 1.45, z: -1.65, yaw: Math.PI * 1.15 },
      darrin: { x: 2.25, z: 0.45, yaw: Math.PI * 0.5 },
      kreekcraft: { x: -2.2, z: 1.75, yaw: -Math.PI * 0.5 },
      oalgo: { x: 1.55, z: 4.15, yaw: Math.PI * 0.2 },
    };

    CREW_MANIFEST.forEach((member, idx) => {
      const rig = this.cabinActors.get(member.id);
      if (!rig) return;
      if (seated) {
        const seatPos = this.cabinRig.seatPositions[idx];
        rig.group.position.set(seatPos.x, seatPos.y - 0.14, seatPos.z + 0.06);
        rig.group.rotation.y = Math.PI;
        rig.leftLeg.rotation.x = -Math.PI * 0.46;
        rig.rightLeg.rotation.x = -Math.PI * 0.46;
        rig.rightArm.rotation.x = 0.45;
      } else {
        const spot = standingSpots[member.id];
        rig.group.position.set(spot.x, 0, spot.z);
        rig.group.rotation.y = spot.yaw;
        rig.leftLeg.rotation.x = 0;
        rig.rightLeg.rotation.x = 0;
        rig.rightArm.rotation.x = 0.15;
      }
    });
  }

  private buildOrbitScene(): void {
    this.scene.add(this.orbitGroup);
    this.orbitGroup.add(this.createStarField(260, 320));

    // Curved Earth below in Low Earth Orbit with atmospheric blue rim
    const earthGeo = new THREE.SphereGeometry(95, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      map: this.textures.earthMap,
      roughness: 0.76,
      metalness: 0.04,
    });
    this.earthOrbitMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthOrbitMesh.position.set(0, -106, -24);
    this.earthOrbitMesh.add(createAtmosphereHalo(99, 0x38bdf8));
    this.orbitGroup.add(this.earthOrbitMesh);

    // Full NASA Space Shuttle stack for SRB & External Tank separation sequence
    this.orbitShuttleRig = createRocketModel(this.textures, this.isSoftwareGl, { includeStack: true });
    this.orbitShuttleRig.group.scale.setScalar(0.55);
    this.orbitGroup.add(this.orbitShuttleRig.group);

    // Chapter 2 Mars Starship + Orbital Drop Fuel Tank (shown during ch2_orbit_sep)
    this.marsOrbitStarshipRig = createStarshipModel(this.textures, this.isSoftwareGl, {
      includeBooster: false,
      includeOrbitalTank: true,
    });
    this.marsOrbitStarshipRig.group.scale.setScalar(0.55);
    this.marsOrbitStarshipRig.group.visible = false;
    this.orbitGroup.add(this.marsOrbitStarshipRig.group);

    this.orbitSepFlash = new THREE.PointLight(0xfdba74, 0, 45, 1.5);
    this.orbitSepFlash.position.set(0, 4, -2);
    this.orbitGroup.add(this.orbitSepFlash);
  }

  private buildSpaceScene(): void {
    this.scene.add(this.spaceGroup);
    this.spaceGroup.add(this.createStarField(320, 400));

    // Giant Jupiter with atmospheric glow halo
    const jupGeo = new THREE.SphereGeometry(48, 48, 36);
    const jupMat = new THREE.MeshStandardMaterial({
      map: this.textures.jupiterMap,
      roughness: 0.78,
      metalness: 0.02,
    });
    this.spaceJupiterMesh = new THREE.Mesh(jupGeo, jupMat);
    this.spaceJupiterMesh.position.set(22, 8, -110);
    this.spaceJupiterMesh.add(createAtmosphereHalo(51.5, 0xf59e0b));
    this.spaceGroup.add(this.spaceJupiterMesh);

    // Faint Jovian Ring
    const ringGeo = new THREE.RingGeometry(60, 74, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd6b89c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.44;
    ring.rotation.y = 0.18;
    this.spaceJupiterMesh.add(ring);

    // Europa moon in foreground-right
    const eurGeo = new THREE.SphereGeometry(9.5, 32, 24);
    const eurMat = new THREE.MeshStandardMaterial({
      map: this.textures.europaMap,
      normalMap: this.textures.europaNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.45,
      metalness: 0.08,
    });
    this.spaceEuropaMesh = new THREE.Mesh(eurGeo, eurMat);
    this.spaceEuropaMesh.position.set(-22, -4, -36);
    this.spaceEuropaMesh.add(createAtmosphereHalo(10.3, 0x38bdf8));
    this.spaceGroup.add(this.spaceEuropaMesh);

    // Galilean moons Io & Ganymede in space view
    this.spaceIoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72, metalness: 0.05 }),
    );
    this.spaceIoMesh.position.set(66, 22, -96);
    this.spaceGanymedeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8, metalness: 0.08 }),
    );
    this.spaceGanymedeMesh.position.set(-48, 28, -118);
    this.spaceGroup.add(this.spaceIoMesh, this.spaceGanymedeMesh);

    // Solo NASA Space Shuttle Orbiter cruising toward Europa
    this.spaceRocketRig = createRocketModel(this.textures, this.isSoftwareGl, { includeStack: false });
    this.spaceRocketRig.group.scale.setScalar(0.36);
    this.spaceRocketRig.ssmePlumes.forEach((p) => (p.visible = true));
    this.spaceRocketRig.thrusterLight.intensity = 2.6;
    this.spaceGroup.add(this.spaceRocketRig.group);

    // Chapter 2 Deep Space Planets & Starship cruising from Earth to Mars
    this.spaceMarsMesh = new THREE.Mesh(
      new THREE.SphereGeometry(34, 48, 36),
      new THREE.MeshStandardMaterial({
        map: this.textures.marsMap,
        normalMap: this.textures.marsNormal,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughness: 0.82,
      }),
    );
    this.spaceMarsMesh.position.set(16, 6, -98);
    this.spaceMarsMesh.add(createAtmosphereHalo(36.5, 0xf97316));
    this.spaceMarsMesh.visible = false;
    this.spaceGroup.add(this.spaceMarsMesh);

    this.spaceEarthRecedingMesh = new THREE.Mesh(
      new THREE.SphereGeometry(12, 32, 24),
      new THREE.MeshStandardMaterial({ map: this.textures.earthMap, roughness: 0.75 }),
    );
    this.spaceEarthRecedingMesh.position.set(-44, -10, 48);
    this.spaceEarthRecedingMesh.add(createAtmosphereHalo(13.0, 0x38bdf8));
    this.spaceEarthRecedingMesh.visible = false;
    this.spaceGroup.add(this.spaceEarthRecedingMesh);

    this.spaceMarsStarshipRig = createStarshipModel(this.textures, this.isSoftwareGl, { includeBooster: false });
    this.spaceMarsStarshipRig.group.scale.setScalar(0.42);
    this.spaceMarsStarshipRig.raptorPlumes.forEach((p) => (p.visible = true));
    this.spaceMarsStarshipRig.thrusterLight.intensity = 2.8;
    this.spaceMarsStarshipRig.group.visible = false;
    this.spaceGroup.add(this.spaceMarsStarshipRig.group);
  }

  private buildEuropaScene(): void {
    this.scene.add(this.europaGroup);

    // Europa icy terrain (64x64 optimized grid with rich normal + roughness contrast)
    const terrainGeo = new THREE.PlaneGeometry(250, 250, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, groundHeightAt(x, z));
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: this.textures.europaMap,
      normalMap: this.textures.europaNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: this.textures.europaRoughness,
      roughness: 0.78,
      metalness: 0.12,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    this.europaGroup.add(terrain);

    // Giant Jupiter hanging in Europa's starry sky with subtle glowing limb + Io & Ganymede
    const jupSkyGeo = new THREE.SphereGeometry(56, 48, 36);
    const jupSkyMat = new THREE.MeshStandardMaterial({
      map: this.textures.jupiterMap,
      roughness: 0.82,
      metalness: 0.0,
      emissive: 0x3b2214,
      emissiveIntensity: 0.16,
    });
    this.jupiterMesh = new THREE.Mesh(jupSkyGeo, jupSkyMat);
    this.jupiterMesh.position.set(42, 62, -165);
    this.jupiterMesh.add(createAtmosphereHalo(60.2, 0xf59e0b));
    this.europaGroup.add(this.jupiterMesh);

    const ioSky = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72, emissive: 0x7c2d12, emissiveIntensity: 0.18 }),
    );
    ioSky.position.set(-34, 72, -155);
    const ganymedeSky = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }),
    );
    ganymedeSky.position.set(108, 48, -172);
    this.europaGroup.add(ioSky, ganymedeSky);

    // Stars overhead
    this.europaGroup.add(this.createStarField(260, 320));

    // Drifting Europa ice frost motes (restrained opacity to keep viewport clear)
    const frostCount = 160;
    const frostGeo = new THREE.BufferGeometry();
    const frostPos = new Float32Array(frostCount * 3);
    for (let i = 0; i < frostCount; i++) {
      frostPos[i * 3] = (Math.random() - 0.5) * 110;
      frostPos[i * 3 + 1] = 0.5 + Math.random() * 14;
      frostPos[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    frostGeo.setAttribute('position', new THREE.BufferAttribute(frostPos, 3));
    this.frostPoints = new THREE.Points(
      frostGeo,
      new THREE.PointsMaterial({
        color: 0xbae6fd,
        map: this.textures.glowSprite,
        size: 0.34,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.europaGroup.add(this.frostPoints);

    // Instanced jagged ice spires around perimeter & scattered mid-ground cover
    const spireGeo = new THREE.ConeGeometry(1.8, 9.5, 5);
    spireGeo.translate(0, 4.4, 0);
    const spireMat = new THREE.MeshPhysicalMaterial({
      color: 0x689ec2,
      roughness: 0.26,
      metalness: 0.1,
      clearcoat: this.isSoftwareGl ? 0 : 0.65,
    });
    const spireCount = 58;
    const spires = new THREE.InstancedMesh(spireGeo, spireMat, spireCount);
    spires.castShadow = !this.isSoftwareGl;
    spires.receiveShadow = true;

    const color = new THREE.Color();
    for (let i = 0; i < spireCount; i++) {
      const isPerimeter = i < 40;
      const angle = isPerimeter ? (i / 40) * Math.PI * 2 : (i * 2.39996) % (Math.PI * 2);
      const radius = isPerimeter ? 64 + (i % 5) * 4.5 : 22 + ((i * 7) % 34);
      const sx = Math.cos(angle) * radius;
      const sz = Math.sin(angle) * radius;
      const sy = groundHeightAt(sx, sz) - 0.35;

      const s = isPerimeter ? 1.1 + (i % 4) * 0.45 : 0.45 + (i % 3) * 0.22;
      _v1.set(sx, sy, sz);
      _euler.set(Math.sin(i) * 0.14, i * 1.1, Math.cos(i) * 0.14);
      _quat.setFromEuler(_euler);
      _scale.set(s * (0.85 + (i % 3) * 0.15), s * (0.9 + (i % 4) * 0.2), s);
      _mat4.compose(_v1, _quat, _scale);
      spires.setMatrixAt(i, _mat4);

      color.setHSL(0.56, 0.42, 0.46 + (i % 4) * 0.05);
      spires.setColorAt(i, color);
    }
    spires.instanceMatrix.needsUpdate = true;
    if (spires.instanceColor) spires.instanceColor.needsUpdate = true;
    spires.computeBoundingSphere();
    this.europaGroup.add(spires);

    // Instanced faceted glacial boulders across arena
    const boulderGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0x4b7796,
      roughness: 0.42,
      metalness: 0.12,
    });
    const boulderCount = 44;
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderCount);
    boulders.castShadow = !this.isSoftwareGl;
    boulders.receiveShadow = true;
    for (let i = 0; i < boulderCount; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const rad = 16 + ((i * 11.3) % 44);
      const bx = Math.cos(a) * rad;
      const bz = Math.sin(a) * rad;
      const by = groundHeightAt(bx, bz) + 0.1;
      const bs = 0.55 + (i % 4) * 0.32;
      _v1.set(bx, by, bz);
      _euler.set(i * 0.7, i * 1.3, i * 0.5);
      _quat.setFromEuler(_euler);
      _scale.set(bs * 1.25, bs * 0.72, bs);
      _mat4.compose(_v1, _quat, _scale);
      boulders.setMatrixAt(i, _mat4);
      color.setHSL(0.56, 0.32, 0.42 + (i % 3) * 0.05);
      boulders.setColorAt(i, color);
    }
    boulders.instanceMatrix.needsUpdate = true;
    if (boulders.instanceColor) boulders.instanceColor.needsUpdate = true;
    boulders.computeBoundingSphere();
    this.europaGroup.add(boulders);

    // Glowing subsurface cryo-fissure cracks along outer basin ridges
    const fissureMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.35;
      const fx = Math.cos(angle) * 44;
      const fz = Math.sin(angle) * 44;
      const fy = groundHeightAt(fx, fz) + 0.06;
      const fissure = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 8.5), fissureMat);
      fissure.position.set(fx, fy, fz);
      fissure.rotation.y = angle + 0.4;
      this.europaGroup.add(fissure);
    }

    // Crashed NASA Space Shuttle Orbiter + skid trench wreckage behind player
    const padY = groundHeightAt(0, -16);
    this.rocketEuropaRig = createRocketModel(this.textures, this.isSoftwareGl, {
      includeStack: false,
      crashed: true,
    });
    this.rocketEuropaRig.group.rotation.order = 'YXZ';
    this.rocketEuropaRig.group.rotation.set(-Math.PI * 0.53, Math.PI + 0.28, 0.22);
    this.rocketEuropaRig.group.position.set(0, padY + 1.9, -16);
    this.europaGroup.add(this.rocketEuropaRig.group);

    const crashSite = createEuropaCrashSite(this.textures);
    crashSite.position.set(0, padY, -16);
    crashSite.rotation.y = 0.28;
    this.europaGroup.add(crashSite);

    // Research Outpost Comms Shelter & Radar Array near landing pad
    const outpostGroup = new THREE.Group();
    const ox = -11.5;
    const oz = -16.5;
    outpostGroup.position.set(ox, groundHeightAt(ox, oz), oz);
    const shelterMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.65 });
    const shelter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 2.4), shelterMat);
    shelter.position.y = 1.0;
    shelter.castShadow = true;
    shelter.receiveShadow = true;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.8, 8), shelterMat);
    mast.position.set(0.8, 3.0, 0);
    const dishPivot = new THREE.Group();
    dishPivot.position.set(0.8, 4.3, 0);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 14, 1, true), shelterMat);
    dish.material.side = THREE.DoubleSide;
    dish.rotation.x = Math.PI * 0.38;
    dishPivot.add(dish);
    this.commsDish = dishPivot;
    const rtgCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.95 }),
    );
    rtgCore.position.set(-1.1, 1.1, 0.9);
    outpostGroup.add(shelter, mast, dishPivot, rtgCore);
    // Outpost solar wing arrays + warning floodlight mast
    const solarPanelMat = new THREE.MeshStandardMaterial({
      color: 0x0c4a6e,
      roughness: 0.22,
      metalness: 0.78,
      emissive: 0x075985,
      emissiveIntensity: 0.25,
    });
    for (const sSide of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.05), solarPanelMat);
      wing.position.set(sSide * 2.9, 1.35, 0);
      wing.rotation.x = 0.42;
      outpostGroup.add(wing);
    }
    this.europaGroup.add(outpostGroup);

    // Europa Cryo-Probe Ice Drill Rig with rotating auger + Perimeter Floodlight Tripods
    const drillGroup = new THREE.Group();
    const dx = -18.5;
    const dz = -5.5;
    drillGroup.position.set(dx, groundHeightAt(dx, dz), dz);
    for (let leg = 0; leg < 3; leg++) {
      const a = (leg / 3) * Math.PI * 2;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), shelterMat);
      strut.position.set(Math.cos(a) * 0.72, 1.55, Math.sin(a) * 0.72);
      strut.rotation.set(Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34);
      drillGroup.add(strut);
    }
    const drillCap = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 0.55, 10), shelterMat);
    drillCap.position.y = 3.05;
    const auger = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 2.8, 6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7, metalness: 0.7 }),
    );
    auger.rotation.x = Math.PI;
    auger.position.y = 1.45;
    this.europaDrillAuger = auger;
    drillGroup.add(drillCap, auger);
    this.europaGroup.add(drillGroup);

    const lightHeadMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 1.4,
    });
    for (const [fx, fz, yaw] of [
      [-6.8, -11.5, 0.3],
      [7.4, -11.8, -0.35],
    ]) {
      const tripod = new THREE.Group();
      tripod.position.set(fx, groundHeightAt(fx, fz), fz);
      tripod.rotation.y = yaw;
      const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 3.4, 8), shelterMat);
      mastPole.position.y = 1.7;
      const lampBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.22), lightHeadMat);
      lampBar.position.set(0, 3.45, 0.08);
      tripod.add(mastPole, lampBar);
      this.europaGroup.add(tripod);
    }

    // Translucent crystalline Europa ice crystal clusters & 3 active cryo-geyser steam vents
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: this.isSoftwareGl ? 0 : 0.9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.22,
    });
    for (const [cx, cz, rot] of [
      [-26, 22, 0.4],
      [28, 19, -0.5],
      [-32, -18, 0.8],
      [31, -24, -0.3],
      [8, 38, 0.2],
      [-14, 34, -0.6],
    ]) {
      const cluster = new THREE.Group();
      const gy = groundHeightAt(cx, cz);
      cluster.position.set(cx, gy, cz);
      cluster.rotation.y = rot;
      for (let s = 0; s < 3; s++) {
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.45 + s * 0.14, 2.6 + s * 0.75, 5), crystalMat);
        shard.position.set((s - 1) * 0.55, 1.1 + s * 0.2, (s % 2) * 0.35);
        shard.rotation.set((s - 1) * 0.22, s, (s - 1) * 0.28);
        shard.castShadow = !this.isSoftwareGl;
        cluster.add(shard);
      }
      this.europaGroup.add(cluster);
    }

    const ventMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72, metalness: 0.15 });
    for (const [vx, vz] of [
      [-22, 8],
      [25, 22],
      [-12, 32],
    ]) {
      const vy = groundHeightAt(vx, vz);
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.6, 0.55, 10), ventMat);
      mound.position.set(vx, vy + 0.22, vz);
      this.europaGroup.add(mound);
      this.geyserVents.push(new THREE.Vector3(vx, vy + 0.5, vz));
    }

    // Rescue Starship Landing Zone (LZ-01) beacon ring + Starship Europa Lander (visible during Rescue Act 2)
    const lzX = 16;
    const lzZ = -6;
    const lzY = groundHeightAt(lzX, lzZ);
    this.europaRescueLzGroup = new THREE.Group();
    this.europaRescueLzGroup.position.set(lzX, lzY + 0.05, lzZ);
    const lzRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.65, 32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }),
    );
    lzRing.rotation.x = -Math.PI / 2;
    this.europaRescueLzGroup.add(lzRing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.45, 8),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.2 }),
      );
      marker.position.set(Math.cos(a) * 4.8, 0.22, Math.sin(a) * 4.8);
      this.europaRescueLzGroup.add(marker);
    }
    this.europaRescueLzGroup.visible = false;
    this.europaGroup.add(this.europaRescueLzGroup);

    this.starshipEuropaRig = createStarshipModel(this.textures, this.isSoftwareGl, { includeBooster: false });
    this.starshipEuropaRig.group.visible = false;
    this.europaGroup.add(this.starshipEuropaRig.group);

    // Research beacons near landing site
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.15,
    });
    for (const [bx, bz] of [
      [-10, -8],
      [10, -8],
      [-16, 12],
      [16, 12],
    ]) {
      const pole = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.8, 8), beaconMat);
      post.position.y = 1.4;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), glowMat);
      head.position.y = 2.9;
      pole.add(post, head);
      pole.position.set(bx, groundHeightAt(bx, bz), bz);
      this.europaGroup.add(pole);
    }

    // Deploy the 5 crewmates on Europa!
    const anchors: Record<SquadMemberId, [number, number]> = {
      caseoh: [-6.5, -5.5],
      joe: [6.5, -5.5],
      darrin: [-11.5, -10.5],
      kreekcraft: [11.5, -10.5],
      oalgo: [0, -7.2],
    };

    for (const member of CREW_MANIFEST) {
      const [ax, az] = anchors[member.id];
      const ay = groundHeightAt(ax, az);
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      rig.group.position.set(ax, ay, az);
      this.europaGroup.add(rig.group);
      this.squadActors.set(member.id, rig);
      this.squadCombatAnchors.set(member.id, new THREE.Vector3(ax, ay, az));
      this.squadPositions.set(member.id, new THREE.Vector3(ax, ay, az));
      this.squadFireTimers.set(member.id, 0.4 + Math.random() * 1.2);
    }
  }

  private buildStarbaseScene(): void {
    this.scene.add(this.starbaseGroup);

    const earthGround = new THREE.Mesh(
      new THREE.CircleGeometry(220, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.12 }),
    );
    earthGround.rotation.x = -Math.PI / 2;
    earthGround.receiveShadow = true;
    this.starbaseGroup.add(earthGround);

    // Coastal road & ocean horizon strip
    const coastStrip = new THREE.Mesh(
      new THREE.RingGeometry(120, 220, 48),
      new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.35, metalness: 0.3 }),
    );
    coastStrip.rotation.x = -Math.PI / 2;
    coastStrip.position.y = 0.04;
    this.starbaseGroup.add(coastStrip);

    this.starbaseTowerRig = createStarbaseTower(this.textures);
    this.starbaseGroup.add(this.starbaseTowerRig.group);

    this.starshipStackRig = createStarshipModel(this.textures, this.isSoftwareGl, {
      includeBooster: true,
      includeOrbitalTank: true,
    });
    if (this.starshipStackRig.orbitalTank) {
      this.starshipStackRig.orbitalTank.visible = false;
    }
    this.starshipStackRig.group.position.set(0, 3.6, 0);
    this.starbaseGroup.add(this.starshipStackRig.group);

    this.starbaseGroup.add(this.createStarField(240, 280));
  }

  private buildStarshipCabinScene(): void {
    this.scene.add(this.starshipCabinGroup);
    this.starshipCabinRig = createStarshipCabinInterior(this.textures, this.isSoftwareGl);
    this.starshipCabinGroup.add(this.starshipCabinRig.group);

    // Rescue Commander seated at the helm console
    this.rescueCommanderRig = createRescueCommander(this.textures, this.isSoftwareGl);
    this.rescueCommanderRig.group.position.set(
      this.starshipCabinRig.pilotSeatPos.x,
      this.starshipCabinRig.pilotSeatPos.y - 0.14,
      this.starshipCabinRig.pilotSeatPos.z + 0.06,
    );
    this.rescueCommanderRig.group.rotation.y = Math.PI + 0.14;
    this.rescueCommanderRig.leftLeg.rotation.x = -Math.PI * 0.46;
    this.rescueCommanderRig.rightLeg.rotation.x = -Math.PI * 0.46;
    this.rescueCommanderRig.rightArm.rotation.x = 0.45;
    this.starshipCabinGroup.add(this.rescueCommanderRig.group);

    // All 5 squadmates seated around you inside Starship
    CREW_MANIFEST.forEach((member, idx) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const seatPos = this.starshipCabinRig.seatPositions[idx];
      rig.group.position.set(seatPos.x, seatPos.y - 0.14, seatPos.z + 0.06);
      rig.group.rotation.y = Math.PI + (idx % 2 === 0 ? -0.18 : 0.18);
      rig.leftLeg.rotation.x = -Math.PI * 0.46;
      rig.rightLeg.rotation.x = -Math.PI * 0.46;
      rig.rightArm.rotation.x = 0.45;
      this.starshipCabinGroup.add(rig.group);
      this.starshipCabinCrew.set(member.id, rig);
    });

    this.starshipCabinGroup.add(this.createStarField(220, 175));
  }

  private buildMarsShipTasksScene(): void {
    this.scene.add(this.marsShipTasksGroup);
    this.marsShipTasksRig = createMarsShipTasksInterior(this.textures, this.isSoftwareGl);
    this.marsShipTasksGroup.add(this.marsShipTasksRig.group);

    const spots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -1.85, z: -2.4, yaw: 0.7 },
      joe: { x: 1.45, z: -2.9, yaw: -0.45 },
      darrin: { x: -1.75, z: 7.4, yaw: 0.35 },
      kreekcraft: { x: 1.85, z: 1.25, yaw: -0.95 },
      oalgo: { x: -1.8, z: 1.1, yaw: 1.05 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = spots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.marsShipTasksGroup.add(rig.group);
      this.marsShipCrew.set(member.id, rig);
    });

    this.marsShipTasksGroup.add(this.createStarField(220, 195));
  }

  private buildMarsBaseInteriorScene(): void {
    this.scene.add(this.marsBaseInteriorGroup);
    this.marsBaseInteriorRig = createMarsBaseInterior(this.textures, this.isSoftwareGl);
    this.marsBaseInteriorGroup.add(this.marsBaseInteriorRig.group);

    const spots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -2.4, z: -2.1, yaw: 0.6 },
      joe: { x: 2.3, z: -2.2, yaw: -0.6 },
      darrin: { x: -2.8, z: 2.4, yaw: 2.2 },
      kreekcraft: { x: 2.8, z: 2.4, yaw: -2.2 },
      oalgo: { x: 0.2, z: 2.6, yaw: Math.PI },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = spots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.marsBaseInteriorGroup.add(rig.group);
      this.marsBaseCrew.set(member.id, rig);
    });

    this.marsBaseInteriorGroup.add(this.createStarField(180, 220));
  }

  private buildMarsSurfaceScene(): void {
    this.scene.add(this.marsSurfaceGroup);

    const terrainGeo = new THREE.PlaneGeometry(250, 250, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, marsGroundHeightAt(x, z));
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: this.textures.marsMap,
      normalMap: this.textures.marsNormal,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.88,
      metalness: 0.06,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    this.marsSurfaceGroup.add(terrain);

    // Distant Phobos & Deimos moons + faint pale-blue Earth dot in Martian sky
    const phobos = new THREE.Mesh(
      new THREE.DodecahedronGeometry(4.8, 1),
      new THREE.MeshStandardMaterial({ color: 0x9a8c82, roughness: 0.9 }),
    );
    phobos.position.set(-48, 68, -140);
    const deimos = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.6, 1),
      new THREE.MeshStandardMaterial({ color: 0xb4a294, roughness: 0.92 }),
    );
    deimos.position.set(92, 76, -158);
    const earthStar = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
    );
    earthStar.position.set(62, 54, -155);
    this.marsSurfaceGroup.add(phobos, deimos, earthStar);

    // Floating red Martian dust motes
    const dustCount = 150;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 115;
      dustPos[i * 3 + 1] = 0.6 + Math.random() * 14;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 115;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.marsDustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0xfdba74,
        map: this.textures.glowSprite,
        size: 0.36,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.marsSurfaceGroup.add(this.marsDustPoints);

    // Instanced Martian Canyon Spires & Rust Boulders
    const spireGeo = new THREE.ConeGeometry(2.2, 11.0, 5);
    spireGeo.translate(0, 4.8, 0);
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      roughness: 0.9,
      metalness: 0.05,
    });
    const spireCount = 54;
    const spires = new THREE.InstancedMesh(spireGeo, spireMat, spireCount);
    spires.castShadow = !this.isSoftwareGl;
    spires.receiveShadow = true;

    const color = new THREE.Color();
    for (let i = 0; i < spireCount; i++) {
      const isPerimeter = i < 38;
      const angle = isPerimeter ? (i / 38) * Math.PI * 2 : (i * 2.39996) % (Math.PI * 2);
      const radius = isPerimeter ? 64 + (i % 5) * 4.5 : 24 + ((i * 7) % 34);
      const sx = Math.cos(angle) * radius;
      const sz = Math.sin(angle) * radius;
      const sy = marsGroundHeightAt(sx, sz) - 0.4;
      const s = isPerimeter ? 1.15 + (i % 4) * 0.45 : 0.48 + (i % 3) * 0.25;
      _v1.set(sx, sy, sz);
      _euler.set(Math.sin(i) * 0.12, i * 1.1, Math.cos(i) * 0.12);
      _quat.setFromEuler(_euler);
      _scale.set(s * 1.05, s * (0.85 + (i % 3) * 0.2), s);
      _mat4.compose(_v1, _quat, _scale);
      spires.setMatrixAt(i, _mat4);
      color.setHSL(0.045, 0.65, 0.28 + (i % 4) * 0.04);
      spires.setColorAt(i, color);
    }
    spires.instanceMatrix.needsUpdate = true;
    if (spires.instanceColor) spires.instanceColor.needsUpdate = true;
    spires.computeBoundingSphere();
    this.marsSurfaceGroup.add(spires);

    const boulderGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const boulderMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85, metalness: 0.08 });
    const boulderCount = 40;
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderCount);
    boulders.castShadow = !this.isSoftwareGl;
    boulders.receiveShadow = true;
    for (let i = 0; i < boulderCount; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const rad = 18 + ((i * 11.3) % 42);
      const bx = Math.cos(a) * rad;
      const bz = Math.sin(a) * rad;
      const by = marsGroundHeightAt(bx, bz) + 0.08;
      const bs = 0.55 + (i % 4) * 0.34;
      _v1.set(bx, by, bz);
      _euler.set(i * 0.7, i * 1.3, i * 0.5);
      _quat.setFromEuler(_euler);
      _scale.set(bs * 1.3, bs * 0.68, bs);
      _mat4.compose(_v1, _quat, _scale);
      boulders.setMatrixAt(i, _mat4);
      color.setHSL(0.05, 0.55, 0.32 + (i % 3) * 0.05);
      boulders.setColorAt(i, color);
    }
    boulders.instanceMatrix.needsUpdate = true;
    if (boulders.instanceColor) boulders.instanceColor.needsUpdate = true;
    boulders.computeBoundingSphere();
    this.marsSurfaceGroup.add(boulders);

    // Ares-01 Futuristic Mars Habitat Base at (0, y, -16)
    this.marsBaseStructureRig = createMarsBaseStructure(this.textures, this.isSoftwareGl);
    this.marsBaseStructureRig.group.position.set(0, marsGroundHeightAt(0, -16), -16);
    this.marsSurfaceGroup.add(this.marsBaseStructureRig.group);

    // Starship Landing Pad Ring & Mars Starship at (18, y, -12)
    const padX = 18;
    const padZ = -12;
    const padY = marsGroundHeightAt(padX, padZ);
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.75, 32),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(padX, padY + 0.05, padZ);
    this.marsSurfaceGroup.add(padRing);

    this.starshipMarsRig = createStarshipModel(this.textures, this.isSoftwareGl, { includeBooster: false });
    this.starshipMarsRig.group.position.set(padX, padY + 1.85, padZ);
    this.starshipMarsRig.group.rotation.set(0, -0.65, 0);
    this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
    this.marsSurfaceGroup.add(this.starshipMarsRig.group);

    // Illuminated Starship LZ Corner Beacons + Pressurized Propellant Pipeline to Ares-01 Base
    const lzBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 1.25,
    });
    const pipeSteelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const bx = padX + Math.cos(a) * 5.2;
      const bz = padZ + Math.sin(a) * 5.2;
      const by = marsGroundHeightAt(bx, bz);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.15, 8), pipeSteelMat);
      pylon.position.set(bx, by + 0.58, bz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lzBeaconMat);
      cap.position.set(bx, by + 1.22, bz);
      this.marsSurfaceGroup.add(pylon, cap);
    }

    const pipeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 14.5, 10), pipeSteelMat);
    pipeLine.rotation.z = Math.PI / 2;
    pipeLine.rotation.y = -0.24;
    pipeLine.position.set(9.2, marsGroundHeightAt(9.2, -14.2) + 0.25, -14.2);
    this.marsSurfaceGroup.add(pipeLine);

    // Distant Layered Flat-Top Martian Buttes / Mesas framing the horizon
    const mesaMat = new THREE.MeshStandardMaterial({ color: 0x6b2611, roughness: 0.92 });
    for (let m = 0; m < 10; m++) {
      const ma = (m / 10) * Math.PI * 2 + 0.18;
      const mr = 78 + (m % 3) * 6;
      const mx = Math.cos(ma) * mr;
      const mz = Math.sin(ma) * mr;
      const mh = 8 + (m % 4) * 3.5;
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(3.8 + (m % 3), 7.2 + (m % 3) * 1.4, mh, 7), mesaMat);
      mesa.position.set(mx, marsGroundHeightAt(mx, mz) + mh * 0.44, mz);
      mesa.rotation.y = m * 0.9;
      this.marsSurfaceGroup.add(mesa);
    }

    // 6 Squad Astro-Fighters for Chapter 3 return-to-Mars landing sequence
    const fighterColors = [0x38bdf8, 0xf97316, 0x38bdf8, 0x10b981, 0xef4444, 0xf59e0b];
    for (let i = 0; i < 6; i++) {
      const f = createAstroFighter(fighterColors[i], this.textures, this.isSoftwareGl);
      f.group.visible = false;
      this.marsSurfaceGroup.add(f.group);
      this.marsReturnFighters.push(f);
    }

    this.marsSurfaceGroup.add(this.createStarField(200, 310));
  }

  private buildSpaceCombatScene(): void {
    this.scene.add(this.spaceCombatGroup);

    // Chapter 3 Earth-Orbit Backdrop
    this.spaceCombatGroup.add(this.spaceEarthBackdrop);
    const earthMat = new THREE.MeshStandardMaterial({
      map: this.textures.earthMap,
      roughness: 0.65,
      metalness: 0.08,
    });
    this.spaceCombatEarthMesh = new THREE.Mesh(new THREE.SphereGeometry(42, 40, 28), earthMat);
    this.spaceCombatEarthMesh.position.set(0, -54, -95);
    this.spaceCombatEarthMesh.add(createAtmosphereHalo(44.2, 0x38bdf8));
    this.spaceEarthBackdrop.add(this.spaceCombatEarthMesh);

    this.spaceCombatMoonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 22, 16),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }),
    );
    this.spaceCombatMoonMesh.position.set(66, 28, -118);
    this.spaceEarthBackdrop.add(this.spaceCombatMoonMesh);

    this.spaceKeiPortalRing = new THREE.Mesh(
      new THREE.TorusGeometry(22, 1.1, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.68 }),
    );
    this.spaceKeiPortalRing.position.set(0, 18, -82);
    this.spaceEarthBackdrop.add(this.spaceKeiPortalRing);

    // Chapter 4 Part 2 Andromeda-Orbit Backdrop (Ice-Greenery Planet + Assembled Orbital Station)
    this.spaceAndromedaBackdrop.visible = false;
    this.spaceCombatGroup.add(this.spaceAndromedaBackdrop);

    this.spaceAndromedaPlanetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(44, 40, 28),
      new THREE.MeshStandardMaterial({ map: this.textures.andromedaMap, roughness: 0.62, metalness: 0.08 }),
    );
    this.spaceAndromedaPlanetMesh.position.set(0, -56, -92);
    this.spaceAndromedaPlanetMesh.add(createAtmosphereHalo(46.2, 0x34d399));
    this.spaceAndromedaBackdrop.add(this.spaceAndromedaPlanetMesh);

    this.spaceAndromedaGalaxyMesh = new THREE.Mesh(
      new THREE.RingGeometry(4, 34, 48),
      new THREE.MeshBasicMaterial({
        color: 0xc084fc,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.spaceAndromedaGalaxyMesh.position.set(-54, 42, -135);
    this.spaceAndromedaGalaxyMesh.rotation.set(1.05, 0.35, 0.4);
    this.spaceAndromedaBackdrop.add(this.spaceAndromedaGalaxyMesh);

    // Orbital Space Station landmark floating in Andromeda orbit behind/beside squad
    this.spaceAndromedaStationMesh = new THREE.Group();
    this.spaceAndromedaStationMesh.position.set(0, 14, 34);
    const stAlloy = new THREE.MeshStandardMaterial({
      map: this.textures.stationHullMap,
      color: 0xe2e8f0,
      roughness: 0.28,
      metalness: 0.72,
    });
    const stSolar = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.6,
      roughness: 0.18,
      metalness: 0.82,
    });
    const stGlow = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.3,
    });
    const stHub = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 5.4, 14), stAlloy);
    stHub.rotation.z = Math.PI / 2;
    const stRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.65, 10, 28), stAlloy);
    const stWingL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 8.2), stSolar);
    stWingL.position.x = -6.2;
    const stWingR = stWingL.clone();
    stWingR.position.x = 6.2;
    const stDome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 10), stGlow);
    stDome.position.y = 3.2;
    this.spaceAndromedaStationMesh.add(stHub, stRing, stWingL, stWingR, stDome);
    this.spaceAndromedaBackdrop.add(this.spaceAndromedaStationMesh);

    const ufoRift = new THREE.Mesh(
      new THREE.TorusGeometry(24, 1.0, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.55 }),
    );
    ufoRift.position.set(0, 18, -84);
    this.spaceAndromedaBackdrop.add(ufoRift);

    // Orbital Starship carrier (used during Earth orbit fighter deployment)
    this.ch3OrbitStarshipRig = createStarshipModel(this.textures, this.isSoftwareGl, { includeBooster: false });
    this.ch3OrbitStarshipRig.group.rotation.set(Math.PI * 0.42, 0.22, 0);
    this.spaceCombatGroup.add(this.ch3OrbitStarshipRig.group);

    // Player's Astro-Fighter (shown during Ch3 deployment & return exterior cutscenes)
    this.playerStoryFighter = createAstroFighter(0x38bdf8, this.textures, this.isSoftwareGl);
    this.playerStoryFighter.group.visible = false;
    this.spaceCombatGroup.add(this.playerStoryFighter.group);

    // 5 Squadmate Astro-Fighters (wingmen in combat + exterior deployment/return)
    const wingOffsets: Record<SquadMemberId, [number, number, number]> = {
      caseoh: [-14, 9, 10],
      joe: [14, 9, 10],
      darrin: [-22, 16, -2],
      kreekcraft: [22, 16, -2],
      oalgo: [0, 21, 12],
    };
    for (const member of CREW_MANIFEST) {
      const hex = parseInt(member.accent.replace('#', ''), 16);
      const fighter = createAstroFighter(hex, this.textures, this.isSoftwareGl);
      const [wx, wy, wz] = wingOffsets[member.id];
      fighter.group.position.set(wx, wy, wz);
      this.spaceCombatGroup.add(fighter.group);
      this.squadFighters.set(member.id, fighter);
      this.squadFighterPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
    }

    // 6 Allied Human Defense Cruisers from Earth ("Humans sends help from earth" during Ch5 Part 3)
    const earthHelpOffsets: Array<[number, number, number]> = [
      [-28, 7, 14],
      [28, 7, 14],
      [-36, 18, 6],
      [36, 18, 6],
      [-18, 25, 16],
      [18, 25, 16],
    ];
    earthHelpOffsets.forEach(([ex, ey, ez], idx) => {
      const f = createAstroFighter(idx % 2 === 0 ? 0x38bdf8 : 0xf59e0b, this.textures, this.isSoftwareGl);
      f.group.position.set(ex, ey, ez);
      f.group.scale.setScalar(1.25);
      f.group.visible = false;
      this.spaceCombatGroup.add(f.group);
      this.earthHelpFighters.push(f);
      this.earthHelpPositions.push(new THREE.Vector3(ex, ey, ez));
      this.earthHelpFireTimers.push(0.4 + idx * 0.25);
    });

    // Floating orbital asteroids/debris for spatial speed cues
    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88, metalness: 0.18 });
    for (let i = 0; i < 28; i++) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const a = (i / 28) * Math.PI * 2;
      const rad = 42 + (i % 5) * 14;
      rock.position.set(
        Math.cos(a) * rad,
        -12 + ((i * 13) % 58),
        Math.sin(a) * rad - 14,
      );
      const s = 0.8 + (i % 4) * 0.65;
      rock.scale.set(s * 1.2, s * 0.8, s);
      this.spaceCombatGroup.add(rock);
      this.spaceAsteroids.push({
        mesh: rock,
        spinX: 0.15 + (i % 4) * 0.08,
        spinY: 0.2 + (i % 3) * 0.1,
      });
    }

    // 360-degree deep space starfield (upper + lower hemispheres)
    const starsTop = this.createStarField(260, 260);
    const starsBottom = this.createStarField(220, 260);
    starsBottom.rotation.x = Math.PI;
    this.spaceCombatGroup.add(starsTop, starsBottom);
  }

  private buildCh4Scenes(): void {
    // 1. Futuristic City on Earth + Exterior Flying Car
    this.scene.add(this.ch4CityGroup);
    this.ch4CityRig = createFuturisticCityScene(this.textures, this.isSoftwareGl);
    this.ch4CityGroup.add(this.ch4CityRig.group);
    this.ch4FlyingCarExtRig = createFlyingCarExterior(this.isSoftwareGl);
    this.ch4FlyingCarExtRig.group.position.set(0, 14, 58);
    this.ch4CityGroup.add(this.ch4FlyingCarExtRig.group);
    this.ch4CityGroup.add(this.createStarField(160, 280));

    // 2. Flying Car Cockpit Interior
    this.scene.add(this.ch4CarInteriorGroup);
    this.ch4FlyingCarIntRig = createFlyingCarInterior(this.isSoftwareGl);
    this.ch4CarInteriorGroup.add(this.ch4FlyingCarIntRig.group);
    const coPilot = createSquadMember('joe', this.textures, this.isSoftwareGl);
    coPilot.group.position.set(
      this.ch4FlyingCarIntRig.coPilotSeatPos.x,
      this.ch4FlyingCarIntRig.coPilotSeatPos.y - 0.14,
      this.ch4FlyingCarIntRig.coPilotSeatPos.z,
    );
    coPilot.group.rotation.y = Math.PI;
    coPilot.leftLeg.rotation.x = -Math.PI * 0.45;
    coPilot.rightLeg.rotation.x = -Math.PI * 0.45;
    this.ch4CarInteriorGroup.add(coPilot.group);
    this.ch4CarCrew.set('joe', coPilot);

    const passengerIds: SquadMemberId[] = ['caseoh', 'kreekcraft'];
    passengerIds.forEach((id, idx) => {
      const rig = createSquadMember(id, this.textures, this.isSoftwareGl);
      const pos = this.ch4FlyingCarIntRig.passengerSeatPositions[idx];
      rig.group.position.set(pos.x, pos.y - 0.14, pos.z);
      rig.group.rotation.y = Math.PI;
      rig.leftLeg.rotation.x = -Math.PI * 0.45;
      rig.rightLeg.rotation.x = -Math.PI * 0.45;
      this.ch4CarInteriorGroup.add(rig.group);
      this.ch4CarCrew.set(id, rig);
    });

    // 3. Space Headquarters Hangar Interior (Warp Drive Assembly)
    this.scene.add(this.ch4HqHangarGroup);
    this.ch4HqHangarRig = createSpaceHqHangarInterior(this.textures, this.isSoftwareGl);
    this.ch4HqHangarGroup.add(this.ch4HqHangarRig.group);
    const hqCrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -2.4, z: -2.4, yaw: 0.7 },
      joe: { x: 2.4, z: -2.4, yaw: -0.7 },
      darrin: { x: -3.2, z: 2.8, yaw: 2.3 },
      kreekcraft: { x: 3.2, z: 2.8, yaw: -2.3 },
      oalgo: { x: 0, z: -4.2, yaw: 0 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = hqCrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch4HqHangarGroup.add(rig.group);
      this.ch4HqCrew.set(member.id, rig);
    });
    this.ch4HqHangarGroup.add(this.createStarField(160, 220));

    // 4. Warp Drive Tunnel + Warp Starship
    this.scene.add(this.ch4WarpTunnelGroup);
    this.ch4WarpTunnelRig = createWarpTunnelRig();
    this.ch4WarpTunnelGroup.add(this.ch4WarpTunnelRig.group);
    this.ch4WarpShipSpaceRig = createWarpStarshipModel(this.textures, this.isSoftwareGl);
    this.ch4WarpShipSpaceRig.group.rotation.x = -Math.PI / 2;
    this.ch4WarpShipSpaceRig.group.scale.setScalar(0.75);
    this.ch4WarpTunnelGroup.add(this.ch4WarpShipSpaceRig.group);

    // 5. Andromeda Exoplanet (Ice & Greenery) + 5 Sample Nodes
    this.scene.add(this.ch4AndromedaGroup);
    this.ch4AndromedaRig = createAndromedaSurfaceScene(this.textures, this.isSoftwareGl);
    this.ch4AndromedaGroup.add(this.ch4AndromedaRig.group);
    this.ch4SampleNodes = INITIAL_CH4_SAMPLES.map((spec) => {
      const node = createAndromedaSampleNode(spec);
      this.ch4AndromedaGroup.add(node.group);
      return node;
    });
    this.ch4AndromedaGroup.add(this.createStarField(220, 300));

    // 6. Orbital Space Station Module Docking Scene
    this.scene.add(this.ch4StationBuildGroup);
    this.ch4StationBuildRig = createOrbitalStationBuildScene(this.textures, this.isSoftwareGl);
    this.ch4StationBuildGroup.add(this.ch4StationBuildRig.group);
    const buildSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -3.2, z: -2.4, yaw: 0.4 },
      joe: { x: 3.2, z: -2.4, yaw: -0.4 },
      darrin: { x: -4.2, z: 2.4, yaw: 2.2 },
      kreekcraft: { x: 4.2, z: 2.4, yaw: -2.2 },
      oalgo: { x: 0, z: -4.4, yaw: 0 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = buildSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch4StationBuildGroup.add(rig.group);
      this.ch4StationBuildCrew.set(member.id, rig);
    });
    const stBuildStarsTop = this.createStarField(220, 250);
    const stBuildStarsBot = this.createStarField(180, 250);
    stBuildStarsBot.rotation.x = Math.PI;
    this.ch4StationBuildGroup.add(stBuildStarsTop, stBuildStarsBot);

    // 7. Orbital Station Interior Bio-Lab
    this.scene.add(this.ch4StationLabGroup);
    this.ch4StationLabRig = createStationLabInterior(this.textures, this.isSoftwareGl);
    this.ch4StationLabGroup.add(this.ch4StationLabRig.group);
    const labSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -2.5, z: -2.1, yaw: 0.6 },
      joe: { x: 2.5, z: -2.1, yaw: -0.6 },
      darrin: { x: -3.0, z: 2.2, yaw: 2.2 },
      kreekcraft: { x: 3.0, z: 2.2, yaw: -2.2 },
      oalgo: { x: 0, z: 3.4, yaw: Math.PI },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = labSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch4StationLabGroup.add(rig.group);
      this.ch4StationLabCrew.set(member.id, rig);
    });
    this.ch4StationLabGroup.add(this.createStarField(180, 230));

    // 8. Chapter 5 Easter Egg Earth Invasion Armada Teaser
    this.scene.add(this.ch5TeaserGroup);
    this.ch5TeaserRig = createCh5InvasionTeaserScene(this.textures, this.isSoftwareGl);
    this.ch5TeaserGroup.add(this.ch5TeaserRig.group);
    const eggStarsTop = this.createStarField(220, 260);
    const eggStarsBot = this.createStarField(180, 260);
    eggStarsBot.rotation.x = Math.PI;
    this.ch5TeaserGroup.add(eggStarsTop, eggStarsBot);

    // 9. Chapter 5 Part 1: Space Station TV Lounge (Neptune Destroyed Broadcast)
    this.scene.add(this.ch5TvGroup);
    this.ch5TvRig = createCh5TvCommandScene(this.textures, this.isSoftwareGl);
    this.ch5TvGroup.add(this.ch5TvRig.group);
    const tvCrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -2.4, z: 0.2, yaw: 0.32 },
      joe: { x: -1.1, z: -0.35, yaw: 0.14 },
      darrin: { x: 0.2, z: -0.45, yaw: -0.05 },
      kreekcraft: { x: 1.4, z: -0.2, yaw: -0.22 },
      oalgo: { x: 2.5, z: 0.4, yaw: -0.38 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = tvCrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch5TvGroup.add(rig.group);
      this.ch5TvCrew.set(member.id, rig);
    });
    this.ch5TvGroup.add(this.createStarField(160, 220));

    // 10. Chapter 5 Part 1: Giant Station Weapons & Starship Forge Lab
    this.scene.add(this.ch5GiantLabGroup);
    this.ch5GiantLabRig = createCh5GiantLabScene(this.textures, this.isSoftwareGl);
    this.ch5GiantLabGroup.add(this.ch5GiantLabRig.group);
    const ch5LabCrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -5.8, z: -0.8, yaw: 1.2 },
      joe: { x: 5.8, z: -0.8, yaw: -1.2 },
      darrin: { x: -2.6, z: -5.6, yaw: 0.3 },
      kreekcraft: { x: 6.2, z: 4.5, yaw: -2.1 },
      oalgo: { x: 1.5, z: 6.8, yaw: 2.9 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = ch5LabCrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch5GiantLabGroup.add(rig.group);
      this.ch5GiantLabCrew.set(member.id, rig);
    });
    const ch5LabStarsTop = this.createStarField(220, 250);
    const ch5LabStarsBot = this.createStarField(180, 250);
    ch5LabStarsBot.rotation.x = Math.PI;
    this.ch5GiantLabGroup.add(ch5LabStarsTop, ch5LabStarsBot);

    // 11. Chapter 5 Part 1: Stealth Spy UFO Departure & Planet AARON Recon Scene
    this.scene.add(this.ch5SpyAaronGroup);
    this.ch5SpyAaronRig = createCh5SpyAaronScene(this.textures, this.isSoftwareGl);
    this.ch5SpyAaronGroup.add(this.ch5SpyAaronRig.group);
    const spyStarsTop = this.createStarField(240, 260);
    const spyStarsBot = this.createStarField(200, 260);
    spyStarsBot.rotation.x = Math.PI;
    this.ch5SpyAaronGroup.add(spyStarsTop, spyStarsBot);

    // 12. Chapter 5 Part 2: Warp Arrival at Earth (40h left) + Grey Hostage Interrogation Brig
    this.scene.add(this.ch5P2StoryGroup);
    this.ch5P2StoryRig = createCh5P2StoryScene(this.textures, this.isSoftwareGl);
    this.ch5P2StoryGroup.add(this.ch5P2StoryRig.group);
    CREW_MANIFEST.forEach((member, idx) => {
      const warpRig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const seatPos = this.ch5P2StoryRig.warpSeatPositions[idx] || new THREE.Vector3(0, 0.18, 0.6);
      warpRig.group.position.copy(seatPos);
      warpRig.group.rotation.y = Math.PI; // Seated facing -Z front viewport toward Earth
      warpRig.leftLeg.rotation.x = -Math.PI / 2.25;
      warpRig.rightLeg.rotation.x = -Math.PI / 2.25;
      this.ch5P2StoryRig.warpCabinGroup.add(warpRig.group);
      this.ch5P2WarpCrew.set(member.id, warpRig);
    });
    const brigSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -1.15, z: -0.35, yaw: 0.55 },
      joe: { x: 1.05, z: -0.25, yaw: -0.55 },
      darrin: { x: -2.2, z: 0.75, yaw: 0.72 },
      kreekcraft: { x: 2.15, z: 0.75, yaw: -0.72 },
      oalgo: { x: 0.15, z: 1.45, yaw: -0.08 },
    };
    CREW_MANIFEST.forEach((member) => {
      const brigRig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const bs = brigSpots[member.id];
      brigRig.group.position.set(bs.x, 0, bs.z);
      brigRig.group.rotation.y = bs.yaw;
      this.ch5P2StoryRig.brigGroup.add(brigRig.group);
      this.ch5P2BrigCrew.set(member.id, brigRig);
    });
    this.ch5P2StoryGroup.add(this.createStarField(200, 240));

    // 13. Chapter 5 Part 2: Earth Space Headquarters Task Hub (40 Hours Remaining)
    this.scene.add(this.ch5P2HqGroup);
    this.ch5P2HqRig = createCh5P2HqScene(this.textures, this.isSoftwareGl);
    this.ch5P2HqGroup.add(this.ch5P2HqRig.group);
    const ch5P2HqCrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -4.2, z: -1.2, yaw: 1.1 },
      joe: { x: 4.2, z: -1.2, yaw: -1.1 },
      darrin: { x: -2.2, z: -4.6, yaw: 0.4 },
      kreekcraft: { x: 4.8, z: 3.4, yaw: -2.1 },
      oalgo: { x: -1.4, z: 4.8, yaw: 2.8 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = ch5P2HqCrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch5P2HqGroup.add(rig.group);
      this.ch5P2HqCrew.set(member.id, rig);
    });
    const hqStarsTop = this.createStarField(210, 250);
    const hqStarsBot = this.createStarField(170, 250);
    hqStarsBot.rotation.x = Math.PI;
    this.ch5P2HqGroup.add(hqStarsTop, hqStarsBot);

    // 14. Chapter 5 Part 2 Ending: Lab Gun Grab, Squad Dab & Earth Departure
    this.scene.add(this.ch5P2EndingGroup);
    this.ch5P2EndingRig = createCh5P2LaunchEndingScene(this.textures, this.isSoftwareGl);
    this.ch5P2EndingGroup.add(this.ch5P2EndingRig.group);
    CREW_MANIFEST.forEach((member, idx) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const gx = -2.2 + idx * 1.1;
      rig.group.position.set(gx, 0, 1.4);
      rig.group.rotation.y = 0;
      const handGun = this.ch5P2EndingRig.handGuns[idx];
      if (handGun) {
        handGun.position.set(0.02, -0.58, 0.22);
        handGun.rotation.set(0.25, Math.PI, 0);
        rig.rightArm.add(handGun);
      }
      this.ch5P2EndingRig.labGrabGroup.add(rig.group);
      this.ch5P2EndingCrew.set(member.id, rig);
    });
    const endStarsTop = this.createStarField(240, 260);
    const endStarsBot = this.createStarField(200, 260);
    endStarsBot.rotation.x = Math.PI;
    this.ch5P2EndingRig.earthLaunchGroup.add(endStarsTop, endStarsBot);

    // 15. Chapter 5 Part 3 Story: 10..1 Countdown, Alien Invasion Portals & Earth Help Arrival
    this.scene.add(this.ch5P3StoryGroup);
    this.ch5P3StoryRig = createCh5P3StoryScene(this.textures, this.isSoftwareGl);
    this.ch5P3StoryGroup.add(this.ch5P3StoryRig.group);
    const p3StarsTop = this.createStarField(250, 270);
    const p3StarsBot = this.createStarField(200, 270);
    p3StarsBot.rotation.x = Math.PI;
    this.ch5P3StoryGroup.add(p3StarsTop, p3StarsBot);

    // 16. Chapter 5 Part 3 Ending: Inside Earth Subterranean Laser Cannon & Mothership Destruction
    this.scene.add(this.ch5P3LaserGroup);
    this.ch5P3LaserRig = createCh5P3LaserEndingScene(this.textures, this.isSoftwareGl);
    this.ch5P3LaserGroup.add(this.ch5P3LaserRig.group);
    const siloSkyStars = this.createStarField(180, 140);
    siloSkyStars.position.y = 26;
    this.ch5P3LaserRig.siloGroup.add(siloSkyStars);
    const orbitStarsTop = this.createStarField(250, 260);
    const orbitStarsBot = this.createStarField(200, 260);
    orbitStarsBot.rotation.x = Math.PI;
    this.ch5P3LaserRig.orbitImpactGroup.add(orbitStarsTop, orbitStarsBot);
  }

  private buildCh6Scenes(): void {
    // 1. Chapter 6 Earth Spaceport + Spy UFO Landing + Human Mothership Departure
    this.scene.add(this.ch6StoryGroup);
    this.ch6StoryRig = createCh6EarthStoryScene(this.textures, this.isSoftwareGl);
    this.ch6StoryGroup.add(this.ch6StoryRig.group);
    const ch6StorySpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -3.0, z: 3.2, yaw: -2.4 },
      joe: { x: -1.4, z: 4.0, yaw: -2.6 },
      darrin: { x: 0.4, z: 3.8, yaw: -2.8 },
      kreekcraft: { x: 2.0, z: 3.2, yaw: -2.9 },
      oalgo: { x: -4.2, z: 2.1, yaw: -2.2 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = ch6StorySpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch6StoryGroup.add(rig.group);
      this.ch6StoryCrew.set(member.id, rig);
    });
    const st6StarsTop = this.createStarField(220, 260);
    const st6StarsBot = this.createStarField(180, 260);
    st6StarsBot.rotation.x = Math.PI;
    this.ch6StoryGroup.add(st6StarsTop, st6StarsBot);

    // 2. Human Mothership Interior (8 Tasks while traveling to Planet AARON)
    this.scene.add(this.ch6MothershipGroup);
    this.ch6MothershipRig = createCh6MothershipInteriorScene(this.textures, this.isSoftwareGl);
    this.ch6MothershipGroup.add(this.ch6MothershipRig.group);
    const msCrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -5.5, z: -1.5, yaw: 1.0 },
      joe: { x: 5.5, z: -1.5, yaw: -1.0 },
      darrin: { x: -4.2, z: 4.2, yaw: 2.2 },
      kreekcraft: { x: 4.2, z: 4.2, yaw: -2.2 },
      oalgo: { x: 0, z: -4.6, yaw: 0 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = msCrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch6MothershipGroup.add(rig.group);
      this.ch6MothershipCrew.set(member.id, rig);
    });
    const msStarsTop = this.createStarField(220, 260);
    const msStarsBot = this.createStarField(180, 260);
    msStarsBot.rotation.x = Math.PI;
    this.ch6MothershipGroup.add(msStarsTop, msStarsBot);

    // 3. Planet AARON Spy UFO Drop & Bunker Gate Breach
    this.scene.add(this.ch6BunkerGroup);
    this.ch6BunkerRig = createCh6BunkerDropScene(this.textures);
    this.ch6BunkerGroup.add(this.ch6BunkerRig.group);
    CREW_MANIFEST.forEach((member, idx) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      rig.group.position.set(-3.2 + idx * 1.6, 0, 2.0 + (idx % 2) * 1.1);
      rig.group.rotation.y = Math.PI;
      this.ch6BunkerGroup.add(rig.group);
      this.ch6BunkerCrew.set(member.id, rig);
    });
    this.ch6BunkerGroup.add(this.createStarField(180, 240));

    // 4. Bunker Corridor Combat + Wire-Plug Computer Password Hacking Gate
    this.scene.add(this.ch6CorridorGroup);
    this.ch6CorridorRig = createCh6CorridorAndHackScene(this.textures);
    this.ch6CorridorGroup.add(this.ch6CorridorRig.group);

    // 5. Giant Alien Weapons & Spaceship Lab Arena (12 Destructibles)
    this.scene.add(this.ch6LabGroup);
    this.ch6LabRig = createCh6GiantLabScene(this.textures);
    this.ch6LabGroup.add(this.ch6LabRig.group);

    // 6. Chapter 6 Return to Earth Cinematic
    this.scene.add(this.ch6ReturnGroup);
    this.ch6ReturnRig = createCh6ReturnScene(this.textures);
    this.ch6ReturnGroup.add(this.ch6ReturnRig.group);
    const retStarsTop = this.createStarField(240, 260);
    const retStarsBot = this.createStarField(200, 260);
    retStarsBot.rotation.x = Math.PI;
    this.ch6ReturnGroup.add(retStarsTop, retStarsBot);
  }

  private buildCh7Scenes(): void {
    // 1. Chapter 7 City Plaza & Analog Horror Hijacked TV Scene
    this.scene.add(this.ch7CityGroup);
    this.ch7CityRig = createCh7CityTvScene(this.textures, this.isSoftwareGl);
    this.ch7CityGroup.add(this.ch7CityRig.group);
    const cityStarsTop = this.createStarField(180, 240);
    this.ch7CityGroup.add(cityStarsTop);

    // 2. Chapter 7 Space HQ Telescope Chamber + 5 Spaceship Construction Tasks
    this.scene.add(this.ch7HqGroup);
    this.ch7HqRig = createCh7SpaceHqScene(this.textures, this.isSoftwareGl);
    this.ch7HqGroup.add(this.ch7HqRig.group);

    // 5 Flight Crew gathered around the Space HQ Holo-Table (z = -5.8)
    const ch7CrewSpots: Record<SquadMemberId, { x: number; z: number; yaw: number }> = {
      caseoh: { x: -3.2, z: -5.2, yaw: 1.35 },
      joe: { x: -2.4, z: -7.9, yaw: 0.65 },
      darrin: { x: 2.5, z: -7.9, yaw: -0.65 },
      kreekcraft: { x: 3.2, z: -5.2, yaw: -1.35 },
      oalgo: { x: 2.1, z: -3.9, yaw: -1.15 },
    };
    CREW_MANIFEST.forEach((member) => {
      const rig = createSquadMember(member.id, this.textures, this.isSoftwareGl);
      const s = ch7CrewSpots[member.id];
      rig.group.position.set(s.x, 0, s.z);
      rig.group.rotation.y = s.yaw;
      this.ch7HqGroup.add(rig.group);
      this.ch7HqCrew.set(member.id, rig);
    });
    const hqStarsTop = this.createStarField(200, 250);
    this.ch7HqGroup.add(hqStarsTop);
  }

  private buildDuelArenaScene(): void {
    this.scene.add(this.duelArenaGroup);
    this.duelCoverBoxes = [];
    this.duelCoverMeshes = [];

    // Flat metallic orbital combat deck (top plane at y = 0)
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x162238,
      map: this.textures.stationHullMap,
      roughness: 0.52,
      metalness: 0.45,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(44.5, 46, 1.2, 48), floorMat);
    floor.position.y = -0.6;
    floor.receiveShadow = true;
    this.duelArenaGroup.add(floor);

    // Tactical range lane rings on the deck
    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(13.8, 14.15, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
    );
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.y = 0.02;

    const ringSpawn = new THREE.Mesh(
      new THREE.RingGeometry(27.8, 28.25, 48),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    );
    ringSpawn.rotation.x = -Math.PI / 2;
    ringSpawn.position.y = 0.02;

    this.duelPerimeterRing = new THREE.Mesh(
      new THREE.TorusGeometry(42.5, 0.32, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }),
    );
    this.duelPerimeterRing.rotation.x = Math.PI / 2;
    this.duelPerimeterRing.position.y = 1.1;
    this.duelArenaGroup.add(ringInner, ringSpawn, this.duelPerimeterRing);

    // Orbital perimeter pylons
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.72 });
    const pylonBeaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const px = Math.cos(a) * 42.5;
      const pz = Math.sin(a) * 42.5;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.6, 1.1), pylonMat);
      pylon.position.set(px, 2.3, pz);
      pylon.castShadow = true;
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.65), pylonBeaconMat);
      beacon.position.set(px, 4.75, pz);
      this.duelArenaGroup.add(pylon, beacon);
    }

    // 9 Symmetric tactical cover blocks with AABB collision + Layer 1 raycast blocking
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: this.textures.stationHullMap,
      roughness: 0.42,
      metalness: 0.62,
    });
    const trimCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const trimAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    const coverSpecs: Array<{ x: number; z: number; sx: number; sy: number; sz: number; amber?: boolean }> = [
      { x: 0, z: 0, sx: 5.2, sy: 3.4, sz: 5.2, amber: true },
      { x: -10.5, z: 0, sx: 2.1, sy: 2.4, sz: 5.4 },
      { x: 10.5, z: 0, sx: 2.1, sy: 2.4, sz: 5.4 },
      { x: 0, z: -10.5, sx: 5.4, sy: 2.4, sz: 2.1 },
      { x: 0, z: 10.5, sx: 5.4, sy: 2.4, sz: 2.1 },
      { x: -18.5, z: -18.5, sx: 3.4, sy: 3.6, sz: 3.4, amber: true },
      { x: 18.5, z: -18.5, sx: 3.4, sy: 3.6, sz: 3.4, amber: true },
      { x: -18.5, z: 18.5, sx: 3.4, sy: 3.6, sz: 3.4, amber: true },
      { x: 18.5, z: 18.5, sx: 3.4, sy: 3.6, sz: 3.4, amber: true },
    ];

    for (const spec of coverSpecs) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(spec.sx, spec.sy, spec.sz), coverMat);
      block.position.set(spec.x, spec.sy / 2, spec.z);
      block.castShadow = true;
      block.receiveShadow = true;
      block.layers.enable(1);
      block.userData.isCover = true;
      this.duelArenaGroup.add(block);
      this.duelCoverMeshes.push(block);
      this.duelCoverBoxes.push({ x: spec.x, z: spec.z, hx: spec.sx / 2, hz: spec.sz / 2 });

      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(spec.sx + 0.08, 0.14, spec.sz + 0.08),
        spec.amber ? trimAmberMat : trimCyanMat,
      );
      strip.position.set(spec.x, spec.sy - 0.25, spec.z);
      this.duelArenaGroup.add(strip);
    }

    const starsTop = this.createStarField(240, 260);
    const starsBot = this.createStarField(180, 260);
    starsBot.rotation.x = Math.PI;
    this.duelArenaGroup.add(starsTop, starsBot);
  }

  private rebuildEquippedViewModels(): void {
    const allSlots: WeaponId[] = ['rifle', 'shotgun', 'railgun', 'melee'];
    allSlots.forEach((wId) => {
      const oldRig = this.weaponRigs[wId];
      if (oldRig) {
        this.weaponAnchor.remove(oldRig.group);
        oldRig.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      }
    });

    const skin = getSkinById(this.shop.equippedSkinId);
    allSlots.forEach((wId) => {
      let rig: WeaponViewRig;
      if (wId === 'melee') {
        rig = createWeaponViewModel('melee', this.isSoftwareGl, {
          modelStyle: 'melee',
          accentColor: skin.visorColor,
          skin,
        });
      } else {
        const gun = getGunById(this.shop.equippedGuns[wId]);
        rig = createWeaponViewModel(wId, this.isSoftwareGl, {
          modelStyle: gun.modelStyle,
          bodyColor: gun.bodyColor,
          trimColor: gun.trimColor,
          accentColor: gun.tracerColor,
          skin,
        });
      }
      rig.group.visible = wId === this.activeWeapon;
      this.weaponAnchor.add(rig.group);
      this.weaponRigs[wId] = rig;
    });
  }

  private buildPlayerWeapons(): void {
    this.weaponAnchor.position.set(0.28, -0.26, -0.45);
    this.camera.add(this.weaponAnchor);

    this.muzzleLight = new THREE.PointLight(0x38bdf8, 0, 18, 1.8);
    this.muzzleLight.position.set(0, 0.08, -0.95);
    this.weaponAnchor.add(this.muzzleLight);

    this.rebuildEquippedViewModels();
    this.weaponAnchor.visible = false;

    this.cockpitRig = createFighterCockpitFrame(this.isSoftwareGl);
    this.cockpitRig.group.visible = false;
    this.camera.add(this.cockpitRig.group);
  }

  private createStarField(count: number, radius: number): THREE.InstancedMesh {
    const geo = new THREE.TetrahedronGeometry(0.35, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stars = new THREE.InstancedMesh(geo, mat, count);
    const col = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = radius + Math.random() * 40;
      _v1.set(
        r * Math.sin(phi) * Math.cos(theta),
        Math.abs(r * Math.cos(phi)) * 0.85 + 8, // mostly upper hemisphere
        r * Math.sin(phi) * Math.sin(theta),
      );
      _quat.identity();
      const s = 0.55 + Math.random() * 1.3;
      _scale.set(s, s, s);
      _mat4.compose(_v1, _quat, _scale);
      stars.setMatrixAt(i, _mat4);
      col.setHSL(0.55 + Math.random() * 0.15, 0.4, 0.78 + Math.random() * 0.22);
      stars.setColorAt(i, col);
    }
    stars.instanceMatrix.needsUpdate = true;
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
    stars.computeBoundingSphere();
    return stars;
  }

  private isDuelPhase(): boolean {
    return this.phase === 'duel_gun' || this.phase === 'duel_space';
  }

  private isSpaceCombatPhase(): boolean {
    return (
      this.phase === 'ch3_combat' ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat' ||
      this.phase === 'duel_space'
    );
  }

  private isSpaceEnemyVariant(v: KeiVariant): boolean {
    return (
      v === 'ship_small' ||
      v === 'ship_medium' ||
      v === 'ship_mothership' ||
      v === 'ufo_small' ||
      v === 'ufo_medium' ||
      v === 'ufo_big' ||
      v === 'ufo_giant' ||
      v === 'alien_mothership'
    );
  }

  private get activeCombatGroup(): THREE.Group {
    if (this.phase === 'duel_gun') return this.duelArenaGroup;
    if (this.phase === 'ch6_corridor_combat' || this.phase === 'ch6_hack_gate') return this.ch6CorridorGroup;
    if (this.phase === 'ch6_lab_combat') return this.ch6LabGroup;
    if (
      this.phase === 'ch3_combat' ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat' ||
      this.phase === 'duel_space'
    ) {
      return this.spaceCombatGroup;
    }
    if (this.chapter === 4) return this.ch4AndromedaGroup;
    if (this.chapter === 3) return this.spaceCombatGroup;
    return this.chapter === 2 ? this.marsSurfaceGroup : this.europaGroup;
  }

  private getGroundY(x: number, z: number): number {
    if (
      this.phase === 'duel_gun' ||
      this.phase === 'duel_space' ||
      this.phase === 'ch3_combat' ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat' ||
      this.chapter === 6 ||
      this.chapter === 3
    ) {
      return 0;
    }
    if (this.chapter === 4) return andromedaGroundHeightAt(x, z);
    return this.chapter === 2 ? marsGroundHeightAt(x, z) : groundHeightAt(x, z);
  }

  private deploySquadForPlanet(
    planet: 'europa' | 'mars' | 'andromeda' | 'ch6_corridor' | 'ch6_lab',
  ): void {
    const anchors: Record<SquadMemberId, [number, number]> =
      planet === 'ch6_corridor'
        ? {
            caseoh: [-4.4, 21.0],
            joe: [4.4, 21.0],
            darrin: [-6.8, 17.5],
            kreekcraft: [6.8, 17.5],
            oalgo: [0, 22.5],
          }
        : planet === 'ch6_lab'
          ? {
              caseoh: [-7.5, 22.0],
              joe: [7.5, 22.0],
              darrin: [-12.5, 19.0],
              kreekcraft: [12.5, 19.0],
              oalgo: [0, 24.0],
            }
          : {
              caseoh: [-6.5, -5.5],
              joe: [6.5, -5.5],
              darrin: [-11.5, -10.5],
              kreekcraft: [11.5, -10.5],
              oalgo: [0, -7.2],
            };
    const groupFor = (p: typeof planet): THREE.Group =>
      p === 'ch6_corridor'
        ? this.ch6CorridorGroup
        : p === 'ch6_lab'
          ? this.ch6LabGroup
          : p === 'andromeda'
            ? this.ch4AndromedaGroup
            : p === 'mars'
              ? this.marsSurfaceGroup
              : this.europaGroup;
    const targetGroup = groupFor(planet);
    const oldGroup = groupFor(this.squadActorPlanet);

    for (const member of CREW_MANIFEST) {
      const rig = this.squadActors.get(member.id);
      if (!rig) continue;
      if (this.squadActorPlanet !== planet) {
        oldGroup.remove(rig.group);
        targetGroup.add(rig.group);
      }
      const [ax, az] = anchors[member.id];
      const ay =
        planet === 'ch6_corridor' || planet === 'ch6_lab'
          ? 0
          : planet === 'andromeda'
            ? andromedaGroundHeightAt(ax, az)
            : planet === 'mars'
              ? marsGroundHeightAt(ax, az)
              : groundHeightAt(ax, az);
      rig.group.visible = true;
      rig.group.position.set(ax, ay, az);
      rig.muzzleFlash.visible = false;
      rig.leftLeg.rotation.x = 0;
      rig.rightLeg.rotation.x = 0;
      this.squadCombatAnchors.set(member.id, new THREE.Vector3(ax, ay, az));
      this.squadPositions.set(member.id, new THREE.Vector3(ax, ay, az));
    }
    this.squadActorPlanet = planet;
  }

  private setSceneVisibility(
    active:
      | 'void'
      | 'launch'
      | 'cabin'
      | 'orbit'
      | 'space'
      | 'europa'
      | 'starbase'
      | 'starship_cabin'
      | 'mars_ship_tasks'
      | 'mars_base_tasks'
      | 'mars_surface'
      | 'space_combat'
      | 'ch4_city'
      | 'ch4_car'
      | 'ch4_hq'
      | 'ch4_warp_tunnel'
      | 'ch4_andromeda'
      | 'ch4_station_build'
      | 'ch4_station_labs'
      | 'ch5_easter_egg'
      | 'ch5_tv'
      | 'ch5_giant_lab'
      | 'ch5_spy_aaron'
      | 'ch5_p2_story'
      | 'ch5_p2_hq'
      | 'ch5_p2_ending'
      | 'ch5_p3_story'
      | 'ch5_p3_laser'
      | 'ch6_story'
      | 'ch6_mothership'
      | 'ch6_bunker'
      | 'ch6_corridor'
      | 'ch6_lab'
      | 'ch6_return'
      | 'ch7_city'
      | 'ch7_hq'
      | 'duel_arena',
  ): void {
    this.launchGroup.visible = active === 'launch';
    this.cabinGroup.visible = active === 'cabin';
    this.orbitGroup.visible = active === 'orbit';
    this.spaceGroup.visible = active === 'space';
    this.europaGroup.visible = active === 'europa';
    this.starbaseGroup.visible = active === 'starbase';
    this.starshipCabinGroup.visible = active === 'starship_cabin';
    this.marsShipTasksGroup.visible = active === 'mars_ship_tasks';
    this.marsBaseInteriorGroup.visible = active === 'mars_base_tasks';
    this.marsSurfaceGroup.visible = active === 'mars_surface';
    this.spaceCombatGroup.visible = active === 'space_combat';
    this.ch4CityGroup.visible = active === 'ch4_city';
    this.ch4CarInteriorGroup.visible = active === 'ch4_car';
    this.ch4HqHangarGroup.visible = active === 'ch4_hq';
    this.ch4WarpTunnelGroup.visible = active === 'ch4_warp_tunnel';
    this.ch4AndromedaGroup.visible = active === 'ch4_andromeda';
    this.ch4StationBuildGroup.visible = active === 'ch4_station_build';
    this.ch4StationLabGroup.visible = active === 'ch4_station_labs';
    this.ch5TeaserGroup.visible = active === 'ch5_easter_egg';
    this.ch5TvGroup.visible = active === 'ch5_tv';
    this.ch5GiantLabGroup.visible = active === 'ch5_giant_lab';
    this.ch5SpyAaronGroup.visible = active === 'ch5_spy_aaron';
    this.ch5P2StoryGroup.visible = active === 'ch5_p2_story';
    this.ch5P2HqGroup.visible = active === 'ch5_p2_hq';
    this.ch5P2EndingGroup.visible = active === 'ch5_p2_ending';
    this.ch5P3StoryGroup.visible = active === 'ch5_p3_story';
    this.ch5P3LaserGroup.visible = active === 'ch5_p3_laser';
    this.ch6StoryGroup.visible = active === 'ch6_story';
    this.ch6MothershipGroup.visible = active === 'ch6_mothership';
    this.ch6BunkerGroup.visible = active === 'ch6_bunker';
    this.ch6CorridorGroup.visible = active === 'ch6_corridor';
    this.ch6LabGroup.visible = active === 'ch6_lab';
    this.ch6ReturnGroup.visible = active === 'ch6_return';
    this.ch7CityGroup.visible = active === 'ch7_city';
    this.ch7HqGroup.visible = active === 'ch7_hq';
    this.duelArenaGroup.visible = active === 'duel_arena';
  }

  // Multiplayer & Mission Controls
  public createMultiplayerRoom(name: string, suit: SquadMemberId, customCode?: string): void {
    this.audio.unlock();
    this.mpError = null;
    this.mpPlayerName = name.trim() || 'Astronaut';
    this.mpPlayerSuit = suit;
    this.mpEnabled = true;
    this.mpClient.connectAndRun({
      type: 'room:create',
      roomCode: customCode || '',
      name: this.mpPlayerName,
      suit: this.mpPlayerSuit,
      device: this.getLocalDeviceType(),
    });
    this.emitHud();
  }

  public joinMultiplayerRoom(roomCode: string, name: string, suit: SquadMemberId): void {
    this.audio.unlock();
    this.mpError = null;
    this.mpPlayerName = name.trim() || 'Astronaut';
    this.mpPlayerSuit = suit;
    this.mpEnabled = true;
    this.mpClient.connectAndRun({
      type: 'room:join',
      roomCode: roomCode.trim().toUpperCase(),
      name: this.mpPlayerName,
      suit: this.mpPlayerSuit,
      device: this.getLocalDeviceType(),
    });
    this.emitHud();
  }

  public leaveMultiplayerRoom(): void {
    this.voiceChat.leave();
    this.mpClient.leaveRoom();
    this.mpEnabled = false;
    this.mpRoomState = null;
    this.mpError = null;
    this.clearRemoteActors();
    this.phase = 'title';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    this.setSceneVisibility('launch');
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  // Multiplayer Voice Chat controls
  public async joinVoiceChat(): Promise<void> {
    this.audio.unlock();
    await this.voiceChat.join();
    this.emitHud();
  }

  public leaveVoiceChat(): void {
    this.voiceChat.leave();
    this.emitHud();
  }

  public toggleVoiceMute(): void {
    this.voiceChat.toggleMute();
  }

  public setVoiceMode(mode: VoiceChatMode): void {
    this.voiceChat.setMode(mode);
  }

  public setVoicePttActive(active: boolean): void {
    this.voiceChat.setPttActive(active);
  }

  public setVoiceOutputVolume(vol: number): void {
    this.voiceChat.setOutputVolume(vol);
  }

  public togglePeerVoiceMute(peerId: string): void {
    this.voiceChat.togglePeerMute(peerId);
  }

  public updateMultiplayerProfile(name: string, suit: SquadMemberId): void {
    this.mpPlayerName = name.trim() || 'Astronaut';
    this.mpPlayerSuit = suit;
    if (this.mpEnabled) {
      this.mpClient.sendProfile(this.mpPlayerName, this.mpPlayerSuit, true, this.getLocalDeviceType());
    }
    this.emitHud();
  }

  public startDuel(mode: DuelMode, targetKills = 5): void {
    this.audio.unlock();
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startDuel(mode, targetKills);
    }
  }

  public returnToMultiplayerLobby(): void {
    this.audio.unlock();
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.returnToLobby();
    }
  }

  public startStoryMission(): void {
    this.audio.unlock();
    this.chapter = 1;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startMission('story');
      return;
    }
    this.enterStoryLocal(0, false);
  }

  public startShuttleTasksDirect(): void {
    this.audio.unlock();
    this.chapter = 1;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startMission('tasks');
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    this.resetShuttleTasksLocal();
    this.beginShuttleTasksPhase();
  }

  public startChapter2(mode: 'story' | 'ship_tasks' | 'base_tasks' | 'combat' = 'story'): void {
    if (!this.ensureChapterUnlockedOrWarn(2)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 2;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter2(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    if (mode === 'combat') {
      this.tasksCompleted = true;
      this.beginCombatGameplay();
    } else if (mode === 'base_tasks') {
      this.resetTasksList(INITIAL_CH2_BASE_TASKS);
      this.beginCh2BaseTasksPhase();
    } else if (mode === 'ship_tasks') {
      this.resetTasksList(INITIAL_CH2_SHIP_TASKS);
      this.beginCh2ShipTasksPhase();
    } else {
      this.resetTasksList(INITIAL_CH2_SHIP_TASKS);
      this.enterCh2TitleLocal(0);
    }
  }

  public startChapter3(mode: 'story' | 'combat' = 'story'): void {
    if (!this.ensureChapterUnlockedOrWarn(3)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 3;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter3(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    if (mode === 'combat') {
      this.tasksCompleted = true;
      this.beginCombatGameplay();
    } else {
      this.enterCh3StoryLocal(0);
    }
  }

  public startChapter4(
    mode:
      | 'story'
      | 'hq_tasks'
      | 'planet'
      | 'station_build'
      | 'station_labs'
      | 'part2_story'
      | 'part2_combat' = 'story',
  ): void {
    if (!this.ensureChapterUnlockedOrWarn(4)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 4;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter4(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    this.resetCh4Samples();
    if (mode === 'part2_combat') {
      this.ch4Samples.forEach((s) => (s.collected = true));
      this.beginCh4P2SpaceCombat();
    } else if (mode === 'part2_story') {
      this.ch4Samples.forEach((s) => (s.collected = true));
      this.enterCh4Part2StoryLocal(0);
    } else if (mode === 'station_labs') {
      this.ch4Samples.forEach((s) => (s.collected = true));
      this.resetTasksList(INITIAL_CH4_STATION_LAB_TASKS);
      this.beginCh4StationLabsPhase();
    } else if (mode === 'station_build') {
      this.ch4Samples.forEach((s) => (s.collected = true));
      this.resetTasksList(INITIAL_CH4_STATION_BUILD_TASKS);
      this.beginCh4StationBuildPhase();
    } else if (mode === 'planet') {
      this.tasksCompleted = true;
      this.beginCombatGameplay();
    } else if (mode === 'hq_tasks') {
      this.resetTasksList(INITIAL_CH4_HQ_TASKS);
      this.beginCh4HqTasksPhase();
    } else {
      this.resetTasksList(INITIAL_CH4_HQ_TASKS);
      this.enterCh4StoryLocal(0);
    }
  }

  public playChapter5EasterEgg(): void {
    if (!this.ensureChapterUnlockedOrWarn(4)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 4;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.playChapter5EasterEgg();
      return;
    }
    this.beginCh5EasterEgg(0);
  }

  public startChapter5(
    mode:
      | 'story'
      | 'giant_lab'
      | 'spy_launch'
      | 'part2_story'
      | 'part2_hq_tasks'
      | 'part2_ending'
      | 'part3_story'
      | 'part3_combat'
      | 'part3_laser' = 'story',
  ): void {
    if (!this.ensureChapterUnlockedOrWarn(5)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 5;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter5(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    if (mode === 'part3_laser') {
      this.beginCh5Part3LaserEnding(0);
    } else if (mode === 'part3_combat') {
      this.endlessMode = false;
      this.beginCh5Part3SpaceCombat();
    } else if (mode === 'part3_story') {
      this.endlessMode = false;
      this.enterCh5Part3StoryLocal(0);
    } else if (mode === 'part2_ending') {
      this.resetTasksList(INITIAL_CH5_P2_HQ_TASKS);
      this.shuttleTasks.forEach((t) => {
        t.progress = 100;
        t.completed = true;
      });
      this.beginCh5Part2Ending(0);
    } else if (mode === 'part2_hq_tasks') {
      this.resetTasksList(INITIAL_CH5_P2_HQ_TASKS);
      this.beginCh5Part2HqTasksPhase();
    } else if (mode === 'part2_story') {
      this.resetTasksList(INITIAL_CH5_P2_HQ_TASKS);
      this.enterCh5Part2StoryLocal(0);
    } else if (mode === 'spy_launch') {
      this.resetTasksList(INITIAL_CH5_GIANT_LAB_TASKS);
      this.shuttleTasks.forEach((t) => {
        t.progress = 100;
        t.completed = true;
      });
      this.beginCh5SpyLaunch(0);
    } else if (mode === 'giant_lab') {
      this.resetTasksList(INITIAL_CH5_GIANT_LAB_TASKS);
      this.beginCh5GiantLabPhase();
    } else {
      this.resetTasksList(INITIAL_CH5_GIANT_LAB_TASKS);
      this.enterCh5Part1StoryLocal(0);
    }
  }

  public startChapter6(
    mode:
      | 'story'
      | 'mothership_tasks'
      | 'corridor_combat'
      | 'hack_gate'
      | 'lab_combat' = 'story',
  ): void {
    if (!this.ensureChapterUnlockedOrWarn(6)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 6;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter6(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    this.resetCh6State();
    if (mode === 'lab_combat') {
      this.ch6Hack.wireGrabbed = true;
      this.ch6Hack.wirePlugged = true;
      this.ch6Hack.passwordCracked = true;
      this.ch6Hack.gateOpen = true;
      this.beginCh6LabCombat();
    } else if (mode === 'hack_gate') {
      this.beginCh6HackGatePhase();
    } else if (mode === 'corridor_combat') {
      this.beginCh6CorridorCombat();
    } else if (mode === 'mothership_tasks') {
      this.resetTasksList(INITIAL_CH6_MOTHERSHIP_TASKS);
      this.beginCh6MothershipTasksPhase();
    } else {
      this.resetTasksList(INITIAL_CH6_MOTHERSHIP_TASKS);
      this.enterCh6StoryLocal(0);
    }
  }

  public startChapter7(mode: 'story' | 'hq_tasks' | 'ending' = 'story'): void {
    if (!this.ensureChapterUnlockedOrWarn(7)) return;
    this.audio.unlock();
    this.audio.stopRocketRumble();
    this.chapter = 7;
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.startChapter7(mode);
      return;
    }
    this.clearCombatEntities();
    this.resetPlayerStats();
    this.resetTasksList(INITIAL_CH7_P1_TASKS);
    if (mode === 'hq_tasks') {
      this.beginCh7HqTasksPhase();
    } else if (mode === 'ending') {
      this.beginCh7Ending(0);
    } else {
      this.enterCh7StoryLocal(0);
    }
  }

  public closeCh6HackModal(): void {
    if (!this.ch6Hack.modalOpen) return;
    this.ch6Hack.modalOpen = false;
    this.emitHud();
    if (this.phase === 'ch6_hack_gate') {
      this.requestPointerLock();
    }
  }

  public solveCh6HackPassword(): void {
    this.audio.unlock();
    if (this.phase !== 'ch6_hack_gate') return;
    if (this.ch6Hack.passwordCracked) {
      this.closeCh6HackModal();
      return;
    }
    if (this.mpEnabled) {
      this.ch6Hack.modalOpen = false;
      this.mpClient.sendCh6HackSolve();
      this.emitHud();
      return;
    }
    this.ch6Hack.passwordCracked = true;
    this.ch6Hack.gateOpen = true;
    this.ch6Hack.modalOpen = false;
    this.audio.playComputerHackSuccess();
    this.audio.playDoorSlide();
    this.ch6CorridorRig.gateBeaconMat.color.setHex(0x10b981);
    this.ch6CorridorRig.gateBeaconMat.emissive.setHex(0x10b981);
    this.ch6CorridorRig.labPortalThreshold.visible = true;
    this.pushRadio(
      'O Algo',
      'Blast Gate password cracked! Stepping forward into the Giant Alien Weapons & Spaceship Lab!',
      '#10B981',
    );
    this.emitHud();
    this.requestPointerLock();
  }

  private interactWithCh6Hack(): void {
    if (this.phase !== 'ch6_hack_gate') return;
    const action = this.ch6Hack.nearbyAction;
    if (!action) return;

    if (action === 'grab_wire') {
      if (this.mpEnabled) {
        this.mpClient.sendCh6WireGrab();
      } else {
        this.ch6Hack.wireGrabbed = true;
        this.ch6CorridorRig.wireCoilMesh.visible = false;
        this.audio.playPickup();
        this.pushRadio(
          'Darrin',
          'Power cable grabbed! Plug it into the Blast Gate socket dead ahead!',
          '#F59E0B',
        );
        this.emitHud();
      }
    } else if (action === 'plug_wire') {
      if (this.mpEnabled) {
        this.mpClient.sendCh6WirePlug();
      } else {
        this.ch6Hack.wirePlugged = true;
        this.ch6CorridorRig.pluggedWireCable.visible = true;
        this.audio.playCablePlug();
        this.pushRadio(
          'O Algo',
          'Wire plugged into the Blast Gate! Open the Alien Computer Terminal on the right to hack the password!',
          '#38BDF8',
        );
        this.emitHud();
      }
    } else if (action === 'open_computer') {
      this.ch6Hack.modalOpen = true;
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.emitHud();
    } else if (action === 'enter_lab' && !this.mpEnabled) {
      this.beginCh6LabCombat();
    }
  }

  public collectAndromedaSample(sampleId?: number): void {
    if (this.phase !== 'ch4_planet_combat') return;
    const target =
      sampleId !== undefined
        ? this.ch4Samples.find((s) => s.id === sampleId && !s.collected)
        : this.ch4NearbySample;
    if (!target || target.collected) return;

    if (this.mpEnabled) {
      this.mpClient.collectSample(target.id);
      return;
    }

    target.collected = true;
    const node = this.ch4SampleNodes.find((n) => n.id === target.id);
    if (node) node.group.visible = false;
    this.ch4NearbySample = null;
    this.score += 250;
    this.health = Math.min(this.maxHealth, this.health + 15);
    this.healFlash = 0.6;
    this.audio.playSampleCollected();
    this.pushRadio(
      'Darrin',
      `Sample secured: ${target.name} (${this.ch4Samples.filter((s) => s.collected).length}/${this.ch4Samples.length})!`,
      target.accent,
    );
    this.emitHud();
  }

  public skipStoryToCombat(): void {
    this.audio.unlock();
    this.audio.stopRocketRumble();
    if (this.chapter === 7) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch7_p1_story') {
        this.resetTasksList(INITIAL_CH7_P1_TASKS);
        this.beginCh7HqTasksPhase();
      } else if (this.phase === 'ch7_p1_hq_tasks') {
        this.beginCh7Ending(0);
      } else {
        this.finishCh7ToVictory();
      }
      return;
    }
    if (this.chapter === 6) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch6_story') {
        this.resetTasksList(INITIAL_CH6_MOTHERSHIP_TASKS);
        this.beginCh6MothershipTasksPhase();
      } else if (this.phase === 'ch6_mothership_tasks') {
        this.beginCh6BunkerStory(0);
      } else if (this.phase === 'ch6_bunker_story') {
        this.beginCh6CorridorCombat();
      } else if (this.phase === 'ch6_corridor_combat') {
        this.beginCh6HackGatePhase();
      } else if (this.phase === 'ch6_hack_gate') {
        this.beginCh6LabCombat();
      } else if (this.phase === 'ch6_lab_combat') {
        this.beginCh6ReturnStory(0);
      } else if (this.phase === 'ch6_return_story') {
        this.finishCh6ToVictory();
      } else {
        this.finishCh6ToVictory();
      }
      return;
    }
    if (this.chapter === 5) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch5_p1_story') {
        this.resetTasksList(INITIAL_CH5_GIANT_LAB_TASKS);
        this.beginCh5GiantLabPhase();
      } else if (this.phase === 'ch5_giant_lab') {
        this.beginCh5SpyLaunch(0);
      } else if (this.phase === 'ch5_spy_launch') {
        this.finishCh5Part1ToVictory();
      } else if (this.phase === 'ch5_p2_story') {
        this.resetTasksList(INITIAL_CH5_P2_HQ_TASKS);
        this.beginCh5Part2HqTasksPhase();
      } else if (this.phase === 'ch5_p2_hq_tasks') {
        this.beginCh5Part2Ending(0);
      } else if (this.phase === 'ch5_p2_launch_ending') {
        this.finishCh5Part2ToVictory();
      } else if (this.phase === 'ch5_p3_story') {
        this.beginCh5Part3SpaceCombat();
      } else if (this.phase === 'ch5_p3_combat') {
        this.beginCh5Part3LaserEnding(0);
      } else if (this.phase === 'ch5_p3_laser_ending') {
        this.finishCh5Part3ToVictory();
      } else {
        this.finishCh5Part1ToVictory();
      }
      return;
    }
    if (this.chapter === 4) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch4_story') {
        this.resetTasksList(INITIAL_CH4_HQ_TASKS);
        this.beginCh4HqTasksPhase();
      } else if (this.phase === 'ch4_hq_tasks') {
        this.beginCh4WarpLaunch(0);
      } else if (this.phase === 'ch4_warp_launch') {
        this.beginCombatGameplay();
      } else if (this.phase === 'ch4_planet_combat') {
        this.ch4Samples.forEach((s) => (s.collected = true));
        this.ch4SampleNodes.forEach((n) => (n.group.visible = false));
        this.resetTasksList(INITIAL_CH4_STATION_BUILD_TASKS);
        this.beginCh4StationBuildPhase();
      } else if (this.phase === 'ch4_station_build') {
        this.resetTasksList(INITIAL_CH4_STATION_LAB_TASKS);
        this.beginCh4StationLabsPhase();
      } else if (this.phase === 'ch4_station_labs') {
        this.enterCh4Part2StoryLocal(0);
      } else if (this.phase === 'ch4_p2_story') {
        this.beginCh4P2SpaceCombat();
      } else if (this.phase === 'ch5_easter_egg') {
        this.finishCh4ToVictory();
      } else {
        this.finishCh4ToVictory();
      }
      return;
    }
    if (this.chapter === 3) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch3_return') {
        this.finishCh3ToVictory();
      } else {
        this.beginCombatGameplay();
      }
      return;
    }
    if (this.chapter === 2) {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
        return;
      }
      if (this.phase === 'ch2_title' || this.phase === 'ch2_story') {
        this.resetTasksList(INITIAL_CH2_SHIP_TASKS);
        this.beginCh2ShipTasksPhase();
      } else if (this.phase === 'ch2_ship_tasks') {
        this.beginCh2MarsArrival(0);
      } else if (this.phase === 'ch2_mars_arrival') {
        this.resetTasksList(INITIAL_CH2_BASE_TASKS);
        this.beginCh2BaseTasksPhase();
      } else {
        this.beginCombatGameplay();
      }
      return;
    }

    if (this.phase === 'rescue') {
      if (this.mpEnabled && this.mpRoomState) {
        this.mpClient.skipStory('combat');
      } else {
        this.finishRescueToVictory();
      }
      return;
    }
    if (this.mpEnabled && this.mpRoomState) {
      if (this.phase === 'story' && !this.tasksCompleted && this.storyTime < 18.0) {
        this.mpClient.skipStory('tasks');
      } else {
        this.mpClient.skipStory('combat');
      }
      return;
    }
    if (this.phase === 'story' && !this.tasksCompleted && this.storyTime < 18.0) {
      this.beginShuttleTasksPhase();
    } else {
      this.beginCombatGameplay();
    }
  }

  public continueEndlessMode(): void {
    this.audio.unlock();
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.continueEndless();
      return;
    }
    if (this.phase === 'ch6_victory') {
      this.chapter = 6;
      this.endlessMode = true;
      const nextWave = Math.max(4, this.wave + 1);
      this.resetCh6State();
      this.beginCh6LabCombat();
      this.wave = nextWave;
      this.startWave(this.wave);
      this.emitHud();
      return;
    }
    if (this.phase === 'ch5_p3_victory') {
      this.chapter = 5;
      this.endlessMode = true;
      const nextWave = Math.max(6, this.wave + 1);
      this.beginCh5Part3SpaceCombat();
      this.wave = nextWave;
      this.startWave(this.wave);
      this.emitHud();
      return;
    }
    if (this.phase === 'ch4_victory') {
      this.chapter = 4;
      this.endlessMode = true;
      const nextWave = Math.max(4, this.wave + 1);
      this.beginCh4P2SpaceCombat();
      this.wave = nextWave;
      this.startWave(this.wave);
      this.emitHud();
      return;
    } else if (this.phase === 'ch2_victory') {
      this.chapter = 2;
    } else if (this.phase === 'ch3_victory') {
      this.chapter = 3;
    }
    this.endlessMode = true;
    const nextWave = this.wave + 1;
    this.beginCombatGameplay();
    this.wave = nextWave;
    this.startWave(this.wave);
    this.emitHud();
  }

  public setInteractHolding(holding: boolean): void {
    this.audio.unlock();
    this.interactHolding = holding;
    if (holding && this.phase === 'ch6_hack_gate') {
      this.interactWithCh6Hack();
    } else if (holding && this.phase === 'ch4_planet_combat' && this.ch4NearbySample) {
      this.collectAndromedaSample(this.ch4NearbySample.id);
    } else if (holding && this.isTaskPhase() && this.nearbyTask && !this.nearbyTask.completed) {
      this.performShuttleTaskWork(this.nearbyTask.id, 18);
    }
    this.emitHud();
  }

  public tapShuttleTaskWork(taskId?: ShuttleTaskId): void {
    this.audio.unlock();
    if (this.phase === 'ch6_hack_gate') {
      this.interactWithCh6Hack();
      return;
    }
    if (this.phase === 'ch4_planet_combat' && this.ch4NearbySample) {
      this.collectAndromedaSample(this.ch4NearbySample.id);
      return;
    }
    if (!this.isTaskPhase()) return;
    const targetId = taskId || this.nearbyTask?.id;
    if (!targetId) return;
    this.performShuttleTaskWork(targetId, 24);
  }

  private isTaskPhase(): boolean {
    return (
      this.phase === 'shuttle_tasks' ||
      this.phase === 'ch2_ship_tasks' ||
      this.phase === 'ch2_base_tasks' ||
      this.phase === 'ch4_hq_tasks' ||
      this.phase === 'ch4_station_build' ||
      this.phase === 'ch4_station_labs' ||
      this.phase === 'ch5_giant_lab' ||
      this.phase === 'ch5_p2_hq_tasks' ||
      this.phase === 'ch6_mothership_tasks' ||
      this.phase === 'ch7_p1_hq_tasks'
    );
  }

  private isCombatPhase(): boolean {
    return (
      this.phase === 'playing' ||
      this.phase === 'ch2_combat' ||
      this.phase === 'ch3_combat' ||
      this.phase === 'ch4_planet_combat' ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat' ||
      this.phase === 'ch6_corridor_combat' ||
      this.phase === 'ch6_lab_combat' ||
      this.phase === 'duel_gun' ||
      this.phase === 'duel_space'
    );
  }

  private resetCh6State(): void {
    this.ch6Destructibles = INITIAL_CH6_LAB_DESTRUCTIBLES.map((d) => ({
      ...d,
      position: [...d.position] as [number, number, number],
    }));
    this.ch6LabRig?.destructibles.forEach((rig) => {
      rig.intactGroup.visible = true;
      rig.wreckGroup.visible = false;
      rig.coreMat.emissiveIntensity = 1.5;
    });
    this.ch6Hack = {
      wireGrabbed: false,
      wirePlugged: false,
      passwordCracked: false,
      gateOpen: false,
      modalOpen: false,
      nearbyAction: null,
    };
    if (this.ch6CorridorRig) {
      this.ch6CorridorRig.securityBarrier.visible = true;
      this.ch6CorridorRig.wireCoilMesh.visible = true;
      this.ch6CorridorRig.pluggedWireCable.visible = false;
      this.ch6CorridorRig.blastGateLeft.position.x = -3.0;
      this.ch6CorridorRig.blastGateRight.position.x = 3.0;
      this.ch6CorridorRig.gateBeaconMat.color.setHex(0xef4444);
      this.ch6CorridorRig.gateBeaconMat.emissive.setHex(0xef4444);
      this.ch6CorridorRig.labPortalThreshold.visible = false;
    }
  }

  private resetCh4Samples(): void {
    this.ch4Samples = INITIAL_CH4_SAMPLES.map((s) => ({
      ...s,
      collected: false,
      position: [...s.position] as [number, number, number],
    }));
    this.ch4NearbySample = null;
    this.ch4SampleNodes.forEach((n) => (n.group.visible = true));
  }

  private resetTasksList(template: ShuttleTaskState[]): void {
    this.tasksCompleted = false;
    this.tasksCompleteHoldTimer = 0;
    this.shuttleTasks = template.map((t) => ({
      ...t,
      position: [...t.position] as [number, number, number],
    }));
    this.applyShuttleStationVisuals(0);
    this.applyMarsShipStationVisuals(0);
    this.applyMarsBaseStationVisuals(0);
    this.applyCh4HqStationVisuals(0);
    this.applyCh4StationBuildVisuals(0);
    this.applyCh4StationLabVisuals(0);
    this.applyCh6MothershipVisuals(0);
    this.applyCh7HqVisuals(0, true);
  }

  private resetShuttleTasksLocal(): void {
    this.resetTasksList(INITIAL_SHUTTLE_TASKS);
  }

  private resetOrbitStackMeshes(): void {
    this.orbitShuttleRig.group.visible = true;
    this.marsOrbitStarshipRig.group.visible = false;
    if (this.orbitShuttleRig.leftBooster) {
      this.orbitShuttleRig.leftBooster.position.set(-3.15, 0, -1.65);
      this.orbitShuttleRig.leftBooster.rotation.set(0, 0, 0);
    }
    if (this.orbitShuttleRig.rightBooster) {
      this.orbitShuttleRig.rightBooster.position.set(3.15, 0, -1.65);
      this.orbitShuttleRig.rightBooster.rotation.set(0, 0, 0);
    }
    if (this.orbitShuttleRig.externalTank) {
      this.orbitShuttleRig.externalTank.position.set(0, 1.8, -1.65);
      this.orbitShuttleRig.externalTank.rotation.set(0, 0, 0);
    }
    if (this.marsOrbitStarshipRig.orbitalTank) {
      this.marsOrbitStarshipRig.orbitalTank.position.set(0, 2.6, -3.45);
      this.marsOrbitStarshipRig.orbitalTank.rotation.set(0, 0, 0);
    }
  }

  private enterStoryLocal(startTime: number, tasksDone: boolean): void {
    this.chapter = 1;
    this.clearCombatEntities();
    if (startTime === 0) {
      this.resetPlayerStats();
      this.resetShuttleTasksLocal();
      this.resetOrbitStackMeshes();
    }
    this.tasksCompleted = tasksDone;
    this.phase = 'story';
    this.storyTime = startTime;
    this.storyAct = this.getStoryCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    this.europaRescueLzGroup.visible = false;
    this.starshipEuropaRig.group.visible = false;
    this.configureSpacePlanets(1);
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.setCabinCrewPose(true);
    this.setSceneVisibility(
      this.storyAct === 'cabin'
        ? 'cabin'
        : this.storyAct === 'launch'
          ? 'launch'
          : this.storyAct === 'separation'
            ? 'orbit'
            : this.storyAct === 'cruise'
              ? 'space'
              : 'europa',
    );
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private configureSpacePlanets(chapter: ChapterId): void {
    const ch1 = chapter === 1;
    this.spaceJupiterMesh.visible = ch1;
    this.spaceEuropaMesh.visible = ch1;
    this.spaceIoMesh.visible = ch1;
    this.spaceGanymedeMesh.visible = ch1;
    this.spaceRocketRig.group.visible = ch1;

    this.spaceMarsMesh.visible = !ch1;
    this.spaceEarthRecedingMesh.visible = !ch1;
    this.spaceMarsStarshipRig.group.visible = !ch1;
  }

  private enterCh2TitleLocal(startTime = 0): void {
    this.chapter = 2;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch2_title';
    this.storyTime = startTime;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    this.setSceneVisibility('void');
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = null;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private enterCh2StoryLocal(startTime: number, tasksDone: boolean): void {
    this.chapter = 2;
    this.clearCombatEntities();
    this.resetOrbitStackMeshes();
    this.tasksCompleted = tasksDone;
    this.phase = 'ch2_story';
    this.storyTime = startTime;
    this.ch2StoryAct = this.getCh2StoryCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.configureSpacePlanets(2);
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.starbaseTowerRig.chopstickL.rotation.y = 0;
    this.starbaseTowerRig.chopstickR.rotation.y = 0;
    this.starbaseTowerRig.qdArm.rotation.y = 0;
    if (this.starshipStackRig.booster) this.starshipStackRig.booster.visible = true;
    if (this.starshipStackRig.orbitalTank) this.starshipStackRig.orbitalTank.visible = true;
    this.starshipStackRig.ship.position.y = 23.6;
    this.starshipStackRig.group.position.set(0, 3.6, 0);
    this.starshipStackRig.group.rotation.set(0, 0, 0);

    this.setSceneVisibility(
      this.ch2StoryAct === 'ch2_earth_launch'
        ? 'starbase'
        : this.ch2StoryAct === 'ch2_orbit_sep'
          ? 'orbit'
          : 'space',
    );
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh2ShipTasksPhase(): void {
    this.chapter = 2;
    this.audio.stopRocketRumble();
    this.phase = 'ch2_ship_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('mars_ship_tasks');
    this.reparentRemoteActors('ch2_ship');
    this.scene.background = new THREE.Color(0x03060f);
    this.scene.fog = new THREE.FogExp2(0x03060f, 0.004);
    this.hemiLight.intensity = 0.65;
    this.keyLight.color.setHex(0xffeedd);
    this.keyLight.intensity = 1.45;
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.68, 0.2);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Joe',
      'Mars transit cruise stable! Eat rations, plant hydro-seeds inside, then step out the aft airlock to inspect hull & Raptor engines!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh2MarsArrival(startTime = 0): void {
    this.chapter = 2;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch2_mars_arrival';
    this.storyTime = startTime;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.deploySquadForPlanet('mars');
    this.setSceneVisibility('mars_surface');
    this.scene.background = new THREE.Color(0x7c2d12);
    this.scene.fog = new THREE.FogExp2(0x9a3412, 0.0052);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xffedd5);
    this.keyLight.intensity = 1.68;

    this.starshipMarsRig.boardingRamp.rotation.x = 0;
    this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
    this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(0.01));
    this.starshipMarsRig.thrusterLight.intensity = 0;

    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh2BaseTasksPhase(): void {
    this.chapter = 2;
    this.audio.stopRocketRumble();
    this.phase = 'ch2_base_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('mars_base_tasks');
    this.reparentRemoteActors('ch2_base');
    this.scene.background = new THREE.Color(0x7c2d12);
    this.scene.fog = new THREE.FogExp2(0x9a3412, 0.006);
    this.hemiLight.intensity = 0.72;
    this.keyLight.color.setHex(0xffedd5);
    this.keyLight.intensity = 1.55;
    this.marsBaseInteriorRig.alarmLight.intensity = 0;
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.7, 0.6);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Darrin',
      'Inside Ares-01 Mars Base! Boot the fusion reactor, seal the habitat airlock, unlock our guns, and run a radar sweep!',
      '#10B981',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private finishMarsToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch2_victory';
    this.markChapterCompleted(2);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh3StoryLocal(startTime = 0): void {
    this.chapter = 3;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch3_story';
    this.storyTime = startTime;
    this.ch3StoryAct = this.getCh3StoryCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    this.deploySquadForPlanet('mars');
    if (document.pointerLockElement) document.exitPointerLock?.();

    const padY = marsGroundHeightAt(18, -12);
    this.starshipMarsRig.group.position.set(18, padY + 1.85, -12);
    this.starshipMarsRig.group.rotation.set(0, -0.65, 0);
    this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
    this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
    this.starshipMarsRig.thrusterLight.intensity = 0;
    this.starshipMarsRig.boardingRamp.rotation.x = Math.PI * 0.55;

    this.spaceEarthBackdrop.visible = true;
    this.spaceAndromedaBackdrop.visible = false;
    this.setSceneVisibility(this.ch3StoryAct === 'ch3_earth_orbit_deploy' ? 'space_combat' : 'mars_surface');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh3ReturnSequence(startTime = 0): void {
    this.chapter = 3;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch3_return';
    this.storyTime = startTime;
    this.ch3ReturnAct = this.getCh3ReturnCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.ch3OrbitStarshipRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.spaceEarthBackdrop.visible = true;
    this.spaceAndromedaBackdrop.visible = false;
    this.setSceneVisibility(this.ch3ReturnAct === 'ch3_mars_landing' ? 'mars_surface' : 'space_combat');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private finishCh3ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch3_victory';
    this.markChapterCompleted(3);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh4StoryLocal(startTime = 0): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch4_story';
    this.storyTime = startTime;
    this.ch4StoryAct = this.getCh4StoryCaption(startTime).act;
    this.carSeatYaw = 0;
    this.carSeatPitch = 0;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.ch4FlyingCarExtRig.group.position.set(0, 14, 58);
    this.ch4FlyingCarExtRig.group.rotation.set(0, 0, 0);
    this.setSceneVisibility(this.ch4StoryAct === 'ch4_flying_car' ? 'ch4_car' : 'ch4_city');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh4HqTasksPhase(): void {
    this.chapter = 4;
    this.audio.stopRocketRumble();
    this.phase = 'ch4_hq_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch4_hq');
    this.reparentRemoteActors('ch4_hq');
    this.scene.background = new THREE.Color(0x050b1c);
    this.scene.fog = new THREE.FogExp2(0x050b1c, 0.004);
    this.hemiLight.intensity = 0.72;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.65;
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.7, 3.2);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Joe',
      'Inside Earth Space Headquarters! Work with the squad to build the Alcubierre Warp Drive before Andromeda launch!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh4WarpLaunch(startTime = 0): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch4_warp_launch';
    this.storyTime = startTime;
    this.ch4WarpAct = this.getCh4WarpCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.audio.playWarpJump();
    this.setSceneVisibility(this.ch4WarpAct === 'ch4_andromeda_arrival' ? 'ch4_andromeda' : 'ch4_warp_tunnel');
    this.emitHud();
  }

  private beginCh4StationBuildPhase(): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch4_station_build';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch4_station_build');
    this.reparentRemoteActors('ch4_station_build');
    this.scene.background = new THREE.Color(0x020612);
    this.scene.fog = new THREE.FogExp2(0x020612, 0.0012);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.68;
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.7, 3.6);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.08;
    this.onGround = true;

    this.pushRadio(
      'O Algo',
      'Orbital EVA assembly deck online! Lock all 6 Space Station modules together in orbit above Andromeda!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh4StationLabsPhase(): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch4_station_labs';
    this.tasksCompleteHoldTimer = 0;
    this.ch4StationLabRig.ambushGroup.visible = false;
    this.ch4StationLabRig.alertLight.intensity = 0;
    this.setSceneVisibility('ch4_station_labs');
    this.reparentRemoteActors('ch4_station_labs');
    this.scene.background = new THREE.Color(0x030a18);
    this.scene.fog = new THREE.FogExp2(0x030a18, 0.003);
    this.hemiLight.intensity = 0.78;
    this.keyLight.color.setHex(0xecfeff);
    this.keyLight.intensity = 1.65;
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.7, 3.2);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Darrin',
      'Station pressurized! Bring the Andromeda ice & flora samples to all 5 Bio-Lab rigs for final experiments!',
      '#34D399',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private enterCh4Part2StoryLocal(startTime = 0): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch4_p2_story';
    this.storyTime = startTime;
    this.ch4P2StoryAct = this.getCh4Part2StoryCaption(startTime).act;
    this.ch4SirenPlayed = startTime > 2.2;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.spaceEarthBackdrop.visible = false;
    this.spaceAndromedaBackdrop.visible = true;
    this.ch4StationLabRig.ambushGroup.visible = true;
    this.ch4StationLabRig.alertLight.intensity = 0;
    this.setSceneVisibility(this.ch4P2StoryAct === 'ch4_p2_fighter_launch' ? 'space_combat' : 'ch4_station_labs');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh4P2SpaceCombat(): void {
    this.chapter = 4;
    this.phase = 'ch4_p2_combat';
    this.totalWaves = 3;
    this.audio.stopRocketRumble();
    this.clearCombatEntities();

    this.spaceEarthBackdrop.visible = false;
    this.spaceAndromedaBackdrop.visible = true;
    this.setSceneVisibility('space_combat');
    this.reparentRemoteActors('space_combat');

    this.scene.background = new THREE.Color(0x020612);
    this.scene.fog = new THREE.FogExp2(0x020612, 0.0011);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.62;

    this.ch3OrbitStarshipRig.group.visible = false;
    this.playerStoryFighter.group.visible = false;
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));

    const wingAnchors: Record<SquadMemberId, [number, number, number]> = {
      caseoh: [-14, 9, 10],
      joe: [14, 9, 10],
      darrin: [-22, 16, -2],
      kreekcraft: [22, 16, -2],
      oalgo: [0, 21, 12],
    };
    for (const member of CREW_MANIFEST) {
      const f = this.squadFighters.get(member.id);
      if (!f) continue;
      const [wx, wy, wz] = wingAnchors[member.id];
      f.group.visible = true;
      f.group.position.set(wx, wy, wz);
      f.group.rotation.set(0, Math.PI, 0);
      f.muzzleFlash.visible = false;
      this.squadFighterPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
      this.squadPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
    }

    this.playerPos.set(0, 12, 26);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.04;
    this.onGround = false;

    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.wave = 1;
      this.startWave(1);
    }
    this.pushRadio(
      'KreekCraft',
      'We are airborne in our Astro-Fighters above Andromeda! Incoming Grey UFO scout saucers!',
      '#34D399',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh5EasterEgg(startTime = 0): void {
    this.chapter = 4;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_easter_egg';
    this.storyTime = startTime;
    this.ch5EggAct = this.getCh5EasterEggCaption(startTime).act;
    this.ch5HornPlayed = startTime > 1.0;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.setSceneVisibility('ch5_easter_egg');
    this.audio.playInvasionHorn();
    this.emitHud();
  }

  private finishCh4ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch4_victory';
    this.markChapterCompleted(4);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh5Part1StoryLocal(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p1_story';
    this.storyTime = startTime;
    this.ch5P1StoryAct = this.getCh5Part1StoryCaption(startTime).act;
    this.ch5NeptuneBoomPlayed = startTime > 3.6;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    // Reset 3D Neptune broadcast rig
    const tv = this.ch5TvRig;
    tv.neptuneSphere.visible = true;
    tv.neptuneSphere.scale.setScalar(1);
    tv.neptuneRing.visible = true;
    tv.neptuneCore.scale.setScalar(0.01);
    tv.neptuneCracks.forEach((c) => ((c.material as THREE.MeshBasicMaterial).opacity = 0));
    tv.neptuneShards.forEach((sh) => {
      sh.visible = false;
      sh.position.set(0, 0, 0);
    });
    tv.shockwaveRing.scale.setScalar(1);
    (tv.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = 0;
    (tv.crackerBeam.material as THREE.MeshBasicMaterial).opacity = 0;
    tv.alertLights.forEach((l) => (l.intensity = 0));

    this.setSceneVisibility('ch5_tv');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh5GiantLabPhase(): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_giant_lab';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch5_giant_lab');
    this.reparentRemoteActors('ch5_giant_lab');
    this.scene.background = new THREE.Color(0x030816);
    this.scene.fog = new THREE.FogExp2(0x030816, 0.0022);
    this.hemiLight.intensity = 0.8;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.72;
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;

    this.playerPos.set(0, 1.7, 3.8);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Darrin',
      'We have 74 hours before Planet AARON forces strike Earth! Run all 6 Giant Lab experiments to build high-tech starships, guns, weapons & our Stealth Spy UFO!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh5SpyLaunch(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_spy_launch';
    this.storyTime = startTime;
    this.ch5SpyLaunchAct = this.getCh5SpyLaunchCaption(startTime).act;
    this.ch5SpySoundPlayed = startTime > 4.5;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.ch5SpyAaronRig.spyUfo.position.set(0, 1.5, 4);
    this.ch5SpyAaronRig.spyScanCone.visible = false;
    this.setSceneVisibility('ch5_spy_aaron');
    this.audio.playWarpJump();
    this.emitHud();
  }

  private finishCh5Part1ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p1_victory';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh5Part2StoryLocal(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p2_story';
    this.storyTime = startTime;
    this.ch5P2StoryAct = this.getCh5Part2StoryCaption(startTime).act;
    this.ch5P2Punch1Played = startTime > 7.8;
    this.ch5P2Punch2Played = startTime > 10.6;
    this.ch5P2ShotPlayed = startTime > 15.6;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch5P2StoryRig;
    rig.warpCabinGroup.visible = startTime < 5.5;
    rig.brigGroup.visible = startTime >= 5.5;
    rig.greyHostage.group.position.set(0, 0.24, -1.55);
    rig.greyHostage.group.rotation.set(0, 0, 0);
    rig.greyHostage.head.rotation.set(0, 0, 0);
    rig.punchShockRing.scale.setScalar(1);
    (rig.punchShockRing.material as THREE.MeshBasicMaterial).opacity = 0;
    rig.punchFlashLight.intensity = 0;
    rig.pistolProp.visible = false;
    rig.shotFlashMesh.visible = false;
    rig.shotTracerMesh.visible = false;

    this.setSceneVisibility('ch5_p2_story');
    this.audio.playWarpJump();
    this.emitHud();
  }

  private beginCh5Part2HqTasksPhase(): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p2_hq_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch5_p2_hq');
    this.reparentRemoteActors('ch5_p2_hq_tasks');
    this.scene.background = new THREE.Color(0x030816);
    this.scene.fog = new THREE.FogExp2(0x030816, 0.0022);
    this.hemiLight.intensity = 0.82;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.75;
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;

    this.playerPos.set(0, 1.7, 3.8);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Joe',
      '40 hours remaining until Earth impact! Complete all 6 Earth HQ tasks—decode Spy UFO AARON intel, fortify orbital shields, and unlock the lab gun vault!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh5Part2Ending(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p2_launch_ending';
    this.storyTime = startTime;
    this.ch5P2EndingAct = this.getCh5Part2EndingCaption(startTime).act;
    this.ch5P2DabPlayed = startTime > 5.0;
    this.ch5P2LaunchSoundPlayed = startTime > 7.6;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch5P2EndingRig;
    rig.labGrabGroup.visible = startTime < 7.5;
    rig.earthLaunchGroup.visible = startTime >= 7.5;
    rig.rackGuns.forEach((g) => (g.visible = startTime < 2.2));
    rig.handGuns.forEach((g) => (g.visible = startTime >= 2.2));
    (rig.dabSparksRing.material as THREE.MeshBasicMaterial).opacity = 0;
    rig.dabFlashLight.intensity = 0;
    CREW_MANIFEST.forEach((member, idx) => {
      const crew = this.ch5P2EndingCrew.get(member.id);
      if (!crew) return;
      crew.group.position.set(-2.2 + idx * 1.1, 0, 1.4);
      crew.group.rotation.set(0, 0, 0);
      crew.head.rotation.set(0, 0, 0);
      crew.rightArm.rotation.set(0, 0, 0);
      crew.leftArm.rotation.set(0, 0, 0);
    });

    this.setSceneVisibility('ch5_p2_ending');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private finishCh5Part2ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p2_victory';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh5Part3StoryLocal(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p3_story';
    this.storyTime = startTime;
    this.ch5P3StoryAct = this.getCh5Part3StoryCaption(startTime).act;
    this.ch5P3LastCountdown = startTime < 10 ? Math.max(1, 10 - Math.floor(startTime)) + 1 : 0;
    this.ch5P3AliensHornPlayed = startTime > 10.1;
    this.ch5P3HelpSoundPlayed = startTime > 13.1;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch5P3StoryRig;
    rig.warpPortals.forEach((p) => p.scale.setScalar(0.05));
    rig.armadaGroup.visible = startTime >= 10.0;
    rig.armadaGroup.position.set(0, 0, startTime >= 10.0 ? 0 : -45);
    rig.earthHelpShips.forEach((s) => (s.visible = startTime >= 13.0));
    rig.arrivalFlashLight.intensity = 0;

    this.setSceneVisibility('ch5_p3_story');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh5Part3SpaceCombat(): void {
    this.chapter = 5;
    this.phase = 'ch5_p3_combat';
    this.totalWaves = 5;
    this.audio.stopRocketRumble();
    this.clearCombatEntities();

    this.spaceEarthBackdrop.visible = true;
    this.spaceAndromedaBackdrop.visible = false;
    if (this.spaceKeiPortalRing) {
      (this.spaceKeiPortalRing.material as THREE.MeshBasicMaterial).color.setHex(0xa855f7);
    }
    this.setSceneVisibility('space_combat');
    this.reparentRemoteActors('space_combat');

    this.scene.background = new THREE.Color(0x02040d);
    this.scene.fog = new THREE.FogExp2(0x02040d, 0.0011);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.65;

    this.ch3OrbitStarshipRig.group.visible = false;
    this.playerStoryFighter.group.visible = false;

    const wingAnchors: Record<SquadMemberId, [number, number, number]> = {
      caseoh: [-14, 9, 10],
      joe: [14, 9, 10],
      darrin: [-22, 16, -2],
      kreekcraft: [22, 16, -2],
      oalgo: [0, 21, 12],
    };
    for (const member of CREW_MANIFEST) {
      const f = this.squadFighters.get(member.id);
      if (!f) continue;
      const [wx, wy, wz] = wingAnchors[member.id];
      f.group.visible = true;
      f.group.position.set(wx, wy, wz);
      f.group.rotation.set(0, Math.PI, 0);
      f.muzzleFlash.visible = false;
      this.squadFighterPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
      this.squadPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
    }

    const helpAnchors: Array<[number, number, number]> = [
      [-28, 7, 14],
      [28, 7, 14],
      [-36, 18, 6],
      [36, 18, 6],
      [-18, 25, 16],
      [18, 25, 16],
    ];
    this.earthHelpFighters.forEach((f, idx) => {
      const [hx, hy, hz] = helpAnchors[idx] ?? [0, 12, 14];
      f.group.visible = true;
      f.group.position.set(hx, hy, hz);
      f.group.rotation.set(0, Math.PI, 0);
      f.muzzleFlash.visible = false;
      if (this.earthHelpPositions[idx]) {
        this.earthHelpPositions[idx].set(hx, hy, hz);
      }
      this.earthHelpFireTimers[idx] = 0.4 + idx * 0.22;
    });

    this.playerPos.set(0, 12, 26);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.04;
    this.onGround = false;

    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.wave = 1;
      this.startWave(1);
    }
    this.pushRadio(
      'Joe',
      'Earth defense cruisers have joined our formation! Wave 1 Small UFO scouts incoming—hold Earth orbit!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh5Part3LaserEnding(startTime = 0): void {
    this.chapter = 5;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p3_laser_ending';
    this.storyTime = startTime;
    this.ch5P3EndingAct = this.getCh5Part3LaserEndingCaption(startTime).act;
    this.ch5P3DoorSoundPlayed = startTime > 0.25;
    this.ch5P3LastChargeSec = -1;
    this.ch5P3BeamBoomPlayed = startTime > 12.6;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch5P3LaserRig;
    rig.siloGroup.visible = startTime < 14.1;
    rig.orbitImpactGroup.visible = startTime >= 14.1;
    rig.blastDoorL.position.x = startTime > 2.5 ? -19.5 : -7.0;
    rig.blastDoorR.position.x = startTime > 2.5 ? 19.5 : 7.0;
    rig.chargeCore.scale.setScalar(0.15);
    rig.chargeLight.intensity = 1.8;
    rig.siloBeamMesh.visible = false;
    rig.siloBeamCore.visible = false;
    rig.orbitLaserBeam.visible = false;
    rig.orbitBeamCore.visible = false;
    rig.orbitMothership.visible = true;
    rig.orbitMothership.scale.setScalar(1.25);
    rig.explosionShards.forEach((s) => {
      s.visible = false;
      s.position.copy(rig.orbitMothership.position);
    });
    rig.shockwaveRings.forEach((r) => {
      r.scale.setScalar(0.2);
      (r.material as THREE.MeshBasicMaterial).opacity = 0;
    });
    rig.explosionFlashLight.intensity = 0;

    this.setSceneVisibility('ch5_p3_laser');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private finishCh5Part3ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch5_p3_victory';
    this.markChapterCompleted(5);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh6StoryLocal(startTime = 0): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_story';
    this.storyTime = startTime;
    this.ch6StoryAct = this.getCh6StoryCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch6StoryRig;
    rig.spyUfo.position.set(-14, 18, -10);
    rig.spyBeam.visible = false;
    rig.spyAstronaut.visible = false;
    rig.mothership.position.set(16, 0, -18);
    rig.mothershipRamp.rotation.x = 0.34;
    rig.mothershipPlumes.forEach((p) => (p.visible = startTime > 15.5));
    rig.aaronPlanet.visible = startTime > 17.5;
    rig.warpStreaks.visible = startTime > 15.5;

    this.setSceneVisibility('ch6_story');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh6MothershipTasksPhase(): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_mothership_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch6_mothership');
    this.reparentRemoteActors('ch6_mothership');
    this.scene.background = new THREE.Color(0x050314);
    this.scene.fog = new THREE.FogExp2(0x050314, 0.0022);
    this.hemiLight.intensity = 0.82;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.72;
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;

    this.playerPos.set(0, 1.7, 7.6);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'Joe',
      'Human Mothership en route to Planet AARON! Complete all 8 bridge & hangar preparations before Spy UFO bunker drop!',
      '#C084FC',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh6BunkerStory(startTime = 0): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_bunker_story';
    this.storyTime = startTime;
    this.ch6BunkerAct = this.getCh6BunkerCaption(startTime).act;
    this.ch6BreachExplosionPlayed = startTime > 6.8;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch6BunkerRig;
    rig.spyUfo.position.set(0, 24, 10);
    rig.spyBeam.visible = true;
    rig.gateLeft.position.x = -2.15;
    rig.gateRight.position.x = 2.15;
    (rig.breachGlow.material as THREE.MeshBasicMaterial).opacity = 0;
    rig.breachLight.intensity = 0;

    this.setSceneVisibility('ch6_bunker');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh6CorridorCombat(): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_corridor_combat';
    this.totalWaves = 2;
    this.wave = 1;
    this.endlessMode = false;
    this.cockpitRig.group.visible = false;
    this.setSceneVisibility('ch6_corridor');
    this.deploySquadForPlanet('ch6_corridor');
    this.reparentRemoteActors('ch6_corridor');

    this.scene.background = new THREE.Color(0x060312);
    this.scene.fog = new THREE.FogExp2(0x090418, 0.0085);
    this.hemiLight.intensity = 0.78;
    this.keyLight.color.setHex(0xe9d5ff);
    this.keyLight.intensity = 1.65;

    this.ch6CorridorRig.securityBarrier.visible = true;
    this.ch6CorridorRig.wireCoilMesh.visible = !this.ch6Hack.wireGrabbed;
    this.ch6CorridorRig.pluggedWireCable.visible = this.ch6Hack.wirePlugged;
    this.ch6CorridorRig.labPortalThreshold.visible = this.ch6Hack.gateOpen;

    this.playerPos.set(0, 1.75, 22.5);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.02;
    this.onGround = true;

    this.weaponEquipAnim = 1.0;
    this.weaponAnchor.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.startWave(1);
    }
    this.pushRadio(
      'KreekCraft',
      'We breached the Planet AARON Bunker! Armed Greys ahead—watch for their Large Heavy-Gun Commander!',
      '#C084FC',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh6HackGatePhase(): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_hack_gate';
    this.cockpitRig.group.visible = false;
    this.weaponAnchor.visible = false;
    this.setSceneVisibility('ch6_corridor');
    this.deploySquadForPlanet('ch6_corridor');
    this.reparentRemoteActors('ch6_corridor');

    this.scene.background = new THREE.Color(0x060312);
    this.scene.fog = new THREE.FogExp2(0x090418, 0.008);
    this.hemiLight.intensity = 0.82;
    this.keyLight.color.setHex(0xe9d5ff);
    this.keyLight.intensity = 1.7;

    this.ch6CorridorRig.securityBarrier.visible = false;
    this.ch6CorridorRig.wireCoilMesh.visible = !this.ch6Hack.wireGrabbed;
    this.ch6CorridorRig.pluggedWireCable.visible = this.ch6Hack.wirePlugged;
    this.ch6CorridorRig.labPortalThreshold.visible = this.ch6Hack.gateOpen;
    this.audio.playDoorSlide();

    if (this.playerPos.z > -12 || this.playerPos.z < -23.2 || Math.abs(this.playerPos.x) > 11.4) {
      this.playerPos.set(0, 1.75, -15.5);
    } else {
      this.playerPos.y = 1.75;
    }
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;

    this.pushRadio(
      'O Algo',
      'Security barrier is down! Grab the power cable on the left, plug it into the gate socket, then hack the computer password!',
      '#38BDF8',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh6LabCombat(): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_lab_combat';
    this.totalWaves = 3;
    this.wave = 1;
    this.ch6Hack.modalOpen = false;
    this.cockpitRig.group.visible = false;
    this.setSceneVisibility('ch6_lab');
    this.deploySquadForPlanet('ch6_lab');
    this.reparentRemoteActors('ch6_lab');

    this.scene.background = new THREE.Color(0x050210);
    this.scene.fog = new THREE.FogExp2(0x080316, 0.0045);
    this.hemiLight.intensity = 0.84;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.75;

    this.ch6LabRig.destructibles.forEach((rig) => {
      const st = this.ch6Destructibles.find((d) => d.id === rig.id);
      const destroyed = Boolean(st?.destroyed);
      rig.intactGroup.visible = !destroyed;
      rig.wreckGroup.visible = destroyed;
    });

    this.playerPos.set(0, 1.75, 27.0);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.02;
    this.onGround = true;

    this.weaponEquipAnim = 1.0;
    this.weaponAnchor.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.startWave(1);
    }
    this.pushRadio(
      'CaseOh',
      'THIS GIANT LAB IS PACKED WITH ALIEN WEAPONS & UFOs!! Eliminate the Greys AND destroy ALL 12 machines & ships!',
      '#F97316',
    );
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh6ReturnStory(startTime = 0): void {
    this.chapter = 6;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch6_return_story';
    this.storyTime = startTime;
    this.ch6ReturnAct = this.getCh6ReturnCaption(startTime).act;
    this.ch6ReturnBoomPlayed = startTime > 0.4;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const rig = this.ch6ReturnRig;
    rig.aaronPlanet.visible = true;
    rig.explosions.forEach((e) => (e.visible = true));
    rig.earthPlanet.visible = startTime >= 5.5;
    rig.warpTunnel.visible = startTime >= 4.2 && startTime < 7.8;

    this.setSceneVisibility('ch6_return');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private finishCh6ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch6_victory';
    this.markChapterCompleted(6);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private enterCh7StoryLocal(startTime = 0): void {
    this.chapter = 7;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch7_p1_story';
    this.storyTime = startTime;
    const beat = getCh7StoryBeat(startTime);
    this.ch7StoryAct = beat.act;
    this.ch7TvBroadcastMode = beat.tvMode;
    this.ch7FlickerSfxPlayed = startTime > 9.5;
    this.ch7HorrorSfxPlayed = startTime > 11.8;
    this.ch7ReturnNormalSfxPlayed = startTime > 25.0;
    this.ch7TelescopeBoomPlayed = startTime > 35.6;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const hq = this.ch7HqRig;
    hq.telescopeModel.visible = startTime < 35.6;
    hq.telescopeShards.forEach((s) => (s.visible = false));
    hq.nordicsShip.visible = startTime >= 32.0;
    hq.nordicsBeam.visible = false;
    hq.telescopeFlashLight.intensity = 0;

    this.setSceneVisibility(startTime < 29.0 ? 'ch7_city' : 'ch7_hq');
    this.audio.playRadioChirp();
    this.emitHud();
  }

  private beginCh7HqTasksPhase(): void {
    this.chapter = 7;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch7_p1_hq_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('ch7_hq');
    this.reparentRemoteActors('ch7_hq');
    this.scene.background = new THREE.Color(0x040814);
    this.scene.fog = new THREE.FogExp2(0x040814, 0.0028);
    this.hemiLight.intensity = 0.85;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.75;
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;

    const hq = this.ch7HqRig;
    hq.telescopeModel.visible = false;
    hq.telescopeShards.forEach((s) => (s.visible = false));
    hq.nordicsShip.visible = false;
    hq.nordicsBeam.visible = false;
    hq.telescopeFlashLight.intensity = 0;
    drawCh7HqTelescopeOverlay(hq.hqTvOverlayCtx, 512, 256, 'telescope_lost', 0);
    hq.hqTvOverlayTex.needsUpdate = true;

    this.playerPos.set(0, 1.7, -1.6);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = -0.02;
    this.onGround = true;
    this.applyCh7HqVisuals(0, true);

    this.pushRadio(
      'CaseOh',
      'Space HQ Telescope is gone! Build our new Spaceship across all 5 stations—design, inspect paper & approve, fit parts, and test artificial gravity + water inside!',
      '#22C55E',
    );
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private beginCh7Ending(startTime = 0): void {
    this.chapter = 7;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'ch7_p1_ending';
    this.storyTime = startTime;
    this.ch7EndingAct = getCh7EndingBeat(startTime).act;
    this.lastStoryCaptionKey = '';
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();

    this.setSceneVisibility('ch7_hq');
    this.shuttleTasks.forEach((t) => {
      t.progress = 100;
      t.completed = true;
    });
    this.applyCh7HqVisuals(0, true);
    this.audio.playTaskComplete();
    this.emitHud();
  }

  private finishCh7ToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'ch7_p1_victory';
    this.markChapterCompleted(7);
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private beginRescueSequence(startTime = 0): void {
    this.chapter = 1;
    this.clearCombatEntities();
    this.audio.stopRocketRumble();
    this.phase = 'rescue';
    this.storyTime = startTime;
    this.rescueAct = this.getRescueCaption(startTime).act;
    this.lastStoryCaptionKey = '';
    this.rescueSeatYaw = 0;
    this.rescueSeatPitch = 0;
    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    if (document.pointerLockElement) document.exitPointerLock?.();

    // Reset Starbase launch tower & Starship stack
    this.starbaseTowerRig.chopstickL.rotation.y = 0;
    this.starbaseTowerRig.chopstickR.rotation.y = 0;
    this.starbaseTowerRig.qdArm.rotation.y = 0;

    this.starshipStackRig.group.position.set(0, 3.6, 0);
    this.starshipStackRig.group.rotation.set(0, 0, 0);
    this.starshipStackRig.ship.position.y = 23.6;
    if (this.starshipStackRig.booster) this.starshipStackRig.booster.visible = true;
    if (this.starshipStackRig.orbitalTank) this.starshipStackRig.orbitalTank.visible = false;
    this.starshipStackRig.raptorPlumes.forEach((p) => (p.visible = false));
    this.starshipStackRig.boosterPlumes.forEach((p) => (p.visible = false));
    this.starshipStackRig.reentryPlasma.visible = false;
    this.starshipStackRig.thrusterLight.intensity = 0;
    this.starshipStackRig.landingLegs.forEach((leg) => leg.scale.setScalar(0.01));

    // Reset Europa Lander
    this.europaRescueLzGroup.visible = false;
    this.starshipEuropaRig.group.visible = false;
    this.starshipEuropaRig.boardingRamp.rotation.x = 0;
    this.starshipEuropaRig.raptorPlumes.forEach((p) => (p.visible = false));
    this.starshipEuropaRig.landingLegs.forEach((leg) => leg.scale.setScalar(0.01));
    this.starshipEuropaRig.reentryPlasma.visible = false;
    this.starshipEuropaRig.thrusterLight.intensity = 0;

    // Restore squadmates at Europa combat positions ready to witness Rescue Starship arrival
    this.deploySquadForPlanet('europa');

    this.audio.playRadioChirp();
    this.emitHud();
  }

  private finishRescueToVictory(): void {
    this.audio.stopRocketRumble();
    this.phase = 'victory';
    this.markChapterCompleted(1);
    this.weaponAnchor.visible = false;
    this.europaRescueLzGroup.visible = false;
    this.starshipEuropaRig.group.visible = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.emitHud();
  }

  private beginShuttleTasksPhase(): void {
    this.chapter = 1;
    this.audio.stopRocketRumble();
    this.phase = 'shuttle_tasks';
    this.tasksCompleteHoldTimer = 0;
    this.setSceneVisibility('cabin');
    this.setCabinCrewPose(false);
    this.reparentRemoteActors('cabin');
    this.scene.background = new THREE.Color(0x060b16);
    this.scene.fog = new THREE.FogExp2(0x060b16, 0.008);
    this.weaponAnchor.visible = false;

    this.playerPos.set(0, 1.68, 1.55);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0; // Facing forward toward cockpit Holo-Nav station
    this.pitch = -0.04;
    this.onGround = true;

    this.pushRadio('Joe', 'We’re in Earth-Jupiter transit! Complete all 4 Shuttle tasks before Europa entry!', '#38BDF8');
    this.requestPointerLock();
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public toggleBgm(): void {
    this.audio.unlock();
    this.audio.setBgmEnabled(!this.audio.isBgmEnabled());
    this.emitHud();
  }

  public toggleVoice(): void {
    this.audio.unlock();
    this.audio.setVoiceEnabled(!this.audio.isVoiceEnabled());
    this.emitHud();
  }

  public useHealingItem(kind: HealingItemId): boolean {
    this.audio.unlock();
    if (!this.isCombatPhase() || this.health <= 0) return false;

    if (kind === 'medkit') {
      if (this.medkits <= 0 || this.health >= this.maxHealth) return false;
      this.medkits -= 1;
      const hpDelta = Math.min(45, this.maxHealth - this.health);
      this.health = Math.min(this.maxHealth, this.health + hpDelta);
      this.healFlash = 0.78;
      this.audio.playHeal('medkit');
      if (this.mpEnabled) {
        this.mpClient.sendHeal(hpDelta, 0);
      }
      this.emitHud();
      return true;
    }

    if (this.shieldCells <= 0 || this.shield >= this.maxShield) return false;
    this.shieldCells -= 1;
    const shieldDelta = Math.min(35, this.maxShield - this.shield);
    this.shield = Math.min(this.maxShield, this.shield + shieldDelta);
    this.healFlash = 0.68;
    this.audio.playHeal('shield_cell');
    if (this.mpEnabled) {
      this.mpClient.sendHeal(0, shieldDelta);
    }
    this.emitHud();
    return true;
  }

  public pauseAimForChat(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  private appendChatMessage(msg: ChatMessage): void {
    if (this.chatMessages.some((m) => m.id === msg.id)) return;
    this.chatMessages.push(msg);
    if (this.chatMessages.length > 50) {
      this.chatMessages.shift();
    }
  }

  public sendChatMessage(rawText: string, target: ChatTarget = 'all'): void {
    this.audio.unlock();
    const text = rawText.trim().replace(/\s+/g, ' ').slice(0, 240);
    if (!text) return;

    const mySuit = CREW_MANIFEST.find((m) => m.id === this.mpPlayerSuit);
    const localMsg: ChatMessage = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: this.mpClient.playerId || 'local_player',
      senderName: this.mpEnabled ? this.mpPlayerName : 'You',
      senderRole: mySuit?.name || 'Commander',
      accentColor: mySuit?.accent || '#38BDF8',
      text,
      target,
      isNpc: false,
      timestamp: Date.now(),
    };

    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.sendChat(text);
    } else {
      this.appendChatMessage(localMsg);
      this.emitHud();
    }

    // Interactive offline/crewmates respond when offline OR explicitly targeted in chat
    const lower = text.toLowerCase();
    const mentionsCrew = /\b(caseoh|case|joe|darrin|kreek|kreekcraft|algo)\b/.test(lower);
    const shouldNpcReply = !this.mpEnabled || target !== 'all' || mentionsCrew || this.mpRoomState?.players.length === 1;

    if (shouldNpcReply) {
      const reply = generateCrewReply(text, target, {
        phase: this.phase,
        playerName: this.mpPlayerName,
        wave: this.wave,
        enemiesRemaining: this.mpEnabled
          ? this.remoteEnemiesRemaining
          : this.keis.filter((k) => !k.dead).length + this.spawnQueue.length,
        health: this.health,
        shield: this.shield,
        kills: this.kills,
        shuttleTasks: this.shuttleTasks,
        nearbyCrewmate: this.nearbyCrewmate?.id ?? null,
        stances: { ...this.squadStances },
      });

      const tid = window.setTimeout(() => {
        if (this.disposed) return;
        const member = CREW_MANIFEST.find((m) => m.id === reply.responderId);
        if (!member) return;

        if (reply.stanceUpdate) {
          if (reply.applyToAll) {
            for (const m of CREW_MANIFEST) {
              this.squadStances[m.id] = reply.stanceUpdate;
            }
          } else {
            this.squadStances[reply.responderId] = reply.stanceUpdate;
          }
        }

        this.crewTalkTimers.set(reply.responderId, 2.5);
        this.appendChatMessage({
          id: `npc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          senderId: member.id,
          senderName: member.name,
          senderRole: member.role,
          accentColor: member.accent,
          text: reply.text,
          target: 'all',
          isNpc: true,
          timestamp: Date.now(),
        });
        this.radioCallout = { speaker: member.name, text: reply.text, color: member.accent };
        this.radioTimer = 4.6;
        this.audio.speakCharacterLine(member.id, reply.text, true);
        this.emitHud();
      }, 260);
      this.replyTimeouts.push(tid);
    }
  }

  public interactWithNearbyCrewmate(): void {
    if (!this.nearbyCrewmate) return;
    this.sendChatMessage(`Hey ${this.nearbyCrewmate.name}, status report!`, this.nearbyCrewmate.id);
  }

  public issueSquadCommand(cmd: SquadStance, target: ChatTarget = 'all'): void {
    const phrase =
      cmd === 'follow' ? 'Squad, follow me!' : cmd === 'hold' ? 'Hold this position!' : 'Attack! Push forward!';
    this.sendChatMessage(phrase, target);
  }

  public switchWeapon(wId: WeaponId): void {
    if (!this.isCombatPhase() || this.activeWeapon === wId) return;
    if (wId === 'melee' && this.isSpaceCombatPhase()) return;
    this.activeWeapon = wId;
    this.reloading = false;
    this.reloadTimer = 0;
    this.weaponInspectTimer = 0;
    this.weaponEquipAnim = 1.0;
    (['rifle', 'shotgun', 'railgun', 'melee'] as WeaponId[]).forEach((id) => {
      if (this.weaponRigs[id]) {
        this.weaponRigs[id].group.visible = id === wId;
      }
    });
    const style = this.getSlotSpec(wId).modelStyle;
    if (style === 'melee' || style === 'deagle' || style === 'pistol') {
      this.audio.playInspect();
    } else {
      this.audio.playReload();
    }
    this.emitHud();
  }

  public triggerReload(): void {
    if (!this.isCombatPhase() || this.reloading || this.activeWeapon === 'melee') return;
    const spec = this.getSlotSpec(this.activeWeapon);
    const state = this.ammo[this.activeWeapon];
    if (state.mag >= spec.magSize || state.reserve <= 0) return;
    this.weaponInspectTimer = 0;
    this.reloading = true;
    this.reloadTimer = spec.reloadTime;
    this.audio.playReload();
    this.emitHud();
  }

  public requestPointerLock(): void {
    if (
      (!this.isCombatPhase() && !this.isTaskPhase() && this.phase !== 'ch6_hack_gate') ||
      this.ch6Hack.modalOpen ||
      this.touchControlsEnabled
    ) {
      return;
    }
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // Fallback drag/aim still works if Pointer Lock is restricted
    }
  }

  public toggleTouchControls(): void {
    this.touchControlsEnabled = !this.touchControlsEnabled;
    if (this.touchControlsEnabled && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    if (!this.touchControlsEnabled) {
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.touchFiring = false;
    }
    if (this.mpEnabled && this.mpRoomState) {
      this.mpClient.sendProfile(this.mpPlayerName, this.mpPlayerSuit, true, this.getLocalDeviceType());
    }
    this.emitHud();
  }

  private loadInitialScreenZoomMode(): ScreenZoomMode {
    try {
      const saved = localStorage.getItem(this.screenZoomStorageKey);
      if (saved === 'normal' || saved === 'wide' || saved === 'ultra') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'normal';
  }

  private getDesiredFov(aspect: number): number {
    const base = aspect < 1 ? 82 : 74;
    const bonus = this.screenZoomMode === 'wide' ? 12 : this.screenZoomMode === 'ultra' ? 24 : 0;
    return THREE.MathUtils.clamp(base + bonus + this.dynamicFovOffset, 52, 114);
  }

  public cycleScreenAdjust(): void {
    const nextOrder: Record<ScreenZoomMode, ScreenZoomMode> = {
      normal: 'wide',
      wide: 'ultra',
      ultra: 'normal',
    };
    this.screenZoomMode = nextOrder[this.screenZoomMode];
    try {
      localStorage.setItem(this.screenZoomStorageKey, this.screenZoomMode);
    } catch {
      // Ignore storage errors
    }
    try {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {
      // Ignore scroll reset errors
    }
    this.onResize();
    const label =
      this.screenZoomMode === 'wide'
        ? 'Screen Fit: Wide View (Zoomed Out)'
        : this.screenZoomMode === 'ultra'
          ? 'Screen Fit: Ultra Wide View'
          : 'Screen Fit: Standard Reset';
    this.radioCallout = {
      speaker: 'HUD Display',
      text: label,
      color: '#38BDF8',
    };
    this.radioTimer = 2.2;
    this.emitHud();
  }

  public setTouchMove(x: number, y: number): void {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addTouchLook(dx: number, dy: number): void {
    const inFlyingCar = this.phase === 'ch4_story' && this.ch4StoryAct === 'ch4_flying_car';
    const inStarshipSeat =
      this.phase === 'rescue' && (this.rescueAct === 'starship_cabin' || (this.rescueAct === 'earth_return' && this.storyTime < 24.3));
    if (inStarshipSeat || inFlyingCar) {
      if (inFlyingCar) {
        this.carSeatYaw = THREE.MathUtils.clamp(this.carSeatYaw - dx * 0.0042, -0.95, 0.95);
        this.carSeatPitch = THREE.MathUtils.clamp(this.carSeatPitch - dy * 0.0038, -0.42, 0.42);
      } else {
        this.rescueSeatYaw = THREE.MathUtils.clamp(this.rescueSeatYaw - dx * 0.0042, -0.78, 0.78);
        this.rescueSeatPitch = THREE.MathUtils.clamp(this.rescueSeatPitch - dy * 0.0038, -0.38, 0.38);
      }
      return;
    }
    if (!this.isCombatPhase() && !this.isTaskPhase() && this.phase !== 'ch6_hack_gate') return;
    this.yaw -= dx * 0.0046;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0042, -1.35, 1.35);
    this.rawLookDx = THREE.MathUtils.clamp(this.rawLookDx + dx * 0.8, -42, 42);
    this.rawLookDy = THREE.MathUtils.clamp(this.rawLookDy + dy * 0.8, -42, 42);
  }

  public setTouchFiring(firing: boolean): void {
    this.audio.unlock();
    this.touchFiring = firing;
    if (firing && this.isCombatPhase()) {
      this.firePlayerWeapon();
    }
  }

  public triggerTouchJump(): void {
    this.audio.unlock();
    if (this.isCombatPhase() && this.onGround) {
      this.playerVel.y = 8.4;
      this.onGround = false;
    }
  }

  private resetPlayerStats(): void {
    const armor = getArmorById(this.shop.equippedArmorId);
    this.maxHealth = 100 + armor.bonusHealth;
    this.maxShield = 50 + armor.bonusShield;
    this.health = this.maxHealth;
    this.shield = this.maxShield;
    this.timeSinceHurt = 99;
    this.medkits = 1;
    this.shieldCells = 1;
    this.healFlash = 0;
    this.activeWeapon = 'rifle';
    const rifleSpec = this.getSlotSpec('rifle');
    const shotgunSpec = this.getSlotSpec('shotgun');
    const railgunSpec = this.getSlotSpec('railgun');
    this.ammo = {
      rifle: { mag: rifleSpec.magSize, reserve: Math.min(rifleSpec.maxReserve, rifleSpec.magSize * 5) },
      shotgun: { mag: shotgunSpec.magSize, reserve: Math.min(shotgunSpec.maxReserve, shotgunSpec.magSize * 4) },
      railgun: { mag: railgunSpec.magSize, reserve: Math.min(railgunSpec.maxReserve, railgunSpec.magSize * 4) },
      melee: { mag: 1, reserve: 0 },
    };
    (['rifle', 'shotgun', 'railgun', 'melee'] as WeaponId[]).forEach((id) => {
      if (this.weaponRigs[id]) {
        this.weaponRigs[id].group.visible = id === 'rifle';
      }
    });
    this.reloading = false;
    this.reloadTimer = 0;
    this.weaponInspectTimer = 0;
    this.meleeSwingTimer = 0;
    this.weaponEquipAnim = 1.0;
    this.wave = 1;
    this.totalWaves = this.chapter === 4 ? 2 : 3;
    this.endlessMode = false;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.score = 0;
    this.hitMarkerTimer = 0;
    this.killMarkerTimer = 0;
    this.damageFlash = 0;
    this.radioCallout = null;
    this.nearbyCrewmate = null;
    this.squadStances = {
      caseoh: 'hold',
      joe: 'hold',
      darrin: 'hold',
      kreekcraft: 'hold',
      oalgo: 'hold',
    };
    this.squadCombatAnchors.forEach((anchor, id) => {
      this.squadPositions.set(id, anchor.clone());
    });
    if (!this.mpEnabled) {
      this.chatMessages = [
        {
          id: 'welcome_joe',
          senderId: 'joe',
          senderName: 'Joe',
          senderRole: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Squad comms open! Walk up to any crewmate or chat with us anytime — we hear you loud and clear.',
          target: 'all',
          isNpc: true,
          timestamp: Date.now(),
        },
      ];
    }
  }

  private beginCombatGameplay(): void {
    this.clearCombatEntities();
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));

    if (this.chapter === 5) {
      this.beginCh5Part3SpaceCombat();
      return;
    }

    if (this.chapter === 3) {
      this.beginCh3SpaceCombat();
      return;
    }

    this.cockpitRig.group.visible = false;
    this.phase =
      this.chapter === 4
        ? 'ch4_planet_combat'
        : this.chapter === 2
          ? 'ch2_combat'
          : 'playing';
    this.deploySquadForPlanet(
      this.chapter === 4 ? 'andromeda' : this.chapter === 2 ? 'mars' : 'europa',
    );

    if (this.chapter === 4) {
      this.setSceneVisibility('ch4_andromeda');
      this.reparentRemoteActors('andromeda');
      this.scene.background = new THREE.Color(0x091e32);
      this.scene.fog = new THREE.FogExp2(0x0d2b42, 0.0042);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.62;
      this.ch4SampleNodes.forEach((n) => {
        const st = this.ch4Samples.find((s) => s.id === n.id);
        n.group.visible = !st?.collected;
      });
      this.pushRadio(
        'Darrin',
        'Andromeda surface reached! Fight off the ice-world Keis and collect all 5 exoplanet samples!',
        '#34D399',
      );
    } else if (this.chapter === 2) {
      this.setSceneVisibility('mars_surface');
      this.reparentRemoteActors('mars');
      this.scene.background = new THREE.Color(0x5c1f0e);
      this.scene.fog = new THREE.FogExp2(0x7c2d12, 0.0052);
      this.hemiLight.intensity = 0.68;
      this.keyLight.color.setHex(0xffedd5);
      this.keyLight.intensity = 1.65;

      const padY = marsGroundHeightAt(18, -12);
      this.starshipMarsRig.group.position.set(18, padY + 1.85, -12);
      this.starshipMarsRig.group.rotation.set(0, -0.65, 0);
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
      this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipMarsRig.thrusterLight.intensity = 0;
      this.starshipMarsRig.boardingRamp.rotation.x = Math.PI * 0.55;
    } else {
      this.europaRescueLzGroup.visible = false;
      this.starshipEuropaRig.group.visible = false;
      this.setSceneVisibility('europa');
      this.reparentRemoteActors('europa');
      this.scene.background = new THREE.Color(0x060b16);
      this.scene.fog = new THREE.FogExp2(0x0b1628, 0.0065);
      this.hemiLight.intensity = 0.52;
      this.keyLight.color.setHex(0xffdfb8);
      this.keyLight.intensity = 1.35;

      // Reset crashed Space Shuttle wreckage behind crew
      const padY = groundHeightAt(0, -16);
      this.rocketEuropaRig.group.rotation.order = 'YXZ';
      this.rocketEuropaRig.group.rotation.set(-Math.PI * 0.53, Math.PI + 0.28, 0.22);
      this.rocketEuropaRig.group.position.set(0, padY + 1.9, -16);
      this.rocketEuropaRig.thrusterPlumes.forEach((p) => (p.visible = false));
      this.rocketEuropaRig.thrusterLight.intensity = 0;
      this.rocketEuropaRig.rampDoor.rotation.x = Math.PI * 0.42;
      this.rocketEuropaRig.rampDoor.position.set(0, 11.2, 2.55);
    }

    // Position player in front of squad facing plains (+Z)
    this.playerPos.set(0, this.getGroundY(0, 2) + 1.75, 2);
    this.playerVel.set(0, 0, 0);
    this.yaw = Math.PI; // Facing +Z toward incoming Keis!
    this.pitch = 0.02;
    this.onGround = true;

    this.weaponEquipAnim = 1.0;
    this.weaponAnchor.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.startWave(1);
    }
    this.requestPointerLock();
    this.emitHud();
  }

  private beginCh3SpaceCombat(): void {
    this.phase = 'ch3_combat';
    this.totalWaves = 3;
    this.audio.stopRocketRumble();
    this.spaceEarthBackdrop.visible = true;
    this.spaceAndromedaBackdrop.visible = false;
    if (this.spaceKeiPortalRing) {
      (this.spaceKeiPortalRing.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
    }
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    this.setSceneVisibility('space_combat');
    this.reparentRemoteActors('space_combat');

    this.scene.background = new THREE.Color(0x02040a);
    this.scene.fog = new THREE.FogExp2(0x02040a, 0.0011);
    this.hemiLight.intensity = 0.62;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.55;

    this.ch3OrbitStarshipRig.group.visible = false;
    this.playerStoryFighter.group.visible = false;

    const wingAnchors: Record<SquadMemberId, [number, number, number]> = {
      caseoh: [-14, 9, 10],
      joe: [14, 9, 10],
      darrin: [-22, 16, -2],
      kreekcraft: [22, 16, -2],
      oalgo: [0, 21, 12],
    };
    for (const member of CREW_MANIFEST) {
      const f = this.squadFighters.get(member.id);
      if (!f) continue;
      const [wx, wy, wz] = wingAnchors[member.id];
      f.group.visible = true;
      f.group.position.set(wx, wy, wz);
      f.group.rotation.set(0, Math.PI, 0);
      f.muzzleFlash.visible = false;
      this.squadFighterPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
      this.squadPositions.set(member.id, new THREE.Vector3(wx, wy, wz));
    }

    // Pilot inside cockpit at (0, 12, 26) facing -Z toward Kei Earth-Invasion Fleet
    this.playerPos.set(0, 12, 26);
    this.playerVel.set(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0.04;
    this.onGround = false;

    this.weaponAnchor.visible = false;
    this.cockpitRig.group.visible = true;
    this.spawnSupplyCrates();
    if (!this.mpEnabled) {
      this.startWave(1);
    }
    this.requestPointerLock();
    this.emitHud();
  }

  private beginDuelCombat(mode: DuelMode, state?: ServerRoomPayload): void {
    this.clearCombatEntities();
    this.resetPlayerStats();
    this.audio.stopRocketRumble();

    this.duelMode = mode;
    this.duelTargetKills = state?.duelTargetKills || 5;
    this.duelWinnerId = null;
    this.duelWinnerName = null;
    this.duelRespawnLeft = 0;
    this.duelKillFeed = [];
    this.phase = mode === 'space' ? 'duel_space' : 'duel_gun';

    // Hide campaign NPC wingmen & cruisers during PvP Duels
    for (const rig of this.squadActors.values()) rig.group.visible = false;
    for (const f of this.squadFighters.values()) f.group.visible = false;
    this.marsReturnFighters.forEach((f) => (f.group.visible = false));
    this.earthHelpFighters.forEach((f) => (f.group.visible = false));
    this.ch3OrbitStarshipRig.group.visible = false;
    this.playerStoryFighter.group.visible = false;

    const myId = this.mpClient.playerId;
    const me = state?.players.find((p) => p.id === myId);
    this.duelSpawnShieldLeft = me?.spawnProtectTimer ?? 2.0;

    if (mode === 'space') {
      this.spaceEarthBackdrop.visible = true;
      this.spaceAndromedaBackdrop.visible = false;
      if (this.spaceKeiPortalRing) {
        (this.spaceKeiPortalRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      }
      this.setSceneVisibility('space_combat');
      this.reparentRemoteActors('space_combat');

      this.scene.background = new THREE.Color(0x020612);
      this.scene.fog = new THREE.FogExp2(0x020612, 0.0011);
      this.hemiLight.intensity = 0.68;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.62;

      if (this.activeWeapon === 'melee') {
        this.activeWeapon = 'rifle';
      }
      this.weaponAnchor.visible = false;
      this.cockpitRig.group.visible = true;
      this.playerPos.set(me?.x ?? 0, me?.y ?? 12, me?.z ?? 38);
      this.yaw = me?.yaw ?? 0;
      this.pitch = me?.pitch ?? 0;
      this.onGround = false;
    } else {
      this.cockpitRig.group.visible = false;
      this.setSceneVisibility('duel_arena');
      this.reparentRemoteActors('duel_gun');

      this.scene.background = new THREE.Color(0x050c1a);
      this.scene.fog = new THREE.FogExp2(0x071226, 0.0048);
      this.hemiLight.intensity = 0.78;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.58;

      this.weaponEquipAnim = 1.0;
      this.weaponAnchor.visible = true;
      this.playerPos.set(me?.x ?? 0, me?.y ?? 1.75, me?.z ?? 28);
      this.yaw = me?.yaw ?? 0;
      this.pitch = me?.pitch ?? 0;
      this.onGround = true;
    }

    this.playerVel.set(0, 0, 0);
    this.waveBanner =
      mode === 'space'
        ? `Spaceship Dogfight Duel · First to ${this.duelTargetKills} Kills`
        : `Gun Fighting Duel · First to ${this.duelTargetKills} Kills`;
    this.waveBannerTimer = 3.2;
    this.spawnSupplyCrates();
    this.requestPointerLock();
    this.emitHud();
  }

  private spawnSupplyCrates(): void {
    const inSpace = this.isSpaceCombatPhase();
    const spots: Array<[number, number, number, PickupKind]> =
      inSpace
        ? [
            [-14, 12, 6, 'ammo'],
            [14, 12, 6, 'medkit'],
            [-22, 16, -10, 'ammo'],
            [22, 16, -10, 'medkit'],
            [-10, 9, -4, 'shield_cell'],
            [10, 15, -4, 'stim'],
          ]
        : this.phase === 'ch6_corridor_combat'
          ? [
              [-4.2, 0, 15, 'ammo'],
              [4.2, 0, 15, 'medkit'],
              [-8.5, 0, 6, 'ammo'],
              [8.5, 0, 6, 'medkit'],
              [-5.0, 0, -4, 'shield_cell'],
              [5.0, 0, -4, 'stim'],
            ]
          : this.phase === 'ch6_lab_combat'
            ? [
                [-14, 0, 20, 'ammo'],
                [14, 0, 20, 'medkit'],
                [-14, 0, 0, 'ammo'],
                [14, 0, 0, 'medkit'],
                [-14, 0, -18, 'shield_cell'],
                [14, 0, -18, 'stim'],
              ]
            : [
                [-4.2, 0, -2.5, 'ammo'],
                [4.2, 0, -2.5, 'medkit'],
                [-15, 0, 16, 'ammo'],
                [15, 0, 16, 'medkit'],
                [-8.5, 0, 10.5, 'shield_cell'],
                [9.0, 0, 9.5, 'stim'],
              ];
    const targetGroup = this.activeCombatGroup;
    for (const [cx, cySpace, cz, kind] of spots) {
      const group = createCratePickup(kind, this.textures);
      group.position.set(cx, inSpace ? cySpace : this.getGroundY(cx, cz), cz);
      targetGroup.add(group);
      this.pickups.push({ group, kind, life: 999 });
    }
  }

  private replenishWavePickups(): void {
    if (this.pickups.length >= 4) return;
    const inSpace = this.isSpaceCombatPhase();
    const spots: Array<[number, number, number, PickupKind]> =
      inSpace
        ? [
            [14, 12, 6, 'medkit'],
            [-10, 9, -4, 'shield_cell'],
            [10, 15, -4, 'stim'],
            [-14, 12, 6, 'ammo'],
          ]
        : this.phase === 'ch6_corridor_combat'
          ? [
              [4.2, 0, 15, 'medkit'],
              [-5.0, 0, -4, 'shield_cell'],
              [5.0, 0, -4, 'stim'],
              [-8.5, 0, 6, 'ammo'],
            ]
          : this.phase === 'ch6_lab_combat'
            ? [
                [14, 0, 20, 'medkit'],
                [-14, 0, -18, 'shield_cell'],
                [14, 0, -18, 'stim'],
                [-14, 0, 0, 'ammo'],
              ]
            : [
                [4.2, 0, -2.5, 'medkit'],
                [-8.5, 0, 10.5, 'shield_cell'],
                [9.0, 0, 9.5, 'stim'],
                [-15, 0, 16, 'ammo'],
              ];
    const targetGroup = this.activeCombatGroup;
    for (const [cx, cySpace, cz, kind] of spots) {
      const tooClose = this.pickups.some(
        (pk) => Math.hypot(pk.group.position.x - cx, pk.group.position.z - cz) < 2.2,
      );
      if (tooClose) continue;
      const group = createCratePickup(kind, this.textures);
      group.position.set(cx, inSpace ? cySpace : this.getGroundY(cx, cz), cz);
      targetGroup.add(group);
      this.pickups.push({ group, kind, life: 90 });
    }
  }

  private dropCombatPickup(x: number, y: number, z: number, guaranteed = false): void {
    if (!guaranteed && Math.random() >= 0.44) return;
    const roll = Math.random();
    let kind: PickupKind = 'ammo';
    if (this.health < 72 && roll < 0.62) {
      kind = roll < 0.36 ? 'medkit' : 'stim';
    } else if (this.shield < 32 && roll < 0.62) {
      kind = 'shield_cell';
    } else if (roll < 0.28) {
      kind = 'medkit';
    } else if (roll < 0.48) {
      kind = 'shield_cell';
    } else if (roll < 0.65) {
      kind = 'stim';
    }
    const crate = createCratePickup(kind, this.textures);
    crate.position.set(x, y, z);
    this.activeCombatGroup.add(crate);
    this.pickups.push({ group: crate, kind, life: 30 });
  }

  private startWave(waveNum: number): void {
    if (waveNum > 1) {
      this.replenishWavePickups();
    }
    this.spawnQueue = [];
    if (this.phase === 'ch6_corridor_combat') {
      if (waveNum === 1) {
        for (let i = 0; i < 6; i++) this.spawnQueue.push('grey_soldier');
      } else {
        for (let i = 0; i < 4; i++) this.spawnQueue.push('grey_soldier');
        this.spawnQueue.push('grey_commander');
      }
    } else if (this.phase === 'ch6_lab_combat') {
      if (waveNum === 1) {
        for (let i = 0; i < 6; i++) this.spawnQueue.push('grey_soldier');
      } else if (waveNum === 2) {
        for (let i = 0; i < 6; i++) this.spawnQueue.push('grey_soldier');
        this.spawnQueue.push('grey_commander');
      } else {
        const extra = Math.max(0, waveNum - 3);
        for (let i = 0; i < 6 + extra * 2; i++) this.spawnQueue.push('grey_soldier');
        this.spawnQueue.push('grey_commander');
        this.spawnQueue.push('grey_commander');
      }
    } else if (this.phase === 'ch5_p3_combat') {
      if (waveNum === 1) {
        for (let i = 0; i < 8; i++) this.spawnQueue.push('ufo_small');
      } else if (waveNum === 2) {
        for (let i = 0; i < 6; i++) this.spawnQueue.push('ufo_medium');
        for (let i = 0; i < 4; i++) this.spawnQueue.push('ufo_small');
      } else if (waveNum === 3) {
        for (let i = 0; i < 4; i++) this.spawnQueue.push('ufo_big');
        for (let i = 0; i < 3; i++) this.spawnQueue.push('ufo_medium');
      } else if (waveNum === 4) {
        for (let i = 0; i < 3; i++) this.spawnQueue.push('ufo_giant');
        for (let i = 0; i < 2; i++) this.spawnQueue.push('ufo_big');
      } else {
        const extra = Math.max(0, waveNum - 5);
        for (let i = 0; i < 4 + extra; i++) this.spawnQueue.push('ufo_small');
        for (let i = 0; i < 2 + extra; i++) this.spawnQueue.push('ufo_giant');
        this.spawnQueue.push('alien_mothership');
      }
    } else if (this.phase === 'ch4_p2_combat') {
      if (waveNum === 1) {
        for (let i = 0; i < 7; i++) this.spawnQueue.push('ufo_small');
      } else if (waveNum === 2) {
        for (let i = 0; i < 5; i++) this.spawnQueue.push('ufo_medium');
        for (let i = 0; i < 3; i++) this.spawnQueue.push('ufo_small');
      } else {
        const extra = Math.max(0, waveNum - 3);
        for (let i = 0; i < 4 + extra; i++) this.spawnQueue.push('ufo_small');
        for (let i = 0; i < 2 + extra; i++) this.spawnQueue.push('ufo_medium');
        this.spawnQueue.push('ufo_big');
      }
    } else if (this.chapter === 3) {
      if (waveNum === 1) {
        for (let i = 0; i < 6; i++) this.spawnQueue.push('ship_small');
      } else if (waveNum === 2) {
        for (let i = 0; i < 5; i++) this.spawnQueue.push('ship_medium');
        for (let i = 0; i < 3; i++) this.spawnQueue.push('ship_small');
      } else {
        const extra = Math.max(0, waveNum - 3);
        for (let i = 0; i < 4 + extra; i++) this.spawnQueue.push('ship_small');
        for (let i = 0; i < extra * 2; i++) this.spawnQueue.push('ship_medium');
        this.spawnQueue.push('ship_mothership');
      }
    } else if (this.chapter === 4) {
      const stalkers = waveNum === 1 ? 6 : 7;
      const spitters = waveNum === 1 ? 2 : 4;
      for (let i = 0; i < stalkers; i++) this.spawnQueue.push('stalker');
      for (let i = 0; i < spitters; i++) this.spawnQueue.push('spitter');
      if (waveNum >= 2) {
        this.spawnQueue.push('overlord');
      }
    } else {
      const stalkers = 5 + waveNum * 3;
      const spitters = waveNum >= 2 ? 2 + waveNum : 0;

      for (let i = 0; i < stalkers; i++) this.spawnQueue.push('stalker');
      for (let i = 0; i < spitters; i++) this.spawnQueue.push('spitter');
      if (waveNum >= 3) {
        this.spawnQueue.push('overlord');
      }
    }

    // Shuffle non-boss entries
    for (let i = this.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = this.spawnQueue[i];
      this.spawnQueue[i] = this.spawnQueue[j];
      this.spawnQueue[j] = tmp;
    }

    this.spawnTimer = 0.4;
    if (this.phase === 'ch6_corridor_combat') {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Armed Grey Bunker Guards'
          : 'BOSS WAVE · Large Grey Heavy-Gun Commander';
    } else if (this.phase === 'ch6_lab_combat') {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Giant Lab Defense Force (Destroy All 12 Targets!)'
          : waveNum === 2
            ? 'Wave 2 · Heavy Grey Squad & Lab Commander'
            : waveNum === 3
              ? 'FINAL LAB WAVE · Twin Grey Commanders + Destroy Remaining Lab!'
              : `Wave ${waveNum} · Endless AARON Bunker Swarm`;
    } else if (this.phase === 'ch5_p3_combat') {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Small Alien UFOs'
          : waveNum === 2
            ? 'Wave 2 · Normal Alien UFOs'
            : waveNum === 3
              ? 'Wave 3 · Big Alien UFOs'
              : waveNum === 4
                ? 'Wave 4 · Giant Dreadnought UFOs'
                : waveNum === 5
                  ? 'FINAL BOSS · Alien Planet-Cracker Mothership'
                  : `Wave ${waveNum} · Endless Alien Armada`;
    } else if (this.phase === 'ch4_p2_combat') {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Small Grey Scout UFOs'
          : waveNum === 2
            ? 'Wave 2 · Normal Grey Tactical UFOs'
            : waveNum === 3
              ? 'Wave 3 · Big Grey War Flagship UFOs'
              : `Wave ${waveNum} · Endless Grey UFO Armada`;
    } else if (this.chapter === 4) {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Andromeda Cryo-Forest Keis'
          : waveNum === 2
            ? 'Wave 2 · Glacial Swarm & Ice Overlord'
            : `Wave ${waveNum} · Endless Andromeda Patrol`;
    } else if (this.chapter === 3) {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Small Kei Interceptor Squadron'
          : waveNum === 2
            ? 'Wave 2 · Medium Kei Gunship Fleet'
            : waveNum === 3
              ? 'Wave 3 · Boss Kei Dreadnought Mothership'
              : `Wave ${waveNum} · Endless Orbital Patrol`;
    } else if (this.chapter === 2) {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · Mars Perimeter Breach'
          : waveNum === 2
            ? 'Wave 2 · Ares Canyon Swarm'
            : waveNum === 3
              ? 'Wave 3 · The Martian Overlord'
              : `Wave ${waveNum} · Endless Red Storm`;
    } else {
      this.waveBanner =
        waveNum === 1
          ? 'Wave 1 · First Contact'
          : waveNum === 2
            ? 'Wave 2 · Keis Breach'
            : waveNum === 3
              ? 'Wave 3 · The 2011 Overlord'
              : `Wave ${waveNum} · Endless Anomaly`;
    }
    this.waveBannerTimer = 3.2;

    if (this.phase === 'ch5_p3_combat') {
      if (waveNum === 2) {
        this.pushRadio(
          'KreekCraft',
          'Wave 2 incoming! Normal Alien UFOs swarming Earth orbit—human cruisers covering our flanks!',
          '#EF4444',
        );
      } else if (waveNum === 3) {
        this.pushRadio(
          'Darrin',
          'Wave 3! Squadron of Big Alien UFOs warping out—focus fire with our Earth cruisers!',
          '#10B981',
        );
      } else if (waveNum === 4) {
        this.pushRadio(
          'O Algo',
          'WAVE 4! GIANT ALIEN UFOs INBOUND!! Massive dreadnought hulls blocking the stars!',
          '#F59E0B',
        );
      } else if (waveNum === 5) {
        this.pushRadio(
          'CaseOh',
          'THE FINAL BOSS ALIEN MOTHERSHIP IS HERE!! LIGHT UP THAT PLANET-CRACKER WHILE EARTH CHARGES THE LASER CANNON!!',
          '#F97316',
        );
      }
    } else if (waveNum === 2) {
      this.pushRadio(
        'Joe',
        this.phase === 'ch4_p2_combat'
          ? 'Normal tactical Grey UFOs warping in with twin emerald plasma cannons! Stay agile!'
          : this.chapter === 4
            ? 'Glacial Kei Spitters & Ice Overlord defending the remaining samples! Clear them out!'
            : this.chapter === 3
              ? 'Heavy Medium Kei Cruisers warping in ahead of Earth! Focus dual cannons!'
              : this.chapter === 2
                ? 'Ranged Kei Spitters flanking the Martian dunes! Keep moving!'
                : 'Ranged Kei Spitters emerging on the ridge! Keep moving!',
        '#38BDF8',
      );
    } else if (waveNum === 3) {
      this.pushRadio(
        'CaseOh',
        this.phase === 'ch4_p2_combat'
          ? 'GIANT GREY FLAGSHIP UFO INCOMING ABOVE ANDROMEDA!! EVERYTHING WE HAVE!!'
          : this.chapter === 4
            ? 'MASSIVE ANDROMEDA OVERLORD BREACHING THE GLACIER!! LIGHT IT UP!!'
            : this.chapter === 3
              ? 'BOSS KEI MOTHERSHIP INBOUND ABOVE EARTH!! LIGHT UP THE DREADNOUGHT!!'
              : this.chapter === 2
                ? 'BRO THAT GIANT KEI IS CHARGING ARES-01 BASE!! LIGHT IT UP!'
                : 'BRO WHAT IS THAT GIANT THING?! LIGHT IT UP!',
        '#F97316',
      );
    }
  }

  private pushRadio(speaker: string, text: string, color: string): void {
    this.radioCallout = { speaker, text, color };
    this.radioTimer = 4.2;
    const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === speaker.toLowerCase());
    if (member) {
      this.crewTalkTimers.set(member.id, 2.2);
      this.audio.speakCharacterLine(member.id, text, false);
    } else {
      this.audio.playRadioChirp();
    }
  }

  private clearCombatEntities(): void {
    for (const grp of [
      this.europaGroup,
      this.marsSurfaceGroup,
      this.spaceCombatGroup,
      this.ch4AndromedaGroup,
      this.ch6CorridorGroup,
      this.ch6LabGroup,
      this.duelArenaGroup,
    ]) {
      for (const k of this.keis) grp.remove(k.rig.group);
      for (const p of this.projectiles) grp.remove(p.mesh);
      for (const t of this.tracers) grp.remove(t.mesh);
      for (const pt of this.particles) grp.remove(pt.mesh);
      for (const pk of this.pickups) grp.remove(pk.group);
      for (const r of this.rifts) grp.remove(r.mesh);
      for (const ew of this.explosionWaves) {
        grp.remove(ew.ring);
        grp.remove(ew.fireball);
      }
    }
    for (const t of this.tracers) (t.mesh.material as THREE.Material).dispose();
    for (const pt of this.particles) (pt.mesh.material as THREE.Material).dispose();
    for (const r of this.rifts) (r.mesh.material as THREE.Material).dispose();
    for (const ew of this.explosionWaves) {
      (ew.ring.material as THREE.Material).dispose();
      (ew.fireball.material as THREE.Material).dispose();
    }
    for (const ex of this.exhaustPuffs) {
      ex.parent.remove(ex.mesh);
      (ex.mesh.material as THREE.Material).dispose();
    }
    this.keis = [];
    this.projectiles = [];
    this.tracers = [];
    this.particles = [];
    this.pickups = [];
    this.rifts = [];
    this.explosionWaves = [];
    this.exhaustPuffs = [];
    this.spawnQueue = [];
  }

  private spawnKei(variant: KeiVariant): void {
    const isSpace = this.isSpaceCombatPhase() || this.isSpaceEnemyVariant(variant);
    let sx: number;
    let sy: number;
    let sz: number;
    if (isSpace) {
      const isBossShip =
        variant === 'ship_mothership' ||
        variant === 'alien_mothership' ||
        (variant === 'ufo_big' && this.phase === 'ch4_p2_combat');
      sx = (Math.random() - 0.5) * (isBossShip ? 20 : 76);
      sy = isBossShip ? 19 : 6 + Math.random() * 24;
      sz = isBossShip ? -58 : -30 - Math.random() * 28;
    } else if (this.phase === 'ch6_corridor_combat') {
      sx = (Math.random() - 0.5) * (variant === 'grey_commander' ? 8 : 17);
      sz = variant === 'grey_commander' ? -11.8 : -11.5 + Math.random() * 6;
      sy = 0;
    } else if (this.phase === 'ch6_lab_combat') {
      sx = (Math.random() - 0.5) * 44;
      sz = -25 + Math.random() * 14;
      sy = 0;
    } else {
      const angle = (Math.random() - 0.5) * Math.PI * 1.15; // Ahead arc (+Z)
      const baseDist = this.chapter === 4 ? 42 : 34;
      const dist = variant === 'overlord' ? (this.chapter === 4 ? 54 : 44) : baseDist + Math.random() * 22;
      sx = Math.sin(angle) * dist;
      sz = Math.cos(angle) * dist + 6;
      sy = this.getGroundY(sx, sz);
    }
    const combatGrp = this.activeCombatGroup;

    // Spawn glowing rift portal using shared ring geometry
    const riftColor =
      variant === 'spitter' || variant === 'grey_soldier'
        ? 0xa855f7
        : variant === 'grey_commander'
          ? 0xe879f9
          : variant === 'ship_small' || variant === 'ufo_small' || variant === 'ufo_medium'
            ? 0x22c55e
            : variant === 'ufo_big'
              ? 0xa855f7
              : variant === 'ufo_giant' || variant === 'alien_mothership'
                ? 0xf43f5e
                : 0xef4444;
    const rift = new THREE.Mesh(
      this.sharedRiftGeo,
      new THREE.MeshBasicMaterial({
        color: riftColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      }),
    );
    const riftScale =
      variant === 'alien_mothership'
        ? 3.4
        : variant === 'ufo_giant'
          ? 2.8
          : variant === 'overlord' || variant === 'grey_commander' || variant === 'ship_mothership' || variant === 'ufo_big'
            ? 2.4
            : variant === 'ship_medium' || variant === 'ufo_medium'
              ? 1.5
              : 1.0;
    rift.scale.setScalar(riftScale);
    rift.position.set(sx, isSpace ? sy : sy + 1.4, sz);
    rift.lookAt(this.playerPos.x, isSpace ? sy : sy + 1.4, this.playerPos.z);
    combatGrp.add(rift);
    this.rifts.push({ mesh: rift, life: 1.3 });

    const rig = createKeiEnemy(variant, this.textures);
    rig.group.position.set(sx, sy, sz);
    const id = this.nextKeiId++;
    rig.hitProxy.userData.keiId = id;
    combatGrp.add(rig.group);

    const hp =
      variant === 'alien_mothership'
        ? 2400
        : variant === 'ufo_giant'
          ? 760
          : variant === 'ship_mothership'
            ? 1450
            : variant === 'grey_commander'
              ? 1150
              : variant === 'grey_soldier'
                ? 115
                : variant === 'ufo_big'
                  ? this.phase === 'ch4_p2_combat'
                    ? 1450
                    : 440
                  : variant === 'ship_medium' || variant === 'ufo_medium'
                    ? 220
                    : variant === 'ship_small' || variant === 'ufo_small'
                      ? 85
                      : variant === 'overlord'
                        ? 950
                        : variant === 'spitter'
                          ? 95
                          : 75;
    const speed =
      variant === 'alien_mothership'
        ? 3.8
        : variant === 'ufo_giant'
          ? 4.6
          : variant === 'ship_mothership'
            ? 4.4
            : variant === 'grey_commander'
              ? 4.8
              : variant === 'grey_soldier'
                ? 6.6 + Math.random() * 1.1
                : variant === 'ufo_big'
                  ? this.phase === 'ch4_p2_combat'
                    ? 4.4
                    : 5.6
                  : variant === 'ship_medium' || variant === 'ufo_medium'
                    ? 7.8
                    : variant === 'ship_small' || variant === 'ufo_small'
                      ? 12.2 + Math.random() * 2.2
                      : variant === 'overlord'
                        ? 4.3
                        : variant === 'spitter'
                          ? 5.1
                          : 7.4 + Math.random() * 1.6;

    this.keis.push({
      id,
      rig,
      hp,
      maxHp: hp,
      speed,
      attackTimer: 1.0 + Math.random() * 1.2,
      hitFlash: 0,
      lungeTimer: 0,
      dead: false,
      deathTimer: 0,
      bobSeed: Math.random() * Math.PI * 2,
    });

    this.audio.playKeiSpawn();
  }

  private firePlayerWeapon(): void {
    if (this.reloading || this.fireCooldown > 0) return;

    const spec = this.getSlotSpec(this.activeWeapon);
    const inSpaceCombat = this.isSpaceCombatPhase();

    if (this.activeWeapon === 'melee' && !inSpaceCombat) {
      this.fireCooldown = spec.fireRate;
      this.weaponInspectTimer = 0;
      this.meleeSwingTimer = 0.28;
      this.meleeCombo = (this.meleeCombo + 1) % 3;
      this.recoilOffset = 0.095;
      // Snappy directional body-lunge camera kick per combo hit
      if (this.meleeCombo === 0) {
        this.meleeCamRoll = -0.048;
        this.meleeCamPitch = 0.014;
      } else if (this.meleeCombo === 1) {
        this.meleeCamRoll = 0.052;
        this.meleeCamPitch = 0.016;
      } else {
        this.meleeCamRoll = 0.015;
        this.meleeCamPitch = 0.042;
      }
      this.camTrauma = Math.min(0.65, this.camTrauma + 0.14);
      this.audio.playShot('melee', 'melee');

      const activeProxies: THREE.Object3D[] = [];
      for (const k of this.keis) {
        if (!k.dead) activeProxies.push(k.rig.hitProxy);
      }
      if (this.phase === 'ch6_lab_combat') {
        for (const dRig of this.ch6LabRig.destructibles) {
          const st = this.ch6Destructibles.find((d) => d.id === dRig.id);
          if (st && !st.destroyed) activeProxies.push(dRig.hitProxy);
        }
      }
      if (this.phase === 'duel_gun') {
        for (const actor of this.remoteActors.values()) {
          if (actor.state.hp > 0 && (actor.state.spawnProtectTimer ?? 0) <= 0) {
            activeProxies.push(actor.groundHitProxy);
          }
        }
        activeProxies.push(...this.duelCoverMeshes);
      }

      _dir.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      this.raycaster.set(this.camera.position, _dir);
      this.raycaster.far = spec.range;
      this.raycaster.layers.set(1);
      const hits = this.raycaster.intersectObjects(activeProxies, false);

      let target: ActiveKei | undefined;
      let hitRemoteActor: RemotePlayerActor | undefined;
      let hitDestructibleId: number | undefined;
      let hitPos = _v2.copy(this.camera.position).addScaledVector(_dir, 2.5);
      if (hits.length > 0 && !hits[0].object.userData.isCover) {
        const keiId = hits[0].object.userData.keiId as number | undefined;
        const remoteId = hits[0].object.userData.remotePlayerId as string | undefined;
        const destId = hits[0].object.userData.ch6DestructibleId as number | undefined;
        if (keiId !== undefined) {
          target = this.keis.find((k) => k.id === keiId && !k.dead);
          hitPos.copy(hits[0].point);
        } else if (destId !== undefined) {
          hitDestructibleId = destId;
          hitPos.copy(hits[0].point);
        } else if (remoteId) {
          hitRemoteActor = this.remoteActors.get(remoteId);
          hitPos.copy(hits[0].point);
        }
      } else if (hits.length === 0) {
        // Generous close-quarters punch arc check
        let bestDist = spec.range;
        for (const k of this.keis) {
          if (k.dead) continue;
          _v4.copy(k.rig.group.position).setY(k.rig.group.position.y + 1.15);
          const d = _v4.distanceTo(this.playerPos);
          if (d <= bestDist) {
            _v5.copy(_v4).sub(this.camera.position).normalize();
            if (_v5.dot(_dir) > 0.62) {
              bestDist = d;
              target = k;
              hitPos.copy(_v4);
            }
          }
        }
        if (this.phase === 'ch6_lab_combat' && !target) {
          for (const st of this.ch6Destructibles) {
            if (st.destroyed) continue;
            _v4.set(st.position[0], st.position[1] + 1.6, st.position[2]);
            const d = _v4.distanceTo(this.playerPos);
            if (d <= spec.range + 2.4) {
              _v5.copy(_v4).sub(this.camera.position).normalize();
              if (_v5.dot(_dir) > 0.52) {
                hitDestructibleId = st.id;
                hitPos.copy(_v4);
                break;
              }
            }
          }
        }
        if (this.phase === 'duel_gun' && !target) {
          for (const actor of this.remoteActors.values()) {
            if (actor.state.hp <= 0 || (actor.state.spawnProtectTimer ?? 0) > 0) continue;
            _v4.copy(actor.curPos).setY(actor.curPos.y - 0.5);
            const d = _v4.distanceTo(this.playerPos);
            if (d <= bestDist) {
              _v5.copy(_v4).sub(this.camera.position).normalize();
              if (_v5.dot(_dir) > 0.62) {
                bestDist = d;
                hitRemoteActor = actor;
                hitPos.copy(_v4);
              }
            }
          }
        }
      }

      if (target) {
        this.shotsFired += 1;
        this.shotsHit += 1;
        this.camTrauma = Math.min(0.8, this.camTrauma + 0.24);
        this.spawnExplosionWave(hitPos, spec.tracerColor, 1.55);
        let killed = false;
        if (this.mpEnabled) {
          target.hitFlash = 0.14;
          this.spawnHitParticles(hitPos, spec.tracerColor, 7);
          this.mpClient.sendKeiHit({
            keiId: target.id,
            damage: spec.damage,
            hitX: hitPos.x,
            hitY: hitPos.y,
            hitZ: hitPos.z,
            weapon: 'melee',
          });
          if (target.hp - spec.damage <= 0) killed = true;
        } else {
          killed = this.damageKei(target, spec.damage, hitPos);
        }
        this.hitMarkerTimer = 0.16;
        if (killed) this.killMarkerTimer = 0.28;
        this.audio.playHitMarker(killed);
      } else if (hitDestructibleId !== undefined) {
        this.shotsFired += 1;
        this.shotsHit += 1;
        this.camTrauma = Math.min(0.8, this.camTrauma + 0.24);
        this.spawnExplosionWave(hitPos, 0xc084fc, 1.85);
        let destroyed = false;
        if (this.mpEnabled) {
          this.spawnHitParticles(hitPos, 0xc084fc, 7);
          this.mpClient.sendCh6DestructibleHit(hitDestructibleId, spec.damage, hitPos.x, hitPos.y, hitPos.z);
          const st = this.ch6Destructibles.find((d) => d.id === hitDestructibleId);
          if (st && st.hp - spec.damage <= 0) destroyed = true;
        } else {
          destroyed = this.damageCh6Destructible(hitDestructibleId, spec.damage, hitPos);
        }
        this.hitMarkerTimer = 0.16;
        if (destroyed) this.killMarkerTimer = 0.28;
        this.audio.playHitMarker(destroyed);
      } else if (hitRemoteActor) {
        this.shotsFired += 1;
        this.shotsHit += 1;
        this.camTrauma = Math.min(0.8, this.camTrauma + 0.24);
        this.spawnExplosionWave(hitPos, spec.tracerColor, 1.55);
        this.spawnHitParticles(hitPos, spec.tracerColor, 7);
        this.mpClient.sendDuelHit({
          targetId: hitRemoteActor.state.id,
          damage: spec.damage,
          hitX: hitPos.x,
          hitY: hitPos.y,
          hitZ: hitPos.z,
          weapon: 'melee',
        });
        const killed = hitRemoteActor.state.hp + hitRemoteActor.state.shield - spec.damage <= 0;
        this.hitMarkerTimer = 0.16;
        if (killed) this.killMarkerTimer = 0.28;
        this.audio.playHitMarker(killed);
      }
      this.emitHud();
      return;
    }

    const ammoState = this.ammo[this.activeWeapon];
    if (ammoState.mag <= 0) {
      this.triggerReload();
      return;
    }

    this.weaponInspectTimer = 0;
    ammoState.mag -= 1;
    this.fireCooldown = spec.fireRate;
    const kickScale =
      spec.modelStyle === 'deagle'
        ? 0.15
        : this.activeWeapon === 'shotgun'
          ? 0.14
          : this.activeWeapon === 'railgun'
            ? 0.16
            : 0.055;
    this.recoilOffset = Math.min(0.18, this.recoilOffset + kickScale);
    const camKick =
      spec.modelStyle === 'deagle'
        ? 0.024
        : this.activeWeapon === 'railgun'
          ? 0.032
          : this.activeWeapon === 'shotgun'
            ? 0.028
            : 0.0085;
    this.camRecoilPitch = Math.min(0.1, this.camRecoilPitch + camKick);
    this.camRecoilYaw = THREE.MathUtils.clamp(
      this.camRecoilYaw + (Math.random() - 0.5) * camKick * 0.45,
      -0.03,
      0.03,
    );
    this.camTrauma = Math.min(0.65, this.camTrauma + (this.activeWeapon === 'rifle' ? 0.065 : 0.18));
    this.muzzleFlashTimer = 0.065;
    this.muzzleLight.color.setHex(spec.tracerColor);
    this.muzzleLight.intensity = this.activeWeapon === 'shotgun' ? 3.8 : 2.8;
    this.audio.playShot(this.activeWeapon, spec.modelStyle);

    if (inSpaceCombat) {
      this.cockpitRig.muzzleLeft.getWorldPosition(_v1);
      this.cockpitRig.muzzleRight.getWorldPosition(_v3);
      this.cockpitRig.muzzleFlashL.visible = true;
      this.cockpitRig.muzzleFlashR.visible = true;
      this.cockpitRig.muzzleFlashL.rotation.z = Math.random() * Math.PI;
      this.cockpitRig.muzzleFlashR.rotation.z = Math.random() * Math.PI;
    } else {
      const rig = this.weaponRigs[this.activeWeapon];
      rig.muzzleFlash.visible = true;
      rig.muzzleFlash.rotation.z = Math.random() * Math.PI;
      rig.muzzleAnchor.getWorldPosition(_v1); // Muzzle world origin
    }

    const activeProxies: THREE.Object3D[] = [];
    for (const k of this.keis) {
      if (!k.dead) activeProxies.push(k.rig.hitProxy);
    }
    if (this.phase === 'ch6_lab_combat') {
      for (const dRig of this.ch6LabRig.destructibles) {
        const st = this.ch6Destructibles.find((d) => d.id === dRig.id);
        if (st && !st.destroyed) activeProxies.push(dRig.hitProxy);
      }
    }
    if (this.isDuelPhase()) {
      for (const actor of this.remoteActors.values()) {
        if (actor.state.hp <= 0 || (actor.state.spawnProtectTimer ?? 0) > 0) continue;
        if (this.phase === 'duel_space' && actor.fighterHitProxy) {
          activeProxies.push(actor.fighterHitProxy);
        } else if (this.phase === 'duel_gun') {
          activeProxies.push(actor.groundHitProxy);
        }
      }
      if (this.phase === 'duel_gun') {
        activeProxies.push(...this.duelCoverMeshes);
      }
    }

    const effectiveRange = inSpaceCombat ? spec.range * 1.5 : spec.range;
    let anyHit = false;
    let anyKill = false;
    let lastEndPoint = _v2.copy(this.camera.position);

    for (let p = 0; p < spec.pellets; p++) {
      this.shotsFired += 1;

      _dir.set(
        (Math.random() - 0.5) * spec.spread,
        (Math.random() - 0.5) * spec.spread,
        -1,
      ).normalize();
      _dir.applyQuaternion(this.camera.quaternion);

      this.raycaster.set(this.camera.position, _dir);
      this.raycaster.far = effectiveRange;
      this.raycaster.layers.set(1);
      const hits = this.raycaster.intersectObjects(activeProxies, false);

      const endPoint = _v2.copy(this.camera.position).addScaledVector(_dir, effectiveRange);

      if (hits.length > 0) {
        const hit = hits[0];
        endPoint.copy(hit.point);
        if (hit.object.userData.isCover) {
          this.spawnHitParticles(hit.point, 0x38bdf8, 3);
        } else if (hit.object.userData.ch6DestructibleId !== undefined) {
          const destId = hit.object.userData.ch6DestructibleId as number;
          const st = this.ch6Destructibles.find((d) => d.id === destId && !d.destroyed);
          if (st) {
            anyHit = true;
            this.shotsHit += 1;
            if (this.mpEnabled) {
              const dRig = this.ch6LabRig.destructibles.find((r) => r.id === destId);
              if (dRig) dRig.coreMat.emissiveIntensity = 3.2;
              this.spawnHitParticles(hit.point, 0xc084fc, 5);
              this.mpClient.sendCh6DestructibleHit(destId, spec.damage, hit.point.x, hit.point.y, hit.point.z);
              if (st.hp - spec.damage <= 0) anyKill = true;
            } else {
              const destroyed = this.damageCh6Destructible(destId, spec.damage, hit.point);
              if (destroyed) anyKill = true;
            }
          }
        } else if (hit.object.userData.remotePlayerId) {
          const remoteId = hit.object.userData.remotePlayerId as string;
          const targetActor = this.remoteActors.get(remoteId);
          if (targetActor && targetActor.state.hp > 0 && (targetActor.state.spawnProtectTimer ?? 0) <= 0) {
            anyHit = true;
            this.shotsHit += 1;
            this.spawnHitParticles(hit.point, 0x38bdf8, 5);
            this.mpClient.sendDuelHit({
              targetId: remoteId,
              damage: spec.damage,
              hitX: hit.point.x,
              hitY: hit.point.y,
              hitZ: hit.point.z,
              weapon: this.activeWeapon,
            });
            if (targetActor.state.hp + targetActor.state.shield - spec.damage <= 0) {
              anyKill = true;
            }
          }
        } else {
          const keiId = hit.object.userData.keiId as number;
          const target = this.keis.find((k) => k.id === keiId && !k.dead);
          if (target) {
            anyHit = true;
            this.shotsHit += 1;
            if (this.mpEnabled) {
              target.hitFlash = 0.12;
              this.spawnHitParticles(
                hit.point,
                target.rig.variant === 'spitter' ||
                  target.rig.variant === 'grey_soldier' ||
                  target.rig.variant === 'grey_commander'
                  ? 0xc026d3
                  : 0xef4444,
                4,
              );
              this.mpClient.sendKeiHit({
                keiId: target.id,
                damage: spec.damage,
                hitX: hit.point.x,
                hitY: hit.point.y,
                hitZ: hit.point.z,
                weapon: this.activeWeapon,
              });
              if (target.hp - spec.damage <= 0) anyKill = true;
            } else {
              const killed = this.damageKei(target, spec.damage, hit.point);
              if (killed) anyKill = true;
            }
          }
        }
      }

      lastEndPoint = endPoint;
      const tracerRad = this.activeWeapon === 'railgun' ? 0.055 : 0.026;
      const tracerLife = this.activeWeapon === 'railgun' ? 0.22 : 0.095;
      this.spawnTracer(_v1, endPoint, spec.tracerColor, tracerRad, tracerLife);
      if (inSpaceCombat) {
        this.spawnTracer(_v3, endPoint, spec.tracerColor, tracerRad, tracerLife);
      }
    }

    if (this.mpEnabled) {
      this.mpClient.sendFire({
        weapon: this.activeWeapon,
        startX: _v1.x,
        startY: _v1.y,
        startZ: _v1.z,
        endX: lastEndPoint.x,
        endY: lastEndPoint.y,
        endZ: lastEndPoint.z,
        color: spec.tracerColor,
      });
    }

    if (anyHit) {
      this.hitMarkerTimer = 0.16;
      if (anyKill) this.killMarkerTimer = 0.28;
      this.audio.playHitMarker(anyKill);
    }

    if (ammoState.mag === 0 && ammoState.reserve > 0) {
      this.triggerReload();
    }
    this.emitHud();
  }

  private damageCh6Destructible(id: number, dmg: number, hitPos: THREE.Vector3): boolean {
    const st = this.ch6Destructibles.find((d) => d.id === id);
    const rig = this.ch6LabRig.destructibles.find((r) => r.id === id);
    if (!st || st.destroyed) return false;
    st.hp = Math.max(0, st.hp - dmg);
    if (rig) rig.coreMat.emissiveIntensity = 3.4;
    this.spawnHitParticles(hitPos, 0xc084fc, 5);
    if (st.hp <= 0) {
      st.destroyed = true;
      if (rig) {
        rig.intactGroup.visible = false;
        rig.wreckGroup.visible = true;
      }
      this.score += 350;
      this.awardKillCoins();
      this.audio.playKeiExplosion();
      this.spawnExplosionWave(hitPos, 0xe879f9, 7.5);
      this.spawnHitParticles(hitPos, 0xf97316, 16);
      this.camTrauma = Math.min(0.9, this.camTrauma + 0.32);
      const count = this.ch6Destructibles.filter((d) => d.destroyed).length;
      this.pushRadio(
        'Darrin',
        `${st.name} demolished! (${count}/${this.ch6Destructibles.length} alien targets destroyed)`,
        '#E879F9',
      );
      this.emitHud();
      return true;
    }
    return false;
  }

  private damageKei(kei: ActiveKei, dmg: number, hitPos: THREE.Vector3): boolean {
    kei.hp -= dmg;
    kei.hitFlash = 0.14;
    const isPurple =
      kei.rig.variant === 'spitter' ||
      kei.rig.variant === 'grey_soldier' ||
      kei.rig.variant === 'grey_commander';
    this.spawnHitParticles(hitPos, isPurple ? 0xc026d3 : 0xef4444, 4);

    if (kei.hp <= 0 && !kei.dead) {
      kei.dead = true;
      const isBoss =
        kei.rig.variant === 'overlord' ||
        kei.rig.variant === 'grey_commander' ||
        kei.rig.variant === 'ship_mothership' ||
        kei.rig.variant === 'ufo_big' ||
        kei.rig.variant === 'ufo_giant' ||
        kei.rig.variant === 'alien_mothership';
      kei.deathTimer = isBoss ? 0.72 : 0.48;
      this.kills += 1;
      this.awardKillCoins();
      const pts =
        kei.rig.variant === 'alien_mothership'
          ? 6000
          : kei.rig.variant === 'ufo_giant'
            ? 1900
            : kei.rig.variant === 'grey_commander'
              ? 1800
              : kei.rig.variant === 'ufo_big'
                ? this.phase === 'ch4_p2_combat'
                  ? 3500
                  : 850
                : kei.rig.variant === 'ship_mothership'
                  ? 3500
                  : kei.rig.variant === 'ship_medium' || kei.rig.variant === 'ufo_medium'
                    ? 420
                    : kei.rig.variant === 'ship_small' || kei.rig.variant === 'ufo_small' || kei.rig.variant === 'grey_soldier'
                      ? 220
                      : kei.rig.variant === 'overlord'
                        ? 1200
                        : kei.rig.variant === 'spitter'
                          ? 220
                          : 140;
      this.score += pts;
      this.audio.playKeiExplosion();
      const isSpace = this.isSpaceCombatPhase() || this.isSpaceEnemyVariant(kei.rig.variant);
      _v4.copy(kei.rig.group.position);
      if (!isSpace) _v4.y += 1.4;
      const waveColor =
        kei.rig.variant === 'alien_mothership' || kei.rig.variant === 'ufo_giant'
          ? 0xf43f5e
          : kei.rig.variant === 'ufo_big' || isPurple
            ? 0xa855f7
            : 0xf97316;
      const waveScale =
        kei.rig.variant === 'alien_mothership'
          ? 24
          : kei.rig.variant === 'ufo_giant'
            ? 14
            : isBoss
              ? 11
              : kei.rig.variant === 'ship_medium' || kei.rig.variant === 'ufo_medium'
                ? 6.2
                : 3.8;
      this.spawnExplosionWave(_v4, waveColor, waveScale);
      this.spawnHitParticles(_v4, waveColor, isBoss ? 22 : 12);
      this.camTrauma = Math.min(0.95, this.camTrauma + (isBoss ? 0.55 : 0.2));

      // Drop healing items & ammo pickups
      this.dropCombatPickup(
        kei.rig.group.position.x,
        kei.rig.group.position.y,
        kei.rig.group.position.z,
        isBoss,
      );
      return true;
    }
    return false;
  }

  private spawnExplosionWave(origin: THREE.Vector3, color: number, maxScale: number): void {
    const combatGrp = this.activeCombatGroup;
    while (this.explosionWaves.length >= 16) {
      const oldest = this.explosionWaves.shift()!;
      combatGrp.remove(oldest.ring);
      combatGrp.remove(oldest.fireball);
      (oldest.ring.material as THREE.Material).dispose();
      (oldest.fireball.material as THREE.Material).dispose();
    }
    const ringMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(this.sharedWaveRingGeo, ringMat);
    ring.position.copy(origin);
    ring.lookAt(this.camera.position);
    ring.scale.setScalar(0.35);

    const fbMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fireball = new THREE.Mesh(this.sharedFireballGeo, fbMat);
    fireball.position.copy(origin);
    fireball.scale.setScalar(Math.max(0.45, maxScale * 0.16));

    combatGrp.add(ring, fireball);
    const maxLife = maxScale > 9 ? 0.65 : 0.42;
    this.explosionWaves.push({ ring, fireball, life: maxLife, maxLife, maxScale });
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, color: number, radius: number, life: number): void {
    const dist = start.distanceTo(end);
    if (dist < 0.2) return;
    const combatGrp = this.activeCombatGroup;
    const cap = this.maxTracers;
    while (this.tracers.length >= cap) {
      const oldest = this.tracers.shift()!;
      this.europaGroup.remove(oldest.mesh);
      this.marsSurfaceGroup.remove(oldest.mesh);
      this.spaceCombatGroup.remove(oldest.mesh);
      this.ch4AndromedaGroup.remove(oldest.mesh);
      this.ch6CorridorGroup.remove(oldest.mesh);
      this.ch6LabGroup.remove(oldest.mesh);
      this.duelArenaGroup.remove(oldest.mesh);
      (oldest.mesh.material as THREE.Material).dispose();
    }
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.sharedTracerGeo, mat);
    mesh.position.copy(start).lerp(end, 0.5);
    mesh.lookAt(end);
    mesh.scale.set(radius, radius, dist);
    combatGrp.add(mesh);
    this.tracers.push({ mesh, life, maxLife: life });
  }

  private spawnHitParticles(origin: THREE.Vector3, color: number, count: number): void {
    const combatGrp = this.activeCombatGroup;
    const scaledCount = Math.max(1, Math.round(count * this.particleDensityScale));
    const cap = this.maxParticles;
    for (let i = 0; i < scaledCount; i++) {
      while (this.particles.length >= cap) {
        const oldest = this.particles.shift()!;
        this.europaGroup.remove(oldest.mesh);
        this.marsSurfaceGroup.remove(oldest.mesh);
        this.spaceCombatGroup.remove(oldest.mesh);
        this.ch4AndromedaGroup.remove(oldest.mesh);
        this.ch6CorridorGroup.remove(oldest.mesh);
        this.ch6LabGroup.remove(oldest.mesh);
        this.duelArenaGroup.remove(oldest.mesh);
        (oldest.mesh.material as THREE.Material).dispose();
      }
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
      const mesh = new THREE.Mesh(this.sharedParticleGeo, mat);
      mesh.position.copy(origin);
      combatGrp.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        2 + Math.random() * 6,
        (Math.random() - 0.5) * 9,
      );
      this.particles.push({ mesh, vel, life: 0.42, maxLife: 0.42 });
    }
  }

  private getStoryCaption(t: number): { act: StoryAct; caption: StoryCaption | null; location: string } {
    if (t < 6.5) {
      let caption: StoryCaption;
      if (t < 2.2) {
        caption = { speaker: 'Joe', role: 'Orbital Navigator', accentColor: '#38BDF8', text: 'NASA Shuttle Discovery-2011 systems green. Jupiter trajectory locked.' };
      } else if (t < 4.4) {
        caption = { speaker: 'CaseOh', role: 'Heavy Payload Specialist', accentColor: '#F97316', text: 'Bro who tightened my flight harness?! Wait—is the shuttle shaking already?!' };
      } else {
        caption = { speaker: 'KreekCraft', role: 'Recon & Comms Lead', accentColor: '#EF4444', text: 'SRB ignition starting! Hang on everybody—3, 2, 1, LIFT OFF!' };
      }
      return { act: 'cabin', caption, location: 'NASA Space Shuttle Flight Deck · Pad 39' };
    }
    if (t < 12.5) {
      const caption: StoryCaption =
        t < 9.5
          ? { speaker: 'Darrin', role: 'Propulsion Engineer', accentColor: '#10B981', text: 'Twin SRBs & three RS-25s at max thrust! Clearing the launch tower!' }
          : { speaker: 'O Algo', role: 'Telemetry Specialist', accentColor: '#F59E0B', text: 'Pitching downrange through upper atmosphere toward Earth orbit!' };
      return { act: 'launch', caption, location: 'Earth Ascent · NASA Space Shuttle' };
    }
    if (t < 18.0) {
      const caption: StoryCaption =
        t < 15.2
          ? { speaker: 'Darrin', role: 'Propulsion Engineer', accentColor: '#10B981', text: 'Solid Rocket Boosters depleted—SRB separation confirmed! Watch them fall away!' }
          : { speaker: 'O Algo', role: 'Telemetry Specialist', accentColor: '#F59E0B', text: 'Main engine cutoff! Jettisoning empty External Fuel Tank in Earth orbit!' };
      return { act: 'separation', caption, location: 'Low Earth Orbit · Tank Separation' };
    }
    if (t < 23.0) {
      const caption: StoryCaption =
        t < 20.6
          ? { speaker: 'Joe', role: 'Orbital Navigator', accentColor: '#38BDF8', text: 'Jupiter dead ahead. Descending toward Europa... wait, thrusters aren’t responding!' }
          : { speaker: 'CaseOh', role: 'Heavy Payload Specialist', accentColor: '#F97316', text: 'HOLD ON! OUR RETRO-ENGINES JUST BLEW OUT—WE’RE COMING IN WAY TOO HOT!' };
      return { act: 'cruise', caption, location: 'Jovian Orbit · Uncontrolled Descent' };
    }
    if (t < 29.0) {
      const caption: StoryCaption =
        t < 26.2
          ? { speaker: 'Darrin', role: 'Propulsion Engineer', accentColor: '#10B981', text: 'BRACE FOR IMPACT! Shuttle wing clipping the Europa ridge!' }
          : { speaker: 'KreekCraft', role: 'Recon & Comms Lead', accentColor: '#EF4444', text: 'We crashed across the ice! Popping emergency hatch—everybody out NOW!' };
      return { act: 'landing', caption, location: 'Europa Ice Basin · Crash Landing!' };
    }
    const caption: StoryCaption =
      t < 31.6
        ? { speaker: 'KreekCraft', role: 'Recon & Comms Lead', accentColor: '#EF4444', text: 'WAIT—THE ICE IS SPLITTING! KEIS ARE COMING OUT OF THE RIFTS!' }
        : { speaker: 'O Algo', role: 'Telemetry Specialist', accentColor: '#F59E0B', text: 'Weapons hot! Squad, form perimeter around the crashed shuttle!' };
    return { act: 'ambush', caption, location: 'Europa Wreckage · Keis Ambush!' };
  }

  private updateTitleScene(elapsed: number): void {
    this.setSceneVisibility('launch');
    this.scene.background = new THREE.Color(0x0b1528);
    this.scene.fog = new THREE.FogExp2(0x0b1528, 0.0055);
    this.rocketLaunchRig.group.position.set(0, 0.8, 0);
    this.rocketLaunchRig.group.rotation.set(0, 0, 0);
    if (this.gantryArm) this.gantryArm.rotation.y = 0;
    this.rocketLaunchRig.thrusterPlumes.forEach((p) => (p.visible = false));
    this.rocketLaunchRig.thrusterLight.intensity = 0;

    const orbitAngle = elapsed * 0.14;
    this.camera.position.set(Math.cos(orbitAngle) * 36, 14.0 + Math.sin(elapsed * 0.3) * 1.5, Math.sin(orbitAngle) * 36);
    this.camera.lookAt(0, 12, 0);
  }

  private updateExhaustPuffs(delta: number): void {
    const maxPuffs = this.graphics.particleDensity === 'low' ? 14 : this.graphics.particleDensity === 'medium' ? 24 : 40;
    while (this.exhaustPuffs.length > maxPuffs) {
      const oldest = this.exhaustPuffs.shift()!;
      oldest.parent.remove(oldest.mesh);
      (oldest.mesh.material as THREE.Material).dispose();
    }
    for (let i = this.exhaustPuffs.length - 1; i >= 0; i--) {
      const ex = this.exhaustPuffs[i];
      ex.life -= delta;
      const ratio = Math.max(0, ex.life / ex.maxLife);
      (ex.mesh.material as THREE.MeshBasicMaterial).opacity = ratio * 0.65;
      ex.mesh.scale.addScalar(delta * 2.4);
      if (ex.life <= 0) {
        ex.parent.remove(ex.mesh);
        (ex.mesh.material as THREE.Material).dispose();
        this.exhaustPuffs.splice(i, 1);
      }
    }
  }

  private updateStoryAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 34.0;
    const { act, caption } = this.getStoryCaption(this.storyTime);
    this.storyAct = act;

    if (caption && caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    // Pause right after Earth Orbit separation for Interactive Inside-Shuttle Tasks!
    if (!this.mpEnabled && !this.tasksCompleted && this.storyTime >= 18.0) {
      this.storyTime = 18.0;
      this.beginShuttleTasksPhase();
      return;
    }

    if (act === 'cabin') {
      this.setSceneVisibility('cabin');
      this.setCabinCrewPose(true);
      this.scene.background = new THREE.Color(0x0b1830);
      this.scene.fog = new THREE.FogExp2(0x0b1830, 0.012);

      const shake = this.storyTime > 4.0 ? (this.storyTime - 4.0) * 0.014 : 0;
      if (this.storyTime > 4.3) this.audio.startRocketRumble();

      const panX = Math.sin(this.storyTime * 0.72) * 0.85;
      this.camera.position.set(
        panX + harmonicTremor(elapsed, 34, 51) * shake,
        1.55 + harmonicTremor(elapsed + 1.2, 29, 47) * shake,
        2.35,
      );
      this.camera.lookAt(panX * 0.3, 1.15, -1.3);

      this.animateCabinDetails(elapsed);
      CREW_MANIFEST.forEach((m, idx) => {
        const rig = this.cabinActors.get(m.id);
        if (rig) {
          rig.head.rotation.y = Math.sin(elapsed * 1.6 + idx * 1.3) * 0.25;
          rig.head.rotation.x = Math.sin(elapsed * 2.2 + idx) * 0.06;
        }
      });
    } else if (act === 'launch') {
      this.setSceneVisibility('launch');
      const lt = (this.storyTime - 6.5) / 6.0; // 0..1
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(1.0 - lt * 0.25);

      _bgWork.copy(_bgStart).lerp(_bgEnd, THREE.MathUtils.smoothstep(lt, 0.35, 0.95));
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(_bgWork);
      } else {
        this.scene.background = _bgWork.clone();
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(_bgWork);
        this.scene.fog.density = 0.005 * (1 - lt * 0.85);
      }

      // Retract umbilical bridge arm smoothly as shuttle ignites
      if (this.gantryArm) {
        this.gantryArm.rotation.y = -THREE.MathUtils.smoothstep(lt, 0.0, 0.22) * 1.18;
      }

      const alt = Math.pow(lt, 1.85) * 145;
      this.rocketLaunchRig.group.position.set(0, 0.8 + alt, 0);
      this.rocketLaunchRig.group.rotation.set(
        0,
        THREE.MathUtils.smoothstep(lt, 0.28, 0.78) * 0.45,
        -lt * 0.16,
      );
      this.rocketLaunchRig.thrusterPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 1.0 + Math.sin(elapsed * 28 + idx) * 0.22;
      });
      this.rocketLaunchRig.thrusterLight.intensity = 3.6 + Math.sin(elapsed * 30) * 0.8;

      this.exhaustTimer -= delta;
      if (this.exhaustTimer <= 0 && alt < 65) {
        this.exhaustTimer = 0.055;
        const puff = new THREE.Mesh(
          this.sharedExhaustGeo,
          new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.65 }),
        );
        puff.scale.setScalar(1.1 + Math.random() * 0.8);
        puff.position.set((Math.random() - 0.5) * 3.5, Math.max(0.9, alt - 1.5), (Math.random() - 0.5) * 3.5);
        this.launchGroup.add(puff);
        this.exhaustPuffs.push({ mesh: puff, parent: this.launchGroup, life: 0.42, maxLife: 0.42 });
      }
      this.updateExhaustPuffs(delta);

      const shake = (1 - lt * 0.6) * 0.14;
      this.targetFovOffset = Math.sin(lt * Math.PI) * 5.0;
      this.camera.position.set(
        24 + lt * 12 + harmonicTremor(elapsed, 32, 49) * shake,
        7.5 + alt * 0.78 + harmonicTremor(elapsed + 0.7, 27, 41) * shake * 0.6,
        30 - lt * 6,
      );
      this.camera.lookAt(0, 10 + alt, 0);
    } else if (act === 'separation') {
      this.setSceneVisibility('orbit');
      this.orbitShuttleRig.group.visible = true;
      this.marsOrbitStarshipRig.group.visible = false;
      const st = (this.storyTime - 12.5) / 5.5; // 0..1
      this.audio.setRocketRumbleLevel(Math.max(0.2, 0.65 - st * 0.4));
      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0008);

      this.earthOrbitMesh.rotation.y = elapsed * 0.018;

      this.orbitShuttleRig.group.rotation.order = 'YXZ';
      this.orbitShuttleRig.group.rotation.set(-Math.PI * 0.42, 0.58, 0.16);

      const srbSep = THREE.MathUtils.smoothstep(st, 0.08, 0.52);
      const etSep = THREE.MathUtils.smoothstep(st, 0.48, 0.96);

      // Pyrotechnic separation flash when SRBs or External Tank pop off
      const srbPop = st > 0.08 && st < 0.2 ? 1 - (st - 0.08) / 0.12 : 0;
      const etPop = st > 0.48 && st < 0.6 ? 1 - (st - 0.48) / 0.12 : 0;
      this.orbitSepFlash.intensity = Math.max(srbPop, etPop) * 6.5;

      this.orbitShuttleRig.group.position.set(-2 + etSep * 4.5, 4.5 + etSep * 1.4, -2 - etSep * 4.5);

      this.orbitShuttleRig.srbPlumes.forEach((p) => (p.visible = false));
      const ssmeActive = st < 0.58;
      this.orbitShuttleRig.ssmePlumes.forEach((p, idx) => {
        p.visible = ssmeActive;
        p.scale.y = 0.85 + Math.sin(elapsed * 26 + idx) * 0.18;
      });
      this.orbitShuttleRig.thrusterLight.intensity = ssmeActive ? 2.8 : 0.4;

      if (this.orbitShuttleRig.leftBooster) {
        this.orbitShuttleRig.leftBooster.position.set(-3.15 - srbSep * 14, -srbSep * 10, -1.65 - srbSep * 6);
        this.orbitShuttleRig.leftBooster.rotation.set(-srbSep * 0.9, 0, srbSep * 1.6);
      }
      if (this.orbitShuttleRig.rightBooster) {
        this.orbitShuttleRig.rightBooster.position.set(3.15 + srbSep * 14, -srbSep * 10, -1.65 - srbSep * 6);
        this.orbitShuttleRig.rightBooster.rotation.set(-srbSep * 0.85, 0, -srbSep * 1.7);
      }
      if (this.orbitShuttleRig.externalTank) {
        this.orbitShuttleRig.externalTank.position.set(0, 1.8 - etSep * 12, -1.65 - etSep * 15);
        this.orbitShuttleRig.externalTank.rotation.set(etSep * 0.95, 0, etSep * 0.28);
      }

      this.camera.position.set(14 - st * 3, 7.5 + st * 1.5, 11 - st * 4);
      this.camera.lookAt(0, 1.5 - etSep * 1.5, -5);
    } else if (act === 'cruise') {
      this.setSceneVisibility('space');
      this.configureSpacePlanets(1);
      this.audio.setRocketRumbleLevel(0.28);
      const ct = (this.storyTime - 18.0) / 5.0; // 0..1
      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.001);

      this.spaceJupiterMesh.rotation.y = elapsed * 0.05;
      this.spaceEuropaMesh.rotation.y = elapsed * 0.08;

      // Solo Orbiter pitches and shakes as retro-thrusters sputter approaching Europa
      this.spaceRocketRig.group.position.set(10 - ct * 24, 1.5 - ct * 4.5, 4 - ct * 30);
      this.spaceRocketRig.group.rotation.order = 'YXZ';
      this.spaceRocketRig.group.rotation.set(
        -Math.PI * 0.42 + Math.sin(elapsed * 9) * ct * 0.08,
        0.67,
        0.14 + Math.cos(elapsed * 7) * ct * 0.14,
      );
      const engineFlicker = ct < 0.72 || Math.sin(elapsed * 32) > 0.25;
      this.spaceRocketRig.ssmePlumes.forEach((p) => (p.visible = engineFlicker));
      this.spaceRocketRig.thrusterLight.intensity = engineFlicker ? 2.4 : 0.2;

      this.camera.position.set(14 - ct * 14, 4.5 - ct * 2, 14 - ct * 18);
      this.camera.lookAt(-6, -1, -40);
    } else if (act === 'landing') {
      this.setSceneVisibility('europa');
      const dt = (this.storyTime - 23.0) / 6.0; // 0..1
      this.audio.setRocketRumbleLevel(Math.max(0.08, 0.92 * (1 - dt * 0.7)));
      if (dt > 0.85) this.audio.stopRocketRumble();

      this.scene.background = new THREE.Color(0x060b16);
      this.scene.fog = new THREE.FogExp2(0x0b1628, 0.0065);

      const padY = groundHeightAt(0, -16);
      this.rocketEuropaRig.group.rotation.order = 'YXZ';

      if (dt < 0.55) {
        // Steep uncontrolled crash dive toward Europa ice basin
        const diveT = dt / 0.55;
        const px = THREE.MathUtils.lerp(-14, -3.5, diveT);
        const py = THREE.MathUtils.lerp(padY + 42, padY + 3.2, Math.pow(diveT, 0.82));
        const pz = THREE.MathUtils.lerp(-62, -29, diveT);
        this.rocketEuropaRig.group.position.set(px, py, pz);
        this.rocketEuropaRig.group.rotation.set(
          -Math.PI * 0.62,
          Math.PI + 0.28,
          0.35 + Math.sin(elapsed * 11) * 0.14,
        );
        const sputter = Math.sin(elapsed * 34) > -0.2;
        this.rocketEuropaRig.ssmePlumes.forEach((p) => (p.visible = sputter));
        this.rocketEuropaRig.thrusterLight.intensity = sputter ? 2.6 : 0.2;
      } else {
        // Impact & violent ice skid to final crash rest at (0, padY + 1.9, -16)
        const skidT = (dt - 0.55) / 0.45;
        const ease = 1 - Math.pow(1 - skidT, 2.4);
        const px = THREE.MathUtils.lerp(-3.5, 0, ease);
        const bounce = Math.abs(Math.sin(skidT * Math.PI * 2.5)) * (1 - skidT) * 1.4;
        const py = THREE.MathUtils.lerp(padY + 2.6, padY + 1.9, ease) + bounce;
        const pz = THREE.MathUtils.lerp(-29, -16, ease);
        this.rocketEuropaRig.group.position.set(px, py, pz);
        this.rocketEuropaRig.group.rotation.set(
          THREE.MathUtils.lerp(-Math.PI * 0.56, -Math.PI * 0.53, ease),
          Math.PI + 0.28,
          THREE.MathUtils.lerp(0.32, 0.22, ease) + Math.sin(skidT * 20) * (1 - skidT) * 0.12,
        );
        this.rocketEuropaRig.ssmePlumes.forEach((p) => (p.visible = false));
        this.rocketEuropaRig.thrusterLight.intensity = skidT < 0.45 ? 1.8 * (1 - skidT) : 0;

        // Spawn ice/soot crash debris puffs along skid trench
        this.exhaustTimer -= delta;
        if (this.exhaustTimer <= 0 && skidT < 0.72) {
          this.exhaustTimer = 0.06;
          const puff = new THREE.Mesh(
            this.sharedExhaustGeo,
            new THREE.MeshBasicMaterial({
              color: skidT < 0.3 ? 0xf97316 : 0x94a3b8,
              transparent: true,
              opacity: 0.72,
            }),
          );
          puff.scale.setScalar(1.2 + Math.random() * 0.9);
          puff.position.set(px + (Math.random() - 0.5) * 3.5, padY + 0.8, pz - 2);
          this.europaGroup.add(puff);
          this.exhaustPuffs.push({ mesh: puff, parent: this.europaGroup, life: 0.55, maxLife: 0.55 });
        }
      }
      this.updateExhaustPuffs(delta);

      // Pop emergency crew hatch after skid
      const rampOpen = THREE.MathUtils.smoothstep(dt, 0.74, 0.95);
      this.rocketEuropaRig.rampDoor.rotation.x = rampOpen * Math.PI * 0.42;
      this.rocketEuropaRig.rampDoor.position.set(0, 11.2, 1.72 + rampOpen * 0.83);

      // Crew scrambles out near the end of the crash
      this.squadActors.forEach((rig) => {
        rig.group.visible = dt > 0.84;
      });

      const impactShake = dt >= 0.52 && dt < 0.85 ? (1 - (dt - 0.52) / 0.33) * 0.42 : 0.04;
      this.camera.position.set(
        21 - dt * 5 + harmonicTremor(elapsed, 36, 53) * impactShake,
        9.5 - dt * 2.2 + harmonicTremor(elapsed + 0.9, 31, 45) * impactShake,
        14 - dt * 2,
      );
      this.camera.lookAt(
        this.rocketEuropaRig.group.position.x,
        this.rocketEuropaRig.group.position.y + 1.5,
        this.rocketEuropaRig.group.position.z,
      );
    } else if (act === 'ambush') {
      this.setSceneVisibility('europa');
      this.updateExhaustPuffs(delta);
      const at = (this.storyTime - 29.0) / 5.0; // 0..1
      this.squadActors.forEach((rig) => {
        rig.group.visible = true;
      });

      if (this.keis.length === 0) {
        this.spawnKei('stalker');
        this.spawnKei('stalker');
        this.spawnKei('stalker');
      }

      for (const k of this.keis) {
        k.rig.group.lookAt(0, k.rig.group.position.y, 0);
        const s = Math.sin(elapsed * 6 + k.bobSeed);
        k.rig.leftArm.rotation.x = s * 0.42;
        k.rig.rightArm.rotation.x = -s * 0.42;
        if (k.rig.leftLeg && k.rig.rightLeg) {
          k.rig.leftLeg.rotation.x = -s * 0.35;
          k.rig.rightLeg.rotation.x = s * 0.35;
        }
      }

      const startPos = _v1.set(16, 8, 12);
      const endPos = _v2.set(0, groundHeightAt(0, 2) + 1.75, 2);
      this.camera.position.lerpVectors(startPos, endPos, THREE.MathUtils.smoothstep(at, 0.35, 1.0));

      const lookStart = _v3.set(0, 3, 28);
      const lookEnd = _v4.set(0, groundHeightAt(0, 2) + 1.7, 16);
      this.camera.lookAt(lookStart.lerp(lookEnd, THREE.MathUtils.smoothstep(at, 0.35, 1.0)));
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCombatGameplay();
    }
  }

  private getRescueCaption(t: number): { act: RescueAct; caption: StoryCaption; location: string } {
    if (t < 7.0) {
      const caption: StoryCaption =
        t < 3.4
          ? {
              speaker: 'Rescue Cmdr',
              role: 'Starship Rescue-01',
              accentColor: '#F59E0B',
              text: 'Europa squad, hang tight! Starship Rescue-01 & Super Heavy lifting off from Starbase Pad A now!',
            }
          : {
              speaker: 'Rescue Cmdr',
              role: 'Starship Rescue-01',
              accentColor: '#F59E0B',
              text: '33 Raptors screaming! Burning hard on emergency express trajectory to Europa!',
            };
      return { act: 'earth_launch', caption, location: 'Earth Starbase Pad A · Starship Rescue Launch' };
    }
    if (t < 15.0) {
      const caption: StoryCaption =
        t < 10.8
          ? {
              speaker: 'Joe',
              role: 'Orbital Navigator',
              accentColor: '#38BDF8',
              text: 'LOOK UP! Starship Rescue-01 is belly-flopping down through Europa’s sky!',
            }
          : t < 13.4
            ? {
                speaker: 'Darrin',
                role: 'Propulsion Engineer',
                accentColor: '#10B981',
                text: 'Raptor flip maneuver! Landing legs extended—touchdown on LZ-01!',
              }
            : {
                speaker: 'CaseOh',
                role: 'Heavy Payload Specialist',
                accentColor: '#F97316',
                text: 'THE BOARDING RAMP IS OPEN! Everybody sprint inside Starship—we’re going home!',
              };
      return { act: 'europa_landing', caption, location: 'Europa Ice Basin LZ-01 · Starship Landing' };
    }
    if (t < 22.5) {
      const caption: StoryCaption =
        t < 18.8
          ? {
              speaker: 'Rescue Cmdr',
              role: 'Starship Rescue-01',
              accentColor: '#F59E0B',
              text: 'All six strapped in! Hatch sealed—boosting out of Jovian gravity toward Earth!',
            }
          : {
              speaker: 'KreekCraft',
              role: 'Recon & Comms Lead',
              accentColor: '#EF4444',
              text: 'Jupiter is fading behind us and that blue marble dead ahead is HOME! We survived!',
            };
      return { act: 'starship_cabin', caption, location: 'Starship Rescue-01 Deck · Earth Return Transit' };
    }
    const caption: StoryCaption =
      t < 24.6
        ? {
            speaker: 'O Algo',
            role: 'Telemetry Specialist',
            accentColor: '#F59E0B',
            text: 'Earth atmospheric entry! Plasma glowing orange across the heatshield windows!',
          }
        : {
            speaker: 'Rescue Cmdr',
            role: 'Starship Rescue-01',
            accentColor: '#F59E0B',
            text: 'Final Raptor landing burn... Touchdown at Starbase Earth! Welcome home, squad!',
          };
    return {
      act: 'earth_return',
      caption,
      location: t < 24.3 ? 'Earth Atmosphere · Plasma Re-entry' : 'Earth Starbase LZ-01 · Safe Return',
    };
  }

  private updateRescueAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 28.0;
    const { act, caption } = this.getRescueCaption(this.storyTime);
    this.rescueAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      if (caption.speaker === 'Rescue Cmdr') {
        this.audio.speakCharacterLine('rescue', caption.text, true);
      } else {
        const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
        this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
      }
    }

    if (act === 'earth_launch') {
      this.setSceneVisibility('starbase');
      const lt = THREE.MathUtils.clamp(this.storyTime / 7.0, 0, 1);
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(0.95 - lt * 0.25);

      _bgWork.setHex(0x1d4ed8).lerp(_bgEnd, THREE.MathUtils.smoothstep(lt, 0.3, 0.92));
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(_bgWork);
      } else {
        this.scene.background = _bgWork.clone();
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(_bgWork);
        this.scene.fog.density = 0.004 * (1 - lt * 0.85);
      }

      this.hemiLight.intensity = 0.65;
      this.keyLight.color.setHex(0xfff1d6);
      this.keyLight.intensity = 1.65;

      // Open Mechazilla chopsticks + QD umbilical arm smoothly
      const armOpen = THREE.MathUtils.smoothstep(lt, 0.0, 0.24);
      this.starbaseTowerRig.chopstickL.rotation.y = armOpen * 0.68;
      this.starbaseTowerRig.chopstickR.rotation.y = -armOpen * 0.68;
      this.starbaseTowerRig.qdArm.rotation.y = -armOpen * 0.95;

      if (this.starshipStackRig.booster) this.starshipStackRig.booster.visible = true;
      if (this.starshipStackRig.orbitalTank) this.starshipStackRig.orbitalTank.visible = false;
      this.starshipStackRig.ship.position.y = 23.6;
      const alt = Math.pow(lt, 1.8) * 145;
      this.starshipStackRig.group.position.set(0, 3.6 + alt, 0);
      this.starshipStackRig.group.rotation.set(0, 0, -lt * 0.14);
      this.starshipStackRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipStackRig.boosterPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 1.0 + Math.sin(elapsed * 26 + idx) * 0.22;
      });
      this.starshipStackRig.thrusterLight.intensity = 4.2 + Math.sin(elapsed * 28) * 0.9;

      this.exhaustTimer -= delta;
      if (this.exhaustTimer <= 0 && alt < 60) {
        this.exhaustTimer = 0.055;
        const puff = new THREE.Mesh(
          this.sharedExhaustGeo,
          new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.65 }),
        );
        puff.scale.setScalar(1.25 + Math.random() * 0.9);
        puff.position.set((Math.random() - 0.5) * 4.2, Math.max(1.2, alt), (Math.random() - 0.5) * 4.2);
        this.starbaseGroup.add(puff);
        this.exhaustPuffs.push({ mesh: puff, parent: this.starbaseGroup, life: 0.45, maxLife: 0.45 });
      }
      this.updateExhaustPuffs(delta);

      const shake = (1 - lt * 0.6) * 0.14;
      this.targetFovOffset = Math.sin(lt * Math.PI) * 5.0;
      this.camera.position.set(
        28 + lt * 12 + harmonicTremor(elapsed, 30, 47) * shake,
        10 + alt * 0.72 + harmonicTremor(elapsed + 0.6, 26, 43) * shake * 0.6,
        34 - lt * 5,
      );
      this.camera.lookAt(0, 18 + alt, 0);
    } else if (act === 'europa_landing') {
      this.setSceneVisibility('europa');
      this.europaRescueLzGroup.visible = true;
      this.starshipEuropaRig.group.visible = true;
      this.scene.background = new THREE.Color(0x060b16);
      this.scene.fog = new THREE.FogExp2(0x0b1628, 0.0065);
      this.hemiLight.intensity = 0.52;
      this.keyLight.color.setHex(0xffdfb8);
      this.keyLight.intensity = 1.35;

      const et = THREE.MathUtils.clamp((this.storyTime - 7.0) / 8.0, 0, 1);
      const lzX = 16;
      const lzZ = -6;
      const lzY = groundHeightAt(lzX, lzZ);
      const shipGroup = this.starshipEuropaRig.group;
      shipGroup.rotation.order = 'YXZ';

      if (et < 0.5) {
        // Belly-flop descent toward Europa LZ-01
        const bt = et / 0.5;
        this.audio.setRocketRumbleLevel(0.28);
        shipGroup.position.set(
          THREE.MathUtils.lerp(42, lzX + 3.2, bt),
          THREE.MathUtils.lerp(lzY + 58, lzY + 15.5, bt),
          THREE.MathUtils.lerp(-46, lzZ - 3.0, bt),
        );
        shipGroup.rotation.set(-Math.PI * 0.44, -0.58, 0.08);
        this.starshipEuropaRig.fwdFlapL.rotation.z = 0.55;
        this.starshipEuropaRig.fwdFlapR.rotation.z = -0.55;
        this.starshipEuropaRig.aftFlapL.rotation.z = 0.35;
        this.starshipEuropaRig.aftFlapR.rotation.z = -0.35;
        this.starshipEuropaRig.raptorPlumes.forEach((p) => (p.visible = false));
        this.starshipEuropaRig.thrusterLight.intensity = 0;
        this.starshipEuropaRig.landingLegs.forEach((l) => l.scale.setScalar(0.01));
        this.starshipEuropaRig.boardingRamp.rotation.x = 0;

        this.camera.position.set(3.5 - bt * 2, lzY + 4.2, 8.5 - bt * 2);
        this.camera.lookAt(shipGroup.position.x, shipGroup.position.y + 2, shipGroup.position.z);
      } else if (et < 0.8) {
        // Flip upright & fire Raptors for powered landing
        const ft = (et - 0.5) / 0.3;
        const ease = THREE.MathUtils.smoothstep(ft, 0, 1);
        this.audio.startRocketRumble();
        this.audio.setRocketRumbleLevel(0.88 - ft * 0.3);

        shipGroup.position.set(
          THREE.MathUtils.lerp(lzX + 3.2, lzX, ease),
          THREE.MathUtils.lerp(lzY + 15.5, lzY + 1.85, ease),
          THREE.MathUtils.lerp(lzZ - 3.0, lzZ, ease),
        );
        shipGroup.rotation.set(
          THREE.MathUtils.lerp(-Math.PI * 0.44, 0, ease),
          -0.62,
          THREE.MathUtils.lerp(0.08, 0, ease),
        );
        const flapFold = 1 - ease;
        this.starshipEuropaRig.fwdFlapL.rotation.z = 0.28 + flapFold * 0.27;
        this.starshipEuropaRig.fwdFlapR.rotation.z = -0.28 - flapFold * 0.27;
        this.starshipEuropaRig.aftFlapL.rotation.z = flapFold * 0.35;
        this.starshipEuropaRig.aftFlapR.rotation.z = -flapFold * 0.35;

        const legScale = 0.01 + 0.99 * THREE.MathUtils.smoothstep(ft, 0.25, 0.85);
        this.starshipEuropaRig.landingLegs.forEach((l) => l.scale.setScalar(legScale));
        this.starshipEuropaRig.raptorPlumes.forEach((p, idx) => {
          p.visible = idx < 3; // 3 Sea-level center landing Raptors
          p.scale.y = 0.85 + Math.sin(elapsed * 30 + idx) * 0.2;
        });
        this.starshipEuropaRig.thrusterLight.intensity = 3.6;

        this.exhaustTimer -= delta;
        if (this.exhaustTimer <= 0 && ft > 0.35) {
          this.exhaustTimer = 0.06;
          const icePuff = new THREE.Mesh(
            this.sharedExhaustGeo,
            new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 }),
          );
          icePuff.scale.setScalar(1.2 + Math.random() * 0.8);
          icePuff.position.set(lzX + (Math.random() - 0.5) * 4.5, lzY + 0.55, lzZ + (Math.random() - 0.5) * 4.5);
          this.europaGroup.add(icePuff);
          this.exhaustPuffs.push({ mesh: icePuff, parent: this.europaGroup, life: 0.52, maxLife: 0.52 });
        }

        const shake = (1 - ft) * 0.13;
        this.camera.position.set(
          1.5 + harmonicTremor(elapsed, 34, 48) * shake,
          lzY + 4.8 + harmonicTremor(elapsed + 0.8, 28, 43) * shake,
          9.5,
        );
        this.camera.lookAt(lzX, lzY + 6.5 - ft * 2.5, lzZ);
      } else {
        // Touchdown! Ramp opens & crewmates sprint inside Starship
        const rt = (et - 0.8) / 0.2;
        this.audio.stopRocketRumble();
        shipGroup.position.set(lzX, lzY + 1.85, lzZ);
        shipGroup.rotation.set(0, -0.62, 0);
        this.starshipEuropaRig.landingLegs.forEach((l) => l.scale.setScalar(1));
        this.starshipEuropaRig.raptorPlumes.forEach((p) => (p.visible = false));
        this.starshipEuropaRig.thrusterLight.intensity = 0;

        const rampOpen = THREE.MathUtils.smoothstep(rt, 0.04, 0.45);
        this.starshipEuropaRig.boardingRamp.rotation.x = rampOpen * Math.PI * 0.62;

        // Crew sprints toward boarding ramp entrance
        const sprintT = THREE.MathUtils.smoothstep(rt, 0.25, 0.98);
        CREW_MANIFEST.forEach((member, idx) => {
          const rig = this.squadActors.get(member.id);
          const anchor = this.squadCombatAnchors.get(member.id);
          if (!rig || !anchor) return;
          const destX = lzX - 1.3 + (idx - 2) * 0.45;
          const destZ = lzZ - 1.8 + (idx % 2) * 0.5;
          const cx = THREE.MathUtils.lerp(anchor.x, destX, sprintT);
          const cz = THREE.MathUtils.lerp(anchor.z, destZ, sprintT);
          const cy = groundHeightAt(cx, cz);
          rig.group.position.set(cx, cy, cz);
          rig.group.lookAt(lzX, cy, lzZ);
          const swing = sprintT > 0.02 && sprintT < 0.96 ? Math.sin(elapsed * 12 + idx) * 0.65 : 0;
          rig.leftLeg.rotation.x = swing;
          rig.rightLeg.rotation.x = -swing;
          rig.group.visible = sprintT < 0.95;
        });

        this.camera.position.set(4.5 + rt * 3.5, lzY + 3.6, 5.5 - rt * 3.0);
        this.camera.lookAt(lzX - 1.5, lzY + 3.2, lzZ - 1.2);
      }
      this.updateExhaustPuffs(delta);
    } else if (act === 'starship_cabin') {
      this.setSceneVisibility('starship_cabin');
      this.audio.stopRocketRumble();
      const ct = THREE.MathUtils.clamp((this.storyTime - 15.0) / 7.5, 0, 1);

      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0008);
      this.hemiLight.intensity = 0.45;
      this.keyLight.intensity = 1.1;

      this.starshipCabinRig.reentryGlowMeshes.forEach((m) => (m.visible = false));
      this.starshipCabinRig.plasmaLight.intensity = 0;

      // Exterior Jupiter recedes & Earth looms closer ahead through curved windows
      this.starshipCabinRig.exteriorJupiter.scale.setScalar(1.3 - ct * 0.72);
      this.starshipCabinRig.exteriorJupiter.rotation.y = elapsed * 0.06;
      this.starshipCabinRig.exteriorEarth.scale.setScalar(0.45 + ct * 1.15);
      this.starshipCabinRig.exteriorEarth.rotation.y = elapsed * 0.08;
      this.starshipCabinRig.holoShipMarker.position.x = THREE.MathUtils.lerp(-0.68, 0.68, ct);

      this.starshipCabinRig.consoleScreens.forEach((scr, i) => {
        (scr.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + Math.sin(elapsed * 3.5 + i) * 0.2;
      });

      // Animate Rescue Commander + 5 seated crewmates conversing & cheering
      this.rescueCommanderRig.head.rotation.y = Math.sin(elapsed * 1.7) * 0.22;
      this.rescueCommanderRig.leftArm.rotation.x = Math.sin(elapsed * 3.2) * 0.14;
      CREW_MANIFEST.forEach((m, idx) => {
        const rig = this.starshipCabinCrew.get(m.id);
        if (!rig) return;
        rig.head.rotation.y = Math.sin(elapsed * 2.1 + idx * 1.4) * 0.28;
        rig.head.rotation.x = Math.sin(elapsed * 2.8 + idx) * 0.08;
        rig.leftArm.rotation.x = -0.35 + Math.sin(elapsed * 4.5 + idx) * 0.24;
      });

      const seat = this.starshipCabinRig.playerSeatPos;
      this.camera.position.set(seat.x, 1.48 + Math.sin(elapsed * 2.0) * 0.012, seat.z + 0.04);
      _euler.set(0.03 + this.rescueSeatPitch, this.rescueSeatYaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
    } else if (act === 'earth_return') {
      if (this.storyTime < 24.3) {
        // Fiery orange plasma re-entry from inside Starship cabin!
        this.setSceneVisibility('starship_cabin');
        this.audio.startRocketRumble();
        this.audio.setRocketRumbleLevel(0.62);
        const pt = (this.storyTime - 22.5) / 1.8;

        this.scene.background = new THREE.Color(0x1f0c05);
        this.scene.fog = new THREE.FogExp2(0x2d1208, 0.003);
        this.starshipCabinRig.reentryGlowMeshes.forEach((m, idx) => {
          m.visible = true;
          m.scale.x = 1.45 + Math.sin(elapsed * 24 + idx) * 0.22;
        });
        this.starshipCabinRig.plasmaLight.intensity = 3.8 + Math.sin(elapsed * 28) * 1.4;
        this.starshipCabinRig.holoShipMarker.position.x = 0.72;

        const seat = this.starshipCabinRig.playerSeatPos;
        const shake = 0.024 + pt * 0.022;
        this.camera.position.set(
          seat.x + harmonicTremor(elapsed, 41, 57) * shake,
          1.48 + harmonicTremor(elapsed + 0.5, 37, 53) * shake,
          seat.z + 0.04,
        );
        _euler.set(0.03 + this.rescueSeatPitch, this.rescueSeatYaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(_euler);
      } else {
        // Outside daylight touchdown back on Earth Starbase LZ-01!
        this.setSceneVisibility('starbase');
        const lt = THREE.MathUtils.clamp((this.storyTime - 24.3) / 3.7, 0, 1);
        this.audio.setRocketRumbleLevel(lt < 0.85 ? 0.72 * (1 - lt * 0.5) : 0);
        if (lt >= 0.88) this.audio.stopRocketRumble();

        this.scene.background = new THREE.Color(0x2563eb);
        this.scene.fog = new THREE.FogExp2(0x38bdf8, 0.0028);
        this.hemiLight.intensity = 0.78;
        this.keyLight.color.setHex(0xfffbeb);
        this.keyLight.intensity = 1.85;

        if (this.starshipStackRig.booster) this.starshipStackRig.booster.visible = false;
        this.starshipStackRig.ship.position.y = 0;
        this.starshipStackRig.boosterPlumes.forEach((p) => (p.visible = false));

        const ease = 1 - Math.pow(1 - lt, 2.2);
        this.starshipStackRig.group.position.set(
          THREE.MathUtils.lerp(9.5, 11.2, ease),
          THREE.MathUtils.lerp(66, 2.35, ease),
          THREE.MathUtils.lerp(-5, 0, ease),
        );
        this.starshipStackRig.group.rotation.set(0, -0.35, THREE.MathUtils.lerp(0.32, 0, ease));

        const legScale = 0.01 + 0.99 * THREE.MathUtils.smoothstep(lt, 0.25, 0.7);
        this.starshipStackRig.landingLegs.forEach((l) => l.scale.setScalar(legScale));

        const burning = lt < 0.88;
        this.starshipStackRig.raptorPlumes.forEach((p, idx) => {
          p.visible = burning && idx < 3;
          p.scale.y = 0.9 + Math.sin(elapsed * 30 + idx) * 0.2;
        });
        this.starshipStackRig.thrusterLight.intensity = burning ? 3.5 : 0;

        this.exhaustTimer -= delta;
        if (this.exhaustTimer <= 0 && lt > 0.45 && lt < 0.9) {
          this.exhaustTimer = 0.06;
          const puff = new THREE.Mesh(
            this.sharedExhaustGeo,
            new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.65 }),
          );
          puff.scale.setScalar(1.3 + Math.random() * 0.9);
          puff.position.set(11.2 + (Math.random() - 0.5) * 4.5, 0.9, (Math.random() - 0.5) * 4.5);
          this.starbaseGroup.add(puff);
          this.exhaustPuffs.push({ mesh: puff, parent: this.starbaseGroup, life: 0.48, maxLife: 0.48 });
        }
        this.updateExhaustPuffs(delta);

        this.camera.position.set(27, 8.5, 25);
        this.camera.lookAt(
          this.starshipStackRig.group.position.x - 1.5,
          this.starshipStackRig.group.position.y + 8.5,
          this.starshipStackRig.group.position.z,
        );
      }
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishRescueToVictory();
    }
  }

  private animateCabinDetails(elapsed: number): void {
    // Microgravity floating datapads & pulsing displays
    this.cabinRig.floatingProps.forEach((prop, i) => {
      prop.position.y = 1.75 + Math.sin(elapsed * 1.4 + i * 2.1) * 0.12;
      prop.rotation.y = elapsed * 0.35 + i;
      prop.rotation.x = 0.25 + Math.sin(elapsed * 1.1 + i) * 0.12;
    });

    this.cabinRig.consoleScreens.forEach((scr, i) => {
      const mat = scr.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.85 + Math.sin(elapsed * 3.5 + i * 1.4) * 0.2;
    });

    this.applyShuttleStationVisuals(elapsed);
  }

  private applyShuttleStationVisuals(elapsed: number): void {
    for (const task of this.shuttleTasks) {
      const rig = this.cabinRig.stations[task.id];
      if (!rig) continue;

      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      const pulse = 1.0 + Math.sin(elapsed * 4) * 0.08;
      rig.holoRing.scale.setScalar(done ? 1.12 : pulse);

      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.5 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.beaconLight.intensity = done ? 1.5 : 0.9 + tNorm * 0.5;

      if (task.id === 'nav_align' && rig.animParts.length >= 3) {
        const speed = 0.7 + tNorm * 3.2;
        rig.animParts[0].rotation.x = elapsed * speed;
        rig.animParts[1].rotation.y = elapsed * speed * 1.3;
        rig.animParts[2].rotation.y = elapsed * 0.8;
      } else if (task.id === 'o2_pressure' && rig.animParts.length >= 1) {
        rig.animParts[0].rotation.x = tNorm * Math.PI * 4;
      } else if (task.id === 'comms_array' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.y = elapsed * (0.9 + tNorm * 3.0);
        rig.animParts[1].scale.y = 0.85 + Math.sin(elapsed * 5) * 0.15;
      } else if (task.id === 'coolant_routing') {
        rig.animParts.forEach((pivot, bIdx) => {
          const threshold = (bIdx + 1) * 25;
          const flipped = task.progress >= threshold;
          pivot.rotation.z = THREE.MathUtils.lerp(pivot.rotation.z, flipped ? 0.55 : -0.55, 0.25);
        });
      } else if (task.id === 'thruster_trim') {
        rig.animParts.forEach((pod, idx) => {
          const lit = tNorm >= (idx + 1) / 3.2;
          pod.scale.setScalar(lit ? 1.25 + Math.sin(elapsed * 7 + idx) * 0.14 : 0.72);
        });
      } else if (task.id === 'armory_prep' && rig.animParts.length >= 2) {
        rig.animParts[0].position.x = -0.48 - tNorm * 0.62;
        rig.animParts[1].position.x = 0.48 + tNorm * 0.62;
      }
    }
  }

  private getCh2StoryCaption(t: number): { act: Ch2StoryAct; caption: StoryCaption; location: string } {
    if (t < 6.2) {
      const caption: StoryCaption =
        t < 3.0
          ? {
              speaker: 'Joe',
              role: 'Orbital Navigator',
              accentColor: '#38BDF8',
              text: 'Chapter 2 ignition! Mars Starship & Orbital Drop Fuel Tank lifting off from Earth Starbase!',
            }
          : {
              speaker: 'Darrin',
              role: 'Propulsion Engineer',
              accentColor: '#10B981',
              text: 'Super Heavy tearing through Earth clouds—locking Mars Hohmann transfer corridor!',
            };
      return { act: 'ch2_earth_launch', caption, location: 'Earth Starbase Pad B · Mars Starship Launch' };
    }
    if (t < 12.0) {
      const caption: StoryCaption =
        t < 9.1
          ? {
              speaker: 'O Algo',
              role: 'Telemetry Specialist',
              accentColor: '#F59E0B',
              text: 'Earth orbit reached! External drop fuel tank empty—firing pyro bolts for tank separation!',
            }
          : {
              speaker: 'CaseOh',
              role: 'Heavy Payload Specialist',
              accentColor: '#F97316',
              text: 'Empty fuel tank tumbling away cleanly! Six Raptors lit—accelerating toward Mars!',
            };
      return { act: 'ch2_orbit_sep', caption, location: 'Low Earth Orbit · Empty Fuel Tank Separation' };
    }
    const caption: StoryCaption = {
      speaker: 'KreekCraft',
      role: 'Recon & Comms Lead',
      accentColor: '#EF4444',
      text: 'Cruise burn locked on the Red Planet! Unbuckle for Starship galley, hydro-seeds & exterior EVA checks!',
    };
    return { act: 'ch2_mars_transit', caption, location: 'Deep Space Transit · Approaching Mars' };
  }

  private getCh2ArrivalCaption(t: number): { caption: StoryCaption; location: string } {
    if (t < 3.8) {
      return {
        caption: {
          speaker: 'Darrin',
          role: 'Propulsion Engineer',
          accentColor: '#10B981',
          text: 'Mars atmospheric entry complete! Flipping upright over Red Canyon—Ares-01 Futuristic Base spotted ahead!',
        },
        location: 'Mars Descent · Approaching Ares-01 Base',
      };
    }
    if (t < 6.8) {
      return {
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'Landing legs down! Firing Raptors through red Martian dust—smooth touchdown beside the base!',
        },
        location: 'Mars LZ · Powered Starship Touchdown',
      };
    }
    return {
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#38BDF8',
        text: 'Boarding ramp lowered! Squad, sprint inside Ares-01 Mars Base to bring the colony systems online!',
      },
      location: 'Ares-01 Mars Base · Airlock Entry',
    };
  }

  private updateCh2Title(delta: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    this.setSceneVisibility('void');
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = null;
    if (!this.mpEnabled && this.storyTime >= 2.4) {
      this.enterCh2StoryLocal(0, false);
    }
  }

  private updateCh2StoryAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const { act, caption } = this.getCh2StoryCaption(this.storyTime);
    this.ch2StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    if (!this.mpEnabled && !this.tasksCompleted && this.storyTime >= 15.5) {
      this.storyTime = 15.5;
      this.beginCh2ShipTasksPhase();
      return;
    }

    if (act === 'ch2_earth_launch') {
      this.setSceneVisibility('starbase');
      const lt = THREE.MathUtils.clamp(this.storyTime / 6.2, 0, 1);
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(0.95 - lt * 0.25);

      _bgWork.setHex(0x1e40af).lerp(_bgEnd, THREE.MathUtils.smoothstep(lt, 0.3, 0.92));
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(_bgWork);
      } else {
        this.scene.background = _bgWork.clone();
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(_bgWork);
        this.scene.fog.density = 0.004 * (1 - lt * 0.85);
      }

      this.hemiLight.intensity = 0.65;
      this.keyLight.color.setHex(0xfff1d6);
      this.keyLight.intensity = 1.65;

      const armOpen = THREE.MathUtils.smoothstep(lt, 0.0, 0.24);
      this.starbaseTowerRig.chopstickL.rotation.y = armOpen * 0.68;
      this.starbaseTowerRig.chopstickR.rotation.y = -armOpen * 0.68;
      this.starbaseTowerRig.qdArm.rotation.y = -armOpen * 0.95;

      if (this.starshipStackRig.booster) this.starshipStackRig.booster.visible = true;
      if (this.starshipStackRig.orbitalTank) this.starshipStackRig.orbitalTank.visible = true;
      this.starshipStackRig.ship.position.y = 23.6;
      const alt = Math.pow(lt, 1.8) * 145;
      this.starshipStackRig.group.position.set(0, 3.6 + alt, 0);
      this.starshipStackRig.group.rotation.set(0, 0, -lt * 0.14);
      this.starshipStackRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipStackRig.boosterPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 1.0 + Math.sin(elapsed * 26 + idx) * 0.22;
      });
      this.starshipStackRig.thrusterLight.intensity = 4.2 + Math.sin(elapsed * 28) * 0.9;

      this.exhaustTimer -= delta;
      if (this.exhaustTimer <= 0 && alt < 60) {
        this.exhaustTimer = 0.055;
        const puff = new THREE.Mesh(
          this.sharedExhaustGeo,
          new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.65 }),
        );
        puff.scale.setScalar(1.25 + Math.random() * 0.9);
        puff.position.set((Math.random() - 0.5) * 4.2, Math.max(1.2, alt), (Math.random() - 0.5) * 4.2);
        this.starbaseGroup.add(puff);
        this.exhaustPuffs.push({ mesh: puff, parent: this.starbaseGroup, life: 0.45, maxLife: 0.45 });
      }
      this.updateExhaustPuffs(delta);

      const shake = (1 - lt * 0.6) * 0.14;
      this.targetFovOffset = Math.sin(lt * Math.PI) * 5.0;
      this.camera.position.set(
        28 + lt * 12 + harmonicTremor(elapsed, 30, 47) * shake,
        10 + alt * 0.72 + harmonicTremor(elapsed + 0.4, 26, 42) * shake * 0.6,
        34 - lt * 5,
      );
      this.camera.lookAt(0, 18 + alt, 0);
    } else if (act === 'ch2_orbit_sep') {
      this.setSceneVisibility('orbit');
      this.orbitShuttleRig.group.visible = false;
      this.marsOrbitStarshipRig.group.visible = true;

      const st = THREE.MathUtils.clamp((this.storyTime - 6.2) / 5.8, 0, 1);
      this.audio.setRocketRumbleLevel(0.28 + THREE.MathUtils.smoothstep(st, 0.35, 0.8) * 0.22);
      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0008);
      this.earthOrbitMesh.rotation.y = elapsed * 0.018;

      const sep = THREE.MathUtils.smoothstep(st, 0.22, 0.92);
      const popFlash = st > 0.2 && st < 0.35 ? 1 - (st - 0.2) / 0.15 : 0;
      this.orbitSepFlash.intensity = popFlash * 6.5;

      this.marsOrbitStarshipRig.group.rotation.order = 'YXZ';
      this.marsOrbitStarshipRig.group.rotation.set(-Math.PI * 0.42, 0.56, 0.12);
      this.marsOrbitStarshipRig.group.position.set(-2 + sep * 4.8, 3.8 + sep * 1.4, -2 - sep * 4.5);

      const raptorsLit = st >= 0.42;
      this.marsOrbitStarshipRig.raptorPlumes.forEach((p, idx) => {
        p.visible = raptorsLit;
        p.scale.y = 0.95 + Math.sin(elapsed * 26 + idx) * 0.2;
      });
      this.marsOrbitStarshipRig.thrusterLight.intensity = raptorsLit ? 3.2 : 0.35;

      if (this.marsOrbitStarshipRig.orbitalTank) {
        this.marsOrbitStarshipRig.orbitalTank.position.set(
          0,
          2.6 - sep * 12.5,
          -3.45 - sep * 15,
        );
        this.marsOrbitStarshipRig.orbitalTank.rotation.set(sep * 1.15, sep * 0.35, sep * 0.45);
      }

      this.camera.position.set(14 - st * 3.5, 6.8 + st * 1.2, 12 - st * 4.5);
      this.camera.lookAt(0, 1.5 - sep * 1.2, -5);
    } else {
      // ch2_mars_transit
      this.setSceneVisibility('space');
      this.configureSpacePlanets(2);
      this.audio.setRocketRumbleLevel(0.24);
      const ct = THREE.MathUtils.clamp((this.storyTime - 12.0) / 3.5, 0, 1);

      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0009);

      this.spaceMarsMesh.rotation.y = elapsed * 0.06;
      this.spaceEarthRecedingMesh.rotation.y = elapsed * 0.04;

      this.spaceMarsStarshipRig.group.position.set(-14 + ct * 22, -2 + ct * 3.2, 10 - ct * 34);
      this.spaceMarsStarshipRig.group.rotation.order = 'YXZ';
      this.spaceMarsStarshipRig.group.rotation.set(-Math.PI * 0.42, -0.45, -0.08);
      this.spaceMarsStarshipRig.raptorPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 0.9 + Math.sin(elapsed * 26 + idx) * 0.2;
      });
      this.spaceMarsStarshipRig.thrusterLight.intensity = 2.8;

      this.camera.position.set(15 - ct * 9, 4.5 - ct * 1.2, 16 - ct * 14);
      this.camera.lookAt(8, 2, -62);
    }
  }

  private updateCh2MarsArrival(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 9.5;
    const { caption } = this.getCh2ArrivalCaption(this.storyTime);
    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('mars_surface');
    this.scene.background = new THREE.Color(0x7c2d12);
    this.scene.fog = new THREE.FogExp2(0x9a3412, 0.0052);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xffedd5);
    this.keyLight.intensity = 1.68;

    const et = THREE.MathUtils.clamp(this.storyTime / totalDuration, 0, 1);
    const padX = 18;
    const padZ = -12;
    const padY = marsGroundHeightAt(padX, padZ);
    const shipGroup = this.starshipMarsRig.group;
    shipGroup.rotation.order = 'YXZ';

    if (this.marsDustPoints) this.marsDustPoints.rotation.y = elapsed * 0.02;
    this.marsBaseStructureRig.radarDish.rotation.y = Math.sin(elapsed * 0.6) * 0.9;

    if (et < 0.42) {
      const bt = et / 0.42;
      this.audio.setRocketRumbleLevel(0.28);
      shipGroup.position.set(
        THREE.MathUtils.lerp(46, padX + 3.5, bt),
        THREE.MathUtils.lerp(padY + 56, padY + 16, bt),
        THREE.MathUtils.lerp(-44, padZ - 3.5, bt),
      );
      shipGroup.rotation.set(-Math.PI * 0.44, -0.65, 0.08);
      this.starshipMarsRig.fwdFlapL.rotation.z = 0.55;
      this.starshipMarsRig.fwdFlapR.rotation.z = -0.55;
      this.starshipMarsRig.aftFlapL.rotation.z = 0.35;
      this.starshipMarsRig.aftFlapR.rotation.z = -0.35;
      this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipMarsRig.thrusterLight.intensity = 0;
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(0.01));
      this.starshipMarsRig.boardingRamp.rotation.x = 0;

      this.camera.position.set(-4 + bt * 6, padY + 6.5, 16 - bt * 4);
      this.camera.lookAt(shipGroup.position.x * 0.6, shipGroup.position.y + 1.5, shipGroup.position.z * 0.7);
    } else if (et < 0.74) {
      const ft = (et - 0.42) / 0.32;
      const ease = THREE.MathUtils.smoothstep(ft, 0, 1);
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(0.86 - ft * 0.3);

      shipGroup.position.set(
        THREE.MathUtils.lerp(padX + 3.5, padX, ease),
        THREE.MathUtils.lerp(padY + 16, padY + 1.85, ease),
        THREE.MathUtils.lerp(padZ - 3.5, padZ, ease),
      );
      shipGroup.rotation.set(THREE.MathUtils.lerp(-Math.PI * 0.44, 0, ease), -0.65, THREE.MathUtils.lerp(0.08, 0, ease));
      const flapFold = 1 - ease;
      this.starshipMarsRig.fwdFlapL.rotation.z = 0.28 + flapFold * 0.27;
      this.starshipMarsRig.fwdFlapR.rotation.z = -0.28 - flapFold * 0.27;
      this.starshipMarsRig.aftFlapL.rotation.z = flapFold * 0.35;
      this.starshipMarsRig.aftFlapR.rotation.z = -flapFold * 0.35;

      const legScale = 0.01 + 0.99 * THREE.MathUtils.smoothstep(ft, 0.25, 0.85);
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(legScale));
      this.starshipMarsRig.raptorPlumes.forEach((p, idx) => {
        p.visible = idx < 3;
        p.scale.y = 0.85 + Math.sin(elapsed * 30 + idx) * 0.2;
      });
      this.starshipMarsRig.thrusterLight.intensity = 3.6;

      this.exhaustTimer -= delta;
      if (this.exhaustTimer <= 0 && ft > 0.35) {
        this.exhaustTimer = 0.06;
        const dustPuff = new THREE.Mesh(
          this.sharedExhaustGeo,
          new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.65 }),
        );
        dustPuff.scale.setScalar(1.25 + Math.random() * 0.85);
        dustPuff.position.set(padX + (Math.random() - 0.5) * 4.5, padY + 0.55, padZ + (Math.random() - 0.5) * 4.5);
        this.marsSurfaceGroup.add(dustPuff);
        this.exhaustPuffs.push({ mesh: dustPuff, parent: this.marsSurfaceGroup, life: 0.52, maxLife: 0.52 });
      }

      const shake = (1 - ft) * 0.13;
      this.camera.position.set(
        3 + harmonicTremor(elapsed, 34, 49) * shake,
        padY + 5.2 + harmonicTremor(elapsed + 0.7, 29, 44) * shake,
        12,
      );
      this.camera.lookAt(padX - 4, padY + 5.5 - ft * 2, padZ - 2);
    } else {
      const rt = (et - 0.74) / 0.26;
      this.audio.stopRocketRumble();
      shipGroup.position.set(padX, padY + 1.85, padZ);
      shipGroup.rotation.set(0, -0.65, 0);
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
      this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipMarsRig.thrusterLight.intensity = 0;

      const rampOpen = THREE.MathUtils.smoothstep(rt, 0.04, 0.42);
      this.starshipMarsRig.boardingRamp.rotation.x = rampOpen * Math.PI * 0.62;

      // Squad sprints from Starship across Mars sand into Ares-01 Mars Base airlock at (0, y, -5)
      const sprintT = THREE.MathUtils.smoothstep(rt, 0.2, 0.96);
      CREW_MANIFEST.forEach((member, idx) => {
        const rig = this.squadActors.get(member.id);
        if (!rig) return;
        const sx = padX - 1.5 + (idx - 2) * 0.5;
        const sz = padZ + 2.2;
        const destX = (idx - 2) * 0.8;
        const destZ = -5.5;
        const cx = THREE.MathUtils.lerp(sx, destX, sprintT);
        const cz = THREE.MathUtils.lerp(sz, destZ, sprintT);
        const cy = marsGroundHeightAt(cx, cz);
        rig.group.position.set(cx, cy, cz);
        rig.group.lookAt(0, cy, -16);
        const swing = sprintT > 0.02 && sprintT < 0.96 ? Math.sin(elapsed * 12 + idx) * 0.65 : 0;
        rig.leftLeg.rotation.x = swing;
        rig.rightLeg.rotation.x = -swing;
        rig.group.visible = sprintT < 0.95;
      });

      this.camera.position.set(8 - rt * 6, padY + 4.2, 8 - rt * 3);
      this.camera.lookAt(0, padY + 3.2, -13);
    }

    this.updateExhaustPuffs(delta);

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.resetTasksList(INITIAL_CH2_BASE_TASKS);
      this.beginCh2BaseTasksPhase();
    }
  }

  private getCh3StoryCaption(t: number): { act: Ch3StoryAct; caption: StoryCaption; location: string } {
    if (t < 3.6) {
      return {
        act: 'ch3_mars_colony_title',
        caption: {
          speaker: 'Joe',
          role: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Mars Colony Ares-01 alert! Kei warfleet detected heading straight for Earth—astronauts boarding Starship!',
        },
        location: 'Mars Colony · Ares-01 Base Launchpad',
      };
    }
    if (t < 9.5) {
      const caption: StoryCaption =
        t < 6.6
          ? {
              speaker: 'CaseOh',
              role: 'Heavy Payload Specialist',
              accentColor: '#F97316',
              text: 'All six astronauts strapped in! Raptor engines roaring across the Martian colony—LIFT OFF!',
            }
          : {
              speaker: 'Darrin',
              role: 'Propulsion Engineer',
              accentColor: '#10B981',
              text: 'Clearing Mars sky at full thrust—burning hard toward Earth to intercept the Kei fleet!',
            };
      return {
        act: 'ch3_mars_launch',
        caption,
        location: 'Mars Colony Launch · Bound for Earth Defense',
      };
    }
    const caption: StoryCaption =
      t < 12.6
        ? {
            speaker: 'KreekCraft',
            role: 'Recon & Comms Lead',
            accentColor: '#EF4444',
            text: 'Earth orbit reached! Opening Starship bay—deploying into six Astro-Fighter spaceships!',
          }
        : {
            speaker: 'O Algo',
            role: 'Telemetry Specialist',
            accentColor: '#F59E0B',
            text: 'Squadron separated cleanly! Kei vanguard closing on Earth—weapons free, pilots!',
          };
    return {
      act: 'ch3_earth_orbit_deploy',
      caption,
      location: 'Earth Orbit · Squadron Fighter Separation',
    };
  }

  private getCh3ReturnCaption(t: number): { act: Ch3ReturnAct; caption: StoryCaption; location: string } {
    if (t < 4.5) {
      return {
        act: 'ch3_space_regroup',
        caption: {
          speaker: 'Joe',
          role: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Kei Mothership destroyed! Earth is saved—forming Delta V-wing formation to return to our Mars Base!',
        },
        location: 'Earth Orbit · Earth Saved · Heading Home to Mars',
      };
    }
    const caption: StoryCaption =
      t < 7.5
        ? {
            speaker: 'Darrin',
            role: 'Propulsion Engineer',
            accentColor: '#10B981',
            text: 'Entering Martian airspace—Ares-01 Mars Base landing pads lit up ahead!',
          }
        : {
            speaker: 'CaseOh',
            role: 'Heavy Payload Specialist',
            accentColor: '#F97316',
            text: 'All six Astro-Fighters touched down safely at Mars Base! Mission complete, squad!',
          };
    return {
      act: 'ch3_mars_landing',
      caption,
      location: 'Mars Base Ares-01 · Squadron Touchdown',
    };
  }

  private updateCh3StoryAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 15.5;
    const { act, caption } = this.getCh3StoryCaption(this.storyTime);
    this.ch3StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    const padX = 18;
    const padZ = -12;
    const padY = marsGroundHeightAt(padX, padZ);

    if (act === 'ch3_mars_colony_title') {
      this.setSceneVisibility('mars_surface');
      this.audio.stopRocketRumble();
      this.scene.background = new THREE.Color(0x8a3415);
      this.scene.fog = new THREE.FogExp2(0x9a3412, 0.0046);
      this.hemiLight.intensity = 0.78;
      this.keyLight.color.setHex(0xffedd5);
      this.keyLight.intensity = 1.78;
      if (this.marsDustPoints) this.marsDustPoints.rotation.y = elapsed * 0.02;
      this.marsBaseStructureRig.radarDish.rotation.y = Math.sin(elapsed * 0.7) * 0.9;

      const tNorm = THREE.MathUtils.clamp(this.storyTime / 3.6, 0, 1);
      this.starshipMarsRig.group.position.set(padX, padY + 1.85, padZ);
      this.starshipMarsRig.group.rotation.set(0, -0.65, 0);
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
      this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipMarsRig.thrusterLight.intensity = 0;
      this.starshipMarsRig.boardingRamp.rotation.x = Math.PI * 0.58 * (1 - THREE.MathUtils.smoothstep(tNorm, 0.65, 0.98));

      // Astronauts sprint from Mars Base toward Starship boarding ramp
      const sprintT = THREE.MathUtils.smoothstep(tNorm, 0.15, 0.88);
      CREW_MANIFEST.forEach((member, idx) => {
        const rig = this.squadActors.get(member.id);
        if (!rig) return;
        const sx = (idx - 2) * 1.4;
        const sz = -4.2;
        const cx = THREE.MathUtils.lerp(sx, padX - 1.2 + (idx - 2) * 0.35, sprintT);
        const cz = THREE.MathUtils.lerp(sz, padZ + 1.8, sprintT);
        const cy = marsGroundHeightAt(cx, cz);
        rig.group.position.set(cx, cy, cz);
        rig.group.lookAt(padX, cy, padZ);
        const swing = Math.sin(elapsed * 11 + idx) * 0.6;
        rig.leftLeg.rotation.x = swing;
        rig.rightLeg.rotation.x = -swing;
        rig.group.visible = sprintT < 0.92;
      });

      this.camera.position.set(-4 + tNorm * 5, padY + 7.5, 16 - tNorm * 3);
      this.camera.lookAt(6, padY + 5.2, -14);
    } else if (act === 'ch3_mars_launch') {
      this.setSceneVisibility('mars_surface');
      const lt = THREE.MathUtils.clamp((this.storyTime - 3.6) / 5.9, 0, 1);
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(0.95 - lt * 0.25);

      const _marsSky = new THREE.Color(0x8a3415).lerp(new THREE.Color(0x03060f), THREE.MathUtils.smoothstep(lt, 0.25, 0.92));
      this.scene.background = _marsSky;
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(_marsSky);
        this.scene.fog.density = 0.0046 * (1 - lt * 0.85);
      }

      this.squadActors.forEach((rig) => (rig.group.visible = false));
      const alt = Math.pow(lt, 1.85) * 145;
      this.starshipMarsRig.group.position.set(padX, padY + 1.85 + alt, padZ - lt * 12);
      this.starshipMarsRig.group.rotation.set(-lt * 0.16, -0.65, -lt * 0.12);
      this.starshipMarsRig.boardingRamp.rotation.x = 0;
      const legScale = Math.max(0.01, 1 - THREE.MathUtils.smoothstep(lt, 0.08, 0.32));
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(legScale));
      this.starshipMarsRig.raptorPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 1.15 + Math.sin(elapsed * 28 + idx) * 0.25;
      });
      this.starshipMarsRig.thrusterLight.intensity = 4.6 + Math.sin(elapsed * 30) * 0.9;

      this.exhaustTimer -= delta;
      if (this.exhaustTimer <= 0 && alt < 55) {
        this.exhaustTimer = 0.055;
        const puff = new THREE.Mesh(
          this.sharedExhaustGeo,
          new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.68 }),
        );
        puff.scale.setScalar(1.35 + Math.random() * 0.95);
        puff.position.set(padX + (Math.random() - 0.5) * 4.2, padY + 0.6 + alt * 0.75, padZ + (Math.random() - 0.5) * 4.2);
        this.marsSurfaceGroup.add(puff);
        this.exhaustPuffs.push({ mesh: puff, parent: this.marsSurfaceGroup, life: 0.5, maxLife: 0.5 });
      }
      this.updateExhaustPuffs(delta);

      const shake = (1 - lt * 0.6) * 0.14;
      this.targetFovOffset = Math.sin(lt * Math.PI) * 5.0;
      this.camera.position.set(
        4 + lt * 8 + harmonicTremor(elapsed, 31, 47) * shake,
        padY + 6.5 + alt * 0.65 + harmonicTremor(elapsed + 0.5, 27, 42) * shake * 0.6,
        16 - lt * 4,
      );
      this.camera.lookAt(padX * 0.8, padY + 8 + alt, padZ - lt * 8);
    } else {
      // ch3_earth_orbit_deploy: Starship separates into 6 Astro-Fighter spaceships above Earth
      this.setSceneVisibility('space_combat');
      const dt = THREE.MathUtils.clamp((this.storyTime - 9.5) / 6.0, 0, 1);
      this.audio.setRocketRumbleLevel(0.32);

      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0011);
      this.hemiLight.intensity = 0.65;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.6;
      this.spaceCombatEarthMesh.rotation.y = elapsed * 0.03;

      this.ch3OrbitStarshipRig.group.visible = true;
      this.ch3OrbitStarshipRig.group.position.set(-12 + dt * 10, 14, 24 - dt * 6);
      this.ch3OrbitStarshipRig.group.rotation.set(-Math.PI * 0.45, 0.25, 0);
      this.ch3OrbitStarshipRig.raptorPlumes.forEach((p, idx) => {
        p.visible = dt < 0.45;
        p.scale.y = 0.9 + Math.sin(elapsed * 26 + idx) * 0.2;
      });
      this.ch3OrbitStarshipRig.thrusterLight.intensity = dt < 0.45 ? 2.5 : 0;

      const spread = THREE.MathUtils.smoothstep(dt, 0.15, 0.92);
      const origin = this.ch3OrbitStarshipRig.group.position;

      this.playerStoryFighter.group.visible = true;
      this.playerStoryFighter.group.position.set(
        THREE.MathUtils.lerp(origin.x, 0, spread),
        THREE.MathUtils.lerp(origin.y, 12, spread),
        THREE.MathUtils.lerp(origin.z, 26 - spread * 8, spread),
      );
      this.playerStoryFighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 2) * 0.08);
      this.playerStoryFighter.thrusterPlumes.forEach((t, idx) => {
        t.scale.y = 0.9 + Math.sin(elapsed * 24 + idx) * 0.2;
      });

      const targetFormation: Record<SquadMemberId, [number, number, number]> = {
        caseoh: [-14, 9, 10],
        joe: [14, 9, 10],
        darrin: [-22, 16, -2],
        kreekcraft: [22, 16, -2],
        oalgo: [0, 21, 12],
      };
      CREW_MANIFEST.forEach((member, idx) => {
        const fighter = this.squadFighters.get(member.id);
        if (!fighter) return;
        const [tx, ty, tz] = targetFormation[member.id];
        fighter.group.visible = true;
        fighter.group.position.set(
          THREE.MathUtils.lerp(origin.x, tx, spread),
          THREE.MathUtils.lerp(origin.y, ty, spread),
          THREE.MathUtils.lerp(origin.z, tz, spread),
        );
        fighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 2.3 + idx) * 0.14);
        fighter.thrusterPlumes.forEach((t, i) => {
          t.scale.y = 0.95 + Math.sin(elapsed * 24 + i + idx) * 0.2;
        });
      });

      this.camera.position.set(16 - dt * 10, 18 + Math.sin(dt * Math.PI) * 3, 42 - dt * 8);
      this.camera.lookAt(0, 13, 2);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCombatGameplay();
    }
  }

  private updateCh3ReturnAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 10.0;
    const { act, caption } = this.getCh3ReturnCaption(this.storyTime);
    this.ch3ReturnAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    if (act === 'ch3_space_regroup') {
      this.setSceneVisibility('space_combat');
      this.audio.stopRocketRumble();
      const rt = THREE.MathUtils.clamp(this.storyTime / 4.5, 0, 1);

      this.scene.background = new THREE.Color(0x02040a);
      this.scene.fog = new THREE.FogExp2(0x02040a, 0.0011);
      this.ch3OrbitStarshipRig.group.visible = false;
      this.spaceCombatEarthMesh.rotation.y = elapsed * 0.04;

      const vFormation: Array<[number, number, number]> = [
        [0, 12, 16],
        [-7, 11, 22],
        [7, 11, 22],
        [-14, 10, 28],
        [14, 10, 28],
        [0, 16, 26],
      ];

      this.playerStoryFighter.group.visible = true;
      this.playerStoryFighter.group.position.set(
        vFormation[0][0],
        vFormation[0][1] + Math.sin(elapsed * 2) * 0.4,
        vFormation[0][2] - rt * 32,
      );
      this.playerStoryFighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 1.5) * 0.1);

      CREW_MANIFEST.forEach((member, idx) => {
        const fighter = this.squadFighters.get(member.id);
        if (!fighter) return;
        const [fx, fy, fz] = vFormation[idx + 1];
        fighter.group.visible = true;
        fighter.group.position.set(fx, fy + Math.sin(elapsed * 2.2 + idx) * 0.4, fz - rt * 32);
        fighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 1.5 + idx) * 0.1);
      });

      this.camera.position.set(16 - rt * 6, 17, 36 - rt * 28);
      this.camera.lookAt(0, 12, 12 - rt * 34);
    } else {
      // ch3_mars_landing: All 6 Astro-Fighters swoop in & land together beside Ares-01 Mars Base!
      this.setSceneVisibility('mars_surface');
      const lt = THREE.MathUtils.clamp((this.storyTime - 4.5) / 5.5, 0, 1);
      const ease = THREE.MathUtils.smoothstep(lt, 0, 1);
      this.audio.startRocketRumble();
      this.audio.setRocketRumbleLevel(lt < 0.85 ? 0.65 * (1 - lt * 0.5) : 0);
      if (lt >= 0.88) this.audio.stopRocketRumble();

      this.scene.background = new THREE.Color(0x7c2d12);
      this.scene.fog = new THREE.FogExp2(0x9a3412, 0.005);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xffedd5);
      this.keyLight.intensity = 1.72;
      if (this.marsDustPoints) this.marsDustPoints.rotation.y = elapsed * 0.02;
      this.marsBaseStructureRig.radarDish.rotation.y = Math.sin(elapsed * 0.65) * 0.9;

      const padY = marsGroundHeightAt(18, -12);
      this.starshipMarsRig.group.position.set(18, padY + 1.85, -12);
      this.starshipMarsRig.landingLegs.forEach((l) => l.scale.setScalar(1));
      this.starshipMarsRig.raptorPlumes.forEach((p) => (p.visible = false));
      this.starshipMarsRig.boardingRamp.rotation.x = 0;

      const landingPads: Array<[number, number]> = [
        [0, 3.5],
        [-7.5, 1.5],
        [7.5, 1.5],
        [-13.5, 5.5],
        [13.5, 5.5],
        [0, -2.5],
      ];

      this.marsReturnFighters.forEach((fighter, idx) => {
        const [tx, tz] = landingPads[idx];
        const ty = marsGroundHeightAt(tx, tz) + 1.05;
        fighter.group.visible = true;
        fighter.group.position.set(
          THREE.MathUtils.lerp(tx * 2.2 - 14, tx, ease),
          THREE.MathUtils.lerp(ty + 46, ty, ease),
          THREE.MathUtils.lerp(tz + 54, tz, ease),
        );
        fighter.group.rotation.set(THREE.MathUtils.lerp(-0.22, 0, ease), Math.PI, THREE.MathUtils.lerp(0.28, 0, ease));
        fighter.thrusterPlumes.forEach((th) => {
          th.visible = lt < 0.88;
        });
      });

      this.camera.position.set(16 - lt * 4, marsGroundHeightAt(0, 3) + 6.5, 22 - lt * 4);
      this.camera.lookAt(0, marsGroundHeightAt(0, 2) + 2.5 - ease * 0.8, 1);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh3ToVictory();
    }
  }

  private getCh4StoryCaption(t: number): {
    act: Ch4StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.5) {
      return {
        act: 'ch4_city_title',
        location: 'Neo-Earth Metropolis · Year 2145',
        caption: {
          speaker: 'Mission Control',
          role: 'Neo-Earth Command',
          accentColor: '#38BDF8',
          text: 'Earth, 2145 — Humanity enters the Warp Era. Board your sky-car and report to Space Headquarters.',
        },
      };
    }
    if (t < 11.5) {
      return {
        act: 'ch4_flying_car',
        location: 'Aero-Car 07 · Neo-Earth Skyway Corridor',
        caption: {
          speaker: 'Joe',
          role: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Cruising past the Neo-Earth skyline! Look around while autopilot guides our flying car to Space HQ.',
        },
      };
    }
    return {
      act: 'ch4_hq_arrival',
      location: 'Earth Space Headquarters · Warp Assembly Tower',
      caption: {
        speaker: 'KreekCraft',
        role: 'Recon & Comms Lead',
        accentColor: '#F59E0B',
        text: 'Touchdown at Space HQ Skyport! Let’s head inside and build the Andromeda Warp Drive!',
      },
    };
  }

  private getCh4WarpCaption(t: number): {
    act: Ch4WarpAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 6.0) {
      return {
        act: 'ch4_warp_burn',
        location: 'Alcubierre Warp Corridor · Intergalactic Transit',
        caption: {
          speaker: 'O Algo',
          role: 'Telemetry Specialist',
          accentColor: '#C084FC',
          text: 'Warp Drive engaged!! Bending spacetime 2.5 million light-years toward the Andromeda galaxy!',
        },
      };
    }
    return {
      act: 'ch4_andromeda_arrival',
      location: 'Andromeda Exoplanet Kepler-A9 · Ice & Emerald Valleys',
      caption: {
        speaker: 'Darrin',
        role: 'Propulsion Engineer',
        accentColor: '#34D399',
        text: 'Incredible — ice glaciers AND lush living greenery! Touching down to scan samples and clear hostiles.',
      },
    };
  }

  private updateCh4StoryAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 15.0;
    const { act, caption } = this.getCh4StoryCaption(this.storyTime);
    this.ch4StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    // Animate ambient flying traffic in Earth 2145 skyline
    for (const car of this.ch4CityRig.flyingTraffic) {
      car.z += car.dir * car.speed * delta;
      if (car.z < -105) car.z = 95;
      if (car.z > 95) car.z = -105;
      car.mesh.position.set(car.laneX, car.y + Math.sin(elapsed * 2 + car.laneX) * 0.35, car.z);
    }
    this.ch4CityRig.hqPadBeacon.rotation.z = elapsed * 1.4;
    this.ch4CityRig.shipOnPad.warpRingFront.rotation.z = elapsed * 1.1;
    this.ch4CityRig.shipOnPad.warpRingAft.rotation.z = -elapsed * 0.9;

    if (act === 'ch4_city_title') {
      this.setSceneVisibility('ch4_city');
      this.scene.background = new THREE.Color(0x071326);
      this.scene.fog = new THREE.FogExp2(0x0b1d3a, 0.0038);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.65;

      const t = THREE.MathUtils.clamp(this.storyTime / 4.5, 0, 1);
      this.ch4FlyingCarExtRig.group.position.set(0, 14 + Math.sin(elapsed * 2.5) * 0.3, 62 - t * 24);
      this.ch4FlyingCarExtRig.thrusters.forEach((p, idx) => {
        p.scale.y = 0.9 + Math.sin(elapsed * 24 + idx) * 0.22;
      });
      this.camera.position.set(-18 + t * 14, 24 - t * 3, 76 - t * 26);
      this.camera.lookAt(0, 16, -28);
    } else if (act === 'ch4_flying_car') {
      this.setSceneVisibility('ch4_car');
      this.scene.background = new THREE.Color(0x061022);
      this.scene.fog = new THREE.FogExp2(0x0b1b36, 0.0048);

      const ct = THREE.MathUtils.clamp((this.storyTime - 4.5) / 7.0, 0, 1);
      // Place flying car interior moving above Neo-Earth toward Space HQ silhouette
      this.ch4CarInteriorGroup.position.set(Math.sin(ct * Math.PI * 2) * 1.4, 22 + ct * 12, 0);
      this.ch4FlyingCarIntRig.dashRing.rotation.z = elapsed * 1.8;
      (this.ch4FlyingCarIntRig.consoleScreen.material as THREE.MeshStandardMaterial).emissiveIntensity =
        1.1 + Math.sin(elapsed * 4) * 0.25;

      this.camera.position.set(-0.52, 23.38 + ct * 12, -0.05);
      _euler.set(this.carSeatPitch + Math.sin(elapsed * 1.8) * 0.015, this.carSeatYaw, Math.sin(ct * Math.PI * 2) * 0.03, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);

      this.ch4CarCrew.forEach((rig, id) => {
        rig.head.rotation.y = Math.sin(elapsed * 1.4 + (id === 'joe' ? 0 : 1.5)) * 0.22;
      });
    } else {
      this.setSceneVisibility('ch4_city');
      this.scene.background = new THREE.Color(0x061022);
      this.scene.fog = new THREE.FogExp2(0x091933, 0.0038);

      const ht = THREE.MathUtils.clamp((this.storyTime - 11.5) / 3.5, 0, 1);
      const ease = THREE.MathUtils.smoothstep(ht, 0, 1);
      this.ch4FlyingCarExtRig.group.position.set(
        THREE.MathUtils.lerp(0, 14, ease),
        THREE.MathUtils.lerp(24, 39.2, ease),
        THREE.MathUtils.lerp(-42, -112, ease),
      );
      this.ch4FlyingCarExtRig.group.rotation.set(THREE.MathUtils.lerp(-0.1, 0, ease), -0.45 * ease, 0);
      this.camera.position.set(22 - ease * 8, 43 + (1 - ease) * 4, -84 - ease * 10);
      this.camera.lookAt(0, 40, -125);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCh4HqTasksPhase();
    }
  }

  private updateCh4HqTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 6.0, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 6.0, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 8.1) {
      nx *= 8.1 / rad;
      nz *= 8.1 / rad;
    } else if (rad < 2.2 && rad > 0.01) {
      nx *= 2.2 / rad;
      nz *= 2.2 / rad;
    }
    this.playerPos.set(nx, 1.7, nz);
    this.camera.position.copy(this.playerPos);

    this.ch4HqHangarRig.skylineShips.forEach((orb, idx) => {
      const a = elapsed * (0.35 + idx * 0.06) + idx;
      orb.position.set(Math.cos(a) * (18 + idx * 2), 2.5 + (idx % 3) * 1.6, Math.sin(a) * (18 + idx * 2));
      orb.rotation.y = -a;
    });

    this.applyCh4HqStationVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch4HqCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.3) {
        this.beginCh4WarpLaunch(0);
      }
    }
  }

  private applyCh4HqStationVisuals(elapsed: number): void {
    const doneCount = this.shuttleTasks.filter((t) => t.completed).length;
    const frac = Math.max(0.15, doneCount / Math.max(1, INITIAL_CH4_HQ_TASKS.length));
    this.ch4HqHangarRig.warpRingA.rotation.x = elapsed * (0.7 + frac * 3.2);
    this.ch4HqHangarRig.warpRingA.rotation.y = elapsed * (0.4 + frac * 1.8);
    this.ch4HqHangarRig.warpRingB.rotation.y = -elapsed * (0.6 + frac * 2.8);
    this.ch4HqHangarRig.warpRingB.rotation.z = elapsed * (0.5 + frac * 2.0);
    (this.ch4HqHangarRig.warpCoreMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.8 + frac * 1.4 + Math.sin(elapsed * 6) * 0.25;

    for (const task of this.shuttleTasks) {
      const rig = this.ch4HqHangarRig.stations[task.id];
      if (!rig) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.55 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.2) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  }

  private updateCh4WarpLaunch(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 10.5;
    const { act, caption } = this.getCh4WarpCaption(this.storyTime);
    this.ch4WarpAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    if (act === 'ch4_warp_burn') {
      this.setSceneVisibility('ch4_warp_tunnel');
      this.scene.background = new THREE.Color(0x030514);
      this.scene.fog = new THREE.FogExp2(0x030514, 0.002);

      this.ch4WarpTunnelRig.apertureRing.rotation.z = elapsed * 2.8;
      this.ch4WarpTunnelRig.outerRing.rotation.z = -elapsed * 1.9;
      this.ch4WarpTunnelRig.corePulse.scale.setScalar(1.0 + Math.sin(elapsed * 8) * 0.14);

      this.ch4WarpShipSpaceRig.warpRingFront.rotation.y = elapsed * 4.5;
      this.ch4WarpShipSpaceRig.warpRingAft.rotation.y = -elapsed * 3.8;
      this.ch4WarpShipSpaceRig.plumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 1.2 + Math.sin(elapsed * 28 + idx) * 0.25;
      });
      this.ch4WarpShipSpaceRig.thrusterLight.intensity = 4.2;
      this.ch4WarpShipSpaceRig.group.position.set(
        Math.sin(elapsed * 2.5) * 0.35,
        Math.cos(elapsed * 2.1) * 0.25,
        -8,
      );

      // Animate InstancedMesh hyperspace star streaks rushing past the Warp Starship
      for (let i = 0; i < this.ch4WarpTunnelRig.streakSeeds.length; i++) {
        const s = this.ch4WarpTunnelRig.streakSeeds[i];
        s.z += s.speed * delta;
        if (s.z > 55) s.z = -95;
        _v1.set(s.x, s.y, s.z);
        _quat.identity();
        _scale.set(1, 1, s.len);
        _mat4.compose(_v1, _quat, _scale);
        this.ch4WarpTunnelRig.streaksMesh.setMatrixAt(i, _mat4);
      }
      this.ch4WarpTunnelRig.streaksMesh.instanceMatrix.needsUpdate = true;

      this.targetFovOffset = 9.5 + Math.sin(elapsed * 5.0) * 1.2;
      this.camera.position.set(
        4.5 + harmonicTremor(elapsed, 19, 31) * 0.08,
        2.6 + harmonicTremor(elapsed + 0.9, 23, 37) * 0.06,
        8,
      );
      this.camera.lookAt(0, 0, -18);
    } else {
      this.setSceneVisibility('ch4_andromeda');
      this.scene.background = new THREE.Color(0x091e32);
      this.scene.fog = new THREE.FogExp2(0x0d2b42, 0.0042);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.62;

      const at = THREE.MathUtils.clamp((this.storyTime - 6.0) / 4.5, 0, 1);
      const ease = THREE.MathUtils.smoothstep(at, 0, 1);
      const padY = andromedaGroundHeightAt(0, -16);
      this.ch4AndromedaRig.shipLandmark.group.position.set(0, THREE.MathUtils.lerp(padY + 48, padY, ease), -16);
      this.ch4AndromedaRig.shipLandmark.plumes.forEach((p) => (p.visible = at < 0.86));
      this.ch4AndromedaRig.shipLandmark.thrusterLight.intensity = at < 0.86 ? 3.5 : 0;

      this.camera.position.set(18 - at * 10, padY + 9, 14 - at * 4);
      this.camera.lookAt(0, padY + 4, -14);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCombatGameplay();
    }
  }

  private updateCh4StationBuild(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 5.8, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 5.8, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 7.2) {
      nx *= 7.2 / rad;
      nz *= 7.2 / rad;
    }
    this.playerPos.set(nx, 1.7 + Math.sin(elapsed * 2) * 0.03, nz);
    this.camera.position.copy(this.playerPos);

    this.ch4StationBuildRig.planetBelow.rotation.y = elapsed * 0.015;
    this.ch4StationBuildRig.stationRoot.rotation.y = Math.sin(elapsed * 0.2) * 0.14;

    this.applyCh4StationBuildVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch4StationBuildCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.resetTasksList(INITIAL_CH4_STATION_LAB_TASKS);
        this.beginCh4StationLabsPhase();
      }
    }
  }

  private applyCh4StationBuildVisuals(elapsed: number): void {
    for (const task of this.shuttleTasks) {
      const rig = this.ch4StationBuildRig.stations[task.id];
      const tNorm = task.progress / 100;
      const ease = THREE.MathUtils.smoothstep(tNorm, 0, 1);

      const modSpec = this.ch4StationBuildRig.modules[task.id as Ch4StationModuleId];
      if (modSpec) {
        modSpec.obj.position.lerpVectors(modSpec.startPos, modSpec.targetPos, ease);
        modSpec.obj.rotation.set(
          THREE.MathUtils.lerp(modSpec.startRot.x, modSpec.targetRot.x, ease),
          THREE.MathUtils.lerp(modSpec.startRot.y, modSpec.targetRot.y, ease),
          THREE.MathUtils.lerp(modSpec.startRot.z, modSpec.targetRot.z, ease),
        );
      }

      if (!rig) continue;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.55 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.animParts.forEach((p) => (p.rotation.y = elapsed * (1.1 + tNorm * 2.8)));
    }
  }

  private updateCh4StationLabs(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 5.8, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 5.8, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 7.4) {
      nx *= 7.4 / rad;
      nz *= 7.4 / rad;
    } else if (rad < 1.55 && rad > 0.01) {
      nx *= 1.55 / rad;
      nz *= 1.55 / rad;
    }
    this.playerPos.set(nx, 1.7, nz);
    this.camera.position.copy(this.playerPos);

    this.ch4StationLabRig.planetBelow.rotation.y = elapsed * 0.015;
    this.applyCh4StationLabVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch4StationLabCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.enterCh4Part2StoryLocal(0);
      }
    }
  }

  private getCh4Part2StoryCaption(t: number): {
    act: Ch4Part2StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.5) {
      return {
        act: 'ch4_p2_title_lab',
        location: 'Andromeda Orbital Station · Bio-Lab Deck',
        caption: {
          speaker: 'Darrin',
          role: 'Propulsion Engineer',
          accentColor: '#EF4444',
          text: 'Andromeda sample experiments complete—wait, proximity klaxons?! Unknown vessels dropping out of warp right outside the lab dome!',
        },
      };
    }
    if (t < 9.5) {
      return {
        act: 'ch4_p2_greys_ambush',
        location: 'Andromeda Orbital Station · Under Alien Siege',
        caption: {
          speaker: 'KreekCraft',
          role: 'Recon & Comms Lead',
          accentColor: '#34D399',
          text: 'A new alien race—THE GREYS! Flying saucers are locking beams onto our Orbital Station! Scramble to the fighter bay!',
        },
      };
    }
    return {
      act: 'ch4_p2_fighter_launch',
      location: 'Andromeda High Orbit · Squadron Scramble',
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#38BDF8',
        text: 'All six astronauts launched into separate Astro-Fighter spaceships! Intercept the UFO waves before they destroy the station!',
      },
    };
  }

  private getCh5EasterEggCaption(t: number): {
    act: Ch5EasterEggAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.5) {
      return {
        act: 'ch5_armada_gathering',
        location: 'Deep Space Rift · Alien Armada Mobilizing',
        caption: {
          speaker: 'O Algo',
          role: 'Telemetry Specialist',
          accentColor: '#F59E0B',
          text: 'Wait... look at those long-range sensors! The Greys UFOs and Kei Dreadnoughts were only a scouting force!',
        },
      };
    }
    if (t < 9.5) {
      return {
        act: 'ch5_earth_loom',
        location: 'Earth Orbit Sector · Full-Scale Invasion Ahead',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#EF4444',
          text: 'A massive combined alien armada is converging on Earth for a full-scale planetary invasion!',
        },
      };
    }
    return {
      act: 'ch5_coming_soon',
      location: 'Chapter 5 Easter Egg · To Be Continued',
      caption: {
        speaker: 'Mission Control',
        role: 'Transmission Intercept',
        accentColor: '#A855F7',
        text: "Aliens are preparing to launch a full-scale invasion on Earth... Will we be able to defeat them, or will we all die? We'll know in Chapter 5 (Coming Soon).",
      },
    };
  }

  private updateCh4Part2StoryAnimation(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 15.0;
    const { act, caption } = this.getCh4Part2StoryCaption(this.storyTime);
    this.ch4P2StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    if (act === 'ch4_p2_title_lab' || act === 'ch4_p2_greys_ambush') {
      this.setSceneVisibility('ch4_station_labs');
      this.scene.background = new THREE.Color(0x030816);
      this.scene.fog = new THREE.FogExp2(0x030816, 0.003);
      this.ch4StationLabRig.ambushGroup.visible = true;
      this.ch4StationLabRig.holoHelix.rotation.y = elapsed * 2.4;
      this.ch4StationLabRig.planetBelow.rotation.y = elapsed * 0.015;

      const alarmOn = this.storyTime > 1.8;
      if (alarmOn && !this.ch4SirenPlayed) {
        this.ch4SirenPlayed = true;
        this.audio.playUfoSiren();
      }
      this.ch4StationLabRig.alertLight.intensity = alarmOn ? 2.6 + Math.sin(elapsed * 16) * 2.1 : 0;

      // Animate Grey aliens looming at perimeter & exterior UFOs swooping closer
      this.ch4StationLabRig.greysSquad.forEach((grey, idx) => {
        const approach = act === 'ch4_p2_greys_ambush' ? THREE.MathUtils.clamp((this.storyTime - 4.5) / 4.5, 0, 1) : 0;
        grey.group.visible = alarmOn;
        grey.group.position.z = THREE.MathUtils.lerp(-6.8, -4.6, approach);
        grey.head.rotation.y = Math.sin(elapsed * 2.2 + idx) * 0.25;
        grey.leftArm.rotation.x = -0.5 + Math.sin(elapsed * 4 + idx) * 0.22;
        grey.rightArm.rotation.x = -0.5 + Math.cos(elapsed * 4 + idx) * 0.22;
      });
      this.ch4StationLabRig.exteriorUfos.forEach((ufo, idx) => {
        ufo.visible = alarmOn;
        ufo.rotation.y = elapsed * (2.2 + idx * 0.5);
        ufo.position.y = (idx === 2 ? 9.4 : 5.2 + idx) + Math.sin(elapsed * 2.6 + idx) * 0.65;
      });

      this.updateStandingCrewInteractions(this.ch4StationLabCrew, delta, elapsed);
      if (act === 'ch4_p2_title_lab') {
        const t = THREE.MathUtils.clamp(this.storyTime / 4.5, 0, 1);
        this.camera.position.set(Math.sin(t * Math.PI) * 2.2, 2.2 + t * 0.4, 5.4 - t * 1.4);
        this.camera.lookAt(0, 1.8, -2.5);
      } else {
        const gt = THREE.MathUtils.clamp((this.storyTime - 4.5) / 5.0, 0, 1);
        this.camera.position.set(THREE.MathUtils.lerp(-2.5, 3.2, gt), 2.5 + gt * 0.8, 5.2);
        this.camera.lookAt(0, 2.6 + gt * 2.2, -11);
      }
    } else {
      // ch4_p2_fighter_launch: 6 Astro-Fighter spaceships separate from Andromeda Orbital Station
      this.spaceEarthBackdrop.visible = false;
      this.spaceAndromedaBackdrop.visible = true;
      this.setSceneVisibility('space_combat');
      this.scene.background = new THREE.Color(0x020612);
      this.scene.fog = new THREE.FogExp2(0x020612, 0.0011);
      this.hemiLight.intensity = 0.68;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.62;
      this.ch3OrbitStarshipRig.group.visible = false;

      const dt = THREE.MathUtils.clamp((this.storyTime - 9.5) / 5.5, 0, 1);
      const spread = THREE.MathUtils.smoothstep(dt, 0.1, 0.92);
      const stationOrigin = this.spaceAndromedaStationMesh.position;

      this.spaceAndromedaPlanetMesh.rotation.y = elapsed * 0.025;
      this.spaceAndromedaGalaxyMesh.rotation.z = elapsed * 0.04;

      this.playerStoryFighter.group.visible = true;
      this.playerStoryFighter.group.position.set(
        THREE.MathUtils.lerp(stationOrigin.x, 0, spread),
        THREE.MathUtils.lerp(stationOrigin.y, 12, spread),
        THREE.MathUtils.lerp(stationOrigin.z - 4, 24 - spread * 8, spread),
      );
      this.playerStoryFighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 2) * 0.08);
      this.playerStoryFighter.thrusterPlumes.forEach((p, idx) => {
        p.visible = true;
        p.scale.y = 0.95 + Math.sin(elapsed * 24 + idx) * 0.22;
      });

      const targetFormation: Record<SquadMemberId, [number, number, number]> = {
        caseoh: [-14, 9, 10],
        joe: [14, 9, 10],
        darrin: [-22, 16, -2],
        kreekcraft: [22, 16, -2],
        oalgo: [0, 21, 12],
      };
      CREW_MANIFEST.forEach((member, idx) => {
        const fighter = this.squadFighters.get(member.id);
        if (!fighter) return;
        const [tx, ty, tz] = targetFormation[member.id];
        fighter.group.visible = true;
        fighter.group.position.set(
          THREE.MathUtils.lerp(stationOrigin.x, tx, spread),
          THREE.MathUtils.lerp(stationOrigin.y, ty, spread),
          THREE.MathUtils.lerp(stationOrigin.z - 4, tz, spread),
        );
        fighter.group.rotation.set(0, Math.PI, Math.sin(elapsed * 2.2 + idx) * 0.14);
        fighter.thrusterPlumes.forEach((p, i) => {
          p.visible = true;
          p.scale.y = 0.95 + Math.sin(elapsed * 24 + i + idx) * 0.22;
        });
      });

      this.camera.position.set(18 - dt * 12, 19, 44 - dt * 10);
      this.camera.lookAt(0, 13, 6);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCh4P2SpaceCombat();
    }
  }

  private updateCh5EasterEgg(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 14.5;
    const { act, caption } = this.getCh5EasterEggCaption(this.storyTime);
    this.ch5EggAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_easter_egg');
    this.scene.background = new THREE.Color(0x03020c);
    this.scene.fog = new THREE.FogExp2(0x050214, 0.0012);
    this.hemiLight.intensity = 0.52;
    this.keyLight.color.setHex(0xfecaca);
    this.keyLight.intensity = 1.45;

    const rig = this.ch5TeaserRig;
    rig.earthMesh.rotation.y = elapsed * 0.04;
    rig.portalRings.forEach((pr, idx) => {
      pr.rotation.z = elapsed * (idx % 2 === 0 ? 1.1 : -1.3);
    });
    rig.warpBeams.forEach((beam, idx) => {
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(elapsed * 5 + idx) * 0.08;
    });

    const overallT = THREE.MathUtils.clamp(this.storyTime / totalDuration, 0, 1);
    rig.armadaGroup.position.z = THREE.MathUtils.lerp(-74, -46, THREE.MathUtils.smoothstep(overallT, 0, 0.85));

    // Animate UFO swarm saucers sweeping gently in formation
    for (let i = 0; i < rig.ufoSeeds.length; i++) {
      const s = rig.ufoSeeds[i];
      const bob = Math.sin(elapsed * s.speed + s.phase) * 0.65;
      _v1.set(s.x, s.y + bob, s.z);
      _euler.set(0.08, elapsed * 1.4 + s.phase, Math.cos(elapsed * 1.2 + s.phase) * 0.06);
      _quat.setFromEuler(_euler);
      _scale.setScalar(s.scale);
      _mat4.compose(_v1, _quat, _scale);
      rig.ufoSwarm.setMatrixAt(i, _mat4);

      _v1.y += 0.18 * s.scale;
      _mat4.compose(_v1, _quat, _scale);
      rig.ufoCanopies.setMatrixAt(i, _mat4);
    }
    rig.ufoSwarm.instanceMatrix.needsUpdate = true;
    rig.ufoCanopies.instanceMatrix.needsUpdate = true;

    if (act === 'ch5_armada_gathering') {
      const t = THREE.MathUtils.clamp(this.storyTime / 4.5, 0, 1);
      this.camera.position.set(THREE.MathUtils.lerp(-22, 16, t), 14 - t * 3, -18 - t * 14);
      this.camera.lookAt(0, 8, -68);
    } else if (act === 'ch5_earth_loom') {
      const t = THREE.MathUtils.clamp((this.storyTime - 4.5) / 5.0, 0, 1);
      this.camera.position.set(22 - t * 36, 9 + t * 6, -4 + t * 12);
      this.camera.lookAt(0, -1, -42);
    } else {
      const t = THREE.MathUtils.clamp((this.storyTime - 9.5) / 5.0, 0, 1);
      this.camera.position.set(-14 + t * 14, 15 + t * 3, 12 + t * 8);
      this.camera.lookAt(0, 1, -46);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh4ToVictory();
    }
  }

  private getCh5Part1StoryCaption(t: number): {
    act: Ch5Part1StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 9.5) {
      return {
        act: 'ch5_tv_neptune',
        location: 'Space Station Lounge · ENN Live Broadcast',
        caption: {
          speaker: 'KreekCraft',
          role: 'Recon & Comms Lead',
          accentColor: '#EF4444',
          text: 'EVERYONE LOOK AT THE TELEVISION!! An alien Dreadnought Mothership just fired a planet-cracker beam—THEY DESTROYED NEPTUNE!!',
        },
      };
    }
    return {
      act: 'ch5_74h_briefing',
      location: 'Space Station Command · 74 Hours to Earth Impact',
      caption: {
        speaker: 'CaseOh',
        role: 'Heavy Weapons Specialist',
        accentColor: '#F59E0B',
        text: 'Sensors lock their course straight for Earth—we only have 74 HOURS to prepare! Head to the Giant R&D Lab and build high-tech spaceships, guns, and weapons!',
      },
    };
  }

  private updateCh5Part1Story(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 16.5;
    const { act, caption } = this.getCh5Part1StoryCaption(this.storyTime);
    this.ch5P1StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_tv');
    this.scene.background = new THREE.Color(0x030712);
    this.scene.fog = new THREE.FogExp2(0x030712, 0.0028);
    this.hemiLight.intensity = 0.65;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.45;

    const tv = this.ch5TvRig;
    tv.earthOutside.rotation.y = elapsed * 0.025;
    tv.mothership.rotation.y = elapsed * 0.6;
    tv.mothership.position.y = 0.95 + Math.sin(elapsed * 1.8) * 0.1;

    // 0–3.6s: Beam charges & strikes Neptune; 3.6s: Neptune detonates into fractures & debris shards!
    const beamPhase = THREE.MathUtils.clamp((this.storyTime - 1.2) / 2.4, 0, 1);
    const blastT = Math.max(0, this.storyTime - 3.6);
    const beamMat = tv.crackerBeam.material as THREE.MeshBasicMaterial;
    beamMat.opacity = this.storyTime < 5.2 ? beamPhase * (0.65 + Math.sin(elapsed * 26) * 0.25) : Math.max(0, 0.7 - (this.storyTime - 5.2) * 0.5);

    if (blastT <= 0) {
      tv.neptuneSphere.visible = true;
      tv.neptuneSphere.rotation.y = elapsed * 0.28;
      tv.neptuneRing.rotation.z = elapsed * 0.12;
      const crackGlow = THREE.MathUtils.clamp(beamPhase * 0.75, 0, 0.8);
      tv.neptuneCracks.forEach((c) => ((c.material as THREE.MeshBasicMaterial).opacity = crackGlow));
      tv.neptuneCore.scale.setScalar(0.01 + beamPhase * 0.65);
    } else {
      if (!this.ch5NeptuneBoomPlayed) {
        this.ch5NeptuneBoomPlayed = true;
        this.audio.playNeptuneExplosion();
      }
      const shatterNorm = THREE.MathUtils.clamp(blastT / 4.2, 0, 1);
      tv.neptuneSphere.visible = blastT < 0.35;
      tv.neptuneSphere.scale.setScalar(1 + blastT * 1.1);
      tv.neptuneRing.visible = blastT < 0.8;
      tv.neptuneCore.scale.setScalar(Math.max(0.01, (1 - shatterNorm) * 1.55));
      tv.neptuneCracks.forEach((c) => ((c.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - shatterNorm * 1.5)));

      const waveMat = tv.shockwaveRing.material as THREE.MeshBasicMaterial;
      tv.shockwaveRing.scale.setScalar(1 + blastT * 2.2);
      waveMat.opacity = Math.max(0, 0.9 - blastT * 0.42);

      tv.neptuneShards.forEach((shard, idx) => {
        shard.visible = shatterNorm < 0.96;
        const d = shard.userData as { dirX: number; dirY: number; dirZ: number; speed: number };
        const dist = blastT * d.speed;
        shard.position.set(d.dirX * dist, d.dirY * dist, d.dirZ * dist);
        shard.rotation.set(elapsed * (1.4 + idx * 0.2), elapsed * 1.8, 0);
        shard.scale.setScalar(Math.max(0.15, 1 - shatterNorm * 0.75));
      });
    }

    // Lounge red warning pulse once Neptune explodes
    const alertIntensity = this.storyTime > 3.6 ? 1.8 + Math.sin(elapsed * 12) * 1.3 : 0;
    tv.alertLights.forEach((l) => (l.intensity = alertIntensity));

    this.updateStandingCrewInteractions(this.ch5TvCrew, delta, elapsed);

    if (act === 'ch5_tv_neptune') {
      const t = THREE.MathUtils.clamp(this.storyTime / 9.5, 0, 1);
      this.camera.position.set(THREE.MathUtils.lerp(-1.2, 0.2, t), 2.35 - t * 0.15, THREE.MathUtils.lerp(4.4, 2.3, t));
      this.camera.lookAt(0, 2.7, -4.6);
    } else {
      const t = THREE.MathUtils.clamp((this.storyTime - 9.5) / 7.0, 0, 1);
      this.camera.position.set(THREE.MathUtils.lerp(2.6, -2.2, t), 2.1, 3.6);
      this.camera.lookAt(0, 2.2, -3.2);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.resetTasksList(INITIAL_CH5_GIANT_LAB_TASKS);
      this.beginCh5GiantLabPhase();
    }
  }

  private applyCh5GiantLabVisuals(elapsed: number): void {
    const lab = this.ch5GiantLabRig;
    const tasks = this.shuttleTasks;
    const starfighterTask = tasks.find((t) => t.id === 'ch5_lab_starfighters');
    const plasmaTask = tasks.find((t) => t.id === 'ch5_lab_plasma_guns');
    const railTask = tasks.find((t) => t.id === 'ch5_lab_rail_cannons');
    const aegisTask = tasks.find((t) => t.id === 'ch5_lab_aegis_weapons');
    const spyTask = tasks.find((t) => t.id === 'ch5_lab_spy_ufo');
    const aaronTask = tasks.find((t) => t.id === 'ch5_lab_aaron_nav');

    lab.earthOutside.rotation.y = elapsed * 0.015;
    lab.gantryRings[0].rotation.z = elapsed * 0.25;
    lab.gantryRings[1].rotation.z = -elapsed * 0.4;

    const shipScale = 0.65 + ((starfighterTask?.progress ?? 0) / 100) * 0.45;
    lab.centralStarship.scale.setScalar(shipScale);
    lab.centralStarship.rotation.y = elapsed * (starfighterTask?.completed ? 0.9 : 0.35);
    lab.centralStarship.position.y = 2.85 + Math.sin(elapsed * 2.1) * 0.14;

    const gunsDone = ((plasmaTask?.progress ?? 0) + (railTask?.progress ?? 0)) / 200;
    lab.weaponsRackGroup.scale.setScalar(0.85 + gunsDone * 0.22);

    const aegisNorm = (aegisTask?.progress ?? 0) / 100;
    lab.ordnanceGroup.scale.setScalar(0.8 + aegisNorm * 0.28);

    const spyNorm = (spyTask?.progress ?? 0) / 100;
    lab.spyUfoModel.rotation.y = elapsed * (0.9 + spyNorm * 2.2);
    lab.spyUfoModel.position.y = 1.65 + Math.sin(elapsed * 3.0) * (0.08 + spyNorm * 0.18);

    const aaronNorm = (aaronTask?.progress ?? 0) / 100;
    lab.aaronHoloGlobe.rotation.y = elapsed * (0.7 + aaronNorm * 1.8);
    lab.aaronHoloGlobe.scale.setScalar(0.8 + aaronNorm * 0.35);

    for (const task of tasks) {
      const rig = lab.stations[task.id];
      if (!rig) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.8 : 1.0);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.55 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.0) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  }

  private updateCh5GiantLab(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 6.4, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 6.4, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 11.4) {
      nx *= 11.4 / rad;
      nz *= 11.4 / rad;
    } else if (rad < 2.5 && rad > 0.01) {
      nx *= 2.5 / rad;
      nz *= 2.5 / rad;
    }
    this.playerPos.set(nx, 1.7, nz);
    this.camera.position.copy(this.playerPos);

    this.applyCh5GiantLabVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch5GiantLabCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.beginCh5SpyLaunch(0);
      }
    }
  }

  private getCh5SpyLaunchCaption(t: number): {
    act: Ch5SpyLaunchAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 5.5) {
      return {
        act: 'ch5_spy_depart',
        location: 'Earth High Orbit · High-Tech Fleet & Spy UFO Launch',
        caption: {
          speaker: 'Darrin',
          role: 'Propulsion Engineer',
          accentColor: '#38BDF8',
          text: 'High-tech ships, plasma guns, and quantum weapons are armed! Launching our reverse-engineered Stealth Spy UFO toward enemy space!',
        },
      };
    }
    if (t < 11.0) {
      return {
        act: 'ch5_planet_aaron',
        location: 'Alien Planet "AARON" · Cloaked Orbital Surveillance',
        caption: {
          speaker: 'O Algo',
          role: 'Telemetry Specialist',
          accentColor: '#C084FC',
          text: 'Spy UFO has arrived silently above their homeworld—PLANET "AARON"! Scanning their invasion dreadnoughts and orbital war factories now!',
        },
      };
    }
    return {
      act: 'ch5_p1_ending',
      location: 'Chapter 5 · Part 1 Complete',
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#10B981',
        text: 'Live surveillance feed locked onto Planet "AARON". Our fleet is forged and ready for the final clash—Part 2 Coming Soon!',
      },
    };
  }

  private updateCh5SpyLaunch(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 14.5;
    const { act, caption } = this.getCh5SpyLaunchCaption(this.storyTime);
    this.ch5SpyLaunchAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_spy_aaron');
    this.scene.background = new THREE.Color(0x020410);
    this.scene.fog = new THREE.FogExp2(0x020410, 0.0012);
    this.hemiLight.intensity = 0.62;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.55;

    const rig = this.ch5SpyAaronRig;
    rig.earthFleet.forEach((cruiser, idx) => {
      cruiser.position.y = 2.5 + idx * 1.4 + Math.sin(elapsed * 2 + idx) * 0.35;
    });
    rig.aaronPlanet.rotation.y = elapsed * 0.04;
    rig.aaronRings.forEach((ring, idx) => {
      ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.3 : -0.25);
    });
    rig.aaronDreadnoughts.forEach((ship, idx) => {
      const u = ship.userData as { angle: number; radius: number; y: number };
      const ang = u.angle + elapsed * 0.22;
      ship.position.set(Math.cos(ang) * u.radius, u.y + Math.sin(elapsed * 2 + idx) * 0.4, Math.sin(ang) * u.radius);
      ship.rotation.y = -ang;
    });

    if (act === 'ch5_spy_depart') {
      const t = THREE.MathUtils.clamp(this.storyTime / 5.5, 0, 1);
      const ease = THREE.MathUtils.smoothstep(t, 0, 1);
      rig.spyUfo.position.set(THREE.MathUtils.lerp(0, -4, ease), THREE.MathUtils.lerp(1.5, 11, ease), THREE.MathUtils.lerp(4, -22, ease));
      rig.spyUfo.rotation.y = elapsed * 1.8;
      rig.spyScanCone.visible = false;
      this.camera.position.set(14 - t * 6, 8 + t * 5, 22 - t * 14);
      this.camera.lookAt(rig.spyUfo.position.x, rig.spyUfo.position.y, rig.spyUfo.position.z - 6);
    } else {
      if (!this.ch5SpySoundPlayed) {
        this.ch5SpySoundPlayed = true;
        this.audio.playSpyUfoCloak();
      }
      const t = THREE.MathUtils.clamp((this.storyTime - 5.5) / 9.0, 0, 1);
      const orbitAngle = t * 1.4;
      rig.spyUfo.position.set(Math.sin(orbitAngle) * 14 - 4, 14 + Math.sin(elapsed * 2) * 0.6, -28 - t * 8);
      rig.spyUfo.rotation.y = elapsed * 2.6;
      rig.spyScanCone.visible = true;
      (rig.spyScanCone.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(elapsed * 8) * 0.07;

      this.camera.position.set(THREE.MathUtils.lerp(18, -16, t), 19, -8 - t * 6);
      this.camera.lookAt(0, -4, -48);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh5Part1ToVictory();
    }
  }

  private getCh5Part2StoryCaption(t: number): {
    act: Ch5Part2StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 5.5) {
      return {
        act: 'ch5_p2_warp_earth',
        location: 'Warp Drive Cabin · Arriving Above Earth (40 Hours Left)',
        caption: {
          speaker: 'Joe',
          role: 'Warp Drive Pilot',
          accentColor: '#38BDF8',
          text: 'Dropping out of Warp Drive right over Earth! Telemetry confirms we still have 40 HOURS LEFT—and our Spy UFO brought back a captured Grey hostage!',
        },
      };
    }
    if (t < 10.0) {
      return {
        act: 'ch5_p2_interrogation',
        location: 'Earth HQ Interrogation Brig · Captured Grey Hostage',
        caption: {
          speaker: 'CaseOh',
          role: 'Mission Commander',
          accentColor: '#F97316',
          text: 'Talk, Grey! WHEN are your fleets attacking Earth and WHAT kind of weapons are you bringing?! Answer us!',
        },
      };
    }
    if (t < 13.8) {
      return {
        act: 'ch5_p2_interrogation',
        location: 'Earth HQ Interrogation Brig · Captured Grey Hostage',
        caption: {
          speaker: 'KreekCraft',
          role: 'Strike Specialist',
          accentColor: '#EF4444',
          text: 'Two heavy punches and he still refuses to say a single word! He is locking down telepathy—he will never talk!',
        },
      };
    }
    return {
      act: 'ch5_p2_shoot_grey',
      location: 'Earth HQ Interrogation Brig · Hostage Terminated',
      caption: {
        speaker: 'KreekCraft',
        role: 'Strike Specialist',
        accentColor: '#EF4444',
        text: 'Then he is useless to us! *BANG* — Target eliminated. Squad, head into Earth Headquarters now and finish our final launch tasks!',
      },
    };
  }

  private updateCh5Part2Story(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 19.0;
    const { act, caption } = this.getCh5Part2StoryCaption(this.storyTime);
    this.ch5P2StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_p2_story');
    const rig = this.ch5P2StoryRig;

    if (act === 'ch5_p2_warp_earth') {
      this.scene.background = new THREE.Color(0x020718);
      this.scene.fog = new THREE.FogExp2(0x020718, 0.0014);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xbae6fd);
      this.keyLight.intensity = 1.6;

      rig.warpCabinGroup.visible = true;
      rig.brigGroup.visible = false;

      const t = THREE.MathUtils.clamp(this.storyTime / 5.5, 0, 1);
      // Earth rushes closer outside the cockpit glass as Warp Drive decelerates
      rig.warpEarthOutside.position.set(0, 0.5, THREE.MathUtils.lerp(-140, -52, THREE.MathUtils.smoothstep(t, 0, 1)));
      rig.warpEarthOutside.rotation.y = elapsed * 0.05;
      rig.warpConsoleRings[0].rotation.z = elapsed * 2.1;
      rig.warpConsoleRings[1].rotation.y = elapsed * 1.6;
      rig.warpTunnelRings.forEach((ring, i) => {
        const z = -10 - ((i * 8 - elapsed * (1 - t * 0.7) * 52) % 96 + 96) % 96;
        ring.position.z = z;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - t * 0.85) * 0.6;
      });

      this.ch5P2WarpCrew.forEach((crew, id) => {
        const idx = CREW_MANIFEST.findIndex((m) => m.id === id);
        crew.head.rotation.y = Math.sin(elapsed * 1.3 + idx) * 0.14;
        crew.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 2 + idx) * 0.08;
      });

      this.camera.position.set(Math.sin(t * 2.2) * 0.45, 1.55, THREE.MathUtils.lerp(2.2, -0.35, t));
      this.camera.lookAt(0, 1.35, -18);
    } else {
      this.scene.background = new THREE.Color(0x05070e);
      this.scene.fog = new THREE.FogExp2(0x05070e, 0.004);
      this.hemiLight.intensity = 0.68;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.55;

      rig.warpCabinGroup.visible = false;
      rig.brigGroup.visible = true;

      rig.brigAlertLights.forEach((l, idx) => {
        l.intensity = 1.1 + Math.sin(elapsed * 8 + idx * Math.PI) * 0.7;
      });

      const caseoh = this.ch5P2BrigCrew.get('caseoh');
      const kreek = this.ch5P2BrigCrew.get('kreekcraft');
      const grey = rig.greyHostage;

      // Reset poses smoothly each frame before applying choreography
      this.ch5P2BrigCrew.forEach((crew, id) => {
        if (crew.upperBody) crew.upperBody.rotation.set(0, 0, 0);
        crew.leftLeg.rotation.x = 0;
        crew.rightLeg.rotation.x = 0;
        if (id !== 'caseoh' && id !== 'kreekcraft') {
          crew.head.rotation.y = Math.sin(elapsed * 1.4) * 0.14;
          crew.rightArm.rotation.x = 0.08 + Math.sin(elapsed * 2.2) * 0.05;
          crew.leftArm.rotation.x = -0.05 - Math.sin(elapsed * 2.2) * 0.05;
        }
      });

      if (act === 'ch5_p2_interrogation') {
        rig.pistolProp.visible = false;
        rig.shotFlashMesh.visible = false;
        rig.shotTracerMesh.visible = false;

        // CaseOh steps close and delivers two weighty wind-up punches at ~7.8s and ~10.6s
        const walkIn = THREE.MathUtils.clamp((this.storyTime - 5.2) / 1.8, 0, 1);
        const punch1Wind = Math.exp(-Math.pow((this.storyTime - 7.45) / 0.22, 2));
        const punch2Wind = Math.exp(-Math.pow((this.storyTime - 10.25) / 0.22, 2));
        const windUp = Math.max(punch1Wind, punch2Wind);

        const punch1Wave = Math.exp(-Math.pow((this.storyTime - 7.8) / 0.24, 2));
        const punch2Wave = Math.exp(-Math.pow((this.storyTime - 10.6) / 0.24, 2));
        const punchImpact = Math.max(punch1Wave, punch2Wave);

        if (this.storyTime >= 7.8 && !this.ch5P2Punch1Played) {
          this.ch5P2Punch1Played = true;
          this.audio.playPunchImpact();
        }
        if (this.storyTime >= 10.6 && !this.ch5P2Punch2Played) {
          this.ch5P2Punch2Played = true;
          this.audio.playPunchImpact();
        }

        if (caseoh) {
          const stepStride = walkIn > 0.02 && walkIn < 0.96 ? Math.sin(elapsed * 9.5) * 0.5 : 0;
          caseoh.group.position.set(
            THREE.MathUtils.lerp(-1.25, -0.75, walkIn) + punchImpact * 0.28 - windUp * 0.14,
            0,
            THREE.MathUtils.lerp(0.15, -0.75, walkIn) - punchImpact * 0.38 + windUp * 0.16,
          );
          caseoh.group.rotation.y = 0.62;
          caseoh.leftLeg.rotation.x = stepStride + punchImpact * 0.32;
          caseoh.rightLeg.rotation.x = -stepStride - punchImpact * 0.28;
          if (caseoh.upperBody) {
            caseoh.upperBody.rotation.y = windUp * -0.38 + punchImpact * 0.42;
            caseoh.upperBody.rotation.x = -windUp * 0.12 + punchImpact * 0.24;
          }
          caseoh.rightArm.rotation.x = -0.55 + windUp * 0.72 - punchImpact * 1.25;
          caseoh.rightArm.rotation.z = -0.15 - windUp * 0.2;
          caseoh.leftArm.rotation.x = -0.45 - punchImpact * 0.35;
        }
        if (kreek) {
          kreek.group.position.set(1.65, 0, 0.25);
          kreek.group.rotation.y = -0.62;
          kreek.rightArm.rotation.x = -0.25 + Math.sin(elapsed * 2.4) * 0.06;
        }

        // Grey alien recoils from punches yet stubbornly snaps head back upright
        const chairShake = punchImpact * harmonicTremor(elapsed, 46, 62) * 0.08;
        grey.group.position.set(chairShake, 0.24, -1.55);
        grey.group.rotation.set(-punchImpact * 0.12, 0, punchImpact * 0.08);
        grey.head.rotation.x = punchImpact * -0.52;
        grey.head.rotation.y = punchImpact * 0.54 + Math.sin(elapsed * 2.5) * 0.08;
        grey.leftArm.rotation.x = -0.6 + punchImpact * 0.25;
        grey.rightArm.rotation.x = -0.6 + punchImpact * 0.25;

        rig.punchFlashLight.intensity = punchImpact * 5.2;
        rig.punchShockRing.scale.setScalar(1 + (1 - punchImpact) * 2.2);
        (rig.punchShockRing.material as THREE.MeshBasicMaterial).opacity = punchImpact * 0.88;

        const camPhase = THREE.MathUtils.clamp((this.storyTime - 5.5) / 8.0, 0, 1);
        const camEase = THREE.MathUtils.smoothstep(camPhase, 0, 1);
        const punchJolt = punchImpact * 0.09 * harmonicTremor(elapsed, 42, 58);
        this.targetFovOffset = -punchImpact * 4.5;
        this.camera.position.set(
          THREE.MathUtils.lerp(2.4, -2.0, camEase) + punchJolt,
          1.75 + punchJolt * 0.6,
          THREE.MathUtils.lerp(1.9, 1.35, camEase),
        );
        this.camera.lookAt(0, 1.38, -1.55);
      } else {
        // Act 3: KreekCraft strides forward with leg motion, draws pistol up, and shoots Grey hostage (~15.6s)
        const shootT = this.storyTime - 13.8;
        if (caseoh) {
          caseoh.group.position.set(-1.35, 0, -0.35);
          caseoh.group.rotation.y = 0.68;
          caseoh.rightArm.rotation.x = 0.08;
          caseoh.leftArm.rotation.x = -0.15;
        }
        if (kreek) {
          const stepIn = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(shootT / 1.4, 0, 1), 0, 1);
          const stride = stepIn > 0.02 && stepIn < 0.96 ? Math.sin(elapsed * 10.5) * 0.55 : 0;
          kreek.group.position.set(
            THREE.MathUtils.lerp(1.45, 0.65, stepIn),
            Math.abs(stride) * 0.04,
            THREE.MathUtils.lerp(0.2, -0.45, stepIn),
          );
          kreek.group.rotation.y = -0.48;
          kreek.leftLeg.rotation.x = stride;
          kreek.rightLeg.rotation.x = -stride;

          const drawRaise = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((shootT - 0.5) / 0.8, 0, 1), 0, 1);
          const recoil = Math.exp(-Math.pow((this.storyTime - 15.6) / 0.18, 2));
          if (kreek.upperBody) {
            kreek.upperBody.rotation.x = -recoil * 0.14;
            kreek.upperBody.rotation.y = recoil * 0.12;
          }
          kreek.rightArm.rotation.x = THREE.MathUtils.lerp(-0.25, -1.48, drawRaise) - recoil * 0.52;
          kreek.leftArm.rotation.x = THREE.MathUtils.lerp(0, -1.28, drawRaise) - recoil * 0.28;

          // Position pistol prop cleanly in KreekCraft's raised right hand aimed at the Grey
          rig.pistolProp.visible = drawRaise > 0.25;
          rig.pistolProp.position.set(
            kreek.group.position.x - 0.14,
            THREE.MathUtils.lerp(1.05, 1.42, drawRaise) + recoil * 0.12,
            kreek.group.position.z - 0.58 * drawRaise,
          );
          rig.pistolProp.rotation.set(recoil * 0.36, -0.45, 0);
        }

        if (this.storyTime >= 15.6 && !this.ch5P2ShotPlayed) {
          this.ch5P2ShotPlayed = true;
          this.audio.playShot('rifle', 'pistol');
        }

        const flashWindow = this.storyTime >= 15.56 && this.storyTime <= 15.88;
        const shotRecoil = Math.exp(-Math.pow((this.storyTime - 15.6) / 0.22, 2));
        rig.shotFlashMesh.visible = flashWindow;
        rig.shotTracerMesh.visible = flashWindow;
        if (flashWindow) {
          rig.shotFlashMesh.position.set(
            rig.pistolProp.position.x - 0.12,
            rig.pistolProp.position.y + 0.04,
            rig.pistolProp.position.z - 0.25,
          );
          rig.shotTracerMesh.position.set(
            rig.pistolProp.position.x * 0.5,
            1.5,
            (rig.pistolProp.position.z - 1.55) * 0.5,
          );
          rig.shotTracerMesh.rotation.y = -0.38;
        }
        rig.punchFlashLight.intensity = flashWindow ? 5.6 : 0;
        (rig.punchShockRing.material as THREE.MeshBasicMaterial).opacity = 0;

        // Once shot at 15.6s, the Grey jerks back briefly then slumps limply with bounce settle!
        if (this.storyTime >= 15.6) {
          const dtShot = this.storyTime - 15.6;
          const slump = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(dtShot / 0.55, 0, 1), 0, 1);
          const settleBounce = Math.sin(Math.min(Math.PI * 2, dtShot * 14)) * Math.exp(-dtShot * 4.5) * 0.12;
          grey.group.rotation.x = slump * 0.44 + settleBounce;
          grey.head.rotation.x = slump * 0.88 + settleBounce * 1.4;
          grey.head.rotation.z = slump * -0.38;
          grey.leftArm.rotation.x = slump * 0.42;
          grey.rightArm.rotation.x = slump * 0.42;
          (grey.telepathyNode.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.max(0, 1.5 - slump * 1.5);
        }

        const camT = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(shootT / 5.2, 0, 1), 0, 1);
        this.targetFovOffset = -shotRecoil * 4.0;
        this.camera.position.set(
          THREE.MathUtils.lerp(2.2, 1.65, camT) + shotRecoil * harmonicTremor(elapsed, 44, 60) * 0.08,
          1.65 + shotRecoil * harmonicTremor(elapsed + 0.3, 38, 52) * 0.05,
          THREE.MathUtils.lerp(1.6, 0.9, camT),
        );
        this.camera.lookAt(0, 1.32, -1.55);
      }
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.resetTasksList(INITIAL_CH5_P2_HQ_TASKS);
      this.beginCh5Part2HqTasksPhase();
    }
  }

  private applyCh5P2HqVisuals(elapsed: number): void {
    const rig = this.ch5P2HqRig;
    rig.earthOutside.rotation.y = elapsed * 0.018;
    rig.earthHoloGlobe.rotation.y = elapsed * 0.45;
    rig.defenseRings[0].rotation.z = elapsed * 1.1;
    rig.defenseRings[1].rotation.z = -elapsed * 0.85;
    rig.hangarShips.forEach((s, idx) => {
      s.position.y = 2.2 + Math.sin(elapsed * 1.8 + idx) * 0.25;
    });

    for (const task of this.shuttleTasks) {
      const ped = rig.stations[task.id];
      if (!ped) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      ped.holoRing.rotation.z = elapsed * (done ? 2.8 : 1.0);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      ped.statusMat.color.setHex(targetHex);
      ped.statusMat.emissive.setHex(targetHex);
      ped.statusMat.emissiveIntensity = done ? 1.55 : 1.0 + tNorm * 0.5;
      ped.beaconLight.color.setHex(targetHex);
      ped.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.0) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  }

  private updateCh5Part2HqTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 6.4, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 6.4, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 10.8) {
      nx *= 10.8 / rad;
      nz *= 10.8 / rad;
    } else if (rad < 2.35 && rad > 0.01) {
      nx *= 2.35 / rad;
      nz *= 2.35 / rad;
    }
    this.playerPos.set(nx, 1.7, nz);
    this.camera.position.copy(this.playerPos);

    this.applyCh5P2HqVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch5P2HqCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.beginCh5Part2Ending(0);
      }
    }
  }

  private getCh5Part2EndingCaption(t: number): {
    act: Ch5Part2EndingAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 7.5) {
      return {
        act: 'ch5_p2_grab_dab',
        location: 'Earth HQ Weapons Lab · Grab Guns & Squad Dab',
        caption: {
          speaker: 'CaseOh',
          role: 'Mission Commander',
          accentColor: '#F59E0B',
          text: 'HQ tasks complete! Grab your high-tech guns off the lab rack—dab it up boys, one final brotherhood salute before we take the fight to them!',
        },
      };
    }
    if (t < 11.4) {
      return {
        act: 'ch5_p2_earth_launch',
        location: 'Earth Launch Corridor · High-Tech Armada Liftoff',
        caption: {
          speaker: 'Darrin',
          role: 'Propulsion Engineer',
          accentColor: '#38BDF8',
          text: 'All Earth interceptors launching past the orbital shield! Locking courses to hunt the alien fleet head-on!',
        },
      };
    }
    return {
      act: 'ch5_p2_end_card',
      location: 'Chapter 5 · Part 2 Ends — Part 3 Coming Soon',
      caption: {
        speaker: 'O Algo',
        role: 'Telemetry Specialist',
        accentColor: '#C084FC',
        text: 'Squadron has cleared Earth orbit at full burn! The battle for humanity starts right now—Chapter 5: Part 3 Coming Soon!',
      },
    };
  }

  private updateCh5Part2Ending(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 14.5;
    const { act, caption } = this.getCh5Part2EndingCaption(this.storyTime);
    this.ch5P2EndingAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_p2_ending');
    const rig = this.ch5P2EndingRig;

    if (act === 'ch5_p2_grab_dab') {
      this.scene.background = new THREE.Color(0x040916);
      this.scene.fog = new THREE.FogExp2(0x040916, 0.0028);
      this.hemiLight.intensity = 0.78;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.65;

      rig.labGrabGroup.visible = true;
      rig.earthLaunchGroup.visible = false;

      // 0..2.2s: Crew walks with articulated leg strides toward rack and grabs rifles; 2.2..7.5s: Turn inward & hit multi-beat DAB!
      const grabDone = this.storyTime >= 2.2;
      rig.rackGuns.forEach((g) => (g.visible = !grabDone));
      rig.handGuns.forEach((g) => (g.visible = grabDone));

      const turnT = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((this.storyTime - 2.2) / 1.4, 0, 1), 0, 1);
      const dabWind = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((this.storyTime - 3.6) / 0.55, 0, 1), 0, 1);
      const dabSnap = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((this.storyTime - 4.15) / 0.55, 0, 1), 0, 1);
      const dabPeak = dabSnap;
      const dabPulse = Math.exp(-Math.pow((this.storyTime - 4.95) / 0.42, 2));

      if (this.storyTime >= 4.95 && !this.ch5P2DabPlayed) {
        this.ch5P2DabPlayed = true;
        this.audio.playDabClap();
      }

      const dabAngles = [0.65, 0.32, 0, -0.32, -0.65];
      CREW_MANIFEST.forEach((member, idx) => {
        const crew = this.ch5P2EndingCrew.get(member.id);
        if (!crew) return;
        const baseX = -2.2 + idx * 1.1;
        const walkingRack = this.storyTime < 2.15;
        const walkingBack = this.storyTime >= 2.2 && this.storyTime < 3.55;
        const walkActive = walkingRack || walkingBack;
        const stride = walkActive ? Math.sin(elapsed * 10.5 + idx * 0.7) * 0.55 : 0;
        const zWalk = this.storyTime < 2.2
          ? THREE.MathUtils.lerp(0.8, -1.8, THREE.MathUtils.smoothstep(this.storyTime / 2.2, 0, 1))
          : THREE.MathUtils.lerp(-1.8, 0.4, turnT);
        const crouchDip = (dabPeak - dabWind * 0.25) * 0.14;
        crew.group.position.set(
          baseX * (1 - turnT * 0.2),
          (walkActive ? Math.abs(stride) * 0.05 : 0) - Math.max(0, crouchDip),
          zWalk,
        );
        crew.group.rotation.y = THREE.MathUtils.lerp(Math.PI, dabAngles[idx], turnT);
        crew.leftLeg.rotation.x = stride + dabPeak * 0.24;
        crew.rightLeg.rotation.x = -stride - dabPeak * 0.24;
        if (crew.upperBody) {
          crew.upperBody.rotation.x = dabPeak * 0.24;
          crew.upperBody.rotation.z = dabPeak * -0.14;
        }

        // Dab arm & head choreography: crisp gun draw -> wind-up -> snapped diagonal DAB lock!
        const reachGrab = !grabDone ? THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((this.storyTime - 1.5) / 0.65, 0, 1), 0, 1) * -0.85 : 0;
        crew.leftArm.rotation.x = reachGrab - dabPeak * 1.15;
        crew.leftArm.rotation.z = dabPeak * 1.42 - (dabWind * (1 - dabSnap)) * 0.35;
        crew.rightArm.rotation.x = grabDone && dabPeak < 0.15 ? -0.92 : reachGrab - dabPeak * 1.3;
        crew.rightArm.rotation.z = -dabPeak * 0.92;
        crew.head.rotation.x = dabPeak * 0.52;
        crew.head.rotation.y = dabPeak * 0.38;
      });

      rig.dabFlashLight.intensity = dabPulse * 5.8;
      rig.dabSparksRing.scale.setScalar(1 + dabPulse * 3.1);
      (rig.dabSparksRing.material as THREE.MeshBasicMaterial).opacity = dabPulse * 0.9;

      const camT = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(this.storyTime / 7.5, 0, 1), 0, 1);
      this.targetFovOffset = dabPulse * 4.5;
      this.camera.position.set(THREE.MathUtils.lerp(-2.2, 2.2, camT), 1.85 - dabPulse * 0.12, THREE.MathUtils.lerp(4.2, 3.4, camT));
      this.camera.lookAt(0, 1.35, -0.8);
    } else {
      this.scene.background = new THREE.Color(0x020410);
      this.scene.fog = new THREE.FogExp2(0x020410, 0.0012);
      this.hemiLight.intensity = 0.65;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.65;

      rig.labGrabGroup.visible = false;
      rig.earthLaunchGroup.visible = true;

      if (!this.ch5P2LaunchSoundPlayed) {
        this.ch5P2LaunchSoundPlayed = true;
        this.audio.playWarpJump();
      }

      const t = THREE.MathUtils.clamp((this.storyTime - 7.5) / 7.0, 0, 1);
      const climb = THREE.MathUtils.smoothstep(t, 0, 1);
      rig.earthSphere.rotation.y = elapsed * 0.03;
      rig.earthSphere.position.set(0, -32 - climb * 18, 6 + climb * 18);

      rig.launchShips.forEach((ship, idx) => {
        const baseZ = (idx === 0 ? 0 : idx <= 2 ? 2.8 : idx <= 4 ? 5.8 : 7.2) - climb * 46;
        const baseY = (idx === 0 ? 0 : idx <= 2 ? 0.8 : idx <= 4 ? -0.4 : -1.6) + climb * 16;
        const baseX = idx === 0 || idx === 5 ? 0 : (idx % 2 === 1 ? -1 : 1) * (idx <= 2 ? 4.8 : 9.2);
        ship.position.set(baseX, baseY + Math.sin(elapsed * 3 + idx) * 0.25, baseZ);
        ship.rotation.x = 0.26;
        ship.rotation.z = Math.sin(elapsed * 2.2 + idx) * 0.12;
      });
      rig.launchPlumes.forEach((plume, idx) => {
        plume.scale.set(1, 1.1 + Math.sin(elapsed * 24 + idx) * 0.28, 1);
      });

      this.targetFovOffset = Math.sin(t * Math.PI) * 8.5;
      this.camera.position.set(
        10 - climb * 6 + harmonicTremor(elapsed, 24, 39) * 0.08,
        4 + climb * 5 + harmonicTremor(elapsed + 0.5, 20, 34) * 0.06,
        14 - climb * 18,
      );
      this.camera.lookAt(0, climb * 12, -climb * 36);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh5Part2ToVictory();
    }
  }

  private getCh5Part3StoryCaption(t: number): {
    act: Ch5Part3StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 10.0) {
      const count = Math.max(1, 10 - Math.floor(t));
      return {
        act: 'ch5_p3_countdown',
        location: 'Earth High Orbit · Invasion Zero Countdown',
        caption: {
          speaker: 'O Algo',
          role: 'Telemetry Specialist',
          accentColor: '#F59E0B',
          text:
            count > 3
              ? `Final impact countdown: ${count}... Alien warp signatures tearing open directly in front of Earth!`
              : `${count}... ALL HANDS BRACE! PORTALS OPENING NOW!`,
        },
      };
    }
    if (t < 13.0) {
      return {
        act: 'ch5_p3_aliens_arrive',
        location: 'Earth High Orbit · Alien Armada Arrival',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'ZERO!! ALIENS ARE HERE!! LOOK AT THE SIZE OF THAT MOTHERSHIP AND ALL THOSE UFOs!',
        },
      };
    }
    return {
      act: 'ch5_p3_earth_help',
      location: 'Earth High Orbit · Human Cruisers Reinforcing',
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#38BDF8',
        text: 'HUMANS ARE SENDING HELP FROM EARTH!! Six defense cruisers are locking onto our wing—let’s take their ships down together!',
      },
    };
  }

  private updateCh5Part3Story(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 16.5;
    const { act, caption } = this.getCh5Part3StoryCaption(this.storyTime);
    this.ch5P3StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_p3_story');
    this.scene.background = new THREE.Color(0x02040e);
    this.scene.fog = new THREE.FogExp2(0x02040e, 0.0011);
    this.hemiLight.intensity = 0.68;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.65;

    const rig = this.ch5P3StoryRig;
    rig.earthSphere.rotation.y = elapsed * 0.025;
    rig.moonSphere.rotation.y = elapsed * 0.015;

    // Subtle hover on our 6 high-tech squad ships facing the invasion
    rig.squadShips.forEach((ship, idx) => {
      ship.position.y += Math.sin(elapsed * 2.8 + idx) * 0.008;
      ship.rotation.z = Math.sin(elapsed * 1.9 + idx) * 0.08;
    });

    if (act === 'ch5_p3_countdown') {
      const count = Math.max(1, 10 - Math.floor(this.storyTime));
      if (count !== this.ch5P3LastCountdown && count >= 1 && count <= 10) {
        this.ch5P3LastCountdown = count;
        this.audio.playCountdownTick(count);
      }

      const tNorm = THREE.MathUtils.clamp(this.storyTime / 10.0, 0, 1);
      const secFract = this.storyTime % 1.0;
      const tickPulse = Math.exp(-secFract * 5.0) * 0.12;
      rig.warpPortals.forEach((p, idx) => {
        const s = 0.08 + Math.pow(tNorm, 1.35) * (1.1 + idx * 0.06) + tickPulse;
        p.scale.setScalar(s);
        p.rotation.z = elapsed * (idx % 2 === 0 ? 1.4 : -1.2);
      });
      rig.armadaGroup.visible = false;
      rig.earthHelpShips.forEach((s) => (s.visible = false));
      rig.arrivalFlashLight.intensity = tNorm * 2.4 + tickPulse * 6.0;

      const shakeAmt = tNorm * 0.07;
      this.targetFovOffset = -tNorm * 4.5;
      this.camera.position.set(
        Math.sin(tNorm * 0.8) * 10 + harmonicTremor(elapsed, 28, 41) * shakeAmt,
        8 + tNorm * 4 + harmonicTremor(elapsed + 0.5, 25, 39) * shakeAmt,
        24 - tNorm * 4,
      );
      this.camera.lookAt(0, 10, -34);
    } else if (act === 'ch5_p3_aliens_arrive') {
      if (!this.ch5P3AliensHornPlayed) {
        this.ch5P3AliensHornPlayed = true;
        this.audio.playInvasionHorn();
      }
      const t = THREE.MathUtils.clamp((this.storyTime - 10.0) / 3.0, 0, 1);
      const emerge = THREE.MathUtils.smoothstep(t, 0, 1);

      rig.warpPortals.forEach((p, idx) => {
        p.scale.setScalar(1.22 + Math.sin(elapsed * 8 + idx) * 0.08);
        p.rotation.z = elapsed * 2.4;
      });
      rig.armadaGroup.visible = true;
      rig.armadaGroup.position.set(0, 0, THREE.MathUtils.lerp(-45, 0, emerge));
      rig.armadaShips.forEach((u, idx) => {
        u.rotation.y = elapsed * 1.6 + idx;
      });
      rig.armadaBoss.rotation.y = elapsed * 0.45;
      rig.arrivalFlashLight.intensity = 6.5 * Math.exp(-t * 1.6) + 2.0;

      const shock = Math.exp(-t * 2.2) * 0.28;
      this.targetFovOffset = 9.0 * Math.exp(-t * 1.8);
      this.camera.position.set(
        14 - emerge * 6 + harmonicTremor(elapsed, 34, 51) * shock,
        11 + emerge * 3 + harmonicTremor(elapsed + 0.8, 30, 45) * shock,
        22,
      );
      this.camera.lookAt(0, 12, -38);
    } else {
      if (!this.ch5P3HelpSoundPlayed) {
        this.ch5P3HelpSoundPlayed = true;
        this.audio.playWarpJump();
      }
      const t = THREE.MathUtils.clamp((this.storyTime - 13.0) / 3.5, 0, 1);
      const climb = THREE.MathUtils.smoothstep(t, 0, 1);

      rig.warpPortals.forEach((p, idx) => {
        p.rotation.z = elapsed * (idx % 2 === 0 ? 1.8 : -1.8);
      });
      rig.armadaGroup.visible = true;
      rig.armadaGroup.position.set(0, 0, 0);
      rig.armadaShips.forEach((u, idx) => {
        u.rotation.y = elapsed * 1.6 + idx;
      });
      rig.armadaBoss.rotation.y = elapsed * 0.45;

      const helpGoals: Array<[number, number, number]> = [
        [-14, 7, 10],
        [14, 7, 10],
        [-20, 12, 4],
        [20, 12, 4],
        [-11, 14, 13],
        [11, 14, 13],
      ];
      rig.earthHelpShips.forEach((ship, idx) => {
        ship.visible = true;
        const [gx, gy, gz] = helpGoals[idx];
        ship.position.set(
          THREE.MathUtils.lerp(gx * 0.45, gx, climb),
          THREE.MathUtils.lerp(-18, gy, climb),
          THREE.MathUtils.lerp(22, gz, climb),
        );
        ship.rotation.x = THREE.MathUtils.lerp(0.65, 0.04, climb);
        ship.rotation.z = (idx % 2 === 0 ? 1 : -1) * (1 - climb) * 0.25;
      });
      rig.earthHelpPlumes.forEach((plume, idx) => {
        plume.scale.set(1, 1.1 + Math.sin(elapsed * 26 + idx) * 0.3, 1);
      });

      this.targetFovOffset = Math.sin(climb * Math.PI) * 5.5;
      this.camera.position.set(-14 + climb * 14, 10 + climb * 3, 26);
      this.camera.lookAt(0, 10, -24);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCh5Part3SpaceCombat();
    }
  }

  private getCh5Part3LaserEndingCaption(t: number): {
    act: Ch5Part3EndingAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 2.5) {
      return {
        act: 'ch5_p3_open_cannon',
        location: 'Inside Earth · Planetary Laser Cannon Silo',
        caption: {
          speaker: 'Darrin',
          role: 'Propulsion Engineer',
          accentColor: '#10B981',
          text: 'The alien waves are cleared! Shifting down inside Earth—humanity built a massive Planetary Laser Cannon for the final blow! Opening blast doors now!',
        },
      };
    }
    if (t < 12.5) {
      const chargeSec = Math.min(10, Math.max(0, t - 2.5)).toFixed(1);
      return {
        act: 'ch5_p3_charge_10s',
        location: `Inside Earth · Laser Energy Charge (${chargeSec}s / 10.0s)`,
        caption: {
          speaker: 'O Algo',
          role: 'Telemetry Specialist',
          accentColor: '#F59E0B',
          text:
            t < 8.5
              ? `Planetary Laser Cannon collecting geothermal & solar energy: ${chargeSec}s / 10.0s! Hold steady!`
              : `ENERGY CRITICAL (${chargeSec}s / 10.0s)!! CORE AT MAXIMUM CAPACITY—FIRING ON 10!!`,
        },
      };
    }
    if (t < 14.5) {
      return {
        act: 'ch5_p3_fire_mothership',
        location: 'Earth Core-to-Orbit · Hyper-Laser Discharge',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'BOOOOOOM!! DIRECT HIT!! THAT PLANETARY LASER JUST BLASTED STRAIGHT INTO THE ALIEN MOTHERSHIP!!',
        },
      };
    }
    return {
      act: 'ch5_p3_destroyed',
      location: 'Earth High Orbit · Mothership Destroyed (Chapter 5 Complete)',
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#38BDF8',
        text: 'IT IS FINALLY DESTROYED!! THE ALIEN MOTHERSHIP SHATTERED—EARTH IS SAVED!! CHAPTER 5 COMPLETE!!',
      },
    };
  }

  private updateCh5Part3LaserEnding(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 17.0;
    const { act, caption } = this.getCh5Part3LaserEndingCaption(this.storyTime);
    this.ch5P3EndingAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'system', caption.text, true);
    }

    this.setSceneVisibility('ch5_p3_laser');
    const rig = this.ch5P3LaserRig;
    const inOrbitView = this.storyTime >= 14.1;

    rig.siloGroup.visible = !inOrbitView;
    rig.orbitImpactGroup.visible = inOrbitView;

    if (!inOrbitView) {
      this.scene.background = new THREE.Color(0x040916);
      this.scene.fog = new THREE.FogExp2(0x040916, 0.0028);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.65;

      // Slide open blast doors during 0..2.5s
      if (this.storyTime >= 0.25 && !this.ch5P3DoorSoundPlayed) {
        this.ch5P3DoorSoundPlayed = true;
        this.audio.playDoorSlide();
      }
      const doorT = THREE.MathUtils.clamp(this.storyTime / 2.5, 0, 1);
      const doorSlide = THREE.MathUtils.smoothstep(doorT, 0, 1);
      rig.blastDoorL.position.x = THREE.MathUtils.lerp(-7.0, -19.5, doorSlide);
      rig.blastDoorR.position.x = THREE.MathUtils.lerp(7.0, 19.5, doorSlide);
      rig.skyMothership.rotation.y = elapsed * 0.4;

      // 10-second energy collection (2.5s -> 12.5s)
      const chargeT = THREE.MathUtils.clamp((this.storyTime - 2.5) / 10.0, 0, 1);
      if (this.storyTime >= 2.5 && this.storyTime < 12.5) {
        const curSec = Math.floor(this.storyTime - 2.5);
        if (curSec !== this.ch5P3LastChargeSec && curSec >= 0 && curSec <= 9) {
          this.ch5P3LastChargeSec = curSec;
          this.audio.playLaserChargePulse(chargeT);
        }
      }

      const ringSpeed = 1.4 + chargeT * 8.5;
      rig.collectorRings.forEach((r, idx) => {
        r.rotation.z = elapsed * ringSpeed * (idx % 2 === 0 ? 1 : -1);
      });
      rig.collectorCrystals.forEach((c, idx) => {
        c.rotation.y = elapsed * (2 + chargeT * 6) + idx;
        c.position.y = 5.4 + Math.sin(elapsed * 4 + idx) * 0.25 + chargeT * 0.5;
      });
      rig.chargeCore.scale.setScalar(0.2 + chargeT * 2.4 + Math.sin(elapsed * 20) * 0.08 * chargeT);
      rig.chargeLight.intensity = 1.8 + chargeT * 10.0;

      // BOOM fire skyward at t >= 12.5s!
      const firing = this.storyTime >= 12.5;
      rig.siloBeamMesh.visible = firing;
      rig.siloBeamCore.visible = firing;
      if (firing) {
        if (!this.ch5P3BeamBoomPlayed) {
          this.ch5P3BeamBoomPlayed = true;
          this.audio.playPlanetaryLaserBoom();
        }
        const pulse = 1 + Math.sin(elapsed * 42) * 0.14;
        rig.siloBeamMesh.scale.set(pulse, 1, pulse);
        rig.siloBeamCore.scale.set(pulse, 1, pulse);
        rig.chargeLight.intensity = 14;
      }

      const camLift = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((this.storyTime - 2.5) / 10.0, 0, 1), 0, 1);
      const tremorAmt = firing ? 0.24 : chargeT * chargeT * 0.095;
      this.targetFovOffset = firing ? 10.5 : -chargeT * 6.5;
      this.camera.position.set(
        THREE.MathUtils.lerp(-6, 7.5, camLift) + harmonicTremor(elapsed, 44, 61) * tremorAmt,
        THREE.MathUtils.lerp(5.2, 4.2, camLift) + harmonicTremor(elapsed + 0.6, 39, 55) * tremorAmt * 0.7,
        THREE.MathUtils.lerp(11.5, 10.5, camLift),
      );
      this.camera.lookAt(0, firing ? 14 : 8.5, -2);
    } else {
      // Orbit impact view: massive planetary beam destroys the Alien Mothership!
      this.scene.background = new THREE.Color(0x02040e);
      this.scene.fog = new THREE.FogExp2(0x02040e, 0.0011);
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.7;

      if (!this.ch5P3BeamBoomPlayed) {
        this.ch5P3BeamBoomPlayed = true;
        this.audio.playPlanetaryLaserBoom();
      }

      rig.orbitEarth.rotation.y = elapsed * 0.025;
      const blastT = THREE.MathUtils.clamp((this.storyTime - 14.1) / 2.9, 0, 1);
      const blastEase = THREE.MathUtils.smoothstep(blastT, 0, 1);
      const beamStillActive = this.storyTime < 15.6;
      rig.orbitLaserBeam.visible = beamStillActive;
      rig.orbitBeamCore.visible = beamStillActive;

      const shatterStart = 14.5;
      if (this.storyTime < shatterStart) {
        rig.orbitMothership.visible = true;
        rig.orbitMothership.rotation.y = elapsed * 0.8;
        rig.orbitMothership.position.set(
          harmonicTremor(elapsed, 48, 66) * 0.45,
          14 + harmonicTremor(elapsed + 0.5, 42, 58) * 0.35,
          -22,
        );
      } else {
        rig.orbitMothership.visible = false;
        const shT = THREE.MathUtils.clamp((this.storyTime - shatterStart) / 2.5, 0, 1);
        const shEase = 1 - Math.pow(1 - shT, 2.2);
        rig.explosionShards.forEach((shard, idx) => {
          shard.visible = true;
          const phi = idx * 2.39996;
          const elevation = ((idx % 7) - 3) * 0.28;
          const dist = shEase * (14 + (idx % 5) * 7.5);
          shard.position.set(
            Math.cos(phi) * dist,
            14 + elevation * dist,
            -22 + Math.sin(phi) * dist,
          );
          shard.rotation.set(elapsed * 3 + idx, elapsed * 2.4 - idx, elapsed * 2);
          shard.scale.setScalar(Math.max(0.08, 1 - shT * 0.55));
        });
        rig.shockwaveRings.forEach((ring, rIdx) => {
          const s = 0.4 + shEase * (5.2 + rIdx * 2.1);
          ring.scale.setScalar(s);
          (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.92 * (1 - shT));
        });
        rig.explosionFlashLight.intensity = Math.max(0, 18 * Math.exp(-shT * 2.8));
      }

      const blastShake = Math.exp(-blastT * 2.5) * 0.35;
      this.targetFovOffset = Math.exp(-blastT * 2.0) * 8.0;
      this.camera.position.set(
        THREE.MathUtils.lerp(18, 26, blastEase) + harmonicTremor(elapsed, 38, 54) * blastShake,
        12 + blastEase * 4 + harmonicTremor(elapsed + 0.7, 33, 49) * blastShake,
        24,
      );
      this.camera.lookAt(0, 12, -22);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh5Part3ToVictory();
    }
  }

  private getCh6StoryCaption(t: number): {
    act: Ch6StoryAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.0) {
      return {
        act: 'ch6_title_card',
        location: 'CHAPTER 6 · THE BUNKER MISSION',
        caption: {
          speaker: 'Command',
          role: 'Earth Space Command',
          accentColor: '#C084FC',
          text: 'CHAPTER 6 — THE BUNKER MISSION',
        },
      };
    }
    if (t < 11.5) {
      return {
        act: 'ch6_spy_lands',
        location: 'Earth Spaceport · Recon Spy UFO Landing',
        caption: {
          speaker: 'Scout Astronaut',
          role: 'Spy UFO Pilot',
          accentColor: '#38BDF8',
          text: 'Our Spy UFO just returned from Planet AARON! The Greys have a secret underground bunker manufacturing weapons—if we do not destroy it now, they will attack Earth again!',
        },
      };
    }
    if (t < 16.5) {
      return {
        act: 'ch6_board_mothership',
        location: 'Earth Spaceport · Human Mothership Boarding',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'Load up! Everyone aboard our Human Mothership—we are taking this fight straight to Planet AARON and shutting down that bunker!',
        },
      };
    }
    return {
      act: 'ch6_warp_to_aaron',
      location: 'Deep Space Warp Corridor · Course: Planet AARON',
      caption: {
        speaker: 'Joe',
        role: 'Orbital Navigator',
        accentColor: '#C084FC',
        text: 'Mothership warp rings at max output! Prepare your bridge stations while we travel to Planet AARON!',
      },
    };
  }

  private updateCh6Story(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 22.0;
    const { act, caption } = this.getCh6StoryCaption(this.storyTime);
    this.ch6StoryAct = act;

    if (caption.text !== this.lastStoryCaptionKey && this.storyTime >= 4.0) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'joe', caption.text, true);
    }

    this.setSceneVisibility('ch6_story');
    const rig = this.ch6StoryRig;

    if (this.storyTime < 4.0) {
      // Pure black backdrop opening card for CHAPTER 6 / THE BUNKER MISSION
      this.scene.background = new THREE.Color(0x000000);
      this.scene.fog = new THREE.FogExp2(0x000000, 0.0005);
      rig.group.visible = false;
      this.ch6StoryCrew.forEach((c) => (c.group.visible = false));
      this.camera.position.set(0, 6, 18);
      this.camera.lookAt(0, 6, 0);
      return;
    }

    rig.group.visible = true;
    const inWarp = this.storyTime >= 16.5;

    if (!inWarp) {
      this.scene.background = new THREE.Color(0x040714);
      this.scene.fog = new THREE.FogExp2(0x040714, 0.003);
      this.hemiLight.intensity = 0.78;
      this.keyLight.color.setHex(0xe0f2fe);
      this.keyLight.intensity = 1.65;

      // Spy UFO lands smoothly during t=4..8.2s
      const landT = THREE.MathUtils.clamp((this.storyTime - 4.0) / 4.2, 0, 1);
      const landEase = THREE.MathUtils.smoothstep(landT, 0, 1);
      rig.spyUfo.visible = true;
      rig.spyUfo.position.set(
        THREE.MathUtils.lerp(-14, -8.2, landEase),
        THREE.MathUtils.lerp(18, 1.8, landEase) + (landT >= 1 ? Math.sin(elapsed * 2.2) * 0.14 : 0),
        THREE.MathUtils.lerp(-10, -3.5, landEase),
      );
      rig.spyUfo.rotation.y = elapsed * 1.4;
      rig.spyBeam.visible = this.storyTime >= 6.8 && this.storyTime < 11.2;

      // Astronaut steps out of Spy UFO at t=7.2..11.5s
      const astroOut = this.storyTime >= 7.2 && this.storyTime < 13.5;
      rig.spyAstronaut.visible = astroOut;
      if (astroOut) {
        const walkT = THREE.MathUtils.clamp((this.storyTime - 7.2) / 2.2, 0, 1);
        rig.spyAstronaut.position.set(
          THREE.MathUtils.lerp(-8.2, -4.6, walkT),
          0,
          THREE.MathUtils.lerp(-3.5, 0.4, walkT),
        );
        rig.spyAstronaut.lookAt(-1.2, 0, 3.6);
      }

      // Squad listens, then boards Human Mothership during t=11.5..16.5s
      const boardT = THREE.MathUtils.clamp((this.storyTime - 11.5) / 4.2, 0, 1);
      const boardEase = THREE.MathUtils.smoothstep(boardT, 0, 1);
      const mothershipLift = THREE.MathUtils.clamp((this.storyTime - 14.8) / 1.7, 0, 1);
      rig.mothership.position.set(
        THREE.MathUtils.lerp(16, 8, boardEase),
        mothershipLift * mothershipLift * 9,
        THREE.MathUtils.lerp(-18, -14, boardEase) - mothershipLift * 14,
      );
      rig.mothershipRamp.rotation.x = THREE.MathUtils.lerp(0.34, -0.35, mothershipLift);
      rig.mothershipPlumes.forEach((p, i) => {
        p.visible = this.storyTime >= 14.2;
        if (p.visible) p.scale.y = 0.85 + Math.sin(elapsed * 26 + i) * 0.25;
      });
      rig.aaronPlanet.visible = false;
      rig.warpStreaks.visible = false;

      const baseSpots: Array<[number, number]> = [
        [-3.0, 3.2],
        [-1.4, 4.0],
        [0.4, 3.8],
        [2.0, 3.2],
        [-4.2, 2.1],
      ];
      CREW_MANIFEST.forEach((member, idx) => {
        const crew = this.ch6StoryCrew.get(member.id);
        if (!crew) return;
        const [bx, bz] = baseSpots[idx] ?? [0, 3];
        if (this.storyTime < 11.5) {
          crew.group.visible = true;
          crew.group.position.set(bx, 0, bz);
          crew.group.lookAt(-4.6, 0, 0.4);
          crew.leftLeg.rotation.x = 0;
          crew.rightLeg.rotation.x = 0;
          crew.rightArm.rotation.x = Math.sin(elapsed * 2.2 + idx) * 0.08;
        } else {
          const walkBoard = THREE.MathUtils.clamp((this.storyTime - (11.5 + idx * 0.25)) / 3.0, 0, 1);
          crew.group.visible = walkBoard < 0.96;
          crew.group.position.set(
            THREE.MathUtils.lerp(bx, rig.mothership.position.x, walkBoard),
            THREE.MathUtils.lerp(0, 1.8, Math.max(0, walkBoard - 0.5) * 2),
            THREE.MathUtils.lerp(bz, rig.mothership.position.z + 12.5, walkBoard),
          );
          crew.group.lookAt(rig.mothership.position.x, crew.group.position.y, rig.mothership.position.z + 12.5);
          const stride = Math.sin(elapsed * 9.5 + idx);
          crew.leftLeg.rotation.x = stride * 0.5;
          crew.rightLeg.rotation.x = -stride * 0.5;
        }
      });

      if (this.storyTime < 11.5) {
        const camT = THREE.MathUtils.clamp((this.storyTime - 4.0) / 7.5, 0, 1);
        this.camera.position.set(
          THREE.MathUtils.lerp(-14, -1.5, camT),
          THREE.MathUtils.lerp(9.5, 3.1, camT),
          THREE.MathUtils.lerp(12, 9.2, camT),
        );
        this.camera.lookAt(-5.2, 1.9, -1.2);
      } else {
        const camB = THREE.MathUtils.clamp((this.storyTime - 11.5) / 5.0, 0, 1);
        this.camera.position.set(
          THREE.MathUtils.lerp(-2, 19, camB),
          THREE.MathUtils.lerp(4.2, 9.5, camB),
          THREE.MathUtils.lerp(12, 6, camB),
        );
        this.camera.lookAt(rig.mothership.position.x - 1, rig.mothership.position.y + 4.2, rig.mothership.position.z);
      }
    } else {
      // Deep Space Warp Travel toward Planet AARON
      this.scene.background = new THREE.Color(0x03010c);
      this.scene.fog = new THREE.FogExp2(0x03010c, 0.0012);
      rig.spyUfo.visible = false;
      rig.spyAstronaut.visible = false;
      this.ch6StoryCrew.forEach((c) => (c.group.visible = false));

      const warpT = THREE.MathUtils.clamp((this.storyTime - 16.5) / 5.5, 0, 1);
      rig.mothership.position.set(
        Math.sin(elapsed * 1.4) * 1.1,
        3.5 + Math.cos(elapsed * 1.9) * 0.6,
        THREE.MathUtils.lerp(18, -28, warpT),
      );
      rig.mothershipRamp.rotation.x = -0.35;
      rig.mothershipPlumes.forEach((p, i) => {
        p.visible = true;
        p.scale.y = 1.65 + Math.sin(elapsed * 32 + i) * 0.35;
      });
      rig.aaronPlanet.visible = true;
      rig.aaronPlanet.rotation.y = elapsed * 0.14;
      rig.aaronPlanet.position.set(0, 10, THREE.MathUtils.lerp(-140, -68, warpT));

      rig.warpStreaks.visible = true;
      _quat.identity();
      _scale.set(1, 1, 1);
      for (let i = 0; i < rig.streakSeeds.length; i++) {
        const s = rig.streakSeeds[i];
        const z = ((s.z + elapsed * s.speed + 140) % 200) - 140;
        _v1.set(s.x, s.y, z);
        _mat4.compose(_v1, _quat, _scale);
        rig.warpStreaks.setMatrixAt(i, _mat4);
      }
      rig.warpStreaks.instanceMatrix.needsUpdate = true;

      this.targetFovOffset = 7.0 * Math.sin(warpT * Math.PI);
      this.camera.position.set(
        rig.mothership.position.x + 12,
        rig.mothership.position.y + 7.5,
        rig.mothership.position.z + 24,
      );
      this.camera.lookAt(rig.mothership.position.x, rig.mothership.position.y + 3.5, rig.mothership.position.z - 22);
    }

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.resetTasksList(INITIAL_CH6_MOTHERSHIP_TASKS);
      this.beginCh6MothershipTasksPhase();
    }
  }

  private applyCh6MothershipVisuals(elapsed: number): void {
    const rig = this.ch6MothershipRig;
    if (!rig) return;
    const doneCount = this.shuttleTasks.filter((t) => t.completed).length;
    rig.coreCrystal.rotation.y = elapsed * (0.9 + doneCount * 0.25);
    rig.holoMap.rotation.z = elapsed * 1.4;
    rig.aaronOutside.rotation.y = elapsed * 0.08;
    const approachScale = 1.0 + doneCount * 0.08;
    rig.aaronOutside.scale.setScalar(approachScale);
    rig.parkedSpyUfo.position.y = 1.15 + Math.sin(elapsed * 2.4) * 0.08;
    rig.parkedSpyUfo.rotation.y = elapsed * 0.45;

    for (const task of this.shuttleTasks) {
      const st = rig.stations[task.id];
      if (!st) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      st.holoRing.rotation.z = elapsed * (done ? 2.8 : 1.1);
      st.holoRing.scale.setScalar(done ? 1.15 : 1.0 + Math.sin(elapsed * 4.2) * 0.08);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      st.statusMat.color.setHex(targetHex);
      st.statusMat.emissive.setHex(targetHex);
      st.statusMat.emissiveIntensity = done ? 1.65 : 1.0 + tNorm * 0.6;
      st.beaconLight.color.setHex(targetHex);
      st.beaconLight.intensity = done ? 1.6 : 1.0 + tNorm * 0.5;
      st.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.0) * (idx % 2 === 0 ? 1 : -1);
        p.rotation.x = idx === 1 ? elapsed * 0.9 : 0;
      });
    }
  }

  private updateCh6MothershipTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 7.6, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 7.6, 12, delta);
    let nx = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * delta, -13.5, 13.5);
    let nz = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * delta, -9.6, 9.6);

    const crystalDist = Math.hypot(nx, nz);
    if (crystalDist < 2.15 && crystalDist > 0.01) {
      nx = (nx / crystalDist) * 2.15;
      nz = (nz / crystalDist) * 2.15;
    }

    this.playerPos.set(nx, 1.7 + Math.sin(elapsed * 2.1) * 0.02, nz);
    this.camera.position.copy(this.playerPos);

    this.applyCh6MothershipVisuals(elapsed);
    this.updateStandingCrewInteractions(this.ch6MothershipCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      if (this.tasksCompleteHoldTimer === 0) {
        this.pushRadio(
          'Joe',
          'Mothership arrived at Planet AARON orbit! Deploying Spy UFO down to the Bunker gate!',
          '#C084FC',
        );
      }
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.35) {
        this.beginCh6BunkerStory(0);
      }
    }
  }

  private getCh6BunkerCaption(t: number): {
    act: Ch6BunkerAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.5) {
      return {
        act: 'ch6_spy_drop',
        location: 'Planet AARON · Spy UFO Bunker Gate Drop',
        caption: {
          speaker: 'Joe',
          role: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Spy UFO dropping the squad right outside the Grey Bunker entrance on Planet AARON! Stay sharp!',
        },
      };
    }
    if (t < 8.5) {
      return {
        act: 'ch6_gate_breach',
        location: 'Planet AARON · Bunker Gate Breach',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'Planting breach charges on the outer Bunker gate—STAND BACK! BLOW IT WIDE OPEN!!',
        },
      };
    }
    return {
      act: 'ch6_enter_corridor',
      location: 'Planet AARON · Entering Underground Grey Bunker',
      caption: {
        speaker: 'KreekCraft',
        role: 'Recon & Comms Lead',
        accentColor: '#EF4444',
        text: 'We are inside the Bunker! Weapons hot—heavy Grey guards ahead in the corridor!',
      },
    };
  }

  private updateCh6BunkerStory(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 11.5;
    const { act, caption } = this.getCh6BunkerCaption(this.storyTime);
    this.ch6BunkerAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'caseoh', caption.text, true);
    }

    this.setSceneVisibility('ch6_bunker');
    this.scene.background = new THREE.Color(0x0c0518);
    this.scene.fog = new THREE.FogExp2(0x110722, 0.0065);
    this.hemiLight.intensity = 0.72;
    this.keyLight.color.setHex(0xd8b4fe);
    this.keyLight.intensity = 1.6;

    const rig = this.ch6BunkerRig;
    const dropT = THREE.MathUtils.clamp(this.storyTime / 4.2, 0, 1);
    const dropEase = THREE.MathUtils.smoothstep(dropT, 0, 1);
    rig.spyUfo.position.set(
      0,
      THREE.MathUtils.lerp(24, 7.2, dropEase) + Math.sin(elapsed * 2.5) * 0.25,
      THREE.MathUtils.lerp(14, 3.2, dropEase),
    );
    rig.spyUfo.rotation.y = elapsed * 1.8;
    rig.spyBeam.visible = this.storyTime < 5.6;

    if (this.storyTime >= 6.8 && !this.ch6BreachExplosionPlayed) {
      this.ch6BreachExplosionPlayed = true;
      this.audio.playKeiExplosion();
    }

    const breachT = THREE.MathUtils.clamp((this.storyTime - 6.8) / 2.2, 0, 1);
    const breachSlide = THREE.MathUtils.smoothstep(breachT, 0, 1);
    rig.gateLeft.position.x = THREE.MathUtils.lerp(-2.15, -6.4, breachSlide);
    rig.gateRight.position.x = THREE.MathUtils.lerp(2.15, 6.4, breachSlide);
    const glowFade = breachT > 0 && breachT < 1 ? Math.sin(breachT * Math.PI) : 0;
    (rig.breachGlow.material as THREE.MeshBasicMaterial).opacity = glowFade * 0.9;
    rig.breachGlow.scale.setScalar(1 + breachT * 2.2);
    rig.breachLight.intensity = glowFade * 12;

    const marchT = THREE.MathUtils.clamp((this.storyTime - 4.5) / 6.5, 0, 1);
    CREW_MANIFEST.forEach((member, idx) => {
      const crew = this.ch6BunkerCrew.get(member.id);
      if (!crew) return;
      crew.group.visible = this.storyTime >= 2.2;
      crew.group.position.set(
        -3.2 + idx * 1.6,
        this.storyTime < 3.6 ? THREE.MathUtils.lerp(4.0, 0, THREE.MathUtils.clamp((this.storyTime - 2.2) / 1.4, 0, 1)) : 0,
        THREE.MathUtils.lerp(3.5 + (idx % 2) * 1.1, -18.5, marchT),
      );
      crew.group.lookAt(crew.group.position.x, 0, -24);
      const stride = marchT > 0 ? Math.sin(elapsed * 9.5 + idx) * 0.52 : 0;
      crew.leftLeg.rotation.x = stride;
      crew.rightLeg.rotation.x = -stride;
      crew.rightArm.rotation.x = -0.35;
    });

    const shake = this.storyTime >= 6.8 && this.storyTime < 7.6 ? 0.16 : 0;
    this.camera.position.set(
      THREE.MathUtils.lerp(-11, 2.5, marchT) + harmonicTremor(elapsed, 40, 58) * shake,
      THREE.MathUtils.lerp(8.5, 3.2, marchT) + harmonicTremor(elapsed + 0.5, 36, 52) * shake,
      THREE.MathUtils.lerp(18, -5.5, marchT),
    );
    this.camera.lookAt(0, 3.2, -18);

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.beginCh6CorridorCombat();
    }
  }

  private updateCh6HackGate(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    const rig = this.ch6CorridorRig;
    rig.securityBarrier.visible = false;
    rig.wireHoloRing.rotation.z = elapsed * 2.2;
    rig.wireHoloRing.visible = !this.ch6Hack.wireGrabbed;
    rig.wireCoilMesh.visible = !this.ch6Hack.wireGrabbed;
    rig.wireCoilMesh.rotation.z = elapsed * 1.8;

    rig.socketHoloRing.rotation.z = elapsed * 2.4;
    rig.socketHoloRing.visible = this.ch6Hack.wireGrabbed && !this.ch6Hack.wirePlugged;
    rig.pluggedWireCable.visible = this.ch6Hack.wirePlugged;
    if (this.ch6Hack.wirePlugged) {
      rig.wireCableMat.emissiveIntensity = 1.45 + Math.sin(elapsed * 7) * 0.45;
    }

    rig.computerHoloRing.rotation.z = elapsed * 2.4;
    rig.computerHoloRing.visible = this.ch6Hack.wirePlugged && !this.ch6Hack.passwordCracked;
    rig.computerScreenMat.emissive.setHex(
      this.ch6Hack.passwordCracked ? 0x10b981 : this.ch6Hack.wirePlugged ? 0x38bdf8 : 0x9333ea,
    );

    const targetGateX = this.ch6Hack.gateOpen ? 9.2 : 3.0;
    rig.blastGateLeft.position.x = THREE.MathUtils.damp(rig.blastGateLeft.position.x, -targetGateX, 6, delta);
    rig.blastGateRight.position.x = THREE.MathUtils.damp(rig.blastGateRight.position.x, targetGateX, 6, delta);
    rig.gateBeaconMat.color.setHex(this.ch6Hack.gateOpen ? 0x10b981 : 0xef4444);
    rig.gateBeaconMat.emissive.setHex(this.ch6Hack.gateOpen ? 0x10b981 : 0xef4444);
    rig.labPortalThreshold.visible = this.ch6Hack.gateOpen;

    if (!this.ch6Hack.modalOpen) {
      _euler.set(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
      _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
      _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

      let moveF = -this.touchMoveY;
      let moveR = this.touchMoveX;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

      _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
      if (_dir.lengthSq() > 1) _dir.normalize();

      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 8.4, 12, delta);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 8.4, 12, delta);
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * delta, -11.3, 11.3);
      const minZ = this.ch6Hack.gateOpen ? -24.8 : -22.2;
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * delta, minZ, 24.8);
    } else {
      this.playerVel.set(0, 0, 0);
    }

    this.playerPos.y = 1.75;
    this.camera.position.copy(this.playerPos);

    // Determine nearby contextual action for [E] / Use button
    const dWire = Math.hypot(this.playerPos.x - -5.2, this.playerPos.z - -18.5);
    const dSocket = Math.hypot(this.playerPos.x - 0, this.playerPos.z - -21.6);
    const dComputer = Math.hypot(this.playerPos.x - 5.2, this.playerPos.z - -18.5);
    const dPortal = Math.hypot(this.playerPos.x - 0, this.playerPos.z - -22.8);

    let nearby: Ch6HackNearbyAction = null;
    if (!this.ch6Hack.wireGrabbed && dWire < 3.4) {
      nearby = 'grab_wire';
    } else if (this.ch6Hack.wireGrabbed && !this.ch6Hack.wirePlugged && dSocket < 3.4) {
      nearby = 'plug_wire';
    } else if (this.ch6Hack.wirePlugged && !this.ch6Hack.passwordCracked && dComputer < 3.4) {
      nearby = 'open_computer';
    } else if (this.ch6Hack.gateOpen && dPortal < 3.6) {
      nearby = 'enter_lab';
    }
    this.ch6Hack.nearbyAction = nearby;

    this.updateStandingCrewInteractions(this.squadActors, delta, elapsed);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.ch6Hack.gateOpen && this.playerPos.z < -23.0) {
      this.beginCh6LabCombat();
    }
  }

  private getCh6ReturnCaption(t: number): {
    act: Ch6ReturnAct;
    location: string;
    caption: StoryCaption;
  } {
    if (t < 4.2) {
      return {
        act: 'ch6_lab_demolished',
        location: 'Planet AARON Orbit · Bunker Weapons Lab Obliterated',
        caption: {
          speaker: 'CaseOh',
          role: 'Heavy Payload Specialist',
          accentColor: '#F97316',
          text: 'BOOM!! Everything inside their giant weapons lab is wiped out—no new alien ships or guns from Planet AARON!',
        },
      };
    }
    if (t < 8.0) {
      return {
        act: 'ch6_mothership_return',
        location: 'Hyperspace Return Corridor · Back to Earth',
        caption: {
          speaker: 'Joe',
          role: 'Orbital Navigator',
          accentColor: '#38BDF8',
          text: 'Mothership warp engaged! Setting course straight home to Earth after a massive tactical victory!',
        },
      };
    }
    return {
      act: 'ch6_earth_home',
      location: 'Earth Orbit · Welcome Home Heroes',
      caption: {
        speaker: 'KreekCraft',
        role: 'Recon & Comms Lead',
        accentColor: '#10B981',
        text: 'Earth is safe! Bunker Mission complete—great job out there, squad!',
      },
    };
  }

  private updateCh6ReturnStory(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const totalDuration = 10.5;
    const { act, caption } = this.getCh6ReturnCaption(this.storyTime);
    this.ch6ReturnAct = act;

    if (caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'joe', caption.text, true);
    }

    this.setSceneVisibility('ch6_return');
    this.scene.background = new THREE.Color(0x02040e);
    this.scene.fog = new THREE.FogExp2(0x02040e, 0.0014);
    this.hemiLight.intensity = 0.76;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.65;

    const rig = this.ch6ReturnRig;
    if (this.storyTime >= 0.35 && !this.ch6ReturnBoomPlayed) {
      this.ch6ReturnBoomPlayed = true;
      this.audio.playKeiExplosion();
    }

    rig.aaronPlanet.rotation.y = elapsed * 0.06;
    rig.aaronPlanet.visible = this.storyTime < 7.2;
    rig.explosions.forEach((exp, idx) => {
      exp.visible = this.storyTime < 5.2;
      const s = 0.8 + Math.abs(Math.sin(elapsed * 5.2 + idx * 1.1)) * 1.85;
      exp.scale.setScalar(s);
    });

    const t = THREE.MathUtils.clamp(this.storyTime / totalDuration, 0, 1);
    rig.mothership.position.set(
      THREE.MathUtils.lerp(12, 0, t),
      2 + Math.sin(elapsed * 1.8) * 0.5,
      THREE.MathUtils.lerp(-14, -44, t),
    );
    rig.earthPlanet.visible = this.storyTime >= 5.0;
    rig.earthPlanet.rotation.y = elapsed * 0.04;
    rig.earthPlanet.position.set(0, 2, THREE.MathUtils.lerp(-110, -72, THREE.MathUtils.clamp((this.storyTime - 5.0) / 5.5, 0, 1)));

    const warpOn = this.storyTime >= 4.0 && this.storyTime < 8.2;
    rig.warpTunnel.visible = warpOn;
    if (warpOn) {
      _quat.identity();
      _scale.set(1, 1, 1);
      for (let i = 0; i < rig.warpSeeds.length; i++) {
        const s = rig.warpSeeds[i];
        const z = ((s.z + elapsed * s.speed + 120) % 160) - 120;
        _v1.set(s.x, s.y, z);
        _mat4.compose(_v1, _quat, _scale);
        rig.warpTunnel.setMatrixAt(i, _mat4);
      }
      rig.warpTunnel.instanceMatrix.needsUpdate = true;
    }

    this.targetFovOffset = warpOn ? 6.5 : 0;
    this.camera.position.set(
      rig.mothership.position.x + 14,
      rig.mothership.position.y + 6.5,
      rig.mothership.position.z + 22,
    );
    this.camera.lookAt(rig.mothership.position.x, rig.mothership.position.y + 1.5, rig.mothership.position.z - 16);

    if (!this.mpEnabled && this.storyTime >= totalDuration) {
      this.finishCh6ToVictory();
    }
  }

  private updateCh7Story(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const beat = getCh7StoryBeat(this.storyTime);
    this.ch7StoryAct = beat.act;
    this.ch7TvBroadcastMode = beat.tvMode;

    if (beat.caption.text !== this.lastStoryCaptionKey && this.storyTime >= 4.0) {
      this.lastStoryCaptionKey = beat.caption.text;
      if (beat.act === 'ch7_nordics_hijack') {
        this.audio.speakCharacterLine('nordics', beat.caption.text, true);
      } else {
        const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === beat.caption.speaker.toLowerCase());
        this.audio.speakCharacterLine(member?.id ?? 'joe', beat.caption.text, true);
      }
    }

    if (this.storyTime >= 9.5 && !this.ch7FlickerSfxPlayed) {
      this.ch7FlickerSfxPlayed = true;
      this.audio.playTvFlickerStatic();
    }
    if (this.storyTime >= 11.8 && !this.ch7HorrorSfxPlayed) {
      this.ch7HorrorSfxPlayed = true;
      this.audio.playAnalogHorrorDrone();
    }
    if (this.storyTime >= 25.0 && !this.ch7ReturnNormalSfxPlayed) {
      this.ch7ReturnNormalSfxPlayed = true;
      this.audio.playTvFlickerStatic();
    }
    if (this.storyTime >= 35.6 && !this.ch7TelescopeBoomPlayed) {
      this.ch7TelescopeBoomPlayed = true;
      this.audio.playTelescopeShatter();
    }

    // Act 0: Pure Black Title Card ("CHAPTER 7 PART 1" / "THE NORDICS ARC")
    if (this.storyTime < 4.0) {
      this.setSceneVisibility('void');
      this.scene.background = new THREE.Color(0x000000);
      this.scene.fog = new THREE.FogExp2(0x000000, 0.0005);
      this.camera.position.set(0, 6, 18);
      this.camera.lookAt(0, 6, 0);
      return;
    }

    // Acts 1..4 (4.0s .. 29.0s): City Plaza TV Broadcast, Analog Horror Hijack & Frightened Citizens
    if (this.storyTime < 29.0) {
      this.setSceneVisibility('ch7_city');
      const rig = this.ch7CityRig;
      const tvMode =
        beat.tvMode === 'flicker' || beat.tvMode === 'analog_horror' ? beat.tvMode : 'normal';

      if (tvMode === 'analog_horror') {
        this.scene.background = new THREE.Color(0x020604);
        this.scene.fog = new THREE.FogExp2(0x020604, 0.006);
        this.hemiLight.intensity = 0.42;
        this.keyLight.color.setHex(0x86efac);
        this.keyLight.intensity = 0.95;
        rig.tvGlowLight.color.setHex(0x22c55e);
        rig.tvGlowLight.intensity = 2.6 + Math.sin(elapsed * 24) * 0.6;
      } else if (tvMode === 'flicker') {
        this.scene.background = new THREE.Color(0x060911);
        this.scene.fog = new THREE.FogExp2(0x060911, 0.005);
        this.hemiLight.intensity = 0.55;
        rig.tvGlowLight.color.setHex(Math.sin(elapsed * 45) > 0 ? 0xef4444 : 0x22c55e);
        rig.tvGlowLight.intensity = 3.0;
      } else {
        this.scene.background = new THREE.Color(0x091326);
        this.scene.fog = new THREE.FogExp2(0x091326, 0.0038);
        this.hemiLight.intensity = 0.72;
        this.keyLight.color.setHex(0xe0f2fe);
        this.keyLight.intensity = 1.45;
        rig.tvGlowLight.color.setHex(0x38bdf8);
        rig.tvGlowLight.intensity = 2.1;
      }

      if (elapsed - rig.lastDrawTime > 0.08 || rig.lastDrawTime < 0) {
        rig.lastDrawTime = elapsed;
        drawCh7CityTvFrame(rig.tvScreenCtx, 512, 320, tvMode, elapsed, this.storyTime);
        rig.tvScreenTex.needsUpdate = true;
      }

      // Animate city citizens watching TV calmly vs panicking & talking to each other
      const isPanicking = this.storyTime >= 25.0;
      const isShocked = this.storyTime >= 11.8 && this.storyTime < 25.0;
      rig.crowd.forEach((person, i) => {
        if (isPanicking) {
          const partnerYaw = i % 2 === 0 ? person.baseYaw - 0.85 : person.baseYaw + 0.85;
          person.group.rotation.y = partnerYaw + Math.sin(elapsed * 5.2 + i) * 0.25;
          person.head.rotation.y = Math.sin(elapsed * 8.0 + i * 1.3) * 0.35;
          person.leftArm.rotation.x = -0.85 + Math.sin(elapsed * 9 + i) * 0.35;
          person.rightArm.rotation.x = -0.85 + Math.cos(elapsed * 9 + i) * 0.35;
          person.upperBody.position.y = 0.78 + Math.abs(Math.sin(elapsed * 7 + i)) * 0.06;
        } else if (isShocked) {
          person.group.rotation.y = person.baseYaw;
          person.head.rotation.y = Math.sin(elapsed * 18 + i) * 0.03;
          person.leftArm.rotation.x = -0.35;
          person.rightArm.rotation.x = -0.35;
          person.upperBody.position.y = 0.78;
        } else {
          person.group.rotation.y = person.baseYaw + Math.sin(elapsed * 0.9 + i) * 0.06;
          person.head.rotation.y = Math.sin(elapsed * 1.2 + i) * 0.08;
          person.leftArm.rotation.x = 0.05;
          person.rightArm.rotation.x = 0.05;
          person.upperBody.position.y = 0.78 + Math.sin(elapsed * 2 + i) * 0.015;
        }
      });

      const shakeAmp = tvMode === 'flicker' ? 0.08 : tvMode === 'analog_horror' ? 0.025 : 0;
      const camZoom = this.storyTime >= 11.8 && this.storyTime < 25.0 ? 1.0 : 0.0;
      this.camera.position.set(
        THREE.MathUtils.lerp(-4.5, 0.2, camZoom) + harmonicTremor(elapsed, 38, 52) * shakeAmp,
        THREE.MathUtils.lerp(2.7, 3.1, camZoom) + harmonicTremor(elapsed + 0.4, 34, 49) * shakeAmp,
        THREE.MathUtils.lerp(4.4, 0.8, camZoom),
      );
      this.camera.lookAt(0, 2.95, -6.5);
      return;
    }

    // Acts 5..7 (29.0s .. 43.0s): Space HQ Telescope Destroyed + Crew Discussion
    this.setSceneVisibility('ch7_hq');
    this.scene.background = new THREE.Color(0x040814);
    this.scene.fog = new THREE.FogExp2(0x040814, 0.0028);
    this.hemiLight.intensity = 0.85;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.72;

    const hq = this.ch7HqRig;
    const hqMode: 'telescope_ok' | 'telescope_attack' | 'telescope_lost' =
      beat.tvMode === 'telescope_attack'
        ? 'telescope_attack'
        : beat.tvMode === 'telescope_lost'
          ? 'telescope_lost'
          : 'telescope_ok';

    if (elapsed - hq.lastTvDrawTime > 0.09 || hq.lastTvDrawTime < 0) {
      hq.lastTvDrawTime = elapsed;
      drawCh7HqTelescopeOverlay(hq.hqTvOverlayCtx, 512, 256, hqMode, elapsed);
      hq.hqTvOverlayTex.needsUpdate = true;
    }

    // Telescope & Nordics Warship animation inside the Space HQ TV feed
    const destroyed = this.storyTime >= 35.6;
    hq.telescopeModel.visible = !destroyed;
    hq.telescopeModel.rotation.y = 0.5 + Math.sin(elapsed * 0.8) * 0.12;

    const shipWarpT = THREE.MathUtils.clamp((this.storyTime - 32.0) / 2.2, 0, 1);
    hq.nordicsShip.visible = this.storyTime >= 32.0 && this.storyTime < 37.8;
    hq.nordicsShip.position.set(THREE.MathUtils.lerp(5.2, 2.6, shipWarpT), 0.5 + Math.sin(elapsed * 3) * 0.12, -2.2);
    hq.nordicsShip.rotation.y = elapsed * 1.4;

    const firingLaser = this.storyTime >= 34.4 && this.storyTime < 35.9;
    hq.nordicsBeam.visible = firingLaser;
    hq.telescopeFlashLight.intensity =
      this.storyTime >= 35.4 && this.storyTime < 36.8 ? 10 : firingLaser ? 4 : 0;

    hq.telescopeShards.forEach((shard, idx) => {
      shard.visible = destroyed && this.storyTime < 37.8;
      if (shard.visible) {
        const dtShard = Math.max(0, this.storyTime - 35.6);
        const angle = (idx / hq.telescopeShards.length) * Math.PI * 2;
        shard.position.set(
          -1.8 + Math.cos(angle) * dtShard * 1.9,
          -0.2 + Math.sin(angle * 1.7) * dtShard * 1.1,
          -2.5 + Math.cos(angle * 2.1) * dtShard * 0.5,
        );
        shard.rotation.set(elapsed * 4 + idx, elapsed * 3, 0);
      }
    });

    this.applyCh7HqVisuals(elapsed, false);

    // Animate 5 crewmates turning from the giant TV toward the Holo-Table to discuss the build
    const discussPhase = this.storyTime >= 38.5;
    CREW_MANIFEST.forEach((member, idx) => {
      const crew = this.ch7HqCrew.get(member.id);
      if (!crew) return;
      if (discussPhase) {
        crew.group.lookAt(0, 0, -5.8);
        crew.rightArm.rotation.x = -0.6 + Math.sin(elapsed * 5 + idx) * 0.25;
      } else {
        crew.group.lookAt(0, 3.8, -12.2);
        crew.rightArm.rotation.x = 0.08;
      }
    });

    if (this.storyTime < 38.5) {
      const lookT = THREE.MathUtils.clamp((this.storyTime - 29.0) / 5.0, 0, 1);
      const boomShake = this.storyTime >= 35.5 && this.storyTime < 36.4 ? 0.14 : 0;
      this.camera.position.set(
        THREE.MathUtils.lerp(2.4, 0.0, lookT) + harmonicTremor(elapsed, 42, 58) * boomShake,
        THREE.MathUtils.lerp(2.6, 3.7, lookT) + harmonicTremor(elapsed + 0.3, 35, 51) * boomShake,
        THREE.MathUtils.lerp(-2.5, -5.0, lookT),
      );
      this.camera.lookAt(0, 4.3, -12.2);
    } else {
      const panT = THREE.MathUtils.clamp((this.storyTime - 38.5) / 4.5, 0, 1);
      this.camera.position.set(
        THREE.MathUtils.lerp(0.0, 5.4, panT),
        THREE.MathUtils.lerp(3.8, 3.2, panT),
        THREE.MathUtils.lerp(-3.2, -1.8, panT),
      );
      this.camera.lookAt(0, 1.4, 1.5);
    }

    if (!this.mpEnabled && this.storyTime >= CH7_STORY_DURATION) {
      this.resetTasksList(INITIAL_CH7_P1_TASKS);
      this.beginCh7HqTasksPhase();
    }
  }

  private applyCh7HqVisuals(elapsed: number, forcePaperRedraw = false): void {
    const rig = this.ch7HqRig;
    if (!rig) return;

    const designTask = this.shuttleTasks.find((t) => t.id === 'ch7_design_ship');
    const paperTask = this.shuttleTasks.find((t) => t.id === 'ch7_inspect_paper');
    const partsTask = this.shuttleTasks.find((t) => t.id === 'ch7_fix_parts');
    const gravTask = this.shuttleTasks.find((t) => t.id === 'ch7_test_gravity');
    const waterTask = this.shuttleTasks.find((t) => t.id === 'ch7_test_water');

    // Task 1: Holographic Mini Spaceship Design Spin
    const designPct = (designTask?.progress ?? 0) / 100;
    rig.holoBlueprintShip.rotation.y = elapsed * (0.9 + designPct * 2.2);
    rig.holoBlueprintShip.scale.setScalar(0.85 + designPct * 0.35);

    // Task 2: Paper Blueprint canvas inspection & APPROVED stamp
    const paperProgress = Math.round(paperTask?.progress ?? 0);
    if (forcePaperRedraw || Math.abs(paperProgress - rig.lastPaperProgress) >= 5) {
      rig.lastPaperProgress = paperProgress;
      drawCh7PaperBlueprint(
        rig.paperBlueprintCtx,
        400,
        240,
        paperProgress,
        Boolean(paperTask?.completed),
      );
      rig.paperBlueprintTex.needsUpdate = true;
    }

    // Task 3: Spare Parts Rack -> Spaceship Hull Assembly
    const partsProgress = partsTask?.progress ?? 0;
    const stepThresholds = [15, 35, 55, 75, 95];
    rig.shipAssemblyParts.forEach((part, idx) => {
      part.visible = partsProgress >= stepThresholds[idx] || Boolean(partsTask?.completed);
    });
    rig.partsRackItems.forEach((item, idx) => {
      item.visible = partsProgress < (idx + 1) * 32 && !partsTask?.completed;
    });
    rig.shipThrusterPlumes.forEach((plume, idx) => {
      plume.visible = Boolean(partsTask?.completed) || this.phase === 'ch7_p1_ending';
      if (plume.visible) {
        plume.scale.y = 0.85 + Math.sin(elapsed * 22 + idx) * 0.22;
      }
    });

    // Task 4: Interior Artificial Gravity Ring & Floating Test Cubes
    const gravPct = (gravTask?.progress ?? 0) / 100;
    const gravDone = Boolean(gravTask?.completed);
    rig.gravityRingOuter.rotation.x = elapsed * (0.7 + gravPct * 2.6);
    rig.gravityRingInner.rotation.z = -elapsed * (1.1 + gravPct * 3.0);
    rig.gravityCore.rotation.y = elapsed * 2.2;
    rig.gravityFieldLight.color.setHex(gravDone ? 0x22c55e : 0xa855f7);
    rig.gravityFieldLight.intensity = 1.1 + gravPct * 1.4;
    rig.gravityTestSpheres.forEach((cube, i) => {
      const hoverAmp = gravDone ? 0.04 : 0.28 * (1 - gravPct * 0.65);
      const baseHeight = gravDone ? 1.05 + i * 0.14 : 1.45 + i * 0.42;
      cube.position.y = baseHeight + Math.sin(elapsed * (2.5 + i * 0.5) + i) * hoverAmp;
      cube.rotation.set(elapsed * (0.8 + i * 0.2), elapsed * 1.1, 0);
    });

    // Task 5: Interior Water Supply Bay Fill Level
    const waterPct = (waterTask?.progress ?? 0) / 100;
    const fillScale = 0.15 + waterPct * 0.85;
    rig.waterColumnLeft.scale.y = fillScale;
    rig.waterColumnLeft.position.y = 0.9 + fillScale * 0.95;
    rig.waterColumnRight.scale.y = fillScale;
    rig.waterColumnRight.position.y = 0.9 + fillScale * 0.95;
    rig.waterPipeFlowMat.emissiveIntensity = 0.4 + waterPct * 1.25 + Math.sin(elapsed * 6) * 0.15;
    rig.waterBayLight.intensity = 0.9 + waterPct * 1.4;

    // Station Pedestals
    rig.earthViewport.rotation.y = elapsed * 0.04;
    for (const task of this.shuttleTasks) {
      const st = rig.stations[task.id];
      if (!st) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      st.holoRing.rotation.z = elapsed * (done ? 2.8 : 1.1);
      st.holoRing.scale.setScalar(done ? 1.15 : 1.0 + Math.sin(elapsed * 4.2) * 0.08);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      st.statusMat.color.setHex(targetHex);
      st.statusMat.emissive.setHex(targetHex);
      st.statusMat.emissiveIntensity = done ? 1.65 : 1.0 + tNorm * 0.6;
      st.beaconLight.color.setHex(targetHex);
      st.beaconLight.intensity = done ? 1.6 : 1.0 + tNorm * 0.5;
      st.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.0) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  }

  private updateCh7HqTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 7.4, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 7.4, 12, delta);
    let nx = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * delta, -14.2, 14.2);
    let nz = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * delta, -10.8, 12.2);

    // Keep Holo-Table center clear at (0, -5.8)
    const holoDist = Math.hypot(nx, nz - -5.8);
    if (holoDist < 2.25 && holoDist > 0.01) {
      nx = (nx / holoDist) * 2.25;
      nz = -5.8 + ((nz - -5.8) / holoDist) * 2.25;
    }

    // Spaceship hull wall collision: keep interior walkable (|x| <= 2.65, z: 2.8..9.9) and exterior around ship outside
    const wasInsideShip = Math.abs(this.playerPos.x) < 2.95 && this.playerPos.z > 2.75 && this.playerPos.z < 10.4;
    if (wasInsideShip) {
      nx = THREE.MathUtils.clamp(nx, -2.65, 2.65);
      nz = THREE.MathUtils.clamp(nz, 1.0, 9.9);
      if (nz < 2.95) {
        nx = THREE.MathUtils.clamp(nx, -1.45, 1.45);
      }
    } else if (nz > 2.65 && nz < 11.1 && Math.abs(nx) < 3.7) {
      if (this.playerPos.z <= 2.75 && Math.abs(nx) <= 1.5) {
        // Walking smoothly onto the front boarding ramp
      } else if (this.playerPos.z <= 2.75) {
        nz = 2.65;
      } else if (this.playerPos.z >= 10.8) {
        nz = 11.1;
      } else {
        nx = nx >= 0 ? 3.7 : -3.7;
      }
    }

    const floorY = getCh7FloorHeightAt(nx, nz);
    const smoothY = THREE.MathUtils.damp(this.playerPos.y, floorY + 1.7, 14, delta);
    this.playerPos.set(nx, smoothY, nz);
    this.camera.position.copy(this.playerPos);

    this.applyCh7HqVisuals(elapsed, false);
    this.updateStandingCrewInteractions(this.ch7HqCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      if (this.tasksCompleteHoldTimer === 0) {
        this.pushRadio(
          'Darrin',
          'All 5 Spaceship construction tasks complete! Finalizing Space HQ inspection!',
          '#22C55E',
        );
      }
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.beginCh7Ending(0);
      }
    }
  }

  private updateCh7Ending(delta: number, elapsed: number): void {
    if (!this.mpEnabled) {
      this.storyTime += delta;
    }
    const beat = getCh7EndingBeat(this.storyTime);
    this.ch7EndingAct = beat.act;

    if (beat.caption.text !== this.lastStoryCaptionKey) {
      this.lastStoryCaptionKey = beat.caption.text;
      const member = CREW_MANIFEST.find((m) => m.name.toLowerCase() === beat.caption.speaker.toLowerCase());
      this.audio.speakCharacterLine(member?.id ?? 'darrin', beat.caption.text, true);
    }

    this.setSceneVisibility('ch7_hq');
    this.scene.background = new THREE.Color(0x040814);
    this.scene.fog = new THREE.FogExp2(0x040814, 0.0028);
    this.hemiLight.intensity = 0.88;
    this.keyLight.color.setHex(0xe0f2fe);
    this.keyLight.intensity = 1.85;

    this.applyCh7HqVisuals(elapsed, false);
    CREW_MANIFEST.forEach((member, idx) => {
      const crew = this.ch7HqCrew.get(member.id);
      if (!crew) return;
      crew.group.lookAt(0, 1.8, 6.5);
      crew.rightArm.rotation.x = -0.5 + Math.sin(elapsed * 4 + idx) * 0.15;
    });

    const camT = THREE.MathUtils.clamp(this.storyTime / 4.5, 0, 1);
    this.camera.position.set(
      THREE.MathUtils.lerp(-8.8, 8.2, camT),
      THREE.MathUtils.lerp(4.2, 5.0, camT),
      THREE.MathUtils.lerp(-1.2, -3.6, camT),
    );
    this.camera.lookAt(0, 2.0, 6.6);

    if (!this.mpEnabled && this.storyTime >= CH7_ENDING_DURATION) {
      this.finishCh7ToVictory();
    }
  }

  private applyCh4StationLabVisuals(elapsed: number): void {
    const doneCount = this.shuttleTasks.filter((t) => t.completed).length;
    this.ch4StationLabRig.holoHelix.rotation.y = elapsed * (0.8 + doneCount * 0.45);
    this.ch4StationLabRig.holoHelix.position.y = 2.05 + Math.sin(elapsed * 2.5) * 0.08;

    for (const task of this.shuttleTasks) {
      const rig = this.ch4StationLabRig.stations[task.id];
      if (!rig) continue;
      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.55 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.animParts.forEach((p, idx) => {
        p.rotation.y = elapsed * (1.2 + tNorm * 3.0) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  }

  private applyMarsShipStationVisuals(elapsed: number): void {
    for (const task of this.shuttleTasks) {
      const rig = this.marsShipTasksRig.stations[task.id];
      if (!rig) continue;

      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      rig.holoRing.scale.setScalar(done ? 1.12 : 1.0 + Math.sin(elapsed * 4) * 0.08);

      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.5 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.beaconLight.intensity = done ? 1.5 : 0.9 + tNorm * 0.5;

      if (task.id === 'ch2_nav_course' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.y = elapsed * (0.9 + tNorm * 2.2);
        rig.animParts[1].rotation.z = elapsed * (1.2 + tNorm * 2.8);
      } else if (task.id === 'ch2_eat' && rig.animParts[0]) {
        rig.animParts[0].rotation.y = Math.sin(elapsed * 2.2) * 0.18;
        rig.animParts[0].scale.setScalar(Math.max(0.25, 1.0 - tNorm * 0.65));
      } else if (task.id === 'ch2_seed') {
        rig.animParts.forEach((stem, idx) => {
          const growth = 0.18 + tNorm * (0.95 + idx * 0.12);
          stem.scale.y = growth;
          stem.position.y = 1.04 + growth * 0.24;
        });
      } else if (task.id === 'ch2_inspect_parts' && rig.animParts[0]) {
        rig.animParts[0].position.y = 1.1 + Math.sin(elapsed * (2.5 + tNorm * 4)) * 0.45;
      } else if (task.id === 'ch2_eva_solar' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.z = THREE.MathUtils.lerp(-1.25, 0.0, tNorm);
        rig.animParts[1].rotation.y = elapsed * (1.4 + tNorm * 2.8);
      } else if (task.id === 'ch2_inspect_engine' && rig.animParts[0]) {
        rig.animParts[0].rotation.z = elapsed * (1.2 + tNorm * 3.5);
      }
    }
  }

  private applyMarsBaseStationVisuals(elapsed: number): void {
    const allDone = this.shuttleTasks.length > 0 && this.shuttleTasks.every((t) => t.completed);
    this.marsBaseInteriorRig.alarmLight.intensity = allDone ? 2.5 + Math.sin(elapsed * 16) * 2.0 : 0;

    this.marsBaseInteriorRig.domeRibGlows.forEach((strip) => {
      const mat = strip.material as THREE.MeshStandardMaterial;
      if (allDone) {
        mat.color.setHex(0xef4444);
        mat.emissive.setHex(0xdc2626);
        mat.emissiveIntensity = 1.2 + Math.sin(elapsed * 14) * 0.6;
      } else {
        mat.color.setHex(0x38bdf8);
        mat.emissive.setHex(0x0284c7);
        mat.emissiveIntensity = 1.0;
      }
    });

    for (const task of this.shuttleTasks) {
      const rig = this.marsBaseInteriorRig.stations[task.id];
      if (!rig) continue;

      const tNorm = task.progress / 100;
      const done = task.completed;
      rig.holoRing.rotation.z = elapsed * (done ? 2.6 : 1.0);
      rig.holoRing.scale.setScalar(done ? 1.12 : 1.0 + Math.sin(elapsed * 4) * 0.08);

      const targetHex = done ? 0x10b981 : parseInt(task.accentHex.replace('#', ''), 16);
      rig.statusMat.color.setHex(targetHex);
      rig.statusMat.emissive.setHex(targetHex);
      rig.statusMat.emissiveIntensity = done ? 1.5 : 1.0 + tNorm * 0.5;
      rig.beaconLight.color.setHex(targetHex);
      rig.beaconLight.intensity = done ? 1.5 : 0.9 + tNorm * 0.5;

      if (task.id === 'base_power' && rig.animParts.length >= 2) {
        const spd = 0.8 + tNorm * 3.8;
        rig.animParts[0].rotation.x = elapsed * spd;
        rig.animParts[1].rotation.y = elapsed * spd * 1.25;
      } else if (task.id === 'base_water' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.y = elapsed * (1.2 + tNorm * 4.5);
        rig.animParts[1].scale.y = 0.45 + tNorm * 0.65;
      } else if (task.id === 'base_airlock' && rig.animParts[0]) {
        rig.animParts[0].rotation.x = tNorm * Math.PI * 4;
      } else if (task.id === 'base_armory' && rig.animParts.length >= 2) {
        rig.animParts[0].position.z = -0.52 - tNorm * 0.55;
        rig.animParts[1].position.z = 0.52 + tNorm * 0.55;
      } else if (task.id === 'base_turrets' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.y = Math.sin(elapsed * (1.1 + tNorm * 2.2)) * 0.85;
        rig.animParts[1].rotation.z = elapsed * (1.2 + tNorm * 2.5);
      } else if (task.id === 'base_radar' && rig.animParts.length >= 2) {
        rig.animParts[0].rotation.y = elapsed * (0.8 + tNorm * 2.4);
        rig.animParts[1].rotation.z = elapsed * (1.2 + tNorm * 3.0);
      }
    }
  }

  private clampCh2ShipPosition(nextX: number, nextZ: number, prevZ: number): [number, number] {
    // Interior deck: x in [-3.75, 3.75], z in [-4.5, 4.0]
    // Open Aft Airlock Doorway at z = 4.0: |x| <= 1.35
    // Exterior EVA Catwalk: z in [4.0, 11.2], x in [-2.35, 2.35], plus starboard inspection ledge z in [4.3, 8.1], x in [-2.35, 3.55]
    let x = nextX;
    let z = THREE.MathUtils.clamp(nextZ, -4.5, 11.15);

    if (prevZ <= 4.0 && z > 4.0) {
      if (Math.abs(x) > 1.35) {
        z = 4.0;
      }
    } else if (prevZ > 4.0 && z <= 4.0) {
      if (Math.abs(x) > 1.35) {
        z = 4.02;
      }
    }

    if (z <= 4.0) {
      x = THREE.MathUtils.clamp(x, -3.75, 3.75);
    } else {
      const onStarboardLedge = z >= 4.3 && z <= 8.1;
      x = THREE.MathUtils.clamp(x, -2.35, onStarboardLedge ? 3.55 : 2.35);
    }
    return [x, z];
  }

  private updateCh2ShipTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 5.6, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 5.6, 12, delta);
    const [cx, cz] = this.clampCh2ShipPosition(
      this.playerPos.x + this.playerVel.x * delta,
      this.playerPos.z + this.playerVel.z * delta,
      this.playerPos.z,
    );
    this.playerPos.x = cx;
    this.playerPos.z = cz;
    this.playerPos.y = 1.66 + Math.sin(elapsed * 2.2) * 0.025;
    this.camera.position.copy(this.playerPos);

    this.marsShipTasksRig.exteriorMars.rotation.y = elapsed * 0.05;
    this.marsShipTasksRig.exteriorEarth.rotation.y = elapsed * 0.04;
    this.marsShipTasksRig.consoleScreens.forEach((scr, i) => {
      (scr.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.85 + Math.sin(elapsed * 3.5 + i) * 0.2;
    });
    this.applyMarsShipStationVisuals(elapsed);
    this.updateStandingCrewInteractions(this.marsShipCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.2) {
        this.beginCh2MarsArrival(0);
      }
    }
  }

  private updateCh2BaseTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 5.6, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 5.6, 12, delta);
    let nx = this.playerPos.x + this.playerVel.x * delta;
    let nz = this.playerPos.z + this.playerVel.z * delta;
    const rad = Math.hypot(nx, nz);
    if (rad > 5.65) {
      nx *= 5.65 / rad;
      nz *= 5.65 / rad;
    }
    this.playerPos.set(nx, 1.7, nz);
    this.camera.position.copy(this.playerPos);

    this.applyMarsBaseStationVisuals(elapsed);
    this.updateStandingCrewInteractions(this.marsBaseCrew, delta, elapsed);
    this.updateTaskProximityAndWork(delta);

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      if (this.tasksCompleteHoldTimer === 0) {
        this.pushRadio(
          'KreekCraft',
          'RED ALERT! Martian Kei monsters are swarming outside Ares-01 Base! Grab your guns!',
          '#EF4444',
        );
      }
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.4) {
        this.beginCombatGameplay();
      }
    }
  }

  private updateStandingCrewInteractions(
    crewMap: Map<SquadMemberId, SquadActorRig>,
    delta: number,
    elapsed: number,
  ): void {
    let closestCrew: NearbyCrewmateInfo | null = null;
    let bestCrewDist = 3.2;
    CREW_MANIFEST.forEach((member, idx) => {
      const rig = crewMap.get(member.id);
      if (!rig) return;
      const talkLeft = Math.max(0, (this.crewTalkTimers.get(member.id) ?? 0) - delta);
      this.crewTalkTimers.set(member.id, talkLeft);

      const d = Math.hypot(this.playerPos.x - rig.group.position.x, this.playerPos.z - rig.group.position.z);
      if (d < bestCrewDist) {
        bestCrewDist = d;
        closestCrew = {
          id: member.id,
          name: member.name,
          role: member.role,
          accent: member.accent,
          stance: this.squadStances[member.id],
        };
      }

      const breathe = Math.sin(elapsed * 2.1 + idx * 1.4);
      const weightShift = Math.sin(elapsed * 1.15 + idx * 1.9);
      if (rig.upperBody) {
        rig.upperBody.rotation.x = 0.025 + breathe * 0.028;
        rig.upperBody.rotation.z = weightShift * 0.026;
        rig.upperBody.rotation.y = talkLeft > 0 ? Math.sin(elapsed * 4.2 + idx) * 0.09 : weightShift * 0.05;
      }

      if (talkLeft > 0 || d < 3.4) {
        rig.group.lookAt(this.playerPos.x, rig.group.position.y, this.playerPos.z);
        rig.head.rotation.y = Math.sin(elapsed * 3.1 + idx) * 0.14;
        rig.head.rotation.x = talkLeft > 0 ? -0.05 + Math.sin(elapsed * 6.4 + idx) * 0.07 : Math.sin(elapsed * 1.9 + idx) * 0.04;
      } else {
        rig.head.rotation.y = Math.sin(elapsed * 1.25 + idx * 1.2) * 0.34;
        rig.head.rotation.x = Math.sin(elapsed * 1.7 + idx * 0.8) * 0.05;
      }

      if (talkLeft > 0) {
        rig.rightArm.rotation.x = -0.82 + Math.sin(elapsed * 9.5 + idx) * 0.32;
        rig.rightArm.rotation.z = 0.08 + Math.cos(elapsed * 7.2) * 0.1;
        rig.leftArm.rotation.x = -0.34 + Math.sin(elapsed * 7.8 + idx + 1.1) * 0.24;
      } else {
        rig.rightArm.rotation.x = 0.18 + Math.sin(elapsed * 2.4 + idx) * 0.09 + Math.sin(elapsed * 4.8 + idx) * 0.05;
        rig.rightArm.rotation.z = 0.03 + weightShift * 0.03;
        rig.leftArm.rotation.x = Math.cos(elapsed * 2.1 + idx) * 0.08;
      }
      rig.leftLeg.rotation.x = weightShift * 0.05;
      rig.rightLeg.rotation.x = -weightShift * 0.05;
    });
    this.nearbyCrewmate = closestCrew;
  }

  private updateTaskProximityAndWork(delta: number): void {
    let closest: ShuttleTaskState | null = null;
    let bestDist = 3.35;
    for (const task of this.shuttleTasks) {
      if (task.completed) continue;
      const d = Math.hypot(this.playerPos.x - task.position[0], this.playerPos.z - task.position[2]);
      if (d < bestDist) {
        bestDist = d;
        closest = task;
      }
    }
    this.nearbyTask = closest;

    if ((this.keys['KeyE'] || this.interactHolding) && closest && !closest.completed) {
      if (this.mpEnabled) {
        this.taskWorkTimer -= delta;
        if (this.taskWorkTimer <= 0) {
          this.taskWorkTimer = 0.14;
          this.performShuttleTaskWork(closest.id, 10);
        }
      } else {
        const rate = this.phase === 'ch6_mothership_tasks' ? 38 : 54;
        this.performShuttleTaskWork(closest.id, delta * rate);
      }
    }
  }

  private performShuttleTaskWork(taskId: ShuttleTaskId, amount: number): void {
    const task = this.shuttleTasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;

    if (this.mpEnabled) {
      this.mpClient.sendTaskWork(taskId, amount);
      this.taskAudioTimer -= 0.05;
      if (this.taskAudioTimer <= 0) {
        this.taskAudioTimer = 0.22;
        this.audio.playTaskTick();
      }
      return;
    }

    task.progress = Math.min(100, task.progress + amount);
    if (task.progress >= 100) {
      task.progress = 100;
      task.completed = true;
      task.completedBy = this.mpPlayerName;
      if (taskId === 'ch7_inspect_paper') {
        this.audio.playStampApprove();
      } else {
        this.audio.playTaskComplete();
      }
      this.pushRadio(this.mpPlayerName, `${task.title} complete!`, task.accentHex);
    } else {
      this.taskAudioTimer -= 0.05;
      if (this.taskAudioTimer <= 0) {
        this.taskAudioTimer = 0.22;
        if (taskId === 'ch7_test_gravity') {
          this.ch7TaskAudioStep = (this.ch7TaskAudioStep + 1) % 3;
          if (this.ch7TaskAudioStep === 0) this.audio.playGravityHum();
          else this.audio.playTaskTick();
        } else if (taskId === 'ch7_test_water') {
          this.ch7TaskAudioStep = (this.ch7TaskAudioStep + 1) % 3;
          if (this.ch7TaskAudioStep === 0) this.audio.playWaterFlow();
          else this.audio.playTaskTick();
        } else {
          this.audio.playTaskTick();
        }
      }
    }
    this.emitHud();
  }

  private updateShuttleTasks(delta: number, elapsed: number): void {
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);

    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * 5.2, 12, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * 5.2, 12, delta);
    this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * delta, -3.35, 3.35);
    this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * delta, -2.05, 5.55);
    this.playerPos.y = 1.66 + Math.sin(elapsed * 2.2) * 0.035; // Subtle microgravity cabin float
    this.camera.position.copy(this.playerPos);

    this.animateCabinDetails(elapsed);

    // Animated standing crewmates working & conversing inside shuttle
    let closestCrew: NearbyCrewmateInfo | null = null;
    let bestCrewDist = 3.2;
    CREW_MANIFEST.forEach((member, idx) => {
      const rig = this.cabinActors.get(member.id);
      if (!rig) return;
      const talkLeft = Math.max(0, (this.crewTalkTimers.get(member.id) ?? 0) - delta);
      this.crewTalkTimers.set(member.id, talkLeft);

      const d = Math.hypot(this.playerPos.x - rig.group.position.x, this.playerPos.z - rig.group.position.z);
      if (d < bestCrewDist) {
        bestCrewDist = d;
        closestCrew = {
          id: member.id,
          name: member.name,
          role: member.role,
          accent: member.accent,
          stance: this.squadStances[member.id],
        };
      }

      const breathe = Math.sin(elapsed * 2.1 + idx * 1.4);
      const weightShift = Math.sin(elapsed * 1.15 + idx * 1.9);
      if (rig.upperBody) {
        rig.upperBody.rotation.x = 0.025 + breathe * 0.03;
        rig.upperBody.rotation.z = weightShift * 0.028;
        rig.upperBody.rotation.y = talkLeft > 0 ? Math.sin(elapsed * 4.0 + idx) * 0.08 : weightShift * 0.05;
      }

      if (talkLeft > 0 || d < 3.4) {
        rig.group.lookAt(this.playerPos.x, rig.group.position.y, this.playerPos.z);
        rig.head.rotation.y = Math.sin(elapsed * 3.1 + idx) * 0.14;
        rig.head.rotation.x = talkLeft > 0 ? -0.05 + Math.sin(elapsed * 6.2 + idx) * 0.07 : Math.sin(elapsed * 1.8 + idx) * 0.04;
      } else {
        rig.head.rotation.y = Math.sin(elapsed * 1.25 + idx * 1.2) * 0.34;
        rig.head.rotation.x = Math.sin(elapsed * 1.6 + idx) * 0.05;
      }

      if (talkLeft > 0) {
        rig.rightArm.rotation.x = -0.82 + Math.sin(elapsed * 9.5 + idx) * 0.3;
        rig.rightArm.rotation.z = 0.08 + Math.cos(elapsed * 7.2) * 0.1;
        rig.leftArm.rotation.x = -0.34 + Math.sin(elapsed * 7.8 + idx + 1.1) * 0.22;
      } else {
        rig.rightArm.rotation.x = 0.18 + Math.sin(elapsed * 2.4 + idx) * 0.09 + Math.sin(elapsed * 4.7 + idx) * 0.05;
        rig.rightArm.rotation.z = 0.03 + weightShift * 0.03;
        rig.leftArm.rotation.x = Math.cos(elapsed * 2.1 + idx) * 0.08;
      }
      rig.leftLeg.rotation.x = weightShift * 0.04;
      rig.rightLeg.rotation.x = -weightShift * 0.04;
      rig.group.position.y = Math.max(0, Math.sin(elapsed * 2 + idx) * 0.045);
    });
    this.nearbyCrewmate = closestCrew;

    // Find closest incomplete station
    let closest: ShuttleTaskState | null = null;
    let bestDist = 3.1;
    for (const task of this.shuttleTasks) {
      if (task.completed) continue;
      const d = Math.hypot(this.playerPos.x - task.position[0], this.playerPos.z - task.position[2]);
      if (d < bestDist) {
        bestDist = d;
        closest = task;
      }
    }
    this.nearbyTask = closest;

    // Hold [E] or Touch Interact button to work station smoothly
    if ((this.keys['KeyE'] || this.interactHolding) && closest && !closest.completed) {
      if (this.mpEnabled) {
        this.taskWorkTimer -= delta;
        if (this.taskWorkTimer <= 0) {
          this.taskWorkTimer = 0.14;
          this.performShuttleTaskWork(closest.id, 10);
        }
      } else {
        this.performShuttleTaskWork(closest.id, delta * 54);
      }
    }

    if (this.mpEnabled) {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    } else if (this.shuttleTasks.every((t) => t.completed)) {
      this.tasksCompleteHoldTimer += delta;
      if (this.tasksCompleteHoldTimer >= 1.2) {
        this.enterStoryLocal(18.0, true);
      }
    }
  }

  private updateCombat(delta: number, elapsed: number): void {
    // Cooldowns & timers
    if (this.fireCooldown > 0) this.fireCooldown -= delta;
    if (this.hitMarkerTimer > 0) this.hitMarkerTimer -= delta;
    if (this.killMarkerTimer > 0) this.killMarkerTimer -= delta;
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - delta * 2.4);
    if (this.healFlash > 0) this.healFlash = Math.max(0, this.healFlash - delta * 1.5);
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= delta;
      if (this.waveBannerTimer <= 0) this.waveBanner = null;
    }
    if (this.radioTimer > 0) {
      this.radioTimer -= delta;
      if (this.radioTimer <= 0) this.radioCallout = null;
    }

    if (this.duelRespawnLeft > 0) this.duelRespawnLeft = Math.max(0, this.duelRespawnLeft - delta);
    if (this.duelSpawnShieldLeft > 0) this.duelSpawnShieldLeft = Math.max(0, this.duelSpawnShieldLeft - delta);

    if (this.isSpaceCombatPhase()) {
      this.updateSpaceCombat(delta, elapsed);
      return;
    }

    // Co-op downed OR PvP Duel respawn spectator state
    const isDownedCoop = this.mpEnabled && this.health <= 0;
    if (isDownedCoop) {
      this.weaponAnchor.visible = false;
      this.playerVel.set(0, 0, 0);
      _euler.set(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
      const gy = this.getGroundY(this.playerPos.x, this.playerPos.z) + 3.2;
      this.playerPos.y = THREE.MathUtils.lerp(this.playerPos.y, gy, 0.08);
      this.camera.position.copy(this.playerPos);
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
      if (!this.isDuelPhase()) {
        this.updateKeis(delta, elapsed);
        this.updateSquadAI(delta, elapsed);
      }
      this.updateProjectiles(delta);
      this.updateTracersAndParticles(delta);
      this.updatePickups(delta, elapsed);
      return;
    }
    if (!this.weaponAnchor.visible) {
      this.weaponAnchor.visible = true;
    }

    // Shield regen after 4.5s without taking damage
    this.timeSinceHurt += delta;
    if (this.timeSinceHurt > 4.5 && this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + delta * 12);
    }

    // Reload progress
    if (this.reloading) {
      this.reloadTimer -= delta;
      if (this.reloadTimer <= 0) {
        const spec = this.getSlotSpec(this.activeWeapon);
        const st = this.ammo[this.activeWeapon];
        const needed = spec.magSize - st.mag;
        const take = Math.min(needed, st.reserve);
        st.mag += take;
        st.reserve -= take;
        this.reloading = false;
      }
    }

    // Keyboard turn fallback (Q / E)
    if (this.keys['KeyQ']) this.yaw += 2.1 * delta;
    if (this.keys['KeyE']) this.yaw -= 2.1 * delta;

    // Decay camera trauma, recoil, melee lunges & update camera-look sway
    this.camTrauma = Math.max(0, this.camTrauma - delta * 1.45);
    this.camRecoilPitch = THREE.MathUtils.damp(this.camRecoilPitch, 0, 14, delta);
    this.camRecoilYaw = THREE.MathUtils.damp(this.camRecoilYaw, 0, 14, delta);
    this.meleeCamPitch = THREE.MathUtils.damp(this.meleeCamPitch, 0, 14, delta);
    this.meleeCamRoll = THREE.MathUtils.damp(this.meleeCamRoll, 0, 14, delta);
    this.swayX = THREE.MathUtils.damp(
      this.swayX,
      THREE.MathUtils.clamp(-this.rawLookDx * 0.0014, -0.045, 0.045),
      14,
      delta,
    );
    this.swayY = THREE.MathUtils.damp(
      this.swayY,
      THREE.MathUtils.clamp(this.rawLookDy * 0.0012, -0.038, 0.038),
      14,
      delta,
    );
    this.rawLookDx = THREE.MathUtils.damp(this.rawLookDx, 0, 22, delta);
    this.rawLookDy = THREE.MathUtils.damp(this.rawLookDy, 0, 22, delta);

    const traumaSq = this.camTrauma * this.camTrauma;
    const traumaPitch = traumaSq * 0.042 * harmonicTremor(elapsed, 34, 53);
    const traumaYaw = traumaSq * 0.035 * harmonicTremor(elapsed + 0.7, 31, 47);
    const traumaRoll = traumaSq * 0.048 * harmonicTremor(elapsed + 1.3, 27, 43);

    // Player movement (WASD / Arrows)
    _euler.set(
      THREE.MathUtils.clamp(this.pitch + this.camRecoilPitch + this.meleeCamPitch + traumaPitch, -1.42, 1.42),
      this.yaw + this.camRecoilYaw + traumaYaw,
      this.meleeCamRoll + traumaRoll,
      'YXZ',
    );
    this.camera.quaternion.setFromEuler(_euler);

    _camForward.set(0, 0, -1).applyAxisAngle(_up, this.yaw);
    _camRight.set(1, 0, 0).applyAxisAngle(_up, this.yaw);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    const touchMag = Math.hypot(this.touchMoveX, this.touchMoveY);
    const sprinting = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || touchMag > 0.82);
    const meleeSpeedMult = this.activeWeapon === 'melee' ? 1.18 : 1.0;
    const moveSpeed = (sprinting ? 14.5 : 10.2) * meleeSpeedMult;

    _dir.set(0, 0, 0).addScaledVector(_camForward, moveF).addScaledVector(_camRight, moveR);
    if (_dir.lengthSq() > 1) _dir.normalize();

    const accel = this.onGround ? 14 : 5;
    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * moveSpeed, accel, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * moveSpeed, accel, delta);

    if (this.keys['Space'] && this.onGround) {
      this.playerVel.y = 8.4;
      this.onGround = false;
    }

    // Europa lower gravity (~0.82x Earth feel for snappy FPS jumps)
    this.playerVel.y -= 21.5 * delta;

    this.playerPos.addScaledVector(this.playerVel, delta);

    // Clamp to playable arena / bunker bounds
    if (this.phase === 'ch6_corridor_combat') {
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -11.3, 11.3);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -13.4, 24.6);
    } else if (this.phase === 'ch6_lab_combat') {
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -30.0, 30.0);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -30.0, 30.0);
    } else {
      const maxPlayRadius = this.phase === 'duel_gun' ? 41.5 : this.chapter === 4 ? 88 : 60;
      const distFromCenter = Math.hypot(this.playerPos.x, this.playerPos.z);
      if (distFromCenter > maxPlayRadius) {
        const pull = maxPlayRadius / distFromCenter;
        this.playerPos.x *= pull;
        this.playerPos.z *= pull;
      }
    }

    // Collision push-out around landmarks or Gun Duel tactical cover blocks
    if (this.phase === 'duel_gun') {
      const pRad = 0.62;
      for (const box of this.duelCoverBoxes) {
        const dx = this.playerPos.x - box.x;
        const dz = this.playerPos.z - box.z;
        const overlapX = box.hx + pRad - Math.abs(dx);
        const overlapZ = box.hz + pRad - Math.abs(dz);
        if (overlapX > 0 && overlapZ > 0) {
          if (overlapX < overlapZ) {
            this.playerPos.x += dx >= 0 ? overlapX : -overlapX;
          } else {
            this.playerPos.z += dz >= 0 ? overlapZ : -overlapZ;
          }
        }
      }
    } else if (this.chapter === 6) {
      // Bunker Corridor / Giant Lab use rectangular walls clamped above
    } else if (this.chapter === 2) {
      const dxB = this.playerPos.x - 0;
      const dzB = this.playerPos.z + 16;
      const dB = Math.hypot(dxB, dzB);
      if (dB < 13.5 && dB > 0.01) {
        this.playerPos.x = (dxB / dB) * 13.5;
        this.playerPos.z = -16 + (dzB / dB) * 13.5;
      }
      const dxS = this.playerPos.x - 18;
      const dzS = this.playerPos.z + 12;
      const dS = Math.hypot(dxS, dzS);
      if (dS < 4.5 && dS > 0.01) {
        this.playerPos.x = 18 + (dxS / dS) * 4.5;
        this.playerPos.z = -12 + (dzS / dS) * 4.5;
      }
    } else {
      const dxR = this.playerPos.x - 0;
      const dzR = this.playerPos.z + 16;
      const dR = Math.hypot(dxR, dzR);
      if (dR < 6.8 && dR > 0.01) {
        this.playerPos.x = (dxR / dR) * 6.8;
        this.playerPos.z = -16 + (dzR / dR) * 6.8;
      }
    }

    const groundY = this.getGroundY(this.playerPos.x, this.playerPos.z) + 1.75;
    if (this.playerPos.y <= groundY) {
      if (!this.wasOnGround && this.playerVel.y < -3.0) {
        this.landDipVel -= Math.min(1.6, Math.abs(this.playerVel.y) * 0.085);
      }
      this.playerPos.y = groundY;
      this.playerVel.y = 0;
      this.onGround = true;
    }
    this.wasOnGround = this.onGround;

    // Damped landing spring + subtle headbob
    this.landDipVel += (-this.landDipSpring * 180 - this.landDipVel * 18) * delta;
    this.landDipSpring = THREE.MathUtils.clamp(this.landDipSpring + this.landDipVel * delta, -0.22, 0.08);

    const moveMag = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (moveMag > 0.8 && this.onGround) {
      this.weaponBobPhase += delta * (sprinting ? 12.2 : 8.5);
    }
    this.sprintBlend = THREE.MathUtils.damp(
      this.sprintBlend,
      sprinting && moveMag > 2 && this.onGround ? 1 : 0,
      10,
      delta,
    );
    this.targetFovOffset = this.sprintBlend * 5.2 + (this.meleeSwingTimer > 0 ? 1.8 : 0);

    const camStepBob =
      moveMag > 0.8 && this.onGround ? Math.sin(this.weaponBobPhase * 2) * (0.016 + this.sprintBlend * 0.016) : 0;
    this.camera.position.set(
      this.playerPos.x,
      this.playerPos.y + this.landDipSpring + camStepBob,
      this.playerPos.z,
    );

    // Auto-fire if holding mouse button, F key, or mobile Fire button
    if (this.mouseDown || this.keys['KeyF'] || this.touchFiring) {
      this.firePlayerWeapon();
    }

    // Weapon viewmodel sway, equip draw, recoil, slide/pump, muzzle light & animated mag reload
    this.recoilOffset = THREE.MathUtils.damp(this.recoilOffset, 0, 16, delta);
    this.weaponEquipAnim = THREE.MathUtils.damp(this.weaponEquipAnim, 0, 14, delta);
    this.muzzleLight.intensity = THREE.MathUtils.damp(this.muzzleLight.intensity, 0, 28, delta);
    const targetSpread = Math.min(
      1.6,
      this.recoilOffset * 4.6 + this.sprintBlend * 0.42 + (!this.onGround ? 0.55 : 0) + (this.meleeSwingTimer > 0 ? 0.35 : 0),
    );
    this.crosshairSpread = THREE.MathUtils.damp(this.crosshairSpread, targetSpread, 16, delta);
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= delta;
      if (this.muzzleFlashTimer <= 0) {
        this.weaponRigs[this.activeWeapon].muzzleFlash.visible = false;
      }
    }

    if (this.phase === 'duel_gun') {
      if (this.duelPerimeterRing) {
        this.duelPerimeterRing.rotation.z = elapsed * 0.15;
      }
    } else if (this.phase === 'ch6_lab_combat') {
      this.ch6LabRig.overheadCranes.forEach((crane, idx) => {
        crane.position.x = Math.sin(elapsed * 0.35 + idx * 1.4) * 3.5;
      });
      this.ch6LabRig.reactorRings.forEach((ring, idx) => {
        ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.9 : -0.9);
      });
      this.ch6LabRig.destructibles.forEach((dRig, idx) => {
        const st = this.ch6Destructibles.find((d) => d.id === dRig.id);
        if (st && !st.destroyed) {
          dRig.coreMat.emissiveIntensity = THREE.MathUtils.damp(dRig.coreMat.emissiveIntensity, 1.5, 10, delta);
          dRig.animParts.forEach((p, pIdx) => {
            p.rotation.y = elapsed * (1.2 + pIdx * 0.4) + idx;
          });
        }
      });
    } else if (this.chapter === 6) {
      // Corridor Combat backdrop pulses
      this.ch6CorridorRig.securityBarrier.visible = true;
    } else if (this.chapter === 4) {
      // Animate Andromeda Spiral Galaxy, auroras, cryo-geysers & glowing sample nodes
      this.ch4AndromedaRig.galaxyDisc.rotation.z = elapsed * 0.03;
      this.ch4AndromedaRig.auroraRibbons.forEach((ribbon, idx) => {
        (ribbon.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(elapsed * 1.4 + idx) * 0.08;
      });
      this.ch4AndromedaRig.shipLandmark.warpRingFront.rotation.z = elapsed * 0.8;
      this.ch4AndromedaRig.shipLandmark.warpRingAft.rotation.z = -elapsed * 0.6;

      if (this.ch4AndromedaRig.geyserVents.length > 0) {
        this.geyserTimer -= delta;
        if (this.geyserTimer <= 0) {
          this.geyserTimer = 0.48;
          const vent =
            this.ch4AndromedaRig.geyserVents[Math.floor(Math.random() * this.ch4AndromedaRig.geyserVents.length)];
          const puff = new THREE.Mesh(
            this.sharedExhaustGeo,
            new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.36 }),
          );
          puff.scale.setScalar(0.6 + Math.random() * 0.55);
          puff.position.set(vent.x + (Math.random() - 0.5) * 0.5, vent.y + 0.4, vent.z + (Math.random() - 0.5) * 0.5);
          this.ch4AndromedaGroup.add(puff);
          this.exhaustPuffs.push({ mesh: puff, parent: this.ch4AndromedaGroup, life: 0.95, maxLife: 0.95 });
        }
        this.updateExhaustPuffs(delta);
      }

      let nearSample: AndromedaSampleState | null = null;
      let bestSampleDist = 4.6;
      for (const sample of this.ch4Samples) {
        const node = this.ch4SampleNodes.find((n) => n.id === sample.id);
        if (sample.collected) {
          if (node) node.group.visible = false;
          continue;
        }
        if (node) {
          node.group.visible = true;
          node.crystal.rotation.y = elapsed * 2.2 + sample.id;
          node.crystal.position.y = 1.05 + Math.sin(elapsed * 3.0 + sample.id) * 0.14;
          node.ring.rotation.z = elapsed * 1.6;
          const d = Math.hypot(
            this.playerPos.x - node.group.position.x,
            this.playerPos.z - node.group.position.z,
          );
          if (d < 2.65) {
            this.collectAndromedaSample(sample.id);
            continue;
          }
          if (d < bestSampleDist) {
            bestSampleDist = d;
            nearSample = sample;
          }
        }
      }
      this.ch4NearbySample = nearSample;
    } else if (this.chapter === 2) {
      if (this.marsDustPoints) {
        this.marsDustPoints.rotation.y = elapsed * 0.02;
      }
      this.marsBaseStructureRig.radarDish.rotation.y = Math.sin(elapsed * 0.55) * 0.9;
    } else {
      // Animate drifting Europa frost motes, outpost radar dish & active cryo-geyser steam vents
      if (this.frostPoints) {
        this.frostPoints.rotation.y = elapsed * 0.015;
      }
      if (this.commsDish) {
        this.commsDish.rotation.y = Math.sin(elapsed * 0.45) * 0.85;
      }
      if (this.europaDrillAuger) {
        this.europaDrillAuger.rotation.y = elapsed * 3.8;
      }
      if (this.geyserVents.length > 0) {
        this.geyserTimer -= delta;
        if (this.geyserTimer <= 0) {
          this.geyserTimer = 0.42;
          const vent = this.geyserVents[Math.floor(Math.random() * this.geyserVents.length)];
          const puff = new THREE.Mesh(
            this.sharedExhaustGeo,
            new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.38 }),
          );
          puff.scale.setScalar(0.65 + Math.random() * 0.55);
          puff.position.set(vent.x + (Math.random() - 0.5) * 0.5, vent.y + 0.4, vent.z + (Math.random() - 0.5) * 0.5);
          this.europaGroup.add(puff);
          this.exhaustPuffs.push({ mesh: puff, parent: this.europaGroup, life: 0.9, maxLife: 0.9 });
        }
        this.updateExhaustPuffs(delta);
      }
    }

    const activeRig = this.weaponRigs[this.activeWeapon];
    const activeSpec = this.getSlotSpec(this.activeWeapon);
    if (this.weaponInspectTimer > 0) this.weaponInspectTimer = Math.max(0, this.weaponInspectTimer - delta);
    if (this.meleeSwingTimer > 0) this.meleeSwingTimer = Math.max(0, this.meleeSwingTimer - delta);

    const reloadProgress = this.reloading ? 1 - this.reloadTimer / activeSpec.reloadTime : 0;
    const reloadEject =
      this.reloading && reloadProgress < 0.32 ? Math.sin((reloadProgress / 0.32) * Math.PI * 0.5) : 0;
    const reloadInsert =
      this.reloading && reloadProgress >= 0.32 && reloadProgress < 0.68
        ? Math.sin(((reloadProgress - 0.32) / 0.36) * Math.PI)
        : 0;
    const reloadRack =
      this.reloading && reloadProgress >= 0.68
        ? Math.sin(((reloadProgress - 0.68) / 0.32) * Math.PI)
        : 0;
    const reloadDip = this.reloading ? Math.sin(reloadProgress * Math.PI) * 0.19 - reloadInsert * 0.045 : 0;
    const reloadTiltZ = this.reloading ? Math.sin(reloadProgress * Math.PI) * 0.48 - reloadRack * 0.14 : 0;
    const reloadBoltPull = reloadRack * 0.095;

    // Valorant-style weapon/fist equip, multi-stage reload, slide blowback, left-hand animation & multi-beat [Y] inspect
    if (activeRig.slideMesh) {
      const baseSlideZ = activeRig.slideBaseZ ?? -0.04;
      const equipRack = this.weaponEquipAnim > 0.25 ? Math.sin(this.weaponEquipAnim * Math.PI) * 0.08 : 0;
      activeRig.slideMesh.position.z = baseSlideZ + this.recoilOffset * 0.58 + reloadBoltPull + equipRack;
    }
    if (activeRig.magMesh) {
      const baseMagY = activeRig.magBaseY ?? -0.14;
      let magDrop = 0;
      if (this.reloading) {
        if (reloadProgress < 0.32) {
          magDrop = reloadEject * 0.22;
        } else if (reloadProgress < 0.68) {
          const t = (reloadProgress - 0.32) / 0.36;
          magDrop = (1 - t * t) * 0.22;
        }
      }
      activeRig.magMesh.position.y = baseMagY - magDrop;
      if (activeRig.leftHandGroup) {
        activeRig.leftHandGroup.position.y = -0.09 - magDrop * 0.88;
        activeRig.leftHandGroup.position.z = reloadRack * 0.05;
      }
    } else if (activeRig.leftHandGroup) {
      activeRig.leftHandGroup.position.y = -0.09 + reloadRack * 0.03;
    }

    const inspectPhase = this.weaponInspectTimer > 0 ? 1 - this.weaponInspectTimer / 2.2 : 0;
    const idleBreathX = Math.sin(elapsed * 1.8) * 0.004;
    const idleBreathY = Math.cos(elapsed * 2.4) * 0.005;

    if (activeRig.modelStyle === 'melee' && activeRig.leftFistGroup && activeRig.rightFistGroup) {
      const guardBobX = Math.cos(this.weaponBobPhase * 0.5) * (0.016 + this.sprintBlend * 0.01);
      const guardBobY = Math.sin(this.weaponBobPhase) * (0.018 + this.sprintBlend * 0.012);
      const swingRaw = this.meleeSwingTimer > 0 ? 1 - this.meleeSwingTimer / 0.28 : 0;
      const swingT = swingRaw > 0 ? Math.sin(swingRaw * Math.PI) : 0;

      // Multi-beat Valorant fist knuckle-crack & guard showcase
      let fistInspRoll = 0;
      let fistInspRaise = 0;
      let fistInspTap = 0;
      if (this.weaponInspectTimer > 0) {
        if (inspectPhase < 0.42) {
          fistInspRoll = Math.sin((inspectPhase / 0.42) * Math.PI);
        } else if (inspectPhase < 0.8) {
          fistInspRaise = Math.sin(((inspectPhase - 0.42) / 0.38) * Math.PI);
        } else {
          fistInspTap = Math.sin(((inspectPhase - 0.8) / 0.2) * Math.PI);
        }
      }

      let lX = -0.46 + guardBobX + fistInspRoll * 0.06 - fistInspTap * 0.04;
      let lY = -0.03 + guardBobY - this.weaponEquipAnim * 0.24 + fistInspRaise * 0.07 + this.landDipSpring * 0.25;
      let lZ = 0.02 - fistInspRoll * 0.05;
      let lRotX = 0.28 + fistInspRoll * 0.52 + fistInspRaise * 0.25;
      let lRotY = -0.32 - fistInspRaise * 0.62;
      let lRotZ = -0.35 - fistInspRoll * 0.38;

      let rX = 0.02 - guardBobX - fistInspRoll * 0.06 + fistInspTap * 0.04;
      let rY = -0.05 - guardBobY - this.weaponEquipAnim * 0.24 + fistInspRaise * 0.07 + this.landDipSpring * 0.25;
      let rZ = 0.06 - fistInspRoll * 0.05;
      let rRotX = 0.26 + fistInspRoll * 0.52 + fistInspRaise * 0.25;
      let rRotY = 0.28 + fistInspRaise * 0.62;
      let rRotZ = 0.32 + fistInspRoll * 0.38;

      if (swingT > 0) {
        if (this.meleeCombo === 0) {
          // Crisp Left Jab + right guard tuck
          lX += swingT * 0.2;
          lY += swingT * 0.06;
          lZ -= swingT * 0.44;
          lRotZ -= swingT * 0.6;
          rZ += swingT * 0.08;
        } else if (this.meleeCombo === 1) {
          // Heavy Right Cross + left guard tuck
          rX -= swingT * 0.18;
          rY += swingT * 0.07;
          rZ -= swingT * 0.47;
          rRotZ += swingT * 0.64;
          lZ += swingT * 0.08;
        } else {
          // Double Exo-Uppercut
          lX += swingT * 0.11;
          rX -= swingT * 0.11;
          lY += swingT * 0.19;
          rY += swingT * 0.19;
          lZ -= swingT * 0.35;
          rZ -= swingT * 0.35;
          lRotX -= swingT * 0.68;
          rRotX -= swingT * 0.68;
        }
      }

      activeRig.leftFistGroup.position.set(lX, lY, lZ);
      activeRig.leftFistGroup.rotation.set(lRotX, lRotY, lRotZ);
      activeRig.rightFistGroup.position.set(rX, rY, rZ);
      activeRig.rightFistGroup.rotation.set(rRotX, rRotY, rRotZ);
    }

    // Multi-beat Valorant [Y] weapon inspect choreography
    let inspX = 0;
    let inspY = 0;
    let inspZ = 0;
    let inspPitch = 0;
    let inspYaw = 0;
    let inspRoll = 0;
    if (this.weaponInspectTimer > 0 && activeRig.modelStyle !== 'melee') {
      if (activeRig.modelStyle === 'deagle' || activeRig.modelStyle === 'pistol') {
        if (inspectPhase < 0.44) {
          const p = inspectPhase / 0.44;
          const eased = 1 - Math.pow(1 - p, 3);
          inspPitch = -eased * Math.PI * 2;
          inspY = Math.sin(p * Math.PI) * 0.065;
          inspX = -Math.sin(p * Math.PI) * 0.04;
        } else if (inspectPhase < 0.82) {
          const p = (inspectPhase - 0.44) / 0.38;
          const bell = Math.sin(p * Math.PI);
          inspX = -bell * 0.085;
          inspY = bell * 0.04;
          inspYaw = bell * 0.88;
          inspRoll = -bell * 0.44;
        } else {
          const p = (inspectPhase - 0.82) / 0.18;
          const flick = Math.sin(p * Math.PI);
          inspRoll = flick * 0.16;
          inspPitch = flick * 0.1;
        }
      } else {
        // 3-beat rifle / shotgun / sniper / heavy showcase
        if (inspectPhase < 0.34) {
          const p = inspectPhase / 0.34;
          const ease = Math.sin(p * Math.PI * 0.5);
          inspX = -ease * 0.075;
          inspY = ease * 0.045;
          inspYaw = ease * 0.72;
          inspRoll = -ease * 0.34;
        } else if (inspectPhase < 0.76) {
          const p = (inspectPhase - 0.34) / 0.42;
          const midBell = Math.sin(p * Math.PI);
          inspX = -0.075 - midBell * 0.02;
          inspY = 0.045 + midBell * 0.025;
          inspZ = -midBell * 0.04;
          inspYaw = 0.72 + midBell * 0.24;
          inspRoll = -0.34 + midBell * 0.62;
          inspPitch = midBell * 0.18;
        } else {
          const p = (inspectPhase - 0.76) / 0.24;
          const rem = Math.cos(p * Math.PI * 0.5);
          inspX = -0.075 * rem;
          inspY = 0.045 * rem;
          inspYaw = 0.72 * rem;
          inspRoll = -0.34 * rem + Math.sin(p * Math.PI) * 0.12;
        }
      }
    }

    const isDeagleSpin =
      this.weaponEquipAnim > 0.02 &&
      (activeRig.modelStyle === 'deagle' || activeRig.modelStyle === 'pistol');
    const equipSpinX = isDeagleSpin ? -this.weaponEquipAnim * Math.PI * 2 : -this.weaponEquipAnim * 0.52;
    const equipRollZ = this.weaponEquipAnim * (activeRig.modelStyle === 'melee' ? 0 : 0.3);

    const sprintRoll = this.sprintBlend * 0.18;
    const sprintDrop = this.sprintBlend * 0.022;
    const sprintYaw = this.sprintBlend * 0.14;
    this.weaponAnchor.position.set(
      0.28 + Math.cos(this.weaponBobPhase * 0.5) * (0.011 + this.sprintBlend * 0.008) + this.swayX + idleBreathX + inspX,
      -0.26 + Math.abs(Math.sin(this.weaponBobPhase)) * (0.014 + this.sprintBlend * 0.01) - reloadDip - this.weaponEquipAnim * 0.2 + this.swayY + this.landDipSpring * 0.35 + idleBreathY - sprintDrop + inspY,
      -0.45 + this.recoilOffset + inspZ,
    );
    this.weaponAnchor.rotation.set(
      this.recoilOffset * 1.45 - reloadDip * 1.1 + equipSpinX + this.swayY * 1.4 + inspPitch,
      sprintYaw + this.swayX * 1.8 + inspYaw,
      sprintRoll + reloadTiltZ + equipRollZ - this.swayX * 2.2 + inspRoll,
    );

    if (!this.mpEnabled) {
      // Solo wave spawning
      if (this.spawnQueue.length > 0) {
        this.spawnTimer -= delta;
        if (this.spawnTimer <= 0 && this.keis.length < 14) {
          const nextVariant = this.spawnQueue.shift()!;
          this.spawnKei(nextVariant);
          this.spawnTimer = nextVariant === 'overlord' ? 1.5 : 1.05;
        }
      } else if (this.keis.length === 0) {
        const ch4WaveCap = this.chapter === 4 ? 2 : this.totalWaves;
        if (!this.endlessMode && this.wave >= ch4WaveCap) {
          if (this.phase === 'ch6_corridor_combat') {
            this.beginCh6HackGatePhase();
            return;
          } else if (this.phase === 'ch6_lab_combat') {
            if (this.ch6Destructibles.every((d) => d.destroyed)) {
              this.beginCh6ReturnStory(0);
              return;
            } else {
              this.waveBanner = 'All Greys Eliminated! Destroy Remaining Alien Weapons & UFOs!';
              this.waveBannerTimer = 2.0;
            }
          } else if (this.chapter === 4) {
            if (this.ch4Samples.every((s) => s.collected)) {
              this.resetTasksList(INITIAL_CH4_STATION_BUILD_TASKS);
              this.beginCh4StationBuildPhase();
              return;
            } else {
              this.waveBanner = 'Area Clear! Collect Remaining Andromeda Samples!';
              this.waveBannerTimer = 2.0;
            }
          } else if (this.chapter === 2) {
            this.finishMarsToVictory();
            return;
          } else {
            this.beginRescueSequence(0);
            return;
          }
        } else {
          this.waveBreakTimer += delta;
          if (this.waveBreakTimer === delta) {
            this.waveBanner = `Wave ${this.wave} Cleared! Resupplying...`;
            this.waveBannerTimer = 2.6;
            const rSpec = this.getSlotSpec('rifle');
            const sSpec = this.getSlotSpec('shotgun');
            const gSpec = this.getSlotSpec('railgun');
            this.ammo.rifle.reserve = Math.min(rSpec.maxReserve, this.ammo.rifle.reserve + 64);
            this.ammo.shotgun.reserve = Math.min(sSpec.maxReserve, this.ammo.shotgun.reserve + 16);
            this.ammo.railgun.reserve = Math.min(gSpec.maxReserve, this.ammo.railgun.reserve + 6);
          }
          if (this.waveBreakTimer >= 3.2) {
            this.waveBreakTimer = 0;
            this.wave += 1;
            this.startWave(this.wave);
          }
        }
      }
    } else {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    }

    if (!this.isDuelPhase()) {
      this.updateKeis(delta, elapsed);
      this.updateSquadAI(delta, elapsed);
    }
    this.updateProjectiles(delta);
    this.updateTracersAndParticles(delta);
    this.updatePickups(delta, elapsed);
  }

  private updateSpaceCombat(delta: number, elapsed: number): void {
    this.weaponAnchor.visible = false;
    const isDownedCoop = this.mpEnabled && this.health <= 0;
    this.cockpitRig.group.visible = !isDownedCoop;

    if (this.spaceEarthBackdrop.visible) {
      if (this.spaceCombatEarthMesh) this.spaceCombatEarthMesh.rotation.y = elapsed * 0.015;
      if (this.spaceKeiPortalRing) this.spaceKeiPortalRing.rotation.z = elapsed * 0.35;
    } else if (this.spaceAndromedaBackdrop.visible) {
      if (this.spaceAndromedaPlanetMesh) this.spaceAndromedaPlanetMesh.rotation.y = elapsed * 0.018;
      if (this.spaceAndromedaGalaxyMesh) this.spaceAndromedaGalaxyMesh.rotation.z = elapsed * 0.03;
      if (this.spaceAndromedaStationMesh) this.spaceAndromedaStationMesh.rotation.y = elapsed * 0.09;
    }
    for (const ast of this.spaceAsteroids) {
      ast.mesh.rotation.x += ast.spinX * delta;
      ast.mesh.rotation.y += ast.spinY * delta;
    }

    if (isDownedCoop) {
      this.playerVel.set(0, 0, 0);
      _euler.set(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
      this.camera.position.copy(this.playerPos);
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
      if (!this.isDuelPhase()) {
        this.updateKeis(delta, elapsed);
        this.updateSpaceSquadAI(delta, elapsed);
      }
      this.updateProjectiles(delta);
      this.updateTracersAndParticles(delta);
      this.updatePickups(delta, elapsed);
      return;
    }

    this.timeSinceHurt += delta;
    if (this.timeSinceHurt > 4.5 && this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + delta * 12);
    }

    if (this.reloading) {
      this.reloadTimer -= delta;
      if (this.reloadTimer <= 0) {
        const spec = this.getSlotSpec(this.activeWeapon);
        const st = this.ammo[this.activeWeapon];
        const needed = spec.magSize - st.mag;
        const take = Math.min(needed, st.reserve);
        st.mag += take;
        st.reserve -= take;
        this.reloading = false;
      }
    }

    if (this.keys['KeyQ']) this.yaw += 2.1 * delta;
    if (this.keys['KeyE']) this.yaw -= 2.1 * delta;

    this.camTrauma = Math.max(0, this.camTrauma - delta * 1.45);
    this.camRecoilPitch = THREE.MathUtils.damp(this.camRecoilPitch, 0, 14, delta);
    this.camRecoilYaw = THREE.MathUtils.damp(this.camRecoilYaw, 0, 14, delta);

    const traumaSq = this.camTrauma * this.camTrauma;
    const traumaPitch = traumaSq * 0.036 * harmonicTremor(elapsed, 32, 49);
    const traumaYaw = traumaSq * 0.032 * harmonicTremor(elapsed + 0.6, 29, 45);
    const traumaRoll = traumaSq * 0.045 * harmonicTremor(elapsed + 1.1, 25, 41);

    _euler.set(
      THREE.MathUtils.clamp(this.pitch + this.camRecoilPitch + traumaPitch, -1.42, 1.42),
      this.yaw + this.camRecoilYaw + traumaYaw,
      traumaRoll,
      'YXZ',
    );
    this.camera.quaternion.setFromEuler(_euler);

    // 3D zero-G flight along camera look/strafe vectors
    _camForward.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    _camRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);

    let moveF = -this.touchMoveY;
    let moveR = this.touchMoveX;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;

    let moveU = 0;
    if (this.keys['Space']) moveU += 1;
    if (this.keys['ControlLeft'] || this.keys['KeyX']) moveU -= 1;

    const touchMag = Math.hypot(this.touchMoveX, this.touchMoveY);
    const boosting = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || touchMag > 0.85);
    const flySpeed = boosting ? 24 : 15;
    this.targetFovOffset = boosting ? 8.5 : 0;

    _dir
      .set(0, 0, 0)
      .addScaledVector(_camForward, moveF)
      .addScaledVector(_camRight, moveR)
      .addScaledVector(_up, moveU);
    if (_dir.lengthSq() > 1) _dir.normalize();

    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, _dir.x * flySpeed, 6, delta);
    this.playerVel.y = THREE.MathUtils.damp(this.playerVel.y, _dir.y * flySpeed, 6, delta);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, _dir.z * flySpeed, 6, delta);
    this.playerPos.addScaledVector(this.playerVel, delta);

    // Clamp orbital combat arena (full symmetric Z bounds in Space Duel)
    this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -62, 62);
    this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y, -4, 44);
    this.playerPos.z = THREE.MathUtils.clamp(
      this.playerPos.z,
      this.phase === 'duel_space' ? -54 : -24,
      54,
    );
    this.camera.position.copy(this.playerPos);

    if (this.mouseDown || this.keys['KeyF'] || this.touchFiring) {
      this.firePlayerWeapon();
    }

    this.recoilOffset = THREE.MathUtils.damp(this.recoilOffset, 0, 16, delta);
    this.crosshairSpread = THREE.MathUtils.damp(
      this.crosshairSpread,
      Math.min(1.5, this.recoilOffset * 4.4 + (boosting ? 0.32 : 0)),
      16,
      delta,
    );
    this.muzzleLight.intensity = THREE.MathUtils.damp(this.muzzleLight.intensity, 0, 26, delta);
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= delta;
      if (this.muzzleFlashTimer <= 0) {
        this.cockpitRig.muzzleFlashL.visible = false;
        this.cockpitRig.muzzleFlashR.visible = false;
      }
    }
    this.cockpitRig.group.rotation.z = THREE.MathUtils.damp(this.cockpitRig.group.rotation.z, -moveR * 0.11, 8, delta);
    this.cockpitRig.group.rotation.x = THREE.MathUtils.damp(
      this.cockpitRig.group.rotation.x,
      -moveU * 0.04 - this.playerVel.y * 0.0022 + this.recoilOffset * 0.16,
      8,
      delta,
    );
    this.cockpitRig.group.position.z = this.recoilOffset * 0.15;
    this.cockpitRig.reticleRing.rotation.z = elapsed * (boosting ? 1.6 : 0.85);
    this.cockpitRig.reticleRing.scale.setScalar(1 + this.recoilOffset * 0.55);

    if (!this.mpEnabled) {
      if (this.spawnQueue.length > 0) {
        this.spawnTimer -= delta;
        if (this.spawnTimer <= 0 && this.keis.length < 12) {
          const nextVariant = this.spawnQueue.shift()!;
          this.spawnKei(nextVariant);
          const isHeavySpawn =
            nextVariant === 'ship_mothership' ||
            nextVariant === 'alien_mothership' ||
            nextVariant === 'ufo_giant' ||
            nextVariant === 'ufo_big';
          this.spawnTimer = isHeavySpawn ? 1.45 : 0.95;
        }
      } else if (this.keis.length === 0) {
        if (!this.endlessMode && this.wave >= this.totalWaves) {
          if (this.phase === 'ch5_p3_combat') {
            this.beginCh5Part3LaserEnding(0);
          } else if (this.phase === 'ch4_p2_combat') {
            this.beginCh5EasterEgg(0);
          } else {
            this.beginCh3ReturnSequence(0);
          }
          return;
        }
        this.waveBreakTimer += delta;
        if (this.waveBreakTimer === delta) {
          this.waveBanner = `Wave ${this.wave} Cleared! Reloading Fighter...`;
          this.waveBannerTimer = 2.6;
          const rSpec = this.getSlotSpec('rifle');
          const sSpec = this.getSlotSpec('shotgun');
          const gSpec = this.getSlotSpec('railgun');
          this.ammo.rifle.reserve = Math.min(rSpec.maxReserve, this.ammo.rifle.reserve + 80);
          this.ammo.shotgun.reserve = Math.min(sSpec.maxReserve, this.ammo.shotgun.reserve + 18);
          this.ammo.railgun.reserve = Math.min(gSpec.maxReserve, this.ammo.railgun.reserve + 7);
        }
        if (this.waveBreakTimer >= 3.2) {
          this.waveBreakTimer = 0;
          this.wave += 1;
          this.startWave(this.wave);
        }
      }
    } else {
      this.syncMultiplayerState(delta, elapsed);
      this.updateRemoteActors(delta, elapsed);
    }

    if (!this.isDuelPhase()) {
      this.updateKeis(delta, elapsed);
      this.updateSpaceSquadAI(delta, elapsed);
    }
    this.updateProjectiles(delta);
    this.updateTracersAndParticles(delta);
    this.updatePickups(delta, elapsed);
  }

  private updateKeis(delta: number, elapsed: number): void {
    const combatGrp = this.activeCombatGroup;
    const isSpace = this.isSpaceCombatPhase();
    for (let i = this.keis.length - 1; i >= 0; i--) {
      const k = this.keis[i];
      if (k.dead) {
        k.deathTimer -= delta;
        const maxDeath =
          k.rig.variant === 'overlord' ||
          k.rig.variant === 'ship_mothership' ||
          k.rig.variant === 'ufo_big' ||
          k.rig.variant === 'ufo_giant' ||
          k.rig.variant === 'alien_mothership'
            ? 0.72
            : 0.48;
        const lifeNorm = THREE.MathUtils.clamp(k.deathTimer / maxDeath, 0.01, 1);
        k.rig.group.scale.setScalar(lifeNorm * lifeNorm);
        k.rig.group.rotation.y += delta * 10;
        k.rig.group.rotation.z += delta * 6.5;
        k.rig.group.rotation.x += delta * 4.8;
        if (k.deathTimer <= 0) {
          combatGrp.remove(k.rig.group);
          this.keis.splice(i, 1);
        }
        continue;
      }

      if (k.hitFlash > 0) {
        k.hitFlash -= delta;
      }
      const corePulse = k.hitFlash > 0 ? 1.5 : 1.0 + Math.sin(elapsed * 5.2 + k.bobSeed) * 0.12;
      k.rig.coreMesh.scale.setScalar(corePulse);

      const pos = k.rig.group.position;
      const v = k.rig.variant;
      const isShip = this.isSpaceEnemyVariant(v);
      const isUfo =
        v === 'ufo_small' ||
        v === 'ufo_medium' ||
        v === 'ufo_big' ||
        v === 'ufo_giant' ||
        v === 'alien_mothership';

      if (this.mpEnabled && k.targetPos) {
        pos.lerp(k.targetPos, Math.min(1, delta * 14));
      } else if (isShip || isSpace) {
        _v1.set(this.playerPos.x - pos.x, this.playerPos.y - pos.y, this.playerPos.z - pos.z);
        const dist = _v1.length();
        if (dist > 0.01) _v1.divideScalar(dist);

        const isBoss =
          v === 'ship_mothership' ||
          v === 'alien_mothership' ||
          v === 'ufo_giant' ||
          v === 'ufo_big';
        const isMed = v === 'ship_medium' || v === 'ufo_medium';
        const preferredRange =
          v === 'alien_mothership' ? 42 : v === 'ufo_giant' ? 36 : isBoss ? 34 : isMed ? 24 : 16;
        if (dist > preferredRange) {
          pos.addScaledVector(_v1, k.speed * delta);
        } else if (dist < preferredRange * 0.65) {
          pos.addScaledVector(_v1, -k.speed * 0.55 * delta);
        }
        const strafeDir = v === 'alien_mothership' ? 0.24 : isBoss ? 0.34 : 0.74;
        pos.x += Math.cos(elapsed * 0.95 + k.bobSeed) * k.speed * strafeDir * delta;
        pos.y += Math.sin(elapsed * 1.4 + k.bobSeed) * k.speed * 0.35 * delta;
        pos.x = THREE.MathUtils.clamp(pos.x, -62, 62);
        pos.y = THREE.MathUtils.clamp(pos.y, 2, 42);
        pos.z = THREE.MathUtils.clamp(pos.z, -68, 44);

        k.attackTimer -= delta;
        if (k.attackTimer <= 0 && dist < 82) {
          if (v === 'alien_mothership') {
            for (const yo of [-0.24, -0.12, 0, 0.12, 0.24]) {
              this.fireEnemyOrb(pos, 20, 0xf43f5e, 30, yo);
            }
            k.attackTimer = 1.85;
          } else if (v === 'ufo_giant') {
            for (const yo of [-0.16, 0, 0.16]) {
              this.fireEnemyOrb(pos, 17, 0xf43f5e, 28, yo);
            }
            k.attackTimer = 1.9;
          } else if (v === 'ufo_big') {
            const spread = this.phase === 'ch4_p2_combat' ? [-0.22, -0.1, 0, 0.1, 0.22] : [-0.12, 0, 0.12];
            for (const yo of spread) {
              this.fireEnemyOrb(pos, this.phase === 'ch4_p2_combat' ? 18 : 15, 0xa855f7, 29, yo);
            }
            k.attackTimer = this.phase === 'ch4_p2_combat' ? 1.9 : 2.1;
          } else if (v === 'ufo_medium') {
            this.fireEnemyOrb(pos, 15, 0x22c55e, 26, -0.07);
            this.fireEnemyOrb(pos, 15, 0x22c55e, 26, 0.07);
            k.attackTimer = 1.8;
          } else if (v === 'ufo_small') {
            this.fireEnemyOrb(pos, 11, 0x34d399, 27, 0);
            k.attackTimer = 1.75;
          } else if (v === 'ship_mothership') {
            for (const yo of [-0.22, -0.1, 0, 0.1, 0.22]) {
              this.fireEnemyOrb(pos, 18, 0xef4444, 28, yo);
            }
            k.attackTimer = 2.0;
          } else if (v === 'ship_medium') {
            this.fireEnemyOrb(pos, 15, 0xf97316, 25, -0.07);
            this.fireEnemyOrb(pos, 15, 0xf97316, 25, 0.07);
            k.attackTimer = 1.9;
          } else {
            this.fireEnemyOrb(pos, 11, 0x22c55e, 26, 0);
            k.attackTimer = 1.85;
          }
        }
      } else {
        _v1.set(this.playerPos.x - pos.x, 0, this.playerPos.z - pos.z);
        const dist = _v1.length();
        if (dist > 0.01) _v1.divideScalar(dist);

        const isGrey = v === 'grey_soldier' || v === 'grey_commander';
        const preferredRange =
          v === 'grey_commander' ? 14.5 : v === 'grey_soldier' ? 12.0 : v === 'spitter' ? 17 : 2.35;
        if (dist > preferredRange) {
          pos.x += _v1.x * k.speed * delta;
          pos.z += _v1.z * k.speed * delta;
        } else if (isGrey && dist < preferredRange * 0.55) {
          pos.x -= _v1.x * k.speed * 0.5 * delta;
          pos.z -= _v1.z * k.speed * 0.5 * delta;
        }
        if (isGrey) {
          pos.x += Math.cos(elapsed * 1.4 + k.bobSeed) * k.speed * 0.35 * delta;
        }
        if (this.phase === 'ch6_corridor_combat') {
          pos.x = THREE.MathUtils.clamp(pos.x, -10.8, 10.8);
          pos.z = THREE.MathUtils.clamp(pos.z, -13.2, 23.0);
        } else if (this.phase === 'ch6_lab_combat') {
          pos.x = THREE.MathUtils.clamp(pos.x, -29.0, 29.0);
          pos.z = THREE.MathUtils.clamp(pos.z, -29.0, 29.0);
        }
        pos.y = this.getGroundY(pos.x, pos.z);

        // Solo attack player
        k.attackTimer -= delta;
        if (k.attackTimer <= 0) {
          if (v === 'grey_soldier' && dist < 44) {
            k.lungeTimer = 0.25;
            this.fireEnemyOrb(pos, 11, 0xa855f7, 24);
            k.attackTimer = 1.75;
          } else if (v === 'grey_commander' && dist < 52) {
            k.lungeTimer = 0.3;
            for (const yo of [-0.14, 0, 0.14]) {
              this.fireEnemyOrb(pos, 16, 0xe879f9, 25, yo);
            }
            k.attackTimer = 1.85;
          } else if (v === 'spitter' && dist < 42) {
            k.lungeTimer = 0.28;
            this.fireEnemyOrb(pos, 14, 0xc026d3, 18);
            k.attackTimer = 2.2;
          } else if (v === 'overlord' && dist > 6 && dist < 48) {
            k.lungeTimer = 0.32;
            this.fireEnemyOrb(pos, 18, 0xef4444, 22, -0.14);
            this.fireEnemyOrb(pos, 18, 0xef4444, 22, 0);
            this.fireEnemyOrb(pos, 18, 0xef4444, 22, 0.14);
            k.attackTimer = 2.4;
          } else if (dist <= 3.1) {
            k.lungeTimer = 0.32;
            this.hurtPlayer(v === 'overlord' ? 24 : 12);
            k.attackTimer = 1.15;
          }
        }
      }

      const strafeSignal = Math.cos(elapsed * 0.95 + k.bobSeed);
      if (isUfo) {
        // Dynamic flying saucer banking + upright spin
        k.rig.group.rotation.set(
          Math.sin(elapsed * 2.1 + k.bobSeed) * 0.16,
          0,
          -strafeSignal * 0.24 + Math.cos(elapsed * 1.9 + k.bobSeed) * 0.08,
        );
        k.rig.torso.rotation.y += delta * (v === 'ufo_small' ? 3.5 : v === 'alien_mothership' ? 1.2 : 2.1);
        if (k.rig.halo) k.rig.halo.rotation.z = elapsed * (k.attackTimer < 0.45 ? 4.4 : 2.2);
      } else if (isShip) {
        k.rig.group.lookAt(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        k.rig.group.rotation.z += -strafeSignal * 0.28 + Math.sin(elapsed * 2.2 + k.bobSeed) * 0.12;
        if (k.rig.halo) k.rig.halo.rotation.z = elapsed * (k.attackTimer < 0.45 ? 3.8 : 1.6);
      } else {
        k.rig.group.lookAt(this.playerPos.x, pos.y, this.playerPos.z);
        // Articulated leg walk/sprint stride + torso counter-twist + claw windup / gun aim
        const stride = Math.sin(elapsed * 7.6 + k.bobSeed);
        const isArmedGrey = v === 'grey_soldier' || v === 'grey_commander';
        if (k.lungeTimer > 0) {
          k.lungeTimer -= delta;
          const lunge = Math.sin((k.lungeTimer / 0.32) * Math.PI);
          k.rig.torso.rotation.x = isArmedGrey ? -lunge * 0.15 : lunge * 0.46;
          k.rig.torso.rotation.y = lunge * 0.14;
          k.rig.leftArm.rotation.x = isArmedGrey ? -0.3 : -lunge * 1.25;
          k.rig.rightArm.rotation.x = isArmedGrey ? -0.48 - lunge * 0.24 : -lunge * 1.25;
          k.rig.leftArm.rotation.z = isArmedGrey ? 0 : -lunge * 0.25;
          k.rig.rightArm.rotation.z = isArmedGrey ? 0 : lunge * 0.25;
          if (k.rig.leftLeg) k.rig.leftLeg.rotation.x = -lunge * 0.38;
          if (k.rig.rightLeg) k.rig.rightLeg.rotation.x = lunge * 0.42;
        } else {
          k.rig.torso.rotation.x = 0.08;
          k.rig.torso.rotation.y = stride * 0.08;
          k.rig.leftArm.rotation.x = isArmedGrey ? stride * 0.24 : stride * 0.48;
          k.rig.rightArm.rotation.x = isArmedGrey ? -0.35 : -stride * 0.48;
          k.rig.leftArm.rotation.z = 0;
          k.rig.rightArm.rotation.z = 0;
          if (k.rig.leftLeg) k.rig.leftLeg.rotation.x = -stride * 0.52;
          if (k.rig.rightLeg) k.rig.rightLeg.rotation.x = stride * 0.52;
        }
        k.rig.head.rotation.y = Math.sin(elapsed * 3.1 + k.bobSeed) * 0.12;
        k.rig.torso.position.y =
          (v === 'overlord' ? 2.4 : v === 'grey_commander' ? 2.75 : 1.25) + Math.abs(stride) * 0.085;
        if (k.rig.halo) k.rig.halo.rotation.z = elapsed * (k.attackTimer < 0.45 ? 3.2 : 1.5);
      }
    }
  }

  private fireEnemyOrb(origin: THREE.Vector3, dmg: number, color: number, speed: number, yawOffset = 0): void {
    const isSpace = this.isSpaceCombatPhase();
    _v4.set(origin.x, isSpace ? origin.y : origin.y + 1.6, origin.z);
    let mat = this.orbMaterials.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color });
      this.orbMaterials.set(color, mat);
    }
    const mesh = new THREE.Mesh(this.sharedOrbGeo, mat);
    mesh.position.copy(_v4);
    mesh.scale.setScalar(isSpace ? 1.55 : 1.0);
    this.activeCombatGroup.add(mesh);

    const vel = _v5.copy(this.playerPos).sub(_v4).normalize();
    if (yawOffset !== 0) vel.applyAxisAngle(_up, yawOffset);
    vel.multiplyScalar(speed);

    this.projectiles.push({ mesh, vel: vel.clone(), fromEnemy: true, damage: dmg, life: isSpace ? 5.2 : 4.0 });
  }

  private hurtPlayer(dmg: number): void {
    this.timeSinceHurt = 0;
    this.damageFlash = 0.85;
    this.audio.playPlayerHurt();

    const armor = getArmorById(this.shop.equippedArmorId);
    const reducedDmg = Math.max(1, dmg * (1 - armor.damageReduction));

    let remaining = reducedDmg;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, remaining);
      this.shield -= absorbed;
      remaining -= absorbed;
    }
    this.health = Math.max(0, this.health - remaining);

    if (this.health <= 0) {
      this.phase = 'gameover';
      this.weaponAnchor.visible = false;
      this.cockpitRig.group.visible = false;
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.emitHud();
    }
  }

  private updateSpaceSquadAI(delta: number, elapsed: number): void {
    this.nearbyCrewmate = null;
    CREW_MANIFEST.forEach((member, idx) => {
      const fighter = this.squadFighters.get(member.id);
      if (!fighter) return;
      let pos = this.squadFighterPositions.get(member.id);
      if (!pos) {
        pos = fighter.group.position.clone();
        this.squadFighterPositions.set(member.id, pos);
      }

      const angle = elapsed * 0.42 + idx * 1.25;
      const goalX = THREE.MathUtils.clamp(this.playerPos.x + Math.cos(angle) * (15 + idx * 2.5), -56, 56);
      const goalY = THREE.MathUtils.clamp(this.playerPos.y + Math.sin(angle * 1.4) * 7 + (idx - 2) * 2.2, 4, 36);
      const goalZ = THREE.MathUtils.clamp(this.playerPos.z - 8 + Math.sin(angle) * 14, -36, 36);

      const prevX = pos.x;
      pos.x = THREE.MathUtils.lerp(pos.x, goalX, delta * 1.8);
      pos.y = THREE.MathUtils.lerp(pos.y, goalY, delta * 1.8);
      pos.z = THREE.MathUtils.lerp(pos.z, goalZ, delta * 1.8);
      const bankX = THREE.MathUtils.clamp((pos.x - prevX) / Math.max(0.004, delta) * 0.032, -0.52, 0.52);
      fighter.group.position.copy(pos);
      this.squadPositions.set(member.id, pos.clone());

      let nearest: ActiveKei | null = null;
      let bestDist = 90;
      for (const k of this.keis) {
        if (k.dead) continue;
        const d = k.rig.group.position.distanceTo(pos);
        if (d < bestDist) {
          bestDist = d;
          nearest = k;
        }
      }

      if (nearest) {
        const tPos = nearest.rig.group.position;
        fighter.group.lookAt(tPos.x, tPos.y, tPos.z);
        fighter.group.rotation.z += -bankX + Math.sin(elapsed * 2.5 + idx) * 0.22;

        let timer = (this.squadFireTimers.get(member.id) ?? 1.0) - delta;
        if (timer <= 0) {
          fighter.muzzleLeft.getWorldPosition(_v1);
          fighter.muzzleRight.getWorldPosition(_v3);
          const accentHex = parseInt(member.accent.replace('#', ''), 16);
          this.spawnTracer(_v1, tPos, accentHex, 0.03, 0.12);
          this.spawnTracer(_v3, tPos, accentHex, 0.03, 0.12);
          fighter.muzzleFlash.visible = true;
          if (!this.mpEnabled) {
            this.damageKei(nearest, member.id === 'caseoh' ? 16 : 11, tPos);
          }
          timer = 1.05 + Math.random() * 0.8;
        } else if (timer < 0.85) {
          fighter.muzzleFlash.visible = false;
        }
        this.squadFireTimers.set(member.id, timer);
      } else {
        fighter.muzzleFlash.visible = false;
        fighter.group.lookAt(pos.x, pos.y, pos.z - 25);
        fighter.group.rotation.z = -bankX + Math.sin(elapsed * 2 + idx) * 0.14;
      }

      fighter.thrusterPlumes.forEach((th, i) => {
        th.scale.y = 0.9 + Math.sin(elapsed * 24 + i + idx) * 0.22;
      });
    });

    // Earth Human Reinforcement Cruisers ("Humans sends help from earth") during Ch5 Part 3
    if (this.phase === 'ch5_p3_combat') {
      this.earthHelpFighters.forEach((fighter, idx) => {
        if (!fighter.group.visible) return;
        const pos = this.earthHelpPositions[idx];
        if (!pos) return;
        const orbitAngle = elapsed * 0.36 + idx * 1.05;
        const side = idx % 2 === 0 ? -1 : 1;
        const tier = Math.floor(idx / 2);
        const goalX = THREE.MathUtils.clamp(side * (24 + tier * 9) + Math.cos(orbitAngle) * 11, -58, 58);
        const goalY = THREE.MathUtils.clamp(8 + tier * 8 + Math.sin(orbitAngle * 1.3) * 5, 4, 38);
        const goalZ = THREE.MathUtils.clamp(10 - tier * 5 + Math.sin(orbitAngle) * 10, -28, 34);

        const prevX = pos.x;
        pos.x = THREE.MathUtils.lerp(pos.x, goalX, delta * 1.6);
        pos.y = THREE.MathUtils.lerp(pos.y, goalY, delta * 1.6);
        pos.z = THREE.MathUtils.lerp(pos.z, goalZ, delta * 1.6);
        const bankX = THREE.MathUtils.clamp((pos.x - prevX) / Math.max(0.004, delta) * 0.03, -0.45, 0.45);
        fighter.group.position.copy(pos);

        let nearest: ActiveKei | null = null;
        let bestDist = 96;
        for (const k of this.keis) {
          if (k.dead) continue;
          const d = k.rig.group.position.distanceTo(pos);
          if (d < bestDist) {
            bestDist = d;
            nearest = k;
          }
        }

        if (nearest) {
          const tPos = nearest.rig.group.position;
          fighter.group.lookAt(tPos.x, tPos.y, tPos.z);
          fighter.group.rotation.z += -bankX + Math.sin(elapsed * 2.2 + idx) * 0.18;
          let timer = (this.earthHelpFireTimers[idx] ?? 1.0) - delta;
          if (timer <= 0) {
            fighter.muzzleLeft.getWorldPosition(_v1);
            fighter.muzzleRight.getWorldPosition(_v3);
            const col = idx % 2 === 0 ? 0x38bdf8 : 0xf59e0b;
            this.spawnTracer(_v1, tPos, col, 0.032, 0.13);
            this.spawnTracer(_v3, tPos, col, 0.032, 0.13);
            fighter.muzzleFlash.visible = true;
            if (!this.mpEnabled) {
              this.damageKei(nearest, 12, tPos);
            }
            timer = 1.0 + Math.random() * 0.75;
          } else if (timer < 0.85) {
            fighter.muzzleFlash.visible = false;
          }
          this.earthHelpFireTimers[idx] = timer;
        } else {
          fighter.muzzleFlash.visible = false;
          fighter.group.lookAt(pos.x, pos.y, pos.z - 25);
          fighter.group.rotation.z = -bankX + Math.sin(elapsed * 2 + idx) * 0.12;
        }
        fighter.thrusterPlumes.forEach((th, i) => {
          th.scale.y = 0.95 + Math.sin(elapsed * 24 + i + idx) * 0.22;
        });
      });
    }
  }

  private updateSquadAI(delta: number, elapsed: number): void {
    let closestCrew: NearbyCrewmateInfo | null = null;
    let bestCrewDist = 4.2;

    CREW_MANIFEST.forEach((member, idx) => {
      const rig = this.squadActors.get(member.id);
      const anchor = this.squadCombatAnchors.get(member.id);
      let pos = this.squadPositions.get(member.id);
      if (!rig || !anchor) return;
      if (!pos) {
        pos = anchor.clone();
        this.squadPositions.set(member.id, pos);
      }

      const talkLeft = Math.max(0, (this.crewTalkTimers.get(member.id) ?? 0) - delta);
      this.crewTalkTimers.set(member.id, talkLeft);

      const stance = this.squadStances[member.id];

      // Find nearest active Kei
      let nearest: ActiveKei | null = null;
      let bestDist = 56;
      for (const k of this.keis) {
        if (k.dead) continue;
        const d = k.rig.group.position.distanceTo(pos);
        if (d < bestDist) {
          bestDist = d;
          nearest = k;
        }
      }

      // Compute tactical movement goal based on player chat commands
      const clampLimX =
        this.phase === 'ch6_corridor_combat' ? 10.5 : this.phase === 'ch6_lab_combat' ? 28 : this.chapter === 4 ? 82 : 55;
      const clampMinZ = this.phase === 'ch6_corridor_combat' ? -12.0 : -clampLimX;
      const clampMaxZ = this.phase === 'ch6_corridor_combat' ? 23.0 : clampLimX;
      let goalX = anchor.x;
      let goalZ = anchor.z;
      if (stance === 'follow') {
        const angle = (idx / CREW_MANIFEST.length) * Math.PI * 2 + 0.4;
        goalX = THREE.MathUtils.clamp(this.playerPos.x + Math.cos(angle) * 4.2, -clampLimX, clampLimX);
        goalZ = THREE.MathUtils.clamp(this.playerPos.z + Math.sin(angle) * 4.2, clampMinZ, clampMaxZ);
      } else if (stance === 'aggressive' && nearest) {
        const toKeiX = nearest.rig.group.position.x - pos.x;
        const toKeiZ = nearest.rig.group.position.z - pos.z;
        const distK = Math.hypot(toKeiX, toKeiZ);
        if (distK > 11) {
          goalX = THREE.MathUtils.clamp(nearest.rig.group.position.x - (toKeiX / distK) * 10, -clampLimX, clampLimX);
          goalZ = THREE.MathUtils.clamp(nearest.rig.group.position.z - (toKeiZ / distK) * 10, clampMinZ, clampMaxZ);
        } else {
          goalX = pos.x;
          goalZ = pos.z;
        }
      }

      const moveDx = goalX - pos.x;
      const moveDz = goalZ - pos.z;
      const moveDist = Math.hypot(moveDx, moveDz);
      const isMoving = moveDist > 0.45;
      if (isMoving) {
        const moveSpd = stance === 'follow' ? 8.2 : 6.4;
        const step = Math.min(moveDist, moveSpd * delta);
        pos.x += (moveDx / moveDist) * step;
        pos.z += (moveDz / moveDist) * step;
      }

      const prevBlend = this.squadMoveBlend.get(member.id) ?? 0;
      const moveBlend = THREE.MathUtils.damp(prevBlend, isMoving ? 1 : 0, 10, delta);
      this.squadMoveBlend.set(member.id, moveBlend);

      let stridePhase = this.squadStridePhase.get(member.id) ?? idx * 1.1;
      stridePhase += delta * (1.8 + moveBlend * (stance === 'follow' ? 8.4 : 6.6));
      this.squadStridePhase.set(member.id, stridePhase);

      const swing = Math.sin(stridePhase) * 0.58 * moveBlend;
      rig.leftLeg.rotation.x = swing;
      rig.rightLeg.rotation.x = -swing;

      let recoilKick = THREE.MathUtils.damp(this.squadRecoilKick.get(member.id) ?? 0, 0, 14, delta);

      pos.y = this.getGroundY(pos.x, pos.z);
      const stepLift = Math.abs(Math.sin(stridePhase)) * 0.045 * moveBlend;
      rig.group.position.set(pos.x, pos.y + stepLift, pos.z);

      if (rig.upperBody) {
        rig.upperBody.rotation.x = moveBlend * 0.12 + Math.sin(elapsed * 2.3 + idx) * 0.025 - recoilKick * 0.28;
        rig.upperBody.rotation.z = Math.sin(elapsed * 1.2 + idx) * 0.02;
        rig.upperBody.rotation.y = Math.cos(stridePhase) * 0.06 * moveBlend;
      }

      const playerDist = Math.hypot(this.playerPos.x - pos.x, this.playerPos.z - pos.z);
      if (playerDist < bestCrewDist) {
        bestCrewDist = playerDist;
        closestCrew = {
          id: member.id,
          name: member.name,
          role: member.role,
          accent: member.accent,
          stance,
        };
      }

      if (talkLeft > 0) {
        rig.leftArm.rotation.x = -0.7 + Math.sin(elapsed * 10) * 0.28;
      } else {
        rig.leftArm.rotation.x = THREE.MathUtils.lerp(
          rig.leftArm.rotation.x,
          -swing * 0.42 + Math.sin(elapsed * 2 + idx) * 0.05,
          0.18,
        );
      }

      if (nearest) {
        const tPos = nearest.rig.group.position;
        rig.group.lookAt(tPos.x, pos.y, tPos.z);

        let timer = (this.squadFireTimers.get(member.id) ?? 1.0) - delta;
        if (timer <= 0) {
          rig.muzzlePoint.getWorldPosition(_v1);
          _v2.set(tPos.x, tPos.y + 1.3, tPos.z);
          const accentHex = parseInt(member.accent.replace('#', ''), 16);
          this.spawnTracer(_v1, _v2, accentHex, 0.02, 0.1);
          rig.muzzleFlash.visible = true;
          recoilKick = 0.45;
          if (!this.mpEnabled) {
            this.damageKei(nearest, member.id === 'caseoh' ? 14 : 9, _v2);
          }
          timer = 1.15 + Math.random() * 0.9;
        } else if (timer < 0.9) {
          rig.muzzleFlash.visible = false;
        }
        this.squadFireTimers.set(member.id, timer);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -recoilKick * 0.35, 16, delta);
      } else {
        rig.muzzleFlash.visible = false;
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, swing * 0.25, 12, delta);
        if (talkLeft > 0 || playerDist < 4.5) {
          rig.group.lookAt(this.playerPos.x, pos.y, this.playerPos.z);
        } else {
          rig.group.lookAt(0, pos.y, 18);
        }
      }
      this.squadRecoilKick.set(member.id, recoilKick);
    });

    this.nearbyCrewmate = closestCrew;
  }

  private updateProjectiles(delta: number): void {
    const combatGrp = this.activeCombatGroup;
    const isSpace = this.isSpaceCombatPhase();
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= delta;
      p.mesh.position.addScaledVector(p.vel, delta);

      const hitRadius = isSpace ? 2.15 : 1.35;
      if (p.fromEnemy && !(this.mpEnabled && this.health <= 0) && p.mesh.position.distanceTo(this.playerPos) < hitRadius) {
        if (this.mpEnabled) {
          this.mpClient.sendOrbHit(p.damage, p.mesh.position.x, p.mesh.position.z);
        } else {
          this.hurtPlayer(p.damage);
        }
        combatGrp.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      const gy = isSpace ? -999 : this.getGroundY(p.mesh.position.x, p.mesh.position.z);
      if (p.life <= 0 || p.mesh.position.y < gy) {
        combatGrp.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateTracersAndParticles(delta: number): void {
    const combatGrp = this.activeCombatGroup;
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= delta;
      (t.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, t.life / t.maxLife);
      if (t.life <= 0) {
        combatGrp.remove(t.mesh);
        (t.mesh.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= delta;
      pt.vel.y -= 16 * delta;
      pt.mesh.position.addScaledVector(pt.vel, delta);
      pt.mesh.rotation.x += delta * 6;
      (pt.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, pt.life / pt.maxLife);
      if (pt.life <= 0) {
        combatGrp.remove(pt.mesh);
        (pt.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rifts.length - 1; i >= 0; i--) {
      const r = this.rifts[i];
      r.life -= delta;
      r.mesh.rotation.z += delta * 4;
      r.mesh.scale.setScalar(Math.max(0.01, (r.life / 1.3) * 1.4));
      if (r.life <= 0) {
        combatGrp.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rifts.splice(i, 1);
      }
    }

    for (let i = this.explosionWaves.length - 1; i >= 0; i--) {
      const ew = this.explosionWaves[i];
      ew.life -= delta;
      const t = 1 - Math.max(0, ew.life) / ew.maxLife;
      const easeOut = 1 - Math.pow(1 - t, 3);
      ew.ring.lookAt(this.camera.position);
      ew.ring.scale.setScalar(0.35 + easeOut * ew.maxScale);
      (ew.ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.92);

      const fbScale = Math.max(0.05, ew.maxScale * 0.42 * Math.sin(Math.min(1, t * 1.15) * Math.PI));
      ew.fireball.scale.setScalar(fbScale);
      (ew.fireball.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.85);

      if (ew.life <= 0) {
        combatGrp.remove(ew.ring);
        combatGrp.remove(ew.fireball);
        (ew.ring.material as THREE.Material).dispose();
        (ew.fireball.material as THREE.Material).dispose();
        this.explosionWaves.splice(i, 1);
      }
    }
  }

  private updatePickups(delta: number, elapsed: number): void {
    const combatGrp = this.activeCombatGroup;
    const isSpace = this.isSpaceCombatPhase();
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= delta;
      const beacon = (pk.group.userData.beacon as THREE.Object3D | undefined) || pk.group.children[2];
      if (beacon) {
        beacon.rotation.y = elapsed * 2.4;
        beacon.position.y = (pk.kind === 'stim' ? 0.62 : 0.78) + Math.sin(elapsed * 3.2 + i) * 0.08;
      }

      if (isSpace) {
        pk.group.rotation.y = elapsed * 0.9;
        const d3d = pk.group.position.distanceTo(this.playerPos);
        if (d3d < 10.5 && d3d > 0.2) {
          pk.group.position.lerp(this.playerPos, Math.min(1, delta * 3.5));
        }
      }

      const d = isSpace
        ? pk.group.position.distanceTo(this.playerPos)
        : Math.hypot(pk.group.position.x - this.playerPos.x, pk.group.position.z - this.playerPos.z);
      if (d < (isSpace ? 3.5 : 2.2)) {
        let consumed = false;
        if (pk.kind === 'medkit') {
          if (this.medkits < this.maxMedkits) {
            this.medkits += 1;
            this.audio.playPickup();
            consumed = true;
          } else if (this.health < this.maxHealth) {
            const hpDelta = Math.min(45, this.maxHealth - this.health);
            this.health = Math.min(this.maxHealth, this.health + hpDelta);
            this.healFlash = 0.72;
            this.audio.playHeal('medkit');
            if (this.mpEnabled) this.mpClient.sendHeal(hpDelta, 0);
            consumed = true;
          }
        } else if (pk.kind === 'shield_cell') {
          if (this.shieldCells < this.maxShieldCells) {
            this.shieldCells += 1;
            this.audio.playPickup();
            consumed = true;
          } else if (this.shield < this.maxShield) {
            const shieldDelta = Math.min(35, this.maxShield - this.shield);
            this.shield = Math.min(this.maxShield, this.shield + shieldDelta);
            this.healFlash = 0.62;
            this.audio.playHeal('shield_cell');
            if (this.mpEnabled) this.mpClient.sendHeal(0, shieldDelta);
            consumed = true;
          }
        } else if (pk.kind === 'stim') {
          if (this.health < this.maxHealth || this.shield < this.maxShield) {
            const hpDelta = Math.min(30, this.maxHealth - this.health);
            const shieldDelta = Math.min(20, this.maxShield - this.shield);
            this.health = Math.min(this.maxHealth, this.health + hpDelta);
            this.shield = Math.min(this.maxShield, this.shield + shieldDelta);
            this.healFlash = 0.75;
            this.audio.playHeal('stim');
            if (this.mpEnabled) this.mpClient.sendHeal(hpDelta, shieldDelta);
            consumed = true;
          }
        } else {
          const rSpec = this.getSlotSpec('rifle');
          const sSpec = this.getSlotSpec('shotgun');
          const gSpec = this.getSlotSpec('railgun');
          this.ammo.rifle.reserve = Math.min(rSpec.maxReserve, this.ammo.rifle.reserve + 48);
          this.ammo.shotgun.reserve = Math.min(sSpec.maxReserve, this.ammo.shotgun.reserve + 12);
          this.ammo.railgun.reserve = Math.min(gSpec.maxReserve, this.ammo.railgun.reserve + 5);
          this.audio.playPickup();
          consumed = true;
        }

        if (consumed) {
          combatGrp.remove(pk.group);
          this.pickups.splice(i, 1);
          continue;
        }
      }

      if (pk.life <= 0) {
        combatGrp.remove(pk.group);
        this.pickups.splice(i, 1);
      }
    }
  }

  private syncMultiplayerState(delta: number, _elapsed: number): void {
    if (!this.mpEnabled || !this.mpClient.connected) return;
    this.mpSyncTimer -= delta;
    if (this.mpSyncTimer <= 0) {
      this.mpSyncTimer = 0.05; // 20Hz position/aim sync
      const speed = Math.hypot(this.playerVel.x, this.playerVel.z);
      this.mpClient.sendPlayerState({
        x: this.playerPos.x,
        y: this.playerPos.y,
        z: this.playerPos.z,
        yaw: this.yaw,
        pitch: this.pitch,
        weapon: this.activeWeapon,
        firing: this.mouseDown || Boolean(this.keys['KeyF']) || this.touchFiring,
        speed,
      });
    }
  }

  private suitAccentHex(suit: SquadMemberId): number {
    const found = CREW_MANIFEST.find((m) => m.id === suit);
    return parseInt((found?.accent || '#38BDF8').replace('#', ''), 16);
  }

  private attachFighterHitProxy(actor: RemotePlayerActor, playerId: string): void {
    if (!actor.fighterRig || actor.fighterHitProxy) return;
    const hitGeo = new THREE.SphereGeometry(2.35, 10, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.position.set(0, 0, 0.4);
    hitProxy.layers.set(1);
    hitProxy.userData.remotePlayerId = playerId;
    actor.fighterRig.group.add(hitProxy);
    actor.fighterHitProxy = hitProxy;

    const shieldGeo = new THREE.SphereGeometry(2.85, 14, 10);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      wireframe: true,
      depthWrite: false,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.visible = false;
    actor.fighterRig.group.add(shieldMesh);
    actor.fighterShieldMesh = shieldMesh;
  }

  private updateRemoteActors(delta: number, elapsed: number): void {
    for (const actor of this.remoteActors.values()) {
      actor.curPos.lerp(actor.targetPos, Math.min(1, delta * 14));
      const protectedSpawn = (actor.state.spawnProtectTimer ?? 0) > 0;
      if (actor.parentScene === 'space_combat') {
        actor.rig.group.visible = false;
        if (!actor.fighterRig) {
          actor.fighterRig = createAstroFighter(this.suitAccentHex(actor.state.suit), this.textures, this.isSoftwareGl);
          this.spaceCombatGroup.add(actor.fighterRig.group);
          this.attachFighterHitProxy(actor, actor.state.id);
        }
        actor.fighterRig.group.position.copy(actor.curPos);
        actor.fighterRig.group.rotation.order = 'YXZ';
        actor.fighterRig.group.rotation.set(actor.state.pitch * 0.75, actor.state.yaw + Math.PI, 0);
        actor.fighterRig.thrusterPlumes.forEach((th, idx) => {
          th.scale.y = 0.88 + Math.sin(elapsed * 22 + idx) * 0.22;
        });
        if (actor.flashTimer > 0) {
          actor.flashTimer -= delta;
        }
        actor.fighterRig.muzzleFlash.visible = actor.flashTimer > 0;
        actor.fighterRig.group.visible = actor.state.hp > 0;
        if (actor.fighterShieldMesh) {
          actor.fighterShieldMesh.visible = protectedSpawn && actor.state.hp > 0;
        }
        continue;
      }

      if (actor.fighterRig) {
        actor.fighterRig.group.visible = false;
      }

      const baseFootY =
        actor.parentScene === 'cabin' ||
        actor.parentScene === 'ch2_ship' ||
        actor.parentScene === 'ch2_base' ||
        actor.parentScene === 'ch4_hq' ||
        actor.parentScene === 'ch4_station_build' ||
        actor.parentScene === 'ch4_station_labs' ||
        actor.parentScene === 'ch6_mothership' ||
        actor.parentScene === 'ch6_corridor' ||
        actor.parentScene === 'ch6_lab'
          ? Math.max(0, actor.curPos.y - 1.75)
          : actor.curPos.y - 1.75;
      actor.rig.group.position.set(actor.curPos.x, baseFootY, actor.curPos.z);
      actor.rig.group.rotation.y = actor.state.yaw + Math.PI;
      actor.rig.head.rotation.x = THREE.MathUtils.clamp(-actor.state.pitch * 0.65, -0.5, 0.5);

      // Smooth stride + upperBody lean & breathing synced from remote speed
      const speed = actor.state.speed || 0;
      const moveWeight = Math.min(1, speed / 7.5);
      if (speed > 0.6) {
        actor.stridePhase += delta * Math.min(12.5, 5 + speed * 0.6);
        const swing = Math.sin(actor.stridePhase) * 0.56 * moveWeight;
        actor.rig.leftLeg.rotation.x = swing;
        actor.rig.rightLeg.rotation.x = -swing;
        actor.rig.leftArm.rotation.x = -swing * 0.36;
      } else {
        actor.rig.leftLeg.rotation.x = THREE.MathUtils.lerp(actor.rig.leftLeg.rotation.x, 0, 0.2);
        actor.rig.rightLeg.rotation.x = THREE.MathUtils.lerp(actor.rig.rightLeg.rotation.x, 0, 0.2);
        actor.rig.leftArm.rotation.x = Math.sin(elapsed * 2 + actor.stridePhase) * 0.04;
      }

      if (actor.flashTimer > 0) {
        actor.flashTimer -= delta;
        actor.rig.muzzleFlash.visible = actor.flashTimer > 0;
      } else {
        actor.rig.muzzleFlash.visible = false;
      }
      const fireKick = actor.flashTimer > 0 ? 0.14 : 0;
      if (actor.rig.upperBody) {
        actor.rig.upperBody.rotation.x = moveWeight * 0.1 + Math.sin(elapsed * 2.2) * 0.02 - fireKick;
        actor.rig.upperBody.rotation.y = speed > 0.6 ? Math.cos(actor.stridePhase) * 0.05 : 0;
      }
      actor.rig.rightArm.rotation.x = THREE.MathUtils.damp(actor.rig.rightArm.rotation.x, -fireKick * 1.6, 16, delta);
      actor.rig.group.visible = actor.state.hp > 0;
      actor.groundShieldMesh.visible = protectedSpawn && actor.state.hp > 0;
    }
  }

  private getGroupForRemoteParent(parent: RemotePlayerActor['parentScene']): THREE.Group {
    if (parent === 'cabin') return this.cabinGroup;
    if (parent === 'ch2_ship') return this.marsShipTasksGroup;
    if (parent === 'ch2_base') return this.marsBaseInteriorGroup;
    if (parent === 'mars') return this.marsSurfaceGroup;
    if (parent === 'space_combat') return this.spaceCombatGroup;
    if (parent === 'ch4_hq') return this.ch4HqHangarGroup;
    if (parent === 'andromeda') return this.ch4AndromedaGroup;
    if (parent === 'ch4_station_build') return this.ch4StationBuildGroup;
    if (parent === 'ch4_station_labs') return this.ch4StationLabGroup;
    if (parent === 'ch5_giant_lab') return this.ch5GiantLabGroup;
    if (parent === 'ch5_p2_hq_tasks') return this.ch5P2HqGroup;
    if (parent === 'ch6_mothership') return this.ch6MothershipGroup;
    if (parent === 'ch6_corridor') return this.ch6CorridorGroup;
    if (parent === 'ch6_lab') return this.ch6LabGroup;
    if (parent === 'ch7_hq') return this.ch7HqGroup;
    if (parent === 'duel_gun') return this.duelArenaGroup;
    return this.europaGroup;
  }

  private reparentRemoteActors(target: RemotePlayerActor['parentScene']): void {
    const newGroup = this.getGroupForRemoteParent(target);
    for (const actor of this.remoteActors.values()) {
      const oldGroup = this.getGroupForRemoteParent(actor.parentScene);
      if (actor.parentScene !== target) {
        oldGroup.remove(actor.rig.group);
        if (actor.fighterRig) oldGroup.remove(actor.fighterRig.group);
        if (target === 'space_combat') {
          if (!actor.fighterRig) {
            actor.fighterRig = createAstroFighter(this.suitAccentHex(actor.state.suit), this.textures, this.isSoftwareGl);
            this.attachFighterHitProxy(actor, actor.state.id);
          }
          newGroup.add(actor.fighterRig.group);
          actor.rig.group.visible = false;
        } else {
          newGroup.add(actor.rig.group);
          if (actor.fighterRig) actor.fighterRig.group.visible = false;
        }
        actor.parentScene = target;
      }
    }
  }

  private clearRemoteActors(): void {
    for (const actor of this.remoteActors.values()) {
      this.cabinGroup.remove(actor.rig.group);
      this.europaGroup.remove(actor.rig.group);
      this.marsShipTasksGroup.remove(actor.rig.group);
      this.marsBaseInteriorGroup.remove(actor.rig.group);
      this.marsSurfaceGroup.remove(actor.rig.group);
      this.spaceCombatGroup.remove(actor.rig.group);
      this.ch4HqHangarGroup.remove(actor.rig.group);
      this.ch4AndromedaGroup.remove(actor.rig.group);
      this.ch4StationBuildGroup.remove(actor.rig.group);
      this.ch4StationLabGroup.remove(actor.rig.group);
      this.ch5GiantLabGroup.remove(actor.rig.group);
      this.ch5P2HqGroup.remove(actor.rig.group);
      this.ch6MothershipGroup.remove(actor.rig.group);
      this.ch6CorridorGroup.remove(actor.rig.group);
      this.ch6LabGroup.remove(actor.rig.group);
      this.ch7HqGroup.remove(actor.rig.group);
      this.duelArenaGroup.remove(actor.rig.group);
      if (actor.fighterRig) {
        this.spaceCombatGroup.remove(actor.fighterRig.group);
        this.marsSurfaceGroup.remove(actor.fighterRig.group);
      }
    }
    this.remoteActors.clear();
  }

  private syncRemotePlayersList(players: MultiplayerPlayerState[]): void {
    const myId = this.mpClient.playerId;
    const activeIds = new Set<string>();
    const targetParent: RemotePlayerActor['parentScene'] =
      this.phase === 'duel_gun'
        ? 'duel_gun'
        : this.phase === 'shuttle_tasks'
          ? 'cabin'
          : this.phase === 'ch2_ship_tasks'
            ? 'ch2_ship'
            : this.phase === 'ch2_base_tasks'
              ? 'ch2_base'
              : this.phase === 'ch4_hq_tasks'
                ? 'ch4_hq'
                : this.phase === 'ch4_station_build'
                  ? 'ch4_station_build'
                  : this.phase === 'ch4_station_labs'
                    ? 'ch4_station_labs'
                    : this.phase === 'ch5_giant_lab'
                      ? 'ch5_giant_lab'
                      : this.phase === 'ch5_p2_hq_tasks'
                        ? 'ch5_p2_hq_tasks'
                        : this.phase === 'ch6_mothership_tasks'
                          ? 'ch6_mothership'
                          : this.phase === 'ch6_corridor_combat' || this.phase === 'ch6_hack_gate'
                            ? 'ch6_corridor'
                            : this.phase === 'ch6_lab_combat'
                              ? 'ch6_lab'
                              : this.phase === 'ch7_p1_hq_tasks'
                                ? 'ch7_hq'
                                : this.phase === 'duel_space' ||
                                  this.phase === 'ch4_p2_combat' ||
                                  this.phase === 'ch5_p3_combat' ||
                                  this.chapter === 3
                                ? 'space_combat'
                                : this.chapter === 4
                                  ? 'andromeda'
                                  : this.chapter === 2
                                    ? 'mars'
                                    : 'europa';

    for (const p of players) {
      if (p.id === myId) {
        this.kills = p.kills;
        this.score = p.score;
        continue;
      }
      activeIds.add(p.id);
      let existing = this.remoteActors.get(p.id);
      if (!existing || existing.state.suit !== p.suit) {
        if (existing) {
          const oldGrp = this.getGroupForRemoteParent(existing.parentScene);
          oldGrp.remove(existing.rig.group);
          if (existing.fighterRig) oldGrp.remove(existing.fighterRig.group);
        }
        const rig = createSquadMember(p.suit, this.textures, this.isSoftwareGl);
        const groundHitProxy = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 2.05, 8),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        groundHitProxy.position.set(0, 1.02, 0);
        groundHitProxy.layers.set(1);
        groundHitProxy.userData.remotePlayerId = p.id;
        rig.group.add(groundHitProxy);

        const groundShieldMesh = new THREE.Mesh(
          new THREE.SphereGeometry(1.3, 14, 10),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.25,
            wireframe: true,
            depthWrite: false,
          }),
        );
        groundShieldMesh.position.set(0, 1.02, 0);
        groundShieldMesh.visible = false;
        rig.group.add(groundShieldMesh);

        const parentGroup = this.getGroupForRemoteParent(targetParent);
        let fighterRig: AstroFighterRig | undefined;
        if (targetParent === 'space_combat') {
          rig.group.visible = false;
          fighterRig = createAstroFighter(this.suitAccentHex(p.suit), this.textures, this.isSoftwareGl);
          parentGroup.add(fighterRig.group);
        } else {
          parentGroup.add(rig.group);
        }
        existing = {
          rig,
          fighterRig,
          groundHitProxy,
          groundShieldMesh,
          state: p,
          curPos: new THREE.Vector3(p.x, p.y, p.z),
          targetPos: new THREE.Vector3(p.x, p.y, p.z),
          stridePhase: 0,
          flashTimer: 0,
          parentScene: targetParent,
        };
        if (fighterRig) {
          this.attachFighterHitProxy(existing, p.id);
        }
        this.remoteActors.set(p.id, existing);
      } else {
        existing.state = p;
        existing.targetPos.set(p.x, p.y, p.z);
      }
    }

    for (const [id, actor] of this.remoteActors.entries()) {
      if (!activeIds.has(id)) {
        const oldGrp = this.getGroupForRemoteParent(actor.parentScene);
        oldGrp.remove(actor.rig.group);
        if (actor.fighterRig) oldGrp.remove(actor.fighterRig.group);
        this.remoteActors.delete(id);
      }
    }
  }

  private syncServerKeis(snapshots: ServerKeiSnapshot[]): void {
    const seen = new Set<number>();
    const combatGrp = this.activeCombatGroup;
    for (const snap of snapshots) {
      seen.add(snap.id);
      const existing = this.keis.find((k) => k.id === snap.id);
      if (existing) {
        existing.hp = snap.hp;
        existing.maxHp = snap.maxHp;
        if (!existing.targetPos) existing.targetPos = new THREE.Vector3();
        existing.targetPos.set(snap.x, snap.y, snap.z);
      } else {
        this.spawnServerKeiMesh(snap);
      }
    }
    for (let i = this.keis.length - 1; i >= 0; i--) {
      const k = this.keis[i];
      if (!k.dead && !seen.has(k.id)) {
        combatGrp.remove(k.rig.group);
        this.keis.splice(i, 1);
      }
    }
  }

  private spawnServerKeiMesh(snap: ServerKeiSnapshot): void {
    if (this.keis.some((k) => k.id === snap.id)) return;
    const combatGrp = this.activeCombatGroup;
    const isSpace = this.isSpaceEnemyVariant(snap.variant);
    const riftColor =
      snap.variant === 'spitter' || snap.variant === 'grey_soldier'
        ? 0xc026d3
        : snap.variant === 'grey_commander'
          ? 0xe879f9
          : snap.variant === 'ship_small' || snap.variant === 'ufo_small' || snap.variant === 'ufo_medium'
            ? 0x22c55e
            : snap.variant === 'ufo_big'
              ? 0xa855f7
              : snap.variant === 'ufo_giant' || snap.variant === 'alien_mothership'
                ? 0xf43f5e
                : 0xef4444;
    const rift = new THREE.Mesh(
      this.sharedRiftGeo,
      new THREE.MeshBasicMaterial({
        color: riftColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      }),
    );
    const riftScale =
      snap.variant === 'alien_mothership'
        ? 3.4
        : snap.variant === 'ufo_giant'
          ? 2.8
          : snap.variant === 'overlord' ||
              snap.variant === 'grey_commander' ||
              snap.variant === 'ship_mothership' ||
              snap.variant === 'ufo_big'
            ? 2.4
            : snap.variant === 'ship_medium' || snap.variant === 'ufo_medium'
              ? 1.5
              : 1.0;
    rift.scale.setScalar(riftScale);
    rift.position.set(snap.x, isSpace ? snap.y : snap.y + 1.4, snap.z);
    rift.lookAt(this.playerPos.x, isSpace ? snap.y : snap.y + 1.4, this.playerPos.z);
    combatGrp.add(rift);
    this.rifts.push({ mesh: rift, life: 1.3 });

    const rig = createKeiEnemy(snap.variant, this.textures);
    rig.group.position.set(snap.x, snap.y, snap.z);
    rig.hitProxy.userData.keiId = snap.id;
    combatGrp.add(rig.group);

    const speed =
      snap.variant === 'alien_mothership'
        ? 3.8
        : snap.variant === 'ufo_giant'
          ? 4.6
          : snap.variant === 'ufo_big'
            ? this.phase === 'ch4_p2_combat'
              ? 4.4
              : 5.6
            : snap.variant === 'ship_mothership'
              ? 4.4
              : snap.variant === 'ship_medium' || snap.variant === 'ufo_medium'
                ? 7.8
                : snap.variant === 'ship_small' || snap.variant === 'ufo_small'
                  ? 12.2
                  : snap.variant === 'overlord'
                    ? 4.3
                    : snap.variant === 'grey_commander'
                      ? 4.8
                      : snap.variant === 'grey_soldier'
                        ? 6.6
                        : snap.variant === 'spitter'
                          ? 5.1
                          : 7.4;

    this.keis.push({
      id: snap.id,
      rig,
      hp: snap.hp,
      maxHp: snap.maxHp,
      speed,
      attackTimer: 1.0,
      hitFlash: 0,
      lungeTimer: 0,
      dead: false,
      deathTimer: 0,
      bobSeed: Math.random() * Math.PI * 2,
      targetPos: new THREE.Vector3(snap.x, snap.y, snap.z),
    });
    this.audio.playKeiSpawn();
  }

  private handleServerEvent(ev: ServerEvent): void {
    if (ev.type === 'room:error') {
      this.mpError = ev.message;
      this.emitHud();
      return;
    }

    if (ev.type === 'room:welcome' || ev.type === 'room:state') {
      const state = ev.state;
      this.mpRoomState = state;
      this.mpError = null;
      this.chapter = state.chapter || 1;
      this.shuttleTasks = state.tasks;
      this.tasksCompleted = state.tasksCompleted;
      this.wave = state.wave;
      this.totalWaves = state.totalWaves;
      this.endlessMode = state.endlessMode;
      this.remoteEnemiesRemaining = state.enemiesRemaining;
      if (state.waveBanner) {
        this.waveBanner = state.waveBanner;
        this.waveBannerTimer = 2.8;
      }

      if (state.ch4Samples) {
        state.ch4Samples.forEach((done, idx) => {
          if (this.ch4Samples[idx]) {
            this.ch4Samples[idx].collected = done;
          }
          const node = this.ch4SampleNodes[idx];
          if (node) node.group.visible = !done;
        });
      }

      if (state.ch6Hack) {
        this.ch6Hack.wireGrabbed = state.ch6Hack.wireGrabbed;
        this.ch6Hack.wirePlugged = state.ch6Hack.wirePlugged;
        this.ch6Hack.passwordCracked = state.ch6Hack.passwordCracked;
        this.ch6Hack.gateOpen = state.ch6Hack.gateOpen;
        if (this.ch6CorridorRig) {
          this.ch6CorridorRig.wireCoilMesh.visible = !state.ch6Hack.wireGrabbed;
          this.ch6CorridorRig.pluggedWireCable.visible = state.ch6Hack.wirePlugged;
          this.ch6CorridorRig.labPortalThreshold.visible = state.ch6Hack.gateOpen;
        }
      }

      if (state.ch6Destructibles) {
        state.ch6Destructibles.forEach((sd) => {
          const local = this.ch6Destructibles.find((d) => d.id === sd.id);
          if (local) {
            local.hp = sd.hp;
            local.maxHp = sd.maxHp;
            local.destroyed = sd.destroyed;
          }
          const rig = this.ch6LabRig?.destructibles.find((r) => r.id === sd.id);
          if (rig) {
            rig.intactGroup.visible = !sd.destroyed;
            rig.wreckGroup.visible = sd.destroyed;
          }
        });
      }

      this.duelMode = state.duelMode ?? null;
      this.duelTargetKills = state.duelTargetKills ?? 5;
      this.duelWinnerId = state.duelWinnerId ?? null;
      this.duelWinnerName = state.duelWinnerName ?? null;

      if (state.phase === 'lobby' && this.phase !== 'title') {
        this.phase = 'title';
        this.weaponAnchor.visible = false;
        this.cockpitRig.group.visible = false;
        this.marsReturnFighters.forEach((f) => (f.group.visible = false));
        this.earthHelpFighters.forEach((f) => (f.group.visible = false));
        this.setSceneVisibility('launch');
        if (document.pointerLockElement) document.exitPointerLock?.();
      } else if (state.phase === 'duel_gun' && this.phase !== 'duel_gun') {
        this.beginDuelCombat('gun', state);
      } else if (state.phase === 'duel_space' && this.phase !== 'duel_space') {
        this.beginDuelCombat('space', state);
      } else if (state.phase === 'duel_victory' && this.phase !== 'duel_victory') {
        this.phase = 'duel_victory';
        this.weaponAnchor.visible = false;
        this.cockpitRig.group.visible = false;
        if (document.pointerLockElement) document.exitPointerLock?.();
      } else if (state.phase === 'story' && this.phase !== 'story') {
        this.enterStoryLocal(state.storyTime, state.tasksCompleted);
      } else if (state.phase === 'shuttle_tasks' && this.phase !== 'shuttle_tasks') {
        this.beginShuttleTasksPhase();
      } else if (state.phase === 'playing' && this.phase !== 'playing') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.chapter = 1;
        this.beginCombatGameplay();
      } else if (state.phase === 'rescue' && this.phase !== 'rescue') {
        this.beginRescueSequence(state.storyTime);
      } else if (state.phase === 'victory' && this.phase !== 'victory') {
        this.finishRescueToVictory();
      } else if (state.phase === 'ch2_title' && this.phase !== 'ch2_title') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.enterCh2TitleLocal(state.storyTime);
      } else if (state.phase === 'ch2_story' && this.phase !== 'ch2_story') {
        this.enterCh2StoryLocal(state.storyTime, state.tasksCompleted);
      } else if (state.phase === 'ch2_ship_tasks' && this.phase !== 'ch2_ship_tasks') {
        this.beginCh2ShipTasksPhase();
      } else if (state.phase === 'ch2_mars_arrival' && this.phase !== 'ch2_mars_arrival') {
        this.beginCh2MarsArrival(state.storyTime);
      } else if (state.phase === 'ch2_base_tasks' && this.phase !== 'ch2_base_tasks') {
        this.beginCh2BaseTasksPhase();
      } else if (state.phase === 'ch2_combat' && this.phase !== 'ch2_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.chapter = 2;
        this.beginCombatGameplay();
      } else if (state.phase === 'ch2_victory' && this.phase !== 'ch2_victory') {
        this.finishMarsToVictory();
      } else if (state.phase === 'ch3_story' && this.phase !== 'ch3_story') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.enterCh3StoryLocal(state.storyTime);
      } else if (state.phase === 'ch3_combat' && this.phase !== 'ch3_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.chapter = 3;
        this.beginCombatGameplay();
      } else if (state.phase === 'ch3_return' && this.phase !== 'ch3_return') {
        this.beginCh3ReturnSequence(state.storyTime);
      } else if (state.phase === 'ch3_victory' && this.phase !== 'ch3_victory') {
        this.finishCh3ToVictory();
      } else if (state.phase === 'ch4_story' && this.phase !== 'ch4_story') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.resetCh4Samples();
        this.enterCh4StoryLocal(state.storyTime);
      } else if (state.phase === 'ch4_hq_tasks' && this.phase !== 'ch4_hq_tasks') {
        this.beginCh4HqTasksPhase();
      } else if (state.phase === 'ch4_warp_launch' && this.phase !== 'ch4_warp_launch') {
        this.beginCh4WarpLaunch(state.storyTime);
      } else if (state.phase === 'ch4_planet_combat' && this.phase !== 'ch4_planet_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.chapter = 4;
        this.beginCombatGameplay();
      } else if (state.phase === 'ch4_station_build' && this.phase !== 'ch4_station_build') {
        this.beginCh4StationBuildPhase();
      } else if (state.phase === 'ch4_station_labs' && this.phase !== 'ch4_station_labs') {
        this.beginCh4StationLabsPhase();
      } else if (state.phase === 'ch4_p2_story' && this.phase !== 'ch4_p2_story') {
        this.enterCh4Part2StoryLocal(state.storyTime);
      } else if (state.phase === 'ch4_p2_combat' && this.phase !== 'ch4_p2_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.chapter = 4;
        this.beginCh4P2SpaceCombat();
      } else if (state.phase === 'ch5_easter_egg' && this.phase !== 'ch5_easter_egg') {
        this.beginCh5EasterEgg(state.storyTime);
      } else if (state.phase === 'ch4_victory' && this.phase !== 'ch4_victory') {
        this.finishCh4ToVictory();
      } else if (state.phase === 'ch5_p1_story' && this.phase !== 'ch5_p1_story') {
        this.enterCh5Part1StoryLocal(state.storyTime);
      } else if (state.phase === 'ch5_giant_lab' && this.phase !== 'ch5_giant_lab') {
        this.beginCh5GiantLabPhase();
      } else if (state.phase === 'ch5_spy_launch' && this.phase !== 'ch5_spy_launch') {
        this.beginCh5SpyLaunch(state.storyTime);
      } else if (state.phase === 'ch5_p1_victory' && this.phase !== 'ch5_p1_victory') {
        this.finishCh5Part1ToVictory();
      } else if (state.phase === 'ch5_p2_story' && this.phase !== 'ch5_p2_story') {
        this.enterCh5Part2StoryLocal(state.storyTime);
      } else if (state.phase === 'ch5_p2_hq_tasks' && this.phase !== 'ch5_p2_hq_tasks') {
        this.beginCh5Part2HqTasksPhase();
      } else if (state.phase === 'ch5_p2_launch_ending' && this.phase !== 'ch5_p2_launch_ending') {
        this.beginCh5Part2Ending(state.storyTime);
      } else if (state.phase === 'ch5_p2_victory' && this.phase !== 'ch5_p2_victory') {
        this.finishCh5Part2ToVictory();
      } else if (state.phase === 'ch5_p3_story' && this.phase !== 'ch5_p3_story') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.enterCh5Part3StoryLocal(state.storyTime);
      } else if (state.phase === 'ch5_p3_combat' && this.phase !== 'ch5_p3_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.beginCh5Part3SpaceCombat();
      } else if (state.phase === 'ch5_p3_laser_ending' && this.phase !== 'ch5_p3_laser_ending') {
        this.beginCh5Part3LaserEnding(state.storyTime);
      } else if (state.phase === 'ch5_p3_victory' && this.phase !== 'ch5_p3_victory') {
        this.finishCh5Part3ToVictory();
      } else if (state.phase === 'ch6_story' && this.phase !== 'ch6_story') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.resetCh6State();
        this.enterCh6StoryLocal(state.storyTime);
      } else if (state.phase === 'ch6_mothership_tasks' && this.phase !== 'ch6_mothership_tasks') {
        this.beginCh6MothershipTasksPhase();
      } else if (state.phase === 'ch6_bunker_story' && this.phase !== 'ch6_bunker_story') {
        this.beginCh6BunkerStory(state.storyTime);
      } else if (state.phase === 'ch6_corridor_combat' && this.phase !== 'ch6_corridor_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.beginCh6CorridorCombat();
      } else if (state.phase === 'ch6_hack_gate' && this.phase !== 'ch6_hack_gate') {
        this.beginCh6HackGatePhase();
      } else if (state.phase === 'ch6_lab_combat' && this.phase !== 'ch6_lab_combat') {
        this.clearCombatEntities();
        this.resetPlayerStats();
        this.beginCh6LabCombat();
      } else if (state.phase === 'ch6_return_story' && this.phase !== 'ch6_return_story') {
        this.beginCh6ReturnStory(state.storyTime);
      } else if (state.phase === 'ch6_victory' && this.phase !== 'ch6_victory') {
        this.finishCh6ToVictory();
      } else if (state.phase === 'ch7_p1_story' && this.phase !== 'ch7_p1_story') {
        this.enterCh7StoryLocal(state.storyTime);
      } else if (state.phase === 'ch7_p1_hq_tasks' && this.phase !== 'ch7_p1_hq_tasks') {
        this.beginCh7HqTasksPhase();
      } else if (state.phase === 'ch7_p1_ending' && this.phase !== 'ch7_p1_ending') {
        this.beginCh7Ending(state.storyTime);
      } else if (state.phase === 'ch7_p1_victory' && this.phase !== 'ch7_p1_victory') {
        this.finishCh7ToVictory();
      } else if (state.phase === 'gameover' && this.phase !== 'gameover') {
        this.phase = 'gameover';
        this.weaponAnchor.visible = false;
        this.cockpitRig.group.visible = false;
        this.earthHelpFighters.forEach((f) => (f.group.visible = false));
        if (document.pointerLockElement) document.exitPointerLock?.();
      }

      if (ev.type === 'room:welcome' && state.chatHistory) {
        this.chatMessages = [...state.chatHistory];
      }

      this.syncRemotePlayersList(state.players);
      this.voiceChat.syncPeers(state.players);
      this.emitHud();
      return;
    }

    if (ev.type === 'sample:collected') {
      ev.ch4Samples.forEach((done, idx) => {
        if (this.ch4Samples[idx]) this.ch4Samples[idx].collected = done;
        const node = this.ch4SampleNodes[idx];
        if (node) node.group.visible = !done;
      });
      this.audio.playSampleCollected();
      const spec = INITIAL_CH4_SAMPLES.find((s) => s.id === ev.sampleId);
      if (spec) {
        const count = ev.ch4Samples.filter(Boolean).length;
        this.pushRadio(ev.collectorName, `Collected ${spec.name} (${count}/${this.ch4Samples.length})!`, spec.accent);
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'chat:message') {
      this.appendChatMessage(ev.message);
      if (ev.message.senderId !== this.mpClient.playerId) {
        const suitOwner = this.mpRoomState?.players.find((p) => p.id === ev.message.senderId)?.suit ?? 'joe';
        this.audio.speakCharacterLine(suitOwner, `${ev.message.senderName} says: ${ev.message.text}`, false);
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'ch6:hack_updated') {
      const prevPlug = this.ch6Hack.wirePlugged;
      const prevOpen = this.ch6Hack.gateOpen;
      this.ch6Hack.wireGrabbed = ev.wireGrabbed;
      this.ch6Hack.wirePlugged = ev.wirePlugged;
      this.ch6Hack.passwordCracked = ev.passwordCracked;
      this.ch6Hack.gateOpen = ev.gateOpen;
      if (ev.gateOpen) this.ch6Hack.modalOpen = false;
      if (this.ch6CorridorRig) {
        this.ch6CorridorRig.wireCoilMesh.visible = !ev.wireGrabbed;
        this.ch6CorridorRig.pluggedWireCable.visible = ev.wirePlugged;
        this.ch6CorridorRig.labPortalThreshold.visible = ev.gateOpen;
      }
      if (ev.wirePlugged && !prevPlug) {
        this.audio.playCablePlug();
        this.pushRadio(ev.actorName || 'Squad', 'Wire plugged into Blast Gate! Head to Computer Terminal to hack password!', '#38BDF8');
      } else if (ev.gateOpen && !prevOpen) {
        this.audio.playComputerHackSuccess();
        this.audio.playDoorSlide();
        this.pushRadio(ev.actorName || 'Squad', 'GATE PASSWORD CRACKED!! Proceed into the Giant Lab!', '#10B981');
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'ch6:destructible_updated') {
      const local = this.ch6Destructibles.find((d) => d.id === ev.id);
      const rig = this.ch6LabRig?.destructibles.find((r) => r.id === ev.id);
      const wasDestroyed = Boolean(local?.destroyed);
      if (local) {
        local.hp = ev.hp;
        local.maxHp = ev.maxHp;
        local.destroyed = ev.destroyed;
      }
      if (rig) {
        rig.coreMat.emissiveIntensity = 3.2;
        if (ev.destroyed && !wasDestroyed) {
          rig.intactGroup.visible = false;
          rig.wreckGroup.visible = true;
          _v4.copy(rig.group.position).setY(2.1);
          this.spawnExplosionWave(_v4, 0xf97316, 4.8);
          this.spawnHitParticles(_v4, 0xe879f9, 14);
          this.audio.playKeiExplosion();
        }
      }
      if (ev.destroyed && !wasDestroyed) {
        if (ev.destroyerId === this.mpClient.playerId) {
          this.awardKillCoins();
        }
        this.pushRadio(
          ev.actorName || 'Squad',
          `${local?.name || 'Alien Target'} destroyed! (${ev.destroyedCount}/${this.ch6Destructibles.length})`,
          '#F59E0B',
        );
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'story:tick') {
      if (
        this.phase === 'story' ||
        this.phase === 'rescue' ||
        this.phase === 'ch2_story' ||
        this.phase === 'ch2_mars_arrival' ||
        this.phase === 'ch2_title' ||
        this.phase === 'ch3_story' ||
        this.phase === 'ch3_return' ||
        this.phase === 'ch4_story' ||
        this.phase === 'ch4_warp_launch' ||
        this.phase === 'ch4_p2_story' ||
        this.phase === 'ch5_easter_egg' ||
        this.phase === 'ch5_p1_story' ||
        this.phase === 'ch5_spy_launch' ||
        this.phase === 'ch5_p2_story' ||
        this.phase === 'ch5_p2_launch_ending' ||
        this.phase === 'ch5_p3_story' ||
        this.phase === 'ch5_p3_laser_ending' ||
        this.phase === 'ch6_story' ||
        this.phase === 'ch6_bunker_story' ||
        this.phase === 'ch6_return_story'
      ) {
        this.storyTime = ev.storyTime;
      }
      return;
    }

    if (ev.type === 'task:updated') {
      const prevDone = this.shuttleTasks.filter((t) => t.completed).length;
      this.shuttleTasks = ev.tasks;
      const nowDone = ev.tasks.filter((t) => t.completed).length;
      if (nowDone > prevDone) {
        this.audio.playTaskComplete();
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'radio:callout') {
      this.pushRadio(ev.speaker, ev.text, ev.color);
      this.emitHud();
      return;
    }

    if (ev.type === 'wave:started') {
      this.wave = ev.wave;
      this.waveBanner = ev.waveBanner;
      this.waveBannerTimer = 3.2;
      if (ev.wave > 1) {
        this.replenishWavePickups();
      }
      if (this.mpEnabled && this.health <= 0) {
        this.health = 60;
        this.shield = this.maxShield;
        if (this.isSpaceCombatPhase()) {
          this.cockpitRig.group.visible = true;
          this.weaponAnchor.visible = false;
        } else {
          this.weaponAnchor.visible = true;
        }
      }
      if (this.phase === 'ch5_p3_combat') {
        if (ev.wave === 2) {
          this.pushRadio(
            'Joe',
            'Wave 2 Normal Alien UFOs jumping in! Human cruisers are locking on with us!',
            '#38BDF8',
          );
        } else if (ev.wave === 3) {
          this.pushRadio(
            'Daksh',
            'Wave 3 Big Dreadnought UFOs emerging! Focus heavy plasma on their hulls!',
            '#A855F7',
          );
        } else if (ev.wave === 4) {
          this.pushRadio(
            'Srijan',
            'WAVE 4 GIANT UFOs DETECTED!! Hold the orbital line — Earth Laser Cannon is prepping!',
            '#F43F5E',
          );
        } else if (ev.wave === 5) {
          this.pushRadio(
            'CaseOh',
            'FINAL BOSS ALIEN MOTHERSHIP HAS ENTERED EARTH ORBIT!! WEAKEN ITS SHIELDS FOR THE LASER CANNON!!',
            '#FACC15',
          );
        }
      } else if (ev.wave === 2) {
        this.pushRadio(
          'Joe',
          this.phase === 'ch4_p2_combat'
            ? 'Normal tactical Grey UFOs warping in with twin emerald plasma cannons! Stay agile!'
            : this.chapter === 3
              ? 'Heavy Medium Kei Cruisers warping in ahead of Earth! Focus dual cannons!'
              : 'Ranged Kei Spitters emerging on the ridge! Keep moving!',
          '#38BDF8',
        );
      } else if (ev.wave === 3) {
        this.pushRadio(
          'CaseOh',
          this.phase === 'ch4_p2_combat'
            ? 'GIANT GREY FLAGSHIP UFO INCOMING ABOVE ANDROMEDA!! LIGHT IT UP!!'
            : this.chapter === 3
              ? 'BOSS KEI MOTHERSHIP INBOUND ABOVE EARTH!! LIGHT UP THE DREADNOUGHT!!'
              : 'BRO WHAT IS THAT GIANT THING?! LIGHT IT UP!',
          '#F97316',
        );
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'wave:cleared') {
      this.waveBanner = `Wave ${ev.wave} Cleared! Resupplying...`;
      this.waveBannerTimer = 2.6;
      const rSpec = this.getSlotSpec('rifle');
      const sSpec = this.getSlotSpec('shotgun');
      const gSpec = this.getSlotSpec('railgun');
      this.ammo.rifle.reserve = Math.min(rSpec.maxReserve, this.ammo.rifle.reserve + 64);
      this.ammo.shotgun.reserve = Math.min(sSpec.maxReserve, this.ammo.shotgun.reserve + 16);
      this.ammo.railgun.reserve = Math.min(gSpec.maxReserve, this.ammo.railgun.reserve + 6);
      this.emitHud();
      return;
    }

    if (ev.type === 'world:snapshot') {
      this.remoteEnemiesRemaining = ev.enemiesRemaining;
      if (ev.wave) this.wave = ev.wave;
      if (this.mpRoomState) {
        this.mpRoomState.players = ev.players;
      }
      const me = ev.players.find((p) => p.id === this.mpClient.playerId);
      if (me && this.isCombatPhase()) {
        this.health = me.hp;
        this.shield = me.shield;
        if (this.isDuelPhase()) {
          if (typeof me.respawnTimer === 'number' && me.respawnTimer > 0) {
            this.duelRespawnLeft = me.respawnTimer;
          } else if (me.hp > 0) {
            this.duelRespawnLeft = 0;
          }
          if (typeof me.spawnProtectTimer === 'number') {
            this.duelSpawnShieldLeft = me.spawnProtectTimer;
          }
        }
      }
      this.syncRemotePlayersList(ev.players);
      this.voiceChat.syncPeers(ev.players);
      if (this.isCombatPhase() && !this.isDuelPhase()) {
        this.syncServerKeis(ev.keis);
      }
      return;
    }

    if (ev.type === 'duel:hit') {
      if (!this.isDuelPhase()) return;
      if (ev.attackerId !== this.mpClient.playerId) {
        _v4.set(ev.hitX, ev.hitY, ev.hitZ);
        this.spawnHitParticles(_v4, 0x38bdf8, 5);
      }
      const targetActor = this.remoteActors.get(ev.targetId);
      if (targetActor) {
        targetActor.state.hp = ev.hp;
        targetActor.state.shield = ev.shield;
      }
      return;
    }

    if (ev.type === 'duel:killed') {
      this.duelKillFeed = [
        {
          id: `df_${this.duelFeedSeq++}`,
          killerName: ev.killerName,
          victimName: ev.victimName,
          weapon: ev.weapon,
          killerKills: ev.killerKills,
        },
        ...this.duelKillFeed,
      ].slice(0, 5);

      const victimActor = this.remoteActors.get(ev.victimId);
      if (victimActor) {
        victimActor.state.hp = 0;
        this.spawnExplosionWave(victimActor.curPos, 0xf97316, this.phase === 'duel_space' ? 8.5 : 3.2);
        this.spawnHitParticles(victimActor.curPos, 0xf97316, 12);
      }

      if (ev.victimId === this.mpClient.playerId) {
        this.health = 0;
        this.shield = 0;
        this.duelRespawnLeft = ev.respawnDelay;
        this.audio.playKeiExplosion();
      }
      if (ev.killerId === this.mpClient.playerId) {
        this.kills = ev.killerKills;
        this.score = ev.killerScore;
        this.awardKillCoins();
        this.killMarkerTimer = 0.35;
        this.audio.playHitMarker(true);
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'duel:respawned') {
      if (ev.playerId === this.mpClient.playerId) {
        this.health = ev.hp;
        this.shield = ev.shield;
        this.duelRespawnLeft = 0;
        this.duelSpawnShieldLeft = ev.spawnProtectTimer;
        this.medkits = 1;
        this.shieldCells = 1;
        this.reloading = false;
        this.reloadTimer = 0;
        this.playerPos.set(ev.x, ev.y, ev.z);
        this.playerVel.set(0, 0, 0);
        this.yaw = ev.yaw;
        this.pitch = ev.pitch;
        if (this.phase === 'duel_space') {
          this.cockpitRig.group.visible = true;
          this.weaponAnchor.visible = false;
        } else {
          this.weaponAnchor.visible = true;
          this.weaponEquipAnim = 1.0;
        }
        this.audio.playHeal('shield_cell');
      } else {
        const actor = this.remoteActors.get(ev.playerId);
        if (actor) {
          actor.curPos.set(ev.x, ev.y, ev.z);
          actor.targetPos.set(ev.x, ev.y, ev.z);
          actor.state.hp = ev.hp;
          actor.state.shield = ev.shield;
          actor.state.spawnProtectTimer = ev.spawnProtectTimer;
        }
      }
      this.emitHud();
      return;
    }

    if (ev.type === 'kei:spawned') {
      if (this.isCombatPhase() && !this.isDuelPhase()) {
        this.spawnServerKeiMesh(ev.kei);
      }
      return;
    }

    if (ev.type === 'kei:damaged') {
      const target = this.keis.find((k) => k.id === ev.keiId);
      if (target) {
        target.hp = ev.hp;
        target.hitFlash = 0.12;
        if (ev.attackerId !== this.mpClient.playerId) {
          _v4.set(ev.hitX, ev.hitY, ev.hitZ);
          this.spawnHitParticles(_v4, target.rig.variant === 'spitter' ? 0xc026d3 : 0xef4444, 4);
        }
      }
      return;
    }

    if (ev.type === 'kei:killed') {
      const target = this.keis.find((k) => k.id === ev.keiId && !k.dead);
      if (target) {
        target.dead = true;
        target.deathTimer = 0.45;
        this.audio.playKeiExplosion();
        const isSpaceKill =
          ev.variant.startsWith('ship_') ||
          ev.variant.startsWith('ufo_') ||
          ev.variant === 'alien_mothership';
        _v4.set(ev.x, isSpaceKill ? ev.y : ev.y + 1.4, ev.z);
        this.spawnHitParticles(_v4, 0xf97316, 10);
        this.dropCombatPickup(
          ev.x,
          ev.y,
          ev.z,
          ev.variant === 'overlord' ||
            ev.variant === 'ship_mothership' ||
            ev.variant === 'ufo_big' ||
            ev.variant === 'ufo_giant' ||
            ev.variant === 'alien_mothership',
        );
      }
      if (ev.killerId === this.mpClient.playerId) {
        this.kills = ev.killerKills;
        this.score = ev.killerScore;
        this.awardKillCoins();
        this.killMarkerTimer = 0.28;
        this.audio.playHitMarker(true);
      }
      return;
    }

    if (ev.type === 'kei:orb') {
      if (!this.isCombatPhase()) return;
      _v4.set(ev.originX, ev.originY, ev.originZ);
      let mat = this.orbMaterials.get(ev.color);
      if (!mat) {
        mat = new THREE.MeshBasicMaterial({ color: ev.color });
        this.orbMaterials.set(ev.color, mat);
      }
      const mesh = new THREE.Mesh(this.sharedOrbGeo, mat);
      mesh.position.copy(_v4);
      this.activeCombatGroup.add(mesh);

      const vel = _v5.set(ev.targetX - ev.originX, ev.targetY - ev.originY, ev.targetZ - ev.originZ).normalize();
      if (ev.yawOffset !== 0) vel.applyAxisAngle(_up, ev.yawOffset);
      vel.multiplyScalar(ev.speed);
      this.projectiles.push({ mesh, vel: vel.clone(), fromEnemy: true, damage: ev.dmg, life: 4.0 });
      return;
    }

    if (ev.type === 'player:fired') {
      if (!this.isCombatPhase()) return;
      _v1.set(ev.startX, ev.startY, ev.startZ);
      _v2.set(ev.endX, ev.endY, ev.endZ);
      this.spawnTracer(_v1, _v2, ev.color, ev.weapon === 'railgun' ? 0.055 : 0.024, 0.09);
      const actor = this.remoteActors.get(ev.playerId);
      if (actor) actor.flashTimer = 0.07;
      return;
    }

    if (ev.type === 'player:hurt') {
      this.health = ev.hp;
      this.shield = ev.shield;
      this.timeSinceHurt = 0;
      this.damageFlash = 0.85;
      this.audio.playPlayerHurt();
      this.emitHud();
      return;
    }

    if (ev.type === 'player:healed') {
      this.health = ev.hp;
      this.shield = ev.shield;
      this.emitHud();
      return;
    }

    if (ev.type === 'voice:signal') {
      void this.voiceChat.handleSignal(ev.fromId, ev.signal);
      return;
    }

    if (ev.type === 'voice:audio') {
      this.voiceChat.handleFallbackAudio(ev.fromId, ev.data, ev.sampleRate);
      return;
    }

    if (ev.type === 'voice:speaking') {
      if (this.mpRoomState) {
        const target = this.mpRoomState.players.find((p) => p.id === ev.playerId);
        if (target) {
          target.voiceSpeaking = ev.speaking;
          this.emitHud();
        }
      }
    }
  }

  private computeSquadScreenLabels(): SquadScreenLabel[] {
    if (
      this.phase !== 'story' &&
      this.phase !== 'shuttle_tasks' &&
      this.phase !== 'playing' &&
      this.phase !== 'rescue' &&
      this.phase !== 'ch2_ship_tasks' &&
      this.phase !== 'ch2_mars_arrival' &&
      this.phase !== 'ch2_base_tasks' &&
      this.phase !== 'ch2_combat' &&
      this.phase !== 'ch3_story' &&
      this.phase !== 'ch3_combat' &&
      this.phase !== 'ch3_return' &&
      this.phase !== 'ch4_story' &&
      this.phase !== 'ch4_hq_tasks' &&
      this.phase !== 'ch4_planet_combat' &&
      this.phase !== 'ch4_station_build' &&
      this.phase !== 'ch4_station_labs' &&
      this.phase !== 'ch4_p2_story' &&
      this.phase !== 'ch4_p2_combat' &&
      this.phase !== 'ch5_p1_story' &&
      this.phase !== 'ch5_giant_lab' &&
      this.phase !== 'ch5_p2_story' &&
      this.phase !== 'ch5_p2_hq_tasks' &&
      this.phase !== 'ch5_p2_launch_ending' &&
      this.phase !== 'ch5_p3_combat' &&
      this.phase !== 'ch6_story' &&
      this.phase !== 'ch6_mothership_tasks' &&
      this.phase !== 'ch6_bunker_story' &&
      this.phase !== 'ch6_corridor_combat' &&
      this.phase !== 'ch6_hack_gate' &&
      this.phase !== 'ch6_lab_combat' &&
      this.phase !== 'ch7_p1_story' &&
      this.phase !== 'ch7_p1_hq_tasks' &&
      this.phase !== 'ch7_p1_ending' &&
      this.phase !== 'duel_gun' &&
      this.phase !== 'duel_space'
    ) {
      return [];
    }

    const inSpaceSquad =
      (this.phase === 'ch3_story' && this.ch3StoryAct === 'ch3_earth_orbit_deploy') ||
      this.phase === 'ch3_combat' ||
      (this.phase === 'ch3_return' && this.ch3ReturnAct === 'ch3_space_regroup') ||
      (this.phase === 'ch4_p2_story' && this.ch4P2StoryAct === 'ch4_p2_fighter_launch') ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat';

    const inStarshipCabin = this.phase === 'rescue' && this.starshipCabinGroup.visible;
    const activeMap =
      inStarshipCabin
        ? this.starshipCabinCrew
        : inSpaceSquad
          ? null
          : (this.phase === 'ch7_p1_story' && this.ch7HqGroup.visible) ||
              this.phase === 'ch7_p1_hq_tasks' ||
              this.phase === 'ch7_p1_ending'
            ? this.ch7HqCrew
            : this.phase === 'ch6_story'
              ? this.ch6StoryCrew
              : this.phase === 'ch6_mothership_tasks'
                ? this.ch6MothershipCrew
                : this.phase === 'ch6_bunker_story'
                  ? this.ch6BunkerCrew
                : this.phase === 'ch5_p2_story'
                  ? this.ch5P2StoryAct === 'ch5_p2_warp_earth'
                    ? this.ch5P2WarpCrew
                    : this.ch5P2BrigCrew
                  : this.phase === 'ch5_p2_hq_tasks'
                    ? this.ch5P2HqCrew
                    : this.phase === 'ch5_p2_launch_ending' && this.ch5P2EndingAct === 'ch5_p2_grab_dab'
                      ? this.ch5P2EndingCrew
                      : this.phase === 'ch5_p1_story'
                        ? this.ch5TvCrew
                        : this.phase === 'ch5_giant_lab'
                          ? this.ch5GiantLabCrew
                          : this.phase === 'ch4_story' && this.ch4CarInteriorGroup.visible
                            ? this.ch4CarCrew
                            : this.phase === 'ch4_hq_tasks'
                              ? this.ch4HqCrew
                              : this.phase === 'ch4_station_build'
                                ? this.ch4StationBuildCrew
                                : this.phase === 'ch4_station_labs' || this.phase === 'ch4_p2_story'
                                  ? this.ch4StationLabCrew
                                  : this.phase === 'ch2_ship_tasks'
                                    ? this.marsShipCrew
                                    : this.phase === 'ch2_base_tasks'
                                      ? this.marsBaseCrew
                                      : (this.storyAct === 'cabin' && this.phase === 'story') || this.phase === 'shuttle_tasks'
                                        ? this.cabinActors
                                        : this.europaGroup.visible ||
                                            this.marsSurfaceGroup.visible ||
                                            this.ch4AndromedaGroup.visible ||
                                            this.ch6CorridorGroup.visible ||
                                            this.ch6LabGroup.visible
                                          ? this.squadActors
                                          : null;

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const labels: SquadScreenLabel[] = [];

    if (inStarshipCabin && this.rescueCommanderRig) {
      this.rescueCommanderRig.labelAnchor.getWorldPosition(_v1);
      const dist = _v1.distanceTo(this.camera.position);
      _v1.project(this.camera);
      const inFront = _v1.z < 1 && _v1.z > -1;
      const sx = ((_v1.x + 1) / 2) * w;
      const sy = ((-_v1.y + 1) / 2) * h;
      labels.push({
        id: 'rescue_cmdr',
        name: 'Rescue Cmdr',
        color: '#F59E0B',
        x: sx,
        y: sy,
        visible: inFront && dist < 24 && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20,
      });
    }

    if (inSpaceSquad && !this.isDuelPhase()) {
      for (const member of CREW_MANIFEST) {
        const fighter = this.squadFighters.get(member.id);
        if (!fighter || !fighter.group.visible) continue;
        fighter.labelAnchor.getWorldPosition(_v1);
        const dist = _v1.distanceTo(this.camera.position);
        _v1.project(this.camera);

        const inFront = _v1.z < 1 && _v1.z > -1;
        const sx = ((_v1.x + 1) / 2) * w;
        const sy = ((-_v1.y + 1) / 2) * h;

        labels.push({
          id: member.id,
          name: member.name,
          color: member.accent,
          x: sx,
          y: sy,
          visible: inFront && dist < 140 && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20,
        });
      }
    } else if (activeMap && !this.isDuelPhase()) {
      for (const member of CREW_MANIFEST) {
        const rig = activeMap.get(member.id);
        if (!rig || !rig.group.visible) continue;
        rig.labelAnchor.getWorldPosition(_v1);
        const dist = _v1.distanceTo(this.camera.position);
        _v1.project(this.camera);

        const inFront = _v1.z < 1 && _v1.z > -1;
        const sx = ((_v1.x + 1) / 2) * w;
        const sy = ((-_v1.y + 1) / 2) * h;

        labels.push({
          id: member.id,
          name: member.name,
          color: member.accent,
          x: sx,
          y: sy,
          visible: inFront && dist < 42 && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20,
        });
      }
    }

    // Remote Multiplayer Player Tags
    if (this.mpEnabled && (this.isTaskPhase() || this.isCombatPhase() || this.phase === 'ch6_hack_gate')) {
      for (const actor of this.remoteActors.values()) {
        const anchor =
          actor.parentScene === 'space_combat'
            ? actor.fighterRig?.group.visible
              ? actor.fighterRig.labelAnchor
              : null
            : actor.rig.group.visible
              ? actor.rig.labelAnchor
              : null;
        if (!anchor) continue;
        anchor.getWorldPosition(_v1);
        const dist = _v1.distanceTo(this.camera.position);
        _v1.project(this.camera);

        const inFront = _v1.z < 1 && _v1.z > -1;
        const sx = ((_v1.x + 1) / 2) * w;
        const sy = ((-_v1.y + 1) / 2) * h;
        const suitInfo = CREW_MANIFEST.find((m) => m.id === actor.state.suit);
        const maxDist = actor.parentScene === 'space_combat' ? 140 : 55;

        labels.push({
          id: actor.state.id,
          name: actor.state.name,
          color: suitInfo?.accent || '#38BDF8',
          hp: actor.state.hp,
          maxHp: actor.state.maxHp,
          isRemotePlayer: true,
          voiceSpeaking: Boolean(actor.state.voiceSpeaking && !actor.state.voiceMuted),
          x: sx,
          y: sy,
          visible: inFront && dist < maxDist && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20,
        });
      }
    }

    return labels;
  }

  private syncBgmTrack(bossActive: boolean): void {
    let track: BgmTrackId = 'title';
    if (this.phase === 'title') {
      track = 'title';
    } else if (this.phase === 'ch2_title') {
      track = 'ch2_title';
    } else if (this.phase === 'ch7_p1_story') {
      if (this.ch7StoryAct === 'ch7_title_card') track = 'title';
      else if (
        this.ch7StoryAct === 'ch7_tv_flicker_in' ||
        this.ch7StoryAct === 'ch7_nordics_hijack' ||
        this.ch7StoryAct === 'ch7_telescope_destroyed'
      ) {
        track = 'ch7_horror';
      } else if (this.ch7StoryAct === 'ch7_city_tv_normal' || this.ch7StoryAct === 'ch7_city_panic') {
        track = 'ch7_city';
      } else {
        track = 'ch7_hq_build';
      }
    } else if (this.phase === 'ch7_p1_hq_tasks' || this.phase === 'ch7_p1_ending') {
      track = 'ch7_hq_build';
    } else if (this.phase === 'ch6_mothership_tasks') {
      track = 'ch6_mothership';
    } else if (
      this.phase === 'ch6_bunker_story' ||
      this.phase === 'ch6_corridor_combat' ||
      this.phase === 'ch6_hack_gate' ||
      this.phase === 'ch6_lab_combat'
    ) {
      track = bossActive ? 'boss' : 'ch6_bunker';
    } else if (this.phase === 'ch6_story' || this.phase === 'ch6_return_story') {
      track = 'launch_story';
    } else if (
      this.phase === 'ch5_easter_egg' ||
      this.phase === 'ch5_p1_story' ||
      this.phase === 'ch5_spy_launch' ||
      this.phase === 'ch5_p2_story'
    ) {
      track = 'ch5_teaser';
    } else if (this.phase === 'ch5_giant_lab') {
      track = 'ch5_lab';
    } else if (this.phase === 'ch5_p2_hq_tasks') {
      track = 'ch5_hq';
    } else if (this.phase === 'ch5_p2_launch_ending') {
      track = 'space_combat';
    } else if (this.phase === 'ch5_p3_story' || this.phase === 'ch5_p3_laser_ending') {
      track = 'ch5_final';
    } else if (this.phase === 'ch4_p2_story') {
      track = 'ufo_combat';
    } else if (
      this.phase === 'ch4_story' ||
      this.phase === 'ch4_hq_tasks' ||
      this.phase === 'ch4_warp_launch'
    ) {
      track = 'ch4_future';
    } else if (this.phase === 'ch4_station_build' || this.phase === 'ch4_station_labs') {
      track = 'ch4_station';
    } else if (
      this.phase === 'story' ||
      this.phase === 'rescue' ||
      this.phase === 'ch2_story' ||
      this.phase === 'ch2_mars_arrival' ||
      this.phase === 'ch3_story' ||
      this.phase === 'ch3_return'
    ) {
      track = 'launch_story';
    } else if (this.isTaskPhase()) {
      track = 'tasks';
    } else if (this.isCombatPhase()) {
      if (bossActive) {
        track = 'boss';
      } else {
        track =
          this.phase === 'duel_space'
            ? 'space_combat'
            : this.phase === 'duel_gun'
              ? 'europa_combat'
              : this.phase === 'ch5_p3_combat'
                ? 'ch5_final'
                : this.phase === 'ch4_p2_combat'
                  ? 'ufo_combat'
                  : this.phase === 'ch4_planet_combat'
                    ? 'ch4_andromeda'
                    : this.phase === 'ch3_combat'
                      ? 'space_combat'
                      : this.phase === 'ch2_combat'
                        ? 'mars_combat'
                        : 'europa_combat';
      }
    } else if (
      this.phase === 'victory' ||
      this.phase === 'ch2_victory' ||
      this.phase === 'ch3_victory' ||
      this.phase === 'ch4_victory' ||
      this.phase === 'ch5_p1_victory' ||
      this.phase === 'ch5_p2_victory' ||
      this.phase === 'ch5_p3_victory' ||
      this.phase === 'ch6_victory' ||
      this.phase === 'ch7_p1_victory' ||
      this.phase === 'duel_victory'
    ) {
      track = 'victory';
    } else if (this.phase === 'gameover') {
      track = 'gameover';
    }
    this.audio.setBgmTrack(track);
  }

  private emitHud(): void {
    const storyInfo = this.getStoryCaption(this.storyTime);
    const rescueInfo = this.getRescueCaption(this.storyTime);
    const ch2StoryInfo = this.getCh2StoryCaption(this.storyTime);
    const ch2ArrivalInfo = this.getCh2ArrivalCaption(this.storyTime);
    const ch3StoryInfo = this.getCh3StoryCaption(this.storyTime);
    const ch3ReturnInfo = this.getCh3ReturnCaption(this.storyTime);
    const ch4StoryInfo = this.getCh4StoryCaption(this.storyTime);
    const ch4WarpInfo = this.getCh4WarpCaption(this.storyTime);
    const ch4P2Info = this.getCh4Part2StoryCaption(this.storyTime);
    const ch5EggInfo = this.getCh5EasterEggCaption(this.storyTime);
    const ch5P1Info = this.getCh5Part1StoryCaption(this.storyTime);
    const ch5SpyInfo = this.getCh5SpyLaunchCaption(this.storyTime);
    const ch5P2StoryInfo = this.getCh5Part2StoryCaption(this.storyTime);
    const ch5P2EndingInfo = this.getCh5Part2EndingCaption(this.storyTime);
    const ch5P3StoryInfo = this.getCh5Part3StoryCaption(this.storyTime);
    const ch5P3LaserInfo = this.getCh5Part3LaserEndingCaption(this.storyTime);
    const ch6StoryInfo = this.getCh6StoryCaption(this.storyTime);
    const ch6BunkerInfo = this.getCh6BunkerCaption(this.storyTime);
    const ch6ReturnInfo = this.getCh6ReturnCaption(this.storyTime);
    const ch7StoryInfo = getCh7StoryBeat(this.storyTime);
    const ch7EndingInfo = getCh7EndingBeat(this.storyTime);
    const boss = this.keis.find(
      (k) =>
        !k.dead &&
        (k.rig.variant === 'overlord' ||
          k.rig.variant === 'grey_commander' ||
          k.rig.variant === 'ship_mothership' ||
          k.rig.variant === 'alien_mothership' ||
          (k.rig.variant === 'ufo_big' && this.phase === 'ch4_p2_combat')),
    );
    this.syncBgmTrack(Boolean(boss));

    let locationLabel = 'Europa Crash Site · Jupiter Sector';
    if (this.phase === 'duel_gun') {
      locationLabel = 'Orbital Combat Deck · Gun Fighting Duel';
    } else if (this.phase === 'duel_space') {
      locationLabel = 'Earth High Orbit · Spaceship Dogfight Duel';
    } else if (this.phase === 'duel_victory') {
      locationLabel =
        this.duelMode === 'space'
          ? 'Spaceship Duel · Match Complete'
          : 'Gun Fighting Duel · Match Complete';
    } else if (this.phase === 'title') {
      locationLabel = 'Earth Launchpad 39 · NASA Space Shuttle';
    } else if (this.phase === 'shuttle_tasks') {
      locationLabel = 'NASA Space Shuttle · Interior Pre-Burn Tasks';
    } else if (this.phase === 'rescue') {
      locationLabel = rescueInfo.location;
    } else if (this.phase === 'story') {
      locationLabel = storyInfo.location;
    } else if (this.phase === 'ch2_title') {
      locationLabel = 'Chapter 2 · Mars Expedition';
    } else if (this.phase === 'ch2_story') {
      locationLabel = ch2StoryInfo.location;
    } else if (this.phase === 'ch2_ship_tasks') {
      locationLabel = 'Mars Starship · Cabin & Outside EVA Inspection';
    } else if (this.phase === 'ch2_mars_arrival') {
      locationLabel = ch2ArrivalInfo.location;
    } else if (this.phase === 'ch2_base_tasks') {
      locationLabel = 'Ares-01 Futuristic Mars Base · Interior Hub';
    } else if (this.phase === 'ch2_combat' || this.phase === 'ch2_victory') {
      locationLabel = 'Ares-01 Futuristic Mars Base · Red Canyon';
    } else if (this.phase === 'ch3_story') {
      locationLabel = ch3StoryInfo.location;
    } else if (this.phase === 'ch3_combat') {
      locationLabel = 'Earth High Orbit · Space Fighter Defense';
    } else if (this.phase === 'ch3_return') {
      locationLabel = ch3ReturnInfo.location;
    } else if (this.phase === 'ch3_victory') {
      locationLabel = 'Mars Base Ares-01 · Squadron Returned';
    } else if (this.phase === 'ch4_story') {
      locationLabel = ch4StoryInfo.location;
    } else if (this.phase === 'ch4_hq_tasks') {
      locationLabel = 'Earth Space Headquarters · Warp Drive Hangar';
    } else if (this.phase === 'ch4_warp_launch') {
      locationLabel = ch4WarpInfo.location;
    } else if (this.phase === 'ch4_planet_combat') {
      locationLabel = 'Andromeda Kepler-A9 · Ice & Emerald Valleys';
    } else if (this.phase === 'ch4_station_build') {
      locationLabel = 'Andromeda Orbit · Modular Station Assembly';
    } else if (this.phase === 'ch4_station_labs') {
      locationLabel = 'Andromeda Orbital Station · Pressurized Bio-Lab';
    } else if (this.phase === 'ch4_p2_story') {
      locationLabel = ch4P2Info.location;
    } else if (this.phase === 'ch4_p2_combat') {
      locationLabel = 'Andromeda Orbit · Grey UFO Dogfight';
    } else if (this.phase === 'ch5_easter_egg') {
      locationLabel = ch5EggInfo.location;
    } else if (this.phase === 'ch4_victory') {
      locationLabel = 'Andromeda Orbital Station · Chapter 4 Complete';
    } else if (this.phase === 'ch5_p1_story') {
      locationLabel = ch5P1Info.location;
    } else if (this.phase === 'ch5_giant_lab') {
      locationLabel = 'Space Station Giant R&D Lab · 74h Defense Forge';
    } else if (this.phase === 'ch5_spy_launch') {
      locationLabel = ch5SpyInfo.location;
    } else if (this.phase === 'ch5_p1_victory') {
      locationLabel = 'Planet "AARON" Surveillance Online · Part 1 Complete';
    } else if (this.phase === 'ch5_p2_story') {
      locationLabel = ch5P2StoryInfo.location;
    } else if (this.phase === 'ch5_p2_hq_tasks') {
      locationLabel = 'Earth Space Headquarters · 40h Defense Prep';
    } else if (this.phase === 'ch5_p2_launch_ending') {
      locationLabel = ch5P2EndingInfo.location;
    } else if (this.phase === 'ch5_p2_victory') {
      locationLabel = 'Earth Fleet Launched · Part 2 Complete (Part 3 Coming Soon)';
    } else if (this.phase === 'ch5_p3_story') {
      locationLabel = ch5P3StoryInfo.location;
    } else if (this.phase === 'ch5_p3_combat') {
      locationLabel = 'Earth High Orbit · Alien Invasion Fleet & Earth Cruisers';
    } else if (this.phase === 'ch5_p3_laser_ending') {
      locationLabel = ch5P3LaserInfo.location;
    } else if (this.phase === 'ch5_p3_victory') {
      locationLabel = 'Earth Saved · Mothership Destroyed (Chapter 5 Complete)';
    } else if (this.phase === 'ch6_story') {
      locationLabel = ch6StoryInfo.location;
    } else if (this.phase === 'ch6_mothership_tasks') {
      locationLabel = 'Human Mothership · En Route to Planet AARON';
    } else if (this.phase === 'ch6_bunker_story') {
      locationLabel = ch6BunkerInfo.location;
    } else if (this.phase === 'ch6_corridor_combat') {
      locationLabel = 'Planet AARON Bunker · Armed Grey Corridor';
    } else if (this.phase === 'ch6_hack_gate') {
      locationLabel = 'Planet AARON Bunker · Wire & Computer Gate Lock';
    } else if (this.phase === 'ch6_lab_combat') {
      locationLabel = 'Planet AARON Bunker · Giant Grey Weapons Lab';
    } else if (this.phase === 'ch6_return_story') {
      locationLabel = ch6ReturnInfo.location;
    } else if (this.phase === 'ch6_victory') {
      locationLabel = 'Earth Orbit · Bunker Mission Complete';
    } else if (this.phase === 'ch7_p1_story') {
      locationLabel = ch7StoryInfo.location;
    } else if (this.phase === 'ch7_p1_hq_tasks') {
      locationLabel = 'Space HQ Hangar · Build New Spaceship (5 Tasks)';
    } else if (this.phase === 'ch7_p1_ending') {
      locationLabel = ch7EndingInfo.location;
    } else if (this.phase === 'ch7_p1_victory') {
      locationLabel = 'Chapter 7 Part 1 Complete · Part 2 Coming Soon';
    }

    const ch4Collected = this.ch4Samples.filter((s) => s.collected).length;
    const ch6DestroyedCount = this.ch6Destructibles.filter((d) => d.destroyed).length;

    this.onHudUpdate({
      chapter: this.chapter,
      phase: this.phase,
      storyAct: this.storyAct,
      storyProgress: Math.min(1, this.storyTime / 34),
      rescueAct: this.rescueAct,
      rescueProgress: this.phase === 'rescue' ? Math.min(1, this.storyTime / 28) : 0,
      ch2StoryAct: this.ch2StoryAct,
      ch2Progress:
        this.phase === 'ch2_story'
          ? Math.min(1, this.storyTime / 15.5)
          : this.phase === 'ch2_mars_arrival'
            ? Math.min(1, this.storyTime / 9.5)
            : 0,
      ch3StoryAct: this.ch3StoryAct,
      ch3ReturnAct: this.ch3ReturnAct,
      ch3Progress:
        this.phase === 'ch3_story'
          ? Math.min(1, this.storyTime / 15.5)
          : this.phase === 'ch3_return'
            ? Math.min(1, this.storyTime / 10.0)
            : 0,
      ch4StoryAct: this.ch4StoryAct,
      ch4WarpAct: this.ch4WarpAct,
      ch4Progress:
        this.phase === 'ch4_story'
          ? Math.min(1, this.storyTime / 15.0)
          : this.phase === 'ch4_warp_launch'
            ? Math.min(1, this.storyTime / 10.5)
            : 0,
      ch4P2StoryAct: this.ch4P2StoryAct,
      ch4P2Progress: this.phase === 'ch4_p2_story' ? Math.min(1, this.storyTime / 15.0) : 0,
      ch5EggAct: this.ch5EggAct,
      ch5EggProgress: this.phase === 'ch5_easter_egg' ? Math.min(1, this.storyTime / 14.5) : 0,
      ch5P1StoryAct: this.ch5P1StoryAct,
      ch5SpyLaunchAct: this.ch5SpyLaunchAct,
      ch5Progress:
        this.phase === 'ch5_p1_story'
          ? Math.min(1, this.storyTime / 16.5)
          : this.phase === 'ch5_spy_launch'
            ? Math.min(1, this.storyTime / 14.5)
            : 0,
      ch5P2StoryAct: this.ch5P2StoryAct,
      ch5P2EndingAct: this.ch5P2EndingAct,
      ch5P2Progress:
        this.phase === 'ch5_p2_story'
          ? Math.min(1, this.storyTime / 19.0)
          : this.phase === 'ch5_p2_launch_ending'
            ? Math.min(1, this.storyTime / 14.5)
            : 0,
      ch5P3StoryAct: this.ch5P3StoryAct,
      ch5P3EndingAct: this.ch5P3EndingAct,
      ch5P3Countdown:
        this.phase === 'ch5_p3_story' ? Math.max(0, 10 - Math.floor(this.storyTime)) : 0,
      ch5P3LaserCharge:
        this.phase === 'ch5_p3_laser_ending'
          ? THREE.MathUtils.clamp(this.storyTime - 2.5, 0, 10)
          : 0,
      ch5P3Progress:
        this.phase === 'ch5_p3_story'
          ? Math.min(1, this.storyTime / 16.5)
          : this.phase === 'ch5_p3_laser_ending'
            ? Math.min(1, this.storyTime / 17.0)
            : 0,
      ch6StoryAct: this.ch6StoryAct,
      ch6BunkerAct: this.ch6BunkerAct,
      ch6ReturnAct: this.ch6ReturnAct,
      ch6Progress:
        this.phase === 'ch6_story'
          ? Math.min(1, this.storyTime / 22.0)
          : this.phase === 'ch6_bunker_story'
            ? Math.min(1, this.storyTime / 11.5)
            : this.phase === 'ch6_return_story'
              ? Math.min(1, this.storyTime / 10.5)
              : 0,
      ch6Hack: { ...this.ch6Hack },
      ch6DestructiblesDestroyed: ch6DestroyedCount,
      ch6DestructiblesTotal: this.ch6Destructibles.length,
      ch7StoryAct: this.ch7StoryAct,
      ch7EndingAct: this.ch7EndingAct,
      ch7Progress:
        this.phase === 'ch7_p1_story'
          ? Math.min(1, this.storyTime / CH7_STORY_DURATION)
          : this.phase === 'ch7_p1_ending'
            ? Math.min(1, this.storyTime / CH7_ENDING_DURATION)
            : 0,
      ch7TvBroadcastMode: this.ch7TvBroadcastMode,
      ch4SamplesCollected: ch4Collected,
      ch4SamplesTotal: this.ch4Samples.length,
      ch4NearbySample: this.ch4NearbySample ? { ...this.ch4NearbySample } : null,
      storyCaption:
        this.phase === 'rescue'
          ? rescueInfo.caption
          : this.phase === 'story'
            ? storyInfo.caption
            : this.phase === 'ch2_story'
              ? ch2StoryInfo.caption
              : this.phase === 'ch2_mars_arrival'
                ? ch2ArrivalInfo.caption
                : this.phase === 'ch3_story'
                  ? ch3StoryInfo.caption
                  : this.phase === 'ch3_return'
                    ? ch3ReturnInfo.caption
                    : this.phase === 'ch4_story'
                      ? ch4StoryInfo.caption
                      : this.phase === 'ch4_warp_launch'
                        ? ch4WarpInfo.caption
                        : this.phase === 'ch4_p2_story'
                          ? ch4P2Info.caption
                          : this.phase === 'ch5_easter_egg'
                            ? ch5EggInfo.caption
                            : this.phase === 'ch5_p1_story'
                              ? ch5P1Info.caption
                              : this.phase === 'ch5_spy_launch'
                                ? ch5SpyInfo.caption
                                : this.phase === 'ch5_p2_story'
                                  ? ch5P2StoryInfo.caption
                                  : this.phase === 'ch5_p2_launch_ending'
                                    ? ch5P2EndingInfo.caption
                                    : this.phase === 'ch5_p3_story'
                                      ? ch5P3StoryInfo.caption
                                      : this.phase === 'ch5_p3_laser_ending'
                                        ? ch5P3LaserInfo.caption
                                        : this.phase === 'ch6_story'
                                          ? ch6StoryInfo.caption
                                          : this.phase === 'ch6_bunker_story'
                                            ? ch6BunkerInfo.caption
                                            : this.phase === 'ch6_return_story'
                                              ? ch6ReturnInfo.caption
                                              : this.phase === 'ch7_p1_story'
                                                ? ch7StoryInfo.caption
                                                : this.phase === 'ch7_p1_ending'
                                                  ? ch7EndingInfo.caption
                                                  : null,
      missionYear:
        this.phase === 'duel_gun' || this.phase === 'duel_space' || this.phase === 'duel_victory'
          ? 'PVP DUEL'
          : this.chapter === 7
            ? 'CH 7 · NORDICS'
            : this.chapter === 6
              ? 'CH 6 · THE BUNKER'
            : this.phase === 'ch5_p3_story' ||
                this.phase === 'ch5_p3_combat' ||
                this.phase === 'ch5_p3_laser_ending' ||
                this.phase === 'ch5_p3_victory'
              ? 'CH 5 · PART 3'
              : this.phase === 'ch5_p2_story' ||
                  this.phase === 'ch5_p2_hq_tasks' ||
                  this.phase === 'ch5_p2_launch_ending' ||
                  this.phase === 'ch5_p2_victory'
                ? 'CH 5 · PART 2'
                : this.chapter === 5
                  ? 'CH 5 · PART 1'
                  : this.phase === 'ch5_easter_egg'
                    ? 'CH 5 · COMING SOON'
                    : this.phase === 'ch4_p2_story' || this.phase === 'ch4_p2_combat'
                      ? 'CH 4 · PART 2'
                      : this.chapter === 4
                        ? 'CH 4 · 2145 FUTURE'
                        : this.chapter === 3
                          ? 'CH 3 · EARTH DEFENSE'
                          : this.chapter === 2
                            ? 'CH 2 · MARS'
                            : '2011',
      locationLabel,
      health: Math.ceil(this.health),
      maxHealth: this.maxHealth,
      shield: Math.ceil(this.shield),
      maxShield: this.maxShield,
      activeWeapon: this.activeWeapon,
      ammo: {
        rifle: { ...this.ammo.rifle },
        shotgun: { ...this.ammo.shotgun },
        railgun: { ...this.ammo.railgun },
        melee: { ...this.ammo.melee },
      },
      equippedWeaponInfo: (['rifle', 'shotgun', 'railgun', 'melee'] as WeaponId[]).reduce(
        (acc, wId) => {
          const sp = this.getSlotSpec(wId);
          acc[wId] = {
            id: sp.id,
            name: sp.name,
            shortName: sp.shortName,
            accentHex: sp.accentHex,
            magSize: sp.magSize,
            reloadTime: sp.reloadTime,
          };
          return acc;
        },
        {} as Record<WeaponId, EquippedWeaponHudSummary>,
      ),
      reloading: this.reloading,
      reloadProgress: this.reloading ? 1 - this.reloadTimer / this.getSlotSpec(this.activeWeapon).reloadTime : 0,
      wave: this.wave,
      totalWaves: this.totalWaves,
      endlessMode: this.endlessMode,
      enemiesRemaining: this.mpEnabled
        ? this.remoteEnemiesRemaining
        : this.keis.filter((k) => !k.dead).length + this.spawnQueue.length,
      kills: this.kills,
      shotsFired: this.shotsFired,
      shotsHit: this.shotsHit,
      score: this.score,
      bossName: boss
        ? boss.rig.variant === 'alien_mothership'
          ? 'Alien Planet-Cracker Mothership'
          : boss.rig.variant === 'grey_commander'
            ? 'Large Grey Bunker Commander'
            : boss.rig.variant === 'ufo_big'
              ? 'Grey Supreme Flagship UFO'
              : boss.rig.variant === 'ship_mothership'
                ? 'Kei Dreadnought Mothership'
                : this.chapter === 4
                  ? 'Andromeda Glacier Overlord'
                  : '2011 Kei Overlord'
        : null,
      bossHealth: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHealth: boss ? boss.maxHp : 1,
      hitMarkerTimer: this.hitMarkerTimer,
      killMarkerTimer: this.killMarkerTimer,
      crosshairSpread: this.crosshairSpread,
      damageFlash: this.damageFlash,
      healFlash: this.healFlash,
      medkits: this.medkits,
      maxMedkits: this.maxMedkits,
      shieldCells: this.shieldCells,
      maxShieldCells: this.maxShieldCells,
      pointerLocked: this.pointerLocked,
      touchControlsEnabled: this.touchControlsEnabled,
      muted: this.audio.isMuted(),
      bgmEnabled: this.audio.isBgmEnabled(),
      bgmTrackLabel: this.audio.getBgmTrackLabel(),
      voiceEnabled: this.audio.isVoiceEnabled(),
      radioCallout: this.radioCallout,
      waveBanner: this.waveBanner,
      squadLabels: this.computeSquadScreenLabels(),
      shuttleTasks: this.shuttleTasks.map((t) => ({ ...t })),
      nearbyTask: this.nearbyTask ? { ...this.nearbyTask } : null,
      nearbyCrewmate: this.nearbyCrewmate ? { ...this.nearbyCrewmate } : null,
      interactActive: Boolean(this.keys['KeyE'] || this.interactHolding),
      chatMessages: [...this.chatMessages],
      squadStances: { ...this.squadStances },
      fps: this.currentFps,
      screenZoomMode: this.screenZoomMode,
      graphics: { ...this.graphics },
      voiceChat: this.voiceChat.getHudState(),
      shop: {
        coins: this.shop.coins,
        ownedGunIds: [...this.shop.ownedGunIds],
        ownedArmorIds: [...this.shop.ownedArmorIds],
        ownedSkinIds: [...this.shop.ownedSkinIds],
        equippedGuns: { ...this.shop.equippedGuns },
        equippedArmorId: this.shop.equippedArmorId,
        equippedSkinId: this.shop.equippedSkinId,
      },
      multiplayer: {
        enabled: this.mpEnabled,
        connected: this.mpClient.connected,
        reconnecting: this.mpClient.reconnecting,
        roomCode: this.mpClient.roomCode,
        playerId: this.mpClient.playerId,
        playerName: this.mpPlayerName,
        playerSuit: this.mpPlayerSuit,
        isHost: !this.mpEnabled || this.mpRoomState?.hostId === this.mpClient.playerId,
        players: this.mpRoomState?.players || [],
        error: this.mpError,
      },
      duelMode: this.duelMode,
      duelTargetKills: this.duelTargetKills,
      duelWinnerId: this.duelWinnerId,
      duelWinnerName: this.duelWinnerName,
      duelRespawnLeft: this.duelRespawnLeft,
      duelSpawnShieldLeft: this.duelSpawnShieldLeft,
      duelKillFeed: this.duelKillFeed,
      chapterProgress: {
        highestUnlockedChapter: this.chapterProgress.highestUnlockedChapter,
        completedChapters: [...this.chapterProgress.completedChapters],
        unlockedAllByCode: this.chapterProgress.unlockedAllByCode,
      },
    });
  }

  private tick = (): void => {
    if (this.disposed) return;

    const nowMs = performance.now();
    const cap = this.graphics.fpsCap;
    if (!this.isSoftwareGl && cap > 0) {
      const minFrameMs = 1000 / cap;
      if (nowMs - this.lastFrameMs < minFrameMs - 1.5) {
        this.frameId = requestAnimationFrame(this.tick);
        return;
      }
      this.lastFrameMs = nowMs - ((nowMs - this.lastFrameMs) % minFrameMs);
    } else {
      this.lastFrameMs = nowMs;
    }

    const delta = Math.min(0.06, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    this.targetFovOffset = 0;

    this.fpsFrames += 1;
    this.fpsAccum += delta;
    if (this.fpsAccum >= 0.45) {
      this.currentFps = Math.max(1, Math.round(this.fpsFrames / this.fpsAccum));
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    if (this.phase === 'title') {
      this.updateTitleScene(elapsed);
    } else if (this.phase === 'story') {
      this.updateStoryAnimation(delta, elapsed);
    } else if (this.phase === 'shuttle_tasks') {
      this.updateShuttleTasks(delta, elapsed);
    } else if (
      this.phase === 'playing' ||
      this.phase === 'ch2_combat' ||
      this.phase === 'ch3_combat' ||
      this.phase === 'ch4_planet_combat' ||
      this.phase === 'ch4_p2_combat' ||
      this.phase === 'ch5_p3_combat' ||
      this.phase === 'ch6_corridor_combat' ||
      this.phase === 'ch6_lab_combat' ||
      this.phase === 'duel_gun' ||
      this.phase === 'duel_space'
    ) {
      this.updateCombat(delta, elapsed);
    } else if (this.phase === 'rescue') {
      this.updateRescueAnimation(delta, elapsed);
    } else if (this.phase === 'ch2_title') {
      this.updateCh2Title(delta);
    } else if (this.phase === 'ch2_story') {
      this.updateCh2StoryAnimation(delta, elapsed);
    } else if (this.phase === 'ch2_ship_tasks') {
      this.updateCh2ShipTasks(delta, elapsed);
    } else if (this.phase === 'ch2_mars_arrival') {
      this.updateCh2MarsArrival(delta, elapsed);
    } else if (this.phase === 'ch2_base_tasks') {
      this.updateCh2BaseTasks(delta, elapsed);
    } else if (this.phase === 'ch3_story') {
      this.updateCh3StoryAnimation(delta, elapsed);
    } else if (this.phase === 'ch3_return') {
      this.updateCh3ReturnAnimation(delta, elapsed);
    } else if (this.phase === 'ch4_story') {
      this.updateCh4StoryAnimation(delta, elapsed);
    } else if (this.phase === 'ch4_hq_tasks') {
      this.updateCh4HqTasks(delta, elapsed);
    } else if (this.phase === 'ch4_warp_launch') {
      this.updateCh4WarpLaunch(delta, elapsed);
    } else if (this.phase === 'ch4_station_build') {
      this.updateCh4StationBuild(delta, elapsed);
    } else if (this.phase === 'ch4_station_labs') {
      this.updateCh4StationLabs(delta, elapsed);
    } else if (this.phase === 'ch4_p2_story') {
      this.updateCh4Part2StoryAnimation(delta, elapsed);
    } else if (this.phase === 'ch5_easter_egg') {
      this.updateCh5EasterEgg(delta, elapsed);
    } else if (this.phase === 'ch5_p1_story') {
      this.updateCh5Part1Story(delta, elapsed);
    } else if (this.phase === 'ch5_giant_lab') {
      this.updateCh5GiantLab(delta, elapsed);
    } else if (this.phase === 'ch5_spy_launch') {
      this.updateCh5SpyLaunch(delta, elapsed);
    } else if (this.phase === 'ch5_p2_story') {
      this.updateCh5Part2Story(delta, elapsed);
    } else if (this.phase === 'ch5_p2_hq_tasks') {
      this.updateCh5Part2HqTasks(delta, elapsed);
    } else if (this.phase === 'ch5_p2_launch_ending') {
      this.updateCh5Part2Ending(delta, elapsed);
    } else if (this.phase === 'ch5_p3_story') {
      this.updateCh5Part3Story(delta, elapsed);
    } else if (this.phase === 'ch5_p3_laser_ending') {
      this.updateCh5Part3LaserEnding(delta, elapsed);
    } else if (this.phase === 'ch6_story') {
      this.updateCh6Story(delta, elapsed);
    } else if (this.phase === 'ch6_mothership_tasks') {
      this.updateCh6MothershipTasks(delta, elapsed);
    } else if (this.phase === 'ch6_bunker_story') {
      this.updateCh6BunkerStory(delta, elapsed);
    } else if (this.phase === 'ch6_hack_gate') {
      this.updateCh6HackGate(delta, elapsed);
    } else if (this.phase === 'ch6_return_story') {
      this.updateCh6ReturnStory(delta, elapsed);
    } else if (this.phase === 'ch7_p1_story') {
      this.updateCh7Story(delta, elapsed);
    } else if (this.phase === 'ch7_p1_hq_tasks') {
      this.updateCh7HqTasks(delta, elapsed);
    } else if (this.phase === 'ch7_p1_ending') {
      this.updateCh7Ending(delta, elapsed);
    }

    // Smooth dynamic FOV blend (sprint rush, space boost, cutscene warp/impact punches)
    this.dynamicFovOffset = THREE.MathUtils.damp(this.dynamicFovOffset, this.targetFovOffset, 8, delta);
    const desiredFov = this.getDesiredFov(this.camera.aspect);
    if (Math.abs(desiredFov - this.camera.fov) > 0.03) {
      this.camera.fov = desiredFov;
      this.camera.updateProjectionMatrix();
    }

    if (this.isSoftwareGl || !this.graphics.bloom || !this.composer) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }

    this.hudThrottle += delta;
    if (this.hudThrottle >= 0.05) {
      this.hudThrottle = 0;
      this.emitHud();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        const idleDelay = this.phase === 'title' ? 220 : 80;
        this.frameId = window.setTimeout(cb, idleDelay);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  // Event Listeners
  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = this.getDesiredFov(aspect);
    this.camera.updateProjectionMatrix();
    const pr = this.getTargetPixelRatio();
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.composer?.setPixelRatio(pr);
    this.composer?.setSize(w, h);
    this.bloomPass?.resolution.set(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
  };

  private onPreventGestureZoom = (e: Event): void => {
    e.preventDefault();
  };

  private onTouchMoveGuard = (e: TouchEvent): void => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') {
      return;
    }
    this.keys[e.code] = true;
    if (e.code === 'KeyV' && !e.repeat && this.mpEnabled && this.mpRoomState) {
      this.voiceChat.setPttActive(true);
    }
    if (this.isCombatPhase()) {
      if (e.code === 'Digit1') this.switchWeapon('rifle');
      if (e.code === 'Digit2') this.switchWeapon('shotgun');
      if (e.code === 'Digit3') this.switchWeapon('railgun');
      if ((e.code === 'Digit0' || (e.code === 'KeyX' && !this.isSpaceCombatPhase())) && !e.repeat) {
        this.switchWeapon('melee');
      }
      if (e.code === 'KeyY' && !e.repeat) this.inspectWeapon();
      if ((e.code === 'Digit4' || e.code === 'KeyH') && !e.repeat) this.useHealingItem('medkit');
      if ((e.code === 'Digit5' || e.code === 'KeyG') && !e.repeat) this.useHealingItem('shield_cell');
      if (e.code === 'KeyR') this.triggerReload();
      if (e.code === 'KeyE' && !e.repeat && this.phase === 'ch4_planet_combat' && this.ch4NearbySample) {
        this.collectAndromedaSample(this.ch4NearbySample.id);
      }
      if (e.code === 'KeyC' && !e.repeat && this.nearbyCrewmate) {
        this.interactWithNearbyCrewmate();
      }
    } else if (this.phase === 'ch6_hack_gate') {
      if (e.code === 'Escape' && this.ch6Hack.modalOpen) {
        this.closeCh6HackModal();
      }
      if (e.code === 'KeyE' && !e.repeat && !this.ch6Hack.modalOpen) {
        this.interactWithCh6Hack();
      }
      if (e.code === 'KeyC' && !e.repeat && !this.ch6Hack.modalOpen && this.nearbyCrewmate) {
        this.interactWithNearbyCrewmate();
      }
    } else if (this.isTaskPhase()) {
      if (e.code === 'KeyE' && !e.repeat && this.nearbyTask && !this.nearbyTask.completed) {
        this.performShuttleTaskWork(this.nearbyTask.id, 18);
      }
      if (e.code === 'KeyC' && !e.repeat && this.nearbyCrewmate) {
        this.interactWithNearbyCrewmate();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys[e.code] = false;
    if (e.code === 'KeyV' && this.mpEnabled) {
      this.voiceChat.setPttActive(false);
    }
  };

  private onWindowBlur = (): void => {
    this.keys = {};
    this.mouseDown = false;
    this.draggingLook = false;
    if (this.mpEnabled) {
      this.voiceChat.setPttActive(false);
    }
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private onMouseDown = (e: MouseEvent): void => {
    const inStarshipSeat =
      (this.phase === 'rescue' && (this.rescueAct === 'starship_cabin' || (this.rescueAct === 'earth_return' && this.storyTime < 24.3))) ||
      (this.phase === 'ch4_story' && this.ch4StoryAct === 'ch4_flying_car');
    if (this.ch6Hack.modalOpen) return;
    if (!this.isCombatPhase() && !this.isTaskPhase() && this.phase !== 'ch6_hack_gate' && !inStarshipSeat) return;
    if (e.target !== this.renderer.domElement) return;
    this.audio.unlock();
    if (!this.pointerLocked && !inStarshipSeat) {
      this.requestPointerLock();
    }
    if (e.button === 0) {
      this.mouseDown = true;
      this.draggingLook = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      if (this.isCombatPhase()) {
        this.firePlayerWeapon();
      } else if (this.isTaskPhase() && this.nearbyTask && !this.nearbyTask.completed) {
        this.performShuttleTaskWork(this.nearbyTask.id, 20);
      }
    }
  };

  private onMouseUp = (): void => {
    this.mouseDown = false;
    this.draggingLook = false;
  };

  private onMouseMove = (e: MouseEvent): void => {
    const inFlyingCar = this.phase === 'ch4_story' && this.ch4StoryAct === 'ch4_flying_car';
    const inStarshipSeat =
      this.phase === 'rescue' && (this.rescueAct === 'starship_cabin' || (this.rescueAct === 'earth_return' && this.storyTime < 24.3));
    if (inStarshipSeat || inFlyingCar) {
      if (this.draggingLook) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        if (inFlyingCar) {
          this.carSeatYaw = THREE.MathUtils.clamp(this.carSeatYaw - dx * 0.004, -0.95, 0.95);
          this.carSeatPitch = THREE.MathUtils.clamp(this.carSeatPitch - dy * 0.004, -0.42, 0.42);
        } else {
          this.rescueSeatYaw = THREE.MathUtils.clamp(this.rescueSeatYaw - dx * 0.004, -0.78, 0.78);
          this.rescueSeatPitch = THREE.MathUtils.clamp(this.rescueSeatPitch - dy * 0.004, -0.38, 0.38);
        }
      }
      return;
    }
    if (this.ch6Hack.modalOpen) return;
    if (!this.isCombatPhase() && !this.isTaskPhase() && this.phase !== 'ch6_hack_gate') return;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * 0.0022;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.35, 1.35);
      this.rawLookDx = THREE.MathUtils.clamp(this.rawLookDx + e.movementX * 0.48, -42, 42);
      this.rawLookDy = THREE.MathUtils.clamp(this.rawLookDy + e.movementY * 0.48, -42, 42);
    } else if (this.draggingLook) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw -= dx * 0.004;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.004, -1.35, 1.35);
      this.rawLookDx = THREE.MathUtils.clamp(this.rawLookDx + dx * 0.72, -42, 42);
      this.rawLookDy = THREE.MathUtils.clamp(this.rawLookDy + dy * 0.72, -42, 42);
    }
  };

  private onWebGLContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  };

  private onWebGLContextRestored = (): void => {
    this.tick();
  };

  private onUnlockAudioGesture = (): void => {
    this.audio.unlock();
    this.syncBgmTrack(
      Boolean(
        this.keis.find(
          (k) =>
            !k.dead &&
            (k.rig.variant === 'overlord' ||
              k.rig.variant === 'grey_commander' ||
              k.rig.variant === 'ship_mothership' ||
              k.rig.variant === 'alien_mothership' ||
              (k.rig.variant === 'ufo_big' && this.phase === 'ch4_p2_combat')),
        ),
      ),
    );
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onResize);
    window.visualViewport?.addEventListener('resize', this.onResize);
    document.addEventListener('gesturestart', this.onPreventGestureZoom, { passive: false });
    document.addEventListener('gesturechange', this.onPreventGestureZoom, { passive: false });
    document.addEventListener('gestureend', this.onPreventGestureZoom, { passive: false });
    window.addEventListener('touchmove', this.onTouchMoveGuard, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('pointerdown', this.onUnlockAudioGesture, { once: true, capture: true });
    window.addEventListener('keydown', this.onUnlockAudioGesture, { once: true, capture: true });
    this.renderer.domElement.addEventListener('webglcontextlost', this.onWebGLContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onWebGLContextRestored);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    for (const tid of this.replyTimeouts) clearTimeout(tid);
    this.replyTimeouts = [];

    this.voiceChat.dispose();
    this.mpClient.dispose();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    window.visualViewport?.removeEventListener('resize', this.onResize);
    document.removeEventListener('gesturestart', this.onPreventGestureZoom);
    document.removeEventListener('gesturechange', this.onPreventGestureZoom);
    document.removeEventListener('gestureend', this.onPreventGestureZoom);
    window.removeEventListener('touchmove', this.onTouchMoveGuard);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('pointerdown', this.onUnlockAudioGesture, { capture: true });
    window.removeEventListener('keydown', this.onUnlockAudioGesture, { capture: true });
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onWebGLContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onWebGLContextRestored);

    this.audio.dispose();
    this.textures.dispose();
    this.sharedTracerGeo.dispose();
    this.sharedParticleGeo.dispose();
    this.sharedOrbGeo.dispose();
    this.sharedExhaustGeo.dispose();
    this.sharedRiftGeo.dispose();
    this.sharedWaveRingGeo.dispose();
    this.sharedFireballGeo.dispose();
    this.orbMaterials.forEach((m) => m.dispose());
    this.orbMaterials.clear();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
