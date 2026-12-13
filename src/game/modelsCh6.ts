import * as THREE from 'three';
import type { GameTextures } from './textures';
import {
  INITIAL_CH6_LAB_DESTRUCTIBLES,
  INITIAL_CH6_MOTHERSHIP_TASKS,
  type Ch6DestructibleKind,
  type ShuttleTaskId,
} from './types';
import { createAtmosphereHalo, type CabinStationRig, type KeiActorRig } from './models';
import { createGreyUfoRig } from './modelsCh4';

export function createArmedGreyRig(
  variant: 'grey_soldier' | 'grey_commander',
): KeiActorRig {
  const isBoss = variant === 'grey_commander';
  const scale = isBoss ? 2.18 : 1.08;
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x64748b : 0x94a3b8,
    roughness: 0.36,
    metalness: 0.32,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x160926 : 0x0f172a,
    roughness: 0.34,
    metalness: 0.78,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x6b21a8 : 0x3b0764,
    roughness: 0.28,
    metalness: 0.65,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x05030a,
    roughness: 0.05,
    metalness: 0.92,
  });
  const glowColor = isBoss ? 0xe879f9 : 0xa855f7;
  const coreMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: isBoss ? 1.85 : 1.55,
    roughness: 0.15,
  });

  // Articulated legs
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.19 * scale, 0.92 * scale, 0);
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105 * scale, 0.08 * scale, 0.48 * scale, 8),
      armorMat,
    );
    thigh.position.y = -0.24 * scale;
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075 * scale, 0.06 * scale, 0.46 * scale, 8),
      plateMat,
    );
    shin.position.y = -0.66 * scale;
    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.16 * scale, 0.11 * scale, 0.28 * scale),
      armorMat,
    );
    boot.position.set(0, -0.88 * scale, 0.05 * scale);
    leg.add(thigh, shin, boot);
    group.add(leg);
    return leg;
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Armored Torso
  const torso = new THREE.Group();
  torso.position.y = 1.28 * scale;
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.18 * scale, 0.72 * scale, 10),
    armorMat,
  );
  chest.castShadow = true;
  torso.add(chest);

  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.5 * scale, 0.36 * scale, 0.34 * scale),
    plateMat,
  );
  chestPlate.position.set(0, 0.08 * scale, 0.05 * scale);
  torso.add(chestPlate);

  if (isBoss) {
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(
        new THREE.ConeGeometry(0.24 * scale, 0.48 * scale, 6),
        plateMat,
      );
      pauldron.position.set(side * 0.44 * scale, 0.34 * scale, 0);
      pauldron.rotation.z = side * -0.6;
      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(0.16 * scale, 0.03 * scale, 6, 14),
        coreMat,
      );
      trim.position.set(side * 0.4 * scale, 0.28 * scale, 0);
      trim.rotation.y = Math.PI / 2;
      torso.add(pauldron, trim);
    }
  }

  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.13 * scale, 0), coreMat);
  coreMesh.position.set(0, 0.1 * scale, 0.24 * scale);
  torso.add(coreMesh);
  group.add(torso);

  // Bulbous Grey Head + Large Almond Eyes
  const head = new THREE.Group();
  head.position.set(0, 1.88 * scale, 0.04 * scale);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.27 * scale, 14, 12), skinMat);
  cranium.scale.set(0.96, 1.18, 1.14);
  cranium.position.y = 0.08 * scale;
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.24 * scale, 10), skinMat);
  jaw.rotation.x = Math.PI;
  jaw.position.set(0, -0.1 * scale, 0.04 * scale);
  head.add(cranium, jaw);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.098 * scale, 10, 8), eyeMat);
    eye.scale.set(0.75, 1.28, 0.6);
    eye.position.set(side * 0.105 * scale, 0.02 * scale, 0.225 * scale);
    eye.rotation.z = side * -0.35;
    eye.rotation.y = side * 0.24;
    head.add(eye);
  }

  if (isBoss) {
    const visorCrown = new THREE.Mesh(
      new THREE.TorusGeometry(0.25 * scale, 0.032 * scale, 6, 18),
      coreMat,
    );
    visorCrown.rotation.x = Math.PI / 2 - 0.18;
    visorCrown.position.y = 0.24 * scale;
    head.add(visorCrown);
  }
  group.add(head);

  // Left stabilizer arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34 * scale, 1.54 * scale, 0);
  const armLUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07 * scale, 0.055 * scale, 0.44 * scale, 8),
    armorMat,
  );
  armLUpper.position.y = -0.2 * scale;
  const armLFore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.042 * scale, 0.4 * scale, 8),
    skinMat,
  );
  armLFore.position.set(0.04 * scale, -0.45 * scale, 0.16 * scale);
  armLFore.rotation.x = -0.68;
  leftArm.add(armLUpper, armLFore);
  group.add(leftArm);

  // Right gun-bearing arm + Alien Plasma Rifle / Heavy Multi-Barrel Cannon
  const rightArm = new THREE.Group();
  rightArm.position.set(0.36 * scale, 1.54 * scale, 0.04 * scale);
  const armRUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075 * scale, 0.06 * scale, 0.42 * scale, 8),
    armorMat,
  );
  armRUpper.position.y = -0.18 * scale;
  const armRFore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.048 * scale, 0.36 * scale, 8),
    plateMat,
  );
  armRFore.position.set(0, -0.34 * scale, 0.16 * scale);
  armRFore.rotation.x = -Math.PI / 2.3;
  rightArm.add(armRUpper, armRFore);

  const gunGroup = new THREE.Group();
  gunGroup.position.set(0, -0.36 * scale, 0.42 * scale);
  const gunBody = new THREE.Mesh(
    new THREE.BoxGeometry(isBoss ? 0.24 * scale : 0.14 * scale, isBoss ? 0.24 * scale : 0.16 * scale, isBoss ? 0.96 * scale : 0.68 * scale),
    armorMat,
  );
  const gunRail = new THREE.Mesh(
    new THREE.BoxGeometry(isBoss ? 0.12 * scale : 0.07 * scale, 0.07 * scale, isBoss ? 1.12 * scale : 0.78 * scale),
    coreMat,
  );
  gunRail.position.y = isBoss ? 0.14 * scale : 0.09 * scale;
  const muzzleCore = new THREE.Mesh(
    new THREE.SphereGeometry(isBoss ? 0.11 * scale : 0.065 * scale, 8, 8),
    coreMat,
  );
  muzzleCore.position.z = isBoss ? 0.56 * scale : 0.4 * scale;
  gunGroup.add(gunBody, gunRail, muzzleCore);

  if (isBoss) {
    // Heavy rotary side barrels for the Large Grey Boss Gun
    for (const bx of [-0.11, 0.11]) {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045 * scale, 0.045 * scale, 1.05 * scale, 8),
        plateMat,
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(bx * scale, 0, 0.15 * scale);
      gunGroup.add(barrel);
    }
  }
  rightArm.add(gunGroup);
  group.add(rightArm);

  let halo: THREE.Mesh | undefined;
  if (isBoss) {
    halo = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.065, 8, 24), coreMat);
    halo.position.set(0, 2.68 * scale, -0.15);
    group.add(halo);
  }

  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68 * scale, 0.68 * scale, 2.35 * scale, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.y = 1.18 * scale;
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  return {
    group,
    variant,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    coreMesh,
    hitProxy,
    halo,
  };
}

export interface Ch6EarthStoryRig {
  group: THREE.Group;
  spyUfo: THREE.Group;
  spyBeam: THREE.Mesh;
  spyAstronaut: THREE.Group;
  mothership: THREE.Group;
  mothershipPlumes: THREE.Mesh[];
  mothershipRamp: THREE.Mesh;
  aaronPlanet: THREE.Mesh;
  warpStreaks: THREE.InstancedMesh;
  streakSeeds: Array<{ x: number; y: number; z: number; speed: number }>;
}

export function createCh6EarthStoryScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch6EarthStoryRig {
  const group = new THREE.Group();

  const tarmacMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.78,
    metalness: 0.25,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.74,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x090d1a,
    roughness: 0.42,
    metalness: 0.8,
  });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.55,
    roughness: 0.15,
  });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  // Earth Spaceport Tarmac & Landing Ring
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, 0.5, 48), tarmacMat);
  pad.position.y = -0.25;
  pad.receiveShadow = true;
  group.add(pad);

  const ringMark = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.16, 6, 48), cyanGlow);
  ringMark.rotation.x = Math.PI / 2;
  ringMark.position.y = 0.04;
  group.add(ringMark);

  // Hangar towers & Perimeter floodlights
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const tx = Math.cos(a) * 26;
    const tz = Math.sin(a) * 26;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 12 + (i % 2) * 4, 2.6), darkMat);
    tower.position.set(tx, (12 + (i % 2) * 4) * 0.5, tz);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), i % 2 === 0 ? cyanGlow : purpleGlow);
    beacon.position.set(tx, 12.4 + (i % 2) * 4, tz);
    group.add(tower, beacon);
  }

  // Earth horizon dome
  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(72, 32, 24),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.72 }),
  );
  earthSphere.position.set(0, -76.5, 0);
  group.add(earthSphere);

  // Human Spy UFO (returning from Planet AARON recon)
  const spyRig = createGreyUfoRig('ufo_medium');
  const spyUfo = spyRig.group;
  spyUfo.scale.setScalar(1.35);
  spyUfo.position.set(-14, 18, -10);
  const spyBeam = new THREE.Mesh(
    new THREE.ConeGeometry(3.4, 9.5, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  spyBeam.position.set(0, -4.4, 0);
  spyUfo.add(spyBeam);
  group.add(spyUfo);

  // Scout Astronaut emerging from Spy UFO
  const spyAstronaut = new THREE.Group();
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.4,
    clearcoat: isSoftwareGl ? 0 : 1,
  });
  const suitMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.2 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.45 });
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.85, 8), suitMat);
    leg.position.set(s * 0.16, 0.42, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.7, 8), suitMat);
    arm.position.set(s * 0.32, 1.18, 0.08);
    arm.rotation.z = s * 0.18;
    spyAstronaut.add(leg, arm);
  }
  const astroTorso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.32), suitMat);
  astroTorso.position.y = 1.22;
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.22), accentMat);
  pack.position.set(0, 1.25, -0.25);
  const astroHelm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), suitMat);
  astroHelm.position.y = 1.76;
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), visorMat);
  visor.position.set(0, 1.76, 0.11);
  spyAstronaut.add(astroTorso, pack, astroHelm, visor);
  spyAstronaut.position.set(-7.5, 0, -2.5);
  spyAstronaut.visible = false;
  group.add(spyAstronaut);

  // Huge Human Mothership (squad boards it to warp to Planet AARON)
  const mothership = new THREE.Group();
  const hullBody = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 24), alloyMat);
  hullBody.position.y = 4.5;
  const bowBridge = new THREE.Mesh(new THREE.ConeGeometry(4.2, 8.5, 6), alloyMat);
  bowBridge.rotation.x = -Math.PI / 2;
  bowBridge.position.set(0, 4.6, -15.8);
  const deckTower = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 7.2), darkMat);
  deckTower.position.set(0, 7.6, -3.5);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.1, 0.3), cyanGlow);
  bridgeGlass.position.set(0, 8.0, -7.1);
  mothership.add(hullBody, bowBridge, deckTower, bridgeGlass);

  // Side armored wings + Neon-purple Warp Nacelle Rings
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.75, 11), darkMat);
    wing.position.set(s * 9.6, 4.1, 2.2);
    const enginePod = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 9.2, 14), alloyMat);
    enginePod.rotation.x = Math.PI / 2;
    enginePod.position.set(s * 13.8, 4.2, 2.4);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 8, 28), purpleGlow);
    ring.position.set(s * 13.8, 4.2, -1.5);
    mothership.add(wing, enginePod, ring);
  }

  const mothershipPlumes: THREE.Mesh[] = [];
  for (const px of [-13.8, -3.4, 3.4, 13.8]) {
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(px === -13.8 || px === 13.8 ? 1.5 : 1.1, 8.5, 12),
      new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    plume.rotation.x = Math.PI / 2;
    plume.position.set(px, 4.2, 11.8);
    mothership.add(plume);
    mothershipPlumes.push(plume);
  }

  const mothershipRamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 6.2), alloyMat);
  mothershipRamp.position.set(0, 1.2, 13.4);
  mothershipRamp.rotation.x = 0.34;
  mothership.add(mothershipRamp);

  mothership.position.set(16, 0, -18);
  group.add(mothership);

  // Planet AARON (revealed at end of warp jump)
  const aaronPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(28, 36, 28),
    new THREE.MeshStandardMaterial({
      color: 0x3b0764,
      emissive: 0x581c87,
      emissiveIntensity: 0.45,
      roughness: 0.62,
      metalness: 0.28,
    }),
  );
  aaronPlanet.add(createAtmosphereHalo(31.5, 0xa855f7));
  const aaronRing = new THREE.Mesh(
    new THREE.RingGeometry(36, 48, 48),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    }),
  );
  aaronRing.rotation.x = Math.PI / 2.3;
  aaronPlanet.add(aaronRing);
  aaronPlanet.position.set(0, 12, -96);
  aaronPlanet.visible = false;
  group.add(aaronPlanet);

  // Hyperspace Warp Streaks
  const streakCount = 120;
  const warpStreaks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.12, 0.12, 7.5),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    streakCount,
  );
  const streakSeeds: Array<{ x: number; y: number; z: number; speed: number }> = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < streakCount; i++) {
    const a = (i / streakCount) * Math.PI * 2 * 5;
    const rad = 14 + (i % 7) * 5.5;
    const seed = {
      x: Math.cos(a) * rad,
      y: Math.sin(a) * rad + 6,
      z: -140 + (i * 2.4) % 200,
      speed: 85 + (i % 5) * 28,
    };
    streakSeeds.push(seed);
    dummy.position.set(seed.x, seed.y, seed.z);
    dummy.updateMatrix();
    warpStreaks.setMatrixAt(i, dummy.matrix);
  }
  warpStreaks.instanceMatrix.needsUpdate = true;
  warpStreaks.visible = false;
  group.add(warpStreaks);

  return {
    group,
    spyUfo,
    spyBeam,
    spyAstronaut,
    mothership,
    mothershipPlumes,
    mothershipRamp,
    aaronPlanet,
    warpStreaks,
    streakSeeds,
  };
}

export interface Ch6MothershipInteriorRig {
  group: THREE.Group;
  stations: Partial<Record<ShuttleTaskId, CabinStationRig>>;
  coreCrystal: THREE.Group;
  aaronOutside: THREE.Mesh;
  parkedSpyUfo: THREE.Group;
  holoMap: THREE.Group;
}

function createCh6MothershipPedestal(
  id: ShuttleTaskId,
  pos: [number, number, number],
  accentHex: number,
  isSoftwareGl: boolean,
): CabinStationRig {
  const stGroup = new THREE.Group();
  stGroup.position.set(pos[0], 0, pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x090d1a, roughness: 0.38, metalness: 0.8 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 });
  const statusMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 8, 28), statusMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = 0.05;
  stGroup.add(holoRing);

  const beaconLight = new THREE.PointLight(accentHex, 1.35, 8.5);
  beaconLight.position.set(0, 2.0, 0);
  stGroup.add(beaconLight);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.76, 0.92, 10), darkMat);
  base.position.y = 0.46;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.14, 10), alloyMat);
  collar.position.y = 0.96;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.42, 0.05),
    new THREE.MeshPhysicalMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.72,
    }),
  );
  screen.position.set(0, 1.18, 0.45);
  screen.rotation.x = -0.45;
  stGroup.add(base, collar, screen);

  const animParts: THREE.Object3D[] = [];
  const holoObj = new THREE.Mesh(
    id === 'ch6_ms_warp' || id === 'ch6_ms_reactor'
      ? new THREE.OctahedronGeometry(0.24, 0)
      : id === 'ch6_ms_shields' || id === 'ch6_ms_scanner'
        ? new THREE.TorusGeometry(0.32, 0.045, 8, 20)
        : new THREE.BoxGeometry(0.34, 0.34, 0.34),
    statusMat,
  );
  holoObj.position.y = 1.66;
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 6, 20), alloyMat);
  orbitRing.position.y = 1.66;
  orbitRing.rotation.x = 1.05;
  stGroup.add(holoObj, orbitRing);
  animParts.push(holoObj, orbitRing);

  return { id, group: stGroup, holoRing, beaconLight, statusMat, animParts };
}

export function createCh6MothershipInteriorScene(
  textures: GameTextures,
  isSoftwareGl: boolean,
): Ch6MothershipInteriorRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.65,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.72,
  });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.35,
  });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
  });

  // Spacious 30m x 22m Mothership Bridge & Hangar Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 22), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 22), wallMat);
  ceiling.position.y = 8.4;
  group.add(ceiling);

  // Side walls + Bow panoramic glass looking at Planet AARON
  for (const s of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 8.6, 22), wallMat);
    sideWall.position.set(s * 14.8, 4.1, 0);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 20), purpleGlow);
    strip.position.set(s * 14.35, 2.4, 0);
    group.add(sideWall, strip);
  }
  const aftWall = new THREE.Mesh(new THREE.BoxGeometry(30, 8.6, 0.8), wallMat);
  aftWall.position.set(0, 4.1, 10.8);
  group.add(aftWall);

  // Bow window mullions
  const bowWallBottom = new THREE.Mesh(new THREE.BoxGeometry(30, 2.0, 0.8), wallMat);
  bowWallBottom.position.set(0, 1.0, -10.8);
  const bowGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(28.5, 6.2),
    new THREE.MeshPhysicalMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.22,
      roughness: 0.08,
    }),
  );
  bowGlass.position.set(0, 5.1, -10.6);
  group.add(bowWallBottom, bowGlass);

  // Planet AARON visible outside the bow window
  const aaronOutside = new THREE.Mesh(
    new THREE.SphereGeometry(26, 32, 24),
    new THREE.MeshStandardMaterial({
      color: 0x3b0764,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.5,
      roughness: 0.6,
    }),
  );
  aaronOutside.add(createAtmosphereHalo(29.5, 0xc084fc));
  aaronOutside.position.set(0, 6.5, -58);
  group.add(aaronOutside);

  // Central Antimatter Core Crystal Column
  const coreCrystal = new THREE.Group();
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.8, 12), wallMat);
  basePlinth.position.y = 0.4;
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), purpleGlow);
  crystal.position.y = 2.6;
  const holoMap = new THREE.Group();
  const mapRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 8, 32), cyanGlow);
  mapRing1.rotation.x = Math.PI / 2.2;
  mapRing1.position.y = 2.6;
  const mapRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 8, 28), purpleGlow);
  mapRing2.rotation.y = Math.PI / 3;
  mapRing2.position.y = 2.6;
  holoMap.add(mapRing1, mapRing2);
  coreCrystal.add(basePlinth, crystal, holoMap);
  group.add(coreCrystal);

  // Parked Spy UFO in SE Bay (mini scale)
  const parkedRig = createGreyUfoRig('ufo_small');
  const parkedSpyUfo = parkedRig.group;
  parkedSpyUfo.scale.setScalar(1.35);
  parkedSpyUfo.position.set(9.8, 1.15, 7.2);
  group.add(parkedSpyUfo);

  // 8 Interactive Mothership Tasks
  const stations: Partial<Record<ShuttleTaskId, CabinStationRig>> = {};
  for (const spec of INITIAL_CH6_MOTHERSHIP_TASKS) {
    const colorNum = parseInt(spec.accentHex.replace('#', ''), 16);
    const rig = createCh6MothershipPedestal(spec.id, spec.position, colorNum, isSoftwareGl);
    stations[spec.id] = rig;
    group.add(rig.group);
  }

  return { group, stations, coreCrystal, aaronOutside, parkedSpyUfo, holoMap };
}

export interface Ch6BunkerDropRig {
  group: THREE.Group;
  spyUfo: THREE.Group;
  spyBeam: THREE.Mesh;
  gateLeft: THREE.Mesh;
  gateRight: THREE.Mesh;
  breachGlow: THREE.Mesh;
  breachLight: THREE.PointLight;
  aaronHorizon: THREE.Mesh;
}

export function createCh6BunkerDropScene(textures: GameTextures): Ch6BunkerDropRig {
  const group = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x1b1128,
    roughness: 0.92,
    metalness: 0.15,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x0f0818,
    roughness: 0.38,
    metalness: 0.82,
  });
  const neonPurple = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0xa855f7,
    emissiveIntensity: 1.6,
  });

  // Planet AARON volcanic plateau
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(70, 74, 1.0, 48), rockMat);
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  group.add(ground);

  // Jagged alien cliffs framing the Bunker entrance
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(4.5 + (i % 3) * 1.5, 16 + (i % 4) * 5, 6),
      rockMat,
    );
    spire.position.set(side * (16 + (i % 5) * 4.5), 6.5, -18 + (i % 7) * 7);
    group.add(spire);
  }

  // Fortified Alien Bunker Facade at z = -18
  const bunkerWallL = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 6), obsidianMat);
  bunkerWallL.position.set(-11, 7, -18);
  const bunkerWallR = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 6), obsidianMat);
  bunkerWallR.position.set(11, 7, -18);
  const bunkerHeader = new THREE.Mesh(new THREE.BoxGeometry(36, 5.5, 6.5), obsidianMat);
  bunkerHeader.position.set(0, 12.2, -18);
  const archTrim = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 0.5), neonPurple);
  archTrim.position.set(0, 9.2, -14.8);
  group.add(bunkerWallL, bunkerWallR, bunkerHeader, archTrim);

  // Heavy Bunker Doors that blow / slide apart
  const gateLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.8, 1.2), obsidianMat);
  gateLeft.position.set(-2.15, 4.4, -17.6);
  const gateRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.8, 1.2), obsidianMat);
  gateRight.position.set(2.15, 4.4, -17.6);
  group.add(gateLeft, gateRight);

  const breachGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 16, 14),
    new THREE.MeshBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  breachGlow.position.set(0, 3.6, -16.8);
  const breachLight = new THREE.PointLight(0xe879f9, 0, 34);
  breachLight.position.set(0, 4.0, -15.5);
  group.add(breachGlow, breachLight);

  // Spy UFO delivering the squad
  const spyRig = createGreyUfoRig('ufo_medium');
  const spyUfo = spyRig.group;
  spyUfo.scale.setScalar(1.45);
  spyUfo.position.set(0, 24, 10);
  const spyBeam = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 12, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  spyBeam.position.set(0, -5.5, 0);
  spyUfo.add(spyBeam);
  group.add(spyUfo);

  const aaronHorizon = new THREE.Mesh(
    new THREE.TorusGeometry(64, 1.6, 8, 48, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.35 }),
  );
  aaronHorizon.position.set(0, 38, -75);
  group.add(aaronHorizon);

  return {
    group,
    spyUfo,
    spyBeam,
    gateLeft,
    gateRight,
    breachGlow,
    breachLight,
    aaronHorizon,
  };
}

export interface Ch6CorridorAndHackRig {
  group: THREE.Group;
  securityBarrier: THREE.Mesh;
  wireHoloRing: THREE.Mesh;
  wireCoilMesh: THREE.Mesh;
  socketHoloRing: THREE.Mesh;
  pluggedWireCable: THREE.Mesh;
  wireCableMat: THREE.MeshStandardMaterial;
  computerHoloRing: THREE.Mesh;
  computerScreenMat: THREE.MeshStandardMaterial;
  blastGateLeft: THREE.Mesh;
  blastGateRight: THREE.Mesh;
  gateBeaconMat: THREE.MeshStandardMaterial;
  labPortalThreshold: THREE.Mesh;
}

export function createCh6CorridorAndHackScene(
  textures: GameTextures,
): Ch6CorridorAndHackRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x161224,
    roughness: 0.48,
    metalness: 0.62,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0b0714,
    roughness: 0.42,
    metalness: 0.78,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    roughness: 0.35,
    metalness: 0.68,
  });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.5,
  });

  // Main Corridor Floor (26m wide x 54m long: x -13..13, z -27..27)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 54), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(26, 0.5, 54), wallMat);
  ceiling.position.y = 9.2;
  group.add(floor, ceiling);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.6, 54), wallMat);
    sideWall.position.set(side * 12.8, 4.6, 0);
    const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 50), purpleGlow);
    sideGlow.position.set(side * 12.35, 3.0, 0);
    group.add(sideWall, sideGlow);
  }
  // Behind-spawn sealed entry wall (z = 26.5)
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(26, 9.6, 1.0), wallMat);
  southWall.position.set(0, 4.6, 26.5);
  group.add(southWall);

  // Structural Neon-Purple Alien Rib Arches every 8m
  for (let z = -20; z <= 22; z += 7) {
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.0, 1.1), ribMat);
    pillarL.position.set(-12.1, 4.5, z);
    const pillarR = pillarL.clone();
    pillarR.position.x = 12.1;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.85, 1.0), ribMat);
    beam.position.set(0, 8.8, z);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.12, 0.25), purpleGlow);
    strip.position.set(0, 8.32, z);
    group.add(pillarL, pillarR, beam, strip);
  }

  // Tactical Cover Barricades down the Bunker Corridor
  const coverSpots: Array<[number, number, number]> = [
    [-5.2, 13, 3.4],
    [5.2, 13, 3.4],
    [0, 5, 4.2],
    [-6.2, -3, 3.6],
    [6.2, -3, 3.6],
    [0, -10.5, 4.0],
  ];
  for (const [cx, cz, cw] of coverSpots) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.35, 1.0), ribMat);
    bar.position.set(cx, 0.68, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.1, 0.12, 0.2), purpleGlow);
    cap.position.set(cx, 1.38, cz);
    group.add(bar, cap);
  }

  // Mid-Corridor Security Laser Barrier (blocks Hack Zone until Large Grey Commander is defeated!)
  const securityBarrier = new THREE.Mesh(
    new THREE.PlaneGeometry(24.2, 8.4),
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  securityBarrier.position.set(0, 4.2, -14.5);
  group.add(securityBarrier);

  // --- GATE HACK ZONE (z = -15 to -24) ---
  // 1) Wire Cable Terminal at (-5.2, 0, -18.5)
  const wireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.95, 10), wallMat);
  wireBase.position.set(-5.2, 0.48, -18.5);
  const wireCoilMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.45,
  });
  const wireCoilMesh = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 22), wireCoilMat);
  wireCoilMesh.position.set(-5.2, 1.25, -18.5);
  wireCoilMesh.rotation.x = Math.PI / 2;
  const wireHoloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.05, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
  );
  wireHoloRing.rotation.x = Math.PI / 2;
  wireHoloRing.position.set(-5.2, 0.06, -18.5);
  group.add(wireBase, wireCoilMesh, wireHoloRing);

  // 2) Gate Socket Box at (0, 1.35, -22.2)
  const socketBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.45), ribMat);
  socketBox.position.set(0, 1.35, -22.2);
  const socketPort = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.25, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 }),
  );
  socketPort.rotation.x = Math.PI / 2;
  socketPort.position.set(0, 1.35, -21.95);
  const socketHoloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.05, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 }),
  );
  socketHoloRing.rotation.x = Math.PI / 2;
  socketHoloRing.position.set(0, 0.06, -21.8);
  group.add(socketBox, socketPort, socketHoloRing);

  // 3) 3D Plugged Power Cable linking Wire Terminal (-5.2, 0.9, -18.5) -> Gate Socket (0, 1.35, -22.0)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, 0.9, -18.5),
    new THREE.Vector3(-4.0, 0.18, -19.4),
    new THREE.Vector3(-2.1, 0.16, -20.8),
    new THREE.Vector3(-0.7, 0.55, -21.6),
    new THREE.Vector3(0, 1.35, -22.0),
  ]);
  const wireCableMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const pluggedWireCable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 28, 0.075, 8, false), wireCableMat);
  pluggedWireCable.visible = false;
  group.add(pluggedWireCable);

  // 4) Alien Password Computer Terminal at (5.2, 0, -18.5)
  const compPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.78, 1.05, 10), wallMat);
  compPedestal.position.set(5.2, 0.52, -18.5);
  const computerScreenMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.25,
  });
  const compMonitor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.08), computerScreenMat);
  compMonitor.position.set(5.2, 1.42, -18.5);
  compMonitor.rotation.x = -0.35;
  const computerHoloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.05, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.4 }),
  );
  computerHoloRing.rotation.x = Math.PI / 2;
  computerHoloRing.position.set(5.2, 0.06, -18.5);
  group.add(compPedestal, compMonitor, computerHoloRing);

  // 5) Sealed Giant Blast Gate at z = -23.6
  const gateFrameL = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.2, 2.0), wallMat);
  gateFrameL.position.set(-9.4, 4.6, -23.6);
  const gateFrameR = gateFrameL.clone();
  gateFrameR.position.x = 9.4;
  const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(26, 2.8, 2.2), wallMat);
  gateHeader.position.set(0, 7.8, -23.6);
  const gateBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.65,
  });
  const gateBeacon = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 0.4), gateBeaconMat);
  gateBeacon.position.set(0, 6.2, -22.5);
  group.add(gateFrameL, gateFrameR, gateHeader, gateBeacon);

  const blastGateLeft = new THREE.Mesh(new THREE.BoxGeometry(6.0, 6.4, 1.0), ribMat);
  blastGateLeft.position.set(-3.0, 3.2, -23.6);
  const blastGateRight = new THREE.Mesh(new THREE.BoxGeometry(6.0, 6.4, 1.0), ribMat);
  blastGateRight.position.set(3.0, 3.2, -23.6);
  group.add(blastGateLeft, blastGateRight);

  // Glowing purple portal behind Blast Gate leading into the Giant Lab
  const labPortalThreshold = new THREE.Mesh(
    new THREE.PlaneGeometry(11.4, 6.2),
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  labPortalThreshold.position.set(0, 3.1, -24.4);
  labPortalThreshold.visible = false;
  group.add(labPortalThreshold);

  return {
    group,
    securityBarrier,
    wireHoloRing,
    wireCoilMesh,
    socketHoloRing,
    pluggedWireCable,
    wireCableMat,
    computerHoloRing,
    computerScreenMat,
    blastGateLeft,
    blastGateRight,
    gateBeaconMat,
    labPortalThreshold,
  };
}

export interface Ch6DestructibleRig {
  id: number;
  kind: Ch6DestructibleKind;
  group: THREE.Group;
  intactGroup: THREE.Group;
  wreckGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  animParts: THREE.Object3D[];
}

export interface Ch6GiantLabRig {
  group: THREE.Group;
  destructibles: Ch6DestructibleRig[];
  overheadCranes: THREE.Group[];
  reactorRings: THREE.Mesh[];
}

function buildCh6DestructibleObject(
  id: number,
  kind: Ch6DestructibleKind,
  pos: [number, number, number],
  accentHex: number,
): Ch6DestructibleRig {
  const group = new THREE.Group();
  group.position.set(pos[0], pos[1], pos[2]);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.8 });
  const alienMat = new THREE.MeshStandardMaterial({ color: 0x2e1065, roughness: 0.35, metalness: 0.7 });
  const scorchedMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92, metalness: 0.2 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.5,
    roughness: 0.18,
  });

  const intactGroup = new THREE.Group();
  const wreckGroup = new THREE.Group();
  wreckGroup.visible = false;
  const animParts: THREE.Object3D[] = [];

  if (kind === 'ufo_hull') {
    // Unfinished Grey War UFO suspended in an assembly gantry
    for (const sx of [-2.4, 2.4]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), darkMat);
      pylon.position.set(sx, 2.6, 0);
      intactGroup.add(pylon);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 0.5), darkMat);
    crossBeam.position.y = 5.1;
    const saucerHull = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.45, 0.65, 20), alienMat);
    saucerHull.position.y = 2.45;
    const saucerCore = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), coreMat);
    saucerCore.position.y = 2.75;
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.11, 8, 28), coreMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 2.45;
    intactGroup.add(crossBeam, saucerHull, saucerCore, rimRing);
    animParts.push(saucerHull, rimRing);

    const wPylon = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.6, 2.2), scorchedMat);
    wPylon.position.y = 0.35;
    wreckGroup.add(wPylon);
  } else if (kind === 'weapon_forge') {
    // Heavy Alien Weapon Forge Bench + Suspended Plasma Cannon
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.3, 1.8), darkMat);
    table.position.y = 0.65;
    const gunFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.62, 0.72), alienMat);
    gunFrame.position.y = 2.05;
    const gunCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.4, 10), coreMat);
    gunCore.rotation.z = Math.PI / 2;
    gunCore.position.y = 2.05;
    intactGroup.add(table, gunFrame, gunCore);
    animParts.push(gunCore);

    const wBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 1.6), scorchedMat);
    wBase.position.y = 0.35;
    wreckGroup.add(wBase);
  } else if (kind === 'antimatter_vat') {
    // Pressurized Alien Antimatter Energy Vat
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 0.85, 14), darkMat);
    pedestal.position.y = 0.42;
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 3.4, 16),
      new THREE.MeshPhysicalMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.6,
        roughness: 0.1,
      }),
    );
    tank.position.y = 2.55;
    const innerOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), coreMat);
    innerOrb.position.y = 2.55;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.15, 0.45, 14), alienMat);
    cap.position.y = 4.35;
    intactGroup.add(pedestal, tank, innerOrb, cap);
    animParts.push(innerOrb);

    const wVat = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 0.75, 12), scorchedMat);
    wVat.position.y = 0.38;
    wreckGroup.add(wVat);
  } else {
    // Munitions & Schematic Mainframe Rack
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 1.4), darkMat);
    chassis.position.y = 1.8;
    for (let k = -1; k <= 1; k++) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.9, 8), coreMat);
      pod.position.set(k * 0.72, 1.9, 0.55);
      intactGroup.add(pod);
      animParts.push(pod);
    }
    intactGroup.add(chassis);

    const wChassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.8, 1.4), scorchedMat);
    wChassis.position.y = 0.4;
    wreckGroup.add(wChassis);
  }

  group.add(intactGroup, wreckGroup);

  const hitW = kind === 'ufo_hull' ? 5.0 : 3.6;
  const hitH = kind === 'ufo_hull' || kind === 'antimatter_vat' ? 4.8 : 3.8;
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(hitW, hitH, hitW),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.y = hitH * 0.5;
  hitProxy.layers.enable(1);
  hitProxy.userData.ch6DestructibleId = id;
  group.add(hitProxy);

  return {
    id,
    kind,
    group,
    intactGroup,
    wreckGroup,
    hitProxy,
    coreMat,
    animParts,
  };
}

export function createCh6GiantLabScene(textures: GameTextures): Ch6GiantLabRig {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0x110e1c,
    roughness: 0.46,
    metalness: 0.66,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x090510,
    roughness: 0.4,
    metalness: 0.78,
  });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.4,
  });

  // Giant Vaulted Underground Lab Floor & Walls (66m x 66m: walkable -30..30)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(66, 0.5, 66), floorMat);
  floor.position.y = -0.25;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(66, 0.6, 66), wallMat);
  ceiling.position.y = 18.2;
  group.add(floor, ceiling);

  const wallPos: Array<[number, number, number, number]> = [
    [0, -32.8, 66, 1.0],
    [0, 32.8, 66, 1.0],
    [-32.8, 0, 1.0, 66],
    [32.8, 0, 1.0, 66],
  ];
  for (const [wx, wz, ww, wd] of wallPos) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(ww, 18.5, wd), wallMat);
    w.position.set(wx, 9.0, wz);
    group.add(w);
  }

  // Towering Alien Neon-Purple Lab Columns & Overhead Gantry Bridges
  const reactorRings: THREE.Mesh[] = [];
  for (const cx of [-25, 25]) {
    for (const cz of [-25, 25]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 18, 12), wallMat);
      col.position.set(cx, 9, cz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 8, 24), purpleGlow);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(cx, 7.5, cz);
      group.add(col, ring);
      reactorRings.push(ring);
    }
  }

  const overheadCranes: THREE.Group[] = [];
  for (const cz of [-16, 0, 12]) {
    const crane = new THREE.Group();
    const girder = new THREE.Mesh(new THREE.BoxGeometry(62, 0.9, 1.4), wallMat);
    girder.position.set(0, 14.2, cz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(58, 0.16, 0.25), purpleGlow);
    strip.position.set(0, 13.7, cz);
    crane.add(girder, strip);
    group.add(crane);
    overheadCranes.push(crane);
  }

  // Tactical Cover Crates in the Giant Lab
  for (const [bx, bz] of [
    [-9, 18],
    [9, 18],
    [-11, -1],
    [11, -1],
    [-9, -13],
    [9, -13],
  ]) {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.45, 1.3), wallMat);
    cover.position.set(bx, 0.72, bz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.12, 0.25), purpleGlow);
    strip.position.set(bx, 1.46, bz);
    group.add(cover, strip);
  }

  // 12 Destructible Alien Lab Targets
  const destructibles: Ch6DestructibleRig[] = [];
  for (const spec of INITIAL_CH6_LAB_DESTRUCTIBLES) {
    const colorNum = parseInt(spec.accent.replace('#', ''), 16);
    const dRig = buildCh6DestructibleObject(spec.id, spec.kind, spec.position, colorNum);
    destructibles.push(dRig);
    group.add(dRig.group);
  }

  return { group, destructibles, overheadCranes, reactorRings };
}

export interface Ch6ReturnSceneRig {
  group: THREE.Group;
  aaronPlanet: THREE.Mesh;
  explosions: THREE.Mesh[];
  mothership: THREE.Group;
  earthPlanet: THREE.Mesh;
  warpTunnel: THREE.InstancedMesh;
  warpSeeds: Array<{ x: number; y: number; z: number; speed: number }>;
}

export function createCh6ReturnScene(textures: GameTextures): Ch6ReturnSceneRig {
  const group = new THREE.Group();

  const alloyMat = new THREE.MeshStandardMaterial({
    map: textures.stationHullMap,
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.76,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.8 });
  const purpleGlow = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0xa855f7,
    emissiveIntensity: 1.6,
  });

  // Planet AARON behind the escaping Human Mothership
  const aaronPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(28, 36, 28),
    new THREE.MeshStandardMaterial({
      color: 0x3b0764,
      emissive: 0x581c87,
      emissiveIntensity: 0.42,
      roughness: 0.65,
    }),
  );
  aaronPlanet.add(createAtmosphereHalo(31, 0xa855f7));
  aaronPlanet.position.set(-14, -4, -36);
  group.add(aaronPlanet);

  const explosions: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const exp = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 14, 12),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf97316 : 0xe879f9,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    exp.position.set(-14 + Math.cos(i * 1.1) * 8, -2 + (i % 3) * 4, -12 - i * 1.5);
    group.add(exp);
    explosions.push(exp);
  }

  // Human Mothership Hero Model
  const mothership = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.6, 15), alloyMat);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.2, 6), alloyMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -10.1;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(16, 0.55, 6.2), darkMat);
  wings.position.z = 1.5;
  const warpRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.22, 8, 32), purpleGlow);
  warpRing.position.z = 2.0;
  mothership.add(hull, nose, wings, warpRing);
  mothership.position.set(8, 2, -16);
  group.add(mothership);

  // Earth Destination
  const earthPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(26, 36, 28),
    new THREE.MeshStandardMaterial({ map: textures.earthMap, roughness: 0.62 }),
  );
  earthPlanet.add(createAtmosphereHalo(29, 0x38bdf8));
  earthPlanet.position.set(0, 2, -110);
  earthPlanet.visible = false;
  group.add(earthPlanet);

  const count = 90;
  const warpTunnel = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.14, 8),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    count,
  );
  const warpSeeds: Array<{ x: number; y: number; z: number; speed: number }> = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 * 4;
    const rad = 12 + (i % 6) * 5;
    const s = { x: Math.cos(a) * rad, y: Math.sin(a) * rad, z: -120 + (i * 2.5) % 160, speed: 95 + (i % 4) * 24 };
    warpSeeds.push(s);
    dummy.position.set(s.x, s.y, s.z);
    dummy.updateMatrix();
    warpTunnel.setMatrixAt(i, dummy.matrix);
  }
  warpTunnel.instanceMatrix.needsUpdate = true;
  warpTunnel.visible = false;
  group.add(warpTunnel);

  return { group, aaronPlanet, explosions, mothership, earthPlanet, warpTunnel, warpSeeds };
}
