import * as THREE from 'three';
import type { GameTextures } from './textures';
import {
  INITIAL_CH5_GIANT_LAB_TASKS,
  INITIAL_CH5_P2_HQ_TASKS,
  type ShuttleTaskId,
} from './types';
import { createAtmosphereHalo, type CabinStationRig, type KeiActorRig } from './models';
import { createGreyAlienRig, createGreyUfoRig, type GreyAlienRig } from './modelsCh4';

export interface Ch5TvCommandRig {
  group: THREE.Group;
  tvFrame: THREE.Group;
  neptuneGroup: THREE.Group;
  neptuneSphere: THREE.Mesh;
  neptuneCore: THREE.Mesh;
  neptuneRing: THREE.Mesh;
  neptuneCracks: THREE.Mesh[];
  neptuneShards: THREE.Mesh[];
  shockwaveRing: THREE.Mesh;
  mothership: THREE.Group;
  crackerBeam: THREE.Mesh;
  alertLights: THREE.PointLight[];
  earthOutside: THREE.Mesh;
}

export interface Ch5GiantLabRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  centralStarship: THREE.Group;
  weaponsRackGroup: THREE.Group;
  ordnanceGroup: THREE.Group;
  spyUfoModel: THREE.Group;
  aaronHoloGlobe: THREE.Group;
  earthOutside: THREE.Mesh;
  gantryRings: THREE.Mesh[];
}

export interface Ch5SpyAaronRig {
  group: THREE.Group;
  stationBay: THREE.Group;
  earthFleet: THREE.Group[];
  spyUfo: THREE.Group;
  spyScanCone: THREE.Mesh;
  aaronGroup: THREE.Group;
  aaronPlanet: THREE.Mesh;
  aaronRings: THREE.Mesh[];
  aaronDreadnoughts: THREE.Group[];
}

function createCh5LabPedestal(
  id: ShuttleTaskId,
  pos: [number, number, number],
  accentHex: number,
  isSoftwareGl: boolean,
): CabinStationRig {
  const stGroup = new THREE.Group();
  stGroup.position.set(pos[0], 0, pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.8 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.7 });
  const statusMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.3,
    roughness: 0.2,
  });

  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 28), statusMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = 0.05;
  stGroup.add(holoRing);

  const beaconLight = new THREE.PointLight(accentHex, 1.45, 8.5);
  beaconLight.position.set(0, 2.05, 0);
  stGroup.add(beaconLight);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.78, 0.92, 12), darkMat);
  base.position.y = 0.46;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.66, 0.14, 12), titaniumMat);
  collar.position.y = 0.96;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.44, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.72,
    }),
  );
  screen.position.set(0, 1.18, 0.46);
  screen.rotation.x = -0.45;
  stGroup.add(base, collar, screen);

  const animParts: THREE.Object3D[] = [];

  if (id === 'ch5_lab_plasma_guns') {
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.92), titaniumMat);
    barrel.position.y = 1.62;
    const plasmaCore = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.52), statusMat);
    plasmaCore.position.y = 1.64;
    stGroup.add(barrel, plasmaCore);
    animParts.push(barrel, plasmaCore);
  } else if (id === 'ch5_lab_rail_cannons') {
    const railGroup = new THREE.Group();
    railGroup.position.y = 1.64;
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 18), statusMat);
      coil.position.z = (i - 1) * 0.24;
      railGroup.add(coil);
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.96, 10), titaniumMat);
    rod.rotation.x = Math.PI / 2;
    railGroup.add(rod);
    stGroup.add(railGroup);
    animParts.push(railGroup);
  } else if (id === 'ch5_lab_starfighters') {
    const miniShip = new THREE.Group();
    miniShip.position.y = 1.66;
    const fuse = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 8), titaniumMat);
    fuse.rotation.x = -Math.PI / 2;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.42), statusMat);
    wings.position.z = 0.12;
    miniShip.add(fuse, wings);
    stGroup.add(miniShip);
    animParts.push(miniShip);
  } else if (id === 'ch5_lab_aegis_weapons') {
    const orbCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), statusMat);
    orbCore.position.y = 1.66;
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 22), statusMat);
    shieldRing.position.y = 1.66;
    stGroup.add(orbCore, shieldRing);
    animParts.push(orbCore, shieldRing);
  } else if (id === 'ch5_lab_spy_ufo') {
    const miniUfo = new THREE.Group();
    miniUfo.position.y = 1.65;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.48, 0.12, 16), darkMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 20), statusMat);
    rim.rotation.x = Math.PI / 2;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), statusMat);
    dome.position.y = 0.05;
    miniUfo.add(disc, rim, dome);
    stGroup.add(miniUfo);
    animParts.push(miniUfo);
  } else {
    // ch5_lab_aaron_nav: Mini Alien Planet AARON Hologlobe
    const aaronGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), statusMat);
    aaronGlobe.position.y = 1.68;
    const trackRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 8, 24), titaniumMat);
    trackRing.rotation.x = 1.1;
    trackRing.position.y = 1.68;
    stGroup.add(aaronGlobe, trackRing);
    animParts.push(aaronGlobe, trackRing);
  }

  return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
}

export function createCh5TvCommandScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5TvCommandRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.46,
    metalness: 0.62,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.85 });
  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.5,
  });

  // Space Station Briefing Room Deck
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 0.35, 32), floorMat);
  floor.position.y = -0.17;
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 0.35, 32), wallMat);
  ceiling.position.y = 6.2;
  group.add(ceiling);

  // Curved Back Wall + Side Columns
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.35 && Math.cos(a) < 0) continue; // Leave view window / TV aperture
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6.2, 0.85), trimMat);
    col.position.set(Math.sin(a) * 9.8, 3.0, Math.cos(a) * 9.8);
    col.rotation.y = a;
    group.add(col);
  }

  // Earth glowing faintly through side observation viewport
  const earthOutside = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 24),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.65 }),
  );
  earthOutside.position.set(28, -2, -14);
  earthOutside.add(createAtmosphereHalo(21.4, 0x38bdf8));
  group.add(earthOutside);

  // Semi-circular Crew Briefing Bench in front of the TV
  const bench = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.36, 8, 24, Math.PI * 0.72),
    wallMat,
  );
  bench.rotation.x = Math.PI / 2;
  bench.rotation.z = Math.PI * 0.14;
  bench.position.set(0, 0.38, 1.4);
  group.add(bench);

  // Giant Space News Television Frame at z = -4.6
  const tvFrame = new THREE.Group();
  tvFrame.position.set(0, 2.7, -4.6);
  group.add(tvFrame);

  // Outer sleek TV chassis bars (open window center so 3D Neptune destruction plays live inside the screen!)
  const tvWidth = 7.4;
  const tvHeight = 4.2;
  const bezelThick = 0.24;
  const topBezel = new THREE.Mesh(new THREE.BoxGeometry(tvWidth + 0.5, bezelThick, 0.35), trimMat);
  topBezel.position.y = tvHeight * 0.5;
  const botBezel = new THREE.Mesh(new THREE.BoxGeometry(tvWidth + 0.5, bezelThick * 1.4, 0.42), trimMat);
  botBezel.position.y = -tvHeight * 0.5;
  const leftBezel = new THREE.Mesh(new THREE.BoxGeometry(bezelThick, tvHeight, 0.35), trimMat);
  leftBezel.position.x = -tvWidth * 0.5;
  const rightBezel = new THREE.Mesh(new THREE.BoxGeometry(bezelThick, tvHeight, 0.35), trimMat);
  rightBezel.position.x = tvWidth * 0.5;
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.45), wallMat);
  tvStand.position.y = -tvHeight * 0.5 - 0.5;
  const liveLed = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), redBeaconMat);
  liveLed.position.set(-tvWidth * 0.5 + 0.42, tvHeight * 0.5, 0.2);

  // Translucent glossy TV glass pane over the broadcast viewport
  const tvGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(tvWidth - 0.1, tvHeight - 0.1),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: isSoftwareGl ? 0.08 : 0.14,
      roughness: 0.06,
      metalness: 0.1,
    }),
  );
  tvGlass.position.z = 0.12;

  // TV Deep-Space Box Chamber behind the glass so background doesn't leak from the station behind it
  const boxBack = new THREE.Mesh(
    new THREE.PlaneGeometry(15.5, 9.5),
    new THREE.MeshBasicMaterial({ color: 0x02040c }),
  );
  boxBack.position.z = -9.5;
  const boxTop = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.2, 10), new THREE.MeshBasicMaterial({ color: 0x030712 }));
  boxTop.position.set(0, 4.7, -4.7);
  const boxBot = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.2, 10), new THREE.MeshBasicMaterial({ color: 0x030712 }));
  boxBot.position.set(0, -4.7, -4.7);
  const boxLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 9.5, 10), new THREE.MeshBasicMaterial({ color: 0x030712 }));
  boxLeft.position.set(-7.7, 0, -4.7);
  const boxRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 9.5, 10), new THREE.MeshBasicMaterial({ color: 0x030712 }));
  boxRight.position.set(7.7, 0, -4.7);
  tvFrame.add(
    topBezel,
    botBezel,
    leftBezel,
    rightBezel,
    tvStand,
    liveLed,
    tvGlass,
    boxBack,
    boxTop,
    boxBot,
    boxLeft,
    boxRight,
  );

  // LIVE 3D BROADCAST SCENE INSIDE TELEVISION: Alien Mothership destroying Neptune
  const neptuneGroup = new THREE.Group();
  neptuneGroup.position.set(0.85, -0.15, -4.6);
  tvFrame.add(neptuneGroup);

  const neptuneSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 28, 22),
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x0f2d7a,
      emissiveIntensity: 0.45,
      roughness: 0.55,
    }),
  );
  const neptuneRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.055, 6, 36),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.48 }),
  );
  neptuneRing.rotation.x = 1.2;

  // Molten inner core exposed when Neptune fractures
  const neptuneCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xef4444,
      emissiveIntensity: 2.2,
    }),
  );
  neptuneCore.scale.setScalar(0.01);
  neptuneGroup.add(neptuneSphere, neptuneRing, neptuneCore);

  // Glowing fracture cracks across Neptune
  const neptuneCracks: THREE.Mesh[] = [];
  for (let c = 0; c < 4; c++) {
    const crack = new THREE.Mesh(
      new THREE.TorusGeometry(1.47, 0.035, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0 }),
    );
    crack.rotation.set(c * 0.7, c * 1.1, 0.4);
    neptuneGroup.add(crack);
    neptuneCracks.push(crack);
  }

  // Exploding Neptune Planetary Chunks
  const neptuneShards: THREE.Mesh[] = [];
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0xdc2626,
    emissiveIntensity: 0.65,
    roughness: 0.6,
  });
  for (let i = 0; i < 16; i++) {
    const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + (i % 3) * 0.09, 0), shardMat);
    const a = (i / 16) * Math.PI * 2;
    const b = ((i % 5) - 2) * 0.45;
    shard.userData = {
      dirX: Math.cos(a) * Math.cos(b),
      dirY: Math.sin(b),
      dirZ: Math.sin(a) * Math.cos(b),
      speed: 1.4 + (i % 4) * 0.45,
    };
    shard.visible = false;
    neptuneGroup.add(shard);
    neptuneShards.push(shard);
  }

  const shockwaveRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.14, 8, 36),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  neptuneGroup.add(shockwaveRing);

  // Alien Dreadnought Mothership inside the TV broadcast
  const mothership = new THREE.Group();
  mothership.position.set(-2.25, 0.95, -4.0);
  const mHullMat = new THREE.MeshStandardMaterial({ color: 0x160b24, roughness: 0.25, metalness: 0.85 });
  const mGlowMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.85,
  });
  const mDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.32, 0.26, 20), mHullMat);
  const mRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.08, 8, 28), mGlowMat);
  mRing.rotation.x = Math.PI / 2;
  const mCrown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 8), mHullMat);
  mCrown.position.y = 0.42;
  const mOrb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mGlowMat);
  mOrb.position.y = -0.22;
  mothership.add(mDisc, mRing, mCrown, mOrb);
  tvFrame.add(mothership);

  // Planet-Cracker Beam from Mothership to Neptune
  const crackerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.26, 3.6, 12),
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  crackerBeam.position.set(-0.75, 0.35, -4.3);
  crackerBeam.rotation.z = 1.24;
  tvFrame.add(crackerBeam);

  // Lighting for Command Lounge + Broadcast Screen
  const loungeKey = new THREE.PointLight(0xe0f2fe, 1.8, 24);
  loungeKey.position.set(0, 5.2, 2.5);
  const tvGlow = new THREE.PointLight(0x38bdf8, 1.9, 14);
  tvGlow.position.set(0, 2.7, -3.2);
  const redAlertA = new THREE.PointLight(0xef4444, 0, 20);
  redAlertA.position.set(-5.5, 4.6, 0);
  const redAlertB = new THREE.PointLight(0xef4444, 0, 20);
  redAlertB.position.set(5.5, 4.6, 0);
  group.add(loungeKey, tvGlow, redAlertA, redAlertB);

  return {
    group,
    tvFrame,
    neptuneGroup,
    neptuneSphere,
    neptuneCore,
    neptuneRing,
    neptuneCracks,
    neptuneShards,
    shockwaveRing,
    mothership,
    crackerBeam,
    alertLights: [redAlertA, redAlertB],
    earthOutside,
  };
}

export function createCh5GiantLabScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5GiantLabRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.68,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.78 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.72 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.35,
  });
  const purpleMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.45,
  });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.2,
    roughness: 0.06,
    side: THREE.DoubleSide,
  });

  // Giant Station Lab Deck (radius 13.5m)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.5, 0.4, 40), floorMat);
  floor.position.y = -0.2;
  group.add(floor);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.5, 1.35, 40, 1, true), wallMat);
  rim.material.side = THREE.DoubleSide;
  rim.position.y = 0.65;
  group.add(rim);

  // Towering Vaulted Glass Dome (radius 13.5m, height 10.5m)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(13.5, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    glassDomeMat,
  );
  dome.scale.y = 0.78;
  group.add(dome);

  const gantryRings: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(13.4, 0.16, 8, 32, Math.PI), wallMat);
    rib.scale.y = 0.78;
    rib.rotation.y = (i / 6) * Math.PI;
    group.add(rib);
  }
  const upperHoloRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.12, 8, 36), cyanMat);
  upperHoloRing.rotation.x = Math.PI / 2;
  upperHoloRing.position.y = 6.2;
  const midHoloRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.08, 8, 32), amberMat);
  midHoloRing.rotation.x = Math.PI / 2;
  midHoloRing.position.y = 0.06;
  group.add(upperHoloRing, midHoloRing);
  gantryRings.push(upperHoloRing, midHoloRing);

  // Earth outside the Giant Lab dome windows
  const earthOutside = new THREE.Mesh(
    new THREE.SphereGeometry(42, 36, 26),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.62 }),
  );
  earthOutside.position.set(0, -45, -34);
  earthOutside.add(createAtmosphereHalo(44, 0x38bdf8));
  group.add(earthOutside);

  // Central Giant Holo-Forge Platform
  const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.75, 0.42, 20), wallMat);
  centerPad.position.y = 0.21;
  group.add(centerPad);

  // High-Tech Prototype Interceptor Starship hovering above central forge
  const centralStarship = new THREE.Group();
  centralStarship.position.set(0, 2.85, 0);
  const shipFuse = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.6, 10), titaniumMat);
  shipFuse.rotation.x = -Math.PI / 2;
  const shipWings = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 1.55), wallMat);
  shipWings.position.z = 0.45;
  const wingEdgeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 1.8), cyanMat);
  wingEdgeL.position.set(-2.1, 0, 0.45);
  const wingEdgeR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 1.8), cyanMat);
  wingEdgeR.position.set(2.1, 0, 0.45);
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.34, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 }),
  );
  canopy.position.set(0, 0.28, -0.35);
  centralStarship.add(shipFuse, shipWings, wingEdgeL, wingEdgeR, canopy);
  group.add(centralStarship);

  // High-Tech Experimental Guns & Weapons Display Racks (Port & Starboard)
  const weaponsRackGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const rack = new THREE.Group();
    rack.position.set(side * 9.2, 0, 0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 3.8), wallMat);
    frame.position.y = 1.4;
    rack.add(frame);
    for (let g = 0; g < 3; g++) {
      const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 1.15), titaniumMat);
      gunBody.position.set(-side * 0.28, 1.1 + g * 0.62, (g - 1) * 0.9);
      const gunGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.1, 0.85),
        side < 0 ? cyanMat : amberMat,
      );
      gunGlow.position.set(-side * 0.34, 1.12 + g * 0.62, (g - 1) * 0.9);
      rack.add(gunBody, gunGlow);
    }
    weaponsRackGroup.add(rack);
  }
  group.add(weaponsRackGroup);

  // Antimatter Defense Turrets & Ordnance Pods (Back-Left / Back-Right)
  const ordnanceGroup = new THREE.Group();
  [-4.4, 4.4].forEach((ox) => {
    const pod = new THREE.Group();
    pod.position.set(ox, 0, -7.8);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 1.2, 12), wallMat);
    ped.position.y = 0.6;
    const turretHead = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 1.1), titaniumMat);
    turretHead.position.y = 1.45;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), purpleMat);
    core.position.set(0, 1.9, 0);
    const barrelA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 8), cyanMat);
    barrelA.rotation.x = Math.PI / 2;
    barrelA.position.set(-0.22, 1.48, 0.72);
    const barrelB = barrelA.clone();
    barrelB.position.x = 0.22;
    pod.add(ped, turretHead, core, barrelA, barrelB);
    ordnanceGroup.add(pod);
  });
  group.add(ordnanceGroup);

  // Human Reverse-Engineered Stealth Spy UFO Prototype on Turntable [8.8, 0, 5.2]
  const spyUfoModel = new THREE.Group();
  spyUfoModel.position.set(8.6, 1.65, 5.4);
  const spyDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.55, 0.34, 24), wallMat);
  const spyRim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.065, 8, 32), cyanMat);
  spyRim.rotation.x = Math.PI / 2;
  const spyDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.65,
    }),
  );
  spyDome.position.y = 0.16;
  const spyEye = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), cyanMat);
  spyEye.position.y = -0.3;
  spyUfoModel.add(spyDisc, spyRim, spyDome, spyEye);
  group.add(spyUfoModel);

  // Giant AARON Target Hologram Globe suspended above South Nav Bay
  const aaronHoloGlobe = new THREE.Group();
  aaronHoloGlobe.position.set(0, 3.8, 8.8);
  const aaronMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 0.9,
      wireframe: true,
    }),
  );
  const aaronRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.04, 8, 28), purpleMat);
  aaronRing.rotation.x = 1.1;
  aaronHoloGlobe.add(aaronMesh, aaronRing);
  group.add(aaronHoloGlobe);

  // 6 Interactive Experiment Consoles
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  const colors = [0x38bdf8, 0xf59e0b, 0x10b981, 0xa855f7, 0x22d3ee, 0xef4444];
  INITIAL_CH5_GIANT_LAB_TASKS.forEach((task, idx) => {
    const rig = createCh5LabPedestal(task.id, task.position, colors[idx % colors.length], isSoftwareGl);
    group.add(rig.group);
    stations[task.id] = rig;
  });

  const mainLight = new THREE.PointLight(0xe0f2fe, 2.2, 36);
  mainLight.position.set(0, 8.5, 0);
  const forgeLight = new THREE.PointLight(0x38bdf8, 1.8, 22);
  forgeLight.position.set(0, 3.5, 0);
  const spyLight = new THREE.PointLight(0x22d3ee, 1.5, 16);
  spyLight.position.set(8.6, 4.0, 5.4);
  group.add(mainLight, forgeLight, spyLight);

  return {
    group,
    stations,
    centralStarship,
    weaponsRackGroup,
    ordnanceGroup,
    spyUfoModel,
    aaronHoloGlobe,
    earthOutside,
    gantryRings,
  };
}

export function createCh5SpyAaronScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5SpyAaronRig {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.85 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.75,
  });

  // Scene A: Space Station Fleet Bay & Escort High-Tech Earth Starships
  const stationBay = new THREE.Group();
  const spine = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 3.4), darkMat);
  spine.position.set(0, -3.5, 8);
  const labDome = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 24, 16),
    new THREE.MeshStandardMaterial({ map: textures.stationHullMap, roughness: 0.35, metalness: 0.72 }),
  );
  labDome.position.set(0, -2.5, 8);
  const solarL = new THREE.Mesh(new THREE.BoxGeometry(11, 0.14, 3.2), cyanMat);
  solarL.position.set(-14, -2.5, 8);
  const solarR = solarL.clone();
  solarR.position.x = 14;
  stationBay.add(spine, labDome, solarL, solarR);
  group.add(stationBay);

  const earthFleet: THREE.Group[] = [];
  const fleetCoords: Array<[number, number, number]> = [
    [-10, 2.5, 2],
    [10, 3.0, 2],
    [0, 6.2, -2],
  ];
  fleetCoords.forEach(([fx, fy, fz]) => {
    const cruiser = new THREE.Group();
    cruiser.position.set(fx, fy, fz);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.4, 8), titaniumMat);
    body.rotation.x = -Math.PI / 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.12, 1.5), darkMat);
    wing.position.z = 0.6;
    const engine = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), cyanMat);
    engine.position.z = 2.2;
    cruiser.add(body, wing, engine);
    stationBay.add(cruiser);
    earthFleet.push(cruiser);
  });

  // Our Reverse-Engineered Human Stealth Spy UFO
  const spyUfo = new THREE.Group();
  const ufoHull = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.95, 0.42, 24), darkMat);
  const ufoRim = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.08, 8, 32), cyanMat);
  ufoRim.rotation.x = Math.PI / 2;
  const ufoDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.7,
    }),
  );
  ufoDome.position.y = 0.2;
  const ufoCam = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), cyanMat);
  ufoCam.position.y = -0.32;
  spyUfo.add(ufoHull, ufoRim, ufoDome, ufoCam);

  // Spy Optical Scanner Cone pointing down toward Planet AARON
  const spyScanCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 3.8, 14, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  spyScanCone.position.y = -7.2;
  spyScanCone.visible = false;
  spyUfo.add(spyScanCone);
  group.add(spyUfo);

  // Scene B: Alien Planet "AARON" + Industrial Orbital Rings & Invasion Shipyards
  const aaronGroup = new THREE.Group();
  aaronGroup.position.set(0, -10, -48);
  group.add(aaronGroup);

  const aaronPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(22, 40, 30),
    new THREE.MeshStandardMaterial({
      color: 0x3b0764,
      emissive: 0x581c87,
      emissiveIntensity: 0.52,
      roughness: 0.68,
      metalness: 0.22,
    }),
  );
  aaronPlanet.add(createAtmosphereHalo(24, 0xc026d3));
  aaronGroup.add(aaronPlanet);

  // Glowing crimson volcanic rift bands & industrial orbital rings around AARON
  const aaronRings: THREE.Mesh[] = [];
  const ringColors = [0xd946ef, 0xef4444];
  [28.5, 33.5].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.22, 8, 48),
      new THREE.MeshBasicMaterial({
        color: ringColors[idx],
        transparent: true,
        opacity: 0.65,
      }),
    );
    ring.rotation.x = Math.PI * 0.38 + idx * 0.24;
    ring.rotation.y = idx * 0.4;
    aaronGroup.add(ring);
    aaronRings.push(ring);
  });

  // Orbiting Alien Dreadnoughts & War Motherships around AARON
  const aaronDreadnoughts: THREE.Group[] = [];
  const dreadMat = new THREE.MeshStandardMaterial({ color: 0x16091f, roughness: 0.28, metalness: 0.85 });
  const dreadGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.7,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 1), dreadMat);
    hull.scale.set(1.6, 0.45, 2.2);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.08, 6, 20), dreadGlow);
    halo.rotation.x = Math.PI / 2;
    ship.add(hull, halo);
    ship.position.set(Math.cos(angle) * 28, 8 + (i % 3) * 4, Math.sin(angle) * 28);
    ship.userData = { angle, radius: 28 + (i % 2) * 4, y: 7 + (i % 3) * 4 };
    aaronGroup.add(ship);
    aaronDreadnoughts.push(ship);
  }

  const keyLight = new THREE.PointLight(0xe879f9, 2.2, 130);
  keyLight.position.set(16, 20, -18);
  const cyanLight = new THREE.PointLight(0x38bdf8, 1.8, 80);
  cyanLight.position.set(-14, 10, 12);
  group.add(keyLight, cyanLight);

  return {
    group,
    stationBay,
    earthFleet,
    spyUfo,
    spyScanCone,
    aaronGroup,
    aaronPlanet,
    aaronRings,
    aaronDreadnoughts,
  };
}

export interface Ch5P2StoryRig {
  group: THREE.Group;
  warpCabinGroup: THREE.Group;
  warpSeatPositions: THREE.Vector3[];
  warpTunnelRings: THREE.Mesh[];
  warpEarthOutside: THREE.Mesh;
  warpConsoleRings: THREE.Mesh[];
  brigGroup: THREE.Group;
  greyHostage: GreyAlienRig;
  greyChairGroup: THREE.Group;
  punchShockRing: THREE.Mesh;
  punchFlashLight: THREE.PointLight;
  pistolProp: THREE.Group;
  shotFlashMesh: THREE.Mesh;
  shotTracerMesh: THREE.Mesh;
  brigAlertLights: THREE.PointLight[];
}

export interface Ch5P2HqRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  earthHoloGlobe: THREE.Group;
  defenseRings: THREE.Mesh[];
  weaponsVault: THREE.Group;
  hangarShips: THREE.Group[];
  earthOutside: THREE.Mesh;
}

export interface Ch5P2EndingRig {
  group: THREE.Group;
  labGrabGroup: THREE.Group;
  rackGuns: THREE.Group[];
  handGuns: THREE.Group[];
  dabSparksRing: THREE.Mesh;
  dabFlashLight: THREE.PointLight;
  earthLaunchGroup: THREE.Group;
  earthSphere: THREE.Mesh;
  launchShips: THREE.Group[];
  launchPlumes: THREE.Mesh[];
}

function createCh5P2HqPedestal(
  id: ShuttleTaskId,
  pos: [number, number, number],
  accentHex: number,
  isSoftwareGl: boolean,
): CabinStationRig {
  const stGroup = new THREE.Group();
  stGroup.position.set(pos[0], 0, pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.82 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.72 });
  const statusMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 28), statusMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = 0.05;
  stGroup.add(holoRing);

  const beaconLight = new THREE.PointLight(accentHex, 1.4, 8.5);
  beaconLight.position.set(0, 2.05, 0);
  stGroup.add(beaconLight);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.76, 0.94, 12), darkMat);
  base.position.y = 0.47;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.14, 12), titaniumMat);
  collar.position.y = 0.98;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.44, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.72,
    }),
  );
  screen.position.set(0, 1.2, 0.46);
  screen.rotation.x = -0.44;
  stGroup.add(base, collar, screen);

  const animParts: THREE.Object3D[] = [];
  if (id === 'ch5_p2_decode_spy') {
    const miniUfo = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 0.12, 14), statusMat);
    miniUfo.position.y = 1.66;
    const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 20), titaniumMat);
    scanRing.position.y = 1.66;
    stGroup.add(miniUfo, scanRing);
    animParts.push(miniUfo, scanRing);
  } else if (id === 'ch5_p2_defense_grid') {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), statusMat);
    globe.position.y = 1.66;
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 22), statusMat);
    shieldRing.rotation.x = 1.1;
    shieldRing.position.y = 1.66;
    stGroup.add(globe, shieldRing);
    animParts.push(globe, shieldRing);
  } else if (id === 'ch5_p2_weapons_prep') {
    const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.9), titaniumMat);
    rifle.position.y = 1.65;
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.65), statusMat);
    barrel.position.set(0, 1.68, -0.1);
    stGroup.add(rifle, barrel);
    animParts.push(rifle, barrel);
  } else {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), statusMat);
    crystal.position.y = 1.66;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.026, 8, 20), titaniumMat);
    ring.rotation.x = Math.PI / 3;
    ring.position.y = 1.66;
    stGroup.add(crystal, ring);
    animParts.push(crystal, ring);
  }

  return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
}

export function createCh5P2StoryScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5P2StoryRig {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    color: 0xdbeafe,
    roughness: 0.34,
    metalness: 0.72,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.78 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.4,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.55,
  });

  // --- SUB-SCENE A: WARP DRIVE CABIN ARRIVING AT EARTH (40 HOURS LEFT) ---
  const warpCabinGroup = new THREE.Group();
  group.add(warpCabinGroup);

  const cabinFloor = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.28, 30), darkMat);
  cabinFloor.position.set(0, -0.14, 0.2);
  const cabinRoof = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 0.3, 30), darkMat);
  cabinRoof.position.set(0, 4.15, 0.2);
  const aftWall = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.2, 4.3, 28, 1, true, Math.PI * 0.45, Math.PI * 1.1),
    hullMat,
  );
  aftWall.material.side = THREE.DoubleSide;
  aftWall.position.set(0, 2.05, 0.2);
  const lowerDash = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.95, 1.25), darkMat);
  lowerDash.position.set(0, 0.48, -3.35);

  warpCabinGroup.add(cabinFloor, cabinRoof, aftWall, lowerDash);

  // Panoramic front windshield struts
  for (const sx of [-2.9, -1.35, 1.35, 2.9]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 0.16), darkMat);
    strut.position.set(sx, 2.35, -3.95);
    warpCabinGroup.add(strut);
  }

  // Spinning Holographic Warp-Drive Nav Rings on Forward Console
  const warpConsoleRings: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.46 - i * 0.13, 0.032, 8, 24),
      i === 0 ? cyanMat : amberMat,
    );
    ring.position.set(0, 1.48, -2.95);
    warpCabinGroup.add(ring);
    warpConsoleRings.push(ring);
  }

  // 5 Warp-Drive Acceleration Seats arranged for our crew
  const warpSeatPositions = [
    new THREE.Vector3(-1.85, 0.18, -1.35),
    new THREE.Vector3(1.85, 0.18, -1.35),
    new THREE.Vector3(-1.3, 0.18, 0.45),
    new THREE.Vector3(0, 0.18, 0.95),
    new THREE.Vector3(1.3, 0.18, 0.45),
  ];
  warpSeatPositions.forEach((sp) => {
    const seat = new THREE.Group();
    seat.position.copy(sp);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.34, 10), darkMat);
    ped.position.y = 0.02;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.68), darkMat);
    cushion.position.y = 0.24;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.05, 0.16), hullMat);
    back.position.set(0, 0.72, 0.28);
    const glowTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.05), cyanMat);
    glowTrim.position.set(0, 1.15, 0.2);
    seat.add(ped, cushion, back, glowTrim);
    warpCabinGroup.add(seat);
  });

  // Hyperspace Warp Tunnel Rings streaking past outside cockpit window
  const warpTunnelRings: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(8.5 + (i % 3) * 1.4, 0.12, 6, 30),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x38bdf8 : 0xc084fc,
        transparent: true,
        opacity: 0.55,
      }),
    );
    ring.position.set(0, 1.8, -10 - i * 8);
    warpCabinGroup.add(ring);
    warpTunnelRings.push(ring);
  }

  // Earth ahead outside the cockpit viewport!
  const warpEarthOutside = new THREE.Mesh(
    new THREE.SphereGeometry(24, 38, 28),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.62 }),
  );
  warpEarthOutside.position.set(0, 0.5, -130);
  warpEarthOutside.add(createAtmosphereHalo(25.6, 0x38bdf8));
  warpCabinGroup.add(warpEarthOutside);

  const cabinKey = new THREE.PointLight(0xe0f2fe, 1.9, 18);
  cabinKey.position.set(0, 3.5, 0.5);
  const consoleLight = new THREE.PointLight(0x38bdf8, 1.8, 12);
  consoleLight.position.set(0, 1.8, -2.5);
  warpCabinGroup.add(cabinKey, consoleLight);

  // --- SUB-SCENE B: EARTH HQ INTERROGATION BRIG (CAPTURED GREY ALIEN HOSTAGE) ---
  const brigGroup = new THREE.Group();
  brigGroup.visible = false;
  group.add(brigGroup);

  const brigFloor = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.3, 28), darkMat);
  brigFloor.position.y = -0.15;
  const brigWall = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 5.2, 28, 1, true), hullMat);
  brigWall.material.side = THREE.DoubleSide;
  brigWall.position.y = 2.6;
  const brigCeiling = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.3, 28), darkMat);
  brigCeiling.position.y = 5.25;
  brigGroup.add(brigFloor, brigWall, brigCeiling);

  // Glowing containment ring around hostage chair
  const brigRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.055, 8, 28), redMat);
  brigRing.rotation.x = Math.PI / 2;
  brigRing.position.set(0, 0.04, -1.65);
  brigGroup.add(brigRing);

  // Interrogation Restraint Chair
  const greyChairGroup = new THREE.Group();
  greyChairGroup.position.set(0, 0, -1.65);
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.38, 12), darkMat);
  chairBase.position.y = 0.19;
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.62), darkMat);
  chairSeat.position.y = 0.44;
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.12), darkMat);
  chairBack.position.set(0, 1.05, -0.26);
  const clampBar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 16), redMat);
  clampBar.rotation.x = Math.PI / 2;
  clampBar.position.set(0, 0.92, 0);
  greyChairGroup.add(chairBase, chairSeat, chairBack, clampBar);
  brigGroup.add(greyChairGroup);

  // Captured Grey Alien Hostage (seated/strapped into the chair)
  const greyHostage = createGreyAlienRig(1.06);
  greyHostage.group.position.set(0, 0.24, -1.55);
  brigGroup.add(greyHostage.group);

  // Spy UFO Containment Stasis Pod in background corner showing where hostage came from
  const spyCrate = new THREE.Group();
  spyCrate.position.set(-4.2, 0, -4.4);
  const podBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.35, 16), darkMat);
  podBase.position.y = 0.18;
  const podGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 2.2, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.48,
    }),
  );
  podGlass.position.y = 1.45;
  const podRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.05, 8, 20), cyanMat);
  podRing.rotation.x = Math.PI / 2;
  podRing.position.y = 2.55;
  spyCrate.add(podBase, podGlass, podRing);
  brigGroup.add(spyCrate);

  // Impact Shock Ring & Flash Light for Punch Choreography
  const punchShockRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.055, 8, 22),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  punchShockRing.position.set(0, 1.85, -1.25);
  brigGroup.add(punchShockRing);

  const punchFlashLight = new THREE.PointLight(0xf59e0b, 0, 10);
  punchFlashLight.position.set(0, 1.9, -1.1);
  brigGroup.add(punchFlashLight);

  // Tactical Sidearm Pistol + Muzzle Flash + Laser Tracer for Shoot Execution
  const pistolProp = new THREE.Group();
  const pistolSlide = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.42), hullMat);
  const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.19, 0.1), darkMat);
  pistolGrip.position.set(0, -0.1, -0.12);
  pistolGrip.rotation.x = 0.22;
  const pistolGlow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.32), amberMat);
  pistolGlow.position.set(0, 0.02, 0.04);
  pistolProp.add(pistolSlide, pistolGrip, pistolGlow);
  pistolProp.visible = false;
  brigGroup.add(pistolProp);

  const shotFlashMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  shotFlashMesh.visible = false;
  brigGroup.add(shotFlashMesh);

  const shotTracerMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.45, 8),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  shotTracerMesh.rotation.x = Math.PI / 2;
  shotTracerMesh.visible = false;
  brigGroup.add(shotTracerMesh);

  const spotLight = new THREE.PointLight(0xe0f2fe, 2.3, 18);
  spotLight.position.set(0, 4.4, -1.3);
  const redAlert1 = new THREE.PointLight(0xef4444, 1.3, 16);
  redAlert1.position.set(-4.8, 3.8, 1.2);
  const redAlert2 = new THREE.PointLight(0xef4444, 1.3, 16);
  redAlert2.position.set(4.8, 3.8, 1.2);
  brigGroup.add(spotLight, redAlert1, redAlert2);

  return {
    group,
    warpCabinGroup,
    warpSeatPositions,
    warpTunnelRings,
    warpEarthOutside,
    warpConsoleRings,
    brigGroup,
    greyHostage,
    greyChairGroup,
    punchShockRing,
    punchFlashLight,
    pistolProp,
    shotFlashMesh,
    shotTracerMesh,
    brigAlertLights: [redAlert1, redAlert2],
  };
}

export function createCh5P2HqScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5P2HqRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.68,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.78 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.75 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 1.4,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.45,
  });
  const domeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.2,
    roughness: 0.06,
    side: THREE.DoubleSide,
  });

  // Earth HQ Operations Deck (radius 12.5m)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 0.38, 36), floorMat);
  floor.position.y = -0.19;
  group.add(floor);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 1.3, 36, 1, true), wallMat);
  rim.material.side = THREE.DoubleSide;
  rim.position.y = 0.65;
  group.add(rim);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(12.5, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    domeGlassMat,
  );
  dome.scale.y = 0.72;
  group.add(dome);

  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(12.4, 0.16, 8, 30, Math.PI), wallMat);
    rib.scale.y = 0.72;
    rib.rotation.y = (i / 6) * Math.PI;
    group.add(rib);
  }

  // Earth hanging outside HQ Orbital Windows
  const earthOutside = new THREE.Mesh(
    new THREE.SphereGeometry(40, 36, 26),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.6 }),
  );
  earthOutside.position.set(0, -42, -32);
  earthOutside.add(createAtmosphereHalo(42, 0x38bdf8));
  group.add(earthOutside);

  // Central Earth Tactical Holo-Table (shows 40h Defense Grid)
  const centerTable = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.2, 0.85, 20), wallMat);
  centerTable.position.y = 0.42;
  group.add(centerTable);

  const earthHoloGlobe = new THREE.Group();
  earthHoloGlobe.position.set(0, 2.05, 0);
  const holoEarth = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 20, 16),
    new THREE.MeshStandardMaterial({
      map: textures.earthMap,
      emissive: 0x0284c7,
      emissiveIntensity: 0.48,
      roughness: 0.4,
    }),
  );
  earthHoloGlobe.add(holoEarth);

  const defenseRings: THREE.Mesh[] = [];
  for (let r = 0; r < 2; r++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.28 + r * 0.26, 0.036, 8, 32),
      r === 0 ? emeraldMat : cyanMat,
    );
    ring.rotation.x = r === 0 ? Math.PI / 2.2 : Math.PI / 3;
    earthHoloGlobe.add(ring);
    defenseRings.push(ring);
  }
  group.add(earthHoloGlobe);

  // NE HQ Lab Weapons Vault Display Rack (foreshadows the Gun Grab!)
  const weaponsVault = new THREE.Group();
  weaponsVault.position.set(7.8, 0, -5.8);
  weaponsVault.rotation.y = -0.82;
  const rackBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 0.42), wallMat);
  rackBack.position.y = 1.3;
  weaponsVault.add(rackBack);
  for (let g = 0; g < 4; g++) {
    const gx = -1.05 + g * 0.7;
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.22), titaniumMat);
    gun.position.set(gx, 1.35, 0.26);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.14), g % 2 === 0 ? cyanMat : amberMat);
    glow.position.set(gx, 1.38, 0.34);
    weaponsVault.add(gun, glow);
  }
  group.add(weaponsVault);

  // Launch Bay Hangar Ships moored just outside perimeter windows
  const hangarShips: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const ship = new THREE.Group();
    ship.position.set(side * 15.5, 2.2, -9.5);
    ship.rotation.y = side * -0.4;
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4.4, 8), titaniumMat);
    body.rotation.x = -Math.PI / 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.4), wallMat);
    wing.position.z = 0.5;
    const thruster = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), cyanMat);
    thruster.position.z = 2.2;
    ship.add(body, wing, thruster);
    group.add(ship);
    hangarShips.push(ship);
  });

  // 6 Interactive HQ Task Consoles
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  const colors = [0x38bdf8, 0x10b981, 0xf59e0b, 0xa855f7, 0x22d3ee, 0xef4444];
  INITIAL_CH5_P2_HQ_TASKS.forEach((task, idx) => {
    const rig = createCh5P2HqPedestal(task.id, task.position, colors[idx % colors.length], isSoftwareGl);
    group.add(rig.group);
    stations[task.id] = rig;
  });

  const mainLight = new THREE.PointLight(0xe0f2fe, 2.1, 34);
  mainLight.position.set(0, 7.8, 0);
  const holoLight = new THREE.PointLight(0x38bdf8, 1.8, 16);
  holoLight.position.set(0, 3.2, 0);
  const vaultLight = new THREE.PointLight(0xf59e0b, 1.4, 12);
  vaultLight.position.set(6.5, 2.8, -4.8);
  group.add(mainLight, holoLight, vaultLight);

  return {
    group,
    stations,
    earthHoloGlobe,
    defenseRings,
    weaponsVault,
    hangarShips,
    earthOutside,
  };
}

export function createCh5P2LaunchEndingScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5P2EndingRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.68,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.8 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.24, metalness: 0.78 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.6,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.5,
  });

  // --- ACT 1: HQ LAB WEAPONS RACK GRAB & SQUAD DAB BAY ---
  const labGrabGroup = new THREE.Group();
  group.add(labGrabGroup);

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 0.32, 32), floorMat);
  floor.position.y = -0.16;
  const backWall = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 9.5, 5.4, 28, 1, true, Math.PI * 0.35, Math.PI * 1.3),
    wallMat,
  );
  backWall.material.side = THREE.DoubleSide;
  backWall.position.y = 2.7;
  const squadRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.06, 8, 36), cyanMat);
  squadRing.rotation.x = Math.PI / 2;
  squadRing.position.y = 0.04;
  labGrabGroup.add(floor, backWall, squadRing);

  // Glowing Weapons Lab Gun Rack along z = -3.6 with 5 removable High-Tech Rifles
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.5, 0.48), wallMat);
  rackFrame.position.set(0, 1.25, -3.6);
  const rackHeader = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 0.52), cyanMat);
  rackHeader.position.set(0, 2.45, -3.6);
  labGrabGroup.add(rackFrame, rackHeader);

  const rackGuns: THREE.Group[] = [];
  const handGuns: THREE.Group[] = [];
  const buildLabRifle = (accent: THREE.Material) => {
    const gun = new THREE.Group();
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.92), titaniumMat);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.54), accent);
    barrel.position.set(0, 0.03, -0.58);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.28), wallMat);
    stock.position.set(0, -0.02, 0.42);
    gun.add(receiver, barrel, stock);
    return gun;
  };

  for (let i = 0; i < 5; i++) {
    const mat = i % 2 === 0 ? cyanMat : amberMat;
    const rackGun = buildLabRifle(mat);
    rackGun.position.set(-2.2 + i * 1.1, 1.35, -3.28);
    rackGun.rotation.x = Math.PI / 2;
    labGrabGroup.add(rackGun);
    rackGuns.push(rackGun);

    const handGun = buildLabRifle(mat);
    handGun.visible = false;
    handGuns.push(handGun);
  }

  // Celebratory Dab Energy Ring & Flash Light
  const dabSparksRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.06, 8, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  dabSparksRing.rotation.x = Math.PI / 2;
  dabSparksRing.position.set(0, 1.35, 0);
  labGrabGroup.add(dabSparksRing);

  const dabFlashLight = new THREE.PointLight(0xfbbf24, 0, 12);
  dabFlashLight.position.set(0, 1.65, 0);
  labGrabGroup.add(dabFlashLight);

  const bayLight = new THREE.PointLight(0xe0f2fe, 2.2, 24);
  bayLight.position.set(0, 4.5, 1.2);
  const rackLight = new THREE.PointLight(0x38bdf8, 1.8, 14);
  rackLight.position.set(0, 2.6, -2.5);
  labGrabGroup.add(bayLight, rackLight);

  // --- ACT 2 & 3: LAUNCHING FROM EARTH TO FIGHT THE INVADERS ---
  const earthLaunchGroup = new THREE.Group();
  earthLaunchGroup.visible = false;
  group.add(earthLaunchGroup);

  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(28, 40, 30),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.62 }),
  );
  earthSphere.position.set(0, -32, 6);
  earthSphere.add(createAtmosphereHalo(29.8, 0x38bdf8));
  earthLaunchGroup.add(earthSphere);

  // Orbital Earth HQ Beacon Tower receding below the launching squad
  const hqSpire = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.6, 5.2, 12), wallMat);
  hqSpire.position.set(0, -4.8, 4);
  const hqRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.14, 8, 28), cyanMat);
  hqRing.rotation.x = Math.PI / 2;
  hqRing.position.set(0, -2.6, 4);
  earthLaunchGroup.add(hqSpire, hqRing);

  const launchShips: THREE.Group[] = [];
  const launchPlumes: THREE.Mesh[] = [];
  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shipColors = [0x38bdf8, 0xf97316, 0x10b981, 0xef4444, 0xf59e0b, 0x22d3ee];
  const shipOffsets: Array<[number, number, number]> = [
    [0, 0, 0],
    [-4.8, 0.8, 2.8],
    [4.8, 0.8, 2.8],
    [-9.2, -0.4, 5.8],
    [9.2, -0.4, 5.8],
    [0, -1.6, 7.2],
  ];

  shipOffsets.forEach(([sx, sy, sz], idx) => {
    const ship = new THREE.Group();
    ship.position.set(sx, sy, sz);
    const accent = new THREE.MeshStandardMaterial({
      color: shipColors[idx % shipColors.length],
      emissive: shipColors[idx % shipColors.length],
      emissiveIntensity: 1.4,
    });
    const fuse = new THREE.Mesh(new THREE.ConeGeometry(0.58, 3.8, 8), titaniumMat);
    fuse.rotation.x = -Math.PI / 2;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.1, 1.45), wallMat);
    wings.position.z = 0.55;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.34, 1.1),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: isSoftwareGl ? 0.65 : 0.8,
      }),
    );
    canopy.position.set(0, 0.25, -0.35);
    const wingTips = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.14, 0.36), accent);
    wingTips.position.z = 0.85;

    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.44, 3.6, 10), plumeMat);
    plume.rotation.x = Math.PI / 2;
    plume.position.set(0, 0, 3.5);

    ship.add(fuse, wings, canopy, wingTips, plume);
    earthLaunchGroup.add(ship);
    launchShips.push(ship);
    launchPlumes.push(plume);
  });

  const spaceKey = new THREE.PointLight(0xe0f2fe, 2.1, 90);
  spaceKey.position.set(14, 18, 12);
  const thrLight = new THREE.PointLight(0x38bdf8, 1.8, 48);
  thrLight.position.set(0, 4, 10);
  earthLaunchGroup.add(spaceKey, thrLight);

  return {
    group,
    labGrabGroup,
    rackGuns,
    handGuns,
    dabSparksRing,
    dabFlashLight,
    earthLaunchGroup,
    earthSphere,
    launchShips,
    launchPlumes,
  };
}

export function createAlienMothershipRig(): KeiActorRig {
  const group = new THREE.Group();
  const torso = new THREE.Group();
  const head = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  group.add(torso, head, leftArm, rightArm);

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x160a24,
    roughness: 0.24,
    metalness: 0.85,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    roughness: 0.36,
    metalness: 0.68,
  });
  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.9,
    roughness: 0.14,
  });
  const violetGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0xa855f7,
    emissiveIntensity: 1.65,
    roughness: 0.16,
  });

  // Main towering Planet-Cracker dreadnought discs
  const mainSaucer = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 13.8, 3.2, 32), obsidianMat);
  const lowerHull = new THREE.Mesh(new THREE.CylinderGeometry(13.8, 5.4, 3.0, 32), armorMat);
  lowerHull.position.y = -3.0;
  const upperCitadel = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 7.6, 3.4, 24), armorMat);
  upperCitadel.position.y = 3.2;
  torso.add(mainSaucer, lowerHull, upperCitadel);

  // Command dome & 8 heavy jagged dreadnought spires
  const commandDome = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 14), crimsonGlowMat);
  commandDome.scale.set(1, 0.55, 1);
  commandDome.position.y = 4.9;
  head.add(commandDome);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.8, 6), obsidianMat);
    spire.position.set(Math.cos(a) * 9.8, 2.8, Math.sin(a) * 9.8);
    spire.rotation.z = -Math.cos(a) * 0.25;
    spire.rotation.x = Math.sin(a) * 0.25;
    torso.add(spire);

    const rimLamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), crimsonGlowMat);
    rimLamp.position.set(Math.cos(a) * 13.5, 0, Math.sin(a) * 13.5);
    torso.add(rimLamp);
  }

  // Twin armored dreadnought weapon sponsons on port & starboard
  for (const side of [-1, 1]) {
    const grp = side === -1 ? leftArm : rightArm;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.3, 4.4), armorMat);
    wing.position.set(side * 14.5, -0.4, 1.2);
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 4.8, 10), obsidianMat);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(side * 16.2, -0.6, 3.4);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), crimsonGlowMat);
    tip.position.set(side * 16.2, -0.6, 5.9);
    grp.add(wing, cannon, tip);
  }

  // Underside Planet-Cracker emitter core (hitFlash anchor)
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 1), crimsonGlowMat);
  coreMesh.position.y = -5.2;
  torso.add(coreMesh);

  // Massive spinning alien containment ring
  const halo = new THREE.Mesh(new THREE.TorusGeometry(16.4, 0.65, 10, 44), violetGlowMat);
  halo.rotation.x = Math.PI / 2;
  group.add(halo);

  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(17.5, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  return { group, variant: 'alien_mothership', torso, head, leftArm, rightArm, coreMesh, hitProxy, halo };
}

export interface Ch5P3StoryRig {
  group: THREE.Group;
  earthSphere: THREE.Mesh;
  moonSphere: THREE.Mesh;
  warpPortals: THREE.Mesh[];
  armadaGroup: THREE.Group;
  armadaShips: THREE.Group[];
  armadaBoss: THREE.Group;
  squadShips: THREE.Group[];
  earthHelpShips: THREE.Group[];
  earthHelpPlumes: THREE.Mesh[];
  arrivalFlashLight: THREE.PointLight;
}

export function createCh5P3StoryScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5P3StoryRig {
  const group = new THREE.Group();

  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(22, 42, 32),
    new THREE.MeshStandardMaterial({
      map: textures.earthMap,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );
  earthSphere.position.set(0, -14, 18);
  earthSphere.add(createAtmosphereHalo(23.8, 0x38bdf8));
  group.add(earthSphere);

  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }),
  );
  moonSphere.position.set(34, 18, -32);
  group.add(moonSphere);

  // 5 Violet/Crimson Alien Invasion Warp Portals opening ahead of Earth during 10..1 countdown
  const warpPortals: THREE.Mesh[] = [];
  const portalCoords: Array<[number, number, number, number]> = [
    [0, 12, -52, 14],
    [-26, 16, -46, 8],
    [26, 16, -46, 8],
    [-16, 4, -40, 6.5],
    [16, 4, -40, 6.5],
  ];
  portalCoords.forEach(([px, py, pz, pr]) => {
    const portal = new THREE.Mesh(
      new THREE.TorusGeometry(pr, 0.55, 10, 36),
      new THREE.MeshBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
      }),
    );
    portal.position.set(px, py, pz);
    portal.scale.setScalar(0.05);
    group.add(portal);
    warpPortals.push(portal);
  });

  // Incoming Alien Armada + Mothership emerging from portals at countdown 0
  const armadaGroup = new THREE.Group();
  const armadaShips: THREE.Group[] = [];
  const ufoLayouts: Array<[number, number, number, 'ufo_small' | 'ufo_medium' | 'ufo_big']> = [
    [-22, 14, -46, 'ufo_small'],
    [22, 14, -46, 'ufo_small'],
    [-12, 18, -44, 'ufo_small'],
    [12, 18, -44, 'ufo_small'],
    [-28, 7, -42, 'ufo_medium'],
    [28, 7, -42, 'ufo_medium'],
    [-14, 6, -48, 'ufo_medium'],
    [14, 6, -48, 'ufo_medium'],
    [-18, 12, -54, 'ufo_big'],
    [18, 12, -54, 'ufo_big'],
  ];
  ufoLayouts.forEach(([ux, uy, uz, v]) => {
    const rig = createGreyUfoRig(v);
    rig.group.scale.setScalar(v === 'ufo_big' ? 0.45 : 0.72);
    rig.group.position.set(ux, uy, uz);
    armadaGroup.add(rig.group);
    armadaShips.push(rig.group);
  });

  const bossRig = createAlienMothershipRig();
  bossRig.group.scale.setScalar(0.88);
  bossRig.group.position.set(0, 14, -62);
  armadaGroup.add(bossRig.group);
  group.add(armadaGroup);

  const titaniumMat = new THREE.MeshStandardMaterial({
    map: textures.starshipHull,
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.85 });
  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const helpPlumeMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const buildHumanCruiser = (accentHex: number, cruiserScale = 1): { ship: THREE.Group; plume: THREE.Mesh } => {
    const ship = new THREE.Group();
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.4,
    });
    const hull = new THREE.Mesh(new THREE.ConeGeometry(0.55 * cruiserScale, 3.6 * cruiserScale, 8), titaniumMat);
    hull.rotation.x = -Math.PI / 2;
    const wings = new THREE.Mesh(
      new THREE.BoxGeometry(3.8 * cruiserScale, 0.1 * cruiserScale, 1.35 * cruiserScale),
      darkMetalMat,
    );
    wings.position.z = 0.5 * cruiserScale;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(0.52 * cruiserScale, 0.3 * cruiserScale, 1.0 * cruiserScale),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: isSoftwareGl ? 0.65 : 0.82,
      }),
    );
    canopy.position.set(0, 0.22 * cruiserScale, -0.3 * cruiserScale);
    const strips = new THREE.Mesh(
      new THREE.BoxGeometry(3.95 * cruiserScale, 0.14 * cruiserScale, 0.32 * cruiserScale),
      accentMat,
    );
    strips.position.z = 0.78 * cruiserScale;
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.36 * cruiserScale, 2.8 * cruiserScale, 8),
      cruiserScale > 1.1 ? helpPlumeMat : plumeMat,
    );
    plume.rotation.x = Math.PI / 2;
    plume.position.set(0, 0, 3.0 * cruiserScale);
    ship.add(hull, wings, canopy, strips, plume);
    return { ship, plume };
  };

  // Our 6 Squad High-Tech Ships hovering in forward orbit facing the portals
  const squadShips: THREE.Group[] = [];
  const squadColors = [0x38bdf8, 0xf97316, 0x10b981, 0xef4444, 0xf59e0b, 0x22d3ee];
  const squadCoords: Array<[number, number, number]> = [
    [0, 6.2, 6],
    [-4.5, 5.4, 8],
    [4.5, 5.4, 8],
    [-8.5, 4.4, 10.5],
    [8.5, 4.4, 10.5],
    [0, 3.8, 12],
  ];
  squadCoords.forEach(([sx, sy, sz], idx) => {
    const { ship } = buildHumanCruiser(squadColors[idx], 0.92);
    ship.position.set(sx, sy, sz);
    group.add(ship);
    squadShips.push(ship);
  });

  // Earth Defense Reinforcements rising up from Earth atmosphere ("Humans sends help from earth")
  const earthHelpShips: THREE.Group[] = [];
  const earthHelpPlumes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const { ship, plume } = buildHumanCruiser(i % 2 === 0 ? 0x38bdf8 : 0xf59e0b, 1.25);
    ship.visible = false;
    group.add(ship);
    earthHelpShips.push(ship);
    earthHelpPlumes.push(plume);
  }

  const arrivalFlashLight = new THREE.PointLight(0xc084fc, 0, 120);
  arrivalFlashLight.position.set(0, 12, -32);
  const keyLight = new THREE.PointLight(0xe0f2fe, 2.4, 140);
  keyLight.position.set(16, 22, 18);
  group.add(arrivalFlashLight, keyLight);

  return {
    group,
    earthSphere,
    moonSphere,
    warpPortals,
    armadaGroup,
    armadaShips,
    armadaBoss: bossRig.group,
    squadShips,
    earthHelpShips,
    earthHelpPlumes,
    arrivalFlashLight,
  };
}

export interface Ch5P3LaserEndingRig {
  group: THREE.Group;
  siloGroup: THREE.Group;
  blastDoorL: THREE.Mesh;
  blastDoorR: THREE.Mesh;
  collectorRings: THREE.Mesh[];
  collectorCrystals: THREE.Mesh[];
  chargeCore: THREE.Mesh;
  chargeLight: THREE.PointLight;
  siloBeamMesh: THREE.Mesh;
  siloBeamCore: THREE.Mesh;
  skyMothership: THREE.Group;
  orbitImpactGroup: THREE.Group;
  orbitEarth: THREE.Mesh;
  orbitMothership: THREE.Group;
  orbitLaserBeam: THREE.Mesh;
  orbitBeamCore: THREE.Mesh;
  explosionShards: THREE.Mesh[];
  shockwaveRings: THREE.Mesh[];
  explosionFlashLight: THREE.PointLight;
}

export function createCh5P3LaserEndingScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch5P3LaserEndingRig {
  const group = new THREE.Group();

  // --- SUB-SCENE A: INSIDE EARTH SUBTERRANEAN PLANETARY LASER CANNON SILO ---
  const siloGroup = new THREE.Group();
  group.add(siloGroup);

  const vaultWallMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.72,
    side: THREE.DoubleSide,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.75,
    metalness: 0.35,
  });
  const trimCyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.45,
  });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beamCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Cylindrical underground silo chamber open to the sky at top (y = 14)
  const siloFloor = new THREE.Mesh(new THREE.CircleGeometry(15, 32), concreteMat);
  siloFloor.rotation.x = -Math.PI / 2;
  const siloWall = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 16, 28, 1, true), vaultWallMat);
  siloWall.position.y = 8;
  siloGroup.add(siloFloor, siloWall);

  // Structural earth chamber ribs & technician catwalk consoles
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.9, 15.5, 1.1), concreteMat);
    rib.position.set(Math.cos(a) * 13.8, 7.7, Math.sin(a) * 13.8);
    rib.rotation.y = -a;
    const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 15, 0.24), trimCyanMat);
    conduit.position.set(Math.cos(a) * 13.1, 7.6, Math.sin(a) * 13.1);
    siloGroup.add(rib, conduit);
  }

  // Sliding armored Earth surface hatch / blast doors at silo roof (y = 14.2)
  const doorMat = new THREE.MeshStandardMaterial({
    map: textures.rocketHull,
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.8,
  });
  const blastDoorL = new THREE.Mesh(new THREE.BoxGeometry(14, 0.85, 26), doorMat);
  blastDoorL.position.set(-7.0, 14.2, 0);
  const blastDoorR = new THREE.Mesh(new THREE.BoxGeometry(14, 0.85, 26), doorMat);
  blastDoorR.position.set(7.0, 14.2, 0);
  siloGroup.add(blastDoorL, blastDoorR);

  // Planetary Laser Cannon Assembly at center of underground vault
  const cannonBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.4, 2.2, 20), concreteMat);
  cannonBase.position.y = 1.1;
  const emitterBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 6.2, 20), doorMat);
  emitterBarrel.position.y = 4.6;
  siloGroup.add(cannonBase, emitterBarrel);

  const collectorRings: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6 + r * 0.45, 0.16, 10, 32),
      trimCyanMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 3.2 + r * 1.45;
    siloGroup.add(ring);
    collectorRings.push(ring);
  }

  const collectorCrystals: THREE.Mesh[] = [];
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.4, 0.9), concreteMat);
    pylon.position.set(Math.cos(a) * 5.2, 2.7, Math.sin(a) * 5.2);
    pylon.rotation.y = -a;
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), trimCyanMat);
    crystal.position.set(Math.cos(a) * 4.5, 5.4, Math.sin(a) * 4.5);
    siloGroup.add(pylon, crystal);
    collectorCrystals.push(crystal);
  }

  const chargeCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 20, 16),
    new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    }),
  );
  chargeCore.position.y = 8.4;
  chargeCore.scale.setScalar(0.15);
  siloGroup.add(chargeCore);

  const chargeLight = new THREE.PointLight(0x38bdf8, 1.8, 36);
  chargeLight.position.set(0, 8.6, 0);
  siloGroup.add(chargeLight);

  // Skyward colossal Laser Beam shooting out of Earth silo
  const siloBeamMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.9, 140, 20), beamMat);
  siloBeamMesh.position.y = 77;
  siloBeamMesh.visible = false;
  const siloBeamCore = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 140, 16), beamCoreMat);
  siloBeamCore.position.y = 77;
  siloBeamCore.visible = false;
  siloGroup.add(siloBeamMesh, siloBeamCore);

  // Silhouette of Mothership hovering directly above Earth shaft opening
  const skyMothershipRig = createAlienMothershipRig();
  const skyMothership = skyMothershipRig.group;
  skyMothership.scale.setScalar(0.85);
  skyMothership.position.set(0, 48, -6);
  siloGroup.add(skyMothership);

  const siloFill = new THREE.PointLight(0x7dd3fc, 2.2, 42);
  siloFill.position.set(0, 11, 6);
  siloGroup.add(siloFill);

  // --- SUB-SCENE B: ORBITAL FINAL BLOW & MOTHERSHIP DESTRUCTION ---
  const orbitImpactGroup = new THREE.Group();
  orbitImpactGroup.visible = false;
  group.add(orbitImpactGroup);

  const orbitEarth = new THREE.Mesh(
    new THREE.SphereGeometry(36, 40, 28),
    new THREE.MeshStandardMaterial({
      map: textures.earthMap,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );
  orbitEarth.position.set(0, -46, -18);
  orbitEarth.add(createAtmosphereHalo(37.8, 0x38bdf8));
  orbitImpactGroup.add(orbitEarth);

  const orbitBossRig = createAlienMothershipRig();
  const orbitMothership = orbitBossRig.group;
  orbitMothership.scale.setScalar(1.25);
  orbitMothership.position.set(0, 14, -22);
  orbitImpactGroup.add(orbitMothership);

  const orbitLaserBeam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.2, 95, 22), beamMat);
  orbitLaserBeam.position.set(0, -14, -20);
  orbitLaserBeam.rotation.x = -0.14;
  orbitLaserBeam.visible = false;
  const orbitBeamCore = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.95, 95, 16), beamCoreMat);
  orbitBeamCore.position.copy(orbitLaserBeam.position);
  orbitBeamCore.rotation.copy(orbitLaserBeam.rotation);
  orbitBeamCore.visible = false;
  orbitImpactGroup.add(orbitLaserBeam, orbitBeamCore);

  const explosionShards: THREE.Mesh[] = [];
  const shardColors = [0xef4444, 0xf97316, 0xfacc15, 0xa855f7, 0x334155];
  const shardCount = isSoftwareGl ? 18 : 28;
  for (let i = 0; i < shardCount; i++) {
    const col = shardColors[i % shardColors.length];
    const shard = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.85 + (i % 4) * 0.55, 0),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: i % 5 === 4 ? 0.2 : 1.5,
        roughness: 0.35,
      }),
    );
    shard.visible = false;
    orbitImpactGroup.add(shard);
    explosionShards.push(shard);
  }

  const shockwaveRings: THREE.Mesh[] = [];
  for (let r = 0; r < 2; r++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6 + r * 2, 0.6, 10, 42),
      new THREE.MeshBasicMaterial({
        color: r === 0 ? 0xfbbf24 : 0x38bdf8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ring.position.copy(orbitMothership.position);
    ring.rotation.x = Math.PI / 2 - r * 0.6;
    orbitImpactGroup.add(ring);
    shockwaveRings.push(ring);
  }

  const explosionFlashLight = new THREE.PointLight(0xfef08a, 0, 160);
  explosionFlashLight.position.copy(orbitMothership.position);
  const orbitKey = new THREE.PointLight(0xe0f2fe, 2.2, 130);
  orbitKey.position.set(18, 22, 18);
  orbitImpactGroup.add(explosionFlashLight, orbitKey);

  return {
    group,
    siloGroup,
    blastDoorL,
    blastDoorR,
    collectorRings,
    collectorCrystals,
    chargeCore,
    chargeLight,
    siloBeamMesh,
    siloBeamCore,
    skyMothership,
    orbitImpactGroup,
    orbitEarth,
    orbitMothership,
    orbitLaserBeam,
    orbitBeamCore,
    explosionShards,
    shockwaveRings,
    explosionFlashLight,
  };
}
