import * as THREE from 'three';
import type { GameTextures } from './textures';
import type { ShuttleTaskId, SquadMemberId, WeaponId } from './types';
import type { ShopSkinItem, WeaponModelStyle } from './shopCatalog';
import { createGreyUfoRig } from './modelsCh4';
import { createAlienMothershipRig } from './modelsCh5';
import { createArmedGreyRig } from './modelsCh6';

export type KeiVariant =
  | 'stalker'
  | 'spitter'
  | 'overlord'
  | 'grey_soldier'
  | 'grey_commander'
  | 'ship_small'
  | 'ship_medium'
  | 'ship_mothership'
  | 'ufo_small'
  | 'ufo_medium'
  | 'ufo_big'
  | 'ufo_giant'
  | 'alien_mothership';

export interface AstroFighterRig {
  group: THREE.Group;
  thrusterPlumes: THREE.Mesh[];
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  labelAnchor: THREE.Object3D;
}

export interface CockpitFrameRig {
  group: THREE.Group;
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
  muzzleFlashL: THREE.Mesh;
  muzzleFlashR: THREE.Mesh;
  reticleRing: THREE.Mesh;
}

export interface SquadActorRig {
  group: THREE.Group;
  id: SquadMemberId;
  upperBody?: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  muzzlePoint: THREE.Object3D;
  labelAnchor: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
}

export interface KeiActorRig {
  group: THREE.Group;
  variant: KeiVariant;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg?: THREE.Group;
  rightLeg?: THREE.Group;
  coreMesh: THREE.Mesh;
  hitProxy: THREE.Mesh;
  halo?: THREE.Mesh;
}

export interface RocketRig {
  group: THREE.Group;
  orbiter: THREE.Group;
  externalTank: THREE.Group | null;
  leftBooster: THREE.Group | null;
  rightBooster: THREE.Group | null;
  srbPlumes: THREE.Mesh[];
  ssmePlumes: THREE.Mesh[];
  thrusterPlumes: THREE.Mesh[];
  thrusterLight: THREE.PointLight;
  rampDoor: THREE.Mesh;
}

export interface WeaponViewRig {
  group: THREE.Group;
  muzzleAnchor: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  emissiveParts: THREE.Mesh[];
  slideMesh?: THREE.Mesh;
  magMesh?: THREE.Mesh;
  leftHandGroup?: THREE.Group;
  rightHandGroup?: THREE.Group;
  leftFistGroup?: THREE.Group;
  rightFistGroup?: THREE.Group;
  slideBaseZ?: number;
  magBaseY?: number;
  modelStyle?: WeaponModelStyle | 'melee';
}

export interface CabinStationRig {
  id: ShuttleTaskId;
  group: THREE.Group;
  holoRing: THREE.Mesh;
  beaconLight: THREE.PointLight;
  statusMat: THREE.MeshStandardMaterial;
  animParts: THREE.Object3D[];
}

export interface CabinInteriorRig {
  group: THREE.Group;
  seatPositions: THREE.Vector3[];
  consoleScreens: THREE.Mesh[];
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  floatingProps: THREE.Object3D[];
}

export interface MarsShipTasksRig {
  group: THREE.Group;
  seatPositions: THREE.Vector3[];
  consoleScreens: THREE.Mesh[];
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  exteriorMars: THREE.Mesh;
  exteriorEarth: THREE.Mesh;
}

export interface MarsBaseInteriorRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  alarmLight: THREE.PointLight;
  domeRibGlows: THREE.Mesh[];
}

export interface MarsBaseStructureRig {
  group: THREE.Group;
  radarDish: THREE.Object3D;
  beaconLight: THREE.PointLight;
  domeShell: THREE.Mesh;
}

export interface StarshipRig {
  group: THREE.Group;
  ship: THREE.Group;
  booster: THREE.Group | null;
  orbitalTank: THREE.Group | null;
  fwdFlapL: THREE.Group;
  fwdFlapR: THREE.Group;
  aftFlapL: THREE.Group;
  aftFlapR: THREE.Group;
  landingLegs: THREE.Group[];
  boardingRamp: THREE.Group;
  raptorPlumes: THREE.Mesh[];
  boosterPlumes: THREE.Mesh[];
  reentryPlasma: THREE.Mesh;
  thrusterLight: THREE.PointLight;
}

export interface StarbaseTowerRig {
  group: THREE.Group;
  chopstickL: THREE.Group;
  chopstickR: THREE.Group;
  qdArm: THREE.Group;
  beaconLight: THREE.Mesh;
}

export interface StarshipCabinRig {
  group: THREE.Group;
  seatPositions: THREE.Vector3[];
  pilotSeatPos: THREE.Vector3;
  playerSeatPos: THREE.Vector3;
  holoEarth: THREE.Mesh;
  holoJupiter: THREE.Mesh;
  holoShipMarker: THREE.Mesh;
  reentryGlowMeshes: THREE.Mesh[];
  plasmaLight: THREE.PointLight;
  consoleScreens: THREE.Mesh[];
  exteriorEarth: THREE.Mesh;
  exteriorJupiter: THREE.Mesh;
}

function addContactShadow(parent: THREE.Group, tex: THREE.CanvasTexture, radius: number): void {
  const shadowGeo = new THREE.PlaneGeometry(radius * 2.2, radius * 2.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const disc = new THREE.Mesh(shadowGeo, shadowMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.025;
  parent.add(disc);
}

export function createAtmosphereHalo(radius: number, colorHex: number): THREE.Mesh {
  const geo = new THREE.SphereGeometry(radius, 40, 32);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float rim = 1.0 - max(0.0, dot(normalize(vNormal), normalize(vViewPos)));
        float glow = pow(rim, 3.4) * 0.68;
        gl_FragColor = vec4(uColor * glow * 1.1, glow);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Mesh(geo, mat);
}

export function createRocketModel(
  textures: GameTextures,
  isSoftwareGl: boolean,
  options: { includeStack?: boolean; crashed?: boolean } = {},
): RocketRig {
  const { includeStack = true, crashed = false } = options;
  const group = new THREE.Group();
  const orbiter = new THREE.Group();

  const whiteHullMat = new THREE.MeshStandardMaterial({
    map: textures.rocketHull,
    normalMap: textures.rocketNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.36,
    metalness: 0.28,
  });
  const tpsBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.72,
    metalness: 0.22,
  });
  const darkMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.24,
    metalness: 0.9,
    anisotropy: 0.75,
  });
  const nasaBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.4,
    metalness: 0.25,
  });
  const nasaRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.4,
    metalness: 0.25,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.15,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.92,
    ior: 1.5,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.35,
  });

  // --- 1. NASA ORBITER (Nose at +Y, dorsal/payload bay +Z, TPS heatshield belly -Z) ---
  const orbiterOffsetZ = includeStack ? 2.45 : 0;
  const orbiterBaseY = includeStack ? 2.2 : 0;
  orbiter.position.set(0, orbiterBaseY, orbiterOffsetZ);

  // Main Orbiter fuselage (tapered cylindrical profile)
  const fuseProfile = [
    new THREE.Vector2(0.0, 0.4),
    new THREE.Vector2(1.65, 0.5),
    new THREE.Vector2(1.85, 2.2),
    new THREE.Vector2(1.85, 11.8),
    new THREE.Vector2(1.48, 14.2),
    new THREE.Vector2(0.85, 16.5),
    new THREE.Vector2(0.28, 17.7),
    new THREE.Vector2(0.0, 17.9),
  ];
  const fuselage = new THREE.Mesh(new THREE.LatheGeometry(fuseProfile, 24), whiteHullMat);
  fuselage.scale.set(1.08, 1.0, 0.88);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  orbiter.add(fuselage);

  // Black Thermal Protection System (TPS) heatshield belly & chin
  const bellyShield = new THREE.Mesh(new THREE.BoxGeometry(2.85, 12.6, 0.42), tpsBlackMat);
  bellyShield.position.set(0, 7.6, -1.42);
  orbiter.add(bellyShield);

  const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), tpsBlackMat);
  noseCap.scale.set(1.0, 1.45, 0.92);
  noseCap.position.set(0, 17.55, -0.05);
  orbiter.add(noseCap);

  // Dorsal payload bay spine & crew cabin hump
  const cabinHump = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.6, 1.25), whiteHullMat);
  cabinHump.position.set(0, 13.8, 1.12);
  orbiter.add(cabinHump);

  const payloadSpine = new THREE.Mesh(new THREE.BoxGeometry(1.9, 9.2, 0.55), whiteHullMat);
  payloadSpine.position.set(0, 7.2, 1.45);
  orbiter.add(payloadSpine);

  // Cockpit wraparound windshields
  for (const [wx, rz] of [
    [-0.52, 0.25],
    [0.52, -0.25],
  ]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.16), glassMat);
    pane.position.set(wx, 14.95, 1.42);
    pane.rotation.set(-0.62, rz, 0);
    orbiter.add(pane);
  }

  // Swept Delta Wings (left & right with black leading edges)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(6.4, 0.4);
  wingShape.lineTo(6.6, 2.2);
  wingShape.lineTo(2.4, 8.6);
  wingShape.lineTo(0, 10.6);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  wingGeo.translate(0, 0, -0.17);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, whiteHullMat);
    wing.position.set(side * 1.35, 1.1, -0.82);
    if (side === -1) {
      wing.scale.x = -1;
    }
    wing.castShadow = true;
    wing.receiveShadow = true;
    orbiter.add(wing);

    // Black carbon leading-edge TPS strip
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 9.6, 0.42), tpsBlackMat);
    edge.position.set(side * 4.55, 6.2, -0.82);
    edge.rotation.z = side * 0.44;
    orbiter.add(edge);

    // Wingtip NASA stripe pod
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.0, 0.44), side === -1 ? nasaBlueMat : nasaRedMat);
    tip.position.set(side * 7.85, 2.35, -0.82);
    orbiter.add(tip);
  }

  // Vertical Tail Stabilizer (rising dorsally in +Z)
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(3.9, 0.25);
  tailShape.lineTo(4.1, 1.55);
  tailShape.lineTo(1.2, 4.4);
  tailShape.lineTo(0, 4.9);
  tailShape.closePath();

  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  tailGeo.translate(0, 0, -0.13);
  const tailFin = new THREE.Mesh(tailGeo, whiteHullMat);
  tailFin.rotation.y = -Math.PI / 2;
  tailFin.position.set(0, 1.1, 1.35);
  tailFin.castShadow = true;
  orbiter.add(tailFin);

  const rudderStripe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 0.35), nasaBlueMat);
  rudderStripe.position.set(0, 3.2, 5.15);
  rudderStripe.rotation.x = 0.22;
  orbiter.add(rudderStripe);

  // Twin OMS Pods flanking the tail
  for (const side of [-1, 1]) {
    const oms = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.1, 1.05), whiteHullMat);
    oms.position.set(side * 1.45, 2.25, 0.85);
    orbiter.add(oms);
  }

  // 3 RS-25 SSME Main Engine Bells + cryogenic plumes
  const ssmePlumes: THREE.Mesh[] = [];
  const srbPlumes: THREE.Mesh[] = [];
  const thrusterPlumes: THREE.Mesh[] = [];

  const ssmePlumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const corePlumeMat = new THREE.MeshBasicMaterial({
    color: 0xfff3d1,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const srbPlumeMat = new THREE.MeshBasicMaterial({
    color: 0xff8c1a,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const ssmeOffsets: Array<[number, number]> = [
    [0, 0.85],
    [-0.78, -0.25],
    [0.78, -0.25],
  ];
  for (const [ex, ez] of ssmeOffsets) {
    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.62, 1.25, 14, 1, true),
      darkMetalMat,
    );
    bell.material.side = THREE.DoubleSide;
    bell.position.set(ex, 0.1, ez);
    orbiter.add(bell);

    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.58, 5.4, 14, 1, true), ssmePlumeMat);
    plume.rotation.x = Math.PI;
    plume.position.set(ex, -2.9, ez);
    plume.visible = false;

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.4, 10, 1, true), corePlumeMat);
    inner.position.y = -0.9;
    plume.add(inner);

    orbiter.add(plume);
    ssmePlumes.push(plume);
    thrusterPlumes.push(plume);
  }

  // Crew exit hatch / ramp door
  const rampDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.18), darkMetalMat);
  rampDoor.position.set(0, 11.2, 1.72);
  orbiter.add(rampDoor);

  // Crash damage details for Europa wreckage
  if (crashed) {
    const sootMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.92, metalness: 0.15 });
    const noseScorch = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 0.85), sootMat);
    noseScorch.position.set(0.2, 15.2, 0.85);
    noseScorch.rotation.z = 0.12;
    const wingScorch = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 0.42), sootMat);
    wingScorch.position.set(-4.2, 4.4, -0.78);
    wingScorch.rotation.z = -0.35;
    const distressBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xef4444, emissiveIntensity: 1.4 }),
    );
    distressBeacon.position.set(0, 9.8, 1.85);
    orbiter.add(noseScorch, wingScorch, distressBeacon);
  }

  group.add(orbiter);

  // --- 2. EXTERNAL TANK (ET) + TWIN SOLID ROCKET BOOSTERS (SRBs) ---
  let externalTank: THREE.Group | null = null;
  let leftBooster: THREE.Group | null = null;
  let rightBooster: THREE.Group | null = null;

  if (includeStack) {
    const etFoamMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.72,
      metalness: 0.08,
    });
    const etBandMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      roughness: 0.78,
      metalness: 0.1,
    });
    const srbWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.22,
    });

    // External Fuel Tank
    externalTank = new THREE.Group();
    externalTank.position.set(0, 1.8, -1.65);

    const etCylinder = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 18.2, 24), etFoamMat);
    etCylinder.position.y = 10.6;
    etCylinder.castShadow = true;
    etCylinder.receiveShadow = true;
    externalTank.add(etCylinder);

    const etIntertank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.6, 24), etBandMat);
    etIntertank.position.y = 14.5;
    externalTank.add(etIntertank);

    const etNose = new THREE.Mesh(new THREE.ConeGeometry(2.15, 5.2, 24), etFoamMat);
    etNose.position.y = 22.3;
    etNose.castShadow = true;
    externalTank.add(etNose);

    const etTip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 1.4, 8), darkMetalMat);
    etTip.position.y = 25.4;
    externalTank.add(etTip);

    const etAftDome = new THREE.Mesh(new THREE.SphereGeometry(2.12, 20, 12), etBandMat);
    etAftDome.scale.set(1, 0.75, 1);
    etAftDome.position.y = 1.5;
    externalTank.add(etAftDome);

    // Orbiter-to-ET attach struts
    for (const sy of [4.2, 13.8]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 2.2), darkMetalMat);
      strut.position.set(0, sy, 2.2);
      externalTank.add(strut);
    }

    group.add(externalTank);

    // Helper for Twin Solid Rocket Boosters (SRBs)
    const buildSrb = (side: -1 | 1): THREE.Group => {
      const srb = new THREE.Group();
      srb.position.set(side * 3.15, 0, -1.65);

      const srbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 16.8, 18), srbWhiteMat);
      srbBody.position.y = 10.2;
      srbBody.castShadow = true;
      srbBody.receiveShadow = true;
      srb.add(srbBody);

      // Iconic black SRB segment field-joint rings
      for (const ry of [4.2, 8.2, 12.2, 16.2]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.99, 0.99, 0.35, 18), tpsBlackMat);
        ring.position.y = ry;
        srb.add(ring);
      }

      const srbNose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.8, 18), srbWhiteMat);
      srbNose.position.y = 20.0;
      const srbNoseTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 12), tpsBlackMat);
      srbNoseTip.position.y = 21.5;
      srb.add(srbNose, srbNoseTip);

      // Flared aft skirt + SRB nozzle grounded at y = 0
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.32, 1.8, 18), srbWhiteMat);
      skirt.position.y = 1.1;
      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 1.18, 1.0, 16, 1, true),
        darkMetalMat,
      );
      nozzle.material.side = THREE.DoubleSide;
      nozzle.position.y = 0.45;
      srb.add(skirt, nozzle);

      // SRB Plume
      const srbPlume = new THREE.Mesh(new THREE.ConeGeometry(1.18, 8.6, 16, 1, true), srbPlumeMat);
      srbPlume.rotation.x = Math.PI;
      srbPlume.position.y = -4.2;
      srbPlume.visible = false;

      const srbCore = new THREE.Mesh(new THREE.ConeGeometry(0.55, 5.4, 12, 1, true), corePlumeMat);
      srbCore.position.y = -1.3;
      srbPlume.add(srbCore);

      srb.add(srbPlume);
      srbPlumes.push(srbPlume);
      thrusterPlumes.push(srbPlume);

      return srb;
    };

    leftBooster = buildSrb(-1);
    rightBooster = buildSrb(1);
    group.add(leftBooster, rightBooster);
  }

  const thrusterLight = new THREE.PointLight(0xff8c24, 0, 56, 1.5);
  thrusterLight.position.set(0, -1.6, -0.4);
  group.add(thrusterLight);

  return {
    group,
    orbiter,
    externalTank,
    leftBooster,
    rightBooster,
    srbPlumes,
    ssmePlumes,
    thrusterPlumes,
    thrusterLight,
    rampDoor,
  };
}

export function createEuropaCrashSite(textures: GameTextures): THREE.Group {
  const site = new THREE.Group();

  const scorchIceMat = new THREE.MeshStandardMaterial({
    color: 0x162438,
    roughness: 0.92,
    metalness: 0.08,
  });
  const upturnedIceMat = new THREE.MeshStandardMaterial({
    color: 0x5c849e,
    roughness: 0.38,
    metalness: 0.1,
  });
  const hullDebrisMat = new THREE.MeshStandardMaterial({
    map: textures.rocketHull,
    roughness: 0.45,
    metalness: 0.45,
  });
  const charredMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.78,
    metalness: 0.35,
  });

  // Impact skid trench carved into Europa ice behind the crashed shuttle
  const trench = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 22), scorchIceMat);
  trench.position.set(0, 0.04, -10);
  trench.receiveShadow = true;
  site.add(trench);

  // Upturned jagged ice slabs pushed aside by the crash skid
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const zOff = -20 + Math.floor(i / 2) * 3.6;
    const slab = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + (i % 3) * 0.35, 0), upturnedIceMat);
    slab.scale.set(1.4, 0.55, 1.8);
    slab.position.set(side * (3.2 + (i % 3) * 0.5), 0.28, zOff);
    slab.rotation.set(0.3, i * 0.8, side * 0.45);
    slab.castShadow = true;
    slab.receiveShadow = true;
    site.add(slab);
  }

  // Scattered detached NASA thermal tiles & wing panel fragments
  const debrisSpots: Array<[number, number, number, number]> = [
    [-5.8, -5.5, 0.4, 1.5],
    [6.4, -7.2, -0.6, 1.2],
    [-4.6, -15.5, 0.9, 1.1],
    [5.2, -13.0, -0.3, 1.4],
  ];
  for (const [dx, dz, rotY, sc] of debrisSpots) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.4 * sc, 0.12, 0.95 * sc),
      rotY > 0 ? hullDebrisMat : charredMat,
    );
    panel.position.set(dx, 0.16, dz);
    panel.rotation.set(0.14, rotY, -0.18);
    panel.castShadow = true;
    site.add(panel);
  }

  // Detached Shuttle Canadarm robotic boom spar + emergency cryo canisters + strobe tripod
  const armMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.48 });
  const canadarm = new THREE.Group();
  canadarm.position.set(4.8, 0.35, -3.8);
  canadarm.rotation.set(0.12, -0.68, 0.15);
  const boom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 10), armMat);
  boom1.rotation.z = Math.PI / 2;
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), charredMat);
  elbow.position.x = 2.1;
  const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.4, 10), armMat);
  boom2.rotation.z = 0.72;
  boom2.position.set(2.9, 0.75, 0);
  canadarm.add(boom1, elbow, boom2);
  site.add(canadarm);

  // Pressurized survival O2 canisters & emergency amber flare beacon
  const canisterMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.38, metalness: 0.55 });
  for (let c = 0; c < 3; c++) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 10), canisterMat);
    tank.position.set(-5.2 + c * 0.52, 0.48, -9.2 + (c % 2) * 0.45);
    tank.rotation.z = c === 2 ? 1.2 : 0.08;
    tank.castShadow = true;
    site.add(tank);
  }

  const beaconTripod = new THREE.Group();
  beaconTripod.position.set(3.8, 0, -1.8);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.45, 8), charredMat);
  pole.position.y = 0.72;
  const flareHead = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 1.5 }),
  );
  flareHead.position.y = 1.52;
  beaconTripod.add(pole, flareHead);
  site.add(beaconTripod);

  // Detached vertical stabilizer tip & second skid-trench flare beacon + gold Kapton foil shreds
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 1.8), hullDebrisMat);
  tailWing.position.set(-4.9, 0.95, -18.5);
  tailWing.rotation.set(0.32, 0.4, -0.45);
  tailWing.castShadow = true;
  site.add(tailWing);

  const foilMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.9 });
  for (const [fx, fz, rot] of [
    [-3.4, -12.5, 0.6],
    [4.2, -16.8, -0.8],
    [2.6, -8.8, 0.35],
  ]) {
    const foil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.65), foilMat);
    foil.position.set(fx, 0.08, fz);
    foil.rotation.y = rot;
    site.add(foil);
  }

  const aftBeacon = beaconTripod.clone();
  aftBeacon.position.set(-4.2, 0, -14.6);
  site.add(aftBeacon);

  return site;
}

export function createCabinInterior(): CabinInteriorRig {
  const group = new THREE.Group();

  const bulkheadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
    metalness: 0.45,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.35,
    metalness: 0.75,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.72,
    metalness: 0.32,
  });
  const deckStripeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.45,
    metalness: 0.75,
  });

  // 2-Zone Shuttle Deck Floor & Ceiling (Flight Deck z: -3.2..1.8, Mid-Deck z: 1.8..6.4)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 9.8), floorMat);
  floor.position.set(0, -0.14, 1.5);
  floor.receiveShadow = true;
  group.add(floor);

  for (const sx of [-1.45, 1.45]) {
    const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 8.6), deckStripeMat);
    guideStrip.position.set(sx, 0.01, 1.6);
    group.add(guideStrip);
  }

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.28, 9.6), bulkheadMat);
  ceiling.position.set(0, 3.48, 1.5);
  group.add(ceiling);

  // Port & Starboard curved/ribbed fuselage bulkheads + overhead locker bays
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.5, 9.6), bulkheadMat);
    wall.position.set(side * 3.95, 1.75, 1.5);
    group.add(wall);

    const lockerBay = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 7.6), trimMat);
    lockerBay.position.set(side * 3.45, 2.95, 1.8);
    group.add(lockerBay);

    for (let rz = -2.2; rz <= 5.8; rz += 2.0) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.5, 0.24), trimMat);
      rib.position.set(side * 3.72, 1.75, rz);
      group.add(rib);
    }
  }

  // Aft Airlock Hatch Wall (z = +6.35)
  const aftWall = new THREE.Mesh(new THREE.BoxGeometry(8.1, 3.5, 0.35), bulkheadMat);
  aftWall.position.set(0, 1.75, 6.35);
  group.add(aftWall);

  // Forward Cockpit Console & Window Mullions (z = -2.95)
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.96, 1.3), trimMat);
  consoleBase.position.set(0, 0.48, -2.55);
  group.add(consoleBase);

  const forwardApron = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.9, 0.45), bulkheadMat);
  forwardApron.position.set(0, 0.45, -3.25);
  const topBrow = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.65, 0.55), bulkheadMat);
  topBrow.position.set(0, 3.15, -3.15);
  group.add(forwardApron, topBrow);

  for (const mx of [-3.4, -1.35, 1.35, 3.4]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.24), trimMat);
    mullion.position.set(mx, 1.95, -3.2);
    mullion.rotation.x = 0.16;
    group.add(mullion);
  }

  const consoleScreens: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.56, 0.08), screenMat.clone());
    scr.position.set(i * 1.45, 1.15, -2.35);
    scr.rotation.x = -0.35;
    group.add(scr);
    consoleScreens.push(scr);
  }

  // Overhead grab rail, switch panel banks, center throttle quadrant & bulkhead EVA tethers
  const overheadBar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.45), trimMat);
  overheadBar.position.set(0, 3.16, -1.65);
  group.add(overheadBar);

  const overheadSwitches = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.65), darkMetalMat);
  overheadSwitches.position.set(0, 3.24, -2.35);
  overheadSwitches.rotation.x = 0.35;
  group.add(overheadSwitches);
  for (let i = -3; i <= 3; i++) {
    const toggle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), i % 2 === 0 ? deckStripeMat : trimMat);
    toggle.position.set(i * 0.42, 3.17, -2.28);
    group.add(toggle);
  }

  // Center throttle quadrant pedestal between pilot seats
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.1), darkMetalMat);
  pedestal.position.set(0, 0.36, -1.65);
  group.add(pedestal);
  for (const lx of [-0.14, 0, 0.14]) {
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.28, 8), trimMat);
    lever.position.set(lx, 0.82, -1.72);
    lever.rotation.x = -0.35;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), deckStripeMat);
    knob.position.set(lx, 0.94, -1.78);
    group.add(lever, knob);
  }

  // Coiled safety tethers along side bulkheads + Kapton gold foil & emergency gear
  const kaptonMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.88 });
  const redSafetyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.35 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5, metalness: 0.25 });
  const ledGreenMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 1.1,
  });

  for (const side of [-1, 1]) {
    for (const tz of [-0.5, 3.2]) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 16), deckStripeMat);
      coil.rotation.y = Math.PI / 2;
      coil.position.set(side * 3.74, 1.68, tz);
      group.add(coil);
    }
    // Lower Kapton insulation panels & pressurized conduit pipe
    const foilPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 7.8), kaptonMat);
    foilPanel.position.set(side * 3.78, 0.42, 1.8);
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 8.2, 10), trimMat);
    conduit.rotation.x = Math.PI / 2;
    conduit.position.set(side * 3.72, 0.92, 1.7);
    group.add(foilPanel, conduit);

    // Overhead circuit breaker LED indicator banks along locker bays
    for (let l = 0; l < 6; l++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.07, 0.16),
        l % 3 === 0 ? deckStripeMat : ledGreenMat,
      );
      led.position.set(side * 3.06, 2.86, -1.2 + l * 1.15);
      group.add(led);
    }
  }

  // Forward cockpit tinted HUD glass panes above main screens
  const hudGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.34,
    roughness: 0.1,
  });
  for (const hx of [-1.2, 1.2]) {
    const hudPane = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.03), hudGlassMat);
    hudPane.position.set(hx, 1.62, -2.52);
    hudPane.rotation.x = -0.22;
    group.add(hudPane);
  }

  // Mid-deck emergency fire extinguisher (port aft) & medical kit locker (starboard aft)
  const extinguisher = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 12), redSafetyMat);
  extinguisher.position.set(-3.56, 1.18, 4.35);
  const medLocker = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.62, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
  );
  medLocker.position.set(3.64, 1.38, 4.55);
  const medCross = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.08), redSafetyMat);
  medCross.position.set(3.62, 1.38, 4.55);
  const medCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.22), redSafetyMat);
  medCrossH.position.set(3.62, 1.38, 4.55);
  group.add(extinguisher, medLocker, medCross, medCrossH);

  // Hazard stowage cargo crates tucked in aft corners
  for (const sx of [-2.85, 2.85]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.95), darkMetalMat);
    crate.position.set(sx, 0.34, 5.45);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.17, 0.08, 0.97), hazardMat);
    stripe.position.set(sx, 0.58, 5.45);
    group.add(crate, stripe);
  }

  // Cabin ambient interior lights
  const cabinLight = new THREE.PointLight(0x7dd3fc, 1.4, 13);
  cabinLight.position.set(0, 2.9, -0.4);
  const midDeckLight = new THREE.PointLight(0x93c5fd, 1.2, 13);
  midDeckLight.position.set(0, 2.9, 3.6);
  const amberStrip = new THREE.PointLight(0xf59e0b, 0.85, 10);
  amberStrip.position.set(0, 1.2, -2.0);
  group.add(cabinLight, midDeckLight, amberStrip);

  // 5 Crew seat pods (CaseOh, Joe, Darrin, KreekCraft, O Algo) in Forward Flight Deck
  const seatPositions = [
    new THREE.Vector3(-2.15, 0, -1.05), // CaseOh
    new THREE.Vector3(2.15, 0, -1.05),  // Joe
    new THREE.Vector3(-1.85, 0, 0.55),  // Darrin
    new THREE.Vector3(1.85, 0, 0.55),   // KreekCraft
    new THREE.Vector3(0.0, 0, 1.45),    // O Algo
  ];

  const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
  for (const pos of seatPositions) {
    const seat = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, 0.72), seatMat);
    base.position.y = 0.21;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.15, 0.2), seatMat);
    back.position.set(0, 0.85, 0.28);
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.18), trimMat);
    headrest.position.set(0, 1.48, 0.28);
    seat.add(base, back, headrest);
    seat.position.copy(pos);
    group.add(seat);
  }

  // --- 6 INTERACTIVE ANIMATED SHUTTLE TASK STATIONS ---
  const buildStation = (
    id: ShuttleTaskId,
    pos: [number, number, number],
    accentHex: number,
  ): CabinStationRig => {
    const stGroup = new THREE.Group();
    stGroup.position.set(pos[0], 0, pos[2]);

    const statusMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });

    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 28), statusMat);
    holoRing.rotation.x = Math.PI / 2;
    holoRing.position.y = 0.06;
    stGroup.add(holoRing);

    const beaconLight = new THREE.PointLight(accentHex, 1.1, 5.5);
    beaconLight.position.set(0, 1.75, 0);
    stGroup.add(beaconLight);

    const animParts: THREE.Object3D[] = [];

    if (id === 'nav_align') {
      // Forward cockpit holographic gyroscope & miniature Jupiter sphere
      const holoCore = new THREE.Group();
      holoCore.position.set(0, 1.55, -0.1);
      const jupHolo = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), statusMat);
      const gyro1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 24), statusMat);
      const gyro2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 6, 24), statusMat);
      gyro2.rotation.y = Math.PI / 3;
      holoCore.add(jupHolo, gyro1, gyro2);
      stGroup.add(holoCore);
      animParts.push(gyro1, gyro2, jupHolo);
    } else if (id === 'o2_pressure') {
      // Starboard Life-Support O2 Scrubbers + Twin Cylinders + Spinning Pressure Valve
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 1.35), trimMat);
      rack.position.set(0.5, 1.1, 0);
      stGroup.add(rack);
      for (const tz of [-0.36, 0.36]) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.25, 12), statusMat);
        tank.position.set(0.1, 1.05, tz);
        stGroup.add(tank);
      }
      const valve = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 16), statusMat);
      valve.rotation.y = Math.PI / 2;
      valve.position.set(-0.02, 1.35, 0);
      stGroup.add(valve);
      animParts.push(valve);
    } else if (id === 'comms_array') {
      // Port Flight Deck Deep-Space Antenna Telemetry Rack
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.25, 1.4), darkMetalMat);
      rack.position.set(-0.52, 1.12, 0);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.98), statusMat);
      screen.position.set(-0.14, 1.48, 0);
      const dishRotor = new THREE.Group();
      dishRotor.position.set(-0.18, 2.15, 0);
      const miniDish = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 12, 1, true), statusMat);
      miniDish.material.side = THREE.DoubleSide;
      miniDish.rotation.z = Math.PI * 0.32;
      dishRotor.add(miniDish);
      stGroup.add(rack, screen, dishRotor);
      animParts.push(dishRotor, screen);
    } else if (id === 'coolant_routing') {
      // Port Cryo-Coolant Rack + 4 Animated Breaker Levers + Coolant Column
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.2, 1.55), trimMat);
      bay.position.set(-0.5, 1.1, 0);
      stGroup.add(bay);
      for (let b = 0; b < 4; b++) {
        const leverPivot = new THREE.Group();
        leverPivot.position.set(-0.08, 1.22, -0.45 + b * 0.3);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), statusMat);
        lever.position.x = 0.14;
        leverPivot.rotation.z = -0.55; // Start flipped down
        leverPivot.add(lever);
        stGroup.add(leverPivot);
        animParts.push(leverPivot);
      }
    } else if (id === 'thruster_trim') {
      // Starboard Mid-Deck RCS Attitude Control & Nitrogen Thruster Panel
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.15, 1.45), darkMetalMat);
      panel.position.set(0.52, 1.08, 0);
      stGroup.add(panel);
      for (let k = -1; k <= 1; k++) {
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), statusMat);
        pod.position.set(0.12, 1.38, k * 0.36);
        stGroup.add(pod);
        animParts.push(pod);
      }
    } else {
      // Aft Armory Locker with sliding dual blast doors + glowing weapon silhouette
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.65), darkMetalMat);
      frame.position.set(0, 1.15, 0.72);
      stGroup.add(frame);

      const gunRackGlow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.12), statusMat);
      gunRackGlow.position.set(0, 1.35, 0.45);
      stGroup.add(gunRackGlow);

      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.1), trimMat);
      doorL.position.set(-0.48, 1.12, 0.38);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.1), trimMat);
      doorR.position.set(0.48, 1.12, 0.38);
      stGroup.add(doorL, doorR);
      animParts.push(doorL, doorR);
    }

    group.add(stGroup);
    return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
  };

  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {
    nav_align: buildStation('nav_align', [0, 1.15, -2.0], 0x38bdf8),
    o2_pressure: buildStation('o2_pressure', [3.05, 1.25, -0.15], 0x10b981),
    comms_array: buildStation('comms_array', [-3.05, 1.25, 0.15], 0xa855f7),
    coolant_routing: buildStation('coolant_routing', [-3.05, 1.25, 2.35], 0xf59e0b),
    thruster_trim: buildStation('thruster_trim', [3.05, 1.25, 3.15], 0xec4899),
    armory_prep: buildStation('armory_prep', [0, 1.25, 5.25], 0xef4444),
  };

  // Microgravity floating diagnostic datapads inside mid-deck
  const floatingProps: THREE.Object3D[] = [];
  for (const [fx, fy, fz] of [
    [-1.1, 1.75, 2.6],
    [1.2, 1.9, 3.8],
  ]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.38), screenMat);
    pad.position.set(fx, fy, fz);
    pad.rotation.set(0.3, 0.5, 0.2);
    group.add(pad);
    floatingProps.push(pad);
  }

  return { group, seatPositions, consoleScreens, stations, floatingProps };
}

export function createSquadMember(
  id: SquadMemberId,
  textures: GameTextures,
  isSoftwareGl: boolean,
): SquadActorRig {
  const group = new THREE.Group();

  const configs: Record<
    SquadMemberId,
    {
      armor: number;
      accent: number;
      visor: number;
      widthScale: number;
      hasBeard?: boolean;
      hasCapBrim?: boolean;
      hasAntennas?: boolean;
      hasHeadlamp?: boolean;
    }
  > = {
    caseoh: { armor: 0x1e3a5f, accent: 0xf97316, visor: 0xfdba74, widthScale: 1.42, hasBeard: true },
    joe: { armor: 0x334155, accent: 0x38bdf8, visor: 0x7dd3fc, widthScale: 1.0 },
    darrin: { armor: 0x1e293b, accent: 0x10b981, visor: 0x6ee7b7, widthScale: 1.04, hasHeadlamp: true },
    kreekcraft: { armor: 0x27272a, accent: 0xef4444, visor: 0xfca5a5, widthScale: 0.96, hasCapBrim: true },
    oalgo: { armor: 0x292524, accent: 0xf59e0b, visor: 0xfde68a, widthScale: 1.0, hasAntennas: true },
  };

  const cfg = configs[id];
  const armorMat = new THREE.MeshStandardMaterial({ color: cfg.armor, roughness: 0.54, metalness: 0.28 });
  const underSuitMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68, metalness: 0.1 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accent, roughness: 0.35, metalness: 0.45 });
  const darkJointMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72, metalness: 0.25 });
  const metallicTrimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.85 });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: cfg.visor,
    emissive: cfg.visor,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.8,
    clearcoat: isSoftwareGl ? 0 : 1.0,
  });

  // Articulated Legs (grounded at y = 0): thigh, knee guard, shin greave, heavy EVA boot
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legGroup = new THREE.Group();
    const lx = side * 0.22 * cfg.widthScale;
    legGroup.position.set(lx, 0.84, 0);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135 * (id === 'caseoh' ? 1.2 : 1), 0.26, 4, 10),
      armorMat,
    );
    thigh.position.set(0, -0.18, 0);
    thigh.castShadow = true;

    const thighStrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 * (id === 'caseoh' ? 1.15 : 1), 0.07, 0.26),
      darkJointMat,
    );
    thighStrap.position.set(0, -0.22, 0);

    const kneePad = new THREE.Mesh(
      new THREE.BoxGeometry(0.22 * (id === 'caseoh' ? 1.15 : 1), 0.16, 0.14),
      accentMat,
    );
    kneePad.position.set(0, -0.38, 0.13);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115 * (id === 'caseoh' ? 1.15 : 1), 0.1 * (id === 'caseoh' ? 1.15 : 1), 0.36, 10),
      underSuitMat,
    );
    shin.position.set(0, -0.56, 0);
    shin.castShadow = true;

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.25 * (id === 'caseoh' ? 1.15 : 1), 0.14, 0.36),
      darkJointMat,
    );
    boot.position.set(0, -0.77, 0.05);

    const bootToe = new THREE.Mesh(
      new THREE.BoxGeometry(0.23 * (id === 'caseoh' ? 1.15 : 1), 0.08, 0.12),
      metallicTrimMat,
    );
    bootToe.position.set(0, -0.79, 0.22);

    legGroup.add(thigh, thighStrap, kneePad, shin, boot, bootToe);
    return legGroup;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  group.add(leftLeg, rightLeg);

  // Articulated Upper Body pivoted at waist (y = 0.88) for torso lean, breathing, recoil & Dab choreography
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.88, 0);
  group.add(upperBody);

  // Torso, NASA EVA Harness, Chest Display Module (DCM) & Utility Belt
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68 * cfg.widthScale, 0.76, 0.42 * cfg.widthScale), armorMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  upperBody.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56 * cfg.widthScale, 0.36, 0.46 * cfg.widthScale), underSuitMat);
  chestPlate.position.set(0, 0.44, 0.02);
  upperBody.add(chestPlate);

  // NASA Display & Control Module (DCM) on chest + glowing telemetry indicator
  const dcmBox = new THREE.Mesh(new THREE.BoxGeometry(0.26 * cfg.widthScale, 0.22, 0.12), darkJointMat);
  dcmBox.position.set(0, 0.44, 0.24 * cfg.widthScale);
  const dcmLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.16 * cfg.widthScale, 0.05, 0.03),
    new THREE.MeshStandardMaterial({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 1.0 }),
  );
  dcmLed.position.set(0, 0.48, 0.3 * cfg.widthScale);
  upperBody.add(dcmBox, dcmLed);

  // Shoulder harness straps & EVA neck ring
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.48 * cfg.widthScale), accentMat);
    strap.position.set(side * 0.2 * cfg.widthScale, 0.5, 0);
    upperBody.add(strap);
  }

  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 16), metallicTrimMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.set(0, 0.73, 0);
  upperBody.add(neckRing);

  // Utility Belt with waist pouches (stays anchored to hips/group)
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.72 * cfg.widthScale, 0.12, 0.46 * cfg.widthScale), darkJointMat);
  belt.position.set(0, 0.88, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.08), accentMat);
  buckle.position.set(0, 0.88, 0.24 * cfg.widthScale);
  group.add(belt, buckle);
  for (const side of [-1, 1]) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.2), metallicTrimMat);
    pouch.position.set(side * 0.38 * cfg.widthScale, 0.86, 0.05);
    group.add(pouch);
  }

  // Detailed PLSS Life-Support Backpack (twin O2 tanks + radiator + comms whip)
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.5 * cfg.widthScale, 0.62, 0.26), darkJointMat);
  backpack.position.set(0, 0.38, -0.3 * cfg.widthScale);
  upperBody.add(backpack);
  for (const side of [-1, 1]) {
    const o2Tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.5, 10), underSuitMat);
    o2Tank.position.set(side * 0.14 * cfg.widthScale, 0.38, -0.43 * cfg.widthScale);
    upperBody.add(o2Tank);
  }
  const plssAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.48, 6), metallicTrimMat);
  plssAntenna.position.set(-0.18 * cfg.widthScale, 0.88, -0.36 * cfg.widthScale);
  const plssLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 8),
    new THREE.MeshStandardMaterial({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 1.1 }),
  );
  plssLed.position.set(0.18 * cfg.widthScale, 0.64, -0.43 * cfg.widthScale);
  upperBody.add(plssAntenna, plssLed);

  // Detailed Multi-Piece Helmet + Visor + Signature Character Features
  const head = new THREE.Group();
  head.position.set(0, 0.96, 0);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), underSuitMat);
  helmet.castShadow = true;
  head.add(helmet);

  const helmetCrown = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.44), accentMat);
  helmetCrown.position.set(0, 0.24, -0.02);
  head.add(helmetCrown);

  const chinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.22), darkJointMat);
  chinGuard.position.set(0, -0.17, 0.15);
  head.add(chinGuard);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.28, Math.PI * 0.42), visorMat);
  visor.rotation.y = Math.PI / 2;
  visor.position.set(0, 0.02, 0.09);
  head.add(visor);

  // Side helmet comms earcups
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 10), darkJointMat);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(side * 0.28, 0.0, -0.02);
    head.add(ear);
  }

  if (cfg.hasBeard) {
    // CaseOh's signature thick ginger beard & headset boom mic
    const beardMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.85, metalness: 0.05 });
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.24), beardMat);
    beard.position.set(0, -0.15, 0.17);
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.1), beardMat);
    mustache.position.set(0, -0.06, 0.27);
    head.add(beard, mustache);
  }
  if (id === 'joe') {
    // Joe's glowing cyan navigator HUD monocle strip
    const hudStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.04, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.2 }),
    );
    hudStrip.position.set(0.1, 0.05, 0.28);
    head.add(hudStrip);
  }
  if (cfg.hasCapBrim) {
    // KreekCraft's red cap visor brim + signature red gaming earpads
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.3), accentMat);
    brim.position.set(0, 0.17, 0.23);
    head.add(brim);
    for (const side of [-1, 1]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), accentMat);
      pad.rotation.z = Math.PI / 2;
      pad.position.set(side * 0.3, 0.0, -0.02);
      head.add(pad);
    }
  }
  if (cfg.hasAntennas) {
    // O Algo's twin telemetry antennas with glowing tips
    for (const side of [-1, 1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.38, 8), accentMat);
      ant.position.set(side * 0.2, 0.3, -0.05);
      ant.rotation.z = side * -0.22;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.2 }),
      );
      tip.position.set(side * 0.24, 0.49, -0.05);
      head.add(ant, tip);
    }
  }
  if (cfg.hasHeadlamp) {
    // Darrin's dual-lens propulsion headlamp rig
    const lampMount = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.1), darkJointMat);
    lampMount.position.set(0, 0.18, 0.25);
    head.add(lampMount);
    for (const lx of [-0.05, 0.05]) {
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.07, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.0 }),
      );
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 0.18, 0.29);
      head.add(lamp);
    }
  }
  upperBody.add(head);

  // Articulated Left & Right Arms + Shoulder Pauldrons + Wrist Datapad + Squad Carbine
  const pauldronGeo = new THREE.BoxGeometry(0.26, 0.19, 0.3);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46 * cfg.widthScale, 0.6, 0);
  const pauldronL = new THREE.Mesh(pauldronGeo, accentMat);
  pauldronL.position.set(-0.02, 0.04, 0);
  const upperL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 4, 8), underSuitMat);
  upperL.position.set(0, -0.14, 0.04);
  upperL.rotation.x = -0.45;
  const elbowL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), darkJointMat);
  elbowL.position.set(0, -0.28, 0.12);
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.28, 8), armorMat);
  forearmL.position.set(0.05, -0.34, 0.26);
  forearmL.rotation.x = -1.05;
  const wristPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.04, 0.14),
    new THREE.MeshStandardMaterial({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 0.85 }),
  );
  wristPad.position.set(0.06, -0.28, 0.28);
  leftArm.add(pauldronL, upperL, elbowL, forearmL, wristPad);
  upperBody.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46 * cfg.widthScale, 0.6, 0);
  const pauldronR = new THREE.Mesh(pauldronGeo, accentMat);
  pauldronR.position.set(0.02, 0.04, 0);
  const upperR = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 4, 8), underSuitMat);
  upperR.position.set(0, -0.14, 0.06);
  upperR.rotation.x = -0.65;
  const elbowR = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), darkJointMat);
  elbowR.position.set(0, -0.26, 0.18);
  const forearmR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.28, 8), armorMat);
  forearmR.position.set(-0.04, -0.24, 0.32);
  forearmR.rotation.x = -1.35;
  const gloveR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.12), darkJointMat);
  gloveR.position.set(-0.07, -0.24, 0.45);
  rightArm.add(pauldronR, upperR, elbowR, forearmR, gloveR);

  // Detailed Squad Pulse Carbine attached to rightArm
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.62), darkJointMat);
  gunBody.position.set(-0.08, -0.22, 0.56);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 8), metallicTrimMat);
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(-0.08, -0.2, 0.92);
  const gunMag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.09), metallicTrimMat);
  gunMag.position.set(-0.08, -0.34, 0.54);
  const gunGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.045, 0.38),
    new THREE.MeshStandardMaterial({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 0.95 }),
  );
  gunGlow.position.set(-0.08, -0.17, 0.62);
  rightArm.add(gunBody, gunBarrel, gunMag, gunGlow);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(-0.08, -0.2, 1.08);
  rightArm.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: cfg.accent, transparent: true, opacity: 0.9 }),
  );
  muzzleFlash.position.copy(muzzlePoint.position);
  muzzleFlash.visible = false;
  rightArm.add(muzzleFlash);

  upperBody.add(rightArm);

  const labelAnchor = new THREE.Object3D();
  labelAnchor.position.set(0, 1.54, 0);
  upperBody.add(labelAnchor);

  addContactShadow(group, textures.contactShadow, 0.65 * cfg.widthScale);

  return {
    group,
    id,
    upperBody,
    head,
    rightArm,
    leftArm,
    muzzlePoint,
    labelAnchor,
    leftLeg,
    rightLeg,
    muzzleFlash,
  };
}

export function createKeiEnemy(variant: KeiVariant, textures: GameTextures): KeiActorRig {
  if (variant === 'ship_small' || variant === 'ship_medium' || variant === 'ship_mothership') {
    return createKeiSpaceshipRig(variant);
  }
  if (variant === 'ufo_small' || variant === 'ufo_medium' || variant === 'ufo_big' || variant === 'ufo_giant') {
    return createGreyUfoRig(variant);
  }
  if (variant === 'alien_mothership') {
    return createAlienMothershipRig();
  }
  if (variant === 'grey_soldier' || variant === 'grey_commander') {
    return createArmedGreyRig(variant);
  }
  const group = new THREE.Group();
  const scale = variant === 'overlord' ? 1.95 : variant === 'spitter' ? 1.08 : 0.98;

  const chitinMat = new THREE.MeshStandardMaterial({
    color: variant === 'overlord' ? 0x180a1c : variant === 'spitter' ? 0x12182b : 0x17121c,
    roughness: 0.28,
    metalness: 0.62,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: variant === 'overlord' ? 0x4c1d95 : variant === 'spitter' ? 0x3b0764 : 0x2e1065,
    roughness: 0.45,
    metalness: 0.35,
  });
  const glowColor = variant === 'spitter' ? 0xc026d3 : 0xef4444;
  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.55,
    roughness: 0.15,
  });

  // Articulated hip-pivoted digitigrade legs + armored knee & claw foot
  const legGeo = new THREE.ConeGeometry(0.16 * scale, 0.92 * scale, 6);
  const kneeGeo = new THREE.SphereGeometry(0.13 * scale, 8, 6);
  const clawGeo = new THREE.BoxGeometry(0.24 * scale, 0.12 * scale, 0.36 * scale);
  const buildKeiLeg = (side: -1 | 1): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.28 * scale, 0.88 * scale, 0);
    const leg = new THREE.Mesh(legGeo, chitinMat);
    leg.position.set(0, -0.42 * scale, 0);
    leg.rotation.x = Math.PI;
    const knee = new THREE.Mesh(kneeGeo, plateMat);
    knee.position.set(0, -0.32 * scale, 0.08 * scale);
    const foot = new THREE.Mesh(clawGeo, chitinMat);
    foot.position.set(0, -0.82 * scale, 0.06 * scale);
    legGroup.add(leg, knee, foot);
    group.add(legGroup);
    return legGroup;
  };
  const leftLeg = buildKeiLeg(-1);
  const rightLeg = buildKeiLeg(1);

  // Torso group
  const torso = new THREE.Group();
  torso.position.y = 1.25 * scale;

  const ribBody = new THREE.Mesh(new THREE.OctahedronGeometry(0.46 * scale, 1), chitinMat);
  ribBody.scale.set(1.05, 1.35, 0.85);
  ribBody.castShadow = true;
  torso.add(ribBody);

  // Segmented chitin rib plates
  for (let r = -1; r <= 1; r++) {
    const ribPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.74 * scale - Math.abs(r) * 0.1 * scale, 0.11 * scale, 0.42 * scale),
      plateMat,
    );
    ribPlate.position.set(0, r * 0.22 * scale, 0.05 * scale);
    torso.add(ribPlate);
  }

  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 * scale, 0), coreMat);
  coreMesh.position.set(0, 0.04 * scale, 0.28 * scale);
  torso.add(coreMesh);

  // Dorsal chitin spikes + shoulder crests
  for (let i = -1; i <= 1; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.65 * scale, 5), plateMat);
    spike.position.set(i * 0.24 * scale, 0.45 * scale, -0.22 * scale);
    spike.rotation.x = -0.55;
    torso.add(spike);
  }
  for (const side of [-1, 1]) {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 0.52 * scale, 5), plateMat);
    crest.position.set(side * 0.48 * scale, 0.36 * scale, 0);
    crest.rotation.z = side * -0.55;
    torso.add(crest);
  }
  group.add(torso);

  // Head + glowing eyes + horns
  const head = new THREE.Group();
  head.position.set(0, 1.98 * scale, 0.12 * scale);

  const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * scale, 0), chitinMat);
  skull.scale.set(0.95, 1.1, 1.25);
  head.add(skull);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 8, 8), coreMat);
    eye.position.set(side * 0.11 * scale, 0.03 * scale, 0.26 * scale);
    head.add(eye);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07 * scale, 0.55 * scale, 5), plateMat);
    horn.position.set(side * 0.19 * scale, 0.24 * scale, -0.05 * scale);
    horn.rotation.z = side * -0.42;
    horn.rotation.x = -0.25;
    head.add(horn);
  }
  group.add(head);

  // Articulated Scythe Arms + forearm guards
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48 * scale, 1.48 * scale, 0);
  const guardL = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.36 * scale, 0.16 * scale), chitinMat);
  guardL.position.set(-0.08 * scale, -0.14 * scale, 0.1 * scale);
  const bladeL = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.95 * scale, 5), plateMat);
  bladeL.position.set(-0.12 * scale, -0.34 * scale, 0.3 * scale);
  bladeL.rotation.x = Math.PI * 0.72;
  leftArm.add(guardL, bladeL);
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.48 * scale, 1.48 * scale, 0);
  const guardR = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.36 * scale, 0.16 * scale), chitinMat);
  guardR.position.set(0.08 * scale, -0.14 * scale, 0.1 * scale);
  const bladeR = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.95 * scale, 5), plateMat);
  bladeR.position.set(0.12 * scale, -0.34 * scale, 0.3 * scale);
  bladeR.rotation.x = Math.PI * 0.72;
  rightArm.add(guardR, bladeR);
  group.add(rightArm);

  let halo: THREE.Mesh | undefined;
  if (variant === 'overlord' || variant === 'spitter') {
    const haloRadius = variant === 'overlord' ? 0.95 : 0.42;
    const haloTube = variant === 'overlord' ? 0.065 : 0.032;
    halo = new THREE.Mesh(new THREE.TorusGeometry(haloRadius, haloTube, 8, 24), coreMat);
    halo.position.set(0, variant === 'overlord' ? 2.55 * scale : 2.15 * scale, -0.25);
    group.add(halo);
  }

  // Simplified invisible hit proxy for fast raycasting (layer 1 + layer 0)
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7 * scale, 0.7 * scale, 2.4 * scale, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.y = 1.2 * scale;
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  addContactShadow(group, textures.contactShadow, 0.72 * scale);

  return { group, variant, torso, head, leftArm, rightArm, leftLeg, rightLeg, coreMesh, hitProxy, halo };
}

export interface WeaponViewModelOptions {
  modelStyle?: WeaponModelStyle | 'melee';
  bodyColor?: number;
  trimColor?: number;
  accentColor?: number;
  skin?: ShopSkinItem;
}

function buildFpGauntletHand(
  side: 'left' | 'right',
  suitColor: number,
  gauntletColor: number,
  glowColor: number,
  isFist: boolean,
): THREE.Group {
  const hand = new THREE.Group();
  const sign = side === 'left' ? -1 : 1;

  const sleeveMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.48, metalness: 0.35 });
  const armorMat = new THREE.MeshStandardMaterial({ color: gauntletColor, roughness: 0.32, metalness: 0.78 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72, metalness: 0.2 });
  const stripMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });

  // Forearm extending back toward camera
  const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.082, 0.34), sleeveMat);
  forearm.position.set(0, -0.015, 0.22);
  hand.add(forearm);

  // Wrist armor cuff
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.092, 0.14), armorMat);
  cuff.position.set(0, -0.008, 0.11);
  hand.add(cuff);

  const cuffStrip = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.016, 0.09), stripMat);
  cuffStrip.position.set(0, 0.036, 0.1);
  hand.add(cuffStrip);

  // Palm & Knuckles
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.072, 0.1), gloveMat);
  palm.position.set(0, 0, 0);
  hand.add(palm);

  const knucklePlate = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.024, 0.065), armorMat);
  knucklePlate.position.set(0, 0.034, -0.012);
  hand.add(knucklePlate);

  if (isFist) {
    // Clenched fighting fingers & glowing knuckle ridge
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.056, 0.055), gloveMat);
    fingers.position.set(0, -0.012, -0.052);
    const knuckleGlow = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.014, 0.022), stripMat);
    knuckleGlow.position.set(0, 0.022, -0.054);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.065), armorMat);
    thumb.position.set(-sign * 0.044, 0.012, -0.02);
    thumb.rotation.z = sign * 0.3;
    hand.add(fingers, knuckleGlow, thumb);
  } else {
    // Wrapped grip fingers
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.044, 0.055), gloveMat);
    fingers.position.set(-sign * 0.016, -0.02, -0.038);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.06), gloveMat);
    thumb.position.set(-sign * 0.04, 0.02, -0.02);
    hand.add(fingers, thumb);
  }

  return hand;
}

export function createWeaponViewModel(
  weaponId: WeaponId,
  isSoftwareGl: boolean,
  options?: WeaponViewModelOptions,
): WeaponViewRig {
  const group = new THREE.Group();
  const style: WeaponModelStyle | 'melee' =
    options?.modelStyle ??
    (weaponId === 'melee'
      ? 'melee'
      : weaponId === 'shotgun'
        ? 'shotgun'
        : weaponId === 'railgun'
          ? 'sniper'
          : 'rifle');

  const suitColor = options?.skin?.suitColor ?? 0xe2e8f0;
  const gauntletColor = options?.skin?.gauntletColor ?? 0x334155;
  const visorColor = options?.skin?.visorColor ?? 0x38bdf8;
  const metalness = options?.skin?.metalness ?? 0.84;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: options?.bodyColor ?? 0x1e293b,
    roughness: 0.32,
    metalness: Math.min(0.95, metalness),
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: options?.trimColor ?? 0x475569,
    roughness: 0.26,
    metalness: 0.88,
  });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.2 });
  const accentColor =
    options?.accentColor ??
    (weaponId === 'rifle' ? 0x38bdf8 : weaponId === 'shotgun' ? 0x7dd3fc : weaponId === 'melee' ? visorColor : 0xf59e0b);
  const emissiveMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const opticGlass = new THREE.MeshPhysicalMaterial({
    color: accentColor,
    transparent: true,
    opacity: isSoftwareGl ? 0.45 : 0.75,
    roughness: 0.05,
    metalness: 0.1,
  });

  const emissiveParts: THREE.Mesh[] = [];
  let slideMesh: THREE.Mesh | undefined;
  let magMesh: THREE.Mesh | undefined;
  let slideBaseZ = -0.04;
  let magBaseY = -0.14;
  let leftHandGroup: THREE.Group | undefined;
  let rightHandGroup: THREE.Group | undefined;
  let leftFistGroup: THREE.Group | undefined;
  let rightFistGroup: THREE.Group | undefined;

  if (style === 'melee') {
    // Valorant-style dual Exo-Fists / Tactical Gauntlets
    leftFistGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, true);
    leftFistGroup.position.set(-0.46, -0.03, 0.02);
    leftFistGroup.rotation.set(0.28, -0.32, -0.35);

    rightFistGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, true);
    rightFistGroup.position.set(0.02, -0.05, 0.06);
    rightFistGroup.rotation.set(0.26, 0.28, 0.32);

    group.add(leftFistGroup, rightFistGroup);

    const muzzleAnchor = new THREE.Object3D();
    muzzleAnchor.position.set(-0.2, 0.02, -0.25);
    group.add(muzzleAnchor);

    const muzzleFlash = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshBasicMaterial({ color: visorColor, transparent: true, opacity: 0.9 }),
    );
    muzzleFlash.position.copy(muzzleAnchor.position);
    muzzleFlash.visible = false;
    group.add(muzzleFlash);

    return {
      group,
      muzzleAnchor,
      muzzleFlash,
      emissiveParts,
      leftFistGroup,
      rightFistGroup,
      modelStyle: 'melee',
    };
  }

  if (style === 'deagle') {
    // Iconic heavy Desert Eagle silhouette
    const lowerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.052, 0.34), trimMat);
    lowerFrame.position.set(0, -0.005, -0.14);

    const barrelWeight = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.068, 0.22), bodyMat);
    barrelWeight.position.set(0, 0.038, -0.24);

    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.072, 0.26), bodyMat);
    slide.position.set(0, 0.042, -0.03);
    slideMesh = slide;
    slideBaseZ = -0.03;

    // Ventilated rib + glowing front sight blade
    const ribGlow = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 0.24), emissiveMat);
    ribGlow.position.set(0, 0.08, -0.16);
    const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.026), emissiveMat);
    frontSight.position.set(0, 0.086, -0.32);
    emissiveParts.push(ribGlow, frontSight);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.18, 0.092), gripMat);
    grip.position.set(0, -0.1, 0.03);
    grip.rotation.x = 0.26;

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.16, 0.07), trimMat);
    mag.position.set(0, -0.11, 0.032);
    mag.rotation.x = 0.26;
    magMesh = mag;
    magBaseY = -0.11;

    group.add(lowerFrame, barrelWeight, slide, ribGlow, frontSight, grip, mag);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.01, -0.1, 0.09);
    rightHandGroup.rotation.set(0.25, 0.08, 0.12);

    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.06, -0.12, 0.05);
    leftHandGroup.rotation.set(0.32, -0.45, -0.45);
    group.add(rightHandGroup, leftHandGroup);
  } else if (style === 'pistol') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.28), trimMat);
    frame.position.set(0, -0.005, -0.11);

    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.056, 0.26), bodyMat);
    slide.position.set(0, 0.032, -0.08);
    slideMesh = slide;
    slideBaseZ = -0.08;

    const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 12), gripMat);
    suppressor.rotation.x = Math.PI / 2;
    suppressor.position.set(0, 0.032, -0.31);

    const sideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.012, 0.18), emissiveMat);
    sideStrip.position.set(0, 0.032, -0.08);
    emissiveParts.push(sideStrip);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.082), gripMat);
    grip.position.set(0, -0.09, 0.02);
    grip.rotation.x = 0.24;

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.15, 0.062), trimMat);
    mag.position.set(0, -0.1, 0.022);
    mag.rotation.x = 0.24;
    magMesh = mag;
    magBaseY = -0.1;

    group.add(frame, slide, suppressor, sideStrip, grip, mag);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.01, -0.09, 0.08);
    rightHandGroup.rotation.set(0.24, 0.08, 0.1);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.06, -0.11, 0.04);
    leftHandGroup.rotation.set(0.3, -0.42, -0.4);
    group.add(rightHandGroup, leftHandGroup);
  } else if (style === 'smg') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.12, 0.38), bodyMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.26, 10), gripMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.31);

    const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.28), emissiveMat);
    railGlow.position.set(0, 0.068, -0.06);
    emissiveParts.push(railGlow);

    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.1), trimMat);
    bolt.position.set(0.048, 0.03, -0.04);
    slideMesh = bolt;
    slideBaseZ = -0.04;

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.075), trimMat);
    mag.position.set(0, -0.15, -0.11);
    mag.rotation.x = 0.12;
    magMesh = mag;
    magBaseY = -0.15;

    const sight = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 16), emissiveMat);
    sight.position.set(0, 0.095, 0.03);
    emissiveParts.push(sight);

    group.add(receiver, barrel, railGlow, bolt, mag, sight);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.02, -0.11, 0.15);
    rightHandGroup.rotation.set(0.22, 0.06, 0.12);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.08, -0.09, -0.14);
    leftHandGroup.rotation.set(0.26, -0.45, -0.32);
    group.add(rightHandGroup, leftHandGroup);
  } else if (style === 'shotgun') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.52), bodyMat);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.22), gripMat);
    stock.position.set(0, -0.01, 0.32);

    const barrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.54, 12), gripMat);
    barrelTop.rotation.x = Math.PI / 2;
    barrelTop.position.set(0, 0.045, -0.46);

    const barrelBot = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 12), trimMat);
    barrelBot.rotation.x = Math.PI / 2;
    barrelBot.position.set(0, -0.015, -0.42);

    for (const cz of [-0.34, -0.58]) {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.035), trimMat);
      clamp.position.set(0, 0.018, cz);
      group.add(clamp);
    }

    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.22), gripMat);
    pump.position.set(0, -0.035, -0.34);
    slideMesh = pump;
    slideBaseZ = -0.34;

    const cryoCell = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 10), emissiveMat);
    cryoCell.rotation.x = Math.PI / 2;
    cryoCell.position.set(-0.072, 0.02, -0.1);
    magMesh = cryoCell;
    magBaseY = 0.02;
    const topSight = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.003, 6, 16), emissiveMat);
    topSight.position.set(0, 0.1, 0.06);
    emissiveParts.push(cryoCell, topSight);

    group.add(body, stock, barrelTop, barrelBot, pump, cryoCell, topSight);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.03, -0.11, 0.18);
    rightHandGroup.rotation.set(0.2, 0.05, 0.12);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.08, -0.08, -0.28);
    leftHandGroup.rotation.set(0.24, -0.4, -0.35);
    group.add(rightHandGroup, leftHandGroup);
  } else if (style === 'sniper') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.58), bodyMat);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.14, 0.22), gripMat);
    stock.position.set(0, -0.01, 0.34);

    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.68), trimMat);
    railL.position.set(-0.042, 0.025, -0.55);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.68), trimMat);
    railR.position.set(0.042, 0.025, -0.55);

    for (let f = 0; f < 5; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.065, 0.018), bodyMat);
      fin.position.set(0, 0.025, -0.26 - f * 0.11);
      group.add(fin);
    }

    const coreBeam = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.6), emissiveMat);
    coreBeam.position.set(0, 0.025, -0.48);
    slideMesh = coreBeam;
    slideBaseZ = -0.48;
    emissiveParts.push(coreBeam);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.17, 0.12), gripMat);
    mag.position.set(0, -0.14, -0.06);
    magMesh = mag;
    magBaseY = -0.14;

    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.28, 12), gripMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.125, -0.04);
    const scopeLens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), opticGlass);
    scopeLens.position.set(0, 0.125, 0.105);

    group.add(chassis, stock, railL, railR, coreBeam, mag, scope, scopeLens);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.03, -0.11, 0.18);
    rightHandGroup.rotation.set(0.2, 0.05, 0.1);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.08, -0.08, -0.22);
    leftHandGroup.rotation.set(0.22, -0.45, -0.3);
    group.add(rightHandGroup, leftHandGroup);
  } else if (style === 'heavy') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.62), bodyMat);
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.48, 12), trimMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0, 0.02, -0.48);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.52, 10), emissiveMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.02, -0.48);
    slideMesh = core;
    slideBaseZ = -0.48;
    emissiveParts.push(core);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 14), gripMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(0, -0.14, -0.1);
    magMesh = drum;
    magBaseY = -0.14;

    group.add(body, shroud, core, drum);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.04, -0.12, 0.18);
    rightHandGroup.rotation.set(0.2, 0.05, 0.12);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.09, -0.08, -0.26);
    leftHandGroup.rotation.set(0.22, -0.42, -0.32);
    group.add(rightHandGroup, leftHandGroup);
  } else {
    // Rifle / Carbine
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.56), bodyMat);
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.09, 0.32), trimMat);
    shroud.position.set(0, 0.015, -0.36);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.46, 12), gripMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.46);

    const muzzleBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 8), trimMat);
    muzzleBrake.rotation.x = Math.PI / 2;
    muzzleBrake.position.set(0, 0.02, -0.71);

    for (let v = 0; v < 4; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.035), gripMat);
      vent.position.set(0, 0.025, -0.26 - v * 0.065);
      group.add(vent);
    }

    const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.4), emissiveMat);
    railGlow.position.set(0, 0.075, -0.14);
    const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.24), emissiveMat);
    sideBar.position.set(-0.058, 0.02, -0.02);
    emissiveParts.push(railGlow, sideBar);

    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.14), trimMat);
    bolt.position.set(0.055, 0.04, -0.04);
    slideMesh = bolt;
    slideBaseZ = -0.04;

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.1), gripMat);
    mag.position.set(0, -0.14, -0.04);
    mag.rotation.x = 0.22;
    magMesh = mag;
    magBaseY = -0.14;

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.22), gripMat);
    stock.position.set(0, -0.01, 0.32);

    const sightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.08), bodyMat);
    sightFrame.position.set(0, 0.11, 0.05);
    const sightLens = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.04), opticGlass);
    sightLens.position.set(0, 0.11, 0.095);
    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 16), emissiveMat);
    holoRing.position.set(0, 0.11, 0.098);

    group.add(receiver, shroud, barrel, muzzleBrake, railGlow, sideBar, bolt, mag, stock, sightFrame, sightLens, holoRing);

    rightHandGroup = buildFpGauntletHand('right', suitColor, gauntletColor, visorColor, false);
    rightHandGroup.position.set(0.025, -0.11, 0.17);
    rightHandGroup.rotation.set(0.2, 0.05, 0.12);
    leftHandGroup = buildFpGauntletHand('left', suitColor, gauntletColor, visorColor, false);
    leftHandGroup.position.set(-0.075, -0.085, -0.22);
    leftHandGroup.rotation.set(0.25, -0.45, -0.35);
    group.add(rightHandGroup, leftHandGroup);
  }

  const muzzleZ = style === 'deagle' ? -0.38 : style === 'pistol' ? -0.44 : style === 'smg' ? -0.48 : -0.78;
  const muzzleAnchor = new THREE.Object3D();
  muzzleAnchor.position.set(0, 0.03, muzzleZ);
  group.add(muzzleAnchor);

  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(style === 'deagle' || style === 'sniper' ? 0.125 : 0.1, 0),
    new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.92 }),
  );
  muzzleFlash.position.copy(muzzleAnchor.position);
  muzzleFlash.visible = false;
  group.add(muzzleFlash);

  return {
    group,
    muzzleAnchor,
    muzzleFlash,
    emissiveParts,
    slideMesh,
    magMesh,
    leftHandGroup,
    rightHandGroup,
    leftFistGroup,
    rightFistGroup,
    slideBaseZ,
    magBaseY,
    modelStyle: style,
  };
}

export function createCratePickup(kind: 'ammo' | 'medkit' | 'shield_cell' | 'stim' | 'health', textures: GameTextures): THREE.Group {
  const group = new THREE.Group();
  const normalizedKind = kind === 'health' ? 'medkit' : kind;

  const caseMat = new THREE.MeshStandardMaterial({
    color: normalizedKind === 'medkit' ? 0xf1f5f9 : 0x1e293b,
    roughness: 0.4,
    metalness: normalizedKind === 'medkit' ? 0.25 : 0.65,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.8 });

  if (normalizedKind === 'medkit') {
    const medGreen = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.56), caseMat);
    box.position.y = 0.22;
    box.castShadow = true;

    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.6), medGreen);
    latch.position.y = 0.24;

    // 3D Medical Cross on lid + floating beacon cross
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.1), medGreen);
    crossH.position.y = 0.455;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.32), medGreen);
    crossV.position.y = 0.455;

    const beacon = new THREE.Group();
    beacon.position.y = 0.78;
    const bH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.09), medGreen);
    const bV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.09), medGreen);
    beacon.add(bH, bV);

    group.add(box, latch, crossH, crossV, beacon);
    group.userData.beacon = beacon;
  } else if (normalizedKind === 'shield_cell') {
    const cyanGlow = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.35,
      roughness: 0.18,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 6), trimMat);
    base.position.y = 0.07;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 6), cyanGlow);
    core.position.y = 0.34;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.1, 6), trimMat);
    cap.position.y = 0.58;

    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), cyanGlow);
    beacon.position.y = 0.84;

    group.add(base, core, cap, beacon);
    group.userData.beacon = beacon;
  } else if (normalizedKind === 'stim') {
    const limeGlow = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 12), trimMat);
    pad.position.y = 0.04;

    const beacon = new THREE.Group();
    beacon.position.y = 0.62;
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10), limeGlow);
    const tipTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.12, 10), caseMat);
    tipTop.position.y = 0.28;
    const tipBot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.05, 0.1, 10), caseMat);
    tipBot.position.y = -0.27;
    beacon.rotation.z = 0.35;
    beacon.add(vial, tipTop, tipBot);

    group.add(pad, beacon);
    group.userData.beacon = beacon;
  } else {
    const color = 0x38bdf8;
    const glowMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.56), caseMat);
    box.position.y = 0.24;
    box.castShadow = true;

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.6), trimMat);
    cap.position.y = 0.48;

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.6), glowMat);
    band.position.y = 0.26;

    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glowMat);
    beacon.position.y = 0.72;

    group.add(box, cap, band, beacon);
    group.userData.beacon = beacon;
  }

  addContactShadow(group, textures.contactShadow, 0.55);
  return group;
}

export function createStarshipModel(
  textures: GameTextures,
  isSoftwareGl: boolean,
  options: { includeBooster?: boolean; includeOrbitalTank?: boolean } = {},
): StarshipRig {
  const { includeBooster = false, includeOrbitalTank = false } = options;
  const group = new THREE.Group();
  const ship = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    normalMap: textures.starshipNormal,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.26,
    metalness: 0.86,
  });
  const trimSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.32,
    metalness: 0.82,
  });
  const heatTilesMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.8,
    metalness: 0.16,
  });
  const darkMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.9,
    anisotropy: 0.7,
  });
  const cabinWindowMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.25,
    roughness: 0.12,
    metalness: 0.3,
  });
  const rescueAmberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.8,
    roughness: 0.35,
  });

  // Starship Upper Stage Body (20.5m tall ogive stainless cylinder, skirt base y=0)
  ship.position.y = includeBooster ? 23.6 : 0;

  const shipProfile = [
    new THREE.Vector2(0.0, 0.35),
    new THREE.Vector2(2.15, 0.35),
    new THREE.Vector2(2.15, 13.8),
    new THREE.Vector2(1.92, 15.8),
    new THREE.Vector2(1.38, 17.8),
    new THREE.Vector2(0.68, 19.4),
    new THREE.Vector2(0.18, 20.15),
    new THREE.Vector2(0.0, 20.3),
  ];
  const hull = new THREE.Mesh(new THREE.LatheGeometry(shipProfile, 28), steelMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  ship.add(hull);

  // Black ceramic TPS heatshield along ventral (-Z) half
  const tileBelt = new THREE.Mesh(
    new THREE.CylinderGeometry(2.18, 2.18, 13.4, 24, 1, false, Math.PI * 0.56, Math.PI * 0.88),
    heatTilesMat,
  );
  tileBelt.position.y = 7.1;
  ship.add(tileBelt);

  const noseTileCap = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 16, 12),
    heatTilesMat,
  );
  noseTileCap.scale.set(0.95, 2.45, 0.65);
  noseTileCap.position.set(0, 17.4, -0.78);
  ship.add(noseTileCap);

  // Dorsal (+Z) black methane/LOX transfer raceways & docking collar
  for (const rx of [-0.52, 0.52]) {
    const raceway = new THREE.Mesh(new THREE.BoxGeometry(0.28, 12.2, 0.24), darkMetalMat);
    raceway.position.set(rx, 7.6, 2.12);
    ship.add(raceway);
  }

  // Panoramic forward crew deck windows on dorsal (+Z) upper fuselage
  for (let w = -2; w <= 2; w++) {
    const angle = w * 0.24;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.14), cabinWindowMat);
    win.position.set(Math.sin(angle) * 2.04, 14.35, Math.cos(angle) * 2.04);
    win.rotation.y = angle;
    win.rotation.x = -0.14;
    ship.add(win);
  }

  // Illuminated "RESCUE" beacon strip & boarding hatch + deployable ramp (+Z ventral-dorsal side)
  const rescueBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.18), rescueAmberMat);
  rescueBeacon.position.set(0, 5.4, 2.16);
  ship.add(rescueBeacon);

  const boardingRamp = new THREE.Group();
  boardingRamp.position.set(0, 1.4, 2.12);
  const rampPlank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.14), darkMetalMat);
  rampPlank.position.set(0, 1.3, 0);
  const rampStripL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.16), rescueAmberMat);
  rampStripL.position.set(-0.62, 1.3, 0.02);
  const rampStripR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.16), rescueAmberMat);
  rampStripR.position.set(0.62, 1.3, 0.02);
  boardingRamp.add(rampPlank, rampStripL, rampStripR);
  ship.add(boardingRamp);

  // Articulated Forward & Aft Aerodynamic Flaps
  const makeFlap = (w: number, h: number, side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    const wing = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), heatTilesMat);
    wing.position.set(side * (w * 0.5), 0, 0);
    wing.castShadow = true;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.14, 0.26), trimSteelMat);
    rib.position.set(side * (w * 0.48), 0, 0);
    pivot.add(wing, rib);
    return pivot;
  };

  const fwdFlapL = makeFlap(1.85, 3.2, -1);
  fwdFlapL.position.set(-1.35, 16.5, -0.15);
  fwdFlapL.rotation.z = 0.28;
  const fwdFlapR = makeFlap(1.85, 3.2, 1);
  fwdFlapR.position.set(1.35, 16.5, -0.15);
  fwdFlapR.rotation.z = -0.28;

  const aftFlapL = makeFlap(2.55, 5.4, -1);
  aftFlapL.position.set(-2.05, 3.1, -0.2);
  const aftFlapR = makeFlap(2.55, 5.4, 1);
  aftFlapR.position.set(2.05, 3.1, -0.2);

  ship.add(fwdFlapL, fwdFlapR, aftFlapL, aftFlapR);

  // 4 Telescoping Deployable Landing Legs
  const landingLegs: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const legPivot = new THREE.Group();
    legPivot.position.set(Math.cos(a) * 2.02, 1.35, Math.sin(a) * 2.02);
    legPivot.rotation.y = -a + Math.PI / 2;

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.25, 8), darkMetalMat);
    strut.position.set(0, -0.95, 0.38);
    strut.rotation.x = -0.28;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 10), trimSteelMat);
    pad.position.set(0, -1.95, 0.72);
    legPivot.add(strut, pad);
    legPivot.scale.setScalar(0.01); // Retracted by default; deployed in landing acts
    ship.add(legPivot);
    landingLegs.push(legPivot);
  }

  // 6 Raptor Engines (3 Center Sea-Level + 3 Outer Vacuum Bells) + Methalox Blue-Violet Plumes
  const raptorPlumes: THREE.Mesh[] = [];
  const methaloxOuterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const methaloxCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const engineCoords: Array<[number, number, boolean]> = [
    [0, 0.55, false],
    [-0.52, -0.35, false],
    [0.52, -0.35, false],
    [0, -1.35, true],
    [-1.18, 0.7, true],
    [1.18, 0.7, true],
  ];
  for (const [ex, ez, isVac] of engineCoords) {
    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(isVac ? 0.3 : 0.22, isVac ? 0.62 : 0.4, isVac ? 1.15 : 0.85, 14, 1, true),
      darkMetalMat,
    );
    bell.material.side = THREE.DoubleSide;
    bell.position.set(ex, 0.15, ez);
    ship.add(bell);

    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(isVac ? 0.68 : 0.46, isVac ? 7.2 : 5.6, 14, 1, true),
      methaloxOuterMat,
    );
    plume.rotation.x = Math.PI;
    plume.position.set(ex, -3.1, ez);
    plume.visible = false;

    const core = new THREE.Mesh(new THREE.ConeGeometry(0.24, 3.8, 10, 1, true), methaloxCoreMat);
    core.position.y = -0.9;
    plume.add(core);

    ship.add(plume);
    raptorPlumes.push(plume);
  }

  // Ventral Orange Atmospheric Re-entry Plasma Sheath
  const reentryPlasma = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.55, 15.8, 20, 1, true, Math.PI * 0.5, Math.PI),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  reentryPlasma.position.set(0, 9.2, -0.35);
  reentryPlasma.visible = false;
  ship.add(reentryPlasma);

  group.add(ship);

  // --- OPTIONAL SUPER HEAVY BOOSTER (23.6m tall) ---
  let booster: THREE.Group | null = null;
  const boosterPlumes: THREE.Mesh[] = [];

  if (includeBooster) {
    booster = new THREE.Group();
    const boosterBody = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 22.0, 28), steelMat);
    boosterBody.position.y = 11.0;
    boosterBody.castShadow = true;
    boosterBody.receiveShadow = true;
    booster.add(boosterBody);

    // Hot-staging ring
    const hotStage = new THREE.Mesh(new THREE.CylinderGeometry(2.18, 2.18, 1.6, 28), darkMetalMat);
    hotStage.position.y = 22.8;
    booster.add(hotStage);

    // COPV black raceway spines
    for (const side of [-1, 1]) {
      const chine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 18.0, 0.36), darkMetalMat);
      chine.position.set(side * 2.18, 10.2, 0);
      booster.add(chine);
    }

    // 4 Titanium Waffle Grid Fins
    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * Math.PI * 2 + Math.PI * 0.25;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 1.75), trimSteelMat);
      fin.position.set(Math.cos(a) * 2.95, 20.6, Math.sin(a) * 2.95);
      fin.rotation.y = -a + Math.PI / 2;
      booster.add(fin);
    }

    // 33-Raptor Skirt + Plume Cluster
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.38, 1.4, 24), darkMetalMat);
    skirt.position.y = 0.7;
    booster.add(skirt);

    const boosterPlumeMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const amberPlumeMat = new THREE.MeshBasicMaterial({
      color: 0xfdba74,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const clusterOffsets: Array<[number, number]> = [
      [0, 0],
      [1.35, 0],
      [-1.35, 0],
      [0, 1.35],
      [0, -1.35],
    ];
    for (const [bx, bz] of clusterOffsets) {
      const plume = new THREE.Mesh(new THREE.ConeGeometry(1.15, 11.5, 14, 1, true), boosterPlumeMat);
      plume.rotation.x = Math.PI;
      plume.position.set(bx, -5.6, bz);
      plume.visible = false;

      const core = new THREE.Mesh(new THREE.ConeGeometry(0.55, 7.2, 10, 1, true), amberPlumeMat);
      core.position.y = -1.6;
      plume.add(core);
      booster.add(plume);
      boosterPlumes.push(plume);
    }

    group.add(booster);
  }

  let orbitalTank: THREE.Group | null = null;
  if (includeOrbitalTank) {
    orbitalTank = new THREE.Group();
    orbitalTank.position.set(0, 2.6, -3.45);

    const tankFoamMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.52,
      metalness: 0.24,
    });
    const tankBandMat = new THREE.MeshStandardMaterial({
      color: 0x9a3412,
      roughness: 0.65,
      metalness: 0.22,
    });

    const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 11.4, 20), tankFoamMat);
    tankBody.position.y = 6.2;
    tankBody.castShadow = true;
    const tankNose = new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.8, 20), tankFoamMat);
    tankNose.position.y = 13.3;
    const tankAft = new THREE.Mesh(new THREE.SphereGeometry(1.16, 16, 10), tankBandMat);
    tankAft.scale.set(1, 0.72, 1);
    tankAft.position.y = 0.5;
    const tankStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 1.1, 20), trimSteelMat);
    tankStripe.position.y = 9.2;
    orbitalTank.add(tankBody, tankNose, tankAft, tankStripe);

    for (const cy of [2.4, 9.6]) {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 1.7), darkMetalMat);
      clamp.position.set(0, cy, 1.15);
      orbitalTank.add(clamp);
    }

    ship.add(orbitalTank);
  }

  const thrusterLight = new THREE.PointLight(0x38bdf8, 0, 70, 1.4);
  thrusterLight.position.set(0, -1.8, 0);
  group.add(thrusterLight);

  return {
    group,
    ship,
    booster,
    orbitalTank,
    fwdFlapL,
    fwdFlapR,
    aftFlapL,
    aftFlapR,
    landingLegs,
    boardingRamp,
    raptorPlumes,
    boosterPlumes,
    reentryPlasma,
    thrusterLight,
  };
}

export function createStarbaseTower(textures: GameTextures): StarbaseTowerRig {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.6 });
  const cryoMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.34, metalness: 0.52 });

  // Ground apron with Starbase LZ-01 markings
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(18, 20, 0.8, 36),
    new THREE.MeshStandardMaterial({ map: textures.starbasePadMap, roughness: 0.76, metalness: 0.16 }),
  );
  pad.position.y = 0.4;
  pad.receiveShadow = true;
  group.add(pad);

  // Orbital Launch Mount Ring over Flame Trench
  const olmRing = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.65, 10, 24), darkMat);
  olmRing.rotation.x = Math.PI / 2;
  olmRing.position.set(0, 3.6, 0);
  group.add(olmRing);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 3.4, 8), steelMat);
    leg.position.set(Math.cos(a) * 3.1, 1.9, Math.sin(a) * 3.1);
    leg.castShadow = true;
    group.add(leg);
  }

  // Mechazilla Steel Truss Tower (-8.5m X)
  const tower = new THREE.Group();
  tower.position.set(-8.5, 0.8, 0);
  for (const [cx, cz] of [
    [-2.0, -2.0],
    [2.0, -2.0],
    [-2.0, 2.0],
    [2.0, 2.0],
  ]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 42, 0.55), steelMat);
    col.position.set(cx, 21, cz);
    col.castShadow = true;
    tower.add(col);
  }
  for (let y = 5; y <= 40; y += 5) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.4, 4.4), darkMat);
    deck.position.y = y;
    tower.add(deck);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 4.5, 8), steelMat);
  mast.position.set(0, 44.2, 0);
  const beaconLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  beaconLight.position.set(0, 46.6, 0);
  tower.add(mast, beaconLight);

  // Articulated Chopstick Catch/Stabilizer Arms + Quick Disconnect Arm
  const chopstickL = new THREE.Group();
  chopstickL.position.set(1.8, 25.5, -1.6);
  const armMeshL = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.85, 0.65), steelMat);
  armMeshL.position.set(3.25, 0, -0.6);
  chopstickL.add(armMeshL);

  const chopstickR = new THREE.Group();
  chopstickR.position.set(1.8, 25.5, 1.6);
  const armMeshR = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.85, 0.65), steelMat);
  armMeshR.position.set(3.25, 0, 0.6);
  chopstickR.add(armMeshR);

  const qdArm = new THREE.Group();
  qdArm.position.set(1.8, 30.2, 0);
  const qdBeam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.5, 0.85), darkMat);
  qdBeam.position.set(3.1, 0, 0);
  qdArm.add(qdBeam);

  tower.add(chopstickL, chopstickR, qdArm);
  group.add(tower);

  // Vertical LOX / Methane Cryogenic Tank Farm + Lighting Towers
  for (let t = 0; t < 3; t++) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 11.5, 16), cryoMat);
    tank.position.set(-18 - t * 4.4, 6.1, -11);
    tank.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 10), cryoMat);
    cap.position.set(-18 - t * 4.4, 11.85, -11);
    group.add(tank, cap);
  }

  return { group, chopstickL, chopstickR, qdArm, beaconLight };
}

export function createStarshipCabinInterior(
  textures: GameTextures,
  isSoftwareGl: boolean,
): StarshipCabinRig {
  const group = new THREE.Group();

  const steelWallMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    normalMap: textures.starshipNormal,
    roughness: 0.34,
    metalness: 0.72,
    side: THREE.BackSide,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.75 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.3 });
  const accentAmber = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const cyanScreenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.05,
    roughness: 0.18,
  });
  const seatPadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.22 });
  const seatTrimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.35 });

  // Cylindrical Starship passenger deck floor & ceiling dome
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.28, 32), floorMat);
  floor.position.set(0, -0.14, 0.4);
  floor.receiveShadow = true;
  group.add(floor);

  for (const sx of [-1.25, 1.25]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 7.6), accentAmber);
    strip.position.set(sx, 0.015, 0.4);
    group.add(strip);
  }

  // Curved stainless aft/side hull shell with open forward panoramic viewport arc
  const hullShell = new THREE.Mesh(
    new THREE.CylinderGeometry(5.15, 5.15, 4.4, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16),
    steelWallMat,
  );
  hullShell.position.set(0, 2.2, 0.4);
  group.add(hullShell);

  const ceiling = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.15, 0.35, 32), frameMat);
  ceiling.position.set(0, 4.25, 0.4);
  group.add(ceiling);

  // Glowing overhead LED halo rings
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.055, 8, 36), cyanScreenMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.set(0, 4.02, 0.4);
  group.add(haloRing);

  // Lower forward apron + upper brow + tall panoramic viewport mullions (z ~ -4.3)
  const lowerApron = new THREE.Mesh(
    new THREE.CylinderGeometry(5.15, 5.15, 1.05, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    frameMat,
  );
  lowerApron.material.side = THREE.DoubleSide;
  lowerApron.position.set(0, 0.52, 0.4);
  group.add(lowerApron);

  const upperBrow = new THREE.Mesh(
    new THREE.CylinderGeometry(4.85, 5.15, 0.95, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    frameMat,
  );
  upperBrow.material.side = THREE.DoubleSide;
  upperBrow.position.set(0, 3.65, 0.4);
  group.add(upperBrow);

  for (const a of [-0.95, -0.45, 0.45, 0.95]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.22), frameMat);
    mullion.position.set(Math.sin(a) * 5.05, 2.15, 0.4 - Math.cos(a) * 5.05);
    mullion.rotation.y = -a;
    group.add(mullion);
  }

  // Forward Pilot Avionics Console & Holographic Earth-Return Trajectory Map
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.88, 1.15), frameMat);
  consoleBase.position.set(0, 0.44, -3.15);
  group.add(consoleBase);

  const consoleScreens: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.07), cyanScreenMat.clone());
    scr.position.set(i * 1.25, 1.04, -2.95);
    scr.rotation.x = -0.38;
    group.add(scr);
    consoleScreens.push(scr);
  }

  const holoJupiter = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), accentAmber);
  holoJupiter.position.set(-0.75, 1.48, -2.65);
  const holoEarth = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), cyanScreenMat);
  holoEarth.position.set(0.75, 1.48, -2.65);
  const holoArc = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8), cyanScreenMat);
  holoArc.rotation.z = Math.PI / 2;
  holoArc.position.set(0, 1.48, -2.65);
  const holoShipMarker = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), accentAmber);
  holoShipMarker.rotation.z = -Math.PI / 2;
  holoShipMarker.position.set(0, 1.54, -2.65);
  group.add(holoJupiter, holoEarth, holoArc, holoShipMarker);

  // Exterior planets seen outside the panoramic Starship viewports
  const exteriorJupiter = new THREE.Mesh(
    new THREE.SphereGeometry(14, 32, 24),
    new THREE.MeshStandardMaterial({ map: textures.jupiterMap, roughness: 0.78 }),
  );
  exteriorJupiter.position.set(-28, 8, -78);
  group.add(exteriorJupiter);

  const exteriorEarth = new THREE.Mesh(
    new THREE.SphereGeometry(18, 36, 26),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.74 }),
  );
  exteriorEarth.position.set(14, -4, -95);
  exteriorEarth.add(createAtmosphereHalo(19.2, 0x38bdf8));
  group.add(exteriorEarth);

  // Re-entry orange plasma streaks framing the windows (activated during Earth re-entry)
  const reentryGlowMeshes: THREE.Mesh[] = [];
  const plasmaGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: isSoftwareGl ? 0.45 : 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (const [px, py, pz, ry] of [
    [-3.6, 2.2, -4.4, 0.45],
    [3.6, 2.2, -4.4, -0.45],
    [0, 3.1, -4.9, 0],
  ]) {
    const streak = new THREE.Mesh(new THREE.SphereGeometry(1.85, 12, 10), plasmaGlowMat);
    streak.scale.set(1.6, 0.42, 0.35);
    streak.position.set(px, py, pz);
    streak.rotation.y = ry;
    streak.visible = false;
    group.add(streak);
    reentryGlowMeshes.push(streak);
  }

  // Helper to construct a high-back Rescue Starship acceleration seat
  const buildSeat = (pos: THREE.Vector3, rotY = 0) => {
    const seat = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.34, 10), frameMat);
    ped.position.y = 0.17;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.68), seatPadMat);
    cushion.position.set(0, 0.42, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.05, 0.18), seatPadMat);
    back.position.set(0, 0.92, 0.28);
    back.rotation.x = 0.12;
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.16), seatTrimMat);
    headrest.position.set(0, 1.5, 0.34);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.56), seatTrimMat);
    armL.position.set(-0.38, 0.66, 0.04);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.56), seatTrimMat);
    armR.position.set(0.38, 0.66, 0.04);
    seat.add(ped, cushion, back, headrest, armL, armR);
    seat.position.copy(pos);
    seat.rotation.y = rotY;
    group.add(seat);
  };

  // Pilot console seat + 5 squadmate seats + center-rear Player Rescue Seat
  const pilotSeatPos = new THREE.Vector3(0.95, 0, -2.05);
  buildSeat(pilotSeatPos, 0.14);

  const seatPositions = [
    new THREE.Vector3(-2.35, 0, -0.55), // CaseOh (front-left)
    new THREE.Vector3(2.35, 0, -0.55),  // Joe (front-right)
    new THREE.Vector3(-1.85, 0, 1.35),  // Darrin (mid-left)
    new THREE.Vector3(1.85, 0, 1.35),   // KreekCraft (mid-right)
    new THREE.Vector3(-1.05, 0, -2.05), // O Algo (co-pilot left)
  ];
  seatPositions.forEach((p, idx) => buildSeat(p, idx % 2 === 0 ? -0.18 : 0.18));

  const playerSeatPos = new THREE.Vector3(0, 0, 0.85);
  buildSeat(playerSeatPos, 0);

  const cabinLight = new THREE.PointLight(0xe0f2fe, 1.55, 16);
  cabinLight.position.set(0, 3.6, 0.2);
  const consoleLight = new THREE.PointLight(0x38bdf8, 1.15, 10);
  consoleLight.position.set(0, 1.8, -2.4);
  const plasmaLight = new THREE.PointLight(0xf97316, 0, 18);
  plasmaLight.position.set(0, 2.3, -4.2);
  group.add(cabinLight, consoleLight, plasmaLight);

  return {
    group,
    seatPositions,
    pilotSeatPos,
    playerSeatPos,
    holoEarth,
    holoJupiter,
    holoShipMarker,
    reentryGlowMeshes,
    plasmaLight,
    consoleScreens,
    exteriorEarth,
    exteriorJupiter,
  };
}

export function createRescueCommander(
  textures: GameTextures,
  isSoftwareGl: boolean,
): SquadActorRig {
  // Reuse Joe's base rig geometry and customize helmet/visor & torso accent to Earth Rescue Gold/White
  const rig = createSquadMember('joe', textures, isSoftwareGl);
  const goldVisorMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.9,
    clearcoat: isSoftwareGl ? 0 : 1.0,
  });
  const rescuePatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.1, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.8 }),
  );
  rescuePatch.position.set(0, 1.48, 0.24);
  rig.group.add(rescuePatch);

  rig.head.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat && mat.color && mat.color.getHex() === 0x7dd3fc) {
        m.material = goldVisorMat;
      }
    }
  });
  return rig;
}

export function createMarsBaseStructure(
  textures: GameTextures,
  isSoftwareGl: boolean,
): MarsBaseStructureRig {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.34,
    metalness: 0.62,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.78,
  });
  const orangeTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xc2410c,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const domeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.12,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 0.48,
    clearcoat: isSoftwareGl ? 0 : 0.9,
  });

  // Base foundation plinth
  const foundation = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 12.8, 0.9, 8),
    new THREE.MeshStandardMaterial({ map: textures.marsBaseDeckMap, roughness: 0.65, metalness: 0.28 }),
  );
  foundation.position.y = 0.45;
  foundation.receiveShadow = true;
  group.add(foundation);

  // Translucent Geodesic Habitat Dome
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeGlassMat,
  );
  domeShell.position.y = 0.85;
  group.add(domeShell);

  // Structural geodesic arches & glowing base ring
  const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.22, 8, 24), darkMetalMat);
  baseCollar.rotation.x = Math.PI / 2;
  baseCollar.position.y = 1.0;
  group.add(baseCollar);

  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(7.28, 0.1, 6, 24, Math.PI), titaniumMat);
    rib.position.y = 0.85;
    rib.rotation.y = (i / 6) * Math.PI;
    group.add(rib);
  }

  // Glowing interior bio-reactor core visible through dome
  const coreColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 4.4, 12), cyanGlowMat);
  coreColumn.position.y = 3.0;
  const hydroRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.38, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.65 }),
  );
  hydroRing.rotation.x = Math.PI / 2;
  hydroRing.position.y = 1.65;
  group.add(coreColumn, hydroRing);

  // 3 Pressurized Radial Habitat Wings + Illuminated Airlock Hatches
  for (let w = 0; w < 3; w++) {
    const a = w === 0 ? 0 : w === 1 ? Math.PI * 0.68 : -Math.PI * 0.68;
    const wing = new THREE.Group();
    wing.rotation.y = a;

    const module = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 5.2), titaniumMat);
    module.position.set(0, 1.9, 8.6);
    module.castShadow = true;
    module.receiveShadow = true;

    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.32, 5.4), darkMetalMat);
    roof.position.set(0, 3.4, 8.6);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.28), orangeTrimMat);
    doorFrame.position.set(0, 1.65, 11.25);

    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 0.16), cyanGlowMat);
    doorGlass.position.set(0, 1.65, 11.32);

    wing.add(module, roof, doorFrame, doorGlass);
    group.add(wing);
  }

  // Tall Reactor Spire & Rotating Comms Radar Dish
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 8.5, 12), darkMetalMat);
  spire.position.set(-4.8, 4.7, -4.8);
  spire.castShadow = true;
  const dishPivot = new THREE.Group();
  dishPivot.position.set(-4.8, 9.2, -4.8);
  const dish = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.65, 16, 1, true), titaniumMat);
  dish.material.side = THREE.DoubleSide;
  dish.rotation.x = Math.PI * 0.36;
  dishPivot.add(dish);
  group.add(spire, dishPivot);

  // Winged Martian Solar Array Farm flanking base
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a6e,
    roughness: 0.24,
    metalness: 0.78,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
  });
  for (const sx of [-11.5, 11.5]) {
    for (const sz of [-3.5, 1.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.6, 8), darkMetalMat);
      post.position.set(sx, 0.8, sz);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 2.4), solarMat);
      panel.position.set(sx, 1.7, sz);
      panel.rotation.x = 0.38;
      panel.castShadow = true;
      group.add(post, panel);
    }
  }

  // 4 Automated Perimeter Defense Turret Pylons around foundation
  for (const [tx, tz, yaw] of [
    [-9.2, 7.6, -0.45],
    [9.2, 7.6, 0.45],
    [-9.2, -7.6, -2.65],
    [9.2, -7.6, 2.65],
  ]) {
    const turret = new THREE.Group();
    turret.position.set(tx, 0.9, tz);
    turret.rotation.y = yaw;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.4, 8), darkMetalMat);
    ped.position.y = 0.7;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.9), titaniumMat);
    head.position.y = 1.6;
    const barrelL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 8), darkMetalMat);
    barrelL.rotation.x = Math.PI / 2;
    barrelL.position.set(-0.18, 1.6, 0.72);
    const barrelR = barrelL.clone();
    barrelR.position.x = 0.18;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), cyanGlowMat);
    eye.position.set(0, 1.66, 0.48);
    turret.add(ped, head, barrelL, barrelR, eye);
    group.add(turret);
  }

  // Cryo-LOX & Methane Storage Spheres on West Pad
  for (const tz of [-7.5, -5.0]) {
    const tank = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), titaniumMat);
    tank.position.set(-12.6, 1.55, tz);
    tank.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 6, 18), orangeTrimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(-12.6, 1.55, tz);
    group.add(tank, collar);
  }

  // Parked 6-Wheel Ares Mars Exploration Rover near East Wing
  const rover = new THREE.Group();
  rover.position.set(10.8, 0.52, 6.2);
  rover.rotation.y = -0.55;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.58, 2.6), titaniumMat);
  chassis.position.y = 0.35;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 1.25), darkMetalMat);
  cab.position.set(0, 0.92, 0.48);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.36, 0.12), cyanGlowMat);
  visor.position.set(0, 0.94, 1.1);
  const mastCam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), titaniumMat);
  mastCam.position.set(-0.45, 1.35, -0.55);
  const mastHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.22), cyanGlowMat);
  mastHead.position.set(-0.45, 1.85, -0.52);
  rover.add(chassis, cab, visor, mastCam, mastHead);
  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-0.95, 0, 0.95]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12), darkMetalMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, -0.1, wz);
      rover.add(wheel);
    }
  }
  group.add(rover);

  const beaconLight = new THREE.PointLight(0x38bdf8, 2.6, 28);
  beaconLight.position.set(0, 6.2, 0);
  group.add(beaconLight);

  return { group, radarDish: dishPivot, beaconLight, domeShell };
}

export function createMarsShipTasksInterior(
  textures: GameTextures,
  isSoftwareGl: boolean,
): MarsShipTasksRig {
  const group = new THREE.Group();

  const hullWallMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    normalMap: textures.starshipNormal,
    roughness: 0.32,
    metalness: 0.76,
    side: THREE.BackSide,
  });
  const extSteelMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    normalMap: textures.starshipNormal,
    roughness: 0.28,
    metalness: 0.84,
  });
  const tpsBlackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.82, metalness: 0.18 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.74 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.marsBaseDeckMap,
    roughness: 0.62,
    metalness: 0.32,
  });
  const grateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.8 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });

  // --- PART 1: INSIDE BIG MARS STARSHIP CABIN (x: -4.2..4.2, z: -5.0..4.0) ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 9.2), floorMat);
  floor.position.set(0, -0.14, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  for (const sx of [-1.35, 1.35]) {
    const guide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 8.6), cyanMat);
    guide.position.set(sx, 0.015, -0.5);
    group.add(guide);
  }

  // Curved / ribbed interior hull shell + roof
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.28, 9.0), trimMat);
  ceiling.position.set(0, 3.85, -0.5);
  group.add(ceiling);

  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.9, 9.0), hullWallMat);
    wall.position.set(side * 4.25, 1.9, -0.5);
    group.add(wall);
    for (let rz = -4.2; rz <= 3.6; rz += 1.95) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.85, 0.24), trimMat);
      rib.position.set(side * 4.02, 1.9, rz);
      group.add(rib);
    }
  }

  // Forward Panoramic Mars Viewports (z = -5.0)
  const fwdApron = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.05, 0.4), trimMat);
  fwdApron.position.set(0, 0.52, -5.05);
  const fwdBrow = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.75, 0.45), trimMat);
  fwdBrow.position.set(0, 3.45, -5.05);
  group.add(fwdApron, fwdBrow);
  for (const mx of [-3.6, -1.45, 1.45, 3.6]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.35, 0.26), trimMat);
    mullion.position.set(mx, 2.15, -5.02);
    group.add(mullion);
  }

  // Forward Pilot Console
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.88, 1.05), trimMat);
  consoleBase.position.set(0, 0.44, -4.15);
  group.add(consoleBase);
  const consoleScreens: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.5, 0.08), cyanMat.clone());
    scr.position.set(i * 1.28, 1.04, -3.95);
    scr.rotation.x = -0.35;
    group.add(scr);
    consoleScreens.push(scr);
  }

  // Aft Airlock Bulkhead with WIDE OPEN EVA DOORWAY (x: -1.55..1.55, z = 4.0)
  for (const side of [-1, 1]) {
    const wallWing = new THREE.Mesh(new THREE.BoxGeometry(2.85, 3.9, 0.36), trimMat);
    wallWing.position.set(side * 2.95, 1.95, 4.0);
    group.add(wallWing);
  }
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.15, 0.36), trimMat);
  doorHeader.position.set(0, 3.3, 4.0);
  const doorGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.75, 0.42), amberMat);
  doorGlowL.position.set(-1.52, 1.38, 4.0);
  const doorGlowR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.75, 0.42), amberMat);
  doorGlowR.position.set(1.52, 1.38, 4.0);
  group.add(doorHeader, doorGlowL, doorGlowR);

  // Crew lounge / transit seats & side cryo-bunk alcoves + overhead strip lights
  const seatPositions = [
    new THREE.Vector3(-1.45, 0, -2.5),
    new THREE.Vector3(1.45, 0, -2.5),
    new THREE.Vector3(-1.55, 0, 0.85),
    new THREE.Vector3(1.55, 0, 0.85),
    new THREE.Vector3(0.0, 0, 2.15),
  ];

  const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
  for (const sp of seatPositions) {
    const seat = new THREE.Group();
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.4, 0.68), seatMat);
    sBase.position.y = 0.2;
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.08, 0.18), seatMat);
    sBack.position.set(0, 0.8, 0.26);
    seat.add(sBase, sBack);
    seat.position.copy(sp);
    group.add(seat);
  }

  // Crew gear lockers, cryo-bunk panels & overhead light strips inside Starship
  const kaptonFoilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.9 });
  for (const side of [-1, 1]) {
    const bunkWall = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.2, 2.35), trimMat);
    bunkWall.position.set(side * 3.75, 1.15, 1.45);
    const screenBay = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 1.45), cyanMat);
    screenBay.position.set(side * 3.33, 1.48, 1.45);
    const ceilingStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 7.2), cyanMat);
    ceilingStrip.position.set(side * 1.9, 3.68, -0.5);
    group.add(bunkWall, screenBay, ceilingStrip);
  }

  // Airlock threshold caution bars
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.04, 0.45), amberMat);
  threshold.position.set(0, 0.02, 4.0);
  group.add(threshold);

  // --- PART 2: OUTSIDE BIG STARSHIP EVA HULL & AFT RAPTOR ENGINE GANTRY (z: 4.0..11.8) ---
  // Main EVA Space Catwalk Deck extending out of the airlock into open deep space!
  const evaBridge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 8.2), grateMat);
  evaBridge.position.set(0, -0.12, 8.0);
  group.add(evaBridge);

  // EVA catwalk grating ribs & yellow kickplates
  for (let gz = 4.6; gz <= 11.4; gz += 0.85) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.04, 0.14), trimMat);
    rib.position.set(0, 0.015, gz);
    group.add(rib);
  }
  const kickL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 7.8), amberMat);
  kickL.position.set(-2.72, 0.08, 7.9);
  const kickR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 3.8), amberMat);
  kickR.position.set(2.72, 0.08, 9.9);
  group.add(kickL, kickR);

  // Starboard exterior hull inspection platform & massive curved Starship exterior flank + black TPS tiles
  const sideWalk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 4.6), grateMat);
  sideWalk.position.set(2.9, -0.12, 6.2);
  group.add(sideWalk);

  const extHullSection = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 4.4, 24, 1, false, 0, Math.PI), extSteelMat);
  extHullSection.rotation.z = Math.PI / 2;
  extHullSection.rotation.y = Math.PI / 2;
  extHullSection.position.set(5.45, 1.5, 6.2);
  const extTpsPanel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.4, 4.8), tpsBlackMat);
  extTpsPanel.position.set(3.95, 1.35, 6.2);
  const extFlap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 0.25), tpsBlackMat);
  extFlap.position.set(3.55, 1.6, 8.3);
  extFlap.rotation.y = 0.28;
  group.add(extHullSection, extTpsPanel, extFlap);

  // Exposed Giant Aft 6-Raptor Engine Cluster mounted at z = 11.95 facing back along EVA catwalk
  const engineSkirt = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.3, 1.6, 24), extSteelMat);
  engineSkirt.rotation.x = Math.PI / 2;
  engineSkirt.position.set(0, 1.9, 12.6);
  group.add(engineSkirt);

  // Golden Kapton turbopump propellant manifolds & aft floodlights
  for (const mx of [-1.25, 0, 1.25]) {
    const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 10), kaptonFoilMat);
    manifold.position.set(mx, 2.1, 11.98);
    group.add(manifold);
  }

  const engineLayout: Array<[number, number, boolean]> = [
    [0, 1.85, false],
    [-0.65, 1.05, false],
    [0.65, 1.05, false],
    [0, 3.25, true],
    [-1.45, 1.8, true],
    [1.45, 1.8, true],
  ];
  for (const [ex, ey, isVac] of engineLayout) {
    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(isVac ? 0.34 : 0.24, isVac ? 0.68 : 0.44, isVac ? 1.1 : 0.8, 16, 1, true),
      tpsBlackMat,
    );
    bell.material.side = THREE.DoubleSide;
    bell.rotation.x = -Math.PI / 2;
    bell.position.set(ex, ey, 11.65);
    const glowCore = new THREE.Mesh(
      new THREE.SphereGeometry(isVac ? 0.24 : 0.18, 10, 10),
      cyanMat,
    );
    glowCore.position.set(ex, ey, 11.78);
    group.add(bell, glowCore);
  }

  // EVA Safety Handrails & Glowing Tether Beacons along catwalk perimeter
  const buildRail = (x: number, y: number, z: number, lenX: number, lenZ: number) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.06, lenX), 0.06, Math.max(0.06, lenZ)), cyanMat);
    bar.position.set(x, y, z);
    group.add(bar);
  };
  buildRail(-2.75, 1.02, 7.9, 0.06, 7.8);
  buildRail(4.15, 1.02, 6.2, 0.06, 4.4);
  buildRail(2.75, 1.02, 9.9, 0.06, 3.8);

  // Exterior Planets visible outside forward window AND outside EVA catwalk!
  const exteriorMars = new THREE.Mesh(
    new THREE.SphereGeometry(22, 36, 26),
    new THREE.MeshStandardMaterial({ map: textures.marsMap, roughness: 0.78 }),
  );
  exteriorMars.position.set(6, 4, -76);
  exteriorMars.add(createAtmosphereHalo(23.5, 0xf97316));
  group.add(exteriorMars);

  const exteriorEarth = new THREE.Mesh(
    new THREE.SphereGeometry(9, 28, 20),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.74 }),
  );
  exteriorEarth.position.set(-24, 12, 72);
  exteriorEarth.add(createAtmosphereHalo(9.8, 0x38bdf8));
  group.add(exteriorEarth);

  // --- 6 INTERACTIVE CHAPTER 2 STARSHIP + EVA STATIONS ---
  const buildCh2ShipStation = (
    id: ShuttleTaskId,
    pos: [number, number, number],
    accentHex: number,
  ): CabinStationRig => {
    const stGroup = new THREE.Group();
    stGroup.position.set(pos[0], 0, pos[2]);

    const statusMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.036, 8, 28), statusMat);
    holoRing.rotation.x = Math.PI / 2;
    holoRing.position.y = 0.06;
    stGroup.add(holoRing);

    const beaconLight = new THREE.PointLight(accentHex, 1.25, 6.0);
    beaconLight.position.set(0, 1.85, 0);
    stGroup.add(beaconLight);

    const animParts: THREE.Object3D[] = [];
    if (id === 'ch2_nav_course') {
      // Forward Starship Holo-Bridge Pedestal with mini Mars & Trajectory Arc
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.9, 12), trimMat);
      ped.position.set(0, 0.45, -0.35);
      const marsOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.7 }),
      );
      marsOrb.position.set(0, 1.38, -0.35);
      const orbitArc = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.024, 6, 28), statusMat);
      orbitArc.position.set(0, 1.38, -0.35);
      orbitArc.rotation.x = 0.9;
      stGroup.add(ped, marsOrb, orbitArc);
      animParts.push(marsOrb, orbitArc);
    } else if (id === 'ch2_eat') {
      // Galley counter with Mars ration meal packs & hydration dispenser
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 1.8), trimMat);
      counter.position.set(-0.55, 0.52, 0);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.72), statusMat);
      tray.position.set(-0.35, 1.1, 0);
      const dispenser = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 12), trimMat);
      dispenser.position.set(-0.75, 1.4, -0.45);
      stGroup.add(counter, tray, dispenser);
      animParts.push(tray);
    } else if (id === 'ch2_seed') {
      // Hydroponic Mars Botanical Seed Dome with growing green sprouts!
      const podBase = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.92, 16), trimMat);
      podBase.position.set(0.35, 0.46, 0);
      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 0.14, 16),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 }),
      );
      soil.position.set(0.35, 0.94, 0);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshPhysicalMaterial({
          color: 0x6ee7b7,
          transparent: true,
          opacity: isSoftwareGl ? 0.32 : 0.42,
          roughness: 0.1,
        }),
      );
      dome.position.set(0.35, 0.96, 0);
      stGroup.add(podBase, soil, dome);

      const sproutMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.45 });
      for (const [sx, sz] of [
        [0.22, -0.18],
        [0.48, 0.16],
        [0.35, -0.02],
      ]) {
        const stem = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 6), sproutMat);
        stem.position.set(sx, 1.18, sz);
        stem.scale.y = 0.18;
        stGroup.add(stem);
        animParts.push(stem);
      }
    } else if (id === 'ch2_inspect_parts') {
      // Diagnostic Hull & Thermal Shield Scanner
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.5, 0.28), trimMat);
      post.position.set(0.7, 0.75, 0);
      const scanBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 2.2), statusMat);
      scanBar.position.set(1.25, 1.25, 0);
      stGroup.add(post, scanBar);
      animParts.push(scanBar);
    } else if (id === 'ch2_eva_solar') {
      // Port EVA Deployable Solar Wing & Deep-Space Relay Beacon
      const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.35, 10), trimMat);
      stanchion.position.set(-0.75, 0.68, 0);
      const wingPivot = new THREE.Group();
      wingPivot.position.set(-0.85, 1.35, 0);
      const solarWingMat = new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0x0369a1,
        emissiveIntensity: 0.45,
        metalness: 0.8,
        roughness: 0.2,
      });
      const wingPanel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.25), solarWingMat);
      wingPanel.position.set(-1.35, 0, 0);
      wingPivot.rotation.z = -1.25; // Folded down initially, unfolds outward as progress reaches 100%
      wingPivot.add(wingPanel);
      const relayHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), statusMat);
      relayHead.position.set(-0.75, 1.72, 0);
      stGroup.add(stanchion, wingPivot, relayHead);
      animParts.push(wingPivot, relayHead);
    } else {
      // Aft Engine Gantry Holographic Diagnostic Rings
      const podium = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.55), trimMat);
      podium.position.set(0, 0.48, 0.25);
      const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 24), statusMat);
      scanRing.position.set(0, 1.55, 0.65);
      stGroup.add(podium, scanRing);
      animParts.push(scanRing);
    }

    group.add(stGroup);
    return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
  };

  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {
    ch2_nav_course: buildCh2ShipStation('ch2_nav_course', [0, 1.15, -3.15], 0x06b6d4),
    ch2_eat: buildCh2ShipStation('ch2_eat', [-2.65, 1.25, -1.65], 0xf59e0b),
    ch2_seed: buildCh2ShipStation('ch2_seed', [2.65, 1.25, -1.35], 0x10b981),
    ch2_inspect_parts: buildCh2ShipStation('ch2_inspect_parts', [1.65, 1.25, 6.2], 0x38bdf8),
    ch2_eva_solar: buildCh2ShipStation('ch2_eva_solar', [-1.95, 1.25, 7.6], 0xa855f7),
    ch2_inspect_engine: buildCh2ShipStation('ch2_inspect_engine', [0, 1.25, 10.6], 0xef4444),
  };

  const cabinLight = new THREE.PointLight(0xe0f2fe, 1.45, 14);
  cabinLight.position.set(0, 3.3, -0.5);
  const evaLight = new THREE.PointLight(0x7dd3fc, 1.4, 15);
  evaLight.position.set(0, 3.2, 8.6);
  group.add(cabinLight, evaLight);

  return { group, seatPositions, consoleScreens, stations, exteriorMars, exteriorEarth };
}

export function createMarsBaseInterior(
  textures: GameTextures,
  isSoftwareGl: boolean,
): MarsBaseInteriorRig {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.68 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.45 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.marsBaseDeckMap,
    roughness: 0.58,
    metalness: 0.34,
  });
  const domeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: isSoftwareGl ? 0.16 : 0.22,
    roughness: 0.08,
    side: THREE.BackSide,
  });

  // Octagonal futuristic Mars Habitat Dome Floor (radius ~6.8m)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 6.9, 0.3, 8), floorMat);
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  group.add(floor);

  const perimeterRing = new THREE.Mesh(new THREE.TorusGeometry(6.75, 0.25, 8, 8), titaniumMat);
  perimeterRing.rotation.x = Math.PI / 2;
  perimeterRing.position.y = 0.25;
  group.add(perimeterRing);

  // Translucent dome overhead + geodesic ribs + glowing status strips
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.0, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeGlassMat);
  group.add(dome);

  const domeRibGlows: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(6.95, 0.11, 6, 28, Math.PI), titaniumMat);
    rib.rotation.y = (i / 4) * Math.PI;
    group.add(rib);

    const glowStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 12.6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.0 }),
    );
    glowStrip.position.y = 0.03;
    glowStrip.rotation.y = (i / 4) * Math.PI;
    group.add(glowStrip);
    domeRibGlows.push(glowStrip);
  }

  // Visible Outside Mars Panorama (red terrain ring, jagged cliffs, and landed Mars Starship silhouette!)
  const outsideMarsFloor = new THREE.Mesh(
    new THREE.RingGeometry(7.0, 95, 36),
    new THREE.MeshStandardMaterial({ map: textures.marsMap, roughness: 0.85, metalness: 0.05 }),
  );
  outsideMarsFloor.rotation.x = -Math.PI / 2;
  outsideMarsFloor.position.y = -0.25;
  group.add(outsideMarsFloor);

  for (let c = 0; c < 14; c++) {
    const a = (c / 14) * Math.PI * 2;
    const dist = 28 + (c % 3) * 12;
    const cliff = new THREE.Mesh(
      new THREE.ConeGeometry(4.2 + (c % 3) * 1.4, 12 + (c % 4) * 4, 5),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 }),
    );
    cliff.position.set(Math.cos(a) * dist, 5.2, Math.sin(a) * dist);
    group.add(cliff);
  }

  // Landed Starship silhouette + exterior Mars Rover & floodlight towers visible outside viewport
  const extShip = createStarshipModel(textures, isSoftwareGl, { includeBooster: false });
  extShip.group.position.set(16, 1.5, -18);
  extShip.landingLegs.forEach((l) => l.scale.setScalar(1));
  group.add(extShip.group);

  const extRover = new THREE.Group();
  extRover.position.set(-10.5, 0.25, -10.5);
  extRover.rotation.y = 0.72;
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 2.2), titaniumMat);
  rBody.position.y = 0.45;
  const rCab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 1.0), darkMat);
  rCab.position.set(0, 0.92, 0.35);
  extRover.add(rBody, rCab);
  for (const wx of [-0.82, 0.82]) {
    for (const wz of [-0.78, 0, 0.78]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.05, wz);
      extRover.add(w);
    }
  }
  group.add(extRover);

  // Interior Ares-01 Mars Base Detailings: 2 Hydroponic Planter Beds with UV Grow-Lamps & Habitat Crates
  const hydroSoilMat = new THREE.MeshStandardMaterial({ color: 0x5c2410, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.35 });
  const uvLampMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.25 });
  for (const [px, pz, rot] of [
    [-2.4, 2.8, 0.6],
    [2.4, -2.8, -0.6],
  ]) {
    const planter = new THREE.Group();
    planter.position.set(px, 0, pz);
    planter.rotation.y = rot;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.72), titaniumMat);
    bed.position.y = 0.31;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.58), hydroSoilMat);
    soil.position.y = 0.63;
    planter.add(bed, soil);
    for (let g = -2; g <= 2; g++) {
      const plant = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 6), leafMat);
      plant.position.set(g * 0.26, 0.8, (g % 2) * 0.1);
      planter.add(plant);
    }
    const barL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 6), darkMat);
    barL.position.set(-0.62, 1.0, 0);
    const barR = barL.clone();
    barR.position.x = 0.62;
    const uvTube = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.1), uvLampMat);
    uvTube.position.y = 1.38;
    planter.add(barL, barR, uvTube);
    group.add(planter);
  }

  // Pressurized perimeter conduit pipes & hazard supply crates inside dome
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.5 });
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2 + Math.PI / 8;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.8, 8), pipeMat);
    seg.rotation.z = Math.PI / 2;
    seg.rotation.y = a + Math.PI / 2;
    seg.position.set(Math.cos(a) * 6.3, 0.52, Math.sin(a) * 6.3);
    group.add(seg);
  }

  // 6 Interactive Ares-01 Mars Base Stations
  const buildBaseStation = (
    id: ShuttleTaskId,
    pos: [number, number, number],
    accentHex: number,
  ): CabinStationRig => {
    const stGroup = new THREE.Group();
    stGroup.position.set(pos[0], 0, pos[2]);
    const statusMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.038, 8, 28), statusMat);
    holoRing.rotation.x = Math.PI / 2;
    holoRing.position.y = 0.06;
    stGroup.add(holoRing);

    const beaconLight = new THREE.PointLight(accentHex, 1.35, 7);
    beaconLight.position.set(0, 1.9, 0);
    stGroup.add(beaconLight);

    const animParts: THREE.Object3D[] = [];
    if (id === 'base_power') {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 2.4, 12), statusMat);
      core.position.y = 1.25;
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 24), statusMat);
      ringA.position.y = 1.45;
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 8, 24), statusMat);
      ringB.position.y = 1.45;
      ringB.rotation.y = Math.PI / 3;
      stGroup.add(core, ringA, ringB);
      animParts.push(ringA, ringB);
    } else if (id === 'base_water') {
      // NW Cryo-Water Extractor Tank with translucent vessel, glowing liquid column & spinning turbine
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.65, 14), darkMat);
      base.position.y = 0.32;
      const vessel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 1.55, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: isSoftwareGl ? 0.32 : 0.42,
          roughness: 0.1,
        }),
      );
      vessel.position.y = 1.4;
      const waterCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.2, 12), statusMat);
      waterCore.position.y = 1.3;
      const turbine = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.14), titaniumMat);
      turbine.position.y = 1.35;
      stGroup.add(base, vessel, waterCore, turbine);
      animParts.push(turbine, waterCore);
    } else if (id === 'base_airlock') {
      const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.5, 2.2), darkMat);
      bulkhead.position.set(-0.9, 1.25, 0);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16), statusMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(-0.38, 1.35, 0);
      stGroup.add(bulkhead, wheel);
      animParts.push(wheel);
    } else if (id === 'base_armory') {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 2.3), darkMat);
      rack.position.set(0.9, 1.2, 0);
      const weaponGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 1.3), statusMat);
      weaponGlow.position.set(0.45, 1.35, 0);
      const doorA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.0), titaniumMat);
      doorA.position.set(0.38, 1.15, -0.52);
      const doorB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.0), titaniumMat);
      doorB.position.set(0.38, 1.15, 0.52);
      stGroup.add(rack, weaponGlow, doorA, doorB);
      animParts.push(doorA, doorB);
    } else if (id === 'base_turrets') {
      // SE Automated Perimeter Defense Console with Holographic Target Ring & Twin Elevating Barrels
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.88), darkMat);
      ped.position.y = 0.52;
      const turretPivot = new THREE.Group();
      turretPivot.position.set(0, 1.28, 0);
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.48), titaniumMat);
      const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 8), statusMat);
      bL.rotation.x = Math.PI / 2;
      bL.position.set(-0.12, 0.02, 0.35);
      const bR = bL.clone();
      bR.position.x = 0.12;
      turretPivot.add(housing, bL, bR);
      const targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.024, 6, 24), statusMat);
      targetRing.rotation.x = Math.PI / 2;
      targetRing.position.y = 1.62;
      stGroup.add(ped, turretPivot, targetRing);
      animParts.push(turretPivot, targetRing);
    } else {
      // base_radar
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.65, 0.92, 16), darkMat);
      table.position.y = 0.46;
      const marsHolo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), statusMat);
      marsHolo.position.y = 1.42;
      const sweepRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 6, 24), statusMat);
      sweepRing.rotation.x = Math.PI / 2;
      sweepRing.position.y = 1.38;
      stGroup.add(table, marsHolo, sweepRing);
      animParts.push(marsHolo, sweepRing);
    }

    group.add(stGroup);
    return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
  };

  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {
    base_power: buildBaseStation('base_power', [0, 1.25, -3.4], 0x38bdf8),
    base_water: buildBaseStation('base_water', [-3.1, 1.25, -2.5], 0x06b6d4),
    base_airlock: buildBaseStation('base_airlock', [-4.4, 1.25, 0.2], 0x10b981),
    base_armory: buildBaseStation('base_armory', [4.4, 1.25, 0.2], 0xf59e0b),
    base_turrets: buildBaseStation('base_turrets', [3.1, 1.25, 2.75], 0xa855f7),
    base_radar: buildBaseStation('base_radar', [0, 1.25, 4.1], 0xef4444),
  };

  const mainLight = new THREE.PointLight(0xe0f2fe, 1.65, 18);
  mainLight.position.set(0, 5.2, 0);
  const alarmLight = new THREE.PointLight(0xef4444, 0, 22);
  alarmLight.position.set(0, 4.4, 0);
  group.add(mainLight, alarmLight);

  return { group, stations, alarmLight, domeRibGlows };
}

export function createAstroFighter(
  accentHex: number,
  textures: GameTextures,
  isSoftwareGl: boolean,
): AstroFighterRig {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    roughness: 0.3,
    metalness: 0.78,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.8,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.45,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: isSoftwareGl ? 0.65 : 0.82,
  });
  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const corePlumeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Forward fuselage (+Z nose)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 2.7, 10), hullMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0, 0.2);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 10), hullMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.02, 2.1);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), canopyMat);
  cockpit.scale.set(0.88, 0.68, 1.85);
  cockpit.position.set(0, 0.32, 0.65);
  group.add(body, nose, cockpit);

  // Swept delta wings + twin laser cannons + wingtip nav strips
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 1.15), hullMat);
    wing.position.set(side * 1.05, -0.06, -0.25);
    wing.rotation.y = side * -0.42;
    wing.rotation.z = side * -0.08;
    const tipPod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.95), accentMat);
    tipPod.position.set(side * 1.82, -0.08, -0.58);

    const stabilizer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.65), darkMetalMat);
    stabilizer.position.set(side * 0.52, 0.34, -0.82);
    stabilizer.rotation.z = side * 0.28;

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.35, 8), darkMetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(side * 0.64, -0.08, 0.92);

    const barrelTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), accentMat);
    barrelTip.position.set(side * 0.64, -0.08, 1.6);

    group.add(wing, tipPod, stabilizer, barrel, barrelTip);
  }

  // Twin rear thruster nozzles + plumes (-Z)
  const thrusterPlumes: THREE.Mesh[] = [];
  for (const sx of [-0.28, 0.28]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 10), darkMetalMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(sx, 0, -1.25);

    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.55, 10, 1, true), plumeMat);
    plume.rotation.x = -Math.PI / 2;
    plume.position.set(sx, 0, -2.18);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.95, 8, 1, true), corePlumeMat);
    core.position.y = -0.22;
    plume.add(core);
    group.add(nozzle, plume);
    thrusterPlumes.push(plume);
  }

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(-0.64, -0.08, 1.65);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(0.64, -0.08, 1.65);
  const labelAnchor = new THREE.Object3D();
  labelAnchor.position.set(0, 1.15, 0);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.9 }),
  );
  muzzleFlash.position.set(0, -0.06, 1.72);
  muzzleFlash.visible = false;

  group.add(muzzleLeft, muzzleRight, muzzleFlash, labelAnchor);

  return { group, thrusterPlumes, muzzleLeft, muzzleRight, muzzleFlash, labelAnchor };
}

export function createFighterCockpitFrame(isSoftwareGl: boolean): CockpitFrameRig {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.85,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.28,
    metalness: 0.82,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.25,
    roughness: 0.15,
  });
  const hudGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.22,
    roughness: 0.08,
    metalness: 0.1,
    depthWrite: false,
  });

  // Lower dashboard coaming in bottom viewport
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.38), frameMat);
  dash.position.set(0, -0.48, -0.78);
  dash.rotation.x = 0.24;
  group.add(dash);

  const dashStrip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.025, 0.04), glowMat);
  dashStrip.position.set(0, -0.37, -0.72);
  group.add(dashStrip);

  // Diagonal canopy frame struts at edges of screen
  for (const side of [-1, 1]) {
    const sideStrut = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.92, 0.065), frameMat);
    sideStrut.position.set(side * 0.68, 0.02, -0.74);
    sideStrut.rotation.z = side * 0.28;
    sideStrut.rotation.x = -0.22;

    const topBrace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.05), trimMat);
    topBrace.position.set(side * 0.42, 0.46, -0.72);
    topBrace.rotation.z = side * -0.18;

    // Wing nose cannon pods visible lower-left and lower-right
    const gunHousing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.56), trimMat);
    gunHousing.position.set(side * 0.52, -0.34, -0.82);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.52, 8), frameMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(side * 0.52, -0.33, -1.16);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 8), glowMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(side * 0.52, -0.33, -1.04);

    group.add(sideStrut, topBrace, gunHousing, barrel, coil);
  }

  // Translucent holographic combiner ring just above dashboard
  const hudPane = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.22), hudGlassMat);
  hudPane.position.set(0, -0.22, -0.76);
  const reticleRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.004, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }),
  );
  reticleRing.position.set(0, -0.21, -0.75);
  group.add(hudPane, reticleRing);

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(-0.52, -0.33, -1.42);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(0.52, -0.33, -1.42);

  const flashMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.92,
  });
  const muzzleFlashL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), flashMat);
  muzzleFlashL.position.copy(muzzleLeft.position);
  muzzleFlashL.visible = false;
  const muzzleFlashR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), flashMat);
  muzzleFlashR.position.copy(muzzleRight.position);
  muzzleFlashR.visible = false;

  group.add(muzzleLeft, muzzleRight, muzzleFlashL, muzzleFlashR);
  return { group, muzzleLeft, muzzleRight, muzzleFlashL, muzzleFlashR, reticleRing };
}

function createKeiSpaceshipRig(
  variant: 'ship_small' | 'ship_medium' | 'ship_mothership',
): KeiActorRig {
  const group = new THREE.Group();
  const isBoss = variant === 'ship_mothership';
  const isMedium = variant === 'ship_medium';
  const scale = isBoss ? 4.8 : isMedium ? 1.85 : 1.05;

  const hullMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x16091f : isMedium ? 0x1b122b : 0x1e1628,
    roughness: 0.28,
    metalness: 0.72,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x4c1d95 : isMedium ? 0x3b0764 : 0x311056,
    roughness: 0.42,
    metalness: 0.52,
  });
  const glowHex = isBoss ? 0xef4444 : isMedium ? 0xc026d3 : 0xf43f5e;
  const coreMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowHex,
    emissiveIntensity: 1.7,
    roughness: 0.14,
  });

  const torso = new THREE.Group();
  const head = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  group.add(torso, head, leftArm, rightArm);

  // Main Alien Hull Body
  const mainBody = new THREE.Mesh(
    new THREE.OctahedronGeometry(isBoss ? 1.55 : 0.95, 1),
    hullMat,
  );
  mainBody.scale.set(isBoss ? 1.5 : 1.0, isBoss ? 0.55 : 0.58, isBoss ? 1.9 : 1.45);
  mainBody.scale.multiplyScalar(scale * 0.75);
  torso.add(mainBody);

  // Pulsing Core Sphere (target indicator & hitFlash visual)
  const coreMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(isBoss ? 0.88 : 0.36, 0),
    coreMat,
  );
  coreMesh.scale.setScalar(scale * 0.82);
  coreMesh.position.set(0, 0.12 * scale, (isBoss ? 1.25 : 0.68) * scale);
  torso.add(coreMesh);

  // Crescent Forward Wing Blades (leftArm / rightArm wings for slight banking/flap motion)
  for (const side of [-1, 1]) {
    const wingGrp = side === -1 ? leftArm : rightArm;
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry((isBoss ? 2.6 : 1.65) * scale, 0.18 * scale, (isBoss ? 1.4 : 0.85) * scale),
      armorMat,
    );
    wing.position.set(side * (isBoss ? 1.75 : 1.15) * scale, 0, (isBoss ? 0.35 : 0.2) * scale);
    wing.rotation.y = side * 0.36;
    wing.rotation.z = side * 0.14;

    const fang = new THREE.Mesh(
      new THREE.ConeGeometry(0.18 * scale, (isBoss ? 1.8 : 1.1) * scale, 6),
      hullMat,
    );
    fang.rotation.x = Math.PI / 2;
    fang.position.set(side * (isBoss ? 2.45 : 1.55) * scale, 0, (isBoss ? 1.25 : 0.85) * scale);

    const plasmaTip = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 8, 8), coreMat);
    plasmaTip.position.set(side * (isBoss ? 2.45 : 1.55) * scale, 0, (isBoss ? 2.0 : 1.32) * scale);

    wingGrp.add(wing, fang, plasmaTip);
  }

  // Forward alien bridge eye
  const eyeBridge = new THREE.Mesh(new THREE.BoxGeometry(0.75 * scale, 0.24 * scale, 0.45 * scale), coreMat);
  eyeBridge.position.set(0, 0.28 * scale, (isBoss ? 1.45 : 0.82) * scale);
  head.add(eyeBridge);

  // Rear violet thruster glow
  const rearGlow = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 10, 8), coreMat);
  rearGlow.position.set(0, 0, -1.05 * scale);
  torso.add(rearGlow);

  let halo: THREE.Mesh | undefined;
  if (isBoss || isMedium) {
    // Rotating alien plasma containment ring around mothership / medium cruiser
    const ringRadius = isBoss ? 2.65 * scale : 1.38 * scale;
    const ringTube = isBoss ? 0.16 * scale : 0.08 * scale;
    halo = new THREE.Mesh(new THREE.TorusGeometry(ringRadius, ringTube, 8, 28), coreMat);
    halo.position.set(0, 0, 0);
    group.add(halo);

    if (isBoss) {
      // Dreadnought dorsal command spires & 4 armored engine nacelles
      for (let s = -1; s <= 1; s++) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.38 * scale, 1.9 * scale, 5), armorMat);
        spire.position.set(s * 0.72 * scale, 0.95 * scale, -0.35 * scale);
        spire.rotation.x = -0.32;
        torso.add(spire);
      }
      for (const [nx, ny] of [
        [-1.35, 0.62],
        [1.35, 0.62],
        [-1.35, -0.58],
        [1.35, -0.58],
      ]) {
        const nacelle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28 * scale, 0.36 * scale, 1.8 * scale, 8),
          hullMat,
        );
        nacelle.rotation.x = Math.PI / 2;
        nacelle.position.set(nx * scale, ny * scale, -0.85 * scale);
        const burner = new THREE.Mesh(new THREE.SphereGeometry(0.26 * scale, 8, 8), coreMat);
        burner.position.set(nx * scale, ny * scale, -1.78 * scale);
        torso.add(nacelle, burner);
      }
    }
  }

  // Generous invisible raycast hit proxy on Layer 1 so high-speed space dogfighting feels crisp
  const proxyRadius = isBoss ? 3.2 * scale : isMedium ? 1.85 * scale : 1.65 * scale;
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(proxyRadius, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  return { group, variant, torso, head, leftArm, rightArm, coreMesh, hitProxy, halo };
}
