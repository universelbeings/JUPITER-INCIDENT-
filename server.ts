import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';
import { buildAndroidApk } from './server-android-apk.ts';
import { buildPcInstallerZip } from './server-pc-installer.ts';
import { andromedaGroundHeightAt, groundHeightAt, marsGroundHeightAt } from './src/game/terrain.ts';
import {
  CREW_MANIFEST,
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
  type ChapterId,
  type ChatMessage,
  type DuelMode,
  type GamePhase,
  type ShuttleTaskId,
  type ShuttleTaskState,
  type SquadMemberId,
  type WeaponId,
} from './src/game/types.ts';
import { CH7_ENDING_DURATION, CH7_STORY_DURATION } from './src/game/ch7Story.ts';

type ServerPhase = Exclude<GamePhase, 'title'> | 'lobby';
type KeiVariant =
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

function isDuelRoom(room: { phase: ServerPhase }): boolean {
  return room.phase === 'duel_gun' || room.phase === 'duel_space';
}

function isSpaceCombatRoom(room: { phase: ServerPhase }): boolean {
  return (
    room.phase === 'ch3_combat' ||
    room.phase === 'ch4_p2_combat' ||
    room.phase === 'ch5_p3_combat' ||
    room.phase === 'duel_space'
  );
}

function isSpaceVariant(variant: KeiVariant): boolean {
  return (
    variant === 'ship_small' ||
    variant === 'ship_medium' ||
    variant === 'ship_mothership' ||
    variant === 'ufo_small' ||
    variant === 'ufo_medium' ||
    variant === 'ufo_big' ||
    variant === 'ufo_giant' ||
    variant === 'alien_mothership'
  );
}

interface ServerPlayer {
  id: string;
  ws: WebSocket;
  name: string;
  suit: SquadMemberId;
  device: 'pc' | 'mobile';
  isHost: boolean;
  ready: boolean;
  voiceJoined: boolean;
  voiceMuted: boolean;
  voiceSpeaking: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  weapon: WeaponId;
  firing: boolean;
  speed: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  timeSinceHurt: number;
  kills: number;
  deaths: number;
  score: number;
  respawnTimer: number;
  spawnProtectTimer: number;
  lastDuelHitAt: number;
}

interface ServerKei {
  id: number;
  variant: KeiVariant;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  speed: number;
  attackTimer: number;
  bobSeed: number;
}

interface RoomState {
  code: string;
  hostId: string;
  chapter: ChapterId;
  phase: ServerPhase;
  storyTime: number;
  tasksCompleted: boolean;
  tasks: ShuttleTaskState[];
  players: Map<string, ServerPlayer>;
  keis: ServerKei[];
  nextKeiId: number;
  wave: number;
  totalWaves: number;
  endlessMode: boolean;
  spawnQueue: KeiVariant[];
  spawnTimer: number;
  waveBreakTimer: number;
  waveBanner: string | null;
  chatHistory: ChatMessage[];
  ch4Samples: boolean[];
  ch6Hack: {
    wireGrabbed: boolean;
    wirePlugged: boolean;
    passwordCracked: boolean;
    gateOpen: boolean;
  };
  ch6Destructibles: Array<{ id: number; hp: number; maxHp: number; destroyed: boolean }>;
  duelMode: DuelMode | null;
  duelTargetKills: number;
  duelWinnerId: string | null;
  duelWinnerName: string | null;
  lastActivity: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TICK_MS = 50; // 20Hz authoritative game tick
const MAX_ROOM_PLAYERS = 8;
const VALID_SUITS: SquadMemberId[] = ['caseoh', 'joe', 'darrin', 'kreekcraft', 'oalgo'];
const VALID_WEAPONS: WeaponId[] = ['rifle', 'shotgun', 'railgun', 'melee'];
const DUEL_WEAPON_MAX_DAMAGE: Record<WeaponId, number> = {
  rifle: 40,
  shotgun: 36,
  railgun: 98,
  melee: 50,
};

const DUEL_GUN_SPAWNS: Array<[number, number, number]> = [
  [0, 1.75, 28],
  [0, 1.75, -28],
  [-28, 1.75, 0],
  [28, 1.75, 0],
  [-20, 1.75, 20],
  [20, 1.75, -20],
  [20, 1.75, 20],
  [-20, 1.75, -20],
];

const DUEL_SPACE_SPAWNS: Array<[number, number, number]> = [
  [0, 12, 38],
  [0, 16, -38],
  [-38, 14, 0],
  [38, 14, 0],
  [-28, 20, 28],
  [28, 10, -28],
  [28, 18, 28],
  [-28, 12, -28],
];

const rooms = new Map<string, RoomState>();
let playerSeq = 1;

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Astronaut';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 16);
  return cleaned || 'Astronaut';
}

function sanitizeSuit(raw: unknown): SquadMemberId {
  return VALID_SUITS.includes(raw as SquadMemberId) ? (raw as SquadMemberId) : 'joe';
}

function sanitizeDevice(raw: unknown): 'pc' | 'mobile' {
  return raw === 'mobile' ? 'mobile' : 'pc';
}

function sanitizeWeapon(raw: unknown): WeaponId {
  return VALID_WEAPONS.includes(raw as WeaponId) ? (raw as WeaponId) : 'rifle';
}

function roomGroundY(room: RoomState, x: number, z: number): number {
  if (room.chapter === 6) return 0;
  if (room.chapter === 4) return andromedaGroundHeightAt(x, z);
  return room.chapter === 2 ? marsGroundHeightAt(x, z) : groundHeightAt(x, z);
}

function createFreshTasks(source: ShuttleTaskState[] = INITIAL_SHUTTLE_TASKS): ShuttleTaskState[] {
  return source.map((t) => ({
    ...t,
    position: [...t.position] as [number, number, number],
  }));
}

function createFreshCh6Hack() {
  return {
    wireGrabbed: false,
    wirePlugged: false,
    passwordCracked: false,
    gateOpen: false,
  };
}

function createFreshCh6Destructibles() {
  return INITIAL_CH6_LAB_DESTRUCTIBLES.map((d) => ({
    id: d.id,
    hp: d.maxHp,
    maxHp: d.maxHp,
    destroyed: false,
  }));
}

function createRoom(code: string, hostId: string): RoomState {
  const room: RoomState = {
    code,
    hostId,
    chapter: 1,
    phase: 'lobby',
    storyTime: 0,
    tasksCompleted: false,
    tasks: createFreshTasks(INITIAL_SHUTTLE_TASKS),
    players: new Map(),
    keis: [],
    nextKeiId: 1,
    wave: 1,
    totalWaves: 3,
    endlessMode: false,
    spawnQueue: [],
    spawnTimer: 0,
    waveBreakTimer: 0,
    waveBanner: null,
    chatHistory: [],
    ch4Samples: INITIAL_CH4_SAMPLES.map(() => false),
    ch6Hack: createFreshCh6Hack(),
    ch6Destructibles: createFreshCh6Destructibles(),
    duelMode: null,
    duelTargetKills: 5,
    duelWinnerId: null,
    duelWinnerName: null,
    lastActivity: Date.now(),
  };
  rooms.set(code, room);
  return room;
}

function getDuelSpawnPose(
  room: RoomState,
  mode: DuelMode,
  slotIndex?: number,
  forPlayerId?: string,
): { x: number; y: number; z: number; yaw: number; pitch: number } {
  const table = mode === 'space' ? DUEL_SPACE_SPAWNS : DUEL_GUN_SPAWNS;
  let chosen = table[(slotIndex ?? 0) % table.length];

  if (forPlayerId) {
    const opponents = Array.from(room.players.values()).filter(
      (p) => p.id !== forPlayerId && p.hp > 0,
    );
    if (opponents.length > 0) {
      let bestMinDistSq = -1;
      for (const cand of table) {
        let minDistSq = Infinity;
        for (const opp of opponents) {
          const dx = cand[0] - opp.x;
          const dy = mode === 'space' ? cand[1] - opp.y : 0;
          const dz = cand[2] - opp.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < minDistSq) minDistSq = dSq;
        }
        if (minDistSq > bestMinDistSq) {
          bestMinDistSq = minDistSq;
          chosen = cand;
        }
      }
    }
  }

  const [sx, sy, sz] = chosen;
  const yaw = Math.atan2(sx, sz);
  const pitch = mode === 'space' ? Math.atan2(14 - sy, Math.hypot(sx, sz)) * 0.5 : 0;
  return { x: sx, y: sy, z: sz, yaw, pitch };
}

function serializePlayer(p: ServerPlayer) {
  return {
    id: p.id,
    name: p.name,
    suit: p.suit,
    device: p.device,
    isHost: p.isHost,
    ready: p.ready,
    voiceJoined: p.voiceJoined,
    voiceMuted: p.voiceMuted,
    voiceSpeaking: p.voiceSpeaking,
    x: Number(p.x.toFixed(2)),
    y: Number(p.y.toFixed(2)),
    z: Number(p.z.toFixed(2)),
    yaw: Number(p.yaw.toFixed(3)),
    pitch: Number(p.pitch.toFixed(3)),
    weapon: p.weapon,
    firing: p.firing,
    speed: Number(p.speed.toFixed(2)),
    hp: Math.ceil(p.hp),
    maxHp: p.maxHp,
    shield: Math.ceil(p.shield),
    kills: p.kills,
    deaths: p.deaths,
    score: p.score,
    respawnTimer: Number(Math.max(0, p.respawnTimer).toFixed(2)),
    spawnProtectTimer: Number(Math.max(0, p.spawnProtectTimer).toFixed(2)),
  };
}

function serializeRoom(room: RoomState) {
  return {
    code: room.code,
    hostId: room.hostId,
    chapter: room.chapter,
    phase: room.phase,
    storyTime: Number(room.storyTime.toFixed(2)),
    tasksCompleted: room.tasksCompleted,
    tasks: room.tasks,
    wave: room.wave,
    totalWaves: room.totalWaves,
    endlessMode: room.endlessMode,
    enemiesRemaining: room.keis.length + room.spawnQueue.length,
    waveBanner: room.waveBanner,
    chatHistory: room.chatHistory,
    ch4Samples: room.ch4Samples,
    ch6Hack: room.ch6Hack,
    ch6Destructibles: room.ch6Destructibles,
    duelMode: room.duelMode,
    duelTargetKills: room.duelTargetKills,
    duelWinnerId: room.duelWinnerId,
    duelWinnerName: room.duelWinnerName,
    players: Array.from(room.players.values()).map(serializePlayer),
  };
}

function send(ws: WebSocket, payload: unknown): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(room: RoomState, payload: unknown, exceptPlayerId?: string): void {
  const raw = JSON.stringify(payload);
  for (const player of room.players.values()) {
    if (exceptPlayerId && player.id === exceptPlayerId) continue;
    if (player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(raw);
    }
  }
}

function resetPlayersForMission(
  room: RoomState,
  spawnMode:
    | boolean
    | 'cabin'
    | 'ch2_ship'
    | 'ch2_base'
    | 'ch4_hq'
    | 'ch4_station_build'
    | 'ch4_station_labs'
    | 'ch5_giant_lab'
    | 'ch5_p2_hq_tasks'
    | 'ch6_mothership'
    | 'ch6_corridor'
    | 'ch6_lab'
    | 'ch7_hq'
    | 'combat'
    | 'space_combat',
): void {
  const mode =
    spawnMode === true ? 'cabin' : spawnMode === false ? 'combat' : spawnMode;
  let idx = 0;
  for (const p of room.players.values()) {
    p.hp = p.maxHp;
    p.shield = p.maxShield;
    p.timeSinceHurt = 99;
    p.kills = 0;
    p.deaths = 0;
    p.score = 0;
    p.respawnTimer = 0;
    p.spawnProtectTimer = 0;
    p.firing = false;
    p.speed = 0;
    if (mode === 'cabin') {
      p.x = (idx % 2 === 0 ? -1 : 1) * (0.75 + Math.floor(idx / 2) * 0.45);
      p.y = 1.65;
      p.z = 1.4 + Math.floor(idx / 2) * 0.7;
      p.yaw = 0;
      p.pitch = 0;
    } else if (mode === 'ch2_ship') {
      p.x = (idx % 2 === 0 ? -1 : 1) * (0.7 + Math.floor(idx / 2) * 0.45);
      p.y = 1.68;
      p.z = -0.2 + Math.floor(idx / 2) * 0.7;
      p.yaw = 0;
      p.pitch = 0;
    } else if (mode === 'ch2_base') {
      p.x = (idx % 2 === 0 ? -1 : 1) * (0.85 + Math.floor(idx / 2) * 0.5);
      p.y = 1.72;
      p.z = 0.5 + Math.floor(idx / 2) * 0.65;
      p.yaw = 0;
      p.pitch = 0;
    } else if (
      mode === 'ch4_hq' ||
      mode === 'ch4_station_build' ||
      mode === 'ch4_station_labs' ||
      mode === 'ch5_giant_lab' ||
      mode === 'ch5_p2_hq_tasks'
    ) {
      p.x = (idx % 2 === 0 ? -1 : 1) * (0.95 + Math.floor(idx / 2) * 0.55);
      p.y = 1.7;
      p.z =
        (mode === 'ch4_station_build'
          ? 3.6
          : mode === 'ch5_giant_lab' || mode === 'ch5_p2_hq_tasks'
            ? 3.4
            : 3.2) +
        Math.floor(idx / 2) * 0.45;
      p.yaw = 0;
      p.pitch = mode === 'ch4_station_build' ? 0.08 : -0.02;
    } else if (mode === 'ch6_mothership') {
      p.x = (idx - (room.players.size - 1) * 0.5) * 1.6;
      p.y = 1.7;
      p.z = 7.4 + Math.floor(idx / 3) * 0.6;
      p.yaw = 0;
      p.pitch = -0.02;
    } else if (mode === 'ch6_corridor') {
      p.x = (idx - (room.players.size - 1) * 0.5) * 1.9;
      p.y = 1.75;
      p.z = 22.0 + Math.floor(idx / 3) * 0.9;
      p.yaw = 0;
      p.pitch = 0.02;
    } else if (mode === 'ch6_lab') {
      p.x = (idx - (room.players.size - 1) * 0.5) * 2.1;
      p.y = 1.75;
      p.z = 26.8 + Math.floor(idx / 3) * 0.9;
      p.yaw = 0;
      p.pitch = 0.02;
    } else if (mode === 'ch7_hq') {
      p.x = (idx - (room.players.size - 1) * 0.5) * 1.8;
      p.y = 1.7;
      p.z = -1.2 + Math.floor(idx / 3) * 0.8;
      p.yaw = 0;
      p.pitch = -0.02;
    } else if (mode === 'space_combat' || isSpaceCombatRoom(room)) {
      const offsetX = (idx - (room.players.size - 1) * 0.5) * 7.5;
      p.x = offsetX;
      p.y = 12;
      p.z = 26;
      p.yaw = 0;
      p.pitch = 0.04;
    } else {
      const offsetX = (idx - (room.players.size - 1) * 0.5) * 2.2;
      p.x = offsetX;
      p.z = 2;
      p.y = roomGroundY(room, offsetX, 2) + 1.75;
      p.yaw = Math.PI;
      p.pitch = 0.02;
    }
    idx += 1;
  }
}

function startRoomWave(room: RoomState, waveNum: number): void {
  room.wave = waveNum;
  room.spawnQueue = [];
  const scaleBonus = Math.max(0, room.players.size - 1);

  if (room.phase === 'ch5_p3_combat') {
    if (waveNum === 1) {
      const smallCount = 8 + scaleBonus * 2;
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ufo_small');
    } else if (waveNum === 2) {
      const medCount = 6 + scaleBonus * 2;
      const smallCount = 3 + scaleBonus;
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ufo_medium');
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ufo_small');
    } else if (waveNum === 3) {
      const bigCount = 4 + scaleBonus;
      const medCount = 3 + scaleBonus;
      for (let i = 0; i < bigCount; i++) room.spawnQueue.push('ufo_big');
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ufo_medium');
    } else if (waveNum === 4) {
      const giantCount = 3 + scaleBonus;
      const bigCount = 3 + scaleBonus;
      for (let i = 0; i < giantCount; i++) room.spawnQueue.push('ufo_giant');
      for (let i = 0; i < bigCount; i++) room.spawnQueue.push('ufo_big');
    } else {
      const giantCount = 2 + scaleBonus;
      const medCount = 3 + scaleBonus;
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ufo_medium');
      for (let i = 0; i < giantCount; i++) room.spawnQueue.push('ufo_giant');
      if (waveNum >= 6) {
        room.spawnQueue.push('ufo_big');
      }
      room.spawnQueue.push('alien_mothership');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Small Alien Scout UFOs'
        : waveNum === 2
          ? 'Wave 2 · Normal Alien Attack UFOs'
          : waveNum === 3
            ? 'Wave 3 · Big Alien War UFOs'
            : waveNum === 4
              ? 'Wave 4 · Giant Alien Dreadnought UFOs'
              : waveNum === 5
                ? 'Final Boss · Alien Planet-Cracker Mothership'
                : `Wave ${waveNum} · Endless Alien Invasion Armada`;
  } else if (room.phase === 'ch4_p2_combat') {
    if (waveNum === 1) {
      const smallCount = 7 + scaleBonus * 2;
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ufo_small');
    } else if (waveNum === 2) {
      const medCount = 5 + scaleBonus;
      const smallCount = 3 + scaleBonus;
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ufo_medium');
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ufo_small');
    } else {
      const smallCount = 4 + scaleBonus;
      const medCount = waveNum >= 4 ? Math.min(4, waveNum - 2 + scaleBonus) : 2 + scaleBonus;
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ufo_small');
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ufo_medium');
      room.spawnQueue.push('ufo_big');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Small Grey UFO Scout Saucers'
        : waveNum === 2
          ? 'Wave 2 · Normal Grey UFO Attack Craft'
          : waveNum === 3
            ? 'Wave 3 · Big Grey UFO War Flagships'
            : `Wave ${waveNum} · Endless Grey UFO Armada`;
  } else if (room.chapter === 3) {
    if (waveNum === 1) {
      const smallCount = 6 + scaleBonus * 2;
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ship_small');
    } else if (waveNum === 2) {
      const medCount = 5 + scaleBonus;
      const smallCount = 3 + scaleBonus;
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ship_medium');
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ship_small');
    } else {
      const smallCount = 4 + scaleBonus;
      const medCount = waveNum >= 4 ? Math.min(4, waveNum - 2 + scaleBonus) : 0;
      for (let i = 0; i < smallCount; i++) room.spawnQueue.push('ship_small');
      for (let i = 0; i < medCount; i++) room.spawnQueue.push('ship_medium');
      room.spawnQueue.push('ship_mothership');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Small Kei Interceptor Swarm'
        : waveNum === 2
          ? 'Wave 2 · Medium Kei Assault Cruisers'
          : waveNum === 3
            ? 'Wave 3 · Boss Kei Dreadnought Mothership'
            : `Wave ${waveNum} · Endless Deep Space Armada`;
  } else if (room.phase === 'ch6_corridor_combat') {
    if (waveNum === 1) {
      const soldiers = 6 + scaleBonus * 2;
      for (let i = 0; i < soldiers; i++) room.spawnQueue.push('grey_soldier');
    } else {
      const soldiers = 4 + scaleBonus * 2;
      for (let i = 0; i < soldiers; i++) room.spawnQueue.push('grey_soldier');
      room.spawnQueue.push('grey_commander');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Bunker Corridor Armed Greys'
        : 'Wave 2 · Large Heavy-Gun Grey Commander!';
  } else if (room.phase === 'ch6_lab_combat') {
    if (waveNum === 1) {
      const soldiers = 6 + scaleBonus * 2;
      for (let i = 0; i < soldiers; i++) room.spawnQueue.push('grey_soldier');
    } else if (waveNum === 2) {
      const soldiers = 6 + scaleBonus * 2;
      for (let i = 0; i < soldiers; i++) room.spawnQueue.push('grey_soldier');
      room.spawnQueue.push('grey_commander');
    } else {
      const soldiers = 6 + (waveNum - 3 + scaleBonus) * 2;
      for (let i = 0; i < soldiers; i++) room.spawnQueue.push('grey_soldier');
      room.spawnQueue.push('grey_commander');
      room.spawnQueue.push('grey_commander');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Giant Weapons Lab Garrison'
        : waveNum === 2
          ? 'Wave 2 · Heavy Grey Commanders & Lab Guards'
          : waveNum === 3
            ? 'Wave 3 · Twin Grey Commanders — Destroy All 12 Weapons & UFOs!'
            : `Wave ${waveNum} · Endless Giant Lab Siege`;
  } else if (room.chapter === 4) {
    if (waveNum === 1) {
      const stalkers = 6 + scaleBonus * 2;
      const spitters = 2 + scaleBonus;
      for (let i = 0; i < stalkers; i++) room.spawnQueue.push('stalker');
      for (let i = 0; i < spitters; i++) room.spawnQueue.push('spitter');
    } else {
      const stalkers = 7 + scaleBonus * 2;
      const spitters = 4 + scaleBonus;
      for (let i = 0; i < stalkers; i++) room.spawnQueue.push('stalker');
      for (let i = 0; i < spitters; i++) room.spawnQueue.push('spitter');
      room.spawnQueue.push('overlord');
    }

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · Andromeda Cryo Perimeter'
        : waveNum === 2
          ? 'Wave 2 · Glacier Overlord & Sample Extraction'
          : `Wave ${waveNum} · Endless Andromeda Rift`;
  } else {
    const stalkers = 5 + waveNum * 3 + scaleBonus * 2;
    const spitters = waveNum >= 2 ? 2 + waveNum + scaleBonus : 0;

    for (let i = 0; i < stalkers; i++) room.spawnQueue.push('stalker');
    for (let i = 0; i < spitters; i++) room.spawnQueue.push('spitter');
    if (waveNum >= 3) room.spawnQueue.push('overlord');

    for (let i = room.spawnQueue.length - 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = room.spawnQueue[i];
      room.spawnQueue[i] = room.spawnQueue[j];
      room.spawnQueue[j] = tmp;
    }

    room.spawnTimer = 0.4;
    room.waveBreakTimer = 0;
    room.waveBanner =
      waveNum === 1
        ? 'Wave 1 · First Contact'
        : waveNum === 2
          ? 'Wave 2 · Keis Breach'
          : waveNum === 3
            ? 'Wave 3 · The 2011 Overlord'
            : `Wave ${waveNum} · Endless Anomaly`;
  }

  // Revive any downed teammates at the start of each new wave
  for (const p of room.players.values()) {
    if (p.hp <= 0) {
      p.hp = 60;
      p.shield = p.maxShield;
      p.timeSinceHurt = 99;
    }
  }

  broadcast(room, { type: 'wave:started', wave: room.wave, waveBanner: room.waveBanner });
}

function spawnServerKei(room: RoomState, variant: KeiVariant): void {
  const isSpace = isSpaceCombatRoom(room) || isSpaceVariant(variant);
  const isBossShip =
    variant === 'ship_mothership' ||
    variant === 'alien_mothership' ||
    (variant === 'ufo_big' && room.phase === 'ch4_p2_combat');
  const isHugeShip = isBossShip || variant === 'ufo_giant' || variant === 'ufo_big';
  let sx: number;
  let sy: number;
  let sz: number;
  if (isSpace) {
    sx = (Math.random() - 0.5) * (isBossShip ? 22 : isHugeShip ? 52 : 76);
    sy = isBossShip ? 19 : isHugeShip ? 11 + Math.random() * 17 : 6 + Math.random() * 24;
    sz = isBossShip ? -60 : isHugeShip ? -38 - Math.random() * 22 : -30 - Math.random() * 28;
  } else if (room.phase === 'ch6_corridor_combat') {
    const isBoss = variant === 'grey_commander';
    sx = (Math.random() - 0.5) * (isBoss ? 8 : 17);
    sz = isBoss ? -11.8 : -11.5 + Math.random() * 6;
    sy = 0;
  } else if (room.phase === 'ch6_lab_combat') {
    sx = (Math.random() - 0.5) * 46;
    sz = -25 + Math.random() * 18;
    sy = 0;
  } else {
    const angle = (Math.random() - 0.5) * Math.PI * 1.15;
    const dist = variant === 'overlord' ? 44 : 34 + Math.random() * 18;
    sx = Math.sin(angle) * dist;
    sz = Math.cos(angle) * dist + 6;
    sy = roomGroundY(room, sx, sz);
  }

  const playerMultiplier = 1 + Math.max(0, room.players.size - 1) * 0.25;
  const baseHp =
    variant === 'alien_mothership'
      ? 2400
      : variant === 'ufo_giant'
        ? 760
        : variant === 'ufo_big'
          ? room.phase === 'ch4_p2_combat'
            ? 1550
            : 440
          : variant === 'ship_mothership'
            ? 1450
            : variant === 'ufo_medium'
              ? 220
              : variant === 'ship_medium'
                ? 210
                : variant === 'ufo_small'
                  ? 90
                  : variant === 'ship_small'
                    ? 85
                    : variant === 'grey_commander'
                      ? 980
                      : variant === 'grey_soldier'
                        ? 115
                        : variant === 'overlord'
                          ? 950
                          : variant === 'spitter'
                            ? 95
                            : 75;
  const hp = Math.round(baseHp * playerMultiplier);
  const speed =
    variant === 'alien_mothership'
      ? 3.8
      : variant === 'ufo_giant'
        ? 4.4
        : variant === 'ufo_big'
          ? room.phase === 'ch4_p2_combat'
            ? 4.6
            : 5.6
          : variant === 'ship_mothership'
            ? 4.2
            : variant === 'ufo_medium'
              ? 8.2
              : variant === 'ship_medium'
                ? 7.5
                : variant === 'ufo_small'
                  ? 12.6 + Math.random() * 2.2
                  : variant === 'ship_small'
                    ? 11.8 + Math.random() * 2.2
                    : variant === 'grey_commander'
                      ? 4.8
                      : variant === 'grey_soldier'
                        ? 6.6
                        : variant === 'overlord'
                          ? 4.3
                          : variant === 'spitter'
                            ? 5.1
                            : 7.2 + Math.random() * 1.5;

  const kei: ServerKei = {
    id: room.nextKeiId++,
    variant,
    x: sx,
    y: sy,
    z: sz,
    hp,
    maxHp: hp,
    speed,
    attackTimer: 1.0 + Math.random() * 1.1,
    bobSeed: Math.random() * Math.PI * 2,
  };
  room.keis.push(kei);
  broadcast(room, { type: 'kei:spawned', kei });
}

function damageServerPlayer(room: RoomState, player: ServerPlayer, dmg: number, fromX: number, fromZ: number): void {
  if (player.hp <= 0) return;
  player.timeSinceHurt = 0;
  let remaining = dmg;
  if (player.shield > 0) {
    const absorbed = Math.min(player.shield, remaining);
    player.shield -= absorbed;
    remaining -= absorbed;
  }
  player.hp = Math.max(0, player.hp - remaining);
  send(player.ws, {
    type: 'player:hurt',
    hp: Math.ceil(player.hp),
    shield: Math.ceil(player.shield),
    dmg,
    fromX,
    fromZ,
  });

  if (player.hp <= 0) {
    const anyAlive = Array.from(room.players.values()).some((p) => p.hp > 0);
    if (!anyAlive) {
      room.phase = 'gameover';
      broadcast(room, { type: 'room:state', state: serializeRoom(room) });
    }
  }
}

function tickRooms(): void {
  const dt = TICK_MS / 1000;
  const now = Date.now();

  for (const [code, room] of rooms.entries()) {
    if (room.players.size === 0 && now - room.lastActivity > 60_000) {
      rooms.delete(code);
      continue;
    }

    if (room.phase === 'story') {
      room.storyTime += dt;
      // Pause right after Earth orbit separation so crew runs inside-shuttle tasks before Europa!
      if (!room.tasksCompleted && room.storyTime >= 18.0) {
        room.storyTime = 18.0;
        room.phase = 'shuttle_tasks';
        resetPlayersForMission(room, true);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else if (room.storyTime >= 34.0) {
        room.phase = 'playing';
        room.keis = [];
        resetPlayersForMission(room, false);
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch2_title') {
      room.storyTime += dt;
      if (room.storyTime >= 2.4) {
        room.storyTime = 0;
        room.phase = 'ch2_story';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      }
      continue;
    }

    if (room.phase === 'ch2_story') {
      room.storyTime += dt;
      if (!room.tasksCompleted && room.storyTime >= 15.5) {
        room.storyTime = 15.5;
        room.phase = 'ch2_ship_tasks';
        room.tasks = createFreshTasks(INITIAL_CH2_SHIP_TASKS);
        resetPlayersForMission(room, 'ch2_ship');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch2_mars_arrival') {
      room.storyTime += dt;
      if (room.storyTime >= 9.5) {
        room.storyTime = 0;
        room.phase = 'ch2_base_tasks';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH2_BASE_TASKS);
        resetPlayersForMission(room, 'ch2_base');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (
      room.phase === 'shuttle_tasks' ||
      room.phase === 'ch2_ship_tasks' ||
      room.phase === 'ch2_base_tasks' ||
      room.phase === 'ch4_hq_tasks' ||
      room.phase === 'ch4_station_build' ||
      room.phase === 'ch4_station_labs' ||
      room.phase === 'ch5_giant_lab' ||
      room.phase === 'ch5_p2_hq_tasks' ||
      room.phase === 'ch6_mothership_tasks' ||
      room.phase === 'ch7_p1_hq_tasks'
    ) {
      broadcast(room, {
        type: 'world:snapshot',
        phase: room.phase,
        players: Array.from(room.players.values()).map(serializePlayer),
        keis: [],
        enemiesRemaining: 0,
      });
      continue;
    }

    if (room.phase === 'ch6_hack_gate') {
      broadcast(room, {
        type: 'world:snapshot',
        phase: room.phase,
        players: Array.from(room.players.values()).map(serializePlayer),
        keis: [],
        enemiesRemaining: 0,
      });
      if (room.ch6Hack.gateOpen) {
        const enteredLab = Array.from(room.players.values()).some(
          (p) => p.hp > 0 && Math.hypot(p.x - 0, p.z - -22.5) < 4.5 && p.z < -22.2,
        );
        if (enteredLab) {
          room.phase = 'ch6_lab_combat';
          room.totalWaves = 3;
          room.wave = 1;
          room.keis = [];
          resetPlayersForMission(room, 'ch6_lab');
          startRoomWave(room, 1);
          broadcast(room, { type: 'room:state', state: serializeRoom(room) });
        }
      }
      continue;
    }

    if (room.phase === 'rescue') {
      room.storyTime += dt;
      if (room.storyTime >= 28.0) {
        room.storyTime = 28.0;
        room.phase = 'victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch3_story') {
      room.storyTime += dt;
      if (room.storyTime >= 15.5) {
        room.storyTime = 15.5;
        room.phase = 'ch3_combat';
        room.keis = [];
        resetPlayersForMission(room, 'space_combat');
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch3_return') {
      room.storyTime += dt;
      if (room.storyTime >= 10.0) {
        room.storyTime = 10.0;
        room.phase = 'ch3_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch4_story') {
      room.storyTime += dt;
      if (room.storyTime >= 15.0) {
        room.storyTime = 15.0;
        room.phase = 'ch4_hq_tasks';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH4_HQ_TASKS);
        resetPlayersForMission(room, 'ch4_hq');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch4_warp_launch') {
      room.storyTime += dt;
      if (room.storyTime >= 10.5) {
        room.storyTime = 10.5;
        room.phase = 'ch4_planet_combat';
        room.keis = [];
        resetPlayersForMission(room, 'combat');
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch4_p2_story') {
      room.storyTime += dt;
      if (room.storyTime >= 15.0) {
        room.storyTime = 15.0;
        room.phase = 'ch4_p2_combat';
        room.totalWaves = 3;
        room.keis = [];
        resetPlayersForMission(room, 'space_combat');
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_easter_egg') {
      room.storyTime += dt;
      if (room.storyTime >= 14.5) {
        room.storyTime = 14.5;
        room.phase = 'ch4_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_p1_story') {
      room.storyTime += dt;
      if (room.storyTime >= 16.5) {
        room.storyTime = 16.5;
        room.phase = 'ch5_giant_lab';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH5_GIANT_LAB_TASKS);
        resetPlayersForMission(room, 'ch5_giant_lab');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_spy_launch') {
      room.storyTime += dt;
      if (room.storyTime >= 14.5) {
        room.storyTime = 14.5;
        room.phase = 'ch5_p1_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_p2_story') {
      room.storyTime += dt;
      if (room.storyTime >= 19.0) {
        room.storyTime = 19.0;
        room.phase = 'ch5_p2_hq_tasks';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
        resetPlayersForMission(room, 'ch5_p2_hq_tasks');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_p2_launch_ending') {
      room.storyTime += dt;
      if (room.storyTime >= 14.5) {
        room.storyTime = 14.5;
        room.phase = 'ch5_p2_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_p3_story') {
      room.storyTime += dt;
      if (room.storyTime >= 16.5) {
        room.storyTime = 16.5;
        room.phase = 'ch5_p3_combat';
        room.totalWaves = 5;
        room.keis = [];
        resetPlayersForMission(room, 'space_combat');
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch5_p3_laser_ending') {
      room.storyTime += dt;
      if (room.storyTime >= 17.0) {
        room.storyTime = 17.0;
        room.phase = 'ch5_p3_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch6_story') {
      room.storyTime += dt;
      if (room.storyTime >= 22.0) {
        room.storyTime = 22.0;
        room.phase = 'ch6_mothership_tasks';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
        resetPlayersForMission(room, 'ch6_mothership');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch6_bunker_story') {
      room.storyTime += dt;
      if (room.storyTime >= 11.5) {
        room.storyTime = 11.5;
        room.phase = 'ch6_corridor_combat';
        room.totalWaves = 2;
        room.wave = 1;
        room.keis = [];
        resetPlayersForMission(room, 'ch6_corridor');
        startRoomWave(room, 1);
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch6_return_story') {
      room.storyTime += dt;
      if (room.storyTime >= 10.5) {
        room.storyTime = 10.5;
        room.phase = 'ch6_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch7_p1_story') {
      room.storyTime += dt;
      if (room.storyTime >= CH7_STORY_DURATION) {
        room.storyTime = CH7_STORY_DURATION;
        room.phase = 'ch7_p1_hq_tasks';
        room.tasksCompleted = false;
        room.tasks = createFreshTasks(INITIAL_CH7_P1_TASKS);
        resetPlayersForMission(room, 'ch7_hq');
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'ch7_p1_ending') {
      room.storyTime += dt;
      if (room.storyTime >= CH7_ENDING_DURATION) {
        room.storyTime = CH7_ENDING_DURATION;
        room.phase = 'ch7_p1_victory';
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
      } else {
        broadcast(room, {
          type: 'story:tick',
          storyTime: Number(room.storyTime.toFixed(2)),
        });
      }
      continue;
    }

    if (room.phase === 'duel_gun' || room.phase === 'duel_space') {
      const duelMode: DuelMode = room.phase === 'duel_space' ? 'space' : 'gun';
      for (const p of room.players.values()) {
        if (p.spawnProtectTimer > 0) {
          p.spawnProtectTimer = Math.max(0, p.spawnProtectTimer - dt);
        }
        if (p.hp <= 0) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            const spawn = getDuelSpawnPose(room, duelMode, undefined, p.id);
            p.x = spawn.x;
            p.y = spawn.y;
            p.z = spawn.z;
            p.yaw = spawn.yaw;
            p.pitch = spawn.pitch;
            p.hp = p.maxHp;
            p.shield = p.maxShield;
            p.timeSinceHurt = 99;
            p.respawnTimer = 0;
            p.spawnProtectTimer = 1.8;
            broadcast(room, {
              type: 'duel:respawned',
              playerId: p.id,
              x: p.x,
              y: p.y,
              z: p.z,
              yaw: p.yaw,
              pitch: p.pitch,
              hp: p.hp,
              shield: p.shield,
              spawnProtectTimer: p.spawnProtectTimer,
            });
          }
        } else {
          p.timeSinceHurt += dt;
          if (p.timeSinceHurt > 4.5 && p.shield < p.maxShield) {
            p.shield = Math.min(p.maxShield, p.shield + dt * 12);
          }
        }
      }

      const aliveCount = Array.from(room.players.values()).filter((p) => p.hp > 0).length;
      broadcast(room, {
        type: 'world:snapshot',
        phase: room.phase,
        wave: room.wave,
        enemiesRemaining: Math.max(0, aliveCount - 1),
        players: Array.from(room.players.values()).map(serializePlayer),
        keis: [],
      });
      continue;
    }

    if (
      room.phase !== 'playing' &&
      room.phase !== 'ch2_combat' &&
      room.phase !== 'ch3_combat' &&
      room.phase !== 'ch4_planet_combat' &&
      room.phase !== 'ch4_p2_combat' &&
      room.phase !== 'ch5_p3_combat' &&
      room.phase !== 'ch6_corridor_combat' &&
      room.phase !== 'ch6_lab_combat'
    ) {
      continue;
    }

    // Shield regen for alive players
    for (const p of room.players.values()) {
      if (p.hp > 0) {
        p.timeSinceHurt += dt;
        if (p.timeSinceHurt > 4.5 && p.shield < p.maxShield) {
          p.shield = Math.min(p.maxShield, p.shield + dt * 12);
        }
      }
    }

    // Spawn queue
    if (room.spawnQueue.length > 0) {
      room.spawnTimer -= dt;
      if (room.spawnTimer <= 0 && room.keis.length < (isSpaceCombatRoom(room) ? 12 : 16)) {
        const nextVariant = room.spawnQueue.shift()!;
        spawnServerKei(room, nextVariant);
        room.spawnTimer =
          nextVariant === 'overlord' ||
          nextVariant === 'grey_commander' ||
          nextVariant === 'ship_mothership' ||
          nextVariant === 'ufo_big' ||
          nextVariant === 'ufo_giant' ||
          nextVariant === 'alien_mothership'
            ? 1.4
            : 0.95;
      }
    } else if (room.keis.length === 0) {
      if (!room.endlessMode && room.wave >= room.totalWaves) {
        if (room.phase === 'ch6_corridor_combat') {
          room.phase = 'ch6_hack_gate';
          room.waveBanner = 'Barrier Down! Grab Wire -> Plug Gate -> Hack Password!';
          for (const p of room.players.values()) {
            if (p.hp <= 0) {
              p.hp = 60;
              p.shield = p.maxShield;
            }
            if (p.z > -12 || p.z < -23.2 || Math.abs(p.x) > 11.4) {
              p.x = 0;
              p.y = 1.75;
              p.z = -15.5;
              p.yaw = 0;
            }
          }
          broadcast(room, { type: 'room:state', state: serializeRoom(room) });
          continue;
        }
        if (room.phase === 'ch6_lab_combat') {
          if (room.ch6Destructibles.every((d) => d.destroyed)) {
            room.phase = 'ch6_return_story';
            room.storyTime = 0;
            broadcast(room, { type: 'room:state', state: serializeRoom(room) });
          } else if (room.waveBanner !== 'All Greys Eliminated! Destroy Remaining Alien Weapons & UFOs!') {
            room.waveBanner = 'All Greys Eliminated! Destroy Remaining Alien Weapons & UFOs!';
            broadcast(room, {
              type: 'wave:started',
              wave: room.wave,
              waveBanner: room.waveBanner,
            });
          }
          continue;
        }
        if (room.phase === 'ch5_p3_combat') {
          room.phase = 'ch5_p3_laser_ending';
          room.storyTime = 0;
          broadcast(room, { type: 'room:state', state: serializeRoom(room) });
          continue;
        }
        if (room.phase === 'ch4_p2_combat') {
          room.phase = 'ch5_easter_egg';
          room.storyTime = 0;
          broadcast(room, { type: 'room:state', state: serializeRoom(room) });
          continue;
        }
        if (room.chapter === 4) {
          if (room.ch4Samples.every(Boolean)) {
            room.phase = 'ch4_station_build';
            room.tasksCompleted = false;
            room.tasks = createFreshTasks(INITIAL_CH4_STATION_BUILD_TASKS);
            resetPlayersForMission(room, 'ch4_station_build');
            broadcast(room, { type: 'room:state', state: serializeRoom(room) });
          } else if (room.waveBanner !== 'Area Clear! Collect Remaining Andromeda Samples!') {
            room.waveBanner = 'Area Clear! Collect Remaining Andromeda Samples!';
            broadcast(room, {
              type: 'wave:started',
              wave: room.wave,
              waveBanner: room.waveBanner,
            });
          }
          continue;
        }
        if (room.chapter === 3) {
          room.phase = 'ch3_return';
          room.storyTime = 0;
        } else if (room.chapter === 2) {
          room.phase = 'ch2_victory';
        } else {
          room.phase = 'rescue';
          room.storyTime = 0;
        }
        broadcast(room, { type: 'room:state', state: serializeRoom(room) });
        continue;
      }
      if (room.waveBreakTimer === 0) {
        broadcast(room, { type: 'wave:cleared', wave: room.wave });
      }
      room.waveBreakTimer += dt;
      if (room.waveBreakTimer >= 3.2) {
        startRoomWave(room, room.wave + 1);
      }
    }

    // Move Keis toward nearest alive player
    const alivePlayers = Array.from(room.players.values()).filter((p) => p.hp > 0);
    for (const kei of room.keis) {
      if (alivePlayers.length === 0) break;
      let target = alivePlayers[0];
      let bestDistSq = Infinity;
      for (const p of alivePlayers) {
        const dx = p.x - kei.x;
        const dy = isSpaceCombatRoom(room) ? p.y - kei.y : 0;
        const dz = p.z - kei.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          target = p;
        }
      }

      const dist = Math.sqrt(bestDistSq);
      const isSpaceShip = isSpaceVariant(kei.variant);

      if (isSpaceShip) {
        const preferredRange =
          kei.variant === 'alien_mothership'
            ? 36
            : kei.variant === 'ufo_giant'
              ? 28
              : kei.variant === 'ship_mothership' || kei.variant === 'ufo_big'
                ? 30
                : kei.variant === 'ship_medium' || kei.variant === 'ufo_medium'
                  ? 22
                  : 14;
        if (dist > preferredRange && dist > 0.01) {
          const nx = (target.x - kei.x) / dist;
          const ny = (target.y - kei.y) / dist;
          const nz = (target.z - kei.z) / dist;
          kei.x += nx * kei.speed * dt;
          kei.y += ny * kei.speed * dt;
          kei.z += nz * kei.speed * dt;
        } else if (dist < preferredRange - 5 && dist > 0.01) {
          const nx = (kei.x - target.x) / dist;
          const ny = (kei.y - target.y) / dist;
          const nz = (kei.z - target.z) / dist;
          kei.x += nx * kei.speed * 0.65 * dt;
          kei.y += ny * kei.speed * 0.65 * dt;
          kei.z += nz * kei.speed * 0.65 * dt;
        }
        kei.y = Math.max(4, Math.min(34, kei.y));

        kei.attackTimer -= dt;
        if (kei.attackTimer <= 0 && dist < 80) {
          if (kei.variant === 'alien_mothership') {
            for (const yawOffset of [-0.26, -0.13, 0, 0.13, 0.26]) {
              broadcast(room, {
                type: 'kei:orb',
                originX: kei.x,
                originY: kei.y,
                originZ: kei.z,
                targetX: target.x,
                targetY: target.y,
                targetZ: target.z,
                dmg: 20,
                color: 0xf43f5e,
                speed: 30,
                yawOffset,
                targetPlayerId: target.id,
              });
            }
            kei.attackTimer = 1.75;
          } else if (kei.variant === 'ufo_giant') {
            for (const yawOffset of [-0.16, 0, 0.16]) {
              broadcast(room, {
                type: 'kei:orb',
                originX: kei.x,
                originY: kei.y,
                originZ: kei.z,
                targetX: target.x,
                targetY: target.y,
                targetZ: target.z,
                dmg: 16,
                color: 0xf43f5e,
                speed: 28,
                yawOffset,
                targetPlayerId: target.id,
              });
            }
            kei.attackTimer = 1.85;
          } else if (kei.variant === 'ship_mothership' || kei.variant === 'ufo_big') {
            for (const yawOffset of [-0.24, -0.12, 0, 0.12, 0.24]) {
              broadcast(room, {
                type: 'kei:orb',
                originX: kei.x,
                originY: kei.y,
                originZ: kei.z,
                targetX: target.x,
                targetY: target.y,
                targetZ: target.z,
                dmg: 18,
                color: kei.variant === 'ufo_big' ? 0xf43f5e : 0xef4444,
                speed: kei.variant === 'ufo_big' ? 29 : 28,
                yawOffset,
                targetPlayerId: target.id,
              });
            }
            kei.attackTimer = kei.variant === 'ufo_big' ? 1.95 : 2.0;
          } else if (kei.variant === 'ship_medium' || kei.variant === 'ufo_medium') {
            for (const yawOffset of [-0.08, 0.08]) {
              broadcast(room, {
                type: 'kei:orb',
                originX: kei.x,
                originY: kei.y,
                originZ: kei.z,
                targetX: target.x,
                targetY: target.y,
                targetZ: target.z,
                dmg: 14,
                color: kei.variant === 'ufo_medium' ? 0xa855f7 : 0xc026d3,
                speed: kei.variant === 'ufo_medium' ? 26 : 25,
                yawOffset,
                targetPlayerId: target.id,
              });
            }
            kei.attackTimer = kei.variant === 'ufo_medium' ? 1.85 : 1.9;
          } else {
            broadcast(room, {
              type: 'kei:orb',
              originX: kei.x,
              originY: kei.y,
              originZ: kei.z,
              targetX: target.x,
              targetY: target.y,
              targetZ: target.z,
              dmg: 10,
              color: kei.variant === 'ufo_small' ? 0x38bdf8 : 0x4ade80,
              speed: kei.variant === 'ufo_small' ? 27 : 26,
              yawOffset: 0,
              targetPlayerId: target.id,
            });
            kei.attackTimer = kei.variant === 'ufo_small' ? 1.8 : 1.85;
          }
        }
        continue;
      }

      const preferredRange =
        kei.variant === 'spitter'
          ? 17
          : kei.variant === 'grey_commander'
            ? 14.5
            : kei.variant === 'grey_soldier'
              ? 12.0
              : 2.35;
      if (dist > preferredRange && dist > 0.01) {
        const nx = (target.x - kei.x) / dist;
        const nz = (target.z - kei.z) / dist;
        kei.x += nx * kei.speed * dt;
        kei.z += nz * kei.speed * dt;
      }
      if (room.phase === 'ch6_corridor_combat') {
        kei.x = Math.max(-11.3, Math.min(11.3, kei.x));
        kei.z = Math.max(-13.4, Math.min(24.6, kei.z));
      } else if (room.phase === 'ch6_lab_combat') {
        kei.x = Math.max(-28, Math.min(28, kei.x));
        kei.z = Math.max(-28, Math.min(28, kei.z));
      }
      kei.y = roomGroundY(room, kei.x, kei.z);

      kei.attackTimer -= dt;
      if (kei.attackTimer <= 0) {
        if (kei.variant === 'grey_soldier' && dist < 38) {
          broadcast(room, {
            type: 'kei:orb',
            originX: kei.x,
            originY: kei.y + 1.5,
            originZ: kei.z,
            targetX: target.x,
            targetY: target.y,
            targetZ: target.z,
            dmg: 11,
            color: 0xa855f7,
            speed: 24,
            yawOffset: 0,
            targetPlayerId: target.id,
          });
          kei.attackTimer = 1.75;
        } else if (kei.variant === 'grey_commander' && dist < 44) {
          for (const yawOffset of [-0.14, 0, 0.14]) {
            broadcast(room, {
              type: 'kei:orb',
              originX: kei.x,
              originY: kei.y + 2.1,
              originZ: kei.z,
              targetX: target.x,
              targetY: target.y,
              targetZ: target.z,
              dmg: 16,
              color: 0xe879f9,
              speed: 25,
              yawOffset,
              targetPlayerId: target.id,
            });
          }
          kei.attackTimer = 1.85;
        } else if (kei.variant === 'spitter' && dist < 42) {
          broadcast(room, {
            type: 'kei:orb',
            originX: kei.x,
            originY: kei.y + 1.6,
            originZ: kei.z,
            targetX: target.x,
            targetY: target.y,
            targetZ: target.z,
            dmg: 14,
            color: 0xc026d3,
            speed: 18,
            yawOffset: 0,
            targetPlayerId: target.id,
          });
          kei.attackTimer = 2.2;
        } else if (kei.variant === 'overlord' && dist > 6 && dist < 48) {
          for (const yawOffset of [-0.14, 0, 0.14]) {
            broadcast(room, {
              type: 'kei:orb',
              originX: kei.x,
              originY: kei.y + 1.6,
              originZ: kei.z,
              targetX: target.x,
              targetY: target.y,
              targetZ: target.z,
              dmg: 18,
              color: 0xef4444,
              speed: 22,
              yawOffset,
              targetPlayerId: target.id,
            });
          }
          kei.attackTimer = 2.4;
        } else if (dist <= 3.2) {
          damageServerPlayer(
            room,
            target,
            kei.variant === 'overlord' || kei.variant === 'grey_commander' ? 22 : 12,
            kei.x,
            kei.z,
          );
          kei.attackTimer = 1.15;
        }
      }
    }

    broadcast(room, {
      type: 'world:snapshot',
      phase: room.phase,
      wave: room.wave,
      enemiesRemaining: room.keis.length + room.spawnQueue.length,
      players: Array.from(room.players.values()).map(serializePlayer),
      keis: room.keis.map((k) => ({
        id: k.id,
        variant: k.variant,
        x: Number(k.x.toFixed(2)),
        y: Number(k.y.toFixed(2)),
        z: Number(k.z.toFixed(2)),
        hp: Math.ceil(k.hp),
        maxHp: k.maxHp,
      })),
    });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms', (_req, res) => {
    const list = Array.from(rooms.values())
      .filter((r) => r.players.size > 0 && r.players.size < MAX_ROOM_PLAYERS)
      .map((r) => ({
        code: r.code,
        playerCount: r.players.size,
        phase: r.phase,
      }));
    res.json({ rooms: list });
  });

  app.get('/api/download/pc-installer', (req, res) => {
    const queryOrigin = typeof req.query.origin === 'string' ? req.query.origin : '';
    const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim();
    const host = (req.headers['x-forwarded-host'] as string | undefined) || req.get('host') || `localhost:${PORT}`;
    const fallbackOrigin = `${forwardedProto || req.protocol || 'https'}://${host}`;
    const zipBuffer = buildPcInstallerZip(queryOrigin || req.headers.origin || fallbackOrigin);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="Jupiter-2011-Incident-PC-Setup.zip"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(zipBuffer);
  });

  app.get('/api/download/android-apk', (req, res) => {
    const queryOrigin = typeof req.query.origin === 'string' ? req.query.origin : '';
    const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim();
    const host = (req.headers['x-forwarded-host'] as string | undefined) || req.get('host') || `localhost:${PORT}`;
    const fallbackOrigin = `${forwardedProto || req.protocol || 'https'}://${host}`;
    const apkBuffer = buildAndroidApk(queryOrigin || req.headers.origin || fallbackOrigin);
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="Jupiter-2011-Incident.apk"');
    res.setHeader('Content-Length', String(apkBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.send(apkBuffer);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const playerId = `p_${playerSeq++}`;
    let currentRoom: RoomState | null = null;
    let currentPlayer: ServerPlayer | null = null;

    const leaveCurrentRoom = () => {
      if (!currentRoom || !currentPlayer) return;
      currentRoom.players.delete(currentPlayer.id);
      const oldRoom = currentRoom;
      const oldId = currentPlayer.id;
      currentRoom = null;
      currentPlayer = null;

      if (oldRoom.players.size === 0) {
        rooms.delete(oldRoom.code);
        return;
      }
      if (oldRoom.hostId === oldId) {
        const nextHost = oldRoom.players.values().next().value;
        if (nextHost) {
          nextHost.isHost = true;
          oldRoom.hostId = nextHost.id;
        }
      }
      oldRoom.lastActivity = Date.now();
      broadcast(oldRoom, { type: 'room:state', state: serializeRoom(oldRoom) });
    };

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';

      if (type === 'ping') {
        if (currentRoom) currentRoom.lastActivity = Date.now();
        send(ws, { type: 'pong' });
        return;
      }

      if (type === 'room:create' || type === 'room:join') {
        leaveCurrentRoom();
        const requestedCode = sanitizeRoomCode(msg.roomCode);
        let room: RoomState | undefined;

        if (type === 'room:create') {
          const code = requestedCode.length >= 3 && !rooms.has(requestedCode) ? requestedCode : generateRoomCode();
          room = createRoom(code, playerId);
        } else {
          room = rooms.get(requestedCode);
          if (!room) {
            send(ws, { type: 'room:error', message: `Room "${requestedCode || '?'}" not found.` });
            return;
          }
          if (room.players.size >= MAX_ROOM_PLAYERS) {
            send(ws, { type: 'room:error', message: `Room "${room.code}" is full (${MAX_ROOM_PLAYERS}/${MAX_ROOM_PLAYERS}).` });
            return;
          }
        }

        const spawnCabin =
          room.phase === 'shuttle_tasks' ||
          room.phase === 'ch2_ship_tasks' ||
          room.phase === 'ch2_base_tasks' ||
          room.phase === 'ch4_hq_tasks' ||
          room.phase === 'ch4_station_build' ||
          room.phase === 'ch4_station_labs' ||
          room.phase === 'ch5_giant_lab' ||
          room.phase === 'ch5_p2_hq_tasks' ||
          room.phase === 'ch6_mothership_tasks' ||
          room.phase === 'ch7_p1_hq_tasks';
        const duelSpawn = isDuelRoom(room)
          ? getDuelSpawnPose(room, room.phase === 'duel_space' ? 'space' : 'gun', room.players.size)
          : null;
        const ch6JoinPos =
          room.phase === 'ch6_mothership_tasks'
            ? { x: 0, y: 1.7, z: 7.4, yaw: 0 }
            : room.phase === 'ch7_p1_hq_tasks'
              ? { x: 0, y: 1.7, z: -1.2, yaw: 0 }
              : room.phase === 'ch6_corridor_combat'
                ? { x: 0, y: 1.75, z: 22.0, yaw: 0 }
                : room.phase === 'ch6_hack_gate'
                  ? { x: 0, y: 1.75, z: -15.5, yaw: 0 }
                  : room.phase === 'ch6_lab_combat'
                    ? { x: 0, y: 1.75, z: 26.8, yaw: 0 }
                    : null;
        const player: ServerPlayer = {
          id: playerId,
          ws,
          name: sanitizeName(msg.name),
          suit: sanitizeSuit(msg.suit),
          device: sanitizeDevice(msg.device),
          isHost: room.players.size === 0,
          ready: true,
          voiceJoined: false,
          voiceMuted: false,
          voiceSpeaking: false,
          x: duelSpawn ? duelSpawn.x : ch6JoinPos ? ch6JoinPos.x : 0,
          y: duelSpawn
            ? duelSpawn.y
            : ch6JoinPos
              ? ch6JoinPos.y
              : spawnCabin
                ? 1.68
                : roomGroundY(room, 0, 2) + 1.75,
          z: duelSpawn ? duelSpawn.z : ch6JoinPos ? ch6JoinPos.z : spawnCabin ? 1.2 : 2,
          yaw: duelSpawn ? duelSpawn.yaw : ch6JoinPos ? ch6JoinPos.yaw : spawnCabin ? 0 : Math.PI,
          pitch: duelSpawn ? duelSpawn.pitch : 0,
          weapon: 'rifle',
          firing: false,
          speed: 0,
          hp: 100,
          maxHp: 100,
          shield: 50,
          maxShield: 50,
          timeSinceHurt: 99,
          kills: 0,
          deaths: 0,
          score: 0,
          respawnTimer: 0,
          spawnProtectTimer: duelSpawn ? 2.0 : 0,
          lastDuelHitAt: 0,
        };

        if (player.isHost) room.hostId = player.id;
        room.players.set(player.id, player);
        room.lastActivity = Date.now();
        currentRoom = room;
        currentPlayer = player;

        send(ws, { type: 'room:welcome', playerId: player.id, state: serializeRoom(room) });
        broadcast(room, { type: 'room:state', state: serializeRoom(room) }, player.id);
        return;
      }

      if (!currentRoom || !currentPlayer) return;
      currentRoom.lastActivity = Date.now();

      if (type === 'room:leave') {
        leaveCurrentRoom();
        return;
      }

      if (type === 'player:profile') {
        if (msg.name !== undefined) currentPlayer.name = sanitizeName(msg.name);
        if (msg.suit !== undefined) currentPlayer.suit = sanitizeSuit(msg.suit);
        if (msg.device !== undefined) currentPlayer.device = sanitizeDevice(msg.device);
        if (typeof msg.ready === 'boolean') currentPlayer.ready = msg.ready;
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'voice:state') {
        currentPlayer.voiceJoined = Boolean(msg.voiceJoined);
        currentPlayer.voiceMuted = Boolean(msg.voiceMuted);
        if (!currentPlayer.voiceJoined || currentPlayer.voiceMuted) {
          currentPlayer.voiceSpeaking = false;
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'voice:speaking') {
        const nextSpeaking =
          currentPlayer.voiceJoined && !currentPlayer.voiceMuted && Boolean(msg.speaking);
        if (currentPlayer.voiceSpeaking !== nextSpeaking) {
          currentPlayer.voiceSpeaking = nextSpeaking;
          broadcast(
            currentRoom,
            {
              type: 'voice:speaking',
              playerId: currentPlayer.id,
              speaking: nextSpeaking,
            },
            currentPlayer.id,
          );
        }
        return;
      }

      if (type === 'voice:signal') {
        const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
        const target = currentRoom.players.get(targetId);
        if (!target || target.id === currentPlayer.id || typeof msg.signal !== 'object' || msg.signal === null) {
          return;
        }
        send(target.ws, {
          type: 'voice:signal',
          fromId: currentPlayer.id,
          signal: msg.signal,
        });
        return;
      }

      if (type === 'voice:audio') {
        if (!currentPlayer.voiceJoined || currentPlayer.voiceMuted) return;
        const data = typeof msg.data === 'string' ? msg.data : '';
        const sampleRate =
          typeof msg.sampleRate === 'number' && Number.isFinite(msg.sampleRate)
            ? Math.max(4000, Math.min(48000, Math.round(msg.sampleRate)))
            : 8000;
        if (!data || data.length > 24000) return;
        broadcast(
          currentRoom,
          {
            type: 'voice:audio',
            fromId: currentPlayer.id,
            data,
            sampleRate,
          },
          currentPlayer.id,
        );
        return;
      }

      if (type === 'room:chat') {
        const rawText = typeof msg.text === 'string' ? msg.text.trim().replace(/\s+/g, ' ').slice(0, 240) : '';
        if (!rawText) return;
        const suitInfo = CREW_MANIFEST.find((m) => m.id === currentPlayer!.suit);
        const chatMsg: ChatMessage = {
          id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          senderId: currentPlayer.id,
          senderName: currentPlayer.name,
          senderRole: suitInfo?.name || 'Crew',
          accentColor: suitInfo?.accent || '#38BDF8',
          text: rawText,
          target: 'all',
          isNpc: false,
          timestamp: Date.now(),
        };
        currentRoom.chatHistory.push(chatMsg);
        if (currentRoom.chatHistory.length > 40) {
          currentRoom.chatHistory.shift();
        }
        broadcast(currentRoom, { type: 'chat:message', message: chatMsg });
        return;
      }

      if (type === 'mission:start') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode = msg.mode === 'combat' ? 'combat' : msg.mode === 'tasks' ? 'tasks' : 'story';
        currentRoom.chapter = 1;
        currentRoom.totalWaves = 3;
        currentRoom.tasks = createFreshTasks(INITIAL_SHUTTLE_TASKS);
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;

        if (mode === 'combat') {
          currentRoom.tasksCompleted = true;
          currentRoom.storyTime = 34.0;
          currentRoom.phase = 'playing';
          resetPlayersForMission(currentRoom, 'combat');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.storyTime = 18.0;
          currentRoom.phase = 'shuttle_tasks';
          resetPlayersForMission(currentRoom, 'cabin');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.storyTime = 0;
          currentRoom.phase = 'story';
          resetPlayersForMission(currentRoom, 'combat');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch2') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode =
          msg.mode === 'combat'
            ? 'combat'
            : msg.mode === 'base_tasks'
              ? 'base_tasks'
              : msg.mode === 'ship_tasks'
                ? 'ship_tasks'
                : 'story';
        currentRoom.chapter = 2;
        currentRoom.totalWaves = 3;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;

        if (mode === 'combat') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH2_BASE_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch2_combat';
          resetPlayersForMission(currentRoom, 'combat');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'base_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH2_BASE_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch2_base_tasks';
          resetPlayersForMission(currentRoom, 'ch2_base');
        } else if (mode === 'ship_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH2_SHIP_TASKS);
          currentRoom.storyTime = 15.5;
          currentRoom.phase = 'ch2_ship_tasks';
          resetPlayersForMission(currentRoom, 'ch2_ship');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH2_SHIP_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch2_title';
          resetPlayersForMission(currentRoom, 'combat');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch3') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode = msg.mode === 'combat' ? 'combat' : 'story';
        currentRoom.chapter = 3;
        currentRoom.totalWaves = 3;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.tasksCompleted = true;

        if (mode === 'combat') {
          currentRoom.storyTime = 15.5;
          currentRoom.phase = 'ch3_combat';
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, 1);
        } else {
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch3_story';
          resetPlayersForMission(currentRoom, 'space_combat');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch4') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode =
          msg.mode === 'part2_combat'
            ? 'part2_combat'
            : msg.mode === 'part2_story'
              ? 'part2_story'
              : msg.mode === 'station_labs'
                ? 'station_labs'
                : msg.mode === 'station_build'
                  ? 'station_build'
                  : msg.mode === 'planet'
                    ? 'planet'
                    : msg.mode === 'hq_tasks'
                      ? 'hq_tasks'
                      : 'story';
        currentRoom.chapter = 4;
        currentRoom.totalWaves = mode === 'part2_story' || mode === 'part2_combat' ? 3 : 2;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.ch4Samples = INITIAL_CH4_SAMPLES.map(() => false);

        if (mode === 'part2_combat') {
          currentRoom.ch4Samples.fill(true);
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_LAB_TASKS);
          currentRoom.storyTime = 15.0;
          currentRoom.phase = 'ch4_p2_combat';
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'part2_story') {
          currentRoom.ch4Samples.fill(true);
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_LAB_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch4_p2_story';
          resetPlayersForMission(currentRoom, 'space_combat');
        } else if (mode === 'station_labs') {
          currentRoom.ch4Samples.fill(true);
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_LAB_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch4_station_labs';
          resetPlayersForMission(currentRoom, 'ch4_station_labs');
        } else if (mode === 'station_build') {
          currentRoom.ch4Samples.fill(true);
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_BUILD_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch4_station_build';
          resetPlayersForMission(currentRoom, 'ch4_station_build');
        } else if (mode === 'planet') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_HQ_TASKS);
          currentRoom.storyTime = 10.5;
          currentRoom.phase = 'ch4_planet_combat';
          resetPlayersForMission(currentRoom, 'combat');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'hq_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_HQ_TASKS);
          currentRoom.storyTime = 15.0;
          currentRoom.phase = 'ch4_hq_tasks';
          resetPlayersForMission(currentRoom, 'ch4_hq');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH4_HQ_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch4_story';
          resetPlayersForMission(currentRoom, 'combat');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:play_ch5_egg') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        currentRoom.chapter = 4;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.storyTime = 0;
        currentRoom.phase = 'ch5_easter_egg';
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch5') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode =
          msg.mode === 'part3_laser'
            ? 'part3_laser'
            : msg.mode === 'part3_combat'
              ? 'part3_combat'
              : msg.mode === 'part3_story'
                ? 'part3_story'
                : msg.mode === 'part2_ending'
                  ? 'part2_ending'
                  : msg.mode === 'part2_hq_tasks'
                    ? 'part2_hq_tasks'
                    : msg.mode === 'part2_story'
                      ? 'part2_story'
                      : msg.mode === 'spy_launch'
                        ? 'spy_launch'
                        : msg.mode === 'giant_lab'
                          ? 'giant_lab'
                          : 'story';
        currentRoom.chapter = 5;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.totalWaves = 5;
        if (mode === 'part3_laser') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_p3_laser_ending';
        } else if (mode === 'part3_combat') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 16.5;
          currentRoom.phase = 'ch5_p3_combat';
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'part3_story') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_p3_story';
          resetPlayersForMission(currentRoom, 'space_combat');
        } else if (mode === 'part2_ending') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_p2_launch_ending';
        } else if (mode === 'part2_hq_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 19.0;
          currentRoom.phase = 'ch5_p2_hq_tasks';
          resetPlayersForMission(currentRoom, 'ch5_p2_hq_tasks');
        } else if (mode === 'part2_story') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_p2_story';
          resetPlayersForMission(currentRoom, 'ch5_p2_hq_tasks');
        } else if (mode === 'spy_launch') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_GIANT_LAB_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_spy_launch';
        } else if (mode === 'giant_lab') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_GIANT_LAB_TASKS);
          currentRoom.storyTime = 16.5;
          currentRoom.phase = 'ch5_giant_lab';
          resetPlayersForMission(currentRoom, 'ch5_giant_lab');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH5_GIANT_LAB_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch5_p1_story';
          resetPlayersForMission(currentRoom, 'ch5_giant_lab');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch6') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode =
          msg.mode === 'lab_combat'
            ? 'lab_combat'
            : msg.mode === 'hack_gate'
              ? 'hack_gate'
              : msg.mode === 'corridor_combat'
                ? 'corridor_combat'
                : msg.mode === 'mothership_tasks'
                  ? 'mothership_tasks'
                  : 'story';
        currentRoom.chapter = 6;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.duelMode = null;
        currentRoom.duelWinnerId = null;
        currentRoom.duelWinnerName = null;
        currentRoom.ch6Hack = createFreshCh6Hack();
        currentRoom.ch6Destructibles = createFreshCh6Destructibles();

        if (mode === 'lab_combat') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
          currentRoom.ch6Hack = {
            wireGrabbed: true,
            wirePlugged: true,
            passwordCracked: true,
            gateOpen: true,
          };
          currentRoom.totalWaves = 3;
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch6_lab_combat';
          resetPlayersForMission(currentRoom, 'ch6_lab');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'hack_gate') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
          currentRoom.totalWaves = 2;
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch6_hack_gate';
          currentRoom.waveBanner = 'Barrier Down! Grab Wire -> Plug Gate -> Hack Password!';
          resetPlayersForMission(currentRoom, 'ch6_corridor');
          for (const p of currentRoom.players.values()) {
            p.z = -15.5;
          }
        } else if (mode === 'corridor_combat') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
          currentRoom.totalWaves = 2;
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch6_corridor_combat';
          resetPlayersForMission(currentRoom, 'ch6_corridor');
          startRoomWave(currentRoom, 1);
        } else if (mode === 'mothership_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
          currentRoom.totalWaves = 2;
          currentRoom.storyTime = 22.0;
          currentRoom.phase = 'ch6_mothership_tasks';
          resetPlayersForMission(currentRoom, 'ch6_mothership');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
          currentRoom.totalWaves = 2;
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch6_story';
          resetPlayersForMission(currentRoom, 'ch6_mothership');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:start_ch7') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode =
          msg.mode === 'hq_tasks'
            ? 'hq_tasks'
            : msg.mode === 'ending'
              ? 'ending'
              : 'story';
        currentRoom.chapter = 7;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.totalWaves = 1;
        currentRoom.duelMode = null;
        currentRoom.duelWinnerId = null;
        currentRoom.duelWinnerName = null;
        currentRoom.waveBanner = null;
        if (mode === 'ending') {
          currentRoom.tasksCompleted = true;
          currentRoom.tasks = createFreshTasks(INITIAL_CH7_P1_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch7_p1_ending';
        } else if (mode === 'hq_tasks') {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH7_P1_TASKS);
          currentRoom.storyTime = CH7_STORY_DURATION;
          currentRoom.phase = 'ch7_p1_hq_tasks';
          resetPlayersForMission(currentRoom, 'ch7_hq');
        } else {
          currentRoom.tasksCompleted = false;
          currentRoom.tasks = createFreshTasks(INITIAL_CH7_P1_TASKS);
          currentRoom.storyTime = 0;
          currentRoom.phase = 'ch7_p1_story';
          resetPlayersForMission(currentRoom, 'ch7_hq');
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'ch6:wire_grab') {
        if (currentRoom.phase !== 'ch6_hack_gate' || currentRoom.ch6Hack.wireGrabbed) return;
        const dist = Math.hypot(currentPlayer.x - -5.2, currentPlayer.z - -18.5);
        if (dist > 5.0) return;
        currentRoom.ch6Hack.wireGrabbed = true;
        broadcast(currentRoom, {
          type: 'ch6:hack_updated',
          ...currentRoom.ch6Hack,
          actorName: currentPlayer.name,
        });
        return;
      }

      if (type === 'ch6:wire_plug') {
        if (
          currentRoom.phase !== 'ch6_hack_gate' ||
          !currentRoom.ch6Hack.wireGrabbed ||
          currentRoom.ch6Hack.wirePlugged
        ) {
          return;
        }
        const dist = Math.hypot(currentPlayer.x - 0, currentPlayer.z - -21.6);
        if (dist > 5.0) return;
        currentRoom.ch6Hack.wirePlugged = true;
        broadcast(currentRoom, {
          type: 'ch6:hack_updated',
          ...currentRoom.ch6Hack,
          actorName: currentPlayer.name,
        });
        return;
      }

      if (type === 'ch6:hack_solve') {
        if (
          currentRoom.phase !== 'ch6_hack_gate' ||
          !currentRoom.ch6Hack.wirePlugged ||
          currentRoom.ch6Hack.passwordCracked
        ) {
          return;
        }
        const dist = Math.hypot(currentPlayer.x - 5.2, currentPlayer.z - -18.5);
        if (dist > 5.2) return;
        currentRoom.ch6Hack.passwordCracked = true;
        currentRoom.ch6Hack.gateOpen = true;
        broadcast(currentRoom, {
          type: 'ch6:hack_updated',
          ...currentRoom.ch6Hack,
          actorName: currentPlayer.name,
        });
        return;
      }

      if (type === 'ch6:destructible_hit') {
        if (currentRoom.phase !== 'ch6_lab_combat' || currentPlayer.hp <= 0) return;
        const id = Number(msg.id);
        const dmg =
          typeof msg.damage === 'number' && Number.isFinite(msg.damage)
            ? Math.min(260, Math.max(1, msg.damage))
            : 0;
        if (!dmg) return;
        const target = currentRoom.ch6Destructibles.find((d) => d.id === id);
        if (!target || target.destroyed) return;
        target.hp = Math.max(0, target.hp - dmg);
        if (target.hp <= 0) {
          target.destroyed = true;
          currentPlayer.score += 100;
        }
        const destroyedCount = currentRoom.ch6Destructibles.filter((d) => d.destroyed).length;
        broadcast(currentRoom, {
          type: 'ch6:destructible_updated',
          id: target.id,
          hp: Math.ceil(target.hp),
          maxHp: target.maxHp,
          destroyed: target.destroyed,
          destroyedCount,
          actorName: currentPlayer.name,
          destroyerId: currentPlayer.id,
        });
        return;
      }

      if (type === 'mission:start_duel') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        const mode: DuelMode = msg.mode === 'space' ? 'space' : 'gun';
        const targetKills =
          typeof msg.targetKills === 'number' && Number.isFinite(msg.targetKills)
            ? Math.max(3, Math.min(15, Math.round(msg.targetKills)))
            : 5;
        currentRoom.chapter = mode === 'space' ? 3 : 1;
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.endlessMode = false;
        currentRoom.wave = 1;
        currentRoom.totalWaves = 1;
        currentRoom.tasksCompleted = true;
        currentRoom.duelMode = mode;
        currentRoom.duelTargetKills = targetKills;
        currentRoom.duelWinnerId = null;
        currentRoom.duelWinnerName = null;
        currentRoom.phase = mode === 'space' ? 'duel_space' : 'duel_gun';
        currentRoom.waveBanner =
          mode === 'space'
            ? `Spaceship Dogfight Duel · First to ${targetKills} Kills`
            : `Gun Fight Duel · First to ${targetKills} Kills`;

        let idx = 0;
        for (const p of currentRoom.players.values()) {
          const spawn = getDuelSpawnPose(currentRoom, mode, idx);
          p.x = spawn.x;
          p.y = spawn.y;
          p.z = spawn.z;
          p.yaw = spawn.yaw;
          p.pitch = spawn.pitch;
          p.hp = p.maxHp;
          p.shield = p.maxShield;
          p.timeSinceHurt = 99;
          p.kills = 0;
          p.deaths = 0;
          p.score = 0;
          p.respawnTimer = 0;
          p.spawnProtectTimer = 2.0;
          p.firing = false;
          p.speed = 0;
          if (mode === 'space' && p.weapon === 'melee') p.weapon = 'rifle';
          idx += 1;
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:lobby') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        currentRoom.phase = 'lobby';
        currentRoom.keis = [];
        currentRoom.spawnQueue = [];
        currentRoom.duelMode = null;
        currentRoom.duelWinnerId = null;
        currentRoom.duelWinnerName = null;
        currentRoom.waveBanner = null;
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:skip') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        if (currentRoom.chapter === 7) {
          if (currentRoom.phase === 'ch7_p1_story') {
            currentRoom.storyTime = CH7_STORY_DURATION;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH7_P1_TASKS);
            currentRoom.phase = 'ch7_p1_hq_tasks';
            resetPlayersForMission(currentRoom, 'ch7_hq');
          } else if (currentRoom.phase === 'ch7_p1_hq_tasks') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch7_p1_ending';
          } else {
            currentRoom.storyTime = CH7_ENDING_DURATION;
            currentRoom.phase = 'ch7_p1_victory';
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }
        if (currentRoom.chapter === 6) {
          if (currentRoom.phase === 'ch6_story') {
            currentRoom.storyTime = 22.0;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH6_MOTHERSHIP_TASKS);
            currentRoom.phase = 'ch6_mothership_tasks';
            resetPlayersForMission(currentRoom, 'ch6_mothership');
          } else if (currentRoom.phase === 'ch6_mothership_tasks') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch6_bunker_story';
          } else if (currentRoom.phase === 'ch6_bunker_story') {
            currentRoom.storyTime = 11.5;
            currentRoom.totalWaves = 2;
            currentRoom.wave = 1;
            currentRoom.keis = [];
            currentRoom.phase = 'ch6_corridor_combat';
            resetPlayersForMission(currentRoom, 'ch6_corridor');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch6_corridor_combat') {
            currentRoom.keis = [];
            currentRoom.spawnQueue = [];
            currentRoom.phase = 'ch6_hack_gate';
            currentRoom.waveBanner = 'Barrier Down! Grab Wire -> Plug Gate -> Hack Password!';
            for (const p of currentRoom.players.values()) {
              p.x = 0;
              p.y = 1.75;
              p.z = -15.5;
              p.yaw = 0;
            }
          } else if (currentRoom.phase === 'ch6_hack_gate') {
            currentRoom.ch6Hack = {
              wireGrabbed: true,
              wirePlugged: true,
              passwordCracked: true,
              gateOpen: true,
            };
            currentRoom.totalWaves = 3;
            currentRoom.wave = 1;
            currentRoom.keis = [];
            currentRoom.phase = 'ch6_lab_combat';
            resetPlayersForMission(currentRoom, 'ch6_lab');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch6_lab_combat') {
            currentRoom.keis = [];
            currentRoom.spawnQueue = [];
            currentRoom.ch6Destructibles.forEach((d) => {
              d.hp = 0;
              d.destroyed = true;
            });
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch6_return_story';
          } else if (currentRoom.phase === 'ch6_return_story') {
            currentRoom.storyTime = 10.5;
            currentRoom.phase = 'ch6_victory';
          } else {
            currentRoom.phase = 'ch6_victory';
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }
        if (currentRoom.chapter === 5) {
          if (currentRoom.phase === 'ch5_p1_story') {
            currentRoom.storyTime = 16.5;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH5_GIANT_LAB_TASKS);
            currentRoom.phase = 'ch5_giant_lab';
            resetPlayersForMission(currentRoom, 'ch5_giant_lab');
          } else if (currentRoom.phase === 'ch5_giant_lab') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch5_spy_launch';
          } else if (currentRoom.phase === 'ch5_spy_launch') {
            currentRoom.storyTime = 14.5;
            currentRoom.phase = 'ch5_p1_victory';
          } else if (currentRoom.phase === 'ch5_p2_story') {
            currentRoom.storyTime = 19.0;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH5_P2_HQ_TASKS);
            currentRoom.phase = 'ch5_p2_hq_tasks';
            resetPlayersForMission(currentRoom, 'ch5_p2_hq_tasks');
          } else if (currentRoom.phase === 'ch5_p2_hq_tasks') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch5_p2_launch_ending';
          } else if (currentRoom.phase === 'ch5_p2_launch_ending') {
            currentRoom.storyTime = 14.5;
            currentRoom.phase = 'ch5_p2_victory';
          } else if (currentRoom.phase === 'ch5_p3_story') {
            currentRoom.storyTime = 16.5;
            currentRoom.totalWaves = 5;
            currentRoom.phase = 'ch5_p3_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'space_combat');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch5_p3_combat') {
            currentRoom.keis = [];
            currentRoom.spawnQueue = [];
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch5_p3_laser_ending';
          } else if (currentRoom.phase === 'ch5_p3_laser_ending') {
            currentRoom.storyTime = 17.0;
            currentRoom.phase = 'ch5_p3_victory';
          } else {
            currentRoom.storyTime = 14.5;
            currentRoom.phase = 'ch5_p1_victory';
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }
        if (currentRoom.chapter === 4) {
          if (currentRoom.phase === 'ch4_story') {
            currentRoom.storyTime = 15.0;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH4_HQ_TASKS);
            currentRoom.phase = 'ch4_hq_tasks';
            resetPlayersForMission(currentRoom, 'ch4_hq');
          } else if (currentRoom.phase === 'ch4_hq_tasks') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch4_warp_launch';
          } else if (currentRoom.phase === 'ch4_warp_launch') {
            currentRoom.storyTime = 10.5;
            currentRoom.phase = 'ch4_planet_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'combat');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch4_planet_combat') {
            currentRoom.ch4Samples.fill(true);
            currentRoom.keis = [];
            currentRoom.spawnQueue = [];
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_BUILD_TASKS);
            currentRoom.phase = 'ch4_station_build';
            resetPlayersForMission(currentRoom, 'ch4_station_build');
          } else if (currentRoom.phase === 'ch4_station_build') {
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_LAB_TASKS);
            currentRoom.phase = 'ch4_station_labs';
            resetPlayersForMission(currentRoom, 'ch4_station_labs');
          } else if (currentRoom.phase === 'ch4_station_labs') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch4_p2_story';
          } else if (currentRoom.phase === 'ch4_p2_story') {
            currentRoom.storyTime = 15.0;
            currentRoom.totalWaves = 3;
            currentRoom.phase = 'ch4_p2_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'space_combat');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch4_p2_combat') {
            currentRoom.keis = [];
            currentRoom.spawnQueue = [];
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch5_easter_egg';
          } else if (currentRoom.phase === 'ch5_easter_egg') {
            currentRoom.storyTime = 14.5;
            currentRoom.phase = 'ch4_victory';
          } else {
            currentRoom.phase = 'ch4_victory';
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }
        if (currentRoom.chapter === 3) {
          if (currentRoom.phase === 'ch3_return') {
            currentRoom.storyTime = 10.0;
            currentRoom.phase = 'ch3_victory';
          } else {
            currentRoom.storyTime = 15.5;
            currentRoom.phase = 'ch3_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'space_combat');
            startRoomWave(currentRoom, 1);
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }
        if (currentRoom.chapter === 2) {
          if (currentRoom.phase === 'ch2_title' || currentRoom.phase === 'ch2_story') {
            currentRoom.storyTime = 15.5;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH2_SHIP_TASKS);
            currentRoom.phase = 'ch2_ship_tasks';
            resetPlayersForMission(currentRoom, 'ch2_ship');
          } else if (currentRoom.phase === 'ch2_ship_tasks') {
            currentRoom.tasksCompleted = true;
            currentRoom.storyTime = 0;
            currentRoom.phase = 'ch2_mars_arrival';
          } else if (currentRoom.phase === 'ch2_mars_arrival') {
            currentRoom.storyTime = 0;
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH2_BASE_TASKS);
            currentRoom.phase = 'ch2_base_tasks';
            resetPlayersForMission(currentRoom, 'ch2_base');
          } else {
            currentRoom.tasksCompleted = true;
            currentRoom.phase = 'ch2_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'combat');
            startRoomWave(currentRoom, 1);
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          return;
        }

        if (currentRoom.phase === 'rescue') {
          currentRoom.storyTime = 28.0;
          currentRoom.phase = 'victory';
        } else if (currentRoom.phase === 'story' && !currentRoom.tasksCompleted && currentRoom.storyTime < 18.0) {
          currentRoom.storyTime = 18.0;
          currentRoom.phase = 'shuttle_tasks';
          resetPlayersForMission(currentRoom, 'cabin');
        } else {
          currentRoom.tasksCompleted = true;
          currentRoom.storyTime = 34.0;
          currentRoom.phase = 'playing';
          currentRoom.keis = [];
          resetPlayersForMission(currentRoom, 'combat');
          startRoomWave(currentRoom, 1);
        }
        broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        return;
      }

      if (type === 'mission:continue_endless') {
        if (!currentPlayer.isHost && currentRoom.players.size > 1) return;
        if (currentRoom.phase === 'victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'playing';
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else if (currentRoom.phase === 'ch2_victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'ch2_combat';
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else if (currentRoom.phase === 'ch3_victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'ch3_combat';
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else if (currentRoom.phase === 'ch4_victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'ch4_p2_combat';
          currentRoom.wave = Math.max(3, currentRoom.wave);
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else if (currentRoom.phase === 'ch5_p3_victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'ch5_p3_combat';
          currentRoom.wave = Math.max(5, currentRoom.wave);
          resetPlayersForMission(currentRoom, 'space_combat');
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else if (currentRoom.phase === 'ch6_victory') {
          currentRoom.endlessMode = true;
          currentRoom.phase = 'ch6_lab_combat';
          currentRoom.wave = Math.max(3, currentRoom.wave);
          currentRoom.ch6Destructibles.forEach((d) => {
            d.hp = 0;
            d.destroyed = true;
          });
          resetPlayersForMission(currentRoom, 'ch6_lab');
          startRoomWave(currentRoom, currentRoom.wave + 1);
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        }
        return;
      }

      if (type === 'player:state') {
        if (typeof msg.x === 'number' && Number.isFinite(msg.x)) {
          currentPlayer.x = Math.max(-115, Math.min(115, msg.x));
        }
        if (typeof msg.y === 'number' && Number.isFinite(msg.y)) {
          currentPlayer.y = Math.max(-10, Math.min(45, msg.y));
        }
        if (typeof msg.z === 'number' && Number.isFinite(msg.z)) {
          currentPlayer.z = Math.max(-115, Math.min(115, msg.z));
        }
        if (typeof msg.yaw === 'number' && Number.isFinite(msg.yaw)) currentPlayer.yaw = msg.yaw;
        if (typeof msg.pitch === 'number' && Number.isFinite(msg.pitch)) currentPlayer.pitch = msg.pitch;
        if (msg.weapon !== undefined) currentPlayer.weapon = sanitizeWeapon(msg.weapon);
        if (typeof msg.firing === 'boolean') currentPlayer.firing = msg.firing;
        if (typeof msg.speed === 'number' && Number.isFinite(msg.speed)) {
          currentPlayer.speed = Math.max(0, Math.min(25, msg.speed));
        }
        return;
      }

      if (type === 'player:fire') {
        if (
          currentRoom.phase !== 'playing' &&
          currentRoom.phase !== 'ch2_combat' &&
          currentRoom.phase !== 'ch3_combat' &&
          currentRoom.phase !== 'ch4_planet_combat' &&
          currentRoom.phase !== 'ch4_p2_combat' &&
          currentRoom.phase !== 'ch5_p3_combat' &&
          currentRoom.phase !== 'ch6_corridor_combat' &&
          currentRoom.phase !== 'ch6_lab_combat' &&
          currentRoom.phase !== 'duel_gun' &&
          currentRoom.phase !== 'duel_space'
        ) {
          return;
        }
        broadcast(
          currentRoom,
          {
            type: 'player:fired',
            playerId: currentPlayer.id,
            weapon: sanitizeWeapon(msg.weapon),
            startX: Number(msg.startX) || currentPlayer.x,
            startY: Number(msg.startY) || currentPlayer.y,
            startZ: Number(msg.startZ) || currentPlayer.z,
            endX: Number(msg.endX) || currentPlayer.x,
            endY: Number(msg.endY) || currentPlayer.y,
            endZ: Number(msg.endZ) || currentPlayer.z,
            color: Number(msg.color) || 0x38bdf8,
          },
          currentPlayer.id,
        );
        return;
      }

      if (type === 'duel:hit') {
        if (!isDuelRoom(currentRoom)) return;
        if (currentPlayer.hp <= 0 || currentPlayer.respawnTimer > 0) return;

        const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
        if (!targetId || targetId === currentPlayer.id) return;
        const target = currentRoom.players.get(targetId);
        if (!target || target.hp <= 0 || target.respawnTimer > 0 || target.spawnProtectTimer > 0) {
          return;
        }

        const weapon = sanitizeWeapon(msg.weapon);
        if (currentRoom.phase === 'duel_space' && weapon === 'melee') return;

        // Basic rate-limit sanity check (allow multi-pellet shotgun hits in same frame)
        const nowMs = Date.now();
        if (weapon !== 'shotgun' && nowMs - currentPlayer.lastDuelHitAt < 45) return;
        currentPlayer.lastDuelHitAt = nowMs;

        if (weapon === 'melee') {
          const meleeDist = Math.hypot(
            currentPlayer.x - target.x,
            currentPlayer.y - target.y,
            currentPlayer.z - target.z,
          );
          if (meleeDist > 7.5) return;
        }

        const maxDmg = DUEL_WEAPON_MAX_DAMAGE[weapon] ?? 40;
        const rawDmg =
          typeof msg.damage === 'number' && Number.isFinite(msg.damage)
            ? Math.min(maxDmg, Math.max(1, msg.damage))
            : 0;
        if (rawDmg <= 0) return;

        target.timeSinceHurt = 0;
        let rem = rawDmg;
        if (target.shield > 0) {
          const absorbed = Math.min(target.shield, rem);
          target.shield -= absorbed;
          rem -= absorbed;
        }
        if (rem > 0) {
          target.hp = Math.max(0, target.hp - rem);
        }

        send(target.ws, {
          type: 'player:hurt',
          hp: Math.ceil(target.hp),
          shield: Math.ceil(target.shield),
          dmg: rawDmg,
          fromX: currentPlayer.x,
          fromZ: currentPlayer.z,
        });

        broadcast(currentRoom, {
          type: 'duel:hit',
          attackerId: currentPlayer.id,
          targetId: target.id,
          damage: rawDmg,
          weapon,
          hp: Math.ceil(target.hp),
          shield: Math.ceil(target.shield),
          hitX: Number(msg.hitX) || target.x,
          hitY: Number(msg.hitY) || target.y,
          hitZ: Number(msg.hitZ) || target.z,
        });

        if (target.hp <= 0) {
          target.hp = 0;
          target.shield = 0;
          target.deaths += 1;
          currentPlayer.kills += 1;
          currentPlayer.score += 100;

          const respawnDelay = 2.5;
          const won = currentPlayer.kills >= currentRoom.duelTargetKills;
          if (!won) {
            target.respawnTimer = respawnDelay;
          }

          broadcast(currentRoom, {
            type: 'duel:killed',
            killerId: currentPlayer.id,
            killerName: currentPlayer.name,
            victimId: target.id,
            victimName: target.name,
            weapon,
            killerKills: currentPlayer.kills,
            killerScore: currentPlayer.score,
            respawnDelay: won ? 0 : respawnDelay,
          });

          if (won) {
            currentRoom.phase = 'duel_victory';
            currentRoom.duelWinnerId = currentPlayer.id;
            currentRoom.duelWinnerName = currentPlayer.name;
            broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
          }
        }
        return;
      }

      if (type === 'task:work') {
        const inTaskPhase =
          currentRoom.phase === 'shuttle_tasks' ||
          currentRoom.phase === 'ch2_ship_tasks' ||
          currentRoom.phase === 'ch2_base_tasks' ||
          currentRoom.phase === 'ch4_hq_tasks' ||
          currentRoom.phase === 'ch4_station_build' ||
          currentRoom.phase === 'ch4_station_labs' ||
          currentRoom.phase === 'ch5_giant_lab' ||
          currentRoom.phase === 'ch5_p2_hq_tasks' ||
          currentRoom.phase === 'ch6_mothership_tasks' ||
          currentRoom.phase === 'ch7_p1_hq_tasks';
        if (!inTaskPhase) return;
        const taskId = msg.taskId as ShuttleTaskId;
        const task = currentRoom.tasks.find((t) => t.id === taskId);
        if (!task || task.completed) return;

        // Server-side proximity validation inside Shuttle, Starship, Mars Base, Space HQ, Orbital Station, or Mothership
        const dist = Math.hypot(currentPlayer.x - task.position[0], currentPlayer.z - task.position[2]);
        if (dist > 5.0) return;

        const amount = typeof msg.amount === 'number' && Number.isFinite(msg.amount) ? Math.min(35, Math.max(1, msg.amount)) : 12;
        task.progress = Math.min(100, task.progress + amount);
        if (task.progress >= 100) {
          task.progress = 100;
          task.completed = true;
          task.completedBy = currentPlayer.name;
          broadcast(currentRoom, {
            type: 'radio:callout',
            speaker: currentPlayer.name,
            text: `${task.title} complete!`,
            color: task.accentHex,
          });
        }

        const allDone = currentRoom.tasks.every((t) => t.completed);
        if (allDone) {
          currentRoom.tasksCompleted = true;
          if (currentRoom.phase === 'ch2_ship_tasks') {
            currentRoom.phase = 'ch2_mars_arrival';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch2_base_tasks') {
            currentRoom.phase = 'ch2_combat';
            currentRoom.keis = [];
            resetPlayersForMission(currentRoom, 'combat');
            startRoomWave(currentRoom, 1);
          } else if (currentRoom.phase === 'ch4_hq_tasks') {
            currentRoom.phase = 'ch4_warp_launch';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch4_station_build') {
            currentRoom.tasksCompleted = false;
            currentRoom.tasks = createFreshTasks(INITIAL_CH4_STATION_LAB_TASKS);
            currentRoom.phase = 'ch4_station_labs';
            resetPlayersForMission(currentRoom, 'ch4_station_labs');
          } else if (currentRoom.phase === 'ch4_station_labs') {
            currentRoom.phase = 'ch4_p2_story';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch5_giant_lab') {
            currentRoom.phase = 'ch5_spy_launch';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch5_p2_hq_tasks') {
            currentRoom.phase = 'ch5_p2_launch_ending';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch6_mothership_tasks') {
            currentRoom.phase = 'ch6_bunker_story';
            currentRoom.storyTime = 0;
          } else if (currentRoom.phase === 'ch7_p1_hq_tasks') {
            currentRoom.phase = 'ch7_p1_ending';
            currentRoom.storyTime = 0;
          } else {
            currentRoom.phase = 'story';
            currentRoom.storyTime = 18.0;
          }
          broadcast(currentRoom, { type: 'room:state', state: serializeRoom(currentRoom) });
        } else {
          broadcast(currentRoom, {
            type: 'task:updated',
            tasks: currentRoom.tasks,
          });
        }
        return;
      }

      if (type === 'sample:collect') {
        if (currentRoom.phase !== 'ch4_planet_combat' || currentPlayer.hp <= 0) return;
        const sampleId = Number(msg.sampleId);
        const idx = INITIAL_CH4_SAMPLES.findIndex((s) => s.id === sampleId);
        if (idx === -1 || currentRoom.ch4Samples[idx]) return;
        const spec = INITIAL_CH4_SAMPLES[idx];
        const dist = Math.hypot(
          currentPlayer.x - spec.position[0],
          currentPlayer.z - spec.position[2],
        );
        if (dist > 6.5) return;

        currentRoom.ch4Samples[idx] = true;
        currentPlayer.score += 250;
        currentPlayer.hp = Math.min(currentPlayer.maxHp, currentPlayer.hp + 15);
        send(currentPlayer.ws, {
          type: 'player:healed',
          hp: Math.ceil(currentPlayer.hp),
          shield: Math.ceil(currentPlayer.shield),
        });
        broadcast(currentRoom, {
          type: 'sample:collected',
          sampleId: spec.id,
          collectorName: currentPlayer.name,
          ch4Samples: [...currentRoom.ch4Samples],
        });
        return;
      }

      if (type === 'kei:hit') {
        if (
          (currentRoom.phase !== 'playing' &&
            currentRoom.phase !== 'ch2_combat' &&
            currentRoom.phase !== 'ch3_combat' &&
            currentRoom.phase !== 'ch4_planet_combat' &&
            currentRoom.phase !== 'ch4_p2_combat' &&
            currentRoom.phase !== 'ch5_p3_combat' &&
            currentRoom.phase !== 'ch6_corridor_combat' &&
            currentRoom.phase !== 'ch6_lab_combat') ||
          currentPlayer.hp <= 0
        ) {
          return;
        }
        const keiId = Number(msg.keiId);
        const dmg = typeof msg.damage === 'number' && Number.isFinite(msg.damage) ? Math.min(420, Math.max(1, msg.damage)) : 0;
        if (!dmg) return;

        const idx = currentRoom.keis.findIndex((k) => k.id === keiId);
        if (idx === -1) return;
        const kei = currentRoom.keis[idx];
        kei.hp -= dmg;

        broadcast(currentRoom, {
          type: 'kei:damaged',
          keiId: kei.id,
          hp: Math.max(0, Math.ceil(kei.hp)),
          hitX: Number(msg.hitX) || kei.x,
          hitY: Number(msg.hitY) || kei.y + 1.2,
          hitZ: Number(msg.hitZ) || kei.z,
          attackerId: currentPlayer.id,
        });

        if (kei.hp <= 0) {
          currentRoom.keis.splice(idx, 1);
          currentPlayer.kills += 1;
          currentPlayer.score +=
            kei.variant === 'alien_mothership'
              ? 6000
              : kei.variant === 'ufo_giant'
                ? 1400
                : kei.variant === 'ufo_big'
                  ? currentRoom.phase === 'ch4_p2_combat'
                    ? 3600
                    : 850
                  : kei.variant === 'ship_mothership'
                    ? 3500
                    : kei.variant === 'grey_commander'
                      ? 1300
                      : kei.variant === 'grey_soldier'
                        ? 180
                        : kei.variant === 'ufo_medium'
                          ? 440
                          : kei.variant === 'ship_medium'
                            ? 420
                            : kei.variant === 'ufo_small'
                              ? 210
                              : kei.variant === 'ship_small'
                                ? 200
                                : kei.variant === 'overlord'
                                  ? 1200
                                  : kei.variant === 'spitter'
                                    ? 220
                                    : 140;
          broadcast(currentRoom, {
            type: 'kei:killed',
            keiId: kei.id,
            variant: kei.variant,
            x: kei.x,
            y: kei.y,
            z: kei.z,
            killerId: currentPlayer.id,
            killerName: currentPlayer.name,
            killerScore: currentPlayer.score,
            killerKills: currentPlayer.kills,
          });
        }
        return;
      }

      if (type === 'player:self_orb_hit') {
        if (
          (currentRoom.phase !== 'playing' &&
            currentRoom.phase !== 'ch2_combat' &&
            currentRoom.phase !== 'ch3_combat' &&
            currentRoom.phase !== 'ch4_planet_combat' &&
            currentRoom.phase !== 'ch4_p2_combat' &&
            currentRoom.phase !== 'ch5_p3_combat' &&
            currentRoom.phase !== 'ch6_corridor_combat' &&
            currentRoom.phase !== 'ch6_lab_combat') ||
          currentPlayer.hp <= 0
        ) {
          return;
        }
        const dmg = typeof msg.dmg === 'number' && Number.isFinite(msg.dmg) ? Math.min(35, Math.max(1, msg.dmg)) : 14;
        damageServerPlayer(currentRoom, currentPlayer, dmg, Number(msg.fromX) || 0, Number(msg.fromZ) || 0);
        return;
      }

      if (type === 'player:heal') {
        if (
          (currentRoom.phase !== 'playing' &&
            currentRoom.phase !== 'ch2_combat' &&
            currentRoom.phase !== 'ch3_combat' &&
            currentRoom.phase !== 'ch4_planet_combat' &&
            currentRoom.phase !== 'ch4_p2_combat' &&
            currentRoom.phase !== 'ch5_p3_combat' &&
            currentRoom.phase !== 'ch6_corridor_combat' &&
            currentRoom.phase !== 'ch6_lab_combat' &&
            currentRoom.phase !== 'duel_gun' &&
            currentRoom.phase !== 'duel_space') ||
          currentPlayer.hp <= 0
        ) {
          return;
        }
        const hpDelta =
          typeof msg.hpDelta === 'number' && Number.isFinite(msg.hpDelta)
            ? Math.min(60, Math.max(0, msg.hpDelta))
            : 0;
        const shieldDelta =
          typeof msg.shieldDelta === 'number' && Number.isFinite(msg.shieldDelta)
            ? Math.min(50, Math.max(0, msg.shieldDelta))
            : 0;
        if (hpDelta <= 0 && shieldDelta <= 0) return;
        currentPlayer.hp = Math.min(currentPlayer.maxHp, currentPlayer.hp + hpDelta);
        currentPlayer.shield = Math.min(currentPlayer.maxShield, currentPlayer.shield + shieldDelta);
        send(currentPlayer.ws, {
          type: 'player:healed',
          hp: Math.ceil(currentPlayer.hp),
          shield: Math.ceil(currentPlayer.shield),
        });
      }
    });

    ws.on('close', leaveCurrentRoom);
    ws.on('error', leaveCurrentRoom);
  });

  setInterval(tickRooms, TICK_MS);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Jupiter 2011 Incident server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
