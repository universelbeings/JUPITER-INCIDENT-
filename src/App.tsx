import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { createInitialChapterProgress } from './game/chapterProgression';
import { JupiterGameEngine } from './game/engine';
import { STARTER_SLOT_GUNS } from './game/shopCatalog';
import {
  GRAPHICS_PRESETS,
  INITIAL_SHUTTLE_TASKS,
  WEAPONS,
  type ChatTarget,
  type DuelMode,
  type GraphicsQualityPreset,
  type GraphicsSettings,
  type HealingItemId,
  type HudState,
  type ShuttleTaskId,
  type SquadMemberId,
  type SquadStance,
  type VoiceChatMode,
  type WeaponId,
} from './game/types';

const INITIAL_HUD: HudState = {
  chapter: 1,
  phase: 'title',
  storyAct: 'cabin',
  storyProgress: 0,
  rescueAct: 'earth_launch',
  rescueProgress: 0,
  ch2StoryAct: 'ch2_earth_launch',
  ch2Progress: 0,
  ch3StoryAct: 'ch3_mars_colony_title',
  ch3ReturnAct: 'ch3_space_regroup',
  ch3Progress: 0,
  ch4StoryAct: 'ch4_city_title',
  ch4WarpAct: 'ch4_warp_burn',
  ch4Progress: 0,
  ch4P2StoryAct: 'ch4_p2_title_lab',
  ch4P2Progress: 0,
  ch5EggAct: 'ch5_armada_gathering',
  ch5EggProgress: 0,
  ch5P1StoryAct: 'ch5_tv_neptune',
  ch5SpyLaunchAct: 'ch5_spy_depart',
  ch5Progress: 0,
  ch5P2StoryAct: 'ch5_p2_warp_earth',
  ch5P2EndingAct: 'ch5_p2_grab_dab',
  ch5P2Progress: 0,
  ch5P3StoryAct: 'ch5_p3_countdown',
  ch5P3EndingAct: 'ch5_p3_open_cannon',
  ch5P3Countdown: 10,
  ch5P3LaserCharge: 0,
  ch5P3Progress: 0,
  ch6StoryAct: 'ch6_title_card',
  ch6BunkerAct: 'ch6_spy_drop',
  ch6ReturnAct: 'ch6_lab_demolished',
  ch6Progress: 0,
  ch7StoryAct: 'ch7_title_card',
  ch7EndingAct: 'ch7_ship_ready',
  ch7Progress: 0,
  ch7TvBroadcastMode: 'normal',
  ch6Hack: {
    wireGrabbed: false,
    wirePlugged: false,
    passwordCracked: false,
    gateOpen: false,
    modalOpen: false,
    nearbyAction: null,
  },
  ch6DestructiblesDestroyed: 0,
  ch6DestructiblesTotal: 12,
  ch4SamplesCollected: 0,
  ch4SamplesTotal: 5,
  ch4NearbySample: null,
  storyCaption: null,
  missionYear: '2011',
  locationLabel: 'Earth Launchpad 39 · NASA Space Shuttle',
  health: 100,
  maxHealth: 100,
  shield: 50,
  maxShield: 50,
  activeWeapon: 'rifle',
  ammo: {
    rifle: { mag: WEAPONS.rifle.magSize, reserve: 160 },
    shotgun: { mag: WEAPONS.shotgun.magSize, reserve: 32 },
    railgun: { mag: WEAPONS.railgun.magSize, reserve: 15 },
    melee: { mag: 1, reserve: 0 },
  },
  equippedWeaponInfo: {
    rifle: {
      id: STARTER_SLOT_GUNS.rifle.id,
      name: WEAPONS.rifle.name,
      shortName: WEAPONS.rifle.shortName,
      accentHex: WEAPONS.rifle.accentHex,
      magSize: WEAPONS.rifle.magSize,
      reloadTime: WEAPONS.rifle.reloadTime,
    },
    shotgun: {
      id: STARTER_SLOT_GUNS.shotgun.id,
      name: WEAPONS.shotgun.name,
      shortName: WEAPONS.shotgun.shortName,
      accentHex: WEAPONS.shotgun.accentHex,
      magSize: WEAPONS.shotgun.magSize,
      reloadTime: WEAPONS.shotgun.reloadTime,
    },
    railgun: {
      id: STARTER_SLOT_GUNS.railgun.id,
      name: WEAPONS.railgun.name,
      shortName: WEAPONS.railgun.shortName,
      accentHex: WEAPONS.railgun.accentHex,
      magSize: WEAPONS.railgun.magSize,
      reloadTime: WEAPONS.railgun.reloadTime,
    },
    melee: {
      id: 'melee',
      name: WEAPONS.melee.name,
      shortName: WEAPONS.melee.shortName,
      accentHex: WEAPONS.melee.accentHex,
      magSize: 1,
      reloadTime: 0.25,
    },
  },
  reloading: false,
  reloadProgress: 0,
  wave: 1,
  totalWaves: 3,
  endlessMode: false,
  enemiesRemaining: 0,
  kills: 0,
  shotsFired: 0,
  shotsHit: 0,
  score: 0,
  bossName: null,
  bossHealth: 0,
  bossMaxHealth: 1,
  hitMarkerTimer: 0,
  killMarkerTimer: 0,
  crosshairSpread: 0,
  damageFlash: 0,
  healFlash: 0,
  medkits: 1,
  maxMedkits: 3,
  shieldCells: 1,
  maxShieldCells: 3,
  pointerLocked: false,
  touchControlsEnabled: false,
  muted: false,
  bgmEnabled: true,
  bgmTrackLabel: 'Orbital Briefing',
  voiceEnabled: true,
  radioCallout: null,
  waveBanner: null,
  squadLabels: [],
  shuttleTasks: INITIAL_SHUTTLE_TASKS.map((t) => ({ ...t })),
  nearbyTask: null,
  nearbyCrewmate: null,
  interactActive: false,
  chatMessages: [],
  squadStances: {
    caseoh: 'hold',
    joe: 'hold',
    darrin: 'hold',
    kreekcraft: 'hold',
    oalgo: 'hold',
  },
  fps: 60,
  screenZoomMode: 'normal',
  graphics: {
    ...GRAPHICS_PRESETS.high,
    showFps: false,
  },
  voiceChat: {
    joined: false,
    connecting: false,
    muted: false,
    speaking: false,
    mode: 'open',
    pttActive: false,
    outputVolume: 0.9,
    mutedPeerIds: [],
    connectedPeerIds: [],
    error: null,
  },
  shop: {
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
  },
  multiplayer: {
    enabled: false,
    connected: false,
    reconnecting: false,
    roomCode: null,
    playerId: null,
    playerName: 'Astronaut',
    playerSuit: 'joe',
    isHost: true,
    players: [],
    error: null,
  },
  duelMode: null,
  duelTargetKills: 5,
  duelWinnerId: null,
  duelWinnerName: null,
  duelRespawnLeft: 0,
  duelSpawnShieldLeft: 0,
  duelKillFeed: [],
  chapterProgress: createInitialChapterProgress(),
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<JupiterGameEngine | null>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new JupiterGameEngine(container, (nextHud) => {
        setHud(nextHud);
      });
      engineRef.current = engine;
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.');
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleStartStory = useCallback(() => {
    engineRef.current?.startStoryMission();
  }, []);

  const handleStartShuttleTasks = useCallback(() => {
    engineRef.current?.startShuttleTasksDirect();
  }, []);

  const handleSkipStory = useCallback(() => {
    engineRef.current?.skipStoryToCombat();
  }, []);

  const handleStartChapter2 = useCallback((mode?: 'story' | 'ship_tasks' | 'base_tasks' | 'combat') => {
    engineRef.current?.startChapter2(mode);
  }, []);

  const handleStartChapter3 = useCallback((mode?: 'story' | 'combat') => {
    engineRef.current?.startChapter3(mode);
  }, []);

  const handleStartChapter4 = useCallback(
    (
      mode?:
        | 'story'
        | 'hq_tasks'
        | 'planet'
        | 'station_build'
        | 'station_labs'
        | 'part2_story'
        | 'part2_combat',
    ) => {
      engineRef.current?.startChapter4(mode);
    },
    [],
  );

  const handlePlayChapter5EasterEgg = useCallback(() => {
    engineRef.current?.playChapter5EasterEgg();
  }, []);

  const handleStartChapter5 = useCallback(
    (
      mode?:
        | 'story'
        | 'giant_lab'
        | 'spy_launch'
        | 'part2_story'
        | 'part2_hq_tasks'
        | 'part2_ending'
        | 'part3_story'
        | 'part3_combat'
        | 'part3_laser',
    ) => {
      engineRef.current?.startChapter5(mode);
    },
    [],
  );

  const handleStartChapter6 = useCallback(
    (mode?: 'story' | 'mothership_tasks' | 'corridor_combat' | 'hack_gate' | 'lab_combat') => {
      engineRef.current?.startChapter6(mode);
    },
    [],
  );

  const handleStartChapter7 = useCallback((mode?: 'story' | 'hq_tasks' | 'ending') => {
    engineRef.current?.startChapter7(mode);
  }, []);

  const handleCh6HackSolve = useCallback(() => {
    engineRef.current?.solveCh6HackPassword();
  }, []);

  const handleCh6HackClose = useCallback(() => {
    engineRef.current?.closeCh6HackModal();
  }, []);

  const handleCollectSample = useCallback((sampleId?: number) => {
    engineRef.current?.collectAndromedaSample(sampleId);
  }, []);

  const handleSwitchWeapon = useCallback((w: WeaponId) => {
    engineRef.current?.switchWeapon(w);
  }, []);

  const handleUseHealingItem = useCallback((kind: HealingItemId) => {
    engineRef.current?.useHealingItem(kind);
  }, []);

  const handleReload = useCallback(() => {
    engineRef.current?.triggerReload();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleToggleBgm = useCallback(() => {
    engineRef.current?.toggleBgm();
  }, []);

  const handleToggleVoice = useCallback(() => {
    engineRef.current?.toggleVoice();
  }, []);

  const handleContinueEndless = useCallback(() => {
    engineRef.current?.continueEndlessMode();
  }, []);

  const handleLockPointer = useCallback(() => {
    engineRef.current?.requestPointerLock();
  }, []);

  const handleToggleTouchControls = useCallback(() => {
    engineRef.current?.toggleTouchControls();
  }, []);

  const handleTouchMove = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);

  const handleTouchLook = useCallback((dx: number, dy: number) => {
    engineRef.current?.addTouchLook(dx, dy);
  }, []);

  const handleTouchFire = useCallback((firing: boolean) => {
    engineRef.current?.setTouchFiring(firing);
  }, []);

  const handleTouchJump = useCallback(() => {
    engineRef.current?.triggerTouchJump();
  }, []);

  const handleCreateRoom = useCallback((name: string, suit: SquadMemberId, customCode?: string) => {
    engineRef.current?.createMultiplayerRoom(name, suit, customCode);
  }, []);

  const handleJoinRoom = useCallback((code: string, name: string, suit: SquadMemberId) => {
    engineRef.current?.joinMultiplayerRoom(code, name, suit);
  }, []);

  const handleLeaveRoom = useCallback(() => {
    engineRef.current?.leaveMultiplayerRoom();
  }, []);

  const handleUpdateProfile = useCallback((name: string, suit: SquadMemberId) => {
    engineRef.current?.updateMultiplayerProfile(name, suit);
  }, []);

  const handleStartDuel = useCallback((mode: DuelMode, targetKills = 5) => {
    engineRef.current?.startDuel(mode, targetKills);
  }, []);

  const handleReturnToLobby = useCallback(() => {
    engineRef.current?.returnToMultiplayerLobby();
  }, []);

  const handleInteractHold = useCallback((holding: boolean) => {
    engineRef.current?.setInteractHolding(holding);
  }, []);

  const handleTapTaskWork = useCallback((taskId?: ShuttleTaskId) => {
    engineRef.current?.tapShuttleTaskWork(taskId);
  }, []);

  const handleSendChat = useCallback((text: string, target: ChatTarget) => {
    engineRef.current?.sendChatMessage(text, target);
  }, []);

  const handleInteractCrew = useCallback(() => {
    engineRef.current?.interactWithNearbyCrewmate();
  }, []);

  const handleSquadCommand = useCallback((cmd: SquadStance, target: ChatTarget) => {
    engineRef.current?.issueSquadCommand(cmd, target);
  }, []);

  const handlePauseAimForChat = useCallback(() => {
    engineRef.current?.pauseAimForChat();
  }, []);

  const handleApplyGraphics = useCallback((update: GraphicsQualityPreset | Partial<GraphicsSettings>) => {
    engineRef.current?.applyGraphicsSettings(update);
  }, []);

  const handleJoinVoice = useCallback(() => {
    void engineRef.current?.joinVoiceChat();
  }, []);

  const handleLeaveVoice = useCallback(() => {
    engineRef.current?.leaveVoiceChat();
  }, []);

  const handleToggleVoiceMute = useCallback(() => {
    engineRef.current?.toggleVoiceMute();
  }, []);

  const handleSetVoiceMode = useCallback((mode: VoiceChatMode) => {
    engineRef.current?.setVoiceMode(mode);
  }, []);

  const handleSetVoicePtt = useCallback((active: boolean) => {
    engineRef.current?.setVoicePttActive(active);
  }, []);

  const handleSetVoiceVolume = useCallback((vol: number) => {
    engineRef.current?.setVoiceOutputVolume(vol);
  }, []);

  const handleTogglePeerVoiceMute = useCallback((peerId: string) => {
    engineRef.current?.togglePeerVoiceMute(peerId);
  }, []);

  const handleBuyGun = useCallback((gunId: string) => {
    engineRef.current?.buyGun(gunId);
  }, []);

  const handleEquipGun = useCallback((gunId: string) => {
    engineRef.current?.equipGun(gunId);
  }, []);

  const handleBuyArmor = useCallback((armorId: string) => {
    engineRef.current?.buyArmor(armorId);
  }, []);

  const handleEquipArmor = useCallback((armorId: string) => {
    engineRef.current?.equipArmor(armorId);
  }, []);

  const handleBuySkin = useCallback((skinId: string) => {
    engineRef.current?.buySkin(skinId);
  }, []);

  const handleEquipSkin = useCallback((skinId: string) => {
    engineRef.current?.equipSkin(skinId);
  }, []);

  const handleInspectWeapon = useCallback(() => {
    engineRef.current?.inspectWeapon();
  }, []);

  const handleAdjustScreen = useCallback(() => {
    engineRef.current?.cycleScreenAdjust();
  }, []);

  const handleUnlockChaptersCode = useCallback((code: string): boolean => {
    return Boolean(engineRef.current?.unlockAllChaptersWithCode(code));
  }, []);

  const handleResetChapterProgress = useCallback(() => {
    engineRef.current?.resetChapterProgression();
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#070B14] touch-none">
      {/* Isolated WebGL canvas container */}
      <div ref={mountRef} className="w-full h-full" />

      {webglError ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center p-6 bg-[#070B14]">
          <div className="max-w-md bg-[#0D1424] border border-white/15 rounded-xl p-6 text-center">
            <h1 className="font-display text-xl font-bold text-white">3D Graphics Unavailable</h1>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      ) : (
        <GameHUD
          hud={hud}
          onStartStory={handleStartStory}
          onStartShuttleTasks={handleStartShuttleTasks}
          onSkipStory={handleSkipStory}
          onStartChapter2={handleStartChapter2}
          onStartChapter3={handleStartChapter3}
          onStartChapter4={handleStartChapter4}
          onPlayChapter5EasterEgg={handlePlayChapter5EasterEgg}
          onStartChapter5={handleStartChapter5}
          onStartChapter6={handleStartChapter6}
          onStartChapter7={handleStartChapter7}
          onCh6HackSolve={handleCh6HackSolve}
          onCh6HackClose={handleCh6HackClose}
          onCollectSample={handleCollectSample}
          onSwitchWeapon={handleSwitchWeapon}
          onUseHealingItem={handleUseHealingItem}
          onReload={handleReload}
          onToggleMute={handleToggleMute}
          onToggleBgm={handleToggleBgm}
          onToggleVoice={handleToggleVoice}
          onContinueEndless={handleContinueEndless}
          onLockPointer={handleLockPointer}
          onToggleTouchControls={handleToggleTouchControls}
          onTouchMove={handleTouchMove}
          onTouchLook={handleTouchLook}
          onTouchFire={handleTouchFire}
          onTouchJump={handleTouchJump}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onUpdateProfile={handleUpdateProfile}
          onInteractHold={handleInteractHold}
          onTapTaskWork={handleTapTaskWork}
          onSendChat={handleSendChat}
          onInteractCrew={handleInteractCrew}
          onSquadCommand={handleSquadCommand}
          onPauseAimForChat={handlePauseAimForChat}
          onApplyGraphics={handleApplyGraphics}
          onJoinVoice={handleJoinVoice}
          onLeaveVoice={handleLeaveVoice}
          onToggleVoiceMute={handleToggleVoiceMute}
          onSetVoiceMode={handleSetVoiceMode}
          onSetVoicePtt={handleSetVoicePtt}
          onSetVoiceVolume={handleSetVoiceVolume}
          onTogglePeerVoiceMute={handleTogglePeerVoiceMute}
          onBuyGun={handleBuyGun}
          onEquipGun={handleEquipGun}
          onBuyArmor={handleBuyArmor}
          onEquipArmor={handleEquipArmor}
          onBuySkin={handleBuySkin}
          onEquipSkin={handleEquipSkin}
          onInspectWeapon={handleInspectWeapon}
          onAdjustScreen={handleAdjustScreen}
          onStartDuel={handleStartDuel}
          onReturnToLobby={handleReturnToLobby}
          onUnlockChaptersCode={handleUnlockChaptersCode}
          onResetChapterProgress={handleResetChapterProgress}
        />
      )}
    </main>
  );
}
