import type {
  ChapterId,
  ChatMessage,
  DuelMode,
  GamePhase,
  MultiplayerPlayerState,
  ShuttleTaskId,
  ShuttleTaskState,
  SquadMemberId,
  WeaponId,
} from './types';

export type ServerPhase = Exclude<GamePhase, 'title'> | 'lobby';

export interface ServerRoomPayload {
  code: string;
  hostId: string;
  chapter: ChapterId;
  phase: ServerPhase;
  storyTime: number;
  tasksCompleted: boolean;
  tasks: ShuttleTaskState[];
  wave: number;
  totalWaves: number;
  endlessMode: boolean;
  enemiesRemaining: number;
  waveBanner: string | null;
  chatHistory?: ChatMessage[];
  ch4Samples?: boolean[];
  ch6Hack?: {
    wireGrabbed: boolean;
    wirePlugged: boolean;
    passwordCracked: boolean;
    gateOpen: boolean;
  };
  ch6Destructibles?: Array<{ id: number; hp: number; maxHp: number; destroyed: boolean }>;
  duelMode?: DuelMode | null;
  duelTargetKills?: number;
  duelWinnerId?: string | null;
  duelWinnerName?: string | null;
  players: MultiplayerPlayerState[];
}

export type ServerKeiVariant =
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

export interface ServerKeiSnapshot {
  id: number;
  variant: ServerKeiVariant;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
}

export type ServerEvent =
  | { type: 'room:welcome'; playerId: string; state: ServerRoomPayload }
  | { type: 'room:state'; state: ServerRoomPayload }
  | { type: 'room:error'; message: string }
  | { type: 'story:tick'; storyTime: number }
  | { type: 'task:updated'; tasks: ShuttleTaskState[] }
  | { type: 'radio:callout'; speaker: string; text: string; color: string }
  | { type: 'chat:message'; message: ChatMessage }
  | {
      type: 'world:snapshot';
      phase: ServerRoomPayload['phase'];
      wave?: number;
      enemiesRemaining: number;
      players: MultiplayerPlayerState[];
      keis: ServerKeiSnapshot[];
    }
  | { type: 'wave:started'; wave: number; waveBanner: string }
  | { type: 'wave:cleared'; wave: number }
  | { type: 'kei:spawned'; kei: ServerKeiSnapshot }
  | {
      type: 'kei:damaged';
      keiId: number;
      hp: number;
      hitX: number;
      hitY: number;
      hitZ: number;
      attackerId: string;
    }
  | {
      type: 'kei:killed';
      keiId: number;
      variant: ServerKeiVariant;
      x: number;
      y: number;
      z: number;
      killerId: string;
      killerName: string;
      killerScore: number;
      killerKills: number;
    }
  | {
      type: 'kei:orb';
      originX: number;
      originY: number;
      originZ: number;
      targetX: number;
      targetY: number;
      targetZ: number;
      dmg: number;
      color: number;
      speed: number;
      yawOffset: number;
      targetPlayerId: string;
    }
  | {
      type: 'player:fired';
      playerId: string;
      weapon: WeaponId;
      startX: number;
      startY: number;
      startZ: number;
      endX: number;
      endY: number;
      endZ: number;
      color: number;
    }
  | { type: 'player:hurt'; hp: number; shield: number; dmg: number; fromX: number; fromZ: number }
  | { type: 'player:healed'; hp: number; shield: number }
  | { type: 'sample:collected'; sampleId: number; collectorName: string; ch4Samples: boolean[] }
  | { type: 'voice:signal'; fromId: string; signal: Record<string, unknown> }
  | { type: 'voice:audio'; fromId: string; data: string; sampleRate: number }
  | { type: 'voice:speaking'; playerId: string; speaking: boolean }
  | {
      type: 'duel:hit';
      attackerId: string;
      targetId: string;
      damage: number;
      weapon: WeaponId;
      hp: number;
      shield: number;
      hitX: number;
      hitY: number;
      hitZ: number;
    }
  | {
      type: 'duel:killed';
      killerId: string;
      killerName: string;
      victimId: string;
      victimName: string;
      weapon: WeaponId;
      killerKills: number;
      killerScore: number;
      respawnDelay: number;
    }
  | {
      type: 'duel:respawned';
      playerId: string;
      x: number;
      y: number;
      z: number;
      yaw: number;
      pitch: number;
      hp: number;
      shield: number;
      spawnProtectTimer: number;
    }
  | {
      type: 'ch6:hack_updated';
      wireGrabbed: boolean;
      wirePlugged: boolean;
      passwordCracked: boolean;
      gateOpen: boolean;
      actorName?: string;
    }
  | {
      type: 'ch6:destructible_updated';
      id: number;
      hp: number;
      maxHp: number;
      destroyed: boolean;
      destroyedCount: number;
      actorName?: string;
      destroyerId?: string;
    };

export interface PublicRoomSummary {
  code: string;
  playerCount: number;
  phase: string;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private disposed = false;
  private pendingAction: {
    type: 'room:create' | 'room:join';
    roomCode: string;
    name: string;
    suit: SquadMemberId;
    device: 'pc' | 'mobile';
  } | null = null;
  private lastName = 'Astronaut';
  private lastSuit: SquadMemberId = 'joe';
  private lastDevice: 'pc' | 'mobile' = 'pc';

  public connected = false;
  public reconnecting = false;
  public playerId: string | null = null;
  public roomCode: string | null = null;

  private onEvent: (ev: ServerEvent) => void;
  private onConnectionChange: () => void;

  constructor(onEvent: (ev: ServerEvent) => void, onConnectionChange: () => void) {
    this.onEvent = onEvent;
    this.onConnectionChange = onConnectionChange;
  }

  private getWsUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  public connectAndRun(action: {
    type: 'room:create' | 'room:join';
    roomCode: string;
    name: string;
    suit: SquadMemberId;
    device: 'pc' | 'mobile';
  }): void {
    this.lastName = action.name;
    this.lastSuit = action.suit;
    this.lastDevice = action.device;
    this.pendingAction = action;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send(action);
      return;
    }
    this.openSocket();
  }

  private startPingLoop(): void {
    this.stopPingLoop();
    this.pingTimer = window.setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 20000);
  }

  private stopPingLoop(): void {
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private openSocket(): void {
    if (this.disposed) return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const ws = new WebSocket(this.getWsUrl());
      this.ws = ws;

      ws.onopen = () => {
        if (this.disposed) {
          ws.close();
          return;
        }
        this.connected = true;
        this.reconnecting = false;
        this.startPingLoop();
        this.onConnectionChange();
        if (this.pendingAction) {
          this.send(this.pendingAction);
        } else if (this.roomCode) {
          // Resync on reconnect preserving callsign, suit, and device type
          this.send({
            type: 'room:join',
            roomCode: this.roomCode,
            name: this.lastName,
            suit: this.lastSuit,
            device: this.lastDevice,
          });
        }
      };

      ws.onmessage = (e) => {
        try {
          const ev = JSON.parse(String(e.data)) as ServerEvent | { type: 'pong' };
          if (ev.type === 'pong') return;
          if (ev.type === 'room:welcome') {
            this.playerId = ev.playerId;
            this.roomCode = ev.state.code;
            if (this.pendingAction) {
              this.pendingAction = {
                type: 'room:join',
                roomCode: ev.state.code,
                name: this.pendingAction.name,
                suit: this.pendingAction.suit,
                device: this.pendingAction.device,
              };
            }
          }
          this.onEvent(ev);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => {
        this.stopPingLoop();
        this.connected = false;
        this.ws = null;
        if (!this.disposed && this.roomCode) {
          this.reconnecting = true;
          this.onConnectionChange();
          this.scheduleReconnect();
        } else {
          this.reconnecting = false;
          this.onConnectionChange();
        }
      };

      ws.onerror = () => {
        // Closed handler triggers reconnect cleanly
      };
    } catch {
      this.connected = false;
      this.onConnectionChange();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null || this.disposed) return;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.disposed && this.roomCode) {
        this.openSocket();
      }
    }, 1800);
  }

  public send(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  public leaveRoom(): void {
    this.stopPingLoop();
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.pendingAction = null;
    this.send({ type: 'room:leave' });
    this.roomCode = null;
    this.playerId = null;
    this.reconnecting = false;
    this.ws?.close();
    this.ws = null;
    this.connected = false;
    this.onConnectionChange();
  }

  public sendProfile(name: string, suit: SquadMemberId, ready = true, device?: 'pc' | 'mobile'): void {
    this.lastName = name;
    this.lastSuit = suit;
    if (device) this.lastDevice = device;
    if (this.pendingAction) {
      this.pendingAction.name = name;
      this.pendingAction.suit = suit;
      if (device) this.pendingAction.device = device;
    }
    this.send({ type: 'player:profile', name, suit, ready, device: device ?? this.lastDevice });
  }

  public sendChat(text: string): void {
    this.send({ type: 'room:chat', text });
  }

  public startMission(mode: 'story' | 'tasks' | 'combat'): void {
    this.send({ type: 'mission:start', mode });
  }

  public startChapter2(mode: 'story' | 'ship_tasks' | 'base_tasks' | 'combat'): void {
    this.send({ type: 'mission:start_ch2', mode });
  }

  public startChapter3(mode: 'story' | 'combat'): void {
    this.send({ type: 'mission:start_ch3', mode });
  }

  public startChapter4(
    mode:
      | 'story'
      | 'hq_tasks'
      | 'planet'
      | 'station_build'
      | 'station_labs'
      | 'part2_story'
      | 'part2_combat',
  ): void {
    this.send({ type: 'mission:start_ch4', mode });
  }

  public playChapter5EasterEgg(): void {
    this.send({ type: 'mission:play_ch5_egg' });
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
    this.send({ type: 'mission:start_ch5', mode });
  }

  public startChapter6(
    mode: 'story' | 'mothership_tasks' | 'corridor_combat' | 'hack_gate' | 'lab_combat' = 'story',
  ): void {
    this.send({ type: 'mission:start_ch6', mode });
  }

  public startChapter7(
    mode: 'story' | 'hq_tasks' | 'ending' = 'story',
  ): void {
    this.send({ type: 'mission:start_ch7', mode });
  }

  public sendCh6WireGrab(): void {
    this.send({ type: 'ch6:wire_grab' });
  }

  public sendCh6WirePlug(): void {
    this.send({ type: 'ch6:wire_plug' });
  }

  public sendCh6HackSolve(): void {
    this.send({ type: 'ch6:hack_solve' });
  }

  public sendCh6DestructibleHit(
    id: number,
    damage: number,
    hitX: number,
    hitY: number,
    hitZ: number,
  ): void {
    this.send({ type: 'ch6:destructible_hit', id, damage, hitX, hitY, hitZ });
  }

  public collectSample(sampleId: number): void {
    this.send({ type: 'sample:collect', sampleId });
  }

  public skipStory(target: 'tasks' | 'combat'): void {
    this.send({ type: 'mission:skip', target });
  }

  public continueEndless(): void {
    this.send({ type: 'mission:continue_endless' });
  }

  public sendPlayerState(state: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    weapon: WeaponId;
    firing: boolean;
    speed: number;
  }): void {
    this.send({ type: 'player:state', ...state });
  }

  public sendFire(payload: {
    weapon: WeaponId;
    startX: number;
    startY: number;
    startZ: number;
    endX: number;
    endY: number;
    endZ: number;
    color: number;
  }): void {
    this.send({ type: 'player:fire', ...payload });
  }

  public sendTaskWork(taskId: ShuttleTaskId, amount: number): void {
    this.send({ type: 'task:work', taskId, amount });
  }

  public sendKeiHit(payload: {
    keiId: number;
    damage: number;
    hitX: number;
    hitY: number;
    hitZ: number;
    weapon: WeaponId;
  }): void {
    this.send({ type: 'kei:hit', ...payload });
  }

  public sendOrbHit(dmg: number, fromX: number, fromZ: number): void {
    this.send({ type: 'player:self_orb_hit', dmg, fromX, fromZ });
  }

  public sendHeal(hpDelta: number, shieldDelta: number): void {
    this.send({ type: 'player:heal', hpDelta, shieldDelta });
  }

  public startDuel(mode: DuelMode, targetKills = 5): void {
    this.send({ type: 'mission:start_duel', mode, targetKills });
  }

  public returnToLobby(): void {
    this.send({ type: 'mission:lobby' });
  }

  public sendDuelHit(payload: {
    targetId: string;
    damage: number;
    hitX: number;
    hitY: number;
    hitZ: number;
    weapon: WeaponId;
  }): void {
    this.send({ type: 'duel:hit', ...payload });
  }

  public sendVoiceState(voiceJoined: boolean, voiceMuted: boolean): void {
    this.send({ type: 'voice:state', voiceJoined, voiceMuted });
  }

  public sendVoiceSpeaking(speaking: boolean): void {
    this.send({ type: 'voice:speaking', speaking });
  }

  public sendVoiceSignal(targetId: string, signal: Record<string, unknown>): void {
    this.send({ type: 'voice:signal', targetId, signal });
  }

  public sendVoiceAudio(data: string, sampleRate: number): void {
    this.send({ type: 'voice:audio', data, sampleRate });
  }

  public static async fetchOpenRooms(): Promise<PublicRoomSummary[]> {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return [];
      const data = (await res.json()) as { rooms?: PublicRoomSummary[] };
      return Array.isArray(data.rooms) ? data.rooms : [];
    } catch {
      return [];
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.leaveRoom();
  }
}
