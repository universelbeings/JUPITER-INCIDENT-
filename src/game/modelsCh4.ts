import * as THREE from 'three';
import type { GameTextures } from './textures';
import { andromedaGroundHeightAt } from './terrain';
import {
  INITIAL_CH4_HQ_TASKS,
  INITIAL_CH4_STATION_BUILD_TASKS,
  INITIAL_CH4_STATION_LAB_TASKS,
  type AndromedaSampleSpec,
  type ShuttleTaskId,
} from './types';
import { createAtmosphereHalo, type CabinStationRig, type KeiActorRig } from './models';

export interface Ch4TrafficCar {
  mesh: THREE.Group;
  laneX: number;
  y: number;
  z: number;
  speed: number;
  dir: number;
}

export interface Ch4CitySceneRig {
  group: THREE.Group;
  flyingTraffic: Ch4TrafficCar[];
  spaceHqTower: THREE.Group;
  hqPadBeacon: THREE.Mesh;
  shipOnPad: Ch4WarpShipRig;
}

export interface Ch4FlyingCarExteriorRig {
  group: THREE.Group;
  thrusters: THREE.Mesh[];
  hoverRings: THREE.Mesh[];
}

export interface Ch4FlyingCarInteriorRig {
  group: THREE.Group;
  consoleScreen: THREE.Mesh;
  dashRing: THREE.Mesh;
  coPilotSeatPos: THREE.Vector3;
  passengerSeatPositions: THREE.Vector3[];
}

export interface Ch4WarpShipRig {
  group: THREE.Group;
  warpRingFront: THREE.Mesh;
  warpRingAft: THREE.Mesh;
  coreMesh: THREE.Mesh;
  plumes: THREE.Mesh[];
  thrusterLight: THREE.PointLight;
}

export interface Ch4HqHangarRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  warpRingA: THREE.Mesh;
  warpRingB: THREE.Mesh;
  warpCoreMesh: THREE.Mesh;
  skylineShips: THREE.Mesh[];
}

export interface Ch4WarpTunnelRig {
  group: THREE.Group;
  streaksMesh: THREE.InstancedMesh;
  apertureRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  corePulse: THREE.Mesh;
  streakSeeds: Array<{ x: number; y: number; z: number; speed: number; len: number }>;
}

export interface AndromedaSampleNodeRig {
  id: number;
  group: THREE.Group;
  crystal: THREE.Mesh;
  beacon: THREE.Mesh;
  ring: THREE.Mesh;
}

export interface Ch4AndromedaSurfaceRig {
  group: THREE.Group;
  galaxyDisc: THREE.Mesh;
  shipLandmark: Ch4WarpShipRig;
  geyserVents: THREE.Vector3[];
  auroraRibbons: THREE.Mesh[];
}

export interface GreyAlienRig {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  telepathyNode: THREE.Mesh;
}

export interface Ch5InvasionTeaserRig {
  group: THREE.Group;
  earthMesh: THREE.Mesh;
  armadaGroup: THREE.Group;
  dreadnoughts: THREE.Group[];
  ufoSwarm: THREE.InstancedMesh;
  ufoCanopies: THREE.InstancedMesh;
  ufoSeeds: Array<{ x: number; y: number; z: number; phase: number; speed: number; scale: number }>;
  portalRings: THREE.Mesh[];
  warpBeams: THREE.Mesh[];
}

export type Ch4StationModuleId =
  | 'ch4_mod_hub'
  | 'ch4_mod_solar_a'
  | 'ch4_mod_solar_b'
  | 'ch4_mod_hab_ring'
  | 'ch4_mod_lab'
  | 'ch4_mod_comms';

export interface Ch4StationModuleSpec {
  obj: THREE.Group;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  startRot: THREE.Euler;
  targetRot: THREE.Euler;
}

export interface Ch4StationBuildRig {
  group: THREE.Group;
  stationRoot: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  modules: Record<Ch4StationModuleId, Ch4StationModuleSpec>;
  planetBelow: THREE.Mesh;
}

export interface Ch4StationLabRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  holoHelix: THREE.Group;
  planetBelow: THREE.Mesh;
  ambushGroup: THREE.Group;
  alertLight: THREE.PointLight;
  greysSquad: GreyAlienRig[];
  exteriorUfos: THREE.Group[];
}

function createCh4StationPedestal(
  id: ShuttleTaskId,
  pos: [number, number, number],
  accentHex: number,
  isSoftwareGl: boolean,
): CabinStationRig {
  const stGroup = new THREE.Group();
  stGroup.position.set(pos[0], 0, pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.78 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.65 });
  const statusMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });

  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 8, 28), statusMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = 0.05;
  stGroup.add(holoRing);

  const beaconLight = new THREE.PointLight(accentHex, 1.35, 7.5);
  beaconLight.position.set(0, 1.9, 0);
  stGroup.add(beaconLight);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.88, 12), darkMat);
  base.position.y = 0.44;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.14, 12), titaniumMat);
  collar.position.y = 0.92;
  stGroup.add(base, collar);

  const animParts: THREE.Object3D[] = [];

  if (id.startsWith('ch4_warp_')) {
    const holo = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.05, 8, 22),
      statusMat,
    );
    holo.position.y = 1.48;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), statusMat);
    core.position.y = 1.48;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.46, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: isSoftwareGl ? 0.55 : 0.72,
      }),
    );
    screen.position.set(0, 1.18, -0.34);
    screen.rotation.x = -0.38;
    stGroup.add(holo, core, screen);
    animParts.push(holo, core);
  } else if (id.startsWith('ch4_mod_')) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.58, 0.45), titaniumMat);
    pylon.position.y = 1.24;
    const dish = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.032, 8, 20), statusMat);
    dish.rotation.x = Math.PI / 3;
    dish.position.y = 1.68;
    const miniMod = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.62), statusMat);
    miniMod.position.y = 1.68;
    stGroup.add(pylon, dish, miniMod);
    animParts.push(dish, miniMod);
  } else {
    // Sample Experiment Lab Console
    const glassChamber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.85, 14),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: isSoftwareGl ? 0.35 : 0.48,
        roughness: 0.08,
      }),
    );
    glassChamber.position.y = 1.42;
    const specimen = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), statusMat);
    specimen.position.y = 1.42;
    const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 8, 22), statusMat);
    scanRing.rotation.x = Math.PI / 2;
    scanRing.position.y = 1.42;
    stGroup.add(glassChamber, specimen, scanRing);
    animParts.push(specimen, scanRing);
  }

  return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
}

export function createWarpStarshipModel(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4WarpShipRig {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.78,
  });
  const darkAlloy = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.85 });
  const warpGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.6,
    roughness: 0.15,
  });
  const violetMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  // Main sleek forward-pointing hull (+Z is up/forward before rotation; build upright along +Y)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 11.5, 16), hullMat);
  fuselage.position.y = 6.2;
  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.6, 16), hullMat);
  noseCone.position.y = 13.75;
  const bridgeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: isSoftwareGl ? 0 : 1.0,
    }),
  );
  bridgeGlass.scale.set(0.95, 1.4, 0.55);
  bridgeGlass.position.set(0, 10.6, 0.85);

  // Delta aero-strakes
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.22), darkAlloy);
    wing.position.set(side * 2.1, 4.0, 0);
    wing.rotation.z = side * -0.28;
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 5.2, 12), hullMat);
    nacelle.position.set(side * 2.8, 4.4, 0);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), violetMat);
    tip.position.set(side * 2.8, 7.05, 0);
    group.add(wing, nacelle, tip);
  }

  // Twin Alcubierre Warp Drive Rings
  const warpRingFront = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.22, 12, 36), warpGlowMat);
  warpRingFront.rotation.x = Math.PI / 2;
  warpRingFront.position.y = 6.4;

  const warpRingAft = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.25, 12, 36), violetMat);
  warpRingAft.rotation.x = Math.PI / 2;
  warpRingAft.position.y = 3.2;

  const coreMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 2.2, 16), warpGlowMat);
  coreMesh.position.y = 4.8;

  // Antimatter thruster bell + plumes
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.85, 1.5, 16), darkAlloy);
  bell.position.y = 0.75;

  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const plumes: THREE.Mesh[] = [];
  for (const [px, pz, r] of [
    [0, 0, 1.15],
    [-2.8, 0, 0.36],
    [2.8, 0, 0.36],
  ]) {
    const p = new THREE.Mesh(new THREE.ConeGeometry(r, 6.8, 12), plumeMat);
    p.rotation.x = Math.PI;
    p.position.set(px, -3.4, pz);
    p.visible = false;
    group.add(p);
    plumes.push(p);
  }

  const thrusterLight = new THREE.PointLight(0x38bdf8, 0, 48);
  thrusterLight.position.set(0, -1.8, 0);

  group.add(fuselage, noseCone, bridgeGlass, warpRingFront, warpRingAft, coreMesh, bell, thrusterLight);
  return { group, warpRingFront, warpRingAft, coreMesh, plumes, thrusterLight };
}

export function createFuturisticCityScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4CitySceneRig {
  const group = new THREE.Group();

  // Futuristic Earth ground & glowing mag-lev city grid
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 520),
    new THREE.MeshStandardMaterial({
      map: textures.futureCityMap,
      roughness: 0.75,
      metalness: 0.25,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  group.add(ground);

  // Central illuminated avenue & hologram arches leading to Space HQ
  const boulevardMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.7,
  });
  const avenue = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 280), boulevardMat);
  avenue.position.set(0, 0.15, -20);
  group.add(avenue);

  const laneGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
  });
  for (const lx of [-10, 0, 10]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 270), laneGlowMat);
    strip.position.set(lx, 0.2, -20);
    group.add(strip);
  }

  for (let i = 0; i < 6; i++) {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(15, 0.35, 8, 28, Math.PI),
      i % 2 === 0 ? laneGlowMat : new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.2 }),
    );
    arch.position.set(0, 2, 65 - i * 32);
    group.add(arch);
  }

  // Instanced futuristic neon skyscrapers flanking both sides of the metropolis
  const towerCount = 68;
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const towerMat = new THREE.MeshStandardMaterial({
    map: textures.futureCityMap,
    color: 0x1e293b,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.75,
  });
  const towers = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);

  const trimGeo = new THREE.BoxGeometry(1.04, 0.08, 1.04);
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
  });
  const towerTrims = new THREE.InstancedMesh(trimGeo, trimMat, towerCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < towerCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const col = Math.floor(i / 2);
    const rowDepth = (col % 3) * 19;
    const x = side * (24 + rowDepth + ((i * 7) % 9));
    const z = 95 - Math.floor(col / 3) * 21;
    const w = 9 + (i % 4) * 2.5;
    const h = 34 + ((i * 19) % 72);

    dummy.position.set(x, h / 2, z);
    dummy.scale.set(w, h, w);
    dummy.updateMatrix();
    towers.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, h * 0.86, z);
    dummy.scale.set(w * 1.02, 1.35, w * 1.02);
    dummy.updateMatrix();
    towerTrims.setMatrixAt(i, dummy.matrix);
  }
  towers.instanceMatrix.needsUpdate = true;
  towerTrims.instanceMatrix.needsUpdate = true;
  group.add(towers, towerTrims);

  // Space Headquarters Spire + Orbital Skyport Pad at z = -125
  const spaceHqTower = new THREE.Group();
  spaceHqTower.position.set(0, 0, -125);
  const hqAlloyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.75 });
  const hqGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.55,
    roughness: 0.1,
    metalness: 0.35,
    clearcoat: isSoftwareGl ? 0 : 0.9,
  });

  const hqBase = new THREE.Mesh(new THREE.CylinderGeometry(24, 32, 16, 8), hqAlloyMat);
  hqBase.position.y = 8;
  const hqCore = new THREE.Mesh(new THREE.CylinderGeometry(16, 22, 22, 8), hqGlassMat);
  hqCore.position.y = 26;
  const hqRing = new THREE.Mesh(new THREE.TorusGeometry(20, 0.9, 10, 32), laneGlowMat);
  hqRing.rotation.x = Math.PI / 2;
  hqRing.position.y = 32;
  const hqPad = new THREE.Mesh(new THREE.CylinderGeometry(18, 19, 2.2, 16), boulevardMat);
  hqPad.position.y = 37;
  const hqPadBeacon = new THREE.Mesh(new THREE.TorusGeometry(14, 0.45, 8, 32), laneGlowMat);
  hqPadBeacon.rotation.x = Math.PI / 2;
  hqPadBeacon.position.y = 38.3;

  // Flanking Hangar Gantry Arms
  for (const s of [-1, 1]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.5, 48, 8), hqAlloyMat);
    pylon.position.set(s * 22, 24, 0);
    pylon.rotation.z = s * 0.12;
    spaceHqTower.add(pylon);
  }
  spaceHqTower.add(hqBase, hqCore, hqRing, hqPad, hqPadBeacon);

  const shipOnPad = createWarpStarshipModel(textures, isSoftwareGl);
  shipOnPad.group.position.set(0, 38.2, 0);
  shipOnPad.group.scale.setScalar(1.05);
  spaceHqTower.add(shipOnPad.group);
  group.add(spaceHqTower);

  // Ambient city hover-traffic cars
  const flyingTraffic: Ch4TrafficCar[] = [];
  const carHullMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.7 });
  const cyanTail = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const amberTail = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  for (let i = 0; i < 18; i++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 3.8), carHullMat);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.2), i % 2 === 0 ? cyanTail : amberTail);
    tail.position.z = 1.95;
    car.add(body, tail);
    const laneX = (i % 2 === 0 ? -1 : 1) * (5 + (i % 4) * 4.5);
    const y = 12 + (i % 5) * 6.5;
    const z = -95 + (i / 18) * 180;
    const dir = i % 2 === 0 ? -1 : 1;
    if (dir > 0) car.rotation.y = Math.PI;
    car.position.set(laneX, y, z);
    group.add(car);
    flyingTraffic.push({ mesh: car, laneX, y, z, speed: 22 + (i % 5) * 5, dir });
  }

  return { group, flyingTraffic, spaceHqTower, hqPadBeacon, shipOnPad };
}

export function createFlyingCarExterior(isSoftwareGl: boolean): Ch4FlyingCarExteriorRig {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.4,
    roughness: 0.08,
    clearcoat: isSoftwareGl ? 0 : 1,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.8), bodyMat);
  chassis.position.y = 0.48;
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), glassMat);
  canopy.scale.set(0.88, 0.56, 1.45);
  canopy.position.set(0, 0.92, -0.15);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.55), trimMat);
  spoiler.position.set(0, 1.05, 2.05);

  const thrusters: THREE.Mesh[] = [];
  for (const sx of [-0.72, 0.72]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.2, 12), trimMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(sx, 0.46, 2.15);
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.8, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }),
    );
    plume.rotation.x = Math.PI / 2;
    plume.position.set(sx, 0.46, 3.25);
    group.add(pod, plume);
    thrusters.push(plume);
  }

  const hoverRings: THREE.Mesh[] = [];
  for (const [hx, hz] of [
    [-0.9, -1.5],
    [0.9, -1.5],
    [-0.9, 1.4],
    [0.9, 1.4],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 18), glowMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(hx, 0.1, hz);
    group.add(ring);
    hoverRings.push(ring);
  }

  group.add(chassis, canopy, spoiler);
  return { group, thrusters, hoverRings };
}

export function createFlyingCarInterior(isSoftwareGl: boolean): Ch4FlyingCarInteriorRig {
  const group = new THREE.Group();

  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 0.18,
    roughness: 0.05,
  });
  const cyanScreenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
  });

  // Floor & Dashboard
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 3.6), cabinMat);
  floor.position.set(0, 0.07, 0);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 0.82), cabinMat);
  dash.position.set(0, 0.68, -1.32);

  // Curved Panoramic Windshield Glass & Side Pillars
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), glassMat);
  windshield.position.set(0, 1.45, -1.48);
  windshield.rotation.x = 0.42;

  for (const sx of [-1.18, 1.18]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.45, 0.14), trimMat);
    pillar.position.set(sx, 1.35, -1.35);
    pillar.rotation.x = 0.42;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 3.2), cabinMat);
    door.position.set(sx, 0.55, 0);
    const sideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 2.8), cyanScreenMat);
    sideStrip.position.set(sx * 0.94, 0.95, 0);
    group.add(pillar, door, sideStrip);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 2.5), cabinMat);
  roof.position.set(0, 1.98, 0.25);

  // Steering Yoke (left driver seat x = -0.52)
  const yokeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 10), trimMat);
  yokeStem.rotation.x = Math.PI / 3;
  yokeStem.position.set(-0.52, 0.96, -0.95);
  const yokeGrip = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 8, 18), cyanScreenMat);
  yokeGrip.position.set(-0.52, 1.05, -0.82);

  // Central Floating Nav Screen & HUD Holo Ring
  const consoleScreen = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.04), cyanScreenMat);
  consoleScreen.position.set(0, 1.12, -1.16);
  consoleScreen.rotation.x = -0.25;
  const dashRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 22), cyanScreenMat);
  dashRing.position.set(-0.52, 1.24, -1.24);

  const cabinLight = new THREE.PointLight(0x38bdf8, 1.4, 8);
  cabinLight.position.set(0, 1.75, -0.2);

  group.add(floor, dash, windshield, roof, yokeStem, yokeGrip, consoleScreen, dashRing, cabinLight);

  const coPilotSeatPos = new THREE.Vector3(0.55, 0.2, -0.15);
  const passengerSeatPositions = [
    new THREE.Vector3(-0.55, 0.2, 0.95),
    new THREE.Vector3(0.55, 0.2, 0.95),
  ];

  return { group, consoleScreen, dashRing, coPilotSeatPos, passengerSeatPositions };
}

export function createSpaceHqHangarInterior(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4HqHangarRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xdbeafe,
    roughness: 0.28,
    metalness: 0.52,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
  });

  // Circular Space HQ Assembly Deck (radius 9m)
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.2, 0.3, 32), floorMat);
  deck.position.y = -0.15;
  group.add(deck);

  // Outer perimeter ring + 8 structural arches opening onto the 2145 city panorama
  const baseWall = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.2, 1.15, 32, 1, true), wallMat);
  baseWall.material.side = THREE.DoubleSide;
  baseWall.position.y = 0.55;
  group.add(baseWall);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 0.55), trimMat);
    rib.position.set(Math.cos(angle) * 9.0, 3.6, Math.sin(angle) * 9.0);
    rib.rotation.y = -angle;
    group.add(rib);
  }
  const crown = new THREE.Mesh(new THREE.TorusGeometry(9.0, 0.35, 10, 36), trimMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 7.0;
  group.add(crown);

  // Central Warp Drive Assembly Cradle & Spinning Alcubierre Rings
  const cradlePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.1, 0.55, 20), wallMat);
  cradlePedestal.position.y = 0.28;
  const warpCoreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 3.6, 16),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.2,
      roughness: 0.15,
    }),
  );
  warpCoreMesh.position.y = 2.6;

  const warpRingA = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.12, 10, 32), cyanMat);
  warpRingA.position.y = 2.6;
  const warpRingB = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.1, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 1.1 }),
  );
  warpRingB.position.y = 2.6;
  warpRingB.rotation.y = Math.PI / 2;
  group.add(cradlePedestal, warpCoreMesh, warpRingA, warpRingB);

  // Exterior futuristic city skyline ring + moving sky traffic seen through HQ panoramic windows
  const extTowerMat = new THREE.MeshStandardMaterial({
    map: textures.futureCityMap,
    color: 0x1e293b,
    emissive: 0x0284c7,
    emissiveIntensity: 0.38,
  });
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const d = 28 + (i % 3) * 10;
    const h = 24 + (i % 5) * 9;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(5.5, h, 5.5), extTowerMat);
    bldg.position.set(Math.cos(a) * d, h * 0.5 - 14, Math.sin(a) * d);
    group.add(bldg);
  }

  const skylineShips: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const orb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.8), cyanMat);
    const a = (i / 6) * Math.PI * 2;
    orb.position.set(Math.cos(a) * 18, 2.2 + (i % 3) * 1.4, Math.sin(a) * 18);
    group.add(orb);
    skylineShips.push(orb);
  }

  const ambLight = new THREE.PointLight(0xe0f2fe, 1.85, 24);
  ambLight.position.set(0, 6.2, 0);
  const coreLight = new THREE.PointLight(0x38bdf8, 1.75, 16);
  coreLight.position.set(0, 3.0, 0);
  group.add(ambLight, coreLight);

  // 6 Interactive Warp Drive Build Stations
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  const colors = [0x38bdf8, 0xc084fc, 0x22d3ee, 0xfbbf24, 0x34d399, 0xf97316];
  INITIAL_CH4_HQ_TASKS.forEach((task, idx) => {
    const rig = createCh4StationPedestal(task.id, task.position, colors[idx % colors.length], isSoftwareGl);
    group.add(rig.group);
    stations[task.id] = rig;
  });

  return { group, stations, warpRingA, warpRingB, warpCoreMesh, skylineShips };
}

export function createWarpTunnelRig(): Ch4WarpTunnelRig {
  const group = new THREE.Group();

  const streakCount = 150;
  const streakGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 6);
  streakGeo.rotateX(Math.PI / 2);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const streaksMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);

  const streakSeeds: Array<{ x: number; y: number; z: number; speed: number; len: number }> = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < streakCount; i++) {
    const angle = (i / streakCount) * Math.PI * 2 * 5 + (i % 7) * 0.25;
    const radius = 5.5 + (i % 11) * 1.45;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const z = -90 + (i / streakCount) * 140;
    const len = 8 + (i % 6) * 4;
    const speed = 95 + (i % 5) * 28;
    streakSeeds.push({ x, y, z, speed, len });

    dummy.position.set(x, y, z);
    dummy.scale.set(1, 1, len);
    dummy.updateMatrix();
    streaksMesh.setMatrixAt(i, dummy.matrix);
  }
  streaksMesh.instanceMatrix.needsUpdate = true;

  const apertureRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.38, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 }),
  );
  apertureRing.position.set(0, 0, -32);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(10.5, 0.35, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.78 }),
  );
  outerRing.position.set(0, 0, -52);

  const corePulse = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 20, 16),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  corePulse.position.set(0, 0, -65);

  group.add(streaksMesh, apertureRing, outerRing, corePulse);
  return { group, streaksMesh, apertureRing, outerRing, corePulse, streakSeeds };
}

export function createAndromedaSampleNode(spec: AndromedaSampleSpec): AndromedaSampleNodeRig {
  const group = new THREE.Group();
  const y = andromedaGroundHeightAt(spec.position[0], spec.position[2]);
  group.position.set(spec.position[0], y, spec.position[2]);

  const accentHex = parseInt(spec.accent.replace('#', ''), 16);
  const mat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.68, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.7 }),
  );
  ped.position.y = 0.18;

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mat);
  crystal.position.y = 1.05;

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 8, 24), mat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.38;

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.22, 11, 8),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  beacon.position.y = 5.5;

  const light = new THREE.PointLight(accentHex, 1.35, 9);
  light.position.set(0, 1.6, 0);

  group.add(ped, crystal, ring, beacon, light);
  return { id: spec.id, group, crystal, beacon, ring };
}

export function createAndromedaSurfaceScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4AndromedaSurfaceRig {
  const group = new THREE.Group();

  // Expanded Andromeda Ice & Emerald Greenery Terrain (240m x 240m)
  const segs = isSoftwareGl ? 76 : 124;
  const geo = new THREE.PlaneGeometry(240, 240, segs, segs);
  geo.rotateX(-Math.PI / 2);
  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, andromedaGroundHeightAt(x, z));
    uvAttr.setXY(i, uvAttr.getX(i) * 1.45, uvAttr.getY(i) * 1.45);
  }
  geo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: textures.andromedaMap,
      normalMap: textures.andromedaNormal,
      roughness: 0.66,
      metalness: 0.1,
    }),
  );
  terrain.receiveShadow = true;
  group.add(terrain);

  // Landed Warp Starship at landing pad (0, y, -16)
  const shipLandmark = createWarpStarshipModel(textures, isSoftwareGl);
  const shipY = andromedaGroundHeightAt(0, -16);
  shipLandmark.group.position.set(0, shipY, -16);
  shipLandmark.group.scale.setScalar(0.88);
  group.add(shipLandmark.group);

  // 3 Frozen Cryo-Lakes nested inside carved glacier basins
  const lakeDefs = [
    { x: -34, z: -30, r: 12.2 },
    { x: 38, z: -26, r: 11.4 },
    { x: -14, z: 48, r: 13.0 },
  ];
  const lakeMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.72,
    transparent: true,
    opacity: 0.86,
  });
  const lakeRimMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.32,
    metalness: 0.2,
  });
  lakeDefs.forEach((lake) => {
    const centerY = andromedaGroundHeightAt(lake.x, lake.z);
    const iceSheet = new THREE.Mesh(new THREE.CircleGeometry(lake.r, 28), lakeMat);
    iceSheet.rotation.x = -Math.PI / 2;
    iceSheet.position.set(lake.x, centerY + 0.68, lake.z);
    iceSheet.receiveShadow = true;
    const frostRing = new THREE.Mesh(new THREE.RingGeometry(lake.r * 0.9, lake.r * 1.08, 28), lakeRimMat);
    frostRing.rotation.x = -Math.PI / 2;
    frostRing.position.set(lake.x, centerY + 0.71, lake.z);
    group.add(iceSheet, frostRing);
  });

  // 6 Cryo-Geyser Thermal Vents (emit dynamic cold vapor clouds in engine.ts)
  const geyserSpots: Array<[number, number]> = [
    [-22, 6],
    [28, 12],
    [-44, 18],
    [46, -2],
    [-16, -38],
    [18, 44],
  ];
  const ventRockMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.2 });
  const ventCoreMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.35,
  });
  const geyserVents: THREE.Vector3[] = [];
  geyserSpots.forEach(([vx, vz]) => {
    const vy = andromedaGroundHeightAt(vx, vz);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.45, 0.95, 10, 1, true), ventRockMat);
    cone.material.side = THREE.DoubleSide;
    cone.position.set(vx, vy + 0.42, vz);
    const glowPool = new THREE.Mesh(new THREE.CircleGeometry(0.52, 10), ventCoreMat);
    glowPool.rotation.x = -Math.PI / 2;
    glowPool.position.set(vx, vy + 0.28, vz);
    group.add(cone, glowPool);
    geyserVents.push(new THREE.Vector3(vx, vy + 0.6, vz));
  });

  // 4 Ancient Crystalline Monolith Ruins framing the valley
  const ruinMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 });
  const runeGlowMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.5,
  });
  const ruinCoords: Array<[number, number, number]> = [
    [-40, 32, 0.4],
    [42, 30, -0.5],
    [-58, -14, 1.1],
    [54, -14, -1.0],
  ];
  ruinCoords.forEach(([rx, rz, rot]) => {
    const ry = andromedaGroundHeightAt(rx, rz);
    const ruinGrp = new THREE.Group();
    ruinGrp.position.set(rx, ry, rz);
    ruinGrp.rotation.y = rot;
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.4, 1.1), ruinMat);
      pillar.position.set(side * 2.1, 3.0, 0);
      pillar.rotation.z = side * 0.06;
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.18), runeGlowMat);
      band.position.set(side * 2.1, 4.1, 0);
      ruinGrp.add(pillar, band);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.9, 1.25), ruinMat);
    lintel.position.set(0, 6.2, 0);
    const portalCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), runeGlowMat);
    portalCrystal.position.set(0, 4.4, 0);
    ruinGrp.add(lintel, portalCrystal);
    group.add(ruinGrp);
  });

  // Instanced Glacial Ice Spires across ridges & outer peaks (58 spires)
  const iceCount = 58;
  const iceMesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.5, 6.8, 6),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      roughness: 0.16,
      metalness: 0.28,
    }),
    iceCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < iceCount; i++) {
    const a = (i / iceCount) * Math.PI * 2 + 0.13;
    const r = 26 + (i % 7) * 11.5;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = andromedaGroundHeightAt(x, z);
    const sc = 0.8 + (i % 4) * 0.48;
    dummy.position.set(x, y + 2.6 * sc, z);
    dummy.rotation.set((i % 3) * 0.14 - 0.14, i * 0.7, (i % 2) * 0.12 - 0.06);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    iceMesh.setMatrixAt(i, dummy.matrix);
  }
  iceMesh.instanceMatrix.needsUpdate = true;
  iceMesh.computeBoundingSphere();
  group.add(iceMesh);

  // Instanced Multi-Tier Lush Emerald Exo-Trees (84 trees)
  const treeCount = 84;
  const trunkMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.3, 2.4, 7),
    new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 }),
    treeCount,
  );
  const canopyMesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.55, 3.4, 8),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x047857,
      emissiveIntensity: 0.34,
      roughness: 0.65,
    }),
    treeCount,
  );
  const upperCanopyMesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.05, 2.5, 8),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.42,
      roughness: 0.55,
    }),
    treeCount,
  );
  for (let i = 0; i < treeCount; i++) {
    const a = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.19;
    const r = 20 + (i % 8) * 8.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const inLake = lakeDefs.some((l) => Math.hypot(x - l.x, z - l.z) < l.r + 1.5);
    if (Math.hypot(x, z + 16) < 12 || inLake) {
      dummy.scale.setScalar(0.01);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);
      canopyMesh.setMatrixAt(i, dummy.matrix);
      upperCanopyMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }
    const y = andromedaGroundHeightAt(x, z);
    const sc = 0.78 + (i % 5) * 0.24;
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.position.set(x, y + 1.1 * sc, z);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 2.85 * sc, z);
    dummy.scale.set(sc * 1.1, sc * 1.15, sc * 1.1);
    dummy.updateMatrix();
    canopyMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 4.35 * sc, z);
    dummy.scale.set(sc * 0.95, sc * 1.05, sc * 0.95);
    dummy.updateMatrix();
    upperCanopyMesh.setMatrixAt(i, dummy.matrix);
  }
  trunkMesh.instanceMatrix.needsUpdate = true;
  canopyMesh.instanceMatrix.needsUpdate = true;
  upperCanopyMesh.instanceMatrix.needsUpdate = true;
  trunkMesh.computeBoundingSphere();
  canopyMesh.computeBoundingSphere();
  upperCanopyMesh.computeBoundingSphere();
  group.add(trunkMesh, canopyMesh, upperCanopyMesh);

  // Instanced Bioluminescent Cryo-Mushrooms & Mossy Boulders (52 mushrooms + 44 boulders)
  const mushCount = 52;
  const mushStalk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.14, 0.85, 6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
    mushCount,
  );
  const mushCap = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.45, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    }),
    mushCount,
  );
  for (let i = 0; i < mushCount; i++) {
    const a = (i / mushCount) * Math.PI * 2 + 0.52;
    const r = 16 + (i % 9) * 7.6;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = andromedaGroundHeightAt(x, z);
    const sc = 0.7 + (i % 4) * 0.35;
    dummy.rotation.set(0, i * 1.3, 0);
    dummy.position.set(x, y + 0.4 * sc, z);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    mushStalk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 0.82 * sc, z);
    dummy.scale.set(sc * 1.15, sc * 0.8, sc * 1.15);
    dummy.updateMatrix();
    mushCap.setMatrixAt(i, dummy.matrix);
  }
  mushStalk.instanceMatrix.needsUpdate = true;
  mushCap.instanceMatrix.needsUpdate = true;
  mushStalk.computeBoundingSphere();
  mushCap.computeBoundingSphere();
  group.add(mushStalk, mushCap);

  const rockCount = 44;
  const rockMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.15, 0),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.15 }),
    rockCount,
  );
  for (let i = 0; i < rockCount; i++) {
    const a = (i / rockCount) * Math.PI * 2 + 0.27;
    const r = 22 + (i % 6) * 11.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = andromedaGroundHeightAt(x, z);
    const sc = 0.65 + (i % 4) * 0.45;
    dummy.position.set(x, y + 0.45 * sc, z);
    dummy.rotation.set(i * 0.4, i * 0.8, i * 0.25);
    dummy.scale.set(sc * 1.25, sc * 0.78, sc);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
  }
  rockMesh.instanceMatrix.needsUpdate = true;
  rockMesh.computeBoundingSphere();
  group.add(rockMesh);

  // Overhead Glowing Emerald-Cyan Aurora Ribbons
  const auroraRibbons: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const ribbon = new THREE.Mesh(
      new THREE.TorusGeometry(95 + i * 22, 2.8, 6, 48, Math.PI * 0.75),
      new THREE.MeshBasicMaterial({
        color: i === 0 ? 0x34d399 : 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    ribbon.position.set(i === 0 ? -15 : 22, 68 + i * 10, -78 - i * 18);
    ribbon.rotation.set(0.35 + i * 0.12, 0.25 - i * 0.2, -0.35 + i * 0.18);
    group.add(ribbon);
    auroraRibbons.push(ribbon);
  }

  // Towering Andromeda Spiral Galaxy & Twin Icy Moons in Sky
  const galaxyDisc = new THREE.Mesh(
    new THREE.RingGeometry(5, 44, 56),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  galaxyDisc.position.set(-55, 86, -155);
  galaxyDisc.rotation.set(1.08, 0.35, 0.4);
  const galaxyInner = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 19, 40),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const galaxyCore = new THREE.Mesh(
    new THREE.SphereGeometry(6.5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.88 }),
  );
  galaxyDisc.add(galaxyInner, galaxyCore);
  group.add(galaxyDisc);

  const iceMoon = new THREE.Mesh(
    new THREE.SphereGeometry(12.5, 24, 18),
    new THREE.MeshStandardMaterial({ map: textures.andromedaMap, roughness: 0.7 }),
  );
  iceMoon.position.set(74, 72, -142);
  iceMoon.add(createAtmosphereHalo(13.8, 0x38bdf8));
  group.add(iceMoon);

  const emeraldMoon = new THREE.Mesh(
    new THREE.SphereGeometry(6.5, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.65 }),
  );
  emeraldMoon.position.set(105, 52, -120);
  emeraldMoon.add(createAtmosphereHalo(7.4, 0x10b981));
  group.add(emeraldMoon);

  return { group, galaxyDisc, shipLandmark, geyserVents, auroraRibbons };
}

export function createOrbitalStationBuildScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4StationBuildRig {
  const group = new THREE.Group();

  const alloyMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.72,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.78 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.55,
    roughness: 0.15,
    metalness: 0.85,
  });

  // Zero-G Orbital Assembly Observation Platform (8.2m radius)
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 0.28, 28), alloyMat);
  deck.position.y = -0.14;
  group.add(deck);

  const guardRail = new THREE.Mesh(new THREE.TorusGeometry(8.05, 0.07, 8, 36), cyanMat);
  guardRail.rotation.x = Math.PI / 2;
  guardRail.position.y = 1.05;
  group.add(guardRail);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), darkMat);
    post.position.set(Math.cos(a) * 8.05, 0.52, Math.sin(a) * 8.05);
    group.add(post);
  }

  // Andromeda Ice-and-Greenery Planet gleaming below
  const planetBelow = new THREE.Mesh(
    new THREE.SphereGeometry(42, 36, 28),
    new THREE.MeshStandardMaterial({ map: textures.andromedaMap, roughness: 0.65 }),
  );
  planetBelow.position.set(0, -49, -24);
  planetBelow.add(createAtmosphereHalo(44, 0x38bdf8));
  group.add(planetBelow);

  // Modular Orbital Space Station Floating 22m Ahead (visible docking target!)
  const stationRoot = new THREE.Group();
  stationRoot.position.set(0, 6.2, -23);
  group.add(stationRoot);

  // 1) Central Core Hub
  const modHub = new THREE.Group();
  const hubCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 5.2, 16), alloyMat);
  hubCyl.rotation.z = Math.PI / 2;
  const hubSphere = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), darkMat);
  const hubGlow = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.1, 8, 24), cyanMat);
  modHub.add(hubCyl, hubSphere, hubGlow);
  stationRoot.add(modHub);

  // 2) Port Solar Wing Array
  const modSolarA = new THREE.Group();
  const mastA = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 8.2), alloyMat);
  const panelA1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 7.6), solarMat);
  panelA1.position.x = -1.5;
  const panelA2 = panelA1.clone();
  panelA2.position.x = 1.5;
  modSolarA.add(mastA, panelA1, panelA2);
  stationRoot.add(modSolarA);

  // 3) Starboard Solar Wing Array
  const modSolarB = new THREE.Group();
  const mastB = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 8.2), alloyMat);
  const panelB1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 7.6), solarMat);
  panelB1.position.x = -1.5;
  const panelB2 = panelB1.clone();
  panelB2.position.x = 1.5;
  modSolarB.add(mastB, panelB1, panelB2);
  stationRoot.add(modSolarB);

  // 4) Centrifuge Habitat Ring
  const modHabRing = new THREE.Group();
  const ringTorus = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.68, 12, 32), alloyMat);
  const ringWindow = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.72, 6, 32), cyanMat);
  modHabRing.add(ringTorus, ringWindow);
  stationRoot.add(modHabRing);

  // 5) Science Bio-Lab Pod
  const modLab = new THREE.Group();
  const labCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 4.4, 14), alloyMat);
  const labDome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 14, 12), cyanMat);
  labDome.position.y = 2.2;
  modLab.add(labCyl, labDome);
  stationRoot.add(modLab);

  // 6) Deep-Space Comms Array
  const modComms = new THREE.Group();
  const commsBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 4.2, 10), alloyMat);
  const dish = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.1, 18, 1, true), cyanMat);
  dish.position.y = -2.2;
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), alloyMat);
  antenna.position.y = -2.8;
  modComms.add(commsBoom, dish, antenna);
  stationRoot.add(modComms);

  const modules: Record<Ch4StationModuleId, Ch4StationModuleSpec> = {
    ch4_mod_hub: {
      obj: modHub,
      startPos: new THREE.Vector3(0, 6.5, -6),
      targetPos: new THREE.Vector3(0, 0, 0),
      startRot: new THREE.Euler(0.3, 0.8, 0.2),
      targetRot: new THREE.Euler(0, 0, 0),
    },
    ch4_mod_solar_a: {
      obj: modSolarA,
      startPos: new THREE.Vector3(-12.5, 4.2, -4),
      targetPos: new THREE.Vector3(-5.8, 0, 0),
      startRot: new THREE.Euler(0.5, -0.4, 0.4),
      targetRot: new THREE.Euler(0, Math.PI / 2, 0),
    },
    ch4_mod_solar_b: {
      obj: modSolarB,
      startPos: new THREE.Vector3(12.5, 4.2, -4),
      targetPos: new THREE.Vector3(5.8, 0, 0),
      startRot: new THREE.Euler(-0.4, 0.5, -0.35),
      targetRot: new THREE.Euler(0, Math.PI / 2, 0),
    },
    ch4_mod_hab_ring: {
      obj: modHabRing,
      startPos: new THREE.Vector3(0, -4.5, -9),
      targetPos: new THREE.Vector3(0, 0, 0),
      startRot: new THREE.Euler(0.6, 0.5, 0),
      targetRot: new THREE.Euler(Math.PI / 2, 0, 0),
    },
    ch4_mod_lab: {
      obj: modLab,
      startPos: new THREE.Vector3(7.5, 8.2, 5),
      targetPos: new THREE.Vector3(0, 3.6, 0),
      startRot: new THREE.Euler(0.4, -0.7, 0.5),
      targetRot: new THREE.Euler(0, 0, 0),
    },
    ch4_mod_comms: {
      obj: modComms,
      startPos: new THREE.Vector3(-7.5, -7.0, 5),
      targetPos: new THREE.Vector3(0, -3.5, 0),
      startRot: new THREE.Euler(-0.6, 0.4, -0.4),
      targetRot: new THREE.Euler(0, 0, 0),
    },
  };

  Object.values(modules).forEach((m) => {
    m.obj.position.copy(m.startPos);
    m.obj.rotation.copy(m.startRot);
  });

  // 6 Interactive Orbital Docking Consoles on Deck
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  const colors = [0x38bdf8, 0xfbbf24, 0xfbbf24, 0xc084fc, 0x34d399, 0x22d3ee];
  INITIAL_CH4_STATION_BUILD_TASKS.forEach((task, idx) => {
    const rig = createCh4StationPedestal(task.id, task.position, colors[idx % colors.length], isSoftwareGl);
    group.add(rig.group);
    stations[task.id] = rig;
  });

  const deckLight = new THREE.PointLight(0xe0f2fe, 1.7, 26);
  deckLight.position.set(0, 5.5, 0);
  const stationLight = new THREE.PointLight(0x38bdf8, 1.8, 42);
  stationLight.position.set(0, 8, -14);
  group.add(deckLight, stationLight);

  return { group, stationRoot, stations, modules, planetBelow };
}

export function createStationLabInterior(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch4StationLabRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xf1f5f9,
    roughness: 0.24,
    metalness: 0.5,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.75 });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.2,
    roughness: 0.05,
    side: THREE.DoubleSide,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.4,
  });

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 0.3, 32), floorMat);
  floor.position.y = -0.15;
  group.add(floor);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.1, 32, 1, true), wallMat);
  rim.material.side = THREE.DoubleSide;
  rim.position.y = 0.55;
  group.add(rim);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(8.6, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassDomeMat);
  group.add(dome);

  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(8.55, 0.12, 8, 28, Math.PI), wallMat);
    rib.rotation.y = (i / 4) * Math.PI;
    group.add(rib);
  }

  // Central Andromeda Bio-Synthesis Hologram Pillar
  const holoPed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 0.85, 16), wallMat);
  holoPed.position.y = 0.42;
  group.add(holoPed);

  const holoHelix = new THREE.Group();
  holoHelix.position.y = 2.05;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const nodeA = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), emeraldMat);
    nodeA.position.set(Math.cos(a) * 0.42, (i - 3.5) * 0.24, Math.sin(a) * 0.42);
    const nodeB = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 }),
    );
    nodeB.position.set(-Math.cos(a) * 0.42, (i - 3.5) * 0.24, -Math.sin(a) * 0.42);
    holoHelix.add(nodeA, nodeB);
  }
  group.add(holoHelix);

  // Exterior Andromeda Planet seen outside Observation Dome
  const planetBelow = new THREE.Mesh(
    new THREE.SphereGeometry(38, 32, 24),
    new THREE.MeshStandardMaterial({ map: textures.andromedaMap, roughness: 0.65 }),
  );
  planetBelow.position.set(0, -42, -26);
  planetBelow.add(createAtmosphereHalo(40, 0x38bdf8));
  group.add(planetBelow);

  // 5 Interactive Bio-Lab Experiment Consoles
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  const colors = [0x38bdf8, 0x34d399, 0xc084fc, 0x22d3ee, 0xfbbf24];
  INITIAL_CH4_STATION_LAB_TASKS.forEach((task, idx) => {
    const rig = createCh4StationPedestal(task.id, task.position, colors[idx % colors.length], isSoftwareGl);
    group.add(rig.group);
    stations[task.id] = rig;
  });

  const labLight = new THREE.PointLight(0xe0f2fe, 1.85, 22);
  labLight.position.set(0, 5.8, 0);
  const bioLight = new THREE.PointLight(0x34d399, 1.4, 12);
  bioLight.position.set(0, 2.2, 0);
  group.add(labLight, bioLight);

  // Chapter 4 Part 2 Ambush Props (toggled visible during ch4_p2_story inside this exact Bio-Lab)
  const ambushGroup = new THREE.Group();
  ambushGroup.visible = false;
  group.add(ambushGroup);

  const alertLight = new THREE.PointLight(0xef4444, 0, 24);
  alertLight.position.set(0, 6.2, 0);
  ambushGroup.add(alertLight);

  const greysSquad: GreyAlienRig[] = [];
  const greyCoords: Array<[number, number, number, number]> = [
    [-4.8, 0, -5.8, 0.65],
    [4.6, 0, -5.6, -0.62],
    [0, 0, -6.9, 0],
  ];
  greyCoords.forEach(([gx, gy, gz, gRot]) => {
    const grey = createGreyAlienRig(1.1);
    grey.group.position.set(gx, gy, gz);
    grey.group.rotation.y = gRot;
    ambushGroup.add(grey.group);
    greysSquad.push(grey);
  });

  const exteriorUfos: THREE.Group[] = [];
  const ufoSpots: Array<[number, number, number, number]> = [
    [-11, 4.8, -14, 0.95],
    [12, 6.2, -16, 1.1],
    [0, 9.8, -22, 1.75],
  ];
  ufoSpots.forEach(([ux, uy, uz, usc]) => {
    const ufoRig = createGreyUfoRig(usc > 1.5 ? 'ufo_medium' : 'ufo_small');
    ufoRig.group.position.set(ux, uy, uz);
    ufoRig.group.scale.setScalar(usc * 0.72);
    ambushGroup.add(ufoRig.group);
    exteriorUfos.push(ufoRig.group);
  });

  return { group, stations, holoHelix, planetBelow, ambushGroup, alertLight, greysSquad, exteriorUfos };
}

export function createGreyAlienRig(scale = 1): GreyAlienRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.42,
    metalness: 0.25,
  });
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.68,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x05050a,
    roughness: 0.05,
    metalness: 0.9,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 1.65,
    roughness: 0.15,
  });

  // Slender legs
  for (const side of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.06 * scale, 0.56 * scale, 8), suitMat);
    thigh.position.set(side * 0.14 * scale, 0.62 * scale, 0);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.045 * scale, 0.52 * scale, 8), skinMat);
    shin.position.set(side * 0.14 * scale, 0.25 * scale, 0);
    group.add(thigh, shin);
  }

  // Slender Torso + Collar
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.13 * scale, 0.64 * scale, 10), suitMat);
  torso.position.y = 1.14 * scale;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17 * scale, 0.03 * scale, 6, 16), glowMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.46 * scale;
  group.add(torso, collar);

  // Articulated Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24 * scale, 1.42 * scale, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.24 * scale, 1.42 * scale, 0);
  [leftArm, rightArm].forEach((armGrp) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.045 * scale, 0.48 * scale, 8), skinMat);
    upper.position.y = -0.22 * scale;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * scale, 0.032 * scale, 0.42 * scale, 8), skinMat);
    fore.position.set(0, -0.56 * scale, 0.12 * scale);
    fore.rotation.x = -0.45;
    armGrp.add(upper, fore);
    group.add(armGrp);
  });

  // Oversized Bulbous Grey Head + Large Almond Obsidian Eyes
  const head = new THREE.Group();
  head.position.set(0, 1.66 * scale, 0.03 * scale);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.26 * scale, 14, 12), skinMat);
  cranium.scale.set(0.95, 1.18, 1.12);
  cranium.position.y = 0.08 * scale;
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 0.24 * scale, 10), skinMat);
  jaw.rotation.x = Math.PI;
  jaw.position.set(0, -0.1 * scale, 0.04 * scale);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 10, 8), eyeMat);
    eye.scale.set(0.75, 1.25, 0.6);
    eye.position.set(side * 0.1 * scale, 0.02 * scale, 0.22 * scale);
    eye.rotation.z = side * -0.36;
    eye.rotation.y = side * 0.25;
    head.add(eye);
  }

  const telepathyNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.045 * scale, 0), glowMat);
  telepathyNode.position.set(0, 0.16 * scale, 0.25 * scale);
  head.add(cranium, jaw, telepathyNode);
  group.add(head);

  return { group, head, leftArm, rightArm, telepathyNode };
}

export function createGreyUfoRig(
  variant: 'ufo_small' | 'ufo_medium' | 'ufo_big' | 'ufo_giant',
): KeiActorRig {
  const group = new THREE.Group();
  const isGiant = variant === 'ufo_giant';
  const isBoss = variant === 'ufo_big' || isGiant;
  const isMedium = variant === 'ufo_medium';
  const scale = isGiant ? 6.2 : variant === 'ufo_big' ? 4.4 : isMedium ? 1.95 : 1.12;

  const hullMat = new THREE.MeshStandardMaterial({
    color: isGiant ? 0x334155 : isBoss ? 0x64748b : isMedium ? 0x94a3b8 : 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.85,
  });
  const darkRimMat = new THREE.MeshStandardMaterial({
    color: isGiant ? 0x090d16 : isBoss ? 0x0f172a : 0x1e293b,
    roughness: 0.34,
    metalness: 0.78,
  });
  const glowHex = isGiant ? 0xf43f5e : isBoss ? 0xa855f7 : isMedium ? 0x22c55e : 0x34d399;
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowHex,
    emissiveIntensity: isGiant ? 1.95 : 1.7,
    roughness: 0.15,
  });
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: isGiant ? 0xfda4af : isBoss ? 0xd8b4fe : 0x6ee7b7,
    emissive: isGiant ? 0x9f1239 : isBoss ? 0x6b21a8 : 0x047857,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.15,
  });

  const torso = new THREE.Group();
  const head = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  group.add(torso, head, leftArm, rightArm);

  // Upper & lower beveled saucer hull
  const upperDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68 * scale, 1.52 * scale, 0.32 * scale, 24),
    hullMat,
  );
  upperDisc.position.y = 0.16 * scale;
  const lowerDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52 * scale, 0.56 * scale, 0.28 * scale, 24),
    darkRimMat,
  );
  lowerDisc.position.y = -0.14 * scale;
  const rimTrim = new THREE.Mesh(new THREE.TorusGeometry(1.52 * scale, 0.065 * scale, 8, 32), darkRimMat);
  rimTrim.rotation.x = Math.PI / 2;
  torso.add(upperDisc, lowerDisc, rimTrim);

  // Perimeter glowing rim beacon pods (8 pods)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 8, 6), glowMat);
    pod.position.set(Math.cos(a) * 1.48 * scale, 0.02 * scale, Math.sin(a) * 1.48 * scale);
    torso.add(pod);
  }

  // Translucent glass command dome + Grey pilot head inside
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.66 * scale, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    domeMat,
  );
  dome.position.y = 0.28 * scale;
  head.add(dome);

  const pilotHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.18 * scale, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.4 }),
  );
  pilotHead.scale.set(0.95, 1.18, 1.1);
  pilotHead.position.y = 0.44 * scale;
  head.add(pilotHead);

  // Underside Tractor Core (coreMesh for hitFlash visual)
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.34 * scale, 0), glowMat);
  coreMesh.position.y = -0.34 * scale;
  torso.add(coreMesh);

  // Twin side weapon pylons on Medium, Big & Giant UFOs
  if (isMedium || isBoss) {
    for (const side of [-1, 1]) {
      const grp = side === -1 ? leftArm : rightArm;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.58 * scale, 0.14 * scale, 0.62 * scale), darkRimMat);
      pylon.position.set(side * 1.58 * scale, -0.04 * scale, 0.15 * scale);
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 8, 8), glowMat);
      emitter.position.set(side * 1.82 * scale, -0.04 * scale, 0.45 * scale);
      grp.add(pylon, emitter);
    }
  }

  let halo: THREE.Mesh | undefined;
  if (isMedium || isBoss) {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry((isBoss ? 2.05 : 1.78) * scale, (isBoss ? 0.09 : 0.055) * scale, 8, 32),
      glowMat,
    );
    halo.rotation.x = Math.PI / 2;
    group.add(halo);
  }

  if (isBoss) {
    // War Flagship command crown spires & 4 heavy underside grav-emitters
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.22 * scale, 1.05 * scale, 6), darkRimMat);
      fin.position.set(Math.cos(a) * 1.1 * scale, 0.56 * scale, Math.sin(a) * 1.1 * scale);
      fin.rotation.z = -Math.cos(a) * 0.35;
      fin.rotation.x = Math.sin(a) * 0.35;
      torso.add(fin);

      const gravCone = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 0.45 * scale, 8), glowMat);
      gravCone.position.set(Math.cos(a) * 1.05 * scale, -0.35 * scale, Math.sin(a) * 1.05 * scale);
      torso.add(gravCone);
    }
  }

  if (isGiant) {
    // Secondary outer dreadnought halo ring for Giant UFOs
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.38 * scale, 0.075 * scale, 8, 32), glowMat);
    outerRing.rotation.x = Math.PI / 2;
    torso.add(outerRing);
  }

  const proxyRadius = isGiant ? 2.6 * scale : isBoss ? 2.4 * scale : isMedium ? 1.8 * scale : 1.65 * scale;
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(proxyRadius, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  return { group, variant, torso, head, leftArm, rightArm, coreMesh, hitProxy, halo };
}

export function createCh5InvasionTeaserScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5InvasionTeaserRig {
  const group = new THREE.Group();

  // Blue Earth hanging vulnerable in deep orbit
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(18, 40, 30),
    new THREE.MeshStandardMaterial({
      map: textures.earthMap,
      roughness: 0.6,
      metalness: 0.08,
    }),
  );
  earthMesh.position.set(0, -4, -36);
  earthMesh.add(createAtmosphereHalo(19.6, 0x38bdf8));
  group.add(earthMesh);

  // Encroaching Alien Armada Formation (Grey UFO Swarm + Kei Dreadnoughts)
  const armadaGroup = new THREE.Group();
  armadaGroup.position.set(0, 6, -56);
  group.add(armadaGroup);

  const dreadnoughts: THREE.Group[] = [];
  const dreadMat = new THREE.MeshStandardMaterial({ color: 0x16091f, roughness: 0.3, metalness: 0.72 });
  const dreadGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.75,
  });
  const portalMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const portalRings: THREE.Mesh[] = [];
  const warpBeams: THREE.Mesh[] = [];
  const dreadOffsets: Array<[number, number, number, number]> = [
    [0, 7.5, -18, 2.4],
    [-22, 4.5, -12, 1.55],
    [22, 4.8, -12, 1.55],
  ];
  dreadOffsets.forEach(([dx, dy, dz, sc]) => {
    const dGrp = new THREE.Group();
    dGrp.position.set(dx, dy, dz);
    dGrp.scale.setScalar(sc);

    const hull = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 1), dreadMat);
    hull.scale.set(1.6, 0.52, 2.4);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 2.8), dreadGlow);
    bridge.position.set(0, 0.45, 1.8);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.14, 8, 28), dreadGlow);
    ring.rotation.x = Math.PI / 2;
    dGrp.add(hull, bridge, ring);
    armadaGroup.add(dGrp);
    dreadnoughts.push(dGrp);

    // Massive crimson-violet warp tear behind each flagship
    const portal = new THREE.Mesh(new THREE.TorusGeometry(6.8 * sc * 0.48, 0.42, 8, 32), portalMat);
    portal.position.set(dx, dy + 1.2, dz - 9);
    armadaGroup.add(portal);
    portalRings.push(portal);

    // Tractor/invasion energy beam projecting down toward Earth
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 2.6, 28, 12, 1, true), beamMat);
    beam.position.set(dx * 0.45, -8, dz + 8);
    beam.rotation.x = 0.45;
    armadaGroup.add(beam);
    warpBeams.push(beam);
  });

  // Instanced Grey UFO Saucer Fleet (36 saucers advancing in crescent formation)
  const ufoCount = isSoftwareGl ? 24 : 36;
  const ufoSwarm = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.75, 1.45, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 }),
    ufoCount,
  );
  const ufoCanopies = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.25,
      roughness: 0.15,
    }),
    ufoCount,
  );
  const ufoSeeds: Array<{ x: number; y: number; z: number; phase: number; speed: number; scale: number }> = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ufoCount; i++) {
    const col = (i % 9) - 4;
    const row = Math.floor(i / 9);
    const seed = {
      x: col * 5.2 + Math.sin(i * 2.1) * 1.8,
      y: row * 3.1 - 3.5 + Math.cos(i * 1.7) * 1.1,
      z: -Math.abs(col) * 1.4 - row * 4.5,
      phase: i * 0.85,
      speed: 0.8 + (i % 5) * 0.25,
      scale: 0.72 + (i % 3) * 0.24,
    };
    ufoSeeds.push(seed);
    dummy.position.set(seed.x, seed.y, seed.z);
    dummy.scale.setScalar(seed.scale);
    dummy.updateMatrix();
    ufoSwarm.setMatrixAt(i, dummy.matrix);
    dummy.position.set(seed.x, seed.y + 0.18 * seed.scale, seed.z);
    dummy.updateMatrix();
    ufoCanopies.setMatrixAt(i, dummy.matrix);
  }
  ufoSwarm.instanceMatrix.needsUpdate = true;
  ufoCanopies.instanceMatrix.needsUpdate = true;
  ufoSwarm.computeBoundingSphere();
  ufoCanopies.computeBoundingSphere();
  armadaGroup.add(ufoSwarm, ufoCanopies);

  const keyLight = new THREE.PointLight(0xef4444, 2.2, 120);
  keyLight.position.set(0, 18, -32);
  const earthLight = new THREE.PointLight(0x38bdf8, 1.8, 100);
  earthLight.position.set(-14, 12, -10);
  group.add(keyLight, earthLight);

  return {
    group,
    earthMesh,
    armadaGroup,
    dreadnoughts,
    ufoSwarm,
    ufoCanopies,
    ufoSeeds,
    portalRings,
    warpBeams,
  };
}
